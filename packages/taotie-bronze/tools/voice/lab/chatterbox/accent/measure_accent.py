#!/usr/bin/env python
"""Accent proxies for English takes cloned from Mandarin references. Production venv:

  ../../../.venv/bin/python measure_accent.py RENDERS.json OUTDIR OUT.json [--emb EMB.json]

RENDERS is a renders.json from render.py (fields: file, line, refkey, setting, text/ref, voice).
For every take:
  asr / wer / changed     Parakeet transcript, WER vs the `say` text, and the word edits
                          (ref word -> heard word) - the most direct sign of a pronunciation shift
  seconds, syl_s          duration; syllable-nucleus rate (peaks of the 300-2500 Hz envelope)
  npvi                    normalised pairwise variability of inter-nucleus intervals. English is
                          stress-timed (high nPVI, ~55-65 on vowels); Mandarin-accented English
                          tends to be more syllable-timed (lower). Envelope nuclei are a rough
                          stand-in for vowel intervals, so only differences between takes of the
                          same line mean anything.
  f0_hz, f0_std_st        median F0 and its spread (tone-language transfer can show as more or
                          differently-shaped pitch movement per syllable)
  f1_hz, f2_hz, f2_sd     LPC formant medians on voiced frames, and F2 spread (vowel-space size;
                          a narrower/shifted vowel space is one accent cue - but formants also
                          change with the voice/vocal tract, so compare same-voice pairs only)
  dist_en / dist_ke       DTW-aligned log-mel distance to the same line+setting rendered from the
                          English cast reference (`en`) / from the same Kokoro voice speaking
                          English (`ke`). kz-vs-ke isolates the reference LANGUAGE (same voice).
  sim_ref                 VoiceEncoder similarity to the reference clip used (identity carried)
What these cannot show: whether the accent sounds natural or put-on, which phonemes changed (no
phone recogniser), or how strong a listener would rate the accent. Nobody has listened.
"""
import difflib
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, find_peaks, lfilter

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'revoice'))
import measure as M  # noqa: E402  (yin, logmel, dtw_path, asr_ts, rs; adds tools/voice to sys.path)
from analysis import wer, words  # noqa: E402


def nuclei(x16):
    sos = butter(4, [300, 2500], 'bandpass', fs=16000, output='sos')
    y = sosfilt(sos, x16)
    h = 160
    n = len(y) // h
    e = np.sqrt((y[:n * h].reshape(n, h) ** 2).mean(1) + 1e-12)
    e = np.convolve(e, np.hanning(5) / np.hanning(5).sum(), 'same')
    db = 20 * np.log10(e / e.max())
    pk, _ = find_peaks(db, height=-25, prominence=4, distance=8)   # >= 80 ms apart
    return pk * 0.01


def npvi(t):
    d = np.diff(t)
    if len(d) < 3:
        return None
    return round(float(100 * np.mean(np.abs(np.diff(d)) / ((d[1:] + d[:-1]) / 2))), 1)


def formants(x16, f0):
    x = M.rs(x16, 16000, 10000)
    out = []
    for k in np.where(~np.isnan(f0))[0]:
        a = int(k * 0.01 * 10000)
        fr = x[a:a + 250]
        if len(fr) < 250 or np.abs(fr).max() < 1e-3:
            continue
        fr = lfilter([1, -0.63], 1, fr) * np.hamming(250)
        r = np.correlate(fr, fr, 'full')[249:249 + 11]
        # Levinson-Durbin, order 10
        A = np.zeros(11)
        A[0], E = 1.0, r[0] + 1e-9
        for i in range(1, 11):
            acc = r[i] + np.dot(A[1:i], r[i - 1:0:-1])
            kk = -acc / E
            A[1:i + 1] = A[1:i + 1] + kk * np.concatenate([A[i - 1:0:-1], [1.0]])
            E *= (1 - kk * kk)
        roots = [z for z in np.roots(A) if np.imag(z) > 0]
        fs = sorted((np.angle(z) * 10000 / (2 * np.pi), -np.log(np.abs(z)) * 10000 / np.pi) for z in roots)
        fs = [f for f, bw in fs if f > 200 and bw < 400]
        if len(fs) >= 2:
            out.append(fs[:2])
    if not out:
        return None, None, None
    o = np.array(out)
    return round(float(np.median(o[:, 0]))), round(float(np.median(o[:, 1]))), round(float(np.std(o[:, 1])))


def changed(ref, hyp):
    r, h = words(ref), words(hyp)
    ed = []
    for op, a, b, c, d in difflib.SequenceMatcher(a=r, b=h).get_opcodes():
        if op != 'equal':
            ed.append(f"{' '.join(r[a:b]) or '-'} -> {' '.join(h[c:d]) or '-'}")
    return ed


def main():
    recs = json.load(open(sys.argv[1]))
    d = Path(sys.argv[2])
    out = Path(sys.argv[3])
    emb = {}
    if '--emb' in sys.argv:
        emb = {k: np.array(v) for k, v in json.load(open(sys.argv[sys.argv.index('--emb') + 1])).items()}
    feats = {}
    res = []
    for r in recs:
        p = d / r['file']
        if not p.exists():
            continue
        x, sr = sf.read(p, dtype='float64')
        x16 = M.rs(x, sr, 16000)
        f0 = M.yin(x16)
        hyp, _ = M.asr_ts(x, sr)
        nu = nuclei(x16)
        f1, f2, f2sd = formants(x16, f0)
        st = M.st_contour(f0)
        dur = len(x) / sr
        m = dict(file=r['file'], line=r['line'], refkey=r.get('refkey'), setting=r.get('setting'), asr=hyp,
                 wer=round(wer(r['ref'], hyp), 3), changed=changed(r['ref'], hyp), seconds=round(dur, 2),
                 syl_s=round(len(nu) / dur, 2), npvi=npvi(nu),
                 f0_hz=round(float(np.nanmedian(f0)), 1), f0_std_st=round(float(np.nanstd(st)), 2),
                 f1_hz=f1, f2_hz=f2, f2_sd=f2sd)
        e = emb.get(str(p.resolve()))
        if e is not None and str(Path(r['voice']).resolve()) in emb:
            m['sim_ref'] = round(float(e @ emb[str(Path(r['voice']).resolve())]), 3)
        feats[r['file']] = M.logmel(x16)[::2]
        res.append(m)
    by = {m['file']: m for m in res}
    for m in res:
        for key, other in (('dist_en', 'en'), ('dist_ke', 'ke')):
            if m['refkey'] == other:
                continue
            f = m['file']
            pre, rest = f.split('__', 1)
            eng, rk_set = rest.split('-', 1)
            o = f.replace(f"{eng}-{m['refkey']}", f"{eng}-{other}")
            if o != f and o in feats:
                A, B = feats[f], feats[o]
                path = M.dtw_path(A, B)
                m[key] = round(float(np.mean([np.sqrt(((A[i] - B[j]) ** 2).sum()) for i, j in path])), 2)
    json.dump(res, open(out, 'w'), indent=1, ensure_ascii=False)
    for m in res:
        print(m['file'].ljust(28), 'wer', m['wer'], 's', m['seconds'], 'syl/s', m['syl_s'], 'npvi', m['npvi'], 'f0', m['f0_hz'],
              'std', m['f0_std_st'], 'F1/F2', m['f1_hz'], m['f2_hz'], m['f2_sd'], 'd_en', m.get('dist_en'), 'd_ke', m.get('dist_ke'),
              'sim', m.get('sim_ref'), m['changed'])


if __name__ == '__main__':
    main()
