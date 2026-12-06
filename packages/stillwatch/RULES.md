# Stillwatch: rules as built

A first playable of design 3 in `game-ideas/IDEAS.md`. Pale things (the Still) in a dark room
move only when your lantern is not on them. Choose where to look, mind the oil, reach the stair.
All rules are in `src/sim.js`; every tuning number is in its `PARAMS`.

## The board

- Five rooms of 10×10. Room 1 is a hand-made lesson; rooms 2–5 are generated from the seed.
- Tiles: floor, wall, stair (green steps), brazier (orange disc), oil flask (blue, `+10`).
- You stand on one tile and face one of 8 directions (the yellow wedge).
- Still: **Drifter (D)** and **Moth (M)**. A Still turned to stone is a grey block: a wall for
  the rest of the room.
- Nothing is hidden. Every Still is drawn lit or not. Every Still that will move this turn has
  an arrow to the tile it will step to (red if that tile is you). The small number by each Still
  is how many steps it needs to reach you.

## Light

- **Lantern**: a 90° cone (45° each side of your facing), reaching 5.5 tiles centre to centre,
  plus your own tile. Walls block it (line of sight from your tile's centre). Still, statues and
  braziers do not block it. The lantern is lit while you have oil.
- **Brazier**: once kindled, lights every tile within 2 steps (a 5×5 square), walls blocking.
  It stays lit for the rest of the room.

## A turn

1. You take one action:
   - **Step** to one of the 8 neighbours. Your facing does not change. No cutting a corner
     between two solid tiles; you cannot step onto a Still, wall, statue or brazier.
     Stepping onto a flask takes it (+10 oil). Stepping onto the stair ends the room at once
     (nothing moves) and starts the next one, or wins the run after room 5.
   - **Look** (turn) to face any other of the 8 directions. Costs the turn.
   - **Wait**.
   - **Kindle** an unlit brazier next to you: costs 3 oil. Every Still standing in its glow at
     that moment turns to stone.
2. The light is worked out from where you now stand and face.
3. Every Still that may move takes one step:
   - a Drifter moves if its tile is **not** lit (by lantern or brazier);
   - a Moth moves only if its tile is lit by your **lantern**, toward you; if it is lit only by
     a brazier it moves toward that brazier and stops beside it.
   - Each takes a step that shortens its shortest walking path to its target (8 directions,
     no corner cutting, statues and braziers are walls). Ties go to the step that ends
     closest in a straight line, then to the first direction clockwise from north.
   - Nearest ones move first; one cannot step onto another.
4. A Still that steps onto you ends the run.
5. If the lantern was lit, it burns 1 oil. At 0 oil the lantern is out: nothing but braziers
   holds a Drifter, and Moths stay still.

Oil carries from room to room. You start with 40.

## Generated rooms (2–5)

Built from 9 hand-made wall templates, mirrored and rotated, plus 2–3 random rubble tiles.
Start on one edge, stair on the opposite edge.

| room | theme | Drifters | Moths | braziers | flasks |
| ---- | ----- | -------- | ----- | -------- | ------ |
| 2 | Drifters | 3 | 0 | 2 | 1 |
| 3 | Moths | 1 | 2 | 2 | 1 |
| 4 | Drifters | 4 | 0 | 2 | 2 |
| 5 | Moths | 2 | 3 | 2 | 2 |

Every room must pass these checks or it is rerolled:

- the stair is reachable;
- **Still start on both sides** of the straight line from start to stair (at least one at
  least 1 tile off it on each side), and no single facing from the start lights them all;
- **no Still starts within 5 walking steps** of you;
- some flask or brazier-side tile is one you reach strictly before any Still could;
- **a beam search proves the room winnable** from 14 oil (`solveRoom`, width 24, depth 48).

If 80 attempts fail, one Still is dropped and generation continues.

## Room 1, the lesson

One Drifter in an alcove above a 3-wide corridor, one brazier beside the alcove. Walk straight
to the stair facing east and the Drifter comes out beside you, falls in at your shoulder and
touches you from the north-west on turn 5. Looking north once and walking on keeps it held.
`tools/playtest.mjs --only lesson` checks that walking facing forward dies, that no line
through the room exists without ever looking (exhaustive search), and that a line with one look
does exist. A one-line prompt above the board follows what you should do now.

## Death card

Names the Still, the side it came from, how many turns it moved in the dark, and which way you
faced ("Drifter, from the north-west, unlit for 5 turns while you faced east."). Then it searches
the last three turns for a single different action after which you would have lived as long again,
and says it ("Looking south-east instead would have kept you alive.").

## Controls

- Step: arrows, WASD, Q E Z C (diagonals), numpad; or click a tile next to you; or the Step pad.
- Look: Shift + any step key; or click any tile further away, or right-click / Shift-click a
  neighbour; or the Look pad.
- Wait: Space, `.`, numpad 5, click yourself, or Wait in the Step pad.
- Kindle: F, click a brazier next to you, or Kindle in the Look pad.
- R new seed, T same seed again. The seed is in the URL (`?seed=`).
- Hovering a tile or a pad button previews that action: the light, the arrows and the status
  line show what everything would do.

Saves only `stillwatch.best` (most rooms crossed) in `localStorage`. Test hook:
`window.stillwatch.state()`, `window.stillwatch.seed`, `window.stillwatch.actions()`.

## Decided here (the design was silent or left it open)

- Looking costs a whole turn, as the design says; "cheap" is in the input: one key chord
  (Shift + direction) or one click anywhere far away.
- Room size 10×10 for every room (the design suggests 8×8 or 9×7); square so templates rotate.
- Cone 90°, reach 5.5; brazier radius 2 as a square; start oil 40, flask 10, kindle 3.
- Light passes over Still, statues and braziers; only walls block it.
- Stepping onto the stair ends the room before anything moves.
- A Moth lit only by a brazier walks to the brazier and stops; a Moth lit by both follows you.
- Kindling stones Moths as well as Drifters.
- Oil carries between rooms; running dry is not instant death, but nothing holds the Drifters.
- No wait limit; waiting costs a turn of oil like anything else (shown in the HUD).
- Winnability check assumes you arrive with 14 oil. Arriving with less can leave a room
  unwinnable: that is the oil clock, not a generator bug.
- The design's "face the nearest" solver is `tools/playtest.mjs` (the `nearest` bot), not a
  dev page.

## Cut from the design

Flares, Shutter/Open, Pairs and the other Still types, lantern parts between floors, the Lantern
Journal, run codes beyond the seed, the final hall, sound, smears beyond a short fade, the
cellular-automaton rubble pass (replaced by a few random rubble tiles), the 15 templates (9 here).

## Known shortfalls

- `naive` (walk forward, face the way you walk) wins 0% of full runs by construction: the lesson
  room exists to kill it. Over the generated rooms alone it wins 0–4% per room.
- `nearest` (always face the nearest Still) wins 5–16% of single rooms, under the design's
  30–80% band. The design reads that band as "rooms too harsh", but `skilled` clears 88–98%
  of the same rooms, so the low rate says facing the nearest is a poor rule here, not that the
  rooms are unfair.
- `skilled` loses almost only by running out of oil (or stalling until it does); it is rarely
  touched. Humans will be touched far more.
- Bot run length is about 80 turns (2.7 minutes at 2 s a turn), just under the 3-minute target.
- Moth floors with an empty lantern are easy: unlit Moths never move.
