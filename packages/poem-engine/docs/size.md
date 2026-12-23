# Where the size comes from

**Computed and simulated. Nothing here is printed, and only the crossing was tried in solid shapes.** The error model is the one of [margins.md](margins.md), still mostly judgement.

**Correction: the drum sizes on this page were a guess, and far too low.** The whole drum machine has since been drawn ([drum.md](drum.md)). For 14 words it is 364 x 422 x 402 mm with 264 parts, crank, picker and memory included; for 28 words about 433 x 471 x 462 mm. So the drums are not "four to six times smaller" than the grid. They are a whole machine in about the footprint of the bare grid, and much taller. The drum figures below are left as they were written.

| | as drawn, margin 2 | grid, slimmed, margin 1.5 | two drums, margin 1.5 |
| --- | --- | --- | --- |
| 14 words, 10 hidden | 379 x 481 mm | **295 x 303 mm** | about 160 x 150, 90 tall |
| 28 words, 20 hidden | 757 x 872 mm | **563 x 533 mm** | about 250 x 190, 105 tall |

- **Most of the machine is not logic.** The grid is 31 % of the footprint at 14 words and 42 % at 28 with 20 hidden bars. Springs, spines, guides and card space are the rest.
- **The slimmed grid is what I would defend** as the smallest version of the machine we have: about half the area.
- **The drums are the way to a small machine**, four to six times smaller again. They are a sketch with a budget, not a design.

Sizes exclude crank and picker for the grid. For the drums they include a guess for wheels and context cards.

    node tools/size.mjs where | steps | terms | stat | sim | paper

## The odd line in the sizes table

`check-margins.mjs sizes` gave a larger module at margin 1 than at margin 2. The sum was right, the drawing behind it was silly. Each spring lies behind its own bar, so its legs are shorter than the pitch. The number of legs grows with 1 / length². At margin 1 the pitch of C fell to 8.4 mm, a leg to 2.6 mm, and one spring needed 834 legs and 1.3 m. So below a pitch of about 14 mm, as drawn, a tighter cell makes a bigger machine.

The table now prints the spring and also the size with neighbouring springs on two floors, where each leg spans two pitches. With that a smaller margin gives a smaller machine, as it should.

A second fault turned up on the way: `cellFor` did not check the thickness of a pocket's own wall, which could shrink to 0.3 mm in small cells. The simulation caught it. It is now at least 1.6 mm, which also makes the margin 1 line less extreme (371 legs). The cell of margins.md does not change.

## Term by term

Share of each error in the six stacks of a crossing (14 words, 10 hidden, 10.0 mm in all):

| error | share | can design remove it? |
| --- | --- | --- |
| play | 28 % | partly, see below. Not worth it yet |
| edges of teeth and pockets | 13 % | no |
| shrinkage | 11 % | half |
| card sets A | 7 % | by half |
| walls of guides | 7 % | no |
| bars not straight | 7 % | no |
| everything thin | 6 % | by measuring the coupon |
| seam | 5 % | yes at 10 hidden bars, no at 20 |
| A leans | 4 % | by two thirds |
| stops, crumbs, late bars, rest | 12 % | no |

**Play.** A bar held against one wall has no play in the stack, but it does not become free: its own fat side, the fat wall and a crumb now count. 0.40 becomes 0.20.

- *A ledge with a 45° slope on one side and an upright wall on the other*: the best to print. But the only force is the weight of the bar, about 0.14 N for B, and a crooked spring may push as hard.
- *Tilted board*: the same force, weaker.
- *Sprung shoe*: stays bent for good, so it creeps, and adds friction where springs have only a factor 2.
- *The load itself*: B pushes A, and C pushes B, always to the same side. This one is free, but comes after the tooth has already passed or met its wall.
- *The flank of the tooth*: no. A bevel takes from the block what it gives to the opening.

It would save another 10 to 20 % of area. In the simulation it also loses more than the budget says: at margin 1 and twice the errors, 84 of 200 machines go wrong instead of 1. Play is drawn, so it does not grow when a print is worse than expected; taking it out removes hidden reserve. **I leave it out.**

**Shrinkage.** Not counted twice: 0.07 % is already the *difference* between two prints; PLA as a whole shrinks several times that. That share is judgement. Two rules keep it small: print bars and board in the same direction, and put the stops in the middle of the grid, so that only half the length counts. 0.22 becomes 0.08 for A and C at 10 hidden bars; at 20 it is 0.15.

**Bars of A on hard stops.** Yes. The card then pushes each bar against a stop of the board instead of centring it. 0.35 becomes 0.20. It needs a little spring in the card or in the bar, bent only while a card lies there. Not drawn.

**A leans.** Lids over the short guides hold the bar down there to 0.25 mm. The large gap is only needed along the bar, where it bows. Two more loose parts.

**What each step gives** (each keeps the ones above):

| step | 14 / 10, margin 2 | 28 / 20, margin 2 | 28 / 20, margin 1.5 |
| --- | --- | --- | --- |
| as drawn | 379 x 481 | 757 x 872 | 652 x 874 |
| springs on two floors | 339 x 407 | 659 x 817 | 568 x 673 |
| teeth and walls trimmed, none under 1.2 mm | 348 x 379 | 691 x 721 | 570 x 620 |
| A on hard stops | 349 x 364 | 694 x 690 | 575 x 594 |
| stops in the middle | 340 x 357 | 667 x 649 | 567 x 569 |
| tiles cut beside the grid where it fits | 338 x 340 | 671 x 619 | 579 x 540 |
| lids on the guides | 324 x 336 | 640 x 619 | **563 x 533** |
| (bars along one wall) | (307 x 315) | (596 x 580) | (539 x 504) |

At 14 words the margin hardly matters once the drives are packed well: 324 x 336 at margin 2, 295 x 303 at 1.5.

## Which margin?

If errors are independent, they add as the root of their squares. In that count the same drawing has a larger margin:

| on the plain sum | on the root of squares, slimmed cell |
| --- | --- |
| 1 | 2.3 to 2.9 |
| 1.25 | 2.9 to 3.6 |
| 1.5 | 3.5 to 4.3 |
| 2 | 4.7 to 5.7 |

Wrong machines of 200 (28 words, 10 hidden, geometry only), slimmed cell:

| margin | errors × 1 | × 1.5 | × 2 | × 2.5 | × 3 |
| --- | --- | --- | --- | --- | --- |
| 1 | 0 | 0 | 1 | 89 | 175 |
| 1.25 | 0 | 0 | 0 | 19 | 61 |
| 1.5 | 0 | 0 | 0 | 19 | 41 |
| 2 | 0 | 0 | 0 | 19 | 41 |

At 1.5 and 2 all failures are bars stuck in their guides, which pitch does not cure. **I stand behind 1.5 on the plain sum.** From 1.5 to 2 the simulation shows no gain. Below 1.5 wrong words appear among the failures. I would not go lower on the strength of the statistics: the risk is not chance, it is that the assumed errors are wrong for every bar at once, and force and friction are not in the simulation. Play in the guides, springs and their life keep a factor of 2, because they hardly cost size.

## The smallest grid I would defend

| | 14 / 10 | 28 / 20 (two modules) |
| --- | --- | --- |
| pitch A / B / C | 8.8 / 17.0 / 13.2 | 8.8 / 19.0 / 13.2 |
| footprint | 295 x 303 mm | 563 x 533 mm |
| against the drawn cell | 49 % | 45 % |
| hardest pull per word comb | 23 N | 23 N |

**Tried in shapes** (`check-cell2.mjs MODEL 2 auto 0 trial`): the crossing at these pitches, with springs on one floor. The first try failed: walls between words landed on the necks of A. A shift of A by 2.2 mm cures it and is in the sizes. After that every bar blocks and passes as it should, in the small machine (48 bars) and in the one with 28 words and 10 hidden bars (288 bars in 6 situations). The check still reports faults in packing: one board tile a fraction over the 254 mm limit, and drive C in loose pieces. Neither is adapted. Springs on two floors, stops in the middle, lids and sprung cards are **not drawn**.

**Further, at the price of height.** Not worked out:

- drive of C folded back over the grid: 28 / 20 becomes about 563 x 467 mm. It hides the words
- the two modules as two storeys: 282 x 533 mm, about 65 mm tall. The lower words can be read only at the front

**Tried on paper and dropped:** a fixed stick per word and place in the context, with the first layer already worked out, in place of comb A. It removes 21 moving bars per module but only 4 % of the area, and needs three sticks for every word.

## One row at a time: two drums

The weights are fixed pegs on two drums. One row of feelers, one per hidden bar, lies across them. The crank turns the first drum through 21 rows, one per input. Each row trips the feelers that this input blocks, and a tripped feeler stays. Then the second drum brings one row per word. If no peg meets a feeler, the word is allowed.

| 28 words, 20 hidden | grid, slimmed | drums | attention crank |
| --- | --- | --- | --- |
| footprint | 563 x 533 | 250 x 190 (up to 340 x 190) | board 303 x 242, for 14 texts |
| includes crank and picker | no | crank: a guess | yes, needs no picker |
| moving parts | 110 bars, 68 springs | about 26 | 33 bars and pegs, drum, 3 wheels |
| places that decide | 1400 crossings, all at once | 980 meetings of a feeler and a row, one after another, through **20 feelers** and one gate | its own small network |
| crank steps per word | 1 | 51 | 1 turn per line |
| fails first | bars stuck in guides | feelers losing their bit | reading a peg (its own document) |

For 14 words and 10 hidden bars: 160 x 150 against 295 x 303, about 16 moving parts against 45, 350 meetings against 350 crossings, 37 steps. The attention crank does other work than this network, so its column is for scale only; its numbers are from its document, `docs/crank-attention.md` on another branch.

**Why it is smaller.** The pitch of a grid must hold a stroke and two bars that cross. On a drum it holds one feeler with two places, 8.4 to 8.6 mm. And there are no combs of springs.

**Same budget:** sideways the worst sum is about 1.05 mm, so the lanes are drawn at 1.5 times that. A blocking peg has a margin of 2.2. At margin 2 the larger one is 268 x 204 mm.

**What it gains besides size**

- 20 feelers to fit by hand instead of 1400 crossings that must all be right as printed
- a picker for free: start at a random row and take the first word that is allowed. This is not an even choice: a word behind a long forbidden stretch comes up more often. Its effect on the poems was measured later, see [pick.md](pick.md): with a searched order of rows it writes poems as good as an even choice
- another voice is another drum

**What it costs, and what may break**

- **The bits.** Every feeler must hold its bit through 28 more rows while pegs knock at its neighbours. This is the first thing to test.
- **One gate for all.** One part shifts the row for input 0 or 1. If it is wrong, 20 weights are wrong together.
- **Wear.** 49 rows per word. For 5000 words a bent part may be strained 0.24 % at most, against 0.47 % in the grid. Feelers should fall by weight or be driven, not bend.
- **Not everything fits yet.** A feeler's place along the axle is both its bit and the choice between 0 and 1. If that needs a third place, the pitch grows by half and the machine to about 340 x 190 mm. That is the range in the table.
- Drum index, reset, coupling of the drums and the serial reading of context cards are not designed.
- You no longer see the whole network at once. The grid shows a thought in one glance; the drum plays it like a music box.

It is not clearly worse. On size, number of parts and places to fit it is clearly better, on steps and wear clearly worse.

## What I would do

Build neither yet. Print the coupon. Then draw one feeler with its latch, one gate and a drum of three rows. If a feeler keeps its bit for some thousand rows, the full machine should be drums. If not, the slimmed grid is the fallback, and 14 words fit on a corner of a table.
