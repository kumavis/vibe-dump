#!/usr/bin/env python3
"""Mandarin-accent experiments with Kokoro v1.0 -> appended to podcast/review/voices/kokoro/manifest.json.

  A  zh-voice  : every zm_* voice speaks d1-d6, every zf_* voice y1-y6 (the `say` text), dry, at the
                 cast's settings (DING: speed 0.8, -1 st; YI: speed 1.05, 0 st since the zf voices are
                 already high) plus the production emotion nudges from each line's direction. The best two
                 voices per character also get a `neutral` take (speed 1.0, 0 st).
  C  zh-names  : the best voice per character with the names as real Mandarin inside the English
                 (d1 Mother Wu -> 母戊, y4 the Zhou -> 周), one model pass (no stitching).
  D  zh-blend  : a style-vector blend of the best Mandarin voice and the English cast voice (50/50),
                 written into a lab copy of voices.bin (slot of em_santa); all six lines.

Run:  tools/voice/.venv/bin/python -B tools/voice/lab/kokoro-zh/render.py
"""
import json
import os
import shutil
import time

import numpy as np
import soundfile as sf

import common as C
from common import PKG, SR, ZF, ZM, an

import voice as prod  # production module, read-only use (emotion table + matcher)

OUT = os.path.join(PKG, 'podcast', 'review', 'voices', 'kokoro')
LINES = os.path.join(PKG, 'podcast', 'review', 'voices', 'lines.json')
TAG = '__zh-'  # every file this script owns contains this; reruns replace only those
CAST = {'ding': {'speed': 0.8, 'pitch': -1.0, 'en': 'bm_lewis'}, 'yi': {'speed': 1.05, 'pitch': 0.0, 'en': 'bf_isabella'}}
# (say fragment, Mandarin, pinyin, replacement). y4: an ASCII '!' right after a Chinese segment is read
# aloud as "exclamation" by the mixed front end, so that sentence ends with '.' instead.
NAMES_C = {'d1': ('Mother Woo', '母戊', 'Mǔ Wù', '母戊'), 'y4': ('The Joe!', '周', 'Zhōu', 'The 周.')}
synth_s = [0.0, 0.0]


def render(text, voice, spk, line, mode, tts_voice=None, tts=None):
    """mode 'cast' | 'neutral'. -> (sig, settings)"""
    cast = prod.load_cast()
    if mode == 'cast':
        es, ep, eg, hit = prod.emotion_nudge(line.get('direction', ''), cast['emotions'])
        speed, pitch = CAST[spk]['speed'] * es, CAST[spk]['pitch'] + ep
    else:
        speed, pitch, hit = 1.0, 0.0, []
    ks = speed / 2 ** (pitch / 12)
    t = time.time()
    if tts is None:
        x = C.synth(text, tts_voice or voice, ks)
    else:
        a = tts.generate(text, sid=C.NAMES.index(tts_voice), speed=float(ks))
        x = np.asarray(a.samples, dtype=np.float32)
    synth_s[0] += time.time() - t
    synth_s[1] += len(x) / SR
    x = C.peak_norm(C.trim(C.pitch_shift(x, pitch)))
    return x, {'voice': voice, 'speed': round(speed, 3), 'pitch_st': round(pitch, 2), 'kokoro_speed': round(ks, 3),
               'emotion_keys': hit, 'fx': False, 'model': 'kokoro-multi-lang-v1_0', 'english_lexicon': 'gb'}


def measure(x, ref):
    hyp = C.asr(x)
    med, sd = C.f0(x)
    return {'seconds': round(len(x) / SR, 2), 'wer': round(an.wer(ref, hyp), 3), 'f0_hz': med, 'f0_std_st': sd,
            'asr': hyp}


def blend_tts(a, b, w=0.5):
    """Lab copy of the model dir whose em_santa slot holds w*a + (1-w)*b (style vectors)."""
    import sherpa_onnx
    d = os.path.join(C.HERE, 'models', 'blend')
    os.makedirs(d, exist_ok=True)
    V = np.fromfile(os.path.join(C.M, 'voices.bin'), dtype=np.float32).reshape(54, 510, 256)
    V = V.copy()
    V[C.NAMES.index('em_santa')] = w * V[C.NAMES.index(a)] + (1 - w) * V[C.NAMES.index(b)]
    p = os.path.join(d, f'voices-{a}+{b}.bin')
    V.tofile(p)
    j = lambda f: os.path.join(C.M, f)  # noqa: E731
    cfg = sherpa_onnx.OfflineTtsConfig(
        model=sherpa_onnx.OfflineTtsModelConfig(
            kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(
                model=j('model.onnx'), voices=p, tokens=j('tokens.txt'), data_dir=j('espeak-ng-data'),
                dict_dir=j('dict'), lexicon=f"{j('lexicon-gb-en.txt')},{j('lexicon-zh.txt')}"),
            num_threads=4),
        rule_fsts=f"{j('phone-zh.fst')},{j('date-zh.fst')},{j('number-zh.fst')}")
    return sherpa_onnx.OfflineTts(cfg)


def main():
    C.tts()
    with open(LINES) as f:
        L = json.load(f)['lines']
    with open(os.path.join(OUT, 'manifest.json')) as f:
        man = json.load(f)
    man['samples'] = [s for s in man['samples'] if TAG not in s['file']]
    for f in os.listdir(OUT):
        if TAG in f:
            os.remove(os.path.join(OUT, f))
    new = []

    def put(ln, vlabel, fname_voice, variant, method, x, settings, ref, take=1, pick=False):
        name = f"{ln['id']}{TAG}{fname_voice}-{variant}__t{take}.wav"
        sf.write(os.path.join(OUT, name), x, SR, subtype='PCM_16')
        m = measure(x, ref)
        s = {'file': name, 'line': ln['id'], 'speaker': ln['speaker'], 'voice': vlabel, 'variant': variant,
             'settings': settings, 'sent': settings.pop('_sent', ref), **m, 'pick': pick,
             'accent': 'zh', 'accent_method': method}
        new.append(s)
        print(f"{name:42} {m['seconds']:5.2f}s WER {m['wer']:.2f} F0 {m['f0_hz']:6.1f} | {m['asr']}", flush=True)
        return s

    # A: every Mandarin voice, cast settings
    for spk, voices in (('ding', ZM), ('yi', ZF)):
        for v in voices:
            for ln in [x for x in L if x['speaker'] == spk]:
                text = ln.get('say') or ln['text']
                x, st = render(text, v, spk, ln, 'cast')
                put(ln, f'zh · {v}', v, 'cast', 'zh-voice', x, st, text)

    # rank per character: mean WER, then fit (DING lowest f0, YI highest f0 below a child-like 300 Hz)
    best = {}
    for spk, voices in (('ding', ZM), ('yi', ZF)):
        stats = []
        for v in voices:
            ss = [s for s in new if s['voice'] == f'zh · {v}']
            w = float(np.mean([s['wer'] for s in ss]))
            f0 = float(np.median([s['f0_hz'] for s in ss]))
            fit = f0 / 100 if spk == 'ding' else (abs(f0 - 250) / 50)
            stats.append((w + 0.05 * fit, v, w, f0))
        stats.sort()
        best[spk] = [v for _, v, _, _ in stats[:2]]
        print(spk, [(v, round(w, 3), round(f, 1)) for _, v, w, f in stats])
    for spk, vs in best.items():
        for rank, v in enumerate(vs):
            for s in new:
                if s['voice'] == f'zh · {v}' and s['variant'] == 'cast' and rank == 0:
                    s['pick'] = True
            for ln in [x for x in L if x['speaker'] == spk]:
                text = ln.get('say') or ln['text']
                x, st = render(text, v, spk, ln, 'neutral')
                put(ln, f'zh · {v}', v, 'neutral', 'zh-voice', x, st, text, take=2)
    # C: names in Mandarin, best voice per character, cast settings
    for spk, vs in best.items():
        v = vs[0]
        for ln in L:
            if ln['id'] in NAMES_C and ln['speaker'] == spk:
                en, zh, py, rep = NAMES_C[ln['id']]
                text = ln['say'].replace(en, rep)
                assert text != ln['say'], (ln['say'], en)
                x, st = render(text, v, spk, ln, 'cast')
                st.update(_sent=text, mandarin=f'{zh} ({py})')
                put(ln, f'zh · {v}', v, 'names', 'zh-names', x, st, ln['text'], take=3)
    # D: blend best Mandarin voice with the English cast voice
    for spk, vs in best.items():
        a, b = vs[0], CAST[spk]['en']
        tts = blend_tts(a, b)
        for ln in [x for x in L if x['speaker'] == spk]:
            text = ln.get('say') or ln['text']
            x, st = render(text, f'{a}+{b}', spk, ln, 'cast', tts_voice='em_santa', tts=tts)
            st['blend'] = {a: 0.5, b: 0.5}
            put(ln, f'zh · blend {a} + {b}', f'blend-{a}+{b}', 'cast', 'zh-blend', x, st, text)
        del tts
    man['samples'] += new

    def row(label):
        ss = [s for s in new if s['voice'] == label]
        return f"{label} n={len(ss)} WER {np.mean([s['wer'] for s in ss]):.2f} f0 {np.median([s['f0_hz'] for s in ss]):.0f} Hz"
    rows = '; '.join(row(v) for v in dict.fromkeys(s['voice'] for s in new))
    man['accent_notes'] = (
        'Mandarin-accent lab (Kokoro 82M v1.0 multi-lang via sherpa-onnx, CPU; nobody has listened). '
        'Front end: sherpa-onnx splits the input by script - runs of Chinese characters go through the '
        'Chinese lexicon (pinyin phones with tone arrows), everything else through the English lexicon '
        '(lexicon-gb-en, espeak fallback). The token sequence does not depend on the voice: a zm_*/zf_* voice '
        'only supplies the style vector. So method A is English phonemes in a Mandarin voice style, not '
        'transliteration; any accent comes from the voice embeddings (trained on Mandarin speech), not from '
        'rewritten text. The transcripts show the expected kind of accent rather than garbage: final consonants '
        'softened or dropped ("Meat side" -> "me sai", "it" -> "ir", "wine" -> "one", "cast" -> "gassed", a '
        'breathy onset on "And" -> "Hund"). '
        'A (zh-voice): all 4 zm voices on d1-d6 and all 4 zf voices on y1-y6 at cast-like settings (DING speed '
        '0.8 / -1 st, YI speed 1.05 / 0 st, plus the production emotion nudges), and a neutral take (speed 1, '
        '0 st) for the best two per character. Kokoro is deterministic, so extra "takes" are the cast vs neutral '
        'settings, not rerolls. C (zh-names): works natively in one pass, no stitching - d1 "Cast for 母戊 (Mǔ Wù)" '
        'and y4 "The 周 (Zhōu)." for the best voice per character; caveat: an ASCII "!" straight after a Chinese '
        'segment is spoken as the word "exclamation", so y4 uses "." there. D (zh-blend): 50/50 style-vector '
        'blend of the best Mandarin voice with the English cast voice (bm_lewis / bf_isabella), via a lab copy of '
        'voices.bin; it is far more intelligible and should carry a lighter accent (measured, not heard). '
        f'Rows: {rows}. '
        'Play first: DING zm_yunjian cast (deepest male, f0 ~110 Hz, lowest WER of the Mandarin men) then the '
        'yunjian+bm_lewis blend for a lighter accent; YI zf_xiaoxiao cast (adult-sounding f0 ~260 Hz, lowest '
        'WER of the women) then its blend. Avoid zm_yunxia (f0 ~295 Hz, a boy-like voice) and zf_xiaoyi '
        '(f0 ~325 Hz, reads young) for these characters; zm_yunyang d3 is unintelligible to the recogniser '
        '("You know relation"). Pure Mandarin voices are only moderately intelligible to Parakeet (WER 0.1-0.4); '
        'whether that is a natural accent or too heavy needs ears.')
    rtf = round(synth_s[0] / synth_s[1], 3)
    man['zh_lab'] = {'model': 'kokoro-multi-lang-v1_0 (sherpa-onnx 1.13.8, CPU)', 'rtf': rtf, 'best': best,
                     'samples': len(new)}
    with open(os.path.join(OUT, 'manifest.json.tmp'), 'w') as f:
        json.dump(man, f, ensure_ascii=False, indent=1)
    os.replace(os.path.join(OUT, 'manifest.json.tmp'), os.path.join(OUT, 'manifest.json'))
    shutil.rmtree(os.path.join(C.HERE, 'models', 'blend'), ignore_errors=True)
    print(f'-> {len(new)} samples appended, rtf {rtf}, best {best}')


if __name__ == '__main__':
    main()
