# Fourth reading of the second drawing (seventh round, `f97b7b89`)

**Verdict, to quote:** *Print test sets 1, 5 and 6 for the machine of 24 places now, but turn the short knife edge and the rods of set 6 on their sides first. By solids and by simulation I found nothing that would make the machine of 24 places, or that of 28, write a wrong word at one turn a second. I would not print the machine whole after sets 1, 5 and 6 alone: they do not touch the memory. I would after all six, with set 4 failing no earlier than 1.8 turns a second and two small rubs cut away. The claimed limits of 1.95 and 2.1 are too high: the heart lever is softer than the check takes it to be. I get 1.7 and 1.8, and 1.3 and 1.4 if the lock comes 4 degrees early. One turn a second stays right; 1.25 is the most I would write down.*

**Nothing has been printed, by anyone.** Labels: *solids* = measured on the drawn bodies; *simulated*; *computed* = from forces and sections; *sliced*; *estimated*; *guessed*. Every trial below is a mode of `tools/review5.mjs`, or of `review3.mjs` and `review4.mjs`, which now take `model=NAME`. The design files are unchanged. "24" is 24 places / 7 hidden / 1 disc, "28" is 28 / 8 / 2.

## 1. Would they write right words at one turn a second?

**Yes, both, as far as solids and simulation can say.**

| what I ran | on | 24 | 28 |
| --- | --- | --- | --- |
| `review3 read`, words off the solids | both | 17,740 words, **0 wrong** | 59,962 in three models, **0 wrong** |
| `review5 speed`, rows beside the notch when the lock comes, 1 turn/s, worst friction | both | **.09**; lock 4 degrees early .18 | **.13**; .21 |
| the same at 1.5 turns/s | both | .28; .44 | .32; .50 |
| `review3 keys` | both | two or more keys in every row; pressed home 1.04 | the same |
| `review3 pawl`, `review4 handle` | both | the axle turns back over a whole row wherever the handle may stand; left handle .055 on, .001 back | the same |
| `review3 fit` | both | code plates, rings, strips refuse to be turned; the look-up drum half a turn round fits (the setting pins tell) | the same |
| `review3 light` | both | weakest is the guard, 2.7 times friction .6 | 2.7 |
| `review4 feelers` | both | 271 pushed feelers near the middle, 0 on the wrong side | 330, 0 |
| `review4 plan`, nine cam groups 4 degrees early and late | both | 1 mm3 of a disc on a key, once: harmless | 10 mm3 of a disc's sprung nose on the sleeve: its usual click |
| the same, 14 degrees, as a control | 24 | 10 of 18 collide | not run |
| 200 machines with twice the errors, my own sums (`review2-errors.mjs 200 MODEL`) | both | 1 wrong; 8 with my extra terms | 2; 4 |

The lock goes in untouched up to .41 of a row and into a wrong notch from .5.

### Which checks of the designer really ran on 24 places

Three parts of `check-drum2.mjs` fall back to the machine of 28 places and say nothing:

- **`assembly`** starts `check-assembly.mjs stand` without the model (found by the lead).
- **The second throw of 200 machines** starts `review2-errors.mjs 200` without the model. **I ran it for 24: see the table above. It passes.**
- **The controls of the margins** (hearts three times smaller, bumps lower and so on) are always made on the machine of 28. That is harmless, but they do not show that a fault would be noticed on 24.

One test table in `whole` is a model of its own, on purpose. All other modes used the machine that was named; the two logs differ there line by line. I ran `check-assembly.mjs stand model=drum-tales-small-stop-24` as well: **it passes,** every part comes off, none has more than 1.5 mm of way.

## 2. The new shapes

**Rings on their stops: good.** (solids, both machines)

- Turned, in steps of 3 degrees: at least 116 mm3 in the way. Upside down: at least 75.
- **In the place of another ring:** further left it would have to pass its own stops. It meets 54 mm3 there. Further right nothing stops it, but then the next ring has no room.
- **A stop .1 / .2 / .3 / .4 mm off:** the margin along the axle is 1.45 / 1.39 / 1.34 / 1.29 instead of 1.51 (computed). So "1.53 if true to .2 mm" is too kind: .2 mm more costs a tenth. It is not a knife edge. One ring is 22.2 mm, exactly 111 layers, which helps.
- The slopes under the stops print: the slicer has no warning for hub and rings.

**Strips: good.** (solids)

- All wrong slots refuse, 552 and 756, least 12.5 mm3. **Turned end for end none goes home** (three slots tried for each strip): at least 27.8 mm3 at 24 places, 24.5 at 28.
- **At 28 places a turned strip can still drop into its slot 3.6 mm too far right,** with nothing in the way. It cannot be pushed home, and the flange does not go on. At 24 places it does not even drop in. So "does not go down into any slot" in `drum-tests.md` is right for 24 and wrong for 28.
- **Not clicked:** the flange meets the strip from .3 mm on (13 mm3) and pushes it home. The click only holds it until the flange is on.
- **One tongue missing:** .15 mm of play, still held. **Both missing:** nothing holds the strip.

**The sprung cap: works, but the springs are not what holds the strips.** (computed)

- New: 6.7 to 10.6 N/mm2 at the root, 4.7 to 7.4 N in all. That is low, but PLA creeps under any lasting load. After some years I would count on half or less (guessed).
- **If they go slack nothing falls out:** by solids the flange can go .15 mm, and the tongues stand 3.4 mm deep.
- **What nobody has said: the slide holds the look-up drum by its flange.** To the right it pulls the drum through the six springs. It needs 1.2 to 2.4 N at 24 places, 1.5 to 3.0 at 28. New springs do that. With a fifth of their force left the drum stands .11 to .16 mm behind the lever. The margin along the axle falls from 1.51 to about 1.4. No fault, but it belongs in the sums.

**The core in one piece:** 184 mm and 16 h at 24 places, 206 mm and 19 h at 28; no support, no warning (sliced). **The profile we use has no maximum height in it, the slicer then takes 200 mm and refuses the core of 28.** With 256 it goes. Check the printer.

**The collar: does its work.** The axle leans on it after .10 to .15 mm, disc A only after .40 (solids). It bears from 4 to 16 mm radius, so 13 mm as its lever arm is a little kind; about 11 is the mean. The stub axle has the only warning among the new parts: *floating bridge anchors, long bridging extrusions*. Look at the underside of its collar.

| sliced for 24 places | hours, slow / fast profile | grams | warnings |
| --- | --- | --- | --- |
| core of the look-up drum | 16.0 / 9.9 | 175 | none |
| hub of the word drum | 15.4 / 8.9 | 196 | none |
| ring 1; ring 3 | - / 1.5 each | 29 | none |
| strip 1 | - / .4 | 8 | none |
| flange; cap | - / .9; .1 | 21; 1.4 | none |
| stub axle with collar | - / .7 | 19 | bridges |
| lever A, solid | - / 2.5 | 98 | none |

## 3. The stiffer levers

**The levers are stiffer than they were, but not as stiff as claimed.** `check-drum2.mjs` bends lever A from the cam roller to the heart roller, as if it were clamped at the cam. It is not: it turns on its pivot, and **the 56 mm between pivot and cam bend as well.** Shear is missing too.

| lever A, mm for 1 N at a plastic of 1 N/mm2 | 24 | 28 |
| --- | --- | --- |
| `check-drum2.mjs` | 36.7 | 42.4 |
| my bars, cam to heart, plus pivot to cam | 32.7 + 11.2 = 43.9 | 37.9 + 12.4 = 50.3 |
| my plate of small squares, from the solid | 68 | 77 |
| so 1 mm at the roller takes, with axle and shaft, soft plastic | **22.5 N,** not 36 | **18.8 N,** not 28.7 |

The plate is the soft end: it also gives way where the pins press. The truth lies between the bars and the plate. I used the plate.

**The limit** (simulated, disc and axle as two bodies, .4 of a row allowed; the worst case is slippery soft plastic):

| turns a second | 24 | 28 |
| --- | --- | --- |
| designer | 2.1 | 1.95 |
| my simulation **with the designer's stiffness** | 2.2 | 1.9 |
| my simulation with my stiffness | **1.8** | **1.7** |
| the same, lock 4 degrees early | **1.4** | **1.3** |

The second line says that the two simulations agree; only the lever makes the difference.

**Stress** (computed, N/mm2, worst friction, my forces; designer's in brackets where its log has them):

| 24 places | 1 turn/s | 1.5 | 2 |
| --- | --- | --- | --- |
| roller of the heart, N | 71 (121) | 127 (223) | 174 |
| pin of a cam roller | 7 | 12 (21) | 17 |
| pin of a heart roller | 7 | 12 (21) | 16 |
| lever beside the cam, as a bar | 7 | 12 | 16 |
| the same in its sharpest corner | 16 | 28 | 39 |
| key, all on one | 9 | 13 | 17 |
| right handle, N, from the read alone | 11 | 15 | 19 |

- **Pin of the cam roller:** under the allowed 25 at one turn a second by both. `check-drum2.mjs` looks at 1.5 only. Its own force grows with the pace, so at its claimed 2.1 the pin would stand at about 27 to 29 (estimated). By my forces it stays under 20.
- **The sharp corner beside the cam roller** has a stress 2.3 times that of the bar. It lies in the layers, so it holds; a rounding of 3 mm there costs nothing.

**The handle.** The logs say 9 N at friction .3 and **32 N at .6** on 105 mm for 24 places.

- **The machine moves before it breaks.** It weighs 5.2 kg. Pulled up at the grip it lifts at 23 to 25 N, and at friction .3 it slides on the table from 15 N (computed). 28 places: 25 to 29 and 18 N. So at friction .6 nobody can crank it without holding it down.
- **The catch** takes 16 N/mm2 in its tooth at 32 N instead of 10 at 20 (computed from the designer's number). It holds. But **a hand that is used to 32 N does not feel the stop,** and will push harder there.
- **32 N is not acceptable for a machine of poems; 9 N is.** Grease the cams, put rubber or a clamp under the feet, and measure in set 3. If the crank needs more than 15 N, take ten turns at 24 places as well: that is a fifth less (estimated).

## 4. What the fitted frame has lost

- **The trainer's fault is cured.** "The row before stays beside the nub": 2.07 at 28, **2.39 at 24,** 2.84 at 20, 3.55 at 16 (computed). In no size is another line under 1.5, except the 1.01 that only rubs.
- **Two rubs are new at 24 places** (`frame`, `close`; solids). Both pairs had more than .5 mm at 28.
  - **Bar R, left arm, touches its own cam** from turn 5.50 to 5.80, by .05 mm. With .2 mm of print error the arm rides on the cam instead of its roller. It lifts bar R a little and rubs; it does not write a wrong word by what I see.
  - **The left arm of the lift lever passes .05 mm over the left cam and the finger of the left handle** while that handle turns. It will rub on every word.
  - Cure for both: cut .5 mm away from arm and lever.

## 5. The checks that were changed

| | my judgement |
| --- | --- |
| a. key strength counts two keys, one with 2/3 | **half a moved goalpost.** Two keys do stand in every row, that is real. But which carries first hangs on .1 mm, so the first may carry nearly all. Count one key: at one turn a second 9 N/mm2 by my torque, 14 by the designer's; at 1.5, 13 and 24. Layers part near 26. **At one turn it holds either way; at 1.5 the honest number has no reserve by the designer's torque** |
| b. the "wedge 6 degrees early" control runs at the limit | **honest.** With my levers it is still noticed at 1.5 (.59 of a row at 24, .75 at 28). At one turn a second it is not noticed, because there it does no harm (.23, .29) |
| c. spin counts the collar | **honest physics, on the line.** The drag is real. Four draws at 28: 1.33 to 1.39 with it, 1.42 to 1.48 without, so the draw alone moves the result by .06 and the check may flip. At 24: 1.20 to 1.23, clear of the line |
| d. flange and cap may overlap by 35 mm3 | **honest, but blind.** 28.6 mm3 in six feet, .35 mm deep, just what the springs give. An upper limit cannot see a missing spring; ask for a least overlap as well |

## 6. New faults for `holds` (24 places)

| fault | `holds` | `solids`, `start`, `station`, `marks` |
| --- | --- | --- |
| strip 5 not clicked, 1 mm too far right | **seen** | not seen |
| cam of the lift 6 degrees round | **seen** | seen |
| rings 3 and 4 changed over | no | seen |
| ring 3 on the stops of ring 4 | no | seen |
| stops of ring 3 left out on the hub | no | seen |
| stops of one slot left out in the look-up core | no | seen |
| a feeler turned round | no | seen |
| **one spring of the cap left out** | **no** | **no** |
| **all springs left out** | **no** | **no** |
| **the cap left out** | **no** | **no** |
| **collar and shoulder of the axle left out** | **no** | **no** |
| **pins of the heart rollers half as thick** | **no** | **no** |

**`holds` sees 2 of 12.** It never asks about a single ring, the flange or the cap: rings move with the hub, and strips are tried against a flange that stands still. **Add as movers: every ring along the axle, the flange, the cap.** Together the modes find 7 of 12. For the last five: a mode `press` that asks for a least overlap (spring on flange, .2 mm deep), the collar as the first thing that touches when the drum is pushed left, and the thickness of the pins read from the solid; `speed` takes it from the plan. I did not run `turn` on these copies.

## 7. The test sets for 24 places

- **Weight of set 4: right.** 49 g in each cup: .40 + .79 + 1.61 = 2.80 g m2, the machine has 2.79 (solids, computed).
- **The pace table of set 4 is wrong for 24 places.** It says one turn of the crank in 10 s. With eight turns a word it is **8 s,** 5.3 at 1.5 and 4 at 2. As it stands the bench is tested a fifth too slowly.
- **What set 4 will show** (simulated): it fails at 1.8 turns a second with slippery soft plastic, 2.4 at friction .3, 2.9 stiff. A quarter too little weight moves that by .3 to .5 only. "Half the pace at which it fails" is a good rule.
- **Set 5: right.** Strip 4 goes into every slot of the right end; turned it meets at least 62 mm3 (solids).
- **Set 6 can fail for the right reason, but only for large faults** (solids). The table notices a ring one row round (40 of 96 places) and pegs 7 mm short (33). **It does not notice a ring 8 mm beside its place, pegs 5 mm short, or a feeler that leans three tenths of its way.** So 96 of 96 says that the principle works, and nothing about the margin. Add three measures: the gap from tip to peg beside it, the lean at rest, the ring from its neighbour.
- **Set 6 prints two things the wrong way.** The short knife edge stands upright, 58 mm high on .1 cm2, and the rods stand 89 mm high on .8 cm2. In the machine the same parts lie. The slicer warns of *low bed adhesion, loose extrusions*. The names begin with "short" and "rod", so the rule that lays long bars down does not know them.
- **My wishes for sets 2 to 5 were taken as I meant them:** the loaded key, the clamp, faster until it fails, the turned and the whole strip.

**Still without a test:** the pawl and the search with both handles; the look-up drum with its gears and slide; eight feelers at once; the sprung cap after months; wear. The bench of set 3 stands only 10 mm inside its left foot; clamp it.

## 8. The table, and is 24 / 7 / 1 the right choice?

| spot check (`table`) | 28/8/2 | 28/7/1 | 24/7/1 | 24/8/2 | 20/6/1 | 16/6/1 |
| --- | --- | --- | --- | --- | --- | --- |
| size, parts, axle | agree | agree | agree | agree | agree | agree |
| limit, theirs | 1.95 | 2.15 | 2.1 | 1.9 | 2.75 | 3.75 |
| limit, mine | 1.7 | 1.8 | 1.8 | 1.7 | 2.3 | 2.9 |
| mine, lock 4 degrees early | 1.3 | 1.4 | 1.4 | 1.4 | 2.1 | 2.6 |

For sizes other than 24 and 28 I took the bending of axle and shaft from 24 or 28.

**The recommendation is sound, with one honest caveat.** Against 28 it does not hang on where the designer stopped: 12 parts less, two fifths less to turn, everything 22 mm shorter, and both were checked to the end. **It is not faster in safety, though:** 1.8 against 1.7. Against 20 the comparison is not finished. Its four faults are small and could be cured, and it has a real reserve (2.1 even with the lock early). What decides is what it can tell: 96 statements against 165 (trainer's count). That is a choice of taste, not of mechanics. **If set 4 fails under 1.5 turns a second, go to 20.**

## 9. One crank

**A differential does do what is claimed on a held row and after a word is chosen:** the side that is stopped stands, the other turns. Three things are not as the sketch has them (computed, `crank`):

- **The force lands on the other stop.** An open differential gives both sides the same torque. While the right side works, the *finger of the left handle* takes all of it, in every word: 34 N at friction .3, 120 N and 34 N/mm2 at .6. The catch, which the sketch worries about, takes hardly 5 N.
- **When both sides are free, the search always goes first,** because it needs 15 to 55 times less. That is the first thing that would go wrong: the search begins before the lock is shut.
- **It cannot tell "held for a moment" from "the poem is over".**

A cam that locks one side at a time would be better than a differential. After the first print, as the designer says.

## 10. Before printing

1. Set 6: knife edge and rods lying; three measures.
2. `drum-tests.md`: pace for eight turns; "goes down" for a turned strip at 28.
3. Bar R's left arm and the lift lever: .5 mm away. Not needed for sets 1, 5 and 6.
4. `loads` in `check-drum2.mjs`: bend the lever between pivot and cam as well, and correct 1.95 and 2.1.
5. Pass the model on to `assembly` and to `review2-errors.mjs`.
6. `holds`: rings, flange, cap.

**Order:** 1, 5, 6, then 2, 3, 4, then the whole machine.

## Corrections to my older readings

- In the [third reading](drum-review4.md) I took 19 and 30 N for 1 mm at the roller, close to the designer's 18. That number had the same gap: the piece between pivot and cam was missing. So my limits there were too kind as well. The pace of one turn a second is not touched.
- There I also wrote that rings can still be swapped. In this drawing they cannot.

## What I ran, and what is open

```
node tools/review5.mjs rings strips springs push lever bend speed goal handle frame close table tests crank
node tools/review5.mjs fooled ; node tools/review5.mjs suite     # half an hour each
node tools/review5.mjs slice FOLDER                              # then prusa-slicer with cfg.ini or fast.ini
node tools/review3.mjs read pawl keys strength fit light model=drum-tales-small-stop-24    # and without model=
node tools/review4.mjs handle feelers plan model=drum-tales-small-stop-24
node tools/review2-errors.mjs 200 drum-tales-small-stop-24
```

**Open:** anything printed; the force that opens the click of a strip; how strongly the two rubs brake; how fast the springs creep; the handle at friction .6 with all cams at once, which I took from the designer's sum; the plan at 14 degrees on 28 places. I did not repeat the designer's whole suite; the lead did.
