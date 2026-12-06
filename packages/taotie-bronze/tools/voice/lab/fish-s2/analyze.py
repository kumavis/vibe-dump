#!/usr/bin/env python
"""(Copied from lab/chatterbox/analyze.py.) Objective checks for rendered takes. Runs in the PRODUCTION voice venv (sherpa-onnx Parakeet):

  ../../.venv/bin/python analyze.py OUT_DIR            # fills OUT_DIR/metrics.json from renders.json
  ../../.venv/bin/python analyze.py --files a.wav=ref text ...   # ad hoc, prints JSON

Per take: Parakeet transcript + WER (vs the line's `say` text, tags stripped), duration, wpm,
median F0, F0 std in semitones (frames >9 st from the median dropped as YIN octave errors), F0 p10-p90 range in semitones, loudness dynamic range
(p95-p10 of 20 ms RMS over active frames, dB), longest internal pause, tail level
(last 60 ms vs mean RMS, high = cut off), extra/missing words, end-word check, clipping.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

VOICE = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(VOICE))
from analysis import f0_track, wer, words  # noqa: E402
from engines import asr  # noqa: E402

TAG = re.compile(r'\[[^\]]*\]|<\|[^|]*\|>')


def clean_ref(t):
    return TAG.sub(' ', t).replace('...', ' ')


def frames_db(x, sr, hop=0.02):
    h = int(hop * sr)
    n = len(x) // h
    r = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1) + 1e-12)
    return 20 * np.log10(r / r.max())


def measure(path, ref):
    x, sr = sf.read(path, dtype='float32')
    if x.ndim == 2:
        x = x.mean(1)
    hyp = asr(x, sr)
    f = f0_track(x, sr)
    st_all = 12 * np.log2(f / np.median(f)) if len(f) else np.array([0.0])
    st = st_all[np.abs(st_all) < 9] if (np.abs(st_all) < 9).any() else st_all  # drop octave errors
    db = frames_db(x, sr)
    act = db > -40
    idx = np.where(act)[0]
    pause = 0
    if len(idx):
        seg = ~act[idx[0]:idx[-1] + 1]
        run = best = 0
        for s in seg:
            run = run + 1 if s else 0
            best = max(best, run)
        pause = best * 0.02
    rw, hw = words(clean_ref(ref)), words(hyp)
    dur = len(x) / sr
    tail = 20 * np.log10(np.sqrt((x[-int(0.06 * sr):] ** 2).mean() + 1e-12) /
                         (np.sqrt((x ** 2).mean()) + 1e-12))
    return {
        'asr': hyp, 'wer': round(wer(clean_ref(ref), hyp), 3),
        'seconds': round(dur, 2), 'wpm': round(len(rw) / dur * 60) if dur else 0,
        'f0_hz': round(float(np.median(f)), 1) if len(f) else 0,
        'f0_std_st': round(float(st.std()), 2),
        'f0_std_raw_st': round(float(st_all.std()), 2),
        'octave_err_frac': round(float((np.abs(st_all) >= 9).mean()), 3),
        'f0_range_st': round(float(np.percentile(st, 90) - np.percentile(st, 10)), 2),
        'voiced_frac': round(len(f) / max(1, int(dur / 0.01)), 2),
        'loud_dr_db': round(float(np.percentile(db[act], 95) - np.percentile(db[act], 10)), 1) if act.any() else 0,
        'max_pause_s': round(pause, 2),
        'tail_db': round(float(tail), 1),
        'extra_words': len(hw) - len(rw),
        'end_ok': bool(rw and rw[-1] in hw[-2:]),
        'clip_frac': round(float((np.abs(x) > 0.999).mean()), 5),
    }


def main():
    if sys.argv[1] == '--files':
        for a in sys.argv[2:]:
            p, ref = a.split('=', 1)
            print(json.dumps(dict(file=p, **measure(p, ref))))
        return
    out = Path(sys.argv[1])
    recs = json.load(open(out / 'renders.json'))
    mp = out / 'metrics.json'
    old = {m['file']: m for m in json.load(open(mp))} if mp.exists() else {}
    res = {}
    for r in recs:
        p = out / r['file']
        if not p.exists():
            continue
        key = (r['file'], p.stat().st_mtime)
        if r['file'] in old and old[r['file']].get('_mtime') == key[1]:
            res[r['file']] = old[r['file']]
            continue
        m = measure(p, r.get('ref') or r.get('text') or r['sent'])
        m['_mtime'] = key[1]
        m['file'] = r['file']
        res[r['file']] = m
        print(r['file'], m['wer'], m['f0_hz'], m['f0_std_st'], m['asr'], flush=True)
    json.dump(list(res.values()), open(mp, 'w'), indent=1)


if __name__ == '__main__':
    main()
