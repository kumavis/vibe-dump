"""Sound-quality and timbre measures (run with tools/voice/.venv).

bw_khz      : frequency below which 99% of the long-term speech spectrum energy lies (bandwidth)
floor_db    : 10th-percentile 20 ms frame level re the take's active level (noise floor in pauses)
hf_flat     : spectral flatness 5-10 kHz over speech frames (1 = white hiss/codec noise, 0 = tonal)
lf_hum_db   : energy below 80 Hz re total (rumble/DC/hum)
active_dbfs : mean level of active frames (dBFS) - how loud the take is as generated
f1/f2/f3    : median LPC formant estimates (Hz) on voiced, loud frames - timbre / vocal-tract proxy
"""
import numpy as np
from scipy.signal import resample_poly, lfilter
from scipy.linalg import solve_toeplitz


def _frames(x, n, h):
    k = 1 + max(0, (len(x) - n) // h)
    return np.stack([x[i * h:i * h + n] for i in range(k)]) if len(x) >= n else x[None, :n]


def quality(x, sr):
    x = np.asarray(x, np.float64)
    n, h = int(0.02 * sr), int(0.01 * sr)
    F = _frames(x, n, h)
    rms = np.sqrt((F ** 2).mean(1) + 1e-12)
    db = 20 * np.log10(rms)
    act = db > db.max() - 30
    active = float(db[act].mean())
    floor = float(np.percentile(db, 10) - active)
    nfft = 2048
    W = _frames(x, nfft, nfft // 4) * np.hanning(nfft)
    S = np.abs(np.fft.rfft(W, axis=1)) ** 2
    fr = np.fft.rfftfreq(nfft, 1 / sr)
    e = 20 * np.log10(np.sqrt(S.mean(1)) + 1e-12)
    sp = S[e > e.max() - 30]
    ltas = sp.mean(0)
    c = np.cumsum(ltas) / ltas.sum()
    bw = float(fr[np.searchsorted(c, 0.99)] / 1000)
    # spectral extent: highest frequency where the smoothed speech LTAS is within 50 dB of its peak
    # (a ceiling measure; bw_khz above is an energy-concentration measure and drops for deep voices)
    L = 10 * np.log10(np.convolve(ltas, np.ones(9) / 9, 'same') + 1e-20)
    above = np.where(L > L.max() - 50)[0]
    ext = float(fr[above[-1]] / 1000) if len(above) else 0.0
    band = (fr >= 5000) & (fr <= 10000)
    B = sp[:, band] + 1e-12
    flat = float(np.mean(np.exp(np.log(B).mean(1)) / B.mean(1)))
    hum = float(10 * np.log10(ltas[fr < 80].sum() / ltas.sum() + 1e-12))
    return dict(bw_khz=round(bw, 2), extent_khz=round(ext, 1), floor_db=round(floor, 1), hf_flat=round(flat, 3), lf_hum_db=round(hum, 1),
                active_dbfs=round(active, 1), **formants(x, sr))


def formants(x, sr, order=12):
    y = resample_poly(x, 10000, sr) if sr != 10000 else x
    y = lfilter([1, -0.97], 1, y)
    n, h = 250, 100
    F = _frames(y, n, h)
    lv = 20 * np.log10(np.sqrt((F ** 2).mean(1)) + 1e-12)
    out = []
    for f in F[lv > lv.max() - 15]:
        f = f * np.hamming(n)
        r = np.correlate(f, f, 'full')[n - 1:n + order]
        if r[0] <= 0:
            continue
        try:
            a = solve_toeplitz(r[:order], -r[1:order + 1])
        except Exception:
            continue
        roots = np.roots(np.concatenate([[1], a]))
        roots = roots[np.imag(roots) > 0]
        fr = np.angle(roots) * 10000 / (2 * np.pi)
        bwd = -np.log(np.abs(roots)) * 10000 / np.pi
        fr = np.sort(fr[(fr > 200) & (bwd < 400)])
        if len(fr) >= 3:
            out.append(fr[:3])
    if not out:
        return dict(f1=0, f2=0, f3=0)
    m = np.median(np.array(out), 0)
    return dict(f1=int(m[0]), f2=int(m[1]), f3=int(m[2]))


if __name__ == '__main__':
    import json, sys, soundfile as sf
    for p in sys.argv[1:]:
        x, sr = sf.read(p)
        print(p.split('/')[-1], json.dumps(quality(x if x.ndim == 1 else x.mean(1), sr)))
