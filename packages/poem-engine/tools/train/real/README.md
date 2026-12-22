# A comb machine trained on real poems

The rest of this app compresses a hand-written toy grammar. This folder asks whether the same three combs can learn from real poetry and cope with lines they have not seen. Nothing here has been printed.

**Short answer:** yes, modestly. On lines from books it never saw, the 28-word machine's perplexity is 13.3, against 24.4 for a fixed list of common words and 14.4 for a printed look-up table with the same number of crossings. What it writes is grammatical for three or four words at a time and drifts after that.

## Source

[A Gutenberg Poetry Corpus](https://github.com/aparrish/gutenberg-poetry-corpus) by Allison Parrish: 3,085,117 lines from 1,191 Project Gutenberg books. The corpus keeps only books Project Gutenberg lists as public domain in the United States; its arrangement is CC0. On top of that, `build.py` keeps only the 505 English books whose every credited author, editor and translator died by 1925 (dates from the Gutenberg catalogue). Poets inside an anthology are not checked one by one. The data files name the book behind every line.

## What the reduction does

1. Lines ending in punctuation, and clauses between punctuation marks, of 3 to 10 words. Case and punctuation go.
2. Books, not lines, are split 60 / 15 / 25 into train, dev and test. A line that also occurs in training is removed from dev and test. That removes more than half: 141 of 249 for test at 28 words.
3. The words are chosen on the training books: start from the 1,500 commonest and strike out whichever costs the fewest complete lines. At least 12 of 27 (20 of 59) must be nouns from a list in `build.py`. That quota is taste; without it the vocabulary is all small words.
4. Only lines made entirely of those words stay. No word is replaced.

| | training lines before | after | dev | test |
| --- | --- | --- | --- | --- |
| 27 words + full stop | 1,167,004 | 470 (0.04 %) | 91 | 108 |
| 59 words + full stop | 1,167,004 | 2,715 (0.23 %) | 513 | 771 |

Longer training lines still help a little: where two or more kept words stand together, they count as weak evidence of what follows what ("runs").

## Measures

The machine offers a set of words and a spinner picks evenly. *Cover* = how often the true next word is offered. *Size* = mean number offered. *Perplexity* turns both into one number: the true word gets (1 - e) / size if offered, e / (words not offered) if not; e is fitted on dev. Lower is better. A full stop counts as a word. All choices were made on dev.

## 28 words: four different splits of the books, 396 test lines pooled (`splits.py`)

| | crossings | perplexity |
| --- | --- | --- |
| one fixed list of words | 28 | 24.4 |
| look-up table | 896 | 14.4 |
| look-up table, 4 words in two columns | 992 | 13.4 |
| **combs, 20 hidden bars** | 920 | **13.3** |
| combs, 4 words on two bars | 1,000 | 12.8 |
| bigram counts, exact odds (no machine) | | 12.3 |
| trigram counts, exact odds (no machine) | | 11.3 |

Combs / table: 0.924, 95 % interval 0.899 to 0.951. With doubled words on both sides: 0.950 (0.925 to 0.975). The words were chosen on the first split only, which is a small leak for the other three; it favours no model.

On the first split alone (`compare.py`, 108 test lines, so differences under about 6 % are noise): free-weight neural net 11.0; offers taken from that net 13.1; full trigram table with 15,232 crossings 13.7; combs 12.8, or 13.0 with 1 to 3 marks per word (other annealing seeds: 12.8 to 14.2; the saved `real.json`, picked on dev, is 13.6); the counting (ball) architecture 13.7 with ideal odds, 14.4 with 40 loose balls, 16.2 as an offer of the fullest columns.

Ten hidden bars (460 crossings) average 14.2 over five seeds: level with a full bigram table of 812 crossings (14.35).

## 60 words, one split, 771 test lines

| | crossings | perplexity |
| --- | --- | --- |
| look-up table | 3,180 | 27.4 |
| full bigram table | 3,660 | 26.7 |
| bigram table, 1 to 3 marks per word | 3,660 | 24.3 |
| combs, 40 hidden bars | 3,200 | 26.0 |
| combs, 1 to 3 marks per word | 3,200 | 23.8 |
| offers from a free-weight net / the net itself | 3,914 weights | 23.0 / 18.2 |
| bigram / trigram counts, exact odds | | 20.0 / 17.7 |

The lead over a table shrinks to 5 % and vanishes against a table that also has marks. The annealer may be the limit: training was minutes on one core.

## What did not help

- **The remembered word.** The best choice of kinds and questions, found by search, improved the count model by 0.5 % or less. These lines are four or five words long; there is little to remember. The third card stays blank.
- **Doubling words other than the full stop.** The gain comes mostly from giving "." two bars. The app finds "." by its number, so the saved models do not do that.

## The toy grammar (`toy.py`)

Holding out poems tests nothing: with 20 % of the 972 poems held out, every one of the 123 situations still occurs in the rest. Holding out whole situations, five folds:

| on situations never shown | offers that are legal | legal words offered | exactly right |
| --- | --- | --- | --- |
| machine, 20 hidden bars | 78 % | 77 % | 80 of 123 |
| machine, 12 hidden bars | 74 % | 74 % | 77 of 123 |
| most similar known situation | 69 % | 71 % | 63 of 123 |
| all words seen after the newest | 56 % | 78 % | 40 of 123 |
| random offer of the same size | 8 % | 8 % | 2 of 123 |

On situations it was shown: 100 % and 97 %. In 28 of the 123 new situations the machine offers nothing legal.

## First 20 lines written, not selected

`src/models/real.json`, 27 words:

- of all the face of all
- it was the king
- that all this i love
- i love
- i know
- but not of this is
- of the soul   [in the training books]
- all
- and of all the time
- of this
- of that was the heart
- what the king of the king
- for that i love
- what time of this was
- but the night
- it was the time   [in the training books]
- for love
- i was the heart of life and that i was the god of that it is not that all that it
- all for i was the face of that is i
- all is it was all that of life

`src/models/real60.json`, 59 words, simulation only (too big for the bed):

- what
- the voice of this day
- all is he will you may be so
- for love is he to a voice
- in this is it
- what is in thee
- with the light of the earth
- this is said to a child of life
- he to see it is said
- if all to the earth
- so to what a time
- the world
- for me
- a mother
- if in you
- it was the time and of all my love to the god of love
- that he may do
- as one that be it
- not that is love
- in the day   [in the training books]

Of 5,000 lines from the 27-word machine, 10.5 % are word for word in the training books and 1.4 % are in held-out books only.

## Run it

```bash
mkdir dl && curl -L -o dl/gutenberg-poetry-v001.ndjson.gz https://static.decontextualize.com/gutenberg-poetry-v001.ndjson.gz
curl -L -o dl/pg_catalog.csv https://www.gutenberg.org/cache/epub/feeds/pg_catalog.csv
mkdir data && python3 build.py dl data          # the 28-word data is also in this folder: "." works without the download. The 60-word runs are left out (650 kB), so rebuild those
python3 make.py . real28 real.json --H 20 --secs 100 --seeds 5
python3 make.py . real28 real10.json --H 10 --secs 40 --seeds 5
python3 make.py data real60 real60.json --H 40 --e 10 --secs 300 --seeds 2 --a 20
python3 splits.py data real28 splits.json
python3 compare.py . real28 compare.json --H 20 --secs 40
python3 compare.py data real60 compare60.json --H 40 --e 10 --secs 100 --tune 25 --seeds 2
python3 sweep.py data real28 sweep.json --H 5 10 15 30
python3 toy.py --secs 60
node check-offers.mjs ../../../src/models/real.json
```

Annealing is timed, so a faster or slower computer gives slightly different weights.
