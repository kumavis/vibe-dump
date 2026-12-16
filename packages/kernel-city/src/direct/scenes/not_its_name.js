// Scene 5 — A File Is Not Its Name (DESIGN §5.5; script.json 'not_its_name').
// The Inode Yard at the kernel's fixed lamplit hour. The breather: every line
// is Dee's voice-over (dee_vo), so her mouth never moves here; the pauses are
// authored (scene.lead 7 s, long holds) and the pictures carry them.
//
//   lead (7 s) the yard first: from the floor among the paper houses, looking
//      up the hatched cliff at the lift cages working and the name wires
//      climbing it; a slow tilt up toward the lip. Cut to Dee at the railing
//      up there between the cages of lifts 89 and 137, looking down at it; she
//      narrows her eyes and settles into a think. The camera leaves her and
//      dives alone down the face, over the Concourse, into the yard.
//   Every cue sits on the clause that says it (cl/clEnd: the voicing's clause
//   times, timed.json segs), so the pictures keep to the words on a re-voice.
//   b0 the dive lands in the yard over "A file isn't its name"; cut on "The
//      file is | this house" to a slow dolly along the plaques of row 3; on
//      "It knows the size, the owner" close on the first plate, creeping down
//      from its INODE line to its size and owner; on "and where the data
//      lives" the hidden house's red block tiles by the crane rails, a slow
//      crab along the bed through the hold.
//   b1 high over the yard's south-west: the draft house's roof with its two
//      wires, held (a slow lean in) through "One house can have two"; a first
//      glint off the roof on "wired down to the house"; then the mustard
//      trace runs up Dee's draft.txt wire and the camera tilts up after it to
//      the cliff face over "Or none" and the hold, still moving at the cut.
//   b2 close on the draft house's plaque (links 2, the diagram card top right,
//      its rows on their words: script.json outAt '@1' "its links", '@3'
//      "The house never blinked"): the nickname.txt wire drops slack off the
//      roof on "Our demo took it", the plaque flips 2 -> 1 on "...to one" and
//      the shot holds on it through "The house never blinked"; then out at
//      the lip between the cages of lifts 82 and 87, the trace climbing the
//      remaining wire over the edge, the camera rising after it over the cage
//      tops to finish on the draft.txt signpost on the Heights.
//   b3 the midnight replay, printed in section tint (navy hatching on cream,
//      pink and mustard kept): the cold open's locked-off framing of the
//      nameless house, still on "Midnight"; the crane lowers its hook on "Rota
//      took down", unhooks the gabby.log.1 wire on "the last sign", the plaque
//      flips links 1 -> 0 and takes a pink NO NAME stamp on "Zero links", the
//      house shudders and stands, lit, pages still arriving ("The space never
//      came back"). Dee, in full colour, is a small pinned inset at the
//      railing above (her voice; her mouth shut).
//   b4 back in colour on the same framing: a slow push toward the door that
//      eases over the line, its hold and the tail; on the dread sting at the
//      end of the line, for two frames, a faint pink string flickers at the
//      door and is gone.
//
// Ambient life through the holds: lift cages working the cliff, the kernel
// crane rolling slowly along its rails, Gabby's pages still arriving at
// the nameless house's door, Dee's head following the traffic.
//
// Everything is a pure function of s.t. The section tint and the inset are
// re-renders of this frame's scene (run from scene.onBeforeRender at the start
// of the frame's render, after cast.update), so they hold no state either.
import * as THREE from 'three'
import { E, shot, mixShot, pathShot, drift, phase, lerp, twos, clamp01 } from '../kit.js'
import { LIFTS, Y, Z } from '../../world/city/layout.js'
import { SIGNS } from '../../world/city/signs.js'
import { clauses } from '../../timeline.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const S = (p, at, fov = 40) => shot(V(...p), V(...at), fov)

// Dee at the railing between the cages of lifts 89 and 137
const DEE_AT = [-135.3, 40, -65.9]
const DEE_LOOK = V(-150, 22, -40)
// what catches her eye: the lift-1 cage working down the face, west of her
const DEE_LOOK2 = V(-156, 27, -58)

// the trace's gas amber, and the flip's sparks (brass and gaslight)
const TRACE = '#FFC25A'
const SPARK = ['#FFE7B0', '#FFC25A', '#E8A040'].map((c) => new THREE.Color(c))

const PLAQUE_DRAFT = (n) => `INODE 2883614\n9 · juno\nlinks ${n}`
const PLAQUE_HIDDEN = (n) => `INODE 1835021\n20G · gabby\nlinks ${n}`

export default function notItsName(ctx, s) {
  const { city, at, end, said } = ctx
  const t = s.t
  const dee = ctx.fig('dee')

  // ================================================================ marks
  // cues sit on the clause that says them: cl(k, i, dx) is where clause i of
  // beat k starts in the voicing (clEnd where it ends), so a re-voice keeps
  // them on their words
  const cl = (k, i, dx = 0) => clauseAt(s, k, i, 0) + dx
  const clEnd = (k, i, dx = 0) => clauseAt(s, k, i, 1) + dx
  const tA = at(-1) // scene start: the yard
  const lead = at(0) - tA
  const tDee = tA + lead * 0.44 // cut up to Dee at the railing
  const tLeave = tA + lead * 0.68 // the camera leaves her and dives
  const tB = cl(0, 1, 0.6) // cut to the plaque dolly ("The file is | this house")
  const tB2 = cl(0, 3, -0.25) // close on a plate ("It knows the size, the owner")
  const tB3 = cl(0, 4, -0.2) // the block tiles ("and where the data lives")
  const tTilt = clEnd(1, 2, -0.3) // "One house can have two": the roof held till here, then up the wire
  const tC = at(2) // close on the draft plaque
  const tSlack = cl(2, 2, 0.35) // "Our demo took it..."
  const tFlip = clEnd(2, 2, -0.35) // "...from two to one"
  const tD = Math.min(clEnd(2, 3, 0.35), end(2) - 1.0) // after "The house never blinked": out to the lip and up the remaining wire
  const t3 = at(3) // the midnight replay
  const t4 = at(4) // back in colour

  // ================================================================ staging
  // Dee at the railing all scene, looking down at the yard. In the lead her
  // eye follows the lift-1 cage working down the face, then she narrows her
  // eyes and settles into a think (her voice-over runs; her mouth stays shut).
  {
    const turn = ctx.u(tDee + 0.5, tDee + 1.6, E.inOut) * (1 - ctx.u(tLeave + 0.2, tLeave + 1.4, E.inOut))
    const look = DEE_LOOK.clone().lerp(DEE_LOOK2, turn)
    const think = ctx.u(tDee + 1.2, tLeave + 0.4, E.inOut)
    ctx.stand(dee, DEE_AT, 0.25, { look, lookWeight: 0.8, emote: { neutral: 1 - 0.7 * think, skeptical: 0.7 * think }, pose: { think: 0.85 * think } })
  }
  // lift traffic in the lead: the lift-1 cage (Gabby's) working down, lift 3
  // coming back up; the cages by Dee stay at the top so her frame holds still
  if (t < tB) {
    for (const n of [87, 89, 137]) city.lift(n).set(0)
    city.lift(1).set(ctx.u(tA + 0.3, tA + 5.6, E.inOut))
    city.lift(3).set(1 - ctx.u(tA + 0.9, tA + 5.0, E.inOut))
  }
  // the cages either side of the draft.txt wire wait at the top while the camera rises between them
  if (t >= tD && t < t3) for (const n of [82, 87]) city.lift(n).set(0)
  // the kernel crane rolls slowly up its rails while its trolley creeps along
  // the gantry, in the present (it arrives at its resting spot, where the
  // city's default leaves it, by b3)
  if (t < t3) {
    const cu = ctx.u(tA, t3, E.inOut)
    city.crane.set({ z: lerp(-26, -12, cu), x: lerp(-188, -180, cu), hook: 0.3 + 0.05 * Math.sin(twos(t) * 0.9) })
  }

  // ---- the hard link: draft.txt and nickname.txt both wired to INODE 2883614
  // until the nickname wire drops (b2), then the plaque flips 2 -> 1
  if (t < t3) {
    const slack = ctx.u(tSlack, tSlack + 0.7, E.inOut)
    const gone = ctx.u(tFlip - 0.2, tFlip + 0.5, E.in)
    const nickW = gone >= 1 ? 0 : Math.max(0.004, 1 - slack)
    city.sign('nickname.txt').set({ up: 1 - gone, wire: nickW })
    city.house('draft').set({ plaque: PLAQUE_DRAFT(t < tFlip ? 2 : 1) })
    // the flip: a little spit of brass-bright sparks off the plate's links line
    const pq = city.house('draft').plaquePos
    // (called only inside its window: kit.finish() re-shows a touched prop even
    // when the puff hid itself, which would leave stale dots on screen)
    const pu = phase(t, tFlip - 0.05, tFlip + 0.45)
    if (pu > 0 && pu < 1) ctx.puff('not_its_name.flip', pq.clone().add(V(0.55, -0.32, 0.16)), pu, { r: 0.32, n: 18, rise: 0.18, seed: 3, inks: SPARK })
    // the two names' wires off the draft roof, caught in the gaslight: the
    // nickname wire a thin cream glint (it falls with the city's wire and goes
    // when the sign sinks), Dee's draft.txt wire the gas-amber trace: up to the
    // lip in b1 (leading the tilt), on over the edge to the sign after the flip
    if (t >= at(1) - 0.1) {
      if (nickW > 0.002 && t < tD) {
        const wide = t < at(2)
        ctx.string(wide ? 'not_its_name.nickWide' : 'not_its_name.nick', wireAt(wireRoute(city, 'nickname.txt'), nickW), 1, { r: wide ? 0.07 : 0.04, color: '#EFE2C2', segs: 200, radial: 5 })
      }
      // b1: a first glint off the roof on "wired down to the house", then the
      // trace leads the tilt up the wire after "One house can have two"
      const r0 = ctx.u(cl(1, 1), clEnd(1, 1, 0.4), E.inOut) * 0.05
      const r1 = r0 + ctx.u(tTilt - 0.2, end(1, -0.4), E.inOut) * 0.73
      const r2 = ctx.u(tD + 0.3, tD + 3.0, E.inOut) * 0.22
      // a bold line for the wide tilt, a fine one for the close shots
      const draft = wireRoute(city, 'draft.txt').taut
      if (t < at(2)) ctx.string('not_its_name.traceWide', draft, r1, { r: 0.13, color: TRACE, segs: 220, radial: 6 })
      else ctx.string('not_its_name.trace', draft, r1 + r2, { r: 0.07, color: TRACE, segs: 220, radial: 6 })
    }
  }

  // ---- the nameless house
  const hidden = city.house('gabby.hidden')
  // Gabby's pages keep arriving at the door all scene (her writes still land
  // there, in the present and in the replay)
  {
    const door = hidden.door
    for (let i = 0; i < 3; i++) {
      const per = 1.7
      const ph = (twos(t) + i * (per / 3)) / per
      const u = ph - Math.floor(ph)
      const from = V(-165.5 + i * 0.6, 19.2 + 0.4 * i, -8.6 + 0.3 * i)
      const to = door.clone().add(V(0.15 * i - 0.15, 0.95, -0.2))
      ctx.fly(`not_its_name.page${i}`, from, to, E.inOut(u), { bg: '#FFC2D1', w: 0.34, h: 0.24, arc: 0.7, spin: 0.5, face: 'cam' })
    }
  }
  if (t >= t3 - 0.05) {
    const replay = t < t4
    const tHook = cl(3, 1, 0.05) // the hook comes down on "Rota took down..."
    const tUn = Math.max(tHook + 1.1, clEnd(3, 1, -0.55)) // the crane lets go of the wire ("...the last sign")
    const tOff = Math.max(tUn + 0.8, cl(3, 2, 0.05)) // the plaque flips, the stamp, the shudder ("Zero links")
    if (replay) {
      // the crane comes down onto the ridge, unhooks the wire, rises
      const down = ctx.u(tHook, tHook + 1.0, E.inOut)
      const upk = ctx.u(tUn + 0.15, tUn + 1.1, E.inOut)
      city.crane.set({ x: -173.5, z: -12, hook: lerp(0.08, 0.42, down) - 0.34 * upk })
      // gabby.log.1 is still up (its wire taut to the roof) until the crane lets go
      const sl = ctx.u(tUn, tUn + 0.55, E.inOut)
      const vanish = t > tUn + 0.65
      city.sign('gabby.log.1').set({ up: vanish ? 0 : 1, wire: vanish ? 0 : Math.max(0.004, 1 - sl) })
      const shudder = E.bump(phase(t, tOff, tOff + 0.45)) * 0.1
      hidden.set({ lit: 1, fold: shudder, plaque: PLAQUE_HIDDEN(t < tOff ? 1 : 0) })
    }
    // the pink stamp on the plaque (and left there in the present)
    const sk = ctx.u(tOff + 0.08, tOff + 0.36, E.back)
    if (sk > 0) {
      const m = stamp(ctx)
      // across the plate's lower right corner, hanging off its edge, clear
      // of the 'LINKS 0' line
      m.position.copy(hidden.plaquePos).add(V(0.42, -0.44, 0.11))
      m.rotation.set(0, 0, 0.18)
      const k = lerp(1.9, 1, sk)
      m.scale.set(0.98 * k, 0.38 * k, 1)
      m.material.opacity = clamp01(sk * 3)
    }
    // b4: on the dread sting at the end of the line, for two frames, faintly,
    // a pink string at the door
    const tf = said(4, 0.04)
    if (t >= tf && t < tf + 2 / 30) {
      const d = hidden.door.clone()
      // (the cast's pink, thin and half there)
      const g = ctx.string('not_its_name.ghost', [d.clone().add(V(-0.1, 1.0, 0.2)), d.clone().add(V(0.1, 2.0, 1.3)), d.clone().add(V(0.9, 3.4, 1.9)), d.clone().add(V(3.5, 5.2, 0.8)), d.clone().add(V(7, 6.4, -2))], 1, { r: 0.028, color: '#FF4F7B' })
      g.material.transparent = true
      g.material.opacity = 0.55
    }
  }

  // ---- the section tint (b3) and Dee's inset
  if (t >= t3 && t < t4) {
    const fx = tint(ctx)
    const headP = dee.point('head')
    fx.insetCam.position.set(headP.x + 1.1, headP.y - 0.35, headP.z + 3.6)
    fx.insetCam.lookAt(headP.x + 0.05, headP.y - 0.2, headP.z)
    fx.insetCam.updateMatrixWorld()
    // the inset is pinned on a beat in, top left
    fx.inset.material.uniforms.k.value = E.back(phase(t, t3 + 0.35, t3 + 0.75))
    // the lantern's flicker and the grain, on twos
    const tw = twos(t)
    fx.quad.material.uniforms.flick.value = 1 + 0.022 * Math.sin(tw * 17.3) + 0.014 * Math.sin(tw * 41.9 + 1.3)
    fx.quad.material.uniforms.grainT.value = Math.round(tw * 12) % 101
  }

  // ================================================================ the edit
  // b3's framing, which b4 picks up in colour
  const REPLAY0 = S([-177.5, 17.4, -6.0], [-173.8, 17.3, -10.8], 50)
  const REPLAY1 = S([-177.3, 17.4, -6.4], [-173.8, 17.35, -10.8], 49)
  ctx.edit([
    // lead: the yard first. From the floor among the houses, up the hatched
    // cliff at the lift cages and the name wires climbing it; a slow tilt up
    // toward the lip, still moving at the cut
    [tA, (k) => drift(mixShot(S([-168, 16.2, 0], [-146, 30, -62], 46), S([-167, 17.6, -1.2], [-140, 37.5, -64], 44), k.u(0, k.dur + 1.2, E.inOut)), t, { amp: 0.04 })],
    // lead (cont.): Dee at the railing up there, looking down; a slow drift,
    // then the camera leaves her (backing out over the drop until she is a
    // small figure between the cages), then turns south-west, away from the
    // cliff face, and dives over the Concourse into the yard
    [
      tDee,
      (k) => {
        const lv = tLeave - tDee
        const hold = mixShot(S([-134.9, 42.2, -61.2], [-135.3, 41.15, -65.9], 36), S([-134.9, 42.15, -61.8], [-135.3, 41.15, -65.9], 36), k.u(0, lv + 0.6, E.out))
        if (k.t < lv) return drift(hold, t, { amp: 0.02 })
        return drift(pathShot([hold, S([-135.0, 44.6, -55.0], [-135.4, 40.0, -65.5], 40), S([-139.5, 40.5, -44], [-160, 22, -22], 40), S([-150, 31, -38], [-168, 17, -16], 40), S([-158, 25, -33], [-176, 16, -12], 40)], k.u(lv, k.dur + 0.4, E.glide)), t, { amp: 0.02 })
      },
    ],
    // b0 (cont.): a slow dolly along the plaques of row 3 ("this house: an inode")
    [tB, (k) => mixShot(S([-165.6, 16.35, 1.45], [-173.5, 16.4, -1.0], 40), S([-169.4, 16.5, 1.6], [-177.4, 16.3, -1.2], 40), k.u(0, k.dur + 0.8, E.inOut))],
    // b0 (cont.): "It knows the size, the owner": close on the first plate,
    // a slow creep down from its INODE line to its size and owner
    [tB2, (k) => drift(mixShot(S([-171.4, 16.98, 2.0], [-172.25, 16.76, -0.93], 34), S([-171.65, 16.84, 1.3], [-172.3, 16.66, -0.93], 34), k.u(0, k.dur + 0.4, E.inOut)), t, { amp: 0.01 })],
    // b0 (cont.): "...and where the data lives": the hidden house's block tiles
    // beside the crane rails, red face up in the rain; a slow crab along the
    // bed through the hold
    [tB3, (k) => drift(mixShot(S([-166.9, 18.5, -4.4], [-168.2, 15.1, -14.0], 30), S([-166.5, 18.1, -7.2], [-168.1, 15.05, -17.2], 30), k.u(0, k.dur + 1.0, E.inOut)), t, { amp: 0.03 })],
    // b1: high over the yard's south-west, the draft roof and its two wires
    // held (a slow lean in) through "One house can have two"; then tilt up
    // after the trace to the cliff face over "Or none" and the hold
    [
      at(1),
      (k) => {
        const lt = tTilt - at(1)
        const roof = mixShot(S([-150, 36, 30], [-170, 18.5, 4], 36), S([-151.2, 35.2, 28.2], [-170.2, 18.4, 3.8], 36), k.u(0, lt + 0.6, E.inOut))
        return drift(mixShot(roof, S([-150, 36.4, 29.6], [-147.5, 32.5, -63], 36), k.u(lt, k.dur + 0.3, E.glide)), t, { amp: 0.03 })
      },
    ],
    // b2: close on the draft plaque, house left of the card; a slow creep in
    // that keeps going through the flip and the hold on "links 1"
    [tC, (k) => drift(mixShot(S([-166.4, 17.9, 13.6], [-171.6, 17.75, 4.4], 38), S([-167.1, 17.85, 12.6], [-171.7, 17.7, 4.4], 38), k.u(0, k.dur + 0.5, E.inOut)), t, { amp: 0.03 })],
    // b2 (cont.): at the lip between the cages of lifts 82 and 87, the trace
    // climbing the wire over the edge; rise after it, over the lip, to the
    // draft.txt signpost on the Heights (the camera rises over the cage tops
    // before it crosses their line)
    [tD, (k) => pathShot([S([-145.6, 42.0, -47.0], [-146.1, 39.0, -64], 40), S([-145.4, 50.5, -57.0], [-145.0, 42.0, -80], 38), S([-143.4, 44.2, -80.6], [-144.5, 42.5, -88.5], 36)], k.u(0.1, k.dur + 0.5, E.glide))],
    // b3: the cold open's locked-off framing of the nameless house, in tint
    [t3, (k) => drift(mixShot(REPLAY0, REPLAY1, k.u(0, k.dur, E.linear)), t, { amp: 0.03 })],
    // b4: back in colour on the same framing, then a slow push toward the
    // door over the line, the hold and the tail
    [t4, (k) => drift(mixShot(REPLAY1, S([-176.8, 17.15, -5.1], [-173.6, 16.6, -9.8], 42), k.u(0.2, k.dur + 0.6, E.inOut)), t, { amp: 0.03 })],
  ])
}

// ================================================================ helpers
// Where clause i of beat k starts (edge 0) or ends (edge 1), in absolute
// seconds: the voicing's own clause times (timed.json segs) when the beat has
// them; otherwise the clause's share of the line by words.
function clauseAt(s, k, i, edge) {
  const b = s.scene.beats[k]
  const sg = b.segs?.[i]
  if (sg) return b.t0 + sg[edge]
  const w = clauses(b.say || b.line).map((c) => c.text.split(/\s+/).length)
  const tot = w.reduce((a, n) => a + n, 0) || 1
  const before = w.slice(0, i + edge).reduce((a, n) => a + n, 0)
  return b.t0 + (b.speech * Math.min(before, tot)) / tot
}

// A name wire's own route, the same points signs.js lays it on (post top ->
// over the eaves -> down the wall -> the roof), and its slack shape (the
// same up to the wall's foot, then lying on the yard floor). Returned
// house-first, so a trace grows from the roof up to the sign.
const _routes = new Map()
function wireRoute(city, name) {
  if (_routes.has(name)) return _routes.get(name)
  const gaps = LIFTS.filter((l) => l.group === 'file').map((l) => l.x + 2.7)
  const used = new Map()
  let cxOf = null
  for (const n of Object.keys(SIGNS)) {
    let sg
    try {
      sg = city.sign(n)
    } catch {
      continue
    }
    const spot = sg.pos
    let cx = gaps.reduce((a, b) => (Math.abs(b - spot.x) < Math.abs(a - spot.x) ? b : a))
    const k = used.get(cx) || 0
    used.set(cx, k + 1)
    cx += (k - 1) * 0.32
    if (n === name) cxOf = cx
  }
  const sg = city.sign(name)
  const end = city.house(SIGNS[name].house).roofTop.clone()
  const a = sg.pos.clone().add(V(0.1, 3.25, 0))
  const taut = city.route(a, end, cxOf, { sag: 1 })
  const footI = taut.length - 3
  const slack = taut.slice(0, footI + 1)
  const mid = taut[footI]
  const lie = mid.clone().lerp(end, 0.7)
  lie.y = Y.upper + 0.08
  slack.push(V((mid.x + lie.x) / 2, Y.upper + 0.12, (mid.z + lie.z) / 2))
  slack.push(lie)
  // sampled evenly by arc length (as the city's tube is), the two shapes
  // matched point for point so the wire can fall between them
  const N = 160
  const cT = new THREE.CatmullRomCurve3(taut, false, 'centripetal')
  const cS = new THREE.CatmullRomCurve3(slack, false, 'centripetal')
  const lift = (p) => {
    // keep the highlight proud of the wall's face (and of the pilasters
    // between the tubes) where the route runs down it
    if (p.y < Y.heights - 1.6 && p.y > Y.upper + 1 && p.z > Z.edge - 0.3 && p.z < Z.edge + 0.5) p.z = Z.edge + 0.5
    return p
  }
  const T = []
  const Sl = []
  for (let i = N; i >= 0; i--) {
    T.push(lift(cT.getPointAt(i / N)).add(V(0, 0.02, 0)))
    Sl.push(lift(cS.getPointAt(i / N)).add(V(0, 0.02, 0)))
  }
  const r = { taut: T, slack: Sl }
  _routes.set(name, r)
  return r
}
// the wire's shape for a city wire value (1 taut .. 0 slack), as signs.js morphs it
function wireAt(route, w) {
  const m = 1 - w * w * (3 - 2 * w)
  if (m <= 0) return route.taut
  return route.taut.map((p, i) => p.clone().lerp(route.slack[i], m))
}

// the pink rubber stamp: NO NAME in a ruled box, ink broken like a real
// stamp, struck on a gummed cream docket slip pasted across the plate's
// corner (pink ink straight on the red enamel would not read)
function stamp(ctx) {
  return ctx.prop('not_its_name.stamp', () => {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 200
    const g = c.getContext('2d')
    g.clearRect(0, 0, 512, 200)
    // the slip: cream, a little foxed at the edge, deckled by a fixed scatter
    g.fillStyle = '#EFE4C8'
    g.fillRect(4, 4, 504, 192)
    g.fillStyle = 'rgba(150, 110, 60, 0.18)'
    for (let i = 0; i < 40; i++) {
      const x = (i * 97.3) % 512
      g.fillRect(x, 0, 9, 5)
      g.fillRect((x * 1.7) % 512, 195, 11, 5)
    }
    g.strokeStyle = 'rgba(120, 85, 45, 0.35)'
    g.lineWidth = 3
    g.strokeRect(5, 5, 502, 190)
    g.save()
    g.translate(256, 100)
    g.scale(0.9, 0.9)
    g.translate(-256, -100)
    g.strokeStyle = '#FF4F7B'
    g.fillStyle = '#FF4F7B'
    g.lineWidth = 14
    g.strokeRect(14, 14, 484, 172)
    g.lineWidth = 5
    g.strokeRect(34, 34, 444, 132)
    g.font = '900 92px "Courier New", ui-monospace, monospace'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText('NO NAME', 256, 104)
    g.restore()
    // worn ink: let the slip show through a deterministic scatter of specks
    g.fillStyle = '#EFE4C8'
    for (let i = 0; i < 220; i++) {
      const x = (Math.sin(i * 12.9898) * 43758.5453) % 1
      const y = (Math.sin(i * 78.233) * 12345.678) % 1
      g.beginPath()
      g.arc(24 + Math.abs(x) * 464, 22 + Math.abs(y) * 156, 1.2 + (i % 4) * 0.8, 0, Math.PI * 2)
      g.fill()
    }
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4
    // a paper slip, not a lamp: a shade under white so it does not glow (tone-mapped with the set)
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, color: '#d2c8b4' }))
    m.renderOrder = 4
    return m
  })
}

// ---------------------------------------------------------------- the replay (a lantern slide)
// At the start of the frame's render (after the cast is posed) the scene is
// re-rendered from the film camera into a target, which a full-frame quad,
// drawn last, prints as an old albumen photograph thrown by a magic lantern:
// umber shadows, sepia mids, cream lights, a soft round-cornered gate and a
// faint lamp flicker; only the city's signal red and the cast's pink keep
// their colour (the deleted plate, the stamp). A second render from another
// camera makes Dee's inset, in full colour, in a brass mount.
const TINT_VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`
const TINT_FRAG = /* glsl */ `
uniform sampler2D tSrc;
uniform vec2 res;
uniform float flick;
uniform float grainT;
varying vec2 vUv;
const vec3 UMBER = vec3(0.085, 0.055, 0.035);
const vec3 SEPIA = vec3(0.56, 0.40, 0.25);
const vec3 CREAM = vec3(0.97, 0.90, 0.75);
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec4 s = texture2D(tSrc, vUv);
  vec3 c = s.rgb + (1.0 - s.a) * vec3(0.1, 0.1, 0.12);
  float L = dot(c, vec3(0.2126, 0.7152, 0.0722));
  // the night as a print: open the shadows a little, keep the gas bright
  float l = clamp(pow(L * 1.12, 0.86), 0.0, 1.0);
  vec3 col = l < 0.5 ? mix(UMBER, SEPIA, l * 2.0) : mix(SEPIA, CREAM, (l - 0.5) * 2.0);
  // signal red (the deleted plate) and the cast's pink (the stamp) print in
  // colour; brick is orange-red, so it stays sepia
  // (by purity: the red lamp's wash on the brick is not pure enough to pass)
  float ch = c.r - max(c.g, c.b);
  float redK = smoothstep(0.87, 0.95, ch / max(c.r, 1e-3)) * smoothstep(0.25, 0.4, ch);
  float pinkK = smoothstep(0.05, 0.12, c.b - c.g) * smoothstep(0.25, 0.4, ch);
  col = mix(col, c, max(redK, pinkK) * 0.9);
  // grain (fixed to the frame's time on twos) and the lamp's flicker
  float S = res.y / 1080.0;
  vec2 px = floor(vUv * res / max(S, 0.5) / 1.5);
  col *= (1.0 + (hash(px + grainT) - 0.5) * 0.07) * flick;
  // the lantern gate: a soft rounded rectangle, burnt to umber at the edge
  vec2 q = (vUv - 0.5) * vec2(res.x / res.y, 1.0);
  vec2 hb = vec2(0.5 * res.x / res.y - 0.035, 0.465);
  float rr = 0.09;
  float d = length(max(abs(q) - hb + rr, 0.0)) - rr;
  float gate = 1.0 - smoothstep(-0.07, 0.012, d);
  float vig = 1.0 - 0.35 * smoothstep(0.25, 0.85, length(q));
  col = mix(UMBER * 0.6, col * vig, gate);
  gl_FragColor = vec4(col, 1.0);
}`
const INSET_VERT = /* glsl */ `
uniform vec4 rect; // x0, y0, x1, y1 in clip space
uniform float k;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec2 c = 0.5 * (rect.xy + rect.zw);
  vec2 h = 0.5 * (rect.zw - rect.xy) * k;
  vec2 p = c + h * (uv * 2.0 - 1.0);
  gl_Position = vec4(p, 0.0, 1.0);
}`
const INSET_FRAG = /* glsl */ `
uniform sampler2D tSrc;
uniform vec2 px; // border width in uv
varying vec2 vUv;
void main() {
  vec2 b = min(vUv, 1.0 - vUv);
  // a brass mount: a dark iron edge, a bright brass bevel, a thin shadow line
  if (b.x < px.x || b.y < px.y) { gl_FragColor = vec4(0.10, 0.08, 0.06, 1.0); return; }
  if (b.x < px.x * 3.2 || b.y < px.y * 3.2) {
    float k = min(b.x / px.x, b.y / px.y);
    gl_FragColor = vec4(mix(vec3(0.62, 0.43, 0.18), vec3(0.95, 0.78, 0.42), smoothstep(1.0, 2.4, k)), 1.0);
    return;
  }
  if (b.x < px.x * 3.8 || b.y < px.y * 3.8) { gl_FragColor = vec4(0.12, 0.08, 0.05, 1.0); return; }
  vec4 s = texture2D(tSrc, vUv);
  gl_FragColor = vec4(s.rgb + (1.0 - s.a) * vec3(0.1, 0.1, 0.12), 1.0);
}`
// inset: top left, 4:3, as fractions of the frame
const INSET = { x0: 0.035, top: 0.95, w: 0.24 }

function makeTarget() {
  const rt = new THREE.WebGLRenderTarget(2, 2, { samples: 4, type: THREE.UnsignedByteType, colorSpace: THREE.SRGBColorSpace, depthBuffer: true })
  // like post.js: treated as the screen (materials tone-map and encode), stored raw
  rt.isXRRenderTarget = true
  rt.texture.internalFormat = 'RGBA8'
  rt.texture.generateMipmaps = false
  rt.texture.minFilter = rt.texture.magFilter = THREE.LinearFilter
  return rt
}

function tint(ctx) {
  return ctx.prop('not_its_name.tint', () => {
    const rt = makeTarget()
    const rtIn = makeTarget()
    const quadMat = new THREE.ShaderMaterial({
      vertexShader: TINT_VERT,
      fragmentShader: TINT_FRAG,
      uniforms: { tSrc: { value: rt.texture }, res: { value: new THREE.Vector2(2, 2) }, flick: { value: 1 }, grainT: { value: 0 } },
      depthTest: false,
      depthWrite: false,
      transparent: true,
      toneMapped: false,
    })
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), quadMat)
    quad.frustumCulled = false
    quad.renderOrder = 1e6
    const insetMat = new THREE.ShaderMaterial({
      vertexShader: INSET_VERT,
      fragmentShader: INSET_FRAG,
      uniforms: { tSrc: { value: rtIn.texture }, rect: { value: new THREE.Vector4() }, k: { value: 1 }, px: { value: new THREE.Vector2() } },
      depthTest: false,
      depthWrite: false,
      transparent: true,
      toneMapped: false,
    })
    const inset = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 1), insetMat)
    inset.frustumCulled = false
    inset.renderOrder = 1e6 + 1
    const root = new THREE.Group()
    root.add(quad, inset)
    const insetCam = new THREE.PerspectiveCamera(30, 4 / 3, 0.1, 600)
    const size = new THREE.Vector2()
    // The re-renders run from the scene's own onBeforeRender, i.e. at the very
    // start of the film camera's render and before three sets up that render's
    // lights and lists, so they are plain sequential renders (a render nested
    // inside another's object list shares light-uniform state across depths
    // and leaks it between frames). By then the cast is posed for this frame.
    const scene = ctx.scene
    const filmCam = ctx.camera
    const prevHook = scene.onBeforeRender
    let busy = false
    // the film render itself would be covered by the quad: skip drawing the
    // scene in it (restored once the quad has drawn, or on the next render)
    const hidden = []
    const restore = () => {
      for (const c of hidden) c.visible = true
      hidden.length = 0
    }
    quad.onAfterRender = restore
    scene.onBeforeRender = function (renderer, sc, camera, target) {
      prevHook?.call(this, renderer, sc, camera, target)
      if (busy) return
      restore()
      if (camera !== filmCam || !root.visible) return
      busy = true
      renderer.getDrawingBufferSize(size)
      const W = Math.max(2, size.x)
      const H = Math.max(2, size.y)
      if (rt.width !== W || rt.height !== H) rt.setSize(W, H)
      quadMat.uniforms.res.value.set(W, H)
      // the inset rectangle (clip space), 4:3
      const iw = INSET.w
      const ih = (iw * W * 0.75) / H
      const x0 = INSET.x0
      const yTop = INSET.top
      insetMat.uniforms.rect.value.set(x0 * 2 - 1, (yTop - ih) * 2 - 1, (x0 + iw) * 2 - 1, yTop * 2 - 1)
      const iW = Math.max(2, Math.round(iw * W))
      const iH = Math.max(2, Math.round(ih * H))
      if (rtIn.width !== iW || rtIn.height !== iH) rtIn.setSize(iW, iH)
      insetMat.uniforms.px.value.set(2.5 / iW, 2.5 / iH)
      insetCam.aspect = iW / iH
      insetCam.updateProjectionMatrix()
      const prev = renderer.getRenderTarget()
      root.visible = false
      renderer.setRenderTarget(rt)
      renderer.clear()
      renderer.render(sc, camera)
      if (inset.material.uniforms.k.value > 0.001) {
        renderer.setRenderTarget(rtIn)
        renderer.clear()
        // the shadow map the replay render just drew holds for this frame
        // (the moon's frustum follows focusShadow, not the camera): reuse it
        // instead of drawing the city into it a second time
        const sm = renderer.shadowMap
        const au = sm.autoUpdate
        sm.autoUpdate = false
        sm.needsUpdate = false
        renderer.render(sc, insetCam)
        sm.autoUpdate = au
      }
      root.visible = true
      renderer.setRenderTarget(prev)
      // put back the camera-dependent uniforms (outline width, fog reach)
      prevHook?.call(this, renderer, sc, camera, prev)
      for (const c of sc.children) {
        if (c === ctx.propsRoot || !c.visible) continue
        c.visible = false
        hidden.push(c)
      }
      busy = false
    }
    return { root, quad, inset, insetCam }
  })
}
