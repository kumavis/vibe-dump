// Each 1 mm cube has a row of possible nearest and runner-up SAT seeds.
// Row zero retains the exhaustive list for DAT and out-of-grid samples.
export const SAT_Z_SCALE = 1 / 1.4
export const GRID_ROWS = 1 + 10 * 10 * 6 // x,y in [-5,5), depth in [1,7)

export function binSatSeeds(data, width, count) {
  const near = new Float64Array(count)
  for (let row = 1; row < GRID_ROWS; row++) {
    const cell = row - 1
    const x = cell % 10 - 4.5
    const y = Math.floor(cell / 10) % 10 - 4.5
    const z = -1.5 - Math.floor(cell / 100)
    // At every point inside the cube at least two seeds are within the
    // second-smallest far-corner bound. Reject only beyond that bound.
    let first = Infinity
    let second = Infinity
    for (let i = 0; i < count; i++) {
      const dx = Math.abs(data[4 * i] - x)
      const dy = Math.abs(data[4 * i + 1] - y)
      const dz = Math.abs(data[4 * i + 2] - z)
      near[i] = Math.max(0, dx - 0.5) ** 2 + Math.max(0, dy - 0.5) ** 2 + (SAT_Z_SCALE * Math.max(0, dz - 0.5)) ** 2
      const far = (dx + 0.5) ** 2 + (dy + 0.5) ** 2 + (SAT_Z_SCALE * (dz + 0.5)) ** 2
      second = Math.min(second, Math.max(first, far))
      first = Math.min(first, far)
    }
    const base = 4 * row * width
    let n = 0
    for (let i = 0; i < count; i++) {
      if (near[i] > second + 1e-4) continue
      const dest = base + 4 * ++n
      for (let k = 0; k < 4; k++) data[dest + k] = data[4 * i + k]
    }
    data[base] = n
  }
}
