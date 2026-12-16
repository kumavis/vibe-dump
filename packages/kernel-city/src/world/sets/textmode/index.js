// Take "Text Mode": Kernel City built out of the text console itself. Every
// surface is a screen of 8x16 character cells in the 16-colour VGA-style
// palette; buildings are extruded windows with box-drawing frames, the
// boundary is a double-line border around user space, syscalls are menu-bar
// items that ride the cliff as cursor-block lifts, and the kernel is the black
// console underneath. One reserved accent: bright red for deleted / error /
// privilege.
import { CellAtlas, hh } from './cells.js'
import { Geo } from './geo.js'
import { buildWorld } from './world.js'

export const meta = {
  id: 'textmode',
  name: 'Text Mode',
  pitch:
    'The city is the text console itself: every wall, street and ship is a screen of 8x16 character cells in sixteen colours, built from box-drawing lines and block glyphs and shaded the ANSI way, with ░▒▓ instead of light. User space is a blue desktop of window-houses fenced by a double-line border; the kernel is the black console beneath it, where paths branch like `tree` output. The picture glows like a CRT: phosphor bloom, scanlines and blinking cursors.',
  order: 20,
  legend: {
    'user space': 'The Heights: a DOS-blue desktop plateau; each process is an extruded window with its PID in the title bar and a TUI drop shadow on the ground',
    boundary: 'A double-line ╔═╗ border fencing user space in 3D, on a light-grey cliff that is the syscall table itself',
    syscall: 'Menu-bar items (number in yellow, name in black on cyan) over gates in the border; a ┼-lattice lift cage with a block-cursor header rides a cyan shaft cut through the syscall table, landing at a "257 openat ▼ ring 0" plate',
    kernel: 'The black console under the cliff, paved with the kernel\'s own symbol table (kallsyms) in dim ink; paths drawn as `tree` output across VFS Plaza, a giant extruded "/" on a dentry plate, Pip\'s /proc pigeonholes and the ring-buffer printer beside it',
    hardware: 'The harbour: a sea of ≈ cells; nvme0 a hull of block glyphs carrying LBA containers, eth0 a tug, the boot lighthouse a blinking cursor',
    'file descriptor': 'A square cable of crossed ═ fd 3 ═ ribbons strung from a window to what it holds open',
    signal: 'A telegram printed as a little dialog box, posted at the signal box',
    'ring buffer': 'dmesg lines: a ticker running along the cliff foot, a printer by the /proc kiosk paying out tape, and a faint boot log round the horizon that fades as it climbs',
    inode: 'Houses in the shape of the ⌂ glyph with ANSI-shaded roof steps, sided with their own `ls -li` line and hexdump, fronted with inode number and link count; a freed inode is just an outline on the floor',
    'deleted / error': 'The one accent: saturated red, used for nothing else (no magenta anywhere). The deleted log is a dithered red ghost of a house under a "links: 0" sign, still held up by fd 3; the same red marks ENOSPC, 100% and every (deleted)',
    shadow: 'TUI drop shadows: every building throws a black strip right and down, ANSI-shaded with ▒',
  },
}

export function make({ THREE, renderer }) {
  return buildWorld({ THREE, renderer, CellAtlas, Geo, hh })
}
