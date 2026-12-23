# The proposal: one machine

The goal: a physical model of a simple language model, as a hand-cranked machine that writes poems and is easy to print and to put together.

**Nothing here has been printed.** Every number is simulated, computed or estimated, and says which. The printer errors the margins rest on are assumed until the coupon ([coupon.md](coupon.md), 15 minutes, 2 g) has been printed and read.

## Why a new machine

An audit of the earlier machines found that none met the whole goal.

| | learned from text | looks back | one crank | margin for a real printer |
| --- | --- | --- | --- | --- |
| three combs, worked by hand ([attention.md](attention.md)) | yes | yes, learned | no | no: 14 of 19 interfaces fail in the worst case ([margins.md](margins.md)) |
| crank with two million poems ([crank.md](crank.md)) | no, grammar written by hand | two fixed memories | yes | no: fails at the play its own drawing allows |
| small crank that looks back ([crank-attention.md](crank-attention.md)) | yes, 14 pieces of text | yes | yes, no picker | thin |

Their print times were also wrong. They came from a volume formula. A slicer gives about 680 g and 46 hours for the hand-worked attention machine, where the old text said 860 g and 21 hours.

Four pieces of work led to the machine below.

1. **Earlier machines** ([precedent.md](precedent.md)). Those that worked let a light part decide and a separate drive do the work, and held their bits by shape, not by a bent spring.
2. **An error budget** ([margins.md](margins.md), [size.md](size.md)). A grid of crossing bars can be given a margin of 1.5, but for 28 words it is 563 x 533 mm with 178 moving parts. Most of that is springs, spines and guides.
3. **A picker** ([pick.md](pick.md)). A model learned from text offers several words, and something must pick one. Stopping a drum at the first allowed word after a chance start writes poems as good as an even draw, if the rows stand in a searched order and a few words have two rows (95.8 % good poems against 95.9 %).
4. **Real rhymes** (`tools/train/rhymes/README.md`). With an even pick, the comb models lose to plain bigram counts on real rhymes at every size. The pick has to be able to favour likely words.

## The machine

The weights are fixed pegs on drums. One row of feelers reads them a row at a time, like a musical box. It is described and checked in [drum.md](drum.md).

**A word is a place of one axle.** The word drum, the memory discs and the look-up drum all turn with that axle. Nothing copies an angle from one part to another, so errors do not add up from word to word.

**A memory disc is a heart-shaped cam,** as in the reset of a stopwatch, clicking on a grooved sleeve of the axle. With the axle locked, a roller pressed on the heart turns the disc to this row: that is a write. With the axle free, the same roller turns disc and axle to the remembered row: that is a read.

**One word, one turn of the programme shaft, then the search:**

1. **Remember** the word just picked on the disc for the newest word.
2. **Look up.** Every word asks for one memory disc (or none). That disc is read, and the look-up drum presents that word's row of pegs to the feelers. Each feeler is one hidden unit: it hangs on an edge, leans one way or the other, and a fixed blade in one of two slots holds it there. No springs.
3. **The word before** is read from its disc and presents its row, then the **newest word**. The look-up drum carries three sets of pegs side by side, one per role, and slides 7.2 mm along its axle to change set. A hidden unit lives unless one of the three rows blocks it.
4. **Store.** The newest word becomes the word before, and is stored on the memory disc it belongs to.
5. **Chance start.** The axle is turned by a number of places set by chance.
6. **Search, at rest.** The axle steps one row, a lock drops in, the feelers come down on that row of the word drum. At the first row where no peg meets a living feeler the carriage falls below a line and the search ends. That row's word shows in a window.

(In the first drawing the three first drums sat on a turret and the word drum turned steadily under a falling foot. Both were given up: see below.)

**As a language model:**

| part of a model | in the machine |
| --- | --- |
| embedding of a word, one table per position | a row of pegs on each of the three first drums |
| attention | memory discs: every word is stored on one disc and asks for one, both learned |
| hidden units | feelers |
| output layer | rows of the word drum |
| probabilities | a word may own several rows, and a row's chance is the share of starting places from which it is the first allowed row |
| sampling | the chance wheel and the search |

What it is not: sums and weights with many levels. A hidden unit is an AND, and a word's chance comes from how many of its rows are allowed and where they stand.

## Where it stands

**There is no complete machine yet that passes its checks.** There have been two drawings, both for 14 words on 27 rows with 10 hidden units and 4 memory discs. Detail, and the runs that failed on the way, are in [drum.md](drum.md); the review that sank the first drawing is [drum-review.md](drum-review.md).

**The first drawing was whole (264 parts) and fails.** Its own checks passed, but an independent review found that they left out the play of parts on their square axles: a hole 0.1 mm wide each side lets a part turn, and several parts that had to agree in angle met only through the axle. With that play in the sums the margins fall from 1.5 to between 0.5 and 0.96, and 191 of 200 simulated machines write a wrong word at the assumed errors. The review also found a part that could not be mounted, a bar driven at one end that bent ten times what the sum allowed, a read that fails above a friction of 0.5, parts free to slide along their axles, and a frame that could lean. Do not print it.

**The second drawing cures these, and is drawn for the part that keeps the words: 110 parts.** Word drum, memory discs, levers, cams, lock and frame. Parts that must keep their angle are one piece or are held by dogs far from the middle; every part is stopped along its axle; the frame is tied by rods with shoulders; the word is searched at rest.

| | result | how |
| --- | --- | --- |
| margins | all 1.5 or more with every play counted. Most are set by the program, which enlarges a part until 1.5 is reached, so they cannot fail. The lowest that could have failed is 1.51 | computed from the error budget |
| 200 machines, 30 words, search included | 0 wrong at 1 and 1.5 times the assumed errors, 15 at 2 times, none of them at a forbidden word | simulated, geometry only, every error thrown on its own |
| the same, a tip's errors thrown as one number | 0 at 1.5 times; at 2 times all 200 fail, 53 at a forbidden word | simulated: how errors are thrown decides the result at 2 times |
| it writes what the model writes | 0 words wrong in 3 runs of 5,000 words, against a second reading of the model | simulated; test tables, not a trained model |
| solids against the model | a bump, peg or hollow wherever the model wants one, 1,596 places; five altered copies are all noticed | solids |
| the parts do not run into each other | 110 solids through 5 words: no unwanted contact, **except that nothing drawn lifts the lock for each step of the search** | solids |
| assembly | every part comes off along its axle, one at a time; none can move more than 1.5 mm | solids |
| a memory disc holds against the drag of the axle | 3.3 times at a friction of 0.6, with the roller's push included | estimated; the sprung arm is worked out as a curved beam, and 20 % less force would make it 2.6 |
| force at a 120 mm handle | 6 to 10 N at friction 0.3, 22 to 34 N at 0.6 | estimated |
| gear teeth | 17 N/mm² at friction 0.6 (PLA breaks near 50) | computed for a wheel that is not drawn yet |
| crank turns for a word | 11 (5 to move words, 6 to search) | computed |
| printing | 38 plates, 3.4 kg, 166 hours; the slicer warns on 5 plates | sliced |

**Not drawn in the second drawing:** the carriage with its feelers on this axle, the look-up drum, the drive that lifts the lock during the search, the chance start, the crank, a catch that stops the crank at the end of a poem. A whole machine may come to 140 to 150 parts (a guess).

## Size

| | 14 words, 27 rows, 10 hidden, 4 discs | 28 words, 35 rows, 20 hidden, 6 discs |
| --- | --- | --- |
| first drawing, whole, fails | 364 x 422 x 402 mm, 264 parts, 14 turns for a word | 433 x 471 x 462 mm, numbers only |
| second drawing | 110 parts drawn, 11 turns for a word; size of the whole not known yet | margins only, 13 turns |

**Hidden units have become dear.** With three sets of pegs side by side, each feeler needs 21.6 mm of drum, not 5: the drum is 216 mm long for 10 hidden units and 444 mm for 20, which is two pieces. One drum with all rows mixed on its rim (84 rows) was worked out as well and does not reach a margin of 1.5.

## Open

- **Finish the second drawing** and check it whole, the lock drive first.
- **The memory rests on a click** whose force is an estimate. No memory that holds by shape and can be written from a turning axle was found. One disc, its sleeve, one lever and its roller are the print that would settle it.
- **Hard to turn** without grease: up to 34 N at the handle at a friction of 0.6.
- **Bed:** many parts are 253 to 256 mm long and leave no room for a brim.
- **The memory discs are a simpler look-up than the learned one of [attention.md](attention.md):** a disc knows only the newest word stored on it. See the next section for what that costs.
- **Shaking** while the feelers are loose, wear, warp and dust are not modelled.

## The model in this form

Trained and scored in `tools/train/drum/README.md`. Bits per word on real rhymes that were held out (lower is better), means of several runs:

| | 14 words | 28 words |
| --- | --- | --- |
| bigram counts | 2.65 | 3.34 |
| the earlier comb models, best | 2.86 | 3.61 |
| drum, 42 rows, chance start even over all places, 6 discs | **2.59** | **3.28** |
| drum within the first drawing's limits (27 rows, 10 hidden, 4 discs; 35, 20, 6), chance wheel of 11 steps | 2.81 | 3.56 |
| the same with a start that reaches every row | 2.67 | 3.33 |

- **The drum form draws level with bigram counts,** where the combs lost. The lead of 0.06 is as large as the spread between runs, so it is "level", not "better". What made the difference is that a word can own several rows.
- **The chance start matters:** a wheel of 11 steps costs 0.13 to 0.23 bits at 28 words.
- **Few hidden units are enough:** 6 do as well as 10 at 14 words, 10 as well as 20 at 28. So the machine needs at most 10 feelers.
- **On real rhymes the memory discs bring almost nothing,** and the poems are still loose words: "o my love / come to me ." at best.
- **On the made-up tales they are everything.** With 28 words, 28 rows, 10 hidden units and 2 discs, every one of 20,000 poems is well formed and recalls the right animal ("small fox sings but lost fox burns who burns fox ."); without discs 13 %. But this is a cut of the tales to those a disc can handle: 590 of 1,500, with half the variety of the comb model. Trained on all the tales, the best run writes 29 % good poems, where the learned look-up of the combs wrote 95.8 %.

### Smaller drums

A second round looked for the smallest drum that still writes good tales (20,000 poems each, simulated):

| file | hidden / discs / places | good poems | different | words a poem |
| --- | --- | --- | --- | --- |
| `drum-tales-small` | 7 / 1 / 28 | 98.3 % | 15,264 | 18.6 |
| `drum-tales-short` | 7 / 1 / 28 | 99.9 % | 12,422 | 13.2 |
| `drum-tales-refrain` | 8 / 2 / 28 | 96.1 % | 13,569 | 18.8 |
| `drum-tales` (the first one) | 10 / 2 / 30 | 100 % | 7,555 | 10.5 |
| the comb model with learned look-up | | 95.8 % | 14,889 | 16.3 |

- **Seven feelers and one disc are enough** for tales without refrains, and the variety of the comb model is back. With refrains ("still the fox sings") it takes 8 feelers and 2 discs.
- **Training is a lottery at this size:** 2 of 12 runs of the shipped setting passed 95 % (37 to 98.3 %). Six hidden units passed once in nine runs; five and four never.
- **Rhymes on the same drum lose to counts:** 3.50 against 3.34 bits (0.16 worse, 95 %: 0.07 to 0.25). Ten hidden units and two discs do not help. The level score above needed 42 rows.
- **The chance start should count from a fixed place** and reach all 28 places: 3.49 bits on rhymes, against 3.71 for 11 steps from the newest word's row. On the tales the four rules tried are within 0.2 % of each other.
- **Not built, from counts only:** letting chance write the word on the asked disc directly, before the search, would be worth about 0.2 bits on rhymes with two discs. That would put the small drum at 3.28, just past counts.

**The machine now being finished** is one frame for all of these: 28 places, room for 8 feelers and 2 memory discs, chance start from a fixed place. The tales with 7 feelers and 1 disc, the tales with refrains and the rhymes are each a set of drums for it.

## What to print first

1. The coupon ([coupon.md](coupon.md)): it turns the assumed printer errors into measured ones.
2. One memory disc, its sleeve and one lever: does the disc click round under the roller, and stay put when the axle turns.
3. One feeler, the blade, the edge and one segment of the word drum: does the blade slide in its slots, and does a sloped peg lift a tip.

## What becomes of the earlier machines

They stay in the app and in the files as studies. The grid with margin ([size.md](size.md)) is the fallback if the drum fails in print: 14 words fit on 295 x 303 mm, but that board has no crank, no picker and no memory.
