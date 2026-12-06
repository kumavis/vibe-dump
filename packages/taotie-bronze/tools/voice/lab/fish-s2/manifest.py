#!/usr/bin/env python
"""renders.json + metrics.json -> manifest.json (texts in meta.json, picks in PICKS / auto).

  python3 manifest.py OUT_DIR
Auto-pick per line: the directed take if it passes the checks, else the passing take with the
largest F0 std. PICKS overrides. Flags: wer > 0.2, clip, truncated ending, extra words, pause > 1.5 s.
"""
import json
import statistics as st
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
PICKS = {  # line -> file, manual overrides
    'd4': 'd4__ding__t2.wav',  # pushed take has the widest pitch + loudness swing; [shouting] tags did little
    'y4': 'y4__yi__t3.wav',    # only take with the chuckle (WER flag is the laugh transcribed as 'H')
}


def flags(m):
    f = []
    if m['wer'] > 0.2:
        f.append(f"wer {m['wer']}")
    if m['clip_frac'] > 0.001:
        f.append('clipping')
    if not m['end_ok']:
        f.append('end word missing')
    if m['extra_words'] > 1:
        f.append(f"+{m['extra_words']} words")
    if m['max_pause_s'] > 1.5:
        f.append(f"pause {m['max_pause_s']}s")
    return f


def main():
    out = Path(sys.argv[1])
    meta = json.load(open(HERE / 'meta.json'))
    R = json.load(open(out / 'renders.json'))
    M = {m['file']: m for m in json.load(open(out / 'metrics.json'))}
    samples = []
    for r in R:
        m = M.get(r['file'])
        if not m:
            continue
        s = dict(file=r['file'], line=r['line'], speaker=r['speaker'],
                 voice=r.get('voice') or 'ding+yi (native multi-speaker)', variant=r['variant'],
                 settings=dict(seed=r['seed'], **r['settings']), sent=r['sent'],
                 seconds=m['seconds'], wer=m['wer'], f0_hz=m['f0_hz'], f0_std_st=m['f0_std_st'],
                 f0_range_st=m['f0_range_st'], loud_dr_db=m['loud_dr_db'], wpm=m['wpm'],
                 max_pause_s=m['max_pause_s'], asr=m['asr'], rtf=r['rtf'], flags=flags(m), pick=False)
        samples.append(s)
    for line in sorted({s['line'] for s in samples}):
        cand = [s for s in samples if s['line'] == line]
        if line in PICKS:
            best = next(s for s in cand if s['file'] == PICKS[line])
        else:
            ok = [s for s in cand if not s['flags']] or cand
            d = [s for s in ok if s['variant'].startswith('directed') or 'directed' in s['variant']]
            best = d[0] if d else max(ok, key=lambda s: s['f0_std_st'])
        best['pick'] = True
    rtfs = [r['rtf'] for r in R]
    man = dict(meta)
    man['rtf'] = round(st.median(rtfs), 2)
    man['samples'] = samples
    json.dump(man, open(out / 'manifest.json', 'w'), indent=1, ensure_ascii=False)
    print(len(samples), 'samples;', sum(bool(s['flags']) for s in samples), 'flagged; rtf', man['rtf'])


if __name__ == '__main__':
    main()
