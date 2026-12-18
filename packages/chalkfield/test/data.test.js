import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as data from '../src/data/index.js';
import * as E from '../src/engine/index.js';
import { spawnEntity, newCtx } from '../src/engine/core.js';
import { MODEL_KEYS } from '../src/view/models.js';

const { ALL_CARDS, DECKS, getCard } = data;
const KINDS = ['unit', 'spell', 'emplacement', 'commander', 'artifact'];
const KEYWORDS = ['rush', 'guard', 'flying', 'blocker', 'conduit'];
const OPS = ['damage', 'heal', 'summon', 'buff', 'status', 'push', 'pull', 'teleport', 'draw', 'mana', 'destroy', 'ap'];
const ON = ['turnStart', 'turnEnd', 'summoned', 'died', 'damaged', 'attacks', 'attacked', 'cast', 'moved'];
const FILTERS = ['ally', 'enemy', 'all', 'any'];
const SHAPES = ['circle', 'cone', 'line'];
const STATUSES = ['stun', 'burn', 'shield', 'root'];
const VFX = ['plague', 'fire', 'shell', 'lightning', 'bone', 'steam', 'thorn', 'water', 'wind', 'arcane', 'heal', 'blade'];
const CONDS = ['damaged', 'engaged', 'notMoved', 'rooted'];
const THEMES = Object.keys(DECKS);
const REQS = ['commanderNotEngaged', 'allyDiedThisTurn', 'controls', 'wellsHeld', 'phase'];

function checkArea(a, where) {
  assert.ok(SHAPES.includes(a.shape), `${where}: area shape ${a.shape}`);
  if (a.shape === 'circle') assert.ok(a.radius > 0, `${where}: radius`);
  if (a.shape === 'cone') assert.ok(a.angle > 0 && a.angle <= 360 && a.length > 0, `${where}: cone`);
  if (a.shape === 'line') assert.ok(a.length > 0 && a.width > 0, `${where}: line`);
}

function checkSelector(sel, where) {
  if (typeof sel === 'string') return assert.ok(['self', 'source', 'eventTarget', 'eventSource'].includes(sel), `${where}: selector ${sel}`);
  assert.ok(sel && typeof sel === 'object', `${where}: selector object`);
  if ('chosen' in sel) return assert.ok(Number.isInteger(sel.chosen), `${where}: chosen`);
  for (const c of sel.cond == null ? [] : [].concat(sel.cond)) assert.ok(CONDS.includes(c), `${where}: selector cond ${c}`);
  if (sel.all) return assert.ok(FILTERS.includes(sel.all), `${where}: all`);
  if (sel.chain) {
    assert.ok(Number.isInteger(sel.chain) && sel.chain >= 1 && sel.range > 0, `${where}: chain`);
    return checkSelector(sel.from ?? 'self', where);
  }
  assert.ok(sel.area, `${where}: unknown selector`);
  checkArea(sel.area, where);
  if (sel.area.vfx != null) assert.ok(VFX.includes(sel.area.vfx), `${where}: area vfx`);
  if (sel.at) checkSelector(sel.at, where);
  if (sel.filter) assert.ok(FILTERS.includes(sel.filter), `${where}: filter`);
}

function checkEffects(effects, where) {
  assert.ok(Array.isArray(effects) && effects.length, `${where}: effects`);
  for (const fx of effects) {
    const op = fx.op ?? fx.type;
    assert.ok(OPS.includes(op), `${where}: op ${op}`);
    for (const k of ['to', 'at', 'from', 'toward']) if (fx[k] != null) checkSelector(fx[k], `${where}.${op}.${k}`);
    if (op === 'summon') assert.ok(getCard(fx.unit)?.stats, `${where}: summon unit ${fx.unit}`);
    if (op === 'status') assert.ok(STATUSES.includes(fx.type), `${where}: status ${fx.type}`);
    if (op === 'ap') assert.ok(Number.isInteger(fx.amount) && fx.amount !== 0, `${where}: ap amount`);
  }
}

function checkTargets(targets, where, { spell = false } = {}) {
  for (const t of targets || []) {
    assert.ok(['unit', 'point'].includes(t.type), `${where}: target type`);
    assert.ok(t.facing || t.range > 0, `${where}: target range`);
    if (t.filter) assert.ok(FILTERS.includes(t.filter), `${where}: target filter`);
    if (t.area) checkArea(t.area, where);
    if (t.los != null) assert.equal(typeof t.los, 'boolean', `${where}: los`);
    if (t.origin != null) assert.ok(['commander', 'conduit'].includes(t.origin), `${where}: origin`);
    for (const c of t.cond == null ? [] : [].concat(t.cond)) {
      assert.ok(CONDS.includes(c) || (c && c.nearAllyKind && c.within > 0), `${where}: cond ${JSON.stringify(c)}`);
    }
    // v1: spells reach 8-12 spans so the commander has to advance (walls place within deploy range)
    if (spell && !t.facing) assert.ok(t.range >= 8 && t.range <= 12, `${where}: spell range ${t.range} outside 8-12`);
  }
}

function checkRequires(reqs, where) {
  if (reqs == null) return;
  assert.ok(Array.isArray(reqs) && reqs.length, `${where}: requires`);
  for (const r of reqs) {
    assert.ok(REQS.includes(r.type), `${where}: requirement ${r.type}`);
    if (r.min != null) assert.ok(Number.isInteger(r.min) && r.min >= 1, `${where}: requirement min`);
  }
}

// every number in the data that a player cares about appears in the rules text
function numbersInData(def) {
  const out = [];
  const area = (a) => a && out.push(a.radius, a.angle, a.length);
  const fxs = (list) => (list || []).forEach((fx) => {
    out.push(fx.amount == null ? null : Math.abs(fx.amount), fx.n, fx.distance, fx.count);
    if ((fx.op ?? fx.type) === 'status') out.push(fx.turns);
    for (const k of ['to', 'at']) if (fx[k]?.area) area(fx[k].area);
  });
  const reqs = (list) => (list || []).forEach((r) => r.min > 1 && out.push(r.min));
  // cone/line aim points only steer the area, so their range is not a rules number
  const specs = (list) => (list || []).forEach((t) => { if (!t.area || t.area.shape === 'circle') out.push(t.range); });
  if (def.kind !== 'commander') {
    fxs(def.effects);
    specs(def.targets);
    reqs(def.requires);
    out.push(def.apCost);
    for (const t of def.triggers || []) { out.push(t.within); fxs(t.effects); }
    for (const a of def.auras || []) { out.push(a.radius); a.mods.forEach((m) => out.push(Math.abs(m.amount))); }
    for (const ab of def.abilities || []) { out.push(ab.cost); fxs(ab.effects); specs(ab.targets); }
    if (def.kind === 'unit' && def.stats.range > 1.5) out.push(def.stats.range);
    if (def.stats?.armor) out.push(def.stats.armor);
  } else {
    for (const ab of def.abilities || []) { out.push(ab.cost, ab.ap ?? 1); fxs(ab.effects); specs(ab.targets); }
  }
  return out.filter((x) => typeof x === 'number');
}
const mentions = (text, n) => new RegExp(`(^|[^\\d.])${String(n).replace('.', '\\.')}(?![\\d]|\\.\\d)`).test(text);

test('every card def is well-formed', () => {
  const models = new Set(MODEL_KEYS);
  for (const [id, def] of Object.entries(ALL_CARDS)) {
    const w = `card ${id}`;
    assert.equal(def.id, id, w);
    assert.equal(getCard(id), def, w);
    assert.ok(typeof def.name === 'string' && def.name.length > 1, `${w}: name`);
    assert.ok(typeof def.text === 'string' && def.text.length > 2, `${w}: text`);
    assert.ok(KINDS.includes(def.kind), `${w}: kind`);
    assert.ok(Number.isInteger(def.cost) && def.cost >= 0 && def.cost <= 7, `${w}: cost`);
    assert.ok(THEMES.includes(def.theme), `${w}: theme`);
    // view-only effect keys from the fixed vocabulary: every card/ability/trigger, every attacker
    assert.ok(VFX.includes(def.vfx), `${w}: vfx ${def.vfx}`);
    if (def.stats?.atk > 0) assert.ok(VFX.includes(def.attackVfx), `${w}: attackVfx ${def.attackVfx}`);
    for (const x of [...(def.abilities || []), ...(def.triggers || [])]) assert.ok(x.vfx == null || VFX.includes(x.vfx), `${w}: part vfx`);
    for (const ab of def.abilities || []) assert.ok(VFX.includes(ab.vfx), `${w}: ability ${ab.name} vfx`);
    checkRequires(def.requires, w);
    if (def.apCost != null) {
      assert.equal(def.kind, 'spell', `${w}: apCost only on spells`);
      assert.ok(Number.isInteger(def.apCost) && def.apCost >= 1 && def.apCost <= 3, `${w}: apCost`);
      assert.ok(def.text.includes(`${def.apCost} AP`), `${w}: text names its AP cost`);
    }
    if (def.kind === 'spell') {
      checkTargets(def.targets, w, { spell: true });
      checkEffects(def.effects, w);
    } else {
      assert.ok(models.has(def.model), `${w}: model ${def.model} not a view MODEL_KEY`);
      const s = def.stats;
      if (def.kind === 'artifact') {
        assert.ok(s && s.radius >= 0.4 && s.radius <= 1.5 && s.hp == null, `${w}: artifact stats (radius only)`);
        assert.ok(def.text.startsWith('Artifact.') && def.text.includes('2.5 spans'), `${w}: artifact text explains capture`);
      } else {
        assert.ok(s && s.hp > 0 && s.radius >= 0.4 && s.radius <= 1.5, `${w}: stats`);
        for (const k of ['atk', 'armor', 'move', 'range']) assert.ok(Number.isFinite(s[k]) && s[k] >= 0, `${w}: stat ${k}`);
        assert.ok(Number.isInteger(s.ap) && s.ap >= 1 && s.ap <= 3, `${w}: explicit ap 1-3`);
        if (def.kind === 'commander') assert.equal(s.ap, 3, `${w}: commanders have 3 AP`);
        else if (s.ap !== 2) assert.ok(def.text.includes(`${s.ap} AP`), `${w}: text names non-default AP`);
      }
      for (const k of def.keywords || []) {
        assert.ok(KEYWORDS.includes(k), `${w}: keyword ${k}`);
        if (def.kind !== 'commander') assert.ok(def.text.toLowerCase().includes(k), `${w}: text mentions ${k}`);
      }
      for (const t of def.triggers || []) {
        assert.ok(ON.includes(t.on), `${w}: trigger on ${t.on}`);
        for (const c of t.cond == null ? [] : [].concat(t.cond)) assert.ok(CONDS.includes(c), `${w}: trigger cond ${c}`);
        if (t.cardKind) assert.ok(t.on === 'cast' && KINDS.includes(t.cardKind), `${w}: trigger cardKind`);
        checkEffects(t.effects, `${w} trigger`);
      }
      for (const a of def.auras || []) assert.ok(a.radius > 0 && a.mods.length, `${w}: aura`);
      for (const ab of def.abilities || []) {
        assert.ok(ab.name && ab.text && Number.isInteger(ab.cost), `${w}: ability header`);
        if (ab.ap != null) assert.ok(Number.isInteger(ab.ap) && ab.ap >= 0, `${w}: ability ap`);
        checkTargets(ab.targets, `${w} ability`);
        checkEffects(ab.effects, `${w} ability`);
        checkRequires(ab.requires, `${w} ability`);
        assert.ok(def.text.includes(ab.name), `${w}: text names ability ${ab.name}`);
        assert.equal(!!ab.oncePerTurn, /once per turn/i.test(ab.text), `${w}: ${ab.name} text says "once per turn" iff oncePerTurn`);
      }
    }
    for (const n of numbersInData(def)) assert.ok(mentions(def.text, n), `${w}: text "${def.text}" should mention ${n}`);
    // distances are "spans" in player-facing text
    for (const ab of [def, ...(def.abilities || [])]) {
      assert.ok(!/within \d+(\.\d+)?(?![\d.]| spans)/.test(ab.text) && !/\d long/.test(ab.text), `${w}: say "spans": ${ab.text}`);
    }
  }
});

const effectsOf = (d) => [
  ...(d.effects || []), ...(d.triggers || []).flatMap((t) => t.effects), ...(d.abilities || []).flatMap((a) => a.effects),
];

test('decks: 24 cards, themed, commander with an ability, required roles', () => {
  for (const [deckId, deck] of Object.entries(DECKS)) {
    const w = `deck ${deckId}`;
    assert.equal(deck.cards.length, 24, w);
    const cmd = getCard(deck.commander);
    assert.equal(cmd?.kind, 'commander', `${w}: commander`);
    assert.ok(cmd.abilities?.length >= 1, `${w}: commander ability`);
    assert.ok(cmd.abilities.some((ab) => effectsOf({ effects: ab.effects }).some((fx) => ['mana', 'ap'].includes(fx.op))),
      `${w}: commander trades between resources`);
    const defs = deck.cards.map((id) => getCard(id));
    for (const d of defs) {
      assert.ok(d && !d.token && d.kind !== 'commander', `${w}: bad deck card`);
      assert.equal(d.theme, deckId, `${w}: ${d.id} theme`);
    }
    const distinct = [...new Set(defs)];
    assert.ok(distinct.length >= 12 && distinct.length <= 14, `${w}: ${distinct.length} distinct`);
    const units = distinct.filter((d) => d.kind === 'unit');
    const has = (kw) => units.some((d) => d.keywords?.includes(kw));
    for (const kw of ['rush', 'guard', 'flying', 'conduit']) assert.ok(has(kw), `${w}: ${kw} unit`);
    assert.ok(units.some((d) => d.stats.range > 1.5), `${w}: ranged unit`);
    assert.ok(units.some((d) => d.cost <= 1 && d.keywords?.includes('guard')), `${w}: cheap guard`);
    const emps = distinct.filter((d) => d.kind === 'emplacement' && (d.auras || d.triggers || d.abilities));
    assert.ok(emps.length >= 2, `${w}: emplacements with auras/triggers/abilities`);
    const walls = distinct.filter((d) => effectsOf(d).some((fx) => fx.formation === 'line' && getCard(fx.unit).keywords?.includes('blocker')));
    assert.equal(walls.length, 1, `${w}: exactly one wall card`);
    assert.equal(distinct.filter((d) => d.kind === 'artifact').length, 2, `${w}: two artifacts`);
    assert.ok(distinct.some((d) => d.kind === 'spell' && effectsOf(d).some((fx) => fx.op === 'ap')), `${w}: AP spell`);
    assert.ok(distinct.some((d) => d.apCost), `${w}: heavy spell with apCost`);
    assert.ok(distinct.some((d) => d.requires?.some((r) => r.type === 'wellsHeld')), `${w}: wellsHeld finisher`);
    assert.ok(distinct.some((d) => [...(d.targets || []), ...(d.abilities || []).flatMap((a) => a.targets)].some((t) => t.cond)),
      `${w}: target condition`);
    assert.ok(distinct.some((d) => d.targets?.some((t) => t.origin === 'conduit')), `${w}: conduit spells`);
    const globals = distinct.filter((d) => (d.auras || []).some((a) => a.radius == null) || JSON.stringify(effectsOf(d)).includes('"all"'));
    assert.ok(globals.length <= 1, `${w}: at most one global effect`);
    // AoE coverage: shapes used across spells, abilities and triggers (commander included)
    const shapes = [...distinct, cmd].flatMap(effectsOf).map((fx) => fx.to?.area?.shape).filter(Boolean);
    const aoeCards = [...distinct, cmd].filter((d) => JSON.stringify(d).includes('"area"'));
    assert.ok(aoeCards.length >= 4, `${w}: ${aoeCards.length} AoE cards`);
    for (const s of SHAPES) assert.ok(shapes.includes(s), `${w}: AoE shape ${s}`);
  }
  assert.ok(DECKS.ashen.cards.some((id) => getCard(id).requires?.some((r) => r.type === 'allyDiedThisTurn')), 'ashen: allyDiedThisTurn card');
  assert.ok(DECKS.brass.cards.some((id) => getCard(id).requires?.some((r) => r.type === 'controls')), 'brass: controls card');
  // one artifact of the four grants AP to units that start the turn near it
  const arts = Object.values(DECKS).flatMap((d) => d.cards).map(getCard).filter((d) => d.kind === 'artifact');
  assert.ok(arts.some((d) => (d.triggers || []).some((t) => t.on === 'turnStart' && t.effects.some((fx) => fx.op === 'ap' && fx.amount > 0))),
    'an artifact grants AP at turn start');
});

// A board where every requirement and target condition can be met.
function rig(deckId, other) {
  const s = E.createGame({ decks: [deckId, other], seed: 7 });
  const ctx = newCtx();
  const cmd = s.entities[s.players[0].commanderId];
  const firstOf = (d, kind) => DECKS[d].cards.find((c) => getCard(c).kind === kind);
  // a friendly unit (ally targets, Reap) engaged with a damaged enemy in front of the commander
  const ally = spawnEntity(s, ctx, firstOf(deckId, 'unit'), 0, { x: cmd.x + 3, z: 2 });
  ally.hp -= 1;
  const foe = spawnEntity(s, ctx, firstOf(other, 'unit'), 1, { x: cmd.x + 4, z: 0.8 });
  foe.hp -= 1;
  spawnEntity(s, ctx, firstOf(deckId, 'emplacement'), 0, { x: cmd.x - 2, z: -4 });
  for (const w of s.wells) w.owner = 0;
  s.players[0].lostThisTurn = 1;
  return s;
}

test('every card and ability can actually be cast/used in a real game', () => {
  E.setRegistry(data);
  for (const deckId of Object.keys(DECKS)) {
    const other = deckId === 'ashen' ? 'brass' : 'ashen';
    for (const id of [...new Set(DECKS[deckId].cards)]) {
      const s = rig(deckId, other);
      const before = new Set(Object.keys(s.entities));
      s.players[0].hand.push({ uid: 'test1', defId: id });
      s.players[0].mana = 10;
      assert.equal(E.castError(s, 'test1'), null, `${id}: cannot cast`);
      const action = E.listLegalActions(s).find((a) => a.type === 'cast' && a.cardUid === 'test1');
      assert.ok(action, `${id}: no legal cast found`);
      const cmd = s.entities[s.players[0].commanderId];
      const apBefore = cmd.ap;
      const r = E.applyAction(s, action);
      assert.ok(r.ok, `${id}: ${r.error}`);
      assert.ok(!s.players[0].hand.some((c) => c.uid === 'test1'), `${id}: left hand`);
      assert.equal(cmd.ap, apBefore - (getCard(id).apCost ?? 0), `${id}: commander paid its AP cost`);
      // abilities on whatever the card put on the board
      for (const e of Object.values(s.entities).filter((x) => x.owner === 0 && !before.has(x.id) && getCard(x.defId).abilities)) {
        e.ap = Math.max(e.ap, 2); // units arrive with 0 AP; the ability itself is what is tested
        getCard(e.defId).abilities.forEach((_, index) => {
          const a = E.listLegalActions(s).find((x) => x.type === 'ability' && x.unitId === e.id && x.index === index);
          assert.ok(a, `${e.defId} ability ${index}: no legal use`);
          assert.ok(E.applyAction(s, a).ok, `${e.defId} ability ${index}`);
        });
      }
    }
  }
});

test('commander abilities work and trade resources as their text says', () => {
  E.setRegistry(data);
  for (const deckId of Object.keys(DECKS)) {
    const s = rig(deckId, deckId === 'ashen' ? 'brass' : 'ashen');
    const cmd = s.entities[s.players[0].commanderId];
    getCard(cmd.defId).abilities.forEach((ab, index) => {
      s.players[0].mana = 5; cmd.ap = 3;
      const a = E.listLegalActions(s).find((x) => x.type === 'ability' && x.unitId === cmd.id && x.index === index);
      assert.ok(a, `${deckId} ${ab.name}: no legal use`);
      assert.ok(E.applyAction(s, a).ok, `${deckId} ${ab.name}`);
      const mana = ab.effects.find((fx) => fx.op === 'mana')?.n ?? 0;
      assert.equal(s.players[0].mana, 5 - ab.cost + mana, `${deckId} ${ab.name}: mana`);
      assert.equal(cmd.ap, 3 - (ab.ap ?? 1), `${deckId} ${ab.name}: AP`);
      if (ab.oncePerTurn) assert.ok(E.abilityError(s, cmd.id, index), `${deckId} ${ab.name}: once per turn`);
    });
  }
});

test('artifacts: AP engines fire at turn start and can be captured', () => {
  E.setRegistry(data);
  const s = E.createGame({ decks: ['brass', 'ashen'], seed: 5 });
  const ctx = newCtx();
  const dyn = spawnEntity(s, ctx, 'brass_spark_dynamo', 0, { x: -10, z: 6 });
  const near = spawnEntity(s, ctx, 'brass_rifleman', 0, { x: -10, z: 7.5 });
  const far = spawnEntity(s, ctx, 'brass_rifleman', 0, { x: -10, z: 12 });
  E.applyAction(s, { type: 'endTurn' });
  E.applyAction(s, { type: 'endTurn' });
  assert.equal(near.ap, 3, 'unit near the Dynamo starts with +1 AP');
  assert.equal(far.ap, 2);
  // Ashen walks up alone: Dynamo changes hands at the start of Ashen's turn
  s.entities[near.id].x = -16; s.entities[near.id].z = 12;
  spawnEntity(s, ctx, 'ash_bonewarden', 1, { x: -11.5, z: 6 });
  E.applyAction(s, { type: 'endTurn' });
  assert.equal(s.entities[dyn.id].owner, 1, 'captured');
  // Grave Censer drains the opponent's AP at their turn start
  const c = E.createGame({ decks: ['ashen', 'brass'], seed: 5 });
  spawnEntity(c, ctx, 'ash_grave_censer', 0, { x: 0, z: 6 });
  const victim = spawnEntity(c, ctx, 'brass_rifleman', 1, { x: 3.8, z: 6 }); // in reach, outside capture range
  E.applyAction(c, { type: 'endTurn' });
  assert.equal(victim.ap, 1, 'censer drained 1 AP');
});

test('text names the line-of-sight requirement of every LoS-gated unit target', () => {
  for (const c of Object.values(ALL_CARDS)) {
    const check = (specs, text, where) => {
      for (const t of specs || []) {
        if (t.type !== 'unit') continue;
        const los = t.los ?? true;
        assert.equal(/can see/.test(text || ''), los, `${where}: text ${los ? 'must' : 'must not'} say "can see": ${text}`);
      }
    };
    check(c.targets, c.text, c.id);
    for (const a of c.abilities || []) {
      check(a.targets, a.text, `${c.id}/${a.name}`);
      if ((a.targets || []).some((t) => t.type === 'unit' && t.los !== false)) assert.match(c.text, /can see/, `${c.id}: card text`);
    }
  }
});
