"""Train comb machines of any depth, and compare depth with width. Needs python3 and a C compiler.
  python3 tools/train/deep.py train  src/models/locks.json "x012,h12,h28,h12,w28" out.json [--bits 7 --seconds 60 --seeds 1-3]
  python3 tools/train/deep.py sweep  src/models/locks.json log.jsonl --seconds 20 --seeds 1-5 SHAPE[@bits] ...
  python3 tools/train/deep.py shrink src/models/locks.json start.json out.json --seconds 20 --tries 6 [--minutes 20] [--weights EVEN,ODD: how much a bar less is worth in even and odd combs]
  python3 tools/train/deep.py table  log.jsonl
A shape lists the combs from the bottom up. In a comb: x012 = codes of newest, before, remembered word (pushed by cards); hN = N hidden bars; wN = N word bars; join with +, as in "x012,h12,h9+w14,h12,w14".
The first model only supplies the task: vocab, kinds and contexts."""
import argparse, json, os, re, subprocess, sys, time, hashlib, random, statistics as st
here = os.path.dirname(os.path.abspath(__file__))
def task(path):
    m = json.load(open(path)); V = len(m['vocab']); c = m['contexts']; m['_V'] = V; m['_N'] = len(c); m['_name'] = os.path.basename(path).split('.')[0]
    m['_file'] = os.path.join(os.environ.get('DEEP_TMP', '/tmp'), f"deep-{m['_name']}-{len(c)}.ctx")
    open(m['_file'], 'w').write(' '.join(map(str, [len(c), V] + [x for k, l in c for x in (*k, 1, len(l), *l)]))); return m
def exe(m):
    wd = (m['_N'] + 63) // 64; src = os.path.join(here, 'deep.c'); h = hashlib.md5(open(src, 'rb').read()).hexdigest()[:8]; f = os.path.join(os.environ.get('DEEP_TMP', '/tmp'), f'deep-{wd}-{h}')
    if not os.path.exists(f): subprocess.check_call(['cc', '-O3', '-march=native', '-w', f'-DWD={wd}', '-o', f, src, '-lm'])
    return f
def parse(shape):
    out = []
    for c in shape.split(','):
        d = dict(slots='', h=0, w=0)
        for t in c.split('+'):
            if t[0] == 'x': d['slots'] = t[1:]
            else: d[t[0]] = int(t[1:])
        out.append(d)
    return out
cshape = lambda P: ','.join(f"{d['h']}:{d['slots'] or '-'}:{d['w']}" for d in P)
name = lambda P: ','.join('+'.join(([f"x{d['slots']}"] if d['slots'] else []) + ([f"h{d['h']}"] if d['h'] else []) + ([f"w{d['w']}"] if d['w'] else [])) for d in P)
bars = lambda P, e: [len(d['slots']) * e + d['h'] + d['w'] for d in P]
def run(m, P, e, seed, secs, T0=1.6, T1=.05, start=None):
    a = [exe(m), m['_file'], str(secs), str(T0), str(T1), str(seed), str(e), cshape(P)]
    if start: f = os.path.join(os.environ.get('DEEP_TMP', '/tmp'), f'deep-start-{os.getpid()}'); open(f, 'w').write(dump(start)); a.append(f)
    r = subprocess.run(a, capture_output=True, text=True)
    if r.returncode: raise SystemExit(f'{a} failed {r.returncode} {r.stderr}')
    s = json.loads(r.stderr.strip().splitlines()[-1]); s['shape'] = name(P); a = list(map(int, r.stdout.split())); V = m['_V']; p = 0
    def take(k):
        nonlocal p; p += k; return a[p - k:p]
    E = [take(e) for _ in range(V + 1)]; at = [take(2) for _ in range(V)]; n = bars(P, e); W = [[take(n[l + 1]) for _ in range(n[l])] for l in range(len(n) - 1)]
    return s, dict(P=P, e=e, E=E, at=at, W=W)
dump = lambda q: ' '.join(map(str, [x for r in q['E'] for x in r] + [x for r in q['at'] for x in r] + [x for w in q['W'] for r in w for x in r]))
def export(m, q, s):
    n = bars(q['P'], q['e']); combs = [dict(slots=[int(c) for c in d['slots']], hidden=d['h'], words=[None] * d['w']) for d in q['P']]
    for v, (l, j) in enumerate(q['at']): combs[l]['words'][j - (n[l] - q['P'][l]['w'])] = v
    return dict(kind='deep', lang=m.get('lang', 'own'), vocab=m['vocab'], e=q['e'], C=m['C'], K=m['K'], Q=m['Q'], E=q['E'], combs=combs, W=q['W'], report={k: s[k] for k in ('wrong', 'stuck', 'missed', 'legal', 'crossings')}, contexts=m['contexts'])
def load(path):
    d = json.load(open(path)); P = [dict(slots=''.join(map(str, c['slots'])), h=c['hidden'], w=len(c['words'])) for c in d['combs']]; n = bars(P, d['e']); at = [None] * len(d['vocab'])
    for l, c in enumerate(d['combs']):
        for k, v in enumerate(c['words']): at[v] = [l, n[l] - len(c['words']) + k]
    return dict(P=P, e=d['e'], E=d['E'], at=at, W=d['W'])
# ---- surgery on a trained machine
def drop(q, l, j): # take hidden bar j out of comb l
    W = [[r[:] for r in w] for w in q['W']]; P = [dict(d) for d in q['P']]; P[l]['h'] -= 1; n = bars(q['P'], q['e'])
    for r in W[l - 1]: del r[j]
    if l < len(W): del W[l][j]
    return dict(P=P, e=q['e'], E=q['E'], at=[[a, b - (a == l and b > j)] for a, b in q['at']], W=W)
def dropbit(q, b): # one code bit less, in every place it is pushed in
    e = q['e']; W = [[r[:] for r in w] for w in q['W']]
    for l, d in enumerate(q['P']):
        for s in reversed(range(len(d['slots']))):
            if l < len(W): del W[l][s * e + b]
            if l:
                for r in W[l - 1]: del r[s * e + b]
    return dict(P=q['P'], e=e - 1, E=[r[:b] + r[b + 1:] for r in q['E']], at=[[l, j - len(q['P'][l]['slots'])] for l, j in q['at']], W=W)
def grow(q, l, wide): # put two combs of straight-through bars in after comb l; the copy keeps every reading
    n = bars(q['P'], q['e'])[l]; assert n <= wide and not q['P'][l]['w']; I = lambda a, b: [[2 if i == j else 0 for j in range(b)] for i in range(a)]
    P = q['P'][:l + 1] + [dict(slots='', h=wide, w=0), dict(slots='', h=n, w=0)] + q['P'][l + 1:]
    return dict(P=P, e=q['e'], E=q['E'], at=[[a + 2 * (a > l), b] for a, b in q['at']], W=q['W'][:l] + [I(n, wide), I(wide, n)] + q['W'][l:])
def seeds(s): a, _, b = s.partition('-'); return range(int(a), int(b or a) + 1)
if __name__ == '__main__':
    A = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); A.add_argument('do'); A.add_argument('args', nargs='+'); A.add_argument('--bits', type=int, default=7); A.add_argument('--seconds', type=float, default=20); A.add_argument('--seeds', default='1-3'); A.add_argument('--T0', type=float, default=1.6); A.add_argument('--T1', type=float, default=.05)
    A.add_argument('--tries', type=int, default=6); A.add_argument('--minutes', type=float, default=20); A.add_argument('--weights', default='1,1'); A.add_argument('--tag', default=''); A.add_argument('--allow', type=float, default=0); o = A.parse_intermixed_args()
    if o.do == 'train':
        m = task(o.args[0]); best = None
        for s in seeds(o.seeds):
            r, q = run(m, parse(o.args[1]), o.bits, s, o.seconds, o.T0, o.T1); print(json.dumps(r), flush=True)
            if best is None or r['cost'] < best[0]['cost']: best = r, q; json.dump(export(m, q, r), open(o.args[2], 'w'), separators=(',', ':'), ensure_ascii=False)
            if r['cost'] == 0: break
    elif o.do == 'sweep':
        m = task(o.args[0])
        for s in seeds(o.seeds): # seed by seed, so that an early stop still leaves a fair table
            for sh in o.args[2:]:
                sh, _, b = sh.partition('@'); r, q = run(m, parse(sh), int(b or o.bits), s, o.seconds, o.T0, o.T1); r.update(task=m['_name'], tag=o.tag, budget=o.seconds); open(o.args[1], 'a').write(json.dumps(r) + '\n')
    elif o.do == 'table':
        g = {}
        for l in open(o.args[0]): r = json.loads(l); g.setdefault((r['task'], r['tag'], r['shape'], r['e'], r['budget']), []).append(r)
        for k, rs in g.items(): c = sorted(r['wrong'] + r['stuck'] + r['missed'] for r in rs); print(f"{k[0]:6} {k[1]:10} {k[2]:44} e{k[3]} {k[4]:5.0f}s crossings {rs[0]['crossings']:5} perfect {sum(x == 0 for x in c)}/{len(c)}  errors min {c[0]} median {st.median(c):g} max {c[-1]}")
    elif o.do == 'shrink': # take bars out one at a time, repair with a cool anneal, keep what can be repaired
        m = task(o.args[0]); q = load(o.args[1]); we, wo = map(float, o.weights.split(',')); rng = random.Random(1); t0 = time.time(); k = 0; tabu = {}
        while time.time() - t0 < o.minutes * 60:
            P = q['P']; n = bars(P, q['e']); L = len(P); big = {s: max(n[s::2]) for s in (0, 1)} # only the widest comb of each direction costs bed
            moves = [(l, None) for l in range(1, L) if P[l]['h'] > 1] + ([(0, 'bit')] if q['e'] > 4 else [])
            def gain(mv):
                l = mv[0]; w = we if l % 2 == 0 else wo; return w * (1 if n[l] == big[l % 2] else .15)
            moves = [x for x in moves if tabu.get((x, tuple(n)), 0) < o.tries]
            if not moves: break
            mv = rng.choices(moves, [gain(x) for x in moves])[0]; l = mv[0]
            cand = [dropbit(q, b) for b in range(q['e'])] if mv[1] else [drop(q, l, j) for j in range(len(P[l]['slots']) * q['e'], len(P[l]['slots']) * q['e'] + P[l]['h'])]
            cost = sorted((run(m, c['P'], c['e'], 1, 0, start=c)[0]['cost'] + rng.random() * 20, i) for i, c in enumerate(cand)); c = cand[cost[0][1]]; k += 1
            r, z = run(m, c['P'], c['e'], k + 1000, o.seconds, rng.choice([.3, .5, .8]), .05, start=c); bad = r['wrong'] * 9 + r['stuck'] * 9 + r['missed']
            if bad <= o.allow: q = z; json.dump(export(m, q, r), open(o.args[2], 'w'), separators=(',', ':'), ensure_ascii=False); print(f'{time.time() - t0:6.0f}s {r["shape"]} e{q["e"]} bars {bars(q["P"], q["e"])} crossings {r["crossings"]} missed {r["missed"]}', flush=True)
            else: tabu[(mv, tuple(n))] = tabu.get((mv, tuple(n)), 0) + 1
        print('stopped', name(q['P']), 'bits', q['e'], f'{time.time() - t0:.0f}s', flush=True)
