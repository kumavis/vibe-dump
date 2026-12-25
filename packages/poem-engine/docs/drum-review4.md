# Third reading of the second drawing (sixth round, `b3d9b4e7`)

> **Corrected in the next reading ([drum-review5.md](drum-review5.md)):** the levers were taken too stiff here (19 and 30 N for 1 mm), so the results over one turn a second are a little too kind.

**Verdict, to quote:** *The drawing is ready for the test sets to be printed, after three small changes: keys .7 mm wider (the suite passes with them), one stop that a strip turned end for end cannot pass, and a note to clamp the bench of sets 3 and 4. I found nothing that would make it write a wrong word at one turn a second if it is built as drawn. If all five sets pass I would still not print it whole. They test the memory and the fits, but not the feelers, and it is the feelers that choose the word. I would print a sixth set with feelers, blade, ring and strips first, and then the machine. What I trust least: friction, the strength between layers in the keys, and whether eight feelers lean and fall as drawn.*

**Nothing has been printed.** Labels: *solids* = measured on the drawn bodies, *simulated*, *computed* = from forces and sections, *estimated* = by hand, *guessed*, *reasoned* = not tested. Tool: `tools/review4.mjs`, and `tools/review3.mjs` as before. The design files are unchanged; trials were made on copies.

## 1. Findings A to H

| | now | my evidence |
| --- | --- | --- |
| A, lock too early | **cured** | simulated: .10 / .21 / .23 of a row beside the notch at 1 / 1.25 / 1.5 turns a second, worst friction; the wedge has room for .41. With the lock 4 degrees early against the roller: .20 / .25 / .41. The whole plan: see below |
| B, keys not fully out | **cured** | solids: .98 of the way, 1.04 pressed home. Slope: 7.4 N for 1 N at friction .6 |
| C, look-up drum in three wrong places | **cured** | the setting pins tell the last one; by solids 78 of 79 refuse (run by the lead with my tool). **Rings can still be swapped,** only dots tell |
| D, left handle and guard | **never was a fault. The designer is right** | see 2 |
| E, where discs are set | **cured** | solids: keys fully in at 12 degrees, inside the double groove (10 to 14) |
| F, strong flick | **not changed,** and a little worse than both of us said | see below |
| G, wear, creep, plates | **partly** | keys lie, solid and light parts are apart. Wear of the rocker is unchanged. Lying down has made the keys weaker one way: see 3 |
| H, gibs may creep loose | **not changed** | reasoned only; nothing tests it |

The designer's table uses letters E to H for other things than mine; I judged both.

**The shifted plan.** I moved each of nine groups of cams (A, B, bars M and R, lock, keys, lift, reset, slide) 2 and 4 degrees early and late against all the others, and followed all moving solids through the ten turns of a word that asks and stores: **nothing new touches in 36 runs.** The square shaft allows about 1 degree a cam (estimated). As a control, 14 degrees: 10 of 18 runs collide, most of all lock against sleeve and keys against discs; the other 8 show nothing, so this look is blind to those cams in one direction. So I see no new moment at which two things want the axle. A step of .1 turn of the handle could miss a short touch.

**F, new part of it.** The comb presses the whole drum to the left until **disc A rubs on the right sheet at a radius of 33 to 36 mm** (solids). In the spin the pads press with 7 to 12 N (computed), so at friction .3 this adds 75 to 120 Nmm to a brake of 75 to 150 that both of us had counted alone. A flick goes only a little more than half as far. No wrong word; in a read the extra drag even helps. Cure: a thin ring there at a small radius, or press less in the spin.

## 2. Which way is which

**The designer is right and my finding D was wrong.** When the left handle is turned as in use, the angle of its shaft gets *smaller*: at .05 of a turn the crank of the solid stands at -18 degrees, with its pin just where the plan has it (solids). I had measured the range of the guard as an angle and read it as a way of the handle, with the sign turned round.

In words: **while the right handle works, the left one can be pushed on, the way it always turns, by .056 of a turn. Backwards it is stopped at once, after .001.** The pawl blocks only when the handle stands .06 *back*. It never gets there. The line printed by `review3.mjs pawl` is corrected.

## 3. The strength of one key

**1.5 turns a second is not an honest limit. By strength it is about 1.**

- The flank is not the weak point: 41 N/mm2 in pressing is bearable.
- **The weak point is shear at the bore, and it now runs between the layers.** The keys lie on their side, 5 mm high, so a sideways push slides one layer on the next. Standing up, the same shear ran within the layers.
- One key alone, computed from the designer's own torque: **16 N/mm2 at 1 turn a second, 24 at 1.5.** A published test gives 25.7 N/mm2 for shear between layers of PLA ([Efficient characterization on the interlayer shear strengths of 3D printing polymers](https://www.researchgate.net/publication/366636186_Efficient_characterization_on_the_interlayer_shear_strengths_of_3D_printing_polymers); I read the summary, not the paper). That leaves 1.6 times at 1 and **nothing at 1.5**.
- For the key: it is a long bar, so its neighbourhood helps, and the true value is somewhat lower. Against it: bending of its short tip, and three reads a word, thousands of times. My own simulation gives torques 10 to 20 % lower.

| cure, on a copy | result |
| --- | --- |
| **keys .7 mm wider,** `KEY.wide` 1.5 instead of 1.15 | **12 and 18 N/mm2.** Nothing touches, no part falls apart, no part more. One number. *This one* |
| a fifth key, places .5, 6.5, 11.5, 17.5, 22.5 | two keys in 26 of 28 rows. But two pieces of each code plate come loose; the plates must be drawn anew. Two keys share a load only when their plays are alike |
| seven keys, `KEY.n` 7 | three keys in every row; the same trouble with the code plates |

With wider keys, 1.5 has 1.4 times in hand. **I would write: pace one turn a second, never over 1.25 before set 4 has shown more.** The whole suite passes on that copy (`check-drum2.mjs`, all modes) and gives the same 18 N/mm2.

## 4. The check `holds`

**The loosened rule is a real false alarm.** In 8 words, 330 times a feeler stood near the middle with a strip pushing it. Always a peg stood behind it, and **0 of 330 would run to the side the word does not want** (solids). In 20 cases nothing stops it within 20 degrees at that moment; it is stopped later. The rule may stay.

**Does it test the thing or the list?** Better than before, but still partly the list. Eleven new faults, each on a copy (2,177 moments):

| fault | `holds` | `solids`, `start`, `station`, `lock` |
| --- | --- | --- |
| flange of the look-up drum left out | **seen** | not seen |
| cam of the lock 10 degrees round | **seen** | seen |
| barrel of the keys 10 degrees round | **seen** | not seen |
| sprung arms of disc 2 cut out | **seen** | not seen |
| a strip turned end for end | no | seen |
| pegs of all strips 2.5 mm shorter | no | seen |
| heart of disc 1 one row round | no | seen |
| bumps of code plate 1 one row round | no | seen |
| notches of the lock 1 mm wider | no | seen |
| **a strip without its two tongues** (nothing holds it in its slot) | **no** | **no** |
| **all keys 1 mm lower** (they carry on half the flank) | **no** | **no** |

Together the modes find 9 of 11. The last two also pass `speed` and `marks`. `holds` moves the look-up drum as one piece, just as it once moved comb and keys. **Add:** every strip by itself, outwards and along; and how much of a flank the keys cover, not only whether they touch.

## 5. The drum of strips

- **Words:** 59,962 read off the new solids, three models, **0 differ**.
- **Wrong slot:** all 756 pairs refuse, least 12 mm3 in the way (solids). A wrong strip stands 3 mm too far right and the flange does not go on. The claim holds.
- **Turned end for end: it goes into every slot, all 784 pairs, and the flange goes on** (solids). The teeth of a turned strip lie where the core has no stops. Only the middle ring could tell, and it is loose: it slides 2.3 to 3.7 mm to the left and then fits right and turned strips together. That row then gives wrong bits; `station` notices, a builder may not. The pegs lean the other way, which can be seen. **Cure:** let the bow ties or a stop hold the middle ring in its place; then a turned strip meets it with 22 mm3. Or make one tongue thicker than the other.
- **What sets how far a strip goes in:** its left end stands on the face of the gear. The flange presses only the longest strip. The others keep the difference as play.

| term | what it is |
| --- | --- |
| play in the slot .1, paper .1 | choices; the hand decides whether they are reached |
| strips not equally long .05 | **a guess, and a kind one.** With .15 the margin along the axle is 1.44 instead of 1.50 |
| leaning, seam, neck | computed from assumed walls of .05 |
| *missing:* a strip bends while it cools | it lies on its wide side, 178 mm long. The core holds it at three places, so little is left; I did not put a number on it |
| *missing:* the flange stands askew on its neck | small: only the strips at one side get more play |

- **The nub that was cut back** costs little: a feeler goes past the middle with 1.80 instead of 1.85, pegs pass the raised nubs with 3.63 instead of 4.31, the right row meets the feeler with 1.54 instead of 1.69 (the last one by the new terms, not by the cut). Falling back and resetting are the same or better.

## 6. Set by measure

- **What a careful person reaches** (estimated): with calipers and paper of .1 mm, about .1 to .15 mm for each ring. The .2 in the sums is fair. "Until the flange just turns" leaves about .1.
- **At twice that** (computed): rings 1.45 instead of 1.53, strips 1.44 instead of 1.50 (1.41 if their lengths differ twice as much too). At three times, the rings still have 1.37. **So this is not a knife edge;** the 1.5 is lost, not the word.
- **Better than calipers: a printed stick.** One flat bar with eight steps of 22.2 mm, printed lying like the carriage. It shrinks as the carriage does, so it also takes away most of the .18 mm that is allowed for the carriage shrinking and the rings not. What matters is that a ring stands under its feeler, not that it stands at 22.2 mm. A shape in the hub itself would have to print to .1 mm over 178 mm of height; I would not trust it more.

## 7. The five test sets

| set | can it fail for its reason? | what to change |
| --- | --- | --- |
| 1, fits | yes | nothing |
| 2, keys | the way of the keys: yes. **"No dent after 400 times": no,** nothing loads the keys there | load one: hold the sleeve and hang 3.5 kg at 200 mm on the disc (7 Nm, what 1.5 turns a second takes), in a row where one key carries |
| 3, rocker | yes. The drag that is measured holds the rubbing of the key ends on the sheet as well, some 20 to 40 Nmm; in the machine disc A rubs there | say so; accept 50 to 300 as it is |
| 4, lock and weight | yes, **if friction is low.** See below | **clamp the bench;** go on faster until it fails |
| 5, strips | the slots: yes. Not length, not straightness, not the flange: the strips are 66 mm short | try a strip turned end for end; print one full strip and measure it |

**Set 4.** The inertia is right: .64 for sleeve and disc, .97 for the empty wheel, 2.89 for four times 88 g: 4.50 g m2. The machine now has 4.36. 88 g need 3.8 g/cm3 in the cup; nuts just do it, coins better. Simulated, rows beside the notch when the lock comes:

| on the bench | 1 | 1.5 | 2 | 2.5 turns/s |
| --- | --- | --- | --- | --- |
| friction .15, soft | .13 | .35 | **.79** | 1.16 |
| friction .3, soft | .09 | .19 | .34 | **.75** |
| friction .3, stiff | .05 | .15 | .26 | .34 |
| friction .15, soft, empty cups | .05 | .10 | .19 | .35 |

- With friction .3 it will *not* fail at 2, and the sheet would then send the builder to look for a missing weight. **Better: turn faster and faster until it fails, and note the pace.** The machine may run at half of that. A pass at 1.5 by itself does not show how near the edge is.
- **The bench is stiff enough but too light.** Lever A runs between the same two sheets as in the machine, so its forces stay inside. But the crank sits straight on the programme shaft and the read asks for peaks of 5 to 10 Nm, 40 to 85 N at the crank (simulated). The bench weighs 2.4 kg and tips at about 3.7 to 5.3 Nm (computed). It must be clamped to the table. `drum-tests.md` does not say so.

**What no set tests:** feelers, blade, knife edge and carriage; whether a peg pushes a feeler over and the reset brings it back; the search with pawl and lock; the look-up drum with its gears and slide; the stack of eight rings; and wear over thousands of words. The first two matter most. Sixth set: two feelers, blade, knife edge, a piece of carriage, one ring, three strips.

## 8. Before printing

1. `KEY.wide` 1.5.
2. Hold the middle ring in its place.
3. In `drum-tests.md`: clamp the bench; faster until it fails; load on a key; a strip turned round.
4. In `drum.md`: "1.5 is the limit" should be 1 until set 4 says more.
5. `holds`: each strip by itself; flank of the keys.

Then sets 1, 5, 2, 3, 4, then a sixth with feelers, then the whole.

## What I ran, and what is open

```
node tools/review4.mjs handle      # 2
node tools/review4.mjs plan        # 1, about 20 minutes
node tools/review4.mjs speed       # 1 and set 4
node tools/review4.mjs keys        # 3
node tools/review4.mjs strips      # 5
node tools/review4.mjs feelers     # 4
node tools/review4.mjs fooled      # 4, about 25 minutes
node tools/review3.mjs read keys light sag strength fit
```

From scratch files that are not kept: the five keys, the four other modes on the eleven copies, the suite with wider keys, the tipping and rubbing of the bench, the rubbing of disc A. I did not repeat the whole suite on the drawing as it stands; the lead ran it on `fd1ba096`.

Open: anything printed; how the frame bends while a heart is read; the four other suite modes that I did not run on the spoiled copies (`turn`, `forces`, `pawl`, `guard`).
