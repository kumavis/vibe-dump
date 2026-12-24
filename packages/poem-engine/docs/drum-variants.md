# Whole machines, side by side

Question: the drum machine now works on the screen. Which size of it should be built, and what can be made easier?

**Answer. Build the machine of 24 places, 7 hidden units and 1 disc, with the model `drum-tales-small-stop-24`.** Against the machine as drawn it has 12 parts less, 10 plates less, two fifths less weight to turn, 8 turns of the handle a word instead of 10, and the same margins. It gives up the refrains and four words.

**Nothing has been printed.** Every number carries one of these labels: *sliced*, *solids* (measured on the drawn bodies), *simulated*, *computed*, *estimated*, *guessed*.

    node tools/variants.mjs            # the table; "md" for this form, "quick" without the speeds, or names of models
    node tools/check-drum2.mjs MODE model=drum-tales-small-stop-24

## A. The table

Each machine stands on a frame that is worked out for its own drums.

@@TABLE@@

- **Size, parts, tallest part, stand:** solids. **Axle:** solids, with the plastic the slicer gives each kind of part. **Limit:** simulated, worst of friction .15 to .6 and soft or stiff plastic. **Margin:** computed. **Kilograms and hours:** estimated from eleven parts sliced one by one.
- **The limit is not the pace.** Friction is assumed and nothing has been printed. Plan with **one turn a second** for all of them until test set 4 has shown more: 10 s a word as drawn, 8 s with 8 turns.
- **Steps:** one for every part that is put on. **By measure: none in any machine** (36 before: 8 rings and 28 strips). By eye only: number the strips and rings to put them on in turn; a wrong one is refused. Two setting pins are put in once and taken out again: they tell whether a drum gear stands half a turn round.
- **Fewer places than 24 do not make the machine smaller.** The hollows of the hearts must stay 32.5 mm from the axle because sleeve and keys lie inside. So discs, code plates and sheets stay as they are at 24. What still shrinks is the weight of the drums.
- **The least margin is 1.50 everywhere because the drums are made as large as that asks for.** One line stands lower on purpose: "down between the pegs a feeler stays clear", 1.01, where a touch only rubs and 1.0 is asked.
- **The fault in small frames that the trainer found is cured.** "The row before stays beside the nub" was 1.04 to 1.21 for fitted frames. The look-up drum now also grows for that line, and the room between two strips asks for more still: radius 58.5, 54, 49.5 and 45.5 mm for 28, 24, 20 and 16 places. The line stands at 2.07 or more.

How far each one is checked:

@@CHECKED@@

**Writes like the model:** `tools/train/drum/machine.mjs` with this drawing on its fitted frame, 2,000 poems each: the same word every time at 28 / 8 / 2 (32,082 words), 24 / 7 / 1 (30,791), 20 / 6 / 1 (25,809) and 16 / 6 / 1 (25,539) (simulated).

## B. What could be made easier

**Lighter rings, hub and code plates: not worth it.** I had guessed up to 1.4 times. It is an eighth (computed): these parts are walls already, and a thinner wall prints just as solid. Two other things did help, and are drawn:

- **Stiffer levers.** A heart lever bent 1 mm at 18 N; with wider arms it takes 28 N. The limit went from 1.5 to 1.95 turns a second at the same weight. The price: pushes and torques are higher at the same pace.
- **Fewer places.** 24 instead of 28 take the axle from 4.9 to 2.7 g m2.

**Can the ten turns come down?** Not as drawn: with 8 turns the 28 places have a limit of only 1.5, and the pin of a cam roller carries 26 to 27 N/mm2 (I allow 25). At 24 places and fewer, yes: 8 turns, limit 2.1. The wheel then has 112 teeth instead of 140, and they are larger (module 1.75), because with the old ones the teeth took too much.

**Rings without paper: yes, drawn.** Not a hub in steps; the cams of the left handle leave no room for it. Every ring has three small stops of its own on the hub, and passes the stops of the rings after it through grooves. So heights do not add up, and no two rings can change places. The margin under the feelers is 1.53, as it was with paper. What it hangs on: the hub is printed standing, and its stops must be right to about .2 mm.

**Strips without paper: yes, drawn.** A strip clicks into its pocket. A cap with six springs presses the flange on the strips. The springs give 0.35 mm.

**Bow ties: gone.** The core of the look-up drum is one piece, so neck, middle ring and four bow ties are gone too. The price is a print of 206 mm and 19 hours (sliced; no warning, no support) next to the hub of the word drum with 198 mm and 20 hours. With 7 hidden units both are 22 mm lower. If a printer cannot do that, the halves of the study are still there.

**Lighter sheets: not drawn, because they gain nothing but plastic.** The heart levers push the axle, the lever axle and the cam shaft apart. Between them the sheets work as straight bars: 24 mm wide, 6 mm thick, 80 to 230 mm long. That is 1,250 to 3,600 N/mm if solid and 500 to 1,600 with 15 % infill, for one sheet; two share the load. The levers have 28 N/mm (computed). So the frame is at least 35 times stiffer than what it holds, and the simulation may take it as stiff. Sheets half as thick would still be 18 times stiffer, but they would bend sideways more easily, and that I have not computed. All twelve pieces of the sheets weigh 1.2 kg if solid; half as thick would save about .3 kg of the 5.7.

**What I would still like and have not drawn:** wedges. A frame of 24 places has more than 50 of them and caps; they are the largest group of parts left.

## C. The sixth test set

Drawn: two real feelers, rings 1 and 2, a short hub that can be held in each row by a pin, short carriage, knife edge, blade, two plates. 20 parts on 6 plates, 436 g, 40 hours (sliced). How it is used and what passes: [drum-tests.md](drum-tests.md). The tool prints where the carriage must stop for each row and each way the two feelers can lean. **The solid feelers were let down on the solid rings in all 112 cases: 112 stop where the table says.**

## D. One crank

**What it would be.** Today a word takes three acts: right handle until it stops, a spin of the drum by hand, left handle until it stops. **The stops already do most of the work for one crank.** On a held row only the left handle turns; on an allowed one only the right; on a full stop neither. So one crank could drive both through a **differential**, like the wheels of a car: whichever side is blocked, the other one moves.

| | |
| --- | --- |
| parts | about 16 to 20 more: crank, carrier, two side gears, two or three planets with pins, a shaft from the right end to the left, two pairs of gears, one bearing, caps. Two handles go (estimated by hand) |
| length | 35 to 45 mm more along the axles, unless the differential fits under the bridge at the right end (estimated) |
| turns a word | the turns add up. As drawn 10 + 7.5 = 17.5; 24 places: 8 + 5 = 13; 20 places: 8 + 4.7 = 12.7. Geared for half as many, the force doubles: from 16 to about 32 N for a moment at the read (computed from the peaks of `speed`) |
| the spin | **stays by hand.** The crank would have to throw the drum by a different amount each time, and nothing in a crank turned evenly is a good chance. A spring that is wound over a word and let go is possible, five parts more, but how evenly it chooses is unknown |

**The main risk is the handover.** Between the two sides there are moments when both are free, or both are blocked for a hair. Today a person feels that and pushes the right handle. A crank would push on: with both sides free it may begin the search before the lock is shut; with both blocked it stands as if the poem had ended. The guard between the handles would have to become a true switch: exactly one side free at every moment. The second risk is force: now the stops are pushed only by mistake, then by every word (185 N in the tooth of the catch at 20 N on the handle, computed).

**Before or after a first print? After.** The differential hangs on the right end sheet and changes no other part, so nothing is lost by waiting. The first machine shows whether the stops hold and where the handles want to be led. To the owner: *the machine is cranked by hand already, with two cranks and one flick; one crank costs about 20 parts, 4 cm and longer cranking, and the flick remains.*

## E. Which one

**24 places, 7 hidden units, 1 disc, 8 turns, model `drum-tales-small-stop-24`.**

- **Why not as drawn:** the second disc and the eighth unit buy refrains. They cost 12 parts, 10 plates, 33 mm of length, 22 mm more height for both drums, and an axle 1.8 times as heavy, and the heaviest load is on exactly the thing that is least sure: the read by a heart.
- **Why not 20 or 16:** they are hardly easier to build (4 or 10 parts less, the same frame) and tell less. The trainer counts 165 statements told with 24 places, 96 with 20, 45 with 16.
- **What it gives up:** refrains, and four rows of words. 13,594 different poems of 20,000, 99.5 % good (trainer's count).
- **When I would change my mind.** If test set 4 with the weight for 24 places fails below 2 turns a second, take 20 / 6 / 1: its axle is lighter by a third and its limit is 2.75. If the owner wants refrains, 24 / 8 / 2 costs 8 parts and 33 mm; for that a model is needed which nobody has trained yet; the trainer's trials at 24 places with 2 discs told 180 statements with 7 units.

**How the frame is chosen.** By the model file: a model with fewer than 28 places gets its own frame, everything else runs on the machine as drawn. `own:` before a name gives a model of 28 places its own frame too. The machine of 28 / 8 / 2 stays the default of every tool.

**The next step** is the same for all sizes: test sets 1, 5 and 6, but drawn for the machine that is to be built: `node tools/make-drum2-tests.mjs FOLDER drum-tales-small-stop-24`.
