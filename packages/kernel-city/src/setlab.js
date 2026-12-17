// Set lab (?set): design takes for the SETTING of Kernel City, one diorama per
// take, each in its own aesthetic, with the same named camera shots so takes
// compare like for like.
//
//   ?set                     the first take, orbit camera, UI
//   ?set&v=ID                pick a take (src/world/sets/ID/index.js)
//   &shot=NAME               jump to a named shot (wide heights boundary kernel harbour props hero)
//   &t=2.5                   the take's clock (its update(t) is a pure function of t)
//   &fig=0                   hide the scale figure (Dee, 1.8 m)
//   &look=NAME               weather / time of day, for takes that have looks (the film's
//                            city: night rain day overcast morning wet blue dawn dusk)
//   &alarm=0.8               the alarm cue (gas dims, red beacons), for takes that have one
//   &still                   freeze the frame for screenshots: no UI, no clock, body.ready when drawn
//   keys: ← → take · 1-7 shot · L look · F figure · space pause
//
// A take is a folder src/world/sets/ID/ whose index.js exports
//   meta = { id, name, pitch, order?, legend: { 'user space': '…', syscall: '…', … } }
//   make({ THREE, renderer, scene, seed, look?, alarm? }) -> {
//     root,                     THREE.Object3D (the lab adds it to the scene; the take brings its own lights)
//     env?: { background, fog, toneMapping, exposure, shadows }
//     shots: { wide, heights, boundary, kernel, harbour, props, hero }   each { pos:[x,y,z], target:[x,y,z], fov? }
//     stands?: [{ pos:[x,y,z], facing, shot? }]    where the scale figure stands: the entry
//                               whose shot is the current one, else the first without a shot
//     update?(t)                pure function of t: no clocks, no Math.random, no accumulated state
//     render?(renderer, scene, camera)      replace the plain renderer.render (bloom, post…)
//     resize?(w, h)             when the drawing buffer size changes (for render targets)
//     looks?: string[], setLook?(name)    weather / time-of-day states the take offers
//   }
// Folders whose id starts with '_' are hidden from the picker (scratch, examples).
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'

const LOADERS = import.meta.glob('./world/sets/*/index.js')
const q = new URLSearchParams(location.search)
const STILL = q.has('still')
const SHOTS = ['wide', 'heights', 'boundary', 'kernel', 'harbour', 'props', 'hero']
for (const id of ['cards', 'chapter', 'caption', 'bar', 'start']) document.getElementById(id)?.remove()

const canvas = document.getElementById('gl')
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: STILL })
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1))
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
Object.assign(canvas.style, { left: 0, top: 0, width: '100vw', height: '100vh' })

async function loadAll() {
  const mods = await Promise.all(
    Object.entries(LOADERS).map(([path, load]) =>
      load().then(
        (m) => (m.meta && m.make ? m : null),
        (e) => {
          console.error(`set ${path}:`, e)
          return null
        },
      ),
    ),
  )
  return mods
    .filter(Boolean)
    .filter((m) => !m.meta.id.startsWith('_') || q.get('v') === m.meta.id)
    .sort((a, b) => (a.meta.order ?? 50) - (b.meta.order ?? 50) || a.meta.id.localeCompare(b.meta.id))
}

const vec = (a) => (a?.isVector3 ? a.clone() : new THREE.Vector3(...(a || [0, 0, 0])))

async function boot() {
  const TAKES = await loadAll()
  if (!TAKES.length) throw new Error('no set takes in src/world/sets/')
  // ?set&world=textmode: the Text Mode take with the ASCII scale figure
  const TM = q.get('world') === 'textmode'
  let idx = Math.max(0, TAKES.findIndex((m) => m.meta.id === (q.get('v') || (TM ? 'textmode' : ''))))
  let shot = SHOTS.includes(q.get('shot')) ? q.get('shot') : 'wide'
  let showFig = q.get('fig') !== '0'
  let t = Number(q.get('t') || 0)
  let look = q.get('look') || null
  const alarm = q.has('alarm') ? Number(q.get('alarm')) || 0 : null
  let paused = false

  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.05, 4000)
  const controls = STILL ? null : new OrbitControls(camera, canvas)
  if (controls) controls.enableDamping = true

  // the scale figure: the current Dee, 1.8 m, so every take is judged at the cast's size
  let dee = null
  if (q.get('fig') !== '0' || !STILL) {
    const [{ makeDee }, { bake }] = await Promise.all([q.has('ascii') || TM ? import('./world/ascii/setlab.js') : import('./world/cast/dee.js'), import('./world/cast/common.js')])
    dee = makeDee()
    dee.calibrate()
    bake(dee)
  }

  let scene = null
  let take = null
  const standFor = (name) => take?.stands?.find((s) => s.shot === name) || take?.stands?.find((s) => !s.shot) || null
  const ui = STILL ? null : makeUI()

  function frameShot(name) {
    const s = take.shots?.[name] || take.shots?.wide
    if (!s) return
    camera.position.copy(vec(s.pos))
    camera.fov = s.fov || 40
    camera.updateProjectionMatrix()
    const tg = vec(s.target)
    if (q.get('cam')) {
      // &cam=x,y,z,tx,ty,tz[,fov]: a free camera for stills
      const c = q.get('cam').split(',').map(Number)
      camera.position.set(c[0], c[1], c[2])
      tg.set(c[3], c[4], c[5])
      camera.fov = c[6] || camera.fov
      camera.updateProjectionMatrix()
    }
    camera.lookAt(tg)
    if (controls) {
      controls.target.copy(tg)
      controls.update()
    }
  }

  function use(i) {
    idx = (i + TAKES.length) % TAKES.length
    const M = TAKES[idx]
    if (scene) scene.traverse((o) => {
      o.geometry?.dispose?.()
    })
    scene = new THREE.Scene()
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1
    take = M.make({ THREE, renderer, scene, seed: 1, look, alarm })
    if (look && take.setLook) take.setLook(look)
    scene.add(take.root)
    const env = take.env || {}
    if (env.background !== undefined) scene.background = env.background
    if (env.fog) scene.fog = env.fog
    if (env.toneMapping !== undefined) renderer.toneMapping = env.toneMapping
    if (env.exposure !== undefined) renderer.toneMappingExposure = env.exposure
    renderer.shadowMap.enabled = env.shadows !== false
    if (dee) {
      const st = standFor(shot)
      scene.add(dee.root)
      dee.root.visible = showFig && !!st
      if (st) dee.set({ t: 0, pos: vec(st.pos), facing: st.facing || 0, pose: { idle: 1 }, emote: 'neutral' })
    }
    resize()
    frameShot(shot)
    if (ui) ui.show(M.meta, take)
    const u = new URL(location.href)
    u.searchParams.set('v', M.meta.id)
    history.replaceState(null, '', u)
  }

  function resize() {
    const w = innerWidth
    const h = innerHeight
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const b = renderer.getDrawingBufferSize(new THREE.Vector2())
    take?.resize?.(b.x, b.y)
  }
  addEventListener('resize', resize)

  function draw() {
    take.update?.(t)
    if (dee) dee.root.visible = showFig && !!standFor(shot)
    if (dee && dee.root.visible) {
      const st = standFor(shot)
      dee.set({ t, pos: vec(st.pos), facing: st.facing || 0, pose: { idle: 1 }, emote: 'neutral' })
    }
    if (take.render) take.render(renderer, scene, camera)
    else renderer.render(scene, camera)
  }

  use(idx)
  window.__set = {
    takes: TAKES.map((m) => m.meta),
    info: () => ({ id: TAKES[idx].meta.id, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures }),
  }

  if (STILL) {
    draw() // first pass: shadow maps and any lazily built targets warm up
    renderer.info.autoReset = false
    renderer.info.reset()
    draw() // counted: every render call in the frame, post passes included
    document.body.classList.add('ready')
    return
  }

  addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') use(idx + 1)
    else if (e.key === 'ArrowLeft') use(idx - 1)
    else if (e.key >= '1' && e.key <= String(SHOTS.length)) {
      shot = SHOTS[Number(e.key) - 1]
      frameShot(shot)
      ui.mark(shot)
    } else if ((e.key === 'l' || e.key === 'L') && take.looks?.length) {
      const L = take.looks
      setLook(L[(L.indexOf(look) + 1) % L.length])
    } else if (e.key === 'f' || e.key === 'F') {
      showFig = !showFig
      if (dee) dee.root.visible = showFig && !!standFor(shot)
    } else if (e.key === ' ') paused = !paused
    else return
    e.preventDefault()
  })
  ui.onShot = (s) => {
    shot = s
    frameShot(s)
    ui.mark(s)
  }
  ui.onTake = (i) => use(i)
  ui.onLook = (name) => setLook(name)
  function setLook(name) {
    look = name
    take.setLook?.(name)
    ui.markLook(name)
    const u = new URL(location.href)
    u.searchParams.set('look', name)
    history.replaceState(null, '', u)
  }
  ui.fill(TAKES.map((m) => m.meta), () => idx)
  ui.mark(shot)

  let last = performance.now()
  const loop = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    if (!paused) t += dt
    controls.update()
    draw()
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
  document.body.classList.add('ready')
}

function makeUI() {
  const css = document.createElement('style')
  css.textContent = `
  #setui { position: fixed; left: 16px; top: 16px; width: 330px; max-height: calc(100vh - 32px); overflow: auto;
    background: rgba(246,238,220,.94); color: #1f2a44; font: 13px/1.4 'Avenir Next', system-ui, sans-serif;
    border-radius: 6px; box-shadow: 0 6px 24px rgba(0,0,0,.35); padding: 12px 14px; z-index: 10; }
  #setui select { width: 100%; font: inherit; padding: 4px; margin-bottom: 8px; }
  #setui h2 { margin: 0 0 4px; font-size: 18px; }
  #setui .pitch { margin: 0 0 8px; }
  #setui .shots { display: flex; flex-wrap: wrap; gap: 4px; margin: 6px 0 8px; }
  #setui .shots button { font: inherit; font-size: 12px; padding: 2px 7px; border: 1px solid #1f2a44; background: transparent; border-radius: 3px; cursor: pointer; }
  #setui .shots button.on { background: #1f2a44; color: #f6eedc; }
  #setui .looks:empty { display: none; }
  #setui dl { margin: 0; display: grid; grid-template-columns: auto 1fr; gap: 2px 8px; font-size: 12px; }
  #setui dt { font-weight: 600; white-space: nowrap; }
  #setui dd { margin: 0; }
  #setui .keys { margin-top: 8px; font-size: 11px; opacity: .7; }
  #setui.min > :not(.bar) { display: none; }
  #setui .bar { display: flex; justify-content: space-between; align-items: baseline; }
  #setui .bar button { border: 0; background: none; font: inherit; cursor: pointer; color: #1f2a44; }`
  document.head.append(css)
  const el = document.createElement('div')
  el.id = 'setui'
  el.innerHTML = `<div class="bar"><b>Kernel City · set lab</b><button class="hide">–</button></div>
    <select></select><h2></h2><p class="pitch"></p><div class="shots"></div><div class="shots looks"></div><dl></dl>
    <div class="keys">← → take · 1–7 shot · L look · drag to orbit · F scale figure · space pause</div>`
  document.body.append(el)
  const sel = el.querySelector('select')
  const shots = el.querySelector('.shots')
  const looks = el.querySelector('.looks')
  looks.onclick = (e) => e.target.dataset.l && api.onLook(e.target.dataset.l)
  const api = {
    onShot: null,
    onTake: null,
    onLook: null,
    fill(metas, cur) {
      sel.innerHTML = metas.map((m, i) => `<option value="${i}">${m.name}</option>`).join('')
      sel.onchange = () => api.onTake(Number(sel.value))
      api.cur = cur
    },
    show(meta, take) {
      looks.innerHTML = (take?.looks || []).map((l) => `<button data-l="${l}">${l}</button>`).join('')
      api.markLook(take?.look ?? null)
      el.querySelector('h2').textContent = meta.name
      el.querySelector('.pitch').textContent = meta.pitch || ''
      el.querySelector('dl').innerHTML = Object.entries(meta.legend || {})
        .map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`)
        .join('')
      if (api.cur) sel.value = String(api.cur())
    },
    markLook(l) {
      for (const b of looks.children) b.classList.toggle('on', b.dataset.l === l)
    },
    mark(s) {
      for (const b of shots.children) b.classList.toggle('on', b.dataset.s === s)
    },
  }
  shots.innerHTML = SHOTS.map((s, i) => `<button data-s="${s}">${i + 1} ${s}</button>`).join('')
  shots.onclick = (e) => e.target.dataset.s && api.onShot(e.target.dataset.s)
  el.querySelector('.hide').onclick = () => el.classList.toggle('min')
  return api
}

boot()
