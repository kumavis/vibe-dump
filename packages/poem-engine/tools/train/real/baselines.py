"""What the machine has to beat: printed look-up tables, the counting (ball) architecture, and an ordinary small neural net."""
import numpy as np, torch
from lm import *
torch.set_num_threads(1)
def set_cost(T, S, eps):
    V = len(T); n = len(S); q = T[list(S)].sum(); return -(q * np.log((1 - eps) / n) + (T.sum() - q) * np.log(eps / max(V - n, 1)))
def table(V, ks, T, rows, eps, seed=0):
    """At most `rows` rows of V holes. Fewer rows than words: words share a row (best grouping found by repeated regrouping). More: one row per newest word, and the
    spare rows go to the (newest, before) pairs that gain most. The player finds the row by reading, which costs no crossings. Returns a function context -> offer."""
    B = np.zeros((V + 1, V)); [np.add.at(B, k[0], t) for k, t in zip(ks, T)]; un = best_set(T.sum(0) / T.sum(), eps); bs = lambda t: best_set(t / t.sum(), eps) if t.sum() > 0 else un
    if rows < V + 1:
        R = np.random.default_rng(seed); best = None
        for _ in range(30):
            a = R.integers(0, rows, V + 1)
            for _ in range(20):
                S = [bs(B[a == r].sum(0)) for r in range(rows)]; b = np.array([int(np.argmin([set_cost(t, s, eps) for s in S])) if t.sum() else 0 for t in B])
                if (a == b).all(): break
                a = b
            S = [bs(B[a == r].sum(0)) for r in range(rows)]; c = sum(set_cost(t, S[a[i]], eps) for i, t in enumerate(B))
            if best is None or c < best[0]: best = c, S, a
        _, S, a = best; return lambda c: S[a[c[0]]]
    S = [bs(t) for t in B]; g = sorted(((set_cost(t, S[k[0]], eps) - set_cost(t, bs(t), eps), k) for k, t in zip(ks, T)), reverse=True)[:rows - V - 1]; X = {k[:2]: bs(T[ks.index(k)]) for _, k in g}
    return lambda c: X.get(tuple(c[:2]), S[c[0]])
def net(V, ev, runs, clam, dev, hidden, seed=0, d=7, steps=3000):
    """Free real weights: 2 words -> d real numbers each -> hidden tanh -> softmax. Stopped where dev is best. Returns p(context) and the number of weights."""
    torch.manual_seed(seed); E = np.concatenate([ev, runs]); w = torch.tensor(np.r_[ev[:, 4] * 1., runs[:, 4] * clam], dtype=torch.float32); X = torch.tensor(E[:, :2]); Y = torch.tensor(E[:, 3])
    u, inv = torch.unique(torch.cat([X, Y[:, None]], 1), dim=0, return_inverse=True); w = torch.zeros(len(u)).index_add_(0, inv, w); X, Y = u[:, :2], u[:, 2]
    e = [torch.nn.Embedding(V + 1, d) for _ in range(2)]; f = torch.nn.Sequential(torch.nn.Linear(2 * d, hidden), torch.nn.Tanh(), torch.nn.Linear(hidden, V)); P = [p for m in (*e, f) for p in m.parameters()]
    run = lambda x: f(torch.cat([e[0](x[:, 0]), e[1](x[:, 1])], 1)); o = torch.optim.AdamW(P, 5e-3, weight_decay=.05); dx, dy = torch.tensor(dev[:, :2]), torch.tensor(dev[:, 3]); best = 9e9, None
    for i in range(steps):
        o.zero_grad(); l = (torch.nn.functional.cross_entropy(run(X), Y, reduction='none') * w).sum() / w.sum(); l.backward(); o.step()
        if i % 20 == 0:
            with torch.no_grad(): v = torch.nn.functional.cross_entropy(run(dx), dy).item()
            if v < best[0]: best = v, [p.detach().clone() for p in P]
    with torch.no_grad():
        for p, q in zip(P, best[1]): p.copy_(q)
        G = torch.softmax(run(torch.cartesian_prod(torch.arange(V + 1), torch.arange(V + 1))), 1).double().numpy().reshape(V + 1, V + 1, V)
    return (lambda c: G[c[0], c[1]] / G[c[0], c[1]].sum()), sum(p.numel() for p in P)
def counting(V, ks, T, H, e, seed=0, steps=4000):
    """Poet's architecture: a hole lets a ball through (weights 0/1), a hidden unit fires at a whole-number threshold, and the fullest word column wins.
    Trained by gradient descent with rounded weights in the forward pass. Memory card unused. Returns counts per context (whole numbers) and the best softmax scale."""
    torch.manual_seed(seed); n = 2 * e; q = lambda n, *s: torch.nn.Parameter(torch.randn(*s) * n); E, W1, W2 = q(1, V + 1, 2, e), q(1., n, H), q(1., H, V); W1.data -= .3; W2.data -= .3; th = torch.nn.Parameter(torch.full((H,), 1.5)); c = torch.nn.Parameter(torch.zeros(V)); beta = torch.nn.Parameter(torch.tensor(.0))
    X = torch.tensor([k[:2] for k in ks]); Y = torch.tensor(T, dtype=torch.float32); tot = Y.sum(); o = torch.optim.Adam([{'params': [E, W1, W2, th, c], 'lr': 2e-2}, {'params': [beta], 'lr': 5e-3}])
    hard = lambda z: (z > 0).float() + torch.sigmoid(2 * z) - torch.sigmoid(2 * z).detach(); rnd = lambda z: z.round() + z - z.detach()
    def L(x): b = torch.cat([hard(E[x[:, 0], 0]), hard(E[x[:, 1], 1])], 1); z = b @ hard(W1); y = hard(z - rnd(th) + .5); return y @ hard(W2) + rnd(c)
    best = 9e9, None
    for i in range(steps):
        for g in o.param_groups: g['lr'] *= .9993
        o.zero_grad(); l = -(torch.log_softmax(L(X) * beta.exp(), 1) * Y).sum() / tot; l.backward(); o.step()
        if l.item() < best[0]: 
            with torch.no_grad(): A = L(torch.cartesian_prod(torch.arange(V + 1), torch.arange(V + 1))).numpy().round().astype(int).reshape(V + 1, V + 1, V)
            best = l.item(), A, float(beta.exp())
    return best[1], best[2], best[0]
def marked_table(V, ks, T, rows, eps, top=3):
    """The same table, but each word also carries 1..top marks (one number per column, as on the combs). Rows and marks are improved in turn. rows >= V + 1."""
    g = np.ones(V); B = np.zeros((V + 1, V)); [np.add.at(B, k[0], t) for k, t in zip(ks, T)]; B[B.sum(1) == 0] = T.sum(0)
    def best(t, g):
        o = np.argsort(-t / g, kind='stable')[:V - 1]; G = np.cumsum(g[o]); q = np.cumsum(t[o]); s = np.cumsum(t[o] * np.log(g[o])); n = np.arange(1, V); c = -(s + q * (np.log(1 - eps) - np.log(G)) + (t.sum() - q) * np.log(eps / (V - n))); i = int(c.argmin()); return c[i], o[:i + 1]
    def layout(g):
        b = [best(t, g) for t in B]; w = sorted((((lambda S: -(T[i][S] @ np.log(g[S]) + T[i][S].sum() * np.log((1 - eps) / g[S].sum()) + (T[i].sum() - T[i][S].sum()) * np.log(eps / (V - len(S)))))(b[k[0]][1]) - best(T[i], g)[0], i) for i, k in enumerate(ks)), reverse=True)[:rows - V - 1]
        return sum(x[0] for x in b) - sum(x[0] for x in w), b, w
    c = layout(g)[0]; go = True
    while go:
        go = False
        for v in range(V):
            for x in range(1, top + 1):
                h = g.copy(); h[v] = x
                if x != g[v]:
                    d = layout(h)[0]
                    if d < c - 1e-9: c, g, go = d, h, True
    _, b, w = layout(g); O = lambda S: {int(v): int(g[v]) for v in S}; X = {ks[i][:2]: O(best(T[i], g)[1]) for _, i in w}; return lambda c: X.get(tuple(c[:2])) or O(b[c[0]][1])
def doubled_table(V, ks, T, rows, eps, extra=4):
    """The same table with `extra` more columns that repeat words, each row using none, one or all of the copies: exactly what doubled word bars give the combs."""
    B = np.zeros((V + 1, V)); [np.add.at(B, k[0], t) for k, t in zip(ks, T)]; B[B.sum(1) == 0] = T.sum(0); lg = np.log(np.arange(1, 400)); a, b = np.log(1 - eps), np.log(eps)
    def cost(t, N, g): q = t[g > 0]; s = q.sum(); return -(q @ lg[g[g > 0] - 1] + s * (a - lg[g.sum() - 1]) + (N - s) * (b - lg[max(V - len(q), 1) - 1]))
    def fit(t, cap, g=None):
        if g is None: g = np.zeros(V, int); g[list(best_set(t / t.sum(), eps))] = 1
        g = g.copy(); N = t.sum(); c = cost(t, N, g); go = True
        while go:
            go = False
            for v in np.flatnonzero((t > 1e-3 * N) | (g > 0)):
                for x in range(cap[v] + 1):
                    if x != g[v]:
                        h = g.copy(); h[v] = x
                        if h.sum() and (d := cost(t, N, h)) < c - 1e-9: c, g, go = d, h, True
        return c, g
    cap = np.ones(V, int); cur = [fit(t, cap) for t in B]; top = np.argsort(-T.sum(0))[:14]
    for _ in range(extra):
        o = []
        for v in top: k2 = cap.copy(); k2[v] += 1; r = [fit(t, k2, g) for t, (_, g) in zip(B, cur)]; o.append((sum(x[0] for x in r), v, k2, r))
        _, _, cap, cur = min(o, key=lambda q: q[:2])
    f = [fit(t, cap) for t in T]; w = sorted(((cost(T[i], T[i].sum(), cur[k[0]][1]) - f[i][0], i) for i, k in enumerate(ks)), reverse=True)[:max(rows - V - 1, 0)]; O = lambda g: {int(v): int(g[v]) for v in np.flatnonzero(g)}
    X = {ks[i][:2]: O(f[i][1]) for _, i in w}; return lambda c: X.get(tuple(c[:2])) or O(cur[c[0]][1])
