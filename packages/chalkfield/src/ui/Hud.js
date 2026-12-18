// DOM HUD: flat, dark ink on white, absolutely positioned over the canvas.
// Pure presentation: reads state through the engine's query API and reports
// clicks through callbacks (onCard, onNext, onEndTurn, onAbility, onRematch).
const PHASES = [['main1', 'Main'], ['combat', 'Combat'], ['main2', 'Main'], ['end', 'End']];
const DECK_NAMES = { ashen: 'Ashen Covenant', brass: 'Brass Foundry' };
const WELL_NAMES = { w0: 'centre', w1: 'north', w2: 'south' };
const KIND_LABEL = { unit: 'Unit', spell: 'Spell', emplacement: 'Emplacement', commander: 'Commander' };
const STATUS_WORD = { stun: 'stunned', burn: 'burning', shield: 'shielded' };

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fmt = (n) => (Number.isInteger(n) ? String(n) : (+n).toFixed(1));

function h(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}

export function areaText(a) {
  if (!a) return '';
  if (a.shape === 'circle') return `circle r${fmt(a.radius)}`;
  if (a.shape === 'cone') return `cone ${fmt(a.angle)}\u00b0 \u00d7 ${fmt(a.length)}`;
  if (a.shape === 'line') return `line ${fmt(a.length)} \u00d7 ${fmt(a.width)}`;
  return a.shape;
}

export function specText(spec) {
  if (!spec) return '';
  const who = spec.type === 'unit' ? `${spec.filter && spec.filter !== 'any' ? spec.filter + ' ' : ''}unit` : 'point';
  const rng = spec.range != null ? ` \u2264 ${fmt(spec.range)}` : '';
  return `${who}${rng}${spec.area ? ' \u00b7 ' + areaText(spec.area) : ''}`;
}

export class Hud {
  constructor(root, { engine, getCard, isHumanTurn }) {
    this.root = root;
    this.E = engine;
    this.getCard = getCard;
    this.isHumanTurn = isHumanTurn || ((s) => s.controllers?.[s.active] !== 'ai');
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
      if (c) this.cb.onCard?.(c.dataset.uid, +c.dataset.i);
    });
    this.elInspect.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-ab]');
      if (b && !b.disabled) this.cb.onAbility?.(b.dataset.unit, +b.dataset.ab);
    });
  }

  on(callbacks) { Object.assign(this.cb, callbacks); }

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
  hotseat() { return this.ctrl(0) === 'human' && this.ctrl(1) === 'human'; }
  who(p) { return this.hotseat() ? `Player ${p + 1}` : this.ctrl(p) === 'ai' ? 'AI' : 'You'; }
  // Whose hand / perspective the HUD shows.
  viewer(s = this.state) {
    if (this.isHumanTurn(s)) return s.active;
    const i = (s.controllers || []).indexOf('human');
    return i >= 0 ? i : 0;
  }
  tag(p, text) { return `<b class="cf-o${p}">${esc(text)}</b>`; }
  etag(id) { const e = this.ent(id); return e ? this.tag(e.owner, this.entName(id)) : 'something'; }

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
    this.elPrompt.innerHTML = text || '';
    this.elPrompt.classList.toggle('cf-hidden', !text);
  }
  flash(text) {
    this.elToast.textContent = text;
    this.elToast.classList.remove('cf-hidden');
    clearTimeout(this._toastT);
    this._toastT = setTimeout(() => this.elToast.classList.add('cf-hidden'), 1400);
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
    const p = s.active;
    this.elTurn.innerHTML = s.winner != null ? 'Game over'
      : `Turn ${s.turn} \u00b7 ${this.tag(p, this.deckName(p))} <span class="cf-dim">(${this.who(p)})</span>`;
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
      el.innerHTML = `
        <div class="cf-pname"><i class="cf-dot cf-bg${p}"></i>${esc(this.deckName(p))} <span class="cf-dim">${this.who(p)}</span></div>
        <div class="cf-hpline"><span>${esc(this.entName(pl.commanderId))}</span><span><b>${Math.max(0, hp)}</b> / ${max} hp</span></div>
        <div class="cf-hpbar"><div class="cf-bg${p}" style="width:${Math.max(0, Math.min(100, (hp / max) * 100))}%"></div></div>
        <div class="cf-counts"><span title="Cards in hand">Hand <b>${pl.hand.length}</b></span>
          <span title="Cards left in library">Library <b>${pl.library.length}</b></span>
          <span title="Wells held right now">Wells <b>${wells}</b></span>
          <span title="Mana available">Mana <b>${pl.mana}</b></span></div>`;
    }
  }

  renderMana() {
    const s = this.state, R = this.E.RULES;
    const p = this.viewer();
    const pl = s.players[p];
    const paid = Math.max(0, Math.round((pl.income - R.baseIncome) / R.perWell));
    const held = s.wells.filter((w) => w.owner === p).length;
    const nextIncome = R.baseIncome + R.perWell * held;
    const mine = s.active === p;
    const total = Math.max(pl.income, pl.mana);
    let pips = '';
    for (let i = 0; i < total; i++) pips += `<i class="${i < pl.mana ? 'cf-on' : ''}"></i>`;
    const wellList = s.wells.map((w) => `<i class="cf-well ${w.owner == null ? '' : 'cf-bg' + w.owner}" title="${WELL_NAMES[w.id] || w.id} well: ${w.owner == null ? 'neutral' : this.deckName(w.owner)}"></i>`).join('');
    this.elMana.innerHTML = `
      <div class="cf-manarow"><span class="cf-big">${mine ? pl.mana : 0}</span><span class="cf-dim">/ ${pl.income} mana</span><span class="cf-pips">${mine ? pips : ''}</span></div>
      <div class="cf-income">Income ${pl.income} = ${R.baseIncome} + ${R.perWell} \u00d7 ${paid} well${paid === 1 ? '' : 's'}</div>
      <div class="cf-income">${wellList} holding ${held} now \u2192 <b>${nextIncome}</b> next turn if held</div>`;
  }

  renderPhases() {
    const s = this.state;
    for (const sp of this.elPhases.querySelectorAll('span')) {
      const k = sp.dataset.ph;
      // main1 and main2 both read "Main"; highlight the right one
      sp.classList.toggle('cf-cur', k === s.phase);
    }
    const can = this.interactive && s.winner == null;
    this.btnNext.disabled = !can;
    this.btnEnd.disabled = !can;
    this.btnNext.firstChild.textContent = s.phase === 'main2' ? 'End turn ' : s.phase === 'main1' ? 'To combat ' : s.phase === 'combat' ? 'To main ' : 'Next ';
  }

  cardStats(def) {
    if (def.kind === 'spell') {
      const t = (def.targets || []).map(specText).join(', ');
      return t ? `<span>Target: ${esc(t)}</span>` : '<span>No target</span>';
    }
    const st = def.stats || {};
    const parts = [];
    if (st.atk || def.kind === 'unit') parts.push(['ATK', st.atk ?? 0]);
    parts.push(['HP', st.hp ?? 1]);
    if (def.kind === 'unit') parts.push(['MV', st.move ?? 0]);
    if (st.atk) parts.push(['RNG', st.range ?? 1]);
    return parts.map(([k, v]) => `<span><small>${k}</small>${fmt(v)}</span>`).join('');
  }

  cardHtml(card, i, n, playable, selected) {
    const def = this.def(card.defId) || { name: card.defId, kind: 'spell', cost: '?' };
    const mid = (n - 1) / 2, off = i - mid;
    const step = n > 6 ? 84 : 96;
    const style = `--x:${off * step}px;--y:${Math.abs(off) * Math.abs(off) * 3.5}px;--r:${off * 3.2}deg;z-index:${i + 1}`;
    const kw = (def.keywords || []).map((k) => `<em>${esc(k)}</em>`).join(' ');
    const kind = KIND_LABEL[def.kind] || def.kind;
    return `<div class="cf-card cf-k-${def.kind}${playable ? '' : ' cf-off'}${selected ? ' cf-sel' : ''}" data-uid="${card.uid}" data-i="${i}" style="${style}">
      <div class="cf-cost">${def.cost ?? '?'}</div>
      <div class="cf-cname">${esc(def.name || card.defId)}</div>
      <div class="cf-ckind">${esc(kind)}${def.theme ? ' \u00b7 ' + esc(def.theme) : ''}</div>
      <div class="cf-cstats">${this.cardStats(def)}</div>
      <div class="cf-ctext">${kw ? kw + '<br>' : ''}${esc(def.text || '')}</div>
      ${i < 7 ? `<div class="cf-ckey">${i + 1}</div>` : ''}
    </div>`;
  }

  renderHand() {
    const s = this.state;
    if (!s) return;
    const p = this.viewer();
    const hand = s.players[p].hand;
    const live = this.interactive && s.active === p && s.winner == null;
    this.elHand.innerHTML = hand.map((c, i) => this.cardHtml(c, i, hand.length,
      live && this.E.canCast(s, c.uid), c.uid === this.sel.cardUid)).join('');
    this.elHand.classList.toggle('cf-waiting', !live);
    this.elHand.classList.toggle('cf-tuck', !!this.tucked);
  }

  renderInspect() {
    const s = this.state;
    const id = this.inspectId ?? this.sel.entityId;
    const e = s && id != null ? s.entities[id] : null;
    this.elInspect.classList.toggle('cf-hidden', !e);
    if (!e) return;
    const def = this.def(e.defId) || {};
    const st = this.E.getStats(s, e.id);
    const base = def.stats || {};
    const stat = (k, label, v, b) => `<span title="${label}"><small>${k}</small>${fmt(v)}${b != null && v !== b ? `<sup class="${v > b ? 'cf-up' : 'cf-down'}">${v > b ? '+' : ''}${fmt(v - b)}</sup>` : ''}</span>`;
    const stats = [
      `<span title="Hit points"><small>HP</small>${fmt(e.hp)}<span class="cf-dim">/${st.maxHp}</span></span>`,
      stat('ATK', 'Attack', st.atk, base.atk ?? 0),
      stat('ARM', 'Armor', st.armor, base.armor ?? 0),
      e.kind !== 'emplacement' ? stat('MV', 'Move', st.move, base.move ?? 0) : '',
      stat('RNG', 'Range (edge to edge)', st.range, base.range ?? this.E.RULES.defaultRange),
    ].join('');
    const tags = [];
    for (const k of st.keywords) tags.push(`<em>${esc(k)}</em>`);
    for (const x of e.statuses) tags.push(`<em class="cf-st">${STATUS_WORD[x.type] || x.type}${x.amount ? ' ' + x.amount : ''} \u00b7 ${x.turns}t</em>`);
    for (const m of e.mods) tags.push(`<em class="cf-mod">${m.keyword ? (m.remove ? '-' : '+') + m.keyword : `${m.set != null ? '=' + m.set : (m.amount > 0 ? '+' : '') + m.amount} ${m.stat}`}${m.duration === 'turn' ? ' (turn)' : ''}</em>`);
    if (e.owner === s.active && e.kind !== 'emplacement') {
      if (e.summoningSick) tags.push('<em class="cf-flag">summoning sick</em>');
      if (e.moved) tags.push('<em class="cf-flag">moved</em>');
      if (e.attacked) tags.push('<em class="cf-flag">attacked</em>');
    }
    const live = this.interactive && e.owner === s.active && s.winner == null;
    const abs = (def.abilities || []).map((ab, i) => {
      const ok = live && this.E.canUseAbility(s, e.id, i);
      const used = e.abilityUsed?.includes?.(i);
      const tgt = (ab.targets || []).map(specText).join(', ');
      return `<button data-unit="${e.id}" data-ab="${i}" ${ok ? '' : 'disabled'}>
        <span class="cf-acost">${ab.cost ?? 0}</span><b>${esc(ab.name || 'Ability ' + (i + 1))}</b>${used ? ' <span class="cf-dim">(used)</span>' : ''}
        <span class="cf-abtext">${esc(ab.text || '')}${tgt ? ` <span class="cf-dim">[${esc(tgt)}]</span>` : ''}</span></button>`;
    }).join('');
    this.elInspect.innerHTML = `
      <div class="cf-iname"><i class="cf-dot cf-bg${e.owner}"></i>${esc(def.name || e.defId)}</div>
      <div class="cf-dim">${KIND_LABEL[e.kind] || e.kind} \u00b7 ${esc(this.deckName(e.owner))}</div>
      <div class="cf-istats">${stats}</div>
      ${tags.length ? `<div class="cf-tags">${tags.join(' ')}</div>` : ''}
      ${def.text && def.kind !== 'commander' ? `<div class="cf-itext">${esc(def.text)}</div>` : ''}
      ${abs ? `<div class="cf-abs">${abs}</div>` : ''}`;
  }

  renderOver() {
    const s = this.state;
    const over = s.winner != null;
    this.elOver.classList.toggle('cf-hidden', !over);
    if (!over) return;
    const w = s.winner;
    const title = this.hotseat() ? `${this.who(w)} wins` : this.ctrl(w) === 'human' ? 'Victory' : 'Defeat';
    this.elOver.innerHTML = `<div class="cf-overbox"><div class="cf-overtitle cf-o${w}">${title}</div>
      <div>${esc(this.deckName(w))} destroyed the enemy commander on turn ${s.turn}.</div>
      <button class="cf-rematch">Rematch</button></div>`;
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
      this.banner(this.hotseat() ? `${this.who(banner)} \u2014 ${this.deckName(banner)}` : this.ctrl(banner) === 'ai' ? `${this.deckName(banner)} turn` : 'Your turn', banner);
    }
  }

  line(html, cls = '') {
    const d = h('div', 'cf-line ' + cls, html);
    this.elFeedList.appendChild(d);
    return d;
  }

  feedEvent(ev) {
    const s = this.state;
    switch (ev.type) {
      case 'turnStarted': this.line(`Turn ${ev.turn} \u2014 ${this.tag(ev.player, this.deckName(ev.player))}`, 'cf-head'); this._income = true; break;
      case 'manaChanged':
        if (this._income) {
          this._income = false;
          const R = this.E.RULES, n = Math.round((ev.income - R.baseIncome) / R.perWell);
          this.line(`+${ev.income} mana (${R.baseIncome} + ${R.perWell} \u00d7 ${n} well${n === 1 ? '' : 's'})`, 'cf-minor');
        }
        break;
      case 'cardDrawn': if (ev.burned) this.line(`${this.tag(ev.player, this.deckName(ev.player))} burns a card (hand full)`, 'cf-minor'); break;
      case 'cardPlayed': this.line(`${this.tag(ev.player, this.deckName(ev.player))} plays <b>${esc(this.cardName(ev.defId))}</b>`); break;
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
      case 'statusApplied': this.line(`${this.etag(ev.targetId ?? ev.id)} is ${STATUS_WORD[ev.status] || ev.status}${ev.turns ? ` (${ev.turns}t)` : ''}`); break;
      case 'modApplied': this.line(`${this.etag(ev.targetId ?? ev.id)} ${ev.keyword ? 'gains ' + esc(ev.keyword) : `${ev.amount > 0 ? '+' : ''}${ev.amount} ${esc(ev.stat)}`}${ev.duration === 'turn' ? ' this turn' : ''}`, 'cf-minor'); break;
      case 'entityDied': this.line(`${this.etag(ev.id)} dies`, 'cf-death'); break;
      case 'wellCaptured': this.line(ev.owner == null ? `The ${WELL_NAMES[ev.wellId] || ev.wellId} well goes neutral`
        : `${this.tag(ev.owner, this.deckName(ev.owner))} holds the ${WELL_NAMES[ev.wellId] || ev.wellId} well`, 'cf-minor'); break;
      case 'stackCapped': this.line(`Stack stopped after ${ev.cap} resolutions`, 'cf-death'); break;
      case 'gameOver': this.line(`${this.tag(ev.winner, this.deckName(ev.winner))} wins!`, 'cf-head'); break;
      default: break;
    }
  }
}
