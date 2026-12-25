"""One real song with verses, small enough for one board.   python3 songs.py  ->  bridge17.json bridge27.json
London Bridge as in Halliwell, The Nursery Rhymes of England (1842; Project Gutenberg 32415, no. CLII) and Gammer Gurton's Garland (34601). `real` holds the verses that these words can spell, word for word. `written` holds the same verse with other pairs of
materials: made by rule, NOT traditional. A quarter of the pairs is kept out of training, to ask whether the machine recalls the materials of this verse or only knows pairs by heart. No line ends: each word that ends a line asks its own question."""
import json, random
def verse(line, end='with a gay lady'): return f'{line} dance over my lady lee {line} {end} .'
def song(name, stuff, first, forms, own):
    real = [verse(x) for x in first] + [verse(f.replace('*', p)) for f, p in own]; pairs = [f'{a} and {b}' for a in stuff for b in stuff if a != b and all(p != f'{a} and {b}' for _, p in own)]; r = random.Random(3); r.shuffle(pairs); n = len(pairs); part = {'dev': pairs[:n // 8], 'test': pairs[n // 8:n // 4], 'train': pairs[n // 4:]}
    vocab = []; [vocab.append(w) for t in real for w in t.split() if w not in vocab and w != '.']; vocab += [w for w in stuff if w not in vocab] + ['.']
    json.dump({'vocab': vocab, 'real': {'train': real, 'dev': real, 'test': real}, 'written': {k: [verse(f.replace('*', p)) for p in v for f in forms] for k, v in part.items()}}, open(name, 'w'), indent=0); print(name, len(vocab), len(real), {k: len(v) * len(forms) for k, v in part.items()}, max(len(t.split()) for t in real))
B = 'build it up with *'; W = '* will wash away'
song('bridge17.json', 'wood clay iron steel'.split(), [], [B], [(B, 'wood and clay'), (B, 'iron and steel')])
song('bridge24.json', 'wood clay iron steel silver gold'.split(), ['london bridge is broken down'], [B], [(B, 'wood and clay'), (B, 'iron and steel'), (B, 'silver and gold')])
song('bridge27.json', 'wood clay iron steel silver gold'.split(), ['london bridge is broken down'], [B, W], [(B, 'wood and clay'), (B, 'iron and steel'), (B, 'silver and gold'), (W, 'wood and clay')])
