# Kernel City: Motherboard Town, the living board (`?world=board`)

`?world=board` plays the same pilot (script, voice, score, timing, scenes, cameras, toon cast) on a
circuit board that is alive. It is the third world, after the default "Brass & Pneumatics" city and
Text Mode (TEXTMODE.md). Without the switch nothing changes.

The owner's brief: a city like the set lab's **Motherboard Town** (`src/world/sets/pcb`, stills via
`node tools/set-snap.mjs --take pcb`, written to the ignored `out/sets/pcb/`), **lighter on the camera effects**, and a **living computer** environment that takes
its feeling from Flying Lotus, *Putty Boy Strut* (dir. Cyriak): "I don't want the cartoony aspect so
much as the characters and buildings and feeling of living ecosystem." So: electronics that grow,
graze, build, bloom and replicate like a landscape, rendered with the pcb take's physically based macro
materials. No ink outlines, no cel shading, no drawn style, and nothing copied from the video: every
creature and growth form here is our own.

The take it grew from: the judged look test (December 2026) between three prototypes, `grazers`
(winner), `overgrowth` and `organism` (the prototypes were not kept in the repo). What was
kept from each is listed in §5 and §6.

## 1. The rule of the world

**The ecosystem is the running system.** Processes are inhabitants. I/O walks the traces. Activity
opens blossoms. The full disk stalls growth around storage; the crisis reads as a regional blight in the
landscape, not in a prop. Freeing the space at `house_down` lets everything grow again, in a visible
flush. Every behaviour is tied to story state the city API already gets (`update(state)`: t, scene,
beat, the plan's story defaults, the alarm) and is a pure function of t.

## 2. Look

- **Scale.** 1 m in the film is 1 mm on the board (the pcb take's scale): a SOIC-8 house is about
  5 x 7 m, a grazer about 1 m, a strider stands 8 m. Creatures at 1 m are the cast's scale reference.
- **Boards at the film layout** (`board/kit.js BOARD`, from `city/layout.js`):

  | level | film | board |
  |---|---|---|
  | `card` | the Heights, y = 40, z < Z.edge (-64) | the navy daughter card, 4 m thick, castellated half-via notch at every lift x |
  | hill | Init Hill, +3 m per ring | init's mezzanine stack: one navy card per contour |
  | cut edge | the cliff face, z = -64, y 15..40 | the card edge in section (FR4 core, copper planes, mask skins); the boundary |
  | `main` | upper Undercliff, y = 15, to Z.step (18) | the green motherboard |
  | `lower` | lower Undercliff, y = 6, to Z.quay (90) | the motherboard's lower tier (the terrace riser is its edge in section) |
  | `quay` | y = 1, z 90..122 | the plated front edge where hardware moors |
  | `bench` | the sea, y = 0, beyond | the cutting mat (10 mm grid, 50 mm majors), studio dark beyond |

- **Materials** come from the pcb take, imported (`sets/pcb/kit.js materials()`, `studio()`,
  `cuttingMat()`, moved there from `index.js` unchanged): FR4 weave under mask (`maskG` green, `maskB`
  navy), copper, ENIG `gold`, `solder`, `tin`, `nickel`, `epoxy`, `ceramic`, `ferrite`, `kapton`,
  `silk`, `alu`, sleeves. The board adds (`board/kit.js boardMaterials()`): creature `shell` (nickel
  domes), `leg` and `stalk` wire, spring-contact `petal` (gold, copper, tin by instance colour),
  `sleeveI`, `paperI` (log pages), enamelled-copper `vine`, `flex` (kapton and green flex leaves),
  `moss` (0201 parts), `dust`, and the glow materials `eye` / `led` (HDR instance colour).
- **Palette.** Green and navy mask, gold, copper, tin, black epoxy, cream paper. LED colours: warm
  amber, green, cool blue, warm white, yellow (`life.js HUES`). A shut LED is grey glass, never a dim
  colour (a dim amber reads as red).
- **Accent rule.** Red is reserved for **deleted, error, privilege**: the deleted house (LINKS 0), held
  blocks (the 31 tiles), the deleted file's heap LED, ENOSPC (the alarm, reject slips, the write
  packets that bounce), RING 0 / kill. Nothing else is red. Once freed, no red is left on the deleted
  house (clear the pcb take's static DNP marks). `kit.js RED` holds the only reds.
- **Light.** The pcb take's macro studio: a warm key from the softbox (shadowed; its frustum follows
  the director's `focusShadow` and resets to the wide every update), a cool rim, a hemisphere, and a
  soft top fill that holds the cast's faces against the LED pools. Environment: the studio PMREM.
  Blossoms light the board with **additive ground pools** (the `halo` pool), never point lights.
- **Cast.** The toon cast as is. It reads cleanly on navy and green. The cast's own lighting still
  takes the clockwork uniforms (`city/kit.js U`, kept running by the plan); the plan's lamp map puts
  soft warm pools where the plan's street lamps stand, so districts should stand LED street lamps on the
  plan's lamp positions.

## 3. Camera effects (`src/post-board.js`)

Photographic but restrained; wides read crisply.

| | value |
|---|---|
| chromatic aberration, registration fringe | none (`registrationAt` returns zeros) |
| depth falloff | autofocus on the nearest of five taps round the frame centre; strength 0.9 at focus <= 9 m, none at >= 18 m (every wide and establishing shot: the pass returns the frame); circle of confusion capped at 4 px (720p); only what lies **behind** the focus softens, nearer stays sharp (an off-centre speaker, a held card or a foreground sign is never the blurred thing) |
| bloom | UnrealBloom strength 0.33, radius 0.45, threshold 5 (linear HDR): weld tips and the hottest LEDs only; never the white paper or the softbox's mirror image in the gold (at 1.8 the lift-head gangplanks bloomed over the cast and their tickets) |
| vignette / grain | 0.16 / 0.006 (grain seeded by the frame's t) |
| tone map | ACES (OutputPass) at exposure 1.15 (`scene.userData.boardGrade.exposure` overrides) |
| overrides | `scene.userData.boardLens = { focus, aperture }` for one shot; `?boardpost=nodof,nobloom` debug |

The HDR is clamped to 0..64 and NaN-scrubbed before bloom: one bad pixel would otherwise bloom over the
whole frame (it happened: a `pow()` of a negative base in the vein shader).

## 4. The metaphor map per district (film layout)

Anchors are the plan's (`paper.anchor(name)`); districts derive every position from them.

- **Heights (user space), the navy card.** Each process is a chip with its PID on a door nameplate:
  init the TO-220 tower on its mezzanine stack (`init.door`, `init.hill`); gabbyd a QFP-44 with a
  quartz window over its die (`gabby.house*`, `gabby.window`); Dee's office (bash, PID 2048) a DIP-8
  (`dee.office*`); cron/logrotate Rota's yard (`rota.*`); the writers, daemons, terminals and gated
  estates as chip rows (`daemon.row`, `writers.walk`, `terminal.row`, `estates`); Library Lane the
  street along the edge with LED street lamps; signposts (`sign(name)`) as silkscreen name boards on
  pin headers, their wires bodge wires.
- **The edge (boundary).** The card's cut edge in section. Syscalls are castellated half-vias with gold
  lift cages riding header pins down (`lift(n)`, `CAGE`), the number and name on a header-block
  lintel, a red privilege lamp only over kill (62). Each lands on a via pad and runs into the
  sys_call_table.
- **Kernel, the green motherboard.** VFS the lidded BGA (`vfs.plaza`, "/" etched on the lid, its
  fanout the directory tree); the sys_call_table a long TSSOP along the concourse (`concourse`);
  the scheduler (`theatre`) a chip under a breathing finned heat sink; the clock tower (`clocktower`)
  the Y1 crystal, the heart; the ring buffer / dmesg a 20x4 character LCD (`ringbuffer`, kept clean:
  it is a story readout); /proc a female header wall, one hole per PID (`pip.*`, the newsstand);
  task hall, signal post, TTY switch, IPC tubes, socket exchange as chips and connectors in their
  districts (`script.districts`).
- **Inode Yard (Filesystem Row).** SOIC-8 houses, inode number laser-marked, links on the silk
  (`inode.yard`, `house(key)`); the deleted house `gabby.hidden` (LINKS 0) still soldered in; the 31
  freed-block tiles; the ext4 hall, orphan list and crane (`ext4.*`, `inode.crane`).
- **Harbour (hardware).** nvme0 the M.2 card docked in its slot (`nvme0.ship`), the eth0 jack and
  patch lead at the NIC pier (`nic.pier`), the interrupt exchange, device registry, module quay, the
  swap barge, the boot lighthouse out on the mat.
- **Signal** a pulse up a trace delivered as a slip of carrier tape; **errno** a QC reject ticket;
  **file descriptor** a bodge wire (fd 3: gabbyd to the deleted house).

## 5. The living board

### 5.1 State model (`life.js filmSys`, marks from `storyMarks(timeline)`)

`sys = { pressure, freed, freeAt, alarm, fd3, activity, mound, scene, beat, marks }`, computed every
render from the frame's state:

| key | meaning |
|---|---|
| `pressure` | 0 to 1 across cold_open (smooth from 10% to 95% of the scene), 1 from failed_save on |
| `freed` | smooth(0.42, 0.51) of house_down b0: the mark city.js flips the tiles on; `freeAt` = 0.465 |
| `alarm` | the city's alarm this frame (`U.uAlarm` after the plan and the director): the ENOSPC sting |
| `fd3` | 1 until hangup b9, then 0 |
| `activity` | scene base (`SCENE_ACT`) x 0.8 + 0.3 x lift traffic from the plan |
| `mound` | heap modules: 6 + 22 x (t / fd3Close), frozen at hangup b9, dismantled over 6 s from freeAt |

- **Storage field.** Districts register Gaussian pull sites (`life.storage`): Inode Yard (r 30), the
  deleted house (r 15, k 1.3), nvme0 (r 26), the VFS (r 22, k 0.55). `pull(x, z, y)` is their max.
- **Stall** = pull x pressure, lifted by the **free-wave** spreading from the deleted house at 8 m/s
  from freeAt (`freedAt`).
- **growClock** (overgrowth): within the field growth time runs at 3% x pull while the pressure is up;
  once the free-wave arrives the lost time is repaid over 5 s, so recovery is a visible flush. Closed
  form: `growTime = t - 0.97 pull ∫pressure` (the integral of the smoothstep is exact).
- **Continuity** (organism): every motion rate is constant; state only changes amplitudes.

### 5.2 Creature roster (city extras; the toon cast is separate)

1. **Grazers.** Nickel TO-can dome on a gold brim, epoxy belly, six bent-wire legs in a tripod gait,
   two lead antennae, one eye. Herds of 3 to 10 on stop-and-go pasture loops, dipping to graze. About
   8 herds: 1 on the card, 2 in the kernel fields, 1 along the quay, the rest in reef beds. The closest
   herd stays at least 4 m from Dee's mark in heights. Stalled: they stand idle and do not graze.
2. **Porters.** DIP bodies on their own gull-wing legs, carrying cream log pages or black block chips
   in file along traces. Under pressure they queue at the write gate and jam bumper to bumper through
   the yard. Bounced writes walk home with a red reject slip.
3. **Mites.** Small porters walking gabbyd's fd 3 bodge wire, following its sway, feeding the heap.
   Off at hangup b9.
4. **Builders.** Grazers with a two-link soldering arm in a scaffold that rises with their tower; each
   module is lowered in and the tip flashes hot as it welds. Stalled: legs tucked, eyes dim.
5. **Budders (fork).** At init, at cron every 16 s and by bash's door: the parent heaves, a solder
   bridge stretches and snaps, the half-size child grows as it walks to a door and goes in (exec). One
   bud starts on each fork the script names (`marks.forks`: cold_open b6, books b0, janitor b6, b9).
6. **Striders.** Four TO-3 kernel daemons, diamond flange, 8 m legs, proboscis leads hanging under.
   Slow patrol arcs through the kernel; visible in every wide (their legs keep full detail when far).
7. **Tenders** (3). TO-5 head on a QFN body, spider-kneed gull-wing legs; gardeners carrying a seedling
   LED (porter load `seed`) to bare pads to plant it. *Not built yet* (a column with a `seed` load is
   the stand-in).

Retired: the white LED-headed stilt walkers and big white bulb blossoms (the most cartoony element).

### 5.3 Growth forms

Everything grows from a gold pad with a solder bead (and 0201 moss, to add). Base-anchored part
geometry, so a scale of 0..1 is growth.

- **Blossoms**: an LED on a two-lead wire stalk with five spring-contact petals (gold, copper or tin)
  that open with their owner's activity and shut to grey glass when stalled; bleach toward tin under the
  stall; a burst after the free-wave; snap shut red on the alarm.
- **Accreted towers** (`life.site`): fungal stacks of modules lowered in one at a time (`life.stack`),
  scaffold and builders on top: make -j8 (PID 1701) on the card, the dcache spire by the VFS, the SLAB
  reef (kmem_cache) filling cube by cube, three new SOIC plots in the yard (stalled half-built), and the
  heap (`mound: true`): a leaning stack of gabby.log pages with a red LED, dismantled from the top.
- **Vines**: enamelled copper creeping to a growth front with a hot copper tip, clipped in the shader
  (up to 64); up two standoffs and C1, along the traces, round the eth0 patch lead, through /proc's
  sockets. On the cut edge only sparse kapton / green-flex ivy in two muted colours (no streamers).
- **Capacitor groves** with saplings; stalled caps bulge.
- **Reef beds** (kernel open board, 15 to 20, fewer and taller than overgrowth's 24, one or two hero
  coral heads per bed then fringe): thick-trunked tinned-wire staghorn with dense tip heads budding
  chips and LEDs, copper sea fans, turned-pin tube coral with glow worms, solder puffballs, cap groves
  of mixed heights with sleeve print and vent crosses. *To build* (`overgrowth/reef.js` is the source).
- **QFN bracket fungus** up walls, **pin-fin anemones** on the VFS lid and nvme0's sink, a **hedge**
  along the sys_call_table, **barnacles** on the cages, quay and M.2 hull. *To build.*
- **Breathers**: the scheduler's finned sink and nvme0's fins breathing in a wave, panting under
  pressure (`life.onDraw` + `life.beat`). *To build.*
- **Veins** (organism): light packets along every trace in the data's direction, in the copper with a
  soft spread into the mask; warm on the motherboard (kind 0), cool blue-white on the card (kind 1);
  backing up into a slow amber clot near storage; the Y1 heartbeat (66 bpm) sends a faint flush ring
  out from the clock tower (`life.heart`). Every write packet at the full disk flashing red and falling
  away (ENOSPC) is *to build*.
- **Dust drifts** pile against yard walls while stalled, thickening over the crisis; cleared by the
  free-wave.

### 5.4 Behaviour by scene

- **cold_open**: healthy and lush; blossoms open with traffic, builders weld, packets flow, buds fork
  at init and cron. As pressure climbs, the storage field's colonies slow and the first porters queue.
- **failed_save**: pressure 1. Blossoms near storage close to grey glass, leaves brown and droop,
  copper fans bleach, caps bulge; builders sleep and the plots stop half-built; packets clot amber at
  the yard; write packets at the disk flash red and fall (ENOSPC); gabbyd's blossoms flare and snap
  shut on his 1.6 s writes; the alarm shuts every blossom red and freezes walkers. Away from storage
  life continues: the stall is a regional blight in the wide.
- **books, janitor, not_its_name, newsstand**: the crisis holds; the heap grows as mites deliver
  pages; drifts thicken; yard grazers stand idle; far kernel districts stay alive.
- **hangup**: mites walk the fd 3 wire until b9; then they drop off and the heap stops growing.
- **house_down b0 at 0.465**: the free-wave spreads at 8 m/s; the heap is dismantled from the top;
  dust clears; growth is repaid in a flush (blossoms burst, plots and vines resume, builders wake);
  queued porters unjam.
- **tag**: lush, slightly fuller than cold_open (repaid growth); striders patrol; a bud forks.

## 6. Modules and contracts

```
src/world/board/city.js     buildBoardCity(scene, script, { renderer, timeline }): the whole buildCity API
src/world/board/kit.js      BOARD levels, boardMaterials(), Pool, GEO, matrix helpers, sectionMat, RED
src/world/board/life.js     storyMarks, filmSys, makeLife: the life API (below)
src/world/board/mirror.js   makeMirrors: twins of the plan's moving props (generic; Text Mode's approach)
src/world/board/props.js    boardProps(scene): the director's clockwork inks to board inks
src/world/board/heights.js  (+ heights.card/chips/grid/life/names/streets.js)   the Heights
src/world/board/edge.js                                                          the cut edge
src/world/board/kernel.js   (+ kernel.clock/comps/grow/halls/parts/plaza/reef.js) the motherboard
src/world/board/yard.js     (+ yard.crane/hall/house/life/signs.js)               the Inode Yard
src/world/board/harbour.js  (+ harbour.parts.js)                                   the harbour
src/world/board/life-grow.js  the baked growth (reef, moss, fungus, auto gardens), per 120 m cell
src/post-board.js           buildPost / registrationAt
src/world/sets/pcb/kit.js   materials(), studio(), cuttingMat() now exported here (index.js imports them)
```

### 6.1 The city (`board/city.js`)

Text Mode's pattern exactly: `harvestPlan(script)` (tm/plan.js, imported) builds the default city
off-screen; the city is `Object.create(paper)` plus `root, plan, districts, life, sys, mirrors,
ready(), update(state), focusShadow, keyLight, rimLight, sky, fogScale`. Layers: district builders,
the skin, the mirrors, the life, the props pass. Per render (`scene.onBeforeRender`): sync the twins
(then district `sync`s and the props pass), compute `city.sys` (with the alarm as the plan and the
director left it), `life.draw(t, sys, camera)`, district `draw`s, then the fog reach.

- **Skin** (`K.skin(region, { drop, role })`): the plan's statics in that region re-materialled by
  role: `cut` -> FR4 in section (`sectionMat`, mask and copper planes by world height), `text*` ->
  printed labels (the plan's maps, lit), `win|sash` -> warm LEDs, `red*` -> red glow, roofs (`slate`,
  up faces) -> nickel lids, other up faces -> dark epoxy tops, walls -> black epoxy keeping only the
  luminance of the plan's vertex tint. Upward faces at groundY are always dropped (the board slab
  replaces them). Every region's skin is merged by material into one mesh each (about 10 draw calls).
- **Mirrors**: every unclaimed plan object is twinned: mapped materials keep their map (lit), vertex
  colour -> the skin body, MeshBasic keeps its colour live, lit plain colours keep colour, metalness and
  roughness. Instanced meshes are twinned too (lift cages, freed-block tiles, bells, spill) with their
  instance matrices, colours and count copied each sync. Shader materials (sea, rain, steam, outlines,
  chimney tape) are dropped. Twins cast no shadows. Claim a plan object to draw it yourself:
  `K.claim('name')` or `K.claim(predicate)`.
- **Regions** (`regionOf`): heights (z < Z.edge or the card top), edge (the cut face above Y.upper),
  yard (x < -165.5, Z.edge < z < 21), harbour (z > Z.quay), kernel (the rest).

### 6.2 The district kit `K` and the out-contract

`K = { THREE, root, plan, paper, M, life, marks, Y, Z, LIFTS, BOARD, regionOf, groundY, anchor,
facing, claim, onSync, onUpdate, onDraw, build(opts) (a pcb Build merged at the end), silk(...) and
laser(...) (silkscreen and laser-mark decals, one atlas (3072 px; 2048 filled up once every district had its labels), one draw call), atlas, skin(region, opts),
splitTris }`.

Every district: `build<Name>(K) -> { name, update?(state), sync?(), draw?(t, sys, camera), ...handles }`.
Each file's header lists what it must keep (the anchors the director reads, the props it may claim)
and the life it owns.

### 6.3 The life API (`board/life.js`)

State (pure): `life.sys(state, { alarm, traffic })`, `storage(x, z, r, k, yMax)`, `freeOrigin(x, z)`,
`pull`, `stall`, `growTime`, `freedAt`, `activity(owner, t, sys, seed)` (gabbyd, bash, cron, sshd,
init, eth0, kernel, default), `beat(t)`, `vis(x, y, z, r)` (0 off-frame, 1 near, 2 far).

Register (build time): `herd`, `column` (`jam: 'storage'` or a function; `only`; `load(i, jam)` ->
`{ kind: 'page' | 'chip' | 'ticket' | 'seed' }`), `mites`, `strider`, `nursery` (`sync` times),
`site` + `stack`, `blossom`, `bed`, `vine`, `grove`, `vein`, `heart`, `drift`, `onDraw(fn)`.

Draw: `life.draw(t, sys, camera)` rewrites every pool; `life.pools` (shared `Pool`s by part: legs,
shell, brim, flange, body, ceramic, can, paper, rod, eye, led, petal, halo, sleeve, capTop, dust;
add a pool for a new part type rather than a mesh per part); `life.b` (static growth Build);
`life.finish()`; `life.counts()`, `life.tris()`.

**Pools** (`kit.js Pool`, port of overgrowth's pool.js): fixed slots `alloc(k)` written by index with
`put(i, L, C, colour)`, plus a per-frame `push` region for variable counts; `begin()` / `flush()` pack
only the slots written this frame with a non-zero scale, in index order. Petals, stalks, moss, vines,
halos and glow parts cast no shadows. **LOD**: creatures beyond 60 m are a body and a shell (striders
keep their legs); everything off-frame is culled (the frustum of the frame's camera).

## 7. Budgets

400 draw calls and 2M triangles per film frame, cast and director props included. Life: at most 0.55M
triangles and about 80 draw calls.

Foundation (stub districts, December 2026, `tools/perf.mjs --query world=board`): cold_open+0 178
calls / 716k triangles; cold_open+28 139 / 679k; failed_save+5 200 / 685k; house_down+21 158 / 633k.
The life itself was 82k triangles at t48. The default film for comparison: 120 calls / 1.09M.

Assembled (all five districts and the life, December 2026), `tools/perf.mjs --query world=board`:
cold_open+0 398 calls / 1.89M triangles; failed_save+5 396 / 1.89M; janitor+30 335 / 1.73M;
house_down+5 306 / 1.75M; tag+10 381 / 1.59M; tag@4 314 / 1.76M. To fit, the assembly pooled every
district's `K.build()` into one mesh per material per shadow flag (city.js; since replaced, below), baked growth per 120 m cell
(was 60), merged init's four hill cards into one mesh, gave blossom root beads a low sphere and creature
bodies a one-segment rounded box. Sampled every 4 s, 15 of 166 frames still pass 400 calls, all in
cast-heavy dialogue shots (the default film is already 300-370 calls there) and worst in the flashback
with a picture-in-picture inset (t396-400: 619 calls / 3.13M, the scene drawn twice).

Shadow proxies (QA, December 2026). About 107 of the 547 calls at t472 were shadow-pass draws: every
pooled material mesh, each skin mesh and the not-casting `:ns` twins was its own caster. Now the visible
Builds pool by material alone (no shadow split, `castShadow` false) and every casting Build part and
skin mesh goes, as position-only geometry, into depth proxies: one per shadow side per 200 m tile, tiles
under 8k triangles folded into one `rest` proxy per side (6 in all). The proxies are hidden through the
film camera's object pass (`scene.onBeforeRender`) and shown by a wrapped `key.shadow.updateMatrices`,
because three r160 tests layers against the film camera even in the shadow pass. Pixels: 0 px at most
times, at most 18 px of 1/255 elsewhere. GPU buffers +12 MB. `tools/perf.mjs --query world=board`:
cold_open+0 329 calls / 1.89M; cold_open+28 282 / 1.72M; failed_save+5 328 / 1.87M; janitor+30
288 / 1.77M; house_down+5 243 / 1.75M; house_down+21 263 / 1.62M; tag+10 329 / 1.58M; tag@4 245 / 1.76M.
Sampled every 2 s (330 frames): mean 273 calls, 13 frames over 400 (was 28): t302-308 at 401-402,
t330-332 at 475, t470-474 and t494 at 475-489, the flashback t396-402 at 533-537 (also the only 4
frames over 2M triangles, the inset drawing the scene a second time). Still open: those 13 need culling
or LOD of the life pools and grow cells in dialogue close-ups (the pools span the whole board, so
frustum culling a pool saves nothing) and a cheaper board for the inset render. Life measured about 119
calls / 0.58M triangles at t0, a little over the life budget above.

## 8. Checks

From the package, in a sandbox (`tools/sandbox.sh DIR`, `(cd DIR && npx vite build)`):

```bash
GPU=1 node tools/snap.mjs --dist DIR/dist --out OUT --query world=board 20 48 131 300 420 540 588 640
GPU=1 node tools/snap.mjs --dist DIR/dist --out OUT --query "world=board&boardcam=x,y,z,tx,ty,tz,fov" 60
GPU=1 node tools/perf.mjs --dist DIR/dist --query world=board cold_open+0 failed_save+5 house_down+21
```

- **Page errors first** (snap.mjs prints them). Boot with GPU=1 takes a few seconds.
- **The other worlds must not move**: shoot the default and `world=textmode` before and after, AE 0
  (verified for the foundation at t20, t70, t300, t390 and TM t70, t300; the pcb set lab wide too).
- **Determinism**: WebGL read back at a frame is identical whatever was rendered before it (checked at
  t590 after t300, t48, t0, t600). JPEG stills: AE 0 except about one pixel in the DOM overlay card
  at t590 when it is the first frame a session shoots.
- **Known**: hardware GL (GPU=1) only: the first page load in a fresh browser process renders the DOF
  pass of close-ups (t136.8, t300) about 30 px / at most 6/255 differently from every later load in that
  browser, which all agree. This is the driver compiling the DOF shader fresh vs from its program cache;
  SwiftShader is AE 0 across loads. Compare lossless stills from the same load index (warm the browser
  with one throwaway load first).
- `?boardcam=` holds a free camera on any frame (the director still runs; the lens is overridden in
  `onBeforeRender`). `window.__board` exposes `{ city, life, counts(), tris() }` for probes.

## 9. Work order (what the foundation leaves to the district passes)

1. **kernel.js**: reef beds with hierarchy, the SLAB reef, VFS BGA with anemones, the TSSOP table and
   hedge, /proc header wall, the Y1 crystal, the scheduler sink, the LCD, veins along every trace.
2. **yard.js**: SOIC hero houses (claim `house:<key>`, `yard:hero:*`), tiles (claim `yard:tiles`),
   plots, fungus, pasture lanes, porter streets, NAND slabs at the heap's base, the fd 3 bodge wire
   drawn as enamelled copper on the mites' curve.
3. **heights.js**: process chips on the anchors, LED street lamps on the plan's lamp positions, the
   garden town, gabbyd's roof garden, signposts and their wires (claim `sign.wires`, `sign.sockets`).
4. **edge.js**: gold cages on header pins (claim `lift-cages`), lintels, barnacles, write-gate queues,
   kapton ivy.
5. **harbour.js**: the M.2 card (claim `ship:nvme0*`), the eth0 jack and lead, the other ships,
   breathing fins, quay life, the composition fix (a hero coral head and a porter line in midground).
6. Tenders; ENOSPC red packets; moss; the director prop pass checked in stills (office lamps, Rota's
   lantern, the ring-buffer drum's lamp, which blooms hard today).
