# Canine Atlas • measurement notes

## Data and mapping

- **Skull** — Czeibert et al. (2024), [high-resolution canid and felid skull series](https://doi.org/10.6084/m9.figshare.c.7296568), [volumes v1](https://doi.org/10.6084/m9.figshare.26082811.v1) and [specimen table](https://doi.org/10.6084/m9.figshare.26076316.v1), CC0. The table identifies `053_A_FBUL` as a male French bulldog. The original 413 × 335 × 499 array has spacing close to 0.30 mm. The skull specimen does not supply the animal's soft tissues. The external sculpt and stance are independent.
- **Brain** — Philippa J. Johnson and Erica F. Barry (2019), [Cortical Atlas of the Canine Brain](https://doi.org/10.7298/4t8z-aw34), Cornell, CC0. The T1 population image and published segmentation provide fluid, grey matter and white matter. The template uses 124 × 120 × 200 samples with approximately 0.50 × 0.469 × 0.469 mm spacing. The [population study](https://pmc.ncbi.nlm.nih.gov/articles/PMC7076022/) describes the source dogs. This is a cross-breed fit to an unrelated skull.
- **Thorax** — [Minnesota transverse thorax 8](https://vanat.ahc.umn.edu/cadavSlabs/thorax/ThTrImages/Thor8Trans.jpg) supplies the photographic comparison. Only the coarse outline measurements are included. The [BSAVA bronchial tree](https://www.bsavalibrary.com/content/chapter/10.22233/9781910443941.chap12) guided the asymmetric airway branches. The [canine renal ultrasound review](https://academy.royalcanin.com/en/veterinary/ultrasonography-of-the-canine-kidneys) guided the renal sinus, medulla and crest. See [the torso reconstruction](TORSO.md) for fitted CT surfaces, modelled anatomy and updated photographic comparisons.

[scans.py](tools/scans.py) contains the transforms. The CT indices centred at (206, 165, 240) are rotated and scaled to the standing head with the reference point at (165, 274, 0) in model units. At 18 units per centimetre the three CT axes retain approximately 92%, 98% and 93% of native length. The skull was positioned using palate, jaw and neck alignment and checked against the skin envelope. Mineralized tissue is sampled at 240 HU after a small prefilter. A second morphological mask represents enclosed trabecular spaces and can include air pockets. It is excluded from mineral overlap scores.

The non-mineralized connected space around the cranial seed was opened with a 13-unit radius probe. The enclosed region measured 71.56 mL in model coordinates. A separate affine map and smoothed radial deformation fit the MRI envelope into this space along 256 × 129 sampled directions. About 0.04% of registered neural tissue samples were outside the cavity before clipping. The fit estimates the interior and cannot establish the true brain shape, size or position of this dog. Skull density and brain tissue fields use a 0.75-unit grid (0.417 mm). Small structures may disappear during resampling.

## Review

[compare.mjs](tools/compare.mjs) renders five head planes with the actual WebGL field shader. [readback.js](tools/readback.js) reads tissue labels from its 1,920 × 1,920 attachment. Each comparison uses a 600 × 600 grid at 0.278 mm per pixel. The reference samples come directly from the registered source volumes before packing. Dice is twice the intersection area divided by the sum of both areas. Centre offset uses the Euclidean distance between mask centroids. Width and height use the axis-aligned bounds.

| Plane | Skull Dice | Brain Dice | White matter Dice | Skull centre offset (mm) |
| --- | ---: | ---: | ---: | ---: |
| Midline | 0.933 | 0.973 | 0.951 | 0.965 |
| Lateral | 0.964 | 0.990 | 0.960 | 0.635 |
| Transverse | 0.960 | 0.987 | 0.955 | 0.586 |
| Dorsal | 0.945 | 0.988 | 0.951 | 0.512 |
| Oblique | 0.956 | 0.984 | 0.934 | 0.530 |

These are resampling checks against the same source data. They cannot independently test the registration or estimate clinical accuracy. The synthetic tissue detail and colour are outside this comparison.

For the original manually modelled heart, [thorax.mjs](tools/thorax.mjs) records the trace on a 900 × 600 plate. The lateral axis was reversed to put the aorta on the same side. Rib width, spinal canal and sternum set independent horizontal and vertical scales. On the model section at x = 390 the envelope overlap improved from 0.869 to 0.920 after adjustment. The centroid offset fell from 3.44 to 2.23 mm at model scale. The model area was still 11.4% smaller than the scaled trace. This is a fitting comparison on one section. Breed, posture, preservation, phase, exact plane and manual tracing all affect it. The scaled trace gives no absolute specimen dimensions.

## Rendering benchmark

The benchmark replays the same 13 pointer moves and includes a synchronous pixel readback. The first three frames warm up the renderer. Times are medians of ten more frames per mode in local Chromium with software WebGL at 960 × 640.

| Mode | Prior build | Current build |
| --- | ---: | ---: |
| Fixed sagittal orbit | 545 ms | 163.5 ms |
| Camera-following orbit | 599.5 ms | 224.5 ms |

The new path skips clipped triangles and hidden guard hairs and draws the mask from intersected triangles alone. A tight bounding box concentrates available samples on the cut. Fixed slices maintain the full 1,920-square material buffer. Moving a plane briefly uses 704-square previews. This software benchmark includes synchronization overhead. Hardware, screen resolution and view angle influence performance.

## Reproduce

The viewer already contains the derived fields. Only rebuilding or remeasuring the scans requires Python. The commands below run from this package with the repo's JavaScript dependencies installed. They use a fresh directory and Python 3.13 with NumPy, SciPy and NiBabel.

```sh
data=$(mktemp -d)
python3.13 -m venv "$data/env"
"$data/env/bin/pip" install numpy==2.5.5 scipy==1.18.1 nibabel==5.5.0
"$data/env/bin/python" tools/fetch-scans.py "$data"
"$data/env/bin/python" tools/scans.py "$data"
npm test
npm run standalone
npm run dev
```

The download helper verifies the hashes and uses a byte range for one specimen in the 51 GB archive. The [ELTE individual file mirror](https://nc.elte.hu/s/doZnwPjgeBaZ7as) is an alternative source. Preserve the name `053_A_FBUL.nii.gz` and extract the Cornell archive alongside it.

With Vite running, run the following in a shell with the same data path. VIEWER_URL may override the development URL and CHROME_PATH may select the Chromium executable.

```sh
node tools/compare.mjs "$data"
node tools/check-review.mjs
node tools/slice-cache.mjs
node tools/benchmark.mjs http://127.0.0.1:5173/
```

The comparison command writes the offline review and JSON measurements to the repository's outputs directory. The benchmark accepts additional full URLs for comparisons across builds.
