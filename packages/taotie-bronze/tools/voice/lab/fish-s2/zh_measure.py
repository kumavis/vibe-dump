#!/usr/bin/env python
"""Measure Mandarin no-reference takes (no Mandarin ASR is installed, so: pitch, rate, voicing, pauses).
Run in the production venv:  (cd ../.. && ./.venv/bin/python lab/fish-s2/zh_measure.py lab/fish-s2/scratch/zh)
Prints one row per take sorted by median F0; chars/s counts Han characters of the spoken text."""
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from analysis import f0_track  # noqa: E402


def measure(path, zh):
    x, sr = sf.read(path, dtype='float32')
    f = f0_track(x, sr)
    st = 12 * np.log2(f / np.median(f)) if len(f) else np.array([0.0])
    st = st[np.abs(st) < 9] if (np.abs(st) < 9).any() else st
    h = int(0.02 * sr)
    n = len(x) // h
    db = 20 * np.log10(np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-9)
    db -= db.max()
    act = db > -40
    dur = len(x) / sr
    han = len(re.findall(r'[一-鿿]', zh))
    return dict(seconds=round(dur, 2), f0_hz=round(float(np.median(f)), 1) if len(f) else 0,
                f0_p10=round(float(np.percentile(f, 10)), 1) if len(f) else 0,
                f0_std_st=round(float(st.std()), 2), chars_s=round(han / dur, 2),
                voiced_frac=round(len(f) / max(1, int(dur / 0.01)), 2), active_frac=round(float(act.mean()), 2))


def main():
    out = Path(sys.argv[1])
    R = json.load(open(out / 'renders.json'))
    rows = []
    for r in R:
        p = out / r['file']
        if p.exists() and 'zh' in r:
            rows.append(dict(file=r['file'], hint=r.get('hint'), **measure(p, r['zh'])))
    json.dump(rows, open(out / 'zh-metrics.json', 'w'), indent=1)
    for m in sorted(rows, key=lambda m: m['f0_hz']):
        print(f"{m['file']:22s} {m['hint']:7s} {m['seconds']:6.2f}s f0={m['f0_hz']:6.1f} p10={m['f0_p10']:6.1f} "
              f"std={m['f0_std_st']:5.2f} {m['chars_s']:5.2f}ch/s voiced={m['voiced_frac']:.2f} active={m['active_frac']:.2f}")


if __name__ == '__main__':
    main()
