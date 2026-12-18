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
- **Casting:** costs mana. Unit and emplacement cards deploy anywhere at or
  behind the own commander's line; artifacts within `deployRange` (8) of the
  commander; always on free ground (see "Deployment" in the v1 section). Spell
  range is measured from the commander. Targets are chosen at cast time.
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
**Engine notes (as implemented, v1 rules; see `src/engine/state.js` for exact fields):**
- Registry is injected: `setRegistry(reg)` or `createGame({..., registry})`, where
  `reg = { getCard(id), DECKS }` (`import * as data from './data/index.js'` works).
  Also exported: `getDef(id)`, `RULES`, `FIELD`, `SCHEMA_VERSION`, `baseIncome(ownTurnIndex)`.
- v1 query API (all read-only; errors are `{code, text}` with plain-words `text`):
  `castError(state, uid)`, `targetError(state, src, i, target)`, `abilityError(state, unitId, i)`,
  `attackError(state, unitId, targetId)`, `actionError(state, action)`; `validateAction` returns
  the error text or null. `pathTo(state, unitId, {x,z}) -> {path:[{x,z}..], length}|null`,
  `clampMove` (walks the budget along the shortest path to the click; clicking an enemy/obstacle
  walks up to it), `getMoveInfo -> {canMove, maxDist, apCost}`, `hasLoS(state, a, b)`,
  `isEngaged(state, e)`, `engagers(state, e)`, `getCastOrigin(state, src, targets) -> entityId`
  (commander or conduit a cast goes through), `previewSummon(state, src, targets) -> [{x,z,radius,valid}]`
  (partial targets ok), `previewArea(..)` now applies LoS for cone/line.
- State: `state.schema` (= `SCHEMA_VERSION`), `state.seed`; players gain `turnsTaken`, `fatigue`,
  `lostThisTurn`; wells gain `type: 'mana'|'archive'` (w0 centre = archive). Entities lose
  `moved/attacked/abilityUsed/summoningSick` and gain `ap`, `usedAbilities` (this turn, only
  matters for `oncePerTurn`), `cardOwner`; artifacts have `hp: null` and `destroyed` once destroyed.
- AP: refilled at the owner's turn start (stunned: 0). Units arrive with 0 AP (`rush`: full);
  commanders and **emplacements arrive ready** (emplacements are not "units": they cannot move or
  attack, so this only lets their abilities fire on the turn they land). Ability AP = `ab.ap ?? 1`
  (artifacts: 0). `ap` op grants clamp to `[0, maxAp + 2]` (`apChanged{targetId,ap,amount}`).
  Stun empties AP when applied and at the refill; a stunned unit with AP granted later may act.
- Engagement uses `RULES.meleeRange` (1.5, edge to edge); only units/commanders engage or get
  engaged. Strike-back only from units/commanders.
- Turn start order: reset per-turn counters -> artifact capture -> wells -> income
  (`baseIncome(turnsTaken) + perWell x mana wells`) -> AP refill -> burn -> `turnStart`
  triggers -> draw (P0 skips turn 1; +1 per archive well held) -> fatigue resolves -> main1.
  Fatigue applies to every draw, including draw effects (`fatigue{player,amount}` event).
- LoS: segment between centres vs obstacles and `blocker` entities; endpoints never block
  themselves. Unit-target specs default `los: true`, point specs `false`; attacks need LoS only
  when the edge distance exceeds melee range. Unit-target specs never match artifacts unless
  `kind: 'artifact'`; area and `{all}` selectors skip artifacts unless they ask for that kind.
- Movement: tangent visibility graph (bitangents + arcs) around circles inflated by the
  mover's radius (obstacles, enemy bases, blockers and artifacts of any owner), Dijkstra from the
  unit. Cached per state object (WeakMap keyed by a board signature), so clones get fresh
  caches. Circles the unit already overlaps are ignored. Path lengths are the exact geodesic
  (`path` draws arcs as short tangent chords, <0.2% longer). Each move action is one path of up to `move` spans; several moves
  per turn are fine if AP allows. `entityMoved.path` is the polyline (forced moves: 2 points).
- Push/pull: slide until contact, 1 damage (source = effect source) per full span lost. A pull
  stops on reaching the `from` entity's base without penalty. Only units/commanders move.
- Effects resolve each selector once; targets dead earlier in the same stack item (hp <= 0) are
  skipped. Buff mods get `stamp = state.nextId++` when applied (aura mods use the source's age;
  same clock). Aura `radius: null` = global.
- Requirements: card/ability `requires` (types per v1 section; `controls` counts `kind`
  (default 'unit'), optional `defId`). TargetSpec `cond` may be one value or an array.
  `origin: 'conduit'` (cards only; abilities always measure from their entity): the nearest
  reaching origin becomes the cast item's `originId`, which is the cone/line apex.
- Walls: `summon{formation:'line', count, toward, spacing?}` puts touching segments centred on
  `at`, the line **perpendicular** to `at -> toward` (the wall faces `toward`; default faces the
  enemy side). Each blocked/off-field segment is skipped individually (no ring shift). The
  facing spec `{type:'point', facing:true}` accepts any field point.
- Artifacts: cast like units but with `deploy: 'radius'` (within `RULES.deployRange` of the commander), `stats.radius` only. Captured
  at the start of a player's turn (`def.captureRadius ?? RULES.captureRadius`, base overlap);
  a destroyed artifact's card goes to its caster's (`cardOwner`) discard.
- Effects are `{ op:'damage', amount, to }` etc. (`op` key; `type` also accepted). New op
  `ap{amount,to}`. Spell damage/effects ignore armor; armor only reduces attacks.
- Cone `angle` is in degrees (full width). Cone/line apex is the source entity's
  centre (spells: the commander or conduit) and never hits the apex or caster. "Inside" an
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
- Cast only in main1/main2; abilities in main1/combat/main2. Unspent mana empties at end of
  your turn. `moved` triggers fire on voluntary moves only.
  If both commanders die at once the active player wins.
- Extra events: `stackCapped`, `cardDrawn{burned}`, `entityMoved{forced, path}`, `fatigue`,
  `apChanged`, `artifactCaptured{id,owner}`; `entitySpawned` always carries an `entity` snapshot.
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
spec may add `kind` (e.g. `'unit'` to exclude commanders).
**v1 content (as implemented):** 14 distinct cards per deck; every unit/emplacement/commander
def carries an explicit `stats.ap`; commanders have **16 hp** (tuned down from 20) and 3 AP with
resource-trading abilities (Ashen: Raise Thrall mana->body, Reap body->mana+card; Brass: Rivet
Volley, Wind-Up mana->unit AP, Requisition mana->card). Text states every rules number, says
"spans", names non-default AP, `apCost` and requirements. Tuned with AI-vs-AI self-play
(`test/ai.test.js`, 30 seeded games per seat order, run in worker threads): decks ~50/50,
~14-15 player-turns on average (median 13-14), walls ~0.75, artifacts ~2, captures ~0.4 per game.
After the commander-line deployment rule (schema 3) guards deploy beside their commanders, so
Bonewarden went 4 -> 3 hp and Steam Knight 8 -> 7 hp; the suite then reads 50/50, avg 14.2,
median 13, 31/60 games in 9-16 player-turns (long tail up to ~28: well-holding stalemates).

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

v1 view/HUD (as implemented): `setHighlights` also takes `rangeRings[]`, `invalid:[{id,code}]` (failed targets,
coloured by code range/los/guard/engaged), `ghosts[]` (`rot` = yaw; wall segments), `reach:{cells,step}`,
`path:{points,ok,label}`, `sight:{from,to,cut}`, `deployZone:{owner,x}` (see Deployment). `ui.setMode({ canAct, viewSeat: 0|1|null, spectator, names? })`
switches the HUD to online/spectator perspective (documented in `src/ui/index.js`; null = local default).

Integration (as implemented, `index.html` + `src/main.js`): every mode runs through `src/net` (see the
Multiplayer section). Start overlay: deck (Ashen/Brass), mode (vs AI / Hotseat / Online) and an optional
name; Start creates an Automerge game doc and puts `#g=<documentId>` in the URL (history.replaceState).
Loop: `session.onChange` -> (the session's replica has synced the doc) -> the newly applied actions' events
are concatenated and played through `view.play(events, state)` in one promise queue -> `ui.update` +
`ui.setMode`. A rebuilt replica (`rebuilt: true`) re-syncs the view instead of animating. Human input calls
`dispatch(action)` = `session.submit(action)`, then waits for the queue to drain. The AI seat is driven by
`runAi(session, chooseAction, { delay: 220, gate: idle })` on the creator's client only. HUD mode: vs AI
and hotseat use the local default (`ui.setMode(null)`: the human on the active seat acts; hotseat flips the
camera and hand per turn); online uses `{ canAct, viewSeat: mySeat, names }`; anyone without a seat gets
`{ spectator: true, viewSeat: null }` (badge, hand counts only). Opening a `#g=` link (on load or on
`hashchange`): lobby with a free seat -> Join (deck, optional name) or Watch; full/started -> spectate;
own clientId in a seat -> resume. The creator's lobby panel shows a copyable link, both seats and a Start
button that unlocks when both seats are filled; the joiner waits for the host. Rematch (game-over button)
creates a new doc with the same seats (`createGame({ mode, seats })`), writes its url to the old doc's
`next`, and every other client of the old doc (players and spectators) follows `next` automatically;
a spectator's button is "Back". Schema mismatch / unplayable doc: a plain read-only message, nothing written.
A small chip right of the left player panel shows `local` (AI/hotseat, no network) / `synced` (relay socket
open) / `offline` (relay unreachable; same-browser tabs still sync over BroadcastChannel) and a Menu button
(back to the start overlay; the game stays reachable by its link). `?sync=ws://host:port` overrides the
relay URL (`?sync=off`: no relay).
clientId: one per live tab. Ids live in localStorage (`chalkfield.clientIds`); a tab takes its own previous
id (sessionStorage, survives a reload), else the first id no other open tab holds (Web Locks), else a new
one. So reloads and reopened links resume your seat, and two tabs of one browser are two players.
Gallery thumbnail unchanged: with no `#g` and no input, the seeded AI-vs-AI opening (seed 7, to turn 4)
sits behind a compact start panel; the net layer (wasm) loads in the background and nothing touches the
network. The panel expands when the panel itself is hovered (not the full-screen overlay: headless
browsers report a pointer at (0,0), which used to expand it before the shot).
Test hooks: `window.__game = { state, session, replica, net, ui, dispatch, submit(action, {seat}?), engine,
chooseAction, start({deck, opp:'ai'|'hotseat'|'online', seed?, name?}) -> Promise<session>, open(link),
rematch(), menu(), idle() -> Promise, refresh(), busy, view, toScreen(x,z,y?) }`. Tests: `npm test`
(= `node --test test/*.test.js`; Node 22 no longer expands a bare directory argument).

## Look
Clean white studio: off-white ground plane fading radially into the white background (no scene
fog: the ground shader mixes to the clear colour, so there is no horizon edge), soft
shadows, faint chalk grid, and one live team-tinted deploy line per player at its commander's x
(no fixed deployment bands). A handful of weathered wood/iron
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
  Attack reach is `max(range, meleeRange)`, so two engaged fighters can always
  trade blows (a range-1 unit engaged at 1.3 spans used to be unable to hit back).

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
- **Walls.** A card with two point targets (position within the card's own range — 8 spans
  from the commander in any direction, so a wall can go in front of the commander — then a
  facing point with `facing: true`) using
  `summon{unit, at:{chosen:0}, count, formation:'line', toward:{chosen:1}}`
  (segments centred on the position, the line perpendicular to the facing direction).
  Segments are emplacements with keyword `blocker`, own hp, block movement
  and LoS. `previewSummon(state, src, targets) -> [{x,z,radius,valid}]` for the UI.
- **Artifacts** (`kind:'artifact'`): placed within 8 spans of the commander (radius deploy), small base
  (blocks movement), no hp, cannot be attacked or damaged (only `destroy`).
  Auras/triggers/abilities work for the current `owner`. Capture: at the
  start of a player's turn, if they have a non-emplacement unit within
  `captureRadius` (default 2.5) and the owner has none, ownership flips
  (`artifactCaptured{id,owner}`). Control is sticky when nobody is near.
  Artifact abilities cost mana only.
- Spell ranges are short (8-12 spans from the commander/conduit) so the
  commander has to advance.

## Deployment (schema 3; replaces "summons within 8 spans of the commander")
- **Unit and emplacement cards deploy anywhere at or behind the owner's commander line.**
  The line runs across the whole table (constant x) through the commander's centre and moves
  with it (voluntary moves, pushes, pulls). Player 0 (deploys at -x) may place a base whose
  centre x <= commander.x, player 1 one whose centre x >= commander.x. Any z, no distance limit;
  the base must still be on free ground inside the field. Walking the commander forward is how
  reinforcements arrive further up the table.
- **Artifacts keep the radius rule** (within `RULES.deployRange` = 8 spans of the commander, any
  direction). Walls are spells and use their own point range (8), so they can go in front.
- Ability/trigger summons (Raise Thrall, Reliquary, totems...) and spells are unchanged: they use
  their own ranges.
- Data-driven: `RULES.deploy = { unit: 'line', emplacement: 'line', artifact: 'radius' }`
  (`src/engine/config.js`); a card may override with `def.deploy`. The engine's placement
  TargetSpec is `{ type:'point', placement:true, deploy:'line'|'radius', range: 8|null, radius }`.
  Queries: `deployMode(def)`, `deployLine(state, player) -> {x, back}|null` (legal centres satisfy
  `(px - x) * back >= 0`; back = -1 for player 0, +1 for player 1), `behindLine(line, p)`.
  `targetError` code `'line'`, text "Deploy at or behind your commander's line";
  `previewSummon` marks such a spot invalid; `listLegalActions` samples the legal half.
- View: no fixed deployment bands. `BoardView.deployLines[p]` is a subtle dashed team-tinted chalk
  line at each commander's x, following the commander mini every frame. While a line-deploy card
  is being placed the InputController passes `setHighlights({ deployZone:{owner, x} })`: the legal
  half is softly tinted with a solid line at its edge, the ghost turns red beyond it and the
  prompt shows the error in plain words. Card faces carry a deploy chip (line / radius) with a tooltip.
- AI: in main1 it holds line deploys (and the mana its abilities would eat) for main2 while its
  commander can still advance; the commander values pulling the line forward per deployable card
  in hand (up to x = -6 in its own frame, risk permitting); placements go toward wells/artifacts
  as far forward as the line allows (right onto ones already behind it), guards level with the
  commander beside it when enemies are near.

## Schema version
`SCHEMA_VERSION` (integer, starts at 1) in `src/engine/config.js`, copied to
`state.schema`. Bump on any change to doc shape, rules or card data that
would change a replay. Currently **3** (3: commander-line deployment + guard hp tune).

## Multiplayer (`src/net`) — every game is an Automerge document
- All modes (vs AI, hotseat, online) run through one path. Doc:
  `{ schema, seed, status:'lobby'|'playing'|'over', createdBy: clientId,
     seats:[{clientId, name, deck, ai?:true}|null, x2], actions:[{seat, clientId, action}], next?: url }`.
  An entry counts only if its `clientId` holds that seat in the merged doc (AI seat: `createdBy`),
  so a seat lost in a concurrent claim never replays its moves under the winner (schema 2).
- The engine is deterministic: every client replays `actions` through
  `applyAction` from `createGame({seed, decks})`. Only a client holding the
  active seat appends. Illegal or wrong-seat entries are skipped identically
  everywhere. The AI seat is driven by the `createdBy` client. Hotseat = one
  client holds both seats.
- `clientId` is random, kept in localStorage. URL fragment `#g=<documentId>`
  is the join link: lobby + free seat -> Join (pick deck) or Watch; full or
  started -> spectator; own seat -> resume. (Each live tab holds one stored id via a Web Lock,
  `src/net/identity.js`; opening a link switches to a free stored id that holds a seat there.) Concurrent claims: after sync,
  whoever the doc says holds the seat has it, the other becomes spectator.
- Spectators/late joiners replay instantly to the present, then animate
  live. Spectators see hand sizes only. (Hands are not cryptographically
  hidden: seed + log reveal them. Accepted for the prototype.)
- Schema mismatch: open read-only with a plain message, never write.
- Rematch creates a new doc and writes its url to `next` so others follow. If two players click
  at once, the merged `next` wins everywhere and the other doc is abandoned (its creator follows).
- Transport: automerge-repo with IndexedDB storage, BroadcastChannel (same
  browser) and a websocket relay `SYNC_URL` constant (default
  `wss://sync.automerge.org`). Must work fully offline for local modes.
  Override per page with `?sync=ws://host:port`.
- As implemented (`src/net/index.js` header documents the API): the doc also carries `mode`
  ('ai'|'hotseat'|'online') and `createdAt`. `createNet()` is async (loads the Automerge wasm,
  emitted by Vite as a relative asset). The relay adapter is attached only once an online game is
  created or a link is opened, with exponential backoff, so AI/hotseat never touch the network.
  Tabs of one browser share the localStorage clientId (= the same player). Whichever seat holder
  first replays a winner writes `status:'over'`. A replica re-replays from scratch if a merge
  reorders history it already applied (its `sync` result then has `rebuilt: true`).
  Added during integration: `createGame({ ..., seats })` copies both seats and starts `playing`
  (rematch); `openGame` first checks whether the doc is already open or saved in IndexedDB and only
  attaches the relay if the game is online or not stored locally, so reopening an AI/hotseat link never
  touches the network (asking the network before the relay is attached marks the doc unavailable and
  delays a join by ~30 s); `net.relayStatus` is `null` (no relay attached) |
  `'connecting'` | `'open'` | `'offline'`.

---

# v2: maps, two more decks, combat juice (binding; supersedes conflicts above)

## Maps (`src/engine/maps.js`, pure data + helpers)
A game is played on a map chosen at creation: `createGame({ decks, seed, map })`,
stored as `state.map` (id) and in the net doc as `map`. Field size stays
x[-24,24] z[-16,16] for all maps in v2. `MAPS[id] = { id, name, blurb,
commanders:[{x,z},{x,z}], wells:[{id,x,z,radius,type}], obstacles:[...] }`.
`state.wells` / `state.obstacles` are copied from the map at creation (the
old WELLS/OBSTACLES/COMMANDER_POS constants go away or alias the default map).
Every map is mirror-symmetric between the two players.

Obstacles come in two shapes; both block movement, placement and line of sight:
```js
{ id, shape:'circle', x, z, radius, prop }                       // set dressing, as before
{ id, shape:'wall', x1, z1, x2, z2, thickness, prop:'rampart'|'palisade'|'ruin' }  // large wall (capsule)
```
Walls are first-class in collision, LoS and pathfinding (paths go round wall
ends / through gaps; a gap narrower than a base is impassable for it).
`flying` crosses walls. Pathfinding must stay fast enough for AI games.

Maps (at least these four; tune positions by AI-vs-AI play):
- `crossroads` — the original: open field, three wells on the centre line.
- `twin_keeps` — each player starts inside a walled keep (large ramparts
  with one or two gates) holding their commander and a **home mana well**;
  the archive and one or two contested mana wells sit in the open middle.
  A secure start you sortie from; ranged fire into the keep is blocked.
- `long_wall` — a great wall splits the table between the players with two
  or three gates; wells sit at/near the gates, so fights happen at chokepoints.
- `four_corners` — wells spread wide toward the corners/flanks, few props:
  the armies have to split rather than dash to one front line.
Income rule is unchanged (a home well is just a mana well that is easy to hold).

## Decks: four total
Add two decks with commanders ("champions"), same card budget and feature
coverage as the v1 decks (guard, rush, ranged, conduit, flyer where
thematic, a wall card, two artifacts, 2+ emplacements, circle/cone/line AoE,
AP trade, apCost heavy spells, casting requirements). Original names only.
- `thornwild` (Thornwild Pact) — beasts and growth: big bodies, healing
  groves, roots that drain AP / hold units, pulls, thorn walls that hurt
  attackers, payoff for holding ground (units that did not move).
- `stormglass` (Stormglass Conclave) — storm and tide: displacement
  (push/pull into collisions), teleports, flyers, line bolts and chain
  lightning, fragile glass constructs, payoff for casting several spells a turn.
New engine ops/triggers/requirements are allowed where a theme needs them
(e.g. `notMoved` condition, `thorns` damage-on-attacked, chain selector),
kept generic and tested.
Model keys the view provides for them: thornwild: `druid` (commander),
`wolf`, `stag`, `treant`, `sporeling`, `dryad`, `hawk`, `thorn_wall`,
`grove_heart`, `briar_trap`, `relic_seedstone`, `relic_moonwell`;
stormglass: `stormcaller` (commander), `glass_golem`, `tide_adept`,
`gale_sprite`, `harpooner`, `wave_knight`, `lightning_rod`, `mist_pylon`,
`glass_wall`, `relic_tideorb`, `relic_stormvane`.
Any deck may face any deck (mirror matches allowed). The doc's seats carry the decks.

## Combat juice (view only; never affects state or replay)
- Card defs / abilities / triggers may carry `vfx`, one of: `plague fire
  shell lightning bone steam thorn water wind arcane heal blade`. The engine
  passes it through on events: `stackResolved.vfx`, `areaEffect.vfx`,
  `damageDealt.vfx`, plus `damageDealt.cause` (`'attack'|'strike'|'effect'|
  'burn'|'collision'|'fatigue'`), `damageDealt.lethal` (bool),
  `attackDeclared.ranged` (bool) and `attackDeclared.vfx` (from the
  attacker's def `attackVfx`, default `blade` melee / `shell` ranged).
- The view owns a small VFX system: pooled particles (sparks, dust, shards,
  smoke, droplets, leaves, embers), impact flashes, projectile trails and
  muzzle flashes, per-vfx area effects (expanding shockwave, plague cloud
  that lingers a beat, lightning bolts/arcs, shell arcs with explosion),
  melee wind-up -> lunge -> hit-stop -> recoil, target knockback squash,
  death shatter/crumble/dissolve by unit type, short camera shake/punch
  scaled to damage (stronger on lethal and commander hits), damage numbers
  that scale with amount, brief ground decals (scorch, splatter) that fade,
  spawn flourishes, well/artifact capture bursts, idle bob.
- Pace stays fast: a basic attack is <= ~450 ms end to end, big spells
  <= ~900 ms, everything fast-forwardable; simultaneous hits of one AoE
  play together, not one by one. Must stay smooth with 20+ units.
- Procedural WebAudio sound effects (no asset files) for hits, shots,
  spells by vfx, deaths, captures, card play, turn start; started only after
  a user click; a visible mute toggle, state remembered in localStorage.

SCHEMA_VERSION bumps (maps and decks change replays).
