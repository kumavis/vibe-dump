# Skin Deep — rendering & technical design (render-tech scout)

Scope: software architecture and rendering for a true-to-scale, multi-scale
Three.js model of a 10 × 10 × 10 mm block of dorsal-forearm skin. Biology
numbers here are only the ones that **drive rendering budgets**; the biology
scouts own the final anatomical values (`anatomy/params.js`, see §8). Where I
quote a biological number I give a confidence and a source; where I could not
pin a source I say so rather than invent one.

Everything below was checked against this repo as it stands (three **0.160.1**
installed, Vite shared config `base: './'`, `scripts/thumbnails.mjs` at
1280×800, DPR 2, 1200 ms settle) and against the headless Chromium in this
container (measured, §2.4).

---

## 0. TL;DR decisions

| # | Decision | Why |
|---|----------|-----|
| 1 | **World unit = 1 mm.** Block spans x,y ∈ [−5, 5], skin surface at z = 0 (+z = out of skin, toward the viewer), block bottom at z = −10. | float32 ulp at 10 mm is ~1 nm; no relative-to-eye tricks needed. |
| 2 | **Dynamic near/far, no logarithmic depth buffer.** `near = 0.2·d`, `far = d + 60` (d = camera→target). | Ratio ≤ ~1.5·10⁴, which 24-bit depth handles; log depth kills early-Z and breaks custom shaders. |
| 3 | **OrbitControls** (r160 has `zoomToCursor`, `cursor`, `maxTargetRadius`): damping 0.08, zoomSpeed 2.5, distance 0.02–60 mm, plus zoom **presets** and double-click "fly to point". | 3.5 decades of zoom need ~55 wheel notches at zoomSpeed 2.5; presets make it usable. |
| 4 | **Cut faces = analytic "section shader"** on the block faces and on a movable microtome plane, driven by the same layer/structure functions (JS + GLSL twins) that build the 3D meshes. No stencil caps. | One source of truth; true cross-sections at every zoom; cheap. |
| 5 | **Cells = deterministic brick streaming.** The tissue is partitioned into 100 µm bricks; each brick's cells are a pure function of `hash(brick, seed)`. Bricks are instanced only around the orbit target when the view is < ~0.8 mm tall. The section shader uses the **same hash** so the cut-face cell mosaic coincides with the 3D cells. | Same place always shows the same cells; bounded cost; consistent across scales. |
| 6 | **Quality tiers** from the WebGL renderer string (software / integrated / discrete) set DPR scale and instance budgets. SwiftShader (thumbnail) gets tier 0: macro only, render scale 0.5. | Measured: SwiftShader ≈ 0.6 ms per 1 k triangles at 2560×1600. |
| 7 | **Skin shading:** `MeshPhysicalMaterial` + `onBeforeCompile` wrap-lighting (per-channel, red widest) for fake SSS; sheen for vellus/SC fuzz; clearcoat only for "film on skin" scenarios. No `transmission`. Tone mapping **AgX** (available in r160) or ACES at exposure ~1.0 — A/B on the skin swatch. Env: `RoomEnvironment` → PMREM, no HDR files. | No extra transmission render pass; no network fetch. |
| 8 | **Labels = own projected HTML overlay** (one DOM layer + one SVG for leader lines), each label with a zoom range `[minView, maxView]` in mm of visible height, greedy declutter by priority. Not CSS2DRenderer. | Need leader lines, collision handling, zoom ranges and a11y. |
| 9 | **Scale bar** (1-2-5 steps from 10 mm to 1 µm) + field-of-view readout, always on. | Essential for a true-scale teaching model. |
| 10 | **Scenarios are pure functions of `t`**: `apply(state, t)` writes a fresh `TissueState` from baseline. Particles are stateless `pos = f(i, seed, t)`. | Scrubbing backwards works, screenshots are reproducible, tests are deterministic. |
| 11 | **Smoke test** uses the *global* Playwright (`/opt/node22/lib/node_modules/playwright`, 1.63) — the repo's local Playwright 1.61.1 cannot find a browser with `chromium.launch()` and no options in this container. | Verified in this container (§10). |

---

## 1. Units, precision, camera, controls

### 1.1 Units and coordinate frame

- **1 world unit = 1 mm.** 1 µm = 0.001. Every constant in code gets a suffix
  comment or the helper `um(x) = x * 1e-3`.
- Axes: **x = proximal→distal along the forearm** (direction the hair stream
  points), **y = radial→ulnar**, **z = up, out of the skin**. Skin surface
  mean plane z = 0; dermis at negative z. Block = x,y ∈ [−5, 5], z ∈ [−10, 0]
  plus the hairs, which stick out above z = 0 and can go beyond the block
  edges in x (real arm hairs are longer than 1 cm, see §4).
- Precision check: float32 has a 24-bit mantissa, so the ulp at 8 mm is
  9.5·10⁻⁷ mm ≈ **1 nm**. Smallest thing we draw is a ~0.5 µm melanosome or
  desmosome dot, 500× bigger. three.js builds matrices in float64 in JS and
  uploads `modelViewMatrix` as float32. The vertex shader works on
  camera-relative values of size ≤ 60, so the worst error is ~4 nm. **No
  floating origin or relative-to-eye rendering is needed at this scale.**
- Shader noise must hash **integer** lattice coordinates (`uvec3`, PCG-style),
  never `fract(sin(dot(p, k)) * 43758.5)`. The sine hash loses precision once
  `p·k` reaches the hundreds, and at 1 µm cell features `p·100` already does.
  WebGL2 (the only backend in three ≥ 0.163, and the default in 0.160) has
  `uint`.

### 1.2 Camera and depth

- `PerspectiveCamera(fov = 35°)`. Visible height at distance d is
  `H = 2·d·tan(17.5°) = 0.63·d`.

| View | d (mm) | Visible height H | mm per CSS px at 800 px | What reads |
|---|---|---|---|---|
| Whole block + hairs | 30–40 | 19–25 mm | 0.024–0.032 | block, hairs (~1.5 px wide), layers as bands |
| Surface / layer bands | 5 | 3.2 mm | 0.004 | furrows, follicle openings, dermis vs fat |
| Follicle / gland | 1.2 | 0.75 mm | 0.0009 | sebaceous lobules, capillary loops, epidermis |
| Epidermis | 0.25 | 0.16 mm | 0.0002 | individual keratinocytes (~10 µm = 50 px) |
| Single cell | 0.03 | 19 µm | 0.000024 | nucleus, melanosome caps, RBC in capillary |

- **Dynamic near/far, recomputed each frame** from `d = camera.position.distanceTo(controls.target)`:
  `near = clamp(0.2·d, 0.002, 2)` and `far = d + 60`. Then call
  `camera.updateProjectionMatrix()` only when the values change by more than
  5 %.
  - 24-bit depth resolution at depth z is about `z²/(near·2²⁴)`. At d = 0.03 mm:
    near = 0.006 mm, so at the target the step is 9·10⁻¹² mm, and 60 mm away it
    is 0.036 mm, where a pixel covers ~0.03 mm anyway. **No z-fighting
    anywhere.**
  - At 0.2·d the near plane can clip a hair that crosses between camera and
    target. That is acceptable and reads like a microscope's focal slab. If it
    bothers us, ray-test the hair bounding boxes and pull near in.
- **Don't use `logarithmicDepthBuffer`.** It writes `gl_FragDepth`, which turns
  off early-Z (expensive for the costly section shader). Every custom
  `ShaderMaterial` needs the logdepth chunks or it z-fights, and with dynamic
  near/far we don't need it.
- Camera must stay **outside the solid tissue** by default: after
  `controls.update()`, if the camera is inside the block AABB, push it out
  along the view ray to the face it entered (or to the microtome plane). The
  only exception is **Glass mode**, where entering is allowed.

### 1.3 OrbitControls configuration (three r160)

```js
controls.enableDamping = true;  controls.dampingFactor = 0.08
controls.rotateSpeed = 0.6
controls.zoomSpeed = 2.5          // r160 scales by |deltaY|*0.01 → 0.95^2.5 ≈ 0.88 per notch
controls.zoomToCursor = true      // exists in r160 (added r153)
controls.minDistance = 0.02       // 20 µm: a basal keratinocyte fills ~half the screen
controls.maxDistance = 60
controls.screenSpacePanning = true
controls.maxTargetRadius = 9      // r160: target clamped around controls.cursor
controls.cursor.set(0, 0, -1.5)   // centre of the "interesting" part of the block
controls.minPolarAngle = 0; controls.maxPolarAngle = Math.PI * 0.95  // can look at the underside fat
controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }
controls.autoRotate = false       // turntable would fight the thumbnail and reading labels
```

- Zoom range 60 → 0.02 mm is ×3000 = 8.0 e-folds. One notch is
  ln(1/0.88) = 0.128, so **~62 notches**, which is too many on their own. Add:
  1. **Zoom presets** (buttons plus keys 1–5): *Block* (d=32), *Surface* (5),
     *Layers* (1.2), *Epidermis* (0.25), *Cell* (0.04). Each is a camera flight
     (§6.4).
  2. **Double-click / double-tap** flies to the picked point with d ← d/4.
     Picking raycasts the macro meshes and the block box. Section-shader faces
     are plain planes, so picking them is trivial.
  3. Trackpad pinch sends `ctrlKey` wheel events with small `deltaY`. r160
     already scales by |deltaY|, so pinch is smooth with no extra code.
- **Scale-aware pan/rotate:** OrbitControls pans proportionally to distance
  already. Reduce `rotateSpeed` to ~0.4 when d < 0.5 mm so cell-level views
  don't whip around.
- When the target moves in a scenario flight, animate `controls.target` and
  `camera.position` together (slerp the direction, interpolate log(d)), then
  `controls.update()`. Disable damping during a flight and re-enable after.

---

## 2. Level of detail (LOD)

### 2.1 LOD bands — keyed to visible height H (mm), not distance

Bands overlap so they can cross-fade. A band's weight is
`w = smoothstep(lo_out, lo_in, H) * (1 - smoothstep(hi_in, hi_out, H))`.

| Band | Content | Visible when H (mm) is in | Fade widths |
|---|---|---|---|
| L0 Macro | block box + section shader, surface mesh, hairs, fat lobule shell, big vessels (≥ 100 µm), follicle shells | always | — |
| L1 Meso | follicle internal sheaths, sebaceous lobules, arrector pili, sweat coil tube, subpapillary plexus & capillary loops, nerve fibres, Pacinian corpuscles in fat if present | 0.15 – 8 | ×1.5 at each end |
| L2 Cell | instanced cells (keratinocytes by stratum, corneocytes, melanocytes, Langerhans, fibroblasts, adipocytes as cells, endothelium, RBCs), collagen bundle instancing | 0.012 – 0.9 | ×1.6 |
| L3 Sub-cell | nuclei, melanin caps over nuclei, melanosome transfer, keratohyalin granules, lamellar bodies; immune cell detail | < 0.08 | ×1.6 |

On the **section faces** the L2 cell mosaic is drawn by the shader at every H
where a cell is ≥ 3 px (`cellSize / mmPerPx ≥ 3`). Below that it fades into
layer colour, which stops moiré at macro scale.

### 2.2 Options for populating cells

| Option | How | Pros | Cons |
|---|---|---|---|
| A. **Microscope zone** following the orbit target | Regenerate instances in a sphere/box around the target when it moves | Cells wherever you look | Popping when the target moves; must be deterministic per location, not per visit |
| B. **Fixed sample cores** | A few pre-built cylinders (e.g. 0.3 mm) at chosen sites (follicle, interfollicular epidermis, wound edge) | Trivially cheap; art-directable | Anywhere else shows no cells; looks "diagrammatic" |
| C. **Brick streaming (recommended)** = A done right | Space is split into 100 µm bricks (x,y) × stratum slabs (z). A brick's content is `generateBrick(ix, iy, iz, seed, state)`, a pure function. The active set is bricks within radius R = 0.6·H of the target, capped by tier budget, nearest first. Bricks are cached in an LRU of InstancedMesh slots. | Same cells at a given place forever; bounded cost; incremental (≤ 4 bricks generated per frame); naturally follows zoomToCursor; scenario state just invalidates bricks | More code; needs a slot allocator |
| D. Full population | All cells in 1 cm² | — | ~10⁷ viable keratinocytes per cm² of epidermis — impossible |

**Recommendation: C**, plus an optional **"pinned core"** feature from B:
scenarios can pin a brick region (e.g. the wound edge) so it stays populated
while the camera frames it from further out. That is how a scenario "shows"
cell changes from the Layers preset.

Determinism:

- `seed = hash32(ix, iy, iz, GLOBAL_SEED)` → mulberry32 stream for jitter
  within the brick.
- **Cell centres = jittered lattice** per stratum (one jittered point per
  lattice cell), with `pcg3d(uvec3(lattice))` in **both** JS and GLSL. The
  section shader computes a Worley/Voronoi distance to the same points, so the
  mosaic on a cut face is the true slice of the 3D cells. The JS↔GLSL parity is
  unit-tested in Node by comparing `pcg3d` outputs; the GLSL twin is a string
  in `render/glsl/hash.glsl.js`.
- Cell shape: keratinocytes as low-poly icosphere (detail 1, 80 tris) scaled
  per stratum. They go from basal columnar to spinous polyhedral to granular
  flattened, then corneocytes as hexagonal flat prisms (12–20 tris). Use a
  **per-instance attribute** `aKind` + `aPhase` (cell age / differentiation),
  so one InstancedMesh per geometry type, not per stratum.
- Scenario-driven changes (e.g. parakeratosis, spongiosis, apoptosis) go
  through per-instance attributes written in `generateBrick` from
  `TissueState`. When the state changes for a band, invalidate the affected
  bricks with a version counter per layer.

### 2.3 Instance and triangle budgets by quality tier

Measured in this container (headless Chromium, SwiftShader/Subzero, WebGL2,
1280×800 at DPR 2 = 2560×1600 buffer, `MeshStandardMaterial`, random
placement):

| Scene | Render scale 1.0 | Render scale 0.5 |
|---|---|---|
| 160 k tris (2 000 instanced icospheres d1) | 154 ms/frame | 101 ms |
| 800 k tris (10 000 × d1) | 486 ms | 362 ms |
| 2.4 M tris (30 000 × d1) | 1 298 ms | 1 026 ms |
| Full-screen box running a 27-tap integer-hash Worley shader | 147 ms | 38 ms |

So under SwiftShader, vertex cost is ~0.4–0.6 ms per 1 k triangles and the
section shader's fragment cost scales with pixels. That gives these budgets:

| Tier | Detection | Render scale (× min(DPR,2)) | L2 instance cap | Triangle budget (total) | Shadows | MSAA |
|---|---|---|---|---|---|---|
| 0 software | renderer string matches `/swiftshader\|llvmpipe\|softpipe\|software/i` (same test as `menger-sponge`) | 0.5 | 0 at boot; 1 500 if the user zooms | ≤ 150 k | off | off (FXAA-free; rely on 0.5 scale downsample) |
| 1 integrated / mobile | default, or `navigator.maxTouchPoints > 0`, or the governor stepped down | 0.75 | 6 000 | ≤ 600 k | off (baked contact AO in shader) | 4× |
| 2 discrete | `/nvidia\|radeon\|geforce\|rtx\|arc a/i` and not mobile | 1.0 | 20 000 | ≤ 1.8 M | 1 dir. light, 2048², only at H > 0.5 mm | 4× |

- Plus a **frame-time governor** like `menger-sponge`'s: step down the render
  scale and instance cap after a sustained run of > 40 ms frames, never step
  back up.
- Brick sizing sanity check: a 100 × 100 µm brick of epidermis holds about
  100 basal cells. That assumes ~1 basal keratinocyte per ~100 µm² (basal
  cells ~8–10 µm across; **medium**, Ross Histology / general). Over ~8–10
  viable layers it is ~500–700 keratinocytes, plus ~12–15 corneocyte layers of
  ~10–15 corneocytes each (corneocyte area ~800–1 200 µm²; **medium**,
  general). So ≈ 800 instances per epidermal brick, and tier 1 shows ~7 bricks,
  about 0.2 × 0.4 mm of epidermis. Dermal bricks are cheap (fibroblasts are
  sparse; collagen bundles instanced as ~50 µm capsules at ~100 per brick).
  Fat bricks use the macro lobule mesh plus ~40 adipocytes (adipocytes are
  ~50–150 µm; **high**, general histology).

### 2.4 Cross-fading LODs

- **Dithered (screen-door) fade, not alpha blending**: each LOD material gets
  `uniform float uFade`. The fragment shader discards when
  `uFade < bayer4x4(gl_FragCoord.xy)`. No transparency sorting, works with
  depth, costs nothing. Inject it via `onBeforeCompile` into
  physical/standard materials (one shared helper `withDitherFade(material)`).
- With MSAA on, enable `alphaToCoverage` and write alpha instead, which gives
  smoother fades on tiers 1–2.
- A band at `uFade = 0` sets `mesh.visible = false` (no draw call).
- Brick pop-in: a new brick fades in over 250 ms of wall-clock time (not
  frames, so SwiftShader at 4 fps doesn't drag it out).

---

## 3. Rendering the block

### 3.1 Single source of truth: the layout + layer functions

`anatomy/layout.js` (pure JS, Node-testable) turns `params` + seed into a
`Layout`:

- `surfaceHeight(x, y)` in mm. This is the microrelief: primary furrows as a
  sum of ~3 sets of line families at the angles measured by biology, a few µm
  to tens of µm deep. It is evaluated on a 2D grid and also as GLSL.
- `layerDepths(x, y)` → `{ sc, epi (DEJ), papillary, reticular, hypodermis, fascia }`
  as depths below the local surface. The **DEJ carries rete ridges / dermal
  papillae** as `dej(x,y) = epiMean + A·ridge(x,y)`, where `ridge` is a
  jittered-cellular pattern with the papilla spacing from biology. On the
  forearm A is small (rete are shallow on the forearm; low-medium, biology
  to confirm).
- `structures`: lists of **capsule chains** `{a, b, ra, rb, kind, id}` (tapered
  segments) for follicles (tilted ~30–45° to the surface, pointing distally;
  biology to confirm), hair shafts below the surface, arrector pili, sebaceous
  lobule ellipsoids, eccrine coil (a 3D coil polyline of capsules) and duct,
  vessel graph (deep plexus, ascending arterioles, subpapillary plexus,
  capillary loops), nerve fibres, fat lobules as a 3D Voronoi with septa
  (seeded points).

**Two consumers, same data:**

1. **Meshes** (`render/structures.js`) turn capsule chains into tapered tubes
   (merged BufferGeometry per kind) and ellipsoids into spheres.
2. **Section shader** (`render/block.js`): the capsule list is packed into a
   `DataTexture` (RGBA32F, 2 texels per capsule: `a.xyz, ra` | `b.xyz, rb`,
   plus a kind id). A coarse **2D grid index** (16 × 16 cells over the block;
   each cell lists ≤ 32 capsule ids in a second texture) keeps the per-fragment
   loop short. Use textures, not uniform arrays: WebGL2 only guarantees 224
   fragment uniform vec4s on real hardware (SwiftShader reports 4 096, which is
   misleading).

### 3.2 Cut faces: section shader vs clipping planes + stencil caps

| | Analytic section shader (recommended) | Clipping planes + stencil caps |
|---|---|---|
| What's on the cut | Exact layer bands, rete ridges, cell mosaic, every structure's true cross-section, colour by layer / H&E palette | Flat cap colour per closed mesh |
| Requirements | Layer functions in GLSL + capsule texture | Every structure a closed manifold; 2 stencil passes per clipped object per plane |
| Cost | One fragment shader on ≤ 6 faces + microtome quad | Extra passes × objects × planes; stencil conflicts with transparency |
| Moving microtome plane | Same shader on a quad at the plane, and clip 3D meshes with one `clippingPlanes` entry | Doable, but caps for dozens of tubes are fragile |
| Zoom consistency | Cells drawn procedurally match L2 instances (shared hash) | No cells |

**Recommendation:** the block is a `BoxGeometry` whose 4 side faces and bottom
use `SectionMaterial`. The shader takes the world position, evaluates
`depth = surfaceHeight(x,y) - z`, finds the layer, tests capsules from the grid
cell, and shades. The top face is the living skin surface (§3.3).

The interactive **microtome** is a plane the user drags along x (or y). It sets
`renderer.localClippingEnabled = true` with a single `Plane` on every interior
3D material and the surface mesh. The cap is a quad on the plane with the
same `SectionMaterial`. No stencil.

Section shader details:

- Layer boundaries anti-aliased with `fwidth(depth)`, so a 10 µm stratum
  corneum is a crisp 1-px line at macro scale and a band at zoom.
- **Cell mosaic**: 2D Worley on the face from the stratum's 3D jittered
  lattice, i.e. `pcg3d` of the 3×3×3 neighbourhood. Measured cost: 38 ms
  full-screen under SwiftShader at scale 0.5. That is fine for the
  thumbnail, but gate it on `cellSize/mmPerPx ≥ 3` so it costs nothing at
  macro zoom.
- **Palettes** (uniform-switchable, no recompile):
  - *Living* (default): in-vivo colours. Translucent pale epidermis with
    melanin in the basal layer, pinkish-white papillary dermis, whiter
    reticular dermis, yellow fat with pale septa, red vessels.
  - *H&E* (toggle): eosin pinks and haematoxylin purple nuclei. This teaches
    how slides look and is the "show" link to textbook images.
- Faces get a subtle "freshly cut" look: low roughness, slight wet clearcoat
  only on the section faces. That avoids the "plastic diagram" look.

### 3.3 Top surface

- A `PlaneGeometry(10, 10, 256, 256)` displaced by `surfaceHeight` on the CPU
  at build (66 k verts, ~131 k tris). This is fine for tiers 1–2. On tier 0
  use 128² and rely on the normal map.
- **Microrelief normals**: build a 1024² normal map at startup by rendering
  the GLSL `surfaceHeight` gradient into a `WebGLRenderTarget` once. No image
  files. Secondary furrows and corneocyte scale edges (fine detail) come in
  only as an extra procedural normal term with H < 2 mm.
- **Follicle openings** sit at furrow intersections (hairs emerge at the
  junctions of primary lines; general dermatology knowledge, medium). The
  layout should put follicle exit points at these junctions, not at random
  points.
- At cell zoom (H < 0.5 mm) the top surface fades (dithered) to the instanced
  corneocyte bricks, so you see real flakes overlapping like shingles.

### 3.4 Glass mode (see the follicles, vessels, glands, nerves inside)

- The block shell's SectionMaterial switches to a **fresnel-edged translucent
  shell**: `transparent`, `depthWrite=false`, opacity ~0.08 facing / 0.35 at
  grazing, `renderOrder = 10`. The interior structure meshes stay opaque
  (`renderOrder = 0`), so no OIT is needed.
- Layer interfaces (DEJ sheet with papillae, dermis–hypodermis interface) are
  rendered as **thin translucent sheets** with fresnel edges and
  `renderOrder = 5..7`, sorted deep-to-shallow.
- Fat lobules in glass mode: render only their septa as lines/tubes plus a
  very faint fill. Otherwise ~80 % of the block's volume (fat) hides
  everything.
- Labels for interior structures are enabled only in glass mode or when the
  microtome is within 0.3 mm of the anchor (§6.2).

---

## 4. Hair

Numbers that drive the geometry (biology scouts to confirm):

| Quantity (dorsal forearm, adult) | Range | Model value | Confidence | Source |
|---|---|---|---|---|
| Follicle density | ~15–30 /cm² | **18 /cm²** | medium | Otberg et al. 2004, *J Invest Dermatol* (body-site follicle density/size study; forearm among lowest-density sites) |
| Hair shaft diameter (arm, intermediate/terminal) | 20–70 µm | 40 µm | medium-low | general; Otberg 2004 gives site follicle-size data; biology to confirm |
| Visible hair length above skin | 5–30 mm | 12–20 mm (varied) | low | general; no site-specific source pinned |
| Exit angle to skin surface | 10–40° (lies flat, curls) | follicle 35°, shaft bends to ~15° | low | general observation; biology to confirm |

Consequences:

- Only **~18 hairs** in the block, so **no instancing needed**. Build each as
  a curved tapered tube (centripetal Catmull–Rom spline through 6–10 control
  points, 6 radial × 48 length segments ≈ 580 tris, so ~10 k tris for all of
  them) and merge into one `BufferGeometry` with attributes `aT` (0 root → 1
  tip) and `aTangent`. Below the surface the same spline continues as the shaft
  inside the follicle canal, which ties the macro hair to the follicle mesh.
- At 40 µm and 0.024 mm/px (block view) a hair is ~1.7 CSS px wide, ~3.4
  device px at DPR 2. That is honest and visible. **Do not fatten hairs** to
  make them pop. If a hair drops below 1 device px (tier 0 at scale 0.5),
  clamp the screen-space width to 1 px in the vertex shader and scale alpha by
  `trueWidth/1px` (coverage-preserving). That keeps the correct visual weight
  without inventing thickness.
- **Taper**: tip tapers over the last ~20 % of length (uncut arm hair has a
  natural tapered tip). Base diameter is constant.
- **Shading (cheap Marschner-ish)**: inject via `onBeforeCompile` into
  `MeshStandardMaterial`, or use a small ShaderMaterial with
  lights:true.
  - Kajiya–Kay diffuse `sqrt(1 - (T·L)²)`.
  - Two shifted specular lobes along T: **R** (white, shift −5°, exponent ~80)
    and **TRT** (tinted by hair colour, shift +7°, exponent ~20). The TRT
    lobe gives the warm glint.
  - **Back-scatter translucency**: `pow(saturate(dot(V, -L)), 4) * hairColor * 0.6`.
    Light blond/red hair is very translucent with low eumelanin, so backlit
    arm hair glows. This is the single most recognisable cue for
    strawberry-blonde arm hair, so put the key/rim light behind the hairs in
    the default view.
- **Colour** (linear-light albedo, Fable to finalise): root ~ sRGB `#c58a5c`,
  mid ~ `#d9a776`, sun-bleached tip ~ `#ead0a8` (low confidence, art values).
  Strawberry blonde = pheomelanin-dominant with little eumelanin (general,
  medium). Vary per hair ±8 % in value and ±3° in hue, seeded.
- At cell zoom the shaft near the surface shows cuticle scales: a procedural
  normal pattern in `aT` space, scale edges every ~5–7 µm (cuticle cells
  ~0.5 µm thick, overlapping; medium, general hair biology).

---

## 5. Skin shading on a budget

- **Material**: `MeshPhysicalMaterial` for the surface:
  - `color` ≈ lightly tanned Fitzpatrick II–III. Use **ITA° ≈ 35–43**
    ("intermediate" to "light" in the ITA classification, Chardon et al. 1991;
    Del Bino et al. 2006). CIELAB L* 63–66, a* 10–11, b* 17–18 gives sRGB
    **`#b79179` to `#bd9982`** (computed). That is the *in-situ appearance*,
    so the albedo before SSS should be slightly lighter and less saturated.
    Fable to finalise.
  - `roughness` 0.55 (dry) → 0.35 (after moisturiser), driven by
    `TissueState.surface.gloss`.
  - `sheen` 0.3, `sheenRoughness` 0.6, `sheenColor` pale peach. This fakes the
    desquamating stratum corneum and vellus fuzz at grazing angles.
  - `clearcoat` 0 by default; 0.4–0.8 with `clearcoatRoughness` 0.25 for
    occlusive/oil films and sunscreen. This is the "show" for skin-care
    scenarios.
- **Fake subsurface scattering** via `onBeforeCompile` on
  `RE_Direct_Physical`: replace `dotNL` for the diffuse term with per-channel
  wrap `w = vec3(0.45, 0.22, 0.15)`:
  `diffuse *= saturate((dot(N,L) + w) / (1.0 + w))²`. Add a red terminator
  tint `vec3(1.0, 0.35, 0.25) * smoothstep(0.0, 0.3, w.r + dot(N,L)) * (1 - saturate(dot(N,L)))`.
  This costs a few ALU ops and fixes the "plastic" look.
  - Section faces need no SSS (you are looking at a cut), but a cheap
    **depth tint** in the epidermis band (bluish-white near the surface,
    pinker with depth) reads as translucency.
- **Why not `transmission`**: it triggers a second full render of the opaque
  scene into a transmission render target every frame (big on SwiftShader).
  It is also physically meant for thin dielectric slabs, not turbid tissue.
  Avoid it. `thickness`/`attenuationColor` only work with transmission.
- **Tone mapping**: three r160 exposes `AgXToneMapping` (confirmed in
  `node_modules/three/src/constants.js`); Khronos Neutral arrives only in r162.
  ACESFilmic is known to push skin toward orange and desaturate bright
  highlights. **Recommend AgX at exposure ~1.0, A/B against ACES on a fixed
  skin swatch + hair backlight in a test page; Fable decides.** Set
  `renderer.outputColorSpace = SRGBColorSpace` (default) and keep all palette
  constants authored in sRGB, converted with `Color.setStyle` / `convertSRGBToLinear`.
- **Environment**: `scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture`
  (r160 constructor accepts the renderer). Generated, no HDR file, no
  network. Plus one warm key `DirectionalLight` (sun, from behind-left for
  the hair backlight), one cool fill hemisphere, and an optional rim.
- Background: a dark-neutral radial gradient (CSS behind a transparent
  canvas, or a canvas texture). Avoid coloured backgrounds that shift skin
  perception.
- Ambient occlusion: no SSAO pass (too costly on tier 0–1). Bake **contact
  AO** analytically in the section shader (darken near structure capsule
  surfaces and at layer boundaries) and use a vertex-colour AO on the
  surface mesh near follicle openings.

---

## 6. Labels, focus flights, scale bar, accessibility

### 6.1 CSS2DRenderer vs own overlay

| | CSS2DRenderer | Own projected overlay (recommended) |
|---|---|---|
| Leader lines | no | yes (one `<svg>` layer, one `<path>` per label) |
| Collision / declutter | no (z-index by distance only) | greedy rect packing by priority each frame (≤ 60 labels: trivial) |
| Zoom ranges | manual | built in (`minView`/`maxView`) |
| Occlusion | no | rule-based + optional throttled raycast |
| A11y | DOM elements, no structure | real `<button>`s with roles + a parallel structure list |

**Recommendation:** `ui/labels.js` owns one absolutely-positioned
`<div id="labels">` (pointer-events only on chips) and one full-size
`<svg id="leaders">`.

- The anchor is projected with `vector.project(camera)`. The chip is placed at
  an offset slot (8 compass slots, preferring the side away from the block
  centre), and a leader line goes from the anchor dot to the chip.
- Positions update with `transform: translate3d()` (no layout thrash). The
  overlay updates at most every frame, and only when the camera or state
  moved.
- **Visibility by zoom**: each label has `minView`/`maxView` in **mm of
  visible height H**. For example, *Stratum corneum* shows at H ∈ [0.05, 1.5],
  *Hypodermis (subcutaneous fat)* at H ∈ [4, 40], *Keratinocyte (spinous)* at
  H ∈ [0.01, 0.2]. Fade opacity over the range ends.
- **Occlusion rules** (cheap, deterministic): anchor kinds
  - `face`: on a cut face or the microtome; visible if the face is
    front-facing.
  - `surface`: on the skin surface; visible if z-up faces the camera.
  - `interior`: visible only in glass mode or when within 0.3 mm of the
    microtome plane.
  - `free`: e.g. hair above skin; raycast every 6th frame against macro proxies.
- **Declutter**: sort by `priority` (scenario-highlighted labels first, then
  ones near the screen centre), place greedily, and drop overlapping chips.
  Dropped labels keep their anchor dot (small, hover shows a tooltip), so
  nothing is ever silently invisible.

### 6.2 Click-to-focus

- Clicking a chip (or a list entry) emits `focus:request {labelId}`. The
  camera module flies to the label's `focus` bookmark
  `{target, dir, H}`, or derives one: target = anchor, distance =
  `H / 0.63`, keeping the current direction unless the anchor kind needs a
  face-on view.
- Flight: 900 ms ease-in-out. Interpolate **log(d)**, not d, so zooming 3
  decades feels uniform. Slerp the direction. If
  `prefers-reduced-motion`, cut instantly.
- Clicking in 3D on a structure (raycast on macro/meso meshes, or on section
  faces via the capsule lookup in JS, which mirrors the shader) highlights it
  with an emissive pulse plus its label.

### 6.3 Scale bar (mandatory)

- `mmPerPx = (2·d·tan(fov/2)) / canvasCssHeight`, measured at the target
  distance (state that in the tooltip: "scale at the focus point").
- Choose a bar length L from the 1-2-5 sequence
  {10, 5, 2, 1, 0.5, 0.2, 0.1, 0.05, 0.02, 0.01, 0.005, 0.002, 0.001} mm so
  that `L/mmPerPx` is in [80, 200] px. Label in mm if L ≥ 1, else µm
  (`1 mm`, `500 µm`, … `1 µm`). Use the real micro sign "µ" (U+00B5).
- Next to it, a **field-of-view readout** ("Field 0.75 mm") and a **reference
  ghost** that appears on hover: a 40 µm hair-width or 7.5 µm red blood cell
  outline at the current scale. Comparing to familiar objects is the most
  effective scale teaching cue.
- `aria-live="polite"`, throttled to one announcement per 1.5 s after zoom
  stops: "Scale: 100 micrometres per bar".

### 6.4 Accessibility

- All controls are buttons, tabs and sliders with labels, fully keyboard
  operable. Arrow keys orbit, +/− zoom, 1–5 presets, Space play/pause,
  [ ] scrub.
- **Structure index** panel: a list of all labelled structures (grouped by
  layer), with focus and keyboard navigation. Activating an item flies the
  camera and announces a one-sentence description.
- Colour: label chips have ≥ 4.5:1 contrast and never rely on colour alone.
  The layer key has text.
- `prefers-reduced-motion`: no auto flights, no particle drift (static
  snapshots of particles at the current t), instant transitions.
- The canvas has `role="img"` and an `aria-label` that updates with the
  scenario and t ("Cut, day 3: clot and neutrophils in the wound gap").

---

## 7. Scenario / animation architecture

### 7.1 Principles

1. **Deterministic, scrubbable time.** Each scenario has `t ∈ [0, 1]` mapped
   to a real-world clock (minutes for sunscreen/TEWL, hours for sunburn
   erythema, days for wound healing and psoriasis turnover, weeks for
   scarring). The timeline shows real units ("Day 3 · 14 h"). It is mapped
   piecewise-logarithmically, because wound healing has fast early events and
   slow late ones.
2. **State is recomputed from baseline**:
   `state = baselineState(); scenario.apply(state, t, ctx)`. No incremental
   mutation, so backwards scrubbing and random-access screenshots work.
3. **Everything reads `TissueState`**: macro meshes (thickness and colour
   uniforms), section shader (layer multipliers, wound SDF), bricks (cell
   kinds/phases), particles (emitter rates), labels (scenario highlights).
   So a change is visible **at every scale** (show, not tell).
4. **Stateless particles**: particle i's position is
   `p(i, t) = emitter.origin(i) + path(i, (t - birth_i) / life_i)` with
   `birth_i` and `life_i` from `hash(i)`. Rendered as InstancedMesh, with the
   per-frame matrix computed in a vertex shader from `uTime` and the
   per-instance seed (no CPU update). Kinds: UV photons (short streaks; UVB
   stops mostly in the epidermis, UVA reaches the dermis, rates from biology),
   water vapour (TEWL) puffs, neutrophils/macrophages (crawling along a vessel
   then a gradient), RBCs in capillary loops (flow along vessel polylines),
   bacteria (S. aureus clusters, C. acnes in a follicle), platelets/fibrin
   strands.

### 7.2 `TissueState` shape (shared contract)

```js
/** @typedef {Object} TissueState  — all lengths mm, all fractions 0..1 */
{
  version: 1,
  t: 0,                         // scenario t (0..1); clock string provided by scenario
  layers: {                     // multipliers on params baseline (1 = normal)
    sc:        { thickness: 1, hydration: 0.3, cohesion: 1, parakeratosis: 0 },
    epidermis: { thickness: 1, turnover: 1, spongiosis: 0, ridgeDepth: 1, melanin: 1 },
    papillary: { thickness: 1, edema: 0, collagen: 1, elastinDamage: 0 },
    reticular: { thickness: 1, collagen: 1, elastosis: 0 },
    hypodermis:{ thickness: 1 },
  },
  surface:   { gloss: 0, film: { kind: 'none', thickness: 0 }, scale: 0, redness: 0 },
  vessels:   { dilation: 1, perfusion: 1, leak: 0 },    // erythema = dilation*perfusion
  inflammation: { level: 0, center: [0,0,0], radius: 0, cells: { neutrophil: 0, macrophage: 0, lymphocyte: 0 } },
  wound: null | {               // analytic SDF shared by JS + GLSL
    kind: 'incision'|'abrasion'|'puncture',
    path: [[x,y],[x,y]], depth: 0.6, width: 0.05,
    phase: { haemostasis: 0, inflammation: 0, proliferation: 0, remodeling: 0 },
    clot: 0, granulation: 0, reepithelialization: 0, scarCollagen: 0 },
  follicles: { sebum: 1, inflamed: [] /* follicle ids */, comedone: [] },
  cells:     { apoptosisRate: 0, mitosisRate: 1, melanocyteActivity: 1, langerhansDensity: 1 },
  microbes:  { kind: 'none', density: 0, sites: [] },
  particles: [ /* { kind, rate, origin, path, seed } emitter descriptors */ ],
  highlights:[ /* label/structure ids to emphasise */ ],
  camera:    null | { bookmark: 'epidermis' } // optional scenario-suggested view
}
```

`core/state.js` exports `baselineState()`, `cloneState(s)`, and
`diffLayers(a, b)` (for brick invalidation). GLSL reads a **packed uniform
block** produced by `packStateUniforms(state) → { uLayer: Float32Array(32), uWound: ..., uVessel: ... }`.

### 7.3 Scenario registration API

```js
// scenarios/index.js
export function registerScenario(def) {}       // called by each module at import
export function listScenarios(mode) {}         // 'anatomy'|'care'|'conditions'|'cuts'
export function getScenario(id) {}

// a scenario module, e.g. scenarios/cut-incision.js
export default registerScenario({
  id: 'cut-incision',
  mode: 'cuts',
  title: 'Paper-cut-depth incision',
  clock: { units: 'days', span: [0, 21], map: 'log' },   // t → real time
  keyframes: [ { t: 0, label: 'Cut' }, { t: 0.1, label: 'Clot' }, ... ], // scrubber ticks
  views: { default: { target: [0,0,-0.2], dir: [0.6,-0.8,0.5], H: 1.2 } },
  pinnedBricks: [{ center: [0,0,-0.1], radius: 0.2 }],
  apply(state, t, ctx) { /* pure: write into state from t */ },
  caption(t) { return 'Day 3: new epithelium creeps under the scab' }, // ≤ 90 chars
})
```

### 7.4 Event bus

`core/bus.js`: `on(type, fn) → off`, `emit(type, payload)`, `once`.
Synchronous, no wildcard. Events:

| Event | Payload | Emitted by |
|---|---|---|
| `mode:set` | `{mode}` | ui/shell |
| `scenario:set` | `{id}` | ui/shell |
| `time:set` | `{t, playing}` | ui/timeline |
| `state:changed` | `{state, dirty:{layers, wound, vessels, cells, particles}}` | core/engine |
| `view:changed` | `{d, H, mmPerPx, target}` | render/camera (throttled to rAF) |
| `lod:changed` | `{band, weight}` | render/lod |
| `focus:request` | `{labelId}` or `{target, H}` | ui/labels, ui/list |
| `label:select` | `{id}` | ui/labels, render/pick |
| `quality:changed` | `{tier, scale}` | core/quality |
| `toggle:set` | `{key:'glass'|'microtome'|'palette'|'layers.<id>', value}` | ui/panels |
| `ready` | `{}` | main (after first rendered frame) |

---

## 8. Module / file layout for 5–7 parallel engineers

```
packages/skin-deep/
  index.html                 # shell markup only (E5)
  style.css                  # (E5)
  src/
    main.js                  # bootstrap: create ctx, import modules, start loop (E1/lead)
    core/
      contract.js            # UNITS, LOD bands, palette keys, label kinds, version (lead; frozen early)
      bus.js                 # event bus (E1)
      rng.js                 # mulberry32, hash32, pcg3d (JS) — parity-tested with glsl/hash (E1)
      state.js               # baselineState, cloneState, packStateUniforms (E1)
      engine.js              # owns current scenario + t; recompute state; emits state:changed (E1)
      quality.js             # tier detection + frame governor (E1)
    anatomy/
      params.js              # ALL biology numbers (from research/*.md) with source comments (bio QA)
      layout.js              # buildLayout(params, seed) → Layout (E2)
      layers.js              # surfaceHeight, layerDepths, dej — JS twin of glsl/layers (E2)
    render/
      renderer.js            # renderer, scene, camera, controls, near/far, env, resize (E1)
      camera.js              # flights, presets, keep-outside-block, pick (E1)
      block.js               # box + SectionMaterial + microtome cap (E2)
      surface.js             # top skin mesh, normal-map bake, physical skin material (E2)
      hair.js                # hair splines → merged tubes, hair shader (E3)
      structures.js          # follicles, glands, vessels, nerves, fat lobules meshes (E3)
      micro.js               # brick streamer, cell InstancedMeshes, LOD fade (E4)
      particles.js           # stateless instanced particles (E4)
      lod.js                 # band weights from H, withDitherFade helper (E4)
      glsl/
        hash.glsl.js         # export const HASH_GLSL = `...` (E1)
        layers.glsl.js       # GLSL twin of anatomy/layers.js (E2)
        section.glsl.js      # section shader body (E2)
        skin-light.glsl.js   # wrap-SSS chunk for onBeforeCompile (E2/Fable)
        hair.glsl.js         # Kajiya-Kay + TRT + backscatter (E3)
        dither.glsl.js       # bayer fade (E4)
    ui/
      shell.js               # tabs, panels, toggles, info card (E5)
      labels.js              # label registry, overlay, declutter (E5)
      labels-data.js         # all anatomical labels with ranges/anchors (E5 + bio QA)
      scalebar.js            # scale bar + FOV + reference ghosts (E5)
      timeline.js            # scrubber, play, keyframe ticks, clock (E5)
      a11y.js                # structure index, live region, keyboard map (E5)
    scenarios/
      index.js               # registry (E6)
      anatomy-tour.js        # (E6)
      care-cleanse.js  care-moisturize.js  care-sunscreen.js  care-retinoid.js  care-exfoliate.js  (E6)
      cond-sunburn.js  cond-eczema.js  cond-psoriasis.js  cond-acne.js  cond-bcc.js  (E7)
      cut-incision.js  cut-abrasion.js  cut-puncture.js  (E7)
    debug/
      testapi.js             # window.__skin (only uses public APIs) (E7)
  tools/
    smoke.cjs                # Playwright smoke test (E7)
    parity.mjs               # node test: rng/layers JS vs expectations (E1/E2)
  research/                  # scout reports (this file)
```

**Narrow shared contracts** (`core/contract.js` and the signatures below)
should be frozen on day 1. Each engineer touches only their own files plus
registration calls:

```js
// render/renderer.js
export function createRenderContext(canvasParent) // → ctx {renderer, scene, camera, controls, bus, tier, layout, params}
export function onFrame(fn /* (dt, now, ctx) */)  // → off
// every render module exports:
export function init(ctx)                          // add objects to ctx.scene; subscribe to bus
export function update(ctx, state, view)           // optional; called when state or view changed
// anatomy
export function buildLayout(params, seed)          // → Layout (pure)
export function surfaceHeight(layout, x, y)        // mm
export function layerAt(layout, x, y, z)           // → {layer, depth, structureId|null}
// labels
export function registerLabel({ id, text, anchor /*[x,y,z]|()=>[x,y,z]*/, kind, minView, maxView,
                                priority = 0, focus /*{target,dir,H}?*/, description }) // → { setVisible, highlight, remove }
// micro
export function pinRegion({ center, radius, id })  // → unpin
// camera
export function flyTo({ target, dir, H, ms })      // → Promise
```

Integration order: E1 contract + renderer stub (day 1, so others can mount).
E2 layout/layers, then section shader. Others build against
`baselineState()` and the fixed seed.

---

## 9. UI shell

**Desktop (≥ 900 px wide)**

```
┌──────────────────────────────────────────────────────────────────┐
│ Skin Deep   [Anatomy][Skin care][Conditions][Cuts]     (?) (⚙)    │ top bar, 44 px
├──────────┬───────────────────────────────────────────┬───────────┤
│ Layers   │                                           │ Scenario  │
│ ☑ hair   │            3D canvas (full bleed          │ list      │
│ ☑ epi…   │             under the panels)             │ (mode)    │
│ Glass ◐  │                                           │           │
│ Microtome│                                           │ Info card │
│ Palette  │                                           │ ≤ 2 lines │
├──────────┴───────────────────────────────────────────┴───────────┤
│ ▶ ──●──────┬────┬────────┬──────  Day 3 · 14 h    [scale bar 200 µm]│ timeline 56 px
└──────────────────────────────────────────────────────────────────┘
```

- Side panels are collapsible, 220 px, semi-opaque over the canvas. The
  canvas never resizes when they toggle, so there are no camera jumps.
- **Info card**: a title, one caption of ≤ 90 characters that changes with t,
  and an optional "more" disclosure. Show, not tell.
- **Zoom presets** are a vertical pill stack on the canvas's right edge
  (Block / Surface / Layers / Epidermis / Cell), with the current H band
  highlighted.

**Mobile (< 900 px, portrait)**

- Top: tabs as a scrollable segmented control. Canvas fills the screen.
  The bottom sheet (peek height 120 px) holds the timeline, scenario chips
  and caption. Swipe up for layers/toggles. Scale bar top-left. Presets
  become a compact "zoom" button cycling through them.
- Touch: one finger rotates, two fingers pinch-zoom and pan, double tap flies
  to a point. Label chips get ≥ 44 px touch targets, and fewer labels are
  shown (priority threshold raised by tier and width).

**Anatomy mode** has no timeline. Its scrubber is replaced by a "layer peel"
slider that lowers the microtome / sweeps the section plane.

---

## 10. Testing

### 10.1 Container gotcha (verified)

- `/home/user/vibe-dump/node_modules/playwright` is **1.61.1** and expects
  `/opt/pw-browsers/chromium_headless_shell-1228`, which is missing, so
  `chromium.launch()` with no options **fails** if `require('playwright')`
  resolves to the repo copy.
- The **global** Playwright **1.63.0** at `/opt/node22/lib/node_modules/playwright`
  launches with no options. It finds `/opt/pw-browsers/chromium_headless_shell-1243`
  and reports `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)))`
  with WebGL2, `MAX_SAMPLES 4`, highp float, and no
  `KHR_parallel_shader_compile`.
- The repo copy works only with
  `executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'`.
  That is also the `CHROMIUM_PATH` for `npm run thumbnails` (the dir is
  `chrome-linux64`, not `chrome-linux` as written in CLAUDE.md).

So `tools/smoke.cjs` should resolve Playwright like this:

```js
const path = require('path'), http = require('http'), fs = require('fs')
let pw
try { pw = require(require('child_process').execSync('npm root -g').toString().trim() + '/playwright') }
catch { pw = require('playwright') }
const launch = () => pw.chromium.launch().catch(() =>
  pw.chromium.launch({ executablePath: process.env.CHROMIUM_PATH }))
```

### 10.2 Smoke script (shape)

- Serve the build dir with a 20-line `http` server. Module scripts don't load
  from `file://` in Chromium. Don't import the repo's
  `scripts/static-server.mjs` from a package.
- `page.on('console', m => m.type()==='error' && errors.push(m.text()))`,
  `page.on('pageerror', …)`, `page.on('requestfailed', …)`. Any external
  request (non-127.0.0.1) is a failure (offline requirement).
- `await page.waitForFunction(() => window.__skin?.ready === true, null, { timeout: 90000 })`.
- Screenshot `00-boot.png` at 1200 ms after ready (thumbnail proxy), then for
  each preset `01-preset-<name>.png`.
- For each `__skin.listScenarios()`: `setScenario(id)`, then for t in
  [0, 0.25, 0.5, 0.75, 1]: `setTime(t)`, `await __skin.frame(2)` (resolves
  after 2 rendered frames), and screenshot `scn-<id>-<t>.png`. Assert
  `__skin.stats()` = `{drawCalls, triangles, instances, labelsVisible, fps}`
  within tier budgets and `labelsVisible > 0`.
- Toggle glass, the microtome and the H&E palette, and screenshot each.
- Determinism check: screenshot the same scenario/t twice (reload between)
  and compare byte length within ±1 % (or pixel-diff if `pngjs` is present).
- Exit code ≠ 0 on any error, and print a summary table.
- `window.__skin` (from `debug/testapi.js`) exposes only `ready`,
  `listScenarios`, `setMode`, `setScenario`, `setTime`, `preset(name)`,
  `toggle(key, v)`, `frame(n)`, `stats()`. It is always present in the build
  (tiny), because the thumbnail and graders use it too.

### 10.3 Parallel builds without collisions

The package `dist/` is shared, so each engineer builds to a private dir:

```bash
cd /home/user/vibe-dump/packages/skin-deep
npx vite build --outDir /tmp/skin-deep-build/E3 --emptyOutDir --logLevel warn
node tools/smoke.cjs /tmp/skin-deep-build/E3 /tmp/skin-deep-shots/E3
```

`--emptyOutDir` is required because the outDir is outside the project root.
Only the lead runs the real `npm run build -w @vibe-dump/skin-deep`,
thumbnails and `assemble:apps`.

Also run `node tools/parity.mjs` for the JS-side tests: layer functions
monotonic, DEJ inside the epidermis band, capsule texture round-trip, and
pcg3d golden values. These golden values are hard-coded in both the JS test
and a tiny GLSL readback test inside the smoke page (`__skin.selfTest()`
renders 8 hash values to a 8×1 float target and returns them).

---

## 11. Thumbnail (1280×800, DPR 2, 1200 ms after networkidle/waitFor)

- Under SwiftShader, expect ~4–10 fps with the tier-0 budget (measured costs
  in §2.3). Cold shader compile without parallel compile can take seconds.
  So:
  - Show a `#boot` overlay. Call `renderer.compileAsync(scene, camera)` (r160
    has it), render 2 frames, add `html.ready`, then remove `#boot`.
  - Declare it in package.json:
    `"thumbnail": { "waitFor": "!#boot", "settle": 1500 }`. 1500 ms leaves the
    first brick fades/caption settled, but nothing is timed to 1200 ms
    exactly.
- **No timed intro animation.** The thumbnail is the default Anatomy view at
  rest: 3/4 view from above-distal-radial, d ≈ 30 mm (H ≈ 19 mm), block
  slightly below centre, hairs backlit by the key light so they glow
  strawberry-blonde against a dark background. Two cut faces visible show
  thin epidermis, a ~1.2 mm dermis and the deep fat. This is true scale, and
  the fat really is most of the block.
- Labels: show ≤ 4 high-priority macro labels (Hair, Epidermis, Dermis,
  Subcutaneous fat). Chips at ≥ 13 CSS px are legible at card size. Collapse
  side panels by default on first load if width < 1400, so the subject owns
  the card.
- Tier 0 is forced by the renderer string, so the thumbnail is at render
  scale 0.5 (1280×800 device px, downsampled by the shot to 1280×800 CSS).
  This is acceptable. Don't special-case the thumbnail beyond that.

---

## Numbers table (rendering-relevant)

| Quantity | Range | Model value | Confidence | Source |
|---|---|---|---|---|
| World unit | — | 1 mm | high | design decision |
| float32 ulp at 8–10 mm | — | ~1 nm | high | IEEE-754 (24-bit significand) |
| Camera fov | 30–45° | 35° | high | design |
| Camera distance | 0.02–60 mm | presets 32 / 5 / 1.2 / 0.25 / 0.04 mm | high | design (§1.2) |
| near / far | — | 0.2·d (≥ 0.002) / d + 60 | high | depth-precision calc §1.2 |
| OrbitControls zoom per wheel notch (r160) | — | 0.95^zoomSpeed; zoomSpeed 2.5 → ×0.88 | high | `OrbitControls.js` r160 `getZoomScale` |
| Notches from 60 → 0.02 mm | — | ~62 | high | calc |
| SwiftShader cost, 2560×1600 | — | ~0.4–0.6 ms / 1 k tris; 27-tap Worley full-screen 147 ms (38 ms at scale 0.5) | high (this container) | measured §2.3 |
| Tier triangle budget | — | 150 k / 600 k / 1.8 M | medium | measured + judgement |
| L2 instance cap | — | 0 (1.5 k on zoom) / 6 k / 20 k | medium | §2.3 |
| Brick size | 50–200 µm | 100 µm | medium | design |
| Epidermal instances per brick | 600–1 000 | ~800 | medium | derived from cell sizes below |
| Basal keratinocyte diameter | 6–12 µm | 9 µm | medium | Ross Histology / general |
| Corneocyte area | 700–1 200 µm² | 1 000 µm² | medium | general (classic corneocyte morphometry; biology to cite) |
| Adipocyte diameter | 50–150 µm | 90 µm | high | general histology |
| RBC diameter / thickness | 7–8 / ~2 µm | 7.5 / 2 µm | high | general physiology |
| Dorsal-forearm epidermis (total) | ~55–100 µm | 75 µm | medium | Sandby-Møller et al. 2003, *Acta Derm Venereol* (site epidermal thickness); biology to confirm |
| Dorsal-forearm dermis | ~0.9–1.5 mm | 1.2 mm | medium-low | general ultrasound literature; biology to cite |
| Hair follicle density, forearm | ~15–30 /cm² | 18 /cm² | medium | Otberg et al. 2004, *J Invest Dermatol* |
| Arm hair shaft diameter | 20–70 µm | 40 µm | medium-low | general; biology to confirm |
| Hair width on screen at block view | — | ~1.7 CSS px | high | calc |
| Skin colour target (in situ) | ITA° 35–43 | L* 64, a* 10.5, b* 17.5 → sRGB ~#ba957d | medium | ITA classification: Chardon et al. 1991; Del Bino et al. 2006 |
| Hair colour (art) | — | root #c58a5c, mid #d9a776, tip #ead0a8 | low | art direction; Fable to finalise |
| Label zoom range unit | — | mm of visible height H | high | design |
| Scale bar target length | 80–200 CSS px, 1-2-5 steps | — | high | design |
| Thumbnail settle | 1200 ms default | `waitFor !#boot`, settle 1500 | high | `scripts/thumbnails.mjs` |

---

## Myths to avoid (rendering-side, plus the anatomy myths renderers commonly bake in)

1. **"Exaggerate the epidermis so people can see it."** At true scale the
   epidermis is ~0.075 mm on a 10 mm block, a 0.75 % sliver. Don't thicken it.
   Make it findable with zoom presets, labels and the scale bar. The fat
   making up most of the block is a correct and valuable lesson.
2. **Hairs as thick rods sticking straight up.** Arm hair is ~40 µm, leaves
   the skin at a shallow angle and lies along the forearm's hair stream. It
   emerges from follicles tilted in the dermis, at furrow intersections.
3. **Meissner corpuscles in hairy forearm skin.** They belong in glabrous
   skin (fingertips, palms, soles). Hairy skin has hair-follicle (lanceolate)
   endings and free nerve endings instead. Don't drop a textbook "all
   receptors" set into this block. Pacinian corpuscles are mainly deep and
   glabrous-associated, so include one only if biology confirms it for the
   forearm.
4. **Blood vessels in the epidermis.** The epidermis is avascular.
   Capillary loops stop in the dermal papillae, and the shader/brick
   generator must never place an RBC above the DEJ.
5. **Pink, uniformly coloured skin.** Use the measured ITA range. In-vivo
   dermis looks whitish/pinkish, not red. Default to the *Living* palette and
   offer H&E as a labelled toggle, so stain colours aren't mistaken for life.
6. **Sebaceous glands as big yellow balls on the surface.** They are lobules
   draining into the follicle canal, in the dermis.
7. **Arrector pili attached to the epidermis on the wrong side.** It runs
   from the follicle bulge region to the papillary dermis, on the side the
   hair slopes toward (the obtuse-angle side). Biology to confirm and
   specify.
8. **Sweat glands as straight tubes.** Eccrine glands are coiled secretory
   portions deep in the dermis or upper hypodermis. The duct runs up and
   corkscrews through the epidermis (acrosyringium) and opens on ridges or
   plateaus, not in follicles.
9. **Cells as cubes/spheres of one size.** Basal cells are columnar, spinous
   polyhedral, granular flattened, and corneocytes are huge flat hexagonal
   flakes (~30–40 µm across, < 1 µm thick).
10. **Log-depth buffer "because the scene is multi-scale".** It is unneeded at
    mm units with dynamic near/far, and it breaks early-Z and custom shaders.
11. **Sine-based GLSL hash at micron frequencies.** It gives visible
    banding/repetition. Use an integer PCG hash.
12. **Turntable autorotation.** It fights the thumbnail, the labels and
    reading.
13. **Alpha-blended LOD cross-fades.** They cause sorting artefacts. Use a
    dithered fade.
14. **Using `transmission` for skin.** It is costly, and physically it models
    thin dielectric slabs, not turbid tissue.

---

## Recommendations for the 3D model (actionable checklist)

1. Freeze `core/contract.js`, `TissueState`, the bus events and the module
   `init/update` signatures on day 1. Assign E1–E7 per §8.
2. Adopt mm units, z = 0 skin surface, dynamic near/far, r160 OrbitControls
   with zoomToCursor, presets and log-distance flights.
3. Make `anatomy/layout.js` + `layers.js` the single source of truth and
   mirror them in GLSL with parity tests. Pack structures into a capsule
   `DataTexture` with a 16×16 grid index.
4. Render cut faces and the microtome cap with the analytic section shader
   (Living + H&E palettes, AA'd boundaries, hash-matched cell mosaic). No
   stencil caps.
5. Stream deterministic 100 µm cell bricks around the target when
   H < 0.9 mm. Let scenarios pin regions. Fade with a Bayer dither.
6. Use quality tiers from the renderer string plus a one-way frame governor.
   Tier 0 for SwiftShader thumbnails.
7. Build ~18 merged tapered-tube hairs with Kajiya–Kay + TRT + backlit
   translucency, at true 40 µm width with coverage-preserving min-width.
8. Shade skin with `MeshPhysicalMaterial` + wrap-SSS chunk + sheen. Use
   clearcoat for films, AgX vs ACES A/B, and RoomEnvironment PMREM. No
   transmission, no HDR files, no CDN.
9. Build the own label overlay with leader lines, zoom ranges, occlusion
   kinds, a declutter pass and a structure index. Show the scale bar and FOV
   readout at all times.
10. Make scenarios pure `apply(state, t)` with real-world clocks and
    stateless particles, and drive every scale from `TissueState`.
11. Smoke-test with the global Playwright (or the repo copy + `CHROMIUM_PATH`)
    against per-engineer `--outDir` builds, with screenshots per scenario/t,
    console-error gating and determinism checks.
12. Thumbnail: `waitFor: "!#boot"`, settle 1500, static backlit 3/4 view,
    ≤ 4 labels, panels collapsed.

## Open questions

- Biology to supply the final site-specific values: rete ridge
  amplitude/spacing on the dorsal forearm, follicle angle and depth (does the
  bulb reach the hypodermis for arm hairs?), sweat gland density, capillary
  loop density, nerve ending types, and subcutaneous fat thickness. The last
  one decides whether the 10 mm block bottom is fat or reaches the deep
  fascia/muscle.
- Should the block bottom show deep fascia/muscle if fat is thinner than
  ~8.7 mm on a lean forearm? If yes, add a `fascia`/`muscle` layer to
  `layerDepths`.
- AgX vs ACES for skin under our lights, and the final colours: Fable's call.
- Whether to keep the H&E palette (recommended) given the "show, not tell"
  brief.
- Shader compile time under SwiftShader for the full section shader still
  needs measuring once written. If it is > 5 s, split a cheap tier-0 variant
  (no cell mosaic, ≤ 8 capsule tests).
- Wound geometry at macro scale: should a cut physically open the block
  (CSG-like displacement of the section faces) or only show in the
  microtome/section views? I recommend an analytic wound SDF in the section
  shader plus a displaced surface mesh along the cut. Confirm with the
  scenario owner.
