// Read-only queries for UI, AI and action validation. Never mutate state.
// Errors are { code, text } (plain words for the UI); validateAction returns the text.
import { RULES } from './config.js';
import { dist, edgeDist, inField, isWall as isWallObs, segHitsObstacle } from './geometry.js';
import { getDef } from './registry.js';
import { getStats, passFilter, isStunned, byBorn, engagers, isEngaged, isMobileKind, hasStatus, entityCond } from './stats.js';
import { isFree, findFreeSpot } from './core.js';
import { hasLoS, losBlocker, pathTo, alongPath, reachableGoal } from './nav.js';
import { areaHits, formationSpots } from './effects.js';

const MAIN = ['main1', 'main2'];
const ACTIVE_PHASES = ['main1', 'combat', 'main2'];
const err = (code, text) => ({ code, text });
const finite = (p) => p && typeof p === 'object' && Number.isFinite(p.x) && Number.isFinite(p.z);
// A live entity by an id taken from an action (own keys only: 'toString' etc. are not ids).
export const live = (state, id) =>
  (typeof id === 'string' && Object.hasOwn(state.entities, id) ? state.entities[id] : null);
const validIndex = (abs, i) => Number.isInteger(i) && i >= 0 && i < (abs?.length ?? 0);
const within = (d, range) => Number.isFinite(d) && d <= range + RULES.eps;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const isCardKindPlaced = (def) => def.kind === 'unit' || def.kind === 'emplacement' || def.kind === 'artifact';

// How a placed card's position is checked: 'line' | 'radius' (see RULES.deploy).
export const deployMode = (def) => def.deploy ?? RULES.deploy[def.kind] ?? 'radius';
// Sign of "behind" for a player: player 0 deploys toward -x, player 1 toward +x.
export const backSign = (player) => (player === 0 ? -1 : 1);
// A player's live deploy line: { x, back } (legal centres satisfy (px - x) * back >= 0), or null.
export function deployLine(state, player) {
  const cmd = state.entities[state.players[player]?.commanderId];
  return cmd ? { x: cmd.x, back: backSign(player) } : null;
}
export const behindLine = (line, p) => !!line && (p.x - line.x) * line.back >= -RULES.eps;
// 'line' deploys may also go in a small ring round the commander and each conduit (so a forward
// commander can still drop a body beside itself): [{ x, z, radius }] measured to the placed centre.
export function deployRings(state, player) {
  const cmd = state.entities[state.players[player]?.commanderId];
  if (!cmd) return [];
  return [cmd, ...Object.values(state.entities).filter((e) => e.owner === player && e.id !== cmd.id &&
    getStats(state, e.id).keywords.includes('conduit')).sort(byBorn)]
    .map((o) => ({ x: o.x, z: o.z, radius: o.radius + RULES.deployRing }));
}
export const inDeployZone = (state, player, p) => behindLine(deployLine(state, player), p) ||
  deployRings(state, player).some((r) => dist(r, p) <= r.radius + RULES.eps);
const LINE_TEXT = "Deploy behind your commander's line, or within 3 spans of it or a conduit";

function findCard(state, uid) {
  if (typeof uid !== 'string') return null;
  for (const p of [state.active, 1 - state.active]) {
    const card = state.players[p].hand.find((c) => c.uid === uid);
    if (card) return { card, player: p };
  }
  return null;
}

// Who controls a cast/ability source, where its ranges are measured from, its specs.
function sourceInfo(state, src) {
  if (typeof src === 'string') {
    const f = findCard(state, src);
    if (!f) return null;
    const def = getDef(f.card.defId);
    const cmd = state.entities[state.players[f.player].commanderId];
    const deploy = isCardKindPlaced(def) ? deployMode(def) : null;
    const specs = deploy
      ? [{ type: 'point', placement: true, deploy, range: deploy === 'radius' ? RULES.deployRange : null,
        radius: def.stats?.radius ?? RULES.defaultRadius }]
      : def.targets || [];
    const origins = (spec) => {
      if (!cmd) return [];
      if (spec?.origin !== 'conduit' || spec.placement) return [cmd];
      return [cmd, ...Object.values(state.entities).filter((e) => e.owner === f.player && e.id !== cmd.id &&
        getStats(state, e.id).keywords.includes('conduit')).sort(byBorn)];
    };
    return { controller: f.player, origin: cmd, origins, specs, def, card: f.card, effects: def.effects };
  }
  const e = src && live(state, src.unitId);
  const abs = e && getDef(e.defId).abilities;
  if (!e || !validIndex(abs, src.index)) return null;
  const ab = abs[src.index];
  return { controller: e.owner, origin: e, origins: () => [e], specs: ab.targets || [], ability: ab, entity: e, effects: ab.effects };
}

export function getTargetSpec(state, src) {
  return sourceInfo(state, src)?.specs ?? [];
}

// ---- target validation ----

function condError(state, info, spec, t, e) {
  const conds = spec.cond == null ? [] : [].concat(spec.cond);
  for (const c of conds) {
    if (c === 'damaged') {
      if (!e || e.kind === 'artifact' || e.hp >= getStats(state, e.id).maxHp) return err('cond', 'Pick a damaged unit');
    } else if (c === 'engaged') {
      if (!e || !isEngaged(state, e)) return err('cond', 'Pick an engaged unit');
    } else if (c === 'notMoved') {
      if (!e || !entityCond(state, e, c)) return err('cond', 'Pick a unit that has not moved this turn');
    } else if (c === 'rooted') {
      if (!e || !entityCond(state, e, c)) return err('cond', 'Pick a rooted unit');
    } else if (c && c.nearAllyKind) {
      const p = e || { x: t.x, z: t.z, radius: 0 };
      const ok = Object.values(state.entities).some((a) => a.owner === info.controller && a.kind === c.nearAllyKind &&
        a.id !== p.id && within(edgeDist(a, p), c.within ?? 0));
      if (!ok) return err('cond', `Must be within ${c.within ?? 0} spans of your ${c.nearAllyKind}`);
    }
  }
  return null;
}

// Origins (commander / conduits / the ability's entity) that can reach a target, nearest first.
function reachingOrigins(state, info, spec, t, e) {
  const unit = spec.type === 'unit';
  const los = spec.los ?? unit;
  const res = { inRange: false, ok: [] };
  for (const o of info.origins(spec)) {
    const d = unit ? edgeDist(o, e) : dist(o, t) - o.radius;
    if (spec.range != null && !within(d, spec.range)) continue;
    res.inRange = true;
    if (los && o.id !== e?.id && !hasLoS(state, o, unit ? e : t)) continue;
    res.ok.push({ o, d });
  }
  res.ok.sort((a, b) => a.d - b.d || a.o.born - b.o.born);
  return res;
}

export function targetError(state, src, i, target) {
  const info = sourceInfo(state, src);
  if (!info) return err('source', 'Nothing to target with');
  const spec = info.specs[i];
  if (!spec) return err('spec', 'No target needed here');
  if (!target || typeof target !== 'object') return err('target', 'Pick a target');
  if (spec.type === 'unit') {
    if ('x' in target || 'z' in target) return err('target', 'Pick a unit');
    const e = live(state, target.id);
    if (!e) return err('target', 'Pick a unit');
    if (e.kind === 'artifact' && spec.kind !== 'artifact') return err('kind', 'Artifacts cannot be targeted');
    if (!passFilter(e, spec.filter || 'any', info.controller)) return err('filter', spec.filter === 'enemy' ? 'Pick an enemy' : 'Pick an ally');
    if (spec.kind && e.kind !== spec.kind) return err('kind', `Pick a${/^[aeiou]/.test(spec.kind) ? 'n' : ''} ${spec.kind}`);
    const c = condError(state, info, spec, target, e);
    if (c) return c;
    const r = reachingOrigins(state, info, spec, target, e);
    if (!r.inRange) return err('range', 'Out of range');
    return r.ok.length ? null : err('los', 'No line of sight');
  }
  if (spec.type === 'point') {
    if ('id' in target || !finite(target) || !inField(target.x, target.z)) return err('target', 'Pick a point on the field');
    if (spec.facing) return null;
    const c = condError(state, info, spec, target, null);
    if (c) return c;
    const r = reachingOrigins(state, info, spec, target, null);
    if (!r.inRange) return err('range', spec.placement ? `Too far: must be within ${spec.range} spans of your commander` : 'Out of range');
    if (!r.ok.length) return err('los', 'No line of sight');
    if (spec.deploy === 'line' && !inDeployZone(state, info.controller, target)) return err('line', LINE_TEXT);
    if (spec.placement && !isFree(state, target.x, target.z, spec.radius)) return err('blocked', 'That spot is occupied');
    return null;
  }
  return err('spec', 'Unknown target type');
}

export const isValidTarget = (state, src, i, target) => !targetError(state, src, i, target);

function targetsError(state, src, targets) {
  const specs = getTargetSpec(state, src);
  if (!Array.isArray(targets) || targets.length !== specs.length) return err('targets', `Expected ${plural(specs.length, 'target')}`);
  for (let i = 0; i < specs.length; i++) {
    const e = targetError(state, src, i, targets[i]);
    if (e) return e;
  }
  // a wall (line formation) needs room for at least one segment
  const segs = previewSummon(state, src, targets);
  if (segs.length > 1 && !segs.some((g) => g.valid)) return err('blocked', NO_ROOM);
  return null;
}
const NO_ROOM = 'No room there: every segment is blocked';

// The commander or conduit a cast goes through: nearest origin that reaches the first target.
export function getCastOrigin(state, src, targets = []) {
  const info = sourceInfo(state, src);
  if (!info) return null;
  const spec = info.specs[0], t = targets[0];
  if (spec && t && !spec.facing) {
    const e = spec.type === 'unit' ? live(state, t.id) : null;
    const best = reachingOrigins(state, info, spec, t, e).ok[0];
    if (best) return best.o.id;
  }
  return info.origin?.id ?? null;
}

// ---- casting ----

function requiresError(state, player, reqs) {
  const pl = state.players[player];
  const cmd = state.entities[pl.commanderId];
  for (const r of reqs || []) {
    if (r.type === 'commanderNotEngaged') {
      if (!cmd || isEngaged(state, cmd)) return err('engaged', 'Your commander is engaged');
    } else if (r.type === 'allyDiedThisTurn') {
      if (!pl.lostThisTurn) return err('allyDied', 'Needs an ally to have died this turn');
    } else if (r.type === 'controls') {
      const n = Object.values(state.entities).filter((e) => e.owner === player &&
        (r.kind ? e.kind === r.kind : e.kind === 'unit') && (!r.defId || e.defId === r.defId)).length;
      if (n < (r.min ?? 1)) return err('controls', `Needs ${plural(r.min ?? 1, r.kind || 'unit')} on the field`);
    } else if (r.type === 'wellsHeld') {
      if (state.wells.filter((w) => w.owner === player).length < (r.min ?? 1)) return err('wells', `Needs ${plural(r.min ?? 1, 'well')} held`);
    } else if (r.type === 'phase') {
      if (state.phase !== r.phase) return err('phase', `Only in ${r.phase}`);
    }
  }
  return null;
}

export function castError(state, uid) {
  if (state.winner !== null) return err('over', 'The game is over');
  const pl = state.players[state.active];
  const card = typeof uid === 'string' ? pl.hand.find((c) => c.uid === uid) : null;
  if (!card) return err('hand', 'That card is not in your hand');
  if (!MAIN.includes(state.phase)) return err('phase', 'Cards are cast in a main phase');
  const def = getDef(card.defId);
  if (def.cost > pl.mana) return err('mana', `Needs ${def.cost} mana`);
  const cmd = state.entities[pl.commanderId];
  if (def.apCost && (!cmd || cmd.ap < def.apCost)) return err('ap', `Your commander needs ${def.apCost} AP`);
  return requiresError(state, state.active, def.requires);
}

export const canCast = (state, uid) => !castError(state, uid);

// ---- abilities ----

export const abilityApCost = (e, ab) => (e.kind === 'artifact' ? 0 : ab.ap ?? RULES.abilityAp);

export function abilityError(state, unitId, index) {
  if (state.winner !== null) return err('over', 'The game is over');
  if (!ACTIVE_PHASES.includes(state.phase)) return err('phase', 'Wrong phase');
  const e = live(state, unitId);
  if (!e || e.owner !== state.active) return err('owner', 'Not your unit');
  const abs = getDef(e.defId).abilities;
  if (!validIndex(abs, index)) return err('ability', 'No such ability');
  const ab = abs[index];
  if (ab.oncePerTurn && e.usedAbilities.includes(index)) return err('used', 'Already used this turn');
  if ((ab.cost ?? 0) > state.players[state.active].mana) return err('mana', `Needs ${ab.cost} mana`);
  const ap = abilityApCost(e, ab);
  if (e.ap < ap) return err('ap', isStunned(e) ? 'Stunned' : `Needs ${ap} AP`);
  return requiresError(state, state.active, ab.requires);
}

export const canUseAbility = (state, unitId, index) => !abilityError(state, unitId, index);

// ---- movement ----

export const moveApCost = (state, e) => RULES.moveAp + (isEngaged(state, e) ? RULES.engagedMoveAp : 0);

function movePreError(state, unitId) {
  if (state.winner !== null) return err('over', 'The game is over');
  if (state.phase !== 'combat') return err('phase', 'Units move in combat');
  const e = live(state, unitId);
  if (!e || e.owner !== state.active) return err('owner', 'Not your unit');
  if (!isMobileKind(e)) return err('immobile', 'This cannot move');
  if (getStats(state, unitId).move <= 0) return err('immobile', 'This cannot move');
  if (hasStatus(e, 'root')) return err('rooted', 'Rooted: cannot move this turn');
  const cost = moveApCost(state, e);
  if (e.ap < cost) return err('ap', isStunned(e) ? 'Stunned' : cost > RULES.moveAp ? `Engaged: moving needs ${cost} AP` : 'No AP left');
  return null;
}

export function getMoveInfo(state, unitId) {
  const e = live(state, unitId);
  const s = e ? getStats(state, unitId) : null;
  return { canMove: !movePreError(state, unitId), maxDist: s ? s.move : 0, apCost: e ? moveApCost(state, e) : 0 };
}

export { pathTo };

// Geometry + budget legality of a destination (ignores phase and AP).
export function isValidMove(state, unitId, to) {
  const e = live(state, unitId);
  if (!e || !finite(to) || !isMobileKind(e)) return false;
  if (dist(e, to) < 1e-3 || !isFree(state, to.x, to.z, e.radius, e.id)) return false;
  const p = pathTo(state, unitId, to);
  return !!p && p.length <= getStats(state, unitId).move + RULES.eps;
}

// Furthest legal point toward a click: walk the move budget along the shortest
// path to it (clicking an enemy or obstacle walks up to it), backing off friendly bases.
export function clampMove(state, unitId, to) {
  const e = live(state, unitId);
  if (!e || !finite(to) || !isMobileKind(e)) return null;
  const move = getStats(state, unitId).move;
  if (move <= 0) return null;
  if (isValidMove(state, unitId, to)) return { x: to.x, z: to.z };
  const ok = (p) => dist(e, p) >= 1e-3 && isFree(state, p.x, p.z, e.radius, e.id);
  const P = pathTo(state, unitId, reachableGoal(state, unitId, to));
  if (P) {
    for (let d = Math.min(move, P.length); d > 0.01; d -= 0.1) {
      const p = alongPath(P.path, d);
      if (ok(p)) return p;
    }
    return null;
  }
  const L = dist(e, to);
  if (L < 1e-3) return null;
  const ux = (to.x - e.x) / L, uz = (to.z - e.z) / L;
  for (let d = Math.min(L, move); d > 0.01; d -= 0.25) {
    const p = { x: e.x + ux * d, z: e.z + uz * d };
    if (isValidMove(state, unitId, p)) return p;
  }
  return null;
}

// ---- attacks ----

function attackPreError(state, unitId) {
  if (state.winner !== null) return err('over', 'The game is over');
  if (state.phase !== 'combat') return err('phase', 'Units attack in combat');
  const a = live(state, unitId);
  if (!a || a.owner !== state.active) return err('owner', 'Not your unit');
  if (!isMobileKind(a)) return err('noAttack', 'This cannot attack');
  if (getStats(state, unitId).atk <= 0) return err('noAttack', 'This cannot attack');
  if (a.ap < RULES.attackAp) return err('ap', isStunned(a) ? 'Stunned' : 'No AP left');
  return null;
}

// Range, LoS (beyond melee) and engagement; no guard rule.
function reachError(state, a, t) {
  if (!t || t.owner === a.owner) return err('target', 'Pick an enemy');
  if (t.kind === 'artifact') return err('target', 'Artifacts cannot be attacked');
  const d = edgeDist(a, t);
  // Anything in melee reach (= engagement distance) can be hit, so two engaged fighters can always trade blows.
  if (!within(d, Math.max(getStats(state, a.id).range, RULES.meleeRange))) return err('range', 'Out of range \u2014 move closer');
  // Melee needs no LoS past props and blockers, but never reaches through a map wall.
  const blk = d > RULES.meleeRange + RULES.eps ? losBlocker(state, a, t) : state.obstacles.find((o) => isWallObs(o) && segHitsObstacle(a, t, o));
  if (blk) return err('los', `No line of sight: ${blk.defId ? `${getDef(blk.defId)?.name || 'a blocker'} is` : isWallObs(blk) ? 'a wall is' : 'an obstacle is'} in the way`);
  const eng = engagers(state, a);
  if (eng.length && !eng.includes(t)) return err('engaged', 'Engaged: can only attack adjacent fighters');
  return null;
}

export function attackError(state, unitId, targetId) {
  const pre = attackPreError(state, unitId);
  if (pre) return pre;
  const a = live(state, unitId), t = live(state, targetId);
  const r = reachError(state, a, t);
  if (r) return r;
  if (!getStats(state, t.id).keywords.includes('guard')) {
    const guarded = Object.values(state.entities).some((g) => g.owner === t.owner && g.id !== t.id &&
      edgeDist(g, t) <= RULES.guardRadius + RULES.eps && getStats(state, g.id).keywords.includes('guard') && !reachError(state, a, g));
    if (guarded) return err('guard', 'A guard must be attacked first');
  }
  return null;
}

export function getAttackTargets(state, unitId) {
  if (attackPreError(state, unitId)) return [];
  return Object.values(state.entities).sort(byBorn)
    .filter((t) => !attackError(state, unitId, t.id)).map((t) => t.id);
}

// ---- previews ----

// Find the effect selector that uses `area` (same AreaSpec) to learn its filter.
function areaSelector(effects, area) {
  const key = JSON.stringify(area);
  const walk = (v) => {
    if (!v || typeof v !== 'object') return null;
    if (v.area && JSON.stringify(v.area) === key) return v;
    for (const k of Object.keys(v)) { const f = walk(v[k]); if (f) return f; }
    return null;
  };
  return walk(effects);
}

// Who an AoE would hit (cone/line need LoS from the origin). Pass `src` (card uid
// or {unitId,index}) to apply the effect's own filter/excludeSelf; without it
// every entity in the area counts.
export function previewArea(state, area, origin, point, src = null) {
  const o = area.shape === 'circle' ? point : origin;
  const info = src != null ? sourceInfo(state, src) : null;
  const sel = info?.effects ? areaSelector(info.effects, area) : null;
  if (!sel) return areaHits(state, area, o, point).map((e) => e.id);
  const exclude = sel.excludeSelf || area.shape !== 'circle' ? [origin?.id, info.origin?.id] : [];
  return areaHits(state, area, o, point, { filter: sel.filter || 'all', controller: info.controller, exclude, kind: sel.kind }).map((e) => e.id);
}

// Where a summon would put things: [{x,z,radius,valid}]. Works with partial
// targets (a wall before its facing point is chosen faces the enemy side).
export function previewSummon(state, src, targets = []) {
  const info = sourceInfo(state, src);
  if (!info) return [];
  if (info.def && isCardKindPlaced(info.def)) {
    const t = targets[0], r = info.specs[0].radius;
    return finite(t) ? [{ x: t.x, z: t.z, radius: r, valid: !targetError(state, src, 0, t) }] : [];
  }
  const pick = (sel) => (sel && typeof sel === 'object' && 'chosen' in sel && finite(targets[sel.chosen]) ? targets[sel.chosen] : null);
  const out = [];
  for (const fx of info.effects || []) {
    if ((fx.op ?? fx.type) !== 'summon') continue;
    const p = pick(fx.at);
    if (!p) continue;
    if (fx.formation === 'line') out.push(...formationSpots(state, fx, p, pick(fx.toward), info.controller));
    else {
      const r = getDef(fx.unit).stats?.radius ?? RULES.defaultRadius;
      for (let i = 0; i < (fx.count ?? 1); i++) out.push({ x: p.x, z: p.z, radius: r, valid: !!findFreeSpot(state, p, r, fx.spread, null, RULES.summonRings) });
    }
  }
  return out;
}

// ---- validation ----

export function actionError(state, a) {
  if (!a || typeof a !== 'object') return err('bad', 'Bad action');
  if (state.winner !== null) return err('over', 'The game is over');
  switch (a.type) {
    case 'nextPhase':
    case 'endTurn':
      return ACTIVE_PHASES.includes(state.phase) ? null : err('phase', 'Wrong phase');
    case 'cast':
      return castError(state, a.cardUid) || targetsError(state, a.cardUid, a.targets ?? []);
    case 'ability': {
      const src = { unitId: a.unitId, index: a.index };
      return abilityError(state, a.unitId, a.index) || targetsError(state, src, a.targets ?? []);
    }
    case 'move':
      return movePreError(state, a.unitId) || (isValidMove(state, a.unitId, a.to) ? null : err('destination', 'Cannot reach that spot'));
    case 'attack':
      return attackError(state, a.unitId, a.targetId);
    default:
      return err('bad', 'Unknown action type');
  }
}

export const validateAction = (state, a) => actionError(state, a)?.text ?? null;

// ---- coarse action enumeration for the AI ----

function candidateTargets(state, src, i) {
  const spec = getTargetSpec(state, src)[i];
  const info = sourceInfo(state, src);
  const ok = (t) => isValidTarget(state, src, i, t);
  if (spec.type === 'unit') return Object.values(state.entities).sort(byBorn).map((e) => ({ id: e.id })).filter(ok);
  const pts = [];
  if (spec.placement && spec.deploy === 'line') {
    // a coarse grid of the legal half of the field, nearest the commander first
    const o = info.origin, line = deployLine(state, info.controller), grid = [];
    for (const back of [0, 2, 5, 9]) for (let z = -14; z <= 14; z += 2) grid.push({ x: line.x + line.back * back, z: z + (o.z % 2) });
    for (const r of deployRings(state, info.controller)) for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2; grid.push({ x: r.x + Math.cos(a) * (r.radius - 0.2), z: r.z + Math.sin(a) * (r.radius - 0.2) });
    }
    pts.push(...grid.sort((a, b) => dist(a, o) - dist(b, o)));
  } else if (spec.placement) {
    const o = info.origin;
    for (const f of [0.35, 0.7, 1]) for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2, r = o.radius + spec.radius + (spec.range - spec.radius) * f;
      pts.push({ x: o.x + Math.cos(a) * r, z: o.z + Math.sin(a) * r });
    }
  } else if (spec.facing) {
    const foe = state.entities[state.players[1 - info.controller].commanderId];
    if (foe) pts.push({ x: foe.x, z: foe.z });
    pts.push({ x: 0, z: 0 }, { x: 0, z: 15 }, { x: 0, z: -15 });
  } else {
    for (const e of Object.values(state.entities).sort(byBorn)) pts.push({ x: e.x, z: e.z });
    for (const w of state.wells) pts.push({ x: w.x, z: w.z });
    for (let x = -22; x <= 22; x += 4) for (let z = -14; z <= 14; z += 4) pts.push({ x, z });
    for (const o of info.origins(spec)) for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2, r = o.radius + Math.min(spec.range ?? 6, 6) * 0.8;
      pts.push({ x: o.x + Math.cos(a) * r, z: o.z + Math.sin(a) * r });
    }
  }
  return pts.filter(ok).slice(0, spec.facing ? 2 : 16);
}

function targetCombos(state, src) {
  const n = getTargetSpec(state, src).length;
  let combos = [[]];
  for (let i = 0; i < n; i++) {
    const cands = candidateTargets(state, src, i);
    combos = combos.flatMap((c) => cands.map((t) => [...c, t]));
    if (i === n - 1 && n > 1) combos = combos.filter((t) => !targetsError(state, src, t));   // e.g. a wall with no room
    combos = combos.slice(0, 24);
  }
  return combos;
}

export function listLegalActions(state) {
  if (state.winner !== null) return [];
  const out = [{ type: 'nextPhase' }, { type: 'endTurn' }];
  const pl = state.players[state.active];
  if (MAIN.includes(state.phase)) {
    for (const c of pl.hand) {
      if (!canCast(state, c.uid)) continue;
      for (const targets of targetCombos(state, c.uid)) out.push({ type: 'cast', cardUid: c.uid, targets });
    }
  }
  const own = Object.values(state.entities).filter((e) => e.owner === state.active).sort(byBorn);
  for (const e of own) {
    (getDef(e.defId).abilities || []).forEach((_, index) => {
      if (!canUseAbility(state, e.id, index)) return;
      for (const targets of targetCombos(state, { unitId: e.id, index })) out.push({ type: 'ability', unitId: e.id, index, targets });
    });
    if (state.phase !== 'combat') continue;
    for (const targetId of getAttackTargets(state, e.id)) out.push({ type: 'attack', unitId: e.id, targetId });
    if (movePreError(state, e.id)) continue;
    const move = getStats(state, e.id).move;
    const aims = [...state.wells];
    const foes = Object.values(state.entities).filter((o) => o.owner !== e.owner);
    if (foes.length) aims.push(foes.reduce((b, o) => (dist(e, o) < dist(e, b) ? o : b)));
    for (let k = 0; k < 12; k++) for (const f of [1, 0.5]) {
      const a = (k / 12) * Math.PI * 2;
      aims.push({ x: e.x + Math.cos(a) * move * f, z: e.z + Math.sin(a) * move * f });
    }
    const seen = new Set();
    for (const aim of aims) {
      const to = clampMove(state, e.id, { x: aim.x, z: aim.z });
      if (!to) continue;
      const key = `${to.x.toFixed(1)},${to.z.toFixed(1)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ type: 'move', unitId: e.id, to });
    }
  }
  return out;
}
