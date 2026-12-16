# Kernel City: the Text Mode version (`?world=textmode`)

`?world=textmode` plays the same pilot (same script, voice, score, timing, scenes and cameras) in
the Text Mode city (`src/world/tm/`), with the typeset ASCII cast (`src/world/ascii/`), the CRT post
(`src/post-tm.js`) and a console-dialog overlay (`body.world-textmode` in `style.css`). Without the
switch nothing changes: the default "Brass & Pneumatics" film, its cast, grade and overlay are
untouched. What it is and why is in [DESIGN.md §1](./DESIGN.md) ("The Text Mode version"). This
file covers how it hangs together and how to keep it working when the default city changes.

## 1. Files

```
src/post-tm.js              CRT post: phosphor bloom, tube pass, scanlines; buildPost / registrationAt
src/world/tm/plan.js        builds the default city off-screen and keeps its API as the PLAN
src/world/tm/kit.js         VGA palette, Sheet / Geo / LiveScreen, the cell skin, the quantiser
src/world/tm/city.js        buildTmCity(scene, script): the whole buildCity API (inherits the plan's)
src/world/tm/heights*.js    the Heights (heights.signs.js: signposts, their wires, the sockets)
src/world/tm/kernel*.js     the Undercliff: cliff and lifts, clock and ring buffer, plaza, halls,
                            harbour, hexdump risers (kernel.walls.js, used by every district's K.skin)
src/world/tm/yard*.js       the Inode Yard / Filesystem Row: hero houses (yard.house.js), harbour
src/world/tm/props.js       the director's props restyled to VGA in place
src/world/ascii/*.js        the ASCII cast: glyph mood skel face wrap parts print fx, one maker per
                            figure (dee gabby tracy pip odette rota sudo extras), index, lab,
                            contract, setlab
src/world/sets/textmode/    the setting take it grew from (cells.js CellAtlas + glyphs, geo.js Geo)
tools/perf.mjs              draw calls / triangles at the WebGL API (--query world=textmode)
tools/ascii-contract.mjs    the cast contract (?lab&still&v=ascii-contract), exits 1 on failure
```

## 2. How it is built

- **The plan.** `harvestPlan(script)` (plan.js) calls `buildCity` into a private scene that is never
  rendered and without a renderer. No env maps are baked, and of the plan's ~30 textures only the
  three plate-atlas pages and two canvases are ever uploaded. It keeps:
  - `plan.paper`: the default city's API object. Every positional answer and every piece of story
    state lives there.
  - `plan.statics`: the merged static meshes, for the skin and for builders that trace a footprint.
    The clockwork detail materials (`DETAIL_MAT = /^(iron|brass|lamp|beacon|glass|sil)/`) go to
    `plan.detail` instead and are never skinned.
  - `plan.find(name)`, the plate maps and the canvas atlas.
- **The Text Mode city** (city.js) returns an object that inherits the plan's API, so the director
  (`src/direct/*`) drives it unchanged. It adds the look in three layers:
  1. **District builders** build their ground in cells and **claim** plan objects (by name or by
     predicate) to draw them themselves.
  2. **The cell skin** recolours any plan static that no district replaced as ANSI cell fills. It is
     keyed on `^text|^glow|outline|^win|^cut|^ink`. The 'cut' walls (terrace risers, flanks) become
     hexdump risers.
  3. **Mirror twins** copy each unclaimed moving prop's transform and state every frame, in
     `scene.onBeforeRender`, after the director has set them.
- **Director props** (props.js, `syncs.push(consoleProps(scene))` in city.js). Each material under
  `director-props` is visited once and patched by `onBeforeCompile`, with cache key prefix `tmProps2|`.
  Its base colour snaps to the nearest VGA ink at the cast's 0.86 gain, never tone mapped. Vertex-
  coloured and `userData.ascii` materials (the cast) are skipped. The not_its_name section tint
  becomes a phosphor ramp on scanlines.
- **The cast.** Each maker builds its toon counterpart's rig (skel.js) with the meshes disabled and
  hangs glyph type on the joints. Its contract (members, heights, points, draw calls) is the toon's
  by construction. The mood comes from `scene.userData.asciiMood`. tm/city.js sets night from its
  own table (`cold_open` 1, `tag` 0.85), because the clockwork sky gives almost every look
  night ≥ 0.6. It also sets `gain: 0.86`, which keeps the cast's whites under the CRT bloom
  threshold (0.92).
- **Determinism.** Nothing in `tm/`, `ascii/` or `post-tm.js` reads `Math.random`, `Date` or
  `performance.now`. `TU.*` and the post's thump and roll come from `state.t`.

## 3. What each hook does

- **film.js**: `TEXTMODE = params.get('world') === 'textmode'` swaps `buildCity(scene, script, { renderer })`
  for `buildTmCity(scene, script)` and `post.js` for `post-tm.js`. It also uses
  `postTm.registrationAt` in `render()` and tags `<body>` with `world-textmode`. `city.setLook(...)`
  still works under the switch because it is inherited from the plan, so `?look=` changes only the
  off-screen plan.
- **world/characters.js**: `buildCast` returns `buildAsciiCast(scene, script)` when `wantAscii()`.
  One switch drives the city, the cast, the post and the overlay together.
- **lab.js** (`?lab`):
  - the ASCII figures join the variant list after the toon looks (`ascii-<id>`, `ascii-contract`,
    order 90+), so `VARIANTS[0]` is unchanged;
  - a variant may stage the scene (`meta.stage`);
  - `?lab&world=textmode` opens on `ascii-dee`.
- **setlab.js** (`?set`):
  - `?set&world=textmode` opens the `textmode` take with the ASCII Dee as the scale figure, and
    `&ascii` does the same for any take;
  - `&cam=x,y,z,tx,ty,tz[,fov]` gives a free camera for stills.
- **style.css**: one block scoped to `body.world-textmode`. It remaps the overlay's CSS variables to
  the VGA palette (blue dialog cells, light-grey double rules, hard black drop shadows, monospace
  everywhere) and adds per-element overrides: the captions, the V.O. slip in cyan on black, the
  chapter block, the cards and pins, the title plate and the start card. Nothing outside that
  selector changes.

## 4. Checks

From the package, in a sandbox (`tools/sandbox.sh DIR`, then `(cd DIR && npx vite build)`):

```bash
node tools/snap.mjs --dist DIR/dist --out OUT --query world=textmode every:6   # GPU=1 for hardware GL
node tools/perf.mjs --dist DIR/dist --query world=textmode not_its_name+3 janitor+10  # scene+s ...
node tools/ascii-contract.mjs --dist DIR/dist                                  # expect CONTRACT OK
```

- **Page errors first.** snap.mjs prints them. A broken claim usually throws on every render, and
  then `?world=textmode` never reaches `ready`.
- **Boot time.** Headless under SwiftShader, boot takes 60–120 s; with `GPU=1` it takes about 5 s.
- **Hangs.** The Playwright tools can print their results and then hang at `browser.close()`.
  Wrap batches in `timeout`.
- **The default film must not move.** Shoot it at a few times before and after any hook change and
  compare with `compare -metric AE`. Expect 0, or under one pixel at t70 and t390.
- **Determinism.** Expect AE 0 between stills shot forward, in reverse and as bare seeks.
- **Budget.** Text Mode peaks at about 209 calls and 250k triangles (not_its_name), well inside
  400 calls / 2M triangles.

## 5. Maintenance: when the default city changes

The Text Mode city derives every position from the live default city, so anchors, lifts, houses,
signs and routes follow a rebuild automatically. What can break is the **claims** and the **skin**.

1. **Statics by name.** plan.js finds the statics by the `city:<mat>` merged-group naming
   (`Builder.build(root, 'city')`). If materials are renamed:
   - the cell skin keys on `^text|^glow|outline|^win|^cut|^ink`;
   - fine detail must match `DETAIL_MAT` to stay unskinned;
   - the plate-atlas meshes come in as `text-plates:<page>` and are quantised as printed boards.
2. **Claims.** A changed prop can silently do nothing (its plain mirror twin shows instead), or it
   can throw (a shape match that then reads a member the new prop lacks). The current claims:
   - **by name:** `ring-buffer` and every `ring-buffer:*` (fittings, plates, lamp), `departures`,
     `sea`, `chimney-tape`, `vfs-mosaic`, `ship:nvme0`, `tube-glass`, `under:spin`, `sign.wires`,
     `sign.sockets`, `yard:hero:*` (the skinned hero-house meshes);
   - **by shape or position:** the orphan-list plaque (a 1.1 × 1.375 plane) and its board, and the
     31-tile block InstancedMesh. Its sync reads `instanceColor` when the plan has one, and otherwise
     the tile's up axis (held = flipped);
   - **by identity:** each hero house root (`house:<key>`, from `paper.house(key)`), the signposts
     and their wire mesh (heights.signs.js), the crane, and the harbour ship parts.
3. **Sign wires.** The clockwork `signs.js` draws every wire as ONE mesh, `sign.wires`, with
   per-wire visibility (`uWv`) and slack (`uWm`) uniforms set in `onBeforeCompile`.
   heights.signs.js claims it and redraws the rubber runs with the same vertex code. It reads the
   per-wire values from `sign.wires.userData.wireU` when the plan shares them, and otherwise from
   `paper.sign(name).state.wire` with the plan's formulas. If signs.js changes its attributes or
   uniforms, change this file to match.
4. **Hero houses.** yard.house.js draws each hero house from the plan house's bones (front, back,
   left, right, roof and, for `gabby.hidden`, the struck name **board**, `h.root.children[3]`). It
   re-bases their heights from the plan's 0.3 plinth to its own 0.12 slab. If city/yard.js reorders
   a house's bone children, or changes `BOARD.tilt` (0.15), update `heroHouse()`.
5. **New props.** New props in a rebuilt city show up as mirror twins in VGA inks. Props with a
   `ShaderMaterial` (gears, steam, puffs) are skipped and stay invisible. That is fine, but look at
   the wides. Anything still in brass and enamel needs one of two fixes: a claim (hide it and add a
   cell-skinned stand-in), or a name an existing claim matches.
6. **The sky.** The cast's night is tm/city.js's own `NIGHT` table, not the plan's sky. Add new
   night scenes there.
7. **Director props.** These are new cards, tapes and canvases from `src/direct/`. props.js snaps
   any lit or mapped material under `director-props` to VGA. An emissive, HDR or custom-shader prop
   (a lamp globe, a lantern) keeps its look. Give it a `userData` opt-out or a claim if it leaks.
8. **Clue props on TM screens.** If a director prop lies over a Text Mode screen, as Rota's chalk
   board does, leave that screen blank so the two texts don't collide. The janitor board's console
   lines were removed for this reason.
9. Then re-run §4.

## 6. Known gaps, not done (ranked, as of the December 2026 QA)

1. **Enamel plates.** The plate atlas is quantised through `PLATE_INKS` but keeps antialiased serif
   type and rounded enamel borders, so these signs read as recoloured brass-age plates:
   - the `/proc` PUBLIC ENQUIRIES sign over the newsstand (t252), the scene's hero sign;
   - the lift header plates `0 read` / `1 write` with RING 0 · PRIVILEGED strips (t80, t252);
   - the KERNEL RING BUFFER plate (t140, t384);
   - the olive PLEASE KNOCK plaque (t124).
   A takeover of the `/proc` sign alone fixes the most visible one.
2. **Office lamps (director props).** The brass picture lamp over the case board blooms gold (t116,
   t128, t136). The ceiling globe (t116) and the wall sconce (t124) stay smooth shaded. The books
   office has the same lamps.
3. **Rota's oil lantern** on the .gz bales (t152, t156) is smooth glass and brass with a soft glow.
4. **The failed_save alarm cue** (red beacons, t≈77–85) has no Text Mode equivalent. `tm/` has no
   alarm handling, and `beacon` is a `DETAIL_MAT` that is never skinned.
5. **Small ones:**
   - the white-roofed yard house blooms in the aerials (t64, t284);
   - the flashback inset (t236) has a tan frame and two cage posts that bloom white;
   - the hanging `$` sign over Dee's office is seen edge-on as two yellow blobs (t148, t368, t376);
   - the concourse stoneK footing discs (t204);
   - IRQ ripples seen edge-on;
   - departures destinations in light blue;
   - the yard ghost stays upright while its walls lean, and its east wall falls outward (t341.2);
   - the hang-up card pin is brown (t316);
   - Pip's low-contrast teal face on the teal kiosk (t252, t260).
6. **By design, reads fine:**
   - the cast's cursor block blooms yellow beside Dee's head (t92, t300, t304);
   - the director's cards (t316, t360) keep antialiased Courier on VGA inks;
   - the struck name board (yard.house.js) is white on red with "(deleted)", the TM struck-sign
     style, rather than the default's cream board with a red strike line.
7. **Bundle.** film.js imports `tm/city.js` and `post-tm.js` statically, so the default film's JS
   chunk grows from about 181 KB to 305 KB. Its frames are unchanged. A dynamic import under the
   switch would need an async boot.
8. **Memory (optional savings).**
   - Text Mode's JS heap is about 340 MB against 216 MB for the default; it stays flat over repeated
     passes. Most of the extra is the cell atlases' CPU copies and the retained plan.
   - The plan-only canvases (about 94 MB of CPU memory) could be freed, and the CPU copies of the
     static cell atlases dropped.
   - Plate pages 2 and 3 cost about 85 MB of GPU each for a few hundred triangles of kernel skin.
