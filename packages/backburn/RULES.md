# Backburn: the rules as built

This is the smallest playable version of the design in the "Backburn" section of the
game-ideas shortlist: three meadows, fixed wind, the fire rule, Step / Kindle / Crook,
sheep, strays and wolves, a one-turn fire preview, banked-sheep score, seed in the URL.
Everything here is implemented in `src/sim.js`, a pure deterministic module; `src/main.js`
only draws it and turns input into actions. Rules the design left open are marked
**(decided)**.

## Board

- 10 × 8 tiles: short grass, tall grass, rock, water (a stream), dirt (a track), the gate,
  and ash (grass that has burned).
- Rock and water block everyone. Grass, ash and dirt are walkable. **(decided)** Only the
  shepherd may stand on the gate; sheep and wolves never enter it.
- Each meadow has one wind, blowing north, south, east or west, and it never changes.

## A turn **(decided order)**

1. You act: Step, Kindle or Crook.
2. Strays within 2 tiles of you join the flock.
3. Flock sheep move.
4. Wolves act.
5. The fire spreads, and tiles that have finished burning become ash.
6. Anything standing on a tile that is now burning dies.
7. If you stepped onto the gate, the meadow ends (see Gate).

## Fire

- Each turn, every tile that was already burning before this turn sets alight the grass
  directly downwind of it and the two downwind diagonals. Every other turn it also sets
  alight the grass on either side, across the wind. **(decided)** "Every other turn" is
  turns 1, 3, 5... as the HUD counts them; the wind badge shows "+ sideways" on those turns.
- Fire never spreads upwind. Ash, dirt, rock, water and the gate never burn.
- Short grass burns for 1 turn, tall grass for 2, then becomes ash.
- **(decided)** A tile that catches this turn (including one you kindle) starts spreading
  next turn. Because of that, nothing you do can change what catches after your move, so
  the dashed orange outlines are exact: they are every tile that will be burning after
  this turn's spread.
- **(decided) The front.** On a set turn the whole upwind edge catches at once (its
  grass, not its rock or water). The HUD counts down to it and the upwind margin glows.
  It enters on turn 6 in meadow 1 and turn 3 in meadows 2 and 3 (HUD numbering), and the
  shepherd starts 3-4 tiles (meadow 1) or 5-6 tiles (meadows 2-3) from that edge.

## Your verbs (each takes one turn)

- **Step** to any of the 8 neighbouring tiles that is walkable, not burning and not a
  wolf. **(decided)** You may step onto an outlined tile; you will burn.
- **Kindle** a neighbouring grass tile that is not burning and has nobody on it.
- **Crook**: step into a neighbouring sheep (flock or stray) and you swap places.
- **(decided) Wait** exists only when none of the above is possible (hemmed in by fire,
  rock and wolves). Otherwise there is no pass; to hold a position you step between
  safe tiles or crook a sheep.

## Sheep

- **(decided) Following.** Flock sheep move nearest-first (by walking distance to you).
  A sheep already next to you stays put. Any other sheep takes one step that shortens
  its walking distance to you. Ties: the tile closest to you in a straight line, then
  north, north-east, east and so on clockwise.
- Sheep never step onto a burning tile or an outlined one, nor onto rock, water, the gate
  or another animal. They do not flee: if the fire reaches the tile they stand on, they die.
- **Strays** stand still until you end a move within 2 tiles of them (in any direction,
  diagonals counting as 1), then join the flock and start following that same turn.

## Wolves

- **(decided)** Wolves sleep in the tall grass until their wake turn (shown as "z" and a
  countdown on the wolf). Asleep or awake, fire kills them.
- **(decided)** An awake wolf, on its move: kills a sheep next to it (flock or stray) if
  there is one; otherwise bites you if you are next to it (−1 of your 3 HP); otherwise
  takes one step toward the nearest sheep by walking distance, or toward you if no sheep
  is left. Wolves see the whole meadow. They avoid fire exactly as sheep do.

## Gate, banking, meadows

- **(decided)** The meadow ends only when you step onto the gate. There is no turn limit:
  the fire always burns out, and after that the meadow is safe to walk.
- **(decided) Passing the gate.** When you step onto the gate, your flock goes through with
  you: every flock sheep touching you, or touching a sheep that is (a chain), is banked.
  Flock sheep not in that chain are left behind and lost. Unjoined strays are lost.
- Banked sheep count toward the score and become your flock in the next meadow.
- **Score** = sheep banked across the run (a sheep counts again in every meadow it gets
  through) + 5 per meadow cleared.
- The run ends when you burn, when you take your third bite, or when you leave meadow 3.
  HP carries over between meadows.

## Generation

- Grass: value noise thresholded to a share of tall grass (30% / 30% / 35% by meadow);
  scattered rocks (6%); a stream that enters from a side or the downwind edge and wanders
  3-6 tiles inward.
- **Meadow 1** (forgiving): the gate is on the downwind edge (30%) or on a side edge 1-3
  tiles from the upwind edge, with a 2-tile dirt track leading in; when it's on a side
  you start across the meadow from it. 2 strays near you; 1 wolf.
- **Meadows 2-3** (safety against the flock): the gate is on a side edge 1-2 tiles from
  the upwind edge, with no track, and you start on the far side. Half the time the
  arriving flock is split, with half of it grazing as strays elsewhere; the stray group
  (2 or 3 new strays, plus any split-off sheep) sits either upwind, between you and the
  gate, or level with you across the wind, at least 4-5 tiles away. 1 wolf (meadow 2), 2
  wolves (meadow 3).
- Wolves (every meadow) sleep in tall grass in the downwind half of the meadow, at least
  4 tiles from you, and wake on turn 5 (meadow 1) or turn 4 (meadows 2-3), plus 0-2 turns
  each, as the HUD counts.
- **Validation.** Every meadow is checked before you see it. It is kept if (a) a shepherd
  alone can reach the gate ahead of the fire with no kindling, or (b) a shepherd alone can
  survive using at most 3 kindles (a bounded search). Otherwise the generator rerolls.
  Layouts depend only on the seed and the meadow number, never on how you played.
- The seed is in the URL (`?seed=...`). Same seed and same moves give the same run.
  R starts a new random seed; T replays the current one.

## Teaching

- In meadow 1 of the first run in a browser, one hint is shown: "Fire can't burn ash.
  Light the grass just downwind of you...", with the suggested tile outlined. It goes away
  on your first kindle or at the end of the meadow, and is not shown again.
- The death card names the cause in terms you can act on: the wind direction, which tile
  set you alight and how the rule carried it (downwind, diagonal, sideways, or the front),
  and whether it was a fire you lit. The board behind it marks your tile and the source.

## Tunable parameters

All generator numbers live in `PARAMS` at the top of `src/sim.js`.
`node tools/playtest.mjs --set key=JSON` overrides one for a playtest run.
