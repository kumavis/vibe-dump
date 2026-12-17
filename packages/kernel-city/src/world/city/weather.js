// Street weather dressing (design/CLOCKWORK.md §5): cast-iron gratings in the
// Heights' setts that breathe steam when the look's `steam` is up (puffs of
// kind 'steam' scale with U.uSteam: a wisp on a clear night, a plume after
// rain, nothing by day). Placed on the carriageways only, clear of the marks
// the scenes stage on, so no camera or walk path meets them.
import * as THREE from 'three'
import { C, M, box } from './kit.js'
import { Y } from './layout.js'

// [x, z, turn]: x/z on a street's setts (heights.js `streets`), turn 0 = long side east-west
const GRATINGS = [
  // Log Street (Daemon Row)
  [-176, -117.6, 0],
  [-133.5, -116.3, 0],
  [-112, -118.6, 0],
  // Gabby's street, down to lift 1 (behind Dee in the set lab's Heights shot)
  [-161.1, -94.5, Math.PI / 2],
  [-158.4, -81.5, Math.PI / 2],
  // Writers' Walk and its cross lanes
  [-70.6, -101, Math.PI / 2],
  [-69.2, -127, Math.PI / 2],
  [-97, -89.6, 0],
  [-55, -88.7, 0],
  [12, -89.6, 0],
  // the avenue to Init Hill
  [1.6, -104, Math.PI / 2],
  // Terminal Row
  [64.6, -96.5, Math.PI / 2],
  [65.6, -126, Math.PI / 2],
  [92, -106.4, 0],
  // the Gated Estates roads
  [155.2, -98, Math.PI / 2],
  [140, -116.2, 0],
]

export function buildWeather(B, out) {
  out.puffs ||= []
  const H = Y.heights
  const W = 1.15
  const D = 0.62
  GRATINGS.forEach(([x, z, ry], i) => {
    // the dark pit under the bars, the cast frame, the bars
    B.put('iron', box(W - 0.06, 0.02, D - 0.06), M(x, H + 0.022, z, ry), '#050608', { shadow: false })
    for (const s of [-1, 1]) {
      B.put('iron', box(W, 0.035, 0.06), M(x, H + 0.035, z, ry), C.iron, { shadow: false })
      B.put('iron', box(W, 0.035, 0.06).translate(0, 0, s * (D / 2 - 0.03)), M(x, H + 0.035, z, ry), C.iron, { shadow: false })
      B.put('iron', box(0.06, 0.035, D).translate(s * (W / 2 - 0.03), 0, 0), M(x, H + 0.035, z, ry), C.iron, { shadow: false })
    }
    for (let k = -4; k <= 4; k++) B.put('iron', box(0.035, 0.03, D - 0.1).translate(k * 0.12, 0, 0), M(x, H + 0.034, z, ry), C.iron, { shadow: false })
    // the steam: low, slow, drifting with the wind off the sea
    out.puffs.push({
      pos: [x, H + 0.15, z],
      rate: 0.3 + (i % 3) * 0.04,
      n: 7,
      rise: 3.6,
      size: 1.7,
      col: [0.5, 0.52, 0.58],
      a: 0.3,
      seed: 300 + i * 7.3,
      wind: [0.7, 0, 0.4],
      kind: 'steam',
    })
  })
}

export const STEAM_GRATINGS = GRATINGS.map(([x, z]) => new THREE.Vector3(x, Y.heights, z))
