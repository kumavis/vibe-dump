#!/usr/bin/env python
"""Stitch the dialogue turns (OUT/.turns/<dlg>-<i>__<variant>.wav) into x1/x2 takes.

  .venv/bin/python stitch.py OUT_DIR

Chatterbox has no native multi-speaker mode, so dialogues are single turns joined with
scripted gaps (negative gap = overlap, for the talk-over argument), then peak-normalised.
Appends the stitched takes to OUT/renders.json (settings = the per-turn gaps).
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

# gap BEFORE each turn (s); negative = overlap with the previous turn's tail
GAPS = {
    'x1': [0.0, 0.30, 1.10],                 # her needle, then his beat of silence
    'x2': [0.0, -0.18, -0.15, -0.20, 1.20],  # talking over each other, then a dead stop
}
TAKES = [('orig', 'orig-cast', 1), ('turbo', 'turbo-cast', 2)]


def main():
    out = Path(sys.argv[1])
    lines = json.load(open(Path(__file__).resolve().parents[4] / 'podcast/review/voices/lines.json'))
    rp = out / 'renders.json'
    rec = {r['file']: r for r in json.load(open(rp))}
    for d in lines['dialogues']:
        for short, name, tn in TAKES:
            y = np.zeros(0, dtype=np.float32)
            sr = None
            sent, comp, rawdur = [], 0.0, 0.0
            for i, t in enumerate(d['turns']):
                f = f".turns/{d['id']}-{i}__{short}.wav"
                x, sr = sf.read(out / f, dtype='float32')
                r = rec[f]
                sent.append(f"{t['speaker'].upper()}: {r['text']}")
                comp += r['compute_s']
                rawdur += r['raw_seconds']
                g = int(round(GAPS[d['id']][i] * sr))
                if g >= 0:
                    y = np.concatenate([y, np.zeros(g, np.float32), x])
                else:
                    o = min(-g, len(y), len(x))
                    head = y[:len(y) - o]
                    mix = y[len(y) - o:] + x[:o]
                    y = np.concatenate([head, mix, x[o:]])
            y = y / np.abs(y).max() * 10 ** (-3 / 20)
            fn = f"{d['id']}__{name}__t{tn}.wav"
            sf.write(out / fn, y, sr, subtype='PCM_16')
            rec[fn] = dict(file=fn, line=d['id'], speaker='both', variant='original' if short == 'orig' else 'turbo',
                           voice='ding+yi', take='stitched-dialogue', text=' | '.join(sent),
                           ref=' '.join(t['text'].replace('...', '') for t in d['turns']),
                           settings={'gaps_s': GAPS[d['id']], 'turns': [f".turns/{d['id']}-{i}__{short}.wav" for i in range(len(d['turns']))]},
                           sr=sr, seconds=round(len(y) / sr, 3), compute_s=round(comp, 2),
                           rtf=round(comp / max(rawdur, 1e-3), 3))
            print(fn, round(len(y) / sr, 2))
    json.dump(list(rec.values()), open(rp, 'w'), indent=1)


if __name__ == '__main__':
    main()
