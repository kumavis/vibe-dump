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
