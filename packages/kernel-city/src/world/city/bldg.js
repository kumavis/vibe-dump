// Shared building parts, placed in a local frame (front = local +z). Paper-era
// API, clockwork materials (CLOCKWORK.md §3): stucco or brick walls, slate
// roofs, stone dressings, gaslit sash windows, iron gas lamps. F.m(name) picks
// a material by kind for this frame's side of the boundary ('brick' on the
// Heights, 'brickK' in the kernel).
import * as THREE from 'three'
import { P, C, col, shade, mix, boxGeo, prismGeo, roofGeo, glyphGeo, placed, Atlas, drawBoard, FONT, matKey } from './kit.js'
import { hash } from '../rig.js'

// A local frame at (x, y, z) turned ry about +Y. Local +z is the front.
export function frame(B, x, y, z, ry = 0, kernel = false) {
  const c = Math.cos(ry)
  const s = Math.sin(ry)
  const W = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c]
  const F = {
    B,
    x,
    y,
    z,
    ry,
    kernel,
    mat: kernel ? 'kernel' : 'heights',
    winMat: kernel ? 'winK' : 'win',
    textMat: kernel ? 'textK' : 'textH',
    // material by kind on this side of the boundary: F.m('brick') -> 'brick' | 'brickK'
    m: (name) => matKey(name, kernel),
    world(lx, ly, lz) {
      const [wx, wz] = W(lx, lz)
      return new THREE.Vector3(wx, y + ly, wz)
    },
    box(lx, ly, lz, w, h, d, color, o = {}) {
      const [wx, wz] = W(lx, lz)
      return B.box(o.mat || F.mat, wx, y + ly, wz, w, h, d, color, { ...o, ry: ry + (o.ry || 0) })
    },
    geo(g, color, lx = 0, ly = 0, lz = 0, lry = 0, o = {}) {
      const [wx, wz] = W(lx, lz)
      placed(g, wx, y + ly, wz, ry + lry, o.rx || 0, o.rz || 0)
      return B.geo(o.mat || F.mat, g, color, o)
    },
    // a window: printed glass with a card frame and sill. glow: night-light class
    // a window: a gaslit sash (TEX.window) in a stone surround with a sill. glow: night-light class
    win(lx, ly, lz, w, h, glow = 0.5, o = {}) {
      const fr = o.frame ?? C.stoneTrim
      const frMat = o.frame ? F.mat : F.m('stone')
      F.box(lx, ly - 0.08, lz - 0.02, w + 0.24, h + 0.16, 0.1, fr, { fold: null, ol: false, mat: frMat })
      F.box(lx, ly, lz + 0.03, w, h, 0.06, o.glass ?? P.navyLight, { mat: F.winMat, fold: null, ol: false, glow })
      if (o.cross === true && w > 0.9) {
        F.box(lx, ly, lz + 0.065, 0.07, h, 0.03, fr, { fold: null, ol: false })
        F.box(lx, ly + h * 0.55, lz + 0.065, w, 0.07, 0.03, fr, { fold: null, ol: false })
      }
      if (o.sill !== false) F.box(lx, ly - 0.16, lz + 0.08, w + 0.4, 0.1, 0.22, o.sillCol ?? fr, { fold: null, mat: o.sillCol ? F.mat : frMat })
      if (o.shutters) {
        F.box(lx - w / 2 - 0.3, ly, lz + 0.05, 0.42, h, 0.06, o.shutters, { fold: null, ol: true })
        F.box(lx + w / 2 + 0.3, ly, lz + 0.05, 0.42, h, 0.06, o.shutters, { fold: null, ol: true })
      }
    },
    door(lx, lz, w = 1.2, h = 2.3, color = P.navy, o = {}) {
      F.box(lx, 0, lz - 0.04, w + 0.3, h + 0.18, 0.12, o.frame ?? C.stoneTrim, { fold: null, ol: false, mat: o.frame ? F.mat : F.m('stone') })
      F.box(lx, 0, lz + 0.02, w, h, 0.1, color, { fold: null })
      F.box(lx + w * 0.32, h * 0.47, lz + 0.09, 0.1, 0.1, 0.06, P.mustard, { fold: null, ol: false })
      if (o.step !== false) F.box(lx, 0, lz + 0.35, w + 0.5, 0.16, 0.6, C.stoneDark, { fold: null, mat: F.m('stone') })
    },
    // a printed label from the atlas: r = atlas rect, centred at (lx, ly, lz)
    label(r, lx, ly, lz, w, h, lry = 0, o = {}) {
      const g = new THREE.PlaneGeometry(w, h)
      const uv = g.attributes.uv
      for (let i = 0; i < uv.count; i++) uv.setXY(i, r.uv[0] + uv.getX(i) * r.uv[2], r.uv[1] + uv.getY(i) * r.uv[3])
      return F.geo(g, '#ffffff', lx, ly, lz, lry, { mat: o.mat || F.textMat, ol: false, rx: o.rx })
    },
    // a painted board: atlas label on a card backing with an ink edge
    board(lines, lx, ly, lz, w, h, o = {}) {
      const px = Math.min(o.px ?? 110, 520 / w, 240 / h)
      const r = B.atlas.label(Math.round(w * px), Math.round(h * px), (g, cw, ch) => drawBoard(g, cw, ch, lines, o.draw || {}))
      if (o.back !== false) F.box(lx, ly - h / 2 - 0.06, lz - 0.08, w + 0.12, h + 0.12, 0.1, o.backCol ?? P.navy, { fold: null, ol: false, ry: o.lry || 0 })
      F.label(r, lx, ly, lz - 0.02, w, h, o.lry || 0)
      if (o.both) F.label(r, lx, ly, lz - 0.14, w, h, Math.PI + (o.lry || 0))
      return r
    },
    glyph(text, size, depth, color, lx, ly, lz, lry = 0, o = {}) {
      return F.geo(glyphGeo(text, size, depth), color, lx, ly, lz, lry, o)
    },
  }
  return F
}

// gable roof (ridge along local x when along='x', else along z) sitting on wall height h
// slate roof (ridge along local x when along='x', else along z) sitting on wall
// height h; the gable ends are the wall's material. A navy roof is plain slate;
// any other colour tints the slate (green-tinted slate reads as weathered copper).
export function gableRoof(F, w, d, h, rh, color, along = 'z', over = 0.35, wall = null) {
  const tint = col(color).equals(col(P.navy)) ? '#ffffff' : color
  const gable = wall ?? (F.kernel ? P.teal : P.paper)
  const gm = wall?.mat ?? (F.kernel ? F.m('brick') : F.mat)
  const gc = wall?.mat ? wall.color : F.kernel ? '#ffffff' : gable
  if (along === 'z') {
    F.geo(roofGeo(w, rh, d, 0.2, over), tint, 0, h, 0, 0, { mat: F.m('slate') })
    F.geo(prismGeo(w, rh, d - 0.02), gc, 0, h, 0, 0, { ol: false, mat: gm })
  } else {
    F.geo(roofGeo(d, rh, w, 0.2, over), tint, 0, h, 0, Math.PI / 2, { mat: F.m('slate') })
    F.geo(prismGeo(d, rh, w - 0.02), gc, 0, h, 0, Math.PI / 2, { ol: false, mat: gm })
  }
}

// A townhouse / generic house: body, roof, windows by floor, door.
// spec: { w, d, h, wall, roof, roofType: 'gable-x'|'gable-z'|'flat', rh, floors, door, doorX, seed, glowP, shutters, chimney }
export function house(F, s) {
  const { w, d, h } = s
  const wall = s.wall ?? P.paper
  // cream walls are painted stucco; any other wall colour is brick (London
  // stock on the Heights, red engine-house brick in the kernel)
  const stucco = col(wall).equals(col(P.paper)) || col(wall).equals(col('#FBF6EC'))
  const wallMat = s.wallMat ?? (stucco ? F.mat : F.m('brick'))
  const wallCol = stucco || s.wallMat ? wall : '#ffffff'
  F.box(0, 0, 0, w, h, d, wallCol, { fold: s.fold ?? 'x+', mat: wallMat, foldK: 0.9 })
  const rh = s.rh ?? Math.min(w, d) * 0.4
  const wallSpec = { mat: wallMat, color: wallCol }
  if (s.roofType === 'flat') {
    F.box(0, h, 0, w + 0.3, 0.5, d + 0.3, C.stoneTrim, { fold: null, mat: F.m('stone') })
  } else if (s.roofType === 'gable-x') gableRoof(F, w, d, h, rh, s.roof ?? P.navy, 'x', 0.35, wallSpec)
  else gableRoof(F, w, d, h, rh, s.roof ?? P.navy, 'z', 0.35, wallSpec)
  const floors = s.floors ?? Math.max(1, Math.floor(h / 3.1))
  const fh = h / floors
  const cols = s.cols ?? Math.max(1, Math.round(w / 2.6))
  const seed = s.seed ?? 0
  const ww = s.winW ?? Math.min(1.2, (w / cols) * 0.5)
  const wh = s.winH ?? fh * 0.45
  const doorX = s.doorX ?? 0
  for (let f = 0; f < floors; f++) {
    for (let c = 0; c < cols; c++) {
      const lx = -w / 2 + (w / cols) * (c + 0.5)
      if (f === 0 && s.door !== false && Math.abs(lx - doorX) < (w / cols) * 0.5) continue
      const r = hash(seed * 31.7 + f * 7.1 + c * 1.3)
      const glow = s.glow?.(f, c) ?? (r < (s.glowP ?? 0.55) ? 0.5 + r : 0.2)
      F.win(lx, f * fh + fh * 0.32, d / 2, ww, wh, glow, { shutters: s.shutters, frame: s.trim })
    }
  }
  if (s.door !== false) F.door(doorX, d / 2, s.doorW ?? 1.15, Math.min(2.4, fh * 0.8), s.doorCol ?? P.navy, { frame: s.trim })
  if (s.chimney) {
    F.box(w * 0.28, h + rh * 0.35, -d * 0.12, 0.8, rh * 0.9 + 1.2, 0.8, '#ffffff', { fold: 'x+', mat: F.m('brick') })
    F.box(w * 0.28, h + rh * 0.35 + rh * 0.9 + 1.2, -d * 0.12, 0.95, 0.18, 0.95, C.stoneTrim, { fold: null, mat: F.m('stone') })
  }
  if (s.meter) {
    // the cgroup utility meter by the door
    F.box(doorX + 1.2, 0.9, d / 2 + 0.12, 0.5, 0.7, 0.22, C.iron, { fold: null, mat: F.m('iron') })
    F.box(doorX + 1.2, 1.12, d / 2 + 0.25, 0.32, 0.32, 0.04, P.mustard, { fold: null, ol: false })
  }
}

// crossed-card tree (a cut-out shape doubled at right angles)
const _treeShape = (() => {
  const s = new THREE.Shape()
  s.moveTo(-0.12, 0)
  s.lineTo(0.12, 0)
  s.lineTo(0.12, 1.6)
  s.absarc(0, 3.4, 1.9, -1.2, Math.PI + 1.2, false)
  s.lineTo(-0.12, 1.6)
  s.closePath()
  return s
})()
export function tree(F, lx, lz, k = 1, color = P.navyLight) {
  for (const a of [0, Math.PI / 2]) {
    const g = new THREE.ExtrudeGeometry(_treeShape, { depth: 0.08, bevelEnabled: false, curveSegments: 8 })
    g.translate(0, 0, -0.04)
    g.scale(k, k, 1)
    F.geo(g, color, lx, 0, lz, a)
  }
}

// gas lamp post (green iron, a glass lantern that glows); returns the lantern's world position
export function lampPost(F, lx, lz, h = 4.2, o = {}) {
  const iron = F.m('iron')
  const pole = o.pole ?? C.ironGreen
  F.box(lx, 0, lz, 0.16, h, 0.16, pole, { fold: null, mat: iron })
  F.box(lx, 0, lz, 0.44, 0.45, 0.44, pole, { fold: null, mat: iron })
  F.box(lx, h - 0.1, lz, 0.5, 0.08, 0.5, pole, { fold: null, mat: iron })
  F.box(lx, h, lz, 0.4, 0.55, 0.4, C.gas, { fold: null, mat: F.m('lamp') })
  F.box(lx, h + 0.55, lz, 0.6, 0.1, 0.6, pole, { fold: null, mat: iron })
  F.box(lx, h + 0.65, lz, 0.3, 0.16, 0.3, pole, { fold: null, mat: iron })
  return F.world(lx, h + 0.28, lz)
}

export { col, shade, mix, hash, glyphGeo, drawBoard, FONT, Atlas, boxGeo }
