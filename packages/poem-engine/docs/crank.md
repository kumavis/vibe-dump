# A crank for the three-comb machine

Turn it once and the machine writes a word, stores it, and is ready for the next one. **Nothing here has been printed.** The logic is exact, the motion and the shapes are simulated, the forces are estimates.

The short answer: it needs no balls or counting. The same tooth-in-a-pocket crossing that does the arithmetic also chooses, encodes, remembers and resets.

| | |
| --- | --- |
| Generator | `src/gen/crank.js` |
| Motion, tolerance, races, forces, training | `node tools/sim-crank.mjs` (options at the top of the file) |
| Real shapes, collisions, every bar tried | `node tools/check-crank.mjs 5 small 30` |
| Does it touch, is it carried | `node tools/check-crank.mjs touch small` |

## Two million poems: the finished full-size machine

`src/gen/crank-big.js`, in the Crank tab of the app, with print files. 37 words, **2,097,152 different poems**, all equally likely:

> small wolf drifts, / gray wind falls, / one wolf remembers wind .

| | |
| --- | --- |
| How the weights were found | `node tools/grammar.mjs` |
| Every state with every position of the disc, poems counted | `node tools/check-million.mjs` |
| A word in real shapes, every bar also tried the wrong way | `node tools/check-big.mjs 1 0 30` (words, words to skip, degrees) |
| Driven, held, carried; put together | `node tools/check-big.mjs touch`, `... assembly` |
| Do the pull bars bend? | `python3 tools/check-bend.py` |

**The disc does not grow with the number of poems.** It has eight positions because no choice has more than eight answers. A poem makes eight free choices, five among 8 words and three among 4, 21 bits together, and choices multiply. The cam wheels do not depend on it either: they only put twelve moves in order.

**Chance now picks the word directly.** In the 40-poem machine the weights had to learn what each noise pattern should mean in each situation, and that is where the variety was lost. Now the eight words of a kind are numbered in three bits and the three chance bars are those bits.

**Looking back shuts chance out.** "the", "one", "no", "this" and the last verbs leave one more code bar free to move, and that bar stops all three chance bars. The hidden bars then see only the remembered creature or weather. In a free choice that register is empty, so one hidden bar can serve both cases.

**These weights are not learned from poems.** The pattern and the word lists were written by hand; a search then found 20 hidden bars that follow it in all 4,000 situations. The three-comb machines in the other tabs are the trained ones.

**The drive.** Two cam wheels, 164 mm, geared 1:1 through two plain wheels. The east wheel pulls B, the code bars, the gates and the door, the north wheel pulls A and C. No levers. Combs too long for the bed come in pieces with T-shaped ends that drop into a common pull bar.

| Checked | Result |
| --- | --- |
| Logic, from the weights alone | 763 states, 6,104 looks, always exactly one free word; 20,000 random poems all bring back their creature and weather |
| Motion with loose bars (24 machines, 30 words each) | none fails up to 0.20 mm of play plus teeth 0.1 mm too fat; 18 of 24 fail at 0.22 plus 0.1 |
| Friction 0.5 / 0.8 | 0 / 5 of 24 fail |
| Drive looser than planned by 30 %, one comb at a time | none of 10 fails for A, B, C, D, G; all fail for the door. It is planned for 0.5 mm of play and has 0.27 in the drawing, so it is the first thing to measure on a print |
| Real shapes | 12 words, about 1,650 bars tried, 156 positions of the whole machine, no collision |
| Bending of the pull bars | at most 0.12 mm |
| Force | word comb 36 N at its worst, about 25 N at the knob, 7 N on average (estimate) |

**Faults these checks found while it was designed:** a hidden bar that had to stay out would have jammed; the pocket that shuts chance out was in the logic but not in the drawing; slim pull bars would have bent by about 9 mm; short rails let their ends swing by 0.9 mm; one slot left a sliver of plastic that would have broken off.

**Still open:** nothing is printed. The disc is spun by hand. 21 plates, about 1.3 kg and 33 hours by a volume formula; it was never sliced, and the same formula gave about half the sliced time for another machine. The board is glued from four tiles, and how straight it stays matters for bars 300 mm long. Warping, wear and bending of the board are not in any test. Build the small machine first.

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
| **Noise bars and weights that leave one word** | 5 | 5 | 5 | One 70 mm disc. The cost moves into training: it needs hidden bars, and much variety is lost |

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

So dropping the remembered word would break about 97 % of the poems. Keeping it costs four or five input bars and one gate bar per kind.

## Three sets of weights

None of them makes a mistake in any situation of the 972 poems. "Different poems" were counted in 5,000 poems written by exact arithmetic, and all of those are in the list of true poems.

| | small | full size, by itself | full size, a person picks |
| --- | --- | --- | --- |
| Words (without the full stop) | 4 | 27 | 27 |
| Hidden / register / noise / code / gate bars | 6 / 5 / 1 / 3 / 3 | 20 / 15 / 4 / 6 / 3 | 18 / 15 / 0 / 6 / 3 |
| States it can get into | 9 | 146 | 328 |
| Possible next words it offers | 10 of 10 | 170 of 257 | 471 of 471 |
| Different poems | 2 | **40** | 948 (still rising) |
| Board | 150 x 194 mm | 242 x 310 mm, two tiles | 242 x 250 mm, **one tile** (size only: its shapes were not checked, and it has no drive yet) |

**What made this possible** is a trick from `tools/train/deep.c`: while the weights are annealed, an open crossing gets a bonus when a change is accepted, but not in the score that is kept. Without it the bars fill up with blocks and nothing moves. The new trainer is also about 40 times faster, because it handles 64 situations at once.

| | Before | Now |
| --- | --- | --- |
| By itself | 19 words, 20 hidden bars, 9 poems | 27 words, 20 hidden bars, 40 poems |
| A person picks | 27 words, 20 hidden bars, 405 of 438 next words | 27 words, 18 hidden bars, all of them |

What did not work:

- Annealing from a random start got stuck on "the" with a remembered creature in every run, so it starts from a plan whose bars are frozen at first.
- Of three seeds for the machine that runs by itself, one came out without a mistake (24 hidden bars, 60 poems). The other two left 12 and 72 of 1,968 cases stuck.
- Taking bars out of that one kept 60 poems down to 21 hidden bars. At 20 the best was 40 poems. At 19 all five tries left mistakes.
- With a person picking, 17 hidden bars came within one word of perfect, not closer, in eleven tries.

20 hidden bars is the most that keeps comb C on the bed (252 mm). The whole search took about 50 minutes of training.

## Forces and tolerances

All from a simulation that moves every bar against every tooth in steps of 1 or 2 degrees. Springs are PLA from `tools/spring.py`. No machine was built.

| | small | full size |
| --- | --- | --- |
| Pull at most on A / B / C | 5.4 / 5.0 / 3.9 N | 15.9 / 17.3 / 25.6 N |
| Pull at most on code bars / gates | 2.9 / 7.7 N | 5.9 / 8.1 N |
| Crank torque (tracks assumed 50 mm from the axle, friction 0.25) | 0.27 Nm | 0.96 Nm |
| Hand force on a 60 mm crank | 4 N | 16 N |

The small machine, 40 random sloppy copies, 10 words each, springs 0.15 mm short, friction 0.3:

| Sideways play each way | teeth exact | teeth 0.1 mm too fat |
| --- | --- | --- |
| up to 0.20 mm | 0 of 40 fail | 0 of 40 fail |
| 0.25 mm | 0 of 40 | 30 of 40 |
| 0.30 mm | 28 of 40 | 38 of 40 |

The full-size machine (16 copies, 15 words each) has the same limit: 0 of 16 fail up to 0.20 mm of play plus 0.1 mm of fat teeth, 16 of 16 at 0.25 plus 0.1. At friction 0.5 it still never fails; at 0.8, 2 of 16 do, because a gate cannot let go of a register full of ones. The small machine takes 0.8. The version with a picker: 0 of 40 (small) and 0 of 16 (full size) up to 0.20 plus 0.1.

**Timing.** Moves are 30° apart. In the small machine (play 0.15 mm, teeth 0.05 mm too fat, springs 0.1 mm short, friction 0.3) one cam track at a time may be off by:

| Track | early | late |
| --- | --- | --- |
| B | 60° | 27° |
| C | 27° | **12°** |
| door | 18° | 27° |
| gates | 21° | 21° |
| code bars | 27° | 21° |
| A | 21° | 21° |

As a control, five wrong orders each fail in 5 of 5 machines: door after C lets go, code before the gates open, registers before the code, A or the code bars let go before the gates shut. Opening the gates before B lets go is harmless (0 of 5).

**Shapes.** `check-crank.mjs 5 small 30` writes "moon sings to fox ." with every part built: 210 bars tried against the teeth, 65 positions of the whole machine, no collision, and every part can be put into place. The full-size combs passed the same test over a whole poem (14 words, 2,066 bars tried, 140 positions), in pieces of two words, without a cam disc. Bending, wear and sagging are not in any of these tests.

## Does it touch, and is it carried?

A collision check cannot see parts that never meet. After such faults turned up in the hand-driven machine, the crank was checked for the same kind with real solids (`check-crank.mjs touch`). A driven part is held still, the driving part goes on, and the two must overlap. Then every end of every bar and spine is let down in five positions, until it lies on something.

| Found | Now |
| --- | --- |
| **The drive was too loose.** Pin in groove, lever on post and twist in the rails add up to an estimated 0.4 to 1 mm. A spine pressed its bars home by only 0.6 mm, so A and C did not get home, nor all the way out. In the simulation 40 of 40 machines went wrong | Each groove goes further at both ends by the play of its own drive. The groove pushes both ways and the bars' springs take up the play, so a spine always gets home. Right up to 1.2 times the planned play; at 1.5 times 37 of 40 fail |
| The back ends of the word bars lay on the last hidden bar | A foot on each bar of A, or on the board, carries them |
| The pin end of lever C lay on nothing | A block on the board carries it |
| The pins pull 8 to 14 mm above their combs and would tip them, and nothing held the cam disc down | Feet on the spines reach up to 0.35 mm under the disc, the levers have tall hubs, and a clip holds the disc on its axle |
| With four noise bars the innermost one was never stopped: its way ran along its ring instead of across it. (The old disc with three was fine) | The bars furthest from the axle use the outer rings |
| With many bits pressing on one gate, its spring could be too weak (2 of 8 full-size machines) | Gate springs have leaves of 0.8 mm instead of 0.6: 3.4 N, strain 1.6 % (PLA yields near 2 %) |

What was already right: every pin overlaps its groove by 20 to 30 mm3 when the comb is held, both ways; the levers overlap the hooks; a stopped noise bar runs into the disc within 1.2 mm; the front ends of moved word bars stay on their ledge. The nose of lever C still has nothing under it. Its hub lets it sag about 1.2 mm of its 3.6 mm.

The play of each drive is partly measured on the solids (pin 0.22, hook 0.17, post 0.15 mm) and partly estimated (twist and tilt). It is the first thing to measure on a print.

## Stages

| | Does | Extra printed parts | Extra assembly | Main risk |
| --- | --- | --- | --- | --- |
| **a** | The crank pulls and releases B and C. You pick a word and swap the cards | 4: disc with 2 grooves, knob, clip, lever for C | drop on lever and disc, slide in the clip, push in the knob | Off-centre pull. B needs a rail beside its arm, C a lever that pulls in the middle |
| **b** | You slide a picker behind one free word. The crank encodes it and updates the memory. No cards | 9 instead of the cards: a, plus comb A as one part, its lever, code comb, gate comb, picker; 5 grooves | drop in 4 more parts | The latch teeth are 0.9 mm wide: two lines of a 0.4 mm nozzle |
| **c** | You only turn | 10: b, plus door bar and noise disc, minus picker; 6 grooves | drop in 1 more part | The disc must be spun while its bars are out, between moves 6 and 8 |

No stage is ruled out by a 0.4 mm nozzle, but the margin is thin: 0.9 mm latch teeth, and 0.2 mm of play each way. The picker is only simulated, not drawn. The shapes were checked with the weights of stage c only, and stage a is not drawn as a machine of its own.

Stage b and c use the same board and the same shapes; only the weights in combs B and C differ, and the disc. In stage b C is released before the code is read, so the other free words go back and only the picked one stays.

`src/models/locks.json` cannot be used for b or c. It has no memory registers, and 59 of its crossings between B and C block a hidden bar *at rest*. With such a crossing the held word would keep B from going back. The weights here use only "blocks when it has moved" between B and C.

Build the small machine first. It has 4 words, writes *fox sings to moon* and *moon sings to fox*, has every mechanism of stage c, and is 13 printed parts (base, A, B, code comb, gates, door, C, 2 levers, noise disc, cam disc, clip, knob), about 310 cm3, that each fit a 256 mm bed. They drop in from above, comb A then slides 45 mm under its bridge, and the clip slides in from the side.

## Not solved

- **A drive for the 40-poem machine and for the one with a picker.** (The two-million-poem machine above has one.) The small machine has one disc beside the combs. At full size only the combs and latches are drawn. A disc beside them needs levers about twice as long, and longer levers are looser. Two equal discs, one at each side, turning 1:1, look right; they are not designed.
- **The full-size board** of the machine that runs by itself is 242 x 310 mm and must be printed as two tiles. The joint is not designed. Its noise bars are a separate comb of 31 x 287 mm, printed corner to corner. Without noise bars and with 18 hidden bars the board is 242 x 250 mm, one tile; 19 would already be too many. A drive beside it would need a second board.
- **Spinning the noise disc** is done by hand. A finger on the cam disc could flick it; that is not designed either.
- **Skew.** The simulation moves spines straight. A first design pulled A and C at one end; an estimate (100 mm off centre, 45 mm of guide, friction 0.3) says it would jam, so levers now pull both in the middle. B, code comb and gates still have side arms, held straight by rails. How far they can twist is estimated and counted as play.
- **Lever strength and bending** are not calculated.
- **Friction** is only an average: 0.3 at every pressed latch, and springs that stop 0.1 to 0.15 mm short.
- **Recording.** The chosen word sticks out 2.8 mm between move 2 and move 12, so you read it off the bars. A strip of paper that moves on one step per turn, pricked by the bar, would keep the poem.
