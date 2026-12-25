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

**After ten rounds of drawing and seven independent readings there is a whole machine for each size of model, and the one proposed to build has 24 places, 7 feelers and 1 memory disc** ([drum-variants.md](drum-variants.md)): 212 parts, 511 x 490 x 378 mm, about 5.5 kg and 324 hours of printing (estimated), ten turns of the right handle a word. No part is set by measure. **The tenth round is the last on paper.** It cured the one fault that stopped the machine being put together (the shaft of the search did not pass through its own cams), and what is still open is listed under [Open](#open) with what each cure would cost. **The next step is seven sets of test pieces,** under [What to print first](#what-to-print-first). The lead ran the designer's whole check list again on 28, 24 and 20 places: all pass. **The closing reading ([drum-review8.md](drum-review8.md)) says: all seven test sets for 24 places may be printed as they stand; on paper nothing is known that stops the machine being put together or makes it write a wrong word at one turn a second; besides the test prints nothing in the drawing stands between it and the whole machine.** Drawing ends here. Nothing has been printed, and friction, stiffness and printer errors are still assumed. The table below is of the tenth round; the rounds and readings follow it, newest first.

| places / feelers / discs | 28 / 8 / 2 | 28 / 7 / 1 | **24 / 7 / 1** | 20 / 6 / 1 | |
| --- | --- | --- | --- | --- | --- |
| model | `drum-tales-refrain-stop` | `drum-tales-small-stop` | `drum-tales-small-stop-24` | `drum-tales-small-stop-20` | |
| poems | with refrains; 99.2 % good | 270 statements; 99.8 % | 165 statements; 99.5 % | 96 statements; 99.9 % | simulated |
| size, mm | 546 x 503 x 378 | 511 x 503 x 378 | 511 x 490 x 378 | 487 x 490 x 378 | solids |
| parts, plates | 224, 55 | 216, 49 | 212, 46 | 206, 35 | counted; twelve spare rings to choose from not counted |
| tallest part, mm | 216 | 192 | 192 | 169 | solids |
| what the axle carries, g m² | 5.1 | 4.5 | 2.9 | 1.8 | solids |
| turns of the right handle a word | 10 | 10 | 10 | 10 | by design |
| limit of the lock, turns a second, designer, levers as plates | 2.0 | 2.25 | 2.75 | 3.7 | simulated; not a pace; the second column is of the eighth round |
| the same by the reviewer's tool | 2.0 | | 3.0 | 3.6 | simulated, soft end of the stiffness |
| the same with the lock 4 degrees early | 1.6 | | 2.4 | 3.0 | simulated |
| right handle with its bearings, friction 0.3 / 0.6, soft to stiff arms | 3 to 5 N / 14 to 22 N | | 3 to 5 N / 14 to 22 N | 4 to 6 N / 16 to 25 N | computed by the designer; rollers under the pinion reckoned at a friction of 0.1, which is a guess (36 N if they stick) |
| the same by the reviewer's sum, stiff arms | 23 N at 0.6 | | 5 N / 22 N | 22 N at 0.6 | computed; run by the lead for 24 places. 36 N if the rollers stick |
| cam rims under their rollers at 1 / 1.5 turns a second, N/mm² | 84 / 117 | | 72 / 85 | 68 / 76 | simulated push, computed pressure; play at its worst |
| the same by the reviewer's sum, greased; dry | 66 / 79; 83 / 97 | | 55 / 67; 71 / 82 | 47 / 57; 62 / 71 | solids and simulated; friction 0.15 to 0.3, and 0.6 |
| can be put together | yes: 215 pairs | | yes: 186 pairs | yes: 171 pairs | solids: every part that sits on another passes over an end of it (`fit`, new; 0.04 mm counts). In the ninth round the shaft of the search did not |
| pull at the grip that lifts the machine; that slides it | 25 to 29 N; 18 N | | 23 to 25 N; 15 N | | computed by the reviewer for the seventh round |
| pull at the grip that twists the machine on the table | 10.6 N | | 9.7 N | 9.0 N | computed by the reviewer, table friction 0.3; the designer has about 10. 6.7 N on a slippery table, 16.8 on a rubber mat |
| cam rims B and M while writing, dry and stiff, N/mm² | 93 to 100 | | 91 to 93 | 91 to 93 | computed by the reviewer on measured solids; 49 to 54 at a friction of 0.3 |
| plastic, printing | 6.1 kg, 369 h | 5.7 kg, 344 h | 5.5 kg, 324 h | 5.1 kg, 296 h | estimated from eleven parts sliced |
| least margin | 1.50 | 1.50 | 1.50 | 1.50 | computed |
| steps set by measure | 0 | 0 | 0 | 0 | one ring of seven is chosen for each of two rows, the thickest that goes in; two measured rings in the ninth round, 36 parts before the eighth |
| how far checked | every check | most; not what holds each part, nor taking apart | every check; seven test sets sliced | every check; seven test sets sliced | |

A machine of 16 places, 6 feelers and 1 disc exists as sums only: its solids do not go together, and its poems are dull.

- **Why 24 places.** Against the largest machine: 12 parts and 9 plates fewer, an axle little more than half as heavy (2.9 against 5.1 g m²), a limit of 2.75 turns a second against 2.0, the same margins and the same ten turns a word. It gives up the refrains, one disc and four rows of words. Below 24 places the machine hardly shrinks, because the sleeve and its keys need their room inside the discs, and the poems lose more: 96 statements at 20 places.
- **What is new in every size.** Each ring of the word drum stands on three stops of its own on the hub and passes the stops of the others through grooves: no paper, and two rings cannot change places. The strips of the look-up drum click into pockets and a cap with six springs holds them: no paper, and a strip turned end for end is refused in all 784 cases (solids). Keys 0.7 mm wider, two carrying in every row. The comb's push ends on a small collar instead of on a disc. Stiffer heart levers. A frame fitted to the drums instead of one drawn for 30 places.
- **What it costs.** The core of the look-up drum is one piece again: 216 mm high in the largest machine and 192 mm with 24 places, beside the hub of the word drum with 207 and 184 mm (solids; sliced for 24 places: 16 hours each, no support). The printability study had cut the core in two; one piece saves seven parts, the bow ties and a seam. The slicer must be told the height of the printer: with no entry it assumes 200 mm and refuses the core of the largest machine.
- **What did not work.** Lighter rings, hub and code plates gain an eighth, not the 1.4 times guessed before. Eight turns a word: at 28 places they fail, and at 24 places, where the seventh round had drawn them, they ask 28 N at the handle at a friction of 0.6 and bring a lever corner to 25 N/mm² at 1.5 turns a second (computed); ten are drawn now. Lighter sheets would save 0.3 kg and are not drawn.
- **Checks the designer changed in the seventh and eighth rounds** are listed with their reasons in [drum.md](drum.md); the fourth reading judged those of the seventh and the fifth those of the eighth (both below).

### The closing reading, of the tenth round

**All seven test sets for 24 places may be printed as they stand. On paper the reviewer knows of nothing that stops the machine being put together, at 24, 28 or 20 places, and of nothing that makes it write a wrong word at one turn a second. Besides the test prints, nothing in the drawing stands between it and the whole machine** ([drum-review8.md](drum-review8.md); the new trials are modes of `tools/review8.mjs`). What remains open is what only plastic can say. The lead ran the reviewer's `table`, `grip`, `cord` and `leave` for 24 places again; they give the figures of the report. Nothing has been printed.

- **It comes apart** at 24, 28 and 20 places: every part comes off alone except the three known ones, which need an arm swung by 2 degrees; the shaft of the search leaves in one pull (solids). Finer than that, 156, 164 and 155 pairs of a part in a hole were moved against each other: only the five cheeks that snap on are held, as drawn.
- **Right words.** 17,740, 19,281 and 15,145 words read off the solids at 24, 28 and 20 places, none wrong. A word from every place of the drum at 24 places: nothing cuts but a spring and two wedges that should.
- **The cures of the tenth round hold.** Shaft of the search cured in all three sizes; its end is bent with 11 N/mm² at 20 N on the left handle (computed). Tooth of the catch 22.6 N/mm², where 42 were. No part is set by measure; with a chosen ring no machine jams, and with all parts 0.1 mm too high the rows are too long in 0.4 % of machines, where it was 29 %. The rollers go in on the bench as written and stay in.
- **The dry handle: 22.3 N at 24 places, 23.0 at 28, 22.3 at 20** by the reviewer's sum, where the designer has 22 and 25. Over 10 N in 13 % of a word that stores.
- **The designer is right that the machine twists before it slides:** from 9.7 N at the grip with 24 places, 10.6 with 28, 9.0 with 20, at a table friction of 0.3 (computed). 6.7 N on a slippery table, 16.8 on a rubber mat, 13.1 with 2 kg more. The 15.8 N of earlier readings was the wrong limit. Greased and at one turn a second the handle asks 5 to 6 N, so the machine stands by itself; dry and stiff, turned slowly, up to a friction of 0.44; at 22 N it wants a clamp or a hand on the frame. It turns away, it does not tip. The reviewer would put it on a mat.
- **The changed write made two things worse, neither a stop.** Writing dry and stiff now presses the rims of cams B and M with 91 to 100 N/mm², where 80 to 91 were, more than any read and more than the 85 at which plastic may begin to flow (estimated); at a friction of 0.3 it is 49 to 54. And lever B leaves its disc only 1.75 degrees of the programme before the window for the spin opens, 17 degrees of the handle, where 57 were: a hand that spins early meets the roller and the drum stops. No wrong word comes of it (estimated). Spin only in the window.
- **Unchanged:** rims while reading (55 and 67 N/mm² greased at one and 1.5 turns a second with 24 places, 71 and 82 dry), the limits of 3.0, 2.0 and 3.6 turns a second (2.4, 1.6 and 3.0 with the lock 4 degrees early), and the small touches with the cams 4 degrees early or late.
- **What the new check `fit` does not see.** It tries no roller, cheek or latch on its pin, and a bore with a slit is no hole to it: it passed the faulty shaft of the ninth round once every bore had a slit. The reviewer's `pins` tries most of what it leaves out and finds nothing in this drawing; it is not in the check list.
- **Test sets.** Sets 1, 5 and 6 are the same files byte for byte, and the whole folder came out identical when made again. All ten changed or new plates slice. **One pass mark of set 7 was too strict:** rollers as good as reckoned need about 240 g on the cord with the other bearing greased, not 170, and would have failed the mark of 200. The sheet now says: grease the other bearing; under 300 g good, up to 850 g keep the rollers, above that the greased bush (corrected by the lead in [drum-tests.md](drum-tests.md)).
- **With no ring the cams press harder than the designer wrote:** 13 % at A and B and 28 % at the memory cams, not 12 % for all. So put a ring in; the reviewer takes back its earlier "leave them out".
- **Not looked at by the reviewer:** the designer's whole check list and the check of all solids through words (the lead ran both), the planted faults after the last change to lever B, a word from every place at 28 and 20, the test sets for 20 places beyond three plates, rollers standing askew, heat, a frame that gives when leaned on, the weights and hours of the whole machine, and the models with 16 places and with 24 places and 2 discs.
- **The reviewer's own mistakes,** as it tells them: the 15.8 N limit in two readings; "leave out the rings"; and first test copies for `fit` that were badly made and thrown away.

### The tenth round

**The last round on paper. The shaft of the search goes through its cams, no part is set by measure, the tooth of the catch is wide enough, and the dry right handle needs 22 N instead of 47. A dry machine still cannot be turned without holding it** ([drum.md](drum.md), [drum-tests.md](drum-tests.md), [drum-variants.md](drum-variants.md)). The lead ran the designer's whole check list again on 28, 24 and 20 places and the reviewer's shaft, take-apart and stop trials on the new drawing; the figures below are from those runs unless said. The closing reading, above, has read this round.

- **Shaft of the search.** Its round ends are 4.5 mm in radius instead of 5, as thick as the square is wide, and the holes in the sheets with them. All six parts on it pass over both ends, at 24, 28 and 20 places (solids, the reviewer's `fits`). In its bearings 0.8 N/mm² at 20 N on a stopped left handle (computed by the designer).
- **A check that would have seen it.** `fit` takes every pair where one part goes through a hole of another (186 at 24 places, 215 at 28, 171 at 20), pushes it over both ends and counts 0.04 mm as in the way: none fails. On the drawing of the ninth round it names the six parts of the search shaft, and two more faults nobody knew: the crank pin of the left handle 0.08 mm too thick for its hole, and a corner of bar M 0.16 mm in the windows of the memory levers. Both are cured. The reviewer's take-apart with whole solids takes all but three parts off at 24 places (run by the lead; at 28 and 20 by the designer's run), and those three come off when an arm is swung by 2 degrees.
- **Rings to choose from.** Seven rings a row, 0.4 to 1.6 mm, marked by notches; the thickest that lets a ruler touch both shoulders is the right one. No caliper, and with no ring the cams press 12 % harder and nothing jams. Both rows have 0.4 mm more room: if every part prints 0.1 mm high, 1 to 4 machines in 1,000 are too long with no ring, where it was 29 in 100 (simulated with the reviewer's tool, the designer's run).
- **Tooth of the catch.** 12.5 mm wide instead of 7.5: 22 N/mm² with bending and shear at 30 N on the handle, in the designer's sum and in the reviewer's tool (22.6). Faces of tooth and step 25, shaft 21, wheel tooth 24, where 25 is allowed.
- **The dry right handle: 22 N, where 47 were.** The discs are written over 27 degrees of the programme instead of 24 and more slowly at first, which takes 47 to 30 N with no new part; ten printed rollers under the pinion take 30 to 22 N. With stiff plastic: 5 N at a friction of 0.3, 8 at 0.4, 13 at 0.5, 22 at 0.6 (25 at 20 places); greased about 2 N (computed). **The friction of 0.1 at the rollers is a guess:** if they stick it is 36 N, worse than before, so a plain bush of the same size is drawn too, and test set 7 asks the plastic.
- **The machine twists on the table from about 10 N at the grip** (computed, table friction 0.3): the hand pulls 210 mm beside the middle of the machine, so it turns before it slides. Readings before this one counted only sliding straight on, from 16 N. Wider feet do not help; 2 kg more give 12.5 N, a rubber mat about doubles it. So a dry machine of stiff plastic can be turned unheld up to a friction of about 0.45; above that it wants its clamp or the other hand on the frame. **Grease stays a must, the two bearings of the right handle first.**
- **Further steps for the handle, reckoned and not drawn:** a crank of 150 mm, 18 N, with stop, shaft and wheel a quarter stronger; a click a quarter weaker, 17 N, whose holding margin falls from 1.8 to 1.3; disc B and the memory disc stored one after the other, 12 N, for which the reads would have to go faster; the last two together, 9 N.
- **Checks.** The rim of each cam is measured on 36 rays instead of four; each cam is held against the line it was drawn from; the force check measures wheel, shaft and tooth on the solids; pairs that are meant to touch have a limit in mm³. All 13 faults the reviewer planted in its sixth reading are noticed, the five that nothing had seen among them (the designer's run, made before its last change to lever B and not repeated; the lead did not run it).
- **What the lead ran.** The whole list for 28, 24 and 20 places: all seven groups pass, no problem line. Words by the pegs: 5,036 at 24 places, none wrong. 200 machines at twice the assumed errors: 1, 0 and 0 write a wrong word. Spin: 1.38, 1.21 and 1.26, where 1.4 is allowed. Cam rims: 72 and 85 N/mm² at most at one and at 1.5 turns a second with 24 places, 84 and 117 with 28, 68 and 76 with 20, as before. Near parts at 28 places: one pair between 0.2 and 0.3 mm (the carriage and a strip of the look-up drum), listed and within what is asked. The check that moves all solids through three words in steps of a twentieth of a turn, for 24 places: 212 parts at 892 places, no unwanted contact. The reviewer's take-apart at 24 places: all but the three named parts come off.
- **What it cost.** Eleven parts more in every size (ten rollers and a washer), 1 mm of length, about 0.1 kg at 24 places and 1 to 2 hours. Ten turns a word, the least margin of 1.50 and the limits of 2.75, 2.0 and 3.7 turns a second are unchanged.
- **Test sets.** Seven now. Sets 1, 5 and 6 for 24 places are the same files, byte for byte (the designer's comparison). Eight plates of sets 2, 3 and 4 changed and were sliced again. **Set 7 is new:** the shaft of the search with its cams, the shaft of the right handle with pinion, rollers and bush, and the rings; 41 parts, 2 plates, 221 g, 21 hours. **The seven sets for the fallback of 20 places go together and slice:** 26 files, 2.7 kg, 192 hours.
- **What went wrong on the way,** as the designer tells it: its first wider write made cam M cut 30 mm³ into an arm; the shoulder of the pinion first blocked the assembly; lever B dropped 1.4 mm after its cam and drops about 1 mm now; the depth on which the feet stand was given 50 mm too large in earlier rounds (416 mm at 24 places, not 468); and the whole list ran out of memory in one process and runs as seven now.

### The sixth reading, of the ninth round

**All six test sets for 24 places may be printed as they stand. The five faults of the fifth reading are cured on 24, 28 and 20 places. One older fault was found that nobody had seen: the shaft of the search cannot be put through its own cams** ([drum-review7.md](drum-review7.md); the trials are modes of `tools/review7.mjs`). The lead ran the reviewer's `fits` on all three sizes and its `stop`, `grip`, `rows`, `apart` and `apart2` for 24 places; they give the figures of the report. The tenth round, above, has drawn the cures. Nothing has been printed.

- **The shaft of the search.** Its middle is 9 mm square; the two ends that turn in the sheets are round with a radius of 5 mm. All six parts on it have bores 9.3 mm square, and each must pass over one end or the other: the end is 0.34 mm too big on three sides (solids; all three sizes; in the drawing since the second half was first drawn). The designer's take-apart check sees no contact under 0.8 mm and said that everything comes apart. Taken apart with whole solids, 17 parts stay stuck behind this shaft; with the ends cut to the outline of the middle everything comes off (24 places only; the last three parts once the reset arm is swung by 2 degrees). No test set contains this shaft.
- **The two rings set by measure are a refinement, not a need.** Left out, the rims of cams A and B are pressed 8 % harder and those of the memory cams 16 %; nothing jams. Printed as drawn without measuring, at least one does not go in in 82 % of machines whose parts print 0.05 mm too high (4,000 machines by chance; the errors are estimated). Cut to a measured gap and then 0.2 mm too thick, the end sheet does not seat: the one mistake that hurts. **The reviewer would print stepped rings of 0.4 to 1.2 mm and take the thickest that goes in, with a ruler across the shoulders of the rods and no caliper.** In 29 % of machines whose parts all print 0.1 mm too high the rows are too long with no ring at all; set 1 should measure the height of a coupon.
- **The tooth of the catch** takes 567 N at 30 N on the handle. The designer's 20 N/mm² is shear alone; with bending it is about 42, where good plastic breaks near 50 (computed; the limit estimated). It holds, by a fifth. Shaft 22 to 25, wheel tooth 24, arm 7 to 8 N/mm². 3 mm more width would halve the bending.
- **The right handle.** The designer's figures for what would lower the dry 50 N are right (the reviewer has 47 as drawn and 40, 36, 30, 26 and 17 for the designer's 42, 37, 32, 28 and 18). Missed and cheap: a third of the force is lost in the two bearings of the handle's own shaft, and grease on those alone gives 31 N; a crank of 150 mm instead of 120 gives 37, both 25 (computed; room for a longer crank not looked at). Turned dry in stiff plastic the handle stays under two thirds of what slides the machine up to a friction of 0.36, and the machine slides from 0.42. **Grease is a must is a fair end,** and those two bearings come first.
- **Test set 3 cannot tell friction from stiffness.** Under 85 Nmm on its thread (110 g) the machine may be turned dry, over 125 Nmm (160 g) not. Better: lay one printed face on another and tilt until it slides; 20 degrees is a friction of 0.36, 23 is 0.42, 31 is 0.6.
- **Cam rims.** The designer's sum is the stricter one. The reviewer's own, with the play at its worst: with 24 places 55 N/mm² at most greased and 71 dry at one turn a second, 67 and 82 at 1.5; with 28 places 66 and 83, and 79 and 97; with 20 places 47 and 62, and 57 and 71 (solids and simulated). Writing dry reaches 82 at 24 places and 91 at 28. So 24 places is good at one turn a second and probably at 1.5; 28 is good at one and at its limit at 1.5 when dry. A bright track on a printed rim is to be expected; only one deeper than a layer edge is a fault.
- **The changed cam law made nothing worse.** 17,740, 19,281 and 15,145 words read off the solids at 24, 28 and 20 places, none wrong. Limits 3.0, 2.0 and 3.6 turns a second; with the lock 4 degrees early 2.4, 1.6 and 3.0 (2.3, 1.5 and 2.8 before). Levers clear their discs as before. With the cams 4 degrees early or late only small touches show, as in the eighth round.
- **What the checks do not see.** Of 13 faults planted at 24 places, five are seen by nothing: a groove in the rim of cam A where a read brakes (the rim is measured on four rays only), cam A 0.4 mm low where the roller goes in (no check compares a cam with its law), the programme wheel 20 mm wide and the tooth of the catch 5 mm wide (the force check takes its sizes from the plan, not from the solids), and a heart roller running into its own cap. Every pair the near-parts check excuses does belong on its list. The check that moves all solids through words was not run on the planted copies.
- **Putting together.** The closer rows of cams and the thicker programme shaft are no trouble. The second wedge of the tie at the post of the slide must go in before lever A.
- **Test sets.** Sets 1, 5 and 6 are the same files, byte for byte, as in the eighth round. The ten changed plates of sets 2, 3 and 4 all slice. Plate 1 of set 3 draws a warning of low bed adhesion: brim for the whole plate. The 52 g cups, the pace table and the pass marks of set 4 hold (simulated).
- **Not done by the reviewer:** the take-apart for 28 and 20 places (only the shaft was looked at there), room for a longer crank, the strength of planed shaft ends, test sets for 28 and 20.
- **The reviewer's own slips,** as it tells them: it had never taken the machine apart before this reading; a first sum for the twisted shaft and a first trial of the rows were wrong and were thrown away.

### The ninth round

**The designer took in the fifth reading. Guard, fork, stop and cam rims are cured in the drawing; the dry right handle is not, and two rings are now printed to a measured gap** ([drum.md](drum.md), [drum-variants.md](drum-variants.md)). The lead ran the designer's whole check list again on 28, 24 and 20 places (all pass) and the reviewer's guard, fork and handle trials on the new drawing. The sixth reading, above, has read this round.

- **Guard and slide lever.** The eye of the slide lever is 7.5 mm instead of 9, and lever and post stand 1.5 mm further left. Nearest now 2.77 mm with 24 places and 3 mm or more with 28 and 20, where 0.00, 0.34 and 0.79 were (solids, the reviewer's tool, run by the lead).
- **Fork of the slide.** Its tines follow the rim of the flange and no longer the number of places: it holds the look-up drum by 2.99, 3.02 and 3.46 mm with 24, 28 and 20 places (1.02, 1.96, 2.59 before; solids, the reviewer's tool, run by the lead).
- **Stop of the right handle.** Reckoned for ten turns and for 30 N on the handle: 556 N at the tooth. Tooth 7.5 mm instead of 5, programme shaft 19.5 mm square instead of 18, its wheel 23.5 mm wide instead of 20: arm 16, tooth 20, shaft 23, wheel tooth 24 N/mm², where 25 is allowed (computed by the designer; the reviewer's own sum still has the old sections written in).
- **Cam rims.** 6 mm wide at cams A and B and 3.6 mm at the memory cams, instead of 2.3; rollers of A and B 10 mm in radius instead of 8; a gentler way in for the roller at the end; and the play of cams and levers along their shafts down from 1.0 and 1.5 mm to 0.4. A new check gives the pressure under each roller with cam and lever at opposite ends of their play: **at one turn a second 72 N/mm² at most with 24 places, 84 with 28, 70 with 20; at 1.5 turns a second 85, 117 and 77** (simulated push, computed pressure). The aim was 85 at 1.5 with 24 places. The same sum on a rim of 2.3 mm gives 146, so it is stricter than the reviewer's. What the plastic bears there is still the reviewer's estimate of 85 to 100.
- **The largest machine misses that aim at 1.5 turns a second** (117 and 105). It stays a machine for one turn a second.
- **Two rings set by measure.** The low play depends on one ring at the end of the row of cams and one at the end of the row of levers. Each is printed as thick as its measured gap less 0.1 mm (drawn 0.83 and 0.8 mm). They are the only parts set by measure, where the eighth round had none. Left out, the cams wander up to 1 mm and the rims carry less. The sixth reading, above, would replace them by a set of stepped rings and no caliper.
- **The right handle stays heavy when dry.** With the bearings in the designer's sum: 9 N at a friction of 0.3 and 50 N at 0.6 with stiff arms at 24 places (48 at 28, 55 at 20); the reviewer's sum, run by the lead on the new drawing, gives 7.5 and 48. The machine slides from 16 N and lifts at 23 N. The designer reckoned what would lower the 50 N and drew none of it: a bearing on both sides of the pinion, 42; a click a quarter weaker, 37 (tried in the eighth round and taken back); disc B and the memory disc stored one after the other, 28, for which one turn of the programme has no room; all three, 18. **So grease is a must unless test set 3 shows low friction, and the clamp is for the first turns, hand-tight.**
- **Checks.** The near-parts check names both sides of every pair it excuses, looks at two words and along the axles, and moves each cam 0.2 mm in its fork. It found two more faults, both cured: the gear between the drums touched the cap of the pointer (0.5 mm now), and the shaft of the search stood 0.05 mm from lever A (0.3 now). The seven planted faults that no check had seen are each seen now, by the designer's run of the check functions on the reviewer's copies; the lead did not run that part.
- **What it cost.** Each machine is 13 to 14 mm longer (10 mm for the cams, 3.5 for the wheel), has two parts more and about 0.2 to 0.3 kg and 10 hours more. Limits of the simulation: 2.75 turns a second at 24 places, 2.0 at 28, 3.7 at 20.
- **Test sets.** Sets 1, 5 and 6 for 24 places are the same bodies as in the eighth round, by the designer's file-by-file comparison. Sets 2, 3 and 4 changed and were sliced again. Each cup of set 4 takes 52 g instead of 49.
- **What went wrong on the way,** as the designer tells it: its first sum for the rims counted a small cheek as a guide and came out too kind; the first full run at 24 places failed on the shaft of the search and on a control that looked too seldom.
- **What the lead ran on this drawing.** The whole check list for 28, 24 and 20 places: all pass, no problem line. 200 machines at twice the assumed errors: 1, 0 and 0 wrong. Spin: 1.38, 1.21 and 1.26, where 1.4 is allowed. Near parts: none under 0.3 mm at 24 places. The reviewer's guard, fork and handle trials: the figures above. The check that moves all solids through three words in steps of a twentieth of a turn, for 24 places: 201 parts at 892 places, no unwanted contact.

### The fifth reading, of the eighth round

**It said: print test sets 1, 5 and 6 for the machine of 24 places as they now stand; between this drawing and the whole machine stand sets 2, 3 and 4 and five things to cure** ([drum-review6.md](drum-review6.md)). The lead ran its trials of the guard, the fork, the handle, the stop and the cams again, the first two on all three sizes; every figure agrees with the report. The rest is the reviewer's run.

What it confirmed:

- **Right words.** Read off the solids at one turn a second: 17,740 words at 24 places, 19,281 at 28 and 15,145 at 20, none wrong.
- **The deeper levers are real.** The reviewer's own plate agrees with the designer's within 5 % (about 30 mm for 1 N at a plastic of 1 N/mm², lever A, 24 places). Its simulated limits are 3.0 turns a second at 24 places, 2.0 at 28 and 3.6 at 20, so the designer's 2.75 is on the careful side. The levers clear their discs by at least 1.46 mm in every place the two can take, not only in those of a word (solids), and print flat.
- **The 0.25 mm beside each cam survives** the play of cams and levers along their shafts (solids).
- **The spin check is honest** as a mean of five draws. The largest machine passes by the thickness of the line (1.39 of 1.4; three of twelve single draws over). Grease on the collar and pads of the word axle would spoil it in every size (1.33 at 24 places, 1.58 at 28, at a friction of 0.1; simulated), so those stay dry.
- **20 / 6 / 1 is cured on paper** and is the easiest of the three to turn. For its lift and for the right handle not turning back the reviewer relied on the designer's log.
- **28 / 8 / 2 can still be built, but not first, and only at one turn a second.** At 1.5 it has nothing left. Build 24 first; 28 only when set 4 with the weights for 28 has failed no earlier than 2 turns a second.

What it found:

1. **The guard of the handles passes the eye of the slide lever at a hair, 24 places** (solids). At turn 7.45 of a word they stand 0.00 to 0.06 mm apart, and under 0.5 mm for 1.2 turns. The cam pushes the guard in by shape, so in a print it would rub or make the handle hard. 28 places have 0.34 mm, 20 have 0.79. The new check of near parts could not see it, because its list of pairs that are meant to touch excuses the slide lever against everything.
2. **The fork of the slide holds the look-up drum by 1.02 mm at 24 places** (solids). The same fault was found and cured at 20 places, but the longer tines were switched on only below 24. 28 has 1.96 mm, 20 has 2.59.
3. **Dry and rough, the right handle needs about 48 N, not 22** (computed). The short formula left out the bearings; the pinion hangs outside its bearing with about 280 N on it. The machine slides from 16 N and lifts at 23 N, so dry and rough it cannot be turned by hand unless clamped. At a friction of 0.3 it needs 7.5 N. **Grease is a must; the clamp is for the first turns.** The ledge for the clamp can be used, hand-tight, with a clamp of 80 mm throat.
4. **The stop of the right handle takes twice what the drawing says** (computed). The check still reckoned five turns a word. At 20 N on the handle the tooth takes 371 N and 19.5 N/mm², not 185 N and 10; at 30 N it is over the 25 allowed.
5. **The rims of the cams are the most pressed places of the machine** (computed; the limit is estimated). Under their rollers: 69 to 79 N/mm² at one turn a second at 24 places, 102 at 1.5; 86 and 113 at 28. PLA is taken to begin to flow at 85 to 100 under such a contact. Thinning the rims from 2.7 to 2.3 mm in the eighth round cost only 8 % of that. If cam and lever stand at opposite ends of their play, one turn a second already comes to about 100. So: stay at one turn a second, and look at the rim of cam A after set 4.
6. **Six planted faults that no check saw:** cam A back at 2.7 mm, cam B at 1.2 mm, lever A 1.2 mm deeper, the stops of one ring half a millimetre off, a cheek of a cam roller left out, a tie 2.6 mm thicker. The check of near parts is good but its list is too wide: six entries excuse a part against everything.
7. **Set 6** now catches a ring set aside and a leaning feeler by its three measures, but not pegs 3 or 5 mm short. Writing down where the carriage stands at its three steps (drawn -2.3, -8.6 and -14.8 mm, each within 1) catches those, with no reprint. **Set 1** wants a brim on its plate 1 as well. Sliced again after the cam change: set 1 60 g and 5 h, set 5 110 g and 10.7 h, set 6 390 g and 34 h, set 4 686 g and 41 h.

Not done by the reviewer: the whole-word check on the planted copies, taking the machine apart, slicing sets 2 and 3 again, test sets for 20 or 28 places. One slip it reported: a process search of its own paused a trial of the lead's for a minute or two; the trial was resumed and finished, and its results are not affected.

**What was then asked of the designer for the ninth round (above):** to give the guard and the fork at least 0.5 and 2.5 mm in every size, to put the bearings into the sum for the handle and look for what lowers it, to reckon and strengthen the stop for 30 N, to lower the pressure on the cam rims, to narrow the list of the near-parts check until the six planted faults are seen, and to add the notes on grease, brim and measures to the steps.

### The eighth round

**The designer took in the fourth reading. The machine of 24 places stays the proposal, now with ten turns a word; the machines of 28, 24 and 20 places all pass the whole check list** ([drum.md](drum.md), [drum-variants.md](drum-variants.md)). The fifth reading, above, has read this round.

- **Levers.** The reviewer was right: the load check had bent a heart lever only from its cam to its heart roller. Each lever is now worked out as a flat plate from its solid. Lever A of the seventh round bends 68 mm for 1 N at a plastic of 1 N/mm² (24 places), not 37. It is drawn deeper on the side of the drum, with its corner rounded: 30 mm, and 35 at 28 places. Limits of the simulation at the worst friction tried: 2.75 turns a second at 24 places, 2.0 at 28, 3.45 at 20.
- **Ten turns at 24 places.** Eight asked 28 N at the handle at a friction of 0.6 and brought a lever corner to 25 N/mm² at 1.5 turns a second. With ten turns and a crank of 120 mm instead of 105: 4 to 6 N at a friction of 0.3 and 14 to 22 N at 0.6 (computed). The foot under the handle has a ledge for a clamp.
- **The handle is still not safe from a rough, dry machine.** By the reviewer's trial on the new drawing (run by the lead) the 24-place machine weighs 5.4 kg, slides on the table from 16 N at the grip and lifts from 23 N. So 22 N stays under what lifts it but over what slides it: grease the hearts and cams, or clamp the foot.
- **Rubs.** Both are cut clear. A new check looks at every pair of parts that move against each other and lists any that come within 0.3 mm across the axles; 0.2 is asked. It found two more rubs at 28 places and one near miss, all cured. Late in the round it turned out that every cam stood only 0.05 mm off the fork it runs in; now 0.25 mm on each side, so the cams are 2.3 mm thick instead of 2.7.
- **Checks that take the named machine.** Every part of the check list now gets the model, and every log begins with the machine it is about.
- **Faults nobody saw.** The check of what holds each part now also moves rings, flange and cap along the axle and asks what must press and bear. Of the reviewer's 12 planted faults it sees 10 where it saw 2; the other two are refused by the checks of marks and of solids, so all 12 are noticed where 7 were. The lead ran the reviewer's trial again: 10 of 12 seen by this check, the two missed being the stops of one slot left out of the look-up core and a feeler turned round. That the other checks refuse those two is the designer's run only.
- **Tired springs.** The 0.13 mm by which slack springs let the look-up drum hang back are in the sum along the axle. The feelers stand 23.4 mm apart instead of 22.2 to keep that margin at 1.5, which makes each machine about a centimetre longer.
- **20 / 6 / 1, the fallback,** is cured of its four small faults and of two more that came to light, and has been through the whole list. No test set has been sliced for it.
- **The largest machine has little reserve.** At 1.5 turns a second its pins and lever corner carry 22 to 24 N/mm² where 25 is allowed, a key that carried everything alone 28, and the spin check stands at 1.39 where 1.4 is allowed (1.21 at 24 places). At one turn a second a key alone carries 18.
- **What went wrong on the way,** as the designer tells it: the first deeper levers cut up to 1,100 mm³ into the discs in some words and still passed the check of one word, so there is now a check of every lever against its disc from every place of the drum. At 20 places a threshold was lowered for an hour to let a weak fork pass; that was taken back and the fork made longer.
- **Checks the designer changed:** the spin check takes the mean of five draws and rubs the collar at 11 mm radius instead of 13; the load check reports a key carrying everything alone and limits the stress in the lever's corner. Reasons are in [drum.md](drum.md); the fifth reading found them honest.
- **What the lead ran on this drawing.** The designer's whole check list for 28, 24 and 20 places: all pass (about 40 minutes with the three running side by side). The reviewer's speed trial: limits of 3.0 turns a second at 24 places and 2.0 at 28, and 2.3 and 1.5 with the lock 4 degrees early, the same as the designer reports. The reviewer's frame trial: the two rubs are gone, and the nearest parts it lists stand 0.33 mm apart. The reviewer's handle trial: the figures above. The check that moves all solids through three words in steps of a twentieth of a turn, for 24 places: no unwanted contact (18 minutes).

### The fourth reading, of the seventh round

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

**The designer's own results for the largest machine as it stands follow** (run again by the lead after the eighth round: all pass; the machines of 24 and of 20 places pass the same list). They are right as far as they go.

**The first drawing (264 parts) fails.** Its checks left out the play of parts on their square axles. With that play counted, 191 of 200 simulated machines write a wrong word at the assumed errors ([drum-review.md](drum-review.md)). Do not print it.

**The second drawing, as it stands, is the whole machine: 224 parts and two setting pins** for 28 words on 28 places, with 8 feelers and 2 memory discs, carrying the model `drum-tales-refrain-stop`. Parts that must keep an angle are one piece or held by dogs far from the middle; every part is stopped along its axle; the frame is tied by rods with shoulders; the word is searched at rest.

| | result | how |
| --- | --- | --- |
| margins | 1.5 or more with every play counted, with one exception. Most are set by the program, which enlarges a part until 1.5 is reached, so they cannot fail; of those that follow from other choices the lowest are 1.50 (a feeler sliding between its walls) and 1.53 (a peg of the word drum under its feeler, with the rings on their stops) | computed from the error budget |
| the exception | a feeler swinging down between pegs has 1.01 times the worst sum. A touch there rubs but does not change the row read | computed |
| 200 machines, 30 words, search included | 0 wrong at 1 and 1.5 times the assumed errors, 1 at 2 times, 33 at 2.5 times, 157 at 3 times (with 24 places: 0, 0, 0, 41, 144; with 20 places: 0, 0, 0, 21, 122). Errors are thrown per part and per cause. **With the extra terms the reviewer adds, 5 of 200 are wrong at 2 times** in the machines of 28 and of 24 places, 2 in that of 20 (the reviewer's throw, which is part of the check list now) | simulated, geometry only |
| the same, a tip's errors thrown as one number | 0 at 1.5 times, all 200 at 2 times. How errors are grouped decides the result at 2 times | simulated |
| it writes what the model writes | 0 words wrong in 5,005, against a second reading of the model; the two smaller models likewise | simulated |
| solids against the model | a bump, peg or hollow wherever the model wants one, 1,204 places; five altered copies are all noticed | solids |
| reading as solids | every feeler leans as the model says (672 looked at); 2,000 searched words end at the right row | solids |
| the parts do not run into each other | all solids through 3 words in steps of a twentieth of a turn: no unwanted contact (the designer's run for 28, 24 and 20 places; run again by the lead for 24) | solids |
| what holds each moving part | 246 movers at 3,504 moments of a word (223 at 3,228 with 24 places, 211 at 3,132 with 20): each is stopped by the part the plan names. Since the eighth round it also moves every ring, the flange and the cap along the axle and asks what must press and bear; the 12 faults planted by the reviewer in the fourth reading are all noticed by this check or by those of marks and solids. Of the faults planted in the fifth reading, six were seen by no check; after the ninth round all are, by the designer's run. Of 13 planted in the sixth reading, five are seen by no check | solids |
| a read at speed | the discs do not slip, and the lock finds its notch up to 2.0 turns of the right handle a second (2.75 with 24 places, 3.45 with 20) at the worst friction tried, with the levers bent as plates. The reviewer's tool gives 2.0 and 3.0, and 1.5 and 2.3 with the lock 4 degrees early. (Before the eighth round 1.95 and 2.1 were claimed, and 1.7 and 1.8 were right.) | simulated from estimated stiffness |
| assembly | every part comes off along its axle, one at a time; none can move more than 1.5 mm | solids |
| parts that move against each other | about 9,400 pairs at 120 places of a word: none nearer than 0.2 mm across the axles, except those meant to touch. Along the axles the checks of assembly and of whole words look | solids |
| levers against their discs | 12,740 places in 28 words, a word from each place of the drum: none touch | solids |
| right handle | by the designer's short formula 4 to 6 N at friction 0.3 and 14 to 22 N at 0.6, on a crank of 120 mm, in the largest machine and with 24 places; 4 to 7 and 16 to 24 N with 20 places. **With the bearings reckoned (fifth reading, 24 places): 3 to 7.5 N at 0.3, 19 to 48 N at 0.6;** over 23 N during 4 % of a word that stores | computed |
| left handle | about 1 N | estimated |
| strength | at 1.5 turns a second the pins, webs and the corner of lever A carry up to 24 N/mm² (19 with 24 places), where 25 is allowed; one of two keys 19 between its layers if it takes two thirds (14 with 24 places), and 28 if it carried everything alone (20 with 24 places; 18 and 10 at one turn a second). PLA: about 50 along the layers, about 26 between them | computed |
| cam rims under their rollers | rims 6 and 3.6 mm wide since the ninth round, where 2.3 mm gave 69 to 79 N/mm² at one turn a second and 102 at 1.5. Now, with 24 places: 72 at most at one turn a second and 85 at 1.5 by the designer's sum; 55 greased and 71 dry, and 67 and 82, by the reviewer's. In the largest machine 84 and 117; 66 and 83, and 79 and 97. PLA is taken to begin to flow at 85 to 100 under such a contact | simulated push, computed pressure; the limit estimated |
| stop of the right handle | reckoned at half its load until the fifth reading. Since the ninth round, for 30 N on the handle: 567 N at the tooth, shaft 22 to 25 N/mm², wheel tooth 24, faces of tooth and step 25, where 25 is allowed. The tooth itself about 42 with bending, where good plastic breaks near 50 | computed by the reviewer from sections of the solids; the limit estimated |
| slide of the look-up drum | since the ninth round the guard of the handles passes the slide lever at 2.77 mm with 24 places and 3 mm or more with 28 and 20 (0.00 to 0.06, 0.34 and 0.79 before); the fork holds the drum by 2.99, 3.02 and 3.46 mm (1.02, 1.96, 2.59 before) | solids, reviewer and lead |
| putting together | **the shaft of the search does not pass through the six bores on it:** round ends of 5 mm radius, bores 9.3 mm square, 0.34 mm too big on three sides, in all three sizes. With the ends cut to the outline of the middle everything comes apart (24 places) | solids, reviewer; run again by the lead |
| turns for a word | 10 of the right handle in every size; of the left one 7.5 on average with refrains, 4.3 for the tales without, 2.0 for the rhymes; 27 at most. With 24 places: 4.0, 23 at most | simulated over 5,000 words each |
| printing | 55 plates; about 6.1 kg and 367 hours (with 24 places: 46 plates; about 5.4 kg and 323 hours). About a third of the plates are printed solid, the rest light. **An estimate** from eleven parts sliced one by one; no machine was sliced whole |estimated; eleven parts sliced |

## Size

**546 x 503 x 378 mm, 224 parts and two setting pins, 55 plates for the largest machine; 511 x 490 x 378 mm, 212 parts, 46 plates for the one proposed** (the drawing before the reviews: 457 x 465 x 391 mm, 165 parts). Since the seventh round every model stands on a frame worked out for its own drums. Models of 28 places with up to 8 feelers and 2 discs can still share the largest frame: only rings, strips and code plates change.

Where the size comes from (computed; [drum-variants.md](drum-variants.md), [drum-print.md](drum-print.md)):

- **Diameters follow the number of places,** but only down to 24. The hollows of the hearts must stay 32.5 mm from the axle, because sleeve and keys lie inside; so discs, code plates and sheets are the same at 24, 20 and 16 places, and only the drums get lighter.
- **The look-up drum has a radius of 58.5, 54 and 49.5 mm for 28, 24 and 20 places.** That is more than the sums of an earlier round said: the fault the trainer found in fitted frames (a margin of 1.04 to 1.21 where 1.5 is asked) is cured by a larger drum, and the line now stands at 2.07 or more (computed again by the lead for 28 and 24 places in the check sequence).
- **Length follows the feelers:** 23.4 mm each, because the look-up drum carries three sets of pegs side by side. Each memory disc adds about 8 mm and 6 parts.
- **Wedges and caps are the largest group of parts left:** more than 50 in the machine of 24 places.

## What would make the whole machine better

The list of levers from the sixth round, and what the seventh made of each ([drum-variants.md](drum-variants.md)):

| lever | what was guessed | what came of it |
| --- | --- | --- |
| lighter rings, hub and code plates | up to 1.4 times the speed | **an eighth.** They are thin walls already. Stiffer heart levers did more: in two rounds the limit of the largest machine went from 1.5 to 2.0 turns a second at the same weight (simulated, with the levers bent as plates; the 1.95 claimed after the first of them was 1.7), at the price of higher forces |
| 24 places instead of 28 | the largest cut in size | **the proposal.** An axle of 2.8 instead of 5.1 g m², a limit of 2.75 instead of 2.0 turns a second, 12 parts fewer. The frame shrinks by 35 x 13 mm only and is as high |
| lighter sheets and frame | 70 hours of printing | **not drawn:** about 0.3 kg. The frame is at least 35 times stiffer than the levers it holds (estimated by hand) |
| one memory disc instead of two | 17 mm, 12 parts | part of the proposal: no refrains |
| a smaller look-up drum | a little | **the other way:** it had to grow for a margin that the sums had missed |
| rings told apart by shape | no swap possible | **drawn,** with stops instead of steps: nothing is set by measure, and no two rings can change places |
| fewer turns a word | seven instead of ten | **no: ten in every size.** Eight were drawn at 24 places for one round; they ask a quarter to a third more of the hand (28 N at a friction of 0.6) and of every pin, for two seconds a word. With 28 places eight turns fail |

**One crank in place of two handles and a spin** (a sketch with costs, not drawn): a differential could drive both sides from one crank, because the stops already decide which side may move. About 16 to 20 more parts, 35 to 45 mm more length, and the turns add up: 12 a word at 24 places. The spin would stay by hand. The main risk is the moment of handover, when both sides are free or both blocked. The designer would do it after a first print; it hangs on the right end sheet and changes no other part. The fourth reading adds: a differential gives both sides the same torque, so the finger of the left handle would take all of it in every word, and with both sides free the search would start before the lock is shut; a cam that locks one side at a time would be better.

## Open

The tenth round is the last on paper before test prints. This is what is known and not cured, with what a cure would cost. Costs are the designer's estimates unless said.

- **Nothing has been printed.** Friction, the stiffness of printed arms and every printer error are assumed values. Until the test pieces are printed and pass, nothing here should be printed as a whole.
- **Writing dry and stiff presses the rims of cams B and M with 91 to 100 N/mm²,** more than any read and more than the 85 at which plastic may begin to flow (the closing reading; estimated limit). Grease: 49 to 54. In the drawing, a broader rim for the memory cams.
- **The machine is right for one turn a second.** The largest, at 1.5, has nothing in hand: rims at 97 to 117 N/mm², a limit of 1.6 turns a second if the lock comes 4 degrees early, 10 N at the handle. Slower, or a lighter drum.
- **The spin may begin 1.75 degrees of the programme after lever B has left its disc,** 17 degrees of the handle. An early hand stops the drum; no wrong word is expected. Two degrees that the programme does not have.
- **The lock can meet the top of a ridge, about one spin in six;** the handle stops until the drum is nudged, and a nudge is a choice. Steeper ridges, finer teeth.
- **If every part prints 0.1 mm too high** the rings run out and the margins of the rows with them. The pile of rings in set 7 tells it before cams are printed.
- **Wear and creep:** the sprung arms of the discs, the click, the rocker that brakes the spin, the snapped caps. Nobody has a figure for a thousand words. A printed machine.
- **Some two hundred steps of assembly have been tried on solids only.** Whether a hand reaches in, and what holds loose parts meanwhile, nobody knows. The first build; take notes.
- **No spare way if a part breaks inside:** the memory stands in the middle and comes out last.
- **The check `fit` tries no roller on its pin and no slit bore;** the reviewer's `pins` does and is not in the check list. An hour, no drawing.
- **A dry machine of stiff, rough plastic twists on the table:** 22 N at the handle (25 at 20 places), and it holds to about 10. Grease, or a clamp, or a hand on the frame. In the drawing: a longer crank, a weaker click, or storing the two discs one after the other (18, 17 and 12 N); none is enough alone, and each costs strength, a holding margin or speed.
- **The rollers under the right handle** are reckoned at a friction of 0.1, a guess; stuck they are worse than a bush (36 N). Test set 7 asks; the bush lies ready.
- **What plastic bears under a roller** is an estimate (85 to 100 N/mm²). The rims are reckoned at up to 72 N/mm² at one turn a second with 24 places and 85 at 1.5; the largest machine reaches 117 at 1.5. Rims twice as broad would give a third less and cost 12 mm of length. Test set 4 shows the rim of cam A after its reads.
- **On a stopped handle pushed with 30 N** the corner of the programme shaft and the faces of the catch are at the 25 N/mm² allowed. A shaft of 21 mm, and every bore on it with it.
- **Where a cam lets go, its roller hangs 0.7 to 2.4 mm off it** for a few degrees and comes down with a tap. Gentler turns need degrees the programme does not have: slower, or more turns a word.
- **A forgotten spin, or a poem begun without setting the discs back, is not noticed.** An interlock, a new mechanism; not drawn.
- **The gears of the drums go together half a turn round;** only the setting pins tell. One wide tooth more on each gear.
- **The likeliest side of the word drum comes up 1.05 to 1.2 times as often as the mean,** 1.38 with 28 places at the lowest friction tried, and up to 1.6 if grease gets on the collar and pads of the word axle (the reviewer's sum). Balance weights in the hearts.
- **Three parts come off only when an arm is swung by 2 degrees:** carriage, right arm of the reset bar, lock lever. A line in the steps.
- **Some support is needed** under the end sheet and the short carriage.
- **Swinging at speed is simulated for the axle only,** with the frame counted as stiff. A larger simulation, or test set 4, which asks the plastic.
- **Weights and hours of the whole machine** are estimated from single parts; the whole was last sliced before the ninth round.
- **The machines of 28 places with 1 disc, of 16 places and of 24 with 2 discs** have not been through this round's whole list.
- **Two tall prints:** the core of the look-up drum (216 mm, or 192 with 24 places) and the hub of the word drum (207 and 184 mm), 16 to 20 hours each. The slicer must be told the height of the printer. Versions in halves exist, with more parts and a seam.
- **The stops of the rings** must print true to about 0.2 mm on a standing hub; **the springs of the cap** stay bent for good, and how printed springs keep their force is in no sum.
- **Speed:** one turn of the right handle a second is the pace, so a word takes about ten seconds of the right handle. The limit of the simulation is 2.0 turns a second in the largest machine and 2.75 with 24 places (3.0 by the reviewer's tool), and 1.5 and 2.3 if the lock comes 4 degrees early. None of these is a pace; test set 4 is there to find the real one.
- **Chance depends on the hand.** If a person's spins vary by 0.2 of a turn, one row can be 91 % too likely; at 0.5 of a turn 1.4 % (computed). About one spin in six stops on a ridge between two notches and needs a nudge.
- **Two handles and a spin are not one crank.** Nothing stops a person from turning the left handle between words. One crank that does all three is sketched and costed above, for after a first print.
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

Seven sets, drawn and exported: `node tools/make-drum2-tests.mjs FOLDER drum-tales-small-stop-24` writes one file a plate and a list, for the machine of 24 places; without the name, for the largest. How to work each set by hand, what passes and what to change if it does not: [drum-tests.md](drum-tests.md). Grams and hours are sliced for the machine of 24 places as drawn in the tenth round: seven sets on 27 plates, 2.8 kg, 201 hours. Sets 1, 5 and 6 are the same files as in the eighth round. The same seven sets for the fallback of 20 places are sliced too: 2.7 kg, 192 hours. For 28 places sets 3, 5 and 6 take a plate more each. Forces and limits are simulated.

| | print | parts | plastic, time | passes if |
| --- | --- | --- | --- | --- |
| 1 | fits: the coupon, a board with pegs, one gib, one wedge | 9 and the coupon | 60 g, 5 h | pegs slide at 0.15 mm of play a side; the gib goes in by hand and nothing rocks |
| 5 | strips: foot of the core with three slots, three short strips and one whole one, the end of the core with flange and sprung cap | 8 | 112 g, 11 h | a strip clicks in with a finger and stays; a wrong strip stands out 3 mm; the whole strip turned end for end goes home in no slot, and is as long as the list says within 0.15 mm |
| 6 | **two feelers over two rings,** with blade, knife edge and a short carriage | 20 | 391 g, 34 h | the carriage stops where the printed table says in all 96 places (24 rows, four ways to lean); a pushed feeler stays, and comes back 50 times of 50; three measures with a caliper are within their limits |
| 7 | **the shaft of the search with its cams,** the shaft of the right handle with pinion, ten rollers and a plain bush, and the fourteen rings to choose from | 41 | 221 g, 21 h | every cam goes over the round end and to its place by hand; the shaft turns with one finger; with the other bearing greased, under 300 g must be added to turn the loaded rollers (up to 850 g keep them; above that use the bush, with grease); the pile of rings is 13.6 to 14.4 mm high |
| 2 | sleeve, one disc, four keys, comb | 11 | 516 g, 30 h | the keys come out fully and go back 400 times; with 3.5 kg hung 200 mm from the axle no key cracks or whitens |
| 3 | rocker and barrel, on a bench of three sheets, clamped to the table | 33 | 778 g, 57 h | no key sticks through 20 turns; the drag on the sleeve while the comb is pressed is 50 to 300 Nmm |
| 4 | one heart lever, the lock, and a wheel with four cups (52 g each for 24 places, 106 g for 28) that stands for the drums | 22 | 737 g, 43 h | at a pace of one turn of the machine's handle a second (one turn of the bench's crank in 10 s) the wheel comes back to its mark 50 times of 50; then faster until it fails, which should be at 2 or more |

In that order: 1 first, and stop if it fails. Then 7, which is small and holds the part that stopped the ninth round. 5 and 6 stand alone; **6 is the set that chooses a word,** and the one the third reading asked for. 2 to 4 build on each other, and their parts go into the machine later. **Set 4 decides the pace:** run the machine at half the speed at which it fails. The reviewer's notes on the sets (clamp the bench, a load on a key, a whole strip, faster until it fails) are all in the sheets now, and the fourth reading found them taken as meant.

**What the fourth reading wanted changed in the sets is done in the eighth round:** the short knife edge and the rods of set 6 print lying down, as in the machine. Set 6 has three measures to take with a caliper (from a let-down tip to the peg beside it: drawn 4.3 mm, at least 3.0; the way of a tip from one lean to the other: drawn 9.2, at least 7.9; from the pegs of ring 1 to those of ring 2: drawn 23.4, within 0.4), because its table can agree although half of the room is gone. The pace table of set 4 is for ten turns a word. With slippery, soft plastic set 4 is expected to fail at about 2.75 turns a second (2 with the pieces of the 28-place machine), with rough plastic at 3.5 or more (simulated); under 2, run the machine at half of what it showed. The fifth reading looked at set 6 and the sixth at set 4: the cups, the pace table and the pass marks hold.

**From the fifth reading, with no change of parts:** sets 1, 5 and 6 may be printed as they stand. Put a brim on plate 1 of set 1 as well as of set 6. In set 6, also write down where the carriage stands at its three steps: drawn -2.3, -8.6 and -14.8 mm, each within 1; that catches pegs printed short, which the table and the three measures do not. Keep grease off the collar and the pads of the word axle. After the reads of set 4, look at the rim of cam A for a bright or flat track before going faster; the sheet of set 4 says where.

**From the sixth reading:** sets 2, 3 and 4, which changed in the ninth round, may be printed as they stand too, so all six may. Put a brim on the whole of plate 1 of set 3. Set 3 tells friction times stiffness: under 85 Nmm on the thread (110 g) the machine may be turned dry, over 125 Nmm (160 g) not. For friction alone, lay one printed face of set 1 on another and tilt until it slides, ten times: under 20 degrees the machine may be turned dry. In set 1, measure the height of the coupon; if it is 0.1 mm over, correct the first layer before printing cams. The shaft of the search, the rings and the bearings of the right handle were in no test set then.

**From the tenth round:** set 7 holds those parts. Brims for the whole of set 1 plate 1, set 3 plates 1 and 2, set 6 plate 1 and set 7 plate 1. Whoever printed set 2 plate 1, set 3 plates 1, 3, 4 or 7, or set 4 plates 1, 4 or 5 before this round should print them again: the rows are 0.4 mm longer. The pile of fourteen rings in set 7 also tells how high the printer prints, with a ruler: 14.0 mm drawn; 14.7 means every part comes out 0.05 mm too high, 15.4 means 0.1, and then the first layer should be lowered before cams are printed. When the machine stands: grease, then 1 kg hung on the grip of the right handle must turn it with a hand on the frame. **Print the whole machine only when all seven sets have passed.**

**From the closing reading:** all seven sets may be printed as they stand. In set 7, grease the other bearing before weighing the rollers: under 300 g on the cord is good, up to 850 g keep the rollers, above that put in the bush with grease (the first mark of 200 g was too strict; the sheet is corrected). The slicer also warns of loose lines on set 3 plate 4 and on both plates of set 7: look at the preview. Spin the word drum only in its window, not early.

**What no set shows:** the look-up drum in motion with its gears and slide (so no set has a peg of the look-up drum pushing a feeler over), all feelers at once, the force of the lift cam, the search with pawl and lock, the sprung cap after months, and wear.

## What becomes of the earlier machines

They stay in the app and in the files as studies. The grid with margin ([size.md](size.md)) is the fallback if the drum fails in print: 14 words fit on 295 x 303 mm, but that board has no crank, no picker and no memory.
