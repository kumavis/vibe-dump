#!/usr/bin/env python
"""Remove isolated clicks at the head/tail of takes (production venv):

  ../../../.venv/bin/python declick.py <clip>

A click = an isolated burst of <= 40 ms (two 20 ms frames above -40 dB re peak) separated from
the speech by >= 120 ms - too short to be a syllable (the stray syllables this model adds are
80-160 ms and are left alone and flagged by measure_prod.py). The file is re-cut to ~60 ms before
the first (after the last) real segment, with 5 ms fades; the renders log gets `declicked`.
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

from measure_prod import segments, HERE, PKG


def main():
    clip = sys.argv[1]
    lp = HERE / 'work' / f'{clip}-renders.json'
    R = json.load(open(lp))
    d = PKG / 'podcast/clips' / clip / 'takes/yi'
    for r in R:
        p = d / r['file']
        x, sr = sf.read(p, dtype='float64')
        segs, _ = segments(x, sr)
        if len(segs) < 2:
            continue
        a, b, what = 0, len(x), []
        if segs[0][1] - segs[0][0] + 1 <= 2 and segs[1][0] - segs[0][1] >= 6:
            a = max(0, int(segs[1][0] * 0.02 * sr) - int(0.06 * sr))
            what.append('head')
        if segs[-1][1] - segs[-1][0] + 1 <= 2 and segs[-1][0] - segs[-2][1] >= 6:
            b = min(len(x), int((segs[-2][1] + 1) * 0.02 * sr) + int(0.06 * sr))
            what.append('tail')
        if not what:
            continue
        y = x[a:b].copy()
        f = int(0.005 * sr)
        y[:f] *= np.linspace(0, 1, f)
        y[-f:] *= np.linspace(1, 0, f)
        sf.write(p, y, sr, subtype='PCM_16')
        r['declicked'] = what
        r['seconds'] = round(len(y) / sr, 3)
        print(r['file'], what, f'{len(x) / sr:.2f}s -> {len(y) / sr:.2f}s')
    json.dump(R, open(lp, 'w'), indent=1, ensure_ascii=False)


if __name__ == '__main__':
    main()
