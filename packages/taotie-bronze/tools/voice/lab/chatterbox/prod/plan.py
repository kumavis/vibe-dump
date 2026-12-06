#!/usr/bin/env python
"""YI production takes for clips 21-24 with the chosen voice "Chatterbox · clone of bf_emma".

  python3 plan.py 23-after-hours [21-explainer ...]   -> work/<clip>.json

Voice (identical to the audition row the user picked; re-render of y1/y6 was bit-identical):
  model     Chatterbox 0.5B original (chatterbox-tts 0.1.7, ResembleAI/chatterbox t3_cfg.pt fp16 ->
            fp32, s3gen.safetensors), torch MPS
  reference tools/voice/lab/chatterbox/refs/yi-emma.wav (Kokoro bf_emma: yi-line raw + 0.45 s +
            ding-line raw, 24 kHz, 11.75 s)
  base      cfg_weight 0.5, temperature 0.8, min_p .05, repetition_penalty 1.2 (defaults)
  exaggeration by the line's emotion: neutral/skeptical .5, conspiratorial .55, delighted .7,
            panicked/angry .8  (audition rows used .7-1.3; kept <= .95 to hold pitch and identity)
Takes: t1-t3 base exaggeration (seeds 1-3), t4 base +.15 (seed 4), t5 base -.15 (seed 5);
lines of four words or fewer get t6-t8 at base (seeds 6-8) because short lines grow stray syllables.
Text: `say` if present, else `text`, words unchanged. Special cases are listed in SPECIAL.
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
PKG = HERE.parents[4]
REF = HERE.parent / 'refs' / 'yi-emma.wav'
EXAG = {'neutral': 0.5, 'skeptical': 0.5, 'conspiratorial': 0.55, 'delighted': 0.7, 'panicked': 0.8, 'angry': 0.8}

# (clip, line index) -> dict(sent=..., note=..., splitAt=..., cutAfter=...)
SPECIAL = {
    ('23-after-hours', 5): dict(sent="That's not what the boy said. He called you a fancy pot.",
                                splitAt='fancy p|ot',
                                note="Recorded as the whole sentence; the mix cuts it inside 'pot' at the torch sweep "
                                     "(splitAt) and plays the tail ('ot') after the freeze."),
    ('23-after-hours', 7): dict(sent='A fancy pot, Ding.',
                                note="Remainder sentence only; the 'ot' fragment comes from L05's take (see its splitAt)."),
}


def words(s):
    return [w for w in s.replace('—', ' ').replace('...', ' ').split() if any(c.isalnum() for c in w)]


def main():
    for clip in sys.argv[1:]:
        d = json.load(open(PKG / 'podcast/scripts' / f'{clip}.json'))
        jobs = []
        for i, l in enumerate(d['lines']):
            if l.get('speaker') != 'yi':
                continue
            sp = SPECIAL.get((clip, i), {})
            sent = sp.get('sent', l.get('say', l.get('text')))
            base = EXAG.get(l.get('emotion', 'neutral'), 0.55)
            takes = [(1, base), (2, base), (3, base), (4, round(base + 0.15, 2)), (5, round(base - 0.15, 2))]
            if len(words(sent)) <= 4:
                takes += [(6, base), (7, base), (8, base)]
            for n, x in takes:
                jobs.append(dict(file=f'L{i:02d}__t{n}.wav', variant='original', voice=str(REF), text=sent,
                                 ref=sent, seed=n, settings=dict(exaggeration=x, cfg_weight=0.5),
                                 clip=clip, line=i, emotion=l.get('emotion'), script_text=l.get('text'),
                                 **{k: v for k, v in sp.items() if k != 'sent'}))
        (HERE / 'work').mkdir(exist_ok=True)
        json.dump(jobs, open(HERE / 'work' / f'{clip}.json', 'w'), indent=1, ensure_ascii=False)
        print(clip, len(jobs), 'takes')


if __name__ == '__main__':
    main()
