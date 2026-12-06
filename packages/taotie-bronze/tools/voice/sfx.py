"""Synthesised sound effects (no samples). All mono float at dsp.SR, peak-normalised to 1;
the mixer sets their level from cast.json. Deterministic (fixed seeds)."""
import numpy as np
from scipy.signal import butter, sosfilt
from dsp import SR, resonators


def _t(dur):
    return np.arange(int(dur * SR)) / SR


def _norm(x):
    return (x / (np.abs(x).max() + 1e-12)).astype(np.float32)


def _bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], 'bandpass', fs=SR, output='sos'), x)


def chime(f0=587.0, dur=2.2, seed=1, **_):
    """Struck bianzhong-style bronze bell: inharmonic partials, beating pairs, strike transient.
    Higher partials decay much faster, so the ~1.5 s tail is the warm fundamental."""
    t = _t(dur)
    rng = np.random.default_rng(seed)
    # (ratio, amp, T60 seconds) - bell-ish, deliberately inharmonic
    partials = [(1.0, 1.0, 2.2), (1.183, 0.55, 1.6), (2.0, 0.22, 1.0), (2.74, 0.35, 0.8),
                (3.93, 0.18, 0.45), (5.41, 0.12, 0.3), (7.1, 0.06, 0.18)]
    y = np.zeros_like(t)
    for r, a, t60 in partials:
        for det in (-0.9, 0.9):  # doublets -> slow beating, a bronze-bell signature
            f = f0 * r + det * r ** 0.5
            ph = rng.uniform(0, 2 * np.pi)
            y += 0.5 * a * np.sin(2 * np.pi * f * t + ph) * np.exp(-6.91 * t / t60)
    strike = rng.standard_normal(int(0.012 * SR)) * np.exp(-np.arange(int(0.012 * SR)) / (0.002 * SR))
    y[:len(strike)] += 0.25 * _bp(strike, 1500, 9000)
    att = np.minimum(1, t / 0.0015)
    return _norm(y * att)


def gong(f0=88.0, dur=6.0, seed=2, **_):
    """Low, long, final: inharmonic partials with a slight downward glide, a mallet thump,
    and upper partials that bloom a moment after the strike (gong shimmer)."""
    t = _t(dur)
    rng = np.random.default_rng(seed)
    partials = [(1.0, 1.0, 6.0), (1.52, 0.6, 4.5), (2.31, 0.45, 3.5), (2.94, 0.35, 3.0),
                (3.7, 0.3, 2.4), (4.6, 0.22, 2.0), (5.9, 0.15, 1.5), (7.3, 0.1, 1.2), (9.1, 0.07, 0.9)]
    y = np.zeros_like(t)
    glide = 1 - 0.012 * (1 - np.exp(-t / 0.6))
    for i, (r, a, t60) in enumerate(partials):
        f = f0 * r * glide
        ph = 2 * np.pi * np.cumsum(f) / SR + rng.uniform(0, 2 * np.pi)
        bloom = 1 - np.exp(-t / (0.02 + 0.05 * i)) if i > 2 else 1
        y += a * np.sin(ph) * np.exp(-6.91 * t / t60) * bloom
    # beating doublet on the fundamental
    y += 0.4 * np.sin(2 * np.pi * (f0 * 1.008) * t) * np.exp(-6.91 * t / 5.0)
    thump = np.sin(2 * np.pi * 55 * t) * np.exp(-t / 0.05)
    y += 0.8 * thump
    noise = _bp(rng.standard_normal(len(t)), 200, 3000) * np.exp(-t / 0.03)
    y += 0.15 * noise
    att = np.minimum(1, t / 0.004)
    return _norm(y * att)


def crack(dur=0.6, seed=3, **_):
    """Heated plastron cracking: a sharp dry snap, a few splinter ticks, a short bone-body
    resonance, and a tiny high sizzle."""
    t = _t(dur)
    rng = np.random.default_rng(seed)
    y = np.zeros_like(t)
    # main snap: a couple of very short broadband impulses
    for at, a in ((0.0, 1.0), (0.004, 0.7), (0.011, 0.5)):
        i = int(at * SR)
        n = int(0.0025 * SR)
        y[i:i + n] += a * rng.standard_normal(n) * np.exp(-np.arange(n) / (0.0005 * SR))
    # splinter ticks
    for _ in range(14):
        at = 0.015 + rng.exponential(0.05)
        i = int(at * SR)
        if i + 60 >= len(y):
            continue
        n = int(0.0008 * SR)
        y[i:i + n] += rng.uniform(0.05, 0.3) * rng.standard_normal(n) * np.exp(-np.arange(n) / 8)
    y = _bp(y, 700, 7000)
    body = resonators(y, [[1400, 10, 0], [2650, 12, -2], [4100, 14, -5]])
    body *= np.exp(-t / 0.035)
    sizzle = _bp(rng.standard_normal(len(t)), 4000, 12000) * np.exp(-t / 0.12)
    sizzle *= (1 + 0.6 * (rng.random(len(t)) > 0.97))  # spit
    sizzle *= np.minimum(1, t / 0.01)
    out = y + 1.4 * body + 0.04 * sizzle
    return _norm(out)


def pour(dur=1.3, seed=4, **_):
    """Wine into a bronze vessel: a bandpassed stream whose cavity resonance rises as it fills,
    random rising bubble blips, a faint metallic ring. Best effort."""
    t = _t(dur)
    rng = np.random.default_rng(seed)
    env = np.minimum(1, t / 0.08) * np.minimum(1, (dur - t) / 0.25).clip(0)
    stream = _bp(rng.standard_normal(len(t)), 300, 6000)
    # time-varying cavity resonance (rising): process in 40 ms blocks with overlap-add
    out = np.zeros_like(t)
    B = int(0.04 * SR)
    win = np.hanning(2 * B)
    for s in range(0, len(t) - 2 * B, B):
        frac = s / len(t)
        fc = 420 + 900 * frac
        seg = stream[s:s + 2 * B] * win
        out[s:s + 2 * B] += resonators(seg, [[fc, 6, 0], [fc * 2.3, 8, -6]])
    y = 0.6 * out
    # bubbles
    for _ in range(int(32 * dur)):
        at = rng.uniform(0.05, dur - 0.15)
        f = rng.uniform(500, 1800) * (1 + 0.6 * at / dur)
        n = int(rng.uniform(0.008, 0.03) * SR)
        tt = np.arange(n) / SR
        chirp = np.sin(2 * np.pi * (f * tt + 0.5 * f * 6 * tt ** 2))
        i = int(at * SR)
        y[i:i + n] += rng.uniform(0.1, 0.5) * chirp * np.exp(-tt / (n / SR / 3))
    y *= env
    ring = resonators(y, [[1250, 30, -6], [2930, 35, -9]])
    return _norm(y + 0.3 * ring)


def _click(rng, n_ms=4, f=3200, bright=1.0):
    n = int(n_ms / 1000 * SR)
    x = rng.standard_normal(n) * np.exp(-np.arange(n) / (0.0008 * SR))
    x = _bp(x, 1500, 7000) * bright
    return x + 0.6 * resonators(x, [[f, 25, 0], [f * 1.63, 30, -4]])


def torch(hold=2.0, seed=5, steps=True, keys=True, **_):
    """A night guard's torch on the glass for `hold` s: a switch click (press + release) at the start,
    a faint 'presence' (a low room-tone swell, a distant footstep, a soft key jingle on long holds),
    and the click-off at the end. Mostly near-silence: the puppets are frozen."""
    rng = np.random.default_rng(seed + int(hold * 100))
    tail = 0.3
    t = _t(hold + tail)
    y = np.zeros_like(t)
    for at, a, f in ((0.0, 1.0, 3200), (0.018, 0.55, 2700), (hold, 0.8, 3000), (hold + 0.016, 0.45, 2500)):
        c = _click(rng, f=f) * a
        i = int(at * SR)
        y[i:i + len(c)] += c[:len(y) - i]
    # presence: a low air swell under the hold (fades in 0.35 s, out 0.3 s)
    env = np.clip(np.minimum(t / 0.35, (hold - t) / 0.3), 0, 1) ** 2
    air = sosfilt(butter(2, [70, 900], 'bandpass', fs=SR, output='sos'), rng.standard_normal(len(t)))
    y += 0.02 * air / (np.sqrt(np.mean(air ** 2)) + 1e-9) * env
    if steps and hold >= 1.2:  # one or two distant footsteps: soft low thuds with a hard-floor slap
        for k in range(1 if hold < 2.2 else 2):
            at = 0.35 + k * 0.75 + rng.uniform(0, 0.15)
            n = int(0.12 * SR)
            th = rng.standard_normal(n) * np.exp(-np.arange(n) / (0.025 * SR))
            th = sosfilt(butter(2, [60, 400], 'bandpass', fs=SR, output='sos'), th)
            th += 0.25 * _bp(rng.standard_normal(n) * np.exp(-np.arange(n) / (0.004 * SR)), 1500, 5000)
            i = int(at * SR)
            y[i:i + n] += 0.12 * th / (np.abs(th).max() + 1e-9) * (0.8 if k else 1.0)
    if keys and hold >= 1.6:  # a soft key jingle: a few thin inharmonic metal pings
        at0 = rng.uniform(0.5, max(0.6, hold - 0.6))
        for _ in range(5):
            at = at0 + rng.uniform(0, 0.25)
            f0 = rng.uniform(3500, 6500)
            n = int(0.09 * SR)
            tt = np.arange(n) / SR
            ping = sum(np.sin(2 * np.pi * f0 * r * tt) * np.exp(-tt / (0.02 / r)) for r in (1.0, 1.47, 2.09))
            i = int(at * SR)
            y[i:i + n] += 0.02 * rng.uniform(0.5, 1.0) * ping[:len(y) - i]
    return _norm(y)


def drip(seed=6, **_):
    """One drop of wine off a crack onto a hard surface: a rising 'plink' with a tiny splash."""
    rng = np.random.default_rng(seed)
    t = _t(0.35)
    f = 900 + 1700 * (1 - np.exp(-t / 0.012))
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t / 0.028) * np.minimum(1, t / 0.0015)
    sp = _bp(rng.standard_normal(len(t)), 2500, 9000) * np.exp(-t / 0.006)
    y = y + 0.25 * sp
    y += 0.15 * resonators(y, [[1250, 30, -6], [2930, 35, -9]])  # a faint bronze surface under it
    return _norm(y)


def gallery_bed(dur, seed=7, **_):
    """Night-gallery room tone: dark air-handling rumble with a faint 100/150 Hz hum. RMS-normalised."""
    rng = np.random.default_rng(seed)
    n = int(dur * SR)
    air = sosfilt(butter(3, 500, 'lowpass', fs=SR, output='sos'), rng.standard_normal(n))
    air /= np.sqrt(np.mean(air ** 2)) + 1e-9
    t = np.arange(n) / SR
    hum = 0.08 * np.sin(2 * np.pi * 100 * t) + 0.04 * np.sin(2 * np.pi * 150 * t + 1.0)
    slow = 1 + 0.15 * np.sin(2 * np.pi * 0.07 * t + rng.uniform(0, 6))
    y = (air * slow + hum)
    return (y / (np.sqrt(np.mean(y ** 2)) + 1e-9)).astype(np.float32)


SFX = {'chime': chime, 'gong': gong, 'crack': crack, 'pour': pour, 'torch': torch, 'drip': drip}


def make(name, params=None):
    if name not in SFX:
        raise SystemExit(f'unknown sfx {name!r} (have {sorted(SFX)})')
    return SFX[name](**(params or {}))
