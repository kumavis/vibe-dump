"""Speaker embeddings (Resemble VoiceEncoder, read-only from the Chatterbox lab venv + HF cache).
  ../../chatterbox/.venv/bin/python -I embed.py out.json a.wav b.wav ...
Writes {path: emb, path+'#h1': first-half emb, path+'#h2': second-half emb}."""
import glob, json, os, sys
from math import gcd
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from safetensors.torch import load_file
from chatterbox.models.voice_encoder import VoiceEncoder

ve = VoiceEncoder()
ve.load_state_dict(load_file(glob.glob(os.path.expanduser(
    '~/.cache/huggingface/hub/models--ResembleAI--chatterbox/snapshots/*/ve.safetensors'))[0]))
ve.eval()
SR = ve.hp.sample_rate


def emb(x):
    e = ve.embeds_from_wavs([x.astype(np.float32)], SR, as_spk=False)[0]
    return (e / np.linalg.norm(e)).tolist()


out = {}
for p in sys.argv[2:]:
    x, sr = sf.read(p, dtype='float32')
    x = x.mean(1) if x.ndim == 2 else x
    if sr != SR:
        g = gcd(sr, SR)
        x = resample_poly(x, SR // g, sr // g)
    out[p] = emb(x)
    h = len(x) // 2
    if h > SR * 0.6:
        out[p + '#h1'], out[p + '#h2'] = emb(x[:h]), emb(x[h:])
json.dump(out, open(sys.argv[1], 'w'))
