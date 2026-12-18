// DOM HUD: flat, dark ink on white, absolutely positioned over the canvas.
// Pure presentation: reads state through the engine's query API and reports
// clicks through callbacks (onCard, onNext, onEndTurn, onAbility, onRematch).
// Perspective comes from setMode({ canAct, viewSeat, spectator, names? }) when the
// integrator sets one, else from isHumanTurn (local AI / hotseat games).
const PHASES = [['main1', 'Main'], ['combat', 'Combat'], ['main2', 'Main'], ['end', 'End']];
const DECK_NAMES = { ashen: 'Ashen Covenant', brass: 'Brass Foundry' };
const WELL_NAMES = { w0: 'centre', w1: 'north', w2: 'south' };
const KIND_LABEL = { unit: 'Unit', spell: 'Spell', emplacement: 'Emplacement', commander: 'Commander', artifact: 'Artifact' };
const STATUS_WORD = { stun: 'stunned', burn: 'burning', shield: 'shielded' };
const PHASE_WORD = { main1: 'first main phase', combat: 'combat', main2: 'second main phase' };
export const KEYWORD_HELP = {
  rush: 'Arrives with full AP: can move and attack the turn it lands.',
  guard: 'An enemy that could hit this guard must hit it before anything of ours within 3 spans of it.',
  flying: 'Moves in a straight line over obstacles, walls and bases.',
  blocker: 'Blocks movement and line of sight, like a wall.',
  conduit: 'Your spells marked "conduit" can be cast from here instead of your commander.',
  ranged: 'Attacks from a distance; ranged attacks take no strike-back.',
};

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
    if (E.deployMode(def) === 'line') out.push({ icon: '\u2759', cls: 'cf-ic-deploy', title: "Deploys anywhere at or behind your commander's line (across the whole table). Walk your commander forward to deploy further up." });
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
    this.elBanner = add('cf-banner cf-hidden');
    this.elOver = add('cf-over cf-hidden');

    // Buttons never take focus, so Space/E stay keyboard shortcuts.
    root.addEventListener('mousedown', (e) => { if (e.target.closest('button')) e.preventDefault(); });
    this.btnNext.onclick = () => this.cb.onNext?.();
    this.btnEnd.onclick = () => this.cb.onEndTurn?.();
    this.elHand.addEventListener('click', (e) => {
      const c = e.target.closest('.cf-card');
      if (c && c.dataset.uid) this.cb.onCard?.(c.dataset.uid, +c.dataset.i);
    });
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
  ptag(p) { return this.tag(p, this.deckName(p)); }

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
    this.sel = next;
    this.renderHand();
    this.renderInspect();
  }
  setTuck(on) { if (!!on !== !!this.tucked) { this.tucked = !!on; this.elHand.classList.toggle('cf-tuck', this.tucked); } }
  setInspect(id) { if (id !== this.inspectId) { this.inspectId = id; this.renderInspect(); } }
  setNextHint(on) { this.btnNext.classList.toggle('cf-pulse', !!on); }
  setPrompt(text) {
    if (text === this._prompt) return;
    this._prompt = text;
    this.elPrompt.innerHTML = text || '';
    this.elPrompt.classList.toggle('cf-hidden', !text);
  }
  flash(text) {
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
      : `Turn ${s.turn} \u00b7 ${this.ptag(p)} <span class="cf-dim">(${esc(this.who(p))})</span>${badge}`;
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
    const curBase = base((pl.turnsTaken ?? 1) - 1), paid = Math.max(0, pl.income - curBase);
    const nextBase = base(pl.turnsTaken ?? 0), nextIncome = nextBase + R.perWell * held;
    const total = Math.max(pl.income, pl.mana);
    let pips = '';
    for (let i = 0; i < total; i++) pips += `<i class="${i < pl.mana ? 'cf-on' : ''}"></i>`;
    const wellList = s.wells.map((w) => {
      const arch = w.type === 'archive';
      const ttl = `${arch ? 'Archive' : 'Mana'} well (${WELL_NAMES[w.id] || w.id}): ${w.owner == null ? 'neutral' : 'held by ' + this.deckName(w.owner)}. ${arch ? 'Its holder draws 1 extra card at turn start.' : `+${R.perWell} mana at its holder's turn start.`}`;
      return `<i class="cf-well ${arch ? 'cf-archive' : ''} ${w.owner == null ? '' : 'cf-bg' + w.owner}" title="${esc(ttl)}"></i>`;
    }).join('');
    const arch = s.wells.find((w) => w.type === 'archive');
    const archTxt = !arch ? '' : arch.owner == null ? 'Archive neutral \u2014 hold it for +1 card a turn'
      : arch.owner === p ? '<b>Archive held</b>: +1 card at your turn start' : `Archive held by ${this.ptag(arch.owner)}: +1 card for them`;
    const lib = pl.library.length;
    const fatigue = lib ? (lib <= 3 ? `<div class="cf-income cf-warn">Library: ${plural(lib, 'card')} left</div>` : '')
      : `<div class="cf-income cf-fatigue">Library empty: each draw deals fatigue to your commander (next: <b>${(pl.fatigue ?? 0) + 1}</b>)</div>`;
    this.elMana.innerHTML = `
      <div class="cf-manarow"><span class="cf-big">${mine ? pl.mana : 0}</span><span class="cf-dim">/ ${pl.income} mana${p !== this.mode?.viewSeat && this.mode ? ' \u00b7 ' + esc(this.deckName(p)) : ''}</span><span class="cf-pips">${mine ? pips : ''}</span></div>
      <div class="cf-income" title="Base income grows by 1 every ${R.incomeEvery ?? 2} of your turns, up to ${R.incomeCap ?? 6}. Mana wells add ${R.perWell} each.">${pl.turnsTaken ? `Income ${pl.income} = ${curBase} base + ${plural(paid, 'well')}` : 'No income yet: paid at the start of your turn'}</div>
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

  cardHtml(card, i, n, err, selected, live) {
    const def = this.def(card.defId) || { name: card.defId, kind: 'spell', cost: '?' };
    const mid = (n - 1) / 2, off = i - mid;
    const step = n > 6 ? 84 : 96;
    const style = `--x:${off * step}px;--y:${Math.abs(off) * Math.abs(off) * 3.5}px;--r:${off * 3.2}deg;z-index:${i + 1}`;
    const kw = (def.keywords || []).map((k) => `<em title="${esc(KEYWORD_HELP[k] || k)}">${esc(k)}</em>`).join(' ');
    const kind = KIND_LABEL[def.kind] || def.kind;
    const ap = def.apCost ? `<div class="cf-apcost" title="Also costs ${def.apCost} AP from your commander">${def.apCost}<small>AP</small></div>` : '';
    const off_ = live && err;
    return `<div class="cf-card cf-k-${def.kind}${off_ || !live ? ' cf-off' : ''}${selected ? ' cf-sel' : ''}" data-uid="${card.uid}" data-i="${i}" style="${style}">
      <div class="cf-cost" title="Costs ${def.cost ?? '?'} mana">${def.cost ?? '?'}</div>${ap}
      <div class="cf-cname">${esc(def.name || card.defId)}</div>
      <div class="cf-ckind">${esc(kind)}<span class="cf-icons">${iconsHtml(cardIcons(def, this.E))}</span></div>
      <div class="cf-cstats">${this.cardStats(def)}</div>
      <div class="cf-ctext">${kw ? kw + '<br>' : ''}${esc(def.text || '')}</div>
      ${off_ ? `<div class="cf-cerr">${esc(err.text)}</div>` : ''}
      ${i < 7 ? `<div class="cf-ckey">${i + 1}</div>` : ''}
    </div>`;
  }

  renderHand() {
    const s = this.state;
    if (!s) return;
    const p = this.viewer();
    if (p == null) { // spectator: no hand contents, counts are in the player panels
      this.elHand.innerHTML = '';
      this.elHandNote.innerHTML = `${this.ptag(0)} ${plural(s.players[0].hand.length, 'card')} in hand \u00b7 ${this.ptag(1)} ${plural(s.players[1].hand.length, 'card')} in hand`;
      this.elHandNote.classList.remove('cf-hidden');
      return;
    }
    this.elHandNote.classList.add('cf-hidden');
    const hand = s.players[p].hand;
    const live = this.interactive && s.active === p && s.winner == null;
    this.elHand.innerHTML = hand.map((c, i) => this.cardHtml(c, i, hand.length,
      live ? this.E.castError(s, c.uid) : null, c.uid === this.sel.cardUid, live)).join('');
    this.elHand.classList.toggle('cf-waiting', !live);
    this.elHand.classList.toggle('cf-tuck', !!this.tucked);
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
      <div class="cf-dim">${KIND_LABEL[e.kind] || e.kind} \u00b7 ${esc(this.deckName(e.owner))}</div>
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
    const title = m ? (m.viewSeat == null || m.spectator ? `${this.deckName(w)} wins` : w === m.viewSeat ? 'Victory' : 'Defeat')
      : this.hotseat() ? `${this.who(w)} wins` : this.ctrl(w) === 'human' ? 'Victory' : 'Defeat';
    this.elOver.innerHTML = `<div class="cf-overbox"><div class="cf-overtitle cf-o${w}">${esc(title)}</div>
      <div>${esc(this.deckName(w))} destroyed the enemy commander on turn ${s.turn}.</div>
      <button class="cf-rematch">${m?.spectator ? 'Back' : 'Rematch'}</button></div>`;
    this.elOver.querySelector('.cf-rematch').onclick = () => this.cb.onRematch?.();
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
      const text = m ? (m.viewSeat === banner && !m.spectator ? 'Your turn' : `${this.deckName(banner)} turn`)
        : this.hotseat() ? `${this.who(banner)} \u2014 ${this.deckName(banner)}` : this.ctrl(banner) === 'ai' ? `${this.deckName(banner)} turn` : 'Your turn';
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
          const n = Math.max(0, ev.income - b);
          // replayed history may predate the current turnsTaken: fall back to the plain total
          this.line(n <= s.wells.length ? `+${ev.income} mana (${b} base + ${plural(n, 'well')})` : `+${ev.income} mana`, 'cf-minor');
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
        const w = s.wells.find((x) => x.id === ev.wellId), nm = `${WELL_NAMES[ev.wellId] || ev.wellId} ${w?.type === 'archive' ? 'archive' : 'well'}`;
        this.line(ev.owner == null ? `The ${nm} goes neutral` : `${this.ptag(ev.owner)} holds the ${nm}`, 'cf-minor');
        break;
      }
      case 'stackCapped': this.line(`Stack stopped after ${ev.cap} resolutions`, 'cf-death'); break;
      case 'gameOver': this.line(`${this.ptag(ev.winner)} wins!`, 'cf-head'); break;
      default: break;
    }
  }
}
