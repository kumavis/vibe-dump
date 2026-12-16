// Typeset puppets, part 3: the generic extras every cast member carries, set
// in type. The cast contract itself (touched, twos, base scale, calibrate,
// point) is the toon's own wrap() (cast/common.js), kept as it is: an ASCII
// figure is built ON a toon figure (skel.js).
//
//   ticket (string | { text, ink, bg })   a ┌─┐ console dialog box in the
//        right hand, inks on the VGA sixteen, text starting '-' in error red.
//        Printed on both faces, the back turned half round, so a ticket held
//        out to the camera (pose offer / raise, card flipped over) still reads.
//   puff 0..1 (fork / reap)   a burst of cells that wear down █ ▓ ▒ ░ as they
//        fly, with * + · o 0 1 sparks among them
//   shimmer 0..1 (exec)       a repaint band climbing the figure, each cell
//        cycling  .:-=+*#%@ over ░▒▓█ and hex digits (brief: exec only)
import * as THREE from 'three'
import { hash, addOnSet } from '../cast/common.js'
import { mask, cellTexture, toVGA, PAL } from './glyph.js'

// ---------------------------------------------------------------- glyph sprites
const SPR = [...'*+·o01░▒▓█#$=~fx.:-%@3a7ce9b28'.split('')]
export const NSPR = SPR.length
export const GI = Object.fromEntries(SPR.map((c, i) => [c, i]))
let _atlas = null
export function atlas() {
  if (_atlas) return _atlas
  const W = SPR.length * 8
  const data = new Uint8Array(W * 16 * 4)
  SPR.forEach((ch, i) => {
    const m = mask(ch, 1)
    const cw = m.w
    for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) if (m.bits[y * cw + x]) data.set([255, 255, 255, 255], ((15 - y) * W + i * 8 + x) * 4)
  })
  _atlas = new THREE.DataTexture(data, W, 16, THREE.RGBAFormat)
  _atlas.magFilter = _atlas.minFilter = THREE.NearestFilter
  _atlas.needsUpdate = true
  return _atlas
}
let _sprMat = null
const sprMat = () =>
  (_sprMat ||= new THREE.ShaderMaterial({
    uniforms: { atlas: { value: atlas() }, n: { value: SPR.length } },
    vertexShader: /* glsl */ `
      attribute vec3 center; attribute vec2 corner; attribute float size; attribute vec3 tint; attribute float gi;
      varying vec2 vUv; varying vec3 vC; uniform float n;
      void main() {
        vUv = vec2((gi + corner.x * 0.5 + 0.5) / n, corner.y * 0.5 + 0.5); vC = tint;
        vec4 mv = modelViewMatrix * vec4(center, 1.0);
        mv.xy += corner * vec2(0.5, 1.0) * size;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D atlas; varying vec2 vUv; varying vec3 vC;
      void main() {
        if (texture2D(atlas, vUv).a < 0.5) discard;
        gl_FragColor = vec4(vC, 1.0);
        #include <colorspace_fragment>
      }`,
  }))
export class GlyphSprites {
  constructor(n) {
    this.n = n
    const g = new THREE.BufferGeometry()
    const center = new Float32Array(n * 12)
    const corner = new Float32Array(n * 8)
    const C = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
    const index = []
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 4; k++) corner.set(C[k], (i * 4 + k) * 2)
      index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3)
    }
    g.setAttribute('position', new THREE.BufferAttribute(center, 3))
    g.setAttribute('center', new THREE.BufferAttribute(center, 3))
    g.setAttribute('corner', new THREE.BufferAttribute(corner, 2))
    g.setAttribute('size', new THREE.BufferAttribute(new Float32Array(n * 4), 1))
    g.setAttribute('tint', new THREE.BufferAttribute(new Float32Array(n * 12), 3))
    g.setAttribute('gi', new THREE.BufferAttribute(new Float32Array(n * 4), 1))
    g.setIndex(index)
    this.mesh = new THREE.Mesh(g, sprMat())
    this.mesh.frustumCulled = false
    Object.assign(this.mesh.userData, { noMeasure: true, dynamic: true, noBake: true, ascii: true })
    this.mesh.visible = false
    this._p = { x: 0, y: 0, z: 0, s: 0, g: 0, c: 'W' }
  }
  // fn(i, p) fills p.{x,y,z,s (cell height, m), g (glyph index), c (palette letter)}
  set(fn) {
    if (!fn) {
      this.mesh.visible = false
      return
    }
    this.mesh.visible = true
    const A = this.mesh.geometry.attributes
    const p = this._p
    for (let i = 0; i < this.n; i++) {
      p.x = p.y = p.z = p.s = p.g = 0
      p.c = 'W'
      fn(i, p)
      const col = PAL[p.c] || PAL.W
      for (let k = 0; k < 4; k++) {
        const j = i * 4 + k
        A.center.array[j * 3] = p.x
        A.center.array[j * 3 + 1] = p.y
        A.center.array[j * 3 + 2] = p.z
        A.size.array[j] = Math.max(0, p.s)
        A.gi.array[j] = p.g
        A.tint.array[j * 3] = col.r
        A.tint.array[j * 3 + 1] = col.g
        A.tint.array[j * 3 + 2] = col.b
      }
    }
    for (const k of ['center', 'size', 'gi', 'tint']) A[k].needsUpdate = true
  }
}

// ---------------------------------------------------------------- ticket
export function ticketSpec(v) {
  const spec = typeof v === 'string' ? { text: v } : v
  const text = String(spec.text)
  const err = text.trim().startsWith('-')
  let fg = spec.ink ? toVGA(spec.ink) : 'b'
  if (err) fg = 'R'
  const bg = spec.bg ? toVGA(spec.bg) : 'W'
  if (fg === bg) fg = bg === 'k' ? 'W' : 'k'
  return { text, fg, bg, err }
}
function addTicket(fig) {
  // ride inside the toon's own ticket group: it shows exactly when the toon's would
  let g = fig.parts.hands.r.children.find((c) => c.isGroup && c.userData.noMeasure && c.children[0]?.geometry?.type === 'PlaneGeometry')
  if (!g) {
    g = new THREE.Group()
    g.position.set(0, -0.1, 0.07)
    g.rotation.set(-1.2, 0, 0)
    fig.parts.hands.r.add(g)
  }
  const mat = fig.mood.tex(null, { side: THREE.DoubleSide, backFlip: true })
  const card = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat)
  Object.assign(card.userData, { ascii: true, noBake: true, noMeasure: true, dynamic: true })
  card.position.z = 0.004
  g.add(card)
  fig.glyphs.push(card)
  let cur = null
  return (o) => {
    const v = o.ticket
    card.visible = !!v
    if (!v) return
    const { text, fg, bg } = ticketSpec(v)
    const key = `${text}|${fg}|${bg}`
    if (key === cur) return
    cur = key
    const tex = cellTexture(text.split('\n'), { fg, bg, pad: 0, border: 'single', borderInk: fg === 'R' ? 'R' : 'b' })
    mat.map = tex
    mat.needsUpdate = true
    const { cols, rows } = tex.userData
    // cells 1:2; at most 0.34 m wide, 0.05 m a row
    const ch = Math.min(0.05, 0.34 / ((cols * 8) / 16))
    card.scale.set((ch * cols * 8) / 16, ch * rows, 1)
  }
}

// ---------------------------------------------------------------- puff and shimmer
const WEAR = [GI['█'], GI['▓'], GI['▒'], GI['░']]
const SPARK = [GI['*'], GI['+'], GI['·'], GI.o, GI['0'], GI['1']]
const PUFF_INK = ['W', 'Y', 'C', 'W', 'w', 'Y']
const RAMP = [...' .:-=+*#%@'].map((c) => (c === ' ' ? -1 : GI[c]))
const HEX = [GI['0'], GI['1'], GI['3'], GI['7'], GI['9'], GI.a, GI.b, GI.c, GI.e, GI.f]
export function wrapExtras(fig, { height }) {
  const ticket = addTicket(fig)
  const spr = new GlyphSprites(56)
  fig.root.add(spr.mesh)
  fig.glyphs.push(spr.mesh)
  addOnSet(fig, (o, t) => {
    ticket(o)
    const puff = o.puff ?? 0
    const shimmer = o.shimmer ?? 0
    const k = height * ((o.scale ?? fig.base) / (fig.base || 1))
    if (puff > 0 && puff < 1) {
      const u = puff
      spr.set((i, p) => {
        const a = hash(i * 1.7 + 0.3) * Math.PI * 2
        const up = hash(i * 2.9 + 1.1) * 1.4 - 0.4
        const r = (0.15 + 0.85 * Math.pow(u, 0.6)) * (0.35 + hash(i * 5.3) * 0.5)
        p.x = Math.cos(a) * r * k * 0.7
        p.z = Math.sin(a) * r * k * 0.7
        p.y = k * 0.45 + up * r * k * 0.6 + u * k * 0.2
        p.s = k * 0.12 * (0.55 + hash(i * 3.7) * 0.7) * Math.min(1, u * 8) * (u > 0.85 ? (1 - u) / 0.15 : 1)
        // most cells are blocks wearing down as they fly; a few are sparks
        if (hash(i * 9.7) > 0.7) {
          p.g = SPARK[Math.floor(hash(i * 4.3) * SPARK.length)]
          p.c = PUFF_INK[Math.floor(hash(i * 6.1) * PUFF_INK.length)]
        } else {
          p.g = WEAR[Math.min(3, Math.floor(u * 3.4 + hash(i * 6.1) * 0.9))]
          p.c = hash(i * 2.2) > 0.5 ? 'W' : 'C'
        }
      })
    } else if (shimmer > 0 && shimmer < 1) {
      const u = shimmer
      const step = Math.floor(t * 12)
      spr.set((i, p) => {
        const col = i % 8
        const row = Math.floor(i / 8)
        const yy = u * 1.15 - 0.08 - row * 0.035
        const a = (col / 8) * Math.PI * 2 + row * 0.4
        p.x = Math.cos(a) * k * 0.24
        p.z = Math.sin(a) * k * 0.24
        p.y = yy * k
        // the band's leading rows run the ramp; behind it, shade blocks and hex
        let g
        if (row < 3) g = RAMP[(Math.floor(hash(i * 1.3) * 10) + step) % RAMP.length]
        else if (row < 5) g = WEAR[(row + step + col) % 4]
        else g = HEX[Math.floor(hash(i * 4.1 + step * 1.3) * HEX.length)]
        p.g = g < 0 ? 0 : g
        p.s = g < 0 ? 0 : k * 0.075 * (yy > 0 && yy < 1.05 ? 1 : 0)
        p.c = row < 2 ? 'W' : row < 4 ? 'C' : 'c'
      })
    } else spr.set(null)
  })
}
