// Automatic draw and end steps.
import { RULES } from './config.js';
import { emit, queueEvent, updateWells, setMana, drawCards, dealDamage, captureArtifacts } from './core.js';
import { runStack } from './stack.js';
import { byBorn, getStats, isStunned } from './stats.js';

const setPhase = (state, ctx, phase) => {
  state.phase = phase;
  emit(state, ctx, { type: 'phaseChanged', phase, player: state.active, turn: state.turn });
};

// Base income for a player's n-th own turn (0-based); wells come on top.
export const baseIncome = (ownTurnIndex) =>
  Math.min(RULES.baseIncome + Math.floor(ownTurnIndex / RULES.incomeEvery), RULES.incomeCap);

export function startTurn(state, ctx, player) {
  state.active = player;
  state.turn++;
  emit(state, ctx, { type: 'turnStarted', turn: state.turn, player });
  setPhase(state, ctx, 'draw');
  for (const pl of state.players) pl.lostThisTurn = 0;
  for (const e of Object.values(state.entities)) { e.usedAbilities = []; e.moved = false; }
  captureArtifacts(state, ctx, player);
  updateWells(state, ctx);
  const pl = state.players[player];
  const held = (type) => state.wells.filter((w) => w.owner === player && (w.type ?? 'mana') === type).length;
  // Both well types pay out on who held them here, before burn and turnStart triggers run.
  const archives = held('archive');
  const opening = pl.turnsTaken === 0 ? (RULES.openingMana?.[player] ?? 0) : 0; // seat compensation
  pl.income = baseIncome(pl.turnsTaken++) + RULES.perWell * held('mana') + opening;
  setMana(state, ctx, player, pl.income);
  const own = Object.values(state.entities).filter((e) => e.owner === player).sort(byBorn);
  for (const e of own) e.ap = isStunned(e) ? 0 : getStats(state, e.id).ap;
  for (const e of own) {
    const burn = e.statuses.find((s) => s.type === 'burn');
    if (burn && state.entities[e.id]) dealDamage(state, ctx, e.id, burn.amount, null, { cause: 'burn', vfx: 'fire' });
  }
  queueEvent(ctx, 'turnStart', null, { player });
  runStack(state, ctx);
  if (state.winner !== null) return;
  const draws = (state.turn === 1 ? 0 : RULES.drawPerTurn) + RULES.archiveDraw * archives;
  drawCards(state, ctx, player, draws);
  runStack(state, ctx); // fatigue can kill
  if (state.winner !== null) return;
  setPhase(state, ctx, 'main1');
}

export function endTurn(state, ctx) {
  const p = state.active;
  setPhase(state, ctx, 'end');
  queueEvent(ctx, 'turnEnd', null, { player: p });
  runStack(state, ctx);
  if (state.winner !== null) return;
  for (const e of Object.values(state.entities)) {
    e.mods = e.mods.filter((m) => m.duration !== 'turn');
    if (e.owner !== p) continue;
    for (const s of e.statuses) if (s.since !== state.turn) s.turns--;
    e.statuses = e.statuses.filter((s) => s.turns > 0);
  }
  runStack(state, ctx); // expiring maxHp buffs can kill
  if (state.winner !== null) return;
  setMana(state, ctx, p, 0);
  startTurn(state, ctx, 1 - p);
}

export function nextPhase(state, ctx) {
  if (state.phase === 'main1') setPhase(state, ctx, 'combat');
  else if (state.phase === 'combat') setPhase(state, ctx, 'main2');
  else endTurn(state, ctx);
}
