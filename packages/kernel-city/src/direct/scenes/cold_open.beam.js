// cold_open helper: the Boot Lighthouse's beam, a scene-local prop for the
// 20 s opening (the city has the lighthouse but no beam). A shaft of warm
// gaslight from the lamp, turning once every PERIOD seconds, a pure function
// of t. Shown only on frames that call beam() (ctx.prop), so it can't leak
// elsewhere.
//
// The shaft is two nested open cones with a soft volumetric shader, not flat
// translucent surfaces: brightness falls off along the beam and toward its
// silhouette (where the eye looks through the least of the lit air), so it
// reads as light in wet air rather than as a glass cone with an end cap.
import * as THREE from 'three'

const LAMP = new THREE.Vector3(-182, 22.8, 168) // harbour.js: the lamp room
const PERIOD = 9
const LEN = 75 // short of the offshore camera (80+ m off), so it never sweeps through the lens

const VERT = /* glsl */ `
  uniform float uLen;
  varying float vS;
  varying float vEdge;
  void main() {
    vS = position.x / uLen; // 0 at the lamp .. 1 at the far end
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec3 n = normalize(normalMatrix * normal);
    vEdge = abs(dot(n, normalize(-mv.xyz) + 1e-6));
    gl_Position = projectionMatrix * mv;
  }
`
const FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uK;
  varying float vS;
  varying float vEdge;
  void main() {
    // bright at the lamp, gone before the end; soft toward the silhouette
    // (no pow(): pow(0, y) is undefined in GLSL and a NaN here would bloom
    // into black blocks across the frame)
    float a = 1.0 - clamp(vS, 0.0, 1.0);
    float along = a * a * smoothstep(0.0, 0.04, vS);
    float e = clamp(vEdge, 0.0, 1.0);
    float body = e * sqrt(e);
    gl_FragColor = vec4(uColor * clamp(uK * along * body, 0.0, 1.0), 1.0);
  }
`

export function beam(ctx, t) {
  const g = ctx.prop('cold_open.beam', () => {
    const root = new THREE.Group()
    const mk = (r, k) => {
      // a cone along +X with its apex at the lamp
      const geo = new THREE.ConeGeometry(r, LEN, 40, 1, true)
      geo.translate(0, -LEN / 2, 0)
      geo.rotateZ(Math.PI / 2)
      const m = new THREE.Mesh(
        geo,
        new THREE.ShaderMaterial({
          uniforms: { uLen: { value: LEN }, uColor: { value: new THREE.Color('#FFD89A') }, uK: { value: k } },
          vertexShader: VERT,
          fragmentShader: FRAG,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          toneMapped: false,
        }),
      )
      m.renderOrder = 5
      m.frustumCulled = false
      return m
    }
    // a wide soft spill and a narrower core
    root.add(mk(9, 0.16), mk(3.4, 0.34))
    root.position.copy(LAMP)
    return root
  })
  // a little below the horizon, so it rakes the water and the quay
  g.rotation.set(0, -((t / PERIOD) % 1) * Math.PI * 2 + 0.6, -0.045)
  return g
}
