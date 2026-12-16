// The kernel ring buffer: a cream paper band round the Clock Tower drum (the
// printk log that dmesg reads). A prop, not a speaker: it prints what a real
// kernel would have logged that day on this machine, one dmesg line at a time,
// stamped with seconds since boot on the story clock (src/data/clock.js; boot
// was 09:36 the day before, so midnight is [51840.xxxxxx]).
//
// The log is one long tape: the boot records (with the lines any card quotes,
// e.g. '[    1.214503] nvme nvme0: ...'), then a handful of lines per scene.
// The band holds C characters, so a character lands in slot (index mod C) and
// the newest text overwrites the oldest. The band turns so the print head (the
// newest character) sits a little right of the drum's south face, toward the
// camera.
//
// What it logs never contradicts the case: no I/O errors, no EXT4-fs errors,
// and no 'nvme nvme0' line after boot (books' dmesg card greps for exactly
// those and finds only the two boot lines). Just a quiet machine: multicast
// the firewall drops, perf throttling its sample rate, and the audit trail of
// every sudo Dee runs (cmd= is the command in hex, as sudo logs it).
//
// Per frame, update(state): each scene's first line prints as the scene opens
// (so every scene shows its own recent line), the rest print in the scene's
// long silences (a lead, a hold, a tail: one every ~7 s), or failing those at
// line starts. A pure function of state; the schedule is memoised per scene.
//
// API for the director (unchanged): ringBuffer.set(text, u) prints a tape line
// (or an unscripted one after the tape) to fraction u; ringBuffer.show(text,
// { highlight }) parks the band in read mode on an old record (dmesg reads, it
// doesn't write); ringBuffer.boot (the card-quoted boot records, { text });
// ringBuffer.lines; lineAt(si, bi); front.
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { C as CC, surfMat } from './kit.js'
import { FONTS, enamel, cyl, hash } from './tex.js'
import { Parts, fitMat } from './signs.fit.js'
import { CLOCKS } from '../../data/clock.js'

const R = 6.2
const H = 1.4
const C = 92 // characters round the band
const CW = 4096
const CH = 160
// a line in red only if it is genuinely an error (none on this tape)
const ERRLINE = /\b(error|errors|fail|failed|failure|ENOSPC|EIO)\b/i
const SEP = '    '

const UP0 = 51840 // seconds since boot at 00:00 on the story's day
const BOOT_EPOCH = 1797240960 // 2026-12-14 09:36:00 UTC: audit(<epoch>) stamps agree with uptime
const CPS = 24 // the print head's typing speed, characters per second
const QUIET = 1.8 // a silence at least this long gets a print
const EVERY = 7 // ...and one more per this many seconds of it

const frac = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}
const stamp = (up) => {
  const s = Math.floor(up)
  const us = Math.floor((up - s) * 1e6)
  return `[${String(s).padStart(5, ' ')}.${String(us).padStart(6, '0')}]`
}
const hex = (s) => [...s].map((c) => c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')).join('')
// sudo hex-encodes a command with spaces or quotes in it, and quotes one without
const cmdField = (c) => (/[\s"]/.test(c) ? hex(c) : `"${c}"`)

// --- the lines a quiet Ubuntu box logs (formats as the kernel prints them)
const MAC_ME = 'a4:83:e7:2d:91:0c'
const LOG = {
  igmp: () => `[UFW BLOCK] IN=wlp2s0 OUT= MAC=01:00:5e:00:00:01:3c:84:6a:5e:21:b0:08:00 SRC=192.168.1.1 DST=224.0.0.1 LEN=36 TOS=0x00 PREC=0xC0 TTL=1 ID=0 DF PROTO=2`,
  spotify: (id) => `[UFW BLOCK] IN=wlp2s0 OUT= MAC=ff:ff:ff:ff:ff:ff:b8:27:eb:4c:1a:02:08:00 SRC=192.168.1.37 DST=192.168.1.255 LEN=72 TOS=0x00 PREC=0x00 TTL=64 ID=${id} DF PROTO=UDP SPT=57621 DPT=57621 LEN=52`,
  perf: (a, b, rate) => `perf: interrupt took too long (${a} > ${b}), lowering kernel.perf_event_max_sample_rate to ${rate}`,
  hrtimer: (ns) => `hrtimer: interrupt took ${ns} ns`,
  suppressed: (n) => `kauditd_printk_skb: ${n} callbacks suppressed`,
  // USER_CMD from sudo, run by juno (uid 1000) on pts/0
  sudo: (cmd, pid) => (e) => `audit: type=1123 audit(${e}): pid=${pid} uid=1000 auid=1000 ses=3 subj=unconfined msg='cwd="/home/juno" cmd=${cmdField(cmd)} terminal=pts/0 res=success'`,
}

// each scene's log: [seconds after the scene's wall-clock start, line]
const SCENE_LOG = {
  cold_open: [
    [0.43, LOG.igmp()],
    [6.2, LOG.perf(2504, 2500, 79750)],
    [13.7, LOG.spotify(37112)],
    [21.9, LOG.suppressed(6)],
    [29.4, LOG.hrtimer(3172)],
    [38.0, LOG.perf(3131, 3130, 63750)],
    [47.5, LOG.igmp()],
    [58.1, LOG.spotify(38320)],
  ],
  failed_save: [
    [0.8, LOG.igmp()],
    [12.6, LOG.perf(3916, 3913, 51000)],
    [24.0, LOG.spotify(4417)],
  ],
  books: [
    [0.6, LOG.suppressed(4)],
    [9.3, LOG.sudo('du -xsh /', 20817)],
    [28.1, LOG.sudo('dmesg', 20846)],
    [36.4, LOG.igmp()],
  ],
  janitor: [
    [1.1, LOG.spotify(5203)],
    [20.5, LOG.igmp()],
    [41.7, LOG.perf(4897, 4895, 40750)],
  ],
  not_its_name: [
    [0.9, LOG.igmp()],
    [15.2, LOG.spotify(6611)],
  ],
  newsstand: [
    [0.4, LOG.suppressed(2)],
    [14.8, LOG.sudo('ls /proc/1312/fd', 21470)],
    [18.2, LOG.sudo('readlink /proc/1312/fd/3', 21473)],
    [31.6, LOG.sudo('stat -L -c %i: %s bytes, %h links /proc/1312/fd/3', 21481)],
  ],
  hangup: [
    [0.7, LOG.igmp()],
    [37.5, LOG.sudo('kill -HUP 1312', 21952)],
    [44.2, LOG.spotify(9150)],
  ],
  house_down: [
    [1.2, LOG.spotify(9874)],
    [12.0, LOG.igmp()],
  ],
  tag: [
    [0.5, LOG.igmp()],
    [9.8, LOG.spotify(22406)],
    [21.3, LOG.perf(6129, 6118, 32500)],
    [33.0, LOG.igmp()],
    [44.6, LOG.spotify(23977)],
  ],
}
const SCENE_LOG_ANY = [
  [0.6, LOG.igmp()],
  [14.0, LOG.spotify(31007)],
]

// the boot records on the tape before everything else
const ROOT_UUID = '6f1c0d2a-93b4-4e0e-8a51-2d7c1e9b4f30'
const BOOT_LOG = [
  '[    0.000000] Command line: BOOT_IMAGE=/boot/vmlinuz-6.8.0-49-generic root=UUID=' + ROOT_UUID + ' ro quiet splash',
  '[    1.214503] nvme nvme0: pci function 0000:01:00.0',
  '[    1.230118] nvme nvme0: 8/0/0 default/read/poll queues',
  '[    1.236774]  nvme0n1: p1 p2',
  `[    3.402196] EXT4-fs (nvme0n1p2): mounted filesystem ${ROOT_UUID} ro with ordered data mode. Quota mode: none.`,
  `[    4.118230] EXT4-fs (nvme0n1p2): re-mounted ${ROOT_UUID} r/w. Quota mode: none.`,
  '[    5.906448] systemd-journald[312]: Received client request to flush runtime journal.',
]
const STAMPED = /^\[\s*(\d+\.\d+)\]\s?(.*)$/

export function buildRing(root, script, A) {
  // --- the boot records: the defaults plus any a card quotes (the card's
  // version wins), in time order. ring.boot is the card-quoted ones: what
  // books' dmesg grep finds, and show() parks on.
  const recs = new Map() // message -> { up, text }
  for (const ln of BOOT_LOG) {
    const m = ln.match(STAMPED)
    recs.set(m[2].trim(), { up: Number(m[1]), text: ln })
  }
  const quoted = []
  script.scenes.forEach((sc) =>
    sc.beats.forEach((b) => {
      for (const ln of (b.card && b.card.lines) || []) {
        const m = typeof ln === 'string' && ln.trim().match(STAMPED)
        if (!m) continue
        const msg = m[2].trim()
        const rec = { up: Number(m[1]), text: ln.trim() }
        recs.set(msg, rec)
        if (!quoted.some((x) => x.text === rec.text)) quoted.push(rec)
      }
    }),
  )
  const bootRecs = [...recs.values()].sort((a, b) => a.up - b.up)
  // nothing quoted: the grep's two nvme lines
  const boot = quoted.length ? quoted : bootRecs.filter((r) => /nvme nvme0:/.test(r.text))

  // --- each scene's lines, stamped on the story clock
  let serial = 1187
  const lines = [] // { si, k, text, start, end }
  const byScene = script.scenes.map((sc, si) => {
    const [h, m] = CLOCKS[sc.id] || [10 + si * 0.25, 0]
    const base = UP0 + h * 3600 + m * 60
    const log = SCENE_LOG[sc.id] || SCENE_LOG_ANY
    return log.map(([at, ln], k) => {
      const up = base + Math.floor(at) + frac(si * 31 + k * 7.7 + at)
      let body = ln
      if (typeof ln === 'function') {
        serial += 1 + Math.floor(frac(si + k * 3.1) * 9)
        body = ln(`${(BOOT_EPOCH + up).toFixed(3)}:${serial}`)
      }
      const l = { si, k, text: `${stamp(up)} ${body}` }
      lines.push(l)
      return l
    })
  })

  let tape = ''
  for (const l of [...bootRecs, ...lines]) {
    l.start = tape.length
    tape += l.text
    l.end = tape.length
    tape += SEP
  }
  for (const b of boot) {
    const r = bootRecs.find((x) => x.text === b.text) || bootRecs.find((x) => x.text.endsWith(b.text.replace(STAMPED, '$2').trim()))
    if (r) Object.assign(b, { start: r.start, end: r.end })
  }

  // --- what prints in which ink: the timestamp brown, the message black; a
  // genuine error line red (none on this tape: the log never contradicts the case)
  const STAMP = new Uint8Array(tape.length)
  const ERR = new Uint8Array(tape.length)
  for (const l of [...bootRecs, ...lines]) {
    const k = l.text[0] === '[' ? l.text.indexOf(']') + 1 : 0
    STAMP.fill(1, l.start, l.start + k)
    if (ERRLINE.test(l.text)) ERR.fill(1, l.start + k, l.end)
  }
  let extra = null // an unscripted line printed after the tape (set())
  const inkOf = (j) => {
    if (j < tape.length) return STAMP[j] ? 1 : ERR[j] ? 2 : 0
    if (!extra) return 0
    return j - tape.length < extra.stampEnd ? 1 : extra.err ? 2 : 0
  }

  // --- the paper: a till-roll cream with fibres, printed edge rules and the
  // feed perforations, made once; each repaint lays the type over it
  const cw = CW / C
  const base = document.createElement('canvas')
  base.width = CW
  base.height = CH
  {
    const b = base.getContext('2d')
    b.fillStyle = '#E4D6AE'
    b.fillRect(0, 0, CW, CH)
    // the roll was not all one sheet: long, soft changes of tone
    for (let i = 0; i < 30; i++) {
      b.fillStyle = `rgba(150,110,60,${0.025 + hash(i * 1.3) * 0.05})`
      b.fillRect(hash(i * 3.7) * CW, 0, 80 + hash(i * 5.1) * 320, CH)
    }
    for (let i = 0; i < 1800; i++) {
      b.fillStyle = `rgba(110,80,45,${hash(i * 3.3) * 0.09})`
      b.fillRect(hash(i) * CW, hash(i * 7.7) * CH, 2 + hash(i * 1.9) * 7, 1 + hash(i * 2.9) * 2)
    }
    b.fillStyle = '#A88E62'
    b.fillRect(0, 0, CW, 5)
    b.fillRect(0, CH - 5, CW, 5)
    b.fillStyle = 'rgba(122,90,42,0.45)'
    b.fillRect(0, 21, CW, 2)
    b.fillRect(0, CH - 23, CW, 2)
    b.fillStyle = 'rgba(40,30,22,0.55)'
    for (let s = 0; s < C * 2; s++) {
      b.beginPath()
      b.arc((s + 0.5) * (cw / 2), 13, 3.2, 0, Math.PI * 2)
      b.fill()
    }
  }
  const cv = document.createElement('canvas')
  cv.width = CW
  cv.height = CH
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 16
  tex.wrapS = THREE.RepeatWrapping
  const grp = new THREE.Group()
  grp.position.set(40, 26, -38)
  root.add(grp)

  // the print head sits HEAD right of the drum's south face, centred on the
  // next character's slot (its yoke rods frame the cursor); its inspection
  // lamp hangs over the freshest text and lights the band there
  const HEAD = 0.32 // radians right of the south face
  const TH = HEAD + 0.012
  const polar = (a, r, y) => new THREE.Vector3(40 + Math.sin(a) * r, 26 + y, -38 + Math.cos(a) * r)
  const lampAt = polar(TH - 0.05, R + 0.78, 0.92)

  const bandMat = surfMat({ kernel: true, map: tex, emissiveMap: tex, emissive: '#ffffff', emissiveI: 0.16, rough: 0.86, env: 0.12, vertexColors: false })
  {
    const prev = bandMat.onBeforeCompile
    bandMat.onBeforeCompile = (sh, r) => {
      prev(sh, r)
      sh.uniforms.uHeadLamp = { value: lampAt }
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uHeadLamp;')
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
           float hd = distance(vCW, uHeadLamp);
           totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.7, 0.4) * 1.25 * exp(-hd * hd / 2.6);`,
        )
    }
    const k0 = bandMat.customProgramCacheKey()
    bandMat.customProgramCacheKey = () => `${k0}|band`
  }
  const band = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 192, 1, true), bandMat)
  band.name = 'ring-buffer'
  grp.add(band)

  // --- the fittings: brass guide rails and their brackets, the print head,
  // the lamp arm: one mesh
  const F = new Parts()
  const at = (a, r, y, w = 0) => new THREE.Matrix4().compose(polar(a, r, y), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a + w), new THREE.Vector3(1, 1, 1))
  const ctr = (y) => new THREE.Matrix4().makeTranslation(40, 26 + y, -38)
  // the guide rails: half-round brass (they catch the head lamp), on iron brackets
  for (const sy of [-1, 1]) {
    F.add(new THREE.TorusGeometry(R + 0.03, 0.04, 10, 192).rotateX(Math.PI / 2), 'brass', ctr(sy * (H / 2 + 0.035)))
    for (let k = 0; k < 16; k++) F.add(new THREE.BoxGeometry(0.07, 0.07, 0.28), 'iron', at((k / 16) * Math.PI * 2 + 0.1, R - 0.1, sy * (H / 2 + 0.035)))
  }
  // the head, a cast-iron carriage, in its own frame (x along the tape, y up,
  // z out from the drum): rounded housings above and below the tape with
  // flanged end caps and brass bosses, a brass platen roller at each edge of
  // the tape, a yoke of collared brass rods, the type bar, and the ribbon
  // spools on the upper housing's face
  const along = (r, len, seg = 16) => cyl(r, r, len, seg).rotateZ(Math.PI / 2) // a cylinder along x
  const facing = (r, len, seg = 16) => cyl(r, r, len, seg).rotateX(Math.PI / 2) // a disc facing the street
  const hd = (x, y, z, geo, sw) => F.add(geo.translate(x, y, z), sw, at(TH, R, 0))
  const HR = 0.2 // housing radius
  const HZ = 0.27 // housing axis, out from the tape
  for (const sy of [-1, 1]) {
    const y = sy * 1.06
    hd(0, y, HZ, along(HR, 0.64, 20), 'iron')
    hd(0, y, HZ, along(HR + 0.012, 0.05, 20), 'brass') // a band round its middle
    for (const sx of [-1, 1]) {
      hd(sx * 0.34, y, HZ, along(HR + 0.035, 0.05, 20), 'iron') // flanges
      hd(sx * 0.385, y, HZ, along(0.12, 0.05, 16), 'brass') // bosses
      hd(sx * 0.42, y, HZ, along(0.045, 0.04, 10), 'iron')
    }
    // the platen: a brass roller across the tape's edge, its axle in iron links
    // (between the yoke rods, its axle in them)
    hd(0, sy * 0.6, 0.055, along(0.05, 0.42, 14), 'brass')
    for (const sx of [-1, 1]) hd(sx * 0.225, sy * 0.6, 0.08, along(0.03, 0.04, 8).rotateY(Math.PI / 2), 'iron')
  }
  // the yoke: two collared brass rods, housing to housing, either side of the
  // slot being typed (a slot is 0.42 m: they clear the glyphs)
  for (const sx of [-1, 1]) {
    hd(sx * 0.235, 0, 0.11, cyl(0.04, 0.04, 1.72, 12), 'brass')
    for (const y of [-0.86, -0.6, 0.6, 0.86]) hd(sx * 0.235, y, 0.11, cyl(0.06, 0.06, 0.05, 12), 'brass')
  }
  // the type bar: a brass arm down out of the housing, parked just above the line
  hd(0, 0.62, 0.12, cyl(0.022, 0.022, 0.42, 8), 'brass')
  hd(0, 0.38, 0.09, new THREE.BoxGeometry(0.08, 0.08, 0.08), 'brass')
  // the ribbon spools, facing the street on the upper housing, the ribbon between
  for (const sx of [-1, 1]) {
    hd(sx * 0.17, 1.06, HZ + HR + 0.02, facing(0.1, 0.05, 20), 'brass')
    hd(sx * 0.17, 1.06, HZ + HR + 0.05, facing(0.06, 0.03, 16), 'rubber')
    hd(sx * 0.17, 1.06, HZ + HR + 0.07, facing(0.025, 0.05, 10), 'iron')
  }
  hd(0, 1.06 - 0.06, HZ + HR + 0.05, new THREE.BoxGeometry(0.34, 0.035, 0.01), 'rubber')
  // the inspection lamp: an arm out of the upper housing, a brass hood over the globe
  {
    const a = polar(TH - 0.02, R + 0.45, 1.12)
    const b = lampAt.clone().add(new THREE.Vector3(0, 0.22, 0))
    const d = b.clone().sub(a)
    const m = new THREE.Matrix4().compose(a.clone().lerp(b, 0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), new THREE.Vector3(1, 1, 1))
    F.add(cyl(0.022, 0.022, d.length(), 6), 'iron', m)
    F.add(new THREE.ConeGeometry(0.17, 0.14, 16, 1, true), 'brass', new THREE.Matrix4().makeTranslation(lampAt.x, lampAt.y + 0.14, lampAt.z))
    F.add(cyl(0.03, 0.03, 0.1, 6), 'brass', new THREE.Matrix4().makeTranslation(lampAt.x, lampAt.y + 0.25, lampAt.z))
  }
  const fit = new THREE.Mesh(F.merge(), fitMat({ kernel: true, env: 1.2 }))
  fit.name = 'ring-buffer:fittings'
  fit.matrixAutoUpdate = false
  root.add(fit)
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.6, 0.7) }))
  globe.position.copy(lampAt)
  globe.name = 'ring-buffer:lamp'
  root.add(globe)

  // --- the enamel: KERNEL RING BUFFER curved on the drum under the tape (left
  // of the south face, clear of the head), and 'printk' on the head's housing
  {
    const pc = document.createElement('canvas')
    pc.width = 1024
    pc.height = 512
    const g = pc.getContext('2d')
    g.fillStyle = '#121214'
    g.fillRect(0, 0, 1024, 512)
    const AH = 176
    enamel(g, 1024, AH, [{ t: 'KERNEL RING BUFFER', f: FONTS.copper }, { t: 'printk writes  ·  dmesg reads', f: FONTS.gill, w: '600' }], { bg: CC.enamelNavy, fg: CC.cream, sizes: [62, 48] })
    g.save()
    g.translate(0, 256)
    enamel(g, 512, 200, [{ t: 'printk', f: FONTS.type }], { bg: CC.enamelGreen, fg: CC.cream, sizes: [92] })
    g.restore()
    const ptex = new THREE.CanvasTexture(pc)
    ptex.colorSpace = THREE.SRGBColorSpace
    ptex.anisotropy = 16
    const remap = (geo, u0, v0, u1, v1) => {
      const g2 = geo.toNonIndexed()
      const uv = g2.attributes.uv
      for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * (v1 - v0))
      return g2
    }
    // the curved plate: its top a hand under the lower rail
    const PW = 0.75 // radians
    const PH = 0.78
    const a = remap(new THREE.CylinderGeometry(6.03, 6.03, PH, 36, 1, true, -0.3 - PW / 2, PW), 0, 1 - AH / 512, 1, 1).applyMatrix4(ctr(-H / 2 - 0.16 - PH / 2))
    // 'printk' on the lower housing's face
    const bq = remap(new THREE.PlaneGeometry(0.5, 0.2), 0, 1 - 456 / 512, 0.5, 1 - 256 / 512).applyMatrix4(at(TH, R + 0.27 + 0.232, -1.06))
    const pm = surfMat({ kernel: true, map: ptex, emissiveMap: ptex, emissive: '#ffffff', emissiveI: 0.2, rough: 0.36, metal: 0.05, env: 0.5, vertexColors: false })
    const plates = new THREE.Mesh(mergeGeometries([a, bq], false), pm)
    plates.name = 'ring-buffer:plates'
    plates.matrixAutoUpdate = false
    root.add(plates)
  }

  let drawnKey = ''
  const g = cv.getContext('2d')
  const FONT_PX = Math.round(cw * 1.34)
  // p: the newest character's tape index; cur: the line being (or last)
  // printed, in full ink (older text has faded); cursor: the ribbon's mark
  // after the newest character; marks: [[j0, j1], ...] tape ranges
  // underlined in gilt (read mode: no cursor, nothing fresh)
  // In print mode the GAP slots ahead of the head are blank paper (the print
  // head is about to overwrite them: the oldest text starts after the tear
  // rule), so the newest and the oldest runs never touch.
  const GAP = 3
  function draw(p, cur, src, { marks = null, cursor = true } = {}) {
    const key = `${p}|${cur ? cur.start : -1}|${src.length}|${marks ? marks.join(';') : ''}|${cursor}`
    if (key === drawnKey) return
    drawnKey = key
    g.drawImage(base, 0, 0)
    g.font = `600 ${FONT_PX}px ${FONTS.type}`
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const s0 = (((p + 1) % C) + C) % C // the next character's slot
    for (let s = 0; s < C; s++) {
      if (!marks && (((s - s0) % C) + C) % C < GAP) continue
      const j = p - ((((p - s) % C) + C) % C)
      if (j < 0 || j >= src.length) continue
      const marked = marks && marks.some(([a, b]) => j >= a && j < b)
      if (marked) {
        g.fillStyle = 'rgba(232,186,88,0.32)'
        g.fillRect(s * cw - 1, 26, cw + 2, CH - 52)
        g.fillStyle = '#A8721E'
        g.fillRect(s * cw - 1, CH - 36, cw + 2, 7)
      }
      const ch = src[j]
      if (ch === ' ') continue
      const fresh = (cur && j >= cur.start) || marked
      const ink = inkOf(j)
      g.fillStyle = ink === 1 ? '#7A5A2A' : ink === 2 ? CC.redText : '#1E1610'
      // a typewriter's unevenness: each strike a hair off level and in weight
      g.globalAlpha = (fresh ? 1 : 0.5) * (0.82 + 0.18 * hash(j * 1.7))
      const x = (s + 0.5) * cw
      const y = CH / 2 + 3 + (hash(j * 2.3) - 0.5) * 3
      g.fillText(ch, x, y)
      // a slashed zero: American Typewriter's 0 is its O
      if (ch === '0') {
        g.strokeStyle = g.fillStyle
        g.lineWidth = cw * 0.09
        g.beginPath()
        g.moveTo(x - 0.2 * cw, y + 0.3 * cw)
        g.lineTo(x + 0.2 * cw, y - 0.3 * cw)
        g.stroke()
      }
    }
    g.globalAlpha = 1
    if (!marks) {
      // the tear: a dashed perforation down the tape where the oldest lines resume
      const xt = (((s0 + GAP - 0.3) * cw) % CW + CW) % CW
      g.fillStyle = 'rgba(110,74,34,0.8)'
      for (let y = 28; y < CH - 28; y += 11) g.fillRect(xt - 1.5, y, 3, 6)
      // the ribbon's mark: an inked underscore under the next character
      if (cursor) {
        g.fillStyle = 'rgba(30,22,16,0.9)'
        g.fillRect(s0 * cw + 7, CH / 2 + 3 + cw * 0.58, cw - 14, 4)
      }
    }
    tex.needsUpdate = true
  }
  const turnTo = (pf) => {
    grp.rotation.y = HEAD - (2 * Math.PI * (pf + 0.5)) / C
  }
  // print up to character pf (fractional) of the tape, cur the line in hand
  function printTo(pf, cur, { cursor = true, src = tape } = {}) {
    turnTo(pf)
    draw(Math.max(0, Math.ceil(pf) - 1), cur, src, { cursor })
  }

  // --- when each of a scene's lines prints: [{ l, t0, d }]
  const plans = new Map()
  function plan(sc, total) {
    const key = `${sc.index}:${sc.t0}:${sc.t1}`
    if (plans.has(key)) return plans.get(key)
    const mine = byScene[sc.index] || []
    const beats = sc.beats || []
    const last = sc.index === script.scenes.length - 1
    const end = last && total ? Math.max(sc.t1, total) : sc.t1
    const out = []
    // the scene's first line, as it opens
    const open = sc.t0 + 0.3
    // slots: the long silences, then (if lines are left) line starts
    const slots = []
    const quiet = []
    if (beats.length) quiet.push([sc.t0, beats[0].t0])
    beats.forEach((b, i) => quiet.push([b.t0 + (b.speech ?? b.t1 - b.t0), i + 1 < beats.length ? beats[i + 1].t0 : end]))
    if (!beats.length) quiet.push([sc.t0, end])
    for (const [a, b] of quiet) {
      if (b - a < QUIET) continue
      for (let s = a + 0.4; s + 0.8 <= b - 0.2; s += EVERY) if (s > open + 3) slots.push([s])
    }
    if (slots.length < mine.length - 1) {
      for (const b of beats.slice(1)) {
        if (slots.length >= mine.length - 1) break
        const s = b.t0 + 0.2
        if (s > open + 3 && slots.every(([x]) => Math.abs(x - s) > 4)) slots.push([s])
      }
    }
    slots.sort((a, b) => a[0] - b[0])
    const starts = [open, ...slots.map(([s]) => s)]
    mine.forEach((l, k) => {
      if (starts[k] == null) return
      // at the head's pace, but done before the next print (a print may run
      // on under the next line: the band keeps its own time)
      const room = Math.min(6, (starts[k + 1] ?? end) - starts[k] - 0.3)
      out.push({ l, t0: starts[k], d: Math.max(0.8, Math.min(l.text.length / CPS, room)) })
    })
    plans.set(key, out)
    return out
  }

  // the tape position at the end of everything before scene si
  const before = (si) => {
    let e = bootRecs.length ? bootRecs[bootRecs.length - 1].end : 0
    for (const l of lines) if (l.si < si) e = l.end
    return e
  }

  let cur = null
  const ring = {
    lines,
    tape,
    now: null, // after update(): { line, u } the line in hand (debug, tools)
    // per frame, from city.update: the scene's log as it prints
    update(state) {
      const sc = state.scene
      if (!sc) return
      const t = state.t
      let done = null
      let printing = null
      for (const p of plan(sc, state.total)) {
        if (t >= p.t0 + p.d) done = p
        else if (t >= p.t0) printing = p
      }
      if (printing) {
        cur = printing.l
        const u = (t - printing.t0) / printing.d
        ring.now = { line: cur, u }
        printTo(cur.start + u * (cur.end - cur.start), cur)
        return
      }
      // idle: the newest line in ink, the cursor blinking (about 1 Hz)
      cur = done ? done.l : null
      ring.now = { line: cur, u: cur ? 1 : 0 }
      const blink = Math.floor(t * 2.2) % 2 === 0
      printTo(cur ? cur.end : before(sc.index), cur, { cursor: blink })
    },
    // print a line (one on the tape, else an unscripted one after it) to
    // fraction u
    set(text, u = 1) {
      u = Math.max(0, Math.min(1, u))
      let l = null
      if (text != null) {
        const t = String(text).trim()
        l = lines.find((x) => x.text === t) || bootRecs.find((x) => x.text === t) || lines.find((x) => x.text.startsWith(t.slice(0, 24)))
        if (!l) l = { start: tape.length, end: tape.length + t.length, text: t, extra: true }
      }
      cur = l
      extra = l && l.extra ? { stampEnd: l.text[0] === '[' ? l.text.indexOf(']') + 1 : 0, err: ERRLINE.test(l.text) } : null
      const pf = l ? l.start + u * (l.end - l.start) : 0
      printTo(pf, cur, { src: l && l.extra ? tape + l.text : tape })
    },
    // read mode (dmesg): nothing is printed. The band shows its old records
    // ending at `text` (a line already on the tape, e.g. a boot line), parked
    // under the print head, with `highlight` (a string or strings on the tape)
    // underlined in mustard. No cursor.
    boot,
    show(text, { highlight = null } = {}) {
      const t = String(text).trim()
      const l = bootRecs.find((x) => x.text === t) || lines.find((x) => x.text === t) || bootRecs.find((x) => t.endsWith(x.text.replace(STAMPED, '$2').trim()))
      if (!l) throw new Error(`ringBuffer.show: '${t}' is not on the tape`)
      cur = null
      turnTo(l.end)
      const marks = []
      for (const h of [].concat(highlight || [])) {
        const i = tape.indexOf(String(h).trim())
        if (i >= 0) marks.push([i, i + String(h).trim().length])
      }
      draw(Math.max(0, l.end - 1), null, tape.slice(0, l.end), { marks })
    },
    // the newest line on the band at a story position: the latest line of
    // scene si or before (bi is ignored: lines print on time, not on beats)
    lineAt(si) {
      let best = null
      for (const l of lines) if (l.si <= si) best = l
      return best
    },
    front: new THREE.Vector3(40 + Math.sin(HEAD) * R, 26, -38 + Math.cos(HEAD) * R),
  }
  printTo(before(0), null)
  A.set('clocktower.band', new THREE.Vector3(40, 26, -38 + R), 0)
  A.set('clocktower.band.head', ring.front.clone(), 0)
  A.set('ringbuffer', new THREE.Vector3(40, 26, -38 + R), 0)
  return ring
}
