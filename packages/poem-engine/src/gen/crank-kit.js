// The small crank machine as a list of parts, for the app and for print files.
import { TINY, crankDims, crankBase, partsOf, noiseDisc, camDisc, crankClip, crankKnob } from './crank.js'
const NAMES = { A: ['Comb A: memory and noise bars', 'moving'], B: ['Comb B: hidden units', 'weights'], D: ['Code comb', 'keys'], G: ['Gate comb', 'moving'], L: ['Door bar', 'keys'], C: ['Comb C: words', 'register'], 'lever A': ['Lever for comb A', 'frame'], 'lever C': ['Lever for comb C', 'frame'] }
export { TINY }
export function crankParts(T, m = TINY) {
  const D = crankDims(m), add = (id, name, group, solid, at = [0, 0, 0], lay) => ({ id, name, group, qty: 1, solid, at, lay })
  return [add('base', 'Base board', 'frame', crankBase(T, D, m)), ...partsOf(D).map(([k, f, z]) => add(k, ...NAMES[k], f(T, D, m), [0, 0, D[z]])),
    add('noise disc', 'Noise disc', 'keys', noiseDisc(T, D, m), [D.xN, D.yN, D.zB], '-z'), add('cam disc', 'Cam disc', 'frame', camDisc(T, D), [D.xc, D.yc, D.zP], '-z'), add('clip', 'Clip', 'keys', crankClip(T), [D.xc, D.yc, D.zP + 6.4]), add('knob', 'Knob', 'keys', crankKnob(T), [D.xc + D.knob, D.yc, D.zP + .4], '-z')]
}
