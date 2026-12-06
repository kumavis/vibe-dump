"""Objective checks (we can't listen): WER, F0, loudness, true peak."""
import re
import numpy as np
from scipy.signal import resample_poly

_NUM = {'0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six',
        '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten'}


def words(s):
    s = s.lower().replace('’', "'")
    s = re.sub(r"[^a-z0-9' ]+", ' ', s.replace('-', ' '))
    s = re.sub(r'(\w)our\b', r'\1or', s)  # rumour/rumor, colour/color
    return [_NUM.get(w, w).strip("'") for w in s.split() if w.strip("'")]


def wer(ref, hyp):
    r, h = words(ref), words(hyp)
    if not r:
        return 0.0 if not h else 1.0
    d = list(range(len(h) + 1))
    for i in range(1, len(r) + 1):
        prev, d[0] = d[0], i
        for j in range(1, len(h) + 1):
            cur = min(d[j] + 1, d[j - 1] + 1, prev + (r[i - 1] != h[j - 1]))
            prev, d[j] = d[j], cur
    return d[len(h)] / len(r)


def f0_track(x, sr, fmin=55.0, fmax=500.0, hop=0.01, win=0.04, thresh=0.15):
    """Vectorised YIN. Returns voiced F0 values (Hz)."""
    x = np.asarray(x, dtype=np.float64)
    if sr > 16000:
        x = resample_poly(x, 16000, sr)
        sr = 16000
    W = int(win * sr)
    H = int(hop * sr)
    tmax = int(sr / fmin)
    tmin = int(sr / fmax)
    n = (len(x) - W - tmax) // H
    if n <= 0:
        return np.array([])
    idx = np.arange(n) * H
    frames = np.stack([x[i:i + W + tmax] for i in idx])
    energy = (frames[:, :W] ** 2).mean(1)
    gate = energy > (energy.max() * 10 ** (-35 / 10))
    out = []
    for fr, ok in zip(frames, gate):
        if not ok:
            continue
        a = fr[:W]
        d = np.array([np.sum((a - fr[t:t + W]) ** 2) for t in range(1, tmax + 1)])
        cm = d * np.arange(1, tmax + 1) / np.maximum(np.cumsum(d), 1e-12)
        cand = np.where(cm[tmin - 1:] < thresh)[0]
        if not len(cand):
            continue
        t = cand[0] + tmin - 1
        while t + 1 < len(cm) and cm[t + 1] < cm[t]:
            t += 1
        # parabolic refinement
        if 0 < t < len(cm) - 1:
            a_, b_, c_ = cm[t - 1], cm[t], cm[t + 1]
            den = a_ - 2 * b_ + c_
            off = 0.5 * (a_ - c_) / den if den else 0
        else:
            off = 0
        out.append(sr / (t + 1 + off))
    return np.array(out)


def f0_stats(x, sr):
    f = f0_track(x, sr)
    if not len(f):
        return {'median': 0, 'p10': 0, 'p90': 0}
    return {'median': round(float(np.median(f)), 1), 'p10': round(float(np.percentile(f, 10)), 1),
            'p90': round(float(np.percentile(f, 90)), 1)}


def lufs(x, sr):
    import pyloudnorm as pyln
    m = pyln.Meter(sr)
    x = np.asarray(x, dtype=np.float64)
    if x.shape[0] < int(0.5 * sr):
        x = np.concatenate([x, np.zeros((int(0.5 * sr) - x.shape[0],) + x.shape[1:])])
    v = m.integrated_loudness(x)
    return float(v)


def true_peak_db(x, os_=4):
    x = np.asarray(x, dtype=np.float64)
    y = resample_poly(x, os_, 1, axis=0)
    p = max(np.abs(y).max(), np.abs(x).max())
    return 20 * np.log10(max(p, 1e-12))
