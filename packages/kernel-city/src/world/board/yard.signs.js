// MOTHERBOARD TOWN, the film city: THE SIGNPOSTS and their NAME WIRES (helpers for board/yard.js).
//
// A file's name is a little silkscreened PCB finger board (navy mask for
// /var/log/, green for the home directories) soldered to a two-pin gold header
// standing in a plated hole on the card; its name wire, the directory entry's
// link to the inode, is enamelled copper from the header's top pin down the
// cliff to the house's test pin in the Inode Yard. Everything moves exactly as
// the plan's signposts do: these are twins of city/signs.js's groups (the post
// rising out of its socket, the deleted name's board drooping and falling,
// the wreck at the spot's foot), with the plan's wire geometry (taut and slack
// shapes) re-materialled, and its reveal and slack driven from each sign's
// state as city/signs.js does.
//
//   buildSigns(K, { root }) -> { sync() }
//
// Claims: sign:<name>, sign.wreck:<name>, sign.sockets, sign.wires.
// Determinism: reads the plan signs' state and matrices after the director.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { SIGNS } from '../city/signs.js'
import { G, mat, FONTS, smooth, clamp01 } from './kit.js'

// city/signs.js board geometry (post-local metres): hinge (HX, HY), the board
// BW long (the point from BODY), BH tall, standing BZ proud of the post
const HX = 0.1
const HY = 2.67
const BZ = 0.135
const BW = 1.95
const BH = 0.86
const BODY = 1.6
const REST = mat(HX, HY, BZ)
const LIE = new THREE.Matrix4().compose(new THREE.Vector3(-0.22, 0.47, 0.3), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25, Math.PI + 0.3, -0.05, 'YXZ')), new THREE.Vector3(1, 1, 1))
const WMAX = 16
const SILK = '#eceee6'
const MASK = { '/var/log/': '#0f2c66', default: '#17552f' }

// the canvas: per sign a front and a back slot (512 x 226), four to a row; swatches below
const SW_ = 512
const SH_ = Math.round((SW_ * BH) / BW)
const CW = 2048
const ROWS = 6
const SWY = ROWS * SH_ + 8
const CH = SWY + 40
const SWATCH = { gold: 0, plastic: 1, solder: 2, fr4: 3, hole: 4 }
const SWCOL = { gold: ['#e7b25a', 1, 0.24], plastic: ['#17181a', 0, 0.42], solder: ['#d6d9de', 1, 0.14], fr4: ['#6d6440', 0, 0.6], hole: ['#030304', 0, 0.9] }

function fingerShape(d = 0) {
  const s = new THREE.Shape()
  const h = BH / 2 - d
  s.moveTo(d, -h)
  s.lineTo(BODY - d * 0.4, -h)
  s.lineTo(BW - d * 2.3, 0)
  s.lineTo(BODY - d * 0.4, h)
  s.lineTo(d, h)
  s.closePath()
  return s
}
const swUV = (k) => [(SWATCH[k] * 48 + 24) / CW, 1 - (SWY + 20) / CH]
function swatched(geo, k) {
  const g = geo.index ? geo.toNonIndexed() : geo
  for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a)
  const [u, v] = swUV(k)
  const uv = new Float32Array(g.attributes.position.count * 2)
  for (let i = 0; i < uv.length; i += 2) {
    uv[i] = u
    uv[i + 1] = v
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  return g
}
const bx = (w, h, d, x, y, z) => G.box.clone().applyMatrix4(mat(x, y, z, 0, 0, 0, w, h, d))

// the header post (post-local, the card at y 0)
function postGeo() {
  const parts = []
  parts.push(swatched(G.cyl(18).clone().applyMatrix4(mat(0, 0.015, 0, 0, 0, 0, 0.34, 0.03, 0.34)), 'gold'))
  parts.push(swatched(G.cyl(14).clone().applyMatrix4(mat(0, 0.03, 0, 0, 0, 0, 0.17, 0.012, 0.17)), 'hole'))
  parts.push(swatched(bx(0.36, 0.3, 0.26, 0, 0.17, 0.01), 'plastic'))
  for (const z of [-0.05, 0.07]) parts.push(swatched(bx(0.08, 3.32, 0.08, 0, 1.66, z), 'gold'))
  parts.push(swatched(bx(0.16, 0.06, 0.08, 0.06, 3.2, 0.01), 'gold'))
  parts.push(swatched(G.sphere.clone().applyMatrix4(mat(0.1, 3.25, 0, 0, 0, 0, 0.06, 0.05, 0.06)), 'solder'))
  for (const dy of [-0.31, 0.31]) parts.push(swatched(G.sphere.clone().applyMatrix4(mat(0.08, HY + dy, 0.1, 0, 0, 0, 0.08, 0.07, 0.07)), 'solder'))
  return mergeGeometries(parts)
}
// the finger board (board-local, origin at the hinge): two silk faces and the FR4 edge
function boardGeo(slotF, slotB) {
  const parts = []
  for (const [slot, z, back] of [[slotF, 0.03, false], [slotB, -0.03, true]]) {
    const g = new THREE.ShapeGeometry(fingerShape(0), 2).toNonIndexed()
    g.translate(0, 0, z)
    if (back) {
      const p = g.attributes.position
      for (let i = 0; i < p.count; i += 3) {
        // flip the winding so the face looks -z
        for (const a of ['position', 'normal', 'uv']) {
          const A = g.attributes[a]
          for (let c = 0; c < A.itemSize; c++) {
            const t = A.array[(i + 1) * A.itemSize + c]
            A.array[(i + 1) * A.itemSize + c] = A.array[(i + 2) * A.itemSize + c]
            A.array[(i + 2) * A.itemSize + c] = t
          }
        }
      }
      const n = g.attributes.normal
      for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 0, -1)
    }
    const p = g.attributes.position
    const uv = g.attributes.uv
    const [sx, sy] = slot
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / BW
      const v = (p.getY(i) + BH / 2) / BH
      uv.setXY(i, (sx + (back ? 1 - u : u) * SW_) / CW, 1 - (sy + (1 - v) * SH_) / CH)
    }
    parts.push(g)
  }
  const rim = new THREE.ExtrudeGeometry(fingerShape(0), { depth: 0.058, bevelEnabled: false })
  rim.translate(0, 0, -0.029)
  parts.push(swatched(rim, 'fr4'))
  return mergeGeometries(parts)
}

// a face: the mask, a silk keyline along the finger, the directory small, the name large
function paintFace(g, ox, oy, dir, text, back, strike) {
  const k = SW_ / BW
  g.save()
  g.translate(ox, oy)
  g.beginPath()
  g.rect(0, 0, SW_, SH_)
  g.clip()
  g.fillStyle = MASK[dir] || MASK.default
  g.fillRect(0, 0, SW_, SH_)
  g.globalAlpha = 0.06
  g.fillStyle = '#ffffff'
  for (let y = 0; y < SH_; y += 5) g.fillRect(0, y, SW_, 1)
  g.globalAlpha = 1
  // the finger in canvas pixels (mirrored on the back: the point to the left)
  const X = (x) => (back ? SW_ - x * k : x * k)
  const Yp = (y) => SH_ / 2 - y * k
  const d = 0.06
  g.strokeStyle = SILK
  g.lineWidth = 4
  g.beginPath()
  g.moveTo(X(d), Yp(-BH / 2 + d))
  g.lineTo(X(BODY - d * 0.4), Yp(-BH / 2 + d))
  g.lineTo(X(BW - d * 2.3), Yp(0))
  g.lineTo(X(BODY - d * 0.4), Yp(BH / 2 - d))
  g.lineTo(X(d), Yp(BH / 2 - d))
  g.closePath()
  g.stroke()
  // two gold pads at the hinge end (where it is soldered to the header)
  g.fillStyle = '#d9a84e'
  for (const y of [-0.31, 0.31]) g.fillRect(X(0.02) - (back ? 14 : 0), Yp(y) - 9, 14, 18)
  // the text, in the body of the finger
  const x0 = back ? X(BODY) + 10 : X(0.14)
  const x1 = back ? X(0.14) : X(BODY) - 10
  g.fillStyle = SILK
  g.textBaseline = 'middle'
  g.textAlign = 'left'
  g.font = `600 ${Math.round(SH_ * 0.2)}px ${FONTS.silk}`
  g.fillText(dir, x0, SH_ * 0.24)
  let px = Math.round(SH_ * 0.44)
  g.font = `700 ${px}px ${FONTS.silk}`
  while (g.measureText(text).width > x1 - x0 && px > 10) {
    px -= 2
    g.font = `700 ${px}px ${FONTS.silk}`
  }
  const tw = g.measureText(text).width
  g.fillText(text, x0, SH_ * 0.62)
  if (strike > 0) {
    // struck through in red, left to right as it goes (deleted)
    g.strokeStyle = '#ff2236'
    g.lineWidth = SH_ * 0.075
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(x0 - 6, SH_ * 0.68)
    g.lineTo(x0 - 6 + (tw + 12) * strike, SH_ * 0.68 - SH_ * 0.12 * strike)
    g.stroke()
  }
  g.restore()
}

export function buildSigns(K, { root }) {
  const { paper, plan } = K
  const grp = new THREE.Group()
  grp.name = 'board:yard:signs'
  root.add(grp)
  // ---- the shared canvas and its metal / roughness twin
  const cv = document.createElement('canvas')
  cv.width = CW
  cv.height = CH
  const g = cv.getContext('2d')
  g.fillStyle = '#101418'
  g.fillRect(0, 0, CW, CH)
  const mr = document.createElement('canvas')
  mr.width = CW
  mr.height = CH
  const gm = mr.getContext('2d')
  // faces: dielectric, rough 0.5 (G = roughness, B = metalness)
  gm.fillStyle = 'rgb(0,128,0)'
  gm.fillRect(0, 0, CW, CH)
  for (const [k, i] of Object.entries(SWATCH)) {
    const [c, metal, rough] = SWCOL[k]
    g.fillStyle = c
    g.fillRect(i * 48, SWY, 48, 40)
    gm.fillStyle = `rgb(0,${Math.round(rough * 255)},${Math.round(metal * 255)})`
    gm.fillRect(i * 48, SWY, 48, 40)
  }
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  const mrTex = new THREE.CanvasTexture(mr)
  const material = new THREE.MeshStandardMaterial({ map: tex, metalnessMap: mrTex, roughnessMap: mrTex, metalness: 1, roughness: 1, emissiveMap: tex, emissive: '#ffffff', emissiveIntensity: 0.08 })
  const pGeo = postGeo()

  // ---- the signs: twins of the plan's groups
  const list = []
  const spots = new Map()
  let i = 0
  for (const [name, spec] of Object.entries(SIGNS)) {
    const s = paper.sign(name)
    const src = plan.find(`sign:${name}`)
    if (!s || !src) continue
    const inner = src.children[0]
    const slotF = [(i % 2) * 2 * SW_, Math.floor(i / 2) * SH_]
    const slotB = [slotF[0] + SW_, slotF[1]]
    const bGeo = boardGeo(slotF, slotB)
    const G0 = new THREE.Group()
    G0.matrixAutoUpdate = false
    const I0 = new THREE.Group()
    I0.matrixAutoUpdate = false
    G0.add(I0)
    const post = new THREE.Mesh(pGeo, material)
    post.castShadow = false
    I0.add(post)
    let board = null
    let srcBoard = null
    if (spec.struck) {
      srcBoard = inner.children[1]
      board = new THREE.Mesh(bGeo, material)
      board.matrixAutoUpdate = false
      board.castShadow = false
      I0.add(board)
    } else {
      board = new THREE.Mesh(bGeo, material)
      board.matrixAutoUpdate = false
      board.matrix.copy(REST)
      board.castShadow = false
      I0.add(board)
    }
    G0.name = `board:sign:${name}`
    grp.add(G0)
    K.claim(`sign:${name}`)
    const rec = { name, spec, s, src, inner, srcBoard, G0, I0, board, slotF, slotB, drawn: null, wid: -1 }
    // the wreck: the deleted name's post standing empty, its board at its foot
    const wsrc = plan.find(`sign.wreck:${name}`)
    if (wsrc) {
      K.claim(`sign.wreck:${name}`)
      const W0 = new THREE.Group()
      W0.matrixAutoUpdate = false
      const wp = new THREE.Mesh(pGeo, material)
      const wb = new THREE.Mesh(bGeo, material)
      wb.matrixAutoUpdate = false
      wb.matrix.copy(LIE)
      wp.castShadow = wb.castShadow = false
      W0.add(wp, wb)
      W0.name = `board:sign.wreck:${name}`
      grp.add(W0)
      rec.wreck = { src: wsrc, W0 }
    }
    list.push(rec)
    const key = `${s.pos.x.toFixed(2)},${s.pos.z.toFixed(2)}`
    if (!spots.has(key)) spots.set(key, s.pos.clone())
    i++
  }

  // ---- the sockets: a plated hole in the card at each spot (one mesh)
  K.claim('sign.sockets')
  {
    const parts = []
    for (const p of spots.values()) {
      parts.push(swatched(G.cyl(20).clone().applyMatrix4(mat(p.x, p.y + 0.012, p.z, 0, 0, 0, 0.42, 0.024, 0.42)), 'gold'))
      parts.push(swatched(G.cyl(16).clone().applyMatrix4(mat(p.x, p.y + 0.026, p.z, 0, 0, 0, 0.26, 0.01, 0.26)), 'hole'))
    }
    const m = new THREE.Mesh(mergeGeometries(parts), material)
    m.name = 'board:sign.sockets'
    m.receiveShadow = true
    m.matrixAutoUpdate = false
    grp.add(m)
  }

  // ---- the wires: the plan's taut / slack geometry in enamelled copper
  // (wire ids in SIGNS order, as city/signs.js counts them: every sign here has a house)
  const uWm = { value: new Float32Array(WMAX) }
  const uWv = { value: new Float32Array(WMAX) }
  let wi = 0
  for (const r of list) if (wi < WMAX && (r.spec.house || r.spec.decor != null)) r.wid = wi++
  const srcWire = plan.find('sign.wires')
  let wire = null
  if (srcWire) {
    K.claim('sign.wires')
    const geo = srcWire.geometry
    // a light copper-gold enamel (red stays for deleted, error, privilege)
    const wm = new THREE.MeshPhysicalMaterial({ color: '#c99a5e', metalness: 0.85, roughness: 0.36, clearcoat: 1, clearcoatRoughness: 0.14 })
    wm.onBeforeCompile = (sh) => {
      sh.uniforms.uWm = uWm
      sh.uniforms.uWv = uWv
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>\nattribute vec3 slack;\nattribute vec3 slackN;\nattribute float wid;\nuniform float uWm[${WMAX}];\nuniform float uWv[${WMAX}];`)
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n int wI = int(wid + 0.5);\n objectNormal = normalize(mix(objectNormal, slackN, uWm[wI]));')
        // finer near the lens (9 mm off the radius within ~3 m, none past ~15 m)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed = mix(transformed, slack, uWm[wI]);\n { float dv = distance((modelMatrix * vec4(transformed, 1.0)).xyz, cameraPosition); transformed -= objectNormal * 0.009 * (1.0 - smoothstep(3.0, 15.0, dv)); }\n transformed *= uWv[wI];')
      // a faint sheen of its own so a long run reads against the card at a distance
      sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * 0.1 * smoothstep(10.0, 50.0, length(vViewPosition));')
    }
    wm.customProgramCacheKey = () => 'boardYardWire'
    wire = new THREE.Mesh(geo, wm)
    wire.name = 'board:sign.wires'
    wire.frustumCulled = false
    wire.castShadow = false
    wire.receiveShadow = true
    grp.add(wire)
  }

  function sync() {
    let dirty = false
    for (const r of list) {
      r.G0.matrix.copy(r.src.matrix)
      r.G0.visible = r.src.visible
      r.I0.matrix.copy(r.inner.matrix)
      if (r.srcBoard) r.board.matrix.copy(r.srcBoard.matrix)
      if (r.wreck) {
        r.wreck.W0.matrix.copy(r.wreck.src.matrix)
        r.wreck.W0.visible = r.wreck.src.visible
      }
      const st = r.s.state || {}
      const up = st.up ?? 1
      // city/signs.js: the strike (quantised) as the deleted name goes
      let strike = 0
      if (r.spec.struck) {
        const f = 1 - up
        strike = f > 0.001 ? Math.ceil(smooth(0, 0.18, f) * 32) / 32 : 0
      }
      const key = `${st.text ?? r.spec.text}|${strike}`
      if (r.drawn !== key) {
        r.drawn = key
        paintFace(g, r.slotF[0], r.slotF[1], r.spec.dir, st.text ?? r.spec.text, false, strike)
        paintFace(g, r.slotB[0], r.slotB[1], r.spec.dir, st.text ?? r.spec.text, true, strike)
        dirty = true
      }
      if (r.wid >= 0) {
        const w = st.wire ?? 1
        uWv.value[r.wid] = w > 0.002 ? 1 : 0
        uWm.value[r.wid] = 1 - smooth(0, 1, clamp01(w))
      }
    }
    if (dirty) tex.needsUpdate = true
  }
  sync()
  return { sync, group: grp, wire }
}
