#!/usr/bin/env python3
"""POUR DECISIONS voice pipeline: podcast/scripts/<id>.json -> podcast/clips/<id>/{audio.wav, voice.json, lines/}.

  python voice.py build <id> [<id> ...] | --all   [--out DIR] [--no-asr]
  python voice.py validate <id> [--out DIR]
  python voice.py audition                         (casting evidence -> podcast/review/auditions/)
  python voice.py names                            (lexicon check with the ASR)

Use tools/voice/run.sh, which runs this inside tools/voice/.venv.

Opt-in per-clip overrides: a script may carry a top-level "voiceOverrides" block (pre-recorded takes,
skip production FX, post-process with the bronze-synth lab, shared room). See run.sh for the keys;
scripts without it render exactly as before.
"""
import argparse
import hashlib
import json
import math
import os
import re
import sys
import time

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import dsp  # noqa: E402
import sfx as sfxlib  # noqa: E402
import engines  # noqa: E402
import analysis as an  # noqa: E402
from dsp import SR  # noqa: E402

PKG = os.path.dirname(os.path.dirname(HERE))
SCRIPTS = os.path.join(PKG, 'podcast', 'scripts')
CLIPS = os.path.join(PKG, 'podcast', 'clips')


def load_cast(path=None):
    with open(path or os.path.join(HERE, 'cast.json')) as f:
        return json.load(f)


# ------------------------------------------------------------------ text
def apply_lexicon(text, lex):
    for k in sorted(lex, key=len, reverse=True):
        if k.startswith('_'):
            continue
        text = re.sub(r'(?<![\w-])' + re.escape(k) + r'(?![\w-])', lex[k], text, flags=re.I)
    return text


def synth_text(line, cast):
    return line['say'] if line.get('say') else apply_lexicon(line['text'], cast.get('lexicon', {}))


def emotion_nudge(emotion, table):
    """Free-text emotion -> (speed mult, pitch st, gain dB, matched keys)."""
    sp, pi, g, hit = 1.0, 0.0, 0.0, []
    e = (emotion or '').lower()
    for k, v in table.items():
        if k.startswith('_'):
            continue
        if re.search(r'\b' + re.escape(k) + r'\b', e):
            sp *= v.get('speed', 1.0)
            pi += v.get('pitch', 0.0)
            g += v.get('gain_db', 0.0)
            hit.append(k)
    return sp, pi, g, hit


# ------------------------------------------------------------------ one line
class Synth:
    def __init__(self, cast, cache_dir):
        self.cast = cast
        self.cache = cache_dir
        os.makedirs(cache_dir, exist_ok=True)
        self.synth_s = 0.0
        self.audio_s = 0.0
        self.hits = 0

    def raw(self, text, voice, kspeed):
        key = json.dumps([self.cast.get('model'), voice, round(kspeed, 4), text])
        h = hashlib.sha1(key.encode()).hexdigest()[:16]
        p = os.path.join(self.cache, f'{h}.wav')
        if os.path.exists(p):
            self.hits += 1
            x, sr = sf.read(p, dtype='float32')
            return x, sr
        t = time.time()
        x, sr = engines.synth(text, voice, kspeed, self.cast.get('model', 'kokoro-en-v0_19'))
        self.synth_s += time.time() - t
        self.audio_s += len(x) / sr
        sf.write(p, x, sr, subtype='FLOAT')
        return x, sr

    def voice_line(self, text, spk, emotion='', line_speed=1.0, wet=None):
        """-> dry (48k, trimmed, levelled), wet (dry through bronze FX + tail), info"""
        c = self.cast['speakers'][spk]
        es, ep, eg, hit = emotion_nudge(emotion, self.cast.get('emotions', {}))
        pitch = c.get('pitch', 0.0) + ep
        speed = c.get('speed', 1.0) * es * (line_speed or 1.0)
        kspeed = speed / (2 ** (pitch / 12))  # resampling by the pitch factor restores `speed`
        x, sr = self.raw(text, c['voice'], kspeed)
        x = dsp.trim(x, sr)
        y = dsp.to_48k_pitched(x, sr, pitch)
        L = an.lufs(y, SR)
        gain = c.get('level_lufs', -20) + c.get('gain_db', 0) + eg - L if math.isfinite(L) else 0
        dry = (y * dsp.db(gain)).astype(np.float32)
        fx = dict(c.get('fx', {}))
        if wet is not None:
            fx['wet'] = wet
        out = dsp.bronze(dry, fx, tail=fx.get('tail', 0.6))
        return dry, out, {'emotion_keys': hit, 'pitch': round(pitch, 2), 'speed': round(speed, 3),
                          'kokoro_speed': round(kspeed, 3)}


def make_sfx(name, cast, line=None):
    c = cast.get('sfx', {}).get(name, {})
    params = dict(c.get('params') or {})
    dur = c.get('dur', None)
    if line and 'hold' in line:  # e.g. torch: the pseudo-line occupies `hold` seconds
        params['hold'] = float(line['hold'])
        dur = float(line['hold'])
    x = sfxlib.make(name, params)
    n = int(max(0.4, dur if dur is not None else 1.0) * SR)
    L = an.lufs(x[:n], SR)
    g = min(c.get('level_lufs', -28) - L, c.get('peak_db', -10))  # x is peak-normalised to 0 dBFS
    return (x * dsp.db(g)).astype(np.float32), float(dur if dur is not None else len(x) / SR)


# ------------------------------------------------------------------ opt-in voice overrides
def _resolve(p, base):
    for b in (base, PKG):
        q = p if os.path.isabs(p) else os.path.join(b, p)
        if os.path.exists(q):
            return q
    raise SystemExit(f'override file not found: {p} (looked under {base} and {PKG})')


def load_take(o, i, spk_cfg, root=PKG, emotion='', emotions=None):
    """Pre-recorded line i for a speaker: o = {"takes": picks.json, "swap": {"<i>": wav}, "gate": {...},
    "gain_db": 0}. picks.json maps line index -> wav path, or -> {"pick": wav | {"file": wav}, ...}
    (optionally under a top-level "picks"/"lines" key). Paths resolve against picks.json's folder, then
    the package. -> (dry 48 kHz mono, trimmed, levelled to the speaker's level_lufs; info)."""
    pj = _resolve(o['takes'], root)
    with open(pj) as f:
        P = json.load(f)
    P = P.get('picks', P.get('lines', P)) if isinstance(P, dict) else P
    swap = (o.get('swap') or {}).get(str(i))
    ent = swap if swap else (P.get(str(i)) if isinstance(P, dict) else None)
    ent_full = ent
    if ent is None:
        raise SystemExit(f'no pre-recorded take for line {i} in {pj}')
    if isinstance(ent, dict):
        ent = ent.get('pick', ent.get('file', ent.get('path')))
        if isinstance(ent, dict):
            ent = ent.get('file', ent.get('path'))
    path = _resolve(ent, os.path.dirname(pj))
    x, sr = sf.read(path, dtype='float32', always_2d=True)
    x = x.mean(1)
    if sr != SR:
        from scipy.signal import resample_poly
        g = math.gcd(SR, sr)
        x = resample_poly(x, SR // g, sr // g).astype(np.float32)  # polyphase, anti-aliased
    floor = None
    if o.get('gate'):
        x, floor = gentle_gate(x, **o['gate'])
    # where dsp.trim will start (same rule), so times given against the raw take can be mapped
    h_ = int(0.005 * SR)
    n_ = len(x) // h_
    r_ = np.sqrt((x[:n_ * h_].reshape(n_, h_) ** 2).mean(1) + 1e-12)
    on_ = np.where(20 * np.log10(r_ / r_.max()) > o.get('trim_db', -42))[0]
    trim_start = max(0, on_[0] * h_ - int(0.012 * SR)) / SR if len(on_) else 0.0
    x = dsp.trim(x, SR, thresh_db=o.get('trim_db', -42))
    L = an.lufs(x, SR)
    eg, hit = 0.0, []
    if o.get('emotionGain'):  # keep the performance's intended level contour (angry louder than deadpan)
        _, _, eg, hit = emotion_nudge(emotion, emotions or {})
        eg *= float(o['emotionGain']) if not isinstance(o['emotionGain'], bool) else 1.0
    gain = spk_cfg.get('level_lufs', -20) + o.get('gain_db', 0) + eg - L if math.isfinite(L) else 0
    return (x * dsp.db(gain)).astype(np.float32), {
        'take': os.path.relpath(path, PKG), 'native_sr': sr, 'swapped': bool(swap), 'gate_floor_db': floor,
        'trim_start_s': round(trim_start, 4), 'pick_entry': ent_full if isinstance(ent_full, dict) else None,
        'emotion_keys': hit, 'emotion_gain_db': round(eg, 2), 'speed': 1.0, 'pitch': 0.0}


def gentle_gate(x, threshold_db=-45, range_db=10, attack=0.005, release=0.08):
    """Downward expander relative to the take's own peak short-term level: at most `range_db` of
    attenuation where the 10 ms RMS sits below threshold. Leaves speech untouched."""
    h = SR // 1000
    n = len(x) // h
    r = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1) + 1e-14)
    r = np.sqrt(np.convolve(r ** 2, np.ones(10) / 10, mode='same'))
    L = 20 * np.log10(r / r.max())
    tgt = np.where(L < threshold_db, -range_db * np.clip((threshold_db - L) / 6, 0, 1), 0.0)
    g = np.empty_like(tgt)
    prev = 0.0
    aa, ar = np.exp(-1 / (attack * 1000)), np.exp(-1 / (release * 1000))
    for k, t in enumerate(tgt):
        c = aa if t < prev else ar
        prev = c * prev + (1 - c) * t
        g[k] = prev
    gs = np.interp(np.arange(len(x)), np.arange(n) * h + h / 2, dsp.db(g))
    floor = float(np.percentile(L, 10))
    return (x * gs).astype(np.float32), round(floor, 1)


def post_bronze(dry, spk, post, i, cache):
    """Run a speaker's dry line through the bronze-synth lab (its own venv: pyworld etc.).
    post = {"design": "hybrid", "amount": 0.6, "ring": 1.0, "preset": "subtle", "extra": ["--flag", "v"],
            "lines": {"<i>": {"design":..,"amount":..}}}. design/amount may be omitted when a preset sets them."""
    import subprocess
    p = dict(post)
    p.update((post.get('lines') or {}).get(str(i), {}))
    lab = os.path.join(HERE, 'lab', 'bronze-synth')
    py = _resolve(p.get('python', os.path.join(lab, '.venv', 'bin', 'python')), PKG)
    script = _resolve(p.get('script', os.path.join(lab, 'bronze.py')), PKG)
    args = ['--vessel', p.get('vessel', spk)]
    if p.get('preset'):
        args += ['--preset', str(p['preset'])]
    if p.get('design'):
        args += ['--design', p['design']]
    if p.get('amount') is not None:
        args += ['--amount', str(p['amount'])]
    if p.get('ring') is not None:
        args += ['--ring', str(p['ring'])]
    args += [str(a) for a in p.get('extra', [])]
    # headroom (opt-in): bronze.py scales its whole output down when it peaks over 0.98 (hybrid etc.), which
    # silently turns hot lines down; send the line at a fixed 0.5 peak and undo the gain afterwards.
    hs = 1.0
    if p.get('headroom'):
        hs = 0.5 / max(float(np.abs(dry).max()), 1e-9)
        dry = (dry * hs).astype(np.float32)
    with open(script, 'rb') as f:
        code_h = hashlib.sha1(f.read()).hexdigest()[:8]
    h = hashlib.sha1(dry.tobytes() + json.dumps(args).encode() + code_h.encode()).hexdigest()[:16]
    os.makedirs(cache, exist_ok=True)
    outp = os.path.join(cache, f'{h}.wav')
    if not os.path.exists(outp):
        inp = os.path.join(cache, f'{h}.in.wav')
        sf.write(inp, dry, SR, subtype='FLOAT')
        r = subprocess.run([py, script, inp, *args, '-o', outp], capture_output=True, text=True,
                           cwd=os.path.dirname(script), env={**os.environ, 'PYTHONDONTWRITEBYTECODE': '1'})
        os.remove(inp)
        if r.returncode:
            raise SystemExit(f'bronze-synth failed on line {i}: {r.stderr[-800:]}')
    y, sr = sf.read(outp, dtype='float32')
    assert sr == SR
    y = (y / hs).astype(np.float32) if hs != 1.0 else y
    return y, {'design': p.get('design'), 'amount': p.get('amount'), 'preset': p.get('preset'),
               'extra': p.get('extra')}


# ------------------------------------------------------------------ a clip
# ------------------------------------------------------------------ mid-word cuts
def _voiced(x, hop_s=0.0025, win_s=0.045):
    """Per-frame voicing flags (normalised autocorrelation in 70-400 Hz) on a 16 kHz copy."""
    from scipy.signal import resample_poly
    y = resample_poly(np.asarray(x, dtype=np.float64), 1, 3)  # 48k -> 16k
    W, H = int(win_s * 16000), int(hop_s * 16000)
    n = max(0, (len(y) - W) // H)
    e = np.array([np.sum(y[k * H:k * H + W] ** 2) for k in range(n)])
    ok = e > e.max() * 10 ** (-35 / 10) if n else e
    v = np.zeros(n, bool)
    for k in range(n):
        if not ok[k]:
            continue
        f = y[k * H:k * H + W] - y[k * H:k * H + W].mean()
        ac = np.correlate(f, f, 'full')[W - 1:]
        if ac[0] <= 0:
            continue
        lags = np.arange(40, min(300, W - 40))
        v[k] = (ac[lags] / (ac[0] * (W - lags) / W)).max() > 0.5  # unbiased: low DING F0 has few periods
    return v, hop_s, e


def find_cut(x, word, after=False, prev=None):
    """Cut point (samples) in a 48 kHz line for a mid-word split (`word` = the whole word; cut at the
    voicing onset that follows its first consonant(s), e.g. fancy p|ot, pencil sh|arpener) or, with
    after=True, at the start of the word after `word` (an abrupt cut-off right after it)."""
    import difflib
    words = engines.asr_words(x, SR)
    nz = lambda w: re.sub('[^a-z]', '', w.lower())  # noqa: E731
    cand = [k for k, w in enumerate(words) if nz(w[0]) == nz(word)]
    if not cand and prev:  # the ASR may mis-hear the split word: take the word after `prev`
        pc = [k + 1 for k, w in enumerate(words) if nz(w[0]) == nz(prev) and k + 1 < len(words)]
        cand = pc[-1:]
    if not cand:
        sc = [difflib.SequenceMatcher(None, nz(w[0]), nz(word)).ratio() for w in words]
        cand = [int(np.argmax(sc))] if sc else []
    if not cand:
        raise SystemExit(f'find_cut: no words recognised for {word!r}')
    k = cand[-1]
    ws, we = words[k][1], words[k][2]
    if after:
        # quietest 10 ms within [next word start - 0.12, + 0.04]: the gap or closure before the next word
        h = SR // 100
        a, b = int(max(0, we - 0.12) * SR), int(min(len(x) / SR, we + 0.04) * SR)
        seg = x[a:b]
        m = len(seg) // h
        r = (seg[:m * h].reshape(m, h) ** 2).mean(1)
        cut = a + int(np.argmin(r)) * h + h // 2
        return cut, {'word': words[k][0], 'word_start': round(ws, 3), 'next_start': round(we, 3), 'mode': 'after'}
    v, hop, _ = _voiced(x)
    k0 = int(max(0, ws - 0.08) / hop)
    k1 = int(min(len(v) * hop, we + 0.08) / hop)
    cut = None
    run = 0
    for k_ in range(k0, min(k1, len(v))):
        if not v[k_]:
            run += 1
        else:
            if run >= 4:  # >= 10 ms unvoiced (the consonant) then voicing = the vowel onset
                cut = int((k_ * hop + 0.003) * SR)
                break
            run = 0
    if cut is None:
        cut = int((ws + 0.06) * SR)
    return cut, {'word': words[k][0], 'word_start': round(ws, 3), 'next_start': round(we, 3), 'mode': 'onset'}


def hard_edges(x, fade_out=True, fade_in=False, ms=3):
    x = np.asarray(x, dtype=np.float32).copy()
    n = max(1, int(ms / 1000 * SR))
    if fade_out and len(x) > n:
        x[-n:] *= np.linspace(1, 0, n)
    if fade_in and len(x) > n:
        x[:n] *= np.linspace(0, 1, n)
    return x


BABBLE = ["Pass the millet wine, would you?", "Has anyone seen the diviner tonight?",
          "The pork is excellent this year.", "My cousin says the king is in a good mood.",
          "Mind the incense, it is everywhere.", "Who invited the turtle shell people?",
          "Another cup, please, the big one.", "I heard there will be dancing later.",
          "Sit down, sit down, there is plenty.", "Is that the new cauldron? Very shiny.",
          "Careful, the steps are wet.", "Tell me again about the hunt."]


def babble(syn, dur, seed=11):
    """Feast crowd murmur: a dozen Kokoro voices chattering at once, offset, dulled and roomed so no
    single word stands out. RMS-normalised mono at SR."""
    rng = np.random.default_rng(seed)
    voices = ['af_bella', 'af_nicole', 'af_sarah', 'am_adam', 'am_michael', 'bf_emma', 'bm_george',
              'af_sky', 'am_adam', 'bf_emma', 'am_michael', 'af']
    n = int(dur * SR)
    out = np.zeros(n)
    for v, sent in zip(voices, BABBLE):
        x, sr = syn.raw(sent, v, float(rng.uniform(0.9, 1.15)))
        y = dsp.to_48k_pitched(dsp.trim(x, sr), sr, float(rng.uniform(-1.5, 1.5)))
        y /= np.sqrt(np.mean(y ** 2)) + 1e-9
        t = int(rng.uniform(0, 1.0) * SR)
        while t < n:
            k = min(len(y), n - t)
            out[t:t + k] += y[:k] * rng.uniform(0.5, 1.0)
            t += len(y) + int(rng.uniform(0.3, 2.0) * SR)
    out = dsp._lp(dsp._hp(out, 150), 2500)
    out = out + 0.8 * dsp.room(out, rt60=1.2, size=1.4, damp_hz=2500, predelay_ms=25)
    return (out / (np.sqrt(np.mean(out ** 2)) + 1e-9)).astype(np.float32)


def render_splits(specs, script, cast, syn, ovr, root, cut_lines=frozenset()):
    """Lines cut mid-word across a freeze (or cut off abruptly). Each spec renders/receives the WHOLE
    sentence once and cuts it: {"speaker", "head": i, "tail": j?, "full": text | "source": "take",
    "word": "sharpener" (split inside it at the vowel onset) | "after": "anybody" (cut before the next
    word), "cutAt": seconds (overrides the finder), "rest": "take" | "tts", "restGap": 0.2, "emotion"}.
    -> {line index: (dry piece, info)}: the head belongs to line `head`, the tail (+ rest) to `tail`."""
    out = {}
    for sp in specs:
        spk, h, t = sp['speaker'], sp['head'], sp.get('tail')
        o = ovr.get(spk) or {}
        hl = script['lines'][h]
        emo = sp.get('emotion', hl.get('emotion', ''))
        if sp.get('source') == 'take':
            full, tinfo = load_take(o, h, cast['speakers'][spk], root, emo, cast.get('emotions', {}))
        else:
            full, _, tinfo = syn.voice_line(sp['full'], spk, emo, hl.get('speed', 1.0))
        if sp.get('cutAt') == 'picks':  # the voice lab's own cut (seconds into the raw pick), mapped past our trim
            pe = tinfo.get('pick_entry') or {}
            t_ = float((pe.get('split') or {}).get('split_s'))
            cut = int((t_ - tinfo.get('trim_start_s', 0.0)) * SR)
            mine, _ = find_cut(full, sp.get('word', 'pot'), prev=sp.get('prev'))
            cinfo = {'mode': 'picks', 'splitAt': pe.get('splitAt'), 'pick_split_s': t_,
                     'our_finder_s': round(mine / SR + tinfo.get('trim_start_s', 0.0), 3)}
        elif sp.get('cutAt') is not None:
            cut, cinfo = int(float(sp['cutAt']) * SR), {'mode': 'given'}
        elif sp.get('after'):
            cut, cinfo = find_cut(full, sp['after'], after=True)
        else:
            cut, cinfo = find_cut(full, sp['word'], prev=sp.get('prev'))
        # joined: every line between head and tail is cut from the build, so the sentence plays whole -
        # the two pieces are contiguous samples of one render (no fades, no gap), still two script lines
        joined = t is not None and not sp.get('rest') and all(j in cut_lines for j in range(h + 1, t))
        head = full[:cut].astype(np.float32) if joined else hard_edges(full[:cut], fade_out=True)
        cinfo.update(cut_s=round(cut / SR, 3), full_s=round(len(full) / SR, 3),
                     head_asr=engines.asr(head, SR))
        info = {**tinfo, 'split': cinfo, 'emotion_keys': tinfo.get('emotion_keys', []),
                'speed': tinfo.get('speed', 1.0), 'pitch': tinfo.get('pitch', 0.0)}
        if joined:
            cinfo['joined'] = True
            info['joined'] = {'full': full, 'cut': cut, 'head': h, 'tail': t}
        out[h] = (head, info)
        if t is not None:
            tail = full[cut:].astype(np.float32) if joined else hard_edges(full[cut:], fade_out=False, fade_in=True)
            cinfo['tail_asr'] = engines.asr(tail, SR)
            if sp.get('rest'):
                tl = script['lines'][t]
                if sp['rest'] == 'take':
                    rest, _ = load_take(o, t, cast['speakers'][spk], root, tl.get('emotion', ''), cast.get('emotions', {}))
                else:
                    rest, _, _ = syn.voice_line(sp.get('restText') or synth_text(tl, cast), spk, tl.get('emotion', ''))
                tail = np.concatenate([tail, np.zeros(int(sp.get('restGap', 0.2) * SR), np.float32), rest])
            out[t] = (tail.astype(np.float32), dict(info, split=dict(cinfo, piece='tail')))
        print(f"  split {spk} line {h}{'/' + str(t) if t is not None else ''}: cut at {cinfo['cut_s']}s of "
              f"{cinfo['full_s']}s ({cinfo['mode']}, word {cinfo.get('word')!r}) head heard {cinfo['head_asr']!r}"
              + (f" | tail heard {cinfo.get('tail_asr')!r}" if t is not None else ''))
    return out


def load_sidecar(clip_id, root=CLIPS):
    p = os.path.join(root, clip_id, 'overrides.json')
    if os.path.exists(p):
        with open(p) as f:
            return json.load(f)
    return None


def deep_merge(a, b):
    """b over a; a None value in b deletes the key."""
    out = dict(a)
    for k, v in b.items():
        if v is None:
            out.pop(k, None)
        elif isinstance(v, dict) and isinstance(out.get(k), dict):
            out[k] = deep_merge(out[k], v)
        else:
            out[k] = v
    return out


def build(clip_id, cast, out_root=CLIPS, do_asr=True, quiet=False, variant=None, scratch=False):
    t0 = time.time()
    with open(os.path.join(SCRIPTS, f'{clip_id}.json')) as f:
        script = json.load(f)
    side = load_sidecar(clip_id)  # podcast/clips/<id>/overrides.json: the voice side's own overrides
    if side:
        script['voiceOverrides'] = deep_merge(script.get('voiceOverrides') or {}, side.get('voiceOverrides') or {})
        script['variants'] = {**(script.get('variants') or {}), **(side.get('variants') or {})}
    if scratch:  # provisional all-Kokoro track for blocking: the sidecar's "scratch" overrides on top
        if not (side and side.get('scratch')):
            raise SystemExit(f'{clip_id}: no "scratch" block in overrides.json')
        script['voiceOverrides'] = deep_merge(script.get('voiceOverrides') or {}, side['scratch'].get('voiceOverrides') or {})
    out = os.path.join(out_root, clip_id)
    cache_lines = os.path.join(out, 'lines')  # TTS + bronze caches live with the main clip
    if variant:  # named variant: same script, merged overrides, own output folder; main outputs untouched
        V = (script.get('variants') or {}).get(variant)
        if V is None:
            raise SystemExit(f'{clip_id}: no variant {variant!r} (have {sorted(script.get("variants") or {})})')
        script['voiceOverrides'] = deep_merge(script.get('voiceOverrides') or {}, V.get('voiceOverrides') or {})
        out = os.path.join(out, 'variants', variant)
    lines_dir = os.path.join(out, 'lines')
    os.makedirs(lines_dir, exist_ok=True)
    for old in os.listdir(lines_dir):
        if old.endswith('.wav'):
            os.remove(os.path.join(lines_dir, old))
    ovr = script.get('voiceOverrides') or {}  # opt-in per-speaker overrides; absent = production path
    if any(isinstance(v, dict) and v.get('cast') for v in ovr.values()):
        import copy
        cast = copy.deepcopy(cast)
        for k_, v in ovr.items():
            if isinstance(v, dict) and v.get('cast'):
                cast['speakers'][k_] = deep_merge(cast['speakers'][k_], v['cast'])
    syn = Synth(cast, os.path.join(cache_lines, '.tts-cache'))
    fps = cast.get('fps', 30)
    used = {ln.get('speaker') for ln in script['lines']}
    speakers = [s_ for s_ in cast['speakers'] if s_ in ('ding', 'yi') or s_ in used]
    script_dir = PKG
    # lines dropped from the build but kept in voice.json (zero length) so line indices never move
    cut_lines = set(ovr.get('cutLines') or []) | {i for i, l_ in enumerate(script['lines']) if l_.get('cut')}
    pieces = render_splits(ovr.get('splits') or [], script, cast, syn, ovr, script_dir, cut_lines)
    joined_wet = {}

    # render each line
    items = []
    for i, ln in enumerate(script['lines']):
        if i in cut_lines:
            continue
        if 'sfx' in ln:
            x, dur = make_sfx(ln['sfx'], cast, ln)
            items.append({'i': i, 'line': ln, 'kind': 'sfx', 'wet': x, 'dry': x, 'dur': dur})
            continue
        spk = ln['speaker']
        if spk not in cast['speakers']:
            raise SystemExit(f'{clip_id} line {i}: unknown speaker {spk!r}')
        text = synth_text(ln, cast)
        o = ovr.get(spk)
        if i in pieces:  # one piece of a line cut mid-word (or cut off): rendered whole, split by render_splits
            dry, info = pieces[i]
            wet = dry
        elif o and o.get('takes'):
            dry, info = load_take(o, i, cast['speakers'][spk], script_dir, ln.get('emotion', ''),
                                  cast.get('emotions', {}))
            wet = dry
            text = ln.get('say') or ln['text']
        else:
            dry, wet, info = syn.voice_line(text, spk, ln.get('emotion', ''), ln.get('speed', 1.0))
            if not info['emotion_keys'] and ln.get('emotion'):
                print(f'  ! line {i}: emotion {ln["emotion"]!r} not in cast.json emotions (no nudge)')
            if o and o.get('fx') is False:
                wet = dry
        jn = info.get('joined') if i in pieces else None
        if jn and o and o.get('post'):  # one bronze pass over the whole sentence, split at the same sample
            if jn['head'] == i:
                wf, pinfo = post_bronze(jn['full'], spk, o['post'], i, os.path.join(cache_lines, '.post-cache'))
                joined_wet[jn['tail']] = (wf[jn['cut']:], dict(pinfo, joined_tail=True))
                wet = wf[:jn['cut']]
            else:
                wet, pinfo = joined_wet[i]
            info['post'] = pinfo
        elif o and o.get('post'):
            wet, pinfo = post_bronze(dry, spk, o['post'], i, os.path.join(cache_lines, '.post-cache'))
            info['post'] = pinfo
        sf.write(os.path.join(lines_dir, f'{i:02d}-{spk}.wav'), wet, SR, subtype='PCM_24')
        items.append({'i': i, 'line': ln, 'kind': spk, 'wet': wet, 'dry': dry, 'dur': len(dry) / SR,
                      'synth_text': text, 'info': info})

    # layout: gap is measured from when the last sound so far ended
    t = cast.get('head', 0.8)
    last_end = t
    prev_start = None
    cut_pos = {}
    by_i = {it['i']: it for it in items}
    for k, it in enumerate(items):
        for c_ in cut_lines:  # a cut line sits, zero-length, where the build reached when its turn came
            if c_ not in cut_pos and c_ < it['i']:
                cut_pos[c_] = last_end
        gap = it['line'].get('gap', cast.get('defaultGap', 0.25))
        gap = (ovr.get('gaps') or {}).get(str(it['i']), gap)  # per-line gap override (sidecar)
        if k == 0:
            gap = max(0.0, gap)
        start = last_end + gap
        if prev_start is not None and start < prev_start + 0.15:
            start = prev_start + 0.15
        jn = (it.get('info') or {}).get('joined')
        if jn and jn['tail'] == it['i'] and jn['head'] in by_i:  # joined tail: starts on the head's last sample
            hd = by_i[jn['head']]
            it['a_samples'] = int(round(hd['start'] * SR)) + len(hd['dry'])
            start = it['a_samples'] / SR
        it['start'] = round(start, 3)
        it['end'] = round(start + it['dur'], 3)
        last_end = max(last_end, it['end'])
        prev_start = start
    for it in items:
        # side-chain the bronze ring (never the voice) under the other speakers' speech. Only meaningful
        # for designs that leave the voice untouched (bronze-synth `ring` presets): wet - dry = the ring.
        du = ((ovr.get(it['kind']) or {}).get('post') or {}).get('duckUnder') if it['kind'] != 'sfx' else None
        if not du:
            continue
        a0 = int(it['start'] * SR)
        n = len(it['wet'])
        act = np.zeros(n)
        for o_ in items:
            if o_['kind'] in ('sfx', it['kind']):
                continue
            b0 = int(o_['start'] * SR) - a0
            lo, hi = max(0, b0), min(n, b0 + len(o_['dry']))
            if hi > lo:
                act[lo:hi] = np.maximum(act[lo:hi], np.abs(o_['dry'][lo - b0:hi - b0]))
        if not act.any():
            continue
        h = SR // 1000
        m = len(act) // h
        e = act[:m * h].reshape(m, h).max(1)
        on = (e > dsp.db(-40) * max(e.max(), 1e-9)).astype(float)
        att, rel = np.exp(-1 / (du.get('attack', 0.02) * 1000)), np.exp(-1 / (du.get('release', 0.15) * 1000))
        gs, prev = np.empty(m), 0.0
        for k, t in enumerate(on):
            c = att if t > prev else rel
            prev = c * prev + (1 - c) * t
            gs[k] = prev
        gain = dsp.db(-du.get('db', 10) * np.interp(np.arange(n), np.arange(m) * h + h / 2, gs))
        ring = it['wet'].astype(np.float64).copy()
        ring[:len(it['dry'])] -= it['dry']
        w = ring * gain
        w[:len(it['dry'])] += it['dry']
        it['wet'] = w.astype(np.float32)
    od = ovr.get('overlapDuck')
    if od:
        # talk-over hand-off: when a line starts on a negative gap over the other speaker, that earlier
        # line's remainder is turned down by `db` from `delay` s after the interruption (ramped), so the
        # interrupter takes the floor. Mouth envelopes still come from the unducked dry lines.
        for k, it in enumerate(items):
            g_ = it['line'].get('gap', 0)
            if it['kind'] == 'sfx' or g_ >= 0:
                continue
            for j in range(k - 1, -1, -1):
                pj = items[j]
                if pj['kind'] in ('sfx', it['kind']) or pj['end'] <= it['start']:
                    continue
                t0 = int((it['start'] + od.get('delay', 0.2) - pj['start']) * SR)
                r = max(1, int(od.get('ramp', 0.1) * SR))
                w = pj['wet'].copy()
                if 0 <= t0 < len(w):
                    gcurve = np.ones(len(w) - t0) * dsp.db(-od.get('db', 5))
                    gcurve[:r] = np.linspace(1, dsp.db(-od.get('db', 5)), min(r, len(gcurve)))[:len(gcurve[:r])]
                    w[t0:] *= gcurve
                    pj['wet'] = w
                    pj.setdefault('ducked', []).append(it['i'])
                    print(f'  overlap duck: line {pj["i"]} ({pj["kind"]}) -{od.get("db", 5)} dB under line {it["i"]} '
                          f'from {it["start"] + od.get("delay", 0.2):.2f}s')
                break
    for c_ in cut_lines:
        cut_pos.setdefault(c_, last_end)
    extras = []  # sfx events that are not script lines (e.g. a drip after the last line): audio + env.sfx only
    for ex in ovr.get('extraSfx') or []:
        x_, d_ = make_sfx(ex['sfx'], cast)
        t_ = ex['at'] if 'at' in ex else items[ex['after']]['end'] + ex.get('offset', 0.3)
        extras.append({'kind': 'sfx', 'extra': True, 'line': {'sfx': ex['sfx']}, 'wet': x_, 'dry': x_,
                       'start': round(t_, 3), 'end': round(t_ + d_, 3), 'pan': ex.get('pan', 0.0)})
        last_end = max(last_end, t_ + d_)
    raw_dur = last_end + cast.get('tail', 1.0)
    n_frames = int(math.ceil(raw_dur * fps - 1e-6))
    duration = round(n_frames / fps, 4)
    N = int(round(duration * SR))

    # tracks
    mix = np.zeros((N, 2))
    tracks = {s: np.zeros(N) for s in speakers}
    stems = {s: np.zeros(N) for s in speakers} if ovr else {}
    pr = ovr.get('panRamp') or {}  # {"ding": [p_first_line, p_last_line]}: pan automation across a speaker's lines
    pr_span = {}
    for s_, (p0, p1) in pr.items():
        its_ = [it for it in items if it['kind'] == s_]
        if its_:
            pr_span[s_] = (its_[0]['start'], max(it['end'] for it in its_), p0, p1)
    for it in items + extras:
        a = it.get('a_samples', int(round(it['start'] * SR)))
        w = it['wet'][:max(0, N - a)]
        d = it['dry'][:max(0, N - a)]
        if it['kind'] == 'sfx':
            p = it.get('pan', cast['sfx'].get(it['line']['sfx'], {}).get('pan', 0.0))
        else:
            p = (ovr.get(it['kind']) or {}).get('pan', cast['speakers'][it['kind']].get('pan', 0.0))
            if it['kind'] in pr_span:
                t0_, t1_, p0, p1 = pr_span[it['kind']]
                tt = it['start'] + np.arange(len(w)) / SR
                p = np.interp(tt, [t0_, t1_], [p0, p1])
            tracks[it['kind']][a:a + len(d)] += d
        mix[a:a + len(w)] += dsp.pan(w, p)
        if ovr and it['kind'] != 'sfx':
            stems[it['kind']][a:a + len(w)] += w
    if ovr.get('sharedRoom'):
        # one room for everybody: a mono send from every voice stem, returned centre-ish (slightly
        # decorrelated L/R by two room sizes) so differently-recorded voices sit in one space
        r = ovr['sharedRoom']
        send = sum(stems[s] * r.get('send', {}).get(s, 1.0) for s in stems)
        kw = dict(rt60=r.get('rt60', 0.6), damp_hz=r.get('damp_hz', 4500), predelay_ms=r.get('predelay_ms', 12))
        rl = dsp.room(send, size=r.get('size', 1.0), **kw)
        rr = dsp.room(send, size=r.get('size', 1.0) * 1.07, **kw)
        g = r.get('mix', 0.12)
        mix += g * np.stack([rl, rr], 1)
        for s in stems:  # stems for review carry their own share of the room
            stems[s] = stems[s] + g * dsp.room(stems[s] * r.get('send', {}).get(s, 1.0), size=r.get('size', 1.0), **kw)
    bed = ovr.get('bed')
    bed_info = None
    if bed:  # a background bed (gallery room tone / feast murmur), set relative to the speech level
        ref = np.mean([cast['speakers'][s_].get('level_lufs', -20) for s_ in speakers])
        if bed['kind'] == 'murmur':
            b_ = babble(syn, duration + 0.5, bed.get('seed', 11))[:N]
        else:
            b_ = sfxlib.gallery_bed(duration + 0.5, bed.get('seed', 7))[:N]
        b_ = b_ * dsp.db(ref + bed.get('rel_db', -55) - an.lufs(b_, SR))
        fin = int(bed.get('fade', 1.0) * SR)
        b_[:fin] *= np.linspace(0, 1, fin)
        mix += np.stack([b_, np.roll(b_, int(0.013 * SR))], 1) if bed['kind'] == 'murmur' else b_[:, None]
        bed_info = {'kind': bed['kind'], 'rel_db': bed.get('rel_db', -55)}
    ride = ovr.get('levelRide')
    if ride:  # handheld feel: slow random level drift of the whole mix (+-db)
        rng_ = np.random.default_rng(ride.get('seed', 3))
        k_ = int(duration / ride.get('period', 2.5)) + 3
        pts = rng_.uniform(-1, 1, k_) * ride.get('db', 1.0)
        from scipy.interpolate import CubicSpline
        gdb = CubicSpline(np.linspace(0, duration + 1, k_), pts)(np.arange(N) / SR)
        mix *= dsp.db(gdb)[:, None]
    bus = cast.get('bus', {})
    if bus.get('room_tone_db') is not None:
        mix += dsp.db(bus['room_tone_db']) * np.stack([dsp.pink(N, 7), dsp.pink(N, 8)], 1)
    fade = int(0.5 * SR)
    fcurve = np.linspace(1, 0, fade) ** 2
    mix[-fade:] *= fcurve[:, None]
    for tr in tracks.values():
        tr[-fade:] *= fcurve

    # bus: compress -> loudness -> true-peak limit (iterate to land on target)
    cp = bus.get('compressor', {})
    mix, max_gr = dsp.compress(mix, **cp) if cp else (mix, 0.0)
    target = bus.get('target_lufs', -16)
    ceiling = bus.get('ceiling_dbtp', -1.2)
    pre = 0.0
    for _ in range(4):
        L = an.lufs(mix * dsp.db(pre), SR)
        pre += target - L
        y, lim_gr, lim_g = dsp.limit(mix * dsp.db(pre), ceiling)
        Ly = an.lufs(y, SR)
        if abs(Ly - target) < 0.1:
            break
        pre += target - Ly
    mix = y
    gr_db = -20 * np.log10(lim_g)
    lim_over3 = float((gr_db > 3).mean() * 100)
    lim_where = round(float(np.argmax(gr_db)) / SR, 2)
    final_L = an.lufs(mix, SR)
    tp = an.true_peak_db(mix)
    sf.write(os.path.join(out, 'audio.wav'), mix.astype(np.float32), SR, subtype='PCM_24')
    stem_info = {}
    if stems:
        os.makedirs(os.path.join(out, 'stems'), exist_ok=True)
        # one common gain for all stems (so their balance is the mix's balance): the mix's make-up gain,
        # pulled down if needed so the loudest stem peaks at -1 dBFS (stems skip the bus comp/limiter)
        pk = max(np.abs(st).max() for st in stems.values()) * dsp.db(pre)
        sg = pre + min(0.0, -1.0 - 20 * np.log10(pk + 1e-12))
        for s, st in stems.items():
            st = st * dsp.db(sg)  # mono, unpanned, pre bus compressor/limiter
            st[-fade:] *= fcurve
            sf.write(os.path.join(out, 'stems', f'{s}.wav'), st.astype(np.float32), SR, subtype='PCM_24')
            stem_info[s] = {'lufs': round(an.lufs(st, SR), 2), 'peak_db': round(20 * np.log10(np.abs(st).max() + 1e-12), 2)}

    # envelopes
    ec = cast.get('env', {})
    env = {}
    ekw = dict(attack=ec.get('attack', 0.035), release=ec.get('release', 0.1),
               gate_db=-ec.get('range_db', 30), top=ec.get('top', 0.9))
    for s in speakers:
        env[s], _ = dsp.envelope(tracks[s], fps, n_frames, **ekw)
    # sfx: each event normalised on its own (a tick must not be dwarfed by a gong), then max-combined
    env['sfx'] = [0.0] * n_frames
    for it in items + extras:
        if it['kind'] == 'sfx':
            tr = np.zeros(N)
            a = int(round(it['start'] * SR))
            w = it['wet'][:max(0, N - a)]
            tr[a:a + len(w)] = w
            tr[-fade:] *= fcurve
            e, _ = dsp.envelope(tr, fps, n_frames, **dict(ekw, gate_db=-40))
            env['sfx'] = [max(p, q) for p, q in zip(env['sfx'], e)]

    lines = []
    for it in items:
        ln = it['line']
        if it['kind'] == 'sfx':
            o = {'i': it['i'], 'sfx': ln['sfx'], 'start': it['start'], 'end': it['end']}
            if ln.get('react'):
                o['react'] = ln['react']
        else:
            o = {'i': it['i'], 'speaker': it['kind'], 'text': ln['text']}
            if ln.get('say'):
                o['say'] = ln['say']
            o.update({'emotion': ln.get('emotion', ''), 'start': it['start'], 'end': it['end'],
                      'react': ln.get('react', [])})
        lines.append(o)
    for c_ in sorted(cut_lines):  # dropped from the build; kept as zero-length entries so indices hold
        ln = script['lines'][c_]
        t_ = round(cut_pos[c_], 3)
        if 'sfx' in ln:
            o = {'i': c_, 'sfx': ln['sfx'], 'start': t_, 'end': t_, 'cut': True}
        else:
            o = {'i': c_, 'speaker': ln['speaker'], 'text': ln['text']}
            if ln.get('say'):
                o['say'] = ln['say']
            o.update({'emotion': ln.get('emotion', ''), 'start': t_, 'end': t_, 'react': ln.get('react', []), 'cut': True})
        lines.append(o)
    lines.sort(key=lambda o_: o_['i'])
    voice = {'id': script.get('id', clip_id), **({'scratch': True} if scratch else {}), 'fps': fps, 'duration': duration, 'sampleRate': SR,
             'lines': lines, 'env': env}
    with open(os.path.join(out, 'voice.json'), 'w') as f:
        f.write(dumps_compact(voice))

    # ---- report
    rep = {'id': clip_id, 'duration': duration, 'lufs': round(final_L, 2), 'true_peak_dbtp': round(tp, 2),
           'compressor_max_gr_db': round(max_gr, 2), 'limiter_max_gr_db': round(lim_gr, 2),
           'synth_seconds': round(syn.synth_s, 2), 'synth_audio_seconds': round(syn.audio_s, 2),
           'cache_hits': syn.hits, 'build_seconds': None}
    print(f'\n=== {clip_id}{" [variant " + variant + "]" if variant else ""}  "{script.get("title", "")}"  duration {duration:.2f}s '
          f'(target {script.get("targetSeconds", "?")}s)')
    for it in items:
        if it['kind'] == 'sfx':
            print(f'  {it["i"]:2d} {it["start"]:6.2f}-{it["end"]:6.2f}  [sfx {it["line"]["sfx"]}]')
        else:
            inf = it['info']
            print(f'  {it["i"]:2d} {it["start"]:6.2f}-{it["end"]:6.2f}  {it["kind"]:<4} '
                  f'{it["line"].get("emotion", ""):<14} sp{inf["speed"]:.2f} p{inf["pitch"]:+.1f}  '
                  f'{it["line"]["text"][:70]}')
            if 'post' in inf or 'take' in inf:
                print(f'  {"":17}  ' + (('bronze-synth preset ' + str(inf['post']['preset']) if inf['post'].get('preset') else f'bronze-synth {inf["post"]["design"]} {inf["post"]["amount"]}') + '  ' if 'post' in inf else '')
                      + (f'take {inf["take"]} ({inf["native_sr"]} Hz{", swapped" if inf["swapped"] else ""}'
                         + (f', gate floor {inf["gate_floor_db"]} dB' if inf.get('gate_floor_db') is not None else '') + ')'
                         if 'take' in inf else ''))
    for s, si in stem_info.items():
        print(f'  stem {s}: {si["lufs"]:.2f} LUFS, peak {si["peak_db"]:.2f} dBFS (stems/{s}.wav; common gain, '
              f'{sg - pre:+.1f} dB vs the mix make-up, pre bus comp/limiter)')
    rep['stems'] = stem_info
    if stems:
        # how much "space" each voice carries: energy 50-400 ms after each of its lines ends, re the line's
        # last 100 ms (bronze ring + shared room + whatever the take recorded). Similar = same room/distance.
        for s_ in stems:
            r_ = []
            its = [it for it in items if it['kind'] == s_]
            for it in its:
                a_, b_ = int(it['start'] * SR), int(it['end'] * SR)
                c_, d_ = int((it['end'] + 0.05) * SR), int((it['end'] + 0.4) * SR)
                if any(o_ is not it and it['end'] < o_['start'] < it['end'] + 0.4 for o_ in its):
                    continue
                e_line = np.mean(stems[s_][max(a_, b_ - int(0.1 * SR)):b_] ** 2) + 1e-14
                r_.append(10 * np.log10(np.mean(stems[s_][c_:d_] ** 2) / e_line + 1e-14))
            if r_:
                stem_info[s_]['tail_db'] = round(float(np.median(r_)), 1)
                print(f'  space {s_}: tail 50-400 ms after its lines = {stem_info[s_]["tail_db"]:+.1f} dB re the last 100 ms of the line (median of {len(r_)})')
    for s in speakers:
        its = [it for it in items if it['kind'] == s]
        if not its:
            continue
        nw = sum(len(an.words(it['line']['text'])) for it in its)
        secs = sum(it['dur'] for it in its)
        f0 = an.f0_stats(np.concatenate([it['dry'] for it in its]), SR)
        rep[s] = {'words': nw, 'seconds': round(secs, 2), 'wpm': round(60 * nw / secs, 1), 'f0': f0}
        print(f'  {s}: {nw} words in {secs:.1f}s = {60 * nw / secs:.0f} wpm; F0 median {f0["median"]} Hz '
              f'(p10 {f0["p10"]}, p90 {f0["p90"]})')
    print(f'  mix: {final_L:.2f} LUFS integrated, true peak {tp:.2f} dBTP, bus comp max GR {max_gr:.1f} dB, '
          f'limiter max GR {-lim_gr:.1f} dB at {lim_where}s, >3 dB for {lim_over3:.1f}% of the clip')
    if syn.audio_s:
        print(f'  synthesis: {syn.audio_s:.1f}s audio in {syn.synth_s:.1f}s = {syn.audio_s / syn.synth_s:.1f}x '
              f'real time ({syn.hits} cached)')
    else:
        print(f'  synthesis: all {syn.hits} lines cached')
    if do_asr:
        # WER is against the subtitle `text`, so names the ASR spells differently count as errors;
        # the dry -> wet delta isolates what the bronze FX cost. "mix" = the final mix cut at the line.
        wd, ww, wm, hyps = [], [], [], []
        print('  ASR per line (WER vs text: dry / wet / in-mix):')
        for it in items:
            if it['kind'] == 'sfx':
                continue
            ref = it['line']['text']
            a = max(0, int((it['start'] - 0.05) * SR))
            b = int((it['end'] + 0.1) * SR)
            hd, hw, hm = (engines.asr(it['dry'], SR), engines.asr(it['wet'], SR), engines.asr(mix[a:b], SR))
            wd.append(an.wer(ref, hd))
            ww.append(an.wer(ref, hw))
            wm.append(an.wer(ref, hm))
            hyps.append(hm)
            flag = '  <-- FX hurt' if ww[-1] - wd[-1] > 0.15 else ''
            print(f'    {it["i"]:2d} {wd[-1]:4.0%} {ww[-1]:4.0%} {wm[-1]:4.0%}  text: {ref}')
            print(f'    {"":14}  heard: {hm}{flag}')
            if stems:  # the speaker's own stem cut at the line: does the other voice's tail leak into the mix result?
                hs = engines.asr(stems[it['kind']][a:b], SR)
                it['wer_stem'] = an.wer(ref, hs)
                it['wer_mix'] = wm[-1]
                print(f'    {"":14}  stem : {hs}  ({it["wer_stem"]:.0%})')
        if ovr:  # per-word timings in clip time for animators (sidecar; voice.json format unchanged)
            words_out = {}
            for it in items:
                if it['kind'] == 'sfx':
                    continue
                ws_ = engines.asr_words(it['dry'], SR)
                L_ = len(it['dry']) / SR
                words_out[str(it['i'])] = [{'word': w_, 'start': round(it['start'] + t0_, 3),
                                            'end': round(it['start'] + min(t1_, L_), 3)} for w_, t0_, t1_ in ws_]
            with open(os.path.join(out, 'words.json'), 'w') as f:
                f.write('{\n' + ',\n'.join(f'  "{k}": ' + json.dumps(v, ensure_ascii=False) for k, v in words_out.items()) + '\n}\n')
            rep['words_json'] = True
        rep['wer_dry'] = round(float(np.mean(wd)), 3)
        rep['wer_wet'] = round(float(np.mean(ww)), 3)
        rep['wer_mix'] = round(float(np.mean(wm)), 3)
        rep['asr'] = ' '.join(hyps)
        print(f'  mean WER vs text: dry {rep["wer_dry"]:.1%}, wet {rep["wer_wet"]:.1%}, in mix {rep["wer_mix"]:.1%}')
        for s in stems:
            ref = ' '.join(it['line']['text'] for it in items if it['kind'] == s)
            hyp = engines.asr(stems[s], SR)
            rep.setdefault('stem_wer', {})[s] = round(an.wer(ref, hyp), 3)
            print(f'  whole stem {s}: WER {rep["stem_wer"][s]:.1%}  | {hyp}')
        if stems:
            hyp = engines.asr(mix, SR)
            ref = ' '.join(it['line']['text'] for it in items if it['kind'] != 'sfx')
            rep['full_mix_wer'] = round(an.wer(ref, hyp), 3)
            print(f'  whole mix: WER {rep["full_mix_wer"]:.1%}  | {hyp}')
    rep['build_seconds'] = round(time.time() - t0, 1)
    problems = validate(voice, script)
    rep['validation'] = problems or 'ok'
    print('  validate: ' + ('OK' if not problems else '; '.join(problems)))
    return rep


def dumps_compact(v):
    """Pretty JSON with env arrays on one line each."""
    s = json.dumps({k: v[k] for k in v if k != 'env'}, indent=2, ensure_ascii=False)
    env = ',\n'.join(f'    "{k}": ' + json.dumps(a, separators=(',', ':')) for k, a in v['env'].items())
    return s[:-2] + ',\n  "env": {\n' + env + '\n  }\n}\n'


def validate(voice, script=None):
    p = []
    for k in ('id', 'fps', 'duration', 'sampleRate', 'lines', 'env'):
        if k not in voice:
            p.append(f'missing {k}')
    if p:
        return p
    nf = round(voice['duration'] * voice['fps'])
    for s, a in voice['env'].items():
        if len(a) != nf:
            p.append(f'env.{s} has {len(a)} frames, want {nf}')
        if a and (min(a) < 0 or max(a) > 1):
            p.append(f'env.{s} out of 0..1')
        if a and (a[0] != 0 or a[-1] != 0):
            p.append(f'env.{s} not silent at the ends')
    L = voice['lines']
    for j, ln in enumerate(L):
        if ln['end'] <= ln['start'] and not (ln.get('cut') and ln['end'] == ln['start']):
            p.append(f'line {j} end <= start')
        if ln['end'] > voice['duration']:
            p.append(f'line {j} ends after duration')
        if 'speaker' in ln:
            for kk in ('i', 'text', 'emotion', 'start', 'end', 'react'):
                if kk not in ln:
                    p.append(f'line {j} missing {kk}')
        if j:
            if ln['start'] < L[j - 1]['start']:
                p.append(f'line {j} starts before line {j - 1}')
            gap = (script['lines'][j].get('gap', 0.25) if script else 0)
            if ln['start'] < L[j - 1]['end'] - 2e-3 and gap >= 0:
                p.append(f'line {j} overlaps line {j - 1} without a negative gap')
    if script and len(L) != len(script['lines']):
        p.append('line count differs from script')
    # speaking lines should have mouth movement, silence should be zero
    fps = voice['fps']
    for ln in L:
        if ln.get('cut'):
            continue
        s = ln.get('speaker') or 'sfx'
        a = voice['env'].get(s, [])
        seg = a[int(ln['start'] * fps):int(ln['end'] * fps) + 1]
        if seg and max(seg) < 0.3:
            p.append(f'line {ln["i"]} env.{s} peak only {max(seg):.2f}')
    return p


# ------------------------------------------------------------------ casting evidence
AUD_LINES = {
    'ding': "I have stood in the royal ancestral temple since before your lid was cast. "
            "Zu Geng consults me personally.",
    'yi': "Oh, please! He says that about everyone. I heard the Qiang envoy fell asleep in his soup.",
}


def audition(cast):
    out = os.path.join(PKG, 'podcast', 'review', 'auditions')
    os.makedirs(out, exist_ok=True)
    syn = Synth(cast, os.path.join(out, '.tts-cache'))
    rows = []
    for role, line in AUD_LINES.items():
        text = apply_lexicon(line, cast['lexicon'])
        for v in engines.SPEAKERS:
            x, sr = syn.raw(text, v, 1.0)
            x = dsp.trim(x, sr)
            hyp = engines.asr(x, sr)
            f0 = an.f0_stats(x, sr)
            nw = len(an.words(line))
            rows.append({'line': role, 'voice': v, 'speed': 1.0, 'pitch': 0, 'fx': 'raw', 'f0': f0,
                         'dur': round(len(x) / sr, 2), 'wpm': round(60 * nw / (len(x) / sr)),
                         'wer': round(an.wer(line, hyp), 3), 'asr': hyp})
            y = dsp.to_48k_pitched(x, sr, 0)
            y = y * dsp.db(-20 - an.lufs(y, SR))
            sf.write(os.path.join(out, f'{role}-line--{v}--raw.wav'), y, SR, subtype='PCM_24')
            w = dsp.bronze(y, cast['speakers'][role]['fx'], tail=0.5)
            sf.write(os.path.join(out, f'{role}-line--{v}--fx.wav'), w, SR, subtype='PCM_24')
            hw = engines.asr(w, SR)
            rows[-1]['wer_fx'] = round(an.wer(line, hw), 3)
            rows[-1]['asr_fx'] = hw
            print(f'{role:4} {v:12} F0 {f0["median"]:6.1f} [{f0["p10"]:.0f}-{f0["p90"]:.0f}]  '
                  f'{len(x) / sr:5.2f}s {rows[-1]["wpm"]:4d}wpm  WER raw {rows[-1]["wer"]:.2f} '
                  f'fx {rows[-1]["wer_fx"]:.2f}  {hyp}')
    # the cast as configured, through each speaker's own processing, dry and wet
    for role in cast['speakers']:
        line = AUD_LINES[role]
        c = cast['speakers'][role]
        for wet in (0.0, None):
            dry, w, info = syn.voice_line(apply_lexicon(line, cast['lexicon']), role, '', 1.0, wet=wet)
            tag = 'dry' if wet == 0.0 else 'fx'
            sig = dry if tag == 'dry' else w
            sf.write(os.path.join(out, f'CAST-{role}--{c["voice"]}--{tag}.wav'), sig, SR, subtype='PCM_24')
            hyp = engines.asr(sig, SR)
            f0 = an.f0_stats(dry, SR)
            nw = len(an.words(line))
            rows.append({'line': role, 'voice': c['voice'], 'speed': info['speed'], 'pitch': info['pitch'],
                         'fx': tag, 'f0': f0, 'dur': round(len(dry) / SR, 2),
                         'wpm': round(60 * nw / (len(dry) / SR)), 'wer': round(an.wer(line, hyp), 3), 'asr': hyp})
            print(f'CAST {role:4} {c["voice"]:12} {tag:3} sp{info["speed"]:.2f} p{info["pitch"]:+.1f} '
                  f'F0 {f0["median"]:6.1f}  {rows[-1]["wpm"]}wpm WER {rows[-1]["wer"]:.2f}  {hyp}')
    # sfx previews
    for name in sfxlib.SFX:
        x, _ = make_sfx(name, cast)
        sf.write(os.path.join(out, f'sfx-{name}.wav'), x, SR, subtype='PCM_24')
    with open(os.path.join(out, 'auditions.json'), 'w') as f:
        json.dump({'lines': AUD_LINES, 'rows': rows}, f, indent=1)
    print(f'-> {out}')


def names(cast):
    """Speak each lexicon entry in a carrier sentence, raw spelling vs respelling, with the cast voices."""
    syn = Synth(cast, os.path.join(PKG, 'podcast', 'review', 'auditions', '.tts-cache'))
    for k, v in cast['lexicon'].items():
        if k.startswith('_'):
            continue
        res = []
        for spk in cast['speakers']:
            for label, word in (('raw', k), ('lex', v)):
                dry, _, _ = syn.voice_line(f'Today, {word} said no.', spk)
                res.append(f'{spk}/{label}: {engines.asr(dry, SR)!r}')
        print(f'{k:10} -> {v:14} | ' + ' | '.join(res))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('cmd', choices=['build', 'validate', 'audition', 'names'])
    ap.add_argument('ids', nargs='*')
    ap.add_argument('--all', action='store_true')
    ap.add_argument('--out', default=CLIPS)
    ap.add_argument('--no-asr', action='store_true')
    ap.add_argument('--cast', default=None)
    ap.add_argument('--variant', action='append', default=[],
                    help='build a named variant from the script\'s "variants" block into <clip>/variants/<name>/ (repeatable)')
    ap.add_argument('--m4a', default=None,
                    help='also export the mix as AAC 192k; "{id}" and "{variant}" are substituted')
    ap.add_argument('--scratch', action='store_true',
                    help='build the provisional all-Kokoro scratch track (sidecar "scratch" block) into the main clip folder')
    ap.add_argument('--include-mixed', action='store_true',
                    help='with --all, also build scripts that carry voiceOverrides (mixed-voice clips)')
    a = ap.parse_args()
    cast = load_cast(a.cast)
    if a.cmd == 'audition':
        return audition(cast)
    if a.cmd == 'names':
        return names(cast)
    ids = a.ids
    if a.all:
        ids = []
        for f in sorted(os.listdir(SCRIPTS)):
            if not f.endswith('.json'):
                continue
            with open(os.path.join(SCRIPTS, f)) as fh:
                mixed = 'voiceOverrides' in json.load(fh) or load_sidecar(f[:-5]) is not None
            if mixed and not a.include_mixed:
                print(f'  (--all skips {f[:-5]}: mixed-voice clip with voiceOverrides; use --include-mixed)')
                continue
            ids.append(f[:-5])
    if not ids:
        ap.error('give clip ids or --all')
    if a.cmd == 'validate':
        bad = 0
        for i in ids:
            with open(os.path.join(a.out, i, 'voice.json')) as f:
                v = json.load(f)
            with open(os.path.join(SCRIPTS, f'{i}.json')) as f:
                s = json.load(f)
            p = validate(v, s)
            print(i, 'OK' if not p else p)
            bad += bool(p)
        sys.exit(1 if bad else 0)
    reps = []
    for i in ids:
        for var in (a.variant or [None]):
            r = build(i, cast, a.out, not a.no_asr, variant=var, scratch=a.scratch)
            reps.append(r)
            if a.m4a:
                src = os.path.join(a.out, i, *(['variants', var] if var else []), 'audio.wav')
                dst = a.m4a.replace('{id}', i).replace('{variant}', var or 'main')
                dst = dst if os.path.isabs(dst) else os.path.join(PKG, dst)
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                import subprocess
                subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', src, '-c:a', 'aac',
                                '-b:a', '192k', '-movflags', '+faststart', dst], check=True)
                r['m4a'] = os.path.relpath(dst, PKG)
                print(f'  -> {r["m4a"]}')
    if len(reps) > 1:
        print('\n=== summary')
        for r in reps:
            print(f'  {r["id"]:18} {r["duration"]:6.2f}s  {r["lufs"]:6.2f} LUFS  TP {r["true_peak_dbtp"]:6.2f}  '
                  f'WER in mix {r.get("wer_mix", "-")}  {r["validation"] if r["validation"] != "ok" else "valid"}')
    if any(r['validation'] != 'ok' for r in reps):
        sys.exit(1)


if __name__ == '__main__':
    main()
