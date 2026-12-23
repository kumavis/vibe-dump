# Real rhymes for the three-comb machine

Can a machine small enough to print be trained on real old rhymes, and does looking back help it there? This folder holds the texts, the trainer and the scoring. Nothing here has been printed; these are results of simulated machines.

**In short** (bits per word on held-out real rhymes, mean of 3 or 4 runs each):

- **Looking back helps at 28 and 60 words, not at 14.** 3.75 -> 3.61 bits at 28 words, 4.54 -> 4.15 at 60. At 14 words the two are level (2.87, 2.86).
- **Every one of these machines loses to plain bigram counts on real rhymes** (2.65, 3.34 and 4.03 bits). On the written rhymes, which repeat more, the machines with learned attention win; those without looking back do so only at 14 words.
- **The texts at 14, 28 and 60 words are not recognisable as any old rhyme** (my reading of the samples below), and hardly one real rhyme fits those words. Choosing the words for one song works far better: with 17 or 24 words the machine sings *London Bridge*, verse after verse with the same materials coming back, and without looking back it rarely can. That machine also beats bigram and trigram counts, but it remembers a song; it was not tested on unseen real rhymes, because there are none in its words.
- A memory picked by hand (*what came after this word last time?*) does as well as the learned one at 28 words.

Models in `src/models/`: `bridge17`, `bridge24`, `rhymes14`, `rhymes28`, `rhymes` (60 words), each with a `-plain` partner without looking back; `rhymes-copy28` has the hand-picked memory. Each is the best of its group on dev.

| model | words | hidden bars | code bits | key bits | pins (cards with a question) | crossings in the combs | same without looking back |
|---|---|---|---|---|---|---|---|
| `bridge17` | 17 | 12 | 5 | 4 | 23 (6) | 384 | 324 |
| `bridge24` | 24 | 16 | 6 | 5 | 46 (10) | 672 | 576 |
| `rhymes14` | 14 | 12 | 6 | 4 | 32 (10) | 384 | 312 |
| `rhymes28` | 28 | 20 | 7 | 5 | 110 (24) | 980 | 840 |
| `rhymes` | 60 | 40 | 9 | 6 | 308 (55) | 3,480 | 3,120 |

The word counts include the full stop and, except for the bridge machines, a line end. All use a rack of 32 lines.

## The texts

**Real.** `real.json.gz`: 6,193 passages (4,507 train, 686 dev, 1,000 test) from 155 public-domain books at Project Gutenberg. Each has its Gutenberg number, its heading and the words as printed (small letters, no punctuation, a few old spellings made one, ` / ` for a line end). Titles and authors are under `books`. `build.py` makes it:

- blocks of short lines are stanzas; stanzas that share seven words in a row, and all stanzas of a rhyme of up to 20, stay on one side of the split. After that only 0.1 % of the test texts share seven words in a row with training, 3.4 % share six;
- only passages with something to look back at are kept: at least a tenth of the words complete a pair of neighbours already heard in the same passage. This looks at the words, never at a model. So the figures are for rhymes with refrains, not for all verse;
- passages with slurs are left out.

`more.json.gz` is 4,939 further training passages with little repetition, for grammar only.

**Real, but with holes.** With a small vocabulary almost no rhyme fits whole (`fit.py`):

| commonest words | share of all words | training passages that fit whole, of 4,507 |
|---|---|---|
| 12 | 24 % | 0 |
| 26 | 34 % | 0 |
| 58 | 45 % | 1 |
| 200 | 62 % | 14 |
| 1,000 | 80 % | 270 |

So the held-out rhymes stay untouched and every word that is not on the machine becomes a blank strip. A place is scored only if the newest word, the one before it and the next word are all on the machine. Swapping words until a rhyme fits was tried and dropped: with 59 words, 5 of 4,939 passages fitted with a third of their words changed.

**Written.** `written.txt` holds 204 short poems with refrains, written for this project in the machine's words. They are not traditional and are always scored apart. The `written` texts in the `bridge` files are the real verse with other building materials put in by rule.

**London Bridge.** `bridge17/24/27.json` go the other way: choose the words to suit one song. The `real` verses (2, 4 and 5) are word for word from Halliwell 1842 (Gutenberg 32415) and Gammer Gurton's Garland (34601). There are too few to hold any back, so "real" for these machines means *remembered*, and only the verses with other materials are new to them.

## The training

`learn.py`, everything on ordinary processors:

1. a one-block transformer (soft attention, free numbers) learns the next word;
2. `../attention/keys.c` (unchanged) looks for key bits and pins that make its odds as good as they can be; the network is refitted and the search repeated;
3. `combs.c` searches the combs whose offers match the odds of a free network that sees the newest word, the one before and the word found.

The machine without looking back skips step 2 and gets the same bars, code bits, texts, seconds and number of runs for step 3. `copy` skips step 2 as well and uses a memory picked by hand: *what came after this word last time?*

Two things keep the key search from learning individual texts by heart: at 14, 28 and 60 words it also sees the training texts with their words exchanged at random, the same way through a text (`--rename`), so that only the pattern of repeats is left; for London Bridge it starts from the hand-picked memory (`--start copy`) and may change it.

## Scores

`board.mjs` and `score.mjs` count in JavaScript with the app's own `LockPoet`, not with the trainer. The number that turns offers into odds, and every choice between runs, comes from the dev texts. Lower is better; the count tables are full decimal tables that no print could hold, with absolute discounting, and with their mix of real, written and little-repeating texts chosen on dev.

### Held-out real rhymes, bits per word

Machines: mean of all runs (best to worst run). 4 runs each at 14 and 28 words, 3 at 60. Places judged: 552, 975 and 2,471.

| | 14 words | 28 words | 60 words |
|---|---|---|---|
| bigram counts | 2.65 | 3.34 | 4.03 |
| trigram counts | 2.63 | 3.33 | 3.94 |
| bigram counts + what came after this word last time | 2.37 | 2.89 | 3.41 |
| machine without looking back | 2.87 (2.83 to 2.90) | 3.75 (3.67 to 3.81) | 4.54 (4.51 to 4.58) |
| **machine with learned attention** | 2.86 (2.80 to 2.96) | 3.61 (3.55 to 3.64) | 4.15 (4.11 to 4.20) |
| machine with the hand-picked memory | – | 3.55 (3.50 to 3.59) | – |

Paired difference of the chosen machines, learned minus none, drawn again by whole passages: 14 words -0.07 bits (95 % between -0.18 and +0.07), 28 words -0.20 (-0.36 to -0.04), 60 words -0.32 (-0.42 to -0.21). After a word that stood earlier in the passage, perplexity falls from 18.9 to 9.4 at 28 words and from 23.3 to 10.4 at 60. Looking back changes the offer at 10, 16 and 26 % of the places.

### Written rhymes held back, bits per word

Places judged: 123, 529 and 886.

| | 14 words | 28 words | 60 words |
|---|---|---|---|
| bigram counts | 3.92 | 3.75 | 4.13 |
| trigram counts | 3.72 | 3.92 | 4.15 |
| bigram counts + what came after this word last time | 2.78 | 2.88 | 3.17 |
| machine without looking back | 3.19 (3.07 to 3.31) | 3.89 (3.87 to 3.90) | 4.40 (4.38 to 4.42) |
| **machine with learned attention** | 3.12 (2.98 to 3.22) | 3.46 (3.42 to 3.49) | 3.77 (3.73 to 3.82) |
| machine with the hand-picked memory | – | 3.32 (3.24 to 3.42) | – |

### London Bridge, bits per word

3 runs each. First the real verses, which were all in training; this is memory, not a test on new text.

| | 17 words (bridge) | 24 words (bridge) |
|---|---|---|
| bigram counts | 0.51 | 0.61 |
| trigram counts | 0.18 | 0.27 |
| bigram counts + what came after this word last time | 0.51 | 0.60 |
| machine without looking back | 0.35 (0.35 to 0.35) | 0.58 (0.49 to 0.62) |
| **machine with learned attention** | 0.14 (0.14 to 0.14) | 0.21 (0.21 to 0.21) |
| machine with the hand-picked memory | – | – |

Then verses made by rule with pairs of materials that were not in training (24 and 72 places, so these are rough).

| | 17 words (bridge) | 24 words (bridge) |
|---|---|---|
| bigram counts | 1.74 | 1.05 |
| trigram counts | 1.44 | 0.76 |
| bigram counts + what came after this word last time | 1.52 | 0.92 |
| machine without looking back | 1.41 (1.31 to 1.61) | 1.34 (1.27 to 1.37) |
| **machine with learned attention** | 0.85 (0.66 to 0.98) | 0.68 (0.58 to 0.75) |
| machine with the hand-picked memory | – | – |

20,000 texts written alone, chosen machines:

| | whole real verses | the verse with other materials | stuck | rack full | different texts |
|---|---|---|---|---|---|
| `bridge17` | 25.0 % | 30.6 % | 8.2 % | 12.0 % | 340 |
| `bridge-plain17` | 0.8 % | 1.6 % | 11.8 % | 17.4 % | 1,267 |
| `bridge24` | 55.9 % | 18.0 % | 7.7 % | 7.6 % | 992 |
| `bridge-plain24` | 6.2 % | 0.2 % | 16.0 % | 14.4 % | 2,922 |

At 14, 28 and 60 words no text was a copy of a training text, and at most 0.1 % of the lines of three words or more are a line of an old rhyme. `rhymes28` gets stuck in 0.9 % and `rhymes` in 1.7 % of the texts, their partners in 0.0 %.

### Why bigram counts win

Two losses, measured on dev.

**The picker is even.** Every offered word is equally likely, so the machine cannot say "mostly *the*, sometimes *my*". `even.py` fits the best look-up table with even picking, and then lets a common word own more than one bar (real dev, bits per word, newest word only):

| bars a word may own | 14 words | 28 words | 60 words |
|---|---|---|---|
| 1 (as now) | 2.62 | 3.49 | 4.59 |
| 2 | 2.56 | 3.32 | 4.36 |
| 3 | 2.56 | 3.24 | 4.26 |
| 8 | 2.56 | 3.20 | 4.19 |
| bigram counts, decimal | 2.42 | 3.09 | 4.04 |

At 28 and 60 words a second bar for common words wins back about 0.2 bits, close to what looking back brings at 28 words. This is an estimate for tables; no machine with doubled bars has been trained.

**Too few bars, and a search that stops early.** The free network with the found word reaches 2.88 bits at 28 words on real dev; the best even offers from it 3.27 to 3.34; the 20-bar combs 3.40 to 3.49.

The counts also show that looking back is worth having on real rhymes whatever the machine: adding *what came after this word last time* to bigram counts saves 0.28, 0.45 and 0.62 bits on the test rhymes.

A fault to expect from the machines that look back: they loop (*he was he was he was*), because the found word names itself again.

## Texts written alone, the first ones, not selected

`[stuck]`: no word was offered. `[rack full]`: 32 lines without a full stop.

`bridge24`, 24 words, learned attention, first 20:

```
build it up with clay and wood dance over my lady lee build it up with clay and wood with a gay lady .
london bridge is broken down dance over my lady lee london bridge is broken down with a gay lady .
london bridge is broken down dance over my lady lee london bridge is broken down with a gay lady .
london bridge is broken down dance over my lady lee london bridge is broken down with a gay lady .
london bridge is broken down dance over my lady lee london bridge is broken down with a gay lady .
london bridge is broken down dance over my lady lee london bridge is broken down with a gay lady .
build it up with wood and iron dance over my lady lee build it up with wood and iron with a gay lady .
london bridge is broken down dance over my lady lee london bridge is broken down with a gay lady .
london bridge is broken down dance over my lady lee london bridge is broken down with a gay lady .
london bridge is broken down dance over my lady lee london bridge is broken down with a gay lady .
build it up with steel and steel clay steel clay gold silver silver iron gold silver silver wood clay steel wood silver wood iron wood iron silver iron gold steel wood clay [rack full]
london bridge is broken down dance over my lady lee london bridge is broken down with a gay lady .
build it up with silver and clay dance over my lady lee build it up with silver and clay with [stuck]
london bridge is broken down dance over my lady lee london bridge is broken down with a gay lady .
london bridge is broken down dance over my lady lee london bridge is broken down with a gay lady .
build it up with iron and wood dance over my lady lee build it up with iron and wood dance over my lady .
london bridge is broken down dance over my lady lee london bridge is broken down with a gay lady .
london bridge is broken down dance over my lady lee london bridge is broken down with a gay lady .
london bridge is broken down dance over my lady lee london bridge is broken down with a gay lady .
build it up with steel and gold dance over my lady lee build it up with steel and gold with a gay lady .
```

`bridge-plain24`, without looking back, first 10:

```
build it up with clay and wood dance is [stuck]
build it up with gold and wood with is and gold with a gay lady .
london bridge is broken down with a gay lady .
build it up with silver and iron dance [stuck]
london bridge is broken down with a gay lady .
london bridge is broken down with a gay lady .
london bridge is broken down with a gay lady .
london bridge is broken down with a gay lady .
build it up with iron and steel dance over my lady lee london bridge is broken down dance over my lady lee build it up with iron and clay dance over my [rack full]
build it up with gold and wood dance is [stuck]
```

`bridge17`, 17 words, learned attention, first 20:

```
build it up with wood and clay dance over my lady lee build it up with wood and clay with a gay lady .
build it up with iron and steel dance over my lady lee build it up with iron and steel with a gay lady .
build it up with iron and clay dance over my lady lee build it up with iron and clay with a gay lady .
build it up with clay and iron with a gay lady .
build it up with steel and wood dance over my lady lee build it up with steel and wood with a gay lady .
build it up with wood and iron with a gay lady .
build it up with steel and clay dance over my lady lee build it up with steel and clay with [stuck]
build it up with wood and clay dance over my lady lee build it up with wood and clay with a gay lady .
build it up with iron and steel dance over my lady lee build it up with iron and steel with a gay lady .
build it up with steel and iron dance over my lady lee build it up with steel and iron with [stuck]
build it up with steel and wood dance over my lady lee build it up with steel and wood with a gay lady .
build it up with clay and steel dance over my lady lee build it up with clay and steel with a gay lady .
build it up with clay and iron dance over my lady lee build it up with clay and wood dance over my lady .
build it up with wood and iron dance over my lady lee build it up with wood and iron with a gay lady .
build it up with clay and steel dance over my lady lee build it up with clay and steel with a gay lady .
build it up with iron and clay dance over my lady lee build it up with iron and clay with a gay lady .
build it up with iron and steel dance over my lady lee build it up with iron and steel with a gay lady .
build it up with clay and wood dance over my lady lee build it up with clay and wood dance over my lady .
build it up with iron and clay dance over my lady lee build it up with iron and clay with a gay lady .
build it up with clay and iron dance over my lady lee build it up with clay and clay and wood with a gay lady .
```

`bridge-plain17`, without looking back, first 10:

```
build it up with wood and clay with a gay lady .
build it up with steel and iron dance over my lady lee build it up with clay and steel dance over my lady lee build it up with wood and clay with [rack full]
build it up with iron and steel with a gay lady .
build it up with clay and steel with a gay lady .
build it up with wood and iron with a gay lady .
build it up with iron and clay with a gay lady .
build it up with iron and clay with a gay lady .
build it up with clay and iron with a gay lady .
build it up with clay and iron dance over my lady lee build it up with steel and wood dance [stuck]
build it up with wood and iron with a gay lady .
```

`rhymes14`, 14 words, learned attention, first 20:

```
o come away my love / i love / the sea my love away .
and i love / the day .
the sea .
the sea / o come to me .
i love / my love and the day / o my love .
the day / i love the sea / the sea / my love / the day .
and the sea / o i love and the sea and the day .
the sea .
and i love my love to me / the sea / the day / come away / and i love / my love .
i love .
and the sea .
i love my love my love / come to the sea / i love my love and the sea to the sea to me / i love my love .
and the sea / and the day / the sea / come to the sea .
i love / come away to me .
and i love .
i love / i love the day .
and the day / i love the sea / come away .
i love .
and the sea .
and the day .
```

`rhymes-plain14`, without looking back, first 10:

```
o come o come to me / and the day the sea / come to the sea / come away .
the day / the sea .
the sea / o come and away / o i / o come and away and away and away and away / the day the sea / and the sea .
i come to the sea / the day the sea .
o i o the sea .
and i come / and the day the day / i come my love come my love come away to the sea / the sea / i love / and i / [rack full]
i come my love to the sea / come away / and i love the sea .
i come my love and me / come away to the sea .
o the day the sea .
the sea / o i love / the day / o i come to the sea / the day the day / and the day / and i / the day the [rack full]
```

`rhymes28`, 28 words, learned attention, first 20:

```
a lady will o the little king / i will / i will / my love come away away away away away away away away away away away away away away away [rack full]
o i love for the little night / i love is my love love is / come to the little night .
the king / come away and the king / i will and the sea .
i will come my love love the lady was my love the sea .
and the king was my love / i will o my sea my love .
he was my love away my love away / he was my love away to the king will a little come / o my little come .
my love love come to the sea .
and my love / and to the sea / o the sea / my love .
my love and he was he was he was he was he was he was he was he was he was he was he was he was he was he was he [rack full]
o my sea and i will come / come .
o my day away .
a king / o i love o i love to me / he was he was he was he was he was he was he was he was he was he was [rack full]
a little come and my love come .
for a king is come to me / come to me .
and a lady / my love and a lady / and a king / the lady .
the lady / come away to the king is come away / the lady .
the lady is a king was my love .
i will o come to the sea / for the sea / i will to me .
my love .
o my old king will o my sea / he will to the king is i the king / o my old love and the king .
```

`rhymes-plain28`, without looking back, first 10:

```
o sea .
i love my love to the king is my love .
the king .
and all / he is away .
the king .
the day / a tree for me .
o my old king / the lady was the king / the old night and old and the king was the sea .
i love the day .
i love my love to me .
and the day / a lady / and all day my day / he was come and i love the king was come away to the king is the king was come [rack full]
```

`rhymes`, 60 words, learned attention, first 20:

```
we said / he is there is there is there is there is there is there is there is there is there is there is there is there is there is there [rack full]
you and what said the good sea / he was and what said the good day / o the good day / the good day .
my mother / the tree / and it was i will go / and there is no a sea .
all i .
the old tree / what is a sea .
my mother .
you all the tree / it is the king .
it is in a love .
i have .
the lady / you .
and for my little old love come away .
my good bird the town .
she was for and o he is i you my good old lady was for and the love / a town / o he is and that and that for i will [rack full]
you to me .
when my old tree / my old tree / i will the love come all .
there was in / what was in .
o he will in a little old man / he will in a little old man / and we will / o he will / that and there will / i will [rack full]
it is a lady was there is a king was in the night / my love and a lady was in the sea / and he is a lady was in the [rack full]
you go .
she was .
```

`rhymes-plain`, without looking back, first 10:

```
when you night me / he is me / he is my love .
and a good old / what do you go / the lady / i love the lady went the tree / we will be good be the tree / i love my [rack full]
and that will i have the lady will sing to the town there is not to be a day / and a good man come and i will have my mother said [rack full]
when i love my love / o will come away to the king was a man of the old love the day and my love / and what said the king was [rack full]
he is my love and all that he is be a lady of all in the tree / the good night she will come my love is / and she is away [rack full]
for to be my mother said / when the bird / we will go to the tree / i will sing / it is my love is me .
for the good old king of a day / a little king .
i love / come away / the little day .
when she is he / to the town to the town .
come away to the tree / that she will not .
```

## Limits

- The refrain passages lean on a few books: 130 of the 1,000 test passages come from one collection of work songs (69378).
- The best-known rhymes hang together through shared lines, so nearly all of them are in training. The test rhymes are lesser-known ones.
- Scoring only between owned words favours common words; it says nothing about the words the machine lacks.
- At 14, 28 and 60 words the keys were searched once or a few times (2, 3 and 1 searches, chosen on dev) and shared by all runs with learned attention; the runs differ in the combs. The machines without looking back have no such step, so they got less computing in total.
- The settings were tuned mostly on machines that look back. Test figures of early `bridge` machines were seen while the London Bridge settings were still being chosen.
- Runs stop by the clock, so a repeat gives slightly different combs.
- Sources: files came from the mirror gutenberg.pglaf.org at a slow pace. www.gutenberg.org was asked twice before its rule against automatic access was noticed; book 10634 was missing and is not used.

## Again

```
node score.mjs 28 ../../../src/models/rhymes28.json ../../../src/models/rhymes-plain28.json
node board.mjs 28 ../../../src/models/rhymes28.json ../../../src/models/rhymes-plain28.json
python3 even.py 28
python3 fit.py
# training (S is a seed; keys first, then combs)
python3 learn.py 28 keys28.json --keys-only --rename 2 --turns 4 --key-seconds 25                    # 14: --bits 4 --key-seconds 10 --seed 2; 60: --bits 6 --key-seconds 60
python3 learn.py 28 out.json --look keys28.json|none|copy --hidden 20 --code 7 --seconds 300 --eps .1 --own .3 --more .15 --decay 3e-4 --seed S
                                                                                                     # 14: --hidden 12 --code 6 --seconds 60; 60: --hidden 40 --code 9 --seconds 1200
python3 learn.py bridge24.json out.json --start copy --bits 5 --hidden 16 --code 6 --seconds 40 --key-seconds 10 --steps 800 --drop 0 --turns 3 --decay 3e-4 --seed S
python3 learn.py bridge24.json out.json --look none --hidden 16 --code 6 --seconds 40 --drop 0 --decay 3e-4 --seed S   # bridge17: --bits 4 --hidden 12 --code 5 --seconds 30
node make.mjs out.json model.json
```
