"""Jobs for one scene: python3 make_scene.py <script-id> <clip-id> [takes]
YI lines only; same prompt/settings as the cold open (07). Takes 1-3 send the line's `say`
(else `text`) as written; takes 4-5 send the VARIANT below when one is defined (a sparse
nonverbal where the emotion/react invites it, or '!' / CAPS for raised-voice lines) - words unchanged.
Writes scene/<clip-id>/jobs.json."""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
SETTINGS = dict(voice='alt-pair-yd', temp=1.2, top_p=0.95, cfg=3.0, cfg_top_k=35, prompt_peak=0.7)
VARIANT = {
    # No CAPS: Dia spells capitalised words out ('YOU' came back as 'Y O' / 'yo-yo').
    '06-crosstalk': {
        4: "Some, being you! Four legs, no lid, no fun!",
        6: "Don't start on the schedule!",
        8: "The old diviners are furious! And they drink with me!",
        10: "Meat doesn't answer back!!",
        16: "And whatever happens... nobody's going to blame the wine. (laughs)",
    },
    '03-foreign-desk': {
        3: "Thirteen thousand! The generals still cry into me about it. (laughs)",
        9: "Mostly arriving as captives. (sighs) Let's... not dwell.",
        11: "The Joe! Darling. Millet farmers. (laughs)",
    },
    '04-crack-report': {
        19: "Nothing could possibly, go wrong. (chuckle)",
    },
    '02-succession': {},
    '05-sponsor': {},
}


def build(script_id, clip_id, takes=5):
    sc = json.load(open(os.path.join(PKG, 'podcast', 'scripts', script_id + '.json')))
    out = os.path.join(PKG, 'podcast', 'clips', clip_id, 'takes', 'yi')
    os.makedirs(out, exist_ok=True)
    var = VARIANT.get(script_id, {})
    jobs = []
    for i, l in enumerate(sc['lines']):
        if l.get('speaker') != 'yi':
            continue
        say = l.get('say', l['text'])
        for t in range(1, takes + 1):
            body = var[i] if (i in var and t >= 4) else say
            # Mid-line '...' makes Dia emit EOS early (probe: 11/12 takes of '...whatever happens... nobody's'
            # stopped at the ellipsis). Take 3 keeps it as written; the others send a comma instead.
            if t != 3 and '...' in body.rstrip('. ')[:-1]:
                body = body.replace('... ', ', ').replace('...', ',')
            jobs.append(dict(idx=i, take=t, file=f'L{i:02d}__t{t}.wav', path=os.path.join(out, f'L{i:02d}__t{t}.wav'),
                             text='[S1] ' + body, ref=say, emotion=l.get('emotion', 'neutral'),
                             variant='variant' if body != say else 'as-written', seed=1000 * i + t, **SETTINGS))
    # overlap flag: a line overlaps the previous speaker when the PREVIOUS line's gap is negative
    for j in jobs:
        prev = sc['lines'][j['idx'] - 1] if j['idx'] > 0 else {}
        j['overlap'] = prev.get('gap', 0) < 0
        j['speed_hint'] = sc['lines'][j['idx']].get('speed')
    d = os.path.join(HERE, clip_id)
    os.makedirs(d, exist_ok=True)
    json.dump(jobs, open(os.path.join(d, 'jobs.json'), 'w'), indent=1)
    return jobs


if __name__ == '__main__':
    j = build(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 5)
    print(len(j), 'jobs')
