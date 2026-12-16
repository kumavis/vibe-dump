// The Undercliff (kernel space) as the Kernel Engine Hall (design/CLOCKWORK.md
// §9-10): brick engine houses, cast iron, brass and glass on the terraces at
// y = 15 (z -64..18) and y = 6 (z 18..90), at the kernel's one fixed gaslit
// hour (every material is a K variant). Every turning wheel names its
// mechanism on an enamel boss; nothing turns for decoration.
//
//   west  (under.west.js): VFS Plaza (root rotunda, mount-table mosaic, the
//         Open File Turnstiles, Pip's /proc kiosk, /sys, /dev/null),
//         Filesystem Row (ext4 Hall, the JOURNAL ledger, the ORPHAN LIST
//         hook, the shelves, XFS, btrfs), the Page Cache, the Block Yard
//   mid   (under.mid.js): the Allotments, the Scheduler's Theatre under its
//         shed (stages, scheduler clock, governor, run queue), the Clock
//         Tower drum (ring.js wraps the tape round it at R 6.2), the Guild Hall
//   east  (under.east.js): Task Hall and the Copy Shop, the Signal Post, the
//         TTY Switch House, the IPC Tubes, the Socket Exchange under its shed,
//         the Protocol Sorting House, Netfilter Customs, the Qdisc Platforms
//
// Contract (unchanged): every anchor below keeps its name and position;
// out.turnstiles (city.turnstile(i)), out.orphanListAt (yard.js hangs the
// clipboard there), out.lampsK. New: the spinner mesh (all turning parts, one
// draw call, turned from U.uTime; nothing else in the district moves, so it
// adds no out.updates), steam puffs, ≤ 4 practicals in out.lights.
//
// Budget: the district's plates fit in under half of the one shared plate
// page (PW below), and its only draw calls of its own are the spinner and
// the mount-table mosaic; everything else merges into the city's kernel
// material buckets (ironK, brassK, oakK, stoneK, brickK, slateK, lampK, sashK,
// glassK, kernel), which the Inode Yard and the cliff share.
import * as THREE from 'three'
import { clockCtx } from './kit.js'
import { Spinner } from './under.kit.js'
import { buildVFS, buildFilesystems, buildPageCache, buildBlockYard } from './under.west.js'
import { buildAllotments, buildTheatre, buildClockTower, buildGuildHall } from './under.mid.js'
import { buildTaskHall, buildSignalPost, buildTTY, buildIPC, buildSockets, buildPortRoad } from './under.east.js'

export function buildUnder(B, root, A, out) {
  out.lampsK = out.lampsK || []
  out.updates = out.updates || []
  out.chimneys = out.chimneys || []
  const c = clockCtx(B, out, { kernel: true })
  // the plate budget: the whole city shares one 4096² plate page, so no
  // plate here is drawn wider than PW pixels (a 12 m board gets 73 px/m;
  // small close-up plates keep the ppm they ask for)
  const PW = 800
  const plate0 = c.plate
  const sign0 = c.sign
  c.plate = (w, h, fn, m, o = {}) => plate0(w, h, fn, m, { ...o, ppm: Math.min(o.ppm ?? 200, PW / w) })
  c.sign = (w, h, lines, o = {}, m, both = false) => sign0(w, h, lines, { ...o, ppm: Math.min(o.ppm ?? 200, PW / w) }, m, both)
  const spin = new Spinner()
  const k = { B, c, A, out, root, spin }

  buildVFS(k)
  buildFilesystems(k)
  buildPageCache(k)
  buildBlockYard(k)
  buildAllotments(k)
  buildTheatre(k)
  buildClockTower(k)
  buildGuildHall(k)
  buildTaskHall(k)
  buildSignalPost(k)
  buildTTY(k)
  buildIPC(k)
  buildSockets(k)
  buildPortRoad(k)

  // concourse lamps along the arcade
  for (let x = -198; x <= 198; x += 17.6) c.lamp(x + 4.4, 15, -45.6)
  // the lower terrace: a promenade of gas lamps along its front kerb, above
  // the quay wall, and a second row down its middle
  for (let x = -100; x <= 110; x += 12) c.lamp(x, 6, 87.6)
  for (let x = -96; x <= 112; x += 16) c.lamp(x, 6, 55)

  spin.build(root, 'under:spin')
}
