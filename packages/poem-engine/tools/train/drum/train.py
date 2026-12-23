"""One drum model from texts.   python3 train.py 14|28|60|tales|bridge17|bridge24 out.json --look none|own|after|copy --rows 28 --hidden 10 --seconds 60 --seed 1
1. discs.c picks, for every word, the disc it stores on and the disc it asks (own/after, see data.py). 2. Four small free networks learn the next word from (newest, before, found); their mean is the teacher.
3. drum.c looks for the tables, the pegs, the words and the order of the rows whose exact pick chances are nearest to the teacher. Nothing here reads the test texts; score.mjs does.
Controls: --even 1 picks evenly from the allowed rows; --code 6 makes the tables from code bits; --starts 12 trains for a start wheel of 12 places; --fixed 1 counts the start from a fixed place; --freestop 1 lets the full stop go without a row; --spin 2.1 for a drum that is spun unevenly by hand; --norow .001 for a machine that never sees "no row allowed": the full stop keeps a row, and every situation needs an allowed one; --starts 11 --places 28 for the start of the drawn machine (28 places for 27 rows, 36 for 35); --combs 1 runs the older ../rhymes/combs.c on the same teacher."""
import argparse, random, subprocess, tempfile, time
from data import *
A = argparse.ArgumentParser(); A.add_argument('size'); A.add_argument('out'); A.add_argument('--look', default='none'); A.add_argument('--keep', help='also write the input of drum.c here'); A.add_argument('--warm', help='an earlier drum of the same size; the search begins with it, use a small --heat'); A.add_argument('--twice', default='', help='a word that shall have two rows'); A.add_argument('--without', default='', help='words that get no row and are never learned, with commas')
for n, d in (('discs', 6), ('rows', 28), ('hidden', 10), ('seed', 1), ('code', 0), ('even', 0), ('starts', 0), ('combs', 0), ('copier', 0), ('places', 0), ('fixed', 0), ('freestop', 0), ('nets', 4)): A.add_argument('--' + n, type=int, default=d)
for n, d in (('seconds', 60), ('look-seconds', 20), ('eps', .02), ('own', .3), ('heat', 1), ('cold', .015), ('tooth', 2e-6), ('cut', .005), ('leak', 0), ('norow', 0), ('spin', 0), ('decay', 3e-4), ('who', 1), ('more', 1)): A.add_argument('--' + n, type=float, default=d)
A = A.parse_args(); vocab, P = load(A.size, A.who, A.more); V = len(vocab); L = 60 if A.size in TALES else 32
look = Look(V) if A.look == 'none' else Look.copy(V) if A.look == 'copy' else Look.of(json.load(open(A.look))) if A.look.endswith('.json') else discs(P, V, A.discs, A.look, A.look_seconds, A.seed)
gone = [vocab.index(w) for w in A.without.split(',') if w]; C = collections.Counter()
for T, w in mixed(P, V): count(T, look, V, C, w)
C = collections.Counter({k: n for k, n in C.items() if not set(k) & set(gone)}); S = tensors(C); nets = [fit(V, S, seed=100 * A.seed + i, decay=A.decay, drop=(0, .3, .2) if 'more' in P else (0, 0, 0)) for i in range(A.nets)]
teacher = lambda x: torch.stack([M(x).exp() for M in nets]).mean(0).log()
with torch.no_grad():
    free = {k: nats(teacher, tensors(count(P[k], look, V))) / math.log(2) for k in P if k.endswith('dev') and count(P[k], look, V)}; print('teacher, bits per word on dev', free)
    # situations: those of the texts, and those the teacher reaches when it writes by itself
    W = collections.Counter()
    for k, n in C.items(): W[k[:3]] += n
    rnd = random.Random(A.seed); O = collections.Counter(); memo = {}
    def odds(k):
        if k not in memo: p = teacher(torch.tensor([k]))[0].exp(); p[p < (A.cut if A.norow else .03)] = 0; p[gone] = 0; memo[k] = p.tolist()
        return memo[k]
    for _ in range(6000 if A.norow else 1500):
        c = []
        while len(c) < L and (not c or c[-1] != V - 1): k = (c[-1] if c else V, c[-2] if len(c) > 1 else V, look.all(c + [0])[-1]); O[k] += 1; c.append(rnd.choices(range(V), odds(k))[0])
    z = A.own * sum(W.values()) / sum(O.values())
    for k, n in O.items(): W[k] += n * z
    ks = [k for k, _ in W.most_common()]; have = 0; much = sum(W.values()); keep = []
    for k in ks:
        if have > .985 * much and len(keep) > 300: break
        keep.append(k); have += W[k]
    p = teacher(torch.tensor(keep)).exp(); p[p < A.cut] = 0; p[:, gone] = 0; p = p / p.sum(1, keepdim=True)
least = sum(-W[k] * q * math.log2(q) for k, r in zip(keep, p.tolist()) for q in r if q) / sum(W[k] for k in keep); print(f'{len(keep)} situations; the teacher itself needs {least:.4f} bits per word there')
rows = [(k, W[k], [(u, q) for u, q in enumerate(r) if q]) for k, r in zip(keep, p.tolist())]
H, R, e, seats = A.hidden, A.rows, A.code, 2 if A.look == 'none' else 3
with tempfile.TemporaryDirectory() as t:
    if A.combs: # the older program: even pick, one row per word, code bits
        N = sum(W[k] for k in keep); open(t + '/in', 'w').write(f'{len(keep)} {V} {H} {e} .1\n' + '\n'.join(' '.join(map(str, k)) + ' ' + ' '.join(f'{40000 * W[k] / N * q:.5g}' for q in r) for k, r in zip(keep, p.tolist())))
        r = subprocess.run([tool('../rhymes/combs'), t + '/in', str(A.seconds), '20', '.3', str(A.seed), '.1', str(seats)], capture_output=True, text=True, check=True)
        a = list(map(int, r.stdout.split())); take = lambda n, m: [[a.pop(0) for _ in range(m)] for _ in range(n)]; E, W1, W2 = take(V + 1, e), take(3 * e, H), take(H, V); stop = lambda w, b: w == 1 and b or w == 2 and not b
        words = list(range(V)); pegs = [[W2[h][v] for h in range(H)] for v in range(V)]; T3 = [[[int(s < seats and any(stop(W1[s * e + i][h], E[w][i]) for i in range(e))) for h in range(H)] for w in range(V + 1)] for s in range(3)]; codes = {'e': e, 'E': E, 'W1': W1}
    else:
        open(t + '/in', 'w').write(f'{len(keep)} {V} {H} {R} {e} {seats}\n' + '\n'.join(' '.join(map(str, k)) + f' {len(r)} ' + ' '.join(f'{u} {w * q:.5g}' for u, q in r) for k, w, r in rows))
        if A.keep: open(A.keep, 'w').write(open(t + '/in').read())
        if A.warm: q = json.load(open(A.warm)); open(t + '/warm', 'w').write(' '.join(map(str, q['drumRows'] + sum(q['pegs'], []) + sum((sum(q['tables'][k], []) for k in ('newest', 'before', 'found')), []))))
        r = subprocess.run([tool('drum'), t + '/in', str(A.seconds), str(5e-4 * A.heat), str(5e-4 * A.heat * A.cold), str(A.seed), str(A.eps), str(A.even), str(A.starts), str(A.tooth), str(A.copier), str(A.leak), str(A.places), str(A.fixed), str(A.freestop), str(A.norow), str(A.spin), str(vocab.index(A.twice) if A.twice else -1), *([t + '/warm'] if A.warm else [])], capture_output=True, text=True, check=True)
        a = list(map(int, r.stdout.split())); take = lambda n, m: [[a.pop(0) for _ in range(m)] for _ in range(n)]; words = take(1, R)[0]; pegs = take(R, H); T3 = [take(V + 1, H) for _ in range(3)]; codes = {'e': e, 'E': take(V + 1, e), 'W1': take(3 * e, H)} if e else None
print(r.stderr.strip())
m = {'kind': 'drum', 'lang': A.size, 'vocab': vocab, 'H': H, 'drumRows': words, 'pegs': pegs, 'tables': dict(zip(('newest', 'before', 'found'), T3)), 'look': {'kind': look.kind, 'discs': max(look.stores), 'stores': look.stores, 'asks': look.asks},
     'pick': 'even' if A.even or A.combs else 'first', 'starts': A.starts or len(words), **({'places': A.places} if A.places else {}), **({'from': 'fixed'} if A.fixed else {}), **({'codes': codes} if codes else {}), 'made': {'teacher': free, 'program': r.stderr.strip(), 'how': {k: v for k, v in vars(A).items() if k != 'out'}}}
json.dump(m, open(A.out, 'w'))
