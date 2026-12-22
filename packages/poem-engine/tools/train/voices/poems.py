"""Four voices for one box of word cards. Every word has one syllable, so words count as syllables.
  python3 tools/train/voices/poems.py            some poems of every voice, and a check that the machine cannot leave the grammar
The words, their kinds (K) and what they ask for (Q) are printed on the cards: they are the same for every voice.
  gloomy   four lines of four words. What was there at the start is still there at the end.
  silly    a riddle, asked twice. The second answer eats the first.
  haiku    3-5-3. An image, a small animal, a turn.
  lullaby  one goes to sleep, then the other. Left out when the word codes are trained: the test of adding a voice later."""
import itertools, random
CREATURES, THINGS, VERBS = 'frog crow moth ghost'.split(), 'moon rain snow hat soup'.split(), 'sings sleeps waits falls eats wears'.split()
VOCAB = 'the a no one in still who now old cold small'.split() + CREATURES + THINGS + VERBS + ['—', '.']
V, C, no = len(VOCAB), 4, {w: i for i, w in enumerate(VOCAB)}
kind = {**{w: 0 for w in CREATURES + ['one']}, **{w: 1 for w in THINGS}, **{w: 2 for w in VERBS}}
ask = {**{w: 0 for w in ['—', 'a', 'no', 'old', 'cold', 'small'] + CREATURES + THINGS + VERBS}, 'the': 1, 'one': 1, 'in': 1, 'who': 2}
K, Q = [kind.get(w, C) for w in VOCAB], [ask.get(w, C) for w in VOCAB] + [C]

def gloomy():
    first = ['cold rain falls', 'small rain falls', 'cold snow falls', 'small snow falls', 'old moon waits', 'cold moon waits', 'small moon falls', 'old hat waits', 'small hat waits', 'cold soup waits', 'old soup waits']
    last = {'rain': ['falls'], 'snow': ['falls'], 'moon': ['waits', 'falls'], 'hat': ['waits'], 'soup': ['waits']}
    who = {'old': ['crow', 'ghost'], 'small': ['moth', 'frog'], 'cold': ['frog', 'ghost']}
    for a in first:
        t = a.split()[1]; empty = {'soup': ['sings', 'eats'], 'rain': ['sings', 'waits'], 'snow': ['sings', 'waits']}.get(t, ['sings'])
        for gone, was in [('one', v) for v in empty] + [(c, 'sings') for c in CREATURES]:
            for adj, cs in who.items():
                for c in cs: # the crow eats after the moth or the frog has gone quiet, the frog after the moth
                    does = {'moth': ['falls', 'sleeps'], 'ghost': ['waits', 'sleeps'], 'frog': ['sleeps'] + ['eats'] * (gone == 'moth'), 'crow': ['sleeps'] + ['eats'] * (gone in ('moth', 'frog'))}[c]
                    for d in does:
                        for z in last[t]: yield f'the {a} — no {gone} {was} now — the {adj} {c} {d} — still the {t} {z} .'

def silly():
    then = {'sings': ['sings', 'eats'], 'sleeps': ['sleeps', 'wears'], 'waits': ['waits', 'eats'], 'eats': ['eats', 'wears'], 'wears': ['wears', 'eats']}
    first = [(v, f'in the {t}', t) for v in ('sings', 'sleeps', 'waits') for t in THINGS] + [('eats', f'the {t}', t) for t in ('soup', 'moon', 'hat', 'snow')] + [('wears', f'the {t}', t) for t in ('hat', 'moon', 'snow', 'soup')]
    for v, tail, t in first:
        for c in CREATURES:
            for adj in ['', 'small '] + ['cold '] * (c != 'moth'):
                for u in then[v]:
                    for z in (f'the {t}', 'no one'): yield f'who {v} {tail} — a {adj}{c} — who {u} {"a " + c + " " if u in ("eats", "wears") else ""}now — {z} .'

def haiku():
    first = [('the cold rain', 'rain'), ('the small rain', 'rain'), ('rain falls now', 'rain'), ('the cold snow', 'snow'), ('the old snow', 'snow'), ('snow falls now', 'snow'), ('the old hat', 'hat'), ('no moon now', 'moon')]
    turn = {'rain': ['snow', 'moon'], 'snow': ['rain', 'moon'], 'moon': ['moon', 'snow'], 'hat': ['rain', 'snow', 'moon'], 'soup': ['rain', 'snow', 'moon']}
    where = {'hat': ['the hat', 'cold rain', 'old snow'], 'rain': ['the hat', 'the soup'], 'snow': ['the hat', 'the soup'], 'moon': ['the hat', 'the soup', 'cold rain', 'old snow']}
    for a, t in first:
        for c in CREATURES:
            for one in ('a', 'one'):
                for w in where[t]:
                    for z in [f'no {c} now'] + [f'now the {n}' for n in turn[w.split()[1]] if w != 'the soup']: yield f'{a} — {one} {c} in {w} — {z} .'
            for one in ['a small', 'one small'] + ['one old'] * (c in ('crow', 'ghost', 'frog')):
                for v in ('sleeps', 'waits', 'sings'):
                    for n in turn[t]: yield f'{a} — {one} {c} still {v} — now the {n} .'

def lullaby(): # never used to choose the word codes
    for t, does in {'moon': ['waits', 'falls'], 'rain': ['falls', 'sings'], 'snow': ['falls', 'waits'], 'hat': ['waits'], 'soup': ['waits', 'sings']}.items():
        for d in does:
            for one in ('a', 'one'):
                for c in CREATURES:
                    for v in ('sings', 'waits', 'eats'):
                        for z in (f'now the {t} sleeps', 'now no one sings'): yield f'the {t} {d} — {one} small {c} still {v} — the small {c} sleeps — {z} .'

VOICES = {'gloomy': gloomy, 'silly': silly, 'haiku': haiku, 'lullaby': lullaby}
def recall(c): # c: word numbers after START
    q = Q[c[-1]] if c else C
    return next((c[j] for j in range(len(c) - 2, -1, -1) if K[c[j]] == q), V) if q < C else V
def key(c): return (c[-1] if c else V, c[-2] if len(c) > 1 else V, recall(c))
def contexts(poems):
    """(newest, before, remembered) -> the words that may follow"""
    ctx = {}
    for p in poems:
        s = [no[w] for w in p.split()]
        for i in range(len(s)): ctx.setdefault(key(s[:i]), set()).add(s[i])
    return ctx
def walks(ctx, limit=60000):
    """every poem the table can write; stops at an unknown situation"""
    out, lost, todo = [], set(), [()]
    while todo and len(out) < limit:
        c = todo.pop(); k = key(c)
        if k not in ctx or len(c) > 24: lost.add(k); continue
        for w in ctx[k]:
            if VOCAB[w] == '.': out.append(' '.join(VOCAB[i] for i in c + (w,)))
            else: todo.append(c + (w,))
    return out, lost
if __name__ == '__main__':
    assert V <= 28 and len(set(VOCAB)) == V
    for name, f in VOICES.items():
        P = list(dict.fromkeys(f())); ctx = contexts(P); W, lost = walks(ctx); extra = sorted(set(W) - set(P)); R = random.Random(1)
        print(f'\n{name}: {len(P)} poems, {len(ctx)} situations, {sum(map(len, ctx.values()))} legal words; the machine can write {len(W)}, outside the list {len(extra)}, unknown situations {len(lost)}')
        for p in R.sample(P, 8): print('  ', p)
        for p in R.sample(extra, min(5, len(extra))): print('   extra:', p)
