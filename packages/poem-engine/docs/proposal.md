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

**One word, one round of the crank programme:**

1. **Look up.** A small disc per key remembers the newest word stored under that key. The newest word asks for one disc.
2. **Reset** the feelers. Each feeler is one hidden unit. It hangs on an edge and leans one way or the other, and a fixed blade in one of two slots holds it there. No springs.
3. **Three rows.** Three drums stand at the newest word, the word before and the looked-up word. Each presents one row of pegs: the hidden units that word blocks. A hidden unit lives unless one of the three rows blocks it.
4. **Store** the newest word on its disc.
5. **Chance start.** A wheel of nine or more places, flicked by the crank, sets where the word drum starts.
6. **Sweep.** The word drum turns. Every row is a word with its own pegs. At the first row where no peg meets a living feeler, a foot falls into a notch and stops the drum. That row's word shows in a window, and the angle of the drum is the word that goes round again.

**As a language model:**

| part of a model | in the machine |
| --- | --- |
| embedding of a word, one table per position | a row of pegs on each of the three first drums |
| attention | key discs: every word stores under one key and asks for one, both learned |
| hidden units | feelers |
| output layer | rows of the word drum |
| probabilities | a word may own several rows, and a row's chance is the gap before it |
| sampling | the chance wheel and the sweep |

What it is not: sums and weights with many levels. A hidden unit is an AND, and a word's chance comes from how many of its rows are allowed and where they stand.

## What is checked, and how

| | result | how |
| --- | --- | --- |
| reading station holds its bits | lowest margin 1.50 on the worst-case sum | computed from the error budget |
| | 0 of 200 stations lose or gain a bit in 5,000 rows at 1 and 1.5 times the assumed errors; at 2 times 9 stick, none corrupts a bit | simulated |
| the stop | right for every start at the assumed errors; at 1.5 times, 16 of 400 miss an allowed word; at 2 times, 16 of 400 stop at a forbidden one | simulated |
| logic | the station computes the hidden units and offered words of every model tried | simulated |
| shapes | 33 parts, no overlap in 1,892 positions | solids |
| printing | 18 kinds of part sliced without supports, about 300 g and 31 h for the station | sliced |
| friction | the first part to bind is the sloped front of a peg, at 0.65. A print may reach 0.6 | computed; too close |
| the pick | 35 rows for 28 words: 95.8 % good poems, all 972 poems of the older model reached | computed, 3 x 20,000 poems |

## Size (estimates from the station as drawn)

| | 14 words, 10 hidden, 14 rows | 28 words, 20 hidden, 35 rows |
| --- | --- | --- |
| footprint | about 130 x 260 mm | about 180 x 260 mm |
| height | about 290 mm | about 410 mm |
| printed parts | about 80 | about 125 |
| plates | about 8 | about 14 |
| crank turns per word | about 6 | about 11 |

## Open

- **The rest of the machine is a sketch.** Moving a word from drum to drum, the cams of the crank programme, the turret, the key discs, the chance wheel and the base have no drawing and no margins yet. A word copied wrongly by one place is a wrong word for the rest of the poem, so this is the next risk.
- **The model in this form is not trained yet.** Whether rows with graded chance beat bigram counts on real rhymes is not known.
- **The learned look-up of [attention.md](attention.md) does not fit.** It asks 18 different questions over up to three lines. Key discs are a simpler look-up; what they cost in poems is not measured.
- **Friction at 0.65** needs a shallower peg front or another shape.
- **Shaking** while the feelers are loose, wear and dust are not modelled.

## What to print first

1. The coupon ([coupon.md](coupon.md)): it turns the assumed printer errors into measured ones.
2. One feeler, the blade, the edge and one segment of the word drum: does the blade slide in its slots, and does a sloped peg lift a tip.

## What becomes of the earlier machines

They stay in the app and in the files as studies. The grid with margin ([size.md](size.md)) is the fallback if the drum fails in print: 14 words fit on 295 x 303 mm.
