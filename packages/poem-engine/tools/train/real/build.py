"""Real poetry -> a tiny vocabulary, split by book. Reads two downloads, writes data-<name>.json (small) and runs-<name>.json.gz.
  mkdir dl && cd dl
  curl -LO https://static.decontextualize.com/gutenberg-poetry-v001.ndjson.gz      (55 MB, Allison Parrish's Gutenberg Poetry Corpus)
  curl -LO https://www.gutenberg.org/cache/epub/feeds/pg_catalog.csv               (21 MB, titles and authors)
  python3 build.py dl <out folder>
What it does, in order:
 1. Keep only books in English whose every listed author, editor and translator died by 1925 (or BCE).
 2. A "unit" is a line that ends in punctuation, or a clause inside a line between punctuation marks; 3 to 10 words; lower case, no punctuation.
    Units with digits or accents, or that stop on a dangling word (the, of, and ...), are dropped.
 3. Split the BOOKS 60 / 15 / 25 into train, dev, test. A unit whose words appear as a unit in an earlier part is removed from the later part.
 4. Choose the vocabulary from the training books only: start with the 1500 commonest words and keep striking out the word whose loss costs
    the fewest complete units. `images` of the words are kept for nouns from the list below; that is taste, not statistics (0 = no quota).
 5. Keep the units made only of those words. Nothing is replaced or paraphrased: every kept unit is somebody's real words.
 6. Also count "runs": every training unit with at least two neighbouring kept words, other words blanked as _ . They show what follows what."""
import collections, csv, gzip, json, random, re, sys
NOUNS = set('''night day moon star stars sun wind winds rain snow sea sky heart soul love death life light dream dreams rose flower flowers bird birds tree trees earth
heaven song songs tears eyes hand hands world time spring summer winter shadow shadows fire water waters river hill hills grave morning evening dawn darkness silence sleep
voice sorrow joy joys pain grief hope land shore stone gold child mother king god house door bed lips face head hair breast wings leaves grass years hour hours'''.split())
DANGLING = set('the a an of and or but if my your thy his her our their with as than from'.split())
WORD = re.compile(r"[a-z]+(?:['-][a-z]+)*"); CUT = re.compile(r'[.,;:!?()"“”—–\[\]_*]|--+|\s-\s')
def public(r):
    if not r or r['Language'] != 'en' or not r['Authors']: return False
    for a in r['Authors'].split(';'):
        m = re.search(r'-(\d{4})\??(?:\s*\[|$)', a.strip())
        if 'BCE' not in a and (not m or int(m[1]) > 1925): return False
    return True
def units(folder):
    cat = {r['Text#']: r for r in csv.DictReader(open(folder + '/pg_catalog.csv', encoding='utf8'))}; out = []; books = {}; seen = kept = 0; allb = set()
    for l in gzip.open(folder + '/gutenberg-poetry-v001.ndjson.gz', 'rt', encoding='utf8'):
        d = json.loads(l); g = d['gid']; seen += 1; allb.add(g)
        if g not in books: books[g] = public(cat.get(g))
        if not books[g]: continue
        kept += 1; s = d['s'].lower().replace('’', "'").replace('‘', "'").replace('to-day', 'today').replace('to-night', 'tonight').strip()
        if re.search(r'[^\x00-\x7f“”—–]|[0-9]', s): continue
        end = bool(re.search(r"[.,;:!?)\"”—-][^a-z]*$", s)); full = tuple(WORD.findall(s)); ps = [tuple(WORD.findall(p)) for p in CUT.split(s)]
        if 3 <= len(full) <= 10 and end and full[-1] not in DANGLING: out.append((int(g), full))
        if sum(map(bool, ps)) > 1: out += [(int(g), p) for i, p in enumerate(ps) if 3 <= len(p) <= 10 and (end or i < len(ps) - 1) and p[-1] not in DANGLING]
    return out, {int(g): [cat[g]['Title'].replace('\n', ' '), cat[g]['Authors']] for g, k in books.items() if k}, dict(corpus_lines=seen, corpus_books=len(allb), public_lines=kept)
def choose(L, size, images):
    count = collections.Counter(x for w in L for x in set(w)); keep = {x for x, _ in sorted(count.items(), key=lambda q: (-q[1], q[0]))[:1500]}
    L = [w for w in L if set(w) <= keep]; idx = collections.defaultdict(list); alive = [1] * len(L)
    for i, w in enumerate(L):
        for x in set(w): idx[x].append(i)
    c = {x: len(idx[x]) for x in keep}
    while len(keep) > size:
        n = len(keep & NOUNS); x = min((x for x in keep if x not in NOUNS or n > images), key=lambda x: (c[x], x)); keep.discard(x)
        for i in idx[x]:
            if alive[i]:
                alive[i] = 0
                for y in set(L[i]): c[y] -= 1
    return keep
def part(U, books, st, seed):
    order = sorted(books); random.Random(seed).shuffle(order); n = len(order); of = {b: 0 if i < .6 * n else 1 if i < .75 * n else 2 for i, b in enumerate(order)}; seen = set(); P = []; dup = []
    for q in range(3):
        mine = {}
        for g, w in U:
            if of[g] == q: mine.setdefault(w, g)
        P.append({w: g for w, g in mine.items() if w not in seen}); dup.append([w for w in mine if w in seen]); seen |= set(mine)
    return P, dup, st | dict(split_seed=seed, public_books=n, books=[sum(v == q for v in of.values()) for q in range(3)], units=[len(p) for p in P])
def save(out, file, keep, P, dup, st, books):
    D = [sorted((' '.join(w), g) for w, g in p.items() if set(w) <= keep) for p in P]; use = collections.Counter(x for s, _ in D[0] for x in s.split()); vocab = sorted(keep, key=lambda x: (-use[x], x)) + ['.']; runs = collections.Counter()
    for w in P[0]:
        if not set(w) <= keep:
            r = re.sub('(_ )+', '_ ', ' '.join(x if x in keep else '_' for x in w) + ' .')
            if re.search(r'[^_ ]+ [^_ .]+', r): runs[r] += 1
    st = st | dict(kept=[len(d) for d in D], removed_as_repeats=[sum(set(w) <= keep for w in d) for d in dup], runs=sum(runs.values()), distinct_runs=len(runs)); used = {g for d in D for _, g in d}
    json.dump(dict(stats=st, vocab=vocab, train=D[0], dev=D[1], test=D[2], books={g: books[g] for g in sorted(used)}), open(f'{out}/data-{file}.json', 'w'), indent=0, ensure_ascii=False)
    with gzip.GzipFile(f'{out}/runs-{file}.json.gz', 'w', mtime=0) as f: f.write(json.dumps(sorted(runs.items())).encode())
    print(file, st['kept'], st['removed_as_repeats'], st['runs'], st['distinct_runs'], ' '.join(vocab)); R = random.Random(0); print('  ', ' / '.join(s for s, _ in R.sample(D[0], 25)))
if __name__ == '__main__':
    folder, out = sys.argv[1:3]; U, books, st = units(folder); P, dup, st1 = part(U, books, st, 2026); print(st1); train = sorted(P[0]); K = {}
    for name, size, images in (('real28', 27, 12), ('real28max', 27, 0), ('real60', 59, 20)): K[name] = choose(train, size, images); save(out, name, K[name], P, dup, st1, books)
    # other splits of the books, same words, to see how much the result depends on the split: data-<name>-s<seed>
    for seed in range(1, 4):
        P, dup, s2 = part(U, books, st, seed)
        save(out, f'real28-s{seed}', K['real28'], P, dup, s2, books)
