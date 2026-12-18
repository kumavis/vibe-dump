// Static walking-distance fields for the AI. A goal's field is a grid Dijkstra over the map's
// fixed obstacles (walls and props, not units) for a base of radius class r, so "how far is p from
// the goal on foot" is one lookup instead of a fresh visibility-graph search after every action.
// Fields are cached per map + radius class + goal cell for the life of the process (bounded).
import { FIELD, overlapsObstacle } from '../engine/index.js';

const STEP = 0.5;                                   // cell size in spans
const NX = Math.round((2 * FIELD.halfX) / STEP) + 1, NZ = Math.round((2 * FIELD.halfZ) / STEP) + 1;
const R_CLASSES = [0.65, 1.0, 1.5];                  // bases are rounded up to one of these
// 16-neighbourhood (king + knight moves): octile error drops to a few percent
const NB = [];
for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) {
  if ((dx || dz) && (Math.abs(dx) < 2 || Math.abs(dz) < 2) && !(Math.abs(dx) === 2 && dz === 0) && !(dx === 0 && Math.abs(dz) === 2)) NB.push([dx, dz, Math.hypot(dx, dz) * STEP]);
}

const passCache = new Map();   // `${map}|${rc}` -> Uint8Array (1 = free)
const fieldCache = new Map();  // `${map}|${rc}|${cell}` -> Float64Array
const cx = (i) => -FIELD.halfX + i * STEP, cz = (j) => -FIELD.halfZ + j * STEP;
const cellOf = (p) => [Math.max(0, Math.min(NX - 1, Math.round((p.x + FIELD.halfX) / STEP))), Math.max(0, Math.min(NZ - 1, Math.round((p.z + FIELD.halfZ) / STEP)))];

function passable(state, rc) {
  const key = `${state.map}|${rc}`;
  let g = passCache.get(key);
  if (g) return g;
  g = new Uint8Array(NX * NZ);
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) {
    const p = { x: cx(i), z: cz(j) };
    g[i * NZ + j] = state.obstacles.some((o) => overlapsObstacle(p, rc, o)) ? 0 : 1;
  }
  passCache.set(key, g);
  return g;
}

function build(free, start) {
  const d = new Float64Array(NX * NZ).fill(Infinity);
  // binary heap of [dist, cell]
  const hd = [], hc = [];
  const push = (v, c) => {
    let i = hd.length; hd.push(v); hc.push(c);
    while (i > 0) { const p = (i - 1) >> 1; if (hd[p] <= v) break; hd[i] = hd[p]; hc[i] = hc[p]; i = p; }
    hd[i] = v; hc[i] = c;
  };
  const pop = () => {
    const v = hd[0], c = hc[0], lv = hd.pop(), lc = hc.pop();
    if (hd.length) {
      let i = 0;
      for (;;) {
        let m = 2 * i + 1;
        if (m >= hd.length) break;
        if (m + 1 < hd.length && hd[m + 1] < hd[m]) m++;
        if (hd[m] >= lv) break;
        hd[i] = hd[m]; hc[i] = hc[m]; i = m;
      }
      hd[i] = lv; hc[i] = lc;
    }
    return [v, c];
  };
  for (const [c, v] of start) { d[c] = v; push(v, c); }
  while (hd.length) {
    const [v, c] = pop();
    if (v > d[c]) continue;
    const i = (c / NZ) | 0, j = c - i * NZ;
    for (const [dx, dz, w] of NB) {
      const a = i + dx, b = j + dz;
      if (a < 0 || b < 0 || a >= NX || b >= NZ) continue;
      const n = a * NZ + b;
      if (!free[n]) continue;
      // knight moves must not cut a corner: both cells they brush past are free
      if (Math.abs(dx) + Math.abs(dz) === 3 && !(free[(i + Math.sign(dx)) * NZ + j + (Math.abs(dz) === 2 ? Math.sign(dz) : 0)] &&
        free[(i + (Math.abs(dx) === 2 ? Math.sign(dx) : 0)) * NZ + j + Math.sign(dz)])) continue;
      const nv = v + w;
      if (nv < d[n]) { d[n] = nv; push(nv, n); }
    }
  }
  return d;
}

// Walking distance from p to goal for a base of radius r, round the map's fixed obstacles
// (flyers: straight line). Infinity if cut off.
export function fieldDist(state, goal, p, r = 0.65, flying = false) {
  const straight = Math.hypot(goal.x - p.x, goal.z - p.z);
  if (flying || !state.obstacles?.length) return straight;
  const rc = R_CLASSES.find((c) => r <= c + 1e-9) ?? R_CLASSES[R_CLASSES.length - 1];
  const free = passable(state, rc);
  const [gi, gj] = cellOf(goal);
  const key = `${state.map}|${rc}|${gi * NZ + gj}`;
  let d = fieldCache.get(key);
  if (!d) {
    // seed from the free cells near the goal (it may sit in or against an obstacle)
    const start = [];
    for (let k = 0; k <= 6 && !start.length; k++) {
      for (let a = gi - k; a <= gi + k; a++) for (let b = gj - k; b <= gj + k; b++) {
        if (a < 0 || b < 0 || a >= NX || b >= NZ || !free[a * NZ + b]) continue;
        if (Math.max(Math.abs(a - gi), Math.abs(b - gj)) !== k) continue;
        start.push([a * NZ + b, Math.hypot(cx(a) - goal.x, cz(b) - goal.z)]);
      }
    }
    d = build(free, start);
    if (fieldCache.size > 600) fieldCache.clear();
    fieldCache.set(key, d);
  }
  // nearest free cell around p, plus the hop to it
  const [pi, pj] = cellOf(p);
  let best = Infinity;
  for (let a = pi - 1; a <= pi + 1; a++) for (let b = pj - 1; b <= pj + 1; b++) {
    if (a < 0 || b < 0 || a >= NX || b >= NZ) continue;
    const v = d[a * NZ + b] + Math.hypot(cx(a) - p.x, cz(b) - p.z);
    if (v < best) best = v;
  }
  return Math.max(straight, best);
}
