// Kernel City — an episode rendered live in three.js.
//
//   script.json  what happens (scenes, beats: who says what, staging, shots, cards)
//   timed.json   when (tools/tts.py, from the real narration; optional)
//   voice.mp3    the narration track (public/, optional)
//
// One clock, t. Every frame: timeline.at(t) -> state; the director poses the
// cast, dresses the city and places the camera from that state alone; the
// overlay layer draws captions and cards. Nothing reads the wall clock except
// the player that advances t, so ?video can step frames for capture.
//
// URL: ?t=SECONDS start there · ?scene=ID start at a scene · ?video capture mode
//      ?pr=0.75 render scale · ?debug free camera + HUD · ?post=0 skip the grade (no bloom)
//      ?look=NAME force a sky look for every scene (city/sky.js LOOKS: night rain morning wet blue dawn dusk day overcast)
//      ?world=textmode the same film in the Text Mode city (world/tm/, post-tm.js)
//      ?world=board the same film on the living circuit board (world/board/, post-board.js; design/BOARD.md)
//      ?cast=toon|typeset|ascii3d dress the cast another way (world/casts.js; default: the world's own)
import * as THREE from 'three'
import script from './data/script.json'
import { Timeline } from './timeline.js'
import { buildCity } from './world/city.js'
import { buildCast } from './world/characters.js'
import { CASTS, castStyle, defaultCast } from './world/casts.js'
import { buildDirector } from './direct/director.js'
import { Overlay } from './overlay.js'
import { Player } from './player.js'
import { buildPost, registrationAt } from './post.js'
import { buildTmCity } from './world/tm/city.js'
import * as postTm from './post-tm.js'
import { buildBoardCity } from './world/board/city.js'
import * as postBoard from './post-board.js'

const params = new URLSearchParams(location.search)
const VIDEO = params.has('video')
const DEBUG = params.has('debug')
const TEXTMODE = params.get('world') === 'textmode'
const BOARD = params.get('world') === 'board'
// The play bar's pickers. Worlds: the first is the default (no ?world=);
// choosing one reloads at the same second. Casts (world/casts.js): each world
// has its own default (no ?cast=); choosing one reloads too. Tracks: every
// file shares the film's timing (timed.json), so the player swaps them live;
// files in public/.
const WORLDS = [
  { id: 'city', label: 'Clockwork' },
  { id: 'textmode', label: 'Text Mode' },
  { id: 'board', label: 'Motherboard' },
]
const WORLD = WORLDS.some((w) => w.id === params.get('world')) ? params.get('world') : WORLDS[0].id
const CAST = castStyle()
const TRACKS = [
  { id: 'mix', label: 'Full mix', file: 'soundtrack.mp3' },
  { id: 'mix-clean', label: 'Full mix, clean Dee', file: 'soundtrack-clean.mp3' },
  { id: 'voices', label: 'Voices only', file: 'voice.mp3' },
  { id: 'score', label: 'Score only', file: 'music.mp3' },
]
if (TEXTMODE) document.body.classList.add('world-textmode') // style.css: the console overlay
if (BOARD) document.body.classList.add('world-board')

// timed.json is optional; import.meta.glob lets the build succeed without it.
const timedMod = import.meta.glob('./data/timed.json', { eager: true })
const timed = Object.values(timedMod)[0]?.default || null

const timeline = new Timeline(script, timed)

// ---------------------------------------------------------------- renderer
const canvas = document.getElementById('gl')
// with the grade on, the scene is multisampled in post.js's HDR target, so the
// canvas itself needs no antialiasing
const renderer = new THREE.WebGLRenderer({ canvas, antialias: params.get('post') === '0', powerPreference: 'high-performance', preserveDrawingBuffer: VIDEO })
const PR = Number(params.get('pr')) || 1
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1) * PR)
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.15 // only used with ?post=0; the grade does its own
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 4000)
camera.position.set(0, 120, 260)
camera.lookAt(0, 0, 0)

const city = TEXTMODE ? buildTmCity(scene, script) : BOARD ? buildBoardCity(scene, script, { renderer, timeline }) : buildCity(scene, script, { renderer })
if (params.get('look')) city.setLook(params.get('look'))
const cast = buildCast(scene, script)
const overlay = new Overlay(script, timeline, { camera })
const director = buildDirector({ scene, camera, renderer, city, cast, script, timeline, overlay })
// the grade: bloom, tone map, split tone, vignette, grain, the lens fringe (post.js)
const post = (TEXTMODE ? postTm.buildPost : BOARD ? postBoard.buildPost : buildPost)(renderer, { enabled: params.get('post') !== '0' })
const regAt = TEXTMODE ? postTm.registrationAt : BOARD ? postBoard.registrationAt : registrationAt

// ---------------------------------------------------------------- sizing
// The film is framed 16:9. Wider or taller windows letterbox it, so every
// viewer (and the capture) sees the same composition.
const frame = { w: 0, h: 0, x: 0, y: 0 }
function resize() {
  const W = window.innerWidth
  const H = window.innerHeight
  let w = W
  let h = Math.round((W * 9) / 16)
  if (h > H) {
    h = H
    w = Math.round((H * 16) / 9)
  }
  frame.w = w
  frame.h = h
  frame.x = Math.floor((W - w) / 2)
  frame.y = Math.floor((H - h) / 2)
  renderer.setSize(w, h, false)
  post.setSize()
  Object.assign(canvas.style, { width: `${w}px`, height: `${h}px`, left: `${frame.x}px`, top: `${frame.y}px` })
  document.documentElement.style.setProperty('--fw', `${w}px`)
  document.documentElement.style.setProperty('--fh', `${h}px`)
  document.documentElement.style.setProperty('--fx', `${frame.x}px`)
  document.documentElement.style.setProperty('--fy', `${frame.y}px`)
  // 1 "film unit" = 1/1000 of the frame width; the overlay sizes type with it
  document.documentElement.style.setProperty('--u', `${w / 1000}px`)
  camera.aspect = 16 / 9
  camera.updateProjectionMatrix()
}
window.addEventListener('resize', resize)
resize()

// ---------------------------------------------------------------- debug camera
let free = null
if (DEBUG) {
  import('three/examples/jsm/controls/OrbitControls.js').then(({ OrbitControls }) => {
    free = new OrbitControls(camera, canvas)
    free.enabled = false
    window.addEventListener('keydown', (e) => {
      if (e.key === 'f') {
        free.enabled = !free.enabled
        console.log('free camera', free.enabled)
      }
    })
  })
}

// ---------------------------------------------------------------- render one moment
let lastState = null
function render(t) {
  const state = timeline.at(t)
  lastState = state
  city.update(state)
  // the director sets the figures it stages; cast.update then hides the rest
  if (!(free && free.enabled)) director.update(state)
  else director.update({ ...state, freeCamera: true })
  cast.update(state)
  overlay.update(state)
  post.render(scene, camera, regAt(overlay.registration, state.t))
  return state
}

// ---------------------------------------------------------------- start
const startAt = (() => {
  if (params.has('t')) return Number(params.get('t')) || 0
  const id = params.get('scene')
  const sc = id && timeline.scenes.find((s) => s.id === id)
  return sc ? sc.t0 : null
})()

async function boot() {
  // Wait for fonts so the first frame's canvas-drawn signs use the real face.
  await document.fonts?.ready
  await city.ready?.()

  // The first sight of every set compiles shaders and uploads buffers (three.js
  // does both lazily on first draw), which hitched 15-48 ms at the cuts. Do it
  // now instead: render every scene and beat opening, every beat's middle and a
  // sample every second of film. render() is a pure function of t, so this
  // leaves nothing behind but warm GPU state; the real start frame follows.
  const t0 = performance.now()
  const warm = new Set()
  for (const s of timeline.scenes) {
    warm.add(s.t0 + 0.05)
    for (const b of s.beats) {
      warm.add(b.t0 + 0.05)
      warm.add((b.t0 + b.t1) / 2)
    }
  }
  for (let t = 0; t < timeline.total; t += 1) warm.add(t)
  for (const t of warm) render(t)
  if (DEBUG) console.log(`pre-warm: ${warm.size} renders in ${Math.round(performance.now() - t0)} ms`)

  if (VIDEO) {
    document.body.classList.add('video')
    let fps = timeline.fps
    window.__film = {
      timeline,
      video: {
        load(opts = {}) {
          fps = opts.fps || timeline.fps
          return { fps, total: timeline.total, frames: Math.ceil(timeline.total * fps) }
        },
        frame(n) {
          const s = render(n / fps)
          return { scene: s.scene.id, beat: s.beatIndex }
        },
        seek(n) {
          render(n / fps)
        },
      },
    }
    render(startAt ?? 0)
  } else {
    const player = new Player({ timeline, render, startAt, debug: DEBUG, worlds: WORLDS, world: WORLD, casts: CASTS, cast: CAST, castDefault: defaultCast(params.get('world')), tracks: TRACKS })
    window.__film = { timeline, player, render, state: () => lastState }
  }
  document.body.classList.add('ready')
}
boot()
