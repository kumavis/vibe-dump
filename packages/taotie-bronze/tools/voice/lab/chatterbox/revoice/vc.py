#!/usr/bin/env python
"""Chatterbox voice conversion (speech-to-speech) of Dia takes, time-locked to the source.

  ../.venv/bin/python vc.py JOBS.json

JOBS: [{"src": wav, "out": wav, "target": wav, "decoder": "s3gen|meanflow",
        "steps": 10, "cfg_rate": 0.7, "seed": 0}, ...]  (one process, one decoder at a time)

How it works: the S3 tokenizer turns the source into 25 Hz speech tokens (content + some
prosody), and the S3Gen flow decoder + HiFT vocoder re-synthesise them in the target's timbre
(target mel prompt + x-vector; first 10 s of the target are used). Settings:
  steps     CFM Euler steps (default 10; meanflow decoder: 2)
  cfg_rate  classifier-free guidance on the speaker/prompt conditioning inside the flow
            decoder (default 0.7; higher = pushed toward the target, lower = looser)
Timing: the source is zero-padded to a whole number of 40 ms tokens and the output is cut back
to the source length, so in/out durations match to the sample (at 24 kHz). Output: 24 kHz mono,
levels as generated (scaled down only if peak > 0.98). Upstream ChatterboxVC also applies the
Perth watermark; we do too.
"""
import json
import sys
import time
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))

import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402
import torch  # noqa: E402
import librosa  # noqa: E402

from synth import REPOS, default_device  # noqa: E402,F401

S3_SR, SR = 16000, 24000


def load_decoder(kind, device):
    from huggingface_hub import hf_hub_download
    from safetensors.torch import load_file
    from chatterbox.models.s3gen import S3Gen
    if kind == 'meanflow':
        p = hf_hub_download('ResembleAI/chatterbox-turbo', 's3gen_meanflow.safetensors')
        s3 = S3Gen(meanflow=True)
        s3.load_state_dict(load_file(p), strict=True)
    else:
        p = hf_hub_download('ResembleAI/chatterbox', 's3gen.safetensors')
        s3 = S3Gen()
        s3.load_state_dict(load_file(p), strict=False)
    return s3.to(device).eval()


_WM = []


def _wm():
    if not _WM:
        import perth
        _WM.append(perth.PerthImplicitWatermarker())
    return _WM[0]


def convert(s3, src, target_ref, steps, cfg_rate, seed, device):
    s3.flow.decoder.inference_cfg_rate = cfg_rate
    x16, _ = librosa.load(src, sr=S3_SR)
    n_src24 = int(round(len(x16) / S3_SR * SR))
    tok = 640                                          # 40 ms at 16 kHz
    pad = (-len(x16)) % tok
    x16p = np.concatenate([x16, np.zeros(pad + tok, np.float32)])   # +1 token of slack
    torch.manual_seed(seed)
    with torch.inference_mode():
        t = torch.from_numpy(x16p).float().to(device)[None]
        toks, _ = s3.tokenizer(t)
        wav, _ = s3.inference(speech_tokens=toks, ref_dict=target_ref, n_cfm_timesteps=steps)
    y = wav.squeeze(0).float().cpu().numpy()
    y = _wm().apply_watermark(y, sample_rate=SR)
    y = np.asarray(y, np.float32)
    if len(y) >= n_src24:
        y = y[:n_src24]
    else:
        y = np.concatenate([y, np.zeros(n_src24 - len(y), np.float32)])
    p = np.abs(y).max()
    if p > 0.98:
        y = y / p * 0.98
    return y, int(toks.shape[-1])


def main():
    jobs = json.load(open(sys.argv[1]))
    device = default_device()
    by = {}
    for j in jobs:
        by.setdefault(j.get('decoder', 's3gen'), []).append(j)
    log = []
    for kind, js in by.items():
        s3 = load_decoder(kind, device)
        refs = {}
        for j in js:
            if j['target'] not in refs:
                r, _ = librosa.load(j['target'], sr=SR)
                refs[j['target']] = s3.embed_ref(r[:10 * SR], SR, device=device)
            steps = j.get('steps', 2 if kind == 'meanflow' else 10)
            t = time.time()
            y, ntok = convert(s3, j['src'], refs[j['target']], steps, j.get('cfg_rate', 0.7), j.get('seed', 0), device)
            if device == 'mps':
                torch.mps.synchronize()
            dt = time.time() - t
            Path(j['out']).parent.mkdir(parents=True, exist_ok=True)
            sf.write(j['out'], y, SR, subtype='PCM_16')
            rec = dict(j, steps=steps, tokens=ntok, seconds=round(len(y) / SR, 4), compute_s=round(dt, 2))
            log.append(rec)
            print(f"{Path(j['out']).name}: {rec['seconds']}s in {dt:.1f}s", flush=True)
        del s3
    out = Path(sys.argv[1]).with_suffix('.log.json')
    json.dump(log, open(out, 'w'), indent=1)


if __name__ == '__main__':
    main()
