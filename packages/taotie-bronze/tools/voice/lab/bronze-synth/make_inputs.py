#!/usr/bin/env python3
"""Render the audition lines (and dialogue turns) with the production Kokoro cast, DRY (no FX):
the speech that the bronze designs analyse. -> models/inputs/<id>.wav (48 kHz, -20 LUFS)."""
import json
import os
import sys

import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
VOICE = os.path.abspath(os.path.join(HERE, '..', '..'))
PKG = os.path.abspath(os.path.join(VOICE, '..', '..'))
sys.path.insert(0, VOICE)
import voice  # noqa: E402

OUT = os.path.join(HERE, 'models', 'inputs')
LINES = os.path.join(PKG, 'podcast', 'review', 'voices', 'lines.json')


def main():
    os.makedirs(OUT, exist_ok=True)
    cast = voice.load_cast()
    syn = voice.Synth(cast, os.path.join(HERE, 'models', 'tts-cache'))
    L = json.load(open(LINES))
    jobs = [(ln['id'], ln['speaker'], ln['say'], ln['direction']) for ln in L['lines']]
    for d in L['dialogues']:
        for i, t in enumerate(d['turns']):
            jobs.append((f'{d["id"]}-{i}', t['speaker'], voice.apply_lexicon(t['text'], cast['lexicon']), ''))
    meta = {}
    for jid, spk, text, direction in jobs:
        dry, _, info = syn.voice_line(text, spk, direction)
        sf.write(os.path.join(OUT, f'{jid}.wav'), dry, voice.SR, subtype='FLOAT')
        meta[jid] = {'speaker': spk, 'sent': text, **info, 'voice': cast['speakers'][spk]['voice']}
        print(jid, spk, info, round(len(dry) / voice.SR, 2), 's')
    json.dump(meta, open(os.path.join(OUT, 'inputs.json'), 'w'), indent=1)
    print(f'kokoro synth {syn.synth_s:.1f}s for {syn.audio_s:.1f}s audio')


if __name__ == '__main__':
    main()
