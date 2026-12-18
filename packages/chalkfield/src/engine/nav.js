// Line of sight and path-budget movement. Pure and read-only: derived data is
// cached per state object (WeakMap) and invalidated by a cheap board signature,
// so repeated queries on one position (AI, UI hover) stay fast.
import { FIELD, RULES } from './config.js';
import { dist, inField, segPointDist } from './geometry.js';
import { getStats } from './stats.js';

const EPS = RULES.eps;
const CACHE = new WeakMap();

function boardSig(state) {
  let s = '';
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

// Obstacles plus entities with keyword `blocker` (wall segments). Ordinary units never block.
export function losBlockers(state) {
  const c = cacheFor(state);
  if (!c.blockers) {
    c.blockers = [...state.obstacles,
      ...Object.values(state.entities).filter((e) => keywordsOf(state, c, e).includes('blocker'))];
  }
  return c.blockers;
}

// Segment between centres crosses no LoS blocker (the endpoints themselves never block).
export function hasLoS(state, a, b) {
  for (const o of losBlockers(state)) {
    if ((a.id && o.id === a.id) || (b.id && o.id === b.id)) continue;
    if (segPointDist(a, b, o) < o.radius - EPS) return false;
  }
  return true;
}

// ---- movement ----

// Circles a walking unit must stay clear of: obstacles, enemy bases, blockers
// and artifacts (any owner). Inflated by the mover's radius.
function moveCircles(state, c, e) {
  const out = state.obstacles.map((o) => ({ id: o.id, x: o.x, z: o.z, R: o.radius + e.radius }));
  for (const o of Object.values(state.entities)) {
    if (o.id === e.id) continue;
    if (o.owner !== e.owner || o.kind === 'artifact' || keywordsOf(state, c, o).includes('blocker')) {
      out.push({ id: o.id, x: o.x, z: o.z, R: o.radius + e.radius });
    }
  }
  return out;
}

const segClear = (a, b, circles) => {
  for (const k of circles) if (segPointDist(a, b, k) < k.R - EPS) return false;
  return true;
};

// ---- exact shortest paths: tangent visibility graph ----
// The shortest path around discs is straight tangent segments joined by arcs along the discs'
// rims. Nodes are tangent points on the (inflated) circles: bitangents between every pair of
// circles (cached per board), plus tangents from the start (per tree) and to the goal (per query).
// Arc edges join neighbouring nodes on one rim unless the arc enters another circle or leaves
// the field. Lengths are exact (tangent + arc), so the budget matches the true geodesic.
const TAU = Math.PI * 2;
const norm = (a) => ((a % TAU) + TAU) % TAU;
const clamp1 = (v) => Math.max(-1, Math.min(1, v));
const onRim = (k, a) => ({ x: k.x + Math.cos(a) * k.R, z: k.z + Math.sin(a) * k.R });

// Rim intervals [centreAngle, halfWidth] a walker can't use: inside another circle or off the field.
function blockedArcs(k, circles, r) {
  const out = [];
  for (const j of circles) {
    if (j === k) continue;
    const d = dist(k, j);
    if (d >= k.R + j.R || d <= k.R - j.R) continue;
    if (d <= j.R - k.R) return [[0, Math.PI]];   // swallowed whole
    out.push([Math.atan2(j.z - k.z, j.x - k.x), Math.acos(clamp1((k.R * k.R + d * d - j.R * j.R) / (2 * k.R * d)))]);
  }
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

// Static part, cached per board: bitangent nodes and their segment edges. Circles the unit
// already overlaps at its start are ignored (it may always walk out).
function navGraph(state, c, e) {
  const all = moveCircles(state, c, e);
  const circles = all.filter((k) => dist(e, k) >= k.R - EPS);
  const key = `${e.owner}|${e.radius}|${e.kind === 'unit' || e.kind === 'commander' ? '' : e.id}|${all.length - circles.length ? circles.map((k) => k.id).join(',') : ''}`;
  let g = c.graphs.get(key);
  if (g) return g;
  const blocked = circles.map((k) => blockedArcs(k, circles, e.radius));
  const okPoint = (p) => inField(p.x, p.z, e.radius) && !circles.some((o) => dist(p, o) < o.R - EPS);
  const nodes = [], adj = [];
  const node = (ki, a) => { const p = { ...onRim(circles[ki], a), k: ki, a: norm(a) }; nodes.push(p); adj.push([]); return nodes.length - 1; };
  for (let i = 0; i < circles.length; i++) {
    for (let j = i + 1; j < circles.length; j++) {
      for (const [ai, aj] of bitangents(circles[i], circles[j])) {
        const p = onRim(circles[i], ai), q = onRim(circles[j], aj);
        if (!okPoint(p) || !okPoint(q) || !segClear(p, q, circles)) continue;
        const u = node(i, ai), v = node(j, aj), d = dist(p, q);
        adj[u].push([v, d]); adj[v].push([u, d]);
      }
    }
  }
  g = { key, circles, blocked, okPoint, nodes, adj };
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

// Single-source shortest paths from the unit's position (Dijkstra, binary heap).
function navTree(state, c, e, g) {
  const key = `${g.key}@${e.x},${e.z}`;
  let t = c.trees.get(key);
  if (t) return t;
  const nodes = g.nodes.slice(), d = [], init = [];
  for (let ki = 0; ki < g.circles.length; ki++) {
    for (const a of tangentAngles(e, g.circles[ki])) {
      const p = { ...onRim(g.circles[ki], a), k: ki, a: norm(a) };
      if (!g.okPoint(p) || !segClear(e, p, g.circles)) continue;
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

/**
 * Shortest walking path for a unit to a point (ignores AP, phase and budget).
 * -> { path:[{x,z}...] (start..end), length } | null when unreachable.
 * Flying units go straight over everything. The end point must be in the field
 * and clear of obstacles/enemy bases/blockers (friendly bases are passable).
 * `length` is the exact geodesic; arcs in `path` are drawn as short tangent chords.
 */
export function pathTo(state, unitId, p) {
  const e = state.entities[unitId];
  if (!e || !p || !Number.isFinite(p.x) || !Number.isFinite(p.z) || !inField(p.x, p.z, e.radius)) return null;
  const start = { x: e.x, z: e.z }, end = { x: p.x, z: p.z };
  const c = cacheFor(state);
  if (keywordsOf(state, c, e).includes('flying')) return { path: [start, end], length: dist(start, end) };
  const g = navGraph(state, c, e);
  if (g.circles.some((k) => dist(end, k) < k.R - EPS)) return null;
  if (segClear(start, end, g.circles)) return { path: [start, end], length: dist(start, end) };
  const t = navTree(state, c, e, g);
  let best = null, bestD = Infinity;
  for (let ki = 0; ki < g.circles.length; ki++) {
    const k = g.circles[ki], rim = t.rims[ki], bl = g.blocked[ki];
    if (!rim.length) continue;
    for (const a0 of tangentAngles(end, k)) {
      const a = norm(a0), q = onRim(k, a);
      if (!g.okPoint(q) || !segClear(q, end, g.circles)) continue;
      const tail = dist(q, end);
      let i = 0;   // first rim node at or after angle a
      while (i < rim.length && t.nodes[rim[i]].a < a) i++;
      const nx = rim[i % rim.length], pv = rim[(i - 1 + rim.length) % rim.length];
      for (const [v, da] of [[nx, -norm(t.nodes[nx].a - a)], [pv, norm(a - t.nodes[pv].a)]]) {
        if (t.d[v] === Infinity) continue;
        const ok = da < 0 ? arcFree(bl, a, -da) : arcFree(bl, t.nodes[v].a, da);
        const total = t.d[v] + k.R * Math.abs(da) + tail;
        if (ok && total < bestD - 1e-12) { bestD = total; best = { v, q, da, k }; }
      }
    }
  }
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
  return { path, length: bestD };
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
  const circles = navGraph(state, c, e).circles;
  for (let pass = 0; pass < 3; pass++) {
    for (const k of circles) {
      const d = dist(q, k);
      if (d >= k.R - EPS) continue;
      const ux = d > EPS ? (q.x - k.x) / d : (e.x - k.x) / (dist(e, k) || 1), uz = d > EPS ? (q.z - k.z) / d : (e.z - k.z) / (dist(e, k) || 1);
      q.x = k.x + ux * (k.R + 0.02); q.z = k.z + uz * (k.R + 0.02);
    }
  }
  return q;
}
