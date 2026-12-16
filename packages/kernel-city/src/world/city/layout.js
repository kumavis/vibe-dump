// Where everything is. Metres; x east, z south (toward the sea); DESIGN §2.
import * as THREE from 'three'

export const Y = { heights: 40, hill: 52, upper: 15, lower: 6, quay: 1, sea: 0, base: -14 }
export const Z = {
  back: -218, // north edge of the model
  edge: -64, // the cliff lip / cliff face plane
  laneN: -79,
  laneS: -66, // Library Lane promenade (railing at -64.6)
  step: 18, // upper -> lower Undercliff terrace
  quay: 90, // lower terrace -> quay
  water: 122, // quay edge
  seaEnd: 236,
}
export const XW = 212 // half width of the model

// Init Hill: stacked card contours, 3 m each, centred on (0, -158)
export const HILL = { x: 0, z: -158, rings: [[28, 22], [24, 18.5], [20, 15], [16, 12]] }
export function hillLevel(x, z) {
  let n = 0
  for (const [rx, rz] of HILL.rings) if (Math.hypot((x - HILL.x) / rx, (z - HILL.z) / rz) < 1) n++
  return n
}
// walking surface at (x, z)
export function groundY(x, z) {
  if (z < Z.edge) return Y.heights + 3 * hillLevel(x, z)
  if (z < Z.step) return Y.upper
  if (z < Z.quay) return Y.lower
  return Y.quay
}

// ------------------------------------------------------------ the lifts
// x86-64 numbers, grouped by column, each above the district that answers it.
// 265 (linkat, what coreutils ln calls) is the last of the file column, east of
// 332: putting it in numeric order would slide 332 east off its framed shots.
const FILE = [0, 1, 3, 82, 87, 89, 137, 217, 257, 262, 263, 332, 265]
export const LIFTS = []
FILE.forEach((n, i) => LIFTS.push({ n, x: -165 + 5.4 * i, group: 'file', name: syscallName(n) }))
;[9, 11, 12].forEach((n, i) => LIFTS.push({ n, x: -76 + 4.4 * i, group: 'memory', name: syscallName(n) }))
LIFTS.push({ n: 103, x: 40, group: 'clock', name: 'syslog' })
;[56, 59, 61, 101, 231].forEach((n, i) => LIFTS.push({ n, x: 48 + 4.4 * i, group: 'process', name: syscallName(n) }))
LIFTS.push({ n: 16, x: 72, group: 'tty', name: 'ioctl' })
;[22, 293].forEach((n, i) => LIFTS.push({ n, x: 76.4 + 4.4 * i, group: 'pipe', name: syscallName(n) }))
LIFTS.push({ n: 62, x: 91, group: 'signal', name: 'kill' })
;[41, 42, 44, 45].forEach((n, i) => LIFTS.push({ n, x: 143.4 + 4.4 * i, group: 'socket', name: syscallName(n) }))

export function syscallName(n) {
  return (
    {
      0: 'read', 1: 'write', 3: 'close', 9: 'mmap', 11: 'munmap', 12: 'brk', 16: 'ioctl', 22: 'pipe', 41: 'socket', 42: 'connect',
      44: 'sendto', 45: 'recvfrom', 56: 'clone', 59: 'execve', 61: 'wait4', 62: 'kill', 82: 'rename', 87: 'unlink', 89: 'readlink',
      101: 'ptrace', 103: 'syslog', 137: 'statfs', 217: 'getdents64', 231: 'exit_group', 257: 'openat', 262: 'newfstatat',
      263: 'unlinkat', 265: 'linkat', 293: 'pipe2', 332: 'statx',
    }[n] || `sys${n}`
  )
}
export const LIFT_DEST = { file: 'VFS PLAZA', memory: 'ALLOTMENTS', clock: 'CLOCK TOWER', process: 'TASK HALL', tty: 'TTY SWITCH', pipe: 'IPC TUBES', signal: 'SIGNAL POST', socket: 'SOCKET EXCH.' }
export const CAGE = { w: 2.6, h: 3.1, d: 2.4, z: -62.2, top: Y.heights, bottom: Y.upper }

// ------------------------------------------------------------ anchors registry
export class Anchors {
  constructor() {
    this.map = new Map()
    this.face = new Map()
  }
  set(name, v, facing = null) {
    this.map.set(name, v.clone ? v.clone() : new THREE.Vector3(...v))
    if (facing != null) this.face.set(name, facing)
    return v
  }
  get(name) {
    const v = this.map.get(name)
    if (!v) throw new Error(`city.anchor: unknown "${name}". Known: ${[...this.map.keys()].sort().join(', ')}`)
    return v.clone()
  }
  facing(name) {
    return this.face.get(name) ?? 0
  }
  get names() {
    return [...this.map.keys()].sort()
  }
}
