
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
