"""Score and mix the episode: an original noir-jazz score, synthesised offline.

    tools/.venv/bin/python -I tools/music.py            render, mix, report
    tools/.venv/bin/python -I tools/music.py --stems    ...and keep every stem as a WAV in tools/.cache/stems/
    tools/.venv/bin/python -I tools/music.py --quiet    no report
    ... --timed T --voice V --out DIR                    score another cut into DIR (timed.json untouched)
(tools/voice.sh runs it after tts.py unless --no-music.)

Reads
    src/data/script.json   scene.music (the cue sheet), beat.sting, script.music
    src/data/timed.json    when every scene and line starts, how long each line speaks
    tools/.cache/mix.wav   the raw voice mix tts.py wrote (24 kHz mono)
Writes
    public/music.mp3       the score alone, ducked, at the level it sits in the mix
    public/soundtrack.mp3  score + voice, -16 LUFS integrated, true peak under -1 dBTP
    src/data/timed.json    only its "audio" key, set to "soundtrack.mp3"

Nothing here is sampled or downloaded: every sound is synthesised from numpy
oscillators and filtered noise, and every random choice comes from a seeded
hash, so the same script and timing give byte-identical output.

THE BAND
    upright bass   additive pluck: harmonics shaped by the plucking point, each
                   decaying faster than the last, a 30 ms pitch drop on the
                   attack, a finger thump, then a body-resonance EQ
    brushes        a swish of band-passed noise swept round each half bar, soft
                   taps on 2 and 4, a feathered bass drum
    ride / hat     ~70 inharmonic partials plus a stick ping and a noise wash;
                   foot hi-hat chick on 2 and 4
    Rhodes         1:1 FM with a decaying index (bright attack, round body), a
                   tine ping, rootless 9th voicings, stereo suitcase tremolo
    vibraphone     bar partials 1 : 3.98 : 9.9, mallet click, motor tremolo;
                   carries the theme
    strings/organ  detuned additive saws (strings, for rubato) or drawbars
                   (organ, for drones); the kernel scenes get them
    piano          inharmonic struck strings, only for stings
    room           stereo convolution with a three-band decaying-noise impulse;
                   tape saturation (tanh) and a gentle top-end roll-off

THE THEME ("Thirty-One", D minor, 8 bars of 4/4) is THEME below: a minor-sixth
lift off the tonic that sinks back by step, answered over iv and an altered V,
and a cadence onto a minor-major chord. Cues re-voice it by key, mode, feel
and intensity: the whole tune, the call bars only, slowed to rubato, or two
bars of motif over a drone.

THE CUE SHEET is scene.music; a scene without one takes DEFAULT_CUES by id
(or a guess from its district and light). carry: true continues the previous
scene's groove (same bar grid), changing only key and intensity. A new cue
starts on the scene's first frame with a downbeat; the cue before it hands
over with a two-beat brush fill (or a cymbal swell out of a rubato) and fades
under the new one. beat.sting puts a hit on the start of a line or the end of
its speech ("stop" also silences the band until the next line, which it then
fades back in under). The opening cue, when the first word is three bars or
more away, creeps in: two bars of pad and a harbour bell before the band and
the theme. If the script carries no music fields at all, DEFAULT_STINGS stand
in, so the score can be developed against an unscored cut.

THE MIX ducks the bed about 12 dB under every speech span (80 ms attack with
lookahead, 400 ms release), the theme a further 8 dB, stings 9 dB, and lets
the music swell back in the gaps. The score is set so that, under speech, it
sits 20 dB below the voice (K-weighted); then the whole is brought to -16 LUFS
and peak-limited (4x oversampled) under -1.5 dBTP before the mp3.
"""
import hashlib
import json
import math
import os
import re
import subprocess
import sys

import numpy as np
import soundfile as sf
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.dirname(HERE)
SCRIPT = os.path.join(PKG, 'src', 'data', 'script.json')
TIMED = os.path.join(PKG, 'src', 'data', 'timed.json')
CACHE = os.path.join(HERE, '.cache')
VOICE_WAV = os.path.join(CACHE, 'voice.wav')   # tts.py's raw voice mix (mix.wav: its old name)
OUT_MUSIC = os.path.join(PKG, 'public', 'music.mp3')
OUT_MIX = os.path.join(PKG, 'public', 'soundtrack.mp3')

SR = 44100
VSR = 24000
TARGET_LUFS = -16.0
CEILING_DBTP = -2.3          # limiter ceiling; the mp3 is then trimmed to -16 LUFS, staying under -1 dBTP
BED_BELOW_VOICE = 20.0       # dB, music under speech vs the voice, K-weighted
DUCK = {'bed': -12.0, 'lead': -20.0, 'sting': -9.0}
DUCK_ATTACK, DUCK_RELEASE, DUCK_LOOK = 0.08, 0.40, 0.12
XFADE = 1.6                  # an outgoing cue fades over this long past its scene's end

FEELS = ('brushed swing', 'slow blues', 'rubato', 'drone', 'walking', 'stop-time', 'none')
GROOVES = ('brushed swing', 'slow blues', 'walking', 'stop-time')
STING_KINDS = ('clue', 'reveal', 'button', 'dread', 'lift', 'stop')
KERNEL_DISTRICTS = {
    'the_cliff', 'syscall_concourse', 'vfs_plaza', 'filesystem_row', 'page_cache', 'allotments',
    'scheduler_theatre', 'clock_tower', 'kernel_guild_hall', 'task_hall', 'signal_post', 'tty_switch',
    'ipc_tubes', 'socket_exchange', 'protocol_house', 'netfilter_customs', 'qdisc_platforms',
    'block_yard', 'storage_docks', 'swap_barge', 'interrupt_exchange', 'device_registry',
    'module_quay', 'nic_pier', 'boot_lighthouse'}

# The pilot's cue sheet, used for any scene whose script entry has no "music".
DEFAULT_CUES = {
    'cold_open': dict(cue='Thirty-One (main title)', mood='rain on a night city, alone', tempo=92,
                      key='D minor', feel='brushed swing', intensity=0.6),
    'failed_save': dict(cue='No Space Left', mood='grey morning, small trouble', tempo=84,
                        key='G minor', feel='brushed swing', intensity=0.4),
    'books': dict(cue='Office Blinds', mood='ledgers, smoke, thinking', tempo=60,
                  key='C minor', feel='slow blues', intensity=0.45),
    'janitor': dict(cue="Rota's Yard", mood='a working street, footsteps', tempo=112,
                    key='F minor', feel='walking', intensity=0.5),
    'not_its_name': dict(cue='The Inode Yard', mood='below the cliff, lamplight, machinery', tempo=0,
                         key='D minor', feel='drone', intensity=0.35),
    'newsstand': dict(cue='Pigeonholes', mood='papers warm off the press, a lead', tempo=100,
                      key='G minor', feel='walking', intensity=0.5),
    'hangup': dict(cue='The Telegram', mood='a knock, a parlour, a plan', tempo=96,
                   key='D minor', feel='stop-time', intensity=0.5),
    'house_down': dict(cue='The House Comes Down', mood='release, sun breaking', tempo=0,
                       key='D major', feel='rubato', intensity=0.6),
    'tag': dict(cue='Thirty-One (end title)', mood='dusk, rain again, case closed', tempo=88,
                key='D minor', feel='brushed swing', intensity=0.55),
}
# Stand-in stings, (scene id, beat index) -> (kind, at); only used when the
# script has no scene.music and no beat.sting anywhere.
DEFAULT_STINGS = {
    ('cold_open', -1): ('clue', 'end'),
    ('books', 6): ('clue', 'end'),
    ('books', 8): ('dread', 'end'),
    ('janitor', 3): ('clue', 'end'),
    ('not_its_name', -1): ('dread', 'end'),
    ('newsstand', 2): ('reveal', 'start'),
    ('newsstand', 5): ('clue', 'end'),
    ('hangup', 1): ('dread', 'end'),
    ('hangup', 7): ('button', 'end'),
    ('house_down', 0): ('lift', 'end'),
    ('tag', 2): ('button', 'end'),
}

# ---------------------------------------------------------------- the theme
# (start beat, length in beats, semitones above the tonic), 8 bars of 4/4 in
# a minor key, written over MINOR_FORM. Eighths on the half beat are swung.
THEME = [
    (0.5, 0.5, 0), (1, 2, 8), (3, 0.5, 7), (3.5, 0.5, 5),        # i     lift a sixth, sink
    (4, 3, 7), (7, 0.5, 3), (7.5, 0.5, 2),                        # i
    (8, 1.5, 3), (9.5, 0.5, 5), (10, 1, 8), (11, 1, 7),           # iv    climb
    (12, 1.5, 8), (13.5, 0.5, 7), (14, 2, -1),                    # V7b9  leading note
    (16.5, 0.5, 0), (17, 2, 8), (19, 0.5, 7), (19.5, 0.5, 5),     # i     again
    (20, 3, 7), (23, 0.5, 5), (23.5, 0.5, 3),                     # bVI   the maj7 rings
    (24, 1.5, 5), (25.5, 0.5, 2), (26, 1, 3), (27, 1, -1),        # ii-V  b13 to the leading note
    (28, 4, 0),                                                   # i(maj7) home
]
MAJOR_MAP = {3: 4, 8: 9, 10: 11}   # the theme in a major key

# chord qualities: rootless voicings, semitones above the chord root
QUAL = {
    'm9': (3, 7, 10, 14), 'mM9': (3, 7, 11, 14), 'maj9': (4, 7, 11, 14), 'm7b5': (3, 6, 10, 12),
    '7b9': (4, 7, 10, 13), '13': (4, 9, 10, 14), '9': (4, 7, 10, 14), 'maj7#11': (4, 6, 11, 14),
    'sus': (5, 7, 10, 14),
}
# forms: (start beat, root above the tonic, quality); with the melody map,
# form bar -> theme bar, for the whole tune and for the call bars only
MINOR_FORM = dict(beats=32, chords=[(0, 0, 'm9'), (8, 5, 'm9'), (12, 7, '7b9'), (16, 0, 'm9'),
                                    (20, 8, 'maj9'), (24, 2, 'm7b5'), (26, 7, '7b9'), (28, 0, 'mM9')],
                  full={i: i for i in range(8)}, call={0: 0, 1: 1, 4: 4, 5: 5})
MAJOR_FORM = dict(beats=32, chords=[(0, 0, 'maj9'), (8, 5, 'maj9'), (12, 7, '13'), (16, 0, 'maj9'),
                                    (20, 9, 'm9'), (24, 2, 'm9'), (26, 7, '13'), (28, 0, 'maj9')],
                  full={i: i for i in range(8)}, call={0: 0, 1: 1, 4: 4, 5: 5})
BLUES_FORM = dict(beats=48, chords=[(0, 0, 'm9'), (16, 5, 'm9'), (24, 0, 'm9'), (32, 8, '9'),
                                    (36, 7, '7b9'), (40, 0, 'm9'), (44, 7, '7b9')],
                  full={0: 0, 1: 1, 6: 4, 7: 5}, call={0: 0, 1: 1})
DRONE_FORM = dict(beats=16, chords=[(0, 0, 'm9'), (8, 1, 'maj7#11'), (12, 0, 'mM9')],
                  full={0: 0, 1: 1}, call={0: 0, 1: 1})

PC = {'c': 0, 'd': 2, 'e': 4, 'f': 5, 'g': 7, 'a': 9, 'b': 11}


def parse_key(s):
    m = re.match(r'\s*([A-Ga-g])\s*([#b♯♭]?)\s*(.*)$', s or '')
    if not m:
        return 2, 'minor'
    pc = PC[m.group(1).lower()] + {'#': 1, '♯': 1, 'b': -1, '♭': -1}.get(m.group(2), 0)
    rest = m.group(3).lower()
    mode = 'major' if ('maj' in rest or rest in ('', 'ionian', 'lydian', 'mixolydian')) and 'min' not in rest else 'minor'
    if m.group(1).islower() and not rest:
        mode = 'minor'
    return pc % 12, mode


# ---------------------------------------------------------------- utilities
def seed_of(*k):
    return int.from_bytes(hashlib.sha1(repr(k).encode()).digest()[:8], 'little')


def rng(*k):
    return np.random.default_rng(seed_of(*k))


def mtof(m):
    return 440.0 * 2.0 ** ((m - 69) / 12.0)


def tvec(n):
    return np.arange(n) / SR


def ramp_in(y, sec):
    n = min(len(y), max(1, int(sec * SR)))
    y[:n] *= np.sin(np.linspace(0, np.pi / 2, n)) ** 2
    return y


def ramp_out(y, sec):
    n = min(len(y), max(1, int(sec * SR)))
    y[-n:] *= np.cos(np.linspace(0, np.pi / 2, n)) ** 2
    return y


def bp(x, lo, hi, order=2):
    return signal.sosfilt(signal.butter(order, [lo, hi], 'bandpass', fs=SR, output='sos'), x)


def lp(x, fc, order=2):
    return signal.sosfilt(signal.butter(order, fc, 'lowpass', fs=SR, output='sos'), x, axis=-1)


def hp(x, fc, order=2):
    return signal.sosfilt(signal.butter(order, fc, 'highpass', fs=SR, output='sos'), x, axis=-1)


def peaking(fc, gain_db, q):
    a = 10 ** (gain_db / 40)
    w = 2 * np.pi * fc / SR
    al = np.sin(w) / (2 * q)
    b = [1 + al * a, -2 * np.cos(w), 1 - al * a]
    d = [1 + al / a, -2 * np.cos(w), 1 - al / a]
    return np.array(b) / d[0], np.array(d) / d[0]


def pan_gains(p):
    a = (p + 1) * np.pi / 4
    return np.cos(a), np.sin(a)


class Stem:
    """A stereo buffer that starts at time `t0` seconds."""

    def __init__(self, t0, dur):
        self.t0 = t0
        self.x = np.zeros((2, int(math.ceil(dur * SR)) + 1), np.float32)

    def add(self, sig, t, pan=0.0, gain=1.0):
        i = int(round((t - self.t0) * SR))
        if sig.ndim == 1:
            gl, gr = pan_gains(pan)
            sig = np.stack([sig * gl, sig * gr])
        n = sig.shape[1]
        a, b = max(0, i), min(self.x.shape[1], i + n)
        if b <= a:
            return
        self.x[:, a:b] += (sig[:, a - i:b - i] * gain).astype(np.float32)


# ---------------------------------------------------------------- instruments
def bass_note(m, dur, vel, key):
    f = mtof(m)
    tail = 0.14
    n = int((dur + tail) * SR)
    t = tvec(n)
    r = rng('bass', key)
    drop = (0.25 + 0.25 * vel) * np.exp(-t / 0.03)            # semitones, the pluck's pitch drop
    ph = 2 * np.pi * np.cumsum(f * 2 ** (drop / 12)) / SR
    pos = 0.18 + 0.05 * r.random()                            # plucking point along the string
    y = np.zeros(n)
    for k in range(1, 18):
        if f * k > 3200:
            break
        a = (abs(np.sin(np.pi * k * pos)) + 0.05) / k ** (1.15 - 0.35 * vel)
        dec = 0.9 + 0.32 * k ** 1.5
        y += a * np.sin(k * ph) * np.exp(-t * dec)
    th = lp(r.normal(size=n), 400) * np.exp(-t / 0.012) * 0.6   # finger thump
    y = (y + th) * (0.35 + 0.65 * vel)
    ramp_in(y, 0.003)
    nd = min(n, int(dur * SR))                               # finger damps it after `dur`
    y[nd:] *= np.exp(-(t[nd:] - t[nd]) / 0.035)
    return ramp_out(y, 0.01)


def piano_note(m, dur, vel, key):
    f = mtof(m)
    n = int((dur + 0.5) * SR)
    t = tvec(n)
    r = rng('piano', key)
    B = 0.00012 * (f / 100) ** 0.5
    tau = 2.8 * (261.6 / f) ** 0.5
    y = np.zeros(n)
    for k in range(1, 24):
        fk = k * f * math.sqrt(1 + B * k * k)
        if fk > 9000:
            break
        a = 1 / k ** (1.7 - 0.8 * vel)
        tk = tau / (1 + 0.18 * k)
        d = 0.65 * np.exp(-t / tk) + 0.35 * np.exp(-t / (3.5 * tk))
        y += a * d * (np.sin(2 * np.pi * fk * t + r.uniform(0, 6.3)) +
                      0.8 * np.sin(2 * np.pi * fk * 1.0007 * t + r.uniform(0, 6.3)))
    y += lp(r.normal(size=n), 2500) * np.exp(-t / 0.006) * 0.4 * vel
    y *= vel / 2
    ramp_in(y, 0.002)
    nd = min(n, int(dur * SR))
    y[nd:] *= np.exp(-(t[nd:] - t[nd]) / 0.12)
    return ramp_out(y, 0.02)


def ep_note(m, dur, vel, key):
    f = mtof(m)
    rel = 0.3
    n = int((dur + rel) * SR)
    t = tvec(n)
    w = 2 * np.pi * f * t
    idx = (0.5 + 1.5 * vel) * np.exp(-t / 0.3) + 0.22
    y = np.sin(w + idx * np.sin(w))
    if f * 13.6 < 12000:
        y += 0.10 * vel * np.sin(13.6 * w) * np.exp(-t / 0.012)   # tine
    y *= np.exp(-t / (2.4 * (261.6 / f) ** 0.35)) * vel
    ramp_in(y, 0.002)
    nd = min(n, int(dur * SR))
    y[nd:] *= np.cos(np.linspace(0, np.pi / 2, n - nd)) ** 2
    return y


def vibes_note(m, dur, vel, key, t_abs):
    f = mtof(m)
    ring = min(dur + 0.25, 4.0)
    n = int((ring + 0.3) * SR)
    t = tvec(n)
    r = rng('vibes', key)
    y = np.zeros(n)
    for ratio, amp, tau in ((1.0, 1.0, 2.6), (3.98, 0.12 + 0.3 * vel, 0.45), (9.9, 0.1 * vel, 0.09)):
        if f * ratio < 16000:
            y += amp * np.sin(2 * np.pi * f * ratio * t) * np.exp(-t / tau)
    y += lp(r.normal(size=n), 3000) * np.exp(-t / 0.003) * 0.12 * vel   # mallet
    motor = 1 - 0.32 * (0.5 + 0.5 * np.sin(2 * np.pi * 5.2 * (t + t_abs)))
    y *= motor * vel
    ramp_in(y, 0.0015)
    nd = min(n, int(ring * SR))
    y[nd:] *= np.cos(np.linspace(0, np.pi / 2, n - nd)) ** 2           # damper
    return y


def bell_note(m, dur, vel):
    """A distant harbour bell: FM at an inharmonic ratio, long and dark."""
    f = mtof(m)
    n = int(dur * SR)
    t = tvec(n)
    idx = 2.2 * np.exp(-t / 0.6) + 0.4
    y = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * 1.41 * t))
    y += 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.5)
    y *= np.exp(-t / 2.2) * vel
    return ramp_out(ramp_in(lp(y, 2500), 0.003), 0.3)


def pad_chord(ms, dur, vel, key, kind):
    """Strings (detuned saws) or organ (drawbars); stereo; slow in, slow out."""
    att, rel = (1.4, 2.2) if kind == 'strings' else (0.6, 1.2)
    n = int((dur + rel) * SR)
    t = tvec(n)
    r = rng('pad', key)
    out = np.zeros((2, n))
    for i, m in enumerate(ms):
        voices = ((-7, -0.7), (0, 0.0), (6, 0.7)) if kind == 'strings' else ((0, -0.3), (2, 0.3))
        for det, p in voices:
            f = mtof(m) * 2 ** (det / 1200)
            vib = 1 + 0.0022 * np.sin(2 * np.pi * (4.4 + r.random()) * t + r.uniform(0, 6.3))
            ph = 2 * np.pi * np.cumsum(f * vib) / SR + r.uniform(0, 6.3)
            s = np.zeros(n)
            if kind == 'strings':
                for k in range(1, 40):
                    if f * k > 3000:
                        break
                    s += np.sin(k * ph) / k / (1 + (f * k / 900) ** 2)
            else:
                for k, a in ((0.5, 0.6), (1, 1.0), (2, 0.5), (3, 0.25), (4, 0.18), (6, 0.06)):
                    s += a * np.sin(k * ph)
            gl, gr = pan_gains(p)
            out[0] += s * gl
            out[1] += s * gr
    env = np.ones(n)
    na, nd = int(att * SR), int(dur * SR)
    env[:na] = np.sin(np.linspace(0, np.pi / 2, na)) ** 2
    env[nd:] = np.cos(np.linspace(0, np.pi / 2, n - nd)) ** 2
    if kind == 'organ':   # slow rotor
        out[0] *= 1 + 0.12 * np.sin(2 * np.pi * 0.8 * t)
        out[1] *= 1 - 0.12 * np.sin(2 * np.pi * 0.8 * t)
    return out * env * vel / max(1, len(ms))


class Kit:
    """Pre-rendered drum hits, a few seeded variants each."""

    def __init__(self):
        self.ride = [self._ride(v, False) for v in range(4)]
        self.bell = [self._ride(v, True) for v in range(2)]
        self.hat = [self._hat(v) for v in range(3)]
        self.tap = [self._tap(v) for v in range(4)]
        self.kick = [self._kick(v) for v in range(2)]

    def _ride(self, v, bell):
        r = rng('ride', v, bell)
        n = int(2.6 * SR)
        t = tvec(n)
        y = np.zeros(n)
        lo, hi, cnt = (600, 5000, 24) if bell else (420, 11500, 70)
        for f in np.exp(r.uniform(np.log(lo), np.log(hi), cnt)):
            a = r.uniform(0.3, 1.0) * (f / 2500) ** (-0.25)
            tau = (2.4 if bell else 1.5) * (1000 / f) ** 0.45
            y += a * np.sin(2 * np.pi * f * t + r.uniform(0, 6.3)) * np.exp(-t / tau)
        y /= np.abs(y).max()
        ping = bp(r.normal(size=n), 3000, 9000) * np.exp(-t / 0.005)
        wash = hp(r.normal(size=n), 5500) * np.exp(-t / 0.4) * 0.25
        y = 0.6 * y + 0.35 * ping / np.abs(ping).max() + (0 if bell else 1) * wash / max(1e-9, np.abs(wash).max()) * 0.3
        return ramp_in(y / np.abs(y).max(), 0.0005)

    def _hat(self, v):
        r = rng('hat', v)
        n = int(0.15 * SR)
        t = tvec(n)
        y = bp(r.normal(size=n), 6000, 12000) * np.exp(-t / 0.028)
        y += bp(r.normal(size=n), 400, 1200) * np.exp(-t / 0.01) * 0.25
        return ramp_out(ramp_in(y / np.abs(y).max(), 0.001), 0.02)

    def _tap(self, v):
        r = rng('tap', v)
        n = int(0.25 * SR)
        t = tvec(n)
        y = bp(r.normal(size=n), 1200, 7000) * np.exp(-t / 0.05)
        y = y / np.abs(y).max() + 0.25 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.04)
        return ramp_out(ramp_in(y / np.abs(y).max(), 0.002), 0.03)

    def _kick(self, v):
        n = int(0.4 * SR)
        t = tvec(n)
        f = 50 + 40 * np.exp(-t / 0.02) + v * 3
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.13)
        return ramp_out(ramp_in(y, 0.002), 0.03)

    def swish(self, dur, period, key):
        """A brush stirred round the head: noise swelling once per `period`."""
        r = rng('swish', key)
        n = int(dur * SR)
        t = tvec(n)
        y = bp(r.normal(size=n), 1800, 8000)
        y /= np.abs(y).max() + 1e-9
        env = 0.2 + 0.8 * np.sin(np.pi * ((t / period) % 1.0)) ** 2
        return ramp_out(ramp_in(y * env, 0.02), 0.02)

    def swell(self, dur, key):
        """A soft-mallet cymbal roll that crests on the beat it leads to."""
        r = rng('swell', key)
        n = int(dur * SR)
        t = tvec(n)
        rd = np.pad(self.ride[0], (0, max(0, n - len(self.ride[0]))))[:n]
        y = bp(r.normal(size=n), 2500, 12000) + 0.6 * rd * np.exp((t - dur) / 0.5)
        y /= np.abs(y).max() + 1e-9
        return ramp_out(y * (t / dur) ** 2.5, 0.03)


# ---------------------------------------------------------------- cue sheet
def guess_cue(sc):
    d = sc.get('district', '')
    light = (sc.get('light') or '').lower()
    if d in KERNEL_DISTRICTS:
        return dict(cue=sc['id'], tempo=0, key='D minor', feel='drone', intensity=0.35)
    r = rng('guess', sc['id'])
    if 'night' in light or 'dusk' in light:
        return dict(cue=sc['id'], tempo=88, key='D minor', feel='brushed swing', intensity=0.5)
    return dict(cue=sc['id'], tempo=int(96 + 16 * r.random()), key='G minor', feel='walking', intensity=0.45)


def cue_sheet(script):
    scored = any(sc.get('music') for sc in script['scenes'])
    specs = []
    for i, sc in enumerate(script['scenes']):
        m = sc.get('music') or {}
        if m.get('carry') and specs:
            s = dict(specs[-1])
            s['carry'] = True
        else:
            s = dict(DEFAULT_CUES.get(sc['id']) or guess_cue(sc))
            s['carry'] = False
        s.update({k: v for k, v in m.items() if v is not None})
        feel = str(s.get('feel', 'brushed swing')).lower().strip()
        if feel not in FEELS:
            print(f'music: scene {sc["id"]}: unknown feel {feel!r}, using brushed swing', file=sys.stderr)
            feel = 'brushed swing'
        s['feel'] = feel
        s['tempo'] = float(s.get('tempo') or 0)
        s['intensity'] = float(min(1, max(0, s.get('intensity', 0.5))))
        s['pc'], s['mode'] = parse_key(s.get('key', 'D minor'))
        s['kernel'] = sc.get('district') in KERNEL_DISTRICTS
        specs.append(s)
    return specs, scored


def stings_of(script, scored):
    out = {}
    any_sting = any(b.get('sting') for sc in script['scenes'] for b in sc['beats'])
    for sc in script['scenes']:
        nb = len(sc['beats'])
        for i, b in enumerate(sc['beats']):
            s = b.get('sting')
            if not s and not scored and not any_sting:
                d = DEFAULT_STINGS.get((sc['id'], i)) or DEFAULT_STINGS.get((sc['id'], i - nb))
                if d:
                    s = {'kind': d[0], 'at': d[1]}
            if not s:
                continue
            if isinstance(s, str):
                s = {'kind': s}
            kind = s.get('kind', 'clue')
            if kind not in STING_KINDS:
                print(f'music: {sc["id"]}@{i}: unknown sting {kind!r}, using clue', file=sys.stderr)
                kind = 'clue'
            out[(sc['id'], i)] = (kind, s.get('at', 'start' if kind == 'reveal' else 'end'))
    return out


class Run:
    """One cue: consecutive scenes sharing a groove and a bar grid."""

    title = False
    intro = 0

    def __init__(self, spec, scene, tsc):
        self.spec = spec
        self.feel = spec['feel']
        self.cue = spec.get('cue', scene['id'])
        self.t0 = tsc['t0']
        self.t1 = tsc['t1']
        self.parts = [(tsc['t0'], tsc['t1'], spec, scene)]
        groove = self.feel in GROOVES
        tempo = spec['tempo'] or (92 if groove else 50)
        if not groove:
            tempo = min(tempo, 60)     # rubato and drones breathe: at least 1 s a beat
        self.tempo = tempo
        self.beat = 60.0 / tempo
        self.bar = 4 * self.beat
        self.title = bool(re.search(r'title|theme', str(self.cue), re.I))

    def part_at(self, t):
        for p in self.parts:
            if t < p[1]:
                return p
        return self.parts[-1]


def build_runs(script, timed, specs):
    runs = []
    for sc, tsc, s in zip(script['scenes'], timed['scenes'], specs):
        same = runs and (s.get('carry') or (s.get('cue') and s.get('cue') == runs[-1].cue and s['feel'] == runs[-1].feel))
        if same and runs[-1].feel != 'none':
            runs[-1].parts.append((tsc['t0'], tsc['t1'], s, sc))
            runs[-1].t1 = tsc['t1']
        else:
            runs.append(Run(s, sc, tsc))
    return runs


# ---------------------------------------------------------------- arranging
def swing_pos(b, ratio):
    """Beat position -> performed position: the half beat moves to `ratio`."""
    ip = math.floor(b + 1e-9)
    fr = b - ip
    if abs(fr - 0.5) < 1e-6:
        fr = ratio
    elif abs(fr - 0.25) < 1e-6 or abs(fr - 0.75) < 1e-6:
        pass
    return ip + fr


def form_for(run, mode):
    if run.feel == 'slow blues' and not run.title:
        return BLUES_FORM
    if run.feel == 'drone':
        return DRONE_FORM
    return MAJOR_FORM if mode == 'major' else MINOR_FORM


def chord_at(form, beat_in_form):
    cur = form['chords'][0]
    for c in form['chords']:
        if c[0] <= beat_in_form + 1e-9:
            cur = c
    return cur


def voicing(root_pc, qual, center=60):
    ivs = QUAL[qual]
    pcs = [(root_pc + i) % 12 for i in ivs]
    base = center - 6
    first = base + ((pcs[0] - base) % 12)
    notes = [first]
    for pc in pcs[1:]:
        nxt = notes[-1] + 1 + ((pc - notes[-1] - 1) % 12)
        notes.append(nxt)
    return notes


def bass_midi(pc, near=None):
    m = 28 + ((pc - 4) % 12)
    if near is not None:
        while m + 12 <= 50 and abs(m + 12 - near) < abs(m - near):
            m += 12
    return m


def chord_tones(qual):
    third = 4 if QUAL[qual][0] == 4 else 3
    fifth = 6 if qual == 'm7b5' else 7
    sev = 11 if qual in ('mM9', 'maj9', 'maj7#11') else 10
    return third, fifth, sev


def arrange(run, kit, stems, final_t, next_run, prev_run, ctx):
    """Write every note of one cue into its stems."""
    feel = run.feel
    if feel == 'none':
        return
    groove = feel in GROOVES
    beat, bar = run.beat, run.bar
    ratio = {'slow blues': 2 / 3, 'walking': 0.62}.get(feel, 0.64)
    fill = groove and next_run is not None and next_run.feel != 'none'
    stop_at = run.t1 - (2 * beat if fill else (1.2 if next_run is not None and not groove else 0))
    if final_t is not None:
        stop_at = min(stop_at, final_t)
    nbars = int(math.ceil((run.t1 - run.t0) / bar)) + 1
    prev_bass = None
    ckey = (run.cue, round(run.t0, 3))

    def hum(*k):
        r = rng('hum', ckey, *k)
        return r.normal(0, 0.005), 1 + r.normal(0, 0.06)

    def emit(stem, sig, t, pan=0.0, gain=1.0):
        if run.t0 - 1e-6 <= t < stop_at:
            stems[stem].add(sig, t, pan, gain)

    for b in range(nbars):
        bt = run.t0 + b * bar
        if bt >= stop_at:
            break
        p0, p1, spec, scene = run.part_at(bt)
        inten = spec['intensity']
        pc, mode = spec['pc'], spec['mode']
        form = form_for(run, mode)
        fbars = form['beats'] // 4
        if b < run.intro:
            # the band creeps in: a pad, a harbour bell, then brushes
            vs = 0.55 + 0.45 * inten
            rt, qual = (pc + form['chords'][0][1]) % 12, form['chords'][0][2]
            emit('pad', pad_chord([bass_midi(pc) + 12] + voicing(rt, qual, 58), bar + 0.2, 0.45 * vs * (0.6 + 0.4 * b / run.intro),
                                  (ckey, 'intro', b), 'strings'), bt)
            emit('pad', bell_note(bass_midi(pc) + 24, min(6.0, bar * 1.5), 0.5 * vs), bt + 0.05, -0.5)
            if b == run.intro - 1 and groove:
                emit('drums', kit.swish(bar, 2 * beat, (ckey, 'intro')), bt, -0.3, 0.07 * vs)
            continue
        fb = (b - run.intro) % fbars
        cyc = (b - run.intro) // fbars
        vs = 0.55 + 0.45 * inten
        r = rng('bar', ckey, b)
        pad_on = feel in ('rubato', 'drone') or spec['kernel'] or inten >= 0.7

        def chord(beat_in_bar):
            c = chord_at(form, fb * 4 + beat_in_bar)
            return (pc + c[1]) % 12, c[2]

        def at(pos):
            return bt + (swing_pos(pos, ratio) if groove else pos) * beat

        nroot, _ = (lambda c: ((pc + c[1]) % 12, c[2]))(chord_at(form, ((fb + 1) % fbars) * 4))

        # ---- bass
        if feel == 'walking' or (feel == 'stop-time' and b % 4 == 3):
            line = []
            for q in range(4):
                rt, qual = chord(q)
                th, fi, sv = chord_tones(qual)
                if q == 0 or chord(q - 1) != (rt, qual):
                    n = bass_midi(rt, prev_bass if prev_bass else 38)
                elif q == 3:
                    tgt = bass_midi(nroot, line[-1])
                    n = tgt + (1 if r.random() < 0.5 else -1) if r.random() < 0.75 else tgt + 7 - 12 * (tgt + 7 > 47)
                else:
                    base = bass_midi(rt, line[-1])
                    n = base + int(r.choice([th, fi, sv, 2, 5, fi]))
                    if n > 50:
                        n -= 12
                line.append(n)
            for q, n in enumerate(line):
                dt, dv = hum('bass', b, q)
                emit('bass', bass_note(n, beat * 0.92, min(1, (0.62 + 0.1 * (q == 0)) * vs * dv), (ckey, b, q)), at(q) + dt)
            prev_bass = line[-1]
        elif feel in ('brushed swing', 'slow blues'):
            rt, qual = chord(0)
            th, fi, sv = chord_tones(qual)
            n1 = bass_midi(rt, prev_bass or 38)
            rt3, q3 = chord(2)
            n3 = bass_midi(rt3, n1) if (rt3, q3) != (rt, qual) else n1 + fi - (12 if n1 + fi > 48 else 0)
            dt, dv = hum('bass', b, 0)
            emit('bass', bass_note(n1, beat * 1.9, 0.7 * vs * dv, (ckey, b, 0)), at(0) + dt)
            dt, dv = hum('bass', b, 2)
            emit('bass', bass_note(n3, beat * 1.4, 0.6 * vs * dv, (ckey, b, 2)), at(2) + dt)
            if feel == 'slow blues':
                emit('bass', bass_note(n3 + (sv - fi), beat * 0.3, 0.45 * vs, (ckey, b, 3)), bt + (3 + 2 / 3) * beat)
            elif r.random() < 0.35 + 0.3 * inten:
                tgt = bass_midi(nroot, n3)
                emit('bass', bass_note(tgt - 1, beat * 0.3, 0.45 * vs, (ckey, b, 3)), at(3.5))
            prev_bass = n3
        elif feel == 'stop-time':
            rt, qual = chord(0)
            n1 = bass_midi(rt, prev_bass or 38)
            emit('bass', bass_note(n1, beat * 0.4, 0.85 * vs, (ckey, b, 0)), bt)
            emit('bass', bass_note(n1 + 7 - 12 * (n1 + 7 > 47), beat * 0.3, 0.6 * vs, (ckey, b, 1)), at(1.5))
            prev_bass = n1
        elif feel == 'rubato':
            rt, qual = chord(0)
            if b % 2 == 0 or chord(0) != (lambda c: ((pc + c[1]) % 12, c[2]))(chord_at(form, ((fb - 1) % fbars) * 4)):
                emit('bass', bass_note(bass_midi(rt), bar * 1.9, 0.5 * vs, (ckey, b)), bt + 0.03)
        elif feel == 'drone':
            if b % 2 == 0:
                emit('bass', bass_note(bass_midi(pc), bar * 2, 0.45 * vs, (ckey, b)), bt)

        # ---- drums
        if feel in ('brushed swing', 'walking', 'slow blues'):
            emit('drums', kit.swish(bar, 2 * beat, (ckey, b)), bt, -0.3, 0.10 * vs * (1.3 if feel != 'walking' else 0.7))
            for q in (1, 3):
                dt, dv = hum('tap', b, q)
                emit('drums', kit.tap[(b + q) % 4], at(q) + dt, -0.25, 0.30 * vs * dv)
            if inten >= 0.4 or feel == 'walking':
                for q in (1, 3):
                    emit('drums', kit.hat[(b + q) % 3], at(q) + 0.004, 0.2, 0.22 * vs)
            if inten >= 0.45:
                for q in range(4):
                    emit('drums', kit.kick[q % 2], at(q), 0, 0.20 * vs)
            if feel == 'walking' or inten >= 0.55:
                hits = [(0, 0.8), (1, 1.0), (1.5, 0.6), (2, 0.8), (3, 1.0), (3.5, 0.6)]
                if feel == 'slow blues':
                    hits = [(q + s, v) for q in range(4) for s, v in ((0, 0.9 if q % 2 else 0.75), (2 / 3, 0.5))]
                for s, v in hits:
                    dt, dv = hum('ride', b, s)
                    pos = bt + (s if feel == 'slow blues' else swing_pos(s, ratio)) * beat
                    emit('drums', kit.ride[int(s * 2 + b) % 4], pos + dt, 0.35, 0.17 * v * vs * dv)
        elif feel == 'stop-time':
            if b % 4 == 3:
                for s, v in [(0, 0.8), (1, 1.0), (1.5, 0.6), (2, 0.8), (3, 1.0), (3.5, 0.6)]:
                    emit('drums', kit.ride[int(s * 2 + b) % 4], at(s), 0.35, 0.17 * v * vs)
            else:
                emit('drums', kit.bell[b % 2], bt, 0.35, 0.20 * vs)
                emit('drums', kit.tap[b % 4], bt, -0.25, 0.38 * vs)
                emit('drums', kit.kick[0], bt, 0, 0.35 * vs)
                emit('drums', kit.tap[(b + 1) % 4], at(1.5), -0.25, 0.30 * vs)
            for q in (1, 3):
                emit('drums', kit.hat[(b + q) % 3], at(q), 0.2, 0.18 * vs)
        elif feel in ('rubato', 'drone') and b % 4 == 3:
            emit('drums', kit.swell(min(bar, 3.0), (ckey, b)), bt + bar - min(bar, 3.0), 0.3, 0.10 * vs)

        # ---- Rhodes comping
        if feel in ('brushed swing', 'walking', 'slow blues'):
            if inten < 0.3:
                pat = [(0, 3.5)]
            elif feel == 'slow blues':
                pat = [[(0, 1.6), (2 + 2 / 3, 1.2)], [(1 + 2 / 3, 1.0), (3, 0.9)], [(0, 3.4)]][int(r.integers(3))]
            else:
                pat = [[(0, 0.7), (1.5, 1.2)], [(0, 1.6), (2.5, 1.0)], [(-0.5, 1.6), (2, 0.6)],
                       [(1, 0.6), (2.5, 1.3)], [(0, 3.4)]][int(r.integers(5))]
            for s, d in pat:
                t = bt + (s if feel == 'slow blues' else swing_pos(s, ratio)) * beat
                if s < 0:
                    if b == 0:
                        continue
                    t = bt - (1 - ratio) * beat
                rt, qual = chord(max(0, s))
                dt, dv = hum('ep', b, s)
                for j, mm in enumerate(voicing(rt, qual)):
                    emit('keys', ep_note(mm, d * beat, 0.34 * vs * dv, (ckey, b, s, j)), t + dt + 0.006 * j, -0.35)
        elif feel == 'stop-time':
            rt, qual = chord(0)
            for j, mm in enumerate(voicing(rt, qual)):
                emit('keys', ep_note(mm, beat * 0.5, 0.45 * vs, (ckey, b, j)), bt + 0.004 * j, -0.35)
                if b % 4 != 3:
                    emit('keys', ep_note(mm, beat * 0.3, 0.33 * vs, (ckey, b, j, 1)), at(1.5) + 0.004 * j, -0.35)
        elif feel == 'rubato':
            rt, qual = chord(0)
            for j, mm in enumerate(voicing(rt, qual)):
                emit('keys', ep_note(mm, bar * 0.9, 0.30 * vs, (ckey, b, j)), bt + 0.07 * j, -0.35)

        # ---- pad: strings for rubato and the kernel, organ for drones
        if pad_on:
            kind = 'organ' if feel == 'drone' else 'strings'
            for s in (0, 2) if groove else (0,):
                rt, qual = chord(s)
                if s == 2 and (rt, qual) == chord(0):
                    continue
                span = (2 if s == 0 and chord(2) != chord(0) else 4) * beat
                if not groove:
                    span = bar
                ms = [bass_midi(rt) + 12] + voicing(rt, qual, 58)
                if kind == 'organ':
                    ms = [bass_midi(pc) + 12, bass_midi(pc) + 19] + voicing(rt, qual, 62)[:3]
                emit('pad', pad_chord(ms, span + 0.1, 0.5 * vs, (ckey, b, s), kind), bt + s * beat)

        # ---- melody: the theme, as much of it as the cue's intensity calls for
        variant = None
        if feel in ('rubato',):
            variant = 'full'
        elif feel == 'drone':
            variant = 'call' if cyc % 2 == 0 else None
        elif feel == 'stop-time':
            variant = 'call' if inten >= 0.4 and cyc % 2 == 0 else None
        elif run.title and inten >= 0.3:
            variant = 'full' if cyc % 2 == 0 else ('call' if inten >= 0.4 else None)
        elif inten >= 0.5:
            variant = 'full' if cyc % 2 == 0 else 'call'
        elif inten >= 0.3:
            variant = 'call' if cyc % 2 == 0 else None
        if variant and fb in form[variant]:
            tb = form[variant][fb]
            tonic = 67 + ((pc - 7) % 12)
            inst = 'ep' if feel == 'slow blues' else 'vibes'
            for s, d, iv in THEME:
                if not (tb * 4 <= s < tb * 4 + 4):
                    continue
                if mode == 'major':
                    iv = MAJOR_MAP.get(iv % 12, iv % 12) + (iv - iv % 12)
                rel = s - tb * 4
                if groove:
                    t = bt + swing_pos(rel, ratio) * beat
                    e = bt + swing_pos(rel + d, ratio) * beat
                else:
                    jr = rng('rub', ckey, b, s)
                    t = bt + rel * beat + jr.normal(0, 0.03)
                    e = t + d * beat
                dt, dv = hum('mel', b, s)
                v = (0.55 + 0.25 * (d >= 1)) * vs * dv
                if inst == 'vibes':
                    emit('lead', vibes_note(tonic + iv, max(0.12, e - t - 0.03), v, (ckey, b, s), t), t + dt, 0.35)
                else:
                    emit('lead', ep_note(tonic + iv, max(0.12, e - t - 0.03), v * 0.8, (ckey, b, s)), t + dt, 0.2)

    # ---- hand-over to the next cue
    if next_run is not None and final_t is None:
        if fill:
            n = 6 if feel != 'walking' else 4
            for k in range(n):
                t = run.t1 - (n - k) * (2 * beat / n)
                stems['drums'].add(kit.tap[k % 4], t, -0.25 + 0.1 * k / n, (0.18 + 0.32 * k / n))
        elif feel in ('rubato', 'drone'):
            stems['drums'].add(kit.swell(2.0, (ckey, 'out')), run.t1 - 2.0, 0.3, 0.16)


def downbeat(run, kit, stems):
    """A new cue lands: a soft cymbal and the bass on its first frame."""
    if run.feel == 'none':
        return
    p = run.parts[0][2]
    vs = 0.55 + 0.45 * p['intensity']
    stems['drums'].add(kit.bell[1] if run.feel in GROOVES else kit.ride[1], run.t0, 0.35, 0.22 * vs)
    stems['drums'].add(kit.ride[2], run.t0 + 0.002, -0.2, 0.12 * vs)


def ending(run, kit, stems, final_t, total):
    p = run.part_at(final_t)[2]
    pc, mode = p['pc'], p['mode']
    ring = max(2.0, total - final_t)
    qual = 'maj9' if mode == 'major' else 'mM9'
    stems['bass'].add(bass_note(bass_midi(pc), ring, 0.7, 'end'), final_t)
    for j, mm in enumerate(voicing(pc, qual)):
        stems['keys'].add(ep_note(mm, ring, 0.35, ('end', j)), final_t + 0.012 * j, -0.35)
    tonic = 67 + ((pc - 7) % 12)
    for j, iv in enumerate((7, 14)):
        stems['lead'].add(vibes_note(tonic + iv, min(4.0, ring), 0.5, ('end', j), final_t + 0.25 + 0.2 * j), final_t + 0.25 + 0.2 * j, 0.35)
    stems['drums'].add(kit.bell[0], final_t, 0.35, 0.22)
    stems['pad'].add(pad_chord([bass_midi(pc) + 12] + voicing(pc, qual, 58), ring - 1.0, 0.35, 'end', 'strings'), final_t)


def sting(kind, t, pc, mode, kit, stems, key):
    """A hit on a line: clue, reveal, button, dread, lift or stop."""
    S = stems['sting']
    root = bass_midi(pc)
    tonic = 67 + ((pc - 7) % 12)
    third = 4 if mode == 'major' else 3
    if kind == 'clue':
        S.add(bass_note(root, 1.5, 0.95, key), t)
        for j, iv in enumerate((0, 1, 6, 11)):          # a piano cluster round the tonic
            S.add(piano_note(root + 24 + iv, 2.2, 0.75, (key, j)), t + 0.004 * j, -0.15)
        S.add(kit.ride[3], t, 0.4, 0.35)
        S.add(kit.kick[0], t, 0, 0.4)
    elif kind == 'reveal':
        S.add(kit.swell(1.2, key), t - 1.2, 0.3, 0.3)
        for j, iv in enumerate((0, third, 7, 11 if mode == 'major' else 10, 14)):
            S.add(vibes_note(tonic - 12 + iv + (12 if j > 2 else 0), 0.9 + 0.5 * (j == 4), 0.7, (key, j), t + 0.09 * j),
                  t + 0.09 * j, 0.35)
        S.add(bass_note(root, 1.2, 0.7, key), t)
    elif kind == 'button':
        for j, (iv, dt) in enumerate(((7, 0.0), (0, 0.26))):  # da-DUM
            S.add(bass_note(root + iv - (12 if iv else 0), 0.2, 0.8 + 0.15 * j, (key, j)), t + dt)
            for k, mm in enumerate(voicing((pc + iv) % 12, 'sus' if iv else ('maj9' if mode == 'major' else 'm9'))):
                S.add(ep_note(mm, 0.18 if j == 0 else 0.5, 0.5, (key, j, k)), t + dt + 0.003 * k, -0.3)
        S.add(kit.tap[1], t + 0.26, -0.2, 0.5)
        S.add(kit.bell[0], t + 0.26, 0.35, 0.25)
    elif kind == 'dread':
        for j, iv in enumerate((0, 1, 6)):
            S.add(piano_note(root + iv - (12 if root > 33 else 0), 3.0, 0.6, (key, j)), t + 0.01 * j, -0.1)
        S.add(pad_chord([root + 12, root + 13, root + 18], 2.5, 0.6, key, 'strings'), t - 0.4)
        S.add(kit.swell(1.5, key), t + 1.0, 0.3, 0.18)
    elif kind == 'lift':
        for j, iv in enumerate((0, 7, 14, 16 if mode == 'major' else 15, 19)):
            S.add(vibes_note(tonic + iv, 1.6, 0.55, (key, j), t + 0.11 * j), t + 0.11 * j, 0.1 + 0.15 * j)
        S.add(kit.bell[1], t, 0.35, 0.18)
    elif kind == 'stop':
        S.add(bass_note(root, 0.5, 1.0, key), t)
        for j, mm in enumerate(voicing(pc, 'm9' if mode == 'minor' else 'maj9')):
            S.add(ep_note(mm, 0.6, 0.6, (key, j)), t + 0.003 * j, -0.3)
        S.add(kit.ride[0], t, 0.35, 0.4)
        S.add(kit.tap[0], t, -0.2, 0.6)
        S.add(kit.kick[1], t, 0, 0.5)


# ---------------------------------------------------------------- mixing
def k_weight(x, fs):
    """ITU-R BS.1770 K-weighting (shelf + high-pass), for any rate."""
    G, Q, fc = 3.999843853973347, 0.7071752369554196, 1681.974450955533
    A = 10 ** (G / 40)
    w = 2 * np.pi * fc / fs
    al = np.sin(w) / (2 * Q)
    c = np.cos(w)
    sA = np.sqrt(A)
    b = [A * ((A + 1) + (A - 1) * c + 2 * sA * al), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - 2 * sA * al)]
    a = [(A + 1) - (A - 1) * c + 2 * sA * al, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - 2 * sA * al]
    y = signal.lfilter(np.array(b) / a[0], np.array(a) / a[0], x, axis=-1)
    Q2, f2 = 0.5003270373238773, 38.13547087602444
    w = 2 * np.pi * f2 / fs
    al = np.sin(w) / (2 * Q2)
    c = np.cos(w)
    b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]
    a = [1 + al, -2 * c, 1 - al]
    return signal.lfilter(np.array(b) / a[0], np.array(a) / a[0], y, axis=-1)


def lufs(x, fs=SR):
    """Integrated loudness (BS.1770-4 gating). x: (ch, n)."""
    x = np.atleast_2d(x)
    y = k_weight(x.astype(np.float64), fs)
    blk, hop = int(0.4 * fs), int(0.1 * fs)
    nb = max(1, (y.shape[1] - blk) // hop + 1)
    cs = np.concatenate([np.zeros((y.shape[0], 1)), np.cumsum(y ** 2, axis=1)], axis=1)
    idx = np.arange(nb) * hop
    ms = ((cs[:, idx + blk] - cs[:, idx]) / blk).sum(0)
    l = -0.691 + 10 * np.log10(ms + 1e-20)
    g = ms[l > -70]
    if not len(g):
        return -100.0
    rel = -0.691 + 10 * np.log10(g.mean()) - 10
    g2 = ms[(l > -70) & (l > rel)]
    return float(-0.691 + 10 * np.log10(g2.mean()))


def kpow_db(x, mask, fs=SR):
    """K-weighted mean power over the samples where mask is true, in dB (LUFS-like, ungated)."""
    y = k_weight(np.atleast_2d(x).astype(np.float64), fs)
    p = (y[:, mask] ** 2).mean(1).sum()
    return float(-0.691 + 10 * np.log10(p + 1e-20))


def true_peak(x):
    up = signal.resample_poly(x, 4, 1, axis=-1)
    return float(20 * np.log10(np.abs(up).max() + 1e-12))


def limiter(x, ceiling_db, look=0.004, release=0.08):
    """Lookahead peak limiter on a 4x-oversampled peak estimate."""
    c = 10 ** (ceiling_db / 20)
    up = np.abs(signal.resample_poly(x, 4, 1, axis=-1)).max(0)
    n = x.shape[1]
    pk = up[:n * 4].reshape(n, 4).max(1) if len(up) >= 4 * n else np.pad(up, (0, 4 * n - len(up)))[:4 * n].reshape(n, 4).max(1)
    need = np.minimum(1.0, c / np.maximum(pk, 1e-9))
    B = 32
    nb = int(math.ceil(n / B))
    need = np.pad(need, (0, nb * B - n), constant_values=1.0).reshape(nb, B).min(1)
    from scipy.ndimage import minimum_filter1d
    la = max(1, int(look * SR / B))
    need = minimum_filter1d(need, size=2 * la + 1)
    g = np.empty(nb)
    cur = 1.0
    rc = 1 - math.exp(-B / (release * SR))
    for i in range(nb):
        v = need[i]
        cur = v if v < cur else cur + (v - cur) * rc
        g[i] = cur
    g = minimum_filter1d(g, size=3)
    gs = np.interp(np.arange(n), np.arange(nb) * B + B / 2, g)
    return x * gs, float(20 * np.log10(g.min())), float((g < 10 ** (-1 / 20)).mean())


def level_voice(v, sr, ratio=3.0, knee_db=3.0):
    """A gentle compressor on the voice's loudest syllables, so the final
    limiter has less to do: 5 ms RMS, 5 ms attack, 120 ms release, 3:1 above
    the speech level + 3 dB."""
    h = int(0.001 * sr)
    m = len(v) // h
    r = np.sqrt((v[:m * h].reshape(m, h) ** 2).mean(1) + 1e-12)
    r = np.sqrt(np.convolve(r ** 2, np.ones(5) / 5, 'same'))
    e = 20 * np.log10(r)
    act = e > -60
    if not act.any():
        return v
    loud = np.sort(e[act])[act.sum() // 2:]
    thr = 10 * np.log10(np.mean(10 ** (loud / 10))) + knee_db
    over = np.maximum(0, e - thr) * (1 - 1 / ratio)
    gdb = -follower(over, 1000, 0.005, 0.12)
    g = 10 ** (gdb / 20)
    return v * np.interp(np.arange(len(v)), np.arange(m) * h + h / 2, g)


def follower(target, fr, att, rel):
    out = np.empty(len(target))
    ca, cr = 1 - math.exp(-1 / (att * fr)), 1 - math.exp(-1 / (rel * fr))
    y = 0.0
    for i, v in enumerate(target):
        y += (v - y) * (ca if v > y else cr)
        out[i] = y
    return out


def duck_curve(spans, n, depth_db):
    fr = 400
    m = int(n / SR * fr) + 2
    tgt = np.zeros(m)
    for a, b in spans:
        tgt[max(0, int((a - DUCK_LOOK) * fr)):min(m, int(b * fr) + 1)] = 1.0
    amt = follower(tgt, fr, DUCK_ATTACK, DUCK_RELEASE)
    g = 10 ** (depth_db * amt / 20)
    return np.interp(np.arange(n) / SR, np.arange(m) / fr, g).astype(np.float32)


def reverb_ir(seconds=2.6):
    n = int(seconds * SR)
    t = tvec(n)
    pre = int(0.018 * SR)
    irs = []
    for ch in range(2):
        r = rng('room', ch)
        x = r.normal(size=n)
        y = (lp(x, 700) * np.exp(-t / 0.36) + bp(x, 700, 4000) * np.exp(-t / 0.28) * 0.8 +
             hp(x, 4000) * np.exp(-t / 0.13) * 0.5)
        y = ramp_in(y, 0.03)
        for d, a in ((0.011, 0.5), (0.019, 0.35), (0.027, 0.3), (0.041, 0.22)):
            k = int((d + 0.004 * ch) * SR)
            y[k] += a * (1 if (k + ch) % 2 else -1)
        y = np.concatenate([np.zeros(pre), y])
        irs.append(y / np.sqrt((y ** 2).sum()))
    return irs


def tape(x, drive=1.6):
    return np.tanh(drive * x) / drive


def encode(wav, mp3, kbps=160, gain_db=0.0):
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', wav, '-af', f'volume={gain_db:.3f}dB:precision=double',
                    '-c:a', 'libmp3lame', '-b:a', f'{kbps}k', '-ar', str(SR), '-ac', '2', '-map_metadata', '-1',
                    '-fflags', '+bitexact', '-flags:a', '+bitexact', mp3], check=True)


def decode(mp3):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).T.astype(np.float64)


# ---------------------------------------------------------------- main
def main():
    import argparse
    ap = argparse.ArgumentParser(description='Score and mix the episode.')
    ap.add_argument('--stems', action='store_true', help='also write every stem to tools/.cache/stems/')
    ap.add_argument('--quiet', action='store_true')
    ap.add_argument('--script', default=SCRIPT)
    ap.add_argument('--timed', default=TIMED)
    ap.add_argument('--voice', default=None, help='raw voice mix WAV (default tools/.cache/voice.wav, else mix.wav)')
    ap.add_argument('--out', default=None, help='write music.mp3 + soundtrack.mp3 here and leave timed.json alone')
    args = ap.parse_args()
    stems_out, quiet = args.stems, args.quiet
    script = json.load(open(args.script))
    timed = json.load(open(args.timed))
    voice_wav = args.voice or (VOICE_WAV if os.path.exists(VOICE_WAV) else os.path.join(CACHE, 'mix.wav'))
    out_music, out_mix = OUT_MUSIC, OUT_MIX
    if args.out:
        os.makedirs(args.out, exist_ok=True)
        out_music, out_mix = os.path.join(args.out, 'music.mp3'), os.path.join(args.out, 'soundtrack.mp3')
    if [s['id'] for s in script['scenes']] != [s['id'] for s in timed['scenes']]:
        sys.exit('music: timed.json does not match script.json (re-run tools/voice.sh)')
    total = float(timed['total'])
    n = int(round(total * SR))
    voice, vsr = sf.read(voice_wav, dtype='float64')
    if voice.ndim > 1:
        voice = voice.mean(1)
    if vsr != VSR:
        sys.exit(f'music: {voice_wav} is {vsr} Hz, expected {VSR}')
    if abs(len(voice) / vsr - total) > 0.1:
        print(f'music: warning: voice mix is {len(voice) / vsr:.2f} s but timed.json says {total:.2f} s', file=sys.stderr)

    specs, scored = cue_sheet(script)
    stings = stings_of(script, scored)
    runs = build_runs(script, timed, specs)
    spans = [(b['t0'], b['t0'] + b['speech']) for sc in timed['scenes'] for b in sc['beats']]
    last_word = max(b for a, b in spans) if spans else 0.0

    # where the final chord lands: a downbeat of the last cue in the closing music
    last = runs[-1]
    want = max(last_word + 0.4, total - 7.0)
    k = math.ceil((want - last.t0) / last.bar - 1e-9)
    final_t = last.t0 + k * last.bar
    if final_t > total - 2.5:
        final_t = max(last.t0, last.t0 + (k - 1) * last.bar)
    if last.feel == 'none':
        final_t = None

    kit = Kit()
    names = ('bass', 'drums', 'keys', 'lead', 'pad', 'sting')
    G = {k: Stem(0, total + 0.5) for k in names}
    first_word = min(a for a, b in spans) if spans else total
    if runs[0].feel != 'none' and first_word - runs[0].t0 >= 3 * runs[0].bar:
        runs[0].intro = 2
    for i, run in enumerate(runs):
        nxt = runs[i + 1] if i + 1 < len(runs) else None
        L = {k: Stem(run.t0, run.t1 - run.t0 + 8) for k in names if k != 'sting'}
        arrange(run, kit, L, final_t if nxt is None else None, nxt, runs[i - 1] if i else None, None)
        if i > 0:
            downbeat(run, kit, L)
        if nxt is None and final_t is not None:
            ending(run, kit, L, final_t, total)
        # the cue's own fade: full to its scene's end, then out under the next cue
        m = L['bass'].x.shape[1]
        env = np.ones(m, np.float32)
        if nxt is not None:
            a = int((run.t1 - 0.1 - run.t0) * SR)
            b = int((run.t1 + XFADE - run.t0) * SR)
            env[a:b] = np.cos(np.linspace(0, np.pi / 2, b - a)) ** 2
            env[b:] = 0
        for k, st in L.items():
            G[k].add(st.x * env, run.t0)

    # stings
    tsc = {s['id']: s for s in timed['scenes']}
    stops = []
    stings = {k: v for k, v in stings.items() if k[0] in tsc and k[1] < len(tsc[k[0]]['beats'])}
    for (sid, i), (kind, at) in sorted(stings.items(), key=lambda kv: tsc[kv[0][0]]['beats'][kv[0][1]]['t0']):
        bt = tsc[sid]['beats'][i]
        t = bt['t0'] + (bt['speech'] if at == 'end' else 0.0)
        run = next(r for r in runs if r.t0 <= t < r.t1 + 1e-6) if any(r.t0 <= t < r.t1 + 1e-6 for r in runs) else runs[-1]
        p = run.part_at(t)[2]
        sting(kind, t, p['pc'], p['mode'], kit, G, (sid, i, kind))
        if kind == 'stop':   # the band stops dead and comes back in with the next line
            nb = tsc[sid]['beats']
            stops.append((t, nb[i + 1]['t0'] if i + 1 < len(nb) else tsc[sid]['t1']))

    # ---- stem processing
    X = {k: G[k].x[:, :n].astype(np.float64) for k in names}
    b, a = peaking(105, 4.0, 1.1)
    X['bass'] = lp(signal.lfilter(b, a, hp(X['bass'], 35), axis=-1), 1700)
    X['drums'] = hp(X['drums'], 45)
    X['keys'] = lp(hp(X['keys'], 110), 5500)
    tt = np.arange(n) / SR
    trem = 0.22 * np.sin(2 * np.pi * 4.6 * tt)            # suitcase tremolo, stereo
    X['keys'][0] *= 1 + trem
    X['keys'][1] *= 1 - trem
    X['lead'] = hp(X['lead'], 150)
    X['pad'] = lp(hp(X['pad'], 90), 4500)
    X['sting'] = hp(X['sting'], 35)
    level = {'bass': 0.45, 'drums': 1.0, 'keys': 0.42, 'lead': 0.55, 'pad': 0.30, 'sting': 0.38}
    send = {'bass': 0.05, 'drums': 0.16, 'keys': 0.22, 'lead': 0.30, 'pad': 0.35, 'sting': 0.28}

    # intensity rides the whole band a little; 'none' scenes are silent
    fr = 100
    m = int(total * fr) + 2
    ig = np.ones(m)
    for sc, sp in zip(timed['scenes'], specs):
        a_, b_ = int(sc['t0'] * fr), int(sc['t1'] * fr)
        ig[a_:b_] = 0 if sp['feel'] == 'none' else 10 ** (-5 * (1 - sp['intensity']) / 20)
    ig = signal.filtfilt(np.ones(80) / 80, [1], ig) if m > 300 else ig
    ride_g = np.interp(tt, np.arange(m) / fr, ig)
    mute = np.ones(n)
    for t0, t1 in stops:
        a_, b_ = int((t0 + 0.06) * SR), int(t1 * SR)
        if b_ > a_:
            r_ = min(int(0.05 * SR), b_ - a_)
            mute[a_:a_ + r_] = np.cos(np.linspace(0, np.pi / 2, r_)) ** 2
            mute[a_ + r_:b_] = 0
            back = min(n - b_, int(0.6 * SR))
            if back > 0:
                mute[b_:b_ + back] = np.sin(np.linspace(0, np.pi / 2, back)) ** 2
    duck = {k: duck_curve(spans, n, DUCK[k]) for k in DUCK}
    dry = np.zeros((2, n))
    wet_in = np.zeros(n)
    for k in names:
        g = level[k] * duck['lead' if k == 'lead' else 'sting' if k == 'sting' else 'bed']
        if k != 'sting':
            g = g * ride_g * mute
        X[k] *= g
        dry += X[k]
        wet_in += X[k].mean(0) * send[k]
    irs = reverb_ir()
    wet = np.stack([signal.oaconvolve(wet_in, ir)[:n] for ir in irs])
    music = dry + 0.9 * wet
    music = hp(music, 28)
    # tape: saturate at a fixed operating level, roll off the very top
    op = np.percentile(np.abs(music), 99.9) + 1e-9
    music = lp(tape(music * (0.5 / op)) * (op / 0.5), 13000)
    # the very end fades to silence
    fe = int(min(1.2, total) * SR)
    music[:, n - fe:] *= np.cos(np.linspace(0, np.pi / 2, fe)) ** 2
    ri = int(0.01 * SR)
    music[:, :ri] *= np.linspace(0, 1, ri)

    # ---- set the score under the voice, then the whole to -16 LUFS
    v = signal.resample_poly(voice, 147, 80)[:n]
    v = np.pad(v, (0, n - len(v)))
    v = level_voice(hp(v, 50), SR)                          # no DC, no rumble, softer peaks
    V = np.stack([v, v])                                   # centred: the mono voice on both channels
    sp_mask = np.zeros(n, bool)
    for a_, b_ in spans:
        sp_mask[int(a_ * SR):int(b_ * SR)] = True
    voice_db = kpow_db(V, sp_mask)
    music_db = kpow_db(music, sp_mask)
    mg = 10 ** ((voice_db - BED_BELOW_VOICE - music_db) / 20)
    music *= mg
    mix = V + music
    L0 = lufs(mix)
    g = 10 ** ((TARGET_LUFS - L0) / 20)
    mix *= g
    music *= g
    mix, gr, busy = limiter(mix, CEILING_DBTP)
    if true_peak(music) > CEILING_DBTP:
        music = limiter(music, CEILING_DBTP)[0]

    wd = args.out or CACHE
    os.makedirs(wd, exist_ok=True)
    wm, wx = os.path.join(wd, 'music.wav'), os.path.join(wd, 'soundtrack.wav')
    sf.write(wm, music.T.astype(np.float32), SR, subtype='FLOAT')
    sf.write(wx, mix.T.astype(np.float32), SR, subtype='FLOAT')
    # LAME comes out a little quieter than its input (about 0.4 dB here), so
    # measure the decoded mp3 and trim both files by the same amount
    encode(wx, out_mix)
    trim_db = TARGET_LUFS - lufs(decode(out_mix))
    if abs(trim_db) > 0.05:
        encode(wx, out_mix, gain_db=trim_db)
    else:
        trim_db = 0.0
    encode(wm, out_music, gain_db=trim_db)
    dec = decode(out_mix)
    mp3_lufs, mp3_tp = lufs(dec), true_peak(dec)
    del dec
    if stems_out:
        d = os.path.join(wd, 'stems')
        os.makedirs(d, exist_ok=True)
        for k in names:
            sf.write(os.path.join(d, f'{k}.wav'), (X[k] * mg * g).T.astype(np.float32), SR, subtype='FLOAT')
        sf.write(os.path.join(d, 'voice.wav'), (V * g).T.astype(np.float32), SR, subtype='FLOAT')
        with open(os.path.join(d, 'grid.json'), 'w') as f:
            json.dump({'runs': [{'cue': r.cue, 'feel': r.feel, 't0': r.t0, 't1': r.t1, 'beat': r.beat,
                                 'groove': r.feel in GROOVES,
                                 'ratio': {'slow blues': 2 / 3, 'walking': 0.62}.get(r.feel, 0.64)} for r in runs],
                       'final_t': final_t, 'spans': spans}, f)

    if not args.out:
        # re-read: only the "audio" key is ours, everything else stays as tts.py wrote it
        cur = json.load(open(args.timed))
        if cur.get('scenes') != timed.get('scenes'):
            print('music: timed.json changed while scoring; leaving it alone (re-run tools/music.py)', file=sys.stderr)
        elif cur.get('audio') != 'soundtrack.mp3':
            cur['audio'] = 'soundtrack.mp3'
            with open(args.timed, 'w') as f:
                json.dump(cur, f, separators=(',', ':'))
                f.write('\n')

    if quiet:
        return
    title = (script.get('music') or {}).get('title', 'Thirty-One')
    print(f'score "{title}": {len(runs)} cues, {len(stings)} stings, {total:.1f} s'
          f'{"" if scored else " (no scene.music in the script: default cue sheet)"}')
    for r in runs:
        p = r.parts[0][2]
        print(f'  {r.t0:7.2f}-{r.t1:7.2f}  {r.cue:<28} {r.feel:<13} '
              f'{(str(round(r.tempo)) + " bpm") if r.feel in GROOVES else "rubato" if r.feel != "none" else "-":>8}  {p.get("key", "") if r.feel != "none" else ""}'
              f'  [{", ".join(x[3]["id"] for x in r.parts)}]')
    mask_gap = ~sp_mask
    music_sp = kpow_db(music, sp_mask)
    print(f'loudness: soundtrack.mp3 {mp3_lufs:.1f} LUFS, true peak {mp3_tp:.1f} dBTP (mp3 trim {trim_db:+.2f} dB; '
          f'pre-mp3 {lufs(mix):.1f} LUFS, {true_peak(mix):.1f} dBTP) '
          f'(limiter: deepest {gr:.1f} dB, over 1 dB {busy * 100:.2f}% of the time); score alone {lufs(music):.1f} LUFS')
    print(f'under speech: voice {kpow_db(mix - music, sp_mask):.1f}, score {music_sp:.1f} '
          f'({kpow_db(mix - music, sp_mask) - music_sp:.1f} dB below); score in the gaps {kpow_db(music, mask_gap):.1f}')


if __name__ == '__main__':
    main()
