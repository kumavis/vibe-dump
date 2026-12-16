# KERNEL CITY — series bible and pilot

**Series:** KERNEL CITY
**Pilot:** Episode 1, "The Missing Thirty-One"
**Base treatment:** `noir`, the judges' combined winner. The look and the staging rules borrow from `depth`, and the devices from `town`. Every problem the judges raised is fixed. The list is at the end of this file.

**Logline.** A novelist's editor can't save chapter twelve: the disk is full. The filesystem's own books show thirty-one gigabytes in use that no file name in the city accounts for. Dee Shell is a login shell who works as a detective. Tracy, her stenographer, is forked fresh every time she runs him and never remembers her. Pip runs the /proc newsstand. Together they follow real evidence down the system-call lifts. They learn that in Linux deleting a file only takes down its name, and the space stays used for as long as anyone still holds the file open.

**Series promise.** Every episode is a fair-play mystery that a real Linux mechanism solves, using real commands on real files under /proc and /sys. Each concept is explained in plain words at the moment the investigation needs it. A kernel developer should smile at the city, not wince.

---

## 1. Visual identity: "Brass & Pneumatics"

The city is a **Victorian clockwork city at blue dusk and night**: warm gaslight, brass, copper, cast iron, brick, slate and cream / green / navy enamel against a cold blue sky. User space is a gaslit terrace of brick and stucco houses on top of a **great retaining wall**; the kernel works below the wall in iron, brick and brass at one fixed gaslit hour; hardware is the steam-packet quay and the sea. There are no neon grids, no glowing wireframes, no green-on-black screens and no void. The computer is never drawn as a computer. It is a civic place whose plumbing happens to be exactly Linux, and **no clockwork is decorative**: every gear, dial, tube and plate wears an enamel boss naming the mechanism it is ("CPU 0", "TIMER IRQ 250 Hz", "257 openat").

The full spec (palette, materials, lighting rig, weather and looks, grade, budgets, the metaphor map) is **[CLOCKWORK.md](./CLOCKWORK.md)**. The take it came from is `src/world/sets/clockwork/`; the owner chose it from a panel of eleven settings in December 2026, replacing the earlier "Paper Section" look.

### The look in brief
- **Palette:** brass `#E0AA52`, copper, cast iron `#1B1D20`, painted iron green `#1F3A30`, brick, slate, Portland stone, enamel cream `#ECE2C6`, enamel green `#163A2E` and navy `#1B2A4A`, gas `#FFA850`, under a moonlit blue sky.
- **The accent rule:** **one signal-red enamel** (`#B3161C`, red glass `#FF2A1A`) and nothing else red, kept for what is deleted, wrong or privileged: the LINKS 0 house, the 31 held tiles, the struck name board, "-28 ENOSPC", Ring 0.
- **Which side of the boundary you are on** reads by material: the Heights are brick, stucco and slate under the moon with gas pools in the streets; the Undercliff is iron green, red-brick engine houses, glass roofs and brass machinery, always lamplit.
- **Texture is the outline.** The city has no ink hulls; masses read by brick courses, slate, stone dressings and light. The cast keeps its toon materials and inverted-hull outlines, so it stands out against the set by construction.
- **Enamel carries words:** signs are rounded enamel plates with a keyline and rivets; brass faces carry numbers. Every sign, plaque, ticket and card is a `CanvasTexture`.
- **Glyph landmarks** survive in brass and gas: the "/" dial over the VFS rotunda, the brass "1" door on Init Hill, the Clock Tower drum (an "O" in plan), Dee's "$".
- **Light:** every frame has **gas** (warm, pooled, low) and the **moon** (cool, raking, high), plus a strong moon **rim** behind the Heights that edges rooflines and the wall's parapet. The kernel never changes hour: day above leaves the Undercliff gaslit.
- **Weather and looks** are tables in `sky.js` (`LOOKS`, picked per scene by `SCENE_LOOK`): `night`, `rain`, `morning`, `wet`, `blue`, `dawn`, `dusk`, and `day` / `overcast` for future episodes. Rain (camera-following streaks, kept out of the hero interiors), wet streets with puddles, gas reflections and steam carry the investigation beats. The ENOSPC alarm (gas dims, red beacons) is a lighting cue.
- **Grade (`post.js`):** linear HDR, a light bloom on the gas, ACES, a split tone (cool shadows, warm highlights), vignette and grain seeded by `t`. The old pink-plate misregistration is now a faint lens fringe that **snaps clean** at the two reveal beats (Scene 6, the readlink and stat cards).

### Time of day per scene

The script's morning is played as a dark London winter morning with the gas burning all day, lifting slowly to a low sun under the cloud. The clock on the cards is unchanged.

| scene | where | time | look |
|---|---|---|---|
| 1 Cold open | Harbour → Wall → Daemon Row → inode yard | 00:00 | `night` with a thin drizzle, then `rain` from Daemon Row |
| 2 The failed save | Writers' Walk | 09:20 | `morning`: low overcast, rain |
| 3 The books | Dee's office, Terminal Row | 09:35 | `morning`: interior, venetian-blind shadows, rain on the window |
| 4 The janitor | Daemon Row, Rota's yard | 09:50 | `wet`: rain stopped, steam |
| 5 Not its name | Inode Yard, Filesystem Row | (kernel) | `wet` above; lamplit below |
| 6 The newsstand | VFS Plaza ↔ the wall top above it | 10:10 | `blue`: the overcast lifting; lamplit below |
| 7 The hang-up | Gabby's parlour, Daemon Row + Signal Post | 10:30 | `dawn`: low warm sun breaking |
| 8 The house comes down | Inode Yard → Writers' Walk | 10:35 | `dawn` above; lamplit below |
| 9 Tag | Dee's office → Clock Tower | 18:40 | `dusk`: sunset behind the Heights, rain returns |

### Motion and staging rules
- **Characters animate on twos:** pose time is stepped at 12 fps. The camera moves smoothly at 30 fps. Characters take a small hop between steps, as if hand-moved.
- **The camera may go anywhere; characters may not** (graft from `depth`). A process reaches the kernel only by riding a lift (a system call). It is escorted, follows only that lift's route, and comes back up the same shaft with a ticket: the return value. Kernel staff (lift operators, Pip, the Signal Post) never come up. When Dee "talks to" Pip, she stands at the top of the lift shaft and Pip at the bottom. The camera cranes between them in section view, and her actual requests travel in the lift with her forked errand-runners.
- **Commands are processes** (graft from `town`). Every command Dee runs pops out of her as a **mini-Dee**: a fork puff of halftone dots, then an exec shimmer, after which the program's name is stencilled on the mini's hat. The mini runs to the lift that the command needs, rides it, comes back with the pinned card, and vanishes in a halftone puff when Dee takes the card (the shell reaps its child). A mini-Dee launched through sudo wears a **"#" badge**. **Dee herself always keeps her "$"**, because a shell does not become root when it runs sudo; the child does. A command run under strace is strace's child, and pops out of Tracy, not Dee.
- **File descriptors are strings** (from `noir`, revealed as in `town`). A process wears a keyring of numbered paper tags. Each tag's string runs down the cliff into an **Open File Turnstile** in VFS Plaza (the kernel's `struct file`: position and mode), and from there to the file's **house** (inode) in the Inode Yard. File **names** are **signposts** on the Heights streets, each with its own wire down to the house. **Strings are invisible until someone reads `/proc/<pid>/fd`**, and then they print in: a dash-offset reveal shader on a `TubeGeometry` along a `CatmullRomCurve3`. Signpost wires are always visible. Signposts are the street view of the kernel's directory entries; they change only when a lift ticket comes back, never by hand.
- **A process's writes go by lift.** Gabby's diary ribbon runs down her street into the lift-1 cage with every line; there are no holes in the street for data (street hatches are the page-fault trapdoors). Both of her diaries are houses in the Inode Yard, reached by lift 1; only one has a signpost.
- **The kernel's log is a prop.** A printed tape loop wraps the Clock Tower drum and prints benign boot-range kernel lines (timestamps brown, ENOSPC and deleted lines red); as the drum turns, the newest line overwrites the oldest. It used to be the narrator; the story is now told by Dee herself in voice-over (see §3).

### Overlay cards
- **Terminal cards:** cream index cards pinned into the scene with a mustard pushpin, never as a floating HUD. Text types at about 40 characters per second with a blinking block cursor. **At most 60 characters per line**, so cards stay legible at 720p (every card in `script.json` respects this). A hand-drawn **pink circle strokes around the key token** while it is spoken (graft from `depth`). Each card holds for **at least 1.5 s** after its line ends.
- **Diagram cards:** two-ink schematics (navy + pink) that draw on as animated lines.
- **Captions:** a bottom caption always shows the exact written form (the `line` field), without its pause marks; a long line pages at its long marks (` || `), each page turning just before its first word. The voice says the `say` form.
- **Mouths:** one navy bar whose opening follows the RMS of that line's TTS audio. Eyes blink every 3–5 s.

### The Text Mode version (`?world=textmode`)

A second cut of the same pilot: same script, voice, score, timing, scenes and cameras, but the city, the cast, the grade and the overlay are swapped for a **VGA text console**. Without the switch nothing changes; the hooks only branch on it. The how-to and the maintenance checklist are in **[TEXTMODE.md](./TEXTMODE.md)**.

**What it is.**
- **The city** (`src/world/tm/`) is built out of 8×16 character cells in the 16-colour VGA palette. It is a twin of the film city: every street, wall, lift, house and sign stands exactly where the clockwork one does, drawn as cell screens, TUI windows, `ls -li` house fronts, a syscall-table cliff, a symbol-table floor and a `≈` sea. The accent rule survives as bright red (`R`) for what is deleted, wrong or privileged.
- **The cast** (`src/world/ascii/`) is typeset puppets: each figure is a character made of characters. Glyph type is hung on the joints of its toon rig, so Dee, Gabby, Tracy, Pip, Odette, Rota, Sudo and the extras keep their silhouettes, props and the toon `set(o)` / `calibrate` / `point` contract.
- **The grade** (`src/post-tm.js`) is a CRT: phosphor bloom on the bright inks, barrel curvature with a black bezel, frame-locked scanlines, a faint phosphor mask and vignette. The overlay's snaps and wipes become a brightness thump and a horizontal-hold roll, both pure functions of `t`.
- **The overlay** (`body.world-textmode` in `style.css`) sets captions, chapter cards, terminal cards and the end plate as console dialogs: blue cells, light-grey double rules, hard black drop shadows, monospace everywhere.

**How it is built.**
- **Plan and twins.** `tm/plan.js` builds the default city once, **off-screen** (never rendered, no renderer, so no env maps and almost nothing uploaded), and keeps its API object as the **plan**. Every positional answer (anchors, lifts, houses, signs, routes) and every piece of story state comes from the plan, so the director drives the Text Mode city unchanged (it inherits the plan's API). The Text Mode city supplies only the look, in three layers. First, the district builders (`tm/heights*.js`, `tm/kernel*.js`, `tm/yard*.js`) build their own ground and take over named props. Second, a cell skin recolours any plan geometry that no district replaced. Third, mirror twins copy the plan's moving props (folding houses, signposts and wires, the crane, bells, ships, the ring-buffer band) every frame. `tm/props.js` restyles the director's own props (tickets, tapes, strings, scene canvases) in place, snapping them to VGA inks.
- **ASCII makers on the toon rigs.** Each `ascii/<id>.js` builds the toon figure with its meshes disabled and hangs glyph type on its joints, so every scene poses it exactly as it poses the toon. `tools/ascii-contract.mjs` checks this.
- **Determinism.** Nothing in `tm/`, `ascii/` or `post-tm.js` reads a clock or `Math.random`. Stills from forward, reverse and bare seeks match.

**URL switches.**
- `?world=textmode` plays the film. `&look=NAME` changes only the off-screen plan. `&post=0` skips the CRT.
- `?lab&world=textmode` opens the character lab on `ascii-dee`. `?lab&v=ascii-<id>` shows any figure, and `?lab&still&v=ascii-contract` runs the cast contract.
- `?set&world=textmode` opens the `textmode` setting take with the ASCII Dee as the scale figure. `&ascii` does the same for any take, and `&cam=x,y,z,tx,ty,tz[,fov]` gives a free still camera.
- Tools: `node tools/snap.mjs --query world=textmode ...`, `node tools/perf.mjs --query world=textmode ...` and `node tools/ascii-contract.mjs`.

**Known gaps** (none blocks a scene; all are listed with fixes in TEXTMODE.md §5–§6):
- Some clockwork leaks are left. The enamel sign plates are quantised to VGA inks but keep serif type and rounded borders. The worst case is the `/proc` PUBLIC ENQUIRIES sign at t252. Others are the lift `0 read` / `1 write` header plates, the KERNEL RING BUFFER plate and the PLEASE KNOCK plaque.
- Leaks among the director's props: the office lamps (the picture lamp blooms gold, and the globe and sconce stay smooth shaded) and Rota's oil lantern.
- The failed_save alarm cue (red beacons, t≈77–85) has no Text Mode equivalent.
- The default film's JS chunk carries the Text Mode code (static imports: about 181 KB → 305 KB). Its frames are unchanged.

### The board version (`?world=board`): Motherboard Town, the living board

A third cut of the same pilot: same script, voice, score, timing, scenes, cameras and **toon cast**, played on a circuit board that is alive. Without the switch nothing changes. The full spec (look, lens, metaphor map, creature roster, growth forms, behaviour per scene, modules, budgets, checks) is **[BOARD.md](./BOARD.md)**.

**What it is.**
- **The city** (`src/world/board/`) is the set lab's Motherboard Town (`src/world/sets/pcb`) at film scale, shot like macro photography with physically based materials: FR4 weave, solder, gold, silkscreen. User space is a navy daughter card on brass standoffs; its cut edge is the boundary, and castellated half-vias with gold lift cages are the system calls. The kernel is the green motherboard (VFS a lidded BGA, `sys_call_table` a TSSOP, the Inode Yard of SOIC houses, `/proc` a female header wall, the dmesg drum). Hardware is moored at the board's front edge (nvme0 an M.2 card, eth0 a jack, the crystal, the coin cell). Red is kept for what is deleted, wrong or privileged.
- **A living computer, not a cartoon** (after Flying Lotus, *Putty Boy Strut*, dir. Cyriak: the ecosystem, not the cartoon). Electronics grow, graze, build, bloom and replicate like a landscape. **Grazers** (domed TO-can machines on bent-wire legs) graze in herds. **Porters** (DIP bodies on gull-wing legs) carry pages and blocks along the traces. **Builders** weld modules onto **accreted towers** (make -j8 on the card, the dcache spire, the SLAB reef). **Budders** make `fork` visible: a machine buds off a half-size copy that walks to a door. **Striders** patrol the kernel. **LED blossoms** on wire stalks open with their owner's activity. Copper vines creep, capacitor groves and reef beds grow, heat sinks breathe, and light packets run along every trace. None of it is ink outline or cel shading, and nothing is copied from the video.
- **The ecosystem is the running system.** Processes are inhabitants and activity opens blossoms. The disk-full crisis is a regional blight around storage: blossoms shut to grey glass, builders sleep, porters queue at the write gate and jam through the yard, dust drifts, and gabby.log's pages pile into a leaning heap tower. At `house_down` the freed space sends a free-wave across the board. The heap is dismantled, the dust clears, and growth comes back in a flush. Every behaviour is a hash-seeded pure function of `t` and the story state that `update(state)` already gets.
- **A lighter lens** (`src/post-board.js`) than the set lab's take. There is no chromatic aberration. Wides are crisp, and close-ups get only a gentle falloff *behind* the subject. Bloom catches only weld tips and the hottest LEDs. The vignette is light (0.16) and the grain almost none.

**How it is built.** It reuses Text Mode's architecture and imports `tm/plan.js`: the default city is built off-screen as the **plan**. District builders (`board/edge.js`, `heights*.js`, `kernel*.js`, `yard*.js`, `harbour*.js`) draw the board on the plan's anchors, a skin restyles leftovers, mirror twins copy the plan's moving props, and `board/props.js` restyles the director's props. `buildBoardCity` returns an object that inherits the plan's API, so the director runs unchanged. The life (`board/life.js`, `life-grow.js`, `*.life.js`) is a set of instanced pools and baked growth cells. Static shadow casters are drawn through a few depth-only proxies.

**URL switches and tools.** `?world=board` plays the film and appears as "Motherboard" in the player's world picker. `&boardpost=nodof,nobloom` turns off lens passes for debugging. `&boardcam=x,y,z,tx,ty,tz[,fov]` holds a free still camera. `window.__board` is exposed for probes. Use `GPU=1 node tools/snap.mjs --query world=board ...` and `tools/perf.mjs --query world=board ...`.

**Known gaps** (BOARD.md §7–§9):
- About 13 of 330 frames sampled every 2 s still exceed the 400-draw-call budget: the cast-heavy dialogue shots at t302–308, t330, t470–474 and t494, and the flashback inset at t396–402, which also exceeds 2M triangles.
- A few director props have no board version: Dee's desk lamp, her brass "$" sign, the cork pinboard (which renders black), and the syscall names on the cage plates.
- Boot takes about 8 s on GPU, compared with about 5 s for the default film.

---

## 2. The city: a map of a running Linux system

### Spatial rules
1. **Altitude is privilege.** The **Heights** (user space, x86 "ring 3") is the clifftop plateau, at y = 40 m (Init Hill rises to 52 m). **The Cliff** is the privilege boundary, drawn as a great retaining wall of brick with stone courses, piers, a coping and an iron railing, that nobody climbs. The **Undercliff** (kernel space, "ring 0") is the iron-and-brick engine terrace at the wall's foot: its upper step is at y = 15 m and its lower step at y = 6 m. The **Harbour** (hardware) is the waterline quay at y = 1 m, with the sea beyond.
   - The kernel tier is called the Undercliff, not "the Ring", so it no longer collides with the narrator, the Ring Buffer.
2. **North to south is the data path toward hardware.** A request's journey runs downhill toward the sea. For example, a program writes, the VFS routes it, the page cache holds it, the block layer queues it, and the driver ships it.
3. **West to east are columns, one per kind of resource**, and **every lift sits on the cliff directly above the district that answers it** (graft from `depth`):
   - **Storage** (x −200…−105)
   - **Memory** (−105…−35)
   - **CPU, time and the log** (−35…+45)
   - **Processes, signals, terminals and IPC** (+45…+105)
   - **Network** (+105…+200)
4. **Hardware surfaces only where it belongs.** The CPU cores are bedrock stages that push up through the Theatre floor, RAM is the soil under the Allotments, and devices are ships at the Harbour.

Coordinates: metres; origin at the centre; **x east, z south** (toward the sea). The whole city fits within ±200 m.

### How things cross the boundary
- **Lifts = system calls.** Each lift is a numbered brass pneumatic station on the parapet: a glass-and-brass tube runs down the wall to a lit receiving station at the foot, and a brass birdcage car rides in it. Each station's enamel plate carries its **x86-64** syscall number, and a plaque at Library Lane says once: "Numbers differ on other machines. On arm64, unlinkat is 35."
  - File lifts (above VFS Plaza): **0 read, 1 write, 3 close, 82 rename, 87 unlink, 89 readlink, 137 statfs, 217 getdents64, 257 openat, 262 newfstatat, 263 unlinkat, 332 statx**.
  - Memory lifts (above the Allotments): **9 mmap, 11 munmap, 12 brk**.
  - Clock Tower lift: **103 syslog** (the old door; modern dmesg reads /dev/kmsg through the read lift and a pneumatic line from VFS Plaza to the drum).
  - Process lifts (above Task Hall): **56 clone, 59 execve, 61 wait4, 101 ptrace, 231 exit_group**.
  - Signal lift (above the Signal Post Office): **62 kill**.
  - TTY lift: **16 ioctl**.
  - Pipe lifts (above the IPC Tubes): **22 pipe, 293 pipe2**.
  - Socket lifts (above the Socket Exchange): **41 socket, 42 connect, 44 sendto, 45 recvfrom**. Unix sockets (`socket(AF_UNIX)`) are made here too: AF_UNIX boxes whose letters never leave the city.
  - **What riding a lift means:** the program's own thread executes kernel code (it is the same task in kernel mode), so the resident rides down escorted and goes only where that lift's route goes.
  - **At the bottom:** **lift operators** check the papers (pointers are validated and data copied with `copy_from_user`). **Security clerks** at the turnstiles stand for permission checks, capabilities and LSM hooks (SELinux, AppArmor, Landlock).
- **Library Lane concierges = libc wrappers.** One booth stands at the top of every lift. The concierge loads the lift number and arguments and sends the resident down. On the way back they restamp a raw ticket of "−28" as "−1, errno 28".
- **The Talking Clock = vDSO** (graft from `town`). A clock face on the cliff top that residents read without riding any lift. That is why `clock_gettime` is cheap.
- **Trapdoors = page faults.** These are hatches in Heights streets:
  - Step on memory that isn't mapped in yet, and you drop to the Allotments' Map Office, are handed a page, and pop back mid-step.
  - Step where you have no right to be, and you are sent back up with a SIGSEGV telegram.
- **Telegrams = signals.** The kernel's Signal Post Office files a telegram in the target's slot (the signal is now pending). The lift operator hands it over the next time the resident returns to user mode: with the ticket of their next lift ride, or after a bell (interrupt) stopped their stage, or when they are woken from sleep to receive it. (A target running on another CPU is kicked with an IPI so it crosses back promptly.) Post Office staff never go up the cliff.
- **Bells = interrupts.** Ships ring their pier's bell tower. A bell is heard only in the Undercliff: the top half runs at once and briefly, and the ksoftirqd dockhands, kworkers and NAPI polling finish the work later.

### District table

| id | name | subsystem | pos [x,z] | size [w,d] | landmark (build notes) | why it's there |
|---|---|---|---|---|---|---|
| init_hill | Init Hill | PID 1 (init / systemd) | [0,−158] | [56,44] | Italianate manor on an ashlar mound (y 52). A brass "1" door, a weathervane "1", and a long low ORPHANAGE wing. A ring of keys (unit files) hangs over the door. | The highest point and the centre: the first user process and the ancestor of almost every user process (kernel-spawned helpers such as request_module's modprobe descend from kthreadd's workers). Orphans are re-parented here (or to the nearest subreaper, such as `systemd --user`) and reaped. It stands directly above kthreadd's Guild Hall, so the two founders face each other through the rock. |
| daemon_row | Daemon Row | long-running services (daemons) | [−150,−112] | [80,52] | Shuttered brick terraced townhouses with smoking chimneys, each with a small utility meter by the door (its cgroup); gabbyd's shop sheds diary pages. Rota's yard is behind, with a timer clock (systemd timer) on a post. The street signs here are file names: "/var/log/…". | Daemons are the heaviest disk writers, so the row sits above the storage column and its file lifts. |
| writers_walk | Writers' Walk | ordinary user applications | [−70,−112] | [60,52] | Narrow gabled houses with lit desks in the windows; Odette's house has a quill weathervane. | Between the daemons and the summit, where ordinary programs live. |
| terminal_row | Terminal Row | shells, sessions, pseudo-terminals | [76,−112] | [60,52] | Offices with venetian-blind windows over a telephone switchboard with jacks labelled pts/0, pts/1… Dee's office sign is an extruded "$". | Its switchboard cables plunge straight down the cliff to the TTY Switch House below. |
| gated_estates | The Gated Estates | containers (namespaces; cgroups) | [156,−116] | [70,60] | Walled compounds, each numbering its own houses from 1 and carrying a little "1" statue. Utility meters on the gates stand for cgroup memory, CPU and I/O limits. The walls are thin. | Containers are ordinary Heights processes with a different view, all on the same kernel. Every house in the city has a cgroup meter (systemd puts each service and session in its own cgroup: gabbyd in `system.slice/gabbyd.service`, Dee in `user.slice`); the Estates add the walls (namespaces). They sit above the network column because each brings its own virtual network plumbing. |
| library_lane | Library Lane | shared libraries; libc syscall wrappers | [0,−74] | [390,10] | A promenade along the cliff edge with a striped concierge booth at the top of every lift, and racks of read-only books (shared, mapped once, copy-on-write if scribbled in). | It is the last step in user space before any lift. |
| talking_clock | The Talking Clock | vDSO | [40,−84] | [8,6] | A clock face on a pillar at the cliff edge, which residents read without any lift. | The kernel publishes the time into user space; it sits directly above the Clock Tower. |
| the_cliff | The Cliff and the Lifts | the user/kernel boundary; system calls | [0,−62] | [396,10] | The great retaining wall: brick piers, blind arches, a stone cornice and an iron railing, rim-lit by the moon, with gas lanterns on the piers. Brass pneumatic tube stations (the lifts) run down it, numbered on enamel plates, grouped by column, each above the district that answers it (the full list is under "How things cross the boundary"). | This is the privilege boundary, and the only ways through it are the lifts. |
| syscall_concourse | Syscall Concourse | syscall entry and dispatch | [0,−51] | [396,8] | A long arcade at the cliff foot with a departures board listing every lift number and its destination (the syscall table). Lift operators in teal caps stand at every lift. An iron-and-glass arcade with a split-flap board. | Every lift lands here first. |
| vfs_plaza | VFS Plaza | Virtual File System; procfs and sysfs | [−136,−26] | [56,36] | A round plaza whose rotunda is made of thousands of signposts on brass branches (the dentry cache) and crowned by a gas-lit "/" dial. The floor mosaic is the mount table. A row of OPEN FILE TURNSTILES (`struct file`) lines one side. **Pip's /proc newsstand** is a kiosk with numbered pigeonholes, and the **/sys Records Office** has a wall atlas of devices. | Directly under the file lifts: every file call lands in the VFS first, whatever filesystem sits behind it. procfs and sysfs are filesystems mounted into the VFS, with no disk under them. |
| filesystem_row | Filesystem Row and the Inode Yard | ext4, btrfs, xfs; inodes | [−182,−12] | [30,66] | **ext4 Hall:** brick, with a JOURNAL ledger at the door and an ORPHAN LIST clipboard. Btrfs is a copy-on-write tree house; XFS a long warehouse. **The Inode Yard** is rows of small brick cottages on cobbled lanes, each with an enamel plate reading "INODE n / size / owner / links" (and "INO n · LINKS k" on the gable), plus a cast-iron gantry crane on rails for pulling signposts. | The filesystems are reached only through the VFS, so they open onto the plaza. |
| page_cache | Page Cache Warehouses | the page cache, writeback | [−128,20] | [40,40] | Tall racked warehouses of numbered crates (file pages in RAM). Dirty crates are tagged red, and flusher kworkers push trolleys of them downhill. | It sits between the VFS above and the Block Yard below, which is where the cache is in the I/O path. Its east wall is shared with the Allotments because the cache IS memory. |
| allotments | The Allotments | memory management | [−71,0] | [70,70] | Terraced garden plots with numbers (page frames). Around them: the Buddy Land Office (splits and merges plots in powers of two), the Slab Bakery (fixed-size loaves for kernel staff), the Map Office (page tables), the Bailiff's hut (kswapd), and the Reaper's office (the OOM killer, a desk, not a resident). A tmpfs TENT is pegged into the soil at the west edge. | Between storage and the Theatre, because both constantly need memory. It sits next to the page cache and above the RAM soil. |
| scheduler_theatre | Scheduler's Theatre | CPU scheduler (EEVDF since 6.6) | [0,−12] | [64,44] | One STAGE per CPU (each hardware thread), cut from bedrock (`#2A2A33`) that pushes up through the floor. Queue lines wait at each stage door (per-CPU run queues). A stage manager has a clipboard. The night watchman (PID 0, the idle task) dozes with a lantern on any empty stage. | Dead centre, under Init Hill: everything that runs passes through here, and the cores are hardware. |
| clock_tower | The Clock Tower | timers; the printk ring buffer (dmesg) | [40,−38] | [12,12] | A drum tower that is an "O" in plan. A gas-lit dial, and a printed tape loop round the drum: the Ring Buffer, printing dmesg lines (a prop, no longer the narrator). The tower's tick is the timer interrupt, and it skips ticks for idle stages (NO_HZ). Lift 103 (syslog) above it is the old door; modern dmesg reads the band as /dev/kmsg through the read lift, carried by a pneumatic line from VFS Plaza to the drum. | Beside the Theatre whose ticks it keeps. Every subsystem writes to the log, so it stands near the centre. |
| kernel_guild_hall | Kernel Guild Hall | kthreadd (PID 2) and kernel threads | [0,36] | [44,22] | A long hall with a hard-hat "2" over the door and job-ticket spikes (workqueues). kworkers and ksoftirqd dockhands sleep here. | Kernel threads perform on the same stages but never go up the cliff, since they have no user address space. The hall sits right behind the Theatre. |
| task_hall | Task Hall and the Copy Shop | process management: fork/clone, execve, exit, wait | [62,−22] | [28,28] | The register of every task (`task_struct`). The Copy Shop is fork/clone, with copy-on-write: the copy shares pages until someone writes. The fitting room is execve: same PID, new program. | It sits under the clone, execve and wait4 lifts, next to the Theatre that runs the tasks. |
| signal_post | Signal Post Office | signals | [91,−26] | [18,20] | A post office with a pigeonhole wall of telegram slots, one per task. Teal clerks file each telegram in its task's slot; the lift operators hand it over with that resident's next ticket. | Under lift 62 (kill) and beside Task Hall, whose residents it signals. |
| tty_switch | TTY Switch House | TTY layer, line discipline, ptys | [72,8] | [28,16] | Switchboard cables come down from Terminal Row and a line-discipline clerk edits lines before passing them on. | Directly below Terminal Row. |
| ipc_tubes | IPC Tubes | pipes and FIFOs (pipefs) | [64,36] | [32,16] | Pneumatic tubes from Heights houses dip into a buffer canister down here (a pipe buffer, 64 KiB by default) and rise again. | A pipe is a kernel buffer, never a direct line between two houses. Lifts 22 (pipe) and 293 (pipe2) sit above it. Unix sockets belong to the Socket Exchange. |
| socket_exchange | Socket Exchange | socket layer | [150,−28] | [60,22] | Rows of numbered post boxes (sockets), including AF_UNIX boxes whose letters never leave the city. | Under the socket lifts. |
| protocol_house | Protocol Sorting House | TCP/IP stack, routing | [150,0] | [60,26] | A sorting office that stamps sequence numbers on envelopes, keeps a resend shelf, and has a signpost forest for routes. | Between sockets above and the pier below. |
| netfilter_customs | Netfilter Customs | netfilter / nftables, conntrack | [150,22] | [60,8] | A row of customs booths checking each packet's papers against a rulebook, with a conntrack ledger. | On the road every packet takes in or out. |
| qdisc_platforms | Qdisc Platforms | traffic control / queueing disciplines | [150,42] | [50,16] | Railway platforms where packets wait their turn before the pier. | The last queue before the driver. |
| block_yard | Block Yard | block layer (blk-mq, I/O schedulers) | [−150,66] | [76,30] | A rail yard. Freight cars are I/O requests, signal boxes are the schedulers (mq-deadline, BFQ, Kyber, none), and parallel tracks are the hardware queues. | It turns "this file's pages" into "these sectors on this device", between the cache and the docks. |
| storage_docks | Storage Docks | block device drivers (NVMe, SATA, virtio-blk) | [−150,106] | [76,28] | Cranes load freight onto ships; the NVMe ship is stencilled "nvme0". An IRQ bell tower stands on the pier. | Drivers are the city's edge, where the kernel meets hardware. |
| swap_barge | The Swap Barge | swap space | [−96,114] | [26,10] | A barge moored between the docks and the Allotments' shore. | Swap is memory kept on block storage, so it floats between the two. |
| interrupt_exchange | Interrupt Exchange | interrupt controller (APIC), IRQ routing | [0,102] | [36,16] | A bell-rope exchange with ropes from every pier running up to particular stages (IRQ affinity). | Directly below the Theatre, because a bell can stop any stage mid-performance. |
| device_registry | Device Registry | device model, kobjects, uevents | [52,104] | [36,18] | A records quay with a uevent noticeboard. udevd, a Heights resident on Daemon Row, rides the socket lift down (a netlink socket, read with recvmsg) to read each arrival; kernel staff never come up. | New hardware is announced here, at the waterline where it arrives. |
| module_quay | Module Quay | loadable kernel modules | [92,108] | [24,20] | Prefab quay sections arrive by barge and are bolted on (insmod/modprobe). | Code arrives from outside and is fixed onto the running kernel. |
| nic_pier | NIC Pier | network drivers | [152,106] | [48,36] | Cables and ferries head out to sea, which stands for the rest of the network. A bell tower stands on the pier. | Packets leave the hardware here for the world. |
| boot_lighthouse | Boot Lighthouse | firmware/UEFI, bootloader | [−182,168] | [14,14] | A lighthouse on a rock offshore. | The first light every morning; reserved for the boot episode. |

### ASCII map (north = Heights at the top, the sea at the bottom)

```
 x →   -200        -120         -40     0     40         120         200
 z
-180                                 [ INIT HILL  "1" ]           (Heights, y 40-52)
-140  [  DAEMON ROW   ][ WRITERS' WALK ]          [ TERMINAL ROW ][ GATED ESTATES ]
      [ Rota's yard   ][ Odette        ]          [ Dee's "$"    ][ walls, meters ]
 -84                                        (vDSO clock)
 -74  ===================== LIBRARY LANE · libc concierges =====================
 -62  ######################### THE CLIFF (the great wall) ######################
       lifts: 0 1 3 82 87 89 137 217 257 262 263 332 | 9 11 12 | 103 | 56 59 61 101 231 | 62 | 16 | 22 293 | 41 42 44 45
 -51  -------------------- SYSCALL CONCOURSE · departures board -----------------
 -38                                         (CLOCK TOWER "O", ring buffer)
 -26  [FS  ][ VFS PLAZA "/"  ][  ALLOTMENTS  ][ SCHEDULER'S  ][TASK HALL][SIG ][ SOCKET EXCHANGE ]
      [ROW ][ Pip · /sys ·   ][ memory, Map  ][ THEATRE      ][Copy Shop][POST][                 ]
   0  [ext4][ turnstiles     ][ Office,      ][ CPU stages   ]                [ PROTOCOL HOUSE  ]
      [inode yard]            [ Bailiff,     ]                [TTY SWITCH]    [                 ]
  20  [    ][ PAGE CACHE     ][ Reaper desk  ]                                [ NETFILTER ]
      [    ][ warehouses     ][ tmpfs tent   ][ KERNEL GUILD ][IPC TUBES ]    [ QDISC PLATFORMS ]
  40       [                 ]                [ HALL (PID 2) ]
  66  [     BLOCK YARD (blk-mq)     ]                                         (Undercliff, y 15 → 6)
 106  [     STORAGE DOCKS  nvme0    ][SWAP BARGE]  [IRQ EXCHANGE][DEVICE REG][MODULES][ NIC PIER ]
 125  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ THE SEA: devices, and the world beyond ~~~~~~~~~~~~~~~~~~~~
 168  (BOOT LIGHTHOUSE)
```

**Pilot route:**
- Harbour → the Cliff → Daemon Row → Inode Yard (cold open)
- Writers' Walk → Terminal Row → Daemon Row
- the file lifts → Inode Yard → VFS Plaza (Pip)
- Daemon Row and the Signal Post → Inode Yard → Writers' Walk → Terminal Row and the Clock Tower

---

## 3. Cast

Every figure is low-poly and readable at small size:
- a capsule or box body;
- an oversized head (about 40–45% of height);
- two flat navy oval eyes with a separate eyelid slab for expressions;
- a one-bar mouth driven by audio RMS;
- one strong hat or prop silhouette.

Heights residents are navy, cream, mustard and pink; kernel staff are teal. An adult figure is 1.8 m.

### Cast styles (`?cast=`)

The same cast comes in three styles, and any world can play any of them. Each style builds every figure on that figure's toon rig, so the director's `set(o)` / `point` / `calibrate` contract, poses and props are identical in all three. `buildCast` in `src/world/characters.js` picks the style.
- **toon** (`src/world/cast/`): the cartoon cast described above. It is the default in the clockwork film.
- **typeset** (`src/world/ascii/`): characters made of characters. Dee, for example, is an O head on an A coat with a `$`. It is the default in Text Mode (see [TEXTMODE.md](./TEXTMODE.md)). Talking is calm lip flap: the mouth sags, becomes a small bar, and at peaks a flat lens; smiles talk through a D. It never opens into a round O. The small soft oval is kept for surprise.
- **3D ASCII** (`src/world/ascii3d/`, [ASCII3D.md](./ASCII3D.md)): sculptures of monospace glyphs, shaded like an ASCII renderer with the density ramp `@%#*+=-:. ` and `| / \ _` silhouettes. Each face is an emoticon puppet in a terminal window. Dee wears a glyph trench coat with a collar and belt, a fedora with the `$` badge and "PID 2048" on her back, and sudo turns her glyphs to pink `#`. This style is never a default.

`?cast=toon|typeset|ascii3d` overrides the world's default. The play bar's Cast picker reloads at the same second and keeps the world and the audio track; picking the world's default drops `?cast=`. Without `?cast=` both worlds render as before. Both ASCII styles have contract checks: `tools/ascii-contract.mjs` and `tools/ascii3d-contract.mjs`.

### Recurring detectives

**DEE SHELL** (ElevenLabs voice "Kernel City Detective", `eleven_v4`; see THE NARRATOR below and [VOICE.md](./VOICE.md)). An interactive bash login shell on pts/0, PID 2048, running as the user `juno`.
- **Personality:** hard-boiled but kind. She asks for evidence, not opinions, and is patient with victims.
- **Look:** 1.9 m.
  - A tall navy (`#1F2A44`) capsule with a flared trench-coat cone skirt.
  - A cream (`#F2E8D5`) sphere head with navy eyes.
  - A wide-brim navy fedora with a mustard (`#E7B03A`) band and a "$" badge.
  - A small blinking mustard block cursor hovers by her shoulder whenever she waits for input.
- **Device:** every command she runs is a 0.9 m **mini-Dee** with the program name on its hat; a "#" badge marks one launched through sudo.

**TRACY** (`am_adam`, speed 1.08). strace. Each run is a new process; a command run under him (`strace rm …`) is forked and exec'd by strace, so it pops out of Tracy, not Dee.
- **Personality:** an eager stenographer. He attaches with ptrace and writes down every lift his subject rides, with its arguments and its ticket. He is a brand-new process every time Dee runs him, so he never remembers her: "Hi! Have we met?"
- **Look:** 1.3 m.
  - A thin cream cylinder body and a navy head.
  - Mustard torus spectacles and a pencil behind the ear.
  - A steno pad from which a cream paper tape spools, printed with syscall lines (scrolling-UV `CanvasTexture`).
  - A visible taut navy line runs from his clip to whoever he traces. While attached, his subject moves in stop-start jerks, because tracing has real overhead.

**PIP** (`bm_lewis`, speed 1.0). The /proc newsstand (procfs).
- **Personality:** a chatty gossip who knows every resident by number and keeps nothing. Every paper is printed the moment you ask.
- **Look:** 1.4 m.
  - A squat teal (`#0E9C9A`) box body inside his kiosk, a flat cap and cream sleeve garters.
  - Behind him, a wall of numbered pigeonholes (1, 2 … 1312 … 2048).
  - Papers slide out of a slot warm (halftone steam) and dissolve into dots once read.
  - He never leaves the kiosk.

**THE NARRATOR: DEE HERSELF** (speaker `dee_vo`, cast name "Dee (V.O.)"). Dee tells her own case in first-person voice-over, in the noir manner: short, dry sentences, past tense, laid over the picture.
- **Voice:** both `dee` and `dee_vo` are the owner's ElevenLabs voice "Kernel City Detective" (`voice_id` SelSdDWwcxTX0bKhCFsR, model `eleven_v4`), one take per beat, used as generated: no time-stretch and no speed change. Her pace comes from the take prompts' tags (`[slowly]` on every voice-over take, plus a few mood tags such as `[quietly]`, `[dryly]`, `[wearily]`), and from the pause marks in the line (` | ` 0.5 s, ` || ` 1.0 s), sent to the voice as `[pause]` / `[long pause]` and then re-cut to exactly those lengths. The 48 takes are committed in `tools/voice/eleven/`; how they are made, reused and replaced is in [VOICE.md](./VOICE.md). `af_sarah` (Kokoro, 0.85) remains only as the stand-in for a beat that has no take.
- **Rules:** her mouth never moves on a `dee_vo` beat; captions mark the line "V.O." and set it in italics.
- **The Ring Buffer** (the band round the Clock Tower drum) was the narrator in the first cut. It stays in the city as a prop that prints benign kernel log lines, and Dee's last line compares her shell history to it.

### Pilot guests
- **ODETTE** (`bf_emma`, 1.0). A text-editor process on Writers' Walk; the victim.
  - **Personality:** precise, anxious, a little theatrical.
  - **Look:** 1.6 m. A slim capsule in navy-light `#5B6684`, a cream head, a tall mustard quill feather rising from the head, and an armful of cream pages. On the failed save her pages scatter and get stamped pink.
- **GABBY** (`af_bella`, 1.08). gabbyd, PID 1312, running as user `gabby`. A chatty logging daemon; innocent.
  - **Personality:** bubbly, oblivious and kind.
  - **Look:** 1.2 m.
    - A round pink (`#FF4F7B`) sphere body and a cream head with a mustard megaphone mouth-horn.
    - A pale-pink (`#FFC2D1`) diary ribbon runs from her pen down her street into the lift-1 cage with every line. Her pink tag-3 string (invisible until /proc is read) runs to the nameless lit house; the fresh `gabby.log` signpost is wired to a dark, empty house (planted clue C3).
    - Her keyring tags are 0, 1, 2 in cream and **3 in pink**.
- **ROTA** (`am_michael`, 0.95). logrotate, started by `logrotate.timer` (on this host at 00:00; see §7).
  - **Personality:** gruff, proud of tidy work, quick to own a mistake.
  - **Look:** 1.7 m. A stout navy cylinder in cream overalls, a push broom, and a mustard **pinwheel hat** that spins when he works and droops when he is sheepish. He carries a bale stamped ".gz".
- **SUDO** (`bf_isabella`, 1.0). The doorman to root.
  - **Look:** 1.85 m. A navy box body, a cream head, white gloves and a pink "#" lapel badge.
  - **Line:** one per episode, "Password, Detective." He speaks once per episode; sudo caches the credential for 15 minutes after each use, so after a longer gap he reappears silently with his glove out (Scenes 6 and 7).

### Non-speaking extras (pilot)
- **mini-Dees:** forked command children.
- **lift operators:** teal caps.
- **Library Lane concierges:** striped mustard caps, holding a rubber stamp.
- **the kernel crane:** a faceless mustard gantry crane on the Inode Yard rails.
- **Signal Post clerks:** teal, with a satchel of telegrams; they file telegrams in slots and never go up the cliff.
- **the night watchman** (PID 0): a lantern on an empty stage, seen in the cold open.

### Series recurring residents
- **Mother Init**, PID 1 (`af_nicole`): a stately white box with a "1" brooch who adopts orphans and reaps the dead.
- **Foreman kthreadd**, PID 2 (`bm_george` doubling): a hard hat marked "2".
- **The Bailiff**, kswapd (`af_sky`): a clipboard and tape measure.
- **The Reaper**, the OOM killer (`bf_isabella` doubling). **An office, not a resident**: the OOM code runs in whichever task ran short of memory. He is played as a polite clerk at the Allotments desk, with a ledger of oom scores. `af` is held for future guests.

---

## 4. The mystery: logic

### The setup
- The root filesystem is a single **ext4** partition on NVMe, `/dev/nvme0n1p2`. df reports its size as **100G**, and it holds `/home` and `/var`.
- **gabbyd** (PID 1312, user `gabby`) opened `/var/log/gabby.log` long ago with `O_WRONLY|O_APPEND` and writes through **fd 3** forever. It catches SIGHUP and, when it gets one, closes and reopens its log by name. That is a feature of the program, not of the kernel.
- **Rota's old rule** (`/etc/logrotate.d/gabbyd`) is `size 20G`, `rotate 4`, `compress`, `create`, with **no postrotate signal**.

### Timeline
1. **00:00.** `logrotate.timer` fires. The diary is past 20G, so Rota's run does the following:
   - **renames** `gabby.log` to `gabby.log.1` (lift 82); the inode is unchanged, so Gabby keeps writing into it;
   - **creates** a fresh empty `gabby.log` (lift 257, `openat` with `O_CREAT`);
   - **compresses** `gabby.log.1` to `gabby.log.1.gz` (2.1G);
   - **unlinks** `gabby.log.1` (glibc `unlink()`, lift 87).
   The link count drops to 0, but Gabby's fd 3 still references the inode, so the kernel keeps it. ext4 puts it on its **orphan list**.
2. **00:00 to about 07:45.** Gabby keeps appending to a file that no longer has a name, and it grows from 20G to about 31G. du can't see it; df can.
3. **About 07:45** ("since breakfast"). Free space reaches ext4's 5% root reserve. Every non-root writer now gets **ENOSPC**, including Gabby, whose pen "skips", and Odette at 09:20. The hidden file stops growing at 33,281,782,417 bytes (just under 31 GiB).
4. **About 10:30.** The fix:
   - Dee checks that Gabby catches SIGHUP (`SigCgt: …4001`), then sends it.
   - Gabby closes fd 3, which was the last reference, and the kernel evicts the inode and frees all its blocks.
   - Gabby opens `gabby.log` by name and gets fd 3 again: the lowest free number.
   - df: Used 64G, Avail 31G, 68%.
   - Odette's `draft.txt` (Scene 4) is an old file from 30 November: juno could not write a new one with the disk full. `ln` only adds a directory entry, which fits in the existing directory block.

### Numbers check
- **Reserve:** ext4's default reserve is 5% (`mke2fs -m 5`), so 5G of the 100G.
- **Before the fix:** Used 95G and Avail 0, so Use% = 95/(95+0) = **100%**. du of named files is 64G (including the 2.1G .gz). The gap is **31G**, the hidden inode.
- **After the fix:** Used 64G and Avail = 100 − 64 − 5 = 31G. Use% = 64/(64+31) = 67.4%, which df **rounds up** to **68%**.
- **Rounding:** `df -h`, `du -h` and `ls -lh` round up, so the hidden file must be < 31 GiB: named 63.99G -> du 64G; Used 94.99G -> 95G; after the fix Avail 30.996G -> 31G, Use% 67.4% -> 68%.
- **The C2 arithmetic:** at midnight, 20G was "thrown out", but 31G is missing now. 61.9G of other files + 2.1G .gz + 31G hidden = 95G. ✓

### Clue chain (every clue is on screen before the reveal)

| # | clue | where | what it tells you |
|---|---|---|---|
| C0 | In the cold open, the "gabby.log.1" sign is pulled but the house stays lit, with Gabby's ribbon still pouring in | S1 | (seen, not yet understood) the deletion didn't stop anything |
| C1 | `df` Used 95G vs `du` 64G | S3 | 31G is in use that no name accounts for |
| C2 | Rota threw out 20G, but 31G is missing | S4 | whatever it is has grown since midnight, so something is still writing |
| C3 | The fresh `gabby.log` is **0** bytes (dark windows in its house, and the `0` on the ls card), yet Gabby never stops talking; her ribbon still runs into lift 1 with every line | S1, S4 | Gabby isn't writing to the file with that name |
| C4 | Hard-link demo: same inode number, links 2 → 1; strace shows `unlinkat(…) = 0` | S4 | rm removes a *name*; the file lives on while other references remain |
| C5 | `readlink /proc/1312/fd/3` gives `/var/log/gabby.log.1 (deleted)` | S6 | Gabby has held that inode since before midnight. ".1" is the name Rota gave it just before removing it |
| C6 | `stat -L` gives 33,281,782,417 bytes, **0 links** | S6 | it is the missing 31G, and it has no name anywhere |
| C7 | Gabby: "my pen's been skipping since breakfast" | S7 | her own writes are failing too (ENOSPC), which is why the hidden file stopped growing |

### Red herrings (each raised fairly and ruled out on screen)
1. **"The disk is dying."** Ruled out (as far as the log can) by `sudo dmesg | grep -iE 'i/o error|ext4-fs error|nvme nvme0'`, which shows only two boot lines from the NVMe driver and no I/O errors: the disk isn't complaining. Health proper comes from SMART (`nvme smart-log`). A full disk produces no kernel log message at all.
2. **"Ninety-five of a hundred shouldn't be full."** That is the ext4 5% root reserve. It is real and normal, and it explains 5G, not 31G.
3. **"Rota didn't really throw it out."** His `ls` shows the .gz bale and the empty fresh log exactly as he said. Rota did his job; the trouble is what "throwing out" means.

### The mechanism, stated plainly (and how it is staged)
1. A file **is** an inode: the filesystem's record of size, owner, permissions and which blocks hold the data. **A name is a directory entry** (a link) that points at the inode, and the inode counts its links. *Staged as:* signposts on Heights streets, wired down to houses in the Inode Yard.
2. `rm` (`unlinkat`, 263) and logrotate's removal step (`unlink`, 87) each remove one name and decrement the link count. Neither destroys data.
3. **Opening a file** gives the process a **file descriptor**: a small number in its own table. That number points to a kernel open-file object (`struct file`), which holds a reference to the inode. *Staged as:* keyring tags, strings and turnstiles.
4. **The kernel frees an inode and its blocks only when its link count is 0 and nothing still references it:** no open file in any process, and no memory mapping.
5. **du** walks names, so it cannot see a file with no name. **df** reads the filesystem's own block counters (statfs), so it does count it.
6. **The fix** is to make the holder let go. Dee **sends SIGHUP to a program that catches it**, and the program reopens its log by name. The alternatives, on the tip card, are restarting the service or, as root, `truncate -s 0 /proc/1312/fd/3`.
7. **Prevention:** logrotate's `postrotate` sends the signal after every rotation (or use `copytruncate`).

### Concepts taught, in the order the investigation needs them
1. **System calls and error numbers** (S2). A program can't touch the disk itself. It rides a numbered lift, and the answer comes back as a result or an error number. The kernel says −28; libc hands the program −1 with errno 28, ENOSPC.
2. **df vs du** (S3). df reads the filesystem's own books; du adds up every file it can find by name. When they disagree, something without a name is using space. (Bonus: ext4 keeps 5% for root.)
3. **rm only removes a name (unlink)** (S4). strace shows `unlinkat(...) = 0`: the request is to remove a name, not to destroy data.
4. **Inodes and link counts** (S5). The real file is an inode. Names are signposts pointing at it, and the inode counts them; one file can have two names, or none.
5. **/proc and file descriptors** (S6). /proc is a window into the kernel, printed on demand and never stored. `/proc/<pid>/fd` lists a process's open files by descriptor number, and a file whose name is gone shows "(deleted)".
6. **The last-reference rule** (S6). Space is freed only when no name points at the file and nobody holds it open or mapped.
7. **Signals and handlers** (S7). A signal is a message the kernel delivers. Its default action may end the program, unless the program catches it; `SigCgt` in `/proc/<pid>/status` shows which signals it catches. Gabby catches SIGHUP and reopens her log.

---

## 5. Pilot outline (the full beat-by-beat is in `script.json`)

1. **Cold open, midnight.** A crane up from the harbour; the city in section; Dee's voice-over introduces the city and herself. Rota's midnight rotation: the sign is pulled, the house stays lit. Title card.
2. **The failed save.** Odette rides lift 1; the ticket comes back "−28", restamped "−1 / errno 28". Dee arrives.
3. **The books.** df (100%), the root reserve, sudo du (64G), Sudo's cameo, the bar diagram (31G missing), dmesg (no complaints), and the turn toward the night janitor.
4. **The janitor.** Rota's account, `ls -lh` (empty fresh log, 2.1G bale), the C2 and C3 inferences. Tracy is forked; the hard-link (`draft.txt` / `nickname.txt`) plus `strace rm` demo.
5. **Not its name.** Inode Yard: the hard-link house goes 2 → 1, then a replay of the midnight shot in section tint (1 → 0, still standing).
6. **The newsstand.** Pip; `ls` and `readlink` on /proc/1312/fd (the strings print in); `stat -L` (Links 0). The rule (with a "WHEN IS SPACE FREED?" card), and the register snap.
7. **The hang-up.** Gabby's "skipping pen" (-28, Odette's wall); `SigCgt` check; `sudo kill -HUP` (the mini-Dee rides lift 62 down; the Post files the telegram in slot 1312; the lift operator hands it to Gabby with her next ticket); she reopens her diary by name.
8. **The house comes down.** The inode folds flat; df 68%; Odette saves; Dee's tip card.
9. **Tag.** Rota's new rulebook with postrotate; a fresh Tracy on Rota's test sweep: "Hi! I'm Tracy. Have we met?"; Dee's sign-off, comparing her history to the kernel's drum; title card for next episode.

Spoken words: 1046 over 65 beats (counted from the spoken `say`, else `line`; a hyphenated word counts as two), 848 of them Dee's. Running time 11:00.8 at 95 words a minute (the first voiced cut, counted the same way, was 772 words in 6:39.6).

**Pacing.** Slow, gap-paced, expository noir: a dense line is delivered a clause at a time, with room to take each idea in. Measured on the voiced cut (`src/data/timed.json`, clause spans `segs`):
- Dee speaks at about 118 wpm across her lines, pauses inside them included (voice-over 116, on screen 124; it was 182 in the first cut); the Kokoro guests at about 143;
- 211 breaths of 0.4 s or more, one every 5 words (one every 17.5 before); 95 silences of 1 s or more; the longest talk without a 1 s break is 13.6 s (a janitor exchange; it was 27.3 s);
- 20 s of picture and music before the first word, and 12 s after the last;
- 20 pauses of 2 s or more between lines, 8 of them 4 s or more, the longest 9.9 s;
- a breather minute in the Inode Yard, and tight 0.2–0.3 s exchanges between characters;
- per scene, in seconds: cold open 122.7, failed save 50.9, books 89.3, janitor 77.9, not its name 76.5, newsstand 75.9, hang-up 74.1, house down 41.0, tag 50.0.
Authored with `scene.lead`, `scene.tail`, `beat.gap` and `beat.hold` in `script.json`, plus the pause marks inside a line (` | ` 0.5 s, ` || ` 1.0 s; captions page at the long marks and never show them). A `dee_vo` beat that introduces a concept or names two or more technical terms gets 0.4 s more hold (9 beats, marked `"breathe"` in timed.json). `tools/tts.py` lays out the audio and `src/timeline.js` mirrors it.

**Score.** `tools/music.py` synthesizes an original noir-jazz score (upright bass, brushes and ride, Rhodes, vibes, pads) from `scene.music` cues and `beat.sting` hits, ducks it about 12 dB under speech, and mixes `public/soundtrack.mp3` at about −16 LUFS. Its theme, "Thirty-One", is original note data in the script. Nine cues, one per scene.

---

## 6. Future episodes

1. **EP2 "The Funeral Nobody Attended"** (Task Hall, Init Hill). A dead resident still holds its PID, and `kill -9` does nothing.
   - **Mechanism:** a zombie. The child has exited, but its parent never calls `wait()`. Exit has already closed all its files and freed its memory; only an exit status and a PID remain.
   - **Clues:** `ps -o pid,ppid,stat,cmd` (state `Z`, `<defunct>`); `State: Z (zombie)` and `PPid:` in `/proc/<pid>/status`; `ls /proc/<pid>/fd` is empty.
   - **Fix:** make the parent reap, or end the parent, so that Mother Init (or a subreaper) adopts the zombie and reaps it.
   - **Container coda:** an app that runs as PID 1 never reaps, which is why tiny inits such as tini exist.
2. **EP3 "Who Killed Process 4471?"** (the Allotments; the Reaper's desk). The database is killed overnight.
   - **The confession:** dmesg shows `Out of memory: Killed process 4471 …`.
   - **Twist (graft from `town`):** `/tmp` is **tmpfs** with **no swap**. A small daemon is still writing into a **deleted** /tmp log; the pilot's rule, now in the memory district. Those pages count as `shmem` in the Mem-Info dump. Because the file is written through a descriptor and never mapped, it is in **nobody's RSS**, so the Reaper's scale (RSS + swap + page tables, adjusted by oom_score_adj) can't see it and he kills the biggest tenant he can see.
   - **Evidence:** `free` shows "shared"; `df` reads /tmp as 100% while `du` finds 16K; `/proc/<pid>/status` shows VmRSS for the holder.
   - **Fix:** truncate through `/proc/<pid>/fd`.
   - The Reaper is played as an office: the code runs in whichever task ran short.
   - **Caveats:** state the plain global OOM; systemd-oomd and cgroup OOM are covered in EP6.
3. **EP4 "The Line That Never Moved"** (Theatre and Block Yard). Load average is 40 on a machine whose CPUs are idle.
   - **Mechanism:** tasks in uninterruptible sleep (`D`) waiting on a hung NFS server. Linux counts D-state tasks in the load average.
   - **Clues:** `ps -eo pid,stat,wchan:30,comm`; `/proc/<pid>/stack` (root only); `task … blocked for more than 120 seconds` from the hung-task detector, where it is enabled.
4. **EP5 "The Sixty-Five Thousand Five Hundred and Thirty-Seventh Byte"** (IPC Tubes). A parent and child freeze, but only on big inputs.
   - **Mechanism:** pipe deadlock. The child blocks writing into a full 64 KiB pipe, while the parent waits for the child to exit before reading.
   - **Clues:** `strace -p` shows each side stuck in `write` and in `wait4`; `/proc/<pid>/fd` shows matching `pipe:[inode]` numbers on both sides.
5. **EP6 "Linux Ate My Memory"** (Page Cache and Allotments). `free` shows almost no free RAM on an idle box.
   - **Mechanism:** the page cache. `available` (MemAvailable) is the honest number, and a big file reads faster the second time.
   - **Cameo:** the Bailiff (kswapd) reclaiming.
   - **Coda:** dirty pages and writeback, and why you `sync` before pulling a USB stick.
   - **Also:** cgroup v2 `memory.max`, "Memory cgroup out of memory", and systemd-oomd.
6. **EP7 "Too Many Open Doors"** (Daemon Row and VFS). A web daemon gets EMFILE.
   - **Mechanism:** a descriptor leak hitting RLIMIT_NOFILE.
   - **Clues:** `ls /proc/<pid>/fd | wc -l` climbing; `Max open files` in `/proc/<pid>/limits`; leaked descriptors showing as `socket:[…]`, traced with `ss -p`. It recalls the pilot's keyrings: a resident buried in a thousand tags.
7. **EP8 "The Port That Was Already Taken"** (Socket Exchange and Copy Shop; graft from `depth`). A restarted server can't bind port 8080 ("Address already in use"), even though the old server is gone.
   - **Mechanism:** `ss -ltnp` shows the listening socket held by a helper child the old server forked. The child **inherited the descriptor** because it lacked close-on-exec (`O_CLOEXEC`/`SOCK_CLOEXEC`).
   - **Teaches:** fork and exec inheritance of descriptors, and why `SO_REUSEADDR` doesn't fix this.

8. **EP9 "Membership Has Its Privileges"** (owner's idea; see `story-ideas.md`). Someone has quietly joined **the Wheel**, the guild whose members may ask Sudo for root's keys.
   - **Clues:** `diff /etc/group- /etc/group` (shadow-utils keeps the previous copy); `journalctl _COMM=usermod` shows `add 'mallory' to group 'wheel'`.
   - **Kernel twist:** the kernel knows no group names, only GID 10 in each process's credentials, copied at login by `initgroups()`/`setgroups()`. `Groups:` in `/proc/<pid>/status` shows a running session still holding 10 after the name was scrubbed from /etc/group: added, logged in, removed to cover tracks.
   - **Teaches:** UIDs and GIDs are numbers to the kernel; /etc/group is a record, not the truth for running processes; sudoers `%wheel`; why you log out and back in for a new group.
   - **Needs:** a distro that uses `wheel` for sudo (Arch, Fedora/RHEL). Debian and Ubuntu call it `sudo`. A Wheel guild hall on the Heights, next to Terminal Row.

9. **EP10 "Big Trouble in Little Endian"** (owner's title; see `story-ideas.md`; Socket Exchange and the harbour). A web server swears it is listening on port 8080, but every client gets "Connection refused".
   - **Mechanism:** the code sets `sin_port = 8080` without `htons()`. Ports go on the wire big-endian (network byte order); this machine is little-endian, so the two bytes `1F 90` are stored backwards and the kernel binds port `0x901F` = **36895**.
   - **Clues:** `ss -ltnp` shows the server on `*:36895`; Tracy's `strace` shows `bind(3, {sa_family=AF_INET, sin_port=htons(36895), …}) = 0`; `lscpu` says `Byte Order: Little Endian`.
   - **Red herring that teaches:** `/proc/net/tcp` prints 127.0.0.1 as `0100007F` (the address is printed in host byte order, so it looks backwards), but the port as `901F` (already converted). One column reads backwards and the other doesn't.
   - **Twist:** the program came off a big-endian freighter (s390x) in the harbour, where a missing `htons()` changes nothing. That's why it "always worked".
   - **Fix:** `htons(8080)`. **Teaches:** byte order, network byte order, `htons`/`ntohs`, reading `ss` and `/proc/net/tcp`, why code that works on one architecture fails on another.

---

## 7. Technical verification notes (Linux 6.x; version and config differences called out)

**System calls**
- **ENOSPC** is 28 (`asm-generic/errno-base.h`). The raw syscall returns −28; the glibc wrapper returns −1 and sets errno to 28.
- **Lift numbers** are x86-64: read 0, write 1, close 3, mmap 9, munmap 11, brk 12, ioctl 16, pipe 22, socket 41, connect 42, sendto 44, recvfrom 45, clone 56, execve 59, wait4 61, kill 62, rename 82, unlink 87, readlink 89, ptrace 101, syslog 103, statfs 137, getdents64 217, exit_group 231, openat 257, newfstatat 262, unlinkat 263, pipe2 293, statx 332. On arm64, unlinkat is 35.
- **Who rides which lift:** logrotate calls `unlink()` -> syscall 87; coreutils `rm` calls `unlinkat` -> 263, which is why Tracy's demo uses rm. `ls` rides `openat` (257) then `getdents64` (217); coreutils `readlink FILE` calls glibc `readlink()` (89); `stat` (coreutils 8.32+) uses `statx` (332).
- **ENOSPC comes from the filesystem's free-block accounting**, not from the device; df asks the filesystem the same question through statfs. Hence Dee's "the kernel says the filesystem's full".
- **ENOSPC timing:** ext4 with delayed allocation reserves blocks at `write()` time, so ENOSPC comes back from `write()` itself. On NFS and some thin or copy-on-write setups it can surface only at fsync/close.

**The root reserve**
- ext4 reserves 5% of blocks for root by default (`mke2fs -m 5`, changeable with `tune2fs -m`).
- Unprivileged writers (`juno`, `gabby`) get ENOSPC while root could still write into the reserve. That is why the root-run logrotate succeeded at midnight, and why df shows Avail 0 and 100% before the raw free block count reaches zero.

**df and du**
- **df** uses statfs. "Avail" is `f_bavail`, and Use% = Used/(Used+Avail), rounded up.
- **du** walks directory entries with `getdents64` and `newfstatat`. `-x` stays on one filesystem.
- **Small gaps** between the two (metadata, the journal) are normal. **Other real causes** of big gaps are files hidden under a mount point and btrfs snapshots; candidates for later episodes.

**dmesg**
- `kernel.dmesg_restrict=1` is the Debian/Ubuntu default, hence the sudo.
- Modern util-linux dmesg reads `/dev/kmsg` with openat and read (lifts 257 and 0, landing in VFS Plaza); `syslog(2)` (103) is only a fallback. The pilot's dmesg mini rides the file lifts.
- **The card's lines are real driver formats:**
  - `nvme nvme0: pci function 0000:01:00.0`
  - `nvme nvme0: 8/0/0 default/read/poll queues`
- **Why the pattern is `nvme nvme0`, not `nvme`:** a bare `nvme` also matches the ext4 mount lines that are always present when root is on nvme0n1p2 (`EXT4-fs (nvme0n1p2): mounted filesystem … ro with ordered data mode. Quota mode: none.` and the later `re-mounted … r/w`), and the partition line ` nvme0n1: p1 p2`.
- **What a real failure would print:** `nvme nvme0` also catches controller timeouts ("nvme nvme0: I/O 123 QID 4 timeout"); `i/o error` catches "I/O error, dev nvme0n1, sector ..."; ext4 trouble logs `EXT4-fs error`.
- No I/O errors means the disk hasn't reported failures, not that it is healthy; health comes from SMART (`nvme smart-log`).
- A full disk logs nothing.

**strace and rm**
- coreutils `rm` calls `unlinkat(AT_FDCWD, name, 0)`, and strace ends with `+++ exited with 0 +++`. strace pads the result to column 40.
- `strace rm …` launches rm: strace forks and execs it as its own child (the launch case, not the attach case), so rm is Tracy's child, not Dee's. Tracing your own child needs no special privilege.

**ln and ls -li**
- A hard link shares the inode number, and the link count is the third column.
- mtime is unchanged by `ln` and `rm` of the other name, so the timestamps match.
- The demo names are `draft.txt` and `nickname.txt` (not `copy.txt`, which reads as a separate copy).
- draft.txt is an old file (Nov 30 17:12): juno could not write a new one with the disk full. ln only adds a directory entry, which fits in the existing directory block.

**logrotate**
- **Order of a run:** rename, then `create`, then postrotate, then compress (when `delaycompress` is not set), then remove the uncompressed `.1`.
- A rename keeps the same inode, so the daemon keeps writing into it.
- **The `.1` clue:** once the name is removed, `readlink /proc/PID/fd/N` returns the **last** path plus ` (deleted)`, so `gabby.log.1 (deleted)` is exactly what the kernel shows.
- `logrotate.timer` is OnCalendar=daily with AccuracySec=1h: it fires at a fixed host-specific moment in the hour after midnight; on this host, 00:00.
- logrotate removes the old file with glibc `unlink()` -> syscall 87 on x86-64 (not `unlinkat`), and renames with `rename()` (82). Directory entries change only through these lifts: Rota never repaints a sign by hand.

**/proc**
- procfs is generated on read.
- Root, or anyone with ptrace access to 1312, can still read the deleted file through `/proc/1312/fd/3` (`cp /proc/1312/fd/3 saved.log` is the standard recovery), so Dee says nobody can *find it by name*, not that nobody can read it.
- `/proc/PID/fd` and following its magic links need ptrace read access to the target (same user or root), hence `sudo ls`, `sudo readlink` and `sudo stat -L`.
- `/proc/PID/status` is world-readable (0444), hence the `grep SigCgt` without sudo.
- `readlink` prints the target without the quoting `ls -l` adds on a tty, which is one reason the card uses it. The other reason is that `ls -l` lines would exceed the 60-character card width.

**stat -L**
- It follows the magic link to the live inode and reports **0 links**. coreutils stat rides `statx` (332).
- The size is 33,281,782,417 bytes = 30.996 GiB, which df and `ls -h` count as 31G (they round up); the card carries a hand-lettered "= 31G, the way df counts".
- `%i` is the inode number, `%s` the size, `%h` the hard-link count.

**The freeing rule**
- A successful `write()` (Odette's 8192) means the data is in the page cache, not on disk; that needs fsync. Odette says "chapter twelve is in", not "safe".
- An inode with `i_nlink == 0` is evicted and its blocks freed when the last reference is dropped: the last close of the last `struct file` in any process (including children that inherited it through fork) and any memory mapping.
- ext4 records deleted-but-open inodes on its orphan list, or since 5.15 in an `orphan_file` on filesystems made with it, so space is reclaimed at the next mount after a crash.
- **Timing:** ext4 frees the blocks during the final close and df reflects them within moments. Very large files take a little time to release, and ext4 returns freed blocks to the allocator around journal commits (default every 5 s).
- XFS (5.19+) inactivates inodes in the background, so its free count can lag briefly.

**Signals**
- **SIGHUP's default action is to terminate.** Reopening logs on SIGHUP is a userspace convention the program must implement.
- **`SigCgt`** is a hex mask in which bit (n−1) means signal n. `0000000000004001` means SIGHUP (1) and SIGTERM (15) are caught.
- **Delivery:** `kill` (lift 62) marks the signal pending on the target and wakes it from an interruptible sleep; the handler runs on the target's next return to user mode (after a system call or an interrupt; a target running on another CPU is kicked with an IPI).
- **SigCgt says only that a handler is installed**, not what it does; what Gabby does on SIGHUP comes from her manual.
- **Who sends it:** `sudo kill` runs an external kill program as root, since the bash builtin isn't what sudo executes. Root is needed because gabbyd runs as another user.

**The reopen**
- The handler closes fd 3 and opens `gabby.log` with `O_WRONLY|O_APPEND|O_CREAT`. `open` returns the lowest free descriptor, so the new tag is 3 again.

**Truncating through /proc (tip card)**
- `truncate -s 0 /proc/PID/fd/N` opens the same inode through the magic link and frees its blocks at once.
- If the writer is not using `O_APPEND`, its next write lands at the old offset and makes a sparse file. The space is still freed.

**Finding deleted-but-open files (tip card)**
- `lsof +L1` lists open files with fewer than one link (the card comments it as "open files with no name").
- The `find /proc/[0-9]*/fd -lname '*(deleted)'` search also lists `/memfd:… (deleted)` entries, which are anonymous memory files and should be ignored.

**Logging**
- Many modern services log to the systemd journal instead of files. The pilot uses a classic file-logging daemon, and the trap applies to any process holding any deleted file.

**Scheduler**
- EEVDF has been the default fair scheduler since Linux 6.6 (CFS before it).

---

## 8. Judges' problems and how each was fixed

| problem raised | fix |
|---|---|
| Title "The Ghost in Slash Var" puns on *Ghost in the Shell* | Renamed: series **KERNEL CITY**, pilot **"The Missing Thirty-One"**. |
| Empty `dmesg --level=err,warn` card is idealised | Now `sudo dmesg \| grep -iE 'i/o error\|ext4-fs error\|nvme nvme0'`, which shows two benign NVMe boot lines and zero I/O errors. |
| Signal runner went UP lift 62; Rota pulled the bell while Dee's card ran the command | Dee's sudo mini-Dee rides lift 62 **down**. The Signal Post **files** the telegram in slot 1312, and the lift operator hands it to Gabby with her next ticket. Rota only says he should have sent it. |
| No check that Gabby catches SIGHUP | A `grep SigCgt /proc/1312/status` card (`…4001`, captioned bit 0 = SIGHUP) comes before `kill -HUP`. |
| Freeing rule omitted mmap | The narration says "holds it open **or mapped**". |
| Riso look overlapped `town`; noir less distinctive than `depth` | The look became **Paper Section**: a paper model shown in section, with hatched cut faces, a lamplit kernel at a fixed hour, and a lighter effects stack (one post pass, inverted-hull outlines, no 12 fps wobbling edges, no palette inversion). |
| "The Ring" collided with the ring-buffer narrator | The kernel tier is renamed **the Undercliff**. |
| Horseshoe overview made districts tiny; arc coordinates hard to build | A rectangular terraced amphitheatre on a ±200 m grid, with explicit positions and footprints, columns, and lifts above their districts. |
| strace traced a throwaway file | The demo now has a purpose: a hard link (`ln`, `ls -li` showing links 2) is unlinked under strace, then `ls -li` shows links 1. It is real evidence for how rm works, and it feeds Scene 5. |
| Scene 3 too dense | Each card has its own beat, and the bar diagram gets its own line. Sudo's cameo is two words. |
| Too many / too wide cards | Every card is ≤ 60 characters per line. `ls -l /proc/…/fd` (79 characters) became `ls` + `readlink`; `stat` uses `-c` for a one-line answer. |
| Exact-GiB size coincidence (raised against `depth`) | The hidden file is 33,281,782,417 bytes (just under 31 GiB, so df's round-up still prints 31G), not a round number, and its growth since midnight is a stated clue. |
| `$`→`#` badge implied the shell became root | Dee keeps `$`; only her sudo children wear `#`. |
| Tag mixed two teasers (raised against `depth`) | One teaser only: EP2, the zombie. |

**Grafts used:**
- **From `depth`:**
  - the section-cut look and the rule that the camera goes anywhere but characters only ride lifts;
  - the column grid, with each lift above its district;
  - a kernel lit at one fixed hour;
  - the crime shown in the cold open and replayed at the reveal;
  - the `SigCgt` check;
  - the pink circle on key tokens, the 1.5 s card hold and the RMS-driven mouths;
  - "the Reaper is an office";
  - the CLOEXEC episode.
- **From `town`:**
  - mini-Dee forks with program names on their hats, reaped in a puff;
  - strings invisible until /proc is read;
  - glyph landmarks ("/", "1", "O", "$");
  - the vDSO Talking Clock;
  - the tmpfs/OOM case as EP3.

---

## 9. Fact-check log

Applied to `script.json` and this file. The script is now 9 scenes, 65 beats, 750 spoken words. Several newcomer fixes added beats, so lines elsewhere were tightened to stay within the 550–750 budget. Where a suggested wording was too long, the substance was kept in fewer words.

**Wrong (all fixed)**
1. **df/du rounding.** The hidden file is now 33,281,782,417 bytes (just under 31 GiB) on the stat card, in §4 step 3, C6, §7 and §8. Rounding note added to the Numbers check.
2. **dmesg pattern.** Now `grep -iE 'i/o error|ext4-fs error|nvme nvme0'` (60 chars), showing two boot lines and no partition line. The stage says two lines. §4 red herring 1 and §7 updated, including why a bare `nvme` would also match the ext4 mount lines.
3. **draft.txt under ENOSPC.** The file now dates from Nov 30 17:12 on all three ls lines. Added a note in §4 and §7.
4. **logrotate uses unlink (87).** In the cold open Rota now rides lift 87. Lift 87 was added to the_cliff, the §2 lift list, the ASCII row and §7, together with the note on rm vs logrotate.
5. **Lifts for ls, readlink and stat.** `ls` rides 257 then 217, `readlink` rides 89 and `stat` rides 332. Lifts 89 and 332 were added to every lift list.
6. **"Nobody can read it."** Dropped. The line is now "You're writing in a house with no address, kid, and it's eating the disk." The issue's wording ("Nobody can find it by name, …") was correct, but it was cut for the word budget. The /proc recovery path is noted in §7.
7. **"Kernel" undefined.** Now defined: "the kernel, Linux's core, which runs the hardware". The intro is split across beats.
8. **Rota and Gabby not introduced.** The cold open now introduces them: "Gabby, a background program, fills her diary, a log file. Rota, the log janitor, does his rounds."
9. **"Filesystem" and df undefined.** Dee now says "df, disk free, reads the filesystem's ledger…". The words "the disk's ledger" were dropped to save words.
10. **ext4 and root undefined; why sudo.** Split into two lines: "ext4, the filesystem, holds five percent back for root, the administrator." and "Now du, disk usage, … For locked doors, Sudo lends root's keys."
11. **Leap to the janitor.** Added Dee: "Not the disk, then. Something changed overnight. Who works nights? The janitor."
12. **/proc never named.** Pip now says "This is /proc: news on every running program, printed as you ask."
13. **"Signal" undefined.** Added the narrator line "A signal is a note the kernel delivers. A hang-up would normally end her."

**Misleading (all fixed)**
14. **strace launches rm.** The rm mini now pops out of Tracy. Noted in §1, §3 and §7.
15. **Signposts repainted by hand.** Every sign change now follows a lift ticket (82 rename, 257 O_CREAT, 87 unlink). Rule added to §1 and §7.
16. **SigCgt overclaim.** The mask now only says that she catches it. What she then does comes from "her manual" (a stage insert of a manual page).
17. **Sudo's 15-minute cache.** Sudo now makes silent cameos in newsstand beat 1 and the kill beat. The cast entry and §3 are updated.
18. **ENOSPC is the filesystem's.** Dee now says "The kernel says the filesystem's full. Let's check its books." This merges the two suggested fixes. Added to §7.
19. **udev newsboy.** He is now udevd, a Heights resident, who reads a uevent noticeboard via netlink. Updated in the script and the district table.
20. **IPC Tubes without lifts.** Lifts 22 and 293 now sit above it. The subsystem is now "pipes and FIFOs (pipefs)", and AF_UNIX boxes moved to the Socket Exchange.
21. **cgroups only on containers.** Now reads "containers (namespaces; cgroups)". Every house gets a meter, and the Daemon Row houses show one.
22. **Ring buffer joke unset.** The cold open now says "When full, I write over my oldest lines."
23. **Gabby's ribbon and the shelf diary.** The hole and the shelf diary are gone. The ribbon now feeds lift 1 on every line. The fresh sign is wired to a dark, empty house, and C3 is now "dark windows + 0 on the ls card". The hang-up beat lights that house after the reopen. Updated in cast, Daemon Row, C0, C3, the janitor, the hang-up and §1/§3/§4.
24. **The tossed file ambiguous.** Rota now names gabby.log.1 as the file he baled and tossed. His lines follow logrotate's real order: rename, create, compress, remove.
25. **Clues stated, inferences not.** Dee now spells them out: "So it's still growing." and "Where's she writing?"
26. **Tracy unmotivated, and "every case".** Added Dee's line "Let's see what 'tossing' asks the kernel." Tracy is now "Fresh every run".
27. **copy.txt.** Renamed to nickname.txt on the cards, in the stage directions and in §7. The strace line is padded to column 40, as strace does.
28. **Freeing rule given away early.** The line is off the Scene 5 card. It now has its own "WHEN IS SPACE FREED?" card on the rule beat.
29. **Leap to Gabby.** Dee now motivates it: "Gabby talks nonstop, but her new diary's empty."
30. **33 billion vs "thirty-one".** Added a pink note on the card, "= 31G, the way df counts", plus a §7 note.
31. **"Ring her bell".** Replaced with a hang-up telegram in Rota's line, Dee's line and the tag. Bells stay interrupts.
32. **"kill" reads as killing.** Dee now says "It's called kill, but it only delivers the telegram."
33. **The telegram's route.** The clerk files the telegram in slot 1312, and the lift-1 operator hands it to Gabby with her ticket. The "Undercliff mirror" door is gone. §2 Telegrams, the district table and §8 are updated.
34. **Pink circle on 68%.** Moved to Avail 31G. The narrator line is now "The kernel took back all thirty-one gigs." This folds in the "back on the shelf" tag; the shelf image stays in the stage directions.
35. **Tracy at the tag.** He now comes fresh from a strace of Rota's test sweep, and says "Hi! I'm Tracy. Have we met?" Dee answers "Every time."

**Unclear (fixed unless noted)**
36. **"Process" undefined.** Defined in the cold open.
37. **"Bale it".** Now "bale a copy"; the fresh file and the original are both named.
38. **"The C library".** Now "the library clerk". The card keeps "libc".
39. **Login shell / pts/0.** Now "the program in a terminal window. She runs what you type."
40. **"Types" vs "runs".** Now "runs".
41. **Sudo and the # badge unexplained.** Partly fixed. Dee's line says Sudo lends root's keys, but the narrator's "Hash badge means root" was cut for the budget. The badge still reads visually: `#` on the mini, while Dee keeps `$`.
42. **Long captions.** Every caption is now ≤ 107 characters, and the long beats are split.
43. **dmesg beat jargon.** Now "She read me, the kernel's log: driver start-up notes, and no read or write errors." This also covers the nit that a quiet log doesn't prove the disk is healthy.
44. **/var/log.** Dropped from speech: "You swept the log folder."
45. **Inode pronunciation.** The say text is "eye-node", and the line now reads "It's an inode, this house: …".
46. **"Still inside".** Now "still holding the door".
47. **"The usual".** Pip's 0/1/2 sentence was cut, which removes the "usual what?". Pip now goes straight to "Look at three".
48. **"Mapped".** Now "or mapped in memory". The tick is mustard; green is outside the palette.
49. **"Block" undefined.** The word is gone.
50. **Plural "every block".** Covered by 34.

**Nits**
51. **"Not one I/O error ≠ healthy".** Fixed (43, and §4/§7).
52. **Clock Tower lift 103 vs read lift.** Two nits conflicted here. I kept the /dev/kmsg version, which is technically right: the dmesg mini rides 257 then 0, and a pneumatic line carries the band's lines. I declined "rides the Clock Tower lift (103)", because modern dmesg doesn't use syslog(2). Lift 103 is now labelled "the old door".
53. **logrotate order.** Fixed (24).
54. **Signals on any return to user mode.** "She gets it when she next comes back up." §2 and §7 mention interrupts and IPIs.
55. **Odette "safe".** Now "Chapter twelve is in." The page-cache note is in §7.
56. **init_hill "every user process".** Now "almost every", with the subreaper; the kthreadd helpers are in §2.
57. **Per-CPU stages.** Now "each hardware thread".
58. **Column names.** Renamed.
59. **logrotate.timer.** Now OnCalendar=daily, AccuracySec=1h, 00:00 on this host. Updated in the cast and §7.
60. **"Noon" light.** Now 10:35, bright sun, in the script and the §1 table.
61. **Odette's line "brought me back this".** Now "brought back this".
62. **failed_save Dee ending.** Merged with 18.
63. **"Same wall Odette hit".** Added. Dee now opens the hang-up with "Gabby."
64. **SigCgt card title.** Now "SigCgt: the signals she catches. 1 = hang-up (HUP)". Only bit 0 is lit.
65. **lsof +L1 comment.** Added (52 chars).
66. **Not its name, Dee's question.** It now gives the reason: "the space is still used".
67. **Logline and Tracy.** Fixed.
68. **Word count.** Recomputed in §5.
69. **fd 4 payoff ("Odette wrote through number four").** Declined. It is a nit, and adding it would push the script past 750 words. The `write(4, …)` card still stands as an unexplained detail.
