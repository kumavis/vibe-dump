"""Hidden bars and word bars for a way of looking back.   python3 combs.py poems.json out.json --look keys.json|none|kinds [--hidden 20] [--code 7] [--seconds 60] [--seed 1] [--score combs.json: only score these combs with their own keys] [--mute "old gray": words that lose their pins]
none: nothing is looked up. kinds: a memory picked by hand (a creature and "who" recall the last verb, a verb and "the" the last creature), as in the older machines. keys.json: what attend.py learned.
A small free network first learns next-word odds from (newest, before, found) on the training poems; ../real/soft.c then searches whole-tooth combs whose free words match those odds. Same sizes and same search for all three."""
import argparse, collections, json, math, os, subprocess, tempfile, torch, torch.nn as nn, torch.nn.functional as F
A = argparse.ArgumentParser(); A.add_argument('poems'); A.add_argument('out'); A.add_argument('--look', default='none'); A.add_argument('--score'); A.add_argument('--mute', default='')
for n, d in (('hidden', 20), ('code', 7), ('seconds', 60), ('seed', 1), ('own', 1500)): A.add_argument('--' + n, type=int, default=d)
A = A.parse_args(); torch.manual_seed(A.seed); torch.set_num_threads(1); here = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(A.poems)); vocab = D['vocab']; V = len(vocab); no = {w: i for i, w in enumerate(vocab)}
if A.look == 'none' and not A.score: find = lambda c: [V]
elif A.look == 'kinds':
    WHO, DO = ({no[w] for w in s.split()} for s in ('fox crow moth owl hare wolf frog', 'sleeps sings waits falls fades calls burns drifts')); find = lambda c: [next((x for x in reversed(c[:-1]) if x in (DO if c[-1] in WHO | {no['who']} else WHO)), V)] if c and c[-1] in WHO | DO | {no['who'], no['the']} else [V]
else:
    ready = A.score and json.load(open(A.score)); m = {**ready['look'], 'vocab': ready['vocab']} if ready else json.load(open(A.look)); assert m['vocab'] == vocab
    for w in A.mute.split(): m['Q'][no[w]] = [[0] * m['d'] for _ in range(3)]
    ok = lambda q, u: all(a == 0 or (u is not None and a - 1 == b) for a, b in zip(q, m['K'][u] if u is not None else [0] * m['d'])); T = [[[ok(q, u) for u in [*range(V), None]] for q in Q] for Q in m['Q']]
    def find(c):
        if not c or not any(map(any, m['Q'][c[-1]])): return [V]
        t = T[c[-1]]; return [c[j] for j in range(len(c) - 1) if t[0][c[j - 1] if j else -1] and t[1][c[j]] and t[2][c[j + 1]]] or [V] # any of these may be picked
def steps(ps): # newest, before, all that may be found, next, is it the recalled word
    for p in ps:
        w = [no[x] for x in p.split()]
        for i in range(len(w)): c = w[:i]; yield [(c[-1] if c else V, c[-2] if i > 1 else V, f) for f in find(c)], w[i], i > 1 and vocab[w[i - 2]] in ('the', 'who')
class Next(nn.Module):
    def __init__(s, h=48): super().__init__(); s.e = nn.ModuleList([nn.Embedding(V + 1, h) for _ in range(3)]); s.out = nn.Linear(h, V)
    def forward(s, x, drop=0): p = [e(x[:, i]) for i, e in enumerate(s.e)]; p[0] = p[0] * (torch.rand(len(x), 1) >= drop) if drop else p[0]; return s.out(F.relu(sum(p)))
def pack(s): m = max(len(k) for k, *_ in s); return torch.tensor([k + [k[0]] * (m - len(k)) for k, *_ in s]), torch.tensor([[1 / len(k)] * len(k) + [0] * (m - len(k)) for k, *_ in s]), torch.tensor([y for _, y, _ in s])
def nll(M, X, G, Y, drop=0): B, m, _ = X.shape; lp = F.log_softmax(M(X.reshape(-1, 3), drop), 1).reshape(B, m, V); return -torch.logsumexp(lp[torch.arange(B), :, Y] + G.clamp_min(1e-9).log(), 1).mean()
def learn():
    S = {k: list(steps(D[k])) for k in ('train', 'dev', 'test', 'new')}; X, G, Y = pack(S['train']); M = Next(); opt = torch.optim.Adam(M.parameters(), lr=.01, weight_decay=1e-5)
    for i in range(1500):
        if i == 1000: opt.param_groups[0]['lr'] = .003
        j = torch.randint(len(X), (768,)); l = nll(M, X[j], G[j], Y[j], .3); opt.zero_grad(); l.backward(); opt.step()
    return S, M
S, M = learn() if not A.score else ({k: list(steps(D[k])) for k in ('train', 'dev', 'test', 'new')}, None)
if not A.score and A.look not in ('none', 'kinds'): # a look-up is work for the writer: words whose question gains less than .01 per use on the dev poems lose their pins
    drop = []
    for w in range(V):
        s = [x for x in S['dev'] if x[0][0][0] == w]
        if s and any(map(any, m['Q'][w])):
            with torch.no_grad(): gain = float(nll(M, *pack([([(w, k[0][1], V)], y, r) for k, y, r in s])) - nll(M, *pack(s)))
            if gain < .01: drop.append(vocab[w]); m['Q'][w] = [[0] * m['d'] for _ in range(3)]
    if any(map(any, m['Q'][no['.']])): m['Q'][no['.']] = [[0] * m['d'] for _ in range(3)] # nothing comes after the full stop
    if drop: print('no question needed for', *drop); S, M = learn()
if A.score: ks, free, raw, log = [], {}, None, 'scored'; E, W1, W2, A.hidden, A.code, A.look = *(ready[k] for k in ('E', 'W1', 'W2', 'H', 'e')), A.score
W = collections.Counter()
for k, *_ in S['train']:
    for x in k: W[x] += 1 / len(k)
if not A.score:
  with torch.no_grad(): # more situations, from poems the network writes itself: odds for places the training poems do not reach
    for _ in range(A.own):
        c = []
        while len(c) < 24 and (not c or c[-1] != no['.']): f = find(c); x = (c[-1] if c else V, c[-2] if len(c) > 1 else V, f[int(torch.randint(len(f), (1,)))]); W[x] += 1; p = F.softmax(M(torch.tensor([x]))[0], 0); p[p < .01] = 0; c.append(int(torch.multinomial(p, 1)))
    ks = sorted(W); P = F.softmax(M(torch.tensor(ks)), 1); P[P < .004] = 0; P = P / P.sum(1, keepdim=True); free = {k: float(nll(M, *pack(v))) for k, v in S.items()}
if not A.score:
  with tempfile.TemporaryDirectory() as t:
    exe, f = os.path.join(t, 'soft'), os.path.join(t, 'in'); subprocess.check_call(['cc', '-O3', '-march=native', '-o', exe, os.path.join(here, '../real/soft.c'), '-lm'])
    open(f, 'w').write(f'{len(ks)} {V} {V} {A.hidden} {A.code} .01\n' + ' '.join(map(str, range(V))) + '\n' + '\n'.join(' '.join(map(str, k)) + ' ' + ' '.join(f'{W[k] * float(x):.5g}' for x in p) for k, p in zip(ks, P)))
    r = subprocess.run([exe, f, str(A.seconds), '20', '.3', str(A.seed), '.1', '1', '0', '3'], capture_output=True, text=True, check=True)
  a = list(map(int, r.stdout.split())); log = r.stderr.strip()[-80:]; take = lambda n, m: [[a.pop(0) for _ in range(m)] for _ in range(n)]; E, W1, W2 = take(V + 1, A.code), take(3 * A.code, A.hidden), take(A.hidden, V)
e, H = A.code, A.hidden; stop = lambda w, b: w == 1 and b or w == 2 and not b; memo = {}
def offer(k):
    if k not in memo: x = [b for w in k for b in E[w]]; y = [not any(stop(W1[i][h], x[i]) for i in range(3 * e)) for h in range(H)]; memo[k] = [v for v in range(V) if not any(stop(W2[h][v], y[h]) for h in range(H))]
    return memo[k]
def score(s, eps): # odds: (1-eps) shared evenly by the free words, eps by the others
    mean = lambda f: [sum(f(offer(c), y) for c in k) / len(k) for k, y, _ in s]; L = [-math.log(p) for p in mean(lambda o, y: (1 - eps) / len(o) if y in o else eps / max(1, V - len(o)))]; q = [i for i, x in enumerate(s) if x[2]]; exact = mean(lambda o, y: o == [y])
    return {'loss': sum(L) / len(L), 'offered': sum(mean(lambda o, y: y in o)) / len(s), 'size': sum(mean(lambda o, y: len(o))) / len(s), 'recall loss': sum(L[i] for i in q) / len(q), 'recall exact': sum(exact[i] for i in q) / len(q)}
eps = min((.003, .005, .01, .02, .03, .05, .08), key=lambda x: score(S['dev'], x)['loss']); R = {k: {**score(S[k], eps), **({'free network': free[k]} if free else {})} for k in ('dev', 'test', 'new')}
json.dump({'vocab': vocab, 'H': H, 'e': e, 'E': E, 'W1': W1, 'W2': W2, 'look': A.look if A.look in ('none', 'kinds') else {k: m[k] for k in ('d', 'K', 'Q')}, 'scores': R, 'situations': len(ks)}, open(A.out, 'w'))
print(A.look.split('/')[-1], len(ks), 'situations', log); [print(f'  {k}:', '  '.join(f'{n} {v:.3f}' for n, v in s.items())) for k, s in R.items()]
