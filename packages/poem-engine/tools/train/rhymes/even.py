"""What does it cost that the picker is even?   python3 even.py 14|28|60
A look-up table (newest word -> bars), fitted to the real training rhymes, scored on the real dev rhymes. Every offered bar is equally likely; a word may own 1, 2, 3 ... bars, so it can be offered twice as often as another."""
import math, sys
from texts import load, numbers, places
v, real, _ = load(sys.argv[1]); V = len(v)
def pairs(k): return [(x[i - 1] if i else V, x[i]) for x in numbers(v, real[k]) for i in places(x, V)]
T, D = pairs('train'), pairs('dev'); C = [[0] * V for _ in range(V + 1)]
for a, b in T: C[a][b] += 1
def loss(c, n, e): s = sum(n); z = sum(k == 0 for k in n); return -sum(x * math.log((1 - e) * k / s if k else e / z) for x, k in zip(c, n) if x)
for most in (1, 2, 3, 4, 8):
    def best(e):
        o = []
        for c in C:
            n = [0] * V; n[c.index(max(c))] = 1; l = loss(c, n, e)
            while True: # one bar more or less, while it helps
                t = []
                for y in range(V):
                    for d in (1, -1):
                        if 0 <= n[y] + d <= most and sum(n) + d > 0: m = n[:]; m[y] += d; t.append((loss(c, m, e), m))
                if not t or min(t)[0] >= l - 1e-9: break
                l, n = min(t)
            o.append(n)
        return sum(-math.log((1 - e) * o[a][b] / sum(o[a]) if o[a][b] else e / max(1, o[a].count(0))) for a, b in D) / len(D)
    s, e = min((best(e), e) for e in (.02, .05, .08, .12, .2)); print(f'up to {most} bars a word: {s / math.log(2):.2f} bits per word on real dev (e {e})')
