// Selection state machine (DESIGN.md "Controls", v1 AP rules):
//   idle -> card/ability targeting (one step per TargetSpec) -> dispatch
//   idle -> entity selected (inspect; own unit in combat: move path + attackable enemies)
// A selected unit stays selected while it has AP and something to do; it drops at 0 AP.
// Everything goes through one injected async dispatch(action). Input is locked while a
// dispatch is in flight, while the view animates, or when this client may not act
// (mode.canAct false / not a human turn); a click during animation fast-forwards it.
import { specText, spans, passiveAreas } from './Hud.js';

const fmt = (n) => (Number.isInteger(n) ? String(n) : (+n).toFixed(1));
const REACH_STEP = 0.5;

export class InputController {
  constructor({ canvas, view, engine, hud, dispatch, isHumanTurn }) {
    this.canvas = canvas || view.canvas;
    this.view = view;
    this.E = engine;
    this.hud = hud;
    this.dispatch = dispatch;
    this.isHumanTurn = isHumanTurn || ((s) => s.controllers?.[s.active] !== 'ai');
    this.mode = null;
    this.state = null;
    this.ver = 0;           // bumps on every setState: keys the per-position caches below
    this.cache = new Map();
    this.pending = false;
    this.tgt = null;        // { src, specs, chosen:[], defId, name, cardUid?, unitId?, summon? }
    this.selId = null;      // selected entity (any owner, for inspect; own unit -> actions)
    this.hover = { point: null, entityId: null };
    this._listen();
    hud.on({
      onCard: (uid) => this.pickCard(uid),
      onAbility: (unitId, index) => this.pickAbility(unitId, index),
      onNext: () => this.act({ type: 'nextPhase' }),
      onEndTurn: () => this.act({ type: 'endTurn' }),
      onCancel: () => this.cancel(),
      onRecentre: () => this.view.recentreCamera?.(),
    });
  }
  // Touch UI is on (html.cf-touch, set in index.html from the last pointer used).
  get touchUi() { return document.documentElement.classList.contains('cf-touch'); }
  // Something is being aimed, so a one-finger drag previews (like hover) instead of panning.
  aiming() {
    if (this.locked) return false;
    if (this.tgt) return true;
    const s = this.state, e = this.selId && s.entities[this.selId];
    if (!e || !this.own(e.id) || s.phase !== 'combat') return false;
    const { mi, targets } = this.unitInfo(e);
    return mi.canMove || targets.length > 0;
  }

  // ------------------------------------------------------------ state
  canActNow(s = this.state) { return this.mode ? this.mode.canAct && !this.mode.spectator : this.isHumanTurn(s); }
  get locked() {
    const s = this.state;
    return !s || this.pending || this.view.busy || s.winner != null || !this.canActNow(s);
  }
  setMode(mode) {
    this.mode = mode ? { canAct: !!mode.canAct && !mode.spectator, viewSeat: mode.viewSeat ?? null, spectator: !!mode.spectator } : null;
    if (this.state) this.setState(this.state);
  }

  setState(state) {
    this.state = state;
    this.ver++;
    this.cache.clear();
    const s = state;
    if (this.selId && !s.entities[this.selId]) this.selId = null;
    if (this.tgt) {
      const gone = this.tgt.cardUid ? !s.players[s.active].hand.some((c) => c.uid === this.tgt.cardUid)
        : !s.entities[this.tgt.unitId];
      if (gone || !this.canActNow(s) || s.winner != null) this.tgt = null;
    }
    this.refresh();
  }
  memo(key, fn) {
    if (!this.cache.has(key)) this.cache.set(key, fn());
    return this.cache.get(key);
  }

  // ------------------------------------------------------------ helpers
  own(id) {
    const e = this.state?.entities[id];
    return !!e && e.owner === this.state.active && this.canActNow(this.state);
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
    if (!s || s.winner != null || !this.canActNow(s)) return false;
    return this.memo('onlyNext', () => {
      if ((s.phase === 'main1' || s.phase === 'main2') && s.players[s.active].hand.some((c) => this.E.canCast(s, c.uid))) return false;
      for (const e of Object.values(s.entities)) if (e.owner === s.active && this.hasWork(e.id)) return false;
      return true;
    });
  }
  originOf(t = this.tgt) {
    const s = this.state;
    return t.cardUid ? s.entities[s.players[s.active].commanderId] : s.entities[t.unitId];
  }
  // Every entity a spell spec measures from (commander, plus conduits for origin:'conduit').
  originsOf(spec, t = this.tgt) {
    const s = this.state, o = this.originOf(t);
    if (!o) return [];
    if (!t.cardUid || spec.origin !== 'conduit') return [o];
    return [o, ...Object.values(s.entities).filter((e) => e.owner === s.active && e.id !== o.id && this.E.getStats(s, e.id).keywords.includes('conduit'))];
  }
  // First point where the segment a->b enters a sight blocker (obstacles incl. walls, `blocker`
  // entities): the first hit blocker, then bisection along the segment for its entry point.
  sightCut(a, b) {
    const s = this.state, E = this.E;
    const dx = b.x - a.x, dz = b.z - a.z;
    if (dx * dx + dz * dz < 1e-9) return null;
    const blockers = this.memo('blockers', () => [...s.obstacles,
      ...Object.values(s.entities).filter((e) => E.getStats(s, e.id).keywords.includes('blocker'))]);
    const at = (t) => ({ x: a.x + dx * t, z: a.z + dz * t });
    const inside = (c, p) => (E.coreDist ? E.coreDist(c, p) <= E.obstacleR(c) : Math.hypot(p.x - c.x, p.z - c.z) <= c.radius);
    const hits = (c, t) => (E.segHitsObstacle ? E.segHitsObstacle(a, at(t), c) : inside(c, at(t)));
    let best = Infinity;
    for (const c of blockers) {
      if ((a.id && c.id === a.id) || (b.id && c.id === b.id) || !hits(c, 1)) continue;
      let lo = 0, hi = 1;   // hits(lo) false, hits(hi) true
      if (hits(c, 0)) hi = 0;
      for (let k = 0; k < 18 && hi > 0; k++) { const m = (lo + hi) / 2; if (hits(c, m)) hi = m; else lo = m; }
      best = Math.min(best, hi);
    }
    return best === Infinity ? null : at(best);
  }
  sight(a, b) {
    if (!a || !b) return null;
    const blocked = !this.E.hasLoS(this.state, a, b);
    return { from: { x: a.x, z: a.z }, to: { x: b.x, z: b.z }, cut: blocked ? this.sightCut(a, b) || { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 } : null };
  }
  // Ground the selected unit can reach this move (grid cells), cached per state version.
  reachCells(e) {
    return this.memo(`reach|${e.id}`, () => {
      const s = this.state, move = this.E.getStats(s, e.id).move, cells = [];
      const n = Math.ceil(move / REACH_STEP);
      for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
        const gx = i * REACH_STEP, gz = j * REACH_STEP;
        if (gx * gx + gz * gz > move * move) continue;
        const p = { x: e.x + gx, z: e.z + gz };
        if ((i || j) && this.E.isValidMove(s, e.id, p)) cells.push(p);
      }
      return cells;
    });
  }
  // Selected own unit in combat: move info, attack targets and failed targets with reasons.
  unitInfo(e) {
    return this.memo(`unit|${e.id}`, () => {
      const s = this.state, E = this.E;
      const mi = E.getMoveInfo(s, e.id), st = E.getStats(s, e.id);
      const targets = E.getAttackTargets(s, e.id);
      const invalid = [];
      if (e.ap >= (E.RULES.attackAp ?? 1) && st.atk > 0) {
        for (const t of Object.values(s.entities)) {
          if (t.owner === e.owner || t.kind === 'artifact' || targets.includes(t.id)) continue;
          const err = E.attackError(s, e.id, t.id);
          if (err && ['range', 'los', 'guard', 'engaged'].includes(err.code)) invalid.push({ id: t.id, code: err.code, text: err.text });
        }
      }
      return { mi, st, targets, invalid };
    });
  }
  // Card/ability targeting, current spec: valid ids and failed ones (range / LoS) with reasons.
  specInfo() {
    const T = this.tgt, i = T.chosen.length;
    return this.memo(`spec|${JSON.stringify(T.src)}|${i}`, () => {
      const s = this.state, valid = [], invalid = [];
      for (const id of Object.keys(s.entities)) {
        const err = this.E.targetError(s, T.src, i, { id });
        if (!err) valid.push(id);
        else if (err.code === 'range' || err.code === 'los') invalid.push({ id, code: err.code, text: err.text });
      }
      return { valid, invalid };
    });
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
    // keep an own unit selected while it has AP and something to do; drop it otherwise
    const sel = this.selId && this.state.entities[this.selId];
    if (sel && (action.type === 'endTurn' || !this.canActNow(this.state) || (this.own(sel.id) && !this.hasWork(sel.id)))) this.selId = null;
    this.refresh();
    return res;
  }

  cancel() {
    if (this.tgt) this.tgt = null;
    else this.selId = null;
    this.refresh();
  }

  pickCard(uid) {
    if (this.locked) { if (this.view.busy) this.view.fastForward(); return; }
    const s = this.state;
    if (this.tgt?.cardUid === uid) { this.cancel(); return; }
    const card = s.players[s.active].hand.find((c) => c.uid === uid);
    if (!card) return;
    const def = this.E.getDef(card.defId);
    const err = this.E.castError(s, uid);
    if (err) { this.hud.flash(err.text); return; }
    const specs = this.E.getTargetSpec(s, uid);
    if (!specs.length) { this.act({ type: 'cast', cardUid: uid, targets: [] }); return; }
    const summon = (def.effects || []).find((fx) => (fx.op ?? fx.type) === 'summon' && fx.at?.chosen != null);
    this.tgt = { src: uid, cardUid: uid, specs, chosen: [], defId: card.defId, name: def.name || card.defId, kind: def.kind, summon };
    this.refresh();
  }

  pickAbility(unitId, index) {
    if (this.locked) { if (this.view.busy) this.view.fastForward(); return; }
    const s = this.state;
    const err = this.E.abilityError(s, unitId, index);
    if (err) { this.hud.flash(err.text); return; }
    const e = s.entities[unitId];
    const ab = this.E.getDef(e.defId).abilities[index];
    const src = { unitId, index };
    const specs = this.E.getTargetSpec(s, src);
    this.selId = unitId;
    if (!specs.length) { this.act({ type: 'ability', unitId, index, targets: [] }); return; }
    const summon = (ab.effects || []).find((fx) => (fx.op ?? fx.type) === 'summon' && fx.at?.chosen != null);
    this.tgt = { src, unitId, index, specs, chosen: [], defId: e.defId, name: ab.name || 'Ability', summon };
    this.refresh();
  }

  // Target the current spec would take from a pick, or null.
  targetFromPick(p) {
    const spec = this.tgt.specs[this.tgt.chosen.length];
    if (spec.type === 'unit') return p.entityId ? { id: p.entityId } : null;
    return p.point ? { x: p.point.x, z: p.point.z } : null;
  }
  targetErr(t) {
    if (!t) return { code: 'target', text: this.tgt.specs[this.tgt.chosen.length].type === 'unit' ? 'Pick a unit' : 'Pick a point on the field' };
    return this.E.targetError(this.state, this.tgt.src, this.tgt.chosen.length, t);
  }

  clickTarget(p) {
    const t = this.targetFromPick(p);
    const err = this.targetErr(t);
    if (err) { this.hud.flash(err.text); return; }
    this.tgt.chosen.push(t);
    if (this.tgt.chosen.length < this.tgt.specs.length) { this.refresh(); return; }
    const T = this.tgt;
    this.act(T.cardUid ? { type: 'cast', cardUid: T.cardUid, targets: T.chosen }
      : { type: 'ability', unitId: T.unitId, index: T.index, targets: T.chosen });
  }

  click(ev) {
    if (this.view.busy) {
      // Skip the animation. A click on a piece (select / attack) is then replayed once the board
      // has settled, so a quick click right after "Next" is not swallowed; ground clicks are not.
      this.view.fastForward();
      if (!this.pending && this.view.pick(ev).entityId) {
        let n = 0;
        const retry = () => { if (this.view.busy && n++ < 20) requestAnimationFrame(retry); else if (!this.view.busy) this.click(ev); };
        requestAnimationFrame(retry);
      }
      return;
    }
    if (!this.state || this.pending) return;
    const p = this.view.pick(ev);
    const s = this.state, E = this.E;
    if (this.locked) { this.selId = p.entityId || null; this.refresh(); return; } // read-only inspect
    if (this.tgt) { this.clickTarget(p); return; }
    const sel = this.selId && s.entities[this.selId];
    const acting = sel && this.own(sel.id) && s.phase === 'combat';
    if (p.entityId) {
      const e = s.entities[p.entityId];
      if (acting && e && e.owner !== sel.owner && e.kind !== 'artifact') {
        const err = E.attackError(s, sel.id, e.id);
        if (!err) { this.act({ type: 'attack', unitId: sel.id, targetId: e.id }); return; }
        this.hud.flash(err.text); // keep the attacker selected
        return;
      }
      this.selId = p.entityId === this.selId ? null : p.entityId;
      this.refresh();
      return;
    }
    if (acting && p.point && sel.kind !== 'emplacement' && sel.kind !== 'artifact') {
      const err = E.getMoveInfo(s, sel.id).canMove ? null : E.actionError(s, { type: 'move', unitId: sel.id, to: p.point });
      if (err) { this.hud.flash(err.text); return; }
      const to = E.clampMove(s, sel.id, p.point);
      if (to) { this.act({ type: 'move', unitId: sel.id, to }); return; }
      this.hud.flash('No clear path that way');
      return;
    }
    this.selId = null;
    this.refresh();
  }

  // Touch: a tap (dragged = false) or the release of an aiming drag, at client (x, y). A plain tap
  // on ground out of the selected unit's reach shows the move instead of walking part way there.
  tap(x, y, dragged = false) {
    const ev = { clientX: x, clientY: y, button: 0 };
    const s = this.state, sel = s && this.selId && s.entities[this.selId];
    if (!dragged && sel && !this.tgt && !this.locked && this.own(sel.id) && s.phase === 'combat'
      && sel.kind !== 'emplacement' && sel.kind !== 'artifact' && this.E.getMoveInfo(s, sel.id).canMove) {
      const p = this.view.pick(ev);
      const to = !p.entityId && p.point && this.E.clampMove(s, sel.id, p.point);
      if (to && Math.hypot(to.x - p.point.x, to.z - p.point.z) > 0.6) {
        this.hover = p;
        this.refresh();
        this.hud.flash('Out of reach: tap inside the ring, or drag and release');
        return;
      }
    }
    this.hover = { point: null, entityId: null };
    this.click(ev);
  }

  // ------------------------------------------------------------ highlights / prompt
  refresh() {
    const s = this.state;
    if (!s) return;
    const locked = this.locked;
    if (this.view.busy && !this._idleWait) { // pop-up text etc. still animating: refresh once it settles
      this._idleWait = true;
      const tick = () => { if (this.view.busy) requestAnimationFrame(tick); else { this._idleWait = false; this.refresh(); } };
      requestAnimationFrame(tick);
    }
    this.hud.setInteractive(!locked);
    this.hud.setSelection({ cardUid: this.tgt?.cardUid ?? null, entityId: this.selId });
    this.hud.setInspect(this.hover.entityId && s.entities[this.hover.entityId] ? this.hover.entityId : this.selId);
    this.hud.setNextHint(!locked && this.onlyNextLeft());
    // tuck the hand away while aiming at the board (the own deploy zone sits behind it)
    this.hud.setTuck(!locked && (this.tgt || (this.selId && this.own(this.selId) && s.phase === 'combat')));
    this.hud.setCancel?.(this.tgt && !locked ? 'Cancel' : this.selId != null ? 'Deselect' : null);
    if (this.pending) return;
    const h = { selectedId: this.selId, hoverId: this.hover.entityId ?? null };
    let prompt = '';
    if (this.tgt && !locked) prompt = this.targetingHighlights(h);
    else if (this.selId && !locked && this.own(this.selId)) prompt = this.unitHighlights(h);
    if (!prompt && !locked && !this.selId && this.onlyNextLeft()) prompt = `Nothing useful left \u2014 press <b>Next</b>${this.touchUi ? '' : ' (Space)'}`;
    if (!prompt && !locked && !this.selId && s.phase === 'combat') prompt = 'Combat: select a unit to move and attack';
    const passive = this.passiveHighlights(h);
    this.view.setHighlights(locked && !this.selId ? { passive, hoverId: h.hoverId } : { ...h, passive });
    this.hud.setPrompt(prompt);
  }

  // Passive-area rings: the placement / move ghost's, plus the hovered (else selected) entity's.
  passiveHighlights(h) {
    const s = this.state, E = this.E, out = [];
    const viewer = this.mode ? this.mode.viewSeat : s.active;
    const cap = E.RULES.captureRadius ?? 2.5;
    const add = (defId, owner, x, z, existing = false) => {
      let def; try { def = E.getDef(defId); } catch { return; }
      for (const a of passiveAreas(def, { mine: owner === viewer, captureRadius: cap, getDef: E.getDef })) {
        out.push({ ...a, x, z, labelOnly: existing && a.side === 'capture' });
      }
    };
    const ghosts = h.ghosts || (h.ghost ? [h.ghost] : []);
    for (const g of ghosts) if (g.x != null) add(g.defId, s.active, g.x, g.z);
    const sel = this.selId && s.entities[this.selId];
    const movingSel = sel && !this.tgt && h.ghost && h.ghost.defId === sel.defId;
    const he = this.hover.entityId && s.entities[this.hover.entityId];
    const e = he || (movingSel ? null : sel);
    if (e) add(e.defId, e.owner, e.x, e.z, true);
    return out;
  }

  targetingHighlights(h) {
    const s = this.state, E = this.E, T = this.tgt, i = T.chosen.length, spec = T.specs[i];
    const step = T.specs.length > 1 ? ` (${i + 1}/${T.specs.length})` : '';
    const origins = this.originsOf(spec);
    if (spec.range != null && !spec.facing) h.rangeRings = origins.map((o) => ({ x: o.x, z: o.z, radius: spec.range + o.radius }));
    if (T.unitId) h.selectedId = T.unitId;
    const hp = this.hover.point, he = this.hover.entityId;
    let prompt, why = '';
    if (spec.placement) {
      if (spec.deploy === 'line') {
        const line = E.deployLine(s, s.active);
        if (line) h.deployZone = { owner: s.active, x: line.x };
        h.rangeRings = E.deployRings(s, s.active);   // ...or close to the commander / a conduit
        prompt = `Place <b>${T.name}</b> in the shaded zone behind your commander, or in a ring`;
      } else prompt = `Place <b>${T.name}</b> within ${spans(spec.range)} of your commander`;
      if (hp) {
        const err = this.targetErr(hp);
        h.ghost = { defId: T.defId, x: hp.x, z: hp.z, valid: !err };
        if (err) { why = err.text; if (err.code === 'line' || err.code === 'range') prompt = `Place <b>${T.name}</b>`; }   // the reason says where
      }
    } else if (spec.type === 'unit') {
      prompt = `<b>${T.name}</b>: choose ${specText(spec)}`;
      const info = this.specInfo();
      h.targets = info.valid;
      h.invalid = info.invalid.filter((x) => x.code === 'los' || x.id === he);
      if (he && s.entities[he]) {
        const t = s.entities[he], err = this.targetErr({ id: he });
        if (err) why = err.text;
        if (spec.area && !err) h.area = { spec: spec.area, origin: origins[0], point: t };
        if (spec.los ?? true) {
          const oid = i === 0 ? E.getCastOrigin(s, T.src, [{ id: he }]) : null;
          const o = (oid && s.entities[oid]) || origins[0];
          if (o && o.id !== he && (!err || err.code === 'los')) h.sight = this.sight(o, t);
        }
      }
    } else if (spec.facing) {
      const at = T.chosen[0];
      prompt = `<b>${T.name}</b>: point where it should face`;
      if (at && hp) h.path = { points: [at, hp], ok: true };
    } else {
      prompt = `<b>${T.name}</b>: choose a point${spec.range != null ? ` within ${spans(spec.range)}` : ''}${spec.area ? ' \u00b7 ' + specText(spec).split(' \u00b7 ')[1] : ''}`;
      if (hp) {
        const err = this.targetErr(hp);
        if (err) why = err.text;
        if (spec.area) {
          const oid = E.getCastOrigin(s, T.src, [...T.chosen, hp]);
          const o = (oid && s.entities[oid]) || origins[0];
          h.area = { spec: spec.area, origin: o, point: hp };
          h.targets = E.previewArea(s, spec.area, o, hp, T.src).filter((id) => id !== o?.id || spec.area.shape === 'circle');
        }
        if (spec.los && origins[0]) h.sight = this.sight(origins[0], hp);
      }
    }
    // summons placed by a spell/ability (walls: every segment, turning with the cursor)
    if (T.summon && hp && !spec.placement) {
      const pts = [...T.chosen, hp];
      const segs = E.previewSummon(s, T.src, pts);
      const firstErr = i === 0 ? this.targetErr(hp) : null;
      let rot;
      if (segs.length > 1) { const a = segs[0], b = segs[segs.length - 1]; rot = Math.atan2(-(b.z - a.z), b.x - a.x); }
      h.ghosts = segs.map((g) => ({ defId: T.summon.unit, x: g.x, z: g.z, valid: g.valid && !firstErr, rot }));
      if (segs.length > 1 && !segs.some((g) => g.valid) && !why) why = 'No room there: every segment is blocked';
    }
    return `${prompt}${step}${why ? ` \u00b7 <span class="cf-why">${why}</span>` : ''} <span class="cf-dim">\u00b7 ${this.touchUi ? 'tap, or drag and release' : 'right-click / Esc cancels'}</span>`;
  }

  unitHighlights(h) {
    const s = this.state, E = this.E, e = s.entities[this.selId];
    const name = `<b>${E.getDef(e.defId).name || e.defId}</b>`;
    if (s.phase !== 'combat') {
      if (e.kind === 'unit' || e.kind === 'commander') return `${name}: ${e.ap} AP \u00b7 moves and attacks happen in combat`;
      return '';
    }
    const { mi, st, targets, invalid } = this.unitInfo(e);
    if (mi.canMove) {
      h.moveRing = { x: e.x, z: e.z, radius: mi.maxDist };
      h.reach = { cells: this.reachCells(e), step: REACH_STEP };
    }
    if (e.ap > 0 && st.atk > 0 && (e.kind === 'unit' || e.kind === 'commander')) h.rangeRing = { x: e.x, z: e.z, radius: st.range + e.radius };
    h.targets = targets;
    const he = this.hover.entityId, hp = this.hover.point;
    h.invalid = invalid.filter((x) => x.code !== 'range' || x.id === he);
    let why = '';
    if (he && s.entities[he] && s.entities[he].owner !== e.owner) {
      const t = s.entities[he];
      if (targets.includes(he)) {
        why = `<span class="cf-ok">Attack ${E.getDef(t.defId).name}: 1 AP</span>`;
        if (E.edgeDist(e, t) > E.RULES.meleeRange) h.sight = this.sight(e, t);
      } else {
        const bad = invalid.find((x) => x.id === he);
        const err = bad || (t.kind === 'artifact' ? { text: 'Artifacts cannot be attacked' } : E.attackError(s, e.id, he));
        if (err) why = `<span class="cf-why">${err.text}</span>`;
        if (bad?.code === 'los') h.sight = this.sight(e, t);
      }
    } else if (mi.canMove && hp && !he) {
      const to = E.clampMove(s, e.id, hp);
      const P = to && E.pathTo(s, e.id, to);
      if (P) {
        const extra = mi.apCost > (E.RULES.moveAp ?? 1);
        h.path = { points: P.path, ok: true, label: `${fmt(Math.round(P.length * 10) / 10)} spans \u00b7 ${mi.apCost} AP` };
        h.ghost = { defId: e.defId, x: to.x, z: to.z, valid: true };
        why = `Move ${spans(Math.round(P.length * 10) / 10)}: ${mi.apCost} AP${extra ? ' <span class="cf-why">(+1 to leave engagement)</span>' : ''}`;
      } else why = '<span class="cf-why">No clear path that way</span>';
    }
    const bits = [];
    const verb = this.touchUi ? 'tap' : 'click';
    if (mi.canMove) bits.push(`${verb} ground to move (${mi.apCost} AP${mi.apCost > 1 ? ', disengaging' : ''})`);
    if (targets.length) bits.push(`${verb} a marked enemy to attack (1 AP)`);
    if (!bits.length && this.abilitiesUsable(e.id)) bits.push('use an ability from the panel');
    const head = `${name}: ${e.ap} AP left`;
    return why ? `${head} \u00b7 ${why}` : `${head} \u00b7 ${bits.length ? bits.join(', ') : 'nothing left to do'}`;
  }

  // ------------------------------------------------------------ DOM wiring
  _listen() {
    const c = this.canvas;
    let raf = 0, last = null;
    // mouse events a touch screen synthesises after a tap (touch has its own handlers below)
    const fromTouch = (ev) => (ev.pointerType && ev.pointerType !== 'mouse') || performance.now() - (this._touchT ?? -1e9) < 900;
    const onMove = (ev) => {
      if (fromTouch(ev)) return;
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
      if (fromTouch(ev)) return;
      if (ev.relatedTarget?.closest?.('.cf-inspect')) return; // keep the panel while reaching for its buttons
      this.hover = { point: null, entityId: null }; this.refresh();
    };
    const onClick = (ev) => { if (ev.button === 0 && !fromTouch(ev)) this.click(ev); };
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
    // ---- touch / pen (pointer events; the mouse keeps the handlers above)
    // One finger: a tap acts like a click. While aiming (card / ability targeting, or an own unit
    // selected in combat) a drag previews like hover and its release acts there; held still it
    // only previews. Otherwise one finger pans. Two fingers: drag pans, pinch zooms, twist
    // orbits. Three fingers: drag up / down tilts.
    const SLOP = 10, HOLD_MS = 420;
    const pts = new Map();
    let g = null;   // gesture: { id, x0, y0, x, y, mode: tap|peek|aim|pan|multi, aim, timer, m }
    let praf = 0;
    const isTouch = (ev) => ev.pointerType === 'touch' || ev.pointerType === 'pen';
    const preview = () => {
      if (praf) return;
      praf = requestAnimationFrame(() => {
        praf = 0;
        if (!g || !this.state || (g.mode !== 'aim' && g.mode !== 'peek')) return;
        this.hover = this.view.pick({ clientX: g.x, clientY: g.y });
        this.refresh();
      });
    };
    const unhover = () => {
      if (!this.hover.point && !this.hover.entityId) return;
      this.hover = { point: null, entityId: null };
      this.refresh();
    };
    const shape = () => {
      const a = [...pts.values()], n = a.length;
      const [p, q = p] = a;
      return { n, cx: a.reduce((t, v) => t + v.x, 0) / n, cy: a.reduce((t, v) => t + v.y, 0) / n,
        span: Math.hypot(q.x - p.x, q.y - p.y), ang: Math.atan2(q.y - p.y, q.x - p.x) };
    };
    const onPDown = (ev) => {
      if (!isTouch(ev)) return;
      ev.preventDefault();
      this._touchT = performance.now();
      try { c.setPointerCapture(ev.pointerId); } catch { /* already released */ }
      pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (pts.size === 1) {
        g = { id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, x: ev.clientX, y: ev.clientY, mode: 'tap', aim: this.aiming() };
        if (g.aim) {
          const mine = g;
          mine.timer = setTimeout(() => { if (g === mine && mine.mode === 'tap') { mine.mode = 'peek'; preview(); } }, HOLD_MS);
        }
        return;
      }
      if (g && g.mode !== 'multi') { clearTimeout(g.timer); if (g.mode === 'aim' || g.mode === 'peek') unhover(); }
      g = { mode: 'multi', m: shape() };
    };
    const onPMove = (ev) => {
      if (!isTouch(ev) || !pts.has(ev.pointerId)) return;
      pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (!g) return;
      if (g.mode === 'multi') {
        if (pts.size < 2) return;
        const m0 = g.m, m = g.m = shape();
        if (m.n !== m0.n) return;
        if (m.n >= 3) { this.view.orbitBy(0, (m.cy - m0.cy) * 0.005); return; }
        this.view.panScreen(m.cx - m0.cx, m.cy - m0.cy);
        if (m0.span > 24 && m.span > 24) this.view.zoomBy(m0.span / m.span);
        let da = m.ang - m0.ang;
        if (da > Math.PI) da -= 2 * Math.PI; else if (da < -Math.PI) da += 2 * Math.PI;
        this.view.orbitBy(-da);   // the board turns with the fingers
        return;
      }
      if (ev.pointerId !== g.id) return;
      const dx = ev.clientX - g.x, dy = ev.clientY - g.y;
      g.x = ev.clientX; g.y = ev.clientY;
      const far = Math.hypot(g.x - g.x0, g.y - g.y0) > SLOP;
      if (g.mode === 'tap' && far) {
        clearTimeout(g.timer);
        g.mode = g.aim ? 'aim' : 'pan';
        if (g.mode === 'pan') { this.view.panScreen(g.x - g.x0, g.y - g.y0); return; }
      } else if (g.mode === 'peek' && far) g.mode = 'aim';
      if (g.mode === 'pan') this.view.panScreen(dx, dy);
      else if (g.mode === 'aim' || g.mode === 'peek') preview();
    };
    const onPUp = (ev) => {
      if (!isTouch(ev) || !pts.has(ev.pointerId)) return;
      pts.delete(ev.pointerId);
      this._touchT = performance.now();
      if (!g) return;
      if (g.mode === 'multi') { if (pts.size) g.m = shape(); else g = null; return; }
      if (ev.pointerId !== g.id) return;
      const t = g;
      g = null;
      clearTimeout(t.timer);
      if (t.mode === 'pan') return;
      if (ev.type === 'pointercancel' || t.mode === 'peek') { unhover(); return; }
      if (t.mode === 'aim') {
        // released over a HUD panel: the drag is dropped
        if (document.elementFromPoint(ev.clientX, ev.clientY) !== c) { unhover(); return; }
        this.tap(ev.clientX, ev.clientY, true);
        return;
      }
      this.tap(ev.clientX, ev.clientY);
    };
    c.addEventListener('pointerdown', onPDown);
    c.addEventListener('pointermove', onPMove);
    c.addEventListener('pointerup', onPUp);
    c.addEventListener('pointercancel', onPUp);
    c.addEventListener('mousemove', onMove);
    c.addEventListener('mouseleave', onLeave);
    c.addEventListener('click', onClick);
    c.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('keydown', onKey);
    this._off = () => {
      c.removeEventListener('pointerdown', onPDown);
      c.removeEventListener('pointermove', onPMove);
      c.removeEventListener('pointerup', onPUp);
      c.removeEventListener('pointercancel', onPUp);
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
