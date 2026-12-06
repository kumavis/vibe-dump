#!/usr/bin/env python
"""Measure production takes. Production venv (sherpa-onnx Parakeet):

  ../../../.venv/bin/python measure_prod.py <clip>        -> work/<clip>-metrics.json

Per take: Parakeet transcript + word timings (token timestamps grouped into words, 40 ms
resolution), WER vs the sent text (show-name respellings accepted: shoon/shun/xun, Ding/Dean),
seconds, speech span, pace (syllables of the sent text per second of speech span), median F0 and
F0 std (st), longest internal pause, flags:
  stray_head / stray_tail  an isolated burst (<= 160 ms, >= 120 ms gap) before the first or after
                           the last word: the stray syllables this model adds to short lines
  extra_words / missing    word count of the transcript vs the sent text
  end_missing              last sent word not among the last two heard
  scaled                   the model overshot full scale and the take was scaled to 0.98 peak
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'revoice'))
import measure as M  # noqa: E402
from analysis import wer, words  # noqa: E402

PKG = HERE.parents[4]
ALIAS = {'shun': 'shoon', 'xun': 'shoon', 'schoon': 'shoon', 'shoun': 'shoon', 'dean': 'ding',
         'everyone': 'every one',
         'spaces': 'spacers', 'rotor': 'rota'}   # non-rhotic 'spacers': Kokoro bf_emma itself is heard as 'spaces' (checked)


def norm(h):
    return ' '.join(ALIAS.get(w, w) for w in words(h)).replace('good night', 'goodnight').replace('to night', 'tonight')


def syllables(text):
    n = 0
    for w in words(text):
        w = re.sub(r'e$', '', w) or w
        n += max(1, len(re.findall(r'[aeiouy]+', w)))
    return n


def word_times(tokens, dur):
    ws = []
    for tok, t in tokens:
        if not re.search(r"[A-Za-z0-9']", tok):
            continue
        if tok.startswith(' ') or not ws:
            ws.append([tok.strip(), max(0.0, t)])
        else:
            ws[-1][0] += tok
    out = []
    for k, (w, t) in enumerate(ws):
        end = ws[k + 1][1] if k + 1 < len(ws) else None
        out.append({'word': w, 'start': round(t, 3), 'next_start': round(end, 3) if end else None})
    return out


def segments(x, sr):
    db = M.frames_db(x, sr)
    act = db > -40
    idx = np.where(act)[0]
    if not len(idx):
        return [], db
    segs, s, p = [], idx[0], idx[0]
    for i in idx[1:]:
        if i - p > 6:
            segs.append((s, p))
            s = i
        p = i
    segs.append((s, p))
    return segs, db


# Respelled Mandarin names (clip 25): the recogniser writes them as English guesses, so they are
# scored separately - `wer` ignores substitutions that sit exactly on name slots, `wer_raw` is
# strict, and `names_heard` records what was heard for each name (to spot a spelling that
# consistently turns into a different English word).
NAMES = {'choo', 'chooeh', 'chweh', 'yoong', 'ee', 'jee', 'dzai', 'tsai', 'shyeh', 'shoon', 'gung', 'jah', 'shin', 'gway',
         'woo', 'yin', 'yee'}


def is_name(w):
    w = w[:-2] if w.endswith("'s") else w           # possessives: Choo's, Gung's, Jah's
    return w in NAMES


def name_tolerant(ref, hyp):
    import difflib
    r, h = ref.split(), hyp.split()
    err, heard = 0, []
    for op, a, b, c, d in difflib.SequenceMatcher(a=r, b=h, autojunk=False).get_opcodes():
        if op == 'equal':
            continue
        seg = r[a:b]
        if op == 'replace' and seg and all(is_name(w) for w in seg):
            heard.append(f"{' '.join(seg)} -> {' '.join(h[c:d])}")
            continue
        err += max(b - a, d - c)
    return round(err / max(1, len(r)), 3), heard


def measure(path, sent):
    x, sr = sf.read(path, dtype='float64')
    x16 = M.rs(x, sr, 16000)
    f0 = M.yin(x16)
    hyp, toks = M.asr_ts(x, sr)
    segs, db = segments(x, sr)
    span = ((segs[-1][1] - segs[0][0] + 1) * 0.02) if segs else len(x) / sr
    stray_head = len(segs) > 1 and (segs[0][1] - segs[0][0] + 1) <= 8 and (segs[1][0] - segs[0][1]) >= 6
    stray_tail = len(segs) > 1 and (segs[-1][1] - segs[-1][0] + 1) <= 8 and (segs[-1][0] - segs[-2][1]) >= 6
    gaps = [(b[0] - a[1]) * 0.02 for a, b in zip(segs, segs[1:])]
    rw, hw = norm(sent).split(), norm(hyp).split()
    st = M.st_contour(f0)
    return {
        'asr': hyp, 'wer': name_tolerant(norm(sent), norm(hyp))[0], 'wer_raw': round(wer(norm(sent), norm(hyp)), 3),
        'names_heard': name_tolerant(norm(sent), norm(hyp))[1],
        'seconds': round(len(x) / sr, 3), 'speech_s': round(span, 2),
        'pace_syl_s': round(syllables(sent) / span, 2) if span else 0,
        'f0_hz': round(float(np.nanmedian(f0)), 1) if np.any(~np.isnan(f0)) else 0,
        'f0_std_st': round(float(np.nanstd(st)), 2),
        'max_pause_s': round(max(gaps), 2) if gaps else 0,
        'extra_words': max(0, len(hw) - len(rw)), 'missing_words': max(0, len(rw) - len(hw)),
        'end_missing': not (rw and (rw[-1] in hw[-2:] or is_name(rw[-1]))),
        'stray_head': bool(stray_head), 'stray_tail': bool(stray_tail),
        'words': word_times(toks, len(x) / sr), '_f0': f0, '_x': x, '_sr': sr,
    }


def split_point(m, word='pot'):
    """Cut inside a sentence-final 'pot' between the /p/ and its vowel, from the 10 ms energy
    envelope (dB re the take's loudest frame). 'pot' = [p closure][burst][vowel][t closure][t release]:
    closures are runs of >= 2 frames below -40 dB that do not touch the end of the file; the last
    one followed by a release is the /t/ closure and the one before it the /p/ closure. The cut
    goes at the vowel onset - the first frame after the /p/ closure that starts three frames in a
    row at or above -25 dB (so the burst stays with "fancy p") - minus 5 ms. Cross-checked against
    the ASR word start (expected within -100..+250 ms)."""
    w = [k for k in m['words'] if k['word'].lower().strip('.,!?') == word]
    if not w:
        return None
    t0 = w[-1]['start']
    x, sr = m['_x'], m['_sr']
    h = int(0.01 * sr)
    n = len(x) // h
    e = 20 * np.log10(np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-9)
    e -= e.max()
    lo = max(0, int((t0 - 0.3) / 0.01))
    runs, k = [], lo
    while k < n:
        if e[k] < -40:
            j = k
            while j < n and e[j] < -40:
                j += 1
            if j - k >= 2 and j < n:
                runs.append((k, j))           # [start, end) ; end = first frame back above -40
            k = j
        else:
            k += 1
    if not runs:
        return None
    pc = runs[-2] if len(runs) >= 2 else runs[-1]
    k = pc[1]
    while k + 2 < n and not (e[k] >= -25 and e[k + 1] >= -25 and e[k + 2] >= -25):
        k += 1
    split = round(k * 0.01 - 0.005, 3)
    return {'word': word, 'asr_word_start_s': t0, 'p_closure_s': [round(pc[0] * 0.01, 2), round(pc[1] * 0.01, 2)],
            't_closure_s': [round(runs[-1][0] * 0.01, 2), round(runs[-1][1] * 0.01, 2)] if len(runs) >= 2 else None,
            'vowel_onset_s': round(k * 0.01, 3), 'split_s': split,
            'consistent_with_asr': bool(-0.1 <= split - t0 <= 0.25),
            'method': "10 ms energy envelope: /p/ closure = second-to-last silent run (< -40 dB) before the final /t/ release; cut at the vowel onset (first of 3 frames >= -25 dB) - 5 ms; the burst stays with 'fancy p'"}


def main():
    clip = sys.argv[1]
    R = json.load(open(HERE / 'work' / f'{clip}-renders.json'))
    d = PKG / 'podcast/clips' / clip / 'takes/yi'
    out = HERE / 'work' / f'{clip}-metrics.json'
    old = {m['file']: m for m in json.load(open(out))} if out.exists() else {}
    res = []
    for r in R:
        p = d / r['file']
        if not p.exists():
            continue
        mt = p.stat().st_mtime
        if r['file'] in old and old[r['file']].get('_mtime') == mt:
            res.append(old[r['file']])
            continue
        m = measure(p, r['text'])
        if r.get('splitAt'):
            m['split'] = split_point(m, r['splitAt'].split('|')[0].split()[-1] + r['splitAt'].split('|')[1])
        for k in ('_f0', '_x', '_sr'):
            m.pop(k)
        m.update(file=r['file'], line=r['line'], _mtime=mt)
        res.append(m)
        print(r['file'], m['wer'], m['pace_syl_s'], m['f0_hz'], m['stray_head'], m['stray_tail'], m['asr'], flush=True)
    json.dump(res, open(out, 'w'), indent=1, ensure_ascii=False)


if __name__ == '__main__':
    main()
