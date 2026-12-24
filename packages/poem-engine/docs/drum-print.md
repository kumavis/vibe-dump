# Can the drums be printed easily?

**Read this as the study it was.** It describes the drums as they were drawn before the sixth round (seven staves, a look-up hub of 206 mm). The machine has since taken its strips: the look-up drum is now a core in two pieces with 28 flat strips, the slope of the word-drum hub is turned, and the word-drum hub stays in one piece because two halves do not hold a margin of 1.5. What was taken and what was not is in [drum.md](drum.md), section "The drum of strips". `tools/print-study.mjs` still draws the drum of staves, so its figures stay as published here.

**The owner is right about the look-up drum and half right about the word drum.** The staves with their loose pegs are the hardest parts of the family. The two tall hubs are not wobbly, but each is one print of 17 to 21 hours that must not fail. The rings, the sleeve and the discs are easy on a filament printer. In resin the drums are the wrong parts to make.

**Recommended:** cut both hubs in two short halves, keep the rings as they are, and replace the seven staves by 28 flat strips printed lying on their side. Nothing is then higher than 116 mm, no part needs support, and no peg stands free on the bed. It costs 35 more parts, 8 hours and 0.1 kg.

**Nothing here has been printed.** Labels: *sliced* = by the slicer (0.2 mm layers, 15 % fill, small wedges and shafts solid), *solids* = measured on the drawn bodies, *computed* = from the terms of `src/gen/budget.js`, *estimated*, *guessed*. The constructions are drawn in `src/gen/drum2-print.js`. They are a study and not part of the machine.

## The parts as drawn, on a filament printer

| part | size on the bed, mm | sliced | stands on | what goes wrong | verdict |
| --- | --- | --- | --- | --- | --- |
| hub of the word drum | 147 x 147 x 198 | 20.6 h, 267 g, warning: bridges that begin in the air | 155 cm² | two rows of shelves in the air, see below; one failure late costs about 19 h and 240 g (estimated) | prints, but all or nothing |
| hub of the look-up drum | 147 x 147 x 206 | 16.8 h, 217 g, warnings: long bridges, bridges in the air | 158 cm² | taller than the 200 mm that the slicer allows unless told otherwise; a late failure costs about 15 h and 195 g (estimated) | prints on a tall printer only |
| 7 staves | 178 x 42 x 26 each | 3.4 to 3.9 h, 30 to 32 g each | 47 cm² | up to 33 pieces in one layer, about 8,000 retractions each: threads, and pegs that break between layers | **hard** |
| 8 rings | 150 to 164, 22 high | 3.0 to 4.2 h, 40 to 56 g each, no warning | 24 to 41 cm² | little; the 0.8 mm slits behind the tongues must stay open | easy |
| sleeve | 159 x 159 x 127 | 18.5 h, 346 g solid | 163 cm² | long, but its foot is wide. With four walls and 25 % fill: 15 h, 181 g. Whether that is strong enough was not checked | good |
| discs of the memory | 153, 7 to 25 high | 2.1 to 2.8 h, 24 to 34 g each | 65 cm² | little | easy |
| 3 code plates | 242 x 244, 3 to 12 high | 2.2 to 2.7 h, 22 to 30 g each, no warning | 79 cm² | no room for a brim; a thin rim may lift. A failure is cheap and shows early | fair |
| 4 keys | 6 x 9 x 116 | 0.6 h, 2 g each, warning: low adhesion | 0.2 cm² | a push of 0.3 N at the top bends one by about 9 mm (computed) | **bad**, being changed already |
| 3 gibs | 2 x 6 x 21 | 0.1 h each | 0.1 cm² | standing on 9 mm². Lay them flat | easy once turned |

**Wobble is not the problem of the hubs.** A tube 126 mm wide with a wall of 3.6 mm gives way less than 0.001 mm per newton at its top (computed). Its roundness is good for the same reason that it is printed standing: tube and rings are both circles in the plane of the bed, so an error of scale or skew of the printer is the same in both and mostly cancels. A hub made of lying pieces loses that.

What is left: 0.2 mm of lean over the height, which the sums already contain; a ring that passes the lower end may stick on the upper one if the tube tapers by more than 0.15 mm a side (a print must show it); and the price of a failure.

### A mistake in the drawing of the hub

The hub needs support only because **the slope under its inner pads is drawn upside down** (*solids*). In `hub()` of `drum2-parts.js` the cutting cone is narrow at the bottom and wide at the top. So a shelf of 16 mm begins in the air at 144 mm, and a second one at 166 mm. The two radii of that cone have to change places:

    T.M.cylinder(22, inner + .2, q.sleeveDog - 5, 90)

With that change alone the slicer's warning is gone (20.4 h, 265 g). It is worth doing whatever else is decided.

### Pegs

A peg on a stave is 3.4 x 5.1 mm and 13.5 mm high. It breaks at about 18 N at its tip, because its layers lie across it. The same peg on a strip lies in the plane of its layers and is 4.8 mm thick: about 80 N (computed, 25 and 55 N/mm²). Reading needs far less than either. The difference matters for the nozzle that knocks against it, for cleaning, and for hands.

## The same parts in resin

Which part goes into which printer (*solids*, turned in steps of 6 degrees, with 2 to 5 mm left for supports):

| part | small, 130 x 80 x 160 | middle, 220 x 125 x 235 | large, 280 x 155 x 300 |
| --- | --- | --- | --- |
| both hubs | no | no | standing |
| rings | no | tilted | tilted, two of them flat |
| staves | only just, tilted | flat | flat |
| sleeve | no | no | tilted |
| discs | no | tilted | tilted |
| code plates | no | no | tilted |
| keys, gibs, small ring | yes | yes | yes |

Fitting is not enough:

- **Pull on every layer.** Flat on the plate a hub or the sleeve cures about 160 cm² in one layer, a code plate 89, a disc 72, a ring 30 to 48 (*solids*). These are large areas for a hobby printer, so all would have to be tilted, on many supports, with marks on the faces that must fit.
- **Suction.** A hub standing on the plate is a cup, closed by its web except for the square hole. It needs vents.
- **Weight and price.** Resin parts of this kind are solid: 390 and 540 cm³ for the hubs.
- **Brittleness.** Tongues of rings and code plates, caps that click and wedges that are driven in rely on plastic that gives. Ordinary resin breaks there (guessed from common experience, not computed).
- **Size.** Resin shrinks and bends when it is cured. A plate 242 mm wide and 3 mm thin will not stay flat (guessed).

## Other constructions

All were drawn as solids and sliced. *Solids*: no new part stands in another one or in the rest of the machine at nine moments of a word (the tongues of the rings press into their grooves by 0.15 mm, as they do now). Every strip can be put in and taken out while all others are in place.

| construction | parts | tallest | plates | sliced | support | warnings |
| --- | --- | --- | --- | --- | --- | --- |
| **both drums** | | | | | | |
| as drawn | 22 | 206 mm | 14 | 94 h, 1.09 kg | word hub, unless mended | both hubs |
| **short halves, rings, 28 strips (recommended)** | 57 | 116 mm | 17 | 102 h, 1.19 kg | none | none on a part; "loose extrusions" on four plates of strips, of which six were sliced alone and are clean |
| cage: 84 strips in flat discs on square bars | 108 | 44 mm | 19 | 138 h, 1.45 kg | none | four plates of strips |
| **word drum only, rings as they are** | | | | | | |
| as drawn | 12 | 198 mm | 10 | 49 h, 0.64 kg | see above | hub |
| plain tube in one piece, gear apart | 19 | 178 mm | 11 | 50 h, 0.65 kg | none | none |
| two short halves | 19 | 110 mm | 11 | 50 h, 0.65 kg | none | none |
| six lying staves between flat discs | 22 | 22 mm | 13 | 62 h, 0.78 kg | small | bridges at the pins of the staves |
| **code plates** | | | | | | |
| as drawn | 3 | 12 mm | 3 | 7.1 h, 74 g | none | none |
| halves with bow ties | 12 | 12 mm | 7 | 7.7 h, 78 g | none | none |
| a cross and four rims with the bumps | 15 | 12 mm | 7 | 8.5 h, 88 g | none | none |

Plates of the last four rows and of the two hub variants are packed simply; by hand there would be fewer.

### What each does to the errors at the peg

Room / worst sum = margin, in mm (*computed*). 1.5 is asked. Terms marked *new* below are my own, built from two walls of 0.05 mm each.

| | sideways, word drum | outwards, word drum | along the axle, look-up | sideways, look-up |
| --- | --- | --- | --- | --- |
| as drawn | 4.05 / 2.69 = 1.51 | 2.00 / 1.33 = 1.50 | 3.55 / 2.36 = 1.50 | 3.96 / 2.34 = 1.69 |
| plain tube in one piece, strips | 1.51 | 1.50 | as next line | 5.46 / 3.26 = 1.67 |
| **short halves, strips** | 4.05 / 2.82 = **1.43** | 2.00 / 1.43 = **1.40** | 3.55 / 2.46 = **1.44** | 5.46 / 3.16 = 1.73 |
| six lying staves | 3.15: 1.29 | 1.40 | 1.50 | 2.74: 1.44 |
| cage of strips and discs | 3.71: 1.09 | 1.40 | 1.50 | 4.26: 1.28 |

**Where a row gets its angle and radius:**

- *Short halves.* Lock wheel, loose dogs with wedges at 47 mm radius (as now), right half of the hub, six slanting teeth in the wall at 60 mm (*new*, 0.14 mm at the peg), left half, grooves, ring. Only rings 1 to 4 see the new joint. Radius: the same way, 0.1 mm for the halves beside each other (*new*).
- *Strips of the look-up drum.* Gear, foot of the core in one piece with it, slot at 31 to 44 mm, strip. *New*: seam of the core 0.23, strip in its slot 0.25, strip leaning in its slot 0.35. The pegs are 10 mm wide instead of 7, which gives 1.5 mm more room; the gap to the next row is still 7 times its sum and the passing nubs keep 2.9.
- *Along the axle* a strip carries all its pegs in one flat print and touches the flange that the slide holds. *New*: 0.1 mm for the neck.
- *Lying staves.* The new joints are small, but **an open cage leans**: 0.1 mm at the end of a stave 60 mm wide is 0.4 mm at the pegs on the far side. A closed tube cannot do that.
- *Cage.* Flat discs need something that keeps one end from turning against the other. Two crossed plates would twist by 0.9 mm at the peg under 500 N mm, a square bar by 0.02 to 0.06, the tube by 0.002. So the bar is needed, and its joints lie at a small radius: 0.37 mm at the pegs for each end, even when wedged. **This is the old fault of the square axles again.** For the word drum it also takes 56 strips, two for each place, because a row has two sides.

### Back to 1.5

The short halves fall below 1.5 in three sums. Computed by hand, not drawn:

- **Sideways:** the sum still holds "segment beside its place", 0.1 mm. It comes from the first drawing, whose word drum had loose segments. The rings have none. Without it 4.05 / 2.72 = 1.49.
- **Outwards:** feelers pass 0.15 mm higher over the pegs: 2.15 / 1.43 = 1.50. The carriage has to be lifted that much more.
- **Along the axle:** let the cap press the flange on the strips, which takes 0.05 to 0.1 mm of the 0.15 mm play: 1.47 to 1.50.

If that is not wanted, the plain tube in one piece keeps 1.5 for the word drum, needs no support and is 178 mm high (15.7 h, 212 g).

**One term is missing in the present sums.** Eight rings stand on each other, printed with their height upwards. At 0.1 mm each the last one may be 0.8 mm off, and "a peg of the word drum stands under its feeler" falls from 1.63 to 1.30. Cure at no cost: let the fins run over the whole width of the ring. Then a feeler has 9.8 mm on either side before it leaves its own peg or meets the next ring's (computed).

## What sets the diameters

Computed with `machineFor`, 8 feelers, 27 rows on 28 places unless noted.

| | word drum | look-up drum | code plate | length of pegs along the axle |
| --- | --- | --- | --- | --- |
| as drawn, on the frame for 30 places | 164 | 126 | 247 | 178 |
| 28 places, frame of its own | 164 | 100 | 239 | 178 |
| 24 places | 136 | 86 | 216 | 178 |
| 20 places | 110 | 74 | 197 | 178 |
| 28, feelers and pegs at margin 1.35 | 150 | 94 | 239 | 161 |
| 28, at 1.2 | 136 | 88 | 239 | 144 |
| 28, at 1.0 | 116 | 78 | 239 | 120 |
| 28, all errors 0.7 of those assumed | 137 | 90 | 219 | 156 |
| 28, all errors half | 121 | 82 | 206 | 139 |

- **Word drum:** every place needs room for a feeler that leans left or right. That is twice (three times the worst sum + 1.1 mm), 18.4 mm on the rim. 0.1 mm less in the sum makes the drum about 5 mm thinner.
- **Look-up drum:** the diameter 126 comes only from the shared frame. 100 would do.
- **Code plate:** two bumps for each place, 8.3 mm apart, with the next place clear of both. The memory discs ask for almost as much.
- **Pitch of 22.2 mm:** three sets of pegs, each clear of the next by the sum along the axle.
- **Fewer places are the only large gain,** and they cost words. Smaller errors are the next: read the coupon first. It may give back more than any new construction.

## Code plates

**Leave them in one piece.** They fail early and cheaply, and a joint in the rim lowers the tightest place from 1.56 to 1.44 (computed). If they lift from the bed, use the cross with four rims: a rim is 122 mm, has room for a brim and carries all the bumps, so another model needs only new rims. Its joints are drawn as press fits in a plate 3 mm thin. Whether they stay level was not checked.

## What is better in resin

| part | |
| --- | --- |
| keys | **yes**, in tough resin: no weak layers, smooth sides, 2 g each, and every printer is large enough |
| latches, small rollers | possible: small, alike, and they gain from smooth edges. Not needed |
| feelers | no: flat outlines that lie well on a filament printer, light, and thin enough to bend in curing |
| strips | no need: they are easy as they are. Cut in two for a small printer they would gain a joint |
| caps, tongues, wedges, gibs, bow ties | no: they must give a little |
| hubs, core, sleeve, gears, discs, code plates, rings | **never**: area, weight, supports on faces that must fit |

## Recommendation

1. **Now, in any case:** turn the slope in the hub; fins over the whole width of a ring; lay the gibs flat.
2. **Word drum:** two short halves, rings as they are. The left half keeps its gear and stands on it (110 mm, 13.1 h). The right half stands on the flange that meets the sleeve (89 mm, 8.9 h). Three bow ties from outside close the joint and the rings cover them.
3. **Look-up drum:** gear and left half of the core in one piece (116 mm, 11.5 h), right half (89 mm, 5.5 h), a loose ring in the middle, 28 strips, the old cap. A strip takes one hour. **A new model needs new strips, not new staves, and a wrong one is changed alone.**
4. Memory and code plates stay.

Size of the machine: unchanged. Parts: 190 becomes 225, plates 48 becomes about 51, 8 hours more. Work: about eight steps more and 28 strips to push in instead of seven staves (estimated). The dearest single failure falls from about 21 hours to 13.

**It leaves open:** whether the joint really closes to 0.1 mm; how tightly a strip should sit in its slot; what keeps the bow ties and the loose dogs in place in use, beyond the parts that cover them; numbers on the strips, which must not be swapped (not drawn); the mended margins above.

## The test print

    node tools/print-study.mjs parts FOLDER test

Two slices of the hub at its seam, 13 and 15 mm high, with three bow ties; three slots of the core with three short strips. **About 5 hours, 49 g** (sliced), on the ordinary bed with no support.

- **Seam:** join it, drive in the bow ties and lay a straight edge in the three grooves across the joint. Pass: no step above 0.1 mm, no turning play to be felt.
- **Strips:** a strip goes in with a finger, and the tip of its peg moves less than 0.6 mm each way.

If the seam fails, take the tube in one piece. If the strips are loose, narrow the slots.

## Run it

```
node tools/print-study.mjs sums                         # margins, twist, diameters
node tools/print-study.mjs fit                          # overlaps, putting in the strips; 2 minutes
node tools/print-study.mjs parts FOLDER [set]           # STL of every part and plate, footprints, resin printers
node tools/print-study.mjs slice FOLDER CONFIG [set]    # hours, grams, warnings; about 25 minutes for all
```

Sets: `drawn`, `memory`, `mended`, `whole`, `tubes` (recommended), `staves`, `discs`, `halves`, `rims`, `test`.

A core with deep slots over its whole length was drawn first and thrown out: 44 hours for two halves, because every layer has 28 teeth. The tube with slotted feet takes 17.
