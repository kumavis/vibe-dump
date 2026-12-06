#!/usr/bin/env python
"""Step 1 of the Mandarin-accent work: S2 Pro speaking Mandarin with NO reference (random synthetic
voice per seed), to find a deep slow male (DING) and a bright quick female (YI) to use as references.

  python3 zh_refs.py search   -> zh-search-jobs.json   (short text, many seeds, plain + gender-hint tag)
  python3 zh_refs.py long SEED:TAG ...  -> zh-long-jobs.json (the long text for chosen seeds)
Render: .venv/bin/python synth.py --jobs <jobs> --out scratch/zh
"""
import json
import sys

# Neutral in-world text: a court official describing the ritual vessels and offerings.
ZH_SHORT = '今日祭祀，鼎中盛满牛羊之肉，方彝里斟满新酿的美酒。诸位请肃立，静候先王降临。'
ZH_LONG = ('今日是大祭之日。宗庙之中，铜鼎陈列于东，方彝与觚爵陈列于西。'
           '鼎中盛着牛、羊、豕三牲之肉，彝中斟满新酿的美酒。'
           '贞人已经卜问过龟甲，兆象吉利。请诸位肃立两旁，静候先王与先妣降临，享用这些祭品。')
HINT = {'plain': '', 'male': '[低沉缓慢的老年男声] ', 'female': '[明亮轻快的年轻女声] '}


def search():
    jobs = []
    for hint, seeds in (('plain', range(1, 13)), ('male', range(21, 29)), ('female', range(31, 39))):
        for s in seeds:
            jobs.append(dict(file=f'zs_{hint}_s{s}.wav', voice='default', text=HINT[hint] + ZH_SHORT,
                             seed=s, hint=hint, zh=ZH_SHORT, settings={}))
    json.dump(jobs, open('zh-search-jobs.json', 'w'), indent=1, ensure_ascii=False)
    print(len(jobs))


def long(picks):
    jobs = []
    for p in picks:
        seed, hint = p.split(':')
        jobs.append(dict(file=f'zl_{hint}_s{seed}.wav', voice='default', text=HINT[hint] + ZH_LONG,
                         seed=int(seed), hint=hint, zh=ZH_LONG, settings={}))
    json.dump(jobs, open('zh-long-jobs.json', 'w'), indent=1, ensure_ascii=False)
    print(len(jobs))


if __name__ == '__main__':
    if sys.argv[1] == 'search':
        search()
    elif sys.argv[1] == 'long':
        long(sys.argv[2:])


# Chosen by measurement from the search (zh-metrics.json): DING = slowest/lowest male-hint seeds, YI = highest/fastest female.
CHOSEN = {'zh-ding-a': 'zs_male_s23.wav', 'zh-ding-b': 'zs_male_s24.wav', 'zh-ding-c': 'zs_male_s26.wav',
          'zh-yi-a': 'zs_female_s38.wav', 'zh-yi-b': 'zs_female_s36.wav', 'zh-yi-c': 'zs_female_s31.wav'}


def long_from_clone():
    """Long (20-25 s) reference in the SAME voice: clone the chosen short take and speak ZH_LONG."""
    jobs = [dict(file=f'zl_{name}.wav', voice=name, refs={name: [f'scratch/zh/{src}', ZH_SHORT]}, text=ZH_LONG,
                 seed=7, zh=ZH_LONG, hint=name, settings={}) for name, src in CHOSEN.items()]
    json.dump(jobs, open('zh-long-jobs.json', 'w'), indent=1, ensure_ascii=False)
    print(len(jobs))


if __name__ == '__main__' and sys.argv[1] == 'clone-long':
    long_from_clone()
