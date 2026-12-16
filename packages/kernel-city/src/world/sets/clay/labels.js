// Pressed-in lettering: every small sign in town is drawn into one atlas twice,
// once in colour and once as a height map (letters low, the plate high), so
// the letters read as pushed into soft clay with a modelling tool.
import * as THREE from 'three'

export const FONT = '"Arial Rounded MT Bold", "Avenir Next", "Trebuchet MS", system-ui, sans-serif'

export class Labels {
  constructor(W = 4096, H = 4096) {
    this.W = W
    this.H = H
    this.col = document.createElement('canvas')
    this.hgt = document.createElement('canvas')
    this.col.width = this.hgt.width = W
    this.col.height = this.hgt.height = H
    this.gc = this.col.getContext('2d')
    this.gh = this.hgt.getContext('2d')
    this.gh.fillStyle = '#fff'
    this.gh.fillRect(0, 0, W, H)
    this.x = 0
    this.y = 0
    this.row = 0
  }
  alloc(pw, ph) {
    const pad = 6
    if (this.x + pw + pad > this.W) {
      this.x = 0
      this.y += this.row + pad
      this.row = 0
    }
    if (this.y + ph > this.H) throw new Error('label atlas full')
    const r = { x: this.x, y: this.y }
    this.x += pw + pad
    this.row = Math.max(this.row, ph)
    return r
  }
  // queue a label; it is packed and painted in pack(). draw(g, pw, ph, mode), mode 'col' | 'hgt'
  add(wm, hm, draw, ppm = 160) {
    let pw = Math.ceil(wm * ppm), ph = Math.ceil(hm * ppm)
    const k = Math.min(1, 1100 / pw, 700 / ph)
    pw = Math.max(8, Math.floor(pw * k))
    ph = Math.max(8, Math.floor(ph * k))
    const rect = { pw, ph, draw, quads: [] }
    ;(this.queue ||= []).push(rect)
    return rect
  }
  // a quad (w x h metres, facing +z, centred), its UVs filled in at pack()
  quad(w, h, rect) {
    const g = new THREE.PlaneGeometry(w, h)
    rect.quads.push(g)
    return g
  }
  pack() {
    const q = (this.queue || []).slice().sort((a, b) => b.ph - a.ph)
    let scale = 1
    for (let attempt = 0; attempt < 6; attempt++) {
      this.x = this.y = this.row = 0
      try {
        for (const r of q) Object.assign(r, this.alloc(Math.floor(r.pw * scale), Math.floor(r.ph * scale)), { sw: Math.floor(r.pw * scale), sh: Math.floor(r.ph * scale) })
        break
      } catch (e) {
        scale *= 0.85
      }
    }
    for (const r of q) {
      for (const [g, mode] of [
        [this.gc, 'col'],
        [this.gh, 'hgt'],
      ]) {
        g.save()
        g.translate(r.x, r.y)
        g.beginPath()
        g.rect(0, 0, r.sw, r.sh)
        g.clip()
        r.draw(g, r.sw, r.sh, mode)
        g.restore()
      }
      const u0 = r.x / this.W, v0 = 1 - (r.y + r.sh) / this.H, u1 = (r.x + r.sw) / this.W, v1 = 1 - r.y / this.H
      for (const geo of r.quads) {
        const uv = geo.attributes.uv
        for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + (i % 2) * (u1 - u0), i < 2 ? v1 : v0)
        uv.needsUpdate = true
      }
    }
    this.packScale = scale
  }
  textures() {
    this.pack()
    const map = new THREE.CanvasTexture(this.col)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 8
    const bump = new THREE.CanvasTexture(this.hgt)
    bump.anisotropy = 8
    return { map, bump }
  }
}

// ---------------------------------------------------------------- plate painter
// shape: 'disc' | 'round' | 'ticket' | 'rect'; lines: [{ t, s (fraction of plate height), w (weight), c (colour override) }]
export function plate({ shape = 'round', bg = '#f4e8cf', fg = '#4a3348', lines = [], ring = true, rule = false, align = 'center', padX = 0.08 }) {
  return (g, w, h, mode) => {
    const col = mode === 'col'
    const path = () => {
      g.beginPath()
      if (shape === 'disc') g.ellipse(w / 2, h / 2, w / 2 - 1, h / 2 - 1, 0, 0, Math.PI * 2)
      else if (shape === 'rect') g.rect(0, 0, w, h)
      else if (shape === 'ticket') {
        const r = Math.min(w, h) * 0.12
        g.moveTo(r, 0)
        g.lineTo(w - r, 0)
        g.arc(w, 0, r, Math.PI, Math.PI / 2, true)
        g.lineTo(w, h - r)
        g.arc(w, h, r, -Math.PI / 2, Math.PI, true)
        g.lineTo(r, h)
        g.arc(0, h, r, 0, -Math.PI / 2, true)
        g.lineTo(0, r)
        g.arc(0, 0, r, Math.PI / 2, 0, true)
        g.closePath()
      } else g.roundRect(1, 1, w - 2, h - 2, Math.min(w, h) * 0.22)
    }
    if (col) {
      g.clearRect(0, 0, w, h)
      path()
      g.fillStyle = bg
      g.fill()
    } else {
      g.fillStyle = '#fff'
      g.fillRect(0, 0, w, h)
    }
    const ink = (c) => (col ? c : '#000')
    const unit = Math.min(w, h)
    if (ring) {
      g.save()
      path()
      g.clip()
      g.lineWidth = unit * 0.05
      g.strokeStyle = col ? shadeHex(bg, -0.16) : '#555'
      if (!col) g.filter = `blur(${Math.max(1, unit * 0.012)}px)`
      g.beginPath()
      if (shape === 'disc') g.ellipse(w / 2, h / 2, w / 2 - unit * 0.09, h / 2 - unit * 0.09, 0, 0, Math.PI * 2)
      else g.roundRect(unit * 0.07, unit * 0.07, w - unit * 0.14, h - unit * 0.14, unit * 0.16)
      g.stroke()
      g.restore()
    }
    const total = lines.reduce((a, l) => a + (l.s ?? 0.3) * h * 1.12, 0)
    let y = h / 2 - total / 2
    g.textBaseline = 'middle'
    g.textAlign = align
    for (const l of lines) {
      const px = (l.s ?? 0.3) * h
      const lh = px * 1.12
      g.font = `${l.w ?? 800} ${px}px ${FONT}`
      let tw = g.measureText(l.t).width
      const maxW = w * (1 - 2 * padX) * (shape === 'disc' ? 0.86 : 1)
      if (tw > maxW) {
        g.font = `${l.w ?? 800} ${px * (maxW / tw)}px ${FONT}`
        tw = maxW
      }
      const x = align === 'left' ? w * padX : w / 2
      g.save()
      if (!col) g.filter = `blur(${Math.max(1, px * 0.05)}px)`
      // a soft lip: lighter below-right, then the pressed letter
      if (col) {
        g.fillStyle = shadeHex(bg, 0.12)
        g.fillText(l.t, x + px * 0.03, y + lh / 2 + px * 0.04)
      }
      g.fillStyle = ink(l.c || fg)
      g.fillText(l.t, x, y + lh / 2)
      g.restore()
      y += lh
      if (rule && l !== lines[lines.length - 1]) {
        g.fillStyle = ink(shadeHex(bg, -0.2))
        g.fillRect(w * 0.15, y - lh * 0.04, w * 0.7, Math.max(2, unit * 0.015))
      }
    }
  }
}

export function shadeHex(hex, k) {
  const c = new THREE.Color(hex)
  const hsl = {}
  c.getHSL(hsl)
  c.setHSL(hsl.h, hsl.s, Math.min(1, Math.max(0, hsl.l + k)))
  return '#' + c.getHexString()
}
