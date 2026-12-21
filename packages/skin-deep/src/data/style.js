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
    exposure: 1.0,
    background: Object.freeze({ top: '#2B2E33', bottom: '#121315' }), // dark neutral gradient
    environment: 'room', // RoomEnvironment PMREM
    environmentIntensity: 0.12, // RoomEnvironment radiance scale (prefiltered; r160 has no scene.environmentIntensity)
  }),
  lights: Object.freeze({
    // §1.5: key light from behind the hairs (+x, high) so backlit strawberry-blonde hairs glow.
    key: Object.freeze({ color: '#FFF4E6', intensity: 2.2, dir: Object.freeze([0.62, 0.18, 0.76]) }),
    fill: Object.freeze({ color: '#DDE6F2', intensity: 0.4, dir: Object.freeze([-0.7, -0.5, 0.5]) }), // lights the two default-view cut faces
    rim: Object.freeze({ color: '#FFE2C4', intensity: 0.6, dir: Object.freeze([0.2, 0.9, 0.35]) }),
    hemi: Object.freeze({ sky: '#E9EEF5', ground: '#3A2F2A', intensity: 0.2 }),
    shadowMapSize: 2048, // tier 2 only (§5.6)
  }),
  skin: Object.freeze({
    // LEAD RESOLUTION LR-13 (WP1b-6): AgX stays the default; the skin material takes its base albedo from HERE,
    // not from palette skinSurfaceAlbedo, so the in-situ target #B79177 (dE <= 5) is reached under AgX. Starting
    // value from the WP1b measurement (same hue family as #C29C82, §7.5); WP2 reports the value its wrap-SSS
    // material needs and the lead / Fable pass edits it here.
    albedo: '#B48765',
    roughnessDry: 0.55, // §5.7
    roughnessGloss: 0.35,
    sheen: 0.3,
    sheenRoughness: 0.6,
    clearcoatFilm: Object.freeze([0.4, 0.8]), // by film.wet / kind (§5.7)
    clearcoatRoughness: 0.2,
    wrapSss: Object.freeze([0.45, 0.22, 0.15]), // per-channel wrap (§5.7)
    normalStrength: 1.0,
  }),
  section: Object.freeze({
    boundaryAaPx: 1.0, // fwidth-based anti-aliasing width of layer boundaries
    roughness: 0.8,
    hatchContrast: 0.06,
  }),
  glass: Object.freeze({ opacityFacing: 0.08, opacityGrazing: 0.35, fresnelPower: 3.0, tint: '#F4F1EC' }), // §5.7
  hair: Object.freeze({
    roughness: 0.32,
    shiftR: -0.06,
    shiftTrt: 0.09,
    backscatter: 0.8,
    trtStrength: 0.6,
  }),
  cells: Object.freeze({ roughness: 0.6, rimLight: 0.25, nucleusContrast: 1.0 }),
  particles: Object.freeze({ opacity: 0.85, size: 1.0 }),
  ui: Object.freeze({
    labelFont: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    labelSizePx: 13,
    accent: '#F2B880',
    highlight: '#FFD9A8',
    leaderColor: 'rgba(255,255,255,0.55)',
  }),
})

export default STYLE
