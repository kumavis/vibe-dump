# The Undecided Keep: the rules as built

The smallest playable version of section 7 of the game-ideas shortlist. A keep that is not
decided until you step into it; a hostile Author decides each cell, but only inside
adjacency rules learned from a small sample drawing that is always on screen. Every rule
lives in `src/sim.js` (pure, deterministic, seeded); `src/main.js` only draws it and turns
input into actions. Rules the design left open, or that I changed, are marked **(decided)**.

## Tiles and rules

- Four tiles: **Wall**, **Hall**, **Room**, **Monster** (a Room cell with a monster in it).
  **(decided)** The design's Cloister had doors too; four tiles is the low end and was
  enough for the forcing moves.
- Each floor uses one **sample pattern**, a 6×6 drawing (the design said 8×8; **decided**
  smaller so it reads at a glance). Two tiles may sit side by side (north/south/east/west)
  only if they touch somewhere in the drawing. Rules are symmetric. The code learns them
  from the drawing and prints them as one line per tile.
- Three samples:
  - **Cloister**: Wall never touches Room or Monster; Hall never touches Monster; a Monster
    needs Room on all four sides. Rooms shield against walls, halls against monsters.
  - **Catacomb**: the mirror. Hall never touches Wall; a Monster needs Hall on all four sides.
  - **Ossuary**: Walls never touch Walls (they can only meet at corners); no Monster beside a
    Wall. Walking beside a wall is safe from walls and monsters.
- **Possibility sets.** Each undecided cell keeps the set of tiles it can still become. After
  every decision the sets are made arc-consistent: a tile is removed from a cell if no tile
  left in some neighbour allows it. The board draws every undecided cell's set as small
  tiles; harm the Author can currently pay for is drawn bright, harm it cannot is dim.

## The Author

When you step into an undecided cell, the Author decides it. A tile is **legal** if, after
deciding it and propagating, (1) no cell is left with an empty set, and (2) the exit can
still be reached from where you stand, counting undecided cells that could be floor as open
and decided Walls and Monsters as closed (the **veto**). Then, in this fixed order:

1. **Monster** if legal and the Author has 2 malice (it pays 2).
2. **Wall** if legal, the Author has 1 malice, and the wall makes your shortest way to the
   exit longer (it pays 1). A wall that would not lengthen your way is never bought.
3. **Room** if legal (free).
4. **Hall** if legal (free).
5. If only a Wall or only a Monster fits, it is placed for free.

The on-screen line says exactly this. **(decided)** The design's "otherwise by sample
frequency" became the fixed Room-before-Hall order, and the order is strict, so two tiles
never tie and no seeded tie-break is ever needed: a player who knows the rule can predict
every decision. The seed shapes the layout, not the Author. **(decided)** "Worst for you" is
exactly this priority; the Author does not look ahead.

**Contradictions.** The Author only chooses legal tiles, so a cell is never left with no
tile. In all three samples Hall or Room fits beside every tile except a Monster, and the
cells beside a Monster are forced to the floor it needs, so "fill every undecided cell with
floor" is always a valid finish, and the veto keeps that finish connected to the exit. As a
stated fallback, a cell with no legal tile would become Hall (a "tear"); 2,000 fuzz runs
never produced one.

## A turn **(decided order)**

1. You act: **Step** (north, east, south, west) or **Wait**.
   - Into a decided Hall or Room: you move.
   - Into an undecided cell: the Author decides it. Hall or Room: you move in. Wall: you stay
     put (the turn is spent). Monster: you stay put; it appeared this turn.
   - Into a Monster (**Strike**): it dies, its cell becomes Room, you lose 1 heart, you stay.
   - Into a decided Wall or off the board: not allowed.
   - **Wait**: the Author gains 1 malice.
2. If you are on the exit, the floor ends (nothing else happens this turn).
3. The lamp burns 1 turn.
4. Every Monster beside you (side by side) hits you for 1 heart, except one that appeared
   this turn. The cells a Monster can hit are outlined red, so every hit is visible a turn
   ahead. **(decided)** Monsters do not move (the design's "step toward you" is cut).
5. 0 hearts: you die (monster). Lamp 0: you die (lamp).

## Floors, lamp, malice, hearts

- 6 floors. Floor 1 is the hand-made practice keep (7×4). Floors 2-6 are generated 10×10:
  Cloister, Catacomb, Ossuary, Catacomb, Ossuary. **(decided)** The design's 15×15 and 5
  floors became 10×10 and 6 floors: the board stays readable on a phone and a run lasts
  about 100 turns.
- **Hearts**: 3 for the whole run.
- **Malice** per floor: 1, 4, 4, 5, 5, 6. It does not carry over.
- **Lamp** per floor **(decided, replaces the design's open clock)**: the length of the best
  line the winnability search found, plus 5 (practice floor: 9, its best line is 7). It does
  not carry over. The dotted gold line is your shortest way if every undecided cell were open.
- **Score**: per floor 10 + lamp left; on winning, + 5 per heart.

## The practice floor and its forcing move

```
y1  H H H E H H H      E exit, S you, ? undecided
y2  W W W ? W W H      D2
y3  S H H ? H H H      D3
y4  H R R ? R R H      D4
```

The Author has 1 malice and the lamp is 9. Walk east along the hall and step into D3: it
touches only Hall, so it can be a Wall, the wall lengthens your way, and the Author pays its
1 malice. The way round is 11 steps; you lose. Go down into the room and step into D4 first:
it touches Room, so it cannot be a Wall, and 1 malice is too little for a Monster, so it is
Room. Now D3 touches Room and cannot be a Wall; then D2 touches Room and Wall, and only Hall
fits both. Seven steps. A one-line prompt walks through it, a step at a time.

## Generator and the winnability check

- A seeded wave-function-collapse fill of the whole floor from the sample's rules and tile
  counts. Entry: a floor cell in the bottom row's first four columns; exit: one in the top
  row's last four. About 30% of the other cells are kept as already drawn (never a
  Monster); the rest start undecided.
- **Winnability**: a beam search (width 24, depth up to 60) over your moves against the real
  Author. The Author is deterministic, so a line of moves fixes everything it does. A floor is
  accepted only if the search finds a line to the exit that loses no heart, 12-40 turns long;
  otherwise the generator retries with the next sub-seed. Lamp is set from that line, so
  every floor has a proven way through with the lamp you are given. About 0.2-2 retries per
  floor, ~37 ms for all five floors.

## Controls

- Step: arrows or WASD, or tap/click a cell next to you.
- Wait: Space (or `.`), the Wait button, or tap yourself.
- Inspect: hover or tap any other cell, or Shift + arrows (Escape clears). The panel says
  what the cell could still be and what the rules rule out.
- R new seed, T same seed. The seed is in the URL (`?seed=`).
- The best score is saved in `localStorage` under `undecided-keep.best`.

## What was cut

Hood, Pin (ink), monster movement, tearing and re-collapse, the spliced final floor, the
Folio, the death replay timelapse (the death card names the costliest Author decision
instead), the shimmer animation, sound, doors, the 8×8 samples and the other seven samples.

## Death card

- Lamp: how far you were from the exit, the Author's wall that added the most steps, and
  which tiles can never sit beside a Wall on that floor.
- Hearts: which monster took the last heart, when the Author placed it and for how much,
  and which tiles can never sit beside a Monster on that floor.
- Practice floor: "press T and go through the room".

## Known shortfalls

- Random and naive bots never clear the practice floor (by design), so the naive figures
  that matter are the "from floor 2" ones.
- Catacomb floors are the hardest: the Author prefers Room, and in Catacomb Room does not
  shield against walls. Most skilled losses are on floor 5.
- The lamp is set from a strong search, so it is tight for a human who plans less deeply;
  the slack (5) is the knob.
- The status line and on-board flash show what the Author could have chosen; there is no
  replay of earlier decisions.
