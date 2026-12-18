// Selection state machine (DESIGN.md "Controls"):
//   idle -> card/ability targeting (one step per TargetSpec) -> dispatch
//   idle -> entity selected (inspect; own unit in combat: move ring + attackable enemies)
// Everything goes through one injected async dispatch(action). Input is locked
// while a dispatch is in flight, while the view animates, or on a non-human turn;
// a click during animation fast-forwards it.
import { specText } from './Hud.js';

export class InputController {
  constructor({ canvas, view, engine, hud, dispatch, isHumanTurn }) {
    this.canvas = canvas || view.canvas;
    this.view = view;
    this.E = engine;
    this.hud = hud;
    this.dispatch = dispatch;
    this.isHumanTurn = isHumanTurn || ((s) => s.controllers?.[s.active] !== 'ai');
    this.state = null;
    this.pending = false;
    this.tgt = null;        // { src, specs, chosen:[], defId, name, cardUid?, unitId? }
    this.selId = null;      // selected entity (any owner, for inspect; own unit -> actions)
    this.hover = { point: null, entityId: null };
    this._listen();
    hud.on({
      onCard: (uid) => this.pickCard(uid),
      onAbility: (unitId, index) => this.pickAbility(unitId, index),
      onNext: () => this.act({ type: 'nextPhase' }),
      onEndTurn: () => this.act({ type: 'endTurn' }),
    });
  }

  // ------------------------------------------------------------ state
  get locked() {
    const s = this.state;
    return !s || this.pending || this.view.busy || s.winner != null || !this.isHumanTurn(s);
  }

  setState(state) {
    this.state = state;
    const s = state;
    if (this.selId && !s.entities[this.selId]) this.selId = null;
    if (this.tgt) {
      const gone = this.tgt.cardUid ? !s.players[s.active].hand.some((c) => c.uid === this.tgt.cardUid)
        : !s.entities[this.tgt.unitId];
      if (gone || !this.isHumanTurn(s) || s.winner != null) this.tgt = null;
    }
    this.refresh();
  }

  // ------------------------------------------------------------ helpers
  own(id) {
    const e = this.state?.entities[id];
    return !!e && e.owner === this.state.active && this.isHumanTurn(this.state);
  }
  abilitiesUsable(id) {
    const e = this.state.entities[id];
    const n = (this.E.getDef(e.defId).abilities || []).length;
    for (let i = 0; i < n; i++) if (this.E.canUseAbility(this.state, id, i)) return true;
    return false;
  }
  hasWork(id) {
    if (!this.own(id)) return false;
    const s = this.state;
    if (this.abilitiesUsable(id)) return true;
    if (s.phase !== 'combat') return false;
    return this.E.getMoveInfo(s, id).canMove || this.E.getAttackTargets(s, id).length > 0;
  }
  // True when nothing but nextPhase/endTurn is left (cheap; ignores target availability).
  onlyNextLeft() {
    const s = this.state;
    if (!s || s.winner != null || !this.isHumanTurn(s)) return false;
    if ((s.phase === 'main1' || s.phase === 'main2') && s.players[s.active].hand.some((c) => this.E.canCast(s, c.uid))) return false;
    for (const e of Object.values(s.entities)) if (e.owner === s.active && this.hasWork(e.id)) return false;
    return true;
  }
  originOf(t = this.tgt) {
    const s = this.state;
    return t.cardUid ? s.entities[s.players[s.active].commanderId] : s.entities[t.unitId];
  }

  // ------------------------------------------------------------ actions
  async act(action) {
    if (this.locked) { if (this.view.busy) this.view.fastForward(); return; }
    this.pending = true;
    this.view.setHighlights({});
    this.hud.setInteractive(false);
    let res;
    try {
      res = await this.dispatch(action);
    } catch (err) {
      console.error(err);
      res = { ok: false, error: String(err?.message || err) };
    } finally {
      this.pending = false;
    }
    if (res && res.ok === false && res.error) this.hud.flash(res.error);
    this.tgt = null;
    // auto-deselect own units with nothing left to do; drop selection when the turn passes
    const sel = this.selId && this.state.entities[this.selId];
    if (sel && (action.type === 'endTurn' || !this.isHumanTurn(this.state) || (this.own(sel.id) && !this.hasWork(sel.id)))) this.selId = null;
    this.refresh();
    return res;
  }

  cancel() {
    if (this.tgt) {
      this.tgt = null;
    } else this.selId = null;
    this.refresh();
  }

  pickCard(uid) {
    if (this.locked) { if (this.view.busy) this.view.fastForward(); return; }
    const s = this.state;
    if (this.tgt?.cardUid === uid) { this.cancel(); return; }
    const card = s.players[s.active].hand.find((c) => c.uid === uid);
    if (!card) return;
    const def = this.E.getDef(card.defId);
    if (!this.E.canCast(s, uid)) {
      const why = (s.phase !== 'main1' && s.phase !== 'main2') ? 'Cards are cast in main phases'
        : def.cost > s.players[s.active].mana ? `Not enough mana (${def.cost} needed)` : 'Cannot cast that now';
      this.hud.flash(why);
      return;
    }
    const specs = this.E.getTargetSpec(s, uid);
    if (!specs.length) { this.act({ type: 'cast', cardUid: uid, targets: [] }); return; }
    this.tgt = { src: uid, cardUid: uid, specs, chosen: [], defId: card.defId, name: def.name || card.defId, kind: def.kind };
    this.refresh();
  }

  pickAbility(unitId, index) {
    if (this.locked) { if (this.view.busy) this.view.fastForward(); return; }
    const s = this.state;
    if (!this.E.canUseAbility(s, unitId, index)) { this.hud.flash('Ability not available'); return; }
    const e = s.entities[unitId];
    const ab = this.E.getDef(e.defId).abilities[index];
    const src = { unitId, index };
    const specs = this.E.getTargetSpec(s, src);
    this.selId = unitId;
    if (!specs.length) { this.act({ type: 'ability', unitId, index, targets: [] }); return; }
    this.tgt = { src, unitId, index, specs, chosen: [], defId: e.defId, name: ab.name || 'Ability' };
    this.refresh();
  }

  // Target the current spec would take from a pick, or null.
  targetFromPick(p) {
    const spec = this.tgt.specs[this.tgt.chosen.length];
    if (spec.type === 'unit') return p.entityId ? { id: p.entityId } : null;
    return p.point ? { x: p.point.x, z: p.point.z } : null;
  }
  valid(t) {
    return !!t && this.E.isValidTarget(this.state, this.tgt.src, this.tgt.chosen.length, t);
  }

  clickTarget(p) {
    const t = this.targetFromPick(p);
    if (!this.valid(t)) {
      const spec = this.tgt.specs[this.tgt.chosen.length];
      const o = this.originOf();
      let why = spec.type === 'unit' ? `Pick ${specText(spec)}` : 'Invalid spot';
      if (t && o && spec.range != null) {
        const pos = t.id ? this.state.entities[t.id] : t;
        const d = t.id ? this.E.edgeDist(o, pos) : this.E.dist(o, pos) - o.radius;
        if (pos && d > spec.range + 1e-6) why = 'Out of range';
        else if (spec.placement) why = 'Blocked \u2014 needs free ground';
      }
      this.hud.flash(why);
      return;
    }
    this.tgt.chosen.push(t);
    if (this.tgt.chosen.length < this.tgt.specs.length) { this.refresh(); return; }
    const T = this.tgt;
    this.act(T.cardUid ? { type: 'cast', cardUid: T.cardUid, targets: T.chosen }
      : { type: 'ability', unitId: T.unitId, index: T.index, targets: T.chosen });
  }

  click(ev) {
    if (this.view.busy) { this.view.fastForward(); return; }
    if (!this.state || this.pending) return;
    const p = this.view.pick(ev);
    const s = this.state;
    if (this.locked) { this.selId = p.entityId || null; this.refresh(); return; } // read-only inspect
    if (this.tgt) { this.clickTarget(p); return; }
    const sel = this.selId && s.entities[this.selId];
    const acting = sel && this.own(sel.id) && s.phase === 'combat';
    if (p.entityId) {
      const e = s.entities[p.entityId];
      if (acting && e && e.owner !== sel.owner) {
        if (this.E.getAttackTargets(s, sel.id).includes(e.id)) { this.act({ type: 'attack', unitId: sel.id, targetId: e.id }); return; }
        if (!sel.attacked) this.hud.flash(this.attackWhy(sel, e));
      }
      this.selId = p.entityId === this.selId ? null : p.entityId;
      this.refresh();
      return;
    }
    if (acting && p.point && this.E.getMoveInfo(s, sel.id).canMove) {
      const to = this.E.clampMove(s, sel.id, p.point);
      if (to) { this.act({ type: 'move', unitId: sel.id, to }); return; }
      this.hud.flash('No clear path that way');
      return;
    }
    this.selId = null;
    this.refresh();
  }

  attackWhy(a, t) {
    const s = this.state, st = this.E.getStats(s, a.id);
    if (a.summoningSick && !st.keywords.includes('rush')) return 'Summoning sick';
    if (this.E.isStunned(a)) return 'Stunned';
    if (st.atk <= 0) return 'This unit cannot attack';
    if (this.E.edgeDist(a, t) > st.range + 1e-6) return 'Out of range \u2014 move closer';
    return 'A guard must be attacked first';
  }

  // ------------------------------------------------------------ highlights / prompt
  refresh() {
    const s = this.state;
    if (!s) return;
    const locked = this.locked;
    this.hud.setInteractive(!locked);
    this.hud.setSelection({ cardUid: this.tgt?.cardUid ?? null, entityId: this.selId });
    this.hud.setInspect(this.hover.entityId && s.entities[this.hover.entityId] ? this.hover.entityId : this.selId);
    this.hud.setNextHint(!locked && this.onlyNextLeft());
    // tuck the hand away while aiming at the board (the own deploy zone sits behind it)
    this.hud.setTuck(!locked && (this.tgt || (this.selId && this.own(this.selId) && s.phase === 'combat')));
    if (this.pending) return;
    const h = { selectedId: this.selId };
    let prompt = '';
    if (this.tgt && !locked) {
      const T = this.tgt, i = T.chosen.length, spec = T.specs[i], o = this.originOf();
      const step = T.specs.length > 1 ? ` (${i + 1}/${T.specs.length})` : '';
      if (o && spec.range != null) h.rangeRing = { x: o.x, z: o.z, radius: spec.range + o.radius };
      if (T.unitId) h.selectedId = T.unitId;
      const hp = this.hover.point, he = this.hover.entityId;
      if (spec.placement) {
        prompt = `Place <b>${T.name}</b> within ${spec.range} of your commander`;
        if (hp) h.ghost = { defId: T.defId, x: hp.x, z: hp.z, valid: this.valid({ x: hp.x, z: hp.z }) };
      } else if (spec.type === 'unit') {
        prompt = `<b>${T.name}</b>: choose ${specText(spec)}`;
        h.targets = Object.keys(s.entities).filter((id) => this.valid({ id }));
        if (spec.area && he && h.targets.includes(he)) h.area = { spec: spec.area, origin: o, point: s.entities[he] };
      } else {
        prompt = `<b>${T.name}</b>: choose a point${spec.range != null ? ` within ${spec.range}` : ''}${spec.area ? ' \u00b7 ' + specText(spec).split(' \u00b7 ')[1] : ''}`;
        if (spec.area && hp) {
          h.area = { spec: spec.area, origin: o, point: hp };
          h.targets = this.E.previewArea(s, spec.area, o, hp, T.src).filter((id) => id !== o?.id || spec.area.shape === 'circle');
        }
      }
      prompt += `${step} <span class="cf-dim">\u00b7 right-click / Esc cancels</span>`;
    } else if (this.selId && !locked && this.own(this.selId)) {
      const e = s.entities[this.selId];
      if (s.phase === 'combat') {
        const mi = this.E.getMoveInfo(s, e.id);
        const targets = this.E.getAttackTargets(s, e.id);
        const st = this.E.getStats(s, e.id);
        if (mi.canMove) h.moveRing = { x: e.x, z: e.z, radius: mi.maxDist };
        if (!e.attacked && st.atk > 0 && e.kind !== 'emplacement') h.rangeRing = { x: e.x, z: e.z, radius: st.range + e.radius };
        h.targets = targets;
        if (mi.canMove && this.hover.point && !this.hover.entityId) {
          const to = this.E.clampMove(s, e.id, this.hover.point);
          if (to) h.ghost = { defId: e.defId, x: to.x, z: to.z, valid: true };
        }
        const bits = [];
        if (mi.canMove) bits.push('click ground to move');
        if (targets.length) bits.push('click a marked enemy to attack');
        prompt = bits.length ? bits.join(', ') : 'Nothing left to do with this unit';
        prompt = prompt[0].toUpperCase() + prompt.slice(1);
      }
    }
    if (!prompt && !locked && !this.selId) {
      if (s.phase === 'combat') prompt = 'Combat: select a unit to move and attack';
    }
    this.view.setHighlights(locked && !this.selId ? {} : h);
    this.hud.setPrompt(prompt);
  }

  // ------------------------------------------------------------ DOM wiring
  _listen() {
    const c = this.canvas;
    let raf = 0, last = null;
    const onMove = (ev) => {
      last = ev;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (!this.state) return;
        const p = this.view.pick(last);
        if (p.entityId === this.hover.entityId && !this.tgt && !(this.selId && this.state.phase === 'combat')) {
          this.hover = p;
          return; // nothing position-dependent on screen
        }
        this.hover = p;
        this.refresh();
      });
    };
    const onLeave = (ev) => {
      if (ev.relatedTarget?.closest?.('.cf-inspect')) return; // keep the panel while reaching for its buttons
      this.hover = { point: null, entityId: null }; this.refresh(); };
    const onClick = (ev) => { if (ev.button === 0) this.click(ev); };
    let rdown = false;
    const onDown = (ev) => { if (ev.button === 2) rdown = true; };
    const onUp = (ev) => {
      if (ev.button !== 2 || !rdown) return;
      rdown = false;
      if (this.view.dragMoved) return;
      if (this.view.busy) { this.view.fastForward(); return; }
      this.cancel();
    };
    const onKey = (ev) => {
      if (ev.ctrlKey || ev.metaKey || ev.altKey || /INPUT|TEXTAREA|SELECT/.test(ev.target?.tagName || '')) return;
      const k = ev.key;
      if (k === ' ' || k === 'Spacebar') {
        ev.preventDefault();
        if (ev.repeat) return;
        if (this.view.busy) { this.view.fastForward(); return; }
        this.tgt = null;
        this.act({ type: 'nextPhase' });
      } else if (k === 'e' || k === 'E') {
        if (ev.repeat) return;
        this.tgt = null;
        this.act({ type: 'endTurn' });
      } else if (k === 'Escape') {
        this.cancel();
      } else if (/^[1-7]$/.test(k)) {
        const s = this.state;
        const hand = s?.players[s.active].hand;
        if (hand && hand[+k - 1] && !this.locked) this.pickCard(hand[+k - 1].uid);
        else if (this.view.busy) this.view.fastForward();
      }
    };
    c.addEventListener('mousemove', onMove);
    c.addEventListener('mouseleave', onLeave);
    c.addEventListener('click', onClick);
    c.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('keydown', onKey);
    this._off = () => {
      c.removeEventListener('mousemove', onMove);
      c.removeEventListener('mouseleave', onLeave);
      c.removeEventListener('click', onClick);
      c.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('keydown', onKey);
    };
  }

  dispose() { this._off?.(); }
}
