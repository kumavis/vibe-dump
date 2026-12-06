#!/usr/bin/env python3
"""Bit-identity guard: `regress.py save` stores outputs of the legacy flag combinations; `regress.py check`
re-renders them and reports the max abs difference (must be 0.0)."""
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bronze  # noqa: E402

D = os.path.join(HERE, 'models', 'regress')
CASES = [('scene/05-ding', 'ding', d, a, r) for d in bronze.DESIGNS[:4] for a, r in ((0.6, 1.0), (1.0, 0.5))] + \
        [('inputs/y1', 'yi', d, 0.6, 1.0) for d in ('physical', 'hybrid')]


def main(mode):
    os.makedirs(D, exist_ok=True)
    bad = 0
    for src, ves, d, a, r in CASES:
        x = bronze.load(os.path.join(HERE, 'models', src + '.wav'))
        y, _ = bronze.process(x, ves, d, a, ring=r)
        p = os.path.join(D, f'{src.replace("/", "_")}_{d}_{a}_{r}.npy')
        if mode == 'save':
            np.save(p, y)
        else:
            ref = np.load(p)
            diff = float(np.abs(ref - y).max()) if ref.shape == y.shape else float('inf')
            bad += diff != 0
            print(f'{src:14} {d:9} a{a} ring{r}: max|diff| = {diff}')
    if mode != 'save':
        print('BIT-IDENTICAL' if not bad else f'{bad} CASES DIFFER')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'check')
