// 3D ASCII Pip, the /proc newsstand (kernel staff), 1.4 m: a squat teal box of
// '#' and '[ ]' cells (pigeonholes), a cream shirt front in a '\ /' V with a
// slate tie, a pocket with a mustard pencil, teal sleeves with cream '='
// garters and cuffs; a cream head printed with /proc status lines, his face in
// a teal '+ - |' staff window; a flat newsboy cap of dark ramp type, '/proc'
// on its band, a short peak edged in cream.
// Props: the bundle of papers under his arm ('=' edges, a '/proc' top sheet);
// the paper he holds out (set({ paper, paperText })) prints as it rises out of
// his hand, dots first, and dissolves back into '.' dots as it goes; halftone
// steam rises off it as '. : .' (set({ steam })). The kiosk and pigeonholes
// stay world scenery. The KERNEL teal mood is applied by buildAscii3dCast.
// Built on cast/pip.js through the kit: set(o), point 'paper', calibrate()
// and every pose (counter, offer, wave...) are the toon's.
import * as THREE from 'three'
import { makePip as toonPip } from '../cast/pip.js'
import { hash } from '../rig.js'
import { bindToToon, FAM, F, G, TXT, arcPts, rAt, revolve, surfaceOf, lapels, stripe, makeFace, fx, ticket, page, paper, bandText } from './kit.js'

export const C = {
  teal: '#2fd0c6',
  tealDeep: '#1f9e98',
  cream: '#fff1d2',
  face: '#fff8e8',
  cap: '#7d89b8',
  slate: '#5d6c9e',
  mustard: '#e9b54a',
  pink: '#ff4f7b',
  navy: '#141c31',
}
const STATUS = ['Name: gabbyd', 'State: S (sleeping)', 'Pid: 1312', 'PPid: 1', 'FDSize: 64', 'VmRSS: 2048 kB', 'Threads: 1']
const BODYTXT = ['[#] [ ] [#] [ ] ', '# [ ] # [ ] # ', '[ ] [#] [ ] [#] ']
const LINES = ['Name: gabbyd', 'State: S', 'Pid: 1312', 'fd 3 -> .log', '  (deleted)', 'VmRSS 2048k']

// ---- body plan, in the toon Pip's joint spaces (rig units): torso (hips;
// the body a rounded box 0.66 x 0.6 x 0.48 at y 0.2), head (a 0.36 sphere
// squashed 1.04 / 0.92 / 0.96), the cap joint (crown dome 0.395 x 0.137, peak
// forward), arms scaled 0.92, legs 0.72, the held paper joint (sheet at y 0.12)
const BODY = [[0.0, 0.5], [0.22, 0.5], [0.3, 0.485], [0.33, 0.44], [0.332, 0.2], [0.33, -0.04], [0.3, -0.09], [0.2, -0.1], [0.0, -0.1]]
const BODY_AZ = 0.727
const HEAD = arcPts(0, 0, 0.374, 0.331, Math.PI / 2, -Math.PI / 2, 16)
const HEAD_Z = 0.84
const HEAD_EX = 2.5
const WIN = [0, -0.045, 0.2, 0.165]
const FRONT = rAt(HEAD, WIN[1]) * HEAD_Z
const CROWN = [...arcPts(0, 0, 0.395, 0.137, Math.PI / 2, 0.08, 8), [0.4, 0.0]]
const UP = [[0.0, 0.05], [0.065, 0.045], [0.08, 0.0], [0.078, -0.14], [0.074, -0.27]]
const FORE = [[0.074, 0.02], [0.07, -0.12], [0.068, -0.2]]
const HAND = arcPts(0, 0, 0.076, 0.078, Math.PI / 2, -Math.PI / 2, 8)
const LEG = [[0.08, -0.1], [0.078, -0.3], [0.076, -0.42]]
const SHOE = arcPts(0, 0, 0.095, 0.06, Math.PI / 2, -Math.PI / 2, 8)

function find(fig) {
  const { torso, head, hands } = fig.parts
  const gs = (n) => n.children.filter((c) => c.isGroup)
  return {
    cap: gs(head).find((g) => Math.abs(g.position.y - 0.235) < 1e-6),
    bundle: gs(torso).find((g) => Math.abs(g.rotation.z - 1.35) < 1e-6),
    held: gs(hands.r).find((g) => Math.abs(g.rotation.x + 1.6) < 1e-6),
    ticket: gs(hands.r).find((c) => c.children.length === 1 && c.children[0].geometry?.type === 'PlaneGeometry'),
  }
}

export function makePip() {
  const fig = toonPip()
  fig.calibrate()
  const u = 1 / fig.base
  const { torso, head, arms, hands, legs } = fig.parts
  const N = find(fig)
  const K = bindToToon(fig, {
    kind: 'pip',
    height: 1.4,
    seed: 5,
    bones: [['rig', fig.rig], ['torso', torso], ['head', head], ['cap', N.cap], ['upL', arms.l.tw], ['foreL', arms.l.e], ['handL', hands.l], ['upR', arms.r.tw], ['foreR', arms.r.e], ['handR', hands.r], ['legL', legs.l], ['legR', legs.r], ['paper', N.held]],
  })
  const dx = 0.04 * u
  const dy = dx * 1.5
  const cw = dx * 1.3
  const chh = dy * 1.15

  // ---- the box: pigeonhole cells; a shirt V, a tie, a pocket
  const V = { y0: 0.3, y1: 0.5, x0: 0.0, x1: 0.13 }
  K.shell('torso', BODY, { az: BODY_AZ, ex: 6, dx, dy }, ({ row, col }, d) => {
    if (d) return d
    const s = BODYTXT[row % BODYTXT.length]
    return { col: C.teal, g: TXT(s[(((col + row) % s.length) + s.length) % s.length]) }
  }, {
    rules: [
      lapels({ ...V, col: C.cream, tol: 0.026 }),
      (q) => (q.n.z > 0.8 && Math.abs(q.p.x) < 0.02 && q.p.y > 0.36 && q.p.y < 0.5 ? { g: G(q.p.y > 0.45 ? 'Y' : '|'), col: C.slate, fam: FAM.PRINT } : null),
      (q) => (q.n.z > 0.8 && q.p.y > V.y0 && q.p.y < V.y1 && Math.abs(q.p.x) < V.x0 + ((q.p.y - V.y0) / (V.y1 - V.y0)) * (V.x1 - V.x0) ? { col: C.cream, g: -1 } : null),
      (q) => (q.n.z > 0.6 && Math.abs(q.p.y - 0.29) < 0.025 && Math.abs(q.p.x + 0.18) < 0.07 ? { g: G('_'), col: C.tealDeep, fam: FAM.PRINT } : null),
      (q) => (q.n.z > 0.6 && Math.abs(q.p.y - 0.33) < 0.025 && Math.abs(q.p.x + 0.15) < 0.02 ? { g: G('|'), col: C.mustard, fam: FAM.PRINT } : null),
    ],
    seg: 20,
  })

  // ---- sleeves with garters, cuffs, hands, legs, shoes
  for (const [up, fore, hand, leg] of [['upL', 'foreL', 'handL', 'legL'], ['upR', 'foreR', 'handR', 'legR']]) {
    const a = dx / 0.92
    K.shell(up, UP, { dx: a, dy: a * 1.4 }, (q, d) => d || { col: C.teal, fam: FAM.SLEEVE }, { w: cw, h: chh, inset: 0.025, seg: 10, rules: [stripe({ y: -0.12, glyph: '=', col: C.cream })] })
    K.shell(fore, FORE, { dx: a, dy: a * 1.4 }, (q) => (q.p.y < -0.16 ? { g: G('='), col: C.cream, fam: FAM.PRINT } : { col: C.teal, fam: FAM.SLEEVE }), { w: cw, h: chh, inset: 0.025, seg: 10 })
    K.shell(hand, HAND, { az: 0.9, dx: a * 0.8, dy: a * 1.1, lift: 0.008 }, () => ({ col: C.cream }), { w: cw * 0.85, h: chh * 0.85, inset: 0.012, seg: 10 })
    const l = dx / 0.72
    K.shell(leg, LEG, { dx: l, dy: l * 1.3 }, () => ({ col: C.tealDeep }), { w: cw, h: chh, inset: 0.025, seg: 10 })
    const at = new THREE.Vector3(0, -0.455, 0.045)
    for (const q of revolve(SHOE, { az: 1.45, dx: l * 0.8, dy: l, lift: 0.008 })) K.card({ p: q.p.add(at), n: q.n, up: [q.col, q.row, 0], col: C.cap, w: cw, h: chh, bone: leg })
    const sc = new THREE.SphereGeometry(1, 10, 6)
    sc.scale(0.085, 0.052, 0.13)
    sc.translate(at.x, at.y, at.z)
    K.core(sc, leg)
  }

  // ---- the head: cream, /proc/1312/status; the staff window
  {
    const lines = []
    K.shell('head', HEAD, { az: HEAD_Z, ex: HEAD_EX, lift: 0.012, dx, dy }, ({ p, row, col }) => {
      if (p.y > 0.27) return null // under the cap
      if (!lines[row]) lines[row] = STATUS[row % STATUS.length] + '  '
      const s = lines[row]
      return { col: C.cream, fam: FAM.HEAD, g: TXT(s[(((col + 6 + row * 5) % s.length) + s.length) % s.length]) }
    }, { inset: 0.025, seg: 18 })
    makeFace(K, {
      bone: 'head',
      z: FRONT + 0.012,
      window: WIN,
      surf: surfaceOf(HEAD, { az: HEAD_Z, ex: HEAD_EX }),
      frame: 'staff',
      eye: { sep: 0.1, y: 0.0, w: 0.14, h: 0.2 },
      brow: { sep: 0.108, y: 0.125, w: 0.17, h: 0.13 },
      mouth: { y: -0.14, w: 0.085 },
      cheek: { x: 0.17, y: -0.085 },
      mark: [-0.44, 0.12, 0.05],
      think: [0.42, 0.4, 0.05],
      sweat: [-0.3, 0.1, 0.17],
      col: { face: C.face, frame: C.teal, mark: C.mustard, ink: C.navy },
      nose: true,
    })
  }

  // ---- the flat cap: dome of dark type, a teal-deep band with '/proc', a peak
  if (N.cap) {
    K.shell('cap', CROWN, { az: 1.04, ex: 2.2, dx: dx * 0.95, dy: dy * 0.7 }, (q) => {
      const band = q.p.y < 0.075
      if (band && q.n.z > 0.85 && Math.abs(q.p.x) < 0.17) return null // room for '/proc'
      return band ? { g: G('='), col: C.tealDeep, fam: FAM.PRINT } : { col: C.cap, fam: FAM.CROWN }
    }, { at: new THREE.Vector3(0, 0, 0.03), h: chh * 0.85 })
    K.card({ p: [0, 0.165, 0.03], n: [0, 1, 0], up: [0, 0, 1], col: C.cap, fam: FAM.BADGE, g: F('@'), w: 0.06, h: 0.085, bone: 'cap' })
    bandText(K, { bone: 'cap', y: 0.045, r: 0.375, az: 1.04, n: 5, size: 0.085, maxW: 0.06, span: 0.3, text: () => '/proc', col: () => C.cream })
    // the peak: a half-ellipse forward, tipped down, its edge a cream rim
    const peak = (x, z) => {
      const p = new THREE.Vector3(x * 1.15, 0.018, z * 0.8).applyAxisAngle(new THREE.Vector3(1, 0, 0), 0.22)
      return p.add(new THREE.Vector3(0, 0.005, 0.25))
    }
    const nrm = new THREE.Vector3(0, 1, 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), 0.22)
    let row = 0
    for (let r = 0.06; r < 0.25; r += dx * 0.9, row++) {
      const n = Math.max(3, Math.round((Math.PI * r) / dx))
      const edge = r + dx * 0.9 >= 0.25
      for (let i = 0; i <= n; i++) {
        const a = -Math.PI / 2 + (i / n) * Math.PI
        K.card({ p: peak(Math.sin(a) * r, Math.cos(a) * r), n: nrm, up: [i, 80 + row, 0], col: edge ? C.cream : C.cap, fam: edge ? FAM.FRAME : FAM.CROWN, g: edge ? G('_') : -1, w: cw, h: chh * 0.85, bone: 'cap' })
      }
    }
    const pc = new THREE.CylinderGeometry(0.25, 0.25, 0.02, 14, 1, false, -Math.PI / 2, Math.PI)
    pc.scale(1.15, 1, 0.8)
    pc.rotateX(0.22)
    pc.translate(0, 0.005, 0.25)
    K.core(pc, 'cap')
  }

  // ---- props
  // the bundle under his arm: four sheets, '=' edges, a '/proc' top sheet
  if (N.bundle) {
    const cards = []
    for (let i = 0; i < 4; i++) {
      const y = i * 0.036
      const col = i % 2 ? C.cream : C.face
      for (let x = -0.13; x <= 0.131; x += 0.037) for (const s of [1, -1]) cards.push({ p: [x, y, s * 0.113], n: [0, 0, s], up: [0, 1, 0], col, fam: FAM.PAGE, g: F('='), w: 0.05, h: 0.06, mode: 2 })
      for (const s of [1, -1]) cards.push({ p: [s * 0.153, y, 0], n: [s, 0, 0], up: [0, 1, 0], col, fam: FAM.PAGE, g: F('|'), w: 0.04, h: 0.05, mode: 2 })
    }
    // the top sheet's headline, lying on it (rows run toward -z)
    ;['/proc', '-----', 'pid fd'].forEach((l, r) =>
      [...l].forEach((ch, c) => cards.push({ p: [(c - (l.length - 1) / 2) * 0.04, 3 * 0.036 + 0.02, 0.06 - r * 0.055], n: [0, 1, 0], up: [0, 0, 1], col: r ? C.slate : C.cream, fam: FAM.PAGE, g: F(ch), w: 0.05, h: 0.055, mode: 2 })),
    )
    K.prop(N.bundle, 'torso', cards)
  }
  // the paper he holds out: prints as it rises, dissolves to dots as it goes
  if (N.held) {
    const sheet = [...paper(0.24, 0.32, { at: [0, 0.12, 0.002], col: C.face, cell: 0.06 }), ...paper(0.24, 0.32, { at: [0, 0.12, -0.002], n: [0, 0, -1], col: C.face, cell: 0.06 })]
    const slot = K.prop(N.held, 'paper', sheet)
    const cap = 220
    const at = K.reserveProps(cap)
    let key = null
    K.frame((o) => {
      const v = o.paper ?? 0
      if (!(v > 0)) return
      const rise = Math.min(1, v / 0.4)
      const text = String(o.paperText || '/proc')
      const step = Math.floor(rise * 10)
      const k = text + '|' + step
      if (k === key) return
      key = k
      const head = text.slice(0, 16)
      const hw = Math.min(0.022, 0.21 / Math.max(1, head.length))
      const rows = [{ s: head, cw: hw, ch: hw * 1.7, col: C.navy, y: 0.255 }, { s: '-'.repeat(13), cw: 0.016, ch: 0.026, col: C.slate, y: 0.22 }, ...LINES.map((s, r) => ({ s, cw: 0.0155, ch: 0.026, col: r === 3 || r === 4 ? C.pink : C.slate, y: 0.19 - r * 0.03 }))]
      let i = 0
      const P = K.props
      const i0 = K.propStart + at
      rows.forEach((R, r) => {
        const printed = r / rows.length < rise - 0.05
        ;[...R.s].forEach((ch, c) => {
          if (ch === ' ' || i >= cap - 1) return
          const x = (c - (R.s.length - 1) / 2) * R.cw
          const g = printed ? F(ch) : hash(r * 13.1 + c * 1.7) > 0.5 ? F('.') : F(':')
          // both faces of the sheet (the back one mirrored)
          for (const sd of [1, -1]) if (i < cap) P.put(i0 + i++, { p: [x * sd, R.y, 0.006 * sd], n: [0, 0, sd], up: [0, 1, 0], col: R.col, fam: FAM.FACE, g, w: R.cw * 1.25, h: R.ch * 1.05, mode: 2, bone: K.B.paper, slot })
        })
      })
      for (; i < cap; i++) P.hide(i0 + i)
      P.dirty()
    })
    // halftone steam: '. : .' climbing off the top of the sheet
    const NS = 20
    const S0 = K.reserveLive(NS)
    const top = new THREE.Vector3()
    const cols = [C.cream, C.teal, C.cream, C.pink].map((c) => new THREE.Color(c))
    K.frame((o, t, { M }) => {
      const st = o.steam ?? 0
      if (!(st > 0 && (o.paper ?? 0) > 0)) {
        for (let i = 0; i < NS; i++) K.live.hide(S0 + i)
        return
      }
      top.set(0, 0.29, 0).applyMatrix4(M[K.B.paper])
      const k = 1 / (fig.base * (o.scale ?? 1))
      for (let i = 0; i < NS; i++) {
        const ph = (t * 0.6 + hash(i * 3.3)) % 1
        const p = [top.x + Math.sin(i * 2.1 + t * 2 + ph * 4) * 0.06 * (1 + ph * 2) * k, top.y + ph * 0.55 * k, top.z + Math.cos(i * 1.7) * 0.04 * k]
        const s = 0.13 * (0.6 + hash(i * 7.7) * 0.6) * (1 - ph * 0.6) * st * k
        K.live.put(S0 + i, { p, col: cols[i % 4], fam: FAM.FX, g: F(ph < 0.35 ? ':' : '.'), w: s * 0.7, h: s })
      }
    })
  }
  ticket(K, { node: N.ticket, bone: 'handR', ink: C.face, border: C.teal, err: C.pink })
  fx(K, { cols: [C.teal, C.cream, C.mustard, C.teal, C.pink] })
  K.finish()
  return fig
}
