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

**The reworked second drawing has passed an independent reading: as drawn, and turned at no more than one turn of the handle a second, it would write correct words, as far as solids and simulation can tell** ([drum-review3.md](drum-review3.md)). The reader is the one who had failed both earlier drawings, and found nothing left that stops it in slow use. It is the proposal as a drawing to print test pieces from. It is not yet a drawing to print whole: two small faults are to be cured first, and friction, stiffness and printer errors are still assumed. Nothing has been printed. Earlier rounds are in [drum.md](drum.md), [drum-review.md](drum-review.md) and [drum-review2.md](drum-review2.md).

**What the second reading found** (the lead ran its tests for A to D again; they give the same):

| | finding | cure | how sure |
| --- | --- | --- | --- |
| may stop it | **A.** The lock starts to close 1 to 2 degrees before a read has settled. At 1.5 turns a second the axle can be 0.88 of a row beside its notch while the wedge comes in, with room for 0.41: a jam is expected. At 1 turn a second it is 0.29 at worst | close the lock 6 degrees later (0.34 at 1.5 turns a second); the whole shifted plan is not tested yet | simulated |
| may stop it | **B.** The comb pushes the keys out only to 0.67 to 0.78 of their way. They still couple, on less face, and above a friction of 0.5 a key can lock itself | ledges 1.05 mm longer (worked on a copy), a flatter slope, grease | solids |
| may stop it | **C.** The look-up drum goes on in three wrong places, not one: 26, 40 and 66 teeth round. Each gives another word in about 9 searches of 10. Rings, some code plates, cams and levers can be swapped; only marks tell | two fat teeth at uneven distance | solids |
| may stop it | **D.** Turned back against its guard, the left handle is half a degree from blocking the axle again | a narrower gap | solids |
| unpleasant | discs can be set only after a quarter turn of the right handle; a weak flick barely turns the braked drum; the keys print upright, 116 mm high on 29 mm²; 82 parts must be set solid by hand | manual, plates sorted by fill | solids, simulated |
| check | the new check of what holds each part can be fooled: it saw none of six new planted faults (keys that nothing pushes, a missing bolt, a missing bearing, one key of four left out) | move each key against its comb; test parts that stand still | solids |
| holds | 59,962 words read off the pegs of three models: 0 differ. Of the twelve findings of the review before: eight cured, one cured up to 1 turn a second, three partly | | solids, simulated |

At twice the assumed errors 6 to 8 of 200 simulated machines write a wrong word (counted over 1,000), most often by stopping at a forbidden word when the carriage hangs askew in its hinge. Lowering the first line of the search by 0.3 mm brings that to 5 to 6. At 1 and 1.5 times: 0 of 300.

**The round under way** cures A to D, repairs the check, and exports five sets of test pieces ([What to print first](#what-to-print-first)).

**The drums are the hardest parts to print as drawn** ([drum-print.md](drum-print.md), a study made after the owner said so). They are built from parts, but two of those are hubs about 200 mm tall, 17 and 21 hours each, and the seven staves of the look-up drum carry free-standing pegs: up to 33 loose pieces in a layer and about 8,000 retractions a stave. Rings, sleeve and discs are easy. In resin the drums are the wrong parts: only the keys are worth making there.

| | parts | tallest | hours, kg | least margin at the pegs |
| --- | --- | --- | --- | --- |
| both drums as drawn | 22 | 206 mm | 94, 1.09 | 1.50 |
| **recommended: hubs in two short halves, rings as now, 28 peg strips printed lying** | 57 | 116 mm | 102, 1.19 | 1.40, with joint terms that are guesses; three small changes are named to bring it back to 1.5 |
| flat cage of 84 strips on discs and square bars | 108 | 44 mm | 138, 1.45 | 1.09 |

Sliced and computed; no support needed in the recommended set. The designer is asked to draw it, on the condition that 1.5 is kept; otherwise the word-drum hub stays one tube and only the strips are taken. Two finds apply in any case: a slope drawn upside down is the only reason the hub needs support, and the stacked height of eight rings is missing from the sums.

**What the review before had found, and what the rework did about it:**

| | what the review found | the rework | how sure |
| --- | --- | --- | --- |
| stopped it | the pawl of the search held the axle from turning back, and about 9 words in 10 need a read that turns back; the memory was then lost without a sign | a bank holds the pawl 3.4 mm clear while the left handle rests; the axle turns back a full row | solids |
| stopped it | the heavy axle was dragged through a read by a click and slipped above one turn of the handle in 5 to 12 seconds | four keys join discs and axle by shape during a read, and the gear is lower (ten turns a word, was five). No slip at 0.5, 1 and 1.5 turns a second, friction 0.15 to 0.6; without the keys it slips 14 rows | simulated from estimated stiffness |
| stopped it | gears, code plates and staves went on in 80, 28 and 7 ways, unmarked | keys of unequal width: every wrong position refuses to go together, except the look-up drum half a turn round, which only marks show | solids |
| stopped it | fits of 0.05 mm a side without bevels | 0.15 mm a side, then tightened by tongues, wedges and gibs; bevels on the first layer | computed |
| might stop it | thin webs, latches falling by a thousandth of a newton, a cam far from its bearing, twist of the programme shaft | webs are forks of 2.6 mm (16 N/mm² at most); a bar presses the latches down; a bearing beside the cam; a solid shaft of 18 mm | computed from estimated forces |
| unpleasant | no row for the full stop; uneven spins; mistakes of the hand | models with a full-stop row; a brake on the spin (likeliest side 1.07 to 1.37 times the mean); a guard that stops the wrong handle and turning back | simulated, solids |

**Why the designer's checks did not see the faults:** they put each part where the plan says it is and asked whether parts collide. They did not ask what pushes a part there. A new check does: it pushes each of 72 moving parts a little, at about 2,400 moments of a word, and names what stops it. It found five more real faults, now cured, and the five faults the reviewer had planted (hook cut off, a gear touching no tooth, and so on) now all fail the suite. It is still too blunt, see above.

**The designer's own results for the reworked drawing follow.** They are right as far as they go.

**The first drawing (264 parts) fails.** Its checks left out the play of parts on their square axles. With that play counted, 191 of 200 simulated machines write a wrong word at the assumed errors ([drum-review.md](drum-review.md)). Do not print it.

**The second drawing, reworked, is the whole machine: 190 parts** for 28 words on 28 places, with 8 feelers and 2 memory discs, carrying the model `drum-tales-refrain-stop`. Parts that must keep an angle are one piece or held by dogs far from the middle; every part is stopped along its axle; the frame is tied by rods with shoulders; the word is searched at rest.

| | result | how |
| --- | --- | --- |
| margins | 1.5 or more with every play counted, with one exception. Most are set by the program, which enlarges a part until 1.5 is reached, so they cannot fail; the lowest that could have failed is 1.51 | computed from the error budget |
| the exception | a feeler swinging down between pegs has 1.04 times the worst sum. A touch there rubs but does not change the row read | computed |
| 200 machines, 30 words, search included | 0 wrong at 1, 1.5 and 2 times the assumed errors, 43 at 2.5 times, 178 at 3 times. Errors are thrown per part and per cause. **The reviewer's throw gives 5 to 7 at 2 times** and 65 to 90 at 2.5 times | simulated, geometry only |
| the same, a tip's errors thrown as one number | 0 at 1.5 times, all 200 at 2 times. How errors are grouped decides the result at 2 times | simulated |
| it writes what the model writes | 0 words wrong in 5,005, against a second reading of the model; the two smaller models likewise | simulated |
| solids against the model | a bump, peg or hollow wherever the model wants one, 1,204 places; five altered copies are all noticed | solids |
| reading as solids | every feeler leans as the model says (672 looked at); 2,000 searched words end at the right row | solids |
| the parts do not run into each other | 190 solids through 6 words, 1,402 positions: no unwanted contact | solids |
| what holds each moving part | 72 parts at about 2,400 moments: each is stopped by the part the plan names; eleven planted faults are all noticed | solids |
| a read at speed | the discs do not slip up to 1.5 turns of the right handle a second. **The lock, though, comes in too early for 1.5: the reviewer's limit is 1 turn a second** (finding A) | simulated from estimated stiffness |
| assembly | every part comes off along its axle, one at a time; none can move more than 1.5 mm | solids |
| right handle, 120 mm | 3 to 5 N at friction 0.3, 13 to 20 N at 0.6; about 10 N for a moment at speed | estimated |
| left handle | about 1 N | estimated |
| gear teeth | 10 N/mm² at 1.5 turns a second (PLA breaks near 50) | computed |
| turns for a word | 10 of the right handle; of the left one 7.5 on average with refrains, 4.3 for the tales without, 2.0 for the rhymes; 27 at most | simulated over 5,000 words each |
| printing | 48 plates, 3.6 kg, 325 hours at 15 % fill; the slicer warns on 16 plates, and four parts need a little support. With the 82 parts that carry load printed solid: about 5.5 kg and 420 hours (estimated) | sliced |

## Size

**519 x 562 x 381 mm, 190 parts** (before the rework: 457 x 465 x 391 mm, 165 parts). One frame takes any model with up to 8 hidden units, 2 memory discs and 27 rows on 28 places: change the rings of the word drum, the staves of the look-up drum and the code plates. A smaller model leaves a feeler without pegs and a disc without bumps.

| hidden units / discs | length along the axles | parts | plates | kg |
| --- | --- | --- | --- | --- |
| 7 / 1 | 488 mm | 181 | 42 | 3.4 (estimated) |
| **8 / 2, as drawn** | 519 mm | 190 | 48 | 3.6 (sliced) |
| 10 / 2, 30 places | 565 mm | 193 | 51 | 3.9 (estimated) |

The two other rows were not drawn again: they are the figures from before the rework with its 62 mm, 25 parts, 7 plates and 0.6 kg added.

Each hidden unit costs about 22 mm of length, because the look-up drum carries three sets of pegs side by side. Ten is the most with drums in one piece on a 256 mm bed.

## Open

- **Findings A to D of the second reading,** and the test pieces. Until those are printed nothing here should be printed as a whole.
- **Speed:** one turn of the right handle a second is the limit, so a word takes at least ten seconds of the right handle.
- **Chance depends on the hand.** If a person's spins vary by 0.2 of a turn, one row can be 91 % too likely; at 0.5 of a turn 1.4 % (computed). About one spin in six stops on a ridge between two notches and needs a nudge.
- **Two handles and a spin are not one crank.** Nothing stops a person from turning the left handle between words. One crank that does all three is a later step.
- **Friction and the stiffness of printed arms are estimates.** The click now only keeps a disc in its row while the axle is locked; the keys carry the axle through a read. One disc, the sleeve, the keys with their comb and the rocker are the print that would settle it.
- **Twice as many turns:** ten of the right handle a word, for a lighter handle (up to 20 N at a friction of 0.6, was 42).
- **Storing a word under the word before it** (`after`) passed as solids only on a larger drawing, before the last changes.
- **Tall prints:** the two drum hubs stand 198 and 206 mm high, 21 and 17 hours each.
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

- **Seven feelers and one disc are enough** for tales without refrains, and the variety of the comb model is back. With refrains ("still the fox sings") it takes 8 feelers and 2 discs.
- **Training is a lottery at this size:** 2 of 12 runs of the shipped setting passed 95 % (37 to 98.3 %). Six hidden units passed once in nine runs; five and four never.
- **Rhymes on the same drum lose to counts:** 3.50 against 3.34 bits (0.16 worse, 95 %: 0.07 to 0.25). Ten hidden units and two discs do not help. The level score above needed 42 rows.
- **The chance start should count from a fixed place** and reach all 28 places: 3.49 bits on rhymes, against 3.71 for 11 steps from the newest word's row. On the tales the four rules tried are within 0.2 % of each other.
- **Not built, from counts only:** letting chance write the word on the asked disc directly, before the search, would be worth about 0.2 bits on rhymes with two discs. That would put the small drum at 3.28, just past counts.

**The machine as drawn** is one frame for all of these: 28 places, room for 8 feelers and 2 memory discs, an even chance start over all places. The tales with 7 feelers and 1 disc, the tales with refrains and the rhymes are each a set of drums for it.

## What to print first

The reviewer's order ([drum-review3.md](drum-review3.md)). The plates for these sets are being exported; the coupon exists ([coupon.md](coupon.md)).

| | print | passes if |
| --- | --- | --- |
| 1 | the coupon, one gib and one wedge | a fit of 0.15 mm a side slides |
| 2 | a slice of the sleeve, one disc, four keys, the comb | with a finger on the comb the keys come out fully and go back, 200 times, dry and greased; the disc then turns less than 0.3 mm at its bore |
| 3 | add the rocker and its barrel | the drag on the sleeve is 50 to 300 Nmm (a weight on a thread shows it); no key sticks |
| 4 | one heart lever with its roller, and the lock | a disc turned by the roller stops in its notch at one turn a second, with a flywheel of 4.5 g m² on the sleeve. Without that weight the test says nothing |
| 5 | two feelers, a ring, the knife edge, the blade | the blade slides in its slots and a feeler falls back by its own weight |

## What becomes of the earlier machines

They stay in the app and in the files as studies. The grid with margin ([size.md](size.md)) is the fallback if the drum fails in print: 14 words fit on 295 x 303 mm, but that board has no crank, no picker and no memory.
