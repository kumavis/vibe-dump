// MOTHERBOARD TOWN, the Heights: who lives where (board/heights.js).
//
// The plan's process houses, by the same loops the default city builds them
// with (world/city/heights.js), so each chip is laser-marked with the name and
// PID of the house it stands for: the daemons of Daemon Row, the editors of the
// Writers' Walk and its villas, the shells of Terminal Row, the tenants of the
// Gated Estates (each PID 1 in its own namespace), the houses closing the vistas.
//
//   houseNames(K) -> (cx, cz) => { name, pid, ry, door, doorX, owner, district } | { district }
import { hash } from '../city/tex.js'
import { LIFTS } from '../city/layout.js'

export function houseNames(K) {
  const LIFT1 = LIFTS.find((l) => l.n === 1).x
  const H = [] // { x, z, hw, hd, name, pid, ry, district, owner }
  // ---- Daemon Row, north terrace (fronting south on Log Street)
  {
    const zF = -121.5
    const xs = []
    for (let x = -188; x < -106; x += 6.4) xs.push(x)
    let gi = 0
    let best = 1e9
    xs.forEach((x, i) => {
      if (Math.abs(x - LIFT1) < best) {
        best = Math.abs(x - LIFT1)
        gi = i
      }
    })
    const shift = LIFT1 - xs[gi]
    const NORTH = [['systemd-journald', 245], ['udevd', 388], ['dbus-daemon', 455], ['rsyslogd', 520], ['cron', 611], ['NetworkManager', 690], [null, 1312], ['sshd', 742], ['avahi-daemon', 811], ['cupsd', 903], ['polkitd', 1022], ['ntpd', 1144], ['atd', 1203], ['snapd', 1290]]
    xs.forEach((x0, i) => {
      if (i === gi) return
      const [name, pid] = NORTH[(i - gi + 6 + NORTH.length) % NORTH.length]
      H.push({ x: x0 + shift, z: zF - 6, hw: 3.2, hd: 6, name, pid, ry: 0, district: 'daemon' })
    })
    const SOUTH = [['acpid', 1401], ['irqbalance', 1437], ['smartd', 1474], ['thermald', 1511], ['chronyd', 1548], ['bluetoothd', 1585], ['upowerd', 1622], ['containerd', 1700], ['ModemManager', 1777], ['colord', 1801]]
    let k = 0
    for (let x = -186; x < -106; x += 6.4) {
      if (x > LIFT1 - 7 && x < LIFT1 + 7) continue
      if (x > LIFT1 + 4 && x < LIFT1 + 26) continue
      const [name, pid] = SOUTH[k % SOUTH.length]
      H.push({ x, z: -113.5 + 5, hw: 3.2, hd: 5, name, pid, ry: Math.PI, district: 'daemon' })
      k++
    }
  }
  // ---- the Writers' Walk and the villas toward the summit
  {
    const WRITERS = [['vim', 2311], ['emacs', 2340], ['nano', 2377], ['ed', 2401], ['less', 2433], ['groff', 2460], ['pandoc', 2495], ['aspell', 2512], ['man', 2533], ['fmt', 2560], ['sed', 2588], ['awk', 2603], ['tee', 2640], ['troff', 2671]]
    let i = 0
    for (let z = -134; z < -96; z += 5.6) {
      for (const side of [-1, 1]) {
        const [name, pid] = WRITERS[i % WRITERS.length]
        H.push({ x: -70 + side * 9.6, z, hw: 4.5, hd: 2.8, name, pid, ry: side < 0 ? Math.PI / 2 : -Math.PI / 2, district: 'writers' })
        i++
      }
    }
    for (let k = 0; k < 4; k++) {
      const name = ['ispell', 'tex', 'bibtex', 'make -j8'][k]
      H.push({ x: -50 + (k % 2) * 7, z: -128 + Math.floor(k / 2) * 14, hw: 4, hd: 3, name, pid: k === 3 ? 1701 : 2702 + k * 37, ry: -Math.PI / 2, district: k === 3 ? 'make' : 'writers' })
    }
  }
  // ---- Terminal Row
  for (const [x, z, w, d, , ry, , name, pid] of [
    [52, -128, 10, 12, 13, 0, 'PTS/1 CHAMBERS', 'zsh', 2311],
    [78, -128, 12, 12, 16.2, 0, 'TTY HOUSE', 'getty', 1204],
    [96, -128, 10, 12, 12, 0, 'SESSION ROOMS', 'tmux', 2205],
    [52, -96, 10, 10, 12.8, 0, 'PTS/2 CHAMBERS', 'vim', 2380],
    [96, -95, 12, 10, 13, 0, 'PTS/3 CHAMBERS', 'ssh', 2517],
    [84, -118, 10, 8, 10, Math.PI, 'SCREEN & Co.', 'screen', 2290],
    [102, -112, 8, 8, 9.6, Math.PI, 'TOP & SONS', 'top', 2450],
  ])
    H.push({ x, z, hw: w / 2, hd: d / 2, name, pid, ry, district: 'terminal' })
  // ---- the Gated Estates: containers, each tenant PID 1 in its own namespace
  {
    const TEN = [['nginx', 'postgres', 'redis'], ['node', 'nginx', 'cron'], ['dockerd', 'sshd', 'nginx'], ['postgres', 'node', 'redis']]
    ;[[134, -134], [176, -134], [134, -100], [176, -100]].forEach(([cx, cz], ci) => {
      const gs = cz < -117 ? 1 : -1
      for (let k = 0; k < 3; k++) H.push({ x: cx + (k - 1) * 9, z: cz - gs * 4 - gs * 3, hw: 3, hd: 3, name: TEN[ci][k], pid: 1, ry: gs > 0 ? 0 : Math.PI, district: 'estates', ns: true })
    })
  }
  // ---- the vistas closing Writers' Walk and Terminal Row
  for (const v of [{ x: -70, z: -150, names: ['getty', 'login', 'agetty'] }, { x: 65, z: -150, names: ['sshd', 'mosh-server', 'telnetd'] }]) {
    H.push({ x: v.x, z: v.z - 5, hw: 6, hd: 5, name: v.names[0], pid: 3100 + Math.abs(Math.round(v.x * 7 + v.z) % 700), ry: 0, district: 'vista' })
  }

  const OWNER = { cron: 'cron', sshd: 'sshd', ssh: 'sshd', 'NetworkManager': 'eth0', 'avahi-daemon': 'eth0' }
  const districtOf = (x, z) => (x < -104 && z > -142 ? 'daemon' : x > -92 && x < -36 && z > -142 ? 'writers' : x > 40 && x < 112 && z > -142 ? 'terminal' : x >= 112 && z > -142 ? 'estates' : 'back')
  return (cx, cz) => {
    let hit = null
    let bd = Infinity
    for (const h of H) {
      const d = Math.hypot(cx - h.x, cz - h.z)
      if (Math.abs(cx - h.x) < h.hw + 1.5 && Math.abs(cz - h.z) < h.hd + 1.5 && d < bd) {
        bd = d
        hit = h
      }
    }
    if (!hit) return { district: districtOf(cx, cz) }
    const doorX = hash(hit.pid * 0.37 + hit.x) < 0.5 ? -0.3 : 0.3
    return { name: hit.name, pid: hit.ns ? 'PID 1' : hit.pid, ry: hit.ry, door: true, doorX, owner: OWNER[hit.name] || 'default', district: hit.district }
  }
}
