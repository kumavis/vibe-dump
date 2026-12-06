#!/usr/bin/env python
"""Dia 1.6B (Nari Labs) on Apple Silicon via mlx-audio — text + voice + settings -> wav.

  .venv/bin/python synth.py "[S1] Five rituals! Fixed! (sighs) Fewer divinations!" -o out.wav \
      --voice cast-ding [--seed 7] [--temp 1.3] [--top-p 0.95] [--cfg 3.0] [--cfg-top-k 35] [--raw]

Text uses Dia's script syntax: speaker tags [S1] / [S2] and the documented non-verbal cues
(laughs) (chuckle) (sighs) (exhales) (inhales) (gasps) (groans) (clears throat) (coughs) (mumbles) ...

--voice picks an audio prompt (Dia's only way to hold a voice steady; without one the voice
is whatever the seed draws). Presets are built from our own synthetic Kokoro cast clips:
  cast-ding   S1 = CAST-ding (Kokoro bm_lewis, cast settings)
  cast-yi     S1 = CAST-yi   (Kokoro bf_isabella, cast settings)
  cast-pair   S1 = CAST-ding, S2 = CAST-yi   (use for dialogues: DING=[S1], YI=[S2])
  alt-ding    S1 = Kokoro bm_george (raw audition)
  alt-yi      S1 = Kokoro bf_emma   (raw audition)
  alt-pair    S1 = bm_george, S2 = bf_emma
  cast-pair-yd / alt-pair-yd   same pairs with YI as S1 and DING as S2
  none        no prompt (seed decides the voice)
The prompt's transcript is prepended automatically; only the new speech is returned.
Output (default): mono, native 44.1 kHz, silence-trimmed, peak -3 dBFS (--raw skips that).
"""
import argparse
import os
import sys
import time

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))  # packages/taotie-bronze
AUD = os.path.join(PKG, 'podcast', 'review', 'auditions')
REPO = 'mlx-community/Dia-1.6B-fp16'
SR = 44100

DING_REF = "I have stood in the royal ancestral temple since before your lid was cast. Zu Geng consults me personally."
YI_REF = "Oh, please! He says that about everyone. I heard the Qiang envoy fell asleep in his soup."
CLIPS = {
    'cast-ding': (os.path.join(AUD, 'CAST-ding--bm_lewis--dry.wav'), DING_REF),
    'cast-yi': (os.path.join(AUD, 'CAST-yi--bf_isabella--dry.wav'), YI_REF),
    'alt-ding': (os.path.join(AUD, 'ding-line--bm_george--raw.wav'), DING_REF),
    'alt-yi': (os.path.join(AUD, 'yi-line--bf_emma--raw.wav'), YI_REF),
}
VOICES = {
    'none': [],
    'cast-ding': ['cast-ding'], 'cast-yi': ['cast-yi'], 'cast-pair': ['cast-ding', 'cast-yi'],
    'alt-ding': ['alt-ding'], 'alt-yi': ['alt-yi'], 'alt-pair': ['alt-ding', 'alt-yi'],
    # reversed pairs: the target speaker is S1 and speaks right after the other one's S2 turn,
    # so the script alternates (Dia drifts badly when S1 follows S1).
    'cast-pair-yd': ['cast-yi', 'cast-ding'], 'alt-pair-yd': ['alt-yi', 'alt-ding'],
}

# --- Mandarin-accent prompts (all synthetic): accented ENGLISH speech + its exact transcript ---
REV = os.path.join(PKG, 'podcast', 'review', 'voices')
ZH = os.path.join(REV, '_refs', 'zh')
FISH = os.path.join(REV, 'fish-s2')


def _zh_clips():
    import json
    out = {}
    try:
        refs = json.load(open(os.path.join(ZH, 'refs.json')))['clips']
        for c in refs:
            if c['language'] == 'en':
                out['zh-k-' + c['voice'].split('_', 1)[1]] = (os.path.join(ZH, c['file']), c['text'])
    except OSError:
        pass
    # Fish S2's own Mandarin voice A speaking English (plain takes, no bracket cues), concatenated
    out['zh-fish-ding'] = ([os.path.join(FISH, 'd1__zh-s2a__t1.wav'), os.path.join(FISH, 'd5__zh-s2a__t1.wav')],
                           'And I am Ding. Meat side. Cast for Mother Woo, by her own son. '
                           'The Royal Foundry. Bronze, for ancestors who notice.')
    out['zh-fish-yi'] = ([os.path.join(FISH, 'y1__zh-s2a__t1.wav'), os.path.join(FISH, 'y5__zh-s2a__t1.wav')],
                         'Another ten days, another no disaster. The palace says it. The turtle says it. '
                         'Do we believe the turtle? Side effects may include being buried for a very long time.')
    return out


CLIPS.update(_zh_clips())
VOICES.update({  # target speaker first (S1), the other accented host as S2
    'zhk-yi-xiaoxiao': ['zh-k-xiaoxiao', 'zh-k-yunjian'], 'zhk-yi-xiaoni': ['zh-k-xiaoni', 'zh-k-yunjian'],
    'zhk-ding-yunjian': ['zh-k-yunjian', 'zh-k-xiaoxiao'], 'zhk-ding-yunyang': ['zh-k-yunyang', 'zh-k-xiaoxiao'],
    'zhf-yi': ['zh-fish-yi', 'zh-fish-ding'], 'zhf-ding': ['zh-fish-ding', 'zh-fish-yi'],
})

_model = None


def load():
    global _model
    if _model is None:
        import mlx.core as mx
        from mlx_audio.tts.utils import load_model
        # The decode loop allocates a fresh buffer every step; without a cap MLX's buffer cache
        # balloons to tens of GB of footprint on a 48 GB machine. 1 GB cap costs no speed.
        mx.set_cache_limit(1 << 30)
        _model = load_model(REPO)
    return _model


def _read(path, peak=0.7):
    import soundfile as sf
    from scipy.signal import resample_poly
    x, sr = sf.read(path, dtype='float32')
    if x.ndim == 2:
        x = x.mean(1)
    if sr != SR:
        g = np.gcd(sr, SR)
        x = resample_poly(x, SR // g, sr // g).astype(np.float32)
    return x / (np.abs(x).max() + 1e-9) * peak


def prompt_for(voice, peak=0.7):
    """-> (audio float32 @44.1k or None, transcript with speaker tags or None)."""
    keys = VOICES[voice] if voice in VOICES else []
    if not keys:
        return None, None
    gap = np.zeros(int(0.35 * SR), np.float32)
    parts, text = [], []
    for i, k in enumerate(keys):
        path, ref = CLIPS[k]
        if parts:
            parts.append(gap)
        for n, p in enumerate(path if isinstance(path, list) else [path]):
            if n:
                parts.append(np.zeros(int(0.25 * SR), np.float32))
            parts.append(_read(p, peak))
        text.append(f"[S{i + 1}] {ref}")
    return np.concatenate(parts), ' '.join(text)


def add_tail_tag(text):
    """Dia's guideline: end the script with the *other* speaker's tag. Without it the model
    emits EOS early and clips the last word in ~1/3 of short takes; with it, endings land."""
    import re
    t = text.rstrip()
    tags = re.findall(r'\[S([12])\]', t)
    if not tags or re.search(r'\[S[12]\]$', t):
        return t
    return t + (' [S2]' if tags[-1] == '1' else ' [S1]')


def generate(text, voice='none', seed=None, temperature=1.3, top_p=0.95, cfg_scale=3.0,
             cfg_filter_top_k=35, max_tokens=None, tail_tag=True, prompt_peak=0.7):
    """One native Dia generation (no splitting of long scripts). Returns (audio, compute_s, sent)."""
    import mlx.core as mx
    if tail_tag:
        text = add_tail_tag(text)
    m = load()
    audio, ref = prompt_for(voice, prompt_peak)
    if max_tokens is None:
        # ~86 codec frames per second; generous budget from text length, EOS stops earlier.
        words = len([w for w in text.split() if not w.startswith('[')])
        max_tokens = int(min(3072, 86 * (2.5 + 0.75 * words)))
    if seed is not None:
        mx.random.seed(int(seed))
        np.random.seed(int(seed))
    t0 = time.time()
    y, _ = m._generate(text, max_tokens=max_tokens, cfg_scale=cfg_scale, temperature=temperature,
                       top_p=top_p, use_cfg_filter=True, cfg_filter_top_k=cfg_filter_top_k,
                       ref_audio=None if audio is None else mx.array(audio), ref_text=ref)
    y = np.array(y, dtype=np.float32).reshape(-1)
    mx.clear_cache()
    return y, time.time() - t0, (ref + ' ' + text) if ref else text


def finish(x, sr=SR, thresh_db=-45, pad=0.03, peak_db=-3.0):
    """Trim leading/trailing silence (10 ms RMS gate rel. to peak) and peak-normalise."""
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
            r = np.linspace(0, 1, f, dtype=np.float32)
            x[:f] *= r
            x[-f:] *= r[::-1]
    return x * (10 ** (peak_db / 20) / (np.abs(x).max() + 1e-12))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('text')
    ap.add_argument('--voice', default='none', choices=sorted(VOICES))
    ap.add_argument('-o', '--out', default='out.wav')
    ap.add_argument('--seed', type=int)
    ap.add_argument('--temp', type=float, default=1.3)
    ap.add_argument('--top-p', type=float, default=0.95)
    ap.add_argument('--cfg', type=float, default=3.0)
    ap.add_argument('--cfg-top-k', type=int, default=35)
    ap.add_argument('--max-tokens', type=int)
    ap.add_argument('--raw', action='store_true')
    ap.add_argument('--no-tail-tag', action='store_true', help="don't append the closing speaker tag")
    a = ap.parse_args()
    text = a.text if a.text.lstrip().startswith('[S') else '[S1] ' + a.text
    x, dt, _ = generate(text, a.voice, a.seed, a.temp, a.top_p, a.cfg, a.cfg_top_k, a.max_tokens,
                         tail_tag=not a.no_tail_tag)
    if not a.raw:
        x = finish(x)
    import soundfile as sf
    sf.write(a.out, x, SR, subtype='PCM_16')
    print(f'{a.out}: {len(x) / SR:.2f}s audio, {dt:.1f}s compute, rtf {dt / max(len(x) / SR, 1e-3):.2f}',
          file=sys.stderr)


if __name__ == '__main__':
    main()
