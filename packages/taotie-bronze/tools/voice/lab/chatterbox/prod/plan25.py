#!/usr/bin/env python
"""YI takes for clip 25 (deep bench) - same voice/settings as plan.py, plus:
  emotions new here: deadpan .4, smug .6 (exaggeration)
  L03  the ritual list: t1-t5 as `say`; t6-t8 with full stops between the names ("Yoong. Ee. ...");
       alt takes L03__alt__t1-3 = fallback "Yoong, ee, jee, and the rest. Thirty six shoon, then round again."
  L19  the recap: t1-t5 whole; halves split after "Gung, then Jah." -> L19__a__t1-3 and L19__b__t1-3
  L32  the warm last beat: exaggeration .35 (t1-t3, cfg .5) and .3 with cfg .3 (t4-t5, slower)
  python3 plan25.py  -> work/25-deep-bench.json
"""
import json
from pathlib import Path

from plan import EXAG, REF, PKG, HERE, words

CLIP = '25-deep-bench'
EX = dict(EXAG, deadpan=0.4, smug=0.6)


def main():
    d = json.load(open(PKG / 'podcast/scripts' / f'{CLIP}.json'))
    jobs = []

    def add(file, i, l, sent, seed, st, **kw):
        jobs.append(dict(file=file, variant='original', voice=str(REF), text=sent, ref=sent, seed=seed,
                         settings=st, clip=CLIP, line=i, emotion=l.get('emotion'), script_text=l.get('text'), **kw))

    for i, l in enumerate(d['lines']):
        if l.get('speaker') != 'yi':
            continue
        say = l.get('say', l.get('text'))
        b = EX.get(l.get('emotion', 'neutral'), 0.55)
        if i == 32:
            for n in (1, 2, 3):
                add(f'L{i:02d}__t{n}.wav', i, l, say, n, dict(exaggeration=0.35, cfg_weight=0.5))
            for n in (4, 5):
                add(f'L{i:02d}__t{n}.wav', i, l, say, n, dict(exaggeration=0.3, cfg_weight=0.3),
                    note='t4-t5: exaggeration .3, cfg .3 for a softer, slower close.')
            continue
        takes = [(1, b), (2, b), (3, b), (4, round(b + 0.15, 2)), (5, round(b - 0.15, 2))]
        if len(words(say)) <= 4:
            takes += [(6, b), (7, b), (8, b)]
        for n, x in takes:
            add(f'L{i:02d}__t{n}.wav', i, l, say, n, dict(exaggeration=x, cfg_weight=0.5))
        if i == 3:
            stops = 'Yoong. Ee. Jee. Dzai. Shyeh. Thirty six shoon, then round again.'
            for n in (6, 7, 8):
                add(f'L03__t{n}.wav', i, l, stops, n, dict(exaggeration=b, cfg_weight=0.5),
                    note='t6-t8 sent with full stops between the five names.')
            alt = 'Yoong, ee, jee, and the rest. Thirty six shoon, then round again.'
            for n in (1, 2, 3):
                add(f'L03__alt__t{n}.wav', i, l, alt, 10 + n, dict(exaggeration=b, cfg_weight=0.5), part='alt',
                    note='Fallback text requested by the coordinator (not the script line).')
        if i == 19:
            a = 'Quick recap, for new listeners. Little Ee. Father Ding. Elder Brother Jee. Gung, then Jah.'
            bb = 'Mothers Shin, Woo, and Gway. Keep up.'
            for n in (1, 2, 3):
                add(f'L19__a__t{n}.wav', i, l, a, 20 + n, dict(exaggeration=b, cfg_weight=0.5), part='a')
                add(f'L19__b__t{n}.wav', i, l, bb, 30 + n, dict(exaggeration=b, cfg_weight=0.5), part='b')
    # --- rerolls after the first measurement pass (see picks notes) ---
    L = d['lines']
    for n, sent in ((9, 'Yoong, ee, jee, tsai, shyeh. Thirty six shoon, then round again.'),
                    (10, 'Yoong, ee, jee, tsai, shyeh. Thirty six shoon, then round again.'),
                    (11, 'Yoong. Ee. Jee. Tsai. Shyeh. Thirty six shoon, then round again.'),
                    (12, 'Yoong. Ee. Jee. Tsai. Shyeh. Thirty six shoon, then round again.')):
        add(f'L03__t{n}.wav', 3, L[3], sent, n, dict(exaggeration=0.7, cfg_weight=0.5),
            note="t9-t12 respell 'dzai' as 'tsai': 'dzai' was split into two syllables in 6 of 8 takes ('D Tsai', 'Desi', 'Dezai').")
    for n in (6, 7, 8):
        add(f'L09__t{n}.wav', 9, L[9], 'One charge, no perhaps. Old Chweh would crack his own plastron.', n,
            dict(exaggeration=0.7, cfg_weight=0.5), part='chweh',
            note="t6-t8 test 'Chweh' for 'Chooeh' (heard as 'Chewy' in all five takes); 'Chweh' was heard as 'Twer'/'Truer', so the pick stays on 'Chooeh', matching DING's Kokoro respelling.")
    for n in (6, 7, 8, 9):
        add(f'L16__t{n}.wav', 16, L[16], L[16]['say'], n, dict(exaggeration=0.55, cfg_weight=0.5),
            note="t6-t9 extra seeds: t1-t5 either dropped 'Ee' before 'Yin' or had a stray syllable before the line.")
    for n, nm in ((10, 'Yee Yin'), (11, 'Yee Yin'), (12, 'Yee Yin'), (13, 'Ee, Yin'), (14, 'Ee, Yin'), (15, 'Ee, Yin')):
        add(f'L16__t{n}.wav', 16, L[16], f'And why does {nm} only eat on ding days, under Ding kings?', n,
            dict(exaggeration=0.55, cfg_weight=0.5), **({'part': 'yee-yin'} if nm == 'Yee Yin' else {}),
            note=f"t10-t15 respell 'Ee Yin' ('{nm}'): as two plain syllables it merged into one ('Yin', 'Ein') in 7 of 9 takes.")
    for n in (6, 7, 8):
        add(f'L07__t{n}.wav', 7, L[7], L[7]['say'], n, dict(exaggeration=0.55, cfg_weight=0.5),
            note="t6-t8 extra seeds: 'Choo's lot' tended to run together ('Chueslot').")
    for j in jobs:
        if j['line'] == 32:
            j['emotion'] = 'warm'       # direction: the one warm, lower beat
    (HERE / 'work').mkdir(exist_ok=True)
    json.dump(jobs, open(HERE / 'work' / f'{CLIP}.json', 'w'), indent=1, ensure_ascii=False)
    print(len(jobs), 'takes')


if __name__ == '__main__':
    main()
