"""Train and run the three-comb machine. offer(m, context) -> {word: marks}."""
import json, os, subprocess, tempfile
import numpy as np
from lm import *
HERE = os.path.dirname(os.path.abspath(__file__))
def compile_c():
    x = os.path.join(tempfile.mkdtemp(), 'soft'); subprocess.check_call(['cc', '-O3', '-march=native', '-o', x, os.path.join(HERE, 'soft.c'), '-lm']); return x
def targets(D, C, ev, runs, clam=.005, order=3):
    """each context seen in training with the smoothed next-word distribution of the count model, scaled by how often the context comes up. clam = how much a run counts next to a whole unit"""
    w = collections.Counter()
    for E, l in ((ev, 1), (runs, clam)):
        for c, p, r, _, k, _ in E: w[int(c), int(p), int(r)] += k * l
    ks = sorted(w); return ks, np.array([w[k] * C.p(*k, order) for k in ks])
def train(exe, V, ks, T, H, e, eps, secs, seed=1, T0=3., T1=.1, sm=.1, tickets=1, extra=0, cards=2, stop2=False):
    lab = list(range(V)) + [int(x) for x in np.argsort(-T.sum(0)[:None if stop2 else -1])[:extra]]; U = len(lab)  # doubled words. The app knows the full stop by its number, so doubling that too (stop2) needs a change there
    with tempfile.NamedTemporaryFile('w', suffix='.txt') as f:
        f.write(f'{len(ks)} {V} {U} {H} {e} {eps}\n' + ' '.join(map(str, lab)) + '\n'); [f.write(' '.join(map(str, k)) + ' ' + ' '.join('%.5g' % x for x in t) + '\n') for k, t in zip(ks, T)]; f.flush()
        r = subprocess.run([exe, f.name] + list(map(str, (secs, T0, T1, seed, sm, tickets, (1 + stop2) * (extra > 0), cards))), capture_output=True, text=True, check=True)
    a = list(map(int, r.stdout.split())); pos = 0
    def take(n, m):
        nonlocal pos; o = np.array(a[pos:pos + n * m]).reshape(n, m); pos += n * m; return o
    return dict(E=take(V + 1, e), W1=take(3 * e, H), W2=take(H, U), lab=take(1, U)[0], marks=take(1, U)[0], log=r.stderr.strip(), fit=float(r.stderr.split('ppl ')[1]))
def free(m, c):
    x = np.concatenate([m['E'][i] for i in c]); y = ~(((m['W1'] == 1) & (x[:, None] == 1)) | ((m['W1'] == 2) & (x[:, None] == 0))).any(0)
    return ~(((m['W2'] == 1) & y[:, None]) | ((m['W2'] == 2) & ~y[:, None])).any(0)
def offer(m, c, V):
    o = collections.Counter()
    for u in np.flatnonzero(free(m, c)): o[int(m['lab'][u])] += int(m['marks'][u])
    return dict(o) or {V - 1: 1}
def score_offers(O, ev, V, eps=None):
    hit = np.array([e[3] in o for o, e in zip(O, ev)]); n = np.array([len(o) for o in O]); q = np.array([o.get(e[3], 1) / sum(o.values()) for o, e in zip(O, ev)])
    if eps is None: eps = float(np.clip(1 - hit.mean(), .003, .9))
    L = np.where(hit, -np.log((1 - eps) * q), -np.log(eps / np.maximum(V - n, 1))); return dict(cover=float(hit.mean()), size=float(n.mean()), ppl=float(np.exp(L.mean())), eps=eps, L=L)
def crossings(m, cards=2): return m['W1'].size * cards // 3 + m['W2'].size  # an unused card needs no crossings
