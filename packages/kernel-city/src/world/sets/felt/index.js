// Felt & Thread: Kernel City as a handmade textile diorama. Stuffed felt
// houses with blanket-stitched edges, cross-stitched signs, quilted ground,
// a zipper for the privilege boundary, buttonholes for syscalls, and literal
// yarn for file descriptors. Soft studio daylight, fibre sheen, a little
// tilt-shift so it reads as a thing made by hand and photographed close.
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { V, M, Bins, Stitches, pin } from './kit.js'
import { fibreTexture, printsAtlas, LabelAtlas, denimTexture, woodTexture, plyTexture } from './tex.js'
import { buildHeights } from './heights.js'
import { buildBoundary } from './boundary.js'
import { buildKernel } from './kernel.js'
import { buildHarbour, buildBackdrop } from './harbour.js'

export const meta = {
  id: 'felt',
  name: 'Felt & Thread',
  pitch:
    'Kernel City sewn by hand: stuffed felt houses with blanket-stitched edges, cross-stitched signs, a quilt for ground. The privilege line is a zipper nobody opens; syscalls are buttonholes with a button riding a ribbon down; every open file is a strand of yarn you can follow, and the deleted log is a bleached house held together only by red tacking and fd 3\'s single pink yarn.',
  order: 18,
  legend: {
    'user space': 'A quilted plateau of light cotton prints; one stuffed felt house per process, PID cross-stitched over the door',
    boundary: 'A channel-quilted plum wall whose top edge is a closed brass zipper',
    syscall: 'Buttonhole gates with the number and name cross-stitched on the lintel; a big four-hole button rides two grosgrain ribbons down (the lift car)',
    kernel: 'Darker wool quilt below: the VFS a tufted pincushion crowned with a stuffed "/", the Inode Yard of little felt houses, Pip\'s /proc pocket wall, the signal post, the sched clock tower',
    hardware: 'An indigo denim sea in sashiko waves: nvme0 a barge carrying a spool wound to the brim, IRQ 42 a brass thimble bell, eth0 a felt sailboat, boot a cotton-reel lighthouse',
    'file descriptor': 'Real yarn from a process to what it holds: fd 3 is one pink strand from gabbyd\'s sill, through the write buttonhole, to the deleted house\'s door',
    signal: 'A felt telegram with a button seal (SIGHUP to 1312); the kill ticket from the machine at gate 62',
    'ring buffer': 'A closed loop of cross-stitched ribbon around two spools, threaded through an embroidery hoop where a needle stitches the newest line',
    inode: 'A felt house with a cross-stitched plaque: inode number and link count',
    'deleted / error / privilege': 'The one accent, basting red: the tacking that is all that holds inode 1835021 together, its LINKS 0, -28 ENOSPC, 100%, RING 0',
    'disk gauge': 'Tailor\'s tape: round the nvme0 spool (31G, 100%), and df\'s tape measure on the promenade',
    'page data': 'Thread wound on the disk spool; gabby.log.1 is the fat pink band',
  },
}

const C = {
  cream: '#F4ECDA', paper: '#FBF4E4', aida: '#F3EBDA', linen: '#E4DAC6',
  mustard: '#E0A33A', rust: '#C4623A', sage: '#93B184', moss: '#6E8F5E', olive: '#8C9A4E', rose: '#D98C8C', blush: '#E9B9A6', sky: '#86B4D3', plum: '#7A4E7A', lilac: '#B9A3CF',
  navyRoof: '#2B3A5E', plumRoof: '#6A3F62',
  street: '#8E8477', pave: '#DCCDB2', paveSeam: '#B59F80', seam: '#7A6352', seamDark: '#4A3A2E', glass: '#9CC3D9',
  wall: '#5B3B5A', wallThread: '#C9A9C6', zipTape: '#2B3A5E', brass: '#C9A04A', ribbon: '#E0A33A',
  gate: '#F1E6CF', gateThread: '#2B3A5E',
  kBase: '#22324F', kTeal: '#2F7F86', kNavy: '#2B3A5E', kSlate: '#4E6283', kSlateLt: '#7D93B2', kDeep: '#17243D', kSeam: '#8FC0BD',
  iA: '#8FB7B0', iB: '#97A9CC', iC: '#C7AE84', iD: '#7FA79F', bleach: '#F4F0E8',
  wood: '#D9B98E', woodDk: '#A97C52', spoolWood: '#CDA372', needle: '#B88A5C',
  hull: '#3A3F4F', indigoDk: '#243A5C',
  hill1: '#A9BE9C', hill2: '#9AAFB0', hill3: '#B9B8C9', cloud: '#FBF6EC',
  red: '#D2232A', // the reserved accent: deleted / error / privilege
  pink: '#F28DB5', // fd 3
}

export function make({ renderer, scene }) {
  const root = new THREE.Group()
  const HY = 12
  const KY = 3
  const anim = []

  // ------------------------------------------------ materials
  const fibre = fibreTexture()
  fibre.repeat.set(2, 2)
  const coarse = fibreTexture(256, 5)
  const coarseP = coarse.clone()
  coarseP.needsUpdate = true
  coarseP.repeat.set(22, 22)
  const PR = printsAtlas()
  const A = new LabelAtlas(4096, 4096)
  const denim = denimTexture()
  const wood = woodTexture()
  const ply = plyTexture()
  const sheen = new THREE.Color(0.72, 0.72, 0.72)
  const mats = {
    felt: new THREE.MeshPhysicalMaterial({ vertexColors: true, map: fibre, bumpMap: coarse, bumpScale: 2.6, roughness: 0.92, sheen: 1, sheenRoughness: 0.35, sheenColor: sheen, envMapIntensity: 0.35 }),
    prints: new THREE.MeshPhysicalMaterial({ vertexColors: true, map: PR.tex, bumpMap: coarseP, bumpScale: 0.6, roughness: 0.95, sheen: 1, sheenRoughness: 0.45, sheenColor: new THREE.Color(0.32, 0.32, 0.32), envMapIntensity: 0.3 }),
    thread: new THREE.MeshStandardMaterial({ roughness: 0.55, envMapIntensity: 0.4 }),
    wood: new THREE.MeshStandardMaterial({ vertexColors: true, map: wood, roughness: 0.62, envMapIntensity: 0.5 }),
    metal: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 1, roughness: 0.3, envMapIntensity: 1.1 }),
    button: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 0.7 }),
    glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
    labels: new THREE.MeshStandardMaterial({ map: A.tex, roughness: 0.9, envMapIntensity: 0.3, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide }),
    denim: new THREE.MeshStandardMaterial({ map: denim, roughness: 0.95, envMapIntensity: 0.3, bumpMap: denim, bumpScale: 1.2 }),
  }
  // fibre fuzz: felt catches light at grazing angles, so silhouettes get a soft halo
  const fuzz = (m, k) => {
    m.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        float fz = pow(1.0 - saturate(abs(dot(normal, normalize(vViewPosition)))), 2.5);
        reflectedLight.indirectDiffuse += diffuseColor.rgb * fz * ${k.toFixed(2)};`,
      )
    }
    m.customProgramCacheKey = () => 'fuzz' + k
  }
  fuzz(mats.felt, 0.42)
  fuzz(mats.prints, 0.12)
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture

  const B = new Bins()
  const S = new Stitches()
  const ctx = { B, S, A, PR, C, HY, KY, root, anim, mats }

  buildHeights(ctx)
  buildBoundary(ctx)
  buildKernel(ctx)
  buildHarbour(ctx)
  buildBackdrop(ctx)

  // fd 3's washing-line pins over the Inode Yard
  const linePins = [V(12.5, KY, -2), V(12.5, KY, 7.3), V(12.6, KY, 15.2)]
  const PL = 5.8
  for (const p of linePins) pin(B, M(p.x, p.y, p.z), { len: PL, head: 0.36, headColor: C.pink })

  B.build(mats, root, { shadows: { glow: { cast: false, receive: false }, labels: { cast: false, receive: true } } })
  root.add(S.build(mats.thread))
  A.tex.needsUpdate = true

  // ------------------------------------------------ yarn: fd 3 (pink), plus Dee's fds 0-2 to the read gate
  const yarns = []
  const yarn = (pts, radius, color, sway) => {
    const map = ply.clone()
    map.needsUpdate = true
    const mat = new THREE.MeshStandardMaterial({ color, map, roughness: 0.85, bumpMap: map, bumpScale: 3, envMapIntensity: 0.3 })
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat)
    mesh.castShadow = true
    root.add(mesh)
    const y = { pts, radius, mesh, sway, map }
    yarns.push(y)
    return y
  }
  const ys = ctx.yarnStart
  const dk = ctx.deletedKnob
  // fd 3: down Daemon Row, through the write buttonhole, over the wall lip, then
  // slung like a washing line over the Inode Yard on three dressmaker's pins
  const top = (p, dy = 0) => V(p.x, KY + PL - 0.2 + dy, p.z)
  const pinkPts = [
    ys,
    V(ys.x + 0.4, ys.y - 2.0, ys.z + 3),
    V(8.4, HY + 4.4, -40),
    V(9.5, HY + 3.9, -31),
    V(10, HY + 3.1, -24.4),
    V(10.05, HY + 2.3, -23.2),
    V(9.4, HY + 1.2, -21.7),
    V(8.6, HY + 0.72, -20.6),
    V(8.4, HY + 0.2, -19.3),
    V(8.6, HY - 0.6, -18.7),
    V(10.4, KY + 7.6, -10.5),
    top(linePins[0]),
    V(12.5, KY + PL - 0.5, 2.6),
    top(linePins[1]),
    V(12.55, KY + PL - 0.45, 11.3),
    top(linePins[2]),
    V(14.0, KY + 3.6, 15.0),
    V(dk.x - 0.35, dk.y + 0.25, dk.z + 0.45),
    dk,
  ]
  const swayW = pinkPts.map((_, i) => [0, 0.6, 1, 0.5, 0, 0, 0, 0, 0, 0, 0.4, 0, 0.3, 0, 0.3, 0, 0.15, 0, 0][i] || 0)
  yarn(pinkPts, 0.12, C.pink, swayW)
  // gabbyd's fd 1 (cream) to the write gate, alongside
  const f1 = ctx.fd1Start
  yarn([f1, V(f1.x + 0.3, f1.y - 2.1, f1.z + 3), V(7.9, HY + 4.1, -40), V(9.0, HY + 3.6, -31), V(9.5, HY + 2.8, -24.4), V(9.55, HY + 2.1, -23.2), V(9.6, HY + 1.6, -22.5)], 0.07, '#F1E6CF', [0, 0.6, 1, 0.5, 0, 0, 0])
  // Dee's fds 0, 1, 2 (cream, sky, sage) across the street to the read buttonhole
  ctx.deeFds.forEach((p, i) => {
    const o = (i - 1) * 0.28
    yarn([p, V(p.x + 0.2, p.y - 0.9, p.z + 2.6), V(26.5 + o, HY + 4.0 + o * 0.5, -41), V(28.6 + o, HY + 3.4, -32), V(29.7 + o, HY + 2.9, -25.5), V(29.9 + o, HY + 2.5, -23.2), V(29.9 + o, HY + 2.0, -22.4)], 0.06, [C.cream, C.sky, C.sage][i], [0, 0.4, 1, 0.8, 0.2, 0, 0])
  })

  const rebuildYarn = (y, t) => {
    const pts = y.pts.map((p, i) => {
      const w = y.sway[i] || 0
      return V(p.x + Math.sin(t * 0.9 + i) * 0.18 * w, p.y + Math.sin(t * 0.7 + i * 1.7) * 0.22 * w, p.z)
    })
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
    const L = curve.getLength()
    const g = new THREE.TubeGeometry(curve, Math.ceil(L * 3), y.radius, 8, false)
    y.mesh.geometry.dispose()
    y.mesh.geometry = g
    y.map.repeat.set(L / (y.radius * 9), 1)
  }

  // ------------------------------------------------ gabbyd's chimney: a curl of diary ribbon
  const ribN = 40
  const ribG = new THREE.PlaneGeometry(0.55, 8, 1, ribN)
  ribG.setAttribute('color', new THREE.Float32BufferAttribute(new Array(ribG.attributes.position.count * 3).fill(1), 3))
  const ribMat = new THREE.MeshPhysicalMaterial({ color: '#FBF2DE', map: fibre, roughness: 0.9, sheen: 1, sheenColor: sheen, side: THREE.DoubleSide })
  const rib = new THREE.Mesh(ribG, ribMat)
  rib.castShadow = true
  const base = ribG.attributes.position.array.slice()
  root.add(rib)
  const ct = ctx.chimneyTop
  rib.position.copy(ct)
  anim.push((t) => {
    const p = ribG.attributes.position
    for (let i = 0; i < p.count; i++) {
      const bx = base[i * 3]
      const by = base[i * 3 + 1] + 4 // 0..8 up the ribbon
      const u = by / 8
      const x = Math.sin(by * 0.75 - t * 1.6) * 0.9 * u + by * 0.35 * u
      const z = Math.cos(by * 0.6 - t * 1.2) * 0.6 * u
      p.setXYZ(i, x + bx * Math.cos(by * 0.4), by, z + bx * Math.sin(by * 0.4))
    }
    p.needsUpdate = true
    ribG.computeVertexNormals()
  })

  // ------------------------------------------------ light
  // late-afternoon worktable light: a low warm key raking across the stitches,
  // a cool bounce from the window side, and a warm desk lamp just out of frame
  const hemi = new THREE.HemisphereLight('#E4ECF4', '#7A6656', 0.62)
  root.add(hemi)
  const sun = new THREE.DirectionalLight('#FFDDB0', 4.0)
  sun.position.set(-110, 60, 70)
  sun.target.position.set(0, 0, -12)
  sun.castShadow = true
  sun.shadow.mapSize.set(4096, 4096)
  const sc = sun.shadow.camera
  sc.left = -100
  sc.right = 100
  sc.top = 100
  sc.bottom = -100
  sc.near = 10
  sc.far = 400
  sun.shadow.bias = -0.0003
  sun.shadow.normalBias = 0.04
  sun.shadow.radius = 3
  root.add(sun, sun.target)
  const fill = new THREE.DirectionalLight('#C6D6EE', 0.7)
  fill.position.set(90, 45, 40)
  root.add(fill)
  const lamp = new THREE.SpotLight('#FFC27A', 1.6, 0, 0.42, 0.85, 0)
  lamp.position.set(70, 62, 70)
  lamp.target.position.set(12, KY, 8)
  root.add(lamp, lamp.target)

  // ------------------------------------------------ post: tilt-shift blur, a little warmth and vignette
  const size = renderer.getDrawingBufferSize(new THREE.Vector2())
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 })
  const composer = new EffectComposer(renderer, rt)
  composer.setPixelRatio(1)
  composer.setSize(size.x, size.y)
  composer.addPass(new RenderPass(scene, null))
  const tilt = (dir) =>
    new ShaderPass({
      uniforms: { tDiffuse: { value: null }, d: { value: new THREE.Vector2() }, amt: { value: 1 }, focus: { value: 0.47 }, band: { value: 0.2 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 d; uniform float amt, focus, band; varying vec2 vUv;
        void main(){
          float k = smoothstep(band, band + 0.32, abs(vUv.y - focus)) * amt;
          vec4 s = texture2D(tDiffuse, vUv) * 0.2270270270;
          vec2 o1 = d * 1.3846153846 * k; vec2 o2 = d * 3.2307692308 * k;
          s += texture2D(tDiffuse, vUv + o1) * 0.3162162162; s += texture2D(tDiffuse, vUv - o1) * 0.3162162162;
          s += texture2D(tDiffuse, vUv + o2) * 0.0702702703; s += texture2D(tDiffuse, vUv - o2) * 0.0702702703;
          ${dir === 'v' ? 'vec2 q = vUv - 0.5; float vig = 1.0 - dot(q, q) * 0.55; s.rgb *= vig; s.rgb *= vec3(1.02, 1.0, 0.97);' : ''}
          gl_FragColor = s;
        }`,
    })
  const th = tilt('h')
  const tv = tilt('v')
  composer.addPass(th)
  composer.addPass(tv)
  composer.addPass(new OutputPass())
  const setD = (w, h) => {
    const s = h / 720
    th.uniforms.d.value.set((1.6 * s) / w, 0)
    tv.uniforms.d.value.set(0, (1.6 * s) / h)
  }
  setD(size.x, size.y)

  const skyC = document.createElement('canvas')
  skyC.width = 4
  skyC.height = 256
  const sg = skyC.getContext('2d')
  const grd = sg.createLinearGradient(0, 0, 0, 256)
  grd.addColorStop(0, '#B9CCCF')
  grd.addColorStop(0.55, '#E2DCCB')
  grd.addColorStop(1, '#ECE2CE')
  sg.fillStyle = grd
  sg.fillRect(0, 0, 4, 256)
  const sky = new THREE.CanvasTexture(skyC)
  sky.colorSpace = THREE.SRGBColorSpace

  const shots = {
    wide: { pos: [26, 58, 118], target: [-2, 4, -8], fov: 38, focus: 0.5, blur: 2.2 },
    heights: { pos: [15.0, HY + 3.0, -21], target: [13, HY + 4.0, -52], fov: 50, focus: 0.5, blur: 0.9 },
    boundary: { pos: [2.5, KY + 5.2, -10], target: [13, KY + 9.6, -20], fov: 52, focus: 0.5, blur: 1.0 },
    kernel: { pos: [-5, KY + 24, 41], target: [2, KY + 1, 2], fov: 42, focus: 0.5, blur: 1.8 },
    harbour: { pos: [-6, 17, 94], target: [-19, 6, 50], fov: 50, focus: 0.45, blur: 1.4 },
    props: { pos: [15.5, HY + 1.75, -21.2], target: [13.75, HY + 1.75, -25.6], fov: 47, focus: 0.47, blur: 0.6 },
    hero: { pos: [18.5, KY + 12, 35], target: [15.2, KY + 1.4, 12.5], fov: 38, focus: 0.52, blur: 1.6 },
  }
  const tiltFor = (cam) => {
    for (const k in shots) {
      const p = shots[k].pos
      if (Math.abs(cam.position.x - p[0]) + Math.abs(cam.position.y - p[1]) + Math.abs(cam.position.z - p[2]) < 0.05) return shots[k]
    }
    return { focus: 0.47, blur: 1 }
  }

  return {
    root,
    env: {
      background: sky,
      fog: new THREE.Fog('#E6DCC8', 330, 900),
      toneMapping: THREE.ACESFilmicToneMapping,
      exposure: 0.95,
      shadows: true,
    },
    shots,
    stands: [{ pos: [13.2, HY + 0.62, -27.0], facing: 0 }],
    update(t) {
      for (const f of anim) f(t)
      for (const y of yarns) rebuildYarn(y, t)
    },
    render(r, s, camera) {
      const tf = tiltFor(camera)
      for (const p of [th, tv]) {
        p.uniforms.focus.value = tf.focus
        p.uniforms.amt.value = tf.blur
      }
      composer.passes[0].camera = camera
      composer.passes[0].scene = s
      composer.render()
    },
    resize(w, h) {
      composer.setSize(w, h)
      setD(w, h)
    },
  }
}
