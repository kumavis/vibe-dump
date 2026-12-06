#!/usr/bin/env python3
"""Stacked spectrograms for visual inspection.
  python spec.py out.png a.wav b.wav ... [--t0 0.5 --t1 2.0 --fmax 5000 --nfft 4096]"""
import argparse
import os

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402
from scipy.signal import spectrogram  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('out')
    ap.add_argument('wavs', nargs='+')
    ap.add_argument('--t0', type=float, default=0.0)
    ap.add_argument('--t1', type=float, default=None)
    ap.add_argument('--fmax', type=float, default=5000)
    ap.add_argument('--fmin', type=float, default=0)
    ap.add_argument('--nfft', type=int, default=4096)
    ap.add_argument('--range', type=float, default=70)
    a = ap.parse_args()
    fig, axs = plt.subplots(len(a.wavs), 1, figsize=(14, 3.2 * len(a.wavs)), squeeze=False)
    for ax, w in zip(axs[:, 0], a.wavs):
        x, sr = sf.read(w, dtype='float64', always_2d=True)
        x = x.mean(1)
        i0 = int(a.t0 * sr)
        i1 = int(a.t1 * sr) if a.t1 else len(x)
        x = x[i0:i1]
        f, t, S = spectrogram(x, sr, nperseg=a.nfft, noverlap=a.nfft - a.nfft // 8, window='hann')
        L = 10 * np.log10(S + 1e-16)
        L -= L.max()
        m = (f <= a.fmax) & (f >= a.fmin)
        ax.pcolormesh(t + a.t0, f[m], L[m], vmin=-a.range, vmax=0, cmap='magma', shading='auto')
        ax.set_title(os.path.basename(w), fontsize=10)
        ax.set_ylabel('Hz')
    axs[-1, 0].set_xlabel('s')
    fig.tight_layout()
    fig.savefig(a.out, dpi=70)


if __name__ == '__main__':
    main()
