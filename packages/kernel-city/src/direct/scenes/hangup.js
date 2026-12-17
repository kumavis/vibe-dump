// Scene 7 — The Hang-Up (DESIGN §5.7; script.json 'hangup'). Daemon Row,
// 10:30, sun breaking.
//
//   b0  Dee   "Gabby."                 inside the parlour, toward the doorway:
//                                      Gabby at her desk, the three crowd the door
//   b1  Gabby "Me?! I just write..."    over the visitors' shoulders onto Gabby;
//                                      on "skipping" her pen skips and a pink
//                                      '-28' puffs (C7)
//   b2  Dee   "Error twenty-eight..."   close on Dee (Gabby's eye line); Odette's
//                                      pink-stamped ticket at her side
//   b3  Dee   "...no name, kid."        low two-shot at Gabby's height: Dee
//                                      kneels and points down the street at lift 1,
//                                      looks round at Gabby on "kid"; in the
//                                      pause the cut down the street (the ribbon
//                                      into lift 1) for "It ate the disk."
//   b4  Rota  "That's on me..."         close on Rota; his pinwheel droops
//   b5  Dee   "Does she even listen..." the street (a slow push on Dee); on
//                                      "Let's check her status sheet" a 'grep'
//                                      mini forks and runs for the read lift and
//                                      card 8's command types
//   b6  VO    "A signal is a telegram"  the grep mini rides lift 0 up with the
//                                      status sheet through the first clause
//                                      (card 8's output prints as it arrives);
//                                      it slaps the sheet across Gabby's lit
//                                      diary window on "delivers", is reaped in
//                                      the pause; on "By default" the binary row
//                                      draws on as the lens glides in to the
//                                      card; "a hang-up": bit 0 lights (HUP),
//                                      bit 14 stays dim (TERM)
//   b7  VO    "Her sheet listed..."     a slow push to the lit bit; "catches":
//                                      the red 'caught' tick; "Her manual said":
//                                      Gabby's manual page swings open beside
//                                      the sheet; creep in on its SIGHUP lines
//   b8  Dee   "Send it..."              Dee nods, a 'kill' mini forks and runs;
//                                      "It's called kill": the lift-62 top,
//                                      Sudo's glove pins the '#' on it; it boards
//                                      on "send the telegram"; it rides 62 down
//                                      through the held breath (section); off
//                                      screen in b9 it comes back up with 'kill
//                                      0' and is reaped as the telegram is filed
//                                      (then the card's $)
//   b9  VO    "The kernel filed it..."  "filed it in her slot": a teal clerk files
//                                      the HUP telegram in slot 1312, and the lens
//                                      pushes in on her slot through "a summons
//                                      with her name on it"; "On her next ride
//                                      up": Gabby comes up lift 1 reading it;
//                                      "she dropped the old diary": lift 3
//                                      (close), pink tag 3 handed back, its string
//                                      slithers away as 'close 0' comes up; "and
//                                      opened the new one": lift 257 (openat), out
//                                      with 'openat 3', a fresh tag 3 and string
//                                      print in to the gabby.log house
//   b10 Gabby "Oh! A fresh diary!..."   she beams and writes (ribbon into lift
//                                      1 again); in the pause, the cut to the
//                                      house: it lights on "Lovely!"
//
// Cues are anchored to the voicing's clauses (timed.json beat segs, cue() and
// cueEnd() below) wherever a picture lands on a word, so a re-voice keeps
// them on it.
import * as THREE from 'three'
import { POSES, toon, toonRamp } from '../../world/rig.js'
import { cachedText } from '../../world/cast/common.js'
import { FONTS } from '../../world/city/tex.js'
import { E, shot, mixShot, pathShot, drift, phase, lerp, twos, faceTo, RIDE_OFF, RIDE_FACE } from '../kit.js'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const S = (p, at, fov = 40) => shot(V(...p), V(...at), fov)

// the clockwork palette (world/city/kit.js C): cream and buff enamel and
// paper, navy ink, brass and oak, green-and-gold for Gabby's shop, and the one
// signal red for what is wrong or privileged (errno 28, the HUP from sudo).
// `tag` stays the cast's pink: it is the colour of Gabby's fd-3 tag, and the
// old string runs from that tag.
const INK = {
  navy: '#1B2A4A', red: '#B3161C', tag: '#FF4F7B', card: '#ECE2C6', buff: '#E2CF9A', brass: '#C8963E', gold: '#E6C27A',
  green: '#163A2E', navyLight: '#4B5470', oak: '#7A5232', oakDark: '#4A2E1C',
}

// this scene's poses
Object.assign(POSES, {
  // Dee down on one knee at Gabby's height, right arm pointing out
  hu_kneel: { lsx: -0.45, lsz: 0.2, lex: -1.0, rsx: -1.45, rsz: -0.1, rex: -0.05, hx: 0.05, lean: 0.3, crouch: 1, twist: -0.15 },
  // a nod: the head dips
  hu_nod: { hx: 0.42, lsz: 0.13, rsz: -0.13, lex: -0.18, rex: -0.18 },
})

// ---------------------------------------------------------------- blocking (world metres)
// Gabby's house front is at z -121.5, its door opening x -160.55..-159.35;
// the doorstep (0.16 m) spans z -121.5..-120.8.
const STEP_Y = 40.16
const DEE_DOOR = V(-160.45, STEP_Y, -120.95)
const DEE_KNEEL = V(-160.15, STEP_Y, -121.02)
const KNEEL_SINK = 0.55
const ODETTE_AT = V(-161.55, 40, -119.85)
const ROTA_AT = V(-158.35, 40, -119.8)
// b6-b7 (cheated in the cut to lift 0, back by the cut at b8): a step back
// and west, out of the line from the street to the sheet in the window
const ROTA_SHEET = V(-159.05, 40, -119.15)
// b0 only (cheated for the shot from inside, cut away at b1): the three
// packed into the 1.2 m door opening, Dee on the step in front, Odette and
// Rota at her shoulders, so all three read through the door from the lens
const DEE_B0 = V(-159.95, STEP_Y, -120.95)
const ODETTE_B0 = V(-160.85, 40, -120.35)
const ROTA_B0 = V(-159.25, 40, -120.4)
// b0: Gabby on the camera side of her desk, at its east end (foreground)
const GABBY_FRONT = V(-157.95, 40, -124.75)
const GABBY_DESK = V(-157.5, 40, -123.45)
const GABBY_MID = V(-158.7, 40, -122.6)
const GABBY_SILL = V(-159.68, 40, -121.68)
const PARLOUR = V(-159.4, 41.0, -123.4)
// the status sheet, pinned across Gabby's lit diary window (the shopfront's
// right-hand light, x -158.4..-157.2, y 40.9..42.7), below the diary pages
// pasted on the glass, so it reads against the warm glow; in the shopfront's
// face plane so the manual page can swing open over the pier beside it
const SHEET = { c: V(-157.82, 41.72, -121.47), w: 0.8, h: 0.55 }
// the sheet shots, as offsets from the sheet's centre: [camera, aim, fov]
const SH = (cam, aim, fov = 40) => S(SHEET.c.toArray().map((v, i) => v + cam[i]), SHEET.c.toArray().map((v, i) => v + aim[i]), fov)
// the parlour's gas: a warm practical by the desk lamp (the city lights only
// pools in here), so Gabby and the doorway read from inside and out
const PARLOUR_GAS = V(-158.3, 41.55, -124.3)
const MANUAL = { w: 0.62, h: 0.62 }
// the read lift (0), the kill lift (62), the write lift (1)
// (the mini waits in the railing's gate opening, x 89.5..92.9, so the high
// shot from over the cliff sees it whole rather than through the pickets)
const SUDO_AT = V(93.55, 40, -65.6)
const MINI62_WAIT = V(91.7, 40, -64.9)
const GABBY_LANE = V(-159.35, 40, -66.4)
// the Signal Post clerk's step ladder below slot 1312
const LADDER_AT = V(92.1, 15, -24.2)
const LADDER_H = 1.25
const GAB_RIDE = [0.15, 0, -0.65]
// where Gabby stops on the lane out of lift 257 (openat), for the keyring close
const LANE257 = V(-121.55, 40, -66.4)
// the lift-1 and lift-3 tops are shot from the lane to their north-east
// (clear of each lift's concierge and booth, 2.7 m east of it), so she steps
// out of the brass cage toward the lens and reads to it
const CAM_L1 = V(-158.45, 41.0, -70.3)
const CAM_L3 = V(-153.1, 41.0, -70.3)
// her quick hops on lifts 3 and 257: the doors take this long at each end
const HOP_DOOR = 0.25

export default function hangup(ctx, s) {
  const { city, at, said, end } = ctx
  const t = s.t
  const dee = ctx.fig('dee')
  const gabby = ctx.fig('gabby')
  const rota = ctx.fig('rota')
  const odette = ctx.fig('odette')
  const sudo = ctx.fig('sudo')
  const L0 = city.lift(0)
  const L1 = city.lift(1)
  const L62 = city.lift(62)

  // ---- clause marks (the voicing's segs: [start, end] of each clause of the
  // line, seconds from the beat's start; a one-clause line is its speech)
  const seg = (k, i) => {
    const b = s.scene.beats[k]
    return b.segs?.[Math.min(i, b.segs.length - 1)] ?? [0, b.speech]
  }
  const cue = (k, i, dx = 0) => at(k, seg(k, i)[0] + dx) // clause i of beat k starts
  const cueEnd = (k, i, dx = 0) => at(k, seg(k, i)[1] + dx) // ...and ends

  // ---- marks
  const T = {
    // b3: Dee's "...no name, kid." holds on the two-shot (she looks round at
    // Gabby on "kid"); the cut down the street comes in the pause after it,
    // so "It ate the disk." plays over the ribbon running into lift 1
    kid: [cueEnd(3, 0, -0.75), cueEnd(3, 0, 0.3)],
    street: cueEnd(3, 0, 0.15),
    // b5 "Let's check her status sheet": the grep mini forks
    grepFork: cue(5, 1, -0.02),
    // b6 "A signal is a telegram the kernel delivers": up lift 0 with the
    // sheet through the clause; on "delivers" the cut, the slap; reaped in
    // the pause; "By default": the binary row; "a hang-up": bit 0
    grepRide: [at(6, -0.3), cueEnd(6, 0, -0.8)],
    rideCut: at(6, 1.0),
    sheetCut: cueEnd(6, 0, -0.5),
    sheetSlap: [cueEnd(6, 0, -0.45), cueEnd(6, 0, 0.0)],
    grepReap: [cue(6, 1, -0.7), cue(6, 1, -0.15)],
    diag: [cue(6, 1, 0.1), cueEnd(6, 1, 0.3)], // binary row draws on
    bit0: cue(6, 2, 0.2), // "a hang-up"
    // b7 "...the telegrams she catches": the tick; "Her manual said": the page
    caught: cueEnd(7, 0, -0.7),
    manual: [cue(7, 3, -0.05), cue(7, 3, 0.65)],
    // b8 "Send it.": the nod and the fork; "It's called kill": the lift-62
    // top, the '#' pins on; "but all it does is send the telegram": it boards
    killFork: at(8, 0.25),
    killCut: cue(8, 1, 0.02),
    badge: cue(8, 1, 0.9),
    board: [cue(8, 2, 0.3), cue(8, 2, 1.1)],
    // the kill mini: down 62, its papers stamped at the bottom, back up with
    // its ticket and reaped at the top (off screen behind the Signal Post) as
    // the telegram goes into her slot; the kill card's returned '$'
    // (script.json outAt) waits for the reap
    // the cage starts down (0.35 s door time) on the stop sting at the end of
    // Dee's line, and falls through the held breath that follows
    killRide: [said(8, -0.35), at(9, 0.3)],
    killBottom: [at(9, 0.3), at(9, 0.75)],
    killUp: [at(9, 0.75), at(9, 1.6)],
    killReap: [at(9, 1.6), cueEnd(9, 0, -0.42)],
    // b9 "The kernel filed it in her slot": the clerk files the telegram; the
    // Signal Post holds through "like a summons with her name on it"
    file: [at(9, 1.2), cueEnd(9, 0, -0.42)],
    // "On her next ride up": the cut to lift 1's top as the cage comes up
    liftCut: cue(9, 2, -0.15),
    // (the cage rises into the shot just after the cut, and she stands
    // reading the telegram before the next cut)
    gabRide: [cue(9, 2, -1.45), cue(9, 2, 0.9)],
    gabOut: [cue(9, 2, 0.9), cue(9, 2, 1.6)],
    // lift 3 (close), "she dropped the old diary": she hands pink tag 3 back
    // at the bottom; the old string goes when the 'close 0' ticket comes
    // back up. The cut to lift 3 comes just before it pops back up with her
    // (so its top is never empty for long)
    closeCut: cue(9, 3, 0.55),
    closeDown: [cue(9, 3, -0.1), cue(9, 3, 0.45)],
    closeUp: [cue(9, 3, 0.45), cue(9, 3, 1.35)],
    closeOut: [cue(9, 3, 1.35), cue(9, 3, 1.85)],
    oldGo: [cue(9, 3, 1.1), cueEnd(9, 3, 0.0)],
    // lift 257 (openat), "and opened the new one": the cut elides the walk
    // along the lane; she steps out with 'openat 3' and the fresh tag 3 and
    // its string print in
    tagCut: cue(9, 4, -0.1),
    newTag: cue(9, 4, -0.1),
    // b10: the cut to the house comes in the pause after "Oh! A fresh
    // diary!", and the new string reaches its door (the house lights) just
    // after it, on "Lovely!"
    houseCut: cueEnd(10, 0, 0.12),
    newStr: [cue(9, 4, 0.0), cueEnd(10, 0, 0.37)],
  }

  // ================================================================ staging
  const atHouse = t < T.killCut
  if (atHouse) {
    // ---- the doorway: Dee, Odette and Rota
    // Odette: pages in her arms; in b2 she holds her pink-stamped ticket out
    // to Dee
    const b2 = t > at(2, -0.2) && t < end(2, 0.2)
    const showTicket = t > at(2, -0.35) && t < at(3, 0.3)
    const crowd = t < at(1)
    ctx.stand(odette, crowd ? ODETTE_B0 : ODETTE_AT, faceTo(ODETTE_AT,t > T.sheetCut - 0.1 ? SHEET.c : b2 ? DEE_DOOR : PARLOUR), {
      pose: showTicket ? 'offer' : 'carry',
      pages: !showTicket,
      ticket: null,
      emote: 'worried',
      quill: 0.25,
      look: t > T.sheetCut - 0.1 ? SHEET.c : b2 ? DEE_DOOR.clone().add(V(0, 1.7, 0)) : null,
    })
    // her ticket as a paper card held up beside her hand, so it reads in Dee's close
    if (showTicket) {
      const h = odette.point('hand.r')
      ctx.paper('hangup.odette.ticket', { at: h.add(V(0.08, 0.5, -0.05)), text: '-1\nerrno 28', ink: INK.red, bg: INK.card, w: 0.3, h: 0.2, face: 'cam', roll: -0.1 })
    }
    const deeKneel = ctx.u(at(3, 0.0), at(3, 0.6), E.inOut) * (1 - ctx.u(end(3), at(4, 0.25), E.inOut))
    const deeFaceIn = faceTo(DEE_DOOR, PARLOUR)
    if (deeKneel > 0) {
      // b3: down on one knee beside Gabby, pointing down her street
      const kid = t > T.kid[0] && t < T.kid[1]
      // the rig's crouch only drops the hips 0.12 m, so she also sinks: her
      // shins go down into the doorstep and the coat hem sits on it, which
      // reads as down on one knee at Gabby's height
      const kneelAt = DEE_DOOR.clone().lerp(DEE_KNEEL, deeKneel)
      kneelAt.y -= KNEEL_SINK * deeKneel
      // (she turns from Odette's ticket, after the cut, as she goes down)
      const from = t < end(3) ? faceTo(DEE_DOOR, ODETTE_AT) : deeFaceIn
      ctx.stand(dee, kneelAt, lerpA(from, -0.05, deeKneel), {
        pose: { hu_kneel: deeKneel },
        look: deeKneel < 0.5 ? null : kid ? GABBY_SILL.clone().add(V(0, 0.95, 0)) : V(-159.6, 40.6, -90),
        lookWeight: 0.9,
        cursor: true,
      })
    } else {
      // b2: she turns aside to Odette's ticket; b5/b8: out to the street to
      // send her children; b6-b7: to the sheet on the wall
      const toOdette = ctx.u(at(2, -0.1), at(2, 0.4), E.inOut) * (1 - ctx.u(at(3, -0.02), at(3), E.inOut))
      const out5 = ctx.u(at(5, -0.2), at(5, 0.3), E.inOut) * (1 - ctx.u(T.sheetCut - 0.1, T.sheetCut + 0.5, E.inOut))
      const out8 = ctx.u(at(8, -0.3), at(8, 0.2), E.inOut)
      const toSheet = ctx.u(T.sheetCut - 0.1, T.sheetCut + 0.5, E.inOut) * (1 - out8)
      let f = lerpA(deeFaceIn, faceTo(DEE_DOOR, ODETTE_AT), toOdette)
      f = lerpA(f, 0.35, Math.max(out5, out8))
      f = lerpA(f, faceTo(DEE_DOOR, SHEET.c), toSheet)
      const nod = E.bump(phase(t, at(8, 0.0), at(8, 0.55)))
      if (crowd) f = faceTo(DEE_B0, GABBY_FRONT)
      ctx.stand(dee, crowd ? DEE_B0 : DEE_DOOR, f, {
        pose: nod > 0 ? { hu_nod: nod } : 'idle',
        look: crowd ? GABBY_FRONT.clone().setY(40.95) : toSheet > 0.5 ? SHEET.c : toOdette > 0.5 ? odette.point('hand.r') : t < at(5) ? V(-159.6, 40.9, -122.3) : null,
        lookWeight: 0.9,
        cursor: true,
      })
    }
    // Rota: broom at his side; b4 the pinwheel droops and he looks at his boots
    // he has turned out to the street (off screen, during the cut down the
    // street) before his close opens, so b4 opens on his face; the pinwheel
    // flops over in the first half second of his line
    const droop = ctx.u(at(4, 0.05), at(4, 0.6), E.inOut)
    const sheep = ctx.u(at(4, -0.75), at(4, -0.1), E.inOut) * (1 - ctx.u(at(5, -0.3), at(5, 0.4), E.inOut))
    const rotaFace = lerpA(faceTo(ROTA_AT, PARLOUR), 0.35, sheep)
    const rotaCheat = t > T.rideCut && t < at(8)
    ctx.stand(rota, crowd ? ROTA_B0 : rotaCheat ? ROTA_SHEET : ROTA_AT, rotaCheat ? faceTo(ROTA_SHEET, SHEET.c) : rotaFace, {
      pose: 'lean',
      broom: 'lean',
      spin: 0,
      droop: t > at(4) ? droop : 0,
      emote: t > at(4) && t < end(9) ? 'sheepish' : 'neutral',
      look: sheep > 0.3 ? V(-157.9, 40.5, -118.3) : t > T.sheetCut - 0.1 ? SHEET.c : null,
      lookWeight: 0.6,
    })

    // ---- Gabby in her parlour, writing; her ribbon runs out of the door,
    // down her street and over the lip into the lift-1 cage
    // b0 at the desk; b0-b1 she bustles to the doorway; b3 she looks down
    // the street where Dee points; b4 she peeks up at Rota
    const lookStreet = t > at(3, 0.6) && t < end(3)
    // (on "skipping", in her second clause)
    const skip0 = cue(1, 1, 0.72)
    const skip = ctx.u(skip0, skip0 + 0.3) * (1 - ctx.u(end(1, 0.3), end(1, 0.8)))
    // (b0 she stands on the camera side of the desk's east end, writing,
    // three-quarters to the lens, and glances round at Dee's call; then she
    // bustles round the end of the desk and up to the sill)
    const r = ctx.walk(gabby, [GABBY_FRONT, V(-157.3, 40, -124.2), V(-157.4, 40, -123.2), GABBY_MID, GABBY_SILL], at(0, 0.5), at(1, 1.45), {
      face0: -2.0,
      face1: lookStreet ? 0.1 : faceTo(GABBY_SILL, DEE_DOOR),
      pose: t > at(3, 0.3) && t < end(3) ? 'idle' : 'write',
      tags: true,
      skip,
      look: lookStreet ? V(-159.6, 40.6, -90) : t > at(4, 0.2) && t < end(4) ? rota.point('head') : crowd ? DEE_B0.clone().setY(41.5) : null,
      lookWeight: crowd ? 0.01 + 0.99 * ctx.u(at(0, 0.0), at(0, 0.45), E.inOut) : undefined,
      emote: lookStreet ? 'surprised' : t > at(4) ? 'neutral' : undefined,
    })
    const gpos = r.pos
    // C7: her pen skips: little pink '-28' stamps puff off the nib and float up
    if (skip > 0) {
      const nib = gabby.point('pen')
      for (let i = 0; i < 2; i++) {
        const ph = (t - skip0) / 0.8 + i * 0.5
        const u = ph - Math.floor(ph)
        if (ph < 0) continue
        ctx.paper(`hangup.skip${i}`, { at: nib.clone().add(V(0.78 + 0.14 * u, 0.1 + 0.6 * u, -0.05)), text: '-28', ink: INK.red, bg: INK.card, w: 0.27, h: 0.18, face: 'cam', roll: 0.2 - 0.3 * u, opacity: Math.min(1, skip * 2) * (1 - E.in(u)) })
      }
    }
    // the diary ribbon at film scale: out of the door, down her street, over
    // the lip into the lift-1 cage (held at the top)
    const pen = gabby.point('pen')
    const cage1 = L1.cagePos(0)
    L1.set(0)
    const fwd = V(Math.sin(r.facing), 0, Math.cos(r.facing))
    let rib = [pen, gpos.clone().addScaledVector(fwd, 0.45).setY(40.08)]
    // in front of the desk: round its east end rather than through it
    if (gpos.z < -124.0) rib = [pen, gpos.clone().add(V(0.3, 0, 0.05)).setY(40.08), V(-157.15, 40.08, -124.0), V(-157.6, 40.08, -122.85)]
    if (gpos.z < -122.1) rib.push(V(-159.95, 40.08, -121.95))
    rib.push(V(-159.95, STEP_Y + 0.02, -121.15), V(-159.75, 40.03, -119.6), V(-159.6, 40.03, -110), V(-159.6, 40.03, -80), V(-159.6, 40.03, -67), V(-159.6, 40.3, -65.0), V(-159.6, cage1.y + 0.5, -63.2), cage1.clone().add(V(0, 0.35, 0)))
    ctx.tape('hangup.diary.parlour', rib, { flow: twos(t) * 0.9, width: 0.2 })
  }

  // ---- the grep mini (b5-b6): fork, run for the read lift, ride back up
  // with the status sheet, slap it on the wall, reaped
  if (t >= T.grepFork && t < T.grepReap[1]) {
    const m = ctx.extra('mini', 'hangup.grep')
    const f0 = T.grepFork
    const home = sideOf(DEE_DOOR, 0.25, -0.7, 0.6)
    const sheetTk = { text: 'SigCgt\n…4001', ink: INK.navy }
    if (t < f0 + 0.5) {
      const u = phase(t, f0, f0 + 0.5)
      m.exec(null)
      ctx.set(m, { pos: home, facing: 0.25, scale: 0.35 + 0.65 * E.back(u), puff: Math.min(0.99, 0.1 + u * 0.9), emote: 'surprised' })
    } else if (t < f0 + 0.95) {
      const u = phase(t, f0 + 0.5, f0 + 0.95)
      m.exec(u > 0.5 ? 'grep' : null)
      ctx.set(m, { pos: home, facing: 0.25, shimmer: Math.max(0.01, Math.min(0.99, u)), emote: 'determined' })
    } else if (t < at(6)) {
      m.exec('grep')
      ctx.walk(m, [home, V(-159.3, 40, -116.5), V(-159.4, 40, -108)], f0 + 0.95, at(6, 0.35), { emote: 'determined', accel: 0.15 })
    } else if (t < T.sheetCut) {
      m.exec('grep')
      const r = ctx.ride(m, 0, T.grepRide[0], T.grepRide[1], 'up', { pose: 'raise', ticket: sheetTk, emote: 'happy' })
      if (!r) {
        // stepping out onto the lane
        ctx.walk(m, [ctx.rider(0, 0), L0.top.clone().add(V(0.4, 0, -0.6))], T.grepRide[1], T.sheetCut + 0.3, { keepY: true, pose: { raise: 0.6 }, ticket: sheetTk, emote: 'happy' })
        L0.set(0)
      }
      if (t < T.grepRide[1]) ctx.stand(ctx.extra('concierge', 0), 'concierge.0', null, { pose: 'idle' })
    } else {
      // at the wall under the sheet: the slap, then the reap
      m.exec('grep')
      const spot = V(SHEET.c.x + 0.25, 40, -120.75)
      if (t < T.grepReap[0]) {
        ctx.set(m, { pos: spot, facing: Math.PI, pose: t < T.sheetSlap[1] ? 'raise' : 'idle', ticket: t < T.sheetSlap[0] + 0.05 ? sheetTk : null, emote: 'happy' })
      } else {
        const u = phase(t, T.grepReap[0], T.grepReap[1])
        ctx.set(m, { pos: spot, facing: Math.PI - 0.9, scale: 1 - 0.7 * E.in(u), puff: Math.max(0.01, Math.min(0.99, u)), emote: 'happy' })
      }
    }
  }

  // ---- the status sheet on the wall (b6-b8) and the manual page beside it
  if (t >= T.sheetSlap[0] && t < T.killCut) {
    const m = ctx.extra('mini', 'hangup.grep')
    const flyU = phase(t, T.sheetSlap[0], T.sheetSlap[1])
    const sheet = ctx.prop('hangup.sheet', makeSheet)
    const pinned = flyU >= 1
    const slap = E.back(phase(t, T.sheetSlap[1] - 0.12, T.sheetSlap[1] + 0.15))
    if (!pinned) {
      // flying up from the mini's hand to the wall
      const from = t < T.grepReap[0] ? m.point('hand.r') : SHEET.c
      sheet.root.position.copy(from.clone().lerp(SHEET.c, E.cubicOut(flyU)))
      sheet.root.position.y += Math.sin(Math.PI * flyU) * 0.25
      sheet.root.rotation.set(-0.6 * (1 - flyU), 0, (1 - flyU) * 0.9)
      sheet.root.scale.setScalar(0.45 + 0.55 * E.cubicOut(flyU))
    } else {
      sheet.root.position.copy(SHEET.c)
      sheet.root.rotation.set(0, 0, 0)
      sheet.root.scale.setScalar(0.96 + 0.04 * slap)
    }
    const p1 = phase(t, T.diag[0], T.diag[1])
    const p2 = phase(t, T.bit0, T.bit0 + 0.45)
    const p3 = phase(t, T.caught, T.caught + 0.4)
    sheet.draw(q12(p1), q12(p2), q12(p3))
    // the manual page swings open on a hinge at the sheet's left edge
    const mu = phase(t, T.manual[0], T.manual[1])
    if (mu > 0) {
      const man = ctx.prop('hangup.manual', makeManual)
      man.root.position.set(SHEET.c.x + SHEET.w / 2 + 0.03, SHEET.c.y + 0.02, SHEET.c.z + 0.012)
      man.root.rotation.set(0, -(Math.PI / 2) * 0.92 * (1 - E.back(mu)), 0)
      man.root.scale.setScalar(0.6 + 0.4 * E.cubicOut(mu))
    }
  }

  // ---- b8: the kill mini forks beside Dee and runs for the street
  if (t >= T.killFork && t < T.killCut) {
    const m = ctx.extra('mini', 'hangup.kill')
    const f0 = T.killFork
    const home = sideOf(DEE_DOOR, 0.25, 0.75, 0.4)
    if (t < f0 + 0.45) {
      const u = phase(t, f0, f0 + 0.45)
      m.exec(null)
      ctx.set(m, { pos: home, facing: 0.25, scale: 0.35 + 0.65 * E.back(u), puff: Math.min(0.99, 0.1 + u * 0.9), emote: 'surprised' })
    } else if (t < f0 + 0.85) {
      const u = phase(t, f0 + 0.45, f0 + 0.85)
      m.exec(u > 0.5 ? 'kill' : null)
      ctx.set(m, { pos: home, facing: 0.25, shimmer: Math.max(0.01, Math.min(0.99, u)), emote: 'determined' })
    } else {
      m.exec('kill')
      ctx.walk(m, [home, V(-159.3, 40, -118.2), V(-158.6, 40, -110)], f0 + 0.85, T.killCut + 0.6, { emote: 'determined', accel: 0.12 })
    }
  }

  // ---- b8: at the lift-62 top, Sudo's glove: the '#' pins on; down 62.
  // b9 (off screen): stamped at the bottom, back up with 'kill 0', reaped
  if (t >= T.killCut && t < T.killReap[1]) {
    const m = ctx.extra('mini', 'hangup.kill')
    m.exec('kill')
    const root = t >= T.badge
    const ktk = { text: 'kill\n0', ink: INK.navy }
    const glove = ctx.u(T.killCut - 0.2, T.badge - 0.1, E.inOut) * (1 - ctx.u(T.board[0], T.board[1] + 0.2, E.inOut) * 0.7)
    if (t < T.board[0]) {
      L62.set(0)
      ctx.stand(m, MINI62_WAIT, faceTo(MINI62_WAIT, SUDO_AT), { root, emote: root ? 'happy' : 'determined', pose: 'idle' })
    } else if (t < T.killRide[0] + 0.35) {
      L62.set(0)
      ctx.walk(m, [MINI62_WAIT, V(91.75, 40, -63.95), ctx.rider(62, 0)], T.board[0], T.board[1], { keepY: true, root, face1: RIDE_FACE, emote: 'determined' })
    } else if (t <= T.killRide[1]) {
      ctx.ride(m, 62, T.killRide[0], T.killRide[1], 'down', { root, emote: 'determined' })
    } else if (t < T.killBottom[1]) {
      // at the bottom: out to the operator, who stamps the papers, and back in
      L62.set(1)
      const u = phase(t, T.killBottom[0], T.killBottom[1])
      const step = E.bump(phase(u, 0.1, 0.9))
      const p = ctx.rider(62, 1).add(V(0.4 * step, 0, 1.8 * step))
      ctx.set(m, { pos: p, facing: step > 0.05 ? (u < 0.5 ? 0.5 : Math.PI - 0.3) : RIDE_FACE, root, pose: u > 0.55 ? 'offer' : 'idle', ticket: u > 0.55 ? ktk : null, emote: 'neutral' })
    } else if (t <= T.killUp[1]) {
      ctx.ride(m, 62, T.killUp[0], T.killUp[1], 'up', { root, ticket: ktk, pose: 'raise', emote: 'happy' })
    } else {
      // back at the top with its ticket: out of the cage, then the reap puff
      L62.set(0)
      const out = T.killReap[0] + 0.3
      if (t < out) {
        ctx.walk(m, [ctx.rider(62, 0), V(91.75, 40, -63.95), MINI62_WAIT], T.killReap[0], out, { keepY: true, root, ticket: ktk, pose: { offer: 0.6 }, emote: 'happy' })
      } else {
        const u = phase(t, out, T.killReap[1])
        ctx.set(m, { pos: MINI62_WAIT, facing: faceTo(MINI62_WAIT, SUDO_AT), root, scale: 1 - 0.7 * E.in(u), puff: Math.max(0.01, Math.min(0.99, u)), emote: 'happy' })
      }
    }
    ctx.stand(sudo, SUDO_AT, faceTo(SUDO_AT, MINI62_WAIT), { pose: 'idle', glove, emote: 'neutral', look: m.point('head') })
    ctx.stand(ctx.extra('concierge', 62), 'concierge.62', null, { pose: 'idle' })
    const op = ctx.extra('operator', 'lift62')
    const stampU = phase(t, at(9, 0.4), at(9, 0.65))
    ctx.stand(op, 'operator.62', Math.PI * 0.85, { pose: stampU > 0 && stampU < 1 ? 'stamp' : 'idle', stamp: E.bump(stampU) })
    // the badge pops on with a tiny brass-and-red spark (Dots wants
    // THREE.Color inks: a string ink is NaN and blacks out the frame)
    // (only called while it plays: kit.finish() re-shows a touched puff that
    // set(null) hid, with stale dots)
    const bu = phase(t, T.badge - 0.05, T.badge + 0.45)
    if (bu > 0 && bu < 1) ctx.puff('hangup.badge', m.point('chest'), bu, { r: 0.35, n: 18, inks: [new THREE.Color(INK.brass), new THREE.Color(INK.red)], seed: 4 })
  }

  // ---- b9: the Signal Post: a teal clerk up his step ladder files the HUP
  // telegram in slot 1312 (the slot is high on the wall)
  if (t >= at(9) && t < T.liftCut) {
    const clerk = ctx.extra('clerk', 'hangup')
    const slot = ctx.P('signal.slot.1312').add(V(0, -0.02, 0.1))
    const ladder = ctx.prop('hangup.ladder', makeLadder)
    ladder.position.copy(LADDER_AT)
    // a reprint of the wall round slot 1312: a lit window behind the slot
    // wall pokes through it there (city bug, see openProblems)
    const patch = ctx.prop('hangup.slotpatch', makeSlotPatch)
    patch.position.set(92.8, 17.0, -24.94 + 0.12)
    const fu = phase(t, T.file[0], T.file[1])
    const filing = t >= T.file[0] - 0.15 && t < T.file[1] + 0.35
    ctx.stand(clerk, LADDER_AT.clone().add(V(0, LADDER_H, -0.05)), Math.PI - 0.35, { pose: filing ? 'raise' : 'idle', telegram: t < T.file[0] ? 'HUP' : 0, look: slot, emote: 'determined' })
    if (fu > 0 && fu < 1) {
      const hand = clerk.point('hand.r')
      ctx.paper('hangup.telegram', { at: hand.lerp(slot, E.inOut(fu)), text: 'HUP', ink: INK.red, bg: INK.buff, w: 0.56, h: 0.36, face: 0, roll: 0.25 * (1 - fu) + 0.06 })
    } else if (fu >= 1) {
      ctx.paper('hangup.telegram', { at: slot, text: 'HUP', ink: INK.red, bg: INK.buff, w: 0.56, h: 0.36, face: 0, roll: 0.06 })
    }
  }

  // ---- b9-b10: Gabby comes back up lift 1 with the telegram; she rides lift
  // 3 (close) to hand back pink tag 3, then lift 257 (openat) to open
  // gabby.log by name: the strings change only as those tickets come back
  if (t >= T.liftCut) {
    const tele = { text: 'HUP\n1312', ink: INK.red }
    const L3 = city.lift(3)
    const L257 = city.lift(257)
    const inCage = (L, u) => L.cagePos(u).add(V(GAB_RIDE[0], 0.1 + GAB_RIDE[1], GAB_RIDE[2]))
    let tag3 = 'pink'
    if (t >= Math.max(T.closeCut, T.closeDown[1] - HOP_DOOR)) tag3 = 'none' // handed back at the lift-3 bottom
    if (t >= T.newTag) tag3 = 'cream'
    // which lift's shaft her fd strings run down
    let via = 1
    if (t >= T.closeCut && t < T.tagCut) {
      // ---- lift 3 (close): the doors shut on her offering pink tag 3; the
      // cage drops and comes back up with 'close 0'; she steps out
      via = 3
      const ctk = { text: 'close\n0', ink: INK.navy }
      ctx.stand(ctx.extra('concierge', 3), 'concierge.3', null, { pose: 'idle' })
      if (t <= T.closeDown[1]) {
        hop(ctx, gabby, 3, T.closeDown[0], T.closeDown[1], 'down', { off: GAB_RIDE, facing: Math.PI - 0.3, pose: 'offer', ticket: null, tags: true, tag3, emote: 'neutral', look: null })
      } else if (t <= T.closeUp[1]) {
        hop(ctx, gabby, 3, T.closeUp[0], T.closeUp[1], 'up', { off: GAB_RIDE, facing: Math.PI - 0.3, pose: 'raise', ticket: t > T.closeUp[1] - HOP_DOOR - 0.1 ? null : ctk, tags: true, tag3, emote: 'neutral', look: null })
      } else {
        L3.set(0)
        const end3 = L3.top.clone().add(V(0.7, 0, -1.2))
        ctx.walk(gabby, [inCage(L3, 0), L3.top.clone().add(V(0.15, 0, -0.2)), end3], T.closeOut[0], T.closeOut[1], { keepY: true, face1: faceTo(end3, CAM_L3) - 0.2, pose: { offer: 0.7 }, ticket: null, tags: true, tag3, emote: 'neutral', look: null })
      }
      // the returned ticket as a paper card, so it reads through the bars
      if (t > T.closeUp[1] - HOP_DOOR - 0.1) {
        const h = gabby.point('hand.r')
        ctx.paper('hangup.close.ticket', { at: h.add(V(0, 0.32, 0)), text: 'close\n0', ink: INK.navy, bg: INK.card, w: 0.34, h: 0.23, face: 'cam', roll: 0.08 })
      }
    } else if (t < T.closeCut) {
      // ---- lift 1: up with the telegram, reading it as she steps out
      ctx.stand(ctx.extra('concierge', 1), 'concierge.1', null, { pose: 'idle' })
      const r = ctx.ride(gabby, 1, T.gabRide[0], T.gabRide[1], 'up', { off: GAB_RIDE, facing: Math.PI - 0.3, pose: 'raise', ticket: tele, tags: true, tag3, emote: 'surprised', look: null })
      if (!r) {
        L1.set(0)
        const end1 = L1.top.clone().add(V(0.9, 0, -1.3))
        ctx.walk(gabby, [inCage(L1, 0), L1.top.clone().add(V(0.15, 0, -0.2)), end1], T.gabOut[0], T.gabOut[1], { keepY: true, face1: faceTo(end1, CAM_L1) - 0.2, pose: 'offer', ticket: null, tags: true, tag3, emote: 'surprised', look: null })
        const h = gabby.point('hand.r')
        ctx.paper('hangup.telegram.read', { at: h.add(V(0, 0.16, 0)), text: 'HUP\n→ 1312', ink: INK.red, bg: INK.buff, w: 0.34, h: 0.23, face: 'cam', roll: 0.08 })
      }
    }
    if (t >= T.tagCut) {
      // ---- lift 257 (openat): out of the cage with 'openat 3' and the fresh
      // cream tag 3; then she beams and writes, her ribbon running back
      // along the lane into the lift-1 cage
      via = 257
      L257.set(0)
      ctx.stand(ctx.extra('concierge', 257), 'concierge.257', null, { pose: 'idle' })
      const otk = { text: 'openat\n3', ink: INK.navy }
      const writing = t > at(10, 0.55)
      ctx.walk(gabby, [inCage(L257, 0), L257.top.clone().add(V(0.15, 0, -0.2)), LANE257], T.tagCut - 0.3, T.tagCut + 0.55, {
        keepY: true,
        face1: 2.45,
        pose: writing ? 'write' : 'offer',
        ticket: null,
        tags: true,
        tag3,
        emote: t > at(10, 0.1) ? 'happy' : 'surprised',
        look: t > T.tagCut + 0.45 && t < at(10, 0.4) ? LANE257.clone().add(V(0.35, 0.3, -0.25)) : null,
        lookWeight: 0.7,
      })
      // the openat ticket she came up with, as a paper card so it reads
      if (!writing) {
        const h = gabby.point('hand.r')
        ctx.paper('hangup.openat.ticket', { at: h.add(V(0, 0.16, 0)), text: otk.text, ink: otk.ink, bg: INK.card, w: 0.34, h: 0.23, face: 'cam', roll: 0.08 })
      }
      if (writing) {
        const pen = gabby.point('pen')
        const c = L1.cagePos(0)
        L1.set(0)
        ctx.tape('hangup.diary.lane', [pen, V(pen.x + 0.1, 40.06, pen.z + 0.35), V(pen.x - 0.6, 40.06, -65.3), V(-140, 40.06, -65.3), V(-159.45, 40.06, -65.3), V(-159.55, 40.12, -63.9), c.clone().add(V(0, 0.12, 0.3))], { flow: twos(t) * 0.9, width: 0.2, n: 160, reveal: ctx.u(at(10, 0.55), at(10, 1.15)) })
      }
    }
    // the old string (tag 3 -> turnstile 0 -> the nameless house) slithers
    // away from her as the 'close 0' ticket comes up; the fresh one prints
    // in to the gabby.log house as she steps out of 257 with 'openat 3'
    if (t < T.oldGo[1]) {
      const old = fdPts(ctx, gabby, 0, 'gabby.hidden', via).reverse()
      ctx.string('hangup.fd3.old', old, 1 - E.cubicIn(phase(t, T.oldGo[0], T.oldGo[1])), { color: INK.tag, r: 0.05 })
    }
    if (t >= T.newStr[0]) {
      const pts = fdPts(ctx, gabby, 1, 'gabby.fresh', via)
      ctx.string('hangup.fd3.new', pts, E.cubicIn(phase(t, T.newStr[0], T.newStr[1])), { color: INK.navy, r: 0.05 })
    }
    const lit = ctx.u(T.newStr[1] - 0.05, T.newStr[1] + 0.55, E.inOut)
    city.house('gabby.fresh').set({ lit, plaque: lit > 0.3 ? 'INODE 1835102\n2.0K · gabby\nlinks 1' : 'INODE 1835102\n0 · gabby\nlinks 1' })
  } else {
    city.house('gabby.fresh').set({ lit: 0, plaque: 'INODE 1835102\n0 · gabby\nlinks 1' })
  }

  // tighter key-light shadows round the doorway, and the parlour's gas
  if (t < T.killCut) {
    ctx.shadowAt(V(-160, 40, -121), 9)
    const gas = ctx.prop('hangup.parlourGas', () => new THREE.PointLight('#FFB060', 0, 7, 2))
    gas.position.copy(PARLOUR_GAS)
    gas.intensity = 5
  }

  // ================================================================ the edit
  ctx.edit([
    // b0: inside the parlour, toward the doorway: Gabby at the end of her
    // desk, the three crowded in the door
    // (the lens sits on the open door leaf's plane, x -160.5, so the leaf is
    // edge-on at the jamb; the parlour gas lights Gabby and the desk)
    [at(-1), (k) => drift(mixShot(S([-160.5, 41.3, -128.6], [-159.8, 40.95, -121.0], 44), S([-160.5, 41.28, -128.15], [-159.8, 40.95, -121.0], 44), k.u(0, k.dur)), t, { amp: 0.02 })],
    // b1: the reverse, from the street, low at Gabby's height between Dee and
    // Rota: Gabby bustles into her doorway and chatters up at Dee, who is a
    // dark edge at frame left (her ribbon runs out under the lens). The inside
    // shot holds her first words; the cut comes as she reaches the door.
    [at(1, 0.55), (k) => drift(mixShot(S([-159.47, 41.08, -119.45], [-159.82, 40.9, -121.7], 38), S([-159.52, 41.04, -119.8], [-159.8, 40.92, -121.7], 38), k.u(0, k.dur, E.inOut)), t, { amp: 0.012 })],
    // b2: close on Dee; Odette's ticket at her side (a slow creep in)
    [at(2), (k) => drift(mixShot(S([-160.75, 41.38, -118.85], [-160.72, 41.3, -120.95], 36), S([-160.74, 41.37, -119.15], [-160.72, 41.3, -120.95], 36), k.u(0, k.dur, E.inOut)), t, { amp: 0.015 })],
    // b3: low two-shot at Gabby's height from the street: Dee kneels and points
    [at(3), () => drift(S([-159.4, 40.7, -118.3], [-159.9, 40.85, -121.3], 40), t, { amp: 0.012 })],
    // b3 (cont.): cut on the point: down her street, the ribbon running to lift 1
    [T.street, (k) => drift(mixShot(S([-159.95, 41.3, -120.4], [-159.6, 41.0, -80], 30), S([-159.95, 41.3, -120.4], [-159.6, 40.95, -80], 19), k.u(0.2, k.dur, E.glide)), t, { amp: 0.01 })],
    // b4: close on Rota, the pinwheel drooping
    // (three-quarter from his east, so the pinwheel flopping forward reads
    // in silhouette instead of foreshortened)
    // (a slow creep in over the line and its hold)
    [at(4), (k) => drift(mixShot(S([-156.3, 41.5, -118.95], [-158.3, 41.28, -119.85], 34), S([-156.62, 41.47, -119.1], [-158.3, 41.28, -119.85], 34), k.u(0, k.dur, E.inOut)), t, { amp: 0.015 })],
    // b5: from the street: a slow push on Dee through the whole shot; on
    // "Let's check her status sheet" she forks the grep mini, which runs for
    // the lift past the lens
    [at(5), () => drift(mixShot(S([-157.2, 41.43, -114.6], [-160.1, 40.9, -121.0], 40), S([-157.4, 41.4, -115.2], [-160.1, 40.9, -121.0], 40), ctx.u(at(5), T.rideCut, E.inOut)), t, { amp: 0.03 })],
    // b6: the grep mini rides lift 0 back up with the sheet
    // (cut a second into the line: until the cage has cleared the stations
    // at the foot of the cliff the lens rises through their 'Ring 0' signs and
    // lift 1's plate, which fill the frame for half a second)
    [
      T.rideCut,
      () => {
        const c = L0.cagePos()
        // (near the top it tightens and swings west of the cage: wider,
        // lift 1's cage, held at the top 5.4 m east, filled the right of
        // frame as she arrived)
        const y = lerp(27.5, c.y, 0.9)
        const top = E.inOut(phase(c.y, 30, 39.5))
        return drift(S([c.x + 7.0, y + 2.0, -55.4], [c.x + lerp(2.8, 1.3, top), lerp(y, c.y + 2.9, 0.6), -60.4], lerp(38, 30, top)), t, { amp: 0.03 })
      },
    ],
    // b6 (cont.)-b7: the sheet on Gabby's wall: the slap, the diagram flash,
    // a slow push to the lit bit, then across to the manual page
    [
      T.sheetCut,
      () => {
        // (the wide: the lit diary window with the sheet slapped across it,
        // the mini below, left of centre and clear of the terminal card over
        // the frame's top right)
        const wide = SH([1.6, 0.35, 4.2], [0.62, -0.52, 0], 34)
        const card = SH([-0.04, -0.05, 1.71], [0, -0.03, 0.01])
        const bit = SH([0.24, -0.07, 1.06], [0.3, -0.07, 0.01])
        const both = SH([0.36, -0.02, 1.56], [0.36, -0.02, 0.01])
        // the last creep: in on the lit bit and the manual's SIGHUP lines
        const sighup = SH([0.5, 0.01, 1.08], [0.56, 0, 0.01])
        // the wide holds the slap and the reap; "By default": in to the card
        // as the binary row draws; from "a hang-up" one long slow push to the
        // lit bit, never quite still (the 'caught' tick on "catches", the bit
        // big by "Hang-up was lit"); "Her manual said": out to sheet and
        // page; "reopen her diary": the last creep
        let sp = mixShot(wide, card, ctx.u(T.grepReap[1] - 0.25, T.bit0 - 0.1, E.glide))
        sp = mixShot(sp, bit, ctx.u(T.bit0 + 0.3, T.manual[0] - 0.1, E.inOut))
        sp = mixShot(sp, both, ctx.u(T.manual[0] + 0.1, cue(7, 4, -0.2), E.glide))
        sp = mixShot(sp, sighup, ctx.u(cue(7, 4, -0.2), at(8), E.inOut))
        return drift(sp, t, { amp: 0.008 })
      },
    ],
    // b8: Dee nods; the kill mini forks and runs
    [at(8), () => drift(S([-160.0, 41.4, -117.5], [-160.45, 41.0, -120.95], 38), t, { amp: 0.02 })],
    // b8 (cont.): the lift-62 top: Sudo's glove, the '#'; then down the shaft
    [
      T.killCut,
      () => {
        // the top, high over the cliff from the east-south-east: Sudo leans
        // over the railing, the mini waits in the gate, the brass cage at
        // the left; it creeps in on the glove and the '#', then the mini boards
        const top0 = S([97.5, 44.6, -59.5], [92.5, 40.8, -64.9], 34)
        const top1 = S([96.3, 43.65, -60.9], [92.45, 40.8, -64.95], 32)
        return drift(mixShot(top0, top1, ctx.u(T.killCut, said(8), E.inOut)), t, { amp: 0.01 })
      },
    ],
    // ...and on the stop sting the cage drops and the camera goes down with
    // it, close enough from the east-south-east to see the mini through the
    // bars (it stops going down above the bottom, so the cage settles into
    // frame below it rather than behind the operator)
    [
      T.killRide[0] + 0.3,
      () => {
        const c = L62.cagePos()
        const cy = Math.max(c.y, L62.cagePos(1).y + 2.4)
        return S([c.x + 6.0, cy + 2.3, -58.2], [c.x + 0.5, lerp(c.y, cy, 0.6) + 1.0, -63.2], 38)
      },
    ],
    // b9: the Signal Post: the telegram filed in slot 1312; then, through "like
    // a summons with her name on it", a slow push in on her slot and its plate
    [
      at(9),
      () => {
        const wide = S([93.3, 16.9, -18.4], [92.85, 17.25, -24.6], 38)
        const near = S([93.25, 17.0, -18.9], [92.85, 17.35, -24.6], 38)
        const slot = S([93.25, 17.95, -20.7], [92.85, 18.05, -24.6], 36)
        return drift(mixShot(mixShot(wide, near, ctx.u(at(9), T.file[1], E.inOut)), slot, ctx.u(cue(9, 1, -0.4), cueEnd(9, 1, 0.6), E.inOut)), t, { amp: 0.015 })
      },
    ],
    // b9 (cont.): lift 1's top as Gabby comes up reading it
    [T.liftCut, () => drift(S(CAM_L1.toArray(), [-159.3, 40.82, -64.9], 38), t, { amp: 0.015 })],
    // b9 (cont.): the cut elides the walk to lift 3 (close) and the drop: she
    // has gone down offering pink tag 3; the cage pops back up with 'close
    // 0', and her old pink string slithers away down the shaft
    [T.closeCut, () => drift(S(CAM_L3.toArray(), [-153.95, 40.82, -64.9], 38), t, { amp: 0.015 })],
    // b9-b10: lift 257 (openat): she steps out with 'openat 3'; push in close
    // on her keyring: the fresh cream tag 3 and its string; she beams
    [
      T.tagCut,
      (k) => {
        const out = S([-120.05, 41.3, -69.4], [-121.6, 40.65, -65.2], 38)
        const close = S([-120.2, 40.62, -68.25], [-121.55, 40.32, -66.4], 38)
        // (out of the cage on "opened the new one", then a slow push in as
        // the new string prints away down the lane)
        return drift(mixShot(out, close, k.u(0.4, 2.6, E.inOut)), t, { amp: 0.015 })
      },
    ],
    // b10: the newly lit house under the gabby.log signpost
    [T.houseCut, (k) => drift(mixShot(S([-183.6, 17.7, -4.8], [-179.8, 16.6, -10.6], 40), S([-183.1, 17.5, -5.5], [-179.8, 16.6, -10.6], 40), k.u(0, k.dur)), t, { amp: 0.02 })],
  ])
}

// ---------------------------------------------------------------- helpers
// ctx.ride with shorter door times (the close hop is cut tight)
function hop(ctx, fig, n, t0, t1, dir, o) {
  const t = ctx.s.t
  if (t < t0 || t > t1) return null
  const L = ctx.city.lift(n)
  const u = ctx.liftU(t0, t1, dir, HOP_DOOR)
  L.set(u)
  const { off, ...rest } = o
  ctx.set(fig, { pos: L.cagePos(u).add(V(off[0], 0.1 + off[1], off[2])), ...rest })
  return u
}
function frac6(ctx, f) {
  return ctx.frac(6, f)
}
function lerpA(a, b, u) {
  let d = (b - a) % (Math.PI * 2)
  if (d > Math.PI) d -= Math.PI * 2
  if (d < -Math.PI) d += Math.PI * 2
  return a + d * u
}
// a spot beside a standing point facing `f`: right (+) / forward (+)
function sideOf(p, f, right, fwd) {
  const fw = V(Math.sin(f), 0, Math.cos(f))
  const rt = V(-fw.z, 0, fw.x).multiplyScalar(-1)
  return p.clone().addScaledVector(rt, right).addScaledVector(fw, fwd).setY(40)
}
const q12 = (x) => Math.round(x * 12) / 12

// the points of an fd string: tag -> down lift `via`'s shaft -> turnstile ->
// the house door (the kit's fdString, but as points, so it can run reversed)
function fdPts(ctx, fig, turnstile, house, via) {
  const { city } = ctx
  const a = fig.point('tag3')
  const ts = city.turnstile(turnstile).add(V(0, 1.0, 0))
  const cx = city.lift(via).x + 0.9
  const route = city.route(a, ts, cx)
  const door = city.house(house).door.clone()
  // over Filesystem Row, then down the lane in front of the row of houses,
  // so the string arrives at the front door (not through the roof)
  return [...route, V(ts.x - 6, ts.y + 3.2, ts.z + 9), V(door.x + 2.2, door.y + 5.6, door.z - 3.4), V(door.x + 0.3, door.y + 3.0, door.z + 0.9), door.add(V(0, 1.15, 0.05))]
}

// ---------------------------------------------------------------- slot 1312: its plate, and the Post's notice below it
// (the city paints slot 1312's own plate in brass like the rest; this one is
// Gabby's shop green and gold, so the slot reads as hers, and the notice says
// how the Post works. Enamel, like every plate in the city.)
function makeSlotPatch(ctx) {
  const mk = (w, h, draw) => {
    const W = 512
    const H = Math.round((W * h) / w)
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    draw(c.getContext('2d'), W, H)
    const tex = new THREE.CanvasTexture(c)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4
    const mat = ctx.city.kernelLit(new THREE.MeshToonMaterial({ map: tex, gradientMap: toonRamp() }))
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat)
  }
  // an enamel plate: rounded field, a thin inner line, a darker rim
  const plate = (g, W, H, bg, line, r = 26) => {
    g.fillStyle = '#2a1a10'
    g.fillRect(0, 0, W, H)
    g.fillStyle = bg
    g.beginPath()
    g.roundRect(6, 6, W - 12, H - 12, r)
    g.fill()
    g.strokeStyle = line
    g.lineWidth = 6
    g.beginPath()
    g.roundRect(20, 20, W - 40, H - 40, r * 0.6)
    g.stroke()
  }
  const root = new THREE.Group()
  const label = mk(1.12, 0.46, (g, W, H) => {
    plate(g, W, H, INK.green, INK.gold, 30)
    g.fillStyle = INK.gold
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = `700 ${Math.round(H * 0.6)}px ${FONTS.didot}`
    g.fillText('1312', W / 2, H * 0.54)
  })
  label.position.set(0.04, 18.02 - 17.0, 0.01)
  const notice = mk(1.3, 1.16, (g, W, H) => {
    plate(g, W, H, INK.navy, INK.card, 22)
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = INK.card
    g.font = `700 64px ${FONTS.copper}`
    g.fillText('SIGNALS', W / 2, 92)
    g.fillRect(70, 136, W - 140, 4)
    g.font = `600 50px ${FONTS.gill}`
    g.fillText('filed under the PID,', W / 2, 206)
    g.fillStyle = INK.gold
    g.font = `italic 700 50px ${FONTS.didot}`
    g.fillText('handed over', W / 2, 296)
    g.fillText('on the way back up', W / 2, 356)
    // two brass screw heads
    g.fillStyle = INK.brass
    for (const x of [44, W - 44]) {
      g.beginPath()
      g.arc(x, H / 2, 11, 0, Math.PI * 2)
      g.fill()
    }
  })
  notice.position.set(0.27, 16.98 - 17.0, 0)
  root.add(label, notice)
  return root
}

// ---------------------------------------------------------------- the clerk's library steps (oak, brass treads)
function makeLadder() {
  const oak = toon(INK.oak)
  const dark = toon(INK.oakDark)
  const brass = toon(INK.brass)
  const g = new THREE.Group()
  const box = (w, h, d, x, y, z, m, rx = 0) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m)
    b.position.set(x, y, z)
    b.rotation.x = rx
    g.add(b)
  }
  // two A-frame legs each side, treads on the front, a platform on top
  for (const sx of [-0.32, 0.32]) {
    box(0.07, 1.36, 0.07, sx, 0.62, 0.22, dark, 0.28)
    box(0.07, 1.36, 0.07, sx, 0.62, -0.22, dark, -0.28)
  }
  for (let i = 1; i <= 3; i++) {
    box(0.62, 0.05, 0.12, 0, i * 0.31, 0.38 - i * 0.085, oak)
    box(0.62, 0.015, 0.03, 0, i * 0.31 + 0.03, 0.43 - i * 0.085, brass)
  }
  box(0.72, 0.06, 0.5, 0, LADDER_H - 0.03, 0, oak)
  box(0.74, 0.02, 0.04, 0, LADDER_H + 0.005, 0.24, brass)
  return g
}

// ---------------------------------------------------------------- the status sheet (an index card pinned in the diary window)
function makeSheet() {
  const W = 1024
  const H = Math.round((W * SHEET.h) / SHEET.w)
  const cv = document.createElement('canvas')
  cv.width = W
  cv.height = H
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(SHEET.w, SHEET.h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, side: THREE.DoubleSide }))
  mesh.renderOrder = 3
  const root = new THREE.Group()
  root.add(mesh)
  let key = ''
  return {
    root,
    draw(p1, p2, p3) {
      const k = `${p1}|${p2}|${p3}`
      if (k === key) return
      key = k
      drawSheet(cv.getContext('2d'), W, H, p1, p2, p3)
      tex.needsUpdate = true
    },
  }
}

function drawSheet(g, W, H, p1, p2, p3) {
  const mono = (px, w = 700) => `${w} ${px}px ${FONTS.mono}`
  g.fillStyle = INK.card
  g.fillRect(0, 0, W, H)
  // a faint red rule like an index card
  g.strokeStyle = 'rgba(179,22,28,0.45)'
  g.lineWidth = 3
  g.beginPath()
  g.moveTo(30, 132)
  g.lineTo(W - 30, 132)
  g.stroke()
  g.strokeStyle = INK.navy
  g.lineWidth = 8
  g.strokeRect(5, 5, W - 10, H - 10)
  // the brass drawing pin
  g.fillStyle = INK.brass
  g.beginPath()
  g.arc(W / 2, 46, 22, 0, Math.PI * 2)
  g.fill()
  g.strokeStyle = '#5a3a12'
  g.lineWidth = 4
  g.stroke()
  // heading and the line
  g.textBaseline = 'middle'
  g.fillStyle = INK.navyLight
  g.font = mono(34)
  g.textAlign = 'left'
  g.fillText('/proc/1312/status', 44, 100)
  g.fillStyle = INK.navy
  g.font = mono(54, 800)
  const line = 'SigCgt: 0000000000004001'
  const x0 = 44
  g.fillText(line, x0, 196)
  const cw = g.measureText('0').width
  // the red circle round 4001 (already stroked on the card)
  const cx = x0 + cw * (line.length - 2)
  g.strokeStyle = INK.red
  g.lineWidth = 6
  g.beginPath()
  g.ellipse(cx, 198, cw * 2.55, 40, -0.04, 0.2, Math.PI * 2 + 0.05)
  g.stroke()
  if (p1 <= 0) return
  // the diagram flash: 4001 hex -> the low sixteen bits
  const bits = '0100000000000001'
  const bw = 52
  const bx0 = W - 44 - bw * 16 - 3 * 14
  const by = 330
  g.font = mono(30)
  g.fillStyle = INK.navyLight
  g.textAlign = 'left'
  g.globalAlpha = Math.min(1, p1 * 3)
  g.fillText('hex 4001 =', 44, 262)
  g.globalAlpha = 1
  const n = Math.round(p1 * 16)
  for (let i = 0; i < n; i++) {
    const bit = 15 - i
    const x = bx0 + i * bw + Math.floor(i / 4) * 14
    const on = bits[i] === '1'
    let ink = INK.navy
    if (bit === 0 && p2 > 0) {
      // bit 0 lights like a gas mantle: an amber cell, the digit in navy
      g.fillStyle = '#F2B24A'
      g.globalAlpha = p2
      g.fillRect(x - 3, by - 38, bw - 4, 76)
      g.strokeStyle = INK.navy
      g.lineWidth = 4
      g.strokeRect(x - 3, by - 38, bw - 4, 76)
      g.globalAlpha = 1
    } else if (bit === 14) ink = INK.navyLight
    else if (!on) ink = 'rgba(27,42,74,0.55)'
    g.fillStyle = ink
    g.font = mono(58, 800)
    g.textAlign = 'center'
    g.fillText(bits[i], x + bw / 2 - 2, by)
  }
  // bit labels
  if (n >= 16) {
    g.font = mono(30, 700)
    g.textAlign = 'center'
    const xb = (bit) => bx0 + (15 - bit) * bw + Math.floor((15 - bit) / 4) * 14 + bw / 2 - 2
    g.fillStyle = INK.navyLight
    g.fillText('bit 14', xb(14), by + 66)
    g.fillText('15 = TERM', xb(14), by + 100)
    if (p2 > 0) {
      g.globalAlpha = p2
      g.fillStyle = INK.navy
      g.font = mono(34, 800)
      g.textAlign = 'right'
      g.fillText('bit 0', xb(0) + 24, by + 68)
      g.fillText('1 = HUP', xb(0) + 24, by + 104)
      g.globalAlpha = 1
    }
    if (p3 > 0) {
      // the hand-lettered tick: caught
      g.save()
      g.globalAlpha = p3
      g.translate(W - 250, 262)
      g.rotate(-0.08)
      g.strokeStyle = INK.red
      g.lineWidth = 7
      g.beginPath()
      g.moveTo(-150, -6)
      g.lineTo(-136, 10)
      g.lineTo(-112, -22)
      g.stroke()
      g.fillStyle = INK.red
      g.font = `italic 800 40px ${FONTS.didot}`
      g.textAlign = 'left'
      g.fillText('caught', -100, 0)
      g.restore()
    }
  }
}

function makeManual() {
  const tex = cachedText('hangup.manual.cw', () => {
    const W = 768
    const H = 768
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const g = c.getContext('2d')
    g.fillStyle = INK.card
    g.fillRect(0, 0, W, H)
    g.strokeStyle = INK.navy
    g.lineWidth = 7
    g.strokeRect(4, 4, W - 8, H - 8)
    const mono = (px, w = 700) => `${w} ${px}px ${FONTS.mono}`
    g.fillStyle = INK.navy
    g.textBaseline = 'middle'
    g.font = mono(34)
    g.textAlign = 'left'
    g.fillText('GABBYD(8)', 36, 60)
    g.textAlign = 'right'
    g.fillText('GABBYD(8)', W - 36, 60)
    g.textAlign = 'left'
    g.font = mono(46, 800)
    g.fillText('SIGNALS', 36, 170)
    g.font = mono(40, 800)
    g.fillText('SIGHUP', 70, 270)
    g.font = mono(36)
    g.fillText('close the log,', 110, 330)
    g.fillText('reopen it by name', 110, 380)
    g.strokeStyle = INK.red
    g.lineWidth = 6
    g.beginPath()
    g.moveTo(104, 412)
    g.lineTo(520, 406)
    g.stroke()
    g.fillStyle = INK.navyLight
    g.font = mono(40, 800)
    g.fillText('SIGTERM', 70, 500)
    g.font = mono(36)
    g.fillText('exit cleanly', 110, 560)
    // fold shadow by the hinge
    g.fillStyle = 'rgba(27,42,74,0.12)'
    g.fillRect(0, 0, 26, H)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 4
    return t
  })
  const geo = new THREE.PlaneGeometry(MANUAL.w, MANUAL.h)
  geo.translate(MANUAL.w / 2, 0, 0)
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, side: THREE.DoubleSide }))
  mesh.renderOrder = 3
  const root = new THREE.Group()
  root.add(mesh)
  return { root }
}
