// 3D ASCII kit: the one glyph atlas every figure shares (built once a page).
//
// 16 x 13 cells of 64 x 96 px on black; red = the glyph's ink (tinted by the
// card's colour), green = a navy outline round it (the shader's uInk).
//   0-95     printable ASCII on a common baseline            G(ch)
//   96-191   the same, each centred on its own ink            F(ch)
//   95       BLOCK, a rounded block   191 DROP   192 DISC (pupils, dot eyes)
//   193-202  the talking mouths (MOUTH below), drawn by hand so their shape
//            is specified in pixels and the contract can check it
// A card's glyph g >= 0 is a fixed cell; g = -1 lets the shader pick from the
// density ramp; g <= -2 is TXT(ch): text that prints where lit and falls down
// the ramp where the surface turns away.
import * as THREE from 'three'

export const AC = 16
export const AR = 13
export const CW = 64
export const CH = 96
export const G = (ch) => ch.charCodeAt(0) - 32
export const F = (ch) => ch.charCodeAt(0) - 32 + 96
export const TXT = (ch) => -2 - G(ch)
export const BLOCK = 95
export const DROP = 95 + 96
export const DISC = 192
export const RAMP = '@%#*+=-:.'

// The talking mouths. Ink boxes (px, of a 64 px wide cell) for the contract:
// every talking shape is at least 2.5x wider than tall, the open ones narrow
// as they open, none is a closed ring.
export const M = { SHUT: 193, L1: 194, L2: 195, L3: 196, SMILE: 197, SMILE2: 198, SMILE3: 199, OH: 200, WAVE: 201, L2F: 202 }
export const MOUTH_INK = {
  [M.SHUT]: { w: 54, h: 6 },
  [M.L1]: { w: 52, h: 8 },
  [M.L2]: { w: 50, h: 17 },
  [M.L3]: { w: 48, h: 18 },
  [M.SMILE]: { w: 50, h: 12 },
  [M.SMILE2]: { w: 48, h: 16 },
  [M.SMILE3]: { w: 46, h: 16 },
  [M.OH]: { w: 19, h: 17 },
  [M.WAVE]: { w: 52, h: 12 },
  [M.L2F]: { w: 50, h: 16 },
}
// shapes a talking mouth may take (any roll); anything else while talk > 0 fails
export const TALK_OK = new Set([M.SHUT, M.L1, M.L2, M.L3, M.SMILE, M.SMILE2, M.SMILE3, M.L2F])

let _atlas
export function atlas() {
  if (_atlas) return _atlas
  const c = document.createElement('canvas')
  c.width = AC * CW
  c.height = AR * CH
  const g = c.getContext('2d')
  g.fillStyle = '#000'
  g.fillRect(0, 0, c.width, c.height)
  g.textAlign = 'center'
  g.lineJoin = 'round'
  g.lineCap = 'round'
  g.lineWidth = 8
  g.strokeStyle = '#0f0'
  g.font = '700 82px Menlo, "DejaVu Sans Mono", ui-monospace, monospace'
  const cell = (k, draw) => {
    const x = (k % AC) * CW
    const y = Math.floor(k / AC) * CH
    g.save()
    g.beginPath()
    g.rect(x, y, CW, CH)
    g.clip()
    draw(x, y)
    g.restore()
  }
  const both = (path) => {
    path()
    g.stroke()
    g.fillStyle = '#f00'
    path()
    g.fill()
  }
  for (let i = 1; i < 96; i++) {
    const ch = String.fromCharCode(32 + i)
    for (const half of [0, 1]) {
      cell(i + half * 96, (x, y) => {
        if (i === 95) {
          if (!half)
            both(() => {
              g.beginPath()
              g.roundRect(x + 6, y + 8, CW - 12, CH - 16, 14)
            })
          else
            both(() => {
              g.beginPath()
              g.moveTo(x + CW / 2, y + 14)
              g.quadraticCurveTo(x + CW - 10, y + 58, x + CW / 2, y + CH - 14)
              g.quadraticCurveTo(x + 10, y + 58, x + CW / 2, y + 14)
            })
          return
        }
        g.textBaseline = 'alphabetic'
        let yy = y + 70
        if (half) {
          const m = g.measureText(ch)
          yy = y + CH / 2 + ((m.actualBoundingBoxAscent || 0) - (m.actualBoundingBoxDescent || 0)) / 2
        }
        g.strokeText(ch, x + CW / 2, yy)
        g.fillStyle = '#f00'
        g.fillText(ch, x + CW / 2, yy)
      })
    }
  }
  cell(DISC, (x, y) =>
    both(() => {
      g.beginPath()
      g.arc(x + CW / 2, y + CH / 2, 24, 0, Math.PI * 2)
    }),
  )
  // mouths: strokes only (the face plate behind is already dark), round caps
  const stroke = (k, w, paths) =>
    cell(k, (x, y) => {
      const cx = x + CW / 2
      const cy = y + CH / 2
      for (const [lw, col] of [[w + 6, '#0f0'], [w, '#f00']]) {
        g.lineWidth = lw
        g.strokeStyle = col
        for (const p of paths) {
          g.beginPath()
          p(cx, cy)
          g.stroke()
        }
      }
    })
  const line = (hw, dy) => (cx, cy) => {
    g.moveTo(cx - hw, cy + dy)
    g.lineTo(cx + hw, cy + dy)
  }
  const quad = (hw, y0, ym) => (cx, cy) => {
    g.moveTo(cx - hw, cy + y0)
    g.quadraticCurveTo(cx, cy + ym, cx + hw, cy + y0)
  }
  const cubic = (hw, y0, yc, k = 0.78) => (cx, cy) => {
    g.moveTo(cx - hw, cy + y0)
    g.bezierCurveTo(cx - hw * k, cy + yc, cx + hw * k, cy + yc, cx + hw, cy + y0)
  }
  stroke(M.SHUT, 6, [line(24, 0)])
  stroke(M.L1, 8, [line(22, 2)])
  // L2: the upper lip stays on the shut line, the lower drops a little (corners open)
  stroke(M.L2, 6, [line(22, -4), quad(19, 4, 9)])
  stroke(M.L2F, 6, [line(22, -4), line(19, 6)])
  // L3: the lower lip a small flat-topped soft curve under the still upper lip
  stroke(M.L3, 6, [line(21, -4), cubic(17, 1, 10)])
  stroke(M.SMILE, 6, [quad(22, -3, 9)])
  stroke(M.SMILE2, 6, [quad(21, -5, 1), quad(17, -1, 11)])
  stroke(M.SMILE3, 6, [line(20, -5), cubic(17, -2, 8)])
  stroke(M.OH, 5, [(cx, cy) => g.ellipse(cx, cy, 7, 6, 0, 0, Math.PI * 2)])
  stroke(M.WAVE, 6, [
    (cx, cy) => {
      g.moveTo(cx - 23, cy + 2)
      g.bezierCurveTo(cx - 14, cy - 6, cx - 6, cy - 6, cx, cy)
      g.bezierCurveTo(cx + 6, cy + 6, cx + 14, cy + 6, cx + 23, cy - 2)
    },
  ])
  const t = new THREE.CanvasTexture(c)
  t.anisotropy = 4
  t.minFilter = THREE.LinearMipmapLinearFilter
  t.generateMipmaps = true
  _atlas = t
  return t
}
