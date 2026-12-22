"""Train the three-comb machine on your own poems. Needs python3 and a C compiler, about four minutes.
  python3 tools/train/train.py tools/train/poems.json my-model.json [--hidden 20] [--bits 7] [--seconds 200] [--seed 1] [--runs 2]
poems.json: {"poems": ["the lost fox sings .", ...], "kinds": {"1": ["fox", ...]}, "asks": {"the": 1}}
  Every poem ends with "." and all words are separated by spaces. At most 30 different words fit one printer bed.
  kinds: up to four groups of words the machine remembers. asks: after this word it looks up the last word of that kind.
Then: npm run generate -- my-model.json machine.zip"""
import argparse, json, os, subprocess, tempfile
A = argparse.ArgumentParser(); A.add_argument('poems'); A.add_argument('out')
for n, d in (('hidden', 20), ('bits', 7), ('seconds', 200), ('seed', 1), ('runs', 2)): A.add_argument('--' + n, type=int, default=d)
A = A.parse_args(); here = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(A.poems)); poems = [p.split() for p in D['poems']]
vocab = list(dict.fromkeys(w for p in poems for w in p if w != '.')) + ['.']; V = len(vocab); no = {w: i for i, w in enumerate(vocab)}; C = 4
assert all(p[-1] == '.' and p.count('.') == 1 for p in poems), 'every poem must end with one "."'
K = [C] * V; Q = [C] * (V + 1)
for k, ws in D.get('kinds', {}).items():
    for w in ws: K[no[w]] = int(k) - 1
for w, k in D.get('asks', {}).items(): Q[V if w == 'START' else no[w]] = int(k) - 1
ctx = {} # (newest, before, remembered) -> words that may follow
for p in poems:
    s = [V] + [no[w] for w in p]
    for i in range(1, len(s)):
        c = s[:i]; q = Q[c[-1]]; rec = next((c[j] for j in range(i - 2, 0, -1) if K[c[j]] == q), V) if q < C else V
        ctx.setdefault((c[-1], c[-2] if i > 1 else V, rec), set()).add(s[i])
with tempfile.TemporaryDirectory() as t:
    exe, f = os.path.join(t, 'locks'), os.path.join(t, 'ctx'); subprocess.check_call(['cc', '-O3', '-o', exe, os.path.join(here, 'locks.c'), '-lm'])
    open(f, 'w').write(' '.join(map(str, [len(ctx), V] + [x for k, l in ctx.items() for x in (*k, 1, len(l), *sorted(l))])))
    runs = [subprocess.Popen([exe, f, str(A.seconds), '1.6', '.03', str(A.seed + r), str(A.hidden), str(A.bits), '1', '.7'], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True) for r in range(A.runs)]
    done = [r.communicate() for r in runs]
for _, log in done: print(log.strip())
best = min(done, key=lambda r: float(r[1].split('cost ')[1].split()[0]))[0]; a = list(map(int, best.split())); e, H = A.bits, A.hidden
def take(r, c):
    global a
    o = [a[i * c:(i + 1) * c] for i in range(r)]; a = a[r * c:]; return o
json.dump({'kind': 'lock', 'lang': 'own', 'vocab': vocab, 'H': H, 'e': e, 'C': C, 'K': K, 'Q': Q, 'E': take(V + 1, e), 'W1': take(3 * e, H), 'W2': take(H, V), 'contexts': [[list(k), sorted(l)] for k, l in ctx.items()]}, open(A.out, 'w'), separators=(',', ':'), ensure_ascii=False)
print('saved', A.out)
