// src/scenarios/cut-scratch.js — WP8. Fingernail scratch (SPEC §4.3.1, wounds §2 A, §7 A).
// A 35 um deep, 0.6 mm wide scrape: stratum corneum and upper spinous layer only. It never reaches the papilla
// tips (55 um), so it cannot bleed; the Lewis triple response (red line, flare, weal) follows, then the surviving
// basal layer rebuilds the epidermis from below. No dermal injury, so no scar.

import {
  MIN, HOUR, DAY, DIRECTION_VARIANT, cutPath, cutFaceRef, cutFaceDir, view, applyTracks, derivedZone,
  woundBandMask, scarBandMask, raise, track, r4, REPAIR, coverGauge, emitter, pushActive, PK, phase, registerLabels, removeAll,
  publishCutAnchors, carryForward } from './cut-shared.js'
import { DERIVED } from '../data/anatomy.js'

const PATH_COORD = 2.0 // §4.3.1: path y = 2.0 (along-arm) / x = 2.0 (around-arm)
const DEPTH_MM = 0.035 // §4.3.1, wounds §2 A (fact-checked: stays above the 55 um papilla tips)
const WIDTH_MM = 0.6 // §4.3.1, wounds §2 A
const BAND_EXTRA_MM = 1 // §4.3.1 "woundBand(1 mm)"

const T = { s10: 10, s45: 45, m3: 3 * MIN, h1: HOUR, h24: 24 * HOUR, d3: 3 * DAY, d7: 7 * DAY, d28: 28 * DAY }
const PITCH_UM = DERIVED.corneocytePitchUm // 1.125 um per corneocyte layer (§2.9)

function wound(variants) {
  return { kind: 'abrasion-line', ...cutPath(variants, PATH_COORD), depthMm: DEPTH_MM, widthMm: WIDTH_MM, gapeMm: 0, profile: 'U' }
}

/** Global (Z0) tracks: the flare and the wound itself (no bleeding ever: the epidermis has no vessels). */
function z0Tracks(dry) {
  return {
    // flare: axon-reflex arteriolar dilation spreading past the block edges (lewis1927; wounds §4.2)
    'surface.erythema': [[0, 0], [T.s10, 0], [T.s45, 0.25], [T.h1, 0.05], [T.h24, 0]],
    'vessels.plexusDilation': [[0, 1], [T.s10, 1], [T.s45, 1.3], [T.h1, 1.05], [T.h24, 1]], // design: "subpapillary arterioles dilate"
    'wound.gape': 0,
    'wound.bleed': 0,
    'wound.clot': 0,
    'wound.plane': dry ? 'dry' : 'moist',
    // dry: thin amber crust 0.05 mm at 24 h, off by day 7 (§4.3.1). crust = coverage (SPEC-ERRATA WP1a-6).
    'wound.crustUm': dry ? [[T.h1, 0], [T.h24, 50], [T.d3, 50], [T.d7, 0]] : 0,
    'wound.crust': dry ? [[T.h1, 0], [T.h24, 1], [T.d3, 1], [T.d7, 0]] : 0,
    'surface.crustKind': 'serous', // amber (dried serum) crust, not a blood scab
    // §4.3.1: reepi 0.3 / 0.6 at 24 h, 0.7 / 1 at 3 d, 1 at 7 d; onset 18 h (martin1997)
    'wound.reepi': dry
      ? [[0, 0], [REPAIR.reepiOnsetSec, 0], [T.h24, 0.3], [T.d3, 0.7], [T.d7, 1]]
      : [[0, 0], [REPAIR.reepiOnsetSec, 0], [T.h24, 0.6], [T.d3, 1]],
    // LEAD RESOLUTION LR-2 (SPEC-ERRATA WP8-R3): the surviving basal layer rebuilds the missing layers in place, so
    // the 35 um defect fills from below; full epidermis by 7 d (§4.3.1 "7 d: full epidermis, thin SC"), the cavity
    // is gone and the band shows its normal (thin-SC) stack. Ramps are design values on the table's anchors.
    'wound.regen': dry
      ? [[0, 0], [REPAIR.reepiOnsetSec, 0], [T.d3, 0.4], [T.d7, 1]]
      : [[0, 0], [REPAIR.reepiOnsetSec, 0], [T.d3, 0.8], [T.d7, 1]],
  }
}

/** woundBand(1 mm) tracks: red line, weal, leak, flakes, thin new SC, optional PIH. */
function bandTracks(pih) {
  const t = {
    'sc.flakes': [[0, 0.6], [T.h24, 0.3], [T.d3, 0.4], [T.d7, 0.2], [T.d28, 0]], // lifted flakes; "partly flaking" at 3 d (wounds §7 A)
    'vessels.lumen': [[0, 1], [T.s10, 1.4], [T.m3, 1.4], [T.h1, 1.15], [T.h24, 1]], // capillary lumen 6 -> ~10 um (lewis1927)
    'dermis.mastDegran': [[0, 0], [T.s10, 0.5], [T.h1, 0.4], [T.h24, 0]], // histamine drives the triple response (wounds §4.2)
    'dermis.edema': [[0, 0], [T.s45, 0], [T.m3, 0.4], [T.h1, 0.3], [T.h24, 0]],
    // weal ~0.1 mm (wounds §7 A) IN TOTAL: the dermal oedema (0.4) already thickens the dermis by ~80 um, so only the
    // remainder is extra elevation (QC CUT-12: 100 + oedema gave 186 um at 3 min, 145 um at 1 h)
    'surface.extraElevUm': [[0, 0], [T.s45, 0], [T.m3, 20], [T.h1, 15], [T.h24, 0]],
    'surface.elevDermal': 1, // the weal is dermal oedema (SPEC-ERRATA RV-2)
    'vessels.leak': [[0, 0], [T.s45, 0], [T.m3, 0.5], [T.h1, 0.25], [T.h24, 0]],
    'dermis.infiltrate.neut': [[0, 0], [T.m3, 0], [T.h1, 0.2], [T.h24, 0.3], [T.d3, 0.1], [T.d7, 0]], // mild peak ~24 h (wounds §4.5)
    'sc.thicknessUm': [[0, 18], [T.d3, 18], [T.d7, 12], [T.d28, 18]], // thin new SC at 7 d (§4.3.1)
  }
  if (pih) {
    t['surface.pigment.kind'] = 'pih'
    t['surface.pigment.amount'] = [[0, 0], [T.d7, 0], [T.d28, 0.25]] // a faint brown halo over the inflamed band
    t['dermis.infiltrate.melanophage'] = [[0, 0], [T.d7, 0], [T.d28, 0.3]]
  }
  return t
}
// PIH concentrates on the injured line itself (0.6 mm), where the basal layer was inflamed most: a faint brown line
// at 4 weeks (QC CUT-15; at 0.25 spread over the 2.6 mm band it did not show)
const PIH_LINE = [[0, 0], [T.d7, 0], [T.d28, 0.55]]
const BAND_ERYTHEMA = [[0, 0], [T.s10, 0.5], [T.s45, 0.5], [T.m3, 0.45], [T.h1, 0.2], [T.h24, 0.15], [T.d3, 0.2], [T.d7, 0.1], [T.d28, 0]]

function update(state, sec, env, variants) {
  const dry = variants.care !== 'moist'
  const w = wound(variants)
  state.wound = w
  state.overlays.rstl = true
  const z0 = state.zones[0]
  applyTracks(z0.fields, z0Tracks(dry), sec)

  // a soft ridge, not a mesa: dome profile, wider feather (QC CUT-12)
  const band = derivedZone(state, { id: 'Z1', label: 'Scratch line', mask: woundBandMask(BAND_EXTRA_MM), feather: 0.5, profile: 'dome' }, z0.fields)
  applyTracks(band.fields, bandTracks(variants.pih === 'on'), sec)
  raise(band.fields, 'surface.erythema', track(sec, BAND_ERYTHEMA))
  band.fields.sc.layers = Math.round(band.fields.sc.thicknessUm / PITCH_UM)
  if (variants.pih === 'on') {
    const line = derivedZone(state, { id: 'Z2', label: 'Pigmented line', mask: scarBandMask(w, WIDTH_MM), feather: 0.15 }, band.fields)
    line.fields.surface.pigment.amount = r4(track(sec, PIH_LINE))
  }

  const reepi = z0.fields.wound.reepi
  state.gauges.push(coverGauge('cover', 'Epithelial cover', reepi))

  const p = state.particles
  pushActive(p, sec, emitter(PK.HISTAMINE, { kind: 'surface', zone: 'Z1' }, band.fields.dermis.mastDegran, 11, 0, T.h1, 'Z1'))
  pushActive(p, sec, emitter(PK.RBC_FLOW, { kind: 'vessel', which: 'loops' }, band.fields.vessels.lumen, 12, 0, T.h24, 'Z1'))
  pushActive(p, sec, emitter(PK.NEUTROPHIL_CRAWL, { kind: 'wound' }, band.fields.dermis.infiltrate.neut, 13, T.h1, T.d3))
  // front speed ratio moist : dry = 0.5 : 0.25 mm/day (winter1962) -> crawl rates in that ratio
  const crawl = reepi < 1 ? (dry ? REPAIR.reepiDryMmPerDay : REPAIR.reepiMoistMmPerDay) : 0
  pushActive(p, sec, emitter(PK.KERATINOCYTE_CRAWL, { kind: 'wound' }, crawl, 14, REPAIR.reepiOnsetSec, T.d7))
  state.props = { reepi: r4(reepi) }
}

function keyframes(variants) {
  const dry = variants.care !== 'moist'
  const faceMain = view(cutFaceRef(variants, PATH_COORD, 0.08), cutFaceDir(variants, 0.32, 0.2), 1.05, 0.92)
  const cellMag = (d, H = 0.16) => view(cutFaceRef(variants, PATH_COORD, d), cutFaceDir(variants, 0.25, 0.2), H)
  return [
    { sec: 0, label: '0 s', caption: 'Only the epidermis is scraped: no vessels, so no blood, but nerves sting.', view: faceMain, magnifier: cellMag(0.04), highlights: ['ienf', 'stratum-corneum', 'rstl'] },
    { sec: T.s10, label: '10 s', caption: 'A red line: capillaries widen along the scratch.', magnifier: cellMag(0.07, 0.25), highlights: ['capillary-loop'] },
    { sec: T.s45, label: '45 s', caption: 'The flare: a nerve reflex widens vessels around it.', view: view(cutFaceRef(variants, PATH_COORD, 0.25), cutFaceDir(variants, 0.95, 0.3), 5.5), highlights: ['sup-plexus'] },
    { sec: T.m3, label: '3 min', caption: 'Plasma leaks out; the line swells into a weal.', view: cellMag(0.18, 2), magnifier: cellMag(0.12, 0.3), highlights: ['papillary-dermis'] },
    { sec: T.h1, label: '1 h', caption: 'Histamine from mast cells fades; the weal settles.', view: faceMain, highlights: ['mast-cell'] },
    { sec: T.h24, label: '24 h', caption: 'The surviving basal layer rebuilds the missing layers from below.', view: view(cutFaceRef(variants, PATH_COORD, 0.046, -0.22), cutFaceDir(variants, 0.24, 0.13), 0.42), magnifier: cellMag(0.05), highlights: dry ? ['scab', 'basal-cell'] : ['basal-cell', 'epithelial-tongue'] },
    { sec: T.d3, label: '3 d', caption: 'Kept moist, it closes about twice as fast.', highlights: dry ? ['scab', 'epithelial-tongue'] : ['epithelial-tongue'] },
    { sec: T.d7, label: '7 d', caption: dry ? 'The crust lifts off a full, thin-skinned epidermis.' : 'A full epidermis again, with a thin new dead layer.', view: faceMain, highlights: ['stratum-corneum'] },
    { sec: T.d28, label: '28 d', caption: 'Only the epidermis was hurt, not the dermis, so no scar forms.', view: faceMain, magnifier: cellMag(0.05), highlights: variants.pih === 'on' ? ['melanocyte'] : ['basal-cell'] },
  ]
}

const SOURCES = ['lewis1927', 'winter1962', 'hinman1963', 'martin1997', 'weisel2005']
const LIVE = new WeakMap()

export default {
  id: 'cut-scratch',
  mode: 'cuts',
  title: 'Fingernail scratch',
  subtitle: 'Only the epidermis is scraped',
  priority: 'P0',
  clock: { kind: 'log', spanSec: 28 * DAY, tauSec: 5 },
  playSeconds: 45,
  variants: [
    DIRECTION_VARIANT,
    { key: 'care', label: 'Care', options: [{ value: 'dry', label: 'Left dry' }, { value: 'moist', label: 'Kept moist' }], default: 'dry' },
    { key: 'pih', label: 'Post-inflammatory pigment', options: [{ value: 'off', label: 'Off' }, { value: 'on', label: 'On' }], default: 'off' },
  ],
  keyframes: (variants) => carryForward(keyframes(variants)),
  /** Timeline phase bands (SPEC-ERRATA WP8-1). No haemostasis: nothing bleeds. */
  phases: () => [phase('inflammation', T.s10, T.d3), phase('proliferation', REPAIR.reepiOnsetSec, T.d7)],
  sources: SOURCES,
  caveats: [
    'Triple-response timings are classic observations (Lewis 1927); flare size varies between people.',
    'Healing speeds are estimates; the moist advantage comes partly from pig data (Winter 1962).',
    'The positions of cells in the scratch are illustrative.',
  ],
  enter(ctx, variants) {
    const coord = PATH_COORD
    const along = variants.direction !== 'around-arm'
    const live = { labels: [], anchors: [], pins: [] }
    live.anchors = publishCutAnchors(ctx, variants, coord)
    live.labels = registerLabels(ctx, [
      { id: 'clot', anchor: 'brick:fibrin', kind: 'cell' },
      // the scratch never bled: its amber crust is dried plasma, not a blood scab (QC CUT-13)
      { id: 'scab', anchor: 'CUT.crust', kind: 'face', def: { text: 'Serous crust', description: 'Dried plasma from the weeping scratch; no blood was lost.' } },
      { id: 'epithelial-tongue', anchor: 'CUT.front', kind: 'face' },
    ], SOURCES)
    if (ctx.micro?.pinRegion) live.pins.push(ctx.micro.pinRegion({ center: along ? [-4.9, coord, -0.04] : [coord, -4.9, -0.04], radius: 0.3, id: 'cut-scratch' }))
    LIVE.set(ctx, live)
  },
  update,
  exit(ctx) {
    const live = LIVE.get(ctx)
    if (!live) return
    removeAll(live.labels)
    for (const rm of live.anchors.splice(0)) rm()
    for (const un of live.pins.splice(0)) un()
    LIVE.delete(ctx)
  },
}
