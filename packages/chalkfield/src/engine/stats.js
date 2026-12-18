// Effective stats: base stats from the def, then every modifier applied in
// timestamp order: own mods carry the stamp of when they were applied, aura
// mods the age of their source (both on the state.nextId clock).
import { RULES } from './config.js';
import { dist, edgeDist, isWall, segHitsObstacle } from './geometry.js';
import { getDef } from './registry.js';

export const getEnt = (state, id) => (id == null ? null : state.entities[id] || state.dead[id] || null);
export const byBorn = (a, b) => a.born - b.born;

// 'ally' | 'enemy' | 'all' | 'any' relative to `controller`.
export function passFilter(e, filter, controller) {
  if (filter === 'ally') return e.owner === controller;
  if (filter === 'enemy') return e.owner !== controller;
  return true;
}

export function getStats(state, id) {
  const e = getEnt(state, id);
  if (!e) return null;
  const def = getDef(e.defId);
  const st = def.stats || {};
  const s = {
    atk: st.atk ?? 0,
    armor: st.armor ?? 0,
    move: st.move ?? 0,
    range: st.range ?? RULES.defaultRange,
    maxHp: st.hp ?? 1,
    ap: st.ap ?? (e.kind === 'commander' ? RULES.commanderAp : RULES.ap),
    radius: e.radius,
    keywords: [...(def.keywords || [])],
  };
  const mods = e.mods.map((m) => ({ ...m }));
  if (state.entities[e.id]) {
    for (const a of Object.values(state.entities)) {
      const auras = getDef(a.defId).auras;
      if (!auras) continue;
      for (const aura of auras) {
        if (a.id === e.id && !aura.self) continue;
        if (!passFilter(e, aura.filter || 'ally', a.owner)) continue;
        if (aura.radius != null && dist(a, e) > aura.radius + e.radius + RULES.eps) continue; // null = global
        for (const m of aura.mods || []) mods.push({ ...m, stamp: a.born });
      }
    }
  }
  mods.sort((x, y) => x.stamp - y.stamp);
  for (const m of mods) {
    const stat = m.stat === 'hp' ? 'maxHp' : m.stat;
    if (stat === 'keyword' || stat === 'keywords') {
      if (m.remove) s.keywords = s.keywords.filter((k) => k !== m.keyword);
      else if (m.keyword && !s.keywords.includes(m.keyword)) s.keywords.push(m.keyword);
    } else if (m.set != null) s[stat] = m.set;
    else s[stat] = (s[stat] ?? 0) + (m.amount ?? 0);
  }
  for (const k of ['atk', 'armor', 'move', 'range', 'maxHp', 'ap']) s[k] = Math.max(0, s[k]);
  if (e.kind === 'emplacement' || e.kind === 'artifact') s.move = 0;
  if (e.kind === 'artifact') { s.atk = 0; s.ap = 0; s.maxHp = null; }
  return s;
}

export const hasKeyword = (state, id, kw) => !!getStats(state, id)?.keywords.includes(kw);
export const hasStatus = (e, type) => !!e?.statuses.some((s) => s.type === type);
export const isStunned = (e) => hasStatus(e, 'stun');
export const isMobileKind = (e) => e.kind === 'unit' || e.kind === 'commander';

// A map wall cuts the centre line a-b: fighters on opposite sides of a wall are never
// in melee (wall thickness < melee range), and nothing reaches through one.
export const wallBetween = (state, a, b) => (state.obstacles || []).some((o) => isWall(o) && segHitsObstacle(a, b, o));

// Enemies `e` is engaged with: non-emplacement, non-artifact enemies with atk > 0
// within melee range (edge to edge), not across a map wall.
export function engagers(state, e) {
  if (!isMobileKind(e)) return [];
  return Object.values(state.entities).filter((o) => o.owner !== e.owner && isMobileKind(o) &&
    edgeDist(e, o) <= RULES.meleeRange + RULES.eps && getStats(state, o.id).atk > 0 && !wallBetween(state, e, o)).sort(byBorn);
}
export const isEngaged = (state, e) => engagers(state, e).length > 0;

// Entity conditions shared by TargetSpec `cond`, selector `cond` and trigger `cond`:
// 'damaged' (hp below max), 'engaged', 'notMoved' (no voluntary move this turn), 'rooted'.
// Unknown/object conditions return null (the caller handles them).
export function entityCond(state, e, c) {
  if (c === 'damaged') return !!e && e.kind !== 'artifact' && e.hp < getStats(state, e.id).maxHp;
  if (c === 'engaged') return !!e && isEngaged(state, e);
  if (c === 'notMoved') return !!e && isMobileKind(e) && !e.moved;
  if (c === 'rooted') return hasStatus(e, 'root');
  return null;
}
export const condsOk = (state, e, cond) => (cond == null ? true : [].concat(cond).every((c) => entityCond(state, e, c) !== false));
