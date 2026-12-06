#!/usr/bin/env python
"""Six-line coverage for the Mandarin-reference voices chosen from the probe.

  python3 plan_render.py > work/render.json

DING  A  original model, clone of Fish S2 zh-ding-a (Mandarin, 72 Hz, slow): t1 cfg .5 (default),
         t2 cfg .8 (strongest pull toward the reference), t3 cfg ~0 = "light accent" (and slower)
      B  original model, clone of Kokoro zm_yunyang (Mandarin), cfg .5 - most recogniser word changes
      C  Turbo, clone of Kokoro zm_yunjian (Mandarin) - exploratory
YI    A  original model, clone of Fish S2 zh-yi-a (Mandarin): t1 cfg .5, t2 cfg .8, t3 cfg ~0 (light)
      B  original model, clone of Kokoro zf_xiaoxiao (Mandarin), exaggeration .8 (brightest, quickest)
      C  Turbo, clone of Fish S2 zh-yi-a (Mandarin) - exploratory
cfg ~0 is sent as 0.001: chatterbox-tts 0.1.7 crashes at exactly 0.
"""
import json
from pathlib import Path

from plan_probe import KZ, FZ, LINES

VOICES = {
    'ding': [
        ('zfish-a', 'original', FZ / 'zh-ding-a.wav', 'zh · clone of Fish S2 zh-ding-a (Mandarin ref)',
         [('accent', dict(exaggeration=0.5, cfg_weight=0.5), 1), ('strong', dict(exaggeration=0.5, cfg_weight=0.8), 2),
          ('light', dict(exaggeration=0.5, cfg_weight=0.001), 3)]),
        ('zyunyang', 'original', KZ / 'zm_yunyang__zh.wav', 'zh · clone of Kokoro zm_yunyang (Mandarin ref)',
         [('accent', dict(exaggeration=0.5, cfg_weight=0.5), 1)]),
        ('zyunjian', 'turbo', KZ / 'zm_yunjian__zh.wav', 'zh · Turbo clone of Kokoro zm_yunjian (Mandarin ref)',
         [('accent', dict(temperature=0.8), 1)]),
    ],
    'yi': [
        ('zfish-a', 'original', FZ / 'zh-yi-a.wav', 'zh · clone of Fish S2 zh-yi-a (Mandarin ref)',
         [('accent', dict(exaggeration=0.5, cfg_weight=0.5), 1), ('strong', dict(exaggeration=0.5, cfg_weight=0.8), 2),
          ('light', dict(exaggeration=0.5, cfg_weight=0.001), 3)]),
        ('zxiaoxiao', 'original', KZ / 'zf_xiaoxiao__zh.wav', 'zh · clone of Kokoro zf_xiaoxiao (Mandarin ref)',
         [('accent', dict(exaggeration=0.8, cfg_weight=0.5), 1)]),
        ('zfish-a', 'turbo', FZ / 'zh-yi-a.wav', 'zh · Turbo clone of Fish S2 zh-yi-a (Mandarin ref)',
         [('accent', dict(temperature=0.8), 1)]),
    ],
}


def main():
    jobs = []
    for spk, vs in VOICES.items():
        for key, variant, ref, vname, takes in vs:
            eng = 'orig' if variant == 'original' else 'turbo'
            for lid, l in LINES.items():
                if l['speaker'] != spk:
                    continue
                for tname, st, n in takes:
                    jobs.append(dict(file=f'{lid}__zh-{eng}-{key}__t{n}.wav', variant=variant, voice=str(ref),
                                     text=l['say'], ref=l['say'], seed=n, settings=st, line=lid, speaker=spk,
                                     take=tname, voice_name=vname, refkey=key, setting=tname))
    print(json.dumps(jobs, indent=1, ensure_ascii=False))


if __name__ == '__main__':
    main()
