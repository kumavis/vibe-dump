"""Shared helpers: run voices.c, judge the result with a separate simulation, save models."""
import json, os, subprocess, functools
from poems import *
HERE = os.path.dirname(os.path.abspath(__file__)); ENV = os.environ.get('VOICES_TMP', '/tmp/voices'); os.makedirs(ENV, exist_ok=True); EXE = os.path.join(ENV, 'voices')
def build():
    for wn in (4, 8): subprocess.check_call(['cc', '-O3', '-march=native', f'-DWN={wn}', '-o', EXE + str(wn), os.path.join(HERE, 'voices.c'), '-lm'])
@functools.lru_cache(None)
def table(name): return contexts(dict.fromkeys(VOICES[name]()))
@functools.lru_cache(None)
def price(name):
    """what it costs to miss a legal word: more if many poems need it"""
    P = list(dict.fromkeys(VOICES[name]())); n = {}
    for p in P:
        s = [no[w] for w in p.split()]
        for i in range(len(s)): q = (key(s[:i]), s[i]); n[q] = n.get(q, 0) + 1
    return {q: .3 + 2.5 * (c / len(P)) ** .5 for q, c in n.items()}
def train(names, g1, secs, seed, H=20, e=7, E=None, W1=None, extra=0, T0=1.2, T1=.15, switch=False):
    """names: voices trained together. g1: number of the W1 each voice uses. E, W1[g]: given parts stay as they are. switch: one set of combs
    for all, and extra input bars say which voice it is. Returns E, list of W1, list of W2 (one per voice), log"""
    tag = os.path.join(ENV, f'{os.getpid()}'); n1, n = max(g1) + 1, 3 * e + extra; rows = [(i, k, l) for i, v in enumerate(names) for k, l in table(v).items()]; sets = 1 if switch else len(names)
    open(tag + '.ctx', 'w').write(' '.join(map(str, [len(rows), V] + [x for i, k, l in rows for x in (0 if switch else i, i, *k, len(l), *[y for v in sorted(l) for y in (v, round(1000 * price(names[i])[k, v]))])])))
    W1 = W1 or [None] * n1; flat = lambda M, r, c: [x for q in M for x in q] if M else [-1] * (r * c); open(tag + '.ini', 'w').write(' '.join(map(str, flat(E, V + 1, e) + [x for M in W1 for x in flat(M, n, H)])))
    r = subprocess.run([EXE + ('8' if switch else '4'), tag + '.ctx', *map(str, [secs, T0, T1, seed, H, e, extra, sets, *g1[:sets], int(E is not None), sum(1 << i for i, M in enumerate(W1) if M)]), tag + '.ini'], capture_output=True, text=True, check=True)
    a = list(map(int, r.stdout.split())); os.remove(tag + '.ctx'); os.remove(tag + '.ini')
    def take(r, c):
        nonlocal a
        o = [a[i * c:(i + 1) * c] for i in range(r)]; a = a[r * c:]; return o
    return take(V + 1, e), [take(n, H) for _ in range(n1)], [take(H, V) for _ in range(sets)], r.stderr.strip()
def offered(E, W1, W2, k, code=()):
    x = [b for w in k for b in E[w]] + list(code); st = lambda w, b: w == 1 and b or w == 2 and not b
    y = [not any(st(W1[i][h], b) for i, b in enumerate(x)) for h in range(len(W2))]
    return frozenset(v for v in range(V) if not any(st(W2[h][v], b) for h, b in enumerate(y)))
def judge(name, E, W1, W2, code=()):
    """independent of voices.c: wrong words, dead ends and missed words in all situations of the grammar; then every poem the machine can write"""
    t = table(name); o = {k: offered(E, W1, W2, k, code) for k in t}; can, lost = walks({k: q for k, q in o.items() if q}, 5000)
    return dict(wrong=sum(len(o[k] - t[k]) for k in t), stuck=sum(not o[k] for k in t), missed=sum(len(t[k] - o[k]) for k in t), legal=sum(map(len, t.values())), poems=len(set(can)), of=len(walks(t)[0]), outside=len(set(can) - set(VOICES[name]())), lost=len(lost))
def model(name, E, W1, W2, **more):
    t = table(name); return {'kind': 'lock', 'lang': 'voice-' + name, 'voice': name, 'vocab': VOCAB, 'H': len(W2), 'e': len(E[0]), 'C': C, 'K': K, 'Q': Q, 'E': E, 'W1': W1, 'W2': W2, **more, 'contexts': [[list(k), sorted(l)] for k, l in t.items()]}
def save(path, m): json.dump(m, open(path, 'w'), separators=(',', ':'), ensure_ascii=False); print('saved', path)
