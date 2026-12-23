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

**A word is a place of one axle.** The word drum, the memory discs and, through parallel cranks, the three first drums all turn with that axle. Nothing copies an angle from one part to another, so errors do not add up from word to word.

**A memory disc is a heart-shaped cam,** as in the reset of a stopwatch, clicking on a grooved sleeve of the axle. With the axle locked, a roller pressed on the heart turns the disc to this row: that is a write. With the axle free, the same roller turns disc and axle to the remembered row: that is a read.

**One word, one turn of the programme shaft, then the search:**

1. **Remember** the word just picked on the disc for the newest word.
2. **Look up.** Every word asks for one memory disc (or none). That disc is read, and a turret presses the drum for the looked-up word on the feelers. Each feeler is one hidden unit: it hangs on an edge, leans one way or the other, and a fixed blade in one of two slots holds it there. No springs.
3. **The word before** is read from its disc and its drum is pressed, then the **newest word** and its drum. Each drum presents one row of pegs: the hidden units that word blocks. A hidden unit lives unless one of the three rows blocks it.
4. **Store.** The newest word becomes the word before, and is stored on the memory disc it belongs to.
5. **Chance start.** An arm that fell on a wheel of 11 steps turns the axle by that many places.
6. **Search.** The crank turns the word drum. Every row is a word with its own pegs. At the first row where no peg meets a living feeler, a foot falls into a notch and stops the drum, and a clutch slips. That row's word shows in a window.

**As a language model:**

| part of a model | in the machine |
| --- | --- |
| embedding of a word, one table per position | a row of pegs on each of the three first drums |
| attention | memory discs: every word is stored on one disc and asks for one, both learned |
| hidden units | feelers |
| output layer | rows of the word drum |
| probabilities | a word may own several rows, and a row's chance is the gap before it |
| sampling | the chance wheel and the search |

What it is not: sums and weights with many levels. A hidden unit is an AND, and a word's chance comes from how many of its rows are allowed and where they stand.

## What is checked, and how

The small machine is drawn whole: 14 words on 27 rows, 10 hidden units, 4 memory discs. Detail and the runs that failed on the way are in [drum.md](drum.md).

**A review has found an error that none of these checks contains.** Parts sit on square axles in bores drawn 0.1 mm wide each side. On an 8 mm square that lets each part turn 1.4 degrees either way, and half a row is 6.4 degrees. Several parts that must agree in angle meet only through the axle. With this play added, the margins for moving a word fall below 1 (to 0.61 at worst), and in the reviewer's run 179 of 200 simulated machines write a wrong word at the assumed errors. **So the rows marked "moving a word" and "finding a word" below are too good, and the machine as drawn would not work.** The cure being drawn: tie such parts to each other at a large radius or make them one piece. The numbers here will be replaced when that is checked.

| | result | how |
| --- | --- | --- |
| it writes what the model writes | 0 words wrong in 4 runs of 5,000 words, against a second reading of the model that shares no code with the machine | simulated; the word tables are test tables, not trained |
| the parts do not run into each other | 264 solids moved through 5 whole words, 1,405 positions: nothing touches except what is meant to press or bend | solids |
| margins | lowest 1.50 on the worst-case sum, in the reading station and in moving words | computed from the error budget; sizes are worked out from that target |
| moving a word between discs and drums | 0 of 200 machines go wrong in 30 words at 1 and 1.5 times the assumed errors, 2 at 2 times | simulated, geometry only |
| **finding a word** | **0 of 200 at the assumed errors, 13 at 1.5 times, 160 at 2 times.** At 1.5 times every failure passes over an allowed word and ends the poem early; at 2 times about half stop at a forbidden word | simulated, geometry only |
| the feelers | 0 of 200 stations lose or gain a bit in 5,000 rows at 1 and 1.5 times; at 2 times 9 stick, none corrupts a bit | simulated |
| friction | no cam binds below 1.1; the sloped front of a peg binds at 0.72. A print may reach 0.6 | computed |
| force at the handle | 7 N at friction 0.3, 20 N at 0.6 | estimated from the weights of the solids |
| **gear teeth** | **30 N/mm² at friction 0.3, 80 at 0.6; PLA breaks near 50. As drawn it needs grease** | estimated, one tooth carrying all |
| the disc clicks | hold 1.9 to 3.2 times the drag of the free axle | estimated; the sprung arms are worked out as straight strips |
| printing | every part through the slicer without supports; it suggests supports on 3 plates for bridges of at most 2.5 mm | sliced |
| the pick | 35 rows for 28 words: 95.8 % good poems, all 972 poems of the older model reached | computed, 3 x 20,000 poems, on the older model |

## Size

| | 14 words, 27 rows, 10 hidden, 4 discs | 28 words, 35 rows, 20 hidden, 6 discs |
| --- | --- | --- |
| state | drawn as solids and checked | numbers only: its solids collide and 11 parts do not fit the bed |
| whole machine with handle | 364 x 422 x 402 mm | 433 x 471 x 462 mm |
| parts | 264, of which 51 tubes and washers and 30 rollers and caps | 296 |
| plates, plastic, time | 33 plates, 2.7 kg, 272 hours (sliced) | perhaps 5 kg (a guess) |
| crank turns for a word | 14 | 16 |

**This is about three times the first estimate** (130 x 260 x 290 mm, 80 parts, 8 plates, 6 turns). That sketch had no room for memory, code plates, cams or the chance drive. The machine is complete and holds its margins, but it is not yet easy to build. Making it so is the work now under way.

## Open

- **Turning play on the square axles,** see the note under "What is checked". It comes before everything else.
- **Finding a word is the weakest step after that,** by the simulation above. Reading the word rows at rest, as the first drums are read, is the first thing being tried. It should also make the word drum much smaller.
- **Too much to handle:** 264 parts, about 30 steps to put together (a guess), and the order of assembly is not checked, not even on the solids. What holds the tops of the frame sheets apart is unchecked too.
- **Grease** for teeth, hearts and rollers, unless the teeth are made stronger.
- **The disc clicks rest on an estimate.** If a disc clicks too early or too late, the memory fails. One disc, its sleeve and one lever are worth printing before anything else.
- **Nothing stops the crank at the end of a poem;** a needle shows it.
- **The chance wheel** follows the crank, so even cranking may show a pattern. A flick by hand is the safe way.
- **The model in this form is not trained yet.** Whether rows with graded chance beat bigram counts on real rhymes is not known.
- **The learned look-up of [attention.md](attention.md) does not fit.** It asks 18 different questions over up to three lines. Memory discs are a simpler look-up; what they cost in poems is not measured.
- **Shaking** while the feelers are loose, wear and dust are not modelled. An independent review of the whole design is under way.

## What to print first

1. The coupon ([coupon.md](coupon.md)): it turns the assumed printer errors into measured ones.
2. One memory disc, its sleeve and one lever: does the disc click round under the roller, and stay put when the axle turns.
3. One feeler, the blade, the edge and one segment of the word drum: does the blade slide in its slots, and does a sloped peg lift a tip.

## What becomes of the earlier machines

They stay in the app and in the files as studies. The grid with margin ([size.md](size.md)) is the fallback if the drum fails in print: 14 words fit on 295 x 303 mm, but that board has no crank, no picker and no memory.
