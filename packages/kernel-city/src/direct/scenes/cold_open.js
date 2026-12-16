// Scene 1 — Cold open, midnight (DESIGN §5.1; script.json 'cold_open').
//
// Timed to the voice: every cue inside a line is anchored to a clause of it
// (cl(k, i) = where clause i of beat k starts, from timed.json's segs), so a
// re-voice keeps the staging on the words. The lines are slow, with pauses;
// the camera uses them (slow pushes, held frames on the rain and the lamps).
//
//   lead (20 s, no words): the city from the sea in rain, past the Boot
//      Lighthouse (its beam turning); then at sea level the camera glides in
//      among the moored ships (devices) through "Kernel City... running
//      Linux", arriving at the nvme0 freighter on "Down at the water", whose
//      bell rings then; a slow creep in on "iron ships that never sleep"
//   b1 crane up the hatched cliff face and over the lip (the Heights' lit
//      windows on "Every lit window"), settling on Dee at the railing in the
//      rain, arms folded, for "A process."; she glances to the lens on "I'm
//      one of them." (her own voice-over: her mouth stays shut)
//   b2 the city in section, from its cut west edge: settled on the Undercliff
//      for "the kernel, the heart of Linux"; a pan right to the harbour's
//      ships on "It runs the machines", and up to the Heights on "and the rest
//      of us"
//   b3 a slow tilt up the cliff face on "Nobody climbs that cliff"; lift 1
//      rides down on "rides a numbered lift: a system call", is stamped at
//      the foot on "Down with a request", and comes back up on "Up with a
//      ticket" (the diagram card's rows land as they are named)
//   b4 push in on the Clock Tower drum: the kernel's log, a paper band printing
//      dmesg lines (a prop now; it speaks no more). Cut in during the silence
//      before the line so the drum is seen turning first; a new line prints
//      from "It takes notes" and laps the band (over its oldest lines) on
//      "When it fills, the oldest lines go", as the push closes on the band
//   b5 Daemon Row in rain, cut in during the silence before "Midnight": the
//      street wide with the timer clock at twelve, held through the line; on
//      "Gabby" her door, writing, her ribbon running down the street toward
//      lift 1; on "Rota" the camera turns to find him stepping out of his yard
//      and coming up the street, still walking at the cut
//   b6 Rota's rotation, cut to his words: he rides lift 82 (rename) up with
//      his ticket; at the signposts 'gabby.log' repaints to 'gabby.log.1' on
//      "Rename"; he rides lift 257 (openat) up on "set out"; back at the signs
//      the fresh 'gabby.log' rises on "fresh one" and he forks the .gz bale on
//      "bale a copy"; he rides lift 87 (unlink) up with his ticket, topping out
//      on "toss", and the camera leaves him there, dropping alone toward the
//      Inode Yard as the crane lets the gabby.log.1 wire go slack
//   b7 the lit nameless house, pages still arriving: a slow push to its plaque
//      on "no name now", then a turn to the lit windows on "the lights stayed
//      on", settled and still for the title
import * as THREE from 'three'
import { E, shot, mixShot, pathShot, drift, push, phase, lerp, twos, RIDE_FACE } from '../kit.js'
import { beam } from './cold_open.beam.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const S = (p, at, fov = 40) => shot(V(...p), V(...at), fov)

// Daemon Row blocking (world metres): Rota's way from his yard to the signs
const ROTA_PATH = [
  [-149.8, 40, -104.3],
  [-154.6, 40, -104.1], // the yard gate
  [-156.9, 40, -106.3],
  [-157.1, 40, -109.4], // beside the gabby.log signpost
]
const ROTA_MARK = V(-157.1, 40, -109.4)
// b1: Dee at the Library Lane railing, east of the last file lift (265) and
// clear of the odette.house wire, which comes down to the lip at x -97.8 (it
// crossed her face when she stood at -94; here it runs high behind her)
const DEE_RAIL = V(-88, 40, -65.5)
const DEE_LENS = V(-83.2, 42.55, -58.6)
// the lead: cut from the offshore wide to the ships this many seconds in
const LEAD_CUT = 9.0
const ROTA_FACE = 0.45 // turned to the b6 camera, the signs over his left shoulder
const smooth = (a, b, x) => E.inOut(phase(x, a, b))
// puff inks in the city's palette (the kit's default inks are the old print
// ones): the fork is a breath of steam, the repaint flecks of sign enamel
const STEAM = ['#F4EEDF', '#E6DCC6', '#FFFFFF', '#C9B48A'].map((c) => new THREE.Color(c))
const ENAMEL = ['#1E2A4A', '#F1E6C8', '#C89B3C', '#1E2A4A'].map((c) => new THREE.Color(c))
// ctx.puff only while it plays: kit.finish() shows every prop touched this
// frame, which undoes puff()'s own hiding at u 0 or 1 and left the last
// frame's dots frozen over the sign board (and Rota) for the rest of the beat
const puff = (ctx, key, at, u, o) => u > 0 && u < 1 && ctx.puff(key, at, u, o)

// b6 marks as [clause, seconds from its start] (cl below), so they follow the
// words. Rota's line (timed.json segs and envelope): "Diary's past twenty
// gigs." clause 0 at 0-1.75 s, a pause, clause 1 "Rename it, set out a fresh
// one," 2.76-4.56 ("Rename it," to ~3.37, "set out" ~3.45-3.8, "fresh one"
// ~3.95-4.5), clause 2 "bale a copy," 5.06-6.23, clause 3 "toss the old."
// 6.73-7.78. (A fast list: the cuts follow it word by word.) The seconds
// given are into the beat with today's voice.
const B6 = {
  ride82: [[0, -1.4], [0, 1.0]], // -1.4..1.0: up lift 82, cut in near the top; held there with the ticket into the pause
  signs1: [1, -0.55], // 2.2: cut to the signposts in the pause
  rename: [1, 0.1], // 2.85, on "Rename": 'gabby.log' repaints to 'gabby.log.1'
  ride257: [[1, -1.05], [1, 1.25]], // 1.7..4.0: up lift 257 (openat); tops out at 3.65
  cut257: [1, 0.65], // 3.4, on "set out"
  signs2: [1, 1.45], // 4.2: back at the signs
  fresh: [[1, 1.5], [1, 1.9]], // 4.25..4.65, on "fresh one": the fresh 'gabby.log' rises
  fork: [[2, 0.04], [2, 0.39]], // 5.1..5.45, on "bale a copy": gzip forked, the puff and the bale
  gz: [[3, 0.07], [3, 0.47]], // 6.8..7.2: 'gabby.log.1.gz' (gzip's own openat) rises with the camera away
  ride87: [[3, -1.4], [3, 0.25]], // 5.33..6.98: up lift 87 (unlink); the cage tops out at 6.63, on "toss"
  crane: [3, -0.23], // 6.5: cut to lift 87; the camera then drops alone to the Inode Yard
}

export default function coldOpen(ctx, s) {
  const { city, at, end, said } = ctx
  const t = s.t
  // cl(k, i, dx): where clause i of beat k starts (+ dx), from timed.json's
  // segs (the voice's own clause times); without them, an even share of the
  // line by its pause marks. clEnd: where it ends.
  const clause = (k, i, edge) => {
    const b = s.scene.beats[k]
    const sg = b.segs?.[i]
    if (sg) return b.t0 + sg[edge]
    const n = Math.max(1, b.line.split(/\s\|\|?\s/).length)
    return ctx.frac(k, Math.min(1, (i + edge) / n))
  }
  const cl = (k, i, dx = 0) => clause(k, i, 0) + dx
  const clEnd = (k, i, dx = 0) => clause(k, i, 1) + dx
  const rota = ctx.fig('rota')
  const gabby = ctx.fig('gabby')

  // the cuts that fall in the authored silences, not on the line starts:
  // into the crane as b0's words end, into the drum and onto Daemon Row in
  // the gaps before their lines (so each place is seen before it is named)
  const CUT1 = end(0, 0.5)
  const CUT4 = at(4) - 0.55
  const CUT5 = end(4, 0.15)

  // ================================================================ staging
  // the lead: the Boot Lighthouse's beam turns over the water (one turn
  // every 9 s) in the offshore wide (at sea level among the ships the
  // lighthouse is behind the lens, and the cone would read as an object)
  if (t < LEAD_CUT) beam(ctx, t)
  // the nvme0 bell rings once, on "Down at the water, the hardware", as the
  // glide arrives at the freighter (overrides the city's default, which rang
  // it in the first seconds of the film, offshore)
  const ARRIVE = cl(0, 4) // "Down at the water"
  city.bell('nvme0').set(phase(t, cl(0, 4, -0.05), cl(0, 5, 0.7)))

  // b1: Dee at the railing above the cliff, arms folded, looking out over the
  // harbour in the rain; on "I'm one of them." she turns her head to the
  // lens. A voice-over: ctx.set keeps her mouth shut (s.vo)
  if (ctx.within(CUT1, at(2))) {
    const dee = ctx.fig('dee')
    const lens = DEE_LENS
    ctx.stand(dee, DEE_RAIL, 0.25, { pose: 'arms', emote: 'skeptical', look: lens, lookWeight: 0.75 * ctx.u(cl(1, 3, -0.18), cl(1, 3, 0.32), E.inOut) })
  }

  // b1: residents of the Heights at work: concierges at the booths on Library Lane
  if (ctx.within(CUT1, at(2))) {
    ;[0, 1, 3, 82, 87, 89, 137].forEach((n, i) =>
      ctx.stand(ctx.extra('concierge', n), `concierge.${n}`, null, { pose: i % 3 === 1 ? 'stamp' : 'idle', stamp: 0.5 + 0.5 * Math.sin(twos(t) * 2.4 + i) }),
    )
  }

  // b3: a resident rides lift 1 (write) down and comes back up with a ticket
  const L1 = city.lift(1)
  // waiting at the top through "Nobody climbs that cliff" and "A program that
  // needs the kernel"; down on "rides a numbered lift: a system call";
  // stamped at the foot on "Down with a request"; back up on "Up with a
  // ticket", topping out as the line ends, and held at the top in the silence
  const rDown = [cl(3, 2), cl(3, 3, 1.0)]
  const stamp = [cl(3, 4, 0.3), cl(3, 4, 1.3)]
  const rUp = [cl(3, 5, -0.15), said(3, 0.28)]
  if (ctx.within(at(3) - 0.2, CUT4)) {
    // lift 3 (next east, between the lens and the face) parks mid-face on
    // its own errand, so its cage doesn't stand in the foreground of the
    // top of the ride
    ctx.cage(3, 0.45)
    const odette = ctx.fig('odette')
    // the operator stamps her papers at the foot (stood west of the cage, clear of the lens)
    const stampU = phase(t, stamp[0], stamp[1])
    ctx.stand(ctx.extra('operator', 'lift1'), [L1.x - 2.0, 15, -60.4], [L1.x, 15, -62], { pose: stampU > 0 && stampU < 1 ? 'stamp' : 'idle', stamp: E.bump(stampU) })
    // she rides by the cage's east bars (kit default), turned to the
    // camera; the ticket comes back up held high over the door panel
    const ticket = t > stamp[0] + 0.5 ? { text: 'write\n8192' } : null
    if (t < rDown[0]) ctx.stand(odette, ctx.rider(1, 0), RIDE_FACE, { pose: 'carry', emote: 'worried' })
    else if (t < rDown[1]) ctx.ride(odette, 1, rDown[0], rDown[1], 'down', { pose: 'carry', emote: 'worried' })
    else if (t < rUp[0]) {
      L1.set(1)
      ctx.stand(odette, ctx.rider(1, 1), RIDE_FACE, { pose: ticket ? 'raise' : 'offer', ticket, emote: 'surprised' })
    } else if (t < rUp[1]) ctx.ride(odette, 1, rUp[0], rUp[1], 'up', { pose: 'raise', ticket, emote: 'happy' })
    else ctx.stand(odette, ctx.rider(1, 0), RIDE_FACE, { pose: 'raise', ticket, emote: 'happy' })
  }

  // b6 marks in absolute seconds (B6 above). Each cage tops out 0.35 s
  // before its ride ends, and the sign it changes follows.
  const b6 = ([i, dx]) => cl(6, i, dx)
  const C = {
    r82: at(6, 0.1), // cut: lift 82 rising with the rename ticket, near the top
    signs: b6(B6.signs1), // cut: the signposts, gabby.log repaints
    r257: b6(B6.cut257), // cut: lift 257 rising with the openat ticket
    medium: b6(B6.signs2), // cut: Rota at the signposts, the fresh sign rises, the bale
    dive: b6(B6.crane), // cut: lift 87 rising with the unlink ticket, then down to the yard
  }
  const R82 = B6.ride82.map(b6)
  const R257 = B6.ride257.map(b6)
  const R87 = B6.ride87.map(b6)
  const T = { rename: b6(B6.rename), fresh: b6(B6.fresh[0]), bale: b6(B6.fork[0]) + 0.25, unlink: R87[1] - 0.35 }

  // b5-b6: Daemon Row
  if (ctx.within(CUT5 - 0.1, C.dive)) {
    // Gabby on her doorstep, writing and chattering; her diary ribbon runs
    // from the pen down the street, over the lip, into the lift-1 cage
    const door = city.anchor('gabby.house.door')
    ctx.set(gabby, {
      pos: door.clone().add(V(0.1, 0, 0.15)),
      facing: 0.1,
      pose: 'write',
      emote: 'chatty',
      talk: 0.3 + 0.4 * Math.max(0, Math.sin(t * 7.3) * Math.sin(t * 2.1)),
    })
    const pen = gabby.point('pen')
    const cage = L1.cagePos()
    ctx.tape('cold_open.diary', [pen, V(pen.x + 0.15, 40.03, pen.z + 0.7), V(-159.9, 40.03, -114), V(-159.6, 40.03, -100), V(-159.6, 40.03, -70), V(-159.6, 40.35, -65.4), V(-159.6, cage.y + 1.4, -63.4), cage.add(V(0, 0.9, 0))], { flow: twos(t) * 0.9, width: 0.2 })
    // Rota steps out of his yard to the signposts as he is named; his
    // pinwheel starts to spin on "Rota, the night janitor", and he is still
    // walking when the edit cuts to his first ride
    // (indoors until just before: he isn't on the wide or at Gabby's door)
    const ROTA = cl(5, 4) // "Rota, the night janitor"
    if (t < C.r82 && t >= ROTA - 1.2) ctx.walk(rota, ROTA_PATH, ROTA - 0.2, at(6, 0.15), { face0: -Math.PI / 2, face1: 0.75, spin: ctx.u(ROTA - 0.5, ROTA + 0.5), broom: 'lean', pose: 'lean', emote: 'determined' })
  }

  // b6: the rotation. Every sign change follows a lift ticket coming back
  // (DESIGN §1): the edit cuts from each cage topping out with Rota's ticket
  // to the signpost it changes. 82 rename -> gabby.log repaints to
  // gabby.log.1; 257 openat(O_CREAT) -> a blank gabby.log rises; gzip (a
  // child he forks) ties the .gz bale; 87 unlink -> gabby.log.1 drops, the
  // crane unhooks its wire below and the house loses its last link.
  if (ctx.within(C.r82, at(7))) {
    const rk = { spin: 1, broom: 'none', emote: 'determined' }
    const tkRename = { text: 'rename\n0' }
    const tkOpen = { text: 'openat\n3' }
    const tkUnlink = { text: 'unlink\n0' }
    // a ride up with the ticket, then waiting at the gate. He stands mid-way
    // along the east bars (clear of the door panel and the corner post),
    // face to liftShot's south-east lens, the ticket held out at his chest
    // where it shows between the bars (a raised hand hides behind the post)
    const rideFace = 1.05
    const off = [0.6, 0, -0.55]
    const upWith = (n, R, ticket) => {
      if (t < R[0]) return
      if (!ctx.ride(rota, n, R[0], R[1], 'up', { ...rk, off, facing: rideFace, pose: 'offer', ticket })) {
        city.lift(n).set(0)
        ctx.stand(rota, city.lift(n).cagePos(0).add(V(off[0], 0.1, off[2])), rideFace, { ...rk, pose: 'offer', ticket, emote: 'happy' })
      }
      // the concierge (libc) at the booth stamps the ticket as it arrives
      const top = R[1] - 0.35
      const su = phase(t, top - 0.1, top + 0.45)
      ctx.stand(ctx.extra('concierge', n), `concierge.${n}`, null, { pose: su > 0 && su < 1 ? 'stamp' : 'idle', stamp: E.bump(su) })
    }
    // (the next lift east is away down the face on its own errand, so its
    // cage doesn't stand at the right edge of the ride shot)
    if (t < C.signs) upWith(82, R82, tkRename), ctx.cage(87, 0.55)
    else if (t >= C.r257 && t < C.medium) upWith(257, R257, tkOpen), ctx.cage(262, 0.55)
    else if (t >= C.medium && t < C.dive) {
      // back at the signposts with the openat ticket; he forks gzip (a
      // little fork puff) and the .gz bale appears in his arms
      const bale = t >= T.bale ? 1 : 0
      // (beside him toward the signs, so it never sits over his face)
      puff(ctx, 'cold_open.gzip', ROTA_MARK.clone().add(V(0.95, 1.15, 0.1)), phase(t, b6(B6.fork[0]), b6(B6.fork[1])), { r: 0.55, inks: STEAM })
      ctx.stand(rota, ROTA_MARK, ROTA_FACE, {
        ...rk,
        pose: bale ? 'carry' : 'offer',
        bale,
        ticket: bale ? null : tkOpen,
        // three-quarter to the b6 medium camera; a glance (not a turn) at
        // the fresh sign, so his face stays to camera while he talks
        look: bale ? null : city.sign('gabby.log.fresh').board,
        lookWeight: 0.4,
      })
    } else if (t >= C.dive) upWith(87, R87, tkUnlink)

    // the signs, the wire, the crane and the plaque, timed off the tickets
    // (this overrides the city's beat-fraction defaults inside beat 6 only;
    // every state lands where the city's defaults hold from beat 7 on)
    if (t >= at(6)) {
      const sm = (a, b) => E.inOut(phase(t, a, b))
      city.sign('gabby.log').set({ up: t < T.rename ? 1 : 0 })
      const drop = sm(T.unlink, T.unlink + 0.4)
      city.sign('gabby.log.1').set({ up: t < T.rename ? 0 : 1 - drop, wire: t < T.rename ? 0 : 1 - sm(T.unlink + 0.15, T.unlink + 0.85) })
      city.sign('gabby.log.fresh').set({ up: E.back(phase(t, b6(B6.fresh[0]), b6(B6.fresh[1]))) })
      // the .gz name is gzip's own openat ticket (not shown): it goes up
      // while the camera is away, so no sign changes on screen without one
      city.sign('gabby.log.1.gz').set({ up: sm(b6(B6.gz[0]), b6(B6.gz[1])) })
      city.crane.set({ z: -12, x: -173.5, hook: 0.3 + 0.5 * Math.sin(Math.PI * sm(T.unlink - 0.7, T.unlink + 1.1)) })
      city.house('gabby.hidden').set({ lit: 1, fold: 0, plaque: `INODE 1835021\n20G · gabby\nlinks ${t < T.unlink + 0.3 ? 1 : 0}` })
      // the repaint: a burst of enamel flecks over the board as the name changes
      puff(ctx, 'cold_open.repaint', city.sign('gabby.log').board, phase(t, T.rename - 0.06, T.rename + 0.5), { r: 0.8, rise: 0.2, inks: ENAMEL })
    }
  }

  // b6-b7: pale pink pages from Gabby's lift-1 rides keep arriving at the door
  if (t >= C.dive - 0.1) {
    const door = city.house('gabby.hidden').door
    for (let i = 0; i < 3; i++) {
      const per = 1.7
      const ph = (t + i * (per / 3)) / per
      const u = ph - Math.floor(ph)
      const from = V(-165.5 + i * 0.6, 19.2 + 0.4 * i, -8.6 + 0.3 * i)
      const to = door.clone().add(V(0.15 * i - 0.15, 0.95, -0.2))
      ctx.fly(`cold_open.page${i}`, from, to, E.inOut(u), { bg: '#FFC2D1', w: 0.34, h: 0.24, arc: 0.7, spin: 0.5, face: 'cam' })
    }
  }

  // b4: the drum. The ring buffer prints its own schedule (its last line of
  // the silence before b4 is still printing as the edit cuts in); this pins
  // its next line to the words: it starts on "It takes notes all night" and
  // laps the band, over its oldest lines, on "When it fills, the oldest lines
  // go", and stays put until the edit leaves the drum (the band's own print
  // of the same line, which starts in the silence after, is off screen)
  const ring = city.ringBuffer
  if (ring && t >= cl(4, 1, -0.1) && t < CUT5) {
    const mine = ring.lines.filter((l) => l.si === s.scene.index)
    const l = mine.find((x) => /perf: interrupt took too long \(3131/.test(x.text))
    if (l) ring.set(l.text, phase(t, cl(4, 1, -0.1), clEnd(4, 4, 0.3)))
  }

  // ================================================================ the edit
  // b2's moves, on its words: from the Undercliff, a pan right to the ships
  // on "It runs the machines", then up to the Heights on "and the rest of us"
  // (the pan leaves as "heart of Linux" ends and holds on the ships a beat
  // before it climbs)
  const B2 = { ships: [cl(2, 2, -1.0), cl(2, 2, 1.1)], heights: [cl(2, 3, -0.3), cl(2, 3, 1.5)] }
  // b4's push: in over the silence and the first two clauses, then on to the
  // print head as the new line laps the band ("When it fills")
  const B4 = { close: [cl(4, 3, -0.4), clEnd(4, 4, 0.4)] }
  // b7: to the plaque on "no name now", then the lit windows on "the lights
  // stayed on", settled before the title plate
  const B7 = { plaque: [cl(7, 1, -0.2), clEnd(7, 1, 0.4)], lights: [cl(7, 2, -0.3), said(7, -0.1)] }

  ctx.edit([
    // lead, 0-9 s: the city from the sea at night, in rain: the Boot
    // Lighthouse left of frame, its beam turning; the whole section across
    // the frame (harbour, Undercliff, cliff, the Heights' lit windows). A
    // slow push in and down over the whole shot, nothing hurried
    [0, (k) => drift(mixShot(S([-152, 21, 262], [-140, 24, 70], 38), S([-154, 16, 244], [-148, 21.5, 78], 38), k.u(0, k.dur, E.inOut)), t, { amp: 0.25, rate: 0.05 })],
    // lead 9 s -> b0: at sea level, gliding in over the water among the moored
    // ships through "Kernel City... running Linux", arriving at the nvme0
    // freighter, the bell tower and the quay lamps on "Down at the water"
    // (the bell rings), then a slow creep in on "iron ships that never sleep"
    // (it starts off the input0 tender's stern and slides past the swap
    // barge's lit hold, so the freighter is found among the moored ships)
    [
      LEAD_CUT,
      (k) => {
        const glide = pathShot([S([-56, 3.3, 151], [-98, 4.5, 127], 40), S([-80, 2.9, 150], [-124, 5.5, 125], 40), S([-104, 2.6, 154], [-145, 6.5, 121], 40), S([-118, 2.4, 152], [-142, 7, 119.3], 40)], k.u(0, ARRIVE - LEAD_CUT, E.glide))
        // the creep: in, and a touch left along the freighter, so its stern
        // (Text Mode's nvme0 label rides there) stays in frame
        const c = ctx.u(ARRIVE - 1.2, CUT1 + 0.6, E.inOut)
        const creep = push(glide, 0.06 * c)
        creep.at = creep.at.clone().add(V(-0.6, 0, 0.4).multiplyScalar(c))
        return drift(creep, t, { amp: 0.2, rate: 0.07 })
      },
    ],
    // b1: crane up the hatched cliff face, over the lip and onto Library Lane
    // (the Heights' lit windows rise into frame on "Every lit window"),
    // settling on Dee at the railing between two lift heads before "I'm one
    // of them."; the Heights' lit terraces behind her. A breath of drift
    [CUT1, (k) => drift(pathShot([S([-100, 30.5, -33], [-98, 35, -64], 42), S([-93, 37.5, -44], [-91, 41.5, -66], 40), S([DEE_LENS.x, DEE_LENS.y, DEE_LENS.z], [-88.4, 41.45, -66.8], 36)], k.u(0, cl(1, 3, -0.7) - CUT1, E.inOut)), t, { amp: 0.06, rate: 0.06, seed: 1 })],
    // b2: the city in section from its cut west edge; a slow push on the
    // Undercliff, then the pans (B2) to the ships and up to the Heights
    [
      at(2),
      (k) => {
        const base = mixShot(S([-266, 42, 84], [-165, 14, 0], 40), S([-258, 38.5, 77], [-165, 15, -2], 40), ctx.u(at(2), B2.ships[0] + 0.3, E.inOut))
        const ships = mixShot(base, S([-259, 37, 80], [-170, 6, 90], 40), ctx.u(...B2.ships, E.inOut))
        return drift(mixShot(ships, S([-258, 47, 74], [-168, 39, -48], 34), ctx.u(...B2.heights, E.inOut)), t, { amp: 0.08, rate: 0.05, seed: 2 })
      },
    ],
    // b3: on "Nobody climbs that cliff", a slow tilt up the face to the cage
    // waiting at the top; then tracking the lift-1 cage down the face and
    // back up; the camera follows most of the way, so the cage still travels
    // in frame
    [
      at(3),
      () => {
        // from the east-south-east (through the east bars to the rider; the
        // line of sight clears lift 3's glass by a metre and a half), aimed
        // into the wall so the cage sits left of centre and the rider's face
        // mid-height, under the section card (top right)
        const c = L1.cagePos()
        const y = lerp(27.5, c.y, 0.85)
        const track = S([c.x + 7.6, y + 1.5, -57.0], [c.x + 0.4, lerp(y, c.y + 1.35, 0.75), -64.6], 38)
        // (the tilt: same tripod, aimed down the face, above lift 3's cage)
        const low = S([c.x + 7.6, y + 1.0, -57.0], [c.x + 0.4, y - 4.5, -64.6], 38)
        return drift(mixShot(low, track, ctx.u(at(3, 0.2), cl(3, 1, 1.2), E.inOut)), t, { amp: 0.05 })
      },
    ],
    // b4: push in on the Clock Tower drum, eased over the silence before the
    // line and its first clauses, then on to the band as the new line laps it
    [CUT4, (k) => mixShot(mixShot(S([40, 31, 8], [40, 27, -31], 36), S([40, 28.4, -9], [40, 26.1, -32], 36), ctx.u(CUT4, B4.close[0] + 0.4, E.inOut)), S([40.6, 27.4, -18.5], [40.6, 26.1, -32], 34), ctx.u(...B4.close, E.inOut))],
    // b5, in the silence before "Midnight on Daemon Row": the street wide from
    // the corner by Rota's fence, in rain, the timer clock on its post at
    // twelve, Gabby's pink house lit up the street; a slow push, held through
    // the line
    [CUT5, (k) => drift(mixShot(S([-150, 43, -93], [-157, 41.5, -118], 42), S([-151.4, 42.6, -96.5], [-157.4, 41.4, -118], 40), k.u(0, k.dur, E.inOut)), t, { amp: 0.05, rate: 0.06, seed: 3 })],
    // on "Gabby, a background program": at her door, writing and chattering,
    // under her gilt fascia (GABBYD & CO. · DAILY DIARY) and the lit bay; a
    // slow push from the south-west, clear of the lamp post east of the
    // signposts
    [cl(5, 1, -0.05), (k) => drift(mixShot(S([-162.6, 41.05, -115.0], [-159.8, 41.3, -121], 40), S([-162.2, 41.0, -115.7], [-159.7, 41.2, -121], 40), k.u(0, k.dur, E.inOut)), t, { amp: 0.04 })],
    // cut on "Rota": from the signposts, panning with him as he steps out
    // of his yard gate and comes up the street toward the lens
    [
      cl(5, 4, -0.1),
      () => {
        const r = rota.root.position
        return S([-160.8, 41.6, -113.6], [r.x, r.y + 1.1, r.z], 34)
      },
    ],
    // b6: the rotation, cut ticket -> sign. Lift 82 rises to Library Lane
    // with Rota and his rename ticket (shot from the east-south-east, the
    // camera following the cage up)
    [C.r82, () => liftShot(city, 82, t)],
    // the signposts: gabby.log repaints to gabby.log.1
    // (square-on from the south, so the post doesn't cover the name's start)
    [C.signs, (k) => drift(mixShot(S([-155.6, 42.2, -106.4], [-154.5, 42.55, -113.2], 34), S([-155.5, 42.25, -106.9], [-154.5, 42.55, -113.2], 34), k.u(0, k.dur)), t, { amp: 0.03 })],
    // lift 257 rises with the openat ticket
    [C.r257, () => liftShot(city, 257, t)],
    // medium on Rota at the signposts: the blank gabby.log rises, the bale
    // (from the south-east, by his yard gate: Rota faces the lens three-quarter
    // and talks to it, the signposts beside him; far enough west of the gate
    // pier that the fresh sign rises clear of it)
    [C.medium, (k) => drift(mixShot(S([-155.1, 41.5, -102.8], [-155.5, 41.6, -111.4], 42), S([-155.2, 41.5, -103.4], [-155.5, 41.6, -111.4], 42), k.u(0, k.dur)), t, { amp: 0.04 })],
    // lift 87 tops out with the unlink ticket on "toss"; the camera leaves
    // him there and drops alone over the lip, turning down to the Inode Yard
    // and the crane as the wire goes slack
    [C.dive, (k) => pathShot([liftShot(city, 87, t), S([-145, 50, -57], [-164, 26, -24], 40), S([-152, 44, -42], [-174, 18, -11], 40)], k.u(0.6, k.dur, E.glide))],
    // b7: the lit nameless house from the lane south-west of it, below the
    // roofs (nothing between lens and subject): lit windows and door, the
    // plaque clear of them, the ridge and the crane above, pages arriving. A
    // slow push to the plaque on "no name now", a turn to the lit windows on
    // "the lights stayed on", then still for the title (B7). not_its_name b3
    // match-cuts to the opening framing
    [
      at(7),
      () => {
        const A = S([-177.5, 17.4, -6.0], [-173.8, 17.3, -10.8], 50)
        const plaque = mixShot(A, S([-177.0, 17.35, -6.5], [-173.2, 17.0, -10.5], 48), ctx.u(...B7.plaque, E.inOut))
        return mixShot(plaque, S([-176.9, 17.45, -6.6], [-174.2, 17.6, -11.0], 47), ctx.u(...B7.lights, E.inOut))
      },
    ],
  ])
}

// a lift cage arriving at the top of the cliff, from the east (the rider
// stands by the east bars, turned east-south-east, so his face is to the
// lens through the bars and the number panel on the south door is edge-on
// at the left), tilting up with the cage as it rises to Library Lane
function liftShot(city, n, t) {
  const L = city.lift(n)
  const top = L.cagePos(0)
  const c = L.cagePos()
  return drift(S([top.x + 6.8, top.y + 1.6, top.z + 2.7], [top.x + 0.5, c.y + 1.3, top.z - 0.3], 34), t, { amp: 0.03 })
}
