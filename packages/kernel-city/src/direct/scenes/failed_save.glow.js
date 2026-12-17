// Scene-local gaslight for the failed save: soft additive glows (no real
// lights, so the frame's light count, and with it every lit material's
// shader, stays the same as the rest of the film).
//
//   glowSprite(ctx, key, { at, r, color, k })  a round halo that faces the lens
//   glowCard(ctx, key, { at, w, h, ry, color, k })  a flat radial wash (a lit
//     wall behind a figure), turned ry about Y
//
// Both are ctx.prop()s, so they exist only on frames that call them.
import * as THREE from 'three'

let _tex = null
function radial() {
  if (_tex) return _tex
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  gr.addColorStop(0, 'rgba(255,255,255,1)')
  gr.addColorStop(0.18, 'rgba(255,255,255,0.55)')
  gr.addColorStop(0.5, 'rgba(255,255,255,0.16)')
  gr.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = gr
  g.fillRect(0, 0, 128, 128)
  _tex = new THREE.CanvasTexture(c)
  _tex.colorSpace = THREE.SRGBColorSpace
  return _tex
}

const addMat = () =>
  new THREE.MeshBasicMaterial({ map: radial(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, side: THREE.DoubleSide })

export function glowSprite(ctx, key, { at, r = 0.5, color = '#ffb46a', k = 1 }) {
  const s = ctx.prop(`failed_save.glow:${key}`, () => {
    const m = new THREE.SpriteMaterial({ map: radial(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })
    const sp = new THREE.Sprite(m)
    sp.renderOrder = 4
    return sp
  })
  s.position.copy(at)
  s.scale.set(r * 2, r * 2, 1)
  s.material.color.set(color).multiplyScalar(k)
  s.visible = k > 0
  return s
}

export function glowCard(ctx, key, { at, w = 2, h = 1.5, ry = 0, color = '#ffb46a', k = 1 }) {
  const m = ctx.prop(`failed_save.wash:${key}`, () => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), addMat())
    mesh.renderOrder = 2
    return mesh
  })
  m.position.copy(at)
  m.rotation.set(0, ry, 0)
  m.scale.set(w, h, 1)
  m.material.color.set(color).multiplyScalar(k)
  m.visible = k > 0
  return m
}

// a plain box prop (an apple box, a step) in one colour
export function block(ctx, key, { at, w, h, d, color = '#5a3a22', ry = 0 }) {
  const m = ctx.prop(`failed_save.block:${key}`, () => new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color, roughness: 0.8 })))
  m.position.set(at.x, at.y + h / 2, at.z)
  m.rotation.set(0, ry, 0)
  m.scale.set(w, h, d)
  return m
}
