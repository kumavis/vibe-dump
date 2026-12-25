# Whole machines, side by side

Question: the drum machine now works on the screen. Which size of it should be built, and what can be made easier?

**Answer. Build the machine of 24 places, 7 hidden units and 1 disc, with the model `drum-tales-small-stop-24`.** Against the machine as drawn it has 12 parts less, 9 plates less, two fifths less weight to turn, a limit of 2.75 turns a second instead of 2.0, and the same margins. Both have ten turns of the handle a word. It gives up the refrains and four words.

**Nothing has been printed.** Every number carries one of these labels: *sliced*, *solids* (measured on the drawn bodies), *simulated*, *computed*, *estimated*, *guessed*.

    node tools/variants.mjs            # the table; "md" for this form, "quick" without the speeds, or names of models
    node tools/check-drum2.mjs MODE model=drum-tales-small-stop-24

## A. The table

Each machine stands on a frame that is worked out for its own drums.

| places, hidden units, discs | 28, 8, 2: as drawn | 28, 7, 1 | **24, 7, 1** | 24, 7, 1 with eight turns | 24, 8, 2 | 20, 6, 1 | 16, 6, 1 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| size, mm | 546 x 503 x 378 | 511 x 503 x 378 | 511 x 490 x 378 | 511 x 483 x 374 | 546 x 490 x 378 | 487 x 490 x 378 | 487 x 490 x 378 |
| feet stand on, mm deep | 425 | 425 | 416 | 416 | 416 | 416 | 416 |
| parts, plates | 224, 55 | 216, 49 | 212, 46 | 212, 45 | 220, 51 | 206, 35 | 202, 34 |
| tallest part, mm | 216 | 192 | 192 | 192 | 216 | 169 | 169 |
| axle, g m2 | 5.1 | 4.5 | 2.9 | 2.8 | 3.1 | 1.8 | 1.2 |
| turns a word | 10 | 10 | 10 | 8 | 10 | 10 | 10 |
| limit, turns a second | 2.0 | 2.25 | **2.75** | 2.2 | 2.45 | 3.7 | 4.65 |
| fastest word, s | 5.0 | 4.4 | 3.6 | 3.6 | 4.1 | 2.7 | 2.2 |
| least margin | 1.50 | 1.50 | 1.50 | 1.50 | 1.50 | 1.50 | 1.50 |
| steps | 223 | 215 | 211 | 211 | 219 | 205 | 201 |
| kg, hours (estimated) | 6.1, 369 | 5.7, 344 | 5.5, 324 | 5.4, 319 | 5.8, 344 | 5.1, 296 | 4.9, 281 |
| steps by measure | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

- **Size, parts, tallest part, stand:** solids. Size, parts, plates, kilograms and hours are of the tenth round, which added eleven parts to each (ten rollers and a washer for the right handle); twelve more rings to choose from are not counted. **The stand was given 50 mm too deep before:** the whole sheets were measured, not what touches the table; the lines for axle and limit are of the eighth, and were run again for 28 / 8 / 2, 24 / 7 / 1 and 20 / 6 / 1. **Axle:** solids, with the plastic the slicer gives each kind of part. **Limit:** simulated, worst of friction .15 to .6 and soft or stiff plastic. **Margin:** computed. **Kilograms and hours:** estimated from eleven parts sliced one by one.
- **The limit is not the pace.** Friction is assumed and nothing has been printed. Plan with **one turn a second** for all of them until test set 4 has shown more: 10 s a word.
- **Limits before the eighth round were too high** (2.1 for 24 places, 1.95 for 28; right were 1.8 and 1.7): the levers had been reckoned too stiff. They are deeper now, and the limits here are worked out with each lever as a plate. See [drum.md](drum.md).
- **Steps:** one for every part that is put on. **By measure: none any more.** One ring of seven is chosen for the row of cams and one for the row of levers, the thickest that goes in (36 before the eighth round: 8 rings and 28 strips). By eye only: number the strips and rings to put them on in turn; a wrong one is refused. Two setting pins are put in once and taken out again: they tell whether a drum gear stands half a turn round.
- **Fewer places than 24 do not make the machine smaller.** The hollows of the hearts must stay 32.5 mm from the axle because sleeve and keys lie inside. So discs, code plates and sheets stay as they are at 24. What still shrinks is the weight of the drums.
- **The tallest part is the core of the look-up drum in all of them.**
- **The least margin is 1.50 everywhere because the drums are made as large as that asks for.** One line stands lower on purpose: "down between the pegs a feeler stays clear", 1.01, where a touch only rubs and 1.0 is asked.
- **The fault in small frames that the trainer found is cured.** "The row before stays beside the nub" was 1.04 to 1.21 for fitted frames. The look-up drum now also grows for that line, and the room between two strips asks for more still: radius 58.5, 54, 49.5 and 45.5 mm for 28, 24, 20 and 16 places. The line stands at 2.07 or more.

How far each one is checked:

| machine | how far | open |
| --- | --- | --- |
| 28 / 8 / 2, as drawn | **everything:** sums, solids, three words in steps of .05 turns, holds, speed, forces, sloppy machines, taking apart | the same as for 24; its cams go above the aim at 1.5 turns a second (117 N/mm2 where 85 is asked), so it stays at one |
| **24 / 7 / 1** | **everything, the same list,** with the trained model. Of 200 machines with twice the assumed errors none writes a wrong word, at 2.5 times 41 do | on paper nothing known. The sixth reading had found the guard of the handles touching the slide lever, a fork that held by 1 mm, a stop reckoned for half its turns and thin rims; all four are cured in the ninth round. The seventh found a shaft that did not go through its cams, cured in the tenth, which nobody but its designer has looked at yet. **Open by nature:** the handle needs grease (about 22 N dry, computed, and a machine that turns on the table from 10 N on), what plastic bears in the line of contact of a cam, and every number for friction. Sets 1 to 7 answer these |
| 28 / 7 / 1 | sums, solids, start, station, lock, speed. One word in steps of .1, looked at before the last small changes | holds, taking apart |
| 24 / 8 / 2 | sums, solids, start, lock, speed. One word in steps of .1, before the last small changes | holds, taking apart; plain test table: **nobody has trained a model for it** |
| **20 / 6 / 1, the fallback** | **everything, the same list,** tenth round. Its four small faults are cured in the drawing: the pawl is slimmer towards its ratchet; the lock lever keeps its knee over the cam of the search; the lift pushes at a flatter angle (binds at friction .84, .8 is asked); the guard no longer lets the right handle turn back. Two more came to light: a wedge rubbed on lever A, and the fork of the slide held its flange by .9 mm (3 mm now). Of 200 machines with twice the errors none writes a wrong word | the same as for 24, less hard pressed on cams A and B, though the handle asks a little more (25 N dry); its seven test sets are sliced ([drum-tests.md](drum-tests.md)) |
| 16 / 6 / 1 | **sums and speed only,** looked at in the seventh round. **The solids do not go together:** the sleeve is larger than the hub of so small a drum, rings and hub meet, lock lever and post meet, the lock lands between two notches | it needs a sleeve and keys of its own |

**Writes like the model:** `tools/train/drum/machine.mjs` with this drawing on its fitted frame, 2,000 poems each: the same word every time at 28 / 8 / 2 (32,082 words), 24 / 7 / 1 (30,791), 20 / 6 / 1 (25,809) and 16 / 6 / 1 (25,539) (simulated).

## B. What could be made easier

**Lighter rings, hub and code plates: not worth it.** I had guessed up to 1.4 times. It is an eighth (computed): these parts are walls already, and a thinner wall prints just as solid. Two other things did help, and are drawn:

- **Stiffer levers,** in two rounds. Lever A now bends 30 mm for 1 N at a plastic of 1 N/mm2 (24 places); it was 68. With axle and shaft 1 mm at the roller takes 41 to 65 N (28 places: 32 to 50).
- **Fewer places.** 24 instead of 28 and one unit and one disc less take the axle from 4.9 to 2.8 g m2; 24 places alone, with 8 units and 2 discs, to 3.1.

**Can the ten turns come down?** At 24 places they can, but **ten turns are better, so ten are drawn.** The seventh round had eight:

| 24 / 7 / 1 | ten turns | eight turns |
| --- | --- | --- |
| right handle, friction .3 / .6, stiff plastic (computed in the eighth round without its bearings; as drawn now, with them, 5 / 22 N at ten turns) | 6 / 22 N | 8 / 28 N |
| limit, turns a second (simulated) | 2.75 | 2.2 |
| a word at one turn a second | 10 s | 8 s |
| a word at the limit | 3.6 s | 3.6 s |
| most stressed part at 1.5 turns a second | 19 N/mm2 | 25 N/mm2; `speed` fails there by a hair |

Eight turns save two seconds a word at the same pace of the hand. They ask a quarter to a third more force, at the one place where the force is already the weak point, and put more on every pin. `drum-tales-small-stop-24@8` still draws it.

**Rings without paper: yes, drawn.** Not a hub in steps; the cams of the left handle leave no room for it. Every ring has three small stops of its own on the hub, and passes the stops of the rings after it through grooves. So heights do not add up, and no two rings can change places. The margin along the axle is 1.50. What it hangs on: the hub is printed standing, and its stops must be right to about .2 mm.

**Strips without paper: yes, drawn.** A strip clicks into its pocket. A cap with six springs presses the flange on the strips. The springs give 0.35 mm.

**Bow ties: gone.** The core of the look-up drum is one piece, so neck, middle ring and four bow ties are gone too. The price is a print of 206 mm and 19 hours (sliced; no warning, no support) next to the hub of the word drum with 198 mm and 20 hours. With 7 hidden units both are 22 mm lower. If a printer cannot do that, the halves of the study are still there.

**Lighter sheets: not drawn, because they gain nothing but plastic.** The heart levers push the axle, the lever axle and the cam shaft apart. Between them the sheets work as straight bars: 24 mm wide, 6 mm thick, 80 to 230 mm long. That is 1,250 to 3,600 N/mm if solid and 500 to 1,600 with 15 % infill, for one sheet; two share the load. The levers have 41 to 65 N/mm with their axles (computed). So the frame is at least 15 times stiffer than what it holds, and the simulation may take it as stiff. Sheets half as thick would still be 8 times stiffer, but they would bend sideways more easily, and that I have not computed. All twelve pieces of the sheets weigh 1.2 kg if solid; half as thick would save about .3 kg of the 5.7.

**What I would still like and have not drawn:** wedges. A frame of 24 places has more than 50 of them and caps; they are the largest group of parts left.

## C. The sixth test set

Drawn: two real feelers, rings 1 and 2, a short hub that can be held in each row by a pin, short carriage, knife edge, blade, two plates. 20 parts on 5 plates, 391 g, 34 hours (sliced, 24 places). How it is used and what passes: [drum-tests.md](drum-tests.md). The tool prints where the carriage must stop for each row and each way the two feelers can lean. **The solid feelers were let down on the solid rings in all 112 cases: 112 stop where the table says.**

## D. One crank

**What it would be.** Today a word takes three acts: right handle until it stops, a spin of the drum by hand, left handle until it stops. **The stops already do most of the work for one crank.** On a held row only the left handle turns; on an allowed one only the right; on a full stop neither. So one crank could drive both through a **differential**, like the wheels of a car: whichever side is blocked, the other one moves.

| | |
| --- | --- |
| parts | about 16 to 20 more: crank, carrier, two side gears, two or three planets with pins, a shaft from the right end to the left, two pairs of gears, one bearing, caps. Two handles go (estimated by hand) |
| length | 35 to 45 mm more along the axles, unless the differential fits under the bridge at the right end (estimated) |
| turns a word | the turns add up. As drawn 10 + 7.5 = 17.5; 24 places: 10 + 4 = 14. Geared for half as many, the force doubles: from 19 to about 38 N for a moment at the read (computed from the peaks of `speed`) |
| the spin | **stays by hand.** The crank would have to throw the drum by a different amount each time, and nothing in a crank turned evenly is a good chance. A spring that is wound over a word and let go is possible, five parts more, but how evenly it chooses is unknown |

**The main risk is the handover.** Between the two sides there are moments when both are free, or both are blocked for a hair. Today a person feels that and pushes the right handle. A crank would push on: with both sides free it may begin the search before the lock is shut; with both blocked it stands as if the poem had ended. The guard between the handles would have to become a true switch: exactly one side free at every moment. The second risk is force: now the stops are pushed only by mistake, then by every word (556 N in the tooth of the catch at 30 N on the handle, computed).

**Before or after a first print? After.** The differential hangs on the right end sheet and changes no other part, so nothing is lost by waiting. The first machine shows whether the stops hold and where the handles want to be led. To the owner: *the machine is cranked by hand already, with two cranks and one flick; one crank costs about 20 parts, 4 cm and longer cranking, and the flick remains.*

## E. Which one

**24 places, 7 hidden units, 1 disc, 10 turns, model `drum-tales-small-stop-24`.**

- **Why not as drawn:** the second disc and the eighth unit buy refrains. They cost 12 parts, 9 plates, 33 mm of length, 22 mm more height for both drums, and an axle 1.75 times as heavy, and the heaviest load is on exactly the thing that is least sure: the read by a heart.
- **Why not 20 or 16:** they are hardly easier to build (6 or 10 parts less, 23 mm shorter, else the same frame) and tell less. The trainer counts 165 statements told with 24 places, 96 with 20, 45 with 16.
- **What it gives up:** refrains, and four rows of words. 13,594 different poems of 20,000, 99.5 % good (trainer's count).
- **When I would change my mind.** If test set 4 with the weight for 24 places fails below 1.5 turns a second, take **20 / 6 / 1, now a checked fallback:** its axle is lighter by two fifths and its limit is 3.7. If the owner wants refrains, 24 / 8 / 2 costs 8 parts and 33 mm; for that a model is needed which nobody has trained yet; the trainer's trials at 24 places with 2 discs told 180 statements with 7 units.

**How the frame is chosen.** By the model file: a model with fewer than 28 places gets its own frame, everything else runs on the machine as drawn. `own:` before a name gives a model of 28 places its own frame too. The machine of 28 / 8 / 2 stays the default of every tool.

**The next step** is the same for all sizes: test sets 1, 5 and 6, but drawn for the machine that is to be built: `node tools/make-drum2-tests.mjs FOLDER drum-tales-small-stop-24`.
