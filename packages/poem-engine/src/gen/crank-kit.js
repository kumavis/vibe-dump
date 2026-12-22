// The small crank machine as a list of parts, for the app and for print files.
import { TINY, crankDims, crankBase, partsOf, noiseDisc, camDisc, crankClip, crankKnob } from './crank.js'
import { MILLION, bigDims, bigParts, bigTiles, keyShape, WHEELS, wheel, knobAt } from './crank-big.js'
const NAMES = { A: ['Comb A: memory and noise bars', 'moving'], B: ['Comb B: hidden units', 'weights'], D: ['Code comb', 'keys'], G: ['Gate comb', 'moving'], L: ['Door bar', 'keys'], C: ['Comb C: words', 'register'], 'lever A': ['Lever for comb A', 'frame'], 'lever C': ['Lever for comb C', 'frame'] }
export { TINY, MILLION }
export function crankParts(T, m = TINY) {
  const D = crankDims(m), add = (id, name, group, solid, at = [0, 0, 0], lay) => ({ id, name, group, qty: 1, solid, at, lay, comb: 'ABDGC'.includes(id) ? id : undefined })
  return [add('base', 'Base board', 'frame', crankBase(T, D, m)), ...partsOf(D).map(([k, f, z]) => add(k, ...NAMES[k], f(T, D, m), [0, 0, D[z]])),
    add('noise disc', 'Noise disc', 'keys', noiseDisc(T, D, m), [D.xN, D.yN, D.zB], '-z'), add('cam disc', 'Cam disc', 'frame', camDisc(T, D), [D.xc, D.yc, D.zP], '-z'), add('clip', 'Clip', 'keys', crankClip(T), [D.xc, D.yc, D.zP + 6.4]), add('knob', 'Knob', 'keys', crankKnob(T), [D.xc + D.knob, D.yc, D.zP + .4], '-z')]
}
/** the big one: tiles, combs in pieces, pull bars, four wheels. `also`: where else the same part goes */
export function bigCrankParts(T, m = MILLION) { const D = bigDims(m), out = [], add = (id, name, group, solid, at = [0, 0, 0], o = {}) => out.push({ id, name, group, qty: 1, solid, at, ...o }), top = D.zP + 6.4
  bigTiles(T, D, m).forEach((q, i) => add('board ' + (i + 1), `Board, tile ${i + 1} (${['front left', 'front right', 'back left', 'back right'][i]})`, 'frame', q)); add('key', 'Key between the tiles', 'frame', keyShape(T, D), [0, 0, 0], { qty: 10, hidden: true })
  for (const [id, f, z, name, group] of bigParts(D)) add(id, name, group, f(T, D, m), [0, 0, D[z]], id.startsWith('pull') ? { pull: id.at(-1) } : id === 'L' ? {} : { comb: id === 'N' ? 'A' : id[0] })
  add('noise disc', 'Chance disc', 'keys', noiseDisc(T, D, m), [D.xN, D.yN, D.zB], { lay: '-z' }); for (const [w, name] of WHEELS) add('wheel ' + w, name, 'frame', wheel(T, D, w), [...D[w], D.zP], { wheel: w, lay: w === 'E' || w === 'N' ? '-z' : undefined })
  add('clip', 'Clip', 'keys', crankClip(T), [...D.E, top], { qty: 4, also: ['N', 'M', 'F'].map(w => [...D[w], top]) }); const k = knobAt(D); add('knob', 'Knob', 'keys', crankKnob(T), [D.E[0] + k[0], D.E[1] + k[1], D.zP + .4], { lay: '-z' }); return out }
