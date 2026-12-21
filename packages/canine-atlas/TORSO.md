# Chest and abdomen

The viewer uses a composite of dogs. The source material available for the torso was segmented geometry. I could not locate an accessible, labelled, full torso CT volume from a French bulldog. This reconstruction has no torso Hounsfield units, patient-specific dimensions or scan of a running dog.

## Sources and reuse

- Pixelbeaker, [Normal canine heart anatomy](https://sketchfab.com/3d-models/normal-canine-heart-anatomy-5b4dec17040248948059e998b46f0b86) and [3D canine anatomy, normal abdomen](https://sketchfab.com/3d-models/3d-canine-anatomy-normal-abdomen-962de878d2e94b75b10075931f0edaa3), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The heart came from a large breed.
- [Vet Atlas by Ketbome](https://github.com/Ketbome/vet-atlas/tree/424cfcc9a559da87847575bbfb5c0e780847d25f) processed the segmentations. Its [reconstruction notes and code](https://github.com/Ketbome/vet-atlas/blob/424cfcc9a559da87847575bbfb5c0e780847d25f/scripts/ct/visceral.py) identify which regions came from scans. The fitted derivative organ surfaces in viscera.bin and layers.bin are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). These terms concern the derived surfaces only.
- [Anatomical considerations for the surgical approach to the canine accessory lung lobe](https://onlinelibrary.wiley.com/doi/full/10.1111/vsu.14010) guided the modelled extension from the right into the left hemithorax.
- [University of Minnesota Canine Cadaver Planar Anatomy](https://vanat.ahc.umn.edu/cadavSlabs/) provided the reference photographs. Only coarse measurements are included. Vascular injections and preserved tissue colours were excluded as colour targets.

## Reconstruction

1. Decode the seven surfaces into millimetres. Fit each independently to the standing sculpture at 18 units per centimetre. Lung width and depth vary along the rib cage. The cranial lung extensions and pylorus are modelled upstream. The fundus/body derive from the gastric contents. Gastric wall and fold thickness are illustrative.
2. Construct a convex pericardial envelope across the vessel root gaps of the segmented heart. The chambers, septum and vessels are modelled inside or alongside this envelope. The convex surface smooths grooves and can overestimate volume. Trim the synthetic ureters and close gaps in the liver and renal surfaces. The renal sinus and medulla are estimates.
3. Rasterize by triangle intersections along parallel rays. Store smoothed signed distances on a 288 × 168 × 168 grid at 0.83 mm spacing. This is the sampling interval after fitting. It conveys no information about the source scanner resolution. Red stores lung, green liver, blue heart and both kidneys in disjoint regions, and alpha stomach.
4. The section shader limits the surfaces against the costal envelope, applies a modelled diaphragm, expands patchy hepatic and pulmonary borders and adds the accessory lobe. The bowel, spleen, bladder and muscle remain approximate. The whole-organ meshes sample the same fields. Small vessels, fissures, tiny gaps and thin walls can differ after surface smoothing.

## Comparison with photographs

The baseline was revision 966b0338. Each pair uses the same plane, camera and mapping of plate to model. The 900 × 600 plates were traced by hand and mirrored horizontally for the head-facing camera. The chest uses inner rib width, spinal canal and sternum. The abdomen uses estimated cavity width and spinal canal to ventral body wall depth. See [the outline coordinates and transforms](tools/torso-metrics.mjs). These comparisons guided the fit. They are not independent validation.

| Minnesota plate | Atlas x | Material | Dice before | Dice after | Centre error before → after, model mm |
| --- | ---: | --- | ---: | ---: | ---: |
| Thorax 8 | 390 | Heart | 0.920 | 0.935 | 2.23 → 0.16 |
| Thorax 8 | 390 | Lungs | 0.620 | 0.711 | 19.55 → 6.60 |
| Abdomen 3 | 535 | Liver | 0.555 | 0.657 | 15.51 → 5.77 |
| Abdomen 3 | 535 | Stomach | 0.586 | 0.690 | 14.04 → 7.31 |
| Abdomen 5 | 570 | Right kidney | 0.490 | 0.737 | 9.08 → 1.94 |
| Abdomen 7 | 600 | Right kidney | 0.465 | 0.701 | 8.74 → 4.53 |
| Abdomen 7 | 600 | Left kidney | 0.764 | 0.897 | 1.02 → 1.53 |

Dice is twice the intersection area divided by the sum of the two areas. GPU labels come from the settled section before the skin stencil. Overlying vessel, airway and fat labels can reduce measured area. The heart mask includes intracardiac blood. Dorsal lung contours on the plate extend beyond the fitted ribs. Hepatic lobe shape, stomach filling and the caudal pole of the right kidney still differ appreciably. The left kidney centre moved 0.51 model mm farther from its trace even as overlap improved. Small differences can be below tracing and registration uncertainty.

## Running

Forearm weights previously extended beneath the sternum. The new blend preserves the brisket, moves the elbow around the ribs during recovery and favours thoracic tissue when the inverse deformation lattice overlaps. The skin and section use the same binding. The 12-phase lung comparison uses a sagittal plane at z = 88, 48.9 mm left of the midline, transformed by the rib cage joint. The lowest standing-to-running Dice rose from 0.882 to 0.997. The pre-stencil label test cannot detect skin clipping, so inspect the rendered midline and lateral views too. These checks measure rig stability. No breathing, cardiac contraction or visceral sliding is simulated.

## Rebuild and inspect

Run from this package with project dependencies, NumPy and SciPy available. The normal viewer build uses the included assets and needs no Python or network access.

```sh
mkdir -p /tmp/atlas-torso
curl -fL https://raw.githubusercontent.com/Ketbome/vet-atlas/424cfcc9a559da87847575bbfb5c0e780847d25f/public/models/dog/visceral.glb -o /tmp/atlas-torso/visceral.glb
node tools/viscera.mjs /tmp/atlas-torso
python3 tools/viscera.py /tmp/atlas-torso
npm test
npm run dev
```

With the development server running, set VIEWER_URL to its origin and optionally CHROME_PATH to a Chromium executable. For a baseline, use a separate checkout with the current readback.js and torso-review.mjs copied into its tools directory, and point VIEWER_URL there for the first capture. Use the updated server for the remaining commands.

```sh
node tools/torso-review.mjs /tmp/atlas-torso/before
node tools/layers.mjs
node tools/torso-review.mjs /tmp/atlas-torso/after
node tools/torso-metrics.mjs /tmp/atlas-torso/before /tmp/atlas-torso/after
node tools/torso-report.mjs /tmp/atlas-torso/before /tmp/atlas-torso/after /tmp/atlas-torso/report.html
```
