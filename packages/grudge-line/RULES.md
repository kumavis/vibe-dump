# Grudge Line: the rules as built

First playable of the "Grudge Line" section of the game-ideas shortlist: a five-floor
well, a line of seven heirs, and a killer that takes your best item and waits for the
next heir. Every rule is in `src/sim.js`, a pure deterministic module; `src/main.js` only
draws it and turns input into actions. Rules the design left open are marked
**(decided)**. Every tuning number is in `PARAMS` at the top of `src/sim.js`.

## The saga

- A saga is one seed (`?seed=` in the URL). The seed fixes all five floors for the whole
  saga: layout, stairs, where each creature starts, where each item lies.
- Seven heirs go down one after another. Each starts on floor 1 with 10 health and a
  Knife. Reach the stairs on floor 5 with any heir and the saga is won. When the seventh
  heir dies the line has ended and the saga is lost.
- What carries from one heir to the next is only what is in the well: nemeses and what
  they hold, bodies, and items lying on floors. No heir starts stronger than another.
- The saga is saved in `localStorage` (`grudge-line.saga.<seed>`, and `grudge-line.last`
  for the seed to reopen) after every action, so it survives a reload. "Abandon saga",
  R (press twice) or T (press twice, same seed) delete it and start again.

## Floors

- 15 × 11 cells, a cellular-automaton cave; only the largest connected region is kept.
  The start (`<`) is on the left, the stairs (`>`) are the cell farthest from it by walking
  (at least 9 steps).
- Moves are 8-way. A diagonal cannot squeeze between two walls.
- Creatures per floor: 1 rat, brute · 2 rat, wolf, goblin, rat · 3 wolf, goblin, rat, rat
  · 4 brute, wolf, goblin, rat · 5 brute, wolf, wolf, goblin, rat. They start at least 5
  steps from the start. **(decided)** On floor 1 the brute stands 2 to 3 steps from the
  stairs, so walking straight down means passing it.
- Items lying at saga start: Sling on floor 1, Draught on 2, Fire Spear on 3, Hook on 4.
- **Every floor is checked winnable** before the saga starts: a fresh heir with only a
  Knife, played by a cautious probe policy (`probePolicy`), must reach the stairs alive.
  The generator retries (up to 400 layouts per floor) until one passes.
- Ordinary creatures come back for every heir, in their starting places. A creature that
  becomes a nemesis does not (it is the nemesis now).

## Items: one shared interface

An item is data (`ITEMS`). Anyone holding it, heir or creature, gets its strike bonus and
can use its trick through the same function, `useTrick(state, holder, item, direction)`.
Its text is written for any holder and is the same tooltip whoever holds it.

| item | worth | bonus | trick |
| --- | --- | --- | --- |
| Knife | 1 | +1 strike | none |
| Sling | 2 | none | Shoot: 1 damage to the first one in a straight line up to 4 tiles away. 3 a floor. |
| Draught | 3 | none | Drink: holder heals 4. Once a floor. A creature drinks at half health or less. |
| Hook | 4 | none | Pull: drags the first one in a line up to 4 tiles away next to the holder, 1 damage. 2 a floor. |
| Fire Spear | 5 | +1 strike | Throw fire: 2 damage to the first one in a line up to 4 tiles away, then it burns 1 a turn for 2 turns. 2 a floor. |

- Anyone carries at most 2 items. **(decided)** Both carried items work; there is no
  "wielded" slot and no swap action. Only the best strike bonus counts (they do not add).
- **(decided)** Charges refill when the holder arrives on a floor: an heir going down,
  or a nemesis meeting a new heir.
- A line trick goes in any of 8 directions and hits the first one in that line within 4
  tiles, for any holder. **(decided)** A creature never uses one on you when you are next to
  it (it strikes instead), so its trick reach is 2 to 4 tiles.
- Walking onto items picks up the most valuable ones while a hand is free. Take (G) picks
  up what you stand on. Drop puts an item down where you stand; it stays on that floor for
  every later heir.

## Creatures

| creature | health | strike | habit |
| --- | --- | --- | --- |
| rat `r` | 2 | 1 | none |
| wolf `w` | 4 | 1 | Lunges: reaches a tile 2 away through a free tile next to both, stepping in as it bites. |
| goblin `g` | 3 | 1 | Picks up any item it walks over (corpse caches included), and uses it. |
| brute `B` | 7 | 2 | Moves only on even floor turns; strikes every turn. |

Strike damage is the creature's strike plus the best bonus among items it holds.

## A turn **(decided order)**

1. You act: move (or strike, by moving into a creature), use a trick, drop, take, or wait.
   Stepping onto the stairs ends the floor at once; nothing else happens that turn.
2. Burning ticks: everyone burning takes 1 (the burn counts as the thrower's).
3. Every creature decides from the board as it is now, then they act in order:
   - asleep and you are farther than 5 tiles: nothing (it wakes for good when you come
     within 5);
   - at half health or less and holding a Draught with a charge: drinks;
   - you are on a tile in its reach (next to it, or 2 away for a wolf's lunge): strikes;
   - you are on a clear straight line 2 to 4 away and it holds a line trick with a charge:
     uses its most valuable such item on you;
   - otherwise one step toward you (a brute only on even floor turns); a goblin then picks
     up what it stands on.
   An attack aimed at your tile misses if you are no longer there (a hook pulled you).
4. The draught: after 45 turns on one floor, a rat comes out of the tile farthest from
   you, then another every 8 turns. The HUD counts down to the next one. Waiting is
   always legal; its cost is this clock.
5. Descending heals 3 (up to 10).

## The preview

- Every tile a creature would hurt you on if you ended your turn there is tinted, with
  the damage: red for strikes and lunges, orange for thrown fire, purple for the hook,
  yellow for the sling. The tint is computed by the same `zoneOf` the creatures act on,
  so it is exact for the board as you see it.
- Hovering over a creature says what it will do if you stay put, its
  health, and what it holds with the item's own text. `zz` marks a sleeper, `slow` a
  brute that will not move this turn.
- Known gap: killing or moving a creature that was blocking another's line can open that
  line in the same turn; the tint before your action does not show that.

## Death and promotion

- An heir dies at 0 health. The killer takes the **most valuable** item the heir carried
  (values are distinct). Everything else stays on the body, which stays on that floor with
  the heir's name and epitaph.
- A killer that was not yet a nemesis becomes one: a name (70% from a plain list, 30%
  built from syllables), and a title from how it killed: the creature's title for a strike
  ("the Gnawer", "the Hound", "the Thief", "the Crusher"), the item's title for a trick
  ("the Burner", "the Slinger", "the Hook"; burning counts as the Fire Spear). Each new title
  is +1 health, at most 3 titles.
- If the killer now holds 3 items it drops its least valuable one where it stands.
- A nemesis stays on the floor where it killed, starting each heir's visit on the tile
  where it last killed (or the nearest free tile).
- **(decided)** A nemesis keeps its wounds between heirs. It heals 2 before each new heir
  meets it, and a kill does not heal it beyond the +1 of a new title. This is what lets
  the family wear a strong nemesis down over several lives instead of facing a wall.
- Killing a nemesis drops everything it held where it fell and records "avenged by" on
  the tree.
- If an heir dies of burning after the thrower is already dead, nobody is promoted and
  everything stays on the body.

## What the player is told (facts only, templated)

- The saga panel lists each floor: the nemesis waiting there, its health, who it killed
  and what it took, what it has done since, what it holds and that item's text; bodies
  and items lying there. So a nemesis and its stolen trick are known before you reach it.
- On reaching a floor with a nemesis, a one-line toast built from the same facts.
- The death card: who killed you, with what, what it took, where it now waits; one
  "what would have saved you" line chosen from the last turn's facts (an undrunk Draught;
  a tile next to you that had no tint; a nemesis you could have gone round; having stepped
  into reach instead of letting it come); the last five log lines; an epitaph field.
- The family list: each heir, where and by whom they died, what was taken, whom they
  avenged, and their epitaph.

## First two lives (the guided prompt)

- One line at a time, only for a player's first two lives (`grudge-line.taught` is set
  after that). Life 1: how to move and where the stairs are; then, once a tinted tile is
  next to you, what the tint means and to let creatures come to you; otherwise that
  whatever kills you takes your most valuable item. Life 2: the nemesis's name, whom it
  killed, what it took, the floor it waits on and what its item does; on its floor, that
  it is the one ringed in red and the choice (kill it or go round).
- Floor 1's brute by the stairs is the cheap first death: fight it head-on with a knife
  and it wins, takes what you carry, and is waiting on floor 1 for the next heir.

## Controls

- Move or strike: arrows, WASD, Q E Z C diagonals, numpad; or tap/click a tile (one step
  toward it; tapping a neighbouring creature strikes it).
- Wait: Space, `.`, numpad 5, the Wait button, or tap yourself.
- Use: 1 or 2 (or the slot's Use button); a Draught is drunk at once, other tricks aim: a
  direction key, or tap a tile in line. Esc cancels.
- Drop: X then 1 or 2, or the slot's Drop button. Take: G or the Take button.
- Death card: type an epitaph, Enter or the button sends the next heir.
- R new saga, T restart this seed (both ask for a second press while a saga is running).

## What was cut (from the design's smallest version or the full design)

- Ten floors (five), eight creatures (four), twelve items (five), the wield/swap verb.
- Corpse map reveals, forgetting nemeses beyond five, saga share links and replay, sound,
  the typographic family-tree drawing with red threads (it is a styled list).
- Light, darkness and ambushers (so no "a lantern defangs a lurker"), water, grass fire on
  the floor, slimes that split, the "push" effect.
- No meta-progression of any kind.

## Known shortfalls

- One nemesis killing 3 or more heirs happens in about 30% of skilled sagas; the design
  wanted it rare. Wolf nemeses are the usual culprit because a lunging wolf cannot be
  outrun. Levers: `nemRegen`, `titleCap`, wolf health.
- Most nemeses hold only a Knife, because heirs usually die carrying a Knife and at most
  one other item. The stronger stories (a goblin throwing your Fire Spear) happen, but
  less often than the pitch implies.
- The skilled bot is a one-ply search with a goal; it does not use the "leave your best
  item on a safe floor" trick, so the bot numbers say nothing about that decision.
- The probe that checks floors is cautious and knife-only; it proves a floor can be
  crossed, not that it can be crossed while fighting everything.
- Creature details (intent, health, held items) are shown on hover. On a touch screen a tap
  acts instead, so a phone player sees ordinary creatures only through the tint, the `zz`
  and `slow` tags and the log; nemeses are fully described in the saga panel.
- The killing blow of a lost saga is struck with a family item in about 80% of skilled
  and naive losses, but mostly that item is a Knife: a blow from a stolen item other than
  a Knife ends 22% of lost skilled sagas.
