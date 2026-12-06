#!/usr/bin/env python
"""Measure S2 re-voicings against Dia's source take and the script (production venv: Parakeet).

  (cd ../.. && ./.venv/bin/python lab/fish-s2/vc_measure.py OUT_DIR)   -> OUT_DIR/metrics.json (+ the Dia source rows)
Per take: WER vs the spoken text, duration, median F0, F0 std (st), F0-contour correlation with Dia's take
(semitone contours, voiced frames, both time-normalised to 200 points), energy share above 4 kHz and 8 kHz,
noise floor (10th percentile of 20 ms frame level within the active span, dB re peak frame), laugh proxy
for L04 (seconds of audio after the last recognised word's estimated end is not available, so: unvoiced-but-
active time in the final 30% of the take, s), speaker similarity filled in later by vc_spk.py.
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

VOICE = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(VOICE))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from analysis import f0_track, wer  # noqa: E402
from engines import asr  # noqa: E402
from analyze import clean_ref  # noqa: E402


def f0_frames(x, sr, hop=0.01):
    """F0 per 10 ms frame (0 = unvoiced), using analysis.f0_track frame by frame via a gate trick."""
    xx = np.asarray(x, dtype=np.float64)
    from scipy.signal import resample_poly
    if sr > 16000:
        xx = resample_poly(xx, 16000, sr)
    s = 16000
    W, H, tmax, tmin = int(0.04 * s), int(hop * s), int(s / 55), int(s / 500)
    n = (len(xx) - W - tmax) // H
    out = np.zeros(max(n, 0))
    for k in range(max(n, 0)):
        fr = xx[k * H:k * H + W + tmax]
        a = fr[:W]
        if (a ** 2).mean() < 1e-6:
            continue
        d = np.array([np.sum((a - fr[t:t + W]) ** 2) for t in range(1, tmax + 1)])
        cm = d * np.arange(1, tmax + 1) / np.maximum(np.cumsum(d), 1e-12)
        c = np.where(cm[tmin - 1:] < 0.15)[0]
        if len(c):
            out[k] = s / (c[0] + tmin)
    return out


def contour(x, sr):
    f = f0_frames(x, sr)
    v = f > 0
    if v.sum() < 5:
        return None
    st = 12 * np.log2(f[v] / np.median(f[v]))
    st = np.clip(st, -9, 9)
    idx = np.where(v)[0] / len(f)
    return np.interp(np.linspace(0, 1, 200), idx, st)


def frames_db(x, sr, hop=0.02):
    h = int(hop * sr)
    n = len(x) // h
    r = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1) + 1e-12)
    return 20 * np.log10(r / r.max())


def measure(path, text, src=None):
    x, sr = sf.read(path, dtype='float32')
    if x.ndim == 2:
        x = x.mean(1)
    hyp = asr(x, sr)
    f = f0_track(x, sr)
    st = 12 * np.log2(f / np.median(f)) if len(f) else np.array([0.0])
    st = st[np.abs(st) < 9] if (np.abs(st) < 9).any() else st
    X = np.abs(np.fft.rfft(x)) ** 2
    fr = np.fft.rfftfreq(len(x), 1 / sr)
    db = frames_db(x, sr)
    act = np.where(db > -40)[0]
    floor = float(np.percentile(db[act[0]:act[-1] + 1], 10)) if len(act) else 0.0
    dur = len(x) / sr
    tail = x[int(0.7 * len(x)):]
    tdb = frames_db(tail, sr) + 20 * np.log10(np.abs(tail).max() / max(np.abs(x).max(), 1e-9) + 1e-9)
    tf = f0_frames(tail, sr)
    m = dict(asr=hyp, wer=round(wer(clean_ref(text), hyp), 3), seconds=round(dur, 2),
             f0_hz=round(float(np.median(f)), 1) if len(f) else 0, f0_std_st=round(float(st.std()), 2),
             hf4k=round(float(X[fr > 4000].sum() / X.sum()), 4), hf8k=round(float(X[fr > 8000].sum() / X.sum()), 5),
             noise_floor_db=round(floor, 1),
             tail_unvoiced_active_s=round(float(((tdb[:len(tf) // 2] > -35).sum() * 0.02) - (tf > 0).sum() * 0.01), 2))
    if src is not None:
        a, b = contour(x, sr), contour(*src)
        m['f0_contour_r'] = round(float(np.corrcoef(a, b)[0, 1]), 3) if a is not None and b is not None else None
    return m


def main():
    out = Path(sys.argv[1])
    R = json.load(open(out / 'renders.json'))
    rows = []
    src_cache = {}
    DIA = Path(__file__).resolve().parents[4] / 'podcast/clips/07-cold-open-mixed/takes/yi'
    for r in R:
        sp = DIA / r['dia_pick']
        if sp not in src_cache:
            y, s = sf.read(sp, dtype='float32')
            src_cache[sp] = (y, s)
            mm = measure(sp, r['ref'])
            rows.append(dict(file='dia:' + r['dia_pick'], line=r['line'], **mm))
        m = measure(out / r['file'], r['ref'], src_cache[sp])
        rows.append(dict(file=r['file'], line=r['line'], variant=r['variant'], **m))
        print(r['file'], m['wer'], m['f0_hz'], m.get('f0_contour_r'), m['asr'], flush=True)
    json.dump(rows, open(out / 'metrics.json', 'w'), indent=1)


if __name__ == '__main__':
    main()
