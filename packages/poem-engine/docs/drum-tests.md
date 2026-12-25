# First prints of the drum machine

Print these before anything whole. Seven sets, worked by hand on a desk. **Nothing here has been printed.** Grams and hours are from the slicer; forces and times come from the simulation.

    node tools/make-drum2-tests.mjs FOLDER drum-tales-small-stop-24

writes the pieces of the machine that is proposed (24 places, 7 hidden units, 1 disc); without the name, those of the machine of 28 places. It writes one stl a plate and `tests.txt` with the list. A name that ends in `solid` is printed with 100 % infill, one in `light` with 15 %. Layers .2 mm, nozzle .4 mm, a brim where the list says BRIM, **and for the whole of these plates: set 1 plate 1, set 3 plates 1 and 2, set 6 plate 1, set 7 plate 1.** **The printer must be able to print 225 mm high** for the whole machine (the hub of the word drum and the core of the look-up drum stand upright; the test pieces stay under 120 mm). Tell the slicer the height of your printer: with no entry some assume 200 mm and refuse the core.

| set | tests | parts | plates | grams | hours |
| --- | --- | --- | --- | --- | --- |
| 1 | fits | 9 and the coupon | 3 | 60 | 5 |
| 2 | sleeve, disc, keys, comb | 11 | 4 | 516 | 30 |
| 3 | rocker and barrel, with the bench | 33 | 7 | 778 | 57 |
| 4 | heart lever and lock, with the weight of the drums | 22 | 5 | 737 | 43 |
| 5 | strips of the look-up drum | 8 | 1 | 112 | 11 |
| 6 | two feelers over two rings | 20 | 5 | 391 | 34 |
| 7 | two shafts, a bearing with rollers, the rings to choose from | 41 | 2 | 221 | 21 |

The table is for the machine that is proposed, **24 places,** 2.8 kg, 201 hours. **Sets 1, 5 and 6 are the same files, byte for byte, as after the eighth and the ninth round:** they are cleared for printing. In the tenth round eight plates changed (set 2 plate 1; set 3 plates 1, 3, 4 and 7; set 4 plates 1, 4 and 5) and set 7 is new; those ten were sliced again, the others are as they were. Whoever printed one of the eight before: the rows are .4 mm longer, the barrel of the keys and the end sheet have changed, so print it again.

**Where the slicer warns** (24 places; the closing reading also saw "loose lines" on set 3 plate 4 and on both plates of set 7, so look at the preview there too): bridges that begin in the air on set 1 plate 1, set 2 plates 1 and 3, set 3 plates 4 and 5, set 4 plate 4, set 6 plates 2 and 5, set 7 plates 1 (the two shafts lie on a flat, their round parts hang 1.5 mm) and 2 (the bores of the blocks): look at the preview, and turn on supports from the bed for the end sheet (12 mm in the air) and the short carriage (7 mm). Little hold on the bed on set 3 plate 2 and set 6 plate 1, small solid parts: a brim. The knife edge and the rods of set 6 lie down as in the machine since the eighth round.

### The same sets for the fallback, 20 places

    node tools/make-drum2-tests.mjs FOLDER drum-tales-small-stop-20

**All seven sets go together and all 26 files are sliced:** 2.7 kg, 192 hours. In the drawing no two of 793 pairs of parts stand in each other, and set 6 agrees in 80 of 80 places (20 rows, four ways to lean). The numbers in this page are for 24 places; at 20 each cup of set 4 takes **26 g** instead of 52, the bench weighs 2.0 kg, and `tests.txt` has the lengths and the table of rows. Coupon, set 1 plate 2 and set 3 plates 2 and 6 are the same files as for 24. Brims as above. Slicer, no supports set:

| set | plate, infill | grams | hours | the slicer warns of |
| --- | --- | --- | --- | --- |
| 1 | coupon | 2 | 0.2 | none |
| 1 | 1, solid | 29 | 2.3 | bridges that begin in the air |
| 1 | 2, light | 24 | 2.3 | none |
| 2 | 1, solid | 393 | 21.5 | bridges that begin in the air |
| 2 | 2, light | 87 | 6.6 | bridges that begin in the air |
| 2 | 3, light | 4 | 0.4 | none |
| 3 | 1, solid | 414 | 22.8 | none |
| 3 | 2, solid | 5 | 0.6 | little hold on the bed (brim) |
| 3 | 3, light | 76 | 7.4 | none |
| 3 | 4, light | 96 | 9.0 | bridges that begin in the air, loose lines, long bridges |
| 3 | 5, light | 67 | 6.4 | bridges that begin in the air, long bridges |
| 3 | 6, light | 42 | 4.0 | none |
| 3 | 7, light | 76 | 7.0 | none |
| 4 | 1, solid | 180 | 10.6 | none |
| 4 | 2, solid | 100 | 5.8 | none |
| 4 | 3, solid | 182 | 12.3 | none |
| 4 | 4, solid | 177 | 8.2 | bridges that begin in the air |
| 4 | 5, light | 55 | 4.3 | none |
| 5 | 1, light | 100 | 10.0 | none |
| 6 | 1, solid | 45 | 3.6 | little hold on the bed (brim) |
| 6 | 2, light | 115 | 10.6 | bridges that begin in the air, loose lines, long bridges |
| 6 | 3, light | 68 | 6.4 | none |
| 6 | 4, light | 60 | 5.0 | none |
| 6 | 5, light | 59 | 4.9 | bridges that begin in the air, long bridges |
| 7 | 1, solid | 110 | 9.2 | bridges that begin in the air, loose lines |
| 7 | 2, light | 106 | 10.9 | bridges that begin in the air |

**Sets 2 to 4 build on each other;** 1, 5, 6 and 7 stand alone. Parts not marked "test only" are the parts of the machine and can go into it later. A second argument names another model, for example `drum-tales-small-stop-24`; then all pieces belong to that machine.

The first question is the cheapest: print set 1, and stop if it fails. Then 7, which is small, then 5 and **6, the set that chooses a word;** then 2, 3 and 4. Print the whole machine only when all seven have passed.

## 1. Fits

**Print** the coupon ([coupon.md](coupon.md)), the board with its two pegs, one gib with a piece of sleeve and hub, one tie end with a piece of sheet and a wedge.

**Do.** The board has five square and five round holes, with .05, .1, .15, .2 and .25 mm of play a side; dots count them. Push each peg through each hole, from both faces. Put the hub piece into the sleeve piece and press the gib in with a thumb. Put the tie end through the sheet and press the wedge in.

**How dry is your plastic? For nothing:** lay one printed part face down on another, tilt the lower one until the upper one slides, ten times, and take the middle one. 20 degrees is friction .36, 23 is .42, 31 is .6. Under 20 degrees the machine may be turned dry; grease the two bearings of the right handle all the same.

**How high does your printer print?** The block of the coupon is 5.4 mm high in the drawing. With a caliper measure it now; without one the pile of rings in set 7 tells the same with a ruler. If it is 5.5 or more, lower the first layer in the slicer (Z offset) before you print cams and levers: eleven of them stand in a row.

| look at | passes if | if not |
| --- | --- | --- |
| pegs | they slide at **.15 (three dots)**; .05 does not have to | first slide at .2: set the slicer's X-Y compensation to -.05 and print again. At .25 or never: raise `FIT` in `drum2-parts.js`. Every joint on a square then turns more, and the sums must be run again |
| gib | goes in by hand, stands out by less than 2 mm, then nothing can be rocked | too tight or too loose: `GIB.thin` by .1 |
| wedge | pulls the shoulder against the sheet and stays when the tie is shaken | `SLOT` |
| height of the coupon's block | 5.35 to 5.45 mm | the first layer, see above |

## 2. Sleeve, disc, keys, comb

**Print** the sleeve, one disc, four keys, the comb, the ring that keeps the discs, a short axle and two stands.

**Do.** Slide the disc on from the right, then the ring, half a row round. Put the four keys into their slots, their heads into the comb. Put the axle through and lay it in the two stands. Push the comb to the left with two fingers and pull it back: 6.2 mm. 200 times dry, 200 times with a little grease. Then with the keys out try to turn the disc.

| look at | passes if | if not |
| --- | --- | --- |
| the keys | all four come out fully and go back every time, by the comb alone | one sticks half way: friction is over .6, or the slot is rough. Grease; then a flatter slope: `KEY.go` longer |
| the comb | 5 N moves it. The simulation says up to 7 N at the comb for 1 N that holds a key back at friction .6, 1.4 N at .3 | the same |
| disc with keys out | turns **less than .3 mm** at its bore (.18 drawn) in every row | wider keys (`KEY.wide`) |
| disc with keys in | clicks from row to row under a finger and stays | the spring arms (`armT`) |
| **a key under load.** 400 times back and forth load nothing, so do this too: keys in, sleeve held fast, a stout stick through an opening of the disc, 3.5 kg hung on it 200 mm from the axle (7 Nm, more than 1.5 turns a second asks for). Ten times each way, in three rows | no key is cracked, bent or whitened between its layers; the disc stands in the same row | keys with more or wider layers (`KEY.wide`), another material |

## 3. Rocker and barrel

**Print** the right sheet and the end sheet with their feet, a third sheet, ties, lever axle, programme shaft with a crank, rocker, bolt, barrel. This is the bench for set 4 too.

**Clamp the bench to the table.** It weighs 2.2 kg (2.6 kg with the pieces of the 28 places) and tips at about 4 to 5 Nm; the read of set 4 pulls with 5 to 10 Nm for a moment (computed).

**Do.** Build it round the sleeve of set 2, without the disc. **The crank tells the degrees: it hangs straight down at 0 and turns clockwise, seen from its own side; at 90 it points left.** Turn it slowly, 20 turns. Then lay a thread round the flange of the sleeve (radius 80 mm), hang a weight on it, and find the weight that just turns the sleeve while the comb is pressed home.

| look at | passes if | if not |
| --- | --- | --- |
| keys | they go out and in twice a turn; none sticks | set 2 again, then the groove of the barrel |
| drag on the sleeve while the comb is pressed (crank between 60 and 260 degrees) | **50 to 300 Nmm: 65 to 380 g on the thread.** 20 to 40 of that is the ends of the keys rubbing on the sheet | under 50: the axle overshoots its place; press further (`PRESSED`). Over 300: it takes a very strong flick; press less |
| **the same thread, as a measure of friction** | **under 85 Nmm (110 g on the thread) the finished machine may be turned dry,** stiff or soft plastic (reckoned by the reviewer for the machine of the ninth round, whose handle asked for half as much again) | **over 125 Nmm (160 g) it may not;** between the two it is open. The tilting table of set 1 says it more directly |
| crank | goes round with one hand | look for what rubs |

## 4. One lever and the lock, with the weight of the drums

**The one that matters most.** It tests the fault of the third reading: does the axle stand still before the lock comes in?

**Print** lever A with its rollers, cam A, the lock lever with its cam, one disc, gibs, and a wheel with four cups. The wheel stands for the drums.

**The weight.** Without it the test says nothing. **Fill 52 g (106 g for the machine of 28 places; the tool prints it) of nuts, screws or small coins into each of the four cups,** weighed on a kitchen scale and packed so that nothing rattles, and close the lids with tape. All four within 2 g, or the wheel turns by itself.

**Do.**

1. Turn the crank to 60 degrees. The lever has just written the disc and come out. Make a pencil mark on the wheel and one beside it on the third sheet: the lever has just written this row.
2. Turn the wheel by hand by any number of rows and let go.
3. Turn the crank on through the read (from 215 to 285 degrees) at the pace to be tested, and look at the marks.

4. **Turn faster and faster until it fails:** the wheel stands in a neighbouring row, or the lock knocks hard. Note that pace. **The machine may be run at half of it.**

The crank of the bench sits on the programme shaft, which turns once a word. The machine has ten turns of its handle a word:

| pace, turns of the machine's handle a second | crank of the bench | through the read |
| --- | --- | --- |
| 1 | one turn in 10 s | 2 s |
| 1.5 | one in 6.7 s | 1.3 s |
| 2 | one in 5 s | 1 s |
| 3 | one in 3.3 s | .7 s |

(A machine drawn with eight turns a word, `drum-tales-small-stop-24@8`: one crank turn in 8 s at a pace of 1, 5.3 s at 1.5, 4 s at 2. The rounds before the eighth had 24 places drawn so.)

| look at | passes if | if not |
| --- | --- | --- |
| marks, at one turn a second | **the wheel comes back to its mark 50 times of 50,** from all sides, and the lock goes in without a knock | one row off: the axle still swings when the lock comes. Close the lock later (`PLAN2.free`), brake more, or make the drums lighter |
| the pace at which it fails | **2 or more.** With slippery, soft plastic about 2.75 is expected (2 with the pieces of the 28 places), with rough plastic 3.5 and more (simulated); that is no fault and no sign of a missing weight | under 2: run the machine at half of what you found, and tell us |
| lever and pin of the roller | nothing bends to the eye, no white line at the web | a thicker web (`WEB`) |
| **rim of cam A,** after 200 reads at one turn a second and 20 at 1.5 | no bright or flat track deeper than a layer line where the lever goes in (215 to 285 degrees). Computed: 54 and 85 N/mm2 in the middle of the line of contact; what this plastic bears there is estimated, not known | grease; print cam and roller solid in PETG or a harder PLA; a broader rim (`q.broad`) |
| disc | does not slip in its row while the keys are in the sleeve | stiffer spring arms |

## 5. Strips of the look-up drum

**Print** the foot of the core with three slots, three short strips, one whole strip (number 4), and the right end of the core with its flange and the cap with six springs.

**Do.** Hold a strip over its slot, 3.6 mm too far from the foot, push it straight in and then towards the foot until it clicks into its pocket. Number 1 belongs into the first slot, then 2, 3. Then try each strip in the two other slots. Lay the whole strip on a flat table and measure it. Put its right end (the end with the number) into the right piece of the core, any slot; then turn the strip end for end and try again. Last put on flange and cap.

| look at | passes if | if not |
| --- | --- | --- |
| a strip in its slot | goes in with a finger; the tip of its peg can be moved **less than .6 mm** each way | tight: `STRIP.play` in `drum2-strips.js` from .1 to .15. Loose: .05 |
| the click | the strip stays when the foot is held upside down, and comes out again with a fingernail | too hard or too soft: the rib in the pocket (.3 mm) |
| a strip in a wrong slot | **stands out by 3 mm** and does not go further with a thumb | the stops are rounded: raise `stop` in `radii` by .3 |
| the whole strip turned end for end | **does not go home in any slot.** It may drop in where it is held about 3.6 mm beside its place; then it cannot be pushed to where it clicks | the same stops |
| length of the whole strip | the length in `tests.txt`, within .15 mm; all strips will be off alike, and the springs of the cap take that up | more: set the scale in the slicer and print it again |
| straightness | on its side on the table no more than .5 mm of light under it; in the machine the comb in the middle holds it straight | slower cooling, or a brim |
| cap | snaps on, and the flange can no longer be shaken | feet (`foot` of `ARM`) |
| peg | does not break when pushed sideways with a finger (computed: 80 N) | print hotter; look for a gap between the lines |

## 6. Two feelers over two rings

**The one that chooses the word.** Here you can see whether a feeler leans, falls, is held by a peg and comes back.

**Print** two plates, three rods with wedges, feelers 1 and 2, rings 1 and 2 on a short hub, the short carriage, knife edge and blade, and the pin that holds a row. Feelers, rings and rods' wedges are those of the machine. The whole strip of set 5 serves as a tool.

**Do.** Lay the left plate flat. Put in the rods, the blade, the knife edge with the two feelers on it, the carriage on its hinge rod, and the hub with ring 1 and then ring 2, dots towards you. Put the right plate on and drive in the wedges. **The rings reach 16 mm below the plates: stand the bench across two books.** The hub has a hole for every row; the pin goes through the left plate into one of them. Row 1 is the hole with the dot.

1. Lift the carriage with a finger under its front bar. Both feelers must stand up by themselves in the middle or lean lightly on either side.
2. Press feeler 1 on its left or right nub with the peg of the whole strip, as the look-up drum does it, and let go. It must stay on that side.
3. Lower the carriage slowly. The steps in the window of the plate show where it stops: first step *held*, second *stop*, third *free*.
4. Compare with the table at the end of `tests.txt`. It has all rows and all four ways to lean; it was read off the model, and in the drawing the solid feelers let down on the solid rings agree in 96 of 96 places (112 of 112 at 28).

| look at | passes if | if not |
| --- | --- | --- |
| the table | **all 96 places agree** (24 rows, four ways to lean; 112 at 28 rows); the whole table takes about half an hour | always the same feeler or the same row: look for a string or a blob on its peg. A whole ring is off: it is not pressed home on its three stops |
| a feeler that leans | stays on its side when the table is knocked lightly | the slot on the blade is rough: file the blade. A feeler that falls to the middle: see the knife edge |
| **five measures,** with a caliper; the drawn numbers and the limits stand in `tests.txt` | 1. from a tip that is let down to the side of the peg beside it: drawn 4.3 mm, at least 3.0. 2. way of a tip from the one lean to the other: drawn 9.2, at least 7.9. 3. from the pegs of ring 1 to those of ring 2: drawn 23.4, within .4. 4. how far the carriage has sunk at its three steps, read off the window: **drawn -2.3, -8.6 and -14.8 mm, each within 1.** 5. along the axle, the right side of a feeler stands 3 mm inside the right edge of its peg (drawn 13.0 and 16.0): within 1 | the table can agree although half of the room is gone; these say how much is left. Below the limit: look whether the ring is home on its stops, then for the walls. Measure 4 off: pegs that are short or worn; from 5 mm on the machine would take a held row for an allowed one, and the table does not show it |
| reset | when the carriage is lifted all the way, a feeler pushed to the wrong side can be brought back by the other nub 50 times of 50 | friction on the knife edge: grease, or sand its line |
| the sideways way | a feeler does not touch its neighbour or the wall of the carriage; a strip of paper goes through on both sides | the carriage has shrunk: measure from wall to wall, it should be 23.4 mm from lane to lane |
| "held" and "stop" | can be told apart in the window without looking twice (6 mm between them) | wear or bending of the feeler's foot |

**What this set does not show:** the motion of the look-up drum itself, eight feelers at once, and the force of the lift cam.

The study of the drums has a test of its own for the seam of a **word drum** in two halves (`print-study.mjs parts FOLDER test`). The machine keeps that hub in one piece, so it is needed only if the tall hub fails on your printer.

## 7. Two shafts and the rings to choose from

New in the tenth round. These parts were in no set, and one of them had a fault that would have stopped the whole machine at its last hour: the shaft of the search did not go through its own cams.

**Print** the shaft of the search with its cams, ring, finger, crank and cap; two blocks for it; the shaft of the right handle, its pinion, ten rollers and their washer; two blocks for them, one with the bore of the end sheet; a plain bush; and two times seven rings. All but the four blocks go into the machine later.

**Do, the shaft of the search.** Push the parts on from the right end in this order: ring beside the left cam, left cam of the carriage, finger, right cam, cam of the lock, disc of the guard. Lay the ends into the two blocks, put on the crank and its cap.

**Do, the rollers.** Lay the pinion on the table, gear down. Lower the block with the bore over its tube. Drop in the ten rollers, lay the washer on top, push the shaft down through it. Turn all of it on its side and put the other end into its block. Then set the blocks at the edge of the table, the pinion outside it, a book on their feet. Grease the bearing in the other block. Lay a cord over the round shoulder of the pinion, next to the block, with a bottle of one litre on each end (20 N). Add water or nuts to one side until it goes down.

**Do, the rings.** Cut the brim off, pile up all fourteen, and hold a ruler beside them. Drawn: **14.0 mm.**

| look at | passes if | if not |
| --- | --- | --- |
| cams on the shaft of the search | **every one goes over the round end and on to its place by hand** | does set 1 pass at .15? Then look for a bead at the edge of the round ends; file it |
| that shaft in its blocks | turns by its crank with one finger, rocks no more than .3 mm | the hole of the block |
| rollers: weight that has to be added, the other bearing greased | **under 300 g** (friction .1 at the tube, which the sums for the handle count on, is about 240 g; computed in the closing reading, [drum-review8.md](drum-review8.md), which found the first mark of 200 g too strict: it left out that the cord hangs outside the bearing and that the other bearing drags) | up to 850 g keep the rollers: they are rough, or rub on each other, but still better than the bush. **Above that they do not roll:** put in the plain bush, with grease. Dry it is worse than what the ninth round had (36 against 30 N at the handle) |
| rollers after 200 turns with both bottles on | no flat side, no track in the bore | PETG, or the bush |
| **pile of the rings** | 13.6 to 14.4 mm | 14.7 means that every part comes out .05 too high, 15.4 means .1: lower the first layer before you print cams |

## What each result changes

- **Set 7 fails at the shaft of the search:** no whole machine. At the rollers: the bush goes in, and grease is not a wish but a must.

- **Set 1 fails:** nothing else is worth printing with these settings.
- **Set 2 or 3 fails:** discs and axle cannot be coupled this way. The drawing needs another coupling; frame, search and look-up stay.
- **Set 5 fails:** the look-up drum goes back to staves; nothing else changes.
- **Set 6 fails:** no print of the whole machine. The reading station is the part that every size of the machine shares.
- **Set 4 passes at one turn a second:** the memory works as drawn, and lighter drums can only help. **It fails also at half a turn:** the read by a heart does not carry these drums; lighter drums come first.

## When the machine stands

Before the first word: grease, the two bearings of the right handle first. Then hang **1 kg on the grip of the right handle** where the arm stands level: it has to turn the machine, all round, with a hand on the frame. If it does not, look for what rubs before you turn on. 1 kg is 10 N; greased the sums say 2 to 5 N, dry and stiff 22.
