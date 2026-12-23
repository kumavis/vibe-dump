# A crank for the attention head

One turn of a crank writes one line of a poem: a place and a creature, or a question and its answer. The answer is looked up in what the poem has said before. **Nothing here has been printed.** The poems are computed, the motion and the tolerances are simulated, the shapes are checked as solids, forces, grams and hours are estimates.

```
in the reeds a newt
in the reeds a duck
who is low? a duck
by the pond a frog
who is low? a duck
in the reeds a frog
```

## The machine

Ten prints, nothing to buy, no clips, no screws, no glue. The board is two tiles with dovetails. It has 14 pieces of text: 4 places, 2 questions, 8 creatures. `src/gen/crank-attend.js` takes all sizes from the model, `src/models/crank-attention.json`.

| part | what it does |
| --- | --- |
| Comb S, four sleds | The memory. Every sled is a **key** and holds one creature, spelled by a fixed tooth and two sliding pegs that are printed in place |
| Comb T | 4 places, 2 questions, 2 bars that settle ties, 2 forks that write the pegs |
| Comb V | 3 bars that feel the pegs |
| Comb C | 8 creatures, and a finger that keeps the other openings back |
| Chance drum | 12 positions. Holes let bars of comb T through |
| 2 cam wheels, 1 crank wheel | One turn moves the four combs in order |

**The look-up.** Each opening has a learned pattern of walls, its question, that lets some sleds pass and stops others. A place fits one sled. A question fits two, because it asks for high or low and two places are high. A tie bar, set by the drum, picks one of the two. The chosen sled slides out and shows its pegs to comb V; comb V frees exactly one creature.

**Writing.** After a place the sled runs on, 13.4 mm, into the forks. The forks stand where the drum has put them and push the pegs to the new creature. After a question a wall stops the sled at 5 mm, where a strip on the board still holds the pegs. They are read and stay as they are.

**What may follow what.** The last creature stays out until the next opening is chosen and blocks the openings that do not go with it. So the poem stays high or low until a question changes it.

The turn, in degrees: comb V goes back 0–24, S 20–100, T 84–126; **pause, spin the drum** 126–142; T out 142–184, last creature home 180–208, S out 206–286, V 284–312, new creature out 312–342.

**What a person still does.** Turn the crank. Spin the drum once per line, in the pause: chance is not driven by the crank. Read the line and write it down if it is to be kept: the machine shows one line at a time. If you like, push the pegs before the first turn; they decide who is where when the poem begins.

## Is it attention?

It is a small and hard kind. Query, keys and values are there, the match is learned, and the value goes on to choose the word. What is missing compared with a real head: matches count as yes or no, the keys are four places and not vectors, and for each key only the newest line is kept. The last point is a choice, measured below. 16,000 lines agree with a separately written attention over the whole poem in which the newest line per key counts.

The weights were learned from 4,000 poems of a small grammar, without being told which place belongs to which sled or what a question means:

```
node tools/train/crank-attention/train.mjs src/models/crank-attention.json 4000 1
```

6 of 40 random starts reach the best score, the best is kept. With the look-up a creature gets a log-likelihood of −1.147 on 1,000 unseen poems, without it −1.311.

## How good are the poems?

| | hand-operated machine | this machine |
| --- | --- | --- |
| words / pieces of text | 28 | 14 |
| 20,000 poems written alone: keep the form and recall only true things | 95.8 % | 100 % |
| different poems among them | 14,882 | 20,000 |
| stuck | 0.0 % | cannot happen |

**These numbers do not mean that its poems are better.** Its language is far smaller: there are 24 different lines, there is no rhyme and no ending, and the rules it can break are few. It was trained on a grammar written for it, not on real poems. The poems are endless and differ mostly because they are long. 33 % of the lines are questions, and half of those turn the poem from high to low or back. 8.5 % of the lines repeat the line before.

## What a mechanism may do to the look-up

In the hand-operated machine a person lays the strips, moves the card and picks one of the places where it falls. A mechanism would like an easier rule. The weights stay the same, the rule changes, and the test is the one of `tools/check-attend.mjs`: 20,000 poems written alone, a poem is good if it keeps its form and recalls only true things (`node tools/attend-rules.mjs`).

| which match is taken | good | recalls something false | loses its form | different poems |
| --- | --- | --- | --- | --- |
| any, evenly (a person) | 95.8 % | 0.9 % | 3.2 % | 14,882 |
| the newest | 96.9 % | 0.0 % | 3.1 % | 15,095 |
| the oldest | 99.1 % | 0.0 % | 0.9 % | 15,637 |
| the first after a chance starting line | 97.1 % | 0.7 % | 2.2 % | 15,625 |
| any among the last 20 words | 95.8 % | 0.8 % | 3.4 % | 14,821 |
| last 16 | 96.0 % | 0.6 % | 3.3 % | 14,800 |
| last 12 | 96.0 % | 0.4 % | 3.5 % | 14,748 |
| last 10 | 89.5 % | 1.1 % | 9.3 % | 14,769 |
| last 8 | 95.7 % | 0.5 % | 3.7 % | 14,729 |
| last 6 | 73.0 % | 5.1 % | 21.8 % | 15,052 |
| last 4 | 95.5 % | 3.5 % | 1.0 % | 14,037 |

So a mechanism may keep only the newest word for every key, and a memory of four places is enough. A window that ends in the middle of a phrase (10, 6) is worse than a shorter one.

## Routes compared

Scores from 1 to 5 are my judgement, except for the chosen one, which was built as solids and simulated.

| route | printing | reliability | assembly | done by the crank | why not |
| --- | --- | --- | --- | --- | --- |
| Crank moves the card along the strips, a person lays strips and picks | 5 | 4 | 4 | 2 | the look-up is still done by hand |
| Crank does the look-up, a person lays the tile of the found word | 4 | 4 | 3 | 3 | one loose tile per word |
| Every earlier word kept in latched bars | 1 | 2 | 1 | 5 | hundreds of bars |
| Wheel with peg bits and a head that hops from line to line | 3 | 2 | 2 | 5 | pegs all around a wheel, a head that must find its place 24 times |
| Word pieces that fall back into a magazine by their keys | 2 | 2 | 2 | 5 | falling pieces are hard to simulate and to trust |
| Records in order of time, the oldest is overwritten | 2 | 3 | 2 | 5 | needs a chain that passes on whose turn it is |
| **One sled per key, only the newest line kept** | 3 | 4 | 4 | 4 | chosen. The drum is spun by hand |

## What it expects of the word

**No picker.** This machine assumes weights and a drum that leave exactly one opening and one creature free. The drum has 12 positions, worked out by the trainer, and the check goes through all of them. It cannot choose one of several offered words.

**From the word to its code.** The creature is not picked and then encoded. It is the other way round: drum and forks set two code bits, the pegs take them, and comb V turns the code into one creature. So a picker that delivers one of V words as one bar at full stroke does not fit as it is. It would have to push the two forks (and comb C would become the picker's own bars): each word bar with one slope for every 1 in its code. The forks stand at 1.1 mm for a 0 and at 5.8 mm for a 1. That link is not designed. The other way in is free: an opening is already one bar of comb T at a stroke of 5.8 mm.

**What holds a state.**

| state | held by |
| --- | --- |
| the memory, all the time except while it is written | hard: a strip on the board beside each peg |
| the drum | hard: a wedge on comb T |
| the openings not chosen, while the look-up runs | hard: the latch on comb C |
| home of every comb | hard: its spine, moved both ways by the cam |
| the last creature, from one line to the next | hard against letting go (walls of comb V), but the bars that are held back pull on their springs |
| a chosen bar, out | a spring pushes it against a stop |

## Margin

All sizes are named numbers in `AT`. Two matter for a printer:

- `fit`, the air on each side of a moving bar: 0.20 mm. It stays the same in real mm at every scale.
- `scale`: the whole machine 1.2 times as large as first drawn. Size costs plastic and time and buys tolerance. Comb T now fills the bed (249 mm); to grow further it has to be printed in two pieces.

### On paper

`node tools/check-crank-attend.mjs margins`. Every surface 0.2 mm off, every part 0.3 mm off sideways and tilted 0.5°. `worst`: what is left if all errors add up. `likely`: if they are independent. In mm.

| what must be true | room | worst | likely |
| --- | --- | --- | --- |
| a sled at home stands clear of the walls of comb T | 1.08 | 0.18 | 0.62 |
| a wall out of the way lets a sled tooth pass | 2.16 | 1.26 | 1.70 |
| a wall in the way covers the sled tooth | 2.40 | 1.50 | 1.94 |
| a peg runs past the feelers of comb V | 1.92 | 0.54 | 1.26 |
| a feeler at rest stands clear of the pegs on its other side | 1.80 | 0.42 | 1.14 |
| a creature at home stands clear of combs T and V | 0.96 | 0.06 | 0.50 |
| **a peg at 0 is read as 0** | 1.56 | **−0.32** | 0.80 |
| **a peg at 1 is read as 1** | 1.80 | **−0.08** | 1.04 |
| the last creature stops an opening in reach of the latch | 0.96 | 0.06 | 0.50 |
| the chosen opening stands beyond the latch | 1.08 | 0.18 | 0.62 |
| a nose meets its hole, along the drum | 1.32 | 0.25 | 0.83 |
| a nose meets its hole, around the drum | 0.84 | 0.07 | 0.46 |
| the slot of a peg gives way to the fork (soft) | 0.72 | −0.18 | 0.26 |
| a peg finds the right side of its strip (soft) | 0.48 | −0.22 | 0.07 |

Reading a peg is the weakest link: head, feeler, tooth and wall follow each other, and four surfaces and three parts add up. Soft: an error pushes the peg aside and costs force before it costs a word.

**Friction is not covered up to 0.6.** A pushed part locks when the slope is too steep: the cam track of comb S (50°) at 0.36, the fork (46°) at 0.40, the tracks of T, V and C at 0.48, 0.53 and 0.57. This is a simple formula, not a test. Larger cam wheels and longer forks would cure it.

### In the simulation

The same errors, all at once: every part up to 0.3 mm off sideways, every surface 0.2 mm too far out, springs 0.2 mm short, drum 0.2 mm off. 20 lines each.

| | go wrong |
| --- | --- |
| these errors | 0 of 40, and **1 of 200** others that were not used while designing |
| 1.15 times as large | 4 of 40, 6 of 100 others |
| 1.3 times | 20 of 40 |
| 1.5 times | 37 of 40 |
| these errors, machine at scale 1.1 / 1.0 | 0 of 40 / 10 of 40 |

So the machine meets the error model and has little to spare beyond it. Surfaces that come out too thin, tilt and friction are not in this simulation.

One error at a time (teeth 0.1 mm too fat, springs 0.1 mm short, 40 machines, 20 lines):

| | go wrong |
| --- | --- |
| play 0.20 and 0.30 mm to each side | 0 |
| 0.40 / 0.50 / 0.60 mm | 15 / 32 / 39 |
| `fit` 0.15 to 0.30, with bars exactly that loose | 0 |
| `fit` 0.35 / 0.40 | 4 / 18 |
| teeth up to 0.6 mm too fat, play 0.2 | 0 |
| bars up to 0.6 mm short | 0 |
| drive up to 2.5 times as loose as planned | 0 |
| drum 0.45 and 0.60 mm off | 0 |
| drum 0.75 mm off | 40 |

`fit` can be set from **0.15 to 0.30**. Below 0.15 some solids overlap.

The small crank of [crank.md](crank.md) goes wrong in 30 of 40 at 0.25 mm of play with teeth 0.1 mm too fat, the large one in 18 of 24 at 0.22. (Those runs had 10 and 30 words; these have 20 lines.)

As first drawn, this machine failed in 20 of 20 under the interim errors. Most of it was one gap: `open`, the 0.5 mm that a held creature moves before it meets its wall. At 0.8 mm and 1.2 times the size nearly all failures were gone; the rest had the causes listed under faults.

What the margin cost: 14 pieces of text instead of 28, one line kept per key, a pitch of 10.8 and 15 mm instead of 7.3, strokes of 5 and 5.8 mm instead of 2.8, teeth of 1.9 mm instead of 1.3.

**Gauge.** `gaugeParts` makes a plate of 96 × 44 mm and a bar, about 22 g. It has six slots and six captive feet, marked 15 to 40 (hundredths of a millimetre). Print it with the settings meant for the machine. Take the smallest number at which the bar drops through under its own weight and the foot can be pushed over with a fingertip, and set `fit` to it. The rule itself is a guess until someone has tried it.

## Forces

Beam formula for the zigzag springs, PLA with 3.3 GPa, stretches from the simulation, friction as a factor 1.6 (a guess).

| | S | T | V | C |
| --- | --- | --- | --- | --- |
| one bar, at most | 1.3 N | 0.9 N | 0.8 N | 0.9 N |
| whole comb, at most | 4.9 N | 8.3 N | 2.5 N | 6.5 N |
| strain in the leaf | 0.9 % | 1.0 % | 0.9 % | 1.1 % |

The crank needs about 0.2 Nm, 4 to 5 N at the handle.

**There is no crank angle at which all springs rest**: at every angle some leaf is bent by about 1 %. PLA creeps under such a load, so a machine that stands for weeks may lose the pull of some bars. How much is not known. The bits do not depend on it, but the moves do. Longer springs or a parking position would be the cure; neither is designed.

## Printing and assembly

| part | size in mm | g | h |
| --- | --- | --- | --- |
| Board, left tile | 215 × 242 × 37 | 188 | 4.7 |
| Board, right tile | 88 × 242 × 37 | 67 | 1.7 |
| Comb S | 125 × 191 × 22 | 75 | 1.9 |
| Comb T | 249 × 149 × 26 | 108 | 2.7 |
| Comb V | 170 × 31 × 16 | 16 | 0.4 |
| Comb C | 144 × 179 × 10 | 78 | 1.9 |
| 2 cam wheels, each | 117 × 117 × 7 | 39 | 1.0 |
| Crank wheel | 117 × 117 × 43 | 40 | 1.0 |
| Chance drum | 34 × 34 × 170 | 53 | 1.3 |

About 700 g and 17 hours on five plates of 256 mm. Grams and hours are the rough estimate used everywhere in this app, not a slicer.

No supports are planned. The longest ceilings are 28 mm (reading bars) and 8 mm (creatures). The drum stands upright, 170 mm tall on 34 mm: use a brim.

1. Lower the right board tile into the dovetails of the left one, on a flat table.
2. Lower comb S, then T, V and C, each straight down.
3. Side cam wheel: turn it until its two unequal slots pass the ears of its axle, press it down, turn it on until its dot looks at the axle of the crank wheel.
4. Top cam wheel the same way, then the crank wheel, all with dot to dot. The ears hold them from now on.
5. Turn the crank to the pause and lay the drum into its cradle.

The first turn needs no preparation: from an empty machine, 60 of 60 simulated first turns gave one opening and one creature.

## The checks

`node tools/check-crank-attend.mjs logic | margins | motion | shapes`, side by side if you like, each about a minute or two at its standard length.

- **logic**: all 24,576 combinations of memory, last creature and drum position leave exactly one opening, one sled and one creature; 20,000 poems; comparison with full attention.
- **motion**: table above.
- **shapes**: three seeds with 3 lines each in steps of 10°, and `fit` at 0.15 and 0.30: no two parts overlap in 342 positions, all 270 bars pushed against their walls are held or free as the rule says, every print is one clean piece (comb S with its 8 pegs), it fits the bed, goes together from straight above, and no wheel can be lifted off except at its own angle. Every spine is moved both ways by its wheel.

### Faults the checks found

| found by | fault | now |
| --- | --- | --- |
| paper | Noses had 0.5 mm of room at the holes of the drum, along it, and needed 1.0. The simulation does not look there | holes wider |
| motion | The slot of a peg ended 0.35 mm past its places in the simulation and 0.25 mm in the solids; both too little | one number, 0.6 |
| motion, 20 lines | The peg of a running sled hung on a feeler beside it, dropped into its fork late, and the old bits were read. The gap was 0.8 mm and on no list. Runs of 10 lines had not shown it | own number `clear`, 1.6 |
| solids | After that the feeler met the peg on its other side | pegs further apart |
| motion | Reading bars drifted to the middle and let go of the old creature | walls hold it until its time |
| motion | Once the old creature was home, openings it had held back slipped out | a finger on comb C holds them |
| motion | Sleds that were not chosen crept far enough to touch the reading bars | longer run, zones moved apart |
| solids | Cam wheels had no groove at all, because an inner and an outer curve were swapped | sorted by area |
| solids | Sleds ran into the strips that hold the pegs; comb T hit the board and the drum | cleared |
| solids | Wheels could be lifted off at 180° | two ears of different width |
| solids | The drum cradle, a 20-sided cut, had lost its clearance | cut larger |
| solids | The simulation left out one contact between fork and peg, so a peg stood 0.3 mm wrong for 2° | contact added |
| solids | Ceilings of 43 mm in the reading bars, later 57 mm | wider pitch, twice, a pillar between sleds. A first version put pillars where a sled tooth passes while the old creature holds the bars out. A check in steps of 30° passed it, steps of 10° did not |

One check of mine was wrong too: the first ceiling measure cut at a fixed height and reported 0 after the ceiling had moved. It now fails if it finds no ceiling. Another check called the board tiles wrong at a larger `fit`, because its limit did not grow with the gap.

## Open

- Nothing is printed. First to try: the gauge, then one sled with its pegs and one fork. The pegs are the smallest moving parts and the least certain.
- 30 mm as limit for ceilings (set after the first measurement), friction, the looseness of the cam drive (0.4 mm) and how far springs fall short are guesses.
- The solids are checked at their nominal size, in steps of 10°. Loose and fat parts are only in the motion simulation, which knows flat boxes and does not know tilting, bending or friction between bars. Tilting is in the paper margins only.
- The step at the seam of the board lies under springs, but the axles of the wheels stand on different tiles. If the joint opens, the gears move apart.
- Springs that never rest (see Forces) are the weakness I would look at first after the pegs. Wear is not covered either.
- Turning the side wheel into place before the other wheels are on (step 3) is not simulated.
- The drum could be moved on by the crank, but then chance would be gone: something has to be random, and here it is the hand.

## The full vocabulary

Not designed, only sized: 28 words with this layout need about 45 rows, word bars of 330 to 370 mm that have to be printed in pieces, more than twenty plates and in the order of 45 hours. This is a rough guess. The margin of this machine comes from its coarse pitch, and at that pitch the full one does not fit a table well. I would not build it before the small one works.
