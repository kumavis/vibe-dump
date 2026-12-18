# Chalkfield — system design (v0 prototype contract)

Tabletop skirmish x card duel. Two players, each with a themed deck and a
commander miniature on a white battlefield. Desktop browser, Three.js.
This file is the contract between modules. If you must deviate, update it.

## Design pillars
1. **Fast turns.** One button ("Next", Space) advances phases. Draw phase is
   automatic. No dice. No decisions during the opponent's turn: no interrupts,
   no blockers, no responses.
2. **Position is the interaction.** Free-form measured movement, circular
   bases, ranges/AoE in world units. Mana comes from holding wells.
3. **Data-driven cards.** Cards are plain data using a small effect DSL; the
   engine interprets them. New card = new data, no engine change.
4. **Pure engine.** `src/engine` has zero DOM/three imports, is deterministic
   (seeded RNG stored in state), state is plain JSON-serialisable, and it runs
   under `node --test`. View/UI only read state and consume events.

## Rules
- **Field:** x in [-24,24], z in [-16,16] (y up). Player 0 deploys at -x,
  player 1 at +x. Entities are circles (`radius`). Obstacles (props) are static
  circles that block movement and placement, not line of sight.
- **Win:** destroy the enemy commander (on board from turn 1, 20 hp as tuned).
- **Turn:** `draw -> main1 -> combat -> main2 -> end`. `draw` and `end` are
  automatic (engine runs through them); player only ever sits in
  main1/combat/main2. Both players draw on their first turn (no
  first-player penalty in v0; tune later).
  - draw step: recompute well control, set mana = income, ready all own
    entities (clear moved/attacked/abilityUsed/summoningSick), tick statuses,
    fire `turnStart` triggers, draw 1 (hand max 7; extra draws are burned).
  - main1/main2: cast cards, activate abilities.
  - combat: each ready unit may **move once** and **attack once**, any order.
    Abilities also usable.
  - end: fire `turnEnd` triggers, expire `turn`-duration modifiers, pass turn.
- **Mana:** income = 3 + 2 per well held, paid **only at the start of your
  own turn** (pool is set to income; no banking, no mid-turn top-up — a well
  taken in combat never funds main2). Three wells. Control is live and
  presence-based: a player holds a well while they have a non-emplacement
  unit inside its radius and the opponent has none; contested or empty wells
  are neutral (`owner: null`). Recompute after every move/summon/death/push
  (for visuals, `wellCaptured` event), but the payout only looks at who holds
  it at turn start — so you must take a well and then hold it through the
  opponent's whole turn to be paid. All tunables live in `src/engine/config.js`.
- **Casting:** costs mana. Summons must be placed within `deployRange` (8) of
  the own commander, on free ground. Spell range is measured from the
  commander. Targets are chosen at cast time.
- **Card kinds:** `unit` (summons a miniature), `spell` (one-shot effects),
  `emplacement` (enchantment-like entity: immobile, cannot attack unless it
  has an ability, has hp, carries auras/triggers).
- **Summoning sickness:** new units cannot move or attack this turn unless
  keyword `rush`.
- **Move:** straight line to a point within `move` distance; the path and
  destination must not overlap obstacles or enemy bases; destination must not
  overlap any base. Friendly bases can be passed through.
- **Attack:** target enemy within `range` (edge to edge). Damage =
  max(1, atk - target.armor). If attacker `range <= meleeRange` (1.5) the
  target strikes back simultaneously with its own atk (only if it has atk > 0
  and is not an emplacement). Ranged attacks take no strike-back.
- **Keywords (v0):** `rush`, `guard` (enemies within 3 of an enemy guard unit
  may only attack guard units), `flying` (ignores obstacles/bases while moving),
  `ranged` is implied by range.
- **Stack:** a cast/ability/trigger becomes a stack item. Resolution loop:
  pop top, run its effects, run state-based checks (deaths, well flips, win),
  collect newly fired triggers, order them **by source entity age, oldest
  first** (so push in reverse), repeat until empty. Since nobody can respond
  the stack is only ever non-empty inside one `applyAction` call; it still
  exists so nested triggers are ordered and shown in the UI log. Hard cap of
  200 resolutions per action replaces loop/cycle detection.
- **Continuous effects (auras/buffs):** effective stats are computed on
  demand: start from base stats, apply every modifier in **entity age order,
  oldest first** (timestamp order). No dependency detection, no layers.
- **Statuses:** `stun` (cannot move/attack/use abilities), `burn` (n damage at
  own turn start), `shield` (absorbs next n damage). Each has `turns`.

## Engine API (`src/engine/index.js`)
```js
createGame({ decks: ['ashen','brass'], seed, controllers?: ['human','ai'] }) -> state
applyAction(state, action) -> { ok, error?, events }   // mutates state
getStats(state, entityId) -> { atk, armor, move, range, maxHp, radius, keywords }
// queries for UI + AI (never mutate):
canCast(state, cardUid) -> bool
getTargetSpec(state, cardUidOrAbilityRef) -> TargetSpec[]
isValidTarget(state, source, specIndex, target) -> bool
getMoveInfo(state, unitId) -> { canMove, maxDist }
isValidMove(state, unitId, {x,z}) -> bool
clampMove(state, unitId, {x,z}) -> {x,z}|null   // nearest legal point along the ray
getAttackTargets(state, unitId) -> entityId[]
previewArea(state, areaSpec, origin, point, src?) -> entityId[]   // who an AoE would hit; src (card uid | {unitId,index}) applies the effect's filter
listLegalActions(state) -> action[]              // coarse, for AI (sampled points ok)
```
Actions: `{type:'cast', cardUid, targets}`, `{type:'ability', unitId, index, targets}`,
`{type:'move', unitId, to:{x,z}}`, `{type:'attack', unitId, targetId}`,
`{type:'nextPhase'}`, `{type:'endTurn'}`. `targets` is an array aligned to the
target spec: each is `{id}` or `{x,z}`.

State shape (sketch — engine owns exact fields, keep them documented in
`state.js`):
```js
{ turn, active: 0|1, phase, winner: null|0|1, rngState, nextId, log: [],
  players: [{ deckId, mana, income, hand:[cardInst], library:[cardInst], discard:[], commanderId }],
  entities: { [id]: { id, owner, defId, kind:'commander'|'unit'|'emplacement',
     x, z, radius, hp, born /*age stamp*/, moved, attacked, abilityUsed,
     summoningSick, statuses:[{type,amount,turns}] /* abilityUsed = list of used ability indices */, mods:[{stat,amount,duration,sourceId}] } },
  wells: [{ id, x, z, radius, owner: null|0|1 }],
  obstacles: [{ id, x, z, radius, prop: 'crate'|'ballista'|... }] }
```
**Engine notes (as implemented; see `src/engine/state.js` for exact fields):**
- Registry is injected: `setRegistry(reg)` or `createGame({..., registry})`, where
  `reg = { getCard(id), DECKS }` (`import * as data from './data/index.js'` works).
  Also exported: `getDef(id)`, `canUseAbility`, `validateAction(state, a) -> error|null`, `RULES`, `FIELD`.
- Effects are `{ op:'damage', amount, to }` etc. (`op` key; `type` also accepted).
  Spell damage/effects ignore armor; armor only reduces attacks.
- Cone `angle` is in degrees (full width). Cone/line apex is the source entity's
  centre (spells: the commander) and never hits the source itself. "Inside" an
  area/aura/`within` means the base circle overlaps it. Auras skip their own
  source unless `self: true`; aura `filter` defaults to `'ally'`.
- Statuses: burn deals damage at the owner's turn start; every status's `turns`
  counts down at the end of its owner's turn (not on the turn it was applied).
  Re-applying keeps max amount/turns (shield amounts add).
- `hp` moves with `maxHp` changes (aura/buff gain adds hp, loss removes it).
  Dead entities move to `state.dead` (snapshots for died triggers). Entities that die in the
  same state check see each other's deaths (look-back). A summon blocked at its point shifts at
  most `RULES.summonRings` rings (~2r) or fizzles. Action ids are own keys of `state.entities`;
  ability `index` must be an integer; `{id}` targets carry no x/z and point targets no id.
- Cast only in main1/main2; abilities in main1/combat/main2, usable while
  summoning sick. Unspent mana empties at end of your turn. Both players draw
  on their turn 1. `moved` triggers fire on voluntary moves only.
  If both commanders die at once the active player wins.
- Extra events: `stackCapped`, `cardDrawn{burned}`, `entityMoved{forced}`.
  Obstacle `prop` keys: `siegeTower`, `barricade`, `ballista` (with `rot`).

Events (returned in order; the view animates them sequentially): `turnStarted`,
`phaseChanged`, `manaChanged`, `cardDrawn`, `cardPlayed`, `stackPushed`,
`stackResolved`, `entitySpawned`, `entityMoved{id,from,to}`,
`attackDeclared{attackerId,targetId}`, `damageDealt{targetId,amount,sourceId}`,
`healed`, `statusApplied`, `modApplied`, `areaEffect{shape,x,z,radius|angle|length|width,dir,tint}`,
`entityDied{id}`, `wellCaptured{wellId,owner}`, `gameOver{winner}`. Every
event has `type`.

## Card / effect DSL (`src/data`)
```js
{ id, name, kind:'unit'|'spell'|'emplacement', cost, text, theme,
  // unit/emplacement only:
  stats:{ hp, atk, armor, move, range, radius }, keywords:[], model:'<view model key>',
  auras:[{ radius, filter:'ally'|'enemy'|'all', mods:[{stat,amount}] }],
  triggers:[{ on, who:'self'|'ally'|'enemy'|'any', kind?:'commander'|'unit'|'emplacement', within?, effects:[...] }],
  abilities:[{ name, cost, targets:[TargetSpec], effects:[...], text }],  // once per turn each
  // spell only (units may also have onSummon via trigger on:'summoned', who:'self'):
  targets:[TargetSpec], effects:[...] }
TargetSpec = { type:'unit'|'point', range, filter?:'ally'|'enemy'|'any', area?:AreaSpec /*for UI preview*/ }
AreaSpec   = { shape:'circle', radius } | { shape:'cone', angle, length } | { shape:'line', length, width }
Selector   = 'self' | 'source' | 'eventTarget' | 'eventSource' | { chosen: i }
           | { area: AreaSpec, at: Selector /*origin; cone/line aim from source toward it*/,
               filter:'ally'|'enemy'|'all', excludeSelf? }
           | { all: 'ally'|'enemy'|'all', kind? }
Effect ops: damage{amount,to} heal{amount,to} summon{unit,at,count?,spread?}
  buff{stat,amount,duration:'turn'|'permanent',to} status{type,amount?,turns,to}
  push{distance,to,from} pull teleport{to,at} draw{n} mana{n} destroy{to}
```
Trigger `on`: `turnStart turnEnd summoned died damaged attacks attacked cast moved`.
Decks: `ashen` (Ashen Covenant — necromancer swarm, death triggers, plague
circles) and `brass` (Brass Foundry — clockwork gun line, emplacements,
cone/line blasts). ~12 distinct cards each, 24-card decks, one commander def
each with an ability. Original names only; no existing-IP names or art.
**Data notes (as implemented):** `src/data/index.js` exports `getCard(id)`, `DECKS`
(`{ [deckId]: { id, name, theme, commander: defId, cards: defId[24] } }`), `ALL_CARDS` (id -> def,
commanders and tokens included) and `registry = { getCard, DECKS }`. Commander defs use
`kind:'commander'`. Summon-only defs carry `token: true` and are never in a deck. A unit-target
spec may add `kind` (e.g. `'unit'` to exclude commanders). Tuned with AI-vs-AI self-play
(`test/ai.test.js`): ~24 player-turns per game, decks ~50/50, first seat wins ~60%.

## Module layout & ownership
```
index.html, src/main.js, src/style.css   integration (wires everything)
src/engine/*    pure rules (config, rng, geometry, state, stats, effects, stack, actions, queries, index)
src/data/*      cards-ashen.js, cards-brass.js, index.js (registry: getCard(id), DECKS)
src/ai/ai.js    chooseAction(state) -> action   (pure, uses engine queries)
src/view/*      three scene: stage (white field, lights, props, wells), models (procedural minis keyed by `model`),
                BoardView (sync from state, play events as tweens, range rings / AoE decals / move ghosts, picking)
src/ui/*        DOM HUD: hand, mana, phase bar + Next button, stack/log feed, card inspect, game-over; InputController
                (selection state machine: idle -> card targeting | unit selected (move/attack/ability))
test/*          node --test for engine + data + ai-vs-ai smoke
```
View contract: `new BoardView(canvas)`, `.sync(state)`, `.play(events, state) -> Promise`,
`.pick(mouseEvent) -> { point:{x,z}, entityId|null }`, `.setHighlights({ selectedId, moveRing, rangeRing,
targets:[], area:{spec,origin,point}, ghost:{defId,x,z,valid} })`, `.render()` loop owned by view.
View details (as implemented): constructor is `new BoardView(canvas, { getDef, getStats? })` (`getStats(state,id)`
optional, else base stats + mods). `.fastForward()` finishes running/queued animations; `.busy`;
`.dragMoved` is true if the last right-button gesture was an orbit drag (UI: don't treat it as cancel).
`.resetCamera(side = 0)` frames the field from that player's seat (own commander clear of the hand, far
commander clear of the top HUD) and remembers the side. `.pick` prefers the entity whose base contains the
ground point under the cursor, so a tall mini in front does not steal clicks meant for one behind it.
Obstacle `prop` keys: `siegeTower barricade ballista crate barrels wheel pillar palisade rocks` (unknown -> rocks; `rot` = yaw).
Event conventions the view reads: `entitySpawned{id, entity?}` (include an entity snapshot if it may die
in the same batch), damage/heal/status/mod use `targetId`; `statusApplied{targetId,status}`,
`modApplied{targetId,stat,amount}`; `areaEffect.dir` = radians atan2(dz,dx) or `{x,z}`, cone `angle` =
full width in degrees, line starts at `x,z`; `tint` = colour or `'plague'|'brass'|'fire'|'frost'|'shadow'|'holy'` (null -> owner colour).

UI contract (as implemented, `src/ui/index.js`): `createGameUI({ root, view, engine, getCard, dispatch,
isHumanTurn, onRematch? }) -> { update(state), flash(text), hud, input, onRematch, dispose() }`. `root` is an
empty element that becomes a fixed full-viewport overlay (`.cf-hud`, styles in `src/style.css`, which also
makes `body > canvas` / `canvas#board` full-viewport). `engine` = the engine module namespace. Call
`ui.update(state)` after createGame/rematch and after every applied action (human or AI); the feed diffs
`state.log`, so no event plumbing is needed. `dispatch(action)` is awaited and may return `{ok,error}`
(errors are toasted). The hand sits over the bottom ~70px of the screen; the view's default framing
keeps the own commander above it.

Integration (as implemented, `index.html` + `src/main.js`): start overlay (deck: Ashen/Brass, opponent:
AI/Hotseat). The human is always seat 0 with the chosen deck; the other deck goes to seat 1. One async
`dispatch(action)`: `applyAction` -> `view.play(events, state)` -> `ui.update(state)`; while the active
seat is `'ai'` it loops `chooseAction` -> apply -> play with a short think delay until the turn passes back.
Hotseat re-frames the camera to the active seat on turn change (`view.resetCamera(active)`); the HUD shows
the active player's hand and a "Player N" banner. Rematch returns to the start overlay. Before any input
the overlay is a small translucent card over a seeded AI-vs-AI opening (the gallery thumbnail).
Test hooks: `window.__game = { state, dispatch, engine, chooseAction, start({deck,opp,seed}), refresh(),
busy, view, toScreen(x,z,y?) }`. Tests: `npm test` (= `node --test test/*.test.js`; Node 22 no longer
expands a bare directory argument).

## Look
Clean white studio: off-white ground plane fading into white fog/horizon, soft
shadows, faint chalk grid/deployment lines. A handful of weathered wood/iron
set-dressing props (the obstacles) in the Besiege spirit. Miniatures are
procedural low-poly figures on round bases with a team-colour rim (player 0
ember red, player 1 brass teal). Wells are shallow stone basins glowing in the
owner's colour. HUD is flat, minimal, dark ink on white.

## Controls
Left click select / confirm, right click or Esc cancel, drag-right orbit,
wheel zoom, WASD pan, Space = Next phase, E = end turn, 1-7 = pick hand card.
Combat UX: click unit -> move ring + attackable enemies highlighted; click
ground moves, click enemy attacks. Animations are short (<350 ms) and
skippable by further input; AI turns play at the same pace.

---

# v1 rules pass + multiplayer (binding; supersedes anything above it contradicts)

Distances are called **spans** in all player-facing text ("Move 6 spans").

## Action points (replaces moved/attacked/abilityUsed/summoningSick)
- `stats.ap` (default 2, commanders 3). `entity.ap` refills to max at the
  owner's turn start; never banks. Hard cap `maxAp + 2` within a turn.
- Move costs 1 AP, attack costs 1 AP, an ability costs `ap` (default 1) plus
  mana `cost`. Abilities are repeatable unless `oncePerTurn: true`.
  Move/attack only in combat; abilities in main1/combat/main2.
- Summoned units arrive with 0 AP; keyword `rush` arrives with full AP.
  `stun` sets AP to 0 now and at the unit's next refill.
- Cards may have `apCost`: commander AP paid on cast (heavy spells).
- Effect op `ap{amount,to}` grants (or with negative amount drains) AP.
- **Engagement:** a unit is engaged while within melee range (edge to edge)
  of an enemy non-emplacement, non-artifact unit with atk > 0. Starting a
  move while engaged costs +1 AP. An engaged unit may only attack units it
  is engaged with.

## Economy
- Income = base + 1 per **mana well** held at own turn start, where
  base = min(3 + floor((ownTurnIndex) / 2), 6) (ownTurnIndex 0 on a player's
  first turn). Still paid only at turn start, presence-based, no banking.
- Wells are typed: the two flank wells are `type:'mana'`, the centre well is
  `type:'archive'` and instead draws its holder 1 extra card at turn start.
- Player 0 skips the draw on turn 1. Drawing from an empty library deals
  fatigue to that player's commander: 1, then 2, then 3...

## Line of sight, guard
- LoS = segment between centres not crossing an obstacle or an entity with
  keyword `blocker` (wall segments). Ordinary units never block.
- Attacks beyond melee range need LoS. Cone/line areas only hit units with
  LoS from the origin. Circles do not need LoS from their centre.
- `guard` (reworked): an attack on T is illegal if T lacks guard and an
  allied-to-T guard unit G is within 3 spans of T (edge) and G is itself a
  legal target for that attacker (range + LoS + engagement). AoE ignores it.

## Movement
- A move is a path budget of `move` spans: the engine finds the shortest
  path around obstacles, blockers and enemy bases (friendly bases passable,
  destination must be free). `pathTo(state, unitId, point) -> {path, length}|null`,
  `clampMove` returns the furthest reachable point toward the click,
  `entityMoved` carries `path`. `flying` moves in a straight line over everything.
- Push/pull stop at first contact (obstacle, base, field edge) and deal 1
  damage per full span of distance lost.

## Resolution details
- One effect resolves its selector once and applies to all targets as a
  batch in age order; deaths are checked after the whole stack item; dead
  or vanished targets are skipped (per-target fizzle).
- Mods carry their own timestamp (when applied), not their source's age.
- An aura with `radius: null` is global (allowed, but physical/AoE is the
  default; use sparingly).

## New card features
- **Casting requirements.** TargetSpec gains `los` (default true for unit
  targets, false for point targets) and `origin: 'commander'|'conduit'`
  (conduit = commander or any friendly unit with keyword `conduit`; best one
  is used for range and LoS). Target conditions `cond`: `'damaged'`,
  `'engaged'`, `{nearAllyKind, within}`. Card-level
  `requires: [{type:'commanderNotEngaged'} | {type:'allyDiedThisTurn'} |
  {type:'controls', kind, min} | {type:'wellsHeld', min} | {type:'phase', phase}]`.
  `castError(state, uid) -> null | {code, text}` and
  `targetError(state, src, i, target) -> null | {code, text}` give
  plain-words reasons; `canCast`/`isValidTarget` remain as booleans.
- **Walls.** A card with two point targets (position within deploy range,
  then a facing point with `facing: true`) using
  `summon{unit, at:{chosen:0}, count, formation:'line', toward:{chosen:1}}`.
  Segments are emplacements with keyword `blocker`, own hp, block movement
  and LoS. `previewSummon(state, src, targets) -> [{x,z,radius,valid}]` for the UI.
- **Artifacts** (`kind:'artifact'`): placed within deploy range, small base
  (blocks movement), no hp, cannot be attacked or damaged (only `destroy`).
  Auras/triggers/abilities work for the current `owner`. Capture: at the
  start of a player's turn, if they have a non-emplacement unit within
  `captureRadius` (default 2.5) and the owner has none, ownership flips
  (`artifactCaptured{id,owner}`). Control is sticky when nobody is near.
  Artifact abilities cost mana only.
- Spell ranges are short (8-12 spans from the commander/conduit) so the
  commander has to advance. Summons stay within 8 spans of the commander.

## Schema version
`SCHEMA_VERSION` (integer, starts at 1) in `src/engine/config.js`, copied to
`state.schema`. Bump on any change to doc shape, rules or card data that
would change a replay.

## Multiplayer (`src/net`) — every game is an Automerge document
- All modes (vs AI, hotseat, online) run through one path. Doc:
  `{ schema, seed, status:'lobby'|'playing'|'over', createdBy: clientId,
     seats:[{clientId, name, deck, ai?:true}|null, x2], actions:[{seat, action}], next?: url }`.
- The engine is deterministic: every client replays `actions` through
  `applyAction` from `createGame({seed, decks})`. Only a client holding the
  active seat appends. Illegal or wrong-seat entries are skipped identically
  everywhere. The AI seat is driven by the `createdBy` client. Hotseat = one
  client holds both seats.
- `clientId` is random, kept in localStorage. URL fragment `#g=<documentId>`
  is the join link: lobby + free seat -> Join (pick deck) or Watch; full or
  started -> spectator; own seat -> resume. Concurrent claims: after sync,
  whoever the doc says holds the seat has it, the other becomes spectator.
- Spectators/late joiners replay instantly to the present, then animate
  live. Spectators see hand sizes only. (Hands are not cryptographically
  hidden: seed + log reveal them. Accepted for the prototype.)
- Schema mismatch: open read-only with a plain message, never write.
- Rematch creates a new doc and writes its url to `next` so others follow.
- Transport: automerge-repo with IndexedDB storage, BroadcastChannel (same
  browser) and a websocket relay `SYNC_URL` constant (default
  `wss://sync.automerge.org`). Must work fully offline for local modes.
