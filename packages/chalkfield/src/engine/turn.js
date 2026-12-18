// Automatic draw and end steps.
import { RULES } from './config.js';
import { emit, queueEvent, updateWells, setMana, drawCards, dealDamage } from './core.js';
import { runStack, checkState } from './stack.js';
import { byBorn } from './stats.js';

const setPhase = (state, ctx, phase) => {
  state.phase = phase;
  emit(state, ctx, { type: 'phaseChanged', phase, player: state.active, turn: state.turn });
};

export function startTurn(state, ctx, player) {
  state.active = player;
  state.turn++;
  emit(state, ctx, { type: 'turnStarted', turn: state.turn, player });
  setPhase(state, ctx, 'draw');
  updateWells(state, ctx);
  const pl = state.players[player];
  pl.income = RULES.baseIncome + RULES.perWell * state.wells.filter((w) => w.owner === player).length;
  setMana(state, ctx, player, pl.income);
  const own = Object.values(state.entities).filter((e) => e.owner === player).sort(byBorn);
  for (const e of own) {
    e.moved = e.attacked = e.summoningSick = false;
    e.abilityUsed = [];
  }
  for (const e of own) {
    const burn = e.statuses.find((s) => s.type === 'burn');
    if (burn && state.entities[e.id]) dealDamage(state, ctx, e.id, burn.amount, null);
  }
  queueEvent(ctx, 'turnStart', null, { player });
  runStack(state, ctx);
  if (state.winner !== null) return;
  drawCards(state, ctx, player, RULES.drawPerTurn);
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
