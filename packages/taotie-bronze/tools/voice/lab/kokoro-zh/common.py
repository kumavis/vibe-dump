"""Kokoro v1.0 multi-lang (sherpa-onnx) for the Mandarin-accent lab.

Runs in the production venv (sherpa-onnx 1.13.8 loads v1.0 fine). Imports the production
analysis/engines modules read-only for ASR + F0; does not touch the production model or cast.
"""
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
VOICE = os.path.dirname(os.path.dirname(HERE))
PKG = os.path.dirname(os.path.dirname(VOICE))
sys.path.insert(0, VOICE)
import analysis as an  # noqa: E402
import engines  # noqa: E402

M = os.path.join(HERE, 'models', 'kokoro-multi-lang-v1_0')
SR = 24000
_tts = None
NAMES = None


def tts():
    global _tts, NAMES
    if _tts is None:
        import sherpa_onnx
        j = lambda f: os.path.join(M, f)  # noqa: E731
        cfg = sherpa_onnx.OfflineTtsConfig(
            model=sherpa_onnx.OfflineTtsModelConfig(
                kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(
                    model=j('model.onnx'), voices=j('voices.bin'), tokens=j('tokens.txt'),
                    data_dir=j('espeak-ng-data'), dict_dir=j('dict'),
                    lexicon=f"{j('lexicon-gb-en.txt')},{j('lexicon-zh.txt')}"),
                num_threads=int(os.environ.get('KZ_THREADS', 4))),
            rule_fsts=f"{j('phone-zh.fst')},{j('date-zh.fst')},{j('number-zh.fst')}")
        _tts = sherpa_onnx.OfflineTts(cfg)
        NAMES = ('af_alloy,af_aoede,af_bella,af_heart,af_jessica,af_kore,af_nicole,af_nova,af_river,af_sarah,'
                 'af_sky,am_adam,am_echo,am_eric,am_fenrir,am_liam,am_michael,am_onyx,am_puck,am_santa,bf_alice,'
                 'bf_emma,bf_isabella,bf_lily,bm_daniel,bm_fable,bm_george,bm_lewis,ef_dora,em_alex,ff_siwis,'
                 'hf_alpha,hf_beta,hm_omega,hm_psi,if_sara,im_nicola,jf_alpha,jf_gongitsune,jf_nezumi,'
                 'jf_tebukuro,jm_kumo,pf_dora,pm_alex,pm_santa,zf_xiaobei,zf_xiaoni,zf_xiaoxiao,zf_xiaoyi,'
                 'zm_yunjian,zm_yunxi,zm_yunxia,zm_yunyang,em_santa').split(',')
        assert len(NAMES) == _tts.num_speakers, (len(NAMES), _tts.num_speakers)
    return _tts


ZM = ['zm_yunjian', 'zm_yunxi', 'zm_yunxia', 'zm_yunyang']
ZF = ['zf_xiaobei', 'zf_xiaoni', 'zf_xiaoxiao', 'zf_xiaoyi']


def synth(text, voice, speed=1.0):
    t = tts()
    a = t.generate(text, sid=NAMES.index(voice), speed=float(speed))
    x = np.asarray(a.samples, dtype=np.float32)
    assert a.sample_rate == SR and x.size, (voice, text)
    return x


def trim(x, thresh_db=-45, pad=0.05):
    h = int(0.005 * SR)
    n = len(x) // h
    r = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1) + 1e-12)
    on = np.where(20 * np.log10(r / r.max()) > thresh_db)[0]
    a = max(0, on[0] * h - int(pad * SR))
    b = min(len(x), (on[-1] + 1) * h + int(pad * SR))
    return x[a:b]


def peak_norm(x, db=-3.0):
    return (x * (10 ** (db / 20) / (np.abs(x).max() + 1e-9))).astype(np.float32)


def pitch_shift(x, st):
    """Tape-style (as production): resample; caller pre-compensates speed."""
    if not st:
        return x
    from fractions import Fraction
    from scipy.signal import resample_poly
    r = Fraction(1 / (2 ** (st / 12))).limit_denominator(400)
    return resample_poly(x, r.numerator, r.denominator).astype(np.float32)


def f0(x):
    f = an.f0_track(x, SR)
    if len(f) < 3:
        return 0.0, 0.0
    st = 12 * np.log2(f / np.median(f))
    return round(float(np.median(f)), 1), round(float(np.std(st)), 2)


def asr(x):
    return engines.asr(x, SR)
