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
- **INT-open (for the lead; not fixed).** [QC: (a), (b), (f) Glass pick and (g) closed, see `## QC` below.] (a) MEDICAL, core wound model: `woundFillAt` / `sd_woundFill` lays the
  EPITHELIUM sheet on the cavity BED, so a sutured laceration at 3 d shows (and `CUT.front` labels) "migrating
  epidermis" 3.8 mm deep in the superficial fascia; a closed deep wound re-epithelialises at the surface under the
  clot/crust. Needs a WP1 JS + GLSL change with parity. (b) WP2-R12 frame cost: zoned wound views render at ~1-1.3 s
  per frame under SwiftShader (Block preset ~0.1 s). (c) §5.13 JS bundle 386 kB gz (> 350 kB). (d) Tier 0 still
  compiles the shared cell program on the first zoom into the cell band (WP4-17, documented exception): 27 -> 28
  programs. (e) Weak macro signals: tinea ring (erythema 0.55 + fine scale) and sunscreen no-reapply Z2 (erythema
  0.29 at 48 h) read faintly at H 9-12; the AK patch at year 2 is subtle. (f) WP2-1 skin colour dE 5.5 and WP2-9 Glass
  pick remain (check-wp2 warnings). (g) Magnifier scale-bar label can overflow the 156 px mobile inset ("200 um"
  wraps outside the frame).

## QC (2026-12-21): INT-open (a), (b), (f), (g) closed by the core engineer

Checks green after the changes: `node tools/parity.mjs --gl` (123,742/123,742; 6 new), `check-wp2` (123; `--browser`
144 passed, 1 warning = WP2-1 colour, the Glass-pick warning is gone), `check-wp3` (932), `check-wp4` (47), `check-wp5`
(2,389), `check-wp6` (3,123), `check-wp7` (4,466), `check-wp8` (911; 10 new), `npx vite build`, `tools/smoke.mjs --quick
--only cut-scratch,cut-incision,cut-laceration,cut-care-compare` (88/88, 338 s, 28 programs, no recompiles). No §2 value,
FIELDS range, PACK slot, palette row or scenario track changed.

- **QC-1 (INT-open a, MEDICAL; core/wound.js + glsl/wound.glsl.js, anatomy/glsl/section.glsl.js, skin-light.glsl.js,
  scenarios/cut-shared.js).** The migration plane of the 30 um epithelial sheet now depends on the kind of wound, in one
  place: `epitheliumTop(scar, dry, bridged, zTop, bedZ, crustBotZ, loss)` (JS) / `sd_woundEpiTop` (GLSL), branch order
  scar -> dry -> apposed -> open. A wound is **apposed** when its surface half width at the path `hw0 <=
  EPI_BRIDGE_HALF_MM` (0.1 mm): sutured laceration 0.01 mm, incision 0.025 / 0.075 mm; the open laceration stays >= 0.2
  mm even fully contracted (around-arm 21 d), the scratch 0.3 mm, the graze 2 mm, so no other wound changes class. An
  apposed wound re-epithelialises at the SURFACE across the touching edges, directly under the crust (`crustBotZ`, =
  zTop without one): "the tongues fuse in the midline beneath the surface scab" (robbins; wounds.md §5 B 24-48 h, C
  "48-72 h sutured: epithelium has sealed the surface over the incision"). An open moist wound keeps the sheet on its
  (granulating) bed from the walls and appendage islands; a dry one keeps it under the desiccated layer; a mature scar at
  zTop (all unchanged). Consequence: the sutured laceration at 3 d no longer shows "Migrating epidermis" 3.8-4 mm deep
  in the superficial fascia; the incision's bridge at 36 h lies at 60-90 um, under the 60 um crust.
  Second, medically coupled: an apposed cleft is a thin fibrin seam between touching walls, so its clot fills it **to the
  surface** (`clotTopZ` ignores `wound.retract` when apposed; retraction still shrinks the open wound's plug). Before,
  the sutured laceration kept an empty 1 mm void (CAVITY) under the bridge for 3 days, i.e. the new epithelium had no
  substrate to crawl over. `woundColumn` gains `bridged` and `epiTopZ`; `CUT.front` (label "Migrating epidermis") now
  stands at `epiTopZ - 15 um` at the front, so it follows the sheet in every wound kind.
  Parity: the GL state's former dry woundBand zone Z4 is now an apposed, moist, crusted disc (x 3.2-5) authored after the
  scar blob, its dry/crust/granulation fields moved onto Z1 (x < 0.5); 1 in 2 wound points is aimed at a fill band (was 1
  in 8, + CRUST) and 1 in 16 into the apposed sheet; a new check requires >= 1 GPU-compared EPITHELIUM point in an
  apposed column. JS checks: sutured sheet at 0-30 um (no crust) / 60-90 um (crust), never on the 4 mm floor; seam clot
  to zTop; open sheet on the bed. check-wp8: sutured laceration 3 d and 5 d (both directions) sheet within 35 um of the
  surface; `CUT.front` 15 um deep at 3 d; incision 36 h bridge directly under the crust; open laceration 10 d front on
  the bed beside the wall (1.74 mm).
  Screens (tier 1, Layers H 0.75 and Epidermis H 0.16 on the -x exit face, along-arm): sutured 3 d = dark-red fibrin
  seam to the top, a beige 30 um bridge cap across the 20 um gap, label at the bridge; 10 d and 6 wk = bridge over the
  granulating seam (red; SCAR class only from maturity 0.5 at 90 d, unchanged). Open 3 d / 10 d / 6 wk (H 4 and wall
  H 0.75): clot plug over the rising granulation, the front on the granulation at the wall at 10 d, flush epithelialised
  red granulation at 6 wk. Incision 36 h (H 0.3): crust, bridge directly beneath, clot below - the textbook picture.
  Known, not changed: in the OPEN deep laceration the sheet also follows the steep U wall columns down to the
  granulation (1.7 mm at 10 d); a margin "epiboly" profile would be a scenario-level refinement.
- **QC-2 (INT-open b; core/glsl/zones.glsl.js).** `sd_sampleZones` now unrolls its 25-slot loop at generation time
  (constant `f.v[k]` indices and texels; slots with no enum / elevation channel skip those mixes, which were exact
  identities, so the GLSL is value-identical: GPU parity unchanged at <= 2.7e-6 mm). Under SwiftShader the dynamically
  indexed ZoneF array lived in memory; zone sampling per fragment was ~50 ms per active zone at tier 0. Same view
  (laceration main keyframe, H 9, tier 0, render scale 0.5, no magnifier): cut-laceration 355 -> 147 ms/frame,
  care-wash (3 zones) 235 -> 135, anatomy tour (Z0 only) 130 -> 115; tier-1 zoned close-ups (scale 0.75, 1280 x 800)
  2.1-6.5 s -> 1.0-2.0 s. Boot 14.8 s, section compile and program count unchanged. WP2-R12's per-vertex ZoneF subset
  remains the next step if more is needed.
- **QC-3 (INT-open f / WP2-9; core/pick.js).** In Glass mode the analytic shell is translucent: providers are offered
  the ray to the block's far side (`rayBox` exit) and any provider hit beats the shell, which stays the fallback; hits in
  the microtome's removed half are skipped. check-wp2 `--browser`: Glass-mode pick at VEIN0 returns `WP2 VEIN0` (was the
  shell). Outside Glass nothing changes. WP2-1 skin colour (dE 5.5) is not touched here.
- **QC-4 (INT-open g; ui/scalebar.js, ui/magnifier.js, ui/style.css).** `createScaleBar` takes `maxPx` (number or
  function, default 200); the magnifier passes `inset width - 8 - 72 px` (label room), clamped 24-200, and its label no
  longer wraps. At 390 x 844 (touch, DPR 2) the inset is 156 px and its bar + label end at 346 / 326 px inside the
  382 px frame edge (care-sunscreen "50 um", laceration "100 um"); desktop insets keep the 200 px bar.
- INT-open (c) bundle size, (d) tier-0 cell program and (e) weak macro signals are not addressed here.

## QC (2026-12-21): scenario findings closed by the scenario engineer (src/scenarios/**, tools/check-wp6|7|8.mjs)

Checks after the changes: `check-wp6` 3,122 (25 new, section 5c), `check-wp7` 4,530 (new caption-vs-gauge sweeps),
`check-wp8` 958 (37 new), `check-wp5` 2,409 (tour stops tagged `QC`), `parity.mjs` 123,709/123,709, `npx vite build`,
`smoke.mjs --quick` on the touched scenarios (see below). Screens at tier 1 (1280 x 800, quality high).

**Conditions.**
- **F1 / UX-3 (cond-ak-scc).** Invasion (bm, depthMm, nests, pearls, exoUm, ulcer) now starts at a new keyframe at
  year 7.5 ("The membrane gives way: tongues of tumour push down into the dermis.") and reaches the §4.2.5 year-8 values
  unchanged. The year-7 in-situ caption is never shown over bm < 1 or a non-zero invasion gauge (check-wp7 sweeps 1,602
  frames of both variants).
- **F2 / UX-3 (cond-melanoma).** Depth holds 0 (Tis) through a 6-month radial phase; keyframes are inserted at every
  live AJCC change (computed by bisection on the same tracks): month 6 microinvasion, 15.1 T1b, 18.0 T2a, 27.3 T3a,
  30.0 ulceration T3b, 33.1 T4b. All §4.2.6 captions and values at months 0/12/24/36 are unchanged; check-wp7 asserts
  that every staged caption equals the live `ajcc-t` gauge over 401 frames.
- **F6 (cond-psoriasis).** The two tagged cells are centred ON the radial face (y = -5, 1 um spawn box) so the cut
  face slices them; the race keyframe frames both at H 0.55 face-on (x = 1, d 0.1) and the treatment keyframes return
  to the plaque view. Two day counters (`race-Z0`, `race-Z1`) show each cell's progress. WP4: a halo / depthTest-off
  draw of kind 13 (as the Breslow probe) would make them read at a glance.
- **F23 (cond-psoriasis; SPEC §4.2.1 caption amended).** The race compares like with like: Weinstein & Van Scott 1965
  transit, 28 d normal vs 4 d plaque (diseases §0, §3.3, high). The caption reads "Same journey: 28 days in normal
  skin, 4 days in the plaque."; Z0 `epi.transitDays` 28 in this scenario. `anatomy.js epidermalTurnoverDays` (40 d,
  total turnover, hoath2003) is unchanged and still drives the tour's "about 40 days".
- **F13 (cond-ak-scc).** Background pigment 0.25 'lentigo' so the 0.3 mottling applies; the three lentigines at
  0.9-1.0. Still faint at block zoom: **WP2 request** below.
- **F22 (cond-ak-scc cryotherapy).** Blister 400 um at +1 d, 300 at +3 d, flat by +6 d under a serous crust
  (120 um at +6 d, shed by +17 d); keyframes at +4 d ("dries into a crust") and +7 d ("new epidermis grows in from the
  edges and follicles"); the §4.2.5 +21 d caption stays. A regrowing sheet needs a wound path; not drawn.
- **F25.** Naevus pigment held at 0.6 to age 40 (fading to the §4.2.6 0.3 by 50). Contact-dermatitis PIH stays at the
  §4.2.2 "faint" 0.15. Both still read weakly: **WP2 request** below.
- **UX-11 (cond-tinea).** From week 3 the camera frames the active edge where it crosses the block (r 15 mm at week 3,
  r 21 mm at week 6; steeper view, H 7-9). Note: the auditor's "the edge has left the block" is not so: at r 19 mm the
  ring still crosses the block diagonally (block distances 13.3-26.4 mm); it leaves at week 8.7 untreated.
- **UX-15.** On-model chips: `ak-2mm-line` ("2 mm: high-risk depth") and `mel-t-lines` ("Lines at 0.8, 1, 2 and 4 mm:
  AJCC T limits"), scenario-only label ids anchored on the lines (`makeFaceDepthLines().pointOn`) and highlighted while
  drawn; the `breslow` chip may show up to H 12 (the main view is H 9).

**Skin care.**
- **SC-09.** `SC_FACE_MAG(x)` = `face:-y:x=..:d=0.012`, face-on, H 0.06 for care-wash (x -0.6 / toggle +0.6) and winter
  (x 0.3); the top-down SC view is kept as a toggle option in winter ("From above"; a third button crowded the care-wash inset); pins moved.
- **SC-13.** care-retinoid main view `[0.5, -3, -0.5]`, default direction, H 5 (surface and radial face).
- **SC-14.** twenty-summers Z3 AK: erythema 0.35 x growth with LR-15 vessel coupling; a scenario-only `tw-ak` chip
  ("Actinic keratosis") highlighted from ~year 17. The adherent scale's rendering (rough, yellow-white plaques) is WP2.
- **SC-15.** Winter flakes `[[T_APPLY, 0.35], [+1 h, 0.08], [+24 h, 0.15], [T_END, 0]]` for every product; occlusive
  swelling 1.1 at +1 h, 1.05 at +24 h.
- **SC-16.** Summer keyframe at 1 June + 14 d (MMP 1); its inset on the papillary dermis (d 0.12, H 0.25); MMP-scissor
  boxes straddle the radial face (y -5.004..-4.996). Dropping collagen fibrils while `dermis.mmp` > 0 is **WP4**.
- **SC-18.** Both sunscreen films (and their `spf` leaf) wear off over 8 h after the last sun; kind 'none' after.
- **SC-19.** CPD gauge label "formed so far" during the exposure, "still unrepaired" after (% of the day's total);
  sunburn cells ramp from +6 h (skincare §3b "appear 8 h, peak 24 h").
- **SC-20.** care-wash micelle / steam emitters `from: 1`; care-retinoid gains a TEWL-proportional vapour emitter
  (its absolute allocation is SC-02, WP4).
- **UX-9.** `SPLIT_VIEW(d, H)` = the radial face across the Z1 | Z2 boundary (x = 0), face-on, H 0.4-1.0: the main view
  of care-wash's cellular keyframes (wash, dry, 30 min, 3 h, day 12), care-sunscreen's film keyframes, twenty-summers'
  summer and year 10; block views stay for set-up, day-5 irritation, +24 h redness, year 0/20. The magnifier keeps the
  cell close-up. Conditions keep their H 6-9 lesion views (the lesions are 5-8 mm macro objects) with cell insets.

**Cuts.**
- **CUT-02 (cut-incision; SPEC §4.3.2 amended).** The band zone no longer writes `dermis.scar` / `dermis.elastic`
  (zone fields shade the whole 1.2 mm dermal column); the 0.35 mm cleft's SCAR fill class is the scar (wounds §7 B).
  check-wp8 asserts SCAR only above 0.35 mm and no zone with `dermis.scar` > 0. **Core request:** a zone-level scar
  depth (e.g. honour `wound.depthMm` for `dermis.scar` inside a woundBand) would let a band show "scar 1" truthfully.
- **CUT-05.** Incision tensile = §4.3.2 points on the §2.8 curve (`REPAIR.tensilePairs`): 60 d 48 %, 90 d 70 % as the
  laceration.
- **CUT-06.** Open laceration: retraction relaxes (0.3 at 10 min, 0.1 at 1 h, 0 at 24 h) so the plug stays at the
  surface, and a 0.4 mm dark scab (`wound.crust`) covers it from 24 h to 14 d, shed by 21 d. The plane stays 'moist':
  the sheet runs on the bed under clot and scab, the textbook position (a 'dry' plane would mean desiccated dermis).
- **CUT-10.** Dry graze clot dries into the scab by 24 h (no red flecks after shedding); regen 0.95 at 14 d. **Core
  (task CUT-04 family):** the empty pit over healed dry epithelium is `epitheliumTop` (min(bedZ, zTop)).
- **CUT-11 (SPEC-ERRATA WP8-5 / WP8-R1 superseded).** The hypertrophic variant is ONE scar zone Z2: from 21 d it widens
  from the 1 mm line to the 3 mm original wound and rises as a cos^2 dome (1500 um at 6-12 wk, 1000 at 365 d), hairless
  across its width (hairs beside it kept), reliefDepth 0, gloss 0.45, erythema 0.7. No zone Z3.
- **CUT-12 (SPEC §4.3.1 amended).** Scratch weal `extraElevUm` 20 (15 at 1 h): with the dermal oedema the total is
  ~0.1 mm (was 186 um); 'dome' profile, feather 0.5.
- **CUT-13.** The scratch registers its crust as "Serous crust: dried plasma ... no blood was lost" (cut-shared
  `registerLabels` row `def`).
- **CUT-15.** PIH on the 0.6 mm line (zone Z2, 0.55 at 28 d) plus the faint 0.25 band halo.
- **CUT-18.** Sutured scar line erythema 0.6-0.7 from 5 to 21 d and a 40 um dermal rise at 21 d ('dome').
- **UX-17.** Every cut keyframe has a caption (incision 2 h / 10 d / 30 d, laceration, scratch, care-compare).

**Anatomy tour (SPEC §4.0 view column amended for stops 3, 4, 5, 6, 11, 12; check-wp5 accepts QC-tagged stops).**
Stop 3 `face:-y:x=0:d=0.75` H 1.8. Stop 4 `F03.mid` H 2.4, Glass, side-on to the lay plane from the radial side.
Stop 5 `F08.mid` H 0.6, no Glass, microtome y = -2.18 through the club, face-on to the cut. Stop 6 `F01.bulge` H 1.2,
microtome y = 0.5 through the arrector pili, face-on to the cut (goosebump state unchanged). Stop 11 the SC in section
(`face:-y:x=0.3:d=0.009`, H 0.05, face-on). Stop 12 face-on. Pins follow.

**Requests to other areas.**
- **WP2 (anatomy shading):** lentigo (F13), naevus (F25), PIH (F25, CUT-15) colours are too close to the tanned skin
  (#A9764F x 0.92 vs #B48765): a solar lentigo / junctional naevus should read >= dE 10 at the amounts used. Adherent
  scale (`scaleKind` 'adherent') as raised yellow-white plaques over the erythema (SC-14, F12).
- **WP4 (micro):** tagged-cell halo (F6); collagen fibril loss under `dermis.mmp` (SC-16).
- **WP5 (zone overlay, UX-7):** the zone-border contour is drawn down the cut faces through the whole block depth, so
  the incision's 0.15 mm scar band reads as two lines from the surface to the fat (screen: incision 365 d), the very
  full-thickness impression CUT-02 removed. Draw zone borders on the top surface only (or stop them at the zone's
  effective depth).
- Screens after the changes (tier 1): the open laceration has its dark scab over a surface-level plug at 1 d; the
  hypertrophic scar is one smooth red glossy dome; the incision scar is the 0.35 mm V only; melanoma / AK captions agree
  with the gauges; tour stops 3, 5, 6, 11 show their subjects (stop 6: the arrector pili in section with its chip).
  Still weak at block zoom, all WP2 colour: lentigines (F13), mole (F25), PIH (F25, CUT-15), the tinea ring's
  erythema at H 7 (UX-11), the AK patch's erythema under its whitening scale (SC-14), the dry graze's furrow pits at
  14 d (CUT-10 core part).

## QC (2026-12-21, round 2): core engineer (src/core/**, main.js, data/anatomy.js, palette.js, style.js, parity, smoke)

Findings A1, F4, CUT-01, CUT-04, CUT-14, A10, UX-1, UX-21 (all fixed; none rejected). No §2 value, FIELDS range or
PACK slot changed; one palette row added (`scarMatureSection`); `CONTRACT_VERSION` unchanged (the layer-stack change is
internal to `layerStackF` / `sd_layers`, whose signatures and LayerStack fields are unchanged).

- **QC-R2-1 (A1, critical; MEDICAL; core/relief.js, layers.js, glsl/layers.glsl.js, tools/parity.mjs).** Confirmed:
  dermBot = relief - 1.275 and everything above rode the full furrow relief, so the DEJ, the papillary/reticular border
  (0.225) and the dermis-fat border (1.275) all carried the 45-78 um surface V notches, and the §5.3.2 smoothstep left
  every papilla top flat for r < r0 - w. Now (supersedes the §5.3.3 pseudo-code line "dermBot = surfaceHeight - 1.275"
  and §5.3.2's profile; the §2 values are unchanged):
  (a) `zTop` is computed exactly as before (full relief; the surface does not change by one ulp of design).
  (b) `dejMid` follows only `dejRelief(x, y)`: a broad, round-bottomed trough under each furrow, 0.7 x the furrow depth
  and 2 x its width (primary 31.5 um deep, 100 um wide), profile (1 - (d/hw)^2)^2, primary and secondary families,
  analytic mean subtracted (mean 0). The viable epidermis absorbs `rel - relD`. I did not use the auditor's example
  (0.5 x depth, 3 x width): measured on 60,000 baseline points it leaves papilla tips under furrow nodes with < 5 um of
  viable epidermis (0-4.5 um minimum); 0.7 / 2 keeps it >= 20.6 um (0.06 % of the area < 25 um) and the epidermis
  <= 131 um at trough flanks beside nodes (0.33 % > 110 um), area means 75.0 / 57.0 um. A smooth guard (polynomial
  smooth-min, `MIN_VIABLE_UM` 15) bends the trough only in thin-epidermis / tall-rete states (inactive at baseline).
  (c) The papillary/reticular border is flat at dermBot + reticular (+ its share of dermal elevation / oedema); it bends
  smoothly down (`MIN_PAPILLARY_UM` 10 below the deepest rete) only where a furrow trough meets psoriasis-depth rete.
  dermBot is flat at -1.275 (the hypodermis meshes already drew it flat).
  (d) Papilla profile (with F4): r is a smooth-min (k = 0.35 a, 9 taps in a fixed order) distance for the dome shape, so
  rete bottoms have no Voronoi crease; low regularity uses S(u) = a u + (3 - 2a) u^2 + (a - 2) u^3 (u = r^2, a = 1.0556):
  a rounded paraboloid papilla tip (no plateau), round-bottomed rete. Tips stay exactly +A, rete reach -A, area mean
  offset 0 at every regularity (fitted).
  Parity: `deepFixed` now checks dermBot = -1.275 exactly; "papilla tips 55 +/- 1 um" became "offset exactly +A at
  every lattice centre" + "55 +/- 3 um below the surface on average"; "epidermis 75 um from the DEJ midline" is an area
  mean (+/- 0.5); "rete tips 95" became "offset reaches -A"; new: DEJ trough mean 0, borders flat at baseline, viable
  >= 18 um and epidermis <= 140 um everywhere at baseline, no DEJ cusps (second difference <= 0.5 um over 1 um steps;
  a furrow V gives ~5). GPU parity unchanged in tolerance (123,754/123,754).
  Screens (core-fix/before|after, tier 1): `dej-face` (H 0.5, face-on): the DEJ V spikes under every furrow and the
  notched pink/grey border are gone; a gently wavy DEJ with broad shallow dips under the furrows over a straight border.
  `dermbot-face` (H 0.8 at 1.25 mm): the V "drips" into the fat are gone (straight dermis-fat border).
- **QC-R2-2 (F4, major; MEDICAL; same files).** The wedge rete were (i) the shared smoothstep's lack of a dome and (ii)
  in a first attempt, the smooth-min distance narrowing every rete along the Voronoi edges into a point. The club
  shape (regularity -> 1) uses the NEAREST-centre distance: S = 0.8 smoothstep(r0 - 0.1, r0 + 0.1, r) + 0.2
  smoothstep(0, 0.9, r), r0 = 0.7116 fitted for mean 0: near-vertical walls (rete and papillae of near-constant width),
  a domed papilla apex (~25-30 um cap under the 25 um suprapapillary plate) and flat, round-cornered rete bottoms. The
  two shapes blend by smoothstep(0.3, 1, regularity), so the baseline (0.3) and lichenification (0.3) are the dome
  shape exactly and psoriasis week 8 (1.0) the club. Screen `pso-w8-deep` (H 0.6, -y face, x -2.6): columns of near-
  constant width with rounded bottoms and domed papillae, capillary loops in the papillae. Limits (not fixable in a
  height field): a truly bulbous club tip wider than its neck, and papillae narrower than the rete, cannot be drawn
  without overhangs / an asymmetric amplitude (the area-mean constraint fixes the papilla area at ~50 %); a plane that
  grazes a papilla tangentially still shows a tapered section, as real tangential cuts do.
- **QC-R2-3 (CUT-01, critical; core/wound.js + glsl/wound.glsl.js).** Confirmed (incision GRANULATION at 10, 30, 90 d).
  New single rule `woundIsScar(f)` / `sd_woundIsScar(f)`: collagen > 0 and (maturity >= 0.5 or (collagen >= 0.6 and
  granulation >= 0.999)), i.e. once the bed is filled and collagen is laid down the class is (immature) scar: incision
  from 10 d, sutured laceration ~2 wk, open laceration 21 d (requiring a full bed avoids an open wound's cavity jumping
  shut mid-fill). Colour immature -> mature still follows `maturity`. The section / surface / particle copies of the old
  rule live in WP2 / WP4 files: request R2-c below (WP2 has meanwhile started blending granulation toward scarImmature).
- **QC-R2-4 (CUT-04, critical; same files).** Confirmed: the open moist branch put the sheet at bedZ + 30 um, above zTop
  once the bed was full. `epitheliumTop` / `sd_woundEpiTop` now return min(zTop, bedZ + sheet) there; the GPU section
  (`sd_woundEpiTop` is shared) and probes show EPITHELIUM in the top 30 um of a full bed. Surface twin: request R2-d.
- **QC-R2-5 (CUT-14, minor; data/palette.js).** New Living row `scarMatureSection #F8F4EE` (cut face of a mature scar:
  glassy white, lighter than reticularDermis #F1E5DC); `scarMature` stays the surface colour. Shader use: request R2-e.
- **QC-R2-6 (A10, major; data/style.js, core/renderer.js).** Confirmed by measurement (default Block view, tier 1,
  median patches): skin top L61.8 a7.7 b13.5 (dE76 6.6 from #B79177), dermis faces L64-67 near-neutral, fat L64-65
  b27-31. Causes: three r160's AgX omits the AgX look and roughly halves mid-bright chroma; the faces were lit only by a
  0.4 blue fill from 45 deg. Fix: AgX with Filament's look (saturation 1.35, power 1) installed as three's
  CustomToneMapping (same AgX constants, look after the sigmoid; `STYLE.renderer.agxLook`), exposure 1.08, a low
  near-neutral camera-side fill (#FFF6EE, 3.0, dir -0.72, -0.68, 0.12) and a neutral hemisphere sky (0.35); key 2.2 ->
  1.85 so the top stays on target. After: skin top L64.8 a11.5 b18.9 (dE76 2.0; check-wp2 --browser swatch now passes,
  was the WP2-1 warning), dermis faces L69-78 cream (a6-8, b7-13), fat L76-77 b33-39 yellow, muscle L45 a46 b31 (brighter
  red-brown; its albedo is a design value). No albedo changed. Program count unchanged.
- **QC-R2-7 (UX-1, critical; core/camera.js, tools/smoke.mjs).** Confirmed (target y -5.317, true/claimed mm/px 31.8 at
  the minimum). three's zoom-to-cursor with screenSpacePanning re-places the target `newRadius` ahead of the camera,
  i.e. in the air in front of the face. `retarget()` (run on every zoom-in frame and by `zoomBy`) now also handles an
  AIR target: if the view ray meets tissue beyond it (bounded search, ~1.5 % of d per step + bisection), the target
  moves onto that hit, so dolly approaches the face and H / mmPerPx / the scale bar describe the plane under the screen
  centre. Measured: face-on wheel-in with the cursor at (832, 560): ratio picked/claimed 1.00 at every step (was 1.17 ->
  2.89, stalling); from the tour's stop-1 view: constant 1.69 = the foreshortening of the oblique face (was 1.48 ->
  31.8), reaching H 0.0126 mm on the face (y = -5.000). New smoke check: wheel-in towards the -y face with the cursor
  off-centre reaches H <= 0.05 mm and the picked mm/px matches the claimed within 20 % (face-on).
- **QC-R2-8 (UX-21, minor; core/camera.js, core/testapi.js).** An explicit time change (`time:set`: scrub, stop tick,
  [ / ] keys) now lifts the stops-clock hold of an earlier camera gesture and flies to the stop's pose; the 5 s user
  hold still governs automatic keyframe flights during Play. `__skin.setTime` goes through the bus like the timeline.
- **Checks (all green except boot time):** `parity.mjs --gl` 123,754/123,754; check-wp2 130 (+ `--browser` 151, 1 warning:
  boot), wp3 1,045, wp4 55, wp5 2,411, wp6 3,122, wp7 4,530, wp8 958; `npx vite build`; `smoke.mjs --quick --only
  anatomy-tour,cond-psoriasis,cut-incision,cut-laceration` 84/85 and `--touch` 67/69: the only failures are "boot <= 25 s
  under SwiftShader" (25.1-46 s, load average 7-8 from parallel agents). Isolation: the current tree with the OLD
  relief/layers code boots in 45-51 s vs 53-54 s with the new, so the regression since the integration's 14.8 s is
  mostly elsewhere; the larger sd_layers (DEJ trough + smooth-min taps) costs a few seconds of shader compile. LEAD:
  re-measure on a quiet machine. Programs 28 -> 28, no recompiles; selfTest 2.1e-6 mm.

### QC-R2 cross-area requests (WP2 / WP4 owners: please apply; all are small)

- **R2-a (WP2, A1; `anatomy/surface.js` l. ~84).** `dermBot` is now FLAT (-1.275, QC A1: no microrelief reaches the
  dermis-fat border), so `vSdaElev = sdaS.zTop - sdaS.dermBot - SDA_SKIN_TOTAL_MM` now also contains the furrow relief
  and `vSdaSlope + sdaRel` counts the furrow slope twice. Use `vSdaElev = sdaS.zTop - sd_surfaceHeight(sdaXY)` (identical
  to the old value: elevation above the baseline relief).
- **R2-b (WP2, A1; `anatomy/glsl/structures.glsl.js` `sda_live` / `sda_mapToLive` / `sda_toBaseZ`).** The live stack is
  now: `dermBot = -1.275` (flat), papillary/reticular border flat at `dermBot + ret` (bends down only under psoriasis-
  depth rete, `MIN_PAPILLARY_UM`), `dejMid = dermBot + ret + pap + elevDerm(+blis) + sd_dejRelief(xy)` (a broad, round-
  bottomed trough under each furrow, 0.7 x depth, 2 x width, mean 0), `zTop` unchanged (= old formula with the full
  relief). The JS twin `tube.js mapToLive` reads `layerStackF` and is already right; the GLSL mesh mapping still uses
  the baseline relief-following dermBot `m.y` as the live dermBot, so meshes (vessels, nerves, receptors, eccrine) ride
  the full surface furrows while sections and anchors do not (up to ~45-78 um at furrows/nodes). Fix: in `sda_live` set
  `l.dermBot = -SD_SKIN_TOTAL_MM` and `l.dejMid = -SD_SKIN_TOTAL_MM + ret + pap + (elevDerm + elevBlis) / 1000 +
  sd_dejRelief(c.xy)`, `l.zTop = (m.y + SD_SKIN_TOTAL_MM) + (ret + pap - SDA_DERMIS_MM) + (viable + sc + elev - 75) / 1000`
  (i.e. baseline surface + all thickening), keeping `s = (c.z - m.y) / SDA_DERMIS_MM` (fraction in the baseline column);
  `sda_toBaseZ` then inverts with the same column. `sd_dejRelief(vec2)` is new in LAYERS_GLSL (cheap: warp + 5 family
  profiles); JS `dejRelief(x, y)` in layers.js/relief.js.
- **R2-c (WP2 + WP4, CUT-01).** The SCAR fill-class rule changed and now lives in ONE place: JS `woundIsScar(f)`
  (core/wound.js), GLSL `bool sd_woundIsScar(ZoneF f)` (core/glsl/wound.glsl.js): `collagen > 0 && (maturity >= 0.5 ||
  (collagen >= 0.6 && granulation >= 0.999))`. Replace the three copies of the old `collagen > 0 && maturity >= 0.5`:
  `anatomy/glsl/section.glsl.js sda_woundFillS`, `anatomy/glsl/skin-light.glsl.js sda_surfaceZ`, `micro/particles.js`
  (l. ~154). Until then the core section/probe say SCAR (incision from ~10 d, sutured laceration ~2 wk, open laceration
  21 d) while the surface still draws granulation. Optional (CUT-01 colour): in `sda_woundColour` GRANULATION, blend
  toward `SDA_L_SCAR_IMMATURE` by `collagen x (1 - angiogenesis)` so the bed goes red -> pink before the class flips.
- **R2-d (WP2, CUT-04; `skin-light.glsl.js sda_surfaceZ`, open moist branch).** `top = bedZ + SD_EPI_SHEET_MM` can lie
  above zTop; core now uses `min(zTop, bedZ + sheet)` (`sd_woundEpiTop`), so a bed filled to the surface carries the
  sheet in its top 30 um and EPITHELIUM is the surface class there (it had shown raw granulation from 21 d to 90 d).
  Use `min(zTop, bedZ + SD_EPI_SHEET_MM)` and give EPITHELIUM priority over GRANULATION when covered.
- **R2-e (WP2, CUT-14; `structures.glsl.js LIVING_KEYS`, `section.glsl.js sda_woundColour` SCAR and the `dermis.scar`
  blend l. ~666).** New Living row `scarMatureSection #F8F4EE` (cut face of a mature scar: glassy white, lighter than
  reticular dermis #F1E5DC). In the SECTION use `mix(SDA_L_SCAR_IMMATURE, SDA_L_SCAR_MATURE_SECTION, maturity)` with the
  existing streaks (already parallel to the surface, p.z / 0.006); keep `scarMature` for the surface.

## QC (2026-12-21, round 2): WP3 pilo engineer (src/anatomy/pilo/**, tools/check-wp3.mjs)

Checks green after the changes: `node tools/check-wp3.mjs` 1045 Node checks (`--browser <build>` 1072), `node
tools/parity.mjs` (123,709/123,709), `npx vite build`, `tools/smoke.mjs --quick --only anatomy-tour,cond-folliculitis,care-wash`
(58/59; the one failure is the known SwiftShader boot time, 50 s on this loaded machine). No §2 value, contract field,
palette row or KIND changed.

- **QC-WP3-A6 (fixed; supersedes the shaft-curvature sentence of WP3-2).** Terminal shafts left at 25 deg and only
  flattened to a 3 deg floor (1.6-3.2 deg/mm), so every tip was the hair's highest point, 1.8-3.0 mm above the skin.
  §2.3 "shaft leaves surface at 25 deg then curves toward skin" and hair-pilosebaceous §2 "body hair lies close to the
  skin", "long arm hairs bend back to lie nearly flat". Reading (`hair-shaft.js shaftModel`, design inside the research
  ranges, no width or length change): emergence unchanged (25 deg over the top 60 um of the canal); the shaft then bends
  toward the skin at 6-8.5 deg/mm (per hair) until it runs level, and past that crest eases into a 3-6 deg downward
  droop (gravity; elevation and curvature continuous). A hair that reaches the skin rests on the baseline relief crests
  (max over +/- 0.2 mm along its run: a 45 um shaft bridges furrows) + its radius + 2 um, keeping its true arc length.
  Result: crest 0.62-0.89 mm above the skin 2.7-4.4 mm out, tips 0-0.64 mm, the two longest hairs (13.3, 13.8 mm) rest on
  the skin over their last 3.5-3.8 mm; vellus (1-2 mm) end 0.32-0.57 mm up. Goosebumps rotate the whole curved shaft
  (25 -> 60 deg at the orifice, unchanged). New checks: terminal crest 0.5-1.0 mm at 2-5 mm, distal half <= 0.9 mm, tip
  below the crest; vellus <= 0.6 mm.
  Known, unchanged (pre-existing, also before this change): above the skin a hair is lifted rigidly with the live surface
  at its ORIFICE, so where a zone raises the skin away from the orifice the hair can pass under the raised surface
  (psoriasis plaque edge 0.42 mm, AK/SCC and melanoma nodules 1.3-1.4 mm, folliculitis dome 0.2 mm; with this change also
  20-60 um at the resting tips of F10/F16 under oedema). A per-vertex drape on the live stack would fix it (GLSL
  `sd_layers` in the hair vertex shader + its JS twin); not done here.
- **QC-WP3-A11 (partly fixed, partly rejected; amends WP3-3).** The strand dipped up to 21 um below its bulge origin to
  pass under the gland (U-shaped sag). Now P1 lies level with the anchor and every Bezier control point is at or above it
  (convex hull: the strand never sags, rises monotonically, arrives at 35 deg, vellus 50 deg), passing beneath the gland
  centre (12-23 um terminal, 2-7 um vellus) and beside its lower half on the other flank (gland clearance >= 4 um).
  Terminal chord 25.7-30.1 deg (was 26.7-32.9), vellus 22-31 deg (insertions 0.165-0.21 mm, still papillary dermis).
  REJECTED: moving the anchor to "0.26 mm below the plateau" and a ~16 deg chord. The anchor must stay ON the bulge
  (§2.3 bulgeAlongAxisUm 450, acceptance 3), which is 0.258 mm below the orifice; the orifice sits at a furrow node
  58-80 um below the plateau (WP1a-9), and the muscle attaches to the follicle's outer (obtuse-side, lower) wall, another
  ~60 um down (ORS edge 70 um + CTS at 35 deg). The rise from the bulge sheath to a 0.11 mm papillary insertion is then
  ~0.27-0.29 mm, so even a perfectly straight 0.6 mm strand runs at asin(0.28/0.6) ~ 26-28 deg. The SPEC's 16 deg
  (§2.3 note, flagged low confidence in the SPEC's open items) measures both ends from one plane and ignores the
  follicle radius; reaching it would need a longer muscle (apmLengthMm is a §2 value) or an anchor off the bulge. Also
  REJECTED: routing the strand purely lateral (beside, not under) the gland: research §4 (high) and §2.10 put the gland
  "in the angle between follicle and APM"; the strand now does both (under the centre, beside the lower half).
- **QC-WP3-A16 (club fixed; vellus colour = cross-area request below).** `follicle.js`: CLUB priority 10 (> HAIR_SHAFT 9)
  and a second CLUB capsule over the lowest `DESIGN.clubUnpigmentedMm` 0.12 mm of a catagen / telogen shaft (vellus x0.6),
  at the true shaft radius, so a section through a resting follicle shows the white club (palette hairClub) under the
  brown shaft. The 3D shaft whitens the same 0.12 mm (`aHairClub` attribute, `uHairClub` = palette hairClub). New checks:
  capsule query on the axis gives `.club` inside / `.shaft` above for every in-block resting follicle; club vertices only
  on non-anagen roots; shader colour = palette.
- **QC-WP3 request (WP2 / section owner, A16 vellus):** a vellus shaft in section is drawn with `SDA_L_HAIR_MID` like a
  terminal one; it should use palette `hairVellus` #CDB195 (Living; H&E unchanged). The capsule already tells them apart
  by its true radius (vellus 10 um, terminal 22.5 um, §2.3; `follicle.js` registers HAIR_SHAFT at `shaftUm / 2`). Suggest:
  return the winning capsule radius from `sda_capsuleAt` (new `out float rad`), and in `sda_kindColour` HAIR_SHAFT use
  `sda_pal(SDA_L_HAIR_VELLUS, ...)` when `rad < 0.015` (add `hairVellus` to the section LIVING_KEYS if missing).
  Picking / labels need nothing (ids stay `Fxx.shaft`).

## QC (2026-12-21, round 2): WP5 UI engineer (index.html, src/ui/**, src/data/labels.js, tools/check-wp5.mjs)

Checks: `check-wp5` 2,411 Node (new checks for every helper below) and `--browser` 2,562 / 0 failed on the integrated
working tree; `parity.mjs` 123,709 / 123,709; `npx vite build`; `smoke.mjs --quick --only anatomy-tour, care-sunscreen,
care-wash, cut-scratch, cond-psoriasis` 89 passed, 1 failed = boot 26.6 s > 25 s on a loaded machine (load average
~5); rerun `--only anatomy-tour` 47 / 47, boot 18.5 s. Screenshots at tier 1 (1440 x 900 and 390 x 844 touch,
quality high). Nothing in §2, FIELDS, PACK, the palette, the camera or any scenario track changed. No new dependency.

- **UX-2 (critical, fixed; style.css).** Below 900 px the View panel (Glass, microtome, H&E, fat, rare, auto camera,
  magnifier, reduced motion, quality) is the last section of the bottom sheet: `#panel-left:not(.open){display:none}`
  outranked the media query. Touch targets stay 44 px (its two sliders included).
- **UX-6 (fixed; amends §5.19 "peek = timeline + mode tabs").** The peek sheet now opens with a two-line strip
  "Title · caption" (the info card itself, line-clamped), then the timeline and the mode tabs; `--sheet-peek` 196 px.
  Half / full read caption, timeline, tabs, gauges, variants, scenario list, View panel (`#panel-right` is
  `display: contents` on phones so its blocks interleave with the timeline).
- **UX-5 (fixed; index.html).** The right panel reads info card, gauges, variant choices, then the scenario list, so the
  gauges sit directly under the caption at 900 px; `#variant-controls` is its own block (same id).
- **UX-12 (fixed).** First visit: a dismissible coach chip ("Drag to turn · scroll to zoom · click a label"; touch:
  "pinch", "tap"), remembered in localStorage, gone after the first camera gesture; the Play button pulses three times.
  Automated browsers (navigator.webdriver: the gallery thumbnail, smoke, checks) never get it unless `?coach=1`. The
  one-item Anatomy scenario list is hidden (the card already says "Anatomy tour").
- **A9 (fixed).** While the palette is H&E, `#notice-he` reads exactly "H&E stain colours (not living colours)" under
  the true-scale notice, and `#magnifier-he` repeats it inside the inset (§2.11).
- **UX-4 (fixed).** Layers / Epidermis / Cell fly to a SECTION on the cut face the camera looks at (the face whose
  normal best matches the view direction; the microtome cap replaces the face it removed), face-on and a little from
  above, centred 0.30 mm / 45 um / 30 um below the live skin top, at the §1.3 H. Block and Surface stay WP1 presets
  (`__skin.preset()` is unchanged, so smoke's preset checks are not affected). The pressed preset is the one chosen
  (lit until the view drifts > x1.3 from its H) or Block when a view frames the whole block; a free zoom no longer
  lights an anatomy name. Layer-band face labels (epidermis, dermis, SC, DEJ, plexuses, fat, fascia, muscle) now slide
  onto whichever face (or cap) the camera sees at the same depth, so the section presets are labelled.
- **UX-22 (partly fixed; rest deferred).** Section presets and chip / index fly-tos aim the target so the point lands in
  the centre of the canvas area the panels, timeline and sheet leave free (`ui/viewrect.js`). The Block preset and tour
  stop 1 keep the §1.3 / §4.0 default view (H 20, target (0, 0, -2.5); smoke and check-wp5 assert it): fitting the
  block above the 56 px timeline needs a camera view offset (`camera.setViewOffset`) in WP1. LEAD: decide.
- **UX-13 (fixed).** On a phone a chip tap raises the sheet to half height; the fly-to now centres the structure in the
  canvas left above it, and hair chips fly to the hair's exit from the skin (`shaft@0.2`), not to mid-shaft in the air.
  A target on a cut face is slid along the view ray back onto the face, 0.1 um inside it (see WP4 note below).
- **UX-8 (fixed).** In a scenario's own view the lesson's labels (highlighted / §3.4) take the chips; context labels get
  none while two or more highlighted chips are on screen (the thumbnail still shows exactly the stop-1 highlights) and
  at most 3 otherwise (before: every label competed as soon as the highlights were only in the magnifier). Bare dots:
  at most 5 in the main view (the highest-ranked), none in the inset except highlighted labels.
- **UX-7 (fixed).** `#zone-overlay`: each named zone's border (the 0.5 contour of the same feathered mask the tissue
  uses, marching squares on the footprint) is drawn dashed on the skin top in its legend colour, with a tick down each
  visible cut face where a border crosses its rim (adjacent halves interleave their dashes), plus an orientation
  compass ("wrist <-> elbow", "thumb <-> little finger") along the base of each visible face, or the lowest depth of
  it on screen clear of the panels and the inset. Overlay lines only, clipped away from the magnifier inset, hidden
  below H 1.2 mm and when the camera is under the skin top.
  The legend (and the overlay) list only zones whose numbers differ from Z0 and from every zone authored before them
  (masked zones copy their parent, WP8-7; hair and the elevation-share leaves ignored): no "Scar" band 8 h after the
  laceration (it only carries the margin's inflammation then), "Scar" from when `dermis.scar` rises.
- **A8 (fixed in the overlay; one WP3 request).** An `interior` label is drawn on an opaque cut face / the microtome
  plane only where a capsule of its own structure (label -> capsule kinds table in ui/labels.js) crosses that plane,
  and the dot goes to that section point; otherwise ghost (highlighted) or hidden. Before, any anchor within 0.3 mm
  behind a face got a solid dot (bulge, palisade over plain dermis). Capsule ends are mapped to the live tissue with
  WP2's `mapToLive` (as the section draws them), so a weal or plaque does not shift the dot. The arrector pili is labelled at the arc-length
  middle of its `Fxx.apm` capsule chain (between bulge and insertion) outside goosebumps. A `cell` label exposed on a
  plane is drawn at its section point only if the section there shows its layer or structure (keratinocytes in their
  stratum, fibres and dermal cells in dermis outside vessels and capillary loops - WP2's `loopFrame` twin -, vessel
  cells in vessels, adipocytes in fat); else the next exposed instance is tried. WP3 request (optional): publish
  `Fxx.apm` at the muscle's mid-length; the overlay then needs no special case.
- **UX-20 (fixed; LABEL_DISPLAY in data/labels.js).** Lipid mortar and corneodesmosome dots sit at their own points of
  the same corneocyte (14 um and 9 um from the plate centre, in the 0.6 um gap under it), not on the corneocyte's dot.
- **F24 (b fixed, a deferred).** (b) "Parakeratosis" labels only corneocytes where `sc.parakeratosis > 0.1` (a
  `where` filter in LABEL_DISPLAY; no scenario change). (a) cond-ak-scc's progress clock has no `label` function, so it
  reads "0 s" / "Month 11"; that is scenario code: SCENARIOS owner, please add `label: (sec) => \`Year ${(sec / Y).toFixed(1)}\``.
- **UX-19 (fixed).** A search is one ranked list: name prefix, then a word of the name, then name / description
  substrings; Enter takes the first; choosing an entry closes the index on every screen and flies as a chip click
  does. A cell chosen while its bricks are not live (e.g. Melanocyte from the Block view, where the flight used to do
  nothing) flies to the radial face at the depth of its layer (or to a capillary loop), where its bricks stream in.
- **UX-14 (fixed).** Scale-bar box alpha 0.85, `#fov` and the TRUE SCALE badge in --text, timeline ticks 11 px, gauge
  end labels in --text-dim.
- **UX-23 (fixed).** Each timeline tick's hit area runs to the midpoints between its neighbours (the end ticks as far
  outward as inward; number and mark stay at the stop): at 390 px the 13 tour stops tile the whole 218 px track,
  17 x 44 px each (was 8-13 px with gaps), so a tap below the scrubber always lands on the nearest stop.
- **check-wp5 notes.** (1) Tour stops whose entry is preceded by a comment citing `QC` are checked for a resolvable view
  and display-only overrides, their §4.0 view deviation is a warning (the scenario engineer amended stops 3-6, 11, 12).
  (2) Scenario-local labels that are not §3 rows (`ak-2mm-line`, `mel-t-lines`, `tw-ak`) are warnings, not failures;
  LEAD: add them to §3.4 or keep them local. (3) The touch peek-height bound is 230 px (UX-6).
- **WP4 note (no change made there).** `micro/bricks.js` streams a target's own column only when the target is inside
  the block footprint; a target a rounding error outside a face (x = -5.000000000000001 after a camera offset) got no
  epidermis bricks at all. The UI now keeps face targets 0.1 um inside; a WP4-side clamp of T to [-5, 5] would make
  that robust for any caller.

## QC (2026-12-21, round 2): WP2 anatomy engineer (src/anatomy/** except pilo/**, tools/check-wp2.mjs)

Checks after the changes: `node tools/check-wp2.mjs` 130 Node checks (7 new), `--browser` 151 passed, 0 warnings (skin
swatch dE 4.1 after core's A10; Block frame 88 ms tier 0), `check-wp3` 1,045, `check-wp4` 55, `check-wp5` 2,409,
`parity.mjs` (Node) green, `npx vite build`, `tools/smoke.mjs --quick --only anatomy-tour,cond-contact-dermatitis,
cond-ak-scc,cut-laceration,cond-psoriasis,cond-melanoma,cut-care-compare` 114 passed, 1 failed: boot 48.5 s > 25 s at a
host load average of ~7 (several SwiftShader sessions running; 28 programs, no recompiles, tier-0 budgets met).
Screenshots at tier 1 (1280 x 800, quality high) before / after. No §2 value, FIELDS range, PACK slot or contract
field changed. New module `anatomy/vesicles.js` (pure JS twin).

**Test-rig note (applies to CUT-03, A7 and part of A5).** The anatomy and cuts audit drivers loaded the page with
`?debug=core`, which also draws core's debug fallback meshes (renderer.js `debug-core` group: a coarse displaced plane
and helper meshes). That plane lies over the skin: it is the "pale, half-transparent lid with the skin grid across the
open wound" of CUT-03 and the "light-tan blotches with stair-stepped, grid-aligned edges along every furrow" of A7 (it
pokes through the real surface wherever its chord lies above the furrow floor). Hiding the group (or loading without
`?debug=core`) removes both. **Core request:** let `?debug=core` only expose `ctx` and keep the fallback meshes for the
no-builder case (or a separate `?debug=core-mesh`), so audit screenshots show the app.

- **F3 (critical, fixed; LR-1).** `sda_mapToLive` mapped dermal structures onto `[dermBot, dejMid]` with dejMid
  including the blister share, so the plexus, loops and ducts were stretched up through the cleft; the section mapped
  every cleft pixel back into the upper dermis (vessel and duct profiles floating in the serous fluid). Now: the dermal
  column ends at `dejMid - (dej - dermTop)` (GLSL and the JS twin), the epidermal column starts at the lifted dejMid, and
  the section maps no structure into `LAYER.BLISTER`. New check: 4,800 dermis-mode capsule points under a 400 um
  elevBlister-1 disc map at or under the cleft floor (0 in the cleft), plus source guards on the GLSL.
- **R2-a / R2-b (core A1 requests, done).** `vSdaElev = zTop - sd_surfaceHeight(xy)`. The live mapping no longer
  re-derives the stack: each vertex carries its BASELINE interfaces (`tube.js mapMode`: core's baseline `layerStackF`,
  mode 1 `[dermBot, dejMid]`, mode 2 `[dejMid, zTop]`) and `sda_mapToLive` places it at the same fraction of the LIVE
  column from `sd_layers`, so the mapping is the identity at baseline whatever relief core uses. `sda_toBaseZ` inverts
  with `sda_baseDejMid` (= `-0.075 + sd_dejRelief(xy)` when core exports `dejRelief`, else the old relief-following
  value; chosen at build time). check-wp2's loop-apex check now asserts the §2.5 rule itself (apex 5-6 um under its own
  papilla tip; mean 60.3 um below the surface over 500 loops, 44.6-89.5 um at furrows / plateaus under A1).
- **R2-c / R2-d / R2-e (CUT-01 / CUT-04 / CUT-14, done).** `sd_woundIsScar(f)` replaces both WP2 copies of the scar
  rule; the open moist sheet sits at `min(zTop, bedZ + sheet)`; cut-face scar colour runs `scarImmature ->
  scarMatureSection` (surface keeps `scarMature`); granulation pales toward `scarImmature` with
  `collagen x (0.35 + 0.65 maturity)` (no angiogenesis slot packed). New EPITHELIUM surface colour: a thin sheet over
  granulation reads red, over a seam pink, paling with maturity (SPEC 21 d open "epithelialised, red").
- **CUT-03 (rejected as filed; see the rig note).** Without the debug plane the open laceration shows the dark-red clot
  plug in the trench at 1 h, the brim-full blood at 5 s and the red granulating base. The 21 d top (pale pink band) was
  the EPITHELIUM colour, now red over granulation (above).
- **A7 (fixed what is WP2's).** (1) blotches: the debug plane (rig note). (2) saw-tooth furrow rims: a regular grid
  chording an oblique V furrow; vertices now displace with the relief box-filtered over ~1 vertex spacing (`uSdaSpacingK`,
  patch spacing follows its cubic mapping) and the shading gradient uses the same step, so the shaded cusp sits where the
  geometry puts it (no parallax zigzag). Stair-stepping keyed to the per-triangle world footprint (gradient step, mosaic
  fade) now uses the plan-view footprint. (3) flat "terraced tile" plateaus and the regular rhombic net (UX-18) are the
  core relief profile: **core request** - rounded furrow shoulders, a few-um plateau dome and more low-frequency warp /
  segment jitter (SPEC §2.2 furrowWarpMm) in relief.js; WP2 shades whatever relief.js returns.
- **A5 (fixed the WP2 part).** INT-6 corneocyte outlines read from Layers zoom: a dark overlap line >= 1.8 px wide, a
  lifted free edge just inside it, +/-4 % tone per plate, off under thick scale and in ulcers. Preset re-targeting to a
  cut face is UX-4 (WP5 / core camera.js).
- **A4 (partly fixed; rest is WP4 / WP5).** WP2 parts: red cells in every lumen at cell zoom (7.8 um biconcave discs,
  random orientation, on a 6.2 um jittered lattice, 85 % kept: near the haematocrit by volume; straw plasma between;
  whole-blood colour at macro zoom) for arterioles, venules, the vein, capillaries,
  baskets and the analytic loops; reticular collagen bundles at 2x contrast on a lattice rotated off the face axes (no
  rectangles); elastic fibres (2 um, wavy; sparse fine oxytalan fibres in the papillary dermis) in Living colour only:
  H&E does not stain elastic fibres. The layer's cell mosaic no longer runs across a vessel lumen or gland (adipocyte
  outlines crossed the cutaneous vein). Cell-kind colouring on faces (melanocyte dendrites, Langerhans, mitoses, mast cells,
  macrophages) is drawn by WP4's `sdm_pathology` (in progress there: SC-11, A13); label resolution to an exposed
  instance is WP5's.
- **A14 (fixed).** The coil walk has a soft wall only at 0.88 rmax and a gentle outward push in its core: median outer
  extent 0.41 mm (0.37-0.43), was 0.35. New check: median 0.38-0.45 mm, every tubule inside the 0.45 mm envelope.
- **A15 (fixed).** Basket rings resampled to smooth arcs (3 x, tiers 1-2), 5-sided capillary tubes; plexus / vessel /
  coil tubes 6-8 (10-14 large) sides at tiers 1-2; loop template 8 sides, 10 + 14 segments (two round limbs joined by a
  smooth hairpin); nerve-plexus edges ending at a terminal node taper to 20 % instead of a flat stub.
- **SC-07 (fixed).** Melanin filter gain 1.3 per unit (was 0.5) with its green channel between red and green (tanning
  raises b* more than a*). IPD a grey-brown multiply (ipd 1: -20 %). Block view, same build: +8 d vs +42 d dL* -3.7,
  da* +0.5, db* +1.6 (published dL* -3 to -5 at day 7-10 after ~2 MED; was dE 1.4); 15 min vs 0: dL* -1.4, dE 1.5 (was
  0.3). care-retinoid's melanin 0.75 lightens by the same rule.
- **SC-10 (fixed the shading; scenario part requested).** Fine scale over erythema > 0.1 drops to ~1/3 cover, and fine
  scale / flakes re-apply the erythema filter in proportion to their cover (thin translucent scale shows the inflamed
  base). Surface view: care-wash day 5 soap half vs syndet half a* +3.3 (was -0.1); care-retinoid week 2 vs day 0
  a* +2.8 (was -1.8). **Scenario request (care-wash):** couple `vessels.lumen` / `plexusDilation` to erythema at the
  LR-15 ratio (0.25 -> about 1.21 / 1.18).
- **CUT-09 (fixed).** The exposed bed of a shallow abrasion (SC to papillary dermis) takes the erythema filter at 1.8 x
  (thin cover over the dilated loops); flakes no longer whiten the red line. The scratch at 10 s reads as a red line.
- **CUT-08 (fixed).** An open cut deeper than 0.3 mm fills with welling blood from the floor (flat level, brim-full near
  bleed 0.87, in the surface and the cut faces: WP2-local surface class `SDA_FILL_BLOOD`; core's fill classes and
  probe unchanged), spilling up to ~0.4 mm past the rims as bleed nears 1; a fine cut (half width <= 0.15 mm) beads at the
  surface (one bead per ~0.4 mm); a shallow bed shows pinpoint droplets over a quarter of its cut loops with a thin ooze
  and a translucent early clot (droplets under half the papilla spacing, so never clipped by the lattice).
- **CUT-16 (fixed).** Pus collects in pockets (~0.1-0.3 mm) and as slough on clot / granulation / desiccated tops, never
  on the cavity class.
- **F5 (fixed).** Plaque colour reaches the rim before the scale (salmon border); loose micaceous flakes on a rotated
  two-level field with fractured rims cover ~40 %, salmon in the cracks; flake edges catch the light; the skin-line
  relief fades under thick scale. Week 9 top-down: salmon plaque with white flakes, no tiling.
- **F21 (fixed).** Scale lamellae follow the furrows only within ~40 um above the compact SC, then lie flat.
- **F8 (fixed).** Naevus = discrete round nests: junctional nests (~50 um) on a 0.11 mm lattice on the DEJ, dermal nests
  on a 3D lattice whose spacing grows (0.08 -> 0.13 mm) and radius shrinks (30 -> 14 um) with depth inside a symmetric
  wedge; cells drawn inside (14 um epithelioid, pigmented, to 8 um paler spindle cells with `maturation`); a faint mean
  tint at macro zoom. WP4's own nest overlay now shows only inside WP2's nests (below).
- **F14 (fixed).** SCC = separate nests and tongues (~0.1-0.5 mm field, tongues hanging from the epidermis, ragged
  front thinning at the depth limit) in a stroma with a lymphocyte rim; H&E nests purpler than the collagen. Pearls:
  100-300 um laminated whorls only at centres of large nests (0.45 mm lattice). Inside an SCC / naevus envelope WP4's
  `sdm_pathology` overlay is weighted by WP2's nest coverage, which removes the uniform field of 20-40 um "cookie"
  pearls from the stroma. **WP4 request:** drop the per-nest pearl whorl (r > 24 um) for SCC; WP2 draws the pearls.
- **F10 (fixed in WP2; scenario part requested).** Each surface vesicle is carved as an intraspinous cavity (floor:
  basal + one spinous row; roof: granular layer + SC; thin strands) with no mosaic cells inside. The cavity cannot exceed
  the 57 um viable epidermis because sd_layers has no vesicle dome (WP2-R8). JS twin `anatomy/vesicles.js`
  (`vesicleSites`, `vesiclesOnPlane`). **Scenario request:** aim the 72 h view / magnifier at a face a vesicle crosses
  (at 72 h: `face:-y:x=-4.1`, chord 0.94 mm). **WP4:** spawn no cells inside a vesicle (rule above).
- **F20 (fixed).** Keep / size of a vesicle are read at the site centre (one zone sample per candidate within reach) and
  the early-out tests whether any zone carries vesicles, so no dome is cut by a straight seam.
- **F15 (fixed).** Over 0.6 x ulcer x radius of a tumour (the section's ulcer rule): no skin lines or plates, a moist
  red-brown eroded base with dark haemorrhagic crust patches, glossy. The Breslow probe top at the ulcer base is the
  scenario's `props.breslow.topZ` (**scenario request**).
- **F12 (fixed the shading; scenario part requested).** Adherent AK scale: gritty, opaque yellow-white plaques (~50 %
  cover) with a crisp edge at scale 0.32 on the pink base. **Scenario request:** erythema 0.5 at year 2 rising to
  0.65 by year 7 (Bowen's "red scaly plaque"); Z1 feather 0.3 -> 0.1 from year 5.
- **F17 (fixed).** reliefDepth > 1 widens and darkens the furrow shading, makes the sheen duller, and draws a few
  excoriations (thin crusted tracks, 0.5-1.3 mm, density with reliefDepth); PIH colour is now a clearly darker brown.
- **F18 (fixed the shading; scenario part requested).** Fine scale has a crisp margin (cover starts at scale ~0.1) and,
  over the inflamed edge, shows its redness (SC-10 rule): the ring reads pink-scaly. **Scenario request:** ring feather
  0.8 -> 0.4 and a faint lighter / brown cleared centre.
- **F25 / F13 / CUT-15 (scenario requests to WP2, done).** PIH = mix(basal band, eumelanin, 0.4) and solar lentigo =
  mix(basal band, eumelanin, 0.3): clearly darker than the tanned albedo (the basal-band colour alone was within ~5 dE).
- **QC-WP3 A16 request (done).** `sda_capsuleAt` returns the winning radius; HAIR_SHAFT sections under 15 um radius use
  `hairVellus` (Living).
- **UX-18.** As A7 (3): core relief request.

## QC (2026-12-21, round 2): WP4 micro engineer (src/micro/**, tools/check-wp4.mjs)

Checks after the changes: `node tools/check-wp4.mjs` 55 (8 new) + `--browser`, `parity.mjs` (Node) 123,709, `check-wp6`
3,122, `check-wp7` 4,530, `check-wp8` 958, `npx vite build`; before / after screenshots at tier 1 (1280 x 800, quality
high) of every finding's view. No §2 value, FIELDS range, PACK slot or palette row changed.

- **SC-01 (fixed, critical).** Two faults. (a) Edge curl was a LOCAL z offset (`pos.z += curl r^2 9`) passed through the
  instance rotation / shear and multiplied by the drape span ratio, which exploded where the SC span collapses (pore
  funnels): curl is now a world-space rim lift after draping, `min(4 um, 3 um x r^2 x curl)`, flakes `<= 4.8 um`, total
  `<= 6 um` (JS twin `cells.glsl.js corneocyteLiftUm`, asserted); the span ratio uses spans clamped to >= 1 um and to
  [0.25, 4]. (b) The "shards" persisted because plates poked through WP2's surface MESH (its chords sag below the true
  zTop over crests and funnel rims) and became visible once dry scale whitened them: the surface guard now runs on every
  plate (not only bent ones) with a 1.2 um margin under zTop outside Glass (the top row is hidden by the opaque surface
  there anyway; INT-6 draws its outlines), and plates whose stratum slopes > 50 deg or thins below 3 um are not drawn.
  care-wash 10 min and winter day 14 now show the skin surface with lifted flakes only.
- **SC-02 (fixed, critical).** `allocateParticles`: every declared particle kind gets B / kinds; within a kind
  `n_i = floor(B_k x rate_i / max(sum, ref x emitters))`, ref = 3 for water vapour (TEWL 18), 0 (relative) otherwise. So
  baseline TEWL draws a third of the vapour share, petrolatum (0.16) ~1 %, TEWL 18 all of it, in time order, and
  micelles / lamellar release no longer squeeze it. Under an occlusive film the held-back vapour (baseline minus
  escaping) is drawn rising and falling back INSIDE the film (SPEC "vapour bounces back").
- **SC-03 (fixed).** When a viewport's target lies on a cut face (block side or microtome cap) and it looks within 30 deg
  of the face normal (`particles.js viewFace`), the symbolic markers are spawned on the face line and drawn a hair in
  front of the section (exempt from that face's clip plane), so photon tracks, stop flashes, lamellar release, humectant
  and MMP markers read over the section. Stop depths are exponential within each band (Beer-Lambert), a stop shows as a
  short white flash, UVB is a saturated deep violet and UVA a pale lavender (same palette rows). Lamellar-body release
  now rises from the upper granular layer into the lower SC.
- **SC-04 (fixed).** CPD marks (section and 3D) weighted `cpd x mix(1, 0.2, depth fraction) x (1 - 0.5 x cap cover)`
  and drawn as short bent dashes (chevrons ~1.5 um, symbolic), so basal nuclei under caps carry the fewest.
- **SC-05 (fixed in 3D; section needs a slot).** `state.props.melanocyteCpd` is packed into WP4's zone texture
  (`@props.melanocyteCpd`); melanocyte nuclei carry the light-made CPDs (depth-weighted) plus the unattenuated "dark" part
  `melanocyteCpd - epi.cpd`. **Core request:** a FIELDS leaf `epi.cpdMelanocyte` (scenario writes it instead of the prop)
  packed in v24.z; `sdm_pathology` already reads it when `ZONEF_MACROS['epi.cpdMelanocyte']` exists.
  **Scenario request:** +3 h keyframe magnifier on `brick:melanocyte` (H ~0.05) and highlight it.
- **SC-06 (fixed).** Sunburn cell on the cut face: body shrunk to ~60 % in the cut plane, hot-pink eosinophilic
  cytoplasm (scarImmature x rose / H&E muscle-eosin), a ~3 um near-black pyknotic nucleus and a pale retraction halo.
- **SC-08 (partly).** Section: the outer 5 SC rows turn pale / translucent with `sc.swelling - 1` (water). The true
  thickening needs the core stack: **core request:** `zTop` += (swelling - 1) x thickness of the outer 5 layers (soap /
  soak +50-100 % while wet, humectant +20-25 %; skincare research); WP4's rows follow the live span automatically. The
  3D clamp stays 1.3 until then (a thicker plate in an unchanged pitch only overlaps its neighbours). `sc.waterOuter` is
  not packed (section cannot read it).
- **SC-11 (partly).** Section: every basal melanocyte is a pale clear cell with 4 thin pigmented dendrites (~2 cells
  long) along the basal row into the first spinous row. Their length / the x1.2 body follow `epi.dendricity` only once
  it is packed: **core request:** `epi.dendricity` in v24.w (`sdm_pathology` reads it when the macro exists). 3D arms
  already scale with it.
- **SC-12 (partly).** Papillary dermis now shows fine wavy collagen fibrils whose density follows `dermis.collagen`
  (photoaged 0.6 vs month 12 0.95); solar elastosis reads from ~0.3. "New collagen" tint / active spindles need
  `dermis.fibroActivity` in the section (**core request**, not packed). **Scenario request:** `dermis.grenzUm` for the
  photoaged start; hide the collagen-formation gauge for the young start.
- **SC-17 (fixed in photons; formula changed).** The zone SPF is already the effective SPF of the film as applied (its
  unevenness is in it), so photons are only redistributed: `T_local = T x clamp(mean film / local film, 1/3, 3)` (ridges
  ~2-3 x, pooled furrows less; SPEC "x2 under ridges"). The suggested `T^(local/mean)` was not used: with ridges at 20 %
  of the mean film it raises the zone mean several-fold above 1/SPF. **WP2 request:** mirror it in the erythema / CPD macro shading through the film relief term.
- **A2 (fixed).** In Glass, dermal and fat bricks stream only when a view is cell-sized (H <= 0.2 mm,
  `GLASS_DERMAL_MAX_H`): at H 0.6-1.4 the follicle, bulb, glands and coil are no longer buried in a cube of cells.
  Adipocytes as foam: not changed (only visible at H <= 0.2 in Glass).
- **A13 (fixed; width rejected).** Keratohyalin granules (0.8-1.3 um, basophilic: H&E nuclei purple, living grey-brown)
  in granular cells, corneodesmosome rivets (0.5-0.8 um) at the SC plate boundaries, fewer in the outer 3 rows. The
  granular width finding is not reproduced: the SG lattice spacing is 23.8 um and section chords along y = -5 / -2.3 /
  1.7 average 22.0 um (median 23.4, 271 cells), as expected for 25 um cells cut at random.
- **F7 (fixed at cell scale).** Melanoma (`tumour.kind` melanoma) at <= ~3 um/px: junctional atypical melanocytes in ~half
  of the basal sites over the lesion (lentiginous), pagetoid cells as round atypical cells with halo, big vesicular
  nucleus and red nucleolus, and the invasive component (same envelope as WP2: central 0.6 radius, Breslow depth) as
  nests and single cells that become a solid sheet without maturation from ~1 mm; variable melanin per cell; mitotic
  figures at `tumour.mitoses`; no collagen bundles drawn over the sheet. **WP2 request:** fade the fbm pigment
  camouflage of `sda_tumour` melanoma below ~3 um/px (the cells carry the pigment there).
- **F9 (fixed).** Spongiosis widens the intercellular gap by 1.5 um x spongiosis per side (2-3 um at 0.6-0.9) with
  stretched desmosomal bridges across it; cells keep size and nuclei (3D shrink 0.15 x sp). Intraepidermal lymphocytes
  need `epi.lymphoExo` in the section (not packed).
- **F11 (deferred).** The pustule / perifollicular neutrophils exist as 3D cells but the section cannot place them:
  `follicle.pustule` and `dermis.infiltrate.neut` are not packed and the follicle frame lives in WP3. **Requests:** core
  pack slots for both; scenario: 48 h magnifier on the pustule cavity; WP3: a `sda_`/`sdp_` canal-lumen test WP4 can call.
- **F16 (fixed).** Munro microabscesses are 50 um mounds of ~15 neutrophils at successive depth tiers (0.25-0.85 of the
  SC) in both twins. At the scenario's 20 clusters/mm2 a section cuts ~1 per mm (physical; the lattice is not biased).
  **Scenario request:** anchor the `munro` label to a cluster inside the SC.
- **F19 (fixed).** Spores rest ON the corneocyte surface (world offset), so the opaque surface no longer hides them;
  hyphae branch (~45 deg side branch on 60 % of segments) in the section and in 3D. Germ tubes: not modelled.
- **CUT-07 (WP4 part done; WP2 call needed).** New `vec4 sdm_woundCells(vec3 p, int fill, ZoneF f)` (premultiplied): CLOT
  = 7.5 um biconcave RBCs, platelets, fibrin threads, lobed neutrophils by the infiltrate; GRANULATION = capillary loops
  ~60 um apart with RBCs, plump spindle fibroblasts, macrophages; SCAR = parallel bundles with flat nuclei; EPITHELIUM =
  flattened keratinocyte rows. **WP2 request:** in `sda_section`'s wound branch, after `sda_woundColour`:
  `vec4 wc = sdm_woundCells(p, fill, f); o.col = o.col * (1.0 - wc.a) + wc.rgb;`.
- **CUT-17 (fixed).** Migrating keratinocytes ride the epithelial front plane (`sd_woundEpiTop`: bed / under the dry
  layer / under the crust), flattened (12 x 3.6 um), hidden outside the wound and once covered.
- **UX-16 (partly).** Symbolic markers are not drawn in the main view above H 3 mm (the cell-scale magnifier keeps them).
  **WP5 request:** a small persistent key "◆ symbols (UV, water vapour, ...) not to scale" next to the true-scale notice
  while particles are active. The two orange care-wash patches were not investigated (no particle kind is orange; likely the zone legend chips).
- **Cross-area requests applied:** R2-c (particles use `sd_woundIsScar`), F6 (a tagged cell on a side face is drawn just
  in front of it, unclipped), F14 (per-nest SCC pearl whorl dropped; WP2 draws pearls), WP5 note (brick admission clamps
  the target into the footprint). Not applied: SC-16 collagen loss under `dermis.mmp` in the section (not packed; 3D
  already applies it), F10 no 3D cells inside WP2's vesicles (needs a GLSL twin of `anatomy/vesicles.js` in core chunks).

## FF

Skin-care and condition scenario signals (care-*.js, cond-ak-scc.js, micro particles / CPD / flakes). Before/after
shots under the session scratchpad `ffcare/{before,a1,a2}`.

- **FF-1 (care-winter-moisturize flakes).** From above (magnifier "From above", any top-down cell view) the lifted
  flakes drew as white ribbons and rings across the field: the corneocyte lift was RADIAL (r^2 rim curl on every top
  plate, plus a centre lift of rows 0-3), so the opaque surface cut each plate leaving only its rim, and the 1.2 um
  guard margin cut it again. Now (micro/glsl/cells.glsl.js + JS twin `corneocyteLiftUm`, check-wp4 cap test kept):
  both lifts are HINGED and one-sided. A flake is a clump of 1-3 neighbouring OUTERMOST corneocytes (noise ~50 um,
  cover ~0.9 x sc.flakes) sharing one hinge direction; each plate rests on the surface along its hinge edge (centre
  0.85 um above zTop) and its free edge rises by min(4.4, 12.5 x flakes) um: a whole true-size 38 um x ~1 um plate
  with one raised edge, anchored. Deeper rows no longer lift. Edge curl (non-flake outermost plates) is tw^2 x 3 um
  at the free edge only. The fragment guard cuts a lifted edge at zTop + its own lift (no 1.2 um margin), and is lifted
  clear of flake plates (a furrow under the flat fan punched holes in them). Plate top <= 5.8 um above zTop.
- **FF-2 (UV rays).** UVB is magenta-violet #B42AD8, UVA sky blue #2B9FEF (design colours; one source
  `care-shared.js UV_COLOURS` for the renderer and the key). The SPEC §4.1.3 words "violet UVB / lavender UVA" were
  two violets that read as one colour; the hue split is deliberate. Key rows (`state.props.legend`, rendered under the
  zone legend by ui/infocard.js) while the sun is on: "UVB ray: stopped mostly in the epidermis", "UVA ray: about half
  reach the dermis". Depths checked against §2.8: UVB 90 % in the epidermis (15 % of the rest at the basal layer),
  10 % upper papillary dermis; UVA 45 % into the dermis, now stopped within the PAPILLARY dermis (DEJ .. papBot, §4.1.3
  "UVA reaches papillary dermis"); they were drawn to 80 um below papBot, under the superficial plexus.
- **FF-3 (CPD marks).** On a section the 3D kinks (thin 3D lines) were sliced to rare 1-px dots. Now drawn in the cut
  plane (`sdm_kinksFace`, pathology.glsl.js): bent dashes on a grid of pitch clamp(14 x aa, 1.6, 3.2) um (>= ~10 px,
  symbolic), >= 1.5 px wide, a dark rim, probability 0.95 x cpd x (1 .. 0.2 from surface to DEJ) x melanin-cap shading.
  At +3 h (field 80 um) upper spinous nuclei carry 3-6 marks, basal nuclei 0-1; the sunscreen halves (cpd 0.03 / 0.09)
  show almost none. The melanocyte-only "dark CPD" (`state.props.melanocyteCpd`) reaches only the 3D cells (micro zone
  texture), which the cut face hides; the section shader has no slot for it (a core pack slot would be needed), so it is
  invisible. The +3 h caption (SPEC §4.1.3 "Melanocytes keep making DNA damage for hours after the sun is gone.") is
  replaced by what the section shows: "Hours later almost all the DNA damage is still unrepaired, most in the upper
  layers." (highlight `cpd` only; check-wp6 expectation updated). **Core request:** pack `props.melanocyteCpd` (or a leaf
  `epi.cpdMelanocyte`, which pathology.glsl.js already reads through `optM`) to restore the SPEC caption.
- **FF-4 (care-wash swelling).** The swelling is now a real thickness change: per zone `sc.thicknessUm = 16 x (1.05 x
  sc.swelling + 0.075)` um (corneocyteThicknessUm 1.05, pitch 1.125; the lipid gap does not swell), `sc.layers` kept at
  16: soap 1.8 -> 31.4 um, syndet 1.2 -> 21.4 um, over-dried 0.9 -> 16.3 um, baseline 18 um (macro-anatomy: SC swells
  2-3x when hydrated). Both twins already carry thicknessUm (parity unchanged). WP4 corneocyte plates apply only the part
  of sc.swelling the row height does not already express (`swEff`), so plates do not double.
- **FF-5 (care-wash pH chips).** The two 1.2 x 0.8 mm indicator chips keep their universal-indicator colours and now each
  carry a highlighted chip label "pH strip: <pH, 0.1>" (band macro, H >= 2 mm), re-registered only when the shown
  value changes; the research (skincare §1 "A pH chip at the surface shifts ...") asks for the strip.
- **FF-6 (labels vs magnifier controls).** `magnifier-reopen` ("Show magnifier") is a label obstacle like the inset,
  its toggle, badge, close button and scale bar (ui/labels.js OBSTACLE_IDS). Probe shots at the wash 30 s cell views
  (closed and open inset): no chip intersects a magnifier control.
- **FF-7 (cond-ak-scc 2 mm line).** The pale line across the fat face at t ~ 0.45 was the 2 mm high-risk reference
  (`makeFaceDepthLines([2])` on the cut face), drawn whenever the cut was on but labelled only once invasion began. It
  is now drawn only from the carcinoma stage (tumour.kind 'scc', year 7) and always with its "2 mm: high-risk depth" chip.
- **FF-8 (macro signals, measured).** Median-colour CIE76 dE on 1280 x 800 top views (H 12 mm, tier 2):
  sunscreen no-reapply 48 h, left vs right half 6.5 (a* 13.3 -> 19.5); AK year 2, patch vs surround 9.7; tinea week 6,
  ring vs cleared centre 6.1, ring vs outside 9.0, centre vs outside 3.4 (week 3, ring vs outside 9.5). Not changed.
  Retinoid: day 0 vs week 2.4 dE 4.6, week 4.9 dE 1.4 (erythema 0.3 -> fading per the SPEC; the fine scale is drawn as a
  thin glaze over pink, QC SC-10). The §4.1.5 "flaky ... surface scale lifts" now also sets `sc.flakes` 0 -> 0.15
  (week 2) -> 0 (week 6): pale lifted edges at the skin-line polygons; the median colour is unchanged.

Hair / pilosebaceous unit and framing (anatomy-tour.js stops 5-6, core/camera.js). Shots under the session scratchpad
`ffhair/{before,after2,after3}`.

- **FF-H1 (tour stop 5, resting follicle).** The old cut (y = -2.18 through F08) put F08's club centre 3 um on the
  REMOVED side, so both labels fell back to a buried instance near the surface (hollow pins), and F08's |a_y| 0.30 gave
  an oblique oval with no recognisable club. The microtome is axis-aligned and every follicle slants along its lay
  direction, so no plane holds a whole axis: the stop now picks, from the seeded layout, the terminal telogen follicle
  with the smallest axis y component that lies >= 0.5 mm inside the side faces (F15, |a_y| 0.18;
  `restingSection()`, exported as `TOUR_RESTING`) and cuts y 20 um along its axis below the club centre (pos -0.475,
  club centre kept, 4 um off the plane). The section shows the sac in near-longitudinal section, the pale club with
  its unpigmented shaft tail, the epithelial germ below it and the papilla ball at the base (~0.46 mm deep), no bulb,
  no IRS; both chips sit on the club with solid pins. H 0.6 -> 0.7 to keep the epidermis in frame. No anagen follicle
  crosses this plane anywhere near F15 (nearest, F21, lies wholly in the removed half), so no side-by-side comparison.
- **FF-H2 (tour stop 6, goosebumps) verified, not changed.** Frozen at apm 1 the erect hairs and the papule bump around
  F01's orifice show. The arrector pili in the cut is only a ~0.15 mm stub at its bulge origin on the obtuse side: the
  strand turns 20 deg off the lay plane and rises 0.1 mm in y, so any y plane holds 3-4 of its 13 stations (best of
  all 20 terminal follicles: 38 %, and then the bulge is not cut). Also, the section shader draws follicle / APM
  capsules at REST: in a cut the follicle does not tilt and the muscle does not shorten while the hair above does.
  **Requests (WP2 / core):** pose the follicle-owned capsules in the section (inverse-rotate the sample point about the
  orifice by theta, as sdp_posePoint does for the meshes; APM by its rigid weight), and/or an oblique (lay-plane)
  microtome, so stop 6 can show the whole strand from bulge to papillary dermis.
- **FF-H3 (Block framing, desktop).** At 1280 x 800 the block's near bottom corner projected ~90 px below the timeline's
  top edge (bbox 185-829 px), hiding its contact shadow. A resolved view that IS the Block view (default target,
  direction and H; stop 1, the Block preset, any keyframe with that view) now gets its target slid along screen-up so
  the projected block outline is centred between the top bar and the timeline (ui/viewrect.js `visibleRect`, desktop
  only): 1280 x 800 block 82-698 px (timeline at 736), 1440 x 900 95-788 (timeline at 836). H stays 20 mm (LR-11,
  smoke), so the scale bar and "Field 20 mm" are unchanged; the hairs above the block now run under the top bar. Refitted
  on resize while the camera still holds it. Phone layouts (max-width 899 px) keep LR-11 exactly (390 x 844 and
  844 x 390 shots identical before/after; the 844 x 390 block still sits mostly behind the peek sheet, pre-existing).

Cell-scale anatomy (src/micro/**, tour stops 10 / 12, core/testapi.js preset). Shots under the session scratchpad
`ff-cell/{before,after1}`.

- **FF-C1 (tour stop 12, dermis cells).** The -y face cannot show the lesson: the 69 um macrophage lattice
  (`LAT3.MAC_*`, 3,000 /mm^3) never puts a cell centre within 8 um of x or y = +/-5, so no block side face cuts a
  macrophage, and the face drew only WP2's weave (concentric seam lines, noise elastic squiggles) under pale bundle
  discs. Stop 12 is now an x-microtome section (pos 0.0217, target (0.0217, 3.5595, -0.278), H 0.12, camera from -x a
  little above), chosen on the seeded lattices so one field holds a macrophage cut through its nucleus, a mast cell
  beside an arteriole, a fibroblast cut along its spindle and nucleus, collagen bundles cut along / obliquely / across,
  and an elastic fibre, with no WP2 structure over any of them. `sdm_pathology` now draws at cell zoom (>= 4-9 px per
  12 um): the exact slices of WP4's 3D mast cells (12 um, central round nucleus 0.45 r, cytoplasm packed with ~0.6-0.9 um
  dark granules, fewer with `dermis.mastDegran` when packed) and macrophages (20 um, +/-17 % ruffled outline, eccentric
  reniform nucleus, vacuoles, lysosomes, a few phagosomes) from the same lattices, sizes, orientation and centre clamp
  as `immune-cells.js`; the fibroblast mosaic spindle redrawn opaque; reticular ground substance between the bundles
  (reticularDermis/papillaryDermis mix, slightly darker) that replaces WP2's weave shading at cell zoom; bundles with
  ~2 um fibre texture in their cross-section coordinates (stippled where cut across, wavy streaks with a ~14 um crimp
  where cut along), domed shading and a dark seam, tapering over their last radius instead of a sawn-off end; and the
  exact slices of the 3D elastic fibres (`reticularFibres` A-M-B polylines, 2 um, elasticFibre colour; not in H&E).
  Cells are composited over fibres (a bundle is never drawn through a cell). Palette rows, sizes and counts unchanged.
- **FF-C2 (3D cells z-fighting through cut faces).** A cell cut by a section plane met the opaque face at the face's own
  depth and showed through it as dotted hexagon (collagen tubes) and circle outlines. The cell fragment shader now
  discards within 0.6 um + 1.5 px behind every clip plane (no new program; the face draws the exact slice of the same
  cell). The dotted lines on the stop-11 SC section are gone too.
- **FF-C3 (`brick:` anchors on cut faces).** With the view target within 0.06 mm of a cut plane (microtome cap first,
  then a block side face) the resolver returns the nearest instance the plane actually slices, at its slice: ellipsoids
  when the plane is within ~0.55 of the semi-axis extent along the normal (slice >= ~85 % of the widest; spindles only
  when their long axis lies within ~35 deg of the plane), fibres where they cross it, row cells when their own Voronoi
  cell of the row lattice holds the projected centre (>= 1.5 um inside). Slices under a WP2 structure are skipped (as
  labels.js siteOk). Elsewhere it is unchanged. Two resolver bugs fixed on the way: the anchor cache was not cleared when
  bricks were placed / evicted (an anchor resolved while the view's bricks streamed kept a far pinned-brick instance),
  and row-cell xy is float32 in the instance buffer (site comparisons now use 1e-5 mm).
- **FF-C4 (tour stop 10, pigment).** 'brick:melanocyte' resolved against the PREVIOUS view's target, so the stop showed a
  different melanocyte depending on where the tour came from, and the pin projected a buried cell onto a keratinocyte.
  Stop 10 is now face-on to the radial face at `face:-y:x=1.347:d=0.04` (H 0.05), where the face cuts a basal
  melanocyte through its middle (site 0.9 um behind the face, 4.4 um from its Voronoi edge); the Melanocyte pin sits on
  the pale clear cell (with its dendrite) among the basal keratinocytes, Melanin cap on the neighbouring cap, Langerhans
  on the Langerhans cell above. The melanin caps (and melanocyte granules) now use a jittered grid in the face plane: the
  3D granule grid sliced by an axis-aligned face sampled every grid cell at the same offset and left some caps empty.
  Stops 10 and 12 are pinned (`PIN_REFS`, array targets accepted). Both stop entries carry QC comments (check-wp5 warns,
  as for the other amended stops).
- **FF-C5 (Cell preset).** The UI's Cell button (ui/shell.js, QC UX-4) already flies to a cut face 30 um deep (granular
  cells with keratohyalin, spinous keratinocytes with nuclei and melanin dust, 25 um field); `__skin.preset('cell')`
  zoomed along the view direction onto the surface and could land inside one 38 um corneocyte. `__skin.preset` now
  clicks the shell's button for layers / epidermis / cell (Block / Surface and a page without the shell unchanged), so
  tests and graders see what a user sees (core/testapi.js, one small edit). From above at 25 um the surface (WP2 INT-6
  outlines) shows corneocyte plate edges and junctions; no field change was needed.
- **Open (FF-C).** The reticular bundles fill ~30 % of a section (45 um spacing of 20 um bundles per 25 um sub-layer,
  design values), so a living reticular field reads as bundles in a pinker ground rather than densely packed bundles;
  denser packing would change the 3D instance budget and was not attempted. Stop 12's target and stop 10's x are
  numbers found on the seeded layout (GLOBAL_SEED): a new seed needs the search re-run. Nuclei of spinous cells that
  reach past their Voronoi cell are clipped by the boundary on the face (pre-existing mosaic rule).

### FF-V: visual finisher (final look pass; every entry checked in before/after screenshots, shots in scratchpad `shots-ff/`)

- **FF-V1 (Surface preset regression from FF-H3).** From the fitted Block view the screen centre lies on the block's
  near vertical corner, so the Surface zoom ray (core/camera.js `presetPose`) hit a side face: the Surface button showed
  dermis, fat and muscle at a 3.2 mm field. The zoom presets now cast from the UNFITTED Block pose when the camera
  holds the fitted one. Surface shows the skin top again (hairs, pores, relief).
- **FF-V2 (labels pinned on nothing at cell zoom).** (a) A scenario highlight outside its zoom band is forced into
  the main view only while the camera is at the scenario's view (or the label is selected / manual); once the user
  explores (Cell preset from stop 1) "Hair shaft" no longer shows on a 25 um field. (b) `occludedFree` also samples the
  camera end of the sight line geometrically (the 24 even steps jumped over the tens of um of tissue between a camera
  on a cut face and a hair), so a free label behind the face is a ghost, not a solid pin (ui/labels.js).
- **FF-V3 (tour stop 5, follicle pale on pale; shading only, living palette, H&E unchanged).** On the cut face the
  outermost root-sheath cells are toned x0.86, the connective-tissue sheath x0.74, the club's rim x0.72
  (anatomy/glsl/section.glsl.js `sda_kindColour`); no palette entry changed. 'Resting follicle' falls back to the
  follicle's `mid` part instead of `club` (data/labels.js LABEL_DISPLAY alt), so its pin sits on the sac and no longer
  shares the club's pin with 'Club hair'.
- **FF-V4 (tour stop 10, melanocyte).** The melanocyte's own granules were drawn at 0.35 x melanin (paler than the caps
  of the keratinocytes it feeds): 0.8 x min(1.2, melanin) (micro/glsl/pathology.glsl.js). Counts and sizes unchanged.
- **FF-V5 (care-sun-unprotected '60 min' and '+3 h').** The two keyframes whose only highlight is the DNA-damage mark
  use an 80 um inset field (was 160 um, where a mark is ~1 px and the caption pointed at nothing visible).
- **FF-V6 (UV key, amends FF-2 wording).** Key rows are "UVB ray: most stop in the epidermis" / "UVA ray: half reach
  the dermis": one line each in the 252 px card. With the longer FF-2 rows the sunscreen scenario's Swim control was
  cut off at the bottom of the right panel at 1280 x 800.
- **FF-V7 (chips on the cell they name).** In the main view the leader of a `cell` label is ~4 um on screen (22-48 px)
  instead of a fixed 22 px, so at cell zooms the chip stands off the cell (ui/labels.js `declutter` takes a
  per-candidate `gap`).
- **Open (FF-V).** Smoke's "boot under SwiftShader <= 25 s" fails at 28.2 s on the final build; timed alone on an idle
  machine the pre-FF build boots in 27.0-27.7 s and the final build in 25.0-25.7 s, so the limit is missed by today's
  machine, not by an FF change. Not fixed: the Langerhans cell on the stop 10 face is two offset half-discs (clipped at
  a lattice-cell border); the sun scenario's 'DNA damage marker' pin lands on a spinous cell whose nucleus is not in the
  cut; the tinea "little finger / thumb" axis label runs under the timeline; the phone boot view's five chips cover
  much of the block.

### FF-G: release gate (no code changed; fresh build of the tree after FF-C / FF-H / FF-3 / FF-V)

- **FF-G1 (results).** vite build: JS 1,383 kB min / 439.2 kB gz (over the §5.13 350 kB gz budget; INT-open (c) still
  open). parity 123,709/123,709, `--gl` 123,754/123,754; check-wp2 130 (`--browser` 151, 2 warnings: boot 25.6 s, skin
  swatch dE 5.1); wp3 1,045 (`--browser` 1,072); wp4 55 (`--browser` 66/66); wp5 2,409 / 20 warnings (`--browser`
  2,560 / 21); wp6 3,122; wp7 4,530; wp8 958 (`--browser` 1,093). smoke full 210 passed / 1 failed, `--quick` 210 / 1,
  `--touch` 231 / 2: the only failures are "boot under SwiftShader <= 25 s" (27.0-29.1 s in the runs; timed alone on an
  idle machine 24.4-30.6 s for this build and for the identical FF-V build, i.e. borderline, not an FF regression). No
  console / page errors or non-127.0.0.1 requests; program count constant after warm-up (tier 0 29 -> 29, tier 2 30).
- **Open (FF-G).** Bundle size and the tier-0 boot limit are not met; both need work outside a release gate.

## LM

Epidermal cells on the cut face (src/micro/lattice.js + glsl/lattice.glsl.js twins, glsl/pathology.glsl.js,
micro/index.js anchor resolver, the stop 10 comment in scenarios/anatomy-tour.js). Before / after shots under the
session scratchpad `lm/{before,a1..a5}` (a5 = final: tour stops 9-11, Epidermis / Cell presets by their UI buttons,
cond-psoriasis t 0.9 and care-sun-unprotected +3 h cell views at face -y x 0.5).

- **LM-1 (Langerhans cell).** The "two offset pale half-discs" on stop 10 were two different Langerhans cells: the
  section draws rows by the LIVE spinous row count, which changes every 10-20 um along a face (here the thickness
  crosses 13.5 um = 1.5 rows exactly at x 1.347: 2 rows on one side, 3 on the other), so a row-0 cell 2.6 um behind
  the face showed on one side and a row-2 cell on the other, each clipped by its lattice tile. Now (both twins,
  `rowCellAt` / `sdm_rowCell`) a Langerhans site leaves the keratinocyte Voronoi (its neighbours close round it) and is
  drawn as its own body: 12 um lobulated ellipsoid (langerhansBodyUm; rz <= 4.8 um), tested BEFORE the row slots, at a
  height from the continuous stratum borders (nominal 9 um rows from sbTop, kept inside the stratum, `lcBody`), so a
  row-count change no longer cuts it. Nucleus 7 x 5 um with a 1.6 um notch (indented / reniform). `sdm_pathology`
  fills the body pale (clear) with its own darker outline and draws ~5 pale processes (16 um reach) that leave the body
  as short tapering roots and then follow the intercellular seams lying along their direction (seam = the mosaic's
  cell border, its in-plane normal carried in `SdmRowCell.nrm`), faded by the cell's distance from the face. Rows 0-2
  stay the Langerhans rows; a site with another Langerhans site of a lower row within one body diameter (12 um) in xy
  is not drawn on the face (`lcBelow`, both twins): in a thin spinous layer the bodies would overlap. This hides
  roughly a quarter of the row 1-2 cells on faces only (3D instances and counts unchanged).
- **LM-2 (melanocyte).** The dark blob on the stop-10 melanocyte's nucleus was the ROOT of the old dendrites: 4 straight
  3D segments starting at the cell centre (0.7 um radius), sliced by a face 0.9 um from the site; elsewhere the same
  segments sliced into brown smears across neighbours. Removed. The melanocyte is now its own body (both twins): a
  9 um rounded cell (melanocyteBodyUm) sitting on the basement membrane (centre dej + rz + 0.3 um) with its round
  6 um nucleus at the body centre; the space above it belongs to the neighbouring basal keratinocytes. Pale "clear"
  cytoplasm with a sparse scatter of granules (probability 0.16 vs the supranuclear caps' 0.75: it exports its
  melanosomes; FF-V4's 0.8 x melanin density is now the caps' job), and 3 thin pigmented dendrites (half width
  0.42 -> 0.2 um, reach min(22 um, 20 um x epi.dendricity)) rising at 43-137 deg along the seams into the lower /
  mid spinous layer.
- **LM-3 (keratinocyte outlines).** Inside a stratum the boundary between two rows is no longer flat: boundary m lies
  at v = m + A (hAbove - hBelow) (row units), h = min(1, d / (0.3 a)), d = distance to the cell's own Voronoi border
  in xy; A = 0.25 (spinous), 0.3 (granular), 0 for the single basal row and the corneum. Each cell crowns over its
  middle and slopes to its sides, so the staggered rows read as polygons (spinous) and flat lenses (granular, 3 um
  rows); basal cells stay columns (their top / bottom are the stratum borders, which the core layer stack owns and
  which stay flat, as do the SS/SG and SG/SC borders). Edge distance to a slanted border is divided by
  sqrt(1 + slope^2). Cost: at most 2 lattice searches per pixel (the two rows of the nearer border). GPU vs JS mosaic
  parity 256/256 (worst edge 0.0005 um); 3D cell instances unchanged (`cut-face mosaic cells are 3D lattice
  instances` 296/300).
- **LM-4 (DNA damage marker pin, sun +3 h).** On a cut face (FF-C3 resolver) a row cell now counts only when the face
  cuts its NUCLEUS near the middle (|offset| <= 0.55 x nucleus radius: spinous 1.9 um, basal 1.65 um), a Langerhans
  cell when it cuts its body (<= 3.6 um, pin at the body height) and is drawn there (not `lcBelow`), a melanocyte when
  it cuts its 9 um body (<= 2.7 um). The 'DNA damage marker' / 'Spinous keratinocyte' pin now sits on a spinous nucleus
  carrying yellow marks (a5/sun-3h-cell.png); 'Melanin cap' / 'Basal keratinocyte' on a basal nucleus.
- **Open (LM).** (a) In that sun view the 'Langerhans cell' chip still sits directly above the 'Melanin cap' chip and its
  leader passes behind it: ui/labels.js `declutter` places chips by pin position only and does not treat other
  leaders as obstacles (not in WP4's files). (b) Its 'Melanocyte' pin (not highlighted there) lands on a melanocyte
  7.5 um behind the face although the resolver returns the face-cut one at x 0.4591 (checked in a debug build): the
  label layer's `bestCell` / `cellExposed` falls through to the nearest live instance and projects it onto the face.
  (c) Langerhans bodies on faces follow baseline `epi.langerhans` (no pack slot, WP4-2), so the +24 h depletion is
  3D-only. (d) The row-count changes themselves (keratinocyte rows jogging every 10-20 um along a face) are the
  pre-existing row model; only the residents were made independent of them. (e) Seam-following dendrites are
  fragments where a seam runs along them, which is what a 4 um section of a dendritic cell shows, but they do not
  form continuous paths.
- **Checks.** parity 123,708/123,708 (`--gl` 123,753/123,753, WP4 chunks compile); check-wp4 Node all PASS (56),
  `--browser` 66/66 (Cell preset frame 318 ms of the 1,000 ms tier-0 budget, <= 4 generations per frame);
  check-wp5 2,409 / 0 failed (21 warnings), `--browser` 2,560 / 0 failed (22 warnings, none new from LM);
  smoke `--quick --only anatomy-tour` 46 passed, 1 failed: "boot under SwiftShader <= 25 s" (30.5 s, the known flaky
  limit). Program count 30 at tier 2 before and after (no new programs).

Pilosebaceous unit on the cut face, tour stops 5 / 6 (src/anatomy/pilo/{follicle,index}.js, pilo/glsl/hair.glsl.js,
the pilo kinds of anatomy/glsl/section.glsl.js, the stop 5 / 6 entries of scenarios/anatomy-tour.js; two expectation
lines in tools/check-wp5.mjs). Shots under the session scratchpad `lm-pilo/{before,after7,after8}` (after8 = final
stops 5 / 6; after7 = stops 3, 4, 7 and cond-folliculitis t 0.5 / 0.9 against `before`).

- **LM-H1 (stop 6, whole arrector pili).** An axis-aligned plane cannot hold the strand: strand, follicle axis and
  bulge are coplanar (PCA residual ~5 um) but that plane is tilted 13-32 deg from every y plane (lay direction plus
  APM_SIDE_DEG), and the best y plane over all terminal follicles holds <= 31 % of the strand's length (x planes 7 %);
  the section also draws the capsules at rest, so it can never show the muscle shorten. Stop 6 is now Glass + microtome
  (both overrides; the keyframe mapping used to let `microtome` overwrite `glass`): `goosebumpView()` picks, from the
  seeded layout, the terminal follicle >= 0.5 mm inside the side faces (not stop 5's) whose gland lies behind the
  strand's plane and whose plane is nearest a y plane (F16), removes y < 10 um in front of the strand (pos -1.04), and
  looks side-on to that plane, level (dir (0.39, -0.92, 0.03), so epidermis and superficial plexus are edge-on bands),
  H 0.9, centred 70 um above the strand's middle (which also makes F16's strand the instance ui/labels.js picks for
  'Arrector pili muscle'). The shots show the whole strand from the bulge beside the club to its insertion under the
  epidermis, the gland lobules in the angle between it and the follicle. Not changed: the loops and plexus behind
  the plane and WP4's epidermal cell bricks above it still crowd the Glass view.
- **LM-H2 (stop 6, the goosebump actually plays).** `hair.apm = 1` was set for the whole stop next to `apmAmbient = 1`;
  WP3 rotates by max(apm, loop), so the hairs stood erect throughout and the loop never showed (and the loop moved only
  WP3's meshes, never core's papule). `hair.apm` is now a pure function of the stop's own clock (`goosebumpApm`):
  0 while the camera flies (first 25 %, 2 s of the 8 s stop), then the §4.0 pulse from 0.5 s into the hold (rise 1.5 s,
  hold 3 s, the first 1 s of the 7 s fall): 0 at the stop start, 1 from mid-stop (frozen shots unchanged in kind),
  0.95 at the stop end. `apmAmbient` is no longer set (the §4.0 "looping every 14 s of wall time while the stop holds"
  is replaced by the in-stop pulse; a paused stop holds its current apm). Shots u26 (apm 0: hair at 25 deg, strand
  long and shallow, flat skin), u40 (0.45), u50 and u99: follicle steep, strand short and steep, hairs up, the 0.15 mm
  papule raising the skin over F16. check-wp5 expectation: apm 0 at the stop start, 1 mid-stop, apmAmbient 0.
- **LM-H3 (old stop 6 strip).** The long vertical pink strip under F01 in the y = 0.5 section was the connecting
  arteriole VP02 (x 0.287, y 0.514-0.528, r 22.4 um) cut 14-28 um off its axis: only its muscular wall, no lumen,
  correct for a tangential cut. Not in the new stop 6.
- **LM-H4 (telogen sac in section).** One FOLLICLE cone from the bulge to the germ sectioned as a fat cone with no germ,
  and the BULGE capsule (priority 7 over the sheath's 6) drew its own sphero-cylinder with its CTS ring right across
  the follicle (the oval ring around the club at stop 5; the ring at the bulge in the old stop 6). Now: BULGE priority
  6 (all phases; equal priorities take the nearest axis, so the chain sections as one outline); a telogen sac is three
  cones on the mesh's own profile (bulge -> club + clubR -> germ top -> germ base) and the germ cone is kind
  CATAGEN_CORD (read as "basaloid epithelial strand below a club": telogen germ or catagen cord; picking still gives
  'Resting follicle'). Profile: the germ starts at the club's lower pole (tGermTop = tClub + 1.5 clubR, was 0.8) and
  the sac narrows from tClub + clubR (was tClub), so the club's lower half no longer pokes through the ORS.
- **LM-H5 (club, germ, papilla on the face; living palette, shading only, H&E unchanged).** Club (CLUB): the
  palette's hairClub x1.32 (tone mapping makes it a near-white cream), keratin fibrils along the hair axis (2.5 um
  value noise in the transverse coordinates), a crisp 1.5 px trichilemmal outline instead of FF-V3's broad grey rim.
  ORS x0.9 so the club reads against it (205,183,167 vs club 216,207,198 at stop 5; was 209,188,172 vs 207,197,187).
  Brush: the mesh has 14 fibres (vellus 6; were 6 / 3), splaying from the lower pole and kept inside the sac; the
  section has the two in the lay plane (+-n), terminal clubs only, at priority 9 (tier 0 lists 16 capsules per grid
  cell and the club shares its cells with the plexus: with all fibres the shaft dropped out, check-wp3 caught it).
  Germ: ORS mixed 26 % to cellNucleus with crowded ~7 um nuclei. Papilla: its fibroblast nuclei (~9 um) and a thin
  collagen rim. Stop 5 adds the 'Follicle dermal papilla' pin (`hair-papilla`; §3 has no secondary-germ label);
  check-wp5 lets a QC-amended stop add pins after its §4.0 highlights.
- **LM-H6 (pins on a sliced structure).** F15's papilla centre lies 22 um on the removed side of the stop 5 cut, so
  its label went to another follicle's papilla (a hollow pin in the epidermis). The papilla, club and germ anchors
  (pilo/index.js `onCut`) now return the centre projected onto the microtome plane when the plane cuts them within
  0.9 r, so the pin sits on the disc the face draws.
- **LM-H7 (dotted line along the sac edges).** The follicle meshes (sheath, inner, translucent, palisade) z-fought the
  face where their surfaces cross the cut. FOLLICLE_FS_COLOR now discards a follicle fragment within 0.6 um + 1.5 px
  behind any clip plane (as FF-C2 for cells); gone at stop 5. Same programs (counts 39 constant in every run).
- **Seen unchanged:** tour stops 3, 4, 7 and cond-folliculitis t 0.5 / 0.9 (stop 3's oblique follicle is a shade deeper
  from the ORS x0.9).
- **Open (LM-H).** The stop 5 brush shows as one short spike (the plane holds at most the two lay-plane fibres); the
  club reads as a white rounded club with its shaft tail, but cream on peach is still a modest contrast at 0.7 mm. The
  stop 6 Glass view is busy (capillary loops, superficial plexus, epidermal cell bricks). At tier 0 the sac / germ
  cones of ~10 telogen follicles fall out of their crowded grid cells (16 taps; 9 already did before LM).
- **Checks.** parity 123,708/123,708 (one distinct tour state fewer: stop 6 is now baseline at its start); check-wp2
  130 (`--browser` 151, warnings boot 27.2 s and skin swatch dE 5.1, as FF-G); check-wp3 1,045 (`--browser` 1,072);
  check-wp5 2,409 / 21 warnings (`--browser` 2,560 / 22, same list); smoke `--quick --only anatomy-tour` 46 passed,
  1 failed: "boot under SwiftShader <= 25 s" (28.9 s, the known flaky limit).

Final visual check and regression (LM-Q; ui/labels.js, one line of pilo/palisade.js). Shots under the session
scratchpad `shots-lm/` (`before/` = the tree as the two engineers left it; top level = final): tour stops 3-12
(stop 6 at 26 % and 50 %), the five presets by their UI buttons, cond-psoriasis t 0.9 and care-sun-unprotected +3 h
cell views (face -y, x 0.5), cond-folliculitis t 0.5 / 0.9. All at `?tier=2`.

- **LM-Q1 (Glass: the instance the view is aimed at).** `bestAlt` took the instance nearest the screen centre; through
  Glass one far behind the target can project nearer (stop 6 at rest: the 'Lanceolate nerve endings' pin stood on
  F18's palisade, 4.2 mm behind F16, and jumped to F16 as the hair rose; `__skin.pick` at the pin confirmed both).
  In Glass an instance's distance from the target's depth plane now counts a quarter of its on-screen distance
  (px via mmPerPx). Stop 6: both pins on F16 at rest and erect. Stop 4: 'Hair bulb' moved from a far follicle's
  bulb onto the bulb of F03, the follicle the stop frames. Sections (not Glass) unchanged.
- **LM-Q2 (palisade anchor).** `palisadeModel().centre` was on the +n shell, the arrector pili's side: side-on at stop 6
  (erect) the pin stood on the muscle strand just above the bulge. Now on the -n (upstream) shell, where the parent
  axon leaves; the endings themselves are unchanged (isthmus, t 0.27-0.445 along the axis = 0.155-0.255 mm deep).
- **LM-Q3 (cell pins on a cut face).** (a) `resolve()` dropped the WP4 resolver's face-cut instance for the 3D-nearest
  live one when it lay > 0.5 H from the target; now 0.9 H (about the half-diagonal). Sun +3 h cell view: 'Melanocyte'
  sits on the clear cell at x 0.459 (was on plain basal cells 22 um away: LM Open (b)). (b) `cellExposed` projected any
  live cell within 15 um of a face onto it; a melanocyte now counts only when the face cuts its body (<= 4 um of the
  9 um cell), and `bestCell` looks at its 64 nearest instances (16 for other kinds). Epidermis preset from boot
  (-x face): 'Melanocyte' on a drawn melanocyte. Langerhans cells keep the 15 um rule: with a body-cut limit (3.6 and
  5.5 um tried) the label vanished in the psoriasis and Epidermis views although an LC is drawn on those faces, so the
  drawn LC's live instance lies > 5.5 um behind the face there (for WP4: the section's LC body vs its 3D instance).
- **LM-Q4 (leaders).** `declutter` now first looks for a slot whose chip lies on no placed leader and whose own leader
  crosses no placed chip (Liang-Barsky segment / box), and only then falls back to the old rule (chips and dots), so no
  label loses its chip. Sun +3 h: the 'Langerhans cell' leader no longer runs behind the 'Melanin cap' chip (LM Open
  (a)). Stop 9: 'Basal keratinocyte' moved to the right of its pin. check-wp5 declutter assertions unchanged.
- **Seen (LM-Q), final shots.** Stop 5: an oblique sac in the dermis with a cream club at its base, a lilac germ and
  the red papilla ball under it: reads as a resting follicle without the chips. Stop 6: club hair, gland lobules and
  the pink strand from beside the club to under the epidermis; erect at 50 % with the papule raised: the unit is
  identifiable, in a busy Glass view. Stop 10: one lobulated Langerhans cell with processes above a round clear
  melanocyte on the basement membrane, caps on the neighbours' nuclei: identifiable. Stops 3, 5, 7, 8, 10, 11, 12, the
  Block / Layers / Cell presets and cond-folliculitis t 0.5 / 0.9 are pixel-identical to `before/` (no pixel differs by
  > 24 / 255); stops 4, 6, 9, the Surface / Epidermis presets and the two cell views differ only in chips and pins.
- **Open (LM-Q).** (a) Stop 5: the sac ends in a straight edge across the follicle at the bulge (under the 'Resting
  follicle' pin): above it the isthmus is narrower than the cut's offset from the axis, so the face no longer meets
  it; a real tangential cut would taper. The hair shaft above the club leaves the plane, so the club is not seen
  continuous with a hair to the surface. (b) Stop 6: the lower half of the frame shows the deep vessels and glands
  as black silhouettes through Glass, and loops / plexus / epidermal bricks crowd the unit (LM-H Open). The palisade
  itself is a few faint lines around the neck at the 0.9 mm field. (c) Sun +3 h cell view: a Langerhans cell is drawn at the
  tip of a rete ridge between basal cells (rows 0-2 of a thin spinous layer put it against the basal row). (d) The
  Epidermis preset's 'Langerhans cell' pin can still stand on plain keratinocytes (LM-Q3); entered from a tour stop
  (-y face) it now shows no 'Melanocyte' chip although three melanocytes are drawn (before: a pin on the basement
  membrane beside plain basal cells), so no live melanocyte lies within 4 um of the face where the section draws one. (e) Epidermis / Cell
  presets keep the x (or y) the camera had, so their content differs between a fresh boot and a tour stop.
- **Checks (final tree).** parity 123,708/123,708; `--gl` 123,753/123,753. Node: check-wp2 130 / 0 failed; wp3 1,045 /
  0; wp4 55/55; wp5 2,409 / 0 (21 warnings); wp6 3,122 / 0; wp7 4,530 / 0; wp8 958 / 0. `--browser`: wp2 151 / 0
  (2 warnings: boot 26.0 s, skin swatch dE 5.1); wp3 1,072 / 0; wp4 66/66; wp5 2,560 / 0 (22 warnings); wp8 1,093 / 0
  (wp6 / wp7 have no browser mode). smoke `--quick`, all scenarios: 211 passed, 0 warnings, 0 failed in 875 s (boot
  24.3 s). Programs 30 at tier 2 in every shot.

## Anatomy tour motion and citation review

- Added `elsevierapm` and `ezure2022` to Appendix A, the Anatomy tour and the arrector pili card. [Elsevier, Complete Anatomy](https://www.elsevier.com/resources/anatomy/integument/dermis/arrector-muscle-of-hair/16219) describes the attachment to the sheath and the raised skin at the opening. [Ezure, Amano and Matsuzaki (2022)](https://pubmed.ncbi.nlm.nih.gov/35726958/) reconstructed the muscles of vellus hairs in abdominal skin. This is evidence about structure at another site. Neither source measures dynamic bulb displacement in the forearm.
- The tour illustrates a contraction near the follicle opening. Changes in angle, depth-dependent movement, bump size, cycle timing and hair sway are visual estimates. The final relaxation is shortened to fit the stop. The breeze affects only the exposed hair.
- Sections travel between the authored planes during arrival. Arrival takes 4.5 seconds at stops 9–12 and 3 seconds elsewhere. A small orbit at selected stops shows depth. The reference pose is restored before the next flight. The camera stays still during the goosebump demonstration and on the microscope sections.

## Tissue detail at high magnification

- Added `ueda2019` to Appendix A, the Anatomy tour and the reticular dermis, collagen and elastic fibre cards. [Ueda et al. (2019)](https://doi.org/10.1038/s41598-019-47213-5) observed multiple preferred orientations and local alignment of collagen and elastic fibres in excised, extended human thigh skin. This informs the arrangement of the bundles. The weave, crimp, optical contrast and colour of the simulated forearm section are illustrative.
- The microscopic matrix is visible behind cross-sections of bundles and cells. Vessel walls, follicle sheaths, fat, muscle and fascia gain detail as the field narrows. The optical detail adds no new measurements or selectable cells. The existing Ross, Laforest and Stecco entries cover the underlying tissue anatomy.

## Tour framing, subtitles and playback

- The main camera now handles all tour views. Earlier instructions for displaying a magnifier, its ghost frame or its controls are superseded. Detail targets can still inform cell streaming. The diagnostic renderer can exercise a second viewport independently of the player.
- Skin care, Conditions and Cuts alternate wider context with closer views of the area changing. The camera holds for at least half the interval and travels for up to 3.8 seconds before the next caption. Framing and time on screen are editorial choices. The scenario clock still gives simulated elapsed time.
- Playback holds the current section for two seconds before continuing in chapter order. Pausing, seeking or choosing a section cancels the handoff. Playback ends at the last scenario.
- The vertical chapter list shows the active chapter's sections. The current explanation sits above the player. Details retains the supporting material and links to Sources. The scale bar and field height occupy the lower right of the view and have no expansion control.
- Corrected the PubMed destinations in Appendix A and the source registry for Hughes (2013), Griffiths (1993), Fisher (1997), Ananthapadmanabhan (2004), Faurschou (2007), Mouret (2006), Rawlings (2004), Rittié (2013), Winter (1962), Lowes (2007) and Gershenwald (2017). These corrections preserve the cited studies.

## Epidermis, wound bed and inflammation at close range

- The rounded furrow cross-section in §5.3.1 uses `t³(4 − 3t)` for `t = max(0, 1 − |distance| / halfWidth)`. This retains the previous depth, width and area. Fine relief of up to 1.6 µm is added at the surface and attenuated to 35% at the dermal junction. These are modelling choices. The section, surface mesh and picker sample the same relief.
- [Koehler et al. (2011)](https://pubmed.ncbi.nlm.nih.gov/21453411/) and [Lboukili et al. (2023)](https://pubmed.ncbi.nlm.nih.gov/37231922/) inform the differences in keratinocyte shape and size across epidermal layers. The cell layout varies boundaries and nuclear positions within each layer. The pale living colour and simulated H&E stain are illustrative. Neither imaging study directly measures these colours.
- [Wester et al. (1979)](https://pubmed.ncbi.nlm.nih.gov/459434/) describe blood cells and fibrin in early human skin wounds. [Cines et al. (2014)](https://pubmed.ncbi.nlm.nih.gov/24335500/) studied contracted clots and arterial thrombi. Their observations inform the appearance of a denser clot interior and fibrin near its surface. The wider views use texture to convey packing. See the individual fibre model below for closer views.
- [Odland and Ross (1968)](https://doi.org/10.1083/jcb.39.1.135) studied epidermal repair in incised human skin. For apposed edges in §5.3.4 the model now tapers the advancing epithelial sheet to a thin leading edge under the crust. The 6–30 µm thickness range and 26 µm taper length are visual estimates. Closure restores the full sheet. Open wounds keep the existing migration plane. The picker, rendering and label anchor share this rule.
- [Emanuel and Cheng (2013)](https://dermnetnz.org/topics/eczema-pathology) describe intercellular oedema, microvesicles and inflammatory cells. [Man et al. (2023)](https://pmc.ncbi.nlm.nih.gov/articles/PMC10671208/) describe dilated, curved capillaries in psoriasis. [Montalván Miró and Sánchez (2012)](https://pmc.ncbi.nlm.nih.gov/articles/PMC7178861/) describe inflammation within the follicular wall and opening. The distribution of fluid, individual capillary bends and local cell clusters are illustrative.
- The last two channels in state texel 27 now hold neutrophil and eosinophil fractions. The texture dimensions are unchanged.

## Wound contours, immune cell placement and fibrin

- **Wound geometry (§5.3.4).** [Borges (1984)](https://pubmed.ncbi.nlm.nih.gov/6691065/) informs the use of relaxed skin tension lines. The tour keeps its specified gape and central depth. The lips shift together by up to 5% of the half-width. Opposite walls vary independently along the path, with a broad quartic floor for lacerations and a taper for incisions. These contours are procedural estimates. The equations describe a shape at each stage of repair and do not compute the forces that tear skin.
- **Inflammation (§4.2 and §4.3).** [Schubert et al. (1989)](https://pubmed.ncbi.nlm.nih.gov/2558619/) observed neutrophils crossing postcapillary venules in inflamed human skin. [Virgens et al. (2022)](https://pubmed.ncbi.nlm.nih.gov/34358352/) found perivascular clusters in contact allergy to two preservatives. Applying that pattern to the tour’s other triggers is an extrapolation. Each dermal site has a stable identity, cell type and activation threshold. The model favours sites around loop-bearing papillae and near the superficial plexus depth. It does not simulate passage across a vessel wall. The five peak densities and 0.6 mm depth limit are visual estimates. Row 5, texels 23–27, carries per-zone lymphocyte, macrophage and melanophage fields alongside the existing neutrophil and eosinophil fields in the zone rows.
- **Epidermal clusters.** The Munro and Kogoj clusters use individual members in both section and volume. Cells around a hair fit between its shaft and the widening infundibular wall. The overlying fluid uses a separate section pattern with lobed nuclei. [Montalván Miró and Sánchez (2012)](https://pmc.ncbi.nlm.nih.gov/articles/PMC7178861/) describe the distribution of folliculitis. Neither a particular packing arrangement nor a total count for an entire pustule is inferred from that reference. This supersedes the old 48 h count in the §4.2.4 caption history.
- **Fibrin.** [Weisel (2005)](https://pubmed.ncbi.nlm.nih.gov/15837518/) describes fibrin assembly and branching. The 0.15 µm nominal diameter comes from §2.8. The close-up draws connected, curved tubes in a thin optical section. Glass uses a separate 3D network whose adjoining regions share junctions. Both clip to the live clot. Their spacing, connectivity and section thickness are illustrative. Individual strands do not correspond one-to-one between these representations. As strands become smaller than a pixel, the section fades them into the bulk clot shading. Red cells retain their biconcave profile, with the rim thickness applied once.
