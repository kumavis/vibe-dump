// Stage 5 — the operating system owns the machine. Summary and a scorecard
// for the thread's claims.

import { ACT, SRC } from './common.js'

export const STAGE5 = [
  {
    stage: 5,
    title: 'Thirty-two threads, one machine',
    dur: 16,
    real: 0.2,
    mode: 'long',
    shot: 'die',
    screen: 'kernel',
    narration: [
      'The Linux kernel can now use all thirty-two hardware threads. The bootstrap processor performed the main startup work. The other threads repeated the CPU mode changes, but did not repeat memory training or device preparation.',
      'This completes CPU startup. It does <em>not</em> mean the computer is ready for you to sign in. The kernel still needs to finish device setup and start the programs that provide services and a login screen.',
    ],
    note: { tag: 'Credit', html: 'This walkthrough expands <a href="https://bsky.app/profile/lauriewired.bsky.social/post/3mxwk6hqb622v" target="_blank" rel="noopener">LaurieWired’s thread</a>, checked against Intel’s manuals and datasheets and the coreboot, EDK2 and Linux sources. The die is Fritzchens Fritz’s CC0 photograph of an i9-13900K, with the floorplan measured on it.' },
    facts: [
      ['“…in a few milliseconds”', '✗ on the boot CPU: real mode lasts µs, but 32-bit mode lasts until DXE — ~0.1 s or more on a normal boot, tens of seconds with new DDR5. Each AP’s own climb: µs'],
      ['“15–30 instructions” in real mode', '✓ 17 (EDK2), 21 (coreboot), 29 (Intel ADL reference)'],
      ['“500 ns (ish)”', '≈ only if Boot Guard pre-cached the code; ~15–60 µs uncached (estimate)'],
      ['Real mode builds the stack', '✗ it loads a GDT (and a null IDT) and sets PE; the stack comes in 32-bit mode'],
      ['Cache-as-RAM, “NEM”', '✓ on Intel; AMD Zen trains DRAM on its ARM security processor before x86 runs at all'],
      ['Every core repeats the process', '≈ every thread climbs the mode ladder again and again (PEI wake, SMM relocation, DXE wake, the OS); none repeat CAR, training or PCIe'],
      ['Secondary cores wake in “Stage 4+”', '✗ first woken at the end of Stage 2, right after DRAM and before Stage 3’s PCIe work; again in DXE and by the OS'],
      ['Faster because RAM is warm', '≈ mostly because they skip the slow work; firmware wakes them all at once, and Linux overlaps their early startup'],
    ],
    sources: [SRC.thread, SRC.fritz, SRC.sdm, SRC.entry16, SRC.tramp, SRC.amd17],
    lps: () => () => 'os',
    act(p, A, t) {
      A.die('kind:pcore', 0.45, '#f2f4ff', 'sparkle')
      A.die('kind:ecore_cluster', 0.45, '#f2f4ff', 'sparkle')
      A.die('kind:llc_slice', 0.3, ACT.dram, 'scan')
      A.ring(0.7, '#d8dcff')
      A.die('kind:imc', 0.5, ACT.dram, 'scan')
      A.die('kind:ddr_phy', 0.5, ACT.dram, 'scan')
      A.die('pcie5', 0.4, ACT.pcie, 'scan')
      A.die('pcie4', 0.4, ACT.pcie, 'scan')
      A.die('dmi', 0.3, ACT.pcie, 'scan')
      A.flow('o1', 'pcore1', 'dram0', 3, ACT.dram, 6)
      A.flow('o2', 'ecl2', 'dram1', 3, ACT.dram, 6)
      A.flow('o3', 'pcore6', 'llc3', 3, '#ffffff', 6)
      A.flow('o4', 'ecl1', 'llc8', 3, '#ffffff', 6)
      A.bus('ddrA', 0.6, ACT.dram, { rate: 12, speed: 90 })
      A.bus('ddrB', 0.6, ACT.dram, { rate: 12, speed: 90 })
      A.bus('pcie16', 0.5, ACT.pcie, { rate: 6, speed: 90 })
      A.bus('pcie4', 0.5, ACT.pcie, { rate: 6, speed: 90 })
      A.board('gpu', 0.5, ACT.gpu, 'scan')
      A.board('nvme', 0.4, ACT.pcie, 'scan')
    },
  },
  {
    stage: 5,
    title: 'From running kernel to ready for sign-in',
    dur: 24,
    hold: true,
    real: 4, // illustrative; storage, drivers and service configuration dominate
    mode: 'long',
    shot: 'overview',
    screen: [[0, 'services'], [0.65, 'login']],
    screenLarge: true,
    narration: [
      'The kernel finishes device setup and starts the first userspace program. Userspace means programs that execute outside the kernel. Early startup tools can run from a temporary filesystem in memory. The startup code locates and mounts the root filesystem, which holds the installed operating system.',
      'In this example, <em>systemd</em> manages startup. It starts background services and a graphical login program. A service is a program that works in the background. Other Linux systems can use a different system manager.',
      'The monitor now shows a login screen: <em>ready for sign-in</em>. After you sign in, the system starts your desktop session and applications. The kernel assigns their work to available hardware threads. Threads without work wait in an idle state.',
    ],
    note: { tag: 'What the screen shows', html: 'The monitor inset is an illustrative sequence, not captured output from this board. Firmware logos, boot menus, visible logs, service order and startup times depend on configuration. A quiet boot can hide the menu and logs. The final screen shows readiness to sign in; it does not imply that a user has signed in.' },
    facts: [
      ['CPU startup', 'all 32 hardware threads online'],
      ['Next', 'device drivers → root filesystem → system manager → services → login'],
      ['Final status', 'ready for sign-in; the desktop session starts after authentication'],
      ['Timing', 'illustrative; not a benchmark of this board'],
    ],
    sources: [SRC.systemdBoot, SRC.head64, SRC.smpboot],
    lps: () => () => 'os',
    act(p, A) {
      A.die('kind:pcore', 0.35, '#f2f4ff', 'sparkle')
      A.die('kind:ecore_cluster', 0.3, '#f2f4ff', 'sparkle')
      A.ring(0.5, ACT.dram)
      A.bus('pcie4', 0.6, ACT.pcie, { rate: 12, speed: 90 })
      A.board('nvme', 0.6, ACT.pcie, 'scan')
      A.bus('pcie16', 0.5, ACT.gpu, { rate: 8, speed: 90 })
      A.board('gpu', 0.65, ACT.gpu, 'scan')
      A.bus('ddrA', 0.5, ACT.dram, { rate: 10, speed: 90 })
      A.bus('ddrB', 0.5, ACT.dram, { rate: 10, speed: 90 })
    },
  },
]
