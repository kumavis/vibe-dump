"""Choose ONE take per line as a consistent SET, write picks.json. Run with tools/voice/.venv.

Gate (per take): WER <= 0.12, last word present, no extra words, longest internal gap < 0.6 s,
no clipping, tempo within 35% of the median tempo of all takes, speaker similarity to the
bf_emma prompt >= (median - 0.05).
Set score (brute force over the gated candidates): mean pairwise speaker similarity among picks
+ mean similarity to the prompt - 0.08 * std of pick median F0 (semitones) - 0.04 * mean |F0 drift
from the set median| - WER. Alternates = remaining gated takes ranked by the same per-take terms
against the chosen set, then ungated ones flagged in notes."""
import itertools
import json
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
jobs = json.load(open(os.path.join(HERE, 'jobs.json')))
E = json.load(open(os.path.join(HERE, 'emb.json')))
PROMPT_F0 = float(sys.argv[1]) if len(sys.argv) > 1 else 179.8
PRUNE = '--prune' in sys.argv  # delete takes that fail the gate (they stay listed in notes)
P = np.array(E['prompt'])
emb = {k: np.array(v) for k, v in E['takes'].items()}
jobs = [j for j in jobs if 'm' in j and j['file'] in emb]
for j in jobs:
    j['spk_sim'] = round(float(emb[j['file']] @ P), 3)
    j['drift'] = round(12 * math.log2(j['m']['f0_hz'] / PROMPT_F0), 2) if j['m']['f0_hz'] else 99
med_wps = float(np.median([j['m']['syl_per_s'] for j in jobs]))
med_sim = float(np.median([j['spk_sim'] for j in jobs]))
line_sps = {i: float(np.median([j['m']['syl_per_s'] for j in jobs if j['idx'] == i])) for i in {j['idx'] for j in jobs}}
line_sim = {i: float(np.median([j['spk_sim'] for j in jobs if j['idx'] == i])) for i in {j['idx'] for j in jobs}}


def gate(j):
    m, why = j['m'], []
    if m['wer'] > 0.12: why.append(f"wer {m['wer']}")
    if not m['last_word_ok']: why.append('ending clipped/changed')
    if m['extra_words']: why.append('extra words')
    if m['max_gap_s'] >= 0.6: why.append(f"gap {m['max_gap_s']}s")
    if m['clip_frac'] > 0: why.append('clipping')
    if abs(m['syl_per_s'] / line_sps[j['idx']] - 1) > 0.3:
        why.append(f"tempo {m['syl_per_s']} syl/s vs line median {line_sps[j['idx']]:.2f}")
    if j['spk_sim'] < min(line_sim[j['idx']], med_sim) - 0.05: why.append(f"spk_sim {j['spk_sim']} (outlier)")
    if abs(j['drift']) > 7: why.append(f"pitch {j['m']['f0_hz']} Hz ({j['drift']:+.1f} st vs prompt)")
    return why


lines = sorted({j['idx'] for j in jobs})
cands = {i: [j for j in jobs if j['idx'] == i and not gate(j)] for i in lines}
for i in lines:
    if not cands[i]:  # nothing passes: fall back to the least-bad takes
        cands[i] = sorted([j for j in jobs if j['idx'] == i], key=lambda j: len(gate(j)))[:2]


def score(combo):
    es = [emb[j['file']] for j in combo]
    pair = np.mean([a @ b for a, b in itertools.combinations(es, 2)])
    st = np.array([12 * math.log2(j['m']['f0_hz']) for j in combo])
    return (pair + np.mean([j['spk_sim'] for j in combo]) - 0.08 * st.std()
            - 0.04 * np.mean(np.abs(st - np.median(st))) - np.mean([j['m']['wer'] for j in combo]))


best = max(itertools.product(*[cands[i] for i in lines]), key=score)
centroid = np.mean([emb[j['file']] for j in best], 0)
centroid /= np.linalg.norm(centroid)
set_st = np.median([12 * math.log2(j['m']['f0_hz']) for j in best])


def rank(j):
    return float(emb[j['file']] @ centroid) - 0.04 * abs(12 * math.log2(j['m']['f0_hz']) - set_st) - j['m']['wer']


S = json.load(open(os.path.join(HERE, 'settings.json')))
out = {'voice': 'dia / prompted with bf_emma', 'prompt': S['prompt'], 'settings': S['settings'],
       'method': S['method'], 'lines': {}}
for i, pick in zip(lines, best):
    rest = [j for j in jobs if j['idx'] == i and j is not pick]
    alts = sorted([j for j in rest if not gate(j)], key=rank, reverse=True)
    bad = [j for j in rest if gate(j)]
    m = pick['m']
    notes = [S['line_notes'].get(str(i), '')] if S['line_notes'].get(str(i)) else []
    if gate(pick): notes.append('PICK FAILS GATE: ' + ', '.join(gate(pick)))
    notes += [f"{j['file']} rejected{' and deleted' if PRUNE else ''}: {', '.join(gate(j))}" for j in bad]
    if PRUNE:
        for j in bad:
            if os.path.exists(j['path']):
                os.remove(j['path'])
    out['lines'][str(i)] = {
        'pick': pick['file'], 'alternates': [j['file'] for j in alts], 'text': pick['ref'],
        'emotion': pick['emotion'], 'sent': pick['text'],
        'seed': pick['seed'], 'seconds': m['seconds'], 'wer': m['wer'], 'asr': m['asr'],
        'f0_hz': m['f0_hz'], 'f0_std_st': m['f0_std_st'], 'f0_drift_st_vs_prompt': pick['drift'],
        'spk_sim': pick['spk_sim'], 'spk_sim_to_set': round(float(emb[pick['file']] @ centroid), 3),
        'syllables_per_s': m['syl_per_s'], 'wer_raw': m['wer_raw'], 'max_gap_s': m['max_gap_s'], 'notes': '; '.join(notes)}
es = [emb[j['file']] for j in best]
f0s = [j['m']['f0_hz'] for j in best]
out['set_stats'] = {
    'mean_pairwise_spk_sim': round(float(np.mean([a @ b for a, b in itertools.combinations(es, 2)])), 3),
    'min_pairwise_spk_sim': round(float(min(a @ b for a, b in itertools.combinations(es, 2))), 3),
    'mean_spk_sim_to_prompt': round(float(np.mean([j['spk_sim'] for j in best])), 3),
    'f0_median_hz': [round(f, 1) for f in f0s],
    'f0_spread_st': round(float(np.ptp([12 * math.log2(f) for f in f0s])), 2),
    'f0_std_st_across_lines': round(float(np.std([12 * math.log2(f) for f in f0s])), 2),
    'mean_drift_st_vs_prompt': round(float(np.mean([j['drift'] for j in best])), 2),
    'syllables_per_s': [j['m']['syl_per_s'] for j in best],
    'all_takes_spk_sim_median': round(med_sim, 3), 'all_takes_syl_per_s_median': round(med_wps, 2),
    'takes_rendered': len(jobs), 'takes_passing_gate': sum(not gate(j) for j in jobs)}
json.dump(out, open(os.path.join(S['out_dir'], 'picks.json'), 'w'), indent=1, ensure_ascii=False)
for j in jobs:
    print(j['file'], j['m']['seconds'], j['m']['wer'], j['m']['f0_hz'], j['drift'], j['spk_sim'], j['m']['syl_per_s'],
          j['m']['max_gap_s'], 'PICK' if j in best else '', '|', j['m']['asr'][:70], '|', ', '.join(gate(j)))
print(json.dumps(out['set_stats']))
