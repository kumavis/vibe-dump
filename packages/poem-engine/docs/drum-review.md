# Review of the drum machine

Read by somebody who did not design it. Nothing has been printed. "Computed" means from the drawn parts; stiffness and friction are assumed values, as in the design. The design files are unchanged.

**As drawn it would not work, and one part cannot be mounted.** The logic is right, and the order along the axles is sound. What is missing is mostly one kind of thing: the sums treat every part on an axle as if it were one piece with the axle, and as if the frame stood by itself. Findings 1 to 5 each stop the machine; all have cheap cures.

## Findings, worst first

| | finding | effect | how sure |
| --- | --- | --- | --- |
| 1 | turning play on the square axles is in no sum | wrong words in most machines | play: certain as drawn. Effect: simulated |
| 2 | the eccentric is locked out of the left sheet | cannot be mounted | certain (solids) |
| 3 | bar M is driven at one end only | far memory discs are not pressed home | force and bending estimated; the missing drive is certain |
| 4 | reading a disc needs more force than the table says | from friction 0.45 to 0.5 the disc clicks instead of turning the axle | computed, estimated arms |
| 5 | nothing holds the sheets upright or together | shafts bind or fall out of line | certain from the drawing, size of the effect by eye |
| 6 | parts are free along the axles | rollers leave their discs, pegs meet the wrong feeler | ways certain, whether they wander: by eye |
| 7 | five sheets on one axle | drag that finding 4 has no room for | computed |
| 8 | shafts and a plate without any stop | walk out in use | certain that nothing stops them |
| 9 | tall thin parts without a brim | failed prints, weak across layers | read from slicer logs |
| 10 | 264 parts are about 260 joins, not 30 steps | hard to build | counted |

### 1. Play on the square axles

A square of 8 mm in a hole 0.1 mm wider on each side turns by **±1.43 degrees**; 12 mm by 0.95, 18 mm by 0.63. Half a row is 6.43 degrees. No stack and no simulation has this term.

Worst sum with the *drawn* play only, no printing error added to it:

| place | square joints on the way | margin now | with play |
| --- | --- | --- | --- |
| write a disc | 2 | 1.69 | 0.96 |
| read a disc | 2 | 1.52 | 0.91 |
| wedge finds the notch of a first-layer drum | 5 | 1.52 | 0.61 |
| next row of a first-layer drum misses the feelers | 2 (star to hub) | 2.15 | 0.61 |
| right row meets the feelers | 2 | 4.18 | 1.18 |

The designer's simulation with the play added, 200 machines, errors x 1, without the search: **179 write a wrong word** (before: 0). 176 of them by the next row of a first-layer drum. With half the play 34 fail. With play in the memory alone none fails, with play in the way to the first-layer drums alone 20.

**The two notch wheels of the word drum have the same fault.** The right one (word cap) is tied to the hub only through the axle and may stand up to 4.3 mm beside it at the rim. The foot has 2.18 mm of free way. Beyond that the carriage cannot drop and the search finds nothing. Simulated with the offset at random and held fixed: **68 of 200** machines fail at errors x 1 (before: 0). A foot falling on the slope may push the cap straight, so this could be better in reality. My first run of this said worse; it let only the left wheel stop the drum, and I corrected it.

Printed corners swell, so the real play may be smaller. But then the parts do not slide on.

**Cure:** let parts that must agree hold each other far from the axle: pins between hub and cap at a radius above 50 mm; star and hub in one piece; lock wheel, sleeve and code plates with dogs. Play of 0.1 mm at radius 50 is 0.1 degree. The way to the first-layer drums also needs tight joints at both cranks.

### 2. The eccentric

One part: a disc of 30 mm radius inside the left sheet, a square of 18 mm outside. The corners of the square reach 12.7 mm, the hole has 10.15. Moved either way it cuts into the sheet. A square of 14 mm passes (9.9).

### 3. Bar M

Its cam pushes the left arm. The right arm hangs loose on the lever axle and carries no load. A write takes 7 N at the roller at friction 0.3, that is 17 N at the bar (lever ratio 2.6), for disc 4 at 48 mm from the driven arm.

- Bending of the 6 x 6 mm bar: 0.6 mm if the far arm keeps its end straight, 2.3 mm if not. At the roller 1.5 to 6 mm. Twist of the 4.4 mm arm comes on top. At friction 0.6 it is 2.6 times as much.
- The error sum allows 0.2 mm for this.
- A roller 2 mm short leaves the hollow up to 2.9 degrees off, 4 mm short 7.7. Half a row is 6.43.
- The bar is printed standing: 11 to 23 N/mm² across the layers at friction 0.3, 30 to 61 at 0.6. The budget gives 25.

**Cure:** a second cam like the first beside the far arm (its lane is there), and the bar printed lying.

### 4. Force to read

While a roller turns the axle it also presses it into its bearings. The table leaves that out. Click of a disc against what turning the axle needs:

| friction | in the table | with the roller's push |
| --- | --- | --- |
| 0.3 | 2.1 | 1.8 |
| 0.45 | 1.9 | 1.16 |
| 0.5 | | 0.94 |
| 0.6 | 1.9 | 0.39 |

The table also uses only the stiffest plastic of the budget (3,000 N/mm²). At 1,900 all ratios fall by 37 %: 1.15 at friction 0.3, and the check's own limit of 1.5 is then missed even without the roller. **Cure:** bearings of smaller radius than 7 mm, lighter drum (hub 978 g if solid), stiffer arms.

### 5. Frame

- Each sheet stands in floor slots 4 mm deep with 0.1 mm beside it. That allows 2.9 degrees, **16 mm at the top**.
- The joint between a sheet and its leg is a dovetail cut straight through 5 mm. It holds in the plane of the sheet only. Along the axles nothing but friction holds the upper part, on an edge 5 mm wide.
- The rods pass the sheets with 0.05 mm of room and have no shoulders. They tie nothing.

**Cure:** three or four tie rods with shoulders and wedges, or sheets with flanges, and joints that overlap.

### 6. Free along the axles

Found by the new check. Where the sums assume 0.4 mm of play:

| part | can slide |
| --- | --- |
| disc B | 11.3 mm to the right |
| disc 0 | 11.3 mm to the left |
| code plate 4 | 11.8 mm to the right |
| segments of the first-layer drums | 7.9 mm to the right; feelers stand 5 mm apart |
| segments of the word drum | 1.5 mm each way; with that the margin along the axle is about 0.8, not 1.52 |

Tubes on the sleeve and a rim on each star cure it. Also: a lever is 4.4 mm thick on a 12 mm rod and may tilt by 3.9 degrees; only the neighbours 0.35 mm away stop it. It then rubs on the turning code plates, whose spokes have sharp edges. Longer hubs would help.

### 7. Five bearings in a row

The drum axle runs in five sheets. Two of them stand 19 mm apart. Each 0.1 mm out of line beyond the play puts about 8 N on the middle one, about 34 Nmm of drag at friction 0.3. The free axle needs 23, a disc clicks at 49. **Give the axle a wide hole in the middle sheet.**

### 8. No stop at the end

Nothing at all on at least one side holds: coupling plate outside, drum axle, programme shaft, crank shaft (pulled by hand at every turn), shafts of the word wheel and of the chance wheel, blade, hinge rod, bail rod, and three pins of gears.

### 9. Printing

- The slicer warns on 15 of 33 plates, mostly of little hold on the bed. The profile has no brim and parts lie 3 mm apart, so a brim needs a new packing.
- Printed standing: turret shaft 12 x 12 x 149 mm, three axles 8 x 8 x 83, bar M 6 x 6 x 62. The turret shaft and axles are lightly loaded; they may fall over before they break. All can lie down like the drum axle.
- 23 tubes are thinner than 1.2 mm, two of them 0.25 and 0.45 mm: one or two layers.
- Not a problem: the drum axle is 314 mm long (laid across the bed), but sags only 0.16 mm between its bearings. It winds up by about 12 degrees while the clutch slips (20 at friction 0.6), and springs back when the gear swings out before the lock comes in.

## Are the checks sound?

| changed in a copy | margins | forces | turn (1 word, step 0.1) |
| --- | --- | --- | --- |
| nothing | pass | pass | pass |
| all bumps taken off the code plates | pass | pass | **pass** |
| three word segments without pegs | pass | pass | **pass** |
| bar M thinned to 0.2 mm² instead of 36 | pass | pass | **pass** |
| square holes 0.4 mm wide instead of 0.1 | pass | pass | only two small gears fall apart |
| first-layer drums without pegs | pass | pass | noticed |
| hearts turned by 5 rows | pass | pass | noticed |

- **Latches and the foot are placed from the model, not from the solids.** So a missing bump or word peg is never seen; only too much material is.
- **The comparison with the model is independent enough** for the logic: other code, same tables. It takes the number of places and the rule for the start from the machine, and says nothing of the solids. The words on the ring are compared with nothing.
- **The simulation leaves out** play on square axles, the second foot and notch wheel, everything along the axles in the search, bending, tilted levers and sheets. The "sloppy" plays and limits of the memory are numbers typed into `copyStack`, not from `budget.js`.
- **Margins that cannot fail:** the program enlarges hearts, code plates and drums until 1.5 is reached. "Lever stays on its own disc" has a fixed room and drops one of its own errors (widths of the discs, 0.3).
- **Missing sum:** after the find, the lock wedge must meet the notch of this row. Play of hub and lock wheel alone takes 2.9 of 6.4 degrees.
- **Overlap check:** pairs on the "spring" list may overlap by any amount. They are printed, but have no limit. The largest seen was 5.4 mm³ (ratchet and pawls).
- The forces table uses believable weights (half of solid; the slices give 0.42), but the load of the carriage and the chance arm are typed-in numbers.

## Putting it together

`node tools/check-assembly.mjs` takes the machine apart along its axles. **Everything comes off in 65 rounds, except the eccentric.** The feelers drop into the carriage from above. So the order in `drum.md` is right: left sheet flat, stack to the right, floor and outside parts last. Shafts can go in at the end.

Steps, counted: 264 parts make about 260 joins. Some 80 can be done before (segments on hubs, rollers and caps, sheets, floor, feelers), about 180 in the stack, 51 of them tubes. Hardest, by eye: lowering the right sheet with turret, bail and carriage loose below it. The check does not see hands, loose parts that fall over, or springs.

**Merge first:** tubes into the hubs of their neighbours (about 43 fewer, my estimate), star with hub (3 fewer). That gives about 218 parts and longer hubs, which finding 6 wants.

## Size, parts, turns

- **Turns.** 6.75 for the programme, 7.25 for the search: 14. The search always runs over all 28 places at 4 a turn, because the foot needs 28 ms to fall at one turn a second. The find comes after 7 places on average, 18.5 in 95 of 100 (untrained test model).
- **Height, 402 mm.** Code plates of 220 mm hang below, the turret stands above. The plates must be larger than the hearts, and the hearts grow with the number of places.
- **Length, 364 mm.** Memory 97, station with its gaps 98, drives beyond the memory 84, crank 46, coupling and word ring 34.
- **Parts.** Tubes 51, turret with drums and coupling 46, memory with levers 54, programme with gears 53, rollers and caps 30 (counted in the groups).

Three changes with most effect for least risk:

| change | effect (computed from the size program) | risk |
| --- | --- | --- |
| merge tubes and stars | 264 to about 218 parts | almost none |
| 17 rows instead of 27 | 12 turns; word drum 117 instead of 173 mm, code plates 156 instead of 220; 65 mm lower; rows 20 instead of 12.9 degrees, which also heals much of finding 1 | the model must be trained for it |
| faster search, 24 instead of 12 teeth on the crank | 11 turns; 9 together with 17 rows | crank must go at half a turn a second in the search, or allowed words are passed over. Force there is only 1 to 2 N. No time is saved, only turns |

**A simpler arrangement to judge: one first-layer drum instead of three on a turret.** The three tables share one drum of 84 rows, interleaved: looked-up, before, newest, looked-up, and so on. By the design's own formula for the next row it needs a radius of 57 mm; the turret now sweeps 69. The drum stays where the front one is now and turns with the axle through three equal gears. Moving the middle gear's axle a little shifts the drum by a third of a row (4.3 degrees) and so picks the table. A wedge in a star of 84 notches centres it. The carriage already rises to the pegs, so the drum need not move away. Gone are turret, spiders, eccentric, both couplings, two hubs, stars and axles, and the turret gears: about 25 to 35 parts net, and the 5 square joints. New: a cam for the shift and one for the reset bar. **The risk:** the star must be found within ±2.1 mm at radius 55, so all errors on the way must stay below 1.4 mm for a margin of 1.5. I have not worked that sum out. It decides whether this is worth drawing.

## What I could not check

Friction, creep, warp and real stiffness; whether loose parts wander; whether the cap straightens itself; the fall of the foot; the 28-word machine. I looked at slicer warnings, settings and sizes, not at every nozzle path. I ran again only margins, forces and one word of the shapes check, not the long ones. Creep looks harmless where I looked: sprung arms rest in their grooves almost unbent.

## Run it

```
node tools/check-assembly.mjs          # order of taking apart, then what is free along the axles (about a minute)
```

The runs with added play and changed parts were made on copies and are not in the repository. To repeat finding 1 add to `copyStack`, for every square joint, an angle of play / half side (0.1 / 4 for the 8 mm axle), and draw it anew at each use in `sloppyMachine`; in `sweep` take the higher of two notch wheels.
