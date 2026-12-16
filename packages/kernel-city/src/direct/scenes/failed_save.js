// Scene 2 — The failed save, 09:20, overcast, light rain (DESIGN §5.2;
// script.json 'failed_save').
//
// Cues sit on the clauses of each beat's voice take (timed.json segs: the
// line's ' | ' and ' || ' pause marks split it into clauses; cs(k, i) and
// ce(k, i) below are where clause i of beat k starts and ends), so they move
// with the words if a line is re-voiced or re-timed.
//
//   lead (1.25 s) the house on Writers' Walk in the rain; the camera dollies
//      in to her lamplit window, where Odette is still writing
//   b0 "Four months on chapter twelve! || I pressed save, | sent my pages
//      down the lift, | and it came back with this."
//      A  through her study window: she stops writing, looks the pages over
//         fondly and gathers them into her arms ("Four months...")
//      B  Library Lane, following: she hurries to the lift-1 gate through the
//         pause and steps into the cage ("I pressed save,"); the cage sinks
//         out of frame ("sent my pages down the lift, and it came...")
//      C  on "back": close on the ticket in her hand at the top of the lift,
//         pink "-1 / errno 28" ("with this."); the music stops dead, a page
//         slips out from under her arm, her quill wilts through the hold
//   b1 (Dee V.O., diagram card: its rows draw as they're said) the cutaway:
//      the foot of lift 1 — the camera drops to Odette under the ext4 gauge
//         (FREE: 0); the operator looks up at it and shakes his head ("The
//         kernel stamped her ticket:"), stamps it "-28" ("minus
//         twenty-eight."); she turns back to the cage ("Minus means no.") and
//         the camera rides the shaft up with her through the pause
//      the concierge's booth — a slow push ("Up top, the concierge who books
//         her rides"); the reverse, over his cap onto her face, as his stamp
//         comes down ("stamped it again:") and the ticket turns "-1 / errno
//         28" ("minus one, error twenty-eight."); back on him, he touches
//         his cap ("Politer.")
//      Library Lane in the rain — Odette trudging away from the booth toward
//         the lens, ticket in hand, quill drooping ("Same news."), a glance
//         down at it through the hold
//   b2 (Dee V.O.) Writers' Walk: low, in front of her, Dee walks in under the
//      lamps through the rain, her cursor blinking by her shoulder ("That's
//      where I came in, | out of the drizzle."), arrives under the street
//      lamp and looks to Odette off frame left ("Dee Shell,"); the lens
//      creeps in on her ("the program behind your terminal's prompt.") and
//      she tips her hat ("You type. | I run."). Her mouth stays shut: it's
//      her voice-over.
//   b3 (Dee) two-shot: Odette hands over the ticket; Dee, foreground, reads
//      it held beside her chin ("Error 28. | No space left on device."),
//      lowers it and looks up to Odette ("The filesystem says it's full."),
//      pockets it and turns to go ("Let's read its books.")
//
// Kernel staff never come up: the operator stays at the foot. Odette crosses
// only by lift 1 (write). Hand-held tickets are paper inserts at the hand,
// sized to read at 720p (the figure's own 0.26 m ticket doesn't).
import * as THREE from 'three'
import { E, shot, mixShot, drift, phase, lerp, twos, faceTo, lerpAngle, RIDE_FACE } from '../kit.js'
import { PAL } from '../../world/cast/common.js'
import { glowSprite, glowCard, block } from './failed_save.glow.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const S = (p, at, fov = 40) => shot(V(...p), V(...at), fov)

// ---- Odette's study (house front at z -86.3; window x -86.8..-83.8)
const DESK_MARK = V(-84.75, 40, -87.95)
// the banker's lamp's shade (heights.js odette house) and the back wall behind her
const STUDY_LAMP = V(-86.2, 41.2, -87.45)
const STUDY_WASH = V(-85.4, 41.5, -89.6)
// ---- Library Lane at lift 1 (x -159.6): the gate, the gangplank, the cage
const LANE_PATH = [
  [-159.95, 40, -69.8],
  [-159.5, 40, -66.2],
  [-159.4, 40, -64.25],
  [-158.98, 40, -62.45], // the rider's spot (RIDE_OFF)
]
const TOP_MARK = V(-159.5, 40, -65.75) // just off the gangplank, back on the lane
// ---- the foot of lift 1 (y 15), under the ext4 gauge (x -159, z -55.5)
const FOOT_ODETTE = V(-158.75, 15, -58.7)
const FOOT_OP = V(-157.05, 15, -58.1)
const GAUGE = V(-159, 17.8, -55.3)
// ---- the concierge booth (counter at x -156.9, z -68)
const BOOTH_ODETTE = V(-157.75, 40, -66.75)
const BOOTH_CONC = V(-156.75, 40, -68.95)
// he works the window from a low step: his shoulders and stamp clear the
// counter while his cap stays under the brass grille (from the booth lens)
const CONC_STEP = 0.12
const CONC_AT = BOOTH_CONC.clone().add(V(0, CONC_STEP, 0))
// the restamp's insert: the reverse, over the concierge's cap from the back
// of the booth (same side of the line as the booth lens) onto her face and
// the ticket at the window
const INSERT_CAM = V(-156.05, 42.85, -69.7)
const INSERT_AT = V(-157.5, 41.0, -67.2)
// ---- "Same news.": from the booth east along the lane, toward the lens
const TRUDGE = [
  [-157.75, 40, -66.75],
  [-156.9, 40, -66.15],
  [-153.2, 40, -65.85],
]
// on the lane's sea side, clear of lift 3's booth (x -152.4..-150.6, z -68.7..-67.3)
const TRUDGE_CAM = V(-150.5, 41.3, -65.25)
// ---- Writers' Walk: Odette's door and the street lamp (post at -79.4, -84.7)
const DOOR_ODETTE = V(-81.75, 40, -85.05)
const DEE_PATH = [
  [-74.6, 40, -80.95],
  [-77.9, 40, -82.65],
  [-80.0, 40, -83.85],
]
const DEE_MARK = V(-80.0, 40, -83.85)
const ODETTE_HEAD = DOOR_ODETTE.clone().add(V(0, 1.3, 0))
// out of frame right, passing in front of the street lamp's post (-79.4, -84.7)
const DEE_EXIT = V(-77.6, 40, -82.45)
// b2: a low lens in front of her mark, a little south so Odette at her door
// stays just off frame left
const B2_CAM = V(-83.35, 40.75, -82.45)
const B2_END = V(-83.05, 40.85, -82.6)
// b3: the two-shot swung round to her lens side: Dee three-quarter in the
// right foreground, Odette at her door behind at left
const B3_CAM = V(-81.6, 41.5, -81.95)
const B3_AT = V(-80.7, 41.2, -84.6)
// screen-left and toward-the-lens in the b3 frame (to hold the ticket clear
// of her mouth and of the caption)
const B3_DIR = B3_AT.clone().sub(B3_CAM).setY(0).normalize()
const B3_LEFT = V(B3_DIR.z, 0, -B3_DIR.x)
// Dee's body in b3 while she talks to Odette: three-quarter to the lens, her
// head turned to Odette (Odette herself is at about -2.17)
const F_TALK = -1.25

const T_WRITE = 'write\n8192'
const T_KERNEL = '-28'
const T_LIBC = '-1\nerrno 28'

export default function failedSave(ctx, s) {
  const { city, at, said } = ctx
  const t = s.t
  // clause i of beat k (its take's segs): where it starts / ends, + dx. A
  // beat voiced as one clause has no segs: its whole line is clause 0.
  const seg = (k, i) => {
    const b = s.scene.beats[k]
    const g = b.segs?.[i]
    return g ? [b.t0 + g[0], b.t0 + g[1]] : [b.t0, b.t0 + b.speech]
  }
  const cs = (k, i, dx = 0) => seg(k, i)[0] + dx
  const ce = (k, i, dx = 0) => seg(k, i)[1] + dx
  const A_END = ce(0, 0, 0.05) // as "Four months on chapter twelve!" ends
  const odette = ctx.fig('odette')
  const dee = ctx.fig('dee')
  const L1 = city.lift(1)
  // make the pooled extras in a fixed order whichever frame is drawn first
  // (cast.extra seeds a figure by creation order; see openProblems)
  ctx.extra('operator', 'lift1')
  ctx.extra('concierge', 1)

  // a ticket held in a hand: a paper insert just in front of the hand,
  // turned to the camera; flutters on twos
  const ticket = (key, fig, text, { w = 0.36, h = 0.23, lift = 0.1, toward = 0.12 } = {}) => {
    const hp = fig.point('hand.r')
    const f = fig.root.rotation.y
    const p = hp.add(V(Math.sin(f) * toward, lift, Math.cos(f) * toward))
    const ink = text.trim().startsWith('-') ? PAL.pink : PAL.navy
    const roll = 0.05 * Math.sin(twos(t) * 5.1) - 0.06
    return ctx.paper(`failed_save.${key}`, { at: p, text, ink, w, h, face: 'cam', roll })
  }

  // the concierge's oak step behind the counter
  const concStep = () => block(ctx, 'step', { at: BOOTH_CONC, w: 0.75, h: CONC_STEP, d: 0.55, color: '#4a2e1c' })

  // midway between a figure's hands
  const handsOf = (fig) => fig.point('hand.l').add(fig.point('hand.r')).multiplyScalar(0.5)

  // the study's gas: the banker's lamp under the window and the warm wash it
  // throws on the back wall, so the window reads lamplit from the rainy street
  if (t < A_END) {
    glowSprite(ctx, 'lamp', { at: STUDY_LAMP, r: 0.55, color: '#ffb060', k: 0.9 })
    glowCard(ctx, 'study', { at: STUDY_WASH, w: 3.6, h: 2.6, color: '#ff9a48', k: 0.42 })
  }

  // ================================================================ b0
  // b0's clauses: 0 "Four months on chapter twelve!" || 1 "I pressed save," |
  // 2 "sent my pages down the lift," | 3 "and it came back with this."
  // on "back" (a little over a third into clause 3): the ticket, on "with this."
  const B_END = lerp(cs(0, 3), ce(0, 3), 0.38)
  const STOP = said(0) // the stop sting, as "this" ends
  if (t < at(1)) {
    if (t < A_END) {
      // A: at the desk under the lamp, still writing when we arrive; she stops,
      // looks the pages over and gathers them up into her arms
      const g = ctx.u(at(0, 0.55), at(0, 1.35), E.inOut)
      const writing = 1 - ctx.u(at(0, -0.35), at(0, 0.1), E.inOut)
      // she stands on a step behind the desk (an apple box: her hands clear the desk top)
      ctx.stand(odette, DESK_MARK.clone().add(V(0, 0.36, 0)), lerp(0.15, -0.35, ctx.u(at(0, 1.35), at(0, 1.95), E.inOut)), {
        pose: { type: 1 - g, carry: g },
        pages: g > 0.35,
        quill: 0.1 * writing,
        emote: writing > 0.5 ? 'neutral' : 'happy',
        look: g < 0.5 ? ['odette.desk.top', 0.2 * writing, 0, 0] : null,
        lookWeight: 0.7,
      })
    } else if (t < B_END) {
      // B: along Library Lane to the lift-1 gate through the pause, into the
      // cage as "I pressed save," ends; it sinks out of frame on "sent my
      // pages down the lift," and is still going down at the cut
      const walkT1 = ce(0, 1, 0.3)
      ctx.walk(odette, LANE_PATH, at(0, 1.1), walkT1, { keepY: true, pose: 'carry', emote: 'determined', face1: RIDE_FACE })
      const u = 0.62 * E.in(phase(t, cs(0, 2, 0.15), B_END + 0.3))
      ctx.cage(1, u)
      if (t >= walkT1) odette.root.position.y = L1.cagePos(u).y + 0.1
      ctx.stand(ctx.extra('concierge', 1), CONC_AT, Math.PI * 0.85, { pose: 'idle' })
      concStep()
    } else {
      // C: back at the top with the answer. The stop sting: a page slips from
      // under her arm and the quill wilts; she looks from the ticket to the
      // floor through the hold
      ctx.cage(1, 0)
      const wilt = ctx.u(STOP - 0.1, at(1, -0.2), E.out)
      const slip = 0.05 + 0.05 * Math.sin(twos(t) * 11.0) + 0.04 * Math.sin(twos(t) * 6.3 + 1) + 0.22 * ctx.u(STOP, STOP + 0.7, E.cubicOut)
      const down = ctx.u(STOP + 0.3, STOP + 0.9, E.inOut)
      const posed = (look, lookWeight) =>
        ctx.stand(odette, TOP_MARK, Math.PI + 0.32, {
          pose: 'offer',
          pages: true,
          stamp: T_KERNEL,
          scatter: slip,
          quill: 0.3 + 0.5 * wilt,
          emote: down > 0.5 ? 'sad' : 'worried',
          look,
          lookWeight,
        })
      const ahead = TOP_MARK.clone().add(V(-0.3 * Math.sin(0.32), 0.95, -0.35))
      posed(ahead, 0.55)
      // then down at the ticket in her hand (posed twice: the hand is where
      // this frame's pose put it)
      if (down > 0) posed(odette.point('hand.r').lerp(ahead, 1 - down), 0.55 + 0.3 * down)
      ticket('ticketC', odette, T_LIBC, { w: 0.3, h: 0.19, lift: 0.06, toward: 0.06 })
      ctx.stand(ctx.extra('concierge', 1), CONC_AT, Math.PI * 0.85, { pose: 'idle' })
      concStep()
    }
  }

  // ================================================================ b1: the cutaway
  // b1's clauses: 0 "The kernel stamped her ticket:" | 1 "minus twenty-eight."
  // | 2 "Minus means no." || 3 "Up top, the concierge who books her rides" |
  // 4 "stamped it again:" | 5 "minus one, error twenty-eight." || 6 "Politer."
  // | 7 "Same news." | hold
  const K = at(1)
  const STRIKE1 = cs(1, 1, -0.03) // the stamp lands on "minus twenty-eight"
  // she turns back into the cage on "Minus means no.", rides up through the
  // pause, and the cut to the booth lands just before "Up top"
  const RIDE = [ce(1, 2, -0.55), cs(1, 3, -0.05)]
  const STRIKE2 = lerp(ce(1, 4), cs(1, 5), 0.45) // in the breath before "minus one,"
  const INSERT = [ce(1, 4, -0.85), ce(1, 5, -0.6)] // the reverse insert over his cap
  const POLITE = cs(1, 6, -0.1) // the cap touched for "Politer."
  const TRUDGE_CUT = cs(1, 7, -0.18) // just before "Same news."
  if (ctx.within(at(1), at(2))) {
    const op = ctx.extra('operator', 'lift1')
    const conc = ctx.extra('concierge', 1)
    concStep()
    // the operator, through "The kernel stamped her ticket:": a long look
    // up at the gauge, a slow shake of the head, the stamp raised; it comes
    // down on "minus twenty-eight"
    const c0 = ce(1, 0) - K
    const lookUp = ctx.env(K + 0.12 * c0, K + 0.65 * c0, 0.3)
    const shake = ctx.within(K + 0.73 * c0, STRIKE1 - 0.45) ? 0.7 * Math.sin(twos(t) * 14) : 0
    const st = E.bump(phase(t, STRIKE1 - 0.35, STRIKE1 + 0.3))
    ctx.stand(op, FOOT_OP, faceTo(FOOT_OP, FOOT_ODETTE), {
      pose: t > K + 0.7 * c0 && t < STRIKE1 + 0.5 ? 'stamp' : 'idle',
      stamp: st,
      look: lookUp > 0.05 ? GAUGE : shake ? FOOT_ODETTE.clone().add(V(0.35, 1.25, shake)) : null,
      lookWeight: lookUp > 0.05 ? lookUp : 1,
      emote: t > K + 0.3 ? 'skeptical' : 'neutral',
    })
    // the concierge behind the counter: restamps the ticket, then touches his
    // cap ("Politer."), and watches her go
    const st2 = E.bump(phase(t, STRIKE2 - 0.35, STRIKE2 + 0.3))
    const cap = ctx.env(POLITE, POLITE + 1.1, 0.3)
    const stampPose = t > STRIKE2 - 0.6 && t < STRIKE2 + 0.6
    ctx.stand(conc, CONC_AT, lerpAngle(faceTo(BOOTH_CONC, BOOTH_ODETTE), faceTo(BOOTH_CONC, V(...TRUDGE[2])), ctx.u(TRUDGE_CUT, TRUDGE_CUT + 1.2, E.inOut)), {
      pose: stampPose ? 'stamp' : cap > 0 ? { tiphat: cap } : 'idle',
      stamp: st2,
      emote: cap > 0.2 || t > TRUDGE_CUT ? 'happy' : 'neutral',
    })

    const tk = t < STRIKE1 ? T_WRITE : t < STRIKE2 ? T_KERNEL : T_LIBC
    if (t < RIDE[0] - 0.35) {
      // at the foot: out of the cage, the ticket offered to the operator
      L1.set(1)
      const back = phase(t, RIDE[0] - 0.75, RIDE[0] - 0.35)
      const pos = FOOT_ODETTE.clone().lerp(ctx.rider(1, 1), E.inOut(back))
      // she looks down at the stamped ticket through "minus twenty-eight.",
      // then back up at him on "Minus means no." (posed twice: the hand is
      // where this frame's pose put it)
      const reads = ctx.env(STRIKE1 + 0.2, ce(1, 1, 0.45), 0.3)
      const foot = (look, lookWeight) =>
        ctx.set(odette, {
          pos,
          facing: lerpAngle(faceTo(FOOT_ODETTE, FOOT_OP), RIDE_FACE, E.inOut(phase(t, RIDE[0] - 0.9, RIDE[0] - 0.5))),
          pose: 'offer',
          pages: true,
          stamp: t > STRIKE1 ? T_KERNEL : null,
          emote: t > ce(1, 1) ? 'sad' : t > STRIKE1 ? 'surprised' : 'neutral',
          look,
          lookWeight,
        })
      const atOp = t < STRIKE1 + 0.3 || (t > ce(1, 1, 0.45) && t < RIDE[0] - 0.9)
      foot(atOp ? op.point('head') : null, 1)
      if (reads > 0) foot(odette.point('hand.r').add(V(0, 0.1, 0)), 0.8 * reads)
      ticket('ticket1', odette, tk, { w: 0.46, h: 0.29, lift: 0.12 })
    } else if (t < RIDE[1] - 0.1) {
      // the ride back up, the ticket held out at the cage's east bars
      const rr = ctx.ride(odette, 1, RIDE[0] - 0.35, RIDE[1], 'up', { facing: 1.45, pose: 'offer', pages: true, stamp: T_KERNEL, emote: 'worried' })
      if (!rr) ctx.stand(odette, ctx.rider(1, 1), 1.45, { pose: 'offer', pages: true, stamp: T_KERNEL, emote: 'worried' })
      ticket('ticket1', odette, tk, { lift: 0.08, toward: 0.1 })
    } else if (t < TRUDGE_CUT) {
      // the top (after the cut: she has crossed to the booth): the ticket
      // over the counter, restamped
      L1.set(0)
      ctx.stand(odette, BOOTH_ODETTE, faceTo(BOOTH_ODETTE, BOOTH_CONC) + 0.3, {
        // she keeps it up at the window through the insert, so the restamp reads
        pose: t < Math.max(STRIKE2 + 0.25, INSERT[1]) ? 'offer' : { offer: 0.6 },
        pages: true,
        stamp: T_KERNEL,
        quill: 0.3 * ctx.u(STRIKE2, STRIKE2 + 0.8, E.out),
        emote: t > STRIKE2 ? 'sad' : 'worried',
        look: conc.point('head'),
      })
      // held up to the window, clear of her head from the booth lens (and,
      // in the insert, clear of the counter's edge)
      const ins = ctx.within(INSERT[0], INSERT[1])
      ticket('ticket1', odette, tk, { w: 0.42, h: 0.27, lift: ins ? 0.48 : 0.3, toward: ins ? 0.24 : 0.12 })
    } else {
      // "Same news.": she trudges away from the booth along the lane in the
      // rain, toward the lens, the ticket held low; a slow walk that runs
      // through the pause
      L1.set(0)
      const trudge = (look, lookWeight) =>
        ctx.walk(odette, TRUDGE, TRUDGE_CUT - 0.2, at(2, 0.4), {
          keepY: true,
          pose: { carry: 0.55, offer: 0.45 },
          pages: true,
          stamp: T_KERNEL,
          quill: 0.75,
          emote: 'sad',
          look,
          lookWeight,
        })
      trudge(null, 0)
      // a glance down at the ticket in the middle of the walk (posed twice:
      // the hand is where this frame's walk put it)
      const glance = ctx.env(said(1, 0.1), said(1, 1.4), 0.35)
      if (glance > 0) trudge(odette.point('hand.r').add(V(0, -0.1, 0)), glance)
      ticket('ticket1', odette, T_LIBC, { w: 0.34, h: 0.22, lift: 0.08, toward: 0.14 })
    }
  }

  // ================================================================ b2-b3: Writers' Walk
  // b2's clauses: 0 "That's where I came in," | 1 "out of the drizzle." ||
  // 2 "Dee Shell," | 3 "the program behind your terminal's prompt." ||
  // 4 "You type." | 5 "I run."
  // b3's: 0 "Error twenty-eight." | 1 "No space left on device." || 2 "The
  // filesystem says it's full." | 3 "Let's read its books."
  const HAND = at(3, 0.05) // the ticket changes hands
  // b3: reading through clause 1; lowered and looking up to Odette for
  // clause 2; pocketed as she turns to go on clause 3
  const READ = [at(3, 0.3), at(3, 0.8), ce(3, 1, 0.13), ce(3, 1, 0.63)]
  const GO = cs(3, 3, -0.25)
  if (t >= at(2)) {
    ctx.cage(1, 0)
    // she walks in through "That's where I came in, out of the drizzle." and
    // arrives under the lamp just before "Dee Shell,"
    const deeT0 = at(2, -0.45)
    const deeT1 = cs(2, 2, -0.2)
    const tip = ctx.env(cs(2, 4, -0.1), said(2, -0.1), 0.35) // "You type. I run."
    if (t < at(3)) {
      ctx.walk(dee, DEE_PATH, deeT0, deeT1, {
        keepY: true,
        // three-quarter to the lens: her body splits the difference, her head
        // (look) turns the rest of the way to Odette off frame left
        face1: lerpAngle(faceTo(DEE_MARK, DOOR_ODETTE), faceTo(DEE_MARK, B2_END), 0.55),
        pose: tip > 0 ? { tiphat: tip } : 'idle',
        cursor: true,
        emote: tip > 0.3 ? 'happy' : 'determined',
        look: t > cs(2, 2, 0.2) ? ODETTE_HEAD : null,
        lookWeight: 0.7,
      })
    } else {
      // b3: reads it ("Error 28. No space left on device."), looks up at
      // Odette ("The filesystem says it's full."), pockets it and turns to go
      // ("Let's read its books."), a couple of steps toward the lane
      const read = ctx.u(READ[0], READ[1], E.inOut) * (1 - ctx.u(READ[2], READ[3], E.inOut))
      const go = ctx.u(GO, GO + 0.55, E.inOut)
      // she takes the ticket three-quarter to the lens; reading, she turns
      // further toward the light (and the lens); to go, she turns through the
      // lens side to the lane
      const face = go > 0 ? lerp(F_TALK, faceTo(DEE_MARK, DEE_EXIT), go) : lerpAngle(F_TALK, -0.8, read)
      ctx.walk(dee, [DEE_MARK, DEE_EXIT], GO + 0.55, GO + 2.25, {
        keepY: true,
        face0: face,
        pose: go < 1 ? { notebook: (0.6 + 0.4 * read) * (1 - go), idle: go } : 'idle',
        notebook: 0,
        emote: s.speaking === 'dee' ? undefined : 'determined',
        look: go > 0.5 ? null : read > 0.5 ? DEE_MARK.clone().add(V(Math.sin(face) * 0.45, 1.1, Math.cos(face) * 0.45)) : ODETTE_HEAD,
        // to Odette only part-way: her eyes do the rest, her face stays to the lens
        lookWeight: read > 0.5 ? 0.8 : 0.45,
      })
    }
    // Odette at her door clutching her stamped pages (set after Dee: she
    // looks at Dee's head this frame); she turns to Dee as Dee nears the lamp
    const offer = ctx.env(at(3, -0.65), at(3, 0.45), 0.3)
    const turn = cs(2, 1, 0.5)
    ctx.stand(odette, DOOR_ODETTE, lerpAngle(0.7, faceTo(DOOR_ODETTE, DEE_MARK), ctx.u(turn, turn + 1.4, E.inOut)), {
      pose: { carry: 1 - offer, offer },
      pages: true,
      stamp: T_KERNEL,
      quill: 0.45,
      emote: s.speaking === 'odette' ? 'chatty' : t > at(3, 1) ? 'worried' : 'sad',
      look: t > turn + 0.2 ? dee.point('head') : null,
      lookWeight: 0.8,
    })
    // the ticket: in Odette's hand, then Dee's: held up beside her chin to
    // read (clear of her mouth and the caption), lowered, pocketed as she turns
    if (t < HAND) ticket('ticketD', odette, T_LIBC, { w: 0.3, h: 0.19 })
    else if (t < GO + 0.3) {
      const r = phase(t, HAND, HAND + 0.35)
      const held = ctx.P(handsOf(dee)).add(V(0, 0.3, 0))
      const reading = dee.point('head').add(V(0, -0.3, 0)).addScaledVector(B3_LEFT, 0.55).addScaledVector(B3_DIR, -0.25)
      const read = ctx.u(READ[0], READ[1], E.inOut) * (1 - ctx.u(READ[2], READ[3], E.inOut))
      const p = held.lerp(reading, read).lerp(odette.point('hand.r').add(V(0, 0.1, 0)), 1 - E.inOut(r))
      ctx.paper('failed_save.ticketD', { at: p, text: T_LIBC, ink: PAL.pink, w: 0.3, h: 0.19, face: 'cam', roll: 0.03 * Math.sin(twos(t) * 4.3) })
    }
  }

  // ================================================================ the edit
  const booth = () =>
    drift(mixShot(S([-156.1, 42.8, -61.4], [-156.75, 41.35, -67.6], 35), S([-156.25, 42.7, -62.3], [-156.8, 41.4, -67.6], 34), ctx.u(RIDE[1] - 0.1, TRUDGE_CUT, E.inOut)), t, { amp: 0.02 })
  ctx.edit([
    // lead + b0 A: from the street, the house in the rain; a slow dolly in to
    // her lamplit window
    [
      at(-1),
      (k) => {
        const a = S([-83.25, 41.3, -79.3], [-84.9, 41.45, -87.9], 36)
        const b = S([-84.6, 41.8, -83.3], [-84.85, 41.25, -87.9], 32)
        return drift(mixShot(a, b, k.u(0, k.dur + 0.4, E.inOut)), t, { amp: 0.03 })
      },
    ],
    // b0 B: following her along Library Lane through the lift-1 gate; the
    // cage takes her down
    [
      A_END,
      (k) => {
        const o = odette.root.position
        const a = S([-160.9, 41.75, -74.2], [-159.6, 40.9, -66.0], 38)
        const b = S([-160.5, 41.95, -70.4], [-159.4, 40.4, -62.4], 38)
        const m = mixShot(a, b, k.u(0, k.dur, E.inOut))
        m.at.lerp(V(o.x, Math.max(o.y, 38.5) + 0.9, o.z), 0.5)
        return m
      },
    ],
    // b0 C: close on the ticket at the top of the lift; a slow push through
    // the stop and the hold
    [
      B_END,
      (k) => {
        const h = TOP_MARK
        // her whole head over the ticket, the ticket clear of the caption
        return drift(mixShot(S([h.x + 0.85, 41.5, h.z - 2.75], [h.x + 0.1, 41.12, h.z - 0.3], 36), S([h.x + 0.65, 41.45, h.z - 2.35], [h.x + 0.1, 41.1, h.z - 0.3], 38), k.u(0, k.dur, E.inOut)), t, { amp: 0.02 })
      },
    ],
    // b1: the cutaway in section — the camera sinks to the foot through "The
    // kernel stamped her ticket:", settling as the stamp comes down; a slow
    // push in through "Minus means no.", then it rides the shaft up with the
    // cage ...
    [
      at(1),
      (k) => {
        const drop = mixShot(S([-156.6, 19.4, -50.2], [-158.2, 17.7, -58.0], 40), S([-156.6, 16.5, -50.2], [-158.2, 16.75, -58.0], 40), k.u(0, STRIKE1 - K - 0.3, E.inOut))
        drop.p.lerp(drop.at, 0.14 * k.u(STRIKE1 - K - 0.5, RIDE[0] - K, E.inOut))
        const c = L1.cagePos()
        const ride = { p: V(c.x + 5.2, c.y + 1.9, -59.4), at: V(c.x + 0.5, c.y + 1.35, -61.9), fov: 36, roll: 0 }
        const t0 = RIDE[0] - K
        if (k.t < t0) return drift(drop, t, { amp: 0.02 })
        return mixShot(drop, ride, k.u(t0 - 0.1, t0 + 0.45))
      },
    ],
    // ... and cuts as it lands: the concierge's booth, between the
    // headframes; one slow push from "Up top" to "Same news." that the stamp's
    // insert interrupts (a lens a little over his eye line: the counter's back
    // edge and the grille's lower rail frame him from the chest to the cap)
    [RIDE[1] - 0.1, (k) => booth()],
    // the insert, the reverse over his cap: her face at the window as the
    // stamp comes down and the ticket turns "-1 / errno 28" ("stamped it
    // again: | minus one, error twenty-eight."); a slow creep in
    [
      INSERT[0],
      (k) => {
        const a = S(INSERT_CAM.toArray(), INSERT_AT.toArray(), 33)
        a.p.lerp(INSERT_AT, 0.12 * k.u(0, k.dur, E.inOut))
        return drift(a, t, { amp: 0.012 })
      },
    ],
    [INSERT[1], (k) => booth()],
    // "Same news.": low on the lane ahead of her; she trudges toward the
    // lens, the booth and the headframes receding behind her in the rain
    [
      TRUDGE_CUT,
      (k) => {
        const o = odette.root.position
        const a = S(TRUDGE_CAM.toArray(), [o.x, o.y + 1.0, o.z - 0.25], 36)
        a.p.lerp(V(-150.2, 41.25, -67.45), k.u(0, k.dur, E.inOut))
        return drift(a, t, { amp: 0.02 })
      },
    ],
    // b2: low, in front of her mark: the lens holds on Dee as she walks in
    // under the lamps, and eases up and in as she arrives ("Dee Shell,"); then
    // creeps in on her and her cursor ("...your terminal's prompt.") and
    // holds for the hat tip
    [
      at(2),
      (k) => {
        const d = dee.root.position
        const u = ctx.u(at(2, 0.3), cs(2, 2, 0.2), E.inOut)
        const c = ctx.u(cs(2, 3, -0.3), ce(2, 3, 0.5), E.inOut)
        // aim a little to the right of her so Odette, at her door, stays off frame left
        // (tilting up a touch as it comes in, so the hat she tips stays in frame)
        const aim = V(d.x, d.y + lerp(1.0, 1.2, u) + 0.1 * c, d.z + 0.55)
        const p = B2_CAM.clone().lerp(B2_END, u).lerp(aim, 0.1 * c)
        return drift(S(p.toArray(), aim.toArray(), lerp(30, 39, u) - 1.5 * c), t, { amp: 0.025 })
      },
    ],
    // b3: two-shot, Dee three-quarter in the foreground with the ticket,
    // Odette behind her at the door; a slow push
    [at(3), (k) => drift(mixShot(S(B3_CAM.toArray(), B3_AT.toArray(), 38), S(B3_CAM.clone().lerp(B3_AT, 0.08).toArray(), B3_AT.toArray(), 37), k.u(0, k.dur, E.linear)), t, { amp: 0.02 })],
  ])
}
