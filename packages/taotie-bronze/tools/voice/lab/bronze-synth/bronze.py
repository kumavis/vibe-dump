#!/usr/bin/env python3
"""bronze.py — turn any speech wav into the voice of a talking bronze vessel.

  python bronze.py in.wav --vessel ding|yi --design vocoder|formant|physical|hybrid --amount 0..1 -o out.wav
        [--ring 1.0] [--seed 0] [--no-lid]

Designs (all derive their acoustics from vessels.py, i.e. from the objects' geometry):
  vocoder   A. modal cross-synthesis: WORLD analysis of the speech (f0, spectral envelope, aperiodicity);
               the envelope is re-imposed on a carrier made of BRONZE — a stiff-metal (inharmonically
               stretched) partial series that follows the voice's pitch, a bianzhong minor-third partial,
               and the vessel's own wall modes struck at every glottal pulse. Noise for consonants.
  formant   B. formant synthesis from scratch: a Klatt-style cascade of 4 tracked formant resonators
               (tracked from the input by LPC; durations come from the reference take), excited by a
               struck-metal pulse instead of a glottal pulse, plus the cavity's fixed formants.
               Pass --text to record the line in the output metadata only (timing comes from the take).
  physical  C. the speech drives a modal model of the vessel: fixed air-cavity formants (YI: lid
               opens/closes with loudness), sympathetic wall modes, and every syllable onset STRIKES
               the body (hammer pulse into ~200 modes, T60 per mode from bronze damping), so each
               syllable rings on under the next — ducked so it never buries the words.
  hybrid    D. split-band hybrid: vowels sung by the metal (design A) below a crossover that rises with
               --amount, human consonants (the input) above it, the body/strike ring of C on top.
               amount 0 = the input untouched, 1 = pure metal.

--amount: 0 always returns the input (re-levelled); 1 is the full design; 1..2 exaggerates past the
design point (used to find the intelligibility cliff). In between each design
scales its own parameters (see the design functions) and equal-power-crossfades with the input.
Output: mono 48 kHz float, loudness-matched to the input (LUFS), plus the vessel's ring-out tail.
"""
import argparse
import json
import os
import sys

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly, lfilter, butter, sosfilt, stft, istft, iirpeak, find_peaks
from scipy.ndimage import uniform_filter1d, median_filter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import vessels  # noqa: E402

SR = 48000
HOP_S = 0.005


# ------------------------------------------------------------------ io / helpers
def load(path):
    x, sr = sf.read(path, dtype='float64', always_2d=True)
    x = x.mean(1)
    if sr != SR:
        from math import gcd
        g = gcd(SR, sr)
        x = resample_poly(x, SR // g, sr // g)
    return x


def rms(x):
    return float(np.sqrt(np.mean(np.asarray(x, dtype=np.float64) ** 2) + 1e-20))


def lufs(x):
    import pyloudnorm as pyln
    x = np.asarray(x, dtype=np.float64)
    if len(x) < SR // 2:
        x = np.concatenate([x, np.zeros(SR // 2 - len(x))])
    v = pyln.Meter(SR).integrated_loudness(x)
    return v if np.isfinite(v) else -70.0


def db(v):
    return 10 ** (v / 20)


def lp(x, fc, order=4):
    return sosfilt(butter(order, min(fc, SR * 0.45), 'lowpass', fs=SR, output='sos'), x)


def hp(x, fc, order=4):
    return sosfilt(butter(order, fc, 'highpass', fs=SR, output='sos'), x)


def frame_env(x, hop=None, win=0.02):
    """Short-term RMS (linear) on the analysis hop grid."""
    hop = hop or int(HOP_S * SR)
    n = len(x) // hop + 1
    p = np.concatenate([np.zeros(hop), x ** 2, np.zeros(2 * hop)])
    s = uniform_filter1d(p, int(win * SR))
    idx = np.arange(n) * hop + hop
    return np.sqrt(np.maximum(s[np.minimum(idx, len(s) - 1)], 0) + 1e-14)


def upsample_frames(v, n, hop=None):
    hop = hop or int(HOP_S * SR)
    t = np.arange(len(v)) * hop
    return np.interp(np.arange(n), t, v)


# ------------------------------------------------------------------ the vessel as filters
def modal_bank(exc, freqs, t60, amps, chunk=None):
    """Parallel 2-pole resonators: impulse response sum_i a_i r_i^n sin(w_i n). Unit-amplitude modes."""
    y = np.zeros_like(exc)
    ok = freqs < 0.45 * SR
    for f, T, a in zip(freqs[ok], t60[ok], amps[ok]):
        w = 2 * np.pi * f / SR
        r = 10 ** (-3 / (max(T, 1e-3) * SR))
        y += lfilter([0, a * r * np.sin(w)], [1, -2 * r * np.cos(w), r * r], exc)
    return y


def cavity_filter(x, formants, amount):
    """Fixed cavity formants as parallel band-passes added to the signal (a 'hollow' colouring that
    doesn't follow pitch). Gain normalised so broadband level is ~preserved."""
    if amount <= 0:
        return x
    y = np.zeros_like(x)
    for f, q, g in formants:
        b, a = iirpeak(f, q, fs=SR)
        y += db(g) * lfilter(b, a, x)
    out = x + amount * 2.2 * y
    return out * (rms(x) / (rms(out) + 1e-12))


def lid_cavity(x, v, amount, env01):
    """YI: crossfade lid-closed (boxy, nasal, HF muffled) and lid-open (quarter-wave, bright)
    cavity colourings with the loudness envelope — the lid flaps as she talks."""
    op = cavity_filter(x, v['cavity'], amount)
    cl = cavity_filter(x, v['cavity_closed'], amount)
    # closed lid also shades the top end (the lid is in the way of radiation)
    cl = cl - amount * 0.6 * hp(cl, 3500, 2)
    g = np.clip(env01, 0, 1)
    return g * op + (1 - g) * cl


def loud01(x, attack=0.03, release=0.12, range_db=24):
    """Smoothed loudness 0..1 per sample (for the lid)."""
    e = frame_env(x, win=0.03)
    L = 20 * np.log10(e + 1e-9)
    ref = np.percentile(L[L > L.max() - 40], 90) if np.any(L > L.max() - 40) else L.max()
    v = np.clip((L - (ref - range_db)) / range_db, 0, 1)
    out = np.empty_like(v)
    prev = 0.0
    aa, ar = np.exp(-HOP_S / attack), np.exp(-HOP_S / release)
    for i, t in enumerate(v):
        c = aa if t > prev else ar
        prev = c * prev + (1 - c) * t
        out[i] = prev
    return upsample_frames(out, len(x))


def speech_gate(x, hold=0.15, release=0.08, lookahead=0.03, thresh_db=-32):
    """0/1 'someone is talking' per sample: frames within thresh_db of the line's p95 level, held for
    `hold` s (so gaps between words stay ducked), opened `lookahead` s early (so syllable strikes are
    ducked from their first sample), released over `release` s (so the ring blooms soon after a
    phrase ends)."""
    e = frame_env(x, win=0.02)
    L = 20 * np.log10(e + 1e-9)
    act = (L > np.percentile(L, 95) + thresh_db).astype(float)
    hf = max(1, int(hold / HOP_S))
    la = int(lookahead / HOP_S)
    past = np.convolve(act, np.ones(hf + 1))[:len(act)] > 0          # active within the last `hold`
    g = past[np.minimum(np.arange(len(act)) + la, len(act) - 1)].astype(float)   # ... opened early
    out = np.empty_like(g)
    prev = 0.0
    ar = np.exp(-HOP_S / max(release, 1e-3))
    for i, t in enumerate(g):
        prev = t if t > prev else ar * prev + (1 - ar) * t
        out[i] = prev
    return upsample_frames(out, len(x))


def onsets(x, v):
    """Syllable onsets (sample index, strength 0..1) from the rise of 200-3000 Hz band energy."""
    band = sosfilt(butter(2, [200, 3000], 'bandpass', fs=SR, output='sos'), x)
    e = frame_env(band, win=0.02)
    L = 20 * np.log10(e + 1e-9)
    Ls = uniform_filter1d(L, 4)
    rise = np.maximum(np.diff(Ls, prepend=Ls[0]), 0)
    rise = uniform_filter1d(rise, 3) * 3            # dB per 15 ms
    top = np.percentile(L, 97)
    act = L > top - 30
    pk, _ = find_peaks(rise * act, height=2.5, distance=int(v['min_strike_gap'] / HOP_S))
    out = []
    for p in pk:
        # strength from the level of the syllable nucleus that follows
        nuc = L[p:p + int(0.12 / HOP_S)].max()
        s = float(np.clip((nuc - (top - 24)) / 24, 0, 1))
        if s > 0.05:
            out.append((p * int(HOP_S * SR), s))
    return out


def strike_train(n, ons, v, which):
    """Hammer pulses (raised-cosine, hammer_ms long) at each onset; alternate A/B strike positions."""
    ea = np.zeros(n)
    eb = np.zeros(n)
    L = max(3, int(v['hammer_ms'] * 1e-3 * SR))
    ham = np.sin(np.pi * np.arange(L) / L) ** 2
    for k, (i, s) in enumerate(ons):
        tgt = ea if (k % 2 == 0 or not which) else eb
        j = min(n, i + L)
        tgt[i:j] += s * ham[:j - i]
    return ea, eb


def body_ring(x, v, amount, ring=1.0, ons=None, opt=None):
    """C's body: syllable strikes into the wall modes (+ a little sympathetic drive by the voice).
    Ducked under the voice so it blooms in the gaps. Returns the ring layer (not mixed).
    opt (all optional; absent = the original behaviour, bit for bit):
      ring_db      strike-ring RMS re the voice RMS before ducking (default -2 dB DING, -5 dB YI)
      symp         sympathetic drive level (default 0.45; 0 = the voice doesn't drive the walls)
      ring_cap     longest T60 in s before the --ring/decay scale (default vessel's ring_cap)
      ring_fmax    only modes below this frequency are struck (default: all)
      ring_lp      low-pass the ring layer at this frequency (keeps the consonant band dry)
      duck_db      duck depth under the voice (default 6); duck_release s (default 0.18)
      duck_hold    switch the duck to a speech gate: fully ducked while talking (gaps shorter than
                   duck_hold stay ducked), opens duck_release s after a phrase ends
      symp_t60     longest T60 of the sympathetic resonance (default 0.12 s); symp_lp: low-pass its drive
      hammer_ms    strike pulse length (longer = softer mallet, fewer high modes)
      ring_db <= -90 turns the syllable strikes off (sympathetic resonance only)"""
    o = opt or {}
    m = v['modes']
    if 'ring_fmax' in o:
        keep = m['f'] < o['ring_fmax']
        m = {k: a[keep] for k, a in m.items()}
    n = len(x)
    t60 = np.minimum(m['t60'] * ring, o.get('ring_cap', v['ring_cap']) * ring)
    ons = onsets(x, v) if ons is None else ons
    if 'hammer_ms' in o:
        v = dict(v, hammer_ms=o['hammer_ms'])
    ea, eb = strike_train(n, ons, v, which=True)
    if o.get('ring_db', 0) <= -90:        # strikes off
        ya = yb = np.zeros(n)
    else:
        ya = modal_bank(ea, m['f'], t60, m['amp'] * m['posA'])
        yb = modal_bank(eb, m['f'], t60, m['amp'] * m['posB'])
    # sympathetic: the voice itself (high-passed) through the bank, short decays, low level
    sl = o.get('symp', 0.45)
    if sl > 0:
        drive = hp(x, 150, 2)
        if o.get('symp_lp'):
            drive = lp(drive, o['symp_lp'], 4)
        symp = modal_bank(drive, m['f'], np.minimum(t60, o.get('symp_t60', 0.12)), m['amp'])
        symp *= sl * rms(x) / (rms(symp) + 1e-12)
    else:
        symp = 0
    strike = ya + yb
    if rms(strike) > 0 and o.get('ring_db', 0) > -90:
        # level: strike ring RMS relative to the voice, before ducking
        strike *= db(o.get('ring_db', -2 if v['name'] == 'ding' else -5)) * rms(x) / rms(strike)
    layer = strike + symp
    if o.get('ring_lp'):
        layer = lp(layer, o['ring_lp'], 4)
    # duck under the voice (sidechain): -6 dB while she/he is loud, recovering in gaps
    if 'duck_hold' in o:
        e = speech_gate(x, o['duck_hold'], o.get('duck_release', 0.08))
    else:
        e = loud01(x, attack=0.01, release=o.get('duck_release', 0.18), range_db=30)
    layer *= db(-o.get('duck_db', 6) * e)
    return amount * layer, ons


# ------------------------------------------------------------------ analysis (WORLD)
def world(x, v):
    import pyworld as pw
    lo, hi = v['f0_range']
    f0, t = pw.harvest(x, SR, f0_floor=lo, f0_ceil=hi, frame_period=HOP_S * 1000)
    f0 = pw.stonemask(x, f0, t, SR)
    sp = pw.cheaptrick(x, f0, t, SR, f0_floor=lo, fft_size=2048)
    ap = pw.d4c(x, f0, t, SR, fft_size=2048)
    return f0, sp, ap


def fill_f0(f0):
    v = f0 > 0
    if not v.any():
        return np.full_like(f0, 100.0), v
    idx = np.arange(len(f0))
    return np.interp(idx, idx[v], f0[v]), v



def shaped_noise(sp, n, seed, ap=None, voiced=None, gain=0.7):
    """White noise given the WORLD envelope sqrt(sp) (x sqrt(ap) if given) on the STFT grid."""
    nper, hop = 2048, int(HOP_S * SR)
    N = stft(np.random.default_rng(seed).standard_normal(n), SR, nperseg=nper, noverlap=nper - hop,
             boundary='zeros')[2]
    T = min(N.shape[1], sp.shape[0])
    N = N[:, :T]
    Nw = N / (uniform_filter1d(np.abs(N), 15, axis=0) + 1e-9)
    w = np.sqrt(sp[:T].T)
    if ap is not None:
        a = ap[:T].T
        if voiced is not None:
            a = np.where(voiced[:T][None, :], a, 1.0)
        w = w * np.sqrt(a)
    y = istft(w * Nw * gain, SR, nperseg=nper, noverlap=nper - hop, boundary=True)[1]
    return np.pad(y, (0, max(0, n - len(y))))[:n]

# ------------------------------------------------------------------ A: modal cross-synthesis
def partial_freqs(f0, k, v, amount):
    """Stiff-metal stretched partial k: k f0 sqrt(1 + (k f0 / fs)^2); fs shrinks as amount grows."""
    fs = v['stiff_hz'] / max(amount, 1e-3)
    return k * f0 * np.sqrt(1 + (k * f0 / fs) ** 2)


def sample_env(sp, f):
    """sp: (T, 1025) power envelope on a 2048-pt grid; f: (T,) Hz -> (T,) amplitude (linear interp)."""
    b = f / (SR / 2048)
    i = np.clip(np.floor(b).astype(int), 0, sp.shape[1] - 2)
    w = np.clip(b - i, 0, 1)
    r = np.arange(len(f))
    p = sp[r, i] * (1 - w) + sp[r, i + 1] * w
    return np.sqrt(np.maximum(p, 0))


def design_vocoder(x, v, amount, seed=0):
    """Additive resynthesis: every partial of the voice is replaced by a bronze partial (stretched,
    inharmonic) whose amplitude is the speech envelope sampled AT that partial's frequency — the
    formants survive, the harmonicity doesn't. + a minor-third (bianzhong B-tone) family, + the
    vessel's lower wall modes struck once per glottal period, + envelope-shaped noise for consonants."""
    f0, sp, ap = world(x, v)
    f0i, vf = fill_f0(f0)
    n = len(x)
    T = len(f0i)
    hop = int(HOP_S * SR)
    # voiced weight per frame and per partial: (1 - ap) sharpened with amount
    vfr = vf.astype(float)
    vfr = np.convolve(vfr, np.ones(3) / 3, 'same')       # soften on/offsets (15 ms)
    f0s = upsample_frames(f0i, n)
    y = np.zeros(n)
    kmax = int(15000 / max(40.0, f0i.min()))
    fam = [(k, 1.0, 0.0) for k in range(1, min(kmax, 300) + 1)]
    fam += [(k * v['tierce'], db(-6 - 2 * k) * amount, 1.3) for k in range(1, 7)]   # B-tone family
    for (k, g, ph0) in fam:
        fk_fr = partial_freqs(f0i, k, v, amount)
        if fk_fr.min() > 15000:
            continue
        amp = sample_env(sp, np.minimum(fk_fr, SR / 2 - 50))
        apk = sample_env(ap ** 2, np.minimum(fk_fr, SR / 2 - 50))       # sqrt(ap^2) = ap
        voiced_amp = amp * np.sqrt(np.clip(1 - apk ** (1 + 2 * amount), 0, 1)) * vfr
        voiced_amp *= np.clip((15000 - fk_fr) / 2000, 0, 1)            # anti-alias fade
        fk = partial_freqs(f0s, k, v, amount)
        y += g * upsample_frames(voiced_amp, n) * np.sin(2 * np.pi * np.cumsum(fk) / SR + 0.37 * k * k + ph0)
    # glottal-pulse strikes into the vessel's lower wall modes (fixed, inharmonic, short ring)
    ph1 = np.cumsum(f0s) / SR
    pulses = np.zeros(n)
    pulses[np.where(np.diff(np.floor(ph1)) > 0)[0]] = 1.0
    pulses *= upsample_frames(vfr, n)
    m = v['modes']
    lowm = m['f'] < (1800 if v['name'] == 'ding' else 4500)
    st = modal_bank(pulses, m['f'][lowm], np.minimum(m['t60'][lowm], v['pulse_t60']), m['amp'][lowm])
    st *= upsample_frames(frame_env(y, win=0.03), n)               # follows the voice's loudness
    # noise branch (consonants), calibrated on unvoiced frames against the input
    nz = shaped_noise(sp, n, seed + 1, ap=ap, voiced=vf)
    ex, ey, en = frame_env(x), frame_env(y), frame_env(nz)
    k_ = min(len(ex), len(ey), len(en), T)
    act = ex[:k_] > ex.max() * db(-40)
    vm, um = act & vf[:k_], act & ~vf[:k_]
    if vm.any():
        y *= np.median(ex[:k_][vm] / (ey[:k_][vm] + 1e-9))
        st *= amount * 0.35 * rms(y) / (rms(st) + 1e-12)
    if um.any():
        nz *= np.median(ex[:k_][um] / (en[:k_][um] + 1e-9))
    y = y + st + nz
    y = cavity_filter(y, v['cavity'], 0.6 * amount)
    return y


# ------------------------------------------------------------------ B: formant synthesis
def lpc(frame, order):
    r = np.correlate(frame, frame, 'full')[len(frame) - 1:len(frame) + order]
    if r[0] <= 0:
        return np.r_[1, np.zeros(order)], 0.0
    r[0] *= 1.0001
    a = np.zeros(order + 1)
    a[0] = 1
    e = r[0]
    for i in range(1, order + 1):
        k = -(r[i] + np.dot(a[1:i], r[i - 1:0:-1])) / e
        a[1:i] = a[1:i] + k * a[i - 1:0:-1]
        a[i] = k
        e *= (1 - k * k)
    return a, e


def track_formants(x, nf=4):
    """LPC formant tracks at 10 kHz, 5 ms hop. Returns F (frames x nf), B (frames x nf), lpc list, gain."""
    sr2 = 10000
    y = resample_poly(x, 5, 24)       # 48k -> 10k
    y = lfilter([1, -0.94], [1], y)
    hop = int(HOP_S * sr2)
    win = int(0.025 * sr2)
    n = len(x) // int(HOP_S * SR) + 1
    yp = np.pad(y, (win // 2, win))
    hann = np.hanning(win)
    F = np.zeros((n, nf))
    B = np.zeros((n, nf))
    A = []
    prevF = np.array([500, 1500, 2500, 3500.0])[:nf]
    for i in range(n):
        fr = yp[i * hop:i * hop + win] * hann
        a, e = lpc(fr, 12)
        A.append(a)
        roots = np.roots(a)
        roots = roots[np.imag(roots) > 0]
        fr_ = np.angle(roots) * sr2 / (2 * np.pi)
        bw = -np.log(np.abs(roots) + 1e-9) * sr2 / np.pi
        sel = (fr_ > 150) & (fr_ < 4800) & (bw < 600)
        cand = sorted(zip(fr_[sel], bw[sel]))
        cur = prevF.copy()
        curB = np.array([80, 100, 140, 200.0])[:nf]
        used = set()
        for j in range(nf):    # nearest candidate to the previous track, in order
            best = None
            for ci, (cf, cb) in enumerate(cand):
                if ci in used:
                    continue
                if j > 0 and cf <= cur[j - 1] + 150:
                    continue
                d = abs(cf - prevF[j])
                if best is None or d < best[0]:
                    best = (d, ci, cf, cb)
            if best is not None and best[0] < 900:
                used.add(best[1])
                cur[j], curB[j] = best[2], best[3]
        F[i], B[i] = cur, np.clip(curB, 50, 400)
        prevF = 0.7 * cur + 0.3 * prevF
    F = median_filter(F, size=(5, 1))
    B = median_filter(B, size=(5, 1))
    return F, B, A


def reson_coefs(f, bw):
    r = np.exp(-np.pi * bw / SR)
    c = -r * r
    b = 2 * r * np.cos(2 * np.pi * f / SR)
    a0 = 1 - b - c
    return [a0], [1, -b, -c]


def design_formant(x, v, amount, seed=0):
    f0, sp, ap = world(x, v)
    f0i, vf = fill_f0(f0)
    F, Bw, _ = track_formants(x)
    n = len(x)
    hop = int(HOP_S * SR)
    T = min(len(f0), F.shape[0])
    rng = np.random.default_rng(seed)
    # --- voiced source: a struck-metal pulse per glottal period (+ a soft glottal pulse for body)
    f0s = upsample_frames(f0i, n)
    ph = np.cumsum(f0s) / SR
    pulses = np.zeros(n)
    pulses[np.where(np.diff(np.floor(ph)) > 0)[0]] = 1.0
    m = v['modes']
    metal = modal_bank(pulses, m['f'], np.minimum(m['t60'], v['pulse_t60'] * 0.5), m['amp'])
    glot = lfilter([1], [1, -1.9, 0.905], pulses)          # ~ -12 dB/oct glottal-ish pulse
    glot = hp(glot, 60, 2)
    src = (1 - 0.6 * amount) * glot / (rms(glot) + 1e-12) + amount * 0.9 * metal / (rms(metal) + 1e-12)
    src += 0.06 * rng.standard_normal(n)                    # breath
    # --- frame-wise cascade of the 4 tracked formants (block-constant coefficients, carried state)
    out = np.zeros(n)
    zi = [np.zeros(2) for _ in range(4)]
    for i in range(T):
        a_, b_ = i * hop, min(n, (i + 1) * hop)
        if a_ >= n:
            break
        seg = src[a_:b_]
        for j in range(4):
            bb, aa = reson_coefs(F[i, j], Bw[i, j] * (1 + 0.5 * j))
            seg, zi[j] = lfilter(bb, aa, seg, zi=zi[j])
        out[a_:b_] = seg
    # parallel frication branch (Klatt's parallel path): noise shaped by the take's own envelope
    unv = shaped_noise(sp, n, seed + 1, ap=ap, voiced=vf)
    apm = ap[:, :200].mean(1)            # aperiodicity 0-4.7 kHz
    vw = upsample_frames(np.where(vf[:T], 1 - np.clip(apm[:T], 0, 1), 0.0), n)
    # match the voiced branch's short-term energy to the input's (the formant cascade has no gain model)
    ex = frame_env(lp(x, 4000), win=0.02)
    eo = frame_env(out, win=0.02)
    k = min(len(ex), len(eo))
    gv = upsample_frames(ex[:k] / (eo[:k] + 1e-9), n)
    yv = lp(out * gv * vw, 9000)
    # calibrate the noise branch on the unvoiced frames (WORLD's envelope units are arbitrary)
    eu = frame_env(unv, win=0.02)
    exf = frame_env(x, win=0.02)
    k2 = min(k, len(eu), len(exf))
    um = (~vf[:k2]) & (exf[:k2] > exf.max() * db(-40))
    if um.any():
        unv *= np.median(exf[:k2][um] / (eu[:k2][um] + 1e-9))
    y = yv + unv
    y = cavity_filter(y, v['cavity'], 0.8 * amount)
    return y


# ------------------------------------------------------------------ C: physical filter
def _cavity(y, x, v, amt, lid):
    if v['cavity_closed'] is not None and lid:
        return lid_cavity(y, v, amt, loud01(x))
    return cavity_filter(y, v['cavity'], amt)


def design_physical(x, v, amount, ring=1.0, lid=True, ons=None, opt=None):
    o = opt or {}
    y = _cavity(x, x, v, o.get('body', amount), lid)
    layer, ons = body_ring(x, v, amount, ring, ons, opt)
    return y, layer


# ------------------------------------------------------------------ D: hybrid
def design_hybrid(x, v, amount, ring=1.0, lid=True, seed=0, opt=None):
    """Metal vowels, human consonants: crossover rises with amount (900 Hz @0.3 -> all metal @1)."""
    o = opt or {}
    voc = design_vocoder(x, v, min(max(amount, 0.35), 1.0), seed)
    voc *= rms(x) / (rms(voc) + 1e-12)
    if amount >= 0.999:
        low, high = voc, 0 * x
    else:
        xo = 600 * 2 ** (amount * 4.5)          # 0.3 -> 1.5 kHz, 0.6 -> 3.9 kHz, 0.9 -> 9.9 kHz
        low = lp(voc, xo, 4) + lp(x, xo, 4) * (1 - amount)
        high = hp(x, xo, 4)
    y = low + high
    y = y * rms(x) / (rms(y) + 1e-12)
    y = _cavity(y, x, v, o.get('body', 0.7 * amount), lid)
    layer, _ = body_ring(x, v, amount, ring, opt=opt)
    return y, layer


# ------------------------------------------------------------------ E: ring (the subtle recipe)
def design_ring(x, v, amount, ring=1.0, lid=True, opt=None):
    """The voice stays the voice: optional faint cavity colouring (opt body, default 0) plus the
    struck-body ring of C, with amount scaling the ring only. Built for the subtle presets."""
    o = opt or {}
    body = o.get('body', 0.0)
    y = _cavity(x, x, v, body, lid) if body > 0 else x
    layer, _ = body_ring(x, v, amount, ring, opt=opt)
    return y, layer


# ------------------------------------------------------------------ presets
# One flag for the mix: --preset NAME (or --design NAME). Values are process() arguments.
# Measured in subtle/README.md (podcast/review/voices/bronze-synth/subtle/).
PRESETS = {
    # DING: the voice is left untouched (design ring, body 0 except light). Only the low wall modes
    # are struck, the ring is low-passed below the consonant band, and a speech gate ducks it by
    # 23-26 dB while he talks, so it is heard in pauses and as the line's ring-out.
    'ding': {
        'whisper': {'design': 'ring', 'amount': 1.0, 'ring': 0.6,
                    'opt': {'ring_db': -10, 'symp': 0, 'ring_fmax': 900, 'ring_lp': 1800,
                            'duck_db': 26, 'duck_hold': 0.08, 'duck_release': 0.06, 'tail': 1.0}},
        'subtle': {'design': 'ring', 'amount': 1.0, 'ring': 0.75,
                   'opt': {'ring_db': -5, 'symp': 0, 'ring_fmax': 1200, 'ring_lp': 2000,
                           'duck_db': 25, 'duck_hold': 0.08, 'duck_release': 0.06, 'tail': 1.2}},
        'light': {'design': 'ring', 'amount': 1.0, 'ring': 0.9,
                  'opt': {'ring_db': -1, 'symp': 0, 'ring_fmax': 1500, 'ring_lp': 2500,
                          'duck_db': 23, 'duck_hold': 0.08, 'duck_release': 0.06, 'body': 0.15,
                          'tail': 1.4}},
    },
    # YI: the same recipe for the small, bright vessel (higher modes, shorter ring). Not yet auditioned.
    'yi': {
        'whisper': {'design': 'ring', 'amount': 1.0, 'ring': 0.7,
                    'opt': {'ring_db': -12, 'symp': 0, 'ring_fmax': 2000, 'ring_lp': 3000,
                            'duck_db': 24, 'duck_hold': 0.06, 'duck_release': 0.05, 'tail': 0.4}},
        'subtle': {'design': 'ring', 'amount': 1.0, 'ring': 0.85,
                   'opt': {'ring_db': -7, 'symp': 0, 'ring_fmax': 2500, 'ring_lp': 3200,
                           'duck_db': 24, 'duck_hold': 0.06, 'duck_release': 0.05, 'tail': 0.5}},
        'light': {'design': 'ring', 'amount': 1.0, 'ring': 1.0,
                  'opt': {'ring_db': -3, 'symp': 0, 'ring_fmax': 3000, 'ring_lp': 3500,
                          'duck_db': 22, 'duck_hold': 0.06, 'duck_release': 0.05, 'body': 0.15,
                          'tail': 0.5}},
    },
}


# ------------------------------------------------------------------ top level
DESIGNS = ('vocoder', 'formant', 'physical', 'hybrid', 'ring')
PRESET_NAMES = ('whisper', 'subtle', 'light')


def resolve_preset(vessel, name, ring=1.0, opt=None):
    """-> (design, amount, ring, opt) for a named preset; extra opt keys override the preset's."""
    p = PRESETS[vessel][name]
    o = dict(p['opt'])
    o.update(opt or {})
    return p['design'], p['amount'], p['ring'] * ring, o


def process(x, vessel, design, amount, ring=1.0, lid=True, seed=0, opt=None):
    """x: mono float at 48 kHz. -> (y, info). y is loudness-matched to x and carries a ring tail.
    design may also be a preset name (whisper|subtle|light): amount is then ignored."""
    if design in PRESET_NAMES:
        info0 = {'preset': design}
        design, amount, ring, opt = resolve_preset(vessel, design, ring, opt)
    else:
        info0 = {}
    o = opt or {}
    v = vessels.get(vessel)
    amount = float(np.clip(amount, 0, 2))
    L0 = lufs(x)
    tail = int(o.get('tail', v['tail']) * SR)
    xp = np.concatenate([x, np.zeros(tail)])
    info = {'vessel': vessel, 'design': design, 'amount': amount, **info0}
    if o:
        info['opt'] = o
    if amount <= 0:
        return x.copy(), info
    layer = 0
    if design == 'vocoder':
        wet = design_vocoder(xp, v, amount, seed)
    elif design == 'formant':
        wet = design_formant(xp, v, amount, seed)
    elif design == 'physical':
        wet, layer = design_physical(xp, v, amount, ring, lid, opt=opt)
    elif design == 'hybrid':
        wet, layer = design_hybrid(xp, v, amount, ring, lid, seed, opt=opt)
    elif design == 'ring':
        wet, layer = design_ring(xp, v, amount, ring, lid, opt=opt)
    else:
        raise SystemExit(f'unknown design {design}')
    if design == 'ring' and o.get('body', 0) <= 0:
        wet = xp.copy()          # untouched voice: skip the 40 Hz high-pass/re-level
    else:
        wet = hp(wet, 40, 2)
        wet *= rms(xp) / (rms(wet) + 1e-12)
    if design in ('vocoder', 'formant'):
        # equal-power crossfade with the plain voice
        th = min(amount, 1.0) * np.pi / 2
        y = np.cos(th) * xp + np.sin(th) * wet
    else:
        y = wet
    y = y + layer
    # loudness-match the voice to the input
    y *= db(L0 - lufs(y))
    pk = np.abs(y).max()
    # clip guard. Design ring leaves the voice untouched, so it keeps the input's own level (the
    # production dry lines are float and may peak above 0 dBFS); the CLI then writes a float wav.
    lim = max(0.98, float(np.abs(x).max()) * 1.0) if design == 'ring' else 0.98
    if pk > lim:
        y *= lim / pk
    return y.astype(np.float32), info


OPT_FLAGS = [  # (flag, opt key, help)
    ('--ring-db', 'ring_db', 'ring level: strike-ring RMS re the voice, dB, before ducking/amount '
                             '(default -2 DING, -5 YI)'),
    ('--ring-cap', 'ring_cap', 'longest ring T60 in s before --decay (default 2.2 DING, 0.45 YI)'),
    ('--ring-fmax', 'ring_fmax', 'strike only wall modes below this Hz (fewer, lower modes = softer)'),
    ('--ring-lp', 'ring_lp', 'low-pass the ring at this Hz: keeps the 2-6 kHz consonant band dry'),
    ('--symp', 'symp', 'sympathetic drive of the walls by the voice itself (default 0.45; 0 = off)'),
    ('--duck-db', 'duck_db', 'how far the ring ducks under the voice, dB (default 6): more = blooms '
                             'only in pauses and at line ends'),
    ('--duck-release', 'duck_release', 'seconds for the ring to come back up after speech (default 0.18)'),
    ('--duck-hold', 'duck_hold', 'use a speech gate for the duck: gaps shorter than this many s stay '
                                 'ducked, so the ring blooms only in real pauses and after the line'),
    ('--body', 'body', 'cavity/formant colouring of the voice 0..1+ (default: follows --amount; '
                       '0 in design ring)'),
    ('--symp-t60', 'symp_t60', 'longest T60 of the sympathetic resonance, s (default 0.12): long = the '
                               'body hums on after the voice stops'),
    ('--symp-lp', 'symp_lp', 'low-pass the voice before it drives the walls, Hz'),
    ('--hammer-ms', 'hammer_ms', 'strike pulse length, ms (default 1.6 DING, 0.35 YI; longer = softer)'),
    ('--tail', 'tail', 'seconds of ring tail appended after the speech (default 1.4 DING, 0.5 YI)'),
]


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('inp')
    ap.add_argument('--vessel', choices=list(vessels.VESSELS), required=True)
    ap.add_argument('--design', choices=DESIGNS + PRESET_NAMES, default='hybrid',
                    help='a design, or a preset name (same as --preset; --amount is then ignored)')
    ap.add_argument('--preset', choices=PRESET_NAMES, default=None,
                    help='named subtle-ring preset for the vessel; overrides --design/--amount')
    ap.add_argument('--amount', type=float, default=0.6)
    ap.add_argument('--ring', '--decay', dest='ring', type=float, default=1.0,
                    help='ring decay: scales every T60 (1 = as derived, capped); multiplies a preset\'s')
    for flag, key, h in OPT_FLAGS:
        ap.add_argument(flag, dest=key, type=float, default=None, help=h)
    ap.add_argument('--no-lid', action='store_true', help='YI: disable the loudness-synced lid timbre')
    ap.add_argument('--text', default=None, help='the line text (recorded in --json metadata only)')
    ap.add_argument('--seed', type=int, default=0)
    ap.add_argument('--json', action='store_true', help='print info as JSON')
    ap.add_argument('-o', '--out', required=True)
    a = ap.parse_args(argv)
    opt = {k: getattr(a, k) for _, k, _ in OPT_FLAGS if getattr(a, k) is not None}
    design = a.preset or a.design
    x = load(a.inp)
    y, info = process(x, a.vessel, design, a.amount, a.ring, not a.no_lid, a.seed, opt or None)
    # PCM_24 as before; float only when the signal would clip in PCM (design ring keeping a hot input)
    sf.write(a.out, y, SR, subtype='FLOAT' if np.abs(y).max() >= 1.0 else 'PCM_24')
    info.update(seconds=round(len(y) / SR, 3), text=a.text)
    print(json.dumps(info) if a.json else f'-> {a.out} ({info["seconds"]} s)')


if __name__ == '__main__':
    main()
