// 3D ASCII Odette, the text editor (the victim): a slim, high-collared long
// editor's coat in navy-light type, its hem edged with vim '~' tildes and
// ':w' printed small at the collar; a cream head printed with her file's
// lines and an anxious, theatrical window face; a hair bun; a tall mustard
// quill rising from her crown (a '|' shaft with '/' and '\' barbs) that sways
// and droops on the toon's own quill joint.
//
// Her armful of cream pages is printed with her file's lines. They are live
// cards following the toon's seven page groups, so they fly the toon's own
// seeded arcs on the failed save and get stamped: pink '[!]' / '[E]' for an
// error ('-28'), the text in mustard otherwise ('8192').
//
// Same set() fields as cast/odette.js: pages, scatter, stamp, quill.
import * as THREE from 'three'
import { makeOdette as toonOdette } from '../cast/odette.js'
import { bindToToon, FAM, F, G, BLOCK, seam, stripe, buttons, fx, ticket, printBand } from './kit.js'
import { stdBones, typeHead, limbs, findChild } from './body3.js'

export const C = {
  coat: '#8792b6',
  coatDeep: '#5b6684',
  cream: '#fff1d2',
  head: '#fff1d2',
  paper: '#fbf3e0',
  ink: '#5b6684',
  quill: '#e9b54a',
  shaft: '#c98f2e',
  trouser: '#5d6a94',
  shoe: '#46527a',
  pink: '#ff4f7b',
  navy: '#141c31',
}
// torso space: hips at 0, neck 0.6; the toon's capsule runs -0.16 .. 0.64
const COAT = [[0.0, 0.62], [0.1, 0.615], [0.16, 0.6], [0.195, 0.55], [0.205, 0.45], [0.2, 0.3], [0.19, 0.14], [0.195, 0.02], [0.215, -0.1], [0.24, -0.22], [0.255, -0.3], [0.235, -0.315]]
const COLLAR = [[0.135, 0.72], [0.125, 0.66], [0.13, 0.6], [0.15, 0.56]]
const FILE = ['gabbyd.log', '03:12:07 wrote 4096 bytes', 'to fd 3 ... all chatty', 'still here, still here', ':w gabbyd.log', '~  ~  ~', '"gabbyd.log" 8L 4096B']
const PAGE = ['gabbyd.log', '4096 b', 'fd 3 ..', '~ 8192']

export function makeOdette() {
  const fig = toonOdette()
  const { head, neck, legs } = fig.parts
  const qp = head.children.find((c) => c.isGroup && c.userData.noMeasure)
  const qBend = qp.children.find((c) => c.isGroup)
  const K = bindToToon(fig, {
    kind: 'odette',
    height: 1.6,
    seed: 9,
    bones: [...stdBones(fig), ['quill', qBend]],
    followers: [
      { name: 'tailL', base: 'torso', of: legs.l, k: 0.45, pivot: [0.11, 0, 0], axes: 'x' },
      { name: 'tailR', base: 'torso', of: legs.r, k: 0.45, pivot: [-0.11, 0, 0], axes: 'x' },
      { name: 'collar', base: 'torso', of: neck, k: 0.5, pivot: [0, 0.6, 0], axes: 'y' },
    ],
    skirt: { top: 0.0, len: 0.3 },
  })
  const tails = (p) => {
    const hem = Math.min(1, Math.max(0, (0.02 - p.y) / 0.32))
    return [p.x >= 0 ? 'tailL' : 'tailR', 0.85 * Math.pow(hem, 1.2)]
  }
  // ---- the long coat: vim tildes at the hem, a button column, a back seam
  K.shell('torso', COAT, { az: 0.88 }, (pt, d) => (d ? { ...d, fam: pt.p.y < 0.03 && d.fam !== FAM.PRINT ? FAM.SKIRT : d.fam } : { col: C.coat, fam: pt.p.y < 0.03 ? FAM.SKIRT : FAM.SHELL }), {
    fam: FAM.SKIRT,
    skin: tails,
    seg: 18,
    rules: [
      stripe({ y: -0.29, glyph: '~', col: C.cream }),
      stripe({ y: -0.22, glyph: '~', col: C.coatDeep }),
      printBand(['vim'], { y: [0.36], back: true, col: C.cream }),
      buttons([[0, 0.45], [0, 0.33], [0, 0.21]], { glyph: ':', col: C.cream, maxD: 0.05 }),
      seam({ x: 0, below: 0.05, col: C.coatDeep }),
      seam({ x: 0, below: 0.0, back: true, col: C.coatDeep }),
    ],
  })
  // the high collar, ':w' printed small at the front
  K.shell('collar', COLLAR, { az: 0.95, dy: 0.055 }, (pt) => {
    if (pt.n.z > 0.85 && pt.row === 1 && Math.abs(pt.p.x) < 0.05) return { g: G(pt.p.x < 0 ? ':' : 'w'), col: C.quill, fam: FAM.PRINT, w: 0.045, h: 0.06 }
    return { col: C.cream, fam: FAM.SHELL }
  }, { core: true, inset: 0.02, seg: 14 })
  limbs(K, { C: { sleeve: C.coat, cuff: C.cream, hand: C.cream, trouser: C.trouser, shoe: C.shoe }, legTop: -0.28, legR: 0.07 })

  // ---- head: printed with her file; anxious, theatrical brows
  const H = typeHead(K, { r: 0.34, squash: [0.96, 1.0, 0.95], lines: FILE, seed: 2, face: { brow: { w: 0.21, h: 0.17 } }, faceCol: { mark: C.quill } })
  // the bun, up on the crown at the back (where the toon's sits)
  {
    const bun = head.children.find((c) => c.isMesh && c.geometry.parameters?.radius === 0.12)
    const at = bun ? bun.position.clone() : new THREE.Vector3(0, 0.25, -0.23)
    const BUN = [[0.0, 0.12], [0.07, 0.1], [0.115, 0.04], [0.12, -0.02], [0.09, -0.08], [0.0, -0.11]]
    K.shell('head', BUN, { dx: 0.04, dy: 0.05, lift: 0.01 }, () => ({ col: C.coat }), { at, w: 0.05, h: 0.065, inset: 0.02, seg: 10 })
  }
  // ---- the quill (props batch: the toon does not measure it either)
  {
    const cards = []
    for (let i = 0; i < 12; i++) {
      const y = 0.08 + i * 0.055
      cards.push({ p: [0, y, 0.004], up: [0, 1, 0], col: C.shaft, fam: FAM.PAGE, g: F('|'), w: 0.04, h: 0.07, roll: -Math.PI / 2, mode: 1 })
      if (i >= 1 && i <= 10) {
        // the vane narrows to the tip, wider on one side
        const vw = Math.sin(((i - 0.5) / 10.5) * Math.PI) * 0.1
        for (const s of [1, -1]) cards.push({ p: [s * (0.022 + vw * 0.5), y + 0.012, 0.0], up: [0, 1, 0], col: C.quill, fam: FAM.PAGE, g: F(s > 0 ? '/' : '\\'), w: 0.04 + vw * 0.9, h: 0.08, roll: -Math.PI / 2, mode: 1 })
      }
    }
    cards.push({ p: [0, 0.75, 0], up: [0, 1, 0], col: C.quill, fam: FAM.PAGE, g: F('^'), w: 0.05, h: 0.07, roll: -Math.PI / 2, mode: 1 })
    // the notches: three navy '-' cut into the vane
    for (const [y, s] of [[0.35, 1], [0.49, -1], [0.27, -1]]) cards.push({ p: [0.045 * s, y, 0.008], up: [0, 1, 0], col: C.navy, fam: FAM.PAGE, g: F('-'), w: 0.05, h: 0.05, roll: 0.5 * s - Math.PI / 2, mode: 1 })
    K.prop(null, 'quill', cards)
  }

  // ---- the pages: live cards on the toon's seven page groups (rig space)
  const pages = fig.rig.children.filter((c) => c.isGroup && c.userData.stamp)
  const PER = 4 + PAGE.reduce((a, l) => a + l.replace(/ /g, '').length, 0) + 3
  const L0 = K.reserveLive(pages.length * PER)
  const col = { paper: new THREE.Color(C.paper), white: new THREE.Color('#fffaf0'), ink: new THREE.Color(C.ink), pink: new THREE.Color(C.pink), quill: new THREE.Color(C.quill) }
  // a page lies in its group's XZ plane, text up +Y, top edge toward -Z
  const local = []
  for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) local.push({ p: [(i - 0.5) * 0.105, 0.004, (j - 0.5) * 0.14], g: BLOCK, w: 0.135, h: 0.175, kind: 'paper' })
  PAGE.forEach((line, r) =>
    [...line].forEach((ch, c) => {
      if (ch !== ' ') local.push({ p: [-0.085 + c * 0.0165, 0.007, -0.1 + r * 0.045], g: F(ch), w: 0.02, h: 0.035, kind: 'ink' })
    }),
  )
  const P = new THREE.Vector3()
  const N = new THREE.Vector3()
  const U = new THREE.Vector3()
  const Q = new THREE.Quaternion()
  K.frame((o) => {
    const live = K.live
    const stamp = o.stamp || null
    const err = stamp && String(stamp).trim().startsWith('-')
    let i = L0
    pages.forEach((pg, k) => {
      if (!pg.visible) {
        for (let j = 0; j < PER; j++) live.hide(i++)
        return
      }
      Q.copy(pg.quaternion)
      N.set(0, 1, 0).applyQuaternion(Q)
      U.set(0, 0, -1).applyQuaternion(Q)
      for (const c of local) {
        P.set(c.p[0], c.p[1], c.p[2]).applyQuaternion(Q).add(pg.position)
        live.put(i++, { p: P, n: N, up: U, mode: 2, fam: FAM.PAGE, g: c.g, w: c.w, h: c.h, col: c.kind === 'paper' ? (k % 3 === 1 ? col.white : col.paper) : col.ink })
      }
      // the stamp: '[!]' / '[E]' in pink on an error, else the text in mustard
      const s = stamp ? (err ? (k % 2 ? '[E]' : '[!]') : String(stamp).slice(0, 3)) : ''
      for (let j = 0; j < 3; j++) {
        if (!s[j]) {
          live.hide(i++)
          continue
        }
        const a = (((k * 37) % 7) - 3) * 0.06
        P.set((j - 1) * 0.05 * Math.cos(a), 0.011, 0.05 + (j - 1) * 0.05 * Math.sin(a)).applyQuaternion(Q).add(pg.position)
        live.put(i++, { p: P, n: N, up: U, mode: 2, fam: FAM.PAGE, g: F(s[j]), w: 0.06, h: 0.09, roll: a, col: err ? col.pink : col.quill })
      }
    })
  })
  ticket(K, { node: findChild(fig.parts.hands.r, (c) => c.children.length === 1 && c.children[0].geometry?.type === 'PlaneGeometry'), bone: 'handR', ink: C.cream, border: C.quill, err: C.pink })
  fx(K, { cols: [C.coat, C.cream, C.quill, C.cream, '#2fd0c6'] })
  K.finish()
  void H
  return fig
}
