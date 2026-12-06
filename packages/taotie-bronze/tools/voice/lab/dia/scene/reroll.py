"""Append 3 extra takes (t6-t8, new seeds) for the given line indices: reroll.py <clip-id> <idx> [idx...]"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
jp = os.path.join(HERE, sys.argv[1], 'jobs.json')
jobs = json.load(open(jp))
for i in map(int, sys.argv[2:]):
    have = [j for j in jobs if j['idx'] == i]
    base = next(j for j in have if j['take'] == 1)
    n = max(j['take'] for j in have)
    for k in range(1, 4):
        t = n + k
        j = {kk: v for kk, v in base.items() if kk not in ('m', 'compute_s', 'raw_s', 'sent_full')}
        j.update(take=t, seed=1000 * i + 500 + t, file=f'L{i:02d}__t{t}.wav', variant=base['variant'], reroll=True)
        j['path'] = os.path.join(os.path.dirname(base['path']), j['file'])
        # alternate as-written / variant text for variety
        alt = next((x for x in have if x['variant'] != 'as-written'), None)
        if alt and k == 3:
            j['text'], j['variant'] = alt['text'], alt['variant']
        jobs.append(j)
json.dump(jobs, open(jp, 'w'), indent=1)
print('added', 3 * (len(sys.argv) - 2), 'takes')
