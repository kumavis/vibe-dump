"""Voice the episode with Kokoro v0.19 (sherpa-onnx, offline, CPU).

    tools/voice.sh            voice every beat of src/data/script.json
                              (then tools/music.py scores it, if present;
                              --no-music skips that)
    tools/voice.sh --asr      ...and transcribe each line back with Parakeet,
                              flagging lines the voice garbled (word error rate)
    tools/voice.sh --lab      voice auditions for the character lab (?lab):
                              public/lab/<voice>.mp3 + public/lab/voices.json

Writes
    public/voice.mp3          the voice track (every line, no music)
    tools/.cache/voice.wav    the same mix, uncompressed, for the score's mixer
                              (tools/music.py); mix.wav is a hard link to it
    src/data/timed.json       when every scene and beat starts and ends, who
                              speaks each beat, plus a per-frame loudness
                              string for each beat (mouths). "audio" names the
                              file the player plays: voice.mp3 here, until
                              tools/music.py mixes public/soundtrack.mp3 and
                              rewrites it. ("voice" always names voice.mp3.)

PACING (script.json; src/timeline.js estimate() mirrors this exactly):
    scene.lead   seconds of picture before the scene's first line   (0.8)
    scene.tail   seconds after the scene's last line and its hold   (0.6)
    beat.gap     seconds of silence before this line; replaces the default
                 gap between lines (same speaker 0.2, speaker change 0.3).
                 On a scene's first line it is added to the lead.
    beat.hold    seconds after this line's speech before the next gap
After the last scene, TAIL (2.5 s) more before the film ends.

PAUSE MARKS inside a line (in "line" and "say" alike, the same marks in both):
    " | "   a short pause, PAUSE_SHORT = 0.5 s of silence
    " || "  a long pause,  PAUSE_LONG  = 1.0 s
Each clause between marks is voiced on its own and the clauses are joined
with that silence, so a dense line is delivered a piece at a time. The beat's
"speech" runs from its first word to its last, pauses included; timed.json
also gives each clause's span within it ("segs", seconds from the beat's
start), which the captions page on. Captions never show the marks.

BREATHING ROOM: a dee_vo beat that introduces one of the film's concepts
(the first time any of a script.concepts entry's "keys" is spoken) or names
two or more technical terms (concept keys plus TECH below) gets BREATHE
(0.4 s) added to its hold, unless its hold is already BREATHE_MIN (0.6 s) or
more. timed.json marks such beats "breathe": 0.4.

Speakers: any cast id with a "voice"; "narrator" (cast.narrator, legacy) and
"dee_vo", Dee's voice-over (cast.dee_vo; anything it leaves out comes from
cast.dee, except its speed, which falls back to VO_SPEED = 0.85).

EXTERNAL VOICES (ElevenLabs). A cast entry may say
    "provider": "elevenlabs", "voice_id": "<id>",
    optional "model" (eleven_multilingual_v2), "speed" (0.9),
    "stability" (0.5), "similarity" (0.75), "style" (0.0)
(dee_vo inherits all of these from dee). tts.py never calls ElevenLabs. For
such a speaker each clause is looked up as
    tools/.cache/ext/<voice_id>/<key>.mp3   (or .wav)
    key = sha1 of [model, voice_settings, clause text] (see ext_key())
decoded, resampled to 24 kHz and then used exactly like a Kokoro clip
(trimmed, levelled, joined with the pause silences). Every clip that is
missing is listed in tools/.cache/ext/needed.json:
    [{key, file, voice_id, model, settings, text, previous_text, next_text}]
(settings is ElevenLabs' voice_settings object as is; previous/next_text are
the beat's neighbouring clauses, for request stitching). A missing clip is
voiced by the speaker's Kokoro "voice" instead, with a loud warning; with
--strict tts.py stops (exit 2) after writing needed.json. The workflow:
    1. tools/voice.sh --no-music        writes needed.json (Kokoro stand-ins)
    2. for each entry, call the ElevenLabs text_to_speech tool with its
       voice_id, model, settings (voice_settings), text, previous_text and
       next_text; save the mp3 at its "file" (relative to tools/.cache/ext)
    3. tools/voice.sh --strict          voices the film with the real clips
needed.json is rewritten on every run (an empty list when nothing is missing).
Only the clause text, model and settings pick a clip, so editing one clause
re-asks for that clause alone.

BEAT TAKES (ElevenLabs, whole lines). An ElevenLabs speaker can instead be
voiced from whole-beat takes, one generation per beat, its pause marks sent
as audio tags (" | " -> [pause], " || " -> [long pause]) and any mood tags
([slowly], [quietly], ...) placed before the words they colour. The takes are
listed in a manifest (--takes PATH, else $ELEVEN_TAKES, else
tools/voice/eleven/manifest.json, committed beside its takes: they cost real
credits, so they live in the package, never in tools/.cache; design/VOICE.md):
    {"takes": [{scene, beat, who, text, text_sha1, prompt, mp3, json,
                voice_id, model, ok, ...}]}
mp3/json are relative to the manifest; json holds ElevenLabs' "words"
alignment ([{text, type, start, end}], tags included as words). A beat uses a
take when one in its scene has the same speaker (dee and dee_vo are told
apart), voice_id and model, the sha1 of the beat's spoken text, and a prompt
that reduces (tags out, pause tags back to marks) to the same clauses; the
same beat index is preferred, so reordering beats keeps their takes. Otherwise
(no take, a stale one, ok: false, a missing file, or an alignment that does
not fit) the beat falls back to clause-level clips and then to Kokoro, with a
loud warning listing every such beat. The take is used AS GENERATED (no
time-stretch, no speed change); tts.py only edits its silences:
    1. decode (44.1 kHz mono mp3) and resample to 24 kHz
    2. trim the take's own lead-in and tail to CUT_PAD (30 ms)
    3. at each [pause] / [long pause] tag, find the quietest 20 ms window
       between the previous word's end and the next word's start (when the
       aligner left under 0.25 s there, the voice held the pause inside the
       word, so the second half of that word is searched too), grow it into
       the model's own pause (10 ms windows CUT_SIL_DB, -40 dB, under the
       take's loudest, ignoring blips up to 30 ms) and cut that out, keeping
       CUT_PAD of it on each side
    4. fade every cut over 8 ms and re-join the clauses with exactly the
       script's silence (PAUSE_SHORT, PAUSE_LONG), as a Kokoro line is
so a take's pacing matches what src/timeline.js estimates between clauses,
and the clause "segs" in timed.json are these cut points.
LOUDNESS: every take is brought to the integrated loudness (BS.1770, gated)
the Kokoro guests speak at in this same run (EXT_TARGET_LUFS when there are
none), then held under the same -1.5 dBFS peak. The cuts and levels are
written to tools/.cache/ext/beats.json.

Kokoro clips are cached by (voice, speed, text) in tools/.cache, so
re-voicing after an edit only synthesises what changed. A beat's spoken text
is its "say" if present, else its caption "line".

    --script PATH   voice another script.json (outputs still go to the usual
                    places); for testing.
    --takes PATH    the ElevenLabs beat-take manifest (see BEAT TAKES).
"""
import hashlib
import json
import os
import re
import subprocess
import sys

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.dirname(HERE)
SCRIPT = os.path.join(PKG, 'src', 'data', 'script.json')
TIMED = os.path.join(PKG, 'src', 'data', 'timed.json')
MP3 = os.path.join(PKG, 'public', 'voice.mp3')
SOUNDTRACK = os.path.join(PKG, 'public', 'soundtrack.mp3')  # tools/music.py's mix
CACHE = os.path.join(HERE, '.cache')
KOKORO = os.path.expanduser(os.environ.get('KOKORO_DIR', '~/.paseo/models/local-speech/kokoro-en-v0_19'))
PARAKEET = os.path.expanduser(os.environ.get('PARAKEET_DIR', '~/.paseo/models/local-speech/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8'))

FPS = 30
SR = 24000  # Kokoro's rate; the mp3 keeps it
GAP_SAME, GAP_SWAP = 0.2, 0.3  # default silence between lines (a beat's "gap" overrides)
VO_SPEED = 0.85  # dee_vo's speed when cast.dee_vo gives none
PAUSE_SHORT, PAUSE_LONG = 0.5, 1.0  # " | " and " || " inside a line (tuned up from 0.45 and 0.9: see PACING.md)
BREATHE, BREATHE_MIN = 0.4, 0.6  # extra hold after a dense dee_vo beat, unless its hold is already BREATHE_MIN
# technical terms that are not themselves a concept's keys (src/timeline.js TECH: keep identical)
TECH = ['kernel', 'linux', 'process', 'hardware', 'system call', 'log', 'log file', 'daemon',
        'background program', 'fork', 'filesystem', 'd message', 'ess-trace', 'sue-doo', 'kill', 'signal']
EXT = os.path.join(CACHE, 'ext')
EXT_DEFAULTS = {'model': 'eleven_multilingual_v2', 'speed': 0.9, 'stability': 0.5, 'similarity': 0.75, 'style': 0.0}
TAKES = os.environ.get('ELEVEN_TAKES') or os.path.join(HERE, 'voice', 'eleven', 'manifest.json')  # committed takes (design/VOICE.md)
CUT_PAD, CUT_FADE, CUT_WIN = 0.03, 0.008, 0.02  # kept either side of a cut, fade at every cut, quietest-window size
CUT_SIL_DB, CUT_BLIP, EDGE_DB = -40, 0.03, -45  # a pause's quiet (under the take's loudest 10 ms), blips ignored in it, take edges
CUT_HELD = 0.25  # under this much aligner gap at a pause tag, the pause is inside the held word
EXT_TARGET_LUFS = -20.0  # beat takes' loudness when there are no Kokoro guests to match
SCENE_LEAD, SCENE_TAIL, TAIL = 0.8, 0.6, 2.5
TARGET_RMS = 10 ** (-20 / 20)
PEAK = 10 ** (-1.5 / 20)

SPEAKERS = ['af', 'af_bella', 'af_nicole', 'af_sarah', 'af_sky', 'am_adam', 'am_michael',
            'bf_emma', 'bf_isabella', 'bm_george', 'bm_lewis']

_tts = None


def tts():
    global _tts
    if _tts is None:
        import sherpa_onnx
        for f in ('model.onnx', 'voices.bin', 'tokens.txt', 'espeak-ng-data'):
            if not os.path.exists(os.path.join(KOKORO, f)):
                sys.exit(f'Kokoro model incomplete: missing {os.path.join(KOKORO, f)} (set KOKORO_DIR)')
        cfg = sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
            kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(
                model=os.path.join(KOKORO, 'model.onnx'), voices=os.path.join(KOKORO, 'voices.bin'),
                tokens=os.path.join(KOKORO, 'tokens.txt'), data_dir=os.path.join(KOKORO, 'espeak-ng-data')),
            num_threads=max(2, (os.cpu_count() or 4) // 2)))
        _tts = sherpa_onnx.OfflineTts(cfg)
    return _tts


def trim(x, thresh_db=-45, pad=0.02):
    h = int(0.005 * SR)
    n = len(x) // h
    if n < 3:
        return x
    r = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1) + 1e-12)
    on = np.where(20 * np.log10(r / r.max()) > thresh_db)[0]
    if not len(on):
        return x
    return x[max(0, on[0] * h - int(pad * SR)):min(len(x), (on[-1] + 1) * h + int(pad * SR))]


def level(x):
    """Speech-weighted loudness: RMS over the louder half of 20 ms windows."""
    h = int(0.02 * SR)
    n = max(1, len(x) // h)
    r = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1) + 1e-12)
    loud = np.sort(r)[n // 2:]
    g = TARGET_RMS / max(1e-6, float(np.sqrt((loud ** 2).mean())))
    y = x * g
    pk = np.abs(y).max()
    if pk > PEAK:
        y *= PEAK / pk
    return y.astype(np.float32)


def voice(text, v, speed):
    key = hashlib.sha1(json.dumps([text, v, speed, 'v1']).encode()).hexdigest()[:16]
    path = os.path.join(CACHE, f'{key}.wav')
    if os.path.exists(path):
        x, _ = sf.read(path, dtype='float32')
        return x, False
    sid = SPEAKERS.index(v)
    a = tts().generate(text, sid=sid, speed=float(speed))
    x = np.asarray(a.samples, dtype=np.float32)
    if a.sample_rate != SR:
        raise SystemExit(f'unexpected sample rate {a.sample_rate}')
    if not x.size:
        raise SystemExit(f'Kokoro produced no audio for {text!r}')
    x = level(trim(x))
    os.makedirs(CACHE, exist_ok=True)
    sf.write(path, x, SR)
    return x, True


def clauses(text):
    """A line's clauses and the pause after each: [(clause, seconds), ...]
    (the last one's pause is 0). Marks: " | " short, " || " long."""
    parts = re.split(r'\s*(\|\|?)\s*', text.strip())
    out = []
    for i in range(0, len(parts), 2):
        c = parts[i].strip()
        mark = parts[i + 1] if i + 1 < len(parts) else ''
        p = PAUSE_LONG if mark == '||' else PAUSE_SHORT if mark == '|' else 0.0
        if c:
            out.append((c, p))
        elif out and p:  # an empty clause: its pause adds to the one before (never at the start)
            out[-1] = (out[-1][0], max(out[-1][1], p))
    if out:
        out[-1] = (out[-1][0], 0.0)
    return out


def unmarked(text):
    """The line as captions show it: marks out, single spaces."""
    return ' '.join(c for c, _ in clauses(text))


def ext_settings(c):
    """ElevenLabs voice_settings for a cast entry (its defaults filled in)."""
    g = lambda k: float(c[k]) if c.get(k) is not None else EXT_DEFAULTS[k]
    return {'stability': g('stability'), 'similarity_boost': g('similarity'), 'style': g('style'), 'speed': g('speed')}


def ext_key(model, settings, text):
    return hashlib.sha1(json.dumps([model, settings, text], sort_keys=True, separators=(',', ':')).encode()).hexdigest()


def decode(path):
    """Any audio file -> 24 kHz mono float32 (ffmpeg)."""
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                       check=True, capture_output=True)
    return np.frombuffer(r.stdout, dtype=np.float32).copy()


def ext_clip(c, text):
    """(samples or None, needed-entry): the cached ElevenLabs clip for this
    clause, or what to ask for when it is missing."""
    model = c.get('model') or EXT_DEFAULTS['model']
    settings = ext_settings(c)
    key = ext_key(model, settings, text)
    vid = c['voice_id']
    for ext in ('mp3', 'wav'):
        f = os.path.join(EXT, vid, f'{key}.{ext}')
        if os.path.exists(f):
            x = decode(f)
            if not x.size:
                raise SystemExit(f'empty ElevenLabs clip {f}')
            return level(trim(x)), None
    return None, {'key': key, 'file': f'{vid}/{key}.mp3', 'voice_id': vid, 'model': model, 'settings': settings, 'text': text}


# ---------------------------------------------------------------- beat takes
_takes = None


def takes(path):
    """{scene id: [manifest entry, ...]} (mp3/json made absolute); {} without a manifest."""
    global _takes
    if _takes is None:
        _takes = {}
        if os.path.exists(path):
            base = os.path.dirname(os.path.abspath(path))
            for e in json.load(open(path)).get('takes', []):
                e = dict(e, mp3=os.path.join(base, e['mp3']), json=os.path.join(base, e['json']))
                _takes.setdefault(e['scene'], []).append(e)
    return _takes


def prompt_text(prompt):
    """A take's prompt as script text: pause tags back to marks, other tags out."""
    p = prompt.replace('[long pause]', ' || ').replace('[pause]', ' | ')
    return re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', ' ', p)).strip()


def find_take(path, c, scene, bi, who, text):
    """(manifest entry, None), or (None, why there is none) when the speaker
    has beat takes but not a usable one for this beat."""
    model = c.get('model') or EXT_DEFAULTS['model']
    mine = [e for e in takes(path).get(scene, []) if e.get('who') == who
            and e.get('voice_id') == c['voice_id'] and e.get('model', model) == model]
    sha = hashlib.sha1(text.encode()).hexdigest()
    good = [e for e in mine if e.get('text_sha1') == sha and clauses(prompt_text(e['prompt'])) == clauses(text)]
    if not good:
        return None, ('stale take (the line changed since it was voiced)' if any(e['beat'] == bi for e in mine) else 'no take')
    e = min(good, key=lambda e: e['beat'] != bi)
    if not e.get('ok', True):
        return None, 'take marked ok: false'
    if not (os.path.exists(e['mp3']) and os.path.exists(e['json'])):
        return None, f'take file missing ({os.path.basename(e["mp3"])})'
    return e, None


class TakeError(Exception):
    pass


def take_items(words):
    """ElevenLabs alignment -> [(kind, text, start, end)]: 'word', or 'tag'
    (lower-case, brackets off; a tag split over several words is joined)."""
    ws = [w for w in words if w.get('type', 'word') == 'word' and w.get('text', '').strip()]
    out, i = [], 0
    while i < len(ws):
        t = ws[i]['text'].strip()
        if t.startswith('['):
            j = i
            while not ws[j]['text'].strip().endswith(']') and j + 1 < len(ws):
                j += 1
            tag = ' '.join(w['text'].strip() for w in ws[i:j + 1]).strip('[]').strip().lower()
            out.append(('tag', tag, float(ws[i]['start']), float(ws[j]['end'])))
            i = j + 1
        else:
            out.append(('word', t, float(ws[i]['start']), float(ws[i]['end'])))
            i += 1
    return out


def quiet_run(q, h, lo, hi, blip):
    """The run of quiet 10 ms windows (q true) around window h, within
    [lo, hi], bridging loud blips of up to `blip` windows: (first, last)."""
    def walk(i, d):
        while True:
            j = i + d
            k = 0
            while lo <= j <= hi and not q[j] and k < blip:
                j += d
                k += 1
            if lo <= j <= hi and q[j]:
                i = j
            else:
                return i
    if not q[h]:
        return None
    return walk(h, -1), walk(h, 1)


def take_audio(e, text):
    """A beat take re-paced to the script: its clauses as generated, the
    model's own pauses cut out at the pause tags and replaced with exactly
    PAUSE_SHORT / PAUSE_LONG. Returns (samples, segs, info); TakeError when
    the take cannot be cut to the line."""
    x = decode(e['mp3'])
    if not x.size:
        raise TakeError('empty audio')
    items = take_items(json.load(open(e['json'])).get('words') or [])
    cl = clauses(text)
    marks = [k for k, it in enumerate(items) if it[0] == 'tag' and it[1] in ('pause', 'long pause')]
    if len(marks) != len(cl) - 1:
        raise TakeError(f'{len(marks)} pause tags in the alignment for {len(cl) - 1} pause marks')
    hop = int(0.01 * SR)
    n = len(x) // hop
    e10 = 10 * np.log10((x[:n * hop].astype(np.float64).reshape(n, hop) ** 2).mean(1) + 1e-12)
    peak = float(e10.max())
    loud = np.where(e10 > peak + EDGE_DB)[0]
    pad = int(CUT_PAD * SR)
    start = max(0, int(loud[0]) * hop - pad)
    end = min(len(x), (int(loud[-1]) + 1) * hop + pad)
    q = e10 < peak + CUT_SIL_DB
    cs = np.concatenate([[0.0], np.cumsum(x.astype(np.float64) ** 2)])
    win, step = int(CUT_WIN * SR), int(0.005 * SR)
    bounds, cuts = [start], []
    for k in marks:
        prev = next((it for it in reversed(items[:k]) if it[0] == 'word'), None)
        nxt = next((it for it in items[k + 1:] if it[0] == 'word'), None)
        if prev is None or nxt is None:
            raise TakeError(f'[{items[k][1]}] has no word on one side')
        a, b = prev[3], nxt[2]
        held = b - a < CUT_HELD
        if held:
            a = min(a, (prev[2] + prev[3]) / 2)
        ia = max(bounds[-1], int(a * SR))
        ib = min(end, max(int(b * SR), ia + win + step))
        pos = np.arange(ia, max(ia + 1, ib - win + 1), step)
        en = (cs[np.minimum(pos + win, len(x))] - cs[pos]) / win
        m = int(pos[int(np.argmin(en))]) + win // 2
        depth = 10 * np.log10(float(en.min()) + 1e-12) - peak
        run = quiet_run(q, min(n - 1, m // hop), max(0, int(prev[2] * SR) // hop),
                        min(n - 1, int(nxt[3] * SR) // hop), int(round(CUT_BLIP / 0.01)))
        if run and (run[1] + 1 - run[0]) * hop > 2 * pad:
            s0, s1 = run[0] * hop + pad, (run[1] + 1) * hop - pad
        else:
            s0 = s1 = m
        bounds += [s0, s1]
        cuts.append({'tag': items[k][1], 'at': round(m / SR, 3), 'aligner_gap': round(nxt[2] - prev[3], 3),
                     'held': held, 'depth_db': round(depth, 1), 'model_pause': round((s1 - s0 + 2 * pad) / SR, 3) if s1 > s0 else 0.0,
                     'stripped': round((s1 - s0) / SR, 3)})
    bounds.append(end)
    f = int(CUT_FADE * SR)
    ramp = (0.5 - 0.5 * np.cos(np.linspace(0, np.pi, f))).astype(np.float32)
    parts, segs, nn = [], [], 0
    for j, (ct, pause) in enumerate(cl):
        y = x[bounds[2 * j]:bounds[2 * j + 1]].copy()
        if len(y) < 4 * f:
            raise TakeError(f'clause {j + 1} ({ct!r}) cut to {len(y) / SR * 1000:.0f} ms')
        y[:f] *= ramp
        y[-f:] *= ramp[::-1]
        segs.append([round(nn / SR, 4), round((nn + len(y)) / SR, 4)])
        parts.append(y)
        nn += len(y)
        if pause:
            parts.append(np.zeros(int(round(pause * SR)), dtype=np.float32))
            nn += len(parts[-1])
    y = np.concatenate(parts).astype(np.float32)
    info = {'take': os.path.basename(e['mp3']), 'raw': round(len(x) / SR, 3), 'trimmed': round((end - start) / SR, 3),
            'out': round(len(y) / SR, 3), 'cuts': cuts}
    return y, segs, info


def k_weight(x, fs):
    """ITU-R BS.1770 K-weighting (shelf + high-pass), for any rate (tools/music.py's)."""
    from scipy import signal
    G, Q, fc = 3.999843853973347, 0.7071752369554196, 1681.974450955533
    A = 10 ** (G / 40)
    w = 2 * np.pi * fc / fs
    al = np.sin(w) / (2 * Q)
    c = np.cos(w)
    sA = np.sqrt(A)
    b = [A * ((A + 1) + (A - 1) * c + 2 * sA * al), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - 2 * sA * al)]
    a = [(A + 1) - (A - 1) * c + 2 * sA * al, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - 2 * sA * al]
    y = signal.lfilter(np.array(b) / a[0], np.array(a) / a[0], x)
    Q2, f2 = 0.5003270373238773, 38.13547087602444
    w = 2 * np.pi * f2 / fs
    al = np.sin(w) / (2 * Q2)
    c = np.cos(w)
    b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]
    a = [1 + al, -2 * c, 1 - al]
    return signal.lfilter(np.array(b) / a[0], np.array(a) / a[0], y)


def lufs(x, fs=SR):
    """Integrated loudness of mono x (BS.1770-4 gating), LUFS."""
    y = k_weight(np.asarray(x, dtype=np.float64), fs)
    blk, hop = int(0.4 * fs), int(0.1 * fs)
    if len(y) < blk:
        y = np.pad(y, (0, blk - len(y)))
    nb = (len(y) - blk) // hop + 1
    cs = np.concatenate([[0.0], np.cumsum(y ** 2)])
    idx = np.arange(nb) * hop
    ms = (cs[idx + blk] - cs[idx]) / blk
    l = -0.691 + 10 * np.log10(ms + 1e-20)
    g = ms[l > -70]
    if not len(g):
        return -100.0
    rel = -0.691 + 10 * np.log10(g.mean()) - 10
    return float(-0.691 + 10 * np.log10(ms[(l > -70) & (l > rel)].mean()))


def norm(s):
    return ' ' + re.sub(r'\s+', ' ', unmarked(s).lower().replace('\u2019', "'")) + ' '


def term_rx(k):
    return re.compile(r"(?<![a-z0-9-])" + re.escape(k) + r"(?:'s|s)?(?![a-z0-9-])")


def terms_in(text, keys):
    """The technical terms spoken in text: longest first, each stretch of
    text counted once (src/timeline.js termsIn() does the same)."""
    t = norm(text)
    found = set()
    for k in sorted(keys, key=lambda k: (-len(k), k)):
        rx = term_rx(k)
        if rx.search(t):
            found.add(k)
            t = rx.sub(lambda m: ' ' * len(m.group(0)), t)
    return found


def breathing(script):
    """{(scene index, beat index): BREATHE} for the dee_vo beats that need it."""
    concept_keys = [k.lower() for c in script.get('concepts', []) for k in c.get('keys', [])]
    tech = set(concept_keys) | set(TECH)
    seen = set()
    out = {}
    for i, sc in enumerate(script['scenes']):
        for j, b in enumerate(sc['beats']):
            text = b.get('say') or b['line']
            got = terms_in(text, tech)
            new = {k for k in got if k in concept_keys and k not in seen}
            seen |= got
            if b['who'] == 'dee_vo' and (new or len(got) >= 2) and num(b.get('hold'), 0) < BREATHE_MIN:
                out[(i, j)] = BREATHE
    return out


def envelope(x):
    """One digit per frame: how loud the line is in that frame, 0-9."""
    h = SR // FPS
    n = int(np.ceil(len(x) / h))
    pad = np.zeros(n * h, dtype=np.float32)
    pad[:len(x)] = x
    r = np.sqrt((pad.reshape(n, h) ** 2).mean(1))
    ref = np.percentile(r, 90) + 1e-9
    d = np.clip(np.round(9 * np.sqrt(np.clip(r / ref, 0, 1))), 0, 9).astype(int)
    return ''.join(str(v) for v in d)


_asr = None


def transcribe(x):
    global _asr
    import sherpa_onnx
    if _asr is None:
        d = PARAKEET
        _asr = sherpa_onnx.OfflineRecognizer.from_transducer(
            encoder=os.path.join(d, 'encoder.int8.onnx'), decoder=os.path.join(d, 'decoder.int8.onnx'),
            joiner=os.path.join(d, 'joiner.int8.onnx'), tokens=os.path.join(d, 'tokens.txt'),
            model_type='nemo_transducer', num_threads=4)
    # 24k -> 16k
    from fractions import Fraction
    idx = np.arange(0, len(x), SR / 16000)
    y = np.interp(idx, np.arange(len(x)), x).astype(np.float32)
    pad = np.zeros(4000, dtype=np.float32)
    s = _asr.create_stream()
    s.accept_waveform(16000, np.concatenate([pad, y, pad]))
    _asr.decode_stream(s)
    return s.result.text.strip()


def words(s):
    s = s.lower().replace('’', "'")
    s = re.sub(r"[^a-z0-9' ]+", ' ', s.replace('-', ' '))
    return [w.strip("'") for w in s.split() if w.strip("'")]


def wer(ref, hyp):
    r, h = words(ref), words(hyp)
    if not r:
        return 0.0
    d = list(range(len(h) + 1))
    for i in range(1, len(r) + 1):
        prev, d[0] = d[0], i
        for j in range(1, len(h) + 1):
            cur = min(d[j] + 1, d[j - 1] + 1, prev + (r[i - 1] != h[j - 1]))
            prev, d[j] = d[j], cur
    return d[len(h)] / len(r)


LAB_LINE = "Let's go knock. I don't guess. I ask the kernel, and the kernel shows me."
LAB_VOICES = ['af_sarah', 'bf_emma', 'af_nicole', 'af_bella', 'af_sky', 'bf_isabella']


def lab():
    out = os.path.join(PKG, 'public', 'lab')
    os.makedirs(out, exist_ok=True)
    meta = {}
    for v in LAB_VOICES:
        x, _ = voice(LAB_LINE, v, 1.0)
        wav = os.path.join(CACHE, f'lab-{v}.wav')
        sf.write(wav, x, SR)
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', wav, '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '64k', os.path.join(out, f'{v}.mp3')], check=True)
        meta[v] = {'fps': FPS, 'env': envelope(x), 'dur': round(len(x) / SR, 3), 'line': LAB_LINE}
    with open(os.path.join(out, 'voices.json'), 'w') as f:
        json.dump(meta, f, separators=(',', ':'))
    print(f'{len(meta)} auditions -> public/lab/')


def num(v, default):
    """A pacing field: its value, or the default when absent (or null)."""
    return default if v is None else float(v)


def layout_gap(prev, b):
    """Silence before beat b: its own "gap", else the default between lines
    (none before a scene's first line, which follows the scene's lead)."""
    g = b.get('gap')
    if prev is None:
        return num(g, 0)
    if g is not None:
        return float(g)
    return GAP_SAME if prev == b['who'] else GAP_SWAP


def pacing(chunks, total):
    """Silences in the voice track: (before the first word, after the last,
    every gap between lines)."""
    iv = sorted((s, s + len(x) / SR) for s, x in chunks)
    gaps = []
    end = iv[0][1] if iv else 0
    for s, e in iv[1:]:
        if s > end:
            gaps.append(s - end)
        end = max(end, e)
    return (iv[0][0] if iv else total), total - end, gaps


# VOICE FX. A cast entry may say "fx": "<name>" (dee_vo inherits dee's). The
# beat's voice (take or stand-in) goes through that chain after it is cut and
# re-paced and before it is levelled, so loudness matching, mouths and --asr
# all see the treated voice. Every chain keeps the length to the sample, so
# timings and segs are unchanged. Chains run at 44.1 kHz (the rates and
# sample-hold counts were auditioned there) and come back to SR.
#   crunch-y  the owner's pick (Dec 2026, "Y"): 4-bit IMA ADPCM at 11 kHz as
#             the base, with 2-bit log grit and a 3-bit sample-held grind
#             layered on top; everything cut steeply above ~5 kHz, so it
#             crunches without the high ringing; a gate keeps pauses silent.
def _lp(f):
    return ','.join([f'lowpass=f={f}:poles=2'] * 3)


FX = {
    'crunch-y': {
        'pre': 'highpass=f=90,agate=threshold=0.02:ratio=4:attack=2:release=120',
        'codec': ('adpcm_ima_wav', 11025),
        'base': f'aresample=44100:filter_type=kaiser,{_lp(5200)},'
                'equalizer=f=2600:t=q:w=1.2:g=3,equalizer=f=3800:t=q:w=1:g=2',
        'mix': (0.5, [
            (f'aresample=11025,acrusher=bits=2:mode=log:mix=1:aa=1,aresample=44100:filter_type=kaiser,{_lp(5000)}', 0.45),
            (f'acrusher=bits=3:mode=lin:samples=8:mix=1:aa=0,{_lp(4500)}', 0.7),
        ]),
    },
}


def apply_fx(x, name):
    """Run mono float32 x (at SR) through the named FX chain; same length."""
    if name not in FX:
        sys.exit(f'unknown voice fx {name!r} (one of {sorted(FX)})')
    fx = FX[name]
    raw = ['-f', 'f32le', '-ar', str(SR), '-ac', '1']
    codec, rate = fx['codec']
    enc = subprocess.run(['ffmpeg', '-v', 'error', *raw, '-i', 'pipe:0',
                          '-af', f'aresample=44100:filter_type=kaiser,{fx["pre"]}',
                          '-ar', str(rate), '-c:a', codec, '-f', 'wav', 'pipe:1'],
                         input=np.asarray(x, dtype=np.float32).tobytes(), capture_output=True, check=True).stdout
    bv, layers = fx['mix']
    n = len(layers)
    fc = f'[0]{fx["base"]},asplit={n + 1}[b]' + ''.join(f'[s{i}]' for i in range(n)) + f';[b]volume={bv}[B]'
    mix = '[B]'
    for i, (f, v) in enumerate(layers):
        fc += f';[s{i}]{f},volume={v}[L{i}]'
        mix += f'[L{i}]'
    fc += f';{mix}amix=inputs={n + 1}:normalize=0,aresample={SR}:filter_type=kaiser'
    out = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'wav', '-i', 'pipe:0', '-filter_complex', fc,
                          '-f', 'f32le', '-ac', '1', 'pipe:1'], input=enc, capture_output=True, check=True).stdout
    y = np.frombuffer(out, dtype=np.float32)
    if len(y) >= len(x):
        return y[:len(x)].copy()
    return np.concatenate([y, np.zeros(len(x) - len(y), dtype=np.float32)])


def main():
    if '--lab' in sys.argv:
        return lab()
    asr = '--asr' in sys.argv
    strict = '--strict' in sys.argv
    src = sys.argv[sys.argv.index('--script') + 1] if '--script' in sys.argv else SCRIPT
    takes_path = sys.argv[sys.argv.index('--takes') + 1] if '--takes' in sys.argv else TAKES
    script = json.load(open(src))
    cast = script.get('cast', {})
    narrator = script.get('narrator') or cast.get('narrator') or {'voice': 'bm_george', 'speed': 1.0}

    def who(w):
        if w == 'narrator':
            c = dict(narrator)
        elif w == 'dee_vo':
            # Dee's voice-over: her own voice (and provider), a touch slower and closer
            vo, dee = cast.get('dee_vo') or {}, cast.get('dee') or {}
            c = {**dee, **vo}
            c['speed'] = vo.get('speed', VO_SPEED)
        else:
            c = dict(cast.get(w) or {})
        if c.get('provider') not in (None, 'kokoro', 'elevenlabs'):
            sys.exit(f'speaker {w!r}: unknown provider {c["provider"]!r}')
        if c.get('provider') == 'elevenlabs' and not c.get('voice_id'):
            sys.exit(f'speaker {w!r}: provider elevenlabs needs a "voice_id"')
        if c.get('voice') not in SPEAKERS:
            sys.exit(f'no Kokoro voice for speaker {w!r} (cast entry needs "voice": one of {SPEAKERS}; '
                     'an ElevenLabs speaker needs one too, as its stand-in)')
        c.setdefault('speed', 1.0)
        return c

    needed = []
    stand_ins = []
    take_log = {}  # label -> how its beat take was cut and levelled
    no_take = []  # beats of a beat-take speaker voiced without one

    def line_audio(text, c, label, ref):
        """A beat's voice: its ElevenLabs beat take, re-paced (see BEAT
        TAKES), else its clauses, each voiced (or looked up) on its own,
        joined with the pause silences. ref = (scene id, beat index, who).
        Returns (samples, segs, newly made, kind): kind 'take', 'ext' (clause
        clips, some maybe Kokoro stand-ins) or 'kokoro'."""
        if c.get('provider') == 'elevenlabs':
            e, why = find_take(takes_path, c, *ref, text)
            if e is not None:
                try:
                    y, segs, info = take_audio(e, text)
                    take_log[label] = {'who': ref[2], **info}
                    return y, segs, 0, 'take'
                except TakeError as err:
                    why = f'take {os.path.basename(e["mp3"])} unusable: {err}'
            if any(e.get('voice_id') == c['voice_id'] for es in takes(takes_path).values() for e in es):
                no_take.append(f'{label} ({ref[2]}): {why}: {unmarked(text)[:60]!r}')
        cl = clauses(text)
        parts, segs, made, n = [], [], 0, 0  # n: samples so far
        for k, (ct, pause) in enumerate(cl):
            x = None
            if c.get('provider') == 'elevenlabs':
                x, need = ext_clip(c, ct)
                if x is None:
                    need['previous_text'] = ' '.join(t for t, _ in cl[:k])
                    need['next_text'] = ' '.join(t for t, _ in cl[k + 1:])
                    if need['key'] not in {n['key'] for n in needed}:
                        needed.append(need)
                    stand_ins.append(f'{label}: {ct!r}')
            if x is None:
                x, new = voice(ct, c['voice'], c['speed'])
                made += new
            segs.append([round(n / SR, 4), round((n + len(x)) / SR, 4)])
            parts.append(x)
            n += len(x)
            if pause:
                parts.append(np.zeros(int(round(pause * SR)), dtype=np.float32))
                n += len(parts[-1])
        return np.concatenate(parts), segs, made, 'ext' if c.get('provider') == 'elevenlabs' else 'kokoro'

    breathe = breathing(script)
    t = 0.0
    chunks = []  # (start_seconds, samples)
    kinds = []  # per chunk: (kind, label), kind as line_audio() gives it
    scenes = []
    made = 0
    report = []
    for si, sc in enumerate(script['scenes']):
        st0 = t
        t += num(sc.get('lead'), SCENE_LEAD)
        prev = None
        beats = []
        for bi, b in enumerate(sc['beats']):
            t += layout_gap(prev, b)
            text = b.get('say') or b['line']
            c = who(b['who'])
            x, segs, new, kind = line_audio(text, c, f'{sc["id"]}@{bi}', (sc['id'], bi, b['who']))
            if c.get('fx'):
                x = apply_fx(x, c['fx'])
            made += new
            d = len(x) / SR
            chunks.append((t, x))
            kinds.append((kind, f'{sc["id"]}@{bi}'))
            bt = {'who': b['who'], 't0': round(t, 4), 'speech': round(d, 4), 'env': envelope(x)}
            if len(segs) > 1:
                bt['segs'] = segs
            extra = breathe.get((si, bi), 0.0)
            if extra:
                bt['breathe'] = extra
            t += d + num(b.get('hold'), 0) + extra
            bt['t1'] = round(t, 4)
            beats.append(bt)
            prev = b['who']
            if asr:
                hyp = transcribe(x)
                e = wer(unmarked(text), hyp)
                report.append((e, sc['id'], len(beats) - 1, unmarked(text), hyp))
        t += num(sc.get('tail'), SCENE_TAIL)
        scenes.append({'id': sc['id'], 't0': round(st0, 4), 't1': round(t, 4), 'beats': beats})
    total = t + TAIL

    os.makedirs(EXT, exist_ok=True)
    with open(os.path.join(EXT, 'needed.json'), 'w') as f:
        json.dump(needed, f, indent=1)
        f.write('\n')
    if needed:
        bar = '!' * 72
        print(f'{bar}\n!! ElevenLabs: {len(needed)} clip(s) missing; listed in '
              f'{os.path.relpath(os.path.join(EXT, "needed.json"), PKG)}', file=sys.stderr)
        if strict:
            print(f'!! --strict: stopping. Fill the clips, then run again.\n{bar}', file=sys.stderr)
            sys.exit(2)
        print(f'!! {len(stand_ins)} clause(s) voiced by the KOKORO STAND-IN instead:', file=sys.stderr)
        for s_ in stand_ins[:12]:
            print(f'!!   {s_}', file=sys.stderr)
        if len(stand_ins) > 12:
            print(f'!!   ... and {len(stand_ins) - 12} more', file=sys.stderr)
        print(bar, file=sys.stderr)

    # Beat takes to the loudness the Kokoro guests speak at (integrated, gated)
    guests = [x for (_, x), (k, _) in zip(chunks, kinds) if k == 'kokoro']
    target = lufs(np.concatenate(guests)) if guests else EXT_TARGET_LUFS
    for (_, x), (k, label) in zip(chunks, kinds):
        if k != 'take':
            continue
        l0 = lufs(x)
        g = 10 ** ((target - l0) / 20)
        pk = float(np.abs(x).max()) * g
        if pk > PEAK:
            g *= PEAK / pk
        x *= np.float32(g)
        take_log[label].update(lufs_in=round(l0, 2), gain_db=round(20 * np.log10(g), 2), lufs=round(lufs(x), 2),
                               peak_dbfs=round(20 * np.log10(float(np.abs(x).max()) + 1e-12), 2))
    if take_log:
        tk = [x for (_, x), (k, _) in zip(chunks, kinds) if k == 'take']
        report_ = {'manifest': os.path.abspath(takes_path), 'guests_lufs': round(target, 2) if guests else None,
                   'target_lufs': round(target, 2), 'takes_lufs': round(lufs(np.concatenate(tk)), 2),
                   'pause_short': PAUSE_SHORT, 'pause_long': PAUSE_LONG, 'without_take': no_take, 'beats': take_log}
        with open(os.path.join(EXT, 'beats.json'), 'w') as f:
            json.dump(report_, f, indent=1)
            f.write('\n')
        held = sum(c_['held'] for v in take_log.values() for c_ in v['cuts'])
        shallow = [f'{lb}@{c_["at"]:.2f}s' for lb, v in take_log.items() for c_ in v['cuts'] if c_['stripped'] == 0]
        print(f'beat takes: {len(take_log)} beats from ElevenLabs takes, '
              f'{sum(len(v["cuts"]) for v in take_log.values())} pauses re-cut ({held} held inside a word), '
              f'{sum(v["raw"] for v in take_log.values()):.1f} s as generated -> {sum(v["out"] for v in take_log.values()):.1f} s re-paced; '
              f'level {report_["takes_lufs"]:.1f} LUFS (Kokoro guests {target:.1f})')
        if shallow:
            print(f'beat takes: no quiet found to strip at {len(shallow)} pause(s), cut in place: {", ".join(shallow)}', file=sys.stderr)
    if no_take:
        bar = '!' * 72
        print(f'{bar}\n!! ElevenLabs beat takes: {len(no_take)} beat(s) WITHOUT a usable take '
              f'(clause clips, else the KOKORO STAND-IN):', file=sys.stderr)
        for s_ in no_take:
            print(f'!!   {s_}', file=sys.stderr)
        print(bar, file=sys.stderr)

    mix = np.zeros(int(np.ceil(total * SR)) + SR, dtype=np.float32)
    for start, x in chunks:
        i = int(round(start * SR))
        mix[i:i + len(x)] += x
    mix = mix[:int(np.ceil(total * SR))]
    os.makedirs(os.path.dirname(MP3), exist_ok=True)
    os.makedirs(CACHE, exist_ok=True)
    # The raw voice mix, kept for tools/music.py. Rewritten (and re-encoded)
    # only when it changed, so its mtime says when the voicing last changed.
    wav = os.path.join(CACHE, 'voice.wav')
    pcm = np.round(np.clip(mix, -1, 1) * 32767).astype(np.int16)
    digest = hashlib.sha1(pcm.tobytes()).hexdigest()
    stamp = os.path.join(CACHE, 'voice.sha1')
    same = os.path.exists(wav) and os.path.exists(MP3) and os.path.exists(stamp) and open(stamp).read().strip() == digest
    if not same:
        sf.write(wav, pcm, SR, subtype='PCM_16')
        with open(stamp, 'w') as f:
            f.write(digest + '\n')
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', wav, '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '64k', MP3], check=True)
    legacy = os.path.join(CACHE, 'mix.wav')  # the old name, for anything still reading it
    if os.path.lexists(legacy):
        os.remove(legacy)
    try:
        os.link(wav, legacy)
    except OSError:
        pass

    # Which file the player plays: a soundtrack mixed over exactly this voice
    # track (newer than voice.wav) stays; otherwise the bare voice until
    # tools/music.py remixes and rewrites "audio".
    fresh = os.path.exists(SOUNDTRACK) and os.path.getmtime(SOUNDTRACK) >= os.path.getmtime(wav)
    audio = 'soundtrack.mp3' if fresh else 'voice.mp3'
    timed = {'fps': FPS, 'total': round(total, 4), 'audio': audio, 'voice': 'voice.mp3', 'scenes': scenes}
    with open(TIMED, 'w') as f:
        json.dump(timed, f, separators=(',', ':'))
        f.write('\n')
    words_n = sum(len(words(unmarked(b.get('say') or b['line']))) for sc in script['scenes'] for b in sc['beats'])
    print(f'{len(chunks)} lines ({made} newly voiced), {words_n} words, {total:.1f} s -> '
          f'{os.path.relpath(MP3, PKG)}{"" if not same else " (unchanged)"}, {os.path.relpath(TIMED, PKG)} (audio: {audio})')
    first, last, gaps = pacing(chunks, total)
    talk = sum(len(x) / SR for _, x in chunks)
    print(f'pacing: {60 * words_n / max(1e-6, total):.0f} wpm overall, {words_n / max(1e-6, talk):.2f} words/s speaking; '
          f'first word at {first:.1f} s, {last:.1f} s after the last; '
          f'{sum(g >= 2 for g in gaps)} gaps >= 2 s, {sum(g >= 4 for g in gaps)} >= 4 s, longest {max(gaps, default=0):.1f} s')
    if asr:
        report.sort(reverse=True)
        bad = [r for r in report if r[0] > 0.2]
        print(f'ASR: {len(bad)} of {len(report)} lines over 20% word error')
        for e, sid, i, ref, hyp in bad:
            print(f'  {e:.0%} {sid}@{i}\n     said: {ref}\n    heard: {hyp}')


if __name__ == '__main__':
    main()
