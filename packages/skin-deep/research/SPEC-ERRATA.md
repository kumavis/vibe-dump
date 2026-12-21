## LEAD RESOLUTIONS (binding) — 2026-12-21, deputy lead (medical + engineering)

Every entry below this section has been decided. A resolved entry overrides the SPEC; "accepted" means the code's
reading is now the contract. New lead decisions carry ids LR-n. Contract bumped to `CONTRACT_VERSION = 3`.
Checks green after the changes: `node tools/parity.mjs --gl` (123,736/123,736), `check-wp6` (3,080), `check-wp7`
(4,460), `check-wp8` (901), `npx vite build`, `tools/smoke.mjs --quick` (5 scenarios + core) and `--touch`.

### New lead decisions

- **LR-1 subepidermal blister (MEDICAL/CONTRACT; resolves WP7-R5, completes WP1a-8/RV-2).** New leaf
  `surface.elevBlister` (0-1, default 0): the share of `extraElevUm` that is a serous cleft at the DEJ. The epidermis
  (rete included) lifts by the cleft height, the dermis and its papillae stay put. Shares: dermal `elevDermal`, then
  blister `elevBlister` (clamped to what is left), the rest above the SC. `LAYER.BLISTER` (index 13, appended) lies
  between the new stack interface `dermTop` (top of the papillary dermis, cleft floor) and `dej` (epidermal
  underside, cleft roof); `dermTop == dej` everywhere without a blister. Packed `@elevBlisterUm` (elev, v24.x).
  core/layers.js, glsl/layers.glsl.js, tissue.js (+GLSL), zones.js, pack.js; cond-ak-scc cryo +1 d sets 400 um,
  elevDermal 0, elevBlister 1.
- **LR-2 non-scarring regeneration (MEDICAL/CONTRACT; resolves WP8-R3).** New leaf `wound.regen` (0-1, default 0),
  sampled at the closest path point like `gape`: open cavity depth = `depthMm x (1 - regen)` (floor rises; all fill
  classes use the raised depth; regen 1 = no cavity, normal layer stack). Scarring wounds keep 0 (SCAR replaces their
  cavity). Packed v24.y. core/wound.js + GLSL (`sd_cavityDepth`); cut-scratch (full epidermis by 7 d), cut-care-compare
  (moist filled by 14 d, dry by 21 d).
- **LR-3 capsules vs hypodermis slider (resolves WP1b open (b)).** Capsules are registered ONCE with baseline
  (h = 3.5) coordinates and never repacked/cleared. Lookups remap endpoint z with `remapDepth(z, h)`; radii are never
  scaled (true scale). The grid lists each capsule in every bin it touches for h in [2, 8]. core/capsules.js
  (`query(x, y, z, h)`), GLSL helpers in LAYERS_GLSL: `sd_hypodermisMm()`, `sd_remapDepth`, `sd_capsuleBin`,
  `sd_capsuleTaps`, `sd_capsuleCell`, `sd_capsuleListIndex`, `sd_capsuleFetch` (remapped), `sd_capsuleSdf`.
- **LR-4 SCENARIO_LABELS contract (resolves WP8-11; WP5 fills it).** `SCENARIO_LABELS` in data/labels.js is an object
  keyed by §3.4 id: `{ id, text, description, band: 'macro'|'meso'|'cell', registeredBy: [scenarioIds], sources?: [] }`
  (text and description verbatim from §3.4; registeredBy includes care-sunscreen for `sunburn-cell`, WP6-R2). Rows
  carry NO `anchor`, `kind` or `priority`: the scenario supplies those in `ctx.labels.register({...row, anchor, kind})`
  in enter() and removes the handle in exit(). The scenario-side fallbacks stay until WP5 lands the table.
- **LR-5 labelsVisible (resolves WP1b-11).** WP5's `ctx.labels` MUST provide `visible() -> string[]`: the ids of
  chips shown after declutter in the main view this frame (not dots-only labels). `__skin.labelsVisible()` uses it.
- **LR-6 magnifier toggle (resolves WP6-1).** `state.props.magnifierToggle = { options: [{ label, zone, view }] }`
  (JSON) is the contract. When present WP5 renders one button per option inside `#magnifier` (44 px touch target,
  `aria-pressed`), emitting `magnifier:set` with that option's `view`. The user's choice holds until the next
  keyframe that changes `state.magnifier` (the engine re-emits then) or a scenario/variant change.
- **LR-7 auto-camera (resolves WP1b-9, WP1b-R3).** `#toggle-autocam` emits `setting:set { key: 'autoCamera', value }`;
  WP1 reads `ctx.settings.autoCamera` (default on). Off suspends every automatic move, stops-clock poses included.
- **LR-8 builder registration (confirms WP1b-4/5/12).** `ctx.lod.register(material, band, host?)` (band 1-3 = dithered
  LOD, `null` = warm-up only, `host` = Mesh a variant material is swapped onto); clipped materials use the shared
  `ctx.clipPlanes` (6) or none; pick providers `ctx.pick.addProvider(fn(ray, maxT) -> { t | point, normal?, layer?,
  structureId, provider } | null)`, nearest hit in front of the analytic surface wins.
- **LR-9 state.settings (resolves WP1b open (a)).** `baselineState` copies only the §5.4 settings keys; UI-only
  settings (`autoCamera`) stay in `ctx.settings`. core/state.js.
- **LR-10 display before pose (resolves WP7-R3 request).** The engine sets `ctx.state` and resolves `ctx.display`
  BEFORE `def.pose()`; pose may read `ctx.display`. core/engine.js.
- **LR-11 portrait Block framing (resolves WP1b-8).** On aspect < 1 the Block preset (and the stops-clock base view)
  uses H = min(H at the 60 mm orbit limit, max(20, 25 / aspect)); landscape keeps H = 20 exactly. core/camera.js;
  smoke.mjs expects it.
- **LR-12 palette rows (resolves WP8-6).** Living `suture #1F2A44`, `gauze #F7F5F0`; H&E `serum #F6D3E2` (BLISTER
  layer / oedema fluid). Living colour of the BLISTER cleft: `serum` #F2E2A0 with `interstitialFluid` alpha (0.25).
- **LR-13 tone mapping (resolves WP1b-6).** AgX stays; the skin material's base albedo is `STYLE.skin.albedo`
  (#B48765, same hue family), not the palette starting albedo; WP2 measures against #B79177 (dE <= 5) and reports.
- **LR-14 warm-up hooks (resolves WP6-2, WP8-12, WP1b-13).** Optional `def.warmup(ctx) -> Object3D[]` is contract;
  materials returned stay alive (programs cached). Added to cut-laceration (suture, gauze), cond-ak-scc and
  cond-melanoma (shared line materials, `cond-shared.lineWarmup`). Smoke: 0 program recompiles on scenario change.
- **LR-15 sunburn vessels (MEDICAL; resolves WP6-R7).** care-sunscreen couples `vessels.lumen` / `plexusDilation`
  to erythema at the §4.1.3 peak ratio (0.7 <-> 1.6 / 1.5): Z2 no-reapply +24 h lumen 1.39, plexus 1.32.

### Per-entry decisions

- WP1a-1: accepted (v20 slot); sizes now per LR-1/LR-2 (`STATE_TEX_W` 28, `ZONEF_SLOTS` 25, `ZONEF_FLOATS` 100).
- WP1a-2: accepted (row 5 texels 14-21 follicle papule amplitudes).
- WP1a-3: accepted; SPEC §5.3.3 amended: `follicleBumps` = goosebump papule only; the folliculitis pustule is the
  zone `extraElevUm` ('dome', follicles mask).
- WP1a-4: accepted (woundBand uses the static half width 0.5 x widthMm + extraMm).
- WP1a-5: accepted (satBot and deeper flat).
- WP1a-6: accepted (crust = crustUm x crust; 30 um sheet; precedence CRUST > EPITHELIUM > DESICCATED > SCAR >
  GRANULATION > CLOT > CAVITY); amended by LR-2 (depth = cavityDepth).
- WP1a-7: accepted (A capped at min(viable, papillary) - 10 um).
- WP1a-8: resolved by RV-2 + LR-1 (three-way elevation split; see digest).
- WP1a-9: accepted: furrow nodes to ~-78 um kept (primary furrow 45 um; node depth inside the 20-100 um dorsal
  forearm range). No change (would move every orifice).
- WP1a-10: accepted (`filmUm` blended as on the GPU).
- WP1a-11: accepted (fields.js, relief.js, bumps.js are WP1 core).
- WP1a-12: accepted (tissue s, stratumIndex, film.kind enum, strata conventions).
- WP1a-13: accepted (`src` holds Appendix A ids only).
- WP1a-14: accepted (layout design choices).
- RV-1: accepted (true-scale DEJ means: epidermis 75.0, viable 57.0 um).
- RV-2: confirmed binding; extended by LR-1 (`elevBlister`). Who sets what: see digest.
- RV-3: accepted (no transcendental functions in twins; parity 1e-5).
- RV-4: accepted (stratified shaft lengths; frozen shared layout).
- RV-5: accepted.
- RV-6: decided: keep the pseudo-code spacing (~1,030 polygons/cm^2, mean 0.35 mm equivalent diameter, within the
  0.2-1.0 mm range); the §2.2 "~400 per cm^2" note is superseded. No code change.
- RV-7: decided: `tumour.exoUm` is the exophytic height for the Breslow/SCC arithmetic only; anything raised is drawn
  by the scenario writing the same height into `surface.extraElevUm` ('dome') with `elevDermal: 1` (tumour nodule
  under an intact or ulcerated epidermis). WP2 never displaces by exoUm. As implemented by WP7 (WP7-6c).
- RV-8: accepted (spinousLayers max 40).
- RV-9: accepted; v24 added by LR-1/LR-2.
- WP8-1: accepted: `def.phases(variants) -> [{ id, label, fromSec, toSec }]` (function or array) is contract; WP5's
  timeline draws it in `#phase-bands` for mode `cuts`.
- WP8-2: decided (MEDICAL): edge-front reepi + islands at 0.2 x front speed; §4.3.4 4 d dry reads "~55 %" (54 %).
- WP8-3: accepted (around-arm paths; exit faces -x / -y).
- WP8-4: accepted (incision/sutured seam granulation ramps so the cleft is not CLOT for months).
- WP8-5: accepted, as refined by WP8-R1 (ridge Z2 'dome' 3.2 mm, elevDermal 1).
- WP8-6: resolved by LR-12 (palette rows; cut-shared reads them).
- WP8-7: accepted (wound fields in Z0, masked zones copy the parent).
- WP8-8: accepted (scar zone hair.present 0 from t = 0).
- WP8-9: accepted (healing clock paused days 2-7, caveat).
- WP8-10: accepted (profile U, crust 1, serous, dermal weal).
- WP8-11: resolved by LR-4 (anchors CUT.* as published).
- WP8-12: resolved by LR-14.
- WP7-0: decided: §5.10 rule 3 unchanged (meta of the LAST keyframe only; an absent key = cleared). Scenarios carry
  view/magnifier/highlights/overrides forward themselves (cond-shared `fillForward`); `label(sec)` clock labels
  are contract.
- WP7-1: accepted (psoriasis readings a-g), with WP7-R1.
- WP7-2: accepted, with WP7-R2 (rete 20 -> 60 um irregular in lichenification).
- WP7-3: decided: reading accepted (ring geometry wins; "week 2: nothing visible yet"); SPEC table text amended.
- WP7-4: accepted (pustule 250 um dome with elevDermal 0.5: half perifollicular dermal oedema, half intra-
  infundibular pus roofed by SC; halo = 1.5 x erythema).
- WP7-5: accepted; the cryo blister plane is now LR-1.
- WP7-6: accepted (melanoma readings a-g).
- WP6-1: resolved by LR-6.
- WP6-2: resolved by LR-14.
- WP6-3: accepted (dry-fortnight readings).
- WP6-4: accepted; `state.props.melanocyteCpd` is the contract for melanocyte "dark CPD" (no new leaf in v1).
- WP6-5: accepted.
- WP6-6: decided (MEDICAL): `epi.cpd` = CPD PRESENT; no-reapply +24 h reads 0.13 / 0.39 (0.23 / 0.68 induced, shown
  by the dose gauges). SPEC table amended to "cpd 0.13 (0.23 induced)", "cpd 0.39 (0.68 induced)".
- WP6-7: accepted (wash schedule and TEWL model).
- WP6-8: accepted (ridge pooling via film.pooling; WP2/WP4 may modulate by local film thickness).
- WP6-9: accepted.
- WP6-10: resolved by WP1b-14 (1e-9 relative keyframe tolerance).
- WP6-R1 .. WP6-R6: accepted as applied.
- WP6-R7: resolved by LR-15.
- WP7-R1, WP7-R2: accepted as applied.
- WP7-R3: accepted; engine order changed per LR-10 (`microtomeOf` kept as a pure helper).
- WP7-R4: decided: keep WP7-1e (race released at week 9; the normal cell surfaces at week 14.7 in unchanged Z0).
- WP7-R5: resolved by LR-1.
- WP1b-1: accepted (ctx extras are WP1-internal; read `ctx.quality.instanceCap` for the L2 cap).
- WP1b-2: accepted: microtome KEEPS coordinate >= pos and removes the side toward -x / -y (see digest).
- WP1b-3: accepted (tier-0 governor threshold 400 ms).
- WP1b-4: accepted (warm-up path; LR-8).
- WP1b-5: accepted (LR-8).
- WP1b-6: resolved by LR-13.
- WP1b-7: accepted (keep-outside against the analytic surface; retarget on user zoom only, WP1b-R1).
- WP1b-8: resolved by LR-11.
- WP1b-9: resolved by LR-7.
- WP1b-10: accepted (view.dir words).
- WP1b-11: resolved by LR-5.
- WP1b-12: accepted (`pick` only on hits; payload carries `viewport`).
- WP1b-13: resolved by LR-14 (cond-ak-scc now has a warm-up hook).
- WP1b-14, WP1b-15: accepted.
- WP8-R1, WP8-R2, WP8-R4, WP8-R5: accepted as applied.
- WP8-R3: resolved by LR-2.
- WP8-R6: concurred (WP8-2).
- WP1b-R1 .. WP1b-R6: accepted as applied.
- WP1b open (a): resolved by LR-9. WP1b open (b): resolved by LR-3.

### What builders WP2-WP5 must know (the contract as it now stands)

- **ZoneF / PACK.** `uStateTex` is `STATE_TEX_W` (28) x 6. Per zone row: texels 0-19 = v0-v19, 20-21 mask, 22 meta,
  23-27 = v20-v24. `struct ZoneF { vec4 v[25]; }`, 100 floats. v20 (film.pooling, wound.gape, wound.crustUm,
  follicle.halo); v21 (@elevDermUm, sc.swelling, sc.edgeCurl, film.wet); v22 (sc.layers, sc.lipidIntegrity, sc.nmf,
  surface.reliefDepth); v23 (vessels.leak, dermis.collagenIII, dermis.fibroCollapse, pigment.mottling); v24
  (@elevBlisterUm, wound.regen, spare, spare). Use only `ZF_*` macros and `pack.STATE_TEX_W / ZONEF_SLOTS /
  ZONEF_FLOATS`; never literal offsets or sizes. Row 5 unchanged (spots, wound, settings, microtome, 14-21 papules).
- **Elevation semantics.** `zTop` always includes the full `extraElevUm` (profiled). It is split: dermal share
  (`elevDermal`: wheal, scar ridge, naevus, tumour nodule) thickens papillary + reticular dermis; blister share
  (`elevBlister`: cryo blister) is the BLISTER cleft between `dermTop` and `dej`; the rest (psoriasis / tinea / AK
  scale, pustule half) is extra stratum corneum. SC and viable epidermis always keep their true thickness under a
  dermal or blister elevation. Read the interfaces from `sd_layers` / `layerStack` only; never re-derive them.
  `LayerStack` gained `dermTop`; the PAPILLARY span is [dermTop, papBot]. WP2 shades BLISTER as serous fluid
  (LR-12), WP4 spawns no cells in it (roof cells ride `dej`/`sbTop`), pick/probe report `BLISTER`.
- **Follicle bumps.** `sd_follicleBumps` = goosebump papules only (1 mm x 0.15 mm dome per follicle from row-5
  amplitudes); it lifts the DERMIS (already inside `sd_layers`). WP2 must not add it again; the pustule dome is zone
  elevation. WP3 rotates follicles by the same apm.
- **Wound fill classes.** `sd_woundFill` / `woundFillAt` enum NONE, CAVITY, GRANULATION, CLOT, CRUST, DESICCATED,
  EPITHELIUM, SCAR with precedence CRUST > EPITHELIUM > DESICCATED > SCAR > GRANULATION > CLOT > CAVITY. Cavity depth
  is `depthMm x (1 - regen)` at the path (LR-2); SCAR replaces the cavity from collagen > 0 and maturity >= 0.5;
  EPITHELIUM is a 30 um sheet (moist: on the bed; dry: under the desiccated layer); islands from `uLayoutTex`
  orifices/pores. The surface mesh displaces with `sd_woundCavity`; the section shades with `sd_woundFill`.
- **Microtome side.** The microtome KEEPS `coordinate >= pos` on its axis and removes the half toward the default
  camera (-x / -y); clip plane 6 has normal +axis, constant -pos; off = far constant, never removed. Cap quad,
  section shader, hair self-clip and props use the same convention (`pick.js microtomeRemoved()` is the reference).
- **Hypodermis slider.** Meshes rebuild with `remapDepth` on `hypodermisMm` change; capsules are NOT re-added or
  repacked: register them once at baseline h = 3.5 and look them up with `sd_capsuleFetch` (remapped) (LR-3).
- **lod.register.** `ctx.lod.register(material, band, host?)`: band 1-3 dithered fade (helpers set
  `customProgramCacheKey`), `null` = warm-up only (Glass variants; pass `host`). Put meshes on their LOD `layers`;
  never toggle `visible` for LOD. Clipped materials take exactly `ctx.clipPlanes` (6) or none.
- **def.warmup.** Scenarios that create prop materials export `warmup(ctx) -> Object3D[]` with one mesh per material
  variant (same parameters, same clipping); WP1 compiles them at boot. Shared/persistent materials preferred.
- **Pick providers.** `ctx.pick.addProvider(fn(ray, maxT))` returns `{ t | point, normal?, layer?, structureId,
  provider: 'WP2'|'WP3'|'WP4' }` or null; return only hits nearer than `maxT`. WP2: capsules in Glass mode; WP3:
  follicles/hairs; WP4: live cells via the JS twin of the vertex mapping.
- **labelsVisible reporting.** WP5's `ctx.labels.visible()` returns the ids of chips currently shown after
  declutter (LR-5); smoke fails on 0 once the UI is real.
- **Scenario label registration.** WP5 fills `SCENARIO_LABELS[id] = { id, text, description, band, registeredBy,
  sources? }` from §3.4 verbatim, without anchor/kind/priority (LR-4); scenarios register in enter(), remove in exit().
- **Magnifier toggle.** Render `state.props.magnifierToggle.options` as buttons in `#magnifier` emitting
  `magnifier:set` with the option's `view` (LR-6).
- **Autocam.** `#toggle-autocam` emits `setting:set { key: 'autoCamera', value }`; it never enters `state.settings`
  (LR-7, LR-9). Every user camera input calls `cameraApi.markUserInteraction()`.
- **Phase bands.** For mode `cuts` draw `def.phases(variants)` (function or array) in `#phase-bands` (WP8-1).


## WP1a (2026-12-21): scaffold + pure contract core

Each entry: what the SPEC says, what the code does, why. Code follows the reading below until the lead decides.

- **WP1a-1 (§5.4 PACK, contract).** The v1.0 field table has no slot for `surface.film.pooling` (needed by the
  pooled film in `sd_layers`), `wound.gape` (needed by `sd_woundCavity`), `wound.crustUm` (needed by
  `sd_woundFill`) or `follicle.halo` (WP2 surface tint). Per-zone texel 23 ("reserved") now carries field slot
  **v20 = (surface.film.pooling, wound.gape, wound.crustUm, follicle.halo)**. Consequences: `struct ZoneF { vec4 v[21]; }`,
  `sampleZonesPacked` writes 84 floats (`pack.ZONEF_FLOATS`; pass `new Float32Array(ZONEF_FLOATS)`, not 80).
  Accessor macros are generated as before (`ZF_SURFACE_FILM_POOLING(f)`, `ZF_WOUND_GAPE(f)`, ...). uStateTex stays
  24 x 6.
- **WP1a-2 (§5.4 row 5, §5.3.3 follicleBumps).** `hair.apm` is not packed, but `sd_follicleBumps(vec2)` must read
  apm AT EACH ORIFICE. `packState` now writes the 30 per-follicle papule amplitudes (apm sampled at the orifice,
  0 where `hair.present` < 0.5) into **row 5 texels 14-21** (follicle i -> texel 14 + i/4, channel i%4).
  `hair.apmAmbient` (wall-clock loop) is not applied to the papule; frozen screenshots use `hair.apm = 1` (§4.0).
- **WP1a-3 (§5.3.3 follicleBumps).** The folliculitis pustule dome is already carried by the zone's
  `surface.extraElevUm` with the 'dome' profile (§4.2.4 "extraElevUm 250 (dome)"); adding it again in
  `follicleBumps` would double the height, so `follicleBumps` = goosebump papules only (1 mm x 0.15 mm,
  cos^2 dome, max of overlapping papules). `sd_follicleBumps` is defined in ZONES_GLSL (not TISSUE_GLSL) because
  `sd_layers` calls it and the include order puts LAYERS before TISSUE.
- **WP1a-4 (§5.4 woundBand mask).** "|dist to wound path| < halfW(0) + extraMm": halfW(0) depends on the zone
  field `wound.gape`, which would make the mask depend on the fields it selects. The mask uses the static
  half width **0.5 x widthMm + extraMm**.
- **WP1a-5 (§5.3.3 layer stack).** With `satBot = dermBot - sat(h)` following the relief, at h = 8 the muscle
  (0.025 mm) goes negative under furrow nodes (relief down to ~-0.08 mm), violating WP1 acceptance 1. dermBot and
  everything above follow the relief as written; **satBot, sfBot, datBot, dfBot are flat** at their baseline
  depths (relief below the dermis is anatomically meaningless at 45-80 um anyway).
- **WP1a-6 (§5.3.4 wound fill).** Readings: crust thickness = `wound.crustUm x wound.crust` (crust = coverage
  0-1; incision sets both, but §4.3.1 cut-scratch gives only `crustUm 50`, so WP8 must also set `crust 1`);
  the re-epithelialising sheet is 30 um (2-4 cells); moist epithelium lies on the bed (granulation top or
  cavity floor), dry epithelium under the `depthLossUm` desiccated layer; SCAR replaces the whole open cavity
  once `collagen > 0` and `maturity >= 0.5` (a class cannot carry a weight), with the epithelium as its top
  30 um. Precedence: CRUST > EPITHELIUM > DESICCATED > SCAR > GRANULATION > CLOT > CAVITY.
- **WP1a-7 (§5.3.2 DEJ).** Design guard: A = halfAmpUm x (1 - flatten) is capped at min(viableUm - 10,
  papillaryUm - 10) um so interfaces always strictly descend (WP1 acceptance 1). No §4 keyframe reaches the
  cap (psoriasis week 8: A 125 vs viable 150, papillary 150).
- **WP1a-8 (§5.3.3, MEDICAL, lead decision requested).** `zTop = scBot + sc + extraElevUm + bumps` puts every
  elevation above the stratum corneum, so `layerAt` / the section faces report raised tissue as SC: a wheal
  (cut-scratch 100 um, dermal oedema), a hypertrophic scar (1500 um, dermal collagen), a cryo blister (400 um,
  split at the DEJ), a compound naevus (150 um, dermal nests). Correct for psoriasis scale / tinea scale only.
  Code follows the formula; suggest a per-zone `surface.elevLayer` enum ('sc' | 'subepidermal' | 'dermis') in v1.1.
- **WP1a-9 (§5.3.1 relief).** Following the pseudo-code literally (families summed), furrow nodes reach about
  -78 um below the mean plane (family 0 + 0.7 x family 1 + secondary), not the "furrows to -0.045" of the §2.1
  boundary list; single furrows are 45 um. Secondary families: k = 0, 1 rotated +60 deg, width 20 um, value-noise
  mask with smoothstep(0.38, 0.54) -> 59.9 % coverage (asserted 55-65 %). Kept as written.
- **WP1a-10 (§5.4 '@filmUm').** "filmUm (current)" is packed per zone and lerped on the GPU, which differs from
  mix() of lerped wet/dry/wet inside a feather. JS follows the GPU: `sampleTissue` attaches the zone-blended value
  as a non-enumerable `filmUm` (never in JSON/hash), read by `layerStackF` and the packer.
- **WP1a-11 (§5.1 file list).** Three WP1-owned pure modules were added to `src/core/` to avoid import cycles:
  `fields.js` (TissueFields defaults + leaf accessors), `relief.js` (surface relief, furrow nodes, papilla lattice;
  re-exported by layers.js), `bumps.js` (follicleBumps; re-exported by tissue.js).
- **WP1a-12 (conventions not fixed by §5).** Tissue coordinate `s`: 0 = upper boundary of the layer, 1 = lower.
  `stratumIndex`: SC 0 = outermost corneocyte layer, SG 0 = SG1 (uppermost), SS 0 = lowest row. `film.kind`
  enum: none | soap-lather | syndet-lather | humectant | occlusive | ceramide | sunscreen (the names §4 uses).
  Strata of the viable epidermis: basal 12 um from the DEJ, granular 3 um x granularLayers below scBot, scaled
  down together where the column is thinner (papilla tips under a thin plate).
- **WP1a-13 (§2 transcription).** Eight §2 rows have non-id text in the src column (`D`, `(none)`,
  `(profilometry; no single id)`, `230 mm^3 / 3.4 mm^3`, `40 - 14`, `(unverified)`, `2 mg/cm^2 -> 20 um`, `(USP)`):
  `src` holds only Appendix A ids; the text is kept verbatim in `note` as "[src column: ...]".
- **WP1a-14 (§2.10 layout design choices, no SPEC number changed).** Vertical pairs: arteriole 30-45 um, venule
  40-60 um OD ("30-60 um"), 0.08 mm apart; "60 %" = exactly 30 of 50 within 0.3 mm (plan view) of a coil centre or
  a follicle axis. Lymph collectors run from 1.0 mm to 0.6 mm into SAT, valves every 0.5 mm. The cutaneous nerve's
  y is chosen so it never crosses the vein in plan view (at 3.3 mm and 2.6 mm depth with 0.3 / 1.2 mm ODs they
  would otherwise intersect). Eccrine coil centres are kept >= 0.45 mm apart (no interpenetrating glomeruli).
  Terminal shaft lengths: median 10 mm, range 7-14 mm; vellus 1-2 mm. The F28-F29 pair is the node pair nearest
  0.3 mm (actual 0.277 mm; tolerance 0.05 mm). Nerve plexuses = half of the vessel-plexus edges at 0.18 / 1.2 mm.

## RV (2026-12-21): contract review of the WP1a core (reviewer, fixes applied in src/core + tools/parity.mjs)

- **RV-1 (§5.3.2 DEJ, TRUE SCALE).** With the literal `smoothstep(0.55 - w, 0.55 + w, r)` only ~1/3 of each papilla
  lattice cell lies above the midline, so the area-mean DEJ sat 5.6 um below `dejMid`: the mean epidermis measured
  80.6 um and the mean viable epidermis 62.6 um, against §2.1 "57 um, mean over undulating DEJ" / 75 um and the §2.0
  row "papilla tip 55 = 75 um mean epidermis - 20 um". The smoothstep centre is now `r0 = mix(0.66, 0.676,
  regularity)` (fitted on the jittered lattice) instead of 0.55. Tips stay at +A (55 um), rete at -A (95 um), the
  wall width `w` is unchanged, and the mean offset is now within 0.15 um of 0 at every regularity. Mean epidermis is
  75.0 um, mean viable 57.0 um. `tools/parity.mjs` asserts the means, the tips and the rete.
- **RV-2 (§5.3.3 elevation layer, CONTRACT; resolves WP1a-8 pending lead confirmation).**
  1. `follicleBumps`, the goosebump papule, now lifts the DERMIS. The whole skin puckers, so the SC and epidermis
     keep their thickness on top of the papule. Before this fix a 150 um papule was drawn as 168 um of stratum
     corneum.
  2. New TissueFields leaf `surface.elevDermal` (0-1, default 0, FIELDS consumers WP1/WP2/WP4). It is the share of
     `surface.extraElevUm` carried by the dermis; the rest stays above the SC, as in §5.3.3. Dermal lift is split
     over papillary and reticular dermis in proportion to their (oedema-adjusted) thickness. `dermBot` stays fixed
     and `zTop` is unchanged. The split is lerped per zone as `extraElevUm x elevDermal` (packed `@elevDermUm`,
     profiled), so interfaces stay continuous across a feather.
  3. Packing: ZoneF gains slot **v21 = (@elevDermUm, spare, spare, spare)** at per-zone **texel 24**, so `uStateTex`
     is **25 x 6** (`pack.STATE_TEX_W`). Also `struct ZoneF { vec4 v[22]; }` and `ZONEF_FLOATS = 88`. Accessor:
     `ZF_ELEV_DERM_UM(f)`. Nobody may hard-code the texture width or the float count. `CONTRACT_VERSION` = 2.
  4. **Who sets `elevDermal: 1`:**
     - WP8: cut-scratch wheal (`extraElevUm 100`) and cut-laceration hypertrophic ridge (1500).
     - WP7: cond-ak-scc cryo blister (400, subepidermal split), cond-melanoma compound naevus (150), and any raised
       tumour nodule (see RV-7).
  5. **Who keeps 0:** cond-psoriasis scale (300) and cond-tinea scale (30), which really are stratum corneum. Also
     cond-folliculitis pustule (250, intra-infundibular, roofed by SC); WP7 may choose 0.5 there.
- **RV-3 (§5.5 masks, GPU parity).**
  1. Blob outlines now sample 2D value noise on a circle of the direction from the centre (`rng.blobNoise`,
     `sd_blobNoise`) instead of `atan` + 1D noise.
  2. The 'dome' profile and the goosebump papule use the polynomial `1 - t^2 (3 - 2t)` (`domeProfile`, `sd_dome`).
     It is the cos^2 shape §5.5 asks for, within 0.02.
  3. Reason: GLSL ES leaves atan/cos precision unspecified, and on SwiftShader alone they already used up 8.4e-5 of
     the 1e-4 mm selfTest budget. Worst JS-vs-GLSL error is now 2.4e-6 mm. Parity now forbids transcendental
     functions in the twins and guards with 1e-5 mm.
  4. `rng.angleNoise` and `sd_angleNoise` are removed, since nothing else used them.
- **RV-4 (§2.10 / §2.0 hair shafts, layout).**
  1. Terminal shaft lengths were iid draws from a distribution averaging 10.25 mm, and the 20 hairs of this block
     averaged 9.13 mm. Lengths are now stratified quantiles of a 7-10 / 10-14 piecewise-uniform with mean exactly
     10 mm (block mean 10.00, range 7.1-13.8). Vellus lengths are stratified the same way (block mean 1.50 mm).
  2. Only `shaftLengthMm` changed. Orifices, roles, depths and every other placement are as before.
  3. The shared layout (`getLayout()`, `ctx.layout`, `env.layout`) is now deep-frozen, so a builder or scenario
     cannot re-place structures by accident (§5.3.5). `buildLayout(seed)` still returns a fresh mutable object.
- **RV-5 (§5.10 rule 5, §5.16 engine).**
  1. Props left in `ctx.scenarioLayer` by a leaky `exit()` were reported but left in the group. They are now
     detached, so the next `enter()` starts empty (the leak is still reported and thrown in dev).
  2. The engine now writes `ctx.display = overrides ?? settings` on every evaluation and setting change (§5.16).
  3. `createEngine({ctx})` sets `ctx.engine` when it is unset.
- **RV-6 (§5.3.1 polygon density, SPEC note, no code change).**
  1. The pseudo-code uses `polygonSizeMm` (0.5) as the line spacing of each of 3 furrow families. That gives
     sum(sin(angle between families)) / 0.25 = 10.3 nodes per mm^2, i.e. about 1,030 polygons per cm^2 (mean
     polygon 0.097 mm^2, equivalent diameter 0.35 mm, still inside the 0.2-1.0 mm range).
  2. The §2.2 note says "~400 polygons per cm^2". A family spacing of about 0.80 mm would give 400.
  3. Kept as written, because changing it moves every furrow node and therefore every follicle orifice. The lead
     should decide together with WP1a-9 (node depth).
- **RV-7 (§5.3.3 / §4.2.5-6 `tumour.exoUm`, lead decision).** `exoUm` (exophytic height) is not part of the §5.3.3
  layer stack, so it does not raise `zTop`. Yet the §4.2.6 Breslow rule (granular layer *over* the lesion, deepest
  cell `0.018 + depthMm - exoUm/1000` below the baseline plane) assumes the surface over the nodule is raised by
  `exoUm`. Until the lead decides, WP7 must also write the same height into `surface.extraElevUm` (blob zone,
  'dome' profile) with `surface.elevDermal: 1` when a raised nodule should show in the surface, the faces and
  picking. WP2 must not displace the surface by `exoUm` on its own, or the surface and the section faces will
  disagree.
- **RV-8 (§5.4 FIELDS).** The derived `epi.spinousLayers` row now has max 40: `viableUm` 300 derives 32 layers,
  which the old max of 30 excluded.
- **RV-9 (§5.4 PACK vs §5.6 / §5.7 / §6.9, CONTRACT; supersedes the sizes given in RV-2).** Several leaves that the
  SPEC says GPU shaders read per fragment or per cell had no PACK slot:
  - §5.6: "continuous per-cell looks (melanin, swelling, colour, curl) read `sd_sampleZones`".
  - §5.7: clearcoat "by `film.wet`/kind"; pigment colour per fragment.
  - §6.9: oedema tint from `vessels.leak`; section tint for `collagenIII` / `fibroCollapse`.
  - The SC mosaic slice needs the corneocyte count.

  New slots:
  - **v21 (texel 24)** = (@elevDermUm, sc.swelling, sc.edgeCurl, surface.film.wet)
  - **v22 (texel 25)** = (sc.layers, sc.lipidIntegrity, sc.nmf, surface.reliefDepth)
  - **v23 (texel 26)** = (vessels.leak, dermis.collagenIII, dermis.fibroCollapse, surface.pigment.mottling)

  Final sizes: `uStateTex` **27 x 6**, `struct ZoneF { vec4 v[24]; }`, `ZONEF_FLOATS = 96`. Accessors are
  generated as usual (`ZF_SC_SWELLING(f)`, `ZF_SURFACE_FILM_WET(f)`, `ZF_SC_LAYERS(f)`, `ZF_VESSELS_LEAK(f)`, ...).
  Row 5 is unchanged. Use `pack.STATE_TEX_W`, `pack.ZONEF_SLOTS` and `pack.ZONEF_FLOATS`; never literal numbers.

## WP8 (2026-12-21): cut & healing scenarios (src/scenarios/cut-*.js, tools/check-wp8.mjs)

Every value in the §4.3 tables is reproduced at its time (asserted by `tools/check-wp8.mjs`). The entries below are
readings where §4.3 is silent or self-contradictory; code follows them until the lead decides.

- **WP8-1 (WP8 deliverable "phase bands for the timeline", no contract slot).** Each cut def carries
  `phases: (variants) => [{ id: 'haemostasis'|'inflammation'|'proliferation'|'remodelling', label, fromSec, toSec }]`
  (overlapping bands, wounds §4). The engine ignores the extra key; WP5's timeline should draw `def.phases(variants)`
  (function or array) under the scrubber for mode `cuts`.
- **WP8-2 (§4.3.4 cover arithmetic, MEDICAL, lead decision requested).** The confirmed arithmetic (2 mm half-width /
  0.25 vs 0.5 mm/day = 8 vs 4 d) puts the dry fronts at 50 % on day 4, so "~45 %" cannot be reached with any island
  term >= 0. Islands growing at the full front speed from the ~27 orifices/pores per half-band would close the dry
  half by day 4-5 and contradict "100 % at 8 d". Code: `wound.reepi` = edge fronts only, `clamp(rate x days / 2)`
  (so the drawn fronts move at the stated speeds); `wound.islandMm` = 0.2 x rate x (days - 18 h), frozen once that
  half has closed (design factor, "small" at 2 d, larger when moist); the gauge "Epithelial cover" = union area of
  fronts and island discs over the half-band (0.1 mm grid) = cover(t) of §4.3.4. Result: dry 54 % / moist 100 % at
  4 d, dry 100 % at 8 d, closure ratio 2.0. Suggest the table read "~55 %".
- **WP8-3 (§4.3.2-4 around-arm paths not given).** incision around-arm: x = F01.orifice.x (still through F01's
  infundibulum; it only nicks the top 0.02 mm, not transected); laceration around-arm: x = -1.5; care-compare
  around-arm: band along y centred x = -1, Z1 = y < 0 (dry), Z2 = y > 0 (moist). Every path runs from -5.5 to 5.5
  (wounds §2: the block sits inside a longer wound). Views, magnifiers and labels use the exit face the default
  camera sees: -x (along-arm), -y (around-arm).
- **WP8-4 (§5.3.4 fill classes vs §4.3.2 / sutured §4.3.3).** SCAR replaces the cavity only from maturity 0.5, which the
  incision reaches at ~5 months, so with the tabulated fields alone its cleft would show as CLOT until then. Incision
  `wound.granulation` 0 -> 0.5 (5 d) -> 1 (10 d) ("capillary sprouts and fibroblasts across the gap", §4.3.2 5 d);
  sutured laceration seam (0.02 mm) the same by day 8 (wounds §4.5 "collagen bridge by day 5-7"). Open laceration
  granulation follows the table.
- **WP8-5 (§4.3.3 hypertrophic "extraElevUm 1500 (band)").** A 1.5 mm rise on the 1 mm scar band would be a fin.
  The ridge is its own zone Z3: band 3 mm wide (the original gaping wound, "confined to the wound line") with the
  'dome' profile and `surface.elevDermal` 1 (RV-2), nested in the scar zone (hairless). 0 at 21 d -> 1500 um at
  6-12 wk -> 1000 um at 365 d (partial regression, wounds §5; design).
- **WP8-6 (§2.11 palette, colour request).** No rows exist for the suture thread or the gauze ghost. Proposed:
  `suture #1F2A44` (blue-black monofilament), `gauze #F7F5F0` (white cotton). `cut-shared.js` reads `P.suture` /
  `P.gauze` when the lead adds them, else these values.
- **WP8-7 (zone fields, between-row values).** The wound healing fields live in Z0 and every masked zone starts as a
  copy of its parent's fields (Z1 <- Z0, Z2 <- Z1, Z3 <- Z2): `lerpFields` blends whole field sets, so a zone with
  default wound fields (gape 0, reepi 0) would otherwise close the cavity inside its mask. Inflammatory infiltrates
  (neut, macro, melanophage) are written in the woundBand/scar zones, not Z0 (CELL_MAX is per mm^3 of affected
  tissue). Values between table rows and the returns to baseline (weal gone by 24 h, halo by 30 d, ...) are design
  values commented in the modules; erythema of nested zones is max(own, parent).
- **WP8-8 (§4.3.3 scar zone hair).** `hair.present` 0 in the scar zone from t = 0 (the follicles in the cut line are
  destroyed by the cut and never regrow); the table lists it in the 365 d row. Sutured 1 mm band: F02, F07, F10; open
  4 mm band: 11 follicles. Incision: no follicle is crossed below its bulge in either direction (F01 split above the
  bulge), so no hair-loss zone; a `follicles` zone with `hair.present` 0 is added automatically if a layout change
  ever makes the cut transect one.
- **WP8-9 (§4.3.3 infected "reepi frozen").** Implemented as a healing clock that stops from day 2 to day 7: every
  proliferation/remodelling field (reepi, granulation, contraction, myofib, angiogenesis, collagen, typeIII,
  maturity, tensile) runs 5 days late; infection 1, S. aureus 1, neutrophils 1 (pus) and Z0 erythema 0.8 hold over
  days 2-7 and resolve by day 10. The caveat says the delay is illustrative.
- **WP8-10 (§4.3.1 scratch).** Profile 'U' (not given). The crust needs `wound.crust` 1 besides `crustUm` 50
  (WP1a-6); `surface.crustKind` 'serous' (amber). `sc.layers` = round(thicknessUm / 1.125) with the thin 12 um SC.
  The wheal is dermal (`elevDermal` 1, RV-2).
- **WP8-11 (§3.4 labels, §5.9 anchors).** `data/labels.js` `SCENARIO_LABELS` is still empty; `cut-shared.js` keeps the
  §3.4 cut rows verbatim as a fallback and prefers `SCENARIO_LABELS[id]` once WP5 fills it. The cut scenarios publish
  named anchors `CUT.face@d`, `CUT.wall@d`, `CUT.front`, `CUT.crust` and (laceration) `CUT.suture@i`, read from
  `ctx.state`, removed in exit; `clot`/`myofibroblast` use `brick:fibrin` / `brick:myofibroblast` where no face
  anchor fits.
- **WP8-12 (§6 "no material after boot", props).** The laceration props (two 0.15 mm TubeGeometry stitches with knots,
  gauze ghost box) use plain `MeshStandardMaterial`s created in `enter()`; a scenario module has no boot hook, so the
  first entry into cut-laceration compiles one standard program. If zero post-boot compiles is required, WP1 could
  call an optional `def.warmup(ctx)` during §5.2 step 6.

## WP7 (2026-12-21): condition scenarios (§4.2), readings where the tables are silent

The values the §4.2 tables give are coded exactly; `tools/check-wp7.mjs` asserts each of them at its time. These
entries record what the code does where a table cell is empty or where two statements in the SPEC conflict. No
FIELDS range, contract field or §2 constant was changed.

- **WP7-0 (all, §5.10 rule 3).** `applyKeyframeMeta` only takes view / magnifier / highlights / overrides from the
  LAST keyframe, so a keyframe that leaves one out clears it. The WP7 keyframe lists carry these forward
  (`cond-shared.js fillForward`); explicit `null` clears. Clock specs use the optional `label(sec)` that
  `makeClock` supports ("Week 9 · day 2", "Month 24", "Age 35", "Freeze + 3 h"). Fields that a table sets once
  and never again are held (kf semantics), except the resolution readings listed below.
- **WP7-1 (§4.2.1 psoriasis).** (a) Treated: every track holds its week-8 value until week 14 (the race segment
  shows the untreated plaque) and then runs to the treated keyframes; neutroSC / kogoj therefore STEP to 0 at
  week 14. (b) The table gives no SC thickness, scale or elevation for clearing; "week 22 flat pink" is read as
  sc.thicknessUm 18 (layers 16), scale 0 and extraElevUm 0 at week 22 (scale 0.3 at week 17 as given). (c)
  prolifLayers returns to 1 at week 22 with mitosis 1.5. (d) extraElevUm = scale x 300/0.9 (300 at week 8) and
  tortuosity = (loopHeight - 1)/4 (1 at week 8, 0.075 at week 28) are couplings, not new numbers. (e) The tagged
  cells are released at week 9 (not 8) so the week-8 caption stays up for a week of clock time; the plaque cell
  finishes at week 9 + 4 d, the normal cell at week 9 + 40 d (inside the treatment segment, where Z0 is unchanged).
  (f) Scrape on: Z2 = 2 mm disc copying Z1 with scale 0, extraElevUm 0, SC thinned toward 5 um (FIELDS minimum,
  the glossy membrane), gloss 0.8 p, auspitz p, where p = (viableUm - 57)/(150 - 57) (1 for the week-8 plaque, 0
  on normal skin). Keyframes from week 4 to 14 then show the §4.2.1 scrape caption and a microtome cut at y = 0.
  (g) Untreated: one extra caption at week 14 ("Untreated, a chronic plaque can persist for months or years.")
  replaces the race caption; it is not in the SPEC table. dermis.infiltrate.lymph 0.2 is held (table literal).
- **WP7-2 (§4.2.2 contact dermatitis).** Acute resolution ("day 21 nearly normal"): transient fields the table
  does not list at day 21 return to baseline by day 21 (lymph, lumen, spongiosis, lymphoExo, TEWL, parakeratosis,
  scale), oedema by day 10 ("swelling clears first"), eosinophils and neutrophils by day 10, microvesicles by day 5
  (rupture, with the surface vesicles). Langerhans 0.7 is held. Chronic branch: the table gives only the 6-month
  values; the code ramps from baseline over the 6 months and adds two captions (month 0, month 3). The macro
  "excoriation tracks" and the irregular rete of lichenification have no TissueState field and are not drawn (DEJ
  stays at baseline); a v1.1 field would be needed.
- **WP7-3 (§4.2.3 tinea, SPEC conflict).** With r(t) = 9 + 2 x weeks and a 3 mm ring, the outer edge at week 2
  is at 14.5 mm (+ feather), past the block corner (-5, -5) at 13.34 mm from (-18, -8), so "week 2: edge not in
  block yet" cannot hold geometrically. Read as "nothing visible yet": Z1 carries hyphae (1) from week 0 (the ring
  IS the fungal front, so the corner SC shows hyphae at week 2 as the Cell column says) and its host reaction
  rises between weeks 2 and 3. Z0 spores 0.2 are block-wide; "patch near (-5,-5)" is the week-0 magnifier
  target. Antifungal: neutroSC, spongiosis, lymph reach 0 at week 10; week 10 has no caption, so the week-8
  caption stays. Steroid: the week 6-10 values are reached at week 8 and held, the immune fields fall with the
  redness (x erythema/0.55), feather 0.8 -> 1.6 ("blurs"), and the centre Z2 fills with hyphae 1.5 (no central
  clearing in tinea incognito). By week 10 a growing ring (r 29, inner edge 26.5 mm) has passed the far corner
  (23.2 mm): the whole block is ring centre. extraElevUm = scale x 60 (30 at scale 0.5). Zone order Z0, Z1, Z2.
  "None" variant: one extra caption at week 6.
- **WP7-4 (§4.2.4 folliculitis).** follicle.halo = 1.5 x erythema (0.6 at 18 h), extraElevUm = 250 x pustule
  (dries down), elevDermal 0.5 (RV-2 option), crustKind 'serous', sAureus 0.5 -> 0 and erythema -> 0 by day 10,
  neutrophils -> 0 by day 10, zone feather 0.3 (not given). With the follicles mask r 1.5 and the 'dome' profile
  the dome's half height falls at 0.75 mm: a 1.5 mm pustule inside a 3 mm halo, as §4.2.4 describes.
- **WP7-5 (§4.2.5 AK -> SCC).** Z1 (and the cryo Z2) start from the photoaged Z0 fields, so the elastosis stays
  under the lesion. tumour.kind is 'ak' while atypia > 0.01 and 'scc' from year 7 (carcinoma in situ, depth 0);
  the AK rows name no tumour kind. Lentigo spots (3, r 0.5-0.75 mm, amount 0.5-0.6) are design placements clear
  of the lesion. Cryotherapy: Z2 = frozen disc r + 1 mm authored BEFORE Z1; pallor 1 for the 7 s freeze, thawed
  by 3 min (design); the blister is Z1's 'dome' extraElevUm 400 with elevDermal 1 (RV-2); every lesion field heals
  to the background between +1 d and +21 d; the AK-I caption keyframe moves to year 1.5 in this branch, because
  the freeze keyframe sits at exactly year 2. Keyframes set a microtome cut at x = 0.8 so the lesion is sectioned.
- **WP7-6 (§4.2.6 melanoma).** (a) The melanoma pigment has `mottling 0.8` but no amount; amount 0.8 is used. (b)
  Naevus kind switches midway between the rows that name it (17.5 y, 37.5 y). (c) The raised nodule (RV-7) is a
  second blob zone Z2 at the lesion centre carrying Z1's fields plus extraElevUm = exoUm, elevDermal 1, radius
  1.0 -> 1.5 -> 2.5 mm (design), so only "a raised area inside the flat lesion" rises. (d) Outline irregularity
  0.25 (melanoma) / 0.03 (naevus) and feathers are design. (e) AJCC T uses Breslow rounded to 0.1 mm and
  ulcerated = tumour.ulcer >= 0.5. (f) "Tumour cell in a lymphatic" (month 36) has no field; only the `lymphatic`
  label is highlighted. (g) Keyframes set a microtome cut at x = 0 so the probe (on the cut) and the T lines on the
  radial face are both in view; the probe is drawn without depth test, as an x-ray ruler.

## WP6 (2026-12-21): skin-care scenarios (src/scenarios/care-*.js, tools/check-wp6.mjs)

Readings and gaps found while coding §4.1. No §2 constant, label or source changed. `node tools/check-wp6.mjs` asserts
every value below.

- **WP6-1 (§4.1.1 magnifier "toggle button", UI contract).** There is no DOM id or event for a per-scenario magnifier
  toggle. The scenario writes `state.props.magnifierToggle = { options: [{ label, zone, view }] }` (JSON only):
  care-wash (soap / syndet side), care-sunscreen (label / real-world dose) and care-twenty-summers (unprotected /
  sunscreen). Request to WP5: when present, render a button in `#magnifier` that emits `magnifier:set` with the
  chosen `view`. The keyframe `magnifier` stays the default side.
- **WP6-2 (§6 "no material after boot", props).** care-wash poses two true-size pH indicator chips (1.2 x 0.8 x 0.05 mm,
  `MeshBasicMaterial`, layers 4), coloured from each half's `sc.pH` in `pose()`. The two materials are shared for the
  session and never disposed, so at most one small program compiles on the first entry. As WP8-12 proposes, the def
  has an optional `warmup(ctx) -> Object3D[]` that WP1 may compile during §5.2 step 6.
- **WP6-3 (§4.1.2 gaps).**
  1. `lipidIntegrity` is not listed for the dry fortnight, but the ceramide "+1 h lipidIntegrity 0.8" implies it is
     below 0.8 before. Coded 1 -> 0.7 at day 14 (winter ceramide loss, skincare §7.4), 1 again by day 28.
  2. `nmf` 0.6 from day 7 is restored to 1 by day 28 (normal single-cell shedding).
  3. The macro "+1 h: ash gone, flakes lie flat" is applied to every product as `scale` 0.1 (the humectant value).
  4. Humectant `swelling` at +24 h is 1.1, derived from the hydration fall (AU 45 -> 36).
  5. The 20 % film rub-off by +24 h (given for occlusive) is applied to all products; films are gone by +48 h.
  6. "Swelling 1.25 (top 5 layers)": `sc.swelling` is zone-wide; the depth profile is WP4's.
  7. "+0" is the end of a 20 s spread (wet 1, wetUm 10, gloss 0.6 exactly there). Gloss then settles (design).
  8. Daily use on days 15-28 is shown through the skin's recovery tracks, not 14 more films.
- **WP6-4 (§4.1.3 readings).**
  1. "Melanocyte CPD +0.2 (dark CPD) until +3 h" has no TissueState leaf (`epi.cpd` is every keratinocyte). It is
     written to `state.props.melanocyteCpd` (= epi.cpd + dark CPD; 1.13 at +3 h). WP4 may read it. Suggest a leaf
     `epi.cpdMelanocyte` in v1.1.
  2. "+X h" = X h after the 60 min exposure ends (the 6-4PP 0.33 -> 0.17 half-life fixes this); "+X d" = X days from
     the start, which matches the clock segment boundaries (3 d, 42 d).
  3. Photoproducts use the §2.8 kinetics, so the table's rounding shows: cpd 0.934 vs 0.94 at +3 h, 0.579 vs 0.57 at
     +24 h, pp64 0.167 vs 0.17. CPD repair is biphasic ("some remain days", bykov1999): the 30 h half-life plus a
     1.4 % fraction with a 10-day half-life (design), solved so +8 d reads 0.02.
  4. Vessel `lumen`, `plexusDilation`, `leak` and `edema` are unlisted after +18 h. At +3 d they scale with the
     erythema left (0.2 / 0.7); they are back to baseline at +8 d.
  5. `dendricity` and `transfer` return to 1, and `flakes` to 0, by +42 d.
- **WP6-5 (§4.1.5 readings).**
  1. "pigment lentigo mottling 0.3": coded `pigment.kind` 'lentigo', `mottling` 0.3 and `amount` = mottling.
  2. The month-12 dermal values are for photodamaged skin. A young start keeps collagen 1; elastosis and
     fibroCollapse take min(start, target).
  3. Clock labels count months as twelfths of 365 d, so the last frame reads "Month 12", not "Month 11".
- **WP6-6 (§4.1.4 no-reapply +24 h `cpd`, MEDICAL, lead decision requested).** The table's 0.23 / 0.68 are the CPD
  *induced* (0.47 / 1.42 MED / 2.1 MED) with no repair. §4.1.3 repairs CPD (1.0 -> 0.57 at +24 h), and `epi.cpd` is the
  CPD present. Code applies the same repair, which gives 0.13 / 0.39 at +24 h. The induced totals stay visible in the
  per-zone dose gauges (0.47 / 1.42 MED). Proposed table fix: "cpd 0.13 (0.23 induced)", "cpd 0.39 (0.68 induced)".
- **WP6-7 (§4.1.1 schedule and TEWL model).**
  1. Clock 0 = 08:00. Washes at 08, 12, 16, 20 h on clock days 1-5.
  2. "Day 5 (after 4 washes/day)" is evaluated 1 h after the last wash (Day 5, 13 h). "Day 12" is then 6.5 d after
     stopping (the table says 7 d).
  3. pH, waterOuter and TEWL are impulse trains over the wash events. TEWL = baseline + a per-wash acute response
     (Z1 +4 at 10 min, +2 at 3 h) + a per-wash residual deficit. The residual repairs on the §2.8 barrier-recovery
     course (55 % at 24 h, 90 % at 6 d), with an exponential tail (tau 1.29 d) solved so that day 12 reads 6.5.
  4. Every table value is exact.
- **WP6-8 (§4.1.4 readings).**
  1. The swim is 120-135 min with no UV counted, as in the medical-review arithmetic (105 + 60 min of sun).
  2. Erythema and sunburn cells use the §4.1.3 time courses, scaled to the table's +24 h values.
  3. "x2 under ridges" and "ridges only" cannot be set per zone. They come from `film.pooling` (thin on ridges); WP2
     and WP4 may modulate by local film thickness.
  4. Z2 SPF is the table's 10 (strictly linear would be 11.25).
  5. `state.props.transmission` = 1/SPF per zone.
- **WP6-9 (§4.1.6 design choices).**
  1. Clock 0 = 1 January at age 35; summer = 1 June to 1 September.
  2. Z1 `dermis.mmp` is an envelope: rises over 3 d, falls over 7 d after the summer ends. Z2 = 0.15x.
  3. Two burns per summer in Z1 (20 June, 25 July), each `fibroActivity` 0.2 for one day.
  4. Spots are in Z1, clear of the feather and of the AK patch: lentigines 2.0 / 1.2 / 1.4 mm across, guttate
     1.2 / 1.0 mm.
  5. The AK patch (Z3 disc (-2.5, 2), r 2) appears after year 10 and grows in by year 20. It copies Z1's dermis and
     adds atypia 0.33, scale 0.5 (as AK I in §4.2.5) 'adherent', and `tumour.kind` 'ak' with radius 2.
- **WP6-10 (engine observation, WP1).** `clock.toSec(clock.toT(sec))` can land 1 ulp below `sec`. Rule 3 tests
  `kf.sec <= sec` exactly, so scrubbing to a keyframe's own tick can show the previous caption. Seen at +4 h and +24 h
  of §4.1.3, week 2 of §4.1.5 and the no-reapply +24 h of §4.1.4. Suggest a relative tolerance of 1e-9 in
  `keyframeIndexAt`. check-wp6 nudges t up by ulps to evaluate keyframes.

### WP6 independent review (2026-12-21)

Reviewer pass over care-*.js against §4.1, §2.8 and skincare.md. `node tools/check-wp6.mjs` and `tools/parity.mjs` pass.

- **WP6-R1 (§4.1.6 AK patch).** Z3 switched `tumour.kind` to 'ak' (radius 2 mm) from the first second after year 10,
  while `epi.atypia` was still ~0: an AK with no atypical cells. Now 'ak' only once atypia > 0.01 (the cond-ak-scc
  rule); radius 0 before that.
- **WP6-R2 (§3.4 `sunburn-cell`).** care-sunscreen highlights `sunburn-cell` at +24 h (§4.1.4: Z2 sunburn cells) but
  §3.4 lists only care-sun-unprotected as its registrar, so the highlight pointed at an unregistered label.
  care-sunscreen now also registers it (same row, anchor `brick:sunburnCell`). Suggest adding care-sunscreen to the
  §3.4 "registered by" column.
- **WP6-R3 (§4.1.2 `waterOuter` after application).** The field was a smoothstep 0.08 -> 0.18 over days 14-28, so the
  humectant's +1 h hydration rise (AU 30 -> 45) and +24 h fall (AU 36) never reached `sc.waterOuter`. After the
  application it now follows the hydration reading, linear through the table's own anchors (AU 30 <-> 0.08 at day
  14, AU 48 <-> 0.18 at day 28). Tabled values unchanged.
- **WP6-R4 (§7.3 myth wording).** The care-winter-moisturize caveat said moisturisers "slow water loss rather than add
  water", which contradicts the humectant mechanism (glycerin raises SC water). Reworded: the cream adds no water;
  humectants draw it from deeper layers, occlusives slow its loss. Symbolic-size caveats added where particles are
  symbolic (§7.1): glycerin dots / lipid beads / vapour, UV photons and CPD markers in care-sunscreen, MMP scissors.
- **WP6-R5 (§4.1.4 variant labels).** The `reapply` option was labelled "Reapply after swimming", but that variant has
  no swim (one 60 min exposure). Labels now read "Film intact (reapplied)" / "Swim, no reapplication"; values unchanged.
- **WP6-R6 (WP6-6, reviewer opinion).** Concur with the engineer: `epi.cpd` is CPD present, and §4.1.3 repairs it
  (1.0 -> 0.57 in 24 h), so the tabled 0.23 / 0.68 can only be the induced load. Repaired 0.13 / 0.39 keeps the two
  scenarios consistent; the 3x damage ratio and the dose gauges (0.47 / 1.42 MED) are unaffected. Lead to confirm.
- **WP6-R7 (open, not changed).** §4.1.4 gives Z2 no-reapply erythema 0.45 but no vessel values, and "fields not
  mentioned keep their baseline", so `vessels.lumen` stays 1 under visibly pink skin (in §4.1.3 erythema 0.15 pairs
  with lumen 1.3). Suggest adding lumen / plexusDilation to that row (e.g. scaled from §4.1.3) in v1.1.

## WP7-R (2026-12-21): independent review of the condition scenarios (fixes applied in src/scenarios/cond-*.js)

- **WP7-R1 (§4.2.1 psoriasis, scrape on; supersedes WP7-1f's keyframe range).** The scrape caption, magnifier and
  y = 0 microtome cut replaced EVERY keyframe from week 4 to week 14 inclusive. With `course: treated` that hid the
  week-14 "With treatment, neutrophils leave first..." caption (the clearing sequence then opened on
  "...then normal maturation"), hid the race caption, and the y = 0 cut removed the radial face that the tagged
  cells ride on. The scrape keyframe content now applies only to the week-4 and week-8 keyframes; from the race
  (week 9) on, the race / treatment / untreated captions show and the cut is lifted. The Auspitz zone itself is
  unchanged.
- **WP7-R2 (§4.2.2 contact dermatitis, chronic; supersedes the "irregular rete ... not drawn" part of WP7-2).**
  `dej.halfAmpUm` and `dej.regularity` already express rete shape (§5.3.2-3). Lichenification has "irregular rete
  elongation" (diseases §2 stage 4), and §7.2 allows deep rete in lichenification states. The DEJ was left at the
  20 um baseline under a 180 um epidermis. It now ramps 20 -> 60 um half-amplitude over the 6 months (the 3x of
  the ~3.2x acanthosis; design reading, no source gives a number), with `regularity` kept at the irregular 0.3
  baseline, so the rete stay irregular and never take the regular club shape reserved for psoriasis (§7.3).
- **WP7-R3 (§4.2.5 / §4.2.6 face lines vs microtome).** The AK 2 mm line and the melanoma 0.8 / 1 / 2 / 4 mm lines
  ran across the whole radial face (x -5..5) while the keyframes cut at x = 0.8 / x = 0 (the microtome keeps
  x >= pos, `core/renderer.js`), so half of each line hung in air. `makeFaceDepthLines().fit(microtome)` now trims
  the radial-face lines to the kept half (melanoma, "on the radial face"), and puts the AK line on the cut face
  itself when there is an x cut (§4.2.5 "2 mm high-risk line drawn on the cut face"). A user y cut moves both onto
  the cap. `pose` computes the microtome from `state.overrides ?? settings` because the engine resolves
  `ctx.display` only after `pose` returns (one evaluation late). WP1 may want to swap that order.
- **WP7-R4 (open, not changed; §4.2.1 race).** WP7-1e is kept. The weeks 8-14 segment is 42 days, and the normal
  cell needs 40, so both cells can finish inside the segment only if the race starts by week 8 + 2 d. That would
  leave the week-8 caption on screen for about 0.6 s of a 45 s play. As built, the normal (Z0) cell surfaces at
  week 14.7, about 0.8 s into the next caption, in normal skin that treatment does not change. The lead may
  prefer a race keyframe at week 8 + 2 d.
- **WP7-R5 (open, contract; §4.2.5 cryo blister).** RV-2 gives the cryo blister `elevDermal` 1. A cryo blister is
  a subepidermal fluid cleft, though: the dermis stays where it is and the epidermis lifts off it. `elevDermal` 1
  instead draws a 400 um dermal swelling with no cavity, and 0 would draw 400 um of extra stratum corneum.
  Neither field draws the cleft. A v1.1 `epi.blisterUm` (a fluid gap at the DEJ, consumers WP1 / WP2 / WP4) would
  let the section show the split that §4.2.5 "+1 d" describes.

## WP1b (2026-12-21): renderer, camera, pick, LOD, quality, test API, smoke (src/main.js, src/core/{context,renderer,camera,pick,lod,quality,testapi,selftest}.js, src/data/style.js, tools/serve.mjs, tools/smoke.mjs)

- **WP1b-1 (§5.16 ctx, additions).** Besides the §5.16 slots the browser ctx carries WP1-internal helpers: `ctx.host`,
  `ctx.quality` ({ tier, caps, renderScale, instanceCap, triangleCap }: WP4 should read the L2 cap from
  `ctx.quality.instanceCap`, which the governor steps down and tier 0 raises to 1,500 after the first zoom below
  H 0.9, §5.6), `ctx.frozen` (true while `__skin.freeze(true)`: WP4 completes brick fades, particles use animT 0),
  `ctx.solid` (analytic tissue solid used by keep-outside/pick), `ctx.loop`, `ctx.render`, `ctx.rig`, `ctx.tierCaps`.
  `ctx.viewports.main|magnifier` = { id, camera, rect (CSS px), H, d, mmPerPx, pixelRatio, target, dir, active,
  near, far, dBlock }. No package should write any of these.
- **WP1b-2 (§5.4 / §5.7 microtome side, CONTRACT).** The SPEC never says which half the microtome removes. WP1 keeps
  **coordinate >= pos** along `microtome.axis` and removes the side nearer the default camera (-x / -y), so the
  cut face faces the default view (clip plane 6 = normal +axis, constant -pos). WP2's cap quad and section shader
  (row 5 texel 13) and WP3's hair self-clip must use the same convention; `pick.js microtomeRemoved()` is the JS
  reference.
- **WP1b-3 (§5.6 governor, tier 0).** "45 consecutive frames > 40 ms" would step SwiftShader down on every boot, since
  every tier-0 frame exceeds 40 ms. Tier 0 uses its §5.13 Block budget (400 ms) as the threshold; tiers 1-2 use 40 ms.
  Steps: render scale x1 -> 0.75 -> 0.5 -> 0.35, then instance cap x1 -> 0.5 -> 0.25. The first 4 s after boot and
  3 s after a context restore are ignored.
- **WP1b-4 (§5.2 step 6, three r160 behaviour).** `WebGLRenderer.compile()` / `compileAsync()` in r160 do not set up
  the local clipping state, so every material with `clippingPlanes` is compiled with the plane count the last
  rendered object left; the first real render then compiles it again (the first program is wasted, the section
  shader would cost its 5 s tier-0 compile twice). WP1 therefore warms up as follows. Without
  KHR_parallel_shader_compile (SwiftShader), one render with every object visible, all layers enabled and every LOD
  uFade = 0 compiles exactly the right variants. With the extension, the clipping state is primed per plane count by
  an empty draw and each object is `compileAsync`ed on its own, then the same render runs. Both paths were checked
  to leave the same program set and no recompiles on glass / palette / microtome toggles (`?warmup=compile` forces the
  parallel path for testing). Consequence for builders: give every clipped material the shared `ctx.clipPlanes`
  array (6 planes) or no planes at all.
- **WP1b-5 (§5.6 `ctx.lod.register`, extension).** `register(material, band, host?)`: band 1-3 applies
  `withDitherFade` with the band's shared `uFade`; band 0 or `null` registers a material for the boot warm-up only.
  `host` is the Mesh a variant material (Glass) will be swapped onto: the warm-up temporarily assigns it to the host
  so the exact program variant (instancing, attributes) is compiled. `minCoverageLine(material)` needs a per-vertex
  `aLineCenter` attribute (the centreline point each tube vertex was offset from); built-ins are patched at
  `<project_vertex>`, a ShaderMaterial without that include must call `sd_minCoverage(pos, aLineCenter)` itself.
  `minCoveragePx(widthMm, distMm, viewport)` tells WP3 when to emit `truescale:notice`.
- **WP1b-6 (§1.4 / §5.7 colour, measurement for the Fable pass).** With the tuned rig in `data/style.js` (key 2.2,
  fill 0.4, rim 0.6, hemi 0.2, RoomEnvironment x0.12), a flat MeshStandardMaterial of the starting albedo
  `skinSurfaceAlbedo` #C29C82 (roughness 0.55) seen from the default view renders: AgX exposure 1.0 -> #B09887
  (dE76 8.4 from the in-situ target #B79177; AgX desaturates); ACES exposure 0.75 -> #B49378 (dE76 2.2). AgX at
  exposure 1.05 needs an albedo near #B48765 to reach dE 4.6. AgX stays the default as §5.7 says; WP2 must tune the
  albedo for it, or the Fable pass switches to ACES 0.75.
- **WP1b-7 (§5.7 keep-outside, refinement).** The top of "the block AABB [-5,5]^2 x [-10, zTopMax]" is taken as the
  local analytic surface (`layerStack().zTop`, wound cavity and microtome half-space excluded), not the flat
  zTopMax: with a flat top the Epidermis / Cell presets (d 0.25 / 0.04 mm over furrows 45-78 um deep) could not be
  reached from above. `dBlock` over the footprint is the vertical gap to the highest surface point within that gap
  (conservative on furrow walls). **Retarget on zoom:** when a zoom-in leaves the orbit target buried in tissue
  and the visible boundary on the view ray is nearer than half the distance, the target moves forward to that
  boundary (the camera does not move). Without it, zoom-to-cursor from the default view (target 2.5 mm deep)
  stalls at H ~ 2.8 mm; with it the wheel reaches d = 0.02 mm. `view:changed.H` / `mmPerPx` then describe the
  plane actually looked at.
- **WP1b-8 (§1.3 presets).** Block = the default view (§1.5). The other presets fly to the first tissue boundary at
  the centre of the main view (same viewing direction) at the preset H, so the camera can reach every H without
  entering tissue. A portrait phone (390 x 844) shows only the middle ~9 mm of the block width at H 20; suggest
  the lead allow Block H = max(20, 20 x 1.25 / aspect) on aspect < 1 (not done: §1.3 and acceptance 3 fix H).
- **WP1b-9 (§5.10 rule 4 auto camera, UI channel).** No event toggles auto-camera. WP1 reads
  `ctx.settings.autoCamera` (default on); WP5's `#toggle-autocam` should emit `setting:set { key: 'autoCamera', value }`
  (the engine stores it like any setting). On scenario change the camera flies to the evaluated `state.view` (t = 0)
  unless the user interacted in the last 5 s; while playing, crossing a keyframe with a view flies; stops clocks
  pose the camera as a pure function of sec (missing `dir`/`H` in a stop view resolve against the default view).
- **WP1b-10 (§4 view.dir words).** Keyframe `view.dir` may be a vector or one of: `'face-on'` (for a `face:` target,
  straight at that face), `'side'` / `'side view'` (horizontal at the current azimuth, 10 deg up), `'top'`,
  `'top-down'`, `'top-down oblique'`, `'oblique'` / `'default'`. Anything else keeps the current direction.
- **WP1b-11 (§5.15 labelsVisible, request to WP5).** WP1 has no way to know which chips survived declutter.
  `__skin.labelsVisible()` uses `ctx.labels.visible()` (ids) if WP5 provides it, else counts `#labels` elements with
  `data-label-id` / `data-id` that are displayed. While the UI is the stub, smoke reports a warning, not a failure.
- **WP1b-12 (§5.11 pick).** `pick` is emitted only when the tap hits something; the payload also carries `viewport`
  ('main' | 'magnifier': a tap inside an active magnifier rect picks through the magnifier camera). Tap / double-tap
  timing uses the events' input timestamps, so a slow frame between two taps still counts as a double tap.
- **WP1b-13 (WP6-2 / WP8-12, implemented).** Boot step 6 calls the optional `def.warmup(ctx) -> Object3D[]` of every
  scenario; the objects join the scene for the warm-up only, their geometry is then disposed, their materials stay
  compiled. cond-ak-scc still compiles one `MeshBasicMaterial` program on first entry (no warmup hook yet, WP7).
- **WP1b-14 (WP6-10, fixed in core/engine.js).** `keyframeIndexAt` now compares with a relative tolerance of 1e-9, so
  scrubbing onto a keyframe's own tick shows that keyframe. parity.mjs still passes (111,662 checks).
- **WP1b-15 (§5.7 context loss).** `#boot` no longer exists after ready, so loss shows `#gl-lost` (and, during boot,
  rewrites `#boot`); `#gl-lost-reload` is hidden at loss and shown after 5 s without a restore. Smoke verifies loss,
  restore and resumed rendering via WEBGL_lose_context.

### WP8 independent review (2026-12-21)

Reviewer pass over cut-*.js against §4.3, §2.8 and wounds.md. `node tools/check-wp8.mjs` (891/891 Node; 969/969 with
`--browser --quick` on a private build) and `tools/parity.mjs` (111662/111662) pass after the fixes below.

- **WP8-R1 (§4.3.3 hair in and beside the laceration scar, MEDICAL).** (a) The hypertrophic ridge zone (3 mm) copied
  the hairless scar fields and was applied from t = 0, so six hairs beside the 1 mm sutured scar (F08, F15, F16, F19,
  F21, F24) vanished at the moment of the cut, only in that variant (wounds §8.7: "normal hairs persist right up to
  the scar margins"). Now the ridge (Z2, 'dome', from the margin fields) is authored before the hairless scar band
  (Z3, from the ridge), which carries the line height flat; the dome is scaled by 1 / domeProfile(scar edge) so the
  surface is continuous. Ridge width 3.2 mm (was 3) keeps that scaled dome (1953 um) inside the `extraElevUm` range
  2000; peak on the line is still 1500 um at 6-12 wk. (b) Around-arm, the blade crosses vellus F21's axis 0.40 mm
  deep (below its 0.23 mm bulge) but its orifice sits 0.55 mm from the line, outside the 1 mm sutured scar, so it kept
  its hair. Laceration now adds a `follicles` zone (r 0.05 mm, hair.present 0) for blade-transected follicles outside
  the scar band (zero-kerf blade-plane test, `bladeTransected` in cut-shared). The incision's (currently unused)
  transected-follicle disc copies the zone its orifice sits in, not the scar texture.
- **WP8-R2 (§4.3.4 surface changes outside the graze).** Z1/Z2 are half-planes, so the dry half's 21 d texture change
  (`reliefDepth` 0.85) and "slightly redder" erythema, and Z0's erythema held at 0.15, covered the whole block half,
  including unwounded skin 4 mm from the graze. Added Z3/Z4 (half-planes beyond the band edge + 0.5 mm, from Z0)
  whose halo erythema fades to 0 by day 14; film, gloss and texture change stay on the graze.
- **WP8-R3 (§5.3.4, CONTRACT, lead/WP1 decision requested).** A healed non-scarring wound keeps its cavity: cavity
  depth is fixed and only SCAR (collagen > 0, maturity >= 0.5) closes it. At 21 d the graze is a 0.10 mm trench with a
  30 um epithelial sheet on its floor; the healed scratch keeps a 5 um groove. §4.3.1 ("28 d: all baseline") and §4.3.4
  ("near normal") need the defect filled by regenerated epidermis. Suggest a fill rule "reepi = 1 and no collagen ->
  EPITHELIUM from the bed to zTop" (or allowing scenarios to shrink `wound.depthMm` as the epidermis regrows). Not
  changed in WP8 code.
- **WP8-R4 (§5.9 `CUT.front` anchor).** The anchor stood 30 um below the unwounded surface, i.e. in the air of the
  0.10 mm graze. It now follows `woundColumn` (on the bed when moist, under the desiccated layer when dry).
- **WP8-R5 (§4 rule "representative subsamples").** cut-care-compare lacked the subsample caveat; added.
- **WP8-R6 (reviewer opinion on WP8-2).** Concur: §4.3.4's own formula `rate x days / halfWidth + islandTerm` gives
  >= 50 % for the dry half on day 4, so "~45 %" is unreachable; "~55 %" is consistent with the code (54 %).

### WP1b independent review (2026-12-21)

Reviewer pass over src/main.js, src/core/{context,renderer,camera,pick,lod,quality}.js against §5.2, §5.7, §5.9-§5.16,
§5.19 and WP1 acceptance. `tools/smoke.mjs --quick --touch` (fresh private build) and 20 independent browser probes
(near plane vs a dense relief distance field, pick round trip, magnifier mmPerPx / LOD, recompiles after restore,
microtome near plane, off-centre wheel zooms to d 0.02 mm with a hole scan, heap sampling of idle frames) pass.

- **WP1b-R1 (§5.7 / acceptance 6, camera).** `retarget()` (WP1b-7) also fired after programmatic poses
  (`__skin.view`, `cameraApi.flyTo` with ms 0, stops camera): update() compared the new distance with the last frame's
  and took any shorter distance for a wheel zoom-in, so a requested buried target was moved to the visible face.
  Acceptance 6 ("target 2 mm inside") therefore actually ran with the target on the face (d 0.05, near 0.01) and
  view H / mmPerPx / the orbit pivot differed from the requested view. Programmatic poses now reset the zoom reference;
  retarget runs only for OrbitControls wheel / pinch zoom and `cameraApi.zoomBy`. Acceptance 6 now gives near 0.025.
- **WP1b-R2 (§5.7 dBlock with the microtome).** dBlock now measures to the block minus the microtome's removed
  half-space (still a box): a camera 0.05 mm off the cut face gets near 0.025 instead of 0.001 (it sat inside the
  uncut AABB, so dBlock was 0). Conservative as before everywhere else.
- **WP1b-R3 (§5.12 #toggle-autocam).** With auto-camera off the stops-clock (anatomy tour) pose was still applied on
  every evaluation. Auto-camera off now suspends every automatic camera move, the stops pose included (reading of
  §5.10 rule 4 + §5.12 "auto-camera on/off"); turning it back on re-poses on the next evaluation.
- **WP1b-R4 (§5.7 context restore, acceptance 7).** After `webglcontextrestored` the program cache is empty; hidden
  variants (Glass, microtome cap, other bands) then compiled on first toggle. Restore now re-runs the boot warm-up
  before resuming the loop; probe: 0 new programs when toggling glass / palette / microtome after a restore.
- **WP1b-R5 (§6 "no per-frame allocation").** Removed per-frame objects in WP1 code: viewport rect / target / dir
  arrays, the view-change key array and direction clones (camera.js), the display key string and the tier-2 shadow
  target Vector3 (renderer.js), the LOD band array and `${vp}:${band}` keys (lod.js), the onFrame Set iterator and
  boxed loop doubles (context.js), `[x,y,z]` in the hot `solid.inside` (pick.js). Heap sampling over 60 idle frames
  now attributes only V8/Blink number boxing (< 0.2 kB / frame) to WP1 code.
- **WP1b-R6 (§5.15 "always present").** `window.__skin = { ready: false }` is installed at the first module tick, so a
  builder that throws during boot leaves a pollable `__skin.ready === false` instead of `undefined`.
- **Open (not changed, owner WP1a / lead):** (a) `toggle('autocam')` stores `autoCamera` in `ctx.settings`, which
  `baselineState` copies into `state.settings` (not a §5.4 field; harmless for determinism). (b) Capsule textures are
  packed once at boot (WP1b gap): the hypodermis slider changes the depth bins but the registry has no clear/repack
  contract for rebuilt capsules; WP2 and WP1 must agree on one before integration.

## WP3 (2026-12-21): hair and pilosebaceous units (src/anatomy/pilo/**, tools/check-wp3.mjs)

Readings where §2.3 / §2.10 / §6 WP3 are silent or conflict. No §2 value, contract field, enum or palette row was
changed. `node tools/check-wp3.mjs` (857 Node checks) and `--browser <build>` (884 in total) assert every item below.

- **WP3-1 (§2.3 vellus values only in the notes column).** Code uses the note values as constants with a §2.3 comment
  (`follicle.js VELLUS`): ORS edge 70 um (so every vellus compartment, incl. bulb 85 um, papilla 35 x 55 um, orifice
  40 um, IRS, CTS, is scaled by 70/140), gland 120 x 80 um with 2 lobules (duct scaled with the gland), APM 0.35 mm
  x 25 um (top 10 um, the terminal 50 -> 20 ratio). Request: give them `val()` keys (e.g. `vellusFollicleOuterUm`).
- **WP3-2 (shapes with no §2 number; design, never a thickening).** Club 1.5 x shaft width and secondary germ ~50 um
  (hair-pilosebaceous §6); telogen / catagen papilla drawn as a sphere of the anagen papilla width; catagen: forming
  club at 60 % of the 1.4 mm follicle, epithelial cord radius 0.5 x ORS edge, glassy membrane 2 x CTS, corrugated;
  pigmented matrix cap 15 um over the papilla apex (melanogenic zone); IRS from the keratogenous zone to mid-isthmus
  (absent in the infundibulum); ORS +10 um at the bulge; natural tip 4 um; shaft curvature 1.6-3.2 deg/mm toward
  the skin (floor 3 deg) with <= 0.7 deg/mm lateral wander (keeps every hair within 10 deg of the lay field); the
  shaft turns from the 35 deg canal to the 25 deg emergence over the top 60 um of the canal. Palisade: 20 endings
  inside the CTS along the isthmus (depth 0.16-0.26 mm), 2 circumferential fibres, 1 parent axon; the endings have
  no §2 size, so they are drawn at the axon diameter `ienfDiameterUm` (0.5 um) under the min-coverage rule.
- **WP3-3 (§2.3 apmLengthMm "~16 deg, do not steepen" vs §2.10 "gland between follicle and APM", MEDICAL, lead
  decision requested).** In the lay plane a 0.6 mm straight muscle from the bulge to a 0.09-0.11 mm insertion leaves
  a bulge-orifice-insertion triangle whose inscribed circle (~0.13 mm) is smaller than the follicle (0.16 mm) plus a
  140 um gland: the gland cannot lie between them, and a straight APM runs THROUGH it. Reading: the gland is turned
  32 deg toward one flank of the obtuse side, the APM's bulge anchor 20 deg toward the other; the muscle is a cubic
  Bezier of exactly 0.6 mm that leaves the bulge outward, passes 28-54 um BELOW the gland centre (side view) and
  rises to the papillary dermis 0.11 mm deep, 0.12-0.15 mm downstream of the orifice: chord 25-33 deg, not 16. Vellus
  APMs (0.35 mm) cannot reach downstream of their orifice: they insert 0.17-0.19 mm upstream at 51-57 deg (still on
  the obtuse side of the follicle). Goosebumps: the follicle rotates 35 deg about the orifice (hair 25 -> 60 deg);
  the APM's bulge end moves with it, its insertion rises lambda x the papule there (the rest is the dimple of
  hair-pilosebaceous §4); lambda is solved per follicle (0-0.88) so every terminal APM shortens by exactly
  apmShortening 0.25; vellus APMs shorten 7-12 % even with the insertion fully held.
- **WP3-4 (canal contents, §6 WP3 / §4.2.4 / WP7-4).** `follicle.pustule` fills the infundibulum with pus (palette
  `pus`) and distends it up to 3 x its radius at 1 (design), plus a subcorneal pus lens around the orifice (r 0.8 mm)
  whose roof is zTop minus the SC and whose floor is the SC base, i.e. exactly the above-SC share of the zone's
  `extraElevUm` (vertex shader runs `sd_layers`). `follicle.plug` draws a keratin cast of the infundibular lumen
  protruding slightly from the orifice, radius scaled by the value. `follicle.halo` (WP2 tints the surface) also tints
  the upper follicle sheath with `erythemaTint` (perifollicular inflammation). follicle.* applies where it samples
  > 0 at the orifice and, if `follicle.ids` is non-empty, only to those ids.
- **WP3-5 (§3.2 anchors `F00.bulb`, `F00.papilla`, request to WP5).** F00 is placed so that its follicle is
  sectioned by the radial face (§2.10); its bulb and papilla lie at y = -5.31, outside the excised block. Interior
  WP3 anchors outside |x|, |y| <= 5 return null (the structure is not in the block), so the `hair-bulb` and
  `hair-papilla` labels never resolve. Suggest anchoring them on F01 (anagen terminal, fully inside): `F01.bulb`,
  `F01.papilla`. Published per follicle: `orifice, infundibulum (mid, as cond-shared uses), isthmus, bulge, mid, base,
  bulb, papilla, club, germ, cord, sebaceous, duct, apm, palisade, shaft@mm (mm along the hair from the orifice,
  negative in the canal, null beyond a shaved end), tip`; all follow the live goosebump pose and are null for a
  removed follicle (`hair.present` < 0.5) or a phase that lacks the part.
- **WP3-6 (§5.4 hair.apmAmbient, WP1a-2).** Effective rotation = max(state `hair.apm` at the orifice, wall-clock pulse
  on `uAnimT`: rise 1.5 s, hold 3 s, fall 7 s starting 0.5 s into a 14 s loop; `ctx.frozen` -> 1). The papule lift
  of the follicle uses the core per-follicle amplitude (`follicleApm`, state only), exactly what WP2's surface draws,
  so during an ambient-only loop the hairs rotate without a papule on either side. Lift model: the papule lifts the
  dermis (RV-2): full height through the epidermis, falling linearly to 0 at the fixed dermBot; own papule only (the
  0.28 mm F28-F29 pair overlap is ignored, < 4 um).
- **WP3-7 (§2.0 / WP3 acceptance depths).** Bulb, club and base depths are measured along the axis from the orifice
  (2.3 sin 35 = 1.319 mm etc.). Orifices sit at furrow nodes 58-80 um below the mean plane (WP1a-9), so anagen bulb
  centres lie 0.10-0.12 mm below the local dermis-fat border, i.e. in the top of the SAT ("just poking into the upper
  fat", hair-pilosebaceous §3). The hypodermis slider does not move the follicles (dermal structures anchored from
  the skin); their capsules below dermBot are remapped by the core lookups (LR-3), a difference of at most the
  remap of the 0.14 mm of bulb inside the SAT.
- **WP3-8 (§1.2 hair width and the min-coverage rule).** The 6-gon (terminal) / 4-gon (vellus) cross-sections are
  scaled by pi / (N sin(pi / N)) so the drawn mean caliper width equals the true diameter (45 / 20 um = area-equivalent
  diameter of the 1.25 oval). Below 1 device px the shaft is widened to 1 px about its centreline with alpha = true
  width in px (the hair is a transparent material, so coverage is alpha, not dither). `truescale:notice {source:
  'hair'}` is emitted from the main viewport's `view:changed` while 45 um at the target plane is < 1 device px.
- **WP3-9 (§5.7 hair self-clip, microtome).** Below the skin the shaft is clipped by the block footprint and the
  microtome plane; above the skin it is never clipped, but a hair whose orifice lies in the microtome's removed
  half-space is removed with its root (a hair rooted in kept tissue may overhang the cut, §1.1).
- **WP3-10 (budget note).** WP3 draws 7 calls (pus contents and lenses only while a scenario fills a canal) and
  ~36 k triangles at the Block preset (L0: 30 shafts + 30 sheaths), ~82 k at meso zoom: about half of the tier-0
  150 k budget at meso presets, which WP2 shares.
- **WP3-11 (§2.11 colours, no new hue).** Follicle epithelium (ORS, matrix, germ, catagen cord, duct, infundibular
  wall) uses `viableEpidermis` (its alpha 0.5 for the translucent sheath), IRS and plug `stratumCorneum`, canal lining
  `sebum`, gland `sebaceousGland`, APM `arrectorPili`, palisade `nerve`, pus `pus`, matrix cap `hairBulb` (anagen
  only), club `hairClub`, papilla `hairPapilla`; H&E: cytoplasm / collagen / stratumCorneum / fat / muscle / nuclei,
  melanin keeps `hairBulb`. The hair shader takes `hairRoot/Mid/Tip/Vellus/Glint/GlintTrt` and `melanosomePheo`
  (cortex granules at cell zoom) unmodified (acceptance 5: the hair is lighter than the skin behind it at the Block
  preset by its lobes, never by a changed albedo).
- **WP3-12 (§5.2 no per-frame work).** `hair.cutAtMm` rebuilds the shaft geometry only when a cut length changes;
  goosebumps, presence, contents, halo, palette and microtome are uniforms (per-follicle pose arrays, no allocation
  per frame; the ambient loop writes 30 floats).

## WP5 (2026-12-21): UI shell, labels, scale bar, timeline, info cards, references, anatomy tour (index.html, src/ui/**, src/data/labels.js, src/data/sources.js, src/scenarios/anatomy-tour.js, tools/check-wp5.mjs)

Readings where §3 / §5.9 / §5.12 / §6 WP5 are silent or pull in different directions. No §2 value, label text, caption,
source or contract field was changed. `node tools/check-wp5.mjs [--browser <build>]` asserts each item below.

- **WP5-1 (§3 bands vs highlights).** Several highlights sit outside their own zoom band at the stop that names them
  (§4.0 stop 3 highlights `epidermis` / `dermis`, macro band [3, 60], at H 1.5; stop 2 `surface` / `hair-terminal` at H
  3.2, opacity 0.09). A highlighted (or selected) label is therefore always eligible in the main view at full opacity;
  the band only governs the other labels (faded over the outer 25 % of each range, measured in log H).
- **WP5-2 (§6 WP5 acceptance 6 "only the tour stop-1 highlights", §5.9 declutter).** While the camera is where the
  scenario put it (no user camera input since the last scenario / keyframe change, and H within x1.6 of the keyframe
  view's H) and the state has highlights, only highlighted labels take chips; every other visible label keeps its
  anchor dot. Once the user moves the camera (OrbitControls start, keyboard, presets, structure index, chip focus) or
  zooms away, all labels in band compete by priority. This is what makes the default view show exactly the five
  stop-1 chips (thumbnail) without hiding anything (dots stay, §5.9).
- **WP5-3 (§3 face anchors that are layer bands).** A face anchor is one point of a layer that runs across the whole
  face. For the layer labels (`epidermis`, `dermis`, `hypodermis`, both fasciae, `muscle`, `stratum-corneum`, `dej`,
  papillary / reticular dermis, both vascular plexuses, `nerve-plexus`; flagged `slide: true` in data/labels.js) the
  overlay slides the anchor along the same face, at the same depth below the local surface, to the view target when
  the tabled point is out of view (otherwise stop 3 would show only the epidermis chip: the dermis anchor at x = -2.5
  is outside its 2.4 mm wide field). Structure labels (papilla, septum, lobule) never slide.
- **WP5-4 (§3 occlusion kinds).** `face`: front-facing test; when the microtome removes that face (same axis, -x / -y
  side, WP1b-2) the label moves onto the cap at the same depth. `surface`: camera above the anchor. `interior`: Glass,
  within 0.3 mm of the microtome plane, or within 0.3 mm of a front-facing open block face (structures are sectioned
  on the faces, §1.1). `free`: 24-sample segment test against the analytic solid (ctx.solid, read only). Anything in
  the microtome's removed half-space is hidden. A highlighted label that fails its test is drawn as a dashed "ghost"
  chip (inside / behind the block) instead of disappearing. Anchors under a UI panel or the magnifier inset get no
  dot and no chip. `null` anchors are retried every 0.6 s (bricks stream in); an unknown name is warned once
  (console.warn) and hidden, never thrown from the overlay.
- **WP5-5 (§3 bands on portrait screens, LR-11).** The band test uses the narrower visible extent, min(H, H x aspect),
  so the widened portrait Block view (H up to ~54 mm for a 25 mm visible width) keeps its macro labels.
- **WP5-6 (§5.9 labels in the magnifier).** A label whose band fits the magnifier's H but not the main view's is
  placed inside the magnifier frame (projected with its camera, `brick:` refs resolved against the magnifier view),
  within the same chip cap (main first, at most 4 in the inset). `ctx.labels.visible()` returns the main-view chips
  (LR-5); `visibleAll()` adds the inset's.
- **WP5-7 (§4.0 tour).** Stop 1's view gives only the default target (0, 0, -2.5): its direction and H come from the
  stops-clock base view, so LR-11's portrait framing applies (landscape H stays 20). Views without `dir` in the table
  use the base direction. `playSeconds` 104 (8 s per stop: 2 s flight, 6 s to read; the default 45 s gives 3.5 s per
  stop and does not fit stop 6's 14 s goosebump loop). `enter` pins the bricks of the cell stops (9, 11, 12) when an
  anchor resolves; `exit` releases them. A third caveat names the person the block comes from (§1.4) in words.
- **WP5-8 (data/labels.js "verbatim").** The table columns are kept verbatim (owner column included); WP5 metadata
  lives beside them: structure-index group, the §2 keys whose values the structure card shows (estimate badge when
  conf. starts with L, i.e. L or L/M; site note DF / F / G), the card's sources (= the Appendix A ids of those §2 rows
  plus a few Appendix A ids the research reports name for that structure), a focus H for click-to-focus (`face` labels
  fly face-on), and `numbers`: the derivation of the three description numbers that are not literal §2 values
  (`epidermis` "under 1 %" = 0.075 / 10 mm; `mitosis` "3 in 1,000" = mitoticIndex 0.003; `hair-vellus` "under 0.03 mm"
  = the vellus width threshold; `basement-membrane` "1 pixel" = the §1.2 drawing rule). The superficial fascia shows its
  value with an estimate badge and no citation (§7.4: no verified source).
- **WP5-9 (LR-4 SCENARIO_LABELS).** "cut-*" is expanded to the four cut scenarios (each registers clot, scab and
  epithelial-tongue); `sunburn-cell` lists care-sunscreen (WP6-R2). Rows carry no `sources`: the registering scenario's
  `sources` apply. check-wp5 asserts that the headless registrations over every variant equal `registeredBy`.
- **WP5-10 (§5.12 additive markup).** Besides every §5.12 id, index.html carries: `#panel-right` (scenario list,
  variants, info card, gauges), `#panel-left` (wraps `#layers-panel`), `#sheet` + `#sheet-grip` (desktop:
  `display: contents`; below 900 px the bottom sheet, peek = timeline + mode tabs), `#toggle-panel-right/left`,
  `#index-button`, `#help-button` + `#help` (key map), `#info-kicker`, `#info-zones` (zone legend in plain words:
  wrist-side / elbow-side / thumb-side / little-finger-side), `#info-values`, `#info-summary`, `#info-back`,
  `#clock-end`, `#microtome-controls` (axis: "Across" = plane x = const, "Along" = plane y = const) + `#microtome-value`,
  `#hypodermis-value`, `#toggle-magnifier` (opens the inset on the current target at H / 10 via `magnifier:set`),
  `#toggle-motion` (`setting:set reducedMotion`), `#magnifier-close`, `#magnifier-reopen`, `#magnifier-toggle` (LR-6),
  `#truescale-badge` (the §3.1 `truescale` row, a UI badge in the scale bar; it opens its card), `#refs-*` and
  `#index-*` list ids. Presets are a vertical pill stack at the left edge (the right column always holds the info
  card), a segmented control above the sheet on phones.
- **WP5-11 (§5.4 gauges, request).** cond-melanoma's AJCC gauge carries `text: 'T2a'` (display text for an ordinal
  value). The UI shows `text` when present; suggest adding `text?` to the §5.4 gauge shape. Gauge units 'um' render as
  µm; zone gauges show a colour key matching the info-card zone legend (the zone name is in the tooltip).
- **WP5-12 (§5.11 pick -> label:select).** A tap maps to a label by capsule kind (ctx.capsules.list, read only), cell
  kind or follicle part in `structureId`, else by the layer at the hit chosen for the zoom (e.g. SC on the top at
  block zoom -> "Skin surface", SS at cell zoom -> "Spinous keratinocyte", SAT -> "Subcutaneous fat"). Chip click =
  `label:select` + `focus:request`; a focus on an `interior` label switches Glass on (`setting:set glass`) unless the
  microtome is in use. Dots and taps only open the card (no flight); double-tap flight stays WP1's.
- **WP5-13 (observation for WP1 / lead, not changed).** At 1280 x 800 the default view (§1.5 target z = -2.5, H 20)
  puts the block's lower front edge at y ~790 px, so the lowest ~50 px of the muscle face sit under the 56 px
  timeline (translucent panel). Every layer boundary down to the deep fascia stays clear of it.
- **WP5-14 (§5.4 settings.quality).** The View panel also offers Render quality (Auto / Low / Medium / High,
  `#quality-controls`), emitting `setting:set quality` with WP1's `ctx.quality.setQuality` values; the brick: resolver
  currently throws for the §3.3 group refs `brick:eccrine` and `brick:bacteria` (WP4 owner): the overlay warns once and
  hides those two labels until the resolver accepts them.

## WP4 (2026-12-21): micro / cell scale (src/micro/**, tools/check-wp4.mjs)

Readings where the SPEC is silent or self-contradictory; the code follows them until the lead decides. No §2 constant,
FIELDS range, enum or PACK row was changed. `node tools/check-wp4.mjs` (Node) and `--browser <build>` assert them.

- **WP4-1 (§5.6 admission radius).** "Bricks whose centre is within R = 0.6 H": at the Cell preset (H 0.025, R 15 um)
  no 100 um brick centre is ever that close, so nothing would be admitted. Reading: a brick is a candidate when its
  AABB (column x tissue-coordinate slab, live stack) lies within R of the viewport target; ordering is by that distance
  (pins first), admission stops at the instance or triangle cap (cells get 60 % of the tier triangle budget, the macro
  scene keeps the rest).
- **WP4-2 (§5.4 PACK, CONTRACT request).** Leaves WP4 must read per cell but that have no PACK slot: epi.melanocytes,
  epi.langerhans, epi.mitosis, epi.lymphoExo, epi.transfer, epi.dendricity, epi.pp64, epi.transitDays, the five
  dermis.infiltrate.* (only their sum is packed), dermis.fibroActivity, dermis.elastic, dermis.mmp,
  dermis.mastDegran, sc.desmoRetention, sc.compaction, follicle.pustule, microbes.sEpi, wound.myofib,
  wound.angiogenesis, vessels.angiogenesis. WP4's own shaders read them from a WP4 texture `uSdmZoneTex`
  (micro/zonetex.js, 6 texels x 5 zone rows, blended with the CORE masks `sd_zoneWeight`, so the blend equals
  sd_sampleZones). The section chunks (`sdm_cellMosaic`, `sdm_pathology`) run inside WP2's material and may not
  declare uniforms, so the MOSAIC uses baseline values for melanocytes / langerhans / mitosis / lymphoExo /
  fibroActivity (both JS and GLSL twins, `lattice.js mosaicFields`) and the section's infiltrate dots use
  `@infiltrateSum`. Effect: in scenarios that change those multipliers the cut face shows the baseline kinds of cells
  while the 3D cells show the live ones. Request: PACK slots (v24.zw + a v25) for at least epi.melanocytes,
  epi.langerhans, epi.mitosis, epi.lymphoExo.
- **WP4-3 (acceptance 2, fibroblasts).** cell-histology §10's "~2,750" was derived with papillary dermis 100 um and
  dermis 1.1 mm. With §2.1 (papillary 150 um, reticular 1.05 mm) and the §2.8 densities (30,000 / 8,000 /mm^3) a
  0.25 mm^2 column holds 3,225 fibroblasts. The check asserts the §2-derived 3,225 (measured 3,288) and prints the §10
  number. Corneocytes 3,542, granular 1,529, spinous 3,900, basal 2,972 (+18 mitotic), melanocytes 312, Langerhans 146
  (all within 10 % of §10). Dermal T cells 2,450, mast 2,038, macrophages 919 (§10: 2,500 / 1,900 / 800).
- **WP4-4 (undulation factor, derived).** §10 multiplies basal and spinous counts by 1.2 "for rete undulation"; the
  lattices apply it as projected density: basal row 10,000 x 1.2 + 1,200 melanocyte sites /mm^2 (9.35 um spacing,
  melanocytes take 1 in 11 sites, 1:10 basal cells), spinous 300 / 1.2 = 250 um^2 per cell per row scaled by
  (w / 20 um)^2 with w = 18 um (rows 0-1) and 22 um (rows >= 2). Corneocytes: one 38 um face (1,134 um^2) per site;
  granular: one 25 um face per site.
- **WP4-5 (§5.6 row structure).** Epidermal cells are stacked in rows whose count is LIVE: SC round(sc.layers), SG
  round(granularLayers), SS round(local SS thickness / 9 um) (9 = mean of the 10 and 8 um spinous heights, the
  finalizeState divisor) and SB 1. Using the local thickness (not the zone-wide `epi.spinousLayers`) gives 2-3 rows over
  papilla tips and 6 in the rete at baseline (cell-histology §1.3 "3-6 over papillae, up to ~8 at rete ridges") and ~3
  over psoriatic papillae vs ~29 in elongated rete, instead of squashing 15 rows into a 25 um suprapapillary plate.
  Rows k >= n are hidden by the vertex shader; the mosaic uses the n at the fragment, so cells and the face mosaic can
  disagree by one row only where round() flips between neighbouring sites.
- **WP4-6 (§5.6 discrete key vs acceptance 4).** "Cell-count fields quantised to 1/16" in the key would regenerate an
  epidermal brick 10-20 times during cond-psoriasis (parakeratosis, mitosis, neutroSC, viable thickness), against
  acceptance 4 (<= 3 x live bricks). Reading: field changes that only decide WHICH cell sits at a lattice site are
  LIVE visibility rules in the vertex shader (micro/rules.js: melanocyte vs basal, mitotic, Langerhans, T cell, sunburn
  cell, Munro / Kogoj neutrophils, hyphae, spores, S. epidermidis, S. aureus, collagen / elastic density, pustule,
  clot, myofibroblasts, infection, elastosis; candidates are generated up to a capacity level); the key holds only
  capacities and signatures: SC rows {16, 64}, SS rows {8, 32, 64}, SG rows {3, 6}, ceil(melanocytes), log2 levels of
  lymphoExo and sunburnPerMm, atypia in quarters, pagetoid and the five infiltrates in quarters, presence flags
  (hyphae, spores, sAureus, pustule, elastosis, scar, myofib), the tumour and wound signatures, and h for fat. Measured:
  2 key changes per epidermal brick in the psoriasis plaque, 0 for papillary bricks.
- **WP4-7 (§3.3 anchors).** `brick:eccrine` and `brick:bacteria` are not CELL kinds: the resolver maps them to the
  nearest of eccrineClear / eccrineDark / myoepithelial and bacteriaCoccus / bacteriaRod.
- **WP4-8 (eccrine cells, sebocytes).** Placed along the capsules WP2 / WP3 register (`ctx.capsules.list()`, kinds
  ECCRINE_COIL and SEBACEOUS; baseline coordinates remapped with remapDepth, LR-3) at initMicro (after the builders, §5.2),
  so they sit inside exactly those tubes and lobules. If a builder registers no such capsule, no gland cells appear.
- **WP4-9 (capillary loop cells).** RBCs (single file, 1 per 9 um, deformed to the 6 um lumen), endothelium (25 um
  cells, 2 around) and pericytes (35 %) line WP2's analytic loop (anatomy/glsl/structures.glsl.js `sda_loopFrame`:
  orientation fract(loopU x 7.31 + 0.137), limbs 7 um either side, apex 5 um below the dermal papilla tip, feet at
  the superficial plexus), mirrored in `micro/vascular-cells.js capillaryLoopPath`. They are stored in tissue
  coordinates, so they follow papilla height, but NOT vessels.lumen / loopHeight / tortuosity (those change WP2's tube
  live). WP2 now exports `loopFrame(i, j, state)` (WP2-10); the WP4 path reproduces its baseline hairpin (same
  orientation hash, 7 um limbs, apex rule, plexus feet).
- **WP4-10 (§2.11 colours with no row).** Used in-family substitutes, no new hue: CPD marks (symbolic yellow kinks)
  `serousCrust`; sunburn-cell eosinophilic cytoplasm `scarImmature` (Living) / H&E cytoplasm; lipid mortar
  mix(filmCeramide, serousCrust); keratohyalin / mast granules `cellNucleus`; eosinophil granules `serousCrust`;
  melanin of this II-III strawberry-blonde phenotype mix(melanosomePheo, melanosomeEu, 0.35); the psoriasis
  tagged cell `uvaPhoton`. Request rows `cpdMark`, `taggedCell`, `lipidLamellae` if the Fable pass wants them distinct.
- **WP4-11 (§5.6 pins vs the viewed brick).** "Pinned regions are admitted first": the tour alone pins 3 regions, which
  fill tier 0's cap (1,500) and most of tier 1's, so zooming anywhere else showed no cells at all. Reading: the bricks
  whose AABB contains a viewport's target (what the user is looking at: 1-3 bricks per viewport) are admitted first,
  then the pins, then the rest by distance, until the caps. The lead may prefer "pins at most half the cap".
- **WP4-16 (WP2-11 answer).** `ctx.micro.liveRect(viewportId)` returns the rectangle (mm) of epidermis columns around
  that viewport's target whose epidermal bricks are all live and faded in (null when none), so WP2 can discard the
  surface exactly where the corneocytes are guaranteed. WP4 also sets the inventory rows only bricks realise (WP2-12):
  `ienf` 35,000 (350 /mm^2 x 100 mm^2) and `bacteriaColonies` (layout, 100).
- **WP4-17 (tier-0 warm-up).** Tier 0 skips the L2 warm-up (§5.2 step 6 allows it): the shared cell program and the film
  program compile on the first zoom into the cell band (one hitch, the documented exception of WP1 acceptance 7);
  the particle program is warmed at every tier (scenario changes must not compile). Tier 1 checked: 0 new programs on
  the first Cell-preset visit.
- **WP4-12 (cell visibility vs WP2 surface).** Cells are clipped by the 6 shared planes and are opaque (nucleus,
  melanin cap and CPD marks are ray-cast inside each cell by the fragment shader, so no transparency sorting). They
  are therefore seen in Glass mode, through the cut-face mosaic (their exact slice) and from above where the skin
  surface lets them through. render-tech §3.3 says the top surface fades (dithered) to the corneocyte bricks at cell
  zoom; WP2's surface material does not register an L2 fade yet, so from above the opaque surface hides the
  corneocytes. Request to WP2 (or the lead): fade the surface patch out with the L2 band weight where bricks are live.
- **WP4-13 (ctx.micro extras).** Besides pinRegion / stats, ctx.micro offers idle() (used by __skin.idle), pins(),
  instancesOf(kind), selfTest() (GPU vs JS mosaic, 256 points, RGBA32F), resetStats(), maxGenPerFrame(). stats()
  carries { bricks, instances, triangles, particles, pools, queue, fading, generated, regenerated, cacheHits, maxGenMs,
  pins }. `sdm_pathology` must be included AFTER `MOSAIC_GLSL` (it reuses the lattice helpers); `sdm_mosaicShade(m,
  layer)` is an optional palette shading of a mosaic result.
- **WP4-14 (particles, §5.8).** Symbolic particles (photons, vapour, steam, micelles, lipids, humectant, lamellar
  release, hapten, ROS, MMP scissors, histamine, IL-17, ice) are drawn 0.4 % of the viewport's visible height across
  (x a per-kind factor), i.e. a constant screen size; cells (rbc-flow, platelets, neutrophils, macrophages,
  keratinocytes, the tagged cell) keep their true size. UV stop depths: UVB 90 % in the epidermis, of those 15 % at
  the basal layer; UVA 45 % in the papillary / upper reticular dermis (§2.8). The particle pools draw on layer L0 (all
  bands), clipped by the shared planes.
- **WP4-15 (films, §5.7).** The SC-zoom film is a translucent sheet at the live `filmTop` (true thickness, pooled)
  over a 3 H patch around the MAIN target, on layer L2 (dithered L2 fade); the magnifier sees it only where that patch
  is. Kinds: lather (micro-bubbles sized to the film), humectant (glycerin dots), occlusive (glossy), ceramide,
  sunscreen (filter particles).
- **WP5-15 (§5.19 chips vs canvas gestures).** Chips must be >= 44 px on touch, so on a phone they cover much of the
  block. A gesture that starts on a chip or dot still belongs to the canvas: a drag (> 8 px) or a second finger
  re-dispatches the pointerdown to the canvas and captures the pointer there (OrbitControls captures only a
  gesture's first pointer); the wheel over a chip is forwarded too. A double tap on a chip is the §5.19 fly-to (to the
  point under it at H / 4, through ctx.pick.at + cameraApi.flyTo); a single pointer tap on a chip also emits WP1's
  `pick` for that point (ctx.pick.emitAt; the chip's own label wins the selection). Tap = info card + focus flight
  (tap-to-focus); a dot tap opens the card only.
  (Refinement:) the chip's focus flight starts after the 300 ms double-tap window, the bottom sheet rises 350 ms after
  a selection unless another touch began, and a chip double tap flies to the point under the FIRST tap at its H / 4.

## WP2 (2026-12-21): macro anatomy (src/anatomy/** except pilo/**, tools/check-wp2.mjs)

`node tools/check-wp2.mjs` (Node, headless ctx) and `--browser <build>` (SwiftShader) pass; readings and requests below.

- **WP2-1 (§5.7 skin colour, LR-13 report).** With STYLE.skin.albedo #B48765 the default-view 200 x 200 px swatch
  renders sRGB (170, 139, 119), Lab (60.2, 8.8, 15.0): dE76 5.5 from #B79177. Measured with this rig and AgX 1.0:
  #C08F6B gives dE76 4.3 (Lab 61.9, 9.1, 15.4), #C5946F gives 4.3. Chroma stays ~2 / ~4 units low in a* / b* (AgX
  desaturation + the cool fill and environment). Suggest STYLE.skin.albedo #C08F6B; check-wp2 reports it as a warning.
- **WP2-2 (§5.7 cut faces vs the light rig).** In the default view the -x / -y cut faces receive only the fill light
  (key from +x, high), so pearly reticular dermis rendered mid-grey and layer contrast was too weak to read. The
  SectionMaterial adds a subsurface "glow" of 0.45 x albedo (design constant in section-material.js; cut tissue is
  translucent). The Fable pass may prefer a face-oriented fill instead; then lower SECTION_GLOW.
- **WP2-3 (§5.7 detail patch, tier 0).** Tier 0 uses a 128^2 patch (192^2 at tiers 1-2): 192^2 alone is 73 k of the
  150 k tier-0 triangles. Patch vertices are twice as dense at the centre (cubic mapping) to compensate.
- **WP2-4 (§5.7 surface additions, no contract change).** (a) A wound strip mesh, drawn only while state.wound exists,
  samples the cavity across the path (sine-spaced for U / flat profiles, so the walls get the vertices) and carries
  0.3 mm rims; the base grid and the patch leave it its footprint. Without it the 39-78 um base grid stair-stepped
  4 mm laceration walls and could not resolve a 0.19 mm incision. (b) A skirt: boundary-row vertices drop by ~3 vertex
  spacings, so a triangle's chord over a cusped furrow floor never leaves a gap above the faces' analytic top edge
  (WP2 acceptance 7). (c) Base grid, patch and strip are three material instances with one program cache key.
- **WP2-5 (§5.4 pustule colour).** `follicle.pustule` has no PACK slot. The surface shows the pus roof where a
  follicle-halo zone (`follicle.halo` > 0) has a dome elevation not carried by the dermis above half the 250 um pustule
  height (WP7-4: half the dome is intra-infundibular pus roofed by SC). Packing `follicle.pustule` in v1.1 would remove
  the inference.
- **WP2-6 (§5.4 enum vs lerp at feathers).** `surface.crustKind` switches at w = 0.5 while `crustUm` lerps, so the outer
  half of a serous-crust feather would read as a dark 'scab' crust. Every §4 non-wound crust is serous; a non-wound
  crust is drawn only where its kind is serous or a wound exists (wound crusts use the wound fill class).
- **WP2-7 (§5.3.3 interior geometry under thickening).** Capsules and meshes are baseline (h = 3.5, baseline fields,
  LR-3). Meshes map their centrelines onto the live stack in the vertex shader (sda_mapToLive: deep by sd_remapDepth;
  dermis by the fraction of the live dermal thickness, so oedema and dermal elevation carry vessels and glands;
  epidermis by the fraction of dejMid..zTop); the section shader maps the fragment back (sda_toBaseZ) before the capsule
  lookup, so faces and meshes agree. Radii never scale except vessel dilation from vessels.lumen / plexusDilation /
  telangiectasia (physiology, not exaggeration). JS twin: anatomy/tube.js mapToLive (anchors).
- **WP2-8 (§5.7 Glass-only interior).** Interior meshes (plexuses, pairs, loops, vein, lymphatics, nerves, receptors,
  glands, DEJ sheet, septa, fasciae, muscle floor) are visible only in Glass mode: elsewhere the opaque faces and
  surface hide them and the section shader draws their cross-sections. Large networks are 3 x 3 tile meshes; a tile
  farther than 2.5 H from the rendering viewport's target draws an empty range (decided per camera in onBeforeRender,
  `visible` never toggled; the draw call still counts in renderer.info).
- **WP2-9 (§5.7 pick, request to WP1).** In Glass mode the analytic surface / face hit is the translucent shell, so a
  provider hit inside the block can never be nearer and WP2's capsule provider never wins. Suggest pick.js skip the
  analytic shell (or pass maxT = Infinity to providers) while ctx.display.glass. probe() reports capsule structures
  (VEIN0, E000.coil, ...) through ctx.capsules.query as before.
- **WP2-10 (WP4-9, done).** vessels.js exports `loopFrame(i, j, state)` (JS twin of sda_loopFrame and of the loop path
  of the instanced loop mesh, incl. lumen / loopHeight / tortuosity) and `loopApex(x, y, state)`.
- **WP2-11 (WP4-12, not done).** Fading the surface out to the corneocyte bricks at cell zoom (render-tech §3.3) was
  tried as a dithered discard in the 100 um brick column under the target: at the Cell preset WP4's bricks did not
  fill that column (furrow walls), leaving holes to the background, so it was reverted. It needs WP4 to publish the
  footprint it guarantees (e.g. ctx.micro.liveRect(viewport)); WP2 can then discard exactly there.
- **WP2-12 (§2.10 inventory ownership).** WP2 sets `merkelCells` 30 with the touch dome (§2.10 row "1 (+30 Merkel
  cells)"); WP4 must not add them again. WP2 does not set `ienf` (bricks only) or `bacteriaColonies` (WP4).
- **WP2-13 (design constants, not §2 values).** Capillary loop limb half separation 7 um, tortuosity wiggle 8 um / 24 um
  wavelength; acrosyringium helix radius 10 um and lumen 12 um (§2.4 note); coil generator walk step 20 um; vesicle
  site lattice 1.6 mm; lymph valve sinus x1.25 over +/- 40 um; perifollicular basket rings every 0.2 mm below 1.6 x
  the bulge; touch-dome / Ruffini twigs 20 um (low end of dermalFascicleUm); Pacinian long axis along x (not given).
- **WP2-14 (§4.2.5 SCC envelope).** The section draws the SCC down to 0.018 + depthMm below the surface plane (Brantsch:
  the exophytic part does not count) and melanoma to 0.018 + depthMm - exoUm/1000 (§4.2.6), matching both engine rules.
- **WP2-15 (gaps).** Autonomic fibres (§2.6 autonomicFibres) are not drawn as separate geometry. The touch dome's 5 um
  rise is shading only (sd_layers has no term for it; displacing only the mesh would part it from faces and cells).
- **WP2-16 (§5.13 boot, tier 0).** WP2's build is ~0.6 s of JS; its meshes and programs add ~5-10 s to the SwiftShader
  boot (mostly the warm-up and first frames). Whole-app boot measured 15-34 s depending on machine load during this
  session (other packages' browsers running concurrently).

### WP3 independent review (2026-12-21)

Reviewed in the integrated tree (all packages landed). Fixes applied in src/anatomy/pilo/** and tools/check-wp3.mjs;
`node tools/check-wp3.mjs` 932 Node checks, `--browser <build>` 959 in total, all passing. No §2 value, contract field or
palette row changed.

- **WP3-13 (MEDICAL, fixed; supersedes the vellus sentence of WP3-3).** All 10 vellus APMs ended on the ACUTE side of
  their follicle (0.17-0.19 mm upstream of the orifice, 0.11 mm deep) and ran THROUGH the follicle sheath (up to 37 um),
  against §2.10 "obtuse-angle side"; telogen vellus muscles hooked under the papilla and crossed the follicle in side
  view. With the bulge at 450 um along the axis a 0.35 mm strand cannot reach the obtuse side at 0.11 mm depth. Reading:
  the vellus insertion is searched from 0.11 mm down to at most 0.215 mm below the local surface (still papillary dermis)
  until the end lies on the obtuse side outside the follicle (distance from the axis plane >= ORS edge + CTS) with the
  strand clear of follicle and gland. Result: insertions 0.145-0.205 mm deep, every strand passes below its gland (the
  gland lies between follicle and APM for all 30 units), and the per-follicle dimple solve now gives 25 % shortening for
  vellus too. New checks: insertion on the obtuse side and no penetration of the follicle, all 30.
- **WP3-14 (§6.9 consumer gap, fixed).** Follicles and hairs ignored the live layer stack. Every scenario that
  thickens the epidermis / stratum corneum or raises the surface buried the orifices and hair roots: psoriasis plaque
  up to 435 um, folliculitis dome 250 um, AK/SCC 1.33 mm, melanoma nodule 1.42 mm, scratch crust 180 um, contact
  dermatitis 58 um. The folliculitis pustule was not pierced by its hair (the hair left the dome obliquely ~0.5 mm off
  centre) and the pus column ended under the subcorneal lens. Reading: each follicle follows the live stack at its
  orifice. Per state change WP3 samples zTop, dej, papBot (without the goosebump papule, which it poses itself) at the
  orifice for the live and the baseline state, plus the flat 1.275 mm hinge and satBot of core `remapDepth`, into a
  30 x 3 RGBA32F texture `uSdpStack`; the pose shader lifts rest points piecewise-linearly between those interfaces
  (canal stretched, deep follicle unmoved) and the hair above the skin rigidly with the surface (JS twin `stackLift` /
  `posePoint({ stack })` for anchors and picking). The same mapping moves the bulbs in the SAT with the hypodermis slider
  exactly as core `remapDepth` moves capsules, which closes the WP3-7 gap. The lateral variation of a zone over a
  follicle's horizontal run is not modelled (orifice value). New checks: every orifice anchor on the live zTop within
  5 um in all 17 scenarios at t 0 / 0.35 / 0.65 / 1; F01 orifice on the folliculitis dome with its bulb unmoved; F01 bulb
  at `remapDepth` for h = 2 mm.
- **WP3-15 (fixed).** The telogen dermal papilla sat below the follicle length (terminal base drawn 0.44 mm deep, not the
  §2.3 0.40; vellus 0.29, not 0.26). Its lower pole is now at the follicle length; the secondary germ ends above it.
- **WP3-16 (§1.2 notice, fixed).** `truescale:notice` was active only while the 45 um terminal shaft was under 1 device px.
  §1.2 says "for any visible hair", so the thinnest hair still present (vellus, 20 um) now decides. The notice text stays
  as §1.2 gives it.
- **WP3-17 (design, fixed).** Sebaceous lobules were oblate discs stacked along the axis (a "pancake" look, 8 x 5 facets).
  They are now rounded, overlapping acini clustered along the duct (semi-axis along the follicle L/(2n) x 1.35, lateral
  jitter 0.3 W), with 10 x 7 facets for terminal glands. The envelope is unchanged (span 225 um for a 220 um gland,
  within the check's +/- 15 %).
- **WP3-18 (budget).** Follicle-shell rings are dropped where the sheath is straight (radius linear to 0.5 um, rings at
  most 0.12 mm apart, top 0.2 mm kept). L0 at the Block preset is now 31.7 k triangles (was 35.9 k); WP3 is ~74 k at meso
  zoom (7 calls). The tier-0 150 k triangle failures in `smoke.mjs --quick` (230-300 k per scenario view) are mostly
  other packages' geometry.
- **WP3-19 (observations for other owners, not changed).** WP4: the first visit to the Cell preset compiles
  `sdm-cells|...withDitherFade` lazily, after boot, so it is not in the warm-up. check-wp3 now counts recompiles only
  after that first visit. WP5 / lead: `hair-bulb` and `hair-papilla` still anchor on F00, whose bulb is outside the block
  (WP3-5), so those labels never show. Smoke (`--quick`) still fails boot time (27-37 s on this busy machine), WP4's
  inventory (ienf, bacteriaColonies = 0) and the shared triangle budget. None of these is WP3 code.

### WP5 independent review (2026-12-21)

Reviewed in the integrated tree (all builders landed) with screenshots at the five presets, tour stops 2-13 and seven
scenario keyframes. Fixes applied in src/ui/labels.js, src/data/labels.js and tools/check-wp5.mjs; `node
tools/check-wp5.mjs` 2389 Node checks, `--browser <build> --strict-anchors` 2540 passed (1 warning: brick anchors at the
Block view). No §2 value, §3 column, caption, source or contract field changed.

- **WP5-R1 (§3 anchors of many-instance structures; resolves WP3-5 / WP3-19 for WP5).** A §3 anchor names ONE instance
  (F00, F01, F06, E000, VP00, LYC0) of a structure the block holds many times. When that instance was off screen, under a
  panel or outside the block, the label vanished: tour stop 2 (surface, sweat-pore, hair-terminal) and stop 6
  (arrector-pili, palisade, both on F00 while the view is F01) showed none of their highlights, only an unrelated
  "Merkel touch dome" chip; the Surface and Layers presets showed no label at all; `hair-bulb` / `hair-papilla` never
  resolved (F00's bulb is at y = -5.31). Reading (§3 anchor column kept verbatim): the tabled instance is used whenever
  it is visible; otherwise the overlay labels the nearest visible instance of the same part (`alt` in data/labels.js:
  follicle parts filtered by role, i.e. `hair-bulb` -> anagen bulbs, `follicle-telogen` / `club-hair` -> telogen clubs,
  `hair-terminal` / `hair-vellus` -> terminal / vellus shafts; eccrine coil / duct / acro / pore; vessel pairs; lymph
  collectors). `surface` (a `surf:` point) slides over the skin top like the WP5-3 layer bands, and a layer band whose
  tabled point lies in the microtome's removed half now slides into the kept half (the Dermis chip vanished with the
  microtome on). A chip drawn at another instance flies to that instance. The browser anchor check counts a tabled
  anchor that is null (F00.bulb, F00.papilla) as resolved when its `alt` instances resolve. check-wp5 asserts each `alt` (list, role filter containing the tabled instance,
  published part, an instance inside the block).
- **WP5-R2 (§3 `cell` kind occlusion, MEDICAL).** `cell` labels were shown wherever a live instance existed, so the
  Epidermis and Cell presets put "Basal keratinocyte", "Melanocyte", "Fibroblast" chips on the opaque skin top, 50-300 um
  above the cells they name. Reading of "visible only while that brick is live": a live cell is labelled only where it
  is exposed: centre within 15 um of a front-facing open face or the microtome plane (its section is on the face), in the
  stratum corneum (above `scBot`) seen from above, in air along the line of sight (wound bed), or in Glass; a centre
  outside the excised block (a fibre crossing a face) is not. A highlighted cell that is not exposed is a ghost chip. When
  the nearest instance is buried, the overlay asks for the nearest exposed one (resolver queries lifted toward the camera
  plus the 16 nearest live instances).
- **WP5-R3 (WP4 resolver cache, request to WP4).** `brick:` lookups are cached in `M.anchorCache` and the cache is cleared
  only on view or state changes, not when bricks go live. A camera that stops at a cell view therefore keeps the null (or
  a far instance from the previous view) it got while the bricks were streaming: tour stops 9 and 12 showed no cell label
  at all. WP5 works around it (a null or a far result, more than 0.5 H from the target, falls back to the nearest
  instance from `ctx.micro.instancesOf`; frozen pages retry every frame instead of on wall-clock timers). Suggest WP4
  clears `anchorCache` when a brick is admitted or evicted. WP5-14's "resolver throws for `brick:eccrine` /
  `brick:bacteria`" no longer applies (WP4 `BRICK_ALIAS`).
- **WP5-R4 (§5.9 cap with the magnifier).** The chip cap was spent on the main view first, so at tier 0 (cap 6) the
  scenario's highlighted cell labels in the inset (care-sunscreen `sunscreen-film` / `cpd`, care-wash `micelle`,
  `lamellar-body`) got 0 chips while generic layer chips filled the main view. Highlighted inset labels now reserve their
  chips (at most 4) inside the same cap; main-view chips stay > 0 for `labelsVisible` (LR-5).
- **WP5-R5 (observations, not changed).** (a) §4.0 stop 3 (target d 0.6, H 1.5) puts `deep-plexus` (d 1.25) under the
  56 px timeline at 1280 x 800, so that highlight has no chip; stop 7 (H 1.0 on the coil at ~1.3 mm) leaves the
  acrosyringium above the field. Both are the tabled views. (b) WP2: the face-on reticular dermis at stop 3 renders
  mid-grey rather than the pearly #F1E5DC under the default light. (c) smoke `--quick` on this busy machine: tier-0
  triangle budget fails for most scenarios (220-320 k, shared geometry), psoriasis / tinea same-t screenshots differ by
  ~1 % (label timing contributed; frozen pages now resolve labels per frame), and one 30 s screenshot timeout.

### WP2 independent review (2026-12-21)

Reviewed in the integrated tree. Fixes in src/anatomy/** and tools/check-wp2.mjs only; no §2 value, contract field,
palette row or PACK slot changed. `node tools/check-wp2.mjs` 123/123; `--browser` 144 passed, 2 warnings (WP2-1 colour,
WP2-9 Glass pick, both unchanged and owned elsewhere).

- **WP2-R1 (§5.7 cut faces, fixed; the largest visible defect).** Every structure cross-section on the four side
  faces was striped (vessels, the vein, nerves, eccrine coils, follicles, at every zoom; the Block-view vein read as
  a dotted ring). The faces lie exactly on x, y = +/-5; interpolated fragment positions land a few ulp outside the block
  on alternate pixel rows and core `sd_capsuleCell` rejects |x|, |y| > 5, so the capsule list was empty on those rows
  (the JS `probe()` mirror, at exactly -5, never saw it). `sda_capsuleAt` now clamps the lookup point 10 nm inside the
  footprint. Request to WP1: let `sd_capsuleCell` accept |x|, |y| <= 5 + 1e-4, since any other caller evaluating on a
  face plane has the same striping. New browser check: the vein's lumen on the -x face is one colour.
- **WP2-R2 (fixed).** `sda_capsuleAt` returned the FIRST containing capsule of the priority-sorted list, so at polyline
  joints (vein, coils, plexus edges) two overlapping segments sectioned as a disc plus a crescent. It now keeps scanning
  the capsules of the same priority and takes the one whose axis is nearest (smallest r / R). The JS mirror
  (`capsules.query`, WP1) still reports the first containing id; ids differ only where two different structures of
  equal priority overlap.
- **WP2-R3 (MEDICAL, fixed; §4.2.5-4.2.6 sections).** Tumour sections were thresholded axis-aligned value noise: the
  melanoma read as a checkerboard of rectangles (a QR code) at ~50 % coverage, with blue-grey blocks; naevus nests
  merged into 0.2 mm blotches. Now: rotated two-octave noise (`sda_fbmR`); melanoma = junctional nests hugging the
  basal layer (pagetoid cells stay WP4's), invasive component in the central 60 % of the lesion radius (design; the rim
  is the in situ radial phase) reaching the engine depth at the centre; a thin invasion is nests and single cells
  thinning with depth, a tumorigenic one (from ~1 mm, design) a solid expansile nodule; cut-face pigment tan / dark brown
  / black with pink amelanotic areas (the §2.11 blue-grey is the Tyndall colour of deep melanin seen through skin,
  kept for the surface only). Naevus nests ~0.06 mm discrete clusters with stroma between; SCC nests / tongues ~0.15 mm.
  Vessels, nerves and lymphatics stay visible inside a tumour (encased), adnexa fade with its coverage (the vein was
  shredded by per-pixel nest coverage before).
- **WP2-R4 (fixed).** A non-wound crust painted full crust colour at any thickness > 0: folliculitis 48 h (crustUm
  0.04 um) and contact dermatitis 72 h (0.11 um) showed yellow crust flecks a day or more before any crust. Crust
  opacity now ramps with its true thickness (0.5 -> 8 um).
- **WP2-R5 (fixed).** Aliasing on the faces at macro zoom: clot fibrin (10 um), granulation (40 um), scar collagen
  streaks (6 um), atypia mottling (10 um) and the 1.1 um corneocyte lamellae (chevron moire at H 0.4) now fade to their
  mean once a pixel approaches the feature size.
- **WP2-R6 (fixed).** Surface relief: the baked slope map averaged point slopes inside each texel, so a 20 um secondary
  furrow cancelled itself and drew as dotted dashes; the bake now stores the texel-averaged (box-filtered) gradient.
  Below 12 um per pixel (Surface preset) the base grid and wound strip cross-fade to the analytic gradient (the patch
  already was), removing the texel staircases along the primary furrows; pores keep their baked funnel.
- **WP2-R7 (MEDICAL, fixed, partly).** A mature scar has lost the skin markings; `dermis.scar` now flattens the
  microrelief shading (x 0.15). The geometric relief still comes from `sd_layers` (WP1), which ignores
  `surface.reliefDepth` / scar: request a relief factor there so the faces' top edge and the cells agree.
- **WP2-R8 (§6.9 surface domes, shading only; request).** `surface.vesiclesPerCm2` was colour only. The dome now
  shades by its slope (height / diameter 0.125, design; 0.19 mm for the 1.5 mm vesicles of §4.2.2). `sd_layers` has no
  vesicle term, so the surface is not displaced (same as the touch-dome rise, WP2-15); a contract term (or the
  scenario writing a 'dome' elevation per vesicle) is needed to raise them in geometry, faces and cells alike.
- **WP2-R9 (§5.13 budget).** Tier-0 wound strip 48 x 160 -> 40 x 128 vertices (15 k -> 10 k triangles per pass).
  Measured contributions (both passes, tier 0): laceration day 5 with magnifier WP2 ~118 k, WP3 168 k, particles 10 k;
  Surface preset WP2 33 k, WP3 84 k. The 150 k tier-0 triangle budget cannot be met by WP2 alone in magnified scenario
  views; the lead must split it.
- **WP2-R10 (observations for other owners, not changed).** (a) WP4: corneocyte plates keep a +/- 1 deg tilt and do
  not follow the furrow walls (epidermis-cells.js), so at the Epidermis preset (target at a furrow node) plates stick
  out of the furrow walls and at the Cell preset the camera sits inside one plate (the whole view is one grey plane).
  (b) `vessels.angiogenesis` / `wound.angiogenesis` have no PACK slot (WP4-2), so the §6.9 "WP2 loops" angiogenesis
  cannot be shown. (c) The Layers / Epidermis / Cell presets frame the top surface from above (WP1b-8), so no preset
  below Block shows a cut face, which is where WP2's layers are taught; aiming them at the -y face would. (d) The
  ?debug=core helper meshes z-fight with the -y face in face-on views (debug only).
- **WP2-R11 (fixed).** The microtome cuts the surface grid anywhere, and the coarse grid's chord over a furrow cusp left
  background notches along the cap's exact top edge (black triangles in the H&E microtome view). Vertices within ~1.5
  spacings of the microtome plane now drop by 0.09 mm (deeper than the 78 um furrow nodes), as the block-edge skirt does.
- **WP2-R12 (§5.13 frame time, measured, open).** Tier-0 frame time is dominated by WP2's skin-surface fragment shader
  in zoned scenario views, not by triangles: cut-laceration 0 s, main view without magnifier ~0.6 s/frame, of which the
  base grid ~0.35 s and the wound strip ~0.2 s (Block preset, one zone: ~0.13 s total); the magnifier doubles it, which is
  what times out smoke's 30 s screenshot. The per-fragment `sd_sampleZones` (25 texel fetches per active zone) is the
  likely cost; the grids now take the wound half width from a vertex varying and skip the fill-class work beyond the
  cavity, which did not measurably change it. A per-vertex ZoneF subset in varyings (colour fields only) is the next step.
- **WP2-R13 (open).** Seen with the WP4 cells hidden at the Cell preset: looking along a furrow, the line of sight can
  pass under the base grid's chord just beyond the detail patch rim, showing a sliver of background. A dip of the base
  grid around the patch would show as a groove ring at H ~ 1 mm, so it was not added. check-wp2's Cell relief check now
  also measures 60 um beside the furrow node, since WP4's plates occlude the preset target itself (warning, WP2-R10a).
- **WP2-R14 (design).** Vesicle sites jitter 0.6 of their 1.6 mm cell (was 0.1, a visible lattice); dome slope is a
  paraboloid (finite rim slope). Vesicles still end on the zone's outer feather where `vesiclesPerCm2` reaches 0.

### WP4 independent review (2026-12-21)

Reviewed in the integrated tree with screenshots at the five presets, -y face views at H 0.05-0.5, Glass and surface-hidden
3D views, and keyframes of care-wash, care-sunscreen, cond-psoriasis, cond-tinea, cond-folliculitis, cond-melanoma and
cut-laceration. Fixes in src/micro/** and tools/check-wp4.mjs only; no §2 value, FIELDS range, PACK slot or palette row
changed. `node tools/check-wp4.mjs` 47/47.

- **WP4-R1 (fixed; resolves WP2-R10a).** Corneocyte plates (38 um) and granular cells (25 um) were rigid horizontal slabs at
  their row centre, so on furrow walls and across furrow V floors their faces stood out of the skin: at the Epidermis
  preset (target on a furrow node) shards of plates poked through WP2's surface, and at the Cell preset the whole field
  was one pale plate in front of the surface. Now (a) every vertex of an SC / SG plate is draped onto the live row
  surface at its own xy, its normal follows the secant slope over the plate radius; (b) a plate face is flat between its
  rim vertices, so over concave relief it still chords upward, even from rows several um deep: where a plate bends
  (`vBend`) the fragment shader cuts it at the live `zTop` (+ the scenario's edge-curl / flake lift, so `sc.edgeCurl` and
  `sc.flakes` still lift scales); (c) the two outer SC rows have no shingle tilt (a 1 deg tilt lifts a 38 um rim 0.3 um,
  above the 0.04 um margin under `zTop`). The cell fragment shader now includes ZONES/LAYERS. Cell centres (JS twin,
  picking, anchors, mosaic parity) are unchanged. With WP2's surface opaque, the Cell preset now shows the skin top; the
  corneocytes are seen on the cut faces (mosaic) and in Glass. WP2 can still fade its surface inside
  `ctx.micro.liveRect()` (WP4-16, not consumed yet) to show the top corneocytes from above.
- **WP4-R2 (fixed; §6.9 "tell, not show", care-sunscreen).** UV photons ignored the film: the scenario's caption "SPF 30 lets
  through 1 in 30 burning photons; thin film lets through more" and its comment "the film's 1/SPF transmission is WP4's job"
  had no picture. Photons now stop in the sunscreen film with probability 1 - 1/SPF (UVB; SPF is erythemally weighted)
  from the live packed `surface.film.spf`, so the label-dose and real-world halves show the 3x difference. UVA is
  attenuated by 1 / max(1, SPF / 3) (design reading: the broad-spectrum convention UVA-PF >= SPF/3, which has no Appendix A
  source; the lead may prefer UVA unattenuated or a cited UVA-PF).
- **WP4-R3 (fixed).** Odd symbolic particles were spread over the magnifier's window but drawn by the main camera too: in
  care-sunscreen's main view a dense column of 36 um "photons" fell onto the inset's 0.1 mm target. Each particle kind now
  has a twin InstancedMesh on layer MAGNIFIER (same attributes, same program; uniform `uPMag`) that alone draws the inset's
  share; the main pool draws only the main window's share.
- **WP4-R4 (fixed, MEDICAL; tumour.ulcer was unconsumed).** WP2's section replaces the epidermis by crust / serum inside
  0.6 x ulcer x radius of an ulcerated tumour (cond-melanoma month 36, T4b; cond-ak-scc), but WP4 kept drawing intact
  keratinocytes and corneocytes there. Cells whose centre lies above the DEJ inside that disc are now hidden (GLSL
  `sdm_ulcered`, zone-level values exactly as WP2; JS twin `pathology.js ulcered` for picking and anchors).
- **WP4-R5 (fixed; §2.10 exact counts).** Merkel cells came out as 35 (density estimate x dome area) while the inventory row
  (WP2) says 30. MERKEL_FRAC is now the threshold that admits exactly `merkelPerDome` basal sites of the touch dome
  (computed once from the lattice; the GLSL mosaic uses the same constant). check-wp4 asserts 30.
- **WP4-R6 (fixed).** Melanin caps, melanocyte granules and CPD marks in the section were axis-aligned hash cubes, i.e. 5-10 px
  squares on a grid at H 0.05 (a checkerboard over every basal nucleus). They are now jittered round granules of varied size
  (melanosome clusters ~0.4-0.6 um), fading to their mean density once a pixel approaches the granule. CPD marks are
  proportional to `epi.cpd` (0.9 x cpd of the nuclear granule sites; was 0.35 x cpd, ~1 mark per nucleus at the 0.13 of
  care-sunscreen's label-dose half), so the 3x damage ratio of the two halves reads in the nuclei (3D and section).
- **WP4-R7 (fixed).** The JS twin of the collagen visibility rule lacked the `dermis.mmp` factor of the vertex shader (pick and
  anchors could name a bundle the GPU had hidden).
- **WP4-R8 (fixed; smoke "0 recompiles on scenario change").** At tier 0 the film mesh joined the scene on the first film
  scenario, so care-wash / care-sunscreen compiled `sdm-film` at scenario change (smoke warning 27 -> 28). The film mesh is
  now in the scene from boot at every tier (warm-up compiles it) and draws an empty range without a film. The remaining
  tier-0 lazy compile is the shared cell program on the first zoom into the cell band (WP4-17).
- **WP4-R9 (observations, open).** (a) The capillary-loop cells still do not follow `vessels.lumen` / `loopHeight` /
  `tortuosity` (WP4-9): sunburn (LR-15, lumen 1.39) dilates WP2's tube but not the endothelial ring. (b) Smoke `--quick`:
  every failure is the shared tier-0 150 k triangle budget (222-300 k per scenario view; WP2 + WP3 alone exceed it, WP2-R9);
  WP4's cells may take up to 60 % of the tier triangle cap (WP4-1), so a lead split of the tier-0 budget should include
  WP4's share. (c) Viewed with WP2's surface hidden, plates draped over a deep furrow node stretch along the steep walls
  (a 38 um plate cannot follow a 45 um deep, 50 um wide V); hidden in the normal view by the surface guard.

## INTEGRATION (2026-12-21): integration pass over all eight work packages (integration engineer)

Build, `parity.mjs` (+ `--gl`), every `check-wp*.mjs`, `smoke.mjs` (full, `--quick`, `--touch`) and a user walk (boot at
the thumbnail conditions, the 13 tour stops, 4+ timeline positions and every variant of the 16 other scenarios, plus
tier-1 and top-down close-ups of each lesson). Cross-package fixes below; no §2 value, FIELDS range, PACK slot, palette
row or count changed.

- **INT-0 (tools; checks red after WP5 landed).** WP5's anatomy tour now pins three brick regions in `enter()` (its cell
  stops need live cells). parity / check-wp6 / -wp7 / -wp8 asserted `pins().length === 0` after switching TO the tour,
  so 33 checks failed on the tour's own pins. The leak assertions now ignore pins whose id is `anatomy-tour` (the
  scenario being entered); leaks of the scenario being left are still caught.
- **INT-1 (§5.13 reading; tools/smoke.mjs, core/renderer.js, context.js, testapi.js).** The tier-0 150 k triangle
  budget is read **per render pass** (main view; the magnifier inset re-renders the same scene and gets the same
  allowance). §5.15 summed both passes into `stats().triangles`, which made every magnified scenario fail at tier 0
  (222-313 k) although each pass alone fits once INT-2 removed the hidden follicle interiors. `stats()` now also
  returns `trianglesMain` / `trianglesMag` (renderer records the main pass); `triangles` stays the sum; draw calls are
  still checked summed. LEAD: confirm, or split the 150 k between the passes.
- **INT-2 (WP3 pilo/index.js; budget).** `pilo-inner`, `pilo-inner-t`, `pilo-palisade` (~52 k triangles per pass at
  tier 0) lie under the opaque skin and behind the analytic faces / microtome cap, which section the follicles
  themselves: hiding them changed 0 pixels in psoriasis, folliculitis (microtome), melanoma (microtome), laceration,
  incision and the five presets (16 px at the Surface preset came from `pilo-shell`, which stays). They now draw an
  empty range unless Glass is on (programs stay compiled; no recompiles on toggling Glass).
- **INT-3 (WP1 quality.js; determinism).** The one-way render-scale governor kept stepping down while frozen, so two
  screenshots of the same (scenario, t) differed in resolution (smoke: cond-folliculitis 805 kB vs 703 kB). It no
  longer counts frames while `ctx.frozen` (test screenshot mode only).
- **INT-4 (WP1 camera.js).** Choosing a NEW scenario now always flies to its view (auto-camera on): within 5 s of any
  camera input (a preset click, an orbit) the flight was skipped and e.g. a wound scenario opened at the Cell preset
  inside the wound. A variant change of the same scenario keeps the 5 s user hold.
- **INT-5 (withdrawn).** A surface skip for cameras below the surface outside the block was tried and reverted: the
  face's top edge has furrow notches through which the top surface IS visible (background showed through).
- **INT-6 (WP2 surface.js; §6.9 sc.* "surface at SC zoom").** The Layers / Epidermis / Cell presets and tour stop 11
  showed a plain brown plane under the corneocyte labels (WP4's top plates are behind WP2's opaque surface, WP4-R1).
  Below 3 um/px the skin surface now draws the outlines of the outermost corneocytes from WP4's own SC lattice
  (`sdm_cellMosaic` sliced 0.3 um under zTop: true 38 um plates, same cells as the cut-face mosaic), fading out under
  films and crusts, in wounds and pore funnels. Shading only; no geometry.
- **INT-7 (WP2 surface.js; WP2-R13).** The detail patch is at least 0.4 mm wide (was 3 H): at the Cell preset a 75 um
  patch ended inside the next furrow and the line of sight passed under the 78 um base-grid chord (background wedge).
  Tier-0 patch spacing stays <= 3.2 um.
- **INT-8 (WP1 camera.js; tour stop 10).** `brick:melanocyte` resolves only once bricks near it are live, and they go
  live only when the camera is near: stop 10 kept stop 9's pose (or the Block view when scrubbed to directly). The
  stops camera now (a) searches a `brick:` target from the PREVIOUS stop's resolved target (deterministic, not from
  wherever the camera is), (b) meanwhile frames the previous stop's target at the new stop's H / dir, and (c) retries
  per frame (240 frames max; `isBusy()` true meanwhile, so `idle()` waits for it).
- **INT-9 (WP2 skin-light.glsl.js; tinea).** Fine scale (kind 0) over an inflamed base now covers by
  `0.7 x (1 - 0.55 x erythema)`: the tinea ring's active edge (erythema 0.55, scale 0.5) read as a barely visible
  whitish band; dry, uninflamed scale (winter, wash) is unchanged.
- **INT-10 (WP8 cut-shared.js + the four cut scenarios; §4 "magnifier where the lesson is cellular").** Keyframe meta
  applies from the last keyframe only (§5.10 rule 3), and the cut scenarios set `magnifier` / `view` on a few
  keyframes, so the cell inset disappeared for most of each timeline (e.g. incision 8 s - 24 h and 36 h - 365 d).
  `carryForward()` carries view and magnifier forward exactly as WP7's `fillForward` does. check-wp8 901/901.
- **INT-11 (tools/smoke.mjs).** Screenshot timeout 180 s (Playwright default 30 s): under SwiftShader a zoned wound view
  (cut-laceration, all variants) renders at ~1-1.3 s per frame and a screenshot waits for several frames, so the full
  matrix died at cut-laceration `hypertrophic` late in the run (also seen by WP2). The frame cost itself is WP2-R12
  (open).
- **INT-12 (WP5 ui/labels.js).** A §3.4 scenario label (`SCENARIO_LABELS`: clot, scab, scar, sunburn cell, ...) now gets
  a chip or dot only while the scenario highlights it (or the user selected it): registered at enter() for the whole
  timeline, "Scar" labelled the fresh clot of the incision at 5 h whenever the keyframe's highlights were off screen
  and every visible label competed for a chip. §3.1-3.3 labels are unchanged. check-wp5 2389/2389.
- **INT-13 (WP4 micro/epidermis-cells.js; bug).** `genTongue` called `writer.add(kind, ax, hx, ...)` without the `ay`
  axis argument, so every brick containing wound EPITHELIUM threw `Cannot read properties of undefined (reading '0')`
  in the frame hook and the migrating epithelial tongue (incision 24-36 h, laceration, graze, scratch) never appeared
  at cell scale. Now `ay = [0.5 - u, 1, 0]` (in-plane, orthogonal to the crawl direction). Argument counts of every
  other writer call were checked.
- **INT-14 (tools/check-wp4.mjs).** Acceptance 5 compared `surface.film.dryUm` with a fully WET film (`wet` 1), where
  `@filmUm` = wetUm and dryUm cannot matter; it now uses a dry film for that leaf.
- **INT-15 (WP2 skin-light.glsl.js; graze).** Wound CRUST and DESICCATED fill tops painted their full scab colour at
  any thickness: the dry half of cut-care-compare was a solid dark scab 29 min after the injury (crust 0.08 um,
  desiccation 0.02 um; §4.3.4 has clotted dots and serum at 10 min and the 0.15 mm crust at 24 h). Their opacity now
  follows the true thickness (crust `crustUm x crust` 0.5 -> 8 um, desiccation `depthLossUm` 0.5 -> 10 um) over the
  bed colour (clot where `wound.clot` > 0, raw papillary dermis otherwise), as WP2-R4 does for non-wound crust.
- **INT-16 (WP5 ui/style.css; §5.19 mobile).** At 390 x 844 the true-scale notice ("Hair drawn at least 1 px wide")
  sat on top of the touch-sized scale bar, and a magnifier side toggle (care-sunscreen "Label dose / Real-world
  dose", care-wash, twenty-summers) overflowed the 156 px inset and covered its picture and close button. Below 900 px
  the notice now sits above the preset bar, the toggle row hangs below the magnifier frame (wrapping, right
  aligned), and the docked magnifier starts below the scale bar's row (the scale bar, up to ~250 px wide, covered the
  inset's left part and its `x N` badge).
- **INT-open (for the lead; not fixed).** (a) MEDICAL, core wound model: `woundFillAt` / `sd_woundFill` lays the
  EPITHELIUM sheet on the cavity BED, so a sutured laceration at 3 d shows (and `CUT.front` labels) "migrating
  epidermis" 3.8 mm deep in the superficial fascia; a closed deep wound re-epithelialises at the surface under the
  clot/crust. Needs a WP1 JS + GLSL change with parity. (b) WP2-R12 frame cost: zoned wound views render at ~1-1.3 s
  per frame under SwiftShader (Block preset ~0.1 s). (c) §5.13 JS bundle 386 kB gz (> 350 kB). (d) Tier 0 still
  compiles the shared cell program on the first zoom into the cell band (WP4-17, documented exception): 27 -> 28
  programs. (e) Weak macro signals: tinea ring (erythema 0.55 + fine scale) and sunscreen no-reapply Z2 (erythema
  0.29 at 48 h) read faintly at H 9-12; the AK patch at year 2 is subtle. (f) WP2-1 skin colour dE 5.5 and WP2-9 Glass
  pick remain (check-wp2 warnings). (g) Magnifier scale-bar label can overflow the 156 px mobile inset ("200 um"
  wraps outside the frame).
