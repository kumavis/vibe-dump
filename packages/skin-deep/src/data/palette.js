// src/data/palette.js — SPEC §2.11 natural in-vivo colours (Living) and the H&E teaching palette.
// Values are albedo starting points; the Fable style pass may retune within the hue family (§2.11, §7.5).
// Pure data (Node-importable, §5.1).

/** Living palette rows: hex, optional alpha (number or [lo, hi]), note, conf, src (verbatim from §2.11). */
export const LIVING = Object.freeze({
  skinSurfaceTarget: { hex: '#B79177', note: 'rendered in-situ target, dE <= 5 under default light', conf: 'M', src: 'chardon1991, delbino2013' },
  skinSurfaceAlbedo: { hex: '#C29C82', note: 'starting albedo before wrap-SSS; tune to hit target', conf: 'L', src: 'design' },
  skinSurfaceVolarRef: { hex: '#C9AB96', note: 'comparison swatch only', conf: 'M', src: 'hair-pilosebaceous §7' },
  stratumCorneum: { hex: '#EFE4D2', alpha: 0.3, note: 'alpha 0.30; dry/scaly #F7F3EC; hydrated -> alpha 0.12', conf: 'M', src: 'cell §8' },
  stratumCorneumDry: { hex: '#F7F3EC', note: 'dry/scaly variant of stratumCorneum', conf: 'M', src: 'cell §8' },
  viableEpidermis: { hex: '#E6C3A5', alpha: 0.5, note: 'alpha 0.5', conf: 'M', src: 'cell §8' },
  basalMelaninBand: { hex: '#A9764F', note: '', conf: 'M', src: 'cell §8' },
  melanosomeEu: { hex: '#4B2E1E', note: '', conf: 'M', src: 'cell §8' },
  melanosomePheo: { hex: '#8A4A2B', note: '', conf: 'M', src: 'cell §8' },
  papillaryDermis: { hex: '#E8B2A6', note: 'pink from capillary blood', conf: 'M', src: 'cell §8' },
  reticularDermis: { hex: '#F1E5DC', note: 'pearly white', conf: 'H', src: 'cell §8' },
  collagenBundle: { hex: '#F4EEE6', note: '', conf: 'M', src: 'cell §8' },
  elasticFibre: { hex: '#E8D49A', note: '', conf: 'M', src: 'cell §8' },
  solarElastosis: { hex: '#CFC08C', note: 'grey-yellow amorphous (Living); never directly under the epidermis', conf: 'M', src: 'cell §8' },
  subcutaneousFat: { hex: '#F0CD6B', range: ['#F2D27E', '#E8BD4F'], note: 'range #F2D27E-#E8BD4F, translucent lobules', conf: 'H', src: 'cell §8' },
  septumFascia: { hex: '#ECE9E3', note: 'silvery white; deep fascia #E6E4DE, glistening', conf: 'H', src: 'cell §8' },
  deepFascia: { hex: '#E6E4DE', note: 'deep fascia, glistening (septumFascia row)', conf: 'H', src: 'cell §8' },
  muscle: { hex: '#8E2F2C', note: 'deep red-brown, fibre striation texture', conf: 'L', src: 'design (no report value)' },
  arteriole: { hex: '#C0282D', note: '', conf: 'H', src: 'cell §8' },
  venule: { hex: '#6E1F2E', note: '', conf: 'H', src: 'cell §8' },
  capillary: { hex: '#D25A5A', note: '', conf: 'M', src: 'cell §8' },
  rbc: { hex: '#D8584A', alpha: 0.8, note: 'alpha 0.8; single RBCs are pale orange-red', conf: 'M', src: 'cell §8' },
  lymphatic: { hex: '#F4EFD8', alpha: 0.35, note: 'alpha 0.35', conf: 'L', src: 'design' },
  nerve: { hex: '#F5F1E6', note: '', conf: 'H', src: 'cell §8' },
  sweatCoil: { hex: '#E7C5B4', note: '', conf: 'L', src: 'cell §8' },
  sebaceousGland: { hex: '#F2E2B8', note: '', conf: 'L', src: 'design' },
  sebum: { hex: '#F3E6B3', alpha: 0.4, note: 'alpha 0.4', conf: 'M', src: 'cell §8' },
  arrectorPili: { hex: '#C99383', note: 'smooth muscle, pale', conf: 'L', src: 'design' },
  hairRoot: { hex: '#AF825F', note: '', conf: 'L/M', src: 'hair §7' },
  hairMid: { hex: '#C4986F', note: '', conf: 'L/M', src: 'hair §7' },
  hairTip: { hex: '#D8B690', note: 'sun-bleached distal third, alpha taper last 1-2 mm', conf: 'L/M', src: 'hair §7' },
  hairGlint: { hex: '#F3DDBA', note: 'R lobe; TRT/backlight tint #E0A878', conf: 'L/M', src: 'hair §7' },
  hairGlintTrt: { hex: '#E0A878', note: 'TRT/backlight tint (hairGlint row)', conf: 'L/M', src: 'hair §7' },
  hairVellus: { hex: '#CDB195', alpha: [0.35, 0.5], note: 'alpha 0.35-0.5', conf: 'L/M', src: 'hair §7' },
  hairBulb: { hex: '#9B6D4F', note: 'anagen matrix cap only', conf: 'L/M', src: 'hair §7' },
  hairClub: { hex: '#EDE6DA', note: 'telogen club, unpigmented', conf: 'M', src: 'hair §7' },
  hairPapilla: { hex: '#C98A86', note: '', conf: 'L', src: 'hair §7' },
  cellCytoplasm: { hex: '#F2E6E0', alpha: 0.15, note: 'alpha 0.15 (living cells are near-transparent)', conf: 'L', src: 'cell §8' },
  cellNucleus: { hex: '#B8A6B8', alpha: 0.4, note: 'alpha 0.4', conf: 'L', src: 'cell §8' },
  interstitialFluid: { hex: '#CFE3EE', alpha: 0.25, note: 'alpha 0.25 (oedema, spongiosis, vesicle)', conf: 'L', src: 'design' },
  erythemaTint: { hex: '#D9534F', note: 'multiply into surface/papillary by `erythema`', conf: 'M', src: 'design' },
  psoriasisPlaque: { hex: '#E08A7A', note: 'salmon pink', conf: 'M', src: 'diseases §11.4' },
  psoriasisScale: { hex: '#F2F2EE', note: 'silvery white, air between lamellae', conf: 'M', src: 'diseases §11.4' },
  serousCrust: { hex: '#E2B55A', note: 'yellow serous crust (keep distinct from an impetigo "honey" crust, which is not modelled)', conf: 'M', src: 'diseases §2' },
  clotFresh: { hex: '#7A1518', note: '', conf: 'M', src: 'wounds §8' },
  scab: { hex: '#3B1E12', note: 'dried crust, brown-black', conf: 'M', src: 'wounds §8' },
  serum: { hex: '#F2E2A0', note: 'pale straw', conf: 'M', src: 'wounds §8' },
  fibrinBase: { hex: '#F1E9C8', note: 'glistening; NOT pus', conf: 'M', src: 'wounds §8' },
  pus: { hex: '#EDE0A6', note: 'opaque cream-yellow', conf: 'M', src: 'wounds §8' },
  granulation: { hex: '#B8333A', note: 'beefy red, granular', conf: 'M', src: 'wounds §8' },
  scarImmature: { hex: '#D98C8C', note: '', conf: 'M', src: 'wounds §8' },
  scarMature: { hex: '#CBB09E', note: 'paler than surrounding skin', conf: 'M', src: 'wounds §8' },
  // QC CUT-14: a mature scar in CROSS-SECTION is dense, relatively avascular collagen laid parallel to the surface:
  // glassy, whiter than the pearly reticular dermis (#F1E5DC) beside it. scarMature stays the surface (in-vivo) colour.
  scarMatureSection: { hex: '#F8F4EE', note: 'cut face of a mature scar: glassy white, lighter than reticularDermis; fibres parallel to the surface', conf: 'L/M', src: 'wounds §7-8 (design)' },
  naevus: { hex: '#7A5238', note: 'uniform medium brown', conf: 'M', src: 'diseases §11.4' },
  melanomaColours: { hex: ['#8B5A3C', '#3E2418', '#141010', '#6F7C8F', '#D98A8A'], note: 'tan, dark brown, black, blue-grey, pink', conf: 'M', src: 'diseases §11.4' },
  akScale: { hex: '#EDE3C8', note: 'yellow-white adherent', conf: 'M', src: 'diseases §11.4' },
  hyphae: { hex: '#F6F3EA', alpha: 0.8, note: 'alpha 0.8', conf: 'L', src: 'design' },
  neutrophilLiving: { hex: '#EEE8E8', note: '', conf: 'L', src: 'design' },
  uvbPhoton: { hex: '#8F5BFF', note: 'design', conf: '', src: '' },
  uvaPhoton: { hex: '#C7A6FF', note: 'design', conf: '', src: '' },
  waterVapour: { hex: '#CFE8FF', alpha: 0.4, note: 'alpha 0.4', conf: '', src: 'design' },
  // "film.humectant / occlusive / ceramide / sunscreen / lather" row, alpha 0.25-0.5 (design)
  filmHumectant: { hex: '#E9F2F7', alpha: [0.25, 0.5], note: 'film.humectant', conf: '', src: 'design' },
  filmOcclusive: { hex: '#F5E7B0', alpha: [0.25, 0.5], note: 'film.occlusive', conf: '', src: 'design' },
  filmCeramide: { hex: '#F1E2C6', alpha: [0.25, 0.5], note: 'film.ceramide', conf: '', src: 'design' },
  filmSunscreen: { hex: '#FAFAF5', alpha: [0.25, 0.5], note: 'film.sunscreen', conf: '', src: 'design' },
  filmLather: { hex: '#FFFFFF', alpha: [0.25, 0.5], note: 'film.lather', conf: '', src: 'design' },
  // LEAD RESOLUTIONS (SPEC-ERRATA LR-12, from WP8-6): scenario props with no §2.11 row
  suture: { hex: '#1F2A44', note: 'blue-black 4-0 monofilament (nylon/polypropylene dyed thread)', conf: 'M', src: 'design (WP8-6)' },
  gauze: { hex: '#F7F5F0', note: 'white cotton gauze (pressure ghost)', conf: 'M', src: 'design (WP8-6)' },
})

/** H&E teaching palette (`palette = 'he'`, §2.11). The UI must label it "H&E stain colours (not living colours)". */
export const HE = Object.freeze({
  nuclei: '#3B2A7A',
  cytoplasm: '#E58FB6',
  collagen: '#E58FB6',
  stratumCorneum: '#F2A3C6',
  rbc: '#E0335A',
  fat: '#F7F0F4', // empty adipocytes
  elastosis: '#9AA6C8', // blue-grey
  muscle: '#D86A9A',
  serum: '#F6D3E2', // pale eosinophilic blister / oedema fluid (LR-1 BLISTER layer; design)
})

export const HE_LABEL = 'H&E stain colours (not living colours)'

/** Flat key -> hex map of the Living palette (env.P, §5.10). */
export const P = Object.freeze(Object.fromEntries(Object.entries(LIVING).map(([k, r]) => [k, r.hex])))

/** '#RRGGBB' -> [r, g, b] in 0..1 (sRGB, not linearised). */
export function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

/** sRGB 0..1 -> linear 0..1 (for shader uniforms when the renderer works in linear space). */
export function srgbToLinear(c) {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}

/** Living colour for a key as linear RGB (convenience for materials). */
export function linearRgb(key) {
  return hexToRgb(LIVING[key].hex).map(srgbToLinear)
}
