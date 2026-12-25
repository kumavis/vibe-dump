"""Poems whose refrains must recall who did what.   python3 corpus.py > poems.json
"old fox sings and pale owl waits still the fox sings who waits owl ."  Clauses, refrains (still the ...) and questions (who ...) that are true of what came before; a poem ends after a refrain or a question.
The learner never sees this file, only its poems. A fifth of the creature-verb pairs is kept out of training altogether."""
import json, random
ADJ, WHO, DO, AND = 'old gray small pale lost quiet'.split(), 'fox crow moth owl hare wolf frog'.split(), 'sleeps sings waits falls fades calls burns drifts'.split(), 'and while but'.split()
def poem(r):
    who, do = r.sample(WHO, 5), r.sample(DO, 5); n = 1; w = [r.choice(ADJ), who[0], do[0]]; asked = []
    while True:
        x = r.random()
        if x < .42 and n < 5 and len(w) < 16: w += [r.choice(AND), r.choice(ADJ), who[n], do[n]]; n += 1; continue
        i = r.randrange(n); asked.append((who[i], do[i]))
        if x > .7: return w + ['who', do[i], who[i], '.'], set(zip(who[:n], do)), asked
        w += ['still', 'the', who[i], do[i]]
        if r.random() < .5 or len(w) > 18: return w + ['.'], set(zip(who[:n], do)), asked
def corpus(seed=1, n=1500):
    r = random.Random(seed); pairs = [(a, b) for a in WHO for b in DO]; hidden = set(r.sample(pairs, 11)); out = {'train': [], 'dev': [], 'test': [], 'new': []}; seen = set()
    for k, m in (('train', n), ('dev', 500), ('test', 1000), ('new', 1000)):
        while len(out[k]) < m:
            w, p, asked = poem(r); s = ' '.join(w)
            if s in seen or (all(a in hidden for a in asked) if k == 'new' else bool(p & hidden)) != (k == 'new'): continue
            seen.add(s); out[k].append(s)
    return {**out, 'hidden': sorted(map(' '.join, hidden)), 'vocab': ADJ + WHO + DO + AND + ['still', 'the', 'who', '.']}
if __name__ == '__main__': print(json.dumps(corpus(), indent=0))
