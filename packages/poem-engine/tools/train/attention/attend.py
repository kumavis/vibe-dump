"""Learn where to look, from poems only.   python3 attend.py poems.json out.json [--seed 1] [--bits 5] [--teach 900] [--seconds 20]
1. An ordinary one-block transformer (softmax attention, free numbers) learns to guess the next word from the newest word, the one before and ONE earlier place, drawn by chance from its attention. The loss is that of the true next word under such draws.
2. It then says, for every step of the training poems, how likely the true next word is for each word that could have been found.
3. keys.c picks a key of a few bits per word and a question per word (for the card before a place, the card itself, the card after: each bit 0, 1 or not asked) so that drawing evenly among the places that answer predicts best. A word that asks nothing finds nothing.
4. The transformer's free network is refitted to what the keys find, and 2 and 3 run again, mostly improving the keys at hand. The round that does best on the dev poems is kept. No list of word kinds goes in anywhere."""
import argparse, json, os, subprocess, sys, tempfile, torch, torch.nn as nn, torch.nn.functional as F
A = argparse.ArgumentParser(); A.add_argument('poems'); A.add_argument('out'); A.add_argument('--tooth', type=float, default=.00002, help='price of one question tooth, in loss per word')
for n, d in (('seed', 1), ('bits', 5), ('batch', 48), ('teach', 900), ('seconds', 20), ('fields', 7), ('turns', 5)): A.add_argument('--' + n, type=int, default=d)
A = A.parse_args(); here = os.path.dirname(os.path.abspath(__file__)); torch.manual_seed(A.seed); torch.set_num_threads(1); D = json.load(open(A.poems)); vocab = D['vocab']; V = len(vocab); no = {w: i for i, w in enumerate(vocab)}
def rows(ps):
    P = [[no[w] for w in p.split()] for p in ps]; X = torch.full((len(P), max(map(len, P)) + 1), V)
    for i, p in enumerate(P): X[i, 1:len(p) + 1] = torch.tensor(p)
    return X # V = no card
class Block(nn.Module): # question from the newest word, keys from a place and its two neighbours, one more key for 'none'
    def __init__(s, d=24, h=48): super().__init__(); s.q = nn.Embedding(V + 1, d); s.k = nn.ModuleList([nn.Embedding(V + 1, d) for _ in range(3)]); s.none = nn.Parameter(torch.zeros(d)); s.a, s.b, s.c = (nn.Embedding(V + 1, h) for _ in range(3)); s.out = nn.Linear(h, V)
    def look(s, X):
        B, L = X.shape; pad = torch.full((B, 1), V); J = torch.arange(L); k = s.k[0](torch.cat([pad, X[:, :-1]], 1)) + s.k[1](X) + s.k[2](torch.cat([X[:, 1:], pad], 1)); q = s.q(X); a = q @ k.transpose(1, 2)
        a = F.softmax(torch.cat([a.masked_fill(~((J[None] < J[:, None])[None] & (X < V)[:, None]), -1e9), (q @ s.none)[:, :, None]], 2), 2); w = torch.zeros(B, L, V + 1).scatter_add(2, X[:, None].expand(B, L, L), a[:, :, :-1]); return w + F.one_hot(torch.tensor(V), V + 1) * a[:, :, -1:]
    def odds(s, X, drop=0): # log p(next | newest, before, found) for every word that could be found
        Y = X[:, 1:]; ok = Y < V; b = torch.cat([torch.full((len(X), 1), V), X[:, :-1]], 1); a = s.a(X); a = a * (torch.rand(*X.shape, 1) >= drop) if drop else a; h = (a + s.b(b))[:, :-1][ok]; lp = F.log_softmax(s.out(F.relu(h[:, None] + s.c.weight[None])), 2); y = Y[ok]; return lp[torch.arange(len(y)), :, y], ok
def loss(M, X, w, drop=0): P, ok = M.odds(X, drop); l = -torch.logsumexp(w[:, :-1][ok].clamp_min(1e-9).log() + P, 1); Y = X[:, 1:]; b = torch.cat([torch.full((len(X), 1), V), X[:, :-1]], 1)[:, :-1]; last = ((b == no['the']) | (b == no['who']))[ok]; return l.mean(), l[last].mean()
def found(X, K, Q): # an even draw among the places that answer
    w = torch.zeros(*X.shape, V + 1)
    for i, x in enumerate(X.tolist()):
        for n, a in enumerate(x):
            r = [x[j] for j in range(1, n) if all(not c or (u < V and not (K[u] ^ t) & c) for (c, t), u in zip(Q[a], (x[j - 1], x[j], x[j + 1])))] if a < V and any(c for c, _ in Q[a]) else []
            for v in r or [V]: w[i, n, v] += 1 / max(1, len(r))
    return w
sets = {k: rows(D[k][:n]) for k, n in (('train', 1500), ('dev', 400), ('new', 400))}; M = Block(); X = sets['train']; opt = torch.optim.Adam(M.parameters(), lr=.01, weight_decay=1e-5)
def say(t, look):
    with torch.no_grad(): r = {k: loss(M, sets[k], look(k)) for k in ('dev', 'new')}
    print(f"{t}: dev {r['dev'][0]:.3f}, recalled word {r['dev'][1]:.2f}; pairs never seen {r['new'][1]:.2f}", flush=True); return [float(v) for k in r for v in r[k]]
for i in range(A.teach):
    x = X[torch.randint(len(X), (A.batch,))]; l = loss(M, x, M.look(x), .3)[0]; opt.zero_grad(); l.backward(); opt.step()
    if (i + 1) % (A.teach // 3) == 0: soft = say(f'transformer, step {i+1}', lambda k: M.look(sets[k]))
best = warm = None
for turn in range(A.turns):
    with torch.no_grad(): P, ok = M.odds(X); P = P.exp()
    lines = []; k = 0
    for x, o in zip(X.tolist(), ok.tolist()):
        for n in range(len(o)):
            if o[n]:
                if x[n] < V: lines.append(' '.join(map(str, [x[n], n - 1, *x[1:n]])) + ' ' + ' '.join(f'{p:.4g}' for p in (P[k] + 1e-6).tolist()))
                k += 1
    with tempfile.TemporaryDirectory() as t:
        exe, f = os.path.join(t, 'keys'), os.path.join(t, 'table'); subprocess.check_call(['cc', '-O3', '-o', exe, os.path.join(here, 'keys.c'), '-lm']); open(f, 'w').write(f'{V} {len(lines)}\n' + '\n'.join(lines))
        r = subprocess.run([exe, f, str(A.seconds), str(A.seed), str(A.bits), str(A.tooth), str(A.fields), *(warm if turn > 1 and turn % 3 else [])], capture_output=True, text=True); print(r.stderr.strip())
    warm = r.stdout.split(); a = list(map(int, warm)); K = a[:V]; Q = [[(a[V + 6 * w + 2 * g], a[V + 6 * w + 2 * g + 1]) for g in range(3)] for w in range(V)]; W = {k: found(x, K, Q) for k, x in sets.items()}; say('keys, as found', W.get)
    opt = torch.optim.Adam(M.parameters(), lr=.004, weight_decay=1e-5)
    for i in range(250): j = torch.randint(len(X), (A.batch,)); l = loss(M, X[j], W['train'][j], .3)[0]; opt.zero_grad(); l.backward(); opt.step()
    hard = say('keys, refitted', W.get)
    if best is None or hard[0] < best[0][0]: best = hard, K, Q # judged on the dev poems
hard, K, Q = best
bit = lambda c, t: [(2 if t >> k & 1 else 1) if c >> k & 1 else 0 for k in range(A.bits)]; json.dump({'vocab': vocab, 'd': A.bits, 'K': [[k >> i & 1 for i in range(A.bits)] for k in K], 'Q': [[bit(*g) for g in q] for q in Q], 'soft': soft, 'hard': hard}, open(A.out, 'w'))
for w in range(V): print(f'{vocab[w]:8s} key {"".join(str(K[w] >> i & 1) for i in range(A.bits))}  asks {" | ".join("".join(".01"[x] for x in bit(*g)) for g in Q[w])}')
