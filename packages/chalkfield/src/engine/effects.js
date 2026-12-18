// Effect DSL interpreter: selectors + ops. `ec` (effect context) is
// { controller, selfId, targets, event:{on,targetId,sourceId}|null, areaKeys:Set }.
// For spells selfId is the caster's commander.
import { RULES } from './config.js';
import { aimAngle, inArea } from './geometry.js';
import { getDef } from './registry.js';
import { getEnt, getStats, passFilter, byBorn } from './stats.js';
import { emit, dealDamage, drawCards, findFreeSpot, isFree, spawnEntity, setMana } from './core.js';

const one = (e) => (e ? [e] : []);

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
      .filter((e) => passFilter(e, sel.all, ec.controller) && (!sel.kind || e.kind === sel.kind))
      .filter((e) => !(sel.excludeSelf && e.id === ec.selfId))
      .sort(byBorn);
  }
  if (sel.area) {
    const area = sel.area;
    const at = resolve(state, ctx, sel.at ?? 'self', ec)[0];
    if (!at) return [];
    const src = getEnt(state, ec.selfId) || at;
    const origin = area.shape === 'circle' ? at : src;
    const dir = area.shape === 'circle' ? 0 : aimAngle(origin, at);
    const ev = { type: 'areaEffect', shape: area.shape, x: origin.x, z: origin.z, dir, tint: area.tint ?? null, owner: ec.controller };
    if (area.shape === 'circle') ev.radius = area.radius;
    else if (area.shape === 'cone') Object.assign(ev, { angle: area.angle, length: area.length });
    else Object.assign(ev, { length: area.length, width: area.width });
    const key = JSON.stringify(ev);
    if (!ec.areaKeys.has(key)) { ec.areaKeys.add(key); emit(state, ctx, ev); }
    return Object.values(state.entities)
      .filter((e) => passFilter(e, sel.filter || 'all', ec.controller))
      .filter((e) => !(sel.excludeSelf || area.shape !== 'circle') || e.id !== ec.selfId)
      .filter((e) => inArea(area, origin, at, e, e.radius))
      .sort(byBorn);
  }
  throw new Error('bad selector ' + JSON.stringify(sel));
}

export const selectEntities = (state, ctx, sel, ec) =>
  resolve(state, ctx, sel, ec).filter((e) => e.id && state.entities[e.id]);
export const selectPoints = (state, ctx, sel, ec) =>
  resolve(state, ctx, sel, ec).map((p) => ({ x: p.x, z: p.z }));

function moveForced(state, ctx, e, from, distance, toward) {
  if (e.kind === 'emplacement' || !(distance > 0)) return;
  let dx = e.x - from.x, dz = e.z - from.z;
  const L = Math.hypot(dx, dz);
  if (L < RULES.eps) return;
  dx /= L; dz /= L;
  if (toward) { dx = -dx; dz = -dz; distance = Math.min(distance, L); }
  const start = { x: e.x, z: e.z };
  let best = start;
  const steps = Math.ceil(distance / 0.1);
  for (let i = 1; i <= steps; i++) {
    const d = (distance * i) / steps;
    const p = { x: start.x + dx * d, z: start.z + dz * d };
    if (!isFree(state, p.x, p.z, e.radius, e.id)) break;
    best = p;
  }
  if (best === start) return;
  e.x = best.x; e.z = best.z;
  emit(state, ctx, { type: 'entityMoved', id: e.id, from: start, to: { ...best }, forced: true });
}

function applyStatus(state, ctx, e, fx) {
  const amount = fx.amount ?? 0, turns = fx.turns ?? 1;
  const cur = e.statuses.find((s) => s.type === fx.type);
  if (cur) {
    cur.amount = fx.type === 'shield' ? cur.amount + amount : Math.max(cur.amount, amount);
    cur.turns = Math.max(cur.turns, turns);
    cur.since = state.turn;
  } else e.statuses.push({ type: fx.type, amount, turns, since: state.turn });
  emit(state, ctx, { type: 'statusApplied', id: e.id, status: fx.type, amount, turns });
}

const OPS = {
  damage(state, ctx, fx, ec) {
    for (const e of selectEntities(state, ctx, fx.to, ec)) dealDamage(state, ctx, e.id, fx.amount, ec.selfId);
  },
  heal(state, ctx, fx, ec) {
    for (const e of selectEntities(state, ctx, fx.to, ec)) {
      const max = getStats(state, e.id).maxHp;
      const amount = Math.max(0, Math.min(fx.amount, max - e.hp));
      e.hp += amount;
      emit(state, ctx, { type: 'healed', id: e.id, amount });
    }
  },
  summon(state, ctx, fx, ec) {
    const p = selectPoints(state, ctx, fx.at ?? 'self', ec)[0];
    if (!p) return;
    const r = getDef(fx.unit).stats?.radius ?? RULES.defaultRadius;
    for (let i = 0; i < (fx.count ?? 1); i++) {
      const spot = findFreeSpot(state, p, r, fx.spread, null, RULES.summonRings);
      if (spot) spawnEntity(state, ctx, fx.unit, ec.controller, spot);
    }
  },
  buff(state, ctx, fx, ec) {
    const stamp = getEnt(state, ec.selfId)?.born ?? 0;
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
    const from = selectPoints(state, ctx, fx.from ?? 'source', ec)[0];
    if (!from) return;
    for (const e of selectEntities(state, ctx, fx.to, ec)) moveForced(state, ctx, e, from, fx.distance, toward);
  },
  pull(state, ctx, fx, ec) { OPS.push(state, ctx, fx, ec, true); },
  teleport(state, ctx, fx, ec) {
    const e = selectEntities(state, ctx, fx.to, ec)[0];
    const p = selectPoints(state, ctx, fx.at, ec)[0];
    if (!e || !p || e.kind === 'emplacement') return;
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
    for (const e of selectEntities(state, ctx, fx.to, ec)) { e.hp = 0; e.lastHitBy = ec.selfId ?? null; }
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
