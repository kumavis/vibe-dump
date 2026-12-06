#!/usr/bin/env python
"""Re-voice Dia's YI performance (07-cold-open-mixed) with S2 Pro.

  python3 vc.py clone     -> vc-clone-jobs.json   (method 1: one reference built from Dia picks)
  python3 vc.py perline   -> vc-perline-jobs.json (method 2: each line referenced by Dia's own take of it)
  .venv/bin/python synth.py --jobs vc-clone-jobs.json --out <clip>/takes/yi-fish-clone
Dia source (read only): podcast/clips/07-cold-open-mixed/takes/yi/picks.json
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent
PKG = HERE.parents[3]
CLIP = PKG / 'podcast/clips/07-cold-open-mixed'
DIA = CLIP / 'takes/yi'
PICKS = json.load(open(DIA / 'picks.json'))
SCRIPT = json.load(open(PKG / 'podcast/scripts/07-cold-open-mixed.json'))['lines']
REF_LINES = ['1', '8', '10', '2']  # longest clean picks without the laugh, exact transcripts
TAGS = {  # script emotion -> S2 inline tag (t2/t3)
    'skeptical': '[skeptical]', 'conspiratorial': '[conspiratorial, low voice]', 'delighted': '[delighted]',
    'deadpan': '[deadpan]', 'neutral': '', }


def dia_text(i):
    """The words Dia spoke (its `sent` minus speaker tag and the (laughs) cue)."""
    return PICKS['lines'][i]['sent'].replace('[S1]', '').replace('(laughs)', '').strip()


def build_ref():
    out = HERE / 'refs' / 'dia-yi'
    out.mkdir(parents=True, exist_ok=True)
    parts, texts, sr0 = [], [], None
    for i in REF_LINES:
        x, sr = sf.read(DIA / PICKS['lines'][i]['pick'], dtype='float32')
        sr0 = sr0 or sr
        assert sr == sr0
        parts += [x, np.zeros(int(0.35 * sr), np.float32)]
        texts.append(dia_text(i))
    y = np.concatenate(parts[:-1])
    sf.write(out / 'dia-yi-ref.wav', y, sr0, subtype='PCM_16')
    text = ' '.join(texts)
    json.dump({'wav': 'dia-yi-ref.wav', 'text': text, 'from': [PICKS['lines'][i]['pick'] for i in REF_LINES],
               'seconds': round(len(y) / sr0, 2)}, open(out / 'dia-yi-ref.json', 'w'), indent=1)
    return str(out / 'dia-yi-ref.wav'), text


def line_texts(i):
    t = dia_text(i)
    emo = PICKS['lines'][i]['emotion']
    tag = TAGS.get(emo, f'[{emo}]')
    laugh = ' [laughing]' if i == '4' else ''
    v = 'tagged' if tag else 'plain'
    return [('plain', t + laugh, 1), (v, f'{tag} {t}{laugh}'.strip(), 2), (v, f'{tag} {t}{laugh}'.strip(), 3)]


def clone():
    ref = build_ref()
    jobs = []
    for i in PICKS['lines']:
        for n, (var, text, seed) in enumerate(line_texts(i), 1):
            jobs.append(dict(file=f'L{int(i):02d}__t{n}.wav', voice='dia-yi', refs={'dia-yi': list(ref)}, text=text,
                             ref=dia_text(i), seed=100 * int(i) + n, line=i, variant=var, pad=0.06,
                             dia_pick=PICKS['lines'][i]['pick'], settings={}))
    json.dump(jobs, open(HERE / 'vc-clone-jobs.json', 'w'), indent=1)
    print(len(jobs))


def perline():
    jobs = []
    for i in PICKS['lines']:
        w = str(DIA / PICKS['lines'][i]['pick'])
        t = dia_text(i)
        laugh = ' [laughing]' if i == '4' else ''
        for n in (1, 2, 3):
            name = f'dia-L{i}'
            jobs.append(dict(file=f'L{int(i):02d}__t{n}.wav', voice=name, refs={name: [w, t]}, text=t + laugh,
                             ref=t, seed=100 * int(i) + n, line=i, variant='perline-ref', pad=0.06,
                             dia_pick=PICKS['lines'][i]['pick'], settings={}))
    json.dump(jobs, open(HERE / 'vc-perline-jobs.json', 'w'), indent=1)
    print(len(jobs))


if __name__ == '__main__':
    {'clone': clone, 'perline': perline}[sys.argv[1]]()
