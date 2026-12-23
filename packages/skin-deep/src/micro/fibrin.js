// A thin optical section of the clot. Shared jittered junctions connect
// bent tubes across the field, including when the camera pans between tiles.
// Spacing and slab depth are illustrative. Diameter comes from anatomy.js.
import { CylinderGeometry, InstancedBufferGeometry, Mesh, ShaderMaterial, Vector2, Vector4 } from 'three'
import { HASH_GLSL, glf } from '../core/glsl/hash.glsl.js'
import { val } from '../data/anatomy.js'
import { gl, glHe } from './colors.js'
import { CORE_CHUNKS } from './material.js'

const STEP = 0.007
const LIMITS = [16, 24, 32]

export function fibrinPatch(vp, micro, tier) {
  // Both exposed block ends and the movable section can cut through a plug.
  const limit = LIMITS[tier]
  const reach = Math.max(0.12, STEP * limit * 0.8)
  if (vp.H >= reach || vp.mmPerPx >= 0.0005) return null
  let best = 0.35
  let patch = null
  for (let axis = 0; axis < 2; axis++) {
    const facing = Math.abs(vp.dir[axis])
    if (facing <= best) continue
    const sign = vp.dir[axis] < 0 ? 1 : -1
    const pos = sign > 0 && micro?.axis === 'xy'[axis] ? micro.pos : -5 * sign
    if ((pos - vp.camera.position.getComponent(axis)) * sign <= 0 || Math.abs(vp.target[axis] - pos) > vp.H) continue
    const rows = Math.min(limit, Math.ceil(vp.H / STEP) + 6)
    const cols = Math.min(limit * 2, Math.ceil(vp.H * vp.camera.aspect / (STEP * facing)) + 6)
    patch = { axis, pos, sign, rows, cols, reach, u: vp.target[1 - axis], z: vp.target[2] }
    best = facing
  }
  return patch
}

const VS = /* glsl */ `
uniform vec4 uFace; // axis, coordinate, inward sign, height threshold
uniform vec4 uPatch; // centre, columns, rows
uniform float uMinDiameter;
varying vec3 vFace;
varying vec3 vN;
varying float vWeight;

vec3 junction(ivec2 id) {
  vec3 h = vec3(sd_pcg3d(uvec3(id, 0xFA12u)) >> 8u) / 16777216.0;
  return vec3((vec2(id) + 0.94 * (h.xy - 0.5)) * ${glf(STEP)}, 0.0003 + 0.0034 * h.z);
}

// Fork at the middle ring of a backbone, away from the end junctions.
vec3 forkAt(ivec2 id) {
  ivec2 up = ivec2(0, 1);
  vec3 a = junction(id);
  vec3 b = junction(id + up);
  vec2 ta = 0.5 * (b.xy - junction(id - up).xy);
  vec2 tb = 0.5 * (junction(id + 2 * up).xy - a.xy);
  return 0.5 * (a+b) + vec3(0.125 * (ta-tb), 0.0);
}

void main() {
  int cols = int(uPatch.z);
  int node = gl_InstanceID / 3;
  int branch = gl_InstanceID % 3;
  ivec2 id = ivec2(floor(uPatch.xy / ${glf(STEP)} - 0.5 * uPatch.zw))
           + ivec2(node % cols, node / cols);
  vec3 h = vec3(sd_pcg3d(uvec3(id, 0xFA15u + uint(branch))) >> 8u) / 16777216.0;
  int offset = int(floor(h.x * 3.0)) - 1;
  vec3 a = branch == 2 ? forkAt(id) : junction(id);
  // A continuous, gently meandering backbone with short cross-links
  // and longer oblique branches. Each link shares both endpoints.
  ivec2 stepTo = branch == 0 ? ivec2(0, 1) :
    (branch == 1 ? ivec2(1, offset) : ivec2(2, h.x < 0.5 ? -1 : 1));
  vec3 b = branch == 1 ? forkAt(id + stepTo) : junction(id + stepTo);
  vec3 d = b-a;
  vec3 bend = vec3(-d.y,d.x,0.0) * (h.y - 0.5);
  vec3 ta = d + 0.82 * bend;
  vec3 tb = d - 0.42 * bend;
  if (branch == 0) {
    ta.xy = 0.5 * (b.xy - junction(id - stepTo).xy);
    tb.xy = 0.5 * (junction(id + 2 * stepTo).xy - a.xy);
  }
  float t = position.y + 0.5;
  vec3 q = 3.0*d - 2.0*ta - tb;
  vec3 r = ta + tb - 2.0*d;
  vec3 c = a + t * (ta + t * (q + t*r));
  vec3 tangent = normalize(ta + t * (2.0*q + 3.0*t*r));
  vec3 side = normalize(cross(tangent, vec3(0,0,1)));
  float orientation = uFace.x < 0.5 ? uFace.z : -uFace.z;
  vec3 radial = position.x * side + orientation * position.z * cross(side, tangent);
  float diameter = ${glf(val('fibrinFibreUm') / 1000)} * (0.65 + 0.70 * h.z);
  float width = max(diameter, uMinDiameter);
  vec3 p = c + 0.5 * width * radial;
  vec3 inward = uFace.x < 0.5 ? vec3(uFace.z,0,0) : vec3(0,uFace.z,0);
  vec3 world = (uFace.x < 0.5 ? vec3(0,p.xy) : vec3(p.x,0,p.y))
             + inward * (uFace.z * uFace.y + p.z);
  vec3 n = vec3(radial.xy, radial.z * uFace.z);
  vN = mat3(viewMatrix) * (uFace.x < 0.5 ? n.zxy : n.xzy);
  vec3 ray = world - cameraPosition;
  // Preserve perspective and depth ordering in the slab. Compress only
  // depth along the eye ray to resolve against the opaque cut face.
  vFace = world - ray * (p.z / max(0.0001, dot(ray, inward)));
  float edge = max(abs(c.x-uPatch.x) / uPatch.z, abs(c.y-uPatch.y) / uPatch.w);
  vWeight = (diameter / width) * (1.0-smoothstep(0.34,0.47,edge / ${glf(STEP)}))
          * (1.0 - 0.75 * smoothstep(0.0003,0.004,c.z));
  if (branch == 2) vWeight *= 0.56;
  vec3 displayPos = vFace - normalize(ray) * (0.00045 - 0.1 * p.z);
  gl_Position = projectionMatrix * viewMatrix * vec4(displayPos,1.0);
}
`

const FS = /* glsl */ `
uniform vec2 uLower;
uniform vec4 uFace;
varying vec3 vFace;
varying vec3 vN;
varying float vWeight;
void main() {
  if (any(lessThan(vFace.xy,uLower-0.00001)) || any(greaterThan(vFace.xy,vec2(5.00001)))) discard;
  if (sd_woundFill(vFace, sd_sampleZones(vFace.xy)) != SD_FILL_CLOT) discard;
  float alpha = vWeight * (1.0-smoothstep(0.65,1.0,uViewH / uFace.w))
                      * (1.0-smoothstep(0.0002,0.0005,uMmPerPx));
  vec3 n = normalize(vN);
  vec3 dye = uPalette == 1 ? ${glHe('collagen')} : ${gl('fibrinBase')};
  float light = max(0.0,dot(n,vec3(-0.4,0.5,0.76)));
  gl_FragColor = vec4(dye * (0.38 + 0.6 * light) + 0.19 * pow(light,8.0), (uPalette == 1 ? 0.94 : 0.78) * alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

export function createFibrin(ctx) {
  const lower = new Vector2()
  const face = new Vector4()
  const patch = new Vector4()
  const mat = new ShaderMaterial({
    name: 'sdm-fibrin',
    uniforms: { ...ctx.uniforms, uMinDiameter: { value: 0 }, uLower: { value: lower }, uFace: { value: face }, uPatch: { value: patch } },
    vertexShader: HASH_GLSL + VS,
    fragmentShader: [...CORE_CHUNKS, FS].join('\n'),
    transparent: true,
    depthWrite: false,
  })
  const geo = new InstancedBufferGeometry()
  const tube = new CylinderGeometry(1, 1, 1, ctx.tier ? 5 : 3, ctx.tier ? 6 : 4, true)
  geo.setIndex(tube.index)
  geo.setAttribute('position', tube.attributes.position)
  geo.instanceCount = 0
  const mesh = new Mesh(geo, mat)
  mesh.name = 'micro-fibrin'
  mesh.frustumCulled = false
  mesh.onBeforeRender = (_, scene, camera) => {
    const { main, magnifier } = ctx.viewports
    const vp = camera === main.camera ? main : magnifier
    const p = !ctx.uniforms.uGlass.value && ctx.state?.wound && fibrinPatch(vp, ctx.display.microtome, ctx.tier)
    geo.instanceCount = p ? 3 * p.cols * p.rows : 0
    if (!p) return
    const cut = ctx.display.microtome
    lower.set(cut?.axis === 'x' ? cut.pos : -5, cut?.axis === 'y' ? cut.pos : -5)
    // Ensure the projected polygon covers one device pixel even without MSAA.
    // vWeight compensates for this expansion in the subpixel regime.
    mat.uniforms.uMinDiameter.value = (ctx.tier ? 1.12 : 1.4) * vp.mmPerPx / (vp.pixelRatio || 1)
    face.set(p.axis, p.pos, p.sign, p.reach)
    patch.set(p.u, p.z, p.cols, p.rows)
    mat.uniformsNeedUpdate = true
  }
  ctx.scene.add(mesh)
}
