// 2D geometry on the x/z plane. Points are {x,z}; circles are {x,z,radius}.
import { FIELD, RULES } from './config.js';

const EPS = RULES.eps;

export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const edgeDist = (a, b) => dist(a, b) - (a.radius || 0) - (b.radius || 0);
export const overlaps = (a, ra, b, rb) => dist(a, b) < ra + rb - EPS;

export function segPointDist(a, b, p) {
  const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz;
  let t = L2 > 0 ? ((p.x - a.x) * dx + (p.z - a.z) * dz) / L2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(a.x + dx * t - p.x, a.z + dz * t - p.z);
}

export function inField(x, z, r = 0) {
  return Math.abs(x) <= FIELD.halfX - r + EPS && Math.abs(z) <= FIELD.halfZ - r + EPS;
}

// Direction (radians, atan2(dz, dx)) from a toward b; +x if they coincide.
export function aimAngle(a, b) {
  const dx = b.x - a.x, dz = b.z - a.z;
  return dx * dx + dz * dz < EPS * EPS ? 0 : Math.atan2(dz, dx);
}

const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * Does a circle (p, r) touch an area?
 * circle: centred on `origin` (aim ignored).
 * cone:   apex at `origin`, pointing at `aim`, full `angle` in DEGREES, `length`.
 * line:   from `origin` toward `aim`, `length` long, `width` wide.
 */
export function inArea(area, origin, aim, p, r = 0) {
  if (area.shape === 'circle') return dist(origin, p) <= area.radius + r + EPS;
  const dir = aimAngle(origin, aim);
  const ux = Math.cos(dir), uz = Math.sin(dir);
  if (area.shape === 'line') {
    const end = { x: origin.x + ux * area.length, z: origin.z + uz * area.length };
    return segPointDist(origin, end, p) <= area.width / 2 + r + EPS;
  }
  if (area.shape === 'cone') {
    const d = dist(origin, p);
    if (d > area.length + r + EPS) return false;
    if (d < EPS) return true;
    const half = (area.angle * Math.PI) / 360;
    if (Math.abs(wrapAngle(Math.atan2(p.z - origin.z, p.x - origin.x) - dir)) <= half + EPS) return true;
    for (const s of [-1, 1]) {
      const a = dir + s * half;
      const edge = { x: origin.x + Math.cos(a) * area.length, z: origin.z + Math.sin(a) * area.length };
      if (segPointDist(origin, edge, p) <= r + EPS) return true;
    }
    return false;
  }
  throw new Error('unknown area shape ' + area.shape);
}

// Straight path of a circle radius r from `from` to `to`: blocked by any circle
// it would overlap on the way. Circles already overlapped at `from` are ignored.
export function pathClear(from, to, r, circles) {
  for (const c of circles) {
    if (dist(from, c) < r + c.radius - EPS) continue;
    if (segPointDist(from, to, c) < r + c.radius - EPS) return false;
  }
  return true;
}

// Distance between segments ab and cd (0 if they cross).
const orient = (a, b, c) => (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x);
export function segSegDist(a, b, c, d) {
  if (orient(a, b, c) * orient(a, b, d) < 0 && orient(c, d, a) * orient(c, d, b) < 0) return 0;
  return Math.min(segPointDist(a, b, c), segPointDist(a, b, d), segPointDist(c, d, a), segPointDist(c, d, b));
}

// ---- obstacles: { shape:'circle', x, z, radius } | { shape:'wall', x1, z1, x2, z2, thickness } ----
export const isWall = (o) => o.shape === 'wall';
// Half-width of the obstacle around its core (centre point or wall spine).
export const obstacleR = (o) => (isWall(o) ? o.thickness / 2 : o.radius);
export const wallEnds = (o) => [{ x: o.x1, z: o.z1 }, { x: o.x2, z: o.z2 }];
// Distance from p to the obstacle's core (centre / spine).
export function coreDist(o, p) {
  if (!isWall(o)) return dist(o, p);
  const [a, b] = wallEnds(o);
  return segPointDist(a, b, p);
}
// Does a circle (p, r) overlap the obstacle?
export const overlapsObstacle = (p, r, o) => coreDist(o, p) < r + obstacleR(o) - EPS;
// Does the segment ab pass through the obstacle (grazing allowed)?
export function segHitsObstacle(a, b, o) {
  if (!isWall(o)) return segPointDist(a, b, o) < o.radius - EPS;
  const [c, d] = wallEnds(o);
  return segSegDist(a, b, c, d) < o.thickness / 2 - EPS;
}
