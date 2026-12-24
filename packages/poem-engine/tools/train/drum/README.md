# A model for the drum machine

Can the drum machine learn real old rhymes better than counting neighbours of words? Trainer, scorer and every run. Nothing here is printed; all numbers are of simulated machines.

**In short** (bits per word on held-out real rhymes, lower is better, mean of all runs of a group)

| | 14 words | 28 words |
|---|---|---|
| bigram counts (decimal numbers, no print could hold them) | 2.65 | 3.34 |
| trigram counts | 2.63 | 3.33 |
| bigram counts + what came after this word last time | 2.37 | 2.89 |
| three-comb machines as published, without / with looking back | 2.87 / 2.86 | 3.75 / 3.61 |
| the same combs, 10 / 20 hidden, retrained with the teacher and time used here | 2.80 / 2.78 | 3.67 / 3.66 |
| drum, 42 rows, even start, without looking back | 2.65 | 3.30 |
| **drum, 42 rows, even start, with 6 discs** | **2.59** | **3.28** |
| drum inside the limits of the drawn machine (27 / 35 rows, chance wheel of 11), 4 / 6 discs | 2.81 | 3.56 (3.45 with four times the search) |
| the same with a chance wheel that reaches every row | 2.67 | 3.33 |

- **On paper the drum just beats bigram counts, by about 0.06 bits. The machine as drawn does not: it loses by 0.1 to 0.2 bits.** With a chance wheel of as many places as the drum it is level with them. So the drums win back nearly all that the combs lost, and no more than that.
- **The chance wheel is the cheapest thing to improve.** Eleven starting places instead of 36 cost 0.13 to 0.23 bits at 28 words. 18 places cost 0.05 (2 runs).
- **None of these texts is a poem.** At 14 and 28 words they are word salad with the right neighbours. Bits per word do not change that.
- **One small machine can carry both voices: 7 hidden units, 1 disc.** 98 % good tales, as many different ones as the hand-worked machine; rhymes 0.16 bits worse than bigram counts. Next section.
- **Smaller still: 20 places and 6 hidden units tell the made-up tales with 99.9 % good poems,** from 18 words instead of 26. At 16 places the voice gets dull. First part of the next section.
- **For building: `drum-tales-small-stop`, `drum-tales-refrain-stop`, `drum-rhymes-small`.** In the other tales files the machine cannot find the end of a poem.
- **On a text that fits the machine it is very good.** *London Bridge* with 24 rows and 3 discs: 97.5 % of the texts are whole verses. The made-up tales with 28 rows, 10 hidden units and 2 discs: 100 % good, **but only after the training tales were cut down to what a disc can know**. On all tales the best drum reaches 29 % good poems, where the hand-worked machine has 96 %.

## How small can one machine be that carries both voices?

### Smaller drums: what a poem costs in places and hidden units

The word drum has one place for every row and one empty one, so its diameter grows with the number of rows. This is how good the made-up tales stay when it gets smaller. All numbers are of simulated machines; the scorer is the one of the tables below (`tales.mjs`, 20,000 poems a drum).

**In short: 20 places and 6 hidden units are enough. A smaller drum is easier to train, not harder.** With fewer creatures and verbs the hidden units have less to tell apart. What is lost is words, not sense: every pick has 99.5 % good poems or more and no wrong recall.

| the picks, 1 disc, no refrains | hidden / discs / places | good | different of 20,000 | of 100 poems in a row, different | words a poem | rows read a word | words kept, with the full stop | statements told, of all possible |
|---|---|---|---|---|---|---|---|---|
| `drum-tales-small-stop` (older) | 7 / 1 / 28 | 99.8 % | 13,059 | 97.5 | 14.2 | 5.4 | 26 | 270 of 336 |
| **`drum-tales-small-stop-24`** | 7 / 1 / 24 | **99.5 %** | 13,594 | 96.3 | 15.5 | 5.0 | 22 | 165 of 210 |
| **`drum-tales-small-stop-20`** | 6 / 1 / 20 | **99.9 %** | 11,406 | 91.3 | 13.2 | 4.7 | 18 | 96 of 100 |
| **`drum-tales-small-stop-16`** | 6 / 1 / 16 | **99.9 %** | 8,977 | 85.9 | 13.1 | 4.4 | 14 | 45 of 48 |

- **"Good" and "different of 20,000" hide a dull voice.** A drum that knows 45 statements still makes thousands of poems by putting them in another order. So `voice.mjs` counts what a reader notices: how many statements ("lost wolf burns") there are at all, and how soon a whole poem comes back.
- Rows read a word are the turns of the left handle. The right handle turns 10 times a word at every size.
- The poems that are not good are longer than 60 words. In every state that can be reached some row is allowed (`states.mjs`: 474, 309 and 151 states, no exception, and none in 20,000 poems).

**Which words had to go**

| places | adjectives | creatures | verbs | joining words | besides |
|---|---|---|---|---|---|
| 28 | old gray small pale lost quiet | fox crow moth owl hare wolf frog | sleeps sings waits falls fades calls burns drifts | and while but | who (two rows) . |
| 24 | old small pale lost quiet | fox crow moth owl hare wolf | sleeps sings waits falls calls burns drifts | and while | who (two rows) . |
| 20 | old pale lost quiet | fox crow moth owl wolf | sings waits falls calls burns | and while | who (two rows) . |
| 16 | old lost quiet | fox crow moth owl | sings waits falls burns | and | who (two rows) . |

- **Choose the words by what the training tales tell.** They never tell 11 of the 56 pairs of creature and verb (`crow sleeps`, `wolf sings`, `fox drifts` ...), and a drum seldom tells a pair it has not read. My first list for 20 places kept `sleeps` and `drifts`: 68 of 100 statements were told. With `falls` and `calls` in their place it is 96. That costs nothing.

**The whole frontier.** From nothing: full stop with a row, 25 s of search, `--leak 8 --heat 3 --norow .005`. "Passed": 95 % good or more. "Best" is the best drum of the cell, also one that was trained further; *f* marks those.

| places | hidden / discs | runs from nothing | passed | good, every run | best: good | different of 20,000 | words a poem | rows read a word |
|---|---|---|---|---|---|---|---|---|
| 28 | 8 / 1 | 4 | 0 | 94, 51, 28, 26 | 94.1 % | 15,331 | 18.7 | 4.9 |
| 28 | 7 / 1 | 4 (and 24 older) | 0 (2) | 90, 79, 43, 37 | 99.8 % *f*, the older file | 13,059 | 14.2 | 5.4 |
| 28 | 6 / 1 | 4 | 0 | 43, 38, 37, 32 | 43.0 % | 16,345 | 18.8 | 4.5 |
| 28 | 8 / 2 | 4 (and 16 older) | 1 (1) | 97, 63, 56, 36 | 99.2 % *f*, the older file | 11,189 | 16.8 | 8.5 |
| 28 | 7 / 2 | 4 | 0 | 67, 35, 17, 12 | 67.0 % | 11,885 | 15.3 | 7.6 |
| 28 | 6 / 2 | 4 | 0 | 35, 33, 24, 11 | 34.9 % | 13,107 | 15.5 | 7.2 |
| 24 | 8 / 1 | 5 | 4 | 99.7, 99.6, 98.6, 98.4, 72 | 99.7 % | 13,329 | 14.9 | 5.1 |
| **24** | **7 / 1** | 6 | 2 | 99.9, 99.7, 90, 86, 84, 78 | **99.5 %** *f* | 13,594 | 15.5 | 5.0 |
| 24 | 6 / 1 | 9 | 0 | 85, 82, 70, 68, 63, 61, 47, 26, 21 | 89.7 % *f* | 13,078 | 14.9 | 5.4 |
| 24 | 5 / 1 | 3 | 0 | 54, 46, 43 | 54.4 % | 13,730 | 14.8 | 4.7 |
| 24 | 8 / 2 | 5 | 4 | 99.3, 98.6, 97.2, 96.7, 94 | 99.3 % | 10,700 | 16.7 | 7.5 |
| 24 | 7 / 2 | 6 | 1 | 99.3, 60, 59, 52, 49, 16 | 99.7 % *f* | 9,255 | 15.1 | 7.6 |
| 24 | 6 / 2 | 6 | 0 | 62, 60, 50, 42, 20, 0 | 62.2 % | 11,603 | 16.6 | 7.4 |
| 20 | 7 / 1 | 3 | 3 | 99.8, 99.8, 97.8 | 99.8 % | 12,501 | 14.4 | 4.6 |
| **20** | **6 / 1** | 6 | 3 | 99.9, 99.8, 99.7, 94, 76, 66 | **99.9 %** *f* | 11,406 | 13.2 | 4.7 |
| 20 | 5 / 1 | 6 | 0 | 74, 73, 58, 52, 47, 30 | 74.0 % | 11,502 | 13.0 | 4.7 |
| 20 | 8 / 2 | 3 | 1 | 99.4, 93, 71 | 99.4 % | 9,756 | 16.1 | 6.4 |
| 20 | 7 / 2 | 6 | 3 | 99.4, 95.7, 95.6, 90, 86, 73 | 99.4 % *f* | 9,544 | 16.2 | 6.6 |
| 20 | 6 / 2 | 6 | 0 | 79, 78, 70, 63, 61, 44 | 92.7 % *f* | 8,496 | 16.2 | 7.1 |
| **16** | **6 / 1** | 3 | 3 | 100, 100, 100 | **99.9 %** *f* | 8,977 | 13.1 | 4.4 |
| 16 | 5 / 1 | 3 | 0 | 93, 80, 67 | 95.5 % *f* | 5,187 | 10.1 | 4.9 |
| 16 | 6 / 2 | 3 | 2 | 99.9, 99.9, 92 | 99.9 % | 5,471 | 13.6 | 5.8 |

The first word lists, kept here so that no run is hidden. At 20 places I had forgotten to take out `but`: with 1 disc no row was left for a second `who`, with 2 discs there were 20 words for 19 rows and the search dropped one of them, once `sleeps`. The lists for 16 places had `sleeps` instead of `falls`.

| places | hidden / discs | runs | passed | good, every run | different, best run |
|---|---|---|---|---|---|
| 20 | 8 / 1 | 5 | 4 | 99.3, 98.2, 98.2, 95.3, 94 | 13,516 |
| 20 | 7 / 1 | 6 | 4 | 99.4, 98.3, 98.2, 96.4, 93, 80 | 13,546 |
| 20 | 6 / 1 | 6 | 4 | 99.4, 99.3, 98.1, 98.0, 89, 82 | 13,470 |
| 20 | 5 / 1 | 6 | 0 | 86, 67, 54, 50, 43, 42 | 14,354 |
| 20 | 4 / 1 | 3 | 0 | 27, 23, 21 | 15,602 |
| 20 | 8 / 2 | 5 | 4 | 99.4, 99.4, 99.2, 98.2, 88 | 9,939 |
| 20 | 7 / 2 | 5 | 3 | 99.8, 98.1, 97.4, 93, 73 | 6,915 |
| 20 | 6 / 2 | 6 | 0 | 92, 78, 77, 70, 52, 31 | 9,143 |
| 20 | 5 / 2 | 3 | 0 | 46, 38, 27 | 10,660 |
| 16 | 8, 7, 6 / 1 | 2 each | 6 of 6 | all 100 | 6,300 to 6,500 |
| 16 | 5 / 1 | 3 | 1 | 100, 94, 93 | 6,533 |
| 16 | 4 / 1 | 3 | 0 | 56, 45, 40 | 7,313 |
| 16 | 8, 7 / 2 | 2 each | 4 of 4 | 99.9, 99.8; 99.7, 99.5 | 5,238; 4,497 |
| 16 | 6 / 2 | 2 | 1 | 99, 84 | 4,423 |
| 16 | 5 / 2 | 3 | 0 | 79, 78, 72 | 4,356 |

- **The edge is in the hidden units, and it moves with the words.** 1 disc: 7 at 24 places, 6 at 20, 6 at 16 (5 passed there once in 6 runs). One unit fewer and nothing passes: 0 of 9 with 6 at 24 places, 0 of 12 with 5 at 20.
- **Refrains (2 discs) want one unit more,** 7 at 24 and at 20 places. They also want rows for `still` and `the`, which are then missing for adjectives and verbs: 180 statements at 24 places, 75 at 20, 32 at 16. One run with 6 units at 20 places went from 91.8 to 99.3 % when trained further, but on the first word list and without `sleeps`; on the better list 92.7 % was the most.
- **Going on from a good drum works, from a middling one mostly not.** Of 21 further runs that began at 99 % or more, 19 stayed there, one fell to 98.6 and one to 91.9. Of eight that began at 79 to 93 %, one reached 99.3 and one 95.5; six stayed below 94. Take another seed instead.
- 20 places and 25 s of search: a run takes 40 s, so ten seeds are seven minutes.
- The three steps for 20 places in "Again", run a second time with the same seeds: 99.9 % good, 11,172 different. Not the same drum, for runs stop by the clock, but as good a one.

**When the spin is not even** (`spin.mjs`, as in the table further down; mean of all places / worst place, good in %)

| | even | one place x 2 | smooth 1.4, on the drum | smooth 2.1, on the drum | smooth 1.4, with the word | smooth 2.1, with the word |
|---|---|---|---|---|---|---|
| `drum-tales-small-stop` (28) | 99.8 | 99.8 / 99.7 | 99.8 / 99.2 | 99.1 / 96.6 | 99.8 / 99.9 | 99.8 / 99.7 |
| **`-stop-24`** | 99.5 | 99.5 / 99.4 | 99.2 / 98.1 | 97.4 / **92.4** | 99.5 / 99.5 | 99.6 / 99.5 |
| **`-stop-20`** | 99.9 | 99.9 / 99.9 | 99.8 / 99.5 | 99.1 / **96.9** | 99.9 / 99.9 | 99.9 / 99.9 |
| **`-stop-16`** | 99.9 | 99.9 / 99.9 | 99.8 / 99.3 | 97.8 / **90.7** | 99.9 / 99.8 | 99.8 / 99.5 |

No wrong recall anywhere; at the worst place the poems only get longer (21 to 26 words). The second row of `who` does it. **Long poems and a tolerant drum pull against each other** (`--who`): at 24 places `--who .8` gives 99.9 % and 96.7 at the worst place, but 11,775 different poems instead of 13,594; at 16 places `--who .5` gives 100 % and 98.9, but 5,824 instead of 8,977. The drums with refrains have no second `who`: 84.6 at the worst place at 24 places, 80.2 at 20 (4,000 poems).

**Ten poems of each, the first ten, not chosen**

```
24 places   small moth burns while quiet crow falls while lost fox falls while pale wolf waits and lost fox falls while old wolf falls and old wolf waits who waits wolf .
            old owl calls and old fox drifts while lost crow falls while quiet moth sleeps and small crow calls who calls crow .
            quiet fox drifts and lost wolf waits who waits wolf .
            lost moth waits and lost wolf falls who falls wolf .
            small crow calls while pale wolf burns while quiet fox falls and lost owl falls while old wolf burns who burns wolf .
            quiet moth calls while quiet owl sleeps and old hare burns who burns hare .
            pale hare burns while quiet owl falls and small fox burns who burns fox .
            lost crow falls who falls crow .
            pale hare falls who falls hare .
            quiet wolf burns who burns wolf .
20 places   pale crow sings who sings crow .
            lost wolf burns who burns wolf .
            lost owl waits who waits owl .
            old crow sings while old moth waits and old crow sings while old fox sings and pale crow waits while pale moth falls who falls moth .
            lost wolf waits who waits wolf .
            quiet crow sings and old owl calls who calls owl .
            pale moth sings who sings moth .
            quiet moth waits who waits moth .
            lost fox sings while quiet fox calls and old owl waits who waits owl .
            old owl calls who calls owl .
16 places   lost crow sings and quiet moth burns and quiet fox falls and lost owl waits who waits owl .
            lost fox sings and old fox sings and quiet fox sings and old moth sings who sings moth .
            lost owl falls and lost fox burns and old crow burns and quiet moth waits and old fox falls who falls fox .
            lost moth burns and quiet crow burns who burns crow .
            quiet fox burns and lost moth sings and old fox waits who waits fox .
            quiet fox waits and lost moth sings who sings moth .
            lost fox falls and lost fox waits who waits fox .
            old crow sings and quiet moth falls who falls moth .
            lost fox burns who burns fox .
            old crow sings and lost owl sings who sings owl .
```

The ten of 20 places are an unlucky draw: seven have one statement only, on average it is 39 % (24 places: 32, 16 places: 40).

**What I would build: 20 places, 6 hidden units, 1 disc.** It is the smallest drum that still says enough: 96 statements, two joining words, and of a hundred poems nine have been there before. It is also the pick that minds an uneven spin least. 24 places read like 28 and are the choice if the room is there: twice the statements, 4 repeats in a hundred. **The cliff is between 20 and 16 places.** At 16 the machine is as correct as ever, but it knows four creatures, four verbs and one joining word, half the statements of 20, and of a hundred poems one in seven has been there before. And it saves little: by the drawing the word drum gets 24 mm smaller, the code plate not at all. The other cliff is 5 hidden units. That a reader enjoys 96 statements and tires of 45 is my judgement; nobody has read them at the crank.

**In the drawing.** All three load with `machineFor({ R, H, discs, kind, places, o: { free: true } })` of `src/gen/drum2.js`; without `free` they get the frame of 30 places and nothing shrinks. `machine.mjs` finds the drawn machine and the model the same in every one of 25,000 to 31,000 words each (with the frame of 30 places). **But one margin is too small in the free frame:** "look-up: the row before stays beside the nub that is pushed" is 1.04 at 28 places, 1.09 at 24 and 1.21 at 20, and `machineFor` does not enlarge the drum for it. For 1.5 the look-up drum needs R1 45 instead of 40 at 24 places and 37 instead of 34 at 20: 98 and 82 mm across instead of 88 and 76. At 16 places it is 1.69.

**Real rhymes on fewer places.** 7 hidden units, 1 disc `own`, start (c), 45 s, 3 runs each, bits per word on test:

| | bigram counts, same words | the drum, mean (best to worst) | dev, mean | words without a row |
|---|---|---|---|---|
| 28 words on 28 places (`drum-rhymes-small`, 1 file) | 3.34 | 3.50 | 3.34 | 2 |
| 28 words on 24 places | 3.34 | 3.56 (3.55 to 3.57) | 3.53 | 5 or 6: `lady night tree old sing`, once also `was`, once `day` |
| 28 words on 20 places | 3.34 | 3.56 (3.53 to 3.60) | 3.51 | 9 or 10: also `was king me day`, once `sea` |
| 14 words on 20 places | 2.65 | 2.71 (2.64 to 2.79) | 2.46 | none |
| 14 words on 16 places | 2.65 | 2.79 (2.75 to 2.84) | 2.47 | none |

A negative result, as before: worse than counting neighbours at every size, and still word salad. The run chosen on dev is 0.22 bits worse than counts at 24 places (95 %: 0.13 to 0.31) and 0.26 at 20 (0.15 to 0.37). Fewer places cost little, because the search gives up rare words. A small drum should use the list of 14 words: there no word goes without a row and it is 0.06 bits behind the counts. No file is shipped.

### 28 places

**7 hidden units, 1 disc, 27 rows on 28 places, chance start counted from a fixed place.** (Newer: `drum-tales-small-stop.json`, see further down.) Both voices have this geometry: `drum-tales-small.json` and `drum-rhymes-small.json`. By `src/gen/drum2.js` it has 28 places, 11 turns of the crank a word, no margin below 1.5. Three hidden units fewer than `drum-tales.json` make the word drum 65 mm shorter.

| | hidden / discs / places | good | different of 20,000 | words a poem | rows read a word | pegs |
|---|---|---|---|---|---|---|
| **`drum-tales-small`** | 7 / 1 / 28 | **98.3 %** | **15,264** | 18.6 | 5.6 | 281 |
| `drum-tales-short` | 7 / 1 / 28 | 99.9 % | 12,422 | 13.2 | 6.8 | 294 |
| `drum-tales-refrain` | 8 / 2 / 28 | 96.1 % | 13,569 | 18.8 | 8.3 | 351 |
| `drum-tales` | 10 / 2 / 30 | 100.0 % | 7,555 | 10.5 | 9.6 | 428 |
| `attention.json`, worked by hand | | 95.8 % | 14,889 | 16.3 | | |

What the small one gives up, plainly:
- **No refrains.** "still the fox sings" needs a second disc, for the verb. `still`, `the` and `.` have no row at all, so 25 words are left. With refrains: 8 hidden units and 2 discs.
- **It recalls the newest pair only.** The verb of the question is the word before `who`; the disc has to keep one creature for three words. The hand-worked machine picks among all pairs told.
- The 1.7 % that are not good have no end within 60 words. None recalls anything wrong.
- **It is the best of 12 runs.** The search is a lottery, see below. A drum is found once and then printed, so this costs computing time only, but "7 is enough" means "a drum with 7 exists", not "training gives one every time".

### What made it smaller and more varied

- **All 1,500 tales are read, but not everything in them is learned** (`free`, `plain` in `data.py`). Not learned: the names in a recall of an older pair, and a full stop after a refrain. A disc cannot know these. Before, a tale with such a place was left out whole, which kept 590 short tales.
- **`plain`: nor is a refrain learned.** Then one disc is enough.
- **`--who .5`: only half of the turns to the question are learned.** Poems get longer: 18.6 words instead of 13.2.
- **Only words that need the disc ask it.** Discs set by hand: creatures are stored, verbs ask (with refrains also: verbs are stored, creatures ask, `the` asks for the creature). The search for discs lets nearly every word ask, which only adds situations.
- **A higher price on impossible words and a hotter start** (`--leak 8 --heat 3`). With 7 hidden units, three seeds each: leak 2 gave 100, 82, 1 % good (heat 1) and 100, 89, 50 % (heat 3); leak 8 gave 100, 97, 29 % (heat 1) and 100, 100, 99 % (heat 3). The same setting run again for the sweep gave 100, 99, 32 %: runs stop by the clock, so even one seed does not repeat. The gain is likely, not proven.

### The sweep

27 rows, 28 places, 11 chance places from the row of the newest word, discs by hand, 45 s, seeds 1 to 3, 20,000 poems each. Good poems in %, every run:

| hidden | short tales, 2 discs (`who`) | all tales with refrains, 2 discs (`free`) | without refrains, 1 disc (`plain`) |
|---|---|---|---|
| 10 | 100.0, 100.0, 98.9 | 96.5, 90.7, 85.5 | 100.0, 99.9, 99.9 |
| 8 | 99.7, 98.2, 88.5 | 90.1, 79.5, 46.8 | 94.0, 80.9, 76.7 |
| 7 | 99.7, 98.9, 96.5 | 93.8, 78.2, 69.4 | 100.0, 99.3, 31.7 |
| 6 | 69.7, 38.4, 38.2 | 46.5, 45.0, 36.4 | 95.1, 82.8, 77.9, 65.3, 65.1, 49.3, 45.2, 45.0, 44.2 (9 seeds) |
| 5 | 46.7, 19.7, 14.8 | 50.8, 19.8, 12.2 | 57.5, 24.3, 16.1 |
| 4 | 13.3, 12.8, 8.3 | 7.0, 5.2, 3.7 | 23.0, 20.8, 16.7 |
| different of 20,000 at 7 | 3,300 to 6,800 | 12,000 to 13,900 | 11,100 to 12,800 |
| words a poem at 7 | 9.4 | 17.4 | 12.0 |
| rows read a word at 7 | 10.1 | 8.2 | 6.9 |

- **1 disc with refrains fails** (28 rows on 30 places, discs by search, leak 2, one run each, 10 / 8 / 6 / 5 / 4 hidden): short tales 78 / 61 / 17 / 6 / 5 %, all tales 38 / 43 / 19 / 10 / 2 %.
- **6 hidden units: one run of nine reached 95.1 %.** Six more with an even start from the newest word: 27 to 86 %; six from a fixed place: 41 to 80 %; two of those with 200 s: 36 and 68 %. I do not recommend it.
- **More time does not cure a bad run, another seed does:** 7 hidden with 200 s instead of 45 s, two seeds: 61 and 74 %. With refrains and 150 s: 7 hidden 45 to 90 % (4 runs), 8 hidden 76 to 98 % (4 runs).
- That 8 hidden units come out below 7 in the last column is luck of three seeds: a drum with 8 can do all that one with 7 can.
- The settings of the shipped files, start from a fixed place: `drum-tales-short` 2 of 9 runs above 95 % (22 to 99.9 %), `drum-tales-small` 2 of 12 (37 to 98.3 %), `drum-tales-refrain` 1 of 6 (73 to 96.1 %).

### The start of the search

(a) 11 even steps from the row of the newest word. (b) Every place alike, counted from the newest word. (c) Every place alike, counted from a fixed place (`from: "fixed"` in the file: from the first empty place). The rhymes: each group trained for its rule, 7 hidden, 1 disc `after`, 4 seeds, 120 s, bits per word on real rhymes.

| | rhymes, dev | rhymes, test (best to worst) | `drum-rhymes-small`, dev | `drum-tales-small`, good | `drum-tales-short`, good | `drum-tales-refrain`, good |
|---|---|---|---|---|---|---|
| (a) 11, newest word | 3.63 | 3.71 (3.64 to 3.81) | 3.54 | 98.4 % | 100.0 % | 96.9 % |
| 18, newest word | 3.51 | 3.60 (3.56 to 3.74) | 3.41 | 98.3 % | 99.9 % | 95.2 % |
| (b) 28, newest word | 3.44 | 3.50 (3.44 to 3.55) | 3.34 | 98.2 % | 99.9 % | 96.4 % |
| **(c) 28, fixed place** | **3.41** | **3.49 (3.47 to 3.51)** | 3.34 | 98.3 % | 99.9 % | 96.1 % |

The four columns on the right are finished drums, trained for (c) and put under another rule.

- **(c) costs nothing.** It is level with (b) and 0.2 bits better than (a). The model needs no memory of where the last word stood.
- **What costs is a wheel with too few places:** 11 instead of 28 costs 0.2 bits, 18 costs 0.1.
- Tales do not care, **if the drum was trained for the even start.** One trained for (a), 8 hidden with refrains, fell from 97.9 to 89.9 % under (c). `drum-tales` keeps 99.5 %.

### The rhymes on it

| real rhymes, bits per word, 4 runs each | dev | test (best to worst) |
|---|---|---|
| bigram counts | 3.09 | 3.34 |
| bigram counts rounded to 28 rows | 3.18 | 3.46 |
| **7 hidden, 1 disc `own`, start (c)** | **3.37** | **3.49 (3.46 to 3.51)** |
| 10 hidden, 2 discs `own`, start (c) | 3.40 | 3.50 (3.49 to 3.54) |
| 7 hidden, 1 disc `own`, start (a) | 3.60 | 3.65 (3.58 to 3.68) |
| 7 hidden, 2 discs `after`, start (a) | 3.59 | 3.69 (3.64 to 3.78) |
| 10 hidden, 2 discs `after`, start (a) | 3.61 | 3.68 (3.65 to 3.70) |
| 7 hidden, no disc, start (a) | 3.56 | 3.60 (3.56 to 3.63) |

- **The small machine is worse than bigram counts,** by 0.16 bits (95 %: 0.07 to 0.25) for `drum-rhymes-small`, chosen on dev: 3.50 on test. The large one (35 rows, 20 hidden, 6 discs, every start) had 3.32.
- 3 hidden units and a disc more bring nothing. **On rhymes the disc is of no use to the hidden units;** the group without one is as good or better.
- `night` and `tree` have no row and are never written: 27 rows for 28 words, the search chose which.
- The texts are word salad, as before, and 27 % have no end after 32 words.

## A full stop that has a row, and a drum spun by hand

The machine cannot see "no row allowed": the search would go round for ever. In `drum-tales-small`, `-short`, `-refrain` and the older `drum-tales` **every finished poem ends that way** (in `drum-tales` the full stop has a row and it is never allowed). Do not build those. In their place:

| | hidden / discs / places | good | wrong recall | different of 20,000 | words a poem | rows read a word | words without a row |
|---|---|---|---|---|---|---|---|
| **`drum-tales-small-stop`** | 7 / 1 / 28 | **99.8 %** | 0 | 13,059 | 14.2 | 5.4 | `still`, `the` |
| **`drum-tales-refrain-stop`** | 8 / 2 / 28 | **99.2 %** | 0 | 11,189 | 16.8 | 8.5 | `but` |
| **`drum-rhymes-small`**, unchanged | 7 / 1 / 28 | 3.50 bits, counts 3.34 | | | | 3.3 | `night`, `tree` |

- **No row allowed: 0 times in 20,000 poems of each.** And not by luck: `states.mjs` goes through every state that can be reached at all (784, 3,199 and 1,631) and finds none without an allowed row. So there is nothing to define for that case.
- `drum-rhymes-small` had this already: its full stop has a row and is used. No new file.
- The poems that are not good (0.2 and 0.8 %) are longer than 60 words. They go on telling correctly.

**What the full stop costs.** One row, and hidden units must now say "only the full stop" instead of blocking everything.
- Without refrains: nothing that matters. 25 words and the full stop leave one row over. With `--who .7` instead of .8 the same machine gives 99.1 % good and 14,482 different; before it was 98.3 % and 15,264.
- With refrains: a word. 28 words do not go on 27 rows; I gave up `but`, since `and` and `while` do the same work. (`drum-tales-refrain` had lost `fades`, which was not said here.) 11,189 different poems instead of 13,569, but 99.2 % good instead of 96.1.
- `still` and `the` cannot come back in the small one: 28 words, 27 rows, and without the second disc they have nothing to say.

**Training from nothing is still a lottery.** Full stop with a row, `--norow .005`, `--leak 8 --heat 3`: 95 % or better in **2 of 24** runs without refrains (11 to 98.0 %) and **1 of 16** with (30 to 95.5 %).

**Going on from a good drum is not** (`--warm`). Runs of 45 to 100 s. Without refrains, from the 98.0 % drum and then from its followers: 11 of 11 had 98 % or more and no wrong recall. With refrains, from the 95.5 % drum: the same price on impossible words left it at 87 to 95 % (7 runs, one of them from another drum); `--leak 25` gave 96.7 and 97.5 %; from there and from its followers `--leak 40` gave 99 to 99.9 % and no wrong recall in 12 of 12. Four runs from older drums whose full stop has no row gave 50 to 92 %. The step from 98 or 95 % to 99 % is therefore worth taking from the best run, not from nothing.

### When the spin is not even

`spin.mjs`. *One place x 2*: one place twice as likely as the others. *Smooth*: a bias once round the drum, its peak 1.4 or 2.1 times the mean. The peak is tried at all 28 places, fixed on the drum, and again moving with the newest word, since the heavy side of the discs moves with what they remember. Good tales in %: **mean of all places / worst place** (worst written again, 20,000 poems, other random numbers; for `drum-tales-small` and `-refrain` 8,000):

| | even | one place x 2 | smooth 1.4, on the drum | smooth 2.1, on the drum | smooth 1.4, with the word | smooth 2.1, with the word |
|---|---|---|---|---|---|---|
| `drum-tales-small` | 98.1 | 98.1 / 98.0 | 97.1 / 93.3 | 90.4 / **71.0** | 98.2 / 98.3 | 98.2 / 98.1 |
| **`drum-tales-small-stop`** | 99.8 | 99.8 / 99.7 | 99.8 / 99.2 | 99.1 / **96.6** | 99.8 / 99.9 | 99.8 / 99.7 |
| `drum-tales-short` | 99.9 | 99.9 / 99.9 | 99.7 / 99.3 | 97.8 / 90.4 | 99.9 / 99.9 | 99.9 / 99.9 |
| `drum-tales-refrain` | 96.3 | 95.9 / 95.7 | 95.3 / 91.8 | 89.2 / 72.0 | 96.0 / 95.2 | 94.7 / 92.4 |
| **`drum-tales-refrain-stop`** | 99.2 | 99.1 / 98.8 | 98.4 / 95.5 | 93.5 / **77.0** | 98.8 / 97.6 | 97.0 / 90.1 |
| `drum-rhymes-small`, bits on test (worst place chosen on dev) | 3.50 | 3.50 / 3.52 | 3.54 / 3.55 | 3.75 / 3.76 | 3.54 / 3.55 | 3.75 / 3.77 |

- **An uneven spin never makes the two new tales drums tell something wrong** (0 wrong recalls everywhere, even if the drum always stops at the same place). It only makes poems longer: if the row of `who` is rarely reached, no question comes and the poem goes on past 60 words. At the worst place of 2.1 the poems with refrains have 34 words instead of 17.
- **Cure for the small one:** two rows for `who`, well apart (`--twice who`), trained for the worst of seven leans (`--spin 2.1`), and a question a little more often (`--who .8`). Training for uneven spins without the second row brought nothing (70 to 71 %).
- With refrains there is no row to spare. Giving up a further word for a second `who` (`quiet`, or `while`) gives 81 to 91 % at the worst place, for 6,300 to 10,300 different poems; fewer `and`, `while` learned (`--more .4`) gives 90 %, but only 3,067 different of 8,000. Not shipped.
- **Rhymes lose 0.04 bits at 1.4 and 0.25 at 2.1.** Trained for uneven spins (4 runs) they are worse when the spin is even (3.48 against 3.37 on dev) and no better when it is not. Not shipped.
- A drum that always stops at one place writes one poem for ever, of course; 1.4 to 2.1 is what the review simulates, nobody has measured a hand.

## On paper: write the word on the disc itself, by chance

`node direct.mjs 14|28 [drum.json] [--side dev]`. Nothing was trained. When the newest word asks and finds a word, that word is written with chance w; else the machine goes on as usual. Which words store and ask was searched on the training texts, w on dev (one number for the whole machine). Real test rhymes, bits per word:

| | bigram counts, 14 words | bigram counts, 28 words | `drum-rhymes-small`, 28 words |
|---|---|---|---|
| without | 2.65 | 3.33 | 3.50 |
| 1 disc, `own` / `after` | 2.52 / 2.55 | 3.23 / 3.22 | 3.41 / 3.40 |
| **2 discs, `own` / `after`** | 2.59 / 2.55 | 3.19 / **3.10** | 3.36 / **3.28** |
| 4 discs, `own` / `after` | 2.53 / 2.53 | 3.26 / 3.09 | 3.40 / 3.23 |
| a disc for every word, `after` | 2.43 | 2.98 | 3.13 |

- **Two discs, `after`, are worth about 0.2 bits** (28 words: 0.22, 95 % 0.11 to 0.35, on test; 0.18 on dev). That is as much as the better chance start, and would bring the small drum to 3.28, just past bigram counts. **Four discs bring hardly more.** Nearly all of the gain is in the disc `after`: the found word is right in 72 % of the cases there, in 27 % with `own` (dev). `w` is then .6 to .7.
- It is an estimate: the drum was not trained for it, and could spend its rows better if it were.
- **What the machine must do:** decide by chance before the search; if it hits, press the lever of the asked disc once more with the axle free, so that the axle turns to the remembered row, lock, and skip the search. The read is the one it already makes. New are the decision, a lever that skips the search, and the case "nothing found": then the search must run.
- **A guess that I like better, not computed:** no chance device, but *one row on the word drum that means "the word on the disc"*. The hidden units allow it or not, like any row, and the start of the search gives its chance. For the tales this could be worth more than for the rhymes: most of the 7 hidden units are there to tell 8 creatures and 8 verbs apart, and that would no longer be needed for whatever is read from a disc.

## The model, exactly (`src/drumpoet.js`)

1. **Look up.** The newest word reads the memory disc it asks for. Then a word is stored. A word never finds itself. Two kinds of storing:
   - `own`: the new word goes on the disc that *it* names,
   - `after`: the new word goes on the disc that *the word before it* names. With a disc for every word this is the memory picked by hand, "what came after this word last time" (`copy`).
2. **First layer.** Three tables, V + 1 rows by H, on or off: the units that a word blocks as the newest, as the one before, as the word found. The last row is "no word". A unit nobody blocks is alive. No code bits.
3. **Second layer.** Every row of the word drum has a word and, per unit, no peg (0), a peg that blocks if the unit is alive (1) or if it is dead (2).
4. **Pick.** The drum starts at a chance place, turns one way, and the first allowed row is the word. No row allowed: the full stop. The chance of a row is the share of starting places from which it is the first allowed one. This is the output distribution, for training and scoring alike.
5. **Start.** (The three rules compared above; this is what the older groups used.) Runs called `drum…` start anywhere, every row alike. Runs called `m…` start as the drawn machine does (`src/gen/drum-machine.js`): 28 places for 27 rows, 36 for 35, and from the row of the newest word 1 + floor(j · places / 11) places on, j by chance.

**Zero chance** is scored as on the older board: all words with chance zero share e, the rest gets 1 - e, e is chosen on dev. Count tables have no zeros, so nothing changes for them. In the drawn machine the chance of the next word depends on *which* row the last word stood on; the scorer keeps account of that along the text (`follow`), the trainer counts the rows of a word alike.

## File format

`src/models/drum14-rhymes.json`, `drum28-rhymes.json`, `drum14-even.json`, `drum28-even.json`, `drum-tales.json`, `drum-bridge24.json`, `drum-tales-small.json`, `drum-tales-short.json`, `drum-tales-refrain.json`, `drum-rhymes-small.json`, the `-stop` files and `drum-tales-small-stop-24.json`, `-20`, `-16`. The same fields as the test tables of the mechanism's branch, and a few more.

`src/models/drum14.json` and `drum28.json` are those test tables: untrained, kept for the checks of the mechanism. The trained runs called `drum14` and `drum28` in the tables below are stored as `drum14-rhymes.json` and `drum28-rhymes.json`.

| field | |
|---|---|
| `vocab`, `H` | words; hidden units. Word number V means "no word" |
| `tables.newest`, `.before`, `.found` | (V + 1) x H, 1 = this word blocks this unit |
| `drumRows` | word number of each row, in the order in which they pass; repeats allowed |
| `pegs` | per row, per unit: 0, 1 (blocks if alive), 2 (blocks if dead) |
| `look` | `kind` (own, after), `discs`, `stores[word]`, `asks[word]`: disc 1.., 0 = none |
| `places`, `starts` | places of the drum with the empty ones; places of the chance wheel |
| `from` | `fixed`: the start is counted from the first empty place. Without it: from the row of the newest word |
| `made` | settings of the run |

A word may have no row; then it is never written. A full stop needs none: "no row allowed" writes it. This happens only with fewer rows than words, or with `--freestop 1`.

The older generator (`pegRows` in `src/gen/drum.js`) takes the pegs from `W2`, one column per word. That cannot say that two rows of one word have different pegs, and they do. `DrumMachine` reads `pegs` and is right.

## How it is trained

- `data.py`: texts and splits of `../rhymes`, unchanged. Weights: real 1, written .3 together, little-repeating .3 each, chosen on dev with free networks.
- `discs.c`: which disc a word stores on and asks for, by annealing on how well counting then predicts the training texts.
- four small free networks see newest, before and found word; their mean is the teacher.
- `drum.c`: annealing over tables, pegs, words of rows and their order, on the exact pick distribution. Every word keeps at least one row, except with fewer rows than words: then the search decides which go without.
- 60 s of search at 14 words, 120 s at 28, one core, the same for drums and combs; the `long` runs have four or five times as much. Seeds 1 to 4 for the main groups, 1 and 2 for the sweeps.

**Checks.** `check.mjs`: chances against texts written by the mechanical rule, the memory worked out a second way, and the trainer's own score worked out again. `machine.mjs`: `DrumMachine` of the mechanism's branch and this model get the same chance places; for all six files hidden units, row and word are the same in every one of 21,000 to 53,000 words. For the two `-even` files it was given a chance wheel of 28 or 36 places, which nobody has drawn. The four newer files were compared the same way with both drawings (`machine.mjs MODEL ../../../src/gen/drum2.js`), 26,000 to 40,000 words each, all the same. **Their start is not drawn:** the check works out for each word the step from the newest word that leads to the same place.

**Looks at the test texts.** Settings and choices were made on dev. Test was read for the older models at the start (to see that the board gives the published numbers: it does), once for all groups below, and once more for the two groups marked *, which were trained after that. All six files were chosen on dev. For the small machine test was read once more, for all its groups together, once for the paper estimate, and once for `drum-rhymes-small` under uneven spins. `drum-rhymes-small` was chosen on dev; the tales files by their good poems, because the tales have a rule to judge them by.

## What each change gives

Differences of group means on real test texts, bits per word. Runs of one group lie up to 0.1 apart, or more, so single differences below 0.05 mean little.

| change | 14 words | 28 words |
|---|---|---|
| free tables instead of code bits (42 rows, `drum42` against `code42`) | -0.05 | -0.07 |
| free tables, even pick, one row a word (`even14/28` against `comb`, two programs) | +0.05 | -0.16 |
| repeated words, even pick (42 rows against one row a word) | -0.20 | -0.20 |
| the drum's uneven pick instead of an even one, one row a word | -0.09 | -0.15 |
| the same with 42 rows | -0.04 | -0.02 |
| 6 discs, `after`, against no look-up (42 rows, even start) | -0.06 | -0.02 |
| 6 discs, `own`, against no look-up (42 rows, even start) | -0.05 | +0.03 |
| a disc for every word, `copy`, against no look-up | -0.02 | -0.09 |
| 4 / 6 discs `after`, drawn start | 0.00 | +0.04 (long runs -0.07) |

So: **rows are worth it, repeats most of all.** The order of the rows can replace part of the repeats. **Looking back hardly helps on real rhymes in this machine**, although the same memory gives the teacher 0.1 (14 words) to 0.2 bits (28 words) on dev.

**Where the bits go** (28 words, 42 rows, 6 discs, on the teacher's odds, one run of 40 s, `gap.mjs`): teacher 2.54; this drum if its units could do anything 2.77; the machine 2.97. Half of the loss is 42 rows and one order for all situations, half is 20 units and their ANDs. Five times the search time wins 0.02 to 0.03 of it. So the gap is mostly structure, not search.

**What would beat bigram counts clearly:** more rows than the bed allows, or the memory itself as a second chance: counts mixed with "what came after this word last time" reach 2.37 and 2.89. For the machine this means: *sometimes write the word that is on the disc*, decided by the chance wheel, without asking the hidden units. Not trained; worked out on paper above.

## Rows, hidden units, discs (real test, drawn start)

| 14 words | | 28 words | |
|---|---|---|---|
| 14 / 18 / 27 / 35 rows (10 hidden, 4 discs) | 2.96 / 2.91 / 2.81 / 2.81 | 28 / 35 rows (20 hidden, 6 discs) | 3.52 / 3.56 |
| 6 / 10 / 14 hidden (27 rows, 4 discs) | 2.81 / 2.81 / 2.83 | 10 / 14 / 20 hidden (35 rows, 6 discs) | 3.54 / 3.50 / 3.56 |
| 0 / 2 / 4 / 6 discs (27 rows, 10 hidden) | 2.81 / 2.81 / 2.81 / 2.78 | 0 / 2 / 4 / 6 discs (35 rows, 20 hidden) | 3.52 / 3.51 / 3.51 / 3.56 |
| chance wheel 11 / 28 places | 2.81 / 2.67 | chance wheel 11 / 18 / 36 places | 3.56 / 3.38 / 3.33 |

Two to four runs a cell. **With a chance wheel of 11 nothing else matters much:** 6 hidden units are as good as 10 at 14 words, 10 as good as 20 at 28, and the discs bring nothing. With an even start and 42 rows at 28 words, 10 / 14 / 20 hidden give 3.37 / 3.27 / 3.28, and 3 / 6 discs 3.34 / 3.28.

## All runs

Name: `drumR` or `mR` (drawn start) with R rows, `kK` discs, `hH` hidden units, `sS` places of the chance wheel, `all`: as many as the drum; then the look-up. `comb`: the older program and code bits. `code`: this program with code bits. `even`: even pick. `wheel`: trained for 12 even starting places. Without `h`: 10 hidden at 14 words, 20 at 28 and 60, 16 for the bridge.

### 14 words
| group | runs | real dev | real test, mean (best to worst run) | same drum, start of the drawn machine | written test | pegs | rows read a word |
|---|---|---|---|---|---|---|---|
| `code42-after` | 4 | 2.34 | 2.64 (2.57 to 2.75) | 2.77 | 3.27 | 363 | 6.7 |
| `comb-after` | 4 | 2.53 | 2.78 (2.74 to 2.84) | 2.78 | 3.29 | 255 | 14.0 |
| `comb-none` | 4 | 2.57 | 2.80 (2.76 to 2.86) | 2.80 | 3.24 | 244 | 14.0 |
| `drum14-after` | 4 | 2.45 | 2.74 (2.73 to 2.76) | 2.82 | 3.20 | 213 | 3.2 |
| `drum14-none` | 4 | 2.53 | 2.81 (2.75 to 2.91) | 2.96 | 3.23 | 179 | 3.0 |
| `drum21-after` | 4 | 2.42 | 2.67 (2.62 to 2.73) | 2.80 | 3.19 | 233 | 4.2 |
| `drum21-none` | 4 | 2.49 | 2.71 (2.64 to 2.77) | 2.79 | 3.20 | 206 | 3.9 |
| `drum28-after` | 4 | 2.35 | 2.66 (2.61 to 2.69) | 2.78 | 3.12 | 262 | 5.0 |
| `drum28-none` | 4 | 2.41 | 2.65 (2.60 to 2.71) | 2.80 | 3.19 | 224 | 4.7 |
| `drum42-after` | 4 | 2.34 | 2.59 (2.53 to 2.63) | 2.74 | 3.17 | 331 | 6.8 |
| `drum42-copy` | 4 | 2.31 | 2.63 (2.59 to 2.70) | 2.83 | 3.48 | 328 | 7.1 |
| `drum42-none` | 4 | 2.39 | 2.65 (2.59 to 2.71) | 2.82 | 3.17 | 297 | 6.1 |
| `drum42-own` | 4 | 2.38 | 2.60 (2.54 to 2.64) | 2.76 | 3.14 | 329 | 7.2 |
| `even14-after` | 4 | 2.55 | 2.83 (2.78 to 2.89) | 2.83 | 3.12 | 207 | 14.0 |
| `even42-after` | 4 | 2.40 | 2.63 (2.60 to 2.65) | 2.63 | 3.13 | 336 | 42.0 |
| `h20x42-after` | 2 | 2.30 | 2.59 (2.56 to 2.62) | 2.71 | 3.05 | 688 | 6.8 |
| `longm27k4-after` | 3 | 2.43 | 2.83 (2.80 to 2.86) | 2.83 | 3.17 | 273 | 4.9 |
| `m14k4-after` | 2 | 2.54 | 2.96 (2.91 to 3.01) | 2.96 | 3.04 | 211 | 3.4 |
| `m18k4-after` | 2 | 2.51 | 2.91 (2.90 to 2.92) | 2.91 | 3.20 | 230 | 4.0 |
| `m27-none` | 4 | 2.52 | 2.81 (2.78 to 2.83) | 2.81 | 3.16 | 227 | 4.4 |
| `m27k2-after` | 2 | 2.52 | 2.81 (2.78 to 2.84) | 2.81 | 3.10 | 267 | 5.0 |
| `m27k4-after` | 4 | 2.48 | 2.81 (2.76 to 2.87) | 2.81 | 3.17 | 260 | 5.1 |
| `m27k4-own` | 4 | 2.48 | 2.83 (2.76 to 2.89) | 2.83 | 3.05 | 263 | 4.8 |
| `m27k4all-after` | 2 | 2.42 | 2.67 (2.57 to 2.76) | 2.67 | 3.12 | 265 | 5.0 |
| `m27k4h14-after` | 2 | 2.45 | 2.83 (2.82 to 2.84) | 2.83 | 3.08 | 380 | 4.9 |
| `m27k4h6-after` | 2 | 2.52 | 2.81 (2.80 to 2.83) | 2.81 | 3.16 | 154 | 4.0 |
| `m27k6-after` | 2 | 2.44 | 2.78 (2.73 to 2.83) | 2.78 | 3.33 | 271 | 5.1 |
| `m35k4-after` | 2 | 2.44 | 2.81 (2.79 to 2.83) | 2.81 | 3.21 | 313 | 5.5 |
| `wheel42-after` | 4 | 2.42 | 2.73 (2.68 to 2.78) | 2.77 | 3.05 | 324 | 7.0 |
| `longm27k4all-after` * | 3 | 2.40 | 2.67 (2.67 to 2.68) | 2.67 | 3.17 | 249 | 5.0 |

### 28 words
| group | runs | real dev | real test, mean (best to worst run) | same drum, start of the drawn machine | written test | pegs | rows read a word |
|---|---|---|---|---|---|---|---|
| `code42-after` | 4 | 3.23 | 3.35 (3.30 to 3.38) | 3.61 | 3.73 | 1294 | 4.6 |
| `comb-after` | 4 | 3.44 | 3.66 (3.62 to 3.70) | 3.66 | 3.85 | 1201 | 28.0 |
| `comb-none` | 4 | 3.51 | 3.67 (3.65 to 3.69) | 3.67 | 3.84 | 969 | 28.0 |
| `discs3x42-after` | 2 | 3.22 | 3.34 (3.30 to 3.37) | 3.52 | 3.65 | 1065 | 4.8 |
| `drum28-after` | 4 | 3.29 | 3.35 (3.31 to 3.39) | 3.56 | 3.81 | 952 | 3.9 |
| `drum28-none` | 4 | 3.31 | 3.41 (3.36 to 3.45) | 3.70 | 3.79 | 753 | 3.5 |
| `drum42-after` | 4 | 3.18 | 3.28 (3.23 to 3.33) | 3.55 | 3.67 | 1088 | 4.5 |
| `drum42-copy` | 4 | 3.06 | 3.21 (3.19 to 3.24) | 3.44 | 3.46 | 1055 | 5.5 |
| `drum42-none` | 4 | 3.20 | 3.30 (3.29 to 3.31) | 3.64 | 3.71 | 857 | 4.3 |
| `drum42-own` | 4 | 3.18 | 3.33 (3.31 to 3.37) | 3.59 | 3.69 | 1071 | 4.7 |
| `drum56-after` | 4 | 3.12 | 3.27 (3.22 to 3.31) | 3.49 | 3.66 | 1200 | 5.6 |
| `drum56-none` | 4 | 3.18 | 3.32 (3.32 to 3.34) | 3.56 | 3.73 | 975 | 5.7 |
| `even28-after` | 4 | 3.44 | 3.50 (3.47 to 3.52) | 3.50 | 3.74 | 950 | 28.0 |
| `even42-after` | 4 | 3.20 | 3.30 (3.25 to 3.33) | 3.30 | 3.69 | 1066 | 42.0 |
| `h10x42-after` | 2 | 3.28 | 3.37 (3.34 to 3.40) | 3.54 | 3.76 | 474 | 4.3 |
| `h14x42-after` | 2 | 3.15 | 3.27 (3.23 to 3.30) | 3.48 | 3.69 | 746 | 4.6 |
| `long42-after` | 2 | 3.16 | 3.26 (3.25 to 3.28) | 3.49 | 3.67 | 1088 | 4.8 |
| `longm35k6-after` | 3 | 3.37 | 3.45 (3.41 to 3.51) | 3.45 | 3.69 | 985 | 4.4 |
| `m28k6-after` | 2 | 3.40 | 3.52 (3.43 to 3.60) | 3.52 | 3.78 | 901 | 4.1 |
| `m35-none` | 4 | 3.41 | 3.52 (3.44 to 3.57) | 3.52 | 3.79 | 784 | 4.0 |
| `m35k2-after` | 2 | 3.46 | 3.51 (3.50 to 3.52) | 3.51 | 3.82 | 990 | 4.2 |
| `m35k4-after` | 2 | 3.41 | 3.51 (3.49 to 3.54) | 3.51 | 3.78 | 1026 | 4.2 |
| `m35k6-after` | 4 | 3.37 | 3.56 (3.47 to 3.61) | 3.56 | 3.73 | 979 | 4.3 |
| `m35k6-own` | 4 | 3.41 | 3.51 (3.43 to 3.61) | 3.51 | 3.76 | 957 | 4.1 |
| `m35k6all-after` | 2 | 3.20 | 3.33 (3.29 to 3.36) | 3.33 | 3.69 | 981 | 4.2 |
| `m35k6h10-after` | 2 | 3.42 | 3.54 (3.51 to 3.56) | 3.54 | 3.76 | 425 | 3.9 |
| `m35k6h14-after` | 2 | 3.41 | 3.50 (3.46 to 3.53) | 3.50 | 3.76 | 670 | 4.5 |
| `m35k6s18-after` | 2 | 3.27 | 3.38 (3.35 to 3.42) | 3.38 | 3.76 | 980 | 4.3 |
| `wheel42-after` | 4 | 3.29 | 3.38 (3.30 to 3.42) | 3.52 | 3.60 | 1061 | 5.0 |
| `longm35k6all-after` * | 3 | 3.20 | 3.32 (3.29 to 3.36) | 3.32 | 3.69 | 977 | 4.2 |

### 60 words
Bigram counts 4.03, published combs with 40 hidden 4.54 without and 4.15 with looking back. One row a word and 20 hidden are too few.

| group | runs | real dev | real test, mean (best to worst run) | same drum, start of the drawn machine | written test | pegs | rows read a word |
|---|---|---|---|---|---|---|---|
| `drum60-after` | 2 | 4.37 | 4.36 (4.33 to 4.38) | 4.84 | 4.48 | 1910 | 3.7 |
| `drum60-none` | 2 | 4.39 | 4.37 (4.36 to 4.38) | 4.87 | 4.49 | 1346 | 3.7 |

### London Bridge, 24 words
All real verses were in training, so this is memory. Bigram counts 0.61, published `bridge24` 0.21.

| group | runs | real dev | real test, mean (best to worst run) | same drum, start of the drawn machine | written test | pegs | rows read a word |
|---|---|---|---|---|---|---|---|
| `drum24-after` | 2 | 0.22 | 0.22 (0.21 to 0.22) | 0.25 | 0.90 | 561 | 12.2 |
| `drum36-after` | 2 | 0.23 | 0.23 (0.23 to 0.23) | 0.28 | 0.76 | 661 | 17.9 |
| `drum42-after` | 2 | 0.22 | 0.22 (0.22 to 0.23) | 0.25 | 0.83 | 687 | 20.6 |
| `drum42-none` | 2 | 0.50 | 0.50 (0.50 to 0.50) | 0.57 | 0.98 | 576 | 18.3 |
| `drum42-own` | 2 | 0.34 | 0.34 (0.34 to 0.34) | 0.37 | 1.06 | 696 | 19.7 |
| `m24-none` | 1 | 0.51 | 0.51 (0.51 to 0.51) | 0.51 | 1.11 | 447 | 11.3 |
| `m24k3-after` | 1 | 0.22 | 0.22 (0.22 to 0.22) | 0.22 | 0.91 | 559 | 13.2 |
| `m24k6-after` | 2 | 0.21 | 0.21 (0.20 to 0.22) | 0.21 | 0.96 | 560 | 12.9 |
| `m24k6h10-after` | 1 | 0.22 | 0.22 (0.22 to 0.22) | 0.22 | 0.79 | 357 | 12.9 |
| `m35k6-after` | 2 | 0.21 | 0.21 (0.21 to 0.21) | 0.21 | 0.79 | 647 | 17.9 |

`drum-bridge24.json`, 20,000 texts: 97.5 % are whole verses of the training texts, 15.3 % of all are the real ones, the others have other materials. The published `bridge24` writes 55.9 % real and 18.0 % other whole verses. The price is variety: **28 different texts** instead of 992, and never a pair of materials it had not seen.

## The tales

Judged as in `tools/check-attend.mjs`, 20,000 texts (`tales.mjs`).

| | trained on | good | false recall | form broken | different |
|---|---|---|---|---|---|
| `attention.json`, worked by hand | all tales | 95.8 % | 0.9 % | 3.3 % | 14,889 |
| 42 rows, 20 hidden, no look-up (2 runs) | all | 3.9, 4.0 % | 74 % | 22 % | 16,000 |
| 42 rows, 6 discs `after` (2 runs) | all | 22.4, 28.8 % | 42 to 46 % | 29 to 32 % | 15,000 |
| 42 rows, 6 discs `own` (2 runs) | all | 17.9, 20.2 % | 61 to 72 % | 10 to 19 % | 16,000 |
| 42 rows, 2 discs `own` | tales that recall only the newest pair | 79.2 % | 0.0 % | 20.8 % | 8,203 |
| **28 rows, 10 hidden, 2 discs `own`** = `drum-tales.json` | of those, the ones that end with a question | **100.0 %** | 0.0 % | 0.0 % | 7,555 |

Why the fall: in the tales a refrain may name *any* earlier pair. The hand-worked machine draws one by chance. A disc holds the newest only, so a drum trained on all tales learns to guess. The first cut removes that. The second is needed because a verb can ask only one disc, and so cannot tell "a verse was just told" from "a refrain was just told"; it put full stops after bare statements.

`drum-tales.json` is therefore a smaller language: 590 of 1,500 training tales, 10.5 words a poem instead of 16.3, and it always recalls the newest pair. Without discs the same training gives 13 % good, so the look-up does the work. 8 hidden units give 93 and 96 % (newer settings do better, see above). These tales were trained with `--leak 2`: a price on chance given to impossible words. Without it, one run on the newest-pair tales had 75.6 instead of 79.2 %.

## Cost for the person at the crank

By the numbers of `DrumMachine`; three rows of the first layer are in the fixed part of the cycle.

| file | rows / hidden / discs | pegs, word drum + first drums | rows read a word, mean / most | turns a word: search stops the crank / whole cycle |
|---|---|---|---|---|
| `drum14-rhymes` | 27 / 10 / 4 | 112 + 153 | 4.7 / 28 | 7.7 / 14 |
| `drum14-even` | 27 / 10 / 4 | 99 + 149 | 5.4 / 28 | 7.8 / 14 |
| `drum28-rhymes` | 35 / 20 / 6 | 264 + 709 | 4.1 / 36 | 7.6 / 16 |
| `drum28-even` | 35 / 20 / 6 | 235 + 715 | 4.7 / 36 | 7.7 / 16 |
| `drum-tales` | 28 / 10 / 2 | 134 + 294 | 9.6 / 30 | 8.8 / 14 |
| `drum-bridge24` | 24 / 16 / 3 | 167 + 392 | 13.2 / 26 | 9.7 / 13 |

## Texts, the first five, not selected

`samples.txt` has them for the best run on dev of every group, and for the tales runs. For the files:

```
drum14        and the sea / and the day .
              my love to me .
              i love to me / o i love my love / o the sea my love my love to me / my love and the day / and the day / to [32 words]
              and i / and i love to the sea to the sea come to the sea .
              o come to the sea / my love my love o / and away / to the sea / and i love / o i day / my love / i day [32 words]
drum28        and my love to my love away to the old tree / i love and o / the king will come to the old / come and i was / i will [32 words]
              my lady and come night / i will the king will / my love my love / my love / to the old and he was away was for i love the [32 words]
              come to the little king / for i was for me my day / i will the sea o my love / i will away to the king my love / come [32 words]
              the king was all / i will / the sea / the night is the day / the little a / my love love / for i for to the king is [32 words]
              i / my love .
drum14-even   o my love / come to me .
              o the sea .
              to me / my love and my love and i / to come and to the sea / and me / the my love to my love to me / and i [32 words]
              and the sea .
              and to me / the day o / o the day / o the sea .
drum28-even   o the love and the night / he was to a .
              o i will to come and my sea / and my love a little love i will the sea / i will all the sea / come for the king / o [32 words]
              o to the king / and he was / my love was .
              my love i will away to me / and to me / and i will he little love / o to my sea / i will sing away to the little night [32 words]
              my little sea and i will he little sea .
drum-tales    pale crow drifts while small wolf waits while lost fox falls who falls fox .
              small fox sings but lost fox burns who burns fox .
              quiet crow drifts who drifts crow .
              gray frog sings who sings frog .
              quiet fox calls who calls fox .
drum-bridge24 build it up with clay and gold dance over my lady lee build it up with clay and gold with a gay lady .
              build it up with wood and iron dance over my lady lee build it up with wood and iron with a gay lady .
              build it up with wood and silver dance over my lady lee build it up with wood and silver with a gay lady .
              build it up with silver and iron dance over my lady lee build it up with silver and iron with a gay lady .
              build it up with iron and wood dance over my lady lee build it up with iron and wood with a gay lady .
```

`drum14` has no end after 32 words in 26 % of its texts, `drum28` in 46 %; the `-even` files in 18 and 25 %.

## Tried and dropped

- **A start with "write the word found again" built in** (`--copier 1`): no clear gain at 14 and 28 words, one seed.
- **Hotter, colder and slower cooling**: the default was as good as any of six, two seeds each.
- **A first search for the discs** that took the word before for news. It chose discs that told the machine what it saw anyway.

## Limits

- 552 and 975 places judge the real rhymes. The 95 % interval of one run against bigram counts is about 0.1 bits either way (drawn again by whole passages), as large as the lead. The runs chosen on dev, 42 rows and 6 discs, are 0.12 (0.03 to 0.21) and 0.11 (0.02 to 0.20) better, but they are one group of many on this board.
- 42 rows do not fit the bed; they show what the form can do.
- The tales and bridge groups have one or two runs each.
- The chance wheel is taken as fair. Nobody knows how evenly it falls.
- Runs stop by the clock, so a repeat gives slightly different drums.

## Again

```
python3 train.py 14 out-1.json --look after --discs 4 --rows 27 --hidden 10 --starts 11 --places 28 --seconds 240 --seed 12      # drum14
python3 train.py 28 out-1.json --look after --discs 6 --rows 35 --hidden 20 --starts 11 --places 36 --seconds 480 --seed 12      # drum28
#   -even: --starts 28, seed 21 / --starts 36, seed 23
python3 train.py who out-1.json --look own --discs 2 --rows 28 --hidden 10 --starts 11 --places 30 --seconds 60 --seed 1 --decay 1e-5 --cut .02 --leak 2      # drum-tales
python3 train.py bridge24 out-1.json --look after --discs 3 --rows 24 --hidden 16 --starts 11 --places 26 --seconds 60 --seed 1      # drum-bridge24
python3 train.py 28 out-1.json --look after --rows 42 --hidden 20 --seconds 120 --seed 1                                         # a drum42 run
python3 train.py plain out-1.json --who .5 --look DISCS.json --rows 27 --hidden 7 --starts 28 --places 28 --fixed 1 --seconds 45 --decay 1e-5 --cut .02 --leak 8 --heat 3 --seed 9      # drum-tales-small; without --who .5, seed 3: drum-tales-short. DISCS.json: any model file with the wanted look, for instance drum-tales-small.json itself
python3 train.py free out-1.json --look DISCS.json --rows 27 --hidden 8 --starts 28 --places 28 --fixed 1 --seconds 150 --decay 1e-5 --cut .02 --leak 8 --heat 3 --seed 2      # drum-tales-refrain, discs from drum-tales-refrain.json
python3 train.py 28 out-1.json --look own --discs 1 --rows 27 --hidden 7 --starts 28 --places 28 --fixed 1 --seconds 120 --seed 3      # drum-rhymes-small
python3 export.py out-1.json ../../../src/models/drum14-rhymes.json 'note'
node score.mjs 14 ../../../src/models/drum14-rhymes.json [--side dev]
node tales.mjs ../../../src/models/drum-tales.json ../../../src/models/attention.json
node tales.mjs MODEL --starts 11 --from newest        # the same drum under another start; score.mjs too
# with a full stop on a row: from nothing, many seeds; then on from the best. WARM.json: a run of train.py or a model file
O="--rows 27 --places 28 --starts 28 --fixed 1 --norow .005 --decay 1e-5 --cut .02"
python3 train.py plain a.json $O --who .5 --without still,the --hidden 7 --seconds 45 --leak 8 --heat 3 --look ../../../src/models/drum-tales-small.json --seed 18
python3 train.py plain b.json $O --who .7 --without still,the --hidden 7 --seconds 60 --leak 8 --heat 2 --spin 2.1 --warm a.json --look ../../../src/models/drum-tales-small.json      # then twice more from its own result with --twice who, last with --who .8: drum-tales-small-stop
python3 train.py free c.json $O --without but --hidden 8 --seconds 100 --leak 8 --heat 3 --look ../../../src/models/drum-tales-refrain.json --seed 1      # then --warm with --leak 25 --heat 3 (90 s), then --leak 40 --heat 2 --spin 2.1: drum-tales-refrain-stop
# smaller drums. X: the words without a row. Here 20 places; steps 2 and 3 go on from the result before. Runs stop by the clock, so take a few seeds
X=still,the,gray,small,frog,hare,fades,sleeps,drifts,but
O="--rows 19 --places 20 --starts 20 --fixed 1 --norow .005 --decay 1e-5 --cut .02 --leak 8 --hidden 6 --look ../../../src/models/drum-tales-small.json --without $X"
python3 train.py plain a.json $O --who .5 --heat 3 --seconds 25 --seed 1
python3 train.py plain b.json $O --who .7 --heat 2 --seconds 45 --seed 1 --spin 2.1 --twice who --warm a.json
python3 train.py plain c.json $O --who .5 --heat 2 --seconds 45 --seed 2 --spin 2.1 --twice who --warm b.json      # drum-tales-small-stop-20
#   16: --rows 15 --places 16 --starts 16, X=still,the,gray,small,pale,frog,hare,wolf,fades,sleeps,drifts,calls,while,but, --who .5, then .5, then .3
#   24: --rows 23 --places 24 --starts 24 --hidden 7, X=still,the,gray,frog,fades,but, seed 5 --who .5, then seed 5 .7, seed 2 .8, seed 3 .5
#   with refrains: free instead of plain, --look drum-tales-refrain.json, --who 1, then --leak 40 --spin 2.1 without --twice
node voice.mjs MODEL
node states.mjs MODEL        node spin.mjs MODEL
node direct.mjs 28 ../../../src/models/drum-rhymes-small.json
node check.mjs MODEL        node machine.mjs MODEL [../../../src/gen/drum2.js]
```
