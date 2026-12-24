# Fifth reading of the second drawing (eighth round, `6ba86c2f`)

**Verdict, to quote:** *Yes: print test sets 1, 5 and 6 for the machine of 24 places as they now stand. Nothing in them has to change first; put a brim on plate 1 of set 1 as well as of set 6, and write down where the carriage stands at each step. By solids and simulation the machines of 24, 28 and 20 places write no wrong word at one turn a second. Between this drawing and the whole machine stand six things: sets 2, 3 and 4; the guard of the handles, which passes the eye of the slide at .04 mm; the fork of the slide, which holds the look-up drum by 1 mm only; grease as a must, because dry and rough the right handle needs about 48 N and not 22; the sum for the stop of that handle, which is half of what it should be; and a look at the rim of cam A after set 4, which is pressed harder than the pins and keys that were watched.*

**Nothing has been printed, by anyone.** Labels: *solids* = measured on the drawn bodies; *simulated*; *computed* = from forces and sections; *sliced*; *estimated*; *guessed*. Every trial is a mode of `tools/review6.mjs`, or of the older tools `review2-errors`, `review3`, `review4`, `review5`, all with `model=NAME`. The design files are unchanged. "24" is 24 places / 7 hidden / 1 disc, "28" is 28 / 8 / 2, "20" is 20 / 6 / 1.

## 1. What must be done before the whole machine

**1. The guard of the handles passes the slide at .04 mm, and `close` cannot see it** (24; solids, `guard`). The round eye of the lever of the slide, 9 mm about its post, and the foot of the guard stand over each other by 2 mm along the axles. When the cam has the guard furthest in, around turn 7.45, .06 mm to the left or .26 mm down the y axis and they meet (y 106, z 67 to 72). They are within .5 mm of each other during 1.2 turns of a word. The cam pushes the guard in by shape, so in a print it will rub on the eye, or press on it and make the right handle hard. 28 has .34 mm, 20 has .79 mm. **Cure:** the eye 7.5 mm instead of 9 on that side (3.4 mm of wall stay round the post), or the guard 1 mm thinner on its left.

Why nobody saw it: `close` leaves out `lever of the slide` and `post` against *everything*, as "the slide in its groove". See part 4.

**2. Dry and rough, the right handle needs about 48 N, not 22** (24; computed, `handle`). My sum of the loads agrees with the designer's: 22.8 Nm from the cams, and by the same short formula 22.3 N. But that formula puts .85 for all losses of the drive. At friction .6 the teeth alone use that up. Left out are the bearings: 27 Nm on the shaft press about 280 N on the pinion, which hangs outside its bearing, and the hand pulls further out still.

| friction, plastic | from the solids, with bearings | short formula |
| --- | --- | --- |
| .15, greased | 3 N | 3 |
| .3, soft / stiff | 3 / **7.5 N** | 2 / 5 |
| .6, soft / stiff | 19 / **48 N** | 9 / 22 |

- 48 N is the worst: both bearings loaded the same way, stiff sprung arms. It lasts for 4 % of a word that stores (over 23 N). **The machine lifts at 22.9 N and slides from 15.8 N** (your run of `review5 handle`). So dry and rough it cannot be turned by hand unless it is clamped, and then it is no pleasure.
- Greased, at .3, it needs a third of what would slide it. **So "grease or clamp" should read "grease; the clamp is for the first turns".** Set 3 measures friction: that number decides.
- 22 N would have been under the lift by 4 %, which is no margin either.

**3. What the stop of the right handle takes is twice what the drawing says** (computed, `catch`). `check-drum2 forces` has a 5 in its line, from a time when five turns made a word. It is ten. 20 N at 120 mm give 20.4 Nm on the programme shaft and **371 N at the tooth, not 185**: 19.5 N/mm2 of shear in the tooth, 10.8 in its arm, 19.8 in the shaft, 18.5 in one tooth of the wheel. All under 25, none far under. At 30 N the first three stand at 29, 16 and 30. The check does not follow the model either (120, 5 and 55 are written into it). My own `review5 handle` repeated the 185 N; that is corrected. **Cure:** the right sum, and a tooth 1.5 times as wide.

**4. The rims of the cams are the most pressed places of the machine** (computed, `cams`; nobody had asked, I had not either). 138 N at the heart roller are 470 N at the cam roller. A roller of 7.85 mm on a rim of 2.3 mm:

| | 24, 1 turn/s | 24, 1.5 | 24, 2 | 28, 1 | 28, 1.5 |
| --- | --- | --- | --- | --- | --- |
| N/mm2 in the middle of the line of contact | 69 to 79 | 102 | 122 | 86 | 113 |

PLA begins to flow under a line contact at about 1.7 times its yield, some 85 to 100 N/mm2 (estimated). At 2.7 mm the same places had 94 instead of 102, so the thinner rim costs 8 %, no more. **At one turn a second it should hold while the whole rim carries; at 1.5 I expect a dent where a read brakes (estimated).** If cam and lever stand at opposite ends of their play (part 3), 1 turn a second already comes to about 100. The frame has room: a fork .4 mm wider gives the 2.7 mm back. For now: set 4 has cam A in it. Look at its rim after the 50 reads, before going faster.

**5. The fork of the slide holds the look-up drum by a sliver at 24** (solids, `fork`). Pushed along its axle, the flange meets the fork over 1.02 mm in depth and 4.2 mm in height, at the end of the way. **This is the fault that was found at 20 with .9 mm and called a sliver there.** The cure, tines 2.2 mm longer, is switched on for fewer than 24 places only (`tine` in `drum2-drive.js`). 20 has 2.6 mm now, 28 has 2.0. If the lever stands .5 mm further out, half of that is left, and a rounded corner may slip past it: the drum would then stop between two places (estimated). **Cure:** the same tines at 24. I set them on in a rough trial: nothing but the flange itself is met, and that only for want of the taper which the drawing has.

**6. Sets 2, 3 and 4.** Unchanged from last time: no paper replaces them.

## 2. The new levers

**The jump is real** (computed and simulated).

| squares of | my plate | `plate2.mjs` | stress for 100 N, mine / theirs |
| --- | --- | --- | --- |
| 2 mm | 30.7 | 29.8 | 10.1 / 10.2 N/mm2 |
| 1.5 mm | 31.4 | 29.9 | 11.1 / 11.1 |
| 1 mm | 30.8 | 29.9 | 12.0 / 11.9 |

mm for 1 N at a plastic of 1 N/mm2, lever A, 24. They agree within 5 %. The stress still climbs with finer squares: it sits at the web beside the heart roller. Take a fifth more than the check prints. By my simulation the limits are 3.0 (24) and 2.0 (28), 2.3 and 1.5 with the lock 4 degrees early (your run). **2.75 for 24 is fair, on the careful side.**

**They clear everything** (solids).

- `clear` does not follow the words. It takes 29 places of each lever, turns its disc through all 360 degrees, and keeps every pair in which the roller does not cut the heart: about 8,400 pairs for A and B, 11,500 for a memory lever. **Least way in their plane: 1.46 mm at A and B, 3.10 at the memory levers (24); 1.90 and 3.18 (20); 4.33 and 5.65 (28).** The worst place is a quarter of the way in, 31 degrees round from the roller.
- `words` puts levers, latches, bars and rollers against all other parts, one word from every place of the drum, 80 looks a word: 231,000 pairs at 24, 188,000 at 20. Nothing cuts anything by more than its spring or wedge should.
- What eats the 1.46 mm: walls, play of lever and axle, and bending, together about 1 mm (estimated). Enough, not more. No deeper.
- They print flat, nothing in the air, 8.4 mm high (`bed`).

## 3. Cams of 2.3 mm

- **Beside the fork** (solids, `float`). Only the web side has anything beside the cam: .25 mm (cam R .5). The cams together can shift .96 mm along their shaft, the levers 1.5 mm along theirs. So a cam *will* touch the web now and then, but both give way. It can jam only if layers and walls put the two 1.26 to 1.48 mm wrong; rounding to layers of .2 mm comes to .1 mm. **The .25 mm survives.**
- **What nobody has said:** the same play lets the rim slip sideways under its roller. 2.3 mm carry as drawn. With cam and lever at opposite ends only .9 to 1.2 mm do, and the pressure of part 1 is then 1.4 times higher. A shim ring of the right thickness between the last cam and the barrel would halve that play.
- **On the shaft** (estimated): 11 to 12 Nm on a nave of 5.6 mm press about 20 N/mm2 on the outer quarter of each face, perhaps 50 at the corners. As before; the nave did not change.
- The cams of the search lie flat now (`bed`).

## 4. The checks

**`close` is a good check with a list that is too wide.** I ran it with an empty list (`closeall`, 24): 175 pairs under .3 mm. All of them are meant, except the guard and the slide. But six entries leave out a part against *everything*, and there the next fault can hide as this one did: `lever of the slide|post`, `lever axle|tie|post|bolt|shaft...`, `latch`, `feeler`, `key|comb|gib`, `cap|cheek`. A tie drawn 2.6 mm thicker, so that four heart rollers pass it at a hair, is seen by none of `close`, `press`, `holds` and `solids`. **Cure:** name both sides. `closeall` prints the pairs that belong there. It also looks at one word only, and never along the axles.

Faults planted at 24 (`planted`, `quick`):

| fault | seen by |
| --- | --- |
| lever A 2.5 mm deeper | `reads` (11.6 mm3) |
| lever A 1.2 mm deeper, .3 mm left | **nothing** (`reads` asks for a cut, `close` looks at one word) |
| **cam A 2.7 mm thick again: the fault that row 7 cured** | **nothing** |
| cam B only 1.2 mm thick | **nothing** |
| cam A in the place of cam B | `close`, `holds` |
| tie 5 mm thicker, 61 mm3 in four rollers | not `solids`, `close`, `holds`; `turn` should, not run |
| sprung arms of a disc cut off | `holds` |
| guard 1 mm wider | `close` |
| stops of ring 3 half a millimetre to the right | **nothing**; the margin along the axle is then about 1.25 instead of 1.51 |
| cheek of a cam roller left out | **nothing**; its pin, reckoned as held on both sides, then stands on one |
| ledge for the clamp left out | not run; no check mentions it |

A spring of the cap gone, stops of a ring gone, a rub put back: seen, by your run of `fooled` and by the controls in the logs.

**Asked for:** one more line in `close` that moves each cam .2 mm along its shaft inside its fork, and one for the thickness of each rim.

**`spin` as the mean of five draws: honest.** One draw spreads by .02 to .03, so one draw was a coin at 28. The collar touches the sheet from 3.65 to 16 mm; even pressure gives 11.1 mm, so 11 is right and 13 was wrong. With twelve draws: 24 has 1.22 (1.20 to 1.24), 20 has 1.26, **28 has 1.39 (1.34 to 1.42; three of twelve single draws over 1.4)**. So 28 passes by the thickness of the line, not by luck and not by a moved line: at 13 mm it would have 1.38. Worn in at 9.8 mm it has 1.40. Slippery is worse: at friction .1 24 has 1.33, 20 has 1.39 and 28 has 1.58. **So no grease on the collar and the pads of the axle; the steps should say so.** (all simulated)

**`reads`, `press`, and `holds` along the axles: right as far as they go.** The control of `reads`, a lever 9 mm deeper, is coarse: at 28 it finds 13 mm3. 2.5 mm would test it at 24.

## 5. Right words at one turn a second

| | 24 | 28 | 20 |
| --- | --- | --- | --- |
| words read off the solids (`review3 read`) | 17,740, **0 wrong** | 19,281, **0 wrong** | 15,145, **0 wrong** |
| rows beside the notch when the lock comes, worst friction; lock 4 degrees early (simulated) | .06; .09 | .11; .18 | .05; .06 |
| limit, turns/s; lock 4 degrees early | 3.0; 2.3 | 2.0; 1.5 | 3.6; 2.8 |
| 200 machines, errors x 2, my grouping | 0 wrong | 3 wrong (2 before; chance) | 0 wrong |
| axle turns back a whole row wherever the left handle may stand | yes | as before, not run again | yes |
| keys: rows in which one carries alone | 0 | 0 before | 0 |
| feelers near the middle that would run to the wrong side | 0 of 319 | 0 before | 0 of 189 |
| strips in wrong slots / turned: least plastic in the way, mm3 | 12.5 / 28.5 | 12.5 / 24.5 before | 12.5 / 28.5 |

No regression.

## 6. 20 / 6 / 1, the fallback

**Yes, on paper it is cured, and it is the easiest of the three to turn.**

| cured fault | what I found (solids unless said) |
| --- | --- |
| pawl against its ratchet | the axle turns back over a row wherever the left handle may stand (`review3 pawl`) |
| lock lever and the cam of the search; wedge on lever A | nothing cuts in 20 words (`words`); wedges stay 3 mm from lever A |
| lift | binds at friction .8 (their log, not my own sum) |
| guard and the right handle | the left handle can stand .056 of a turn on and .001 back (`review4 handle`); that the right one cannot turn back is their log, not mine |
| fork of the slide | holds the flange by 2.6 mm at least (`fork`), "3 mm" in the document |

- 15,145 words off the solids, none wrong. 0 of 200 sloppy machines wrong at twice the errors (2 with my extra terms), 32 at 2.5 times.
- Limit 3.6 turns/s, 2.8 with the lock 4 degrees early. At 1.5 turns/s .08 of a row beside the notch, 85 N at the roller, nothing over 11 N/mm2 (simulated, computed).
- Levers clear their discs by 1.90 mm. The handle needs the same as at 24: the cams are the same.
- Not looked at at 20: taking apart, the test sets, `turn`.

## 7. 28 / 8 / 2

**Still something to build, but not first, and only at one turn a second: ten seconds a word.** There it stands well: .11 of a row beside the notch, key alone 18 N/mm2, pins 10, limit twice the pace. At 1.5 it has nothing left: with the lock 4 degrees early that is its limit, by the designer's sums pins and lever stand at 24 of 25 and a key alone at 28, the rims of the cams at 113. The spin is even enough by a hair and uneven with oil. It is not a machine to be hurried. By the lock, 24 at 1.5 turns a second stands where 28 stands at 1 (.11 of a row). **Build 24 first; 28 only when set 4 with the weights for 28 (106 g a cup) has failed no earlier than 2.**

## 8. The test sets

**Set 6** (solids, `set6`). Of the three faults I said it missed, the measures catch two:

| fault | table | measures | step "held" in the window, drawn -2.3 mm |
| --- | --- | --- | --- |
| ring 2 8 mm aside | 0 of 96 | **3** (31.4) | -2.5 |
| feeler leans .3 / .7 / .85 of its way | 0 | **1 and 2 / 1 and 2 / 2** | -2.5 |
| **pegs 3 / 5 mm short** | 0 | none | **-5.3 / -7.3** |
| both rings 4 or 5.3 mm to the left | 0 | none | -2.5 |
| both rings 7 mm to the left | 53 | none | - |
| blade 1.5 degrees askew | 0 | none (3.3, asked 3.0) | -2.5 |

Pegs 5 mm short matter: the machine lets the pawl go below -5.7 mm, so a held row would pass as allowed. The window shows it if somebody reads it. **Add a fourth measure, no reprint: the carriage stands at -2.3, -8.6 and -14.8 mm at its three steps, each within 1.** And a fifth: along the axle, the side of a feeler stands 3 mm inside the edge of its peg (13.0 and 16.0), within 1.

**Set 4: the table of paces is right** (one turn of the crank in 10 s, 6.7, 5, 3.3; a read of 70 degrees takes 1.9 s, 1.3, 1, .65). With 49 g a cup I get the last good pace at **3.0** turns/s for slippery, soft plastic, 3.5 to 5 otherwise (simulated). "About 2.75" is a fair number to write down. **Under 2 something is wrong.** A cup a quarter too light moves it to 3.5 only, so weigh them. Clamp the bench.

**Sliced again after the cam change:** set 1 60 g, 5 h; set 5 110 g, 10.7 h; set 6 390 g, 34 h; set 4 686 g, 41 h. As in the document, set 4 6 g less. One warning is missing there: **plate 1 of set 1 also draws "low bed adhesion": brim.** Sets 2 and 3 were not sliced again; the cam change does not touch them.

## 9. The rest

- **The ledge for a clamp can be used** (solids, `ledge`): 34 x 40 x 9 mm at the inner side of the end sheet, 138 mm free over it, open to the front. The clamp must reach 46 mm past the end of the foot, plus the ledge: one with 80 mm of throat. The ledge bends across its layers: 3.1 N/mm2 at its root for 100 N, 9.3 for 300. Hand-tight is enough: 100 N hold the 48 N of part 1 against lifting over the long side (computed) and against sliding (estimated, table friction .3). Say so in the steps.
- **The stop is felt:** nothing is needed in the last 12 degrees, .1 N at most.
- **Still open from earlier readings, in no test set:** pawl and search under load, the gears of the look-up drum with the slide, eight feelers together, wear; the force with which a strip clicks; how far the springs of the cap tire (guessed).
- `drum-variants.md` says "open: nothing" for 24. That should name the slide: guard and fork.

- **Four degrees early or late** (`review4 plan`, 24): all moving solids of a storing word, nine groups of cams, both ways. Nothing touches but 3 mm3 of the sprung nose of disc B on a key with cam B early: harmless, as before.

## 10. What ran, on which machine

    node tools/review6.mjs MODE... model=NAME      # modes and what they ask: at the head of the file

| | 24 | 28 | 20 |
| --- | --- | --- | --- |
| `review6` lever, cams, catch, bed, set6, planted / quick | yes | - | - |
| `review6` clear, handle, spin, guard, fork | yes | yes | yes |
| `review6` words, float, ledge, closeall | yes | - | yes |
| `review3` read | yes | yes | yes |
| `review3` pawl, keys, strength, light | yes | - | yes |
| `review4` handle, feelers | yes | - | yes |
| `review4` plan, 4 degrees | yes | - | - |
| `review5` rings, strips, springs | yes | - | yes |
| `review5` push, tests | yes | - | - |
| `review5` speed | yours | yours | yes |
| `review2-errors` 200 | yes | yes | yes |
| `check-drum2`, all modes | yours | yours | yours |

- **Not done:** taking apart; `turn` on the planted copies; `planted` (the whole check on each copy) was stopped after three because one copy takes five minutes and more; `quick` runs four checks and not `turn`. The second lever copies filled a little of their own bore; that is mended in the tool, and only the clean results are in the table.
- **Not done:** sets 2 and 3 sliced again; the test sets for 20 and 28; clamping and tipping at friction other than .3.
- Kinds of numbers I lean on and cannot check: friction, the stiffness and yield of the plastic, how far the springs of the cap tire.
