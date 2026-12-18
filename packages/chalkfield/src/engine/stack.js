// The stack: casts, abilities and triggers. Since nobody can respond, it is
// only non-empty inside one applyAction. Newly fired triggers are ordered by
// source entity age, oldest first (pushed in reverse so the oldest is on top).
import { RULES } from './config.js';
import { dist } from './geometry.js';
import { getDef } from './registry.js';
import { getEnt, getStats, byBorn, condsOk } from './stats.js';
import { emit, queueEvent, updateWells, findFreeSpot, isFree, spawnEntity } from './core.js';
import { runEffects } from './effects.js';

export function pushItem(state, ctx, item) {
  item.sid = 's' + state.nextId++;
  state.stack.push(item);
  const { sid, kind, controller, sourceId, defId, index = null, cardUid = null } = item;
  emit(state, ctx, { type: 'stackPushed', item: { sid, kind, controller, sourceId, defId, index, cardUid } });
}

function triggerMatches(T, t, ev) {
  if (ev.on === 'turnStart' || ev.on === 'turnEnd') {
    const who = t.who || 'self';
    if (who === 'enemy') return T.owner !== ev.player;
    if (who === 'any') return true;
    return T.owner === ev.player;
  }
  if (t.cardKind && ev.cardKind !== t.cardKind) return false;
  const who = t.who || 'self';
  if (who === 'self' && ev.subjectId !== T.id) return false;
  if (who === 'ally' && (ev.owner !== T.owner || ev.subjectId === T.id)) return false;
  if (who === 'enemy' && ev.owner === T.owner) return false;
  if (t.kind && ev.kind !== t.kind) return false;
  if (t.within != null && ev.x != null && dist(T, ev) - ev.radius > t.within + RULES.eps) return false;
  return true;
}

export function collectTriggers(state, ctx) {
  const pending = ctx.pending.splice(0);
  const fired = [];
  for (const ev of pending) {
    const cands = Object.values(state.entities);
    // Look-back: everything that died in the same state check still sees this death.
    if (ev.on === 'died') for (const id of ev.batch ?? [ev.subjectId]) if (state.dead[id]) cands.push(state.dead[id]);
    for (const T of cands) {
      (getDef(T.defId).triggers || []).forEach((t, i) => {
        if (t.on === ev.on && triggerMatches(T, t, ev) && condsOk(state, T, t.cond)) fired.push({ T, i, ev });
      });
    }
  }
  fired.sort((a, b) => a.T.born - b.T.born || a.ev.seq - b.ev.seq || a.i - b.i);
  for (let k = fired.length - 1; k >= 0; k--) {
    const { T, i, ev } = fired[k];
    pushItem(state, ctx, {
      kind: 'trigger', controller: T.owner, sourceId: T.id, defId: T.defId, index: i, targets: [],
      event: { on: ev.on, targetId: ev.targetId, sourceId: ev.sourceId },
    });
  }
}

// Keep hp in step with maxHp changes (gaining maxHp adds hp, losing it removes hp).
function refreshHp(state) {
  for (const e of Object.values(state.entities)) {
    if (e.kind === 'artifact') continue;
    const max = getStats(state, e.id).maxHp;
    if (max !== e.maxHp) { e.hp += max - e.maxHp; e.maxHp = max; }
    if (e.hp > e.maxHp) e.hp = e.maxHp;
  }
}

const isDead = (e) => (e.kind === 'artifact' ? !!e.destroyed : e.hp <= 0);

// State-based checks: deaths (repeated until stable), wells, win.
export function checkState(state, ctx) {
  for (;;) {
    refreshHp(state);
    const dying = Object.values(state.entities).filter(isDead).sort(byBorn);
    if (!dying.length) break;
    const batch = dying.map((e) => e.id);
    for (const e of dying) {
      delete state.entities[e.id];
      state.dead[e.id] = e;
      if (e.cardUid) state.players[e.cardOwner ?? e.owner].discard.push({ uid: e.cardUid, defId: e.defId });
      state.players[e.owner].lostThisTurn++;
      emit(state, ctx, { type: 'entityDied', id: e.id, owner: e.owner, defId: e.defId, kind: e.kind, x: e.x, z: e.z });
      queueEvent(ctx, 'died', e, { sourceId: e.lastHitBy, batch });
    }
  }
  updateWells(state, ctx);
  if (state.winner === null) {
    const lost = [0, 1].filter((p) => !state.entities[state.players[p].commanderId]);
    if (lost.length) {
      state.winner = lost.length === 2 ? state.active : 1 - lost[0];
      state.phase = 'over';
      state.stack.length = 0;
      ctx.pending.length = 0;
      emit(state, ctx, { type: 'gameOver', winner: state.winner });
    }
  }
}

// View-only vfx key of a stack item: the ability's / trigger's own, else its def's.
export function itemVfx(item) {
  const def = getDef(item.defId);
  const part = item.kind === 'ability' ? def.abilities?.[item.index] : item.kind === 'trigger' ? def.triggers?.[item.index] : null;
  return part?.vfx ?? def.vfx ?? null;
}

function resolveItem(state, ctx, item) {
  const ec = { controller: item.controller, selfId: item.sourceId, originId: item.originId ?? item.sourceId,
    targets: item.targets || [], event: item.event || null, areaKeys: new Set(), vfx: itemVfx(item) };
  if (item.kind === 'cast') {
    const def = getDef(item.defId);
    if (def.kind !== 'spell') {
      const t = item.targets[0];
      const r = def.stats?.radius ?? RULES.defaultRadius;
      const spot = findFreeSpot(state, t, r, null, null, RULES.summonRings);
      if (spot) spawnEntity(state, ctx, item.defId, item.controller, { x: spot.x, z: spot.z }, { cardUid: item.cardUid });
      else state.players[item.controller].discard.push({ uid: item.cardUid, defId: item.defId });
    } else runEffects(state, ctx, def.effects, ec);
  } else if (item.kind === 'ability') {
    const src = getEnt(state, item.sourceId);
    if (src && state.entities[src.id]) runEffects(state, ctx, getDef(item.defId).abilities[item.index].effects, ec);
  } else if (item.kind === 'trigger') {
    runEffects(state, ctx, getDef(item.defId).triggers[item.index].effects, ec);
  }
  return ec;
}

// Run state checks, collect triggers, then resolve until empty / game over / cap.
export function runStack(state, ctx) {
  checkState(state, ctx);
  if (state.winner === null) collectTriggers(state, ctx);
  while (state.stack.length && state.winner === null) {
    if (ctx.resolutions >= RULES.stackCap) {
      state.stack.length = 0;
      ctx.pending.length = 0;
      emit(state, ctx, { type: 'stackCapped', cap: RULES.stackCap });
      break;
    }
    const item = state.stack.pop();
    ctx.resolutions++;
    const ec = resolveItem(state, ctx, item);
    emit(state, ctx, { type: 'stackResolved', sid: item.sid, kind: item.kind, sourceId: item.sourceId, defId: item.defId, index: item.index ?? null, vfx: ec.vfx });
    checkState(state, ctx);
    if (state.winner === null) collectTriggers(state, ctx);
  }
  if (state.winner !== null) state.stack.length = 0;
}
