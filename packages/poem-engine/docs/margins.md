# Margins

**Nothing here has been printed.** Every number is computed, simulated or sliced, and says which.

The old crossing works as a drawing, but not with ordinary print errors: 14 of 19 places fail in the worst case. A cell with a margin of 2 everywhere exists. It is larger and shaped differently. The 28-word machine becomes two modules of 379 x 481 mm.

Margin = room in the drawing / worst stack of errors. The stack is a plain sum: every error at its limit, all in the bad direction. Below 1 it can fail, 2 leaves as much again for what we forgot.

    node tools/check-margins.mjs            # old cell and crank latches: they fail, and it says so
    node tools/check-margins.mjs new        # new cell; exit code 1 if anything is under 2
    node tools/check-margins.mjs scaled 1.7
    node tools/check-margins.mjs sizes

## The error model

In `src/gen/budget.js`, for a 0.4 mm nozzle, 0.2 mm layers, after X-Y compensation was set with the [coupon](coupon.md).

| error | value | where it comes from |
| --- | --- | --- |
| all walls fat or thin | 0.05 mm per wall | judgement; the coupon checks it |
| each wall by itself | 0.05 mm | judgement; the coupon checks it |
| sharp corner swells / crumb on a stop | 0.05 / 0.1 mm | judgement |
| first layer squashed out | 0.2 mm, 0 where bevelled | judgement |
| long bar not straight, sideways | 0.1 mm | judgement |
| bow of a 250 mm bar, up | 0.3 mm | judgement |
| parts shrink differently | 0.07 % | judgement |
| height | 0.1 mm | half a layer |
| tile seam, along / sideways | 0.15 / 0.07 mm | judgement / computed from the key |
| bars of one comb do not all arrive | 0.15 mm | judgement |
| thread in a lane | 0.12 mm | judgement |
| friction | 0.35, bad case 0.5, plus 0.1 N | judgement |
| stiffness of PLA | 1900 to 3000 MPa | textbook range |
| strain that may be held for days | 0.2 % | judgement, from creep tests below |
| life of springs | 10 % of strength at 2 million cycles, slope 5.5 | Ezeh and Susmel, printed PLA |

Sources read for this: arXiv 2302.11240 (creep modulus of printed PLA about 56 % of the quick value after 170 h, tested under 1 % strain); Ezeh and Susmel (eprints.whiterose.ac.uk/142395). From their curve 1 % strain lasts about 180 cycles and 0.4 % about 27,000, close to the figures in the precedent notes. Known only from search results or from the precedent notes: 11 to 14 % stress lost in 500 s, holes 0.13 mm small, published clearances of 0.3 to 0.5 mm.

"Precedent notes" means `docs/precedent.md`, written on another branch.

## The budget, before and after

Room / worst = margin, in mm unless noted. Old ×1.7 is the old cell with every length multiplied.

| place | old | old ×1.7 | new |
| --- | --- | --- | --- |
| bar slides in its guides | 0.25 / 0.25 = 1.00 | 1.70 | 0.40 / 0.20 = 2.00 |
| A×B: tooth passes the wall | 0.75 / 1.13 = **0.66** | **0.95** | 3.10 / 1.52 = 2.04 |
| A×B: tooth meets the wall | 1.65 / 1.28 = 1.29 | 2.07 | 3.50 / 1.72 = 2.04 |
| A moves past B at home | 0.65 / 1.49 = **0.44** | **0.65** | 2.90 / 1.41 = 2.06 |
| blocked B passes the wall of C | 0.50 / 1.87 = **0.27** | **0.37** | 4.60 / 2.28 = 2.02 |
| blocked B meets the wall of C | 0.90 / 1.87 = **0.48** | **0.78** | 4.60 / 2.28 = 2.02 |
| moved B meets the wall of C | 0.90 / 1.44 = **0.63** | 1.10 | 2.90 / 1.43 = 2.03 |
| moved B passes the wall of C | 0.75 / 1.44 = **0.52** | **0.78** | 2.90 / 1.43 = 2.03 |
| B moves past C at home | 0.65 / 1.42 = **0.46** | **0.71** | 3.30 / 1.62 = 2.04 |
| moved word told from blocked | 2.55 / 2.80 = **0.91** | 1.30 | 7.20 / 3.54 = 2.03 |
| bar comes home | 0.30 / 0.79 = **0.38** | **0.30** | hard stop, 5.2 / 0.7 = 7.4 |
| spring against friction | 0.13 / 0.12 N = 1.10 | 2.27 | 2.00 (B), 2.13 (C) |
| strain held | 0.96 % for 0.2 % = **0.21** | **0.20** | 0.02 % = 11 |
| turns until springs break, for 5000 | 56 = **0.01** | **0.01** | 10,700 = 2.14 |
| posts / guide walls in bending | 15.5 of 25 MPa = 1.62 | 1.48 | 6.9 of 25 = 3.63 |
| comb held down | nothing = **0** | **0** | 4.2 / 1.8 = 2.33 |
| gap between layers | 0.30 / 0.40 = **0.75** | 1.27 | 0.80 / 0.40 = 2.00 |
| thread in a lane | 0.10 / 0.12 = **0.83** | 3.75 | 0.40 / 0.12 = 3.33 |
| thinnest wall that carries | 0.9 mm = 1.50 | 2.55 | 1.2 mm = 2.00 |

The new cell has 26 places in the program; the ones without an old counterpart (cards, hooks, tile keys, next word) are all 2.00 or more. Many margins are just above 2 because the generator computes sizes from this same budget. That shows the drawing obeys the model. It does not show the model is right.

The latches of the crank (`src/gen/crank.js`) fail in 7 of 10 places: gates 0.31 and 0.59, writing 0.21 and 0.63, door 0.37 and 0.54, play of the door drive 0.44. Cam timing is good (5.1).

**Is 1.7 times larger enough?** That was the guess in the precedent notes. No: 10 places still fail. Size does not cure a soft home, springs that hold a load, or combs that nothing holds down. It is the wrong shape more than the wrong size.

## A simulation of sloppy prints

`tools/sim-cell2.mjs`: 200 random machines with 30 situations each, 28 words. Every wall, bar, tilt, bow, seam and stop gets its own error up to the limit times the factor. Machines with at least one wrong result:

| errors × | old | old ×1.7 | new shapes, margin 1 | new |
| --- | --- | --- | --- | --- |
| 0.5 | 75 | 34 | 0 | 0 |
| 1 | 200 | 94 | 0 | 0 |
| 2 | 200 | 198 | 0 | 0 |
| 2.5 | 200 | 200 | 72 | 18 |
| 3 | 200 | 200 | 178 | 44 |

- The new cell fails first by sticking in its guides, not by a wrong word.
- Worst-case sums are strict: random errors rarely all point one way. **A margin of 1.5 is a credible smaller machine** once the coupon confirms the model. What that saves, and what saves more: [size.md](size.md).
- An earlier version left out the bevels of the old teeth and was unfair to the old cell (all 200 wrong at a quarter of the errors). The table is from the corrected one.
- It is geometry only: no forces, friction or wear.

## What the new cell looks like

Pitch, stroke and home follow from the budget (`cellFor` in `src/gen/cell2.js`).

1. **Home is a hard stop of the board, for each bar.** Each bar of B and C runs between two stops. A stiff tongue on the comb pushes it home; the spring only pulls it out, so that a blocked bar can refuse. A skewed comb no longer matters.
2. **Springs hold no load at rest.** Leaves are 0.8 mm (two lines), 7 mm high, at most 0.47 % strain, and only during a turn. This is the one feature under 1.2 mm.
3. **Bars of A have no springs.** A card with V-shaped seats sets each bar to 0 or 1, both ways. This is where a funnel pays: it catches a bar 2.1 mm off and centres it to about 0.35 mm.
4. **No funnel at the crossing.** A bevel there takes from the block what it gives to the opening. The stroke needed stays gap + opening + block.
5. **Two guides per bar, outside the grid**, as in the precedent notes. Walls instead of thin posts; the posts left in the grid only carry C.
6. **Nothing needs a bridge or support.** B is a ladder cut right through, C prints on its back. Only the engraved letters on the bed side are bridged, which is cosmetic.
7. **C holds B down, B holds A down, two wedged straps hold C.** No detents are needed: stops and card define every position.
8. **More words means a second module, not longer bars.** Each module has its own copy of A and B. The part of a bar of B that crosses teeth lies on one board tile; bars of A and C cross one seam.

Still true: few parts, laid in from above by hand. Combs are one piece in the small machine; at 14 words the drive is a second part that hooks into the bars.

**"Decide lightly, drive positively."** The precedent notes suggest letting the crossing only decide whether a bar is caught, while a rail carries it both ways. I took the return half: home is driven. The catch half is estimated, not drawn. Catching needs its own separation of about 5 to 6 mm beyond the gap, about the stroke it saves, plus a second motion per comb. With printed clearances it does not pay.

## What changes for the neighbours

| | old | new |
| --- | --- | --- |
| pitch A / B / C | 7.3 / 7.3 / 7.3 | 10.8 / 25.0 / 16.0 |
| stroke A / B / C | 2.8 / 2.8 / 2.8 | 7.0 / 10.8 / 10.9 |
| pull of the spine B / C | the stroke | 18.6 / 18.7 |
| bottom of A / B / C above the table | | 3.1 / 8.9 / 15.1, top 22.3 |
| home | where the spring stops | a stop of the board, pushed there |
| who sets A | springs | a card, both ways |

- A crank must **push combs home as well as pull**, over 18.7 mm.
- A blocked bar still creeps 2.9 mm (B) or 3.3 mm (C). A moved word goes 10.9 mm. Readers must separate those.
- A picker must span a word pitch of 16 mm and two modules side by side.
- Registers and latches should be driven both ways too, so that a stored bit bends no spring. Not drawn.
- `tools/sim-crank2.mjs` runs the motion of the small crank with these strokes, latch walls of 1.6 mm and teeth of 1.8 mm: 20 random machines of 10 words each all write correctly up to 0.7 mm of sideways error, 2 of 20 go wrong at 1.0 mm, 18 at 1.4 mm. No levers, disc or board were drawn for it.

## Costs

Computed, margin 2 unless noted. Hidden is the number of hidden bars.

| words / hidden | modules | tiles in a module | side by side | hardest pull per word comb |
| --- | --- | --- | --- | --- |
| 14 / 10 | 1 | 2 x 2 | 379 x 481 mm | 29 N |
| 28 / 10 | 2 | 2 x 2 | 757 x 481 mm | 29 N |
| 28 / 10, margin 1.5 | 2 | 2 x 3 | 664 x 606 mm | 46 N |
| 28 / 20 | 2 | 2 x 4 | 757 x 872 mm | 29 N |
| 60 / 40 | 5 | 3 x 10 | 2971 x 2337 mm | 17 N |

For comparison, the grid of the old 28-word machine is 248 x 243 mm. Margin 1.5 is deeper, not shallower, because springs as drawn have legs no longer than the pitch and become very long; [size.md](size.md) arranges them better. **60 words with 40 hidden bars is not sensible this way**: it needs another way to split the logic, not a better cell.

Sliced, solid material and time at ordinary speeds:

| machine | plates | plastic | time |
| --- | --- | --- | --- |
| small (4 words) | 10 | 387 g | 37 h |
| 28 words | 35 | about 3.9 kg | about 385 h |

For 28 words I sliced one of each kind of plate in module 1 and one plate of cards, and multiplied. The 118 cards are 1.2 kg and 127 h of it. The boards are thick under the drives and could be hollowed.

**Joint between tiles.** Tapered bow-tie keys drop in from above and pull the tiles together. An error of 0.2 mm moves the key 1.1 mm up or down, and it stays below the bars. One cut runs beside the grid, the other through it, along a row without posts. That seam is in the budget of A and C: 0.15 mm along the bars, 0.07 mm sideways.

**G-code.** `tools/check-gcode.py` paints the lines of the slicer over the drawing. In seven kinds of plate of the 28-word machine and in the coupon, at 3 to 5 heights, at least 99.7 % of the rim is covered, no plastic is more than 0.1 mm outside, and spring leaves are two full lines. One flaw: the first layer of the drive of B has 340 pinholes of about 0.25 mm² in the turns of its springs. They are gone in the second layer.
The slicer warns of low bed adhesion for the bars of A (use a brim) and long bridges in the engraved words.

## Checks in real shapes

`tools/check-cell2.mjs` tries every bar against the teeth step by step, tries both stops of every bar, looks for parts inside each other, and lifts every layer out.

- small machine: 160 bars in 6 situations, and 16 bars in 2 with combs in one piece: all pass
- 28 words: 576 bars in 12 situations: all pass. Run it two or three situations at a time; ten at once ran out of memory
- machines with 20 or more hidden bars are only computed: the tile builder cuts a module once lengthways

## What is still a guess

- the whole split of print errors, friction above all; springs beat friction by just 2
- wear, dust, noise, and forces in a full machine: not simulated
- straps, wedges and their holes were not checked for strength
- bow of long bars, and shrinkage between plates printed on different days
- levers and cams for a drive of 18.7 mm: not drawn
