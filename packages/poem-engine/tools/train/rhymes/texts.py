"""The texts as numbers, for one vocabulary. A word the machine does not own is V: a blank strip, which no question can match and which is never scored."""
import gzip, json, os, random
here = os.path.dirname(os.path.abspath(__file__))
def grams(w, n=7): return {tuple(w[i:i + n]) for i in range(max(1, len(w) - n + 1))}
def written(size): # my own texts that use only these words; those sharing seven marks in a row go to one side together
    own = set(json.load(open(here + '/words.json'))[size]) | {'/'}; L = [l.split() for l in open(here + '/written.txt') if l[0] != '#']; L = [l + ['.'] for l in L if l and set(l) <= own and len(l) < 32]; group = {}; G = []
    for l in L:
        hit = {group[g] for g in grams(l) if g in group}; k = min(hit, default=len(G)); G.append(k); group.update({g: k for g in grams(l)}); G = [k if x in hit else x for x in G]; group = {g: k if x in hit else x for g, x in group.items()}
    r = random.Random(5); side = {k: 'test' if u < .2 else 'dev' if u < .38 else 'train' for k in sorted(set(G)) for u in [r.random()]}; out = {'train': [], 'dev': [], 'test': []}
    for l, k in zip(L, G): out[side[k]].append(' '.join(l))
    return out
def load(size):
    if size.endswith('.json'): D = json.load(open(size)); return D['vocab'], D['real'], D['written'] # a song book of its own
    vocab = json.load(open(here + '/words.json'))[size] + ['/', '.']; D = json.loads(gzip.open(here + '/real.json.gz').read()); return vocab, {k: [t[2] for t in D[k]] for k in ('train', 'dev', 'test')}, json.load(open(here + '/written.json'))[size]
def numbers(vocab, texts):
    no = {w: i for i, w in enumerate(vocab)}; V = len(vocab); return [[no.get(w, V) for w in t.split()] for t in texts]
def places(x, V): # where the next word is judged: the newest word, the one before and the next must all be owned
    return [i for i in range(len(x)) if x[i] < V and (i < 1 or x[i - 1] < V) and (i < 2 or x[i - 2] < V)]

if __name__ == '__main__': json.dump({k: written(k) for k in ('14', '28', '60')}, open(here + '/written.json', 'w'), indent=0) # python3 texts.py: which side each written text is on
