"""Real rhymes with something to look back at, from old books.   PYTHONPATH=. python3 build.py <folder with NNN.txt from Project Gutenberg; the ids are listed in real.json.gz under books> <pg_catalog.csv>  ->  real.json.gz
1. Verse: blocks of short lines that begin with capitals. A block is a stanza; stanzas under one heading are one rhyme. Case, punctuation, hyphens and stanza numbers go; a few old spellings are made one (SPELL).
2. Twins: stanzas that share any seven words in a row (three of them different), and all stanzas of a rhyme of up to 20, belong together. The whole group goes to train, dev or test; the largest group (the best known rhymes, chained through each other) goes to train.
   In longer or headless pieces a stanza less than four away from one on another side is left out.
3. Texts: whole lines in a row, from the start of a stanza, at most 32 marks with one for each line end. Within each side a text that shares seven words in a row with an earlier one is left out.
4. Only texts with something to look back at: at least TENTH of the words complete a pair of neighbours already heard in the same text. This looks at the words, never at a model."""
import collections, csv, gzip, json, os, random, re, sys
csv.field_size_limit(10 ** 9); LIM = 32; TENTH = .1
SPELL = {a: b for a, b in (x.split('=') for x in "o'er=over|an'=and|o'=of|wi'=with|ev'ry=every|th'=the|bonnie=bonny|oh=o|'twas=it was|'tis=it is|tis=it is|twas=it was|thro'=through|thro=through|tho'=though|til=till|grey=gray|ne'er=never|e'er=ever|baa=ba|i'll=i will|you'll=you will|he'll=he will|she'll=she will|we'll=we will|they'll=they will|there's=there is|it's=it is|that's=that is|he's=he is|she's=she is|here's=here is|what's=what is|where's=where is|i've=i have|you've=you have|we've=we have|i'm=i am|you're=you are|we're=we are|they're=they are|i'd=i would|t'other=the other|'em=them|em=them|ol'=old|olde=old|de=the|dis=this|dat=that|den=then|dey=they|dere=there|dem=them|wid=with|gwine=going|goin'=going|lawd=lord|lil'=little|hae=have|frae=from|nae=no|na=not|sae=so|twa=two|gude=good|guid=good|auld=old|mither=mother|faither=father|hame=home|wha=who|whar=where|mair=more|bairn=child|bairns=children|gang=go|gae=go|ga'e=gave|gie=give|ain=own|ae=one|ane=one|awa'=away|awa=away|doun=down|doon=down|toun=town|lang=long|sall=shall|whan=when|ower=over|owre=over|fu'=full|a'=all|wi=with|han'=hand|lan'=land|soe=so|hee=he|shee=she|wee'll=we will|mee=me|bee=be|doe=do|goe=go|thats=that is|loe=love|luve=love|fayre=fair|faire=fair".split('|'))}
WORD = re.compile(r"[a-z]+(?:'[a-z]+)*'?|'(?:tis|twas|em)\b"); SLUR = re.compile(r"\b(nigg\w*|darkey\w*|darkie\w*|darky\w*|coon\w*|pickaninn\w*|squaw\w*|injun\w*|chinaman|jew\w*|gips\w*|gyps\w*)\b", re.I)
def clean(s):
    for a, b in ('’', "'"), ('‘', "'"), ('_', ''), ('`', "'"), ('&', 'and'), ('æ', 'ae'), ('ë', 'e'), ('è', 'e'), ('é', 'e'): s = s.replace(a, b)
    s = re.sub(r'\[[^\]]*\]|\([0-9ivx]+\)', '', s); return re.sub(r'\s+\d+\s*$', '', re.sub(r'^\s*\d+[a-z]?[.)]?\s+', '', s))
def words(s):
    o = []
    for w in WORD.findall(s.lower().replace('-', ' ')):
        w = w if w in SPELL or not w.endswith("'") else w[:-1]; o += SPELL[w].split() if w in SPELL else [w]
    return o
def verse(txt):
    a, b = re.search(r'\*\*\* ?START[^\n]*', txt), re.search(r'\*\*\* ?END', txt); out = []; cur = []; title = ''
    for k in re.split(r'\n\s*\n', txt[a.end() if a else 0:b.start() if b else None].replace('\r', '')):
        L = [x.rstrip() for x in map(clean, k.split('\n')) if re.search('[A-Za-z]', x)]
        if not L: continue
        n = sorted(len(x.strip()) for x in L); prose = n[len(n) // 2] > 56 or n[-1] > 74 or sum(bool(re.match(r"\s*[\"“'(—-]*[A-Z]", x)) for x in L) / len(L) < .7
        if len(L) == 1 or all(x.upper() == x for x in L) or prose:
            if not prose and re.match(r'\s*(chorus|refrain|[ivxl]+\.?|\*.*)\s*[.:]?$', L[0], re.I): continue
            if cur: out.append((title, cur)); cur = []
            title = '' if prose else L[0].strip()[:70]
        else: cur.append([w for w in (words(x) for x in L if not re.match(r'\s*\(?(chorus|refrain|cho)\.?:?\)?\s*$', x, re.I)) if w])
    return out + ([(title, cur)] if cur else [])
def grams(w, n=7): return {g for g in (tuple(w[i:i + n]) for i in range(max(1, len(w) - n + 1))) if len(set(g)) > 2} or {tuple(w)}
def again(L): # share of the words that complete a pair already heard
    seen = set(); n = k = 0
    for l in L:
        for i, x in enumerate(l): n += 1; k += i > 0 and (l[i - 1], x) in seen; i and seen.add((l[i - 1], x))
    return k / n
def main(folder, catalogue):
    cat = {r['Text#']: r for r in csv.DictReader(open(catalogue, encoding='utf8'))}; S = []
    for b in sorted(f[:-4] for f in os.listdir(folder) if f.endswith('.txt')):
        for e, (t, st) in enumerate(verse(open(f'{folder}/{b}.txt', 'rb').read().decode('utf8', 'replace'))): S += [(b, e, k, t, s) for k, s in enumerate(st) if s]
    par = list(range(len(S)))
    def f(x):
        while par[x] != x: par[x] = par[par[x]]; x = par[x]
        return x
    N = {}; E = collections.defaultdict(list)
    for i, (b, e, k, t, s) in enumerate(S):
        E[b, e].append(i)
        for g in sorted(grams([w for l in s for w in l])): par[f(i)] = f(N.setdefault(g, i))
    head = lambda v: bool(S[v[0]][3]) and not S[v[0]][3].startswith('[')
    for v in E.values():
        if len(v) <= 20 and head(v):
            for i in v[1:]: par[f(i)] = f(v[0])
    C = collections.Counter(f(i) for i in range(len(S))); r = random.Random(7); side = {x: 'train' if C[x] > 100 else 'train' if u < .5 else 'dev' if u < .7 else 'test' for x in sorted(C, key=lambda x: (-C[x], x)) for u in [r.random()]}; sp = [side[f(i)] for i in range(len(S))]
    for v in E.values():
        if len(v) > 20 or not head(v):
            q = [sp[i] for i in v]
            for a, i in enumerate(v):
                if q[a] != 'train' and any(q[b] != q[a] for b in range(max(0, a - 3), min(len(v), a + 4))): sp[i] = None
    T = {k: [] for k in ('train', 'dev', 'test')}; seen = {k: set() for k in T}; stat = collections.Counter(); R = []
    for v in E.values():
        cur = []; n = 0; at = None
        def flush(end):
            nonlocal cur, n
            if len(cur) > 1:
                g = grams([w for l in cur for w in l]); stat[sp[at], 'texts'] += 1
                if not g & seen[sp[at]] and not any(SLUR.search(' '.join(l)) for l in cur):
                    seen[sp[at]] |= g; q = again(cur); stat[sp[at], 'different'] += 1
                    (T[sp[at]] if q >= TENTH else R if sp[at] == 'train' else []).append([int(S[at][0]), S[at][3], ' / '.join(map(' '.join, cur)) + (' .' if end else ''), round(q, 2)])
            cur = []; n = 0
        for i in v:
            s = S[i][4]; size = sum(map(len, s)) + len(s)
            if at is not None and (sp[i] != sp[at] or S[i][2] != last + 1) or n + size > LIM: flush(True)
            last = S[i][2]; at = i if not cur else at
            if sp[i] is None: cur = []; n = 0; at = None; continue
            for l in s:
                if n + len(l) + 1 > LIM: flush(False)
                if not cur: at = i
                cur.append(l); n += len(l) + 1
        if at is not None and sp[at]: flush(True)
    known = {g for t in T['train'] for g in grams([w for w in t[2].split() if w not in '/.'])}; T.update({k: [t for t in T[k] if not known & grams([w for w in t[2].split() if w not in '/.'])] for k in ('dev', 'test')})
    print(len(S), 'stanzas in', len(C), 'groups, the largest', C.most_common(3), '\n', dict(stat), {k: len(v) for k, v in T.items()})
    more(R)
    books = {b: [cat[str(b)]['Title'].replace('\n', ' ')[:110], cat[str(b)]['Authors'][:110]] for b in sorted({t[0] for v in T.values() for t in v})}
    with gzip.GzipFile('real.json.gz', 'w', mtime=0) as g: g.write(json.dumps({'stats': {'/'.join(map(str, k)): v for k, v in stat.items()}, 'books': books, **T}, ensure_ascii=False).encode())
def more(R): # training texts with little to look back at still show which word follows which: those with most owned words, others blanked as _
    from texts import numbers, places
    own = json.load(open('words.json'))['60'] + ['/', '.']; V = len(own); n = [(len(places(x, V)), t) for x, t in zip(numbers(own, [t[2] for t in R]), R)]
    keep = [t for k, t in n if k > 4]; print('and', len(keep), 'of', len(R), 'with little to look back at')
    with gzip.GzipFile('more.json.gz', 'w', mtime=0) as g: g.write(json.dumps([' '.join(w if w in own else '_' for w in t[2].split()) for t in keep]).encode())
if __name__ == '__main__': main(*sys.argv[1:3])
