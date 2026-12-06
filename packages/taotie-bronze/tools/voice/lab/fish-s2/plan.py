#!/usr/bin/env python
"""Bake-off render plan -> jobs.json (for synth.py --jobs).

Per line: restrained (plain `say` text, temp 0.6), pushed (one strong leading tag, temp 0.9/top_p 0.9),
directed (full tag script hitting the `direction`, default sampling). Second-candidate voice gets the
directed script on 4 lines per character. Dialogues: native multi-speaker generations, 3 takes each.
"""
import json
from pathlib import Path

LINES = json.load(open(Path(__file__).resolve().parents[4] / 'podcast/review/voices/lines.json'))

PUSHED = {  # one strong tag, placed first
    'd1': '[proud]', 'd2': '[hesitating]', 'd3': '[deadpan]', 'd4': '[shouting]', 'd5': '[seductive]',
    'd6': '[smug]', 'y1': '[excited]', 'y2': '[delight]', 'y3': '[laughing]', 'y4': '[amused]',
    'y5': '[very fast]', 'y6': '[shouting]',
}
DIRECTED = {
    'd1': '[slow, pompous, savouring every word] And I am Ding. [pause] Meat side. [pause] Cast for Mother Woo, [emphasis] by her own son.',
    'd2': '[clearing throat] [long pause] ... I was cast, [pause] by a [emphasis] devoted son.',
    'd3': '[sigh] [bone-dry deadpan, low voice] No relation.',
    'd4': '[shouting] [angry] Five rituals! [shouting] Fixed! [screaming] Fewer divinations!',
    'd5': '[luxury commercial voice, velvet, slow and unhurried] The Royal Foundry. [pause] Bronze, [low voice] for ancestors who notice.',
    'd6': '[smug, slow] Both halves are welcome to lift me. [chuckling]',
    'y1': '[brisk, wry] Another ten days, another no disaster. The palace says it. The turtle says it. [pause] [emphasis] Do we believe the turtle?',
    'y2': '[smug, delighted] Every one. [laughing] I was the wine.',
    'y3': '[excited gossip] Thirteen thousand! [laughing] The generals still cry into me about it. [chuckle]',
    'y4': '[breezy, amused contempt] The Joe! [chuckle] Darling. [pause] Millet farmers.',
    'y5': '[speed-reading a legal disclaimer, flat and very fast] Side effects may include being buried for a very long time.',
    'y6': '[shouting] [furious] The old diviners are furious, and they drink with me!',
}
INSTRUCT = {}  # filled from the probe if the style instruction helps (see README)
BEST = {'ding': 'ding', 'yi': 'yi'}
SECOND = {'ding': 'ding-george', 'yi': 'yi-emma'}
SECOND_LINES = ['d1', 'd3', 'd4', 'd6', 'y1', 'y3', 'y4', 'y6']

DIALOGUE_TAGS = {  # directed turn text for native dialogue generations
    'x1': ['[slow, grand] Brother follows brother. [pause] Tradition is very heavy.', '[dry, needling] So are you.',
           '[long pause] ... [taking it as a compliment] Thank you.'],
    'x2': ['[shouting] Five rituals! Fixed! Fewer divinations!', '[interrupting] [shouting] The old diviners are furious, and they drink with me!',
           '[shouting] Then they should eat more meat!', '[shouting] Meat doesn\'t answer back!',
           '[long pause] [calm, low voice] ... We\'re out of time.'],
}

jobs = []
for ln in LINES['lines']:
    lid, spk, say = ln['id'], ln['speaker'], ln['say']
    v = BEST[spk]
    common = dict(line=lid, speaker=spk, ref=ln['say'], direction=ln['direction'])
    jobs.append(dict(common, file=f'{lid}__{v}__t1.wav', voice=v, variant='restrained', seed=101,
                     text=say, settings={'temperature': 0.6}))
    jobs.append(dict(common, file=f'{lid}__{v}__t2.wav', voice=v, variant='pushed', seed=202,
                     text=f'{PUSHED[lid]} {say}', settings={'temperature': 0.9, 'top_p': 0.9}))
    s3 = {'instruct': INSTRUCT[spk]} if spk in INSTRUCT else {}
    jobs.append(dict(common, file=f'{lid}__{v}__t3.wav', voice=v, variant='directed', seed=303,
                     text=DIRECTED[lid], settings=s3))
    if lid in SECOND_LINES:
        v2 = SECOND[spk]
        jobs.append(dict(common, file=f'{lid}__{v2}__t1.wav', voice=v2, variant='directed', seed=303,
                         text=DIRECTED[lid], settings=s3))
# `speed` is a post-hoc time-stretch in mlx-audio (not a model control); the [very fast] tags did not speed y5 up.
y5 = next(l for l in LINES['lines'] if l['id'] == 'y5')
jobs.append(dict(line='y5', speaker='yi', ref=y5['say'], direction=y5['direction'], file='y5__yi__t4.wav', voice='yi',
                 variant='directed+speed', seed=303, text=DIRECTED['y5'], settings={'speed': 1.3}))
for dl in LINES['dialogues']:
    ref = ' '.join(t['text'] for t in dl['turns'])
    for n, seed in enumerate((404, 505, 606), 1):
        turns = [[BEST[t['speaker']], tx] for t, tx in zip(dl['turns'], DIALOGUE_TAGS[dl['id']])]
        jobs.append(dict(file=f"{dl['id']}__native-dialogue__t{n}.wav", line=dl['id'], speaker='both',
                         variant='native-dialogue-directed', seed=seed, turns=turns, ref=ref,
                         direction=dl['direction'], settings={}))
json.dump(jobs, open(Path(__file__).with_name('jobs.json'), 'w'), indent=1)
print(len(jobs), 'jobs')
