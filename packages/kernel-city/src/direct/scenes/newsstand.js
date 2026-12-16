// Scene 6 — The newsstand, "Who's Holding the Door" (DESIGN §5.6; script.json
// 'newsstand'). VFS Plaza at the kernel's lamplit hour, the file lifts above it.
//
//   lead: Dee at the railing between cages 217 and 257, peering down the
//      shaft (a slow push while the title card settles).
//   b0 Pip: "Morning, Detective. This is /proc..." Low on Pip at his counter
//      from his first word, chin up, hollering to the cliff top (a cheated
//      eyeline); he turns to his counter and the lens comes round to the
//      kiosk front under the /proc sign and creeps in.
//   b1 Dee: "Gabby talks all day... She's process 1312. What's she holding?"
//      Medium on Dee at the railing, talking down the shaft; on 'She's
//      process thirteen-twelve' Sudo offers a glove and she nods on the
//      number; she turns to the lane and two '#' minis fork round her
//      question: 'readlink' sprints west to lift 89, 'ls' drops in lift 257
//      (openat, then 217 getdents64).
//   b2 Pip: "...a file descriptor. Look at tag three." Close on Pip pulling
//      the warm paper from pigeonhole 1312 and tossing it to the readlink
//      mini (at the foot of 89) after 'Every file a program opens'; on
//      'numbered tag' Gabby's keyring: the navy strings print first, pink 3
//      sprouts on 'three' (Pip tosses the ls paper offscreen, after the
//      readlink one); on the reveal sting the camera rides its front through
//      the hold after the line (marks()). 0 1 2 converge
//      on turnstile 1 (one shared open file) and run on to /dev/null's inode
//      (plaque INODE 5, char 1,3); pink 3 runs down the face, through
//      turnstile 0, to the lit house with no sign. Card /proc/1312/fd: its
//      ls answer waits for the ls child's paper (just before 'three', outAt
//      '@3.end-0.6'), so readlink's '(deleted)' prints on the reveal sting.
//   b3 Dee: "gabby.log.1. Deleted. The name Rota gave it..." The track lands
//      on the house and holds it; on 'Deleted.' the pink circle strokes
//      '(deleted)' and the plate snaps into register (script.json circleAt);
//      cut to Dee at the railing after it, her children come home and are
//      reaped; she holds the '(deleted)' ticket. She runs stat: a third '#'
//      mini forks beside them as the cut lands and runs for lift 332 (statx).
//   b4 Pip: "Size and links, while the paper's still warm?" Medium on Pip,
//      the warm paper printing in his hand while the stat mini rides 332 down
//      offscreen; on 'the paper's' he tosses it down to the mini waiting at
//      the foot, then a sly look to the lens. Card stat -L.
//   b5 Dee: "Thirty-one gigs. Zero links..." The stat child comes back up
//      lift 332 holding up '0 links' (card insert; the card's answer prints
//      as it starts up, outAt), then just before 'Zero links' the house
//      plaque in the yard: INODE 1835021, links 0, a slow push; on 'And
//      Gabby's still got it open' the lens eases round to the door with the
//      pink string tied on and holds through the clue sting and the pause.
//   b6 dee_vo: the rule. A high wide from the south-west that cranes down
//      the pink string from the Heights, down the face, to the lit house
//      for 'the last hand is off the door'; on 'An open file is a hand.' cut
//      to Dee at the railing, mouth shut, looking down at the '0 links'
//      ticket, then out over the shaft.
//
// Cues sit on the voiced clauses (cl/clEnd: timed.json segs), so a re-voice
// keeps them on their words.
//   b7 dee_vo: "Rota took down the sign. Gabby never let go." A slow push
//      on Gabby, still chattering on her doorstep, that stops with her face
//      and pink tag 3 in frame and holds through the hold and tail.
import * as THREE from 'three'
import { E, shot, mixShot, drift, phase, lerp, twos, clamp01, faceTo, lerpAngle, RIDE_FACE } from '../kit.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const S = (p, at, fov = 40) => shot(V(...p), V(...at), fov)
const PINK = '#FF4F7B'
const NAVY = '#1F2A44'

// ---------------------------------------------------------------- blocking (world metres)
const DEE = V(-124.5, 40, -65.6) // at the railing between gates 217 and 257, over Pip
const SUDO = V(-126.0, 40, -66.7)
const HOME_E = V(-123.75, 40, -65.05) // fork spots in front of Dee (east / west)
const HOME_W = V(-125.25, 40, -65.05)
const HOME_S = V(-123.15, 40, -65.05) // the stat child: east of HOME_E, clear of the ls child coming home
const LANE_Z = -65.05
const PIP_OFF = V(0, 0.85, 0.4) // Pip stands on a step in the kiosk (counter 1.25 m)
const TOSS_FROM = V(-123.1, 17.35, -40.15) // Pip's throwing hand over the counter
const LIFTS = [89, 217, 257, 332]

// ---------------------------------------------------------------- clause marks
// cl(ctx, k, i, dx): clause i of beat k starts (clEnd: ends), absolute seconds
// + dx, from the voiced clause times (timed.json segs); with estimated timing,
// the clause's share of the line
function cl(ctx, k, i, dx = 0, end = 0) {
  const b = ctx.s.scene.beats[k]
  if (!b) return ctx.at(k, dx)
  if (b.segs && b.segs[i]) return b.t0 + b.segs[i][end] + dx
  const n = Math.max(1, (b.say || b.line || '').split(/\s*\|\|?\s*/).filter(Boolean).length)
  return b.t0 + (b.speech * Math.min(n, i + end)) / n + dx
}
const clEnd = (ctx, k, i, dx = 0) => cl(ctx, k, i, dx, 1)

// ---------------------------------------------------------------- the mini-Dee runner
// A '#' mini on a list of explicit steps, so one child can ride two lifts in a
// row (ls: openat on 257, then getdents64 on 217). Steps are [kind, t0, t1, o]
// in time order; between steps the mini holds the last step's end. Kinds:
//   fork, exec, walk { path, stride }, down { n }, bottom { n, catchAt },
//   up { n }, reap. o.ticket is what it carries during that step.
// Returns { mini, handed (reap has begun), step, u }.
function runMini(ctx, key, { program, steps, root = true }) {
  const t = ctx.s.t
  const mini = ctx.extra('mini', key)
  const first = steps[0]
  const last = steps[steps.length - 1]
  const res = { mini, handed: t >= last[1], step: null, u: 0 }
  // cages: at the top until the down ride, at the bottom until the ride up
  for (let i = 0; i < steps.length; i++) {
    const [k, a, b, o = {}] = steps[i]
    if (k !== 'down') continue
    const up = steps.find((s) => s[0] === 'up' && s[3].n === o.n && s[1] >= b)
    if (t < a) ctx.cage(o.n, 0)
    else if (t > b && up && t < up[1]) ctx.cage(o.n, 1)
    else if (up && t >= up[2]) ctx.cage(o.n, 0)
  }
  if (t < first[1] || t >= last[2]) return res
  let i = 0
  for (let j = 0; j < steps.length; j++) if (t >= steps[j][1]) i = j
  const [kind, a, b, o = {}] = steps[i]
  const u = phase(t, a, b)
  res.step = kind
  res.u = u
  const exec = steps.find((s) => s[0] === 'exec')
  mini.exec(exec && t >= lerp(exec[1], exec[2], 0.5) ? program : null)
  const base = { root, look: null }
  // o.card: carry the ticket as a lens-facing card (legible in a close
  // insert) instead of the figure's own small hand ticket
  const tk = o.ticket && !o.card ? { text: o.ticket, ink: o.ink || NAVY } : null
  const home = o.home || steps[0][3].home
  if (kind === 'fork') {
    ctx.set(mini, { ...base, pos: home, facing: o.facing ?? 0, scale: 0.35 + 0.65 * E.back(u), puff: Math.min(0.99, 0.1 + u * 0.9), emote: 'surprised' })
  } else if (kind === 'exec') {
    ctx.set(mini, { ...base, pos: home, facing: o.facing ?? 0, shimmer: Math.max(0.01, Math.min(0.99, u)), emote: 'determined' })
  } else if (kind === 'walk') {
    ctx.walk(mini, o.path, a, b, { ...base, keepY: true, emote: o.emote || 'determined', accel: 0.15, stride: o.stride, ticket: tk, pose: o.ticket ? { offer: 0.6 } : null, face1: o.face1 })
  } else if (kind === 'down' || kind === 'up') {
    // o.facing turns the rider in the cage (default RIDE_FACE, to the east bars)
    const rf = o.facing ?? RIDE_FACE
    if (t <= b) ctx.ride(mini, o.n, a, b, kind, { ...base, facing: rf, ticket: tk, pose: o.ticket ? 'raise' : 'idle', emote: kind === 'up' ? 'happy' : 'neutral' })
    else {
      ctx.cage(o.n, kind === 'down' ? 1 : 0)
      ctx.set(mini, { ...base, pos: ctx.rider(o.n, kind === 'down' ? 1 : 0), facing: rf, ticket: tk, pose: o.ticket ? 'raise' : 'idle', emote: 'happy' })
    }
  } else if (kind === 'bottom') {
    ctx.cage(o.n, 1)
    const step = E.bump(phase(u, 0.08, 0.92))
    const p = ctx.rider(o.n, 1).add(V(0.4 * step, 0, 1.8 * step))
    const caught = o.catchAt == null || t >= o.catchAt
    ctx.set(mini, { ...base, pos: p, facing: step > 0.05 ? (u < 0.5 ? 0.45 : Math.PI - 0.3) : RIDE_FACE, pose: caught && tk ? 'raise' : step > 0.4 ? 'offer' : 'idle', ticket: caught ? tk : null, emote: caught ? 'happy' : 'neutral' })
  } else if (kind === 'reap') {
    ctx.set(mini, { ...base, pos: home, facing: Math.PI, scale: 1 - 0.7 * E.in(u), puff: Math.max(0.01, Math.min(0.99, u)), emote: 'happy' })
  }
  if (o.card && o.ticket && (kind === 'up' || kind === 'walk')) {
    const h = mini.point('hand.r')
    ctx.paper(`${key}.card`, { at: h.add(V(0, 0.1, 0)), text: o.ticket, ink: o.ink || NAVY, bg: '#FBF7EE', w: 0.36, h: 0.22, face: 'cam', roll: -0.06 })
  }
  res.handed = t >= last[1]
  return res
}

// the operators at the foot of the file lifts this scene uses, stamping papers
// while a mini is at the bottom
function operators(ctx, bottoms) {
  const t = ctx.s.t
  for (const n of LIFTS) {
    const bt = bottoms[n] || []
    let st = 0
    for (const [a, b] of bt) st = Math.max(st, E.bump(phase(t, lerp(a, b, 0.3), lerp(a, b, 0.6))))
    ctx.stand(ctx.extra('operator', `lift${n}`), `operator.${n}`, Math.PI * 0.85, { pose: st > 0 ? 'stamp' : 'idle', stamp: st })
  }
}

// Gabby's file-descriptor strings: points for tag k. Every fd is an open file
// (a turnstile, struct file) on an inode: 0, 1 and 2 converge on ONE shared
// turnstile (the dup case: three fds, one open file) and run on as one string
// to /dev/null's inode, the character device with its plaque; pink 3 runs
// through turnstile 0 to the nameless house.
// Points are rounded to the centimetre: kit.string() rebuilds its tube only
// when the rounded signature changes, so unrounded points would leave the
// previous frame's tube in place (history-dependent pixels).
const q = (p) => V(Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100, Math.round(p.z * 100) / 100)
function fdPoints(ctx, gabby, k) {
  return fdRaw(ctx, gabby, k).map(q)
}
function fdRaw(ctx, gabby, k) {
  const { city } = ctx
  const a = gabby.point(`tag${k}`)
  if (k === 3) {
    const ts = city.turnstile(0).add(V(0, 1.0, 0))
    const route = city.route(a, ts, -162.4) // down the face between cages 0 and 1
    const door = city.house('gabby.hidden').door.clone().add(V(0, 1.2, 0))
    const mid = ts.clone().lerp(door, 0.5)
    mid.y += 1.5
    // the door is on the house's south face: come round its south-east
    // corner (house x -175.3..-171.7, z -13.6..-10.4) and run along the
    // front to it, instead of straight through the east wall
    const corner = V(-171.15, door.y + 0.25, -9.85)
    return [...route, mid, corner, door]
  }
  const ts = city.turnstile(TS_NULL).add(V(0, 1.0, 0))
  const route = city.route(a, ts, -161.8 + k * 0.3, { sag: 0.8 + k * 0.15 })
  // past the turnstile the three share one path, so they read as one string
  const dev = DEV_TIE
  const mid = ts.clone().lerp(dev, 0.5)
  mid.y += 1.2
  return [...route, mid, dev.clone()]
}
// /dev/null's inode: the round fixture east of the turnstiles (city: 'devnull',
// its '/dev/null' sign on a post at its north rim). The strings tie on at the
// post below the sign; the plaque under them says what kind of inode it is.
const TS_NULL = 1
const DEV_TIE = V(-151.55, 16.02, -37.76)
function devPlaque(ctx) {
  // a navy enamel plate with cream letters, like the Inode Yard's house plates
  ctx.paper('newsstand.devnull', { at: V(-151, 15.98, -37.8), text: 'INODE 5\n/dev/null\nchar 1,3', ink: '#F3E8CC', bg: NAVY, w: 1.0, h: 0.62, face: 0 })
}

// The string reveal, shared by the staging and the camera that follows it.
// Pip tosses readlink's paper after 'Every file a program opens' (TOSS1); the
// navy strings 0 1 2 start printing as the keyring shot opens on 'numbered
// tag' (A0); pink 3 sprouts on 'three' of 'Look at tag three' (S3) and races
// down the street to the lip, which it reaches on the reveal sting at the end
// of Pip's line (LIP); the camera rides its front down the face, through
// turnstile 0, and lands on the house door during the authored hold, just as
// Dee starts (LAND).
function marks(ctx) {
  const { at, said } = ctx
  return {
    TOSS1: clEnd(ctx, 2, 0, 0.15),
    A0: cl(ctx, 2, 1, 0.3),
    S3: clEnd(ctx, 2, 3, -0.55),
    LIP: said(2, 0.2),
    LAND: at(3, 0.7),
  }
}
function reveal(ctx, gabby) {
  const { A0, S3, LIP, LAND } = marks(ctx)
  const pts3 = fdPoints(ctx, gabby, 3)
  const curve = new THREE.CatmullRomCurve3(pts3, false, 'centripetal')
  // the fraction of the string's length at the cliff lip
  const sp = curve.getSpacedPoints(200)
  let iLip = sp.findIndex((p) => p.z > -64.4)
  if (iLip < 0) iLip = 100
  const fLip = iLip / 200
  const ua = ctx.u(S3, LIP, E.in)
  const ub = ctx.u(LIP, LAND, (u) => 0.5 * u + 0.5 * E.out(u))
  const r3 = ua * fLip + ub * (1 - fLip)
  const r012 = ctx.u(A0 + 0.25, LIP + 1.2, E.in)
  return { pts3, curve, fLip, r3, r012, front: curve.getPointAt(clamp01(r3)), ub }
}

export default function newsstand(ctx, s) {
  const { city, at, said, end } = ctx
  const t = s.t
  const dee = ctx.fig('dee')
  const pip = ctx.fig('pip')
  const sudo = ctx.fig('sudo')
  const gabby = ctx.fig('gabby')

  // ================================================================ marks
  const B1 = at(1)
  const { A0, TOSS1 } = marks(ctx)
  const LAND1 = TOSS1 + 0.8
  // b1: Sudo's glove on 'She's process thirteen-twelve', the nod on the
  // number; she turns to the lane at the end of that clause (the b1(b) cut
  // just before it) and her children fork round 'What's she holding?':
  // readlink a breath ahead (the long run west to 89, at the foot before
  // Pip's toss), ls on the question
  const GLOVE = cl(ctx, 1, 2, -0.2)
  const NOD = cl(ctx, 1, 2, 0.85)
  const TURN = clEnd(ctx, 1, 2, 0.05)
  const CUT1B = clEnd(ctx, 1, 2, -0.1)
  // ls: forks on the question, opens on 257, lists on 217; Pip's paper
  // goes down to it after the readlink one, under the keyring shot
  const F = cl(ctx, 1, 3)
  const LS = {
    fork: F,
    down257: F + 1.85,
    bottom257: F + 3.15,
    up257: F + 3.95,
    walk217: F + 5.25,
    down217: F + 6.35,
    bottom217: F + 7.55,
    up217: F + 8.95,
    upEnd: F + 10.25,
  }
  const TOSS2 = Math.max(LS.bottom217 + 0.4, LAND1 + 1.0)
  const LAND2 = TOSS2 + 0.8
  // b3: cut to Dee after 'Deleted.'; her children are home as it lands
  const CUT3 = clEnd(ctx, 3, 1, 0.15)
  LS.reap = CUT3 + 0.2
  // readlink: at the foot of 89 just before its paper lands, back up, and
  // walks home along the lane to be reaped beside Dee
  const RL = { fork: TURN + 0.1 }
  RL.bottom = LAND1 - 0.35
  RL.down = RL.bottom - 1.2
  RL.up = LAND1 + 0.5
  RL.top = RL.up + 1.3
  RL.reap = CUT3 + 0.4
  RL.back = Math.max(RL.top + 0.2, RL.reap - 5.8)
  // stat: forks in front of Dee as the cut lands on her (beside her other
  // children coming home), rides 332 down while Pip's paper prints and is at
  // the foot by 'Size and links'; Pip tosses it on 'still warm', it catches
  // it and starts up just before b5 (the card prints the answer as it does,
  // outAt '@1.end'), so the cage is coming up the shaft as the b5 insert
  // opens and the answer is in Dee's hand before she says 'Zero links'
  const ST = { fork: CUT3 - 0.15, bottom: clEnd(ctx, 4, 0, -0.05), toss: clEnd(ctx, 4, 1, -1.1), reap: at(6, -0.7) }
  ST.down = ST.bottom - 1.4
  const LAND3 = ST.toss + 0.8
  ST.up = LAND3 + 0.2
  ST.back = ST.up + 1.1
  // b6: cut to Dee on 'An open file is a hand.'
  const DEE6 = cl(ctx, 6, 4, -0.15)

  // ================================================================ staging
  devPlaque(ctx)
  // --- the lift tops: Dee at the railing, Sudo at her shoulder
  const lsRun = runMini(ctx, 'ns.ls', {
    program: 'ls',
    steps: [
      ['fork', LS.fork, LS.fork + 0.5, { home: HOME_E, facing: 0.3 }],
      ['exec', LS.fork + 0.5, LS.fork + 1.0, { facing: 0.3 }],
      ['walk', LS.fork + 1.0, LS.down257, { path: [HOME_E, V(-122.4, 40, LANE_Z), 'lift.257.top'] }],
      ['down', LS.down257, LS.bottom257, { n: 257 }],
      ['bottom', LS.bottom257, LS.up257, { n: 257, ticket: '3' }],
      ['up', LS.up257, LS.walk217, { n: 257, ticket: '3' }],
      ['walk', LS.walk217, LS.down217, { path: ['lift.257.top', V(-124.5, 40, -64.85), 'lift.217.top'], ticket: '3' }],
      ['down', LS.down217, LS.bottom217, { n: 217 }],
      ['bottom', LS.bottom217, LS.up217, { n: 217, ticket: '0 1 2 3', catchAt: LAND2 }],
      ['up', LS.up217, LS.upEnd, { n: 217, ticket: '0 1 2 3' }],
      ['walk', LS.reap - 0.95, LS.reap, { path: ['lift.217.top', V(-126.2, 40, LANE_Z), HOME_E], ticket: '0 1 2 3', face1: Math.PI }],
      ['reap', LS.reap, LS.reap + 0.55, { home: HOME_E }],
    ],
  })
  const rlRun = runMini(ctx, 'ns.readlink', {
    program: 'readlink',
    steps: [
      ['fork', RL.fork, RL.fork + 0.4, { home: HOME_W, facing: -0.3 }],
      ['exec', RL.fork + 0.4, RL.fork + 0.8, { facing: -0.3 }],
      ['walk', RL.fork + 0.8, RL.down, { path: [HOME_W, V(-126.4, 40, LANE_Z), 'lift.89.top'], stride: 1.6 }],
      ['down', RL.down, RL.bottom, { n: 89 }],
      ['bottom', RL.bottom, RL.up, { n: 89, ticket: '(deleted)', ink: PINK, catchAt: LAND1 }],
      ['up', RL.up, RL.top, { n: 89, ticket: '(deleted)', ink: PINK }],
      ['walk', RL.back, RL.reap, { path: ['lift.89.top', V(-126.4, 40, LANE_Z), HOME_W], ticket: '(deleted)', ink: PINK, stride: 1.1, face1: Math.PI }],
      ['reap', RL.reap, RL.reap + 0.55, { home: HOME_W }],
    ],
  })
  const stRun = runMini(ctx, 'ns.stat', {
    program: 'stat',
    steps: [
      ['fork', ST.fork, ST.fork + 0.45, { home: HOME_S, facing: 0.5 }],
      ['exec', ST.fork + 0.45, ST.fork + 0.85, { facing: 0.5 }],
      ['walk', ST.fork + 0.85, ST.down, { path: [HOME_S, V(-122.4, 40, LANE_Z), 'lift.332.top'], stride: 2.0 }],
      ['down', ST.down, ST.bottom, { n: 332 }],
      ['bottom', ST.bottom, ST.up, { n: 332, ticket: '0 links', ink: PINK, catchAt: LAND3 }],
      // up facing the gate and the b5 lens on the lane, the answer held high
      ['up', ST.up, ST.back, { n: 332, ticket: '0 links', ink: PINK, facing: Math.PI - 0.15, card: true }],
      // from its spot in the cage (on camera in b5), out through the gate
      ['walk', ST.back, ST.reap, { path: [ctx.rider(332, 0), 'lift.332.top', V(-122.4, 40, LANE_Z), HOME_S], ticket: '0 links', ink: PINK, stride: 1.4, face1: Math.PI, card: true }],
      ['reap', ST.reap, ST.reap + 0.55, { home: HOME_S }],
    ],
  })
  // (not in the high b6 wide: specks there, and ~40 draw calls each, which
  // took that shot past the frame budget)
  if (!ctx.within(at(6), DEE6)) operators(ctx, {
    257: [[LS.bottom257, LS.up257]],
    217: [[LS.bottom217, LS.up217]],
    89: [[RL.bottom, RL.up]],
    332: [[ST.bottom, ST.up]],
  })

  // Dee: talks down the shaft at Pip; turns to Sudo for the glove and nods
  // on the number; watches her children go; holds what they bring back
  {
    const glove = ctx.u(GLOVE, GLOVE + 0.45, E.inOut) * (1 - ctx.u(TURN - 0.45, TURN + 0.05, E.inOut))
    const nod = E.bump(phase(t, NOD, NOD + 0.45))
    const pipHead = V(-124, 17.3, -41.2)
    const sudoHand = SUDO.clone().add(V(0.3, 1.1, 0.35))
    let look = pipHead
    // briefing Sudo through her first sentence (her face to the b1 lens)
    if (t > B1 + 0.15 && t <= GLOVE - 0.1) look = SUDO.clone().add(V(0.1, 1.45, 0.2))
    else if (t > GLOVE - 0.1 && t < TURN) look = sudoHand.clone().add(V(0, -0.5 * nod, 0))
    else if (t >= TURN && t < at(2)) look = V(-122.4, 40.5, -63.5) // the ls mini at its gate
    else if (t >= CUT3 - 0.4 && t < at(4)) look = (t < ST.fork + 0.9 ? HOME_S : HOME_E).clone().add(V(0.2, 0.6, 0.3))
    // b6, Dee's voice-over: down at the '0 links' ticket in her hand, then
    // her eyes come up and out over the shaft toward the house on 'a hand'
    else if (t >= DEE6 - 0.55) look = t < DEE6 + 1.35 ? DEE.clone().add(V(0.3, 0.95, 0.6)) : V(-150, 24, -20)
    const holding = rlRun.handed && t < at(6)
    const statHeld = stRun.handed
    let fDee = lerp(0, -0.45, ctx.u(B1 + 0.1, B1 + 0.4, E.inOut))
    fDee = lerp(fDee, 0.5, ctx.u(TURN - 0.1, TURN + 0.3, E.inOut))
    fDee = lerp(fDee, 0, ctx.u(at(2), at(2, 0.4), E.inOut))
    ctx.stand(dee, DEE, twos(fDee * 100) / 100, {
      look,
      lookWeight: 0.9,
      pose: holding || statHeld ? 'offer' : t > RL.fork - 0.2 && t < LS.fork + 0.5 ? { point: 0.5 } : 'idle',
      ticket: null,
      emote: s.speaking === 'dee' ? 'chatty' : holding ? 'determined' : 'skeptical',
      cursor: !holding && t < LS.fork,
    })
    // what her children brought back, as a paper card at her hand that always
    // faces the lens (the figure's own ticket prop shows its back, mirrored,
    // while she is turned toward Sudo and the lane)
    if (holding || statHeld) {
      const h = dee.point('hand.r')
      // held up a little, clear of the railing's spears, her hand behind it
      ctx.paper('newsstand.dee.ticket', { at: h.add(V(0.02, 0.05, 0.15)), text: statHeld ? '0 links' : '(deleted)', ink: PINK, bg: '#FBF7EE', w: 0.3, h: 0.19, face: 'cam', roll: -0.08 })
    }
    ctx.stand(sudo, SUDO, 0.75, { pose: glove > 0.02 ? { glove: 1 } : 'idle', glove, emote: 'neutral', look: DEE.clone().add(V(0, 1.6, 0)), lookWeight: 0.6 })
  }

  // Pip in his kiosk
  {
    const base = ctx.P('pip.kiosk').add(PIP_OFF)
    // b0: hollers up at the cliff, then turns to his counter
    const upFace = 0.35 // leaning over his counter, chin up to the cliff top (a cheated eyeline: Dee is up behind the kiosk)
    let facing = lerpAngle(upFace, 0, ctx.u(at(0, 1.5), at(0, 2.1), E.inOut))
    let pose = 'counter'
    let look = null
    let paper = 0
    let steam = 0
    let paperText = '/proc/1312/fd/3'
    let lookWeight = 0.8
    let emote
    if (t < at(0, 1.6)) {
      pose = { lookup: 0.8, wave: 0.6 }
      look = V(-123.2, 26, -36.5)
      lookWeight = 1
    } else if (t < at(1)) pose = { counter: 0.5, offer: 0.6 }
    // b2: reach up to pigeonhole 1312, pull the paper, it prints warm, toss
    // A quick half-turn over his shoulder (profile, never his back), then
    // straight round to the slot and the lens, paper in hand, for the rest
    // of his line.
    const reach0 = at(2, 0.05)
    const turnIn = ctx.u(reach0, reach0 + 0.25, E.inOut) * (1 - ctx.u(reach0 + 0.5, reach0 + 0.75, E.inOut))
    if (t >= reach0 && t < TOSS1 + 0.5) {
      facing = lerpAngle(0.5, 1.35, turnIn)
      look = turnIn > 0.5 ? ctx.P('pip.pigeonhole.1312') : t < TOSS1 - 0.1 ? V(-121.5, 17.35, -37.8) : null
      pose = t < reach0 + 0.55 ? { raise: 1 } : t < TOSS1 - 0.1 ? { offer: 1 } : { wave: 0.9 }
      paper = t < reach0 + 0.4 ? 0 : t < TOSS1 ? ctx.u(reach0 + 0.4, reach0 + 0.8) : 0
      steam = t > reach0 + 0.7 && t < TOSS1 ? 1 : 0
      emote = 'happy'
    }
    // the ls paper (offscreen, under the keyring shot): same moves, quicker
    if (t >= TOSS2 - 1.0 && t < TOSS2 + 0.4) {
      facing = 0.2
      pose = t < TOSS2 - 0.1 ? { offer: 1 } : { wave: 0.9 }
      paper = t < TOSS2 ? ctx.u(TOSS2 - 1.0, TOSS2 - 0.6) : 0
      paperText = '/proc/1312/fd'
      steam = t < TOSS2 ? 1 : 0
    }
    // b4: one more paper slides out of his slot and prints through his
    // question, goes down the shaft on 'still warm' to the stat child at the
    // foot of 332; then a sly look to the lens
    if (t >= at(4) - 0.3 && t < at(5)) {
      facing = 0.25
      pose = t < ST.toss - 0.1 ? { offer: 1, counter: 0.2 } : t < ST.toss + 0.4 ? { wave: 0.9 } : { counter: 0.6 }
      paper = t < ST.toss ? ctx.u(at(4, 0.0), ST.toss - 0.15) : 0
      paperText = 'stat -L fd/3'
      steam = t < ST.toss ? 1 : 0
      emote = 'smug'
      look = V(-125.5, 17.5, -37.8) // the b4 lens
    }
    ctx.set(pip, { pos: base, facing, pose, look, lookWeight, paper, paperText, steam, emote })
    // the papers in the air
    const hand = (m) => m.point('hand.r')
    if (t > TOSS1 && t < LAND1) ctx.fly('newsstand.toss1', TOSS_FROM, hand(rlRun.mini), ctx.u(TOSS1, LAND1), { arc: 5, spin: 2, w: 0.36, h: 0.26, text: 'fd/3', bg: '#FBF7EE' })
    if (t > TOSS2 && t < LAND2) ctx.fly('newsstand.toss2', TOSS_FROM, hand(lsRun.mini), ctx.u(TOSS2, LAND2), { arc: 4, spin: 2, w: 0.36, h: 0.26, text: 'fd', bg: '#FBF7EE' })
    if (t > ST.toss && t < LAND3) ctx.fly('newsstand.toss3', TOSS_FROM, hand(stRun.mini), ctx.u(ST.toss, LAND3), { arc: 4.5, spin: 2, w: 0.36, h: 0.26, text: 'stat', bg: '#FBF7EE' })
  }

  // Gabby on her doorstep, writing and chattering, her keyring out; the diary
  // ribbon still runs down her street into lift 1
  const strings = t >= at(2)
  let rev = null
  if (strings) {
    const door = city.anchor('gabby.house.door')
    ctx.set(gabby, {
      pos: door.clone().add(V(0.1, 0, 0.15)),
      facing: -0.2,
      pose: 'write',
      emote: 'chatty',
      tags: true,
      talk: 0.3 + 0.4 * Math.max(0, Math.sin(t * 7.3) * Math.sin(t * 2.1)),
    })
    rev = reveal(ctx, gabby)
    const pen = gabby.point('pen')
    const cage = ctx.rider(1, 0)
    ctx.tape('newsstand.diary', [pen, V(pen.x + 0.15, 40.03, pen.z + 0.7), V(-159.9, 40.03, -114), V(-159.6, 40.03, -100), V(-159.6, 40.03, -70), V(-159.6, 40.35, -65.4), V(-159.6, cage.y + 1.4, -63.4), cage.add(V(0, 0.9, 0))], { flow: twos(t) * 0.9, width: 0.2 })
    ctx.cage(1, 0)
    // the yard crane parked north of the hero houses, clear of the lens
    city.crane.set({ z: -27 })
    // the reveal: strings print in as /proc is read
    const wide = ctx.within(at(6), at(7))
    for (let k = 0; k < 3; k++) ctx.string(`newsstand.fd${k}`, fdPoints(ctx, gabby, k), rev.r012, { color: NAVY, r: wide ? 0.12 : 0.045, segs: 140 })
    ctx.string('newsstand.fd3', rev.pts3, rev.r3, { color: PINK, r: wide ? 0.34 : 0.1, segs: 220 })
  }

  // ================================================================ the edit
  const PIP_HEAD = V(-124, 17.2, -41.2)
  const TAG3 = strings ? gabby.point('tag3') : V(-160.2, 40.5, -120.6)
  const DEE_AT = V(-124.5, 41.2, -65.6)
  const { LIP } = marks(ctx)
  // the house with no sign, locked off, the pink string on its door
  const HOUSE = S([-158, 21, -6], [-172, 16.5, -11], 40)
  ctx.edit([
    // lead: Dee at the railing between cages 217 and 257, over the shaft,
    // peering down it at the kiosk; a slow push while the title settles
    [at(-1), (k) => mixShot(S([-124.3, 44.2, -49.0], DEE_AT.toArray(), 32), S([-124.4, 43.1, -55.0], DEE_AT.toArray(), 30), k.u(0, k.dur, E.inOut))],
    // b0: low at the foot of the cut face, Pip leaning out of his kiosk
    // hollering up the shaft (on him from his first word); as he turns to
    // his counter the lens comes round to the kiosk front and settles, then
    // creeps in on the sign and the pigeonholes for the rest of his line
    [at(0), (k) => {
      const low = S([-121.7, 17.5, -36.6], [-123.95, 16.85, -41.0], 38)
      const front = S([-124.4, 18.3, -33.6], [-124, 17.7, -41.5], 40)
      const near = S([-124.38, 18.25, -34.7], [-124, 17.75, -41.5], 38)
      const settle = mixShot(front, near, k.u(3.6, k.dur, E.inOut))
      return drift(mixShot(low, settle, k.u(1.5, 3.6, E.glide)), t, { amp: 0.02 })
    }],
    // b1 (a): over Sudo's glove from the west, Dee facing the lens, talking
    // down the shaft; a slow creep in through her first sentence and the
    // glove beat
    [at(1), (k) => drift(mixShot(S([-129.6, 41.7, -64.75], [-125.0, 41.1, -66.0], 36), S([-129.2, 41.66, -64.82], [-125.0, 41.1, -66.0], 34), k.u(0, k.dur, E.inOut)), t, { amp: 0.02 })],
    // b1 (b): Dee at the railing, from along the lane, as she turns to watch
    // and asks: her children fork in front of her, the readlink child runs
    // off down the lane behind her, the ls child for the near cage
    [CUT1B, (k) => drift(mixShot(S([-117.6, 41.8, -65.4], [-124.5, 40.9, -65.8], 38), S([-117.9, 41.75, -65.0], [-124.6, 40.8, -65.6], 37), k.u(0, k.dur)), t, { amp: 0.03 })],
    // b2: close on the warm paper at the counter, pigeonholes behind
    [at(2), (k) => drift(mixShot(S([-121.5, 17.35, -37.8], [-123.4, 16.95, -41.0], 36), S([-121.8, 17.3, -38.3], [-123.4, 16.95, -41.0], 35), k.u(0, k.dur)), t, { amp: 0.02 })],
    // b2 (a): Gabby's keyring, on 'numbered tag': the navy strings print off
    // it while the lens creeps in, then on 'three' pink 3 sprouts and races
    // off down her street
    [A0, (k) => {
      const s0 = mixShot(S([-162.3, 41.25, -118.4], [TAG3.x, TAG3.y + 0.25, TAG3.z], 38), S([-162.3, 41.25, -118.4], [TAG3.x, TAG3.y + 0.25, TAG3.z], 35), k.u(0, k.dur - 1.6, E.inOut))
      const s1 = S([-163.2, 41.8, -116.9], [-160.4, 40.55, -118.6], 40)
      return drift(mixShot(s0, s1, k.u(k.dur - 1.6, k.dur, E.inOut)), t, { amp: 0.015 })
    }],
    // b2 (b) - b3: on the sting the camera rides string 3's front over the
    // lip, down the face, past the turnstiles and on to the lit house with
    // no sign, through the hold after Pip's line
    [LIP, () => {
      const v = rev ? rev.ub : 1
      const f = rev ? rev.front : V(-173.5, 16.2, -9.8)
      const ride = shot(f.clone().add(V(13, 5, 14)), f, 42)
      return drift(mixShot(ride, HOUSE, E.inOut(phase(v, 0.72, 1))), t, { amp: 0.015 * E.inOut(phase(v, 0.9, 1)) })
    }],
    // b3: after 'Deleted.', cut to Dee at the railing as her children come
    // home and are reaped; she says whose name it was (a slight creep)
    // (both Dee shots sit a little left of centre, her hat clear of the card
    // pinned top right)
    [CUT3, (k) => drift(mixShot(S([-123.3, 42.0, -61.8], [-124.1, 40.95, -65.6], 37), S([-123.3, 42.0, -61.8], [-124.1, 40.95, -65.6], 35), k.u(0, k.dur, E.inOut)), t, { amp: 0.02 })],
    // b4: medium on Pip, a paper printing in his hand, a look to the lens
    [at(4), (k) => drift(mixShot(S([-125.7, 17.55, -37.6], [-122.5, 17.0, -41.6], 38), S([-125.4, 17.5, -38.0], [-122.5, 17.0, -41.6], 37), k.u(0, k.dur)), t, { amp: 0.02 })],
    // b5 (card insert): the top of lift 332 from up the lane, west: the cage
    // comes up the shaft with the stat child holding up '0 links', and it
    // steps out and trots home toward the lens
    [at(5), (k) => drift(mixShot(S([-105.95, 41.2, -68.3], [-105.3, 40.55, -62.6], 38), S([-106.0, 41.15, -68.2], [-105.9, 40.6, -63.6], 38), k.u(0.9, k.dur, E.inOut)), t, { amp: 0.02 })],
    // b5: just before 'Zero links', the house plaque, INODE 1835021, links 0
    // (a slow push through 'No name anywhere'); on 'And Gabby's still got
    // it open' the lens eases back and round to the door with the pink
    // string still tied on, and holds there for the clue sting and the pause
    [cl(ctx, 5, 1, -0.2), (k) => {
      const door0 = cl(ctx, 5, 3, -0.25) - cl(ctx, 5, 1, -0.2) // shot-local
      const plaque = mixShot(S([-170.4, 17.4, -5.6], [-172.3, 16.6, -8.9], 34), S([-170.9, 17.2, -6.4], [-172.3, 16.6, -8.9], 34), k.u(0, door0 + 0.6, E.inOut))
      const door = S([-164, 19.5, -6], [-172.8, 16.2, -12], 40)
      return drift(mixShot(plaque, door, k.u(door0, door0 + 2.5, E.glide)), t, { amp: 0.02 })
    }],
    // b6: wide and high from the south-west: the Heights with Gabby's
    // street, the pink string taut down the cut face; the crane sinks and
    // tilts down it, over the turnstiles, to the lit house it is tied to,
    // while the rule is laid out
    [at(6), (k) => drift(mixShot(S([-200, 58, -6], [-150, 24, -70], 44), S([-196, 44, 8], [-168, 18, -20], 46), k.u(0.3, k.dur, E.glide)), t, { amp: 0.03 })],
    // b6 ('An open file is a hand.'): Dee at the railing, thinking it over,
    // the '0 links' ticket in her hand; her mouth shut
    [DEE6, (k) => drift(mixShot(S([-123.2, 41.95, -62.0], [-124.15, 41.0, -65.6], 36), S([-123.45, 41.8, -62.8], [-124.15, 41.05, -65.6], 34), k.u(0, k.dur, E.inOut)), t, { amp: 0.02 })],
    // b7: Gabby on her doorstep, still talking, the pink string off tag 3;
    // a slow push that stops with her face and the tag both in frame
    [at(7), (k) => drift(mixShot(S([-163.5, 41.6, -116.5], [TAG3.x, TAG3.y + 0.4, TAG3.z], 38), S([-162.55, 41.1, -118.2], [TAG3.x, TAG3.y + 0.42, TAG3.z], 32), k.u(0, k.dur - 1.0, E.inOut)), t, { amp: 0.015 })],
  ])
  // the key light's shadow frustum, tight round whoever the shot is on (the
  // wide b6 keeps the city's own)
  const SH = [
    [at(-1), DEE, 10],
    [at(0), PIP_HEAD, 10],
    [at(1), DEE, 10],
    [at(2), PIP_HEAD, 8],
    [A0, V(-160, 40, -118), 10],
    [LIP, null, 0],
    [CUT3, DEE, 8],
    [at(4), PIP_HEAD, 8],
    [at(5), V(-108, 40, -64.4), 8],
    [cl(ctx, 5, 1, -0.2), V(-171, 15, -8), 10],
    [at(6), null, 0],
    [DEE6, DEE, 8],
    [at(7), V(-160, 40, -120.5), 8],
  ]
  let sh = SH[0]
  for (const e of SH) if (t >= e[0]) sh = e
  if (sh[1]) ctx.shadowAt(sh[1], sh[2])
}
