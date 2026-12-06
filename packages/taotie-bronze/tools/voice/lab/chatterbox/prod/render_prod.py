#!/usr/bin/env python
"""Render production takes: work/<clip>.json -> podcast/clips/<clip>/takes/yi/L<ii>__t<n>.wav

  ../.venv/bin/python render_prod.py work/23-after-hours.json [--force]

One Chatterbox process (original model only). Output: 24 kHz mono, trimmed to ~60 ms head/tail
(RMS gate -45 dB re peak, 5 ms fades), level as generated, scaled to 0.98 peak only if the model
overshoots (it does on some loud takes). Log: work/<clip>-renders.json (merged by file).
"""
import json
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
sys.path.insert(0, str(HERE.parent / 'revoice'))

import soundfile as sf  # noqa: E402
from synth import Engine  # noqa: E402
from tts import trim60  # noqa: E402

PKG = HERE.parents[4]


def main():
    jp = Path(sys.argv[1])
    jobs = json.load(open(jp))
    force = '--force' in sys.argv
    clip = jobs[0]['clip']
    out = PKG / 'podcast/clips' / clip / 'takes/yi'
    out.mkdir(parents=True, exist_ok=True)
    lp = HERE / 'work' / f'{clip}-renders.json'
    rec = {r['file']: r for r in json.load(open(lp))} if lp.exists() else {}
    todo = [j for j in jobs if force or not (out / j['file']).exists()]
    if not todo:
        return
    eng = Engine('original')
    for j in todo:
        t = time.time()
        x, sr = eng.generate(j['text'], j['voice'], j['seed'], **j['settings'])
        dt = time.time() - t
        y, peak = trim60(x, sr)
        sf.write(out / j['file'], y, sr, subtype='PCM_16')
        rec[j['file']] = dict(j, sr=sr, seconds=round(len(y) / sr, 3), raw_seconds=round(len(x) / sr, 3),
                              compute_s=round(dt, 2), raw_peak=round(peak, 3), scaled=peak > 0.98)
        json.dump(list(rec.values()), open(lp, 'w'), indent=1, ensure_ascii=False)
        print(f"{clip}/{j['file']}: {len(y) / sr:.2f}s rtf {dt / (len(x) / sr):.2f}", flush=True)


if __name__ == '__main__':
    main()
