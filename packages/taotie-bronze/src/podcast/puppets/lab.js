// POUR DECISIONS — pose lab: both puppets on the kit's stage, a slider per channel,
// expression presets, and hooks for tools (window.__lab).
//
// URL: ?p=ding|yi|both (default both) &ui=0 (no chrome, deterministic) &q=<quality>
//      &patina=<preset> &view=front|face|three-quarter

import * as THREE from 'three'
import * as kit from '../vendor/kit/index.js'
import { Stage } from '../vendor/app/stage.js'
import { PUPPETS } from './index.js'
import { EXPRESSIONS } from './expressions.js'

const qs = new URLSearchParams(location.search)
const UI = qs.get('ui') !== '0'
const WHICH = qs.get('p') || 'both'
const Q = Number(qs.get('q') || 1)
document.documentElement.dataset.ui = UI ? '1' : '0'
document.documentElement.dataset.ready = '0'

const canvas = document.getElementById('gl')
const stage = new Stage(canvas, { deterministic: !UI, pixelRatio: Number(qs.get('dpr') || 1) })
stage.setAutoRotate(false)
kit.ReliefMap.anisotropy = Math.min(8, stage.renderer.capabilities.getMaxAnisotropy())
const statusEl = document.getElementById('status')
const captionEl = document.getElementById('caption')
const setStatus = (t) => (statusEl.textContent = t)

const ids = WHICH === 'both' ? ['ding', 'yi'] : WHICH === 'all' ? ['ding', 'yue', 'yi'] : [WHICH]
const puppets = {}
const poses = {}
const group = new THREE.Group()
group.name = 'lab'
let current = ids[0]
let viewName = qs.get('view') || 'front'

// two-shot staging: DING screen-left on the floor, YI screen-right on a riser at a scale where the eye lines meet
const YI_SCALE = 4.2
function stageBoth() {
  const d = puppets.ding, y = puppets.yi
  d.object.position.set(-640, 0, 0)
  d.object.rotation.y = 12 * (Math.PI / 180)
  y.object.scale.setScalar(YI_SCALE)
  const riser = Math.max(0, d.info.eyeLine - y.info.eyeLine * YI_SCALE)
  y.object.position.set(620, riser, 60)
  y.object.rotation.y = -14 * (Math.PI / 180)
  if (!group.getObjectByName('riser')) {
    const mat = new THREE.MeshStandardMaterial({ color: '#2b2722', roughness: 0.9, metalness: 0, envMapIntensity: 0.3 })
    const box = new THREE.Mesh(new THREE.BoxGeometry(y.info.width * YI_SCALE * 1.35, riser, y.info.depth * YI_SCALE * 1.5), mat)
    box.name = 'riser'
    box.position.set(620, riser / 2, 60)
    box.castShadow = box.receiveShadow = true
    group.add(box)
  }
}

const VIEWS = {
  front: () => ({ azimuth: 0, elevation: 5, fov: 28, fit: 1.04 }),
  'three-quarter': () => ({ azimuth: 28, elevation: 7, fov: 28, fit: 1.04 }),
  face: () => {
    const p = puppets[current]
    const o = p.object
    o.updateMatrixWorld(true)
    const c = new THREE.Vector3(...p.info.face.center).applyMatrix4(o.matrixWorld)
    const k = o.scale.x
    return { azimuth: 0, elevation: 3, fov: 24, fit: (p.info.face.width * k * 0.42) / stage.R, target: c.toArray() }
  },
}

async function boot() {
  const t0 = performance.now()
  for (const id of ids) {
    const mod = (await PUPPETS[id]()).default
    setStatus(`casting ${mod.name}…`)
    const p = await mod.build(kit, {
      quality: Q,
      onProgress: async (f, what) => {
        setStatus(`casting ${mod.name} · ${what} ${Math.round(f * 100)}%`)
        await new Promise((r) => setTimeout(r, 0))
      },
    })
    puppets[id] = p
    poses[id] = {}
    group.add(p.object)
  }
  if (ids.includes('ding') && ids.includes('yi')) stageBoth()
  if (ids.includes('yue') && ids.length > 1) {
    // the AXE between them, a step back
    puppets.yue.object.position.set(0, 0, -120)
    puppets.ding.object.position.x = -1080
    puppets.yi.object.position.x = 960
    group.getObjectByName('riser').position.x = 960
  }
  const preset = qs.get('patina') || (ids.length > 1 ? 'houmuwu' : ids[0] === 'ding' ? 'houmuwu' : ids[0] === 'yue' ? 'excavated-green' : 'met-fangyi')
  kit.setPatina({ ...defaults(), ...kit.PATINA_PRESETS[preset] })
  stage.setContent(group)
  setView(viewName)
  if (UI) buildUI()
  await stage.frame()
  lab.buildMs = Math.round(performance.now() - t0)
  setStatus(`ready · built in ${(lab.buildMs / 1000).toFixed(1)} s`)
  document.documentElement.dataset.ready = '1'
}

function defaults() {
  const o = {}
  for (const [k, d] of Object.entries(kit.PATINA_PARAMS)) o[k] = d.default
  return o
}

function setView(name) {
  viewName = typeof name === 'string' ? name : 'custom'
  const v = typeof name === 'string' ? (VIEWS[name] || VIEWS.front)() : name
  stage.setView(v)
}

function setPose(id, pose) {
  poses[id] = { ...pose }
  puppets[id].setPose(poses[id])
  stage.dirty = true
  if (UI && id === current) syncSliders()
}

// ------------------------------------------------------------------ tool hooks

const lab = {
  ready: null,
  puppets,
  kit,
  stage,
  setPose,
  frame: () => stage.frame(),
  view: (v) => { setView(v); return stage.frame() },
  focus: (id) => { current = id; if (UI) buildUI() },
  caption: (t) => { captionEl.textContent = t || '' },
  /**
   * Render a contact sheet in-page: for each item { label, pose, id?, view? } set the pose, render one frame
   * at the current canvas size, draw it into a grid with its label. Returns a JPEG data URL.
   */
  sheet(items, { cols = 6, quality = 0.9, title = '' } = {}) {
    const cw = canvas.width, chh = canvas.height
    const rows = Math.ceil(items.length / cols)
    const head = title ? 34 : 0
    const out = document.createElement('canvas')
    out.width = cw * cols
    out.height = chh * rows + head
    const g = out.getContext('2d')
    g.fillStyle = '#0b0a09'
    g.fillRect(0, 0, out.width, out.height)
    if (title) {
      g.fillStyle = '#e8dcc8'
      g.font = '600 20px ui-sans-serif, system-ui, sans-serif'
      g.fillText(title, 12, 24)
    }
    items.forEach((it, i) => {
      for (const id of ids) puppets[id].setPose(it.poses?.[id] ?? (id === (it.id || current) ? it.pose : poses[id]) ?? {})
      if (it.view) setView(it.view)
      stage.render()
      const x = (i % cols) * cw, y = head + Math.floor(i / cols) * chh
      g.drawImage(canvas, x, y)
      g.strokeStyle = '#000'
      g.lineWidth = 2
      g.strokeRect(x + 1, y + 1, cw - 2, chh - 2)
      g.font = '600 15px ui-sans-serif, system-ui, sans-serif'
      const tw = g.measureText(it.label).width
      g.fillStyle = 'rgba(0,0,0,0.6)'
      g.fillRect(x + 6, y + 6, tw + 12, 22)
      g.fillStyle = '#f2e6d0'
      g.fillText(it.label, x + 12, y + 22)
    })
    for (const id of ids) puppets[id].setPose(poses[id])
    stage.dirty = true
    return out.toDataURL('image/jpeg', quality)
  },
  /** ms per setPose (average over n random poses) and ms per rendered frame (GPU-synced). */
  bench({ n = 200, frames = 30 } = {}) {
    const res = {}
    let seed = 1
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    for (const id of ids) {
      const p = puppets[id]
      const list = Array.from({ length: n }, () => {
        const pose = {}
        for (const [k, c] of Object.entries(p.channels)) pose[k] = c.min + (c.max - c.min) * rnd()
        return pose
      })
      const t0 = performance.now()
      for (const pose of list) p.setPose(pose)
      res[id] = { setPoseMs: (performance.now() - t0) / n }
    }
    const gl = stage.renderer.getContext()
    const px = new Uint8Array(4)
    stage.render()
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
    const t1 = performance.now()
    for (let i = 0; i < frames; i++) {
      for (const id of ids) puppets[id].setPose({ jaw: (i % 7) / 7, gazeX: Math.sin(i), turn: Math.sin(i * 0.3) * 0.3 })
      stage.render()
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
    }
    res.frameMs = (performance.now() - t1) / frames
    res.info = stage.renderer.info.render
    for (const id of ids) puppets[id].setPose(poses[id])
    return res
  },
}
window.__lab = lab
lab.ready = boot().catch((e) => {
  console.error(e)
  setStatus('error: ' + e.message)
  document.documentElement.dataset.ready = 'error'
  throw e
})

// ------------------------------------------------------------------------- UI

let sliders = {}
function buildUI() {
  const panel = document.getElementById('panel')
  panel.innerHTML = ''
  const h = (tag, props = {}, ...kids) => {
    const e = Object.assign(document.createElement(tag), props)
    for (const k of kids) e.append(k)
    return e
  }
  if (ids.length > 1) {
    const b = h('div', { className: 'btns' })
    for (const id of ids) {
      const btn = h('button', { textContent: puppets[id].object.name.toUpperCase(), className: id === current ? 'on' : '' })
      btn.onclick = () => { current = id; buildUI(); if (viewName === 'face') setView('face') }
      b.append(btn)
    }
    panel.append(h('h2', { textContent: 'Puppet' }), b)
  }
  const vb = h('div', { className: 'btns' })
  for (const v of ['front', 'three-quarter', 'face']) {
    const btn = h('button', { textContent: v, className: v === viewName ? 'on' : '' })
    btn.onclick = () => { setView(v); buildUI() }
    vb.append(btn)
  }
  panel.append(h('h2', { textContent: 'View' }), vb)
  const eb = h('div', { className: 'btns' })
  for (const [name, pose] of Object.entries(EXPRESSIONS)) {
    const btn = h('button', { textContent: name })
    btn.onclick = () => setPose(current, pose)
    eb.append(btn)
  }
  const reset = h('button', { textContent: 'reset' })
  reset.onclick = () => setPose(current, {})
  eb.append(reset)
  panel.append(h('h2', { textContent: 'Expressions' }), eb)
  const p = puppets[current]
  panel.append(h('h2', { textContent: 'Channels — ' + p.object.name }))
  sliders = {}
  for (const [k, c] of Object.entries(p.channels)) {
    const inp = h('input', { type: 'range', min: c.min, max: c.max, step: 0.01, value: poses[current][k] ?? c.default, title: c.doc })
    const out = h('output', { textContent: Number(inp.value).toFixed(2) })
    inp.oninput = () => {
      out.textContent = Number(inp.value).toFixed(2)
      poses[current] = { ...poses[current], [k]: Number(inp.value) }
      p.setPose(poses[current])
      stage.dirty = true
    }
    sliders[k] = { inp, out, c }
    panel.append(h('div', { className: 'row' }, h('label', { textContent: k, title: c.doc }), inp, out))
  }
}
function syncSliders() {
  for (const [k, s] of Object.entries(sliders)) {
    const v = poses[current][k] ?? s.c.default
    s.inp.value = v
    s.out.textContent = Number(v).toFixed(2)
  }
}
