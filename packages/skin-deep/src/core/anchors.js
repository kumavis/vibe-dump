// src/core/anchors.js — anchor registry and reference parser (SPEC §5.9, grammar §3).
// Named anchors (`F00.bulb`, `F00.shaft@3`, `E000.coil`, `TD0`, `VEIN0@0`, ...) are published by WP2/WP3/scenarios
// with set(name, fn). Schemes (`face:`, `surf:` built in; `brick:` WP4, `loop:` WP2) use setResolver.
// get(ref) returns [x, y, z] or null (not resolvable now). Unknown refs throw in dev. Pure, Node-importable.

import { DERIVED } from '../data/anatomy.js'
import { sampleTissue } from './zones.js'
import { layerStackF, remapDepth } from './layers.js'
import { DEV, baselineState, finalizeState } from './state.js'

const HALF = 5

/** Parse an anchor reference: { scheme, rest } for 'scheme:rest', else { name, param }. */
export function parseRef(ref) {
  if (typeof ref !== 'string' || !ref) throw new Error(`anchors: bad ref ${JSON.stringify(ref)}`)
  const m = /^([a-z]+):(.*)$/.exec(ref)
  if (m) return { scheme: m[1], rest: m[2] }
  const at = ref.indexOf('@')
  if (at < 0) return { name: ref, param: undefined }
  const p = ref.slice(at + 1)
  const n = Number(p)
  return { name: ref.slice(0, at), param: p !== '' && Number.isFinite(n) ? n : p }
}

/** Parse 'face:-y:x=1.5:d=0.6' rest part -> { axis, sign, coordAxis, coord, depthMm }. */
export function parseFace(rest) {
  const m = /^([+-]?)([xy]):([xy])=(-?[\d.]+):d=([\d.]+)$/.exec(rest)
  if (!m) throw new Error(`anchors: bad face ref 'face:${rest}'`)
  const sign = m[1] === '-' ? -1 : 1
  if (m[3] === m[2]) throw new Error(`anchors: face ref 'face:${rest}' gives the face's own axis`)
  return { axis: m[2], sign, coordAxis: m[3], coord: Number(m[4]), depthMm: Number(m[5]) }
}

/** World point of a face reference in a state (depths below dermBot are taken at h = 3.5 and remapped). */
export function resolveFace(rest, state) {
  const f = parseFace(rest)
  const x = f.axis === 'x' ? f.sign * HALF : f.coord
  const y = f.axis === 'y' ? f.sign * HALF : f.coord
  if (f.depthMm > DERIVED.papillaryReticularMm) return [x, y, remapDepth(-f.depthMm, state?.settings?.hypodermisMm ?? 3.5, x, y)]
  const s = layerStackF(x, y, sampleTissue(state, x, y), state)
  return [x, y, s.zTop - f.depthMm]
}

/** World point of 'surf:x,y' on the live surface. */
export function resolveSurf(rest, state) {
  const m = /^(-?[\d.]+),(-?[\d.]+)$/.exec(rest)
  if (!m) throw new Error(`anchors: bad surf ref 'surf:${rest}'`)
  const x = Number(m[1])
  const y = Number(m[2])
  const s = layerStackF(x, y, sampleTissue(state, x, y), state)
  return [x, y, s.zTop]
}

/** createAnchors({ getState }) -> { set, setResolver, get, has, parse, list }. */
export function createAnchors({ getState = () => null, dev = DEV } = {}) {
  const named = new Map()
  const schemes = new Map()
  const unknown = (ref) => {
    if (dev) throw new Error(`anchors: unknown ref '${ref}'`)
    return null
  }

  function set(name, fn) {
    if (typeof fn !== 'function') throw new TypeError(`anchors.set('${name}'): resolver must be a function`)
    const entry = { fn }
    named.set(name, entry)
    return () => {
      if (named.get(name) === entry) named.delete(name)
    }
  }

  function setResolver(scheme, fn) {
    if (typeof fn !== 'function') throw new TypeError(`anchors.setResolver('${scheme}'): resolver must be a function`)
    const entry = { fn }
    schemes.set(scheme, entry)
    return () => {
      if (schemes.get(scheme) === entry) schemes.delete(scheme)
    }
  }

  let fallback = null
  const state = () => getState() ?? (fallback ??= finalizeState(baselineState()))
  setResolver('face', (rest) => resolveFace(rest, state()))
  setResolver('surf', (rest) => resolveSurf(rest, state()))

  function get(ref, view) {
    if (Array.isArray(ref)) return ref
    if (typeof ref === 'function') return ref() ?? null
    const p = parseRef(ref)
    if (p.scheme) {
      const r = schemes.get(p.scheme)
      return r ? r.fn(p.rest, view) ?? null : unknown(ref)
    }
    const n = named.get(p.name)
    return n ? n.fn(p.param) ?? null : unknown(ref)
  }

  function has(ref) {
    const p = parseRef(ref)
    return p.scheme ? schemes.has(p.scheme) : named.has(p.name)
  }

  return { set, setResolver, get, has, parse: parseRef, list: () => [...named.keys()], schemes: () => [...schemes.keys()] }
}
