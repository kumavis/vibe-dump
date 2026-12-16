# KERNEL CITY in Brass & Pneumatics: the port spec

**Decision (owner, Dec 2026):** of the eleven setting takes, the film adopts **Brass & Pneumatics**
(set lab take `clockwork`, `src/world/sets/clockwork/`). The film's city is rebuilt in that look.
The **map does not change**: same districts, anchors, lifts, heights and footprints (DESIGN §2).
This file replaces DESIGN §1 "Paper Section" **for the city**. The cast (`src/world/cast/*`), the
overlay cards and the staging rules in DESIGN §1 still apply.

Reference stills: `out/sets/clockwork/1-wide.jpg … 7-hero.jpg` (the take) and
`out/sets/paper/*` (the film city before the port); regenerate them with
`node tools/set-snap.mjs --take clockwork` / `--take paper` (`out/` is not committed). The set lab's `paper` take, now named
**"Kernel City (film)"**, renders the film city in the same seven shots: use it to compare.

Status: the **shared base is in** (kit, ground, sky, lights, fog, grade, plate atlas, take-port
context). Six district builders re-model their modules on top of it (§10).

---

## 1. The look

A Victorian clockwork city at blue dusk and night. Warm gaslight, brass, copper, cast iron,
brick, slate and cream / green / navy enamel against a cold blue sky. User space is a gaslit
terrace of brick and stucco houses on top of a great retaining wall; the kernel works below it in
iron, brick and brass at one fixed gaslit hour; hardware is the steam-packet quay and the sea.
**One signal-red enamel** is kept for what is deleted, wrong or privileged.

Rules of thumb:
- Light comes from **gas** (warm, pooled, low) and the **moon** (cool, raking, high). Every frame
  has both. Nothing is lit flat.
- **Texture is the outline.** The city has no ink hulls (`OUTLINES = false` in `kit.js`); masses
  read by brick courses, slate, stone dressings and light. The cast keeps its toon outlines and so
  stands out against the set by construction.
- **No decorative clockwork.** Every gear, dial, tube and plate names the mechanism it is
  (an enamel boss "CPU 0", "TIMER IRQ 250 Hz", "jiffies", "dcache"; a tube plate "257 openat").
- **Enamel carries words.** Signs are rounded enamel plates with a keyline and rivets
  (`tex.js enamel()`): cream on green, cream on navy, navy on cream; brass-faced for numbers.

## 2. Palette

`kit.js` exports two palettes. **C** is the clockwork palette proper; **P** keeps every paper-era
key, retuned, so modules not yet rebuilt land in the new palette without edits.

| C key | value | use |
|---|---|---|
| `iron` | `#1B1D20` | cast iron: railings, brackets, plate backs, hands |
| `ironGreen` | `#1F3A30` | painted ironwork: lamp posts, hall columns, kernel iron |
| `brass` | `#E0AA52` | brass: tubes, lift cages, fittings, dial bezels |
| `copper` | `#D08250` | copper: capsules, pipes, the VFS branches |
| `cream` / `enamelCream` | `#EFE3C2` / `#ECE2C6` | enamel grounds, dial faces, paper |
| `gold` | `#E6C27A` | gilt lettering on fascias |
| `stoneTrim` / `stoneDark` | `#D8D0BC` / `#B8B0A0` | Portland stone dressings, steps, kerbs |
| `oakDoor` / `greenDoor` | `#5A2A20` / `#3A4A3A` | doors |
| `enamelGreen` / `enamelNavy` | `#163A2E` / `#1B2A4A` | enamel sign grounds |
| `redEnamel` / `redText` | `#B3161C` / `#C8191E` | **the accent**: deleted, wrong, privileged |
| `gas`, `gasSmall` | HDR (4.2, 2.6, 1.1), (2.4, 1.5, 0.65) | gas mantles, lantern glass (bloom) |
| `gasLight` | `#FFA850` | practical point-light colour |
| `windowLit` / `windowDim` / `windowDark` | HDR (1.6, 1.25, 0.95) / (0.7, 0.5, 0.35) / (0.07, 0.09, 0.14) | sash windows (`sash` material) |
| `deskGreen` | HDR (0.75, 1.25, 0.7) | the green-shaded desk lamp (Dee's office) |
| `redGlow` / `redLight` | HDR (4, 0.3, 0.15) / `#FF2A1A` | red glass and red practicals |

| P key (paper meaning) | now | notes |
|---|---|---|
| `paper` (cream) | `#DCD0B6` | stucco and enamel cream; still the label-atlas ground |
| `navy` (ink) | `#1B2A4A` | enamel navy: doors, text, poles |
| `pink` (deleted) | `#B3161C` | **signal red** |
| `teal` (kernel) | `#2F5D4F` | the kernel's iron green |
| `tealDeep` | `#1D3A32` | deep green |
| `mustard` (brass) | `#C8963E` | brass: the Builder **reroutes** a `heights`/`kernel` part of exactly this colour to the brass material |
| `navyLight` | `#4B5470` | slate blue-grey |
| `pinkPale` | `#D8B9A0` | warm pale (pending / held) |
| `strata1` / `strata2` | `#A79E8C` / `#7D766B` | stone flags / setts |
| `bedrock`, `seaNight`, `paperNight` | `#26252B`, `#0A141C`, `#0B1226` | |

### The accent rule
- **In the city, signal red (C.redEnamel, the `red` material, red glass, red practicals) means
  deleted, wrong or privileged**, and nothing else: the LINKS 0 plate, the 31 freed-block tiles
  while held, the "-28 ENOSPC" ticket, Ring 0 collars and plates, the struck-through name board.
  No red for decoration (no red doors, no red awnings, no red shutters).
- **The cast's pink stays pink** (`PAL.pink` in `cast/common.js`, `#FF4F7B`): Gabby, her tag 3,
  Odette's stamps. So do **story clue props the scenes colour pink** (the fd strings, "-28" puffs,
  the stamp, the highlighted pigeonhole). Reasons: they are the cast's ink, carried by characters,
  not the city's; the audience learns "pink = the clue in hand" in the first two scenes and the
  reveal beats depend on it; and under gaslight a light hot pink reads apart from a dark signal red,
  so the two never get confused. The pairing is deliberate: red marks the city's *state*
  (this is deleted), pink marks the *evidence* (this is what proves it).
- Don't retune `PAL`. If a city prop must match a pink story prop exactly (it should not), take
  the colour from `PAL`, not from `P.pink`.

## 3. Materials

Every lit city material is a `MeshStandardMaterial` made by `surfMat()` and patched for the city's
light. **Each kind exists twice**: `brick` (lit by the sky: key, fill, rim, the gas lamp map at
`uHLamp`) and `brickK` (kernel-lit: a fixed night, lamp map at `uKLamp`, never the sky). Use the
`K` variant for everything below the wall (z > −64 and y ≤ 15), the plain one on the Heights and the
quay. `F.m('brick')` (bldg.js frames) and `clockCtx(B, out, { kernel })` pick the right one.

| key (+K) | texture (tile, m) | rough / metal / env | use |
|---|---|---|---|
| `heights` / `kernel` (alias `paint`) | none: vertex colour, soot near the ground | .72 / 0 / .35 | painted render, stucco, painted timber |
| `brick` | `TEX.brick` (1.2) | .92 / 0 / .3 | walls, chimneys, engine houses |
| `stone` | `TEX.stone` (1.4) | .85 / 0 / .3 | dressings, copings, plinths, steps, ashlar |
| `flags` | `TEX.flags` (1.8) | .6 / .05 / .5 | pavements, hall floors, the plateau |
| `cobble` | `TEX.cobble` (1.6) | .5 / .12 / .6 | carriageways, yards |
| `slate` | `TEX.slate` (1.2) | .5 / .1 / .6 | roofs |
| `oak` | `TEX.oak` (1.0) | .68 / 0 / .3 | doors, counters, benches, boarding |
| `rubber` | none | .75 / 0 / .3 | gutta-percha speaking tubes, hoses |
| `iron` | none | .42 / .55 / .9 | cast iron |
| `brass` | none | .27 / 1 / 1.5 | brass (pass `C.brass` as the colour) |
| `copper` | none | .35 / 1 / 1.3 | copper |
| `glass` | none, transparent .14 | .04 / .5 / 1.6 | tube glass, hall roof glass, domes |
| `lamp` (alias `glow`) | unlit HDR vertex colour | n/a | gas mantles, lantern glass, lit dials; the Heights' dim by day (`uHLamp`), `lampK` never |
| `sash` (alias `window`) | `TEX.window` × vertex colour | n/a | the take's lit sash-window planes |
| `win` / `winK` | `TEX.window`, `glow` attribute | n/a | paper-era window boxes (`F.win`): dark glass by day, gaslit sash by night |
| `red` / `redK` | emissive red, pulses (`U.uRed`) | .3 | red glass and enamel that glows |
| `cut` | brick + stone string courses every 5 m, coping at 39.3–40, rusticated stone below y 4, rain streaks | .9 | every cut face of the model: **the great wall** |
| `textH` / `textK` | the label atlas | .4 | paper-era labels (`F.label`, `F.board`) |
| `ink` / `inkK` | dark iron | .5 / .4 | paper-era ink parts |
| `sil` | unlit, no fog | n/a | distant silhouettes |

Textured materials are mapped **face-planar in world metres** (`planarUV` in `kit.js`): no UVs
needed, courses stay level on any wall at any heading, every box tiles at real scale. The vertex
colour **tints** the texture: pass white (`'#ffffff'`) for natural brick and slate, a tint for
painted brick or weathered (green) slate.

All lit materials with `wet` (brick, stone, flags, cobble, slate, paint) soak in rain: horizontal
faces darken, go glossy and catch the lamp pools (`U.uWet`). `grime` darkens the bottom 2 m.

The paper-era `toonMat({ kernel, map, uvRect, ... })` still works and returns a lit surface
material (boards keep a little self-light so they read at night).

### Builder (kit.js)
- Paper-era: `B.box(mat, x, y, z, w, h, d, color, opts)`, `B.geo(mat, geometry, color, opts)`.
- Take-style: `B.put(key, geometry | [geometries], matrix4 | null, color)`.
- Enamel and paper on the **plate atlas**: `B.plate(w, h, draw(g, W, H), matrix4, { ppm, back, both, kernel, circle })`,
  `B.sign(w, h, lines, enamelOpts, matrix4, both, { kernel })` (lines: strings or `{ t, f, c, w }`).
  Plates are queued and packed when the whole city is built (`finishPlates()`), into 4096² pages,
  as many as needed; each lands in the group of the Builder it was queued on (so plates on a ship
  bob with the ship).
- **Everything static merges into one mesh per material key city-wide** (the main `B` passed to
  every module). A new key costs one draw call (plus one in the shadow pass if it casts). A
  separate `new Builder(...)` is only for things that move as a unit (ships, the crane).
- `clockCtx(B, out, { kernel })` returns the take's ctx (`add, sign, plate, globe, lamp, C,
  puffs, lights, pool, spill, streaks, gears`) on a film Builder, so take code ports with its
  coordinates changed and little else. `add('glow', …)` → `lamp`, `add('window', …)` → `sash`,
  `add('paint', …)` → `heights`.
- Geometry helpers from the take, in `tex.js` (re-exported by `kit.js`): `M` (matrix),
  `box(w, h, d, tile)`, `cyl`, `gable`, `roof`, `tubeAlong`, `catenary`, `gearShape`, `gearGeo`,
  `merge`, `planeUV`, `hash`, `rnd`; painters `enamel`, `paper` (`paperSlip` in kit), `fit`,
  `FONTS` (copper, didot, slab, type, mono, gill); textures `TEX.brick() …`.

### bldg.js defaults (shared, transitional)
`house()` walls: cream stays painted stucco, any other wall colour becomes **brick** (`brickK` in
the kernel); roofs are **slate** (a non-navy roof colour tints it); chimneys brick with a stone cap;
windows are gaslit sashes in stone surrounds; doors in stone surrounds with stone steps;
`lampPost()` is a green iron gas lamp with a glowing lantern. Builders replace these with their
own frontages; `bldg.js` itself is part of the base (edit it only through the foundation).

## 4. Lighting rig

Real lights (the whole city): **3 directional + 1 hemisphere + ≤ 12 point lights.**

| light | night values | notes |
|---|---|---|
| key (`sky.key`, shadows) | `#A6BAF2` × 2.15 from (−0.55, 0.6, 0.58) (south-west, high) | the moon; the only shadow caster; frustum over the Heights (`focusShadow(center, r)`) |
| hemisphere | sky `#5066A2` / ground `#24190F` × 1.0 | |
| rim (`sky.rim`) | `#A0B6F4` × 1.9 from (0.35, 0.55, −0.75) (behind the Heights) | edges rooflines, parapets and the wall's top against the sky: the judges' "stronger moon rim" |
| practicals (`out.lights`) | `C.gasLight`, ~10–60, distance 8–26 | ≤ 12 city-wide (extra are dropped with a warning); `red: true` pulses |

**Kernel lighting (fixed, whatever the sky):** `U.uKSky #47588A` from above, `U.uKGround #241D16`
from below, a fixed moon rim `U.uKMoon #A4B6E8` from (−0.55, 0.6, 0.58), the lamp map at
`uKLamp = 1`, plus point lights. Kernel staff in the cast (`kernelLit`) get the same.

**Gaslight without lights.** Most gas is not a light:
1. **The lamp map** (`city.js`): one 1024-px texture in plan over the city, a soft warm pool
   (`#FFA858`) per lamp (`out.lampsH` r 6.5 m, `out.lampsK` r 7.5 m) and per extra pool
   (`out.pools`: `{ x, y, z, r, k, color?, kernel? }`; the take's `pool`/`spill`). Every lit city
   material adds it as light, fading over 11 m above the ground, × `uLampI` (night 1.1).
   Coloured pools work (a red pool at the deleted house: `color: '#ff2a1a'`).
2. **Halos**: an additive billboard at every lamp (`glowH`/`glowK`), HDR core, faded near the lens.
3. **Emissive + bloom**: `lamp` glass, `win`/`sash` windows, lit dials and `red` glass are HDR
   (> 1) and bloom (threshold 1.05, so paper white never blooms).
   Pools are clipped to their side of the wall (z = −64): nothing below spills onto the Heights
   lane, no Heights lamp lights the Undercliff. On the wall's face the pools at its foot climb as a
   wash (24 m instead of 11).
4. **Reflections on the sea**: an additive streak under every quay lamp, plus `out.streaks`
   (`[x, z, w, l]`).

## 5. Weather and time of day (sky.js)

A look is a table (`LOOKS`): dome colours, glow, stars, moon, cloud; fog colour and reach; key,
fill and rim; `night` (windows), `hLamp` (Heights gas on), `lampI`, `rain`, `wet`, `puddle`,
`steam`, `sea`, `sil` (how far the skyline silhouettes fade into haze), `exposure`. Every frame
is a pure function of its look, and the look a pure function of the frame's state.

**The pilot lives in the blue band.** The owner chose the dusk/night take, and the script's
morning (09:20–10:35) is played as a dark London winter morning, a "London particular" when the
gas burns all day, lifting slowly to a low sun breaking under the cloud. The clock on the cards is
unchanged.

| look | pilot use | sky | key | weather |
|---|---|---|---|---|
| `night` | cold_open b0–b4 (with `rain .3, wet .7`) | stars, the moon, a cold glow behind the Heights for the silhouettes | moon 2.15, rim 1.9 | damp: wet .45, puddles .6 |
| `rain` | cold_open b5–b7 (Daemon Row at midnight) | moon behind cloud, thick air | moon 1.85, rim 1.5 | rain 1, wet 1, puddles 1, steam .9 |
| `morning` | failed_save, books (09:20–35) | low overcast, no moon | soft overhead 0.75 | rain .8, wet 1, puddles .9, steam .6 |
| `wet` | janitor, not_its_name (09:50) | overcast, thick air | 0.85 | rain 0, wet .85, steam 1, fog ×0.65 |
| `blue` | newsstand (10:10) | the overcast lifting, blue hour | 1.0 | wet .5, steam .5 |
| `dawn` | hangup, house_down (10:30–35) | warm glow low in the south-east | low warm sun 1.5 | wet .3 |
| `dusk` | tag (18:40) | the take: sunset behind the Heights, moon rising | moon 1.5 + warm rim | rain .8, wet 1 |
| `day` | future episodes | blue sky, fair cloud | sun 2.6 | gas out (`hLamp 0`), dry |
| `overcast` | future episodes | pearl grey, the skyline in haze | 1.35 overhead, fill 1.9 | gas mostly out, damp, puddles .6 |

Aliases on the URL: `clear` = night, `storm` = rain, `grey`/`gray` = overcast. (`morning` was
called `rain` before the weather states; `rain` is now the night rain.)

**Where the rain is.** `SCENE_LOOK` maps a scene to a look, or to a list of
`[fromBeat, look, overrides?]` so the weather turns inside a scene; a change at a beat blends over
2.5 s from that beat's start (`lookAt(state)`, `mixLook`). The cold open keeps its rain but plays
its establishing beats (harbour, wall, lifts, drum) under the clear moon with a thin drizzle so the
wides read, and the rain sets in at b5 as the story reaches Daemon Row at midnight (the script's
"Daemon Row in rain"), holding through the nameless house. The morning rain (failed_save, books)
and the dusk rain (tag) are as before. `state.look` forces a look for one frame only if it is on
the state before `city.update`; film.js updates the city before the director, so a scene's look
comes from `SCENE_LOOK` (or `city.setLook`), not from the director.

- **Rain** (Neon Deco Noir hybrid): camera-following streaks, on 24ths; Dee's window streaks.
  The hero interiors are **dry boxes** (`sky.setDry`, up to 4, set in city.js from the
  `dee.office`, `gabby.parlour` and `odette.study` anchors): a streak whose head is inside one is
  dropped whole, so no rain falls through a ceiling.
- **Wet streets**: `U.uWet` on every `wet` material: darker and glossy where up-facing, the lamp
  pools glow on the wet. **Puddles** (`U.uPuddle`, `cityPuddle()` in kit.js): standing water in
  the low spots, darker, mirror-smooth.
- **Reflections of the gas** (city.js "the gas mirrored in the wet streets"): no reflection pass;
  every lantern lays one additive streak on its ground, through its mirror point for the current
  camera, stretched toward the lens, brightest in puddles, Fresnel-weighted (strong at a glance,
  near nothing from the aerials), thin and faded close to the lens, broken into dashes by falling
  rain. One instanced draw call; hidden when the look is dry.
- **The environment** is baked twice: night (a dark sky, the gas ring kept at and below the
  horizon so puddles mirror only the sky) and day (a pale sky, for `day`/`overcast`).
- **Steam**: puffs of `kind: 'steam'` in `out.puffs` scale with the look's `steam`; chimney smoke
  always shows. The Heights now have 16 cast-iron street gratings that breathe steam
  (`city/weather.js`), on the carriageways, clear of the scenes' marks.
- **Silhouettes**: the skyline beyond the plateau (`sil`) is unlit; by day it fades toward the
  haze (`U.uSilK`, `U.uSilFog`).
- **The kernel never changes**: day above leaves the Undercliff at its gaslit hour.
- **Lit tube stations**: each station head's gas lamp and each tube's inspection lamp carry a halo
  (`out.halosH` / `out.halosK`: halos with no pool, folded into the lamp halo meshes), and both
  feed the wet reflections.
- **Forcing a look**: `city.setLook('day')` (`city.look` reads the current one,
  `city.looks` lists them); `?look=day` on the film URL; `?look=day` in the set lab (the film's
  take has look buttons and `L` cycles them). `tools/set-snap.mjs --take paper --query look=rain`
  shoots the seven stills in a look.
- **Alarm cue (Mainframe hybrid)**: `city.alarm(u)` dims the gas (lamp map, lantern glass, halos,
  gas practicals), lights the **Ring 0 beacons** (dark red glass on every tube station: one on
  each end of the head's lintel, one hung east of the receiving station's door; `beaconK`,
  `U.uAlarm`) and swells the signal red. `update()` resets it and applies the story's own cue: the
  failed save's ENOSPC, from the stop sting at the end of b0's line ("...brought this back.")
  through the kernel's stamp at the foot of lift 1 (b1's first 3 s), easing off before the clerk's
  booth. `city.alarmOverride = u` (or `&alarm=1` in the set lab) forces it.

## 6. Landform (ground.js)

Heights plateau in dark stone flags; Init Hill on four ashlar tiers; **every cut face is `cut`
masonry**, including the great wall (z = −64, y 15–40) with its Portland stone coping; the upper
Undercliff terrace in stone flags, the lower in setts (both kernel-lit) with stone kerbs; the
granite quay (sky-lit) with iron bollards; the sea dark and glossy with a drifting normal map.
Walking surfaces are at exactly the old heights (`layout.js` Y, `groundY`).

## 7. The grade (post.js)

`buildPost(renderer)` and `registrationAt(events, t)` keep their signatures. The scene renders
linear HDR (half float, 4× MSAA) → UnrealBloom (strength .5, radius .5, threshold 1.05) → one pass:
ACES at the look's exposure (`scene.userData.grade.exposure`, written by `sky.update`), split tone
(shadows × (0.86, 0.94, 1.12), highlights × (1.08, 1.0, 0.88)), vignette, fine grain seeded by the
frame's `t` (deterministic). The print era's pink-plate registration events now drive a **faint
lens fringe** (0.35×, chromatic, stronger at the edges) that snaps clean at the reveal beats.
`?post=0` renders straight to the canvas with ACES (no bloom).

## 8. What the city consumes from the districts (`out`)

| list | entries | becomes |
|---|---|---|
| `lampsH` / `lampsK` | `Vector3` lantern positions | lamp-map pools + halos + wet reflections |
| `halosH` / `halosK` | `Vector3` small lamps with no pool (tube station heads, inspection lamps) | halos (+ wet reflections, sky side) |
| `pools` | `{ x, y, z, r, k, color?, kernel? }` | extra pools in the lamp map |
| `lights` | `{ pos, color, intensity, distance, red? }` | point lights (≤ 12) |
| `puffs` | `{ pos, rate, n, rise, size, col, a, seed, wind, kind? }` | smoke / steam (one draw call) |
| `chimneys` | `Vector3` chimney tops | smoke |
| `streaks` | `[x, z, w, l]` | lamp reflections on the sea |
| `gears` | `{ geo | parts, pos, rot?, col?, speed }` | brass meshes turning about local z at `speed` turns/s |
| `talkingClock`, `timerClock` | `{ center, r }` | gas-lit dials with hands (`clockTime`) |
| `deeWindow` | `{ center, w, h }` | rain streaks on Dee's window |
| `updates` | `(t, state) => void` | per-frame hooks for moving machinery (governor, semaphore arms, paddles); pure functions of t, run before the story defaults |

Cross-module contracts (build order heights → cliff → under → yard → harbour → signs → ring):
heights → signs `out.signSpots`; heights → cliff `out.switchboard`; under → yard
`out.orphanListAt`; yard → signs `out.houses`, `out.decorHouses`; cliff → city `out.departures`,
the lifts; harbour → city `out.ships`, `out.bells`, `updateHarbour`.

### Signage: two atlases
- **Label atlas** (`B.atlas`, 2048 × 4096, paper era): **90 % full** at the start of the port.
  Don't add to it; move signs off it as you rebuild (`city.labelAtlas.used` reports the fill).
- **Plate atlas** (`B.plate`, `B.sign`): new signage goes here. Pages open as needed
  (`city.plates` reports `{ pages, used, requests }`). Typical ppm: 200 for street signs, 300–400
  for small plates read in close-up.

## 9. The metaphor map

From the take's legend, on the film's districts and anchors (DESIGN §2 table):

| idea | in the clockwork city | film district / anchors |
|---|---|---|
| user space | a gaslit terrace of brick and stucco houses, one per process, PID in an enamel oval over the door; frontage by PID (gilt-fascia shopfront, mews arch, plain sash) | Heights: `daemon_row`, `writers_walk`, `terminal_row`, `gated_estates`, `init_hill` |
| PID 1 | the manor on Init Hill's ashlar mound, a brass "1" door, the ORPHANAGE wing | `init.door`, `init.hill` |
| shared libraries / libc | Library Lane: a promenade of book barrows under gas lamps along the wall's iron railing; a station clerk (concierge) at every tube station | `library.lane`, `lane.*`, `concierge.N`, `booth.N` |
| vDSO | a public clock on a cast-iron pillar, gas-lit dial | `talking.clock` |
| boundary | the great retaining wall: brick with stone courses, piers, coping and iron railing. Ring 0 below; no way down but the tubes | `cliff.face`, `cliff.face.centre`, z = −64 |
| syscall | a numbered brass pneumatic station on the parapet ("1 write", "257 openat"): a glass-and-brass tube runs down the wall to a receiving cage at the foot; the cage (the film's lift) rides in it | `lift.N.top/bottom`, `city.lift(n)` |
| syscall dispatch | the Concourse: an iron-and-glass arcade at the wall's foot with the departures board (the syscall table) | `concourse`, `concourse.board` |
| errno | a punched return ticket in the station tray: "-28 ENOSPC" in red | scene props |
| kernel | the Kernel Engine Hall: iron columns, glass roofs, red-brick engine houses and named machinery on the terraces | Undercliff (`under.js`) |
| VFS | the root rotunda: a column topped by a gas-lit "/" dial, brass branches to directory hoppers, path parts riding a carousel; the mount-table mosaic on the floor; the Open File Turnstiles | `vfs.plaza`, `vfs.fountain`, `vfs.slash`, `city.turnstile(i)` |
| /proc | Pip's public enquiry kiosk, a pigeonhole per PID, kept by the kernel (stays in VFS Plaza) | `pip.*`, `pip.pigeonhole.1312` |
| /sys, /dev/null | the Records Office wall atlas; the null drain | `sys.office`, `devnull` |
| ext4 | ext4 Hall: brick, the JOURNAL ledger at the door, the ORPHAN LIST clipboard | `ext4.*` |
| inode | a small brick house in the Inode Yard with an enamel plate "INO n · LINKS k"; its name is the signpost on the Heights | `house.K`, `city.house(key)` |
| deleted file | signal-red plate "LINKS 0", still lit, leaning on raking shores; its signpost empty, the name board lying struck through | `gabby.hidden` |
| freed blocks | the 31 red tiles that flip back to stone | `city.tiles` |
| file descriptor | a numbered line from a process to what it holds (the scenes' strings; in the set: speaking-tube fittings, brass bands, inspection lamps where a builder dresses them) | scene props |
| page cache | bonded brick warehouses of numbered crates; dirty crates tagged red | `page.cache` |
| memory | the Allotments: numbered plots with cold frames, the Map Office, the Bailiff's hut | `allotments` |
| scheduler | the Theatre's bedrock stages under the scheduler clock (two CPU sub-dials), a flyball governor, the run queue: PID tokens on an oval rail | `theatre`, `cpu.N` |
| timers, the log | the Clock Tower drum with a gas-lit dial; **the ring buffer is a printed tape loop round the drum** (timestamps brown, ENOSPC/deleted lines red) | `clocktower`, `ringbuffer`, `clocktower.band*` |
| processes | Task Hall and the Copy Shop | `task.hall` |
| signals | the Signal Post as a telegraph office: a pigeonhole wall of telegram slots; SIGHUP is a buff telegram form | `signal.post`, `signal.slot.1312`, `signal.clerk` |
| ttys | the TTY Switch House: a telephone exchange, cables from Terminal Row down the wall | `tty.switch`, `switchboard` |
| pipes | the IPC Tubes: pneumatic tubes dipping into a brass buffer canister | `ipc_tubes` |
| sockets, network | the Socket Exchange (pillar boxes), Protocol Sorting House, Netfilter Customs House, Qdisc railway platforms | `socket.exchange` |
| kthreadd | the Guild Hall, a hard-hat "2" over the door | `guild.hall` |
| block layer | the Block Yard: a rail yard, freight wagons, signal boxes | `block_yard` |
| hardware | the Device Quay: nvme0 an overladen paddle steamer (tarpaulins stencilled 31G and 100 %, Plimsoll bar awash), eth0 a tug towing packet lighters, the swap barge, the interrupt exchange a semaphore mast with bell ropes, IRQ bell towers, the boot lighthouse offshore | `harbour`, `ship.*`, `bell.*`, `boot.lighthouse` |
| gears | every gear wears an enamel boss naming its mechanism | everywhere |
| alarm | signal-red enamel and red glass: deleted, error, privilege | everywhere |

## 10. Per-district notes (the builders' briefs are handed over separately)

- **heights** (`heights.js`): terraces in brick and stucco with the take's frontages; streets in
  setts with flag pavements and stone kerbs; gas lamps; Library Lane with barrows and benches;
  Init Hill manor; the three hero interiors stay cut open exactly where they are.
- **cliff** (`cliff.js`): the wall's dressing (piers, blind arches, the iron railing along the
  parapet at z ≈ −64.6 with gaps at the gates), the pneumatic tube shafts with brass bands and lit
  stations top and bottom (the judges' "lit tube stations"), the cages, the clerks' booths, the
  Concourse arcade and board, the cables and the pneumatic line.
- **under** (`under.js`): the Engine Hall's districts; iron-and-glass roofs only where no camera
  passes through them; named machinery; steam.
- **yard** (`yard.js`): brick inode houses with INO plates, the deleted house on raking shores, the
  red tiles, the crane as a cast-iron gantry, the orphan list.
- **harbour** (`harbour.js`): the steam-packet quay, nvme0 the paddle steamer, the tug and
  lighters, the semaphore mast, bell towers, the lighthouse. Watch the draw calls here.
- **signs** (`signs.js` and `ring.js`): cast-iron signposts with enamel name plates, wires down
  the wall; the ring buffer tape.

## 11. Rules and budgets

- **Keep the layout and the API** (DESIGN §2; `city.js` header): anchor names and positions, Y
  levels, district centres, lifts (numbers, x, top/bottom/cagePos), house keys, sign names,
  turnstiles, ring buffer, extras. Walkable surfaces at the same heights; footprints close to the
  current ones (a camera inside a street must not end up inside a wall).
- **Determinism**: no `Math.random`, no `Date`; animate only from `update(state)` / `t`;
  `update` resets then the director overrides.
- **Shared kit rules (integration)**: `oak`/`oakK` never cast shadows (one bucket each);
  `B.put(key, geo, m, color, { shadow: false })`; sash and window glass carry a polygon offset;
  `out.lights` entries get `L.light` (the PointLight) after the build; city.js adds sea streaks
  only for quay-edge lamps (piers and moles push their own `out.streaks`).
- **Budget**: film frames within ~400 draw calls (post and shadow passes included) and 2 M
  triangles. Base at hand-over: 170–410 calls, 0.27–0.35 M triangles; the heaviest frame is the
  harbour in the cold open.
- **Don't touch**: `src/data/*`, `tools/tts.py`, `tools/music.py`, `public/*.mp3`,
  `src/world/sets/*` (the takes; the film's `paper` take is the exception), `src/world/cast/*`.

## 12. Known gaps after the base

- `day` and `overcast` are a first pass (they work, the kernel stays at its hour); tune them with
  a day scene. The brass env map is baked for night only.
- The paper-era module geometry is still card-like under the new materials (crossed-card trees,
  flat signboards, picket fences); the district rebuilds replace it.
- MeshBasic plaques in the modules (`toneMapped: false`, unlit) read flat and bright at night:
  move them to `B.sign` / `toonMat` (lit) as each module is rebuilt.
- Chimney "log tape" (paper era) is now smoke; Daemon Row's log motif moves to the diary pages
  gabbyd's shop sheds (heights) and the ring buffer tape (signs).
