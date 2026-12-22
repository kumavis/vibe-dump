"""What can be shared between voices? Same training time for every way, several seeds (21, 22, ...; the trainer was tuned on seeds 1 to 8). One line of JSON per result.
  python3 tools/train/voices/compare.py results.jsonl [seconds per voice, 15] [seeds, 3]      then: ... --table results.jsonl"""
import sys, statistics as st, itertools
from lab import *
A3 = ['gloomy', 'silly', 'haiku']
def run(path, s, seeds):
    build(); f = open(path, 'a')
    def note(way, e, H, seed, name, E, A, B, code=()): f.write(json.dumps(dict(way=way, e=e, H=H, seed=seed, voice=name, **judge(name, E, A, B, code))) + '\n'); f.flush()
    for seed in range(21, 21 + seeds):
        for e, H in ((9, 20), (7, 20), (9, 14)):
            full = (e, H) == (9, 20)
            if full:
                for n in A3: E, A, B, _ = train([n], [0], s, seed, e=e, H=H); note('own cards', e, H, seed, n, E, A[0], B[0])
            for way, g in (('a: B and C', [0, 1, 2]), ('c: only C', [0, 0, 0])):
                E, A, B, _ = train(A3, g, 3 * s, seed, e=e, H=H)
                for i, n in enumerate(A3): note(way, e, H, seed, n, E, A[g[i]], B[i])
                if full and way[0] == 'c': _, _, B, _ = train(['lullaby'], [0], 0, seed, e=e, E=E, W1=A); note('d: later, new C only', e, H, seed, 'lullaby', E, A[0], B[0])
                if full: E, A, B, _ = train(['lullaby'], [0], s, seed, e=e, E=E); note(f'b: later, B and C, cards of {way[0]}', e, H, seed, 'lullaby', E, A[0], B[0])
        e, H = 9, 20
        for n in A3: # leave one out
            two = [q for q in A3 if q != n]
            E, A, B, _ = train(two, [0, 1], 2 * s, seed, e=e); E, A, B, _ = train([n], [0], s, seed, e=e, E=E); note('b: later, new B and C', e, H, seed, n, E, A[0], B[0])
            E, A, B, _ = train(two, [0, 0], 2 * s, seed, e=e); E, A, B, _ = train([n], [0], 0, seed, e=e, E=E, W1=A); note('d: later, new C only', e, H, seed, n, E, A[0], B[0])
            R = random.Random(seed); E = [[R.randrange(2) for _ in range(e)] for _ in range(V + 1)]; E, A, B, _ = train([n], [0], s, seed, e=e, E=E); note('b on random cards', e, H, seed, n, E, A[0], B[0])
        E, A, B, _ = train(A3, [0, 0, 0], 3 * s, seed, e=8, extra=2, switch=True)
        for i, n in enumerate(A3): note('voice as two more inputs', 8, H, seed, n, E, A[0], B[0], (i & 1, i >> 1))
def tab(path):
    rows = [json.loads(l) for l in open(path)]; key = lambda r: (r['way'], -r['H'], -r['e'], r['voice'])
    print(f"{'way':34} hidden bits voice    runs  wrong  dead ends  missed          poems (of all)     runs that work")
    for k, g in itertools.groupby(sorted(rows, key=key), key=key):
        g = list(g); c = lambda q: ' '.join(str(r[q]) for r in g); print(f"{k[0]:34} {-k[1]:4}   {-k[2]}    {k[3]:8} {len(g)}     {sum(r['wrong'] for r in g)}      {c('stuck'):10} {c('missed'):14} {st.mean(r['poems'] / r['of'] for r in g):4.0%} of {g[0]['of']:5}      {sum(not r['wrong'] and not r['stuck'] for r in g)} of {len(g)}")
if __name__ == '__main__': tab(sys.argv[2]) if sys.argv[1] == '--table' else run(sys.argv[1], float((sys.argv + ['15'])[2] if len(sys.argv) > 2 else 15), int(sys.argv[3]) if len(sys.argv) > 3 else 3)
