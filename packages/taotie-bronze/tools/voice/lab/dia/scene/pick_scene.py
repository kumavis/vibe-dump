"""Pick YI's takes for one scene against the cold-open (07) picks as the identity anchor.
Run with tools/voice/.venv:  pick_scene.py <clip-id> [--prune] [--needs]
  --needs : only print lines that have fewer than 2 takes passing the gate (for re-rolls)

Identity: speaker-embedding cosine to the centroid of the six 07 picks (Resemble VoiceEncoder),
plus F3 (LPC third formant, a vocal-tract-length proxy that moves little with pitch/effort) within
12% of the anchor's. Pitch is NOT an identity gate except as an emotion-dependent window around the
anchor median (raised voices may go higher). Picks = most expressive take that passes; the safest
take (closest to the anchor) is listed first in alternates when it differs."""
import json
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
clip = sys.argv[1]
PRUNE, NEEDS, FINAL = '--prune' in sys.argv, '--needs' in sys.argv, '--final' in sys.argv
A = json.load(open(os.path.join(HERE, 'anchor.json')))
anchor = np.array(A['centroid'])
jobs = [j for j in json.load(open(os.path.join(HERE, clip, 'jobs.json'))) if 'm' in j]
E = json.load(open(os.path.join(HERE, clip, 'emb.json')))['takes']
WIN = {'angry': (-3, 10), 'delighted': (-4, 8), 'surprised': (-4, 8), 'smug': (-4, 5)}
for j in jobs:
    m = j['m']
    j['sim'] = round(float(np.array(E[j['file']]) @ anchor), 3)
    j['drift'] = round(12 * math.log2(m['f0_hz'] / A['f0_hz']), 2) if m['f0_hz'] else 99
    j['f3_dev'] = round(m['f3'] / A['f3'] - 1, 3) if m['f3'] else 1


def gate(j):
    m, why = j['m'], []
    lo, hi = WIN.get(j['emotion'], (-4, 4))
    if m['wer'] > 0.12: why.append(f"wer {m['wer']}")
    if not m['last_word_ok']: why.append('ending clipped/changed')
    if m['extra_words']: why.append('extra words')
    if m['max_gap_s'] >= (1.0 if '...' in j['text'] else 0.8 if m['seconds'] >= 4 else 0.6): why.append(f"gap {m['max_gap_s']}s")
    if m['clip_frac'] > 0: why.append('clipping')
    thr = 0.75 if m['seconds'] >= 1.2 else 0.68
    if j['sim'] < thr: why.append(f"speaker sim {j['sim']} < {thr}")
    if abs(j['f3_dev']) > 0.12: why.append(f"F3 {m['f3']} Hz ({j['f3_dev']:+.0%} vs anchor)")
    if m['bw_khz'] < 4.0: why.append(f"band-limited ({m['bw_khz']} kHz)")
    if not lo <= j['drift'] <= hi: why.append(f"pitch {m['f0_hz']} Hz ({j['drift']:+.1f} st; window {lo:+d}..{hi:+d} for {j['emotion']})")
    return why


def hard(j):
    """Broken beyond use (deleted on --prune); soft gate failures are kept on disk."""
    m = j['m']
    return m['wer'] > 0.3 or j['sim'] < 0.6 or m['bw_khz'] < 2 or m['seconds'] > 12


def expr(j):
    m = j['m']
    e = m['f0_std_st'] + 0.15 * m['loud_range_db']
    if j['emotion'] in ('angry', 'delighted', 'surprised'):
        e += 0.25 * max(0.0, j['drift'] - 1) + 0.1 * (m['active_dbfs'] + 20)
    return e


lines = sorted({j['idx'] for j in jobs})
if NEEDS:
    print(' '.join(str(i) for i in lines if sum(not gate(j) for j in jobs if j['idx'] == i) < 2))
    sys.exit()
S = json.load(open(os.path.join(HERE, 'settings.json')))
out = {'voice': 'dia / prompted with bf_emma', 'prompt': S['prompt'], 'settings': S['settings'],
       'anchor': f"07-cold-open-mixed picks {A['files']} (centroid speaker embedding, median F0 {A['f0_hz']} Hz, F3 {A['f3']} Hz)",
       'method': S['scene_method'], 'lines': {}}
notes_extra = json.load(open(os.path.join(HERE, clip, 'notes.json'))) if os.path.exists(os.path.join(HERE, clip, 'notes.json')) else {}
for i in lines:
    takes = [j for j in jobs if j['idx'] == i]
    ok = [j for j in takes if not gate(j)]
    fallback = not ok
    # nothing passes: take the most plausible same-speaker take that isn't broken
    pool = ok or [max([j for j in takes if not hard(j)] or takes, key=lambda j: j['sim'] - 0.02 * max(0, abs(j['drift']) - 8))]
    pick = max(pool, key=lambda j: expr(j) + 4 * j['sim'] + 0.3 * j['m']['bw_khz'])
    safest = max(pool, key=lambda j: j['sim'] - 0.05 * abs(j['drift']))
    alts = sorted([j for j in ok if j is not pick], key=lambda j: expr(j) + 4 * j['sim'] + 0.3 * j['m']['bw_khz'], reverse=True)
    if fallback:  # offer the other usable (soft-failing) takes, most speaker-like first
        alts = sorted([j for j in takes if j is not pick and not hard(j)], key=lambda j: j['sim'], reverse=True)
    notes = [notes_extra[str(i)]] if str(i) in notes_extra else []
    if safest is not pick:
        alts.remove(safest)
        alts.insert(0, safest)
        notes.append(f"pick is the more animated take ({pick['drift']:+.1f} st, sim {pick['sim']}); first alternate "
                     f"{safest['file']} is the safest match to the anchor ({safest['drift']:+.1f} st, sim {safest['sim']})")
    if fallback:
        notes.append('NO TAKE PASSED THE GATE - pick is the least-bad: ' + ', '.join(gate(pick)))
    if pick['variant'] != 'as-written':
        notes.append(f"pick sent with a variant: {pick['text'][5:]!r}")
    if pick.get('speed_hint'):
        notes.append(f"script asks speed {pick['speed_hint']}: Dia has no rate control, not applied")
    for j in takes:
        if gate(j) and j is not pick:
            notes.append(f"{j['file']} rejected{' and deleted' if PRUNE and hard(j) else ''}: {', '.join(gate(j))}")
            if PRUNE and hard(j) and os.path.exists(j['path']):
                os.remove(j['path'])
    m = pick['m']
    out['lines'][str(i)] = {
        'pick': pick['file'], 'alternates': [j['file'] for j in alts], 'text': pick['ref'], 'emotion': pick['emotion'],
        'overlaps_previous': pick['overlap'], 'sent': pick['text'] + ' [S2]', 'seed': pick['seed'],
        'seconds': m['seconds'], 'wer': m['wer'], 'wer_raw': m['wer_raw'], 'asr': m['asr'], 'f0_hz': m['f0_hz'],
        'f0_std_st': m['f0_std_st'], 'f0_drift_st_vs_anchor': pick['drift'], 'spk_sim_to_anchor': pick['sim'],
        'f3_hz': m['f3'], 'loud_range_db': m['loud_range_db'], 'active_dbfs': m['active_dbfs'],
        'syllables_per_s': m['syl_per_s'], 'bandwidth_khz': m['bw_khz'], 'max_gap_s': m['max_gap_s'], 'notes': '; '.join(notes)}
picks = [j for j in jobs if any(v['pick'] == j['file'] for v in out['lines'].values())]
out['set_stats'] = {
    'mean_spk_sim_to_anchor': round(float(np.mean([j['sim'] for j in picks])), 3),
    'min_spk_sim_to_anchor': round(float(min(j['sim'] for j in picks)), 3),
    'f0_median_hz': [j['m']['f0_hz'] for j in picks], 'f3_hz': [j['m']['f3'] for j in picks],
    'takes_rendered': len(jobs), 'takes_passing_gate': sum(not gate(j) for j in jobs)}
dst = (os.path.join(PKG, 'podcast', 'clips', clip, 'takes', 'yi', 'picks.json') if FINAL
       else os.path.join(HERE, clip, 'picks.draft.json'))  # only the final set goes where the mixer watches
tmp = dst + '.tmp'
json.dump(out, open(tmp, 'w'), indent=1, ensure_ascii=False)
os.replace(tmp, dst)
for j in jobs:
    print(j['file'], j['variant'][:4], j['m']['seconds'], j['m']['wer'], j['m']['f0_hz'], f"{j['drift']:+.1f}", j['sim'],
          j['m']['f3'], round(expr(j), 1), 'PICK' if j in picks else '', '|', j['m']['asr'][:50], '|', ', '.join(gate(j)))
print(json.dumps(out['set_stats']))
