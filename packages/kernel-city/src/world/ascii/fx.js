// Typeset puppets: small effects.
//
//   ditherText(text, ink, cell) -> { mesh, fade(u) }   a camera-facing line of
//       console cells (Gabby's -28 skip) that fades by an ordered 4x4 Bayer
//       dither instead of alpha, so it stays pure palette red to the last cell
import * as THREE from 'three'
import { atlas, GI, NSPR } from './wrap.js'
import { PAL } from './glyph.js'

export function ditherText(text, ink = 'R', cell = 0.05) {
  const chars = [...text]
  const n = chars.length
  const g = new THREE.BufferGeometry()
  const corner = []
  const gi = []
  const idx = []
  const C = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
  chars.forEach((ch, i) => {
    for (const c of C) {
      corner.push(c[0] * 0.5 + i - (n - 1) / 2, c[1], c[0])
      gi.push(GI[ch] ?? 0)
    }
    idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3)
  })
  g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 12), 3))
  g.setAttribute('corner', new THREE.Float32BufferAttribute(corner, 3))
  g.setAttribute('gi', new THREE.Float32BufferAttribute(gi, 1))
  g.setIndex(idx)
  const mat = new THREE.ShaderMaterial({
    uniforms: { atlas: { value: atlas() }, n: { value: NSPR }, uFade: { value: 1 }, uCell: { value: cell }, uInk: { value: PAL[ink].clone() } },
    vertexShader: /* glsl */ `
      attribute vec3 corner; attribute float gi;
      uniform float n; uniform float uCell;
      varying vec2 vUv;
      void main() {
        vUv = vec2((gi + corner.z * 0.5 + 0.5) / n, corner.y * 0.5 + 0.5);
        vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        mv.xy += vec2(corner.x * uCell, corner.y * uCell);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D atlas; uniform float uFade; uniform vec3 uInk; varying vec2 vUv;
      float bayer(vec2 p) {
        ivec2 q = ivec2(mod(p, 4.0));
        int i = q.x + q.y * 4;
        float m[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
        return (m[i] + 0.5) / 16.0;
      }
      void main() {
        if (texture2D(atlas, vUv).a < 0.5) discard;
        if (bayer(gl_FragCoord.xy) > uFade) discard;
        gl_FragColor = vec4(uInk, 1.0);
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new THREE.Mesh(g, mat)
  mesh.frustumCulled = false
  Object.assign(mesh.userData, { ascii: true, noBake: true, noMeasure: true })
  return { mesh, fade: (u) => (mat.uniforms.uFade.value = u) }
}
