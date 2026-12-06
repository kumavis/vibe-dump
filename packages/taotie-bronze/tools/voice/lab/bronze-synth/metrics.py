"""Objective checks for bronze-synth outputs (we can't listen)."""
import os
import sys

import numpy as np
from scipy.signal import welch, butter, sosfilt
from scipy.ndimage import median_filter

HERE = os.path.dirname(os.path.abspath(__file__))
VOICE = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, VOICE)
import analysis as an  # noqa: E402  (production helpers: WER, YIN F0, LUFS)
import engines  # noqa: E402       (Parakeet ASR via sherpa-onnx)

SR = 48000


_ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
_TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()


def _num(n):
    if n < 20:
        return _ONES[n]
    if n < 100:
        return _TENS[n // 10] + ('' if n % 10 == 0 else ' ' + _ONES[n % 10])
    if n < 1000:
        return _ONES[n // 100] + ' hundred' + ('' if n % 100 == 0 else ' ' + _num(n % 100))
    return _num(n // 1000) + ' thousand' + ('' if n % 1000 == 0 else ' ' + _num(n % 1000))


def norm_numbers(s):
    import re
    return re.sub(r'\d[\d,]*', lambda m: ' ' + _num(int(m.group().replace(',', ''))) + ' '
                  if m.group().replace(',', '').isdigit() and int(m.group().replace(',', '')) < 10 ** 6 else m.group(), s)


def wer(ref, hyp):
    """Production WER (analysis.wer) with spoken-number normalisation ("13,000" == "thirteen thousand")."""
    return an.wer(norm_numbers(ref), norm_numbers(hyp))


def _env_db(x, hop=240, win=960):
    n = len(x) // hop
    p = np.concatenate([x ** 2, np.zeros(win)])
    c = np.cumsum(p)
    idx = np.arange(n) * hop
    e = (c[np.minimum(idx + win, len(c) - 1)] - c[idx]) / win
    return 10 * np.log10(e + 1e-14)


def f0_std_st(x, sr=SR):
    f = an.f0_track(x, sr)
    if len(f) < 5:
        return 0, 0.0
    st = 12 * np.log2(f / np.median(f))
    return float(np.median(f)), float(np.std(st))


def peakiness(x):
    """Largest narrow peak of the long-term spectrum above its ~1/3-octave-ish median baseline (dB),
    100 Hz - 10 kHz. High values (> ~18 dB) mean a whistle that peak-normalisation will expose."""
    f, P = welch(x, SR, nperseg=8192)
    L = 10 * np.log10(P + 1e-20)
    base = median_filter(L, size=61)
    m = (f > 100) & (f < 10000)
    i = np.argmax((L - base)[m])
    return float((L - base)[m][i]), float(f[m][i])


def crest_db(x):
    a = np.asarray(x, dtype=np.float64)
    return float(20 * np.log10(np.abs(a).max() / (np.sqrt(np.mean(a ** 2)) + 1e-12) + 1e-12))


def hf_ratio_db(x, fc=13000):
    """Energy above fc relative to the total (Kokoro has nothing above 12 kHz: anything here is our
    synthesis — partial leakage/aliasing)."""
    f, P = welch(x, SR, nperseg=4096)
    return float(10 * np.log10(P[f > fc].sum() / (P.sum() + 1e-20) + 1e-20))


def tail_t60(y, n_speech, bands=((0, 800), (800, 2000), (2000, 8000))):
    """Decay of the ring-out after the speech ends (Schroeder backward integral, -5..-20 dB fit x4).
    Returns {band: seconds or None}."""
    out = {}
    tail = y[n_speech:]
    if len(tail) < SR * 0.1:
        return out
    for lo, hi in bands:
        if lo == 0:
            s = sosfilt(butter(4, hi, 'lowpass', fs=SR, output='sos'), y)
        else:
            s = sosfilt(butter(4, [lo, hi], 'bandpass', fs=SR, output='sos'), y)
        t = s[n_speech:] ** 2
        sp95 = np.percentile(s[:n_speech] ** 2, 95)
        if t[:int(0.03 * SR)].mean() < sp95 * 1e-5:      # nothing ringing in this band (< -50 dB)
            out[f'{lo}-{hi}'] = None
            continue
        E = np.cumsum(t[::-1])[::-1]
        E = 10 * np.log10(E / (E[0] + 1e-20) + 1e-20)
        i5 = np.argmax(E < -5)
        i20 = np.argmax(E < -20)
        if i20 <= i5 or i20 == 0:
            out[f'{lo}-{hi}'] = None
            continue
        tt = np.arange(i5, i20) / SR
        k = np.polyfit(tt, E[i5:i20], 1)[0]
        out[f'{lo}-{hi}'] = round(float(-60 / k), 3) if k < 0 else None
    return out


def gap_ring(dry, y):
    """Level in the inter-syllable gaps (where the dry voice is > 30 dB below its p95), relative to
    the speech level, for the dry input and the output. Positive delta = ring fills the gaps."""
    Ld = _env_db(dry)
    Ly = _env_db(y[:len(dry)])
    n = min(len(Ld), len(Ly))
    Ld, Ly = Ld[:n], Ly[:n]
    ref_d = np.percentile(Ld, 95)
    ref_y = np.percentile(Ly, 95)
    act = np.where(Ld > ref_d - 30)[0]
    if len(act) < 2:
        return None, None
    span = np.zeros(n, bool)
    span[act[0]:act[-1]] = True
    gap = span & (Ld < ref_d - 30)
    if gap.sum() < 3:
        return None, None
    gd = float(np.mean(Ld[gap]) - ref_d)
    gy = float(np.mean(Ly[gap]) - ref_y)
    return round(gd, 1), round(gy, 1)


def loud_range(x):
    L = _env_db(x)
    a = L[L > L.max() - 45]
    return float(np.percentile(a, 95) - np.percentile(a, 10)) if len(a) else 0.0


def check(y, ref_text, dry=None, n_speech=None):
    y = np.asarray(y, dtype=np.float64)
    hyp = engines.asr(y.astype(np.float32), SR)
    f0, f0s = f0_std_st(y)
    pk, pkf = peakiness(y)
    r = {'asr': hyp, 'wer': round(wer(ref_text, hyp), 3), 'seconds': round(len(y) / SR, 2),
         'f0_hz': round(f0), 'f0_std_st': round(f0s, 2), 'lufs': round(an.lufs(y, SR), 1),
         'crest_db': round(crest_db(y), 1), 'peak_prom_db': round(pk, 1), 'peak_prom_hz': round(pkf),
         'hf13k_db': round(hf_ratio_db(y), 1), 'loud_range_db': round(loud_range(y), 1)}
    if dry is not None:
        gd, gy = gap_ring(np.asarray(dry, dtype=np.float64), y)
        r['gap_dry_db'], r['gap_out_db'] = gd, gy
    if n_speech is not None:
        r['tail_t60'] = tail_t60(y, n_speech)
    return r
