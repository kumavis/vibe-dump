# The reading station of the drum machine

Question: can a feeler on a pegged drum hold its bit with a margin of 1.5, and what would the whole machine be?

**The station holds its bits on paper and in simulation. Nothing has been printed.** The lowest margin of all sums is 1.50. The price is size: a word drum of 28 words is about twice as thick as `size.md` guessed.

How sure each thing is:

| | |
| --- | --- |
| drawn as solids and checked | the reading station: two drums, four feelers, stop, gate, reset, index of the input drum |
| simulated from numbers, no solids | sloppy stations, starts anywhere, 28 rows and 35 rows |
| computed on paper | margins, friction, sizes of drums |
| **sketch only** | the rest of the machine: crank and cams, slipping coupling, three-row first layer, memory, chance wheel, base. Its part counts and outer sizes are estimates |

## How it works

- **A feeler is a flat cross.** It hangs on an edge and leans left or right. The lean is the bit.
- **A blade fixed in the frame stands in one of two slots of the feeler.** So the bit is held by shape whenever anything is read. No spring anywhere.
- **All feelers hang in one carriage,** hinged far behind. Its foot rides on the notched wheel of the word drum.
- **Writing a bit.** The carriage rises until the blade is out of the slots. A peg of the input drum pushes the feeler over. The carriage comes down, and the blade holds it.
- **The gate** is a block under the carriage. If the input does not block, the block stands beside its lug, the carriage never rises, and the row does nothing. The peg cannot move a locked feeler.
- **Reset** is a bar that pushes all feelers to the other side while the carriage is up.
- **Reading a word.** A peg under a feeler's tip holds the whole carriage up. If no peg of a row meets a tip, the foot falls into the notch, and the notch wall stops the drum. That word is allowed.
- **The index** of the input drum is a star with one slot per row. A disc locks it between rows.

**Pick rule: the first allowed row after a starting row set by chance.** The rows and their order belong to the model file. The generator reads `drumRows` (a list of word numbers, repeats allowed) and else takes the word list. No model has that field yet.

## Margins

Room divided by the plain worst sum of the errors in `budget.js`. The full table: `check-drum.mjs margins`; with `terms` every single error is shown. The lowest and the most important:

| place | room | worst | margin |
| --- | --- | --- | --- |
| blade slides in its slot | 0.30 | 0.20 | 1.50 |
| the next peg lifts a tip that hangs low | 1.80 | 1.20 | 1.50 |
| a pushed feeler goes past the middle | 3.36 | 2.24 | 1.50 |
| the lifter with the gate out does not touch | 1.32 | 0.88 | 1.50 |
| along the axle: a peg meets its feeler, misses the neighbour | 2.40 | 1.58 | 1.52 |
| along the row: peg under its tip, other bit and next row miss | 1.95 | 1.28 | 1.53 |
| a held foot stays above the stop | 2.10 | 1.35 | 1.56 |
| a free foot is caught by the stop | 0.50 | 0.30 | 1.67 |
| a tripped feeler left alone stays on its side | 1.80 | 0.65 | 2.77 |
| locked: the blade is deeper than the tip of the tooth | 7.88 | 0.55 | 14.3 |

28 rows and 20 feelers give the same margins, except that the lanes grow from 5.0 to 5.1 mm.

Many sit at 1.50 because the sizes are computed from that target. The errors themselves are assumed values, not measured on a printer.

**Three questions about the stop:**

- **Can it stop one row late?** It can miss an allowed row, but then it goes on to the next *allowed* one. The foot can only fall in a row whose pegs let it. A forbidden word needs a held foot to be caught: margin 1.56.
- **Start between two rows.** The foot then lands on the rim or a ramp. Margin 3.58 for landing between two notches. If it starts inside a notch it is already past that row and takes the next allowed one.
- **No word allowed.** Then nothing stops the drum. The sweep must end after rows + 1 steps, by the crank's program, and the foot that never fell is the sign for the end. This is a sketch. It is rare: 0 of 271,512 steps with locks.json, 3 of 294,889 with attention.json.

## What was run

`node tools/check-drum.mjs`, last run on the committed code, shapes every 4 degrees of the crank: all passed.

**Logic: 0 wrong.** All 125 situations of tiny-locks; 300 random ones of locks.json; 100 with 28 words twice on 56 rows; 60 of attention.json; 1,500 random starts. The two published 35-row orders were run separately, 400 steps each: 0 wrong.

**Motion: stations of 200 that go wrong within 5,000 rows** (geometry only: no dust, wear, shaking or speed)

| errors x | 12 rows, 4 feelers | 28 rows, 10 feelers |
| --- | --- | --- |
| 1 and 1.5 | 0 | 0 |
| 2 | 9 | 19 |
| 2.5 | 34 | 50 |
| 3 | 83 | 98 |

They stick or misread. **None lost or gained a bit.** At 2 x it is almost only the blade that sticks in its slot, and a file cures it: then 0 of 200 fail at 2 x, 40 at 3 x, 151 at 4 x. The simulation can see lost bits: with a carriage arm of 60 instead of 136 mm 152 of 200 lose one at 1 x.

**Starts anywhere on the drum**

| errors x | 12 rows, 1,000 starts | 35 rows, 400 starts |
| --- | --- | --- |
| 1 | all right | all right |
| 1.5 | 6 pass over an allowed word | 11 pass over one, 5 find nothing |
| 2 | 8 stop at a **forbidden** word, 72 miss an allowed one | 16 stop at a forbidden word, 78 miss an allowed one |

**So the reading of words fails before the memory does.** With many feelers there is less in reserve: at 1.5 x, 16 of 400 go wrong.

**Friction** (a print has perhaps 0.15 to 0.6; weights and levers computed, not measured)

| part | binds at |
| --- | --- |
| **sloped front of a peg lifts a low tip** | **0.65** |
| foot climbs the ramp | 0.85 |
| blade parts the feelers | 1.28 |
| input peg pushes a feeler | 3.1 |
| reset bar | 16.7 |
| star, stop | never |

The first one is close to the upper end of the range.

**Shapes.** 33 parts. No overlap in 1,892 positions, and 288 tries whether a peg really bites where it should.

**Slicing.** Every kind of part went through the slicer without supports. The nozzle path was compared with the part for nine kinds: rims covered 99.3 % or more, no holes. The slicer warns about a small footprint for ten kinds, the tall narrow ones; they need a brim. Together about 300 g and 31 hours, half of it the two side plates.

## What went wrong on the way

- **First sums: reset 1.04, a tripped feeler left alone 1.15.** The carriage tilts while the feelers are loose. A longer arm and a longer tail cured it.
- **A fault the sums did not show.** Beside a held row, the pegs for the *other* bit come up against tips that hang 0.3 mm low. The margin was about zero. With upright pegs, at the assumed errors, a peg runs into the side of a tip in 35 of 1,000 starts with 4 feelers and in 212 of 400 with 10. The cure is a slope of 40 degrees on the front of each word peg: none. It costs 4.2 mm per row, 13.2 to 17.4.
- **Several redraws failed the shapes check,** the last with 16 overlaps (a hub the wrong way round, a star touching its driver, the foot in the ramp). The sizes, not the check, were changed.
- **One correction of the simulation itself.** It let a foot fall behind a stop that had already passed. Before that, 27 instead of 8 of 1,000 starts at 2 x ended at a forbidden word.
- **Input segments stood on 8 mm² of bed.** Now 59 mm². Still little.

## Steady or in steps

| | steady, drawn | in steps, not drawn |
| --- | --- | --- |
| room for one row | 17.4 mm | 8 to 10 mm, estimate |
| word drum, 35 rows | 209 mm over its wheels | about 105 to 125 mm |
| extra parts | slipping coupling | index per row, a lift per row, a drive that gives way, a latch at the find |
| stop | holds itself | must be latched |

**I chose steady for the words, steps for the inputs.** An input row must act at rest, and a star does that with two parts. The word drum has to stop at any row, and there the notch does stop and index in one. **But steady costs about half the size of the machine.** If size matters more than parts, the stepped word drum should be drawn next.

What limits the speed is the falling foot: 28 ms, so at most 5.9 rows a second, 3.9 with a reserve of 1.5. Too fast and allowed words are passed over; none is wrongly taken. At one crank turn a second that is 4 rows per turn.

| rows | wheels of the word drum | turns for one sweep |
| --- | --- | --- |
| 14 | 92 mm | 4 |
| 18 | 114 mm | 5 |
| 28 | 170 mm | 7 |
| 35 | 209 mm | 9 |
| 56 | 325 mm | 14 |
| 84 | 480 mm | 21 |

Each row more costs 5.5 mm of diameter and a quarter turn. More than about 42 rows do not fit a bed of 256 mm in one piece.

## The whole machine (sketch)

**The first layer in three rows.** The drawn station reads 2 rows per input, gated one by one: 42 rows for 21 inputs. The machine does not need them. For each earlier word, all its blocks can stand in *one* row: the newest word, the one before, the looked-up one. Three rows in a turn, no gates, no codes. This gives the same hidden units in all 24,389 situations of locks.json and of attention.json.

**So the feedback is almost free, but not as a code on the row.** The newest word *is* the angle at which the word drum stopped. A second pegged drum turns with it and carries that word's blocks.

- With words on two rows, the first-layer drum simply repeats the row.
- Two more such drums serve the word before and the looked-up word. The three sit on a turret and are pressed on the feelers in turn.
- The word before: its drum is turned until it meets a pin set by the newest word, before the next sweep.
- **Memory per key** (locks.json, 4 keys): one small disc per key, turned to the last word of that key. The word drum carries a cam that says which key a word is stored under and which it asks for. Look up first, then store.
- **attention.json does not fit this.** It has 18 different questions, over up to three lines. It would need a cell per question or a reader of the last lines. Not solved.
- **Chance:** a wheel with 9 places or more, flicked by the crank and stopped by a roller. The word drum is turned to its pin, then sweeps. Kicking the word drum itself is doubtful, because its coupling drags.
- The word shows in a window where the drum stops.

Order for one word: look up, reset, press three rows, shift the memory, chance start, sweep.

| estimates | 14 words, 10 hidden, 14 rows | 28 words, 20 hidden, 35 rows |
| --- | --- | --- |
| footprint | about 130 x 260 mm | about 180 x 260 mm |
| height | about 290 mm | about 410 mm |
| printed parts | about 80 | about 125 |
| plates | about 8 | about 14 |
| crank turns per word | about 6 (4 sweep, 2 the rest) | about 11 (9 sweep, 2 the rest) |

`size.md` guessed 160 x 150 x 90 and 250 x 190 x 105 mm for two drums. The footprint is similar, the height is three to four times as much. Its word drum had no room for sloped pegs, for errors along the row at 1.5, or for a foot that falls while the drum turns.

**What I expect to fail first:** the blade sticking in its slots (file it), then a peg front that grips instead of lifting, then the coupling dragging too hard on the stop. Shaking while the feelers are loose is not simulated: only 0.045 Nmm of weight holds each one then.

## Not done

- Nothing printed. Friction, blobs and the fall of the foot are assumed.
- Coupling, crank, cams, turret, memory, chance wheel and base have no drawing and no margins.
- Pegs of the 28-word drum were sized and simulated, not drawn and checked as solids.
- Word segments for 20 feelers would stand about 100 mm tall; probably two halves.

## Run it

```
node tools/check-drum.mjs                    # everything, several minutes
node tools/check-drum.mjs margins terms      # each sum with its errors
node tools/check-drum.mjs motion friction
node tools/check-drum.mjs shapes 4           # crank step in degrees
node tools/check-drum.mjs stl FOLDER         # parts as they are printed
```
