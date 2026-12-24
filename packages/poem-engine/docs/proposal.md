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

Their print times were also wrong. They came from a volume formula. A slicer gives about 680 g and 46 hours at fast speeds (82 hours at the ordinary speeds used for the drum machine) for the hand-worked attention machine, where the old text said 860 g and 21 hours.

Four pieces of work led to the machine below.

1. **Earlier machines** ([precedent.md](precedent.md)). Those that worked let a light part decide and a separate drive do the work, and held their bits by shape, not by a bent spring.
2. **An error budget** ([margins.md](margins.md), [size.md](size.md)). A grid of crossing bars can be given a margin of 1.5, but for 28 words it is 563 x 533 mm with 178 moving parts. Most of that is springs, spines and guides.
3. **A picker** ([pick.md](pick.md)). A model learned from text offers several words, and something must pick one. Stopping a drum at the first allowed word after a chance start writes poems as good as an even draw, if the rows stand in a searched order and a few words have two rows (95.8 % good poems against 95.9 %).
4. **Real rhymes** (`tools/train/rhymes/README.md`). With an even pick, the comb models lose to plain bigram counts on real rhymes at every size. The pick has to be able to favour likely words.

## The machine

The weights are fixed pegs on drums. One row of feelers reads them a row at a time, like a musical box. It is described and checked in [drum.md](drum.md).

**A word is a place of one axle.** The word drum, the memory discs and the look-up drum all turn with that axle. Nothing copies an angle from one part to another, so errors do not add up from word to word.

**A memory disc is a heart-shaped cam,** as in the reset of a stopwatch, clicking on a grooved sleeve of the axle. With the axle locked, a roller pressed on the heart turns the disc to this row: that is a write. With the axle free, the same roller turns disc and axle to the remembered row: that is a read. During a read four keys join the discs to the axle by shape, so the heavy axle is carried and not dragged by the click.

**One word: ten turns of the right handle, a spin, then the left handle.**

1. **Remember** the word just picked on the disc for the newest word.
2. **Look up.** Every word asks for one memory disc (or none). That disc is read, and the look-up drum presents that word's row of pegs to the feelers. Each feeler is one hidden unit: it hangs on an edge, leans one way or the other, and a fixed blade in one of two slots holds it there. No springs.
3. **The word before** is read from its disc and presents its row, then the **newest word**. The look-up drum carries three sets of pegs side by side, one per role, and slides 7.4 mm along its axle to change set. A hidden unit lives unless one of the three rows blocks it.
4. **Store.** The newest word becomes the word before, and is stored on the memory disc it belongs to.
5. **Chance.** Near the end of the tenth turn the axle is free and nothing touches the discs. The word drum is spun by hand, and the lock drops into the nearest of its 28 notches. There is no chance wheel.
6. **Search, at rest.** Each turn of the left handle steps the axle one row, drops the lock and lets the feelers down on that row of the word drum. At the first row where no peg meets a living feeler the carriage falls below a line and the left handle stops. That row's word shows in a window. At a row of the full stop both handles are blocked: the poem has ended. (The files ending in `-stop` have such a row; the earlier tales files do not.)

(In the first drawing the three first drums sat on a turret and the word drum turned steadily under a falling foot. Both were given up: see below.)

**As a language model:**

| part of a model | in the machine |
| --- | --- |
| embedding of a word, one table per position | a row of pegs on each of the three first drums |
| attention | memory discs: every word is stored on one disc and asks for one. For the rhymes both were learned; for the tales they were set by hand (creatures are stored, verbs ask) and only the pegs were learned |
| hidden units | feelers |
| output layer | rows of the word drum |
| probabilities | a word may own several rows, and a row's chance is the share of starting places from which it is the first allowed row |
| sampling | a spin of the word drum by hand, and the search |

What it is not: sums and weights with many levels. A hidden unit is an AND, and a word's chance comes from how many of its rows are allowed and where they stand.

## Where it stands

**The third independent reading says: ready for the test sets after three small changes, and not to be printed whole even when those pass** ([drum-review4.md](drum-review4.md)). The reader who failed the first two drawings found nothing that would make it write a wrong word at one turn of the handle a second if it is built as drawn. Nothing has been printed, and friction, stiffness and printer errors are still assumed.

The three changes, all handed to the designer and not yet drawn:

1. **Keys 0.7 mm wider.** The weak point of a key is not its flank but shear at its bore, and since the keys were laid flat that shear runs between the layers: 16 N/mm² at one turn a second and 24 at 1.5, where a published test gives about 25.7 for PLA (the reviewer read a summary of it, not the paper). Wider keys give 12 and 18; the whole check sequence passed on the reviewer's copy. **So the pace is one turn a second, and 1.5 is not a limit to rely on.**
2. **A stop against a strip turned end for end.** A strip in a wrong slot refuses in all 756 cases, but turned round it goes into every slot and the flange still goes on, because the middle ring can slide aside. That row would then read wrong. Holding the middle ring in its place cures it.
3. **Clamp the bench of test sets 3 and 4 to the table.** It weighs 2.4 kg and tips at about 4 to 5 Nm; a read asks for peaks of 5 to 10.

Why not whole after the test sets: they test the memory and the fits, but not the feelers, and the feelers choose the word. A sixth set with feelers, blade, a ring and strips should come first; it is being drawn. What the reviewer trusts least: friction, the strength between layers in the keys, and whether eight feelers lean and fall as drawn.

The lead ran five of the seven modes of the reviewer's tool again (handle, keys, strips, speed, feelers); every figure agrees with the document. The two long ones (the shifted plan, the new planted faults) are the reviewer's run only.

How it got here: two drawings failed an independent review ([drum-review.md](drum-review.md), [drum-review2.md](drum-review2.md)). The second was reworked and passed its next reading for slow turning ([drum-review3.md](drum-review3.md)): the reader who had failed both found nothing left that stops it at one turn of the handle a second, and listed faults A to H. A sixth round by the designer has now cured those and rebuilt the look-up drum after the printability study ([drum.md](drum.md), [drum-print.md](drum-print.md)).

**What the last reading found, and what the sixth round did** (the lead ran the designer's whole check sequence again, and the reviewer's own tools for A to C and the planted faults; they agree with the table. The counts for F over 1,000 machines are the designer's run):

| | finding | now | how sure |
| --- | --- | --- | --- |
| A | the lock began to close 1 to 2 degrees before a read had settled; at 1.5 turns a second the wedge could meet the wrong notch | the lock begins 5 degrees after a roller is home; levers, keys, lift and slide were moved to make room. By the reviewer's simulation the axle is at most 0.14, 0.30 and 0.73 of a row beside its notch at 1, 1.5 and 2 turns a second, with room for 0.41 | simulated, both tools |
| B | the comb pushed the keys out only 0.67 to 0.78 of their way, on a slope that could lock itself | 0.98 of the way (1.04 pressed home), slope of 20 degrees; at a friction of 0.6 the comb needs 7.4 N for each newton that holds a key back | solids |
| C | the look-up drum went on in three wrong places | two fat teeth: 78 of 79 wrong places refuse. Half a turn round still fits; two setting pins through the left sheet show it at the start of a poem | solids |
| D | the left handle, turned back against its guard, was said to be half a degree from blocking the axle | **never was a fault:** the reviewer had the direction wrong and says so. While the right handle works the left can go 0.056 of a turn on, as in use, and 0.001 back; the pawl would block only at 0.06 back | solids, both tools |
| E | nowhere was it said where the discs may be set | a double groove on the wheel marks the place (10 to 14 degrees of the programme) | solids |
| F | at twice the assumed errors 6 to 8 of 200 machines wrote a wrong word, mostly by stopping at a forbidden one | first line of the search 0.35 mm lower, hinge of the carriage from sheet to sheet: about 3 to 5 of 200 (counted over 1,000 by the designer), and one machine in 1,000 stops at a forbidden word. At 1 and 1.5 times: none | simulated |
| G | keys printed upright; light and solid parts shared plates | keys lie flat; 15 solid and 37 light plates, listed | drawn |
| H | a weak flick barely turns the braked drum; hearts out of balance | not changed. A flick must be about 3 turns a second at a friction of 0.3, 5 at 0.6 | simulated |
| check | the check of what holds each part saw none of six new planted faults | it now moves each key against its comb, looks at every heart roller, bolt and bearing, and at whether a part is one piece. All six are noticed, in the designer's run and in the reviewer's | solids |

**What the third reading judged** (its letters; evidence in [drum-review4.md](drum-review4.md)): A, B, C and E cured; D never a fault; G partly (keys lie and plates are sorted, wear of the rocker is unchanged); F and H unchanged.

**Still weak, after the third reading:**

- **One key alone.** In 16 of 28 rows a single key carries the axle through a read. See change 1 above. A fifth or seventh key would share the load but breaks pieces off the code plates, which would have to be drawn anew.
- **A strip turned end for end** fits everywhere (change 2). And a strip's depth is set by its left end on the gear face; the flange presses only the longest one. That strips differ by 0.05 mm in length is a guess: at 0.15 the margin along the axle is 1.44, not 1.50. Warp of a 178 mm strip is in no sum.
- **Set by measure, but no knife edge.** A careful person reaches about 0.1 to 0.15 mm with paper rings (estimated). At twice the allowed error the margins are 1.45 for the rings and 1.44 for the strips: the 1.5 is lost, not the word. The reviewer proposes a printed stick with eight steps, printed lying like the carriage, in place of calipers.
- **Two rings swapped write wrong words,** and only their dots tell. Code plates and the cams A and B cannot be swapped unnoticed after all: one of each pair refuses.
- **The spin is braked more than counted.** The comb pushes disc A against the right sheet, which adds 75 to 120 Nmm to a brake of 75 to 150 (computed): a flick goes about half as far. No wrong word comes of it.
- **The holds check is still partly a list.** Its loosened rule is sound (330 of 330 feelers would go to the wanted side). But of eleven new planted faults it saw four, and all checks together nine. Missed by all: a strip without its tongues, and keys 1 mm too low.
- **The shifted plan:** each of nine groups of cams moved 2 and 4 degrees both ways gave no new touch in 36 runs. The look is blind to some cams in one direction: a control of 14 degrees showed in 10 of 18 runs only.

**The drums after the printability study.** The owner said the drums looked hard to print, and the study agreed for the look-up drum ([drum-print.md](drum-print.md)): seven staves with free-standing pegs, up to 33 loose pieces in a layer. What the designer took from it:

| | as it was | now |
| --- | --- | --- |
| look-up drum | hub of 206 mm, seven staves with standing pegs (3.4 to 3.9 hours each, about 8,000 retractions) | core in two pieces of 116 and 89 mm, neck, middle ring, four bow ties, **28 numbered flat strips printed lying**. A peg lies in its layers and breaks near 80 N instead of 18 (computed). A strip in a wrong slot stands out 3 mm. Margins 1.50 along the axle and 1.54 sideways |
| word-drum hub | 198 mm, needed support because a slope was drawn upside down | **stays one piece,** slope turned, no support, 20 hours. Split in two it reaches only 1.40 to 1.43 |
| eight rings on each other | their stacked height was in no sum (it would give 1.30) | each ring 0.1 mm lower and set by measure: 1.52. Fins over the whole ring width, as the study proposed, do not fit past the cams of the left handle |
| both drums, sliced | 94 hours, 1.09 kg, support under one hub | 95 hours, 1.14 kg on 17 plates, no support and no warning |

Making the strips showed an older fault: a peg of the row before stood too near the nub of a feeler that is being pushed (1.7 mm of way for a sum of 2.3), and 73 of 212 feelers jammed in the first drum of strips. The nub is cut back and the pegs are 8.6 mm wide: margin 1.81.

**Now under way:** the designer's seventh round, which takes in the three changes and compares whole machines on frames fitted to them. The models for smaller drums are in: [20 places and six hidden units are enough](#smaller-drums) ([What would make the whole machine better](#what-would-make-the-whole-machine-better)).

**What the review before had found, and what the rework did about it:**

| | what the review found | the rework | how sure |
| --- | --- | --- | --- |
| stopped it | the pawl of the search held the axle from turning back, and about 9 words in 10 need a read that turns back; the memory was then lost without a sign | a bank holds the pawl 3.4 mm clear while the left handle rests; the axle turns back a full row | solids |
| stopped it | the heavy axle was dragged through a read by a click and slipped above one turn of the handle in 5 to 12 seconds | four keys join discs and axle by shape during a read, and the gear is lower (ten turns a word, was five). No slip at 0.5, 1 and 1.5 turns a second, friction 0.15 to 0.6; without the keys it slips 14 rows | simulated from estimated stiffness |
| stopped it | gears, code plates and staves went on in 80, 28 and 7 ways, unmarked | keys of unequal width: every wrong position refuses to go together, except the look-up drum half a turn round, which only marks show | solids |
| stopped it | fits of 0.05 mm a side without bevels | 0.15 mm a side, then tightened by tongues, wedges and gibs; bevels on the first layer | computed |
| might stop it | thin webs, latches falling by a thousandth of a newton, a cam far from its bearing, twist of the programme shaft | webs are forks of 2.6 mm (16 N/mm² at most); a bar presses the latches down; a bearing beside the cam; a solid shaft of 18 mm | computed from estimated forces |
| unpleasant | no row for the full stop; uneven spins; mistakes of the hand | models with a full-stop row; a brake on the spin (likeliest side 1.07 to 1.37 times the mean); a guard that stops the wrong handle and turning back | simulated, solids |

**Why the designer's checks did not see the faults:** they put each part where the plan says it is and asked whether parts collide. They did not ask what pushes a part there. A new check does: it pushes each moving part and bearing a little (173 of them by now, at about 3,300 moments of a word) and names what stops it. It found five more real faults, now cured, and every fault the reviewer has planted (hook cut off, a gear touching no tooth, keys that nothing pushes, a missing bolt, and so on) now fails the suite.

**The designer's own results for the drawing as it stands follow** (run again by the lead: 10 min 50 s, all pass). They are right as far as they go.

**The first drawing (264 parts) fails.** Its checks left out the play of parts on their square axles. With that play counted, 191 of 200 simulated machines write a wrong word at the assumed errors ([drum-review.md](drum-review.md)). Do not print it.

**The second drawing, as it stands, is the whole machine: 218 parts and two setting pins** for 28 words on 28 places, with 8 feelers and 2 memory discs, carrying the model `drum-tales-refrain-stop`. Parts that must keep an angle are one piece or held by dogs far from the middle; every part is stopped along its axle; the frame is tied by rods with shoulders; the word is searched at rest.

| | result | how |
| --- | --- | --- |
| margins | 1.5 or more with every play counted, with one exception. Most are set by the program, which enlarges a part until 1.5 is reached, so they cannot fail; of those that follow from other choices the lowest are 1.50 (a feeler sliding between its walls) and 1.53 (a peg of the word drum under its feeler) | computed from the error budget |
| the exception | a feeler swinging down between pegs has 1.01 times the worst sum. A touch there rubs but does not change the row read | computed |
| 200 machines, 30 words, search included | 0 wrong at 1, 1.5 and 2 times the assumed errors, 40 at 2.5 times, 153 at 3 times. Errors are thrown per part and per cause. **The reviewer's throw gives 3 to 4 at 2 times** and 61 to 65 at 2.5 times | simulated, geometry only |
| the same, a tip's errors thrown as one number | 0 at 1.5 times, all 200 at 2 times. How errors are grouped decides the result at 2 times | simulated |
| it writes what the model writes | 0 words wrong in 5,005, against a second reading of the model; the two smaller models likewise | simulated |
| solids against the model | a bump, peg or hollow wherever the model wants one, 1,204 places; five altered copies are all noticed | solids |
| reading as solids | every feeler leans as the model says (672 looked at); 2,000 searched words end at the right row | solids |
| the parts do not run into each other | all solids through 6 words: no unwanted contact | solids |
| what holds each moving part | 173 parts and bearings at about 3,300 moments: each is stopped by the part the plan names; 16 planted faults are all noticed | solids |
| a read at speed | the discs do not slip up to 1.5 turns of the right handle a second, and the lock finds its notch there; at 2 turns a row can be lost. With the lock 6 degrees earlier, as it was, the axle is 0.64 of a row off at 1.5 | simulated from estimated stiffness |
| assembly | every part comes off along its axle, one at a time; none can move more than 1.5 mm | solids |
| right handle, 120 mm | 3 to 5 N at friction 0.3, 13 to 20 N at 0.6 | estimated |
| left handle | about 1 N | estimated |
| strength | at 1.5 turns a second the parts carry 5 to 23 N/mm²; the flank of one key alone 41 (PLA breaks near 50) | computed |
| turns for a word | 10 of the right handle; of the left one 7.5 on average with refrains, 4.3 for the tales without, 2.0 for the rhymes; 27 at most | simulated over 5,000 words each |
| printing | 52 plates, 15 solid and 37 light; about 5.4 kg and 430 hours. **An estimate:** the drawing before was sliced whole (48 plates, 3.6 kg and 325 hours at 15 % fill, about 5.5 kg and 420 hours with the load-carrying parts solid), this one only its drums (1.14 kg, 95 hours, no support, no warning) | estimated; drums sliced |

## Size

**522 x 562 x 381 mm, 218 parts and two setting pins, 52 plates** (the drawing before the reviews: 457 x 465 x 391 mm, 165 parts). One frame takes any model with up to 8 hidden units, 2 memory discs and 27 rows on 28 places: change the rings of the word drum, the strips of the look-up drum and the code plates. A smaller model leaves a feeler without pegs and a disc without bumps.

Where the size comes from (computed in [drum-print.md](drum-print.md) and [drum.md](drum.md)):

- **Diameters follow the number of places.** 28 places give a word drum of 164 mm, because each place needs room for two feeler positions at the rim. 24 places: 136 mm, look-up drum 88, code plate 216 instead of 247. 20 places: 110, 76 and 197.
- **The look-up drum is 126 mm only because it shares a frame laid out for 30 places;** 110 mm is the least at 28 places (margin 1.57), 100 mm works at 24.
- **Length follows the hidden units:** about 22 mm each, because the look-up drum carries three sets of pegs side by side. Each memory disc adds about 8 mm and 6 parts.

Only this frame is drawn. Frames fitted to smaller models are being drawn and compared in the round now under way.

**The fitted sizes above are too small for the look-up drum.** Found while the smaller models were trained, and computed again here: when the frame is fitted to the model and not shared, the margin "the row before stays beside the nub that is pushed" is 1.04 at 28 places, 1.09 at 24 and 1.21 at 20, and the sizing rule does not enlarge the drum for it. In the shared frame as drawn it is 1.81. By the trainer's estimate, not yet run, the look-up drum needs about 98 mm at 24 places and 82 at 20 instead of 88 and 76. The designer has it.

## What would make the whole machine better

The designer's ranked list after the sixth round. Savings are estimates unless marked; none of this is drawn yet.

| | lever | gain | cost or risk |
| --- | --- | --- | --- |
| 1 | lighter rings, hub and code plates: they are 2.6 of the 4.4 g m² the axle carries | up to 1.4 times the speed, or seven turns a word instead of ten | stiffness; the lock test (set 4) should come first |
| 2 | 24 places instead of 28 | the largest cut in size: drums of 136, 86 and 216 mm, about half the inertia | fewer rows, so a model trained for it: trained, and the poems lose words, not sense ([smaller drums](#smaller-drums)) |
| 3 | lighter sheets and frame | about 70 hours of printing | the simulation takes the frame as stiff |
| 4 | one memory disc instead of two | 17 mm, 12 parts | no refrains (the small tales need only one) |
| 5 | a smaller look-up drum | little: 110 mm at 28 places, 100 at 24 | none known |
| 6 | rings told apart by shape; the word hub in two halves only if the tall print fails | no swap possible; a failed print costs 13 hours, not 20 | the seam costs about 0.14 mm at the pegs |

Not on that list, and asked for now: a hub with a step for each ring, so that nothing is set with paper; and what one crank in place of two handles and a spin would cost.

## Open

- **The test pieces.** Until those are printed and pass, nothing here should be printed as a whole.
- **Three changes asked by the third reading** are not drawn yet: wider keys, a stop against a turned strip, and the notes in the test sheets.
- **No test set has feelers in it.** The sixth set is being drawn.
- **Speed:** one turn of the right handle a second is the pace, so a word takes about ten seconds of the right handle. At 1.5 the lock still finds its notch, but a key that carries alone has nothing in hand between its layers; with wider keys, 1.4 times.
- **Set by measure:** eight rings and the strips are brought to their places with paper rings, and two rings swapped write wrong words.
- **Chance depends on the hand.** If a person's spins vary by 0.2 of a turn, one row can be 91 % too likely; at 0.5 of a turn 1.4 % (computed). About one spin in six stops on a ridge between two notches and needs a nudge.
- **Two handles and a spin are not one crank.** Nothing stops a person from turning the left handle between words. One crank that does all three is a later step.
- **Friction and the stiffness of printed arms are estimates.** The click now only keeps a disc in its row while the axle is locked; the keys carry the axle through a read. One disc, the sleeve, the keys with their comb and the rocker are the print that would settle it.
- **Twice as many turns:** ten of the right handle a word, for a lighter handle (up to 20 N at a friction of 0.6, was 42).
- **Storing a word under the word before it** (`after`) passed as solids only on a larger drawing, before the last changes.
- **One tall print:** the hub of the word drum stands 198 mm high and takes 20 hours. The look-up drum no longer has one.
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

**A full stop that owns a row.** In the files above the end of a poem is "no row fits", and the machine cannot see that: the left handle would turn for ever. Replacements were trained in which the full stop has a row and some row always fits (0 exceptions in 20,000 poems, and in every state that can be reached at all):

| file | hidden / discs / places | good poems | different | good with an uneven spin (one side 1.4, 2.1 times as likely) |
| --- | --- | --- | --- | --- |
| `drum-tales-small-stop` | 7 / 1 / 28 | 99.8 % | 13,059 | 99.2 %, 96.6 % |
| `drum-tales-refrain-stop` | 8 / 2 / 28 | 99.2 % | 11,189 | 95.5 %, 77.0 % |

These are the files to build. An uneven spin makes their poems longer, never wrong: no wrong recall in any run. The rhymes file already had a row for the full stop; an uneven spin costs it up to 0.26 bits.

<a id="smaller-drums"></a>
**Smaller drums.** The diameters follow the number of places, so the tales were trained again for 24, 20 and 16 places, one disc, no refrains. All simulated, 20,000 poems each, scored a second time after the merge; no wrong recall and no state without an allowed row in any of them.

| file | hidden / discs / places | good poems | different | of 100 poems in a row, different | statements it can tell | words it keeps | good with an uneven spin (1.4, 2.1) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `drum-tales-small-stop` | 7 / 1 / 28 | 99.8 % | 13,059 | 97.5 | 270 | 6 adjectives, 7 creatures, 8 verbs, and while but | 99.2 %, 96.6 % |
| `drum-tales-small-stop-24` | 7 / 1 / 24 | 99.5 % | 13,594 | 96.3 | 165 | 5, 6, 7, and while | 98.1 %, 92.4 % |
| `drum-tales-small-stop-20` | 6 / 1 / 20 | 99.9 % | 11,406 | 91.3 | 96 | 4, 5, 5, and while | 99.5 %, 96.9 % |
| `drum-tales-small-stop-16` | 6 / 1 / 16 | 99.9 % | 8,977 | 85.9 | 45 | 3, 4, 4, and | 99.3 %, 90.7 % |

- **A smaller drum is easier to train, not harder.** With fewer creatures and verbs the hidden units have less to tell apart: at 28 places 1 of 24 new runs passed 95 %, at 20 places with six hidden units 3 of 6.
- **What is lost is words, not sense.** A statement is "lost wolf burns". At 20 places the machine tells 96 of them, and of a hundred poems in a row nine have been there before; at 24 places it reads like 28.
- **The cliff is between 20 and 16 places.** At 16 the poems are as correct as ever but there are four creatures, four verbs and only "and", and one poem in seven has been there before. It also saves little: the code plate does not get smaller below 20 places. That 96 statements are enough and 45 are not is a judgement; nobody has read them at the crank.
- **The other cliff is one hidden unit fewer:** six at 24 places passed 0 of 9 runs, five at 20 places 0 of 12.
- **Refrains still cost a second disc and a seventh hidden unit** at 24 or 20 places, and rows for "still" and "the" that are then missing for other words: 180 statements at 24 places, 75 at 20. No file is kept for those.
- **The trainer's pick is 20 places, six hidden units, one disc;** 24 places if there is room. Whether the machine around it is better is what the comparison of whole machines must show.
- Real rhymes do not get better on a smaller drum: 3.56 bits at 24 and at 20 places against 3.34 for counts, with five to ten words left without a row.

The whole table of runs, the word lists and ten unchosen poems of each are in [tools/train/drum/README.md](../tools/train/drum/README.md).

- **Seven feelers and one disc are enough** for tales without refrains, and the variety of the comb model is back. With refrains ("still the fox sings") it takes 8 feelers and 2 discs.
- **Training is a lottery at this size:** 2 of 12 runs of the shipped setting passed 95 % (37 to 98.3 %). Six hidden units passed once in nine runs; five and four never.
- **Rhymes on the same drum lose to counts:** 3.50 against 3.34 bits (0.16 worse, 95 %: 0.07 to 0.25). Ten hidden units and two discs do not help. The level score above needed 42 rows.
- **The chance start should count from a fixed place** and reach all 28 places: 3.49 bits on rhymes, against 3.71 for 11 steps from the newest word's row. On the tales the four rules tried are within 0.2 % of each other.
- **Not built, from counts only:** letting chance write the word on the asked disc directly, before the search, would be worth about 0.2 bits on rhymes with two discs. That would put the small drum at 3.28, just past counts.

**The machine as drawn** is one frame for all of these: 28 places, room for 8 feelers and 2 memory discs, an even chance start over all places. The tales with 7 feelers and 1 disc, the tales with refrains and the rhymes are each a set of drums for it.

## What to print first

Five sets, drawn and exported: `node tools/make-drum2-tests.mjs FOLDER` writes one file a plate and a list. How to work each set by hand, what passes and what to change if it does not: [drum-tests.md](drum-tests.md). Grams and hours are sliced; forces and limits are simulated.

| | print | parts | plastic, time | passes if |
| --- | --- | --- | --- | --- |
| 1 | fits: the coupon, a board with pegs, one gib, one wedge | 9 and the coupon | 58 g, 5 h | pegs slide at 0.15 mm of play a side; the gib goes in by hand and nothing rocks |
| 5 | strips: foot of the core with three slots, three short strips, the seam with its bow ties | 11 | 57 g, 6 h | a strip goes in with a finger and its peg tip moves less than 0.6 mm; a wrong strip stands out 3 mm; no step over 0.1 mm at the seam |
| 2 | sleeve, one disc, four keys, comb | 11 | 547 g, 32 h | the keys come out fully and go back 400 times, by the comb alone; with the keys out the disc turns less than 0.3 mm at its bore |
| 3 | rocker and barrel, on a bench of three sheets | 33 | 783 g, 59 h | no key sticks through 20 turns; the drag on the sleeve while the comb is pressed is 50 to 300 Nmm |
| 4 | one heart lever, the lock, and a wheel with four cups of 88 g that stands for the drums | 22 | 707 g, 43 h | at one turn of the handle a second the wheel comes back to its mark 50 times of 50 and the lock goes in without a knock |

In that order: 1 and 5 are cheap and stand alone; 2 to 4 build on each other, and their parts go into the machine later. **Set 4 matters most:** it asks whether the heavy axle stands still before the lock comes in, and says nothing without the weight in the cups. If set 1 fails, nothing else is worth printing with those settings. A sixth set, two feelers with a ring piece, the knife edge and the blade, is not drawn yet; the third reading wants it printed before the whole machine.

**What the third reading changes in these sets** (asked of the designer, not yet in [drum-tests.md](drum-tests.md)):

- **Sets 3 and 4:** clamp the bench to the table.
- **Set 4:** do not stop at one turn a second. With ordinary friction the bench will not fail even at 2 (0.34 of a row, simulated), so a pass says little about how near the edge is. Turn faster until it fails, note the pace, and run the machine at half of it. The weight is right: 4.50 g m² against 4.36 in the machine.
- **Set 2:** "no dent after 400 times" loads nothing. Hold the sleeve and hang 3.5 kg at 200 mm on the disc, in a row where one key carries.
- **Set 5:** the strips are 66 mm short, so length, warp and flange go untested. Print one full strip and measure it, and try a strip turned end for end.

## What becomes of the earlier machines

They stay in the app and in the files as studies. The grid with margin ([size.md](size.md)) is the fallback if the drum fails in print: 14 words fit on 295 x 303 mm, but that board has no crank, no picker and no memory.
