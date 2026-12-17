// 3D ASCII Sudo, the doorman to root: a navy box doorman's coat typed with
// his sudoers lines ('root ALL=(ALL:ALL) ALL'), a cream shirt front in a V
// with a '><' bow, a double row of cream '0' buttons, gold '=' braid at the
// cuffs, a pink '#' lapel badge (the city's one accent: privilege) and two
// tails behind that swing a little with his legs. A doorman's cap with a gold
// '=' band printed 'root' and a dark peak. White gloves, the brightest shells
// in the cast, because the glove held out is his whole act (set({ glove })
// is the toon's own pose). Root's keys hang at his belt: a ring of glyph keys
// 'o-m'. His face is a polite, impassive window; he speaks once.
//
// Same set() fields as cast/sudo.js: glove.
import * as THREE from 'three'
import { makeSudo as toonSudo } from '../cast/sudo.js'
import { bindToToon, FAM, F, G, TXT, buttons, bandText, fx, ticket } from './kit.js'
import { stdBones, typeHead, limbs, findChild, capCards } from './body3.js'

export const C = {
  coat: '#4c5c93',
  coatDeep: '#33406b',
  cream: '#fff1d2',
  gold: '#e9b54a',
  pink: '#ff4f7b',
  glove: '#ffffff',
  trouser: '#3e4b7a',
  shoe: '#2a3354',
  peak: '#232b45',
  ink: '#141c31',
}
// torso space: the toon's box runs -0.2 .. 0.6, x +-0.28, z +-0.19
const BOX = [[0.0, 0.615], [0.16, 0.612], [0.25, 0.6], [0.285, 0.56], [0.29, 0.45], [0.29, 0.1], [0.29, -0.12], [0.28, -0.19], [0.22, -0.215], [0.1, -0.22]]
const SUDOERS = 'root ALL=(ALL:ALL) ALL   %sudo ALL=(ALL) ALL   Defaults env_reset   '
const HEADCOPY = ['# /etc/sudoers', 'root ALL=(ALL:ALL) ALL', '%sudo ALL=(ALL) ALL', 'Defaults env_reset', 'Defaults secure_path', '#includedir /etc/sudoers.d']
const GLOVE = [[0.09, 0.105], [0.086, 0.06], [0.075, 0.03], [0.08, -0.01], [0.075, -0.045], [0.05, -0.072], [0.0, -0.084]]

export function makeSudo() {
  const fig = toonSudo()
  const { head, hands, legs } = fig.parts
  const cap = head.children.find((c) => c.isGroup && Math.abs(c.position.y - 0.215) < 1e-3)
  const K = bindToToon(fig, {
    kind: 'sudo',
    height: 1.85,
    seed: 19,
    bones: [...stdBones(fig), ['cap', cap]],
    followers: [
      { name: 'tailL', base: 'torso', of: legs.l, k: 0.4, pivot: [0.11, -0.12, -0.17], axes: 'x' },
      { name: 'tailR', base: 'torso', of: legs.r, k: 0.4, pivot: [-0.11, -0.12, -0.17], axes: 'x' },
    ],
  })
  // ---- the coat: sudoers copy, a shirt V with a bow, buttons, the badge
  K.shell('torso', BOX, { az: 0.68, ex: 4.5 }, (pt, d) => {
    if (d) return d
    const { p, n, row, col } = pt
    if (n.z > 0.8 && p.y > 0.36 && Math.abs(p.x) < 0.12 * ((p.y - 0.36) / 0.24)) {
      if (Math.abs(p.y - 0.555) < 0.03 && Math.abs(p.x) < 0.06) return { g: G(p.x < 0 ? '>' : '<'), col: C.ink, fam: FAM.PRINT }
      return { col: C.cream }
    }
    if (n.z > 0.8 && p.y > 0.36 && Math.abs(Math.abs(p.x) - 0.12 * ((p.y - 0.36) / 0.24)) < 0.03) return { g: G(p.x > 0 ? '/' : '\\'), col: C.cream, fam: FAM.PRINT }
    const i = (((col * 1 + row * 7) % SUDOERS.length) + SUDOERS.length) % SUDOERS.length
    return { col: C.coat, g: TXT(SUDOERS[i]) }
  }, {
    seg: 20,
    rules: [buttons([[0.12, 0.32], [-0.12, 0.32], [0.12, 0.18], [-0.12, 0.18], [0.12, 0.04], [-0.12, 0.04]], { glyph: '0', col: C.cream, maxD: 0.05 })],
  })
  // the pink '#' lapel badge, on his left breast
  K.card({ p: [0.17, 0.45, 0.215], n: [0, 0, 1], up: [0, 1, 0], mode: 2, col: C.pink, fam: FAM.BADGE, g: F('#'), w: 0.09, h: 0.13, bone: 'torso' })
  // the tails: two flat panels of type behind, on followers of the legs
  for (const s of [1, -1]) {
    const bone = s > 0 ? 'tailL' : 'tailR'
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 4; i++) {
        const x = 0.11 * s + (i - 1.5) * 0.048 - (j * 0.008 * s)
        const y = -0.14 - j * 0.062
        const z = -0.17 - j * 0.009
        const edge = i === (s > 0 ? 3 : 0) || j === 7
        for (const nz of [-1, 1]) K.card({ p: [x, y, z + nz * 0.016], n: [0, 0.14 * -nz, nz], up: [i + (s > 0 ? 10 : 20), j + nz * 30, 0], col: edge ? C.coatDeep : C.coat, fam: edge ? FAM.PRINT : FAM.SHELL, g: edge ? G(j === 7 ? '_' : '|') : -1, w: 0.06, h: 0.08, bone })
      }
    const g = new THREE.BoxGeometry(0.19, 0.5, 0.025, 1, 4, 1)
    g.rotateX(0.14)
    g.translate(0.11 * s - 0.03 * s, -0.36, -0.175)
    K.core(g, bone)
  }
  limbs(K, {
    C: { sleeve: C.coat, cuff: C.gold, hand: C.glove, trouser: C.trouser, shoe: C.shoe },
    legTop: -0.18,
    legR: 0.085,
    hand: { profile: GLOVE, paint: (pt) => (pt.p.y > 0.03 ? { g: G(pt.p.y > 0.08 ? '=' : '-'), col: C.glove, fam: FAM.PRINT } : { g: G(pt.n.y > 0.6 || pt.n.z > 0.5 ? '@' : '#'), col: C.glove, fam: FAM.PRINT, w: 0.055, h: 0.07 }) },
  })
  // ---- the head: his sudoers; a polite, impassive window
  typeHead(K, { r: 0.34, squash: [0.98, 1.0, 0.96], lines: HEADCOPY, seed: 0, face: { brow: { w: 0.17, h: 0.13 } } })
  // ---- the doorman's cap: navy crown, a gold band printed 'root', a dark peak
  capCards(K, 'cap', {
    crownR: 0.295,
    crownH: 0.19,
    topR: 0.335,
    col: C.coat,
    band: { glyph: '=', col: C.gold },
    bandY: [0.0, 0.06],
    crownPaint: (pt) => (pt.p.y > 0.0 && pt.p.y < 0.06 && pt.n.z > 0.75 ? null : undefined),
    peak: { r: 0.25, y: 0.0, z: 0.14, col: C.peak, edge: C.coatDeep },
  })
  bandText(K, { bone: 'cap', y: 0.032, r: 0.3, az: 0.96, n: 4, size: 0.09, maxW: 0.06, text: () => 'root', col: () => C.cream })
  // ---- root's keys at his belt: a ring, three glyph keys 'o-m' hanging
  {
    const at = [-0.27, -0.08, 0.12]
    const cards = [{ p: at, n: [-0.7, 0, 0.7], up: [0, 1, 0], col: C.gold, fam: FAM.PAGE, g: F('O'), w: 0.06, h: 0.09, mode: 2 }]
    for (let k = 0; k < 3; k++) {
      const a = (k - 1) * 0.35
      ;[...'o-m'].forEach((ch, i) => {
        const d = 0.04 + i * 0.035
        cards.push({ p: [at[0] - Math.sin(a) * d * 0.7, at[1] - 0.03 - Math.cos(a) * d, at[2] + Math.sin(a) * d * 0.7 + 0.004], n: [-0.7, 0, 0.7], up: [0, 1, 0], col: k === 1 ? C.cream : C.gold, fam: FAM.PAGE, g: F(ch), w: 0.04, h: 0.055, roll: Math.PI / 2 + a, mode: 2 })
      })
    }
    K.prop(null, 'torso', cards)
  }
  ticket(K, { node: findChild(hands.r, (c) => c.children.length === 1 && c.children[0].geometry?.type === 'PlaneGeometry'), bone: 'handR', ink: C.cream, border: C.gold, err: C.pink })
  fx(K, { cols: [C.coat, C.cream, C.pink, C.gold, '#2fd0c6'] })
  K.finish()
  return fig
}
