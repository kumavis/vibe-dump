// DOM HUD: flat, dark ink on white, absolutely positioned over the canvas.
// Pure presentation: reads state through the engine's query API and reports
// clicks through callbacks (onCard, onNext, onEndTurn, onAbility, onRematch).
// Perspective comes from setMode({ canAct, viewSeat, spectator, names? }) when the
// integrator sets one, else from isHumanTurn (local AI / hotseat games).
import { play as playSound } from '../view/sfx.js';

const PHASES = [['main1', 'Main'], ['combat', 'Combat'], ['main2', 'Main'], ['end', 'End']];
const DECK_NAMES = { ashen: 'Ashen Covenant', brass: 'Brass Foundry' };
// A well's name from where it sits (any map): north = -z, west = -x (player 0's side).
export function wellName(w) {
  const ns = w.z < -3 ? 'north' : w.z > 3 ? 'south' : '', ew = w.x < -3 ? 'west' : w.x > 3 ? 'east' : '';
  const where = ns && ew ? `${ns}-${ew}` : ns || ew || 'centre';
  return /^h\d/.test(w.id) ? `${ew || where} home` : where;
}
const KIND_LABEL = { unit: 'Unit', spell: 'Spell', emplacement: 'Emplacement', commander: 'Commander', artifact: 'Artifact' };
const STATUS_WORD = { stun: 'stunned', burn: 'burning', shield: 'shielded', root: 'rooted' };
const PHASE_WORD = { main1: 'first main phase', combat: 'combat', main2: 'second main phase' };
export const KEYWORD_HELP = {
  rush: 'Arrives with full AP: can move and attack the turn it lands.',
  guard: 'An enemy that could hit this guard must hit it before anything of ours within 3 spans of it.',
  flying: 'Moves in a straight line over obstacles, walls and bases.',
  blocker: 'Blocks movement and line of sight, like a wall.',
  conduit: 'Your spells marked "conduit" can be cast from here instead of your commander.',
  ranged: 'Attacks from a distance; ranged attacks take no strike-back.',
};

// Hand geometry (px). Card is HAND.w x HAND.h, anchored at the strip's bottom centre; the CSS in
// style.css places it per state (rest / tuck / ext) and must agree with these zone heights:
//   rest: cards peek 58px (selected 80px)  -> strip 84px tall
//   tuck: cards peek 28px (selected 44px)  -> strip 46px tall (aiming: keep the board clickable)
//   ext:  cards sit 10px above the bottom, the emphasised one lifts 20px and scales 1.14
//         (10 + 20 + 176 * 1.14 = 231)      -> strip 238px tall
export const HAND = { w: 124, h: 176, pad: 12, gap: 14, overhang: 10, maxStep: 132, zone: { rest: 84, tuck: 46, ext: 238 } };

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fmt = (n) => (Number.isInteger(n) ? String(n) : (+n).toFixed(1));
export const spans = (n) => `${fmt(n)} span${n === 1 ? '' : 's'}`;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

function h(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}

export function areaText(a) {
  if (!a) return '';
  if (a.shape === 'circle') return `circle, radius ${spans(a.radius)}`;
  if (a.shape === 'cone') return `${fmt(a.angle)}\u00b0 cone, ${spans(a.length)} long`;
  if (a.shape === 'line') return `line ${fmt(a.length)} \u00d7 ${spans(a.width)}`;
  return a.shape;
}

export function specText(spec) {
  if (!spec) return '';
  if (spec.facing) return 'a facing point';
  const who = spec.type === 'unit' ? `${spec.filter && spec.filter !== 'any' ? spec.filter + ' ' : ''}${spec.kind && spec.kind !== 'unit' ? spec.kind : 'unit'}` : 'point';
  const rng = spec.range != null ? ` within ${spans(spec.range)}` : '';
  return `${who}${rng}${spec.area ? ' \u00b7 ' + areaText(spec.area) : ''}`;
}

const needsLoS = (spec) => !spec.facing && (spec.los ?? spec.type === 'unit');
// cone/line areas are aimed at a point anywhere, but only hit units with LoS from the origin
const sweeps = (spec) => spec.area?.shape === 'cone' || spec.area?.shape === 'line';

// Small icon chips for a card or ability: [{ icon, title, cls? }]
export function cardIcons(def, E = null) {
  const out = [];
  if (E?.deployMode && ['unit', 'emplacement', 'artifact'].includes(def.kind)) {
    if (E.deployMode(def) === 'line') out.push({ icon: '\u2759', cls: 'cf-ic-deploy', title: `Deploys anywhere behind your commander's line, or within ${spans(E.RULES.deployRing)} of your commander or a conduit. Walk your commander forward to deploy further up.` });
    else out.push({ icon: '\u25cc', cls: 'cf-ic-deploy', title: `Placed within ${spans(E.RULES.deployRange)} of your commander, in any direction.` });
  }
  const specs = def.kind === 'spell' ? def.targets || [] : [];
  if (def.kind === 'spell' && specs.length) {
    if (specs.some(needsLoS)) out.push({ icon: '\u25ce', cls: 'cf-ic-direct', title: 'Direct: needs line of sight from your commander to the target (walls and obstacles block it).' });
    else if (specs.some(sweeps)) out.push({ icon: '\u25ce', cls: 'cf-ic-direct', title: 'Direct: the cone or line only hits what its origin can see (walls and obstacles shadow it).' });
    else out.push({ icon: '\u2312', cls: 'cf-ic-indirect', title: 'Indirect: lobbed over walls and obstacles, no line of sight needed.' });
  }
  if (specs.some((s) => s.origin === 'conduit')) out.push({ icon: '\u2726', title: 'Conduit: can be cast from your commander or any of your conduit units, whichever reaches.' });
  if (specs.some((s) => s.facing) || (def.effects || []).some((fx) => fx.formation === 'line')) out.push({ icon: '\u2550', title: 'Wall: pick where it stands, then which way it faces.' });
  for (const s of specs) for (const c of [].concat(s.cond ?? [])) {
    if (c === 'damaged') out.push({ icon: '\u2665', title: 'Target must be damaged.' });
    else if (c === 'engaged') out.push({ icon: '\u2694', title: 'Target must be engaged in melee.' });
    else if (c?.nearAllyKind) out.push({ icon: '\u25c8', title: `Target must be within ${spans(c.within ?? 0)} of one of your ${c.nearAllyKind}s.` });
  }
  for (const r of def.requires || []) {
    if (r.type === 'commanderNotEngaged') out.push({ icon: '\u26e8', cls: 'cf-ic-req', title: 'Requires: your commander is not engaged.' });
    else if (r.type === 'allyDiedThisTurn') out.push({ icon: '\u271d', cls: 'cf-ic-req', title: 'Requires: one of your units died this turn.' });
    else if (r.type === 'controls') out.push({ icon: `${r.min ?? 1}\u00d7`, cls: 'cf-ic-req', title: `Requires: you control ${plural(r.min ?? 1, r.kind || 'unit')}${r.defId ? ' of that type' : ''}.` });
    else if (r.type === 'wellsHeld') out.push({ icon: `\u25c9${r.min ?? 1}`, cls: 'cf-ic-req', title: `Requires: you hold ${plural(r.min ?? 1, 'well')}.` });
    else if (r.type === 'phase') out.push({ icon: r.phase === 'combat' ? 'C' : 'M', cls: 'cf-ic-req', title: `Only in ${PHASE_WORD[r.phase] || r.phase}.` });
  }
  return out;
}

/**
 * Passive areas an entity of this def projects around itself, for the board's passive rings:
 * [{ radius, side:'ally'|'enemy'|'any'|'capture', label }]. `side` is relative to the entity's
 * owner (who it helps / hurts); `mine` = the owner is the viewer, so labels say "your" / "their".
 * Every one of these is measured by the engine from the entity's CENTRE to the other piece's
 * centre, and a piece counts as inside when its base overlaps the circle
 * (dist <= radius + target.radius: auras in engine/stats.js, trigger `within` in engine/stack.js,
 * self-centred circle areas in engine/geometry.js inArea, artifact capture in engine/core.js).
 * So a ring drawn at exactly `radius` around the centre is exact: "a base touching the ring is in".
 * Global auras (radius null) and non-circular / non-self areas are skipped.
 */
export function passiveAreas(def, { mine = true, captureRadius = 2.5, getDef = null } = {}) {
  if (!def || !['unit', 'emplacement', 'artifact', 'commander'].includes(def.kind)) return [];
  const out = [];
  const side = (f, dflt) => ({ ally: 'ally', self: 'ally', enemy: 'enemy', any: 'any', all: 'any' })[f || dflt] || 'any';
  const whose = (s) => (s === 'ally' ? (mine ? 'Your units' : 'Their units') : s === 'enemy' ? (mine ? 'Enemies' : 'Your units') : 'All units');
  const sign = (n) => `${n >= 0 ? '+' : '\u2212'}${Math.abs(n)}`;
  const modText = (m) => (m.keyword ? m.keyword : m.set != null ? `${m.stat} = ${m.set}` : `${sign(m.amount ?? 0)} ${m.stat}`);
  const fxText = (fx) => {
    const op = fx.op ?? fx.type;
    if (op === 'damage') return `${fx.amount} dmg`;
    if (op === 'heal') return fx.to === 'self' ? `heals itself ${fx.amount}` : `heal ${fx.amount}`;
    if (op === 'ap') return `${sign(fx.amount ?? 0)} AP`;
    if (op === 'status') return `${fx.type ?? fx.status ?? 'status'}`;
    if (op === 'summon') { let n = null; try { n = getDef?.(fx.unit)?.name; } catch { /* unknown */ } return `raise a ${n || 'token'}`; }
    if (op === 'mod') return modText(fx);
    if (op === 'push' || op === 'pull') return `${op === 'push' ? 'pushed' : 'pulled'} ${fx.distance ?? ''}`.trim();
    return op || 'effect';
  };
  const periodic = (t) => t.on === 'turnStart' || t.on === 'turnEnd';
  const when = (t) => (!periodic(t) ? '' : (t.who || 'self') === 'enemy' ? (mine ? ' on their turn' : ' on your turn') : (t.who || 'self') === 'any' ? ' every turn' : mine ? ' on your turn' : ' on their turn');
  for (const a of def.auras || []) {
    if (a.radius == null) continue; // global aura: nothing to draw
    const s = side(a.filter, 'ally');
    out.push({ radius: a.radius, side: s, label: `${whose(s)} ${(a.mods || []).map(modText).join(', ')}` });
  }
  for (const t of def.triggers || []) {
    if (t.within != null) {
      const s = side(t.who, 'any'), what = (t.effects || []).map(fxText).join(', ');
      const ev = t.on === 'died' ? `${s === 'any' ? 'A' : s === 'ally' ? (mine ? 'Your' : 'Their') : (mine ? 'Enemy' : 'Your')} ${t.kind || 'unit'} dies here` : t.on;
      out.push({ radius: t.within, side: s, label: `${ev}: ${what}` });
    }
    if ((t.who || 'self') === 'self' && !periodic(t)) continue; // one-shot reactions (onSummon...): not passive
    for (const fx of t.effects || []) {
      const to = fx.to;
      if (to?.area?.shape === 'circle' && to.at === 'self') {
        const s = side(to.filter, 'enemy');
        out.push({ radius: to.area.radius, side: s, label: `${whose(s)} ${fxText(fx)}${when(t)}` });
      } else if (to && typeof to === 'object' && to.from === 'self' && to.range != null) {
        // Reach measured from this entity (Lightning Rod's "nearest enemy within 5").
        const s = side(to.filter, 'enemy'), n = to.chain ?? to.count ?? 1;
        const who = s === 'enemy' ? (mine ? 'enemy' : 'of your units') : s === 'ally' ? (mine ? 'of your units' : 'enemy') : 'unit';
        const ev = t.on === 'cast' ? ` when ${mine ? 'you' : 'they'} cast${t.cardKind ? ` a ${t.cardKind}` : ''}` : when(t);
        out.push({ radius: to.range, side: s, label: `Nearest ${n > 1 ? `${n} ` : ''}${who} ${fxText(fx)}${ev}` });
      }
    }
  }
  // Fixed items: the reach of their activated abilities.
  if (def.kind === 'emplacement' || def.kind === 'artifact') {
    for (const ab of def.abilities || []) {
      const r = Math.max(0, ...(ab.targets || []).map((tg) => tg.range ?? 0));
      if (r > 0) out.push({ radius: r, side: side((ab.targets || [])[0]?.filter, 'any'), label: `${ab.name || 'Ability'} range` });
    }
  }
  if (def.kind === 'artifact') out.push({ radius: def.captureRadius ?? captureRadius, side: 'capture', label: 'Capture zone' });
  return out;
}
const iconsHtml = (list) => list.map((i) => `<span class="cf-ic ${i.cls || ''}" title="${esc(i.title)}">${esc(i.icon)}</span>`).join('');

export class Hud {
  constructor(root, { engine, getCard, isHumanTurn }) {
    this.root = root;
    this.E = engine;
    this.getCard = getCard;
    this.isHumanTurn = isHumanTurn || ((s) => s.controllers?.[s.active] !== 'ai');
    this.mode = null;
    this.cb = {};
    this.state = null;
    this.sel = { cardUid: null, entityId: null };
    this.inspectId = null;
    this.interactive = false;
    this.lastLog = null;
    this.stackEls = new Map();
    root.classList.add('cf-hud');
    root.innerHTML = '';
    const add = (cls, html) => root.appendChild(h('div', cls, html));
    this.elTurn = add('cf-turn');
    this.elP = [add('cf-player cf-p0'), add('cf-player cf-p1')];
    this.elInspect = add('cf-panel cf-inspect cf-hidden');
    this.elFeed = add('cf-panel cf-feed', '<div class="cf-title">Stack &amp; log</div><div class="cf-feed-list"></div>');
    this.elFeedList = this.elFeed.querySelector('.cf-feed-list');
    this.elMana = add('cf-panel cf-mana');
    this.elHand = add('cf-hand');
    this.elHandNote = add('cf-handnote cf-hidden');
    this.elPrompt = add('cf-prompt cf-hidden');
    this.elToast = add('cf-toast cf-hidden');
    this.elCtl = add('cf-panel cf-turnctl',
      `<div class="cf-phases"></div>
       <div class="cf-btnrow"><button class="cf-next" title="Next phase (Space)">Next <kbd>Space</kbd></button>
       <button class="cf-end" title="End turn (E)">End turn <kbd>E</kbd></button></div>`);
    this.elPhases = this.elCtl.querySelector('.cf-phases');
    this.elPhases.innerHTML = [['draw', 'Draw'], ...PHASES].map(([k, l]) => `<span data-ph="${k}">${l}</span>`).join('<i>\u203a</i>');
    this.btnNext = this.elCtl.querySelector('.cf-next');
    this.btnEnd = this.elCtl.querySelector('.cf-end');
    this.elHint = add('cf-hint', 'Click select \u00b7 Right-click / Esc cancel \u00b7 1-7 cards<br>Right-drag orbit \u00b7 Wheel zoom \u00b7 WASD pan');
    // Touch only (html.cf-touch): hints, Cancel (touch has no Esc / right-click) and a view reset.
    this.elHintTouch = add('cf-hint cf-hint-touch', 'Tap select \u00b7 Drag to aim, lift to act \u00b7 Hold to look<br>Drag pans \u00b7 Two fingers: pinch zoom, twist turn');
    this.elTouchBar = add('cf-touchbar',
      `<button class="cf-recentre" title="Recentre the view">\u2316 View</button>
       <button class="cf-cancel cf-hidden">\u2715 <span>Cancel</span></button>`);
    this.btnCancel = this.elTouchBar.querySelector('.cf-cancel');
    this.btnCancel.onclick = () => this.cb.onCancel?.();
    this.elTouchBar.querySelector('.cf-recentre').onclick = () => this.cb.onRecentre?.();
    // the log folds to its title on small / touch screens (style.css); the title toggles it
    this.elFeed.querySelector('.cf-title').addEventListener('click', () => this.elFeed.classList.toggle('cf-open'));
    this.elBanner = add('cf-banner cf-hidden');
    this.elOver = add('cf-over cf-hidden');

    // Buttons never take focus, so Space/E stay keyboard shortcuts.
    root.addEventListener('mousedown', (e) => { if (e.target.closest('button')) e.preventDefault(); });
    this.btnNext.onclick = () => this.cb.onNext?.();
    this.btnEnd.onclick = () => this.cb.onEndTurn?.();
    // The hand is one fixed hover strip (.cf-hand itself; the cards inside never take the
    // pointer). Inside it the hand is extended, and the card under the cursor is found from the
    // mouse x against fixed column boundaries, so no card transform can ever move the target out
    // from under the cursor (no hover flicker). Geometry: HAND at the top of this file.
    this.handExt = false; this.handHot = -1; this._handX = null; this._handCards = []; this._handArmed = true;
    this._zoom = -1;
    // mouse events a touch screen synthesises after a tap (touch has its own handlers below)
    const fromTouch = (e) => (e.pointerType && e.pointerType !== 'mouse') || performance.now() - (this._touchT ?? -1e9) < 900;
    this.elHand.addEventListener('mousemove', (e) => { if (!fromTouch(e)) this._handPointer(e.clientX); });
    this.elHand.addEventListener('mouseleave', (e) => { if (!fromTouch(e)) this._handPointer(null); });
    this.elHand.addEventListener('click', (e) => {
      if (fromTouch(e)) return;
      const i = this._handIndex(e.clientX), c = this._handCards[i];
      if (c) this.cb.onCard?.(c.uid, i);
    });
    this._listenHandTouch();
    this._onResize = () => { this._handHtml = null; if (this.state) this.renderHand(); };
    window.addEventListener('resize', this._onResize);
    this.elInspect.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-ab]');
      if (b && !b.disabled) this.cb.onAbility?.(b.dataset.unit, +b.dataset.ab);
    });
  }

  on(callbacks) { Object.assign(this.cb, callbacks); }

  // ---------------------------------------------------------------- mode
  /** See src/ui/index.js. null restores the local default (isHumanTurn). */
  setMode(mode) {
    this.mode = mode ? { canAct: !!mode.canAct && !mode.spectator, viewSeat: mode.viewSeat ?? null, spectator: !!mode.spectator, names: mode.names || null } : null;
    if (this.state) this.update(this.state);
  }
  canAct(s = this.state) { return this.mode ? this.mode.canAct : this.isHumanTurn(s); }

  // ---------------------------------------------------------------- naming
  def(id) { try { return this.getCard(id) || null; } catch { return null; } }
  cardName(defId) { return this.def(defId)?.name || defId; }
  ent(id) { return this.state && id != null ? (this.state.entities[id] || this.state.dead?.[id] || null) : null; }
  entName(id) { const e = this.ent(id); return e ? this.cardName(e.defId) : 'something'; }
  deckName(p) {
    const id = this.state.players[p].deckId;
    let name;
    try { name = this.E.getRegistry?.().DECKS?.[id]?.name; } catch { /* no registry */ }
    return name || DECK_NAMES[id] || id[0].toUpperCase() + id.slice(1);
  }
  ctrl(p) { return this.state.controllers?.[p] || 'human'; }
  hotseat() { return !this.mode && this.ctrl(0) === 'human' && this.ctrl(1) === 'human'; }
  who(p) {
    const m = this.mode;
    if (m) {
      if (m.names?.[p]) return m.names[p];
      if (m.viewSeat == null || m.spectator) return `Player ${p + 1}`;
      return p === m.viewSeat ? 'You' : this.ctrl(p) === 'ai' ? 'AI' : 'Opponent';
    }
    return this.hotseat() ? `Player ${p + 1}` : this.ctrl(p) === 'ai' ? 'AI' : 'You';
  }
  // Whose hand / perspective the HUD shows (null: nobody's hand, e.g. a spectator).
  viewer(s = this.state) {
    if (this.mode) return this.mode.viewSeat;
    if (this.isHumanTurn(s)) return s.active;
    const i = (s.controllers || []).indexOf('human');
    return i >= 0 ? i : 0;
  }
  tag(p, text) { return `<b class="cf-o${p}">${esc(text)}</b>`; }
  etag(id) { const e = this.ent(id); return e ? this.tag(e.owner, this.entName(id)) : 'something'; }
  // Same deck on both sides: add who it is, so the feed never reads "Ashen Covenant hits Ashen Covenant".
  sideName(p) { return this.mirror() ? `${this.deckName(p)} (${this.who(p)})` : this.deckName(p); }
  mirror() { const pl = this.state?.players; return !!pl && pl[0].deckId === pl[1].deckId; }
  ptag(p) { return this.tag(p, this.sideName(p)); }

  // ---------------------------------------------------------------- update
  update(state) {
    const fresh = state !== this.state;
    this.state = state;
    if (fresh) { this.lastLog = null; this.elFeedList.innerHTML = ''; this.stackEls.clear(); }
    this.consumeLog(fresh);
    this.renderTurn();
    this.renderPlayers();
    this.renderMana();
    this.renderPhases();
    this.renderHand();
    this.renderInspect();
    this.renderOver();
  }

  setInteractive(on) { if (on !== this.interactive) { this.interactive = on; this.renderHand(); this.renderInspect(); this.renderPhases(); } }
  setSelection(sel) {
    const next = { cardUid: sel.cardUid ?? null, entityId: sel.entityId ?? null };
    if (next.cardUid === this.sel.cardUid && next.entityId === this.sel.entityId) return;
    const aimChanged = next.cardUid !== this.sel.cardUid && next.cardUid != null;
    this.sel = next;
    if (aimChanged && this.tucked) this._dropHand();
    this.renderHand();
    this.renderInspect();
  }
  setTuck(on) {
    if (!!on === !!this.tucked) return;
    this.tucked = !!on;
    if (this.tucked) this._dropHand();
    this._applyHand();
  }
  // Picking a card to aim drops the hand at once, so the board behind the extended hand is
  // immediately clickable. It stays down until the pointer has left the strip and comes back
  // (re-entering the low tucked strip then extends it again to pick a different card).
  _dropHand() {
    if (!this.handExt) return;
    this.handExt = false; this.handHot = -1;
    this._handArmed = this._handX == null;
  }

  // ---------------------------------------------------------------- hand strip
  _handIndex(x) {
    const n = this._handCards.length, L = this._handLayout;
    if (!n || x == null || !L) return -1;
    const r = this.elHand.getBoundingClientRect();
    const i = Math.round((x - (r.left + r.width / 2)) / (L.step || 1) + (n - 1) / 2);
    return Math.max(0, Math.min(n - 1, i));
  }
  _handPointer(x) {
    this._handX = x;
    if (x == null) this._handArmed = true;
    const ext = x != null && this._handArmed && this._handCards.length > 0;
    const hot = ext ? this._handIndex(x) : -1;
    if (ext === this.handExt && hot === this.handHot) return;
    this.handExt = ext; this.handHot = hot;
    this._applyHand();
  }
  // State classes only (no rebuild): extended beats tucked; the strip's height follows the state
  // and always contains the cards' visible part, so entering it can never be undone by it growing.
  _applyHand() {
    const el = this.elHand, L = this._handLayout;
    const mode = this.handExt ? 'ext' : this.tucked ? 'tuck' : 'rest';
    el.classList.toggle('cf-ext', mode === 'ext');
    el.classList.toggle('cf-tuck', mode === 'tuck');
    if (L) el.style.height = `${HAND.zone[mode]}px`;
    el.querySelectorAll('.cf-card').forEach((c, i) => {
      c.classList.toggle('cf-hot', this.handExt && i === this.handHot);
      c.classList.toggle('cf-zoom', i === this._zoom);
    });
    el.classList.toggle('cf-zoomed', this._zoom >= 0);
    el.dataset.hot = this.handExt ? String(this.handHot) : '';
  }
  // Touch: a tap on the lowered hand raises it; a tap on the raised hand picks the card under the
  // finger; holding a card enlarges it to read (sliding browses, lifting puts it back, picks
  // nothing); a touch anywhere else lowers the hand again.
  _listenHandTouch() {
    const el = this.elHand, HOLD_MS = 380, SLOP = 14;
    let t = null;
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return;
      e.preventDefault();
      this._touchT = performance.now();
      try { el.setPointerCapture(e.pointerId); } catch { /* already released */ }
      const mine = t = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, moved: false };
      mine.timer = setTimeout(() => { if (t === mine && !mine.moved) { mine.zoom = true; this._zoomAt(mine.x); } }, HOLD_MS);
    });
    el.addEventListener('pointermove', (e) => {
      if (!t || e.pointerId !== t.id) return;
      t.x = e.clientX;
      if (t.zoom) this._zoomAt(t.x);
      else if (Math.hypot(e.clientX - t.x0, e.clientY - t.y0) > SLOP) { t.moved = true; clearTimeout(t.timer); }
    });
    const up = (e) => {
      if (!t || e.pointerId !== t.id) return;
      const mine = t;
      t = null;
      clearTimeout(mine.timer);
      this._touchT = performance.now();
      if (mine.zoom) { this._zoomAt(null); return; }
      if (e.type === 'pointercancel' || mine.moved || !this._handCards.length) return;
      if (!this.handExt) { this.handExt = true; this.handHot = -1; this._applyHand(); return; }
      const i = this._handIndex(e.clientX), c = this._handCards[i];
      if (c) this.cb.onCard?.(c.uid, i);
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    const lower = (e) => {
      if (!el.isConnected) { document.removeEventListener('pointerdown', lower, true); return; }
      if (e.pointerType === 'mouse' || !this.handExt || el.contains(e.target)) return;
      this.handExt = false; this.handHot = -1;
      this._applyHand();
    };
    document.addEventListener('pointerdown', lower, true);
  }
  // Enlarge the card under client x (null: none), raising the hand if it is down.
  _zoomAt(x) {
    const i = x == null ? -1 : this._handIndex(x);
    if (i >= 0 && !this.handExt) { this.handExt = true; this.handHot = -1; }
    if (i === this._zoom && x != null) return;
    this._zoom = i;
    this.elHand.style.setProperty('--zoom', Math.max(1.3, Math.min(2.2, (window.innerHeight - 70) / HAND.h)).toFixed(2));
    this._applyHand();
  }
  setCancel(label) {
    this.btnCancel.classList.toggle('cf-hidden', !label);
    if (label) this.btnCancel.lastElementChild.textContent = label;
  }
  // Column step so the extended hand (plus the emphasised card's overhang) stays clear of the
  // mana panel (left) and the turn controls (right).
  _layoutHand(n) {
    const W = window.innerWidth, cx = W / 2;
    const mana = this.elMana.getBoundingClientRect(), ctl = this.elCtl.getBoundingClientRect();
    const leftEdge = mana.width ? mana.right : 0, rightEdge = ctl.width ? ctl.left : W;
    const half = Math.max(HAND.w, Math.min(cx - leftEdge, rightEdge - cx) - HAND.gap - HAND.overhang);
    const step = n > 1 ? Math.max(36, Math.min(HAND.maxStep, (2 * half - HAND.w) / (n - 1))) : 0;
    return { step, width: (n - 1) * step + HAND.w + 2 * HAND.pad };
  }
  setInspect(id) { if (id !== this.inspectId) { this.inspectId = id; this.renderInspect(); } }
  setNextHint(on) { this.btnNext.classList.toggle('cf-pulse', !!on); }
  setPrompt(text) {
    if (text === this._prompt) return;
    this._prompt = text;
    this.elPrompt.innerHTML = text || '';
    this.elPrompt.classList.toggle('cf-hidden', !text);
  }
  flash(text) {
    playSound('error');
    this.elToast.textContent = text;
    this.elToast.classList.remove('cf-hidden', 'cf-toast-in');
    void this.elToast.offsetWidth;
    this.elToast.classList.add('cf-toast-in');
    clearTimeout(this._toastT);
    this._toastT = setTimeout(() => this.elToast.classList.add('cf-hidden'), 1900);
  }
  banner(text, p) {
    const b = this.elBanner;
    b.innerHTML = `<span class="cf-o${p}">${esc(text)}</span>`;
    b.classList.remove('cf-hidden', 'cf-show');
    void b.offsetWidth;
    b.classList.add('cf-show');
    clearTimeout(this._bannerT);
    this._bannerT = setTimeout(() => b.classList.add('cf-hidden'), 1300);
  }

  renderTurn() {
    const s = this.state;
    const p = s.active, m = this.mode;
    let badge = '';
    if (s.winner == null && m) {
      if (m.spectator) badge = '<span class="cf-badge">Spectating</span>';
      else if (!m.canAct) badge = `<span class="cf-badge">${m.viewSeat != null && p !== m.viewSeat ? 'Their turn' : 'Waiting'}</span>`;
    }
    this.elTurn.innerHTML = s.winner != null ? 'Game over'
      : `Turn ${s.turn} \u00b7 ${this.tag(p, this.deckName(p))} <span class="cf-dim">(${esc(this.who(p))})</span>${badge}`;
  }

  renderPlayers() {
    const s = this.state;
    for (const p of [0, 1]) {
      const pl = s.players[p];
      const cmd = s.entities[pl.commanderId];
      const max = cmd ? this.E.getStats(s, cmd.id).maxHp : (this.ent(pl.commanderId)?.maxHp || 1);
      const hp = cmd ? cmd.hp : 0;
      const wells = s.wells.filter((w) => w.owner === p).length;
      const el = this.elP[p];
      el.classList.toggle('cf-active', s.active === p && s.winner == null);
      const lib = pl.library.length;
      el.innerHTML = `
        <div class="cf-pname"><i class="cf-dot cf-bg${p}"></i>${esc(this.deckName(p))} <span class="cf-dim">${esc(this.who(p))}</span></div>
        <div class="cf-hpline"><span>${esc(this.entName(pl.commanderId))}</span><span><b>${Math.max(0, hp)}</b> / ${max} hp</span></div>
        <div class="cf-hpbar"><div class="cf-bg${p}" style="width:${Math.max(0, Math.min(100, (hp / max) * 100))}%"></div></div>
        <div class="cf-counts"><span title="Cards in hand">Hand <b>${pl.hand.length}</b></span>
          <span title="Cards left in library${lib ? '' : ': empty, every draw now deals fatigue damage'}" class="${lib ? '' : 'cf-warn'}">Library <b>${lib}</b></span>
          <span title="Wells held right now">Wells <b>${wells}</b></span>
          <span title="Mana available">Mana <b>${pl.mana}</b></span></div>`;
    }
  }

  // Income: "5 = 4 base + 1 well", next turn's projection, archive, fatigue.
  renderMana() {
    const s = this.state, E = this.E, R = E.RULES;
    const p = this.viewer() ?? s.active;
    const pl = s.players[p];
    const base = (i) => (E.baseIncome ? E.baseIncome(Math.max(0, i)) : R.baseIncome);
    const mine = s.active === p;
    const manaWells = s.wells.filter((w) => (w.type ?? 'mana') === 'mana');
    const held = manaWells.filter((w) => w.owner === p).length;
    const opening = pl.turnsTaken === 1 ? (R.openingMana?.[p] ?? 0) : 0;   // going-second bonus, first turn only
    const curBase = base((pl.turnsTaken ?? 1) - 1), paid = Math.max(0, pl.income - curBase - opening);
    const nextBase = base(pl.turnsTaken ?? 0), nextIncome = nextBase + R.perWell * held;
    const total = Math.max(pl.income, pl.mana);
    let pips = '';
    for (let i = 0; i < total; i++) pips += `<i class="${i < pl.mana ? 'cf-on' : ''}"></i>`;
    const wellList = s.wells.map((w) => {
      const arch = w.type === 'archive';
      const ttl = `${arch ? 'Archive' : 'Mana'} well (${wellName(w)}): ${w.owner == null ? 'neutral' : 'held by ' + this.sideName(w.owner)}. ${arch ? 'Its holder draws 1 extra card at turn start.' : `+${R.perWell} mana at its holder's turn start.`}`;
      return `<i class="cf-well ${arch ? 'cf-archive' : ''} ${w.owner == null ? '' : 'cf-bg' + w.owner}" title="${esc(ttl)}"></i>`;
    }).join('');
    const arch = s.wells.find((w) => w.type === 'archive');
    const archTxt = !arch ? '' : arch.owner == null ? 'Archive neutral \u2014 hold it for +1 card a turn'
      : arch.owner === p ? '<b>Archive held</b>: +1 card at your turn start' : `Archive held by ${this.ptag(arch.owner)}: +1 card for them`;
    const lib = pl.library.length;
    const fatigue = lib ? (lib <= 3 ? `<div class="cf-income cf-warn">Library: ${plural(lib, 'card')} left</div>` : '')
      : `<div class="cf-income cf-fatigue">Library empty: each draw deals fatigue to your commander (next: <b>${(pl.fatigue ?? 0) + 1}</b>)</div>`;
    this.elMana.innerHTML = `
      <div class="cf-manarow"><span class="cf-big">${mine ? pl.mana : 0}</span><span class="cf-dim">/ ${pl.income} mana${p !== this.mode?.viewSeat && this.mode ? ' \u00b7 ' + esc(this.sideName(p)) : ''}</span><span class="cf-pips">${mine ? pips : ''}</span></div>
      <div class="cf-income" title="Base income grows by 1 every ${R.incomeEvery ?? 2} of your turns, up to ${R.incomeCap ?? 6}. Mana wells add ${R.perWell} each.">${pl.turnsTaken ? `Income ${pl.income} = ${curBase} base + ${plural(paid, 'well')}${opening ? ` + ${opening} going second` : ''}` : 'No income yet: paid at the start of your turn'}</div>
      <div class="cf-income">${wellList} next turn: ${nextBase} base + ${plural(held, 'well')} = <b>${nextIncome}</b> if held</div>
      ${archTxt ? `<div class="cf-income">${archTxt}</div>` : ''}${fatigue}`;
  }

  renderPhases() {
    const s = this.state;
    for (const sp of this.elPhases.querySelectorAll('span')) sp.classList.toggle('cf-cur', sp.dataset.ph === s.phase);
    const can = this.interactive && s.winner == null;
    this.btnNext.disabled = !can;
    this.btnEnd.disabled = !can;
    this.btnNext.firstChild.textContent = s.phase === 'main2' ? 'End turn ' : s.phase === 'main1' ? 'To combat ' : s.phase === 'combat' ? 'To main ' : 'Next ';
    this.elCtl.classList.toggle('cf-ro', !!this.mode && !this.mode.canAct);
  }

  cardStats(def) {
    if (def.kind === 'spell') {
      const t = (def.targets || []).map(specText).join(', then ');
      return t ? `<span>Target: ${esc(t)}</span>` : '<span>No target</span>';
    }
    if (def.kind === 'artifact') return '<span>No hp \u00b7 captured, not killed</span>';
    const st = def.stats || {};
    const parts = [];
    if (st.atk || def.kind === 'unit') parts.push(['ATK', st.atk ?? 0, 'Attack']);
    parts.push(['HP', st.hp ?? 1, 'Hit points']);
    if (def.kind === 'unit') parts.push(['MV', st.move ?? 0, `Move ${spans(st.move ?? 0)} per AP`]);
    if (st.atk) parts.push(['RNG', st.range ?? 1, `Range ${spans(st.range ?? 1)}, edge to edge`]);
    return parts.map(([k, v, t]) => `<span title="${esc(t)}"><small>${k}</small>${fmt(v)}</span>`).join('');
  }

  cardHtml(card, i, n, err, selected, live, step) {
    const def = this.def(card.defId) || { name: card.defId, kind: 'spell', cost: '?' };
    const off = i - (n - 1) / 2;
    const style = `--x:${(off * step).toFixed(1)}px;--arc:${(off * off * 3.5).toFixed(1)}px;--r:${(off * 3.2).toFixed(2)}deg;--z:${i + 1}`;
    const kw = (def.keywords || []).map((k) => `<em title="${esc(KEYWORD_HELP[k] || k)}">${esc(k)}</em>`).join(' ');
    const kind = KIND_LABEL[def.kind] || def.kind;
    const ap = def.apCost ? `<div class="cf-apcost" title="Also costs ${def.apCost} AP from your commander">${def.apCost}<small>AP</small></div>` : '';
    const off_ = live && err;
    return `<div class="cf-card cf-k-${def.kind}${off_ || !live ? ' cf-off' : ''}${selected ? ' cf-sel' : ''}" data-uid="${card.uid}" data-i="${i}" style="${style}">
      <div class="cf-cost" title="Costs ${def.cost ?? '?'} mana">${def.cost ?? '?'}</div>${ap}
      ${i < 7 ? `<kbd class="cf-ckey" title="Press ${i + 1} to pick this card">${i + 1}</kbd>` : ''}
      <div class="cf-cname">${esc(def.name || card.defId)}</div>
      <div class="cf-ckind">${esc(kind)}<span class="cf-icons">${iconsHtml(cardIcons(def, this.E))}</span></div>
      <div class="cf-cstats">${this.cardStats(def)}</div>
      <div class="cf-ctext">${kw ? kw + '<br>' : ''}${esc(def.text || '')}</div>
      ${off_ ? `<div class="cf-cerr">${esc(err.text)}</div>` : ''}
    </div>`;
  }

  // Long rules text: step the font down until it fits the space left on the card.
  _fitCardText() {
    for (const el of this.elHand.querySelectorAll('.cf-ctext')) {
      let f = 10;
      el.style.removeProperty('--tf');
      while (f > 6.5 && el.scrollHeight > el.clientHeight + 0.5) { f -= 0.5; el.style.setProperty('--tf', `${f}px`); }
    }
  }

  renderHand() {
    const s = this.state;
    if (!s) return;
    const p = this.viewer();
    if (p == null) { // spectator: no hand contents, counts are in the player panels
      this.elHand.innerHTML = ''; this._handHtml = ''; this._handCards = [];
      this.elHand.classList.add('cf-hidden');
      this.elHandNote.innerHTML = `${this.ptag(0)} ${plural(s.players[0].hand.length, 'card')} in hand \u00b7 ${this.ptag(1)} ${plural(s.players[1].hand.length, 'card')} in hand`;
      this.elHandNote.classList.remove('cf-hidden');
      return;
    }
    this.elHandNote.classList.add('cf-hidden');
    const hand = s.players[p].hand;
    const live = this.interactive && s.active === p && s.winner == null;
    const L = this._handLayout = this._layoutHand(hand.length);
    const html = hand.map((c, i) => this.cardHtml(c, i, hand.length,
      live ? this.E.castError(s, c.uid) : null, c.uid === this.sel.cardUid, live, L.step)).join('');
    this._handCards = hand;
    this.elHand.classList.toggle('cf-hidden', !hand.length);
    this.elHand.classList.toggle('cf-waiting', !live);
    this.elHand.style.width = `${L.width}px`;
    if (html !== this._handHtml) { this._handHtml = html; this.elHand.innerHTML = html; this._fitCardText(); }
    // the hand may have changed size under a still cursor: re-derive extended / emphasised
    if (this.handExt) {
      this.handHot = hand.length ? this._handIndex(this._handX) : -1;
      if (!hand.length) { this.handExt = false; this._handX = null; this._handArmed = true; }
    }
    this._applyHand();
  }

  renderInspect() {
    const s = this.state;
    const id = this.inspectId ?? this.sel.entityId;
    const e = s && id != null ? s.entities[id] : null;
    this.elInspect.classList.toggle('cf-hidden', !e);
    if (!e) return;
    const E = this.E;
    const def = this.def(e.defId) || {};
    const st = E.getStats(s, e.id);
    const base = def.stats || {};
    const mob = e.kind === 'unit' || e.kind === 'commander';
    const stat = (k, label, v, b) => `<span title="${esc(label)}"><small>${k}</small>${fmt(v)}${b != null && v !== b ? `<sup class="${v > b ? 'cf-up' : 'cf-down'}">${v > b ? '+' : ''}${fmt(v - b)}</sup>` : ''}</span>`;
    const stats = e.kind === 'artifact' ? [] : [
      `<span title="Hit points"><small>HP</small>${fmt(e.hp)}<span class="cf-dim">/${st.maxHp}</span></span>`,
      stat('ATK', 'Attack', st.atk, base.atk ?? 0),
      stat('ARM', 'Armor: reduces attack damage (not spells)', st.armor, base.armor ?? 0),
      mob ? stat('MV', `Move: up to ${spans(st.move)} per move (1 AP)`, st.move, base.move ?? 0) : '',
      st.atk > 0 ? stat('RNG', `Range: ${spans(st.range)}, edge to edge`, st.range, base.range ?? E.RULES.defaultRange) : '',
    ];
    if (mob) {
      const act = e.owner === s.active;
      stats.push(`<span title="${act ? 'Action points left this turn: move 1, attack 1, abilities as listed' : 'Action points: refills at the start of its turn'}"><small>AP</small>${act ? `${e.ap}<span class="cf-dim">/${st.ap}</span>` : st.ap}</span>`);
    }
    const lines = [];
    if (mob) {
      const eng = E.engagers ? E.engagers(s, e) : [];
      if (eng.length) lines.push(`<div class="cf-eng" title="Within ${spans(E.RULES.meleeRange)} of an enemy fighter: may only attack its engagers; moving away costs +${E.RULES.engagedMoveAp ?? 1} AP">\u2694 Engaged with ${eng.map((x) => this.etag(x.id)).join(', ')}</div>`);
    }
    const kws = st.keywords.map((k) => `<div class="cf-kw"><em>${esc(k)}</em> ${esc(KEYWORD_HELP[k] || '')}</div>`).join('');
    const tags = [];
    for (const x of e.statuses) tags.push(`<em class="cf-st">${STATUS_WORD[x.type] || x.type}${x.amount ? ' ' + x.amount : ''} \u00b7 ${plural(x.turns, 'turn')}</em>`);
    for (const m of e.mods) if (!m.keyword) tags.push(`<em class="cf-mod">${m.set != null ? '=' + m.set : (m.amount > 0 ? '+' : '') + m.amount} ${m.stat}${m.duration === 'turn' ? ' (this turn)' : ''}</em>`);
    if (e.kind === 'artifact') {
      const R = def.captureRadius ?? E.RULES.captureRadius ?? 2.5;
      lines.push(`<div class="cf-itext">Cannot be attacked or damaged. At the start of a player's turn it switches to them if one of their units is within ${spans(R)} and none of its owner's are.</div>`);
    }
    const live = this.interactive && e.owner === s.active && s.winner == null;
    const abs = (def.abilities || []).map((ab, i) => {
      const err = live ? E.abilityError(s, e.id, i) : null;
      const ap = e.kind === 'artifact' ? 0 : ab.ap ?? E.RULES.abilityAp ?? 1;
      const used = ab.oncePerTurn && e.usedAbilities?.includes?.(i);
      const tgt = (ab.targets || []).map(specText).join(', then ');
      const cost = `<span class="cf-acost" title="${ab.cost ?? 0} mana">${ab.cost ?? 0}</span>${ap ? `<span class="cf-aap" title="${ap} AP">${ap}<small>AP</small></span>` : ''}`;
      const freq = ab.oncePerTurn ? (used ? 'used this turn' : 'once per turn') : 'repeatable';
      return `<button data-unit="${e.id}" data-ab="${i}" ${live && !err ? '' : 'disabled'}>
        ${cost}<b>${esc(ab.name || 'Ability ' + (i + 1))}</b> <span class="cf-dim">${freq}</span>${iconsHtml(cardIcons({ ...ab, kind: 'spell' }).filter((x) => x.cls !== 'cf-ic-direct' && x.cls !== 'cf-ic-indirect'))}
        <span class="cf-abtext">${esc(ab.text || '')}${tgt ? ` <span class="cf-dim">[${esc(tgt)}]</span>` : ''}</span>
        ${live && err ? `<span class="cf-aberr">${esc(err.text)}</span>` : ''}</button>`;
    }).join('');
    this.elInspect.innerHTML = `
      <div class="cf-iname"><i class="cf-dot cf-bg${e.owner}"></i>${esc(def.name || e.defId)}</div>
      <div class="cf-dim">${KIND_LABEL[e.kind] || e.kind} \u00b7 ${esc(this.sideName(e.owner))}</div>
      ${stats.length ? `<div class="cf-istats">${stats.join('')}</div>` : ''}
      ${lines.join('')}
      ${kws ? `<div class="cf-kws">${kws}</div>` : ''}
      ${tags.length ? `<div class="cf-tags">${tags.join(' ')}</div>` : ''}
      ${def.text && def.kind !== 'commander' ? `<div class="cf-itext">${esc(def.text)}</div>` : ''}
      ${abs ? `<div class="cf-abs">${abs}</div>` : ''}`;
  }

  renderOver() {
    const s = this.state;
    const over = s.winner != null;
    this.elOver.classList.toggle('cf-hidden', !over);
    if (!over) return;
    const w = s.winner, m = this.mode;
    const title = m ? (m.viewSeat == null || m.spectator ? `${this.sideName(w)} wins` : w === m.viewSeat ? 'Victory' : 'Defeat')
      : this.hotseat() ? `${this.who(w)} wins` : this.ctrl(w) === 'human' ? 'Victory' : 'Defeat';
    this.elOver.innerHTML = `<div class="cf-overbox"><div class="cf-overtitle cf-o${w}">${esc(title)}</div>
      <div>${esc(this.sideName(w))} destroyed ${esc(this.sideName(1 - w))}\u2019s commander on turn ${s.turn}.</div>
      <button class="cf-rematch">${m?.spectator ? 'Main menu' : 'Rematch'}</button>
      ${m?.spectator ? '' : '<button class="cf-tomenu">Main menu</button>'}</div>`;
    this.elOver.querySelector('.cf-rematch').onclick = () => this.cb.onRematch?.();
    const back = this.elOver.querySelector('.cf-tomenu');
    if (back) back.onclick = () => this.cb.onMenu?.();
  }

  // ---------------------------------------------------------------- feed
  consumeLog(fresh) {
    const log = this.state.log || [];
    let start = 0;
    if (this.lastLog) {
      const i = log.lastIndexOf(this.lastLog);
      start = i >= 0 ? i + 1 : 0;
    } else if (fresh) {
      // first sight of a game: skip the setup noise, keep from the last turn start
      const i = log.map((e) => e.type).lastIndexOf('turnStarted');
      start = Math.max(0, i);
    }
    const evs = log.slice(start);
    if (log.length) this.lastLog = log[log.length - 1];
    let banner = null;
    for (const ev of evs) {
      if (ev.type === 'turnStarted') banner = ev.player;
      this.feedEvent(ev);
    }
    while (this.elFeedList.childElementCount > 90) this.elFeedList.firstChild.remove();
    this.elFeedList.scrollTop = this.elFeedList.scrollHeight;
    if (banner != null && this.state.winner == null) {
      const m = this.mode;
      const text = m ? (m.viewSeat === banner && !m.spectator ? 'Your turn' : `${this.sideName(banner)} turn`)
        : this.hotseat() ? `${this.who(banner)} \u2014 ${this.deckName(banner)}` : this.ctrl(banner) === 'ai' ? `${this.sideName(banner)} turn` : 'Your turn';
      this.banner(text, banner);
    }
  }

  line(html, cls = '') {
    const d = h('div', 'cf-line ' + cls, html);
    this.elFeedList.appendChild(d);
    this._draw = null;
    return d;
  }

  feedEvent(ev) {
    const s = this.state, R = this.E.RULES;
    switch (ev.type) {
      case 'turnStarted': this.line(`Turn ${ev.turn} \u2014 ${this.ptag(ev.player)}`, 'cf-head'); this._income = ev.player; break;
      case 'manaChanged':
        if (this._income === ev.player) {
          this._income = null;
          const pl = s.players[ev.player];
          const b = this.E.baseIncome ? this.E.baseIncome(Math.max(0, (pl.turnsTaken ?? 1) - 1)) : R.baseIncome;
          const o = pl.turnsTaken === 1 ? (R.openingMana?.[ev.player] ?? 0) : 0;   // going-second bonus
          const n = Math.max(0, ev.income - b - o);
          // replayed history may predate the current turnsTaken: fall back to the plain total
          this.line(n <= s.wells.length ? `+${ev.income} mana (${b} base + ${plural(n, 'well')}${o ? ` + ${o} going second` : ''})` : `+${ev.income} mana`, 'cf-minor');
        }
        break;
      case 'cardDrawn':
        if (ev.burned) { this.line(`${this.ptag(ev.player)} burns a card (hand full)`, 'cf-minor'); break; }
        if (this._draw?.player === ev.player) { this._draw.n++; this._draw.el.innerHTML = `${this.ptag(ev.player)} draws ${this._draw.n} cards`; break; }
        { const el = this.line(`${this.ptag(ev.player)} draws a card`, 'cf-minor'); this._draw = { player: ev.player, n: 1, el }; }
        break;
      case 'fatigue': this.line(`${this.ptag(ev.player)} draws from an empty library: <b>${ev.amount}</b> fatigue damage`, 'cf-dmg'); break;
      case 'cardPlayed': this.line(`${this.ptag(ev.player)} plays <b>${esc(this.cardName(ev.defId))}</b>`); break;
      case 'stackPushed': {
        const it = ev.item;
        let txt;
        if (it.kind === 'cast') txt = `${esc(this.cardName(it.defId))}`;
        else if (it.kind === 'ability') txt = `${this.etag(it.sourceId)}: ${esc(this.def(it.defId)?.abilities?.[it.index]?.name || 'ability')}`;
        else txt = `${this.etag(it.sourceId)} triggers`;
        const d = this.line(`<span class="cf-stk">\u25b8</span> ${txt}`, 'cf-stack');
        this.stackEls.set(it.sid, d);
        break;
      }
      case 'stackResolved': {
        const d = this.stackEls.get(ev.sid);
        if (d) { d.classList.add('cf-done'); d.querySelector('.cf-stk').textContent = '\u2713'; this.stackEls.delete(ev.sid); }
        break;
      }
      case 'entitySpawned': if (s.turn > 0 && ev.kind !== 'commander') this.line(`${this.etag(ev.id)} enters`, 'cf-minor'); break;
      case 'entityMoved': if (ev.forced) this.line(`${this.etag(ev.id)} is ${ev.teleport ? 'teleported' : 'shoved'}`, 'cf-minor'); break;
      case 'attackDeclared': this.line(`${this.etag(ev.attackerId)} attacks ${this.etag(ev.targetId)}`); break;
      case 'damageDealt': this.line(`${this.etag(ev.targetId)} takes ${ev.amount}${ev.absorbed ? ` (${ev.absorbed} shielded)` : ''}`, 'cf-dmg'); break;
      case 'healed': this.line(`${this.etag(ev.targetId ?? ev.id)} heals ${ev.amount}`, 'cf-heal'); break;
      case 'statusApplied': this.line(`${this.etag(ev.targetId ?? ev.id)} is ${STATUS_WORD[ev.status] || ev.status}${ev.turns ? ` (${plural(ev.turns, 'turn')})` : ''}`); break;
      case 'modApplied': this.line(`${this.etag(ev.targetId ?? ev.id)} ${ev.keyword ? 'gains ' + esc(ev.keyword) : `${ev.amount > 0 ? '+' : ''}${ev.amount} ${esc(ev.stat)}`}${ev.duration === 'turn' ? ' this turn' : ''}`, 'cf-minor'); break;
      case 'apChanged': this.line(`${this.etag(ev.targetId)} ${ev.amount >= 0 ? 'gains' : 'loses'} ${plural(Math.abs(ev.amount), 'AP')} (now ${ev.ap})`, 'cf-minor'); break;
      case 'artifactCaptured': this.line(`${this.ptag(ev.owner)} captures ${this.etag(ev.id)}`); break;
      case 'entityDied': this.line(`${this.etag(ev.id)} ${ev.kind === 'artifact' ? 'is destroyed' : 'dies'}`, 'cf-death'); break;
      case 'wellCaptured': {
        const w = s.wells.find((x) => x.id === ev.wellId), nm = `${w ? wellName(w) : ev.wellId} ${w?.type === 'archive' ? 'archive' : 'well'}`;
        this.line(ev.owner == null ? `The ${nm} goes neutral` : `${this.ptag(ev.owner)} holds the ${nm}`, 'cf-minor');
        break;
      }
      case 'stackCapped': this.line(`Stack stopped after ${ev.cap} resolutions`, 'cf-death'); break;
      case 'gameOver': this.line(`${this.ptag(ev.winner)} wins!`, 'cf-head'); break;
      default: break;
    }
  }
}
