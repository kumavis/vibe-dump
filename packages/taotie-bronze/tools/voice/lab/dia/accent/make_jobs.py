"""Mandarin-accent coverage jobs: six audition lines x 3 takes for the best accented prompt per character.
t1, t2 = the `say` text (two seeds); t3 = the directed text from the audition bake-off (one sparse cue).
Writes accent/jobs.json; WAVs go straight into podcast/review/voices/dia/."""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
OUT = os.path.join(PKG, 'podcast', 'review', 'voices', 'dia')
lines = {l['id']: l for l in json.load(open(os.path.join(PKG, 'podcast', 'review', 'voices', 'lines.json')))['lines']}
DIRECTED = {  # same cues as the audition takes, with '...' handled as in the scenes (comma mid-line)
    'd1': "And I am Ding. (clears throat) Meat side. Cast for Mother Woo, by her own son.",
    'd2': "... I was cast, (clears throat) by a devoted son.",
    'd3': "No relation. (sighs)",
    'd4': "Five rituals! Fixed! Fewer divinations!",
    'd5': "The Royal Foundry. Bronze, for ancestors who notice.",
    'd6': "Both halves are welcome to lift me. (chuckle)",
    'y1': "Another ten days, another no disaster. The palace says it. The turtle says it. Do we believe the turtle? (laughs)",
    'y2': "Every one. I was the wine. (laughs)",
    'y3': "Thirteen thousand! (laughs) The generals still cry into me about it!",
    'y4': "The Joe! Darling. Millet farmers. (laughs)",
    'y5': "Side effects may include being buried for a very long time.",
    'y6': "The old diviners are furious! And they drink with me!",
}
EMOTION = {'d1': 'smug', 'd2': 'deadpan', 'd3': 'deadpan', 'd4': 'angry', 'd5': 'neutral', 'd6': 'smug',
           'y1': 'neutral', 'y2': 'smug', 'y3': 'delighted', 'y4': 'smug', 'y5': 'deadpan', 'y6': 'angry'}
VOICES = {
    'yi': [('zhk-yi-xiaoxiao', 'zh-kxiaoxiao', 'zh · Dia prompted with Kokoro zf_xiaoxiao speaking English'),
           ('zhk-yi-xiaoni', 'zh-kxiaoni', 'zh · Dia prompted with Kokoro zf_xiaoni speaking English')],
    'ding': [('zhf-ding', 'zh-fishA', 'zh · Dia prompted with Fish S2 Mandarin voice A speaking English')],
}
jobs = []
for lid, l in lines.items():
  for preset, slug, vname in VOICES[l['speaker']]:
    for t in (1, 2, 3) + ((4, 5) if lid == 'd4' else ()):
        body = DIRECTED[lid] if t == 3 else l['say']  # d4 t4-t5: extra plain takes (t1-t3 all left the voice when shouting)
        jobs.append(dict(idx=lid, take=t, file=f'{lid}__{slug}__t{t}.wav', path=os.path.join(OUT, f'{lid}__{slug}__t{t}.wav'),
                         speaker=l['speaker'], voice=preset, vname=vname, variant='directed' if t == 3 else 'as-written',
                         text='[S1] ' + body, ref=l['say'], emotion=EMOTION[lid], seed=7000 + 10 * int(lid[1]) + t,
                         temp=1.2, top_p=0.95, cfg=3.0, cfg_top_k=35, prompt_peak=0.7))
json.dump(jobs, open(os.path.join(HERE, 'jobs.json'), 'w'), indent=1)
print(len(jobs), 'jobs')
