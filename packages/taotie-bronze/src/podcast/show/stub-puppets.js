// Stand-in puppets: box vessels that implement the full puppet contract of
// src/podcast/README.md (every channel visibly does something), so the engine
// can be built and verified before the real rigs land. Used with ?stub=1 or
// when src/podcast/puppets/index.js is absent.
import * as THREE from 'three'

const D = Math.PI / 180
const COMMON = {
  jaw: [0, 1, 0, 'mouth opening'],
  mouthWide: [-1, 1, 0, 'pucker … wide'],
  smile: [-1, 1, 0, 'frown … grin'],
  blinkL: [0, 1, 0, 'eyelid'],
  blinkR: [0, 1, 0, 'eyelid'],
  eyeWide: [-1, 1, 0, 'squint … bugged'],
  gazeX: [-1, 1, 0, 'pupil x (+ = puppet left)'],
  gazeY: [-1, 1, 0, 'pupil y'],
  browL: [-1, 1, 0, 'brow down … up'],
  browR: [-1, 1, 0, 'brow down … up'],
  browTilt: [-1, 1, 0, 'sad … angry'],
  snout: [0, 1, 0, 'nose scrunch'],
  lift: [0, 1, 0, 'hop'],
  squash: [-1, 1, 0, 'squash … stretch'],
  leanX: [-1, 1, 0, 'side tilt'],
  leanZ: [-1, 1, 0, 'bow / rear back'],
  turn: [-1, 1, 0, 'yaw ±45°'],
  glow: [0, 1, 0, 'inner light'],
}
const EXTRA = {
  ding: { earL: [-1, 1, 0, 'handle waggle'], earR: [-1, 1, 0, 'handle waggle'], legFL: [0, 1, 0, 'leg lift'], legFR: [0, 1, 0, 'leg lift'], legBL: [0, 1, 0, 'leg lift'], legBR: [0, 1, 0, 'leg lift'] },
  yi: { lid: [0, 1, 0, 'lid open'], lidTilt: [-1, 1, 0, 'lid askew'], lidHop: [0, 1, 0, 'lid jumps'], knob: [-1, 1, 0, 'knob wobble'] },
}
const channelTable = (id) => Object.fromEntries(Object.entries({ ...COMMON, ...EXTRA[id] }).map(([k, [min, max, def, doc]]) => [k, { min, max, default: def, doc }]))

function makeStub(id) {
  return {
    id,
    name: id === 'ding' ? 'Ding (stub)' : 'Yi (stub)',
    async build(kit) {
      const ding = id === 'ding'
      const bronze = new kit.PatinaMaterial({ cavity: 0.75 })
      const dark = new THREE.MeshStandardMaterial({ color: '#070504', roughness: 1, metalness: 0 })
      const eyeMat = new THREE.MeshStandardMaterial({ color: '#d8c8a0', roughness: 0.5, metalness: 0.2 })
      const glowMat = new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ff9a40', emissiveIntensity: 0 })
      const box = (w, h, d, m = bronze) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)
      const at = (o, x, y, z) => (o.position.set(x, y, z), o)
      const object = new THREE.Group()
      const body = new THREE.Group() // pivot at the ground
      object.add(body)

      // proportions in mm
      const H = ding ? 1330 : 254, W = ding ? 1100 : 152, Dp = ding ? 790 : 114
      const base = ding ? 470 : 18 // bottom of the box body
      const top = ding ? 1080 : 160
      const bh = top - base
      const trunk = at(box(W, bh, Dp), 0, base + bh / 2, 0)
      body.add(trunk)
      const fz = Dp / 2 + (ding ? 4 : 1)
      const faceCY = base + bh * 0.52, fw = W * 0.62, fhh = bh * 0.62
      const plate = at(box(fw, fhh, ding ? 16 : 3), 0, faceCY, fz)
      body.add(plate)
      const s = ding ? 1 : 0.16 // feature scale
      const fzz = fz + 10 * s
      // eyes: white disc, pupil, lid
      const eyes = []
      for (const side of [1, -1]) {
        const g = at(new THREE.Group(), side * 150 * s, faceCY + 70 * s, fzz)
        const white = new THREE.Mesh(new THREE.SphereGeometry(55 * s, 20, 12), eyeMat)
        white.scale.z = 0.5
        const pupil = at(new THREE.Mesh(new THREE.SphereGeometry(22 * s, 16, 8), dark), 0, 0, 24 * s)
        const lid = at(box(120 * s, 120 * s, 30 * s), 0, 60 * s, 20 * s)
        const brow = at(box(150 * s, 26 * s, 30 * s), side * 0, 95 * s, 10 * s)
        g.add(white, pupil, lid, brow)
        body.add(g)
        eyes.push({ side, g, white, pupil, lid, brow })
      }
      const snout = at(box(70 * s, 90 * s, 50 * s), 0, faceCY - 10 * s, fzz + 10 * s)
      body.add(snout)
      const mouth = at(box(220 * s, 20 * s, 10 * s, glowMat), 0, faceCY - 110 * s, fzz - 2 * s)
      const jawPiece = at(box(240 * s, 40 * s, 30 * s), 0, faceCY - 135 * s, fzz + 6 * s)
      const corners = [1, -1].map((side) => {
        const c = at(box(40 * s, 22 * s, 30 * s), side * 130 * s, faceCY - 110 * s, fzz + 6 * s)
        body.add(c)
        return c
      })
      body.add(mouth, jawPiece)
      const light = new THREE.PointLight('#ffa050', 0, H * 1.2, 2)
      light.position.set(0, faceCY - 100 * s, fz + 60 * s)
      body.add(light)

      const extra = {}
      if (ding) {
        extra.legs = {}
        for (const [k, x, z] of [['legFL', 1, 1], ['legFR', -1, 1], ['legBL', 1, -1], ['legBR', -1, -1]]) {
          const l = at(new THREE.Mesh(new THREE.CylinderGeometry(70, 85, base, 16), bronze), x * W * 0.36, base / 2, z * Dp * 0.32)
          body.add(l)
          extra.legs[k] = l
        }
        extra.ears = {}
        for (const [k, x] of [['earL', 1], ['earR', -1]]) {
          const g = at(new THREE.Group(), x * W * 0.36, top, 0)
          const loop = at(new THREE.Mesh(new THREE.TorusGeometry(110, 32, 10, 24, Math.PI), bronze), 0, 30, 0)
          loop.rotation.y = Math.PI / 2
          g.add(loop)
          body.add(g)
          extra.ears[k] = g
        }
      } else {
        const hinge = at(new THREE.Group(), 0, top, -Dp / 2 - 4)
        const lidG = new THREE.Group()
        hinge.add(lidG)
        const roof = at(new THREE.Mesh(new THREE.ConeGeometry(W * 0.78, 70, 4, 1), bronze), 0, 35, Dp / 2 + 4)
        roof.rotation.y = Math.PI / 4
        roof.scale.z = Dp / W
        const knob = new THREE.Group()
        at(knob, 0, 70, Dp / 2 + 4)
        const k = at(new THREE.Mesh(new THREE.ConeGeometry(14, 26, 4), bronze), 0, 13, 0)
        knob.add(k)
        lidG.add(roof, knob)
        body.add(hinge)
        const inside = at(box(W * 0.9, 6, Dp * 0.9, glowMat), 0, top - 2, 0)
        body.add(inside)
        Object.assign(extra, { hinge, lidG, knob })
      }

      const channels = channelTable(id)
      const rest = { faceCY, mouthY: faceCY - 110 * s }
      const puppet = {
        id,
        object,
        info: {
          height: H,
          width: W,
          depth: Dp,
          face: { center: [0, faceCY, fz], width: fw, height: fhh },
          eyeLine: faceCY + 70 * s,
          mouth: [0, rest.mouthY, fz],
          top: [0, H, 0],
        },
        channels,
        materials: [bronze],
        setPose(pose = {}) {
          const v = {}
          for (const [k, c] of Object.entries(channels)) {
            const x = pose[k] ?? c.default
            v[k] = Math.min(c.max, Math.max(c.min, Number.isFinite(x) ? x : c.default))
          }
          // body
          const sq = 1 + 0.3 * v.squash
          body.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq))
          body.position.y = 0.25 * H * v.lift
          body.rotation.set(v.leanZ * 15 * D, v.turn * 45 * D, -v.leanX * 15 * D, 'YXZ')
          // face
          const open = v.jaw
          mouth.scale.set(0.7 + 0.35 * (v.mouthWide + 1), 1 + open * 7, 1)
          mouth.position.y = rest.mouthY - open * 70 * s
          jawPiece.position.y = faceCY - 135 * s - open * 140 * s
          for (const c of corners) c.position.y = rest.mouthY + v.smile * 45 * s - open * 40 * s
          glowMat.emissiveIntensity = 0.15 + v.glow * 3
          light.intensity = v.glow * 1.2 * (H * 0.35) ** 2
          for (const e of eyes) {
            const L = e.side > 0
            const blink = L ? v.blinkL : v.blinkR
            const w = 1 + 0.35 * v.eyeWide
            e.white.scale.set(w, w, 0.5)
            e.pupil.position.set(v.gazeX * 26 * s, v.gazeY * 22 * s, 24 * s)
            e.lid.scale.y = 0.05 + blink * 1.0
            e.lid.position.y = 60 * s * w - blink * 55 * s
            const b = L ? v.browL : v.browR
            e.brow.position.y = 95 * s + b * 40 * s + 10 * s * v.eyeWide
            e.brow.rotation.z = e.side * -v.browTilt * 25 * D
          }
          snout.scale.set(1 + v.snout * 0.4, 1 - v.snout * 0.35, 1 + v.snout * 0.4)
          if (ding) {
            for (const k of ['legFL', 'legFR', 'legBL', 'legBR']) extra.legs[k].position.y = base / 2 + v[k] * base * 0.35
            extra.ears.earL.rotation.z = -v.earL * 30 * D
            extra.ears.earR.rotation.z = v.earR * 30 * D
          } else {
            extra.lidG.rotation.set(-v.lid * 75 * D, 0, v.lidTilt * 25 * D)
            extra.lidG.position.y = v.lidHop * 90
            extra.knob.rotation.z = v.knob * 35 * D
          }
        },
        dispose() {
          object.traverse((o) => o.geometry?.dispose())
          for (const m of [bronze, dark, eyeMat, glowMat]) m.dispose()
        },
      }
      object.traverse((o) => {
        if (o.isMesh) o.castShadow = o.receiveShadow = true
      })
      puppet.setPose({})
      return puppet
    },
  }
}

export const STUB_PUPPETS = {
  ding: async () => ({ default: makeStub('ding') }),
  yi: async () => ({ default: makeStub('yi') }),
}
