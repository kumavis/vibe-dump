// Scene 4 — The Janitor (DESIGN §5.4; script.json 'janitor'). Daemon Row,
// Rota's yard, 09:50, grey morning, the rain stopped (sky.js look 'wet': the
// gas still lit, wet setts and steam off the gratings). The clockwork city
// (design/CLOCKWORK.md): Rota's yard is setts behind a brick-and-iron railing,
// his slate chalk board on the street side, the .gz bales in iron bands and
// his hurricane lantern on them; Gabby's street runs south past the gate to
// the lane and the cliff edge's brass tube stations.
//
// Blocking: Rota inside his yard by the '.gz' bales; Dee and Odette come up
// Gabby's street and stop at his gate, so the talk goes across the fence. His
// fence board faces the street: Dee chalks there, and every command she (or
// Tracy) runs is a mini that trots off down Gabby's street toward the lifts.
//
//   b0  Wide establishing from over the yard: Dee and Odette come up the street
//       to the gate; Rota leans on his broom, pinwheel still. Then a medium on
//       Rota over Dee's shoulder.
//   b1  Rota, frontal, then over his shoulder to the /var/log signposts: he
//       points out the empty post where gabby.log (then gabby.log.1) stood,
//       its board lying struck through in signal red at its foot (the city's
//       deleted-file wreck), then the fresh gabby.log sign. Behind, Dee forks
//       an 'ls' mini that trots off.
//   b2  Rota pats the bale (from the south); the lens then pushes long down the
//       same axis past him to Gabby on her doorstep, chattering, her diary
//       ribbon running down the street toward lift 1, the empty post and the
//       fresh sign in frame (its house is dark: C3). Held 2 s.
//   b3  Close-up of Dee under the hat brim, chalking '20 -> 31' and the rising
//       line on Rota's fence board (C2).
//   b4  Insert on the board: the 'ls' mini comes back up the street, holds up
//       its listing (card 4 pinned under the chalk) and is reaped.
//   b5  Medium on Dee: her cursor blinks; a mini pops out of her.
//   b6  The mini folds and refolds (exec of strace) into Tracy in a puff of
//       brass and steam, grows to his height, pushes up his spectacles and
//       opens his pad.
//   b7  Over his shoulder, close on the blank page of his pad; on "Never
//       remembers a face" Dee under her brim, watching him, the lens pushing
//       in as her eyes go off past the gate to the lamps for "Some nights I
//       envy him".
//   b8  Close two-shot: Tracy beaming up at Dee, hand out.
//   b9  Dee forks an 'ln' mini, off down the street; on the lane the
//       'nickname.txt' signpost springs up beside 'draft.txt' as ln comes back
//       with its '0'. Tracy forks the 'rm' mini (strace launches rm: it is his
//       child) and clips his line to it.
//   b10 Lift 263 (unlinkat): rm rides down, its ticket stamped at the foot; on
//       the lane (b9's set-up again) the 'nickname.txt' sign drops away as rm
//       runs back with '0'; close on the torn tape in Tracy's hand, up to his
//       beaming face.
//
// Timing: the cues hang off the voice's clauses (cl() below, timed.json segs),
// so the staging lands on the words and follows a re-voice.
import * as THREE from 'three'
import { POSES } from '../../world/rig.js'
import { PAL, cachedText } from '../../world/cast/common.js'
import { E, shot, mixShot, drift, push, phase, lerp, twos, clamp01, faceTo, lerpAngle } from '../kit.js'
import { clauses } from '../../timeline.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const S = (p, at, fov = 40) => shot(V(...p), V(...at), fov)

// scene-local poses (prefixed so they can't collide with the cast's)
Object.assign(POSES, {
  // a finger pushing the spectacles up the nose
  'janitor.specs': { lsz: 0.13, lex: -0.2, rsx: -1.25, rsz: 0.5, rst: 0.6, rex: -2.45, hx: -0.1, hz: 0.05 },
  // chalk on a board at shoulder height
  'janitor.chalk': { lsz: 0.13, lex: -0.25, rsx: -1.45, rsz: -0.05, rex: -0.55, lean: 0.05, hx: 0.05 },
  // a pat on the bale at his left side: the left hand out sideways, low
  'janitor.pat': { lsx: -0.35, lsz: 0.95, lex: -0.45, rsz: -0.13, rex: -0.18, hz: 0.08, lean: 0.03 },
})

// ---------------------------------------------------------------- blocking (world metres; scouted)
const ROTA = V(-149.45, 40, -105.25) // by the bales, inside his gate
const DEE_IN = [V(-157.9, 40, -89), V(-157.4, 40, -101.2), V(-156.0, 40, -103.4), V(-154.6, 40, -103.9)]
const ODE_IN = [V(-158.7, 40, -87.8), V(-158.4, 40, -101.0), V(-157.4, 40, -104.2), V(-156.2, 40, -104.95)]
const DEE_GATE = DEE_IN[DEE_IN.length - 1]
const ODE_GATE = ODE_IN[ODE_IN.length - 1]
const DEE_CHALK = V(-154.4, 40, -100.75) // at Rota's fence board, street side
const DEE_BACK = V(-154.5, 40, -98.55) // stood back from the board, by its south end
const BOARD = V(-153.725, 41.05, -100.4) // centre of the board's street face
const TRACY = V(-155.55, 40, -97.55) // where the mini forks and Tracy stands
// fixed look targets. A figure's point() is only current once it has been set
// this frame, so looks at figures set later (or at a figure's own hands) use
// these: reading a point early would show last frame's pose (not scrubbable).
const ROTA_HEAD = V(-149.45, 41.45, -105.25)
const TRACY_HEAD = TRACY.clone().add(V(0, 1.05, 0))
const TRACY_PAD = TRACY.clone().add(V(-0.68 * 0.3, 0.72, 0.73 * 0.3)) // his pad, held up before him (its page faces him)
const TRACY_HAND = TRACY.clone().add(V(0.35, 0.72, -0.2)) // the torn tape, held out toward Dee
// where gabby.log (then gabby.log.1) stood: the city leaves the empty post
// there with the struck board lying at its foot (signs.js, 'deleted file')
const STUMP = V(-155.4, 40, -113.2)
const DOORSTEP = V(-159.85, 40, -120.85) // Gabby on her doorstep
// minis leave by Gabby's street toward the lane (and the lifts)
const STREET_S = [V(-157.3, 40, -97.5), V(-157.6, 40, -90)]
// the lane side of the back gardens: east -> west, in front of the demo signs
const TEAR_CAM = [-154.0, 41.0, -97.85]
// the close on Tracy's pad: in front of him (he faces FACE0, south-west), a little high
// The pad's page faces Tracy, so the close is over his left shoulder, looking
// down onto the leaf (scouted against the 'notebook' pose)
const PAD_CAM = [-155.05, 41.25, -97.05]
const LEAF_AT = [-155.64, 40.8, -97.18]
// over Rota's shoulder to the signposts (b1 insert): high and east of him so
// his hat and pinwheel sit in the corner, under the struck board lying at the
// empty post's foot
const S1_CAM = [-146.3, 43.4, -102.8]
// b1 opens on a frontal medium of Rota from inside his yard, north-west of him,
// on the signposts' side: he plays his line three-quarter to this lens, and
// when he turns to point out the stump his face stays to it (from b0's side
// of the line he would turn his back). Then the cut to the signpost insert
const S1_MED = [-152.9, 41.55, -107.3]
const S1_MED_AT = [-149.6, 41.2, -105.3]
// b2's long lens on Gabby's doorstep: raised and swung east of the old axis
// so the stump stands beside her, not in front of her
// (raised over the yard's railing and Rota's hat: she reads whole, the empty
// post at her left and the struck board at the frame's foot)
const GAB_CAM = [-145.2, 43.6, -98.2]
const GAB_AT = [-159.6, 40.6, -120.6] // low enough that the struck name clears the subtitle
const LANE_RUN = [V(-134.5, 40, -84.0), V(-152.5, 40, -84.4)]
// Rota's hurricane lantern, on the far end of the front bale (clear of his
// pat): a warm practical in the yard for the wide, the gate and the pat
const LANTERN = V(-147.62, 40.95, -105.95)
// b7 "Some nights I envy him": where Dee's eyes go, away from Tracy and up,
// off past the gate, just wide of the close's lens on the board's side (her
// face stays to us; nearer the lens axis she would look straight into it)
const ENVY_AT = V(-162.0, 43.95, -101.3)
// b7: the close on Dee under her brim (she faces Tracy, south-west and down):
// in front of her, wide of Tracy, pushing in from a medium close
const DEE_CU_A = [-157.66, 41.55, -98.75]
const DEE_CU_B = [-156.96, 41.5, -98.3]
const DEE_CU_AT = [-154.5, 41.22, -98.55]

export default function janitor(ctx, s) {
  const { city, at } = ctx
  const t = s.t
  const dee = ctx.fig('dee')
  const rota = ctx.fig('rota')
  const odette = ctx.fig('odette')
  const gabby = ctx.fig('gabby')
  const tracy = ctx.fig('tracy')

  // ---------------------------------------------------------------- time marks
  // Cues ride the voice: cl(k, i, edge, dx) is clause i of beat k (timed.json
  // segs; the clauses are the line's ' | ' / ' || ' marks), at its start
  // (edge 0) or end (edge 1), + dx. A re-voice moves them with the words.
  const cl = (k, i, edge = 0, dx = 0) => {
    const b = ctx.s.scene.beats[k]
    const sg = b.segs || [[0, b.speech]]
    if (sg[i]) return b.t0 + sg[i][edge] + dx
    const n = clauses(b.say || b.line).length
    return b.t0 + (b.speech * (i + edge)) / Math.max(1, n) + dx
  }
  const T = {
    // the ls mini: forks in b0 ("...the log folder at midnight"), off down the
    // street; back in b4, holds up its listing through "...diary's empty",
    // reaped in the breath after it, before the cut back to Dee
    lsFork: cl(0, 1, 0, 0.68),
    lsBack: [at(4, -0.6), at(4, 0.7)],
    lsRaise: [at(4, 0.7), cl(4, 0, 1, -0.1)],
    lsReap: [cl(4, 0, 1, -0.1), cl(4, 0, 1, 0.45)],
    // Rota stops sweeping when Dee says his name; his pinwheel coasts still
    sweepStop: cl(0, 0, 1, -0.32),
    spinStop: [at(0, 0.0), at(0, 1.3)],
    // b1: he turns to the empty post on "I renamed it...", points, then
    // swings to the fresh sign on "and set out a fresh one"
    rotaTurn: [cl(1, 1, 0, -0.65), cl(1, 1, 0, -0.05)],
    rotaPoint: [cl(1, 1, 0, -0.15), cl(1, 2, 1, -0.4)],
    fresh: cl(1, 2, 0, -0.1),
    rotaBack: [cl(1, 2, 1, -0.45), cl(1, 2, 1, 0.05)],
    // b2: the pat on "Then I baled a copy"
    pat: [cl(2, 0, 0, 0.15), cl(2, 0, 1, 0.35)],
    // b3: the chalk, on the words: '20' on "twenty", the arrow in the breath,
    // '31' on "Thirty-one's missing", the rising line on "It grew after you
    // swept" (chalkTex stages 1..7)
    chalk: [
      cl(3, 0, 1, -0.75), // '2'
      cl(3, 0, 1, -0.4), // '20'
      cl(3, 0, 1, 0.05), // the arrow
      cl(3, 1, 0, 0.1), // '3'
      cl(3, 1, 0, 0.5), // '31'
      cl(3, 2, 0, 0.2), // the rising line
      cl(3, 2, 0, 1.1), // its arrowhead
    ],
    // ...her hand at the board from the first stroke until the line is said
    chalkPose: [cl(3, 0, 0, 0.35), cl(3, 2, 1, -0.2)],
    // Dee steps back from the board on the clue sting (the cut to the insert)
    stepBack: [ctx.said(3, 0.05), ctx.said(3, 0.65)],
    // ...and turns from the board to Odette and us on "Gabby never stops
    // talking" (already turning on the cut back to her), so she is out to us
    // for "So where's she writing?"
    turnOut: [cl(4, 1, 0, -0.25), cl(4, 1, 0, 0.45)],
    // Dee over to the board while the camera is on Rota and the doorstep
    toBoard: [at(2, 0.6), at(2, 2.8)],
    // the fork that becomes Tracy: out of her on "...asks the kernel"
    trFork: ctx.frac(5, 0.62),
    // b6: the fold on "So I called in Tracy", grown by "Ess-trace"; the
    // spectacles on "by trade", the pad open on "He writes down every lift"
    fold: [cl(6, 0, 0, 0.35), cl(6, 0, 1, -0.34)],
    grow: [cl(6, 0, 1, -0.34), cl(6, 1, 0, -0.24)],
    specs: [cl(6, 1, 0, 0.72), cl(6, 1, 1, -0.05)],
    pad: cl(6, 2, 0, -0.1),
    // b7: "Some nights I envy him." -- Dee looks away, off down the street
    envy: [cl(7, 2, 0, -0.6), at(8, -0.3)],
    // the demo. Card 5 (script.json janitor b9 outAt) types 'ln' as she says
    // "I'll give...", the listing as ln is back with the new name, the strace
    // as Tracy forks rm, unlinkat's 0 as rm is back up the lift, the last
    // listing after the sign drops on "One name removed" (b10)
    lnFork: cl(9, 1, 0, -0.2),
    lnOut: [cl(9, 1, 0, 0.8), cl(9, 1, 0, 1.35)],
    lnBack: [cl(9, 1, 0, 1.15), cl(9, 1, 1, 0.5)],
    nickUp: [cl(9, 1, 1, -0.55), cl(9, 1, 1, -0.15)],
    rmFork: cl(9, 2, 0, 0.35),
    rmOut: [cl(9, 2, 0, 1.35), cl(9, 2, 0, 1.9)],
    rmDown: [cl(9, 3, 0, 0.45), cl(9, 3, 1, 0.75)],
    rmBottom: [cl(9, 3, 1, 0.75), cl(9, 3, 1, 1.35)],
    rmUp: [cl(9, 3, 1, 1.35), cl(9, 3, 1, 2.45)],
    // b10: back along the lane; the sign drops on "One name removed"
    rmBack: [cl(10, 1, 0, -0.9), cl(10, 1, 0, 0.4)],
    nickDown: [cl(10, 1, 0, 0), cl(10, 1, 0, 0.4)],
    // card 5 is fully drawn over the lane shot (last circle on '1') and clears
    // as the close on Tracy comes in, in the breath before "Zero means
    // granted"; the lens rises with the tear so his face is in frame talking
    // for "granted"
    rmReap: [cl(10, 3, 0, -0.85), cl(10, 3, 0, -0.3)],
    tear: cl(10, 3, 0, -0.45),
  }
  // the cut points (shared by staging and the edit)
  const C = {
    // b0: in on Rota as Dee starts "You swept the log folder..."
    s0b: cl(0, 1, 0, 0.08),
    // b1: medium -> the signpost insert, on "gabby dot log dot one"
    s1b: cl(1, 1, 0, 1.15),
    // the board insert lands on b3's clue sting and holds through the ls
    // listing; back to Dee in the breath before "Gabby never stops talking"
    // (so she is on screen for the rest of her line)
    s3b: ctx.said(3),
    s4b: cl(4, 1, 0, -0.05),
    // b7: off the blank pad to Dee under her brim on "Never remembers a
    // face", held through "Some nights I envy him"
    s7b: cl(7, 1, 0, -0.2),
    // b9: the lane as ln runs back and the new name springs up; back to the
    // two of them as Tracy forks rm on "then delete one"; the lift on "the
    // way Rota did", held through the ride and "Lift 263: unlinkat!"
    s9b: cl(9, 1, 0, 1.15),
    s9c: cl(9, 2, 0, 0.15),
    s10a: cl(9, 3, 0, 0.45),
    s10b: cl(10, 1, 0, -0.95),
    s10c: cl(10, 3, 0, -0.95),
  }

  // ================================================================ staging
  ctx.shadowAt(V(-153, 40, -104), 14)
  // the night janitor's lantern on his bales, still burning at 09:50
  {
    const L = ctx.prop('janitor.lantern', makeLantern)
    L.root.position.copy(LANTERN)
    // a slow gas breath (no clock kept: a function of t)
    const k = 1 + 0.05 * Math.sin(t * 9.7) * Math.sin(t * 3.1)
    L.glass.color.setRGB(1.0 * k, 0.78 * k, 0.48 * k)
    L.pool.material.opacity = 0.55 * k
    L.halo.material.opacity = 0.5 * k
  }

  // ---- Gabby on her doorstep, writing and chattering; her diary ribbon runs
  // down her street into the lift-1 cage (C3: she never stops writing)
  ctx.set(gabby, { pos: DOORSTEP, facing: 0.35, pose: 'write', emote: 'chatty', talk: 0.3 + 0.4 * Math.max(0, Math.sin(twos(t) * 7.3) * Math.sin(twos(t) * 2.1)) })
  {
    const pen = gabby.point('pen')
    const cage = city.lift(1).cagePos()
    ctx.tape('janitor.diary', [pen, V(pen.x + 0.15, 40.03, pen.z + 0.7), V(-159.9, 40.03, -114), V(-159.6, 40.03, -100), V(-159.6, 40.03, -70), V(-159.6, 40.35, -65.4), V(-159.6, cage.y + 1.4, -63.4), cage.add(V(0, 0.9, 0))], { flow: twos(t) * 0.9, width: 0.2 })
  }

  // ---- Dee: up the street to the gate, over to the board, then the demo
  if (t < T.toBoard[0]) {
    ctx.walk(dee, DEE_IN, at(-1, -7.6), at(0, 0.3), { face1: faceTo(DEE_GATE, ROTA), look: t > at(0, -0.4) ? ROTA_HEAD : null, emote: t < at(0) ? 'determined' : undefined })
  } else if (t < at(3)) {
    ctx.walk(dee, [DEE_GATE, V(-154.65, 40, -102.3), DEE_CHALK], T.toBoard[0], T.toBoard[1], { face1: 1.3 })
  } else if (t < at(5)) {
    // chalking (b3), then stood back for the ls card (b4): she steps out of
    // the b4 insert's frame (camera right) in its first moments. Not before
    // the cut: the b3 medium close's lens stands beside her path, and she would
    // walk into it
    const chalk = t < T.stepBack[0]
    const back = ctx.u(T.stepBack[0], T.stepBack[1], E.inOut)
    // the chalk hand only scratches while a stroke goes on (still in the pauses)
    const writing = T.chalk.some((c) => t >= c - 0.35 && t < c + 0.2) || (t >= T.chalk[5] && t < T.chalk[6])
    const wob = writing ? Math.floor(twos(t) * 6) % 3 : 1
    ctx.set(dee, {
      pos: DEE_CHALK.clone().lerp(DEE_BACK, back),
      facing: lerpAngle(lerpAngle(1.3, 0.9, back), -1.25, ctx.u(T.turnOut[0], T.turnOut[1], E.inOut)),
      walk: back > 0 && back < 1 ? back * 1.2 : null,
      pose: chalk && t > T.chalkPose[0] && t < T.chalkPose[1] ? { 'janitor.chalk': 1, point: wob * 0.07 } : 'idle',
      look: chalk ? BOARD.clone().add(V(0, 0.15, 0)) : t > T.turnOut[0] + 0.2 ? null : BOARD,
      lookWeight: 0.8,
      emote: chalk ? undefined : 'skeptical',
    })
  } else if (t < at(9)) {
    // turned to the street (Odette and us); then down at Tracy
    const toT = ctx.u(T.grow[1] - 0.3, T.grow[1] + 0.3, E.inOut)
    // "Some nights I envy him": her eyes leave him for the street and the
    // lamps, and come back for his "Hi!"
    const envy = ctx.env(T.envy[0], T.envy[1], 0.5)
    ctx.set(dee, {
      pos: DEE_BACK,
      facing: lerpAngle(-1.25, faceTo(DEE_BACK, TRACY), toT),
      walk: null,
      cursor: t < T.trFork + 0.15,
      // (the target eases across, so the head turns rather than snaps)
      look: envy > 0 ? TRACY_HEAD.clone().lerp(ENVY_AT, envy) : t > T.grow[1] - 0.3 ? TRACY_HEAD : t < T.trFork - 0.1 ? null : TRACY.clone().add(V(0, 0.5, 0)),
      lookWeight: lerp(0.9, 1, envy),
      emote: t >= at(8) ? 'smug' : envy > 0 ? { neutral: 1 - 0.45 * envy, worried: 0.45 * envy } : t >= T.grow[1] - 0.4 ? 'neutral' : undefined,
      pose: t > at(8, 0.45) ? 'hips' : 'idle',
    })
  } else {
    ctx.set(dee, {
      pos: DEE_BACK,
      facing: faceTo(DEE_BACK, V(-157.0, 40, -97.2)),
      pose: t > T.tear + 0.5 ? 'idle' : 'hips',
      look: t > T.rmFork - 0.4 ? TRACY_HEAD : null,
      lookWeight: 0.8,
      cursor: t > T.lnFork + 1.0 && t < T.rmFork,
      emote: t > T.tear ? 'smug' : undefined,
    })
  }

  // ---- Rota by his bales
  {
    const toGate = faceTo(ROTA, DEE_GATE)
    let pose = 'lean'
    let face = toGate
    let look = t > at(0, -0.6) ? dee.point('head') : null
    let broom = 'lean'
    let emote
    let lookWeight = 0.7
    let droop = 0
    if (t < T.sweepStop) {
      // the lead: the night janitor at work in the grey yard, sweeping by his
      // bales, until Dee says his name
      face = 0.35 + 0.25 * Math.sin(twos(t) * 0.7)
      pose = 'sweep'
      broom = 'sweep'
      look = null
      emote = 'neutral'
    } else if (t < at(1)) {
      // stops, and turns to the gate
      face = lerpAngle(0.35 + 0.25 * Math.sin(twos(T.sweepStop) * 0.7), toGate, ctx.u(T.sweepStop, T.sweepStop + 0.6, E.inOut))
    } else if (ctx.within(at(1), at(2))) {
      // points out the stump, then the fresh sign. Before he turns he plays
      // the line three-quarter to the b1 medium's lens, eyes half on it
      const stump = STUMP.clone().add(V(0, 1.4, 0))
      const fresh = city.sign('gabby.log.fresh').board
      const pt = t < T.fresh ? stump : fresh
      const k = ctx.env(T.rotaPoint[0], T.rotaPoint[1], 0.3)
      const lens = V(...S1_MED)
      const base = lerpAngle(toGate, faceTo(ROTA, lens), 0.5)
      face = lerpAngle(base, faceTo(ROTA, fresh), E.inOut(phase(t, T.rotaTurn[0], T.rotaTurn[1])) * (1 - E.inOut(phase(t, T.rotaBack[0], T.rotaBack[1]))))
      pose = k > 0.5 ? 'point' : 'lean'
      broom = k > 0.5 ? 'none' : 'lean'
      look = k > 0.15 ? pt : lens
      lookWeight = k > 0.15 ? 0.7 : 0.5
    } else if (ctx.within(at(2), at(3))) {
      // turns out to the street and pats the bale at his left side (east)
      const k = ctx.env(T.pat[0], T.pat[1], 0.25)
      face = lerpAngle(toGate, 0.15, k)
      pose = k > 0.5 ? (Math.floor(twos(t) * 5) % 2 ? 'janitor.pat' : { 'janitor.pat': 0.8, idle: 0.2 }) : 'lean'
      broom = 'lean'
      look = dee.point('head')
      emote = 'smug'
    } else if (t >= at(3)) {
      face = faceTo(ROTA, V(-155, 40, -100))
      look = t < at(5) ? dee.point('head') : t < at(9) ? TRACY.clone().add(V(0, 1.1, 0)) : dee.point('head')
      emote = t < at(5) ? 'sheepish' : 'neutral'
      // the sum lands: his pinwheel wilts, and he shrugs in the silence after
      // it (on the board insert), then leans back on his broom
      droop = 0.65 * ctx.u(ctx.said(3, 0.1), ctx.said(3, 0.9), E.inOut) * (1 - ctx.u(at(5, 0.5), at(5, 1.5), E.inOut))
      const sh = ctx.env(ctx.said(3, 0.45), ctx.said(3, 1.75), 0.3)
      if (sh > 0) {
        pose = { shrug: sh, lean: 1 - sh }
        broom = sh > 0.5 ? 'none' : 'lean'
        look = t < ctx.said(3, 1.1) ? BOARD : dee.point('head')
      }
    }
    // the pinwheel turns while he works and coasts to a stop (an explicit
    // phase, integrated, so the slowing wheel never runs backwards)
    const S0 = 0.55
    const [sa, sb] = T.spinStop
    const x = Math.min(Math.max(0, t - sa), sb - sa)
    const spinPhase = 1.6 * S0 * (Math.min(t, sa) - at(-1) + x - (x * x) / (2 * (sb - sa)))
    ctx.set(rota, { pos: ROTA, facing: face, pose, broom, spinPhase, droop, look, lookWeight, emote })
  }

  // ---- Odette: follows Dee up the street, waits by the gate with her pages
  if (t < at(0, 1.4)) ctx.walk(odette, ODE_IN, at(-1, -6.9), at(0, 1.0), { pose: 'carry', face1: faceTo(ODE_GATE, ROTA), emote: 'worried' })
  else
    ctx.set(odette, {
      pos: ODE_GATE,
      facing: t < at(3) ? faceTo(ODE_GATE, ROTA) : faceTo(ODE_GATE, t < at(6) ? DEE_BACK : TRACY),
      pose: 'carry',
      emote: t > at(8) ? 'neutral' : 'worried',
      look: t > T.grow[1] - 0.6 && t < at(9) ? TRACY_HEAD : null,
    })

  // ---- the ls mini (Dee's child): off down the street in b1, back in b4
  {
    const ls = ctx.extra('mini', 'janitor.ls')
    const home = DEE_GATE.clone().add(V(-0.55, 0, 0.7))
    const f = T.lsFork
    const spot = V(-154.5, 40, -102.05)
    if (t >= f && t < f + 3.2) {
      ls.exec(t >= f + 0.75 ? 'ls' : null)
      if (t < f + 0.5) ctx.set(ls, forkSet(home, -2.2, phase(t, f, f + 0.5)))
      else if (t < f + 1.0) ctx.set(ls, { pos: home, facing: -2.2, shimmer: 0.01 + 0.98 * phase(t, f + 0.5, f + 1.0), emote: 'determined', look: dee.point('head') })
      else ctx.walk(ls, [home, V(-155.7, 40, -100.2), V(-157.2, 40, -93.5)], f + 1.0, f + 3.2, { emote: 'determined', accel: 0.15 })
    } else if (t >= T.lsBack[0] && t < T.lsReap[1]) {
      ls.exec('ls')
      const card = { text: 'ls\n0', bg: PAL.white }
      if (t < T.lsBack[1]) ctx.walk(ls, [V(-157.5, 40, -95.5), V(-156.6, 40, -99.6), spot], T.lsBack[0], T.lsBack[1], { pose: { offer: 0.6 }, ticket: card, emote: 'happy', accel: 0.15 })
      else if (t < T.lsRaise[1]) ctx.set(ls, { pos: spot, facing: lerpAngle(0.3, Math.PI / 2, ctx.u(T.lsRaise[0], T.lsRaise[0] + 0.3)), pose: t < T.lsRaise[0] + 0.3 ? { offer: 1 } : 'raise', ticket: card, emote: 'happy' })
      else {
        const u = phase(t, T.lsReap[0], T.lsReap[1])
        ctx.set(ls, reapSet(spot, -0.6, u))
      }
    }
  }

  // ---- the chalk on the board's street face: '20 -> 31', the rising line
  if (t >= T.chalk[0]) {
    const n = T.chalk.filter((c) => t >= c).length
    const m = ctx.prop('janitor.chalk', makeChalk)
    m.position.copy(BOARD)
    m.rotation.set(0, -Math.PI / 2, 0)
    const tex = chalkTex(n)
    if (m.material.map !== tex) {
      m.material.map = tex
      m.material.needsUpdate = true
    }
  }

  // ---- the mini that becomes Tracy (fork, then exec of strace: a paper fold)
  const FOLD_SWAP = 5 / 6
  const swapAt = T.fold[0] + (T.fold[1] - T.fold[0]) * FOLD_SWAP
  const FACE0 = -0.75 // toward the street (south-west)
  {
    const trMini = ctx.extra('mini', 'janitor.tracy')
    const f = T.trFork
    const [a, b] = T.fold
    if (t >= f && t < swapAt) {
      trMini.exec(null)
      if (t < f + 0.5) ctx.set(trMini, forkSet(TRACY, FACE0, phase(t, f, f + 0.5)))
      else {
        const u = twos(t) < a ? 0 : phase(twos(t), a, b)
        ctx.set(trMini, { pos: TRACY, facing: FACE0 + 3 * Math.PI * u, shimmer: t > a - 0.3 ? 0.01 + 0.98 * phase(t, a - 0.3, b) : 0, emote: u > 0 ? 'determined' : 'surprised', look: u > 0 ? null : dee.point('head') })
        if (u > 0) trMini.rig.scale.x *= Math.max(0.04, Math.abs(Math.cos(3 * Math.PI * u)))
      }
    }
    // the puff where the fold turns over into Tracy: brass, copper and steam
    // (the clockwork palette, not the fork's ink)
    // (only called inside its window: a puff prop called outside (0, 1) stays
    // visible with its last dots, see kitNeeds)
    const pu = phase(t, swapAt - 0.15, swapAt + 0.45)
    if (pu > 0 && pu < 1) ctx.puff('janitor.fold', TRACY.clone().add(V(0, 0.65, 0)), pu, { r: 0.75, seed: 4, inks: FOLD_INKS })
  }

  // ---- the rm mini (Tracy's child, traced: it moves in stop-start bursts)
  let clip = null
  {
    const rm = ctx.extra('mini', 'janitor.rm')
    const home = TRACY.clone().add(V(-0.75, 0, 0.35))
    const f = T.rmFork
    const L = city.lift(263)
    const jt = (a) => a + ctx.cast.jerk(t - a)
    const card = { text: 'unlinkat\n0', bg: PAL.white }
    let shown = true
    if (t >= f && t < T.rmOut[1]) {
      rm.exec(t >= f + 0.75 ? 'rm' : null)
      if (t < f + 0.5) ctx.set(rm, forkSet(home, -1.3, phase(t, f, f + 0.5)))
      else if (t < f + 1.0) ctx.set(rm, { pos: home, facing: -1.3, shimmer: 0.01 + 0.98 * phase(t, f + 0.5, f + 1.0), emote: 'determined' })
      else jerkWalk(ctx, rm, [home, ...STREET_S], T.rmOut[0], T.rmOut[1], jt(T.rmOut[0]), { emote: 'determined' })
    } else if (t >= T.rmDown[0] && t < T.rmBack[0]) {
      // lift 263 (unlinkat): down, the operator stamps the papers, back up
      rm.exec('rm')
      const door = 0.2
      let u
      let pose = 'idle'
      let ticket = null
      const op = ctx.extra('operator', 'lift263')
      if (t < T.rmDown[1]) u = E.inOut(phase(jt(T.rmDown[0]), T.rmDown[0] + door, T.rmDown[1] - door))
      else if (t < T.rmBottom[1]) {
        u = 1
        const k = phase(t, T.rmBottom[0], T.rmBottom[1])
        pose = k > 0.55 ? 'raise' : 'offer'
        ticket = k > 0.55 ? card : null
        const st = E.bump(phase(k, 0.1, 0.5))
        ctx.stand(op, 'operator.263', Math.PI * 0.85, { pose: st > 0 ? 'stamp' : 'idle', stamp: st })
      } else {
        u = 1 - E.inOut(phase(jt(T.rmUp[0]), T.rmUp[0] + door, T.rmUp[1] - door))
        pose = t > T.rmUp[1] + 0.2 && Math.floor(twos(t) * 3) % 2 ? { raise: 0.85, idle: 0.15 } : 'raise'
        ticket = card
      }
      if (!(t >= T.rmBottom[0] && t < T.rmBottom[1])) ctx.stand(op, 'operator.263', Math.PI * 0.85)
      L.set(u)
      ctx.set(rm, { pos: ctx.rider(263, u), facing: 1.2, pose, ticket, emote: 'determined', t: jt(T.rmDown[0]) })
    } else if (t >= T.rmBack[0] && t < T.rmReap[0]) {
      rm.exec('rm')
      jerkWalk(ctx, rm, LANE_RUN, T.rmBack[0], T.rmBack[1], jt(T.rmBack[0]), { pose: 'raise', ticket: card, emote: 'happy' })
    } else if (t >= T.rmReap[0] && t < T.rmReap[1]) {
      rm.exec('rm')
      ctx.set(rm, reapSet(home, 0.6, phase(t, T.rmReap[0], T.rmReap[1])))
    } else shown = false
    // Tracy's line clipped to his traced child while it is out
    if (shown && t > f + 0.9 && t < T.rmReap[0]) clip = rm.point('chest')
  }

  // ---- Tracy
  if (t >= swapAt) {
    const [a, b] = T.fold
    const u = phase(twos(t), a, b)
    const o = { pos: TRACY, facing: FACE0, emote: 'happy' }
    if (u < 1) {
      // unfolding out of the fold, still mini-sized
      Object.assign(o, { facing: FACE0 + 3 * Math.PI * u, scale: 0.7, shimmer: 0.01 + 0.98 * phase(t, swapAt, T.grow[1]) })
    } else if (t < at(7)) {
      // grows to his height, pushes up his spectacles, opens the pad
      o.scale = lerp(0.7, 1, E.back(phase(t, T.grow[0], T.grow[1])))
      o.shimmer = t < T.grow[1] ? 0.01 + 0.98 * phase(t, swapAt, T.grow[1]) : 0
      o.pose = t < T.specs[0] ? 'idle' : t < T.specs[1] ? 'janitor.specs' : t < T.pad ? 'idle' : 'notebook'
      o.look = t > T.pad + 0.05 ? TRACY_PAD : t > T.specs[1] ? dee.point('head') : null
      o.lookWeight = 0.6
    } else if (t < at(8)) {
      // the blank pad, held steady for the close over his shoulder
      o.pose = 'notebook'
      o.look = TRACY_PAD
      o.lookWeight = 0.6
      o.emote = 'neutral'
    } else if (t < at(9)) {
      // "Hi! Have we met?"
      // turned to Dee but cheated to the b8 lens, so his beam reads
      o.facing = lerpAngle(FACE0, lerpAngle(faceTo(TRACY, DEE_BACK), faceTo(TRACY, V(-153.7, 40, -97.4)), 0.75), ctx.u(at(8, -0.35), at(8, 0.1), E.inOut))
      o.pose = t > at(8, 0.2) ? 'offer' : 'idle'
      o.look = dee.point('head')
      o.lookWeight = 0.35
      o.emote = 'chatty'
    } else {
      // the strace demo: he writes; his tape spools; his line runs to rm
      const torn = t >= T.tear
      o.facing = torn ? lerpAngle(-0.75, faceTo(TRACY, DEE_BACK), ctx.u(T.tear + 0.2, T.tear + 0.6, E.inOut)) : lerpAngle(faceTo(TRACY, DEE_BACK), -0.75, ctx.u(T.rmFork - 0.6, T.rmFork - 0.1, E.inOut))
      o.pose = t < T.rmFork - 0.3 ? 'idle' : torn ? (t > T.tear + 0.3 ? 'offer' : { offer: 0.5 }) : 'notebook'
      o.tape = torn ? 0 : clamp01(phase(t, T.rmOut[0], T.rmBack[1]))
      o.tapeText = TAPE
      o.scroll = twos(t) * 0.35
      o.look = torn ? (t > T.tear + 0.9 ? dee.point('head') : TRACY_HAND) : t > T.rmFork - 0.3 ? TRACY_PAD : null
      o.emote = torn ? 'happy' : 'determined'
      o.clipTo = clip
    }
    // the leaf below is blank: a cast whose pad prints type wipes it meanwhile
    if (t >= T.pad && t < at(8)) o.padBlank = true
    ctx.set(tracy, o)
  }
  // the blank pad: a clean leaf over his pad while he shows it (b6-b7)
  if (t >= T.pad && t < at(8)) {
    const pad = tracy.points.pad.parent
    const m = ctx.prop('janitor.leaf', makeLeaf)
    pad.updateMatrixWorld(true)
    m.matrixAutoUpdate = false
    m.matrix.copy(pad.matrixWorld).multiply(LEAF_LOCAL)
    m.matrixWorldNeedsUpdate = true
  }
  // the tape, torn off and held out to Dee
  if (t >= T.tear) {
    const m = ctx.prop('janitor.torn', makeTorn)
    // held out from his right hand toward Dee, square to the close-up's lens
    const h = tracy.point('hand.r')
    m.position.copy(h).add(V(0, -0.03, 0))
    m.rotation.set(0, Math.atan2(TEAR_CAM[0] - h.x, TEAR_CAM[2] - h.z), -0.12 + 0.05 * Math.sin(twos(t) * 5), 'YXZ')
  }

  // ---- ln (Dee's child): forks, off down the street; back along the lane with '0'
  {
    const ln = ctx.extra('mini', 'janitor.ln')
    const home = DEE_BACK.clone().add(V(-0.8, 0, -0.45))
    const f = T.lnFork
    if (t >= f && t < T.lnOut[1]) {
      ln.exec(t >= f + 0.75 ? 'ln' : null)
      if (t < f + 0.5) ctx.set(ln, forkSet(home, -2.0, phase(t, f, f + 0.5)))
      else if (t < f + 1.0) ctx.set(ln, { pos: home, facing: -2.0, shimmer: 0.01 + 0.98 * phase(t, f + 0.5, f + 1.0), emote: 'determined', look: dee.point('head') })
      else ctx.walk(ln, [home, V(-157.2, 40, -98.6), V(-157.6, 40, -93.5)], T.lnOut[0], T.lnOut[1], { emote: 'determined', accel: 0.1 })
    } else if (t >= T.lnBack[0] && t < T.lnBack[1]) {
      ln.exec('ln')
      ctx.walk(ln, LANE_RUN, T.lnBack[0], T.lnBack[1], { pose: 'raise', ticket: { text: 'linkat\n0', bg: PAL.white }, emote: 'happy', accel: 0.05 })
    }
  }

  // ---- the demo signposts: nickname.txt springs up with ln's ticket, drops with rm's
  {
    const up = t < at(9) ? 0 : E.back(phase(t, T.nickUp[0], T.nickUp[1])) * (1 - E.inOut(phase(t, T.nickDown[0], T.nickDown[1])))
    city.sign('nickname.txt').set({ up: Math.max(0, Math.min(1.08, up)) })
    city.house('draft').set({ plaque: `INODE 2883614\n9 · juno\nlinks ${up > 0.5 ? 2 : 1}` })
  }

  // ---- the ls card: pinned in the b4 insert's open sky, above the mini and
  // clear of the chalk; after the cut it takes its usual top-right slot
  if (t >= at(4) && t < C.s4b) ctx.pin({ x: 0.36, y: 0 })

  // ================================================================ the edit
  ctx.edit([
    // b0 (and the lead): over the yard, the janitor sweeping by his bales;
    // Dee and Odette come up Gabby's street to the gate. A long settle down
    // and in over the whole lead
    // (low over the yard's south railing, so the lit terrace on Log Street, the
    // Kernel Telegraph board on the corner and Rota's lantern fill the frame
    // rather than the dark setts)
    [at(-1), (k) => drift(mixShot(S([-141.5, 43.1, -96.2], [-153.8, 41.5, -105.5], 44), S([-143.6, 42.6, -96.6], [-154.2, 41.3, -105.0], 42), k.u(0, k.dur, E.glide)), t, { amp: 0.04 })],
    // b0: medium on Rota over Dee's shoulder
    [C.s0b, (k) => drift(mixShot(S([-158.5, 41.95, -100.9], [-149.6, 41.3, -105.4], 30), S([-158.2, 41.92, -101.1], [-149.6, 41.3, -105.4], 29), k.u(0, k.dur, E.inOut)), t, { amp: 0.03 })],
    // b1: medium on Rota, frontal, as he starts his line and points...
    [at(1), (k) => drift(mixShot(S(S1_MED, S1_MED_AT, 30), S([-152.7, 41.53, -107.2], S1_MED_AT, 29), k.u(0, k.dur, E.inOut)), t, { amp: 0.02 })],
    // ...then the insert over his shoulder: the stump of gabby.log.1, then
    // the lens pans to the fresh sign
    [
      C.s1b,
      (k) => {
        const stump = S(S1_CAM, [-155.2, 40.8, -113.2], 24)
        const fresh = S(S1_CAM, [-152.6, 42.2, -113.2], 26)
        return drift(mixShot(stump, fresh, k.u(T.fresh - C.s1b, T.fresh + 0.8 - C.s1b)), t, { amp: 0.015 })
      },
    ],
    // b2: Rota pats the bale (from the south) — then the lens pushes long past
    // him, down the same axis and a little up and over, to Gabby on her
    // doorstep beside the stump, and keeps creeping through the hold
    [
      at(2),
      (k) => {
        // (closer than the paper cut: Rota and his lantern-lit bales, not the setts)
        const pat = S([-147.6, 41.6, -101.4], [-149.0, 41.0, -105.6], 40)
        const gab = S(GAB_CAM, GAB_AT, 11)
        const gab2 = S(GAB_CAM, GAB_AT, 9.8)
        const p0 = cl(2, 1, 0, -0.5) - at(2)
        const p1 = cl(2, 1, 0, 0.7) - at(2)
        return mixShot(mixShot(pat, gab, k.u(p0, p1, E.glide)), gab2, k.u(p1, k.dur, E.inOut))
      },
    ],
    // b3: medium close on Dee, a low 3/4 at her profile (mouth readable),
    // chalking, the board edge at right and Odette behind; a slow push in
    [at(3), (k) => drift(mixShot(S([-153.9, 41.4, -97.7], [-154.2, 41.3, -100.6], 34), S([-153.92, 41.38, -97.95], [-154.2, 41.28, -100.6], 32), k.u(0, k.dur, E.inOut)), t, { amp: 0.012 })],
    // b3 sting -> b4: insert on the board: Dee steps aside off the chalk and
    // the ls mini brings the listing (square to the board, swung left so Dee
    // at its south end leaves the frame; the board sits low-right with the
    // sky above it for the card). Creeps in for the whole shot
    [C.s3b, (k) => mixShot(S([-158.75, 41.77, -101.4], [-153.7, 41.15, -101.95], 38), S([-158.05, 41.7, -101.42], [-153.7, 41.15, -101.95], 38), k.u(0, k.dur, E.inOut))],
    // b4 "Gabby never stops talking. || So where's she writing?" + b5: medium
    // on Dee, the chalk behind her
    // (from in front of her, west, so behind her are the board, the railing and
    // the lit yard rather than the glare off the wet junction to the south)
    // She stands left of frame, clear of card 4 (top right); b5's mini pops out
    // at frame centre
    [C.s4b, (k) => drift(mixShot(S([-158.3, 41.6, -97.6], [-155.0, 41.1, -97.6], 36), S([-158.0, 41.57, -97.68], [-155.0, 41.1, -97.62], 35), k.u(0, k.dur, E.inOut)), t, { amp: 0.03 })],
    // b6: the fold into Tracy (Dee's voice-over; she watches it): eases in
    // over the whole line
    [at(6), (k) => mixShot(S([-155.6, 40.85, -94.3], [-155.0, 40.6, -97.9], 40), S([-155.6, 40.97, -94.6], [-155.05, 40.8, -97.9], 39), k.u(0.2, k.dur, E.inOut))],
    // b7: over his shoulder, close on the blank page, creeping in through "A
    // brand-new process every time I run him"
    [at(7), (k) => mixShot(S(PAD_CAM, LEAF_AT, 29), S([-155.08, 41.22, -97.07], LEAF_AT, 23), k.u(0, k.dur, E.inOut))],
    // ...then Dee under her brim, watching him, for "Never remembers a face";
    // a slow push to a close as her eyes go off down the street to the lamps
    // for "Some nights I envy him", held
    [C.s7b, (k) => drift(mixShot(S(DEE_CU_A, DEE_CU_AT, 30), S(DEE_CU_B, DEE_CU_AT, 28), k.u(0, k.dur, E.inOut)), t, { amp: 0.008 })],
    // b8: close two-shot, low, Tracy beaming up at Dee
    [at(8), (k) => drift(mixShot(S([-153.7, 41.3, -97.4], [-155.3, 41.05, -97.9], 44), S([-153.8, 41.28, -97.45], [-155.3, 41.08, -97.9], 42), k.u(0, k.dur, E.inOut)), t, { amp: 0.012 })],
    // b9: Dee and Tracy; the ln mini forks out of her and trots off
    // (from the north-west up the street, so Tracy stands clear of her instead
    // of in front of her face; both sit left of card 5, the lane's lit tube
    // stations behind)
    [at(9), (k) => drift(mixShot(S([-160.3, 41.7, -101.6], [-154.5, 41.0, -95.75], 38), S([-160.1, 41.68, -101.45], [-154.5, 41.0, -95.75], 37), k.u(0, k.dur, E.inOut)), t, { amp: 0.02 })],
    // b9: the lane: nickname.txt springs up as ln comes back with '0'
    [C.s9b, (k) => mixShot(S([-150.0, 41.4, -79.8], [-137.6, 41.6, -88.5], 40), S([-150.3, 41.45, -80.2], [-137.8, 41.6, -88.5], 40), k.u(0, k.dur))],
    // b9 hold: Tracy forks rm and clips his line on
    [C.s9c, (k) => drift(mixShot(S([-159.7, 41.5, -100.8], [-154.6, 40.9, -95.9], 36), S([-159.45, 41.48, -100.65], [-154.6, 40.92, -95.9], 35), k.u(0, k.dur, E.inOut)), t, { amp: 0.02 })],
    // b9 hold -> b10 "Lift 263, unlinkat": the cage down the face with the rm
    // mini, the stamp, back up; held on the cage at the top, ticket up, the
    // lens still settling in toward it
    [
      C.s10a,
      (k) => {
        const c = city.lift(263).cagePos()
        const y = lerp(35.5, c.y, 0.85)
        const sp = S([c.x + 7.2, y + 2.0, -56.8], [c.x + 2.4, lerp(y, c.y + 1.2, 0.6), -61.8], 40)
        return push(sp, 0.12 * k.u(0, k.dur, E.inOut))
      },
    ],
    // b10: the lane again, from b9's set-up: nickname.txt drops away as rm
    // comes back with '0' (both signs sit left of card 5, which holds over
    // this shot: the drop reads), the lens easing in on the lone draft.txt
    // through "Nothing destroyed"
    [C.s10b, (k) => mixShot(S([-150.3, 41.45, -80.2], [-137.8, 41.6, -88.5], 40), S([-149.95, 41.4, -80.55], [-137.8, 41.52, -88.5], 37), k.u(0, k.dur, E.inOut))],
    // b10: close on Tracy tearing the tape; the lens rises with the tear to
    // his face (talking before "granted" ends), then holds on him beaming
    // through the clue sting and the hold to the scene's end
    [C.s10c, (k) => drift(mixShot(S(TEAR_CAM, [-155.05, 40.62, -97.55], 34), S([-153.95, 41.15, -97.9], [-155.45, 40.88, -97.55], 37), k.u(0.5, 1.2, E.inOut)), t, { amp: 0.012 })],
  ])
}

// ---------------------------------------------------------------- figure helpers
// a mini popping out of its parent (fork): a halftone puff, scaled up with overshoot
function forkSet(pos, facing, u) {
  return { pos, facing, scale: 0.35 + 0.65 * E.back(u), puff: 0.1 + 0.89 * u, emote: 'surprised' }
}
// the parent takes the card and the mini is reaped: a puff, shrinking
function reapSet(pos, facing, u) {
  return { pos, facing, scale: 1 - 0.7 * E.in(u), puff: Math.max(0.01, Math.min(0.99, u)), emote: 'happy' }
}
// a traced walk: the figure moves along pts by the jerked clock tj (cast.jerk,
// stop-start bursts) over [t0, t1], at an even pace
function jerkWalk(ctx, fig, pts, t0, t1, tj, o = {}) {
  const P = pts.map((x) => ctx.G(x))
  const seg = []
  let len = 0
  for (let i = 1; i < P.length; i++) {
    seg.push(P[i].distanceTo(P[i - 1]))
    len += seg[seg.length - 1]
  }
  const d = clamp01((tj - t0) / (t1 - t0)) * len
  let acc = 0
  let i = 0
  while (i < seg.length - 1 && acc + seg[i] < d) acc += seg[i++]
  const pos = P[i].clone().lerp(P[i + 1], seg[i] > 0 ? (d - acc) / seg[i] : 0)
  return ctx.set(fig, { pos, facing: faceTo(P[i], P[i + 1]), walk: d / Math.max(0.5, (fig.height || 0.9) * 0.62), t: tj, ...o })
}

const TAPE = ['execve("/usr/bin/rm", ["rm", "nickname.txt"]) = 0', 'unlinkat(AT_FDCWD, "nickname.txt", 0)   = 0', '+++ exited with 0 +++'].join('\n')

// ---------------------------------------------------------------- props
const FOLD_INKS = ['#C9A14A', '#B87333', '#EFE3C6', '#DCE3EA', '#C9A14A', '#8A5A2B'].map((c) => new THREE.Color(c))

// a soft radial glow on a canvas (white; tinted by the material)
function glowTex(key, inner = 0.0, k = 2.2) {
  return cachedText(`janitor-glow|${key}`, () => {
    const c = document.createElement('canvas')
    c.width = c.height = 128
    const g = c.getContext('2d')
    const img = g.createImageData(128, 128)
    for (let y = 0; y < 128; y++)
      for (let x = 0; x < 128; x++) {
        const r = Math.hypot(x - 63.5, y - 63.5) / 63.5
        const a = r >= 1 ? 0 : Math.pow(1 - Math.max(0, r - inner) / (1 - inner), k)
        const i = (y * 128 + x) * 4
        img.data[i] = img.data[i + 1] = img.data[i + 2] = 255
        img.data[i + 3] = Math.round(255 * a)
      }
    g.putImageData(img, 0, 0)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  })
}

// Rota's hurricane lantern: a brass font and cap, iron guard wires round a
// glowing chimney, a bail handle; a warm pool on the setts and a halo. Four
// draw calls (metal merged, glass, pool, halo)
function makeLantern() {
  const root = new THREE.Group()
  const parts = []
  const add = (geo, x, y, z, rx = 0, rz = 0) => {
    geo.rotateX(rx)
    geo.rotateZ(rz)
    geo.translate(x, y, z)
    parts.push(geo.index ? geo.toNonIndexed() : geo)
  }
  add(new THREE.CylinderGeometry(0.085, 0.1, 0.07, 16), 0, 0.035, 0) // the font
  add(new THREE.CylinderGeometry(0.105, 0.105, 0.015, 16), 0, 0.075, 0) // its rim
  add(new THREE.CylinderGeometry(0.03, 0.09, 0.07, 16), 0, 0.29, 0) // the cap
  add(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 12), 0, 0.33, 0)
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4
    add(new THREE.CylinderGeometry(0.006, 0.006, 0.19, 5), Math.cos(a) * 0.088, 0.175, Math.sin(a) * 0.088) // guard wires
  }
  add(new THREE.TorusGeometry(0.083, 0.005, 5, 20), 0, 0.17, 0, Math.PI / 2) // guard ring
  add(new THREE.TorusGeometry(0.1, 0.006, 5, 20, Math.PI), 0, 0.33, 0, 0, 0) // the bail
  const keep = ['position', 'normal']
  for (const g of parts) for (const k of Object.keys(g.attributes)) if (!keep.includes(k)) g.deleteAttribute(k)
  const metal = new THREE.Mesh(mergeGeos(parts), new THREE.MeshStandardMaterial({ color: '#B08A3E', metalness: 0.85, roughness: 0.35 }))
  metal.castShadow = false
  const glass = new THREE.MeshBasicMaterial({ color: '#FFC77A', toneMapped: false })
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.19, 14), glass)
  chimney.position.y = 0.175
  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 3.4).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: glowTex('pool', 0.0, 1.6), color: '#FFB25E', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 }),
  )
  // on the setts, under the bale (the bale's own faces hide its middle)
  pool.position.y = 40.03 - LANTERN.y
  pool.renderOrder = 1
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('halo', 0.05, 2.0), color: '#FFC27A', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }))
  halo.scale.set(0.75, 0.75, 1)
  halo.position.y = 0.18
  root.add(metal, chimney, pool, halo)
  return { root, glass, pool, halo }
}
function mergeGeos(list) {
  let n = 0
  for (const g of list) n += g.attributes.position.count
  const pos = new Float32Array(n * 3)
  const nor = new Float32Array(n * 3)
  let o = 0
  for (const g of list) {
    pos.set(g.attributes.position.array, o * 3)
    nor.set(g.attributes.normal.array, o * 3)
    o += g.attributes.position.count
  }
  const out = new THREE.BufferGeometry()
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3))
  return out
}

function makeChalk() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.58), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false }))
  m.renderOrder = 2
  return m
}

// the chalk at stage n (1 '2' .. 7 everything)
function chalkTex(n) {
  return cachedText(`janitor-chalk|${n}`, () => {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 352
    const g = c.getContext('2d')
    g.fillStyle = '#F2E8D5'
    g.strokeStyle = '#F2E8D5'
    g.lineCap = 'round'
    g.lineJoin = 'round'
    g.textBaseline = 'middle'
    g.font = '700 132px "Courier New", ui-monospace, monospace'
    g.fillText(n >= 2 ? '20' : '2', 26, 118)
    if (n >= 4) g.fillText(n >= 5 ? '31' : '3', 330, 118)
    if (n >= 3) {
      // the arrow 20 -> 31
      g.lineWidth = 12
      g.beginPath()
      g.moveTo(200, 120)
      g.lineTo(312, 120)
      g.moveTo(286, 96)
      g.lineTo(314, 120)
      g.lineTo(286, 144)
      g.stroke()
    }
    if (n >= 6) {
      // "still growing": a rising line under it
      g.lineWidth = 10
      g.beginPath()
      g.moveTo(40, 300)
      g.lineTo(140, 272)
      g.lineTo(200, 286)
      g.lineTo(320, 238)
      g.lineTo(400, 248)
      g.lineTo(466, 208)
      g.stroke()
    }
    if (n >= 7) {
      g.beginPath()
      g.moveTo(432, 200)
      g.lineTo(470, 205)
      g.lineTo(460, 242)
      g.stroke()
    }
    // chalk grain (a fixed pattern, not random)
    g.globalCompositeOperation = 'destination-out'
    for (let i = 0; i < 900; i++) {
      const x = Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1)
      const y = Math.abs((Math.sin(i * 78.233) * 12345.678) % 1)
      g.fillRect(x * 512, y * 352, 2, 2)
    }
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  })
}

// a clean cream leaf laid over Tracy's pad (in the pad's own frame): ruled
// faint navy, nothing written on it
const LEAF_LOCAL = new THREE.Matrix4().makeTranslation(0, -0.012, 0.0148)
function makeLeaf() {
  const c = document.createElement('canvas')
  c.width = 150
  c.height = 200
  const g = c.getContext('2d')
  g.fillStyle = PAL.white
  g.fillRect(0, 0, 150, 200)
  g.fillStyle = 'rgba(31,42,68,0.22)'
  for (let y = 34; y < 196; y += 13) g.fillRect(8, y, 134, 1.5)
  // the brass rings at the head of the leaf
  g.fillStyle = '#B08A3E'
  for (let x = 18; x < 140; x += 19) g.fillRect(x, 5, 6, 12)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.2), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }))
}

// the torn strip of strace tape, one line on it
function makeTorn() {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 72
  const g = c.getContext('2d')
  g.fillStyle = PAL.white
  g.fillRect(0, 0, 1024, 72)
  g.fillStyle = '#D8CCB4'
  for (let x = 8; x < 1024; x += 22) {
    g.fillRect(x, 4, 8, 6)
    g.fillRect(x, 62, 8, 6)
  }
  g.fillStyle = PAL.navy
  g.font = '700 33px "Courier New", ui-monospace, monospace'
  g.textBaseline = 'middle'
  g.fillText('unlinkat(AT_FDCWD, "nickname.txt", 0) = 0', 14, 37)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.044), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, toneMapped: false }))
  m.geometry.translate(0.31, 0, 0)
  return m
}
