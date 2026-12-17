// Text Mode film city, the Heights: SIGNPOSTS (directory entries), their
// wires, the struck wreck and the pavement sockets (city/signs.js is the plan).
//
// The plan's signs are claimed and redrawn: the same transforms (rise / sink
// and tilt), and a live board reading the plan's sign state. A struck name
// (gabby.log.1) keeps its post: its board follows the plan's board as it
// droops and falls, printed red "(deleted)"; once every name on its spot is
// down, the plan's wreck (the empty post, the board lying at its foot) is
// drawn the same way.
//
// The wires: the Brass & Pneumatics plan draws every wire as ONE mesh,
// 'sign.wires' (attributes wid / slack; per-wire uniforms uWv for visibility
// and uWm for slack, in its onBeforeCompile). It is claimed; its rubber runs
// (the ferrules, insulators and stays are left out) become one TM mesh of
// dashed links, 3 on / 1 clear (alpha-tested), dim teal, with the same vertex
// code, so a wire goes slack and vanishes exactly when the plan's does. The
// per-wire values come from the plan's own uniforms when it shares them
// (sign.wires.userData.wireU), otherwise from paper.sign(name).state.wire with
// the plan's formulas (v = wire > 0.002, m = 1 - smooth(0, 1, wire)).
//
// The sockets ('sign.sockets', brass rings in iron plates) become a flat
// dark-grey cell plinth at each spot.
//
// Determinism: every value is read from plan state each sync.
import * as THREE from 'three'
import { LiveScreen, CellAtlas, R0, Geo, smooth } from './kit.js'
import { SIGNS } from '../city/signs.js'

// the plan's board pose at rest, post-local (city/signs.js REST: HX, HY, BZ,
// no rotation); the TM board is built in post-local metres around it
const REST_INV = new THREE.Matrix4().makeTranslation(-0.1, -2.67, -0.135)
// the plan's wire tube (city/signs.js tube(): SEG rings of RS vertices, 6 per quad)
const SEG = 140
const RS = 5
const DASH_M = 0.5 // metres per 3-on-1-off dash
const WMAX = 16

export function buildSigns(K) {
  const { plan, paper } = K
  const WIRE = new THREE.Color().setRGB(0, 100 / 255, 108 / 255, THREE.SRGBColorSpace)
  const _inv = new THREE.Matrix4()
  // a plan object's matrix relative to the plan root (the TM root's frame)
  const rel = (o, out) => {
    _inv.copy(paper.root.matrixWorld).invert()
    return out.multiplyMatrices(_inv, o.matrixWorld)
  }
  // shown: the object and its ancestors up to the plan root
  const shown = (o) => {
    for (let p = o; p && p !== paper.root; p = p.parent) if (!p.visible) return false
    return true
  }

  // ---------------------------------------------------------------- shared art
  const at = new CellAtlas(16, 8)
  const post = at.alloc(1, 1)
  post.fill('█', 'W', 'W')
  const base = at.alloc(1, 1)
  base.fill('█', 'K', 'K')
  const edge = at.alloc(1, 1)
  edge.fill('█', 'b', 'b')
  const sock = at.alloc(1, 1)
  sock.fill('▒', 'K', 'k')
  const tex = at.texture(THREE, R0)
  const geoOf = (fn) => {
    const g = new Geo()
    fn(g)
    return g.build()
  }
  // the post is thinner than the board is thick, so it never covers its first column
  const postBits = (g) => {
    g.box(-0.07, 0, -0.04, 0.07, 3.3, 0.04, { all: post, bottom: null })
    g.box(-0.25, 0, -0.25, 0.25, 0.3, 0.25, { all: base, bottom: null })
  }
  const edgeBits = (g) => g.box(0.95 - 1.15, 2.18, -0.05, 0.95 + 1.15, 3.16, 0.05, { all: edge })
  const postGeo = geoOf((g) => (postBits(g), edgeBits(g))) // a standing sign: one mesh
  const postOnlyGeo = geoOf(postBits) // a struck sign's post (its board moves on its own)
  const edgeGeo = geoOf(edgeBits)
  const postMat = new THREE.MeshBasicMaterial({ map: tex, vertexColors: true })
  postMat.toneMapped = false
  const boardGeo = (() => {
    const a = new THREE.PlaneGeometry(2.14, 0.86)
    a.translate(0.95, 2.67, 0.056)
    const b = new THREE.PlaneGeometry(2.14, 0.86)
    b.rotateY(Math.PI)
    b.translate(0.95, 2.67, -0.056)
    const g = new THREE.BufferGeometry()
    const pa = [...a.toNonIndexed().attributes.position.array, ...b.toNonIndexed().attributes.position.array]
    const ua = [...a.toNonIndexed().attributes.uv.array, ...b.toNonIndexed().attributes.uv.array]
    g.setAttribute('position', new THREE.Float32BufferAttribute(pa, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(ua, 2))
    return g
  })()
  // a board (edge + face) as a group that can take the plan board's pose
  const boardGroup = (ls) => {
    const g = new THREE.Group()
    g.matrixAutoUpdate = false
    g.add(new THREE.Mesh(edgeGeo, postMat), new THREE.Mesh(boardGeo, ls.material({ side: THREE.FrontSide })))
    return g
  }

  // ---------------------------------------------------------------- the signs
  const names = Object.keys(SIGNS)
  const signs = []
  const spots = new Map() // 'x|z' -> plan-local socket position
  for (const name of names) {
    let sg
    try {
      sg = paper.sign(name)
    } catch {
      continue
    }
    if (!sg) continue
    const grp = sg.root
    const inner = grp.children[0]
    K.claim((o) => o === grp)
    const struck = !!SIGNS[name].struck && inner.children.length >= 2
    const tg = new THREE.Group()
    tg.matrixAutoUpdate = false
    tg.name = `tm:sign:${name}`
    const ti = new THREE.Group()
    ti.matrixAutoUpdate = false
    tg.add(ti)
    const ls = new LiveScreen(20, 3)
    let bg = null
    if (struck) {
      bg = boardGroup(ls)
      ti.add(new THREE.Mesh(postOnlyGeo, postMat), bg)
    } else ti.add(new THREE.Mesh(postGeo, postMat), new THREE.Mesh(boardGeo, ls.material({ side: THREE.FrontSide })))
    K.root.add(tg)
    let hs = null
    try {
      hs = sg.house ? paper.house(sg.house) : null
    } catch {
      hs = null
    }
    const ino = hs?.inode ?? null
    const dir = SIGNS[name].dir || '/var/log/'
    if (sg.pos) spots.set(`${sg.pos.x.toFixed(2)}|${sg.pos.z.toFixed(2)}`, sg.pos.clone())
    signs.push({ name, sg, grp, inner, tg, ti, ls, ino, hs, dir, struck, board: struck ? inner.children[1] : null, bg })
  }

  // ---------------------------------------------------------------- the wreck (struck name, every name on its spot down)
  const wrecks = []
  for (const S2 of signs) {
    if (!S2.struck) continue
    const pw = plan.find(`sign.wreck:${S2.name}`)
    if (!pw) continue
    K.claim((o) => o === pw)
    const wg = new THREE.Group()
    wg.matrixAutoUpdate = false
    wg.name = `tm:sign.wreck:${S2.name}`
    const ls = new LiveScreen(20, 3)
    const bg = boardGroup(ls)
    wg.add(new THREE.Mesh(postOnlyGeo, postMat), bg)
    // the board's pose in the wreck (city/signs.js LIE), less the rest pose
    const pb = pw.children.find((c) => c.isMesh && c.geometry !== pw.children[0]?.geometry) || pw.children[1]
    if (pb) {
      pb.updateMatrix()
      bg.matrix.multiplyMatrices(pb.matrix, REST_INV)
    }
    K.root.add(wg)
    wrecks.push({ S2, pw, wg, ls })
  }

  // ---------------------------------------------------------------- the sockets: a cell plinth at each spot
  if (plan.find('sign.sockets')) K.claim('sign.sockets')
  if (spots.size) {
    const g = new Geo()
    for (const p of spots.values()) g.box(p.x - 0.32, p.y, p.z - 0.32, p.x + 0.32, p.y + 0.05, p.z + 0.32, { all: sock, bottom: null })
    const m = new THREE.Mesh(g.build(), postMat)
    m.name = 'tm:sign.sockets'
    m.matrixAutoUpdate = false
    K.root.add(m)
  }

  // ---------------------------------------------------------------- the wires: one dashed mesh off the plan's
  const pw = plan.find('sign.wires')
  let wire = null
  let wireU = null
  const wireName = [] // wid -> sign name
  if (pw?.geometry?.attributes?.wid && pw.geometry.attributes.slack) {
    K.claim('sign.wires')
    const G = pw.geometry
    const P = G.attributes.position
    const SL = G.attributes.slack
    const W = G.attributes.wid
    const UV = G.attributes.uv
    const n = P.count
    // each wire's range, and its rubber run (the tube is its first part)
    const runs = []
    for (let i = 0; i < n; ) {
      const w = Math.round(W.getX(i))
      let e = i
      while (e < n && Math.round(W.getX(e)) === w) e++
      let r = i
      const u0 = UV ? UV.getX(i) : 0
      while (r < e && (!UV || UV.getX(r) === u0)) r++
      runs.push({ w, s: i, r })
      i = e
    }
    // wid -> name: the plan numbers wires in SIGNS order, skipping names
    // without one; check each by its start (the post top, 0.1, 3.25, 0)
    const free = signs.slice()
    const a = new THREE.Vector3()
    const b = new THREE.Vector3()
    for (const run of runs) {
      a.fromBufferAttribute(P, run.s)
      const k = free.findIndex((S2) => S2.sg.pos && b.copy(S2.sg.pos).add(new THREE.Vector3(0.1, 3.25, 0)).distanceTo(a) < 0.4)
      if (k >= 0) {
        wireName[run.w] = free[k].name
        free.splice(k, 1)
      }
    }
    let m = 0
    for (const run of runs) m += run.r - run.s
    const pos = new Float32Array(m * 3)
    const slk = new Float32Array(m * 3)
    const uv = new Float32Array(m * 2)
    const wid = new Float32Array(m)
    const OFF = [0, 1, 1, 0, 1, 0] // the ring of each quad corner (tube(): i, i+1, i+1, i, i+1, i)
    let o = 0
    for (const run of runs) {
      const k = run.r - run.s
      const tube = k === SEG * RS * 6
      // the run's length along the taut shape (ring 0 of each segment)
      let L = 0
      if (tube) {
        for (let i = 0; i < SEG; i++) {
          a.fromBufferAttribute(P, run.s + i * RS * 6)
          b.fromBufferAttribute(P, run.s + i * RS * 6 + 1) // ring i + 1, j = 0
          L += a.distanceTo(b)
        }
      }
      for (let v = 0; v < k; v++) {
        const src = run.s + v
        pos[(o + v) * 3] = P.getX(src)
        pos[(o + v) * 3 + 1] = P.getY(src)
        pos[(o + v) * 3 + 2] = P.getZ(src)
        slk[(o + v) * 3] = SL.getX(src)
        slk[(o + v) * 3 + 1] = SL.getY(src)
        slk[(o + v) * 3 + 2] = SL.getZ(src)
        // the dash coordinate: arc length in dashes (a solid line if the tube's shape is unknown)
        const u = tube ? (Math.floor(v / (RS * 6)) + OFF[v % 6]) / SEG : 0
        uv[(o + v) * 2] = tube ? (u * L) / DASH_M : 0.25
        uv[(o + v) * 2 + 1] = 0.5
        wid[o + v] = run.w
      }
      o += k
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('slack', new THREE.BufferAttribute(slk, 3))
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
    geo.setAttribute('wid', new THREE.BufferAttribute(wid, 1))
    // the dash tape: 4 texels, 3 on / 1 clear (alpha-tested)
    const dash = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 255, 0, 0, 0, 0]), 4, 1, THREE.RGBAFormat)
    dash.wrapS = dash.wrapT = THREE.RepeatWrapping
    dash.magFilter = THREE.NearestFilter
    dash.minFilter = THREE.LinearMipmapLinearFilter
    dash.generateMipmaps = true
    dash.colorSpace = THREE.SRGBColorSpace
    dash.needsUpdate = true
    // the plan's uniforms when it shares them, else our own (filled each sync)
    const shared = pw.userData?.wireU
    wireU = shared && shared.uWm?.value && shared.uWv?.value ? { uWm: shared.uWm, uWv: shared.uWv, shared: true } : { uWm: { value: new Float32Array(WMAX) }, uWv: { value: new Float32Array(WMAX) }, shared: false }
    const NW = wireU.uWm.value.length
    const wm = new THREE.MeshBasicMaterial({ map: dash, alphaTest: 0.5, color: WIRE })
    wm.toneMapped = false
    wm.onBeforeCompile = (sh) => {
      sh.uniforms.uWm = wireU.uWm
      sh.uniforms.uWv = wireU.uWv
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>\nattribute vec3 slack;\nattribute float wid;\nuniform float uWm[${NW}];\nuniform float uWv[${NW}];`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\n int wI = int(wid + 0.5);\n transformed = mix(transformed, slack, uWm[wI]) * uWv[wI];`)
    }
    wm.customProgramCacheKey = () => `tmWire|${NW}`
    wire = new THREE.Mesh(geo, wm)
    wire.frustumCulled = false
    wire.matrixAutoUpdate = false
    wire.name = 'tm:sign.wires'
    K.root.add(wire)
  }
  const byName = new Map(signs.map((S2) => [S2.name, S2]))

  // ---------------------------------------------------------------- paint + sync
  const paintBoard = (ls, S2, text, gone) => {
    let links = null
    if (S2.hs) {
      const mm = /links\s+(\d+)/.exec(S2.hs.state?.plaque || '')
      if (mm) links = mm[1]
    }
    ls.paint(`${text}|${S2.ino}|${links}|${gone}`, (s) => {
      s.fill(' ', 'k', 'c')
      s.frame(0, 0, s.cols, s.rows, 'single', 'k', 'c')
      s.put(1, 0, S2.dir, 'W', 'b')
      const t = text.slice(0, s.cols - 3)
      // a struck name: white on red, "(deleted)" where the inode was
      if (gone) s.put(1, 1, t, 'W', 'R')
      else s.put(1, 1, t, 'k', 'c')
      s.cell(s.cols - 1, 1, '►', 'k', 'c')
      if (gone) s.put(s.cols - 1 - 11, 2, ' (deleted) ', 'W', 'R')
      else if (S2.ino) {
        const l = links != null ? ` ${S2.ino} links ${links} ` : ` ${S2.ino} `
        s.put(Math.max(1, s.cols - 1 - l.length), 2, l, 'b', 'c')
        if (links === '0') s.put(s.cols - 1 - 9, 2, ' links 0 ', 'W', 'R')
      }
    })
  }
  const sync = () => {
    for (const S2 of signs) {
      const st = S2.sg.state || {}
      S2.tg.matrix.copy(S2.grp.matrix)
      S2.tg.matrixWorldNeedsUpdate = true
      S2.tg.visible = S2.grp.visible
      S2.ti.matrix.copy(S2.inner.matrix)
      S2.ti.matrixWorldNeedsUpdate = true
      if (S2.bg) {
        S2.board.updateMatrix()
        S2.bg.matrix.multiplyMatrices(S2.board.matrix, REST_INV)
        S2.bg.matrixWorldNeedsUpdate = true
      }
      // the plan strikes a deleted name as soon as it starts to go
      paintBoard(S2.ls, S2, st.text ?? S2.name, S2.struck && (st.up ?? 1) < 0.999)
    }
    for (const W2 of wrecks) {
      rel(W2.pw, W2.wg.matrix)
      W2.wg.matrixWorldNeedsUpdate = true
      W2.wg.visible = shown(W2.pw)
      if (W2.wg.visible) paintBoard(W2.ls, W2.S2, W2.S2.sg.state?.text ?? W2.S2.name, true)
    }
    if (wire) {
      wire.visible = shown(pw)
      rel(pw, wire.matrix)
      wire.matrixWorldNeedsUpdate = true
      if (!wireU.shared) {
        wireU.uWv.value.fill(0)
        wireU.uWm.value.fill(0)
        wireName.forEach((name, w) => {
          const S2 = byName.get(name)
          const v = S2?.sg.state?.wire ?? 1
          wireU.uWv.value[w] = v > 0.002 ? 1 : 0
          wireU.uWm.value[w] = 1 - smooth(0, 1, v)
        })
      }
    }
  }
  return { signs, wrecks, wire, wireName, sync }
}
