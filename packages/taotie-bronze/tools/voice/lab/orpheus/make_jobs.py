"""Build the audition job list for the bake-off (single lines + dialogue turns).

  python make_jobs.py > .work/final.json
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
LINES = os.path.join(HERE, '..', '..', '..', '..', 'podcast', 'review', 'voices', 'lines.json')

CAST = {'ding': ('leo', 'zac'), 'yi': ('leah', 'mia')}
QUANT = '4bit'

RESTRAINED = dict(temperature=0.45, top_p=0.8, repetition_penalty=1.1)
PUSHED = dict(temperature=0.9, top_p=0.95, repetition_penalty=1.2)
DIRECTED = dict(temperature=0.7, top_p=0.9, repetition_penalty=1.2)

# Directed text: emotive tags + punctuation written to hit each line's `direction`.
DIRECTED_TEXT = {
    'd1': ("And I am... Ding. Meat side. Cast for Mother Woo, by her own son.", {}),
    'd2': ("<sigh> ... I was cast... by a devoted son.", {}),
    'd3': ("<sigh> No relation.", dict(temperature=0.6)),
    # ALL-CAPS emphasis made the 4-bit model garble/spell words ("Bixed", "Sixth"); exclamation marks
    # + higher temperature carry the shouting instead.
    'd4': ("Five rituals! Fixed! Fewer divinations!", dict(temperature=0.8, top_p=0.95)),
    'd5': ("The Royal Foundry... Bronze, for ancestors who notice.", dict(temperature=0.55)),
    'd6': ("Both halves are welcome to lift me. <chuckle>", {}),
    'y1': ("Another ten days, another no disaster. The palace says it. The turtle says it. <chuckle> "
           "Do we believe the turtle?", {}),
    'y2': ("Every one. <chuckle> I was the wine.", {}),
    'y3': ("Thirteen thousand! <laugh> The generals still cry into me about it.", {}),
    'y4': ("The Joe! Darling. <chuckle> Millet farmers.", {}),
    'y5': ("Side effects may include being buried for a very long time.",
           dict(temperature=0.5, repetition_penalty=1.4)),  # higher rep penalty = faster delivery
    'y6': ("The old diviners are FURIOUS, and they drink with ME!", dict(temperature=0.9, top_p=0.95)),
}

# Dialogue turns get the same treatment; '...' openers become a beat of silence in the stitch.
TURN_TEXT = {
    ('x1', 0): ("Brother follows brother. Tradition is very heavy.", dict(temperature=0.55)),
    ('x1', 1): ("So are you.", {}),
    ('x1', 2): ("Thank you.", dict(temperature=0.6)),
    ('x2', 0): DIRECTED_TEXT['d4'],
    ('x2', 1): DIRECTED_TEXT['y6'],
    ('x2', 2): ("Then they should eat more MEAT!", dict(temperature=0.9, top_p=0.95)),
    ('x2', 3): ("Meat doesn't answer BACK!", dict(temperature=0.9, top_p=0.95)),
    ('x2', 4): ("<sigh> We're out of time.", dict(temperature=0.6)),
}


def job(name, sent, line, voice, variant, settings, seed, **extra):
    return dict(name=name, sent=sent, ref=line['text'], ref_say=line.get('say', line['text']),
                line=line['id'], speaker=line['speaker'], voice=voice, variant=variant,
                quant=QUANT, seed=seed, **settings, **extra)


def build():
    d = json.load(open(LINES))
    jobs = []
    for ln in d['lines']:
        a, b = CAST[ln['speaker']]
        lid = ln['id']
        dt, dset = DIRECTED_TEXT[lid]
        ds = {**DIRECTED, **dset}
        jobs += [
            job(f'{lid}__{a}__t1', ln['say'], ln, a, 'restrained', RESTRAINED, 101),
            job(f'{lid}__{a}__t2', ln['say'], ln, a, 'pushed', PUSHED, 102),
            job(f'{lid}__{a}__t3', dt, ln, a, 'directed', ds, 103),
            job(f'{lid}__{a}__t4', dt, ln, a, 'directed', ds, 104),
            job(f'{lid}__{b}__t1', dt, ln, b, 'directed', ds, 201),
            job(f'{lid}__{b}__t2', ln['say'], ln, b, 'pushed', PUSHED, 202),
        ]
    for x in d['dialogues']:
        for take in (1, 2):
            for i, t in enumerate(x['turns']):
                sent, s = TURN_TEXT[(x['id'], i)]
                ln = {'id': x['id'], 'speaker': t['speaker'], 'text': t['text'].lstrip('.'),
                      'say': t['text'].lstrip('.')}
                jobs.append(job(f"{x['id']}__turn{i}__t{take}", sent, ln, CAST[t['speaker']][0],
                                'directed', {**DIRECTED, **s}, 300 + 10 * take + i, turn=i, take=take))
    return jobs


if __name__ == '__main__':
    print(json.dumps(build(), indent=1))
