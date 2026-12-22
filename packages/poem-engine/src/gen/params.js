// Every dimension of the machine, in millimetres. Change these and the whole machine follows.
export const DEFAULTS = {
  ball: 4.5,        // room made for a steel BB ("0.177 cal")
  real: 4.4,        // what the balls really measure: it sets how high they stack. Measure yours
  play: 0.7,        // bore = ball + play
  pitch: 8,         // spacing of rows and of lanes
  layer: 0.2,       // print layer height: it decides how steep the lanes must be
  slopeExtra: 0.5,  // degrees added to the smallest slope on which a ball can never sit still on a layer step
  strip: 2.4,       // thickness of selectors, keys and combs
  gate: 1.6,        // thickness of the gate
  gap: 0.3,         // clearance between parts that slide over each other
  bed: 256,         // printer bed, square
}
export function derive(o = {}) {
  const P = { ...DEFAULTS, ...o }
  P.bore = P.ball + P.play
  P.plate = P.ball + 0.3                                   // one ball deep, never two
  // On printed stairs of height h a ball of diameter d touches the riser above it before it can rest on a tread when tan(slope) > sqrt(h/d)
  P.slope = Math.atan(Math.sqrt(P.layer / P.ball)) + P.slopeExtra * Math.PI / 180
  P.tan = Math.tan(P.slope)
  P.rib = 0.8                                               // guide between two selectors: two print lines
  P.stripW = P.pitch - P.rib - P.gap
  P.over = 1.5                                              // extra length of a selector's holes: it may stop this far early and still be open
  P.half = P.pitch / 2
  P.travel = P.half + P.over / 2                            // stroke of the sense comb
  P.laneW = P.bore + 0.2
  P.zRib = P.strip + P.gap                                  // z levels, 0 = top of the lane walls
  P.zPlate = P.zRib + P.gate + P.gap
  P.zTop = P.zPlate + P.plate
  P.dep = P.ball + 1.5                                      // depth of the lanes at their upper end
  P.rim = 4
  P.y0in = -(P.travel + 1.55); P.y0 = P.y0in - P.rim         // inner and outer face on the sensing side
  P.tail = P.y0 - 1.9                                       // tip of an open selector; P.sense = where a ball or key tooth begins
  P.sense = P.y0 - 2.4
  P.porch = 17
  // register (counting columns): plate thickness and the inner back of its grooves, measured from its front
  P.lip = 0.4; P.regBack = 2.2
  P.slotW = 3.2                                             // opening between the lips
  const rr = P.ball / 2, front = Math.sqrt(rr * rr - (P.slotW / 2) ** 2) + P.lip // ball centre when it leans on the lips
  P.regDeep = front + rr + P.play; P.regT = P.regDeep + P.regBack
  // Balls in a column lean left and right in turn, so each adds less than its diameter: 4.28 mm for a 4.4 mm ball, in the physics test as in this formula
  P.step = Math.sqrt(P.real ** 2 - (P.bore - P.real) ** 2 - (P.play - .1) ** 2)
  P.column = n => n <= 0 ? -P.real / 2 : P.real / 2 - .12 + (n - 1) * P.step // height of the centre of the n-th ball above the floor
  P.aim = -.7                                               // a finger feels a ball from 2.5 mm below its own height to 0.7 mm above: aim for the middle
  P.peg = 5; P.pegHole = 5.3
  P.maxTile = Math.floor((P.bed - 2 - P.porch - P.half - 0.3) / P.pitch)
  return P
}
