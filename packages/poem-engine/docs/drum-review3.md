# Second reading of the second drawing

**Verdict: yes, with two conditions. As drawn, and turned at no more than one turn a second, it would write correct words, as far as solids and simulation can tell. Before printing, two small faults of the new keys and lock should be cured in the drawing.** I found nothing left that stops it in slow use. **Nothing has been printed**: friction, stiffness and errors are assumed.

Read by the person who wrote [drum-review2.md](drum-review2.md), which stays as the record. My tools: `tools/review3.mjs` (modes for the new parts) and `tools/review2-errors.mjs`. The design files are unchanged. Labels: *solids* = measured on the drawn bodies, *simulated*, *computed* = from sections and forces, *estimated* = by hand, *reasoned* = not tested.

> **Corrected in the fourth reading ([drum-review4.md](drum-review4.md)):** finding D is wrong, I had the direction of the left handle the wrong way round. In finding C, code plates and cams A and B cannot be swapped: one of each pair refuses the other's place. The rest stands as it was written.

## The twelve findings of the first review

| | first review | now | my evidence |
| --- | --- | --- | --- |
| 1 | the pawl holds the axle | **cured** | solids: with the left handle at rest the axle turns back more than 1.2 rows in all 8 phases of a tooth, also with the bank .5 mm out of place. One thin spot: finding D |
| 2 | the axle slips when read | **cured up to 1 turn a second**, not at 1.5 | two bodies, disc and axle, simulated; finding A |
| 3 | parts go on wrong | **partly** | no part goes on turned, but some can be swapped, and the look-up drum has three wrong places, not one; finding C |
| 4 | .05 mm fits | **cured on paper** | square bores have .15 a side, and gibs and tongues are in the sums. A print must show it |
| 5 | thin webs | **cured** | computed: 2.6 mm, 14 N/mm2 at 1 turn a second, 26 at 1.5 (the design says 16; I count the roller standing beside the web) |
| 6 | latches fall by mN | **cured** | solids: bar M brings every latch within 1.48 mm of its place, under 2 is needed. Other levers fall with 6 to 22 times friction .3, 3 to 11 times friction .6. The guard is the weakest: at its worst place 6 and 3 times, where the design's rule asks for 10 at friction .3 |
| 7 | lift cam hangs free | **cured** | computed: gives way .28 mm, .47 with sloppy walls. The sum has .25 and a room of 3.72 against 2.02, so it does not matter |
| 8 | programme shaft twists | **cured** | read only: 18 mm square, solid, lying on the bed. I trust the design's 20 N/mm2 |
| 9 | no row for the full stop | **cured** | 59,962 words read off pegs, bumps and staves of three models: 0 differ. No poem ran into "no row allowed" |
| 10 | uneven spin | **mostly** | simulated on single rows: 1.1 to 1.3 times even for a good flick. A weak flick hardly turns it; finding F |
| 11 | silent mistakes of the hand | **partly** | the guard works; a forgotten spin and unset discs stay silent, as the design says; finding E |
| 12 | staves printed standing | **cured** | the plates list them lying, 42 x 178, 26 mm high |

**The four old modes that "cannot be clean".** That is true of the old files: they hold old geometry. The questions still apply, so I asked them again. `pawl`: clean. `speed`: clean to 1 turn a second. `strength`: clean, except the pressure on a key at 1.5. `fit`: turned parts are clean, swapped ones are not. `light`, `sag` and `read`: clean. `weight`: see F.

## Would stop it

Nothing found, at up to one turn a second.

## May stop it

**A. The lock closes before the read has come to rest. At 1.5 turns a second it can meet the wrong notch.** *Simulated, solids for the room.*
The lock starts to close at 107, 187 and 258 degrees of the programme, 1 to 2 degrees *before* the roller is home. The design looks at the axle later, when it has settled, and finds .20 of a row. While the wedge comes in I find:

| axle beside its notch, rows, 2 degrees after the lock starts (the wedge has room for .41) | 1 turn/s | 1.25 | 1.5 | 2 |
| --- | --- | --- | --- | --- |
| friction .15, soft plastic | .29 | .50 | **.88** | 1.18 |
| friction .3, soft | .21 | .31 | **.51** | .97 |
| friction .3, stiff | .19 | .23 | .36 | .63 |
| friction .6, stiff | .11 | .16 | .22 | .34 |

- Past .5 the wedge is nearer to the next notch. The keys then hold the disc at one row and the lock wants another, so something bends or breaks. I expect a jam, not a wrong word (*reasoned*).
- The design's own simulation, read at the same moment, gives .78 instead of .88. So this is not a quirk of mine.
- **So the claim "no slip at 1.5" does not hold for the lock. One turn a second is the limit, with little to spare for slippery plastic.** Faster than 2 I did not look.
- **Cure, no new part:** close the lock 6 degrees later. Then 1.5 turns a second gives .34 at worst, 2 still fails. There is room after the first two reads. After the third the keys leave at 268, so they, or the third lock, need a few degrees from the write that follows. I did not draw or test the shifted plan as a whole.

**B. The comb does not push the keys all the way out.** *Solids.*
The comb pulls a key in with .16 mm of slack but pushes it out only after **1.2 mm of lost way**. When the comb is where the plan has it, the keys may stand at .67 of their way; when it is pressed home against the sleeve, at .78.
- They still couple. A disc has .047 to .051 of a row of play instead of .031, which lowers the margin of a read from 1.55 to about 1.47 (*estimated*).
- The keys touch on about 1 mm instead of 1.5. In 16 of 28 rows one key carries alone. Pressure on it: 42 N/mm2 at 1 turn a second, 61 at 1.5 (*estimated*). PLA gives way at roughly 60, so 1.5 would wear or dent it.
- **Above friction .5 a key that meets resistance locks itself** on its slope of 33 degrees. At .3 the comb must push 2.2 N for each 1 N, at .45 already 6.3 (*computed*). Grease the slopes. A flatter slope would be better.
- **Cure:** make the two ledges of each key 1.05 mm longer. Tried on a copy: .96 with the comb at its place, and home when it is pressed. A corner touches the sleeve by .17 mm3; a small bevel cures that.

**What if a key meets the top of a tooth?** With errors x 1 to x 2 none did in 40,000 throws (*simulated from sums*). The disc is within the free .17 mm at the bore in 100, 99 and 96 % of cases; the rest is pushed straight by the slanting tip. If a key did stand on a tooth, the rocker would bend by 2.9 mm with 6 to 9 N at the comb and 7 to 11 N/mm2, far from breaking, and push the key in when the disc comes round (*computed, last step reasoned*).

**What moves them:** comb, rocker and bolt are driven both ways by the groove of the barrel, by shape. Only the last push of the keys has the lost way above.

**C. The look-up drum fits in three wrong places, not one.** *Solids.*
26, 40 and 66 teeth round (of 80) nothing is in the way. The gear between has two wide gaps, one for each neighbour, and the fat tooth goes into either. A drum in a wrong place gives **another word in about 90 % of searches**, and no word at all in 7 to 8 %. Only the holes tell. `marks` in the design's suite tries 7 of the 79 wrong places, and none of these two.
Also interchangeable, told only by letters or dots: rings of the word drum, code plate 0 with 1 or 2 and 1 with 2, cams A and B, cams ml and mr, levers A and B, and the memory levers.
**Cure:** two fat teeth at uneven distance, or a gear between whose number of teeth does not divide into the drum's. Until then: compare the first ten words with the app, not one.

**D. The left handle turned back against the guard.** *Solids.*
While the right handle works, the guard lets the left one stand up to .057 of a turn behind its rest. The axle is free at .055 and blocked at .060. That is half a degree of handle. Nobody should turn it back, but if somebody does and the guard is worn, finding 1 returns. **Cure:** make the finger's gap 5 degrees narrower on that side, or the bank longer.

## Unpleasant

**E. Discs can be set only near one place.** *Solids.* With the right handle fully at rest the keys are in: a disc turns .03 of a row and stops. It is free from .22 turns on; the start mark is at .31. Whoever forces it there damages the keys. The manual should say: turn on to the mark first.

**F. The brake asks for a strong flick.** *Simulated.* Drag 47 to 275 Nmm. At friction .3, a flick of 3 turns a second goes about one turn round and is nearly even (1.2). A flick of 2 at friction .6 goes a fifth of a turn, and the likeliest distance from the last word is then 6 times as likely as it should be. The design's 1.07 to 1.37 are for spins that go far. No wrong word, only less chance. The left handle does not feel the brake: it is off while the search runs.

**G. Wear of the rocker.** *Estimated.* About .76 m of rubbing a word, so .01 to .1 mm in a thousand words. The pads are pressed by .4 mm and more, so it fades slowly. It weakens the spin first, then the braking of a read.

**H. Gibs and wedges.** *Reasoned.* They are not loaded much, but PLA creeps. A gib that has gone loose gives back about .15 mm at the sleeve; the tightest search sums then fall from 1.51 to about 1.4. Drive them again after some weeks.

**I. Printing.** *Slicer files of the design, read, not sliced again.* 16 of 48 plates warn.
- Matters: **the keys.** They stand upright, 116 mm high on 29 mm2, with a brim. A knock tears them off. The gibs too, 21 mm on 14 mm2; they are quick to repeat.
- Needs support: carriage, hub, right arm of the reset bar, end sheet (pivot of the rocker, 12 mm).
- Hardly matters: long bridges in sheets and under gears.
- **82 solid parts:** the slicer does not know. Each must be set to full by hand; hollow keys or shafts would break the sums. Plates mix solid and light parts, so it is a setting per part. The 5.5 kg and 420 hours are an estimate of the design.

## The checks

**`holds` can be fooled.** It is a good check and it caught faults, but it moves one part at a time, in fixed poses. *Run on six new copies, over a shorter grid than the design uses (1,620 instead of about 2,400 moments):*

| copy | seen by `holds`? |
| --- | --- |
| ledges of the keys cut off: nothing pushes them out | **no** |
| heads of the keys cut off: nothing pulls them in | **no** |
| bolt of the rocker left out | **no** |
| bearing beside the lift cam left out | **no** |
| heart rollers 2 mm smaller | **no** |
| one key of four left out | **no** |

Control: the drawing itself is clean and a missing wheel on the programme shaft is noticed. Why it misses them:
- **Keys and comb are moved as one piece.** So it never asks what moves a key. That is why finding B passed. This is the one to repair: move each key against the comb.
- It does not test parts that stand still, so a missing bolt or bearing is silent.
- It asks whether something holds a part, not whether it stands in the right place. A small roller still holds.

I did not run the rest of the design's suite on these copies; another mode may notice some.

**The loosened checks.**

| loosened | judgement |
| --- | --- |
| click against drag, limit dropped | right: the keys carry now |
| allowed overlaps of pressing parts | right for tongues, gibs and the rocker. Keep each number as a limit, not as an exemption |
| control "lock late" 12 degrees instead of 4 | acceptable as a control, but it shows that the check is blunt. It does not ask about finding A |
| control "feelers pushed less" 3.5 mm, 2.5 not seen | honest. It means that 2.5 mm of push are spare |
| limit of the footing .85 instead of .9 | small, but it should be written in the doc |
| one margin stays 1.03 | right: a touch there only rubs |

## The tail at errors x 2

At x 1 and x 1.5: 0 of 300 machines, with new throws. At x 2, 1,000 machines, given as so many of 200:

| | wrong | forbidden word | feeler not pushed over or back | peg of look-up drum misses | latch | full stop confused | read one row off |
| --- | --- | --- | --- | --- | --- | --- | --- |
| sums as designed | 6.2 | 2.0 | 1.6 | 1.2 | .8 | .4 | .2 |
| with my extra terms | 7.8 | 2.8 | 1.0 | .6 | 1.2 | 1.0 | 1.2 |

- **Forbidden word:** the sum of the search line. The largest single part is "carriage hangs askew in its hinge": without it 10 of 10 such machines write well (13 of 14 with my terms). Then the sag of the axle and "foot and rim".
- **Feeler not pushed:** the lifter and the shaft of the lift cam.
- **Cheap change: the first line of the search .3 mm lower.** Forbidden words fall from 2.0 to .6 (2.8 to .6), all faults from 6.2 to 5.0 (7.8 to 5.8). Do not go further: at .6 mm the machine begins to pass allowed words. The better cure is a longer hinge for the carriage; I did not compute how long.
- At x 2.5 a third of the machines fail for many reasons at once. No single change helps there.

## Is it the proposal?

**Yes, as a drawing to print test pieces from.** It should replace the older one in [proposal.md](proposal.md). Cure A and B first, both small, and C if the gears are touched anyway. It is not yet a drawing to print whole: 325 to 420 hours should wait for the test pieces.

**First prints,** in this order:

| | print | passes if |
| --- | --- | --- |
| 1 | the coupon, one gib and one wedge | .15 mm a side slides, .05 does not have to |
| 2 | sleeve, one disc, four keys (two spare), comb | with a finger on the comb the keys come out fully and go back, 200 times, dry and greased; the disc then turns less than .3 mm at its bore |
| 3 | add the rocker and its barrel | drag on the sleeve 50 to 300 Nmm (a weight on a thread shows it); no key sticks |
| 4 | one heart lever with roller, and the lock | a disc turned by the roller stops in its notch at one turn a second, **with a flywheel of 4.5 g m2 on the sleeve.** Without the weight this test says nothing |
| 5 | two feelers, a ring, knife edge, blade | as the design says |

The design's list is right but has neither the lock nor the weight of the drums, and those are where finding A sits.

## What I ran, and what is open

```
node tools/review3.mjs pawl        # 1, D
node tools/review3.mjs speed       # A
node tools/review3.mjs keys        # B, E
node tools/review3.mjs fit         # C
node tools/review3.mjs read        # C, 9
node tools/review3.mjs weight      # F
node tools/review3.mjs light sag strength
node tools/review3.mjs fooled      # about 15 minutes
node tools/review3.mjs tail        # about 5 minutes
```

The key-entry throws, the shifts of the lock by 4 and 8 degrees and the x 1.5 throws with a lower line came from scratch files that are not kept here. I did not run the design's own suite; its numbers above are from the log I was given.

Open: anything printed; whether the hub's own gear also fits the gear between in three places (likely, not tested); the frame bending during a read; the lock and the heart pulling against each other as solids that bend; the shifted programme of cure A; assembly order of keys and comb, which I only read.
