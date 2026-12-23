// How wrong may a print be, and what does that do to a crossing? One error model, used by the generator of the second cell (cell2.js) and by tools/check-margins.mjs.
// All lengths in mm. Nothing here was measured on a print of ours: docs/margins.md says where each number comes from.
export const PRINTER = {
  sys: .05,       // every wall of a print stands this much too far out (fat, +) or in (thin, -) after the slicer's X-Y compensation was set with the coupon
  rnd: .05,       // each wall on its own, either way
  corner: .05,    // a sharp corner swells
  blob: .1,       // a seam or a stray crumb on a face that is a stop
  foot: .2,       // first layers squashed out sideways; 0 where the drawing has a bevel for it
  straight: .1,   // a bar of up to 250 mm is this much out of line sideways
  scale: .0007,   // parts shrink differently: board against bars
  seam: .15,      // two tiles pulled together by their keys, across the seam
  aside: .07,     // the same, sideways, at the row where it hurts most: a tapered key centres the tiles to two walls (.1), and a bar of C guided on both tiles feels three quarters of it
  joint: .3,      // a T that drops into the next piece of a bar: .15 drawn, two walls, thin
  press: .15,     // two halves of a bar of A, C pressed together for good
  miss: .15,      // the bars of a comb pushed home together do not all arrive
  card: .35,      // a bar set by the V of a card: four walls, the bar and the card each settle a little
  bow: .3,        // a bar of 250 mm lifts this much somewhere
  layer: .1,      // error of a height
  string: .12,    // a thread left in a lane
  drag: .1,       // N, burrs and threads
  mu: .35, muBad: .5, E: [1900, 3000], strength: 55, layerStrength: 25, yield: .02 }
const P0 = PRINTER, sum = a => a.reduce((x, [, y]) => x + y, 0)
export const total = sum
/** the parts of a stack that come from a bar standing sideways in its guides */
const side = (P, name, g, n = 2) => [[`${name}: play`, g], [`${name}: its wall and the guide's`, n * P.rnd], [`${name}: not straight`, P.straight]]
const edge = (P, name) => [[name, P.rnd + P.corner]]
const ways = (P, x) => [...x.seams ? [[`${x.seams} seam${x.seams > 1 ? 's' : ''} of the board`, x.seams * P.seam]] : [], ...x.joints ? [[`${x.joints} joint in the bar`, x.joints * (x.pressed ? P.press : P.joint)]] : [], [`shrinkage over ${x.long.toFixed(0)} mm`, x.long * P.scale]]
const some = a => a.filter(q => q[1] > 0)
/** the stacks of a cell whose bars have hard stops. c: play; lean: how far the top of a loaded tooth of A leans; X, Y: half and full lengths with seams and joints on the way.
 *  soft: no hard stop, a spring stops this far short.   setA 'card' or 'stop': what holds a bar of A */
export function stacks(c, P = P0) { const { far, near, up } = c, stop = c.soft ? [['spring stops short of home', c.soft]] : [['stop: two walls', 2 * P.rnd], ['stop: a crumb', P.blob]], tilt = up.seams ? [['C guided on two tiles', P.aside]] : [], foot = c.foot ? [['squashed first layer', c.foot]] : []
  const setA = c.setA === 'stop' ? stop : [['bar of A set by the card', P.card]]
  return {
    laneAB: [...edge(P, 'tooth of A'), ...setA, ...ways(P, up), ...side(P, 'B sideways', c.play), ...edge(P, 'pocket of B'), ...foot],
    holdAB: [...edge(P, 'tooth of A'), ...setA, ...ways(P, up), ...side(P, 'B sideways', c.play), ...edge(P, 'pocket of B'), ['everything thin', 4 * P.sys]],
    frontB: [...edge(P, 'tooth of A'), ...side(P, 'A sideways', c.play), ...edge(P, 'wall of B'), ...stop, ['bars not all home', P.miss], ...ways(P, near), ['everything fat', 2 * P.sys], ...foot],
    blockedB: some([['tooth of A', P.rnd], ...side(P, 'A sideways', c.play), ['A leans', c.lean], ['wall of B', P.rnd], ...ways(P, far), ...edge(P, 'tooth of B'), ...side(P, 'C sideways', c.play), ...tilt, ...edge(P, 'pocket of C'), ['everything thin', 4 * P.sys], ...foot]),
    movedB: [...stop, ...ways(P, near), ...edge(P, 'tooth of B'), ...side(P, 'C sideways', c.play), ...tilt, ...edge(P, 'pocket of C'), ['everything thin', 4 * P.sys], ...foot],
    frontC: [...edge(P, 'tooth of B'), ...side(P, 'B sideways', c.play), ...edge(P, 'wall of C'), ...stop, ['bars not all home', P.miss], ...ways(P, up), ['everything fat', 2 * P.sys], ...foot],
    blockedC: some([['tooth of B', P.rnd], ...side(P, 'B sideways', c.play), ['B leans', c.leanB], ['wall of C', P.rnd], ...ways(P, up), ...edge(P, 'reader'), ...side(P, 'reader sideways', c.play), ['everything thin', 4 * P.sys]]),
    movedC: [...stop, ...ways(P, up), ...edge(P, 'reader'), ...side(P, 'reader sideways', c.play), ['everything thin', 4 * P.sys]],
    play: [['two walls', 2 * P.rnd], ['everything fat', 2 * P.sys], ...foot] } }

/** zigzag spring of n legs, l long, t thick, h high: rate in N/mm for a stiffness E, and strain at a stretch d. Beams clamped at both ends; tools/spring.py solves the whole frame and gives 4 % less force and 5 % more strain for the old spring, 9 % and 8.5 % less for the springs of cell2.js, whose turns are 1.2 thick (frame) */
export const springOf = s => ({ rate: E => (s.frame ? .91 : 1) * E * s.h * s.t ** 3 / (s.l ** 3 * s.n), strain: d => (s.frame ? .915 : 1) * 3 * s.t * d / s.n / s.l ** 2 })
/** turns until 5 in 100 printed parts have broken: curve for printed PLA by Ezeh and Susmel, 10 % of the strength at two million, slope 5.5 */
export const life = (strain, P = P0) => 2e6 * (.1 * P.strength / Math.max(1e-9, strain * P.E[1])) ** 5.5
