// _template — copy me to sets/<your-id>.js, change `id` and `title`, then build your scene.
// (Files starting with _ are not listed as sets, but this one still loads by explicit id:
//  node tools/film.mjs --set-test _template   ·   podcast.html?clip=01-cold-open&set=_template)
//
// A minimal but complete set: a floor, a curved backdrop with a warm glow pool, a stone plinth for
// YI, two oil lamps in frame, embers rising (the animated element), flames that lean when a host
// shouts, its own default look, one extra named shot and a camera safe volume.
// Coordinates: mm, Y up, the hosts stand around x = −390 (DING) and x = +600 (YI) facing +Z;
// the camera lives on the +Z side. See "Building a set" in ../README.md.
import { THREE, adder, environment, contactShadows, glowCard, oilLamp, riser, lightRig, stageMetrics, materials, particles, flicker } from '../set-kit.js'

export default {
  id: '_template',
  title: 'Template: dark hall, glow pool, two lamps, embers',

  // The default look (used unless the direction asks for another). Fields not given come from
  // LOOKS.studio — the reference lighting. Extra fields of your own (here `embers`) are carried
  // through look keyframes and blends, so a direction can animate them too.
  look: {
    exposure: 0.9, bg: '#0b0806', fogNear: 1.4, fogFar: 6,
    key: '#ffd9b0', keyI: 4.6, keySoft: 6, fill: '#c3cbd6', fillI: 0.8, rim: '#f2d2a8', rimI: 3.4,
    lamp: '#ffae58', lampI: 1.3, flicker: 0.25, wallGlow: '#b0561c', wallGlowI: 0.7,
    wall: '#1d1510', floor: '#120e0b', lacquer: '#2a2420', trim: '#5a4a3a',
    vignette: 0.45, embers: 1,
  },

  // Staging: change where the hosts stand. Receives the engine's default
  // { ding: { x, y, z, yaw°, height }, yi: {…}, riser, daisH } and returns any part of it.
  // Here YI keeps its default height (on our stone plinth); DING moves back a little.
  staging: (s) => ({ ding: { z: s.ding.z - 40 } }),

  // Extra named shots (or re-aimed standard ones), as ad hoc framings in world mm.
  shots: (L) => ({
    'lamp-left': { target: [L.ding.extentL - 250, 520, L.ding.base.z - 300], azimuth: 25, elevation: 8, w: 1400, h: 800, fov: 32 },
  }),

  // The camera never leaves this box (it is pulled toward its subject instead) — keeps the
  // standard shots from poking through your walls. Optional.
  safe: (L) => ({ min: [-6000, -100, L.ding.base.z - 1300], max: [6000, 5000, 9000] }),

  build({ renderer, scene, root, layout }) {
    scene.environment = environment(renderer)
    const d = layout.ding, y = layout.yi
    const { span, cx, aim, R } = stageMetrics(layout)
    const add = adder(root)
    const mat = { floor: materials.matte('#120e0b', 0.95, 0.2), wall: materials.matte('#1d1510', 0.98, 0.15), stone: materials.matte('#2a2420', 0.85, 0.3) }

    // floor at y = 0 (the hosts' ground), and a curved backdrop behind them
    const floor = add(new THREE.PlaneGeometry(40000, 40000), mat.floor, 0, 0, 0, false)
    floor.rotation.x = -Math.PI / 2
    const backZ = Math.min(d.base.z, y.base.z) - 1500
    const back = add(new THREE.CylinderGeometry(4200, 4200, 6000, 48, 1, true, Math.PI * 0.75, Math.PI * 0.5), mat.wall, cx, 3000, backZ + 4200, false)
    back.material.side = THREE.BackSide
    // YI's plinth: a plain stone block exactly as tall as the default riser
    if (layout.riser > 1) riser(root, y, layout.riser, { lacquer: mat.stone, trim: mat.stone, add })
    const contacts = contactShadows(root, layout)
    const glow = glowCard(root, { w: span * 2.6, h: span * 1.6, x: cx, y: d.H * 0.8, z: backZ + 700 }) // in front of the curve

    // two practicals in frame, left and right of the hosts
    const lamps = [-1, 1].map((side, k) => oilLamp(root, { x: cx + side * span * 0.72, z: d.base.z - 350, seed: 5 + k * 4, add }))

    // the animated element: embers drifting up through the light (pure function of t)
    const embers = particles(root, { n: 160, seed: 'template-embers', box: { min: [cx - span, 0, backZ + 300], max: [cx + span, 2400, d.base.z + 200] }, size: 30, speed: 160, drift: 60 })

    // the standard key / fill / rim / accent / ambient rig, aimed at the hosts
    const rig = lightRig(scene, renderer, root, { aim, R, span })

    return {
      contacts, // hidden hosts take their contact shadow with them
      update(t, { look: L, level }) {
        const fl = rig.apply(L, t) // exposure, background, fog, key/fill/rim/accent/ambient
        mat.floor.color.set(L.floor)
        mat.wall.color.set(L.wall)
        glow.set(L.wallGlow, L.wallGlowI * flicker(t, 3, 0.15) * (1 + (fl - 1) * 0.8))
        // flames lean away from whoever is loud (DING is screen-left)
        const lean = 0.6 * (level.ding - level.yi)
        for (const l of lamps) l.update(L, t, { lean })
        embers.update(t, { wind: 0.3 * level.ding })
        embers.mat.opacity = 0.85 * (L.embers ?? 1)
      },
      dispose() {},
    }
  },
}
