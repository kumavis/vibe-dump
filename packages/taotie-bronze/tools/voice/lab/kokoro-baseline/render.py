#!/usr/bin/env python3
"""Kokoro baseline for the voice bake-off (candidate id `kokoro`).

Renders every audition line + both dialogues in podcast/review/voices/lines.json with the
production cast (tools/voice/cast.json) through the production engine, in two variants:
  dry      cast voice (speed/pitch/emotion nudge, levelled), no effects
  show-fx  the same through the bronze chain (dsp.bronze), as heard in finished clips
-> podcast/review/voices/kokoro/*.wav + manifest.json (same schema as the candidates).

Run:  tools/voice/.venv/bin/python tools/voice/lab/kokoro-baseline/render.py
"""
import json
import os
import resource
import sys
import time

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
VOICE = os.path.dirname(os.path.dirname(HERE))
PKG = os.path.dirname(os.path.dirname(VOICE))
sys.path.insert(0, VOICE)
import analysis as an  # noqa: E402
import dsp  # noqa: E402
import engines  # noqa: E402
from voice import Synth, load_cast  # noqa: E402
from dsp import SR  # noqa: E402

OUT = os.path.join(PKG, 'podcast', 'review', 'voices', 'kokoro')
LINES = os.path.join(PKG, 'podcast', 'review', 'voices', 'lines.json')
CACHE = os.path.join(PKG, '.work', 'kokoro-baseline', 'tts-cache')


def peak_norm(x, db=-3.0):
    p = float(np.abs(x).max())
    return (x * (10 ** (db / 20) / p)).astype(np.float32) if p > 0 else x.astype(np.float32)


def f0_std_st(x, sr):
    f = an.f0_track(x, sr)
    if len(f) < 3:
        return 0.0, 0
    st = 12 * np.log2(f / np.median(f))
    return round(float(np.std(st)), 2), round(float(np.median(f)), 1)


def measure(sig, dry_for_f0, ref):
    hyp = engines.asr(sig, SR)
    std, med = f0_std_st(dry_for_f0, SR)
    return {'seconds': round(len(sig) / SR, 2), 'wer': round(an.wer(ref, hyp), 3), 'f0_hz': med,
            'f0_std_st': std, 'asr': hyp}


def main():
    os.makedirs(OUT, exist_ok=True)
    cast = load_cast()
    with open(LINES) as f:
        L = json.load(f)
    import shutil
    shutil.rmtree(CACHE, ignore_errors=True)  # fresh synth every run so rtf is measured
    syn = Synth(cast, CACHE)
    for f in os.listdir(OUT):
        if f.endswith('.wav'):
            os.remove(os.path.join(OUT, f))
    gap = float(cast.get('defaultGap', 0.25))
    samples = []

    def write(name, sig, meta):
        sf.write(os.path.join(OUT, name), sig, SR, subtype='PCM_16')
        samples.append({'file': name, **meta})
        print(f"{name:34} {meta['seconds']:5.2f}s WER {meta['wer']:.2f} F0 {meta['f0_hz']:6.1f} "
              f"sd {meta['f0_std_st']:.2f}st  | {meta['asr']}")

    for ln in L['lines']:
        spk = ln['speaker']
        c = cast['speakers'][spk]
        text = ln.get('say') or ln['text']
        dry, wet, info = syn.voice_line(text, spk, ln.get('direction', ''))
        settings = {'voice': c['voice'], 'speed': info['speed'], 'pitch_st': info['pitch'],
                    'kokoro_speed': info['kokoro_speed'], 'emotion_keys': info['emotion_keys']}
        for variant, sig in (('dry', dry), ('show-fx', dsp.trim(wet, SR, thresh_db=-50))):
            sig = peak_norm(sig)
            m = measure(sig, dry, text)
            write(f"{ln['id']}__{c['voice']}-{variant}__t1.wav", sig, {
                'line': ln['id'], 'speaker': spk, 'voice': c['voice'], 'variant': variant,
                'settings': {**settings, 'fx': variant == 'show-fx'}, 'sent': text, **m,
                'pick': variant == 'dry'})

    for dl in L.get('dialogues', []):
        turns = []
        for t in dl['turns']:
            dry, wet, info = syn.voice_line(t.get('say') or t['text'], t['speaker'], dl.get('direction', ''))
            turns.append((t, dry, wet))
        ref = ' '.join(t['text'] for t in dl['turns'])
        for variant in ('dry', 'show-fx'):
            parts = []
            for i, (t, dry, wet) in enumerate(turns):
                parts.append(dry if variant == 'dry' else dsp.trim(wet, SR, thresh_db=-50))
                if i < len(turns) - 1:
                    parts.append(np.zeros(int(gap * SR), np.float32))
            sig = peak_norm(np.concatenate(parts))
            # F0 spread per character is what matters; for a dialogue report it over the dry turns of all speakers
            dry_all = np.concatenate([d for _, d, _ in turns])
            m = measure(sig, dry_all, ref)
            write(f"{dl['id']}__cast-{variant}__t1.wav", sig, {
                'line': dl['id'], 'speaker': 'both', 'voice': 'bm_lewis+bf_isabella', 'variant': variant,
                'settings': {'stitched': True, 'gap_s': gap, 'fx': variant == 'show-fx'},
                'sent': ' | '.join(t['text'] for t in dl['turns']), **m, 'pick': variant == 'dry'})

    audio = syn.audio_s or 1
    rtf = round(syn.synth_s / audio, 3) if syn.synth_s else None
    peak = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1e9  # macOS: bytes
    man = {
        'model': 'kokoro', 'title': 'Kokoro 82M v0.19 (current show voice)',
        'source': 'kokoro-en-v0_19 via sherpa-onnx < 2 (already on disk at ~/.paseo/models/local-speech)',
        'license': 'Apache-2.0 (weights and code) — commercial use OK',
        'runtime': 'sherpa-onnx, CPU (ONNX Runtime)', 'disk_gb': 0.35, 'rtf': rtf, 'peak_ram_gb': round(peak, 2),
        'controls': ('Voice id and a global speed multiplier only; the production pipeline adds a tape-style '
                     'pitch shift and per-emotion speed/pitch/gain nudges matched from keywords in the '
                     "direction (e.g. 'shouting', 'smug', 'deadpan'). No prosody, emphasis, laughter or "
                     'emotion control inside the model. Deterministic: one take per line.'),
        'verdict': ('The reference. Clean, intelligible and stable, fast on CPU, with a pleasant British cast — '
                    'but emotionally flat: shouting, deadpan and delight all come out as the same read, '
                    'only nudged in rate and pitch. DING = bm_lewis -1 st slowed; YI = bf_isabella +1 st.'),
        'notes': ('dry = cast voice with pitch/speed/emotion nudges, no FX. show-fx = same through the bronze '
                  'chain, as heard in the finished show. The dry take is marked pick so A/B against the candidates (all dry) is fair. Dialogues are stitched turns with the show gap. '
                  'WER is against the pronunciation-safe `say` text; F0 measured on the dry voice '
                  '(analysis.f0_track YIN; f0_std_st = std of 12*log2(f0/median)). Caution: on the low, pitched-down '
                  'DING voice YIN makes octave errors (31% of frames on d4), so DING spread is noisy; without them '
                  'it is still ~4.2 st, so DING\'s figure is not simply an artefact.'),
        'samples': samples,
    }
    with open(os.path.join(OUT, 'manifest.json'), 'w') as f:
        json.dump(man, f, indent=1)
    print(f'-> {OUT}  ({len(samples)} samples, rtf {rtf})')


if __name__ == '__main__':
    main()
