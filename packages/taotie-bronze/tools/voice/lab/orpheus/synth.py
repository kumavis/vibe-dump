#!/usr/bin/env python
"""Orpheus TTS (Canopy Labs, 3B) on Apple Silicon via mlx-audio — text + voice + settings -> wav.

  .venv/bin/python synth.py "Five rituals! <groan> Fixed!" --voice leo -o out.wav \
      [--quant 4bit|6bit] [--temp 0.6] [--top-p 0.8] [--rep 1.3] [--seed 1] [--raw]

Voices (finetuned English model): tara leah jess leo dan mia zac zoe.
Inline tags: <laugh> <chuckle> <sigh> <cough> <sniffle> <groan> <yawn> <gasp>.
By default the output is post-processed like the bake-off samples: mono, native 24 kHz,
silence-trimmed, peak-normalised to -3 dBFS (--raw skips that).
"""
import argparse
import os
import sys
import time

import numpy as np

REPOS = {'4bit': 'mlx-community/orpheus-3b-0.1-ft-4bit',
         '6bit': 'mlx-community/orpheus-3b-0.1-ft-6bit',
         '8bit': 'mlx-community/orpheus-3b-0.1-ft-8bit'}
VOICES = ['tara', 'leah', 'jess', 'leo', 'dan', 'mia', 'zac', 'zoe']
TAGS = ['laugh', 'chuckle', 'sigh', 'cough', 'sniffle', 'groan', 'yawn', 'gasp']
SR = 24000

_models = {}


def load(quant='4bit'):
    if quant not in _models:
        from mlx_audio.tts.models.llama import llama
        from mlx_audio.tts.utils import load_model
        repo = REPOS.get(quant, quant)
        # mlx-audio's Orpheus wrapper hard-codes its tokenizer to the *bf16* repo, which would pull a
        # stub of that repo into the HF cache. The quantised repos ship the identical tokenizer, so
        # redirect it to the repo we are loading (works offline, no extra cache entry).
        auto = llama.AutoTokenizer

        class _Tok:
            @staticmethod
            def from_pretrained(name, *a, **k):
                if name == 'mlx-community/orpheus-3b-0.1-ft-bf16':
                    name = repo
                return auto.from_pretrained(name, *a, **k)
        llama.AutoTokenizer = _Tok
        _models[quant] = load_model(repo)
    return _models[quant]


def generate(text, voice='tara', quant='4bit', temperature=0.6, top_p=0.8,
             repetition_penalty=1.3, seed=None, max_tokens=1200):
    """Returns (float32 mono audio at 24 kHz, compute seconds)."""
    import mlx.core as mx
    m = load(quant)
    if seed is not None:
        mx.random.seed(int(seed))
    t0 = time.time()
    parts = []
    for r in m.generate(text=text, voice=voice, temperature=temperature, top_p=top_p,
                        repetition_penalty=repetition_penalty, max_tokens=max_tokens,
                        verbose=False):
        parts.append(np.array(r.audio, dtype=np.float32).reshape(-1))
    x = np.concatenate(parts) if parts else np.zeros(0, np.float32)
    return x, time.time() - t0


def finish(x, sr=SR, thresh_db=-45, pad=0.03, peak_db=-3.0):
    """Trim leading/trailing silence (frame RMS gate) and peak-normalise."""
    x = np.asarray(x, dtype=np.float32)
    if not len(x):
        return x
    hop = int(0.01 * sr)
    n = len(x) // hop
    rms = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(rms / (np.abs(x).max() + 1e-12))
    on = np.where(db > thresh_db)[0]
    if len(on):
        a = max(0, on[0] * hop - int(pad * sr))
        b = min(len(x), (on[-1] + 1) * hop + int(pad * sr))
        x = x[a:b].copy()
        f = min(int(0.005 * sr), len(x) // 2)
        if f:
            ramp = np.linspace(0, 1, f, dtype=np.float32)
            x[:f] *= ramp
            x[-f:] *= ramp[::-1]
    return x * (10 ** (peak_db / 20) / (np.abs(x).max() + 1e-12))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('text')
    ap.add_argument('--voice', default='tara', help=' / '.join(VOICES))
    ap.add_argument('-o', '--out', default='out.wav')
    ap.add_argument('--quant', default='4bit', help='4bit | 6bit | 8bit | <hf repo id>')
    ap.add_argument('--temp', type=float, default=0.6)
    ap.add_argument('--top-p', type=float, default=0.8)
    ap.add_argument('--rep', type=float, default=1.3, help='repetition penalty (>=1.1)')
    ap.add_argument('--seed', type=int, default=None)
    ap.add_argument('--raw', action='store_true', help='skip trim + normalise')
    a = ap.parse_args()
    import soundfile as sf
    x, secs = generate(a.text, a.voice, a.quant, a.temp, a.top_p, a.rep, a.seed)
    if not a.raw:
        x = finish(x)
    sf.write(a.out, x, SR, subtype='PCM_16')
    print(f'{a.out}: {len(x) / SR:.2f}s audio, {secs:.2f}s compute (rtf {secs / max(len(x) / SR, 1e-6):.2f})',
          file=sys.stderr)


if __name__ == '__main__':
    main()
