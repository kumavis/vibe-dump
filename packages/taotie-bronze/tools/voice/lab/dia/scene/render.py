"""Render scene/jobs.json in ONE process. Output: mono 44.1 kHz, trimmed to ~60 ms head/tail,
no normalisation (only scaled down if it would clip). Skips takes already rendered."""
import json
import os
import sys

import numpy as np
import soundfile as sf

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
import synth  # noqa: E402

jp = sys.argv[1]
STOP = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'STOP')
jobs = json.load(open(jp))
for j in jobs:
    if 'compute_s' in j and os.path.exists(j['path']):
        continue
    if os.path.exists(STOP):
        print('stop file present; halting', flush=True)
        break
    x, dt, sent = synth.generate(j['text'], j['voice'], j['seed'], j['temp'], j['top_p'], j['cfg'], j['cfg_top_k'],
                                 prompt_peak=j.get('prompt_peak', 0.7))
    # finish() trims (60 ms pad) and normalises to 0 dBFS; rescale to the model's own peak, capped at 0.98
    y = synth.finish(x, pad=0.06, peak_db=0.0)
    g = float(np.abs(x).max()) if len(x) else 1.0
    y = y * min(g, 0.98)
    sf.write(j['path'], y.astype(np.float32), synth.SR, subtype='PCM_16')
    j.update(compute_s=round(dt, 2), raw_s=round(len(x) / synth.SR, 2), sent_full=sent)
    print(f"{j['file']}: {len(y) / synth.SR:.2f}s, {dt:.1f}s", flush=True)
    json.dump(jobs, open(jp, 'w'), indent=1)
