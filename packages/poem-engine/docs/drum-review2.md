# Review of the second drawing of the drum machine

Read by somebody who did not design it. **Nothing has been printed.** Every number says whether it is computed, simulated, sliced, estimated or guessed. The design files are unchanged.

## Verdict

**Printed as drawn it would not write correct words.** Two things stop it, both while a memory disc is read, and both do it silently: the disc clicks round instead of taking the axle along, so the machine forgets the right row, writes on, and nothing blocks.

1. The pawl of the search holds the axle from turning back. About 9 words in 10 need it to turn back.
2. The axle is heavy. Even without the pawl a disc slips as soon as the right handle goes faster than about one turn in 5 to 12 seconds.

A third thing stops it for whoever builds it without help: the look-up gears, the code plates and the staves go on in many ways, only one is right, and nothing is marked.

What is good: the logic, the pegs and bumps on the solids, the order of parts along the axles, and the margins of the geometry. I could not break those at 1 and 1.5 times the assumed errors. The first fault is a missing part, not a wrong idea.

## Findings, ranked

| | finding | how sure |
| --- | --- | --- |
| **stops it working** | | |
| 1 | the pawl locks the axle against turning back; reads need that | certain on the solids |
| 2 | the axle is too heavy for the clicks at any normal speed | simulated, from estimated clicks; right within a factor of about 2 in speed |
| 3 | gears, code plates and staves have no mark and go on wrong | certain on the solids |
| 4 | fits of .05 mm a side; no part has a bevel against the squashed first layer | computed; how tight in reality: only a print tells |
| **may stop it** | | |
| 5 | the cam followers hang on a web 1.3 mm thin: at or near breaking | computed from estimated forces |
| 6 | latches and the catch work by 2 to 7 thousandths of a newton | computed; whether they stick: a print tells |
| 7 | the lift cam hangs free 70 mm beyond its bearing: up to 1 mm of lift is lost, in no sum | computed |
| 8 | the shaft of the programme may twist off without grease | computed from estimated forces |
| **unpleasant** | | |
| 9 | the drawn model never stops the left handle at the end of a poem | certain, counted |
| 10 | hand spins favour some rows up to 1.4 to 2 times | simulated |
| 11 | mistakes of the hand that spoil the memory unseen | read from the drawing |
| 12 | 165 parts, seven staves standing 175 mm high on 3.2 cm2 each | sliced files |

### 1. The pawl

The first drawing had this fault. `drum.md` says of it: "Its ratchet held the axle from turning back, so a read that turns the axle back would have jammed. The check of shapes could not see it." The second drawing has it again. Its pawl hangs on a pin of the left handle and falls on the ratchet by its weight, also while the left handle rests.

- **By touching solids,** left handle at rest (0 to .06 of a turn): forward the axle turns freely. Back it goes .01 to .94 of a row, depending on where it stands, then a tooth stands on the hook. The pull goes through the shaft of the left handle near its dead point, so the handle does not give way either.
- **How often:** a read turns the axle the short way to the remembered row. Over 5,000 words 87 % (tales with refrains), 88 % (tales) and 91 % (rhymes) of the words have at least one read that turns back by more than half a row.
- **What happens:** the roller turns the disc instead, as in a write. The machine then looks up the wrong row, and that disc has lost its word. When disc A is the one, the axle does not come back to the newest word and everything after is wrong.
- `turn` cannot see it. It asks the pawl to stand where it touches nothing, and never asks how it got there. With the hook cut off the pawl `turn` passes as well.

**Cure:** a fixed bank on the left sheet that holds the hook off the ratchet while the left handle rests, and lets it in only when the pin comes up. There are 9 mm of idle way for it (.134 rad at the ratchet). Then the drum may be spun either way. The check: turn the axle back one row in small steps with the pawl free to swing.

### 2. The heavy axle

All forces in the design are for standing still. The word drum with its sleeve and ring, and the look-up drum, have a turning inertia of about 3.8 g m2 (from the solids at 45 % of full weight). A read turns them by up to half a turn while the right handle makes about half a turn or less. At one handle turn a second they must reach 1.5 turns a second almost at once.

Simulated as a movement: the roller squeezes the heart, the heart takes the axle along by its click. No slip for any distance only up to

| click, drag (design's own estimate) | asked disc | disc B | disc A |
| --- | --- | --- | --- |
| friction .15, soft plastic | .12 turns/s | .09 | .08 |
| friction .3, soft | .15 | .11 | .10 |
| friction .3, stiff | .20 | .15 | .13 |
| friction .6, stiff | .26 | .20 | .20 |

At a quarter turn a second 8 to 14 of the 14 distances slip, at half a turn 13 or 14. A sum by hand agrees: a click holds back about 5 to 11 N mm of energy before it gives way, the axle at one handle turn a second carries about 180. The levers give a little, which I left out; that may raise the speeds by about 1.4.

**Nothing tells the operator.** `forces` reports 3.2 times the drag, which is true only when standing still.

**Cure, cheapest first:** turn at 10 seconds a turn during the three reads, with marks on the wheel. That makes about half a minute a word and is a rule, not a cure. Better: longer rises for the three reads and a lower gear; the speed allowed grows in proportion. A lighter flange, hub and rings help only with the square root. Half the inertia allows about 1.4 times the speed.

### 3. Nothing says how it goes together

| part | goes on in | right |
| --- | --- | --- |
| look-up drum against word drum (gears 80 : 32 : 80) | 80 ways, each a tooth apart | 1 |
| code plate on the sleeve | 28 ways, each | 1 |
| staves on the look-up hub | 7 places each, all alike from outside | 1 |
| rings of the word drum | any place, one way round; dots count them | marked |
| cams on their shaft | one way, and back to front as well | 1; their collars show it |
| hub, sleeve, ring of words, handles | one way | keyed |

- **One tooth off is 4.63 mm at the pegs. A peg may be 4.08 beside its nub.** 193 of 200 machines then write a wrong word at the assumed errors, the rest hang on luck. It looks right.
- **The checks do not notice.** `station` with the look-up drum one tooth off: passes. On perfect solids the pegs still catch by about .4 mm. The control in the tool uses a whole row.
- The three code plates and the levers look nearly alike too. Of 165 parts only the rings carry a mark.

**Cure:** a dot on one tooth of each gear and in the two gaps of the gear between; one wide tooth in the bore of each code plate and one wide groove in the sleeve; numbers on staves, plates and levers. Costs nothing.

### 4. Fits

- The rings on the hub, the six dogs in the sleeve and the code plates have .05 mm a side. With the errors of `budget.js` **one such fit does not go on in 26 of 100 cases at 1 x, and at least one of eight rings in 54 of 100** (computed). Six dogs must all fit at once.
- Square bores have .1, journals and levers .15. The coupon's own rule is that .3 a side must slide before the machine is printed. **So a passed coupon says nothing about these fits.**
- `budget.js` counts .2 mm for a squashed first layer, "0 where the drawing has a bevel". The second drawing has no bevel anywhere, no sum has the term, and the slicer profile has elephant foot compensation 0. With it nearly every bore printed on the bed binds until it is trimmed.

**Cure:** compensation of .2 in the slicer and a bevel of .4 mm at every bore; rings and code plates with .1 and one tight key; tell the builder to expect filing.

### 5. The followers

Rollers are let into their levers. The pin stands on what is left of the plate: **1.3 mm thick, 12 mm wide,** and the roller pushes 1.7 mm beside its middle. Load at the cam from the design's own numbers:

| friction, plastic | push on cam A | stress in the web |
| --- | --- | --- |
| .3, soft | 63 N | 17 to 36 N/mm2 |
| .3, stiff | 100 N | 27 to 57 |
| .6, soft | 205 N | 55 to 118 |
| .6, stiff | 323 N | 87 to 186 |

PLA breaks near 50 to 55. The lower number holds if the roller leans until it bears on its inner edge. The web leans by several degrees either way, and part of that goes missing at the heart (the .4 mm for bending is already used to .34 at friction .6). `forces` measures the lever in the middle of its thickness and never at the web. **Mutation: web of lever A cut from 1.3 to .25 mm: all checks pass.**

**Cure:** a fork, or a web of 2.5 mm and a wider lane.

### 6. Moved by next to nothing

The budget allows .1 N for burrs and threads (`drag`). Computed at half of solid weight:

| part | what pulls it | against friction .3 / .6 | if it hangs |
| --- | --- | --- | --- |
| **latch** | **1.2 to 1.9 mN at its tail** (weight .4 g) | 5 % of it; a thread is 50 times stronger | takes the wrong disc, silently |
| **catch of the right handle** | .2 to .4 Nmm, 4 to 7 mN at the tooth | .1 / .2 Nmm | right handle not stopped: a word is skipped over |
| feeler | .02 Nmm when just past the middle | about a tenth, on a clean edge | little: peg and blade push it, friction even helps it stay |
| pawl | 6 mN on the ratchet | small | a step is lost, the same row is tried again |
| lock lever | 4 Nmm, 50 mN at the wedge | .3 / .6 | harmless: the flanks of 38 degrees push it out when the axle is pulled, up to friction .78 |
| levers A, B, memory | 2.5 to 6.7 Nmm, 13 to 30 mN at the roller | .5 / 1.1 to 1.4 | harmless: the turning heart pushes them back |
| lift lever, reset bar | 1.4 and 10 to 13 Nmm | .5 to 1.1 | the carriage pushes the first; the second has plenty |
| carriage | 2.0 N, 1.2 at the lug | 7 Nmm of 274 | see below |

- **Grease, which the design asks for first, is poison for the latches.** Any grease in their pins holds more than 2 mN.
- **The catch can be jammed by the hand.** The falling carriage must pull its tooth off the step. It manages about 2.7 N on the tooth at friction .3, 1.4 N at .6 (estimated). A push of .15 to .3 N on the right handle gives that, and the hanging handle alone up to 1.7 N. The carriage then stops between the two lines: both handles are blocked, which is the sign for the end of the poem.
- The left handle needs 1 N. I found nothing wrong with it. Up to about one turn a second the drum also does not run on past its row; at 1.25 to 1.5 it can (simulated).

**Cure:** latches three to five times as heavy, or a comb on bar R that presses them home; heavier catch; no grease near either, and say so.

### 7. The lift cam

The programme shaft has bearings at 195 and 260 mm. The cam that lifts the carriage sits at 123. Drawn play (.15) and the bending under 3 N let that cam give way by up to .6 mm, 1.4 at the lever, **.97 mm at the feelers** (1.5 with the walls of the budget). The weight of the cams works partly against it, so .5 to 1 is likely. No sum has this.

It matters where the bits are made. "A pushed feeler goes past the middle" and "past the middle when the blade returns" have 2.96 mm of room for sums of 1.95 and 1.88. With .97 the margins are **1.01 and 1.04** instead of 1.52 and 1.58. **Cure:** lift 1 mm higher, or a bearing at the left end.

### 8. The programme shaft

`forces` gives 21.6 Nm at friction .6 and checks the shaft for bending, not for twist. Shear, computed: solid 6 to 10 N/mm2 at friction .3, 23 to 37 at .6. Sliced with two lines and 15 % fill as in the profile, 13 to 21 and 48 to 75. It winds up by 3.6 degrees (solid) to 10 (filled 15 %) at friction .3. **Cure:** print this shaft and all pins solid, use grease on cams, hearts and rollers.

### 9. The end of a poem

"When neither handle turns, the poem has ended." In both tales models **the full stop has no row on the drum.** Every poem that ends does so because no row is allowed (87 of 100 within 32 words, the others were cut off there). Then every row holds the carriage up and the left handle turns for ever; the operator must notice that the ring has gone round once. The step for the full stop (low pegs, second line, two margins) is used by the rhymes only. How a new poem is begun (axle to the empty row, lock shut, five levers pushed) is not written down as steps, and with the pawl the axle turns one way only.

**Cure:** a small rider on the ring of words that the operator sets at the start of the search, or a model with a row for the full stop.

### 10. Chance

- The hearts are heavy on one side (3.45 Nmm each) and at the moment of the spin two or three of them stand alike. **The free axle carries an uneven torque of 12 Nmm (middle value), 20 in 5 of 100 states;** its drag is about 20 at friction .3 and 9 at .15. So a slowing drum prefers its heavy side.
- Simulated: with a drag of 9 the likeliest row comes 1.9 to 2.1 times as often as in an even draw, the rarest .2 to .4 times. With 18: 1.4 to 1.6 and .5. **Spinning harder does not help,** since the last quarter turn decides. The figures of the design (1.4 % at half a turn of spread) leave the weights out. The same torque takes a share of the clicks: 3.2 times the drag becomes about 2.2.
- A nudge off a ridge is one row at most, either way. It does no harm that shows.
- It does not make wrong words, only less variety. **Cure:** holes in the heavy side of the hearts.

### 11. The hand

| mistake | noticed? |
| --- | --- |
| right handle too fast in a read | **no**, memory spoiled (finding 2) |
| left handle turned between words while a disc is read | **no**: its cam shuts the lock (.63 to .95 of its turn), or its pawl pulls one row; the disc clicks |
| left handle not left at its stop | **no**, the same |
| right handle turned back more than about a turn and on again | **no**: B is read after it was already overwritten |
| spin forgotten | no; the search starts beside the last word |
| new poem without setting all discs | no; it remembers the old poem |
| right handle not quite home | partly: 15 degrees short the lock is half in, at 25 shut. The left handle goes hard |
| left handle after the find, right handle during the search | yes, both are stopped |
| left handle turned backwards | harmless |

**Cure for the worst two:** the wheel of the programme could carry a rim that stands in the way of the left crank except at rest.

### 12. Printing and building

- **Seven staves stand upright, 175 mm on 3.2 cm2** (`parts.txt`). `drum.md` says they are printed lying. Peg loads are small and lie in the layers, so strength is no worry; wobble and falling over are.
- The two hubs stand on 160 cm2 with 147 mm across: slow, but not risky. A printer out of square by .1 mm in 100 puts the far rings .2 mm beside their place.
- The large sheets take 248 x 252 of 256 mm. That leaves 2 mm for any skirt, and nothing against lifting corners.
- Slicer: 13 of 41 plates warn, as the design says. The capped pins hold by a neck .25 mm deep and .45 high, two layers. Thirteen rollers hang on that. Print one.
- About 160 joins (counted from the parts). Every part comes off along the axles, so a repair is possible, but a disc comes out only after handle, wheel, end sheet and everything before it. A first builder will most likely go wrong at the gears, the code plates, and tight rings.
- Creep: the arms rest unbent in their grooves and see at most 8 N/mm2 for a moment. A year of standing should not hurt them. Wear by about 20 to 40 clicks a word is unknown.
- Frame: sheets tied by nine rods with shoulders. I looked for a weak direction by eye and found none.

## The error model

The worst sums assume, at 1 x: each wall .05 mm by itself and .05 for the whole printer, corners .05, a crumb .1, heights .1, plays as drawn. **That is a very good printer after tuning.** I would expect 1.5 to 2 x from an ordinary well-tuned one (my judgement: walls .1, holes .1 to .2 too small, .2 to .3 over a long part). Nobody has printed the coupon.

Throwing errors by owner and cause is honest for the terms it has. A single number for a whole tip is too harsh; fat walls even shrink the plays while they narrow the gaps. But the simulation leaves out one whole step: **whether the feelers are pushed over and back,** that is, how the bits are made. I wrote my own throw: half of the spread of every width shared by the whole machine, places once, plays mostly the same way every time, and that step included. Machines of 200 with a wrong word (1,000 thrown, divided by 5; geometry only, findings 1 to 3 left out):

| errors x | design | mine, same terms | mine, with the terms I miss |
| --- | --- | --- | --- |
| 1 | 0 | 0 | 0 |
| 1.5 | 0 | 0.2 | 0.8 |
| **2** | **0** | **25** | **40** |
| 2.5 | 46 | 104 | 129 |
| 3 | 177 | 179 | 190 |

Nine in ten of mine at 2 x are the step that was left out. Without it I get 4 and 9 at 2 x, close to the design. So the geometry stands to 1.5 x, not to 2.

**Terms I miss:** the hub on its square axles, sideways and up (.2 mm drawn play and walls); the half lap between two pieces of a sheet, which carries the hinge (.18); the lift cam (7); the web (5); hubs out of square (.2, guess); shrinkage between the carriage printed lying and rings printed standing (.18, guess). Worst sums go from 2.41 to 2.99 mm along the row and from 1.70 to 2.08 in height, so "an allowed row falls below the line" goes from 1.51 to 1.23.

**Margins that are "set"** say only that the program did its sum. The free ones that carry the machine are the two lines of the search (1.51) and the feelers between pegs (1.04, only rubbing).

## Are the checks sound?

| changed in a copy | noticed? |
| --- | --- |
| dogs of the hub cut off, so nothing but the square axle holds drum and lock together | **no** (`solids`, `lock`, `turn`) |
| gear between made smaller, so it touches no tooth | **no** (`turn`) |
| hook of the pawl cut off | **no** (`turn`) |
| web of lever A .25 mm thin | **no** (`forces`) |
| look-up drum one tooth off | **no** (`station`) |
| arms of the discs cut away | yes (`forces`) |
| cam A 5 degrees early or late | yes (`turn`) |

`turn` puts every part where the program says and looks for overlaps. **It sees too much material, never a drive that is missing.** Its own controls in `solids` and `station` are good.

## What works

- **The solids carry the model.** I read pegs, bumps and staves off the solids by their angle, not by asking the drawing, and wrote about 20,000 words with each of the three models: 0 differ from `drumpoet.js`. `tools/train/drum/machine.mjs` also gives 0 for all three.
- **Storing "after" fits this frame too.** With the drawn model switched to it, the cams come out different. `solids` and `start` pass, and 165 parts go through 8 words (1,146 places) without touching. Four of them read a memory disc and two write one. The lock never stands in the way; only the tool's own control for a late lock (.06 of a turn) does not bite there.
- Assembly order, room along the axles, the lock finding its notch, the reading of forbidden rows: I found nothing against them.

## Print first

| | what | measure | passes |
| --- | --- | --- | --- |
| 1 | one disc and a 20 mm slice of the sleeve (about 40 g, estimated) | torque at which the disc clicks, new and after 500 clicks | 85 to 196 Nmm, both ways, less than 20 % lost. Then hang a wheel with the inertia of the drums on it and time the fastest read that does not slip |
| 2 | the coupon, and beside it a 3 mm slice of hub and of ring with .05, .1 and .15 mm play (about 10 g) | which slice goes on by hand; turning play at the rim | .05 goes on untrimmed with foot compensation, play under .3 mm at 80 mm. If only .1 goes on, the sums must be done again with it |
| 3 | the end of lever A with pin, roller and cap, and one latch on its pin with a piece of code plate (about 10 g) | hang 6, then 10 kg on the roller, 50 times; tip the latch 100 times | no white line, less than .3 mm of lean; the latch falls 100 of 100 times |

None of them tests finding 1. That needs a drawing first.

## What I could not check

Friction, sticking, wear and warp; real stiffness; how a snapped cap holds; the bending of levers in the movement of finding 2; whether a wobbling stave survives. Frame stiffness by eye only. I read the slicer's files of the design and did not slice again. The nozzle paths I looked at only for heights and fill.

## Run it

```
node tools/review2.mjs pawl        # finding 1
node tools/review2.mjs speed       # finding 2, about five minutes
node tools/review2.mjs fit         # finding 3
node tools/review2.mjs strength    # findings 5 and 8
node tools/review2.mjs light       # finding 6
node tools/review2.mjs sag         # finding 7
node tools/review2.mjs weight      # finding 10
node tools/review2.mjs read        # solids against the model; how often no row is allowed (finding 9)
node tools/review2-errors.mjs 1000 # the error model
```

The changed copies were made outside the repository. To repeat one, change the part in what `stand()` returns and run the mode named.
