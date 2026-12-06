#!/usr/bin/env python3
"""Quick sweep: designs x amounts on a few lines -> WER / ring / peakiness table. Outputs in models/explore."""
import json
import os
import sys
import time

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bronze  # noqa: E402
import metrics  # noqa: E402

IN = os.path.join(HERE, 'models', 'inputs')
OUT = os.path.join(HERE, 'models', 'explore')


def main():
    lines = sys.argv[1].split(',') if len(sys.argv) > 1 else ['d1', 'd4', 'y1', 'y6']
    designs = sys.argv[2].split(',') if len(sys.argv) > 2 else list(bronze.DESIGNS)
    amounts = [float(a) for a in sys.argv[3].split(',')] if len(sys.argv) > 3 else [0.3, 0.6, 1.0]
    os.makedirs(OUT, exist_ok=True)
    meta = json.load(open(os.path.join(IN, 'inputs.json')))
    L = json.load(open(os.path.join(HERE, '..', '..', '..', '..', 'podcast', 'review', 'voices', 'lines.json')))
    text = {ln['id']: ln['text'] for ln in L['lines']}
    for lid in lines:
        x = bronze.load(os.path.join(IN, f'{lid}.wav'))
        ves = meta[lid]['speaker']
        r = metrics.check(x, text[lid], dry=x)
        print(f'{lid} {"dry":9} 0.0  WER {r["wer"]:.2f} gap {r["gap_dry_db"]} pk {r["peak_prom_db"]}@{r["peak_prom_hz"]} '
              f'crest {r["crest_db"]} f0 {r["f0_hz"]} sd {r["f0_std_st"]} | {r["asr"]}')
        for d in designs:
            for a in amounts:
                t = time.time()
                y, _ = bronze.process(x, ves, d, a)
                dt = time.time() - t
                sf.write(os.path.join(OUT, f'{lid}__{d}-a{a}.wav'), y, bronze.SR, subtype='PCM_24')
                r = metrics.check(y, text[lid], dry=x, n_speech=len(x))
                print(f'{lid} {d:9} {a:.1f}  WER {r["wer"]:.2f} gap {r["gap_dry_db"]}->{r["gap_out_db"]} '
                      f'pk {r["peak_prom_db"]}@{r["peak_prom_hz"]} crest {r["crest_db"]} hf {r["hf13k_db"]} '
                      f'T60 {r.get("tail_t60")} rtf {dt / (len(y) / bronze.SR):.2f} | {r["asr"]}', flush=True)


if __name__ == '__main__':
    main()
