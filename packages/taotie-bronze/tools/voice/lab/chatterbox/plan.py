#!/usr/bin/env python
"""Build the audition job list (jobs.json) from podcast/review/voices/lines.json.

  python plan.py > jobs.json

Takes per single line (best voice):
  orig-<spk> t1 restrained  exaggeration .35 / cfg .5
  orig-<spk> t2 pushed      exaggeration 1.2 / cfg .3
  orig-<spk> t3 directed    per-line exaggeration/cfg + punctuation
  turbo-<spk> t1/t2 directed  inline tags ([angry] [laugh] [advertisement] ...), two seeds
Second voice (orig directed + turbo directed) on 3 lines per character, the built-in
default voice on 2 lines per variant, and the dialogue turns (stitched by stitch.py).
"""
import json
from pathlib import Path

PKG = Path(__file__).resolve().parents[4]
LINES = json.load(open(PKG / 'podcast' / 'review' / 'voices' / 'lines.json'))
L = {l['id']: l for l in LINES['lines']}

RESTRAINED = dict(exaggeration=0.35, cfg_weight=0.5)
PUSHED = dict(exaggeration=1.2, cfg_weight=0.3)

# line -> (original: text, settings) , (turbo: text with tags)
DIRECTED = {
    'd1': (("And I am Ding. Meat side. Cast for Mother Woo... by her own son.", dict(exaggeration=0.7, cfg_weight=0.3)),
           "[dramatic] And I am Ding. Meat side. Cast for Mother Woo, by her own son."),
    'd2': (("I was cast... by a devoted son.", dict(exaggeration=0.4, cfg_weight=0.3)),
           "[clear throat] I was cast... by a devoted son."),
    'd3': (("No relation.", dict(exaggeration=0.25, cfg_weight=0.5)),
           "[sigh] No relation."),
    'd4': (("Five rituals! Fixed! Fewer divinations!", dict(exaggeration=1.3, cfg_weight=0.3)),
           "[angry] Five rituals! Fixed! Fewer divinations!"),
    'd5': (("The Royal Foundry. Bronze... for ancestors who notice.", dict(exaggeration=0.5, cfg_weight=0.3)),
           "[advertisement] The Royal Foundry. Bronze, for ancestors who notice."),
    'd6': (("Both halves are welcome... to lift me.", dict(exaggeration=0.6, cfg_weight=0.3)),
           "Both halves are welcome to lift me. [chuckle]"),
    'y1': (("Another ten days, another no disaster. The palace says it. The turtle says it. Do we believe the turtle?",
            dict(exaggeration=0.7, cfg_weight=0.5)),
           "[sarcastic] Another ten days, another no disaster. The palace says it. The turtle says it. Do we believe the turtle?"),
    'y2': (("Every one! I was the wine.", dict(exaggeration=0.9, cfg_weight=0.5)),
           "Every one. [chuckle] I was the wine."),
    'y3': (("Thirteen thousand! The generals still cry into me about it!", dict(exaggeration=1.1, cfg_weight=0.5)),
           "Thirteen thousand! [laugh] The generals still cry into me about it."),
    'y4': (("The Joe! Darling. Millet farmers.", dict(exaggeration=0.7, cfg_weight=0.5)),
           "[sarcastic] The Joe! Darling. [chuckle] Millet farmers."),
    'y5': (("Side effects may include being buried for a very long time.", dict(exaggeration=0.25, cfg_weight=0.8)),
           "[advertisement] Side effects may include being buried for a very long time."),
    'y6': (("The old diviners are furious, and they drink with me!", dict(exaggeration=1.3, cfg_weight=0.3)),
           "[angry] The old diviners are furious, and they drink with me!"),
}

VOICE = {'ding': 'ding', 'yi': 'yi'}
SECOND = {'ding': ('george', 'ding-george', ['d1', 'd4', 'd5']),
          'yi': ('emma', 'yi-emma', ['y1', 'y3', 'y6'])}


def job(file, variant, voice, text, ref, seed, settings, **extra):
    return dict(file=file, variant=variant, voice=voice, text=text, ref=ref, seed=seed,
                settings=settings, **extra)


def main():
    jobs = []
    for lid, l in L.items():
        spk, say = l['speaker'], l['say']
        v = VOICE[spk]
        (otext, oset), ttext = DIRECTED[lid]
        base = dict(line=lid, speaker=spk)
        jobs += [
            job(f'{lid}__orig-{spk}__t1.wav', 'original', v, say, say, 1, RESTRAINED, take='restrained', **base),
            job(f'{lid}__orig-{spk}__t2.wav', 'original', v, say, say, 2, PUSHED, take='pushed', **base),
            job(f'{lid}__orig-{spk}__t3.wav', 'original', v, otext, say, 3, oset, take='directed', **base),
            job(f'{lid}__turbo-{spk}__t1.wav', 'turbo', v, ttext, say, 1, dict(temperature=0.8), take='directed', **base),
            job(f'{lid}__turbo-{spk}__t2.wav', 'turbo', v, ttext, say, 2, dict(temperature=0.8), take='directed', **base),
        ]
        name, v2, lids = SECOND[spk]
        if lid in lids:
            jobs += [
                job(f'{lid}__orig-{name}__t1.wav', 'original', v2, otext, say, 3, oset, take='directed', **base),
                job(f'{lid}__turbo-{name}__t1.wav', 'turbo', v2, ttext, say, 1, dict(temperature=0.8), take='directed', **base),
            ]
    for lid in ('d1', 'y2'):
        l = L[lid]
        for variant, short in (('original', 'orig'), ('turbo', 'turbo')):
            jobs.append(job(f'{lid}__{short}-default__t1.wav', variant, 'default', l['say'], l['say'], 1,
                            dict(exaggeration=0.5, cfg_weight=0.5) if variant == 'original' else dict(temperature=0.8),
                            take='default-voice', line=lid, speaker=l['speaker']))
    # dialogue turns -> .turns/ (stitched later)
    TURN_O = {"So are you.": ("So are you.", dict(exaggeration=0.5, cfg_weight=0.5)),
              "...Thank you.":("Thank you.", dict(exaggeration=0.4, cfg_weight=0.3)),
              "...We're out of time.": ("We're out of time.", dict(exaggeration=0.3, cfg_weight=0.3))}
    TURN_T = {"...Thank you.": "[clear throat] Thank you.", "...We're out of time.": "[sigh] We're out of time.",
              "So are you.": "[sarcastic] So are you."}
    for d in LINES['dialogues']:
        for i, t in enumerate(d['turns']):
            spk, txt = t['speaker'], t['text']
            same = next((k for k, l in L.items() if l['text'] == txt), None)
            if same:
                (otext, oset), ttext = DIRECTED[same]
            else:
                otext, oset = TURN_O.get(txt, (txt, dict(exaggeration=1.2 if txt.endswith('!') else 0.6, cfg_weight=0.3)))
                ttext = TURN_T.get(txt, ('[angry] ' + txt) if txt.endswith('!') else txt)
            ref = txt.replace('...', '')
            base = dict(line=d['id'], speaker=spk, turn=i, take='dialogue-turn')
            jobs.append(job(f".turns/{d['id']}-{i}__orig.wav", 'original', VOICE[spk], otext, ref, 11 + i, oset, **base))
            jobs.append(job(f".turns/{d['id']}-{i}__turbo.wav", 'turbo', VOICE[spk], ttext, ref, 11 + i, dict(temperature=0.8), **base))
    # re-rolls after the objective checks (see README)
    REROLL = {'y6__orig-yi__t3.wav': (4, 'seed 3 had a loud 140 ms burst after the last word'),
              '.turns/x1-2__orig.wav': (21, 'seed 13 had a click before the word'),
              '.turns/x1-1__orig.wav': (61, 'seeds 12/22 (exaggeration .6, cfg .3) and 31/41/51 (.5/.5) added a vocal sound or garbled this 3-word line'),
              '.turns/x2-3__orig.wav': (23, 'seed 14 added a stray syllable after the line')}
    for j in jobs:
        if j['file'] in REROLL:
            j['seed'], j['reroll'] = REROLL[j['file']]
    print(json.dumps(jobs, indent=1))


if __name__ == '__main__':
    main()
