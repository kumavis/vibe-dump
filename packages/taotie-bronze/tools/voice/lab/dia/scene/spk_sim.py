"""Speaker-similarity embeddings for takes, using Resemble's VoiceEncoder (a GE2E speaker-verification
LSTM shipped with Chatterbox; weights already in the HF cache as ResembleAI/chatterbox ve.safetensors).
Runs with the Chatterbox lab's interpreter, read-only (nothing is written there):

  ../../chatterbox/.venv/bin/python -I spk_sim.py jobs.json prompt.wav
Adds j['emb'] (unit-norm list) to every job and writes prompt_emb into jobs.json's sibling emb.json.
"""
import glob
import json
import os
import sys

import numpy as np
import soundfile as sf
from safetensors.torch import load_file
from chatterbox.models.voice_encoder import VoiceEncoder

jobs_path, prompt = sys.argv[1], sys.argv[2]
ckpt = glob.glob(os.path.expanduser('~/.cache/huggingface/hub/models--ResembleAI--chatterbox/snapshots/*/ve.safetensors'))[0]
ve = VoiceEncoder()
ve.load_state_dict(load_file(ckpt))
ve.eval()


def emb(path):
    x, sr = sf.read(path, dtype='float32')
    if x.ndim == 2:
        x = x.mean(1)
    sr0 = ve.hp.sample_rate
    if sr != sr0:  # resample here (librosa's kaiser_fast path needs resampy, absent in that venv)
        from math import gcd
        from scipy.signal import resample_poly
        g = gcd(sr, sr0)
        x = resample_poly(x, sr0 // g, sr // g).astype(np.float32)
    e = ve.embeds_from_wavs([x], sr0, as_spk=False)[0]
    return (e / np.linalg.norm(e)).tolist()


jobs = json.load(open(jobs_path))
out = {'prompt': emb(prompt), 'takes': {}}
for j in jobs:
    if os.path.exists(j['path']):
        out['takes'][j['file']] = emb(j['path'])
json.dump(out, open(os.path.join(os.path.dirname(jobs_path), 'emb.json'), 'w'))
print(len(out['takes']), 'embeddings')
