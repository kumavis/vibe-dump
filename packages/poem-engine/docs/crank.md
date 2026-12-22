# A crank for the three-comb machine

Turn it once and the machine writes a word, stores it, and is ready for the next one. **Nothing here has been printed.** The logic is exact, the motion and the shapes are simulated, the forces are estimates.

The short answer: it needs no gears, balls or counting. The same tooth-in-a-pocket crossing that does the arithmetic also chooses, encodes, remembers and resets.

| | |
| --- | --- |
| Generator | `src/gen/crank.js` |
| Motion, tolerance, races, forces, training | `node tools/sim-crank.mjs` (options at the top of the file) |
| Real shapes, collisions, every bar tried | `node tools/check-crank.mjs 5 small 30` |

## How it works

**Choose with noise, not with a chooser.** A few input bars are set at random by a small flat disc you spin. The weights are trained so that for every situation *and* every noise pattern exactly one word bar can move. There is nothing to arbitrate.

**Encode with one more comb.** Under the tails of the word bars lie `e` code bars. A code bar is stopped by the chosen word if that bit is 1. This is the crossing the machine already has.

**Remember with a latch.** The input bars are the memory. Two new pocket shapes hold a bar where it is:

- *write*: once a code bar has moved, the register bar crossing it is stuck, at 0 or at 1. So register = copy of the code, and a register that is being held does not disturb the code bars.
- *gate*: a register bar can move only while its gate bar is pulled out.

**Attention by kind is one bar per kind.** The gate of the creature register is stopped by every word that is not a creature. So "the last creature" stays in its register until another creature is written. Nobody has to look anything up.

**No "word before", so nothing to shift.** With the two memories visible all the time, the word before is not needed. That removes the hardest race.

**The full stop has no bar.** When no word can move, all code bars and all gates are free, every register falls to 0, and 0 is how a poem starts. The machine clears itself and begins again.

```
level C (top)      word bars   | | | | |            along y
level B            hidden bars =====   code bars =====   gates ==   door =
level A (bottom)   registers + noise   | | | | |    along y, under all of them
```

## One turn

Twelve moves of 30°, cut as six grooves in one flat disc:

| | move | why then |
| --- | --- | --- |
| 1, 2 | pull B, pull C | read the memory; one word moves |
| 3 | shut the door | one bar locks every word bar where it stands: this is the master latch |
| 4, 5 | release C, release B | the word is held by the door, so the hidden bars may go |
| 6 | open the gates | only registers this word may write; they fall to 0. Spin the disc |
| 7 | pull the code bars | they read the locked word |
| 8 | pull A | open registers copy the code, noise bars read the disc |
| 9 | shut the gates | this is the slave latch |
| 10, 11 | release A, release the code bars | the gates hold the memory |
| 12 | open the door | |

No spine stays pulled for more than two or three moves, so at rest the only stretched springs are those of the memory bars that hold a 1.

## Routes compared

Scores from 1 (poor) to 5 (good). They are judgement, not measurement.

**Choosing one of several free words**

| Route | Print | Reliable | Assembly | Remark |
| --- | --- | --- | --- | --- |
| Shuttle that sweeps along the word bars and is caught by the first free one | 3 | 2 | 2 | Travels 197 mm by a slipping friction drive that must be weaker than its catch. It has to wrap round, or it finds nothing right of its random start |
| Interlock: the first word in locks out the rest | 4 | 1 | 4 | All free bars start together, so two can go in together. A bar has only 0.2 N left at the end of its stroke to work the lock |
| Drum that tries the words one after another | 2 | 3 | 2 | Fixes the interlock, but adds a 197 mm drum with 27 lobes |
| **Noise bars and weights that leave one word** | 5 | 5 | 5 | One 58 mm disc. The cost moves into training: it needs hidden bars, and much variety is lost |

**Encoding.** A comb of code bars (chosen: 5/5/4). A coded plate carried by the shuttle would be 197 mm long and travel 197 mm, so it needs a 394 mm frame (2/3/3).

**Memory**

| Route | Print | Reliable | Assembly | Remark |
| --- | --- | --- | --- | --- |
| Bistable snaps, one per bit | 3 | 2 | 4 | 14 snaps must all trip below 1 N and hold above it; PLA creeps |
| Newest → word before through a second set of bars | 4 | 4 | 3 | Works, but adds a comb and three moves to every turn |
| **Registers with a write rule, held by gate bars** | 5 | 4 | 5 | One bar per register. No shifting at all |

**Timing.** One flat disc with grooves (chosen). A sliding cam plate runs the order backwards on its way back. A drum prints badly and needs bearings.

## What is each memory worth?

Counted on the 972 poems: a perfect network that sees only this memory writes this many true poems (20,000 samples, `sim-crank.mjs memory`).

| Sees | Situations | True poems |
| --- | --- | --- |
| newest word | 28 | 0.1 % |
| newest word, word before | 74 | 3.4 % |
| those two and the last creature | 210 | 20.2 % |
| those two and the last weather | 211 | 16.9 % |
| **newest word, last creature, last weather** | 328 | 100 % |

So dropping the remembered word would break about 97 % of the poems. Keeping it costs three to five input bars and one gate bar per kind.

## Three sets of weights

All three make no mistake in any situation they were trained on. "Different poems" were counted in 5,000 poems written by exact arithmetic, and all of those are in the list of true poems.

| | small | full size, by itself | full size, a person picks |
| --- | --- | --- | --- |
| Words (without the full stop) | 4 | 19 | 27 |
| Hidden / register / noise / code / gate bars | 6 / 5 / 1 / 3 / 3 | 20 / 12 / 3 / 5 / 3 | 20 / 15 / 0 / 6 / 3 |
| States it can get into | 9 | 75 | 295 |
| Possible next words it offers | 10 of 10 | 83 of 93 | 405 of 438 |
| Different poems | 2 | **9** | 539 |

**By itself, the full-size machine is poor in variety.** It writes one sentence pattern with 3 creatures x 3 skies: "the lost fox waits — no moon fades — the fox dreams of moon." It learned from the 35 poems that use only these words. The same training with all 27 words did not succeed: with 19 hidden bars it either ran without a mistake but wrote a single poem, or wrote 85 different poems and left 24 of 1,968 situation-and-noise pairs wrong. More hidden bars seemed to help in short runs (26 still left mistakes), but 20 is the most that keeps comb C under 256 mm (248 mm now).

The word list was cut to 19 *after* a few dozen such runs. Training stops on processor time, so a repeat does not give identical weights; three seeds for the 19 words all came out without a mistake and offered the same number of words.

## Forces and tolerances

All from a simulation that moves every bar against every tooth in steps of 1 or 2 degrees. Springs are PLA from `tools/spring.py`. No machine was built.

| | small | full size |
| --- | --- | --- |
| Pull at most on A / B / C | 5.5 / 5.0 / 3.9 N | 13.6 / 16.3 / 18.5 N |
| Pull at most on code bars / gates | 2.9 / 3.3 N | 4.9 / 3.4 N |
| Crank torque (tracks assumed 50 mm from the axle, friction 0.25) | 0.21 Nm | 0.67 Nm |
| Hand force on a 60 mm crank | 4 N | 11 N |

The small machine, 40 random sloppy copies, 10 words each, springs 0.15 mm short, friction 0.3:

| Sideways play each way | teeth exact | teeth 0.1 mm too fat |
| --- | --- | --- |
| up to 0.20 mm | 0 of 40 fail | 0 of 40 fail |
| 0.25 mm | 0 of 40 | 30 of 40 |
| 0.30 mm | 28 of 40 | 38 of 40 |

The full-size machine (8 copies, 15 words each) has the same limit: 0 of 8 fail up to 0.20 mm of play plus 0.1 mm of fat teeth, 8 of 8 at 0.25 plus 0.1. The version with a picker: 0 of 40 (small) and 0 of 8 (full size) up to 0.20 plus 0.1.

**Timing.** Moves are 30° apart. In the small machine (play 0.15 mm, teeth 0.05 mm too fat, springs 0.1 mm short, friction 0.3) one cam track at a time may be off by:

| Track | early | late |
| --- | --- | --- |
| B | 60° | 24° |
| C | 24° | **12°** |
| door | **15°** | 30° |
| gates | 24° | 24° |
| code bars | 27° | 24° |
| A | 24° | 24° |

As a control, five wrong orders each fail in 5 of 5 machines: door after C lets go, code before the gates open, registers before the code, A or the code bars let go before the gates shut. Opening the gates before B lets go is harmless (0 of 5).

**Shapes.** `check-crank.mjs 5 small 30` writes "moon sings to fox ." with every part built: 210 bars tried against the teeth, 65 positions of the whole machine, no collision, and every part can be lowered into place. The full-size combs passed the same test over a whole poem of 15 words (1,764 bars tried, 150 positions), in pieces of three words, without a cam disc. Bending, wear and sagging are not in any of these tests.

The gate springs must be stiff (0.6 mm leaves). With 0.5 mm leaves a pressed latch at friction 0.8 stops the gate; with 0.6 mm that happens at 1.2 (measured on an earlier set of small weights).

## Stages

| | Does | Extra printed parts | Extra assembly | Main risk |
| --- | --- | --- | --- | --- |
| **a** | The crank pulls and releases B and C. You pick a word and swap the cards | 3: disc with 2 grooves, knob, lever for C | drop on lever and disc, push in the knob | Off-centre pull. B needs a rail beside its arm, C a lever that pulls in the middle |
| **b** | You slide a picker behind one free word. The crank encodes it and updates the memory. No cards | 8 instead of the cards: a, plus comb A as one part, its lever, code comb, gate comb, picker; 5 grooves | drop in 4 more parts | The latch teeth are 0.9 mm wide: two lines of a 0.4 mm nozzle |
| **c** | You only turn | 9: b, plus door bar and noise disc, minus picker; 6 grooves | drop in 1 more part | The disc must be spun while its bars are out, between moves 6 and 8 |

No stage is ruled out by a 0.4 mm nozzle, but the margin is thin: 0.9 mm latch teeth, and 0.2 mm of play each way. The picker is only simulated, not drawn. The shapes were checked with the weights of stage c only, and stage a is not drawn as a machine of its own.

Stage b and c use the same board and the same shapes; only the weights in combs B and C differ, and the disc. In stage b C is released before the code is read, so the other free words go back and only the picked one stays.

`src/models/locks.json` cannot be used for b or c. It has no memory registers, and 59 of its crossings between B and C block a hidden bar *at rest*. With such a crossing the held word would keep B from going back. The weights here use only "blocks when it has moved" between B and C.

Build the small machine first. It has 4 words, writes *fox sings to moon* and *moon sings to fox*, has every mechanism of stage c, and is 12 printed parts (base, A, B, code comb, gates, door, C, 2 levers, noise disc, cam disc, knob), about 290 cm3, that each fit a 256 mm bed. All of them drop in from above; comb A then slides 45 mm under its bridge.

## Not solved

- **The full-size drive.** The small machine has one disc beside the combs. At full size only the combs and latches are drawn. A disc beside them needs levers about twice as long. Two equal discs, one at each side, turning 1:1, look right; they are not designed.
- **The full-size board** is 184 x 296 mm and must be printed as two tiles. The joint is not designed. The noise bars are a separate comb of 24 x 274 mm, printed corner to corner.
- **Spinning the noise disc** is done by hand. A finger on the cam disc could flick it; that is not designed either.
- **Skew.** The simulation moves spines straight. A first design pulled A and C at one end; an estimate (100 mm off centre, 45 mm of guide, friction 0.3) says it would jam, so levers now pull both in the middle. B, code comb and gates still have side arms, held straight by rails. That is not simulated.
- **Lever strength and bending** are not calculated.
- **Friction** is only an average: 0.3 at every pressed latch, and springs that stop 0.1 to 0.15 mm short.
- **Recording.** The chosen word sticks out 2.8 mm between move 2 and move 12, so you read it off the bars. A strip of paper that moves on one step per turn, pricked by the bar, would keep the poem.
