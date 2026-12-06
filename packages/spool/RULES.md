# Spool: the rules as built

A first playable of the "Spool" section of the game-ideas shortlist: every random number
the run will use is printed on a ribbon, and the skill is arranging who eats the bad ones.
Every rule is in `src/sim.js`, a pure deterministic module; `src/main.js` only draws it and
turns input into actions. Rules the design left open, or that I changed, are marked
**(decided)**. All tuning numbers live in `PARAMS` in `src/sim.js`.

## The spool

- The spool is a list of numbers 1 to 6. It starts 80 long.
- **(decided)** The first 17 numbers of every spool are authored (floor 1's lesson, below).
  Every number after that is a hash of the seed and its position, so number *n* is always
  the same for a seed, whatever you do. Raw d6, no smoothing, no pity.
- The ribbon at the top shows the next **6** numbers (lead's decision; Peek is cut).
- Every draw takes the head number. Nothing else ever reads randomness.
- **(decided)** Killing a monster winds numbers back onto the end of the spool: goblin 2,
  moth 1, mirror-beast 3. Without this, fighting had no payoff over walking past, and the
  spool would only ever shrink, so a clean fight is now worth spool and a sloppy one costs it.
- The run ends the moment a draw is needed and the spool is empty, or at the end of a turn
  that leaves it empty. The clock counts draws, not turns: walking where nothing awake acts
  is free.

## You

- 9 HP, Guard 5: a monster's attack hits you when its number is **5 or more**.
- **(decided)** Taking the stairs heals 2 HP. Leaving floor 1 restores you to full (it is
  practice; its cost is the numbers you spent).
- 2 Splice charges for the whole run.

## Monsters

| | HP | Guard (you hit on) | Damage | Trick |
|---|---|---|---|---|
| goblin `g` | 2 | 4+ | 1 | none: the plain case |
| moth `m` | 1 | 3+ | 1 | eats a number every turn it is awake, whether or not it is next to you |
| mirror-beast `M` | 2 | 4+ | 1 | attacks with 7 minus the number it draws, so 1s and 2s are its hits |

- A sleeping monster wakes when its walking distance to you is 5 or less. **(decided)** It
  does not act on the turn it wakes, so a monster that will act is always already awake on
  screen.
- An awake monster that is not next to you takes one step along the shortest path toward you.
  Then, if it is next to you (8 directions), it attacks: it draws one number. So a monster two
  tiles away after your move closes in and swings in the same turn. **(decided)** This is the
  pitch's "the goblin closes in and swings"; without it every monster could be outwalked
  forever.
- A moth always draws: an attack if it ends next to you, otherwise the number is just eaten.
- Monsters hit you when their number (the mirror's 7 − n) is at least your Guard; damage is fixed.

## A turn **(decided order)**

1. You act: step, bump, wait, or take the stairs. A splice is free and is not a turn.
2. Sleeping monsters near you wake.
3. Awake monsters act one at a time, **nearest first** (straight-line distance after your
   move), ties by the order they were placed. Each moves, then draws if the rules above say so.
4. If you are at 0 HP the run ends (floor 1: you are knocked down instead). If the spool is
   empty the run ends.

Draws happen strictly in that order, so you can predict who eats which number. The interface
does it for you: hovering or picking an action runs `step` on a copy of the state and tags
each of the six numbers with who eats it and what happens (`you hit`, `g1 hits −1`,
`m eats`, `M 6: miss`), with a line from the tag to that actor, ghosts for monster moves and
an X on a monster that would die. Numbers drawn past the six are counted as "+N past the
ribbon".

## Your actions

- **Step** into an empty tile: free, unless it brings a monster within reach.
- **Bump** a monster: you draw one number; it is a hit if the number is at least the
  monster's Guard; 1 damage.
- **Wait**: you burn the head number, then the monsters act. Costs one number (lead's decision).
- **Splice**: swap the next two numbers. Uses a charge, no number, no turn.
- **Stairs**: step onto `>` to go down. Monsters do not act on that turn. On floor 5 the
  stairs are the loom: reaching them wins.

## Floors

- Five floors on a 16 × 11 grid.
- **Floor 1 is authored**: one room, one goblin, the stairs sealed until the goblin is dead.
  The first 17 numbers are built so that walking up and bumping every turn hands the goblin
  every high number and you every low one, all the way to a knock-down. Waiting once before it
  reaches you, or stepping to another tile beside it when the next number is low, flips the
  order and the fight is won without a scratch. A one-line prompt above the board says what
  to do now, computed from the real preview ("Step closer and the goblin swings with the 5: a
  hit. Press Wait to burn the 5 yourself."). **(decided)** Dropping to 0 HP on floor 1 knocks
  you down instead of ending the run: HP and positions reset, the numbers you used stay used.
- Floors 2 to 5 are generated: 4 or 5 plain rectangular rooms joined left to right by
  L-shaped corridors, start in the first room, stairs on the farthest tile of the last room.
  Monsters go in other rooms, at least 6 steps from the start: floor 2 goblin + moth, floor 3
  2 goblins + mirror-beast, floors 4 and 5 2 goblins + moth + mirror-beast.
- **Winnability check (decided)**: a floor is generated when you take the stairs. The built-in
  check bot (`solverAction`, the same policy as the playtest's skilled bot) must clear it from
  where you will stand, on the real ribbon, at full HP. Up to 10 layouts are tried; if none
  passes (usually because the spool is nearly gone), the one where the bot got closest is used.
  Stairs are always reachable.

## The end

- The end card says what killed you (the monster, the number it drew, the mirror's
  arithmetic, the turn), and what would have saved you: the best action on that last turn that
  survives, run through the real rules, with the draws it would have made ("Stepping west
  instead would have lived through that turn: the mirror-beast draws 5, attacks with 2 and
  misses..."). For the spool running out it gives your missed swings and waits.
- Below it, the whole ribbon as drawn: every number with who ate it, hits marked, the fatal
  one outlined.
- Best floor per seed is kept in `localStorage` under `spool.best.<seed>`.

## Controls

- Arrows / WASD, Q E Z C for diagonals, numpad: step or bump. Space, `.` or numpad 5: wait.
  F: splice. R: new seed. T: same seed again. Enter: do the picked action. Esc: drop it.
- **Keyboard:** an action that uses no number happens at once. One that uses a number is
  picked first (the ribbon shows who eats what) and done on a second press of the same key or
  Enter.
- **Mouse:** hover a tile or button to preview, click to do it. Clicking a far tile takes
  one step along the shortest path toward it; clicking yourself waits.
- **Touch:** first tap previews, second tap on the same tile does it.
- Seed in the URL (`?seed=`). `window.spool` exposes `state()`, `seed`, `actions()`,
  `preview(action)` and `layout()` for tests.

## Cut from the design

- Floors 6+ and their monsters (the ogre, the gate guard, the thief who acts first).
- Charms other than Splice (Peek, Reverse, Copy) and charm pickups.
- Travel automation (clicking far is one step per click), sound, animation, the
  meta-progression line ("nothing carries over" anyway).
- The design's generation-time check of "60% of the spool left after two floors": replaced by
  the per-floor bot check above.

## Known shortfalls

- The skilled bot wins about 98% of runs. Reading six numbers ahead with the real rules is
  very strong; see the playtest numbers in the report. A human is slower to read than the bot,
  so this may be fine, but the game is likely easy for a careful player.
- The check bot reads only the six visible numbers when choosing, but scores a turn by its
  real result, so on a turn with more than six draws (never seen in practice) it would know a
  little more than the player.
- After the first knock-down on floor 1 the numbers are random, so a player who still never
  reads the ribbon can scrape through on the second try, at a cost of about 25 numbers.
- Monster order by straight-line distance can differ from walking distance around a corner.
  The preview shows the real order, but it may surprise.
