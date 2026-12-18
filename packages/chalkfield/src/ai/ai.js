// Greedy AI for the v2 rules, any deck on any map. chooseAction(state) -> one legal action for
// state.active (or null once the game is over). Nothing is deck-specific: cards are judged by what
// their effects do to the board.
// - Casts, abilities and attacks are scored by simulating them on a clone and diffing a board
//   evaluation, plus what the evaluation cannot see: the change in strike options for the coming
//   combat (AP grants, pulls/pushes that bring enemies into reach, teleports next to targets, roots
//   that pin enemies), walls that cut enemy shooters' line of sight to the commander, artifact
//   placement, and one step of lookahead for plays that unlock others (mana gains, Reap).
//   Multi-target plays (a unit + where to send it) try a few of each.
// - Moves use a positional score: attack chances (range, LoS, engagement, guard), wells and the
//   archive, artifacts to capture or defend, threat next turn (rooted foes cannot walk), walking
//   distance to the goal round walls and through gates (static distance fields, field.js), and for
//   the commander how many spells in hand come into range. Units staying put for end-of-turn
//   payoffs (notMoved heals) need a better reason to move. Units spread to wells no ally is
//   already closer to (four corners). On a keep map the commander stays inside while hurt or
//   outnumbered and waits at the gate until it has an army.
// Every non-nextPhase action spends something (card, mana, AP, a once-per-turn use), so
// repeated calls always reach the end of the turn; every action is validated before return.
import {
  applyAction, getStats, canCast, canUseAbility, getTargetSpec, isValidTarget, getMoveInfo,
  clampMove, getAttackTargets, validateAction, getDef, hasLoS, isEngaged, wallBetween, RULES, dist, edgeDist,
  deployLine, deployMode, getMap, isWall as isWallObstacle, segHitsObstacle,
} from '../engine/index.js';
import { fieldDist } from './field.js';

const MANA_WEIGHT = 0.5;   // score cost per mana spent (prefers efficient plays)
const CMD_AP = 0.4;        // score cost per commander AP spent before/in combat (it could move)
const MIN_GAIN = 0.15;     // ignore plays worth less than this
const HAND_CARD = 1.4;     // value of a card in hand
const AGGRO = 1.25;        // enemy material counts this much more than ours (favours trading)
const LINE_PULL = 0.4;         // commander: value per span of deploy line gained, per deployable card in hand (max 2)
const LINE_POST = -6;           // ... counted up to this forward x (player-0 frame)

const ents = (s) => Object.values(s.entities).sort((a, b) => a.born - b.born);
const side = (p) => (p === 0 ? 1 : -1);  // +x is "forward" for player 0
const mobile = (e) => e.kind === 'unit' || e.kind === 'commander';
const fxOf = (list) => (list || []).map((fx) => ({ ...fx, op: fx.op ?? fx.type }));
const isWall = (def) => fxOf(def.effects).some((fx) => fx.op === 'summon' && fx.formation === 'line');
const gainsMana = (effects) => fxOf(effects).some((fx) => fx.op === 'mana');
const kws = (def) => def.keywords || [];
const placed = (def) => def.kind === 'unit' || def.kind === 'emplacement' || def.kind === 'artifact';
const linePlaced = (def) => placed(def) && deployMode(def) === 'line';

export function chooseAction(state) {
  if (state.winner !== null || state.phase === 'over') return null;
  const me = state.active;
  let a = null;
  if (state.phase === 'main1' || state.phase === 'main2') a = bestPlay(state, me, true)?.action;
  else if (state.phase === 'combat') a = bestPlay(state, me, false)?.action || bestMove(state, me);
  if (a && !validateAction(state, a)) return a;
  return { type: 'nextPhase' };
}

// ---------------------------------------------------------------- evaluation

function worth(e) {
  if (e.kind === 'commander') return 30;
  const def = getDef(e.defId);
  if (kws(def).includes('blocker')) return 0.4; // wall segments: valued by what they block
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
    const frac = e.kind === 'artifact' ? 1 : e.maxHp > 0 ? Math.max(0, e.hp) / e.maxHp : 0;
    let w = base * (0.45 + 0.55 * frac);
    for (const st of e.statuses) {
      if (st.type === 'burn') w -= 0.4 * st.amount * st.turns;
      else if (st.type === 'shield') w += 0.4 * st.amount;
      else if (st.type === 'stun') w -= 0.25 * base;
      else if (st.type === 'root') w -= 0.1 * base;
    }
    w += 0.02 * (side(e.owner) * e.x + 24); // forward placement is mildly better
    v += sign > 0 ? w : -AGGRO * w;
  }
  for (const w of s.wells) if (w.owner != null) v += w.owner === me ? 3 : -3;
  v += HAND_CARD * s.players[me].hand.length;
  return v;
}

function simulate(state, action) {
  // log and old corpses never matter to a one-action lookahead; skipping them keeps clones cheap
  const s = structuredClone({ ...state, log: [], dead: {} });
  return applyAction(s, action).ok ? s : null;
}

// ---------------------------------------------------------------- attack values

function attackValue(u, us, t, ts) {
  const dmg = Math.max(1, us.atk - ts.armor);
  const kill = dmg >= t.hp;
  if (kill && t.kind === 'commander') return 1000;
  let v = t.kind === 'commander' ? 3 * dmg : kill ? worth(t) + 1 : (0.6 * worth(t) * dmg) / Math.max(1, t.maxHp);
  if (us.range <= RULES.meleeRange && mobile(t) && ts.atk > 0) {
    const back = Math.max(1, ts.atk - us.armor);
    v -= u.kind === 'commander' ? 2.5 * back : back >= u.hp ? worth(u) : (0.6 * worth(u) * back) / Math.max(1, u.maxHp);
  }
  return v;
}

const rooted = (e) => e.statuses.some((st) => st.type === 'root');
const stunned = (e) => e.statuses.some((st) => st.type === 'stun');

// Strike options before combat: for each of my units with AP, the best hit it could make this
// combat (walking first if it has the AP and is not rooted). The change across an action values
// AP grants, pulls/pushes that bring enemies into reach, teleports next to targets and roots.
function strikeValue(s, me) {
  const foes = Object.values(s.entities).filter((t) => t.owner !== me && t.kind !== 'artifact');
  const fstats = new Map();
  const fs = (t) => { if (!fstats.has(t.id)) fstats.set(t.id, getStats(s, t.id)); return fstats.get(t.id); };
  const hits = (n) => [0, 1, 2, 2.9, 3.7][Math.max(0, Math.min(4, n))]; // repeated attacks, slightly diminishing
  let v = 0;
  for (const u of Object.values(s.entities)) {
    if (u.owner !== me || !mobile(u) || u.ap < 1 || stunned(u)) continue;
    const us = getStats(s, u.id);
    if (us.atk <= 0) continue;
    const range = Math.max(us.range, RULES.meleeRange);
    const walk = !rooted(u) && u.ap >= 2 ? us.move : 0;
    let now = 0, later = 0;
    for (const t of foes) {
      const d = edgeDist(u, t);
      if (d > range + walk) continue;
      const a = attackValue(u, us, t, fs(t));
      if (d <= range) now = Math.max(now, a); else later = Math.max(later, a);
    }
    v += (u.kind === 'commander' ? 0.4 : 0.85) * Math.max(now * hits(u.ap), later * hits(u.ap - 1));
  }
  return v;
}

// ---------------------------------------------------------------- target candidates

function project(origin, to, maxD) {
  const d = dist(origin, to);
  if (d <= maxD || d < 1e-6) return { x: to.x, z: to.z };
  return { x: origin.x + ((to.x - origin.x) / d) * maxD, z: origin.z + ((to.z - origin.z) / d) * maxD };
}

function dedupe(pts) {
  const seen = new Set();
  return pts.filter((p) => {
    const k = `${p.x.toFixed(1)},${p.z.toFixed(1)}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function pointCandidates(state, me, origin, spec, def, relocate = false) {
  const enemyCmd = state.entities[state.players[1 - me].commanderId];
  const foes = ents(state).filter((e) => e.owner !== me && e.kind !== 'artifact');
  const reach = (spec.range ?? 40) + (origin.radius || 0) - 0.05;
  const pts = [];
  const aimed = spec.area && spec.area.shape !== 'circle';
  for (const e of foes) {
    pts.push({ x: e.x, z: e.z });
    if (aimed) pts.push(project(origin, e, reach));
  }
  if (spec.area?.shape === 'circle') {
    // midpoints of nearby enemy pairs catch more of a cluster
    for (let i = 0; i < foes.length; i++) for (let j = i + 1; j < foes.length; j++) {
      if (dist(foes[i], foes[j]) < spec.area.radius * 2) pts.push({ x: (foes[i].x + foes[j].x) / 2, z: (foes[i].z + foes[j].z) / 2 });
    }
  }
  if (spec.deploy === 'line') return dedupe(lineCandidates(state, me, spec, def));
  if (relocate) {
    // where a unit could be sent (teleports): onto wells, beside enemies, in front of the commander
    for (const w of state.wells) if (w.owner !== me) pts.unshift({ x: w.x, z: w.z });
    for (const e of foes) for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) pts.push({ x: e.x + Math.cos(a) * (e.radius + 1.2), z: e.z + Math.sin(a) * (e.radius + 1.2) });
    return dedupe(pts);
  }
  if (!spec.area) {
    // summons / placements: forward toward wells and the enemy commander, and beside our own units
    const r = spec.radius || 0.6;
    for (const g of [...state.wells, enemyCmd].filter(Boolean)) {
      for (const f of [1, 0.75, 0.45]) {
        const p = project(origin, g, (reach - r) * f);
        pts.push(p, { x: p.x, z: p.z + 1.6 }, { x: p.x, z: p.z - 1.6 });
      }
    }
    if (def?.kind === 'artifact' || def?.kind === 'emplacement') {
      for (const u of ents(state).filter((e) => e.owner === me && e.kind === 'unit')) {
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI * 2;
          pts.push({ x: u.x + Math.cos(a) * (u.radius + r + 0.3), z: u.z + Math.sin(a) * (u.radius + r + 0.3) });
        }
      }
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        pts.push({ x: origin.x + Math.cos(a) * (origin.radius + r + 1), z: origin.z + Math.sin(a) * (origin.radius + r + 1) });
      }
    }
  }
  return dedupe(pts);
}

// Line deploys (units, emplacements): anywhere at or behind our commander's line. Toward each
// goal as far forward as the line allows (right onto wells/artifacts already behind it), level
// with the commander beside it (guards), and next to our own units.
function lineCandidates(state, me, spec, def) {
  const line = deployLine(state, me);
  const cmd = state.entities[state.players[me].commanderId];
  if (!line || !cmd) return [];
  const r = spec.radius || 0.6;
  const clampX = (x) => (line.back < 0 ? Math.min(x, line.x) : Math.max(x, line.x));
  const pts = [];
  const goals = [...state.wells, ...ents(state).filter((e) => e.kind === 'artifact')];
  const foeCmd = state.entities[state.players[1 - me].commanderId];
  if (foeCmd) goals.push(foeCmd);
  for (const g of goals) {
    const x = clampX(g.x);
    for (const dz of [0, 1.6, -1.6, 3.2, -3.2]) pts.push({ x, z: g.z + dz });
    if (x !== g.x) continue;
    // already behind the line: stand on it / beside it
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2, d = (g.radius || 0.5) + r + 0.2;
      pts.push({ x: g.x + Math.cos(a) * d, z: g.z + Math.sin(a) * d });
    }
  }
  for (const k of [1, 2]) for (const sgn of [1, -1]) pts.push({ x: line.x, z: cmd.z + sgn * (cmd.radius + (2 * k - 1) * r + 0.25 * k) });
  pts.push({ x: line.x + line.back * (cmd.radius + r + 0.25), z: cmd.z });
  for (const u of ents(state).filter((e) => e.owner === me && e.kind === 'unit')) {
    for (const sgn of [1, -1]) pts.push({ x: clampX(u.x), z: u.z + sgn * (u.radius + r + 0.3) });
  }
  if (def?.kind === 'emplacement') {
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      pts.push({ x: clampX(cmd.x + Math.cos(a) * (cmd.radius + r + 1)), z: cmd.z + Math.sin(a) * (cmd.radius + r + 1) });
    }
  }
  return pts;
}

// Where a line-deployed body goes: near what it will want next turn (open wells, artifacts to take
// or hold, the enemy commander late on); guards beside the commander when enemies are close.
function placeBonus(state, me, def, p) {
  const cmd = state.entities[state.players[me].commanderId];
  const all = ents(state);
  const goals = [];
  for (const w of state.wells) if (w.owner !== me) goals.push(w);
  for (const a of all.filter((e) => e.kind === 'artifact' && e.owner !== me)) goals.push(a);
  const foeCmd = state.entities[state.players[1 - me].commanderId];
  if (!goals.length && foeCmd) goals.push(foeCmd);
  let v = 0;
  if (def.kind === 'unit' && goals.length) v -= 0.06 * Math.min(...goals.map((g) => dist(g, p)));
  if (cmd && kws(def).includes('guard')) {
    const close = all.some((e) => e.owner !== me && mobile(e) && dist(e, cmd) <= 14);
    if (close && dist(cmd, p) - cmd.radius - (def.stats?.radius ?? 0.6) <= RULES.guardRadius) v += 0.8;
  }
  return v;
}

// Deploying after the commander has walked forward puts bodies further up the table: in main1,
// hold line deploys for main2 when the commander can still advance.
function holdDeploys(state, me) {
  if (state.phase !== 'main1') return false;
  const cmd = state.entities[state.players[me].commanderId];
  if (!cmd || cmd.ap < 1 || isEngaged(state, cmd) || cmd.hp < 6) return false;
  return side(me) * cmd.x < -6; // already well forward: no point waiting
}

// Cheapest line deploy in hand waiting for main2 (null if none): mana abilities before then
// must leave that much.
function waitingDeploy(state, me) {
  if (state.phase === 'main2') return null;
  const pl = state.players[me];
  let min = null;
  for (const c of pl.hand) {
    const d = getDef(c.defId);
    if (linePlaced(d) && !kws(d).includes('rush') && d.cost <= pl.mana && (min == null || d.cost < min)) min = d.cost;
  }
  return min;
}

function targetOptions(state, me, src, origin, def = null) {
  const specs = getTargetSpec(state, src);
  if (!specs.length) return [[]];
  const cands = (i, n) => {
    const spec = specs[i];
    const want = (e) => (spec.filter === 'enemy' ? e.owner !== me : spec.filter === 'ally' ? e.owner === me : true);
    const list = spec.type === 'unit'
      ? ents(state).filter(want).sort((a, b) => dist(a, origin) - dist(b, origin)).map((e) => ({ id: e.id }))
      : pointCandidates(state, me, origin, spec, def, i > 0);
    return list.filter((t) => isValidTarget(state, src, i, t)).slice(0, n);
  };
  if (specs.length === 1) return cands(0, 16).map((t) => [t]);
  // two targets (e.g. a unit and where it goes): a few of each; facing points are handled by walls
  if (specs.length > 2 || specs[1].facing) return [];
  const out = [];
  const firsts = cands(0, 6), seconds = cands(1, 10);
  for (const a of firsts) for (const b of seconds) out.push([a, b]);
  return out.slice(0, 40);
}

// Enemy shooters that could hit my commander next turn and currently see it.
function shooterThreats(state, me) {
  const cmd = state.entities[state.players[me].commanderId];
  if (!cmd) return [];
  return ents(state).filter((f) => {
    if (f.owner === me || !mobile(f) || f.kind === 'commander') return false;
    const fs = getStats(state, f.id);
    return fs.atk > 0 && fs.range > RULES.meleeRange && edgeDist(f, cmd) <= fs.move + fs.range + 1.5 && hasLoS(state, f, cmd);
  });
}

// Wall options: centred between the commander and the shooters, facing them.
function wallOptions(state, me, uid) {
  const cmd = state.entities[state.players[me].commanderId];
  const threats = shooterThreats(state, me);
  if (!cmd || !threats.length) return [];
  const c = { x: threats.reduce((a, f) => a + f.x, 0) / threats.length, z: threats.reduce((a, f) => a + f.z, 0) / threats.length };
  const d = dist(cmd, c) || 1;
  const ux = (c.x - cmd.x) / d, uz = (c.z - cmd.z) / d;
  const out = [];
  for (const k of [2, 2.8, 3.6, 5]) for (const lat of [0, 1.2, -1.2]) {
    const p = { x: cmd.x + ux * (cmd.radius + k) - uz * lat, z: cmd.z + uz * (cmd.radius + k) + ux * lat };
    if (isValidTarget(state, uid, 0, p)) out.push([p, { x: c.x, z: c.z }]);
  }
  return out;
}

function wallBonus(state, s, me) {
  const cmd = s.entities[s.players[me].commanderId];
  let v = 0;
  for (const f of shooterThreats(state, me)) if (s.entities[f.id] && !hasLoS(s, f, cmd)) v += 1.8 * getStats(state, f.id).atk;
  return v;
}

// Where an artifact sits: safe from capture, and near the units it helps.
function artifactBonus(state, me, def, p) {
  let v = 0;
  const R = (def.captureRadius ?? RULES.captureRadius) + 0.6;
  const near = (e, r) => dist(e, p) <= r + e.radius;
  const mine = ents(state).filter((e) => e.owner === me && mobile(e));
  const foes = ents(state).filter((e) => e.owner !== me && mobile(e));
  const contest = foes.some((f) => near(f, R + getStats(state, f.id).move));
  if (contest && !mine.some((e) => near(e, R))) v -= 0.6 * (1 + 1.8 * def.cost);
  for (const t of def.triggers || []) for (const fx of fxOf(t.effects)) {
    if (fx.op !== 'ap') continue;
    const r = fx.to?.area?.radius ?? 3;
    if (fx.amount > 0) v += 0.5 * mine.filter((e) => e.kind === 'unit' && near(e, r)).length;
    else v += 0.3 * Math.min(3, foes.filter((e) => near(e, r + 4)).length) + 0.2 * state.wells.filter((w) => dist(w, p) <= r + 1).length;
  }
  v -= 0.04 * dist(p, state.entities[state.players[me].commanderId] || p); // keep it home-ish
  return v;
}

// A spell in hand the commander can afford but cannot aim yet: worth walking into range for in
// combat and casting in main2, so commander abilities wait rather than spend the AP and mana.
function plannedSpell(state, me) {
  if (state.phase === 'main2') return false;
  const pl = state.players[me];
  const cmd = state.entities[pl.commanderId];
  if (!cmd) return false;
  const move = getStats(state, cmd.id).move;
  for (const c of pl.hand) {
    const def = getDef(c.defId);
    const spec = def.targets?.[0];
    if (def.kind !== 'spell' || !spec || spec.facing || spec.filter === 'ally' || def.cost > pl.mana) continue;
    const steps = cmd.ap - (def.apCost ?? 0);
    if (steps < 1 || (def.requires || []).some((r) => r.type !== 'wellsHeld' && r.type !== 'phase')) continue;
    if (state.phase === 'main1' && targetOptions(state, me, c.uid, cmd, def).length) continue; // castable now
    const reach = spec.range + (spec.area?.shape === 'circle' ? spec.area.radius : 0) + move * Math.min(steps, 2);
    if (ents(state).some((f) => f.owner !== me && mobile(f) && edgeDist(cmd, f) <= reach)) return true;
  }
  return false;
}

// ---------------------------------------------------------------- casts, abilities, attacks

function bestPlay(state, me, main, depth = 0) {
  const base = evaluate(state, me);
  const strikeNow = state.phase === 'main2' ? 0 : strikeValue(state, me);
  const pl = state.players[me];
  const cmd = state.entities[pl.commanderId];
  const apCost = state.phase === 'main2' ? 0.1 : CMD_AP;
  let best = null;
  const enablers = [];
  const consider = (action, cost, extra = () => 0, enabler = false) => {
    const s = simulate(state, action);
    if (!s) return;
    const strike = action.type === 'attack' || state.phase === 'main2' || s.active !== me ? 0 : strikeValue(s, me) - strikeNow;
    const score = evaluate(s, me) - base - cost + strike + extra(s);
    if (enabler && depth === 0) enablers.push({ score, action, s });
    else if (score > MIN_GAIN && (!best || score > best.score)) best = { score, action };
  };
  let held = state.phase === 'combat';
  if (main && cmd) {
    const tried = new Set();
    const hold = holdDeploys(state, me);
    for (const c of pl.hand) {
      if (tried.has(c.defId) || !canCast(state, c.uid)) continue;
      tried.add(c.defId);
      const def = getDef(c.defId);
      if (hold && linePlaced(def) && !kws(def).includes('rush')) { held = true; continue; }
      const cost = MANA_WEIGHT * def.cost + apCost * (def.apCost ?? 0);
      if (isWall(def)) {
        for (const targets of wallOptions(state, me, c.uid)) consider({ type: 'cast', cardUid: c.uid, targets }, cost, (s) => wallBonus(state, s, me));
        continue;
      }
      for (const targets of targetOptions(state, me, c.uid, cmd, def)) {
        const extra = def.kind === 'artifact' ? () => artifactBonus(state, me, def, targets[0])
          : linePlaced(def) ? () => placeBonus(state, me, def, targets[0]) : () => 0;
        consider({ type: 'cast', cardUid: c.uid, targets }, cost, extra, gainsMana(def.effects));
      }
    }
  }
  // In main phases cards come first; abilities are a mana sink once no card is worth casting.
  if (!(main && best)) {
    const saveCmd = plannedSpell(state, me);
    const keep = held ? waitingDeploy(state, me) : null;
    for (const e of ents(state)) {
      if (e.owner !== me) continue;
      (getDef(e.defId).abilities || []).forEach((ab, index) => {
        if (!canUseAbility(state, e.id, index)) return;
        if (saveCmd && e.kind === 'commander' && (ab.ap ?? RULES.abilityAp) > 0) return;
        if (keep != null && (ab.cost ?? 0) > 0 && pl.mana - ab.cost < keep) return; // keep the mana for main2's deploys
        const src = { unitId: e.id, index };
        const cost = MANA_WEIGHT * (ab.cost ?? 0) + (e.kind === 'commander' ? apCost * (ab.ap ?? RULES.abilityAp) : 0);
        for (const targets of targetOptions(state, me, src, e)) {
          consider({ type: 'ability', unitId: e.id, index, targets }, cost, () => 0, gainsMana(ab.effects));
        }
      });
      if (!main) for (const targetId of getAttackTargets(state, e.id)) consider({ type: 'attack', unitId: e.id, targetId }, 0);
    }
  }
  // One step of lookahead for plays that unlock others (gain mana, kill an ally for a payoff).
  for (const en of enablers) {
    const follow = bestPlay(en.s, me, main, depth + 1);
    const total = en.score + Math.max(0, follow?.score ?? 0);
    if (follow && total > MIN_GAIN && (!best || total > best.score + 0.3)) best = { score: total, action: en.action };
  }
  return best;
}

// ---------------------------------------------------------------- movement

// Does the map wall in this player's start (a keep)? Cast rays from the commander's start spot
// over the forward half: if most hit a wall within 12 spans, the start is a keep, and `front` is the
// nearest forward wall hit (in this player's frame, forward = +x). Cached per map and seat.
const keepCache = new Map();
export function keepOf(state, me) {
  const key = `${state.map}:${me}`;
  if (keepCache.has(key)) return keepCache.get(key);
  const map = getMap(state.map);
  const start = map?.commanders?.[me];
  let res = null;
  if (start) {
    const walls = (state.obstacles || []).filter(isWallObstacle);
    const s = side(me);
    let hits = 0, n = 0, front = Infinity;
    for (let k = -6; k <= 6; k++) {
      const a = (k / 6) * (Math.PI / 2) * 0.95;
      const end = { x: start.x + s * Math.cos(a) * 12, z: start.z + Math.sin(a) * 12 };
      n++;
      if (!walls.some((o) => segHitsObstacle(start, end, o))) continue;
      hits++;
      if (Math.abs(a) > Math.PI / 5) continue;
      let lo = 0, hi = 12; // nearest hit along this ray
      for (let i = 0; i < 14; i++) {
        const m = (lo + hi) / 2;
        const p = { x: start.x + s * Math.cos(a) * m, z: start.z + Math.sin(a) * m };
        if (walls.some((o) => segHitsObstacle(start, p, o))) hi = m; else lo = m;
      }
      front = Math.min(front, s * (start.x + s * Math.cos(a) * hi));
    }
    if (hits / n >= 0.5 && Number.isFinite(front)) res = { front, z: start.z };
  }
  keepCache.set(key, res);
  return res;
}

// Value of staying put this turn: own end-of-turn payoffs for units that did not move
// (a trigger that needs its own source unmoved, or an area that only covers unmoved allies).
function stayValue(state, me, u) {
  let v = 0;
  const missing = (e) => Math.max(0, (e.maxHp ?? 0) - e.hp);
  for (const T of ents(state)) {
    if (T.owner !== me) continue;
    for (const t of getDef(T.defId).triggers || []) {
      if (t.on !== 'turnEnd') continue;
      const selfCond = [].concat(t.cond ?? []).includes('notMoved');
      if (selfCond && T.id !== u.id) continue;
      for (const fx of fxOf(t.effects)) {
        const sel = fx.to;
        const area = sel?.area;
        const covers = (e) => area && dist(e, T) <= area.radius + e.radius;
        if (selfCond && fx.op === 'heal' && area) {
          for (const e of ents(state)) if (e.owner === me && mobile(e) && covers(e)) v += 0.35 * Math.min(fx.amount, missing(e));
          v += 0.2;
        } else if (!selfCond && [].concat(sel?.cond ?? []).includes('notMoved') && covers(u)) {
          v += fx.op === 'heal' ? 0.15 + 0.4 * Math.min(fx.amount, missing(u)) : 0.3;
        }
      }
    }
  }
  return v;
}

function goalFor(state, me, u) {
  const s = side(me);
  const all = ents(state);
  const foeCmd = state.entities[state.players[1 - me].commanderId];
  if (u.kind === 'commander') {
    const foeArmy = all.filter((e) => e.owner !== me && e.kind === 'unit').length;
    const army = all.filter((e) => e.owner === me && e.kind === 'unit');
    // hunt when ahead: the enemy has no cover while we do, it is nearly dead, or the game drags on
    if (foeCmd && u.hp >= foeCmd.hp && u.hp >= 6 && ((foeArmy <= 1 && army.length >= 3) || foeCmd.hp <= 8 || state.turn > 16)) return foeCmd;
    // casting post: within spell reach of the enemy commander, short of the centre line; on a
    // keep map, just inside our own front wall (units sortie through the gates)
    const f = foeCmd || { x: s * 20, z: 0 };
    // on a keep map: back inside while hurt or outnumbered, at the gate until an army has
    // gathered, then out to the casting post like anywhere else
    const keep = keepOf(state, me);
    if (keep) {
      if (u.hp < 8 || army.length + 2 < foeArmy) return { x: s * (keep.front - 2.2), z: keep.z };
      if (army.length < 2) return { x: s * (keep.front + 1), z: keep.z };
    }
    return { x: s * Math.max(-16, Math.min(-4, s * f.x - 12)), z: f.z * 0.5 };
  }
  const mine = all.filter((e) => e.owner === me && e.kind === 'unit').length;
  const theirs = all.filter((e) => e.owner !== me && e.kind === 'unit').length;
  const throat = state.turn > 8 || mine >= theirs + 2 || (foeCmd && foeCmd.hp <= 6); // go for the commander, grabbing what is on the way
  const presence = (p, r) => all.some((e) => e.id !== u.id && e.owner === me && mobile(e) && dist(e, p) <= r + e.radius);
  // a well another of my units is already closer to (and near) is claimed: spread out to others
  const claimed = (w) => all.some((e) => e.id !== u.id && e.owner === me && e.kind === 'unit' &&
    dist(e, w) < dist(u, w) && dist(e, w) <= w.radius + 6);
  const goals = [];
  for (const w of state.wells) if (w.owner !== me && !presence(w, w.radius) && !claimed(w)) goals.push({ p: w, d: dist(u, w) + (throat ? 6 : 0) });
  for (const a of all.filter((e) => e.kind === 'artifact')) {
    const R = RULES.captureRadius;
    const foesNear = all.some((e) => e.owner !== me && mobile(e) && dist(e, a) <= R + 5);
    if (a.owner !== me && !presence(a, R)) goals.push({ p: a, d: dist(u, a) - 2 });
    else if (a.owner === me && foesNear && !presence(a, R)) goals.push({ p: a, d: dist(u, a) - 3 });
  }
  if (throat && foeCmd) goals.push({ p: foeCmd, d: 5 });
  if (!goals.length) return foeCmd;
  return goals.reduce((b, g) => (g.d < b.d ? g : b)).p;
}

// Spells in hand the commander could cast from p in main2 (enemies within reach).
function spellReach(state, me, p, apLeft) {
  const pl = state.players[me];
  const foes = ents(state).filter((e) => e.owner !== me && e.kind !== 'artifact' && !kws(getDef(e.defId)).includes('blocker'));
  const seen = new Set();
  let n = 0;
  for (const c of pl.hand) {
    const def = getDef(c.defId);
    if (seen.has(def.id) || def.kind !== 'spell' || def.cost > pl.mana || (def.apCost ?? 0) > apLeft) continue;
    seen.add(def.id);
    const spec = def.targets?.[0];
    if (!spec || spec.range == null || spec.facing || spec.filter === 'ally') continue;
    const a = spec.area;
    const reach = spec.range + 1 + (a?.shape === 'circle' ? a.radius : 0);
    const len = a && a.shape !== 'circle' ? a.length : reach;
    if (foes.some((f) => edgeDist(p, f) <= Math.min(reach, len) && (spec.type !== 'unit' || hasLoS(state, p, f)))) n++;
  }
  return Math.min(n, 2);
}

function spotScore(state, me, u, us, p, goal, foes, apAfter) {
  // walking distance to the goal (round walls and through gates), straight line + a penalty if cut off
  const gd = fieldDist(state, goal, p, u.radius, us.keywords.includes('flying'));
  let v = -(u.kind === 'commander' ? 0.25 : goal.kind === 'commander' ? 0.5 : 0.3) * (Number.isFinite(gd) ? gd : dist(p, goal) + 30);
  const here = { x: p.x, z: p.z, radius: u.radius };
  // attack chance from here (engagement, LoS, guards in reach protect their neighbours)
  if (apAfter >= RULES.attackAp && us.atk > 0) {
    const engaged = foes.filter((f) => mobile(f.e) && f.stats.atk > 0 && edgeDist(here, f.e) <= RULES.meleeRange && !wallBetween(state, here, f.e));
    const isGuard = (f) => f.stats.keywords.includes('guard');
    const reach = (f) => edgeDist(here, f.e) <= us.range && (edgeDist(here, f.e) <= RULES.meleeRange ? !wallBetween(state, here, f.e) : hasLoS(state, here, f.e));
    const guarded = (f) => !isGuard(f) && foes.some((g) => g !== f && isGuard(g) &&
      edgeDist(g.e, f.e) <= RULES.guardRadius && reach(g));
    let best = 0;
    for (const f of engaged.length ? engaged : foes) {
      if (f.e.kind === 'artifact' || !reach(f) || guarded(f)) continue;
      best = Math.max(best, attackValue(u, us, f.e, f.stats));
    }
    v += best * Math.min(apAfter, 2) * 0.75;
  }
  // wells (the archive draws a card, mana wells pay income)
  const pl = state.players[me];
  const all = ents(state);
  for (const w of state.wells) {
    if (dist(p, w) > w.radius - 0.05) continue;
    const others = all.some((e) => e.id !== u.id && e.owner === me && mobile(e) && dist(e, w) <= w.radius);
    let b = others ? 0.3 : w.owner === me ? 2.5 : 6;
    if (w.type === 'archive' && pl.library.length < 2) b *= 0.2;
    else if (w.type !== 'archive' && !pl.library.length && pl.hand.length < 2) b *= 0.25; // out of cards: mana barely matters
    if (u.kind === 'commander') b *= 0.4;
    v += b;
  }
  // artifacts: stand next to enemy ones to take them, next to threatened own ones to hold them
  if (u.kind === 'unit') {
    for (const a of all.filter((e) => e.kind === 'artifact')) {
      const R = (getDef(a.defId).captureRadius ?? RULES.captureRadius) + u.radius;
      if (dist(p, a) > R - 0.05) continue;
      const others = all.some((e) => e.id !== u.id && e.owner === me && mobile(e) && dist(e, a) <= R);
      if (others) continue;
      const foesNear = foes.some((f) => mobile(f.e) && dist(f.e, a) <= R + f.stats.move + 1);
      if (a.owner !== me) v += 0.8 * worth(a);
      else if (foesNear) v += 0.6 * worth(a);
    }
  }
  // threat next enemy turn
  let risk = 0;
  for (const f of foes) {
    if (!mobile(f.e)) continue;
    const reach = (rooted(f.e) ? 0 : f.stats.move) + f.stats.range;
    if (f.stats.atk > 0 && edgeDist(here, f.e) <= reach) risk += Math.max(1, f.stats.atk - us.armor);
    if (u.kind === 'commander' && u.hp < 6) {
      // nearly dead: also keep out of reach of enemy spells and abilities
      if (f.e.kind === 'commander' || f.stats.keywords.includes('conduit')) {
        if (edgeDist(here, f.e) <= f.stats.move + 11) risk += 1.5;
      }
      for (const ab of getDef(f.e.defId).abilities || []) {
        const r = ab.targets?.[0]?.range;
        if (r != null && edgeDist(here, f.e) <= f.stats.move + r) risk += 1;
      }
    }
  }
  if (u.kind === 'commander') {
    v -= (u.hp < 6 ? 0.9 : 0.5) * risk;
    v += 2.5 * spellReach(state, me, here, apAfter);
    // pull the deploy line forward for the bodies in hand (cast in main2), up to a safe post
    if (u.hp >= 6) {
      const deploys = pl.hand.filter((c) => { const d = getDef(c.defId); return linePlaced(d) && d.cost <= pl.mana; }).length;
      v += LINE_PULL * Math.min(deploys, 2) * Math.min(side(me) * p.x, LINE_POST);
    }
  } else if (goal.kind !== 'commander') v -= 0.12 * risk + (risk >= u.hp ? 0.15 * worth(u) : 0);
  return v;
}

// Units are screened with straight-line projections (cheap, ignores pathing), then only the most
// promising ones get exact paths (clampMove builds a path tree per unit, which dominates AI time).
function bestMove(state, me) {
  const foes = ents(state).filter((e) => e.owner !== me).map((e) => ({ e, stats: getStats(state, e.id) }));
  const cmd = state.entities[state.players[me].commanderId];
  const arts = ents(state).filter((e) => e.kind === 'artifact');
  const plans = [];
  for (const u of ents(state)) {
    if (u.owner !== me) continue;
    const mi = getMoveInfo(state, u.id);
    if (!mi.canMove) continue;
    const us = getStats(state, u.id);
    const goal = goalFor(state, me, u);
    const cur = spotScore(state, me, u, us, u, goal, foes, u.ap);
    const apAfter = u.ap - mi.apCost;
    const aims = [...state.wells, goal, ...arts];
    for (const f of foes) {
      const d = dist(u, f.e);
      if (d > us.move + us.range + u.radius + f.e.radius + 1) continue;
      const stand = f.e.radius + u.radius + Math.max(0, us.range - 0.15);
      aims.push({ x: f.e.x + ((u.x - f.e.x) / d) * stand, z: f.e.z + ((u.z - f.e.z) / d) * stand });
    }
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      aims.push({ x: u.x + Math.cos(a) * us.move, z: u.z + Math.sin(a) * us.move });
      if (u.kind === 'commander') aims.push({ x: u.x + Math.cos(a) * us.move * 0.5, z: u.z + Math.sin(a) * us.move * 0.5 });
    }
    // engaged units pay extra to walk away: only worth it for a clearly better spot
    const threshold = 0.25 + (isEngaged(state, u) ? 1.5 : 0) + (u === cmd ? 0.4 : 0) + stayValue(state, me, u);
    let est = -Infinity;
    for (const aim of aims) {
      const d = dist(u, aim);
      if (d < 0.05) continue;
      const k = Math.min(1, us.move / d);
      const p = { x: u.x + (aim.x - u.x) * k, z: u.z + (aim.z - u.z) * k };
      est = Math.max(est, spotScore(state, me, u, us, p, goal, foes, apAfter) - cur - threshold);
    }
    plans.push({ u, us, goal, cur, apAfter, aims, threshold, est });
  }
  plans.sort((a, b) => b.est - a.est);
  let best = null, exact = 0;
  for (const pl of plans) {
    if (best && (exact >= 3 || pl.est < best.gain - pl.threshold - 1)) break;
    exact++;
    const { u, us, goal, cur, apAfter, threshold } = pl;
    const seen = new Set();
    for (const aim of pl.aims) {
      const to = clampMove(state, u.id, { x: aim.x, z: aim.z });
      if (!to) continue;
      const key = `${to.x.toFixed(2)},${to.z.toFixed(2)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const gain = spotScore(state, me, u, us, to, goal, foes, apAfter) - cur;
      if (gain > threshold && (!best || gain > best.gain)) best = { gain, action: { type: 'move', unitId: u.id, to } };
    }
    if (exact >= 6 && !best) break; // nobody near the top wants to move: done
  }
  return best?.action ?? null;
}
