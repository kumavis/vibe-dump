"""Objective checks for a take: ASR round-trip WER (local Parakeet via the production
helpers), duration, F0 median / std (semitones), loudness dynamic range, artefact flags."""
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.abspath(os.path.join(HERE, '..', '..')))  # tools/voice
import analysis as an  # noqa: E402
import engines  # noqa: E402


def f0_std_st(f0):
    f0 = np.asarray(f0)
    f0 = f0[f0 > 0]
    if len(f0) < 5:
        return 0.0
    st = 12 * np.log2(f0 / np.median(f0))
    st = st[np.abs(st) < 12]  # drop octave errors
    return float(np.std(st))


def loud_range_db(x, sr, win=0.05):
    """Spread of 50 ms frame levels over active frames (p95 - p10), dB."""
    h = int(win * sr)
    n = len(x) // h
    if n < 4:
        return 0.0
    r = 20 * np.log10(np.sqrt(np.mean(x[:n * h].reshape(n, h) ** 2, 1)) + 1e-9)
    act = r[r > r.max() - 40]
    return float(np.percentile(act, 95) - np.percentile(act, 10))


def max_gap_s(x, sr, thresh_db=-40):
    h = int(0.01 * sr)
    n = len(x) // h
    r = 20 * np.log10(np.sqrt(np.mean(x[:n * h].reshape(n, h) ** 2, 1)) + 1e-9)
    quiet = r < r.max() + thresh_db
    best = cur = 0
    for q in quiet:
        cur = cur + 1 if q else 0
        best = max(best, cur)
    return best * 0.01


def measure(x, sr, ref):
    x = np.asarray(x, dtype=np.float32)
    hyp = engines.asr(x, sr)
    f0 = an.f0_track(x, sr)
    raw_peak = float(np.abs(x).max()) if len(x) else 0.0
    end_rms = float(np.sqrt(np.mean(x[-int(0.03 * sr):] ** 2))) if len(x) else 0.0
    return {
        'seconds': round(len(x) / sr, 2),
        'asr': hyp,
        'wer': round(an.wer(ref, hyp), 3),
        'f0_hz': round(float(np.median(f0)), 1) if len(f0) else 0,
        'f0_std_st': round(f0_std_st(f0), 2),
        'loud_range_db': round(loud_range_db(x, sr), 1),
        'max_gap_s': round(max_gap_s(x, sr), 2),
        'clip_frac': round(float(np.mean(np.abs(x) > 0.999)), 5),
        'end_rms_rel': round(end_rms / (raw_peak + 1e-9), 3),
    }


if __name__ == '__main__':
    import soundfile as sf
    for p in sys.argv[2:]:
        x, sr = sf.read(p)
        if x.ndim == 2:
            x = x.mean(1)
        print(os.path.basename(p), measure(x, sr, sys.argv[1]))
