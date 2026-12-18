// Greedy AI. chooseAction(state) -> one legal action for state.active (or null if the game is over).
// Casts, abilities and attacks are scored by simulating them on a clone and diffing a board
// evaluation; moves use a cheap positional heuristic (wells, attack chances, threat, goal).
// Every non-nextPhase action spends something (card, mana, ability use, moved/attacked flag),
// so repeated calls always reach the end of the turn.
import {
  applyAction, getStats, canCast, canUseAbility, getTargetSpec, isValidTarget, getMoveInfo,
  clampMove, getAttackTargets, validateAction, getDef, RULES, dist, edgeDist,
} from '../engine/index.js';

const MANA_WEIGHT = 0.5;   // score cost per mana spent (prefers efficient plays)
const MIN_GAIN = 0.15;     // ignore plays worth less than this
const HAND_CARD = 1.4;     // value of a card in hand
const AGGRO = 1.25;        // enemy material counts this much more than ours (favours trading)

const ents = (s) => Object.values(s.entities).sort((a, b) => a.born - b.born);
const side = (p) => (p === 0 ? 1 : -1);  // +x is "forward" for player 0

export function chooseAction(state) {
  if (state.winner !== null || state.phase === 'over') return null;
  const me = state.active;
  let a = null;
  if (state.phase === 'main1' || state.phase === 'main2') a = bestPlay(state, me, true);
  else if (state.phase === 'combat') a = bestPlay(state, me, false) || bestMove(state, me);
  if (a && !validateAction(state, a)) return a;
  return { type: 'nextPhase' };
}

// ---------------------------------------------------------------- evaluation

function worth(e) {
  if (e.kind === 'commander') return 30;
  const def = getDef(e.defId);
  return def.token ? 1.6 : 1 + 1.8 * def.cost;
}

export function evaluate(s, me) {
  if (s.winner === me) return 1e6;
  if (s.winner === 1 - me) return -1e6;
  let v = 0;
  for (const e of Object.values(s.entities)) {
    const sign = e.owner === me ? 1 : -1;
    if (e.kind === 'commander') { v += sign * (e.owner === me ? 2.5 : 3) * e.hp; continue; }
    const base = worth(e);
    const frac = e.maxHp > 0 ? Math.max(0, e.hp) / e.maxHp : 0;
    let w = base * (0.45 + 0.55 * frac);
    for (const st of e.statuses) {
      if (st.type === 'burn') w -= 0.4 * st.amount * st.turns;
      else if (st.type === 'shield') w += 0.4 * st.amount;
      else if (st.type === 'stun') w -= 0.25 * base;
    }
    w += 0.02 * (side(e.owner) * e.x + 24); // forward placement is mildly better
    v += sign > 0 ? w : -AGGRO * w;
  }
  for (const w of s.wells) if (w.owner != null) v += w.owner === me ? 3 : -3;
  v += HAND_CARD * s.players[me].hand.length;
  return v;
}

function simulate(state, action) {
  const s = structuredClone({ ...state, log: [] });
  return applyAction(s, action).ok ? s : null;
}

// ---------------------------------------------------------------- casts, abilities, attacks

function project(origin, to, maxD) {
  const d = dist(origin, to);
  if (d <= maxD || d < 1e-6) return { x: to.x, z: to.z };
  return { x: origin.x + ((to.x - origin.x) / d) * maxD, z: origin.z + ((to.z - origin.z) / d) * maxD };
}

function pointCandidates(state, me, origin, spec) {
  const enemyCmd = state.entities[state.players[1 - me].commanderId];
  const foes = ents(state).filter((e) => e.owner !== me);
  const reach = (spec.range ?? 40) + (origin.radius || 0) - 0.05;
  const pts = [];
  const aimed = spec.area && spec.area.shape !== 'circle';
  for (const e of foes) pts.push(aimed ? project(origin, e, reach) : { x: e.x, z: e.z });
  if (!aimed && spec.area) {
    // midpoints of nearby enemy pairs catch more of a cluster
    for (let i = 0; i < foes.length; i++) for (let j = i + 1; j < foes.length; j++) {
      if (dist(foes[i], foes[j]) < spec.area.radius * 2) pts.push({ x: (foes[i].x + foes[j].x) / 2, z: (foes[i].z + foes[j].z) / 2 });
    }
  }
  if (!spec.area) {
    // summons / placements: push forward toward wells and the enemy commander
    for (const g of [...state.wells, enemyCmd].filter(Boolean)) {
      for (const f of [1, 0.75, 0.45]) {
        const p = project(origin, g, (reach - (spec.radius || 0)) * f);
        pts.push(p, { x: p.x, z: p.z + 1.6 }, { x: p.x, z: p.z - 1.6 });
      }
    }
  }
  const seen = new Set();
  return pts.filter((p) => {
    const k = `${p.x.toFixed(1)},${p.z.toFixed(1)}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function targetOptions(state, me, src, origin) {
  const specs = getTargetSpec(state, src);
  if (specs.length > 1) return []; // no shipped card needs more than one target
  if (!specs.length) return [[]];
  const spec = specs[0];
  const cands = spec.type === 'unit'
    ? ents(state).map((e) => ({ id: e.id }))
    : pointCandidates(state, me, origin, spec);
  return cands.filter((t) => isValidTarget(state, src, 0, t)).slice(0, 28).map((t) => [t]);
}

function bestPlay(state, me, main) {
  const base = evaluate(state, me);
  const pl = state.players[me];
  const cmd = state.entities[pl.commanderId];
  let best = null;
  const consider = (action, cost) => {
    const s = simulate(state, action);
    if (!s) return;
    const score = evaluate(s, me) - base - MANA_WEIGHT * cost;
    if (score > MIN_GAIN && (!best || score > best.score)) best = { score, action };
  };
  if (main) {
    const tried = new Set();
    for (const c of pl.hand) {
      if (tried.has(c.defId) || !canCast(state, c.uid)) continue;
      tried.add(c.defId);
      const def = getDef(c.defId);
      for (const targets of targetOptions(state, me, c.uid, cmd)) consider({ type: 'cast', cardUid: c.uid, targets }, def.cost);
    }
  }
  // In main phases cards come first; abilities are a mana sink once no card is worth casting.
  if (main && best) return best.action;
  for (const e of ents(state)) {
    if (e.owner !== me) continue;
    (getDef(e.defId).abilities || []).forEach((ab, index) => {
      if (!canUseAbility(state, e.id, index)) return;
      const src = { unitId: e.id, index };
      for (const targets of targetOptions(state, me, src, e)) consider({ type: 'ability', unitId: e.id, index, targets }, ab.cost ?? 0);
    });
    if (!main) for (const targetId of getAttackTargets(state, e.id)) consider({ type: 'attack', unitId: e.id, targetId }, 0);
  }
  return best?.action ?? null;
}

// ---------------------------------------------------------------- movement

function attackValue(u, us, t, ts) {
  const dmg = Math.max(1, us.atk - ts.armor);
  const kill = dmg >= t.hp;
  let v = t.kind === 'commander' ? 3 * dmg : kill ? worth(t) + 1 : (0.6 * worth(t) * dmg) / Math.max(1, t.maxHp);
  if (us.range <= RULES.meleeRange && t.kind !== 'emplacement' && ts.atk > 0) {
    const back = Math.max(1, ts.atk - us.armor);
    v -= u.kind === 'commander' ? 2.5 * back : back >= u.hp ? worth(u) : (0.6 * worth(u) * back) / Math.max(1, u.maxHp);
  }
  return v;
}

function goalFor(state, me, u) {
  const s = side(me);
  if (u.kind === 'commander') {
    const foe = state.entities[state.players[1 - me].commanderId];
    const foeArmy = ents(state).filter((e) => e.owner !== me && e.kind === 'unit').length;
    // hunt when not behind on hp and the enemy has little cover or the game drags on
    if (foe && u.hp >= foe.hp && (foeArmy <= 1 || state.turn > 16)) return foe;
    const army = ents(state).filter((e) => e.owner === me && e.kind === 'unit');
    if (!army.length) return { x: s * -15, z: 0 };
    const cx = army.reduce((a, e) => a + e.x, 0) / army.length;
    const cz = army.reduce((a, e) => a + e.z, 0) / army.length;
    const x = s * Math.min(3, Math.max(-20, s * cx - 6));
    return { x, z: cz * 0.5 };
  }
  const enemyCmd = state.entities[state.players[1 - me].commanderId];
  const mine = ents(state).filter((e) => e.owner === me && e.kind === 'unit').length;
  const theirs = ents(state).filter((e) => e.owner !== me && e.kind === 'unit').length;
  if (state.turn > 12 || mine >= theirs + 3) return enemyCmd; // go for the throat
  const open = state.wells.filter((w) => w.owner !== me && !ents(state).some((e) =>
    e.id !== u.id && e.owner === me && e.kind !== 'emplacement' && dist(e, w) <= w.radius));
  if (!open.length) return enemyCmd;
  return open.reduce((b, w) => (dist(u, w) < dist(u, b) ? w : b));
}

function spotScore(state, me, u, us, p, goal, foes) {
  let v = -(goal.kind === 'commander' ? 0.5 : 0.3) * dist(p, goal);
  const here = { x: p.x, z: p.z, radius: u.radius };
  // attack chance from here
  if (!u.attacked && us.atk > 0 && (!u.summoningSick || us.keywords.includes('rush'))) {
    const guarded = foes.some((f) => f.stats.keywords.includes('guard') && edgeDist(here, f.e) <= RULES.guardRadius);
    let best = 0;
    for (const f of foes) {
      if (edgeDist(here, f.e) > us.range) continue;
      if (guarded && !f.stats.keywords.includes('guard')) continue;
      best = Math.max(best, attackValue(u, us, f.e, f.stats));
    }
    v += best;
  }
  // wells
  for (const w of state.wells) {
    if (dist(p, w) > w.radius - 0.05) continue;
    const others = ents(state).some((e) => e.id !== u.id && e.owner === me && e.kind !== 'emplacement' && dist(e, w) <= w.radius);
    let b = others ? 0.3 : w.owner === me ? 2.5 : 6;
    const pl = state.players[me];
    if (!pl.library.length && pl.hand.length < 2) b *= 0.25; // out of cards: mana barely matters
    if (u.kind === 'commander') b *= 0.4;
    v += b;
  }
  // threat next enemy turn
  let risk = 0;
  for (const f of foes) {
    const reach = f.e.kind === 'emplacement' ? 0 : f.stats.move;
    if (f.stats.atk > 0 && f.e.kind !== 'emplacement' && edgeDist(here, f.e) <= reach + f.stats.range) {
      risk += Math.max(1, f.stats.atk - us.armor);
    }
    if (u.kind === 'commander') for (const ab of getDef(f.e.defId).abilities || []) {
      const r = ab.targets?.[0]?.range;
      if (r != null && edgeDist(here, f.e) <= reach + r) risk += 1.5;
    }
  }
  if (u.kind === 'commander') v -= 0.7 * risk;
  else v -= 0.12 * risk + (risk >= u.hp ? 0.15 * worth(u) : 0);
  return v;
}

function bestMove(state, me) {
  const foes = ents(state).filter((e) => e.owner !== me).map((e) => ({ e, stats: getStats(state, e.id) }));
  let best = null;
  for (const u of ents(state)) {
    if (u.owner !== me || !getMoveInfo(state, u.id).canMove) continue;
    const us = getStats(state, u.id);
    const goal = goalFor(state, me, u);
    const cur = spotScore(state, me, u, us, u, goal, foes);
    const aims = [...state.wells, goal];
    for (const f of foes) {
      const d = dist(u, f.e);
      if (d > us.move + us.range + u.radius + f.e.radius + 1) continue;
      const stand = f.e.radius + u.radius + Math.max(0, us.range - 0.15);
      aims.push({ x: f.e.x + ((u.x - f.e.x) / d) * stand, z: f.e.z + ((u.z - f.e.z) / d) * stand });
    }
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      aims.push({ x: u.x + Math.cos(a) * us.move, z: u.z + Math.sin(a) * us.move });
    }
    for (const aim of aims) {
      const to = clampMove(state, u.id, { x: aim.x, z: aim.z });
      if (!to) continue;
      const gain = spotScore(state, me, u, us, to, goal, foes) - cur;
      if (gain > 0.25 && (!best || gain > best.gain)) best = { gain, action: { type: 'move', unitId: u.id, to } };
    }
  }
  return best?.action ?? null;
}
