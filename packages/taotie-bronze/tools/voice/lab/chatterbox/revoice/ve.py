#!/usr/bin/env python
"""Speaker embeddings (Resemble VoiceEncoder, GE2E — the same encoder the Dia lab used) for wavs.

  ../.venv/bin/python ve.py OUT.json a.wav b.wav ...

Writes {path: [256 floats]} (merged into OUT.json if it exists). CPU only, small model.
"""
import json
import os
import sys
from pathlib import Path

import librosa
import numpy as np
import torch


def main():
    from huggingface_hub import hf_hub_download
    from safetensors.torch import load_file
    from chatterbox.models.voice_encoder import VoiceEncoder
    out = Path(sys.argv[1])
    have = json.load(open(out)) if out.exists() else {}
    ve = VoiceEncoder()
    ve.load_state_dict(load_file(hf_hub_download('ResembleAI/chatterbox', 've.safetensors')))
    ve.eval()
    for p in sys.argv[2:]:
        key = os.path.abspath(p)
        x, _ = librosa.load(p, sr=16000)
        with torch.inference_mode():
            e = ve.embeds_from_wavs([x], sample_rate=16000)
        e = np.asarray(e).mean(0)
        have[key] = (e / np.linalg.norm(e)).round(6).tolist()
    json.dump(have, open(out, 'w'))
    print(len(have), 'embeddings')


if __name__ == '__main__':
    main()
