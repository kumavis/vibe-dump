# First prints of the drum machine

Print these before anything whole. Five sets, worked by hand on a desk. **Nothing here has been printed.** Grams and hours are from the slicer; forces and times come from the simulation.

    node tools/make-drum2-tests.mjs FOLDER

writes one stl a plate and `tests.txt` with the list. A name that ends in `solid` is printed with 100 % infill, one in `light` with 15 %. Layers .2 mm, nozzle .4 mm, a brim where the list says BRIM.

| set | tests | parts | plates | grams | hours |
| --- | --- | --- | --- | --- | --- |
| 1 | fits | 9 and the coupon | 3 | 58 | 5 |
| 2 | sleeve, disc, keys, comb | 11 | 4 | 547 | 32 |
| 3 | rocker and barrel, with the bench | 33 | 8 | 783 | 59 |
| 4 | heart lever and lock, with the weight of the drums | 22 | 5 | 707 | 43 |
| 5 | strips of the look-up drum | 11 | 2 | 57 | 6 |

**Sets 2 to 4 build on each other;** 1 and 5 stand alone. Parts not marked "test only" are the parts of the machine and can go into it later. A set with two feelers, a ring, the knife edge and the blade is not drawn yet.

The first question is the cheapest: print set 1, and stop if it fails. Then 5, then 2.

## 1. Fits

**Print** the coupon ([coupon.md](coupon.md)), the board with its two pegs, one gib with a piece of sleeve and hub, one tie end with a piece of sheet and a wedge.

**Do.** The board has five square and five round holes, with .05, .1, .15, .2 and .25 mm of play a side; dots count them. Push each peg through each hole, from both faces. Put the hub piece into the sleeve piece and press the gib in with a thumb. Put the tie end through the sheet and press the wedge in.

| look at | passes if | if not |
| --- | --- | --- |
| pegs | they slide at **.15 (three dots)**; .05 does not have to | first slide at .2: set the slicer's X-Y compensation to -.05 and print again. At .25 or never: raise `FIT` in `drum2-parts.js`. Every joint on a square then turns more, and the sums must be run again |
| gib | goes in by hand, stands out by less than 2 mm, then nothing can be rocked | too tight or too loose: `GIB.thin` by .1 |
| wedge | pulls the shoulder against the sheet and stays when the tie is shaken | `SLOT` |

## 2. Sleeve, disc, keys, comb

**Print** the sleeve, one disc, four keys, the comb, the ring that keeps the discs, a short axle and two stands.

**Do.** Slide the disc on from the right, then the ring, half a row round. Put the four keys into their slots, their heads into the comb. Put the axle through and lay it in the two stands. Push the comb to the left with two fingers and pull it back: 6.2 mm. 200 times dry, 200 times with a little grease. Then with the keys out try to turn the disc.

| look at | passes if | if not |
| --- | --- | --- |
| the keys | all four come out fully and go back every time, by the comb alone | one sticks half way: friction is over .6, or the slot is rough. Grease; then a flatter slope: `KEY.go` longer |
| the comb | 5 N moves it. The simulation says up to 7 N at the comb for 1 N that holds a key back at friction .6, 1.4 N at .3 | the same |
| disc with keys out | turns **less than .3 mm** at its bore (.18 drawn) in every one of the 28 rows | wider keys (`KEY.wide`) |
| disc with keys in | clicks from row to row under a finger and stays | the spring arms (`armT`) |
| flank of a key after 400 times | no dent to be seen. One key can carry alone in 16 of 28 rows | five keys, or thicker discs |

## 3. Rocker and barrel

**Print** the right sheet and the end sheet with their feet, a third sheet, ties, lever axle, programme shaft with a crank, rocker, bolt, barrel. This is the bench for set 4 too.

**Do.** Build it round the sleeve of set 2, without the disc. **The crank tells the degrees: it hangs straight down at 0 and turns clockwise, seen from its own side; at 90 it points left.** Turn it slowly, 20 turns. Then lay a thread round the flange of the sleeve (radius 80 mm), hang a weight on it, and find the weight that just turns the sleeve while the comb is pressed home.

| look at | passes if | if not |
| --- | --- | --- |
| keys | they go out and in twice a turn; none sticks | set 2 again, then the groove of the barrel |
| drag on the sleeve while the comb is pressed (crank between 60 and 260 degrees) | **50 to 300 Nmm: 65 to 380 g on the thread** | under 50: the axle overshoots its place; press further (`PRESSED`). Over 300: it takes a very strong flick; press less |
| crank | goes round with one hand | look for what rubs |

## 4. One lever and the lock, with the weight of the drums

**The one that matters most.** It tests the fault of the third reading: does the axle stand still before the lock comes in?

**Print** lever A with its rollers, cam A, the lock lever with its cam, one disc, gibs, and a wheel with four cups. The wheel stands for the drums.

**The weight.** Without it the test says nothing. Both drums and what turns with them have 4.5 g m2; sleeve, disc and empty wheel have 1.6. **Fill 88 g of nuts, screws or small coins into each of the four cups,** weighed on a kitchen scale and packed so that nothing rattles, and close the lids with tape. All four within 2 g, or the wheel turns by itself.

**Do.**

1. Turn the crank to 60 degrees. The lever has just written the disc and come out. Make a pencil mark on the wheel and one beside it on the third sheet: the lever has just written this row.
2. Turn the wheel by hand by any number of rows and let go.
3. Turn the crank on through the read (from 215 to 285 degrees) at the pace to be tested, and look at the marks.

| pace | crank | through the read |
| --- | --- | --- |
| one turn of the machine's handle a second | one turn in 10 s | 2 s |
| 1.5 | one in 6.7 s | 1.3 s |
| 2 | one in 5 s | 1 s |

| look at | passes if | if not |
| --- | --- | --- |
| marks, at one turn a second | **the wheel comes back to its mark 50 times of 50,** from all sides, and the lock goes in without a knock | one row off: the axle still swings when the lock comes. Close the lock later (`PLAN2.free`), brake more, or make the drums lighter |
| at 1.5 | the same; a soft knock is allowed (.26 to .34 of a row beside the notch, computed) | the limit is what passed here, not what is computed |
| at 2 | it should fail now and then (computed .8 of a row). **If it never fails, look whether the weight is in** | the drag is higher than assumed: good |
| lever and pin of the roller | nothing bends to the eye, no white line at the web | a thicker web (`WEB`) |
| disc | does not slip in its row while the keys are in the sleeve | stiffer spring arms |

## 5. Strips of the look-up drum

**Print** the foot of the core with three slots, three short strips, both sides of the seam of the core with four bow ties, the middle ring.

**Do.** Hold a strip over its slot, 3.6 mm too far from the foot, push it straight in and then towards the foot. Number 1 belongs into the first slot, then 2, 3. Then try each strip in the two other slots. Join the seam, press the bow ties in, lay a straight edge along the core across it.

| look at | passes if | if not |
| --- | --- | --- |
| a strip in its slot | goes in with a finger; the tip of its peg can be moved **less than .6 mm** each way | tight: `STRIP.play` in `drum2-strips.js` from .1 to .15. Loose: .05 |
| a strip in a wrong slot | **stands out by 3 mm** and does not go further with a thumb | the stops are rounded: `KEYS.stop` higher |
| seam | no step over **.1 mm**, no turning play to be felt | a step or play: tighter teeth. If that does not help, the core has to be one tall piece |
| peg | does not break when pushed sideways with a finger (computed: 80 N) | print hotter; look for a gap between the lines |

The study of the drums has a test of its own for the seam of a **word drum** in two halves (`print-study.mjs parts FOLDER test`). The machine keeps that hub in one piece, so it is needed only if the tall hub fails on your printer.

## What each result changes

- **Set 1 fails:** nothing else is worth printing with these settings.
- **Set 2 or 3 fails:** discs and axle cannot be coupled this way. The drawing needs another coupling; frame, search and look-up stay.
- **Set 5 fails:** the look-up drum goes back to staves; nothing else changes.
- **Set 4 passes at one turn a second:** the memory works as drawn, and lighter drums can only help. **It fails also at half a turn:** the read by a heart does not carry these drums; lighter drums come first.
