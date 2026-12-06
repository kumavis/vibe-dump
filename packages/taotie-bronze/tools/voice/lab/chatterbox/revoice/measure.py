#!/usr/bin/env python
"""Objective comparison of re-voiced YI takes against their Dia source. Production venv:

  ../../../.venv/bin/python measure.py ITEMS.json OUT.json [--emb EMB.json]

ITEMS: [{"file": out.wav, "src": dia.wav, "line": 4, "say": "...", "kind": "vc|tts|source",
         "targets": {"emma": ref.wav, ...}}]   (all paths absolute)

Per file:
  asr, wer        Parakeet TDT 0.6b v2 vs the line's `say` text; homophones of the invented
                  names (Pour/Poor, Ee/E/Yi, Shahng/Shang, wine side/Wineside) count as correct
  seconds, dur_diff_ms   vs the Dia source
  f0_hz           median F0 (own YIN, 16 kHz, 10 ms hop, 55-500 Hz)
  f0_corr         Pearson r of the semitone F0 contours with the source on frames voiced in
                  both: frame-by-frame for VC (time-locked; best lag within +-40 ms reported),
                  along a DTW path over log-mel features for TTS (not time-locked).
                  f0_corr_dtw is also given for VC so all methods have one comparable number.
  quality proxies, all on the common 0-12 kHz band so 44.1 kHz Dia and 24 kHz Chatterbox compare:
    hf4_db / hf8_db   energy in 4-12 kHz / 8-12 kHz relative to 0-12 kHz, active frames (dB)
    rolloff99_hz      frequency under which 99% of the 0-12 kHz energy lies
    floor_db          10th percentile of 20 ms frame RMS inside the speech span, re the loudest
                      frame (on lines without pauses this is quiet speech, not noise)
    gap_floor_db      median level of the real pauses (frames < -35 dB inside the speech span, if
                      >= 100 ms of them): the noise floor between words (lower = cleaner gaps)
    flatness          median spectral flatness (100 Hz-8 kHz) of voiced frames (higher = hissier/rougher)
    hnr_db            median harmonics-to-noise ratio of voiced frames (autocorrelation; higher = cleaner voice)
    hf_noise_flat     median spectral flatness 4-8 kHz in voiced frames (breath/hiss/aliasing in the top band)
  sims            cosine similarity of VoiceEncoder embeddings (from ve.py) to each target ref,
                  to this line's Dia source and to the Dia reference
  laugh (line 4)  in the region after the last word (source: from Parakeet timestamps; VC: the
                  same time window, since it is time-locked; TTS: after its own last word):
                  seconds of active audio, pulse count (envelope peaks within 15 dB of the line
                  maximum separated by >= 8 dB dips), loudest level re line max, voiced fraction
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly, stft
from math import gcd

VOICE = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(VOICE))
from analysis import wer, words  # noqa: E402
import engines  # noqa: E402

ALIAS = {'poor': 'pour', 'e': 'ee', 'yi': 'ee', 'yee': 'ee', 'eee': 'ee', 'wineside': 'wine side',
         'shang': 'shahng', 'shong': 'shahng', 'shaang': 'shahng'}


def norm_hyp(h):
    out = []
    for w in words(h):
        out.append(ALIAS.get(w, w))
    return ' '.join(out)


def rs(x, sr, to):
    if sr == to:
        return x
    g = gcd(sr, to)
    return resample_poly(x, to // g, sr // g)


def asr_ts(x, sr):
    x16 = rs(x, sr, 16000).astype(np.float32)
    engines.asr(x16, 16000)                       # make sure the recogniser exists
    r = engines._asr
    pad = np.zeros(4000, np.float32)
    s = r.create_stream()
    s.accept_waveform(16000, np.concatenate([pad, x16, pad]))
    r.decode_stream(s)
    ts = [t - 0.25 for t in s.result.timestamps]
    return s.result.text.strip(), list(zip(s.result.tokens, ts))


def yin(x16, hop=160, W=640, fmin=55, fmax=500, th=0.15):
    tmax, tmin = int(16000 / fmin), int(16000 / fmax)
    n = (len(x16) - W - tmax) // hop
    f0 = np.full(max(n, 0), np.nan)
    if n <= 0:
        return f0
    fr = np.stack([x16[i * hop:i * hop + W + tmax] for i in range(n)])
    en = (fr[:, :W] ** 2).mean(1)
    gate = en > en.max() * 10 ** (-35 / 10)
    for k in np.where(gate)[0]:
        a = fr[k, :W]
        d = np.array([np.sum((a - fr[k, t:t + W]) ** 2) for t in range(1, tmax + 1)])
        cm = d * np.arange(1, tmax + 1) / np.maximum(np.cumsum(d), 1e-12)
        c = np.where(cm[tmin - 1:] < th)[0]
        if not len(c):
            continue
        t = c[0] + tmin - 1
        while t + 1 < len(cm) and cm[t + 1] < cm[t]:
            t += 1
        f0[k] = 16000 / (t + 1)
    return f0


def st_contour(f0):
    m = np.nanmedian(f0)
    s = 12 * np.log2(f0 / m)
    s[np.abs(s) > 9] = np.nan                      # octave errors
    return s


def logmel(x16, hop=160):
    f, t, Z = stft(x16, 16000, nperseg=512, noverlap=512 - hop, boundary=None, padded=False)
    P = np.abs(Z) ** 2
    mel = lambda hz: 2595 * np.log10(1 + hz / 700)
    edges = 700 * (10 ** (np.linspace(mel(60), mel(7600), 42) / 2595) - 1)
    fb = np.zeros((40, len(f)))
    for i in range(40):
        lo, c, hi = edges[i:i + 3]
        fb[i] = np.clip(np.minimum((f - lo) / (c - lo), (hi - f) / (hi - c)), 0, None)
    M = np.log(fb @ P + 1e-8).T
    return (M - M.mean(0)) / (M.std(0) + 1e-6)


def dtw_path(A, B):
    n, m = len(A), len(B)
    C = ((A[:, None, :] - B[None, :, :]) ** 2).sum(-1)
    D = np.full((n + 1, m + 1), np.inf)
    D[0, 0] = 0
    for i in range(1, n + 1):
        Di, Dp, Ci = D[i], D[i - 1], C[i - 1]
        for j in range(1, m + 1):
            Di[j] = Ci[j - 1] + min(Dp[j], Di[j - 1], Dp[j - 1])
    i, j, path = n, m, []
    while i > 0 and j > 0:
        path.append((i - 1, j - 1))
        k = np.argmin([D[i - 1, j - 1], D[i - 1, j], D[i, j - 1]])
        i, j = (i - 1, j - 1) if k == 0 else (i - 1, j) if k == 1 else (i, j - 1)
    return path[::-1]


def corr(a, b):
    ok = ~np.isnan(a) & ~np.isnan(b)
    if ok.sum() < 10:
        return None, int(ok.sum())
    return round(float(np.corrcoef(a[ok], b[ok])[0, 1]), 3), int(ok.sum())


def frames_db(x, sr, hop=0.02):
    h = int(hop * sr)
    n = len(x) // h
    r = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1) + 1e-12)
    return 20 * np.log10(r / r.max())


def quality(x, sr, f0):
    x12 = rs(x, sr, 24000)                         # common 0-12 kHz band
    f, t, Z = stft(x12, 24000, nperseg=1024, noverlap=1024 - 240, boundary=None, padded=False)
    P = np.abs(Z) ** 2
    e = P.sum(0)
    act = e > e.max() * 10 ** (-40 / 10)
    S = P[:, act].sum(1)
    tot = S.sum()
    hf4 = 10 * np.log10(S[f >= 4000].sum() / tot)
    hf8 = 10 * np.log10(S[f >= 8000].sum() / tot)
    cs = np.cumsum(S) / tot
    roll = float(f[np.searchsorted(cs, 0.99)])
    db = frames_db(x, sr)
    idx = np.where(db > -40)[0]
    span = db[idx[0]:idx[-1] + 1] if len(idx) else db
    floor = float(np.percentile(span, 10))
    gaps = span[span < -35]                         # real pauses only (>= 100 ms of them)
    gap_floor = round(float(np.median(gaps)), 1) if len(gaps) >= 5 else None
    # voiced frames: map 10 ms f0 frames onto the 10 ms STFT hop
    v = ~np.isnan(f0)
    nv = min(len(v), P.shape[1])
    vm = np.zeros(P.shape[1], bool)
    vm[:nv] = v[:nv]
    vm &= act

    def flat(lo, hi):
        b = (f >= lo) & (f < hi)
        Q = P[b][:, vm] + 1e-12
        if Q.shape[1] == 0:
            return None
        g = np.exp(np.log(Q).mean(0)) / Q.mean(0)
        return round(float(np.median(g)), 4)
    # HNR from normalised autocorrelation at the F0 period (16 kHz)
    x16 = rs(x, sr, 16000)
    hnr = []
    for k in np.where(v)[0]:
        T = int(round(16000 / f0[k]))
        a = x16[k * 160:k * 160 + 640]
        b = x16[k * 160 + T:k * 160 + T + 640]
        if len(b) < 640:
            break
        r = np.dot(a, b) / (np.sqrt(np.dot(a, a) * np.dot(b, b)) + 1e-12)
        r = min(max(r, 1e-4), 0.9999)
        hnr.append(10 * np.log10(r / (1 - r)))
    return dict(hf4_db=round(float(hf4), 1), hf8_db=round(float(hf8), 1), rolloff99_hz=round(roll),
                floor_db=round(floor, 1), gap_floor_db=gap_floor, flatness=flat(100, 8000), hf_noise_flat=flat(4000, 8000),
                hnr_db=round(float(np.median(hnr)), 1) if hnr else None)


def laugh(x, sr, f0, t0):
    db = frames_db(x, sr)
    a = int(t0 / 0.02)
    reg = db[a:]
    if len(reg) < 3:
        return dict(start_s=round(t0, 2), active_s=0, pulses=0, peak_db=None, voiced_frac=0)
    pulses, armed, last_min = 0, True, 0
    for i in range(1, len(reg) - 1):
        if reg[i] >= reg[i - 1] and reg[i] >= reg[i + 1] and reg[i] > -15:
            if armed:
                pulses += 1
                armed = False
                last_min = reg[i]
        if not armed and reg[i] < last_min - 8:
            armed = True
        if not armed:
            last_min = max(last_min, reg[i])
    fv = f0[int(t0 / 0.01):]
    return dict(start_s=round(t0, 2), active_s=round(float((reg > -30).sum() * 0.02), 2), pulses=pulses,
                peak_db=round(float(reg.max()), 1), voiced_frac=round(float((~np.isnan(fv)).mean()) if len(fv) else 0, 2))


def last_word_end(tokens):
    """time just after the last real word: tokens are grouped into words (a leading space starts
    a word); interjections the ASR writes for a laugh/chuckle ('Huh?', 'Ha') are skipped."""
    wordz = []
    for tok, t in tokens:
        if not re.search(r'[A-Za-z]', tok):
            continue
        if tok.startswith(' ') or not wordz:
            wordz.append([tok.strip(), t])
        else:
            wordz[-1][0] += tok
            wordz[-1][1] = t
    real = [w for w in wordz if w[0].lower() not in {'huh', 'ha', 'hah', 'haha', 'heh', 'hm', 'hmm', 'ah', 'oh', 'h'}]
    return (real[-1][1] + 0.22) if real else None


def main():
    items = json.load(open(sys.argv[1]))
    out = Path(sys.argv[2])
    emb = {}
    if '--emb' in sys.argv:
        emb = {k: np.array(v) for k, v in json.load(open(sys.argv[sys.argv.index('--emb') + 1])).items()}
    cache = {}

    def load(p):
        if p not in cache:
            x, sr = sf.read(p, dtype='float64')
            if x.ndim == 2:
                x = x.mean(1)
            x16 = rs(x, sr, 16000)
            f0 = yin(x16)
            hyp, toks = asr_ts(x, sr)
            cache[p] = dict(x=x, sr=sr, x16=x16, f0=f0, hyp=hyp, toks=toks, mel=logmel(x16))
        return cache[p]

    res = []
    for it in items:
        o, s = load(it['file']), load(it['src'])
        r = dict(file=it['file'], line=it['line'], kind=it['kind'], asr=o['hyp'],
                 wer=round(wer(it['say'], norm_hyp(o['hyp'])), 3),
                 seconds=round(len(o['x']) / o['sr'], 4),
                 dur_diff_ms=round((len(o['x']) / o['sr'] - len(s['x']) / s['sr']) * 1000, 1),
                 f0_hz=round(float(np.nanmedian(o['f0'])), 1) if np.any(~np.isnan(o['f0'])) else 0)
        so, ss = st_contour(o['f0']), st_contour(s['f0'])
        r['f0_std_st'] = round(float(np.nanstd(so)), 2)
        if it['kind'] != 'source':
            n = min(len(so), len(ss))
            best = (None, 0, 0)
            for lag in range(-4, 5):
                a = so[max(0, lag):n + min(0, lag)]
                b = ss[max(0, -lag):n - max(0, lag)]
                c, k = corr(a, b)
                if c is not None and (best[0] is None or c > best[0]):
                    best = (c, lag * 10, k)
            path = dtw_path(o['mel'][::2], s['mel'][::2])  # 20 ms steps keeps DTW cheap
            pa = np.array([so[min(2 * i, len(so) - 1)] for i, _ in path])
            pb = np.array([ss[min(2 * j, len(ss) - 1)] for _, j in path])
            r['f0_corr_dtw'], _ = corr(pa, pb)
            r['f0_corr_direct'], r['f0_corr_lag_ms'] = best[0], best[1]
            r['f0_corr'] = r['f0_corr_direct'] if it['kind'] == 'vc' else r['f0_corr_dtw']
        r.update(quality(o['x'], o['sr'], o['f0']))
        e = emb.get(it['file'])
        if e is not None:
            sims = {k: round(float(e @ emb[v]), 3) for k, v in it.get('targets', {}).items() if v in emb}
            if it['src'] in emb and it['kind'] != 'source':
                sims['dia_source_line'] = round(float(e @ emb[it['src']]), 3)
            r['sims'] = sims
        if int(it['line']) == 4:
            if it['kind'] == 'vc':
                t0 = last_word_end(s['toks'])
            else:
                t0 = last_word_end(o['toks'])
            r['laugh'] = laugh(o['x'], o['sr'], o['f0'], t0 or len(o['x']) / o['sr'])
        res.append(r)
        print(Path(it['file']).name, r['wer'], r.get('f0_corr'), r['hf4_db'], r['hnr_db'], r.get('sims'), flush=True)
    json.dump(res, open(out, 'w'), indent=1)


if __name__ == '__main__':
    main()
