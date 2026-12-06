#!/usr/bin/env python
"""Chatterbox TTS engine for POUR DECISIONS (local, torch on Apple-Silicon MPS).

Two variants of Resemble AI's Chatterbox (MIT, chatterbox-tts==0.1.7):
  original : 0.5B Llama T3 + S3Gen flow decoder. Controls: exaggeration, cfg_weight,
             temperature, min_p, top_p, repetition_penalty. No inline tags.
  turbo    : 350M GPT-2 T3 + 2-step mean-flow S3Gen. Controls: temperature, top_p,
             top_k, repetition_penalty and INLINE TAGS ([laugh] [sigh] [angry]
             [sarcastic] [advertisement] ...). exaggeration/cfg are ignored.

Voices: 'default' (the model's built-in conds.pt) or a reference wav to clone
(we only use our own synthetic Kokoro cast clips, see VOICES / refs/).

CLI:
  .venv/bin/python synth.py --variant original --voice ding -x 0.8 --cfg 0.3 \
      --seed 3 -o out.wav "Five rituals! Fixed!"
  .venv/bin/python synth.py --variant turbo --voice yi -o out.wav \
      "Thirteen thousand! [laugh] The generals still cry into me about it."

Library:
  eng = Engine('original'); wav, sr = eng.generate(text, voice='ding', exaggeration=.7, cfg_weight=.3, seed=1)
"""
import argparse
import os
import sys
import time
from pathlib import Path

os.environ.setdefault('PYTORCH_ENABLE_MPS_FALLBACK', '1')
os.environ.setdefault('TOKENIZERS_PARALLELISM', 'false')
import warnings  # noqa: E402
warnings.filterwarnings('ignore')

import numpy as np  # noqa: E402
import torch  # noqa: E402

HERE = Path(__file__).resolve().parent
PKG = HERE.parents[3]                              # packages/taotie-bronze

# name -> reference clip (synthetic Kokoro cast only), or None = model's built-in voice
VOICES = {
    'default': None,
    'ding': HERE / 'refs' / 'ding-lewis.wav',      # CAST-ding--bm_lewis--dry + ding-line bm_lewis raw
    'ding-george': HERE / 'refs' / 'ding-george.wav',
    'yi': HERE / 'refs' / 'yi-isabella.wav',        # CAST-yi--bf_isabella--dry + yi-line bf_isabella raw
    'yi-emma': HERE / 'refs' / 'yi-emma.wav',
}

REPOS = {
    'original': ('ResembleAI/chatterbox',
                 ['ve.safetensors', 't3_cfg.pt', 's3gen.safetensors', 'tokenizer.json', 'conds.pt']),
    'turbo': ('ResembleAI/chatterbox-turbo',
              ['ve.safetensors', 't3_turbo_v1.safetensors', 's3gen_meanflow.safetensors', 'conds.pt',
               'added_tokens.json', 'merges.txt', 'special_tokens_map.json', 'tokenizer_config.json',
               'vocab.json']),
}


def fetch(variant):
    """Download (or find in the HF cache) only the files this variant needs.
    original uses the fp16 t3_cfg.pt (1.06 GB), bit-identical to the 2.1 GB fp32
    t3_cfg.safetensors that upstream from_pretrained() pulls (verified tensor-by-tensor)."""
    from huggingface_hub import hf_hub_download
    repo, files = REPOS[variant]
    p = None
    for f in files:
        p = hf_hub_download(repo, f)
    return Path(p).parent


def default_device():
    return 'mps' if torch.backends.mps.is_available() else 'cpu'


def _load_original(ckpt, device):
    from safetensors.torch import load_file
    from chatterbox.tts import ChatterboxTTS, Conditionals
    from chatterbox.models.t3 import T3
    from chatterbox.models.s3gen import S3Gen
    from chatterbox.models.voice_encoder import VoiceEncoder
    from chatterbox.models.tokenizers import EnTokenizer
    ve = VoiceEncoder()
    ve.load_state_dict(load_file(ckpt / 've.safetensors'))
    ve.to(device).eval()
    sd = torch.load(ckpt / 't3_cfg.pt', map_location='cpu', weights_only=True)
    if 'model' in sd:
        sd = sd['model'][0]
    t3 = T3()
    t3.load_state_dict({k: v.float() for k, v in sd.items()})
    t3.to(device).eval()
    s3 = S3Gen()
    s3.load_state_dict(load_file(ckpt / 's3gen.safetensors'), strict=False)
    s3.to(device).eval()
    tok = EnTokenizer(str(ckpt / 'tokenizer.json'))
    conds = Conditionals.load(ckpt / 'conds.pt', map_location='cpu').to(device)
    return ChatterboxTTS(t3, s3, ve, tok, device, conds=conds)


class Engine:
    def __init__(self, variant='original', device=None):
        self.variant = variant
        self.device = device or default_device()
        ckpt = fetch(variant)
        t = time.time()
        if variant == 'original':
            self.m = _load_original(ckpt, self.device)
        elif variant == 'turbo':
            from chatterbox.tts_turbo import ChatterboxTurboTTS
            self.m = ChatterboxTurboTTS.from_local(ckpt, self.device)
        else:
            raise ValueError(variant)
        self.sr = self.m.sr
        self.default_conds = self.m.conds
        self._conds = {}
        self.load_s = time.time() - t

    def _set_voice(self, voice, exaggeration):
        ref = VOICES.get(voice, voice)
        if ref is None:
            self.m.conds = self.default_conds
            return
        ref = str(ref)
        if ref not in self._conds:
            self.m.prepare_conditionals(ref, exaggeration=exaggeration)
            self._conds[ref] = self.m.conds
        self.m.conds = self._conds[ref]

    def generate(self, text, voice='default', seed=0, **kw):
        """-> (float32 mono numpy, sr). kw: exaggeration, cfg_weight, temperature,
        min_p, top_p, top_k, repetition_penalty (variant-dependent)."""
        if self.variant == 'turbo':
            for k in ('exaggeration', 'cfg_weight', 'min_p'):
                kw.pop(k, None)
            self._set_voice(voice, 0.0)
        else:
            self._set_voice(voice, kw.get('exaggeration', 0.5))
        torch.manual_seed(int(seed))
        np.random.seed(int(seed))
        with torch.inference_mode():
            w = self.m.generate(text, **kw)
        return w.squeeze(0).cpu().numpy().astype(np.float32), self.sr

    def speaker_sim(self, x, sr, voice):
        """Cosine similarity between Chatterbox's own voice-encoder embedding of `x`
        and that of the voice it was conditioned on (identity-drift check)."""
        import librosa
        y = librosa.resample(np.asarray(x, dtype=np.float32), orig_sr=sr, target_sr=16000)
        e = self.m.ve.embeds_from_wavs([y], sample_rate=16000)
        e = torch.from_numpy(e).mean(0)
        ref = VOICES.get(voice, voice)
        c = self.default_conds if ref is None else self._conds[str(ref)]
        r = c.t3.speaker_emb.detach().float().cpu().reshape(-1)
        return float(torch.nn.functional.cosine_similarity(e.reshape(-1), r, dim=0))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('text')
    ap.add_argument('-o', '--out', required=True)
    ap.add_argument('--variant', default='original', choices=['original', 'turbo'])
    ap.add_argument('--voice', default='default', help=f'{list(VOICES)} or a path to a reference wav (>5 s)')
    ap.add_argument('--seed', type=int, default=0)
    ap.add_argument('-x', '--exaggeration', type=float, default=None, help='original only (default 0.5)')
    ap.add_argument('--cfg', type=float, default=None, help='original only: cfg_weight (default 0.5; lower = slower, freer)')
    ap.add_argument('--temperature', type=float, default=None)
    ap.add_argument('--top-p', type=float, default=None)
    ap.add_argument('--raw', action='store_true', help='skip trim + peak-normalise')
    ap.add_argument('--device', default=None)
    a = ap.parse_args()
    kw = {k: v for k, v in dict(exaggeration=a.exaggeration, cfg_weight=a.cfg, temperature=a.temperature,
                                 top_p=a.top_p).items() if v is not None}
    eng = Engine(a.variant, a.device)
    t = time.time()
    x, sr = eng.generate(a.text, a.voice, a.seed, **kw)
    dt = time.time() - t
    if not a.raw:
        x = finish(x, sr)
    import soundfile as sf
    sf.write(a.out, x, sr, subtype='PCM_16')
    print(f'{a.out}: {len(x) / sr:.2f}s audio in {dt:.2f}s (rtf {dt / (len(x) / sr):.2f})', file=sys.stderr)


def finish(x, sr, peak_db=-3.0):
    """Trim leading/trailing silence and peak-normalise (production dsp.trim)."""
    sys.path.insert(0, str(PKG / 'tools' / 'voice'))
    from dsp import trim
    y = trim(np.asarray(x, dtype=np.float64), sr, thresh_db=-45, pad=0.03)
    p = np.abs(y).max()
    if p > 0:
        y = y / p * 10 ** (peak_db / 20)
    return y.astype(np.float32)


if __name__ == '__main__':
    main()
