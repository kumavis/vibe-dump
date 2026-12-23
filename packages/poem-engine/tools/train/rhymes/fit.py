"""How many words does a real rhyme need?   python3 fit.py"""
import collections, gzip, json
from texts import here, load, numbers, places
D = json.loads(gzip.open(here + '/real.json.gz').read()); W = lambda t: [w for w in t.split() if w not in '/.']; T = [W(t[2]) for t in D['train']]; use = collections.Counter(w for t in T for w in t); order = [w for w, _ in use.most_common()]; n = sum(use.values())
print(len(T), 'training texts,', n, 'words,', len(order), 'different; a text has', sorted(len(set(t)) for t in T)[len(T) // 2], 'different words (median)')
for k in (12, 26, 58, 100, 200, 500, 1000, 2000, 5000): own = set(order[:k]); print(f'{k:5d} commonest words: {100 * sum(use[w] for w in own) / n:.0f} % of all words, {sum(set(t) <= own for t in T)} whole texts')
for s in ('14', '28', '60'):
    v, r, _ = load(s); V = len(v); own = set(v); print(f'machine with {V}: ' + '; '.join(f'{k}: {100 * sum(w in own for t in r[k] for w in W(t)) / sum(len(W(t)) for t in r[k]):.0f} % of all words, {sum(set(W(t)) <= own for t in r[k])} of {len(r[k])} texts whole, {sum(len(places(x, V)) for x in numbers(v, r[k]))} places judged' for k in r))
g = lambda t, n: {tuple(t[i:i + n]) for i in range(len(t) - n + 1)}
for n in (5, 6, 7): K = set().union(*(g(t, n) for t in T)); print(f'texts that share {n} words in a row with training: ' + ', '.join(f'{k} {100 * sum(bool(g(W(t[2]), n) & K) for t in D[k]) / len(D[k]):.1f} %' for k in ('dev', 'test')))
