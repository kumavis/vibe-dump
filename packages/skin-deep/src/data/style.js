// src/data/style.js — visual-only constants (lights, exposure, tone mapping, material parameters).
// WP1 during the build; handed to the Fable style pass after integration (SPEC §5.1, §5.18 step 5).
// Design constants only: no geometry, size, count or depth may live here (§7.5). Pure data.

export const STYLE = Object.freeze({
  renderer: Object.freeze({
    toneMapping: 'AgX', // 'AgX' | 'ACES' (§5.7: default AgX, decided by the Fable pass)
    // WP1b measurement (debug fallback, default view, flat MeshStandardMaterial roughness 0.55, this light rig):
    //   AgX  exposure 1.0,  albedo skinSurfaceAlbedo #C29C82 -> #B09887, dE76 8.4 from the target #B79177 (desaturated)
    //   AgX  exposure 1.05, albedo #B48765                     -> #AC8E78, dE76 4.6
    //   ACES exposure 0.75, albedo skinSurfaceAlbedo #C29C82 -> #B49378, dE76 2.2
    // AgX stays the default (§5.7); the Fable pass decides (SPEC-ERRATA WP1b-6).
    // QC A10 (measured at the default Block view, tier 1, 1280 x 800, median patches): the plain r160 AgX roughly halved
    // the chroma of mid-bright albedos (skin top L62 a7.7 b13.5, dE76 6.6 from #B79177; reticular dermis on the cut
    // faces a neutral grey L65-67; fat khaki L64 b27-31). The AgX look restores it: saturation 1.35 after the sigmoid
    // (renderer.js installAgxLook; Blender "Punchy" is 1.4 with power 1.35). With the face fill below: skin top
    // L64.8 a11.5 b18.9 (dE76 2.0), dermis faces L69-78 cream (a6-8 b7-13), fat L76-77 b33-39 yellow. AgX stays.
    // Look-dev pass, measured the same way (default Block view, tier 1): skin top L63.2 a10.5 b19.8 (dE76 0.6 from
    // #B79177, tools/check-wp2.mjs), dermis shadow / lit face L72.9 / 80.0, fat 67.1 / 74.0 (b 40-41), muscle
    // 32.3 / 38.6 (#931E18 / #A5322A; palette #8E2F2C), backdrop #23221E.
    // Exposure up with the key down, plus a look power > 1 for a toe: the cut faces take light instead of emitting it
    // and the muscle reads deep red, not tomato.
    exposure: 1.3,
    agxLook: Object.freeze({ saturation: 1.3, power: 1.26 }),
    // radial studio backdrop (warm charcoal): stops 0 -> glow, 0.45 -> mid, 1 -> edge; centre in canvas fractions,
    // radius as a fraction of the canvas width. The vignette lives in the backdrop only (never over the tissue).
    background: Object.freeze({ glow: '#46423D', mid: '#24231F', edge: '#0E0E0F', center: Object.freeze([0.5, 0.42]), radius: 0.78 }),
    // table under the block: a warm pool of light and the block's contact shadow (display surface, not anatomy;
    // z just under the block bottom, size / reach in mm of the display plane)
    ground: Object.freeze({ z: -10.04, size: 34, light: '#5A544C', lightAlpha: 0.5, shadowAlpha: 0.75, reach: 4.5 }),
    environment: 'room', // RoomEnvironment PMREM
    environmentIntensity: 0.12, // RoomEnvironment radiance scale (prefiltered; r160 has no scene.environmentIntensity)
  }),
  lights: Object.freeze({
    // §1.5: key light from behind the hairs (+x, high) so backlit strawberry-blonde hairs glow.
    key: Object.freeze({ color: '#FFF4E6', intensity: 1.2, dir: Object.freeze([0.62, 0.18, 0.76]) }),
    // QC A10: a low, warm camera-side fill lights the cut faces (it was 0.4 from 45 deg up and blue, so the pearly
    // dermis read grey and the fat khaki). Look-dev: it is turned toward -y, so at the default view (camera along
    // -0.62, -0.55, 0.56) the right face is lit and the left face sits in soft shadow (about 1 : 0.9 in L); the rim
    // stands opposite the default camera to back-light the hairs. No fourth light (the hair shader loops them).
    fill: Object.freeze({ color: '#FFEBD8', intensity: 2.9, dir: Object.freeze([-0.36, -0.90, 0.24]) }),
    rim: Object.freeze({ color: '#FFDDB8', intensity: 1.1, dir: Object.freeze([0.60, 0.55, 0.30]) }),
    hemi: Object.freeze({ sky: '#F2F0EC', ground: '#3A2F2A', intensity: 0.35 }),
    shadowMapSize: 2048, // tier 2 only (§5.6)
  }),
  skin: Object.freeze({
    // LEAD RESOLUTION LR-13 (WP1b-6): AgX stays the default; the skin material takes its base albedo from HERE,
    // not from palette skinSurfaceAlbedo, so the in-situ target #B79177 (dE <= 5) is reached under AgX. Starting
    // value from the WP1b measurement (same hue family as #C29C82, §7.5); WP2 reports the value its wrap-SSS
    // material needs and the lead / Fable pass edits it here.
    albedo: '#AA8F74',
    roughnessDry: 0.6, // §5.7
    roughnessGloss: 0.35,
    sheen: 0.3,
    sheenRoughness: 0.6,
    clearcoatFilm: Object.freeze([0.4, 0.8]), // by film.wet / kind (§5.7)
    clearcoatRoughness: 0.2,
    wrapSss: Object.freeze([0.6, 0.34, 0.26]), // per-channel wrap (§5.7)
    // share of the microrelief removed from the DIFFUSE normal (sub-surface blur; specular keeps it). Far-field only:
    // it fades out between 2 and 0.2 um per px, so the furrow walls keep their modelling at Epidermis / Cell zoom
    diffuseSoften: 0.7,
    // (polish) what stays of that blur at Epidermis / Cell zoom: light scatters hundreds of um under the skin, so a
    // 20-50 um furrow wall never shades like a moulded bevel (the 'chocolate bar'); the furrow-floor absorption and
    // the specular normal carry the relief
    diffuseSoftenNear: 0.55,
    roughnessNear: 0.82, // dry intact skin once the microrelief is resolved geometry (matte corneocyte faces)
    // (polish 2) [gain, haze] added to the albedo over the same ramp: the surface scatter the far-field specular lobe
    // carried, so the skin keeps one tone from the Block view to single corneocytes (measured, see surface.js)
    nearTone: Object.freeze([0.14, 0.055]),
    plateTone: 0.14, // +/- tone range of single corneocyte plates on the surface at SC zoom (INT-6 mosaic)
    furrowWarm: Object.freeze([0.03, 0.075, 0.09]), // per-channel furrow-floor absorption (warm, not grey)
    normalStrength: 1.0,
    mottle: Object.freeze([0.05, 0.035]),
    woundSheen: 0.045, // slope amplitude of the wet, uneven top of a fresh clot / granulation bed (specular only: glints, not relief) // natural tone variation: amplitude of the ~1.3 mm and ~0.3 mm octaves (mean-preserving)
  }),
  section: Object.freeze({
    boundaryAaPx: 1.0, // fwidth-based anti-aliasing width of layer boundaries
    roughness: 0.8,
    hatchContrast: 0.06,
    glow: 0.27, // subsurface glow of cut tissue (fraction of the albedo, emissive)
    emboss: 1.6, // screen-space relief of the cut face from its own tone (wet, uneven cut; shading only; off in H&E)
    embossMax: 0.06, // cap of the tone step per px that embosses (layer borders do not turn into bevels)
    envIntensity: 2.0, // x STYLE.renderer.environmentIntensity on the cut faces (wet sheen)
    roughnessScale: 1.15, // (polish: 1.0 put a blown, hazy highlight over a third of a face seen face-on) x the per-tissue roughness of glsl/section.glsl.js (the table there is the look-dev one)
    specular: 0.45, // x the 4 % dielectric F0 (soft tissue, n ~ 1.4: 2.8 %; lower still: a real cut is uneven, its glints small)
    depthFalloff: 0.14, // darkening of the faces from the skin top to the block bottom (top-light falloff)
    membrane: Object.freeze([0.76, 0.8]), // cell-mosaic membrane tone (x albedo) and weight
    // reticular-dermis weave on the cut face (living colours): noise band of the clefts between collagen bundles
    // [lo, hi] and their depth of tone (warm; the bundles keep the layer colour)
    weave: Object.freeze([0.36, 0.52, 0.2, 0.09]),
    // (polish 2) adipocyte droplet shading on the cut face: [depth of tone, rim width um, mean of the rim profile over a
    // cell (keeps the lobule tone unchanged)]
    adipocyte: Object.freeze([0.22, 16, 0.3]),
    dermalCellBody: 0.5, // share of the membrane tone inside a dermal fibroblast's body (living colours)
    dermalNucleus: 0.7, // nucleus weight of dermal fibroblasts (0.4 in the packed epidermis)
  }),
  // §5.7; look-dev: clear centre, defined edges, matte interior. layerTint = share of the layer colour in the Glass
  // layer shells; facet = share of the per-triangle normal kept in the skin shell's fresnel; tubeRoughness = floor of
  // the roughness of the interior tubes (vessels, glands, nerves) so they do not read as plastic pipes
  glass: Object.freeze({
    opacityFacing: 0.05, opacityGrazing: 0.42, fresnelPower: 2.2, tint: '#E9E4DC', layerTint: 0.3, facet: 0.25, tubeRoughness: 0.6,
    // (polish) depth cue inside the Glass block: interior structures fade toward the backdrop with distance behind the
    // target. clear / depth in visible heights H (clear to `clear` x H behind the target, gone `depth` x H further);
    // full strength at fields <= fullH mm, none at >= maxH mm (the Block view keeps every structure at full colour)
    depthFade: Object.freeze({ color: '#161514', clear: 0.15, depth: 1.5, fullH: 6, maxH: 14 }),
    // opacity of the three translucent interior sheets (fat septa, superficial fascia, dermis-fat interface): faint
    // veils, not grey panes stacked into a fog of shards
    sheetOpacity: Object.freeze([0.08, 0.12, 0.06]),
  }),
  hair: Object.freeze({
    roughness: 0.24,
    shiftR: -0.06,
    shiftTrt: 0.09,
    backscatter: 1.0, // core of a back-lit fibre; x (1 + edgeGlow) at its silhouette
    trtStrength: 0.9,
    rStrength: 2.4,
    diffuseWrap: 0.3,
    ambient: 0.05,
    edgeGlow: 3.0, // back-lit silhouette gain at the fibre edges (translucent cortex)
    coreShade: 0.35, // front-lit darkening toward the fibre edges (reads round, not ribbon)
    shadeFloor: 0.3, // diffuse left on the side of the fibre turned away from a light (round, not ribbon)
    diffuse: 0.7, // diffuse gain: the glints, not a chalky body colour, carry the brightness of a fine pale hair
  }),
  // cell-scale beads (micro/glsl/cells.glsl.js): membrane rim gain and the living-palette nucleus opacity
  cells: Object.freeze({ rimLight: 0.18, nucleusAlpha: 0.72 }),
  particles: Object.freeze({ opacity: 0.85, size: 1.0 }),
  // reference copy of the chrome tokens (the live values are the CSS custom properties of src/ui/style.css; nothing
  // reads this block). Teal is the only cool colour on screen; never a peach accent (it camouflages against skin).
  ui: Object.freeze({
    labelFont: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    labelSizePx: 13,
    accent: '#8CC9C1',
    highlight: '#F4EFE7',
    leaderColor: 'rgba(250,246,240,0.92)',
  }),
})

export default STYLE
