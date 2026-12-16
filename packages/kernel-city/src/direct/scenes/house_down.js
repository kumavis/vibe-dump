// Scene 8 — The House Comes Down (DESIGN §5.8; script.json 'house_down').
//
// Paced to the voicing: a 9 s lead of picture, then Dee's slow V.O. in five
// clauses with pauses between them, the 3.8 s hold after it, and the button
// on Dee's tip. Every cue under the V.O. is anchored to a clause (cl(k, i):
// timed.json's segs), so the picture lands on the words that name it:
//
//   lead + 'Last sign down. | Last hand off the door.'
//         Inode Yard, lamplit (shot 1): the camera sinks from over the yard's
//         roofs to the low angle and pushes, slowly, on the hidden house: it
//         still stands, windows lit, its plaque at 'links 0' (the last
//         reference already went with Gabby's close(3) in hangup b9); its
//         windows go out on 'the door'.
//   'The old house folded flat,' it folds flat like an unglued paper model
//         (the plaque reprints FREED on 'flat'),
//   'like a case file going back...' and its 31 signal-red block tiles flip
//         to stone in a ripple. Insert (shot 2): the ORPHAN LIST on ext4
//         Hall's front crosses off 1835021, FREED, on 'back in the drawer'.
//   'The kernel took back all thirty-one gigs.' The foot of lift 137
//         (statfs) at VFS Plaza (shot 3): the 'df' mini Dee sent down when
//         card 10 typed its command has waited there; the kernel's operator
//         stamps its papers in the pause, just ahead of 'The kernel', it
//         steps back in and rides up; the camera rides the shaft with the
//         cage (shot 4) onto Library Lane, where it steps out and hands Dee
//         'Avail 31G' on 'gigs' as card 10 prints its answer, and is reaped.
//   hold  Dee reads it, pleased; (shot 5) she turns to the cliff lip and
//         looks down over the Undercliff toward the yard, ticket in hand; the
//         camera, out over the drop below the railing, eases in on her face.
//   b1    odette. Smash cut up into the sun: Odette steps out of lift 1 onto
//         Library Lane holding her ticket high, a mustard 8192 stamp on it
//         (bytes written); push in to the stamp.
//   b2    dee. Odette's door on Writers' Walk: in close on the tip card as
//         Dee presses it onto the door, pulling back to the two-shot as she
//         turns to Odette and gives her the tip; cut wide from the lane: she
//         tips her hat on the last words (the button sting), Odette waves,
//         and Dee comes out through the gap in the book racks and turns off
//         down Library Lane.
import * as THREE from 'three'
import { E, shot, mixShot, pathShot, drift, phase, faceTo, lerpAngle } from '../kit.js'
import { C, FONTS } from '../../world/city/kit.js'
import { clauses } from '../../timeline.js'

// the cards are cream paper inked in the city's enamel colours (CLOCKWORK.md):
// navy text, a brass pin, an ochre rubber stamp, the tip's key line in
// enamel green (signal red stays for what is deleted or wrong)
const INK = { paper: '#F2E8D2', navy: C.enamelNavy, brass: '#C8913A', stamp: '#C9861C', green: '#1E6A50' }

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const S = (p, at, fov = 40) => shot(V(...p), V(...at), fov)

// ---- marks (world metres)
const DEE_LIFTTOP = V(-130.3, 40, -66.5) // Dee waits by lift 137 (statfs) on Library Lane
const ODETTE_OUT = [V(-159.6, 40.1, -62.6), V(-159.6, 40, -65.7)] // out of the lift-1 cage onto the landing
const DOOR_PIN = V(-81.72, 41.42, -86.2) // on the mustard door's face, at hand height
const DEE_AT_DOOR = V(-80.45, 40, -85.0)
const ODETTE_AT_DOOR = V(-83.25, 40, -85.05)
// out through the gap in the book racks (x -84.2..-80.3) and east down the lane
const DEE_EXIT = [V(-80.45, 40, -85.0), V(-81.0, 40, -79.4), V(-79.5, 40, -75.6), V(-62, 40, -74.6)]

// the ticket Odette brings back up: navy 'write' with a mustard rubber stamp
function stampCard() {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 320
  const g = c.getContext('2d')
  g.fillStyle = INK.paper
  g.fillRect(0, 0, 512, 320)
  g.strokeStyle = INK.navy
  g.lineWidth = 10
  g.strokeRect(10, 10, 492, 300)
  g.fillStyle = INK.navy
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `700 64px ${FONTS.type}`
  g.fillText('write', 256, 70)
  g.save()
  g.translate(256, 200)
  g.rotate(-0.08)
  g.strokeStyle = INK.stamp
  g.lineWidth = 12
  g.strokeRect(-170, -78, 340, 156)
  g.fillStyle = INK.stamp
  g.font = `900 124px ${FONTS.slab}`
  g.fillText('8192', 0, 6)
  g.restore()
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

// the tip card on Odette's door
function tipCard() {
  const c = document.createElement('canvas')
  c.width = 320
  c.height = 400
  const g = c.getContext('2d')
  g.fillStyle = INK.paper
  g.fillRect(0, 0, 320, 400)
  g.strokeStyle = INK.navy
  g.lineWidth = 8
  g.strokeRect(8, 8, 304, 384)
  // a brass drawing pin
  g.fillStyle = INK.brass
  g.beginPath()
  g.arc(160, 34, 16, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = INK.navy
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `700 46px ${FONTS.copper}`
  g.fillText("DEE'S", 160, 96)
  g.fillText('TIP', 160, 146)
  g.fillRect(40, 180, 240, 5)
  g.font = `700 38px ${FONTS.type}`
  g.fillText('df ≠ du?', 160, 236)
  g.fillStyle = INK.green
  g.fillText('ask /proc', 160, 300)
  g.fillStyle = INK.navy
  g.font = `700 26px ${FONTS.mono}`
  g.fillText('lsof +L1', 160, 352)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

// unlit so the words read in any light, a shade under white so the paper
// doesn't glow against the gas
const plane = (tex, w, h) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, color: 0xe6e6e6, side: THREE.DoubleSide, toneMapped: false }))
  m.renderOrder = 3
  return m
}

// ---- more marks
const HOUSE = V(-173.5, 15, -12) // the hidden house (yard col 3, row 2)
const ORPHAN = V(-179.6, 17.4, -33.8) // ext4 Hall's ORPHAN LIST, right of its door
// Dee's turn to the cliff lip for the hold after her V.O.
const DEE_LIP = V(-129.9, 40, -64.55) // between the 137 and 217 gangplanks

// clause i of beat k as said: its start (edge 0) or end (edge 1), + dx. From
// the beat's segs (timed.json); a beat voiced without them falls back to an
// even share of the line per clause.
function clauseAt(ctx, k, i, edge = 0, dx = 0) {
  const b = ctx.s.scene.beats[k]
  const sg = b.segs?.[i]
  if (sg) return b.t0 + sg[edge] + dx
  const n = Math.max(1, clauses(b.say || b.line).length)
  return b.t0 + (b.speech * (i + edge)) / n + dx
}

export default function houseDown(ctx, s) {
  const { city, at, said } = ctx
  const t = s.t
  const dee = ctx.fig('dee')
  const odette = ctx.fig('odette')
  const T0 = at(-1)
  const L137 = city.lift(137)
  // the V.O.'s clauses (beat 0): 0 'Last sign down.' 1 'Last hand off the
  // door.' 2 'The old house folded flat,' 3 'like a case file going back in
  // the drawer.' 4 'The kernel took back all thirty-one gigs.'
  const cl = (k, i, edge = 0, dx = 0) => clauseAt(ctx, k, i, edge, dx)

  // ================================================================ the lead and the V.O.: the Inode Yard
  // The house stands through the lead and the first two clauses; each change
  // lands on the words that name it
  const Y = {
    dark: [cl(0, 1, 1, -0.75), cl(0, 1, 1, 0.1)], // its windows go out on 'the door'
    fold: [cl(0, 2, 0, 0.3), cl(0, 2, 1, 0.45)], // 'house folded flat' (FREED on 'flat')
    tiles: [cl(0, 3, 0, -0.5), cl(0, 3, 0, 1.0)], // the blocks flip as the house lands: 'like a case file'
    orphan: cl(0, 3, 0, 0.95), // cut to the ORPHAN LIST
    cross: [cl(0, 3, 1, -1.0), cl(0, 3, 1, -0.1)], // 'back in the drawer'
    foot: cl(0, 3, 1, 0.4), // cut to the foot of lift 137 in the pause
  }
  const house = city.house('gabby.hidden')
  // the kernel crane parked up the rails, out of the house's way
  city.crane.set({ z: -30, x: -184, hook: 0.15 })
  if (t < at(1)) {
    const fold = ctx.u(Y.fold[0], Y.fold[1], E.inOut)
    house.set({
      lit: 1 - ctx.u(Y.dark[0], Y.dark[1], E.inOut),
      fold,
      plaque: fold > 0.4 ? 'INODE 1835021\nFREED' : 'INODE 1835021\n31G · gabby\nlinks 0',
    })
    city.tiles.set(1 - ctx.u(Y.tiles[0], Y.tiles[1]))
    city.orphanList.set({ crossed: ctx.u(Y.cross[0], Y.cross[1], E.inOut) })
    // park lift 137's neighbours at the foot so its east bars read on the ride
    if (t >= Y.foot) for (const n of [217, 262, 89]) city.lift(n).set(1)
  }

  // ================================================================ b0: the df errand
  // Dee on Library Lane by lift 137 (statfs). The mini forks as card 10 types
  // 'df' (off screen), rides down and waits at the foot while the house comes
  // down; the operator stamps its papers just ahead of 'The kernel', it
  // rides up under 'took back all' and hands Dee the answer on 'gigs' as
  // card 10 prints it (script.json house_down b0 card outAt {1: 13.8} =
  // D.back[1]: df prints its header and its row together, when the mini is
  // back)
  const D = {
    fork: [at(0, 0.45), at(0, 0.95)],
    exec: [at(0, 0.95), at(0, 1.45)],
    out: [at(0, 1.45), at(0, 2.55)],
    down: [at(0, 2.55), cl(0, 3, 1, 0.2)],
    // (the stamp is 0.3..0.6 of 'bottom': it strikes in the pause, just
    // ahead of 'The kernel'; any later and the ride up is too short for the
    // crane to cut in clear of the shaft's mid landing)
    bottom: [cl(0, 3, 1, 0.2), cl(0, 4, 0, 0.6)],
    up: [cl(0, 4, 0, 0.6), cl(0, 4, 1, -0.75)],
    back: [cl(0, 4, 1, -0.75), cl(0, 4, 1, -0.35)],
    reap: [cl(0, 4, 1, -0.35), cl(0, 4, 1, 0.2)],
  }
  const turn0 = said(0, 0.55) // she reads it a moment, then turns to the lip
  // where her eyes go to read the ticket in her hand (a fixed point: never
  // read a figure's pose before it is set this frame)
  const TICKET_LOOK = DEE_LIFTTOP.clone().add(V(-0.45, 1.05, 0.25))
  if (t < at(1)) {
    const handed = t >= D.reap[0]
    const coming = t >= D.back[0] && !handed
    // the reach for the ticket and, once she has it, holding it up to read
    const read = handed ? 1 - 0.55 * ctx.u(turn0, turn0 + 0.9, E.inOut) : coming ? 0.5 * ctx.u(D.back[0], D.back[1], E.inOut) : 0
    const toCage = faceTo(DEE_LIFTTOP, ctx.rider(137, 0))
    const yard = HOUSE.clone().setY(40)
    if (t < turn0) {
      ctx.stand(dee, DEE_LIFTTOP, toCage, {
        pose: read > 0 ? { offer: read } : 'idle',
        ticket: handed ? { text: 'Avail\n31G' } : null,
        emote: handed ? 'smug' : 'neutral',
        cursor: !handed,
        look: handed ? TICKET_LOOK : null,
      })
    } else {
      // two slow steps to the lip, turning to look down over the Undercliff
      // toward the yard where the house came down
      ctx.walk(dee, [DEE_LIFTTOP, DEE_LIP], turn0, turn0 + 1.6, {
        face1: faceTo(DEE_LIP, yard),
        accel: 0.6,
        pose: { offer: read },
        ticket: { text: 'Avail\n31G' },
        emote: t < turn0 + 1.4 ? 'smug' : 'neutral',
        look: t > turn0 + 0.8 ? HOUSE : null,
      })
    }
    // (Dee is staged first: the errand forks beside her this frame's pose)
    if (t < D.reap[1] + 0.1) {
      const inCage = ctx.rider(137, 0)
      const top = L137.top.clone()
      ctx.errand('house_down.df', {
        from: dee,
        program: 'df',
        lift: 137,
        t0: D.fork[0],
        t1: D.reap[1],
        ticket: 'Avail\n31G',
        path: [top, inCage],
        back: [inCage, top],
        times: D,
      })
    }
  }

  // ================================================================ b1: Odette at the top of lift 1
  if (ctx.within(at(1) - 0.05, at(2))) {
    city.lift(1).set(0)
    ctx.walk(odette, ODETTE_OUT, at(1) - 0.25, at(1, 0.5), { keepY: true, face1: Math.PI, pose: 'raise', emote: 'happy', quill: 0.2 })
    const card = ctx.prop('house_down.stamp', () => plane(stampCard(), 0.42, 0.26))
    card.position.copy(odette.point('hand.r')).add(V(0, 0.16, 0))
    card.rotation.set(0, Math.PI, 0)
  }

  // ================================================================ b2: Odette's door
  // Dee presses the card on (already reaching at the cut), turns to Odette
  // and gives her the tip, tips her hat on the last words (the button), and
  // goes: out through the gap in the racks and east down Library Lane
  const tipA = said(2, -0.95)
  const tipB = said(2, -0.05)
  const walk0 = said(2, -0.1)
  if (t >= at(2) - 0.05) {
    const reach = ctx.env(at(2, -0.3), at(2, 0.85), 0.4)
    const tip = E.bump(phase(t, tipA, tipB))
    const toPin = faceTo(DEE_AT_DOOR, DOOR_PIN)
    // the two face each other, cheated a little toward the lane (the lens)
    const toOdette = faceTo(DEE_AT_DOOR, ODETTE_AT_DOOR) + 0.55
    // an open hand as she explains, on 'don't hunt for a name', between the
    // press and the tip
    const explain = ctx.env(cl(2, 1, 0, -0.6), cl(2, 1, 1, 0.45), 0.35)
    if (t < walk0) {
      const face = lerpAngle(toPin, toOdette, ctx.u(at(2, 0.6), at(2, 1.0), E.inOut))
      const pose = t < at(2, 0.9) ? { point: reach } : tip > 0.01 ? { tiphat: tip } : explain > 0.01 ? { offer: 0.45 * explain } : 'idle'
      // (her eyeline cheated toward the lens, as Odette's is: looking straight
      // at Odette she is in profile to the lane and her mouth doesn't read)
      ctx.stand(dee, DEE_AT_DOOR, face, { pose, look: t > at(2, 0.9) ? ODETTE_AT_DOOR.clone().setY(41.45).add(V(0, 0, 2.0)) : null })
    } else {
      ctx.walk(dee, DEE_EXIT, walk0, walk0 + pathLen(DEE_EXIT) / 1.6, { pose: 'idle', emote: 'smug', accel: 0.45 })
    }
    // Odette beside her door: listens, then waves back at the hat tip and
    // watches her go
    const wave = E.bump(phase(t, tipA + 0.35, at(3, 0.9)))
    // (her eyeline cheated a little south of Dee, toward the lens, so the turn
    // of her head doesn't hide her face from the lane)
    const watch = dee.root.position.clone().setY(41.5).add(V(0, 0, 2.2))
    // (cheated well toward the lens so her face reads past Dee's shoulder in
    // the two-shot, her head turned to Dee)
    ctx.stand(odette, ODETTE_AT_DOOR, faceTo(ODETTE_AT_DOOR, DEE_AT_DOOR) - 1.1, {
      pose: wave > 0.15 ? { wave } : 'idle',
      emote: 'happy',
      quill: 0.3 * wave,
      look: watch,
    })
    // the tip card: in Dee's hand, then pressed onto the door at the top of her reach
    const tc = ctx.prop('house_down.tip', () => plane(tipCard(), 0.38, 0.475))
    const press = ctx.u(at(2, -0.05), at(2, 0.22), E.inOut)
    const inHand = dee.point('hand.r').add(V(-0.05, 0.12, -0.08))
    tc.position.copy(inHand.lerp(DOOR_PIN, press))
    tc.rotation.set(0, -0.35 * (1 - press), 0.15 - 0.11 * press)
  }

  // ================================================================ the edit
  const shot5 = turn0 + 0.5
  ctx.edit([
    // lead and V.O.: one long, slow move over the yard. It sinks from over
    // the roofs of the yard's lanes (the lamps, ext4 Hall, the crane) to low
    // from the south-east down the lamplit lane as the line begins, the house
    // square in frame (its red lamp and links-0 plate) with the signal-red
    // tile bed before it and ext4 Hall's gaslit front behind; then it pushes
    // in while the house goes dark, folds flat and its tiles flip to stone
    [T0, (k) => {
      const high = S([-160.8, 24.6, 8.6], [-173.6, 16.2, -13.0], 46)
      // (aimed a little right of and above the house, so it sits left of and
      // under card 10, which pins at the top right as the line begins)
      const low = S([-164.6, 19.4, 1.5], [-172.8, 16.7, -13.1], 42)
      const near = S([-166.0, 18.0, -2.0], [-173.0, 16.6, -13.2], 38)
      return drift(pathShot([high, low, near], k.u(0, k.dur, E.inOut)), t, { amp: 0.05 })
    }],
    // insert: ext4 Hall's ORPHAN LIST crosses the house off. The list sits
    // left of centre and low (its gaslit window fills the right), so card 10
    // at the top right and the caption at the bottom left both clear it
    [Y.orphan, (k) => {
      const o = (x, y, z) => [ORPHAN.x + x, ORPHAN.y + y, ORPHAN.z + z]
      const a = S(o(1.3, 0.2, 4.5), o(0.8, 0.12, 0), 34)
      const b = S(o(1.15, 0.15, 4.0), o(0.72, 0.1, 0), 34)
      return drift(mixShot(a, b, k.u(0, k.dur, E.glide)), t, { amp: 0.015 })
    }],
    // 'The kernel took back...': the foot of lift 137 at VFS Plaza,
    // three-quarter from the east at the brass cages (137 left of the card):
    // the operator stamps the mini's papers and it steps back into the cage
    [Y.foot, (k) => {
      const c = L137.bottom
      return drift(mixShot(S([c.x + 4.6, 18.6, -53.6], [c.x + 1.4, 16.0, -60.8], 38), S([c.x + 4.2, 18.3, -54.6], [c.x + 1.4, 16.0, -60.9], 36), k.u(0, k.dur, E.glide)), t, { amp: 0.02 })
    }],
    // '...all thirty-one gigs', cut as the cage starts up: one crane up the
    // shaft with the cage, easing as it lands into the gap between the 137
    // and 217 gangplanks onto Dee waiting on Library Lane (left of frame,
    // under the card); the mini steps out and hands her the answer on
    // 'gigs' (card 10 prints it) and is reaped; she reads it, pleased. (Cut
    // once the cage is clear of the foot: earlier, the operator's cap and a
    // plaza lamp sit on the lens)
    [D.up[0] + 0.6, (k) => {
      const c = L137.cagePos()
      const ride = S([c.x + 5.0, c.y + 2.6, -58.2], [c.x + 0.45, c.y + 1.0, -62.0], 40)
      const top = S([-129.0, 41.95, -60.4], [-129.75, 41.55, -66.4], 36)
      const near = S([-129.1, 41.9, -61.3], [-129.8, 41.55, -66.4], 34)
      const landed = mixShot(ride, top, ctx.u(D.up[1] - 0.5, D.up[1] + 0.9, E.glide))
      return drift(mixShot(landed, near, ctx.u(D.up[1] + 0.9, shot5, E.glide)), t, { amp: 0.02 })
    }],
    // the hold: cut out over the Undercliff, low under the lip between the
    // 137 and 217 shafts, looking up at her as she steps to the railing and
    // looks down past the lens toward the Inode Yard where the house came
    // down (her face lit, left of frame below the card; the brass cages and
    // the Heights' chimneys against the sky); eases in
    [shot5, (k) => drift(mixShot(S([-129.7, 38.8, -56.6], [-129.4, 41.2, -64.55], 32), S([-129.9, 39.2, -58.0], [-129.5, 41.3, -64.55], 29), k.u(0, k.dur, E.glide)), t, { amp: 0.03 })],
    // b1: smash cut up into the sun: Odette out of lift 1; push in to the stamp
    [
      at(1),
      (k) => {
        const head = odette.point('head')
        const card = odette.point('hand.r').add(V(0, 0.16, 0))
        const aim = head.clone().lerp(card, 0.55)
        const wide = S([-157.8, 41.5, -70.2], [-160.1, 41.3, -65.6], 36)
        const close = shot(aim.clone().add(V(0.55, 0.05, -1.75)), aim, 30)
        return mixShot(wide, close, k.u(0.6, k.dur, E.glide))
      },
    ],
    // b2, one shot: in close on the tip card as Dee presses it onto the
    // door, pulling back to the two-shot as she turns to Odette; then a slow
    // dolly back out through the gap in the book racks to the full figures
    // for the hat tip and Odette's wave (Dee left of the card), panning
    // with Dee as she comes out through the gap and turns off down the lane
    [
      at(2),
      (k) => {
        const insert = S([-81.75, 41.36, -84.5], [-81.38, 41.28, -86.2], 40)
        const two = S([-81.85, 41.55, -79.2], [-81.5, 41.82, -85.4], 36)
        const wide = S([-82.6, 41.7, -77.4], [-79.8, 41.6, -85.0], 44)
        const pan = S([-82.6, 41.7, -77.4], [-79.6, 41.2, -80.6], 44)
        let c = mixShot(insert, two, k.u(0.5, 2.0, E.glide))
        // out to the wide as she turns the tip into advice ('Ask slash prock...')
        c = mixShot(c, wide, ctx.u(cl(2, 2, 0, -0.2), tipA + 0.2, E.glide))
        c = mixShot(c, pan, ctx.u(walk0 + 0.5, walk0 + 2.8, E.glide))
        return drift(c, t, { amp: 0.015 })
      },
    ],
  ])
}

function pathLen(pts) {
  let d = 0
  for (let i = 1; i < pts.length; i++) d += pts[i].distanceTo(pts[i - 1])
  return d
}
