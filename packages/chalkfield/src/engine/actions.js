// applyAction: validate fully first (never mutate on error), then execute.
import { RULES } from './config.js';
import { getDef } from './registry.js';
import { getStats } from './stats.js';
import { newCtx, emit, queueEvent, setMana, dealDamage } from './core.js';
import { pushItem, runStack } from './stack.js';
import { nextPhase, endTurn } from './turn.js';
import { validateAction, getTargetSpec, getCastOrigin, abilityApCost, moveApCost, pathTo } from './queries.js';

// Store each target in the shape its spec asks for (validated already).
const normTargets = (state, src, targets) => {
  const specs = getTargetSpec(state, src);
  return targets.map((t, i) => (specs[i].type === 'unit' ? { id: t.id } : { x: t.x, z: t.z }));
};

export function applyAction(state, action) {
  const error = validateAction(state, action);
  if (error) return { ok: false, error, events: [] };
  const ctx = newCtx();
  const p = state.active, pl = state.players[p];
  switch (action.type) {
    case 'nextPhase': nextPhase(state, ctx); break;
    case 'endTurn': endTurn(state, ctx); break;
    case 'cast': {
      const targets = normTargets(state, action.cardUid, action.targets ?? []);
      const originId = getCastOrigin(state, action.cardUid, targets);
      const idx = pl.hand.findIndex((c) => c.uid === action.cardUid);
      const [card] = pl.hand.splice(idx, 1);
      const def = getDef(card.defId);
      setMana(state, ctx, p, pl.mana - def.cost);
      if (def.apCost) state.entities[pl.commanderId].ap -= def.apCost;
      emit(state, ctx, { type: 'cardPlayed', player: p, uid: card.uid, defId: card.defId, targets });
      if (def.kind === 'spell') pl.discard.push(card);
      pushItem(state, ctx, { kind: 'cast', controller: p, sourceId: pl.commanderId, originId, defId: card.defId, cardUid: card.uid, targets });
      const cmd = state.entities[pl.commanderId];
      queueEvent(ctx, 'cast', cmd, { defId: card.defId, cardKind: def.kind });
      runStack(state, ctx);
      break;
    }
    case 'ability': {
      const e = state.entities[action.unitId];
      const ab = getDef(e.defId).abilities[action.index];
      e.usedAbilities.push(action.index);
      e.ap -= abilityApCost(e, ab);
      if (ab.cost) setMana(state, ctx, p, pl.mana - ab.cost);
      const targets = normTargets(state, { unitId: e.id, index: action.index }, action.targets ?? []);
      pushItem(state, ctx, { kind: 'ability', controller: p, sourceId: e.id, defId: e.defId, index: action.index, targets });
      runStack(state, ctx);
      break;
    }
    case 'move': {
      const e = state.entities[action.unitId];
      const from = { x: e.x, z: e.z };
      const { path } = pathTo(state, e.id, action.to);
      e.ap -= moveApCost(state, e);
      e.x = action.to.x; e.z = action.to.z;
      e.moved = true;
      emit(state, ctx, { type: 'entityMoved', id: e.id, from, to: { x: e.x, z: e.z }, path });
      queueEvent(ctx, 'moved', e);
      runStack(state, ctx);
      break;
    }
    case 'attack': {
      const a = state.entities[action.unitId], t = state.entities[action.targetId];
      a.ap -= RULES.attackAp;
      const sa = getStats(state, a.id), st = getStats(state, t.id);
      // view-only: ranged = no strike-back; vfx = the def's attackVfx (default blade / shell)
      const ranged = sa.range > RULES.meleeRange;
      const vfx = getDef(a.defId).attackVfx ?? (ranged ? 'shell' : 'blade');
      emit(state, ctx, { type: 'attackDeclared', attackerId: a.id, targetId: t.id, ranged, vfx });
      queueEvent(ctx, 'attacks', a, { targetId: t.id, sourceId: a.id });
      queueEvent(ctx, 'attacked', t, { targetId: t.id, sourceId: a.id });
      const dmg = Math.max(1, sa.atk - st.armor);
      const back = !ranged && st.atk > 0 && (t.kind === 'unit' || t.kind === 'commander')
        ? Math.max(1, st.atk - sa.armor) : 0;
      dealDamage(state, ctx, t.id, dmg, a.id, { cause: 'attack', vfx });
      if (back) dealDamage(state, ctx, a.id, back, t.id, { cause: 'strike', vfx: getDef(t.defId).attackVfx ?? 'blade' });
      runStack(state, ctx);
      break;
    }
  }
  return { ok: true, events: ctx.events };
}
