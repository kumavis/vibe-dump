# Sixth reading of the second drawing (ninth round, `7e8ded3c`)

**Verdict, to quote:** *Yes: all six test sets for 24 places may be printed as they stand; put a brim on the whole of plate 1 of set 3 as well. The five faults of the last reading are cured, on 24, 28 and 20 places. Between this drawing and the whole machine stands, besides the test prints, one fault that nobody had seen, I included, and that is older than this round: the shaft of the search cannot be put through its own cams. Its two round ends are 10 mm thick and every bore on it is 9.3 mm square. No test set contains it. Plane the ends to the outline of the middle, a one-line change, and the machine comes apart and goes together. Smaller things: grease stays a must, and the two rings to measure should become a set of stepped rings, or go.*

**Nothing has been printed, by anyone.** Labels: *solids* = measured on the drawn bodies; *simulated*; *computed* = from forces and sections; *sliced*; *estimated*; *guessed*. Trials are modes of `tools/review7.mjs` unless another tool is named, all with `model=NAME`. The design files are unchanged. "24" is 24 places / 7 hidden / 1 disc, "28" is 28 / 8 / 2, "20" is 20 / 6 / 1.

## 1. Findings, heaviest first

**1. The shaft of the search does not go through its cams** (solids; 24, 28 and 20; `fits`, `apart`, `apart2`). The middle is 9 mm square. The ends that turn in the sheets are round, radius 5, with a flat below. The bores of the ring beside the left cam, both carriage cams, the finger, the lock cam and the disc of the guard are 9.3 mm square. So each round end stands out .34 mm on three sides, for as long as the end is. Six parts must pass over one end or the other. A hand does not push that, and a hammer splits a cam.

- `check-assembly` says "all 177 parts come apart". It sees no contact narrower than two pixels, .8 mm, and says so in its head. .34 mm is under that.
- I took the machine apart with whole solids instead. As drawn 17 parts are left over, all held by this shaft. **With the ends planed to the outline of the middle** (`apart2`) everything comes off except the last three, carriage, right arm of the reset bar and lock lever. Those come off once a hand swings the arm by 2 degrees, as the designer's tool finds.
- **Cure:** the round ends cut to the outline of the square. Four arcs remain to turn in the sheets. A smaller round end, radius 4.5, also goes through but is weaker (not computed).
- The fault stands in the drawing since long before round 8. I had never taken the machine apart; I should have.

**2. The rings to measure: not worth a caliper** (solids and a trial by chance; part 3). Left out, they cost 8 % more pressure on the rims of A and B and 16 % on M. Nothing jams. As drawn, .83 and .8 mm, they fail to go in in 82 of 100 machines whose parts print .05 mm too high. **Print four or five stepped rings and take the thickest that goes in, or leave them out for the first machine.**

**3. The tooth of the catch has less in hand than the document says** (computed, `stop`). At 30 N the tooth takes 567 N. The designer's 20 N/mm2 is shear alone. The tooth stands 5.9 mm deep in its step and is 8.9 mm wide where it is hardest pressed. Bending adds 32 at its edge, and both together come to about 42 N/mm2, lying in its layers. Good plastic breaks near 50 (estimated). It holds a push of 30 N, by a fifth. At 20 N it is 28. No need to change it before the tests; 3 mm more width would halve the bending.

**4. Dry, the right handle can be turned up to friction .36 to .42, not .6** (computed, `grip`; part 4). Grease is a fair end.

**5. Set 3 cannot tell friction by itself** (computed, `grip`). The thread measures friction times stiffness: 78 Nmm is soft plastic at .6 or stiff plastic at .38. A tilting table tells friction alone, with two parts of set 1 (part 4).

**6. Checks:** what they miss is in part 5.

**7. Set 3, plate 1 draws "low bed adhesion"** (sliced). The document names plate 2 only. Brim for the whole plate.

## 2. The five cures

| cure | what I find | |
| --- | --- | --- |
| guard of the handles | 24: 2.77 mm at the nearest, 2.90 mm to the left before they meet. 28 and 20: free for 3 mm all ways. **Cured** | solids, `review6 guard` |
| fork of the slide | 2.99 mm deep (24), 3.02 (28), 3.46 (20), 7 mm high. **Cured** | solids, `review6 fork` |
| handle, the sum | with bearings the designer has 50 N, I have 47 to 48. **Right now** | computed, `grip`, `review6 handle` |
| stop at 30 N | shaft 22 N/mm2, 25 in the corner of a groove (30.6 Nm; its section is 350 to 357 mm2, not the full square). Arm of the catch 7 to 8. Faces of tooth and step 25. One tooth of the wheel, 23.5 mm wide, 23.6. **Cured, except for the bending of point 3** | sections of the solids, `stop` |
| rims of the cams | below. **Cured at one turn a second on all three** | solids and simulated, `rims`, `write` |

**The rims.** Measured: 6.0 mm at A and B, 3.6 at M, rollers 9.84 and 7.85 mm in radius. Cams have .42 mm of play along the shaft, levers .38 to .40, each roller .32 on its pin. At the worst 5.5 mm of A and B and 3.1 mm of M carry. The curve of the cam is taken from the solid under the roller, the push from my own motion of a read.

| most, N/mm2, play at its worst | A and B, 1 turn/s | A and B, 1.5 | M, 1 | M, 1.5 | writing, dry and stiff |
| --- | --- | --- | --- | --- | --- |
| 24, friction .15 and .3 | 53 | 65 | 55 | 67 | 44 |
| 24, friction .6 | 66 | 78 | 71 | 82 | 82 |
| 28, friction .15 and .3 | 60 | 78 | 66 | 79 | 49 |
| 28, friction .6 | 74 | 88 | 83 | 97 | 91 |
| 20, friction .15 and .3 | 45 | 55 | 47 | 57 | 44 |
| 20, friction .6 | 58 | 67 | 62 | 71 | 82 |

- **Is the designer's sum the stricter one? Yes.** At 24 it has 54 where I have 53 at one turn a second, 85 against 65 at 1.5; at 28 73 against 60, and 117 against 78. I took the cam's own curve at the place of the greatest push. The designer's 117 is a place where the roller passes a corner of the cam under a light load. My parabola over 1.6 mm each way rounds that corner off, so I cannot rule the 117 out. It would be a spot, not a track.
- With friction .6 writing presses as hard as reading: 82 at 24, 91 at 28. One more reason for grease.
- What this plastic bears under a line stays estimated, 85 to 100. So **24 is good at one turn a second and probably at 1.5; 28 is good at one and at its limit at 1.5, dry.**
- A printed rim is a row of layer edges. They carry first and flatten first. A bright track is therefore to be expected; only a track deeper than a layer edge is a fault, as set 4 says.
- The hearts are far below: 50 N/mm2 at the most (28, 1.5 turns a second, dry; `heart`).

## 3. The two rings

**Is measuring and printing practical?** It can be done but it is awkward. The gap exists only when the end sheet is on, and the end sheet is the fifth thing to come off again: right handle, pinion, wheel and foot go before it. Then one prints, and builds a second time. The slicer rounds the ring to whole layers of .2 mm anyway, unless the layers are changed.

**A shorter way** (solids, `apart`): the lever axle and the two right-hand ties have a shoulder exactly where the inner face of the end sheet will stand (x 293.50). A ruler laid across two shoulders shows that face without the sheet. For the levers: ring on, ruler over it. For the cams: ring and barrel on, ruler over the barrel.

**What a wrong ring does** (24, `rows`; the first line from the solids, the rest from 4,000 machines drawn by chance, every part .05 mm wrong and rounded to layers, frame .1 mm; the errors are estimated):

| | pressure on A, B / M | ring does not go in: parts true / .05 mm too high | play of both rows, middle, true parts |
| --- | --- | --- | --- |
| cut to the gap less .1 | 1.00 | 0 / 0 % | .2 mm |
| .2 mm too thin | 1.02 / 1.03 | 0 / 0 % | .6 |
| left out | 1.08 / 1.16 | - | 2.6 |
| **.83 and .8 as drawn, unmeasured** | 1.00 | **2 / 82 %** | 1.0 |
| **stepped, .4 to 1.6 in steps of .2, the thickest that goes in** | 1.00 to 1.02 | 0 / 0 % | .26 |

- .2 mm too thick: with the .4 mm of play drawn it still goes in; cut to a measured gap it does not. Then the end sheet stands off its shoulders and the wedges pull it against the cams. That brakes the programme shaft. It is the one mistake that hurts, and one sees it: the wedges do not go home.
- Tight is not better in every way. With both rows held to .2 mm a cam stands on the web of its fork wherever the rows are, in 1 % of machines with true parts and in 12 % of those whose parts are .05 mm too low. Stepped rings: 1 and 3 %. Without rings: none. It rubs, it does not jam.
- **In 29 % of machines whose parts all print .1 mm too high the rows are too long with no ring at all.** Nothing in the documents says what to do then. Set 1 should: measure the height of a coupon. If it is over by .1, correct the first layer before printing cams.

**What I would do:** no caliper. Five rings of .4, .6, .8, 1.0 and 1.2 mm for each row, 2 to 5 g in all (estimated), all on one plate. Take the thickest that lets the ruler touch both shoulders. If none fits, leave it out. A sprung ring would do too, but it presses on turning cams all the time and creeps; I would not. Say in the document that the rings are a refinement, 8 to 16 %, not a need.

## 4. The handle

**The designer's figures are right** (computed, `grip`; 24, friction .6, stiff):

| | designer | mine |
| --- | --- | --- |
| as drawn | 50 | 47 |
| bearing on both sides of the pinion | 42 | 40 |
| click a quarter weaker | 37 | 36 |
| the two of them | 32 | 30 |
| B and the memory disc one after the other | 28 | 26 |
| all three | 18 | 17 |
| *grease only on the two bearings of the handle* | - | **31** |
| *crank of 150 mm instead of 120* | - | 37 |
| *both of these* | - | 25 |
| *both and the weaker click* | - | 19 |
| *two ball bearings there* | - | 27 |

- **What is being missed, and cheap:** a third of the 47 N is lost in the two bearings of the handle's own shaft. A dab of grease there does as much as the extra plate and the weaker click together. A longer crank costs nothing but room, which I have not looked at. None of it brings the dry machine under 16 N alone. So **grease is a must is a fair end**, and those two bearings come first.
- **How dry may it be?** Soft plastic needs 10 N at friction .5 and 18 at .6. Stiff plastic, the one to reckon with: 7 N at friction .3, 14 at .4, 25 at .5, 47 at .6. The machine slides from 15.8 N and lifts at 22.9. Below **.36** the handle stays under two thirds of the slide; below **.42** it does not slide; below **.48** it does not lift. With the two bearings greased: .40, .47, .54.
- **What set 3 must show:** on the thread, over what the ends of the keys take (20 to 40 Nmm), at most 74 Nmm if the plastic is stiff (friction .36), 65 if it is soft (friction .5, 10 N). One does not know which. So under 85 Nmm in all, 110 g, dry is safe in either case; over 125 Nmm, 160 g, it is not; between the two it is open.
- **Better, for nothing** (estimated): lay a printed part face down on another and tilt until it slides. 20 degrees is .36, 23 is .42, 31 is .6. Ten times, rubbed in and fresh. Under 20 degrees the machine may be turned dry. And hang a weight on the handle of the finished machine: 1 kg, 10 N, must turn it.

## 5. The checks

Faults planted at 24 (`faults`). Looked at by `close` (two words), `along`, `forks`, `press`, `holds` (one word), and by `solids`, `cams` and `forces` of `check-drum2`. `turn` was not run on them.

| fault | seen by |
| --- | --- |
| ring of the cams left out | `cams` (91 N/mm2) |
| ring of the cams .4 mm too thin | `cams` (88) |
| ring of the cams .2 mm too thick | nothing, rightly: it still goes in |
| roller of cam A 9 mm in radius | `cams` (88), `holds` |
| pins of cam A 3 mm in bores of 4 | `holds` |
| **groove 3 mm wide in the rim of cam A, just where a read brakes** | **nothing.** `rims2` measures the rim on four rays; none is there |
| **cam A .4 mm too low where the roller goes in** | **nothing.** No check compares the solid of a cam with the law it was drawn from |
| lever of the slide and its post 1.5 mm to the right | `close`, `along`, by the fork on the flange |
| gear between the drums .5 mm to the left | `along` |
| programme shaft 18 mm square | `holds`, because the cams hang loose; not `forces` |
| **wheel of the programme 20 mm wide** | **nothing.** `forces` takes its sizes from the plan, not from the solids |
| **tooth of the catch 5 mm wide** | **nothing,** for the same reason |
| **heart roller of lever A .9 mm longer: 50 mm3 of it inside its own cap** | **nothing.** The list lets a roller and its cap touch, and with them cut |

`holds` was not run on the groove, the wheel, the gear and the lever of the slide; it does not look at such things. **Asked for:** the rim on 36 rays (as `rims` does); the gap between each cam and its roller at every tenth degree, drawn .16 mm; `forces` with wheel, tooth and shaft measured; a limit in mm3 for pairs that are meant to touch.

**The list of `close`** (`hidden`, empty list, .3 mm across and .1 mm along): 174 pairs across, 11 along. I read all of them. **Every one belongs there; nothing hides in the list today.** What could hide tomorrow: the entry for teeth lets every wheel stand against every other.

**The check that is missing most** is a take-apart that sees less than .8 mm. `apart` needs two and a quarter minutes for 24 places.

## 6. Together and apart

(solids, `apart`, `apart2`, 24 only.) Each part or group is moved out along the axles, wedges along their way, the lever of the slide upwards, keys climbing on their slope, the ring behind them half a row turned; and whatever it cuts by more than about .8 mm3 is noted.

- **The closer rows and the thicker shaft are no trouble.** The programme shaft leaves to the left with everything on it still in place. Both new rings come off with the first parts behind the end sheet. Then the rows come off one by one: rollers, cheeks, levers and cams in turn, 34 rounds in all.
- One wedge, the second of the tie at the post of the slide, comes out only when lever A is off. The designer's tool says the same. Put it in before lever A.
- The only parts that do not pass are those on the shaft of the search, point 1.
- Not looked at: whether a hand reaches in, 28 and 20 places (the same shaft, `fits`).

## 7. The changed law: right words, nothing worse

| | 24 | 28 | 20 |
| --- | --- | --- | --- |
| words read off the solids, `review3 read` | 17,740, **0 wrong** | 19,281, **0 wrong** | 15,145, **0 wrong** |
| rows beside the notch at 1 turn/s, worst friction; lock 4 degrees early (simulated, `review5 speed`) | .06; .07 (was .06; .09) | .08; .13 (was .11; .18) | .06; .06 (was .05; .06) |
| the same at 1.5 | .10; .15 | .19; .32 | .06; .09 |
| limit, turns/s; lock 4 degrees early | 3.0; 2.4 (was 3.0; 2.3) | 2.0; 1.6 (was 2.0; 1.5) | 3.6; 3.0 (was 3.6; 2.8) |
| lever and its disc, least way (solids, `review6 clear`): A and B; memory | 1.46; 3.10, as before | 4.33; 5.65, as before | 1.90; 3.18, as before |
| cam beside its web (solids, `review6 float`) | .26 to .28 | .26 to .28 | .26 to .28 |
| margin along the axle, needed 1 | 1.51 | 1.50 | 1.51 |
| nine groups of cams 4 degrees early and late (solids, `review4 plan`) | nothing but 3 mm3 of a disc on a key, once, as in round 8 | a disc's sprung nose on the sleeve, 10 mm3, its usual click; 1 mm3 of a disc on a key; lift 4 degrees early raises the carriage a little too soon (7 mm3), which it bears, as only its weight holds it down | 2 mm3 of a disc on a key; the usual click of a disc on the sleeve, 9 mm3 |

The new law is a little better everywhere, and nowhere worse. The heart roller goes in with 48 N instead of 63 at one turn a second (24, greased).

## 8. The test sets for 24

- **Sets 1, 5 and 6 are the same, byte for byte,** as those I had from round 8: all eight plates and the coupon. In sets 2, 3 and 4 ten plates differ.
- **They slice** (sliced; the changed plates only):

| plate | g | h | the slicer says |
| --- | --- | --- | --- |
| 2-1 | 401 | 21.4 | bridge |
| 3-1 | 410 | 22.4 | **low bed adhesion: brim** |
| 3-2, brim | 6 | .7 | - |
| 3-3 | 77 | 7.5 | - |
| 3-4 | 98 | 9.2 | bridges, loose lines |
| 3-5 | 67 | 6.4 | bridges |
| 4-1 | 183 | 10.6 | - |
| 4-3 | 99 | 5.6 | - |
| 4-4 | 177 | 8.2 | bridge |
| 4-5 | 54 | 4.2 | - |

- **Set 4, cups and pace** (simulated, `review5 tests`): 52 g a cup is right for 2.9 g m2. With it the bench fails at 3.1 turns a second greased and 3.9 and more dry; a quarter too light 3.5, half too heavy 2.5. "2 or more" and "about 2.75 expected" stand. The pace table is right: ten turns a word, and the read lies between 215 and 285 degrees as before, because only the way in between changed.
- **Set 4, the rim of cam A:** 54 and 85 N/mm2 in the document, 53 and 65 by my sum, up to 78 dry. The mark is right.
- **Set 3:** 50 to 300 Nmm stands as a mark for the drag. For friction add the tilting table of part 4.
- **In no test set:** the two rings, the shaft of the search, the bearings of the right handle.

## 9. Tools, runs, what is open

- `review6 cams` and `catch` no longer follow the drawing and say so when they run; `review7 rims` and `stop` replace them. `review6 float` has the new rings in its rows, and its copy "cam B at 1.2 mm" cuts the whole rim again. `review3` and `review6` got a few hooks; their old results do not change.
- Two of my own first attempts were wrong and were thrown away: a sum for the twisted shaft that gave 57 N/mm2 because it took the slope across the sharp edge of a groove twice, and a trial of the rows that called a rub on either side of the cam a jam, although only one side has a web.
- **Not done:** `turn` on the planted faults, take-apart at 28 and 20, room for a longer crank, the strength of the planed ends, rims under a roller that stands askew, test sets for 28 and 20, `words` of `review6` with the new law (the designer's `close` and `turn` cover it).
