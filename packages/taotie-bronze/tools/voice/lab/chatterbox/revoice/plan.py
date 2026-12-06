#!/usr/bin/env python
"""Job lists for re-voicing Dia's YI picks (cold open 07) through Chatterbox.

  python3 plan.py      -> work/vc.json, work/clone-original.json, work/clone-turbo.json, work/lines.json

Methods / output folders (podcast/clips/07-cold-open-mixed/takes/yi-cbx-<method>/L<ii>__t<n>.wav):
  vc-emma      VC to the Kokoro bf_emma clip Dia was prompted with
  vc-dia       VC to Dia's own YI (refs/yi-dia.wav = L04 + L01 + L08 picks; first 10 s used)
  vc-isabella  VC to the show's Kokoro bf_isabella cast clip (../refs/yi-isabella.wav)
     VC takes: t1 = S3Gen 10 steps, cfg_rate 0.7 (default, chosen after the probe), seed 0;
               t2 = same, seed 1 (flow-noise variation); t3 = cfg_rate 1.0 (pushed to target)
  clone        Chatterbox 0.5B TTS, reference = refs/yi-dia.wav. t1/t2 exaggeration .5 cfg .5
               (seeds 1, 2), t3 exaggeration .8 cfg .3 (seed 3)
  turbo-clone  Chatterbox-Turbo TTS, same reference, temperature .8, seeds 1-3; line 4 gets
               "[laugh]" at the end (t1, t2) or "[chuckle]" (t3) where Dia laughed
"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
PKG = HERE.parents[4]
TAKES = PKG / 'podcast/clips/07-cold-open-mixed/takes'
SRC = TAKES / 'yi'
WORK = HERE / 'work'

TARGETS = {
    'emma': PKG / 'podcast/review/auditions/yi-line--bf_emma--raw.wav',
    'dia': HERE / 'refs/yi-dia.wav',
    'isabella': HERE.parent / 'refs/yi-isabella.wav',
}


def main():
    WORK.mkdir(exist_ok=True)
    picks = json.load(open(SRC / 'picks.json'))
    script = json.load(open(PKG / 'podcast/scripts/07-cold-open-mixed.json'))['lines']
    lines = {}
    for k, v in picks['lines'].items():
        i = int(k)
        say = script[i].get('say', script[i]['text'])
        lines[i] = dict(line=i, src=str(SRC / v['pick']), say=say, text=script[i]['text'],
                        emotion=script[i].get('emotion'), dia_sent=v['sent'])
    json.dump(lines, open(WORK / 'lines.json', 'w'), indent=1)
    vc = []
    for name, tgt in TARGETS.items():
        for i, l in lines.items():
            for t, (seed, cfg) in enumerate([(0, 0.7), (1, 0.7), (0, 1.0)], 1):
                vc.append(dict(src=l['src'], out=str(TAKES / f'yi-cbx-vc-{name}' / f'L{i:02d}__t{t}.wav'),
                               target=str(tgt), decoder='s3gen', steps=10, cfg_rate=cfg, seed=seed,
                               line=i, method=f'vc-{name}', take=t))
    json.dump(vc, open(WORK / 'vc.json', 'w'), indent=1)
    co, ct = [], []
    for i, l in lines.items():
        for t, (seed, st) in enumerate([(1, dict(exaggeration=0.5, cfg_weight=0.5)),
                                        (2, dict(exaggeration=0.5, cfg_weight=0.5)),
                                        (3, dict(exaggeration=0.8, cfg_weight=0.3))], 1):
            co.append(dict(out=str(TAKES / 'yi-cbx-clone' / f'L{i:02d}__t{t}.wav'), variant='original',
                           voice=str(TARGETS['dia']), text=l['say'], seed=seed, settings=st, line=i,
                           method='clone', take=t))
        for t, seed in enumerate([1, 2, 3], 1):
            txt = l['say']
            if i == 4:
                txt += ' [laugh]' if t < 3 else ' [chuckle]'
            ct.append(dict(out=str(TAKES / 'yi-cbx-turbo-clone' / f'L{i:02d}__t{t}.wav'), variant='turbo',
                           voice=str(TARGETS['dia']), text=txt, seed=seed, settings=dict(temperature=0.8),
                           line=i, method='turbo-clone', take=t))
    json.dump(co, open(WORK / 'clone-original.json', 'w'), indent=1)
    json.dump(ct, open(WORK / 'clone-turbo.json', 'w'), indent=1)
    print(len(vc), len(co), len(ct))


if __name__ == '__main__':
    main()
