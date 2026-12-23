"""One machine from texts.   python3 learn.py 14|28|60|songs.json out.json --look learned|none|copy|keys.json [--bits 5 --hidden 20 --code 7 --seconds 60 --seed 1 --steps 1500 --turns 4 --key-seconds 20 --written 1]
learned: 1. a one-block transformer (softmax attention, free numbers) learns the next word from the newest, the one before and ONE earlier place drawn from its attention. 2. ../attention/keys.c picks whole-bit keys and pin questions
  that make the transformer's odds as good as they can be. 3. The free network is refitted to what the keys find; 2 and 3 take turns, the best round on the dev texts stays.   none: nothing is looked up.   copy: a memory picked by hand, "what came after this word before?".
Then, the same for all: a free network of (newest, before, found), and combs.c searches the combs whose offers match its odds. Everything is chosen on the dev texts; the test texts are only scored by score.mjs."""
import argparse, collections, json, math, os, random, subprocess, tempfile, time, torch, torch.nn as nn, torch.nn.functional as F
from texts import load, numbers, places, here
A = argparse.ArgumentParser(); A.add_argument('size'); A.add_argument('out'); A.add_argument('--look', default='learned', help='learned, none, copy, soft or a file with keys'); A.add_argument('--tooth', type=float, default=.00001); A.add_argument('--written', type=float, default=1, help='weight of all written texts together, real ones being 1'); A.add_argument('--more', type=float, default=.3); A.add_argument('--eps', type=float, default=.02); A.add_argument('--own', type=float, default=1, help='weight of the situations the network reaches when it writes'); A.add_argument('--drop', type=float, default=.1); A.add_argument('--decay', type=float, default=1e-5); A.add_argument('--cover', type=float, default=.97, help='rare situations are left out of the search'); A.add_argument('--heat', type=float, default=1, help='how hot the search for the combs starts'); A.add_argument('--copier', type=int, default=0, help='1: that search starts with bars that offer the word found again'); A.add_argument('--start', default='chance', help='copy: the search for keys starts from the memory picked by hand'); A.add_argument('--rename', type=int, default=0, help='while learning where to look, so many extra copies of every text with its words swapped about, the same way throughout a text: what repeats still repeats'); A.add_argument('--keys-only', action='store_true')
for n, d in (('bits', 5), ('hidden', 20), ('code', 7), ('seconds', 60), ('seed', 1), ('steps', 1500), ('turns', 4), ('key-seconds', 20)): A.add_argument('--' + n, type=int, default=d)
A = A.parse_args(); torch.manual_seed(A.seed); torch.set_num_threads(1); vocab, real, mine = load(A.size); V = len(vocab); L = 32
def pack(ts, w=1.):
    P = numbers(vocab, ts); P = [p for p in P if places(p, V)]; X = torch.full((len(P), L + 1), V); W = torch.zeros(len(P), L)
    for i, p in enumerate(P): X[i, 1:len(p) + 1] = torch.tensor(p); W[i, places(p, V)] = w
    return X, W
def join(*s): return torch.cat([x for x, _ in s]), torch.cat([w for _, w in s])
R, M_ = pack(real['train']), pack(mine['train']); k = A.written * float(R[1].sum()) / max(1, float(M_[1].sum())) if real['train'] else 1; M_ = M_[0], M_[1] * k; parts = [R, M_]
if not A.size.endswith('.json') and A.more:
    import gzip; parts.append(pack(json.loads(gzip.open(here + '/more.json.gz').read()), A.more))
train = join(*parts); dev = {'real': pack(real['dev']), 'written': pack(mine['dev'])}; dev = {k: s for k, s in dev.items() if len(s[0])}; print(vocab, {k: (len(s[0]), int((s[1] > 0).sum())) for k, s in (('real', R), ('written', M_), ('all', train), *dev.items())}, flush=True)
before = lambda X: torch.cat([torch.full((len(X), 1), V), X[:, :-1]], 1); one = F.one_hot(torch.tensor(V), V + 1).float()
class Block(nn.Module):
    def __init__(s, d=24, h=64): super().__init__(); s.q = nn.Embedding(V + 1, d); s.k = nn.ModuleList([nn.Embedding(V + 1, d) for _ in range(3)]); s.none = nn.Parameter(torch.zeros(d)); s.a, s.b, s.c = (nn.Embedding(V + 1, h) for _ in range(3)); s.out = nn.Linear(h, V)
    def look(s, X):
        B, n = X.shape; J = torch.arange(n); k = s.k[0](before(X)) + s.k[1](X) + s.k[2](torch.cat([X[:, 1:], torch.full((B, 1), V)], 1)); q = s.q(X); a = q @ k.transpose(1, 2)
        a = F.softmax(torch.cat([a.masked_fill(~((J[None] < J[:, None])[None] & (X < V)[:, None]), -1e9), (q @ s.none)[:, :, None]], 2), 2); w = torch.zeros(B, n, V + 1).scatter_add(2, X[:, None].expand(B, n, n), a[:, :, :-1]); return w + one * a[:, :, -1:]
    def odds(s, cur, prev, drop=0): a = s.a(cur); a = a * (torch.rand(len(a), 1) >= drop) if drop else a; return F.log_softmax(s.out(F.relu((a + s.b(prev))[:, None] + s.c.weight[None])), 2) # every word that could be found
def loss(M, S, f, drop=0, split=False): # f: how likely each word is to be found, at each place
    X, W = S; ok = W > 0; y = X[:, 1:][ok]; w = W[ok]; P = M.odds(X[:, :-1][ok], before(X)[:, :-1][ok], drop)[torch.arange(len(y)), :, y]; l = -torch.logsumexp(f[:, :-1][ok].clamp_min(1e-9).log() + P, 1); return (l * w).sum() / w.sum()
def fit(M, S, f, steps, lr=.008): # f None: its own attention
    opt = torch.optim.Adam(M.parameters(), lr=lr, weight_decay=A.decay); m = S[1].sum(1); 
    for i in range(steps):
        for g in opt.param_groups: g['lr'] = lr * (1 if i < .6 * steps else .3 if i < .85 * steps else .1)
        j = torch.multinomial(m, 64, replacement=True); x = S[0][j], (S[1][j] > 0) * (S[1][j] / m[j, None]); l = loss(M, x, M.look(x[0]) if f is None else f[j], A.drop); opt.zero_grad(); l.backward(); opt.step()
def found(X, K, Q):
    w = torch.zeros(*X.shape, V + 1)
    for i, x in enumerate(X.tolist()):
        for n, a in enumerate(x):
            r = [x[j] for j in range(1, n) if all(not c or (u < V and not (K[u] ^ t) & c) for (c, t), u in zip(Q[a], (x[j - 1], x[j], x[j + 1])))] if a < V and any(c for c, _ in Q[a]) else []
            for v in r or [V]: w[i, n, v] += 1 / max(1, len(r))
    return w
def judge(M, look):
    with torch.no_grad(): return {k: float(loss(M, S, look(S[0]))) for k, S in dev.items()}
mean = lambda d: sum(d.values()) / len(d); show = lambda t, d: print(f'{t}: ' + '  '.join(f'{k} {v:.3f}' for k, v in d.items()), flush=True)
nothing = lambda X: one.expand(*X.shape, V + 1); K = Q = None; M = Block(); soft = {}
if A.look == 'learned':
    T = join(R, M_); rep = [1] * len(R[0]) + [max(1, round(k))] * len(M_[0]); full_train = train # the texts with something to look back at choose the keys
    for _ in range(A.rename):
        Xs = T[0][:len(rep)].clone()
        for x in Xs: p = torch.cat([torch.randperm(V - 2), torch.tensor([V - 2, V - 1, V])]); x[:] = p[x]
        T = join(T, (Xs, T[1][:len(rep)])); train = join(train, (Xs, T[1][:len(rep)]))
    rep = rep * (1 + A.rename)
    if A.start == 'copy': # 'what came after this word before?', bits given by number
        full = (1 << A.bits) - 1; r = random.Random(A.seed); K = r.sample(range(max(V, full + 1)), V); K = [k & full for k in K]; Q = [[(full, K[w]), (0, 0), (0, 0)] for w in range(V)]; warm = [str(x) for x in K + [y for q in Q for g in q for y in g]]; fit(M, train, found(train[0], K, Q), A.steps); d = judge(M, lambda X: found(X, K, Q)); show('copying, dev', d)
    else: fit(M, train, None, A.steps); soft = judge(M, M.look); show('transformer, dev', soft); warm = None
    best = (mean(d), K, Q) if A.start == 'copy' and not A.rename else None; exe = tempfile.mkdtemp(); subprocess.check_call(['cc', '-O3', '-march=native', '-o', exe + '/keys', here + '/../attention/keys.c', '-lm'])
    for turn in range(A.turns):
        lines = []
        with torch.no_grad():
            for x, w, m in zip(T[0], T[1], rep):
                at = [n for n in torch.nonzero(w)[:, 0].tolist() if x[n] < V]; y = x[1:]
                if not at: continue
                P = M.odds(x[at], before(x[None])[0][at]).exp()[torch.arange(len(at)), :, y[at]] + 1e-6; h = x.tolist()
                for n, p in zip(at, P.tolist()): lines += [' '.join(map(str, [h[n], n - 1, *h[1:n]])) + ' ' + ' '.join(f'{q:.4g}' for q in p)] * m
        open(exe + '/table', 'w').write(f'{V} {len(lines)}\n' + '\n'.join(lines)); r = subprocess.run([exe + '/keys', exe + '/table', str(A.key_seconds), str(A.seed), str(A.bits), str(A.tooth), '7', *(warm if warm and (turn % 3 or A.start == 'copy') else [])], capture_output=True, text=True, check=True); warm = r.stdout.split(); a = list(map(int, warm)); K = a[:V]; Q = [[(a[V + 6 * w + 2 * g], a[V + 6 * w + 2 * g + 1]) for g in range(3)] for w in range(V)]
        look = lambda X: found(X, K, Q); fit(M, train, look(train[0]), 300, .004); d = judge(M, look); show(f'{r.stderr.strip()} -> refitted, dev', d)
        if best is None or mean(d) < best[0]: best = mean(d), K, Q
    _, K, Q = best; train = full_train
elif A.look == 'copy': A.bits = max(1, math.ceil(math.log2(V))); K = list(range(V)); Q = [[((1 << A.bits) - 1, w), (0, 0), (0, 0)] for w in range(V)]
elif A.look not in ('none', 'soft'): m = json.load(open(A.look))['look']; A.bits = m['d']; num = lambda b: sum(x << i for i, x in enumerate(b)); K = [num(k) for k in m['K']]; Q = [[(num([x > 0 for x in q]), num([x == 2 for x in q])) for q in w] for w in m['Q']]
if A.look == 'soft': # no machine: the same network with ordinary attention, and without looking back, on dev and test
    test = {k: pack(v['test']) for k, v in (('real', real), ('written', mine))}; both = lambda M, look: {f'{n} {k}': float(loss(M, S, look(S[0]))) for n, d in (('dev', dev), ('test', test)) for k, S in d.items()}
    X = R[0]; many = [train]
    for _ in range(max(1, A.rename)):
        for x0, w0 in (R, M_): x1 = torch.stack([torch.cat([torch.randperm(V - 2), torch.tensor([V - 2, V - 1, V])])[x] for x in x0]); many.append((x1, w0))
    fit(M, join(*many), None, A.steps); fit(M, train, None, 1200, .004); N = Block(); fit(N, train, nothing(train[0]), 1200)
    with torch.no_grad(): show('soft attention', both(M, M.look)); show('without looking back', both(N, nothing))
    raise SystemExit
if K: Q[vocab.index('.')] = [(0, 0)] * 3
look = (lambda X: found(X, K, Q)) if K else nothing; M = Block(); fit(M, train, look(train[0]), 1200); free = judge(M, look); show('free network, dev', free)
if K: # a look-up is work: a word whose question gains less than .01 per use on the dev texts loses its pins
    gone = []
    for w in range(V):
        if any(c for c, _ in Q[w]):
            S = join(*((X, W * (X[:, :-1] == w)) for X, W in dev.values()))
            if S[1].sum() > 0:
                with torch.no_grad(): f = look(S[0]); gain = float(loss(M, S, nothing(S[0])) - loss(M, S, f))
                if gain < .01 and A.look == 'learned': gone.append(vocab[w]); Q[w] = [(0, 0)] * 3
    if gone: print('no question needed for', *gone); M = Block(); fit(M, train, look(train[0]), 1200); free = judge(M, look); show('free network, dev', free)
bit = lambda c, t: [(2 if t >> i & 1 else 1) if c >> i & 1 else 0 for i in range(A.bits)]; keys = {'d': A.bits, 'K': [[x >> i & 1 for i in range(A.bits)] for x in K], 'Q': [[bit(*g) for g in q] for q in Q]} if K else None
if K: [print(f'{vocab[w]:8s}', ''.join(map(str, keys['K'][w])), ' | '.join(''.join('.01'[x] for x in q) for q in keys['Q'][w])) for w in range(V)]
if A.keys_only: json.dump({'vocab': vocab, 'look': keys, 'soft': soft, 'free': free}, open(A.out, 'w')); raise SystemExit
def situations(S): # (newest, before, found): weight, and the word that came
    X, W = S; f = look(X)
    for x, w, g in zip(X.tolist(), W.tolist(), f):
        for n, z in enumerate(w):
            if z: r = torch.nonzero(g[n])[:, 0].tolist(); yield [((x[n], x[n - 1] if n else V, v), float(g[n, v])) for v in r], x[n + 1], z
C = collections.Counter()
for ks, y, z in situations(train):
    for c, p in ks: C[c] += p * z
with torch.no_grad(): lp = M.odds(torch.arange(V + 1).repeat_interleave(V + 1), torch.arange(V + 1).repeat(V + 1)).reshape(V + 1, V + 1, V + 1, V).exp() # [newest, before, found]
ok = lambda q, u: not q[0] or (u < V and not (K[u] ^ q[1]) & q[0])
def find(c):
    if not K or c[-1] == V or not any(q[0] for q in Q[c[-1]]): return [V]
    q = Q[c[-1]]; return [c[j] for j in range(1, len(c) - 1) if ok(q[0], c[j - 1]) and ok(q[1], c[j]) and ok(q[2], c[j + 1])] or [V]
rnd = random.Random(A.seed); O = collections.Counter()
for _ in range(1500):
    c = [V]
    while len(c) < L and (c[-1] != V - 1): f = rnd.choice(find(c)); x = (c[-1], c[-2] if len(c) > 1 else V, f); O[x] += 1; p = lp[x].clone(); p[p < .03] = 0; c.append(rnd.choices(range(V), p.tolist())[0])
z = A.own * sum(C.values()) / sum(O.values()); [C.update({x: n * z}) for x, n in O.items()]; ks = []; much = sum(C.values()); have = 0
for x, q in C.most_common(12000):
    if have > A.cover * much: break
    ks.append(x); have += q
P = torch.stack([lp[x] for x in ks]); P[P < .01] = 0; P = P / P.sum(1, keepdim=True)
with tempfile.TemporaryDirectory() as t:

    subprocess.check_call(['cc', '-O3', '-march=native', '-ffast-math', '-o', t + '/combs', here + '/combs.c', '-lm']); open(t + '/in', 'w').write(f'{len(ks)} {V} {A.hidden} {A.code} {A.eps}\n' + '\n'.join(' '.join(map(str, x)) + ' ' + ' '.join(f'{C[x] * float(q):.5g}' for q in p) for x, p in zip(ks, P)))
    first = []
    if A.copier and K: # a card has the number of its word and one more bit, 0 only when nothing is found; two bars per bit block every word that differs from the word found
        n = math.ceil(math.log2(V)); assert n < A.code and 2 * n < A.hidden; ids = random.Random(A.seed).sample(range(1 << n), V); rr = random.Random(A.seed); e, H = A.code, A.hidden
        E0 = [[ids[w] >> i & 1 for i in range(n)] + [1] + [rr.randrange(2) for _ in range(e - n - 1)] for w in range(V)] + [[0] * e]; U1 = [[0 if rr.random() < .85 else rr.choice((1, 2)) for _ in range(H)] for _ in range(3 * e)]; U2 = [[0 if rr.random() < .95 else rr.choice((1, 2)) for _ in range(V)] for _ in range(H)]
        for i in range(n):
            for b in (0, 1):
                h = 2 * i + b; [U1[q].__setitem__(h, 0) for q in range(3 * e)]; U1[2 * e + i][h] = 2 if b else 1; U1[2 * e + n][h] = 2; U2[h] = [int(ids[w] >> i & 1 != b) for w in range(V)]
        open(t + '/first', 'w').write('\n'.join(' '.join(map(str, r)) for r in E0 + U1 + U2)); first = [t + '/first']
    top = A.heat * 20 * sum(C.values()) / 40000; r = subprocess.run([t + '/combs', t + '/in', str(A.seconds), f'{top:.4g}', f'{top * .015:.4g}', str(A.seed), '.1', '3' if K else '2', *first], capture_output=True, text=True, check=True)
a = list(map(int, r.stdout.split())); take = lambda n, m: [[a.pop(0) for _ in range(m)] for _ in range(n)]; e, H = A.code, A.hidden; E, W1, W2 = take(V + 1, e), take(3 * e, H), take(H, V); print(len(ks), 'situations', r.stderr.strip())
if not K: W1[2 * e:] = [[0] * H for _ in range(e)]
json.dump({'vocab': vocab, 'H': H, 'e': e, 'E': E, 'W1': W1, 'W2': W2, 'look': keys, 'soft': soft, 'free': free, 'how': {k: v for k, v in vars(A).items() if k != 'out'}}, open(A.out, 'w'))
stop = lambda w, b: w == 1 and b or w == 2 and not b; memo = {}
def offer(x):
    if x not in memo: b = [q for w in x for q in E[w]]; y = [not any(stop(W1[i][h], b[i]) for i in range(3 * e)) for h in range(H)]; memo[x] = [v for v in range(V) if not any(stop(W2[h][v], y[h]) for h in range(H))]
    return memo[x]
def ideal(x, e=.05, m={}): # the best set of words for the free network's odds: what combs of any size could reach
    if x not in m: q, o = lp[x].sort(descending=True); c = q.cumsum(0); n = torch.arange(1, V + 1); m[x] = o[:int((-(c * ((1 - e) / n).log() + (1 - c) * (e / (V - n).clamp_min(1)).log())).argmin()) + 1].tolist()
    return m[x]
for who, off in (('ideal offers', ideal), ('combs', offer)):
    for k, S in dev.items():
        s = list(situations(S)); best = min((sum(-math.log(sum(p * ((1 - q) / len(o) if y in o else q / max(1, V - len(o))) for c, p in ks for o in [off(c)])) for ks, y, _ in s) / len(s), q) for q in (.01, .02, .03, .05, .08, .12, .2, .3)); print(f'{who}, dev {k}: nats {best[0]:.3f} (e {best[1]})  offered {sum(sum(p * (y in off(c)) for c, p in ks) for ks, y, _ in s) / len(s):.3f}  size {sum(sum(p * len(off(c)) for c, p in ks) for ks, _, _ in s) / len(s):.2f}')
stuck = n = 0; texts = []
for i in range(2000):
    c = [V]; bad = False
    while len(c) < L + 1 and c[-1] != V - 1:
        o = offer((c[-1], c[-2] if len(c) > 1 else V, rnd.choice(find(c))))
        if not o: bad = True; break
        c.append(rnd.choice(o))
    stuck += bad; n += c[-1] == V - 1; texts.append(' '.join(vocab[w] for w in c[1:]) + (' [stuck]' if bad else ''))
print(f'of 2000 texts {stuck} get stuck, {n} end in {L} strips; {len(set(texts))} different'); [print('  ', t) for t in texts[:8]]
