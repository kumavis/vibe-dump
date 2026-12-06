"""Local model wrappers: Kokoro TTS and Parakeet ASR (both via sherpa-onnx, both offline).

Model directories are read-only; nothing is ever downloaded.
"""
import os
import numpy as np
from scipy.signal import resample_poly

MODELS = os.path.expanduser(os.environ.get('VOICE_MODELS', '~/.paseo/models/local-speech'))
THREADS = int(os.environ.get('VOICE_THREADS', max(2, (os.cpu_count() or 4) // 2)))

_tts = {}
_asr = None


def tts(model_dir='kokoro-en-v0_19'):
    """Kokoro (v0.19, espeak-ng front end). Needs sherpa-onnx < 2: 2.x drops the
    espeak path for v0.19 models and demands a lexicon file."""
    if model_dir in _tts:
        return _tts[model_dir]
    import sherpa_onnx
    d = os.path.join(MODELS, model_dir)
    for f in ('model.onnx', 'voices.bin', 'tokens.txt', 'espeak-ng-data'):
        if not os.path.exists(os.path.join(d, f)):
            raise SystemExit(f'Kokoro model incomplete: missing {os.path.join(d, f)}')
    cfg = sherpa_onnx.OfflineTtsConfig(
        model=sherpa_onnx.OfflineTtsModelConfig(
            kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(
                model=os.path.join(d, 'model.onnx'), voices=os.path.join(d, 'voices.bin'),
                tokens=os.path.join(d, 'tokens.txt'), data_dir=os.path.join(d, 'espeak-ng-data')),
            num_threads=THREADS))
    t = sherpa_onnx.OfflineTts(cfg)
    _tts[model_dir] = t
    return t


# v0.19 speaker ids, as listed in the model's own metadata (speaker2id).
SPEAKERS = ['af', 'af_bella', 'af_nicole', 'af_sarah', 'af_sky', 'am_adam', 'am_michael',
            'bf_emma', 'bf_isabella', 'bm_george', 'bm_lewis']


def synth(text, voice, speed, model_dir='kokoro-en-v0_19'):
    """-> (float32 mono, sample_rate)"""
    t = tts(model_dir)
    sid = SPEAKERS.index(voice) if isinstance(voice, str) else int(voice)
    a = t.generate(text, sid=sid, speed=float(speed))
    x = np.asarray(a.samples, dtype=np.float32)
    if x.size == 0:
        raise RuntimeError(f'Kokoro produced no audio for {text!r}')
    return x, a.sample_rate


def asr(x, sr):
    """Parakeet TDT 0.6b v2 transcript of a mono float signal."""
    global _asr
    import sherpa_onnx
    if _asr is None:
        d = os.path.join(MODELS, 'sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8')
        _asr = sherpa_onnx.OfflineRecognizer.from_transducer(
            encoder=os.path.join(d, 'encoder.int8.onnx'), decoder=os.path.join(d, 'decoder.int8.onnx'),
            joiner=os.path.join(d, 'joiner.int8.onnx'), tokens=os.path.join(d, 'tokens.txt'),
            model_type='nemo_transducer', num_threads=THREADS)
    x = np.asarray(x, dtype=np.float32)
    if x.ndim == 2:
        x = x.mean(axis=1)
    if sr != 16000:
        from math import gcd
        g = gcd(16000, sr)
        x = resample_poly(x, 16000 // g, sr // g).astype(np.float32)
    # Parakeet occasionally returns '' for clips that start/stop abruptly; pad with silence.
    pad = np.zeros(4000, dtype=np.float32)
    x = np.concatenate([pad, x, pad])
    s = _asr.create_stream()
    s.accept_waveform(16000, x)
    _asr.decode_stream(s)
    return s.result.text.strip()


def asr_words(x, sr):
    """Parakeet transcript as [(word, start_s, next_start_s)], times relative to x (coarse: ~80 ms grid)."""
    asr(np.zeros(1600, dtype=np.float32), 16000)  # make sure the recogniser is loaded
    x = np.asarray(x, dtype=np.float32)
    if x.ndim == 2:
        x = x.mean(axis=1)
    if sr != 16000:
        from math import gcd
        g = gcd(16000, sr)
        x = resample_poly(x, 16000 // g, sr // g).astype(np.float32)
    pad = np.zeros(4000, dtype=np.float32)
    s = _asr.create_stream()
    s.accept_waveform(16000, np.concatenate([pad, x, pad]))
    _asr.decode_stream(s)
    r = s.result
    words = []
    for tok, ts in zip(r.tokens, r.timestamps):
        t = ts - 0.25
        if tok.startswith(' ') or not words:
            words.append([tok.strip(), t])
        else:
            words[-1][0] += tok
    out = []
    for k, (w, t) in enumerate(words):
        nxt = words[k + 1][1] if k + 1 < len(words) else len(x) / 16000
        out.append((w, max(0.0, t), max(0.0, nxt)))
    return out
