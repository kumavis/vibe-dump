"""Render a batch of jobs in ONE process (model loaded once) and measure every take.

  .venv/bin/python run_jobs.py jobs.json OUT_DIR results.jsonl

jobs.json: [{"name": "d1__leo__t1", "sent": "...", "ref": "...", "voice": "leo",
             "quant": "4bit", "temperature": 0.6, "top_p": 0.8, "repetition_penalty": 1.3, "seed": 1}, ...]
"""
import json
import os
import resource
import sys

import soundfile as sf

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import synth  # noqa: E402
from measure import an, measure  # noqa: E402

KEYS = ('temperature', 'top_p', 'repetition_penalty', 'seed')


def main(jobs_path, out_dir, res_path):
    os.makedirs(out_dir, exist_ok=True)
    jobs = json.load(open(jobs_path))
    with open(res_path, 'a') as res:
        for j in jobs:
            s = {k: j[k] for k in KEYS if k in j}
            x, secs = synth.generate(j['sent'], j['voice'], j.get('quant', '4bit'), **s)
            raw_s = len(x) / synth.SR
            y = synth.finish(x)
            path = os.path.join(out_dir, j['name'] + '.wav')
            sf.write(path, y, synth.SR, subtype='PCM_16')
            m = measure(y, synth.SR, j['ref'])
            if j.get('ref_say'):
                m['wer_say'] = round(an.wer(j['ref_say'], m['asr']), 3)
            peak_gb = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1e9  # bytes on macOS
            row = {**j, **m, 'compute_s': round(secs, 2), 'raw_s': round(raw_s, 2),
                   'rtf': round(secs / max(raw_s, 1e-6), 2), 'peak_rss_gb': round(peak_gb, 2)}
            res.write(json.dumps(row) + '\n')
            res.flush()
            print(f"{j['name']:28s} {m['seconds']:5.2f}s wer={m['wer']:.2f} f0={m['f0_hz']:5.1f} "
                  f"sd={m['f0_std_st']:.2f}st lr={m['loud_range_db']:.0f} gap={m['max_gap_s']:.2f} "
                  f"rtf={row['rtf']:.2f} | {m['asr']}", flush=True)


if __name__ == '__main__':
    main(*sys.argv[1:4])
