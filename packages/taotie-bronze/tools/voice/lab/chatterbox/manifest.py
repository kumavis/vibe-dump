#!/usr/bin/env python
"""Merge renders.json + metrics.json -> manifest.json (the audition page reads this).

  ../../.venv/bin/python manifest.py OUT_DIR      (production venv: reuses analysis.wer)

Flags each take (`ok`, `issues`) and marks one pick per line: among takes that pass the
checks, prefer the directed takes and then the most pitch/loudness movement. Model-level
text (controls, verdict...) lives in META below.
"""
import json
import sys
from pathlib import Path

META_FILE = Path(__file__).with_name('meta.json')

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from analysis import wer  # noqa: E402

# Parakeet hears "cry into" as "crying to" on nearly every take of y3 and "Every one" as
# "Everyone" on y2: ASR homophones, not render errors, so they don't fail a take.
ASR_OK = {'y3': 0.3, 'y2': 0.34}
# Inline tags ([sigh] [laugh] [chuckle] [clear throat]) are rendered as real vocal sounds
# that the ASR writes down as interjections; those are the tag working, not extra words.
INTERJ = {'ha', 'huh', 'hm', 'hmm', 'mm', 'ah', 'h', 'oh', 'heh', 'hugh', 'uh', 'um'}


def tag_wer(r, m):
    if '[' not in r['text']:
        return m['wer']
    hyp = ' '.join(w for w in m['asr'].replace(',', ' ').replace('.', ' ').split() if w.lower() not in INTERJ)
    return round(wer(r.get('ref', r['text']), hyp), 3)


def issues(r, m):
    out = []
    w = tag_wer(r, m)
    if w > 0.2 and not w <= ASR_OK.get(r['line'], 0):
        out.append(f"wer {w}")
    if m['extra_words'] > 0 and r['line'] not in ('x1', 'x2') and '[' not in r['text']:
        out.append(f"+{m['extra_words']} words")
    if not m['end_ok'] and r['line'] not in ('x1', 'x2'):   # dialogues: turns checked one by one
        out.append('ending not recognised')
    if r.get('spk_sim') is not None and r['spk_sim'] < 0.8 and r['voice'] != 'default':
        out.append(f"identity drift (sim {r['spk_sim']})")
    if m['max_pause_s'] > 1.3 and r['line'] not in ('x1', 'x2'):
        out.append(f"long pause {m['max_pause_s']}s")
    return out


def main():
    out = Path(sys.argv[1])
    R = json.load(open(out / 'renders.json'))
    M = {m['file']: m for m in json.load(open(out / 'metrics.json'))}
    meta = json.load(open(META_FILE))
    samples = []
    for r in R:
        if r['file'].startswith('.turns/') or r['file'] not in M:
            continue
        m = M[r['file']]
        iss = issues(r, m)
        voice = {'ding': 'ding (clone of Kokoro bm_lewis cast clip)', 'yi': 'yi (clone of Kokoro bf_isabella cast clip)',
                 'ding-george': 'george (clone of Kokoro bm_george)', 'yi-emma': 'emma (clone of Kokoro bf_emma)',
                 'default': 'built-in default voice', 'ding+yi': 'ding + yi clones'}.get(r['voice'], r['voice'])
        samples.append({
            'file': r['file'], 'line': r['line'], 'speaker': r['speaker'],
            'voice': voice,
            'variant': f"{'chatterbox' if r['variant'] == 'original' else 'chatterbox-turbo'} / {r['take']}",
            'settings': dict(r['settings'], seed=r.get('seed')) if 'seed' in r else r['settings'],
            'sent': r['text'], 'seconds': m['seconds'], 'wer': m['wer'], 'f0_hz': m['f0_hz'],
            'f0_std_st': m['f0_std_st'], 'f0_range_st': m['f0_range_st'], 'loud_dr_db': m['loud_dr_db'],
            'wpm': m['wpm'], 'spk_sim': r.get('spk_sim'), 'max_pause_s': m['max_pause_s'],
            'octave_err_frac': m['octave_err_frac'], 'rtf': r.get('rtf'), 'asr': m['asr'],
            'ok': not iss, 'issues': iss, 'pick': False,
        })
    by = {}
    for s in samples:
        by.setdefault(s['line'], []).append(s)
    forced = meta.get('picks', {})
    for lid, ss in by.items():
        if lid in forced:
            for s in ss:
                s['pick'] = s['file'] == forced[lid]
            continue
        main = [s for s in ss if any(f'-{v}__' in s['file'] for v in ('ding', 'yi', 'cast'))]  # cast voices only
        cand = [s for s in main if s['ok']] or main
        best = max(cand, key=lambda s: ('directed' in s['variant'] or 'dialogue' in s['variant'],
                                        s['f0_std_st'] + 0.08 * s['loud_dr_db'] - 3 * s['wer']))
        best['pick'] = True
    order = {l: i for i, l in enumerate(['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'y1', 'y2', 'y3', 'y4', 'y5', 'y6', 'x1', 'x2'])}
    samples.sort(key=lambda s: (order.get(s['line'], 99), s['file']))
    man = {k: meta[k] for k in ('model', 'title', 'source', 'license', 'runtime', 'disk_gb', 'rtf', 'peak_ram_gb',
                                'controls', 'verdict') if k in meta}
    for k, v in meta.items():
        if k not in man and k != 'picks':
            man[k] = v
    man['samples'] = samples
    json.dump(man, open(out / 'manifest.json', 'w'), indent=1, ensure_ascii=False)
    print(len(samples), 'samples;', sum(not s['ok'] for s in samples), 'flagged;',
          sum(s['pick'] for s in samples), 'picks')


if __name__ == '__main__':
    main()
