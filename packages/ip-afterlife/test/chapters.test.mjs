// The prose quotes numbers. These tests recompute each one from the paths the
// diagram draws, so the text and the picture cannot drift apart when the data
// is rebuilt.
import test from 'node:test'
import assert from 'node:assert/strict'
import { chapters, FRONTS } from '../chapters.js'

const by = Object.fromEntries(chapters.map((c) => [c.id, c]))
const sum = (paths) => paths.reduce((s, p) => s + p.v, 0)
const through = (id, name) => by[id].paths.filter((p) => p.h.includes(name))
const endsAt = (id, name) => by[id].paths.filter((p) => p.h.at(-1) === name)
const said = (id, text) => assert.ok(by[id].text.concat(by[id].note ?? '').join(' ').includes(text), `${id} should say "${text}"`)
const n = (v) => v.toLocaleString('en')

test('every chapter is well formed', () => {
  const ids = new Set()
  for (const ch of chapters) {
    assert.ok(!ids.has(ch.id), `duplicate id ${ch.id}`)
    ids.add(ch.id)
    assert.ok(ch.paths.length, `${ch.id} has paths`)
    const names = new Set(ch.paths.flatMap((p) => p.h))
    for (const p of ch.paths) {
      assert.ok(p.v > 0 && p.h.length >= 2, `${ch.id}: ${p.h}`)
      assert.equal(p.d.length, p.h.length - 1, `${ch.id}: one date slot per hop in ${p.h}`)
      assert.ok(p.h.slice(1).every((h) => h != null), `${ch.id}: only the first holder may be unknown`)
    }
    for (const name of ch.spot) assert.ok(names.has(name), `${ch.id}: highlighted "${name}" is in the diagram`)
    for (const text of [...ch.text, ch.note ?? '']) {
      for (const [, name] of text.matchAll(/\[\[([^\]|]+)/g)) assert.ok(names.has(name), `${ch.id}: [[${name}]] is in the diagram`)
    }
    if (ch.cols) assert.equal(ch.cols.length, Math.max(...ch.paths.map((p) => p.h.length)), `${ch.id}: a heading per column`)
  }
})

test('SkyMall chapter', () => {
  const sky = through('post', 'SkyMall')
  assert.equal(sum(sky), 2048)
  assert.deepEqual(sky[0].h, ['SkyMall', 'Oak Point Partners', 'SpaceX'])
  assert.equal((Date.parse(sky[0].d[1][0]) - Date.parse(sky[0].d[0][0])) / 864e5, 48)
  assert.deepEqual(through('post', 'Hills Department Stores')[0].h.slice(-2), ['Amazon', 'Westcloud (AWS China)'])
  const borders = through('post', 'Borders')
  assert.equal(sum(borders.filter((p) => p.h[1] === 'Cerner')), 65536)
  assert.ok(sum(borders.filter((p) => p.h[1] === 'Cerner')) > sum(borders) / 2, 'most of Borders skipped Oak Point')
  assert.equal(sum(endsAt('post', 'Amazon').filter((p) => p.h[1] === 'Transform SR')), 4 * 65536)
  assert.equal(sum(through('post', 'Transform SR')), 5 * 65536)
})

test('Oak Point chapter', () => {
  const all = by['oak-point'].paths
  const unlogged = sum(through('oak-point', 'Not in the log'))
  said('oak-point', n(unlogged))
  said('oak-point', n(sum(all) - unlogged))
  assert.equal(sum(all) - unlogged, 600320)
  const kept = sum(endsAt('oak-point', 'Oak Point Partners'))
  said('oak-point', `still has ${n(kept)}`)
  said('oak-point', n(sum(all) - kept))
  assert.ok(all.every((p) => p.h[1] === 'Oak Point Partners'))
  assert.equal(through('oak-point', 'Montgomery Ward')[0].h[2], 'Reliance Jio')
  assert.equal(through('oak-point', 'H.H. Gregg')[0].h[2], 'TicketNetwork')
  assert.equal(through('oak-point', 'ION Geophysical')[0].h[2], 'Billy Graham Evangelistic Association')
})

test('Dylex chapter adds up to the sale price', () => {
  assert.equal(sum(by.dylex.paths), 1375000)
  assert.equal(sum(through('dylex', 'Creditors’ cheques')), 744000)
  const uncashed = sum(endsAt('dylex', 'Never cashed'))
  assert.ok(Math.abs(uncashed / 744000 - 1 / 3) < 0.02, 'about a third never cashed')
})

test('Micfo chapter', () => {
  const marshals = through('micfo', 'US Marshals Service')
  assert.equal(sum(marshals), 261120)
  said('micfo', n(sum(marshals)))
  said('micfo', `${n(sum(endsAt('micfo', 'US Marshals Service')))} left`)
  const passed = marshals.filter((p) => p.h.length > 3).flatMap((p) => p.d[2])
  assert.ok(passed.sort()[0] >= '2025-10', 'passing them on since late 2025')
  assert.ok(marshals.every((p) => p.d[1][0] === '2024-05-08'))
  const oak = through('micfo', 'Oak Point Partners')[0]
  assert.equal(oak.d[0][0].slice(0, 4), '2015')
  assert.equal(oak.d[2][0].slice(0, 4), '2025')
  for (const buyer of ['xAI', 'Athenahealth', 'City Of Lancaster']) assert.ok(through('micfo', buyer).every((p) => p.h[2] === 'US Marshals Service'))
  assert.ok(FRONTS.every((f) => through('micfo', f).length), 'every entity in the order is drawn')
})

test('/8 chapter', () => {
  const all = by['slash-8'].paths
  const starts = new Set(all.map((p) => p.h[0]))
  assert.equal(starts.size, 16)
  for (const s of starts) assert.equal(sum(through('slash-8', s)), 2 ** 24, `${s} is a whole /8`)
  assert.equal(Math.round((100 * sum(endsAt('slash-8', 'Amazon'))) / sum(all)), 42)
  const share = (who, to) => sum(through('slash-8', who).filter((p) => p.h[1] === to)) / 2 ** 24
  assert.equal(share('General Electric · 3/8', 'Amazon'), 1)
  assert.equal(share('Ham radio operators · 44/8', 'Amazon'), 0.25)
  for (const who of ['MIT · 18/8', 'US Postal Service · 56/8', 'Merck · 54/8']) assert.ok(share(who, 'Amazon') > 0.5, who)
})

test('AI chapter', () => {
  const deal = (from, to) => by.ai.paths.filter((p) => p.h[0] === from && p.h[1] === to)
  assert.equal(sum(deal('Prudential Insurance', 'CoreWeave')), 3145728)
  assert.equal(deal('Prudential Insurance', 'CoreWeave')[0].d[0][0].slice(0, 7), '2026-06')
  assert.equal(sum(deal('Prudential Insurance', 'OpenAI')), 131072)
  assert.equal(deal('Prudential Insurance', 'OpenAI')[0].d[0][0].slice(0, 7), '2026-10')
  for (const [from, to] of [['Pizza Hut', 'CoreWeave'], ['General Dynamics', 'CoreWeave'], ['NCR (cash registers)', 'Anthropic'],
    ['Wilkes University', 'Hugging Face'], ['Palm Beach Atlantic University', 'Lambda'], ['Seattle University', 'Lambda']]) {
    assert.ok(deal(from, to).length, `${from} to ${to}`)
  }
  assert.equal(sum(deal('US Marshals Service', 'xAI')), 256)
  assert.equal(sum(through('ai', 'xAI')), 256)
})

test('ping-pong chapter', () => {
  const left = by['ping-pong'].paths.filter((p) => p.h.includes('Amazon') && p.h.at(-1) !== 'Amazon' || p.h.indexOf('Amazon') !== p.h.lastIndexOf('Amazon'))
  said('ping-pong', n(sum(left)))
  const ziply = through('ping-pong', 'Ziply Fiber').find((p) => p.b[0] === '15.211.0.0/16')
  assert.equal(ziply.h.length - 1, 7, 'seven changes of holder')
  assert.ok(ziply.d.every(Boolean), 'all seven are in the log')
  assert.ok(by['ping-pong'].paths.every((p) => !p.gap && !p.h.some((h) => h.startsWith('Enterprise Services'))), 'the renamed company is one holder')
  const dates = ziply.d.filter(Boolean).map((d) => Date.parse(d[0]))
  const gaps = dates.slice(1).map((d, i) => (d - dates[i]) / 864e5)
  assert.ok(gaps.includes(98) && gaps.includes(365))
})

test('big names chapter', () => {
  assert.deepEqual(through('brands', 'CompuServe')[0].h, ['CompuServe', 'Oath / Yahoo', 'PacketHub'])
  const mf = through('brands', 'MF Global')
  assert.equal(sum(mf), 2048)
  assert.deepEqual(mf.map((p) => p.h[1]).sort(), ['Indianola Municipal Utilities', 'Tesla'])
  assert.equal(through('brands', 'Ritz Hotel Casino')[0].h[1], 'Garmin')
  assert.equal(sum(through('brands', 'Kent Police (UK)').filter((p) => p.h[1] === 'Microsoft')), 65536)
  assert.equal(through('brands', 'Egghead Software')[0].d[0][0].slice(0, 7), '2026-06')
  assert.equal(sum(through('brands', 'RadioShack')), 65536)
})

test('AS number chapter', () => {
  const all = by.asn.paths
  assert.ok(all.every((p) => p.v === 1 && /^AS\d{1,3}$/.test(p.b[0])))
  const openai = through('asn', 'OpenAI')[0]
  assert.equal(openai.b[0], 'AS232')
  assert.equal(openai.d[0][0].slice(0, 7), '2026-10')
  assert.equal(through('asn', 'Reptillian Research · AS843')[0].h.at(-1), 'F5')
  for (const p of all) assert.ok(!/Sole Prop|trading as|^ARIN-/.test(p.h.join('|')), 'no individuals or bare handles')
})

test('no person is named, in a path or behind an "Other" node', () => {
  const names = chapters.flatMap((c) => c.paths.flatMap((p) => [...p.h, ...Object.values(p.real ?? {}).flat()])).filter(Boolean)
  for (const name of names) assert.ok(!/\bsole prop|\bt\/a\b|\bP\.E\.?$|Koeman|Heming/i.test(name), name)
})

// ---- chapters added from the research beats ----
const later = (id) => chapters.find((c) => c.id === id)
const total = (paths, keep = () => true) => paths.filter(keep).reduce((s, p) => s + p.v, 0)
const quoted = (ch, n) => assert.ok((ch.text.join(' ') + (ch.note ?? '')).includes(n.toLocaleString('en-US')), `${ch.id} should quote ${n.toLocaleString('en-US')}`)

test('brazil: totals quoted in the copy', () => {
  const ch = later('brazil'), p = ch.paths
  assert.equal(total(p), 7110656 + 968704)
  quoted(ch, total(p, (r) => r.h.length > 2)); quoted(ch, total(p, (r) => r.h[2] === 'Google'))
  const names = new Set(p.flatMap((r) => (r.h[2] === 'Other recipients' ? r.real[2] : r.h[2] ? [r.h[2]] : [])))
  assert.equal(names.size, 57)
})

test('43/8: totals quoted in the copy', () => {
  const ch = later('apidt'), p = ch.paths
  quoted(ch, total(p)); quoted(ch, total(p, (r) => r.h[1] === 'Amazon')); quoted(ch, total(p, (r) => r.h[1] === 'Amazon' && r.h.length > 2))
  assert.equal(total(p, (r) => r.h[1] === 'Alibaba'), 2 ** 23)
  assert.equal(total(p, (r) => r.h[1] === 'Tencent'), 2 ** 22)
})

test('romania: totals quoted in the copy', () => {
  const ch = later('romania'), p = ch.paths
  quoted(ch, total(p))
  for (const land of ['Saudi Arabia', 'Iran', 'Syria']) quoted(ch, total(p, (r) => r.h[1] === land))
  assert.equal(new Set(p.map((r) => r.h[0])).size, 5)
  assert.ok(total(p, (r) => r.h[1] === 'Saudi Arabia' && r.h[0] === 'GVM Sistem 2003') / total(p, (r) => r.h[1] === 'Saudi Arabia') > 0.9)
})

test('iran: totals quoted in the copy', () => {
  const into = later('iran-in'), out = later('iran-out')
  quoted(into, total(into.paths)); quoted(into, total(into.paths, (r) => r.h[1] === 'Mabna')); quoted(into, total(into.paths, (r) => r.h[1] === 'Salar FZE'))
  assert.ok(into.paths.every((r) => r.h.at(-1) === 'Mobile Communication Co. of Iran'))
  quoted(out, total(out.paths)); quoted(out, total(out.paths, (r) => r.h[2] === 'Hetzner')); quoted(out, total(out.paths, (r) => r.h[2] !== 'Hetzner'))
  assert.equal(new Set(out.paths.map((r) => r.h[1])).size, 10)
  assert.equal(new Set(out.paths.map((r) => r.h[2])).size, 4)
  assert.ok(total(out.paths, (r) => r.h[1] === 'Aria Shatel' && r.h[2] !== 'Hetzner') / total(out.paths, (r) => r.h[2] !== 'Hetzner') > 0.5)
})

test('ukraine: totals quoted in the copy', () => {
  const ch = later('ukraine'), p = ch.paths
  quoted(ch, total(p, (r) => r.h[0] === 'Volia' && r.h[1] === 'Amazon')); quoted(ch, total(p, (r) => r.h[1] === 'Datagroup'))
  quoted(ch, total(p, (r) => r.h[1] === 'Trinity Telecom')); quoted(ch, total(p, (r) => r.h[0].startsWith('Cifrovye') && r.h.at(-1) === 'Trinity Ltd'))
  quoted(ch, total(p, (r) => r.h[1] === 'Paltel (Palestine)'))
})

test('seized, past and north korea: totals quoted in the copy', () => {
  const sz = later('seized'), past = later('past'), nk = later('north-korea')
  quoted(sz, total(sz.paths)); quoted(sz, total(sz.paths, (r) => r.h[2].startsWith('Labelled seized')))
  assert.ok(sz.paths.filter((r) => r.h[2].startsWith('Labelled seized')).every((r) => r.gap?.includes(2)), 'the registry step is drawn faint')
  assert.equal(total(sz.paths, (r) => r.h[0] === 'Stark Industries Solutions'), 256)
  for (const [who, n] of [['Tibanne', 65536], ['Santrex', 17408]]) { assert.equal(total(past.paths, (r) => r.h[0] === who), n); quoted(past, n) }
  quoted(past, total(past.paths, (r) => /Zyztm|Calibour/.test(r.h[0])))
  assert.deepEqual(nk.paths.map((r) => r.h), [['Fiber Galaxy', 'Micfo', 'US Marshals Service', 'GLBB (Japan)']])
})
