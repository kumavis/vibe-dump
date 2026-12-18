import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as data from '../src/data/index.js';
import * as E from '../src/engine/index.js';
import { spawnEntity, newCtx } from '../src/engine/core.js';
import { MODEL_KEYS } from '../src/view/models.js';

const { ALL_CARDS, DECKS, getCard } = data;
const KINDS = ['unit', 'spell', 'emplacement', 'commander'];
const KEYWORDS = ['rush', 'guard', 'flying'];
const OPS = ['damage', 'heal', 'summon', 'buff', 'status', 'push', 'pull', 'teleport', 'draw', 'mana', 'destroy'];
const ON = ['turnStart', 'turnEnd', 'summoned', 'died', 'damaged', 'attacks', 'attacked', 'cast', 'moved'];
const FILTERS = ['ally', 'enemy', 'all', 'any'];
const SHAPES = ['circle', 'cone', 'line'];
const STATUSES = ['stun', 'burn', 'shield'];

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
  if (sel.all) return assert.ok(FILTERS.includes(sel.all), `${where}: all`);
  assert.ok(sel.area, `${where}: unknown selector`);
  checkArea(sel.area, where);
  if (sel.at) checkSelector(sel.at, where);
  if (sel.filter) assert.ok(FILTERS.includes(sel.filter), `${where}: filter`);
}

function checkEffects(effects, where) {
  assert.ok(Array.isArray(effects) && effects.length, `${where}: effects`);
  for (const fx of effects) {
    const op = fx.op ?? fx.type;
    assert.ok(OPS.includes(op), `${where}: op ${op}`);
    for (const k of ['to', 'at', 'from']) if (fx[k] != null) checkSelector(fx[k], `${where}.${op}.${k}`);
    if (op === 'summon') assert.ok(getCard(fx.unit)?.stats, `${where}: summon unit ${fx.unit}`);
    if (op === 'status') assert.ok(STATUSES.includes(fx.type), `${where}: status ${fx.type}`);
  }
}

function checkTargets(targets, where) {
  for (const t of targets || []) {
    assert.ok(['unit', 'point'].includes(t.type), `${where}: target type`);
    assert.ok(t.range > 0, `${where}: target range`);
    if (t.filter) assert.ok(FILTERS.includes(t.filter), `${where}: target filter`);
    if (t.area) checkArea(t.area, where);
  }
}

// every number in the data that a player cares about appears in the rules text
function numbersInData(def) {
  const out = [];
  const area = (a) => a && out.push(a.radius, a.angle, a.length);
  const fxs = (list) => (list || []).forEach((fx) => {
    out.push(fx.amount, fx.n, fx.distance);
    if (fx.type && fx.op === 'status') out.push(fx.turns);
    for (const k of ['to', 'at']) if (fx[k]?.area) area(fx[k].area);
  });
  if (def.kind !== 'commander') {
    fxs(def.effects);
    for (const t of def.triggers || []) { out.push(t.within); fxs(t.effects); }
    for (const a of def.auras || []) { out.push(a.radius); a.mods.forEach((m) => out.push(Math.abs(m.amount))); }
    for (const ab of def.abilities || []) { out.push(ab.cost); fxs(ab.effects); }
    if (def.kind === 'unit' && def.stats.range > 1.5) out.push(def.stats.range);
    if (def.stats?.armor) out.push(def.stats.armor);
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
    assert.ok(['ashen', 'brass'].includes(def.theme), `${w}: theme`);
    if (def.kind === 'spell') {
      checkTargets(def.targets, w);
      checkEffects(def.effects, w);
    } else {
      assert.ok(models.has(def.model), `${w}: model ${def.model} not a view MODEL_KEY`);
      const s = def.stats;
      assert.ok(s && s.hp > 0 && s.radius >= 0.4 && s.radius <= 1.5, `${w}: stats`);
      for (const k of ['atk', 'armor', 'move', 'range']) assert.ok(Number.isFinite(s[k]) && s[k] >= 0, `${w}: stat ${k}`);
      for (const k of def.keywords || []) {
        assert.ok(KEYWORDS.includes(k), `${w}: keyword ${k}`);
        if (def.kind !== 'commander') assert.ok(def.text.toLowerCase().includes(k), `${w}: text mentions ${k}`);
      }
      for (const t of def.triggers || []) {
        assert.ok(ON.includes(t.on), `${w}: trigger on ${t.on}`);
        checkEffects(t.effects, `${w} trigger`);
      }
      for (const a of def.auras || []) assert.ok(a.radius > 0 && a.mods.length, `${w}: aura`);
      for (const ab of def.abilities || []) {
        assert.ok(ab.name && ab.text && Number.isInteger(ab.cost), `${w}: ability header`);
        checkTargets(ab.targets, `${w} ability`);
        checkEffects(ab.effects, `${w} ability`);
        assert.ok(def.text.includes(ab.name), `${w}: text names ability ${ab.name}`);
      }
    }
    for (const n of numbersInData(def)) assert.ok(mentions(def.text, n), `${w}: text "${def.text}" should mention ${n}`);
  }
});

test('decks: 24 cards, themed, commander with an ability, required roles', () => {
  for (const [deckId, deck] of Object.entries(DECKS)) {
    const w = `deck ${deckId}`;
    assert.equal(deck.cards.length, 24, w);
    const cmd = getCard(deck.commander);
    assert.equal(cmd?.kind, 'commander', `${w}: commander`);
    assert.ok(cmd.abilities?.length >= 1, `${w}: commander ability`);
    const defs = deck.cards.map((id) => getCard(id));
    for (const d of defs) {
      assert.ok(d && !d.token && d.kind !== 'commander', `${w}: bad deck card`);
      assert.equal(d.theme, deckId, `${w}: ${d.id} theme`);
    }
    const distinct = [...new Set(defs)];
    assert.ok(distinct.length >= 10 && distinct.length <= 14, `${w}: ${distinct.length} distinct`);
    const units = distinct.filter((d) => d.kind === 'unit');
    assert.ok(units.some((d) => d.keywords?.includes('rush')), `${w}: rush unit`);
    assert.ok(units.some((d) => d.keywords?.includes('guard')), `${w}: guard unit`);
    assert.ok(units.some((d) => d.stats.range > 1.5), `${w}: ranged unit`);
    assert.ok(units.some((d) => d.keywords?.includes('flying')), `${w}: flyer`);
    assert.ok(units.some((d) => d.cost <= 1), `${w}: cheap unit`);
    const emps = distinct.filter((d) => d.kind === 'emplacement' && (d.auras || d.triggers || d.abilities));
    assert.ok(emps.length >= 2, `${w}: emplacements with auras/triggers/abilities`);
    // AoE coverage: shapes used across spells, abilities and triggers (commander included)
    const shapes = [];
    const scan = (fxs) => (fxs || []).forEach((fx) => { for (const k of ['to']) if (fx[k]?.area) shapes.push(fx[k].area.shape); });
    for (const d of [...distinct, cmd]) {
      scan(d.effects);
      (d.triggers || []).forEach((t) => scan(t.effects));
      (d.abilities || []).forEach((a) => scan(a.effects));
    }
    const aoeCards = [...distinct, cmd].filter((d) => JSON.stringify(d).includes('"area"'));
    assert.ok(aoeCards.length >= 4, `${w}: ${aoeCards.length} AoE cards`);
    for (const s of SHAPES) assert.ok(shapes.includes(s), `${w}: AoE shape ${s}`);
  }
});

test('every card and ability can actually be cast/used in a real game', () => {
  E.setRegistry(data);
  for (const deckId of Object.keys(DECKS)) {
    const other = deckId === 'ashen' ? 'brass' : 'ashen';
    const ids = [...new Set(DECKS[deckId].cards)];
    for (const id of ids) {
      const s = E.createGame({ decks: [deckId, other], seed: 7 });
      const ctx = newCtx();
      const cmd = s.entities[s.players[0].commanderId];
      // a friendly unit (for ally-targeted spells) and an enemy in front of the commander
      spawnEntity(s, ctx, DECKS[deckId].cards.find((c) => getCard(c).kind === 'unit'), 0, { x: cmd.x + 3, z: 2 });
      spawnEntity(s, ctx, DECKS[other].cards.find((c) => getCard(c).kind === 'unit'), 1, { x: cmd.x + 4, z: -1 });
      s.players[0].hand.push({ uid: 'test1', defId: id });
      s.players[0].mana = 10;
      const action = E.listLegalActions(s).find((a) => a.type === 'cast' && a.cardUid === 'test1');
      assert.ok(action, `${id}: no legal cast found`);
      const r = E.applyAction(s, action);
      assert.ok(r.ok, `${id}: ${r.error}`);
      assert.ok(!s.players[0].hand.some((c) => c.uid === 'test1'), `${id}: left hand`);
      // abilities on whatever the card put on the board
      for (const e of Object.values(s.entities).filter((x) => x.owner === 0 && getCard(x.defId).abilities)) {
        getCard(e.defId).abilities.forEach((_, index) => {
          const a = E.listLegalActions(s).find((x) => x.type === 'ability' && x.unitId === e.id && x.index === index);
          assert.ok(a, `${e.defId} ability ${index}: no legal use`);
          assert.ok(E.applyAction(s, a).ok, `${e.defId} ability ${index}`);
        });
      }
    }
  }
});
