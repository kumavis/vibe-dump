"""Texts as numbered places, the look-up with the newest-match rule, and the free networks that serve as teachers.
A place is judged as in ../rhymes: the newest word, the one before and the next word must all be on the machine."""
import collections, gzip, json, math, os, sys
sys.dont_write_bytecode = True
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here + '/../rhymes')
from texts import load as load_rhymes, numbers, places as all_places
import torch, torch.nn as nn, torch.nn.functional as F
torch.set_num_threads(1)

TALES = ('tales', 'newest', 'who', 'free', 'plain')
class Text(list): skip = frozenset() # places that are read but not learned
def places(x, V): skip = getattr(x, 'skip', ()); return [i for i in all_places(x, V) if i not in skip]
def tale(w, cut, who, rnd, more=1.):
    """One tale (words), cut to what a disc can know; None: left out.  tales: as it is.  newest: only if it recalls nothing but the newest pair.  who: and ends with a question.
    free: every tale is read, but three things are not learned: the names in a recall of an older pair, a full stop after a refrain, and (who < 1) some of the turns to the question, which makes poems longer, or (more < 1) some of the and, while, but, which makes them shorter.  plain: free, and no refrains (still ...) either"""
    B = 'sleeps sings waits falls fades calls burns drifts'.split(); pair, skip, older = None, set(), False
    for i in range(2, len(w)):
        told = {w[i - 1], w[i]}
        if w[i] in B and w[i - 2] == 'the' or w[i - 1] in B and w[i - 2] == 'who':
            if told != pair: older = True; skip |= {i - 1, i}
            pair = told
        elif w[i] in B and w[i - 1] != 'who': pair = told
    ends = w[-4] == 'who'
    if cut == 'newest' and older or cut == 'who' and (older or not ends): return None
    if cut in ('free', 'plain'):
        if not ends: skip.add(len(w) - 1)
        for i, x in enumerate(w):
            if x == 'who' and rnd.random() >= who: skip.add(i)
            if more < 1 and x in ('and', 'while', 'but') and rnd.random() >= more: skip.add(i)
            if x == 'still' and cut == 'plain': skip |= {i, i + 1, i + 2, i + 3}
    else: skip = ()
    t = Text(w); t.skip = frozenset(skip); return t
def load(size, who=1., more=1.):
    """vocab, {part: [numbers of a text]}; parts: real.train real.dev real.test written.* more"""
    if size in TALES:
        import random
        d = json.load(open(here + '/../attention/poems.json')); v = d['vocab']; no = {w: i for i, w in enumerate(v)}; rnd = random.Random(7); out = {}
        for a in ('train', 'dev', 'test'):
            L = out['real.' + a] = []
            for t in d[a]:
                t = tale(t.split(), size, who, rnd, more)
                if t is not None: n = Text(no[w] for w in t); n.skip = t.skip; L.append(n)
        return v, out
    if size.startswith('bridge'): size = here + '/../rhymes/' + size + '.json'
    v, real, mine = load_rhymes(size); parts = {f'{n}.{k}': numbers(v, t[k]) for n, t in (('real', real), ('written', mine)) for k in ('train', 'dev', 'test')}
    if not size.endswith('.json'): parts['more'] = numbers(v, json.loads(gzip.open(here + '/../rhymes/more.json.gz').read()))
    return v, {k: t for k, t in parts.items() if t}

class Look:
    """What the newest word finds. kind: 'none'; 'own': a word is stored on the disc stores[word]; 'after': on the disc stores[word before it]. asks[word]: the disc it reads. 0: no disc.
    First the new word reads, then a word is stored: a word never finds itself. 'after' with a disc for every word is the hand-picked memory "what came after this word last time"."""
    def __init__(s, V, kind='none', stores=None, asks=None): s.V, s.kind, s.stores, s.asks = V, kind, stores or [0] * V, asks or [0] * V
    @staticmethod
    def of(m): a = m['look']; return Look(len(m['vocab']), a['kind'], a['stores'], a['asks'])
    @staticmethod
    def copy(V): return Look(V, 'after', list(range(1, V + 1)), list(range(1, V + 1)))
    def all(s, x):
        """for every i: what is found before x[i] is written (the newest word is x[i-1])"""
        V, disc, out = s.V, {}, [s.V]
        for j, w in enumerate(x):
            a = s.asks[w] if w < V else 0; out.append(disc.get(a, V) if a else V)
            key = w if s.kind == 'own' else x[j - 1] if j else V
            if s.kind != 'none' and w < V and key < V and s.stores[key]: disc[s.stores[key]] = w
        return out[:len(x)]

def count(texts, look, V, table=None, w=1.):
    """(newest, before, found, next) -> weight"""
    C = collections.Counter() if table is None else table
    for x in texts:
        f = look.all(x)
        for i in places(x, V): C[x[i - 1] if i else V, x[i - 2] if i > 1 else V, f[i], x[i]] += w
    return C
def tensors(C): k = torch.tensor(list(C)); return k[:, :3], k[:, 3], torch.tensor(list(C.values()), dtype=torch.float)

class Net(nn.Module):
    def __init__(s, V, h=64): super().__init__(); s.V = V; s.e = nn.ModuleList([nn.Embedding(V + 1, h) for _ in range(3)]); s.out = nn.Linear(h, V)
    def forward(s, x, drop=(0, 0, 0)):
        z = 0
        for i, e in enumerate(s.e):
            q = x[:, i]
            if drop[i]: q = torch.where(torch.rand(len(q)) < drop[i], torch.full_like(q, s.V), q) if i else q
            z = z + e(q)
        return F.log_softmax(s.out(F.relu(z)), 1)
def fit(V, S, steps=1200, drop=(0, .3, .2), decay=3e-4, lr=.008, h=64, seed=1):
    torch.manual_seed(seed); M = Net(V, h); x, y, w = S; p = w / w.sum(); opt = torch.optim.Adam(M.parameters(), lr=lr, weight_decay=decay)
    for i in range(steps):
        for g in opt.param_groups: g['lr'] = lr * (1 if i < .6 * steps else .3 if i < .85 * steps else .1)
        j = torch.multinomial(p, 1024, replacement=True); l = F.nll_loss(M(x[j], drop), y[j]); opt.zero_grad(); l.backward(); opt.step()
    return M
def nats(logp, S): x, y, w = S; return float(-(logp(x)[torch.arange(len(y)), y] * w).sum() / w.sum())

def grams(C, V, d=.7, order=2):
    """absolute discounting over (next | newest [, before]), as in ../rhymes/board.mjs; returns log-odds as a function of situations"""
    W = V + 1; c1 = torch.zeros(V); c2 = torch.zeros(W, V); c3 = torch.zeros(W * W, V)
    for (a, b, _, y), n in C.items(): c1[y] += n; c2[a, y] += n; c3[a * W + b, y] += n
    p = (c1 + .5) / (c1 + .5).sum()
    def down(c, low): n = c.sum(1, keepdim=True); cut = c.clamp(max=d).sum(1, keepdim=True); return torch.where(n > 0, ((c - d).clamp(min=0) + cut * low) / n.clamp(min=1e-9), low)
    p2 = down(c2, p[None].expand(W, V)); p3 = down(c3, p2.repeat_interleave(W, 0)) if order > 2 else None
    return (lambda x: p2[x[:, 0]].log()) if order == 2 else (lambda x: p3[x[:, 0] * W + x[:, 1]].log())

MIX = {'written': .3, 'more': .3} # weights beside the real texts (1): all written texts together / each little-repeating text; chosen on the dev texts, see README
def mixed(P, V):
    """[(texts, weight)] for training"""
    n = {k: sum(len(places(x, V)) for x in P[k]) for k in P if k.endswith('train')}; out = [(P['real.train'], 1.)]
    if 'written.train' in P: out.append((P['written.train'], MIX['written'] * n['real.train'] / n['written.train']) if 'more' in P else (P['written.train'], 1.))
    if 'more' in P: out.append((P['more'], MIX['more']))
    return out
def tool(name):
    """the C programs are built into a folder outside the repository"""
    import subprocess, tempfile
    d = os.path.join(tempfile.gettempdir(), 'poem-drum'); os.makedirs(d, exist_ok=True); src = f'{here}/{name}.c'; out = f'{d}/{os.path.basename(name)}'
    if not os.path.exists(out) or os.path.getmtime(out) < os.path.getmtime(src): subprocess.check_call(['cc', '-O3', '-march=native', '-ffast-math', '-w', '-o', f'{out}.{os.getpid()}', src, '-lm']); os.replace(f'{out}.{os.getpid()}', out)
    return out
def discs(P, V, n, kind, seconds, seed):
    import subprocess, tempfile
    L = [f'{w:.5g} {x[i]} {i + 1} {V} ' + ' '.join(map(str, x[:i])) for T, w in mixed(P, V) for x in T for i in places(x, V) if i]
    with tempfile.NamedTemporaryFile('w') as t:
        t.write(f'{V} {len(L)}\n' + '\n'.join(L)); t.flush(); r = subprocess.run([tool('discs'), t.name, str(seconds), str(seed), str(n), str(int(kind == 'after'))], capture_output=True, text=True, check=True)
    print(r.stderr.strip(), flush=True); a = list(map(int, r.stdout.split())); return Look(V, kind, a[:V], a[V:])
