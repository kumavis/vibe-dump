// The show engine: puppets on the set, performance, cameras, looks, patina,
// overlays. seek(t) is stateless: everything on screen is a function of t and
// the loaded clip.
import * as THREE from 'three'
import * as kit from '../vendor/kit/index.js'
import { patina, setPatina, setPatinaVessel } from '../vendor/kit/index.js'
import { STUB_PUPPETS } from './stub-puppets.js'
import * as setKit from './set-kit.js'
import { Performance } from './perform.js'
import { Cameraman } from './camera.js'
import { LookTrack, PatinaTrack } from './looks.js'
import { Overlays } from './overlays.js'
import { registerPuppetEmotions } from './emotions.js'
import { ParamTrack } from './params.js'
import { Board, BOARD_CSS } from './board.js'
import { Blocking, BLOCKING_VERBS, defaultMarks } from './blocking.js'
import { Tethers } from './tether.js'
import { clamp, resolveTime } from './timeline.js'

const DEG = Math.PI / 180
const realPuppets = import.meta.glob('../puppets/index.js')
// set modules are auto-discovered: every sets/<id>.js is a set (files starting with _ are not listed,
// but can still be loaded by explicit id — e.g. ?set=_template)
const setModules = import.meta.glob('./sets/*.js')
const setPath = (id) => `./sets/${id}.js`
export const SET_IDS = Object.keys(setModules).map((k) => k.slice(7, -3)).filter((id) => !id.startsWith('_')).sort()
export async function loadSetModule(id) {
  const f = setModules[setPath(id)]
  if (!f) return null
  return (await f()).default
}

export const SPEAKER_COLORS = { ding: '#d8b06a', yi: '#7cc4ae', yue: '#d98a6e' }

async function loadPuppetModules(useStub) {
  const real = realPuppets['../puppets/index.js']
  if (!useStub && real) {
    try {
      const mod = await real()
      if (mod.PUPPETS?.ding && mod.PUPPETS?.yi) return { source: 'real', table: mod.PUPPETS }
    } catch (e) {
      console.warn('[pod] real puppets failed to import, using stubs:', e)
    }
  }
  return { source: 'stub', table: STUB_PUPPETS }
}

export class Show {
  constructor({ canvas, overlayRoot, gradeEl, framesEl, pixelRatio = 1, stub = false, quality = 1 }) {
    this.canvas = canvas
    this.overlayRoot = overlayRoot
    this.gradeEl = gradeEl
    this.framesEl = framesEl
    this.opts = { stub, quality }
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' })
    r.setPixelRatio(pixelRatio)
    r.outputColorSpace = THREE.SRGBColorSpace
    r.toneMapping = THREE.ACESFilmicToneMapping
    r.toneMappingExposure = 0.85
    r.shadowMap.enabled = true
    r.shadowMap.type = THREE.PCFSoftShadowMap
    r.autoClear = false
    this.renderer = r
    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(30, 16 / 9, 10, 100000)
    this.clip = null
    this.resize()
  }

  resize() {
    this.W = window.innerWidth
    this.H = window.innerHeight
    this.renderer.setSize(this.W, this.H, false)
  }

  async init() {
    const { source, table } = await loadPuppetModules(this.opts.stub)
    this.puppetSource = source
    this.puppetTable = table
    this.puppets = {}
    this.castIds = ['ding', 'yi'] // + any extra cast a clip names (loaded on demand)
    for (const id of ['ding', 'yi']) {
      let def = (await table[id]()).default
      try {
        this.puppets[id] = await def.build(kit, { quality: this.opts.quality })
      } catch (e) {
        if (source !== 'real') throw e
        console.warn(`[pod] real puppet ${id} failed to build, using stub:`, e)
        def = (await STUB_PUPPETS[id]()).default
        this.puppets[id] = await def.build(kit, {})
        this.puppetSource = 'mixed'
      }
    }
    this._createSlots()
  }

  // ------------------------------------------------------------ staging
  /** the default staging, in the form set modules override: x/y/z ground point (mm), yaw (°), height (mm) */
  defaultStaging() {
    const P = this.puppets
    const HD = 1000 // DING's height in world mm; YI ≈ 1/1.5 of it
    const height = { ding: HD, yi: HD / 1.5 }
    const scale = { ding: height.ding / P.ding.info.height, yi: height.yi / P.yi.info.height }
    const wD = P.ding.info.width * scale.ding, wY = P.yi.info.width * scale.yi
    const gap = HD * 0.32
    const eyeD = P.ding.info.eyeLine * scale.ding
    const eyeY = P.yi.info.eyeLine * scale.yi
    const riser = Math.max(0, eyeD - eyeY)
    const xD = -(gap / 2 + wD / 2), xY = gap / 2 + wY / 2 + wY * 0.15
    const shift = -(xD - wD / 2 + xY + wY / 2) / 2
    return {
      ding: { x: xD + shift, y: 0, z: 0, yaw: 20, height: height.ding },
      yi: { x: xY + shift, y: riser, z: HD * 0.06, yaw: -24, height: height.yi },
      riser, // the height that puts YI's eyes level with DING's (the studio builds a riser this tall)
      daisH: 130, // the studio dais thickness below y = 0
      ...this._extraStaging(xD + shift, xY + shift),
    }
  }

  /**
   * extra cast members stand on the dais to YI's right (screen-right), turned in toward the others,
   * keeping their built proportions to DING: height = DING's 1000 mm × (info.height / DING's info.height),
   * × cast.<id>.scale if the clip gives one. A set or a clip can move them (staging, cast.<id>.pos, blocking).
   */
  _extraStaging(xD, xY) {
    const out = {}
    const P = this.puppets
    const wY = P.yi.info.width * ((1000 / 1.5) / P.yi.info.height)
    let x = xY + wY / 2 + 170
    for (const id of this.castIds.slice(2)) {
      const I = P[id].info
      const height = 1000 * (I.height / P.ding.info.height) * (this._castScale?.[id] ?? 1)
      const w = (I.width * height) / I.height
      out[id] = { x: x + w / 2, y: 0, z: 200, yaw: -32, height }
      x += w + 170
    }
    return out
  }

  _createSlots() {
    this.slots = {}
    for (const id of ['ding', 'yi']) this._addSlot(id)
    this._applyStaging(this.defaultStaging())
    this._patinaHooks()
  }

  _addSlot(id) {
    {
      const p = this.puppets[id]
      const slot = new THREE.Group()
      const spinner = new THREE.Group()
      slot.add(spinner)
      spinner.add(p.object)
      this.scene.add(slot)
      p.object.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = true
          o.receiveShadow = true
        }
      })
      this.slots[id] = { slot, spinner, scale: 1 }
    }
  }

  /** load and stage an extra cast member (e.g. yue) the first time a clip names it */
  async _ensurePuppet(id) {
    if (this.puppets[id]) return true
    const loader = this.puppetTable?.[id]
    if (!loader) return false
    const def = (await loader()).default
    this.puppets[id] = await def.build(kit, { quality: this.opts.quality })
    this._addSlot(id)
    this._hookPatina(id)
    for (const m of this.puppets[id].materials || []) if (!this._envBase.has(m)) this._envBase.set(m, m.envMapIntensity ?? 1)
    return true
  }

  /** place the hosts and measure the layout every set and shot is built from */
  _applyStaging(st) {
    const P = this.puppets
    const layout = { riser: st.riser, daisH: st.daisH, staging: st, ...(this.castIds.length > 2 ? { extras: this.castIds.slice(2) } : {}) }
    for (const id of this.castIds) {
      const p = P[id]
      const h = st[id]
      const base = new THREE.Vector3(h.x, h.y, h.z)
      const yaw = h.yaw * DEG
      const s = h.height / p.info.height
      const { slot } = this.slots[id]
      slot.position.copy(base)
      slot.rotation.set(0, yaw, 0)
      slot.scale.setScalar(s)
      slot.updateMatrixWorld(true)
      const toW = (v) => new THREE.Vector3(...v).applyMatrix4(slot.matrixWorld)
      const I = p.info
      const halfX = (I.width / 2) * s * Math.abs(Math.cos(yaw)) + (I.depth / 2) * s * Math.abs(Math.sin(yaw))
      const box = new THREE.Box3()
      for (const cx of [-1, 1]) for (const cy of [0, 1]) for (const cz of [-1, 1]) box.expandByPoint(toW([(cx * I.width) / 2, cy * I.height, (cz * I.depth) / 2]))
      layout[id] = {
        base: base.clone(),
        yaw,
        scale: s,
        H: I.height * s,
        W: I.width * s,
        D: I.depth * s,
        face: toW(I.face.center),
        faceW: I.face.width * s,
        faceH: I.face.height * s,
        eye: toW([I.face.center[0], I.eyeLine, I.face.center[2]]),
        mouth: toW(I.mouth),
        top: toW(I.top),
        extentL: base.x - halfX,
        extentR: base.x + halfX,
        box, // world AABB of the rest pose
        info: I,
      }
      this.slots[id].scale = s
    }
    this.layout = layout
  }

  /** a rough layout for a staging (marks need it before the hosts are placed) */
  _measureStatic(st) {
    const out = { riser: st.riser, daisH: st.daisH, staging: st }
    for (const k of this.castIds) {
      const I = this.puppets[k].info, s = st[k].height / I.height
      out[k] = { base: new THREE.Vector3(st[k].x, st[k].y, st[k].z), H: I.height * s, W: I.width * s, D: I.depth * s, extentL: st[k].x - (I.width * s) / 2, extentR: st[k].x + (I.width * s) / 2 }
    }
    return out
  }

  /** the layout as blocked at time t (for shots), without touching the slots */
  _measure(t) {
    const P = this.puppets, st = this.layout.staging
    const out = { riser: this.layout.riser, daisH: this.layout.daisH, staging: st }
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler()
    if (this.castIds.length > 2) out.extras = this.castIds.slice(2)
    for (const id of this.castIds) {
      const b = this.blocking.at(id, t)
      const I = P[id].info, s = st[id].height / I.height, yaw = b.yaw * DEG
      const base = new THREE.Vector3(b.x, b.y, b.z)
      m.compose(base, q.setFromEuler(e.set(0, yaw, 0)), new THREE.Vector3(s, s, s))
      const toW = (v) => new THREE.Vector3(...v).applyMatrix4(m)
      const halfX = (I.width / 2) * s * Math.abs(Math.cos(yaw)) + (I.depth / 2) * s * Math.abs(Math.sin(yaw))
      // a host far off to the side (an exit to an off-stage mark) keeps its home spot for framing,
      // so `wide` and friends frame the stage, not the wings
      const home = this.layout[id]
      const mid = (st.ding.x + st.yi.x) / 2
      const ext = this._stageExtent
      const off = this.clip?.direction.style?.offstageClamp === false ? false
        : ext ? b.x < ext.xMin || b.x > ext.xMax || b.z < (ext.zMin ?? -1e9) || b.z > (ext.zMax ?? 1e9)
        : Math.abs(b.x - mid) > Math.max(2600, Math.abs(home.base.x - mid) + 1800)
      if (off) {
        out[id] = { ...home, offstage: true }
        continue
      }
      out[id] = {
        ...this.layout[id], base, yaw, face: toW(I.face.center), eye: toW([I.face.center[0], I.eyeLine, I.face.center[2]]),
        mouth: toW(I.mouth), top: toW(I.top), extentL: base.x - halfX, extentR: base.x + halfX,
      }
    }
    return out
  }

  _patinaHooks() {
    const P = this.puppets
    // per-puppet patina: shared uniforms are swapped in just before each mesh draws
    this._patinaState = {}
    this._patinaCur = null
    this._vessel = {}
    this._envBase = new Map()
    for (const id of ['ding', 'yi']) this._hookPatina(id)
  }

  _hookPatina(id) {
    const P = this.puppets
    {
      const p = P[id]
      setPatinaVessel(p.object)
      this._vessel[id] = { min: patina.vesselMin.value.clone(), size: patina.vesselSize.value.clone(), inv: new THREE.Matrix4() }
      const apply = () => this._applyPatina(id)
      p.object.traverse((o) => {
        // every mesh, not only PatinaMaterial ones: rig parts may patch the patina shader
        // into other materials, and must never inherit the previous frame's uniforms
        if (!o.isMesh) return
        const prev = o.onBeforeRender
        o.onBeforeRender = function (...a) {
          apply()
          if (prev && prev !== THREE.Object3D.prototype.onBeforeRender) prev.apply(this, a)
        }
      })
      this._envBase ??= new Map()
      for (const m of p.materials || []) if (!this._envBase.has(m)) this._envBase.set(m, m.envMapIntensity ?? 1)
    }
  }

  _applyPatina(id) {
    if (this._patinaCur === id) return
    this._patinaCur = id
    const st = this._patinaState[id]
    if (st) setPatina(st)
    const v = this._vessel[id]
    patina.vesselInverse.value.copy(v.inv)
    patina.vesselMin.value.copy(v.min)
    patina.vesselSize.value.copy(v.size)
  }

  // ------------------------------------------------------------- loading
  async load({ voice, direction = {}, id, set: setOverride }) {
    direction = { ...direction, id: direction.id ?? id ?? voice.id }
    // the cast: DING and YI always; extras (yue …) only when the clip names them in direction.cast
    const castWarnings = []
    const extras = []
    for (const k of Object.keys(direction.cast || {})) {
      if (k === 'ding' || k === 'yi') continue
      if (await this._ensurePuppet(k)) extras.push(k)
      else castWarnings.push(`unknown cast member "${k}"`)
    }
    this.castIds = ['ding', 'yi', ...extras]
    this._castScale = Object.fromEntries(extras.filter((k) => typeof direction.cast[k].scale === 'number').map((k) => [k, direction.cast[k].scale]))
    for (const k of extras) if (this.puppets[k].presets) registerPuppetEmotions(k, this.puppets[k].presets)
    // time references to cut lines (dropped from the build) still resolve, but are almost certainly stale
    {
      const cut = new Set((voice.lines || []).filter((l) => l.cut).map((l) => l.i))
      if (cut.size) {
        const src = JSON.stringify(direction)
        const hit = new Set([...src.matchAll(/"L(\d+)/g), ...src.matchAll(/"line":\s*(\d+)/g)].map((m) => +m[1]).filter((i) => cut.has(i)))
        if (hit.size) castWarnings.push(`direction refers to cut line(s) ${[...hit].map((i) => 'L' + i).join(', ')} (start == end; anything timed on them happens at that instant)`)
      }
    }
    // a speaker in voice.json with no puppet and not declared off-screen is probably a mistake
    for (const sp of new Set((voice.lines || []).map((l) => l.speaker).filter(Boolean))) {
      if (!this.castIds.includes(sp) && !direction.speakers?.[sp]) castWarnings.push(`speaker "${sp}" has lines but no puppet in this clip — add it to direction.cast, or declare it off-screen in direction.speakers`)
    }
    for (const [k, sl] of Object.entries(this.slots)) if (!this.castIds.includes(k)) sl.slot.visible = false
    for (const k of extras) this.slots[k].slot.visible = true
    const castPos = Object.fromEntries(this.castIds.filter((k) => direction.cast?.[k]?.pos).map((k) => [k, direction.cast[k].pos]))
    const setWarnings = await this._useSet(setOverride || direction.style?.set || 'studio', direction.style?.setOptions || {}, castPos)
    const cast = {}
    for (const id of this.castIds) {
      const other = id === 'ding' ? 'yi' : 'ding'
      const local = this.layout[other].face.clone().applyMatrix4(this.slots[id].slot.matrixWorld.clone().invert())
      cast[id] = { channels: this.puppets[id].channels, s: Math.sign(local.x) || 1 }
    }
    this.perf = new Performance(voice, direction, cast)
    const refs = this.perf.refLines // speech and sfx entries: anything "L<i>" may point at
    this.cams = new Cameraman(this.layout, direction, refs, this.perf.impacts(), direction.seed ?? 1, this.setInfo)
    if (this.castIds.length > 2) {
      const st = this.layout.staging
      const marks = { ...defaultMarks(this.layout, st), ...(this.setDef.marks ? this.setDef.marks(this.layout, setKit) : {}) }
      this.cams.addMarkShots(marks, this.layout)
    }
    this.cams.track = (who, time) => (this.blocking ? this._measure(time)[who]?.base.clone() : this.layout[who]?.base.clone()) || new THREE.Vector3()
    this.looks = new LookTrack(direction, refs, this.setDef.look)
    this.patinaTrack = new PatinaTrack(direction, refs, this.castIds)
    // a puppet with its own patina adapter (kit-next): its starting preset is its baseline
    for (const k of extras) {
      const start = direction.cast?.[k]?.patina
      this.puppets[k].patina?.setBaseline?.(typeof start === 'string' ? start : 'excavated-green')
    }
    this.params = new ParamTrack(direction, refs, this.setDef.params)
    // the board (diagram layer): only for clips that have one
    this._boardHost?.remove()
    this.board = null
    if (direction.board) {
      if (!document.getElementById('board-css')) {
        const st = document.createElement('style')
        st.id = 'board-css'
        st.textContent = BOARD_CSS
        document.head.appendChild(st)
      }
      this._boardHost = document.createElement('div')
      this._boardHost.id = 'board'
      Object.assign(this._boardHost.style, { position: 'fixed', inset: '0', pointerEvents: 'none' })
      this.overlayRoot.parentNode.insertBefore(this._boardHost, this.overlayRoot)
      this.board = new Board(this._boardHost, direction.board, refs)
    }
    this.overlays = new Overlays(this.overlayRoot, { voice, direction, speakerColors: SPEAKER_COLORS, refLines: refs })
    // hidden hosts: cast.<who>.hidden = [{ from, to }] — not rendered, no shadow, no contact blot
    this.hidden = {}
    for (const id of this.castIds) {
      const h = direction.cast?.[id]?.hidden
      const list = h === true ? [{ from: -1e9, to: 1e9 }] : Array.isArray(h) ? h : h ? [h] : []
      this.hidden[id] = list.map((r) => ({ from: resolveTime(r.from ?? -1e9, refs), to: resolveTime(r.to ?? 1e9, refs) }))
    }
    this._resonanceRig(this.perf.usesResonance())
    // blocking: only when the clip moves someone
    this.blocking = null
    if (direction.blocking || (direction.cues || []).some((c) => BLOCKING_VERBS.has(c.do))) {
      const st = this.layout.staging
      const marks = { ...defaultMarks(this.layout, st) }
      for (const id of this.castIds) marks['home-' + id] = { x: st[id].x, y: st[id].y, z: st[id].z, yaw: st[id].yaw }
      Object.assign(marks, this.setDef.marks ? this.setDef.marks(this.layout, setKit) : {})
      // a tow on a tether keeps the hosts within the chain's reach
      const tl = Object.fromEntries((direction.tethers || []).map((d, k) => [d.id ?? `tether${k}`, d.length ?? 1500]))
      const dir2 = { ...direction, cues: (direction.cues || []).map((c) => (c.do === 'tow' && c.tether && tl[c.tether] && c.maxSep == null ? { ...c, maxSep: tl[c.tether] - (c.margin ?? 150) } : c)) }
      this.blocking = new Blocking(dir2, refs, st, marks, this.castIds)
    }
    // tethers (a chain between two hosts): only for clips that declare them
    this.tethers?.dispose()
    this.tethers = direction.tethers?.length ? new Tethers(this, direction.tethers, refs) : null
    this.duration = direction.duration ?? voice.duration
    this.fps = direction.fps ?? voice.fps ?? 30
    this.clip = { voice, direction }
    this.warnings = [...castWarnings, ...setWarnings, ...(this.blocking?.warnings || []), ...this.perf.warnings, ...this.cams.warnings, ...this.looks.warnings, ...this.patinaTrack.warnings]
    for (const w of this.warnings) console.warn('[pod]', w)
    return { duration: this.duration, fps: this.fps, warnings: this.warnings, puppets: this.puppetSource, set: this.setId }
  }

  /** load set `id` (rebuilding staging and the set only when something changed) */
  async _useSet(id, options, castPos = {}) {
    const warnings = []
    let def = await loadSetModule(id)
    if (!def) {
      warnings.push(`unknown set "${id}" — using studio (sets: ${SET_IDS.join(', ')})`)
      id = 'studio'
      def = await loadSetModule('studio')
    }
    const key = id + JSON.stringify(options) + this.castIds.join() + JSON.stringify(castPos) + JSON.stringify(this._castScale || {})
    if (this._setKey === key) return warnings
    // tear down the previous set
    if (this.setRoot) {
      this.setInst?.dispose?.()
      this.setRoot.removeFromParent()
      this.setRoot.traverse((o) => {
        o.geometry?.dispose?.()
        for (const m of [].concat(o.material || [])) {
          for (const v of Object.values(m)) if (v?.isTexture) v.dispose()
          m.dispose()
        }
      })
      this.scene.environment?.dispose?.()
      this.scene.environment = null
      this.scene.fog = null
      this.scene.background = null
    }
    // staging: the set may move, turn, resize the hosts (defaults → override)
    const def0 = this.defaultStaging()
    let st = def0
    if (def.staging) {
      const info = Object.fromEntries(this.castIds.map((k) => [k, this.puppets[k].info]))
      const o = typeof def.staging === 'function' ? def.staging(structuredClone(def0), { info, cast: this.castIds }) : def.staging
      st = { ...def0, ...o }
      for (const k of this.castIds) st[k] = { ...def0[k], ...(o?.[k] || {}) }
    }
    // cast.<id>.pos: a mark name, [x, z] or { x, y, z, yaw } (needs this set's marks)
    if (Object.keys(castPos).length) {
      const L0 = this._measureStatic(st)
      const marks = { ...defaultMarks(L0, st), ...(def.marks ? def.marks(L0, setKit) : {}) }
      for (const [k, pos] of Object.entries(castPos)) {
        const m = typeof pos === 'string' ? marks[pos] : pos
        if (!m) warnings.push(`unknown mark "${pos}" for ${k}`)
        else st[k] = { ...st[k], ...(Array.isArray(m) ? { x: m[0], z: m[1] } : m) }
      }
    }
    this._applyStaging(st)
    this.setRoot = new THREE.Group()
    this.setRoot.name = 'set:' + id
    this.scene.add(this.setRoot)
    const ctx = { THREE, kit: setKit, renderer: this.renderer, scene: this.scene, root: this.setRoot, layout: this.layout, options, id }
    const inst = def.build(ctx) || {}
    if (inst.object && !inst.object.parent) this.setRoot.add(inst.object)
    this.setInst = inst
    this.setDef = def
    this.setId = id
    this._setKey = key
    const safe = typeof def.safe === 'function' ? def.safe(this.layout, setKit) : def.safe
    this.setInfo = { shots: def.shots ? def.shots(this.layout, setKit) : null, safe: safe || inst.safe || null }
    // the playable extent: hosts inside it are framed where they are (`stage: { xMin, xMax, zMin, zMax }`)
    this._stageExtent = (typeof def.stage === 'function' ? def.stage(this.layout, setKit) : def.stage) || null
    // extra cast members get a contact shadow if the set didn't give them one
    this._extraContacts = {}
    for (const k of this.castIds.slice(2)) {
      if (inst.contacts?.[k]) continue
      const p = this.layout[k]
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: (this._contactTex ??= setKit.radialTexture([[0, 'rgba(0,0,0,0.7)'], [0.45, 'rgba(0,0,0,0.38)'], [1, 'rgba(0,0,0,0)']])), transparent: true, depthWrite: false, toneMapped: false, fog: false }))
      m.rotation.x = -Math.PI / 2
      m.scale.set(p.W * 1.25 + 20, p.D * 1.25 + 20, 1)
      m.position.set(p.base.x, p.base.y + 0.5, p.base.z)
      m.renderOrder = 1
      this.setRoot.add(m)
      this._extraContacts[k] = m
    }
    return warnings
  }

  // ---------------------------------------------------------------- seek
  /** render time t (seconds). Pure in t. */
  render(t) {
    if (!this.clip) return
    const W = this.W, H = this.H
    if (this.blocking) {
      // move the hosts, and let the named shots find them where they are (with the shot's follow lag)
      for (const id of this.blocking.active) {
        const b = this.blocking.at(id, t)
        const { slot } = this.slots[id]
        slot.position.set(b.x, b.y, b.z)
        slot.rotation.set(b.pitch * DEG, b.yaw * DEG, b.tilt * DEG, 'YXZ')
        // the contact shadow goes with the host, fading as it leaves the floor
        const c = this.setInst.contacts?.[id] || this._extraContacts?.[id]
        if (c) {
          const floor = Math.min(this.layout.staging[id].y, b.y)
          c.position.set(b.x, floor + 0.5, b.z)
          c.material.opacity = clamp(1 - (b.y - floor) / 300, 0, 1)
        }
      }
      this.cams.useLayout(this._measure(t - this.cams.lagAt(t)))
    }
    // with a board, the hosts' 3D viewport may be a strip or an inset: shots are solved for it
    const hr = this.board ? this.board.layoutAt(t).rect : null
    let shot
    if (!hr) shot = this.cams.at(t, W, H)
    else {
      shot = this.cams.at(t, Math.max(1, W * hr[2]), Math.max(1, H * hr[3]))
      for (const v of shot.views) v.rect = [hr[0] + v.rect[0] * hr[2], hr[1] + v.rect[1] * hr[3], v.rect[2] * hr[2], v.rect[3] * hr[3]]
    }
    const main = shot.views[0].pose
    const L = this.blocking ? this._measure(t) : this.layout
    const tmp = new THREE.Vector3()
    // who "partner" means: the other host — or, with a bigger cast, whoever else is speaking
    const partner = (id) => {
      if (this.castIds.length > 2 && this.clip.direction.style?.gazeAtSpeaker !== false) {
        const sp = this.castIds.find((o) => o !== id && this.perf.roleAt(o, t) === 'speaking')
        if (sp) return sp
      }
      return id === 'ding' ? 'yi' : 'ding'
    }
    const aim = (id, target, ax = 0.5, ay = 0.4) => {
      if (target === 'away') return [ax, ay, ax * 0.5]
      const T = target === 'camera' ? main.pos : L[partner(id)].face
      const slot = this.slots[id].slot
      tmp.copy(T).sub(L[id].eye)
      tmp.applyAxisAngle(new THREE.Vector3(0, 1, 0), -slot.rotation.y)
      const yaw = Math.atan2(tmp.x, tmp.z) / DEG
      const pitch = Math.atan2(tmp.y, Math.hypot(tmp.x, tmp.z)) / DEG
      return [clamp(yaw / 40, -1, 1), clamp(pitch / 30, -1, 1), clamp(yaw / 45, -1, 1)]
    }
    const ctx = { aim }
    this.poses = {}
    for (const id of this.castIds) {
      const { pose, spin, ring } = this.perf.poseAt(id, t, ctx)
      this.puppets[id].setPose(pose)
      this.slots[id].spinner.rotation.y = spin * DEG
      this._ring[id] = ring
      if (this.hidden[id].length) {
        const off = this.hidden[id].some((r) => t >= r.from && t < r.to)
        this.slots[id].slot.visible = !off
        const c = this.setInst.contacts?.[id] || this._extraContacts?.[id]
        if (c) c.visible = !off
      }
      this.poses[id] = pose
      this._patinaState[id] = this.patinaTrack.at(id, t)
    }
    const look = this.looks.at(t)
    this.setInst.update?.(t, this._setState(t, look, shot))
    if (this._res) this._updateResonance(look)
    for (const [m, b] of this._envBase) m.envMapIntensity = b * look.env
    this.scene.updateMatrixWorld(true)
    for (const id of this.castIds) this._vessel[id].inv.copy(this.puppets[id].object.matrixWorld).invert()
    if (this.tethers) {
      this.tethers.update(t, { separating: (it, tt) => this._separating(it, tt) })
      this.tethers.group.updateMatrixWorld(true)
    }
    this._grade(look, this.cams.huntAt(t))

    const r = this.renderer
    r.setScissorTest(true)
    r.setViewport(0, 0, W, H)
    r.setScissor(0, 0, W, H)
    r.setClearColor(shot.layout === 'split' ? '#0b0907' : look.bg, 1)
    r.clear()
    for (const v of shot.views) {
      const [x, y, w, h] = v.rect
      const px = Math.round(x * W), py = Math.round((1 - y - h) * H), pw = Math.round(w * W), ph = Math.round(h * H)
      if (hr && (pw < 2 || ph < 2)) continue // board full frame: no 3D
      r.setViewport(px, py, pw, ph)
      r.setScissor(px, py, pw, ph)
      r.setClearColor(look.bg, 1)
      r.clear()
      v.aspect = pw / ph
      Cameraman.apply(this.camera, v)
      this._patinaCur = null
      r.render(this.scene, this.camera)
      if (hr && v === shot.views[0]) this._proj = { view: this.camera.matrixWorldInverse.clone(), proj: this.camera.projectionMatrix.clone(), rect: v.rect }
    }
    r.setScissorTest(false)
    this._frames(shot)
    if (this.board) {
      const main = shot.views[0]
      const vis = main.rect[2] * W >= 2 && main.rect[3] * H >= 2
      this.board.update(t, { project: (a) => (vis ? this._project(a) : null) })
    }
    this.overlays.update(t, { screenH: H })
    this.lastShot = shot
  }

  /**
   * Resonance glow rig (only built for clips that use the style, so other clips render exactly
   * as before): per host a warm point light just in front of the mouth, spilling onto the jaw
   * islands and eyes, and an additive halo — both pulse with the voice and scale with the look's
   * key level, so the ring reads under a bright commercial look as well as in the temple.
   */
  _resonanceRig(on) {
    this._ring = Object.fromEntries(this.castIds.map((k) => [k, 0]))
    if (this._res) for (const r of Object.values(this._res)) r.group.removeFromParent()
    this._res = null
    if (!on) return
    this._haloTex ??= (() => {
      const c = document.createElement('canvas')
      c.width = c.height = 128
      const g = c.getContext('2d')
      const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64)
      grd.addColorStop(0, 'rgba(255,236,200,1)')
      grd.addColorStop(0.25, 'rgba(255,170,80,0.55)')
      grd.addColorStop(1, 'rgba(255,120,40,0)')
      g.fillStyle = grd
      g.fillRect(0, 0, 128, 128)
      const tex = new THREE.CanvasTexture(c)
      tex.colorSpace = THREE.SRGBColorSpace
      return tex
    })()
    this._res = {}
    for (const id of this.castIds) {
      const p = this.puppets[id]
      const I = p.info
      // follow the body (lean, lift, squash): the rig's rigid 'model' node if it has one
      const anchor = p.object.getObjectByName('model') || p.object
      const group = new THREE.Group()
      const fw = I.face.width
      group.position.set(I.mouth[0], I.mouth[1], I.mouth[2] + fw * 0.2)
      const light = new THREE.PointLight('#ff9a48', 0, 0, 2)
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: this._haloTex, color: '#ffb066', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))
      halo.position.z = -fw * 0.05
      group.add(light, halo)
      anchor.add(group)
      const s = this.slots[id].scale
      this._res[id] = { group, light, halo, fwWorld: fw * s, fwLocal: fw }
    }
  }

  _updateResonance(look) {
    // the look's own light level: a ring has to compete with key + fill + rim
    const level = (look.keyI + 0.6 * look.fillI + 0.3 * look.rimI) * look.exposure
    for (const id of this.castIds) {
      const R = this._res[id], k = Math.max(0, this._ring[id] || 0)
      const r = R.fwWorld * 0.45
      R.light.intensity = 0.55 * k * level * r * r
      R.light.distance = R.fwWorld * 3
      const sz = R.fwLocal * (0.6 + 0.45 * Math.min(1.5, k))
      R.halo.scale.set(sz, sz * 0.7, 1)
      R.halo.material.opacity = Math.min(1, 0.85 * k)
      R.halo.visible = k > 0.01
    }
  }

  /** a puppet anchor in world space: { p, axis (for loops), loopR } — see _anchorLocal */
  anchorWorld(a, near = null) {
    const r = this._anchorLocal(a, near)
    if (!r) return null
    const p = new THREE.Vector3(...r.lp).applyMatrix4(r.node.matrixWorld)
    const out = { p }
    if (r.axis) {
      out.axis = new THREE.Vector3(...r.axis).transformDirection(r.node.matrixWorld)
      const sc = new THREE.Vector3().setFromMatrixScale(r.node.matrixWorld)
      out.loopR = r.loopR * sc.x
    }
    return out
  }

  /** how fast two anchors' hosts move apart (mm/s), from blocking — for the chain's taut shiver */
  _separating(it, t) {
    if (!this.blocking) return 0
    const a = it.from.who, b = it.to.who
    const sep = (tt) => {
      const A = this.blocking.at(a, tt), B = this.blocking.at(b, tt)
      return Math.hypot(A.x - B.x, A.z - B.z)
    }
    return (sep(t) - sep(t - 0.05)) / 0.05
  }

  /**
   * where an anchor lives: { node, lp (point in node frame), axis?, loopR? }. Names: face, mouth, top, eye,
   * base, faceTL/TR/BL/BR, faceL/R/Top/Bottom; DING handleL / handleR (the top bar of each handle,
   * on the ear pivots); YUE haftL / haftR / haftNear (the ends of the haft); any [x,y,z] key of info.
   */
  _anchorLocal(a, near = null) {
    const P = this.puppets[a.who]
    if (!P || this.slots[a.who]?.slot.visible === false) return null
    if (/^handle[LR]$/.test(a.at || '')) {
      const ear = P.object.getObjectByName('ear' + a.at.slice(-1))
      if (ear) return { node: ear, lp: a.point || [0, P.info.top[1] - 45 - ear.position.y, 0], axis: [0, 0, 1], loopR: a.loopR ?? 70 }
    }
    if (/^haft(L|R|Near)$/.test(a.at || '')) {
      const haft = P.object.getObjectByName('haft')
      const bar = haft?.children.find((c) => c.geometry?.parameters?.height)
      if (bar) {
        const half = bar.geometry.parameters.height / 2, y = bar.position.y, r = bar.geometry.parameters.radiusTop ?? 21
        let sx = a.at === 'haftR' ? -1 : 1
        if (a.at === 'haftNear' && near) {
          const pL = new THREE.Vector3(half * 0.8, y, 0).applyMatrix4(haft.matrixWorld), pR = new THREE.Vector3(-half * 0.8, y, 0).applyMatrix4(haft.matrixWorld)
          sx = pL.distanceTo(near) <= pR.distanceTo(near) ? 1 : -1
        }
        return { node: haft, lp: [sx * half * 0.8, y, 0], axis: [1, 0, 0], loopR: a.loopR ?? r + 9 }
      }
    }
    const I = P.info, fc = I.face.center, fw = I.face.width / 2, fh = I.face.height / 2
    const named = {
      face: fc, mouth: I.mouth, top: I.top, base: [0, 0, 0], eye: [fc[0], I.eyeLine, fc[2]],
      faceTL: [fc[0] - fw, fc[1] + fh, fc[2]], faceTR: [fc[0] + fw, fc[1] + fh, fc[2]], faceBL: [fc[0] - fw, fc[1] - fh, fc[2]], faceBR: [fc[0] + fw, fc[1] - fh, fc[2]],
      faceL: [fc[0] - fw, fc[1], fc[2]], faceR: [fc[0] + fw, fc[1], fc[2]], faceTop: [fc[0], fc[1] + fh, fc[2]], faceBottom: [fc[0], fc[1] - fh, fc[2]],
    }
    const node = a.node ? P.object.getObjectByName(a.node) : P.object.getObjectByName('model') || P.object
    if (!node) return null
    const lp = a.point || named[a.at] || (Array.isArray(I[a.at]) ? I[a.at] : null) || (a.node ? [0, 0, 0] : fc)
    return { node, lp }
  }

  /**
   * A point on a puppet → board units (1600 × 900 of the frame), through the main view's camera.
   * anchor = { who, at: 'face' | 'mouth' | 'top' | 'eye' | 'base' | 'faceTL' … | <info key>, point: [x,y,z] model mm,
   *            node: '<rig node name>' (point then in that node's frame) }
   */
  _project(a) {
    if (!this._proj) return null
    const r = this._anchorLocal(a)
    if (!r) return null
    const { node, lp } = r
    const v = new THREE.Vector3(...lp).applyMatrix4(node.matrixWorld).applyMatrix4(this._proj.view)
    if (v.z > -1) return null // behind the camera
    v.applyMatrix4(this._proj.proj)
    const [x, y, w, h] = this._proj.rect
    const o = a.offset || [0, 0]
    return [(x + ((v.x + 1) / 2) * w) * 1600 + o[0], (y + ((1 - v.y) / 2) * h) * 900 + o[1]]
  }

  /** what a set's update(t, state) sees — all pure functions of t */
  _setState(t, look, shot) {
    const speaking = {}, level = {}, hidden = {}
    for (const id of this.castIds) {
      speaking[id] = this.perf.roleAt(id, t) === 'speaking'
      level[id] = this.perf.lip(id, t)
      hidden[id] = this.hidden[id].some((r) => t >= r.from && t < r.to)
    }
    const frozen = {}
    for (const id of this.castIds) frozen[id] = this.perf.frozenAt(id, t)
    return { t, look, speaking, level, ring: { ...this._ring }, hidden, frozen, params: this.params.at(t), poses: this.poses, layout: this.layout, shot: shot.entry, camera: shot.views[0].pose }
  }

  _grade(L, blur = 0) {
    this.canvas.style.filter = `saturate(${L.saturate.toFixed(3)}) contrast(${L.contrast.toFixed(3)}) brightness(${L.brightness.toFixed(3)})` + (blur > 0.05 ? ` blur(${((blur * this.H) / 720).toFixed(2)}px)` : '')
    const v = L.vignette
    this.gradeEl.style.background = `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) ${Math.round(55 - v * 20)}%, rgba(0,0,0,${(v * 0.85).toFixed(3)}) 100%)`
    this.gradeEl.style.boxShadow = L.tintA > 0 ? `inset 0 0 0 100vmax ${hexA(L.tint, L.tintA)}` : 'none'
  }

  _frames(shot) {
    const key = shot.layout + JSON.stringify(shot.views.map((v) => v.rect))
    if (this._framesKey === key) return
    this._framesKey = key
    this.framesEl.innerHTML = ''
    if (shot.layout === 'split') {
      const [a, b] = shot.views
      const g = document.createElement('div')
      g.className = 'split-gap'
      g.style.left = `${(a.rect[0] + a.rect[2]) * 100}%`
      g.style.width = `${(b.rect[0] - a.rect[0] - a.rect[2]) * 100}%`
      this.framesEl.appendChild(g)
    }
    for (const v of shot.views) {
      if (!v.inset) continue
      const f = document.createElement('div')
      f.className = 'pip-frame'
      Object.assign(f.style, { left: `${v.rect[0] * 100}%`, top: `${v.rect[1] * 100}%`, width: `${v.rect[2] * 100}%`, height: `${v.rect[3] * 100}%` })
      this.framesEl.appendChild(f)
    }
  }
}

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16)
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`
}
