# Backburn: the rules as built

This is the smallest playable version of the design in the "Backburn" section of the
game-ideas shortlist: three meadows, fixed wind, the fire rule, Step / Kindle / Crook / Wait,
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

1. You act: Step, Kindle, Crook or Wait.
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
  It enters on turn 3 in every meadow (HUD numbering); in meadow 1 a returning player gets
  it on turn 1 (see Teaching). The shepherd starts 5 tiles (meadow 1) or 5-6 tiles
  (meadows 2-3) from that edge.

## Your verbs (each takes one turn)

- **Step** to any of the 8 neighbouring tiles that is walkable, not burning and not a
  wolf. **(decided)** You may step onto an outlined tile; you will burn.
- **Kindle** a neighbouring grass tile that is not burning and has nobody on it.
- **Crook**: step into a neighbouring sheep (flock or stray) and you swap places.
- **Wait**: stay where you are for one turn. Always legal. Space (or `.` / numpad 5), the
  Wait button, or a tap on the shepherd. The fire, the flock and the wolves still move.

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

- **(decided)** The meadow ends only when you step onto the gate. There is no turn limit.
  The fire always burns out; after that nothing changes except the wolves, and the only
  way to score or reach the next meadow is the gate, so there is always a reason to leave.
  (The headless harness caps a meadow at 150 turns; only the random bot ever hits it.)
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
- **Meadow 1** (the lesson): the wind blows east or west (the long side, so there is room
  to light a pocket and walk back). The gate is on the upwind edge, where the front comes
  in. You start 5 tiles from that edge, in the downwind half, and your flock of 6 starts
  beside and upwind of you. There is no dirt track and no rock within 2 tiles of the
  upwind edge, and the stream only comes in from the downwind edge, so nothing breaks the
  front or shelters you from it. The tile directly downwind of you (the *hint tile*) is
  always short grass. 2 strays stand level with you, 3-4 tiles across the wind; fetching
  one is a small detour. No wolves.
- **Meadows 2-3** (safety against the flock): the gate is on a side edge 1-2 tiles from
  the upwind edge, with no track, and you start on the far side. Half the time the
  arriving flock is split, with half of it grazing as strays elsewhere; the stray group
  (2 or 3 new strays, plus any split-off sheep) sits either upwind, between you and the
  gate, or level with you across the wind, at least 4-5 tiles away. 1 wolf (meadow 2), 2
  wolves (meadow 3).
- Wolves (meadows 2-3) sleep in tall grass in the downwind half of the meadow, at least
  4 tiles from you, and wake on turn 4 plus 0-2 turns each, as the HUD counts.
- **Validation, meadow 1.** Kept only if (a) a shepherd who never kindles cannot survive
  (no walking, waiting or slipping through the front works), and (b) the hinted line
  works with the real flock: kindle the hint tile on turn 1, wait until it is ash, step
  onto it, lead the flock up to 3 tiles deeper while there is ash ahead, wait until the
  front has passed, then walk the safe route to the gate. That line must survive and bank
  at least 4 of the 6 sheep, must leave at least 2 spare turns between stepping into the
  ash and the front reaching the tiles around your start, and must also survive and bank 4
  with the early front a returning player gets. The prompt suggests exactly this hint tile
  and this line. Otherwise the generator rerolls.
- **Validation, meadows 2-3.** Kept if (a) a shepherd alone can reach the gate ahead of
  the fire with no kindling, or (b) a shepherd alone can survive using at most 3 kindles
  (a bounded search). Otherwise the generator rerolls.
  Layouts depend only on the seed and the meadow number, never on how you played.
- The seed is in the URL (`?seed=...`). Same seed and same moves give the same run.
  R starts a new random seed; T replays the current one.

## Teaching

- **The prompt.** Until you have done a backburn once (see the flag below), meadow 1
  shows one line above the board, tied to what is on it, and advances as you play:
  1. before you kindle (hint tile outlined): "Light the marked grass downwind of you: press
     F then ← (or Kindle, then tap it). Fire can't burn ash."
  2. while it burns: "Let it burn out and don't follow it yet: press Space (or Wait) to let
     a turn pass."
  3. once it is ash (tile still outlined): "Step onto the ash and keep your flock on it."
  4. once you are on ash: "Lead the flock two or three tiles deeper into the ash, then
     wait (Space) until the front has burned past."
  5. once the front has passed you (gate outlined): "The burned ground is your road: walk
     upwind to the gate."
  "The front has passed" means nothing at or upwind of your row will catch fire again.
- **The flag.** `localStorage['backburn.backburned']` is set the first time the front
  passes you while you stand on ash your own fire made. From then on, meadow 1 has no
  prompt and **its front enters 2 turns sooner** (turn 1 instead of turn 3), because a
  returning player needs less slack. This is recorded in the URL (`&front=early`) so a
  shared link replays exactly; a link without it plays the normal front.
- **The death card** names the cause in terms you can act on: the wind direction, which
  tile set you alight and how the rule carried it (downwind, diagonal, sideways, or the
  front), and whether it was a fire you lit. In meadow 1 its advice is the same lesson,
  in terms of what happened: you never kindled; your own fire caught you; or the front
  reached you on grass. The board behind it marks your tile and the source.

## Tunable parameters

All generator numbers live in `PARAMS` at the top of `src/sim.js`.
`node tools/playtest.mjs --set key=JSON` overrides one for a playtest run.
