#!/usr/bin/env python
"""Summarise the accent probe (after analyze.py has filled scratch/zhprobe/metrics.json).
Accent proxies (nobody has listened): Parakeet WER/ASR deviations (an accent costs a little WER; a broken take costs a lot),
F0 median vs the reference clip's (does the voice carry over), F0 std, pace (wpm), and 'syllable-timing' evenness:
CV of intervals between energy peaks (Mandarin-like syllable timing -> lower CV than stress-timed English).
  (cd ../.. && ./.venv/bin/python lab/fish-s2/zh_probe_report.py lab/fish-s2/scratch/zhprobe)"""
import collections
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import find_peaks

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from analysis import f0_track  # noqa: E402


def peak_cv(x, sr):
    h = int(0.01 * sr)
    n = len(x) // h
    e = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1))
    e = np.convolve(e, np.hanning(7) / np.hanning(7).sum(), 'same')
    p, _ = find_peaks(e, height=e.max() * 0.15, distance=8)
    d = np.diff(p)
    return float(d.std() / d.mean()) if len(d) > 2 else 0.0


def main():
    out = Path(sys.argv[1])
    R = {r['file']: r for r in json.load(open(out / 'renders.json'))}
    M = json.load(open(out / 'metrics.json'))
    ref_f0 = {}
    g = collections.defaultdict(list)
    for m in M:
        r = R[m['file']]
        w = r['refs'][r['voice']][0]
        if w not in ref_f0:
            y, s = sf.read(w, dtype='float32')
            f = f0_track(y, s)
            ref_f0[w] = float(np.median(f)) if len(f) else 0
        x, sr = sf.read(out / m['file'], dtype='float32')
        m['peak_cv'] = peak_cv(x, sr)
        m['ref_f0'] = ref_f0[w]
        g[(r['speaker'], r['cfg'])].append(m)
    print(f"{'cfg':34s} {'refF0':>6s} {'f0':>6s} {'d_st':>5s} {'std':>5s} {'wpm':>5s} {'cv':>5s} {'wer':>5s}  asr")
    rows = []
    for (ch, cfg), ms in sorted(g.items()):
        a = lambda k: float(np.mean([m[k] for m in ms]))  # noqa: E731
        d = 12 * np.log2(a('f0_hz') / ms[0]['ref_f0']) if ms[0]['ref_f0'] else 0
        print(f"{ch + ' ' + cfg:34s} {ms[0]['ref_f0']:6.0f} {a('f0_hz'):6.0f} {d:5.1f} {a('f0_std_st'):5.2f} {a('wpm'):5.0f} "
              f"{a('peak_cv'):5.2f} {a('wer'):5.2f}  {' | '.join(m['asr'] for m in ms)[:110]}")
        rows.append(dict(speaker=ch, cfg=cfg, ref_f0=ms[0]['ref_f0'], f0=a('f0_hz'), d_st=d, f0_std=a('f0_std_st'),
                         wpm=a('wpm'), peak_cv=a('peak_cv'), wer=a('wer'), asr=[m['asr'] for m in ms]))
    json.dump(rows, open(out / 'probe-summary.json', 'w'), indent=1, ensure_ascii=False)


if __name__ == '__main__':
    main()
