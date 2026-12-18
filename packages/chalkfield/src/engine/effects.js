// Effect DSL interpreter: selectors + ops. `ec` (effect context) is
// { controller, selfId, originId, targets, event:{on,targetId,sourceId}|null, areaKeys:Set, vfx }.
// `vfx` (view-only key from the card/ability/trigger) rides along on areaEffect/damageDealt events.
// For spells selfId is the caster's commander and originId the commander or
// conduit the spell was cast through (cone/line apex). Each effect resolves its
// selector once and applies to all targets as a batch in age order; targets
// that died earlier in the same stack item (hp <= 0) or vanished are skipped.
import { RULES } from './config.js';
import { aimAngle, dist, edgeDist, inArea, inField } from './geometry.js';
import { getDef } from './registry.js';
import { getEnt, getStats, passFilter, byBorn, isMobileKind, condsOk } from './stats.js';
import { emit, dealDamage, drawCards, findFreeSpot, isFree, spawnEntity, setMana } from './core.js';
import { hasLoS } from './nav.js';

const one = (e) => (e ? [e] : []);
export const alive = (state, e) => !!e?.id && state.entities[e.id] === e && (e.kind === 'artifact' ? !e.destroyed : e.hp > 0);
// Area / `all` selectors skip artifacts unless they ask for kind 'artifact'.
const kindOk = (e, kind) => (kind ? e.kind === kind : e.kind !== 'artifact');

// Resolve a selector to entities (possibly dead snapshots) and/or {x,z} points.
function resolve(state, ctx, sel, ec) {
  if (sel == null) return [];
  if (sel === 'self' || sel === 'source') return one(getEnt(state, ec.selfId));
  if (sel === 'eventTarget') return one(getEnt(state, ec.event?.targetId));
  if (sel === 'eventSource') return one(getEnt(state, ec.event?.sourceId));
  if (typeof sel !== 'object') throw new Error('bad selector ' + JSON.stringify(sel));
  if ('chosen' in sel) {
    const t = ec.targets?.[sel.chosen];
    if (!t) return [];
    return t.id != null ? one(getEnt(state, t.id)) : [{ x: t.x, z: t.z }];
  }
  if (sel.all) {
    return Object.values(state.entities)
      .filter((e) => passFilter(e, sel.all, ec.controller) && kindOk(e, sel.kind) && condsOk(state, e, sel.cond))
      .filter((e) => !(sel.excludeSelf && e.id === ec.selfId))
      .sort(byBorn);
  }
  if (sel.chain) return chainHits(state, ctx, sel, ec);
  if (sel.area) {
    const area = sel.area;
    const at = resolve(state, ctx, sel.at ?? 'self', ec)[0];
    if (!at) return [];
    const src = getEnt(state, ec.originId ?? ec.selfId) || at;
    const origin = area.shape === 'circle' ? at : src;
    const dir = area.shape === 'circle' ? 0 : aimAngle(origin, at);
    const ev = { type: 'areaEffect', shape: area.shape, x: origin.x, z: origin.z, dir, tint: area.tint ?? null, owner: ec.controller, vfx: area.vfx ?? ec.vfx ?? null };
    if (area.shape === 'circle') ev.radius = area.radius;
    else if (area.shape === 'cone') Object.assign(ev, { angle: area.angle, length: area.length });
    else Object.assign(ev, { length: area.length, width: area.width });
    const key = JSON.stringify(ev);
    if (!ec.areaKeys.has(key)) { ec.areaKeys.add(key); emit(state, ctx, ev); }
    return areaHits(state, area, origin, at, { filter: sel.filter || 'all', controller: ec.controller,
      exclude: sel.excludeSelf || area.shape !== 'circle' ? [ec.selfId, src.id] : [], kind: sel.kind })
      .filter((e) => condsOk(state, e, sel.cond));
  }
  throw new Error('bad selector ' + JSON.stringify(sel));
}

// Chain selector `{ chain: n, from: Selector, range, filter?, kind? }`: starts at `from` (an entity
// or point; an entity that passes the filter is the first hit), then repeatedly jumps to the nearest
// entity not hit yet that passes the filter and is within `range` spans (edge to edge) of the last
// one hit (of the start for the first jump) until n are hit. No LoS needed. Ties: oldest first.
// Each jump emits a thin 'line' areaEffect (view only) from the last point to the new hit.
function chainHits(state, ctx, sel, ec) {
  const start = resolve(state, ctx, sel.from ?? 'self', ec)[0];
  if (!start) return [];
  const filter = sel.filter || 'enemy';
  const ok = (e) => alive(state, e) && kindOk(e, sel.kind) && passFilter(e, filter, ec.controller) && condsOk(state, e, sel.cond);
  const hits = [];
  let at = { id: start.id, x: start.x, z: start.z, radius: start.radius || 0 };
  if (start.id && ok(start)) hits.push(start);
  while (hits.length < sel.chain) {
    const next = Object.values(state.entities).filter((e) => ok(e) && !hits.includes(e) && e.id !== at.id)
      .filter((e) => edgeDist(at, e) <= (sel.range ?? 3) + RULES.eps)
      .sort((a, b) => edgeDist(at, a) - edgeDist(at, b) || a.born - b.born)[0];
    if (!next) break;
    const L = dist(at, next);
    if (L > RULES.eps) {
      emit(state, ctx, { type: 'areaEffect', shape: 'line', x: at.x, z: at.z, dir: aimAngle(at, next), length: L, width: 0.4,
        tint: null, owner: ec.controller, vfx: sel.vfx ?? ec.vfx ?? null, chain: true });
    }
    hits.push(next);
    at = next;
  }
  return hits;
}

// Entities an area covers: base overlaps the area; cone/line need LoS from the origin.
export function areaHits(state, area, origin, aim, { filter = 'all', controller = null, exclude = [], kind } = {}) {
  return Object.values(state.entities)
    .filter((e) => kindOk(e, kind) && (controller == null || passFilter(e, filter, controller)))
    .filter((e) => !exclude.includes(e.id) && inArea(area, origin, aim, e, e.radius))
    .filter((e) => area.shape === 'circle' || hasLoS(state, origin, e))
    .sort(byBorn);
}

export const selectEntities = (state, ctx, sel, ec) =>
  resolve(state, ctx, sel, ec).filter((e) => alive(state, e));
export const selectPoints = (state, ctx, sel, ec) =>
  resolve(state, ctx, sel, ec).map((p) => ({ x: p.x, z: p.z }));

// Push/pull: slide until the first contact (obstacle, any base, field edge);
// 1 damage per full span of distance lost. `stopR` = how close a pull may get to `from`.
function moveForced(state, ctx, e, from, distance, toward, stopR, srcId) {
  if (!isMobileKind(e) || !(distance > 0)) return;
  let dx = e.x - from.x, dz = e.z - from.z;
  const L = Math.hypot(dx, dz);
  if (L < RULES.eps) return;
  dx /= L; dz /= L;
  if (toward) { dx = -dx; dz = -dz; distance = Math.min(distance, Math.max(0, L - e.radius - stopR)); }
  const start = { x: e.x, z: e.z };
  const at = (d) => ({ x: start.x + dx * d, z: start.z + dz * d });
  const free = (d) => { const p = at(d); return isFree(state, p.x, p.z, e.radius, e.id); };
  let ok = 0, bad = null;
  const steps = Math.ceil(distance / 0.1);
  for (let i = 1; i <= steps; i++) {
    const d = (distance * i) / steps;
    if (!free(d)) { bad = d; break; }
    ok = d;
  }
  if (bad != null) for (let k = 0; k < 12; k++) { const m = (ok + bad) / 2; if (free(m)) ok = m; else bad = m; }
  if (ok > 1e-4) {
    const to = at(ok);
    e.x = to.x; e.z = to.z;
    emit(state, ctx, { type: 'entityMoved', id: e.id, from: start, to: { ...to }, path: [start, { ...to }], forced: true });
  }
  const dmg = Math.floor(distance - ok + 1e-3);
  if (dmg >= 1) dealDamage(state, ctx, e.id, dmg, srcId ?? null, { cause: 'collision' });
}

// Spots a formation summon would use: [{x,z,radius,valid}]. `line`: segments
// touching side by side, centred on p, the line perpendicular to p->toward (the
// wall faces `toward`; default: faces the enemy side of the field).
export function formationSpots(state, fx, p, toward, controller) {
  const r = getDef(fx.unit).stats?.radius ?? RULES.defaultRadius;
  const n = fx.count ?? 1;
  let fx_ = controller === 0 ? 1 : -1, fz = 0;
  if (toward && dist(p, toward) > RULES.eps) { fx_ = (toward.x - p.x) / dist(p, toward); fz = (toward.z - p.z) / dist(p, toward); }
  const ux = -fz, uz = fx_, step = fx.spacing ?? 2 * r;
  return Array.from({ length: n }, (_, i) => {
    const o = (i - (n - 1) / 2) * step;
    const q = { x: p.x + ux * o + 0, z: p.z + uz * o + 0 }; // + 0: no -0 in state
    return { x: q.x, z: q.z, radius: r, valid: inField(q.x, q.z, r) && isFree(state, q.x, q.z, r) };
  });
}

function applyStatus(state, ctx, e, fx) {
  const amount = fx.amount ?? 0, turns = fx.turns ?? 1;
  const cur = e.statuses.find((s) => s.type === fx.type);
  if (cur) {
    cur.amount = fx.type === 'shield' ? cur.amount + amount : Math.max(cur.amount, amount);
    cur.turns = Math.max(cur.turns, turns);
    cur.since = state.turn;
  } else e.statuses.push({ type: fx.type, amount, turns, since: state.turn });
  if (fx.type === 'stun') e.ap = 0;
  emit(state, ctx, { type: 'statusApplied', id: e.id, status: fx.type, amount, turns });
}

const OPS = {
  damage(state, ctx, fx, ec) {
    for (const e of selectEntities(state, ctx, fx.to, ec)) if (alive(state, e)) dealDamage(state, ctx, e.id, fx.amount, ec.selfId, { cause: 'effect', vfx: fx.vfx ?? ec.vfx });
  },
  heal(state, ctx, fx, ec) {
    for (const e of selectEntities(state, ctx, fx.to, ec)) {
      if (e.kind === 'artifact') continue;
      const max = getStats(state, e.id).maxHp;
      const amount = Math.max(0, Math.min(fx.amount, max - e.hp));
      if (!amount) continue; // full hp: nothing to show (area heals touch many healthy units)
      e.hp += amount;
      emit(state, ctx, { type: 'healed', id: e.id, amount });
    }
  },
  summon(state, ctx, fx, ec) {
    const p = selectPoints(state, ctx, fx.at ?? 'self', ec)[0];
    if (!p) return;
    if (fx.formation === 'line') {
      const toward = fx.toward != null ? selectPoints(state, ctx, fx.toward, ec)[0] : null;
      for (const q of formationSpots(state, fx, p, toward, ec.controller)) {
        if (isFree(state, q.x, q.z, q.radius)) spawnEntity(state, ctx, fx.unit, ec.controller, q);
      }
      return;
    }
    const r = getDef(fx.unit).stats?.radius ?? RULES.defaultRadius;
    for (let i = 0; i < (fx.count ?? 1); i++) {
      const spot = findFreeSpot(state, p, r, fx.spread, null, RULES.summonRings);
      if (spot) spawnEntity(state, ctx, fx.unit, ec.controller, spot);
    }
  },
  buff(state, ctx, fx, ec) {
    const stamp = state.nextId++; // mods are timestamped when applied
    for (const e of selectEntities(state, ctx, fx.to, ec)) {
      const m = { stat: fx.stat, amount: fx.amount ?? 0, duration: fx.duration || 'permanent', sourceId: ec.selfId ?? null, stamp };
      if (fx.set != null) m.set = fx.set;
      if (fx.keyword) m.keyword = fx.keyword;
      e.mods.push(m);
      emit(state, ctx, { type: 'modApplied', id: e.id, stat: m.stat, amount: m.amount, keyword: fx.keyword ?? null, duration: m.duration });
    }
  },
  status(state, ctx, fx, ec) {
    for (const e of selectEntities(state, ctx, fx.to, ec)) applyStatus(state, ctx, e, fx);
  },
  push(state, ctx, fx, ec, toward = false) {
    const from = resolve(state, ctx, fx.from ?? 'source', ec)[0];
    if (!from) return;
    const pt = { x: from.x, z: from.z };
    for (const e of selectEntities(state, ctx, fx.to, ec)) {
      if (alive(state, e) && e.id !== from.id) moveForced(state, ctx, e, pt, fx.distance, toward, from.radius || 0, ec.selfId);
    }
  },
  pull(state, ctx, fx, ec) { OPS.push(state, ctx, fx, ec, true); },
  teleport(state, ctx, fx, ec) {
    const e = selectEntities(state, ctx, fx.to, ec)[0];
    const p = selectPoints(state, ctx, fx.at, ec)[0];
    if (!e || !p || !isMobileKind(e)) return;
    const spot = findFreeSpot(state, p, e.radius, null, e.id);
    if (!spot) return;
    const from = { x: e.x, z: e.z };
    e.x = spot.x; e.z = spot.z;
    emit(state, ctx, { type: 'entityMoved', id: e.id, from, to: { ...spot }, forced: true, teleport: true });
  },
  draw(state, ctx, fx, ec) {
    drawCards(state, ctx, fx.player === 'enemy' ? 1 - ec.controller : ec.controller, fx.n ?? 1);
  },
  mana(state, ctx, fx, ec) {
    setMana(state, ctx, ec.controller, state.players[ec.controller].mana + (fx.n ?? 1));
  },
  destroy(state, ctx, fx, ec) {
    for (const e of selectEntities(state, ctx, fx.to, ec)) {
      if (e.kind === 'artifact') e.destroyed = true;
      else e.hp = 0;
      e.lastHitBy = ec.selfId ?? null;
    }
  },
  ap(state, ctx, fx, ec) {
    for (const e of selectEntities(state, ctx, fx.to, ec)) {
      if (e.kind === 'artifact') continue;
      const cap = getStats(state, e.id).ap + RULES.apOverflow;
      const ap = Math.max(0, Math.min(cap, e.ap + (fx.amount ?? 1)));
      if (ap === e.ap) continue;
      e.ap = ap;
      emit(state, ctx, { type: 'apChanged', targetId: e.id, ap, amount: fx.amount ?? 1 });
    }
  },
};

export function runEffects(state, ctx, effects, ec) {
  for (const fx of effects || []) {
    if (state.winner !== null) return;
    const op = OPS[fx.op ?? fx.type];
    if (!op) throw new Error('unknown effect op ' + (fx.op ?? fx.type));
    op(state, ctx, fx, ec);
  }
}
