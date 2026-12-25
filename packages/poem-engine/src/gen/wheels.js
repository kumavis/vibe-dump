// The all-printed layer. Every input is a sliding bar with a tooth for each 1; every output is a star wheel that clicks one step for each tooth it rolls over.
// Rolling back undoes every click, so the counter needs no reset. Same frame and same bars as the ball layer: rows along x, lanes along y.
import { derive } from './params.js'
import { textPolys, textWidth } from './font.js'

export function wheelDims(o = {}) {
  const P = o.pitch && o.zPlate ? o : derive(o), Z = 12, tipR = o.tipR ?? 13, rootR = tipR - 3.4
  const D = { Z, tipR, rootR, tipW: .9, toothW: 1.7, pegW: 1.6, pegH: 2.2, bite: tipR * (2 - Math.cos(Math.PI / Z) - Math.cos(2 * Math.PI / Z)) / 2, pitch: P.pitch, k: 200 }
  // The nose of the spring finger drops between two teeth, at the top of the wheel, and touches both. Coordinates (along travel, up) from the axle.
  // Nose and teeth are pointed, so that a wheel can not come to rest half way
  const a = Math.PI / Z, w = tipR * Math.sin(a) - D.tipW / 2, h = tipR * Math.cos(a), low = rootR + .5, f = (w - .25) / (h - low), up = tipR + 1.2
  D.nose = [[-.25, low], [.25, low], [.25 + (up - low) * f, up], [.25 + (up - low) * f, up + 2], [-.25 - (up - low) * f, up + 2], [-.25 - (up - low) * f, up]]
  D.high = 10; D.low = 5.4                                  // cam radius: a feeling bar is stopped / may pass
  D.axle = 5.8; D.bore = 6.2
  D.starY = [-3.8, -1.8]; D.camY = 1.8                      // across one lane: star, cam in the middle, then a hub that spaces the wheels
  D.axleZ = .15 + P.strip + D.pegH - D.bite + tipR          // height of the axle above the bed
  D.wall = 12; D.start = -6                                 // top of the rails; place of the axle before the first row
  D.fingerT = 1; D.finger = 28
  return D
}
export function layerDimsW(P, R, L) {
  const Q = wheelDims(P), D = { kind: 'wheels', Q, R, L, X: R * P.pitch, W: L * P.pitch }
  D.park = D.X + 6; D.x0 = -20; D.x1 = D.X + 14; D.xi1 = D.x1
  D.y1in = D.W + 1.5; D.y1 = D.y1in + P.rim; D.bottom = -22
  D.sense = D.park + Q.high                                 // where the cams stop the bars of the next layer
  D.wingA = P.y0 / 2 + .6; D.wingB = D.W + 2.1
  return D
}

export const PIN = -12 // the parking pins stand this far from the axle
// ------------------------------------------------------------------ bed: channels for the bars, two rails for the carriage
export function wheelBase(T, P, D, o = {}) {
  const { box, sum, alongY, cylY, cylX, M, C } = T, { X, W, Q } = D
  let b = box(D.x0, D.x1, P.y0, D.y1, D.bottom, 0)
  const n = Math.max(1, Math.round(W / 24)), tw = W / n, tun = [], hw = tw / 2 - .8 // open below, roof at 45 degrees
  for (let k = 0; k < n; k++) { const y = (k + .5) * tw, zt = -3.2, zb = zt - hw + .6; tun.push(M.hull([D.x0 + 5, D.x1 - 5].flatMap(x => [[x, y - hw, D.bottom - 1], [x, y + hw, D.bottom - 1], [x, y - hw, zb], [x, y + hw, zb], [x, y - .6, zt], [x, y + .6, zt]]))) }
  b = b.subtract(sum(tun))
  const ribs = []; for (let i = 0; i <= D.R; i++) ribs.push(box(i * P.pitch - P.rib / 2, i * P.pitch + P.rib / 2, P.y0in - .1, D.y1in + .1, -.2, P.strip + .3))
  const rail = (y, s) => { // s = +1: groove on the face towards -y
    const f = v => y + s * v, p = [[f(0), -.2], [f(0), 7.6], [f(2), 7.6], [f(2), 9.9], [f(0), 11.9], [f(0), Q.wall], [f(P.rim), Q.wall], [f(P.rim), -.2]]
    return new C([p]).extrude(D.x1 - D.x0).rotate([90, 0, 90]).translate([D.x0, 0, 0]) }
  b = sum([b, ...ribs, rail(P.y0, 1), rail(D.y1, -1)])
  const s = []
  for (let i = 0; i < D.R; i++) { const x = (i + .5) * P.pitch, w = P.stripW / 2 + .17; s.push(box(x - 1.8, x + 1.8, P.y0 - 1, P.y0in + .1, 0, P.strip + .5), box(x - w, x + w, D.y1in - .1, D.y1 + 1, 0, P.strip + Q.pegH + .5)) } // bars are pushed in from the far side
  for (const x of [-4.6, X + 4.6]) s.push(box(x - 2.4, x + 2.4, W - 1.2, D.y1 + 1, .6, P.strip + .6)) // stops of the sense comb
  for (const y of [P.y0in - 2.05, D.y1in + 2.05]) s.push(M.cylinder(6, 1.6, 1.6, 16).translate([D.park + PIN, y, Q.wall - 5]))
  if (o.recess) s.push(box(-4, o.recess, P.y0 - 1, P.y0 + 1, -13, 7.4)) // room for the wheel tips of layer 1
  for (const [x, z] of o.holesY ?? []) s.push(cylY(x, P.y0 - 1, z, P.pegHole / 2, 9))
  for (const [x, z] of o.slots ?? []) s.push(joint(T, x, P.y0, D.bottom - 1, z, .2))
  for (const y of [D.wingA, D.wingB]) s.push(box(D.x0 + 12, D.x1 - 20, y - 2.15, y + 2.15, D.bottom - 1, D.bottom + 5)) // side panels
  b = b.subtract(sum(s))
  if (D.ext && o.pads) b = b.add(sum(o.pads.map(([x, z]) => box(x - 6, x + 6, P.y0 - D.ext, P.y0 + .1, D.bottom, z + 8).subtract(cylY(x, P.y0 - D.ext - 1, z, P.pegHole / 2, 9)))))
  if (o.link) b = b.add(sum(linkY(D).map(y => box(D.x1 - .1, D.sense + 2.2, y - 5, y + 5, D.bottom, -6).add(joint(T, y, 0, D.bottom, -6, 0).rotate([0, 0, -90]).translate([D.sense + 2.2, 0, 0]).mirror([0, 1, 0])))))
  return b
}
/** dovetail that joins two layers: seen from above, opening at y = y0 and widening inwards */
export const joint = (T, x, y0, z0, z1, g) => T.flat([[[x - 3 - g, y0 - .1], [x + 3 + g, y0 - .1], [x + 4.6 + g, y0 + 3.4 + g], [x - 4.6 - g, y0 + 3.4 + g]]], z1 - z0 + g, z0)
export const linkY = D => [D.W * .2, D.W * .8]

// ------------------------------------------------------------------ toothed bar: one input and its row of weights in one part
export function toothBar(T, P, D, bits, label) {
  const { sheet, rect, box, sum, flat } = T, { Q } = D, w = P.stripW / 2, n = D.y1 + P.travel + 1.6, cut = [], c = (Q.starY[0] + Q.starY[1]) / 2
  for (const s of [-1, 1]) cut.push([[s * 1.51, n - 1.1], [s * .95, n - .35], [s * .95, n + .35], [s * 1.51, n + 1.1]])
  const b = sheet([rect(-w, w, -1.2, D.W + 1.2), rect(-1.5, 1.5, P.tail - (D.ext || 0), 0), rect(-1.5, 1.5, D.W, n + 1.6)], cut, P.strip)
  const teeth = bits.flatMap((v, j) => v ? [box(-Q.pegW / 2, Q.pegW / 2, (j + .5) * P.pitch + c - .9, (j + .5) * P.pitch + c + 2.3, P.strip - .1, P.strip + Q.pegH)] : [])
  const px = .62, t = [...label].flatMap((ch, k) => textPolys(ch, px, 0, 0).map(p => p.map(([x, y]) => [-y + 3.5 * px, x + (k + .5) * P.pitch + .4]))) // its number, one figure in each gap between teeth
  return sum([b, ...teeth]).subtract(flat(t, 1, P.strip - .4))
}

// ------------------------------------------------------------------ star wheel: counts the teeth. Its cam holds the threshold
/** stops(n) says whether the cam stops a feeling bar at count n */
export function wheel(T, P, D, stops, label) {
  const { C, flat, circle } = T, { Q } = D, st = 2 * Math.PI / Q.Z, pol = (r, a) => [r * Math.cos(a), r * Math.sin(a)], star = []
  for (let k = 0; k < Q.Z; k++) { const a = Math.PI / 2 + (k + .5) * st, at = (r, u) => { const p = pol(r, a); return [p[0] - u * Math.sin(a), p[1] + u * Math.cos(a)] } // a gap faces the nose at rest
    star.push([at(Q.rootR - 2, -Q.toothW / 2 - .5), at(Q.rootR - 2, Q.toothW / 2 + .5), at(Q.rootR, Q.toothW / 2 + .5), at(Q.tipR - .3, Q.tipW / 2), at(Q.tipR, .12), at(Q.tipR, -.12), at(Q.tipR - .3, -Q.tipW / 2), at(Q.rootR, -Q.toothW / 2 - .5)]) }
  const cam = [], hub = circle(0, 0, Q.low, 36)
  for (let n = 0; n < Q.Z; n++) if (stops(n)) cam.push([[0, 0], ...Array.from({ length: 7 }, (_, i) => pol(Q.high, (n - .505 + i * 1.01 / 6) * st))]) // count n faces the bar after n clicks
  const y0 = Q.starY[0], h1 = Q.starY[1] - y0, bore = new C([circle(0, 0, Q.bore / 2, 28)])
  let s = flat([...star, circle(0, 0, Q.rootR, 48)], h1).add(flat([hub], 7.8)); if (cam.length) s = s.add(flat(cam, Q.camY - Q.starY[1] + .01, h1 - .01))
  s = s.subtract(bore.extrude(9).translate([0, 0, -.5]))
  const px = .55, t = textPolys(label, px, -textWidth(label, px) / 2, 0, true).map(p => p.map(([x, y]) => [x, y - Q.rootR + .5]))
  s = s.subtract(flat(t, .5, -.1))
  return s.rotate([-90, 0, 0]).translate([0, y0, 0]).mirror([0, 0, 1]) // stands in the lane: axis along y; lies flat on its star for printing
}

// ------------------------------------------------------------------ carriage: carries the wheels over the bars. Printed standing on its back
export function carriage(T, P, D, last = false) {
  const { box, sum, C, cylY, M } = T, { Q } = D, za = Q.axleZ, zt = za + Q.tipR + 3.2 - Q.fingerT - .2, xb = -Q.finger - 10, front = last ? 24 : 6 // origin: axle
  const cheek = (y0, y0in, s, inner) => { const g = v => y0 - s * v, p = [[g(3.8), 7.5], [g(.3), 7.5], [g(.3), 7.9], [g(-1.7), 7.9], [g(-1.7), 9.7], [g(.3), 11.7], [g(.3), Q.wall + .3], [y0in - s * .2, Q.wall + .3], [y0in - s * .2, zt], [g(3.8), zt]]
    return new C([p]).extrude(front - xb).rotate([90, 0, 90]).translate([xb, 0, 0]).add(box(xb, 5, Math.min(y0in - s * .3, inner), Math.max(y0in - s * .3, inner), Q.wall + .3, za + 5)) }
  const a = [cheek(P.y0, P.y0in, 1, .1), cheek(D.y1, D.y1in, -1, D.W + .1), box(xb, xb + 8, P.y0in - .5, D.y1in + .5, za - 2, zt)]
  for (let j = 0; j < D.L; j++) { const y = (j + .5) * P.pitch; a.push(box(xb + 7, -Q.low - .8, y + 2.35, y + 3.75, za - 2, za + 9)) } // fins between the wheels keep each in its lane
  const s = [cylY(0, P.y0 - 10, za, Q.bore / 2, D.y1 - P.y0 + 20)]
  for (const y of combPegs(D)) s.push(M.cylinder(10, P.pegHole / 2, P.pegHole / 2, 20).translate([xb + 4, y, zt - 9]))
  for (const y of [P.y0in - 2.05, D.y1in + 2.05]) s.push(M.cylinder(45, 1.6, 1.6, 16).translate([PIN, y, 7]))
  if (last) for (const [y0, y1] of [[P.y0in - 3, P.y0in + .1], [D.y1in - .1, D.y1in + 3]]) s.push(box(Q.tipR - Q.bite + Q.pegH - .25, Q.tipR - Q.bite + Q.pegH + P.strip + .25, y0, y1, 7, zt + 1)) // guides of the finish plate
  return sum(a).subtract(sum(s))
}
export const combPegs = D => [D.W * .1 + 2, D.W / 2 + 2, D.W * .9 + 2]
// ------------------------------------------------------------------ spring comb: one finger per wheel, its nose drops between two teeth
export function springComb(T, P, D, words) {
  const { sheet, rect, sum, alongY, M, flat } = T, { Q } = D, za = 0, t = Q.fingerT, x0 = -Q.finger - 10, back = words ? 24 : 0
  const top = Q.tipR + 3.2, c = [], n = [], [s0, s1] = Q.starY
  c.push(rect(x0 - back, x0 + 10, P.y0in - .4, D.y1in + .4))
  for (let j = 0; j < D.L; j++) { const y = (j + .5) * P.pitch; c.push(rect(x0 + 9, 2.6, y + s0, y + s1)); n.push(alongY(Q.nose, y + s0, y + s1)) }
  let s = sheet(c, combPegs(D).map(y => T.circle(x0 + 4, y, P.pegHole / 2, 20)), t, top - t).add(sum(n))
  s = s.add(T.box(x0 - back, x0 + 7.9, P.y0in - .4, D.y1in + .4, top - .01, top + 1).subtract(sum(combPegs(D).map(y => M.cylinder(5, P.pegHole / 2, P.pegHole / 2, 20).translate([x0 + 4, y, top - 2])))))
  if (words) { const px = .55; s = s.subtract(sum(words.map((w, j) => flat(textPolys(w, px, 0, 0).map(p => p.map(([x, y]) => [x0 - 1.5 - textWidth(w, px) + x, (j + .5) * P.pitch - 3.5 * px + y])), 1, top + .5)))) }
  return s
}
export const axle = (T, P, D) => { const flat = T.box(-9, 9, -99, 999, -2.3, 9); return T.cylY(0, P.y0 - 3.6, 0, wheelDims(P).axle / 2, D.y1 - P.y0 + 8).intersect(flat).add(T.cylY(0, D.y1 + 4.1, 0, 4.5, 1.8).intersect(flat)) } // head on the far side
export const parkPin = (T) => T.M.cylinder(28, 1.45, 1.45, 16).add(T.M.cylinder(3, 4, 4, 20).translate([0, 0, 25]))
// ------------------------------------------------------------------ finish plate: lowered in front of the word wheels, it clicks all of them on together. The first pointer to come up wins
export function finishPlate(T, P, D, n) {
  const { box, sum } = T, { Q } = D, h = n * P.pitch + 14, a = [box(-D.y1in - 2.8, 2.8 - P.y0in, 0, h, 0, P.strip)]
  for (let k = 0; k < n; k++) for (let j = 0; j < D.L; j++) { const y = (j + .5) * P.pitch; a.push(box(-y - Q.starY[1] - .3, .3 - y - Q.starY[0], 3 + k * P.pitch, 3 + k * P.pitch + Q.pegW, P.strip - .1, P.strip + Q.pegH)) }
  return sum(a)
}
