#!/usr/bin/env python3
"""Re-render DING's dry lines of podcast/scripts/07-cold-open-mixed.json exactly as voice.py does
(Synth.voice_line -> 'dry') -> models/scene/<i>-ding.wav (48 kHz float)."""
import json
import os
import sys

import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
VOICE = os.path.abspath(os.path.join(HERE, '..', '..'))
PKG = os.path.abspath(os.path.join(VOICE, '..', '..'))
sys.path.insert(0, VOICE)
import voice  # noqa: E402

OUT = os.path.join(HERE, 'models', 'scene')


def main(clip='07-cold-open-mixed', spk='ding'):
    os.makedirs(OUT, exist_ok=True)
    cast = voice.load_cast()
    syn = voice.Synth(cast, os.path.join(HERE, 'models', 'tts-cache'))
    script = json.load(open(os.path.join(PKG, 'podcast', 'scripts', f'{clip}.json')))
    meta = {}
    for i, ln in enumerate(script['lines']):
        if ln.get('speaker') != spk:
            continue
        text = voice.synth_text(ln, cast)
        dry, _, info = syn.voice_line(text, spk, ln.get('emotion', ''), ln.get('speed', 1.0))
        sf.write(os.path.join(OUT, f'{i:02d}-{spk}.wav'), dry, voice.SR, subtype='FLOAT')
        meta[f'{i:02d}'] = {'text': ln['text'], 'say': text, **info}
        print(i, text, info)
    json.dump(meta, open(os.path.join(OUT, 'scene.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
