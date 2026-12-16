// Text Mode film city, the Heights: the hero rooms' walls as text.
//
// The default's wall pieces stay (cell skin, box for box); this lays a page of
// faint text over the faces the camera holds on, so the plot is on the walls
// inside too: Gabby's parlour is papered with her own log, Dee's office with
// her shell history, Odette's study with her earlier chapters. A pale ink on
// the dialog grey at 0.12 x 0.24 m cells: read up close, texture at a
// distance, never a competitor for the cards and tickets the cast holds up.
//
//   const P = heightsWalls(K)
//   P.wall(F, face, at, [A0, A1], [Y0, Y1], pieces | null, paint, cell?)
//       F      a heightsKit frame (x, y, z, ry)
//       face   'front' (+z) | 'back' (-z) | 'right' (+x) | 'left' (-x): the
//              side the page faces
//       at     the plane's local z (front/back) or x (left/right)
//       A0..A1 the wall's extent along local x (front/back) or z (left/right)
//       Y0..Y1 its height span (local y)
//       pieces [[a0, a1, y0, y1], ...] solid parts of a wall with openings:
//              one screen, cut to the pieces (null: the whole rect)
//       paint  (screen) => void
//   P.page(s, lines, { fg, bg, frame, title })  the shared look
//
// One extra Sheet ('heights-walls', 256 x 104 cells = 2048 x 1664): one draw
// call. Determinism: hh() of indices only.
import { hh } from './kit.js'

// the wallpaper ink: a few steps above the dialog grey (170), so the words are
// there when the camera leans in and a texture when it doesn't (white, 255,
// blooms into a shout)
const INK = [192, 192, 197]

export function heightsWalls(K) {
  const WP = K.sheet('heights-walls', 256, 104)
  const G = WP.G

  function wall(F, face, at, [A0, A1], [Y0, Y1], pieces, paint, cell = [0.12, 0.24]) {
    const L = A1 - A0
    const Hh = Y1 - Y0
    const s = WP.scr(L, Hh, cell[0], cell[1], paint)
    G.at(F.x, F.y, F.z, F.ry || 0)
    for (const [a0, a1, y0, y1] of pieces || [[A0, A1, Y0, Y1]]) {
      const vB = (y0 - Y0) / Hh
      const vT = (y1 - Y0) / Hh
      let q
      let uL
      let uR
      if (face === 'front') {
        q = [[a0, y0, at], [a1, y0, at], [a1, y1, at], [a0, y1, at]]
        uL = (a0 - A0) / L
        uR = (a1 - A0) / L
      } else if (face === 'back') {
        q = [[a1, y0, at], [a0, y0, at], [a0, y1, at], [a1, y1, at]]
        uL = (A1 - a1) / L
        uR = (A1 - a0) / L
      } else if (face === 'right') {
        q = [[at, y0, a1], [at, y0, a0], [at, y1, a0], [at, y1, a1]]
        uL = (A1 - a1) / L
        uR = (A1 - a0) / L
      } else {
        q = [[at, y0, a0], [at, y0, a1], [at, y1, a1], [at, y1, a0]]
        uL = (a0 - A0) / L
        uR = (a1 - A0) / L
      }
      G.quad(q[0], q[1], q[2], q[3], s, null, [uL, vB, uR, vT])
    }
    G.reset()
    return s
  }

  // a page of text: lines from the top, a single-line frame in the wall's own
  // frame ink (the cell skin frames every face this way)
  function page(s, lines, { fg = INK, bg = 'w', frame = 'K', top = 1, left = 2, inks = null } = {}) {
    s.fill(' ', fg, bg)
    if (frame) s.frame(0, 0, s.cols, s.rows, 'single', frame, bg)
    for (let r = top, i = 0; r < s.rows - 1 && i < lines.length; r++, i++) {
      const l = lines[i]
      if (!l) continue
      s.put(left, r, l.slice(0, s.cols - left - 1), inks ? inks(l, i) : fg, bg)
    }
    return s
  }

  // word-wrap prose to a column width
  function wrap(text, cols) {
    const out = []
    for (const para of text.split('\n')) {
      let line = ''
      for (const w of para.split(' ')) {
        if (line && line.length + 1 + w.length > cols) {
          out.push(line)
          line = w
        } else line = line ? `${line} ${w}` : w
      }
      out.push(line)
    }
    return out
  }

  // Gabby's log, older pages: two-second ticks, her chatter
  const CHAT = ['wrote 4096 bytes to fd 3', 'good morning, disk!', 'wrote 4096 bytes to fd 3', 'tick, all chatty', 'wrote 4096 bytes to fd 3', 'did you hear about inode 7?', 'la la la, fd 3', 'wrote 4096 bytes to fd 3', 'still writing, still here', 'dear diary: nothing happened', 'wrote 4096 bytes to fd 3', 'logrotate? never heard of it']
  function logLines(n, start, seed) {
    const out = []
    for (let i = 0; i < n; i++) {
      const ss = start + i * 2
      const hm = `${String(Math.floor(ss / 3600) % 24).padStart(2, '0')}:${String(Math.floor(ss / 60) % 60).padStart(2, '0')}:${String(ss % 60).padStart(2, '0')}`
      out.push(`${hm} ${CHAT[Math.floor(hh(seed * 17 + i * 3.7) * CHAT.length)]}`)
    }
    return out
  }

  // Dee's shell history (`history`, numbered), older cases first
  const HIST = [
    'cd ~/cases', 'ls', 'mkdir 0001', 'cd 0001', 'cat ~/inbox/odette.txt', 'whoami', 'id', 'ps -o pid,comm -u odette', 'ls -l /home/odette', 'stat chapter12.txt', 'cat notes.txt', 'man 2 write', 'man 1 df', 'echo $?', 'uptime', 'w', 'last -n 5', 'tty', 'history | tail', 'less ~/cases/0000/report.txt', 'mount | grep nvme', 'cat /proc/mounts', 'lsblk', 'free -h', 'ps aux --sort=-%mem | head', 'ls ~/cases/0000', 'cat /etc/hostname', 'date', 'pwd',
  ]
  function histLines(n, from) {
    const out = []
    for (let i = 0; i < n; i++) out.push(`${String(from + i).padStart(5, ' ')}  ${HIST[(from + i * 7) % HIST.length]}`)
    return out
  }

  // Odette's earlier chapters (her own prose)
  const PROSE = [
    'Chapter Three\nThe street had a habit of forgetting. Doors were numbered, and numbers were reused, and nobody minded except Odette, who wrote everything down twice.',
    'Chapter Seven\nThe lift came up at nine with a stack of tickets, each one numbered, each one stamped. She kept the ones that said zero and used the others to light the stove.',
    'Chapter Nine\nEvery page she wrote went down the lift and came back stamped. Zero meant yes. Anything less than zero meant a story she did not want to hear.',
    'Chapter Eleven\nThe lamp outside burned all night. She liked to think it was waiting for her, the way a cursor waits, blinking, patient, sure that the next word is coming.',
  ]

  return { WP, wall, page, wrap, logLines, histLines, PROSE }
}
