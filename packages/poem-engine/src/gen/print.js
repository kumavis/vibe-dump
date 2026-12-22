// From solids to files for the printer: turn every part onto its flat side, estimate plastic and time, fill plates, write STL and 3MF, zip it all.
const TURN = { y: [-90, 0, 0], '-y': [90, 0, 0], y0: [90, 0, 0], '-x': [0, -90, 0], x: [0, 90, 0], '-z': [180, 0, 0], stem: [180, 0, 0] }
/** the part as it lies on the bed, touching z = 0 */
export function laid(solid, lay) { const s = TURN[lay] ? solid.rotate(TURN[lay]) : solid, b = s.boundingBox(); return s.translate([-b.min[0], -b.min[1], -b.min[2]]) }
export const sizeOf = s => { const b = s.boundingBox(); return b.max.map((v, i) => v - b.min[i]) }
/** two 0.42 mm walls all round and 15 % infill: grams of PLA and hours at 9 mm3 per second. A rough guide, not a slicer */
export function estimate(solid) { const v = solid.volume(), used = Math.min(v, solid.surfaceArea() * .8 + v * .15); return { grams: used * 1.24e-3, hours: used / 9 / 3600 } }

/** shelves of parts on plates. items: { id, size:[x,y,z], qty }. Long thin parts lie across the corner on a plate of their own */
export function plates(items, bed = 256, gap = 3) {
  const m = bed - 6, all = items.flatMap((it, i) => Array.from({ length: it.qty }, () => { let [w, d] = it.size; const turn = d > w && w <= m && d <= m && d > w * 1.01; return { i, w: turn ? d : w, d: turn ? w : d, turn } })), out = [], diag = []
  const flat = all.filter(q => Math.max(q.w, q.d) <= m || (diag.push(q), false)).sort((a, b) => b.d - a.d || b.w - a.w)
  for (const q of flat) { let ok = false
    for (const p of out) { for (const s of p.shelves) if (q.d <= s.d + .01 && s.x + q.w <= m) { p.put.push({ i: q.i, x: s.x + 3, y: s.y + 3, turn: q.turn, w: q.w, d: q.d }); s.x += q.w + gap; ok = true; break }
      if (!ok && p.y + q.d <= m) { p.shelves.push({ y: p.y, d: q.d, x: q.w + gap }); p.put.push({ i: q.i, x: 3, y: p.y + 3, turn: q.turn, w: q.w, d: q.d }); p.y += q.d + gap; ok = true }
      if (ok) break }
    if (!ok) out.push({ y: q.d + gap, shelves: [{ y: 0, d: q.d, x: q.w + gap }], put: [{ i: q.i, x: 3, y: 3, turn: q.turn, w: q.w, d: q.d }] }) }
  let at = 0, p = null
  for (const q of diag) { const w = Math.min(q.w, q.d) + gap; if (!p || at >= 1) { p = { put: [], shelves: [] }; out.push(p); at = 0 } p.put.push({ i: q.i, diag: true, off: at * w }); at++ }
  return out.map(p => p.put)
}
/** 2D placement matrix (3MF row order: m00 m01 m02 m10 ... tx ty tz) */
function placeOf(q, size, bed) {
  if (q.diag) { const c = Math.SQRT1_2, [w, d] = size, long = w > d, A = long ? [[c, c], [-c, c]] : [[c, -c], [c, c]], cx = bed / 2 - q.off * c, cy = bed / 2 + q.off * c // long side along the diagonal
    return [A[0][0], A[0][1], 0, A[1][0], A[1][1], 0, 0, 0, 1, cx - (A[0][0] * w + A[1][0] * d) / 2, cy - (A[0][1] * w + A[1][1] * d) / 2, 0] }
  return q.turn ? [0, 1, 0, -1, 0, 0, 0, 0, 1, q.x + size[1], q.y, 0] : [1, 0, 0, 0, 1, 0, 0, 0, 1, q.x, q.y, 0]
}
const enc = new TextEncoder(), f = v => +v.toFixed(4)
export function stl(mesh) {
  const { vertProperties: v, triVerts: t, numProp: k } = mesh, n = t.length / 3, b = new ArrayBuffer(84 + n * 50), d = new DataView(b); d.setUint32(80, n, true)
  for (let i = 0; i < n; i++) { const p = [0, 1, 2].map(j => { const a = t[i * 3 + j] * k; return [v[a], v[a + 1], v[a + 2]] }), [a, q, c] = p, u = q.map((x, j) => x - a[j]), w = c.map((x, j) => x - a[j]), N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...N) || 1
    let o = 84 + i * 50; for (const x of [...N.map(x => x / l), ...a, ...q, ...c]) { d.setFloat32(o, x, true); o += 4 } }
  return new Uint8Array(b)
}
const xml = s => String(s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c])
/** one plate as a 3MF package (itself a zip) */
export async function plate3mf(put, items, bed) {
  const used = [...new Set(put.map(q => q.i))], obj = used.map(i => { const { mesh, name } = items[i], { vertProperties: v, triVerts: t, numProp: k } = mesh, a = []; a.push(`<object id="${i + 1}" type="model" name="${xml(name)}"><mesh><vertices>`)
    for (let j = 0; j < v.length; j += k) a.push(`<vertex x="${f(v[j])}" y="${f(v[j + 1])}" z="${f(v[j + 2])}"/>`); a.push('</vertices><triangles>'); for (let j = 0; j < t.length; j += 3) a.push(`<triangle v1="${t[j]}" v2="${t[j + 1]}" v3="${t[j + 2]}"/>`); a.push('</triangles></mesh></object>'); return a.join('') })
  const model = `<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><resources>${obj.join('')}</resources><build>${put.map(q => `<item objectid="${q.i + 1}" transform="${placeOf(q, items[q.i].size, bed).map(f).join(' ')}"/>`).join('')}</build></model>`
  return zip([['[Content_Types].xml', enc.encode('<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>')],
    ['_rels/.rels', enc.encode('<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>')], ['3D/3dmodel.model', enc.encode(model)]])
}
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ n >>> 1 : n >>> 1; return n >>> 0 }), crc = b => { let c = -1; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ c >>> 8; return (c ^ -1) >>> 0 }
export async function zip(files) {
  const parts = [], dir = []; let at = 0
  for (const [name, data] of files) { const n = enc.encode(name), raw = data, packed = /\.(3mf)$/.test(name) ? null : new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()), body = packed && packed.length < raw.length ? packed : raw, c = crc(raw)
    const head = (sig, extra) => { const h = new DataView(new ArrayBuffer(sig === 0x04034b50 ? 30 : 46)); let o = 0; const w = (v, s) => { s === 2 ? h.setUint16(o, v, true) : h.setUint32(o, v, true); o += s }; w(sig, 4); if (extra) w(20, 2); w(20, 2); w(0x800, 2); w(body === packed ? 8 : 0, 2); w(0, 2); w(0x5A21, 2); w(c, 4); w(body.length, 4); w(raw.length, 4); w(n.length, 2); w(0, 2); if (extra) { w(0, 2); w(0, 2); w(0, 2); w(0, 4); w(at, 4) } return new Uint8Array(h.buffer) }
    parts.push(head(0x04034b50), n, body); dir.push(head(0x02014b50, true), n); at += 30 + n.length + body.length }
  const size = dir.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true)
  return new Uint8Array(await new Blob([...parts, ...dir, new Uint8Array(e.buffer)]).arrayBuffer())
}

const STEPS = {
  'crank big': ['Lay the four tiles face down, edges together, press the 10 keys into their pockets with a drop of glue, and turn the board over.', 'Chance bars (the narrow comb with three long tips): lower them 45 mm further back than their place and slide them forward under the bridge. Lower comb A beside them.', 'Every comb ends in small T shapes. Its pull bar has matching slots and is dropped over them last: pull bar A now.', 'Lower in the four pieces of comb B, the code comb, the gate comb and the door bar, then pull bars B and D.', 'Lower in the four pieces of comb C, words up, then pull bar C. The pin of pull bar A comes up through its window.', 'Chance disc on its small axle, rings down.', 'Wheels: the two cam wheels go on grooves down. Turn both until their arrows point to the back, away from the word labels, and push the pull bars towards the words while each wheel drops over its pins. Then the large wheel, then the small one, so that all teeth mesh. If an arrow moves by a tooth while you do it, lift and correct.', 'A clip under the head of every axle, and the knob into the front of the right wheel.', 'To write: turn the crank counterclockwise. After a sixth of a turn one word stands back from the row. After half a turn spin the chance disc; wherever it stops is fine. Go on turning.', 'A poem has three lines: a word with a comma ends a line, the full stop ends the poem. The very first poem after building starts with “old”, because the memory is empty.', 'The hardest moment of a turn is just before a sixth of it: the word comb pulls with about 36 N, which is about 25 N at the knob. Hold the board down.'],
  crank: ['Lay the base board on the table. The round axle is at the right.', 'Comb A: lower it 45 mm further back than its place, tips under the bridge, and slide it forward.', 'Lower in, in this order: the lever for comb A, comb B, the code comb, the gate comb, the door bar, comb C, the lever for comb C. The round noses of the levers go into the hooks of combs A and C.', 'Put the noise disc on its small axle, rings down, and the cam disc on the big one, grooves down. All six pins must be in their grooves: turn the disc gently until it drops.', 'Slide the clip under the head of the big axle and push the knob into the disc.', 'To write: turn the crank counterclockwise. After the first sixth of a turn one name stands back from the row: that is the word. After half a turn, when the gates are open, spin the noise disc by hand and let it rest at any mark. Go on turning.', 'When no name moves the poem is over. The memory is then empty, and the next turn starts a new poem.'],
  voice: ['This is one comb for a machine you already have. It fits every machine whose comb B has teeth at all crossings: the gloomy, silly, haiku and lullaby ones.', 'Push spine C, then spine B, against their home stops and take the cards out.', 'Lift off the old comb C and lay this one on, word names to the front. All names must stand in one row.', 'The board, combs A and B and the word cards stay the same.'],
  lock: ['Lay the base board on the table.', 'Comb A (inputs): hold its spine about 12 mm up, feed the tips of the bars under the ledge that carries the names, from behind, slide it forward, then press the spine down over the three studs.', 'Comb B (hidden units): lay it across, teeth up, spine to the right. Its pockets go over the teeth of comb A.', 'Comb C (words): lay it on top, word names to the front.', 'Push spine C, then spine B, against their home stops. All names must stand in one row.',
    'To run it: put in three word cards from left to right: the newest word, the word before, and the remembered word (START if there is none). Push each card back until it drops in front of its ridge.', 'Pull comb B to the right to its stop and hold it there. Pull comb C back to its stop. Pull low, with your fingertips resting on the spine, so that it does not tip. The names that step back from the row are the words allowed next.', 'Push spine C to its home stop, then spine B, and only then take the cards out. The spines do not go home by themselves.'],
  frame: ['Each layer stands on two side panels joined by a cross panel. Pegs hold the layer on the panels.', 'Layer 1 stands crosswise beside layer 2, so that its sums stop the bars of layer 2.'],
  wheels: ['Star wheels: thread the numbered wheels on the axle in order, drop the axle in the carriage, press the finger board on its three pegs.', 'Lay the numbered bars in their channels, slide the carriage in from the end, then put in the parking pins.', 'Turn every wheel until its zero notch is on top: roll the carriage back to the start and set them by hand once.', 'To add: push the comb, roll the carriage over the bars to its pins. To undo: roll it back. Roll the first carriage back before you move the second.'],
  balls: ['Ball layer: lay the sliders in, then the gate, then the weight plate. Peg the column board and the bias plate on the end.', 'Fill the feed shoe with balls and slide it across and back two or three times, until no pocket is empty.', 'To add: push the comb, then slide the gate open. All balls that count roll into the columns.', 'To reset: pull the bias plate. The balls drop into the tray.'],
  tail: ['Memory: when a word with a kind is written, put its tablet in the compartment of that kind, on top of the old one. The newest word says which kind it asks for.', 'Look for the highest word. If several are level, choose one. Write it down, turn the drums or change the keys, and go again.'],
}
export function readme(info) {
  const { title, kinds, items, bought, plan } = info, L = ['POEM ENGINE: ' + title, '', 'Generated from trained weights. Checked in simulation only: nobody has printed this machine yet.', kinds[0].startsWith('crank') ? 'Print the four-word comb test first: it has the same bars, springs and teeth. The latch teeth here are finer, 0.9 mm wide.' : 'Print the small test print first.', '', `Plates: ${plan.length} (256 x 256 mm). 0.4 mm nozzle, 0.2 mm layers, 2 walls, 15 % infill, no supports.`, bought.length ? 'Not printed: ' + bought.join('; ') : 'Not printed: nothing.', '', 'ASSEMBLY AND USE']
  const s = kinds[0].startsWith('crank') ? STEPS[kinds[0]] : kinds[0] === 'lock' ? items.length === 1 && /^Comb C/.test(items[0].name) ? STEPS.voice : STEPS.lock : [...STEPS.frame, ...(kinds.includes('wheels') ? STEPS.wheels : []), ...(kinds.includes('balls') ? STEPS.balls : []), ...STEPS.tail]
  s.forEach((t, i) => L.push(`${i + 1}. ${t}`)); L.push('', 'PARTS', ...items.map(i => `${String(i.qty).padStart(3)} x ${i.name}  [stl/${i.file}]`), '', 'PLATES', ...plan.map((p, k) => `plate ${k + 1}: ${[...p.reduce((m, q) => m.set(q.i, (m.get(q.i) || 0) + 1), new Map())].map(([i, n]) => n + ' x ' + items[i].name).join(', ')}`), '')
  return L.join('\r\n')
}
/** everything for one machine as a zip: plates as 3MF, every part as STL, a text with the steps */
export async function pack(parts, info) {
  const items = parts.filter(p => p.solid).map(p => { const s = laid(p.solid, p.lay), file = p.id.replace(/[^\w-]+/g, '_') + '.stl'; return { name: p.name || p.id, qty: p.qty || 1, size: sizeOf(s), mesh: s.getMesh(), file } }), bed = 256, plan = plates(items, bed), out = [['README.txt', enc.encode(readme({ ...info, items, plan }))]]
  for (const [k, p] of plan.entries()) out.push([`plates/plate-${String(k + 1).padStart(2, '0')}.3mf`, await plate3mf(p, items, bed)])
  for (const i of items) out.push(['stl/' + i.file, stl(i.mesh)])
  if (info.model) out.push(['model.json', enc.encode(JSON.stringify(info.model))])
  return zip(out)
}
