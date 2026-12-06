"""Rhythm / timing measures for accent comparison (run with tools/voice/.venv).
Syllable nuclei = peaks of the 300-2500 Hz intensity envelope (20 ms smoothing); nPVI over the
peak-to-peak intervals (lower = more syllable-timed, the usual signature of Mandarin-accented
English; native English is stress-timed and higher). Also returns per-half values."""
import numpy as np
from scipy.signal import butter, sosfiltfilt, find_peaks


def nuclei(x, sr):
    sos = butter(4, [300, 2500], 'bandpass', fs=sr, output='sos')
    y = sosfiltfilt(sos, x)
    h = int(0.005 * sr)
    n = len(y) // h
    env = np.sqrt(np.mean(y[:n * h].reshape(n, h) ** 2, 1))
    k = np.ones(4) / 4
    env = np.convolve(env, k, 'same')
    db = 20 * np.log10(env + 1e-9)
    pk, _ = find_peaks(db, prominence=4, distance=int(0.09 / 0.005), height=db.max() - 30)
    return pk * 0.005


def npvi(t):
    d = np.diff(t)
    if len(d) < 3:
        return float('nan')
    return float(100 * np.mean(np.abs(d[1:] - d[:-1]) / ((d[1:] + d[:-1]) / 2)))


def rhythm(x, sr):
    x = np.asarray(x, np.float64)
    t = nuclei(x, sr)
    dur = len(x) / sr
    h = dur / 2
    return dict(npvi=round(npvi(t), 1), rate_nuclei_s=round(len(t) / dur, 2),
                npvi_h1=round(npvi(t[t < h]), 1), npvi_h2=round(npvi(t[t >= h]), 1))
