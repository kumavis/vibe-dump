// Scene 3 — The Books Don't Balance (DESIGN §5.3; script.json 'books').
// Dee's office on Terminal Row, 09:35, rain on the blinds. The room's own gas
// (a brass pendant, a picture lamp over the cork, a bracket by the door) is
// scene-local, in books.set.js; the statfs/du/dmesg cards are lit paper and
// the evidence is chalked on a slate (its bracket stays the cast's pink).
//
//   lead  wide from the north-west corner: the rain-streaked blinds, Dee
//       typing at her desk, Odette waiting in the client chair; the camera
//       settles over Odette's shoulder onto Dee.
//   b0  (Dee's V.O.; her mouth stays shut) she stops typing and sits back; a
//       mini-Dee forks out of her on "a copy of me" (puff) and stands looking
//       up at her through "a fork."; it execs on "changes hats" ('df' on its
//       cap) and sets off for the door; the camera pans with it.
//   b1  on "Disk free." it goes through the door. Cutaway: it drops in lift
//       137. Insert on the corkboard: it hops up and pins the statfs slip (a
//       copy of ext4's ledger) on "the filesystem's books". Cutaway, in the
//       pause: ext4 Hall's JOURNAL ledger, the rows marked as Dee reads them
//       out; the mini is reaped off screen.
//   b2  over Dee's shoulder onto Odette in the client chair.
//   b3  two-shot: Dee gets up, crosses to the board and taps 'root 5G' on
//       "the administrator"; turns to Odette in the pause and says "Normal.
//       Not our thief." to her face.
//   b4  medium on Dee at the board from the north-west, three-quarter front:
//       a 'du' mini forks at her side and sets off; cut in the pause after
//       "walks every street" to the wide on the door, the mini crossing the
//       room to wait there; Sudo steps in from the rain on "Some doors are
//       locked." and his glove comes up on "Sudo has the keys."
//   b5  doorway medium: Sudo's glove; the pink '#' pins onto the MINI
//       (registration snap). Montage: the '#' mini rides lift 217 (getdents64:
//       the names), then lift 262 (newfstatat: the sizes), its clicker running
//       across both. The du card's answer (outAt in script.json) prints as it
//       comes home. The hold: back at the board it pins card 2 and is reaped;
//       Dee, turned to the room, watches it, glances at Odette (see?), then
//       turns to the cork and takes up the chalk.
//   b6  push-in on the board as she chalks on the words: the 64 bar on
//       "sixty-four", the 95 bar on "ninety-five", the pink bracket on
//       "thirty-one". The clue sting, then the hold on Odette, staring.
//   b7  close on Dee under the brim; she glances to the window; whip-pan...
//   b8  ...(V.O.) down to the Clock Tower drum: dmesg reads, it doesn't write.
//       The band is parked on its oldest records, the two nvme boot lines, in
//       old ink with the grep's matches underlined in mustard (on "dmesg."); no
//       print cursor. The pneumatic line carries copies off to VFS Plaza.
//       Closer on the band for "Only start-up notes.", then back in the office
//       on "nothing to confess" the '#' dmesg mini pins card 3 and is reaped; Dee, turned
//       out to the room so her face reads, watches it in and folds her arms,
//       unconvinced.
//   b9  from along the board: Dee unpins the cards (her face toward the
//       sheet), settles her hat on "Something changed overnight.", her cursor
//       goes out and she sets off. Cut outside in the pause before "Who works
//       nights?": the doorway from the rainy lane. She stops in
//       it on "The janitor." (the button) and steps out of frame; the doorway
//       holds empty under the '$' sign for the tail.
import * as THREE from 'three'
import { E, shot, mixShot, push, orbit, drift, phase, lerp, twos, faceTo, lerpAngle, RIDE_FACE } from '../kit.js'
import { POSES, hash } from '../../world/rig.js'
import { PAL } from '../../world/cast/common.js'
import { officeLights, paperMat, inkMat, merged } from './books.set.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const S = (p, at, fov = 40) => shot(V(...p), V(...at), fov)

// a seated pose: the hips drop and the legs come forward (arms as idle, so it
// layers under carry / type / offer)
POSES['books.sit'] = { lsz: 0.13, rsz: -0.13, lex: -0.18, rex: -0.18, crouch: 2.6 }
const SIT_C = 2.6

// ---------------------------------------------------------------- the office (world metres)
// Dee's office: x 71.75..80.25, z -96.75..-90.25, floor y 40. The window
// (blinds) is the south wall behind her desk; the door is in the west wall at
// z -91.9; the corkboard is on the east wall, its face at x 80.13.
const DEE_CHAIR = V(76, 40, -90.95)
const ODETTE_CHAIR = V(76, 40, -93.3)
const ODETTE_HEAD = V(76, 41.35, -93.3)
const BOARD_X = 80.11 // just proud of the cork
const BOARD_Z = -93.9
const AT_BOARD = V(79.3, 40, -94.25) // Dee's mark at the board: between card 1 (north) and the chalk sheet (south)
const DOORWAY = V(71.75, 40, -91.55) // the south half of the doorway: the open leaf screens the north half
const SUDO_MARK = V(71.3, 40, -91.65)
const DU_WAIT = V(72.45, 40, -92.0) // the du mini waits here, north of Sudo's line from the camera
const OUTSIDE = V(69.9, 40, -91.35)
const WINDOW = V(76, 42.0, -90.2)
// board layout: u runs north (-) to south (+) along the cork, from its centre
const onBoard = (u, y) => V(BOARD_X, y, BOARD_Z + u)
// the cards sit low on the cork, where a 0.9 m mini can reach with a hop
const CARD1 = onBoard(-0.95, 41.36) // statfs slip (df)
const CARD2 = onBoard(0.25, 41.3) // du, under the chalk sheet
const CARD3 = onBoard(0.85, 41.3) // dmesg, beside it
const SHEET = onBoard(0.62, 42.0) // the chalk sheet
const MINI_AT = (u) => onBoard(u, 40).setX(79.6) // where a mini stands to pin at u

const sitY = (fig, seat) => 40 + seat - 0.118 * (fig.base || 1)

// ---------------------------------------------------------------- a mini-Dee's run, phase by phase
// plan: [[t0, t1, kind, opts], ...], contiguous. Kinds: fork, exec, walk,
// hold, ride, slice, bottom, reap. Hidden before the first and after the last.
// (kit.errand can't hold between phases or reap away from home; this can.)
function miniRun(ctx, key, program, plan, { rootFrom = Infinity, scale = 1 } = {}) {
  const t = ctx.s.t
  const mini = ctx.extra('mini', key)
  if (t < plan[0][0] || t >= plan[plan.length - 1][1]) return { mini, phase: t < plan[0][0] ? 'before' : 'done' }
  let seg = plan[0]
  for (const p of plan) if (t >= p[0]) seg = p
  const [t0, t1, kind, o = {}] = seg
  const u = phase(t, t0, t1)
  const root = t >= rootFrom
  const base = { root, scale, look: o.look ? ctx.P(o.look) : null, ticket: o.ticket || null }
  // the cap: the fedora until halfway through exec
  // (a run that starts after its exec, e.g. one seen only coming home, wears the cap throughout)
  let execAt = -Infinity
  for (const p of plan) if (p[2] === 'exec') execAt = lerp(p[0], p[1], 0.5)
  mini.exec(t >= execAt ? program : null)
  const facing = o.face != null ? (typeof o.face === 'number' ? o.face : faceTo(ctx.P(o.at), ctx.P(o.face))) : 0
  if (kind === 'fork') {
    ctx.set(mini, { ...base, pos: ctx.P(o.at), facing, scale: scale * (0.35 + 0.65 * E.back(u)), puff: Math.min(0.99, 0.1 + u * 0.9), emote: 'surprised' })
  } else if (kind === 'exec') {
    ctx.set(mini, { ...base, pos: ctx.P(o.at), facing, shimmer: Math.max(0.01, Math.min(0.99, u)), emote: 'determined' })
  } else if (kind === 'walk') {
    ctx.walk(mini, o.path, t0, t1, { ...base, keepY: true, emote: o.emote || 'determined', accel: 0.12, face1: o.face1 ?? null, pose: o.pose, stride: 0.75 })
  } else if (kind === 'hold') {
    const p = ctx.P(o.at)
    const hop = o.hop ? E.bump(phase(u, o.hop[0], o.hop[1])) : 0
    p.y += hop * 0.42
    let f = facing
    if (o.turn) f = lerpAngle(facing, typeof o.turn[2] === 'number' ? o.turn[2] : faceTo(p, ctx.P(o.turn[2])), E.inOut(phase(u, o.turn[0], o.turn[1])))
    ctx.set(mini, { ...base, pos: p, facing: f, pose: typeof o.pose === 'function' ? o.pose(u) : o.pose, emote: o.emote || 'determined' })
  } else if (kind === 'ride') {
    ctx.ride(mini, o.lift, t0, t1, o.dir || 'down', { ...base, pose: o.pose, emote: o.emote || 'neutral' })
  } else if (kind === 'slice') {
    // a montage ride: a slice [o.u0, o.u1] of the shaft, doors shut, cut in and out
    const v = lerp(o.u0, o.u1, E.inOut(u))
    ctx.cage(o.lift, v)
    ctx.set(mini, { ...base, pos: ctx.rider(o.lift, v), facing: RIDE_FACE, pose: o.pose, emote: o.emote || 'neutral' })
  } else if (kind === 'reap') {
    ctx.set(mini, { ...base, pos: ctx.P(o.at), facing, scale: scale * (1 - 0.7 * E.in(u)), puff: Math.max(0.01, Math.min(0.99, u)), emote: 'happy' })
  }
  return { mini, phase: kind, u }
}

// ---------------------------------------------------------------- printed props
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}
const MONO = '"Courier New", ui-monospace, monospace'
// an index card pinned to the cork: rows of [text, ink]; a mustard pushpin
function indexCard(rows, { w = 0.46, h = 0.3, title = null } = {}) {
  const px = 640
  const tex = canvasTex(Math.round(w * px), Math.round(h * px), (g, W, H) => {
    g.fillStyle = PAL.white
    g.fillRect(0, 0, W, H)
    g.strokeStyle = PAL.navy
    g.lineWidth = 5
    g.strokeRect(4, 4, W - 8, H - 8)
    let y = 14
    if (title) {
      g.fillStyle = PAL.navy
      g.fillRect(4, 4, W - 8, 46)
      g.fillStyle = PAL.white
      g.font = `800 32px ${MONO}`
      g.textBaseline = 'middle'
      g.fillText(title, 18, 28)
      y = 58
    }
    const rh = (H - y - 10) / rows.length
    rows.forEach(([text, ink], i) => {
      g.fillStyle = ink || PAL.navy
      let size = Math.min(40, rh * 0.8)
      g.font = `800 ${size}px ${MONO}`
      while (g.measureText(text).width > W - 34 && size > 12) g.font = `800 ${(size -= 2)}px ${MONO}`
      g.textBaseline = 'middle'
      g.fillText(text, 18, y + rh * (i + 0.5))
      g.fillStyle = 'rgba(31,42,68,0.18)'
      if (i < rows.length - 1) g.fillRect(14, y + rh * (i + 1) - 1, W - 28, 2)
    })
  })
  const grp = new THREE.Group()
  const card = new THREE.Mesh(new THREE.PlaneGeometry(w, h), paperMat(tex))
  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: PAL.mustard, toneMapped: false }))
  pin.position.set(0, h / 2 - 0.04, 0.02)
  grp.add(card, pin)
  grp.userData.rowH = (h - (title ? (58 / 640) : 14 / 640) - 10 / 640) / rows.length
  grp.userData.top = h / 2 - (title ? 58 / 640 : 14 / 640)
  return grp
}
// a flat coloured strip (underlines, chalk bars, the bracket), left-anchored
function strip(color, w, h) {
  const g = new THREE.PlaneGeometry(w, h)
  g.translate(w / 2, 0, 0)
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: true }))
}
function textPlane(text, w, h, { ink = PAL.paper, font = `800 96px ${MONO}`, align = 'left' } = {}) {
  const tex = canvasTex(Math.round(w * 400), Math.round(h * 400), (g, W, H) => {
    g.fillStyle = ink
    let size = H * 0.82
    g.font = font.replace(/\d+px/, `${size}px`)
    while (g.measureText(text).width > W - 6 && size > 10) g.font = font.replace(/\d+px/, `${(size -= 2)}px`)
    g.textBaseline = 'middle'
    g.textAlign = align
    g.fillText(text, align === 'left' ? 3 : align === 'right' ? W - 3 : W / 2, H / 2 + 2)
  })
  const geo = new THREE.PlaneGeometry(w, h)
  if (align === 'left') geo.translate(w / 2, 0, 0)
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }))
}
// on the cork: local +x = south (screen right seen from the room), +y up
const onCork = (grp, p) => {
  grp.position.copy(p)
  grp.rotation.set(0, -Math.PI / 2, 0)
  return grp
}


// the chalk slate on the cork
const SLATE = '#2B3236'
const CHALK = '#ECE6D6'
// the badge puff's inks (Dots wants THREE.Colors: a hex string gives NaN tints,
// which the bloom spreads over the whole frame as black)
const BADGE_INKS = [PAL.pink, PAL.pink, PAL.navy].map((c) => new THREE.Color(c))

// Odette leaning in toward the board (layers over books.sit + carry)
POSES['books.lean'] = { lean: 0.16, hx: -0.04 }

export default function books(ctx, s) {
  const { city, at, said, end } = ctx
  const t = s.t
  const dee = ctx.fig('dee')
  const odette = ctx.fig('odette')
  const sudo = ctx.fig('sudo')

  // ================================================================ marks
  // Keyed to the clauses of the voiced lines (timed.json segs: cl(k, i, f, dx)
  // is clause i of beat k, a fraction f through it, + dx), so a re-voice keeps
  // them on the words. The lines, clause by clause:
  //   b0 (V.O.) "Every program I start begins as a copy of me: | a fork. ||
  //          Then the copy changes hats, | and becomes the program."
  //   b1 "First, df. | Disk free. | It reads the filesystem's books. ||
  //       A hundred gigs. | Ninety-five used. | None available."
  //   b3 "The filesystem holds those back for the administrator. || Normal. | Not our thief."
  //   b4 "Then du, disk usage, | walks every street | and counts every file it
  //       can name. || Some doors are locked. | Sudo has the keys."
  //   b6 "Sixty-four by the street count. | Ninety-five by the books. ||
  //       Thirty-one gigs, | and no name on it."
  //   b8 (V.O.) "So I checked the drum: | the kernel's log, | dmesg. | A dying
  //       disk complains there first. || Only start-up notes. || The disk had nothing to confess."
  //   b9 "Not the disk. | Something changed overnight. || Who works nights? || The janitor."
  const cl = (k, i, f = 0, dx = 0) => clause(ctx, k, i, f) + dx
  const T = {
    // lead + b0 (V.O.): typing, then the df errand
    typeOff: at(0, 1.1),
    dfFork: cl(0, 0, 1, -0.6), // the puff on "a copy of me:"; it stands, looking up at her, through "a fork."
    dfExec: cl(0, 2, 0.75, -0.7), // the exec shimmers through "Then the copy changes hats,"...
    dfOut: cl(0, 2, 0.75, 0.7), // ...the cap stencils on at its midpoint, on "hats"; off on "and becomes the program."
    dfRide: cl(1, 1, 0, 0.02), // through the door on "Disk free.": cut to lift 137
    dfPin: cl(1, 2, 0, 0.9), // the insert on the cork: the slip pins on "the filesystem's books"
    ledger: cl(1, 3, 0, -0.3), // the ext4 ledger cutaway, in the pause before "A hundred gigs."
    // b3: Dee gets up on the line and crosses to the board, tapping 'root 5G'
    // on "the administrator"; turns to Odette for "Normal. Not our thief."
    rise: at(3, 0.05),
    cross0: at(3, 0.35),
    cross1: cl(3, 0, 1, -0.45),
    tap: cl(3, 0, 1, -0.35),
    toOdette: cl(3, 1, 0, -0.5),
    glance: cl(3, 2, 0, -0.15), // "Not our thief.": the skeptical look
    // b4 the du errand: it forks on "Then du", execs on "disk usage", walks
    // every street, and waits at the door through the pause
    duFork: at(4, 0.25),
    duExec: cl(4, 0, 0.45),
    duOut: cl(4, 0, 1),
    duDoor: cl(4, 2, 1, -0.1),
    b4cut: cl(4, 1, 1, 0.25), // the pause after "walks every street": cut to the door as it crosses the room
    sudoIn: cl(4, 3, 0, -0.2), // "Some doors are locked."
    sudoAt: cl(4, 3, 1),
    glove: cl(4, 4, 0, 0.15), // "Sudo has the keys."
    // b5: the badge, the montage, home at the card's outAt
    badge: at(5, 0.66), // the registration snap lands inside its puff (overlay: b.t0 + min(0.9, speech/2))
    duRun: at(5, 0.8),
    montage: at(5, 1.15),
    duBack: at(5, 2.4), // script.json books b5 card outAt {1: 2.4}: '64G /' prints as it comes home
    // b6: the chalk on the words
    chalk64: at(6, 0.05),
    chalk95: cl(6, 1, 0),
    chalk31: cl(6, 2, 0),
    react: said(6, 0.3), // after the clue sting: Odette
    // b7-b8
    whip: at(8, 0.25),
    tower: at(8, 0.6),
    grep: cl(8, 2, 0, 0.1), // the grep's matches underline on "dmesg."
    band: cl(8, 4, 0, -0.45), // closer on the band: "Only start-up notes."
    dmBack: cl(8, 5, 0, -0.1), // back to the cork on "The disk had nothing to confess."
    // b9
    unpin: at(9, 0.35),
    // she turns from the lens (to settle her hat and go) late in "Something
    // changed overnight.", so most of the line plays on her face
    hat: cl(9, 1, 0.7),
    leave0: cl(9, 1, 0.7, 0.55),
    out: cl(9, 2, 0, -0.5), // cut outside, on the pause before "Who works nights?"
    doorAt: cl(9, 3, 0), // she stops in the doorway on "The janitor."
    exit0: said(9, -0.05), // the button: she steps out
  }
  T.dfReap = T.dfPin + 1.15
  T.duMid = (T.montage + T.duBack) / 2 // the montage's cut, 217 -> 262
  T.exit1 = T.exit0 + 1.25
  const seated = t < T.rise + 0.4

  // ================================================================ the df errand (b0-b1)
  const dfHome = V(75.05, 40, -90.8)
  // two steps out past the desk's end, where the lens over Odette's shoulder sees all of it
  const dfPeek = V(74.4, 40, -90.95)
  miniRun(ctx, 'books.df', 'df', [
    [T.dfFork, T.dfFork + 0.55, 'fork', { at: dfHome, face: Math.PI }],
    [T.dfFork + 0.55, T.dfFork + 1.2, 'walk', { path: [dfHome, dfPeek], face1: Math.PI / 2, emote: 'surprised' }],
    // a beat ("a fork."): it looks up at her, then round at the room
    [T.dfFork + 1.2, T.dfExec, 'hold', { at: dfPeek, face: Math.PI / 2, turn: [0.45, 0.85, -Math.PI / 2], look: V(76, 41.5, -90.95), emote: 'surprised' }],
    [T.dfExec, T.dfOut, 'exec', { at: dfPeek, face: -Math.PI / 2 }],
    [T.dfOut, T.dfRide + 0.35, 'walk', { path: [dfPeek, V(73.5, 40, -91.75), DOORWAY, OUTSIDE] }],
    [T.dfRide, T.dfPin, 'ride', { lift: 137, dir: 'down', pose: 'idle' }],
    [T.dfPin, T.dfReap, 'hold', { at: MINI_AT(-0.95), face: Math.PI / 2, hop: [0.05, 0.55], pose: (u) => (u < 0.62 ? 'raise' : 'idle'), turn: [0.62, 0.85, DEE_CHAIR], emote: 'happy' }],
    [T.dfReap, T.dfReap + 0.55, 'reap', { at: MINI_AT(-0.95), face: faceTo(MINI_AT(-0.95), DEE_CHAIR) }],
  ])
  // its operator at the foot of lift 137 during the cutaway
  // (west of the cage, clear of the lens, which looks in from the east)
  const opAt = (n) => V(city.lift(n).x - 1.9, 15, -60.4)
  if (ctx.within(T.dfRide, T.dfPin)) ctx.stand(ctx.extra('operator', 'lift137'), opAt(137), V(city.lift(137).x, 15, -62), { pose: 'idle' })

  // ================================================================ the du errand (b4-b6)
  // forks at Dee's north-west side, toward the b4 lens, so her look turns her face to it
  const duHome = V(78.55, 40, -94.65)
  const duTurn = (dx) => (T.glove + dx - T.duDoor) / (T.duRun - T.duDoor) // a time in the door hold, as its fraction
  miniRun(
    ctx,
    'books.du',
    'du',
    [
      [T.duFork, T.duExec, 'fork', { at: duHome, face: -Math.PI / 2 }],
      [T.duExec, T.duOut, 'exec', { at: duHome, face: -Math.PI / 2 }],
      [T.duOut, T.duDoor, 'walk', { path: [duHome, V(77.4, 40, -94.5), V(74.4, 40, -94.65), V(73.2, 40, -92.8), DU_WAIT] }],
      // at the door through the pause; when Sudo's glove comes up it looks back to Dee
      [T.duDoor, T.duRun, 'hold', { at: DU_WAIT, face: faceTo(DU_WAIT, SUDO_MARK), look: V(71.3, 41.7, -91.65), turn: [duTurn(0.5), duTurn(0.9), AT_BOARD], emote: 'neutral' }],
      // a dash for the door (the cut to the montage takes it out of the jamb)
      [T.duRun, T.montage, 'walk', { path: [DU_WAIT, V(72.2, 40, -91.35), V(71.2, 40, -91.3)] }],
      // du walks the names (getdents64), then sizes them (newfstatat)
      [T.montage, T.duMid, 'slice', { lift: 217, u0: 0.12, u1: 0.6, pose: 'raise', ticket: { text: 'getdents64' } }],
      [T.duMid, T.duBack, 'slice', { lift: 262, u0: 0.4, u1: 0.9, pose: 'raise', ticket: { text: 'newfstatat' } }],
      [T.duBack, T.duBack + 0.9, 'hold', { at: MINI_AT(0.25), face: Math.PI / 2, hop: [0.05, 0.6], pose: (u) => (u < 0.65 ? 'raise' : 'idle'), emote: 'happy' }],
      // pinned: it turns to Dee, pleased with itself, and is reaped
      [T.duBack + 0.9, T.duBack + 1.35, 'hold', { at: MINI_AT(0.25), face: Math.PI / 2, turn: [0, 0.6, AT_BOARD], emote: 'happy' }],
      [T.duBack + 1.35, T.duBack + 1.9, 'reap', { at: MINI_AT(0.25), face: faceTo(MINI_AT(0.25), AT_BOARD) }],
    ],
    { rootFrom: T.badge },
  )
  // the badge pinning on: a small pink puff at its chest
  // (only call puff inside its burst: a touched prop is re-shown by ctx.finish, stale dots and all)
  const badgeU = phase(t, T.badge - 0.05, T.badge + 0.45)
  if (badgeU > 0 && badgeU < 1) ctx.puff('books.badge', DU_WAIT.clone().setY(40.6), badgeU, { r: 0.35, n: 20, inks: BADGE_INKS, rise: 0.1 })
  // the montage clicker: the count over the cage while it rides
  // (one count carried across the cut from 217 to 262)
  if (ctx.within(T.montage, T.duBack)) {
    const ln = t < T.duMid ? 217 : 262
    const L = city.lift(ln)
    const n = Math.floor(lerp(18_204, 1_418_377, E.in(phase(twos(t), T.montage, T.duBack))))
    ctx.paper('books.clicker', { at: L.cagePos().add(V(-1.0, 1.0, 1.7)), text: `du #\n${n.toLocaleString('en-US')}`, w: 1.6, h: 1.0 })
    const st = ln === 262 ? E.bump(phase(t, T.duBack - 0.45, T.duBack - 0.15)) : 0
    ctx.stand(ctx.extra('operator', `lift${ln}`), opAt(ln), V(L.x, 15, -62), { pose: st > 0 ? 'stamp' : 'idle', stamp: st })
  }

  // ================================================================ Sudo (b4-b5): in from the lane, out with the montage
  if (ctx.within(T.sudoIn, T.montage)) {
    const g = E.inOut(phase(t, T.glove, T.glove + 0.5)) * (1 - E.inOut(phase(t, T.badge + 0.1, T.badge + 0.6)))
    if (t < T.sudoAt) ctx.walk(sudo, [V(69.4, 40, -89.6), V(70.3, 40, -91.3), SUDO_MARK], T.sudoIn, T.sudoAt, { face1: Math.PI / 2 })
    else ctx.set(sudo, { pos: SUDO_MARK, facing: Math.PI / 2, glove: g, look: t < T.badge - 0.6 ? DU_WAIT.clone().setY(40.6) : AT_BOARD.clone().setY(41.7), emote: t > T.badge ? 'smug' : 'neutral' })
  }

  // ================================================================ the dmesg errand (seen coming home, b8)
  miniRun(
    ctx,
    'books.dmesg',
    'dmesg',
    [
      [T.dmBack - 0.2, T.dmBack + 0.75, 'walk', { path: [V(78.3, 40, -92.0), MINI_AT(0.85)], face1: Math.PI / 2 }],
      [T.dmBack + 0.75, T.dmBack + 1.6, 'hold', { at: MINI_AT(0.85), face: Math.PI / 2, hop: [0.05, 0.6], pose: (u) => (u < 0.65 ? 'raise' : 'idle'), emote: 'happy' }],
      [T.dmBack + 1.6, T.dmBack + 2.15, 'reap', { at: MINI_AT(0.85), face: -0.6 }],
    ],
    { rootFrom: -1 },
  )

  // ================================================================ Dee
  {
    const cursor = t < T.leave0 - 0.3 && !(t >= T.dfFork && t < T.dfReap + 0.5) && !(t >= T.duFork && t < T.duBack + 1.9)
    if (seated) {
      // at the desk, facing north over it (rises at T.rise)
      const r = E.inOut(phase(t, T.rise, T.rise + 0.4))
      const p = DEE_CHAIR.clone()
      p.y = lerp(sitY(dee, 0.48), 40, r)
      // the lead: typing, eyes on the keys; she sits back as her V.O. starts
      const typing = 1 - E.inOut(phase(t, T.typeOff - 0.4, T.typeOff))
      let look = ODETTE_CHAIR.clone().setY(41.2)
      if (t < T.typeOff - 0.2) look = V(76.1, 40.85, -91.75)
      if (t >= T.dfFork && t < T.dfRide + 0.2) look = ctx.extra('mini', 'books.df').root.position.clone().setY(40.7)
      if (t >= T.dfPin && t < T.dfReap + 0.8) look = CARD1
      const take = E.bump(phase(t, T.dfReap - 0.3, T.dfReap + 0.7))
      let emote
      if (t < at(1)) emote = t >= T.dfFork - 0.2 && t < T.dfExec ? 'skeptical' : 'neutral'
      ctx.set(dee, { pos: p, facing: Math.PI, pose: { 'books.sit': 1 - r, type: lerp(0.35, 1, typing) * (1 - r), offer: take }, look, cursor, emote })
    } else if (t < T.cross1 + 0.4) {
      ctx.walk(dee, [DEE_CHAIR, V(77.9, 40, -90.85), V(78.75, 40, -92.4), AT_BOARD], T.cross0, T.cross1, { face1: Math.PI / 2, cursor })
    } else if (t < T.leave0) {
      // at the board
      let facing = Math.PI / 2
      let pose = 'idle'
      let look = null
      let emote
      let slip = 0
      if (t < at(4)) {
        // b3: taps the 'root 5G' row on "the administrator", turns to Odette
        // in the pause and gives her "Normal. Not our thief." to her face
        // (skeptical on "Not our thief."); still facing the room for b4
        const tap = phase(t, T.tap, T.tap + 0.9)
        pose = { point: E.bump(tap) }
        look = CARD1
        if (t > T.toOdette) {
          const toRoom = faceTo(AT_BOARD, ODETTE_CHAIR)
          facing = lerpAngle(Math.PI / 2, toRoom, E.inOut(phase(t, T.toOdette, T.toOdette + 0.4)))
          look = ODETTE_HEAD // a fixed point: Odette is set after Dee
          // (no look back at the slip on "Not our thief.": from this lens any
          // turn toward the cork hides her face for the whole line)
          emote = t > T.glance ? 'skeptical' : undefined
        }
      } else if (t < T.duBack) {
        // b4-b5 facing the room: the du mini forks at her side and runs; she nods to Sudo
        facing = faceTo(AT_BOARD, ODETTE_CHAIR)
        const du = ctx.extra('mini', 'books.du').root.position
        look = t < T.duFork ? duHome.clone().setY(40.5) : t < T.duOut ? du.clone().setY(40.5) : t < T.duDoor ? du.clone().setY(41) : SUDO_MARK.clone().setY(41.7)
        if (t >= T.badge - 0.55 && t < T.badge + 0.2) pose = { idle: 1 }
        emote = t >= T.glove ? 'skeptical' : undefined
      } else if (t < at(6)) {
        // the b5 hold: she turns to the cork as the du mini pins card 2, reads
        // it against card 1, a hand to her chin, then takes up the chalk
        // (facing south, toward the lens, so the reaction reads; the turn
        // to the cork is decisive, on the chalk)
        const turnBack = E.inOut(phase(t, at(6, -0.5), at(6, -0.05)))
        facing = lerpAngle(lerpAngle(faceTo(AT_BOARD, ODETTE_CHAIR), -0.2, E.inOut(phase(t, T.duBack - 0.15, T.duBack + 0.35))), Math.PI / 2 + 0.15, turnBack)
        const mini = ctx.extra('mini', 'books.du').root.position
        // watches it pin and turn to her, then a look to Odette: see?
        look = t < T.duBack + 1.0 ? mini.clone().setY(mini.y + 0.75) : t < at(6, -0.45) ? ODETTE_HEAD : SHEET
        pose = { point: 0.85 * E.inOut(phase(t, at(6, -0.3), at(6, 0.05))) }
        emote = t > T.duBack + 1.0 ? 'skeptical' : undefined
      } else if (t < at(9)) {
        // b6 chalks the bars on the words; b7 glances to the window
        facing = Math.PI / 2 + 0.15
        const drawing = t < T.chalk31 + 0.7
        pose = drawing ? { point: 0.85 } : { point: 0.85 * (1 - E.inOut(phase(t, T.chalk31 + 0.7, T.chalk31 + 1.1))) }
        look = SHEET
        // the line done, she half-turns toward Odette for the hold, then back to the bracket
        // (Odette and the lens are south-west of her: the turn is toward -x/+z,
        // i.e. down from PI/2; turning up from it put her back to the lens on "no name on it")
        const HALF = Math.PI / 2 - 0.6
        if (t >= said(6, -0.4) && t < at(7) - 0.3) {
          facing = lerpAngle(Math.PI / 2 + 0.15, HALF, E.inOut(phase(t, said(6, -0.4), said(6, 0.1))))
          look = t < said(6, 0.9) ? ODETTE_HEAD : SHEET.clone().add(V(0, -0.2, 0.15))
          emote = 'skeptical'
        }
        // b7: she turns from the board toward the room and the window
        if (t >= at(7) - 0.3 && t < T.dmBack - 0.4) {
          facing = lerpAngle(HALF, -0.65, E.inOut(phase(t, at(7) - 0.3, at(7) + 0.2)))
          look = t < said(7) ? V(76.5, 41.5, -92.5) : WINDOW.clone().add(V(-0.6, -0.5, 0))
          emote = 'skeptical'
        } else if (t >= T.dmBack - 0.4) {
          // b8: back from the window, watching the dmesg mini pin card 3; arms fold, unconvinced
          // (turned out to the room, south-south-east, so her face reads from the lens by the window)
          facing = 0.25
          // she follows the mini in and up to the cork (it is south of her, toward the lens), then the sheet
          const dm = ctx.extra('mini', 'books.dmesg').root.position
          look = t < T.dmBack + 2.0 ? dm.clone().setY(dm.y + 0.8) : SHEET.clone().add(V(0, -0.2, 0.15))
          pose = { arms: E.inOut(phase(t, T.dmBack + 1.7, T.dmBack + 2.3)) }
          emote = t > T.dmBack + 1.9 ? 'skeptical' : undefined
        }
      } else {
        // b9: unpins the cards, turns to the room, settles the hat
        const un = phase(t, T.unpin, T.hat)
        facing = lerpAngle(Math.PI / 2, faceTo(AT_BOARD, V(76.6, 40, -95.0)), E.inOut(phase(t, T.hat - 0.15, T.hat + 0.35)))
        pose = un > 0 && un < 1 ? { point: 0.6, carry: 0.3 } : un <= 0 ? { arms: 1 - E.inOut(phase(t, at(9), T.unpin)) } : { tiphat: E.bump(phase(t, T.hat, T.leave0)) }
        look = un < 1 ? SHEET : null
        emote = 'determined'
        slip = t >= T.hat - 0.4 ? 1 : 0
      }
      ctx.set(dee, { pos: AT_BOARD, facing, pose, look, emote, cursor, slip })
    } else {
      // b9: out. Inside, round the north of Odette's chair (the cut outside
      // cheats her on to the west wall); she stops in the doorway on "The
      // janitor." and steps out into the lane on the button.
      // (leg 1 is timed for a walking pace: the cut outside takes it over long before it ends)
      const legs = [
        { t0: T.leave0, t1: T.out + 1.4, path: [AT_BOARD, V(78.5, 40, -94.9), V(76.6, 40, -95.0), V(75.4, 40, -95.0)] },
        { t0: T.out, t1: T.doorAt, path: [V(73.9, 40, -94.2), V(73.4, 40, -92.0), V(72.5, 40, -91.45), DOORWAY], face1: V(68.6, 40, -90.6) },
        { t0: T.exit0, t1: T.exit1, path: [DOORWAY, V(70.5, 40, -91.45), V(69.7, 40, -93.2), V(69.3, 40, -95.0)] },
      ]
      const inDoor = t >= T.doorAt && t < T.exit0
      ctx.track(dee, legs, { cursor: false, slip: 1, emote: 'determined', look: inDoor ? V(67.5, 41.8, -90.4) : null })
    }
  }

  // ================================================================ staging: Odette in the client chair
  {
    let look = dee.point('head')
    if (t < T.typeOff) look = V(76.2, 40.9, -91.7) // the lead: watching her type
    if (t >= T.dfOut && t < T.dfRide + 0.3) look = ctx.extra('mini', 'books.df').root.position.clone().setY(40.6)
    if (t >= T.dfPin && t < at(2)) look = CARD1
    if (t >= T.duOut && t < T.montage) look = t < T.duDoor ? ctx.extra('mini', 'books.du').root.position.clone().setY(40.6) : V(71.3, 41.6, -91.65)
    if (t >= T.duBack && t < at(8)) look = t < at(6) ? CARD2 : SHEET.clone().add(V(0, -0.2, 0))
    const worried = t >= at(6) && t < at(9) ? 'worried' : t >= at(2) && t < at(3) ? 'worried' : null
    // she leans in toward the board as the bracket goes up, and stays there
    const lean = E.inOut(phase(t, T.chalk31, T.react + 1.2)) * (1 - E.inOut(phase(t, at(9, 0.5), at(9, 1.5))))
    ctx.set(odette, {
      pos: ODETTE_CHAIR.clone().setY(sitY(odette, 0.46)),
      facing: 0,
      pose: { 'books.sit': 1, carry: 1, 'books.lean': lean },
      look,
      lookWeight: 0.9,
      emote: worried || undefined,
    })
  }

  // ================================================================ the cork: cards and the chalk sheet
  const unpinU = phase(t, T.unpin, T.hat)
  const offBoard = (k) => E.in(phase(unpinU, k * 0.2, k * 0.2 + 0.35)) // the k-th card comes down
  // a card on the cork: springs on when pinned, comes down when Dee unpins it.
  // Props show only on frames that call them, so call only while it's up.
  const pinned = (key, make, t0, k) => {
    const up = E.back(phase(t, t0, t0 + 0.25))
    const off = offBoard(k)
    if (!(up > 0.01 && off < 0.99)) return null
    const grp = ctx.prop(key, make)
    grp.scale.setScalar(Math.max(0.01, up * (1 - off)))
    grp.position.x = BOARD_X - off * 0.4
    return grp
  }
  const card1 = pinned('books.card1', () => onCork(indexCard([['used   95G'], ['free    0'], ['root    5G']], { title: 'statfs /', w: 0.5, h: 0.36 }), CARD1), T.dfPin + 0.32, 0)
  // b3: the pink underline under 'root 5G' as she taps it
  const ulW = E.out(phase(t, T.tap + 0.35, T.tap + 0.75))
  if (card1 && ulW > 0) {
    const ul = ctx.prop('books.card1.ul', () => onCork(strip(PAL.pink, 0.36, 0.018), CARD1.clone().add(V(-0.012, -0.143, -0.2))))
    ul.scale.set(Math.max(0.001, ulW) * card1.scale.x, card1.scale.y, 1)
    ul.position.x = card1.position.x - 0.012
  }
  pinned('books.card2', () => onCork(indexCard([['sudo du -xsh /'], ['64G   /']], { title: 'du', w: 0.5, h: 0.3 }), CARD2), T.duBack + 0.38, 1)
  pinned('books.card3', () => onCork(indexCard([['nvme0 boot x2'], ['no I/O errors']], { title: 'dmesg', w: 0.5, h: 0.3 }), CARD3), T.dmBack + 1.1, 2)
  // the chalk slate: a school slate in an oak frame, hung on a brass hook;
  // two chalk bars drawn on, the pink bracket (the evidence stays pink)
  if (t >= T.duBack - 0.1 && offBoard(3) < 0.99) {
    const sheet = ctx.prop('books.sheet', () => {
      const g = new THREE.Group()
      const W = 1.1
      const H = 0.74
      const bg = new THREE.Mesh(new THREE.PlaneGeometry(W, H), inkMat(SLATE, { glowK: 0.12 }))
      g.add(bg)
      // the oak frame, one draw
      const sides = [[0, H / 2 + 0.02, W + 0.08, 0.05], [0, -H / 2 - 0.02, W + 0.08, 0.05], [-W / 2 - 0.02, 0, 0.05, H], [W / 2 + 0.02, 0, 0.05, H]]
      g.add(merged(sides.map(([x, y, w, h]) => [new THREE.BoxGeometry(w, h, 0.03), [x, y, 0.005]]), inkMat('#5a3a22', { glowK: 0.05 })))
      const pin = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), new THREE.MeshStandardMaterial({ color: '#E0AA52', metalness: 0.75, roughness: 0.3 }))
      pin.position.set(0, H / 2 + 0.07, 0.02)
      g.add(pin)
      const x0 = -W / 2 + 0.2
      const L = 0.78
      const bar1 = strip(CHALK, L, 0.11)
      bar1.position.set(x0, 0.13, 0.005)
      const bar2 = strip(CHALK, L * (64 / 95), 0.11)
      bar2.position.set(x0, -0.07, 0.005)
      const l1 = textPlane('df', 0.16, 0.09, { ink: CHALK })
      l1.position.set(-W / 2 + 0.03, 0.13, 0.006)
      const l2 = textPlane('du', 0.16, 0.09, { ink: CHALK })
      l2.position.set(-W / 2 + 0.03, -0.07, 0.006)
      const n1 = textPlane('95G', 0.2, 0.08, { ink: SLATE })
      n1.position.set(x0 + L - 0.21, 0.13, 0.008)
      const n2 = textPlane('64G', 0.2, 0.08, { ink: SLATE })
      n2.position.set(x0 + L * (64 / 95) - 0.21, -0.07, 0.008)
      // the bracket over the gap: from bar 2's end to bar 1's end, under bar 2
      const bx0 = x0 + L * (64 / 95)
      const bw = L * (31 / 95)
      const br = new THREE.Group()
      const bh = strip(PAL.pink, bw, 0.025)
      bh.position.set(0, -0.2, 0.007)
      const ba = strip(PAL.pink, 0.025, 0.32)
      ba.position.set(-0.012, -0.05, 0.007)
      ba.rotation.z = 0
      const bb = strip(PAL.pink, 0.025, 0.46)
      bb.position.set(bw - 0.012, 0.02, 0.007)
      const lq = textPlane('31G ?', 0.26, 0.1, { ink: PAL.pink })
      lq.position.set(-0.02, -0.28, 0.008)
      br.add(bh, ba, bb, lq)
      br.position.x = bx0
      g.add(bar1, bar2, l1, l2, n1, n2, br)
      g.userData = { bar1, bar2, l1, l2, n1, n2, br }
      return onCork(g, SHEET)
    })
    const d = sheet.userData
    const t2 = twos(t)
    // on the words: the du bar on "sixty-four", the df bar on "ninety-five", the bracket on "thirty-one"
    const b2 = E.out(phase(t2, T.chalk64, T.chalk64 + 0.6))
    const b1 = E.out(phase(t2, T.chalk95, T.chalk95 + 0.65))
    const brk = E.out(phase(t2, T.chalk31, T.chalk31 + 0.55))
    d.bar1.scale.x = Math.max(0.001, b1)
    d.bar2.scale.x = Math.max(0.001, b2)
    d.l1.visible = b1 > 0.05
    d.l2.visible = b2 > 0.05
    d.n1.visible = b1 > 0.95
    d.n2.visible = b2 > 0.95
    d.br.visible = brk > 0
    d.br.scale.set(1, Math.max(0.001, brk), 1)
    const off = offBoard(3)
    sheet.scale.setScalar(Math.max(0.01, 1 - off))
    sheet.position.x = BOARD_X - off * 0.4
  }

  // ================================================================ the ext4 ledger cutaway (b1): pink marks on the rows
  if (ctx.within(T.ledger - 0.1, at(2))) {
    const marks = ctx.prop('books.ledger.marks', () => {
      const g = new THREE.Group()
      const rows = [0.13, -0.13].map((y) => {
        const m = strip(PAL.pink, 0.78, 0.035)
        m.position.set(-0.4, y - 0.11, 0.01)
        g.add(m)
        return m
      })
      g.position.set(-185.6, 16.95, -33.0)
      g.userData.rows = rows
      return g
    })
    // on "Ninety-five used." and "None available." (the used row, then the avail row)
    const times = [Math.max(T.ledger + 0.3, cl(1, 4, 0, 0.05)), Math.max(T.ledger + 0.85, cl(1, 5, 0, 0.05))]
    marks.userData.rows.forEach((m, i) => {
      const w = E.out(phase(twos(t), times[i], times[i] + 0.35))
      m.scale.x = Math.max(0.001, w)
      m.visible = w > 0
    })
  }

  // ================================================================ the Clock Tower (b8): dmesg reads the boot lines
  // dmesg writes nothing: the band is parked on its oldest records (the boot
  // lines), the grep's matches underlined in mustard, no print cursor.
  // (Overrides city.update's own printing, which runs first.)
  if (ctx.within(T.tower - 0.05, T.dmBack)) {
    const ring = city.ringBuffer
    const boot = ring.boot.map((b) => b.text)
    // (the grep's matches underline on "dmesg.")
    ring.show(boot[boot.length - 1], { highlight: t >= T.grep ? boot : null })
    // capsules on the pneumatic line, carrying copies west toward VFS Plaza,
    // spaced out over the orbit
    const caps = ctx.prop('books.capsules', () => {
      const g = new THREE.Group()
      const geo = new THREE.CapsuleGeometry(0.4, 0.9, 4, 10)
      geo.rotateZ(Math.PI / 2)
      for (let i = 0; i < 5; i++) g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: PAL.paper, toneMapped: false })))
      return g
    })
    const path = new THREE.CatmullRomCurve3([V(38.6, 25.6, -43.4), V(36, 25.6, -47.5), V(30, 25.2, -50.6), V(10, 25.2, -50.6), V(-20, 25.2, -50.6)], false, 'centripetal')
    const gap = Math.max(0.6, (T.band - T.tower - 2.6) / (caps.children.length - 1))
    caps.children.forEach((m, i) => {
      const u = phase(t, T.tower - 0.05 + i * gap, T.tower - 0.05 + i * gap + 2.6)
      m.visible = u > 0 && u < 1
      if (!m.visible) return
      const p = path.getPointAt(E.in(u) * 0.999)
      const q = path.getTangentAt(E.in(u) * 0.999)
      m.position.copy(p)
      m.rotation.set(0, Math.atan2(-q.z, q.x), 0)
    })
  }


  // ================================================================ the office's own gas (books.set.js)
  officeLights(ctx, t)

  // ================================================================ the edit
  if (ctx.within(T.duBack, at(7))) ctx.pin({ x: 0.27, y: 0.07 })
  const L137 = city.lift(137)
  const L217 = city.lift(217)
  const L262 = city.lift(262)
  ctx.shadowAt(t >= T.out ? V(73, 40, -91.5) : V(76, 40, -93.4), 7)
  ctx.edit([
    // lead: wide from the north-west corner (the blinds, the rain, Dee typing,
    // Odette waiting), settling over Odette's shoulder onto Dee by the fork;
    // then the camera pans with the df mini to the door
    [s.scene.t0, (k) => {
      const w = S([72.55, 42.65, -96.2], [75.9, 41.25, -91.2], 40)
      const a = S([73.25, 41.55, -94.75], [75.85, 41.15, -90.95], 36)
      const b = S([75.0, 41.65, -92.85], [71.6, 41.0, -92.0], 36) // south of the desk, clear of the mini's line
      const settle = mixShot(w, a, k.u(0.2, T.dfFork - s.scene.t0, E.glide))
      const pan = mixShot(settle, b, ctx.u(T.dfOut + 0.25, T.dfRide - 0.05, E.glide))
      // the pan keeps the mini in frame as it crosses to the door (the aim
      // leans onto it from its first step, and settles on the door for the exit)
      const follow = ctx.u(T.dfOut - 0.2, T.dfOut + 0.9, E.inOut) * (1 - ctx.u(T.dfRide - 1.6, T.dfRide - 0.4, E.inOut))
      if (follow > 0) pan.at = pan.at.clone().lerp(ctx.extra('mini', 'books.df').root.position.clone().setY(40.95), 0.7 * follow)
      return drift(pan, t, { amp: 0.02 })
    }],
    // b1: the cutaway: the df mini drops in lift 137 (seen through the east bars)
    [T.dfRide, (k) => {
      // from between the 137 and 217 shafts, so the neighbouring cage stays out of the lens
      const c = L137.cagePos()
      return S([c.x + 5.0, c.y + 2.3 + 0.3 * k.p, -58.6], [c.x + 0.45, c.y + 1.0, -62.0], 40)
    }],
    // insert on the cork as the mini hops up, pins the slip
    [T.dfPin, (k) => drift(mixShot(S([77.55, 40.95, -95.5], [80.0, 41.0, -94.3], 37), S([77.8, 40.95, -95.4], [80.0, 41.0, -94.3], 37), k.u(0, k.dur)), t, { amp: 0.015 })],
    // cutaway: ext4 Hall's JOURNAL ledger, marked as she reads it
    [T.ledger, (k) => mixShot(S([-184.2, 17.3, -30.0], [-184.95, 16.9, -33.0], 34), S([-184.5, 17.15, -30.9], [-185.0, 16.9, -33.0], 34), k.u(0, k.dur))],
    // b2: over Dee's shoulder onto Odette
    [at(2), () => drift(S([76.75, 41.8, -90.5], [76.2, 41.2, -93.3], 34), t, { amp: 0.015 })],
    // b3: two-shot from the west; Dee crosses to the board
    // (raised, so Odette's head sits below Dee's as she passes behind it)
    [at(3), () => drift(mixShot(S([72.9, 42.6, -96.3], [77.6, 41.2, -92.4], 39), S([73.1, 42.6, -96.3], [78.6, 41.2, -93.5], 39), ctx.u(T.cross0, T.cross1 + 0.3, E.glide)), t, { amp: 0.02 })],
    // b4: medium on Dee at the board, three-quarter front, as the du mini forks at her side
    [at(4), (k) => drift(mixShot(S([76.75, 41.85, -96.25], [79.1, 41.0, -94.4], 44), S([76.95, 41.85, -96.2], [79.1, 41.15, -94.4], 41), k.u(0, k.dur)), t, { amp: 0.012 })],
    // ...cut in the pause after "walks every street": wide on the door, the
    // mini crossing the room; it waits there through the pause, and Sudo
    // steps in out of the lane on "Some doors are locked."
    [T.b4cut, (k) => {
      const a = S([78.3, 42.1, -90.8], [73.6, 41.0, -92.7], 36)
      const b = S([78.3, 42.1, -90.8], [71.7, 41.0, -91.5], 36)
      // the pan follows the mini across the room to the door, then holds for Sudo
      return drift(mixShot(a, b, k.u(0, T.duDoor - T.b4cut + 0.2, E.inOut)), t, { amp: 0.012 })
    }],
    // b5: doorway medium on Sudo and the mini; the badge pins
    // (cut on b4's line end, so the shot holds 1.3 s before the montage)
    [end(4), () => drift(S([74.95, 42.05, -90.6], [71.85, 41.05, -91.7], 32), t, { amp: 0.015 })],
    // montage: the '#' mini rides lift 217 (getdents64) with its clicker running...
    [T.montage, () => {
      const c = L217.cagePos()
      return S([c.x + 5.0, c.y + 2.3, -58.6], [c.x + 1.2, c.y + 1.3, -62.0], 40)
    }],
    // ...quick cut: the same count running on in lift 262 (newfstatat)
    [T.duMid, () => {
      const c = L262.cagePos()
      return S([c.x + 4.6, c.y + 1.6, -58.9], [c.x + 1.0, c.y + 1.2, -62.0], 38)
    }],
    // the b5 hold and b6: Dee and the cork; the mini pins card 2 and is
    // reaped, she reads the two cards, then the slow push in on the sheet as
    // she chalks (framed low on the cork, so the pinned 'BOOKS DON'T BALANCE'
    // card hangs over empty wall, not the bars)
    [T.duBack, (k) => {
      const a = S([76.3, 41.95, -91.2], [79.9, 41.75, -93.6], 42)
      const b = S([78.35, 41.95, -91.4], [80.0, 41.9, -93.55], 42)
      // down onto the slate by "Ninety-five" (so the pinned card clears the
      // bars), then a slow push on through the bracket and the line's end
      const onSlate = mixShot(a, b, ctx.u(at(6, -0.6), T.chalk95 + 0.3, E.glide))
      return drift(push(onSlate, 0.08 * ctx.u(T.chalk95 + 0.3, T.react, E.inOut)), t, { amp: 0.012 })
    }],
    // the hold after the clue: Odette, staring at the bracket, leaning in
    [T.react, (k) => drift(mixShot(S([78.4, 41.65, -92.4], [76.1, 41.45, -92.75], 34), S([78.25, 41.62, -92.5], [76.1, 41.45, -92.8], 32), k.u(0, k.dur)), t, { amp: 0.01 })],
    // b7: close on Dee under the brim; she glances to the window -> whip
    [at(7), () => {
      const c = S([78.1, 41.6, -92.45], [79.3, 41.75, -93.95], 30)
      const w = S([78.1, 41.6, -92.45], [75.4, 41.9, -90.25], 30)
      return mixShot(c, w, ctx.u(T.whip, T.tower, E.in))
    }],
    // b8: ...whip in to the Clock Tower drum; the band shows the boot lines
    [T.tower, (k) => {
      const c = V(40, 25.6, -38)
      // (a quadratic settle: over the long V.O. the orbit keeps creeping round
      // to the print head instead of parking on it)
      const az = lerp(-2.0, 0.42, k.u(0, k.dur - 0.3, E.out))
      const r = lerp(17, 14.5, k.u(0, k.dur, E.out))
      return orbit(c, { r, az, el: lerp(0.32, 0.12, k.u(0, k.dur - 0.3, E.out)), fov: 32 })
    }],
    // ...closer on the band for "Only start-up notes.": a slow slide along the
    // boot lines, the grep's matches underlined
    [T.band, (k) => {
      const c = V(40, 25.85, -38)
      const a = lerp(-1.3, -0.8, k.u(0, k.dur, E.inOut))
      const dir = V(Math.sin(a), 0, Math.cos(a))
      return S(c.clone().addScaledVector(dir, 12.6).add(V(0, 0.5, 0)).toArray(), c.clone().addScaledVector(dir, 6.2).toArray(), 30)
    }],
    // b8: back to the cork: the dmesg mini pins card 3 and is reaped
    [T.dmBack, (k) => drift(mixShot(S([78.4, 41.25, -90.95], [79.7, 41.42, -93.7], 50), S([78.6, 41.4, -91.15], [79.5, 41.55, -94.0], 44), k.u(1.6, k.dur)), t, { amp: 0.02 })],
    // b9: medium on Dee from along the board (the window end), so her face
    // reads as she unpins toward the sheet; she turns, settles her hat and
    // sets off away up the room
    [at(9), (k) => drift(mixShot(S([79.45, 41.85, -91.35], [79.2, 41.35, -94.3], 38), S([79.35, 41.85, -91.45], [78.4, 41.2, -94.6], 40), k.u(1.3, k.dur)), t, { amp: 0.015 })],
    // outside: the doorway from the rainy lane, wide enough for the whole
    // shopfront: the gas lamp at the corner, the '$' on its bracket, the PID
    // oval and the brass plate; a slow push in as she stops in the doorway,
    // then she steps out of frame and it holds empty for the tail
    [T.out, (k) => drift(mixShot(S([64.1, 42.35, -88.3], [71.2, 41.95, -91.75], 42), S([65.0, 42.05, -88.75], [71.3, 41.75, -91.7], 38), k.u(0, k.dur)), t, { amp: 0.012 })],
  ])
}

// clause i of beat k's voiced line, a fraction f of the way through it
// (absolute seconds). From the beat's segs (timed.json; the estimate writes
// them too); a line voiced without them counts as one clause, the whole speech.
function clause(ctx, k, i, f = 0) {
  const b = ctx.s.scene.beats[k]
  const segs = b.segs && b.segs.length ? b.segs : [[0, b.speech]]
  const s = segs[Math.min(i, segs.length - 1)]
  return b.t0 + lerp(s[0], s[1], f)
}
