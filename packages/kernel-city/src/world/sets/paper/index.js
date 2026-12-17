// The film's own city (world/city.js, design/CLOCKWORK.md) at the pilot's
// opening moment, with the film's grade, so every take (and every district
// rebuild) can be compared against what the film looks like now. The id stays
// "paper" so tools and links keep working.
import { buildCity } from '../../city.js'
import { Timeline } from '../../../timeline.js'
import { buildPost, registrationAt } from '../../../post.js'
import script from '../../../data/script.json'

const timedMod = import.meta.glob('../../../data/timed.json', { eager: true })
const timed = Object.values(timedMod)[0]?.default || null

export const meta = {
  id: 'paper',
  name: 'Kernel City (film)',
  pitch: "Renders the film's own city, built by world/city.js, in the seven lab shots at the pilot's opening moment (the clear moonlit night) with the film's grade; the look buttons (or ?look=, L) switch the weather: rain, day, overcast and the pilot's other looks. Brass & Pneumatics adopted: gaslit brick and stucco on the Heights, the great retaining wall as the boundary, the kernel's iron, brick and brass below it at its fixed gaslit hour, the hardware quay and the sea.",
  order: 0,
  legend: {
    'user space': 'The Heights: terraces of brick and stucco houses, one per process, gaslit streets',
    boundary: 'The great retaining wall (the Cliff), brick with stone courses',
    syscall: 'Numbered brass lifts down the wall (1 write, 257 openat...)',
    kernel: 'The Undercliff at its fixed gaslit hour: VFS Plaza, Task Hall, the Clock Tower, the Inode Yard',
    hardware: 'The Device Quay: ships (nvme0), the interrupt exchange, the boot lighthouse',
    'file descriptor': 'Numbered lines from a process to what it holds open',
    signal: 'Telegrams through the Signal Post',
    'ring buffer': 'The printed tape round the Clock Tower drum',
    'alarm accent': 'Signal-red enamel: deleted, wrong, privileged',
  },
}

export function make({ THREE, renderer, scene, look = null, alarm = null }) {
  const city = buildCity(scene, script, { renderer })
  // ?look=night|rain|day|overcast|... (set lab) replaces the opening moment's
  // own look (cold_open's lead-in: the clear moonlit night, a thin drizzle);
  // ?alarm=0..1 shows the alarm cue
  if (look) city.setLook(look)
  if (alarm != null) city.alarmOverride = alarm
  const tl = new Timeline(script, timed)
  const post = buildPost(renderer, { enabled: true })
  const A = (n) => city.anchor(n).toArray()
  const off = (n, dx, dy, dz) => {
    const v = city.anchor(n)
    return [v.x + dx, v.y + dy, v.z + dz]
  }
  return {
    root: city.root,
    shots: {
      wide: { pos: [-40, 70, 150], target: [-40, 18, -30], fov: 40 },
      // street level on Gabby's street, Dee walking toward the lens (the judges asked to see her face in the Heights)
      heights: { pos: off('gabby.street', 4.5, 2.0, 13), target: off('gabby.street', 0.4, 2.6, -8), fov: 44 },
      // up the wall from the concourse: the receiving stations, the tubes, the lit station heads on the parapet and the sky over the Heights
      boundary: { pos: off('lift.1.bottom', 14, 4, 50), target: off('lift.1.bottom', 0, 21, -4), fov: 40 },
      kernel: { pos: off('vfs.plaza', 8, 9, 30), target: A('vfs.fountain'), fov: 40 },
      harbour: { pos: off('harbour', 20, 16, 50), target: off('harbour', 0, 2, 10), fov: 40 },
      props: { pos: off('pip.customer', 2.5, 1.8, 5), target: off('pip.kiosk', 0, 1.8, 0), fov: 40 },
      hero: { pos: off('inode.yard.front', 10, 6, 20), target: A('inode.yard'), fov: 40 },
    },
    stands: [
      { pos: off('gabby.street', 1.0, 0, 6.5), facing: Math.atan2(3.5, 6.5), shot: 'heights' },
      { pos: A('pip.customer'), facing: Math.PI },
    ],
    // the looks the set lab offers as buttons (L cycles them)
    looks: ['night', 'rain', 'day', 'overcast', 'morning', 'wet', 'blue', 'dawn', 'dusk'],
    get look() {
      return city.look || look || 'night'
    },
    setLook(name) {
      city.setLook(name)
    },
    update(t) {
      city.update(tl.at(Math.min(t, tl.total - 0.01)))
    },
    render(r, s, c) {
      post.render(s, c, registrationAt([], 0))
    },
    resize() {
      post.setSize()
    },
  }
}
