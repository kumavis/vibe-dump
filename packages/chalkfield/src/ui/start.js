// Start-screen / lobby building blocks (pure HTML strings; main.js wires the clicks).
// Everything is built from the registries, so new decks and maps show up on their own:
//   decks: data DECKS { id: { id, name, blurb?, commander } }  (commander = defId)
//   maps:  engine MAPS { id: { id, name, blurb, commanders, wells, obstacles } }
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Fallback blurbs for decks whose registry entry has none.
const BLURB = {
  ashen: 'Necromancer swarm, death triggers, plague circles',
  brass: 'Clockwork gun line, emplacements, cone and line blasts',
  thornwild: 'Beasts and growth: big bodies, groves, roots and thorns',
  stormglass: 'Storm and tide: shoves, teleports, flyers, chain lightning',
};
// Deck accents (start screen and lobby only; a deck's own `color` wins). In play, sides are always told apart by the SEAT
// colours (red / teal), never by deck, so a mirror match reads fine.
const ACCENT = { ashen: '#7b6a92', brass: '#b8862b', thornwild: '#4f8a3a', stormglass: '#3a86b8' };
const SPARE = ['#a0526b', '#5e7d8c', '#8c6d3f', '#6b8c5e'];
export function deckAccent(id, ids = []) {
  if (ACCENT[id]) return ACCENT[id];
  const i = ids.indexOf(id);
  return SPARE[(i < 0 ? id.length : i) % SPARE.length];
}

export function deckInfo(deck, getDef) {
  let cmd = null;
  try { cmd = getDef(deck.commander)?.name || null; } catch { /* unknown */ }
  return { id: deck.id, name: deck.name || deck.id, blurb: deck.blurb || deck.description || BLURB[deck.id] || '', commander: cmd };
}

/** Grid of deck buttons (data-v = deck id). */
export function deckButtons(decks, selected, getDef) {
  const ids = decks.map((d) => d.id);
  return decks.map((d) => {
    const k = deckInfo(d, getDef);
    return `<button data-v="${esc(k.id)}" class="cf-deck${k.id === selected ? ' cf-on' : ''}" style="--acc:${esc(d.color || deckAccent(k.id, ids))}">
      <b>${esc(k.name)}</b><span>${esc(k.blurb)}</span>${k.commander ? `<span class="cf-cmd">Commander: ${esc(k.commander)}</span>` : ''}</button>`;
  }).join('');
}

/** Small chips (data-v); `items` = [{id, name}]. */
export function chips(items, selected) {
  return items.map((it) => `<button data-v="${esc(it.id)}" class="${it.id === selected ? 'cf-on' : ''}">${esc(it.name)}</button>`).join('');
}

// Top-down mini-map, player 0 (red) on the left. Field is x[-24,24] z[-16,16]; svg y = z.
const SEAT = ['#d8432a', '#139d8f'];
export function miniMap(map, { w = 120, cls = '' } = {}) {
  if (!map) {   // "Random": a blank field with a question mark
    return `<svg class="cf-mini ${cls}" viewBox="-24 -16 48 32" width="${w}" height="${(w * 2) / 3}" aria-hidden="true">
      <rect x="-24" y="-16" width="48" height="32" rx="1.5" fill="#f7f5f0" stroke="#cfcbc2" stroke-width="0.6"/>
      <text x="0" y="6" text-anchor="middle" font-size="18" font-weight="800" fill="#b9b6af">?</text></svg>`;
  }
  const parts = [];
  parts.push('<rect x="-24" y="-16" width="48" height="32" rx="1.5" fill="#f7f5f0" stroke="#cfcbc2" stroke-width="0.6"/>');
  parts.push('<line x1="0" y1="-16" x2="0" y2="16" stroke="#e2ded6" stroke-width="0.35" stroke-dasharray="1.2 1"/>');
  for (const wl of map.wells || []) {
    if (wl.type === 'archive') {
      const r = wl.radius * 0.8;
      parts.push(`<rect x="${wl.x - r}" y="${wl.z - r}" width="${2 * r}" height="${2 * r}" transform="rotate(45 ${wl.x} ${wl.z})" fill="rgba(240,164,0,0.18)" stroke="#c88a00" stroke-width="0.6"/>`);
    } else {
      parts.push(`<circle cx="${wl.x}" cy="${wl.z}" r="${wl.radius}" fill="rgba(47,111,214,0.12)" stroke="#2f6fd6" stroke-width="0.6"/>`);
      parts.push(`<circle cx="${wl.x}" cy="${wl.z}" r="0.7" fill="#2f6fd6"/>`);
    }
  }
  for (const o of map.obstacles || []) {
    if (o.shape === 'wall') parts.push(`<line x1="${o.x1}" y1="${o.z1}" x2="${o.x2}" y2="${o.z2}" stroke="#5b5f69" stroke-width="${Math.max(0.9, o.thickness)}" stroke-linecap="round"/>`);
    else parts.push(`<circle cx="${o.x}" cy="${o.z}" r="${o.radius}" fill="#bdb8ae"/>`);
  }
  (map.commanders || []).forEach((c, i) => parts.push(`<circle cx="${c.x}" cy="${c.z}" r="1.4" fill="${SEAT[i]}" stroke="#fff" stroke-width="0.5"/>`));
  return `<svg class="cf-mini ${cls}" viewBox="-24.5 -16.5 49 33" width="${w}" height="${(w * 33) / 49}" role="img" aria-label="${esc(map.name)} map">${parts.join('')}</svg>`;
}

/** Map cards (data-v = map id, plus 'random' first). */
export function mapButtons(maps, selected) {
  return [{ id: 'random', name: 'Random', map: null }, ...maps.map((m) => ({ id: m.id, name: m.name, map: m }))]
    .map((m) => `<button data-v="${esc(m.id)}" class="cf-map${m.id === selected ? ' cf-on' : ''}" title="${esc(m.map?.blurb || 'A random map')}">${miniMap(m.map, { w: 96 })}<b>${esc(m.name)}</b></button>`).join('');
}

/** A map preview block for lobbies: mini-map + name + blurb. */
export function mapBlock(map) {
  if (!map) return '';
  return `<div class="cf-mapblock">${miniMap(map, { w: 108 })}<div><div class="cf-plabel">Map</div><b>${esc(map.name)}</b><div class="cf-dim">${esc(map.blurb)}</div></div></div>`;
}
