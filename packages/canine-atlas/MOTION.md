# Motion and moving sections

Use the motion selector above the model to choose Walk, Sit, Sniff, Scratch, Run or Jump. Play starts a walk from the standing pose. Drag the timeline to pause on a pose. The speed control offers full, half and quarter speed. Try **Layers → Sagittal cutaway** and then **Cut all layers** to compare intact structures with the filled section at the same instant. Reset returns to standing.

## Reference observations

The reference clip was a French bulldog agility run at Westminster provided during development. No broadcast frames, audio or athlete likenesses are included. The motion curves were authored by eye. The 22.53–23.08 s view shows a short approach, forepaw tuck, hindlimb thrust, rear limbs trailing in extension, forepaw landing and recovery. The head-on tyre jump at 56.1–56.9 s also shows the forepaws tucked close to the chest. The Jump loop stretches the flight timing for inspection. The camera tracks the dog, so only part of the forward travel appears on screen.

- **Walk and run.** The walking cycle offsets same-side hind and fore contacts by 0.24 of a cycle. The gallop groups the fore contacts and then the hind contacts, with opposite leads and intervals in suspension. See [Canine Locomotive Behavior](https://veteriankey.com/canine-locomotive-behavior/).
- **Jump.** The approach, takeoff, flight, forelimb landing and departure follow the phases discussed by [Pfau et al.](https://www.sciencedirect.com/science/article/pii/S1090023310003540). The simulation does not calculate landing forces.
- **Sit.** A lowering pelvis and flexing hindlimbs reverse the broad sequence described in [a sit-to-stand study in greyhounds](https://pmc.ncbi.nlm.nih.gov/articles/PMC6250835/). The breed, dimensions and movement speed differ.
- **Sniff.** An exploratory neck sweep includes a small 5 Hz head motion as a visual cue, informed by [canine sniff airflow measurements](https://anatomypubs.onlinelibrary.wiley.com/doi/10.1002/ar.20592). The visible displacement is an artistic choice.
- **Scratch.** The dog shifts to seated support, lifts the left rear paw, strokes the shoulder region and returns. [A canine scratching study](https://pmc.ncbi.nlm.nih.gov/articles/PMC5883579/) informed which limb to use. Stroke timing and reach are estimates.

## Geometry and limitations

[motion.js](motion.js) builds 20 transforms for the trunk, head, neck, pelvis, shoulder blades and articulated limbs. It solves two-link chains between shoulder or hip and wrist or hock. The rigid skeletal groups are encoded in [anatomy.js](anatomy.js) and baked into layers.bin. They use the same rigid transforms for the whole meshes and their section samples. [rig.js](rig.js) assigns up to four influences to skin, organ envelopes and other soft tissues. Textures retain standing coordinates.

[clipping.js](clipping.js) constructs the outline from the posed skin. [cage.js](cage.js) intersects a deforming tetrahedral grid with the plane. Each intersection retains its corresponding standing coordinate, so the shader can query the original tissue fields on the flat plane even as the animal bends. Playback invalidates the moving section. Pausing allows it to settle at full resolution. The moving inverse map needs WebGL 2 with a renderable half-float colour buffer.

The rig is kinematic. It does not model muscle contraction, pressure, organ sliding or collisions. The approximate shoulder and hip pivots, short distal limb segments and folded surfaces can produce gaps, overlap or sliding, especially in the scratch and deep flexion. The organ envelopes are constrained by the same coarse deformation grid as the surrounding tissue. The head scan validation in [SCANS.md](SCANS.md) applies to the original standing data only. It cannot establish anatomical accuracy in motion.

Run `npm test` for loop continuity, joint matrices, paw targets and jump sequence checks. These use paw landmarks and do not test every toe or simulate ground reaction forces. With the viewer running, use `node tools/check-motion.mjs` for the moving and paused section passes. Set VIEWER_URL and CHROME_PATH as needed.
