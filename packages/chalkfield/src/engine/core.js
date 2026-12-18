// Low-level state mutations shared by effects, the stack and actions.
// `ctx` is the per-applyAction scratch: { events, pending, seq, resolutions }.
import { RULES } from './config.js';
import { dist, inField, overlaps } from './geometry.js';
import { getDef } from './registry.js';
import { getStats } from './stats.js';

export function newCtx() {
  return { events: [], pending: [], seq: 0, resolutions: 0 };
}

export function emit(state, ctx, ev) {
  ctx.events.push(ev);
  state.log.push(ev);
  if (state.log.length > RULES.logMax) state.log.splice(0, state.log.length - RULES.logMax);
}

// Queue a game event that may fire triggers. `subject` is the entity the
// `who` filter is matched against (absent for turnStart/turnEnd).
export function queueEvent(ctx, on, subject, data = {}) {
  ctx.pending.push({
    on, seq: ctx.seq++,
    subjectId: subject?.id ?? null, owner: subject?.owner ?? null, kind: subject?.kind ?? null,
    x: subject?.x, z: subject?.z, radius: subject?.radius || 0,
    targetId: subject?.id ?? null, sourceId: subject?.id ?? null,
    ...data,
  });
}

// Free ground for a circle: inside the field, off obstacles and other bases.
export function isFree(state, x, z, r, ignoreId = null) {
  if (!inField(x, z, r)) return false;
  const p = { x, z };
  for (const o of state.obstacles) if (overlaps(p, r, o, o.radius)) return false;
  for (const e of Object.values(state.entities)) {
    if (e.id !== ignoreId && overlaps(p, r, e, e.radius)) return false;
  }
  return true;
}

// First free spot at p or on rings around it (`rings` caps how far it strays).
export function findFreeSpot(state, p, r, spread, ignoreId = null, rings = 8) {
  if (isFree(state, p.x, p.z, r, ignoreId)) return { x: p.x, z: p.z };
  const step = spread || r * 2 + 0.3;
  for (let k = 1; k <= rings; k++) {
    const n = 6 * k;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const q = { x: p.x + Math.cos(a) * step * k, z: p.z + Math.sin(a) * step * k };
      if (isFree(state, q.x, q.z, r, ignoreId)) return q;
    }
  }
  return null;
}

export function spawnEntity(state, ctx, defId, owner, pos, opts = {}) {
  const def = getDef(defId);
  const n = state.nextId++;
  const kind = opts.kind || (def.kind === 'emplacement' ? 'emplacement' : def.kind === 'commander' ? 'commander' : 'unit');
  const e = {
    id: 'e' + n, owner, defId, kind, x: pos.x, z: pos.z,
    radius: def.stats?.radius ?? RULES.defaultRadius,
    hp: 0, maxHp: 0, born: n,
    moved: false, attacked: false, abilityUsed: [], summoningSick: false,
    statuses: [], mods: [], cardUid: opts.cardUid ?? null, lastHitBy: null,
  };
  state.entities[e.id] = e;
  const s = getStats(state, e.id);
  e.hp = e.maxHp = s.maxHp;
  e.summoningSick = kind !== 'commander' && !s.keywords.includes('rush');
  emit(state, ctx, { type: 'entitySpawned', id: e.id, owner, defId, kind, x: e.x, z: e.z });
  queueEvent(ctx, 'summoned', e);
  return e;
}

export function dealDamage(state, ctx, targetId, amount, sourceId) {
  const e = state.entities[targetId];
  if (!e || !(amount > 0)) return 0;
  let absorbed = 0;
  const sh = e.statuses.find((s) => s.type === 'shield');
  if (sh) {
    absorbed = Math.min(sh.amount, amount);
    sh.amount -= absorbed;
    amount -= absorbed;
    if (sh.amount <= 0) e.statuses.splice(e.statuses.indexOf(sh), 1);
  }
  e.hp -= amount;
  if (amount > 0) e.lastHitBy = sourceId ?? null;
  emit(state, ctx, { type: 'damageDealt', targetId, amount, absorbed, sourceId: sourceId ?? null });
  if (amount > 0) queueEvent(ctx, 'damaged', e, { sourceId: sourceId ?? null });
  return amount;
}

export function drawCards(state, ctx, player, n) {
  const pl = state.players[player];
  for (let i = 0; i < n && pl.library.length; i++) {
    const card = pl.library.shift();
    const burned = pl.hand.length >= RULES.handMax;
    (burned ? pl.discard : pl.hand).push(card);
    emit(state, ctx, { type: 'cardDrawn', player, uid: card.uid, defId: card.defId, burned });
  }
}

export function setMana(state, ctx, player, mana) {
  const pl = state.players[player];
  pl.mana = mana;
  emit(state, ctx, { type: 'manaChanged', player, mana, income: pl.income });
}

// Live, presence-based well control. Emits wellCaptured on change.
export function updateWells(state, ctx) {
  for (const w of state.wells) {
    const holders = new Set();
    for (const e of Object.values(state.entities)) {
      if (e.kind !== 'emplacement' && dist(e, w) <= w.radius + RULES.eps) holders.add(e.owner);
    }
    const owner = holders.size === 1 ? [...holders][0] : null;
    if (owner !== w.owner) {
      w.owner = owner;
      emit(state, ctx, { type: 'wellCaptured', wellId: w.id, owner });
    }
  }
}
