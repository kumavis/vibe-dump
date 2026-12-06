#!/usr/bin/env python
"""Probe jobs for the Mandarin-accent experiment (lines d6 / y3).

  python3 plan_probe.py > work/probe.json

Per character, references (all synthetic):
  kz   Kokoro Mandarin voice speaking Mandarin (short, ~10 s)
  kzl  same voice, long Mandarin clip (~20-23 s; Chatterbox only uses the first 6 s for speech-prompt
       tokens and 10 s for the decoder prompt, so this mainly changes the speaker embedding)
  ke   same Kokoro voice speaking English (Mandarin voice style, English phonemes)
  fz   Fish S2 Mandarin voice (no-reference generation), short; fzl = long
  en   our English cast reference (baseline for accent comparisons)
Settings: original model exaggeration .5 with cfg_weight .5 (default) / ~0 (0.001: chatterbox-tts 0.1.7 crashes at exactly 0 - the CFG batch is always 2 at the BOS step) / 0.8, exaggeration .8 with
cfg .5; Turbo (no cfg/exaggeration) at temperature .8. One seed each (probe).
"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
PKG = HERE.parents[4]
KZ = PKG / 'podcast/review/voices/_refs/zh'
FZ = PKG / 'tools/voice/lab/fish-s2/refs/zh'
LINES = {l['id']: l for l in json.load(open(PKG / 'podcast/review/voices/lines.json'))['lines']}

REFS = {
    'ding': {'kz': KZ / 'zm_yunjian__zh.wav', 'kzl': KZ / 'zm_yunjian__zh-long.wav', 'ke': KZ / 'zm_yunjian__en.wav',
             'kz2': KZ / 'zm_yunyang__zh.wav', 'fz': FZ / 'zh-ding-a.wav', 'fzl': FZ / 'zh-ding-a-long.wav',
             'fz2': FZ / 'zh-ding-b.wav', 'en': HERE.parent / 'refs/ding-lewis.wav'},
    'yi': {'kz': KZ / 'zf_xiaoxiao__zh.wav', 'kzl': KZ / 'zf_xiaoxiao__zh-long.wav', 'ke': KZ / 'zf_xiaoxiao__en.wav',
           'kz2': KZ / 'zf_xiaoni__zh.wav', 'fz': FZ / 'zh-yi-a.wav', 'fzl': FZ / 'zh-yi-a-long.wav',
           'fz2': FZ / 'zh-yi-b.wav', 'en': HERE.parent / 'refs/yi-isabella.wav'},
}
ORIG = {'c05': dict(exaggeration=0.5, cfg_weight=0.5), 'c0': dict(exaggeration=0.5, cfg_weight=0.001),
        'c08': dict(exaggeration=0.5, cfg_weight=0.8), 'x08': dict(exaggeration=0.8, cfg_weight=0.5)}
FULL = ('kz', 'fz', 'ke', 'en')          # get every setting; the rest get default + turbo


def main():
    jobs = []
    for spk, lid in (('ding', 'd6'), ('yi', 'y3')):
        say = LINES[lid]['say']
        for rk, ref in REFS[spk].items():
            for sk, st in ORIG.items():
                if rk not in FULL and sk not in ('c05', 'c0'):
                    continue
                jobs.append(dict(file=f'{lid}__orig-{rk}__{sk}.wav', variant='original', voice=str(ref), text=say,
                                 ref=say, seed=1, settings=st, line=lid, speaker=spk, refkey=rk, setting=sk))
            jobs.append(dict(file=f'{lid}__turbo-{rk}.wav', variant='turbo', voice=str(ref), text=say, ref=say,
                             seed=1, settings=dict(temperature=0.8), line=lid, speaker=spk, refkey=rk, setting='turbo'))
    print(json.dumps(jobs, indent=1))


if __name__ == '__main__':
    main()
