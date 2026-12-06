#!/usr/bin/env python
"""Fish Audio S2 Pro (8-bit MLX conversion) engine for POUR DECISIONS.

Single line:
  .venv/bin/python synth.py --voice ding --text "[sigh] No relation." -o out.wav [--seed 1 --temperature 0.7 --instruct "..."]
Native multi-speaker dialogue (one generation, speaker tags):
  .venv/bin/python synth.py --dialogue "ding:Brother follows brother." "yi:So are you." -o x1.wav
Batch (one process, model loaded once), used for the bake-off:
  .venv/bin/python synth.py --jobs jobs.json --out OUT_DIR      # appends OUT_DIR/renders.json

Voice identity: reference cloning from our synthetic Kokoro cast clips only (refs/, copied
from tools/voice/lab/chatterbox/refs, built from podcast/review/auditions CAST-* takes), or
'default' = no reference (the model picks a random timbre per seed).
"""
import argparse
import json
import resource
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent
REPO = 'mlx-community/fish-audio-s2-pro-8bit'

DL = 'I have stood in the royal ancestral temple since before your lid was cast. Zu Geng consults me personally.'
YL = 'Oh, please! He says that about everyone. I heard the Qiang envoy fell asleep in his soup.'
VOICES = {  # name -> (reference wav, its exact transcript)
    'ding': (HERE / 'refs' / 'ding-lewis.wav', f'{DL} {DL}'),          # Kokoro bm_lewis (DING cast)
    'ding-george': (HERE / 'refs' / 'ding-george.wav', f'{DL} {YL}'),  # Kokoro bm_george
    'yi': (HERE / 'refs' / 'yi-isabella.wav', f'{YL} {YL}'),           # Kokoro bf_isabella (YI cast)
    'yi-emma': (HERE / 'refs' / 'yi-emma.wav', f'{YL} {DL}'),          # Kokoro bf_emma
    'default': (None, None),
}


def register_refs(index):
    """Add voices from a refs index JSON: {name: {"wav": path (relative to the index), "text": transcript}}."""
    index = Path(index)
    if index.exists():
        for name, r in json.load(open(index)).items():
            VOICES[name] = (index.parent / r['wav'], r['text'])


register_refs(HERE / 'refs' / 'zh' / 'refs.json')  # our own Mandarin no-reference voices (zh-*)


def finish(x, sr, thresh_db=-45.0, pad=0.05, peak_db=-3.0):
    """Trim leading/trailing silence (20 ms RMS frames) and peak-normalise."""
    x = np.asarray(x, dtype=np.float32)
    h = int(0.02 * sr)
    n = len(x) // h
    if n:
        r = 20 * np.log10(np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-9)
        act = np.where(r > r.max() + thresh_db)[0]
        if len(act):
            a = max(0, act[0] * h - int(pad * sr))
            b = min(len(x), (act[-1] + 1) * h + int(pad * sr))
            x = x[a:b]
    p = np.abs(x).max()
    if p > 0:
        x = x * (10 ** (peak_db / 20) / p)
    return x.astype(np.float32)


def peak_rss_gb():
    return resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1e9  # bytes on macOS


class Engine:
    def __init__(self, repo=REPO):
        import mlx.core as mx
        from mlx_audio.tts.utils import load_model
        self.mx = mx
        mx.set_cache_limit(2 * 1024 ** 3)  # keep MLX's buffer cache small: RAM is shared
        t = time.perf_counter()
        self.model = load_model(repo)
        self.load_s = time.perf_counter() - t
        self.sr = self.model.sample_rate
        self._ref_cache = {}

    def _ref_tokens(self, voice):
        """Codec tokens of a reference clip (cached)."""
        if voice not in self._ref_cache:
            from mlx_audio.utils import load_audio
            wav, text = VOICES[voice] if voice in VOICES else (Path(voice), None)
            audio = load_audio(str(wav), sample_rate=self.sr)
            a = audio[None, None, :]
            idx, lens = self.model.codec.encode(a)
            self._ref_cache[voice] = (idx[0, :, :int(lens[0].item())], text or '')
        return self._ref_cache[voice]

    def _run(self, text, refs, seed, **kw):
        """refs: list of voice names, in speaker order (<|speaker:i|>)."""
        mx, m = self.mx, self.model
        prompts = [self._ref_tokens(v) for v in refs if VOICES.get(v, (1,))[0] is not None]
        orig = m._prepare_reference_prompt
        m._prepare_reference_prompt = lambda *_: ([p[1] for p in prompts], [p[0] for p in prompts])
        try:
            mx.random.seed(int(seed))
            np.random.seed(int(seed))
            t = time.perf_counter()
            segs = [np.array(r.audio, dtype=np.float32) for r in m.generate(text=text, verbose=False, **kw)]
            dt = time.perf_counter() - t
        finally:
            m._prepare_reference_prompt = orig
        x = np.concatenate(segs) if segs else np.zeros(1, np.float32)
        return x, dt

    def generate(self, text, voice='default', seed=0, **kw):
        """-> (raw float32 audio, sr, compute seconds). kw: temperature, top_p, top_k, instruct, speed, max_tokens."""
        x, dt = self._run(text, [voice], seed, **kw)
        return x, self.sr, dt

    def dialogue(self, turns, seed=0, **kw):
        """turns: [(voice, text)]. One native multi-speaker generation."""
        order = []
        for v, _ in turns:
            if v not in order:
                order.append(v)
        text = ' '.join(f'<|speaker:{order.index(v)}|>{t}' for v, t in turns)
        x, dt = self._run(text, order, seed, **kw)
        return x, self.sr, dt, text


SETTING_KEYS = ('temperature', 'top_p', 'top_k', 'instruct', 'speed', 'max_tokens', 'chunk_length')


def run_jobs(jobs_path, out):
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    jobs = json.load(open(jobs_path))
    rp = out / 'renders.json'
    done = {r['file']: r for r in json.load(open(rp))} if rp.exists() else {}
    eng = Engine()
    print(f'loaded in {eng.load_s:.1f}s, sr={eng.sr}', flush=True)
    for j in jobs:
        for name, (w, t) in j.get('refs', {}).items():  # per-job reference clips: name -> [wav, transcript]
            VOICES[name] = (Path(w), t)
        if j['file'] in done and (out / j['file']).exists() and not j.get('force'):
            continue
        s = {k: j['settings'][k] for k in SETTING_KEYS if k in j.get('settings', {})}
        if 'turns' in j:
            x, sr, dt, sent = eng.dialogue([tuple(t) for t in j['turns']], seed=j['seed'], **s)
        else:
            x, sr, dt = eng.generate(j['text'], j['voice'], seed=j['seed'], **s)
            sent = j['text']
        raw_s = len(x) / sr
        y = finish(x, sr, pad=j.get('pad', 0.05))
        sf.write(out / j['file'], y, sr, subtype='PCM_16')
        rec = dict(j, sent=sent, raw_seconds=round(raw_s, 2), compute_s=round(dt, 2),
                   rtf=round(dt / max(raw_s, 1e-6), 3), peak_mlx_gb=round(eng.mx.get_peak_memory() / 1e9, 2),
                   peak_rss_gb=round(peak_rss_gb(), 2), sr=sr)
        done[j['file']] = rec
        json.dump(list(done.values()), open(rp, 'w'), indent=1)
        print(f"{j['file']} {raw_s:.1f}s rtf={rec['rtf']} mem={rec['peak_mlx_gb']}", flush=True)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--text')
    ap.add_argument('--voice', default='default', help=f'{list(VOICES)} (or a wav path; then no transcript is given)')
    ap.add_argument('--dialogue', nargs='+', help='voice:text turns, e.g. ding:Hello yi:Hi')
    ap.add_argument('--seed', type=int, default=0)
    ap.add_argument('--temperature', type=float)
    ap.add_argument('--top_p', type=float)
    ap.add_argument('--top_k', type=int)
    ap.add_argument('--speed', type=float)
    ap.add_argument('--instruct', help='free-text style instruction placed in the system prompt')
    ap.add_argument('-o', '--output', default='out.wav')
    ap.add_argument('--raw', action='store_true', help='skip trim/normalise')
    ap.add_argument('--jobs')
    ap.add_argument('--out')
    a = ap.parse_args()
    if a.jobs:
        return run_jobs(a.jobs, a.out)
    kw = {k: getattr(a, k) for k in ('temperature', 'top_p', 'top_k', 'speed', 'instruct') if getattr(a, k) is not None}
    eng = Engine()
    if a.dialogue:
        turns = [tuple(t.split(':', 1)) for t in a.dialogue]
        x, sr, dt, sent = eng.dialogue(turns, seed=a.seed, **kw)
    else:
        x, sr, dt = eng.generate(a.text, a.voice, seed=a.seed, **kw)
    if not a.raw:
        x = finish(x, sr)
    sf.write(a.output, x, sr, subtype='PCM_16')
    print(f'{a.output}: {len(x) / sr:.2f}s, compute {dt:.1f}s', file=sys.stderr)


if __name__ == '__main__':
    main()
