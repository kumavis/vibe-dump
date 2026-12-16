// MOTHERBOARD TOWN, the film city: the director's own props on the board.
//
//   K.onSync(boardProps(scene))   (board/city.js)
//
// The director (direct/kit.js and the scenes) makes its props in the default
// film's language: cream cards and slips with navy type, pink and cream
// tapes, brass picture lamps, enamel-green and brass trim. On the board most
// of that already reads right: a card is a printed slip, an errno slip is a
// QC reject ticket, a tape is component carrier tape. What clashes is the
// clockwork metalwork and enamel, so this pass recolours only those inks to
// their board partners and leaves everything else exactly as the director
// made it:
//
//   brass / gold        -> ENIG gold
//   enamel green        -> solder-mask green
//   pink (paper accent) -> stays (red is the accent: deleted, error, privilege)
//
// Same mechanics as Text Mode's tm/props.js: each material under
// 'director-props' is visited once and patched in onBeforeCompile (cache key
// prefix boardProps1|). A colour within RADIUS of a table entry (in sRGB) is
// replaced, others pass through. The kit rewrites material.map / .color /
// .opacity every frame; none of that is touched. Vertex-coloured and cast
// materials are skipped. Deterministic: no clock, no state beyond the set of
// patched materials.
import * as THREE from 'three'

const MAP = [
  ['#C8963E', '#D9A54C'], // brass -> ENIG gold
  ['#E6C27A', '#E7B25A'], // gold
  ['#B58A3A', '#D9A54C'], // dark brass
  ['#163A2E', '#18603B'], // enamel green -> mask green
  ['#2E5A44', '#2D7A4E'], // light enamel
]
const RADIUS = 0.06 // squared sRGB distance
const N = MAP.length
const FROM = MAP.map(([h]) => new THREE.Color(h).convertLinearToSRGB())
const TO = MAP.map(([, h]) => new THREE.Color(h).convertLinearToSRGB())
const U = { uFromB: { value: FROM }, uToB: { value: TO } }

const SWAP = /* glsl */ `
  { vec3 lc = max(diffuseColor.rgb, vec3(0.0));
    vec3 sc = mix(lc * 12.92, 1.055 * pow(lc, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), lc));
    float bd = ${RADIUS.toFixed(3)}; vec3 o = sc;
    for (int i = 0; i < ${N}; i++) { vec3 d = sc - uFromB[i]; float e = dot(d, d); if (e < bd) { bd = e; o = uToB[i] + (sc - uFromB[i]) * 0.5; } }
    diffuseColor.rgb = mix(o / 12.92, pow((o + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), o)); }`

function patch(m) {
  const prev = m.onBeforeCompile
  m.onBeforeCompile = (sh, r) => {
    prev?.call(m, sh, r)
    sh.uniforms.uFromB = U.uFromB
    sh.uniforms.uToB = U.uToB
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform vec3 uFromB[${N}];\nuniform vec3 uToB[${N}];`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${SWAP}`)
  }
  const key = m.customProgramCacheKey?.bind(m)
  m.customProgramCacheKey = () => `boardProps1|${key ? key() : ''}`
  m.needsUpdate = true
}

export function boardProps(scene) {
  const seen = new WeakSet()
  let props = null
  const visit = (o) => {
    if (!(o.isMesh || o.isSprite)) return
    const list = Array.isArray(o.material) ? o.material : [o.material]
    for (const m of list) {
      if (!m || seen.has(m)) continue
      seen.add(m)
      if (m.vertexColors || m.isShaderMaterial || !m.color) continue
      patch(m)
    }
  }
  return () => {
    props ||= scene.getObjectByName('director-props')
    if (props) props.traverse(visit)
  }
}
