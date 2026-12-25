"""Train one machine, save it for the app, and let it write.  python3 make.py <data> <name> <model.json> [--H 21] [--e 9] [--doubles 4] [--secs 150] [--seeds 3]
The seed is chosen on dev. Samples are the first 20 of a fixed random stream, not a choice. Doubled words are simply repeated in `vocab`, which every existing tool accepts."""
import argparse
from lock import *; from baselines import *
A = argparse.ArgumentParser(); A.add_argument('data'); A.add_argument('name'); A.add_argument('out'); A.add_argument('--H', type=int, default=20); A.add_argument('--e', type=int, default=9); A.add_argument('--doubles', type=int, default=0); A.add_argument('--secs', type=float, default=150); A.add_argument('--seeds', type=int, default=3); A.add_argument('--a', type=float, default=10); A.add_argument('--samples', default=''); A = A.parse_args()
D = Data(A.data, A.name); V = D.V; none = ([4] * V, [4] * (V + 1)); ev = {p: D.events(D.units[p], *none) for p in D.units}; ru = D.events(D.runs, *none); C = Counts(V, ev['train'], ru, .02, (1, A.a, A.a, A.a)); ks, T = targets(D, C, ev['train'], ru); exe = compile_c(); say = open(A.samples, 'a') if A.samples else None
def P(*a): print(*a, flush=True); say and print(*a, file=say, flush=True)
def both(f, eps=None): o = {p: [f(tuple(e[:3])) for e in ev[p]] for p in ev}; o = {p: [x if isinstance(x, dict) else dict.fromkeys(x, 1) for x in q] for p, q in o.items()}; d = score_offers(o['dev'], ev['dev'], V); return d, score_offers(o['test'], ev['test'], V, d['eps']), score_offers(o['train'], ev['train'], V, d['eps'])
M = [(train(exe, V, ks, T, A.H, A.e, eps, A.secs, seed=s, extra=A.doubles), s, eps) for s, eps in zip(range(1, A.seeds + 1), (.1, .1, .15, .1, .1))]; R = [both(lambda c: offer(m, c, V)) for m, *_ in M]; b = int(np.argmin([r[0]['ppl'] for r in R])); m, seed, eps = M[b]; d, t, tr = R[b]
P(f'== {A.name}: {V - 1} words + full stop, {A.doubles} doubled, H {A.H}, e {A.e}, {crossings(m)} crossings used ({m["W1"].size + m["W2"].size} with the idle memory card); dev by seed', ' '.join('%.2f' % r[0]['ppl'] for r in R), 'test by seed', ' '.join('%.2f' % r[1]['ppl'] for r in R))
P('train %.2f dev %.2f test %.2f | test cover %.3f size %.2f' % (tr['ppl'], d['ppl'], t['ppl'], t['cover'], t['size']))
rows = crossings(m) // V; base = {}
rd = max(crossings(m) // (V + A.doubles), V + 1); tabs = [(f'table {rows} rows', lambda e: table(V, ks, T, rows, e)), ('bigram table', lambda e: table(V, ks, T, V + 1, e)), (f'marked table {max(rows, V + 1)} rows', lambda e: marked_table(V, ks, T, max(rows, V + 1), e))]
if A.doubles: tabs.append((f'doubled table {rd} rows', lambda e: doubled_table(V, ks, T, rd, e, A.doubles)))
for n, mk in tabs:
    fn, r = min(((f, both(f)) for f in map(mk, (.05, .1, .2) if V < 40 else (.1, .2))), key=lambda q: q[1][0]['ppl']); base[n] = fn; P('%-24s dev %.2f test %.2f cover %.3f size %.2f | combs / this %.3f [%.3f, %.3f]' % (n, r[0]['ppl'], r[1]['ppl'], r[1]['cover'], r[1]['size'], *interval(t['L'], r[1]['L'], ev['test'][:, 5])))
P('counts bigram test %.2f, trigram %.2f' % tuple(score_p([C.p(*e[:3], o) for e in ev['test']], ev['test'])['ppl'] for o in (2, 3)))
text = '\n'.join(' ' + ' '.join(map(str, q[:-1])) + ' ' for q in D.units['train'] + [r for r, _ in D.runs]); fresh = {i for i, u in enumerate(D.units['test']) if ' ' + ' '.join(map(str, u[:-1])) + ' ' not in text}; pickme = np.array([e[5] in fresh for e in ev['test']])
P(f'{len(fresh)} of {len(D.units["test"])} test lines are not even part of a longer training line. On those: combs %.2f, ' % np.exp(t['L'][pickme].mean()) + ', '.join('%s %.2f' % (n, np.exp(both(f)[1]['L'][pickme].mean())) for n, f in base.items()) + ', trigram counts %.2f' % np.exp(score_p([C.p(*e[:3], 3) for e in ev['test']], ev['test'])['L'][pickme].mean()))
def write(f, rng, top=24):
    h = [V]; dead = 0
    while len(h) <= top:
        o = f((h[-1], h[-2] if len(h) > 1 else V, V)); o = o if isinstance(o, dict) else dict.fromkeys(o, 1); w = sorted(o); p = np.array([o[x] for x in w], float); h.append(int(rng.choice(w, p=p / p.sum())))
        if h[-1] == V - 1: break
    return tuple(h[1:])
known = {p: {tuple(u) for u in D.units[p]} for p in D.units}; held = known['dev'] | known['test']; memo = {}
def cached(f, tag): return lambda c: memo.setdefault((tag, c), f(c))
def report(name, f, n=5000):
    f = cached(f, name); r = np.random.default_rng(1); W = [write(f, r) for _ in range(n)]; U = set(W); L = [len(w) - 1 for w in W]; P('%-24s %d lines written, %d different, mean %.1f words, %.1f%% cut off at 24 | word for word in the training books %.1f%%, only in held-out books %.1f%% (%d different lines of the %d held out)' % (name, n, len(U), np.mean(L), 100 * np.mean([w[-1] != V - 1 for w in W]), 100 * np.mean([w in known['train'] for w in W]), 100 * np.mean([w in held for w in W]), len(U & held), len(held))); return W
W = report('combs', lambda c: offer(m, c, V)); [report(k, f) for k, f in base.items()]; report('bigram, exact odds', lambda c: dict(enumerate(C.p(*c, 2)))); report('unigram, exact odds', lambda c: dict(enumerate(C.p(*c, 1))))
reach = {(h[i - 1] if i else V, h[i - 2] if i > 1 else V, V) for h in W for i in range(len(h))}; dead = [c for c in reach if not free(m, c).any()]; P(f'situations met while writing: {len(reach)}; nothing slides in {len(dead)} of them (the line ends there)')
P('first 20 lines written:'); [P('  ' + ' '.join(D.vocab[i] for i in w[:-1]) + ('' if w[-1] == V - 1 else ' ...') + ('   [in the training books]' if w in known['train'] else '   [in a held-out book]' if w in held else '')) for w in W[:20]]
R_ = random.Random(1); P('first 20 of the shuffled training lines, for comparison:'); u = [s for s, _ in D.D['train']]; R_.shuffle(u); [P('  ' + s) for s in u[:20]]
order = sorted(range(len(m['lab'])), key=lambda i: (m['lab'][i], i)); lab = [int(m['lab'][i]) for i in order]; Vb = len(lab); W2 = m['W2'][:, order]
E = [m['E'][i].tolist() for i in lab] + [m['E'][V].tolist()]; first = {l: lab.index(l) for l in range(V)} | {V: Vb}; fr = lambda c: [int(i) for i in np.flatnonzero(free(m, c)[order])]
pairs = sorted({k[:2] for k in ks if True}); ctx = [[[first[c], first[p], Vb], fr((c, p, V))] for c, p in pairs]
json.dump(dict(kind='lock', lang=A.name, vocab=[D.vocab[l] for l in lab], H=A.H, e=A.e, C=4, K=[4] * Vb, Q=[4] * (Vb + 1), E=E, W1=m['W1'].tolist(), W2=W2.tolist(), contexts=[c for c in ctx if c[1]]), open(A.out, 'w'), separators=(',', ':')); P('saved', A.out)
