// Character-lab variants: every typeset puppet on the lab's turntable
// (?lab&v=ascii-<id>), plus the contract check (?lab&still&v=ascii-contract).
//
// The lab drives set() with its own fields (pose, emote, walk, talk, root,
// cursor); each variant adds its figure's props so a still shows them:
//   &xo=key:value,key:value    extra set() fields (numbers, true/false, text)
//   &ticket=text               a ticket in the right hand
//   &exec=name                 a mini-Dee's program cap
//   &dark=1                    night mood; &kernel=1 the kernel tint
import * as THREE from 'three'
import { MAKERS, EXTRAS } from './index.js'
import { runContract } from './contract.js'

const q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams()
const TEXT = new Set(['stamp', 'ticket', 'paperText', 'tapeText', 'tag3', 'broom', 'telegram'])
function extrasFromUrl() {
  const o = {}
  for (const kv of (q.get('xo') || '').split(',').filter(Boolean)) {
    const [k, v] = kv.split(':')
    o[k] = TEXT.has(k) ? v : v === 'true' ? true : v === 'false' ? false : v !== '' && !isNaN(Number(v)) ? Number(v) : v
  }
  if (q.has('ticket')) o.ticket = q.get('ticket')
  return o
}
const AHEAD = new THREE.Vector3(1.6, 0.9, 1.4)
const DEFAULTS = {
  dee: {},
  mini: {},
  gabby: { tags: true },
  tracy: { tape: 0.5, clipTo: AHEAD },
  pip: { paper: 1, steam: 0.7 },
  odette: {},
  rota: { spin: 1, broom: 'lean' },
  sudo: {},
  operator: {},
  concierge: {},
  clerk: { telegram: 'HUP' },
  watchman: {},
}
function labFigure(make, id, seed) {
  const fig = make(seed)
  fig.calibrate()
  if (id === 'mini' && q.get('exec')) fig.exec(q.get('exec'))
  fig.mood.set({ night: Number(q.get('dark')) || 0, kernel: Number(q.get('kernel')) || 0 })
  const set = fig.set
  const extra = { ...DEFAULTS[id], ...extrasFromUrl() }
  fig.set = (o = {}) => set({ ...o, ...extra })
  return fig
}
const NAMES = { dee: 'Dee', mini: 'mini-Dee', gabby: 'Gabby', tracy: 'Tracy', pip: 'Pip', odette: 'Odette', rota: 'Rota', sudo: 'Sudo', operator: 'operator', concierge: 'concierge', clerk: 'clerk', watchman: 'watchman' }
const ALL = { ...MAKERS, ...EXTRAS }
export const variants = Object.entries(ALL).map(([id, make], i) => ({
  meta: { id: `ascii-${id}`, name: `ASCII ${NAMES[id] || id} (typeset)`, pitch: `${NAMES[id] || id} set in extruded console type on the toon rig.`, order: 90 + i },
  make: ({ seed }) => labFigure((s) => (id === 'dee' ? (seed === 1 ? make() : EXTRAS.mini(s)) : make(s)), id, seed),
}))
variants.push({
  meta: { id: 'ascii-contract', name: 'ASCII cast contract check', pitch: 'Builds every toon and ASCII figure and compares them (window.__asciiContract).', order: 90 + variants.length },
  make: () => {
    window.__asciiContract = runContract()
    const f = labFigure(MAKERS.dee, 'dee', 1)
    return f
  },
})

// the lab's stage, re-lit for type: a black console with a blue cell floor
function stage({ scene, renderer, THREE }) {
  scene.background = new THREE.Color(0x000000)
  scene.fog = new THREE.Fog(0x000000, 9, 22)
  renderer.toneMapping = THREE.NoToneMapping
  const floor = scene.children.find((o) => o.isMesh && o.geometry.type === 'CircleGeometry')
  if (floor) {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')
    g.fillStyle = '#0000aa'
    g.fillRect(0, 0, 256, 256)
    g.fillStyle = '#5555ff'
    for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 8) if ((x / 8 + y / 16) % 4 === 0) g.fillRect(x + 3, y + 7, 2, 2)
    const t = new THREE.CanvasTexture(c)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(12, 12)
    t.magFilter = THREE.NearestFilter
    t.colorSpace = THREE.SRGBColorSpace
    floor.material = new THREE.MeshBasicMaterial({ map: t })
  }
}
for (const v of variants) v.meta.stage = stage
