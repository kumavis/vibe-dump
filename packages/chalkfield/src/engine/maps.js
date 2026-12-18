// Battlefield layouts. Pure data + helpers. Every map is mirror-symmetric between the players
// across x = 0 ((x, z) -> (-x, z)); player 0 starts at -x. Field size is FIELD for all maps.
//
// MAPS[id] = { id, name, blurb, commanders:[{x,z},{x,z}], wells:[{id,type,x,z,radius}], obstacles:[...] }
// Obstacles (both block movement, placement and line of sight):
//   { id, shape:'circle', prop, x, z, radius, rot }                       set dressing
//   { id, shape:'wall', prop:'rampart'|'palisade'|'ruin', x1, z1, x2, z2, thickness }  capsule
// Gates are gaps between walls at least GATE_MIN spans wide (surface to surface), so any base up
// to MAX_BASE radius fits through; wall ends that meet the field edge leave no gap.

export const MAX_BASE = 1.5;                   // largest walking base radius the maps are built for
export const GATE_MIN = 2 * MAX_BASE + 0.4;

const C = (id, prop, x, z, radius, rot = 0) => ({ id, shape: 'circle', prop, x, z, radius, rot });
const W = (id, prop, x1, z1, x2, z2, thickness = 1) => ({ id, shape: 'wall', prop, x1, z1, x2, z2, thickness });
const well = (id, type, x, z, radius = 2.5) => ({ id, type, x, z, radius });
const CMD = [{ x: -20, z: 0 }, { x: 20, z: 0 }];

// Mirror a list of player-0-side obstacles to player 1's side (ids get a 'b' suffix; rot flips).
const mirrored = (list) => list.flatMap((o) => [o, o.shape === 'wall'
  ? { ...o, id: o.id + 'b', x1: -o.x1, x2: -o.x2 }
  : { ...o, id: o.id + 'b', x: -o.x, rot: o.rot ? Math.PI - o.rot : Math.PI }]);

// Order a wall's endpoints so its inner face (the view's timber hoarding, on the right of
// (x1,z1)->(x2,z2)) looks toward `p`.
const facing = (w, p) => {
  const dx = w.x2 - w.x1, dz = w.z2 - w.z1, mx = (w.x1 + w.x2) / 2, mz = (w.z1 + w.z2) / 2;
  return dz * (p.x - mx) - dx * (p.z - mz) >= 0 ? w : { ...w, x1: w.x2, z1: w.z2, x2: w.x1, z2: w.z1 };
};

// A straight wall from a to b (along z at constant x) cut by gates [{at, width}] (clear width).
function gatedWallZ(id, prop, x, z0, z1, gates, thickness) {
  const h = thickness / 2, out = [];
  let from = z0;
  gates.forEach((g, i) => {
    out.push(W(`${id}${i}`, prop, x, from, x, g.at - g.width / 2 - h, thickness));
    from = g.at + g.width / 2 + h;
  });
  out.push(W(`${id}${gates.length}`, prop, x, from, x, z1, thickness));
  return out;
}

// One keep (player 0 side): side walls along z = +-9 from the back edge, a front rampart at
// x = -12 with two gates. Corner pieces overlap slightly so no seam is passable.
const keep0 = [
  W('kn', 'rampart', -24, -9, -12, -9),
  W('ks', 'rampart', -24, 9, -12, 9),
  ...gatedWallZ('kf', 'rampart', -12, -8.7, 8.7, [{ at: -4.5, width: 4 }, { at: 4.5, width: 4 }], 1),
];

export const MAPS = {
  crossroads: {
    id: 'crossroads', name: 'Crossroads',
    blurb: 'Open field, three wells on the centre line: a dash to the front.',
    commanders: CMD,
    wells: [well('w0', 'archive', 0, 0), well('w1', 'mana', 0, -11), well('w2', 'mana', 0, 11)],
    obstacles: [
      C('o0', 'siegeTower', 0, -5.5, 2.0, 0),
      C('o1', 'barricade', -9, -4, 1.5, 0.4),
      C('o2', 'barricade', 9, -4, 1.5, -0.4),
      C('o3', 'ballista', -7, 8, 1.3, 0),
      C('o4', 'ballista', 7, 8, 1.3, Math.PI),
    ],
  },
  twin_keeps: {
    id: 'twin_keeps', name: 'Twin Keeps',
    blurb: 'Each keep holds two mana wells behind its gates and an archive just outside its front wall. Build up, then sortie across the open middle to raid theirs.',
    commanders: CMD,
    wells: [
      well('m0', 'mana', -15, -4.5, 2), well('m1', 'mana', -15, 4.5, 2), well('a0', 'archive', -9.2, 0, 2),
      well('m2', 'mana', 15, -4.5, 2), well('m3', 'mana', 15, 4.5, 2), well('a1', 'archive', 9.2, 0, 2),
    ],
    obstacles: [
      ...mirrored(keep0).map((w) => facing(w, w.x1 + w.x2 < 0 ? CMD[0] : CMD[1])),
      C('o0', 'siegeTower', 0, -5.5, 1.6, 0),
      C('o1', 'pillar', 0, 5.5, 1.2, 0),
      ...mirrored([C('o2', 'barricade', -6, -11, 1.4, 1.2), C('o3', 'rocks', -6.5, 7, 1.4, 0)]),
    ],
  },
  long_wall: {
    id: 'long_wall', name: 'Long Wall',
    blurb: 'A great wall splits the table. Three gates, a well in each: fights happen at the chokepoints.',
    commanders: CMD,
    wells: [well('w0', 'archive', 0, 0, 2.2), well('w1', 'mana', 0, -10, 2.0), well('w2', 'mana', 0, 10, 2.0)],
    obstacles: [
      ...gatedWallZ('lw', 'rampart', 0, -16, 16, [{ at: -10, width: 4 }, { at: 0, width: 4.4 }, { at: 10, width: 4 }], 1.2),
      ...mirrored([
        C('o0', 'barricade', -8, -5, 1.5, 0.4), C('o1', 'crate', -8.5, 5.5, 1.0, 0),
        C('o2', 'rocks', -14, -12, 1.4, 0), C('o3', 'barrels', -14, 12, 1.0, 0),
      ]),
    ],
  },
  four_corners: {
    id: 'four_corners', name: 'Four Corners',
    blurb: 'Wells spread wide to the flanks, little cover: split up or lose the edges.',
    commanders: CMD,
    wells: [
      well('w0', 'archive', 0, 0),
      well('w1', 'mana', -9, -12), well('w2', 'mana', 9, -12),
      well('w3', 'mana', -9, 12), well('w4', 'mana', 9, 12),
    ],
    obstacles: [
      C('o0', 'pillar', 0, -7, 1.2, 0), C('o1', 'pillar', 0, 7, 1.2, 0),
      ...mirrored([W('r0', 'ruin', -13, -2.5, -13, 2.5, 0.8)]),
    ],
  },
  lanes: {
    id: 'lanes', name: 'Lanes',
    blurb: 'Two long walls cut the table into three lanes, a mana well in each. Break through one to raid the archive in the enemy end zone.',
    commanders: CMD,
    wells: [
      well('w0', 'mana', 0, 0), well('w1', 'mana', 0, -10.75), well('w2', 'mana', 0, 10.75),
      well('a0', 'archive', -16, 0, 2.2), well('a1', 'archive', 16, 0, 2.2),
    ],
    obstacles: [
      W('ln', 'rampart', -13, -5.5, 13, -5.5), W('ls', 'rampart', -13, 5.5, 13, 5.5),
      ...mirrored([
        C('o0', 'barricade', -7, -11.5, 1.3, 1.2), C('o1', 'crate', -8, 1.5, 1.0, 0),
        C('o2', 'rocks', -6, 12, 1.2, 0),
      ]),
    ],
  },
};

export const DEFAULT_MAP = 'crossroads';
export const listMaps = () => Object.values(MAPS).map(({ id, name, blurb }) => ({ id, name, blurb }));
export const getMap = (id) => (typeof id === 'string' && Object.hasOwn(MAPS, id) ? MAPS[id] : null);
