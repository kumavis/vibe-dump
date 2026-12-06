// studio — "a podcast studio in the ancestral temple at Yin" (the default set).
// A black-lacquer dais with cinnabar trim, a riser for YI, a rammed-earth back
// wall between red timber posts, a warm light pool on the wall, a hanging jade
// bi disc, two oil lamps in frame and a pair of broadcast microphones.
// Its look is LOOKS.studio in ../looks.js — the reference lighting for every set.
//
// NOTE: approved clips are rendered on this set. Changing anything here (even
// the order things are created in) changes their pixels.
import { THREE, adder, environment, radialTexture, contactShadows, glowCard, oilLamp, microphones, riser, lightRig, stageMetrics, materials } from '../set-kit.js'

export default {
  id: 'studio',
  title: 'Podcast studio in the ancestral temple',
  // look: undefined → LOOKS.studio. staging: undefined → the engine's default staging.

  build({ renderer, scene, root, layout, options = {} }) {
    scene.environment = environment(renderer)
    const d = layout.ding, y = layout.yi
    const { span, cx, aim, R } = stageMetrics(layout)

    // materials whose colour the look drives
    const mat = {
      floor: materials.matte('#14110e', 0.95, 0.2),
      wall: materials.matte('#211a14', 0.98, 0.15),
      lacquer: materials.lacquer('#0d0b0a'),
      trim: materials.cinnabar('#7a1d12'),
      post: materials.matte('#4a140c', 0.6, 0.3),
    }
    const add = adder(root)

    // floor & wall
    const floor = add(new THREE.PlaneGeometry(40000, 40000), mat.floor, 0, -layout.daisH, 0, false)
    floor.rotation.x = -Math.PI / 2
    const wallZ = Math.min(d.base.z, y.base.z) - 1700
    add(new THREE.PlaneGeometry(16000, 7000), mat.wall, cx, 3500 - layout.daisH, wallZ, false)
    // timber posts
    for (const k of [-2, -1, 1, 2]) {
      const p = add(new THREE.CylinderGeometry(70, 80, 7000, 20), mat.post, cx + k * span * 0.62, 3500 - layout.daisH, wallZ + 160)
      p.castShadow = false
    }
    // a dark lintel beam
    add(new THREE.BoxGeometry(16000, 160, 220), mat.post, cx, 2500, wallZ + 180, false)

    // dais: black lacquer slab with a cinnabar band
    const DW = span * 1.55, DD = Math.max(d.D, y.D) * 2.6, DH = layout.daisH
    const daisZ = (d.base.z + y.base.z) / 2 - DD * 0.12
    add(new THREE.BoxGeometry(DW, DH, DD), mat.lacquer, cx, -DH / 2, daisZ)
    add(new THREE.BoxGeometry(DW + 8, 22, DD + 8), mat.trim, cx, -34, daisZ)
    // riser for YI
    if (layout.riser > 1) riser(root, y, layout.riser, { lacquer: mat.lacquer, trim: mat.trim, add })

    const contacts = contactShadows(root, layout)
    // the warm wash on the wall behind (a light pool)
    const wash = glowCard(root, { w: span * 2.4, h: span * 1.5, x: cx, y: d.H * 0.75, z: wallZ + 5 })

    // a hanging jade bi disc, centred high behind the hosts
    const biR = span * 0.16
    const bi = add(new THREE.TorusGeometry(biR * 0.68, biR * 0.32, 24, 64), materials.jade(), cx + span * 0.02, d.H * 1.22, wallZ + 400)
    bi.scale.z = 0.12
    const cord = add(new THREE.CylinderGeometry(4, 4, 2600, 6), mat.post, bi.position.x, bi.position.y + biR + 1300, bi.position.z, false)
    cord.castShadow = false

    // oil lamps: bronze dou stands with a flame, at both ends of the dais
    const bronzeDark = materials.bronze()
    const lamps = [-1, 1].map((side) => oilLamp(root, { x: cx + side * DW * 0.44, z: daisZ - DD * 0.22, seed: side > 0 ? 3 : 7, material: bronzeDark, add }))

    if (options.mics !== false) microphones(root, layout)
    const rig = lightRig(scene, renderer, root, { aim, R, span })
    void radialTexture

    return {
      contacts,
      update(t, { look: L }) {
        const fl = rig.apply(L, t)
        mat.floor.color.set(L.floor)
        mat.wall.color.set(L.wall)
        mat.lacquer.color.set(L.lacquer)
        mat.trim.color.set(L.trim)
        wash.set(L.wallGlow, L.wallGlowI * (1 + (fl - 1) * 0.8))
        for (const l of lamps) l.update(L, t)
      },
    }
  },
}
