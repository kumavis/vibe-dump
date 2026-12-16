// Text Mode film city, the Heights: a TEXT FIELD — a real text-mode screen
// laid flat over a world rectangle. The field is a cell map (one RGBA texel
// per 8x16 cell: glyph, fg, bg) drawn by a shader that looks each glyph up in
// a shared glyph grid, so the whole 424 x 154 m plateau costs one draw call
// and ~350 KB, not a 5k-pixel atlas. Distance is handled the way a CRT would:
// the glyph grid is mip-mapped only down to one texel per glyph (its ink
// coverage), so far cells settle to their own ANSI shade instead of shimmer.
//
//   const F = new TextField(x0, z0, x1, z1, cw, ch, y)
//   F.cell(c, r, ch, fg, bg) · put · center · fill · frame · tint · get
//   F.rect(ax, az, bx, bz, fn(c, r)) · F.wx(x) · F.wz(z) · F.cx(c) · F.cz(r)
//   F.textAt(x, z, str, fg, bg) · F.mesh() -> THREE.Mesh (call after painting)
//
// Rows run north -> south (row 0 at z0), glyph tops point north: text reads
// from the south, the way every Heights camera looks. Colours are palette
// letters (cells.js PAL) or [r, g, b] (registered as extra inks).
// Determinism: painted once at build; nothing here reads a clock.
import * as THREE from 'three'
import { PAL, glyph } from './kit.js'

const LETTERS = 'kbgcrmywKBGCRMYW'
// glyph grid: 16 x 16 slots of 8x16 px; slot 0 is the space
const GRID = 16
const slots = new Map()
let gridTex = null
let gridData = null
function slotOf(ch) {
  let s = slots.get(ch)
  if (s != null) return s
  s = slots.size
  if (s >= GRID * GRID) return 0
  slots.set(ch, s)
  const m = glyph(ch)
  const W = GRID * 8
  const gx = (s % GRID) * 8
  const gy = Math.floor(s / GRID) * 16
  for (let j = 0; j < 16; j++)
    for (let x = 0; x < 8; x++) {
      const o = ((gy + j) * W + gx + x) * 4
      const v = m[j * 8 + x] ? 255 : 0
      gridData[o] = gridData[o + 1] = gridData[o + 2] = v
      gridData[o + 3] = 255
    }
  if (gridTex) gridTex.needsUpdate = true
  return s
}
function glyphGrid() {
  if (gridTex) return gridTex
  gridData = new Uint8Array(GRID * 8 * GRID * 16 * 4)
  slotOf(' ')
  // a printable set up front, so the order (and the texture) never depends on paint order
  for (const ch of ' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~░▒▓█▀▄▌▐■▪·▲▼►◄≈╱╲─│┌┐└┘├┤┬┴┼═║╔╗╚╝╠╣╦╩╬') slotOf(ch)
  gridTex = new THREE.DataTexture(gridData, GRID * 8, GRID * 16, THREE.RGBAFormat)
  gridTex.magFilter = THREE.NearestFilter
  gridTex.minFilter = THREE.LinearMipmapLinearFilter
  gridTex.generateMipmaps = true
  gridTex.flipY = false
  gridTex.needsUpdate = true
  return gridTex
}

const VERT = /* glsl */ `
#include <common>
#include <fog_pars_vertex>
varying vec3 vW;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  vec4 mvPosition = viewMatrix * w;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`
const FRAG = /* glsl */ `
#include <common>
#include <fog_pars_fragment>
uniform sampler2D uMap; uniform sampler2D uGrid; uniform vec3 uPal[32];
uniform vec4 uRect; uniform vec2 uCells; uniform float uShade;
varying vec3 vW;
void main() {
  vec2 p = vec2((vW.x - uRect.x) / uRect.z, (vW.z - uRect.y) / uRect.w);
  if (p.x < 0.0 || p.y < 0.0 || p.x >= uCells.x || p.y >= uCells.y) discard;
  vec2 ci = floor(p);
  vec2 f = p - ci;
  vec4 m = texelFetch(uMap, ivec2(ci), 0);
  if (m.a < 0.5) discard; // an unpainted cell is a hole (the hill's stepped rings)
  float gi = floor(m.r * 255.0 + 0.5);
  vec3 fg = uPal[int(m.g * 255.0 + 0.5)];
  vec3 bg = uPal[int(m.b * 255.0 + 0.5)];
  // glyph texels per pixel -> lod, held at 3 (one texel = the glyph's coverage)
  vec2 tp = p * vec2(8.0, 16.0);
  vec2 dx = dFdx(tp), dy = dFdy(tp);
  float lod = clamp(0.5 * log2(max(dot(dx, dx), dot(dy, dy))), 0.0, 3.0);
  vec2 slot = vec2(mod(gi, ${GRID}.0), floor(gi / ${GRID}.0)) * vec2(8.0, 16.0);
  float e = 0.5 * exp2(floor(lod + 0.5));
  vec2 t = clamp(slot + f * vec2(8.0, 16.0), slot + e, slot + vec2(8.0, 16.0) - e);
  float g = textureLod(uGrid, t / vec2(${GRID * 8}.0, ${GRID * 16}.0), lod).r;
  gl_FragColor = vec4(mix(bg, fg, g) * uShade, 1.0);
  #include <colorspace_fragment>
  #include <fog_fragment>
}`

export class TextField {
  constructor(x0, z0, x1, z1, cw, ch, y = 0) {
    Object.assign(this, { x0, z0, x1, z1, y })
    this.cols = Math.round((x1 - x0) / cw)
    this.rows = Math.round((z1 - z0) / ch)
    this.cw = (x1 - x0) / this.cols
    this.chh = (z1 - z0) / this.rows
    this.data = new Uint8Array(this.cols * this.rows * 4)
    this.chars = new Array(this.cols * this.rows).fill(' ')
    this.inks = LETTERS.split('').map((k) => PAL[k])
    glyphGrid()
  }
  ink(c) {
    if (c == null) return 0
    if (typeof c === 'string') return Math.max(0, LETTERS.indexOf(c))
    const k = c.join(',')
    let i = this.inks.findIndex((v) => v.join(',') === k)
    if (i < 0 && this.inks.length < 32) {
      this.inks.push(c)
      i = this.inks.length - 1
    }
    return Math.max(0, i)
  }
  cell(c, r, ch, fg, bg) {
    c = Math.floor(c)
    r = Math.floor(r)
    if (c < 0 || r < 0 || c >= this.cols || r >= this.rows) return
    const i = r * this.cols + c
    const o = i * 4
    this.chars[i] = ch
    this.data[o] = slotOf(ch)
    if (fg !== undefined) this.data[o + 1] = this.ink(fg)
    if (bg !== undefined) this.data[o + 2] = this.ink(bg)
    this.data[o + 3] = 255
  }
  get(c, r) {
    const i = r * this.cols + c
    return { ch: this.chars[i], fg: LETTERS[this.data[i * 4 + 1]] ?? this.inks[this.data[i * 4 + 1]], bg: LETTERS[this.data[i * 4 + 2]] ?? this.inks[this.data[i * 4 + 2]] }
  }
  tint(c, r, fg, bg) {
    if (c < 0 || r < 0 || c >= this.cols || r >= this.rows) return
    const i = (r * this.cols + c) * 4
    if (fg != null) this.data[i + 1] = this.ink(fg)
    if (bg != null) this.data[i + 2] = this.ink(bg)
  }
  put(c, r, str, fg, bg) {
    let i = 0
    for (const ch of str) this.cell(c + i++, r, ch, fg, bg)
    return this
  }
  center(r, str, fg, bg, c0 = 0, w = this.cols) {
    return this.put(c0 + Math.floor((w - [...str].length) / 2), r, str, fg, bg)
  }
  fill(ch, fg, bg, c0 = 0, r0 = 0, w = this.cols, h = this.rows) {
    for (let r = r0; r < r0 + h; r++) for (let c = c0; c < c0 + w; c++) this.cell(c, r, typeof ch === 'function' ? ch(c, r) : ch, fg, bg)
    return this
  }
  frame(c0, r0, w, h, style, fg, bg, title = null, tfg = fg, tbg = bg) {
    const D = style === 'double'
    const [tl, tr, bl, br, hz, vt] = D ? ['╔', '╗', '╚', '╝', '═', '║'] : ['┌', '┐', '└', '┘', '─', '│']
    const c1 = c0 + w - 1
    const r1 = r0 + h - 1
    for (let c = c0 + 1; c < c1; c++) {
      this.cell(c, r0, hz, fg, bg)
      this.cell(c, r1, hz, fg, bg)
    }
    for (let r = r0 + 1; r < r1; r++) {
      this.cell(c0, r, vt, fg, bg)
      this.cell(c1, r, vt, fg, bg)
    }
    this.cell(c0, r0, tl, fg, bg)
    this.cell(c1, r0, tr, fg, bg)
    this.cell(c0, r1, bl, fg, bg)
    this.cell(c1, r1, br, fg, bg)
    if (title) this.center(r0, ` ${title} `, tfg, tbg, c0, w)
    return this
  }
  wx(x) {
    return Math.floor((x - this.x0) / this.cw)
  }
  wz(z) {
    return Math.floor((z - this.z0) / this.chh)
  }
  cx(c) {
    return this.x0 + (c + 0.5) * this.cw
  }
  cz(r) {
    return this.z0 + (r + 0.5) * this.chh
  }
  rect(ax, az, bx, bz, fn) {
    const r0 = Math.max(0, this.wz(Math.min(az, bz)))
    const r1 = Math.min(this.rows - 1, this.wz(Math.max(az, bz) - 1e-3))
    const c0 = Math.max(0, this.wx(Math.min(ax, bx)))
    const c1 = Math.min(this.cols - 1, this.wx(Math.max(ax, bx) - 1e-3))
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) fn(c, r)
  }
  textAt(x, z, str, fg, bg) {
    return this.put(this.wx(x), this.wz(z), str, fg, bg)
  }
  // a framed box over a world rectangle
  frameAt(ax, az, bx, bz, style, fg, bg, title, tfg, tbg) {
    const c0 = this.wx(ax)
    const r0 = this.wz(az)
    return this.frame(c0, r0, this.wx(bx) - c0 + 1, this.wz(bz) - r0 + 1, style, fg, bg, title, tfg, tbg)
  }
  mesh({ shade = 1 } = {}) {
    const tex = new THREE.DataTexture(this.data, this.cols, this.rows, THREE.RGBAFormat)
    tex.magFilter = THREE.NearestFilter
    tex.minFilter = THREE.NearestFilter
    tex.generateMipmaps = false
    tex.needsUpdate = true
    const pal = []
    for (let i = 0; i < 32; i++) {
      const v = this.inks[i] || [0, 0, 0]
      pal.push(new THREE.Color().setRGB(v[0] / 255, v[1] / 255, v[2] / 255, THREE.SRGBColorSpace))
    }
    const mat = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {}]),
      vertexShader: VERT,
      fragmentShader: FRAG,
      fog: true,
    })
    Object.assign(mat.uniforms, {
      uMap: { value: tex },
      uGrid: { value: glyphGrid() },
      uPal: { value: pal },
      uRect: { value: new THREE.Vector4(this.x0, this.z0, this.cw, this.chh) },
      uCells: { value: new THREE.Vector2(this.cols, this.rows) },
      uShade: { value: shade },
    })
    mat.toneMapped = false
    const g = new THREE.PlaneGeometry(this.x1 - this.x0, this.z1 - this.z0)
    g.rotateX(-Math.PI / 2)
    g.translate((this.x0 + this.x1) / 2, this.y, (this.z0 + this.z1) / 2)
    const m = new THREE.Mesh(g, mat)
    m.matrixAutoUpdate = false
    this.tex = tex
    this.material = mat
    return m
  }
}
