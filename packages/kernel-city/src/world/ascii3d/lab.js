// Character-lab variants for the 3D ASCII cast: ?lab&v=ascii3d-<id> for each
// figure, and the contract check ?lab&still&v=ascii3d-contract
// (window.__ascii3dContract; tools/ascii3d-contract.mjs).
//
//   &xo=key:value,...   extra set() fields (numbers, true/false, text)
//   &ticket=text        a ticket in the right hand
//   &exec=name          the mini's program
//   &dark=1 / &kernel=1 the night mood / the kernel teal tint
// The lab's Dee shows sudo (her film self ignores root); its fork child is a mini.
import * as THREE from 'three'
import { MAKERS, EXTRAS } from './index.js'
import { makeSudoDee } from './dee.js'
import { runAscii3dContract } from './kit/check.js'

const q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams()
const TEXT = new Set(['stamp', 'ticket', 'paperText', 'tapeText', 'tag3', 'broom', 'telegram'])
function extrasFromUrl() {
  const o = {}
  for (const kv of (q.get('xo') || '').split(',').filter(Boolean)) {
    const [k, v] = kv.split(/:(.*)/s)
    // a world point: x;y;z
    if (!TEXT.has(k) && /^-?[\d.]+;-?[\d.]+;-?[\d.]+$/.test(v)) {
      o[k] = new THREE.Vector3(...v.split(';').map(Number))
      continue
    }
    o[k] = TEXT.has(k) ? v : v === 'true' ? true : v === 'false' ? false : v !== '' && !isNaN(Number(v)) ? Number(v) : v
  }
  if (q.has('ticket')) o.ticket = q.get('ticket')
  return o
}
function labFigure(fig, id) {
  fig.calibrate()
  if (id === 'mini' && q.get('exec')) fig.exec(q.get('exec'))
  fig.mood.set({ night: Number(q.get('dark')) || 0, kernel: Number(q.get('kernel')) || 0 })
  const set = fig.set
  const extra = extrasFromUrl()
  fig.set = (o = {}) => set({ ...o, ...extra })
  if (typeof window !== 'undefined') (window.__ascii3dFigs ||= []).push(fig)
  return fig
}
const NAMES = { dee: 'Dee', mini: 'mini-Dee', gabby: 'Gabby', tracy: 'Tracy', pip: 'Pip', odette: 'Odette', rota: 'Rota', sudo: 'Sudo', operator: 'operator', concierge: 'concierge', clerk: 'clerk', watchman: 'watchman' }
const ALL = { ...MAKERS, ...EXTRAS }
export const variants = Object.entries(ALL).map(([id, make], i) => ({
  meta: { id: `ascii3d-${id}`, name: `3D ASCII ${NAMES[id] || id}`, pitch: `${NAMES[id] || id} as a sculpture of shaded glyphs on the toon rig.`, order: 120 + i },
  make: ({ seed }) => (id === 'dee' ? labFigure(seed === 1 ? makeSudoDee() : EXTRAS.mini(seed), seed === 1 ? 'dee' : 'mini') : labFigure(make(seed === 1 ? 0 : seed), id)),
}))
variants.push({
  meta: { id: 'ascii3d-contract', name: '3D ASCII cast contract check', pitch: 'Builds every toon and 3D ASCII figure and compares them (window.__ascii3dContract).', order: 120 + variants.length },
  make: ({ seed }) => {
    if (seed !== 1) return labFigure(EXTRAS.mini(seed), 'mini')
    window.__ascii3dContract = runAscii3dContract(MAKERS, EXTRAS)
    // one of each for the tool's set() timing
    for (const [id, mk] of Object.entries({ ...MAKERS, ...EXTRAS })) if (id !== 'dee') labFigure(mk(0), id)
    return labFigure(MAKERS.dee(), 'dee')
  },
})
