"""Signal processing for the bronze voices and the mix bus (numpy/scipy, 48 kHz)."""
from fractions import Fraction
import numpy as np
from scipy.signal import resample_poly, lfilter, iirpeak, butter, sosfilt
from scipy.ndimage import minimum_filter1d, uniform_filter1d

SR = 48000


def db(x):
    return 10 ** (x / 20)


# ---------------------------------------------------------------- pitch / rate
def to_48k_pitched(x, sr_in, semitones):
    """Resample to SR while shifting pitch AND formants by `semitones` (tape-style).
    Duration scales by 2^(-st/12); the caller pre-compensates via Kokoro's speed."""
    p = 2 ** (semitones / 12)
    ratio = Fraction(SR / (sr_in * p)).limit_denominator(400)
    return resample_poly(x, ratio.numerator, ratio.denominator).astype(np.float32)


def trim(x, sr, thresh_db=-42, pad=0.012):
    """Trim leading/trailing silence (relative to the line's peak short-term RMS)."""
    h = int(0.005 * sr)
    n = len(x) // h
    if n < 3:
        return x
    r = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1) + 1e-12)
    ref = r.max()
    on = np.where(20 * np.log10(r / ref) > thresh_db)[0]
    if not len(on):
        return x
    a = max(0, on[0] * h - int(pad * sr))
    b = min(len(x), (on[-1] + 1) * h + int(pad * sr))
    y = x[a:b].copy()
    f = min(len(y) // 4, int(0.004 * sr))
    if f > 0:
        y[:f] *= np.linspace(0, 1, f)
        y[-f:] *= np.linspace(1, 0, f)
    return y


# ---------------------------------------------------------------- bronze FX
def _hp(x, fc, order=2):
    return sosfilt(butter(order, fc, 'highpass', fs=SR, output='sos'), x)


def _lp(x, fc, order=2):
    return sosfilt(butter(order, min(fc, SR * 0.45), 'lowpass', fs=SR, output='sos'), x)


def resonators(x, modes):
    """Sum of resonant peaks: modes = [[freq, Q, gain_db], ...]."""
    y = np.zeros_like(x)
    for f, q, g in modes:
        b, a = iirpeak(f, q, fs=SR)
        y += db(g) * lfilter(b, a, x)
    return y


def comb_ring(x, delays_ms, feedback, damp_hz):
    """Short feedback combs with incommensurate delays = metallic ring of the vessel walls."""
    y = np.zeros_like(x)
    for d in delays_ms:
        D = max(1, int(round(d * SR / 1000)))
        a = np.zeros(D + 1)
        a[0], a[D] = 1.0, -feedback
        y += lfilter([0] * D + [1.0], a, x)
    y /= len(delays_ms)
    return _lp(y, damp_hz)


def room(x, rt60, size=1.0, damp_hz=5000, predelay_ms=8):
    """Small Schroeder room: 4 parallel combs -> 2 allpasses, damped. Mono."""
    pre = int(predelay_ms * SR / 1000)
    xin = np.concatenate([np.zeros(pre), x])
    out = np.zeros_like(xin)
    for d in (29.7, 37.1, 41.1, 43.7):
        D = int(d * size * SR / 1000)
        g = 10 ** (-3 * (D / SR) / max(rt60, 0.05))
        a = np.zeros(D + 1)
        a[0], a[D] = 1.0, -g
        out += lfilter([1.0], a, xin)
    out /= 4
    for d, g in ((5.0, 0.7), (1.7, 0.7)):
        D = int(d * size * SR / 1000)
        b = np.zeros(D + 1)
        a = np.zeros(D + 1)
        b[0], b[D] = -g, 1.0
        a[0], a[D] = 1.0, -g
        out = lfilter(b, a, out)
    return _lp(out, damp_hz)[:len(x)]


def bronze(x, fx, tail=0.0):
    """The per-speaker 'voice from a vessel' chain. fx keys (all optional):
       wet 0..1 master, highpass, body {modes, mix}, ring {delays_ms, feedback, damp_hz, mix},
       room {rt60, size, damp_hz, mix}, drive {amount, mix}, presence {freq, gain_db, q}.
    Returns signal padded by `tail` seconds for reverb/ring tails."""
    x = np.concatenate([np.asarray(x, dtype=np.float64), np.zeros(int(tail * SR))])
    if not fx or fx.get('bypass'):
        return x.astype(np.float32)
    wet = float(fx.get('wet', 1.0))
    if fx.get('highpass'):
        x = _hp(x, fx['highpass'])
    y = x.copy()
    if 'body' in fx:
        y = y + wet * fx['body'].get('mix', 0.3) * resonators(x, fx['body']['modes'])
    if 'ring' in fx:
        r = fx['ring']
        y = y + wet * r.get('mix', 0.1) * comb_ring(x, r['delays_ms'], r['feedback'], r.get('damp_hz', 4000))
    if 'presence' in fx:  # peaking EQ for intelligibility after the colouring
        p = fx['presence']
        b, a = iirpeak(p['freq'], p.get('q', 1.0), fs=SR)
        y = y + (db(p['gain_db']) - 1) * lfilter(b, a, y)
    if 'drive' in fx:
        d = fx['drive']
        k = d.get('amount', 1.5)
        pk = np.abs(y).max() + 1e-9
        sat = np.tanh(k * y / pk) / np.tanh(k) * pk
        y = (1 - wet * d.get('mix', 0.3)) * y + wet * d.get('mix', 0.3) * sat
    if 'room' in fx:
        r = fx['room']
        y = y + wet * r.get('mix', 0.15) * room(y, r['rt60'], r.get('size', 1.0), r.get('damp_hz', 5000),
                                               r.get('predelay_ms', 8))
    # keep the line's loudness ~ the dry line's so dry/wet comparisons are fair
    rd = np.sqrt(np.mean(x ** 2) + 1e-12)
    ry = np.sqrt(np.mean(y ** 2) + 1e-12)
    return (y * (rd / ry)).astype(np.float32)


# ---------------------------------------------------------------- envelopes
def envelope(x, fps, n_frames, attack=0.035, release=0.1, gate_db=-38, ref=None, top=0.9):
    """Per-video-frame loudness 0..1 of one speaker track. dB-domain mapping between the gate
    and `ref` (the speaker's ~95th percentile active level), one-pole attack/release on a 1 ms
    grid, then exactly 0 below a small floor. Returns (list, ref_db)."""
    h = SR // 1000
    n = len(x) // h
    if n == 0 or not np.any(np.abs(np.asarray(x[:n * h])) > 1e-9):  # a silent speaker: mouth stays shut
        return [0.0] * n_frames, ref
    r = np.sqrt((np.asarray(x[:n * h], dtype=np.float64).reshape(n, h) ** 2).mean(1) + 1e-14)
    # 10 ms RMS window
    r = np.sqrt(uniform_filter1d(r ** 2, 10))
    L = 20 * np.log10(r)
    if ref is None:
        act = L[L > L.max() - 40]
        ref = float(np.percentile(act, 95)) if len(act) else 0.0
    lo = ref + gate_db
    v = np.clip((L - lo) / (ref - lo), 0, None) * top
    v[L < lo] = 0
    # one-pole asymmetric smoothing at 1 kHz
    aa = np.exp(-1 / (attack * 1000))
    ar = np.exp(-1 / (release * 1000))
    s = np.empty_like(v)
    prev = 0.0
    for i, t in enumerate(v):
        c = aa if t > prev else ar
        prev = c * prev + (1 - c) * t
        s[i] = prev
    out = []
    for k in range(n_frames):
        a = int(round((k - 0.5) / fps * 1000))
        b = int(round((k + 0.5) / fps * 1000))
        seg = s[max(0, a):max(0, min(n, b))]
        val = float(seg.mean()) if len(seg) else 0.0
        out.append(0.0 if val < 0.03 else round(min(1.0, val), 3))
    return out, ref


# ---------------------------------------------------------------- mix bus
def pan(x, p):
    """Constant-power pan, p in -1 (left) .. +1 (right). -> (n, 2)"""
    th = (p + 1) * np.pi / 4
    return np.stack([x * np.cos(th), x * np.sin(th)], axis=1)


def pink(n, seed=7):
    rng = np.random.default_rng(seed)
    w = rng.standard_normal(n)
    b = [0.049922035, -0.095993537, 0.050612699, -0.004408786]
    a = [1, -2.494956002, 2.017265875, -0.522189400]
    y = lfilter(b, a, w)
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-12)


def compress(x, threshold_db=-24, ratio=2.0, knee_db=6, attack=0.01, release=0.15, block=48):
    """Gentle stereo-linked RMS compressor on a 1 ms control grid. Gain is never > 1."""
    n = x.shape[0] // block
    m = (x[:n * block] ** 2).mean(axis=1).reshape(n, block).mean(1)
    L = 10 * np.log10(m + 1e-14)
    over = L - threshold_db
    gr = np.where(over <= -knee_db / 2, 0,
                  np.where(over >= knee_db / 2, over * (1 - 1 / ratio),
                           (1 - 1 / ratio) * (over + knee_db / 2) ** 2 / (2 * knee_db)))
    aa = np.exp(-block / (attack * SR))
    ar = np.exp(-block / (release * SR))
    s = np.empty_like(gr)
    prev = 0.0
    for i, g in enumerate(gr):
        c = aa if g > prev else ar
        prev = c * prev + (1 - c) * g
        s[i] = prev
    g = db(-s)
    gs = np.interp(np.arange(x.shape[0]), np.arange(n) * block + block / 2, g)
    return x * gs[:, None], float(s.max())


def limit(x, ceiling_db=-1.2, lookahead=0.003, hold=0.03, os_=4):
    """Lookahead brick-wall limiter on 4x-oversampled peaks (true-peak aware)."""
    up = resample_poly(x, os_, 1, axis=0)
    pk = np.abs(up).max(axis=1)
    pk = pk[:x.shape[0] * os_].reshape(-1, os_).max(1)
    pk = np.maximum(pk, np.abs(x).max(axis=1)[:len(pk)])
    c = db(ceiling_db)
    tgt = np.minimum(1.0, c / np.maximum(pk, 1e-9))
    W = max(1, int(lookahead * SR))
    g = minimum_filter1d(tgt, size=2 * W + 1 + int(hold * SR), mode='nearest')
    g = uniform_filter1d(g, size=W, mode='nearest')
    g = np.minimum(g, 1.0)
    out = x[:len(g)] * g[:, None]
    return out, float(20 * np.log10(g.min())), g
