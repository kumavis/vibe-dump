// Typeset puppets, part 2: the skeleton. An ASCII cast member IS its toon
// counterpart's rig: we call the toon maker (world/cast/*.js), so the joints
// sit where the toon's do, set() runs the very same poses, faces, walk, look,
// breathing, crouch and scene-added poses, every prop of the toon is still
// animated (and still answers fig.point()), and the toon's own wrap()
// (calibration, twos, scale) is kept. Then the toon's meshes are switched off
// (layers.disableAll(): never drawn, never baked, still measured, so the
// calibrated base scale is the toon's own — every point lands where the
// toon's did) and type is hung on the same joints and prop groups instead.
//
//   makeTypeFigure(toonFig, { height, kind, kernel }) -> fig, plus
//     fig.mood            this figure's materials (mood.js): lit, flat, tex()
//     fig.dress(joint, pieces, { flat, name })     one merged glyph mesh
//     fig.turn(joint, { front, side }, { flat, pick })  a yaw-sector turn card:
//                         front/back and profile slugs in one mesh, the one
//                         drawn picked per camera in onBeforeRender (±55°)
//     fig.face(spec)      the typed face on a black screen (face.js)
//     fig.hideToon()      switch off any toon mesh made since (caps on exec)
//     fig.asciiHeight()   the height of the type alone, at the calibrated scale
//   and the generic extras in type (wrap.js): ticket, puff, shimmer.
//
// Deterministic: nothing here reads a clock; the turn card's choice is a
// function of the camera, which is a function of t.
import * as THREE from 'three'
import { cast, typeMesh, slug } from './glyph.js'
import { makeMood } from './mood.js'
import { makeFace } from './face.js'
import { wrapExtras } from './wrap.js'

const SECTOR = 0.96 // ~55°

export function hideToon(root) {
  let n = 0
  root.traverse((o) => {
    if (o.userData.ascii) return
    if (o.isMesh || o.isSprite || o.isLine || o.isPoints) {
      if (o.layers.mask !== 0) {
        o.layers.disableAll()
        n++
      }
      o.userData.noBake = true
      o.castShadow = false
    }
  })
  return n
}

const _inv = new THREE.Matrix4()
const _v = new THREE.Vector3()
// which side of a mesh a camera sees: 'front' (also from behind) or 'side'
export function sectorOf(obj, cam) {
  _inv.copy(obj.matrixWorld).invert()
  _v.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(_inv)
  const a = Math.abs(Math.atan2(_v.x, _v.z))
  return a > SECTOR && a < Math.PI - SECTOR ? 'side' : 'front'
}

// one geometry holding named ranges; geo.userData.ranges[name] = [start, count]
export function rangedGeo(parts) {
  const names = Object.keys(parts)
  const geos = []
  const ranges = {}
  let at = 0
  for (const n of names) {
    const g = cast(parts[n])
    const c = g ? g.attributes.position.count : 0
    ranges[n] = [at, c]
    at += c
    if (g) geos.push(g)
  }
  const g = cast(geos) || new THREE.BufferGeometry()
  g.userData.ranges = ranges
  return g
}
// draw only the named range of a ranged geometry
export function pickRange(geo, name) {
  const r = geo.userData.ranges[name] || geo.userData.ranges.front
  geo.setDrawRange(r[0], r[1])
}
export function turnMesh(parts, mat, pick = (s) => s) {
  const m = typeMesh(rangedGeo(parts), mat)
  m.userData.turn = true
  m.onBeforeRender = (r, s, cam) => pickRange(m.geometry, pick(sectorOf(m, cam), m))
  return m
}

const _box = new THREE.Box3()
const _bb = new THREE.Box3()

export function makeTypeFigure(fig, { height, kind, kernel = false }) {
  fig.kind = kind || fig.kind || fig.id
  fig.ascii = true
  fig.glyphs = []
  hideToon(fig.root)
  fig.hideToon = () => hideToon(fig.root)
  const mood = (fig.mood = makeMood())
  mood.kernel = kernel ? 1 : 0
  mood.set({ night: 0, kernel: mood.kernel })
  const track = (m) => {
    m.userData.noMeasure = true // the toon's meshes keep calibrating the rig
    m.userData.asciiMeasure = true
    fig.glyphs.push(m)
    return m
  }
  fig.track = track
  fig.dress = (joint, pieces, { flat = false, name, measure = true } = {}) => {
    const m = typeMesh(cast(pieces), flat ? mood.flat : mood.lit)
    if (name) m.name = name
    joint.add(m)
    track(m)
    if (!measure) m.userData.asciiMeasure = false
    return m
  }
  fig.turn = (joint, parts, { flat = false, pick, name, measure = true } = {}) => {
    const m = turnMesh(parts, flat ? mood.flat : mood.lit, pick)
    if (name) m.name = name
    joint.add(m)
    track(m)
    if (!measure) m.userData.asciiMeasure = false
    return m
  }
  fig.prop = (parent, pieces, { flat = false, mat, name } = {}) => {
    // a prop: not part of the measured figure
    const m = typeMesh(cast(pieces), mat || (flat ? mood.flat : mood.lit))
    if (name) m.name = name
    parent.add(m)
    track(m)
    m.userData.asciiMeasure = false
    return m
  }
  fig.face = (spec) => makeFace(fig, spec)

  // the TUI drop shadow: a ▒ cell patch thrown right and back
  const blob = typeMesh(
    slug('▒', { w: 0.74, h: 0.52, d: 0.001, color: 'k', crop: false, rot: [-Math.PI / 2, 0, 0], at: [0.1, 0.006, -0.05] }),
    new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false }),
  )
  blob.renderOrder = -1
  blob.userData.noMeasure = true
  fig.rig.add(blob)
  fig.parts.asciiBlob = blob

  // the height of the type alone (contract checks; calibration stays the toon's)
  fig.asciiHeight = () => {
    fig.root.updateMatrixWorld(true)
    _box.makeEmpty()
    const walk = (o) => {
      if (!o.visible) return
      if (o.isMesh && o.userData.ascii && o.userData.asciiMeasure && o.geometry?.attributes.position) {
        const g = o.geometry
        const r = g.drawRange
        const pos = g.attributes.position
        const s = Math.max(0, r.start)
        const e = Math.min(pos.count, r.count === Infinity ? pos.count : s + r.count)
        // the front range only (what the bounding box of the drawn card is)
        const fr = g.userData.ranges?.front
        const a = fr ? fr[0] : s
        const b = fr ? fr[0] + fr[1] : e
        _bb.makeEmpty()
        for (let i = a; i < b; i++) _bb.expandByPoint(_v.fromBufferAttribute(pos, i))
        if (!_bb.isEmpty()) _box.union(_bb.applyMatrix4(o.matrixWorld))
      }
      for (const c of o.children) walk(c)
    }
    walk(fig.rig)
    return _box.max.y - fig.root.position.y
  }
  wrapExtras(fig, { height })
  return fig
}
