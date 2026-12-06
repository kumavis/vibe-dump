#!/usr/bin/env python
"""APPEND the Mandarin-accent samples (renders with an `accent_method`) to OUT/manifest.json.
Existing entries are left untouched; zh entries are (re)written from renders.json + metrics.json.

  python3 zh_manifest.py OUT_DIR
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from manifest import flags as _flags  # noqa: E402


def flags(m):
    """Same checks as the English run, but an accent may cost some WER: flag only WER > 0.5 (unfollowable)."""
    f = [x for x in _flags(m) if not x.startswith('wer')]
    if m['wer'] > 0.5:
        f.insert(0, f"wer {m['wer']} (recogniser can't follow)")
    return f

NOTES = HERE / 'zh-notes.json'   # {"accent_notes": "...", "picks": {line|voice: file}}


def main():
    out = Path(sys.argv[1])
    man = json.load(open(out / 'manifest.json'))
    R = [r for r in json.load(open(out / 'renders.json')) if r.get('accent_method')]
    M = {m['file']: m for m in json.load(open(out / 'metrics.json'))}
    keep = [s for s in man['samples'] if s.get('accent') != 'zh']
    notes = json.load(open(NOTES)) if NOTES.exists() else {}
    picks = set(notes.get('picks', []))
    new = []
    for r in R:
        m = M.get(r['file'])
        if not m:
            continue
        st = dict(seed=r['seed'], **r['settings'])
        if r.get('ref_file'):
            st['ref'] = r['ref_file']
        new.append(dict(file=r['file'], line=r['line'], speaker=r['speaker'], voice=r['voice_label'],
                        variant=r['variant'], accent='zh', accent_method=r['accent_method'], settings=st,
                        sent=r['sent'], seconds=m['seconds'], wer=m['wer'], f0_hz=m['f0_hz'],
                        f0_std_st=m['f0_std_st'], f0_range_st=m['f0_range_st'], loud_dr_db=m['loud_dr_db'],
                        wpm=m['wpm'], max_pause_s=m['max_pause_s'], asr=m['asr'], rtf=r['rtf'],
                        flags=flags(m), pick=r['file'] in picks))
    # picks: per (voice row, line) the directed take if unflagged, else the unflagged take with the lowest WER
    if not picks:
        rows = {}
        for x in new:
            if x['variant'] == 'zh-names' and x['voice'].startswith('zh · S2 own'):
                continue  # extra names takes inside a method-B row; the row's pick stays on the B takes
            rows.setdefault((x['voice'], x['line']), []).append(x)
        for c in rows.values():
            ok = [x for x in c if not x['flags']]
            if not ok:
                continue
            d = [x for x in ok if x['variant'].startswith('directed') or x['variant'] == 'native-dialogue-directed']
            (d[0] if d else min(ok, key=lambda x: x['wer']))['pick'] = True
    man['samples'] = keep + new
    if notes.get('accent_notes'):
        man['accent_notes'] = notes['accent_notes']
    json.dump(man, open(out / 'manifest.json', 'w'), indent=1, ensure_ascii=False)
    print(len(keep), 'existing kept;', len(new), 'zh appended;', sum(bool(s['flags']) for s in new), 'flagged')


if __name__ == '__main__':
    main()
