// Line of sight and path-budget movement. Pure and read-only: derived data is
// cached per state object (WeakMap) and invalidated by a cheap board signature,
// so repeated queries on one position (AI, UI hover) stay fast.
import { FIELD, RULES } from './config.js';
import { dist, inField, segPointDist, segSegDist, isWall, segHitsObstacle } from './geometry.js';
import { getStats } from './stats.js';

const EPS = RULES.eps;
const CACHE = new WeakMap();

function boardSig(state) {
  let s = `${state.obstacles.length};`;   // obstacles are static in play (tests may add some)
  for (const id in state.entities) {
    const e = state.entities[id];
    s += `${id}:${e.x},${e.z},${e.owner},${e.mods.length}${e.mods.some((m) => m.keyword) ? 'k' : ''};`;
  }
  return s;
}

function cacheFor(state) {
  const sig = boardSig(state);
  let c = CACHE.get(state);
  if (!c || c.sig !== sig) {
    c = { sig, blockers: null, kw: new Map(), graphs: new Map(), trees: new Map() };
    CACHE.set(state, c);
  }
  return c;
}

const keywordsOf = (state, c, e) => {
  if (!c.kw.has(e.id)) c.kw.set(e.id, getStats(state, e.id).keywords);
  return c.kw.get(e.id);
};

// Obstacles (circles and walls) plus entities with keyword `blocker` (wall segments).
// Ordinary units never block.
export function losBlockers(state) {
  const c = cacheFor(state);
  if (!c.blockers) {
    c.blockers = [...state.obstacles,
      ...Object.values(state.entities).filter((e) => keywordsOf(state, c, e).includes('blocker'))];
  }
  return c.blockers;
}

// Segment between centres crosses no LoS blocker (the endpoints themselves never block).
export function hasLoS(state, a, b) { return !losBlocker(state, a, b); }
/** The first obstacle or blocker entity cutting the sight line a-b, or null (for plain-words errors). */
export function losBlocker(state, a, b) {
  for (const o of losBlockers(state)) {
    if ((a.id && o.id === a.id) || (b.id && o.id === b.id)) continue;
    if (segHitsObstacle(a, b, o)) return o;
  }
  return null;
}

// ---- movement ----

// Shapes a walking unit must stay clear of, inflated by its radius: circles (obstacles, enemy
// bases, blockers and artifacts of any owner) and walls (capsules: spine a-b, half-width R).
function moveShapes(state, c, e) {
  const circles = [], walls = [];
  for (const o of state.obstacles) {
    if (isWall(o)) walls.push({ id: o.id, a: { x: o.x1, z: o.z1 }, b: { x: o.x2, z: o.z2 }, R: o.thickness / 2 + e.radius });
    else circles.push({ id: o.id, x: o.x, z: o.z, R: o.radius + e.radius });
  }
  for (const o of Object.values(state.entities)) {
    if (o.id === e.id) continue;
    if (o.owner !== e.owner || o.kind === 'artifact' || keywordsOf(state, c, o).includes('blocker')) {
      circles.push({ id: o.id, x: o.x, z: o.z, R: o.radius + e.radius });
    }
  }
  return { circles, walls };
}

// Segment ab stays clear of every solid circle and wall of graph g (grazing allowed).
function segClear(a, b, g) {
  const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), z0 = Math.min(a.z, b.z), z1 = Math.max(a.z, b.z);
  for (const k of g.solid) {
    if (k.x + k.R < x0 || k.x - k.R > x1 || k.z + k.R < z0 || k.z - k.R > z1) continue;
    if (segPointDist(a, b, k) < k.R - EPS) return false;
  }
  for (const w of g.walls) {
    if (w.x1 + w.R < x0 || w.x0 - w.R > x1 || w.z1 + w.R < z0 || w.z0 - w.R > z1) continue;
    if (segSegDist(a, b, w.a, w.b) < w.R - EPS) return false;
  }
  return true;
}

// Is p strictly inside a solid circle or wall of g?
function insideAny(g, p) {
  for (const k of g.solid) if (dist(p, k) < k.R - EPS) return true;
  for (const w of g.walls) if (segPointDist(w.a, w.b, p) < w.R - EPS) return true;
  return false;
}

// ---- exact shortest paths: tangent visibility graph ----
// The shortest path around discs is straight tangent segments joined by arcs along the discs'
// rims. Nodes are tangent points on the (inflated) circles: bitangents between every pair of
// circles (cached per board), plus tangents from the start (per tree) and to the goal (per query).
// Arc edges join neighbouring nodes on one rim unless the arc enters another circle or leaves
// the field. Lengths are exact (tangent + arc), so the budget matches the true geodesic.
// A wall (capsule) adds its two end caps as circles whose inner halves are blocked: walking
// along a wall's side is the outer bitangent between its caps, so paths round wall ends exactly
// and squeeze through any gate at least as wide as the base.
const TAU = Math.PI * 2;
const norm = (a) => ((a % TAU) + TAU) % TAU;
const clamp1 = (v) => Math.max(-1, Math.min(1, v));
const onRim = (k, a) => ({ x: k.x + Math.cos(a) * k.R, z: k.z + Math.sin(a) * k.R });

// Rim intervals of circle k inside capsule w, appended to out. Returns true if all of it is.
function capsuleArcs(k, w, out) {
  const dc = segPointDist(w.a, w.b, k);
  if (dc >= k.R + w.R) return false;
  if (dc + k.R <= w.R) return true;
  const L = dist(w.a, w.b), ux = (w.b.x - w.a.x) / L, uz = (w.b.z - w.a.z) / L, angs = [];
  // crossings with the two side lines (extra angles only split intervals: harmless)
  for (const sgn of [1, -1]) {
    const c0 = (k.x - w.a.x) * -uz + (k.z - w.a.z) * ux, rhs = (sgn * w.R - c0) / k.R;
    if (Math.abs(rhs) > 1) continue;
    const base = Math.atan2(ux, -uz), h = Math.acos(rhs);
    angs.push(norm(base - h), norm(base + h));
  }
  // crossings with the end caps
  for (const E of [w.a, w.b]) {
    const d = dist(k, E);
    if (d >= k.R + w.R || d <= Math.abs(k.R - w.R)) continue;
    const phi = Math.atan2(E.z - k.z, E.x - k.x), h = Math.acos(clamp1((k.R * k.R + d * d - w.R * w.R) / (2 * k.R * d)));
    angs.push(norm(phi - h), norm(phi + h));
  }
  const inside = (a) => segPointDist(w.a, w.b, onRim(k, a)) < w.R;
  if (!angs.length) return inside(0);
  angs.sort((x, y) => x - y);
  for (let i = 0; i < angs.length; i++) {
    const a0 = angs[i], a1 = i + 1 < angs.length ? angs[i + 1] : angs[0] + TAU;
    if (a1 - a0 > 1e-12 && inside((a0 + a1) / 2)) out.push([(a0 + a1) / 2, (a1 - a0) / 2]);
  }
  return false;
}

// Rim intervals [centreAngle, halfWidth] a walker can't use: inside another shape or off the field.
function blockedArcs(k, g, r) {
  const out = [];
  for (const j of g.solid) {
    if (j === k) continue;
    const d = dist(k, j);
    if (d >= k.R + j.R || d <= k.R - j.R) continue;
    if (d <= j.R - k.R) return [[0, Math.PI]];   // swallowed whole
    out.push([Math.atan2(j.z - k.z, j.x - k.x), Math.acos(clamp1((k.R * k.R + d * d - j.R * j.R) / (2 * k.R * d)))]);
  }
  g.walls.forEach((w, wi) => {
    if (k.wall === wi) out.push([Math.atan2(k.toward.z - k.z, k.toward.x - k.x), Math.PI / 2]);
    else if (capsuleArcs(k, w, out)) out.push([0, Math.PI]);
  });
  for (const [ux, uz, L] of [[1, 0, FIELD.halfX - r], [-1, 0, FIELD.halfX - r], [0, 1, FIELD.halfZ - r], [0, -1, FIELD.halfZ - r]]) {
    const cl = (L - (ux * k.x + uz * k.z)) / k.R;   // rim beyond the edge: cos(a - dir) > cl
    if (cl < 1) out.push([Math.atan2(uz, ux), cl <= -1 ? Math.PI : Math.acos(cl)]);
  }
  return out;
}

// Is the counter-clockwise arc from angle a of length L clear of every blocked interval?
function arcFree(blocked, a, L) {
  for (const [c, h] of blocked) {
    if (h >= Math.PI - 1e-12) return false;
    const st = norm(c - h - a);
    if (st < L - 1e-9 || st + 2 * h > TAU + 1e-9) return false;
  }
  return true;
}

// Is the rim point at angle a outside every blocked interval (touching allowed)? Equivalent to
// "on free ground" for a rim point, but only looks at what overlaps this circle.
function rimOk(blocked, a) {
  for (const [c, h] of blocked) {
    if (h >= Math.PI - 1e-12) return false;
    if (Math.abs(Math.atan2(Math.sin(a - c), Math.cos(a - c))) < h - 1e-9) return false;
  }
  return true;
}

// Angles of the tangent points on circle k seen from point p ([] if p is inside it).
function tangentAngles(p, k) {
  const d = dist(p, k), phi = Math.atan2(p.z - k.z, p.x - k.x);
  if (d < k.R - EPS) return [];
  if (d <= k.R + 1e-9) return [phi];
  const b = Math.acos(k.R / d);
  return [phi - b, phi + b];
}

// [angleOnI, angleOnJ] of the (up to 4) common tangents of two circles.
function bitangents(ki, kj) {
  const d = dist(ki, kj), phi = Math.atan2(kj.z - ki.z, kj.x - ki.x), out = [];
  if (d > Math.abs(ki.R - kj.R)) { const b = Math.acos(clamp1((ki.R - kj.R) / d)); out.push([phi + b, phi + b], [phi - b, phi - b]); }
  if (d > ki.R + kj.R) { const b = Math.acos(clamp1((ki.R + kj.R) / d)); out.push([phi + b, phi + b + Math.PI], [phi - b, phi - b + Math.PI]); }
  return out;
}

// Static part, cached per board: bitangent nodes and their segment edges. Shapes the unit
// already overlaps at its start are ignored (it may always walk out).
function navGraph(state, c, e) {
  const all = moveShapes(state, c, e);
  const solid = all.circles.filter((k) => dist(e, k) >= k.R - EPS);
  const walls = all.walls.filter((w) => segPointDist(w.a, w.b, e) >= w.R - EPS);
  const ignored = [...all.circles.filter((k) => !solid.includes(k)), ...all.walls.filter((w) => !walls.includes(w))];
  const key = `${e.owner}|${e.radius}|${e.kind === 'unit' || e.kind === 'commander' ? '' : e.id}|${ignored.map((k) => k.id).join(',')}`;
  let g = c.graphs.get(key);
  if (g) return g;
  for (const w of walls) Object.assign(w, { x0: Math.min(w.a.x, w.b.x), x1: Math.max(w.a.x, w.b.x), z0: Math.min(w.a.z, w.b.z), z1: Math.max(w.a.z, w.b.z) });
  const caps = walls.flatMap((w, wi) => [{ id: w.id + '<', x: w.a.x, z: w.a.z, R: w.R, wall: wi, toward: w.b },
    { id: w.id + '>', x: w.b.x, z: w.b.z, R: w.R, wall: wi, toward: w.a }]);
  const circles = [...solid, ...caps];
  g = { key, circles, solid, walls };
  g.blocked = circles.map((k) => blockedArcs(k, g, e.radius));
  g.okPoint = (p) => inField(p.x, p.z, e.radius) && !insideAny(g, p);
  const nodes = [], adj = [];
  const node = (ki, a) => { const p = { ...onRim(circles[ki], a), k: ki, a: norm(a) }; nodes.push(p); adj.push([]); return nodes.length - 1; };
  for (let i = 0; i < circles.length; i++) {
    if (g.blocked[i].some(([, h]) => h >= Math.PI - 1e-12)) continue;   // no free rim
    for (let j = i + 1; j < circles.length; j++) {
      for (const [ai, aj] of bitangents(circles[i], circles[j])) {
        if (!rimOk(g.blocked[i], ai) || !rimOk(g.blocked[j], aj)) continue;
        const p = onRim(circles[i], ai), q = onRim(circles[j], aj);
        if (!segClear(p, q, g)) continue;
        const u = node(i, ai), v = node(j, aj), d = dist(p, q);
        adj[u].push([v, d]); adj[v].push([u, d]);
      }
    }
  }
  Object.assign(g, { nodes, adj });
  c.graphs.set(key, g);
  return g;
}

// Rim order of a node list: per circle, node indices sorted by angle.
function rimsOf(g, nodes) {
  const rims = g.circles.map(() => []);
  nodes.forEach((n, i) => rims[n.k].push(i));
  for (const r of rims) r.sort((x, y) => nodes[x].a - nodes[y].a || x - y);
  return rims;
}

// Single-source shortest paths from a root point, normally the unit's position (Dijkstra, binary heap).
function navTree(c, g, e) {
  const key = `${g.key}@${e.x},${e.z}`;
  let t = c.trees.get(key);
  if (t) return t;
  const nodes = g.nodes.slice(), d = [], init = [];
  for (let ki = 0; ki < g.circles.length; ki++) {
    for (const a of tangentAngles(e, g.circles[ki])) {
      if (!rimOk(g.blocked[ki], a)) continue;
      const p = { ...onRim(g.circles[ki], a), k: ki, a: norm(a) };
      if (!segClear(e, p, g)) continue;
      nodes.push(p); init.push([nodes.length - 1, dist(e, p)]);
    }
  }
  const rims = rimsOf(g, nodes), pos = [];
  for (const r of rims) r.forEach((n, i) => { pos[n] = i; });
  const N = nodes.length, prev = new Array(N).fill(-1);
  for (let i = 0; i < N; i++) d.push(Infinity);
  const heap = [];
  const push = (v, dv) => {
    heap.push([dv, v]);
    for (let i = heap.length - 1; i > 0;) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; }
  };
  const pop = () => {
    const top = heap[0], last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      for (let i = 0; ;) {
        const l = 2 * i + 1, r = l + 1;
        let m = i;
        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
        if (m === i) break;
        [heap[m], heap[i]] = [heap[i], heap[m]]; i = m;
      }
    }
    return top;
  };
  const relax = (u, v, w) => { if (d[u] + w < d[v] - 1e-12) { d[v] = d[u] + w; prev[v] = u; push(v, d[v]); } };
  for (const [v, dv] of init) if (dv < d[v]) { d[v] = dv; push(v, dv); }
  while (heap.length) {
    const [du, u] = pop();
    if (du > d[u]) continue;
    for (const [v, w] of g.adj[u] || []) relax(u, v, w);
    const n = nodes[u], rim = rims[n.k], k = g.circles[n.k], bl = g.blocked[n.k];
    if (rim.length < 2) continue;
    const nx = rim[(pos[u] + 1) % rim.length], pv = rim[(pos[u] - 1 + rim.length) % rim.length];
    const ccw = norm(nodes[nx].a - n.a), cw = norm(n.a - nodes[pv].a);
    if (arcFree(bl, n.a, ccw)) relax(u, nx, k.R * ccw);
    if (arcFree(bl, nodes[pv].a, cw)) relax(u, pv, k.R * cw);
  }
  t = { nodes, d, prev, rims };
  c.trees.set(key, t);
  return t;
}

// Polyline vertices walking the rim of k from angle a0 by signed angle da (endpoints excluded).
// Vertices sit on the circumscribed polygon so every chord stays clear of the circle.
function arcPoints(k, a0, da) {
  const m = Math.ceil(Math.abs(da) / 0.2);
  if (!m) return [];
  const st = da / m, R = k.R / Math.cos(st / 2), out = [];
  for (let i = 0; i < m; i++) { const a = a0 + st * (i + 0.5); out.push({ x: k.x + Math.cos(a) * R, z: k.z + Math.sin(a) * R }); }
  return out;
}

// Signed shortest-walked angle from node a to node b on one rim, given how Dijkstra joined them.
const arcDelta = (k, from, to, bl) => {
  const ccw = norm(to.a - from.a), cw = norm(from.a - to.a);
  return ccw <= cw && arcFree(bl, from.a, ccw) ? ccw : arcFree(bl, to.a, cw) ? -cw : ccw;
};

// Best way from tree t to point `end`: { v (last tree node), q (tangent point), da (arc), k, d } | null.
function queryTree(g, t, end) {
  let best = null;
  for (let ki = 0; ki < g.circles.length; ki++) {
    const k = g.circles[ki], rim = t.rims[ki], bl = g.blocked[ki];
    if (!rim.length) continue;
    for (const a0 of tangentAngles(end, k)) {
      const a = norm(a0);
      if (!rimOk(bl, a)) continue;
      const q = onRim(k, a);
      if (!segClear(q, end, g)) continue;
      const tail = dist(q, end);
      let i = 0;   // first rim node at or after angle a
      while (i < rim.length && t.nodes[rim[i]].a < a) i++;
      const nx = rim[i % rim.length], pv = rim[(i - 1 + rim.length) % rim.length];
      for (const [v, da] of [[nx, -norm(t.nodes[nx].a - a)], [pv, norm(a - t.nodes[pv].a)]]) {
        if (t.d[v] === Infinity) continue;
        const ok = da < 0 ? arcFree(bl, a, -da) : arcFree(bl, t.nodes[v].a, da);
        const total = t.d[v] + k.R * Math.abs(da) + tail;
        if (ok && total < (best?.d ?? Infinity) - 1e-12) best = { v, q, da, k, d: total };
      }
    }
  }
  return best;
}

/**
 * Shortest walking path for a unit to a point (ignores AP, phase and budget).
 * -> { path:[{x,z}...] (start..end), length } | null when unreachable.
 * Flying units go straight over everything. The end point must be in the field
 * and clear of obstacles/walls/enemy bases/blockers (friendly bases are passable).
 * `length` is the exact geodesic; arcs in `path` are drawn as short tangent chords.
 */
export function pathTo(state, unitId, p) {
  const e = state.entities[unitId];
  if (!e || !p || !Number.isFinite(p.x) || !Number.isFinite(p.z) || !inField(p.x, p.z, e.radius)) return null;
  const start = { x: e.x, z: e.z }, end = { x: p.x, z: p.z };
  const c = cacheFor(state);
  if (keywordsOf(state, c, e).includes('flying')) return { path: [start, end], length: dist(start, end) };
  const g = navGraph(state, c, e);
  if (insideAny(g, end)) return null;
  if (segClear(start, end, g)) return { path: [start, end], length: dist(start, end) };
  const t = navTree(c, g, start);
  const best = queryTree(g, t, end);
  if (!best) return null;
  const chain = [];
  for (let i = best.v; i >= 0; i = t.prev[i]) chain.push(i);
  chain.reverse();
  const path = [start];
  chain.forEach((n, i) => {
    const node = t.nodes[n];
    if (i > 0) {
      const pr = t.nodes[chain[i - 1]];
      if (pr.k === node.k) path.push(...arcPoints(g.circles[node.k], pr.a, arcDelta(g.circles[node.k], pr, node, g.blocked[node.k])));
    }
    path.push({ x: node.x, z: node.z });
  });
  path.push(...arcPoints(best.k, t.nodes[best.v].a, best.da), { x: best.q.x, z: best.q.z }, end);
  // drop near-duplicate vertices (many tangent nodes can coincide at wall corners)
  const out = [start];
  for (let i = 1; i < path.length; i++) if (i === path.length - 1 || dist(path[i], out[out.length - 1]) > 1e-3) out.push(path[i]);
  if (out.length > 2 && dist(out[out.length - 2], end) <= 1e-3) out.splice(out.length - 2, 1);
  return { path: out, length: best.d };
}

/**
 * Walking distance between two points for a unit's footprint (its obstacle set, its base
 * radius; flying = straight line). Points inside the field edge or a shape it must avoid are
 * first nudged out (like `reachableGoal`: an enemy or a crate means "up to it"). Infinity if
 * unreachable. Trees are cached per root, so many queries against one root (pass the common
 * point, e.g. a goal, as `a`) stay cheap.
 */
export function walkDist(state, unitId, a, b) {
  const e = state.entities[unitId];
  if (!e) return Infinity;
  const c = cacheFor(state);
  if (keywordsOf(state, c, e).includes('flying')) return dist(a, b);
  const g = navGraph(state, c, e);
  const A = reachableGoal(state, unitId, a), B = reachableGoal(state, unitId, b);
  if (insideAny(g, A) || insideAny(g, B)) return Infinity;
  if (segClear(A, B, g)) return dist(A, B);
  return queryTree(g, navTree(c, g, A), B)?.d ?? Infinity;
}

// Point `d` along a polyline.
export function alongPath(path, d) {
  for (let i = 1; i < path.length; i++) {
    const L = dist(path[i - 1], path[i]);
    if (d <= L || i === path.length - 1) {
      const f = L > 0 ? Math.min(1, d / L) : 0;
      return { x: path[i - 1].x + (path[i].x - path[i - 1].x) * f, z: path[i - 1].z + (path[i].z - path[i - 1].z) * f };
    }
    d -= L;
  }
  return { ...path[0] };
}

// Goal nudged into the field and out of any circle the walker must avoid
// (clicking an enemy or a crate means "walk up to it").
export function reachableGoal(state, unitId, p) {
  const e = state.entities[unitId];
  const r = e.radius;
  const q = {
    x: Math.max(-FIELD.halfX + r, Math.min(FIELD.halfX - r, p.x)),
    z: Math.max(-FIELD.halfZ + r, Math.min(FIELD.halfZ - r, p.z)),
  };
  const c = cacheFor(state);
  if (keywordsOf(state, c, e).includes('flying')) return q;
  const g = navGraph(state, c, e);
  for (let pass = 0; pass < 3; pass++) {
    for (const w of g.walls) {
      const dx = w.b.x - w.a.x, dz = w.b.z - w.a.z;
      const t = Math.max(0, Math.min(1, ((q.x - w.a.x) * dx + (q.z - w.a.z) * dz) / (dx * dx + dz * dz)));
      const cx = w.a.x + dx * t, cz = w.a.z + dz * t, d = Math.hypot(q.x - cx, q.z - cz);
      if (d >= w.R - EPS) continue;
      // out the near side; dead on the spine: toward the walker's side
      let nx = q.x - cx, nz = q.z - cz;
      if (d < EPS) { nx = -dz; nz = dx; if (nx * (e.x - cx) + nz * (e.z - cz) < 0) { nx = -nx; nz = -nz; } }
      const n = Math.hypot(nx, nz);
      q.x = cx + (nx / n) * (w.R + 0.02); q.z = cz + (nz / n) * (w.R + 0.02);
    }
    for (const k of g.solid) {
      const d = dist(q, k);
      if (d >= k.R - EPS) continue;
      const ux = d > EPS ? (q.x - k.x) / d : (e.x - k.x) / (dist(e, k) || 1), uz = d > EPS ? (q.z - k.z) / d : (e.z - k.z) / (dist(e, k) || 1);
      q.x = k.x + ux * (k.R + 0.02); q.z = k.z + uz * (k.R + 0.02);
    }
  }
  return q;
}
