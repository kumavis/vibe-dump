# Closing reading of the second drawing (tenth round, `cbdcea1a`)

**Verdict, to quote:** *Yes: all seven test sets for 24 places may be printed as they stand. On paper I know of nothing that stops the machine being put together, at 24, 28 or 20 places, and of nothing that makes it write a wrong word at one turn a second. Besides the test prints nothing in the drawing stands between it and the whole machine. What remains open is what only plastic can say: friction, pressure on the cams, and whether parts print to .05 mm. One mark of set 7 is too strict and would send good rollers away; that is a number in a page, not in a part.*

**Nothing has been printed, by anyone.** Labels: *solids* = measured on the drawn bodies; *simulated*; *computed* = from forces and sections; *sliced*; *estimated*; *guessed*. New trials are modes of `tools/review8.mjs`; others name their tool. All take `model=NAME`. "24" is 24 places / 7 hidden / 1 disc, "28" is 28 / 8 / 2, "20" is 20 / 6 / 1. The designer's own check list was not repeated here.

## 1. What stops assembly or writes a wrong word

**Nothing found.**

- **It comes apart** (solids, `review7 apart`; 24, 28, 20): every part comes off alone except the three known ones, carriage, reset arm and lock lever, which need the arm swung by 2 degrees. The shaft of the search leaves in one pull and its parts come off it.
- **Finer than that** (solids, `pins`): I moved every part that has another one standing in its hole, 156 pairs at 24, 164 at 28, 155 at 20, against that one alone, and counted .05 mm3. Only the five cheeks are free on neither side, by 2 mm3. They snap on, as drawn.
- **Words read off the solids** (`review3 read`): 17,740 at 24, 19,281 at 28, 15,145 at 20, **0 wrong.**
- **A word from every place of the drum at 24,** 231,000 pairs of levers, bars, latches and rollers against all the rest (solids, `review6 words`): nothing cuts but a spring and two wedges that should.

## 2. The points of the tenth round

| | claim | what I find | |
| --- | --- | --- | --- |
| 1 | shaft of the search | **cured** at all three sizes. The ends are 63 mm2. 20 N on the left handle put 24 N on the left end, .4 N/mm2, and bend it with 11 N/mm2 along its layers. The weakest place is the neck under the crank, 41 mm2 | solids, computed; `review7 apart`, `neck` |
| 2 | check `fit` | sound where it looks, but it looks at fewer pairs than its words say; part 3. The crank pin and bar M go through now; I did not repeat the fault on the ninth drawing | solids; `pins`, `blind` |
| 3 | rings | **no part is set by measure.** With a chosen ring 0 % of machines jam. Parts all .1 mm too high: rows too long in .4 %, was 29. No ring at all costs 13 % at A and B **and 28 % at M**; the document says 12 for all cams | solids, simulated; `review7 rows` |
| 4 | tooth of the catch | **22.6 N/mm2** at 30 N, was 42. Faces 25, shaft 22, wheel 23.6 | solids, computed; `review7 stop` |
| 5 | dry handle | **22.3 N, 23.0 at 28, 22.3 at 20,** where the designer has 22 and 25. Stuck rollers 36. Over 10 N in 13 % of a word | computed; `grip` |
| 6 | the machine turns on the table | **right.** 9.7 N at 24, 10.6 at 28, 9.0 at 20; part 4 | computed; `table` |
| 7 | test sets | part 5 | |

**Did the changed write make anything worse?** Three things, none of them a stop:

- **Writing presses harder on cams B and M when dry.** At friction .6, stiff plastic, 91 N/mm2 at B and 93 at M (24 and 20), 93 and 100 (28). It was 82, 80 and at 28 91, 85. The place moved to the end of the push, 314 degrees. So the hand was relieved partly at the cost of the rim. At .3 it is 49 to 54. (computed on measured solids, `review7 write`)
- **Lever B leaves its disc later.** Its roller is clear of the rim at 336.25 degrees (336.5 at 28). The window for the spin begins at 338. The ninth round had 332.25. So 1.75 degrees are left, 17 of the handle, where there were 57. With cam B 4 degrees late, or a hand that is early by a twentieth of a turn, the flick meets the roller. The drum then stops; the disc is keyed by then, so no wrong word comes of it (estimated). Tell people: only in the window. (solids, `leave`)
- **A memory lever** is clear at 334.25, was 332.25. Enough.

Unchanged: rims while reading, limits and distance to the discs.

| | 24 | 28 | 20 |
| --- | --- | --- | --- |
| limit, turns/s; with the lock 4 degrees early (simulated, `review5 speed`) | 3.0; 2.4 | 2.0; 1.6 | 3.6; 3.0 |
| most on a rim while reading, 1 and 1.5 turns/s, friction to .3 (`review7 rims`), N/mm2 | 55, 67 | 66, 79 | 47, 57 |
| the same at .6 | 71, 82 | 83, 97 | 62, 71 |
| nine groups of cams 4 degrees early and late (solids, `review4 plan`) | nothing but 1 to 2 mm3 of disc B on a key with cam B early or late, was 3 | a disc's sprung nose on the sleeve, 10 and 2 mm3, its usual click; lift 4 degrees early, 10 mm3 at the carriage, which only its weight holds down; as in round 9 | the usual click of a disc, 9 mm3 |

**The rollers** (solids, `bearing`; 24 and 20). Tube 10.0, rollers 4.25, bore 18.7 mm in radius: .19 mm of play across, .37 mm between two rollers. Lip on one side, washer on the other: a roller can move .7 mm and not come out. **They go in on the bench as written, and the finished bearing goes on as one unit** (`review7 apart3`). The wall round them is 4 mm. If one roller took the whole load, dry, it would have 57 N/mm2, and 80 with 30 N on the stop. With the usual share of .4 it is 36 and 51; the designer has 36 and 46.

## 3. What `fit` sees and what not

It names a round end that is .06 mm too thick, and a collar hidden in the middle of a bore (`blind`). It passed over these copies:

| copy | why |
| --- | --- |
| **the 5 mm ends of the ninth round, with a slit of .8 mm in every bore** | a bore that is open to the side is no hole to it |
| **pin of the roller of cam A .3 mm thicker at its free end** | it wants the whole of the other part inside the hole. A lever is bigger than the hole of its roller, so **no roller, cheek or latch on its pin is ever tried** |
| bore of the ten rollers .3 mm too narrow at its open end | rollers are left out by name |

It also looks at one place in the middle of each pair only. So it leaves out 38 more pairs: sheets on their rods, discs B and 0 on the sleeve and its keys, the sleeve on a gib. "Every part that sits on another" should read "many of them". **My `pins` tried rollers, latches and those 38 but for the ones with keys and gibs, and they are sound.** It leaves out by name the wedges, caps, gibs, keys, feelers and the look-up drum's hub and flange, and moves things straight along the axles only. That closes the hole for this drawing, not for the next one.

## 4. The handle and the table

**The designer is right: the machine twists before it slides.** The grip stands 210 mm beside the middle of the weight. The table gives way about a point 410 mm from the grip.

| friction of the table | 24, twists at | slides straight at |
| --- | --- | --- |
| .2 | 6.7 N | 11.1 |
| .3 | 9.7 | 16.7 |
| .3 and 2 kg more | 13.1 | 22.7 |
| .6, a rubber mat | 16.8 | 33.4 |

(computed, feet and weights from the solids, frame rigid.) My 15.8 N of earlier readings was the wrong limit. I had not looked at turning.

- **Greased,** 2 N turned slowly and 5 at one turn a second at 24 (6 at 28): it stands by itself. At 1.5 turns a second a read asks for 7 N for a moment at 24 and **10 at 28, about that machine's limit.** At friction .3 with stiff plastic it is 7 and 8 N at one turn, 10 and 12 at 1.5. One more reason for one turn a second. (simulated, `review5 speed`)
- **Dry and stiff:** turned slowly it stands by itself up to friction .44. At .6 it wants 22 N, over twice what the table holds, so clamp it or lay the other hand on the frame. It is not dangerous: it turns away, it does not tip.
- On a slippery table, .2, even friction .36 is the end. Four rubber feet cost nothing. **I would print none and put the machine on a mat.**

## 5. The test sets

- **Sets 1, 5 and 6: the same files byte for byte.** Eight other plates changed. The whole folder came out identical when I made it again from this drawing.
- **All ten new or changed plates slice** (sliced): 402, 415, 77, 99, 76, 183, 177, 55 g for sets 2 to 4, and 113 and 107 g, 20.5 h for set 7. The warnings are those the document names, and "loose lines" as well on 3-4, 7-1 and 7-2: look at the preview there. With its brim, plate 1 of set 3 draws none.
- **Set 7 tries the right things,** and its parts pass over each other (solids). The pile of rings, 14.0 mm, is a good measure of the printer.
- **Its mark for the rollers is wrong** (computed, `cord`). The document says that friction .1 needs 170 g and passes under 200. That leaves out that the cord hangs outside the bearing and that the other bearing drags. With the blocks as far apart as in the machine:

| friction of the rollers | grams, other bearing dry / greased | dry, stiff handle |
| --- | --- | --- |
| .05 | 180 / 130 | 21 N |
| **.1** | **300 / 240** | 22 |
| .2 | 580 / 510 | 25 |
| .3 | 930 / 850 | 27 |
| .6, stuck | 3,000 / 2,800 | 36 |

  So rollers that are as good as reckoned fail the mark, and at 500 g one would put in the bush, which dry is worse, 36 N against 25. **Read it so: grease the other bearing; under 300 g good, up to 850 g keep them, above that the bush with grease.**
- **20 places, spot check:** plates 3-1, 4-3 and 7-1 slice as the table says, within 1 g. Not looked at further.

## 6. The open list

The table "Left open on purpose" is honest, and what it says is right as far as I can check. **It leaves out these,** in order of weight. They can be added as they stand:

| open | what a cure costs, or who answers it |
| --- | --- |
| **writing, dry and stiff, presses the rims of B and M with 91 to 100 N/mm2,** more than any read at 24 and more than the 85 at which the plastic may begin to flow (estimated). The table has the reads only | grease: 49 to 54. In the drawing a broader rim for M |
| every number for friction, stiffness and printing error is assumed. With twice the assumed errors no machine of 200 writes a wrong word, at 2.5 times 41 do (their run) | sets 1 to 7 |
| the machine is right for one turn a second. 28 places at 1.5 have nothing in hand: rims to 97 to 117, limit 1.6 with the lock 4 degrees early, 10 N at the handle | slower; a lighter drum |
| the spin may begin 1.75 degrees after lever B has left its disc, 17 degrees of the handle | 2 degrees that the programme does not have; write B in 26 degrees instead of 27 |
| the lock can meet the top of a ridge, about one spin in six; the handle stops until the drum is nudged, and a nudge is a choice | steeper ridges, finer teeth |
| if every part prints .1 mm too high the rings run out and the margins of the rows with them | first layer set right by set 7, before cams are printed |
| wear and creep: sprung arms of the discs, the click, the rocker that brakes the spin, snapped caps. Nobody has a figure for a thousand words | a printed machine |
| two hundred steps of assembly have been tried on solids only. Whether a hand reaches in, and what holds loose parts meanwhile, nobody knows | the first build; take notes |
| `fit` does not try rollers on their pins or slit bores; `review8 pins` does, but it is not in the check list | an hour, no drawing |
| no spare way if one part breaks inside: the memory stands in the middle and comes out last | - |

## 7. My own mistakes, and what I did not look at

- 15.8 N as the limit for the handle, in two readings. It is 9.7.
- "Leave out the rings" for the first machine: 8 and 16 % then, but 13 and 28 now that the rows have more room. Put a ring in.
- Two of my first copies for `fit` were bad: they drew two parts into each other, which `solids` would have seen. I threw them away and made others.
- **Not looked at:** the designer's whole list and `turn` (yours); the planted faults after the last change to lever B, except by the runs above; `words` at 28 and 20; test sets for 20 beyond three plates; forces of the rollers when they stand askew; heat; how the frame gives when somebody leans on it; the weights and hours of the whole machine; the models with 16 places and with 24 and 2 discs.
