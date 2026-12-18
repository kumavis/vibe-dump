// Read-only queries for UI, AI and action validation. Never mutate state.
import { RULES } from './config.js';
import { dist, edgeDist, inField, inArea, pathClear } from './geometry.js';
import { getDef } from './registry.js';
import { getStats, passFilter, isStunned, byBorn } from './stats.js';
import { isFree } from './core.js';

const MAIN = ['main1', 'main2'];
const ACTIVE_PHASES = ['main1', 'combat', 'main2'];
const finite = (p) => p && Number.isFinite(p.x) && Number.isFinite(p.z);
// A live entity by an id taken from an action (own keys only: 'toString' etc. are not ids).
export const live = (state, id) =>
  (typeof id === 'string' && Object.hasOwn(state.entities, id) ? state.entities[id] : null);
const validIndex = (abs, i) => Number.isInteger(i) && i >= 0 && i < (abs?.length ?? 0);
const within = (d, range) => Number.isFinite(d) && d <= range + RULES.eps;

function findCard(state, uid) {
  for (const p of [state.active, 1 - state.active]) {
    const card = state.players[p].hand.find((c) => c.uid === uid);
    if (card) return { card, player: p };
  }
  return null;
}

// Who controls a cast/ability source, where ranges are measured from, its specs.
function sourceInfo(state, src) {
  if (typeof src === 'string') {
    const f = findCard(state, src);
    if (!f) return null;
    const def = getDef(f.card.defId);
    const origin = state.entities[state.players[f.player].commanderId];
    const specs = def.kind === 'unit' || def.kind === 'emplacement'
      ? [{ type: 'point', range: RULES.deployRange, placement: true, radius: def.stats?.radius ?? RULES.defaultRadius }]
      : def.targets || [];
    return { controller: f.player, origin, specs, def, card: f.card };
  }
  const e = src && live(state, src.unitId);
  const abs = e && getDef(e.defId).abilities;
  if (!e || !validIndex(abs, src.index)) return null;
  const ab = abs[src.index];
  return { controller: e.owner, origin: e, specs: ab.targets || [], ability: ab, entity: e };
}

export function getTargetSpec(state, src) {
  return sourceInfo(state, src)?.specs ?? [];
}

export function isValidTarget(state, src, i, target) {
  const info = sourceInfo(state, src);
  const spec = info?.specs[i];
  if (!spec || !target || !info.origin) return false;
  if (spec.type === 'unit') {
    if ('x' in target || 'z' in target) return false;
    const e = live(state, target.id);
    if (!e || !passFilter(e, spec.filter || 'any', info.controller)) return false;
    if (spec.kind && e.kind !== spec.kind) return false;
    return spec.range == null || within(edgeDist(info.origin, e), spec.range);
  }
  if (spec.type === 'point') {
    if ('id' in target || !finite(target) || !inField(target.x, target.z)) return false;
    if (spec.range != null && !within(dist(info.origin, target) - info.origin.radius, spec.range)) return false;
    return !spec.placement || isFree(state, target.x, target.z, spec.radius);
  }
  return false;
}

function targetsError(state, src, targets) {
  const specs = getTargetSpec(state, src);
  if (!Array.isArray(targets) || targets.length !== specs.length) return `expected ${specs.length} target(s)`;
  for (let i = 0; i < specs.length; i++) if (!isValidTarget(state, src, i, targets[i])) return `invalid target ${i}`;
  return null;
}

function castPreError(state, uid) {
  if (state.winner !== null) return 'game over';
  if (!MAIN.includes(state.phase)) return 'can only cast in a main phase';
  const card = state.players[state.active].hand.find((c) => c.uid === uid);
  if (!card) return 'card not in hand';
  if (getDef(card.defId).cost > state.players[state.active].mana) return 'not enough mana';
  return null;
}

export const canCast = (state, uid) => !castPreError(state, uid);

function abilityPreError(state, unitId, index) {
  if (state.winner !== null) return 'game over';
  if (!ACTIVE_PHASES.includes(state.phase)) return 'wrong phase';
  const e = live(state, unitId);
  if (!e || e.owner !== state.active) return 'not your unit';
  const abs = getDef(e.defId).abilities;
  if (!validIndex(abs, index)) return 'no such ability';
  const ab = abs[index];
  if (e.abilityUsed.includes(index)) return 'ability already used this turn';
  if (isStunned(e)) return 'stunned';
  if ((ab.cost ?? 0) > state.players[state.active].mana) return 'not enough mana';
  return null;
}

export const canUseAbility = (state, unitId, index) => !abilityPreError(state, unitId, index);

function movePreError(state, unitId) {
  if (state.winner !== null) return 'game over';
  if (state.phase !== 'combat') return 'can only move in combat';
  const e = live(state, unitId);
  if (!e || e.owner !== state.active) return 'not your unit';
  if (e.kind === 'emplacement') return 'emplacements cannot move';
  if (e.moved) return 'already moved';
  const s = getStats(state, unitId);
  if (e.summoningSick && !s.keywords.includes('rush')) return 'summoning sick';
  if (isStunned(e)) return 'stunned';
  if (s.move <= 0) return 'cannot move';
  return null;
}

export function getMoveInfo(state, unitId) {
  const s = live(state, unitId) ? getStats(state, unitId) : null;
  return { canMove: !movePreError(state, unitId), maxDist: s ? s.move : 0 };
}

// Geometry-only legality of a destination (ignores phase/moved flags).
export function isValidMove(state, unitId, to) {
  const e = live(state, unitId);
  if (!e || !finite(to)) return false;
  const s = getStats(state, unitId);
  const d = dist(e, to);
  if (d < 1e-3 || d > s.move + RULES.eps) return false;
  if (!isFree(state, to.x, to.z, e.radius, e.id)) return false;
  if (s.keywords.includes('flying')) return true;
  const blockers = [...state.obstacles, ...Object.values(state.entities).filter((o) => o.owner !== e.owner)];
  return pathClear(e, to, e.radius, blockers);
}

export function clampMove(state, unitId, to) {
  const e = live(state, unitId);
  if (!e || !finite(to)) return null;
  const move = getStats(state, unitId).move;
  const L = dist(e, to);
  if (L < 1e-3) return null;
  const ux = (to.x - e.x) / L, uz = (to.z - e.z) / L;
  for (let d = Math.min(L, move); d > 0.01; d -= 0.05) {
    const p = { x: e.x + ux * d, z: e.z + uz * d };
    if (isValidMove(state, unitId, p)) return p;
  }
  return null;
}

function attackPreError(state, unitId) {
  if (state.winner !== null) return 'game over';
  if (state.phase !== 'combat') return 'can only attack in combat';
  const a = live(state, unitId);
  if (!a || a.owner !== state.active) return 'not your unit';
  if (a.kind === 'emplacement') return 'emplacements cannot attack';
  if (a.attacked) return 'already attacked';
  const s = getStats(state, unitId);
  if (a.summoningSick && !s.keywords.includes('rush')) return 'summoning sick';
  if (isStunned(a)) return 'stunned';
  if (s.atk <= 0) return 'no attack';
  return null;
}

function attackError(state, unitId, targetId) {
  const pre = attackPreError(state, unitId);
  if (pre) return pre;
  const a = live(state, unitId), t = live(state, targetId);
  if (!t || t.owner === a.owner) return 'invalid target';
  if (!within(edgeDist(a, t), getStats(state, unitId).range)) return 'out of range';
  const guarded = Object.values(state.entities).some((g) => g.owner !== a.owner &&
    getStats(state, g.id).keywords.includes('guard') && edgeDist(a, g) <= RULES.guardRadius + RULES.eps);
  if (guarded && !getStats(state, targetId).keywords.includes('guard')) return 'must attack a guard';
  return null;
}

export function getAttackTargets(state, unitId) {
  if (attackPreError(state, unitId)) return [];
  return Object.values(state.entities).sort(byBorn)
    .filter((t) => !attackError(state, unitId, t.id)).map((t) => t.id);
}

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

// Who an AoE would hit. Pass `src` (card uid or {unitId,index}) to apply the
// effect's own filter/excludeSelf; without it every entity in the area counts.
export function previewArea(state, area, origin, point, src = null) {
  const o = area.shape === 'circle' ? point : origin;
  const info = src != null ? sourceInfo(state, src) : null;
  const effects = info ? (info.ability ?? info.def)?.effects : null;
  const sel = effects ? areaSelector(effects, area) : null;
  return Object.values(state.entities).sort(byBorn)
    .filter((e) => !sel || passFilter(e, sel.filter || 'all', info.controller))
    .filter((e) => !sel || !(sel.excludeSelf || area.shape !== 'circle') || e.id !== info.origin?.id)
    .filter((e) => inArea(area, o, point, e, e.radius)).map((e) => e.id);
}

export function validateAction(state, a) {
  if (!a || typeof a !== 'object') return 'bad action';
  if (state.winner !== null) return 'game over';
  switch (a.type) {
    case 'nextPhase':
    case 'endTurn':
      return ACTIVE_PHASES.includes(state.phase) ? null : 'wrong phase';
    case 'cast':
      return castPreError(state, a.cardUid) || targetsError(state, a.cardUid, a.targets ?? []);
    case 'ability': {
      const src = { unitId: a.unitId, index: a.index };
      return abilityPreError(state, a.unitId, a.index) || targetsError(state, src, a.targets ?? []);
    }
    case 'move':
      return movePreError(state, a.unitId) || (isValidMove(state, a.unitId, a.to) ? null : 'illegal destination');
    case 'attack':
      return attackError(state, a.unitId, a.targetId);
    default:
      return 'unknown action type';
  }
}

// ---- coarse action enumeration for the AI ----

function candidateTargets(state, src, i) {
  const spec = getTargetSpec(state, src)[i];
  const info = sourceInfo(state, src);
  const ok = (t) => isValidTarget(state, src, i, t);
  if (spec.type === 'unit') return Object.values(state.entities).sort(byBorn).map((e) => ({ id: e.id })).filter(ok);
  const pts = [];
  if (spec.placement) {
    const o = info.origin;
    for (const f of [0.35, 0.7, 1]) for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2, r = o.radius + spec.radius + (RULES.deployRange - spec.radius) * f;
      pts.push({ x: o.x + Math.cos(a) * r, z: o.z + Math.sin(a) * r });
    }
  } else {
    for (const e of Object.values(state.entities).sort(byBorn)) pts.push({ x: e.x, z: e.z });
    for (const w of state.wells) pts.push({ x: w.x, z: w.z });
    for (let x = -22; x <= 22; x += 4) for (let z = -14; z <= 14; z += 4) pts.push({ x, z });
  }
  return pts.filter(ok).slice(0, 16);
}

function targetCombos(state, src) {
  const n = getTargetSpec(state, src).length;
  let combos = [[]];
  for (let i = 0; i < n; i++) {
    const cands = candidateTargets(state, src, i);
    combos = combos.flatMap((c) => cands.map((t) => [...c, t])).slice(0, 24);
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
