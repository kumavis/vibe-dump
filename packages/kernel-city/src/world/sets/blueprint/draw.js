// Blueprint Cutaway: the flat drawings (title block, dials, telegram, tickets,
// pigeonholes, corkboard, diary pages) painted into an atlas.
import { PAL, FONT } from './lib.js'

const BG = '#1c4f8c'

function frame(g, w, h, lw = 6, color = PAL.white, inset = 0) {
  g.strokeStyle = color
  g.lineWidth = lw
  g.strokeRect(inset + lw / 2, inset + lw / 2, w - lw - inset * 2, h - lw - inset * 2)
}
function txt(g, s, x, y, px, { color = PAL.white, weight = 700, font = FONT.tech, align = 'left', base = 'alphabetic' } = {}) {
  g.font = `${weight} ${px}px ${font}`
  g.fillStyle = color
  g.textAlign = align
  g.textBaseline = base
  g.fillText(s, x, y)
}
function line(g, x0, y0, x1, y1, lw = 3, color = PAL.white) {
  g.strokeStyle = color
  g.lineWidth = lw
  g.beginPath()
  g.moveTo(x0, y0)
  g.lineTo(x1, y1)
  g.stroke()
}
// wobbly red pencil stroke
function pencil(g, pts, lw = 6, color = PAL.red) {
  g.strokeStyle = color
  g.lineWidth = lw
  g.lineCap = 'round'
  g.lineJoin = 'round'
  g.beginPath()
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  g.stroke()
}
function cloud(g, x, y, w, h, r = 22, lw = 5) {
  g.strokeStyle = PAL.red
  g.lineWidth = lw
  const per = (w + h) * 2
  const n = Math.round(per / (r * 1.6))
  const pt = (s) => {
    s = ((s % per) + per) % per
    if (s < w) return [x + s, y]
    if (s < w + h) return [x + w, y + s - w]
    if (s < 2 * w + h) return [x + w - (s - w - h), y + h]
    return [x, y + h - (s - 2 * w - h)]
  }
  for (let i = 0; i < n; i++) {
    const [ax, ay] = pt((i * per) / n)
    const [bx, by] = pt(((i + 1) * per) / n)
    const mx = (ax + bx) / 2
    const my = (ay + by) / 2
    const cx = x + w / 2
    const cy = y + h / 2
    const ox = mx - cx
    const oy = my - cy
    const l = Math.hypot(ox, oy)
    g.beginPath()
    g.moveTo(ax, ay)
    g.quadraticCurveTo(mx + (ox / l) * r, my + (oy / l) * r, bx, by)
    g.stroke()
  }
}
function revTri(g, x, y, s, label = '1') {
  g.strokeStyle = PAL.red
  g.lineWidth = s * 0.08
  g.beginPath()
  g.moveTo(x, y - s * 0.55)
  g.lineTo(x + s * 0.55, y + s * 0.4)
  g.lineTo(x - s * 0.55, y + s * 0.4)
  g.closePath()
  g.stroke()
  txt(g, label, x, y + s * 0.28, s * 0.55, { color: PAL.red, align: 'center', font: FONT.hand })
}

export function paint(D) {
  const R = {}

  // ---- title block
  R.title = D.draw(2400, 1240, (g, w, h) => {
    g.fillStyle = 'rgba(22,70,127,0.0)'
    frame(g, w, h, 10)
    frame(g, w, h, 3, PAL.pale, 22)
    const L = (x0, y0, x1, y1) => line(g, x0, y0, x1, y1, 4, PAL.white)
    L(40, 300, w - 40, 300)
    L(40, 560, w - 40, 560)
    L(40, 820, w - 40, 820)
    L(1300, 300, 1300, 1200)
    L(1850, 560, 1850, 1200)
    txt(g, 'KERNEL CITY', 70, 180, 150, { font: FONT.techW, weight: 800 })
    txt(g, 'DISTRICT 1312  ·  SECTION A–A  ·  THROUGH ALL FOUR LAYERS', 74, 260, 56, { color: PAL.pale, weight: 600 })
    txt(g, 'EP. 01', w - 70, 140, 70, { align: 'right', color: PAL.pale })
    txt(g, 'THE MISSING THIRTY-ONE', w - 70, 240, 76, { align: 'right', weight: 800 })
    const cell = (x, y, k, v, vpx = 70, vc = PAL.white) => {
      txt(g, k, x, y + 60, 34, { color: PAL.pale, weight: 600 })
      txt(g, v, x, y + 160, vpx, { color: vc, weight: 700 })
    }
    cell(70, 300, 'PROJECT', 'A running Linux system, drawn as a city')
    cell(70, 560, 'DRAWING', 'User space · boundary · kernel · hardware', 64)
    cell(70, 820, 'SUBJECT', 'df says 31G used — du cannot find it', 64)
    txt(g, 'the space is held by a deleted file still open on fd 3', 74, 1080, 50, { color: PAL.pale, weight: 500, font: FONT.techW })
    cell(1340, 300, 'DRAWN BY', 'printk (the ring buffer)', 60)
    cell(1340, 560, 'CHECKED', 'Dee · PID 2048', 60)
    cell(1890, 560, 'SCALE', '1 : 100', 60)
    cell(1340, 820, 'SHEET', '1 of 7', 60)
    cell(1890, 820, 'UNITS', 'mm', 60)
    // revision row in red pencil
    revTri(g, 1400, 1120, 90, '1')
    txt(g, 'ino 393218 — links 0, still open. kill -HUP 1312', 1470, 1140, 44, { color: PAL.red, font: FONT.hand, weight: 600 })
  })

  // ---- df gauge dial
  R.gauge = D.draw(560, 560, (g, w, h) => {
    const cx = w / 2
    const cy = h * 0.55
    const r = w * 0.42
    g.fillStyle = BG
    g.beginPath()
    g.arc(cx, cy - 20, w * 0.48, 0, Math.PI * 2)
    g.fill()
    g.strokeStyle = PAL.white
    g.lineWidth = 8
    g.beginPath()
    g.arc(cx, cy - 20, w * 0.47, 0, Math.PI * 2)
    g.stroke()
    const a0 = Math.PI * 0.8
    const a1 = Math.PI * 2.2
    g.lineWidth = 5
    g.beginPath()
    g.arc(cx, cy, r * 0.86, a0, a0 + (a1 - a0) * 0.9)
    g.stroke()
    g.strokeStyle = PAL.red
    g.lineWidth = 18
    g.beginPath()
    g.arc(cx, cy, r * 0.82, a0 + (a1 - a0) * 0.9, a1)
    g.stroke()
    for (let i = 0; i <= 20; i++) {
      const a = a0 + ((a1 - a0) * i) / 20
      const big = i % 5 === 0
      const r0 = r * (big ? 0.7 : 0.78)
      line(g, cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * r * 0.86, cy + Math.sin(a) * r * 0.86, big ? 6 : 3, i >= 18 ? PAL.red : PAL.white)
      if (big) txt(g, `${i * 5}`, cx + Math.cos(a) * r * 0.55, cy + Math.sin(a) * r * 0.55 + 14, 40, { align: 'center', color: i === 20 ? PAL.red : PAL.white })
    }
    txt(g, 'df -h /', cx, cy - r * 0.28, 44, { align: 'center', font: FONT.mono, color: PAL.pale })
    txt(g, 'USE %', cx, cy + r * 0.14, 34, { align: 'center', color: PAL.pale })
    txt(g, '31G used · 0 avail', cx, cy + r * 0.62, 40, { align: 'center', weight: 700 })
  })

  // ---- SIGHUP telegram
  R.telegram = D.draw(720, 470, (g, w, h) => {
    g.fillStyle = '#e9f1fc'
    g.fillRect(0, 0, w, h)
    g.strokeStyle = BG
    g.lineWidth = 6
    g.strokeRect(14, 14, w - 28, h - 28)
    txt(g, 'TELEGRAM', 40, 82, 64, { color: BG, weight: 800, font: FONT.techW })
    txt(g, 'SIGNAL POST · KERNEL CITY', w - 40, 78, 28, { color: '#3b6aa8', align: 'right' })
    line(g, 40, 104, w - 40, 104, 3, BG)
    txt(g, 'SIGHUP  (signal 1)', 40, 180, 66, { color: PAL.red, weight: 800, font: FONT.techW })
    txt(g, 'TO     gabbyd · PID 1312', 40, 250, 40, { color: BG, font: FONT.mono, weight: 700 })
    txt(g, 'FROM   Dee · PID 2048, via 62 kill', 40, 300, 34, { color: BG, font: FONT.mono, weight: 600 })
    line(g, 40, 330, w - 40, 330, 2, '#3b6aa8')
    txt(g, 'HANG UP STOP REOPEN YOUR LOG STOP', 40, 390, 38, { color: BG, font: FONT.mono, weight: 700 })
    txt(g, 'LET THE OLD ONE GO STOP', 40, 436, 38, { color: BG, font: FONT.mono, weight: 700 })
  })

  // ---- errno ticket
  R.enospc = D.draw(640, 330, (g, w, h) => {
    g.fillStyle = '#f6e3e1'
    g.fillRect(0, 0, w, h)
    g.setLineDash([10, 8])
    g.strokeStyle = PAL.red
    g.lineWidth = 4
    g.strokeRect(10, 10, w - 20, h - 20)
    g.setLineDash([])
    txt(g, 'RETURNED', 34, 70, 44, { color: PAL.red, weight: 800, font: FONT.techW })
    txt(g, 'write(3, buf, 512)', w - 34, 66, 32, { color: '#8a2a22', align: 'right', font: FONT.mono })
    txt(g, '-28 ENOSPC', 34, 175, 104, { color: PAL.red, weight: 800, font: FONT.techW })
    txt(g, 'No space left on device', 36, 240, 40, { color: '#8a2a22', weight: 700 })
    txt(g, 'gabbyd · PID 1312 · fd 3', 36, 292, 30, { color: '#8a2a22', font: FONT.mono })
  })

  // ---- syscall ticket
  R.sysTicket = D.draw(560, 300, (g, w, h) => {
    g.fillStyle = '#e9f1fc'
    g.fillRect(0, 0, w, h)
    g.strokeStyle = BG
    g.lineWidth = 5
    g.strokeRect(10, 10, w - 20, h - 20)
    line(g, 150, 10, 150, h - 10, 3, BG)
    txt(g, '62', 80, 170, 110, { color: BG, align: 'center', weight: 800, font: FONT.techW })
    txt(g, 'SYSCALL TICKET', 175, 70, 40, { color: BG, weight: 800 })
    txt(g, 'kill(1312, SIGHUP)', 172, 140, 34, { color: BG, font: FONT.mono, weight: 700 })
    txt(g, 'ring 3 → ring 0', 175, 200, 36, { color: '#3b6aa8', weight: 600 })
    txt(g, 'returns 0', 175, 255, 36, { color: '#3b6aa8', font: FONT.mono })
  })

  // ---- /proc pigeonholes
  const pids = [1, 2, 17, 211, 388, 402, 611, 777, 922, 1024, 1104, 1144, 1203, 1312, 1438, 1701, 1800, 1902, 2048, 2101, 2230, 2311, 2502, 2600, 2711, 2890, 3001, 3125, 3302, 3480, 3666, 3721]
  R.pigeon = D.draw(1280, 760, (g, w, h) => {
    g.fillStyle = '#163f74'
    g.fillRect(0, 0, w, h)
    const cols = 8
    const rows = 4
    const cw = (w - 40) / cols
    const ch = (h - 40) / rows
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c
        const x = 20 + c * cw
        const y = 20 + r * ch
        const pid = pids[i]
        const hot = pid === 1312
        g.fillStyle = hot ? '#3a2a4a' : '#1f5294'
        g.fillRect(x + 6, y + 6, cw - 12, ch - 12)
        g.strokeStyle = PAL.white
        g.lineWidth = 4
        g.strokeRect(x + 6, y + 6, cw - 12, ch - 12)
        // slips in the hole
        g.fillStyle = hot ? '#ffd9d4' : '#cfe0f6'
        g.fillRect(x + 22, y + ch * 0.38, cw - 44, ch * 0.26)
        txt(g, String(pid), x + cw / 2, y + ch - 22, 44, { align: 'center', color: hot ? PAL.red : PAL.white, weight: 800 })
        if (hot) {
          g.strokeStyle = PAL.red
          g.lineWidth = 7
          g.strokeRect(x + 2, y + 2, cw - 4, ch - 4)
          txt(g, 'fd/3', x + cw / 2, y + ch * 0.58, 30, { align: 'center', color: PAL.red, font: FONT.mono })
        }
      }
  })

  // ---- Dee's corkboard (in the blueprint: a pinned sheet of notes)
  R.cork = D.draw(900, 600, (g, w, h) => {
    g.fillStyle = '#1a4b86'
    g.fillRect(0, 0, w, h)
    frame(g, w, h, 8)
    const note = (x, y, nw, nh, lines, rot = 0, red = false) => {
      g.save()
      g.translate(x, y)
      g.rotate(rot)
      g.fillStyle = red ? '#f6e3e1' : '#e9f1fc'
      g.fillRect(-nw / 2, -nh / 2, nw, nh)
      lines.forEach((l, i) => txt(g, l, -nw / 2 + 16, -nh / 2 + 46 + i * 42, 34, { color: red ? PAL.red : BG, font: FONT.mono, weight: 700 }))
      g.restore()
    }
    note(200, 130, 300, 130, ['df /', '31G used'], -0.05)
    note(680, 130, 300, 130, ['du -sh /', '0.4G ???'], 0.06)
    note(220, 420, 330, 160, ['lsof +L1', 'gabbyd 1312', 'fd 3 (deleted)'], 0.03, true)
    note(680, 430, 300, 130, ['who holds', 'the space?'], -0.04)
    pencil(g, [[200, 130], [680, 130], [680, 430], [220, 420], [200, 130]], 5)
    for (const [x, y] of [[200, 85], [680, 85], [220, 360], [680, 385]]) {
      g.fillStyle = PAL.red
      g.beginPath()
      g.arc(x, y, 10, 0, Math.PI * 2)
      g.fill()
    }
  })

  // ---- gabbyd's diary (open spread)
  R.diary = D.draw(800, 500, (g, w, h) => {
    g.fillStyle = '#e9f1fc'
    g.fillRect(0, 0, w, h)
    line(g, w / 2, 0, w / 2, h, 4, '#7fa0cc')
    const lines = ['Dear diary, 03:00', 'logrotate came by.', 'moved my old pages.', 'I kept writing on', 'the same page (fd 3)', 'nobody can see it.', 'still writing...', 'still writing...', 'write() said ENOSPC']
    lines.forEach((l, i) => {
      const x = i < 5 ? 26 : w / 2 + 26
      const y = 64 + (i % 5) * 86
      txt(g, l, x, y, 34, { color: i === 8 ? PAL.red : BG, font: FONT.hand, weight: 600 })
      line(g, x, y + 12, x + w / 2 - 52, y + 12, 1.5, '#9fb9de')
    })
  })

  // ---- the scheduler's dial
  R.clock = D.draw(512, 512, (g, w, h) => {
    const c = w / 2
    g.fillStyle = BG
    g.beginPath()
    g.arc(c, c, c - 6, 0, Math.PI * 2)
    g.fill()
    g.strokeStyle = PAL.white
    g.lineWidth = 8
    g.stroke()
    g.lineWidth = 3
    g.beginPath()
    g.arc(c, c, c - 40, 0, Math.PI * 2)
    g.stroke()
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2
      const big = i % 5 === 0
      line(g, c + Math.cos(a) * (c - 40), c + Math.sin(a) * (c - 40), c + Math.cos(a) * (c - (big ? 74 : 54)), c + Math.sin(a) * (c - (big ? 74 : 54)), big ? 6 : 2)
    }
    txt(g, 'CFS', c, c - 70, 54, { align: 'center', weight: 800 })
    txt(g, 'vruntime', c, c + 100, 36, { align: 'center', color: PAL.pale, font: FONT.mono })
  })

  // ---- door glass for Dee: frosted, gilt-less, lettered like an inquiry agent's
  R.deeGlass = D.draw(460, 420, (g, w, h) => {
    g.fillStyle = '#9dbfe8'
    g.fillRect(0, 0, w, h)
    g.fillStyle = 'rgba(255,255,255,0.18)'
    for (let i = 0; i < 9; i++) g.fillRect(0, i * 48 + 8, w, 18)
    frame(g, w, h, 8, BG, 6)
    txt(g, 'D. BASH', w / 2, 110, 92, { align: 'center', color: BG, weight: 800, font: FONT.techW })
    line(g, 60, 138, w - 60, 138, 4, BG)
    txt(g, 'INQUIRIES', w / 2, 210, 64, { align: 'center', color: BG, weight: 800 })
    txt(g, 'PID 2048', w / 2, 280, 50, { align: 'center', color: BG, weight: 700, font: FONT.mono })
    txt(g, '$ _', w / 2, 370, 60, { align: 'center', color: BG, font: FONT.mono, weight: 700 })
  })

  // ---- Dee's hanging sign (both faces)
  R.deeSign = D.draw(640, 380, (g, w, h) => {
    g.fillStyle = '#e9f1fc'
    g.fillRect(0, 0, w, h)
    frame(g, w, h, 10, BG, 8)
    // a magnifying glass, drawn
    g.strokeStyle = BG
    g.lineWidth = 14
    g.beginPath()
    g.arc(118, 150, 62, 0, Math.PI * 2)
    g.stroke()
    line(g, 162, 196, 222, 262, 22, BG)
    txt(g, 'DEE', 420, 165, 120, { align: 'center', color: BG, weight: 800, font: FONT.techW })
    txt(g, 'INQUIRIES', 420, 235, 56, { align: 'center', color: BG, weight: 800 })
    txt(g, 'bash · 2048', w / 2, 330, 50, { align: 'center', color: '#3b6aa8', weight: 700, font: FONT.mono })
  })

  // ---- the /proc postcard pinned under the ticket
  R.procCard = D.draw(560, 340, (g, w, h) => {
    g.fillStyle = '#e9f1fc'
    g.fillRect(0, 0, w, h)
    frame(g, w, h, 5, BG, 8)
    txt(g, '/proc/1312/fd', 30, 70, 46, { color: BG, font: FONT.mono, weight: 800 })
    line(g, 30, 92, w - 30, 92, 3, BG)
    txt(g, '0 -> /dev/null', 30, 150, 34, { color: BG, font: FONT.mono, weight: 600 })
    txt(g, '3 -> /var/log/gabbyd.log', 30, 210, 34, { color: BG, font: FONT.mono, weight: 700 })
    txt(g, '(deleted)', 30, 262, 40, { color: PAL.red, font: FONT.hand, weight: 600 })
    txt(g, 'from Pip, /proc kiosk', w - 30, 312, 26, { color: '#3b6aa8', align: 'right' })
    // 1312 circled in red pencil
    g.strokeStyle = PAL.red
    g.lineWidth = 5
    g.beginPath()
    g.ellipse(232, 52, 66, 34, -0.06, 0, Math.PI * 2)
    g.stroke()
  })

  return R
}

// the ring buffer: a repeating strip of dmesg lines (own canvas: it scrolls)
// DETAIL B: the deleted inode at 1:20, on its own small sheet (own canvas: it lies on the big one)
export function detailCanvas() {
  const cv = document.createElement('canvas')
  cv.width = 1600
  cv.height = 1080
  const g = cv.getContext('2d')
  const w = cv.width
  const h = cv.height
  g.fillStyle = '#245c9f'
  g.fillRect(0, 0, w, h)
  // grid
  for (let x = 0; x < w; x += 40) line(g, x, 0, x, h, x % 200 ? 1 : 2, x % 200 ? '#2d67ab' : '#3d77bb')
  for (let y = 0; y < h; y += 40) line(g, 0, y, w, y, y % 200 ? 1 : 2, y % 200 ? '#2d67ab' : '#3d77bb')
  frame(g, w, h, 10, PAL.white, 26)
  frame(g, w, h, 3, PAL.pale, 50)
  // detail bubble + title
  g.strokeStyle = PAL.white
  g.lineWidth = 8
  g.beginPath()
  g.arc(160, 160, 70, 0, Math.PI * 2)
  g.stroke()
  line(g, 90, 160, 230, 160, 5)
  txt(g, 'B', 160, 140, 64, { align: 'center', weight: 800, font: FONT.techW })
  txt(g, '1', 160, 215, 48, { align: 'center', weight: 700, color: PAL.pale })
  txt(g, 'DETAIL B', 270, 150, 96, { weight: 800, font: FONT.techW })
  txt(g, 'inode 393218 · elevation · scale 1 : 20', 274, 210, 44, { color: PAL.pale, weight: 600 })
  // the house, front elevation
  const x0 = 360
  const x1 = 980
  const yb = 900
  const yt = 520
  const ridge = 300
  g.fillStyle = '#2c66ab'
  g.fillRect(x0, yt, x1 - x0, yb - yt)
  // red hatching: the alarm
  g.save()
  g.beginPath()
  g.rect(x0, yt, x1 - x0, yb - yt)
  g.moveTo(x0 - 40, yt)
  g.lineTo((x0 + x1) / 2, ridge)
  g.lineTo(x1 + 40, yt)
  g.closePath()
  g.clip()
  g.strokeStyle = 'rgba(255,74,61,0.55)'
  g.lineWidth = 4
  for (let k = -600; k < 1200; k += 34) line(g, x0 + k, yb, x0 + k + 600, ridge - 0, 4, 'rgba(255,74,61,0.55)')
  g.restore()
  g.strokeStyle = PAL.white
  g.lineWidth = 7
  g.strokeRect(x0, yt, x1 - x0, yb - yt)
  g.beginPath()
  g.moveTo(x0 - 40, yt)
  g.lineTo((x0 + x1) / 2, ridge)
  g.lineTo(x1 + 40, yt)
  g.closePath()
  g.stroke()
  // door and window
  g.fillStyle = '#1c4f8c'
  g.fillRect(430, 620, 150, 280)
  g.strokeRect(430, 620, 150, 280)
  g.fillRect(740, 600, 160, 140)
  g.strokeRect(740, 600, 160, 140)
  line(g, 820, 600, 820, 740, 3)
  // the plate
  g.fillStyle = '#f6e3e1'
  g.fillRect(555, 410, 230, 86)
  g.strokeStyle = PAL.red
  g.lineWidth = 4
  g.strokeRect(555, 410, 230, 86)
  txt(g, 'ino 393218', 670, 445, 32, { align: 'center', color: BG, weight: 800 })
  txt(g, 'links 1', 640, 484, 28, { align: 'center', color: BG, weight: 700 })
  pencil(g, [[596, 476], [690, 468]], 5)
  txt(g, '0', 730, 488, 44, { align: 'center', color: PAL.red, font: FONT.hand, weight: 600 })
  // dimensions
  line(g, x0, yb + 40, x0, yb + 90, 3)
  line(g, x1, yb + 40, x1, yb + 90, 3)
  line(g, x0, yb + 70, x1, yb + 70, 3)
  txt(g, '4 600', (x0 + x1) / 2, yb + 60, 36, { align: 'center' })
  line(g, x1 + 70, yb, x1 + 130, yb, 3)
  line(g, x1 + 70, ridge, x1 + 130, ridge, 3)
  line(g, x1 + 100, yb, x1 + 100, ridge, 3)
  txt(g, '5 000', x1 + 116, (yb + ridge) / 2, 36, { align: 'left' })
  // revision cloud and notes
  cloud(g, x0 - 80, ridge - 40, x1 - x0 + 160, yb - ridge + 80, 28, 6)
  revTri(g, x1 + 70, ridge - 10, 80, '1')
  const notes = ['NOTES', '1. unlinked 03:00 by logrotate', '    (no name points here now)', '2. held open: gabbyd, PID 1312, fd 3', '3. blocks still allocated: 31 GiB', '4. frees when the last fd closes:', '    kill -HUP 1312']
  notes.forEach((l, i) => txt(g, l, 1070, 380 + i * 62, i ? 31 : 44, { color: i === 0 ? PAL.white : i === 6 ? PAL.red : PAL.pale, weight: i ? 600 : 800, font: i === 6 ? FONT.mono : FONT.tech }))
  return cv
}

export const DMESG = [
  '[51840.426295] gabbyd[1312]: write error on fd 3: -28 ENOSPC',
  '[51840.426301] EXT4-fs warning (nvme0n1p2): ext4_da_writepages: free blocks 0',
  '[51840.512007] logrotate[4410]: unlink /var/log/gabbyd.log (ino 393218 links 1 → 0)',
  '[51841.004112] gabbyd[1312]: still writing',
]
export function tickerCanvas() {
  const cv = document.createElement('canvas')
  const m = cv.getContext('2d')
  m.font = `700 44px ${FONT.mono}`
  cv.width = Math.ceil(DMESG.reduce((a, l) => a + m.measureText(l).width + 80, 20))
  cv.height = 96
  const g = cv.getContext('2d')
  g.fillStyle = '#e9f1fc'
  g.fillRect(0, 0, cv.width, cv.height)
  g.font = `700 44px ${FONT.mono}`
  g.textBaseline = 'middle'
  let x = 20
  DMESG.forEach((l, i) => {
    g.fillStyle = i === 0 ? '#d23a2f' : '#16467f'
    g.fillText(l, x, 50)
    x += g.measureText(l).width + 80
  })
  return cv
}
