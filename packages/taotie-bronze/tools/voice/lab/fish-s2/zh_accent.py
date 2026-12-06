#!/usr/bin/env python
"""Mandarin-accent job plans (method B: cross-language clone, method C: names in Chinese characters).

  python3 zh_accent.py probe    -> zh-probe-jobs.json  (d6 / y3; ref language, length, transcript, accent tag)
  python3 zh_accent.py render   -> zh-render-jobs.json (full coverage for the chosen configurations)
Render with synth.py --jobs ... ; measure with analyze.py (Parakeet WER etc.).
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
PKG = HERE.parents[3]
KREF = PKG / 'podcast/review/voices/_refs/zh'
LINES = json.load(open(PKG / 'podcast/review/voices/lines.json'))
OWN = json.load(open(HERE / 'refs/zh/refs.json'))


def kokoro_ref(voice, kind):
    """kind: zh | en | zh-long -> (name, [abs wav, transcript])"""
    clips = {c['file']: c for c in json.load(open(KREF / 'refs.json'))['clips']}
    f = f'{voice}__{kind}.wav'
    return f'k-{voice}-{kind}', [str(KREF / f), clips[f]['text']]


def own_ref(name, text=True):
    r = OWN[name]
    return (name if text else name + '-notext'), [str(HERE / 'refs/zh' / r['wav']), r['text'] if text else '']


PROBE_LINES = {'ding': 'd6', 'yi': 'y3'}
PROBE = {
    'ding': [own_ref('zh-ding-a'), own_ref('zh-ding-a-long'), own_ref('zh-ding-a', text=False),
             own_ref('zh-ding-b'), kokoro_ref('zm_yunjian', 'zh'), kokoro_ref('zm_yunjian', 'en'),
             kokoro_ref('zm_yunjian', 'zh-long'), kokoro_ref('zm_yunyang', 'zh'), kokoro_ref('zm_yunyang', 'en')],
    'yi': [own_ref('zh-yi-a'), own_ref('zh-yi-a-long'), own_ref('zh-yi-a', text=False),
           own_ref('zh-yi-b'), kokoro_ref('zf_xiaoyi', 'zh'), kokoro_ref('zf_xiaoyi', 'en'),
           kokoro_ref('zf_xiaoyi', 'zh-long'), kokoro_ref('zf_xiaoxiao', 'zh'), kokoro_ref('zf_xiaoxiao', 'en')],
}
ACCENT_TAG = '[with a Mandarin Chinese accent] '


def line(lid):
    return next(l for l in LINES['lines'] if l['id'] == lid)


def probe():
    jobs = []
    for ch, refs in PROBE.items():
        ln = line(PROBE_LINES[ch])
        for name, ref in refs:
            for seed in (1, 2):
                jobs.append(dict(file=f'zp_{ch}_{name}_s{seed}.wav', voice=name, refs={name: ref}, text=ln['say'],
                                 ref=ln['say'], seed=seed, cfg=name, line=ln['id'], speaker=ch, settings={}))
        name, ref = refs[0]  # + explicit accent tag on our own short Mandarin ref
        for seed in (1, 2):
            jobs.append(dict(file=f'zp_{ch}_{name}-tag_s{seed}.wav', voice=name, refs={name: ref},
                             text=ACCENT_TAG + ln['say'], ref=ln['say'], seed=seed, cfg=name + '+accent-tag',
                             line=ln['id'], speaker=ch, settings={}))
    json.dump(jobs, open(HERE / 'zh-probe-jobs.json', 'w'), indent=1, ensure_ascii=False)
    print(len(jobs))


# ---- full coverage (set after the probe; see README "Mandarin accent")
# name -> (ref key for kokoro_ref/own_ref, voice label for the page)
# Chosen from the probe (scratch/zhprobe/probe-summary.json): (name, ref, page label, takes per line, file slug)
B_VOICES = {
    'ding': [('zh-ding-a-long', own_ref('zh-ding-a-long')[1], 'zh · S2 own Mandarin voice A (Mandarin ref)', 3, 'zh-s2a'),
             ('k-zm_yunjian-zh-long', kokoro_ref('zm_yunjian', 'zh-long')[1], 'zh · clone of Kokoro zm_yunjian (Mandarin ref)', 1, 'zh-yunjian'),
             ('k-zm_yunyang-en', kokoro_ref('zm_yunyang', 'en')[1], 'zh · clone of Kokoro zm_yunyang (accented-English ref)', 1, 'zh-yunyang-en')],
    'yi': [('zh-yi-a-long', own_ref('zh-yi-a-long')[1], 'zh · S2 own Mandarin voice A (Mandarin ref)', 3, 'zh-s2a'),
           ('k-zf_xiaoxiao-zh', kokoro_ref('zf_xiaoxiao', 'zh')[1], 'zh · clone of Kokoro zf_xiaoxiao (Mandarin ref)', 1, 'zh-xiaoxiao'),
           ('zh-yi-a-notext', own_ref('zh-yi-a', text=False)[1], 'zh · S2 own Mandarin voice A (Mandarin ref, no transcript)', 1, 'zh-s2a-notext')],
}
NAMES_ZH = {  # method C: names/titles written in Chinese characters (lines.json `text` vs `say`)
    'd1': 'And I am 鼎. Meat side. Cast for 母戊, by her own son.',
    'y4': 'The 周! Darling. Millet farmers.',
}


def render():
    sys.path.insert(0, str(HERE))
    from plan import DIRECTED, PUSHED
    jobs = []
    for ch, voices in B_VOICES.items():
        for name, ref, label, n, slug in voices:
            for ln in [l for l in LINES['lines'] if l['speaker'] == ch]:
                lid, say = ln['id'], ln['say']
                takes = [('restrained', say, {'temperature': 0.6}, 101), ('directed', DIRECTED[lid], {}, 303),
                         ('pushed', f"{PUSHED[lid]} {say}", {'temperature': 0.9, 'top_p': 0.9}, 202)][:n] if n > 1 \
                    else [('restrained', say, {}, 101)]
                for t, (var, text, st, seed) in enumerate(takes, 1):
                    jobs.append(dict(file=f'{lid}__{slug}__t{t}.wav', voice=name, refs={name: ref}, text=text,
                                     ref=say, seed=seed, line=lid, speaker=ch, variant=var, settings=st,
                                     accent_method='zh-ref-clone', voice_label=label, ref_file=Path(ref[0]).name))
    for ch in B_VOICES:
        json.dump([j for j in jobs if j['speaker'] == ch], open(HERE / f'zh-render-{ch}-jobs.json', 'w'), indent=1, ensure_ascii=False)
    print(len(jobs))


# Method C voices: (name, ref, label, slug). The English cast voices need all six lines for their new row:
# name lines use NAMES_ZH, the rest the plain `say` text (so that row = English cast with Mandarin names).
C_VOICES = {
    'ding': [('zh-ding-a-long', own_ref('zh-ding-a-long')[1], 'zh · S2 own Mandarin voice A (Mandarin ref)', 'zh-s2a-names'),
             ('ding', None, 'zh · names in Mandarin, English cast clone (bm_lewis)', 'zh-names-lewis')],
    'yi': [('zh-yi-a-long', own_ref('zh-yi-a-long')[1], 'zh · S2 own Mandarin voice A (Mandarin ref)', 'zh-s2a-names'),
           ('yi', None, 'zh · names in Mandarin, English cast clone (bf_isabella)', 'zh-names-isabella')],
}


def names():
    jobs = []
    for ch, voices in C_VOICES.items():
        for name, ref, label, slug in voices:
            for ln in [l for l in LINES['lines'] if l['speaker'] == ch]:
                lid = ln['id']
                if lid in NAMES_ZH:
                    takes = [(NAMES_ZH[lid], 111), (NAMES_ZH[lid], 222)]
                elif ref is None or name in ('ding', 'yi'):
                    takes = [(ln['say'], 111)]
                else:
                    continue  # a zh-clone voice already has these lines from method B
                for t, (text, seed) in enumerate(takes, 1):
                    j = dict(file=f'{lid}__{slug}__t{t}.wav', voice=name, text=text, ref=ln['say'], seed=seed,
                             line=lid, speaker=ch, variant='zh-names' if lid in NAMES_ZH else 'restrained (no names in line)',
                             settings={}, accent_method='zh-names', voice_label=label,
                             ref_file=Path(ref[0]).name if ref else Path(VOICES_EN[name]).name)
                    if ref:
                        j['refs'] = {name: ref}
                    jobs.append(j)
    json.dump(jobs, open(HERE / 'zh-names-jobs.json', 'w'), indent=1, ensure_ascii=False)
    print(len(jobs))


VOICES_EN = {'ding': 'refs/ding-lewis.wav', 'yi': 'refs/yi-isabella.wav'}

if __name__ == '__main__':
    if sys.argv[1] != 'dialogue':
        {'probe': probe, 'render': render, 'names': names}[sys.argv[1]]()


def dialogue():
    """x1 as one native two-speaker generation with the best accent pair (our own Mandarin voices A)."""
    sys.path.insert(0, str(HERE))
    from plan import DIALOGUE_TAGS
    dl = next(d for d in LINES['dialogues'] if d['id'] == 'x1')
    refs = {'zh-ding-a-long': own_ref('zh-ding-a-long')[1], 'zh-yi-a-long': own_ref('zh-yi-a-long')[1]}
    who = {'ding': 'zh-ding-a-long', 'yi': 'zh-yi-a-long'}
    jobs = []
    for n, seed in enumerate((404, 505, 606), 1):
        jobs.append(dict(file=f'x1__zh-s2a-dialogue__t{n}.wav', line='x1', speaker='both', seed=seed, refs=refs,
                         turns=[[who[t['speaker']], tx] for t, tx in zip(dl['turns'], DIALOGUE_TAGS['x1'])],
                         ref=' '.join(t['text'] for t in dl['turns']), variant='native-dialogue-directed', settings={},
                         accent_method='zh-ref-clone', voice_label='zh · S2 own Mandarin voices A (DING + YI, Mandarin refs)',
                         ref_file='zh-ding-a-long.wav + zh-yi-a-long.wav'))
    json.dump(jobs, open(HERE / 'zh-dialogue-jobs.json', 'w'), indent=1, ensure_ascii=False)
    print(len(jobs))


if __name__ == '__main__' and sys.argv[1] == 'dialogue':
    dialogue()
