#!/usr/bin/env python
"""Clone-from-Dia TTS takes (one Chatterbox variant per process).

  ../.venv/bin/python tts.py work/clone-original.json
  ../.venv/bin/python tts.py work/clone-turbo.json

Output: 24 kHz mono, trimmed to ~60 ms head/tail (RMS gate -45 dB re peak, 5 ms fades), level as
generated (scaled down only if peak > 0.98). Writes <jobs>.log.json with compute time.
"""
import json
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))

import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402

from synth import Engine  # noqa: E402


def trim60(x, sr, gate_db=-45, pad=0.06, fade=0.005):
    h = int(0.005 * sr)
    n = len(x) // h
    r = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1) + 1e-12)
    on = np.where(20 * np.log10(r / r.max()) > gate_db)[0]
    a = max(0, on[0] * h - int(pad * sr))
    b = min(len(x), (on[-1] + 1) * h + int(pad * sr))
    y = x[a:b].copy()
    f = int(fade * sr)
    y[:f] *= np.linspace(0, 1, f)
    y[-f:] *= np.linspace(1, 0, f)
    # if the gate hit the file edges, pad with silence to keep ~60 ms
    lead = int(pad * sr) - (on[0] * h - a)
    tail = int(pad * sr) - (b - (on[-1] + 1) * h)
    y = np.concatenate([np.zeros(max(lead, 0), np.float32), y, np.zeros(max(tail, 0), np.float32)])
    p = np.abs(y).max()
    return (y / p * 0.98 if p > 0.98 else y).astype(np.float32), float(p)


def main():
    jobs = json.load(open(sys.argv[1]))
    variants = {j['variant'] for j in jobs}
    assert len(variants) == 1, 'one Chatterbox variant per process'
    eng = Engine(variants.pop())
    log = []
    for j in jobs:
        t = time.time()
        x, sr = eng.generate(j['text'], j['voice'], j['seed'], **j['settings'])
        dt = time.time() - t
        y, peak = trim60(x, sr)
        Path(j['out']).parent.mkdir(parents=True, exist_ok=True)
        sf.write(j['out'], y, sr, subtype='PCM_16')
        log.append(dict(j, seconds=round(len(y) / sr, 3), raw_seconds=round(len(x) / sr, 3), compute_s=round(dt, 2),
                        raw_peak=round(peak, 3)))
        print(f"{Path(j['out']).parent.name}/{Path(j['out']).name}: {len(y) / sr:.2f}s rtf {dt / (len(x) / sr):.2f}", flush=True)
    json.dump(log, open(Path(sys.argv[1]).with_suffix('.log.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
