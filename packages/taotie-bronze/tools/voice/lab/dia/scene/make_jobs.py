"""YI's six cold-open lines (podcast/scripts/01-cold-open.json) with Dia prompted by Kokoro bf_emma
(voice preset alt-pair-yd: [S1] bf_emma audition clip, [S2] bm_george clip; YI speaks as S1).
Writes scene/jobs.json. Same prompt and sampling settings for every take; only the seed varies
(plus an optional single end-of-line cue on two takes of the two 'delighted' lines)."""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
OUT = os.path.join(PKG, 'podcast', 'clips', '07-cold-open-mixed', 'takes', 'yi')
script = json.load(open(os.path.join(PKG, 'podcast', 'scripts', '01-cold-open.json')))
IDX = [1, 2, 4, 6, 8, 10]
SETTINGS = dict(voice='alt-pair-yd', temp=1.2, top_p=0.95, cfg=3.0, cfg_top_k=35)
N = int(sys.argv[1]) if len(sys.argv) > 1 else 6
CUE = {4: ' (laughs)', 10: ' (laughs)'}  # takes 5-6 only

jobs = []
for i in IDX:
    l = script['lines'][i]
    say = l.get('say', l['text'])
    for t in range(1, N + 1):
        body = say + (CUE[i] if (i in CUE and t >= 5) else '')
        jobs.append(dict(idx=i, take=t, file=f'L{i:02d}__t{t}.wav', path=os.path.join(OUT, f'L{i:02d}__t{t}.wav'),
                         text='[S1] ' + body, ref=say, emotion=l['emotion'], seed=1000 * i + t,
                         cue=body != say, **SETTINGS))
os.makedirs(OUT, exist_ok=True)
json.dump(jobs, open(os.path.join(HERE, 'jobs.json'), 'w'), indent=1)
print(len(jobs), 'jobs ->', OUT)
