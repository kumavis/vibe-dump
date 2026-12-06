"""Same objective metrics on the current Kokoro cast takes (dry), for comparison."""
import json
import os
import sys

import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from measure import measure  # noqa: E402

AUD = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', 'podcast', 'review', 'auditions'))
lines = json.load(open(os.path.join(AUD, 'auditions.json')))['lines']
out = []
for f in ['CAST-ding--bm_lewis--dry.wav', 'ding-line--bm_lewis--raw.wav', 'ding-line--bm_george--raw.wav', 'ding-line--am_michael--raw.wav',
          'CAST-yi--bf_isabella--dry.wav', 'yi-line--bf_isabella--raw.wav', 'yi-line--bf_emma--raw.wav', 'yi-line--af_bella--raw.wav']:
    x, sr = sf.read(os.path.join(AUD, f), dtype='float32')
    if x.ndim == 2:
        x = x.mean(1)
    spk = 'ding' if 'ding' in f else 'yi'
    m = measure(x, sr, lines[spk])
    out.append({'file': f, 'sr': sr, **m})
    print(f, {k: m[k] for k in ('seconds', 'wer', 'f0_hz', 'f0_std_st', 'loud_range_db')})
json.dump(out, open(os.path.join(HERE, '.work', 'kokoro_baseline.json'), 'w'), indent=1)
