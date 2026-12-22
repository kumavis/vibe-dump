// src/core/renderer.js — WP1. WebGLRenderer, scene, lights, RoomEnvironment PMREM, tone mapping, background,
// the two viewports (main + magnifier picture-in-picture, §1.2 / §5.6), cached hair shadows, context loss
// (§5.7), the boot warm-up (§5.2 step 6) and a debug-only fallback scene.
//
// The debug fallback (enabled when no builder added any drawable to the scene, or with ?debug=core) draws the
// 10 mm block from core/layers.js alone: side faces banded by the true layer stack, the relief surface, the
// block wireframe and the baseline layer boundary planes (seen in Glass mode). It exists so the core can be
// tested while the anatomy packages are stubs; it is not the product's rendering.

import {
  Fog,
  WebGLRenderer, Scene, Color, CanvasTexture, SRGBColorSpace, PMREMGenerator, HemisphereLight, DirectionalLight,
  AgXToneMapping, ACESFilmicToneMapping, CustomToneMapping, ShaderChunk, PCFSoftShadowMap, Group, Mesh, BufferGeometry, Float32BufferAttribute,
  MeshStandardMaterial, MeshBasicMaterial, PlaneGeometry, LineSegments, LineBasicMaterial, EdgesGeometry, BoxGeometry,
  DoubleSide, FramebufferTexture, ShaderMaterial, Vector2,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { STYLE } from '../data/style.js'
import { LIVING, HE } from '../data/palette.js'
import { DERIVED } from '../data/anatomy.js'
import { TIER_CAPS, EVENTS, LOD } from './contract.js'
import { layerStack } from './layers.js'
import { baselineState, finalizeState } from './state.js'

const TONE = { AgX: AgXToneMapping, ACES: ACESFilmicToneMapping }

/**
 * AgX with a saturation look (QC A10). three r160's AgX leaves Blender/Filament's `agxLook` step out, and the plain
 * base look roughly halves the chroma of mid-bright albedos: the pearly reticular dermis rendered neutral grey, the
 * yellow fat khaki, the skin under-saturated against its in-situ target. This is the same AgX (inset, log2 encoding,
 * sigmoid, outset; three's constants) with Filament's look applied after the sigmoid: luma-preserving saturation
 * `STYLE.renderer.agxLook.saturation` after `agxLook.power` (Blender's "Punchy" uses 1.4 with power 1.35; the look-dev
 * pass uses 1.3 with power 1.26: a toe that deepens the dark reds and gives the cut faces form). Installed as three's CustomToneMapping (patched once, before any program compiles).
 */
let agxLookInstalled = false
function installAgxLook(look) {
  if (agxLookInstalled) return true // a second renderer (context restore) reuses the patched chunk
  const chunk = ShaderChunk.tonemapping_pars_fragment
  const stub = 'vec3 CustomToneMapping( vec3 color ) { return color; }'
  if (!chunk.includes(stub)) return false
  agxLookInstalled = true
  const f = (x) => (Number.isInteger(x) ? x.toFixed(1) : String(x))
  ShaderChunk.tonemapping_pars_fragment = chunk.replace(
    stub,
    `vec3 CustomToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;
	const float AgxMaxEv = 4.026069;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color *= toneMappingExposure;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );
	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	// look (Filament agxLook): power, then luma-preserving saturation
	color = pow( max( vec3( 0.0 ), color ), vec3( ${f(look.power ?? 1)} ) );
	float agxLuma = dot( color, vec3( 0.2126, 0.7152, 0.0722 ) );
	color = vec3( agxLuma ) + ${f(look.saturation ?? 1)} * ( color - vec3( agxLuma ) );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	return color;
}`,
  )
  return true
}

function gradientTexture({ glow, mid, edge, center, radius }) {
  // radial studio backdrop: a soft warm pool of light behind the specimen falling off to near-black corners; drawn
  // once into a small canvas (no extra pass: three's own background quad), dithered against 8-bit banding
  const W = 640
  const H = 400
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')
  const cx = center[0] * W
  const cy = center[1] * H
  const grad = g.createRadialGradient(cx, cy, 0, cx, cy, radius * W)
  grad.addColorStop(0, glow)
  grad.addColorStop(0.45, mid)
  grad.addColorStop(1, edge)
  g.fillStyle = grad
  g.fillRect(0, 0, W, H)
  const img = g.getImageData(0, 0, W, H)
  let seed = 12345
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0
    const n = (seed >>> 24) / 255 - 0.5
    for (let k = 0; k < 3; k++) img.data[i + k] = Math.max(0, Math.min(255, Math.round(img.data[i + k] + n * 1.2)))
  }
  g.putImageData(img, 0, 0)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  return t
}

const FOG_OFF = 1e6 // fog range no fragment reaches (the fog is off)

// Blend the fully shaded passes in display space. Copying the framebuffer
// keeps both on the default canvas (same MSAA, tone mapping and shaders),
// and includes the magnifier without allocating another pair of targets.
function glassComposite(renderer) {
  const origin = new Vector2()
  const overlay = new Scene()
  const source = { value: null }
  const weight = { value: 0 }
  const material = new ShaderMaterial({
    uniforms: { source, weight },
    transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0., 1.);
      }`,
    fragmentShader: `
      uniform sampler2D source;
      uniform float weight;
      varying vec2 vUv;
      void main() {
        gl_FragColor = vec4(texture2D(source, vUv).rgb, weight);
      }`,
  })
  const quad = new Mesh(new PlaneGeometry(2, 2), material)
  quad.frustumCulled = false
  quad.layers.enableAll()
  overlay.add(quad)
  return {
    capture() {
      const { width, height } = renderer.domElement
      const tex = source.value
      if (!tex || tex.image.width !== width || tex.image.height !== height) {
        tex?.dispose()
        source.value = new FramebufferTexture(width, height)
      }
      renderer.copyFramebufferToTexture(origin, source.value)
    },
    draw(camera, alpha) {
      weight.value = alpha
      const clear = renderer.autoClear
      renderer.autoClear = false
      try {
        renderer.render(overlay, camera)
      } finally {
        renderer.autoClear = clear
      }
    },
    release() {
      source.value?.dispose()
      source.value = null
    },
  }
}

/** Ground: a softly lit matte table under the block with the block's contact shadow (one textured quad, no pass). */
function groundMesh({ z, size, light, lightAlpha, shadowAlpha, reach }) {
  const N = 192
  const c = document.createElement('canvas')
  c.width = c.height = N
  const g = c.getContext('2d')
  const img = g.createImageData(N, N)
  const col = new Color(light)
  const ss = (a, b, x) => {
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)
  }
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const x = ((i + 0.5) / N - 0.5) * size
      const y = ((j + 0.5) / N - 0.5) * size
      const r = Math.hypot(x, y)
      const pool = 1 - ss(5, size * 0.5, r) // light pool, fading to nothing at the quad's rim
      const dx = Math.max(0, Math.abs(x) - 5)
      const dy = Math.max(0, Math.abs(y) - 5)
      const shadow = 1 - ss(0, reach, Math.hypot(dx, dy)) // 1 under the block, 0 `reach` mm beyond its foot
      const k = (j * N + i) * 4
      const lit = 1 - shadowAlpha * shadow
      img.data[k] = Math.round(255 * col.r * lit)
      img.data[k + 1] = Math.round(255 * col.g * lit)
      img.data[k + 2] = Math.round(255 * col.b * lit)
      img.data[k + 3] = Math.round(255 * Math.max(lightAlpha * pool, 0.9 * shadow * pool))
    }
  }
  g.putImageData(img, 0, 0)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  const m = new Mesh(new PlaneGeometry(size, size), new MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, fog: false }))
  m.position.z = z
  m.renderOrder = -10
  m.layers.enableAll()
  m.userData.sdGround = true
  m.name = 'ground'
  return m
}

/** RoomEnvironment PMREM scaled by STYLE.renderer.environmentIntensity (r160 has no scene.environmentIntensity,
 * so the room's emitters and light are scaled before prefiltering). */
function buildEnvironment(renderer) {
  const k = STYLE.renderer.environmentIntensity
  const room = new RoomEnvironment(renderer)
  room.traverse((o) => {
    if (o.isLight) o.intensity *= k
    if (o.material?.isMeshBasicMaterial) o.material.color.multiplyScalar(k)
  })
  const pmrem = new PMREMGenerator(renderer)
  const rt = pmrem.fromScene(room, 0.04)
  pmrem.dispose()
  room.traverse((o) => {
    o.geometry?.dispose()
    o.material?.dispose()
  })
  return rt
}

function dirLight({ color, intensity, dir }) {
  const l = new DirectionalLight(color, intensity)
  l.position.set(dir[0], dir[1], dir[2]).normalize().multiplyScalar(20)
  l.layers.enableAll() // lights are layer-tested against the camera (§5.6 layers)
  return l
}

/**
 * createRenderer(ctx, { tier }) -> { renderer, scene, lights, render(), resize(w, h), warmup(), pixelRatio(),
 * syncDisplay(), debugCore }.
 */
export function createRenderer(ctx, { tier = 0 } = {}) {
  const caps = TIER_CAPS[tier]
  const renderer = new WebGLRenderer({ antialias: !!caps.msaa, powerPreference: 'high-performance', stencil: false })
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = TONE[STYLE.renderer.toneMapping] ?? AgXToneMapping
  const look = STYLE.renderer.agxLook
  if (renderer.toneMapping === AgXToneMapping && look && (look.saturation !== 1 || (look.power ?? 1) !== 1)) {
    if (installAgxLook(look)) renderer.toneMapping = CustomToneMapping
  }
  renderer.toneMappingExposure = STYLE.renderer.exposure
  renderer.localClippingEnabled = true // §5.7
  renderer.info.autoReset = false // §5.15: stats sum main + magnifier passes; reset once per frame
  renderer.shadowMap.enabled = !!caps.shadows // fixed for the session (§5.6)
  renderer.shadowMap.type = PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  const canvas = renderer.domElement
  canvas.style.display = 'block'
  canvas.style.width = '100%'
  canvas.style.height = '100%'
  canvas.setAttribute('aria-hidden', 'true')
  ctx.host?.appendChild(canvas)

  const scene = new Scene()
  scene.background = gradientTexture(STYLE.renderer.background)
  let envRT = buildEnvironment(renderer)
  scene.environment = envRT.texture

  const L = STYLE.lights
  const hemi = new HemisphereLight(L.hemi.sky, L.hemi.ground, L.hemi.intensity)
  hemi.up.set(0, 0, 1)
  hemi.position.set(0, 0, 1)
  hemi.layers.enableAll()
  const key = dirLight(L.key)
  const fill = dirLight(L.fill)
  const rim = dirLight(L.rim)
  scene.add(hemi, key, fill, rim, key.target, fill.target, rim.target)
  if (STYLE.renderer.ground) scene.add(groundMesh(STYLE.renderer.ground))
  // Glass depth cue (style brief 3.4 P2, polish): linear fog toward the backdrop colour. It exists from boot with a
  // range no fragment reaches, so every program is compiled with it once and switching Glass only moves two uniforms
  // (no variants after warm-up); render() sets the range per viewport. Opaque mode never fogs: tissue colour is exact.
  const gf = STYLE.glass.depthFade
  scene.fog = new Fog(gf.color, FOG_OFF, 2 * FOG_OFF)
  function applyFog(vp, glass) {
    const on = glass && vp && vp.H < gf.maxH
    if (!on) {
      scene.fog.near = FOG_OFF
      scene.fog.far = 2 * FOG_OFF
      return
    }
    // clear to a little behind the target; the fade is weaker at wide fields (off at maxH) by pushing `far` away
    const k = 1 - Math.min(1, Math.max(0, (vp.H - gf.fullH) / (gf.maxH - gf.fullH)))
    scene.fog.near = vp.d + gf.clear * vp.H
    scene.fog.far = scene.fog.near + (gf.depth * vp.H) / Math.max(k, 1e-3)
  }
  if (caps.shadows) {
    key.castShadow = true
    const size = tier === 2 ? L.shadowMapSize : L.shadowMapSize / 2
    key.shadow.mapSize.set(size, size)
    key.shadow.bias = -0.0001
    key.shadow.normalBias = 0.002
    // The only casters are the hairs. Cover the entire 10 mm square plus
    // raised skin, so both cameras share one stable map through zooms and
    // orbits. The hair builder requests an update when their pose changes.
    const sc = key.shadow.camera
    Object.assign(sc, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 36 })
    sc.updateProjectionMatrix()
  }

  // ---- size --------------------------------------------------------------------------------
  let cssW = 1
  let cssH = 1
  let pr = 1
  function pixelRatio() {
    const dpr = typeof devicePixelRatio === 'number' ? devicePixelRatio : 1
    return Math.min(dpr, 2) * (ctx.quality?.renderScale ?? caps.renderScale) // §5.6 / §5.19
  }
  function resize(w, h) {
    cssW = Math.max(1, Math.round(w))
    cssH = Math.max(1, Math.round(h))
    pr = pixelRatio()
    renderer.setPixelRatio(pr)
    renderer.setSize(cssW, cssH, false)
    return pr
  }

  // ---- display-driven state (palette, glass, microtome) ------------------------------------
  const FAR = 1e4
  const NO_DISPLAY = Object.freeze({})
  // last synced display (field compare, no per-frame key string); `synced` false forces the next sync
  const last = { synced: false, palette: null, glass: null, micro: false, axis: null, pos: NaN, h: NaN }
  function syncDisplay() {
    const d = ctx.display ?? NO_DISPLAY
    const m = d.microtome
    const h = ctx.settings?.hypodermisMm // the debug fallback rebuilds its faces from it
    if (last.synced && d.palette === last.palette && d.glass === last.glass && !!m === last.micro && (!m || (m.axis === last.axis && m.pos === last.pos)) && h === last.h) return
    Object.assign(last, { synced: true, palette: d.palette, glass: d.glass, micro: !!m, axis: m ? m.axis : null, pos: m ? m.pos : NaN, h })
    const u = ctx.uniforms
    if (u.uPalette) u.uPalette.value = d.palette === 'he' ? 1 : 0
    if (u.uGlass) u.uGlass.value = d.glass ? 1 : 0
    // the 6th shared plane: microtome keeps coordinate >= pos (SPEC-ERRATA WP1b-2); off = moved far away
    const pl = ctx.clipPlanes[5]
    if (d.microtome) {
      pl.normal.set(d.microtome.axis === 'y' ? 0 : 1, d.microtome.axis === 'y' ? 1 : 0, 0)
      pl.constant = -d.microtome.pos
    } else {
      pl.normal.set(1, 0, 0)
      pl.constant = FAR
    }
    debugCore?.sync(d)
  }

  // ---- viewports -----------------------------------------------------------------------------
  // per-pass split of renderer.info (SPEC-ERRATA INT-1: the §5.13 triangle budget is read per pass)
  const passStats = { mainCalls: 0, mainTriangles: 0 }
  const composite = glassComposite(renderer)
  const passHooks = []
  const other = {}
  const FADE_MS = 450
  let amount = null
  let previousTime = 0

  // The engine's display always remains authoritative for UI, picking and
  // camera controls. Only the meshes and their uniforms switch per pass.
  function setPass(display) {
    ctx.uniforms.uGlass.value = display.glass ? 1 : 0
    debugCore?.sync(display)
    for (const apply of passHooks) apply(display)
  }

  function pass(glass) {
    const vps = ctx.viewports
    const lod = ctx.lod
    const calls = renderer.info.render.calls
    const triangles = renderer.info.render.triangles
    const main = vps.main
    renderer.setScissorTest(false)
    renderer.setViewport(0, 0, cssW, cssH)
    lod.applyViewport(main)
    applyFog(main, glass)
    renderer.render(scene, main.camera)
    passStats.mainCalls += renderer.info.render.calls - calls
    passStats.mainTriangles += renderer.info.render.triangles - triangles
    const mag = vps.magnifier
    if (mag.active && mag.rect) {
      const r = mag.rect
      const y = cssH - r.y - r.h // GL viewport origin is bottom-left
      renderer.setScissorTest(true)
      renderer.setViewport(r.x, y, r.w, r.h)
      renderer.setScissor(r.x, y, r.w, r.h)
      lod.applyViewport(mag)
      applyFog(mag, glass)
      renderer.render(scene, mag.camera)
      renderer.setScissorTest(false)
      renderer.setViewport(0, 0, cssW, cssH)
    }
  }

  function render() {
    if (lost) return
    renderer.info.reset()
    passStats.mainCalls = passStats.mainTriangles = 0
    const glass = !!ctx.display?.glass
    const target = Number(glass)
    if (amount === null || ctx.frozen || ctx.settings?.reducedMotion) amount = target
    if (amount !== target) {
      // Walk the same easing curve backwards on a rapid reversal. Cap the
      // step after a slow frame so the entire transition cannot be skipped.
      const now = performance.now()
      const delta = previousTime ? Math.min(80, now - previousTime) / FADE_MS : 0
      previousTime = now
      amount = glass ? Math.min(1, amount + delta) : Math.max(0, amount - delta)
    }
    if (amount === target) {
      if (previousTime) composite.release()
      previousTime = 0
      pass(glass)
      return
    }
    Object.assign(other, ctx.display)
    other.glass = !glass
    try {
      setPass(other)
      pass(!glass)
      composite.capture()
    } finally {
      setPass(ctx.display)
    }
    pass(glass)
    const eased = amount * amount * (3 - 2 * amount)
    composite.draw(ctx.viewports.main.camera, glass ? 1 - eased : eased)
    passStats.mainCalls++
    passStats.mainTriangles += 2
    ctx.loop.invalidate()
  }

  // ---- warm-up (§5.2 step 6) ---------------------------------------------------------------------
  /**
   * Make every object visible, swap each registered warm-up-only material (Glass variants, ...) onto its host,
   * set every LOD fade to 0 and enable all layers; compile; render one frame (compiles the background, the
   * shadow-depth variants and anything compile() missed; uFade = 0 discards every LOD fragment); restore.
   *
   * r160's compile() does not set up the local clipping state, so it builds programs with whatever
   * numClippingPlanes the last rendered object left (SPEC-ERRATA WP1b-4): every clipped interior material would be
   * compiled twice, the first program wasted. So the parallel path (KHR_parallel_shader_compile) primes the
   * clipping state per plane count with an empty draw and compileAsync()s each object separately; without the
   * extension compileAsync is synchronous anyway and the single warm-up render compiles exactly the right variants.
   */
  async function warmup({ extra = [] } = {}) {
    if (shouldDebugCore()) enableDebugCore()
    // extra objects (scenario prop warm-up meshes) join the scene for the warm-up only; their geometry is ours to
    // dispose afterwards, their materials stay alive (shared by the scenario for the session)
    const extraGroup = new Group()
    extraGroup.name = 'warmup-extra'
    for (const o of extra) if (o?.isObject3D) extraGroup.add(o)
    scene.add(extraGroup)
    syncDisplay() // display-driven visibility first, so the traversal below can reveal everything
    const hidden = []
    scene.traverse((o) => {
      if (!o.visible) {
        hidden.push(o)
        o.visible = true
      }
    })
    const swaps = []
    for (const { material, host } of ctx.lod.entries?.() ?? []) {
      if (host && host.material !== material) {
        swaps.push([host, host.material])
        host.material = material
      }
    }
    const camMain = ctx.viewports.main.camera
    const saved = camMain.layers.mask
    camMain.layers.enableAll()
    const fades = [1, 2, 3].map((b) => ctx.lod.fade(b))
    const fadeVals = fades.map((f) => f.value)
    fades.forEach((f) => (f.value = 0))
    try {
      const forced = typeof location !== 'undefined' && /(^|[?&])warmup=compile(&|$)/.test(location.search)
      if (forced || renderer.extensions.has('KHR_parallel_shader_compile')) {
        try {
          await primedCompile(camMain)
        } catch (e) {
          console.warn('[skin-deep] parallel warm-up failed; the warm-up render compiles instead', e)
        }
      }
      renderer.info.reset()
      if (caps.shadows) renderer.shadowMap.needsUpdate = true
      renderer.render(scene, camMain)
      composite.draw(camMain, 0) // prime the exact unclipped overlay variant
    } finally {
      scene.remove(extraGroup)
      extraGroup.traverse((o) => o.geometry?.dispose())
      for (const [hostObj, m] of swaps) hostObj.material = m
      for (const o of hidden) o.visible = false
      camMain.layers.mask = saved
      fades.forEach((f, i) => (f.value = fadeVals[i]))
    }
    return renderer.info.programs?.length ?? 0
  }

  async function primedCompile(cam) {
    const planesOf = (o) => {
      const m = Array.isArray(o.material) ? o.material[0] : o.material
      return m?.clippingPlanes?.length ?? 0
    }
    const objs = []
    scene.traverse((o) => {
      if (o.material) objs.push(o)
    })
    objs.sort((a, b) => planesOf(a) - planesOf(b))
    const primeScene = new Scene()
    const primeGeo = new BufferGeometry()
    primeGeo.setAttribute('position', new Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3))
    primeGeo.setDrawRange(0, 0) // setProgram (and the clipping state) runs, nothing is drawn
    const primeMesh = new Mesh(primeGeo, new MeshBasicMaterial())
    primeMesh.frustumCulled = false
    primeMesh.layers.enableAll()
    primeScene.add(primeMesh)
    const waits = []
    let primed = -1
    for (const o of objs) {
      const n = planesOf(o)
      if (n !== primed) {
        primeMesh.material.clippingPlanes = n ? ctx.clipPlanes.slice(0, n) : null
        primeMesh.material.needsUpdate = true
        renderer.render(primeScene, cam)
        primed = n
      }
      const kids = o.children
      o.children = [] // compile this object's own material only; its children get their own primed pass
      try {
        waits.push(renderer.compileAsync(o, cam, scene))
      } finally {
        o.children = kids
      }
    }
    await Promise.all(waits)
    primeMesh.material.dispose()
    primeGeo.dispose()
  }

  // ---- context loss (§5.7) -------------------------------------------------------------------------
  let lost = false
  let reloadTimer = 0
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    lost = true
    composite.release()
    amount = null
    previousTime = 0
    ctx.loop?.pause()
    const box = document.getElementById('gl-lost')
    const btn = document.getElementById('gl-lost-reload')
    const boot = document.getElementById('boot')
    if (boot) boot.textContent = 'Restoring the 3D view…'
    if (box) box.hidden = false
    if (btn) {
      btn.hidden = true
      btn.onclick = () => location.reload()
    }
    clearTimeout(reloadTimer)
    reloadTimer = setTimeout(() => {
      if (btn) btn.hidden = false
    }, 5000)
    ctx.bus.emit(EVENTS.GL_LOST, {})
  })
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false
    clearTimeout(reloadTimer)
    // three re-initialises its GL state on restore; re-upload our data textures and rebuild the environment
    for (const k of ['uStateTex', 'uLayoutTex', 'uCapsuleTex', 'uCapsuleGrid']) {
      const t = ctx.uniforms[k]?.value
      if (t) t.needsUpdate = true
    }
    scene.background.needsUpdate = true
    envRT.dispose()
    envRT = buildEnvironment(renderer)
    scene.environment = envRT.texture
    scene.traverse((o) => {
      const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : []
      for (const m of ms) m.needsUpdate = true
    })
    last.synced = false
    // the restored context has no programs: warm up again (hidden variants, all bands) before resuming, so the
    // no-recompile-on-toggle guarantee (WP1 acceptance 7) also holds after a restore
    const resume = () => {
      if (lost) return // lost again while warming up
      const box = document.getElementById('gl-lost')
      if (box) box.hidden = true
      ctx.quality?.pause(3000)
      ctx.loop?.resume()
      ctx.bus.emit(EVENTS.GL_RESTORED, {})
    }
    warmup()
      .catch((e) => console.warn('[skin-deep] warm-up after context restore failed', e))
      .then(resume)
  })

  // ---- debug-only fallback ---------------------------------------------------------------------------
  let debugCore = null
  function shouldDebugCore() {
    const forced = typeof location !== 'undefined' && /(^|[?&])debug=core(&|$)/.test(location.search)
    if (forced) return true
    let drawables = 0
    scene.traverse((o) => {
      if ((o.isMesh || o.isLine || o.isPoints || o.isSprite) && !o.userData.sdDebugCore && !o.userData.sdGround) drawables++
    })
    return drawables === 0
  }
  function enableDebugCore() {
    if (debugCore) return debugCore
    debugCore = createDebugCore(ctx)
    scene.add(debugCore.group)
    last.synced = false // force a display sync for the new objects
    return debugCore
  }

  return {
    renderer,
    scene,
    lights: { hemi, key, fill, rim },
    render,
    resize,
    warmup,
    pixelRatio,
    syncDisplay,
    get size() {
      return { w: cssW, h: cssH, pixelRatio: pr }
    },
    passStats,
    onDisplayPass(fn) {
      passHooks.push(fn)
    },
    get glassFading() {
      return amount !== null && amount !== Number(!!ctx.display?.glass)
    },
    get lost() {
      return lost
    },
    get debugCore() {
      return debugCore
    },
    enableDebugCore,
  }
}

// =====================================================================================================
// Debug-only fallback: the block from core/layers.js alone (true scale, baseline state, current hypodermis).

const BAND_LIVING = ['stratumCorneum', 'viableEpidermis', 'papillaryDermis', 'reticularDermis', 'subcutaneousFat', 'septumFascia', 'subcutaneousFat', 'deepFascia', 'muscle']
const BAND_HE = ['stratumCorneum', 'cytoplasm', 'collagen', 'collagen', 'fat', 'collagen', 'fat', 'collagen', 'muscle']
const IFACES = ['zTop', 'scBot', 'dej', 'papBot', 'dermBot', 'satBot', 'sfBot', 'datBot', 'dfBot', 'zBottom']

function colorList(palette) {
  return (palette === 'he' ? BAND_HE.map((k) => HE[k]) : BAND_LIVING.map((k) => LIVING[k].hex)).map((h) => new Color(h))
}

function createDebugCore(ctx) {
  const group = new Group()
  group.name = 'debug-core'
  group.userData.sdDebugCore = true
  const clip = [ctx.clipPlanes[5]] // microtome only: the side planes are coplanar with these faces
  const mk = (opts) => new MeshStandardMaterial({ roughness: 0.8, metalness: 0, side: DoubleSide, clippingPlanes: clip, ...opts })
  const faceMat = mk({ vertexColors: true })
  const faceGlass = mk({ vertexColors: true, transparent: true, opacity: 0.16, depthWrite: false })
  const topMat = mk({ color: LIVING.skinSurfaceAlbedo.hex, roughness: STYLE.skin.roughnessDry })
  const topGlass = mk({ color: LIVING.skinSurfaceAlbedo.hex, transparent: true, opacity: 0.12, depthWrite: false })
  const planeMat = new MeshBasicMaterial({ color: '#9fb4c8', transparent: true, opacity: 0.14, depthWrite: false, side: DoubleSide, clippingPlanes: clip })
  const edgeMat = new LineBasicMaterial({ color: '#c8ccd2', transparent: true, opacity: 0.7 })
  const tag = (o) => {
    o.userData.sdDebugCore = true
    o.layers.set(LOD.L0)
    return o
  }

  let state = finalizeState(baselineState(ctx.settings))
  let colorsLiving = null
  let colorsHe = null
  let faceGeo = null
  const faces = tag(new Mesh(new BufferGeometry(), faceMat))
  const facesGlass = tag(new Mesh(new BufferGeometry(), faceGlass))

  // side faces: N samples per edge, one quad per (segment, band); interfaces from the live layer stack function
  function buildFaces() {
    const N = 400
    const pos = []
    const nrm = []
    const bandIdx = []
    const sides = [
      { p: (u) => [u, -5], n: [0, -1, 0] },
      { p: (u) => [-5, u], n: [-1, 0, 0] },
      { p: (u) => [u, 5], n: [0, 1, 0] },
      { p: (u) => [5, u], n: [1, 0, 0] },
    ]
    for (const s of sides) {
      let prev = null
      for (let i = 0; i <= N; i++) {
        const [x, y] = s.p(-5 + (10 * i) / N)
        const st = layerStack(x, y, state)
        const zs = IFACES.map((k) => st[k])
        if (prev) {
          for (let b = 0; b < IFACES.length - 1; b++) {
            const a0 = [prev.x, prev.y, prev.zs[b]]
            const a1 = [prev.x, prev.y, prev.zs[b + 1]]
            const b0 = [x, y, zs[b]]
            const b1 = [x, y, zs[b + 1]]
            pos.push(...a0, ...a1, ...b1, ...a0, ...b1, ...b0)
            for (let k = 0; k < 6; k++) {
              nrm.push(...s.n)
              bandIdx.push(b)
            }
          }
        }
        prev = { x, y, zs }
      }
    }
    // bottom face
    const bz = -10
    pos.push(-5, -5, bz, 5, 5, bz, 5, -5, bz, -5, -5, bz, -5, 5, bz, 5, 5, bz)
    for (let k = 0; k < 6; k++) {
      nrm.push(0, 0, -1)
      bandIdx.push(8)
    }
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(pos, 3))
    g.setAttribute('normal', new Float32BufferAttribute(nrm, 3))
    const fill = (cols) => {
      const a = new Float32Array(bandIdx.length * 3)
      bandIdx.forEach((b, i) => a.set([cols[b].r, cols[b].g, cols[b].b], i * 3))
      return a
    }
    colorsLiving = fill(colorList('living'))
    colorsHe = fill(colorList('he'))
    g.setAttribute('color', new Float32BufferAttribute(colorsLiving.slice(), 3))
    faceGeo?.dispose()
    faceGeo = g
    faces.geometry = g
    facesGlass.geometry = g
  }

  // top surface: true relief (baseline), G x G grid
  const G = 192
  const topGeo = new PlaneGeometry(10, 10, G, G)
  {
    const p = topGeo.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, layerStack(p.getX(i), p.getY(i), state).zTop)
    topGeo.computeVertexNormals()
  }
  const top = tag(new Mesh(topGeo, topMat))
  const topG = tag(new Mesh(topGeo, topGlass))

  // block wireframe
  const box = new BoxGeometry(10, 10, 10)
  box.translate(0, 0, -5)
  const edges = tag(new LineSegments(new EdgesGeometry(box), edgeMat))
  box.dispose()

  // baseline layer boundary planes (visible through the Glass shell)
  const planes = new Group()
  const planeGeo = new PlaneGeometry(10, 10)
  function buildPlanes() {
    planes.clear()
    const B = DERIVED.boundaryDepthMm
    const st = layerStack(0, 0, state) // deep interfaces follow the hypodermis slider
    const depths = [B.scBot, B.dejMid, B.papBot, B.dermBot, -st.satBot, -st.sfBot, -st.datBot, -st.dfBot]
    for (const d of depths) {
      const m = tag(new Mesh(planeGeo, planeMat))
      m.position.z = -d
      planes.add(m)
    }
  }

  buildFaces()
  buildPlanes()
  group.add(faces, facesGlass, top, topG, edges, planes)
  let lastH = ctx.settings.hypodermisMm
  let lastPalette = null

  return {
    group,
    sync(display) {
      const h = ctx.settings.hypodermisMm
      if (h !== lastH) {
        lastH = h
        state = finalizeState(baselineState(ctx.settings))
        buildFaces()
        buildPlanes()
        lastPalette = null
      }
      const glass = !!display.glass
      faces.visible = !glass
      top.visible = !glass
      facesGlass.visible = glass
      topG.visible = glass
      planes.visible = glass
      if (display.palette !== lastPalette) {
        lastPalette = display.palette
        const attr = faceGeo.attributes.color
        attr.array.set(display.palette === 'he' ? colorsHe : colorsLiving)
        attr.needsUpdate = true
        topMat.color.set(display.palette === 'he' ? HE.stratumCorneum : LIVING.skinSurfaceAlbedo.hex)
      }
    },
  }
}
