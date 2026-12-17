// The Heights' workshop (Brass & Pneumatics): the take's Process Row parts
// (sets/clockwork/street.js) rewritten in a local frame so they can face any
// street of the film's map. A frame T has its origin on the pavement line at
// ground level; local +z is the street side, the facade is the plane z = 0
// and houses run back toward -z. Every part goes through clockCtx (c.add,
// c.plate, c.sign, c.lamp, c.spill, c.pool), so it merges by material.
import * as THREE from 'three'
import { C, M, box, cyl, roof, tubeAlong, catenary, hash, FONTS, fit, enamel, boxGeo } from './kit.js'

// ------------------------------------------------------------------ palette
// London stock brick tints (the brick texture is a warm red-brown; these pull
// it toward yellow-grey stock, soot-dark or warm red), cream stucco, paint
export const BRICKS = [0xd9c69c, 0xffffff, 0xc8b49a, 0xb8a58c, 0xe6cfae, 0xa89a90, 0xcfc0a8, 0xf0d2b0]
export const STUCCO = ['#CDBFA2', '#C6BA9E', '#D2C5A8', '#BFB59C', '#CABC9C']
export const RUST = 0xd6ccb4 // rusticated stucco ground floors (stone texture, tinted)
export const STONE = 0xd8d0bc
export const STONE2 = 0xcac2ae
export const DOORS = [0x5a2a20, 0x24342c, 0x1b2a4a, 0x3a2a1e, 0x2a3a4a, 0x40301c]
export const FASCIA = [0x1d2f27, 0x1b2a4a, 0x2a1c14, 0x23302a, 0x2c2236]
const hex = (n) => '#' + new THREE.Color(n).getHexString()
// a hotter lit window (blooms harder): a few per row, as the take's terraces
export const WIN_HOT = new THREE.Color(2.1, 1.55, 1.0)

// ------------------------------------------------------------------ the local frame
export function frameT(c, x, y, z, ry = 0) {
  const base = M(x, y, z, ry)
  const T = {
    x,
    y,
    z,
    ry,
    c,
    m: (lx = 0, ly = 0, lz = 0, lry = 0, lrx = 0, lrz = 0, sx = 1, sy = 1, sz = 1) => base.clone().multiply(M(lx, ly, lz, lry, lrx, lrz, sx, sy, sz)),
    p: (lx = 0, ly = 0, lz = 0) => new THREE.Vector3(lx, ly, lz).applyMatrix4(base),
    pa: (lx, ly, lz) => T.p(lx, ly, lz).toArray(),
    add: (key, g, lx, ly, lz, col, lry = 0, lrx = 0, lrz = 0) => c.add(key, g, T.m(lx, ly, lz, lry, lrx, lrz), col),
    spill: (lx, lz, r, k) => {
      const p = T.p(lx, 0.2, lz)
      c.spill.push([p.x, p.y, p.z, r, k])
    },
    pool: (lx, lz, r, k) => {
      const p = T.p(lx, 0.2, lz)
      c.pool.push([p.x, p.y, p.z, r, k])
    },
    lamp: (lx, lz, lry = 0) => {
      const p = T.p(lx, 0, lz)
      c.lamp(p.x, p.y, p.z, ry + lry)
    },
  }
  return T
}
// add without casting shadows (lands in the city's existing no-shadow bucket of
// that material): small interior and street dressing the shadow map never shows
export function addNS(c, key, g, m, color, shadow = false) {
  const g2 = g.index ? g.toNonIndexed() : g.clone()
  if (m) g2.applyMatrix4(m)
  c.B.add(key, g2, color, { ol: false, shadow, keepColor: color == null })
}
// a book standing on a shelf: spine (+z), sides and the cream page edge on top;
// no bottom or back faces (never seen), so 8 triangles, not 12
function bookGeo(w, h, d, spine, pages) {
  const g = boxGeo(w, h, d, [spine, spine, pages, spine, spine, spine])
  const keep = [0, 1, 2, 4] // px, nx, py, pz
  const out = new THREE.BufferGeometry()
  for (const name of ['position', 'normal', 'uv', 'color']) {
    const a = g.attributes[name]
    const n = a.itemSize
    const arr = new Float32Array(keep.length * 6 * n)
    keep.forEach((f, i) => arr.set(a.array.subarray(f * 6 * n, (f + 1) * 6 * n), i * 6 * n))
    out.setAttribute(name, new THREE.BufferAttribute(arr, n))
  }
  return out
}
const PLANE = new THREE.PlaneGeometry(1, 1)
const plane = (w, h) => new THREE.PlaneGeometry(w, h)

// ------------------------------------------------------------------ enamel PID oval
export function pidOval(c, pid, m, w = 1.0, both = false) {
  c.plate(
    w,
    w * 0.6,
    (g, ww, hh) => {
      g.fillStyle = '#0d0b09'
      g.fillRect(0, 0, ww, hh)
      g.fillStyle = C.cream
      g.beginPath()
      g.ellipse(ww / 2, hh / 2, ww / 2 - 3, hh / 2 - 3, 0, 0, Math.PI * 2)
      g.fill()
      g.strokeStyle = C.navyText
      g.lineWidth = Math.max(4, ww * 0.018)
      g.beginPath()
      g.ellipse(ww / 2, hh / 2, ww / 2 - ww * 0.045, hh / 2 - hh * 0.07, 0, 0, Math.PI * 2)
      g.stroke()
      g.fillStyle = C.navyText
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font = `700 ${hh * 0.15}px ${FONTS.gill}`
      g.fillText('P I D', ww / 2, hh * 0.24)
      fit(g, String(pid), ww / 2, hh * 0.58, ww * 0.62, hh * 0.46, FONTS.didot, '700')
    },
    m,
    { ppm: 250, both, back: false },
  )
}

// ------------------------------------------------------------------ a gaslit sash window in a stone surround
// lit: 'lit' | 'dim' | 'dark' | 'green' | a hash value in [0, 1)
export function win(T, x, y, w, h, lit, o = {}) {
  const c = T.c
  let col
  if (lit === 'green') col = C.deskGreen
  else if (lit === 'lit' || (typeof lit === 'number' && lit < (o.p ?? 0.5))) col = C.windowLit
  else if (lit === 'dim' || (typeof lit === 'number' && lit < (o.p ?? 0.5) + 0.2)) col = C.windowDim
  else col = C.windowDark
  const z = o.z ?? 0
  T.add('sash', plane(w, h), x, y, z + 0.05, col)
  if (o.surround !== false) {
    T.add('stone', box(w + 0.4, 0.3, 0.22), x, y + h / 2 + 0.15, z + 0.1, o.trim ?? STONE)
    T.add('stone', box(w + 0.3, 0.12, 0.3), x, y - h / 2 - 0.06, z + 0.14, o.trim ?? STONE)
  }
  T.add('iron', box(w + 0.1, 0.06, 0.1), x, y - h / 2 + 0.02, z + 0.06, 0x1a1612)
  if (o.shutters) {
    // folded-back louvred shutters (painted timber), one each side
    for (const s of [-1, 1]) {
      T.add('heights', box(w * 0.5, h, 0.05), x + s * (w * 0.75 + 0.06), y, z + 0.06, o.shutters)
      for (let k = 0; k < 3; k++) T.add('heights', box(w * 0.42, 0.05, 0.04), x + s * (w * 0.75 + 0.06), y - h * 0.3 + (k * h * 0.6) / 2, z + 0.1, o.shutters)
    }
  }
  if (col === C.windowLit && o.spill) T.spill(x, z + 0.6, o.spill)
  return col
}
export function balcony(T, x, y, w = 1.8) {
  T.add('stone', box(w, 0.14, 0.7), x, y, 0.35, 0xd0c8b4)
  T.add('iron', box(w, 0.05, 0.05), x, y + 0.85, 0.68, C.iron)
  const n = Math.round(w / 0.15)
  for (let k = 0; k <= n; k++) T.add('iron', box(0.025, 0.8, 0.025), x - w / 2 + 0.03 + (k * (w - 0.06)) / n, y + 0.45, 0.68, C.iron)
}
// a front door: oak (painted), brass knob, fanlight, stone pilasters and hood, steps;
// the PID oval over it unless o.oval === false
export function door(T, x, o = {}) {
  const c = T.c
  const dc = o.color ?? DOORS[Math.floor(hash(o.seed ?? x) * DOORS.length)]
  T.add('oak', box(1.15, 2.4, 0.1), x, 0.3 + 1.2, 0.05, dc)
  for (const dy of [0.75, 1.95]) for (const dx of [-0.27, 0.27]) T.add('oak', box(0.4, 0.6, 0.04), x + dx, 0.3 + dy, 0.11, new THREE.Color(dc).multiplyScalar(1.25))
  T.add('brass', cyl(0.05, 0.05, 0.05, 8), x + 0.35, 1.45, 0.14, C.brass, 0, Math.PI / 2)
  T.add('brass', box(0.28, 0.05, 0.03), x, 1.2, 0.13, C.brass)
  T.add('sash', new THREE.CircleGeometry(0.6, 16, 0, Math.PI), x, 2.75, 0.05, o.fan ?? new THREE.Color(1.5, 1.1, 0.7))
  T.add('stone', box(1.7, 0.25, 0.3), x, 3.45, 0.15, STONE)
  T.add('stone', box(1.9, 0.08, 0.42), x, 3.6, 0.19, STONE)
  for (const dx of [-0.75, 0.75]) T.add('stone', box(0.22, 3.2, 0.24), x + dx, 1.75, 0.12, STONE)
  if (o.steps !== false) {
    T.add('stone', box(1.8, 0.15, 0.5), x, 0.225, 0.25, 0xc0b8a8)
    T.add('stone', box(2.0, 0.15, 0.9), x, 0.075, 0.45, 0xb8b0a0)
  }
  if (o.oval !== false && o.pid != null) pidOval(c, o.pid, T.m(x, o.ovalY ?? 3.98, 0.31))
  if (o.meter) meter(T, x + 1.05, 0.95, o.meterCol)
}
// the cgroup utility meter by the door: an iron box with a brass dial
export function meter(T, x, y, needle = null) {
  T.add('iron', box(0.42, 0.55, 0.2), x, y, 0.1, C.ironGreen)
  T.add('brass', cyl(0.15, 0.15, 0.04, 14), x, y + 0.06, 0.22, C.brass, 0, Math.PI / 2)
  T.add('heights', new THREE.CircleGeometry(0.12, 14), x, y + 0.06, 0.245, C.cream)
  T.add('iron', box(0.015, 0.1, 0.01), x, y + 0.09, 0.25, C.iron, 0, 0, needle ?? 0.6)
}
// a shop pane with a stall riser and glazing bars
export function shopPane(T, x, bw, seed, h = 2.3) {
  const pw = bw - 0.5
  const lit = hash(seed) < 0.75
  T.add('sash', plane(pw, h), x, 0.8 + h / 2, 0.08, lit ? new THREE.Color(1.7, 1.3, 0.85) : new THREE.Color(0.5, 0.36, 0.25))
  T.add('oak', box(pw + 0.2, 0.7, 0.3), x, 0.45, 0.15, 0x2a1a12)
  T.add('oak', box(0.07, h, 0.08), x, 0.8 + h / 2, 0.1, 0x2a1a12)
  T.add('oak', box(pw, 0.07, 0.08), x, 0.8 + h * 0.72, 0.1, 0x2a1a12)
  if (lit) T.spill(x, 0.9, 1.8)
}
// a carriage arch through to the mews: a dark tunnel, a stone ring, a lamp
export function mewsArch(T, x) {
  T.add('heights', box(2.6, 3.2, 0.06), x, 1.6, 0.02, 0x07080a)
  T.add('heights', new THREE.CircleGeometry(1.3, 16, 0, Math.PI), x, 3.2, 0.05, 0x07080a)
  T.add('stone', new THREE.TorusGeometry(1.42, 0.18, 6, 16, Math.PI), x, 3.2, 0.12, STONE)
  T.add('stone', box(0.4, 0.5, 0.3), x, 4.55, 0.15, 0xe0d8c4)
  for (const dx of [-1.42, 1.42]) T.add('stone', box(0.4, 3.2, 0.3), x + dx, 1.6, 0.12, 0xd0c8b4)
  T.add('iron', box(0.05, 0.05, 0.5), x, 4.05, 0.4, C.iron)
  T.c.globe(...T.pa(x, 3.9, 0.62), 0.12)
  T.spill(x, 1.2, 1.8)
}
// a gilt fascia over a shopfront
export function fascia(T, x0, x1, y, text, sub, col, o = {}) {
  const w = x1 - x0
  const xc = (x0 + x1) / 2
  const fh = o.h ?? 0.85
  T.add('heights', box(w - 0.1, fh, 0.55), xc, y, 0.28, col)
  T.add('stone', box(w + 0.05, 0.12, 0.7), xc, y + fh / 2 + 0.06, 0.33, STONE)
  const bg = hex(col)
  T.c.plate(
    w - 0.9,
    fh * 0.73,
    (g, W, H) => {
      g.fillStyle = bg
      g.fillRect(0, 0, W, H)
      g.strokeStyle = C.gold
      g.lineWidth = 3
      g.strokeRect(7, 7, W - 14, H - 14)
      g.fillStyle = C.gold
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      if (sub) {
        fit(g, text, W / 2, H * 0.4, W * 0.86, H * 0.44, FONTS.didot, '700')
        g.font = `600 ${H * 0.2}px ${FONTS.gill}`
        g.fillText(sub, W / 2, H * 0.76)
      } else fit(g, text, W / 2, H / 2 + 3, W * 0.86, H * 0.56, FONTS.didot, '700')
    },
    T.m(xc, y, 0.565),
    { ppm: o.ppm ?? 110, back: false },
  )
}

// ------------------------------------------------------------------ a process house
// h: { x0, x1, pid, name, n (floors), g0 (ground floor height), fl, D (depth),
//      tint, stucco: 'full' | 'ground' | 'none', front: 'shop' | 'mews' | 'std' | 'own',
//      shutters, chimneys, smoke, plain, y0 (body starts: a hollow ground floor),
//      doorBay, oval, meter, gable: 'x' (ridge along the street) | 'z' (gable to the street) }
// returns { H, rh, bx(i), bays, doorX }
const DAEMONS = ['ntpd', 'cupsd', 'postfix', 'rsyslogd', 'polkitd', 'avahi', 'nscd', 'exim', 'lpd', 'chronyd', 'acpid', 'smartd']
export function frontOf(pid) {
  const v = hash(pid * 7.7)
  return v < 0.38 ? 'shop' : v < 0.62 ? 'mews' : 'std'
}
export function procHouse(T, h, out) {
  const c = T.c
  const w = h.x1 - h.x0
  const xc = (h.x0 + h.x1) / 2
  const n = h.n ?? 3
  const g0 = h.g0 ?? 4.2
  const fl = h.fl ?? 3.4
  const H = g0 + fl * (n - 1) + (h.attic ?? 1.0)
  const D = h.D ?? 12
  const seed = h.pid * 1.37 + (h.seed ?? 0)
  const full = h.stucco === 'full'
  const y0 = h.y0 ?? 0
  const tint = h.tint ?? (full ? STUCCO[Math.floor(hash(seed * 2.1) * STUCCO.length)] : BRICKS[Math.floor(hash(seed * 2.1) * BRICKS.length)])
  // the carcass is brick all round (party and end walls, backs); a stucco house is rendered on its front only
  const btint = full ? h.backTint ?? 0xc8b49a : tint
  const bodyK = 'brick'
  if (!h.noBody) T.add('brick', box(w - 0.04, H - y0, D), xc, y0 + (H - y0) / 2, -D / 2, btint)
  if (full && !h.noBody) T.add('heights', box(w - 0.04, H - Math.max(y0, g0) - 0.3, 0.03), xc, Math.max(y0, g0) + (H - Math.max(y0, g0) - 0.3) / 2, 0.015, tint)
  // the back: sash windows (mostly dim), a stone band
  if (!h.noBody && h.back !== false) {
    const nb = Math.max(2, Math.floor(w / (h.backP ? 2.1 : 2.7)))
    for (let f = 0; f < n; f++)
      for (let i = 0; i < nb; i++) {
        const y = f === 0 ? 2.2 : g0 + fl * (f - 1) + 1.6
        if (y < y0 + 1) continue
        const r = hash(seed * 29 + f * 3 + i * 7)
        T.add('sash', new THREE.PlaneGeometry(0.95, 1.7), h.x0 + (w / nb) * (i + 0.5), y, -D - 0.03, r < (h.backP ?? 0.3) ? (r < (h.backP ?? 0.3) * (h.backP ? 0.5 : 0.3) ? WIN_HOT : C.windowLit) : r < (h.backP ?? 0.3) + 0.2 ? C.windowDim : C.windowDark, Math.PI)
        T.add('stone', box(1.25, 0.12, 0.2), h.x0 + (w / nb) * (i + 0.5), y - 0.9, -D - 0.08, STONE2)
      }
  }
  const gStucco = !full && (h.stucco === 'ground' || (h.stucco == null && hash(seed * 1.3) < 0.4))
  if (gStucco && !h.noGround) T.add('stone', box(w - 0.04, g0, 0.03), xc, g0 / 2, 0.015, RUST)
  if (full && !h.noGround) T.add('stone', box(w - 0.04, g0, 0.03), xc, g0 / 2, 0.015, tint)
  // quoins on brick fronts
  if (!full && h.quoins !== false)
    for (const [x, k] of [[h.x0 + 0.25, 0], [h.x1 - 0.25, 1]]) {
      if (h.noQuoin === k) continue
      for (let y = gStucco ? g0 : 0.3; y < H - 1.2; y += 0.6) T.add('stone', box(hash(y * 7 + x) < 0.5 ? 0.5 : 0.36, 0.28, 0.1), x, y + 0.15, 0.05, STONE)
    }
  // windows in an exposed end wall (h.ends: 'x0' | 'x1' | 'both'), two per floor
  if (h.ends && !h.noBody)
    for (const [xe, sgn] of [[h.x0, -1], [h.x1, 1]]) {
      if (h.ends !== 'both' && h.ends !== (sgn < 0 ? 'x0' : 'x1')) continue
      for (let f = 0; f < n; f++)
        for (const zz of [-D * 0.3, -D * 0.72]) {
          const y = f === 0 ? 2.2 : g0 + fl * (f - 1) + 1.6
          if (y < y0 + 1) continue
          const r = hash(seed * 37 + f * 5 + zz)
          T.add('sash', new THREE.PlaneGeometry(0.95, 1.7), xe + sgn * 0.01, y, zz, r < (h.endP ?? 0.55) ? C.windowLit : r < (h.endP ?? 0.55) + 0.2 ? C.windowDim : C.windowDark, sgn * Math.PI / 2)
          T.add('stone', box(0.2, 0.12, 1.25), xe + sgn * 0.08, y - 0.9, zz, STONE2)
          T.add('stone', box(0.2, 0.25, 1.35), xe + sgn * 0.08, y + 0.98, zz, STONE2)
        }
    }
  // string courses (sill bands) and the cornice
  for (let k = 0; k < n; k++) T.add('stone', box(w, 0.22, 0.24), xc, g0 + fl * k - 0.11, 0.1, 0xd0c8b4)
  T.add('stone', box(w + 0.1, 0.5, 0.7), xc, H - 0.6, 0.2, STONE2)
  T.add('stone', box(w + 0.1, 0.18, 0.9), xc, H - 0.28, 0.3, STONE)
  // roof: slate, ridge along the street (gable ends at the party walls) or a front gable
  const rh = h.rh ?? (h.gable === 'z' ? 3.6 : 3.2)
  if (h.gable === 'z') {
    T.add('slate', roof(D - 0.6, rh, w + 0.2, 0.16, 0.25), xc, H - 0.4, -D / 2, 0xffffff, Math.PI / 2)
    T.add(full ? 'heights' : bodyK, gableGeo(w - 0.04, rh, 0.3), xc, H - 0.4, -0.2, tint)
    T.add(bodyK, gableGeo(w - 0.04, rh, 0.3), xc, H - 0.4, -D + 0.3, btint)
    T.add('stone', box(0.5, 0.5, 0.5), xc, H - 0.4 + rh + 0.15, 0.05, STONE)
  } else {
    T.add('slate', roof(w, rh, D - 0.6, 0.16, 0.15), xc, H - 0.4, -D / 2, 0xffffff)
    for (const x of [h.x0 + 0.15, h.x1 - 0.15]) T.add(bodyK, gableGeo(D - 0.6, rh, 0.3), x, H - 0.4, -D / 2, btint, Math.PI / 2)
    if (h.dormer ?? hash(seed * 5.3) < 0.45) {
      const dx = xc + (hash(seed * 6.1) - 0.5) * (w - 3)
      T.add('heights', box(1.5, 1.5, 1.4), dx, H + 0.55, -1.2, STUCCO[0])
      T.add('slate', roof(1.7, 0.6, 1.8, 0.1, 0.12), dx, H + 1.3, -1.2, 0xffffff, Math.PI / 2)
      win(T, dx, H + 0.6, 0.8, 1.0, hash(seed * 8.3), { z: -0.5, surround: false, p: h.dormerP ?? 0.8 })
    }
    // dormers on the back slope (the side the wall and the harbour see): lit attics
    if (h.backDormers)
      for (let j = 0; j < h.backDormers; j++) {
        const dx = h.x0 + (w / h.backDormers) * (j + 0.5) + (hash(seed * 7.1 + j) - 0.5) * 0.8
        T.add('slate', box(1.4, 1.5, 1.4), dx, H + 0.55, -D + 1.3, 0x9098a8)
        T.add('slate', roof(1.6, 0.6, 1.8, 0.1, 0.12), dx, H + 1.3, -D + 1.3, 0xffffff, Math.PI / 2)
        const r = hash(seed * 9.7 + j * 3.3)
        T.add('sash', new THREE.PlaneGeometry(0.8, 1.0), dx, H + 0.6, -D + 0.58, r < 0.8 ? (r < 0.3 ? WIN_HOT : C.windowLit) : C.windowDim, Math.PI)
        T.add('stone', box(1.0, 0.08, 0.16), dx, H + 0.06, -D + 0.56, STONE2)
      }
  }
  // chimney stacks on the party walls; tops go to out.chimneys (they smoke)
  if (h.chimneys !== false)
    for (let [x, k] of [[h.x0 + 0.3, 0], [h.x1 - 0.3, 1]]) {
      if (k === 1 && !h.grand && hash(seed + 4) < 0.5) continue
      let cz = -D / 2 + (k ? 1.2 : -1.2)
      const chH = 3.4 + hash(seed * 3 + k) * 1.2
      let yb = H + rh - 1.6
      if (h.gable === 'z') {
        if (k === 1) continue
        x = xc - w * 0.24
        cz = -D * 0.7
        yb = H - 0.4 + rh * 0.52 - 0.3
      }
      T.add('brick', box(1.4, chH, 1.0), x, yb + chH / 2, cz, btint === 0xffffff ? 0xd0b8a0 : btint)
      T.add('stone', box(1.6, 0.18, 1.2), x, yb + chH, cz, 0xc8c0ac)
      for (let p = 0; p < 3; p++) T.add('heights', cyl(0.13, 0.17, 0.7 + hash(seed + p) * 0.4, 6, 0, true), x - 0.4 + p * 0.4, yb + chH + 0.4, cz, 0xa0523a) // open pots: 12 triangles each
      if (h.smoke !== false && k === 0 && hash(seed * 9.1) < (h.smokeP ?? 0.45)) out.chimneys.push(T.p(x, yb + chH + 1.0, cz))
    }
  // windows on the upper floors
  const bays = h.bays ?? Math.max(2, Math.floor(w / 2.7))
  const bx = (i) => h.x0 + (w / bays) * (i + 0.5)
  for (let f = 1; f < n; f++)
    for (let i = 0; i < bays; i++) {
      if (h.skipWin?.(f, i)) continue
      const y = g0 + fl * (f - 1) + 1.6
      const tall = f === 1
      win(T, bx(i), y, 1.05, tall ? 2.05 : 1.8, h.lit?.(f, i) ?? hash(seed * 13 + f * 7 + i), { shutters: h.shutters, p: h.litP ?? 0.55 })
      if (tall && (h.grand || hash(seed + i) < (h.balconies ?? 0.3))) balcony(T, bx(i), g0 + 0.15)
    }
  // ground floor: the frontage, chosen by the PID
  const front = h.front ?? frontOf(h.pid)
  const doorBay = h.doorBay ?? (front === 'own' ? -1 : Math.floor(hash(seed * 3.3) * bays))
  const mewsBay = front === 'mews' ? (doorBay + Math.max(1, Math.floor(bays / 2))) % bays : -1
  if (front !== 'own') {
    if (front === 'shop') for (const x of [h.x0 + 0.3, h.x1 - 0.3]) T.add('heights', box(0.42, 3.3, 0.4), x, 1.65, 0.2, FASCIA[Math.floor(hash(seed * 4.1) * FASCIA.length)])
    for (let i = 0; i < bays; i++) {
      const x = bx(i)
      if (i === doorBay) door(T, x, { pid: h.plain ? null : h.pid, oval: !h.plain && h.oval !== false, meter: h.meter, seed: seed + i, steps: h.steps })
      else if (i === mewsBay) mewsArch(T, x)
      else if (front === 'shop') shopPane(T, x, w / bays, seed * 17 + i)
      else win(T, x, 2.2, 1.1, 2.0, hash(seed * 17 + i), { shutters: h.shutters, spill: 1.4, p: h.litP })
    }
    const nm = h.name || DAEMONS[Math.floor(hash(seed * 2.3) * DAEMONS.length)]
    if (front === 'shop' && !h.plain) fascia(T, h.x0, h.x1, 3.75, `${nm.toUpperCase()}  ·  PID ${h.pid}`, null, FASCIA[Math.floor(hash(seed * 4.1) * FASCIA.length)])
    else if (!h.plain && h.nameplate !== false) {
      // an enamel name plate over the first plain window
      let pb = -1
      for (let i = 0; i < bays && pb < 0; i++) if (i !== doorBay && i !== mewsBay) pb = i
      if (pb >= 0) c.sign(Math.min(w / bays - 0.25, 2.6), 0.42, [nm], { bg: C.enamelNavy, fg: C.gold, font: FONTS.didot, ppm: 200 }, T.m(bx(pb), Math.min(3.82, g0 - 0.4), 0.12))
    }
  }
  return { H, rh, bx, bays, doorX: doorBay >= 0 ? bx(doorBay) : null, D, g0, fl, tint, full }
}
// gable infill: a triangle base w (along local x), height h, thickness t (along z)
export function gableGeo(w, h, t) {
  const s = new THREE.Shape()
  s.moveTo(-w / 2, 0)
  s.lineTo(w / 2, 0)
  s.lineTo(0, h)
  s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false })
  g.translate(0, 0, -t / 2)
  return g
}

// a banker's desk lamp: brass stem and foot, a green glass half-cylinder shade
// lit from below (world position of the foot, heading)
export function bankersLamp(c, p, ry = 0) {
  const m = (x, y, z, rx = 0, rz = 0) => M(p.x + Math.cos(ry) * x + Math.sin(ry) * z, p.y + y, p.z - Math.sin(ry) * x + Math.cos(ry) * z, ry, rx, rz)
  c.add('brass', cyl(0.09, 0.11, 0.03, 14), m(0, 0.015, 0), C.brass)
  c.add('brass', cyl(0.012, 0.012, 0.36, 6), m(0, 0.2, 0.02), C.brass)
  c.add('glow', new THREE.CylinderGeometry(0.1, 0.1, 0.4, 14, 1, true, 0, Math.PI), m(0, 0.4, 0.03, 0, Math.PI / 2), new THREE.Color(0.14, 0.42, 0.2))
  c.add('glow', new THREE.PlaneGeometry(0.36, 0.17), m(0, 0.38, 0.03, Math.PI / 2), new THREE.Color(1.5, 1.15, 0.7))
  // the bulb seen under the shade's front lip, so the lamp reads lit from the street
  c.add('glow', new THREE.CircleGeometry(0.06, 10), m(0, 0.36, 0.13), new THREE.Color(1.5, 1.15, 0.7))
  c.add('brass', cyl(0.106, 0.106, 0.01, 14, 0, true), m(0.2, 0.4, 0.03, 0, Math.PI / 2), C.brass)
  c.add('brass', cyl(0.106, 0.106, 0.01, 14, 0, true), m(-0.2, 0.4, 0.03, 0, Math.PI / 2), C.brass)
}

// ------------------------------------------------------------------ street furniture
// a London plane: a mottled trunk, three lumpy canopy clumps (world position)
const _clump = new THREE.DodecahedronGeometry(1, 0)
export function planeTree(c, x, y, z, k = 1, seed = 0) {
  c.add('oak', cyl(0.14 * k, 0.22 * k, 3.6 * k, 7), M(x, y + 1.8 * k, z), 0x8a8270)
  c.add('oak', cyl(0.07 * k, 0.1 * k, 1.6 * k, 5), M(x + 0.4 * k, y + 3.6 * k, z, 0, 0, -0.6), 0x8a8270)
  c.add('oak', cyl(0.07 * k, 0.1 * k, 1.6 * k, 5), M(x - 0.35 * k, y + 3.7 * k, z + 0.2 * k, 0, 0.3, 0.6), 0x8a8270)
  // six smaller lobes in a loose crown, so the moon rim breaks the mass up
  const leaf = [0x56683f, 0x4c5e38, 0x627446]
  for (let i = 0; i < 6; i++) {
    const a = seed * 2.3 + i * 1.9
    const top = i === 5
    const r = (top ? 1.05 : 0.85 + hash(seed + i * 3.1) * 0.35) * k
    const d = top ? 0.2 * k : (1.0 + hash(seed * 1.7 + i) * 0.5) * k
    const yy = top ? 5.9 : 4.3 + hash(seed * 2 + i) * 1.1
    c.add('heights', _clump, M(x + Math.cos(a) * d, y + yy * k, z + Math.sin(a) * d, a, 0.3 * i, 0, r, r * 0.82, r), leaf[(((i + Math.floor(seed)) % 3) + 3) % 3])
  }
}
// a low iron railing along a polyline (world points [x, z]), on a stone kerb
export function railing(c, pts, y, o = {}) {
  const h = o.h ?? 1.1
  const step = o.step ?? 0.16
  const bar = new THREE.BoxGeometry(0.025, h - 0.1, 0.025)
  const spear = new THREE.ConeGeometry(0.034, 0.12, 4, 1, true)
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i]
    const [bx, bz] = pts[i + 1]
    const L = Math.hypot(bx - ax, bz - az)
    const ry = Math.atan2(-(bz - az), bx - ax)
    const mx = (ax + bx) / 2
    const mz = (az + bz) / 2
    const base = o.wall ?? 0
    let y0 = y
    if (base > 0) {
      c.add('brick', box(L, base, 0.3), M(mx, y + base / 2, mz, ry), o.brick ?? 0xc8b49a)
      if (o.saddle) {
        // a weathered saddle-back coping: two chamfered strips, so no flat top catches the moon edge-on
        c.add('stone', box(L + 0.1, 0.08, 0.38), M(mx, y + base + 0.04, mz, ry), o.coping ?? STONE2)
        for (const s of [-1, 1]) c.add('stone', box(L + 0.1, 0.05, 0.16), M(mx - Math.sin(ry) * s * 0.07, y + base + 0.1, mz - Math.cos(ry) * s * 0.07, ry, s * 0.6), o.coping ?? STONE2)
      } else c.add('stone', box(L + 0.1, 0.12, 0.4), M(mx, y + base + 0.06, mz, ry), o.coping ?? STONE2)
      y0 = y + base + 0.12
    } else if (o.kerb !== false) {
      c.add('stone', box(L + 0.1, 0.2, 0.36), M(mx, y + 0.1, mz, ry), STONE2)
      y0 = y + 0.2
    }
    for (const yy of [0.12, h - 0.18]) c.add('iron', box(L, 0.05, 0.04), M(mx, y0 + yy, mz, ry), C.iron)
    const nb = Math.max(1, Math.round(L / step))
    for (let k = 0; k <= nb; k++) {
      const t = k / nb
      const x = ax + (bx - ax) * t
      const z = az + (bz - az) * t
      c.add('iron', bar, M(x, y0 + (h - 0.1) / 2, z, ry), C.iron)
      c.add('iron', spear, M(x, y0 + h - 0.04, z, ry + Math.PI / 4), C.iron)
    }
    const np = Math.max(1, Math.round(L / 3))
    for (let k = 0; k <= np; k++) {
      const t = k / np
      c.add('iron', box(0.1, h + 0.1, 0.1), M(ax + (bx - ax) * t, y0 + (h + 0.1) / 2, az + (bz - az) * t, ry), C.iron)
      c.add('brass', new THREE.SphereGeometry(0.075, 6, 4), M(ax + (bx - ax) * t, y0 + h + 0.15, az + (bz - az) * t), C.brass)
    }
  }
}
export function bench(T, x, z, lry = 0) {
  const m = (lx, ly, lz, rx = 0) => T.m(x + Math.cos(lry) * lx + Math.sin(lry) * lz, ly, z - Math.sin(lry) * lx + Math.cos(lry) * lz, lry, rx)
  const c = T.c
  for (let k = 0; k < 4; k++) c.add('oak', box(2.2, 0.05, 0.12), m(0, 0.45, -0.22 + k * 0.14), 0x6a4a2a)
  for (let k = 0; k < 3; k++) c.add('oak', box(2.2, 0.11, 0.04), m(0, 0.65 + k * 0.15, -0.29, 0.18), 0x6a4a2a)
  for (const dx of [-0.95, 0.95]) {
    c.add('iron', box(0.06, 0.45, 0.5), m(dx, 0.22, 0), C.ironGreen)
    c.add('iron', box(0.06, 0.7, 0.06), m(dx, 0.7, -0.28, 0.18), C.ironGreen)
  }
}
// a bookseller's barrow: two iron wheels, an oak tray of books under a canvas
// awning (the shared libraries: read-only copies, mapped once)
const SPINES = [0x9a3a26, 0x2e5a8a, 0x3e6a3e, 0xb07a36, 0x5a3f72, 0xc4b080, 0x4a4a4a, 0x86302a, 0x2a6a6a]
const PAGES = new THREE.Color('#EADFC0')
export function barrow(T, x, z, seed, label, o = {}) {
  const c = T.c
  // tray on legs and wheels
  c.add('oak', box(3.2, 0.12, 1.0), T.m(x, 0.85, z), 0x4a2e18)
  c.add('oak', box(3.2, 0.32, 0.06), T.m(x, 1.0, z + 0.5), 0x4a2e18)
  c.add('oak', box(3.2, 0.32, 0.06), T.m(x, 1.0, z - 0.5), 0x4a2e18)
  for (const dx of [-1.4, 1.4]) c.add('oak', box(0.08, 0.8, 0.08), T.m(x + dx, 0.4, z - 0.4), 0x3a2414)
  for (const dz of [-0.56, 0.56]) {
    c.add('iron', WHEEL, T.m(x + 1.1, 0.42, z + dz), C.iron)
    for (let k = 0; k < 2; k++) c.add('iron', SPOKE, T.m(x + 1.1, 0.42, z + dz, 0, 0, (k * Math.PI) / 2 + 0.4), C.iron)
  }
  // books, spines up, in two rows; a sloped rack at the back
  let bx = -1.5
  let j = 0
  while (bx < 1.45) {
    const bw = 0.08 + hash(seed * 17 + j) * 0.07
    const bh = 0.24 + hash(seed * 7 + j * 3) * 0.12
    for (const [dz, dy, rx] of [[0.22, 0.91, 0], [-0.22, 0.95, -0.25]]) {
      const sc = new THREE.Color(SPINES[Math.floor(hash(seed + j * 11 + dz) * SPINES.length)])
      // spines up: the top face is the cream page edge
      addNS(c, 'heights', bookGeo(bw, bh, 0.36, sc, PAGES), T.m(x + bx + bw / 2, dy, z + dz, 0, rx), null, true)
    }
    bx += bw + 0.015
    j++
  }
  // awning on iron hoops
  for (const dx of [-1.5, 1.5]) c.add('iron', box(0.04, 1.3, 0.04), T.m(x + dx, 1.55, z - 0.48), C.iron)
  c.add('heights', box(3.4, 0.04, 1.4), T.m(x, 2.25, z + 0.1, 0, 0.22), hash(seed) < 0.5 ? 0x2a4a3a : 0x2a3450)
  if (label) c.sign(1.5, 0.3, [label], { bg: C.enamelCream, fg: C.navyText, font: FONTS.gill, ppm: 200 }, T.m(x, 1.05, z + 0.54))
  // a hanging lantern from the awning hoop (glass only: no lamp-post halo), its small pool on the books
  if (o.lantern) {
    c.add('iron', box(0.03, 0.03, 0.5), T.m(x - 1.5, 2.1, z - 0.25), C.iron)
    c.add('iron', box(0.03, 0.22, 0.03), T.m(x - 1.5, 1.98, z), C.iron)
    c.add('iron', new THREE.ConeGeometry(0.11, 0.1, 4), T.m(x - 1.5, 1.86, z, Math.PI / 4), C.iron)
    c.add('glow', new THREE.CylinderGeometry(0.08, 0.06, 0.2, 6), T.m(x - 1.5, 1.72, z), LANTERN)
    T.pool(x - 0.6, z, 2.6, 0.7)
  }
}
const WHEEL = new THREE.TorusGeometry(0.42, 0.04, 4, 12)
const SPOKE = new THREE.BoxGeometry(0.03, 0.8, 0.03)
const LANTERN = new THREE.Color(2.0, 1.3, 0.6)
// a cast-iron fingerpost with enamel arms: arms [[text, heading]], heading 0 = +x
export function fingerpost(c, x, z, arms, y = 40) {
  c.add('iron', cyl(0.07, 0.09, 3.4, 8), M(x, y + 1.7, z), C.ironGreen)
  c.add('iron', cyl(0.16, 0.2, 0.3, 8), M(x, y + 0.15, z), C.ironGreen)
  c.add('brass', new THREE.SphereGeometry(0.11, 8, 6), M(x, y + 3.45, z), C.brass)
  arms.forEach(([t, a], i) => {
    const len = Math.max(1.2, Math.min(2.2, t.length * 0.085 + 0.3))
    const ax = x + Math.cos(a) * (len / 2 + 0.08)
    const az = z - Math.sin(a) * (len / 2 + 0.08)
    c.sign(len, 0.28, [t], { bg: C.enamelCream, fg: C.navyText, font: FONTS.gill, ppm: 260 }, M(ax, y + 3.0 - i * 0.38, az, a, 0, (hash(x + i) - 0.5) * 0.08), true)
  })
}
// an enamel street-name plate on a wall (frame-local)
export function streetPlate(T, x, y, z, name, sub) {
  T.c.sign(2.6, 0.5, sub ? [name, { t: sub, f: FONTS.gill }] : [name], { bg: C.enamelCream, fg: C.navyText, font: FONTS.copper, ppm: 220, sizes: sub ? [60, 26] : null }, T.m(x, y, z))
}

// ------------------------------------------------------------------ the skyline beyond the plateau
// unlit silhouettes (no fog), dark against the sky: roofs and chimneys, spires,
// a gasholder frame and mill chimneys, with a scatter of lit windows
export function skyline(c, y0, z0) {
  const FAR = new THREE.Color('#1E2644')
  const NEAR = new THREE.Color('#151B30')
  // the nearer row: a continuous terrace of roofs and stacks just behind the back town
  for (let k = 0; k < 44; k++) {
    const w = 9 + hash(k * 2.9) * 6
    const x = -300 + k * 14 + (hash(k * 1.9) - 0.5) * 3
    const z = z0 + 8 - hash(k * 3.7) * 6
    const h = 24 + hash(k * 4.1) * 9
    c.add('sil', box(w, h, 10), M(x, y0 + h / 2, z), NEAR)
    c.add('sil', gableGeo(10, 3.6, w), M(x, y0 + h, z, Math.PI / 2), NEAR)
    if (hash(k * 6.6) < 0.7) c.add('sil', box(1.1, 2.8, 0.9), M(x - w / 4 + hash(k) * w / 2, y0 + h + 2.4, z), NEAR)
    for (let j = 0; j < 6; j++)
      if (hash(k * 17 + j * 5) < 0.55) c.add('lamp', plane(0.9, 1.3), M(x - w / 2 + 1.5 + hash(k * 3 + j) * (w - 3), y0 + h - 2.5 - Math.floor(hash(j * 9 + k) * 3) * 3, z + 5.05), new THREE.Color(1.25, 0.8, 0.4))
  }
  for (let k = 0; k < 36; k++) {
    const x = -330 + k * 19 + (hash(k * 1.3) - 0.5) * 10
    const z = z0 - hash(k * 2.1) * 70
    const h = 12 + hash(k * 4.4) * 20
    const w = 14 + hash(k * 6.1) * 12
    c.add('sil', box(w, h, 12), M(x, y0 + h / 2, z), FAR)
    if (hash(k * 5.5) < 0.6) c.add('sil', gableGeo(12, 4.5, w), M(x, y0 + h, z, Math.PI / 2), FAR)
    for (let j = 0; j < 9; j++)
      if (hash(k * 31 + j) < 0.6) c.add('lamp', plane(1.0, 1.4), M(x - w / 2 + 2 + hash(k + j * 3) * (w - 4), y0 + h * (0.25 + hash(j * 7 + k) * 0.6), z + 6.05), new THREE.Color(1.1, 0.7, 0.35))
    for (let j = 0; j < 2; j++) if (hash(k * 9 + j) < 0.6) c.add('sil', box(1.2, 3.2, 1.0), M(x - w / 3 + j * w * 0.6, y0 + h + 1.6, z), FAR)
  }
  // mill chimneys (they smoke)
  for (const [x, z, h] of [[-150, z0 - 40, 54], [60, z0 - 70, 48], [-20, z0 - 20, 38], [180, z0 - 50, 46]]) {
    c.add('sil', cyl(1.4, 2.4, h, 10), M(x, y0 + h / 2, z), FAR)
    c.puffs.push({ pos: [x, y0 + h + 2, z], rate: 0.06, n: 7, rise: 20, size: 8, col: [0.2, 0.2, 0.26], a: 0.32, seed: x, wind: [-3, 0, 1.5] })
  }
  // a church spire and a clock tower with a lit dial
  c.add('sil', box(8, 34, 8), M(-110, y0 + 17, z0 - 30), FAR)
  c.add('sil', new THREE.ConeGeometry(5.6, 30, 4), M(-110, y0 + 49, z0 - 30, Math.PI / 4), FAR)
  c.add('sil', box(9, 46, 9), M(110, y0 + 23, z0 - 15), FAR)
  c.add('lamp', new THREE.CircleGeometry(2.8, 24), M(110, y0 + 38, z0 - 15 + 4.55), new THREE.Color(2.2, 1.7, 1.0))
  c.add('sil', new THREE.ConeGeometry(6.6, 12, 4), M(110, y0 + 52, z0 - 15, Math.PI / 4), FAR)
  // gasholder frame
  const gx = -40
  const gz = z0 - 60
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2
    c.add('sil', box(0.8, 30, 0.8), M(gx + Math.cos(a) * 22, y0 + 15, gz + Math.sin(a) * 22), FAR)
  }
  for (const y of [10, 20, 29]) c.add('sil', new THREE.TorusGeometry(22, 0.4, 4, 40), M(gx, y0 + y, gz, 0, Math.PI / 2), FAR)
  c.add('sil', cyl(21, 21, 18, 32), M(gx, y0 + 9, gz), FAR)
}
export { catenary, tubeAlong, enamel }
