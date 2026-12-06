"""Turn work/jobs.json (rendered + measured) into podcast/review/voices/dia/manifest.json.

Picks: per line, among takes with WER <= 0.15 and no truncation, prefer the main cast voice and
the take with the most pitch movement that stays within 4 semitones of the cast prompt's median
F0 (identity drift guard). Dialogues: lowest WER, then directed.
"""
import json
import math
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
OUT = os.path.join(PKG, 'podcast', 'review', 'voices', 'dia')
REF_F0 = {'ding': 97.7, 'yi': 215.3}  # measured on CAST-ding / CAST-yi dry prompts
meta = json.load(open(os.path.join(HERE, 'manifest_text.json')))
jobs = [j for j in json.load(open(os.path.join(HERE, 'work', 'jobs.json'))) if 'm' in j]


def tail(t):
    import re
    tags = re.findall(r'\[S([12])\]', t)
    if not tags or re.search(r'\[S[12]\]$', t.rstrip()):
        return t
    return t.rstrip() + (' [S2]' if tags[-1] == '1' else ' [S1]')


def drift(j):
    f = j['m']['f0_hz']
    return abs(12 * math.log2(f / REF_F0[j['speaker']])) if f and j['speaker'] in REF_F0 else 0.0


def ok(j):
    return j['m']['wer'] <= 0.15 and j['m']['seconds'] > 0.3


by_line = {}
for j in jobs:
    by_line.setdefault(j['line'], []).append(j)
picks = set()
for lid, takes in by_line.items():
    if lid.startswith('x'):
        best = min(takes, key=lambda j: (j['m']['wer'] > 0.05, j['vname'] != 'cast',
                                          j['variant'] == 'plain', j['m']['wer']))
    else:
        good = [j for j in takes if ok(j)] or takes
        best = max(good, key=lambda j: (j['vname'].startswith('cast'), drift(j) <= 4,
                                         j['m']['f0_std_st'] - 5 * j['m']['wer'] if drift(j) <= 4
                                         else -drift(j)))
    picks.add(best['file'])

samples = []
for j in sorted(jobs, key=lambda j: j['file']):
    m = j['m']
    samples.append({
        'file': j['file'], 'line': j['line'], 'speaker': j['speaker'], 'voice': j['vname'],
        'variant': j['variant'],
        'settings': {'prompt': j['voice'], 'seed': j['seed'], 'temperature': j.get('temp', 1.3),
                     'top_p': j.get('top_p', 0.95), 'cfg_scale': j.get('cfg', 3.0),
                     'cfg_filter_top_k': j.get('cfg_top_k', 35)},
        'sent': tail(j['text']) if j.get('sent_full', '').endswith(tail(j['text'])) else j['text'], 'sent_with_prompt_transcript': j.get('sent_full'),
        'seconds': m['seconds'], 'wer': m['wer'], 'asr': m['asr'], 'f0_hz': m['f0_hz'],
        'f0_std_st': m['f0_std_st'], 'f0_drift_st_vs_prompt': round(drift(j), 1) if j['speaker'] in REF_F0 else None,
        'loud_range_db': m['loud_range_db'], 'max_gap_s': m['max_gap_s'], 'clip_frac': m['clip_frac'],
        'compute_s': j['compute_s'], 'rerolls': j.get('reroll', 0), 'pick': j['file'] in picks,
    })
tot_c = sum(j['compute_s'] for j in jobs)
tot_a = sum(j['raw_s'] for j in jobs)
man = dict(meta)
man['rtf'] = round(tot_c / tot_a, 2)
man['samples'] = samples
json.dump(man, open(os.path.join(OUT, 'manifest.json'), 'w'), indent=1, ensure_ascii=False)
print(len(samples), 'samples,', len(picks), 'picks, rtf', man['rtf'], file=sys.stderr)
