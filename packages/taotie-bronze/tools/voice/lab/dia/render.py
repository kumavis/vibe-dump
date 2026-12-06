"""Render a jobs file in ONE process (model loaded once). Skips jobs whose wav exists.

  .venv/bin/python render.py work/jobs.json [line-prefixes, e.g. x or d,y]

Each job: {"path": "...wav", "text": "[S1] ...", "voice": "cast-ding", "seed": 1,
           "temp": 1.3, "top_p": 0.95, "cfg": 3.0, "cfg_top_k": 35, "ref": "...for WER"}
Writes finished (trimmed, -3 dBFS) audio, and records compute seconds + the full sent prompt.
"""
import json
import os
import sys

import soundfile as sf

import synth

jobs_path = sys.argv[1]
jobs = json.load(open(jobs_path))
only = tuple(sys.argv[2].split(',')) if len(sys.argv) > 2 else None
for j in jobs:
    if only and not j.get('line', '').startswith(only):
        continue
    if os.path.exists(j['path']) and 'compute_s' in j:
        continue
    x, dt, sent = synth.generate(j['text'], j.get('voice', 'none'), j.get('seed'), j.get('temp', 1.3),
                                 j.get('top_p', 0.95), j.get('cfg', 3.0), j.get('cfg_top_k', 35),
                                 j.get('max_tokens'))
    raw_s = len(x) / synth.SR
    y = synth.finish(x)
    os.makedirs(os.path.dirname(j['path']), exist_ok=True)
    sf.write(j['path'], y, synth.SR, subtype='PCM_16')
    j.update(compute_s=round(dt, 2), raw_s=round(raw_s, 2), sent_full=sent)
    j.pop('m', None)
    print(f"{os.path.basename(j['path'])}: {len(y) / synth.SR:.2f}s, {dt:.1f}s compute", flush=True)
    json.dump(jobs, open(jobs_path, 'w'), indent=1)
