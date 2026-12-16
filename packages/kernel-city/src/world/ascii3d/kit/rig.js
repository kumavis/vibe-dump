// 3D ASCII kit: binding a glyph sculpture to a toon figure's own rig.
//
// The toon maker (world/cast/*.js) is called first, so the figure IS the toon:
// joints, poses, walk on twos, look, blink, emote mix, props, puff/shimmer
// hooks, calibrate() and point() are the toon's by construction. Then its
// meshes are switched off (layers.disableAll(): never drawn, still measured,
// so the calibrated base scale is the toon's own) — all but the blob shadow —
// and the glyph cards are skinned in the shader to the toon's joints, one
// bone (plus an optional blended second) per card.
//
//   const K = bindToToon(fig, {
//     kind, height, seed,
//     bones: [['rig', fig.rig], ['torso', torso], ...],   // <= 16 with followers
//     followers: [{ name, base: 'torso', of: legs.l, k: 0.45, pivot: [x, y, z], axes: 'x' }],
//     palette: { ink, dim, cream, rootCol },
//     skirt: { top, len },                                // SKIRT family hem
//   })
//   K.B[name]                bone index;  K.U the uniforms
//   K.card(c)                one static card on the skin (see Batch.put)
//   K.shell(bone, profile, ropts, paint, { w, h, core, inset, fam, at, rules, skin, seg })
//                            cards over a revolved profile (shell.js revolve);
//                            rules: panel rules (shell.js decorate) applied first;
//                            paint(q, ruleHit) -> overrides | null (skip); a navy core too
//   K.core(geo, bone, { fam, skin })   a navy solid (skin(p) -> [bone2, w])
//   K.slot(name)             a show slot (uShow); K.show(name, on)
//   K.prop(node, bone, cards, { slot, when })   static cards in a toon prop
//                            group's space, shown while the group is
//   K.reserveProps(n), K.reserveLive(n) -> start index in K.props / K.live
//   K.frame(fn)              fn(o, t, ctx) every set(), after the bones
//   K.boneOff(name, off)     collapse a bone (its cards vanish)
//   K.setRoot(on), K.setExec(name)
//   K.finish()               builds the four meshes (cores, skin, live, props),
//                            hooks set(), calibrates; returns fig
// and on the figure: fig.ascii3d, fig.glyphs, fig.mood.set({ night, kernel,
// gain }), fig.hideToon(), fig.asciiHeight(), fig.k3 (= K).
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { addOnSet } from '../../cast/common.js'
import { NB, FAM, makeUniforms, glyphMaterial, coreMaterial, packText } from './shader.js'
import { Batch, revolve, coreGeo, decorate, DX, DY } from './shell.js'
import { G } from './atlas.js'

export function hideToon(fig) {
  let n = 0
  fig.root.traverse((o) => {
    if (o.userData.ascii3d) return
    if (o.isMesh || o.isSprite || o.isLine || o.isPoints) {
      if (o.layers.mask !== 0) n++
      o.layers.disableAll()
      o.userData.noBake = true
      o.castShadow = false
    }
  })
  // the toon's blob shadow stays: it is just a dark disc
  if (fig.parts.blob) fig.parts.blob.layers.set(0)
  return n
}

const _inv = new THREE.Matrix4()
const _m = new THREE.Matrix4()
const _m2 = new THREE.Matrix4()
const _e = new THREE.Euler()
const _v = new THREE.Vector3()
const ZERO = new THREE.Matrix4().set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0)

export function bindToToon(fig, { kind, height, seed = 1, bones, followers = [], palette = {}, skirt = null }) {
  fig.kind = kind || fig.kind || fig.id
  fig.ascii3d = true
  hideToon(fig)
  fig.hideToon = () => hideToon(fig)
  const U = makeUniforms({ seed, height, ...palette })
  if (skirt) U.uSkirt.value.set(skirt.top, skirt.len, 1, 0)
  const nodes = bones.map(([, n]) => n)
  const B = Object.fromEntries(bones.map(([k], i) => [k, i]))
  followers.forEach((f, i) => (B[f.name] = bones.length + i))
  if (bones.length + followers.length > NB) throw new Error(`ascii3d ${kind}: ${bones.length + followers.length} bones > ${NB}`)
  const cards = []
  const cores = []
  const propCards = []
  const props = []
  const frames = []
  const slots = { always: 0 }
  const off = new Set()
  let nLive = 0
  let nPropDyn = 0
  const bi = (b) => (typeof b === 'number' ? b : B[b])

  const K = {
    fig,
    U,
    B,
    nodes,
    cards,
    seed,
    height,
    card(c) {
      cards.push({ ...c, bone: bi(c.bone ?? 0), bone2: bi(c.bone2 ?? 0) })
    },
    core(geo, bone, { fam = 0, skin = null } = {}) {
      cores.push({ g: geo, bone: bi(bone), fam, skin })
    },
    shell(bone, profile, ropts = {}, paint = null, { w = (ropts.dx ?? DX) * 1.3, h = (ropts.dy ?? DY) * 1.15, at = null, core = true, inset = 0.03, fam = FAM.SHELL, skin = null, col = '#fff1d2', seg, rules = null } = {}) {
      const pts = revolve(profile, ropts)
      const dec = rules ? decorate(pts, rules) : null
      for (const q of pts) {
        const d = dec ? dec.get(q) : undefined
        const o = paint ? paint(q, d) : d || {}
        if (at) q.p.add(at)
        if (o === null) continue
        const sk = skin ? skin(q.p) : null
        K.card({ p: q.p, n: q.n, up: [q.col, q.row, 0], w, h, bone, col, fam, ...(sk ? { bone2: sk[0], w2: sk[1] } : {}), ...o })
      }
      if (core) {
        const g = coreGeo(profile, { az: ropts.az, ex: ropts.ex, inset, seg })
        if (at) g.translate(at.x, at.y, at.z)
        K.core(g, bone, { fam: fam === FAM.SKIRT ? 1 : 0, skin })
      }
      return pts
    },
    slot(name) {
      if (!(name in slots)) slots[name] = Object.keys(slots).length
      if (slots[name] >= 16) throw new Error('ascii3d: more than 16 show slots')
      return slots[name]
    },
    show(name, on) {
      const i = K.slot(name)
      U.uShow.value[i >> 2].setComponent(i & 3, on ? 1 : 0)
    },
    // cards given in a toon prop group's own space, carried by a bone
    prop(node, bone, list, { slot = null, when = null } = {}) {
      const s = slot ?? (node || when ? K.slot(`prop${props.length}`) : 0)
      props.push({ node, bone: bi(bone), list, slot: s, when })
      return s
    },
    reserveProps(n) {
      const at = nPropDyn
      nPropDyn += n
      return at
    },
    reserveLive(n) {
      const at = nLive
      nLive += n
      return at
    },
    frame(fn) {
      frames.push(fn)
    },
    boneOff(name, on = true) {
      if (on) off.add(bi(name))
      else off.delete(bi(name))
    },
    setRoot(on) {
      U.uRoot.value = on ? 1 : 0
    },
    setExec(name) {
      U.uExecLen.value = name ? packText(U.uExec.value, name.slice(0, 12), G) : 0
    },
    setTape(text, off = 0) {
      U.uTextLen.value = packText(U.uText.value, text, (ch) => (ch === ' ' ? 0 : G(ch)))
      U.uTextOff.value = off
    },
  }

  K.finish = () => {
    fig.set({ t: 0 })
    fig.root.updateMatrixWorld(true)
    const mat = glyphMaterial(U)
    // static props baked into their bone's space; dynamic ones after them
    const bake = []
    for (const pr of props) {
      let M = null
      if (pr.node) {
        const bn = nodes[pr.bone] || fig.rig
        M = new THREE.Matrix4().copy(bn.matrixWorld).invert().multiply(pr.node.matrixWorld)
      }
      const nm = M ? new THREE.Matrix3().getNormalMatrix(M) : null
      for (const c of pr.list) {
        const p = new THREE.Vector3(...(c.p.isVector3 ? c.p.toArray() : c.p))
        const n = new THREE.Vector3(...(c.n ? (c.n.isVector3 ? c.n.toArray() : c.n) : [0, 0, 1]))
        const up = new THREE.Vector3(...(c.up ? (c.up.isVector3 ? c.up.toArray() : c.up) : [0, 1, 0]))
        if (M) {
          p.applyMatrix4(M)
          n.applyMatrix3(nm).normalize()
          if (c.mode === 1 || c.mode === 2) up.applyMatrix3(nm)
        }
        bake.push({ ...c, p, n, up, bone: pr.bone, slot: pr.slot })
      }
    }
    K.propStart = bake.length
    const skin = new Batch(cards.length, mat, `${fig.kind}-skin`)
    cards.forEach((c, i) => skin.put(i, c))
    skin.dirty()
    K.skin = skin
    K.live = new Batch(Math.max(1, nLive), mat, `${fig.kind}-live`)
    for (let i = 0; i < K.live.n; i++) K.live.hide(i)
    K.live.dirty()
    const nProps = bake.length + nPropDyn
    K.props = nProps ? new Batch(nProps, mat, `${fig.kind}-props`) : null
    if (K.props) {
      bake.forEach((c, i) => K.props.put(i, c))
      for (let i = bake.length; i < nProps; i++) K.props.hide(i)
      K.props.dirty()
    }
    // the cores, merged
    const gs = cores.map(({ g, bone, fam, skin: sk }) => {
      const geo = g.index ? g.toNonIndexed() : g
      for (const k of Object.keys(geo.attributes)) if (k !== 'position') geo.deleteAttribute(k)
      const n = geo.attributes.position.count
      const ab = new Float32Array(n * 3)
      for (let i = 0; i < n; i++) {
        ab[i * 3] = bone
        if (sk) {
          const [b2, w2] = sk(_v.fromBufferAttribute(geo.attributes.position, i))
          ab[i * 3 + 1] = bi(b2)
          ab[i * 3 + 2] = w2
        }
      }
      geo.setAttribute('aBone', new THREE.BufferAttribute(ab, 3))
      geo.setAttribute('aFam', new THREE.BufferAttribute(new Float32Array(n).fill(fam), 1))
      return geo
    })
    const core = new THREE.Mesh(gs.length ? mergeGeometries(gs) : new THREE.BufferGeometry(), coreMaterial(U))
    core.frustumCulled = false
    Object.defineProperty(core, 'castShadow', { get: () => false, set: () => {} })
    Object.assign(core.userData, { ascii: true, ascii3d: true, noMeasure: true, dynamic: true, noBake: true })
    core.name = `${fig.kind}-cores`
    K.coreMesh = core
    fig.rig.add(core, skin.mesh, K.live.mesh)
    if (K.props) fig.rig.add(K.props.mesh)
    fig.glyphs = [core, skin.mesh, K.live.mesh, ...(K.props ? [K.props.mesh] : [])]

    const M = U.uBones.value
    const ctx = { K, M, B, nodes }
    addOnSet(fig, (o, t) => {
      fig.root.updateMatrixWorld(true)
      _inv.copy(fig.rig.matrixWorld).invert()
      M[0].identity()
      for (let i = 1; i < nodes.length; i++) M[i].multiplyMatrices(_inv, nodes[i].matrixWorld)
      followers.forEach((f, i) => {
        const r = f.of.rotation
        const ax = f.axes || 'xyz'
        _e.set(ax.includes('x') ? r.x * f.k : 0, ax.includes('y') ? r.y * f.k : 0, ax.includes('z') ? r.z * f.k : 0, r.order)
        const [px, py, pz] = f.pivot || [0, 0, 0]
        _m.makeTranslation(px, py, pz).multiply(_m2.makeRotationFromEuler(_e)).multiply(_m2.makeTranslation(-px, -py, -pz))
        M[bones.length + i].multiplyMatrices(M[B[f.base]], _m)
      })
      for (const b of off) M[b].copy(ZERO)
      U.uTime.value = t
      const S = o.scale ?? 1
      U.uBase.value.set(fig.root.position.x, fig.root.position.y, fig.root.position.z, (fig.height / (fig.base || 1)) * S)
      U.uSkirt.value.w = o.walk != null ? Math.sin(o.walk * Math.PI * 2 - 0.7) : 0
      for (const pr of props) {
        if (!pr.slot) continue
        let on = true
        if (pr.when) on = pr.when(o, ctx)
        else {
          let n = pr.node
          while (n && n !== fig.rig) {
            if (!n.visible) on = false
            n = n.parent
          }
        }
        U.uShow.value[pr.slot >> 2].setComponent(pr.slot & 3, on ? 1 : 0)
      }
      for (const fn of frames) fn(o, t, ctx)
      K.live.dirty()
    })

    fig.mood = {
      kernel: 0,
      set({ night = 0, kernel = 0, gain = 1 } = {}) {
        U.uMood.value.set(night, kernel, 1 - gain)
      },
    }
    // the height of the type alone (contract checks; calibration stays the toon's)
    fig.asciiHeight = () => {
      fig.root.updateMatrixWorld(true)
      let top = -1e9
      const P = skin.pos
      const Bn = skin.bone
      const Gg = skin.g
      const fam = skin.col
      for (let i = 0; i < P.count; i++) {
        if (Gg.getY(i) <= 0) continue
        const f = Math.round(fam.getW(i))
        if (f === FAM.FX || f === FAM.PAGE) continue
        const b = Bn.getX(i) | 0
        if (M[b].elements[15] < 0.5) continue
        _v.fromBufferAttribute(P, i).applyMatrix4(M[b]).applyMatrix4(fig.rig.matrixWorld)
        top = Math.max(top, _v.y + Gg.getZ(i) * 0.3 * fig.rig.matrixWorld.elements[5])
      }
      return top - fig.root.position.y
    }
    fig.k3 = K
    fig.calibrate()
    return fig
  }
  return K
}
