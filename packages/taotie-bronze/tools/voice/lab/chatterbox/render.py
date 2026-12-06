#!/usr/bin/env python
"""Batch renderer: a JSON list of takes -> trimmed, -3 dBFS-peak mono WAVs + renders.json.

  .venv/bin/python render.py jobs.json OUT_DIR --variant original [--force]
  .venv/bin/python render.py jobs.json OUT_DIR --variant turbo    [--force]

Each job: {"file": "d1__ding-lewis__t1.wav", "variant": "original|turbo", "voice": "ding",
           "text": "...", "seed": 1, "settings": {"exaggeration": .7, "cfg_weight": .3, ...},
           ...any extra keys are carried through to renders.json}
One process loads ONE variant (--variant; default both, sequentially) to keep memory down. Existing files are
skipped unless --force; renders.json in OUT_DIR is merged, keyed by file.
"""
import json
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf

from synth import Engine, finish


def main():
    jobs = json.load(open(sys.argv[1]))
    out = Path(sys.argv[2])
    force = '--force' in sys.argv
    out.mkdir(parents=True, exist_ok=True)
    rp = out / 'renders.json'
    rec = {r['file']: r for r in json.load(open(rp))} if rp.exists() else {}
    if '--sim-only' in sys.argv:          # backfill spk_sim for existing takes
        eng = Engine('original')
        for j in jobs:
            p = out / j['file']
            if p.exists() and j['file'] in rec:
                eng._set_voice(j['voice'], 0.5)
                x, sr = sf.read(p, dtype='float32')
                rec[j['file']]['spk_sim'] = round(eng.speaker_sim(x, sr, j['voice']), 3)
        json.dump(list(rec.values()), open(rp, 'w'), indent=1)
        return
    variants = [sys.argv[sys.argv.index('--variant') + 1]] if '--variant' in sys.argv else ['original', 'turbo']
    for variant in variants:
        todo = [j for j in jobs if j['variant'] == variant and (force or not (out / j['file']).exists())]
        if not todo:
            continue
        eng = Engine(variant)
        print(f'[{variant}] loaded in {eng.load_s:.1f}s, {len(todo)} takes', flush=True)
        for j in todo:
            t = time.time()
            x, sr = eng.generate(j['text'], j['voice'], j.get('seed', 0), **j.get('settings', {}))
            if eng.device == 'mps':
                import torch
                torch.mps.synchronize()
            dt = time.time() - t
            raw_peak = float(np.abs(x).max())
            raw_s = len(x) / sr
            y = finish(x, sr)
            (out / j['file']).parent.mkdir(parents=True, exist_ok=True)
            sf.write(out / j['file'], y, sr, subtype='PCM_16')
            sim = eng.speaker_sim(x, sr, j['voice'])
            r = dict(j, sr=sr, spk_sim=round(sim, 3), seconds=round(len(y) / sr, 3), raw_seconds=round(raw_s, 3),
                     compute_s=round(dt, 2), rtf=round(dt / max(raw_s, 1e-3), 3),
                     raw_peak_db=round(20 * np.log10(max(raw_peak, 1e-9)), 2))
            rec[j['file']] = r
            print(f"  {j['file']}: {r['seconds']:.2f}s  rtf {r['rtf']:.2f}", flush=True)
            json.dump(list(rec.values()), open(rp, 'w'), indent=1)
        del eng
    json.dump(list(rec.values()), open(rp, 'w'), indent=1)


if __name__ == '__main__':
    main()
