# Counterweight: the rules as built

First playable of the "Counterweight" section of the game-ideas shortlist: a 7×7 stone plate
on a pivot, the half-count balance rule, imps and Brutes, Step / Shove / Brace / Wait, a
ghost preview of every move, waves of monsters, three plates, a one-of-three relic draft
between plates, seed in the URL. Every rule is in `src/sim.js` (pure, deterministic,
seeded); `src/main.js` only draws it and turns input into actions. Rules the design left
open, or that I changed, are marked **(decided)**. Every tuning number is in `PARAMS`.

## The plate

- 7 × 7 tiles. The middle row and the middle column belong to neither half.
- Plate 1 is hand-placed: no holes, no posts, imps only. Plates 2 and 3 are generated:
  up to 6 holes (mostly mirror-symmetric), 0-2 fixed posts, imps and Brutes.
- Posts never move and block slides and movement.

## Weights **(decided: the player weighs 3, not 2)**

You 3, imp 1, Brute 3. The design's "you 2, tips at 4" made the last imp on a plate
impossible to kill: you plus one imp is 3, under the threshold, so the plate could never
tip with only the two of you on it. With you at 3, you plus one imp tips the plate, and you
alone never do.

## Balance and the slide (half count, the default)

- After you and the monsters have acted, the plate settles. On each axis the imbalance is
  the total weight in the east half minus the west half (and south minus north).
- An imbalance of 4 or more slides everything loose 1 tile toward the heavy side; 8 or more
  slides it 2. Both axes at once slide diagonally. **(decided)** The imbalance is measured
  once, before anything slides; a 2-tile slide does not re-measure between its tiles.
- Loose means everything except posts and a braced piece. Braced pieces still count weight.
- Slides resolve from the downhill edge first, so a piece that is blocked (by a post or a
  piece that did not move) also blocks the pieces behind it.
- A piece that slides off the plate or into a hole is gone. That is the only way monsters
  die, and the main way you do.
- Variant: `?rule=torque` uses weight × distance from the pivot (−3..+3) instead of the
  half count. **(decided)** Its thresholds are 8 and 16, not the design's 6 and 12, because
  you weigh 3 (at 6 the hand-placed plate 1 tips on turn 0).

## A turn **(decided order)**

1. You act: Step, Shove, Brace, Wait (or Vault, with the relic).
2. Monsters act, oldest first. An imp next to you pushes you; a Brute next to you bites;
   anything else walks one tile toward you.
3. The plate settles (above).
4. Monsters due this turn climb onto the rim (waves, below).
5. If the plate is empty and no waves are left, it is cleared.

## Your verbs (each takes one turn)

- **Step** to any of the 8 neighbouring tiles that is on the plate, not a post, not occupied.
  Walking off the edge or into a hole is not a legal move; only a slide drops you.
- **Shove**: walk into an imp and it moves one tile in that direction. **(decided)** A shove
  needs a free plate tile behind the imp: it never pushes anything off the plate or into a
  hole, so the tilt stays the only way to kill. Brutes cannot be shoved.
- **Brace**: you do not slide this turn. **(decided)** Not two turns running ("Brace
  resting" in the HUD). Without this, bracing in a corner every turn was an unbeatable stall.
- **Wait**: stay put. Always legal. Its cost is visible: the preview shows the imps closing
  in and the slide that follows, and the meters show the new balance.

## Monsters **(decided: what they do next to you)**

- **Imp** (weight 1). Walks at you: to the free neighbouring tile closest to you
  (Chebyshev distance), preferring the straightest line to you, then clockwise from north.
  When it starts its move next to you it pushes you one tile straight away from it, if that
  tile is free (never off the plate). The design gave imps a bite; with bites, being next to
  three imps killed you in one turn and HP became the whole game. Pushing is the crowding
  the design describes: imps shove you outward, their weight follows you, and the plate tips
  you off.
- **Brute** (weight 3). Cannot be shoved, only slid. Acts every other turn (plate turns
  1, 3, 5...; drawn as "acts" / "rests" above it). When it acts next to you it bites for 1 HP;
  otherwise it walks like an imp.
- You have 3 HP. Only Brutes take it. Clearing a plate gives back 1 HP (max 3).

## Waves **(decided; the design has monsters "climb onto the far rim" but no schedule)**

Each plate starts with a few monsters and more climb on at fixed turns. During the turn
before they land, their rim tiles are drawn dashed with "+i" / "+B", and the preview of any
move shows them arriving (ghosts). They land after the slide, so they never slide on arrival;
if its tile is taken, it goes to the nearest free tile that is not next to you. If the plate is
emptied early, the next wave is brought forward (it shows next turn and lands at its end).

- Plate 1: 3 imps, then 2, 3 and 4 imps on turns 8, 15 and 23.
- Plate 2: 3 imps, then waves every 8 turns: imp + Brute, 3 imps, 2 imps + Brute, 3 imps, 4 imps.
- Plate 3: 3 imps + Brute, then every 8 turns: 3 imps, 2 imps + Brute, 4 imps, 3 imps + Brute, 4 imps.
- Each generated wave climbs onto one side of the rim, spread along it.

## Plate 1 (hand-placed, the teaching plate)

You start in the centre; three imps stand on the east side (north-east corner, east rim,
south-east). Walking at them and shoving them, without watching the meters, gets you pushed
around and tipped off within about 7 turns (the `naive` bot, every time, and the smoke test
checks it in the browser). Stepping away west and letting them come to you, then tipping
the plate while they are between you and the edge, clears it. Until you have cleared plate 1
once (stored as `counterweight.taught`), a one-line prompt above the board says what to do
now: how the tilt works, that imps push and the outermost piece falls first, when to Brace,
and that a wave is climbing on.

## Generation and the winnable check

Plates 2 and 3 are built from `PARAMS.gen`. A candidate is rejected if it already tips on
turn 0, and accepted only if the look-ahead planner (`plan`, depth 2, the same one the
`skilled` bot uses) clears the whole plate, waves included, within 60 turns **starting from
3 HP and no relics**. **(decided)** The check does not use your actual HP or relics, so the
plate a run sees depends only on the seed and the plate number; it is therefore "winnable
from full health", not "winnable from where you are". After 30 failed candidates the opening
loses one imp; after 60 the first candidate that does not tip on turn 0 is used unchecked
(this has not happened in 400 sampled plates).

## Relics (one drafted after plates 1 and 2)

- **Lever**: while you Brace, your weight counts double (6), so a Brace can tip the plate
  by itself.
- **Grapnel**: when you Brace, everything standing next to you holds still too.
- **Vault**: a new move, jump 2 tiles in a straight line over anything onto a free tile;
  2 per plate (V then a direction, or click a tile 2 away).

**(decided)** The design's Lead Boots (+2 weight) became Lever. With you at weight 3, any
extra weight means you tip the plate by yourself whenever you leave the middle line, and the
skilled bot's win rate fell from about 88% to 27% when it took the Boots first. Lever keeps
"your weight, doubled" but only on the turn you choose.

## End of a run

- Win: clear all three plates. The card gives monsters dropped, turns and HP.
- Death: slide off / into a hole, or lose all 3 HP to bites. The death card says what
  tipped you, with the half totals from the actual turn ("west half 6 against east half 0"),
  names one move from the previous position that would have kept you alive (found by trying
  every legal move), and lists the last three turns with their balance numbers.
- Score: 10 per monster dropped, 50 per plate reached beyond the first, and 100 + 20 per HP
  left for a win. Best score is kept in `localStorage` (`counterweight.best`).

## The screen

- Oblique view of the plate. The plate visibly leans toward its heavier side.
- Two meters as numbers at the plate's edges: east-west at the side, north-south above or
  below, written like `E +3/4` (east half 3 heavier, 4 tips it). While you aim a move they
  show the balance the plate will settle on after it, with the current one underneath.
- **The preview:** aim any move and every piece that will move draws its path (your act, the
  monsters' moves and pushes, the slide) and a ghost where it ends. A piece that will fall
  ends in a red ✕ past the edge. An arrow from the pivot shows the tilt ("tips 1"). The line
  under the board says it in words ("Step south: the plate tips east 1, 1 slides off, imps
  push you once").
- Every move that would kill you is outlined in red before you aim it; Wait and Brace turn
  red when they would, and your piece gets a red ring when waiting kills you.

## Controls

- Aim: arrow keys, WASD, Q E Z C (diagonals), numpad 1-9; `.` or 5 aims Wait; B aims Brace;
  V switches the next direction to a Vault (with the relic). Press the same key again, or
  Enter / Space, to do it. Esc clears the aim.
- Mouse: hover a tile to aim, click to do it. Click yourself to Wait. Buttons: Do it, Wait,
  Brace, Vault, New run.
- Touch: tap to aim, tap the same tile again (or Do it) to do it.
- Draft: 1 / 2 / 3 or click a relic.
- R new run, T same seed. Seed in the URL (`?seed=`), plus `?rule=torque` for the variant.

## Cut from the design

Stones and Lift / Drop; Clingers, Haulers; the Scale board; plates 4 and 5; plate traits
(ice, off-centre pivot); the relic pool growing between runs (meta-progression); Plumb and
the other relics; the death replay as an animated strip (it is a three-line text strip);
the seed code at the end; sound; three.js (canvas 2D, per the lead).

## Known shortfalls

- Plate 1 is the same every run, so the deterministic `naive` bot loses on it every time
  (0%), and also loses every generated plate when started on plate 2. Its win rate is not
  "a clear minority", it is zero: under these rules walking at monsters without reading the
  balance is always fatal within a few turns.
- A player pressing random keys on plate 1 survives 3 turns about 70% of the time and 4
  turns about 32%, worse than the design's "survives its first turns". The red outlines and
  the preview are meant to cover this for a human; untested with one.
- On plate 1, two of the three "away" first steps (north-west, south-west) still lose
  against the planner, and one "toward" step (east) wins. The lesson is "keep them between
  you and the edge", which a first step alone does not settle.
- The skilled bot clears plates 2-3 from full health 97% of the time; its run losses come
  from the relics and carried HP, and are almost all slides (edge or hole), rarely bites.
- The winnable check is from 3 HP with no relics (see above).
- Monsters, pushes and slides can chain into positions that need the preview to read; whether
  that is a pleasure or homework is the open question.
