// Blueprint Cutaway: Kernel City as a 3D technical drawing come to life.
// Cyanotype ground, white line-work, hatched section cuts, dimension lines,
// callouts that name every part, a title block in the corner. One alarm:
// red pencil revision marks for deleted / error / privilege.
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { PAL, FONT, hash, Pen, penMat, Solids, B, Atlas, Plates, Bills, FACE, gridMat, hatchMat, waterMat, fogUniforms, PrintShader, norm, V3 } from './lib.js'
import { paint, tickerCanvas, detailCanvas } from './draw.js'

export const meta = {
  id: 'blueprint',
  name: 'Blueprint Cutaway',
  pitch:
    'The city as a technical drawing that has stood up off the sheet: cyanotype blue, white line-work, every cut face hatched, every part named by a callout with a leader line. It is the most teaching-forward world: the drawing explains itself, and the only colour that is not blue or white is the red pencil of a revision, which marks what is deleted, failing or privileged.',
  order: 12,
  legend: {
    'user space': 'The upper terrace, ring 3: a street of process buildings drawn in section, PID on every door; processes that have exited stay as dashed ghost outlines',
    boundary: 'A retaining wall cut in section; its top edge carries the privilege line as a dashed hidden line, with a small red-pencil "ring 0" tag at each lift gate',
    syscall: 'Lift shafts drawn as steel frames on the wall face, each plated with its x86-64 number and name (1 write, 257 openat, 62 kill, 0 read); the fare is a syscall ticket',
    kernel: 'The lower floor, ring 0, on grid paper: VFS rotunda with the / monument and the path tree inked on its floor, the Inode Yard, the scheduler clock tower, the Signal Post, Pip\'s /proc kiosk',
    hardware: 'A harbour in naval-architecture lines: nvme0 is a cargo ship with every container stowed, eth0 a tug, the boot lighthouse, a DMA crane on the quay',
    'file descriptor': 'A drawn cord from the process to what it holds, with a numbered tag (fd 3)',
    signal: 'A telegram form from the Signal Post (SIGHUP, signal 1)',
    'ring buffer': 'dmesg on a ticker tape at the street corner; the same lines are the drawing\'s revision notes',
    inode: 'A small house with a plate: inode number and link count',
    'deleted / error': 'Red pencil: revision clouds, struck-through numbers, the -28 ENOSPC ticket',
    'title block': 'Bottom-right of the sheet: what the drawing is, who drew it (printk), revision △1',
    'the sheet': 'Everything stands on one cyanotype sheet that curls up behind the city into the sky; a detail sheet (DETAIL B, the deleted inode at 1:20) lies on it, and the draughtsman\'s pencil rests at the end of a half-drawn line',
    callouts: 'Leader lines and labels name every part; each shot shows only the callouts of its own district, so the drawing explains what you are looking at',
  },
}

const TOP = 16
const WAT = -4
const SEA = -10
const BOT = -14
const FR = 40
const BK = -50
const XL = -80
const CL = -22
const QY = 46
const XR = 80
const XS = 100
// the 62 kill ticket machine on the kernel landing, and where the boundary shot stands to read it
const TK = { x: -14.2, z: -9.6, cx: -11.0, cz: -6.2 } // the sea runs on past the hardware district to the sheet's edge
const ZB = -76

export function make({ renderer }) {
  const root = new THREE.Group()
  const pens = { main: new Pen(), fine: new Pen(), ghost: new Pen(), red: new Pen(), redFine: new Pen(), heavy: new Pen() }
  const S = new Solids(pens)
  const A = new Atlas(4096, 6144)
  const D = new Atlas(4096, 2600)
  const PA = new Plates()
  const PD = new Plates()
  const BL = new Bills()
  const R = paint(D)
  const HORIZON = '#2d68ad'
  const FOGC = '#2a5f9f'
  const fog = fogUniforms(FOGC, 300, 780)
  const sky = (() => {
    const cv = document.createElement('canvas')
    cv.width = 4
    cv.height = 256
    const g = cv.getContext('2d')
    const gr = g.createLinearGradient(0, 0, 0, 256)
    gr.addColorStop(0, '#1f5596')
    gr.addColorStop(0.62, '#2760a3')
    gr.addColorStop(1, HORIZON)
    g.fillStyle = gr
    g.fillRect(0, 0, 4, 256)
    const t = new THREE.CanvasTexture(cv)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  })()
  const anim = []
  const detailTex = () => {
    const t = new THREE.CanvasTexture(detailCanvas())
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = renderer.capabilities.getMaxAnisotropy()
    return t
  }
  const LM = {
    heavy: penMat(PAL.white, 2.8),
    main: penMat(PAL.white, 1.7),
    fine: penMat(PAL.pale, 1.15),
    ghost: penMat(PAL.dim, 1.3),
    red: penMat(PAL.red, 2.4),
    redFine: penMat(PAL.red, 1.4),
  }

  // ------------------------------------------------------------ small helpers
  const v = (x, y, z) => new THREE.Vector3(x, y, z)
  const nrm = (face) => new THREE.Vector3().crossVectors(V3(FACE[face][0]), V3(FACE[face][1]))
  function oplane(c, w, h, face) {
    const [r, u] = FACE[face]
    const g = new THREE.PlaneGeometry(w, h)
    const m = new THREE.Matrix4().makeBasis(V3(r), V3(u), nrm(face))
    m.setPosition(V3(c))
    return g.applyMatrix4(m)
  }
  const cutRect = (x0, y0, x1, y1, z = FR, mat = 'cut') => {
    S.add(mat, oplane([(x0 + x1) / 2, (y0 + y1) / 2, z + 0.015], x1 - x0, y1 - y0, 'pz'), null)
    pens.heavy.rect([(x0 + x1) / 2, (y0 + y1) / 2, z + 0.03], x1 - x0, y1 - y0, [1, 0, 0], [0, 1, 0])
  }
  const plateA = (r, c, w, face, h) => PA.add(r, c, w, ...FACE[face], h)
  const plateD = (r, c, w, face, h) => PD.add(r, c, w, ...FACE[face], h)
  const dotR = A.draw(64, 64, (g) => {
    g.fillStyle = PAL.white
    g.beginPath()
    g.arc(32, 32, 14, 0, Math.PI * 2)
    g.fill()
  })
  const dotRed = A.draw(64, 64, (g) => {
    g.fillStyle = PAL.red
    g.beginPath()
    g.arc(32, 32, 16, 0, Math.PI * 2)
    g.fill()
  })
  // a callout: dot at the target, leader to the elbow, title on the shelf above
  // the elbow, sub-line under it. Each belongs to a district (G) so a shot shows
  // only its own; sub-lines drop out at a distance (see render()).
  const G = { user: 0, bound: 1, kern: 2, harb: 3, props: 4 }
  let GRP = G.user
  const leaders = []
  function callout(target, elbow, text, sub = null, { h = 1.6, red = false, left = false, px = 72, grp = GRP } = {}) {
    target = V3(target)
    elbow = V3(elbow)
    const align = left ? 'right' : 'left'
    const r = A.tag(text, { px, color: red ? PAL.red : PAL.white, font: red ? FONT.hand : FONT.tech, weight: red ? 600 : 700, align })
    BL.add(red ? dotRed : dotR, target, 0.42, { dx: -0.21, dy: -0.21, grp })
    BL.add(r, elbow, h, { dx: 0, alignRight: left, grp })
    if (sub) {
      const rs = A.tag(sub, { px: Math.round(px * 0.6), color: red ? '#ff9a8f' : PAL.pale, font: red ? FONT.hand : FONT.tech, weight: red ? 600 : 500, underline: false, align })
      BL.add(rs, elbow, h * 0.6, { dx: 0, dy: -h * 0.62, alignRight: left, grp, kind: 1 })
    }
    // the leader: from the part to the elbow, where the title's underline is the shelf
    leaders.push({ pen: new Pen().seg(target, elbow), red, grp, at: elbow.clone() })
  }
  // windows / doors drawn on a wall face
  function opening(face, c, w, h, kind = 'win') {
    const n = nrm(face)
    const p = V3(c).clone().addScaledVector(n, 0.04)
    const [r, u] = FACE[face]
    S.add(kind === 'door' ? 'deep' : 'glass', oplane(p, w, h, face), null)
    pens.main.rect(p.clone().addScaledVector(n, 0.02), w, h, r, u)
    if (kind === 'win') {
      pens.fine.seg(p.clone().addScaledVector(V3(u), h / 2), p.clone().addScaledVector(V3(u), -h / 2))
      pens.fine.seg(p.clone().addScaledVector(V3(r), w / 2).addScaledVector(V3(u), h * 0.15), p.clone().addScaledVector(V3(r), -w / 2).addScaledVector(V3(u), h * 0.15))
      // sill
      pens.main.seg(p.clone().addScaledVector(V3(r), w / 2 + 0.15).addScaledVector(V3(u), -h / 2 - 0.08).addScaledVector(n, 0.1), p.clone().addScaledVector(V3(r), -w / 2 - 0.15).addScaledVector(V3(u), -h / 2 - 0.08).addScaledVector(n, 0.1))
    } else {
      pens.fine.rect(p.clone().addScaledVector(n, 0.02).addScaledVector(V3(u), h * 0.18), w * 0.7, h * 0.4, r, u)
      pens.main.circle(p.clone().addScaledVector(V3(r), w * 0.36).addScaledVector(n, 0.05), 0.05, 8, face === 'pz' || face === 'nz' ? 'z' : 'x')
    }
  }

  // a building on the terrace or the kernel floor. cut: the front wall is sliced away at z1 (section hatching)
  function building(o) {
    const { x0, x1, z0, z1, y = TOP, floors = [4, 3.4], t = 0.3, cut = false, roof = 'gable', ridge = 3, ov = 0.5, mat = 'shell', pen = 'main', pattern = null, parapet = 0.9, hole = null } = o
    const H = floors.reduce((a, b) => a + b, 0)
    const add = (g) => S.add(mat, g, pen, 30, pattern)
    add(B(x0, y, z0, x1, y + H, z0 + t))
    if (hole) {
      const [hz0, hz1, hy0, hy1] = hole
      add(B(x0, y, z0 + t, x0 + t, y + H, hz0))
      add(B(x0, y, hz1, x0 + t, y + H, z1))
      add(B(x0, y, hz0, x0 + t, y + hy0, hz1))
      add(B(x0, y + hy1, hz0, x0 + t, y + H, hz1))
    } else add(B(x0, y, z0 + t, x0 + t, y + H, z1))
    add(B(x1 - t, y, z0 + t, x1, y + H, z1))
    if (!cut) add(B(x0 + t, y, z1 - t, x1 - t, y + H, z1))
    const levels = [y]
    let ys = y
    for (const f of floors) levels.push((ys += f))
    levels.forEach((sy, i) => {
      if (i === levels.length - 1) return
      const a = sy
      const b = sy + 0.3
      add(B(x0 + t, a, z0 + t, x1 - t, b, cut ? z1 : z1 - t))
      if (cut) cutRect(x0 + t, a, x1 - t, b, z1)
    })
    if (cut) {
      cutRect(x0, y, x0 + t, y + H, z1)
      cutRect(x1 - t, y, x1, y + H, z1)
    }
    const yH = y + H
    if (roof === 'gable') {
      const hw = (x1 - x0) / 2 + ov
      const L = Math.hypot(hw, ridge)
      const a = Math.atan2(ridge, hw)
      const zz0 = z0 - ov
      const zz1 = cut ? z1 : z1 + ov
      const xm = (x0 + x1) / 2
      for (const s of [-1, 1]) {
        const g = new THREE.BoxGeometry(L, 0.3, zz1 - zz0)
        g.rotateZ(-s * a)
        g.translate(xm + (s * hw) / 2, yH - ov * Math.tan(a) + ridge / 2 + 0.15 + (ov * ridge) / hw / 2, (zz0 + zz1) / 2)
        add(g)
        if (cut) {
          const p = new THREE.PlaneGeometry(L, 0.3)
          p.rotateZ(-s * a)
          p.translate(xm + (s * hw) / 2, yH - ov * Math.tan(a) + ridge / 2 + 0.15 + (ov * ridge) / hw / 2, z1 + 0.02)
          S.add('cut', p, null)
        }
      }
      const rh = (ridge * ((x1 - x0) / 2)) / hw
      const tri = new THREE.Shape([new THREE.Vector2(x0, 0), new THREE.Vector2(x1, 0), new THREE.Vector2(xm, rh)])
      const gb = new THREE.ExtrudeGeometry(tri, { depth: t, bevelEnabled: false })
      gb.translate(0, yH, z0)
      add(gb)
      if (!cut) {
        const gf = new THREE.ExtrudeGeometry(tri, { depth: t, bevelEnabled: false })
        gf.translate(0, yH, z1 - t)
        add(gf)
      }
      return { H, yH, top: yH + rh }
    }
    add(B(x0, yH, z0, x1, yH + 0.35, z1))
    if (cut) cutRect(x0, yH, x1, yH + 0.35, z1)
    if (parapet) {
      const p = yH + 0.35
      add(B(x0, p, z0, x1, p + parapet, z0 + 0.25))
      add(B(x0, p, z0 + 0.25, x0 + 0.25, p + parapet, z1))
      add(B(x1 - 0.25, p, z0 + 0.25, x1, p + parapet, z1))
      if (!cut) add(B(x0 + 0.25, p, z1 - 0.25, x1 - 0.25, p + parapet, z1))
      else {
        cutRect(x0, p, x0 + 0.25, p + parapet, z1)
        cutRect(x1 - 0.25, p, x1, p + parapet, z1)
      }
    }
    // cornice line
    pens.fine.poly([[x0 - 0.05, yH - 0.4, z0 - 0.05], [x0 - 0.05, yH - 0.4, z1], [x1 + 0.05, yH - 0.4, z1], [x1 + 0.05, yH - 0.4, z0 - 0.05]], false)
    return { H, yH, top: yH + 0.35 + parapet }
  }

  // ============================================================ THE SHEET
  {
    // one cyanotype sheet: flat under the city, curling up behind it into a lit backdrop.
    // The grid runs in sheet coordinates (x, arc length) so the rules follow the curl.
    {
      const prof = [[420, BOT - 0.02, 420], [-170, BOT - 0.02, -170]]
      const rc = 60
      for (let i = 1; i <= 18; i++) {
        const a = (i / 18) * (Math.PI / 2)
        prof.push([-170 - rc * Math.sin(a), BOT - 0.02 + rc * (1 - Math.cos(a)), -170 - rc * a])
      }
      prof.push([-170 - rc, BOT + 480, -170 - rc * (Math.PI / 2) - (480 - rc)])
      const xs = [-520, 520]
      const pos = []
      const uv = []
      const idx = []
      for (const [z, y, sArc] of prof) for (const x of xs) {
        pos.push(x, y, z)
        uv.push(x, sArc)
      }
      for (let i = 0; i < prof.length - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
      const g = new THREE.BufferGeometry()
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
      g.setIndex(idx)
      g.computeVertexNormals()
      const sheet = new THREE.Mesh(g, gridMat(fog, { fill: PAL.sheet, minor: 2, major: 10, cMinor: '#1f5290', cMajor: '#3566a6', wMinor: 0.8, wMajor: 1.2, uvGrid: true, folds: true }))
      sheet.material.side = THREE.DoubleSide
      root.add(sheet)
    }
    // drawing frame
    const fx0 = -118
    const fx1 = 118
    const fz0 = -88
    const fz1 = 86
    const y = BOT + 0.02
    pens.heavy.poly([[fx0, y, fz0], [fx1, y, fz0], [fx1, y, fz1], [fx0, y, fz1]], true)
    pens.fine.poly([[fx0 - 3, y, fz0 - 3], [fx1 + 3, y, fz0 - 3], [fx1 + 3, y, fz1 + 3], [fx0 - 3, y, fz1 + 3]], true)
    for (let i = 0; i <= 12; i++) {
      const x = fx0 + ((fx1 - fx0) * i) / 12
      pens.fine.seg([x, y, fz1], [x, y, fz1 + 3])
      pens.fine.seg([x, y, fz0], [x, y, fz0 - 3])
      if (i < 12) plateA(A.tag(String(i + 1), { px: 56, underline: false, color: PAL.pale }), [x + (fx1 - fx0) / 24, y, fz1 + 1.5], 1.6, 'floor')
    }
    // drawing pins in the corners of the sheet
    const pin = (x, z, r = 1.5) => {
      S.add('pale', new THREE.CylinderGeometry(r, r * 1.05, 0.35, 20).translate(x, BOT + 0.18, z), 'main', 30)
      S.add('fill', new THREE.SphereGeometry(r * 0.55, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(x, BOT + 0.35, z), null)
      pens.fine.circle([x, BOT + 0.37, z], r * 0.7, 20)
    }
    for (const [x, z] of [[fx0 + 4, fz0 + 4], [fx1 - 4, fz0 + 4], [fx0 + 4, fz1 - 4], [fx1 - 4, fz1 - 4]]) pin(x, z)
    // title block
    plateD(R.title, [60, y + 0.01, 68], 34, 'floor')
    // section line A-A along the cut, with markers
    pens.fine.centre([XL - 30, y, FR], [XL - 2, y, FR])
    pens.fine.centre([XS + 2, y, FR], [XS + 12, y, FR])
    for (const x of [XL - 34, XS + 14]) {
      pens.heavy.circle([x, y, FR], 3.6, 40)
      pens.heavy.poly([[x - 3, y, FR - 2.2], [x, y, FR - 7], [x + 3, y, FR - 2.2]], false)
      plateA(A.tag('A', { px: 120, underline: false, font: FONT.techW, weight: 800 }), [x, y + 0.01, FR + 0.2], 3.2, 'floor')
    }
    plateA(A.tag('SECTION A–A', { px: 110, font: FONT.techW, weight: 800 }), [-14, y + 0.01, 62.2], 17, 'floor')
    plateA(A.tag('looking north through user space, the boundary, the kernel and the harbour  ·  1 : 100', { px: 64, underline: false, color: PAL.pale }), [-6, y + 0.01, 66.2], 34, 'floor')
    // chained dimensions across the layers
    const dz = FR + 9
    const chain = [
      [XL, CL, 'USER SPACE  58 000'],
      [CL, QY, 'KERNEL  68 000'],
      [QY, XS, 'HARDWARE  54 000'],
    ]
    for (const [a, b, txt] of chain) {
      const d = pens.fine.dim([a, y, FR + 1], [b, y, FR + 1], [0, 0, dz - FR - 1], [0, 1, 0], { arrow: 1.4 })
      plateA(A.tag(txt, { px: 72, underline: false }), [d.mid.x, y + 0.01, d.mid.z - 1.6], Math.min(b - a - 6, 26), 'floor')
    }
    pens.fine.dim([XL, y, FR + 1], [XS, y, FR + 1], [0, 0, dz + 7 - FR - 1], [0, 1, 0], { arrow: 1.6 })
    plateA(A.tag('180 000', { px: 72, underline: false }), [(XL + XS) / 2, y + 0.01, dz + 7 - 1.6], 10, 'floor')
    // north arrow + scale bar, in the left margin
    const nx = -100
    const nz = 22
    pens.heavy.circle([nx, y, nz], 5, 40)
    pens.heavy.poly([[nx, y, nz - 7], [nx + 2, y, nz + 3], [nx, y, nz + 1.5], [nx - 2, y, nz + 3]], true)
    plateA(A.tag('N', { px: 100, underline: false, weight: 800 }), [nx, y + 0.01, nz - 9], 2.6, 'floor')
    for (let i = 0; i < 4; i++) {
      pens.heavy.rect([-112 + i * 5 + 2.5, y, 36], 5, 1.2, [1, 0, 0], [0, 0, 1])
      if (i % 2 === 0) S.add('pale', oplane([-112 + i * 5 + 2.5, y + 0.01, 36], 5, 1.2, 'floor'), null)
    }
    plateA(A.tag('0      5      10      15      20 m', { px: 56, underline: false }), [-102, y + 0.01, 33.5], 20, 'floor')

    // DETAIL B: a second, smaller sheet lying on the first, one corner lifting
    {
      const W = 40
      const Hh = 27
      const g = new THREE.PlaneGeometry(W, Hh, 16, 10).rotateX(-Math.PI / 2)
      const P = g.attributes.position
      for (let i = 0; i < P.count; i++) {
        const u = (P.getX(i) + W / 2) / W
        const w = (P.getZ(i) + Hh / 2) / Hh
        const k = Math.max(0, u + (1 - w) - 1.55) // the far-right corner curls
        P.setY(i, k * k * 9)
      }
      g.computeVertexNormals()
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: detailTex(), side: THREE.DoubleSide }))
      m.rotation.y = 0.07
      m.position.set(-60, BOT + 0.08, 68)
      root.add(m)
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(W, Hh).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0b2c59', transparent: true, opacity: 0.45, depthWrite: false }))
      sh.rotation.y = 0.07
      sh.position.set(-59.2, BOT + 0.04, 68.9)
      root.add(sh)
      const ca = Math.cos(0.07)
      const sa = Math.sin(0.07)
      for (const [lx, lz] of [[-W / 2 + 2, -Hh / 2 + 2], [-W / 2 + 2, Hh / 2 - 2], [W / 2 - 2, Hh / 2 - 2]]) pin(-60 + lx * ca + lz * sa, 68 - lx * sa + lz * ca, 1.1)
    }
    // the draughtsman's pencil, resting at the end of a half-drawn line
    {
      const tip = v(24, BOT + 0.06, 76)
      const dir = v(0.82, 0, 0.57).normalize()
      const L = 26
      const r = 0.8
      const q = new THREE.Quaternion().setFromUnitVectors(v(0, 1, 0), dir)
      const put = (geo, d) => {
        geo.applyQuaternion(q)
        const c = tip.clone().addScaledVector(dir, d)
        geo.translate(c.x, BOT + r, c.z)
        return geo
      }
      S.add('fill', put(new THREE.CylinderGeometry(r, r, L, 6), 3.4 + L / 2), 'heavy', 20)
      S.add('pale', put(new THREE.CylinderGeometry(r, 0.12, 3.0, 6, 1, true), 1.7), 'main', 20)
      S.add('deep', put(new THREE.ConeGeometry(0.12, 0.55, 6).rotateX(Math.PI), 0.25), null)
      S.add('pale', put(new THREE.CylinderGeometry(r * 1.04, r * 1.04, 1.6, 12), 3.4 + L + 0.8), 'main', 20)
      S.add('deep', put(new THREE.CylinderGeometry(r * 0.98, r * 0.98, 1.4, 12), 3.4 + L + 2.3), 'main', 20)
      const side = v(-dir.z, 0, dir.x)
      const lab = tip.clone().addScaledVector(dir, 3.4 + L * 0.55)
      PA.add(A.tag('2H  ·  printk', { px: 70, underline: false, color: '#16467f', weight: 800 }), v(lab.x, BOT + 2 * r + 0.02, lab.z), 6, [dir.x, 0, dir.z], [-side.x, 0, -side.z])
      // the line being drawn: pencil-firm up to the tip, a faint construction line ahead of it
      pens.main.seg([tip.x - 30, y + 0.01, tip.z], [tip.x, y + 0.01, tip.z])
      pens.ghost.dash([tip.x, y + 0.01, tip.z], [tip.x + 22, y + 0.01, tip.z], [0.6, 0.6])
    }
  }

  // ============================================================ GROUND, SECTION FACES
  {
    // front section face (z = FR): earth hatching under the terrace and kernel, water section in the harbour
    const prof = new THREE.Shape([v(XL, BOT), v(XL, TOP), v(CL, TOP), v(CL, 0), v(QY, 0), v(QY, SEA), v(XS, SEA), v(XS, BOT)].map((p) => new THREE.Vector2(p.x, p.y)))
    const fg = new THREE.ShapeGeometry(prof)
    fg.translate(0, 0, FR)
    S.add('earth', fg, null)
    pens.heavy.poly([[XL, BOT, FR], [XL, TOP, FR], [CL, TOP, FR], [CL, 0, FR], [QY, 0, FR], [QY, SEA, FR], [XS, SEA, FR], [XS, BOT, FR]], true)
    S.add('waterCut', oplane([(QY + XS) / 2, (SEA + WAT) / 2, FR], XS - QY, WAT - SEA, 'pz'), null)
    pens.heavy.poly([[QY, WAT, FR + 0.02], [XS, WAT, FR + 0.02], [XS, SEA, FR + 0.02]])
    // strata lines on the section (geology as drawing)
    for (const [y0, amp] of [[-3, 0.6], [-8, 0.8], [-11.5, 0.5]]) {
      const pts = []
      for (let x = XL; x <= (y0 > SEA ? QY : XS); x += 2) pts.push([x, y0 + Math.sin(x * 0.11 + y0) * amp, FR + 0.03])
      pens.fine.poly(pts)
    }
    // in the section under the street: basements and a pipe (pipe(2), naturally)
    for (const [x0, x1] of [[-71.7, -60.3], [-45.7, -32.3]]) {
      S.add('deep', oplane([(x0 + x1) / 2, TOP - 2.1, FR + 0.02], x1 - x0, 3.6, 'pz'), null)
      pens.heavy.rect([(x0 + x1) / 2, TOP - 2.1, FR + 0.04], x1 - x0, 3.6, [1, 0, 0], [0, 1, 0])
      for (let i = 0; i < 9; i++) pens.fine.seg([x1 - 1.2 - i * 0.35, TOP - 3.9 + i * 0.4, FR + 0.05], [x1 - 1.55 - i * 0.35, TOP - 3.9 + i * 0.4, FR + 0.05])
    }
    for (const [x, r, name] of [[-55.5, 1.1, 'pipe(2)'], [-51, 0.7, 'pipe(2)']]) {
      S.add('deep', new THREE.CircleGeometry(r, 32).translate(x, TOP - 2.6, FR + 0.03), null)
      pens.heavy.circle([x, TOP - 2.6, FR + 0.05], r, 32, 'z')
      pens.fine.circle([x, TOP - 2.6, FR + 0.05], r + 0.25, 32, 'z')
    }
    plateA(A.tag('pipe(2)  fd 4 → fd 5', { px: 56, underline: false, font: FONT.mono, color: PAL.pale }), [-53.2, TOP - 4.6, FR + 0.06], 4.6, 'pz')
    // the harbour side of the cut: sea bed and water in section
    S.add('earth', oplane([XS, (BOT + SEA) / 2, (FR + ZB) / 2], FR - ZB, SEA - BOT, 'px'), null)
    S.add('waterCut', oplane([XS, (SEA + WAT) / 2, (FR + ZB) / 2], FR - ZB, WAT - SEA, 'px'), null)
    pens.heavy.poly([[XS, BOT, ZB], [XS, WAT, ZB], [XS, WAT, FR], [XS, BOT, FR]])
    pens.heavy.seg([XS, SEA, ZB], [XS, SEA, FR])
    // the sea's far edge behind the kernel (x = QY, beyond BK) and at the back (z = ZB)
    S.add('earth', oplane([QY, (BOT + SEA) / 2, (BK + ZB) / 2], BK - ZB, SEA - BOT, 'nx'), null)
    S.add('waterCut', oplane([QY, (SEA + WAT) / 2, (BK + ZB) / 2], BK - ZB, WAT - SEA, 'nx'), null)
    S.add('earth', oplane([(QY + XS) / 2, (BOT + SEA) / 2, ZB], XS - QY, SEA - BOT, 'nz'), null)
    S.add('waterCut', oplane([(QY + XS) / 2, (SEA + WAT) / 2, ZB], XS - QY, WAT - SEA, 'nz'), null)
    pens.heavy.poly([[QY, WAT, BK], [QY, WAT, ZB], [XS, WAT, ZB]])
    pens.heavy.poly([[QY, BOT, BK], [QY, BOT, ZB], [XS, BOT, ZB]])
    pens.heavy.seg([QY, WAT, ZB], [QY, BOT, ZB])
    pens.heavy.seg([QY, WAT, BK], [QY, BOT, BK])
    // sides
    S.add('earth', oplane([XL, (BOT + TOP) / 2, (FR + BK) / 2], FR - BK, TOP - BOT, 'nx'), null)
    pens.heavy.poly([[XL, TOP, FR], [XL, TOP, BK], [XL, BOT, BK]])
    // tops: terrace, kernel floor
    const terr = new THREE.Mesh(new THREE.PlaneGeometry(CL - XL, FR - BK).rotateX(-Math.PI / 2), gridMat(fog, { fill: '#2c64a6', minor: 2, major: 10, cMinor: '#3a72b4', cMajor: '#5486c6' }))
    terr.position.set((XL + CL) / 2, TOP, (FR + BK) / 2)
    root.add(terr)
    const kern = new THREE.Mesh(new THREE.PlaneGeometry(QY - CL, FR - BK).rotateX(-Math.PI / 2), gridMat(fog, { fill: '#24589a', minor: 2, major: 10, cMinor: '#2f65a8', cMajor: '#4a7dbd' }))
    kern.position.set((CL + QY) / 2, 0, (FR + BK) / 2)
    root.add(kern)
    pens.heavy.poly([[XL, TOP, BK], [CL, TOP, BK], [CL, 0, BK], [QY, 0, BK], [QY, WAT, BK], [XR, WAT, BK]])
    // the boundary wall (cliff face), coursed masonry in drawing
    S.add('wall', oplane([CL, TOP / 2, (FR + BK) / 2], FR - BK, TOP, 'px'), null)
    for (let y = 2; y < TOP; y += 2) pens.fine.seg([CL + 0.03, y, BK], [CL + 0.03, y, FR])
    for (let y = 0, row = 0; y < TOP; y += 2, row++)
      for (let z = BK + (row % 2) * 3; z < FR; z += 6) pens.fine.seg([CL + 0.03, y, z], [CL + 0.03, y + 2, z])
    // coping on top of the wall
    S.add('fill', B(CL - 1.2, TOP, BK, CL + 0.3, TOP + 0.35, FR))
    cutRect(CL - 1.2, TOP, CL + 0.3, TOP + 0.35)
    // privilege line: a dashed hidden line along the top edge of the wall (red only at the lift gates)
    pens.fine.dash([CL + 0.35, TOP + 0.42, BK], [CL + 0.35, TOP + 0.42, FR], [1.2, 0.6])
    // the quay wall and water
    S.add('wall', oplane([QY, (WAT + 0) / 2, (FR + BK) / 2], FR - BK, -WAT, 'px'), null)
    for (let z = BK; z < FR; z += 3) pens.fine.seg([QY + 0.03, WAT, z], [QY + 0.03, 0, z])
    pens.heavy.seg([QY, 0, BK], [QY, 0, FR])
    const water = new THREE.Mesh(new THREE.PlaneGeometry(XS - QY, FR - ZB).rotateX(-Math.PI / 2), waterMat(fog))
    water.position.set((QY + XS) / 2, WAT, (FR + ZB) / 2)
    root.add(water)
    anim.push((t) => (water.material.uniforms.t.value = t))
    // hidden lines (dashed, as a drawing shows what lies behind the cut): footings under the
    // terrace buildings, the lift pits, and the PCIe bus running from the kernel to the harbour
    for (const [x0, x1] of [[-74, -60], [-46, -32], [-70, -36]]) pens.ghost.dash([x0, TOP - 0.05, FR + 0.04], [x0, TOP - 1.6, FR + 0.04], [0.5, 0.35]).dash([x0, TOP - 1.6, FR + 0.04], [x1, TOP - 1.6, FR + 0.04], [0.5, 0.35]).dash([x1, TOP - 1.6, FR + 0.04], [x1, TOP - 0.05, FR + 0.04], [0.5, 0.35])
    {
      const zf = FR + 0.05
      const bus = [[30, -0.05], [30, -11.4], [63, -11.4], [63, SEA - 0.05]]
      for (let i = 0; i < bus.length - 1; i++) {
        pens.ghost.dash([bus[i][0], bus[i][1], zf], [bus[i + 1][0], bus[i + 1][1], zf], [0.9, 0.45])
        pens.ghost.dash([bus[i][0] + 0.8, bus[i][1] - 0.8, zf], [bus[i + 1][0] + 0.8, bus[i + 1][1] - 0.8, zf], [0.9, 0.45])
      }
      plateA(A.tag('PCIe bus (hidden)  — kernel ⇄ nvme0', { px: 60, underline: false, color: PAL.pale, font: FONT.tech }), [40, -10.5, zf + 0.01], 9.5, 'pz')
    }

    // level markers on the section face
    const level = (x, y, txt, sub) => {
      const z = FR + 0.4
      pens.main.poly([[x - 0.8, y + 1.2, z], [x, y, z], [x + 0.8, y + 1.2, z]], true)
      pens.main.seg([x - 2.5, y, z], [x + 9, y, z])
      plateA(A.tag(txt, { px: 64, sub, underline: false }), [x + 5, y + 2.0, z], 8.5, 'pz')
    }
    level(XL + 3, TOP, '▽ +16.000', 'USER SPACE · ring 3')
    level(CL + 3, 0, '▽ ±0.000', 'KERNEL · ring 0')
    level(QY + 2, WAT, '▽ −4.000', 'HARBOUR · waterline')
  }

  // ============================================================ USER SPACE
  GRP = G.user
  // the street
  {
    const y = TOP
    const road = new THREE.Mesh(new THREE.PlaneGeometry(10, FR - (BK + 8)).rotateX(-Math.PI / 2), gridMat(fog, { fill: '#245895', minor: 100, major: 100, wMinor: 0, wMajor: 0 }))
    road.position.set(-53, y + 0.02, (FR + BK + 8) / 2)
    root.add(road)
    for (const [a, b] of [[-60, -58], [-48, -46]]) {
      S.add('fill', B(a, y, BK + 8, b, y + 0.15, FR))
      cutRect(a, y, b, y + 0.15)
      for (let z = BK + 8; z < FR; z += 1.5) pens.fine.seg([a, y + 0.16, z], [b, y + 0.16, z])
    }
    pens.fine.dash([-53, y + 0.04, BK + 8], [-53, y + 0.04, FR], [2, 1.5])
    plateA(A.tag('USERLAND AVENUE', { px: 90, underline: false, color: PAL.pale, weight: 800 }), [-53, y + 0.05, 8], 7.5, 'floorX')
    // street width dimension, laid on the road near the front
    const d = pens.fine.dim([-58, y + 0.05, FR - 1.2], [-48, y + 0.05, FR - 1.2], [0, 0, 0.01], [0, 1, 0], { arrow: 0.5 })
    plateA(A.tag('10 000', { px: 60, underline: false }), [d.mid.x, y + 0.06, FR - 1.9], 2.2, 'floor')
    // Syscall Square paving
    const sq = new THREE.Mesh(new THREE.PlaneGeometry(22, 44).rotateX(-Math.PI / 2), gridMat(fog, { fill: '#2a609f', minor: 1, major: 4, cMinor: '#34699f', cMajor: '#4a7dbd', wMinor: 0.7 }))
    sq.position.set(-35, y + 0.015, -18)
    root.add(sq)
    plateA(A.tag('SYSCALL SQUARE', { px: 90, underline: false, color: PAL.pale, weight: 800 }), [-35, y + 0.05, -18], 12, 'floor')

    // lamps
    const lamp = (x, z, dir) => {
      S.add('fill', new THREE.CylinderGeometry(0.09, 0.13, 4.4, 6).translate(x, y + 0.15 + 2.2, z), 'main', 50)
      S.add('fill', B(x, y + 4.4, z - 0.05, x + dir * 1.1, y + 4.5, z + 0.05))
      S.add('glass', new THREE.CylinderGeometry(0.28, 0.2, 0.5, 6).translate(x + dir * 1.1, y + 4.15, z), 'main', 50)
      S.add('fill', new THREE.ConeGeometry(0.38, 0.3, 6).translate(x + dir * 1.1, y + 4.55, z), 'main', 50)
    }
    for (let z = 34, i = 0; z > BK + 10; z -= 13, i++) {
      lamp(-59.3, z - (i % 2) * 6, 1)
      lamp(-46.7, z - 6 + (i % 2) * 6, -1)
    }
    // street sign at the alley corner
    {
      const x = -47
      const z = 20.5
      S.add('fill', new THREE.CylinderGeometry(0.06, 0.06, 3.2, 6).translate(x, y + 1.6, z), 'main', 50)
      S.add('pale', B(x - 1.4, y + 2.7, z - 0.03, x + 0.1, y + 3.05, z + 0.03))
      S.add('pale', B(x - 0.03, y + 2.25, z - 1.4, x + 0.03, y + 2.6, z + 0.1))
      plateA(A.tag('USERLAND AVE', { px: 60, underline: false, color: '#16467f', weight: 800 }), [x - 0.65, y + 2.875, z + 0.04], 1.3, 'pz')
      plateA(A.tag('SYSCALL SQ', { px: 60, underline: false, color: '#16467f', weight: 800 }), [x - 0.04, y + 2.425, z - 0.65], 1.25, 'nx')
    }
    // bench
    {
      const x = -59
      const z = 15
      S.add('fill', B(x - 0.25, y + 0.15, z - 1, x + 0.25, y + 0.6, z + 1))
      S.add('fill', B(x - 0.35, y + 0.6, z - 1, x - 0.25, y + 1.1, z + 1))
    }
  }

  // gabbyd's place, PID 1312: a chatty diarist, cut open at the section line
  {
    const x0 = -46
    const x1 = -32
    const z0 = 22
    const z1 = FR
    const SW = [34.2, 38.6, 0.55, 3.3] // the shop window: he writes his diary where the street can watch
    const b = building({ x0, x1, z0, z1, floors: [4.4, 3.6], cut: true, roof: 'gable', ridge: 3.4, hole: SW })
    const y = TOP
    opening('nx', [x0, y + 1.3, 31], 1.3, 2.3, 'door')
    plateA(A.tag('1312', { px: 80, underline: false, weight: 800 }), [x0 - 0.06, y + 2.75, 31], 0.9, 'nx')
    for (const z of [26]) opening('nx', [x0, y + 2.3, z], 1.4, 2.0)
    {
      const zc = (SW[0] + SW[1]) / 2
      const wz = SW[1] - SW[0]
      const hy = SW[3] - SW[2]
      const xc = x0 - 0.03
      pens.heavy.rect([xc, y + (SW[2] + SW[3]) / 2, zc], wz, hy, [0, 0, 1], [0, 1, 0])
      for (const k of [-1, 1]) pens.main.seg([xc, y + SW[2], zc + (k * wz) / 6], [xc, y + SW[3], zc + (k * wz) / 6])
      pens.fine.seg([xc, y + SW[3] - 0.55, SW[0]], [xc, y + SW[3] - 0.55, SW[1]])
      S.add('fill', B(x0 - 0.35, y + SW[2] - 0.12, SW[0] - 0.15, x0, y + SW[2], SW[1] + 0.15))
      plateA(A.tag('DIARY  ·  STILL WRITING', { px: 70, underline: false, weight: 800, color: PAL.pale }), [x0 - 0.06, y + SW[3] + 0.32, zc], 3.6, 'nx')
    }
    for (const z of [26, 31, 36]) opening('nx', [x0, y + 6.3, z], 1.3, 1.8)
    plateA(A.tag('GABBYD', { px: 96, underline: false, weight: 800, font: FONT.techW, sub: 'daemon · writes a diary' }), [x0 - 0.06, y + 3.9, 31], 3.2, 'nx')
    // the speaking horn on the façade (he never stops talking)
    S.add('pale', new THREE.CylinderGeometry(0.75, 0.08, 1.6, 10, 1, true).rotateZ(Math.PI / 2).translate(x0 - 0.8, y + 8.6, 28), 'main', 25)
    // chimney
    S.add('fill', B(-36, b.yH, 27, -34.8, b.yH + 4.2, 28.2))
    // interior: ground floor, the diary desk in the shop window
    const f = y + 0.3
    S.add('deep', B(-44.9, f + 0.75, 34.7, -42.3, f + 0.85, 36.5))
    for (const [px, pz] of [[-44.7, 34.9], [-42.5, 34.9], [-44.7, 36.3], [-42.5, 36.3]]) S.add('deep', B(px - 0.06, f, pz - 0.06, px + 0.06, f + 0.75, pz + 0.06), 'fine')
    // the diary, open, turned to the street
    const book = new THREE.BoxGeometry(0.62, 0.06, 0.9)
    const bl = book.clone().rotateX(-0.12).translate(-43.6, f + 0.92, 35.15)
    const br = book.clone().rotateX(0.12).translate(-43.6, f + 0.92, 36.05)
    S.add('pale', bl)
    S.add('pale', br)
    PD.add(R.diary, v(-43.6, f + 1.0, 35.6), 1.75, [0, 0, 1], [1, 0, 0], 0.6)
    // quill
    S.add('pale', new THREE.ConeGeometry(0.05, 0.7, 5).rotateX(0.5).translate(-43.5, f + 1.25, 36.4), 'fine')
    // chair, behind the desk: he faces the street while he writes
    S.add('deep', B(-42.0, f + 0.45, 35.2, -41.2, f + 0.52, 36.0))
    S.add('deep', B(-41.28, f + 0.52, 35.2, -41.2, f + 1.3, 36.0))
    // shelves of rotated logs on the back wall
    S.add('deep', B(-45.4, f, 22.35, -36, f + 3.6, 23.1))
    const vols = ['log.1', 'log.2.gz', 'log.3.gz', 'log.4.gz', 'log.5.gz', 'log.6.gz', 'log.7.gz']
    for (let s = 0; s < 3; s++) {
      S.add('fill', B(-45.3, f + 0.2 + s * 1.15, 22.4, -36.1, f + 0.28 + s * 1.15, 23.2), 'fine')
      for (let i = 0; i < 12; i++) {
        const bx = -45 + i * 0.75
        const hh = 0.7 + hash(i * 7 + s) * 0.25
        S.add(i % 3 === 0 ? 'pale' : 'fill', B(bx, f + 0.28 + s * 1.15, 22.5, bx + 0.6, f + 0.28 + s * 1.15 + hh, 23.1), 'fine')
        if (s === 1 && i < 7) plateA(A.tag(vols[i], { px: 40, underline: false, color: '#16467f', weight: 800 }), [bx + 0.3, f + 0.28 + s * 1.15 + 0.4, 23.12], 0.55, 'pz')
      }
    }
    // paper drifts: the diary pages pile up
    for (let i = 0; i < 9; i++) {
      const px = -40.5 + hash(i * 3.1) * 4
      const pz = 33 + hash(i * 5.7) * 5
      const hh = 0.2 + hash(i * 1.3) * 0.7
      S.add('pale', B(px, f, pz, px + 0.7, f + hh, pz + 0.5).rotateY(0), 'fine')
    }
    // upstairs: the bed of a daemon who never sleeps
    const f2 = y + 4.4 + 0.3
    S.add('fill', B(-45.5, f2, 24, -43.2, f2 + 0.55, 27))
    S.add('pale', B(-45.4, f2 + 0.55, 24.1, -43.3, f2 + 0.7, 25))
    plateA(A.tag('while (1) { write(); }', { px: 56, underline: false, font: FONT.mono, color: PAL.pale }), [-39, f2 + 2.2, 22.36], 3.4, 'pz')
    // stair
    for (let i = 0; i < 12; i++) S.add('fill', B(-34.8, y + 0.3 + i * 0.36, 24 + i * 0.32, -32.4, y + 0.66 + i * 0.36, 24.32 + i * 0.32), 'fine')
    // the fd 3 cord leaves the diary and goes out through the east wall
    callout(v(-39, b.top, 31), v(-37, b.top + 6, 37), 'gabbyd · PID 1312', 'logging daemon · keeps a diary (its log)', { h: 1.0 })
  }

  // Dee's office, bash PID 2048
  {
    const x0 = -72
    const x1 = -60
    const z0 = 24
    const b = building({ x0, x1, z0, z1: FR, floors: [4.2, 3.6, 3.4], cut: true, roof: 'flat' })
    const y = TOP
    // door with frosted glass: D. BASH · INQUIRIES · PID 2048
    const dz = 29
    opening('px', [x1, y + 1.3, dz], 1.3, 2.3, 'door')
    PD.add(R.deeGlass, v(x1 + 0.09, y + 1.72, dz), 1.15, ...FACE.px, 1.05)
    plateA(A.tag('2048', { px: 80, underline: false, weight: 800 }), [x1 + 0.06, y + 2.72, dz], 0.75, 'px')
    for (const z of [33.6, 37.6]) opening('px', [x1, y + 2.2, z], 1.6, 2.0)
    for (const fy of [6.4, 10.0]) for (const z of [27.5, 33, 37.5]) opening('px', [x1, y + fy, z], 1.4, 1.9)
    plateA(A.tag('D. BASH  ·  INQUIRIES', { px: 96, underline: false, weight: 800, font: FONT.techW, sub: 'bash · PID 2048 · the interactive shell' }), [x1 + 0.06, y + 3.75, 35.6], 3.6, 'px')
    // awning over the door: a sloped canopy, scalloped valance, two tie rods
    {
      const ao = 1.5
      const ay0 = y + 3.25
      const ay1 = y + 2.75
      const za = dz - 1.25
      const zb = dz + 1.25
      const sl = new THREE.BufferGeometry()
      sl.setAttribute('position', new THREE.Float32BufferAttribute([x1, ay0, za, x1 + ao, ay1, za, x1 + ao, ay1, zb, x1, ay0, za, x1 + ao, ay1, zb, x1, ay0, zb], 3))
      sl.computeVertexNormals()
      S.add('pale', sl, null)
      pens.main.poly([[x1, ay0, za], [x1 + ao, ay1, za], [x1 + ao, ay1, zb], [x1, ay0, zb]])
      for (let z = za + 0.42; z < zb - 0.1; z += 0.42) pens.fine.seg([x1, ay0, z], [x1 + ao, ay1, z])
      const sc = []
      const n = 10
      for (let i = 0; i <= n * 4; i++) {
        const u = i / (n * 4)
        sc.push([x1 + ao, ay1 - 0.22 - Math.abs(Math.sin(u * n * Math.PI)) * 0.14, za + (zb - za) * u])
      }
      pens.main.poly(sc)
      pens.fine.seg([x1 + ao, ay1, za], [x1 + ao, ay1 - 0.22, za])
      pens.fine.seg([x1 + ao, ay1, zb], [x1 + ao, ay1 - 0.22, zb])
      for (const z of [za + 0.2, zb - 0.2]) pens.fine.seg([x1, y + 4.0, z], [x1 + ao - 0.05, ay1 + 0.02, z])
    }
    // hanging sign on a bracket, both faces lettered
    {
      const zs = 31.2
      S.add('fill', B(x1, y + 3.95, zs - 0.05, x1 + 1.75, y + 4.05, zs + 0.05), 'main')
      pens.fine.seg([x1, y + 3.4, zs], [x1 + 1.2, y + 4.0, zs])
      for (const xx of [x1 + 0.45, x1 + 1.55]) pens.fine.seg([xx, y + 3.95, zs], [xx, y + 3.72, zs])
      S.add('pale', B(x1 + 0.3, y + 2.86, zs - 0.04, x1 + 1.7, y + 3.72, zs + 0.04), 'main')
      PD.add(R.deeSign, v(x1 + 1.0, y + 3.29, zs + 0.05), 1.34, ...FACE.pz, 0.8)
      PD.add(R.deeSign, v(x1 + 1.0, y + 3.29, zs - 0.05), 1.34, ...FACE.nz, 0.8)
    }
    // fire escape on the street face
    const fx = x1 + 1.1
    for (const fy of [4.5, 8.1]) {
      S.add('fill', B(x1 + 0.1, y + fy, 25.8, fx + 0.1, y + fy + 0.12, 30.2), 'main')
      pens.fine.poly([[fx + 0.1, y + fy + 1.0, 25.8], [fx + 0.1, y + fy + 1.0, 30.2]])
      for (let z = 25.8; z <= 30.25; z += 0.55) pens.fine.seg([fx + 0.1, y + fy + 0.12, z], [fx + 0.1, y + fy + 1.0, z])
    }
    for (let i = 0; i <= 10; i++) pens.fine.seg([fx, y + 4.5 + i * 0.36, 26.2 + i * 0.3], [fx - 0.9, y + 4.5 + i * 0.36, 26.2 + i * 0.3])
    pens.main.seg([fx, y + 4.5, 26.2], [fx, y + 8.1, 29.2])
    pens.main.seg([fx - 0.9, y + 4.5, 26.2], [fx - 0.9, y + 8.1, 29.2])
    // water tank on the roof
    S.add('fill', new THREE.CylinderGeometry(1.3, 1.3, 2.2, 10).translate(-68, b.yH + 0.35 + 1.1 + 1.2, 29), 'main', 30)
    S.add('fill', new THREE.ConeGeometry(1.45, 0.8, 10).translate(-68, b.yH + 0.35 + 2.2 + 1.6, 29), 'main', 30)
    for (const [dx, dz] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) pens.main.seg([-68 + dx, b.yH + 0.35, 29 + dz], [-68 + dx, b.yH + 1.6, 29 + dz])
    // interior: the office
    const f = y + 0.3
    S.add('deep', B(-68.5, f + 0.76, 30, -65.5, f + 0.86, 31.4))
    S.add('deep', B(-68.4, f, 30.1, -67.8, f + 0.76, 31.3), 'fine')
    S.add('deep', B(-66.2, f, 30.1, -65.6, f + 0.76, 31.3), 'fine')
    // desk lamp
    S.add('pale', new THREE.ConeGeometry(0.22, 0.3, 8, 1, true).translate(-66.2, f + 1.45, 30.6), 'fine', 40)
    pens.main.poly([[-66.0, f + 0.86, 30.6], [-66.0, f + 1.25, 30.6], [-66.2, f + 1.35, 30.6]])
    // chair, filing cabinet, hat stand
    S.add('deep', B(-67.4, f + 0.45, 32, -66.6, f + 0.52, 32.8))
    S.add('deep', B(-67.4, f + 0.52, 32.72, -66.6, f + 1.4, 32.8))
    S.add('fill', B(-71.6, f, 34, -70.6, f + 1.6, 35.2))
    for (let i = 0; i < 3; i++) pens.fine.rect([-70.58, f + 0.3 + i * 0.5, 34.6], 1.0, 0.4, [0, 0, -1], [0, 1, 0])
    plateA(A.tag('CASE FILES', { px: 40, underline: false, color: '#16467f', weight: 800 }), [-70.57, f + 1.4, 34.6], 0.8, 'px')
    pens.main.seg([-62, f, 26], [-62, f + 1.9, 26])
    pens.main.circle([-62, f + 1.9, 26], 0.28, 10)
    // the case board on the back wall: notes joined in red pencil
    PD.add(R.cork, v(-66, f + 2.1, z0 + 0.35), 3.4, ...FACE.pz, 2.27)
    callout(v(-68, b.top, 33), v(-66, b.top + 6, 37), 'Dee · bash · PID 2048', 'interactive shell · the detective', { h: 1.0 })
  }

  // the rest of the street: other processes (solid), one that exited (dashed ghost), and PID 1 at the end
  {
    const y = TOP
    const proc = (x0, x1, z0, z1, floors, name, pid, face, roof = 'flat') => {
      const b = building({ x0, x1, z0, z1, floors, roof })
      const fx = face === 'px' ? x1 : x0
      const zm = (z0 + z1) / 2
      opening(face, [fx, y + 1.3, zm], 1.3, 2.3, 'door')
      plateA(A.tag(String(pid), { px: 80, underline: false, weight: 800 }), [fx + (face === 'px' ? 0.06 : -0.06), y + 2.75, zm], 0.9, face)
      let fy = 0
      for (const fh of floors) {
        for (let z = z0 + 2; z < z1 - 1; z += 3) if (!(fy === 0 && Math.abs(z - zm) < 1.5)) opening(face, [fx, y + fy + fh * 0.55, z], 1.3, 1.8)
        fy += fh
      }
      plateA(A.tag(name, { px: 90, underline: false, weight: 800, font: FONT.techW }), [fx + (face === 'px' ? 0.06 : -0.06), y + 3.6, zm], 2.6, face)
      return b
    }
    proc(-74, -60, 4, 20, [4, 3.6, 3.4, 3.4], 'CRON', 611, 'px')
    proc(-74, -60, -14, 0, [4, 3.6], 'SSHD', 922, 'px', 'gable')
    proc(-74, -60, -34, -18, [4, 3.6, 3.4], 'JOURNALD', 388, 'px')
    // logrotate, exited at 03:00: a dashed ghost
    {
      const x0 = -46
      const x1 = -32
      const z0 = 6
      const z1 = 18
      S.add('ghost', B(x0, y, z0, x1, y + 7.6, z1), 'ghost', 30, [0.7, 0.45])
      const rf = new THREE.ConeGeometry(Math.hypot(7, 6) * 1.02, 3, 4).rotateY(Math.PI / 4)
      rf.scale(1, 1, 6 / 7).translate(-39, y + 7.6 + 1.5, 12)
      S.add('ghost', rf, 'ghost', 30, [0.7, 0.45])
      plateA(A.tag('4410', { px: 80, underline: false, weight: 800, color: PAL.dim }), [x0 - 0.06, y + 2.75, 12], 0.9, 'nx')
      pens.ghost.dash([x0 - 0.05, y, 11.35], [x0 - 0.05, y + 2.3, 11.35], [0.3, 0.2])
      pens.ghost.dash([x0 - 0.05, y + 2.3, 11.35], [x0 - 0.05, y + 2.3, 12.65], [0.3, 0.2])
      pens.ghost.dash([x0 - 0.05, y, 12.65], [x0 - 0.05, y + 2.3, 12.65], [0.3, 0.2])
      callout(v(-39, y + 9, 12), v(-50, y + 13, 14), 'logrotate · PID 4410 (exited)', 'ran at 03:00 · renamed the log, unlinked the old one', { h: 0.85, left: true })
    }
    // systemd, PID 1, closing the end of the avenue
    {
      const x0 = -70
      const x1 = -36
      const z0 = -50
      const z1 = -43
      building({ x0, x1, z0, z1, y, floors: [6, 5], roof: 'flat', parapet: 0.6 })
      // portico
      S.add('fill', B(-60, y, z1, -46, y + 0.5, z1 + 3.2))
      for (let i = 0; i < 6; i++) S.add('pale', new THREE.CylinderGeometry(0.4, 0.45, 8, 8).translate(-59 + i * 2.4, y + 0.5 + 4, z1 + 2.4), 'main', 40)
      const ped = new THREE.Shape([new THREE.Vector2(-60.5, 0), new THREE.Vector2(-45.5, 0), new THREE.Vector2(-53, 3)])
      const pg = new THREE.ExtrudeGeometry(ped, { depth: 3.4, bevelEnabled: false })
      pg.translate(0, y + 8.5, z1 - 0.2)
      S.add('fill', pg)
      S.add('fill', B(-60.5, y + 8.5 - 0.6, z1 - 0.2, -45.5, y + 8.5, z1 + 3.2))
      opening('pz', [-53, y + 1.95, z1 + 0.01], 2.2, 3.2, 'door')
      plateA(A.tag('PID 1', { px: 100, underline: false, weight: 800, font: FONT.techW }), [-53, y + 9.4, z1 + 3.22], 3.2, 'pz')
      plateA(A.tag('SYSTEMD', { px: 90, underline: false, weight: 800, font: FONT.techW }), [-53, y + 7.6, z1 + 3.22], 5, 'pz')
      for (const x of [-67, -64, -42, -39]) for (const fy of [2.4, 7.8]) opening('pz', [x, y + fy, z1], 1.5, 2.2)
    }
  }

  // ============================================================ THE BOUNDARY: syscall lifts
  GRP = G.bound
  const LIFTS = [
    { n: 1, name: 'write', z: 13 },
    { n: 257, name: 'openat', z: -1 },
    { n: 62, name: 'kill', z: -15 },
    { n: 0, name: 'read', z: -29 },
  ]
  const liftPlate = (n, name, px = 150) =>
    A.draw(px * 3.4, px * 1.35, (g, w, h) => {
      g.fillStyle = '#e9f1fc'
      g.fillRect(0, 0, w, h)
      g.strokeStyle = '#16467f'
      g.lineWidth = px * 0.06
      g.strokeRect(px * 0.06, px * 0.06, w - px * 0.12, h - px * 0.12)
      g.font = `800 ${px}px ${FONT.techW}`
      g.fillStyle = '#16467f'
      g.textBaseline = 'alphabetic'
      g.textAlign = 'left'
      g.fillText(String(n), px * 0.25, h * 0.78)
      const nw = g.measureText(String(n)).width
      g.font = `700 ${px * 0.62}px ${FONT.tech}`
      g.fillText(name, px * 0.45 + nw, h * 0.74)
    })
  const ring0 = A.tag('ring 0', { px: 80, underline: false, font: FONT.hand, color: PAL.red, weight: 600 })
  const cages = []
  for (const [i, L] of LIFTS.entries()) {
    const xa = CL + 0.2
    const xb = CL + 3.6
    const za = L.z - 1.7
    const zb = L.z + 1.7
    const ytop = TOP + 5
    for (const [x, z] of [[xa, za], [xb, za], [xa, zb], [xb, zb]]) S.add('fill', B(x - 0.13, 0, z - 0.13, x + 0.13, ytop, z + 0.13), 'main')
    for (const yy of [0.3, TOP, ytop - 0.2]) {
      S.add('fill', B(xa, yy - 0.12, za - 0.13, xb, yy + 0.12, za + 0.13), 'main')
      S.add('fill', B(xa, yy - 0.12, zb - 0.13, xb, yy + 0.12, zb + 0.13), 'main')
      S.add('fill', B(xb - 0.13, yy - 0.12, za, xb + 0.13, yy + 0.12, zb), 'main')
    }
    for (let yy = 0.3; yy < ytop - 1; yy += 4) {
      const y2 = Math.min(yy + 4, ytop - 0.2)
      pens.fine.seg([xb + 0.14, yy, za], [xb + 0.14, y2, zb])
      pens.fine.seg([xb + 0.14, yy, zb], [xb + 0.14, y2, za])
    }
    // sheave wheel on the headframe
    const wc = [CL + 1.9, ytop + 1.3, L.z]
    pens.main.circle(wc, 1.1, 24, 'z')
    pens.fine.circle(wc, 0.85, 24, 'z')
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2
      pens.fine.seg(wc, [wc[0] + Math.cos(a) * 0.85, wc[1] + Math.sin(a) * 0.85, wc[2]])
    }
    pens.main.seg([wc[0] - 0.6, ytop - 0.1, L.z], [wc[0], wc[1], L.z])
    pens.main.seg([wc[0] + 0.6, ytop - 0.1, L.z], [wc[0], wc[1], L.z])
    // plates: headframe (kernel side), bottom landing, top gate (user side)
    plateA(liftPlate(L.n, L.name), [xb + 0.16, ytop - 1.3, L.z], 3.3, 'px')
    plateA(liftPlate(L.n, L.name), [xb + 0.4, 3.3, L.z + 2.6], 1.9, 'px')
    plateA(liftPlate(L.n, L.name), [CL - 1.4, TOP + 3.0, L.z], 2.2, 'nx')
    // top gate on the terrace
    S.add('fill', B(CL - 1.5, TOP + 0.35, za - 0.1, CL - 1.2, TOP + 2.6, za + 0.1))
    S.add('fill', B(CL - 1.5, TOP + 0.35, zb - 0.1, CL - 1.2, TOP + 2.6, zb + 0.1))
    S.add('fill', B(CL - 1.5, TOP + 2.6, za - 0.1, CL - 1.2, TOP + 3.6, zb + 0.1))
    for (let z = za + 0.4; z < zb - 0.2; z += 0.45) pens.fine.seg([CL - 1.35, TOP + 0.35, z], [CL - 1.35, TOP + 2.3, z])
    // the privilege line turns red pencil where a lift crosses it: ring 3 above, ring 0 below
    pens.red.dash([CL + 0.35, TOP + 0.42, za - 0.3], [CL + 0.35, TOP + 0.42, zb + 0.3], [0.5, 0.25])
    plateA(ring0, [CL + 0.36, TOP - 0.5, zb + 0.9], 1.5, 'px')
    // bottom landing: gate post with a ticket machine
    S.add('fill', B(xb + 0.3, 0, L.z + 2.1, xb + 1.0, 1.4, L.z + 3.1))
    S.add('pale', B(xb + 1.0, 0.95, L.z + 2.35, xb + 1.04, 1.25, L.z + 2.85), 'fine')
    // on the wall beside the shaft: the way down, and what it costs
    const az = L.z + 2.4
    pens.main.seg([CL + 0.05, TOP - 1.2, az], [CL + 0.05, 1.6, az])
    pens.main.arrow([CL + 0.05, TOP - 1.2, az], [CL + 0.05, 1.6, az], [1, 0, 0], 0.9)
    PA.add(A.tag(`${L.n} ${L.name}  ·  ring 3 → ring 0`, { px: 64, underline: false, color: PAL.white }), v(CL + 0.06, TOP / 2, az + 0.75), 7.5, [0, -1, 0], [0, 0, -1])
    if (L.n === 62) {
      // the fare: a ticket machine on the landing, the ticket on its slanted face
      const M = v(TK.x, 0, TK.z)
      const nh = v(TK.cx - TK.x, 0, TK.cz - TK.z).normalize()
      const rt = v(nh.z, 0, -nh.x)
      const ry = Math.atan2(nh.x, nh.z)
      S.add('fill', new THREE.BoxGeometry(1.0, 1.25, 0.7).rotateY(ry).translate(M.x, 0.625, M.z), 'main')
      S.add('deep', new THREE.BoxGeometry(1.1, 0.12, 0.8).rotateY(ry).translate(M.x, 1.31, M.z), 'main')
      const tilt = 0.75
      const up = v(0, Math.cos(tilt), 0).addScaledVector(nh, -Math.sin(tilt))
      const nn = new THREE.Vector3().crossVectors(rt, up)
      const head = new THREE.BoxGeometry(1.9, 1.15, 0.12)
      head.applyMatrix4(new THREE.Matrix4().makeBasis(rt, up, nn))
      head.translate(M.x, 1.72, M.z)
      S.add('fill', head, 'main')
      PD.add(R.sysTicket, v(M.x, 1.72, M.z).addScaledVector(nn, 0.08), 1.75, rt, up)
      // the slot, and the coin tray
      pens.main.rect(v(M.x, 0.95, M.z).addScaledVector(nh, 0.36), 0.5, 0.08, rt, [0, 1, 0])
      PA.add(A.tag('FARE', { px: 70, underline: false, weight: 800 }), v(M.x, 0.72, M.z).addScaledVector(nh, 0.36), 0.5, rt, [0, 1, 0])
      callout(v(xb + 0.2, 6, L.z), v(xb + 4, 8.5, L.z - 3), '62 kill — a syscall', 'the ticket: kill(1312, SIGHUP) · ring 3 → ring 0 and back', { h: 0.8 })
    }
    // the cage (moves)
    const cs = new Solids(pens)
    const cp = new Pen()
    cs.pens = { main: cp, fine: cp }
    const cw = 2.8
    const ch = 2.7
    cs.add('fill', B(-cw / 2, 0, -1.3, cw / 2, 0.2, 1.3))
    cs.add('fill', B(-cw / 2, ch, -1.3, cw / 2, ch + 0.2, 1.3))
    for (const [x, z] of [[-cw / 2, -1.3], [cw / 2, -1.3], [-cw / 2, 1.3], [cw / 2, 1.3]]) cs.add('fill', B(x - 0.06, 0.2, z - 0.06, x + 0.06, ch, z + 0.06))
    for (let z = -1.1; z <= 1.1; z += 0.36) cp.seg([cw / 2, 0.2, z], [cw / 2, ch, z])
    for (let x = -1.2; x <= 1.2; x += 0.4) {
      cp.seg([x, 0.2, 1.3], [x, ch, 1.3])
      cp.seg([x, 0.2, -1.3], [x, ch, -1.3])
    }
    const cage = cs.build(MATS())
    cage.add(cp.build(LM.main))
    cage.position.set(CL + 1.9, 0, L.z)
    root.add(cage)
    const cable = new Pen().seg([0, 0, 0], [0, -1, 0]).build(LM.main)
    cable.position.set(wc[0] - 1.1, wc[1], L.z)
    root.add(cable)
    cages.push({ cage, cable, i, top: wc[1] })
  }
  anim.push((t) => {
    for (const c of cages) {
      const k = 0.5 - 0.5 * Math.cos(t * 0.32 + c.i * 1.9)
      const y = 0.3 + k * (TOP - 0.3)
      c.cage.position.y = y
      c.cable.scale.y = Math.max(0.01, c.top - (y + 2.9))
    }
  })
  // the boundary's own notes
  plateA(A.tag('SYSTEM CALL INTERFACE', { px: 110, underline: false, weight: 800, font: FONT.techW, color: PAL.pale }), [CL + 0.05, 9.5, 27], 22, 'px')
  plateA(A.tag('ring 3  ↑   privilege boundary   ↓  ring 0', { px: 80, underline: false, font: FONT.tech, color: PAL.pale, weight: 600 }), [CL + 0.05, 13.8, 27], 18, 'px')
  {
    const d = pens.main.dim([CL + 0.1, 0, FR + 0.5], [CL + 0.1, TOP, FR + 0.5], [3.5, 0, 0], [0, 0, 1], { arrow: 0.9 })
    PA.add(A.tag('16 000', { px: 70, underline: false }), v(d.mid.x - 0.75, d.mid.y, FR + 0.55), 3.6, [0, 1, 0], [-1, 0, 0])
  }
  callout(v(CL, TOP + 0.6, 24), v(CL - 6, TOP + 9, 40), 'THE BOUNDARY', 'crossable only by system call · each lift is one syscall', { h: 1.2 })

  // the overlook between gabbyd and the edge: railing, the fd-3 pulley
  {
    const y = TOP
    for (let z = BK + 1; z < FR; z += 2) {
      if (LIFTS.some((L) => Math.abs(z - L.z) < 2.2)) continue
      S.add('fill', B(CL - 0.95, y + 0.35, z - 0.06, CL - 0.83, y + 1.4, z + 0.06), 'fine')
    }
    pens.main.seg([CL - 0.89, y + 1.4, BK + 1], [CL - 0.89, y + 1.4, FR])
    pens.fine.seg([CL - 0.89, y + 0.9, BK + 1], [CL - 0.89, y + 0.9, FR])
  }

  // ============================================================ KERNEL
  GRP = G.kern
  // the Inode Yard
  const DEL = { x: 1.5, z: 32 }
  {
    const xs = [1.5, 8.5, 15.5, 22.5, 29.5]
    const zs = [32, 23, 14]
    const inos = [[393218, 0], [131074, 1], [262147, 2], [262150, 1], [524289, 1], [131081, 3], [393221, 1], [262161, 1], [655362, 1], [524301, 2], [131090, 1], [786434, 1], [393240, 1], [262177, 4], [655371, 1]]
    const inoPlate = (ino, links, del) =>
      A.draw(520, 190, (g, w, h) => {
        g.fillStyle = del ? '#f6e3e1' : '#e9f1fc'
        g.fillRect(0, 0, w, h)
        g.strokeStyle = del ? PAL.red : '#16467f'
        g.lineWidth = 8
        g.strokeRect(4, 4, w - 8, h - 8)
        g.fillStyle = '#16467f'
        g.font = `800 76px ${FONT.techW}`
        g.textAlign = 'center'
        g.fillText(`ino ${ino}`, w / 2, 86)
        g.font = `700 58px ${FONT.tech}`
        if (!del) g.fillText(`links ${links}`, w / 2, 160)
        else {
          g.fillText('links 1', w / 2 - 40, 160)
          g.strokeStyle = PAL.red
          g.lineWidth = 7
          g.beginPath()
          g.moveTo(w / 2 - 140, 128)
          g.lineTo(w / 2 + 70, 150)
          g.stroke()
          g.font = `600 82px ${FONT.hand}`
          g.fillStyle = PAL.red
          g.fillText('0', w / 2 + 130, 166)
        }
      })
    let k = 0
    for (const z of zs)
      for (const x of xs) {
        const [ino, links] = inos[k++]
        const del = x === DEL.x && z === DEL.z
        const w = 4.6
        const d = 5
        const H = 3.1
        const mat = del ? 'redHatch' : 'shell'
        const pen = del ? 'red' : 'main'
        S.add(mat, B(x - w / 2, 0, z - d / 2, x + w / 2, H, z + d / 2), pen)
        const tri = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.3, 0), new THREE.Vector2(w / 2 + 0.3, 0), new THREE.Vector2(0, 1.9)])
        const rg = new THREE.ExtrudeGeometry(tri, { depth: d + 0.6, bevelEnabled: false })
        rg.translate(x, H, z - d / 2 - 0.3)
        S.add(mat, rg, pen)
        opening('pz', [x - 1.1, 1.15, z + d / 2], 1.0, 2.3, 'door')
        opening('pz', [x + 1.1, 1.6, z + d / 2], 1.0, 1.1)
        plateA(inoPlate(ino, links, del), [x, H + 0.62, z + d / 2 + 0.33], 2.3, 'pz')
        // the link: a fine line from each house's door to the yard path (a directory entry)
        if (!del) pens.fine.dash([x - 1.1, 0.03, z + d / 2], [x - 1.1, 0.03, z + d / 2 + 1.6], [0.4, 0.25])
      }
    // yard fence
    const fx0 = -2.5
    const fx1 = 33
    const fz0 = 9
    const fz1 = 38
    const fence = (a, b) => {
      const A0 = V3(a)
      const B0 = V3(b)
      const n = Math.round(A0.distanceTo(B0) / 2)
      for (let i = 0; i <= n; i++) {
        const p = A0.clone().lerp(B0, i / n)
        S.add('fill', B(p.x - 0.07, 0, p.z - 0.07, p.x + 0.07, 1.3, p.z + 0.07), 'fine')
      }
      pens.fine.seg([A0.x, 1.2, A0.z], [B0.x, 1.2, B0.z])
      pens.fine.seg([A0.x, 0.6, A0.z], [B0.x, 0.6, B0.z])
    }
    fence([fx0, 0, fz1], [17, 0, fz1])
    fence([21, 0, fz1], [fx1, 0, fz1])
    fence([fx1, 0, fz1], [fx1, 0, fz0])
    fence([fx1, 0, fz0], [fx0, 0, fz0])
    fence([fx0, 0, fz0], [fx0, 0, fz1])
    // gate arch
    S.add('fill', B(17, 0, fz1 - 0.15, 17.3, 4, fz1 + 0.15))
    S.add('fill', B(20.7, 0, fz1 - 0.15, 21, 4, fz1 + 0.15))
    S.add('fill', B(16.6, 4, fz1 - 0.2, 21.4, 4.9, fz1 + 0.2))
    plateA(A.tag('INODE YARD', { px: 80, underline: false, color: '#16467f', weight: 800 }), [19, 4.45, fz1 + 0.21], 4.4, 'pz', 0.8)
    // the red pencil around the deleted house: a revision cloud on the ground, the triangle, the struck path
    {
      const cx = DEL.x
      const cz = DEL.z
      const rx = 3.9
      const rz = 4.4
      const N = 26
      for (let i = 0; i < N; i++) {
        const a0 = (i / N) * Math.PI * 2
        const a1 = ((i + 1) / N) * Math.PI * 2
        const p0 = [cx + Math.cos(a0) * rx, 0.06, cz + Math.sin(a0) * rz]
        const p1 = [cx + Math.cos(a1) * rx, 0.06, cz + Math.sin(a1) * rz]
        const am = (a0 + a1) / 2
        const pm = [cx + Math.cos(am) * (rx + 0.55), 0.06, cz + Math.sin(am) * (rz + 0.55)]
        const pts = []
        for (let s = 0; s <= 6; s++) {
          const u = s / 6
          const q = (k) => (1 - u) * (1 - u) * p0[k] + 2 * (1 - u) * u * pm[k] + u * u * p1[k]
          pts.push([q(0), 0.06, q(2)])
        }
        pens.red.poly(pts)
      }
      // revision triangle standing on a post
      const tr = A.draw(220, 200, (g, w, h) => {
        g.strokeStyle = PAL.red
        g.lineWidth = 12
        g.beginPath()
        g.moveTo(w / 2, 14)
        g.lineTo(w - 14, h - 14)
        g.lineTo(14, h - 14)
        g.closePath()
        g.stroke()
        g.font = `600 110px ${FONT.hand}`
        g.fillStyle = PAL.red
        g.textAlign = 'center'
        g.fillText('1', w / 2, h - 34)
      })
      BL.add(tr, v(cx, 5.12, cz + 0.6), 1.0, { dx: -0.55, grp: G.kern })
      // DETAIL B bubble on the yard floor: this house is drawn again at 1:20 on the small sheet
      {
        const bx = -0.6
        const bz = 37.0
        pens.heavy.circle([bx, 0.06, bz], 0.95, 28)
        pens.main.seg([bx - 0.95, 0.06, bz], [bx + 0.95, 0.06, bz])
        plateA(A.tag('B', { px: 90, underline: false, weight: 800, font: FONT.techW }), [bx, 0.07, bz - 0.45], 0.55, 'floor')
        plateA(A.tag('1', { px: 90, underline: false, weight: 700, color: PAL.pale }), [bx, 0.07, bz + 0.45], 0.4, 'floor')
        pens.fine.seg([bx + 0.95, 0.06, bz - 0.2], [cx - 0.8, 0.06, cz + 4.4])
        plateA(A.tag('see DETAIL B', { px: 60, underline: false, color: PAL.pale }), [bx + 2.6, 0.07, bz + 0.55], 2.6, 'floor')
      }
      // ghosted demolition outline: dashed, offset, "to be removed"
      pens.redFine.edges(B(cx - 2.6, 0, cz - 2.8, cx + 2.6, 3.4, cz + 2.8), 30, [0.4, 0.3])
      callout(v(cx - 1.2, 4.0, cz + 1.5), v(cx - 5.2, 5.7, cz + 4.5), 'links 0 — and still standing', 'unlinked by logrotate · held open by gabbyd on fd 3 · its 31G cannot be freed', { red: true, h: 1.0, left: true })
    }
    callout(v(19, 5.2, 23), v(12, 10.5, 20), 'INODE YARD', 'every file is a house: inode number + link count', { h: 1.4, left: true })
  }

  // the fd 3 cord: from gabbyd's diary, through his east wall, over the pulley at the edge, down to the deleted house
  {
    const pts = [v(-39.6, TOP + 1.25, 31.0), v(-36, TOP + 2.2, 31.2), v(-32.2, TOP + 2.8, 31.4), v(-26, TOP + 3.0, 31.6), v(CL - 0.9, TOP + 3.1, 31.7)]
    const drop = []
    const a = v(CL - 0.9, TOP + 3.1, 31.7)
    const b = v(DEL.x - 1.2, 3.5, DEL.z + 2.55)
    for (let i = 0; i <= 24; i++) {
      const u = i / 24
      const p = a.clone().lerp(b, u)
      p.y -= Math.sin(u * Math.PI) * 2.6
      drop.push(p)
    }
    const all = [...pts, ...drop.slice(1)]
    const curve = new THREE.CatmullRomCurve3(all)
    S.add('cord', new THREE.TubeGeometry(curve, 160, 0.055, 6, false), null)
    pens.heavy.poly(curve.getPoints(160).map((p) => [p.x, p.y, p.z]))
    // pulley post on the edge
    S.add('fill', B(CL - 1.0, TOP + 0.35, 31.5, CL - 0.7, TOP + 3.0, 31.9))
    pens.main.circle([CL - 0.85, TOP + 3.15, 31.7], 0.3, 14, 'x')
    // tags on the cord
    const fdTag = A.draw(260, 150, (g, w, h) => {
      g.fillStyle = '#e9f1fc'
      g.fillRect(0, 0, w, h)
      g.strokeStyle = '#16467f'
      g.lineWidth = 8
      g.strokeRect(4, 4, w - 8, h - 8)
      g.beginPath()
      g.arc(34, h / 2, 12, 0, Math.PI * 2)
      g.stroke()
      g.font = `800 88px ${FONT.techW}`
      g.fillStyle = '#16467f'
      g.textAlign = 'center'
      g.fillText('fd 3', w / 2 + 18, 108)
    })
    for (const u of [0.07, 0.3, 0.72]) {
      const p = curve.getPointAt(u)
      const tg = curve.getTangentAt(u)
      const r = new THREE.Vector3(tg.x, 0, tg.z).normalize()
      PA.add(fdTag, p.clone().add(v(0, -0.32, 0)), 0.75, [r.x, 0, r.z], [0, 1, 0])
      pens.fine.seg(p, p.clone().add(v(0, -0.1, 0)))
    }
    const p = curve.getPointAt(0.55)
    callout(p, p.clone().add(v(-2, 9, 2)), 'fd 3', 'a file descriptor: gabbyd → ino 393218, the file logrotate unlinked', { h: 1.0 })
    // where the cord holds the house: red knot
    pens.red.circle([b.x, b.y, b.z], 0.35, 12, 'z')
  }

  // /proc: Pip's kiosk, a pigeonhole per PID
  {
    const x0 = -15
    const x1 = -7
    const z0 = 24
    const z1 = 28
    S.add('fill', B(x0, 0, z0, x1, 3.6, z0 + 0.25))
    S.add('fill', B(x0, 0, z0, x0 + 0.25, 3.6, z1))
    S.add('fill', B(x1 - 0.25, 0, z0, x1, 3.6, z1))
    S.add('fill', B(x0 - 0.4, 3.6, z0 - 0.3, x1 + 0.4, 3.85, z1 + 0.9))
    // striped awning (drawn as ruled stripes)
    for (let x = x0 - 0.4; x < x1 + 0.4; x += 0.5) pens.fine.seg([x, 3.85, z1 + 0.9], [x, 3.25, z1 + 1.4])
    pens.main.seg([x0 - 0.4, 3.25, z1 + 1.4], [x1 + 0.4, 3.25, z1 + 1.4])
    pens.main.seg([x0 - 0.4, 3.85, z1 + 0.9], [x0 - 0.4, 3.25, z1 + 1.4])
    pens.main.seg([x1 + 0.4, 3.85, z1 + 0.9], [x1 + 0.4, 3.25, z1 + 1.4])
    // counter
    S.add('fill', B(x0 + 0.25, 0, z1 - 0.7, x1 - 0.25, 1.05, z1))
    S.add('pale', B(x0 + 0.1, 1.05, z1 - 0.8, x1 - 0.1, 1.12, z1 + 0.1))
    // the pigeonholes on the back wall
    PD.add(R.pigeon, v((x0 + x1) / 2, 2.35, z0 + 0.27), 7.3, ...FACE.pz, 2.3)
    for (let i = 0; i <= 8; i++) pens.fine.seg([x0 + 0.35 + i * (7.3 / 8), 1.2, z0 + 0.3], [x0 + 0.35 + i * (7.3 / 8), 3.5, z0 + 0.3])
    // the 1312 slip pulled half out
    S.add('redPaper', B(-13.6 + 5 * 0.9125, 2.85, z0 + 0.3, -13.6 + 5 * 0.9125 + 0.55, 3.0, z0 + 0.9), 'red')
    // sign on top
    S.add('pale', B(-12.5, 3.85, z1 + 0.2, -9.5, 4.9, z1 + 0.3))
    plateA(A.tag('/proc', { px: 110, underline: false, color: '#16467f', weight: 800, font: FONT.mono }), [-11, 4.38, z1 + 0.31], 2.4, 'pz')
    callout(v(-14, 4.9, 27), v(-17, 9.5, 33), "/proc — Pip's kiosk", 'a pigeonhole per PID · /proc/1312/fd/3 → (deleted)', { h: 0.95, left: true })
  }

  // the Signal Post: telegraph office with a mast and wires to the lifts
  {
    const x0 = -15
    const x1 = -8
    const z0 = 3
    const z1 = 9
    building({ x0, x1, z0, z1, y: 0, floors: [4.2], roof: 'gable', ridge: 2 })
    opening('pz', [-11.5, 1.15, z1], 1.2, 2.3, 'door')
    opening('pz', [-9.3, 2.0, z1], 1.2, 1.4)
    opening('pz', [-13.7, 2.0, z1], 1.2, 1.4)
    plateA(A.tag('SIGNAL POST', { px: 70, underline: false, weight: 800 }), [-11.5, 3.3, z1 + 0.06], 3.6, 'pz')
    const mx = -6.5
    const mz = 6
    S.add('fill', B(mx - 0.15, 0, mz - 0.15, mx + 0.15, 13, mz + 0.15), 'main')
    for (const yy of [11.5, 12.6]) S.add('fill', B(mx - 0.1, yy, mz - 1.6, mx + 0.1, yy + 0.15, mz + 1.6), 'main')
    for (const L of LIFTS) for (const dz of [-1.2, 1.2]) {
      const a = v(mx, 12.6, mz + dz)
      const b = v(CL + 3.6, TOP + 4.6, L.z + dz * 0.5)
      const pts = []
      for (let i = 0; i <= 10; i++) {
        const u = i / 10
        const p = a.clone().lerp(b, u)
        p.y -= Math.sin(u * Math.PI) * 0.8
        pts.push(p)
      }
      pens.fine.poly(pts)
    }
    callout(v(-11.5, 6.4, 6), v(-16, 11, 9), 'SIGNAL POST', 'signals go out as telegrams (SIGHUP is signal 1)', { h: 0.95, left: true })
  }

  // the scheduler's clock tower
  const hand = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.7, 0.06).translate(0, 0.75, 0), new THREE.MeshBasicMaterial({ color: PAL.white }))
  {
    const cx = -6
    const cz = -38
    const w = 5
    const H = 24
    S.add('fill', B(cx - w / 2, 0, cz - w / 2, cx + w / 2, H, cz + w / 2))
    S.add('fill', B(cx - w / 2 - 0.3, H, cz - w / 2 - 0.3, cx + w / 2 + 0.3, H + 0.5, cz + w / 2 + 0.3))
    S.add('fill', new THREE.ConeGeometry(w * 0.78, 5, 4).rotateY(Math.PI / 4).translate(cx, H + 0.5 + 2.5, cz))
    for (let yy = 3; yy < H - 5; yy += 4) {
      opening('pz', [cx, yy, cz + w / 2], 0.9, 2.0)
      pens.fine.seg([cx - w / 2, yy + 1.5, cz + w / 2 + 0.03], [cx + w / 2, yy + 1.5, cz + w / 2 + 0.03])
    }
    plateD(R.clock, [cx, H - 2.6, cz + w / 2 + 0.05], 4.2, 'pz')
    plateD(R.clock, [cx + w / 2 + 0.05, H - 2.6, cz], 4.2, 'px')
    hand.position.set(cx, H - 2.6, cz + w / 2 + 0.12)
    root.add(hand)
    anim.push((t) => (hand.rotation.z = -t * 0.9))
    opening('pz', [cx, 1.15, cz + w / 2], 1.3, 2.3, 'door')
    callout(v(cx, H + 5, cz), v(cx + 4.5, H + 3.5, cz + 3), 'SCHED — the clock tower', 'CFS decides which task runs next', { h: 1.2 })
  }

  // Task Hall (ghosted, beyond this district)
  {
    S.add('ghost', B(26, 0, -50, 42, 9, -38), 'ghost', 30, [0.7, 0.45])
    plateA(A.tag('TASK HALL', { px: 90, underline: false, color: PAL.dim, weight: 800 }), [34, 6, -37.9], 6, 'pz')
  }

  // VFS: the rotunda with the / monument and the path tree inked on the floor
  {
    const cx = 13
    const cz = -24
    const Rr = 11
    S.add('fill', new THREE.CylinderGeometry(Rr + 1.4, Rr + 1.8, 0.5, 48).translate(cx, 0.25, cz), 'main', 20)
    S.add('fill', new THREE.CylinderGeometry(Rr + 0.6, Rr + 1.0, 0.5, 48).translate(cx, 0.75, cz), 'main', 20)
    const colN = 12
    for (let i = 0; i < colN; i++) {
      const a = (i / colN) * Math.PI * 2
      S.add('pale', new THREE.CylinderGeometry(0.34, 0.42, 9, 8).translate(cx + Math.cos(a) * Rr, 1 + 4.5, cz + Math.sin(a) * Rr), 'main', 50)
      S.add('fill', B(-0.6, 0, -0.6, 0.6, 0.35, 0.6).translate(cx + Math.cos(a) * Rr, 10, cz + Math.sin(a) * Rr), 'fine')
    }
    // entablature ring
    const ring = new THREE.LatheGeometry([new THREE.Vector2(Rr - 0.9, 0), new THREE.Vector2(Rr + 0.9, 0), new THREE.Vector2(Rr + 0.9, 1.4), new THREE.Vector2(Rr - 0.9, 1.4), new THREE.Vector2(Rr - 0.9, 0)], 48)
    ring.translate(cx, 10.35, cz)
    S.add('fill', ring, 'main', 20)
    // dome: back half solid, front half a ghost of meridians
    const dy = 11.75
    const back = new THREE.SphereGeometry(Rr + 0.3, 40, 16, Math.PI / 2, Math.PI, 0, Math.PI / 2)
    back.translate(cx, dy, cz)
    S.add('domeIn', back, null)
    const front = new THREE.SphereGeometry(Rr + 0.3, 40, 16, -Math.PI / 2, Math.PI, 0, Math.PI / 2)
    front.translate(cx, dy, cz)
    S.add('ghost', front, null)
    for (let k = 0; k < 16; k++) {
      const th = (k / 16) * Math.PI * 2
      const pts = []
      for (let j = 0; j <= 16; j++) {
        const ph = (j / 16) * (Math.PI / 2)
        pts.push([cx + Math.cos(ph) * Math.cos(th) * (Rr + 0.3), dy + Math.sin(ph) * (Rr + 0.3), cz + Math.cos(ph) * Math.sin(th) * (Rr + 0.3)])
      }
      ;(Math.sin(th) > 0.05 ? pens.fine : pens.main).poly(pts)
    }
    for (const ph of [0.3, 0.6, 0.9, 1.2]) pens.fine.circle([cx, dy + Math.sin(ph) * (Rr + 0.3), cz], Math.cos(ph) * (Rr + 0.3), 48)
    // lantern on top
    S.add('pale', new THREE.CylinderGeometry(1.2, 1.2, 1.8, 10).translate(cx, dy + Rr + 0.3 + 0.9, cz), 'main', 30)
    S.add('fill', new THREE.ConeGeometry(1.5, 1.4, 10).translate(cx, dy + Rr + 0.3 + 2.5, cz), 'main', 30)
    // the / monument: the root, on its own plinth beside the rotunda, turned toward the yard
    {
      const mx = cx + Rr + 6
      const mz = cz + 3
      const yaw = -0.6
      const Q = new THREE.Quaternion().setFromAxisAngle(v(0, 1, 0), yaw)
      const P = (x, y, z) => v(x, y, z).applyQuaternion(Q).add(v(mx, 0, mz)) // local -> world
      const D = (x, y, z) => v(x, y, z).applyQuaternion(Q)
      const loc = (g) => g.applyQuaternion(Q).translate(mx, 0, mz)
      S.add('fill', loc(B(-3.6, 0, -1.7, 3.6, 0.6, 1.7)))
      S.add('fill', loc(B(-3.0, 0.6, -1.3, 3.0, 1.3, 1.3)))
      const sl = new THREE.Shape([new THREE.Vector2(-3.4, 0), new THREE.Vector2(-0.9, 0), new THREE.Vector2(3.4, 12), new THREE.Vector2(0.9, 12)])
      const sg = new THREE.ExtrudeGeometry(sl, { depth: 0.9, bevelEnabled: false })
      sg.translate(0, 1.3, -0.45)
      S.add('white', loc(sg), 'heavy')
      const d = pens.fine.dim(P(3.6, 1.3, 0.8), P(3.6, 13.3, 0.8), D(2.2, 0, 0), D(0, 0, 1), { arrow: 0.7 })
      PA.add(A.tag('12 000', { px: 70, underline: false }), d.mid.clone().add(D(0.7, 0, 0)), 3.2, [0, 1, 0], D(-1, 0, 0))
      PA.add(A.tag('ROOT  ·  /', { px: 120, underline: false, font: FONT.techW, weight: 800 }), P(0, 0.95, 1.33), 4.4, D(1, 0, 0), [0, 1, 0])
      PA.add(A.tag('the root: every path starts here', { px: 64, underline: false, color: PAL.white }), P(0, 0.3, 1.72), 5.6, D(1, 0, 0), [0, 1, 0])
    }
    pens.fine.centre([cx, 0.5, cz - Rr - 4], [cx, 0.5, cz + Rr + 4])
    pens.fine.centre([cx - Rr - 4, 0.5, cz], [cx + Rr + 4, 0.5, cz])
    // path tree on the floor
    const fy = 1.03
    const kids = [['bin', -150], ['etc', -115], ['dev', -65], ['home', -30], ['proc', 150], ['var', 30], ['tmp', 115]]
    for (const [name, deg] of kids) {
      const a = (deg * Math.PI) / 180
      const p = [cx + Math.cos(a) * 7.6, fy, cz + Math.sin(a) * 7.6]
      pens.main.seg([cx + Math.cos(a) * 2.8, fy, cz + Math.sin(a) * 2.8], p)
      pens.main.circle(p, 0.25, 10)
      plateA(A.tag('/' + name, { px: 72, underline: false, font: FONT.mono }), [p[0] + Math.cos(a) * 1.9, fy + 0.01, p[2] + Math.sin(a) * 1.9], 3.2, 'floor')
    }
    // /var -> /var/log -> gabbyd.log (struck)
    const va = (30 * Math.PI) / 180
    const pVar = v(cx + Math.cos(va) * 7.6, fy, cz + Math.sin(va) * 7.6)
    const pLog = v(cx + 15, 0.03, cz + 9.5)
    const pGab = v(cx + 4, 0.03, cz + 19)
    pens.main.seg(pVar, pLog)
    pens.main.circle(pLog, 0.3, 10)
    plateA(A.tag('/var/log', { px: 72, underline: false, font: FONT.mono }), [pLog.x + 2.4, 0.04, pLog.z - 1.4], 4.6, 'floor')
    pens.red.dash(pLog, pGab, [0.8, 0.5])
    plateA(A.tag('gabbyd.log', { px: 72, underline: false, font: FONT.mono, color: PAL.red }), [pGab.x - 1.8, 0.04, pGab.z + 1.3], 5.2, 'floor')
    pens.red.seg([pGab.x - 4.6, 0.06, pGab.z + 1.0], [pGab.x + 1.0, 0.06, pGab.z + 1.6])
    plateA(A.tag('unlinked — no name points here now', { px: 60, underline: false, font: FONT.hand, color: PAL.red, weight: 600 }), [pGab.x - 1, 0.04, pGab.z + 3.2], 8.5, 'floor')
    plateA(A.tag('gabbyd.log.1', { px: 72, underline: false, font: FONT.mono }), [pLog.x + 4.6, 0.04, pLog.z + 2.6], 5.0, 'floor')
    pens.main.seg(pLog, [pLog.x + 2.0, 0.03, pLog.z + 2.0])
    plateA(A.tag('VFS', { px: 120, underline: false, font: FONT.techW, weight: 800 }), [cx, 11.05, cz + Rr + 0.92], 3.2, 'pz')
    callout(v(cx, dy + Rr + 3.2, cz), v(cx + 5, dy + Rr + 4.5, cz + 4), 'VFS — resolves paths', 'every lookup starts at /  and walks one name at a time', { h: 1.4 })
  }

  // the narrator's ring buffer: a dmesg ticker at the corner by gabbyd's door
  GRP = G.props
  const tickTex = new THREE.CanvasTexture(tickerCanvas())
  tickTex.colorSpace = THREE.SRGBColorSpace
  tickTex.wrapS = THREE.RepeatWrapping
  tickTex.anisotropy = renderer.capabilities.getMaxAnisotropy()
  {
    const x = -47.1
    const z = 25.6
    const y = TOP + 0.15
    S.add('fill', new THREE.CylinderGeometry(0.1, 0.14, 2.9, 6).translate(x, y + 1.45, z), 'main', 50)
    S.add('fill', B(x - 0.35, y, z - 0.35, x + 0.35, y + 1.05, z + 0.35))
    // the ticker machine under a glass bell
    S.add('deep', B(x - 0.3, y + 1.05, z - 0.3, x + 0.3, y + 1.25, z + 0.3), 'main')
    S.add('glassBell', new THREE.SphereGeometry(0.3, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(x, y + 1.25, z), null)
    pens.main.circle([x, y + 1.25, z], 0.3, 16)
    pens.fine.poly(Array.from({ length: 9 }, (_, i) => [x - 0.3 * Math.cos((i / 8) * Math.PI), y + 1.25 + 0.3 * Math.sin((i / 8) * Math.PI), z]))
    // the board
    S.add('fill', B(x - 0.08, y + 2.25, z - 1.9, x + 0.04, y + 2.95, z + 1.9))
    const board = new THREE.Mesh(oplane([x - 0.1, y + 2.6, z], 3.6, 0.36, 'nx'), new THREE.MeshBasicMaterial({ map: tickTex }))
    root.add(board)
    board.material.map = tickTex
    // board uvs: show a window of the strip
    const uv = board.geometry.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 0.24)
    pens.main.rect([x - 0.11, y + 2.6, z], 3.6, 0.36, [0, 0, 1], [0, 1, 0])
    plateA(A.tag('dmesg', { px: 60, underline: false, weight: 800, font: FONT.mono }), [x - 0.11, y + 3.1, z - 1.4], 0.8, 'nx')
    // tape spilling out of the machine across the pavement
    const tp = []
    for (let i = 0; i <= 40; i++) {
      const u = i / 40
      tp.push(v(x - 0.3 - u * 2.2, y + 1.15 * Math.max(0, 1 - u * 2.2) + 0.03 + 0.08 * Math.sin(u * 9), z + Math.sin(u * 4.2) * 0.9 + u * 1.4))
    }
    const tc = new THREE.CatmullRomCurve3(tp)
    const N = 80
    const pos = []
    const uvs = []
    let len = 0
    let prev = tc.getPoint(0)
    for (let i = 0; i <= N; i++) {
      const p = tc.getPoint(i / N)
      len += p.distanceTo(prev)
      prev = p
      const tg = tc.getTangent(i / N)
      const side = new THREE.Vector3().crossVectors(tg, v(0, 1, 0)).normalize().multiplyScalar(0.0)
      const up = new THREE.Vector3(0, 1, 0).cross(tg).normalize().multiplyScalar(0.07)
      pos.push(p.x - up.x + side.x, p.y - up.y, p.z - up.z, p.x + up.x, p.y + up.y, p.z + up.z)
      uvs.push(len * 0.012, 0, len * 0.012, 1)
    }
    const idx = []
    for (let i = 0; i < N; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
    const tg = new THREE.BufferGeometry()
    tg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    tg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
    tg.setIndex(idx)
    const tape = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ map: tickTex, side: THREE.DoubleSide }))
    root.add(tape)
    anim.push((t) => (tickTex.offset.x = (t * 0.018) % 1))
    callout(v(x, y + 3.0, z), v(x - 3, y + 6.2, z + 1), 'dmesg — the ring buffer', 'the kernel narrates, one timestamped line at a time', { h: 0.62, left: true })
  }

  // street props by gabbyd's door: the df gauge, the Signals pillar box with its telegram, the ENOSPC ticket
  const needle = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.34, 0.045).translate(0, 0.15, 0), new THREE.MeshBasicMaterial({ color: PAL.red }))
  {
    const y = TOP + 0.15
    // df gauge on a pillar
    const gx = -47.2
    const gz = 32.9
    S.add('fill', new THREE.CylinderGeometry(0.16, 0.2, 1.55, 8).translate(gx, y + 0.78, gz), 'main', 40)
    S.add('fill', new THREE.CylinderGeometry(0.5, 0.5, 0.16, 20).rotateZ(Math.PI / 2).translate(gx, y + 1.95, gz), 'main', 30)
    plateD(R.gauge, [gx - 0.09, y + 1.95, gz], 0.98, 'nx')
    needle.position.set(gx - 0.11, y + 1.95 - 0.049, gz)
    root.add(needle)
    anim.push((t) => (needle.rotation.x = 2.2 - 0.03 + Math.sin(t * 7) * 0.02))
    callout(v(gx, y + 2.5, gz), v(gx - 2.6, y + 4.4, gz + 1.2), 'df  /', 'the gauge reads full: 31G used, 100%', { h: 0.5, left: true })
    // the Signals pillar box, telegram in its rack
    const px = -47.1
    const pz = 28.7
    S.add('fill', new THREE.CylinderGeometry(0.36, 0.4, 1.5, 12).translate(px, y + 0.75, pz), 'main', 35)
    S.add('fill', new THREE.SphereGeometry(0.38, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(px, y + 1.5, pz), 'main', 35)
    S.add('deep', B(px - 0.42, y + 1.12, pz - 0.18, px - 0.36, y + 1.2, pz + 0.18), 'fine')
    plateA(A.tag('SIGNALS', { px: 50, underline: false, weight: 800 }), [px - 0.41, y + 0.8, pz], 0.62, 'nx')
    S.add('fill', B(px - 0.95, y + 0.98, pz - 0.6, px - 0.4, y + 1.03, pz + 0.6), 'fine')
    PD.add(R.telegram, v(px - 0.7, y + 1.4, pz), 1.25, [0, 0, 1], [0.6, 0.8, 0], 0.82)
    callout(v(px - 0.6, y + 1.6, pz), v(px - 0.5, y + 2.3, pz + 0.3), 'SIGHUP — a telegram', 'signal 1, sent by 62 kill: "reopen your log"', { h: 0.3 })
    // the ticket pinned to gabbyd's door
    PD.add(R.enospc, v(-46.1, TOP + 1.85, 31.1), 0.8, ...FACE.nx)
    pens.red.circle([-46.12, TOP + 2.08, 31.1], 0.04, 6, 'x')
    // and under it, a postcard from Pip's /proc kiosk: the fd table, 1312 circled
    PD.add(R.procCard, v(-46.11, TOP + 1.18, 31.05), 0.62, ...FACE.nx)
    pens.main.circle([-46.13, TOP + 1.33, 31.05], 0.025, 6, 'x')
    callout(v(-46.1, TOP + 1.95, 31.3), v(-46.6, TOP + 3.0, 31.9), '-28 ENOSPC', 'write() returned: no space left on device', { h: 0.4, red: true })
  }

  // ============================================================ HARDWARE: the harbour
  GRP = G.harb
  // quay furniture
  {
    for (let z = BK + 4; z < FR; z += 7) S.add('fill', new THREE.CylinderGeometry(0.3, 0.38, 0.8, 8).translate(QY - 1, 0.4, z), 'main', 50)
    pens.fine.seg([QY - 2.5, 0.03, BK], [QY - 2.5, 0.03, FR])
    for (let z = BK; z < FR; z += 1.2) pens.fine.seg([QY - 2.5, 0.03, z], [QY - 2.3, 0.03, z + 0.4])
  }
  // nvme0: a cargo ship in naval-architecture lines
  {
    const cx = 63
    const z0 = -36
    const z1 = 12
    const hb = 6.6
    const deck = 1.4
    const keel = -6.5
    const NS = 36
    const NP = 16
    const fw = (s) => (s < 0.32 ? Math.pow(Math.sin(((s / 0.32) * Math.PI) / 2), 0.75) : s > 0.9 ? 1 - Math.pow((s - 0.9) / 0.1, 2) * 0.22 : 1)
    const sheer = (s) => deck + Math.pow(1 - s, 3) * 1.8 + Math.pow(s, 6) * 0.6
    const pos = []
    const idx = []
    for (let i = 0; i <= NS; i++) {
      const s = i / NS
      const z = z0 + (z1 - z0) * s
      for (let j = 0; j <= NP; j++) {
        const th = (j / NP) * Math.PI
        const c = Math.cos(th)
        const sn = Math.sin(th)
        const px = Math.sign(c) * Math.pow(Math.abs(c), 0.45)
        const py = -Math.pow(sn, 0.35)
        const kd = keel + (s < 0.05 ? (1 - s / 0.05) * 1.5 : 0)
        pos.push(cx + px * hb * Math.max(0.02, fw(s)), sheer(s) + py * (sheer(s) - kd), z)
      }
    }
    for (let i = 0; i < NS; i++)
      for (let j = 0; j < NP; j++) {
        const a = i * (NP + 1) + j
        const b = a + NP + 1
        idx.push(a, b, a + 1, b, b + 1, a + 1)
      }
    const hg = new THREE.BufferGeometry()
    hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    hg.setIndex(idx)
    hg.computeVertexNormals()
    S.add('hull', hg, null)
    // deck plate
    const dpos = []
    const didx = []
    for (let i = 0; i <= NS; i++) {
      const s = i / NS
      const z = z0 + (z1 - z0) * s
      dpos.push(cx - hb * Math.max(0.02, fw(s)), sheer(s) - 0.02, z, cx + hb * Math.max(0.02, fw(s)), sheer(s) - 0.02, z)
      if (i < NS) didx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
    }
    const dg = new THREE.BufferGeometry()
    dg.setAttribute('position', new THREE.Float32BufferAttribute(dpos, 3))
    dg.setIndex(didx)
    dg.computeVertexNormals()
    S.add('deck', dg, null)
    // lines: sheer, stations, waterlines, keel
    const P = (i, j) => {
      const k = (i * (NP + 1) + j) * 3
      return [pos[k], pos[k + 1], pos[k + 2]]
    }
    pens.heavy.poly(Array.from({ length: NS + 1 }, (_, i) => P(i, 0)))
    pens.heavy.poly(Array.from({ length: NS + 1 }, (_, i) => P(i, NP)))
    pens.main.poly(Array.from({ length: NS + 1 }, (_, i) => P(i, NP / 2)))
    for (let i = 0; i <= NS; i += 3) pens.fine.poly(Array.from({ length: NP + 1 }, (_, j) => P(i, j)))
    for (const j of [2, 4, 6]) {
      pens.fine.poly(Array.from({ length: NS + 1 }, (_, i) => P(i, j)))
      pens.fine.poly(Array.from({ length: NS + 1 }, (_, i) => P(i, NP - j)))
    }
    // transom
    const tsh = new THREE.Shape(Array.from({ length: NP + 1 }, (_, j) => new THREE.Vector2(P(NS, j)[0], P(NS, j)[1])))
    S.add('hull', new THREE.ShapeGeometry(tsh).translate(0, 0, z1), null)
    // containers: every block allocated; the deleted file's blocks in red pencil
    for (let bay = 0; bay < 6; bay++)
      for (let col = 0; col < 4; col++)
        for (let tier = 0; tier < 3; tier++) {
          const zc = -24 + bay * 6.2
          const xc = cx - 3.9 + col * 2.6
          const yb = deck + 0.1 + tier * 2.6
          const red = bay >= 1 && bay <= 2 && col >= 1 && tier <= 1 + (col % 2)
          S.add(red ? 'redCrate' : hash(bay * 13 + col * 5 + tier) > 0.6 ? 'pale' : 'fill', B(xc - 1.2, yb, zc - 2.9, xc + 1.2, yb + 2.5, zc + 2.9), red ? 'redFine' : 'main')
          if (col === 0) for (let k = -2; k <= 2; k++) pens.fine.seg([xc - 1.22, yb + 0.2, zc + k * 1.1], [xc - 1.22, yb + 2.3, zc + k * 1.1])
        }
    // the bridge at the stern
    const by = deck + 0.6
    S.add('fill', B(cx - 5, by - 0.6, 3.5, cx + 5, by + 3, 10))
    S.add('fill', B(cx - 4, by + 3, 4.5, cx + 4, by + 6, 9))
    S.add('fill', B(cx - 5.6, by + 6, 4, cx + 5.6, by + 6.3, 9.5))
    for (let z = 5.2; z < 9; z += 1.3) opening('nx', [cx - 4, by + 4.6, z], 0.9, 1.3)
    for (let x = -3; x <= 3; x += 1.5) opening('nz', [cx + x, by + 4.6, 4.5], 1.0, 1.3)
    S.add('fill', new THREE.CylinderGeometry(1.0, 1.2, 4, 10).translate(cx + 1.5, by + 8, 8), 'main', 30)
    S.add('fill', B(cx - 0.1, by + 6.3, 6, cx + 0.1, by + 12, 6.2))
    pens.fine.seg([cx, by + 12, 6.1], [cx, deck, -35])
    plateD(R.gauge, [cx - 5.05, by + 1.3, 6.7], 2.6, 'nx')
    plateA(A.tag('nvme0n1', { px: 110, underline: false, font: FONT.techW, weight: 800 }), [cx - hb - 0.05, deck - 1.4, -22], 7.5, 'nx')
    plateA(A.tag('nvme0n1', { px: 110, underline: false, font: FONT.techW, weight: 800 }), [cx - hb - 0.05, deck - 1.2, 2], 7.5, 'nx')
    plateA(A.tag('nvme0n1', { px: 110, underline: false, font: FONT.techW, weight: 800 }), [cx + hb + 0.05, deck - 1.2, -10], 7.5, 'px')
    plateA(A.tag('LWL', { px: 64, underline: false, color: PAL.pale }), [cx - hb - 0.1, WAT + 0.6, -6], 1.6, 'nx')
    callout(v(cx + 2, deck + 8, -24), v(cx - 1, deck + 14, -24), 'nvme0 — the disk', '31 GiB in containers: every block allocated', { h: 1.4, left: true })
    callout(v(cx + 1.2, deck + 6.5, -14), v(cx + 9, deck + 9.5, -6), 'blocks of ino 393218', 'deleted but still allocated: 31G nobody can see', { h: 0.9, red: true })
  }
  // DMA crane on the quay
  {
    const lx = [40.5, 45]
    const zz = [-8, -2]
    for (const x of lx) for (const z of zz) S.add('fill', B(x - 0.25, 0, z - 0.25, x + 0.25, 17, z + 0.25), 'main')
    for (const x of lx) {
      pens.fine.seg([x, 0, zz[0]], [x, 17, zz[1]])
      pens.fine.seg([x, 0, zz[1]], [x, 17, zz[0]])
    }
    S.add('fill', B(39.5, 17, -8.5, 46, 18.4, -1.5))
    S.add('fill', B(40, 18.4, -5.6, 66, 19.2, -4.4))
    for (let x = 41; x < 66; x += 1.6) {
      pens.fine.seg([x, 18.4, -5.6], [x + 0.8, 19.2, -5.6])
      pens.fine.seg([x + 0.8, 19.2, -5.6], [x + 1.6, 18.4, -5.6])
    }
    S.add('deep', B(40.5, 18.4, -7.6, 43.5, 20.6, -2.4))
    pens.fine.seg([41, 20.6, -5], [52, 23.5, -5])
    pens.fine.seg([52, 23.5, -5], [66, 19.2, -5])
    S.add('fill', B(51.8, 19.2, -5.2, 52.2, 23.5, -4.8))
    const hook = new THREE.Group()
    const hs = new Solids(pens)
    const hp = new Pen()
    hs.pens = { main: hp }
    hs.add('redHatch', B(-1.2, -2.5, -2.9, 1.2, 0, 2.9), 'main')
    hp.seg([0, 0, 0], [0, 8, 0])
    hp.seg([-1.2, 0, -2.9], [0, 1.2, 0])
    hp.seg([1.2, 0, 2.9], [0, 1.2, 0])
    hook.add(hs.build(MATS()))
    hook.add(hp.build(LM.main))
    hook.position.set(58, 10, -5)
    root.add(hook)
    anim.push((t) => (hook.position.y = 10.6 + Math.sin(t * 0.6) * 0.6))
    callout(v(52, 23.5, -5), v(45, 26, 1), 'DMA CRANE', 'moves blocks between disk and memory without the CPU', { h: 1.1, left: true })
  }
  // eth0: a tug with a radio mast
  {
    const cx = 71
    const cz = 26
    const L = 13
    const hb = 2.8
    {
      const z0 = cz - L / 2
      const z1 = cz + L / 2
      const NS = 20
      const NP = 12
      const deckY = (s) => WAT + 1.9 + Math.pow(1 - s, 2) * 1.0
      const fw = (s) => (s < 0.45 ? Math.pow(Math.sin(((s / 0.45) * Math.PI) / 2), 0.7) : 1 - Math.pow(Math.max(0, s - 0.8) / 0.2, 2) * 0.3)
      const pos = []
      const idx = []
      for (let i = 0; i <= NS; i++) {
        const s = i / NS
        for (let j = 0; j <= NP; j++) {
          const th = (j / NP) * Math.PI
          const c = Math.cos(th)
          const px = Math.sign(c) * Math.pow(Math.abs(c), 0.6)
          const py = -Math.pow(Math.sin(th), 0.5)
          pos.push(cx + px * hb * Math.max(0.03, fw(s)), deckY(s) + py * (deckY(s) - (WAT - 2.0)), z0 + (z1 - z0) * s)
        }
      }
      for (let i = 0; i < NS; i++)
        for (let j = 0; j < NP; j++) {
          const a = i * (NP + 1) + j
          const b = a + NP + 1
          idx.push(a, b, a + 1, b, b + 1, a + 1)
        }
      const hg = new THREE.BufferGeometry()
      hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
      hg.setIndex(idx)
      hg.computeVertexNormals()
      S.add('hull', hg, null)
      const P = (i, j) => {
        const k = (i * (NP + 1) + j) * 3
        return [pos[k], pos[k + 1], pos[k + 2]]
      }
      pens.heavy.poly(Array.from({ length: NS + 1 }, (_, i) => P(i, 0)))
      pens.heavy.poly(Array.from({ length: NS + 1 }, (_, i) => P(i, NP)))
      for (let i = 0; i <= NS; i += 2) pens.fine.poly(Array.from({ length: NP + 1 }, (_, j) => P(i, j)))
      pens.fine.poly(Array.from({ length: NS + 1 }, (_, i) => P(i, 3)))
      pens.fine.poly(Array.from({ length: NS + 1 }, (_, i) => P(i, NP - 3)))
      const tsh = new THREE.Shape(Array.from({ length: NP + 1 }, (_, j) => new THREE.Vector2(P(NS, j)[0], P(NS, j)[1])))
      S.add('hull', new THREE.ShapeGeometry(tsh).translate(0, 0, z1), null)
      // fenders along the gunwale: tyres, drawn as rings in side elevation
      for (let i = 2; i < NS; i += 3) {
        for (const [j, sx] of [[NP, -1], [0, 1]]) {
          const q = P(i, j)
          pens.main.circle([q[0] + sx * 0.12, q[1] - 0.65, q[2]], 0.34, 12, 'x')
          pens.fine.circle([q[0] + sx * 0.12, q[1] - 0.65, q[2]], 0.17, 10, 'x')
          pens.fine.seg([q[0], q[1], q[2]], [q[0] + sx * 0.12, q[1] - 0.31, q[2]])
        }
      }
      // rubbing strake just under the sheer, and the boot-top at the waterline
      pens.main.poly(Array.from({ length: NS + 1 }, (_, i) => { const q = P(i, NP); return [q[0] - 0.05, q[1] - 0.25, q[2]] }))
      pens.main.poly(Array.from({ length: NS + 1 }, (_, i) => { const q = P(i, 0); return [q[0] + 0.05, q[1] - 0.25, q[2]] }))
      // a towing bitt and a coil of line on the after deck
      S.add('fill', new THREE.CylinderGeometry(0.25, 0.25, 0.7, 10).translate(cx, WAT + 2.1, z1 - 1.6), 'main', 30)
      pens.fine.circle([cx, WAT + 1.95, z1 - 2.8], 0.5, 14).circle([cx, WAT + 1.97, z1 - 2.8], 0.34, 14)
    }
    S.add('fill', B(cx - 1.8, WAT + 1.9, cz - 1.5, cx + 1.8, WAT + 4.2, cz + 3.5))
    S.add('fill', B(cx - 1.3, WAT + 4.2, cz - 0.6, cx + 1.3, WAT + 6.0, cz + 2.4))
    S.add('fill', B(cx - 1.6, WAT + 6.0, cz - 0.9, cx + 1.6, WAT + 6.25, cz + 2.7))
    for (let z = -0.9; z < 3.4; z += 1.2) {
      opening('nx', [cx - 1.8, WAT + 3.2, cz + z], 0.7, 0.8)
      opening('px', [cx + 1.8, WAT + 3.2, cz + z], 0.7, 0.8)
    }
    for (let z = -0.1; z < 2.2; z += 0.85) {
      opening('nx', [cx - 1.3, WAT + 5.2, cz + z], 0.6, 0.9)
      opening('px', [cx + 1.3, WAT + 5.2, cz + z], 0.6, 0.9)
    }
    opening('nz', [cx, WAT + 5.2, cz - 0.6], 1.8, 0.9)
    S.add('fill', new THREE.CylinderGeometry(0.5, 0.6, 2.2, 10).translate(cx, WAT + 5.3, cz + 3.0), 'main', 30)
    S.add('fill', B(cx - 0.1, WAT + 6.25, cz + 0.9, cx + 0.1, WAT + 13, cz + 1.1))
    for (const [yy, r] of [[WAT + 13.4, 0.5], [WAT + 12.2, 0.9], [WAT + 11, 1.3]]) pens.main.circle([cx, yy, cz + 1], r, 16, 'z')
    // radio waves: rings leave the masthead and fade (animated)
    for (let i = 0; i < 3; i++) {
      const ring = new Pen().circle([0, 0, 0], 1, 28, 'z', false, Math.PI * 0.12, Math.PI * 0.88).circle([0, 0, 0], 1, 28, 'z', false, Math.PI * 1.12, Math.PI * 1.88).build(penMat(PAL.pale, 1.3, { transparent: true, opacity: 1 }))
      ring.position.set(cx, WAT + 13.4, cz + 1)
      root.add(ring)
      anim.push((t) => {
        const u = (t * 0.45 + i / 3) % 1
        const r = 1.6 + u * 4.4
        ring.scale.set(r, r, r)
        ring.material.opacity = Math.min(1, (1 - u) * 1.4)
      })
    }
    plateA(A.tag('eth0', { px: 110, underline: false, font: FONT.techW, weight: 800 }), [cx - hb - 0.05, WAT + 1.2, cz - 2], 3.2, 'nx')
    plateA(A.tag('eth0', { px: 110, underline: false, font: FONT.techW, weight: 800 }), [cx + hb + 0.05, WAT + 1.2, cz + 1], 3.2, 'px')
    callout(v(cx, WAT + 13.6, cz + 1), v(cx - 6, WAT + 20, cz + 4), 'eth0 — the network', 'packets in and out by radio', { h: 1.0, left: true })
  }
  // the boot lighthouse
  const beam = (() => {
    const p = new Pen()
    for (let k = -3; k <= 3; k++) {
      const a = k * 0.05
      const L = 30 - Math.abs(k) * 2
      p.dash([1.4, 0, 0], [1.4 + Math.cos(a) * L, 0, Math.sin(a) * L], k === 0 ? [3, 1] : [1.2, 1.4])
    }
    return p.build(penMat(PAL.pale, 1.2, { transparent: true, opacity: 0.7 }))
  })()
  {
    const cx = 73
    const cz = -44
    S.add('wall', new THREE.CylinderGeometry(5, 6.5, 3.5, 9).translate(cx, WAT + 1.0, cz), 'main', 30)
    S.add('fill', new THREE.CylinderGeometry(1.7, 2.6, 16, 16).translate(cx, WAT + 2.75 + 8, cz), 'main', 20)
    for (let yy = 2; yy < 16; yy += 4) {
      const r = 2.6 - (0.9 * yy) / 16
      pens.main.circle([cx, WAT + 2.75 + yy, cz], r + 0.02, 24)
      S.add('fill', new THREE.CylinderGeometry(r - 0.11, r, 2, 16, 1, true).translate(cx, WAT + 2.75 + yy + 1, cz), null)
    }
    const ty = WAT + 2.75 + 16
    S.add('fill', new THREE.CylinderGeometry(2.4, 2.4, 0.3, 16).translate(cx, ty + 0.15, cz), 'main', 30)
    S.add('lamp', new THREE.CylinderGeometry(1.3, 1.3, 2.2, 10).translate(cx, ty + 1.4, cz), 'main', 30)
    S.add('fill', new THREE.ConeGeometry(1.7, 1.8, 10).translate(cx, ty + 3.4, cz), 'main', 30)
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2
      pens.fine.seg([cx + Math.cos(a) * 1.32, ty + 0.3, cz + Math.sin(a) * 1.32], [cx + Math.cos(a) * 1.32, ty + 2.5, cz + Math.sin(a) * 1.32])
    }
    pens.fine.circle([cx, ty + 1.0, cz], 2.4, 24)
    beam.position.set(cx, ty + 1.4, cz)
    root.add(beam)
    anim.push((t) => (beam.rotation.y = t * 0.5 + 2.2))
    callout(v(cx, ty + 4.3, cz), v(cx - 7, ty + 8, cz + 3), 'BOOT LIGHTHOUSE', 'firmware → bootloader → the kernel comes ashore', { h: 1.1, left: true })
  }
  // the layer names, lettered on the section face like a drawing's sheet titles
  {
    const big = (t, sub) => A.tag(t, { px: 150, font: FONT.techW, weight: 800, sub, subPx: 64, underline: true })
    plateA(big('USER SPACE', 'ring 3 · one building per process, PID on every door'), [-56, 5.4, FR + 0.06], 30, 'pz')
    plateA(big('KERNEL', 'ring 0 · the machinery under the boundary'), [12, -6.8, FR + 0.06], 30, 'pz')
    plateA(big('HARDWARE', 'the harbour · devices'), [63, -12.0, FR + 0.06], 12.5, 'pz')
  }

  // speech balloons from gabbyd's horn (he never stops), facing the street
  const puffs = []
  {
    const pg = new Pen()
    const pts = []
    for (let k = 0; k <= 30; k++) {
      const a = Math.PI * 1.62 + (k / 30) * Math.PI * 1.84
      pts.push([Math.cos(a) * 1.25, Math.sin(a) * 0.8, 0])
    }
    pg.poly(pts)
    // the tail, pointing back at the horn
    pg.poly([pts[0], [0.62, -1.25, 0], pts[pts.length - 1]])
    for (const dx of [-0.45, 0, 0.45]) pg.circle([dx, 0, 0], 0.09, 8, 'z')
    for (let i = 0; i < 3; i++) {
      const p = new Pen()
      p.p = pg.p.slice()
      const o = p.build(penMat(PAL.white, 1.5, { transparent: true, opacity: 1 }))
      root.add(o)
      puffs.push(o)
    }
  }
  anim.push((t) => {
    puffs.forEach((p, i) => {
      const u = (t * 0.3 + i / 3) % 1
      p.position.set(-47.6 - u * 3.0, TOP + 9.3 + u * 1.8, 28 + u * 1.2)
      const s = 0.45 + u * 0.75
      p.scale.set(s, s, s)
      p.material.opacity = Math.min(1, (1 - u) * 1.6, u * 8)
    })
  })

  // ============================================================ ASSEMBLE
  var _mats
  function MATS() {
    if (_mats) return _mats
    const lam = (c, extra = {}) => new THREE.MeshLambertMaterial({ color: c, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, ...extra })
    _mats = {
      fill: lam(PAL.fill),
      shell: lam(PAL.fill, { transparent: true, opacity: 0.8 }),
      deep: lam(PAL.fillDeep),
      pale: lam(PAL.fillPale),
      white: lam('#dbe8fa'),
      glass: lam('#6c9fd8'),
      wall: lam('#3f78bb'),
      hull: lam('#2f6aae', { side: THREE.DoubleSide }),
      deck: lam('#3a76bb', { side: THREE.DoubleSide }),
      domeIn: lam('#2a5f9e', { side: THREE.DoubleSide }),
      lamp: new THREE.MeshBasicMaterial({ color: '#cfe2fb' }),
      cord: new THREE.MeshBasicMaterial({ color: PAL.white }),
      redPaper: new THREE.MeshBasicMaterial({ color: '#ffd9d4' }),
      glassBell: new THREE.MeshBasicMaterial({ color: PAL.pale, transparent: true, opacity: 0.25, depthWrite: false }),
      ghost: new THREE.MeshBasicMaterial({ color: PAL.fillPale, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide }),
      cut: hatchMat(fog, { fill: '#1c4e8a', ink: PAL.white, spacing: 0.16, width: 1.0 }),
      earth: hatchMat(fog, { fill: PAL.earth, ink: '#5f8fcc', spacing: 1.4, width: 1.1, mode: 2 }),
      waterCut: hatchMat(fog, { fill: PAL.water, ink: PAL.pale, spacing: 0.9, width: 1.0, mode: 3 }),
      redHatch: hatchMat(fog, { fill: '#3a5f9e', ink: PAL.red, spacing: 0.4, width: 1.3 }),
      redCrate: hatchMat(fog, { fill: PAL.fill, ink: PAL.red, spacing: 0.75, width: 1.1 }),
    }
    return _mats
  }

  root.add(S.build(MATS()))
  for (const k of ['heavy', 'main', 'fine', 'ghost', 'red', 'redFine']) root.add(pens[k].build(LM[k]))
  const texA = A.texture(renderer)
  const texD = D.texture(renderer)
  root.add(PA.build(texA))
  root.add(PD.build(texD))
  const bills = BL.build(texA)
  root.add(bills)
  // leaders: one object each, so a shot can fade them with their labels
  for (const L of leaders) {
    L.obj = L.pen.build(penMat(L.red ? PAL.red : PAL.pale, L.red ? 1.4 : 1.15, { transparent: true, opacity: 1 }))
    L.obj.renderOrder = 2
    root.add(L.obj)
  }

  // lights: a light table under the print, a soft key from the north-west
  const hemi = new THREE.HemisphereLight('#eaf3ff', '#4a74b0', 1.5)
  const sun = new THREE.DirectionalLight('#ffffff', 0.55)
  sun.position.set(30, 90, 100)
  const fill = new THREE.DirectionalLight('#dcecff', 0.3)
  fill.position.set(-90, 40, 10)
  root.add(hemi, sun, fill)

  // post: the cyanotype print pass
  const size = renderer.getDrawingBufferSize(new THREE.Vector2())
  const rt = new THREE.WebGLRenderTarget(size.x, size.y, { samples: 4, type: THREE.HalfFloatType })
  const composer = new EffectComposer(renderer, rt)
  composer.setPixelRatio(1)
  const rp = new RenderPass(null, null)
  const print = new ShaderPass(PrintShader)
  composer.addPass(rp)
  const bloom = new UnrealBloomPass(new THREE.Vector2(size.x, size.y), 0.1, 0.25, 0.75)
  composer.addPass(bloom)
  composer.addPass(print)
  composer.addPass(new OutputPass())
  const allLineMats = () => {
    const out = []
    root.traverse((o) => o.isLineSegments2 && out.push(o.material))
    return out
  }
  function resize(w, h) {
    composer.setSize(w, h)
    print.uniforms.res.value.set(w, h)
    for (const m of allLineMats()) m.resolution.set(w, h)
  }
  resize(size.x, size.y)

  const shots = {
    wide: { pos: [6, 96, 182], target: [0, -12, 14], fov: 42 },
    heights: { pos: [-50.6, 17.75, 39.3], target: [-55.2, 19.2, 24], fov: 50 },
    boundary: { pos: [TK.cx, 1.35, TK.cz], target: [-19.6, 7.2, -15.6], fov: 58 },
    kernel: { pos: [-6, 27, 20], target: [15, 7.5, -20], fov: 58 },
    harbour: { pos: [96, 8, 46], target: [58, 4, -10], fov: 44 },
    props: { pos: [-54.0, 17.8, 36.0], target: [-46.0, 17.55, 32.2], fov: 48 },
    hero: { pos: [-2.5, 5.2, 47.5], target: [-2, 4.9, 27], fov: 50 },
  }
  // which callouts each shot shows: [user, boundary, kernel, harbour, street props], and the fade distances
  const CALL = {
    wide: { n: 400, f: 500, m: [1, 1, 1, 1, 0] },
    heights: { n: 55, f: 75, m: [1, 0, 0, 0, 0] },
    boundary: { n: 55, f: 75, m: [0, 1, 0, 0, 0] },
    kernel: { n: 90, f: 110, m: [0, 0, 1, 0, 0] },
    harbour: { n: 90, f: 110, m: [0, 0, 0, 1, 0] },
    props: { n: 55, f: 75, m: [0, 0, 0, 0, 1] },
    hero: { n: 120, f: 140, m: [0, 0, 1, 0, 0] },
  }
  const camV = new THREE.Vector3()
  const tmpV = new THREE.Vector3()
  function callouts(camera) {
    camera.updateMatrixWorld()
    let c = null
    for (const [k, sh] of Object.entries(shots)) if (camV.fromArray(sh.pos).distanceTo(camera.position) < 0.05) c = CALL[k]
    if (!c) c = camera.position.length() > 120 ? CALL.wide : { n: 55, f: 75, m: [1, 1, 1, 1, 1] }
    const u = bills.material.uniforms
    u.fadeN.value = c.n
    u.fadeF.value = c.f
    u.mask.value.set(c.m[0], c.m[1], c.m[2], c.m[3])
    u.mask4.value = c.m[4]
    for (const L of leaders) {
      const d = -tmpV.copy(L.at).applyMatrix4(camera.matrixWorldInverse).z
      const a = (1 - THREE.MathUtils.smoothstep(d, c.n, c.f)) * c.m[L.grp]
      L.obj.visible = a > 0.01
      L.obj.material.opacity = a
    }
  }

  return {
    root,
    env: { background: sky, fog: new THREE.Fog(HORIZON, 230, 520), toneMapping: THREE.NoToneMapping, exposure: 1, shadows: false },
    shots,
    stands: [{ pos: [-50.8, TOP, 31.2], facing: -0.5 }],
    update(t) {
      for (const f of anim) f(t)
    },
    render(r, scene, camera) {
      callouts(camera)
      rp.scene = scene
      rp.camera = camera
      composer.render()
    },
    resize,
  }
}
