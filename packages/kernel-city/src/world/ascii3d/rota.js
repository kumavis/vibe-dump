// 3D ASCII Rota (logrotate), the night janitor: a stout navy cylinder of
// ramp type in cream bib overalls ('|' straps, a bib pocket, mustard 'o'
// buttons, 'log.1 log.2.gz' printed round the pants and the bib), rolled
// navy cuffs; a cream head printed with his logrotate.conf, gruff heavy flat
// brows and a bushy '~' moustache in the window; a mustard beanie with a
// navy '=' brim and a pinwheel of four '*' / '>' glyph blades on a stalk,
// riding the toon's own stalk and wheel joints (it spins when he works and
// droops when he is sheepish).
//
// Props: a push broom (a '|' handle, a '=' head, '|||' mustard bristles)
// that kicks up spent glyphs ('. : ,') while he sweeps; a cream bale stamped
// '.gz' with navy twine; the rulebook.
//
// Same set() fields as cast/rota.js: spin, spinPhase, droop, broom, bale, rulebook.
import * as THREE from 'three'
import { makeRota as toonRota } from '../cast/rota.js'
import { hash } from '../rig.js'
import { bindToToon, FAM, F, G, TXT, arcPts, fx, ticket } from './kit.js'
import { stdBones, typeHead, limbs, findChild, boxCards, textOn, moustache } from './body3.js'

export const C = {
  shirt: '#5a6aa0',
  cream: '#fff1d2',
  overall: '#f2e8d5',
  pocket: '#c9b98f',
  mustard: '#e9b54a',
  navy: '#4a5a8c',
  ink: '#141c31',
  pink: '#ff4f7b',
  handle: '#8792b6',
}
// torso space (the toon's lathe): -0.16 .. 0.575, r 0.35
const BODY = [[0.0, 0.585], [0.14, 0.58], [0.25, 0.555], [0.315, 0.52], [0.355, 0.46], [0.36, 0.3], [0.36, 0.1], [0.365, -0.05], [0.36, -0.13], [0.33, -0.17], [0.15, -0.175]]
const BEANIE = arcPts(0, 0, 0.36, 0.19, Math.PI / 2, 0.0, 10).concat([[0.37, -0.02]])
const CONF = ['/var/log/*.log {', 'daily', 'rotate 7', 'compress', 'missingok', 'notifempty', 'postrotate', 'kill -HUP 1312', '}']
const PRINT = 'log.1 log.2.gz log.3.gz '

export function makeRota() {
  const fig = toonRota()
  const { head, torso, hands } = fig.parts
  const hat = head.children.find((c) => c.isGroup && Math.abs(c.position.y - 0.2) < 1e-3)
  const stalk = hat.children.find((c) => c.isGroup && c.userData.noMeasure)
  const wheelPivot = stalk.children.find((c) => c.isGroup)
  const wheel = wheelPivot.children.find((c) => c.isGroup)
  const broom = fig.rig.children.find((c) => c.isGroup && c.userData.noMeasure && c.children.length === 3)
  const K = bindToToon(fig, {
    kind: 'rota',
    height: 1.7,
    seed: 17,
    bones: [...stdBones(fig), ['hat', hat], ['stalk', stalk], ['wheel', wheel], ['broom', broom]],
  })
  // ---- the body: navy shirt above, cream overalls below and on the bib
  const strap = (pt) => pt.p.y > 0.4 && Math.abs(Math.abs(pt.p.x) - 0.14) < 0.03 && Math.abs(pt.n.z) > 0.55
  K.shell('torso', BODY, { az: 1 }, (pt) => {
    const { p, n, row, col } = pt
    if (strap(pt)) return { g: G('|'), col: C.cream, fam: FAM.PRINT }
    const bib = n.z > 0.55 && Math.abs(p.x) < 0.19 && p.y < 0.44
    if (bib && Math.abs(Math.abs(p.x) - 0.13) < 0.025 && Math.abs(p.y - 0.4) < 0.03) return { g: G('o'), col: C.mustard, fam: FAM.PRINT }
    if (bib && Math.abs(p.y - 0.28) < 0.035 && Math.abs(p.x) < 0.09) return { g: G('_'), col: C.pocket, fam: FAM.PRINT }
    if (p.y < 0.19 || bib) {
      const i = (((col + row * 3) % PRINT.length) + PRINT.length) % PRINT.length
      return { col: C.overall, g: p.y < 0.19 && n.z > -0.2 ? TXT(PRINT[i]) : -1 }
    }
    return { col: C.shirt }
  }, { seg: 22 })
  // a mustard '=' of overall hem, and the rolled navy cuffs on the legs
  limbs(K, {
    C: { sleeve: C.shirt, cuff: C.shirt, hand: C.cream, trouser: C.overall, shoe: C.navy },
    legTop: -0.16,
    legR: 0.09,
    shoeK: 1.05,
    legPaint: (pt) => (pt.p.y < -0.34 ? { g: G('='), col: C.navy, fam: FAM.PRINT } : { col: C.overall }),
  })

  // ---- head: logrotate.conf, gruff heavy flat brows, a bushy moustache
  const H = typeHead(K, { r: 0.34, squash: [1.05, 0.92, 0.98], lines: CONF, seed: 1, face: { eye: { y: 0.035 }, brow: { w: 0.25, h: 0.2, y: 0.15 }, mouth: { y: -0.128, w: 0.085 }, gaze: [0.015, 0.01] }, faceCol: { mark: C.mustard } })
  moustache(K, { y: -0.048, z: H.front + 0.026, w: 0.21 })

  // ---- the beanie: mustard type, a navy '=' brim
  K.shell('hat', BEANIE, { az: 0.97, dx: 0.045, dy: 0.05 }, (pt) => (pt.p.y < 0.015 ? { g: G('='), col: C.navy, fam: FAM.PRINT } : { col: C.mustard }), { seg: 18, inset: 0.02 })
  // ---- the pinwheel on its stalk (props: the toon does not measure them)
  {
    const sc = []
    for (let i = 0; i < 6; i++) sc.push({ p: [0, 0.02 + i * 0.045, 0], up: [0, 1, 0], col: C.handle, fam: FAM.PAGE, g: F('|'), w: 0.035, h: 0.06, roll: -Math.PI / 2, mode: 1 })
    K.prop(null, 'stalk', sc)
    const wc = [{ p: [0, 0, 0.03], col: C.pink, fam: FAM.PAGE, g: F('+'), w: 0.05, h: 0.075, n: [0, 0, 1], up: [0, 1, 0], mode: 2 }]
    for (let b = 0; b < 4; b++) {
      const a = (b * Math.PI) / 2
      const cs = Math.cos(a)
      const sn = Math.sin(a)
      for (const [x, y, s] of [[0.06, 0.02, 0.9], [0.12, 0.03, 1], [0.15, 0.09, 1], [0.15, 0.15, 0.8], [0.1, 0.06, 0.9]]) {
        const px = x * cs - y * sn
        const py = x * sn + y * cs
        for (const z of [0.012, -0.012])
          wc.push({ p: [px, py, z], n: [0, 0, Math.sign(z)], up: [0, 1, 0], col: b % 2 ? C.cream : C.mustard, fam: FAM.PAGE, g: F(b % 2 ? '>' : '*'), w: 0.06 * s, h: 0.085 * s, roll: a, mode: 2 })
      }
    }
    K.prop(null, 'wheel', wc)
  }

  // ---- the broom (rig-space group: the handle passes through his hand)
  {
    const bc = []
    for (let i = 0; i < 22; i++) bc.push({ p: [0, 0.06 + i * 0.054, 0], up: [0, 1, 0], col: C.handle, fam: FAM.PAGE, g: F('|'), w: 0.045, h: 0.07, roll: -Math.PI / 2, mode: 1 })
    for (let i = 0; i < 12; i++) {
      const x = (i - 5.5) * 0.042
      for (const z of [0.046, -0.046]) bc.push({ p: [x, 0, z], n: [0, 0, Math.sign(z)], up: [0, 1, 0], col: C.navy, fam: FAM.PAGE, g: F('='), w: 0.055, h: 0.07, mode: 2 })
      for (const z of [0.036, -0.036]) bc.push({ p: [x, -0.075, z], n: [0, 0, Math.sign(z)], up: [0, 1, 0], col: C.mustard, fam: FAM.PAGE, g: F('|'), w: 0.05, h: 0.1, mode: 2 })
    }
    K.prop(broom, 'broom', bc)
    // spent glyphs kicked up in front of the head while he sweeps
    const D0 = K.reserveLive(10)
    const DUST = '.:,\'`.'
    const dc = new THREE.Color(C.cream)
    K.frame((o, t) => {
      const on = (o.broom ?? 'lean') === 'sweep'
      const step = Math.floor(t * 12)
      for (let i = 0; i < 10; i++) {
        if (!on) {
          K.live.hide(D0 + i)
          continue
        }
        const u = ((step * 0.09 + hash(i * 3.3)) % 1 + 1) % 1
        K.live.put(D0 + i, { p: [(hash(i * 7.1) - 0.5) * 0.5, -0.06 + u * 0.18, 0.1 + u * 0.12 + hash(i * 1.9) * 0.05], col: dc, fam: FAM.FX, g: F(DUST[i % DUST.length]), w: 0.04 * (1 - u * 0.5), h: 0.06 * (1 - u * 0.5), bone: K.B.broom })
      }
    })
  }
  // ---- the bale (torso space) and the rulebook (left hand)
  const bale = findChild(torso, (c) => c.userData.noMeasure && Math.abs(c.position.z - 0.52) < 1e-3)
  if (bale)
    K.prop(bale, 'torso', [
      ...boxCards(0.5, 0.36, 0.34, { col: C.overall, cell: 0.075 }),
      ...boxCards(0.5, 0.36, 0.34, { col: C.pocket, cell: 0.09, g: F('#'), sc: 0.9, faces: [0, 4] }).map((c) => ({ ...c, p: c.p.map((v, k) => v + c.n[k] * 0.003) })),
      ...[-0.14, 0.14].flatMap((x) => [0, 1, 2, 3, 4].map((j) => ({ p: [x, -0.16 + j * 0.08, 0.176], n: [0, 0, 1], up: [0, 1, 0], col: C.navy, fam: FAM.PAGE, g: F('|'), w: 0.04, h: 0.1, mode: 2 }))),
      ...textOn('.gz', { at: [0, 0, 0.178], cw: 0.06, col: C.ink }),
    ])
  const book = findChild(hands.l, (c) => c.children.length === 3 && c.rotation.x < -1)
  if (book) K.prop(book, 'handL', [...boxCards(0.17, 0.23, 0.04, { col: '#2a3354', cell: 0.06 }), ...textOn('RULES', { at: [0, 0.05, 0.024], cw: 0.026, col: C.mustard })])
  ticket(K, { node: findChild(hands.r, (c) => c.children.length === 1 && c.children[0].geometry?.type === 'PlaneGeometry'), bone: 'handR', ink: C.cream, border: C.mustard, err: C.pink })
  fx(K, { cols: [C.mustard, C.cream, C.shirt, C.cream, '#2fd0c6'] })
  K.finish()
  return fig
}
