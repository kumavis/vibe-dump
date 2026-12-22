"""Train the voices that ship: one set of cards, one comb B, one comb C per voice.
  python3 tools/train/voices/make.py outdir [--voices gloomy,silly,haiku,lullaby] [--seconds 300] [--seeds 1,2,3] [--bits 9] [--hidden 20] [--own-b]
--own-b: a comb B for every voice as well. Then 12 hidden bars are enough and the board is shorter, but B and C must be swapped together.
Add a voice later without reprinting a card (new comb B and C; E comes from the old model):
  python3 tools/train/voices/make.py outdir --voices lullaby --cards src/models/voice-gloomy.json"""
import argparse
from lab import *
P = argparse.ArgumentParser(); P.add_argument('out')
for n, d in (('voices', 'gloomy,silly,haiku,lullaby'), ('seconds', '300'), ('seeds', '1,2,3'), ('bits', '9'), ('hidden', '20'), ('cards', '')): P.add_argument('--' + n, default=d)
P.add_argument('--own-b', action='store_true'); P = P.parse_args(); names = P.voices.split(','); build(); best = None
old = json.load(open(P.cards)) if P.cards else None; e = old['e'] if old else int(P.bits); g = list(range(len(names))) if P.own_b else [0] * len(names)
if old: assert (old['vocab'], old['K'], old['Q']) == (VOCAB, K, Q), 'these cards belong to other words'
for seed in map(int, P.seeds.split(',')):
    E, A, B, log = train(names, g, float(P.seconds), seed, e=e, H=len(old['W2']) if old else int(P.hidden), E=old and old['E']); r = [judge(n, E, A[g[i]], B[i]) for i, n in enumerate(names)]; bad = sum(q['wrong'] + q['stuck'] for q in r); share = [q['poems'] / q['of'] for q in r]
    print(log, '|', ' '.join(f"{n} wrong {q['wrong']} dead ends {q['stuck']} missed {q['missed']}/{q['legal']} poems {q['poems']}/{q['of']}" for n, q in zip(names, r)), flush=True)
    if best is None or (-bad, min(share) + sum(share) / len(share)) > best[0]: best = (-bad, min(share) + sum(share) / len(share)), E, A, B
_, E, A, B = best # comb B gets a tooth at every crossing, so that any comb C fits it
for i, n in enumerate(names): save(os.path.join(P.out, f'voice-{n}.json'), model(n, E, A[g[i]], B[i], teeth=[[1] * V for _ in range(len(B[i]))]))
