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

**After the seventh round there is a whole machine for each size of model, and the designer proposes to build the one with 24 places, 7 feelers and 1 memory disc** ([drum-variants.md](drum-variants.md)). The three changes the third reading asked for are drawn, and no part is set by measure any more. **A fourth independent reading of this round is in ([drum-review5.md](drum-review5.md)): by solids and by simulation it found nothing that would make the machine of 24 places, or that of 28, write a wrong word at one turn of the handle a second.** It says to print test sets 1, 5 and 6 for the 24-place machine now, and the whole machine only after all six. It also found the claimed speed limits too high, the handle too heavy at high friction, two parts that rub, and faults the checks cannot see; those are set out under the table, and an eighth round on them is under way. Nothing has been printed, and friction, stiffness and printer errors are still assumed.

| places / feelers / discs | 28 / 8 / 2 | 28 / 7 / 1 | **24 / 7 / 1** | 20 / 6 / 1 | |
| --- | --- | --- | --- | --- | --- |
| model | `drum-tales-refrain-stop` | `drum-tales-small-stop` | `drum-tales-small-stop-24` | `drum-tales-small-stop-20` | |
| poems | with refrains; 99.2 % good | 270 statements; 99.8 % | 165 statements; 99.5 % | 96 statements; 99.9 % | simulated |
| size, mm | 522 x 501 x 376 | 489 x 501 x 376 | 489 x 483 x 360 | 466 x 483 x 360 | solids |
| parts, plates | 211, 53 | 203, 44 | 199, 44 | 193, 36 | counted |
| tallest part, mm | 206 | 184 | 184 | 162 | solids |
| what the axle carries, g m² | 4.9 | 4.3 | 2.8 | 1.7 | solids |
| turns of the right handle a word | 10 | 10 | 8 | 8 | by design |
| limit of the lock, turns a second, designer | 1.95 | 2.15 | 2.1 | 2.75 | simulated; not a pace |
| the same by the reviewer, who also bends the lever between pivot and cam | 1.7 | 1.8 | 1.8 | 2.3 | simulated, soft end of the stiffness |
| the same with the lock 4 degrees early | 1.3 | 1.4 | 1.4 | 2.1 | simulated |
| right handle, friction 0.3 / 0.6 | 4 to 6 N / 14 to 22 N | | 6 to 9 N / 21 to 32 N | | estimated |
| pull at the grip that lifts the machine; that slides it | 25 to 29 N; 18 N | | 23 to 25 N; 15 N | | computed by the reviewer |
| plastic, printing | 5.7 kg, 350 h | 5.3 kg, 325 h | 5.0 kg, 300 h | 4.6 kg, 273 h | estimated from eleven parts sliced |
| least margin | 1.50 | 1.50 | 1.50 | 1.50 | computed |
| steps set by measure | 0 | 0 | 0 | 0 | 36 before |
| how far checked | every check | most; not what holds each part, nor taking apart | every check | **four small faults open** | |

A machine of 16 places, 6 feelers and 1 disc exists as sums only: its solids do not go together, and its poems are dull.

- **Why 24 places.** Against the largest machine: 12 parts and 9 plates fewer, an axle little more than half as heavy, two turns fewer a word, the same margins. It gives up the refrains, one disc and four rows of words. Below 24 places the machine hardly shrinks, because the sleeve and its keys need their room inside the discs, and the poems lose more: 96 statements at 20 places.
- **What is new in every size.** Each ring of the word drum stands on three stops of its own on the hub and passes the stops of the others through grooves: no paper, and two rings cannot change places. The strips of the look-up drum click into pockets and a cap with six springs holds them: no paper, and a strip turned end for end is refused in all 784 cases (solids). Keys 0.7 mm wider, two carrying in every row. The comb's push ends on a small collar instead of on a disc. Stiffer heart levers. A frame fitted to the drums instead of one drawn for 30 places.
- **What it costs.** The core of the look-up drum is one piece again: 206 mm high and 19 hours, beside the hub of the word drum with 198 mm and 20 hours (sliced; no support, no warning). The printability study had cut it in two; one piece saves seven parts, the bow ties and a seam. With eight turns instead of ten the handle is heavier: up to 32 N at a friction of 0.6, where the largest machine asks 22.
- **What did not work.** Lighter rings, hub and code plates gain an eighth, not the 1.4 times guessed before. 28 places with eight turns fail (limit 1.5, a cam pin at 26 to 27 N/mm²). Lighter sheets would save 0.3 kg and are not drawn.
- **Four checks were changed by the designer in this round,** and the reviewer is asked to judge each: the strength of a key now counts two keys, one taking two thirds; the control "lock 6 degrees early" runs at the limit instead of at 1.5; the spin check failed at 1.50 until the drag of the new collar was counted and now stands at 1.40, exactly on its line; flange and cap may overlap by 35 mm³.
- **What the lead ran.** The designer's whole check sequence for the largest machine (10 min 57 s) and for the one of 24 places (9 min 3 s): all pass. In it, taking the machine apart was not run on the 24-place machine though the log said so (the tool fell back to the largest); run by itself it passes too. The check that moves all solids through whole words is the designer's run only.

### The fourth reading, of this round

**It said: print sets 1, 5 and 6 for the machine of 24 places now, after laying two parts of set 6 on their sides; the whole machine only after all six sets, with set 4 failing no earlier than 1.8 turns a second and two rubs cut away** ([drum-review5.md](drum-review5.md)). The lead ran nine modes of the reviewer's tool again on both machines (`speed`, `handle`, `goal`, `frame`, `rings`, `strips`, `springs`, `tests`, `table`); all match the report.

- **Right words at one turn a second: yes, both sizes.** 17,740 words read off the solids of the 24-place machine and 59,962 off the largest, none wrong. At one turn a second the axle stands 0.09 of a row beside its notch when the lock comes (0.13 in the largest), where the lock goes in untouched up to 0.41 and into a wrong notch from 0.5 (simulated, worst friction). Nine groups of cams moved 4 degrees early and late do no harm (solids).
- **The claimed limits are too high.** The designer's check bends the heart lever only from cam roller to heart roller, as if it were clamped at the cam; the 56 mm from pivot to cam bend as well. With that the limit is 1.8 turns a second at 24 places and 1.7 at 28, and 1.4 and 1.3 if the lock comes 4 degrees early. With the designer's stiffness the reviewer's simulation gives 2.2 and 1.9, so the two simulations agree and only the lever differs. The reviewer's third reading had the same gap, so what it said above one turn a second was too kind. **One turn a second stays the pace.**
- **The handle: 9 N is fine, 32 N is not.** At a friction of 0.6 the 24-place machine would need up to 32 N, but it lifts off the table at 23 to 25 N at the grip and slides from 15 N (computed; it weighs 5.2 kg). A hand used to that force would not feel the stop at the end of a poem. Grease the cams, clamp the feet, measure in set 3; if the crank needs more than 15 N, take ten turns at 24 places too.
- **The new shapes hold up.** Rings and strips refuse every wrong way tried (solids). A ring stop 0.2 mm off leaves a margin of 1.39 and 0.3 mm leaves 1.34, so "1.53 if true to 0.2 mm" was too kind, but it is no knife edge (computed). If the cap's springs go slack nothing falls out; but the slide pulls the look-up drum through those springs, which was in no sum (with a fifth of their force left the drum stands 0.11 to 0.16 mm behind). The core in one piece slices without warning: 184 mm and 16 hours at 24 places, 206 mm and 19 hours at 28; the slicer profile had no height limit set and then refuses anything over 200 mm.
- **The fitted frame.** The margin fault the trainer found is cured: 2.07 at 28 places, 2.39 at 24. Two rubs are new at 24 places (solids): the left arm of bar R touches its own cam for a third of a turn, and the lift lever passes 0.05 mm over the left cam and the finger of the left handle. Neither writes a wrong word; both want 0.5 mm cut away.
- **The four changed checks.** Key strength counting two keys is half a moved goalpost: counting one, it holds at one turn a second and has no reserve at 1.5 by the designer's torque. The control at the limit is honest. The spin check is honest physics but sits on its line at 28 places (1.33 to 1.39 over four draws); it is clear at 24. The allowed overlap of flange and cap is honest but cannot see a missing spring.
- **Checks that fell back to the largest machine without saying so:** taking apart (found by the lead), the second throw of 200 machines, and the controls of the margins. The reviewer ran the first two for 24 places; both pass.
- **Planted faults:** of 12 new ones, the check of what holds each part saw 2, and all the designer's checks together 7. Seen by none: one cap spring missing, all missing, the cap missing, the collar of the axle missing, roller pins half as thick.
- **Is 24 / 7 / 1 the right choice? Sound, with a caveat.** Size, parts and what the axle carries agree with the table in all six sizes. Against 28 it wins on parts and weight, but it is hardly safer in speed (1.8 against 1.7). The machine of 20 places has real reserve (2.3, and 2.1 with the lock early) and its four faults are small; what speaks for 24 is what it can tell, 165 statements against 96. **If set 4 fails under 1.5 turns a second, go to 20.**
- **One crank:** a differential does what is claimed on a held row, but it puts the whole torque on the finger of the left handle in every word (34 N at friction 0.3, 120 N at 0.6; computed), and when both sides are free the search starts before the lock is shut. A cam that locks one side at a time would be better. After a first print.

### The third reading, of the round before

**It said: ready for the test sets after three small changes, and not to be printed whole even when those pass** ([drum-review4.md](drum-review4.md)). The reader who failed the first two drawings found nothing that would make it write a wrong word at one turn of the handle a second if it is built as drawn. The lead ran five of the seven modes of the reviewer's tool again (handle, keys, strips, speed, feelers); every figure agrees with the document. The two long ones (the shifted plan, the new planted faults) are the reviewer's run only.

The three changes, and what the seventh round did with each:

1. **Keys 0.7 mm wider.** The weak point of a key is not its flank but shear at its bore, and since the keys were laid flat that shear runs between the layers: 16 N/mm² at one turn a second and 24 at 1.5, where a published test gives about 25.7 for PLA (the reviewer read a summary of it, not the paper). Wider keys give 12 and 18; the whole check sequence passed on the reviewer's copy. **So the pace is one turn a second, and 1.5 is not a limit to rely on.** *Drawn: keys 1.5 mm wide, and now two of them carry in every row; 16 to 17 N/mm² at 1.5 turns a second if one takes two thirds.*
2. **A stop against a strip turned end for end.** A strip in a wrong slot refuses in all 756 cases, but turned round it goes into every slot and the flange still goes on, because the middle ring can slide aside. That row would then read wrong. Holding the middle ring in its place cures it. *Drawn otherwise: the core is one piece and has no middle ring; a turned strip is refused in all 784 cases by the designer's check.*
3. **Clamp the bench of test sets 3 and 4 to the table.** It weighs 2.4 kg and tips at about 4 to 5 Nm; a read asks for peaks of 5 to 10. *Written into the test sheets, with the other notes.*

Why not whole after the test sets: they test the memory and the fits, but not the feelers, and the feelers choose the word. A sixth set with feelers, blade and rings should come first. *It is drawn: 20 parts, 436 g, 40 hours.* What the reviewer trusts least: friction, the strength between layers in the keys, and whether eight feelers lean and fall as drawn.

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

**Still weak, after the third reading** (in italics: what the seventh round did):

- **One key alone.** In 16 of 28 rows a single key carries the axle through a read. See change 1 above. A fifth or seventh key would share the load but breaks pieces off the code plates, which would have to be drawn anew. *Two keys now carry in every row with four keys, by wider keys and stiffer levers.*
- **A strip turned end for end** fits everywhere (change 2). And a strip's depth is set by its left end on the gear face; the flange presses only the longest one. That strips differ by 0.05 mm in length is a guess: at 0.15 the margin along the axle is 1.44, not 1.50. Warp of a strip is in no sum. *The sprung cap now presses every strip, with 0.35 mm of give; warp is still in no sum.*
- **Set by measure, but no knife edge.** A careful person reaches about 0.1 to 0.15 mm with paper rings (estimated). At twice the allowed error the margins are 1.45 for the rings and 1.44 for the strips: the 1.5 is lost, not the word. The reviewer proposes a printed stick with eight steps, printed lying like the carriage, in place of calipers. *Neither: rings on their own stops, strips clicked in. The margin of 1.53 now rests on the stops printing true to about 0.2 mm on a standing hub.*
- **Two rings swapped write wrong words,** and only their dots tell. Code plates and the cams A and B cannot be swapped unnoticed after all: one of each pair refuses. *Rings can no longer be swapped either.*
- **The spin is braked more than counted.** The comb pushes disc A against the right sheet, which adds 75 to 120 Nmm to a brake of 75 to 150 (computed): a flick goes about half as far. No wrong word comes of it. *The push now ends on a collar at a small radius.*
- **The holds check is still partly a list.** Its loosened rule is sound (330 of 330 feelers would go to the wanted side). But of eleven new planted faults it saw four, and all checks together nine. Missed by all: a strip without its tongues, and keys 1 mm too low. *Both are now caught: each strip is moved alone, and the flank the keys cover is measured.*
- **The shifted plan:** each of nine groups of cams moved 2 and 4 degrees both ways gave no new touch in 36 runs. The look is blind to some cams in one direction: a control of 14 degrees showed in 10 of 18 runs only.

**The drums after the printability study.** The owner said the drums looked hard to print, and the study agreed for the look-up drum ([drum-print.md](drum-print.md)): seven staves with free-standing pegs, up to 33 loose pieces in a layer. What the designer took from it:

| | as it was | now |
| --- | --- | --- |
| look-up drum | hub of 206 mm, seven staves with standing pegs (3.4 to 3.9 hours each, about 8,000 retractions) | in the sixth round a core in two pieces of 116 and 89 mm with neck, middle ring and four bow ties; **since the seventh one piece of 206 mm again** (19 hours, sliced without warning), to save those seven parts. **28 numbered flat strips printed lying**. A peg lies in its layers and breaks near 80 N instead of 18 (computed). A strip in a wrong slot stands out 3 mm. Margins 1.50 along the axle and 1.54 sideways |
| word-drum hub | 198 mm, needed support because a slope was drawn upside down | **stays one piece,** slope turned, no support, 20 hours. Split in two it reaches only 1.40 to 1.43 |
| eight rings on each other | their stacked height was in no sum (it would give 1.30) | each ring 0.1 mm lower and set by measure: 1.52. Fins over the whole ring width, as the study proposed, do not fit past the cams of the left handle |
| both drums, sliced | 94 hours, 1.09 kg, support under one hub | 95 hours, 1.14 kg on 17 plates, no support and no warning |

Making the strips showed an older fault: a peg of the row before stood too near the nub of a feeler that is being pushed (1.7 mm of way for a sum of 2.3), and 73 of 212 feelers jammed in the first drum of strips. The nub is cut back and the pegs are 8.6 mm wide: margin 1.81.

**Now under way:** an eighth round by the designer on what the fourth reading found: the bending of the lever in the load check and the limits that follow, the handle force at 24 places, the two rubs, checks that take the named machine, the faults no check saw, and the sheets of sets 4 and 6.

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

**The designer's own results for the largest machine as it stands follow** (run again by the lead after the seventh round: 10 min 57 s, all pass; the machine of 24 places passes the same list). They are right as far as they go.

**The first drawing (264 parts) fails.** Its checks left out the play of parts on their square axles. With that play counted, 191 of 200 simulated machines write a wrong word at the assumed errors ([drum-review.md](drum-review.md)). Do not print it.

**The second drawing, as it stands, is the whole machine: 211 parts and two setting pins** for 28 words on 28 places, with 8 feelers and 2 memory discs, carrying the model `drum-tales-refrain-stop`. Parts that must keep an angle are one piece or held by dogs far from the middle; every part is stopped along its axle; the frame is tied by rods with shoulders; the word is searched at rest.

| | result | how |
| --- | --- | --- |
| margins | 1.5 or more with every play counted, with one exception. Most are set by the program, which enlarges a part until 1.5 is reached, so they cannot fail; of those that follow from other choices the lowest are 1.50 (a feeler sliding between its walls) and 1.53 (a peg of the word drum under its feeler, with the rings on their stops) | computed from the error budget |
| the exception | a feeler swinging down between pegs has 1.01 times the worst sum. A touch there rubs but does not change the row read | computed |
| 200 machines, 30 words, search included | 0 wrong at 1 and 1.5 times the assumed errors, 1 at 2 times, 40 at 2.5 times, 154 at 3 times (with 24 places: 0, 0, 0, 37, 157). Errors are thrown per part and per cause. **The reviewer's throw gives 2 to 4 at 2 times** in both machines | simulated, geometry only |
| the same, a tip's errors thrown as one number | 0 at 1.5 times, all 200 at 2 times. How errors are grouped decides the result at 2 times | simulated |
| it writes what the model writes | 0 words wrong in 5,005, against a second reading of the model; the two smaller models likewise | simulated |
| solids against the model | a bump, peg or hollow wherever the model wants one, 1,204 places; five altered copies are all noticed | solids |
| reading as solids | every feeler leans as the model says (672 looked at); 2,000 searched words end at the right row | solids |
| the parts do not run into each other | all solids through 3 words in steps of a twentieth of a turn: no unwanted contact (the designer's run) | solids |
| what holds each moving part | 229 movers at 3,368 moments of a word (208 at 2,755 with 24 places): each is stopped by the part the plan names; the planted faults are all noticed, the two that got past the reviewer among them | solids |
| a read at speed | the discs do not slip, and the lock finds its notch up to 1.95 turns of the right handle a second (2.1 with 24 places) at the worst friction tried. (The fourth reading corrects these to 1.7 and 1.8: part of the lever's bending was left out.) With the lock 6 degrees earlier, as it once was, the axle is 0.42 to 0.85 of a row off at that limit | simulated from estimated stiffness |
| assembly | every part comes off along its axle, one at a time; none can move more than 1.5 mm | solids |
| right handle | 4 to 6 N at friction 0.3, 14 to 22 N at 0.6 (with 24 places and eight turns: 6 to 9 and 21 to 32 N) | estimated |
| left handle | about 1 N | estimated |
| strength | at 1.5 turns a second the pins and webs carry up to 22 N/mm², one of two keys 16 to 17 between its layers if it takes two thirds (PLA: about 50 along the layers, about 26 between them) | computed |
| turns for a word | 10 of the right handle; of the left one 7.5 on average with refrains, 4.3 for the tales without, 2.0 for the rhymes; 27 at most. With 24 places: 8 and 4.0, 23 at most | simulated over 5,000 words each |
| printing | 53 plates, 16 solid and 37 light; about 5.7 kg and 350 hours. **An estimate** from eleven parts sliced one by one; no machine of this round was sliced whole. The estimate of the round before (430 hours) was cruder |estimated; eleven parts sliced |

## Size

**522 x 501 x 376 mm, 211 parts and two setting pins, 53 plates for the largest machine; 489 x 483 x 360 mm, 199 parts, 44 plates for the one proposed** (the drawing before the reviews: 457 x 465 x 391 mm, 165 parts). Since the seventh round every model stands on a frame worked out for its own drums. Models of 28 places with up to 8 feelers and 2 discs can still share the largest frame: only rings, strips and code plates change.

Where the size comes from (computed; [drum-variants.md](drum-variants.md), [drum-print.md](drum-print.md)):

- **Diameters follow the number of places,** but only down to 24. The hollows of the hearts must stay 32.5 mm from the axle, because sleeve and keys lie inside; so discs, code plates and sheets are the same at 24, 20 and 16 places, and only the drums get lighter.
- **The look-up drum has a radius of 58.5, 54 and 49.5 mm for 28, 24 and 20 places.** That is more than the sums of an earlier round said: the fault the trainer found in fitted frames (a margin of 1.04 to 1.21 where 1.5 is asked) is cured by a larger drum, and the line now stands at 2.07 or more (computed again by the lead for 28 and 24 places in the check sequence).
- **Length follows the feelers:** about 22 mm each, because the look-up drum carries three sets of pegs side by side. Each memory disc adds about 8 mm and 6 parts.
- **Wedges and caps are the largest group of parts left:** more than 50 in the machine of 24 places.

## What would make the whole machine better

The list of levers from the sixth round, and what the seventh made of each ([drum-variants.md](drum-variants.md)):

| lever | what was guessed | what came of it |
| --- | --- | --- |
| lighter rings, hub and code plates | up to 1.4 times the speed | **an eighth.** They are thin walls already. Stiffer heart levers did more: the limit went from 1.5 to 1.95 turns a second at the same weight (simulated by the designer; 1.7 by the reviewer's count), at the price of higher forces |
| 24 places instead of 28 | the largest cut in size | **the proposal.** An axle of 2.8 instead of 4.9 g m², eight turns a word instead of ten, 12 parts fewer. The frame shrinks by 33 x 18 x 16 mm only |
| lighter sheets and frame | 70 hours of printing | **not drawn:** about 0.3 kg. The frame is at least 35 times stiffer than the levers it holds (estimated by hand) |
| one memory disc instead of two | 17 mm, 12 parts | part of the proposal: no refrains |
| a smaller look-up drum | a little | **the other way:** it had to grow for a margin that the sums had missed |
| rings told apart by shape | no swap possible | **drawn,** with stops instead of steps: nothing is set by measure, and no two rings can change places |
| fewer turns a word | seven instead of ten | **eight, at 24 places and fewer.** With 28 places eight turns fail |

**One crank in place of two handles and a spin** (a sketch with costs, not drawn): a differential could drive both sides from one crank, because the stops already decide which side may move. About 16 to 20 more parts, 35 to 45 mm more length, and the turns add up: 12 a word at 24 places. The spin would stay by hand. The main risk is the moment of handover, when both sides are free or both blocked. The designer would do it after a first print; it hangs on the right end sheet and changes no other part. The fourth reading adds: a differential gives both sides the same torque, so the finger of the left handle would take all of it in every word, and with both sides free the search would start before the lock is shut; a cam that locks one side at a time would be better.

## Open

- **The test pieces.** Until those are printed and pass, nothing here should be printed as a whole.
- **What the fourth reading asked for is not drawn yet:** honest limits, a lighter or better held handle, two rubs cut away, and checks that see a missing spring, cap or collar.
- **Two tall prints,** 206 and 198 mm, about 20 hours each. Versions in halves exist, with more parts and a seam.
- **The stops of the rings** must print true to about 0.2 mm on a standing hub; **the springs of the cap** stay bent for good, and how printed springs keep their force is in no sum.
- **Speed:** one turn of the right handle a second is the pace, so a word takes about ten seconds of the right handle. The limit of the simulation is 1.7 turns a second in the largest machine and 1.8 with 24 places by the reviewer's count, 1.3 and 1.4 if the lock comes early; the designer's 1.95 and 2.1 left out part of the lever's bending. None of these is a pace. With eight turns a word takes about eight seconds of it.
- **Chance depends on the hand.** If a person's spins vary by 0.2 of a turn, one row can be 91 % too likely; at 0.5 of a turn 1.4 % (computed). About one spin in six stops on a ridge between two notches and needs a nudge.
- **Two handles and a spin are not one crank.** Nothing stops a person from turning the left handle between words. One crank that does all three is sketched and costed above, for after a first print.
- **Friction and the stiffness of printed arms are estimates.** The click now only keeps a disc in its row while the axle is locked; the keys carry the axle through a read. One disc, the sleeve, the keys with their comb and the rocker are the print that would settle it.
- **Turns against force:** ten of the right handle a word in the largest machine (up to 22 N at a friction of 0.6), eight in the proposed one (up to 32 N, which is more than it takes to lift the machine off the table: see the fourth reading).
- **Storing a word under the word before it** (`after`) passed as solids only on a larger drawing, before the last changes.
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

Six sets, drawn and exported: `node tools/make-drum2-tests.mjs FOLDER drum-tales-small-stop-24` writes one file a plate and a list, for the machine of 24 places; without the name, for the largest. How to work each set by hand, what passes and what to change if it does not: [drum-tests.md](drum-tests.md). Grams and hours are sliced for the largest machine (the smaller takes two plates fewer); forces and limits are simulated.

| | print | parts | plastic, time | passes if |
| --- | --- | --- | --- | --- |
| 1 | fits: the coupon, a board with pegs, one gib, one wedge | 9 and the coupon | 61 g, 5 h | pegs slide at 0.15 mm of play a side; the gib goes in by hand and nothing rocks |
| 5 | strips: foot of the core with three slots, three short strips and one whole one, the end of the core with flange and sprung cap | 8 | 126 g, 12 h | a strip clicks in with a finger and stays; a wrong strip stands out 3 mm; the whole strip turned end for end goes into no slot, and is as long as the list says within 0.15 mm |
| 6 | **two feelers over two rings,** with blade, knife edge and a short carriage | 20 | 436 g, 40 h | the carriage stops where the printed table says in all 112 places (28 rows, four ways to lean); a pushed feeler stays, and comes back 50 times of 50 |
| 2 | sleeve, one disc, four keys, comb | 11 | 554 g, 32 h | the keys come out fully and go back 400 times; with 3.5 kg hung 200 mm from the axle no key cracks or whitens |
| 3 | rocker and barrel, on a bench of three sheets, clamped to the table | 33 | 769 g, 57 h | no key sticks through 20 turns; the drag on the sleeve while the comb is pressed is 50 to 300 Nmm |
| 4 | one heart lever, the lock, and a wheel with four cups (49 g each for 24 places, 100 g for 28) that stands for the drums | 22 | 713 g, 43 h | at one turn of the handle a second the wheel comes back to its mark 50 times of 50; then faster until it fails, which should be at 2 or more |

In that order: 1 first, and stop if it fails. 5 and 6 stand alone; **6 is the set that chooses a word,** and the one the third reading asked for. 2 to 4 build on each other, and their parts go into the machine later. **Set 4 decides the pace:** run the machine at half the speed at which it fails. The reviewer's notes on the sets (clamp the bench, a load on a key, a whole strip, faster until it fails) are all in the sheets now, and the fourth reading found them taken as meant.

**What the fourth reading wants changed in the sets,** not yet done: in set 6 the short knife edge and the rods are set to print standing (58 and 89 mm high on a small foot, with slicer warnings) and should lie, as in the machine. Set 6 notices a ring one row round or pegs 7 mm short, but not a ring 8 mm aside or pegs 5 mm short, so passing it shows the principle and not the margin; three measures are to be added. The pace table of set 4 is for ten turns a word: with eight, one turn a second is a crank turn in 8 seconds, not 10. With 49 g in each cup set 4 stands for the 24-place machine exactly (2.80 against 2.79 g m²), and should fail near 1.8 turns a second in the worst case (simulated).

**What no set shows:** the look-up drum in motion with its gears and slide (so no set has a peg of the look-up drum pushing a feeler over), all feelers at once, the force of the lift cam, the search with pawl and lock, the sprung cap after months, and wear.

## What becomes of the earlier machines

They stay in the app and in the files as studies. The grid with margin ([size.md](size.md)) is the fallback if the drum fails in print: 14 words fit on 295 x 303 mm, but that board has no crank, no picker and no memory.
