# Skin Deep

Run `npm run dev -w @vibe-dump/skin-deep` from the repository root. The viewer requires WebGL2.

## Tour and controls

The anatomy tour takes 2 minutes 36 seconds. Each of the 13 stops lasts 12 seconds. Longer moves pull back before approaching the next structure. Stops 6 and 12 use the final three seconds to withdraw before closing a cut. Reduced motion skips the flights.

Choosing a scenario or starting playback at the beginning or end restores its first view, including its Glass, section and stain settings. Pausing and resuming keeps the current time. Turning off Auto camera leaves subsequent moves to the viewer.

Use **Zoom** for the five presets and **More** for the structure index, sources and keyboard shortcuts. On phones, expand the bottom sheet for view settings. **Inspect detail** opens a scenario's optional second camera. Its badge compares the on-screen size of tissue at the two focus planes. The separate scale bars remain useful when the inset shows a different part of the specimen at similar magnification.

## Rendering

The five deep interfaces follow the fat lobules and folds in the fascia. A shared height field keeps the cut planes, picking, labels and Glass meshes aligned while the fat thickness changes. The centre of the dermis stays at its reference depth for the lesion scenario. Fine lobules, muscle fibres and collagen are evaluated on cut faces, so the transparent Glass meshes show a coarser structure.

Skin colour, relief and oil highlights vary across the surface. A lookup texture stores nearby sweat pores and follicle openings. A shared hair shadow map covers the specimen for both cameras on tiers 1 and 2. It updates when the hairs move or are cut.

The cut faces use four synthetic grayscale texture tiles from [Canine Atlas](../canine-atlas/README.md#tissue-texture-provenance). The top row of `tissue.png` and the upper-left and lower-right tiles of `detail.png` supply fine grain. Skin Deep determines the geometry, tissue boundaries and colours. The grain is illustrative and has no anatomical meaning. The H&E palette omits it.

Cell labels reuse world coordinates and visibility results while the tissue stays unchanged. Once a view settles, the app keeps listening for input and updating controls but skips redundant WebGL draws.

## Checking a build

From this directory, run the following commands with dependencies installed. Set `CHROMIUM_PATH` if using a local Chrome instead of Playwright's Chromium.

```sh
npm run build
node tools/check-organic.mjs
node tools/check-fat-grid.mjs
node tools/check-label-motion.mjs
node tools/check-tour-views.mjs dist tools/shots/tour
node tools/check-wp5.mjs --browser dist
node tools/bench-presets.mjs dist --pan
node tools/smoke.mjs dist tools/shots --quick --touch
```

The grid test compares the two nearest fat seeds against an exhaustive search at six tissue thicknesses. The benchmark uses a 1440 × 960 viewport at device pixel ratio 1. It counts WebGL redraws over 30 idle callbacks and times 30 explicitly requested frames for each frozen preset. The optional pan moves the unfrozen Cell view along the section by ±10 µm. Compare builds on the same machine at matching render scale, tier and geometry counts. Wall time includes display pacing. CPU time measures the frame callback and excludes GPU completion.
