"""Build work/jobs.json: every audition line x 3 takes (restrained / pushed / directed) in the
main cast voice, the alt voice on 3 lines per character, and both dialogues as native
multi-speaker generations. DING is always [S1] after a YI [S2] prompt turn; YI single lines use the
reversed pair so the script always alternates speakers (Dia's own guideline; it drifts otherwise).
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
OUT = os.path.join(PKG, 'podcast', 'review', 'voices', 'dia')
L = json.load(open(os.path.join(PKG, 'podcast', 'review', 'voices', 'lines.json')))
lines = {l['id']: l for l in L['lines']}

DIRECTED = {
    'd1': "And I am Ding. (clears throat) Meat side. Cast for Mother Woo... by her own son.",
    'd2': "Hmm... I was cast... by a devoted son.",
    'd3': "No relation. (sighs)",
    'd4': "Five rituals! FIXED! Fewer divinations!",
    'd5': "The Royal Foundry. Bronze... for ancestors who notice.",
    'd6': "Both halves are welcome to lift me. (chuckle)",
    'y1': "Another ten days, another no disaster. The palace says it. The turtle says it. (laughs) Do we believe the turtle?",
    'y2': "Every one. I was the wine. (laughs)",
    'y3': "Thirteen thousand! (laughs) The generals still cry into me about it!",
    'y4': "The Joe! (laughs) Darling. Millet farmers.",
    'y5': "Side effects may include being buried for a very long time.",
    'y6': "The old diviners are FURIOUS, and they drink with ME!",
}
VARIANTS = [  # name, temp, cfg, use directed text
    ('restrained', 1.0, 3.0, False),
    ('pushed', 1.45, 4.0, False),
    ('directed', 1.3, 3.0, True),
]
VOICE = {'ding': ('cast-pair', 'cast-lewis'), 'yi': ('cast-pair-yd', 'cast-isabella')}
ALT = {'ding': ('alt-pair', 'alt-george'), 'yi': ('alt-pair-yd', 'alt-emma')}
ALT_LINES = ['d1', 'd3', 'd4', 'y1', 'y3', 'y4']

jobs = []
for lid, l in lines.items():
    v, vname = VOICE[l['speaker']]
    for t, (var, temp, cfg, dire) in enumerate(VARIANTS, 1):
        body = DIRECTED[lid] if dire else l['say']
        jobs.append(dict(file=f'{lid}__{vname}__t{t}.wav', line=lid, speaker=l['speaker'], voice=v,
                         vname=vname, variant=var, seed=10 * t + 101, temp=temp, cfg=cfg,
                         text='[S1] ' + body, ref=l['say']))
    if lid in ALT_LINES:
        v, vname = ALT[l['speaker']]
        jobs.append(dict(file=f'{lid}__{vname}__t1.wav', line=lid, speaker=l['speaker'], voice=v,
                         vname=vname, variant='directed', seed=131, temp=1.3, cfg=3.0,
                         text='[S1] ' + DIRECTED[lid], ref=l['say']))

X1 = "[S1] Brother follows brother. Tradition is very heavy. [S2] So are you. [S1] Thank you."
X1D = "[S1] Brother follows brother. Tradition is very heavy. [S2] (chuckle) So are you. [S1] (sighs) Thank you."
X2 = ("[S1] Five rituals! Fixed! Fewer divinations! [S2] The old diviners are furious, and they drink with me! "
      "[S1] Then they should eat more meat! [S2] Meat doesn't answer back! [S1] ... We're out of time.")
X2D = ("[S1] Five rituals! Fixed! Fewer divinations! [S2] The old diviners are FURIOUS, and they drink with me! "
       "[S1] Then they should eat more meat! [S2] Meat doesn't answer back! (laughs) [S1] (exhales) ... We're out of time.")
X2I = ("[S1] Five rituals! Fixed! Fewer divi- [S2] The old diviners are furious, and they drink with me! "
       "[S1] Then they should eat more- [S2] Meat doesn't answer back! [S1] ... We're out of time.")
REF1 = "Brother follows brother. Tradition is very heavy. So are you. Thank you."
REF2 = ("Five rituals! Fixed! Fewer divinations! The old diviners are furious, and they drink with me! "
        "Then they should eat more meat! Meat doesn't answer back! We're out of time.")
for lid, takes, ref in [
    ('x1', [('plain', X1, 1.2, 3.0, 'cast-pair', 'cast'), ('plain', X1, 1.3, 3.0, 'cast-pair', 'cast'),
            ('directed-nonverbal', X1D, 1.3, 3.0, 'cast-pair', 'cast'),
            ('directed-nonverbal', X1D, 1.3, 3.0, 'alt-pair', 'alt')], REF1),
    ('x2', [('plain', X2, 1.3, 3.0, 'cast-pair', 'cast'),
            ('directed-nonverbal', X2D, 1.3, 3.0, 'cast-pair', 'cast'),
            ('interrupting', X2I, 1.3, 3.0, 'cast-pair', 'cast'),
            ('directed-nonverbal', X2D, 1.3, 3.0, 'alt-pair', 'alt')], REF2)]:
    n = {}
    for i, (var, text, temp, cfg, v, vname) in enumerate(takes, 1):
        n[vname] = n.get(vname, 0) + 1
        jobs.append(dict(file=f'{lid}__{vname}__t{n[vname]}.wav', line=lid, speaker='both', voice=v,
                         vname=vname, variant=var, seed=100 + i, temp=temp, cfg=cfg, text=text, ref=ref))

for j in jobs:
    j['path'] = os.path.join(OUT, j['file'])
os.makedirs(os.path.join(HERE, 'work'), exist_ok=True)
jobs.sort(key=lambda j: (j['line'][0] != 'x', j['line']))  # dialogues first: the priority
json.dump(jobs, open(os.path.join(HERE, 'work', 'jobs.json'), 'w'), indent=1)
print(len(jobs), 'jobs')
