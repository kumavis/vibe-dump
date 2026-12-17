// Character lab (?lab): the detective on a turntable. Poses, faces, walk,
// sudo, the fork + exec gag, and voice auditions that drive her mouth.
//
// ?lab&still=1&pose=point&emote=skeptical&yaw=20&t=1.3&fork=1.2&cam=front|three|close|wide
// freezes a moment for screenshots (no UI, no clock).
// ?lab&v=ID picks a design variant (src/world/looks/variants/ID.js);
// ?lab&lineup stands every variant in a row (stills too); ?lab&lineup=a,b,c only those.
// &talk=0.8 holds the mouth open that far (stills).
//
// A variant module exports
//   meta = { id, name, pitch, order? }
//   make({ seed }) -> a rig figure (see world/rig.js) that also has
//     exec(name|null)   swap to the program's cap (exec) or back
//   and whose set() understands { root, cursor, notebook, slip } like looks/shell.js.
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { POSES, FACES, ease, textTexture } from './world/rig.js'

const VARIANTS = [...Object.values(import.meta.glob('./world/looks/variants/*.js', { eager: true })), ...Object.values(import.meta.glob(['./world/ascii/lab.js', './world/ascii3d/lab.js'], { eager: true })).flatMap((m) => m.variants)]
  .filter((m) => m.meta && m.make)
  .sort((a, b) => (a.meta.order ?? 50) - (b.meta.order ?? 50) || a.meta.id.localeCompare(b.meta.id))

const q = new URLSearchParams(location.search)
const STILL = q.has('still')
const LINEUP = q.has('lineup')
const V = VARIANTS.find((m) => m.meta.id === (q.get('v') || (q.get('world') === 'textmode' ? 'ascii-dee' : ''))) || VARIANTS[0]
for (const id of ['cards', 'chapter', 'caption', 'bar', 'start']) document.getElementById(id)?.remove()

const canvas = document.getElementById('gl')
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: STILL })
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1))
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap
Object.assign(canvas.style, { left: 0, top: 0, width: '100vw', height: '100vh' })

const scene = new THREE.Scene()
{
  const c = document.createElement('canvas')
  c.width = 4
  c.height = 256
  const g = c.getContext('2d')
  const gr = g.createLinearGradient(0, 0, 0, 256)
  gr.addColorStop(0, '#2c2538')
  gr.addColorStop(0.6, '#4a3a44')
  gr.addColorStop(1, '#6b4f45')
  g.fillStyle = gr
  g.fillRect(0, 0, 4, 256)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  scene.background = tex
}
scene.fog = new THREE.Fog('#4a3a44', 9, 22)
const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 100)
camera.position.set(1.6, 1.55, 4.6)
const controls = new OrbitControls(camera, canvas)
controls.target.set(0, 1.0, 0)
controls.enableDamping = true

scene.add(new THREE.HemisphereLight('#fff1dc', '#3a2c3a', 1.1))
const key = new THREE.DirectionalLight('#ffe2b8', 2.4)
key.position.set(3, 5, 4)
key.castShadow = true
key.shadow.mapSize.set(2048, 2048)
Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 0.5, far: 20 })
key.shadow.bias = -0.0004
key.shadow.normalBias = 0.02
scene.add(key)
const rim = new THREE.DirectionalLight('#8fb8ff', 1.6)
rim.position.set(-3, 3, -4)
scene.add(rim)

// floor: a round stage, a faint circuit of grooves
{
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d')
  g.fillStyle = '#3b3340'
  g.fillRect(0, 0, 512, 512)
  g.strokeStyle = 'rgba(255,220,170,0.08)'
  g.lineWidth = 3
  for (let i = 0; i <= 512; i += 64) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke()
    g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke()
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(6, 6)
  tex.colorSpace = THREE.SRGBColorSpace
  const floor = new THREE.Mesh(new THREE.CircleGeometry(12, 64), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }))
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(floor)
}

V.meta.stage?.({ scene, renderer, THREE })
const shell = V.make({ seed: 1 })
shell.root.traverse((o) => o.isMesh && o.name !== 'outline' && (o.castShadow = true))
scene.add(shell.root)
const child = V.make({ seed: 7 })
scene.add(child.root)
child.root.visible = false

// lineup: every variant in a row, a name plate at its feet
const lineup = []
if (LINEUP) {
  shell.root.visible = false
  const gap = 1.7
  const want = (q.get('lineup') || '').split(',').filter(Boolean)
  const SHOWN = want.length ? want.map((id) => VARIANTS.find((m) => m.meta.id === id)).filter(Boolean) : VARIANTS
  SHOWN.forEach((m, i) => {
    const f = m.make({ seed: 1 + i * 3 })
    f.root.traverse((o) => o.isMesh && o.name !== 'outline' && (o.castShadow = true))
    const x = (i - (SHOWN.length - 1) / 2) * gap
    const plate = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 0.3),
      new THREE.MeshBasicMaterial({ map: textTexture(m.meta.name, { w: 512, h: 102, fg: '#f4efe6', bg: 'rgba(20,16,24,0.85)', font: '700 54px ui-rounded, system-ui, sans-serif' }), transparent: true }),
    )
    plate.rotation.x = -1.0
    plate.position.set(x, 0.08, 1.25)
    scene.add(f.root, plate)
    lineup.push({ f, x })
  })
  const half = ((SHOWN.length - 1) / 2) * gap + 1
  const dist = Math.max(4.5, half / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.max(0.8, innerWidth / innerHeight) + 0.8)
  camera.position.set(0, 1.6, dist)
  controls.target.set(0, 0.95, 0)
  key.shadow.camera.left = -half - 2
  key.shadow.camera.right = half + 2
  key.shadow.camera.updateProjectionMatrix()
}

// puff: a ring of little clouds for fork / exec / reap
const puff = new THREE.Group()
const puffMat = new THREE.MeshBasicMaterial({ color: '#fff6e6', transparent: true })
for (let i = 0; i < 10; i++) {
  const s = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), puffMat)
  s.userData.a = (i / 10) * Math.PI * 2
  puff.add(s)
}
scene.add(puff)
function puffAt(pos, u) {
  puff.visible = u > 0 && u < 1
  if (!puff.visible) return
  puff.position.copy(pos)
  for (const s of puff.children) {
    const r = 0.1 + ease(u) * 0.45
    s.position.set(Math.cos(s.userData.a) * r, 0.25 + u * 0.25 + Math.sin(s.userData.a * 3) * 0.05, Math.sin(s.userData.a) * r)
    s.scale.setScalar(1.2 - u * 0.8)
  }
  puffMat.opacity = 1 - u
}

// the fork + exec errand, as a function of seconds since it began
const FORK = 4.6
function forkAt(u, base) {
  const side = new THREE.Vector3(0.62, 0, 0.25).applyAxisAngle(new THREE.Vector3(0, 1, 0), base.facing).add(base.pos)
  const far = new THREE.Vector3(2.0, 0, 0.5).applyAxisAngle(new THREE.Vector3(0, 1, 0), base.facing).add(base.pos)
  const o = { t: u + 3, pos: side.clone(), facing: base.facing, scale: 0.55, emote: 'happy', visible: true }
  let her = {}
  let cap = null
  let p = null
  if (u < 0.55) {
    const k = u / 0.55
    o.scale = 0.55 * (k < 0.7 ? ease(k / 0.7) * 1.15 : 1.15 - 0.15 * ((k - 0.7) / 0.3))
    o.pos.lerpVectors(base.pos, side, ease(k))
    o.pos.y = Math.sin(k * Math.PI) * 0.35
    her = { pose: { shrug: 0.4 }, emote: 'neutral' }
    p = ['fork', k]
  } else if (u < 1.05) {
    const k = (u - 0.55) / 0.5
    o.facing = base.facing + ease(k) * Math.PI * 2
    cap = k > 0.5 ? 'ps' : null
    p = ['exec', k]
  } else if (u < 2.25) {
    const k = (u - 1.05) / 1.2
    o.pos.lerpVectors(side, far, ease(k))
    o.facing = base.facing + Math.PI / 2
    o.walk = u * 2.6
    cap = 'ps'
  } else if (u < 2.75) {
    o.pos.copy(far)
    o.pose = { crouch: 0.6 }
    o.emote = 'determined'
    cap = 'ps'
    o.slip = u > 2.55 ? 1 : 0
  } else if (u < 3.95) {
    const k = (u - 2.75) / 1.2
    o.pos.lerpVectors(far, side, ease(k))
    o.facing = base.facing - Math.PI / 2
    o.walk = u * 2.6
    o.slip = 1
    cap = 'ps'
    o.pose = { point: 0.0 }
  } else {
    const k = Math.min(1, (u - 3.95) / 0.6)
    o.pos.copy(side)
    o.facing = base.facing - Math.PI / 2 + 0.6
    cap = 'ps'
    o.slip = k < 0.3 ? 1 : 0
    o.scale = 0.55 * (1 - ease(Math.max(0, (k - 0.35) / 0.65)))
    her = { slip: k > 0.3 ? 1 : 0, pose: { notebook: 0 }, emote: 'smug' }
    p = ['reap', k]
  }
  return { o, her, cap, p }
}

// ---------------------------------------------------------------- state + UI
const S = {
  pose: q.get('pose') || 'idle',
  emote: q.get('emote') || 'neutral',
  walk: q.has('walk'),
  root: q.has('root'),
  cursor: !q.has('nocursor'),
  spin: !STILL,
  forkStart: q.has('fork') ? -Number(q.get('fork')) : null,
  voice: null,
}
const clock = { t: Number(q.get('t')) || 0 }

let audio = null
let voices = {}
fetch('./lab/voices.json').then((r) => (r.ok ? r.json() : {})).then((v) => {
  voices = v
  buildUI()
}).catch(() => buildUI())

function buildUI() {
  if (STILL) return
  const ui = document.createElement('div')
  ui.id = 'lab'
  ui.innerHTML = `
    <h2>${V.meta.name} <small>the shell detective · design variant</small></h2>
    <p class="note">${V.meta.pitch}</p>
    <div class="grp"><b>Design</b>${VARIANTS.map((m) => `<a class="btn${m === V && !LINEUP ? ' on' : ''}" href="?lab&v=${m.meta.id}">${m.meta.name}</a>`).join('')}<a class="btn${LINEUP ? ' on' : ''}" href="?lab&lineup">all, side by side</a></div>
    <div class="grp"><b>Pose</b>${Object.keys(POSES).map((k) => `<button data-pose="${k}">${k}</button>`).join('')}</div>
    <div class="grp"><b>Face</b>${Object.keys(FACES).map((k) => `<button data-emote="${k}">${k}</button>`).join('')}</div>
    <div class="grp"><b>Do</b>
      <button data-tog="walk">walk</button><button data-tog="root">sudo (#)</button><button data-tog="cursor">cursor</button><button data-tog="spin">turntable</button>
      <button data-act="fork">fork + exec ps</button>
    </div>
    <div class="grp"><b>Voice</b>${Object.keys(voices).map((k) => `<button data-voice="${k}">${k}</button>`).join('') || '<i>no auditions (run tools/lab_voices.sh)</i>'}</div>
    <p class="line">${voices[Object.keys(voices)[0]]?.line || ''}</p>`
  document.body.appendChild(ui)
  const sync = () => {
    ui.querySelectorAll('[data-pose]').forEach((b) => b.classList.toggle('on', b.dataset.pose === S.pose))
    ui.querySelectorAll('[data-emote]').forEach((b) => b.classList.toggle('on', b.dataset.emote === S.emote))
    ui.querySelectorAll('[data-tog]').forEach((b) => b.classList.toggle('on', !!S[b.dataset.tog]))
    ui.querySelectorAll('[data-voice]').forEach((b) => b.classList.toggle('on', b.dataset.voice === S.voice))
  }
  ui.addEventListener('click', (e) => {
    const b = e.target.closest('button')
    if (!b) return
    if (b.dataset.pose) S.pose = b.dataset.pose
    if (b.dataset.emote) S.emote = b.dataset.emote
    if (b.dataset.tog) S[b.dataset.tog] = !S[b.dataset.tog]
    if (b.dataset.act === 'fork') S.forkStart = clock.t
    if (b.dataset.voice) {
      audio?.pause()
      S.voice = b.dataset.voice
      audio = new Audio(`./lab/${b.dataset.voice}.mp3`)
      audio.onended = () => {
        S.voice = null
        sync()
      }
      audio.play()
    }
    sync()
  })
  sync()
}

const style = document.createElement('style')
style.textContent = `
#lab { position: fixed; left: 14px; top: 14px; width: 330px; max-height: calc(100vh - 28px); overflow: auto;
  background: rgba(20,16,24,.82); border: 1px solid rgba(255,255,255,.12); border-radius: 12px; padding: 12px 14px; font: 13px/1.35 system-ui, sans-serif; }
#lab h2 { margin: 0 0 4px; font-size: 18px; } #lab h2 small { font-weight: 400; color: #b9b2a6; font-size: 12px; display: block; }
#lab .note { color: #b9b2a6; margin: 4px 0 8px; font-size: 12px; }
#lab .grp { margin: 8px 0; } #lab .grp b { display: block; font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: #ffb454; margin-bottom: 4px; }
#lab a.btn { display: inline-block; text-decoration: none; margin: 2px; padding: 4px 8px; border-radius: 6px; border: 1px solid rgba(255,255,255,.2); color: #f4efe6; }
#lab a.btn.on { background: #ffb454; color: #1d1408; }
#lab button { margin: 2px; padding: 4px 8px; border-radius: 6px; border: 1px solid rgba(255,255,255,.2); background: none; color: #f4efe6; font: inherit; cursor: pointer; }
#lab button.on { background: #ffb454; color: #1d1408; border-color: #ffb454; }
#lab .line { font-style: italic; color: #e8dcc6; }`
document.head.appendChild(style)

// ---------------------------------------------------------------- frame
function resize() {
  renderer.setSize(innerWidth, innerHeight, false)
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
}
addEventListener('resize', resize)
resize()

const CAMS = {
  front: [[0, 1.25, 4.4], [0, 1.0, 0]],
  three: [[1.9, 1.5, 4.0], [0, 1.0, 0]],
  close: [[0.5, 1.55, 1.7], [0, 1.35, 0]],
  wide: [[1.6, 1.8, 5.6], [1.0, 0.8, 0]],
}
if (q.get('cam') && CAMS[q.get('cam')]) {
  camera.position.set(...CAMS[q.get('cam')][0])
  controls.target.set(...CAMS[q.get('cam')][1])
}

const base = { pos: new THREE.Vector3(), facing: 0 }
let yaw = THREE.MathUtils.degToRad(Number(q.get('yaw')) || 0)
let last = performance.now()
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000)
  last = now
  if (!STILL) clock.t += dt
  const t = clock.t
  if (S.spin) yaw += dt * 0.35

  let talk = 0
  if (audio && S.voice && voices[S.voice] && !audio.paused) {
    const v = voices[S.voice]
    const i = Math.floor(audio.currentTime * v.fps)
    talk = i < v.env.length ? (v.env.charCodeAt(i) - 48) / 9 : 0
  }
  if (q.has('talk')) talk = Number(q.get('talk')) || 0

  const her = {
    t,
    pos: base.pos,
    facing: yaw,
    pose: S.pose === 'idle' ? {} : { [S.pose]: 1 },
    emote: S.emote,
    walk: S.walk ? t * 1.6 : null,
    root: S.root,
    cursor: S.cursor && !talk,
    talk,
  }

  // fork demo
  const fu = S.forkStart == null ? null : STILL ? -S.forkStart : t - S.forkStart
  if (fu != null && fu >= 0 && fu < FORK + 0.6) {
    base.facing = yaw
    const f = forkAt(fu, base)
    child.exec(f.cap)
    child.set(f.o)
    Object.assign(her, f.her, { pose: { ...her.pose, ...(f.her.pose || {}) } })
    her.look = child.crown
    if (f.p) puffAt(child.root.position, f.p[0] === 'exec' ? f.p[1] : f.p[0] === 'reap' ? Math.max(0, (f.p[1] - 0.35) / 0.65) : f.p[1])
    else puff.visible = false
  } else {
    child.root.visible = false
    puff.visible = false
  }
  if (LINEUP) {
    shell.root.visible = false
    for (const { f, x } of lineup) f.set({ ...her, pos: new THREE.Vector3(x, 0, 0), look: null })
  } else shell.set(her)

  controls.update()
  renderer.render(scene, camera)
  if (!STILL) requestAnimationFrame(frame)
}
if (STILL) {
  // two passes so look-at targets that depend on the other figure settle
  frame(performance.now())
  frame(performance.now())
  document.body.classList.add('ready')
} else {
  requestAnimationFrame(frame)
  document.body.classList.add('ready')
}
