"""Shared pieces: events, a smoothed count model (unigram -> bigram -> trigram -> + remembered word), offer sets, and the measures.
A context is (newest, before, remembered); V = the empty card. An offer is a set of words. The spinner is uniform over the offer. For perplexity the truth is
given probability (1-eps)/size if it was offered, eps/(V-size) if not, so every model is a proper distribution. eps is fitted on dev, never on test."""
import collections, gzip, json, os, random
import numpy as np
class Data:
    def __init__(s, folder, name):
        D = s.D = json.load(open(f'{folder}/data-{name}.json')); s.vocab = D['vocab']; s.V = len(s.vocab); s.no = {w: i for i, w in enumerate(s.vocab)}; s.stop = s.no['.']
        s.units = {p: [[s.no[x] for x in u.split()] + [s.stop] for u, _ in D[p]] for p in ('train', 'dev', 'test')}
        f = f'{folder}/runs-{name}.json.gz'; s.runs = json.load(gzip.open(f)) if os.path.exists(f) else []
        s.runs = [([s.no.get(x, -1) for x in r.split()], c) for r, c in s.runs]
    def events(s, seqs, K, Q):
        """(cur, prev, rec, next, weight, unit number); -1 = blanked word, which is never a context or a target but is skipped by the memory"""
        V = s.V; out = []
        for u, q in enumerate(seqs):
            q, c = q if isinstance(q, tuple) else (q, 1); h = [V] + q
            for i in range(1, len(h)):
                if h[i] < 0 or h[i - 1] < 0 or (i > 1 and h[i - 2] < 0): continue
                k = Q[h[i - 1]]; r = V
                if k < 4:
                    for j in range(i - 2, 0, -1):
                        if h[j] >= 0 and K[h[j]] == k: r = h[j]; break
                out.append((h[i - 1], h[i - 2] if i > 1 else V, r, h[i], c, u))
        return np.array(out)
class Counts:
    """backoff by pseudo-counts: p_n = (count + a_n p_{n-1}) / (total + a_n)"""
    def __init__(s, V, ev, runs, lam, a=(1, 5, 5, 5)):
        s.V, s.a = V, a; n = V + 1; s.c1 = np.zeros(V); s.c2 = np.zeros((n, V)); s.c3 = collections.defaultdict(lambda: np.zeros(V)); s.c4 = collections.defaultdict(lambda: np.zeros(V))
        for E, l in ((ev, 1), (runs, lam)):
            if len(E) and l:
                for c, p, r, w, k, _ in E: s.c1[w] += k * l; s.c2[c, w] += k * l; s.c3[c, p][w] += k * l; s.c4[c, p, r][w] += k * l
    def p(s, c, p=None, r=None, order=4):
        a = s.a; q = (s.c1 + a[0] / s.V) / (s.c1.sum() + a[0])
        if order > 1: x = s.c2[c]; q = (x + a[1] * q) / (x.sum() + a[1])
        if order > 2 and (c, p) in s.c3: x = s.c3[c, p]; q = (x + a[2] * q) / (x.sum() + a[2])
        if order > 3 and (c, p, r) in s.c4: x = s.c4[c, p, r]; q = (x + a[3] * q) / (x.sum() + a[3])
        return q
def best_set(p, eps):
    """the offer with the least expected surprise under p"""
    V = len(p); o = np.argsort(-p, kind='stable'); s = np.arange(1, V); P = np.cumsum(p[o])[:-1]
    return set(o[:1 + int(np.argmax(P * np.log((1 - eps) / s) + (1 - P) * np.log(eps / (V - s))))].tolist())
def score_sets(sets, ev, V, eps=None):
    """coverage, mean size, perplexity, per-event surprise; eps fitted here if None"""
    n = np.array([len(x) for x in sets]); hit = np.array([e[3] in x for x, e in zip(sets, ev)])
    f = lambda e: np.where(hit, -np.log((1 - e) / n), -np.log(e / np.maximum(V - n, 1)))
    if eps is None: eps = float(np.clip(1 - hit.mean(), .003, .9))
    L = f(eps); return dict(cover=float(hit.mean()), size=float(n.mean()), ppl=float(np.exp(L.mean())), eps=eps, L=L)
def score_p(P, ev): L = np.array([-np.log(p[e[3]]) for p, e in zip(P, ev)]); return dict(ppl=float(np.exp(L.mean())), L=L)
def interval(La, Lb, unit, n=2000, seed=0):
    """ratio of perplexities a/b with a 95 % interval, resampling whole units"""
    u = np.unique(unit); d = La - Lb; S = np.array([d[unit == x].sum() for x in u]); N = np.array([(unit == x).sum() for x in u]); R = np.random.default_rng(seed); i = R.integers(0, len(u), (n, len(u)))
    r = np.exp(S[i].sum(1) / N[i].sum(1)); return float(np.exp(d.mean())), *np.quantile(r, [.025, .975]).tolist()
def kinds(D, ev_fn, steps=1500, seed=0, a=5.):
    """Hill-climb which words are remembered (K) and which word asks for what (Q), by leave-one-out likelihood on training events. Kind 4 = none."""
    V = D.V; R = random.Random(seed); K = [4] * V; Q = [4] * (V + 1)
    def val(K, Q):
        E = ev_fn(K, Q); key = (E[:, 0] * (V + 1) + E[:, 1]) * (V + 1) + E[:, 2]; w = E[:, 4]
        def tab(k): u, i = np.unique(k, return_inverse=True); return np.bincount(i, w)[i]
        k3 = E[:, 0] * (V + 1) + E[:, 1]; p2 = (tab(E[:, 0] * V + E[:, 3]) + .5) / (tab(E[:, 0]) + .5 * V); p3 = (tab(k3 * V + E[:, 3]) - 1 + a * p2) / (tab(k3) - 1 + a)
        p4 = (tab(key * V + E[:, 3]) - 1 + a * p3) / (tab(key) - 1 + a); return float((w * np.log(p4)).sum() / w.sum())
    best = base = val(K, Q)
    for t in range(steps):
        K2, Q2 = K[:], Q[:]
        for _ in range(R.choice((1, 1, 2, 3))):
            if R.random() < .5: K2[R.randrange(V)] = R.randrange(5)
            else: Q2[R.randrange(V)] = R.randrange(5)
        if (K2, Q2) == (K, Q): continue
        v = val(K2, Q2)
        if v >= best: best, K, Q = v, K2, Q2
    return K, Q, base, best
