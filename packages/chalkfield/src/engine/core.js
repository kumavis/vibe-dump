// Low-level state mutations shared by effects, the stack and actions.
// `ctx` is the per-applyAction scratch: { events, pending, seq, resolutions }.
import { RULES } from './config.js';
import { dist, inField, overlaps, overlapsObstacle } from './geometry.js';
import { getDef } from './registry.js';
import { getStats, wallBetween } from './stats.js';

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

// Free ground for a circle: inside the field, off obstacles (circles and walls) and other bases.
export function isFree(state, x, z, r, ignoreId = null) {
  if (!inField(x, z, r)) return false;
  const p = { x, z };
  for (const o of state.obstacles) if (overlapsObstacle(p, r, o)) return false;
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
  const kind = opts.kind || (['emplacement', 'commander', 'artifact'].includes(def.kind) ? def.kind : 'unit');
  const e = {
    id: 'e' + n, owner, defId, kind, x: pos.x, z: pos.z,
    radius: def.stats?.radius ?? RULES.defaultRadius,
    hp: 0, maxHp: 0, born: n, ap: 0, usedAbilities: [], moved: false,
    statuses: [], mods: [], cardUid: opts.cardUid ?? null, cardOwner: owner, lastHitBy: null,
  };
  state.entities[e.id] = e;
  const s = getStats(state, e.id);
  if (kind === 'artifact') e.hp = e.maxHp = null;
  else e.hp = e.maxHp = s.maxHp;
  // Units arrive with 0 AP (rush: full); commanders and emplacements arrive ready.
  e.ap = kind === 'unit' && !s.keywords.includes('rush') ? 0 : s.ap;
  emit(state, ctx, { type: 'entitySpawned', id: e.id, owner, defId, kind, x: e.x, z: e.z, entity: JSON.parse(JSON.stringify(e)) });
  queueEvent(ctx, 'summoned', e);
  return e;
}

// `how` = { cause:'attack'|'strike'|'effect'|'burn'|'collision'|'fatigue', vfx } is passed
// through on the event for the view only (never affects state).
export function dealDamage(state, ctx, targetId, amount, sourceId, how = {}) {
  const e = state.entities[targetId];
  if (!e || e.kind === 'artifact' || !(amount > 0)) return 0;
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
  emit(state, ctx, { type: 'damageDealt', targetId, amount, absorbed, sourceId: sourceId ?? null,
    cause: how.cause ?? 'effect', vfx: how.vfx ?? null, lethal: e.hp <= 0 });
  if (amount > 0) queueEvent(ctx, 'damaged', e, { sourceId: sourceId ?? null });
  return amount;
}

// Draw n; each draw from an empty library deals fatigue (1, 2, 3...) to the commander.
export function drawCards(state, ctx, player, n) {
  const pl = state.players[player];
  for (let i = 0; i < n; i++) {
    if (!pl.library.length) {
      pl.fatigue++;
      emit(state, ctx, { type: 'fatigue', player, amount: pl.fatigue });
      dealDamage(state, ctx, pl.commanderId, pl.fatigue, null, { cause: 'fatigue' });
      continue;
    }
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

// Units and commanders hold wells and capture artifacts; emplacements/artifacts do not.
export const holdsGround = (e) => e.kind === 'unit' || e.kind === 'commander';

// Live, presence-based well control. Emits wellCaptured on change.
export function updateWells(state, ctx) {
  for (const w of state.wells) {
    const holders = new Set();
    for (const e of Object.values(state.entities)) {
      if (holdsGround(e) && dist(e, w) <= w.radius + RULES.eps) holders.add(e.owner);
    }
    const owner = holders.size === 1 ? [...holders][0] : null;
    if (owner !== w.owner) {
      w.owner = owner;
      emit(state, ctx, { type: 'wellCaptured', wellId: w.id, owner });
    }
  }
}

// Start of `player`'s turn: an artifact flips to them if they have a unit within
// its capture radius (base overlaps, not across a map wall) and its owner has none. Sticky otherwise.
export function captureArtifacts(state, ctx, player) {
  const ents = Object.values(state.entities);
  for (const a of ents.filter((x) => x.kind === 'artifact' && x.owner !== player).sort((x, y) => x.born - y.born)) {
    const R = getDef(a.defId).captureRadius ?? RULES.captureRadius;
    const near = (p) => ents.some((e) => e.owner === p && holdsGround(e) && dist(e, a) <= R + e.radius + RULES.eps && !wallBetween(state, e, a));
    if (near(player) && !near(a.owner)) {
      a.owner = player;
      emit(state, ctx, { type: 'artifactCaptured', id: a.id, owner: player });
    }
  }
}
