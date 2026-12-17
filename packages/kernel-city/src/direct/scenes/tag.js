// Scene 9 — Tag: "Case Closed" (DESIGN §5.9; script.json 'tag'). 18:40, dusk,
// rain back on, the gas lit (sky.js 'dusk'). Dee's office on Terminal Row,
// then the Clock Tower.
//
// Framing in the clockwork city: the lead is a low wide from the street corner
// with the iron gas lamp by her door lit in frame, the brass '$' and plate, the
// navy ENQUIRIES front; the b3 window shot puts the gilt 'D. · ENQUIRY AGENT'
// over her; the pull keeps west of x 78 (the office hides the dusk sun's glint
// on the wet flags beyond it) and ends on the tower with its band in view.
//
// Cues sit on the clauses of each beat's voice take (timed.json segs: the
// line's ' | ' and ' || ' pause marks split it into clauses; cs(k, i) and
// ce(k, i) below are where clause i of beat k starts and ends), so they move
// with the words if a line is re-voiced or re-timed.
//
//   lead (2.5 s) Outside, low from the street corner south-west of her door,
//      in the rain: the lamps, the '$' on its bracket, her blinds, and Rota on the
//      step writing in his rulebook, three-quarter to us; he turns square to
//      her door as the lead runs out. A slow drift in.
//   b0 Rota  "New rule. | After every sweep, I send Gabby the hang-up. ||
//      No more ghosts."  Cut inside just before the page lifts: Rota in Dee's
//      doorway; the page lifts off and pins up as the card (overlay), the
//      whole file cat'd out at once under "After every sweep..." (no outAt:
//      cat doesn't pause mid-file); his pinwheel spins again on "No more
//      ghosts." Medium on Rota, a slow push over the whole beat.
//   -- Dee runs strace on his test sweep: a mini-Dee forks in front of her
//      (cut on the fork, in Rota's last word, "ghosts"), the exec shimmer
//      stencils 'strace' on its cap, and it unfolds into a fresh Tracy.
//      logrotate runs as root (rename in /var/log, kill(1312, SIGHUP)), so
//      this is sudo strace: the mini is a sudo child and wears '#', and so
//      does the Tracy it becomes; Dee keeps her '$'.
//   b1 Tracy "Hi! I'm Tracy. Have we met?"  Over Dee's shoulder, easing in
//      to a close on Tracy offering his hand; his clip line runs to Rota, who
//      sweeps the step in traced stop-start jerks behind him.
//   b2 Dee  "Every time."  Reverse, from the window side: nearly square on
//      her face for the line (thrown back over her shoulder), then the camera
//      arcs round her as she turns to the window, to a close on her
//      half-smile, creeping in through the hold; behind her Tracy goes back
//      to the door, finishes his tape and exits in a puff (his process ends);
//      her waiting cursor comes back.
//   b3 dee_vo  "Case closed. | The rain came back. || Deleting a file only
//      takes down a name. || The space waits for the last name, | and the
//      last hand."  Cut to the street side of her blinds and hold on Dee
//      behind the slats (her mouth shut: it's her voice-over) through "Case
//      closed. The rain came back." (she lifts her eyes to the rain on the
//      glass). In the pause the pull back begins, past the '$' to her sign,
//      and settles on the lit window and the gilt 'D. · ENQUIRY AGENT' as
//      "a name" is said; a breath, then the crane rises over the wet roofs
//      and Library Lane on "The space waits..." and comes down to the Clock
//      Tower under "It's all in my history:".
//   b4 dee_vo  "It's all in my history: | every command, every case. || Like
//      that paper ring on the drum, | sooner or later it writes over
//      everything."  A held look down at the tower, easing in, through
//      "every command, every case."; in the pause, cut to a close on the band
//      at the print head for "Like that paper ring on the drum"; parked a
//      beat, the head then prints a dmesg line (pinned here) at its own speed
//      through "...on the drum, | sooner or later it writes over everything",
//      lapping the band, the newest text over the oldest, as "everything"
//      lands; the push runs until the title plate wipes on (overlay; the plate
//      covers the tail).
import * as THREE from 'three'
import { E, shot, mixShot, drift, phase, faceTo, lerpAngle, clamp01 } from '../kit.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const S = (p, at, fov = 40) => shot(V(...p), V(...at), fov)

// ---------------------------------------------------------------- blocking (world metres)
// Dee's office: x 71.5..80.5, z -97..-90, floor y 40; door in the west wall
// at z -91.9, the blind window in the south wall (x 73.7..78.3).
const ROTA_AT = V(70.75, 40, -91.85) // on the step outside the door
const DEE_AT = V(74.0, 40, -92.45) // inside, facing the door
const TRACY_AT = V(72.85, 40, -91.95) // between them, where the mini forks
// the mini is cheated toward the lens so its '#' chest badge reads; Tracy
// unfolds from that angle and turns square to Dee as he grows
const MINI_CHEAT = 0.8
const TRACY_EXIT = [V(72.85, 40, -91.95), V(72.35, 40, -91.75)] // back toward the door

// Tracy's tape: strace -f on Rota's test sweep, the new postrotate at the end
const TAPE = [
  'rename("/var/log/gabby.log", "/var/log/gabby.log.1") = 0',
  'openat(AT_FDCWD, "/var/log/gabby.log", O_WRONLY|O_CREAT, 0640) = 3',
  '[pid  4243] kill(1312, SIGHUP)        = 0',
  '+++ exited with 0 +++',
].join('\n')

// a camera from a position, a heading (0 = looking south, +Z) and a pitch
const aim = (p, yaw, pitch, fov) => ({
  p: p.clone(),
  at: p.clone().add(V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))),
  fov,
  roll: 0,
})
// 1-D Catmull-Rom through values at uniform knots, u 0..1
function cr(vals, u) {
  const n = vals.length - 1
  const x = clamp01(u) * n
  const i = Math.min(n - 1, Math.floor(x))
  const f = x - i
  const p0 = vals[Math.max(0, i - 1)]
  const p1 = vals[i]
  const p2 = vals[i + 1]
  const p3 = vals[Math.min(n, i + 2)]
  return 0.5 * (2 * p1 + (-p0 + p2) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (-p0 + 3 * p1 - 3 * p2 + p3) * f * f * f)
}
// b2: close on Dee from the window side, inside, the blinds just behind the lens
const DEE_CLOSE = aim(V(75.6, 41.7, -90.6), -2.25, -0.07, 34)
// b3: a hard cut to the far side of the same blinds (the camera never passes
// through the slats or the wall), then the long pull back: keys of
// [position, yaw, pitch, fov]
const PULL = [
  [V(75.7, 41.8, -86.6), -3.07, 0.02, 39], // outside in the rain, square on her window: Dee through the slats, the gilt 'D. · ENQUIRY AGENT' over her
  [V(77.4, 45.2, -79.4), -2.9, -0.12, 44], // backing off: her lit window, the '$', the sign (kept west of x 78 so the office hides the dusk glint on the wet flags beyond)
  [V(70.5, 59, -74.5), -1.0, -0.45, 42], // up and over, swinging south-west over the lane
  [V(60, 50.5, -66), -0.59, -0.56, 38], // over Library Lane: down to the Clock Tower, its band lapping the tower below
]
const ROTA_SHOT = S([74.6, 41.3, -90.55], [70.9, 41.3, -92.45], 36)
// lead: the street corner south-west of her door, in the rain
const EXT_A = S([65.2, 41.45, -85.75], [71.3, 42.5, -91.8], 43)
const EXT_B = S([65.9, 41.4, -86.45], [71.1, 42.4, -91.9], 40)
// b2: the creep in on her half-smile
const DEE_CLOSE_IN = aim(V(75.4, 41.66, -90.72), -2.25, -0.07, 32)
// b2 opens nearly square on her face for "Every time." (from the window's
// west end, inside), then arcs round her as she turns to the window, ending on
// DEE_CLOSE with the door and Tracy's exit over her right shoulder
const DEE_HEAD = V(74.0, 41.5, -92.45)
function deeArc(a, b) {
  const th = -0.32 + (0.713 + 0.32) * a // bearing of the camera from her
  const r = 2.02 + (2.45 - 2.02) * a
  const p = V(DEE_HEAD.x + Math.sin(th) * r, 41.64 + 0.06 * a, DEE_HEAD.z + Math.cos(th) * r)
  const end = mixShot(DEE_CLOSE, DEE_CLOSE_IN, b)
  const s0 = { p, at: DEE_HEAD.clone().add(V(0, -0.02, 0)), fov: 33, roll: 0 }
  return a < 1 ? mixShot(s0, DEE_CLOSE, E.inOut(Math.max(0, a * 1.4 - 0.4))) : end
}
// the pull's knots: u = 1/3 is PULL[1] (her lit window and sign), 2/3 is
// PULL[2] (up over the lane) and 1 is PULL[3] (down on the tower)
const KEY_SIGN = 1 / 3
// the figures in her office are dropped once the pull has risen over the roofs
// (just past PULL[2]: the camera looks south-west, away from the office)
const OFFICE_GONE = 0.67
// the tower hold: how far the camera eases on toward the tower (metres), and
// how much it narrows (degrees of fov)
const TOWER_PUSH = 4
const TOWER_ZOOM = 4
// the print head's typing speed (ring.js CPS), for the b4 print's length
const PRINT_CPS = 24
const PULL_P = new THREE.CatmullRomCurve3(
  PULL.map((k) => k[0]),
  false,
  'centripetal',
)
function pullShot(u) {
  const p = PULL_P.getPoint(clamp01(u))
  return aim(p, cr(PULL.map((k) => k[1]), u), cr(PULL.map((k) => k[2]), u), cr(PULL.map((k) => k[3]), u))
}

export default function tag(ctx, s) {
  const { at, said, end } = ctx
  const t = s.t
  const dee = ctx.fig('dee')
  const tracy = ctx.fig('tracy')
  const rota = ctx.fig('rota')

  // clause i of beat k (its take's segs): where it starts / ends, + dx. A
  // beat voiced as one clause has no segs: its whole line is clause 0.
  const seg = (k, i) => {
    const b = s.scene.beats[k]
    const g = b.segs?.[i]
    return g ? [b.t0 + g[0], b.t0 + g[1]] : [b.t0, b.t0 + b.speech]
  }
  const cs = (k, i, dx = 0) => seg(k, i)[0] + dx
  const ce = (k, i, dx = 0) => seg(k, i)[1] + dx

  // ---- marks
  const tFork = said(0, -0.3) // Dee runs strace in Rota's last word
  const tExec = tFork + 0.4
  const tUnfold = tExec + 0.38
  const tBorn = tUnfold + 0.4
  const tGo = said(1, 0.05) // Tracy turns back to his work
  const tPuff = end(2, -0.05) // ...and his process ends
  const tGone = tPuff + 0.5
  const tIn = at(0, -0.4) // cut inside, just before the page lifts
  // b3/b4, the pull back from her window to the tower, in three moves:
  //   hold on Dee behind the slats through "Case closed. | The rain came back."
  //   ease back to her lit window and sign, landing on "...takes down a name."
  //   a breath there, then the crane up over the roofs from "The space waits
  //   for the last name, | and the last hand." down to the tower, settling
  //   under "It's all in my history:"
  const tPull = ce(3, 1, 0.15)
  const tSign = ce(3, 2, -0.1)
  const tRise = cs(3, 3, -0.3)
  const tTower = cs(4, 1)
  // ...and easing on in toward the tower through "every command, every
  // case." (it starts before the crane has settled, so the move never stops);
  // in the pause after it, the cut to the band for "Like that paper ring on
  // the drum"
  const tEase = ce(4, 0, -0.8)
  const tBand = cs(4, 2, -0.15) // with the caption's page turn (timeline PAGE_LEAD)
  const pullU = (x) =>
    x < tPull ? 0
      : x < tSign ? KEY_SIGN * E.inOut(phase(x, tPull, tSign))
        : x < tRise ? KEY_SIGN
          : KEY_SIGN + (1 - KEY_SIGN) * E.inOut(phase(x, tRise, tTower))
  // the title plate: wiped on 0.2 s after b4's line (overlay.js, kind 'title')
  const tPlate = said(4, 0.2)
  // seen through her blinds until the pull-back rises over the roofs
  const inOffice = t < at(3) || pullU(t) < OFFICE_GONE

  // ================================================================ staging
  if (inOffice) {
    ctx.shadowAt('dee.office', 9)

    // ---- Rota: writing at the door (b0), then the test sweep (b1-b2)
    const sweeping = t >= tFork
    // his pinwheel spins up again on "No more ghosts." (b0's last clause)
    const spin = sweeping ? 1 : ctx.u(cs(0, 2), ce(0, 2, -0.2), E.inOut)
    if (!sweeping) {
      // lead: he writes under the lamp, three-quarter to the street, then
      // turns square to her door as he speaks up
      const turn = ctx.u(at(-1, 1.2), at(0, -0.5), E.inOut)
      ctx.stand(rota, ROTA_AT, lerpAngle(-0.25, Math.PI / 2 + 0.15, turn), {
        pose: 'write',
        rulebook: true,
        broom: 'none',
        spin,
        look: [ROTA_AT.x + 0.5, 40.95, ROTA_AT.z + 0.1],
        lookWeight: (s.speaking === 'rota' ? 0.35 : 0.8) * turn,
      })
    } else {
      // traced: he moves in stop-start bursts (cast.jerk)
      const jt = ctx.cast.jerk(t)
      ctx.set(rota, { t: jt, pos: ROTA_AT.clone().add(V(-0.25, 0, 0.1)), facing: 0.25, pose: 'sweep', broom: 'sweep', spin: 1, emote: 'determined' })
    }

    // ---- the page lifting off his book (b0): it flies at the lens as the card pins
    if (t < at(0, 0.5)) {
      const book = rota.point('hand.l').add(V(0.1, 0.12, 0.05))
      const c = ROTA_SHOT
      const fw = c.at.clone().sub(c.p).normalize()
      const rt = fw.clone().cross(V(0, 1, 0)).normalize()
      const lens = c.p.clone().addScaledVector(fw, 0.9).addScaledVector(rt, 0.32).add(V(0, 0.2, 0))
      ctx.fly('tag.page', book, lens, ctx.u(at(0, -0.25), at(0, 0.25), E.in), { arc: 0.25, spin: 0.15, w: 0.17, h: 0.23, text: '', bg: '#FBF7EE' })
    }

    // ---- Dee: listening (her waiting cursor up), the handshake, the half-smile
    let deeFace = faceTo(DEE_AT, ROTA_AT)
    let deeO = { pose: 'idle', emote: 'neutral', cursor: t < tFork - 0.1 || t >= tGone }
    if (t >= tFork && t < tGo) deeFace = faceTo(DEE_AT, TRACY_AT)
    if (t >= ctx.frac(1, 0.75) && t < tGo + 0.3) deeO.pose = 'offer' // the handshake
    if (t >= said(1, -0.2)) {
      // b2: the handshake done, she half turns away toward her desk and says
      // "Every time." back over her shoulder; then the half-smile
      const tu = ctx.u(said(1, -0.2), at(2, 0.2), E.inOut)
      deeFace = lerpAngle(faceTo(DEE_AT, TRACY_AT), 0.65, tu)
      const back = t < said(2, 0.15)
      // (the half-smile goes to the west end of her window, where the b2
      // camera's arc lands, so it reads three-quarter to us)
      deeO = { ...deeO, emote: 'smug', look: back ? V(72.3, 41.0, -91.75) : V(75.3, 41.55, -90.3), lookWeight: back ? 0.9 : 0.6 }
    }
    if (t >= at(3, -0.3)) {
      // b3: she turns to the rain on her window
      const tu = ctx.u(at(3, -0.3), at(3, 0.6), E.inOut)
      deeFace = lerpAngle(0.65, 0.15, tu)
      // ...and lifts her eyes to it on "The rain came back."
      const up = ctx.u(cs(3, 1, -0.2), ce(3, 1), E.inOut)
      deeO = { ...deeO, emote: 'smug', look: V(75.6, 41.7 + 0.9 * up, -88), lookWeight: 0.7 }
    }
    ctx.stand(dee, DEE_AT, deeFace, deeO)

    // ---- the strace mini: fork, exec, and it unfolds into Tracy
    if (t >= tFork && t < tUnfold + 0.12) {
      const mini = ctx.extra('mini', 'tag.strace')
      const mFace = faceTo(TRACY_AT, DEE_AT) - MINI_CHEAT
      if (t < tExec) {
        const u = phase(t, tFork, tExec)
        mini.exec(null)
        ctx.set(mini, { pos: TRACY_AT, facing: mFace, root: true, scale: 0.35 + 0.65 * E.back(u), puff: Math.min(0.99, 0.1 + u * 0.9), emote: 'surprised' })
      } else {
        const u = phase(t, tExec, tUnfold)
        mini.exec(u > 0.45 ? 'strace' : null)
        ctx.set(mini, { root: true, pos: TRACY_AT, facing: mFace, shimmer: Math.max(0.01, Math.min(0.99, u)), emote: 'determined', talk: s.speaking === 'tracy' ? s.talk : 0 })
      }
    }
    if (t >= tUnfold && t < tGone) {
      const u = phase(t, tUnfold, tBorn)
      const going = t >= tGo
      const tape = clamp01(phase(t, tBorn, tPuff))
      const o = {
        root: true, // sudo strace: traced under root, so the '#' carries over from the mini
        clipTo: rota.point('chest'),
        tape: 0.15 + 0.85 * tape,
        tapeText: TAPE,
        pose: going ? 'notebook' : t >= tBorn + 0.15 ? 'offer' : 'idle',
        emote: going ? 'happy' : u < 1 ? 'surprised' : undefined,
        scale: 0.69 + 0.31 * E.back(u),
        shimmer: u > 0 && u < 1 ? 1 - u : 0,
        look: going ? null : dee.point('head'),
        lookWeight: 0.7,
      }
      if (t >= tPuff) {
        const pu = phase(t, tPuff, tGone)
        o.puff = Math.max(0.01, Math.min(0.99, pu))
        o.scale = 1 - 0.7 * E.in(pu)
      }
      const toDee = faceTo(TRACY_AT, DEE_AT)
      if (!going) ctx.stand(tracy, TRACY_AT, lerpAngle(toDee - MINI_CHEAT, toDee, E.inOut(clamp01(u))), o)
      else ctx.walk(tracy, TRACY_EXIT, tGo + 0.1, tGo + 0.9, { ...o, face1: faceTo(TRACY_EXIT[1], ROTA_AT) })
    }
  }

  // ================================================================ the edit
  ctx.edit([
    // lead: outside in the rain at dusk, from the street corner south-west of
    // her door: the lamp, the '$' on its bracket, her lit blinds, and Rota on
    // the step writing in his rulebook. A slow drift in.
    [at(-1), (k) => drift(mixShot(EXT_A, EXT_B, k.u(0, k.dur + 0.4, E.inOut)), t, { amp: 0.04 })],
    // b0: medium on Rota in the doorway (cut inside just before the page
    // lifts); a slow push that runs the whole beat
    [tIn, (k) => drift(mixShot(ROTA_SHOT, S([74.3, 41.3, -90.7], [70.9, 41.3, -92.45], 34), k.u(0, k.dur, E.inOut)), t, { amp: 0.03 })],
    // the fork: over Dee's shoulder, the mini pops up in front of her and
    // unfolds into Tracy; the camera eases in to a close on him
    [tFork, (k) => mixShot(S([74.95, 41.3, -91.2], [72.8, 40.8, -92.3], 38), S([74.95, 41.28, -91.05], [72.75, 41.0, -92.35], 34), k.u(0.3, k.dur, E.glide))],
    // b2: close on Dee by the window; a slow creep in through her half-smile
    // and the hold (Tracy exits behind her)
    [said(1), (k) => drift(deeArc(k.u(0.6, 1.5, E.inOut), k.u(1.5, k.dur, E.inOut)), t, { amp: 0.02 })],
    // b3: cut to the street side of her blinds; Dee behind the slats, then the
    // pull back in three moves (pullU above), down to the Clock Tower; there
    // it eases on toward the tower under "every command, every case."
    [at(3), () => {
      const u = pullU(t)
      const c = pullShot(u)
      if (t >= tEase) {
        const fw = c.at.clone().sub(c.p).normalize()
        const v = E.inOut(phase(t, tEase, tBand + 0.4))
        c.p.addScaledVector(fw, TOWER_PUSH * v)
        c.at.addScaledVector(fw, TOWER_PUSH * v)
        c.fov -= TOWER_ZOOM * v
      }
      return drift(c, t, { amp: 0.02 })
    }],
    // b4, on "Like that paper ring on the drum": close on the band at the
    // print head; the newest line laps the band on "everything"; the push
    // runs until the title plate
    [tBand, (k) => mixShot(S([44.2, 26.9, -22.5], [41.3, 26.1, -32.0], 30), S([43.4, 26.7, -24.6], [41.4, 26.1, -32.0], 30), k.u(0, tPlate - tBand + 0.3, E.inOut))],
  ])

  // ================================================================ the band
  // The ring buffer prints its own schedule; this pins its b4 print to the
  // line so the close always sees a line lapping the band, and keeps it
  // there (no second print starting under the title plate's wipe). It prints
  // at the head's own speed, finishing (the lap) as "everything" lands; the
  // ~110-character line takes ~4.6 s, so it starts about a second into "Like
  // that paper ring on the drum" (never sooner than 0.6 s after the cut), the
  // head parked at the line's start until then.
  const ring = ctx.city.ringBuffer
  if (ring && t >= at(4)) {
    const mine = ring.lines.filter((l) => l.si === s.scene.index)
    const l = mine.find((x) => /perf: interrupt/.test(x.text)) || mine[mine.length - 1]
    if (l) {
      const t1 = said(4, -0.15)
      const t0 = Math.max(tBand + 0.6, t1 - l.text.length / PRINT_CPS)
      ring.set(l.text, phase(t, t0, t1))
    }
  }
}
