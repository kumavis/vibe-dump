// Look presets (lighting, set colours, grade) and patina keyframes. Looks are
// flat numeric/colour tables so any two can be blended; keyframes in
// direction.json pick a preset and may override any field.
import * as THREE from 'three'
import { PATINA_PARAMS, PATINA_PRESETS } from '../vendor/kit/index.js'
import { resolveTime, ease } from './timeline.js'

export const LOOKS = {
  studio: {
    doc: 'default: warm tungsten key, dark warm room, soft rim',
    exposure: 0.9, bg: '#0c0a08', fogNear: 1.6, fogFar: 7,
    key: '#ffe0bf', keyI: 4.6, keySoft: 5, fill: '#c3cbd6', fillI: 0.9, rim: '#f0dcc4', rimI: 3.2,
    accent: '#ff7a2a', accentI: 0.0, sky: '#3a3631', ground: '#0c0b0a', ambI: 0.35, env: 1,
    lamp: '#ffb060', lampI: 1, flicker: 0.12, wallGlow: '#a35a24', wallGlowI: 0.55,
    wall: '#211a14', floor: '#14110e', lacquer: '#0d0b0a', trim: '#7a1d12',
    saturate: 1.04, contrast: 1.06, brightness: 1, vignette: 0.38, tint: '#000000', tintA: 0,
  },
  temple: {
    doc: 'candle-dark ancestral hall: low, orange, flickering, heavy vignette',
    exposure: 0.78, bg: '#050302', fogNear: 1.0, fogFar: 4.5,
    key: '#ff9c55', keyI: 3.4, keySoft: 8, fill: '#3a4258', fillI: 0.25, rim: '#ffb070', rimI: 1.8,
    accent: '#ff6a1a', accentI: 0.6, sky: '#2a1a10', ground: '#050302', ambI: 0.12, env: 0.55,
    lamp: '#ff9a40', lampI: 2.6, flicker: 0.7, wallGlow: '#8a3a10', wallGlowI: 0.6,
    wall: '#1a120c', floor: '#0e0a07', lacquer: '#0a0807', trim: '#5e160d',
    saturate: 1.12, contrast: 1.12, brightness: 0.98, vignette: 0.7, tint: '#3a1500', tintA: 0.08,
  },
  'breaking-news': {
    doc: 'cold, hard, saturated: blue-white key, red accent rim, crushed blacks',
    exposure: 0.95, bg: '#05070b', fogNear: 1.8, fogFar: 8,
    key: '#e6efff', keyI: 6.2, keySoft: 1, fill: '#7f9ad0', fillI: 1.5, rim: '#ff2020', rimI: 6,
    accent: '#ff1010', accentI: 2.5, sky: '#1a2233', ground: '#05070b', ambI: 0.22, env: 0.85,
    lamp: '#ffffff', lampI: 0.15, flicker: 0, wallGlow: '#1d3f8f', wallGlowI: 1.0,
    wall: '#0d1018', floor: '#07080b', lacquer: '#08090c', trim: '#a01010',
    saturate: 1.35, contrast: 1.22, brightness: 1, vignette: 0.42, tint: '#001040', tintA: 0.06,
  },
  commercial: {
    doc: 'bright high-key product shot: pale seamless room, soft wrap light (pair with an orbit move)',
    exposure: 1.12, bg: '#e9e3d8', fogNear: 2.5, fogFar: 9,
    key: '#fff4e6', keyI: 3.8, keySoft: 10, fill: '#ffffff', fillI: 2.4, rim: '#ffffff', rimI: 2.6,
    accent: '#ffffff', accentI: 0, sky: '#ffffff', ground: '#cdbfa9', ambI: 1.0, env: 1.25,
    lamp: '#ffffff', lampI: 0, flicker: 0, wallGlow: '#ffffff', wallGlowI: 0.25,
    wall: '#e4ddd0', floor: '#d8cfbf', lacquer: '#ebe5da', trim: '#c4a473',
    saturate: 1.08, contrast: 0.98, brightness: 1.02, vignette: 0.06, tint: '#ffffff', tintA: 0,
  },
}

const isColor = (v) => typeof v === 'string' && v[0] === '#'
const C1 = new THREE.Color(), C2 = new THREE.Color()
function mix(a, b, k) {
  if (k <= 0) return a
  if (k >= 1) return b
  const out = {}
  for (const key of Object.keys(b)) {
    const x = a[key], y = b[key]
    if (x === undefined) out[key] = y // a field only one side has (a set's own look fields)
    else if (typeof y === 'number' && typeof x === 'number') out[key] = x + (y - x) * k
    else if (isColor(y) && isColor(x)) out[key] = '#' + C1.set(x).lerp(C2.set(y), k).getHexString()
    else out[key] = k < 0.5 ? x : y
  }
  return out
}

export class LookTrack {
  constructor(direction, lines, setLook = null) {
    // the set's default look ('set'): a preset name, or a full / partial look over LOOKS.studio
    const SL = setLook == null ? null : typeof setLook === 'string' ? { ...LOOKS.studio, ...(LOOKS[setLook] || {}) } : { ...LOOKS.studio, ...setLook }
    // on a set with its own look, "studio" means that set's default look (the reference DNA, re-lit for the set)
    const own = (name) => (SL && (name === 'studio' || name == null) ? 'set' : name)
    const base = own(direction.style?.look)
    this.keys = [{ t: -1e9, look: base ?? 'studio' }, ...(direction.looks || []).map((k) => ({ ...k, look: own(k.look), t: resolveTime(k.t ?? 0, lines) }))]
    this.keys.sort((a, b) => a.t - b.t)
    this.warnings = this.keys.filter((k) => !LOOKS[k.look] && !(k.look === 'set' && SL)).map((k) => `unknown look "${k.look}"`)
    const resolved = []
    for (const k of this.keys) {
      const { t, look, dur, ease: e, ...over } = k
      // on a set with its own look, presets keep the set's extra fields (haze, sweep …)
      const v = look === 'set' && SL ? { ...SL, ...over } : SL ? { ...SL, ...LOOKS.studio, ...(LOOKS[look] || {}), ...over } : { ...LOOKS.studio, ...(LOOKS[look] || {}), ...over }
      resolved.push({ t, dur: dur ?? 0, ease: e, v })
    }
    this.resolved = resolved
  }
  at(t) {
    const R = this.resolved
    let i = 0
    while (i + 1 < R.length && R[i + 1].t <= t) i++
    const cur = R[i], prev = R[i - 1]
    if (!prev || !cur.dur || t >= cur.t + cur.dur) return cur.v
    return mix(prev.v, cur.v, ease(cur.ease || 'inOut', (t - cur.t) / cur.dur))
  }
}

// ---------------------------------------------------------------- patina
const DEFAULTS = Object.fromEntries(Object.entries(PATINA_PARAMS).map(([k, d]) => [k, d.default]))
const presetValues = (name) => ({ ...DEFAULTS, ...(PATINA_PRESETS[name] || {}) })

/**
 * patina keyframes: [{ t, who?: 'ding'|'yi'|'both', preset?, dur?, ease?, ...params }]
 * Each puppet starts from direction.cast[id].patina (or its museum preset).
 */
export class PatinaTrack {
  constructor(direction, lines, ids) {
    this.warnings = []
    this.tracks = {}
    const initial = { ding: 'houmuwu', yi: 'met-fangyi', yue: 'excavated-green' }
    for (const id of ids) {
      const start = direction.cast?.[id]?.patina ?? direction.style?.patina ?? initial[id] ?? 'excavated-green'
      let state = typeof start === 'string' ? presetValues(start) : { ...DEFAULTS, ...start }
      const keys = [{ t: -1e9, dur: 0, v: state }]
      const ks = (direction.patina || []).filter((k) => !k.who || k.who === 'both' || k.who === id).map((k) => ({ ...k, t: resolveTime(k.t ?? 0, lines) }))
      ks.sort((a, b) => a.t - b.t)
      for (const k of ks) {
        const { t, who, preset, dur, ease: e, ...vals } = k
        if (preset && !PATINA_PRESETS[preset]) this.warnings.push(`unknown patina preset "${preset}"`)
        state = { ...(preset ? presetValues(preset) : state), ...vals }
        keys.push({ t, dur: dur ?? 0, ease: e, v: state })
      }
      this.tracks[id] = keys
    }
  }
  at(id, t) {
    const R = this.tracks[id]
    let i = 0
    while (i + 1 < R.length && R[i + 1].t <= t) i++
    const cur = R[i], prev = R[i - 1]
    if (!prev || !cur.dur || t >= cur.t + cur.dur) return cur.v
    return mix(prev.v, cur.v, ease(cur.ease || 'inOut', (t - cur.t) / cur.dur))
  }
}
