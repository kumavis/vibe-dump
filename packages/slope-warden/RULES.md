# Slope Warden: the rules as built

A first playable of the "Slope Warden" section of the game-ideas shortlist. One mountain
per run, five storms, three verbs (Blast, Shovel, Pass) and a free, exact preview of every
move. Every rule is in `src/sim.js`, a pure deterministic module; `src/main.js` only draws
it and turns input into actions. Rules the design left open, or that I changed, are marked
**(decided)**.

## Board

- 15 columns × 18 rows. Rows 1–17 are the slope; the bottom row is the village: five
  houses (Bakery, Chapel, School, Mill, Inn, in a shuffled order) and fields between them.
- Materials: **snow** patches (hold 0–3 snow, shown as a digit), **rock** (▲), **houses**
  (show their snow as n/4), **fields**, and **ruins** (fallen houses).
- Columns are lettered A–O, rows numbered 1–17 from the summit down, so a patch is named
  like `M8`.

## The counting rule (shown on screen in two lines)

- A snow patch holding 4 spills 4: 2 straight down, 1 down-left, 1 down-right.
- Snow that goes off a side edge, into rock, onto a field or onto a ruin is gone.
- A house keeps every snow it is given and falls when it holds 4. It never spills.
- Spills happen in waves: every patch at 4 or more spills at once, then the patches that
  reached 4 because of them, and so on. A patch holding 8 spills twice, one wave apart.
  The rule is abelian, so the final board does not depend on the order inside a wave.
  Snow only moves down a row per spill, so every slide stops.
- The sim returns every slide as a list of spill steps `{wave, patch, sends}`; the
  animation, the preview, the bots and the loss report all read that same list.

## A turn

1. You act: Blast, Shovel or Pass.
2. If you blasted, that slide runs to the end.
3. This turn's forecast snow lands, one snow per amber dot (two dots on a patch = two
   snow), all at once, and its slide runs to the end.
4. If 3 houses are down, the run is lost. Otherwise the turn counter moves on; after the
   10th turn of a storm the next storm starts and blasts refill. After the 5th storm the
   run is won.

## Verbs

- **Blast** (costs 1 blast): the patch drops **all** its snow onto the patch straight
  below it. **(decided)** The design says "force one cell to topple now, even below four"
  without saying where fewer than four snow go; I made it "all of it, straight down"
  because it fits in one line and makes the spur trick exact: a blast above rock deletes
  that snow. Needs at least 1 snow on the patch. The slide it sets off (if the patch
  below reaches 4) is shown and animated like any other.
- **Shovel** (free, uses your turn): move 1 snow from a patch to the patch left or right
  of it. **(decided)** Two limits the design did not have: the target must hold 2 or
  less, so a shovel can never set off a slide (only blasts and snow do); and the crew
  only works in the 2 rows directly above the village (shaded). Without the reach limit
  the no-blast bot shovelled every threat sideways and won 70–85% of runs, so blasting
  did not matter. See "Bot numbers" below.
- **Pass**: do nothing. Always legal; its cost is the dashed amber slide drawn on the board.
- **Preview** (free, always): the dashed amber outlines are what this turn's snow sets
  off if you pass, with amber `+n` on each house it would hit and a red frame on a house
  it would knock down. Point at a patch (mouse hover, keyboard cursor or first tap on a
  touch screen) and the board also shows that move: its own slide filled cyan and
  numbered in spill order, the snow's slide after it outlined in cyan, cyan `+n` on the
  houses. The panel says the same in words. The preview runs the real sim on a copy.

## Storms, blasts, snowfall

- 5 storms × 10 turns = 50 turns. Snow per turn by storm: 3, 3, 4, 4, 5.
- 3 blasts at the start of each storm; up to 2 unspent carry over (so at most 5).
- Snowfall is a deck rolled from the seed when the mountain is made. It only ever lands
  on snow patches, weighted toward the summit (2.5× at the top, 1× at the foot). Repeats
  are allowed. Only the current turn's snowfall is shown. **(decided)**
- Score: houses standing × 100 + blasts left × 10.

## Mountains

- **(decided)** Two features from the design's four: a **gully** (rock walls two columns
  either side of one house's column, from mid-slope down to row 16) or a **split ridge**
  (a rock column from row 2 to row 15 dividing the slope in two).
- 6–9 rock spurs, each a 1–3 patch stroke straight down or diagonal. **(decided)** Strokes
  instead of the design's thresholded value noise; cheaper and reads the same at this size.
- Starting snow per patch is drawn from 0–3 with odds blended by row: summit
  5/20/40/35%, foot 30/35/25/10%. Houses start at 0–2.
- **The opening lesson, on every mountain.** **(decided)** A patch holding 3 sits on a
  rock spur, heading two columns of 3s that run down either side of a house holding 3.
  Turn 1's forecast drops 2 snow on that patch. If you pass, the slide runs down both
  columns and the house falls. No shovel stops it. Blasting that one patch sends its
  snow into the rock, and the house is safe. The generator checks all three of these
  facts on every mountain.
- **Every mountain is checked before play** (and rerolled, up to 40 times, if it fails):
  the lesson above holds; passing every turn loses the village; and a checker bot wins
  it. The checker is the skilled bot plus a peek at the next turn's real snowfall, so it
  proves the mountain can be won but is not a perfect solver. **Known bias:** mountains
  the checker can win are exactly the ones the skilled bot tends to win, so the skilled
  bot's win rate on checked mountains is inflated (see below).

## Teaching

- On your first run (until `localStorage['slope-warden.taught']` is set at turn 3) a
  prompt above the board walks the lesson one line at a time: point at the marked
  patch → blast it → what happened (saved, or "the Bakery fell, blasting M8 would have…")
  → shovel and the goal.
- **Loss card**: what set off the killing slide, traced back from the fallen house
  ("Turn 20 forecast snow on F6, which held 3. The 46-patch slide it set off took the
  Mill, the third house down."), and the cheapest move on the last two turns that would
  have kept the village, found by search over the real sim ("Shovel H16 left on turn 20
  would have kept the village standing."). If nothing on those two turns would have, it
  says the pressure built up earlier. The killing slide stays on the board numbered in
  spill order with its trigger circled; "Look at the slide" hides the card.

## Controls

| | Keyboard | Pointer |
| --- | --- | --- |
| Move the cursor / preview | Arrow keys | Hover (mouse); first tap (touch) |
| Blast | X (or B, Enter) | Blast tool, then click the patch (second tap on touch) |
| Shovel | Q left, E right | Shovel tool, then click the left or right half of the patch |
| Pass | Space (or P) | Pass button |
| Skip a slide animation | any key | click |
| New mountain / same mountain | N / R | buttons on the end card |

URL: `?seed=abc` fixes the mountain. `&snow=4` sets every storm to 4 snow a turn,
`&charges=2` sets blasts per storm (the design's smallest version asked for both).
Saved locally: `slope-warden.taught`, `slope-warden.ledger` (best score per seed, last 60).

## Not built (cut for the first playable)

- Snow nets, forests (the "forest bank"), drafts between storms, the 12 draft tools.
- Wind, blizzard storms beyond the rising snow count, the other two mountain features
  (forest belt, bare face), mountain variants (steeper slopes, wider ridges).
- The pressure overlay (shade each patch by the slide one more snow would cause). The
  preview and the pass threat cover the same need for now; this is the next thing to try
  if players miss slides that are two snowfalls away.
- **Rationed preview.** The design's fallback, from the experience judge: a limited
  number of exact blast previews ("surveys") per storm, with the pressure overlay free.
  The lead decided the preview stays free and unlimited here. It is worth testing only
  if players report that every turn is "hover until nothing is red", or if a better
  greedy-on-preview bot gets close to the look-ahead bot.
- Audio, the run code, the daily seed, the death replay as an animation (it is a numbered
  still), mountain ledger UI beyond the best score on the end card.

## Bot numbers (tools/playtest.mjs, 200 seeds, checked mountains)

| bot | wins (checked mountains) | wins (unchecked) | houses down | blasts | shovels |
| --- | --- | --- | --- | --- | --- |
| random | 2% | - | 3.1 | 8.9 | 16.7 |
| naive (never blasts) | 40% | 30% | 2.5 | 0 | 27.1 |
| greedy (best preview this turn, ties keep blasts) | 37% | 28% | 2.6 | 10.9 | 2.0 |
| greedy+ (ties go to dumping the most snow) | 14% | - | 2.9 | 12.3 | 5.3 |
| skilled (one-snowfall look-ahead) | 90% | 68% | 1.6 | 14.5 | 28.2 |

Look-ahead beats greedy-on-preview clearly: on the same 200 seeds skilled won and greedy
lost 110 times, the reverse 4 times. So the free exact preview has not made the game
trivial at these settings, as far as bots can tell.

## Known shortfalls

- The run is 50 turns. At 2 seconds a turn that is under 2 minutes, below the 3-minute
  target; in practice a turn here is a read, not a step, so I expect 4–8 seconds a turn.
- The no-blast bot still wins a third of checked mountains by shovelling at the foot.
- The checker bot biases which mountains get through (above). Roughly half of all
  candidates are rejected, so generation takes about 0.2 s on average and up to ~1.5 s.
- House names are cut to four letters on narrow screens.

## Tunable parameters

All in `PARAMS` at the top of `src/sim.js`: board size, storms, turns per storm, snow per
turn by storm, blasts per storm and carry, thresholds, houses and the loss count, shovel
reach, spur counts, starting-snow odds, snowfall summit bias, lesson on/off, generator
tries and checks, scoring. `node tools/playtest.mjs --set KEY=JSON` overrides any of them;
`--cfg KEY=JSON` tunes the skilled bot.
