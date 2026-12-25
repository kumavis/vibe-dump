"""python3 compare.py <data folder> <name> <out.json> [--H 20] [--e 9] [--secs 60] [--seeds 3] [--quick]
Everything is chosen on dev. Test is looked at once, for the final table."""
import argparse, time
from lock import *; from baselines import *
A = argparse.ArgumentParser(); A.add_argument('data'); A.add_argument('name'); A.add_argument('out'); A.add_argument('--H', type=int, default=20); A.add_argument('--e', type=int, default=9); A.add_argument('--secs', type=float, default=60); A.add_argument('--tune', type=float, default=15); A.add_argument('--seeds', type=int, default=3)
A = A.parse_args(); D = Data(A.data, A.name); V = D.V; none = ([4] * V, [4] * (V + 1)); ev = {p: D.events(D.units[p], *none) for p in D.units}; ru = D.events(D.runs, *none); exe = compile_c(); t0 = time.time()
best = None
for lam in (0, .005, .02, .05):
    for a in (2, 5, 10, 20):
        C = Counts(V, ev['train'], ru, lam, (1, a, a, a)); s = score_p([C.p(*e[:3], 3) for e in ev['dev']], ev['dev'])['ppl']
        if best is None or s < best[0]: best = s, lam, a, C
_, lam, a, C = best; print(f'{A.name}: count model lam {lam} a {a}', {p: len(e) for p, e in ev.items()}, flush=True); ks, T = targets(D, C, ev['train'], ru); EPS = (.05, .1, .15, .2, .3); rows = []; keep = {}
def add(name, cross, fn=None, p=None, note=''):
    """fn: context -> offer {word: marks} ; p: context -> probabilities"""
    r = dict(name=name, crossings=cross, note=note)
    if fn:
        d, t = ([fn(tuple(e[:3])) for e in ev[q]] for q in ('dev', 'test')); d, t = ([x if isinstance(x, dict) else dict.fromkeys(x, 1) for x in o] for o in (d, t)); sd = score_offers(d, ev['dev'], V); st = score_offers(t, ev['test'], V, sd['eps'])
    else: sd = score_p([p(tuple(e[:3])) for e in ev['dev']], ev['dev']); st = score_p([p(tuple(e[:3])) for e in ev['test']], ev['test'])
    keep[name] = st['L']; r |= {'dev': sd['ppl'], **{k: v for k, v in st.items() if k != 'L'}}; rows.append(r); print('%-44s %6s | dev %.2f test %.2f%s %s' % (name, cross, r['dev'], r['ppl'], ' cover %.3f size %.2f' % (r['cover'], r['size']) if fn else '', note), flush=True)
def dev_offers(fn): o = [fn(tuple(e[:3])) for e in ev['dev']]; return score_offers([x if isinstance(x, dict) else dict.fromkeys(x, 1) for x in o], ev['dev'], V)['ppl']
def pick(make): return min(((dev_offers(f), i, f) for i, f in enumerate(make(x) for x in EPS)), key=lambda q: q[:2])[2]
cr = (2 * A.e + V) * A.H
add('uniform over all words', 0, p=lambda c: np.full(V, 1 / V)); add('counts: unigram', '', p=lambda c: C.p(*c, 1)); add('counts: bigram', '', p=lambda c: C.p(*c, 2)); add('counts: trigram', '', p=lambda c: C.p(*c, 3))
add('offer: unigram (one row)', V, pick(lambda e: lambda c, s=best_set(C.p(0, 0, 0, 1), e): s))
Rw = cr // V
add(f'offer: table, same crossings ({Rw} rows)', Rw * V, pick(lambda e: table(V, ks, T, Rw, e))); add(f'offer: bigram table ({V + 1} rows)', (V + 1) * V, pick(lambda e: table(V, ks, T, V + 1, e))); add(f'offer: trigram table', len({k[:2] for k in ks}) * V, pick(lambda e: lambda c: best_set(C.p(*c, 3), e)))
if Rw > V: add(f'offer: table with marks, {Rw} rows', Rw * V, pick(lambda e: marked_table(V, ks, T, Rw, e)))
Rd = max(((2 * A.e + V + 4) * A.H) // (V + 4), V + 1); add(f'offer: table with 4 doubles, {Rd} rows', Rd * (V + 4), min(((dev_offers(f), i, f) for i, f in enumerate(doubled_table(V, ks, T, Rd, x) for x in (.1, .2))), key=lambda q: q[:2])[2])
add('offer: bigram table with marks', (V + 1) * V, pick(lambda e: marked_table(V, ks, T, V + 1, e)))
N = [net(V, ev['train'], ru, .02, ev['dev'], A.H, s, steps=3000 if V < 40 else 1500) for s in range(3 if V < 40 else 1)]; N = min(N, key=lambda n: score_p([n[0](e[:3]) for e in ev['dev']], ev['dev'])['ppl']); add(f'neural net, free weights, {A.H} hidden', N[1], p=N[0]); add('offer: from that neural net', N[1], pick(lambda e: lambda c: best_set(N[0](c), e)))
B = [counting(V, ks, T, A.H, A.e, s, steps=4000 if V < 40 else 2000) for s in range(3 if V < 40 else 1)]; soft = lambda b: lambda c: (lambda z: z / z.sum())(np.exp((b[0][c[0], c[1]] - b[0][c[0], c[1]].max()) * b[1])); b = min(B, key=lambda b: score_p([soft(b)(e[:3]) for e in ev['dev']], ev['dev'])['ppl'])
add('counting machine, ideal softmax', cr, p=soft(b))
best = None
for B0 in B:
    for m in (0, 1, 2, 3):
        f = lambda c, m=m, G=B0[0]: set(np.flatnonzero(G[c[0], c[1]] >= G[c[0], c[1]].max() - m).tolist()); s = dev_offers(f)
        if best is None or s < best[0]: best = s, f, m
add(f'counting machine, offer = within {best[2]} of fullest', cr, best[1])
rng = np.random.default_rng(0); memo = {}; best = None
def sprinkle(c, n, G, i):
    k = (c[0], c[1], n, i)
    if k not in memo: x = G[c[0], c[1]] + rng.multinomial(n, [1 / V] * V, 3000) + rng.random((3000, V)) * .01; q = np.bincount(x.argmax(1), minlength=V) / 3000; memo[k] = q
    return memo[k]
for i, B0 in enumerate(B):
    for n in (5, 11, 20, 40):
        for mix in (.02, .05, .1, .2):
            f = lambda c, n=n, mix=mix, G=B0[0], i=i: (1 - mix) * sprinkle(c, n, G, i) + mix / V; s = score_p([f(e[:3]) for e in ev['dev']], ev['dev'])['ppl']
            if best is None or s < best[0]: best = s, f, n
add(f'counting machine, {best[2]} loose balls', cr, p=best[1])
models = {}
for tag, tk, ex in (('combs, one mark per word', 1, 0), ('combs, 1 to 3 marks per word', 3, 0), ('combs, one mark, 4 words on two bars', 1, 4)):
    e = min(((train(exe, V, ks, T, A.H, A.e, x, A.tune, seed=9, tickets=tk, extra=ex), x) for x in (.1, .2, .3)), key=lambda q: dev_offers(lambda c: offer(q[0], c, V)))[1]
    M = [train(exe, V, ks, T, A.H, A.e, e, A.secs, seed=s, tickets=tk, extra=ex) for s in range(1, A.seeds + 1)]; dv = [dev_offers(lambda c: offer(m, c, V)) for m in M]; m = M[int(np.argmin(dv))]
    ts = [score_offers([offer(q, tuple(x[:3]), V) for x in ev['test']], ev['test'], V, .25)['ppl'] for q in M]; add(tag, crossings(m), lambda c: offer(m, c, V), note=f'eps {e}; {A.seeds} seeds dev ' + ' '.join('%.2f' % x for x in dv) + ' test ' + ' '.join('%.2f' % x for x in ts)); models[tag] = m
unit = ev['test'][:, 5]; ratios = {}
for a_ in models:
    for b_ in [r['name'] for r in rows if r['name'].startswith(('offer: table', 'offer: bigram', 'offer: trigram', 'counts: bigram', 'counting', 'offer: from'))]: q = interval(keep[a_], keep[b_], unit); ratios[f'{a_} / {b_}'] = q; print('%-90s %.3f [%.3f, %.3f]' % (a_ + ' / ' + b_, *q))
json.dump(dict(rows=rows, ratios=ratios, lam=lam, a=a, models={k: {x: (y.tolist() if hasattr(y, 'tolist') else y) for x, y in m.items()} for k, m in models.items()}), open(A.out, 'w')); print('%.0f s' % (time.time() - t0))
