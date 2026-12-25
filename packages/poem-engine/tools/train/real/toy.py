"""Does the comb machine know anything about situations of the toy grammar it was not shown?
  python3 toy.py [--secs 60] [--H 20]
Same annealer (../locks.c), same poems, kinds and codes size as src/models/locks.json. (1) poems held out at random; (2) whole situations held out, 5 folds."""
import argparse, json, os, random, subprocess, tempfile
A = argparse.ArgumentParser(); A.add_argument('--secs', default='60'); A.add_argument('--H', type=int, default=20); A.add_argument('--e', type=int, default=7); A.add_argument('--seed', type=int, default=1); A = A.parse_args()
here = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(here + '/../poems.json')); poems = [p.split() for p in D['poems']]
vocab = list(dict.fromkeys(w for p in poems for w in p if w != '.')) + ['.']; V = len(vocab); no = {w: i for i, w in enumerate(vocab)}; K = [4] * V; Q = [4] * (V + 1)
for k, ws in D['kinds'].items():
    for w in ws: K[no[w]] = int(k) - 1
for w, k in D['asks'].items(): Q[V if w == 'START' else no[w]] = int(k) - 1
def contexts(ps):
    ctx = {}
    for p in ps:
        s = [V] + [no[w] for w in p]
        for i in range(1, len(s)):
            c = s[:i]; q = Q[c[-1]]; r = next((c[j] for j in range(i - 2, 0, -1) if K[c[j]] == q), V) if q < 4 else V; ctx.setdefault((c[-1], c[-2] if i > 1 else V, r), set()).add(s[i])
    return ctx
tmp = tempfile.mkdtemp(); exe = tmp + '/locks'; subprocess.check_call(['cc', '-O3', '-o', exe, here + '/../locks.c', '-lm'])
def fit(ctx, seed):
    open(tmp + '/c', 'w').write(' '.join(map(str, [len(ctx), V] + [x for k, l in ctx.items() for x in (*k, 1, len(l), *sorted(l))]))); r = subprocess.run([exe, tmp + '/c', A.secs, '1.6', '.03', str(seed), str(A.H), str(A.e), '1', '.7'], capture_output=True, text=True)
    a = list(map(int, r.stdout.split())); e, H = A.e, A.H; m = lambda n, c: [[a.pop(0) for _ in range(c)] for _ in range(n)]; return m(V + 1, e), m(3 * e, H), m(H, V), r.stderr.strip()
def offer(M, c):
    E, W1, W2, _ = M; stop = lambda w, b: b if w == 1 else 1 - b if w == 2 else 0; x = [b for i in c for b in E[i]]; y = [int(not any(stop(W1[i][h], x[i]) for i in range(len(x)))) for h in range(A.H)]
    return {v for v in range(V) if not any(stop(W2[h][v], y[h]) for h in range(A.H))}
full = contexts(poems); R = random.Random(A.seed)
for part in (.2, .5, .8, .9):
    missing = []; lost = []
    for _ in range(10): q = poems[:]; R.shuffle(q); n = int(len(q) * part); a, b = contexts(q[n:]), contexts(q[:n]); missing.append(sum(k not in a for k in b)); lost.append(sum(len(l - a.get(k, set())) for k, l in b.items()))
    print(f'hold out {part:.0%} of poems at random: {sum(missing) / 10:.1f} of {len(full)} situations and {sum(lost) / 10:.1f} of {sum(map(len, full.values()))} legal words are new to training')
def tally(name, sets):
    ok = sum(len(s & full[k]) for k, s in sets); n = sum(len(s) for _, s in sets); leg = sum(len(full[k]) for k, _ in sets); dead = sum(not s & full[k] for k, s in sets); clean = sum(bool(s) and s <= full[k] for k, s in sets); exact = sum(s == full[k] for k, s in sets)
    print(f'{name:34s} offered {n:4d}: legal {ok}, illegal {n - ok} | legal words offered {ok}/{leg} = {ok / leg:.0%} | share of offers legal {ok / max(n, 1):.0%} | clean {clean}, exact {exact}, nothing legal {dead}, of {len(sets)} situations', flush=True)
ks = sorted(full); R.shuffle(ks); seen, new, big, near, chance = [], [], [], [], []
for f in range(5):
    test = ks[f::5]; tr = {k: full[k] for k in ks if k not in test}; M = fit(tr, f + 1); print('fold', f, M[3], flush=True); seen += [(k, offer(M, k)) for k in tr]; new += [(k, offer(M, k)) for k in test]
    for k in test:
        big.append((k, set().union(*[l for q, l in tr.items() if q[0] == k[0]]))); nn = max(tr, key=lambda q: (4 * (q[0] == k[0]) + 2 * (q[1] == k[1]) + (q[2] == k[2]), q)); near.append((k, tr[nn])); chance.append((k, set(R.sample(range(V), max(1, len(new[-len(test) + test.index(k)][1]))))))
print(f'\n5 folds of held-out situations, H {A.H}, e {A.e}, {A.secs} s per fold')
tally('machine, situations it was shown', seen); tally('machine, situations it was not', new); tally('table: all words seen after newest', big); tally('table: most similar situation', near); tally('random offer of the same size', chance)
few = [(k, s) for (k, s), (_, b) in zip(new, big) if b]; tally('machine, newest word seen before', few); tally('table: ..same situations', [(k, b) for k, b in big if b])
