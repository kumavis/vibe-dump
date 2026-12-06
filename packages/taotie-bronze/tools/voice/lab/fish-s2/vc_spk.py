#!/usr/bin/env python
"""Speaker similarity (Resemble VoiceEncoder, GE2E cosine) of each take vs Dia's source take and vs the
Dia reference set. Uses the Chatterbox lab's venv read-only and the cached ve.safetensors (offline, CPU):
  HF_HUB_OFFLINE=1 ../chatterbox/.venv/bin/python -I vc_spk.py OUT_DIR   -> adds spk_sim_* to OUT_DIR/metrics.json"""
import json
import sys
from pathlib import Path

import librosa
import numpy as np
import torch
from huggingface_hub import hf_hub_download
from safetensors.torch import load_file
from chatterbox.models.voice_encoder import VoiceEncoder

out = Path(sys.argv[1])
DIA = Path(__file__).resolve().parents[4] / 'podcast/clips/07-cold-open-mixed/takes/yi'
ve = VoiceEncoder()
ve.load_state_dict(load_file(hf_hub_download('ResembleAI/chatterbox', 've.safetensors')))
ve.eval()


def emb(p):
    y, _ = librosa.load(p, sr=16000)
    e = ve.embeds_from_wavs([y], sample_rate=16000)
    e = np.asarray(e).mean(0)
    return e / np.linalg.norm(e)


rows = json.load(open(out / 'metrics.json'))
R = {r['file']: r for r in json.load(open(out / 'renders.json'))}
picks = json.load(open(DIA / 'picks.json'))['lines']
dia_e = {i: emb(DIA / v['pick']) for i, v in picks.items()}
dia_mean = np.mean(list(dia_e.values()), 0)
dia_mean /= np.linalg.norm(dia_mean)
with torch.no_grad():
    for m in rows:
        if m['file'].startswith('dia:'):
            e = dia_e[m['line']]
        else:
            e = emb(out / m['file'])
            m['spk_sim_to_dia_take'] = round(float(e @ dia_e[m['line']]), 3)
        m['spk_sim_to_dia_set'] = round(float(e @ dia_mean), 3)
json.dump(rows, open(out / 'metrics.json', 'w'), indent=1)
print('ok', len(rows))
