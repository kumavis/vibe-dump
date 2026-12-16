// Typeset puppets: the figure's materials. Every glyph piece of one figure
// shares ONE material (and its face a second, unlit one); each figure gets
// its own clone so it can take its own mood:
//
//   uMood.x  night / interior: every colour swaps toward its dim VGA partner
//            (the `color2` vertex colour, glyph.js DIM)
//   uMood.y  kernel: the cast's kernelize() look, a dark-cyan tint (Pip, the
//            operators, the clerk, the watchman live down there)
//   uMood.z  dim: 1 - gain (0 = full). The Text Mode city (?world=textmode)
//            sets gain 0.86 so the cast's whites sit under the CRT post's
//            bloom threshold (0.92): the city's type glows, the figures read solid
//
// The lit material shades each wall by a FIXED WORLD key light above-left
// (uKey), in three flat steps, so a turning figure keeps one lighting (a
// camera-relative light would swim). Colours are emitted, never tone mapped:
// the VGA palette lands on screen as itself.
//
//   makeMood()          -> { lit, flat, tex(map, opts), uniforms, set({ night, kernel }) }
//   glowMat(k)          shared: colour pushed over 1, for the CRT post's bloom
import * as THREE from 'three'

export const KEY = new THREE.Vector3(-0.45, 0.8, 0.4).normalize()

function patch(m, U, { lit, tex = false, backFlip = false }) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uMood = U.uMood
    sh.uniforms.uKey = U.uKey
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nuniform vec3 uMood;\nuniform vec3 uKey;\n${tex ? '' : 'attribute vec3 color2;'}`)
    if (!tex) {
      sh.vertexShader = sh.vertexShader.replace(
        '#include <color_vertex>',
        `#include <color_vertex>
#ifdef USE_COLOR
  vec3 cc = mix(color.rgb, color2, uMood.x);
  ${
    lit
      ? `vec3 nn = normal;
  #ifdef USE_INSTANCING
  nn = mat3(instanceMatrix) * nn;
  #endif
  vec3 nW = normalize(mat3(modelMatrix) * nn);
  float kl = dot(nW, uKey);
  cc *= kl > 0.3 ? 1.0 : (kl > -0.3 ? 0.8 : 0.62);`
      : ''
  }
  cc = mix(cc, cc * vec3(0.38, 0.9, 0.86) + vec3(0.0, 0.03, 0.035), uMood.y);
  vColor.rgb = cc * (1.0 - uMood.z);
#endif`,
      )
    } else {
      // textured cards: dim by the night swap's average, tint like the rest
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uMood;')
        .replace(
          '#include <map_fragment>',
          backFlip
            ? `#ifdef USE_MAP
  vec2 fuv = gl_FrontFacing ? vMapUv : vec2(vMapUv.x, 1.0 - vMapUv.y);
  vec4 sampledDiffuseColor = texture2D( map, fuv );
  diffuseColor *= sampledDiffuseColor;
#endif
  diffuseColor.rgb *= mix(1.0, 0.66, uMood.x);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.38, 0.9, 0.86) + vec3(0.0, 0.03, 0.035), uMood.y);
  diffuseColor.rgb *= 1.0 - uMood.z;`
            : `#include <map_fragment>
  diffuseColor.rgb *= mix(1.0, 0.66, uMood.x);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.38, 0.9, 0.86) + vec3(0.0, 0.03, 0.035), uMood.y);
  diffuseColor.rgb *= 1.0 - uMood.z;`,
        )
    }
  }
  m.customProgramCacheKey = () => `asciiMood|${lit ? 'lit' : 'flat'}|${tex ? 'tex' : 'vc'}|${backFlip ? 'bf' : ''}`
  return m
}

export function makeMood() {
  const U = { uMood: { value: new THREE.Vector3() }, uKey: { value: KEY.clone() } }
  const lit = patch(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), U, { lit: true })
  const flat = patch(new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), U, { lit: false })
  return {
    uniforms: U,
    lit,
    flat,
    // a textured card on this figure's mood (tickets, tapes, pages)
    tex(map, { side = THREE.FrontSide, backFlip = false, transparent = false, alphaTest = 0 } = {}) {
      return patch(new THREE.MeshBasicMaterial({ map, side, transparent, alphaTest, toneMapped: false }), U, { lit: false, tex: true, backFlip })
    },
    set({ night = 0, kernel = 0, gain = 1 } = {}) {
      U.uMood.value.set(night, kernel, 1 - gain)
    },
  }
}

const _glow = new Map()
export function glowMat(k = 2.2) {
  if (!_glow.has(k)) {
    const m = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
    m.color.setScalar(k)
    _glow.set(k, m)
  }
  return _glow.get(k)
}
