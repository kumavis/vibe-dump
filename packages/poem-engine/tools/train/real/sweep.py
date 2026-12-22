"""How does a comb machine of H hidden bars compare with a look-up table of the same number of crossings?  python3 sweep.py <data> <name> <out.json> --H 4 8 16 [--secs 40] [--e 9] [--doubles 0] [--marks 1]"""
import argparse
from lock import *; from baselines import *
A = argparse.ArgumentParser(); A.add_argument('data'); A.add_argument('name'); A.add_argument('out'); A.add_argument('--H', type=int, nargs='+'); A.add_argument('--e', type=int, default=9); A.add_argument('--secs', type=float, default=40); A.add_argument('--a', type=float, default=10); A.add_argument('--doubles', type=int, default=0); A.add_argument('--marks', type=int, default=1); A = A.parse_args()
D = Data(A.data, A.name); V = D.V; none = ([4] * V, [4] * (V + 1)); ev = {p: D.events(D.units[p], *none) for p in D.units}; ru = D.events(D.runs, *none); C = Counts(V, ev['train'], ru, .02, (1, A.a, A.a, A.a)); ks, T = targets(D, C, ev['train'], ru); exe = compile_c(); out = []
def both(f):
    o = {p: [f(tuple(e[:3])) for e in ev[p]] for p in ('dev', 'test')}; o = {p: [x if isinstance(x, dict) else dict.fromkeys(x, 1) for x in q] for p, q in o.items()}; d = score_offers(o['dev'], ev['dev'], V); return d, score_offers(o['test'], ev['test'], V, d['eps'])
for H in A.H:
    cr = (2 * A.e + V) * H; R = max(1, round(cr / V)); a = min((both(offer_fn) for offer_fn in (table(V, ks, T, R, e) for e in (.1, .15, .2, .3))), key=lambda q: q[0]['ppl'])
    b = min((both(lambda c: offer(m, c, V)) for m in (train(exe, V, ks, T, H, A.e, e, A.secs, seed=s, extra=A.doubles, tickets=A.marks) for s, e in ((1, .1), (2, .1), (3, .15)))), key=lambda q: q[0]['ppl']); q = interval(b[1]['L'], a[1]['L'], ev['test'][:, 5])
    out.append(dict(H=H, crossings=cr, rows=R, table=a[1]['ppl'], combs=b[1]['ppl'], ratio=q)); json.dump(out, open(A.out, 'w'))
    print('%s H %d crossings %d (+%d for doubles) | table of %d rows: dev %.2f test %.2f cover %.3f size %.2f | combs: dev %.2f test %.2f cover %.3f size %.2f | ratio %.3f [%.3f, %.3f]' % (A.name, H, cr, A.doubles * H, R, a[0]['ppl'], a[1]['ppl'], a[1]['cover'], a[1]['size'], b[0]['ppl'], b[1]['ppl'], b[1]['cover'], b[1]['size'], *q), flush=True)
