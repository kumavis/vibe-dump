# Skin Deep

Run `npm run dev -w @vibe-dump/skin-deep` from the repository root. The viewer requires WebGL2.

## Tour and controls

The anatomy tour takes about three minutes. Each of the 13 stops lasts 12 seconds plus a two-second hold before advancing. Longer moves pull back before approaching the next structure. Stops 6 and 12 use the final three seconds to withdraw before closing a cut. The camera swings a few degrees at six wider stops and stays steady while showing goosebumps and microscopic detail. Arrivals at stops 9–12 take 4.5 seconds. Glass fades in either direction over 450 ms. Reduced motion skips the flights, swings, Glass fades and breeze.

Select a citation in the information panel to open its entry in Sources. The arrector pili references describe the attachment and action of the muscle. The simulated change in hair angle, depth of bending, skin displacement and timing are illustrative estimates.

Choosing a scenario or starting playback at the beginning or end restores its first view, including its Glass, section and stain settings. Pausing and resuming keeps the current time. Turning off Auto camera leaves subsequent moves to the viewer.

Subtitles sit above playback. The fixed scale is at the lower right. The vertical chapter list expands the selected chapter to show its scenarios or Anatomy stops. Scroll up and down to browse. The buttons beside Play pause playback and move one section at a time, continuing across chapters. They stop at the beginning and end of the collection.

Use **Zoom** for the five presets and **More** for the structure index, sources and keyboard shortcuts. On phones, expand the bottom sheet for view settings. All close-ups use the main camera. In Skin care, Conditions and Cuts the camera holds the current subject for at least half the interval, then approaches the next one over up to 3.8 seconds. Click a timeline marker to see its shot. The scale bar follows the camera. Playback continues across scenarios and chapters after a two-second pause and stops after the last scenario. Pause, scrub or select a section to cancel an automatic advance.

## Rendering

The five deep interfaces follow the fat lobules and folds in the fascia. A shared height field keeps the cut planes, picking, labels and Glass meshes aligned while the fat thickness changes. The centre of the dermis stays at its reference depth for the lesion scenario. Fine lobules, muscle fibres and collagen are evaluated on cut faces, so the transparent Glass meshes show a coarser structure.

Skin colour, relief and oil highlights vary across the surface. A lookup texture stores nearby sweat pores and follicle openings. On tiers 1 and 2, the hair shadow map updates when the hairs move or are cut. Only the natural skin surface receives those shadows. The sides, base and both microtome sections remain clear.

Below a 1.5 mm field height, one continuous grid covers the skin. Samples cluster around the camera target and spread out towards the specimen edges. Epidermal cell rows follow the folds, with the same depth mapping used for cut faces, 3D cells and picking.

Glass fades structures behind the focus plane to keep vessels and follicles legible. At wider fields it omits the opaque cell clusters around the camera target. The capillary hairpins follow the same papillae as the section view. In Glass, their lower stems bend towards the nearest superficial arteriole and venule. Sections use a simpler analytic stem shape. The rim at a cut vessel is a shading approximation. Hair curvature and highlights vary by strand.

The cut faces use four synthetic grayscale texture tiles from [Canine Atlas](../canine-atlas/README.md#tissue-texture-provenance). The top row of `tissue.png` and the upper-left and lower-right tiles of `detail.png` supply fine grain. Skin Deep determines the geometry, tissue boundaries and colours. The grain is illustrative and has no anatomical meaning. The H&E palette omits it.

At close range, intersecting strands follow shared bends in the reticular dermis. Softer, finer fibres appear in the papillary dermis. [Ueda et al. (2019)](https://doi.org/10.1038/s41598-019-47213-5) imaged fibre orientation in stretched thigh skin. The forearm model uses procedural patterns and illustrative lighting. Fat cell highlights follow the centres of the existing cells. Muscle and fascia resolve finer directional grain as the camera approaches.

Cell labels reuse world coordinates and visibility results while the tissue stays unchanged. At wider views above the surface, the exposed hair tips sway gently at 12 updates per second. Static views skip redundant WebGL draws.

### Wounds and inflammation

In **Paper-cut-depth incision**, pause at **10 min** for a 100 µm view of red cells caught in the fibrin mesh. Turn on Glass to see the clot in depth. At **2 h**, the camera follows the margin into the inflamed dermis. Both cut directions use the same sequence.

Incisions and lacerations have independently curved walls. The renderer, labels and picker use the same wound shape as the edges close. The dermal section and 3D view share immune cell identities and recruitment thresholds. The folliculitis model fills the space around the hair as its canal widens.

The [model notes](research/SPEC-ERRATA.md#wound-contours-immune-cell-placement-and-fibrin) distinguish measured anatomy from visual estimates. The in-app Details panel links to each scenario’s sources.

## Checking a build

From this directory, run the following commands with dependencies installed. Set `CHROMIUM_PATH` if using a local Chrome instead of Playwright's Chromium.

```sh
npm run build
node tools/check-organic.mjs
node tools/check-wound-profiles.mjs
node tools/check-immune-packing.mjs
node tools/check-fibrin.mjs
node tools/parity.mjs --gl
node tools/check-fat-grid.mjs
node tools/check-label-motion.mjs
node tools/check-tissue-views.mjs dist tools/shots/tissue
node tools/check-skin-seams.mjs dist tools/shots/seams --all-tiers
node tools/check-wp4.mjs --browser dist --quick
node tools/check-tour-views.mjs dist tools/shots/tour
node tools/check-tour-motion.mjs dist tools/shots/motion
node tools/check-scenario-views.mjs dist tools/shots/scenarios
node tools/check-autoplay.mjs dist
node tools/check-wp5.mjs --browser dist
node tools/bench-presets.mjs dist --pan
node tools/smoke.mjs dist tools/shots --quick --touch
```

The seam check compares close-up renders with an empty background and checks suspect pixels against the analytic tissue picker. It covers grazing views, corners and both cut directions. The grid test compares the two nearest fat seeds against an exhaustive search at six tissue thicknesses.

The benchmark uses a 1440 × 960 viewport at device pixel ratio 1. It counts WebGL redraws over 30 idle callbacks and times 30 explicitly requested frames for each frozen preset. The optional pan moves the unfrozen Cell view along the section by ±10 µm. Compare builds on the same machine at matching render scale, tier and geometry counts. Wall time includes display pacing. CPU time measures the frame callback and excludes GPU completion.
