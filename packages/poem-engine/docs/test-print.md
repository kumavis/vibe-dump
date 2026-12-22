# Test print: the four-word comb machine

A complete machine with 6 inputs, 4 hidden bars and 4 words: *moon, fox, sings* and the full stop. It has the same bars, teeth, springs and clearances as the 28-word machine. **Nobody has printed it yet.** The limits below come from simulation (`tools/physics_locks.py`), so your measurements are the real test.

```bash
npm run generate -- src/models/tiny-locks.json test.zip
```

**Check the file first.** The "sings" card must be **26.4 mm** long in the slicer. If it is 23.4 mm, the file comes from the older design, whose cards do not reach the bars. Do not print that one.

## Print

One plate: base board, comb A (inputs), comb B (hidden), comb C (words), 11 cards. About 77 g and 2 to 4 hours (estimate). Print them as they lie in the file.

| Setting | Value | Why |
| --- | --- | --- |
| Material | PLA first | PETG springs are a third weaker, so they come home less surely |
| Layers, walls, infill | 0.2 mm, 2 walls, 15 % | |
| Wall generator | Arachne, line width 0.42 | the spring leaves are 0.5 mm thick, one line wide |
| Elephant foot compensation | 0.15 to 0.2 mm | the pockets of combs B and C open on the bed side; a squashed first layer closes them |
| Supports, brim | none | a brim glues the springs together. Use glue on the bed if a comb lifts |
| Seam | aligned or rear | random seams put bumps on the sliding sides |

Look at the preview before printing: every spring leaf must be there, as a full line. Afterwards free the springs, cut strings, and scrape any lip off the bottom edges of combs B and C.

## Put it together

Comb A does not drop straight in: its bars run under the ledge that carries the word names. Hold its spine about 12 mm up, feed the six tips under that ledge from behind, slide forward, then press the spine down over the three studs. Combs B and C are laid on from above. Do step 1 to 5 below on the way.

## Measure, in this order

1. **Outlines, with calipers.** A bar of comb C: 5.9 mm wide. A tooth on comb A: 1.3 mm. A spring leaf: 0.5 mm. If bars *and* teeth are more than 0.1 mm too wide, set the slicer's X-Y compensation to minus half the error and print again. Do this before changing the design.
2. **Play.** With comb A in the board, wiggle the front end of a bar sideways: it should move about 0.5 mm in total. Do the same with comb B.
3. **Springs.** Hold comb B by its spine, bars hanging down, and tape 50 g to one bar (weigh some coins). It should sink about 1.7 mm below its neighbours in PLA, 2.6 mm in PETG. Pushing instead of hanging does not work: a loose spring buckles.
4. **Coming home.** Comb A in the board, nothing on top. Push a bar 3 mm in, let go. Measure how far from its old place it stops.
5. **Friction.** Lay a card on the board and tilt the board until the card slides. 17° is friction 0.3, 31° is 0.6. Up to 0.6 was fine in simulation.
6. **Cards.** Put comb B and comb C on. Seat a "sings" card on the left: slide it in over the ridge until the back edge drops. Bars 1 and 2 must have moved 2.4 to 2.8 mm.
7. **Sliding and stopping.** Hold the board, pull spine B to its stop and keep it there. A free bar moves about 3 mm, a blocked one about 0.5 mm. Then pull spine C.
8. **Return.** Push spine C to its home stop, then spine B, then take the cards out. All names must stand in one row again, within 0.3 mm. The spines do **not** go home by themselves; that is how it is built.

Pull the rail low, with the fingertips resting on the spine, so that the spine does not tip. Expect about 3 N (300 g) for each comb. The 28-word machine needs about 6 N for B and 21 N for C in PLA (two words simulated, friction 0.45).

## What it should say

Third card: always START in this machine. The full stop and START have no teeth, so they do the same thing. Inputs 4 and 5 (counted from the left) are not used by any weight.

| Newest word (left card) | Word before (middle card) | Hidden bars that slide, 1 = nearest the cards | Words that step back |
| --- | --- | --- | --- |
| START or . | any | 2 | moon, fox |
| moon | any | 4 | sings |
| fox | moon, . or START | 1 | sings |
| fox | fox or sings | none | moon, sings |
| sings | moon, . or START | 1 and 3 | . |
| sings | fox or sings | 3 | moon, . |

That covers all 25 pairs. Training used only six cases: START; moon; fox; sings after fox; sings after moon; moon after sings. The rest is what the weights happen to say, so "fox, then moon" is bad grammar but a correct machine.

A poem to try: START → *fox* → *sings* → *moon* → *sings* → full stop.

## What the result means

Change values in `LOCK`, in `src/gen/locks.js`, and one at a time.

| You see | Simulated limit | Change |
| --- | --- | --- |
| Bars rub or stick sideways | 0.1 mm too fat per side still works; at 0.125 the guides close | slicer X-Y compensation; if only the guides are tight, `play` .25 → .30 |
| Teeth scrape in the pockets, comb B or C does not drop flat | same | `tooth` 1.3 → 1.2 |
| A blocked bar moves more than 0.9 mm, or a wrong word steps back | 0.075 mm too thin per side still works in the big machine | `play` and `slack` .25 → .20 |
| Bar stops more than 0.3 mm from home in step 4 | about 0.3 mm in the big machine (0.1 N of drag in PLA, 0.06 N in PETG); the small one allows twice that | scrape the edges, then `leaf` .5 → .55 |
| 50 g pulls a bar down more than 3.5 mm | leaf thinner than 0.4 mm | leaves print too thin: check the line width, then `leaf` .5 → .6 |
| Springs stay bent or crack | 1.3 % strain at full pull | use PETG, or `legs` 12 → 14 (the board grows by 3.4 mm; the 28-word board then no longer fits the bed) |
| Cards push less than 2.1 mm | bars need 2.05 mm | check that the back edge has dropped behind the ridge |
| Bars climb over teeth when you pull | pulling 6 mm above the spine without pressing down fails | pull lower and press down; then `toothH` 1.8 → 2.0 with `pocket` 2.2 → 2.4 |
| Everything works | | print the 28-word machine |

Write down: material, the three outline widths, play, how far 50 g pulls, the distance from home, and any wrong row of the table. Those numbers replace the guesses in the simulation.
