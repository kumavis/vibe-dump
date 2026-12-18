// Effective stats: base stats from the def, then every modifier (own mods +
// auras from nearby entities) applied in source-entity age order, oldest first.
import { RULES } from './config.js';
import { dist } from './geometry.js';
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
        if (dist(a, e) > aura.radius + e.radius + RULES.eps) continue;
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
  for (const k of ['atk', 'armor', 'move', 'range', 'maxHp']) s[k] = Math.max(0, s[k]);
  if (e.kind === 'emplacement') s.move = 0;
  return s;
}

export const hasKeyword = (state, id, kw) => !!getStats(state, id)?.keywords.includes(kw);
export const hasStatus = (e, type) => !!e?.statuses.some((s) => s.type === type);
export const isStunned = (e) => hasStatus(e, 'stun');
