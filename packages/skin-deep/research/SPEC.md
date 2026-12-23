# Skin Deep: authoritative BUILD SPECIFICATION

Status: **FROZEN v1.0** (2026-12-21). Lead architect / QC. Every engineer builds against this document and
nothing else. The seven research reports in this folder are the evidence base; where they disagree, **this
document wins** and the reconciliation is recorded in §2.0. If you find an error, do not "fix" it locally:
file it in `research/SPEC-ERRATA.md` (lead-owned) and keep building against the frozen value.

Conventions used throughout:

- **Conf.**: H = several concordant sources or site-specific measurement; M = solid general data or one
  site-specific study; L = estimate, extrapolation or debated. L values carry an "estimate" badge in the UI.
- **Site**: DF = measured on the dorsal forearm; F = forearm, side unknown or volar; G = general body data
  used as a fallback; D = derived in this spec (arithmetic shown).
- **Sources** are ids into `src/data/sources.js` (Appendix A). No other citation may appear anywhere in the
  app. Never invent one. If a number has no source id, it must be marked `D` (derived) or `design`.
- Units: world unit **1 mm**. Constant names carry a unit suffix (`Um`, `Mm`, `Deg`, `PerMm2`, `Sec`, ...).
- "MUST", "MUST NOT", "SHOULD" have their RFC meaning.

---

## 1. Scale decision, body site, person

### 1.1 Final block: keep 10.0 x 10.0 x 10.0 mm

**Decision: the block stays exactly 1 x 1 x 1 cm.** Justification (macro-anatomy §8, render-tech §0):

1. Depth: 10 mm at the dorsal forearm of a lean adult contains the *entire* skin (1.275 mm), the *entire*
   hypodermis (3.5 mm default), the superficial and deep fascia and ~4.5 mm of extensor muscle. Showing that
   skin is a thin rind on fat and muscle is itself a core lesson.
2. Area: 1 cm^2 holds a statistically meaningful sample at this site: 30 hair follicles, 108 eccrine glands,
   ~400 surface polygons, ~7,000 dermal papillae. A 5 mm block would hold ~7 follicles; a larger block adds no
   new structure type.
3. The real difficulty is **scale range** (10 mm to 1 um = 4 decades), not block size. It is solved by zoom +
   level of detail on one true-scale model, not by changing the block.

Hairs above the surface are not clipped to the block footprint (a real 10 mm hair rooted in the block can
overhang its edge). Everything *inside* the tissue is clipped by the 5 block faces exactly as a real
excised block would be: follicles, glands and vessels that cross a face are **sectioned** on that face.

### 1.2 The true-scale rule (non-negotiable)

- Every mesh, instance, particle, shader band and texture feature is drawn at its **true physical size and
  true position** in the 1 mm world unit. No layer, cell, fibre, vessel or film is thickened "so people can
  see it". At whole-block view the epidermis is a 0.75 % sliver; that is correct and is taught, not hidden.
- Visibility comes from four honest mechanisms only:
  1. **Zoom** (camera distance 60 mm down to 0.02 mm, field of view 38 mm down to 12.6 um).
  2. **Level of detail**: finer structures are instanced/streamed only when the field is small enough for them
     to cover pixels (§5.6).
  3. **Magnifier inset** (`#magnifier`): a second camera rendering the *same* true-scale scene at higher zoom
     into a framed picture-in-picture, always showing a badge `x N` (N = main H / inset H, rounded to 1-2-5)
     and its own scale bar. It never scales geometry.
  4. **Minimum-coverage line rule** for sub-pixel linear structures (hair shafts, capillaries, nerve fibres,
     the basement membrane): screen-space width is clamped to >= 1 device px and alpha is multiplied by
     `trueWidthPx / 1px`, so on-screen visual weight equals true coverage. When this rule is active for any
     visible hair, `#notice-truescale` shows "Hair drawn at least 1 px wide; true width 0.045 mm".
- Any optional *schematic* exaggeration (none is planned in v1) would have to be a separate, explicitly
  labelled mode with its factor on screen. v1 has **no** exaggeration mode.
- A scale bar (1-2-5 steps, 10 mm to 1 um) and field-of-view readout are **always** visible.

### 1.3 Multi-scale strategy (10 mm -> 1 um)

| Band | Visible height H (mm) | What is geometry | What the cut faces show (section shader) |
|---|---|---|---|
| L0 Macro | always | block faces, skin surface mesh, 30 hair shafts, fat-lobule shells, fascia, muscle, vein, cutaneous nerve, follicle and coil shells, vertical vessels >= 40 um | layer bands with true depths, structure cross-sections from the capsule texture, wound cavity |
| L1 Meso | 0.15 - 8 (fade x1.5 at each end) | DEJ sheet with papillae, follicle sheaths, sebaceous lobules, APM, eccrine tubule + duct + acrosyringium, both vascular plexuses, capillary loops (tiled, near target), lymphatics, nerve plexuses, palisades, touch dome, Ruffini | + papillae profile, plexus sections, loop sections |
| L2 Cell | 0.012 - 0.9 (fade x1.6) | streamed 100 um bricks of instanced cells and fibres (§5.6) | Worley cell mosaic that is the exact slice of the 3D cell lattice |
| L3 Sub-cell | < 0.08 (fade x1.6) | nuclei, melanin caps, melanosome clusters, keratohyalin, lamellar bodies, desmosome dots, RBC biconcavity, granules | nuclei in mosaic |

Camera presets (keys 1-5) give the standard stops: **Block** H = 20 mm, **Surface** H = 3.2 mm, **Layers**
H = 0.75 mm, **Epidermis** H = 0.16 mm, **Cell** H = 0.025 mm.

### 1.4 Body site and person (fixed)

| Item | Value |
|---|---|
| Site | Dorsal (extensor) forearm, mid-shaft, hair-bearing, chronically sun-exposed |
| Underlying muscle | extensor digitorum (fibres run proximal-distal = along x) |
| Person | adult male, ~35 y, lean-normal BMI (hypodermis default 3.5 mm; user slider 2-8 mm) |
| Phototype | Fitzpatrick II-III, currently **lightly tanned**; MC1R-variant phenotype consistent with strawberry-blonde hair. Dose maths uses MED = 3.0 SED (II/III midpoint, D) |
| Skin colour (in situ, rendered target) | CIELAB L* 63, a* 11, b* 19 -> **#B79177**, ITA ~34 deg ("intermediate") (hair-pilosebaceous §7; Chardon 1991; Del Bino 2013) |
| Hair | light strawberry blonde: low total melanin, pheomelanin-dominant; 20 visible terminal hairs + 10 vellus per cm^2, 45 um / 20 um wide, lying proximally (toward the elbow) with an ulnar slant |
| Baseline age state | young-adult healthy skin: **no** solar elastosis in the baseline (elastosis = 0). Photoaging is a scenario. |

### 1.5 World frame

- 1 world unit = **1 mm**. Block: x, y in [-5, 5], z in [-10, 0]. Mean skin surface plane z = 0; +z out of
  the skin. Thickening of epidermis/dermis raises the surface (deep boundaries are fixed, §5.3).
- **+x = proximal (toward the elbow)**; -x = distal (toward the wrist). **+y = ulnar**; -y = radial.
- Hair lay direction (unit vector in xy): `HAIR_LAY = normalize(cos 20 deg, sin 20 deg)` = proximal with a
  20 deg ulnar slant (Darwin 1871; hair-pilosebaceous §2, conf. M; direction varies between people).
  Follicles descend *against* the lay: the bulb lies on the distal (-x) side of its orifice.
- RSTL (relaxed skin tension lines) on the dorsal forearm run **transversely, around the limb (along y)**
  (Borges 1984, conf. M). A cut along x crosses them and gapes most.
- Default view: target (0, 0, -2.5), direction from target to camera `normalize(-0.62, -0.55, 0.56)`,
  H = 20 mm. The distal (-x) face, radial (-y) face and the skin surface are visible. Hairs point away from
  the camera; the key light comes from behind them (+x, high) so they glow (backlit strawberry blonde).
- `GLOBAL_SEED = 20261221` (uint32). All placement and cell content are pure functions of it.

---

## 2. Canonical anatomy constants (single source of truth)

These tables become `src/data/anatomy.js` **verbatim** (WP1 transcribes). Format:

```js
// src/data/anatomy.js  (generated by hand from SPEC.md §2; do not edit values without SPEC errata)
export const A = {
  scThicknessUm: { v: 18, unit: 'um', range: [11, 25], conf: 'H', site: 'DF', src: ['sandby2003'], note: '' },
  // ...every row of every §2 table, same key, same value
}
export const val = (k) => A[k].v            // the only accessor code should use
export const DERIVED = { ... }              // §2.9, computed from A at import time, asserted in tools/parity.mjs
```

Code MUST read numbers via `val('key')`; literal biological numbers in any other file are a QC failure
(design constants such as easing times, colours and UI sizes are exempt). Scenario-specific magnitudes live in
the scenario module, each with a `src` comment, but anything that duplicates a key here must import it.

### 2.0 Reconciliation log (where reports disagreed)

| Quantity | Reports said | SPEC value | Reason |
|---|---|---|---|
| Follicle density | macro 20, hair 30, wounds 20, diseases 18, render 18 | **30 /cm^2** | hair report fact-check (Jönsson 2017 forearm 37 +/- 10; Otberg 2004 18 is the low end and probably volar); adult male dorsal forearm |
| Eccrine density | macro 108, cell 120, wounds 150 | **108 /cm^2** | only dorsal-forearm-specific verified value (Taylor & Machado-Moreira 2013) |
| Papillary dermis | macro 150, cell 100, wounds 200, diseases 100 | **150 um** | puts the papillary/reticular border (0.225 mm) at the superficial plexus (0.24 mm) as all reports require |
| Dermis | 1.2 / 1.1 / 1.3 / 1.2 | **1.2 mm** | middle of the dorsal-forearm ultrasound range |
| Papilla spacing vs density | 110 um and 70 /mm^2 claimed "consistent" | **70 /mm^2, spacing 128 um** | a hexagonal lattice of 110 um gives 95 /mm^2; 70 /mm^2 needs a = sqrt(1.1547/70) = 0.128 mm |
| Capillary loops | 60 /mm^2 and "one per papilla" | **60 /mm^2 = 86 % of papillae carry a loop** | reconciles both |
| Epidermal turnover | 28 d (diseases), 40 d (cell, care), "14 + 14" | **40 d total = 26 d viable + 14 d SC** | measured 28-56 d; 40 d is the cited model; the viable share is derived |
| Psoriasis transit | 3-4 d / 4-7 d | **4 d** | Weinstein & Van Scott 1965 |
| Corneocyte thickness | 0.35 / 0.7 / 1.0 / 0.5 | **1.05 um cell + 0.075 um lipid = 1.125 um pitch x 16 layers = 18 um** | the only combination that reproduces the measured 18 um SC |
| Hair growth rate | 0.27 (hair) / 0.2 (care) | **0.25 mm/day (L)** | both unverified; midpoint; with 42 d anagen gives 10.5 mm, matching visible lengths |
| Terminal hair length | 12 | **10 mm mean, 7-14 per hair** | consistent with growth x anagen |
| Melanocyte density | 1200 / 1500 / 1:6 | **1200 /mm^2 (1:8 basal)** | cell report; 1:6 kept only as range |
| Hypodermis | macro 3.5 (+fascia, muscle), wounds "fat to block bottom" | **3.5 mm, then fascia and muscle** | macro report, fact-checked |
| Bulb depth (anagen) | 1.3 / 1.35 / "1.5-2.5" | **1.32 mm** | 2.3 mm x sin 35 deg; sits at the dermis-fat junction |
| Superficial plexus | 0.25 / 0.2-0.3 / 0.3 | **0.24 mm** | just below the papillary/reticular border |
| Papilla tip depth | 40-50 (wounds) | **55 um** | 75 um mean epidermis - 20 um half-amplitude; abrasion model 35 um still does not bleed |
| Exposure for "2 MED" | 50 min | **60 min at UVI 7 = 6.3 SED = 2.1 MED** | with MED 3.0 SED for II-III |

### 2.1 Layer stack (baseline; depths below the local surface)

| key | v | unit | range | conf | site | src | note |
|---|---|---|---|---|---|---|---|
| scThicknessUm | 18 | um | 11-25 | H | DF | sandby2003 | 18.3 +/- 4.9 |
| scLayers | 16 | layers | 12-20 | M | F | yaxian1999 | 16 +/- 4 forearm (Kobayashi & Tagami 2004 via secondary) |
| corneocyteThicknessUm | 1.05 | um | 0.3-1.5 | M/L | G | bouwstra2003 | in vivo; fixed EM values are 0.2-0.5 |
| scLipidGapUm | 0.075 | um | 0.05-0.08 | H | G | bouwstra1991, elias1983 | |
| viableEpidermisUm | 57 | um | 45-75 | H | DF | sandby2003 | 56.6 +/- 11.5; mean over undulating DEJ |
| epidermisTotalUm | 75 | um | 60-100 | H | DF | sandby2003 | 74.9 |
| basalCellHeightUm | 12 | um | 10-14 | M | G | ross | |
| spinousLayers | 4 | layers | 3-8 | M | D | ross, sandby2003 | 12 + 2x10 + 2x8 + 3x3 = 57 |
| spinousLowerCellUm | [18, 10] | um (w, h) | 15-25 / 7-12 | M | G | ross | |
| spinousUpperCellUm | [22, 8] | um (w, h) | | M | G | ross | |
| granularLayers | 3 | layers | 1-3 | H | G | yokouchi2016 | SG1-3 |
| granularCellUm | [25, 3] | um (w, h) | 20-30 / 2-5 | M | G | ross | |
| stratumLucidumUm | 0 | um | 0 | H | G | ross | absent in thin skin |
| basementMembraneUm | 0.1 | um | 0.05-0.1 | H | G | bolognia | PAS zone 0.5-1 um; drawn by min-coverage rule |
| papillaryDermisUm | 150 | um | 60-250 | M | G | bolognia, weedon | from mean DEJ |
| reticularDermisMm | 1.05 | mm | 0.8-1.4 | M | F | D | dermis - papillary |
| dermisTotalMm | 1.2 | mm | 0.9-1.6 | M | F | seidenari1994, derigal1989, gniadecka1998 | dorsal > volar |
| hypodermisMm | 3.5 | mm | 2-8 | M/L | G | stecco2016 | user slider 2-8 |
| satMm | 2.3 | mm | 1.5-4 | L | G | stecco2016 | at hypodermis 3.5 |
| superficialFasciaMm | 0.4 | mm | 0.3-0.6 | L | DF | (none) | citation unverified: show value, cite "estimate" only |
| datMm | 0.8 | mm | 0.3-1.5 | L | G | stecco2016 | |
| deepFasciaMm | 0.7 | mm | 0.5-1.0 | M | F | stecco2008 | 3 crossed sublayers |
| blockDepthMm | 10 | mm | | | design | | |

Slider rule: `superficialFasciaMm` is fixed; `sat = (h - 0.4) * 2.3/3.1`, `dat = (h - 0.4) * 0.8/3.1`. Deep
fascia stays 0.7 mm. At h = 8 mm muscle thickness is 0.025 mm (the block then ends at the deep fascia).

Baseline boundary depths (mm below the local surface, mean, h = 3.5):

```
0.000  skin surface (furrows to -0.045)
0.018  SC / stratum granulosum
0.075  DEJ midline (papilla tips 0.055, rete tips 0.095)
0.225  papillary / reticular dermis            (superficial vascular plexus centreline 0.240)
1.275  dermis / hypodermis (SAT)               (deep plexus 1.250; anagen bulbs 1.32; eccrine coils ~1.30)
3.575  SAT / superficial fascia
3.975  superficial fascia / DAT
4.775  DAT / deep (antebrachial) fascia
5.475  deep fascia / extensor muscle
10.000 block bottom (muscle)
```

### 2.2 Dermo-epidermal junction and surface microrelief

| key | v | unit | range | conf | site | src | note |
|---|---|---|---|---|---|---|---|
| dejHalfAmplitudeUm | 20 | um | 10-40 | M/L | F | huzaira2001, sauermann2002 | papilla tip 20 um above midline, rete 20 um below |
| papillaDensityPerMm2 | 70 | /mm^2 | 40-100 | L/M | F | huzaira2001, sauermann2002 | falls with age |
| papillaSpacingUm | 128 | um | 100-160 | D | D | | hex-equivalent of 70 /mm^2 |
| papillaJitter | 0.3 | fraction of spacing | | design | | | |
| papillaShape | 'rounded' | | | H | G | montagna1974 | short rounded papillae, NOT glabrous parallel ridges |
| furrowPrimaryDepthUm | 45 | um | 20-100 | M/L | F | (profilometry; no single id) | |
| furrowPrimaryWidthUm | 50 | um | 20-100 | L | F | | |
| furrowSecondaryDepthUm | 15 | um | 5-40 | L | F | | |
| furrowSecondarySpacingMm | 0.15 | mm | | L | D | | subdivides plateaus |
| polygonSizeMm | 0.5 | mm | 0.2-1.0 | M/L | F | | ~400 polygons per cm^2 |
| furrowFamilyAnglesDeg | [90, 35, -35] | deg from +x | | L | design | borges1984 | family 0 along y = RSTL direction |
| furrowFamilyWeights | [1.0, 0.7, 0.7] | | | design | | | |
| furrowWarpMm | 0.08 | mm | | design | | | low-frequency warp so the net is not a grid |

### 2.3 Hair and pilosebaceous unit

| key | v | unit | range | conf | site | src | note |
|---|---|---|---|---|---|---|---|
| follicleDensityPerCm2 | 30 | /cm^2 | 15-60 | M | F | otberg2004, jonsson2017 | = 30 in block |
| folliclePhaseCounts | {anagenT:5, catagenT:1, telogenT:14, anagenV:3, telogenV:7} | count | | L/M | F | seago1985 | ~25 % anagen |
| visibleTerminalHairs | 20 | count | | L/M | D | | anagen + catagen + telogen terminal |
| folliclePairSpacingMm | 0.3 | mm | | M | G | montagna1974 | 28 singles + 1 loose pair |
| follicleMinSpacingMm | 0.9 | mm | 0.8-1.0 | design | | | Poisson, except the pair |
| terminalShaftUm | 45 | um | 30-70 | L/M | G | bolognia | fine pale body hair |
| vellusShaftUm | 20 | um | 10-30 | H | G | vogt2008 | |
| terminalLengthMm | 10 | mm | 7-14 per hair | L/M | D | | growth x anagen |
| vellusLengthMm | 1.5 | mm | 0.5-2 | M | G | vogt2008 | |
| tipTaperMm | 2 | mm | 1-3 | H | G | | uncut: tapers to < 5 um |
| shaftOvality | 1.25 | ratio | 1.1-1.5 | M | G | robbinsHair | |
| emergenceAngleDeg | 25 | deg | 15-45 | L/M | G | | shaft leaves surface at 25 deg then curves toward skin |
| follicleTiltDeg | 35 | deg | 30-50 | M | G | | follicle axis vs surface |
| hairLayUlnarDeg | 20 | deg | 15-25 | L/M | F | darwin1871 | jitter +/-10 deg, smooth field |
| anagenFollicleLengthMm | 2.3 | mm along axis | 1.5-3 | L/M | G | bolognia | bulb at 2.3 sin 35 = 1.32 mm |
| catagenFollicleLengthMm | 1.4 | mm | | L | D | | mid-regression |
| telogenFollicleLengthMm | 0.7 | mm | 0.6-0.8 | M | G | bolognia | base 0.40 mm deep |
| telogenClubDepthMm | 0.30 | mm vertical | | M | D | | at bulge level |
| vellusFollicleLengthMm | 0.8 | mm | 0.4-1 | M | G | vogt2008 | bulb 0.46 mm, never in fat |
| vellusTelogenFollicleLengthMm | 0.45 | mm | | L | D | | ~1/2 of vellus anagen; base 0.26 mm |
| orificeUm | 80 | um | 60-110 | M | F | otberg2004 | |
| infundibulumLengthUm | 250 | um | 150-350 | L/M | G | | keratinising, granular layer present |
| isthmusLengthUm | 200 | um | 100-300 | L | G | | |
| bulgeAlongAxisUm | 450 | um | 400-700 | L/M | G | cotsarelis1990 | 0.26 mm vertical; APM insertion |
| follicleOuterUm | 140 | um | 100-200 | L/M | G | | terminal; vellus 70 (L) |
| ctsUm | 10 | um | 5-20 | M | G | | incl. glassy membrane 0.5-3 |
| orsUm | 30 | um | 15-50 | M | G | | |
| companionLayerUm | 4 | um | 3-5 | M | G | | |
| irsUm | 15 | um | 10-20 | M | G | ross | absent above the isthmus |
| bulbDiameterUm | 170 | um | 120-250 | L/M | G | | |
| hairPapillaUm | [70, 110] | um (w, h) | | L/M | G | elliott1999 | |
| cuticleLayers | 3 | layers | 2-5 | M | G | robbinsHair | |
| cuticleScaleSpacingUm | 7 | um | 5-10 | M | G | robbinsHair | edges point tipward |
| cortexCellUm | [80, 4] | um (l, w) | | M | G | robbinsHair | |
| medulla | 'absent' | | | M | G | bolognia | |
| sebaceousPerFollicle | 1 | | 1-2 | M | G | montagna1974 | on the downstream (+lay) side |
| sebaceousSizeUm | [220, 140] | um | 100-400 | L/M | G | | terminal; vellus [120, 80] (L) |
| sebaceousLobules | 3 | | 1-4 | M | G | | vellus 2 |
| sebaceousDuctUm | 80 | um | 50-150 | L/M | G | | opens 250 um along axis |
| sebocyteUm | [10, 30] | um (basal, mature) | | M | G | ross | |
| sebocyteTransitDays | 8 | d | 7-14 | M | G | bolognia | |
| forearmSebumRelative | 0.02 | x forehead | 0.01-0.05 | L/M | G | bolognia | |
| apmLengthMm | 0.6 | mm | 0.3-1.0 | L/M | G | | vellus 0.35 (L). With the bulge at 0.26 mm and the upper insertion at 0.09 mm the muscle runs at ~16 deg to the surface (D); do not steepen it |
| apmWidthUm | [50, 20] | um (base, top) | 20-100 | L/M | G | | vellus 25 |
| apmShortening | 0.25 | fraction | 0.2-0.3 | L | G | | goosebumps |
| goosebumpAngleDeg | [25, 60] | deg | | L | G | | hair angle relaxed -> erect |
| goosebumpPapuleMm | [1.0, 0.15] | mm (w, h) | 0.5-1.5 / 0.1-0.3 | L | G | | |
| goosebumpTimingSec | {rise: 1.5, hold: 3, fall: 7} | s | | L | G | | |
| palisadeEndingsPerFollicle | 20 | | 10-30 | M | G | abraira2013, li2011 | label "lanceolate endings" (fibre classes are mouse data) |
| anagenDays | 42 | d | 21-84 | M | G | seago1985 | upper arm 28 d (men) |
| catagenDays | 10 | d | 7-21 | L | G | | |
| telogenDays | 90 | d | 75-135 | L/M | G | seago1985 | |
| hairGrowthMmPerDay | 0.25 | mm/d | 0.15-0.35 | L | G | saitoh1970, seago1985 | unverified for forearm |

### 2.4 Eccrine sweat glands

| key | v | unit | range | conf | site | src | note |
|---|---|---|---|---|---|---|---|
| eccrineDensityPerCm2 | 108 | /cm^2 | 80-150 | H/M | DF | taylor2013 | = 108 in block |
| eccrineCoilDepthMm | 1.30 | mm (centre) | 1.0-1.5 | H/M | G | sato1989, bolognia | jitter +/-0.12; some coils in upper fat |
| eccrineCoilDiameterMm | 0.45 | mm | 0.3-0.7 | M/L | G | sato1989 | glomerulus |
| eccrineSecretoryOdUm | 60 | um | 40-80 | M | G | sato1989, ross | lumen 20 |
| eccrineTubuleLengthMm | 4 | mm | 3-5 | L | G | sato1989 | ~half secretory |
| eccrineDuctOdUm | 35 | um | 30-45 | M/L | G | ross, bolognia | lumen 12, two cell layers |
| acrosyringiumTurns | [2.5, 1] | turns (viable, SC) | | M | G | bolognia | enters at a rete ridge |
| sweatPoreUm | 40 | um | 20-80 | L/M | G | | on plateaus, not in furrows |
| eccrineMinSpacingMm | 0.3 | mm | | design | | | Poisson |
| eccrinePoreFollicleClearanceMm | 0.25 | mm | | design | | | pores never open into follicles |
| eccrineClearDarkRatio | 0.5 | | | H | G | sato1989 | + discontinuous myoepithelium |

### 2.5 Vessels and lymphatics

| key | v | unit | range | conf | site | src | note |
|---|---|---|---|---|---|---|---|
| superficialPlexusDepthMm | 0.24 | mm | 0.15-0.4 | M | D | braverman2000 | |
| deepPlexusDepthMm | 1.25 | mm | 1.1-1.6 | M | G | braverman2000 | |
| supArterioleOdUm | 20 | um | 17-26 | M | G | braverman2000 | |
| supVenuleOdUm | 25 | um | 12-35 | M | G | braverman2000 | |
| deepArterioleOdUm | 60 | um | 40-100 | M/L | G | braverman2000 | septal feeders up to 150 |
| deepVenuleOdUm | 80 | um | 40-150 | M/L | G | braverman2000 | |
| superficialPlexusCellMm | 0.35 | mm | | L | design | | Voronoi network mesh size |
| deepPlexusCellMm | 0.8 | mm | | L | design | | |
| verticalVesselPairs | 50 | pairs | 25-100 | M/L | G | braverman2000 | Poisson, min 1.0 mm; prefer beside follicles/coils |
| capillaryArterialOdUm | 10 | um | 8-12 | M | G | braverman1997 | lumen 5 |
| capillaryVenousOdUm | 12 | um | 10-15 | M | G | braverman1997 | lumen 7 |
| capillaryLumenUm | 6 | um | 4-8 | H | G | braverman1997 | RBCs pass single file |
| capillaryLoopsPerMm2 | 60 | /mm^2 | 30-90 | M/L | F | braverman1997 | 86 % of papillae |
| capillaryLoopHeightUm | 40 | um | 20-80 | M | D | | hairpin inside the papilla |
| capillaryApexDepthUm | 60 | um | | D | D | | 5 um below the 55 um papilla tip |
| epidermalVessels | 0 | | | H | G | | the epidermis is avascular |
| glomusBodies | 0 | | | H | G | bolognia | acral only |
| cutaneousVeinOdMm | 1.2 | mm | 1-3 | M | G | gray42 | 1 tributary in SAT at 2.6 mm depth; "may or may not be in a given 1 cm^2" |
| lymphInitialOdUm | 40 | um | 20-70 | M | G | skobe2000 | at 0.28 mm; never in papillae; no valves |
| lymphInitialCellMm | 0.5 | mm | | L | design | | network mesh |
| lymphCollectorOdUm | 100 | um | 70-200 | M | G | skobe2000 | 4 in block, deep dermis -> septa, valved |
| dermalBloodFraction | 0.02 | | 0.005-0.05 | L/M | G | jacques1998 | |

### 2.6 Nerves and sensory end organs

| key | v | unit | range | conf | site | src | note |
|---|---|---|---|---|---|---|---|
| ienfEntryPerMm2 | 350 | /mm^2 | 200-600 | L/M | D | kennedy1999, lauria2010 | ~35,000 in block: render only in bricks |
| ienfLinearPerMm | 15 | /mm section | 10-25 | M/L | F | lauria2010 | leg normative data; forearm extrapolated |
| ienfDiameterUm | 0.5 | um | 0.2-1.5 | M | G | lauria2010 | beaded; end in SS/SG, up to ~10 um below SC |
| superficialNervePlexusDepthMm | 0.18 | mm | 0.15-0.2 | H/M | G | bolognia | |
| deepNervePlexusDepthMm | 1.2 | mm | | H/M | G | bolognia | with deep vessels |
| dermalFascicleUm | 60 | um | 20-200 | M | G | bolognia | |
| ctAfferents | true | | | H | DF | vallbo1999, olausson2002, loken2009 | labelled subset of free endings |
| touchDomes | 1 | count | 0-5 /cm^2 | L | G | reinisch2005 | beside follicle F01 |
| touchDomeDiameterMm | 0.3 | mm | 0.2-0.5 | M | G | reinisch2005 | slightly raised disc |
| merkelPerDome | 30 | cells | 20-50 | M | G | moll2005 | |
| merkelCellUm | 12 | um | 10-15 | M | G | ross | |
| ruffiniEndings | 1 | count | 0-a few | L | G | vallbo1984, pare2003 | flagged "sparse / debated in humans" |
| ruffiniSizeMm | [1.0, 0.15] | mm (l, w) | 0.5-2 / 0.1-0.2 | L | G | pare2003 | reticular dermis 0.8 mm deep, long axis along y |
| pacinianDefault | 0 | count | 0-1 | M/L | G | bolognia, zimmerman2014 | optional "rare structures" toggle: 1 |
| pacinianSizeMm | [1.0, 0.5] | mm | 0.5-2 / 0.3-0.7 | M | G | bolognia | if shown: DAT, 4.6 mm deep |
| meissnerCorpuscles | 0 | | | H | G | bolognia, pare2001 | glabrous only |
| krauseBulbs | 0 | | | H | G | bolognia | |
| cutaneousNerveOdMm | 0.3 | mm | 0.2-1 | M | G | gray42 | 1 branch of posterior antebrachial cutaneous n., SAT 3.3 mm deep, along x |
| autonomicFibres | true | | | H | G | bolognia | adrenergic to arterioles + APM; cholinergic to eccrine coils |

### 2.7 Hypodermis, fascia, muscle

| key | v | unit | range | conf | site | src | note |
|---|---|---|---|---|---|---|---|
| adipocyteUm | 90 | um | 50-150 | H/M | G | laforest2015 | polyhedral foam, crescent nucleus |
| adipocytesPerMm3 | 2500 | /mm^3 | 1500-3000 | D | D | | |
| satLobuleMm | 1.5 | mm | 0.5-3 | M/L | G | weedon, stecco2016 | vertically elongated x1.4 |
| datLobuleMm | [2.5, 0.6] | mm (w, h) | | L | G | stecco2016 | flat |
| satLobuleSeeds | 70 | count | | D | D | 230 mm^3 / 3.4 mm^3 | |
| datLobuleSeeds | 16 | count | | D | D | | |
| satSeptumUm | 40 | um | 10-100 | L/M | G | nakajima2004 | vertical retinacula cutis superficialis |
| datSeptumUm | 20 | um | | L | G | nakajima2004 | oblique, sparse |
| deepFasciaSublayerAnglesDeg | [0, 70, -70] | deg from +x | | L | G | stecco2008 | 3 sublayers |
| muscleFibreUm | 50 | um | 10-100 | M | G | ross | along x |
| muscleFascicleMm | 1.0 | mm | | L | G | ross | |
| panniculusCarnosus | 0 | | | H | G | | absent in human forearm |

### 2.8 Cells, physiology, optics, repair (selected; full list goes into anatomy.js)

Epidermal cells

| key | v | unit | range | conf | site | src |
|---|---|---|---|---|---|---|
| basalCellUm | [9, 12] | um (w, h) | 7-10 / 10-14 | M | G | ross |
| basalDensityPerMm2 | 10000 | /mm^2 | 8000-14000 | M | G | bergstresser1978 |
| basalNucleusUm | [6, 8] | um | | M | G | ross |
| mitoticIndex | 0.003 | fraction | 0.001-0.005 | M | G | weinstein1984 |
| stemFraction | 0.10 | fraction | 0.02-0.10 | M/L | G | jones1993 |
| basalCycleHours | 311 | h | 100-460 | L/M | G | weinstein1984 |
| viableTransitDays | 26 | d | 13-40 | L | D | 40 - 14 |
| scTransitDays | 14 | d | 10-20 | M | G | baker1967 |
| epidermalTurnoverDays | 40 | d | 28-56 | M | G | hoath2003, weinstein1965 |
| desquamationLayersPerDay | 1.14 | layers/d | ~1 | M | G | milstone2004 |
| corneocyteFaceUm | 38 | um | 30-45 | M | G | plewig1970 |
| corneodesmosomeTopFraction | 0.2 | fraction | | M | G | haftek2001 |
| keratohyalinUm | [0.5, 2] | um | 0.5-3 | M | G | bolognia |
| lamellarBodyUm | 0.2 | um | 0.1-0.3 | H | G | elias1991 |
| desmosomeUm | 0.3 | um | 0.2-0.5 | M | G | garrod2008 |
| intercellularGapUm | 0.03 | um | | H | G | garrod2008 |
| hemidesmosomeSpacingUm | 1 | um | 0.5-1 | M | G | borradori1999 |
| melanocyteDensityPerMm2 | 1200 | /mm^2 | 900-2000 | M | F | gilchrest1979, szabo1969 |
| melanocyteBodyUm | 9 | um | 7-10 | M | G | ross |
| melanocyteDendrites | [5, 60] | (n, um) | 4-8 / 50-100 | M | G | bolognia |
| melaninUnitKeratinocytes | 36 | | | H | G | fitzpatrick1963 |
| melanosomeUm | [0.5, 0.2] | um ellipsoid | 0.4-0.6 / 0.15-0.25 | M | G | szabo1969, thong2003 |
| pheomelanosomeUm | 0.5 | um round | 0.3-0.7 | M | G | liu2005 |
| melanosomeClusterSize | [3, 5] | per cluster | 2-8 | H | G | szabo1969 |
| melanosomeVolumeFraction | 0.03 | | 0.013-0.063 | M | G | jacques1998 |
| langerhansPerMm2 | 600 | /mm^2 | 400-1000 | M | G | bauer2001 |
| langerhansBodyUm | 12 | um | 10-15 | M | G | ross |
| langerhansDendrites | [5, 40] | (n, um) | | M | G | kubo2009 |
| epidermalTCellsPerMm2 | 100 | /mm^2 | 50-200 | M | G | clark2006 |

Dermal and blood cells

| key | v | unit | range | conf | site | src |
|---|---|---|---|---|---|---|
| fibroblastRestingUm | [35, 7] | um (l, w) | 20-50 / 5-10 | M | G | ross |
| fibroblastActiveUm | [60, 10] | um | 30-100 / 5-15 | M | G | ross |
| fibroblastPapillaryPerMm3 | 30000 | /mm^3 | 20000-40000 | L/M | G | driskell2015 |
| fibroblastReticularPerMm3 | 8000 | /mm^3 | 5000-10000 | L/M | G | driskell2015 |
| mastCellUm | 12 | um | 8-20 | M | G | ross |
| mastCellPerMm3 | 7000 | /mm^3 | 2000-10000 | L/M | G | mikhail1964 |
| mastGranules | [150, 0.5] | (n, um) | | M | G | ross |
| macrophageUm | 20 | um | 15-25 (50 engorged) | M | G | ross |
| macrophagePerMm3 | 3000 | /mm^3 | 1000-5000 | L | G | bolognia |
| dermalDcPerMm2 | 400 | /mm^2 | 200-600 | L | G | zaba2007 |
| skinTCellsPerMm2 | 10000 | /mm^2 surface | | H | G | clark2006 |
| collagenBundleReticularUm | 20 | um | 10-40 | M | G | ross |
| collagenFibrePapillaryUm | 1.5 | um | 0.3-3 | M | G | ross |
| collagenCrimpUm | 50 | um | 20-100 | M | G | ross |
| collagenIIIFraction | 0.12 | | 0.10-0.15 | H | G | bolognia |
| elasticFibreUm | 2 | um | 1-3 | M | G | uitto1979 |
| oxytalanUm | 0.3 | um | 0.1-0.5 | M | G | cottapereira1976 |
| elauninUm | 0.8 | um | 0.5-1 | M | G | cottapereira1976 |
| endothelialCellUm | 25 | um long | 10-40 | M | G | ross |
| pericyteCoverage | 0.35 | | 0.2-0.5 | M | G | braverman2000 |
| rbcUm | [7.8, 2.2] | um (d, rim) | 7.5-8 | H | G | ross |
| neutrophilUm | 12 | um | 10-15 | H | G | ross |
| lymphocyteUm | 8 | um | 7-10 | H | G | ross |
| monocyteUm | 16 | um | 12-20 | H | G | ross |
| eosinophilUm | 13 | um | 12-15 | H | G | ross |
| plateletUm | [2.5, 0.8] | um | 2-4 | H | G | ross |
| bloodRbcPerUl | 5e6 | /uL | 4-6e6 | H | G | ross |
| bloodWbcPerUl | 7e3 | /uL | 4-11e3 | H | G | ross |
| bloodPlateletPerUl | 2.5e5 | /uL | 1.5-4e5 | H | G | ross |

Microbiome

| key | v | unit | range | conf | site | src | note |
|---|---|---|---|---|---|---|---|
| sEpidermidisPerCm2 | 1000 | CFU/cm^2 | 100-10000 | M/L | F | grice2009 | ~100 microcolonies of ~10 cocci on the block, 1 um cocci |
| cAcnesSites | 'follicle canals only' | | | M | G | grice2009 | rods 0.5 x 3 um, sparse |
| demodex | 0 | | | M | G | | facial follicles only |

Physiology and optics

| key | v | unit | range | conf | site | src |
|---|---|---|---|---|---|---|
| surfacePh | 4.9 | pH | 4.1-5.8 | H | F | lambers2006 |
| tewlGPerM2H | 6 | g/m^2/h | 4-10 | M | F | pinnagoda1990 |
| scWaterOuter | 0.20 | fraction | 0.15-0.25 | H | F | caspers2001 |
| scWaterInner | 0.70 | fraction | 0.65-0.70 | H | F | caspers2001 |
| nmfFraction | 0.15 | of corneocyte dry mass | 0.10-0.20 | M | G | rawlings2004 |
| scLipidMassRatio | [50, 25, 15] | % cer/chol/FFA | | H | G | elias1983 |
| uviUnitMwPerM2 | 25 | mW/m^2 | | H | G | who2002 |
| sedJPerM2 | 100 | J/m^2 | | H | G | cie |
| medSed | 3.0 | SED | II 2.5, III 3.5 | M | D | fitzpatrick9 |
| uvbEpidermalAbsorbed | 0.90 | fraction | 0.85-0.95 | M | G | bruls1984 |
| uvbReachingBasal | 0.15 | fraction | 0.10-0.20 | L/M | G | bruls1984, mouret2006 |
| uvaReachingDermis | 0.45 | fraction | 0.30-0.50 | M/L | G | bruls1984 |
| cpdTo64ppRatio | 3 | | | M | G | mouret2006 |
| pp64HalfLifeH | 3 | h | 2-4 | M | G | bykov1999 |
| cpdHalfLifeH | 30 | h | 24-36 | M | G | bykov1999 |
| darkCpdHours | 3 | h | | M | G | premi2015 |
| erythemaTimesH | [4, 18, 72] | h (onset, peak, fade) | 3-6 / 12-24 / 48-96 | H | G | fitzpatrick9 |
| sunburnCellsPeakH | 24 | h | | M | G | fitzpatrick9 |
| sunburnCellsPerMm | 20 | per mm section | | L | G | (unverified) |
| langerhansDepletionAfter2Med | 0.6 | fraction lost | 0.4-0.8 | L | G | fitzpatrick9 |
| tanPeakDays | 8 | d | 7-10 | H | G | cui2007, fitzpatrick9 |
| tanEquivalentSpf | 3 | | | M/H | G | sheehan1998 |
| barrierRecovery24h | 0.55 | fraction | 0.5-0.6 | M | G | ghadially1995 |
| barrierRecovery6d | 0.9 | fraction | | M | G | ghadially1995 |
| sunscreenTestMgPerCm2 | 2 | mg/cm^2 | | H | G | iso24444 |
| sunscreenRealMgPerCm2 | 0.75 | mg/cm^2 | 0.4-1.0 | H | G | bechthomsen1992, autier2001 |
| sunscreenWetFilmUmPerMg | 10 | um per mg/cm^2 | | H | D | 2 mg/cm^2 -> 20 um |
| petrolatumTewlReduction | 0.98 | | >0.98 | H | G | ghadially1992 |
| oilSiliconeTewlReduction | 0.25 | | 0.2-0.3 | M | G | ghadially1992 |

Repair (wounds)

| key | v | unit | range | conf | site | src |
|---|---|---|---|---|---|---|
| bleedingStopIncisionMin | 3 | min | 1-5 | H | G | robbins |
| bleedingStopLacerationMin | 8 | min | 5-10 | H | G | robbins |
| neutrophilPeakH | 36 | h | 24-48 | H | G | robbins, singer1999 |
| macrophagePeakH | 72 | h | 48-96 | H | G | robbins |
| reepiOnsetH | 18 | h | 12-24 | H | G | martin1997 |
| reepiMmPerDayDry | 0.25 | mm/d per edge | 0.1-0.5 | L/M | G | winter1962 |
| reepiMmPerDayMoist | 0.5 | mm/d per edge | | L/M | G | winter1962, hinman1963 |
| incisionBridgeH | 36 | h | 24-48 | H | G | robbins |
| granulationOnsetD | 4 | d | 3-5 | H | G | robbins |
| angiogenesisPeakD | 5 | d | | H | G | robbins |
| myofibroblastPeakD | 14 | d | | M | G | hinz2007 |
| tensileStrength | [[7,0.05],[21,0.20],[90,0.70],[365,0.78]] | (day, fraction) | plateau 0.75-0.8 | M/H | G | robbins, levenson1965 |
| collagenIIIEarlyFraction | 0.35 | | 0.3-0.4 | M | G | robbins |
| suturesOutForearmD | 8 | d | 7-10 | M | G | singer1999 |
| infectionThresholdPerG | 1e5 | organisms/g | | M/H | G | robson1973 |
| fibrinFibreUm | 0.15 | um | 0.05-0.5 | M | G | weisel2005 |
| sutureDiameterMm | 0.15 | mm (4-0) | 4-0: 0.15-0.199; 5-0: 0.10-0.149 | H | G | (USP) |

### 2.9 Derived values (computed in anatomy.js, asserted by tools/parity.mjs)

`skinTotalMm = 0.075 + 0.150 + 1.05 = 1.275`; `papillaTipDepthUm = 75 - 20 = 55`; `reteTipDepthUm = 95`;
`corneocytePitchUm = 18/16 = 1.125`; viable sum `12 + 2*10 + 2*8 + 3*3 = 57`; `bulbDepthMm =
2.3*sin35 = 1.319`; `bulgeDepthMm = 0.45*sin35 = 0.258`; `follicleSpacingMeanMm = sqrt(100/30) = 1.83`;
`eccrineSpacingMeanMm = sqrt(100/108) = 0.96`; `melanocyteToBasal = 1:8.3`; `breslowToFatMm = 1.275 -
0.018 = 1.257` (granular-layer top to fat). Parity test tolerance 1 %.

### 2.10 Block inventory (exact counts, depths, placement)

Every discrete structure is placed by `src/core/layout.js` (WP1) as a pure function of `GLOBAL_SEED`, before any
geometry is built. Builders (WP2, WP3) read placements and MUST NOT re-place. `__skin.inventory()` must return
exactly these numbers.

| Structure | Count in block | Depth (mm below surface) | Size | Placement rule |
|---|---|---|---|---|
| Hair follicles (total) | **30** | see phases | | orifices at furrow nodes (§5.3), Poisson min 0.9 mm, 1 loose pair 0.3 mm apart |
| - anagen terminal (F00-F04) | 5 | bulb 1.32 | shaft 45 um, follicle 2.3 mm @35 deg | F00 orifice at the node nearest (1.0, -4.6) so its follicle is sectioned by the radial (-y) face; F01 nearest (0.5, 0.5) |
| - catagen terminal (F05) | 1 | base 0.80 | follicle 1.4 mm | random node |
| - telogen terminal (F06-F19) | 14 | club 0.30, base 0.40 | follicle 0.7 mm | random nodes |
| - anagen vellus (F20-F22) | 3 | bulb 0.46 | shaft 20 um, follicle 0.8 mm | random nodes |
| - telogen vellus (F23-F29) | 7 | base 0.25 | follicle 0.45 mm | random; F28-F29 = the loose pair |
| Visible hair shafts above skin | 30 (20 terminal, 10 vellus) | | terminal 10 mm (7-14), vellus 1.5 mm | lay along HAIR_LAY +/-10 deg smooth field |
| Sebaceous glands | **30** | duct opening 0.143 (250 um x sin35) | 220 x 140 um, 3 lobules (vellus 120 x 80, 2) | downstream side, between follicle and APM |
| Arrector pili muscles | **30** | bulge 0.26 -> papillary dermis ~0.10 | 0.6 mm x 50->20 um | obtuse-angle (downstream, +lay) side |
| Lanceolate palisades | **30** | isthmus 0.15-0.30 | 20 endings each | one per follicle |
| Eccrine glands (coil + duct + acrosyringium + pore) | **108** | coil centre 1.30 +/- 0.12 | coil 0.45 mm, tubule 60 um OD, duct 35 um OD | Poisson min 0.3 mm; pore >= 0.25 mm from any orifice, on a plateau; E000 coil centre at y = -4.95 (sectioned by -y face) |
| Dermal papillae | **7,000** (70 /mm^2) | tips 0.055 | rounded | analytic jittered hex lattice (not meshes) |
| Capillary loops | **6,000** (60 /mm^2) | apex 0.060 -> plexus 0.24 | 10/12 um OD | 86 % of papillae (hash); instanced only near target |
| Superficial vascular plexus | 1 network | 0.24 | arterioles 20, venules 25 um | Voronoi-edge net, cell 0.35 mm |
| Deep vascular plexus | 1 network | 1.25 | 60 / 80 um | Voronoi-edge net, cell 0.8 mm |
| Vertical arteriole/venule pairs | **50** | 0.24 <-> 1.25, feeders on to SAT septa | 30-60 um | Poisson min 1.0 mm, 60 % within 0.3 mm of a follicle or coil |
| Perifollicular capillary baskets | 6 (anagen + catagen) | around inferior segment | | |
| Periglandular baskets | 108 | around coils | | analytic in shader + meso tubes near target |
| Initial lymphatic network | 1 | 0.28 | 40 um | Voronoi-edge net, cell 0.5 mm |
| Lymphatic collectors | **4** | 1.0 -> septa | 100 um, valves every 0.5 mm | |
| Superficial / deep nerve plexus | 1 + 1 | 0.18 / 1.2 | fascicles 60 um | follow vessels |
| Intraepidermal nerve fibres | ~35,000 (350 /mm^2) | to SG | 0.5 um | **bricks only** |
| Merkel touch dome | **1** (+30 Merkel cells) | epidermis | 0.3 mm disc, raised 5 um | beside F01, downstream side, 0.25 mm from orifice |
| Ruffini ending | **1** (flag "sparse/debated") | 0.8 | 1.0 x 0.15 mm, long axis along y | at (-2.0, 2.0) |
| Pacinian corpuscle | **0** (rare toggle: 1) | 4.6 (DAT) | 1.0 x 0.5 mm | at (2.5, -1.5) |
| Meissner / Krause / apocrine / apoeccrine / glomus / panniculus | **0** | | | never |
| SAT fat lobules | **70** | 1.275-3.575 | ~1.5 mm, vertical x1.4 | 3D Voronoi seeds |
| DAT fat lobules | **16** | 3.975-4.775 | 2.5 x 0.6 mm | flattened Voronoi |
| Cutaneous vein tributary | **1** (flag "may be absent") | 2.6 | 1.2 mm OD | straight-ish, 20 deg to x, crosses block |
| Cutaneous nerve branch | **1** | 3.3 | 0.3 mm | along x, just above superficial fascia |
| S. epidermidis microcolonies | ~100 of ~10 cocci | surface, furrows | 1 um cocci | hash; visible only in bricks |

### 2.11 Natural in-vivo colours (Living palette, sRGB hex; `src/data/palette.js`)

Values are albedo starting points; the Fable style pass may retune within the stated tolerance but MUST keep
the hue family and MUST keep the ordering relationships noted. Anything not listed MUST NOT invent a new hue;
ask for an errata entry.

| key | hex | alpha / note | conf | src |
|---|---|---|---|---|
| skinSurfaceTarget | #B79177 | rendered in-situ target, dE <= 5 under default light | M | chardon1991, delbino2013 |
| skinSurfaceAlbedo | #C29C82 | starting albedo before wrap-SSS; tune to hit target | L | design |
| skinSurfaceVolarRef | #C9AB96 | comparison swatch only | M | hair-pilosebaceous §7 |
| stratumCorneum | #EFE4D2 | alpha 0.30; dry/scaly #F7F3EC; hydrated -> alpha 0.12 | M | cell §8 |
| viableEpidermis | #E6C3A5 | alpha 0.5 | M | cell §8 |
| basalMelaninBand | #A9764F | | M | cell §8 |
| melanosomeEu | #4B2E1E | | M | cell §8 |
| melanosomePheo | #8A4A2B | | M | cell §8 |
| papillaryDermis | #E8B2A6 | pink from capillary blood | M | cell §8 |
| reticularDermis | #F1E5DC | pearly white | H | cell §8 |
| collagenBundle | #F4EEE6 | | M | cell §8 |
| elasticFibre | #E8D49A | | M | cell §8 |
| solarElastosis | #CFC08C | grey-yellow amorphous (Living); never directly under the epidermis | M | cell §8 |
| subcutaneousFat | #F0CD6B | range #F2D27E-#E8BD4F, translucent lobules | H | cell §8 |
| septumFascia | #ECE9E3 | silvery white; deep fascia #E6E4DE, glistening | H | cell §8 |
| muscle | #8E2F2C | deep red-brown, fibre striation texture | L | design (no report value) |
| arteriole | #C0282D | | H | cell §8 |
| venule | #6E1F2E | | H | cell §8 |
| capillary | #D25A5A | | M | cell §8 |
| rbc | #D8584A | alpha 0.8; single RBCs are pale orange-red | M | cell §8 |
| lymphatic | #F4EFD8 | alpha 0.35 | L | design |
| nerve | #F5F1E6 | | H | cell §8 |
| sweatCoil | #E7C5B4 | | L | cell §8 |
| sebaceousGland | #F2E2B8 | | L | design |
| sebum | #F3E6B3 | alpha 0.4 | M | cell §8 |
| arrectorPili | #C99383 | smooth muscle, pale | L | design |
| hairRoot | #AF825F | | L/M | hair §7 |
| hairMid | #C4986F | | L/M | hair §7 |
| hairTip | #D8B690 | sun-bleached distal third, alpha taper last 1-2 mm | L/M | hair §7 |
| hairGlint | #F3DDBA | R lobe; TRT/backlight tint #E0A878 | L/M | hair §7 |
| hairVellus | #CDB195 | alpha 0.35-0.5 | L/M | hair §7 |
| hairBulb | #9B6D4F | anagen matrix cap only | L/M | hair §7 |
| hairClub | #EDE6DA | telogen club, unpigmented | M | hair §7 |
| hairPapilla | #C98A86 | | L | hair §7 |
| cellCytoplasm | #F2E6E0 | alpha 0.15 (living cells are near-transparent) | L | cell §8 |
| cellNucleus | #B8A6B8 | alpha 0.4 | L | cell §8 |
| interstitialFluid | #CFE3EE | alpha 0.25 (oedema, spongiosis, vesicle) | L | design |
| erythemaTint | #D9534F | multiply into surface/papillary by `erythema` | M | design |
| psoriasisPlaque | #E08A7A | salmon pink | M | diseases §11.4 |
| psoriasisScale | #F2F2EE | silvery white, air between lamellae | M | diseases §11.4 |
| serousCrust | #E2B55A | yellow serous crust (keep distinct from an impetigo "honey" crust, which is not modelled) | M | diseases §2 |
| clotFresh | #7A1518 | | M | wounds §8 |
| scab | #3B1E12 | dried crust, brown-black | M | wounds §8 |
| serum | #F2E2A0 | pale straw | M | wounds §8 |
| fibrinBase | #F1E9C8 | glistening; NOT pus | M | wounds §8 |
| pus | #EDE0A6 | opaque cream-yellow | M | wounds §8 |
| granulation | #B8333A | beefy red, granular | M | wounds §8 |
| scarImmature | #D98C8C | | M | wounds §8 |
| scarMature | #CBB09E | paler than surrounding skin | M | wounds §8 |
| naevus | #7A5238 | uniform medium brown | M | diseases §11.4 |
| melanomaColours | ['#8B5A3C', '#3E2418', '#141010', '#6F7C8F', '#D98A8A'] | tan, dark brown, black, blue-grey, pink | M | diseases §11.4 |
| akScale | #EDE3C8 | yellow-white adherent | M | diseases §11.4 |
| hyphae | #F6F3EA | alpha 0.8 | L | design |
| neutrophilLiving | #EEE8E8 | | L | design |
| uvbPhoton | #8F5BFF | design | | |
| uvaPhoton | #C7A6FF | design | | |
| waterVapour | #CFE8FF | alpha 0.4 | | design |
| film.humectant / occlusive / ceramide / sunscreen / lather | #E9F2F7 / #F5E7B0 / #F1E2C6 / #FAFAF5 / #FFFFFF | alpha 0.25-0.5 | | design |

H&E teaching palette (toggle, `palette = 'he'`): nuclei #3B2A7A, cytoplasm and collagen #E58FB6, SC #F2A3C6,
RBC #E0335A, fat (empty) #F7F0F4, elastosis #9AA6C8 (blue-grey), muscle #D86A9A. The UI must label it "H&E
stain colours (not living colours)".

---

## 3. Label list

Owned by WP5 (`src/data/labels.js`), transcribed verbatim. Bands: **macro** shows at H in [3, 60] mm,
**meso** at [0.12, 6], **cell** at [0.004, 0.6] (opacity fades over the outer 25 % of each range). A row may
override with explicit `[minH, maxH]`. Anchor references are resolved through `ctx.anchors` (§5.9); every
reference used here MUST be published by its owning WP (owner in the last column). Occlusion kind: `face`
(on a block face, visible when the face is front-facing), `surface` (skin top), `interior` (visible in Glass
mode or within 0.3 mm of the microtome plane), `free` (in air), `cell` (resolved to the nearest streamed
instance of that cell kind; visible only while that brick is live).

Descriptions are plain language and <= 25 words (WP5 check script asserts this); any number in a
description must equal a §2 value (QC audits this). `priority` 0-9 (9 = highest); defaults: macro 6, meso 5, cell 4.

Anchor reference grammar: `F00.bulb`, `F00.shaft@3` (3 mm along the shaft from the orifice), `E000.coil`,
`face:-y:x=1.5:d=0.6` (point on the radial face at x = 1.5 mm, 0.6 mm below the local surface),
`face:-x:y=-2:d=2.4`, `surf:x,y`, `brick:<cellKind>`, `loop:nearest`, `TD0`, `RU0`, `PC0`, `VEIN0@x`,
`NERVE0@x`, `LYC0`, `VP00`.

### 3.1 Macro band

| id | display name | description | anchor | kind | pri | owner |
|---|---|---|---|---|---|---|
| hair-terminal | Hair shaft | Dead keratin, about 0.045 mm wide. Strawberry blonde because its cortex holds little melanin, mostly red-yellow pheomelanin. | F01.shaft@4 | free | 8 | WP3 |
| hair-vellus | Vellus hair | A fine, nearly invisible hair under 0.03 mm wide; its short follicle stays in the dermis. | F20.shaft@0.8 | free | 4 | WP3 |
| surface | Skin surface | Fine furrows divide the surface into tiny polygons; hairs emerge where furrows cross, sweat pores open on the plateaus. | surf:-2.2,1.4 | surface | 6 | WP2 |
| epidermis | Epidermis | The outer cell layer: 0.075 mm here, under 1 % of this block. It has nerves but no blood vessels. | face:-y:x=0:d=0.04 | face | 9 | WP2 |
| dermis | Dermis | About 1.2 mm of collagen and elastic fibres that make skin strong; it holds vessels, nerves, glands and follicles. | face:-y:x=-2.5:d=0.7 | face | 9 | WP2 |
| hypodermis | Subcutaneous fat | Lobules of fat cells separated by fibrous walls. It insulates, cushions and stores energy, and varies most between people. | face:-y:x=-1:d=2.4 | face | 9 | WP2 |
| superficial-fascia | Superficial fascia | A thin membrane splitting the fat into an outer honeycomb layer and a deeper, looser sliding layer. | face:-y:x=2:d=3.78 | face | 5 | WP2 |
| deep-fascia | Deep fascia | A tough sheet of crossed collagen layers wrapping the forearm muscles. | face:-y:x=-3:d=5.1 | face | 6 | WP2 |
| muscle | Extensor muscle | Skeletal muscle whose fibres run along the forearm; it straightens the wrist and fingers. | face:-y:x=0:d=7.5 | face | 7 | WP2 |
| vein | Cutaneous vein | A small surface vein of the forearm's venous network, running in the fat. Not every square centimetre has one. | VEIN0@0 | interior | 5 | WP2 |
| cutaneous-nerve | Cutaneous nerve | A branch of the posterior antebrachial cutaneous nerve carrying touch, pain and temperature from this skin. | NERVE0@1 | interior | 5 | WP2 |
| fat-septum | Fibrous septa | Collagen walls tying skin to deeper fascia; they carry the vessels and nerves that feed the skin. | face:-x:y=1:d=2.0 | face | 4 | WP2 |
| rstl | Relaxed skin tension lines | Skin here is under slight tension around the arm; cuts running along the arm gape more. | surf:3.5,-3.5 | surface | 3 | WP2 (shown only in cut scenarios) |
| truescale | True scale | Everything in this block is drawn at its real size. Zoom in to find the smaller structures. | (UI badge, no anchor) | - | 9 | WP5 |

### 3.2 Meso band

| id | display name | description | anchor | kind | pri | owner |
|---|---|---|---|---|---|---|
| stratum-corneum | Stratum corneum | About 16 layers of flattened dead cells glued by lipids: the skin's water barrier. | face:-y:x=0.4:d=0.009 | face | 7 | WP2 |
| dej | Dermo-epidermal junction | A gently wavy boundary; here the waves are shallow, unlike the deep ridges of palm skin. | face:-y:x=0.8:d=0.075 | face | 6 | WP2 |
| dermal-papilla | Dermal papilla | A small bump of dermis pushing up into the epidermis, carrying a capillary loop. | face:-y:x=1.1:d=0.065 | face | 5 | WP2 |
| papillary-dermis | Papillary dermis | Loose, fine collagen just under the epidermis, rich in capillaries and nerve endings. | face:-y:x=1.6:d=0.15 | face | 5 | WP2 |
| reticular-dermis | Reticular dermis | Thick interwoven collagen bundles, the bulk of the dermis and of skin strength. | face:-y:x=-1.2:d=0.7 | face | 5 | WP2 |
| sup-plexus | Superficial vascular plexus | A flat net of small arterioles and venules at the base of the papillary dermis; it feeds the capillary loops. | face:-y:x=2.2:d=0.24 | face | 6 | WP2 |
| deep-plexus | Deep vascular plexus | Larger dermal vessels at the dermis-fat border, linked to the superficial net by vertical vessels. | face:-y:x=-2.2:d=1.25 | face | 5 | WP2 |
| vertical-vessels | Connecting vessels | Arterioles rising and venules descending between the two plexuses, often beside follicles and glands. | VP00 | interior | 4 | WP2 |
| capillary-loop | Capillary loop | A hairpin capillary inside one papilla; blood cells pass in single file. It stops below the epidermis. | loop:nearest | interior | 6 | WP2 |
| lymphatic | Lymphatic vessel | Thin-walled vessels that drain excess tissue fluid; they start just below the capillary loops. | LYC0 | interior | 4 | WP2 |
| nerve-plexus | Dermal nerve plexus | Bundles of nerve fibres following the vessels; fine branches climb into the epidermis. | face:-y:x=3.1:d=0.18 | face | 4 | WP2 |
| follicle-anagen | Growing hair follicle | An actively growing follicle, slanted in the skin; its bulb reaches the dermis-fat border. | F00.infundibulum | interior | 7 | WP3 |
| hair-bulb | Hair bulb | Rapidly dividing cells around a dermal papilla build the hair; pigment cells here colour it. | F00.bulb | interior | 6 | WP3 |
| hair-papilla | Follicle dermal papilla | A small cluster of signalling cells and capillaries at the base of the follicle that controls hair growth. | F00.papilla | interior | 4 | WP3 |
| follicle-telogen | Resting follicle | Most forearm follicles are resting: short, shallow, holding a club hair until a new hair pushes it out. | F06.club | interior | 6 | WP3 |
| club-hair | Club hair | A resting hair with a white, brush-like root and no pigment, anchored at bulge level. | F06.club | interior | 4 | WP3 |
| follicle-catagen | Regressing follicle | A follicle shrinking upward at the end of growth; its lower part is breaking down. | F05.mid | interior | 3 | WP3 |
| bulge | Follicle bulge | Stem-cell niche where the arrector pili attaches; these cells regrow the hair and help heal wounds. | F00.bulge | interior | 5 | WP3 |
| infundibulum | Follicle opening | The upper follicle canal, lined by skin-like epithelium; sebum and the hair leave through it. | F00.orifice | interior | 4 | WP3 |
| sebaceous-gland | Sebaceous gland | A small oil gland emptying into the follicle; forearm glands are tiny compared with the face. | F00.sebaceous | interior | 6 | WP3 |
| arrector-pili | Arrector pili muscle | A strand of smooth muscle from the bulge to the upper dermis; it raises the hair in goosebumps. | F00.apm | interior | 6 | WP3 |
| palisade | Lanceolate nerve endings | A palisade of nerve endings around each follicle neck that senses hair movement. | F00.palisade | interior | 5 | WP3 |
| eccrine-coil | Eccrine sweat gland | A coiled tube at the dermis-fat border that makes watery sweat for cooling. | E000.coil | interior | 6 | WP2 |
| eccrine-duct | Sweat duct | A two-cell-thick tube carrying sweat straight up through the dermis. | E000.duct@0.6 | interior | 4 | WP2 |
| acrosyringium | Spiral sweat duct | The duct spirals through the epidermis and opens directly on the surface, never into a follicle. | E000.acro | interior | 4 | WP2 |
| sweat-pore | Sweat pore | The surface opening of an eccrine duct, on the plateaus between furrows. | E000.pore | surface | 4 | WP2 |
| touch-dome | Merkel touch dome | A slightly raised patch beside a hair, packed with Merkel cells that sense sustained pressure. Uncommon. | TD0 | surface | 5 | WP2 |
| ruffini | Ruffini ending (debated) | A stretch-sensing capsule. Evidence for them in human hairy skin is weak, so this one is marked uncertain. | RU0 | interior | 3 | WP2 |
| pacinian | Pacinian corpuscle (rare) | A vibration sensor common in palms; rare under forearm skin. Shown only with "rare structures" on. | PC0 | interior | 3 | WP2 |
| fat-lobule | Fat lobule | A packet of fat cells wrapped in a thin septum with its own small vessels. | face:-x:y=-1:d=2.2 | face | 4 | WP2 |

### 3.3 Cell band

| id | display name | description | anchor | kind | pri | owner |
|---|---|---|---|---|---|---|
| corneocyte | Corneocyte | A dead, flat, keratin-filled cell about 38 times wider than thick; layers overlap like shingles. | brick:corneocyte | cell | 6 | WP4 |
| lipid-lamellae | Lipid mortar | Stacked ceramide, cholesterol and fatty-acid sheets between corneocytes that stop water escaping. | brick:corneocyte | cell | 5 | WP4 |
| corneodesmosome | Corneodesmosome | Rivets holding corneocytes together; enzymes dissolve them near the surface so single cells shed invisibly. | brick:corneocyte | cell | 3 | WP4 |
| granular-cell | Granular cell | A flattened cell filling with keratohyalin granules and lipid packets as it prepares to die. | brick:granular | cell | 5 | WP4 |
| tight-junction | Tight-junction layer | Seals between cells of the middle granular layer form a second, inner barrier. | brick:granular | cell | 3 | WP4 |
| lamellar-body | Lamellar body | Tiny lipid packets released at the top of the granular layer to build the barrier mortar. | brick:granular | cell | 3 | WP4 |
| spinous-cell | Spinous keratinocyte | A keratinocyte linked to its neighbours by desmosomes, flattening as it moves upward. | brick:spinous | cell | 6 | WP4 |
| desmosome | Desmosome | A spot-weld joining neighbouring keratinocytes. Slide "spines" are desmosomes pulled out as cells shrink in processing. | brick:spinous | cell | 3 | WP4 |
| basal-cell | Basal keratinocyte | Column-shaped dividing cells on the basement membrane that renew the epidermis. | brick:basal | cell | 6 | WP4 |
| mitosis | Dividing cell | Only about 3 in 1,000 basal cells are dividing at any moment. | brick:mitotic | cell | 3 | WP4 |
| melanocyte | Melanocyte | A pigment cell in the basal layer whose branches hand melanin to about 36 keratinocytes. | brick:melanocyte | cell | 7 | WP4 |
| melanin-cap | Melanin cap | Melanin granules gathered over a keratinocyte nucleus like a parasol, shading its DNA from UV. | brick:basal | cell | 5 | WP4 |
| langerhans | Langerhans cell | An immune sentinel in the middle epidermis that samples invaders and carries their fragments to lymph nodes. | brick:langerhans | cell | 6 | WP4 |
| merkel-cell | Merkel cell | A touch-sensing cell on the basement membrane paired with a nerve disc. | brick:merkel | cell | 4 | WP4 |
| ienf | Free nerve ending | Bare nerve fibres reaching into the epidermis that sense pain, itch, heat, cold and gentle stroking. | brick:ienf | cell | 5 | WP4 |
| basement-membrane | Basement membrane | A sheet about 0.0001 mm thick anchoring epidermis to dermis; drawn at least 1 pixel wide. | brick:basal | cell | 5 | WP4 |
| fibroblast | Fibroblast | Spindle-shaped cell that makes and remodels collagen and elastic fibres. | brick:fibroblast | cell | 6 | WP4 |
| collagen | Collagen bundle | Wavy bundles of collagen fibrils woven like a basket; they give skin tensile strength. | brick:collagen | cell | 5 | WP4 |
| elastic-fibre | Elastic fibre | Thin branching fibres that let skin recoil after stretching. | brick:elastic | cell | 4 | WP4 |
| mast-cell | Mast cell | Granule-packed immune cell near vessels; its histamine causes itch and swelling in hives and allergy. | brick:mast | cell | 5 | WP4 |
| macrophage | Macrophage | A large scavenger cell that engulfs debris and microbes. | brick:macrophage | cell | 4 | WP4 |
| t-cell | T cell | A resident memory lymphocyte; skin holds about twice as many T cells as the blood. | brick:tcell | cell | 3 | WP4 |
| endothelial | Endothelial cell | A thin cell lining the capillary; its nucleus bulges into the lumen. | brick:endothelial | cell | 4 | WP4 |
| pericyte | Pericyte | A contractile cell wrapping the capillary wall. | brick:pericyte | cell | 2 | WP4 |
| rbc | Red blood cell | A flexible disc about 0.008 mm across that bends to squeeze through capillaries. | brick:rbc | cell | 5 | WP4 |
| adipocyte | Fat cell | One large lipid droplet with a thin rim of cytoplasm; packed cells become polyhedral. | brick:adipocyte | cell | 5 | WP4 |
| eccrine-cells | Clear and dark cells | Sweat-making cells of the coil, wrapped by contractile myoepithelial cells. | brick:eccrine | cell | 3 | WP4 |
| sebocyte | Sebocyte | Gland cell that fills with lipid, then bursts to release sebum. | brick:sebocyte | cell | 3 | WP4 |
| hair-cuticle | Hair cuticle | Overlapping flat scales on the shaft surface, free edges pointing to the tip. | F01.shaft@0.2 | free | 4 | WP3 ([0.004, 0.3]) |
| hair-cortex | Hair cortex | Spindle keratin cells carrying sparse, mostly round pheomelanin granules. | F01.shaft@0.2 | free | 3 | WP3 ([0.004, 0.15]) |
| s-epidermidis | Staphylococcus epidermidis | A harmless resident bacterium; on dry forearm skin it is sparse, in small clusters. | brick:bacteria | cell | 3 | WP4 |

### 3.4 Scenario-registered labels

Registered in `enter()` by the scenario module, removed in `exit()`. Same grammar; band in brackets.

| id | name | description | registered by |
|---|---|---|---|
| sunburn-cell | Sunburn cell | A keratinocyte that killed itself after UV damaged its DNA. [cell] | care-sun-unprotected |
| cpd | DNA damage marker | Yellow kinks mark UV-fused DNA bases inside nuclei. Marker size is symbolic, not physical. [cell] | care-sun-unprotected, care-sunscreen |
| sunscreen-film | Sunscreen film | A film of UV filters: about as thick as the stratum corneum when wet at the label dose, thinner once dry; pools in furrows. [cell] | care-sunscreen |
| micelle | Surfactant micelle | Detergent clusters that lift oil and barrier lipids. [cell] | care-wash |
| solar-elastosis | Solar elastosis | Tangled, degraded elastic material left by years of UV. [meso] | care-twenty-summers, cond-ak-scc |
| grenz-zone | Grenz zone | A thin band of normal collagen spared above the sun damage. [meso] | care-twenty-summers, cond-ak-scc |
| munro | Munro microabscess | Neutrophils trapped in the scale. [cell] | cond-psoriasis |
| parakeratosis | Parakeratosis | Dead surface cells that kept their nuclei because they matured too fast. [cell] | cond-psoriasis |
| spongiosis | Spongiosis | Fluid forcing keratinocytes apart, stretching their desmosomes. [cell] | cond-contact-dermatitis |
| hyphae | Fungal hyphae | Threads of a dermatophyte fungus feeding only on dead keratin. [cell] | cond-tinea |
| pustule | Pustule | Neutrophils packed into the follicle opening, pierced by the hair. [meso] | cond-folliculitis |
| atypia | Atypical keratinocytes | Mutated cells growing in disorder, starting in the basal layer. [cell] | cond-ak-scc |
| keratin-pearl | Keratin pearl | Whorl of keratin inside an invasive cancer nest. [meso] | cond-ak-scc |
| naevus-nest | Naevus nest | A tidy cluster of benign mole cells. [cell] | cond-melanoma |
| pagetoid | Pagetoid melanoma cells | Single melanoma cells climbing toward the surface. [cell] | cond-melanoma |
| breslow | Breslow depth | From the top of the granular layer to the deepest tumour cell. [meso] | cond-melanoma |
| clot | Fibrin clot | Platelets and fibrin threads trapping red cells. [cell] | cut-* |
| scab | Scab | Dried clot and dead tissue; new skin grows underneath it. [meso] | cut-* |
| epithelial-tongue | Migrating epidermis | Keratinocytes crawling across the wound bed. [cell] | cut-* |
| granulation | Granulation tissue | New capillaries, fibroblasts and loose collagen filling the gap. [meso] | cut-laceration |
| myofibroblast | Myofibroblast | A fibroblast with muscle-like fibres that pulls wound edges together. [cell] | cut-laceration |
| scar | Scar | Parallel collagen with no hair, glands or papillae. [meso] | cut-incision, cut-laceration |
| suture | Suture | 4-0 monofilament thread. [macro] | cut-laceration |

---

## 4. Scenario catalogue

17 scenarios: 1 anatomy tour, 6 skin care, 6 conditions, 4 cuts. Priority: **P0** must ship in v1, **P1**
should ship, **P2** stretch. The fields named below are `TissueState` fields (full shape in §5.4); `Z0` is
the whole-block background zone, `Z1..Z4` are masked zones (§5.5). A value given at a keyframe is the value
*at* that time; between keyframes interpolate with `kf()` smoothstep unless "step" is stated. Fields not
mentioned keep their baseline. Times are real time from scenario start.

Rules for every scenario:

- **Show, not tell.** The visual change carries the lesson; the caption (<= 18 words) only names what you are
  looking at or gives one number. Gauges show quantities (TEWL, pH, dose, Breslow, tensile strength).
- Every scenario sets at least one keyframe `view` and, where the lesson is cellular, a `magnifier` so the
  cell change is visible while the main camera shows the whole block.
- Every scenario lists `sources` (ids) and `caveats` (shown under "About this scenario" in the info card).
- Immune cell positions and identities persist during a tour. Densities and recruitment are model estimates. Blood-cell and platelet counts are representative.
- Particles are stateless emitters (§5.8). Rates are visual, but their *ratios* between conditions are the
  physical ratios stated (e.g. TEWL particle rate is proportional to `sc.tewl`).

### 4.0 Anatomy tour: `anatomy-tour` (P0, WP5)

Clock: `{kind: 'stops', count: 13}`: t splits into 13 equal stops; inside each stop the camera flies (first
25 % of the stop) then holds. Labels listed for a stop get `highlight`. Scrubbing backward flies back.

| # | view (target, H) | state changes | highlights | caption |
|---|---|---|---|---|
| 1 | default, H 20 | none | epidermis, dermis, hypodermis, muscle, hair-terminal | A 1 cm cube of forearm skin, true to scale. The skin is only the thin top rind. |
| 2 | surf:0,0, H 3.2, dir (-0.3,-0.5,0.8) | none | surface, sweat-pore, hair-terminal | Hairs leave the skin at shallow angles from furrow crossings; sweat pores dot the plateaus. |
| 3 | face:-y:x=0:d=0.6, H 1.5, face-on | none | epidermis, dermis, sup-plexus, deep-plexus | Epidermis 0.075 mm, dermis 1.2 mm, then fat: most of this block is not skin. |
| 4 | F00.infundibulum, H 1.0, glass on | glass | follicle-anagen, hair-bulb, sebaceous-gland, arrector-pili, bulge | Only eight of thirty follicles are growing; the five terminal ones reach the fat border. |
| 5 | F06.club, H 0.6, glass | glass | follicle-telogen, club-hair | Most forearm follicles are resting, each holding a white club hair near the surface. |
| 6 | F01.orifice, H 1.2, side view | `hair.apm` rises for 1.5 s, holds for 3 s and relaxes for 4 s, starting 0.5 s after arrival. Timing is illustrative. | arrector-pili, palisade | A tiny muscle pulls on the follicle sheath. The hair rises and the skin puckers around it. |
| 7 | E000.coil, H 1.0, glass | glass | eccrine-coil, eccrine-duct, acrosyringium | 108 sweat glands coil at the dermis-fat border; their ducts open straight onto the skin. |
| 8 | face:-y:x=1:d=0.5, H 1.5, glass | glass | sup-plexus, deep-plexus, vertical-vessels, capillary-loop, lymphatic, nerve-plexus | Two flat vessel nets, joined by vertical vessels, feed capillary loops just under the epidermis. |
| 9 | face:-y:x=0.5:d=0.05, H 0.16 | none | basal-cell, spinous-cell, granular-cell, stratum-corneum | Cells are born at the base and flatten as they rise for about 40 days. |
| 10 | brick:melanocyte, H 0.05 | none | melanocyte, melanin-cap, langerhans | Melanocytes hand melanin to keratinocytes, which cap their nuclei against UV. |
| 11 | surf:0.3,0.3 top-down oblique, H 0.06 | none | corneocyte, lipid-lamellae, corneodesmosome | Sixteen layers of dead flakes and lipid mortar keep the water in. |
| 12 | face:-y:x=-1:d=0.3, H 0.12 | none | fibroblast, collagen, elastic-fibre, mast-cell, macrophage | Fibroblasts spin collagen; mast cells and macrophages wait beside the vessels. |
| 13 | face:-y:x=0:d=5, H 8 | none | hypodermis, superficial-fascia, deep-fascia, muscle, vein, cutaneous-nerve | Fat lobules, two fascial sheets, then muscle fibres running along the arm. |

Caveats: hair-stream direction varies between people; touch dome and Ruffini densities are poorly known.
Sources: sandby2003, taylor2013, otberg2004, jonsson2017, seago1985, braverman2000, montagna1974, ueda2019, koehler2011, lboukili2023, elsevierapm, ezure2022.

---

### 4.1 Skin care (WP6)

#### 4.1.1 `care-wash`: Soap vs gentle cleanser (P0)

Zones: **Z1** = half x < 0 "Alkaline bar soap, hot water (40 C)"; **Z2** = half x > 0 "Syndet cleanser pH 5.5,
lukewarm". Feather 0.15 mm. View: compare view (radial face frontal). Magnifier: SC at `surf:-0.6,-2`
(left) with a toggle button to switch to `surf:0.6,-2` (right).
Clock: piecewise: [0, 0.30] -> 0-30 min (lin); [0.30, 0.55] -> 30 min-12 h (log, tau 10 min); [0.55, 1] ->
12 h-12 d (log, tau 1 d). Washing events: one at 0 s, then (fast-forward segment) 4/day on days 1-5, stop.
`pH`, `waterOuter` and `tewl` are computed with `impulseTrain()` over the wash events (deterministic).
Gauges: pH (per zone), TEWL g/m^2/h (per zone).

| t | Macro | Cell (SC zoom) | TissueState | caption |
|---|---|---|---|---|
| 0 | identical halves | 16 layers, ochre lipid mortar, rivets, NMF sparkle | baseline (pH 4.9, tewl 6) | Two halves of the same forearm, about to be washed. |
| 0-2 min (wash) | lather film both; steam particles over Z1 | micelles grab lipid fragments; Z1 corneocytes swell twice as much | Z1 film{kind:'soap-lather', wetUm 30}, sc.swelling 1.8; Z2 film 'syndet-lather', swelling 1.2; particles micelle (Z1 rate 2x Z2), steam (Z1) | Detergent micelles lift oil and barrier lipid; soap swells the dead cells far more. |
| 10 min (dry) | Z1 faintly matte; Z2 unchanged | Z1 bricks shrink and curl, gaps in mortar, NMF dim in top 3 layers | Z1: swelling 0.9, edgeCurl 0.4, lipidIntegrity 0.75, nmf 0.7, pH 6.5, tewl 10. Z2: lipidIntegrity 0.95, pH 5.2, tewl 6.6 | Soap left the surface alkaline (pH 6.5) and lets water escape faster. |
| 30 min | | Z1 rivets (corneodesmosomes) thinning patchily | Z1 desmoRetention -0.3 (premature loss, patchy), pH 6.0 | An alkaline surface switches on enzymes that loosen cells too early. |
| 3 h | | lamellar bodies fuse at SG1 and release new lipid discs (both halves; more in Z1) | Z1 pH 5.0, tewl 8, particle lamellar-release; Z2 pH 4.9, tewl 6 | Repair: granular cells release lipid packets to rebuild the mortar. |
| day 5 (after 4 washes/day) | Z1 faint pink, fine scale; Z2 normal | Z1 disordered top layers; lower spinous mild spongiosis; few T cells | Z1: tewl 18, erythema 0.25, scale 0.3, lipidIntegrity 0.5, spongiosis 0.15, lymphoExo +100/mm^2. Z2: tewl 7, lipidIntegrity 0.95 | Five days of hot soap: water loss tripled and early irritant dermatitis. |
| day 12 (7 d after stopping) | both normal | mortar restacked | Z1 tewl 6.5 (90 % recovered), erythema 0, scale 0.05 | A week after stopping, the barrier is about 90 % repaired. |

Particles: micelle (0.005 mm spheres, symbolic size noted), steam, water-vapour (rate proportional to tewl),
lamellar-release. Caveats: soap pH shift magnitude and recovery time are unverified for adult forearms; TEWL
numbers come from exaggerated arm-wash studies on the volar forearm. Sources: ananthapadmanabhan2004,
hachem2003, ghadially1995, menon1992, tupker1997, lambers2006, korting1987.

#### 4.1.2 `care-winter-moisturize`: Winter dryness and moisturiser (P0)

Zone: Z0 only. Variant `product`: `humectant` (glycerin 10 %, default) | `occlusive` (petrolatum) |
`ceramide` (ceramide:cholesterol:FFA 3:1:1). Clock: piecewise: [0, 0.4] -> days 0-14 of dry indoor winter air
(RH 25 %), log tau 1 d; [0.4, 0.7] -> application on day 14, 0-24 h (log, tau 2 min); [0.7, 1] -> days 15-28
of daily use (lin). Gauges: hydration (Corneometer AU), TEWL.

| t | Macro | Cell | TissueState (Z0) | caption |
|---|---|---|---|---|
| day 0 | normal | baseline | waterOuter 0.20, AU 50 | Indoor winter air at 25 % humidity starts drying the outer layers. |
| day 7 | faint ashy haze, skin lines sharper | outer corneocytes curl; rivets kept in top layers; NMF dims | waterOuter 0.12, desmoRetention 0.6, edgeCurl 0.5, nmf 0.6, scale 0.35, flakes 0.2, AU 38 | Dry cells cannot shed singly: their rivets fail to dissolve. |
| day 14 | ashy, white flakes lift at polygon edges; fine cracks along furrows | clumps of 10-30 cells lift together | waterOuter 0.08, desmoRetention 0.9, edgeCurl 0.8, scale 0.6, flakes 0.35, fissures 0.15 (depth 25 um, no blood), tewl 8, AU 30 | Flakes mean shedding failed, not that skin sheds too fast. |
| day 14 + 0 | cream applied, satin sheen | film covers surface, wet 10 um (1 mg/cm^2) | film{kind:product, wetUm 10, wet 1}, gloss 0.6 | A cream film about as thick as half the stratum corneum. |
| + 10 min | sheen settles | humectant: water evaporates, ~3 um left. occlusive: film stays ~10 um (anhydrous). ceramide: lipid beads enter mortar | humectant/ceramide dryUm 3, wet 0; occlusive dryUm 10 | Most of a lotion is water that evaporates within minutes. |
| + 1 h | ash gone, flakes lie flat | humectant: glycerin dots in top 10 um, corneocytes plump, edges uncurl. occlusive: vapour particles bounce back. ceramide: beads stack into lamellae | humectant: swelling 1.25 (top 5 layers), edgeCurl 0.2, scale 0.1, AU 45, tewl 7.5. occlusive: tewl 0.16 (-98 %), edgeCurl 0.3, AU 42. ceramide: lipidIntegrity 0.8, tewl 6.5 | (product-specific) Glycerin pulls water into the outer cells. / Petrolatum cuts water loss by 98 %. / Matched lipids rebuild the mortar. |
| + 24 h | effect partly fades | | humectant AU 36; occlusive film rubbed to 20 %, tewl 7; ceramide lipidIntegrity 0.85 | Without reapplication, much of the effect fades within a day. |
| day 28 (daily use) | smooth, even, no flakes | single-cell shedding restored; rivets dissolve normally | waterOuter 0.18, desmoRetention 0.1, edgeCurl 0.05, scale 0.05, flakes 0, fissures 0, tewl 6, AU 48 | Two weeks of daily moisturiser: cells shed one by one again. |

Particles: water-vapour (rate proportional to tewl), humectant (glycerin dots), lipid beads (ceramide).
Caveats: SC thickness change with ordinary moisturiser use is unverified; occlusive rub-off time is an
estimate; HA does not reach the dermis (myth). Sources: rawlings2004, ghadially1992, man1993, fluhr1999,
heinrich2003, caspers2001.

#### 4.1.3 `care-sun-unprotected`: Sunburn and tan (P0, flagship)

Zone: Z0. View: block at H 6 with magnifier on epidermis (`face:-y:x=0.5:d=0.05`, H 0.16). Clock: piecewise:
[0, 0.25] -> 0-60 min exposure (lin); [0.25, 0.55] -> 1 h-3 d (log, tau 1 h); [0.55, 1] -> 3 d-42 d (log,
tau 2 d). Dose: UVI 7 for 60 min = 6.3 SED = 2.1 MED (MED 3.0 SED). Gauges: UV dose (SED, MED), CPD
remaining (%), erythema index.

| t | Macro | Cell (epidermis inset) | TissueState (Z0) | caption |
|---|---|---|---|---|
| 0 | midday light, warm key | violet UVB streaks stop mostly in SC/upper epidermis; ~15 % reach basal; lavender UVA reaches papillary dermis; yellow CPD kinks appear in nuclei, densest in upper layers; melanin caps shade some basal nuclei | particles uv-b, uv-a; epi.cpd ramps 0 -> 1 linearly to 60 min | UVB stops mostly in the epidermis; UVA reaches the dermis. |
| 15 min | faint grey darkening | existing melanin darkens slightly | epi.ipd 0.5 (holds during exposure) | Existing melanin darkens within minutes; no new pigment yet. |
| 60 min | exposure ends | CPD max | cpd 1.0, pp64 0.33, ipd 0.5 -> 0 by +60 min | 6.3 standard erythema doses: about twice what burns this skin. |
| +3 h | | 6-4 photoproducts half repaired; melanocytes still gaining CPD markers | pp64 0.17, cpd 0.94; melanocyte CPD +0.2 ("dark CPD") until +3 h | Melanocytes keep making DNA damage for hours after the sun is gone. |
| +4 h | pink begins | capillary loops widen | erythema 0.15, vessels.lumen 1.3, plexusDilation 1.2 | Redness starts as capillary loops widen. |
| +18 h | **peak redness** | loops dilated | erythema 0.7, lumen 1.6, plexusDilation 1.5, leak 0.2, dermis.edema 0.15 | Peak redness at about 18 hours. |
| +24 h | | shrunken hot-pink sunburn cells with pyknotic nuclei in mid spinous; Langerhans cells -60 % | sunburnPerMm 20, langerhans 0.4, cpd 0.57 | Sunburn cells: keratinocytes that killed themselves rather than keep damaged DNA. |
| +3 d | redness fading, tan beginning | melanocytes larger, more dendrites | erythema 0.2, sunburnPerMm 2, dendricity 1.3, melanin 1.05 | Melanocytes enlarge and grow more branches. |
| +8 d | **peak tan** (modest), slight peeling | melanosome clusters transferred; denser caps; epidermis thicker | erythema 0, melanin 1.35, transfer 1.5, viableUm 66, sc.thicknessUm 21, flakes 0.15, langerhans 0.8, cpd 0.02 | A tan gives protection worth only about SPF 3. |
| +42 d | tan faded | pigmented cells carried up and shed | melanin 1.05, viableUm 57, sc 18, langerhans 1 | Six weeks later the tanned cells have been shed. |

Caveats: sunburn-cell density, Langerhans depletion, tan magnitude and single-dose thickening are unverified
estimates; CPD markers are symbolic in size. Sources: bruls1984, mouret2006, bykov1999, premi2015,
schreier2007, cui2007, sheehan1998, fitzpatrick9, who2002, cie.

#### 4.1.4 `care-sunscreen`: Sunscreen: label dose vs real-world dose (P0)

Zones: **Z1** = x < 0 "SPF 30 at 2 mg/cm^2"; **Z2** = x > 0 "SPF 30 at 0.75 mg/cm^2". Same sun as 4.1.3,
exposure 15-75 min. Variant `swim`: `reapply` (default) | `no-reapply` (swim at 2 h removes 80 % of film,
then 60 more min of sun). Clock: piecewise: [0, 0.15] -> 0-15 min (dry-down); [0.15, 0.5] -> 15-75 min
exposure; [0.5, 1] -> 75 min-48 h (log, tau 1 h); with `no-reapply` the middle segment is 15-195 min.
Gauges: effective SPF and dose (MED) per zone.

| t | Macro | Cell | TissueState | caption |
|---|---|---|---|---|
| 0 | white film both halves | film zoom: Z1 even 20 um wet; Z2 7.5 um, thin on ridges, pooled in furrows | Z1 film{sunscreen, wetUm 20, pooling 0.5, spf 30}; Z2 film{wetUm 7.5, pooling 0.8, spf 10} | Same SPF 30 bottle: label amount on the left, typical amount on the right. |
| 15 min | films dry | Z1 dry 8 um; Z2 ~3 um, ridges nearly bare | Z1 dryUm 8; Z2 dryUm 3 | Real-world use is a third to a half of the tested amount. |
| 15-75 min | | photons absorbed in film (flash, heat shimmer); 1 in 20 scattered by mineral particles; Z1 transmits 1/30, Z2 ~1/10 with more under ridges | Z1 cpd 0.033; Z2 cpd 0.10 (x2 under ridges) | SPF 30 lets through 1 in 30 burning photons; thin film lets through more. |
| +24 h | Z1 no redness; Z2 none or barely visible on ridges | Z2 a few sunburn cells | Z1 erythema 0; Z2 erythema 0.05 (ridges only), sunburnPerMm 1 | Neither half burned at this dose, but the thin half took three times the damage. |
| no-reapply: +2 h swim | both films 80 % gone | | films x0.2; spf Z1 6, Z2 2 | A swim strips most of the film. |
| no-reapply: +24 h | Z2 pink; Z1 not visibly red (~0.5 MED received: DNA damage without a burn) | Z2 sunburn cells; Z1 CPD only | Z1 erythema 0, cpd 0.23, sunburnPerMm 0; Z2 erythema 0.45, cpd 0.68, sunburnPerMm 10 | Without reapplying, protection collapses. |

Caveats: how SPF falls with thinner application is disputed (linear vs exponential); this uses the
optimistic linear relation, so real protection on the right may be lower. Mineral filters mostly absorb
(about 95 %). Sources: iso24444, faurschou2007, bechthomsen1992, autier2001, cole2016, green1999,
green2011, hughes2013.

#### 4.1.5 `care-retinoid`: Tretinoin 0.05 % nightly (P1)

Zone: Z0. Variant `start`: `photoaged` (default: elastosis 0.4, collagen 0.8, fibroCollapse 0.3, dej flatten
0.2, pigment lentigo mottling 0.3) | `young`. Clock: log over 0-365 d, tau 7 d. Magnifier: epidermis.
Gauges: viable epidermis (um), TEWL, new collagen (relative).

| t | Macro | Cell | TissueState (Z0) | caption |
|---|---|---|---|---|
| day 0 | (start state) | | | Retinoic acid enters keratinocyte nuclei and switches on new genes. |
| day 4 | | basal mitoses flash more often | epi.mitosis 1.5 | Within days, basal cells divide faster. |
| week 2 | pink, flaky ("retinoid dermatitis") | surface scale lifts; loops glow | erythema 0.3, scale 0.4, tewl 11, vessels.lumen 1.2 | It often gets worse before better: irritation peaks around two weeks. |
| week 6 | settled | | erythema 0.05, scale 0.05, tewl 6.5 | The skin accommodates. |
| month 6 | more even colour | viable epidermis 57 -> 74 um; one more granular row; SC compact; thinner melanin caps | viableUm 74, granularLayers 4, sc.thicknessUm 14, compaction 0.8, mitosis 2, melanin 0.75, pigment.mottling 0.15 | Living epidermis thicker by about 30 %; the dead layer thinner and tidier. |
| month 12 | finer texture | fibroblasts spindle-shaped and active; new fine collagen in papillary dermis | fibroActivity 1.8, fibroCollapse 0.1, collagen 0.95 (papillary), elastosis 0.35 | New collagen formation rose about 80 % in photodamaged skin. |

Caveats: retinoids partly, not fully, repair photoaging; data from tretinoin 0.025-0.1 %; retinol is ~20x
weaker. Sources: kang1995, weiss1988, griffiths1993, kafi2007, fisher1996.

#### 4.1.6 `care-twenty-summers`: Twenty summers, with and without daily sunscreen (P1)

Zones: **Z1** x < 0 "habitual unprotected sun"; **Z2** x > 0 "daily sunscreen". Clock: linear 0-20 years, with
each summer (June-August) contributing an `mmp` pulse in Z1 (Z2 pulses at 0.15x). The person ages from 35 to
55 in both halves (intrinsic ageing applies to both). Gauges: years, collagen (relative).

| t | Z1 (unprotected) | Z2 (sunscreen) | caption |
|---|---|---|---|
| year 0 | baseline | baseline | Same arm, two habits, twenty years. |
| each summer | MMP "scissor" particles cut papillary/upper-reticular collagen; procollagen dips (fibroActivity 0.2 for 1 day per burn) | scissors at 0.15x | Even sun that never burns switches on collagen-cutting enzymes for days. |
| year 10 | elastosis 0.35 (grey-yellow tangle in the upper dermis, papillary and upper reticular, below a spared grenz zone of 80 um); collagen 0.85; 2 solar lentigines (1-3 mm) | elastosis 0.05, collagen 0.97 | Damaged elastic material builds up beneath a spared band. |
| year 20 | elastosis 0.8, grenzUm 60, collagen 0.7, fibroCollapse 0.5, dej flatten 0.35, viableUm 50, telangiectasia 0.4, 3 lentigines + 2 white guttate spots, one 4 mm rough AK patch (Z3 disc at (-2.5, 2), atypia 0.33, akScale) | elastosis 0.12, collagen 0.92, flatten 0.1, viableUm 55 | Unprotected: sagging collagen, mottled pigment, a precancer. Protected: close to its age. |

Caveats: collagen loss of 20-50 % and epidermal thinning magnitudes are unverified; the protected side
follows Hughes 2013 (no detectable increase in photoaging over 4.5 y), extrapolated. Sources: fisher1996,
fisher1997, griffiths1993, hughes2013, varani2006, weedon, mckee.

---

### 4.2 Conditions (WP7)

#### 4.2.1 `cond-psoriasis`: Plaque psoriasis (P0)

Zone **Z1** = half x < 1.0 (60 % plaque), feather 0.3 mm, profile 'plateau' (sharp edge). Variant `course`:
`untreated` | `treated` (default; IL-17/IL-23 biologic from week 12; the weeks 8-14 "race" segment still shows the untreated week-8 plaque, and treatment effects are first drawn at week 14). Variant `scrape`: off | on (Auspitz:
removes scale over a 2 mm disc at (-2, 0) at the current time). Clock: piecewise: [0, 0.35] -> weeks 0-8
development (lin); [0.35, 0.65] -> weeks 8-14 chronic plaque incl. the "race" (lin); [0.65, 1] -> weeks 14-28
treatment (lin). Gauges: transit time (days), epidermal thickness (um).

| t | Macro | Cell / tissue | TissueState (Z1) | caption |
|---|---|---|---|---|
| week 0 | normal (optional Koebner scratch line) | T cells and dendritic cells gather around papillary vessels | lymph infiltrate 0.2 | Immune cells gather around vessels before anything shows. |
| week 1 | faint pink dots | capillaries dilate first | lumen 1.6, erythema 0.2 | The earliest change: capillaries widen. |
| week 4 | pink, slightly raised, scaling | rete elongating, granular layer patchy, parakeratotic mounds with neutrophils | viableUm 110, halfAmpUm 60, regularity 0.6, granularLayers 1.5, parakeratosis 0.5, neutroSC 8, transitDays 10, mitosis 4, prolifLayers 2, lumen 2.2, loopHeight 2.5 | Cells are now pushed up too fast to mature. |
| week 8 (chronic) | sharp-edged salmon plaque, silvery lamellar scale, raised ~0.4 mm; hairs still emerge | regular club-shaped rete like a test-tube rack; no granular layer; nuclei retained in SC; Munro microabscesses; tall tortuous loops under a thinned suprapapillary plate ~25 um thick (just below the scale, ~85 um below the scale surface) | viableUm 150, halfAmpUm 125, regularity 1.0, granularLayers 0, parakeratosis 1, sc.thicknessUm 60, scale 0.9 (silvery, extraElevUm 300), neutroSC 20, kogoj 0.3, transitDays 4, mitosis 10, prolifLayers 3, lumen 3.3, loopHeight 5, tortuosity 1, erythema 0.75 | Regular, elongated rete ridges; capillaries reach to just below the scale. |
| weeks 8-14 (race) | | one tagged basal cell per zone rides the conveyor: Z1 cell reaches the surface at day 4 still carrying its nucleus; Z0 cell at day 40 | particles tagged-cell (Z0, Z1) | Same journey: 40 days in normal skin, 4 days in the plaque. |
| scrape on | scale lifts in layers; glossy red film; pinpoint blood dots in a grid | cross-section: thin plate over each loop | auspitz 1 within 2 mm disc; dot spacing = papilla spacing | Scrape the scale: pinpoint bleeds mark each capillary loop. |
| treated: week 14 | | neutrophils gone first | neutroSC 0, kogoj 0 | With treatment, neutrophils leave first... |
| week 17 | scale thinning | parakeratosis clears, granular layer returns | parakeratosis 0.2, granularLayers 2.5, scale 0.3 | ...then normal maturation and the granular layer return... |
| week 22 | flat pink | rete shorten | viableUm 75, halfAmpUm 40, transitDays 25, mitosis 1.5 | ...then the thickening settles... |
| week 28 | faint pink, maybe pale ring | capillaries last to normalise | lumen 1.3, loopHeight 1.3, erythema 0.15, pigment{kind:'hypopigment', amount 0.15} | ...and widened capillaries normalise last. |

Untreated variant holds the week-8 state to week 28. Caveats: thickness, papilla height and loop lumen are
medium/low-confidence morphometry; "4 days" is transit time, not cell-cycle time (37 h vs 311 h). Sources:
lowes2007, weinstein1965, weinstein1984, weedon, bolognia, braverman1997, man2023.

#### 4.2.2 `cond-contact-dermatitis`: Allergic contact dermatitis (poison-ivy streak) (P0)

Zone **Z1** = band from (-5.5, -3.5) to (5.5, 3.0), width 3 mm, feather 0.6, profile 'dome'. Person already
sensitised. Variant `branch`: `acute` (default) | `chronic` (P1: repeated re-exposure to the allergen plus months
of scratching -> lichenification; a single poison-ivy contact resolves as in the acute branch and does not become
chronic; the info card MUST say so).
Clock: log 0-21 d, tau 6 h (acute); chronic: lin 0-6 months. Gauges: TEWL.

| t | Macro | Cell / tissue | TissueState (Z1) | caption |
|---|---|---|---|---|
| 0 h | plant brushes the arm | hapten particles cross SC and bind proteins; Langerhans cells extend dendrites | particles hapten; langerhans dendricity shown by `epi.langerhans` 1 + highlight | Plant oil crosses the barrier and binds skin proteins. |
| 12 h | nothing visible | LCs leave toward lymphatics; memory T cells exit venules | langerhans 0.7, lymph infiltrate 0.2 | Memory T cells recognise it; nothing shows yet. |
| 24 h | red, puffy streak | perivascular lymphocytes, papillary oedema | erythema 0.35, edema 0.3, lymph 0.5, lumen 1.4 | A day later the streak reddens and swells. |
| 48 h | tiny vesicles appear | spongiosis: fluid between keratinocytes stretches desmosomes; microvesicles 100 um; lymphocytes enter epidermis | spongiosis 0.6, microvesiclesPerMm2 15, microvesicleUm 100, lymphoExo 300 | Fluid pries keratinocytes apart and pools into blisters. |
| 72 h (peak) | glistening pinhead vesicles 1.5 mm, intensely red | vesicles coalesce inside the spinous layer; few eosinophils | erythema 0.8, spongiosis 0.9, vesiclesPerCm2 40 (1.5 mm), eos 0.2, tewl 18 | Blisters form inside the epidermis, not beneath it. |
| day 5 | vesicles rupture, yellowish serous crust (NOT honey-coloured: that signals impetiginisation) | serum, neutrophils and debris form crust; mild thickening; parakeratosis | vesiclesPerCm2 0, crustUm 100 (serous), parakeratosis 0.3, viableUm 80, neut 0.3 | Broken blisters weep and dry into a yellow crust. |
| day 10 | crust shedding, pink, scaly | spongiosis gone | erythema 0.3, scale 0.3, crustUm 0, spongiosis 0.05 | Swelling clears first; scale and pink linger. |
| day 21 | nearly normal, faint brown | | erythema 0.05, viableUm 57, pigment{pih, 0.15} | Three weeks after contact, only faint pigment remains. |
| chronic: 6 mo | thick, leathery, exaggerated skin lines, excoriation tracks | acanthosis 180 um, compact SC 50 um, hypergranulosis, vertical collagen streaks | viableUm 180, sc.thicknessUm 50, compaction 1, granularLayers 4, verticalStreaks 1, reliefDepth 2, pigment{pih, 0.3}, lymph 0.2 | Months of scratching thicken the skin into leather. |

Caveats: lesion timings are typical (poison-ivy reactions can appear from 1 day to over a week after contact); a
honey-coloured crust would mean secondary S. aureus infection (impetiginisation), which is not shown; S. aureus
colonisation is a feature of atopic dermatitis, which this scenario does not model. Sources: bolognia,
fitzpatrick9, weedon, palmer2006, totte2016, emanuel2013, virgens2022.

#### 4.2.3 `cond-tinea`: Ringworm (tinea corporis) (P0)

Zones: **Z2** = disc centre (-18, -8), radius `r(t) - 1.5` "partly cleared centre"; **Z1** = ring centre
(-18, -8), radius `r(t) = 9 + 2 * weeks` mm, width 3 mm, feather 0.8 (active edge). Variant `treatment`:
`antifungal` (default, terbinafine from week 6) | `steroid` (tinea incognito) | `none`. Clock: lin 0-10
weeks. Gauges: depth of hyphae (um) vs depth of nearest capillary (60 um).

| t | Macro | Cell | TissueState | caption |
|---|---|---|---|---|
| week 0 | nothing | spores (4 um) on corneocytes germinate | Z0 microbes.spores 0.2 (patch near (-5,-5)) | Fungal spores land on dead keratin and germinate. |
| week 2 | still nothing in block | hyphae (3 um) run horizontally between corneocytes, stop at SG | (edge not in block yet) | It's a fungus, not a worm, and it lives only in dead keratin. |
| week 3-6 | curved pink scaly band sweeps across the block corner, outward 2 mm/week | Z1: hyphae in SC only ("sandwich"); neutrophils in SC; mild spongiosis; perivascular lymphocytes | Z1: hyphae 1, neutroSC 6, spongiosis 0.2, erythema 0.55, scale 0.5, extraElevUm 30, lymph 0.3. Z2: erythema 0.1, scale 0.1, pigment{pih 0.1} | The ring grows outward; inflammation follows the living edge. |
| week 6 (antifungal starts) | ring stops | | r frozen at 21 | Treatment stops the advance. |
| week 8 | fading | dead hyphae carried up and shed with the SC | hyphae 0.2, erythema 0.2, scale 0.2 | Dead fungus leaves as the stratum corneum is shed. |
| week 10 | near normal | | hyphae 0, erythema 0.03 | |
| steroid variant: week 6-10 | redness fades but band widens and blurs | hyphae multiply | erythema 0.2, scale 0.15, hyphae 1.5, ring width 5 mm, r keeps growing | A steroid hides the redness while the fungus spreads. |

Caveats: edge advance rate is an estimate. Sources: weedon, bolognia.

#### 4.2.4 `cond-folliculitis`: Bacterial folliculitis (P1)

Zone **Z1** = follicles {ids: F01, F02, F08, F11, r: 1.5 mm}, profile 'dome'. Clock: log 0-10 d, tau 3 h.
The main camera moves from F01 to its infundibulum and frames the pustule at H 0.6 mm at 48 h.

| t | Macro | Cell / tissue | TissueState (Z1 + follicle) | caption |
|---|---|---|---|---|
| 0 | (optional razor pass) | S. aureus clusters (1 um) enter the ostium | microbes.sAureus 0.5 (follicle canals); follicle.ids as above | Bacteria slip into four hair openings. |
| 18 h | 4 red follicular bumps | neutrophils leave venules and gather round the infundibulum | follicle.halo 0.6, erythema 0.4, neut 0.5 | Neutrophils swarm to the upper follicle. |
| 48 h | 1.5 mm yellow-white domes pierced by a strawberry-blonde hair, 3 mm pink halo | neutrophils pack the infundibulum; deeper follicle untouched | follicle.pustule 1, extraElevUm 250 (dome), neut 1 | Neutrophils crowd the upper follicle, forming a pustule around the hair. |
| day 6 | pustules dry to crusts | | pustule 0.2, crustUm 80, erythema 0.2 | The pustules dry and crust over. |
| day 10 | faint brown spots; hairs still growing | follicles intact | pustule 0, crustUm 0, pigment{pih 0.15} | The follicles survive; only faint marks remain. |

The model only shows superficial infection. The number of cells depends on the available space and degree of distension.
Sources: bolognia, weedon, ross, miro2012, schubert1989.

#### 4.2.5 `cond-ak-scc`: Sun damage to skin cancer: actinic keratosis -> SCC (P0)

Z0 background = photoaged (elastosis 0.7, grenzUm 60, collagen 0.75, 3 lentigines, telangiectasia 0.4).
Zone **Z1** = blob centre (0.8, -1.2), radius 2.5 mm (grows to 4 mm in SCC), irregularity 0.15. Variant
`path`: `progress` (default) | `cryotherapy` (at year 2). Clock (progress): piecewise years 0-8 (lin);
cryotherapy: [0, 0.3] -> years 0-2; [0.3, 1] -> 0-21 days after freezing (log, tau 1 h). Gauges: invasion
depth (mm) with 2 mm high-risk line drawn on the cut face.

| t | Macro | Cell / tissue | TissueState (Z1) | caption |
|---|---|---|---|---|
| year 0 | mottled, lentigines | p53-mutant clones invisible; elastosis under grenz zone | (background only) | Decades of UV leave mutated cell clones and damaged dermis. |
| year 2 (AK I) | 5 mm rough pink patch, adherent white-yellow scale | atypical basal cells (larger, darker, crowded) in lower third; alternating parakeratosis, spared follicle openings | atypia 0.33, parakeratosis 0.7 (spared around follicles), scale 0.5 (adherent), erythema 0.35, viableUm 75, lymph 0.2 | Actinic keratosis: disordered cells in the lower third, basement membrane intact. |
| year 5 (AK II-III) | thicker scale | atypia two-thirds -> full | atypia 0.8, viableUm 110, scale 0.7 | Most keratoses never progress; this one does. |
| year 7 (SCC in situ) | well-demarcated red scaly plaque 8 mm | full-thickness atypia, mitoses at all levels, BM intact | atypia 1, radius 4, mitosis 5 | Full-thickness disorder: carcinoma in situ, still above the membrane. |
| year 8 (invasive) | firm keratotic nodule, crusted | BM tears; tongues and nests invade dermis; keratin pearls; inflamed stroma | bm 0.3, tumour{kind:'scc', depthMm 2.5, nests 1, pearls 1, exoUm 1500, ulcer 0.3}, lymph 0.6 (SCC `depthMm` is measured from the granular layer of the adjacent normal epidermis, Brantsch 2008, so the exophytic part does not count: deepest cell 2.52 mm below the surface plane, in SAT) | The basement membrane breached: invasive squamous cell carcinoma, 2.5 mm deep. |
| cryo: +0 | white frozen disc (lesion + 1 mm) | ice crystals | particles ice; surface.pallor 1 | Liquid nitrogen freezes the patch for about seven seconds. |
| cryo: +1 d | blister over patch | split at the dermo-epidermal junction | microvesicle at DEJ (blister 5 mm, extraElevUm 400), erythema 0.6 | A blister lifts the damaged epidermis away. |
| cryo: +21 d | healed, slightly pale | new epidermis grew in from edges and follicles | atypia 0, pigment{hypopigment 0.2} | New skin regrows from follicles and the edges. |

Caveats: progression is the exception (~0.6 % per lesion per year); many AKs regress. Sources: criscione2009,
werner2013, brantsch2008, weedon, thompson1993, darlington2003.

#### 4.2.6 `cond-melanoma`: Benign mole vs melanoma (P0)

Zone **Z1** = blob centre (0, 0). Variant `lesion`: `naevus` | `melanoma` (default). Naevus clock: lin age
10-60 y; melanoma clock: lin 0-36 months. Breslow probe (3D ruler in scenario layer) drops from the
granular-layer top to the deepest tumour cell; lines at 0.8 / 1 / 2 / 4 mm on the radial face. Gauges: Breslow
(mm) + AJCC T category.

Naevus:

| t | Macro | Cell | TissueState (Z1) | caption |
|---|---|---|---|---|
| age 10 | 2 mm flat even brown spot | junctional nests at rete tips | tumour{kind:'naevus-j', radiusMm 1, nests 0.6}, pigment{naevus 0.6} | A mole starts as tidy nests at the junction. |
| age 25 | 4 mm slightly raised, symmetric | nests in epidermis and dermis | tumour{naevus-c, radiusMm 2, depthMm 0.4, maturation 0.5}, extraElevUm 150 | Cells drop into the dermis and get smaller as they go deeper. |
| age 50 | dome, paler, a hair through it | dermal only, small spindle cells deep | tumour{naevus-d, depthMm 0.6, maturation 1}, pigment 0.3 | Older moles fade; benign cells mature with depth. |

Melanoma:

| t | Macro | Cell | TissueState (Z1) | caption |
|---|---|---|---|---|
| month 0 | 6 mm asymmetric, notched border, tan/brown/black | atypical melanocytes along junction outnumber nests; pagetoid cells climb | tumour{kind:'melanoma', radiusMm 3, depthMm 0, pagetoid 0.6}, pigment{melanoma, mottling 0.8} | Melanoma in situ: single cells climbing upward, above the membrane. |
| month 12 | 8 mm, enlarging, variegated | a few cells through the papillary dermis into the upper reticular dermis (0.62 mm below the surface; papillary dermis ends at 0.225 mm here) | depthMm 0.6 (Breslow), radiusMm 4 | Breslow 0.6 mm: thin melanoma, T1a. |
| month 24 | slightly raised pink-blue area inside flat lesion | dermal nodule with mitoses, no maturation | depthMm 1.5, exoUm 200, mitoses 1 | 1.5 mm, T2a: on this thin skin it already touches the fat. |
| month 36 | ulcerated nodule, bleeding | deep invasion into fat; tumour cell in a lymphatic | depthMm 4.5, ulcer 1, exoUm 1500 | 4.5 mm and ulcerated: T4b. Depth decides prognosis. |

Caveats: ~70 % of melanomas arise de novo, not from moles; a given mole very rarely transforms; amelanotic
(pink) melanomas exist and matter in this phenotype; Breslow is measured from the top of the granular layer
*over the lesion* (from the ulcer base when ulcerated), so a raised nodule's exophytic height counts toward
Breslow. Engine rule: deepest tumour cell below the baseline surface plane = `0.018 + depthMm - exoUm/1000`
(non-ulcerated). Month 24: 0.018 + 1.5 - 0.2 = 1.318 mm > 1.275 mm, so it just touches the fat (do not raise
`exoUm` without raising `depthMm`). Sources:
gershenwald2017, pampena2017, tsao2003, abbasi2004, weedon, mckee.

---

### 4.3 Cuts (WP8)

Wound geometry (global `state.wound`) uses the analytic SDF of §5.3. Default orientation variant `direction`:
`along-arm` (path along x, crosses RSTL, gapes most; default) | `around-arm` (path along y). Gape values below
are for `along-arm`; `around-arm` uses the value in brackets. RSTL overlay label shown.

#### 4.3.1 `cut-scratch`: Fingernail scratch (P0)

Geometry: kind 'abrasion-line', path y = 2.0 (along-arm) / x = 2.0, depth 0.035 mm, width 0.6 mm, gape 0.
Variant `care`: `dry` (default) | `moist`. Variant `pih`: off | on. Clock: log 0-28 d, tau 5 s.

| t | Macro | Cell | TissueState | caption |
|---|---|---|---|---|
| 0 s | thin white line, lifted SC flakes, no blood | SC and upper spinous sheared; basal layer mostly intact; a cut nerve ending flashes | wound{bleed 0}, woundBand zone: flakes 0.6 | Only the epidermis is scraped: no vessels, so no blood, but nerves sting. |
| 10 s | red line | papillary loops widen (lumen 6 -> 10 um... rendered via lumen 1.4) | woundBand(1 mm): erythema 0.5, lumen 1.4 | A red line: capillaries widen along the scratch. |
| 45 s | flare spreads past the block edges | subpapillary arterioles dilate | Z0 erythema 0.25 | The flare: a nerve reflex widens vessels around it. |
| 3 min | slight raised wheal along line | plasma leaks from venules | woundBand: edema 0.4, extraElevUm 100, leak 0.5 | Plasma leaks out; the line swells into a weal. |
| 1 h | redness fading, serous sheen | first neutrophils crawl out | Z0 erythema 0.05; neut 0.2 | |
| 24 h | dry: thin amber crust 0.05 mm / moist: clear surface | where the basal layer survived it simply rebuilds the upper layers; only the few spots scraped to the basement membrane are covered by neighbours sliding in | wound{crustUm 50 (dry) / 0, reepi 0.3 / 0.6} | The surviving basal layer rebuilds the missing layers from below. |
| 3 d | pinkish line | dry: front under crust / moist: closed | reepi 0.7 / 1 | Kept moist, it closes about twice as fast. |
| 7 d | crust off, faint pink | full epidermis, thin SC | reepi 1, crustUm 0, sc.thicknessUm 12 (band) | |
| 28 d | invisible (pih on: faint brown line) | normal; pih: melanophages in papillary dermis | all baseline; pih: pigment{pih 0.25}, melanophage 0.3 | Only the epidermis was hurt, not the dermis, so no scar forms. |

Sources: lewis1927, winter1962, hinman1963, martin1997, weisel2005.

#### 4.3.2 `cut-incision`: Paper-cut-depth incision (P0)

Geometry: kind 'incision', path passes through F01's infundibulum (y = F01.orifice.y), depth 0.35 mm, kerf
0.04 mm, gape 0.15 (0.05) mm, tapered incision. Clock: log 0-365 d, tau 10 s. At 10 min the main camera shows the clot at d 0.15 mm, H 0.10 mm. At 2 h it shows the adjacent margin at H 0.29 mm.

| t | Macro | Cell | TissueState (wound) | caption |
|---|---|---|---|---|
| 0 s | fine slit, slight gape | epidermis, papillary dermis (loops cut), the superficial vascular plexus (0.24 mm: 20-25 um arterioles and venules) and top of reticular dermis cut; nerve endings severed | gape 1, bleed 0 | A 0.35 mm cut: through capillary loops and the superficial vessel net, far above the deep plexus. |
| 8 s | tiny beads of blood | RBCs and platelets spill into the slit | bleed 0.6 | Cut capillaries bead with blood within seconds. |
| 3 min | thin red line, stops growing | platelets spread filopodia, plug vessel ends | bleed 0.2, clot 0.6 | Platelets plug the capillaries; bleeding stops in minutes. |
| 10 min | dark red thread | fibrin mesh traps RBCs; retraction begins | bleed 0, clot 1, retract 0.2 | Fine strands of fibrin form a mesh that traps red blood cells. |
| 2 h | slight pink halo | neutrophils emigrate from venules; oedema | woundBand(2 mm): erythema 0.3, edema 0.2; neut 0.4 | Neutrophils move from nearby vessels into the swollen wound margin. |
| 24 h | hairline crust | neutrophil peak; epithelial tongues dip under the clot along both walls; F01 infundibulum cells stream up too | crust 1, crustUm 60, reepi 0.5, neut 1 | Edges and the cut follicle send keratinocytes under the scab. |
| 36 h | | **epithelial bridge complete** (thin, 2-4 cells); macrophages replace neutrophils | reepi 1, neut 0.4, macro 0.8 | The two tongues meet: the surface is sealed in about a day and a half. |
| 5 d | crust lifting | capillary sprouts and fibroblasts across the gap; first type III collagen | angiogenesis 0.6, collagen 0.3, typeIII 0.35 | Fibroblasts lay a first collagen bridge. |
| 10 d | crust gone, pink line 0.2 mm | | crust 0, collagen 0.6, tensile 0.08 | |
| 30 d | faint pink | collagen denser, parallel; no papillae over a narrow band | collagen 0.8, maturity 0.3, tensile 0.3, scar band 0.15 mm | |
| 365 d | barely visible pale line; hair still grows from F01 | narrow scar band, flat DEJ, parallel type I collagen, few elastic fibres | maturity 1, typeIII 0.12, tensile 0.78; scar zone: dej flatten 1, elastic 0.3, dermis.scar 1 | A year on: a faint line, never quite as strong as before. |

Note: the path runs along x through F01's orifice, i.e. within the plane of F01's own slanted axis, so it
splits F01's infundibulum, isthmus and upper bulge lengthwise to 0.35 mm but leaves the lower bulge, the
inferior segment and the bulb (1.32 mm) intact; F01 therefore keeps growing a hair (it is not "transected" in
the sense of WP8's acceptance rule, which means cut across below the bulge). Sources: robbins, singer1999,
martin1997, levenson1965, wester1979, cines2014, odland1968, weisel2005, schubert1989.

#### 4.3.3 `cut-laceration`: Deep laceration into fat (P0)

Geometry: kind 'laceration', path y = -1.5 (along-arm), depth 4.0 mm, gape 3.0 (1.0) mm, profile U with fat
bulging into the base. Variant `closure`: `sutured` (default, 2 stitches of 4-0 at x = -2.2 and 2.2, bite
2.5 mm, at t = 1 h) | `open`. Variant `infected` (open only): off | on (from day 2). Variant `hypertrophic`
(sutured + along-arm only): off | on. Clock: log 0-365 d, tau 30 s. Gauge: tensile strength bar with a grey
100 % tick it never reaches.

| t | Macro | Cell / tissue | TissueState | caption |
|---|---|---|---|---|
| 0 s | edges spring apart 3 mm; yellow fat lobules bulge into base; cut hairs and follicles in walls | both plexuses, eccrine coils, follicle bulbs, nerve bundles severed; ruptured adipocytes | gape 1, bleed 0 | Through all 1.2 mm of dermis into the fat; the edges spring apart. |
| 5 s | blood wells and overflows (steady, not spurting) | flow from cut arterioles (50-100 um) and venules; if VEIN0 (2.6 mm deep) crosses the path it is severed too and adds a dark, steady venous ooze | bleed 1 | Steady, not spurting: these are small vessels, not a named artery. |
| 3 min | pressure (gauze ghost), flow slows | arteriolar smooth muscle constricts; platelet aggregates | bleed 0.4, clot 0.5 | Pressure, vessel spasm and platelets slow the bleeding. |
| 10 min | clot fills base; serum at margins | dense fibrin + RBCs | bleed 0, clot 1, retract 0.3 | |
| 1 h | sutured: edges pulled together, slightly everted / open: clot trench | sutured: thin fibrin seam | sutured: gape -> 0.02 mm; open: gape 1 | (sutured) Stitches bring the edges together. / (open) Left open, the gap must fill from below. |
| 24 h | halo 5-10 mm, swelling | neutrophil peak through clot; oedema | Z woundBand(6 mm): erythema 0.5, edema 0.4; neut 1 | |
| 3 d | | macrophages dominate; sutured: epithelium sealed and growing down suture tracks | macro 1, neut 0.3; sutured reepi 1 | Macrophages clear debris and spent neutrophils. |
| 5 d | sutured pink line / open: red granular base rising | angiogenesis peak; fibroblasts flood in; open: granulation fills from base, loops ~0.5 mm apart | angiogenesis 1; open granulation 0.3 | (open) Beefy red granulation tissue fills from the base. |
| 8 d | sutured: sutures removed | open: myofibroblasts pull edges in; front advances 0.25-0.5 mm/day | sutured: tensile 0.05; open: granulation 0.5, contraction 0.3, myofib 0.7, reepi 0.3 | (sutured) Stitches out: the wound holds only about 5 % of normal strength. |
| 21 d | sutured raised red line / open: epithelialised, red, smaller | collagen heavy; capillaries start to regress | tensile 0.2, collagen 0.8, typeIII 0.35; open granulation 1, contraction 0.6, reepi 1 | |
| 90 d | pink, flattening / broad pink scar | type III -> I; bundles parallel to surface; myofibroblasts gone | tensile 0.7, typeIII 0.2, myofib 0, maturity 0.5 | Three months: about 70 % of original strength. |
| 365 d | fine pale line ~1 mm / wider pale shiny hairless scar 3-5 mm | dense parallel collagen through full dermis; no follicles, glands or papillae; fibrous septum into fat | tensile 0.78, maturity 1; scar zone width 1 mm (sutured) / 4 mm (open): hair.present 0, dej flatten 1, dermis.scar 1, elastic 0.3, pigment{hypopigment 0.2} | A scar has no hair, glands or papillae, and stays weaker. |
| infected (open, d 2-7) | spreading redness beyond the block, yellow-white pus | cocci clusters on fibrin; masses of dying neutrophils; front stalled | infection 1, sAureus 1, neut 1 (pus), reepi frozen, erythema 0.8 | Infection: bacteria and dead neutrophils stall healing. |
| hypertrophic (6-12 wk) | raised 1-3 mm red firm ridge, confined to the wound line | whorled nodules of fine collagen with myofibroblasts | extraElevUm 1500 (band), erythema 0.5, myofib 0.6 | Under tension the scar overgrows, but stays within the wound. |

Caveats: wound contraction rate and re-epithelialisation speed are mostly animal data; the forearm is a
low-risk keloid site for this phototype (keloid not shown). Sources: robbins, singer1999, gurtner2008,
hinz2007, levenson1965, robson1973, borges1984, ito2005, rittie2013, weedon, wester1979, cines2014, odland1968, weisel2005, schubert1989.

#### 4.3.4 `cut-care-compare`: Graze: dry scab vs moist dressing (P0)

Geometry: kind 'abrasion-patch', band along x from x = -5.5 to 5.5 centred y = -1, width 4 mm, depth 0.10 mm
(through the epidermis into the papillary dermis: pinpoint bleeding). Zones: **Z1** x < 0 "left to dry,
scab"; **Z2** x > 0 "petrolatum + dressing". Clock: log 0-21 d, tau 1 min. Magnifier on the boundary between
halves at the band edge. Gauge: epithelial cover (%) per zone.

| t | Z1 dry | Z2 moist | caption |
|---|---|---|---|
| 0 | raw pink patch, pinpoint bleeding from papillary loops | same | A graze removes the epidermis; pinpoint bleeds mark the capillary loops. |
| 10 min | clotted dots, serum film | same, dressing applied (film occlusive) | |
| 24 h | amber-brown crust 0.15 mm; surface dermis 30-50 um desiccated; front starts beneath the dry layer | moist glistening bed; front glides across the surface | Dry, the scab forms and cells must tunnel beneath dead dermis. Moist, they glide across. |
| 2 d | islands appear around follicle openings and sweat ducts (small) | islands larger, fronts faster (0.5 vs 0.25 mm/day) | New skin grows from the edges and from follicles and sweat ducts. |
| 4 d | ~45 % covered | **100 % covered** | |
| 8 d | 100 % covered, scab still attached | pink, smooth | Moist healing closed the graze about twice as fast. |
| 21 d | slightly redder, faint texture change, possible PIH | near normal | |

TissueState per zone: `wound.plane` 'dry' | 'moist'; `wound.reepi` from `cover(t) = clamp(rate * days /
(halfWidth) + islandTerm)` with rates `reepiMmPerDayDry` / `reepiMmPerDayMoist`, island term from follicles
and eccrine pores inside the band (each island radius grows at the same rate); `crustUm` 150 (Z1) / 0 (Z2);
dry tissue loss: Z1 `wound.depthLossUm` 40. Caveats: speeds come from pig (Winter 1962) and human
partial-thickness (Hinman & Maibach 1963) data and vary; hydrogen peroxide and alcohol slow healing (myth
card). Sources: winter1962, hinman1963, field1994, smack1996, rittie2013, ito2005, wester1979, weisel2005.

---

## 5. Technical architecture

Adopts render-tech.md with these adjustments: folder layout per the brief (`src/core`, `src/anatomy`,
`src/micro`, `src/scenarios`, `src/ui`, `src/data`); layer/zone/wound functions owned by core (WP1);
all discrete placements generated centrally in `core/layout.js`; tissue state is **zoned** (up to 5 lateral
zones) so split-block comparisons and focal lesions use one contract; hair count 30; deep fascia and muscle
included in the layer stack.

Platform: three **0.160.1** (installed; prefer named imports `import { Mesh, ... } from 'three'` so the bundle
tree-shakes; addons from `three/examples/jsm/...`), WebGL2 only, Vite (shared config, `base: './'`), ES modules,
no CDN, no network requests at runtime, no image/HDR/font files (system font stack; all textures procedural).

r160 API guard (verified against `node_modules/three` 0.160.1): available and allowed: `OrbitControls.zoomToCursor`,
`.cursor`, `.minTargetRadius/.maxTargetRadius`, `WebGLRenderer.compileAsync(scene, camera)`, `AgXToneMapping`,
`RoomEnvironment` + `PMREMGenerator`, `MeshPhysicalMaterial.sheen/clearcoat`, `BufferAttribute.addUpdateRange()`,
`WebGLRenderTarget({samples})`, `readRenderTargetPixels` (synchronous), `Material.customProgramCacheKey`,
`Object3D.layers`. NOT available in r160, do not use: `readRenderTargetPixelsAsync`, `BatchedMesh` (experimental,
excluded), `InstancedMesh` per-instance `morphTexture`, `Light.shadow.intensity`, reversed-depth buffer, WebGPU /
TSL nodes, `BufferAttribute.updateRange` (deprecated since r159: use `addUpdateRange`).

Sections 5.16-5.19 (added in the engineering review) are part of the contract: the `ctx` object, module entry
points, the integration protocol and the mobile/touch rules.

### 5.1 File layout and ownership

```
packages/skin-deep/
  package.json, vite.config.js                 LEAD (thumbnail: {"waitFor": "!#boot", "settle": 1500})
  research/                                    LEAD (reports, SPEC.md, SPEC-ERRATA.md)
  index.html                                   WP5 (all DOM ids of §5.12; loads src/main.js)
  tools/
    serve.mjs                                  WP1  static server for a build dir (node builtins)
    smoke.mjs                                  WP1  Playwright smoke test (§5.15)
    parity.mjs                                 WP1  node: rng golden values, layers/zones/wound invariants, DERIVED
    check-wp2.mjs ... check-wp8.mjs            WPn  node + optional browser checks for that package
  src/
    main.js                                    WP1  bootstrap order (§5.2)
    data/
      anatomy.js                               WP1  §2 tables verbatim + DERIVED
      palette.js                               WP1  §2.11 (Living + H&E)
      style.js                                 WP1  lights, exposure, tone mapping, material params (Fable-tunable)
      labels.js                                WP5  §3 tables verbatim
      sources.js                               WP5  Appendix A verbatim
    core/
      contract.js                              WP1  enums: LAYER, KIND, CELL, PARTICLE, ZONE_MASK, EVENTS, LOD, TIER
      bus.js                                   WP1
      rng.js                                   WP1  mulberry32, hash32, pcg3d (JS)
      layers.js                                WP1  surfaceHeight, layerStack, layerAt, dej (§5.3)
      zones.js                                 WP1  zone masks, sampleTissue (§5.5)
      wound.js                                 WP1  wound SDF and fill (§5.3.4)
      layout.js                                WP1  all discrete placements (§2.10, §5.3.5)
      capsules.js                              WP1  capsule registry, DataTexture + 32x32 grid index
      anchors.js                               WP1  anchor registry and reference parser (§5.9)
      inventory.js                             WP1  ctx.inventory (counts for __skin.inventory())
      state.js                                 WP1  baselineState, cloneState, finalizeState, diffState, packState, hashZone
      pack.js                                  WP1  PACK table (single source for JS packing + generated GLSL accessors, §5.4)
      tissue.js                                WP1  tissueToWorld / worldToTissue (instance coordinates, §5.6), follicleBumps
      timeline-math.js                         WP1  kf, kfObj, pulse, decay, impulseTrain, makeClock, units
      engine.js                                WP1  scenario engine (§5.10); no three/DOM imports (runs in Node)
      headless.js                              WP1  createHeadlessContext() for Node check scripts (§5.16)
      context.js                               WP1  createContext() (§5.16)
      renderer.js                              WP1  renderer, scene, lights, env, tone mapping, viewports (magnifier)
      camera.js                                WP1  OrbitControls config, presets, flyTo, keep-outside, cameraApi
      pick.js                                  WP1  analytic picking (surface/faces by ray march, capsules, pick providers)
      lod.js                                   WP1  band weights per viewport, withDitherFade, minCoverageLine helper
      quality.js                               WP1  probe-context tier detection, frame governor
      testapi.js                               WP1  window.__skin (§5.15)
      glsl/uniforms.glsl.js                    WP1  the ONLY place shared uniforms/samplers are declared (§5.4)
      glsl/hash.glsl.js, layers.glsl.js, zones.glsl.js, wound.glsl.js, tissue.glsl.js, dither.glsl.js   WP1
    anatomy/                                   WP2 (macro anatomy)
      index.js                                 buildMacro(ctx)
      block.js, section-material.js            block box faces + microtome cap
      glsl/section.glsl.js, glsl/structures.glsl.js, glsl/skin-light.glsl.js
      surface.js                               top skin mesh, normal bake, wound/elevation displacement, skin material
      dej-sheet.js                             translucent DEJ sheet with papillae (Glass + meso)
      hypodermis.js                            fat lobules, septa, superficial fascia, deep fascia
      muscle.js
      vessels.js                               plexuses, vertical pairs, capillary-loop tiles, vein, baskets
      lymphatics.js, nerves.js, receptors.js   (touch dome, Ruffini, Pacinian toggle, nerve plexuses, cutaneous nerve)
      eccrine.js                               coils, ducts, acrosyringia, pores
    anatomy/pilo/                              WP3 (hair & pilosebaceous)
      index.js                                 buildPilo(ctx)
      hair-shaft.js, glsl/hair.glsl.js         shafts above and below the surface, hair shader, min-coverage
      follicle.js                              sheaths per phase, bulb, papilla, club, infundibulum
      sebaceous.js, arrector.js, palisade.js
      hair-state.js                            apply TissueState hair/follicle fields (goosebump follicle rotation, shave,
                                               pustule contents in the canal). The skin-surface bumps (goosebump
                                               papule, pustule dome) are NOT here: core/tissue.js follicleBumps, drawn by WP2
    micro/                                     WP4 (cell scale)
      index.js                                 initMicro(ctx)
      bricks.js                                brick streamer, LRU slots, pinRegion
      lattice.js, glsl/lattice.glsl.js         per-stratum jittered lattices (JS + GLSL twin)
      pathology.js, glsl/pathology.glsl.js     vesicles, pustules, nests, hyphae, sunburn cells fields (JS + GLSL)
      geometries.js                            shared low-poly cell geometries
      epidermis-cells.js, melanin.js, immune-cells.js, dermis-cells.js, vascular-cells.js,
      adipocytes.js, microbes.js, films.js     (films: SC-zoom film layers, lather, cream)
      particles.js                             stateless instanced particles (§5.8)
    ui/                                        WP5
      index.js, shell.js, labels.js, scalebar.js, timeline.js, infocard.js, gauges.js,
      references.js, structure-index.js, magnifier.js, a11y.js, style.css
    scenarios/
      index.js                                 WP1  imports the 17 modules below (fixed list) and registers them
      anatomy-tour.js                          WP5
      care-wash.js, care-winter-moisturize.js, care-sun-unprotected.js, care-sunscreen.js,
      care-retinoid.js, care-twenty-summers.js, care-shared.js                       WP6
      cond-psoriasis.js, cond-contact-dermatitis.js, cond-tinea.js, cond-folliculitis.js,
      cond-ak-scc.js, cond-melanoma.js, cond-shared.js                               WP7
      cut-scratch.js, cut-incision.js, cut-laceration.js, cut-care-compare.js, cut-shared.js  WP8
```

No file is owned by two packages. A package may *read* any file. A package that needs a change in another
package's file files a request with the lead; it does not edit.

Ownership clarifications (engineering review):

- **Scaffold commit (LEAD, before any WP starts).** The lead commits every file listed above as a stub that
  exports exactly the signatures of §5 / §5.17 (returning baseline values, empty groups, no-op functions, a GLSL
  chunk that compiles and returns neutral values). From that commit on, each file belongs to its WP alone. This
  is what lets `main.js` and `scenarios/index.js` import all 17 scenario modules and all builder entry points
  from day one without anyone editing another package's file.
- `src/data/style.js` is WP1 during the build; after integration it is handed to the Fable visual-style pass
  (lead decides the hand-over commit). No other package edits it at any time.
- `tools/check-wp1.mjs` does not exist; WP1 is checked by `tools/parity.mjs` and `tools/smoke.mjs`.
- Import rules (so Node checks work): `src/core/{contract,rng,layers,zones,wound,layout,state,pack,tissue,
  timeline-math,engine,headless,anchors,inventory}.js`, `src/data/*.js` and every `src/scenarios/*.js` MUST NOT
  touch `window`, `document`, WebGL or `src/ui/**`, `src/micro/**`, `src/anatomy/**` at module top level.
  Scenario modules may import `three` (math and Object3D classes work in Node), `core/*` pure modules,
  `data/*` and their own `*-shared.js`. They reach UI, labels, bricks and anchors only through `ctx` (§5.16).
- GLSL symbol prefixes, to keep chunks from colliding when concatenated: `sd_` WP1, `sda_` WP2, `sdp_` WP3,
  `sdm_` WP4. Shared uniforms/samplers are declared only in `UNIFORMS_GLSL` (WP1); other chunks MUST NOT
  redeclare them. Include order in any material: `UNIFORMS_GLSL, HASH_GLSL, ZONES_GLSL, LAYERS_GLSL,
  WOUND_GLSL, TISSUE_GLSL, DITHER_GLSL`, then WP4 chunks, then the material's own.

### 5.2 Boot sequence (`src/main.js`, WP1)

0. Tier detection happens **before** the WebGLRenderer exists: `quality.probeTier()` creates a throwaway
   `webgl2` context on a detached canvas, reads `WEBGL_debug_renderer_info` (falls back to `RENDERER`), loses it
   with `WEBGL_lose_context`, and returns the tier. Reason: `antialias` (MSAA) can only be chosen at context
   creation, so the real renderer is created once with `antialias: tier >= 1`. The governor never changes MSAA.
1. `const ctx = await createContext(document.getElementById('canvas-host'), { tier })` (renderer, scene, camera,
   controls, bus, quality tier, settings, `ctx.layout = buildLayout(GLOBAL_SEED)`, capsule registry, anchors,
   inventory, `ctx.scenarioLayer` group, `ctx.state = baselineState(settings)`, `ctx.uniforms`; full shape §5.16).
2. `await buildMacro(ctx)` (WP2) then `await buildPilo(ctx)` (WP3): both create meshes and call
   `ctx.capsules.add(...)`, `ctx.anchors.set(...)`, `ctx.inventory.add(...)`.
3. `ctx.capsules.pack()` -> `ctx.capsuleTex`, `ctx.capsuleGrid` (DataTextures). WP2's section material reads
   them lazily, so it compiles after this step.
4. `initMicro(ctx)` (WP4), `initUI(ctx)` (WP5, registers labels from `data/labels.js`).
5. `ctx.engine = createEngine({ env: ctx.env, bus: ctx.bus, ctx })`; `registerAll(ctx.engine)` from
   `./scenarios/index.js` (static import); default mode `anatomy`,
   scenario `anatomy-tour`, t = 0 (stop 1 = default view).
6. Shader warm-up: `compileAsync` only compiles objects that are `visible`, so WP1 first sets every mesh in
   the scene (all LOD bands, Glass variants, microtome cap, magnifier-only layers) `visible = true` with
   `uFade = 0`, awaits `renderer.compileAsync(scene, camera)`, then restores visibility. Tier 0 may skip L2/L3
   warm-up (no cells at boot) and accept one hitch on the first zoom. Then render 2 frames;
   `document.documentElement.classList.add('ready')`; remove `#boot`; `window.__skin.ready = true`; emit `ready`.

Every builder module follows the entry-point contract of §5.17 (`build`/`init`, `update(ctx, state, dirty)`,
`onView(ctx, view)`, optional `onFrame`, `beforeViewport`). `main.js` calls `update` on `state:changed` and
`setting:set`, `onView` on `view:changed`. Builders MUST be idempotent under repeated `update` calls and MUST NOT
allocate per frame. (Rebuilding geometry is allowed on a settings change such as `hypodermisMm`, never per frame.)

### 5.3 Layer functions: the single analytic source (WP1, `core/layers.js` + GLSL twin)

All of the following are pure functions. `tools/parity.mjs` (Node) checks the JS invariants on 10,000 seeded
points; `__skin.selfTest()` checks JS vs GLSL agreement to 1e-4 mm on 256 points (render-to-RGBA32F target +
synchronous `readRenderTargetPixels`; if `EXT_color_buffer_float` is missing it reports `skipped`, never
`passed`). JS integer hashing MUST use `Math.imul` and `>>> 0` so it matches GLSL `uint` arithmetic bit for bit.

#### 5.3.1 Surface microrelief

```
surfaceHeight(x, y) -> z (mm), baseline relief only (zone elevation added in layerStack)
  for k in 0..2:  n_k = (cos a_k, sin a_k) with a_k = furrowFamilyAnglesDeg[k] + 90 deg   // normal to line
                  s = dot((x,y) + warp(x,y), n_k) / polygonSizeMm + phase_k               // phase_k = hash
                  d = (fract(s) - 0.5) * polygonSizeMm                                     // signed distance to line, mm
                  h -= w_k * furrowPrimaryDepth * max(0, 1 - |d| / (furrowPrimaryWidth/2))^1.5
  secondary: same with 2 extra families at a_k + 60 deg, spacing furrowSecondarySpacingMm, depth 15 um, width 20 um,
             modulated by a value-noise mask (60 % coverage) so they only subdivide some plateaus
  warp(x,y) = furrowWarpMm * valueNoise2(x / 1.7 mm, y / 1.7 mm) (2 components, pcg-hashed lattice)
  result minus the analytic mean (precomputed constant) so mean(z) = 0
```

`furrowNodes()` returns the analytic intersections of families 0/1, 0/2 and 1/2 inside the block (used by
`layout.js` for hair orifices; warp applied).

#### 5.3.2 DEJ

```
dejOffsetUm(x, y, f)            // f = TissueFields at (x,y); returns +up offset from the DEJ midline
  a   = papillaSpacingUm; lattice = jittered hex lattice (spacing a, jitter 0.3a, pcg hash of cell index)
  r   = distance to nearest papilla centre / (0.55 a), clamped to [0, 1]            // 9-tap search
  A   = f.dej.halfAmpUm * (1 - f.dej.flatten)
  w   = mix(0.45, 0.08, f.dej.regularity)                                            // wall steepness
  return A * (1 - 2 * smoothstep(0.55 - w, 0.55 + w, r))                             // +A at papilla tip, -A in rete
```

#### 5.3.3 Layer stack

```
layerStack(x, y, state) -> {           // world z of each interface (descending), plus fields
  zTop, scBot, dej, papBot, dermBot, satBot, sfBot, datBot, dfBot, zBottom: -10, fields }
Rule: deep interfaces are FIXED at baseline depths; thickness changes above dermBot move the surface up.
  dermBot = surfaceHeight(x,y) - skinTotalBaseline              // -1.275 + relief (relief follows the surface)
  papBot  = dermBot + f.dermis.reticularMm * (1 + 0.3*f.dermis.edema*0.5)          // edema 1 -> +15 % reticular
  dejMid  = papBot  + f.dermis.papillaryUm/1000 * (1 + 0.3*f.dermis.edema)          // edema 1 -> +30 % papillary
  dej     = dejMid  + dejOffsetUm(...)/1000 ; dej lower bound: rete tips may extend by f.epi.reteElongation (implicit via A)
  scBot   = dejMid  + f.epi.viableUm/1000
  zTop    = scBot   + f.sc.thicknessUm/1000 + f.surface.extraElevUm/1000 + follicleBumps(x,y,state)/1000
  satBot  = dermBot - sat(h);  sfBot = satBot - 0.4;  datBot = sfBot - dat(h);  dfBot = datBot - 0.7
```

Engineering-review clarifications (no anatomical value changed):

- `h = settings.hypodermisMm` (2-8, default 3.5) is SAT + superficial fascia + DAT. `sat(h) = 2.3 * (h - 0.4) / 3.1`,
  `dat(h) = 0.8 * (h - 0.4) / 3.1`, so SF (0.4) and DF (0.7) keep their thickness and the default reproduces
  §2.10 exactly (SAT 2.3, DAT 0.8). Muscle = from `dfBot` to -10 (>= 0.025 mm at h = 8). This split rule is an
  engineering default; the lead may replace it via SPEC errata.
- `remapDepth(zBaseline, h) -> z` (WP1, `layers.js`): structures placed by `layout.js` below `dermBot` are
  placed at the default h = 3.5 and mapped to the current h by keeping their fractional position inside the
  same layer (SAT, SF, DAT, DF, MUSCLE). WP2 rebuilds hypodermis/muscle/vein/nerve/Pacinian meshes with it on a
  `hypodermisMm` change; anchors (§5.9) use it too.
- `f.surface.extraElevUm` is already multiplied by each zone's elevation profile inside `sampleTissue`
  (§5.5), so `layerStack` adds it directly; there is no separate `profile(zone)` term.
- There is no `reteElongation` field: rete elongation is expressed only through `dej.halfAmpUm`. The DEJ
  invariant is `dej in [dejMid - A, dejMid + A]`.
- `follicleBumps(x, y, state) -> um` (WP1, `core/tissue.js`, GLSL twin `sd_follicleBumps`): the goosebump
  papule (from `hair.apm` sampled at each follicle orifice; 1 mm x 0.15 mm per WP3's spec) plus the
  folliculitis pustule dome (from `follicle.*`). It lives in core so that the surface mesh (WP2), the section
  faces (WP2), the cells (WP4) and the follicle rotation (WP3) all agree.
- `granularLayers` is a **field** (scenario-set; psoriasis sets 0); only `spinousLayers` is derived:
  `spinous = max(2, round((viableUm - 12 - 3*granularLayers)/9))`.

`layerAt(x, y, z, state) -> { layer: LAYER, stratumIndex, structureId }` (`LAYER`: `AIR, FILM, SC, SG, SS, SB,
PAPILLARY, RETICULAR, SAT, SF, DAT, DF, MUSCLE`); strata inside the viable epidermis use cell heights from §2.1
stacked from `dej` upward. `structureId` comes from the capsule grid (JS mirror of the shader) or the wound
fill class.

Film sits above `zTop` with mean thickness `mix(dryUm, wetUm, film.wet)` (`film.wet` is a 0-1 fraction, not a
boolean), pooled: local thickness = mean * (1 + pooling * (relief_depth_normalised - 0.5) * 2), clamped >= 0
(thin on ridges, thick in furrows).

#### 5.3.4 Wound SDF (WP1, `core/wound.js` + GLSL)

```
state.wound = null | {
  kind: 'abrasion-line' | 'abrasion-patch' | 'incision' | 'laceration',
  a: [x, y], b: [x, y],           // path segment endpoints (mm), may extend outside the block
  depthMm, widthMm,               // width at surface before gape (patch/line width; incision kerf)
  gapeMm,                         // full gape (edge separation) when zone wound.gape = 1
  profile: 'V' | 'U' | 'flat' }
woundCavity(x, y, z, state) -> signed distance (mm, < 0 inside the open cavity)
  u = distance from (x,y) to segment a-b; d = zTop(x,y) - z (depth below local surface)
  depth = depthMm * (1 - wound.regen). A fully regenerated wound has no cavity.
  halfW(d) = 0.5*(widthMm + gape) * (1 - f.wound.contraction) * shape(d/depth)
             with shape V: 1 - s, laceration: (1 - s)^0.25, other U: sqrt(1 - s^2), flat: 1
  gape = f.wound.gape * gapeMm, with f sampled at the closest point on the path.
  For incisions and lacerations, divide u by the local rim scale from wallSite, then map
  the fraction of halfW(0) through the monotone radial function in core/wound.js.
  For abrasions the adjusted distance equals u.
  Inside if d in [0, depth] and adjusted distance < halfW(d).
  (Review: the earlier `depthLoss` symbol was undefined. Cavity depth is now fixed geometry; dry-surface tissue
  loss `f.wound.depthLossUm` is a fill class (dead desiccated layer under the crust), see woundFill.)
woundFillAt(x, y, z, state, f) -> WOUND_FILL enum (NONE | CAVITY | GRANULATION | CLOT | CRUST | DESICCATED |
  EPITHELIUM | SCAR); GLSL twin `int sd_woundFill(vec3 p, ZoneF f)` returns the same enum (contract.js).
woundColumn(x, y, state, f) -> { floorZ, granTopZ, clotTopZ, crustBotZ, desiccatedBotZ, epiFront } (JS only, for
  bricks and probes). The fill rules, from the bottom up:
  granulation fills from the base to f.wound.granulation * depth; clot fills the remaining open part times
  f.wound.clot * (1 - 0.5*f.wound.retract); crust is a cap of f.wound.crustUm at the top (dry) ;
  epithelium is a sheet of 2-4 cells (20-40 um) advancing from each wall to cover f.wound.reepi of the
  width (moist: on the surface; dry: under the crust at depthLossUm); scar replaces the cavity once
  f.wound.collagen > 0 with weight f.wound.maturity.
  reepi semantics: each wall's front has advanced reepi * halfW(0) toward the path, so reepi = 1 is closed.
  Islands: epithelium also covers any point within f.wound.islandMm of a follicle orifice or eccrine pore that
  lies inside the cavity footprint (positions from uLayoutTex, §5.4). DESICCATED = the top
  f.wound.depthLossUm of the open bed when plane = 'dry'.
```

Surface mesh (WP2) displaces into the cavity; section shader (WP2) shades with `woundFill`; bricks (WP4) skip
cell lattice points inside the cavity and spawn clot/fibrin/neutrophil/macrophage/myofibroblast instances
from the fill fractions.

#### 5.3.5 Discrete placement (`core/layout.js`)

`buildLayout(seed) -> Layout` (pure, deterministic, < 200 ms):

- `follicles[30]`: `{id:'F00'.., role:'anagenT'|'catagenT'|'telogenT'|'anagenV'|'telogenV', orifice:[x,y,z],
  layDir:[x,y] (unit, smooth field HAIR_LAY +/- 10 deg by value noise), tiltDeg, lengthMm, shaftUm,
  shaftLengthMm, sebaceousSide:+1 (downstream), seed}`; orifices at furrow nodes, Poisson-disc by hashed
  order with min 0.9 mm, F00/F01 forced as in §2.10, F28-F29 the 0.3 mm pair. Axis: from orifice going down
  at tilt 35 deg toward `-layDir`.
- `eccrine[108]`: `{id:'E000'.., pore:[x,y], coilCentre:[x,y,z], coilSeed}`; pores on plateau points
  (relief > -10 um), Poisson 0.3 mm, >= 0.25 mm from orifices, duct straight-ish (lateral drift <= 0.15 mm)
  down to the coil; E000 forced.
- `vesselPairs[50]`, `plexusSup` (Voronoi edge graph, cell 0.35 mm, z = -0.24 + relief), `plexusDeep` (0.8 mm,
  -1.25), `lymphNet` (0.5 mm, -0.28), `lymphCollectors[4]`, `vein`, `cutNerve`, `touchDome`, `ruffini`,
  `pacinian`, `fatSeedsSat[70]`, `fatSeedsDat[16]`, `bacteriaColonies[~100]`.

### 5.4 TissueState (shared contract, `core/state.js`)

All lengths in the unit named by the suffix; fractions 0-1; multipliers default 1. `baselineState(settings)`
returns exactly the defaults below. Scenarios write into a **fresh** baseline every evaluation.

```js
/** TissueState v1 */
{
  version: 1,
  settings: { hypodermisMm: 3.5, palette: 'living', glass: false, microtome: null /* {axis:'x'|'y', pos} */,
              showRare: false, quality: 'auto', reducedMotion: false },          // copied from UI, read-only for scenarios
  clock: { t: 0, sec: 0, label: '' },                                            // label e.g. 'Day 3 · 14 h'
  zones: [ /* Zone[0..4]; zones[0] is always { id:'Z0', mask:{kind:'all'}, fields: TissueFields } */ ],
  wound: null,                                                                   // §5.3.4
  particles: [ /* Emitter, §5.8 */ ],
  gauges: [ /* { id, label, value, unit, zone?, min, max, marks?:[{v,label}] } */ ],
  highlights: [ /* label ids */ ],
  props: {},                                                                     // free-form for the active scenario's own props; JSON-serialisable ONLY
                                                                                 // (numbers, strings, booleans, arrays, plain objects; no THREE objects, no functions)
  view: null,                                                                    // { target, dir, H } suggestion (keyframe); target = anchor ref string | [x,y,z]
  magnifier: null,                                                               // { target, dir, H } or null; same target types
  overrides: { glass: null, microtome: null, palette: null },                    // keyframe-requested display overrides; null = follow user setting
  overlays: { rstl: false },                                                     // scenario-requested overlays (cut scenarios set rstl: true)
  caption: '', keyframeIndex: -1,
}
// Effective display setting = overrides.X ?? settings.X (WP1 resolves it; consumers read ctx.display.X, §5.16).

/** Zone */ { id: 'Z1', label: 'Alkaline soap', mask: ZoneMask, feather: 0.15 /* mm */, profile: 'flat', fields: TissueFields }

/** ZoneMask kinds */
{ kind: 'all' }
{ kind: 'half', axis: 'x'|'y', sign: -1|1, offset: 0 }      // sign -1: coordinate < offset
{ kind: 'disc', c: [x,y], r }
{ kind: 'ring', c: [x,y], r, w }                            // r = centre-line radius, w = FULL ring width
{ kind: 'band', a: [x,y], b: [x,y], w }                     // w = FULL band width (segment a-b, capsule ends)
{ kind: 'blob', c: [x,y], r, irregularity: 0..0.5, seed }  // r * (1 + irregularity * noise(angle))
{ kind: 'follicles', ids: ['F01', ...], r }                 // union of discs of radius r around those orifices
{ kind: 'woundBand', extraMm }                              // |dist to wound path| < halfW(0) + extraMm
// §4 shorthand: "woundBand(N mm)" = { kind:'woundBand', extraMm: N }; "scar zone width W" = { kind:'band', a: wound.a,
// b: wound.b, w: W }. Masks are evaluated in the same order in JS and GLSL; at most 5 zones (Z0..Z4):
// finalizeState throws in dev and clamps to the first 5 in production.

/** TissueFields (defaults) */
{
  sc: { thicknessUm: 18, layers: 16, waterOuter: 0.20, lipidIntegrity: 1, desmoRetention: 0 /* -1 early loss .. 0 normal .. +1 retained */,
        edgeCurl: 0, swelling: 1, parakeratosis: 0, compaction: 0, nmf: 1, flakes: 0, pH: 4.9, tewl: 6 },
  epi: { viableUm: 57, granularLayers: 3, spongiosis: 0, microvesiclesPerMm2: 0, microvesicleUm: 0,
         mitosis: 1 /* x mitoticIndex */, prolifLayers: 1, transitDays: 40, sunburnPerMm: 0, cpd: 0, pp64: 0,
         atypia: 0 /* fraction of viable thickness from basal up */, bm: 1 /* 1 intact */, melanin: 1 /* 1 = lightly tanned baseline */,
         ipd: 0, dendricity: 1, transfer: 1, melanocytes: 1, langerhans: 1, lymphoExo: 0 /* extra /mm^2 */,
         neutroSC: 0 /* Munro clusters /mm^2 */, kogoj: 0 },
  dej: { halfAmpUm: 20, regularity: 0.3, flatten: 0 },
  dermis: { papillaryUm: 150, reticularMm: 1.05, edema: 0, collagen: 1, collagenIII: 0.12, scar: 0,
            elastosis: 0, grenzUm: 80, elastic: 1, fibroActivity: 1, fibroCollapse: 0, mmp: 0, mastDegran: 0,
            infiltrate: { lymph: 0, neut: 0, eos: 0, macro: 0, melanophage: 0 },  // 0-1 of CELL_MAX (§5.6)
            verticalStreaks: 0 },
  vessels: { lumen: 1, loopHeight: 1, tortuosity: 0, plexusDilation: 1, leak: 0, perfusion: 1,
             angiogenesis: 0, telangiectasia: 0, auspitz: 0 },
  surface: { erythema: 0, pallor: 0, extraElevUm: 0, gloss: 0,
             film: { kind: 'none', wetUm: 0, dryUm: 0, wet: 0, spf: 0, pooling: 0 },
             scale: 0, scaleKind: 'fine' /* 'fine'|'silvery'|'adherent' */, crustUm: 0, crustKind: 'scab' /* 'scab'|'serous' */,
             fissures: 0, reliefDepth: 1, vesiclesPerCm2: 0, vesicleMm: 1.5,
             pigment: { kind: 'none' /* 'lentigo'|'naevus'|'melanoma'|'pih'|'hypopigment'|'guttate' */, amount: 0, mottling: 0, spots: [] } },
  hair: { apm: 0, apmAmbient: 0 /* 1 = WP3 loops apm on wall-clock animT (tour stop 6) */, cutAtMm: null, present: 1 },
  follicle: { ids: [], pustule: 0, halo: 0, plug: 0 },
  microbes: { sEpi: 1, sAureus: 0, hyphae: 0, spores: 0 },
  tumour: { kind: 'none' /* 'ak'|'scc'|'naevus-j'|'naevus-c'|'naevus-d'|'melanoma' */, depthMm: 0, radiusMm: 0,
            nests: 0, pagetoid: 0, pearls: 0, ulcer: 0, maturation: 0, mitoses: 0, exoUm: 0 },
  wound: { gape: 0, bleed: 0, clot: 0, retract: 0, crust: 0, crustUm: 0, reepi: 0, plane: 'moist',
           depthLossUm: 0, granulation: 0, contraction: 0, angiogenesis: 0, collagen: 0, typeIII: 0.12,
           myofib: 0, maturity: 0, infection: 0, sutured: false, tensile: 1,
           islandMm: 0 /* radius of re-epithelialised islands around orifices/pores inside the wound */ },
}
```

Field semantics fixed by the engineering review (ambiguities in v1.0):

| field | meaning |
|---|---|
| `sc.thicknessUm` vs `sc.layers` vs `sc.swelling` | `thicknessUm` is the FINAL geometric SC thickness (layer stack, section, film offset). `layers` is the corneocyte count WP4 stacks inside it (pitch = thicknessUm / layers). `swelling` only shapes the individual corneocyte (thickness/waviness) at cell zoom; nobody multiplies `thicknessUm` by it. Scenarios set `thicknessUm` and `layers` consistently. |
| `epi.melanin`, `transfer`, `dendricity`, `melanocytes`, `langerhans`, `mitosis` | multipliers of the baseline value (1 = baseline). |
| `surface.film.wet` | 0-1 fraction; thickness `mix(dryUm, wetUm, wet)`. |
| `surface.pigment.spots` | `[{ c:[x,y], r /* mm */, kind /* as pigment.kind */, amount }]`, at most 8 in total after the union of all zones (extra spots are dropped, dev warning). Packed into the state texture (row 5). |
| `hair.cutAtMm` | `null` = unshaved; a number = shaft length left ABOVE the orifice, in mm (0 = flush). |
| `hair.present` | sampled at each follicle orifice; < 0.5 removes that follicle and its shaft (scar). |
| `hair.apmAmbient` | if 1, WP3 drives apm visually from `animT` (pulse rise 1.5 s, hold 3 s, fall 7 s, period 14 s); with `__skin.freeze(true)` it shows apm = 1. Keeps the scenario state pure (tour stop 6). |
| `follicle.*` | applies to every follicle whose orifice has zone weight > 0.5 for a zone that sets it; `ids` (if non-empty) further restricts to those follicles. |
| `tumour.*` | the lesion is centred on its zone's mask centre `c` (zone must be `disc` or `blob`); `radiusMm` lateral, `depthMm` per §4.2. |
| `wound.gape` | 0-1 fraction of `state.wound.gapeMm` (a §4 value in mm such as "gape -> 0.02 mm" is written as `0.02 / gapeMm`). |
| `wound.reepi` | 0-1; 1 = both fronts met (see woundFill). |
| `wound.plane` | `'moist'` or `'dry'` (enum; switches at zone weight 0.5). |
| enum/string fields | `surface.scaleKind`, `crustKind`, `film.kind`, `pigment.kind`, `tumour.kind`, `wound.plane`: switch at w > 0.5 in JS and GLSL alike. |
| booleans (`wound.sutured`) | switch at w > 0.5. |
| `dermis.infiltrate.*` | 0-1 of CELL_MAX (§5.6); `infiltrateSum` in the pack is the plain sum (0-5). |

Every leaf above has a row in `contract.js` `FIELDS` with `{ path, min, max, default, kind: 'num'|'enum'|'bool'|
'array', consumers: ['WP2', ...] }`. `tools/parity.mjs` fails if a leaf has no row, a row has no consumer, or a
§4 keyframe value lies outside `[min, max]` (e.g. `extraElevUm` must allow 1500, `vessels.lumen` 1.4).

`finalizeState(state)` (engine, after `update`) is **pure**: clamps every field to its `FIELDS` range,
derives `spinousLayers`, validates zone ids (unique, Z0 first, <= 5), keeps zones in **authored order** (the
lerp is order-dependent, so zones are never sorted), computes `zone.hash` (stable JSON hash), formats
`clock.label`. Dirty flags are NOT part of the state: `diffState(prev, next) -> dirty` (shape in §5.11) is
computed by the engine and sent only in the `state:changed` payload. `getState()` / determinism checks hash
the state without any dirty info.

**State packing (replaces the v1.0 `packStateUniforms`).** The v1.0 layout (10 vec4 per zone as uniforms)
omitted fields that GLSL consumers need (`epi.melanin`, pallor, microvesicles, tumour radius, ...) and would
have pushed fragment uniforms toward the 224-vec4 WebGL2 minimum on mobile. Instead:

- `packState(state, out = new Float32Array(28 * 6 * 4))` writes one **RGBA32F DataTexture `uStateTex`
  (28 x 6 texels, NEAREST, read with `texelFetch`)**. Rows 0-4 = zones Z0..Z4 (unused rows: weight 0). Per
  zone row: texels 0-19 = fields (below), 20-21 = mask, 22 = `(feather, profileIndex, active, 0)`, 23–27 = additional fields from `core/pack.js`.
  Row 5: texels 0-7 pigment spots `(cx, cy, r, kindIndex + amount * 0.5)` (amount in [0,1], kindIndex
  integer), 8-11 wound `(ax, ay, bx, by)`, `(depthMm, widthMm, gapeMm, profileIndex)`, `(kindIndex, present,
  0, 0)`, reserved; 12 settings `(hypodermisMm, paletteIndex, glass, showRare)`; 13 microtome
  `(axisIndex, pos, enabled, 0)`, 14–21 = follicle bumps, 22 reserved, 23–27 = one texel per zone for lymphocytes, macrophages and melanophages. WP1 updates the texture in place (`needsUpdate = true`)
  once per state change; nobody else writes it.
- Field texels (per zone): v0 `sc.thicknessUm, epi.viableUm, dej.halfAmpUm, dej.regularity`; v1 `dej.flatten,
  epi.granularLayers, sc.parakeratosis, epi.spongiosis`; v2 `dermis.papillaryUm, dermis.reticularMm,
  dermis.edema, dermis.elastosis`; v3 `dermis.grenzUm, dermis.collagen, dermis.scar, wound.granulation`; v4
  `vessels.lumen, vessels.loopHeight, vessels.tortuosity, surface.erythema`; v5 `surface.extraElevUm
  (profiled), surface.scale, surface.crustUm, filmUm (current)`; v6 `pigment.amount, pigmentKindIndex,
  epi.atypia, epi.bm`; v7 `tumour.depthMm, tumourKindIndex, infiltrateSum, microbes.hyphae`; v8 `wound.clot,
  wound.crust, wound.reepi, wound.collagen`; v9 `wound.maturity, wound.infection, wound.bleed,
  wound.depthLossUm`; v10 `epi.melanin, epi.ipd, surface.pallor, surface.gloss`; v11 `vessels.plexusDilation,
  vessels.perfusion, vessels.telangiectasia, vessels.auspitz`; v12 `epi.microvesiclesPerMm2,
  epi.microvesicleUm, epi.neutroSC, epi.kogoj`; v13 `epi.sunburnPerMm, epi.cpd, sc.flakes, surface.fissures`;
  v14 `tumour.radiusMm, tumour.nests, tumour.pagetoid, tumour.pearls`; v15 `wound.contraction, wound.retract,
  wound.planeIndex, wound.islandMm`; v16 `microbes.spores, microbes.sAureus, surface.vesiclesPerCm2,
  surface.vesicleMm`; v17 `tumour.ulcer, tumour.maturation, tumour.exoUm, tumour.mitoses`; v18
  `scaleKindIndex, crustKindIndex, filmKindIndex, film.spf`; v19 `wound.typeIII, wound.myofib,
  dermis.verticalStreaks, hair.present`.
- Mask texels: m0 `kindIndex, p0, p1, p2`, m1 `p3, p4, 0, 0`. `follicles` masks pack the 30-bit id set as
  `p0 = bits 0-14`, `p1 = bits 15-29` (exact in float32), `p2 = r`; GLSL tests orifices from `uLayoutTex`.
  `woundBand` packs `p0 = extraMm` and reads the wound from row 5.
- This table lives once, in `core/pack.js` as `PACK` (`[path, texel, channel, kind]`). `PACK` generates both
  the JS packer and the GLSL accessor macros (`ZONEF_GLSL`: `struct ZoneF { vec4 v[20]; }` plus
  `#define ZF_SC_THICKNESS(f) f.v[0].x`, ...). Hand-written GLSL offsets are a QC failure. Slots marked `enum`
  in `PACK` are switched at w > 0.5 by `sd_sampleZones`, never lerped.
- `uLayoutTex` (WP1, static RGBA32F): row 0 follicle orifices `(x, y, z, roleIndex)` x 30; row 1 eccrine pores
  `(x, y, 0, 0)` x 108; row 2 follicle axes `(dirx, diry, dirz, lengthMm)` x 30. Built once from `ctx.layout`.
- JS fast path for hot loops: `sampleZonesPacked(packed, x, y, out: Float32Array(80))` (no allocation) mirrors
  the GLSL; the object-returning `sampleTissue` is for scenario logic and probes. Parity: both agree to 1e-6.

### 5.5 Zones (`core/zones.js`)

`zoneWeight(zone, x, y) -> 0..1` (feathered with smoothstep over `feather`; 'dome' profile also returns
`elevProfile = cos^2`-shaped height factor, 'plateau' = 1 inside, 'flat' = 1). `sampleTissue(state, x, y) ->
TissueFields`: start with zones[0].fields; for i = 1..n, `lerpFields(acc, zone.fields, w_i)` (numbers lerp,
enums/strings switch at w > 0.5, arrays union). GLSL twin `ZoneF sd_sampleZones(vec2 xy)` lerps the packed
80 floats of `uStateTex` (enum slots switched). Consumers MUST NOT read `state.zones[*].fields` directly for
spatially varying quantities; use `sampleTissue` / `sampleZonesPacked` (JS) or `sd_sampleZones` (GLSL).
`surface.extraElevUm` of each zone is multiplied by that zone's `elevProfile(x, y)` before the lerp.

### 5.6 LOD rules and instance budgets

- Bands keyed to visible height H (mm) at the orbit target: `H = 2 d tan(17.5 deg)` (fov 35 deg). L0
  always; L1 weight `w = smoothstep(lo/1.5, lo, H) * (1 - smoothstep(hi, hi*1.5, H))` with [0.15, 8]; L2
  [0.012, 0.9] (x1.6 fades); L3 [0, 0.08].
- **Bands are evaluated per viewport** (main camera and magnifier camera each have their own d, H, mmPerPx).
  Before each viewport render WP1 calls `lod.applyViewport(vp)`, which sets every LOD material's `uFade` and
  the camera's `layers` mask (L0 = layer 0, L1 = 1, L2 = 2, L3 = 3, scenario props = 4, magnifier-only helpers =
  5). Objects are therefore never toggled with `visible` for LOD (that would leak between viewports); `visible`
  is reserved for "not built / disabled". Builders put meshes on the right `layers` and register LOD materials
  with `ctx.lod.register(material, band)`; they do not compute weights themselves.
- Fades are **dithered** (Bayer 4x4, `withDitherFade(material)`), never alpha-blended. With MSAA (tiers 1-2)
  the helper uses `alphaToCoverage`. Brick fade-in 250 ms wall clock, completed instantly when frozen.
- `withDitherFade`, `minCoverageLine`, the wrap-SSS chunk and every other `onBeforeCompile` helper MUST set
  `material.customProgramCacheKey = () => '<helper>|<variant>'`: r160 otherwise keys programs on the
  `onBeforeCompile` source text, so two materials with different injected code from the same helper can
  silently share the wrong program.
- **Bricks** (WP4): 100 x 100 um columns subdivided by layer (epidermis brick = DEJ-60 um to surface;
  papillary; reticular in 200 um slabs; fat in 300 um slabs). Content = `generateBrick(ix, iy, slab, seed,
  key)` pure, where `key` is the brick's **discrete** state key (below). Active set: bricks whose centre is
  within `R = 0.6 H` of a viewport's target (union over viewports, and in front of that viewport's near
  plane), sorted nearest first and **admitted until the estimated instance AND triangle totals reach the tier
  cap**; the rest of the disc is represented by the section-face mosaic and L1 meshes. <= 4 bricks generated
  per frame. Pinned regions (`pinRegion`) are admitted first and stay live whenever any viewport's L2 weight
  is > 0 (v1.0 said "regardless of H when H < 3 mm", which contradicted the magnifier use; this replaces it).
- **Instance coordinates (no regeneration for continuous changes).** Brick instances are stored in tissue
  coordinates `(x, y, s, layer)` where `s` is the normalised depth inside the instance's layer or stratum
  (`core/tissue.js` `worldToTissue/tissueToWorld`, GLSL `sd_tissueToWorld(vec3 xys, int layer, ZoneF f)`).
  The cell vertex shader maps them to world z through the live layer stack, so thickening, oedema, elevation
  and wound displacement move cells smoothly every frame with zero CPU work. A brick is regenerated only when
  its discrete key changes: `key = hash(quantised fields at the brick's centre and 4 corners: stratum counts
  (granularLayers, spinousLayers, sc.layers), cell-count fields quantised to 1/16, enum fields, wound fill
  classes present)`. Continuous per-cell looks (melanin, swelling, colour, curl) read `sd_sampleZones` in the
  shader. JS consumers (picking, anchors, check scripts) use the JS twin, so CPU and GPU positions agree.
- **Pools, not per-brick meshes.** One `InstancedMesh` per (CELL kind x geometry LOD), capacity from the tier
  cap; a brick owns a fixed slot block per kind (`slotBlock[kind]` = max per brick for that kind); unused slots
  hold a zero-scale matrix; uploads use `instanceMatrix.addUpdateRange()` for the touched block only, and
  `mesh.count` = highest live slot + 1. Cell draw calls therefore stay <= one per kind present (~40), inside the
  §5.13 budget, however many bricks are live.
- Tier geometry: tier 0 uses icosahedron detail 0 (20 tris) for round cells and 8-tri plates; tiers 1-2 use
  detail 1 (80 tris) and 12-20-tri plates. The streamer counts triangles as well as instances.
- Section-face cell mosaic draws where `cellSize / mmPerPx >= 3`.
- Capsule grid for the section shader (`capsules.js`): 32 x 32 cells in xy **x 6 depth bins** (epidermis +
  papillary, upper reticular, lower reticular, SAT, SF + DAT + DF, muscle; bins follow the layer stack), each
  list sorted by capsule `priority` and truncated to the tier's tap count, so a fragment walks only its own
  bin. Capillary loops, papillae and periglandular baskets are NOT capsules in the shader: they are analytic
  (papilla lattice + the 86 % hash) in `sda_structures`, which keeps 6,000 loops out of the tap budget.
- `CELL_MAX` (infiltrate normalisation, per mm^3 of affected tissue): lymph 20000, neut 40000, eos 5000,
  macro 15000, melanophage 3000 (model peak densities per cubic millimetre).

| Tier | detection | render scale | L2 instance cap | triangles | shadows | MSAA | section-shader capsule taps |
|---|---|---|---|---|---|---|---|
| 0 software | renderer string /swiftshader|llvmpipe|softpipe|software/i | 0.5 | 0 at boot; 1,500 after user zoom | 150 k | off | off | 16, no mosaic at H > 0.5 |
| 1 integrated/mobile | default or maxTouchPoints > 0 or governor | 0.75 | 6,000 | 600 k | off | 4x | 48 |
| 2 discrete | /nvidia|radeon|geforce|rtx|arc a/i and not mobile | 1.0 | 20,000 | 1.8 M | 1 dir 2048^2 (castShadow fixed for the session; shadow camera refit to the view, never toggled at runtime) | 4x | 64 |

Instance-budget reality check (engineering review): at the top of the L2 band (H = 0.9 mm) the 0.6 H disc
holds ~90 brick columns x ~1,500 instances (all slabs) = ~135 k instances, far over every cap. That is why
admission is cap-limited (above): tier 2 shows ~13 full columns (or ~25 epidermis-only), tier 1 ~4-7, tier 0 ~1,
nearest the target first. At the Epidermis preset (H 0.16) tier 2 covers the whole disc; at the Cell preset
(H 0.025) every tier does. Render scale is `min(devicePixelRatio, 2) x tierScale`; the magnifier pass costs
extra draw calls and counts against §5.13 (magnifier budget = 50 % of the main view's).

Frame governor: step down render scale then instance cap after 45 consecutive frames > 40 ms; never steps
up; never changes MSAA, shadows or material variants (those would recompile programs). Per-brick budget guide (cell report §10): epidermis brick ~800 instances (16 SC layers x ~9 corneocytes,
~3 granular x 20, ~4 spinous x 30, ~100 basal, 12 melanocytes, 6 Langerhans, IENF 3-4 fibres); papillary
brick ~ 0.7 loop, 450 um^3-scale fibroblasts ~45, collagen ~60 capsules; reticular slab ~16 fibroblasts, ~100
bundle capsules, mast ~14, macrophage ~6; fat slab ~40 adipocytes; blood: RBC in single file along capillary
loops (1 per 9 um of lumen), plexus vessels show RBC flow only within 0.3 mm of target.

Instanced kinds (CELL enum): corneocyte, granular, spinous, basal, mitotic, melanocyte, langerhans, merkel,
tcell, ienf, fibroblast, myofibroblast, collagen, elastic, oxytalan, mast, macrophage, ddc, endothelial,
pericyte, rbc, platelet, neutrophil, lymphocyte, eosinophil, monocyte, adipocyte, eccrineClear, eccrineDark,
myoepithelial, sebocyte, bacteriaCoccus, bacteriaRod, hypha, spore, fibrin, atypicalKeratinocyte,
naevusCell, melanomaCell, sunburnCell. Each has true size from §2 and a Living + H&E colour.

### 5.7 Rendering specifics (unchanged from render-tech unless noted)

- Camera fov 35 deg; no log depth (it writes `gl_FragDepth` and kills early-z on the expensive section
  shader). **Dynamic near/far (corrected in review):** v1.0's `near = clamp(0.2 d, 0.002, 2)` clips the block
  itself whenever the target is deep inside it and the camera is close to a face (e.g. camera 0.1 mm from the
  -y face, target 2 mm inside: near = 0.42 mm, so the face is cut away and the interior shows through a hole).
  Use instead, per camera (main and magnifier separately):
  `dBlock = distance from the camera to the block AABB [-5,5]^2 x [-10, zTopMax]` (0 if inside, Glass mode);
  `near = clamp(min(0.2 d, 0.5 dBlock), 0.001, 2)`; `far = d + 25` (block diagonal 17.3 mm + overhanging hairs;
  v1.0's d + 60 wasted precision). Update the projection only when near or far changes by > 5 %. Hairs nearer
  than `near` are clipped (accepted; reads as a focal slab). Worst cases with 24-bit depth (step ~ z^2 /
  (near * 2^24)): Block view near 2, z 32: 0.03 um; Surface view near ~1, z 5: 0.0015 um; Cell view near
  0.004, z 0.04: 2.4e-8 mm; camera grazing a face (near 0.001), z 10 mm: 6 um at 10 mm away, where a pixel
  covers ~10 um. No visible z-fighting; float32 world positions (ulp 1 nm at 8 mm) are fine without a
  floating origin.
- Coplanar surfaces: section faces and the microtome cap use `polygonOffset` (factor -1, units -1) so they
  always win against interior meshes clipped exactly at the same plane. Films are drawn as clearcoat on the
  skin material at L0/L1 and as geometry only at SC zoom (WP4), so there is never a 3 um shell over the 10 mm
  surface at macro distance.
- OrbitControls r160: damping 0.08, zoomSpeed 2.5, `zoomToCursor`, min 0.02 / max 60 mm, `maxTargetRadius`
  9 around `controls.cursor` (0, 0, -1.5), rotateSpeed 0.6 (0.4 when d < 0.5), `screenSpacePanning`,
  touches ONE = ROTATE, TWO = DOLLY_PAN. Do NOT call `controls.listenToKeyEvents` (WP5 owns the keyboard map
  and drives the camera via `ctx.cameraApi`). Camera kept outside the block except in Glass mode; "outside"
  means outside the block AABB minus the half-space removed by the microtome. Keep-outside runs after
  `controls.update()` and pushes the camera back along the view ray. Damping is disabled during flights.
  Double-click / double-tap (§5.19) flies to the picked point with H / 4. Flights interpolate log(d), slerp
  direction, 900 ms ease-in-out, instant if reduced motion.
- Picking (WP1 `pick.js`; three's `Raycaster` cannot see GPU-displaced or tissue-coordinate geometry):
  ray-march the analytic surface (`layerStack().zTop` incl. wound cavity) and intersect the block faces
  analytically; then ask registered pick providers (`ctx.pick.addProvider(fn(ray, maxT) -> hit|null)`): WP2
  provides capsule hits (vessels, glands, nerves) in Glass mode, WP3 follicles/hairs, WP4 live cell instances
  via the JS twin of their vertex mapping. Result `{ point, normal, layer, structureId, provider }`.
- Block faces + microtome cap: `SectionMaterial` (WP2) evaluating layer stack, zones, wound, capsules,
  mosaic, pathology; palettes Living / H&E as uniforms; boundaries anti-aliased with `fwidth`. The four side
  faces extend from z = -10 to z = +2 (room for the 1.5 mm hypertrophic ridge) and the shader `discard`s above
  the analytic `zTop` (+ film), which makes the face's top edge pixel-exact with the surface. The cap quad
  does the same.
- Skin surface (WP2), changed in review so that it matches the faces and cells at every zoom: the surface is
  **displaced on the GPU** with `sd_layers` (+ wound cavity + `sd_follicleBumps`) in the vertex shader, from two
  grids: (a) a base grid over the whole block (256^2; 128^2 at tier 0) whose boundary rows lie exactly on
  x, y = +/-5; (b) a **detail patch** (192^2 vertices, square of side 3 H centred on the target's surface point,
  active when H < 1.5 mm, re-centred when the target moves by > 0.25 H). Base-grid fragments inside the patch
  rectangle are discarded (uniform rect test), so there is no overlap. v1.0's CPU per-vertex 256^2 grid had
  39 um vertex spacing: at the Epidermis/Cell presets it could not show furrows and left visible gaps against
  the analytically exact section faces. Shading: `MeshPhysicalMaterial` + wrap-SSS chunk (per-channel wrap
  0.45/0.22/0.15), sheen 0.3, clearcoat only for films (0.4-0.8 by `film.wet`/kind), roughness 0.55 dry ->
  0.35 gloss; colour = palette albedo x melanin x erythema/pallor/pigment from `sd_sampleZones` per fragment;
  normals from the 1024^2 baked relief normal map in the base grid and from the analytic gradient in the
  patch. No `transmission`. Tone mapping AgX vs ACES decided by the Fable pass (default AgX, exposure 1.0).
  Environment: `RoomEnvironment` PMREM. Background: dark neutral gradient.
- Hairs: merged tapered tubes along Catmull-Rom splines continuing below the surface inside the follicle
  canal; Kajiya-Kay + R + TRT lobes + back-scatter translucency; min-coverage line rule (§1.2). The hair
  material does NOT use the shared block clipping planes (they would also cut the overhang that §1.1 says
  must not be clipped); its fragment shader discards only where the point is below the local `zTop` AND
  outside |x|, |y| <= 5, plus the microtome half-space.
- Glass mode: block shell fresnel translucent (opacity 0.08 facing, 0.35 grazing), interior structure meshes
  opaque, fat shows only septa. Glass variants are separate materials compiled during warm-up (§5.2).
- Clipping: one shared array `ctx.clipPlanes` of exactly **6** `Plane`s (4 sides, bottom, microtome) used by
  every interior material. When the microtome is off its plane is moved to a far constant (never removed):
  changing the array length would recompile every program. Interior meshes, the DEJ sheet and the surface are
  clipped; scenario props opt in.
- Microtome: the 6th plane + a cap quad with SectionMaterial; slider moves along x or y.
- `renderer.localClippingEnabled = true`.
- Context loss (mobile Safari, GPU resets): WP1 listens for `webglcontextlost` (preventDefault, pause the
  loop, show `#boot` with "Restoring the 3D view...") and `webglcontextrestored` (re-upload DataTextures, mark
  materials `needsUpdate`, resume). If restore does not arrive in 5 s, offer a reload button.

### 5.8 Particles (WP4, `micro/particles.js`)

Emitter descriptor written by scenarios into `state.particles`:

```js
{ kind: PARTICLE.*, zone?: 'Z1', region: { kind: 'box', min:[x,y,z], max:[x,y,z] } | { kind: 'surface', zone } |
  { kind: 'follicle', id } | { kind: 'wound' } | { kind: 'vessel', which: 'loops'|'supPlexus' },
  rate: 1 /* relative visual rate; ratios between zones must be physical */, seed: 1, from: secStart, to: secEnd }
```

Kinds: `uv-b, uv-a, water-vapour, steam, micelle, lipid-bead, humectant, lamellar-release, hapten, ros,
mmp-scissor, histamine, il17, tagged-cell, ice, rbc-flow, platelet, neutrophil-crawl, macrophage-crawl,
keratinocyte-crawl`. Position is a pure function `p(i, seed, sec, animT)`; `animT` is wall-clock loop time
for ambient motion, set to 0 when `__skin.freeze(true)` so screenshots are deterministic. Rendered as
InstancedMesh, vertex-shader-driven, <= 4,000 particles total per tier 1/2, 600 at tier 0. UV photons: UVB
stop depth sampled so that 90 % stop in the epidermis and 15 % of those entering reach the basal layer; UVA
45 % reach the dermis (§2.8). Symbolic sizes (photons, micelles, CPD marks) carry a "symbolic size" note in
the info card.

Allocation (review): the tier budget B is split deterministically, `n_i = floor(B * rate_i / sum(rate))`
over the emitters active at `sec`, so rate ratios (e.g. TEWL between zones) survive any budget. One
`InstancedMesh` per particle kind (pool, as for cells); emitter descriptors are re-read only on
`state:changed` with `dirty.particles`; per-frame motion is the vertex shader evaluating `p(i, seed, sec,
animT)` from uniforms. `region.kind: 'surface'` and `'wound'` positions use `sd_layers` / the wound SDF in the
shader so particles ride on the live surface.

### 5.9 Anchors and label registry

- `ctx.anchors.set(name, (param?) => [x, y, z] | null) -> remove` (publishers: WP2, WP3, scenarios for their
  props). `name` is the part before `@`; `F00.shaft@3` calls the `F00.shaft` resolver with `param = 3`.
  `ctx.anchors.setResolver(scheme, (rest, view) -> [x,y,z] | null) -> remove` for dynamic schemes: `brick:`
  (WP4, nearest live instance of that kind to the viewport target), `loop:` (WP2, nearest capillary loop),
  `face:` and `surf:` (WP1, from `layerStack`). `null` = not resolvable now (label hidden, dot kept).
  `ctx.anchors.get(ref, view?)` parses the grammar of §3. Unknown refs throw in dev (smoke test fails), so a
  typo cannot silently hide a label.
- `face:` refs with a depth below `dermBot` (hypodermis, fascia, muscle, septa, lobule labels) are interpreted
  at the default h = 3.5 mm and moved with `remapDepth` when the hypodermis slider changes, so a label never
  ends up in the wrong layer.
- Scenario labels (§3.4) are data rows in `data/labels.js` (`SCENARIO_LABELS`, WP5) and are registered by the
  scenario through `ctx.labels.register(...)` in `enter`, with the handle removed in `exit`.
- `ui/labels.js` (WP5):

```js
registerLabel({ id, text, description, anchor /* ref string | [x,y,z] | () => [x,y,z] */, kind, band | minH, maxH,
                priority = 5, focus /* {target, dir, H}? */, sources /* ids */ }) // -> { setVisible(b), highlight(b), remove() }
getLabel(id); listLabels(); setHighlights(ids)
```

  Overlay = one `#labels` div + `#leaders` svg; positions via `translate3d`; greedy declutter by priority
  (highlighted first, then centre distance); dropped labels keep their anchor dot with tooltip; max 12 chips
  visible (tier 0: 6; width < 900 px: 6). Click -> `focus:request`. Chips >= 13 px text, 4.5:1 contrast,
  >= 44 px touch target on mobile.

### 5.10 Scenario registration API and lifecycle (`core/engine.js`, `scenarios/index.js`)

```js
registerScenario(def) ; listScenarios(mode?) ; getScenario(id)          // scenarios/index.js re-exports from engine
createEngine({ env, bus?, ctx? }) -> engine                              // ctx omitted in Node (headless)
engine.setScenario(id, variants?) ; engine.setVariant(key, value) ; engine.setTime(t) ; engine.play(rate = 1) ; engine.pause()
engine.evaluate(id, variants, t) -> TissueState   // pure, synchronous, no events, no ctx; what Node checks call
engine.state  // current TissueState (deep-frozen in dev builds only)
engine.current -> { id, def, variants, t, sec, playing }

def = {
  id, mode: 'anatomy'|'care'|'conditions'|'cuts', title, subtitle, priority: 'P0'|'P1'|'P2',
  clock: ClockSpec | ((variants) => ClockSpec),
  playSeconds: 45,                  // wall-clock length of a full run at rate 1 (default 45)
  variants: [{ key, label, options: [{ value, label }], default, when?: (variants) => boolean }],
                                    // `when` false -> control disabled and the variant forced to its default
  keyframes: [{ sec, label, caption, view?, magnifier?, highlights?, overrides? /* {glass, microtome, palette} */ }]
             | ((variants) => [...]),   // sorted by sec ascending; engine asserts
  sources: [ids], caveats: [strings <= 30 words],
  enter(ctx, variants) {},          // create props in ctx.scenarioLayer, register labels, pin bricks, set anchors
  update(state, sec, env, variants) {},   // PURE: writes zones/wound/particles/gauges/props/overlays only
  pose?(ctx, state, sec, variants) {},    // browser only: pose props in ctx.scenarioLayer from (state, sec)
  exit(ctx) {},                     // dispose everything enter created; unregister labels; unpin; remove anchors
}
env = { layout, val, A, DERIVED, P /* palette */, tm /* timeline-math */, sampleTissue, layerStack }  // read-only, no ctx
ClockSpec = { kind: 'linear', spanSec, s0Sec = 0 }                      // sec = s0 + t * span
          | { kind: 'log', spanSec, tauSec, s0Sec = 0 }                 // sec = s0 + tau * ((1 + span/tau)^t - 1)
          | { kind: 'stops', count }                                   // sec = t * count (continuous); stop k = min(floor(sec), count-1)
          | { kind: 'piecewise', segments: [{ t0, t1, s0, s1, map: 'lin'|'log', tauSec? }] }  // contiguous, t0 = 0 .. t1 = 1
```

Review note: v1.0 gave `update` the live `ctx` and allowed posing props inside it. That made `update` impure
(it touched three.js objects) and impossible to run in the Node check scripts. Posing moved to `pose`, which
the engine calls after `finalizeState` in the browser only; `update` gets `env` (pure data and functions).
`linear`/`log` gained `s0Sec` because several §4 clocks do not start at 0 (e.g. naevus "age 10-60 y").

Lifecycle rules:

1. **Purity / reversibility.** `update` MUST derive everything from `(sec, variants)` and constants: no
   `Math.random`, no `Date.now`, no accumulation across calls, no reading the previous state. Scrubbing
   0 -> 1 -> 0 MUST give a state byte-identical (stable JSON) to a fresh evaluation at 0.
2. Engine evaluation: `s = baselineState(settings); s.clock = ...; def.update(s, sec, env, variants);
   applyKeyframeMeta(s); finalizeState(s); dirty = diffState(prev, s); def.pose?.(ctx, s, sec, variants);
   emit('state:changed', {state: s, dirty})`. At most once per animation frame (coalesced); `evaluate()` is
   the same pipeline minus `pose` and events.
3. `applyKeyframeMeta`: caption/highlights/view/magnifier/overrides of the last keyframe with `kf.sec <= sec`
   (at exactly `kf.sec` the new keyframe applies). Before the first keyframe: empty caption, no overrides.
4. In continuous scenarios the main camera approaches each keyframe during the last half of the preceding
   interval, for up to 3.8 seconds of normal-speed playback. Seeking samples that same path immediately.
   The Anatomy tour uses the first quarter of each stop for arrival (3/8 at stops 9–12), then holds or
   swings gently before returning to the authored pose. Reduced motion lands directly on each subject.
   Manual camera input suspends automatic flights for at least five seconds. Auto camera can be turned off.
   The viewer has one camera. Legacy magnifier coordinates remain available to rendering tests and detail pins.
5. Changing scenario: `old.exit(ctx)` -> assert `ctx.scenarioLayer` is empty and all pins/labels/anchors were
   released (dev error otherwise) -> `new.enter(ctx, variants)` -> evaluate at t = 0. Changing a variant:
   `exit` + `enter` + re-evaluate at the **same normalised t** (the clock may change with the variant).
   Switching back to the previous variant MUST reproduce the identical state (checked by WP1 acceptance 4).
6. Scenario props in `ctx.scenarioLayer` MUST be posed only in `pose` (from `state` and `sec`, never from
   wall time or previous pose), true-scale, and disposed in `exit`. Props go on `layers` 4 (§5.6).
6a. Playback uses `t += dtWall / playSeconds * rate`, clamped at 1. At each Anatomy stop and scenario end,
   the engine holds for two seconds before continuing to the next section. The last scenario ends playback.
   `dtWall` is wall-clock, with holds excluded from `playSeconds`. `__skin.freeze(true)`
   pauses, zeroes `animT` and completes brick fades.
6b. Anything that should loop on wall-clock time (tour stop 6 goosebumps, ambient particle motion) is driven
   by `animT` in the renderer from a declarative state field (`hair.apmAmbient`, particle emitters), never by
   writing time-varying values into the state.
7. `timeline-math.js` helpers (WP1): `kf(sec, [[s0, v0], [s1, v1], ...], ease = 'smooth')`, `kfObj`,
   `pulse(sec, start, rise, hold, fall)`, `decay(sec, t0, halfLifeSec)`, `impulseTrain(sec, times, fn)`,
   units `MIN, HOUR, DAY, WEEK, MONTH (30.44 d), YEAR (365.25 d)`, `makeClock(spec) -> {toSec, toT, format}`.

### 5.11 Event bus (`core/bus.js`)

`on(type, fn) -> off`, `once`, `emit(type, payload)`; synchronous; no wildcards.

| event | payload | emitted by |
|---|---|---|
| `mode:set` | `{mode}` (engine then selects that mode's first P0 scenario) | ui/shell |
| `scenario:set` | `{id, variants}` | ui/shell |
| `variant:set` | `{key, value}` | ui/shell |
| `time:set` | `{t}` (user scrub; engine pauses) | ui/timeline |
| `play` / `pause` | `{rate}` / `{}` | ui/timeline |
| `scenario:changed` | `{id, def, variants, clock}` (after `enter`; UI rebuilds variant controls, ticks, info card) | core/engine |
| `time:changed` | `{t, sec, label, playing}` (every evaluated frame; UI moves the scrubber) | core/engine |
| `state:changed` | `{state, dirty}`; `dirty = {zones: [ids], wound, particles, hair, follicle, gauges, highlights, caption, view, magnifier, overrides, overlays, settings, any}` (booleans except `zones`) | core/engine |
| `scenario:keyframe` | `{index, kf}` | core/engine |
| `view:changed` | `{viewport: 'main'|'magnifier', d, H, mmPerPx, target, dir}` (rAF-throttled; mmPerPx at the target plane, CSS px) | core/camera |
| `lod:changed` | `{viewport, band, weight}` | core/lod |
| `focus:request` | `{labelId}` or `{target, dir, H}` | ui/labels, ui/structure-index |
| `pick` | `{point, normal, layer, structureId, provider, clientX, clientY}` (single tap/click that did not orbit) | core/pick |
| `label:select` | `{id}` | ui/labels (maps a `pick` to a label) |
| `magnifier:rect` | `{x, y, w, h}` in CSS px relative to `#canvas-host`, or `null` (hidden) | ui/magnifier (on layout change only; the renderer never calls getBoundingClientRect per frame) |
| `setting:set` | `{key, value}` (hypodermisMm, palette, glass, microtome, showRare, quality, reducedMotion) | ui/shell |
| `magnifier:set` | `{target, dir, H} | null` (engine: from `state.magnifier`; ui: user closed/re-opened it). The magnifier camera itself is WP1's | engine, ui |
| `quality:changed` | `{tier, scale}` | core/quality |
| `truescale:notice` | `{source, active, text}`; WP5 shows the notice while ANY source is active (v1.0's `{active}` let one emitter switch off another's notice) | anatomy/pilo (hair), any min-coverage user |
| `gl:lost` / `gl:restored` | `{}` | core/renderer |
| `ready` | `{}` | main |

### 5.12 UI contract (DOM ids, WP5 owns markup; others only use these ids)

`#app`, `#canvas-host` (WebGL canvas parent, full bleed), `#boot` (removed when ready), `#topbar`,
`#mode-tabs` (buttons `[data-mode=anatomy|care|conditions|cuts]`), `#scenario-list` (buttons
`[data-scenario=<id>]`), `#variant-controls`, `#info-caption` (subtitle above playback), `#info-card` (`#info-title`, `#info-more`,
`#info-caveats`, `#info-sources`), `#timeline` (`#play`, `#scrub` input[type=range] 0..1000, `#clock`, `#ticks`,
`#phase-bands`), `#gauges`, `#scalebar` (`#scalebar-bar`, `#scalebar-label`, `#fov`), `#labels`, `#leaders`
(svg), `#presets` (buttons `[data-preset=block|surface|layers|epidermis|cell]`), `#layers-panel`,
`#toggle-glass`, `#toggle-microtome`, `#microtome-slider`, `#toggle-palette`, `#hypodermis-slider`,
`#toggle-rare`, `#refs-button`, `#refs-panel`, `#structure-index`, `#live`
(aria-live polite), `#estimate-badge` template, `#toggle-autocam` (auto-camera on/off, §5.10 rule 4; default
on), `#gl-lost` (hidden; WP1 un-hides it on context loss and fills `#gl-lost-reload`).
Layout per render-tech §9 (desktop side panels 220 px, timeline 56 px; mobile bottom sheet). Anatomy mode:
timeline shows the 13 stops as ticks. Panels collapsed by default if width < 1400 px (thumbnail).
`#canvas-host` size changes are observed by WP1 with a `ResizeObserver` (not `window.resize`), so panel
collapse, bottom-sheet drags, orientation changes and the iOS address bar all resize the canvas.

### 5.13 Performance budget

| Metric | Tier 0 (SwiftShader, thumbnail) | Tier 1 | Tier 2 |
|---|---|---|---|
| Boot to `ready` | <= 25 s | <= 4 s | <= 2.5 s |
| Frame time, Block preset | <= 400 ms | <= 33 ms | <= 16 ms |
| Frame time, Cell preset with bricks | <= 1,000 ms | <= 33 ms | <= 16 ms |
| Draw calls (Block / Cell) | <= 80 / 120 | <= 150 / 200 | <= 200 / 300 |
| Triangles | 150 k | 600 k | 1.8 M |
| GPU textures total | <= 32 MB | <= 64 MB | <= 128 MB |
| JS bundle (min, gz) | <= 350 kB gz total incl. three | | |
| Section shader compile | <= 5 s (tier-0 variant) | <= 1.5 s | <= 1 s |
| State evaluation (`update` + finalize) | <= 2 ms | <= 2 ms | <= 2 ms |
| Brick generation | <= 4 bricks / frame, <= 3 ms each | | |

### 5.14 Sources data file (`src/data/sources.js`, WP5)

```js
export const SOURCES = {
  sandby2003: { cite: 'Sandby-Møller J, Poulsen T, Wulf HC. 2003. Acta Derm Venereol 83:410-413.',
                kind: 'paper', verified: 'web', topics: ['epidermis'] },
  // ... Appendix A, verbatim
}
```

`verified`: `'web'` (confirmed by search in a fact-check log), `'knowledge'` (checked from knowledge),
`'textbook'`, `'unverified'`. The references panel (`#refs-panel`) shows "Sources for this view" (the active
scenario's `sources` + highlighted labels' `sources`) above the full alphabetical list, plus a fixed note:
"Values marked *estimate* are low-confidence; dorsal-forearm data are used where they exist."

### 5.15 Test API and smoke test

`window.__skin` (WP1, always present): `ready`, `listScenarios(mode?)`, `setMode(m)`, `setScenario(id,
variants?)`, `setVariant(k, v)`, `setTime(t)`, `getState()` (stable JSON), `preset(name)`, `view({target, dir,
H})`, `toggle(key, v)`, `setSetting(k, v)`, `frame(n)` (Promise after n rendered frames), `freeze(bool)`,
`stats()` -> `{drawCalls, triangles, instances, particles, labelsVisible, fps, tier}`, `inventory()` (§2.10
counts), `probe(x, y, z)` -> `{layer, depthMm, structure, fields}`, `labelsVisible()` -> ids, `selfTest()` ->
GLSL parity results, `idle()` (Promise resolving when no flight is running, the brick queue is empty, all
fades are complete and no state evaluation is pending; screenshots are taken after `freeze(true)` +
`idle()` + `frame(2)`), `pick(clientX, clientY)` (same result as the `pick` event).

`stats().drawCalls` and `.triangles` are summed over the main and magnifier passes (`renderer.info` with
`autoReset = false`, reset once per frame by WP1).

`tools/smoke.mjs <buildDir> <outDir>` (WP1): serves the build with `tools/serve.mjs`, resolves Playwright from
`npm root -g` first then the repo copy with `CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`;
fails on any console error, page error, failed request or non-127.0.0.1 request; waits for `__skin.ready`
(90 s); screenshots boot (1,200 ms after ready), each preset, and for every scenario and every variant option
t in {0, 0.25, 0.5, 0.75, 1} with `freeze(true)`; asserts `stats()` within the tier budget and
`labelsVisible() > 0`; asserts `inventory()` equals §2.10; determinism: two evaluations of the same scenario/t
produce identical `getState()` and screenshots within 0.5 % byte size; scrub 0 -> 1 -> 0 equality; prints a
table; exit 1 on failure. Each engineer builds to a private dir: `npx vite build --outDir
/tmp/skin-deep-build/WPn --emptyOutDir` and runs smoke there. Only the lead builds `dist/` and thumbnails.
Flags: `--only <scenarioId,...>` (a WP's own scenarios plus boot/presets), `--quick` (t in {0, 1} only),
`--touch` (emulates a 390 x 844 touch viewport with `hasTouch: true` and repeats boot + presets + one scenario;
§5.19). The full matrix (17 scenarios x variants x 5 times under SwiftShader, ~10 min) is run by the lead at
integration. The package's `package.json` must carry `"gallery": {"thumbnail": {"waitFor": "!#boot",
"settle": 1500}}` (LEAD; missing in the current file).

### 5.16 The `ctx` object (WP1, `core/context.js`; headless twin `core/headless.js`)

v1.0 used `ctx.*` everywhere without defining it. This is the complete shape; nothing else may be hung on
`ctx` except the slots marked "installed by".

```js
ctx = {
  // data (pure; also present in the headless ctx)
  layout,                      // buildLayout(GLOBAL_SEED)
  env,                         // { layout, val, A, DERIVED, P, tm, sampleTissue, layerStack }  (§5.10)
  bus,                         // §5.11
  settings,                    // live user settings (mutated only by WP1 on `setting:set`)
  display,                     // effective { glass, microtome, palette } = overrides ?? settings (WP1)
  state,                       // last finalized TissueState
  engine,                      // §5.10
  tier,                        // 0 | 1 | 2
  // registries (WP1)
  capsules: { add({a, b, ra, rb, kind, id, priority}) -> index, pack() },
  anchors:  { set, setResolver, get },          // §5.9
  inventory:{ add(key /* contract.INVENTORY */, n = 1), get(key), all() },
  lod:      { register(material, band), weight(viewportId, band), applyViewport(vp) },
  pick:     { addProvider(fn) -> remove, at(clientX, clientY) -> hit | null },
  // GPU-side shared resources (WP1; absent in headless)
  renderer, scene, camera, controls,
  scenarioLayer,               // Group on layers 4; emptied between scenarios
  clipPlanes,                  // Plane[6], shared array object (§5.7)
  uniforms: {                  // ONE object; every material references these exact uniform objects
    uStateTex, uLayoutTex, uCapsuleTex, uCapsuleGrid,           // DataTextures (WP1)
    uTime /* scenario sec */, uAnimT /* wall loop time, 0 when frozen */, uMmPerPx, uViewH,
    uPalette /* 0 living, 1 H&E */, uGlass, uTier, uCameraPosLocal,
  },
  cameraApi: { orbitBy(dAzRad, dPolRad), zoomBy(factor), panBy(dxPx, dyPx), flyTo(view, {ms}) -> Promise,
               preset(name), getView() -> {target, dir, H, d}, markUserInteraction() },
  viewports: { main, magnifier },             // { id, camera, rect, H, mmPerPx }
  onFrame(fn(dtMs, animT)) -> off,           // WP1 render loop hook
  // installed by other packages during boot (stubs exist from the scaffold commit)
  micro:  { pinRegion({center, radius, id}) -> unpin, stats() },     // WP4, initMicro
  labels: { register(def) -> handle, get(id), list(), setHighlights(ids) },  // WP5, initUI
}
```

`createHeadlessContext({ settings? })` returns the pure part plus no-op `capsules/anchors/inventory/lod/pick`,
`micro.pinRegion` returning a no-op unpin, `labels.register` returning a no-op handle that records ids
(so `check-wp6/7/8` can assert §3.4 registrations), and a `scenarioLayer` that is a plain `THREE.Group`.

### 5.17 Module entry points (exact exports; the scaffold commit creates them)

| module | owner | exports |
|---|---|---|
| `src/anatomy/index.js` | WP2 | `async buildMacro(ctx)`, `updateMacro(ctx, state, dirty)`, `onViewMacro(ctx, view)`, `onFrameMacro(ctx, dtMs, animT)` |
| `src/anatomy/pilo/index.js` | WP3 | `async buildPilo(ctx)`, `updatePilo(ctx, state, dirty)`, `onViewPilo(ctx, view)`, `onFramePilo(ctx, dtMs, animT)` |
| `src/micro/index.js` | WP4 | `initMicro(ctx)` (installs `ctx.micro`, registers the `brick:` resolver and the cell pick provider), `updateMicro(ctx, state, dirty)`, `onViewMicro(ctx, view)`, `onFrameMicro(ctx, dtMs, animT)` |
| `src/micro/glsl/lattice.glsl.js` | WP4 | `MOSAIC_GLSL` defining `vec4 sdm_cellMosaic(vec3 p, int layer, ZoneF f, float mmPerPx)` -> `(cellHash, edgeDistUm, nucleusMask, cellKindIndex)` |
| `src/micro/glsl/pathology.glsl.js` | WP4 | `PATHOLOGY_GLSL` defining `vec4 sdm_pathology(vec3 p, int layer, ZoneF f)` -> premultiplied `(rgb, coverage)` in the active palette, overlaid by the section shader |
| `src/ui/index.js` | WP5 | `initUI(ctx)` (installs `ctx.labels`, registers §3.1-3.3 labels), `updateUI(ctx, state, dirty)`, `onViewUI(ctx, view)` |
| `src/scenarios/index.js` | WP1 | `SCENARIOS` (array of the 17 defs, fixed order), `registerAll(engine)` |
| each `src/scenarios/<id>.js` | WP5-8 | `export default def` (§5.10) |
| `src/core/glsl/*.glsl.js` | WP1 | `UNIFORMS_GLSL, HASH_GLSL, ZONES_GLSL (incl. generated ZONEF_GLSL), LAYERS_GLSL, WOUND_GLSL, TISSUE_GLSL, DITHER_GLSL` with `sd_hash`, `float sd_surfaceHeight(vec2)`, `ZoneF sd_sampleZones(vec2)`, `LayerStack sd_layers(vec2 xy, ZoneF f)`, `int sd_layerAt(vec3 p, LayerStack s)`, `float sd_follicleBumps(vec2)`, `float sd_woundCavity(vec3 p, ZoneF fPath)`, `int sd_woundFill(vec3 p, ZoneF f)`, `vec3 sd_tissueToWorld(vec3 xys, int layer, ZoneF f)`, `float sd_bayer4(vec2 fragCoord)` |

`main.js` calls, in order, on `state:changed`: `updateMacro`, `updatePilo`, `updateMicro`, `updateUI`; on
`view:changed`: the `onView*` functions; per frame: `onFrame*`. A stub returns immediately. The `dirty` flags
let each package skip work (e.g. WP3 ignores changes with `!dirty.hair && !dirty.follicle && !dirty.settings`).

### 5.18 Integration protocol (8 engineers, separate files)

1. **T0 (lead):** scaffold commit (§5.1) + `contract.js`, `pack.js` and this SPEC. WP1 then lands, in its first
   commit, the real `contract.js`, `rng.js`, `pack.js`, `state.js`, `layers.js`, `zones.js`, `wound.js`,
   `tissue.js`, `layout.js`, `timeline-math.js`, `engine.js`, `headless.js`, `data/anatomy.js` and the GLSL
   twins (the parts other packages compile against). Renderer, camera and pick may stay stubbed for a few
   hours.
2. Each WP works on its own branch off the scaffold commit and touches only its files. Contract changes
   (anything in §5) go through the lead as a SPEC errata entry plus a `contract.js` / `pack.js` bump; WP1
   implements them. Nobody adds fields to `TissueState`, enums, events, uniforms or DOM ids locally.
3. Every WP's check script runs headless in Node against `createHeadlessContext` (WP6-8: scenario values,
   purity, label registrations; WP2-4: layout-derived counts, capsule data, brick determinism; WP5: label
   table, sources, scale-bar maths) before any browser run.
4. Merge order: WP1 -> WP2 -> WP3 -> WP4 -> WP5 -> WP6/7/8 (any order). After each merge the lead runs
   `parity.mjs`, every `check-wpN.mjs` already merged, and `smoke.mjs --quick` on the integrated build.
5. Visual-only constants (light rig, exposure, material roughness, label styling) live in `data/style.js`
   and `ui/style.css`, so the Fable style pass edits two files and no logic.

### 5.19 Mobile and touch (all packages; WP5 owns the markup, WP1 the canvas)

- Gestures on the canvas (OrbitControls): one finger orbit, two fingers pinch-zoom (to the pinch centre via
  `zoomToCursor`) and pan. WP1 adds: **double-tap** (two `pointerup` within 300 ms and 12 px, no drag) =
  fly-to, the touch equivalent of double-click; **single tap** (< 250 ms, < 8 px movement) = `pick`, which
  WP5 turns into `label:select` and opens the info card. Long-press is not used (it conflicts with iOS text
  selection and the system context menu).
- Everything hover-based has a tap equivalent: label dot tooltips open on tap; the scale bar's hover ghosts
  (45 um hair, 7.8 um RBC) toggle on tap; the magnifier is draggable by its frame with touch.
- `touch-action: none` is set only on the canvas (OrbitControls does this); panels and the bottom sheet keep
  normal scrolling. `#labels` has `pointer-events: none` except on the chips themselves, so the overlay never
  steals orbit gestures.
- Layout below 900 px width: bottom sheet (peek 56 px timeline + mode tabs, half, full), magnifier docked
  top-right at 40 % width (min 140 px), chip cap 6, presets as a single segmented control. Respect
  `env(safe-area-inset-*)` paddings.
- Render scale cap `min(devicePixelRatio, 2) x tierScale`; tier 1 is forced when `maxTouchPoints > 0`.
- Keyboard map (WP5) and touch both drive the camera only through `ctx.cameraApi`, and every user camera
  input calls `cameraApi.markUserInteraction()` (suspends auto-camera for 5 s, §5.10 rule 4).
- Context loss and restore per §5.7; the smoke test's `--touch` run asserts boot, a pinch zoom, a double-tap
  fly-to and a tap that opens an info card.

---

## 6. Work packages

Eight packages build in parallel. Each engineer reads this SPEC and the research report(s) named for their
package, owns exactly the files listed, codes against the interfaces in §5, and proves the acceptance checks
with their own `tools/check-wpN.mjs` plus a private build + `tools/smoke.mjs`. WP1 lands the **core contract
modules first** (all of `src/core/*` except renderer/camera/pick may be stubbed for a few hours, but the list
in §5.18 step 1 is fully specified here and must be real from the first commit). Other packages start
immediately against the SPEC signatures, on top of the lead's scaffold commit (§5.1); they do not wait.
Integration follows §5.18.

General acceptance for every package: no console errors; no runtime network requests; no `Math.random` or
`Date.now` in state paths; every biological number via `val()` or a scenario constant with a `src` comment;
true-scale rule (§1.2) respected; files outside the owned list untouched; `npx vite build` succeeds; the
import rules and GLSL prefixes of §5.1 respected; no material created after boot without going through the
warm-up list (`ctx.lod.register` / WP1 warm-up), no per-frame allocation; every `onBeforeCompile` helper sets
`customProgramCacheKey`; works on a 390 x 844 touch viewport (`smoke.mjs --touch`).

### WP1: Core (renderer, camera, LOD, state, layer functions, scenario engine, bus, smoke test)

Reads: render-tech.md (all), macro-anatomy.md §1, §8, §10. Owned files: `src/main.js`, `src/core/**`,
`src/data/anatomy.js`, `src/data/palette.js`, `src/data/style.js`, `src/scenarios/index.js`, `tools/serve.mjs`,
`tools/smoke.mjs`, `tools/parity.mjs`.

Provides: `probeTier`, `createContext` / `createHeadlessContext` with the full `ctx` of §5.16, `onFrame`, bus
(§5.11), quality tiers + governor, renderer + viewports (main + magnifier, per-viewport near/far and LOD),
`cameraApi` (presets, `flyTo`, keep-outside, orbit/zoom/pan for keyboard), analytic `pick` + provider
registry, double-tap / tap detection, context-loss handling, LOD bands + `withDitherFade` +
`minCoverageLine(material)`, `surfaceHeight / layerStack / layerAt / dejOffsetUm / furrowNodes /
remapDepth / follicleBumps / tissueToWorld`, zones (`sampleTissue`, `sampleZonesPacked`), wound SDF +
`woundFillAt` + `woundColumn`, `buildLayout`, capsule registry with depth-binned grid
(`ctx.capsules.add({a, b, ra, rb, kind, id, priority})`, `pack()`), `uStateTex` / `uLayoutTex` and the `PACK`
table, anchors (incl. `face:`/`surf:` resolvers), inventory, `TissueState` helpers (`baselineState`,
`finalizeState`, `diffState`, `packState`, `FIELDS` table), timeline-math, engine (`createEngine`,
`evaluate`, playback, stops-clock camera), shared clip planes, `window.__skin`, GLSL twins with the exact
signatures of §5.17, smoke test. Consumes: the §5.17 entry points of WP2-WP5 and the 17 scenario modules.

Acceptance:
1. `node tools/parity.mjs` passes: pcg3d/mulberry32 golden values; every §2.9 derived value within 1 %;
   for 10,000 seeded points in baseline and in every scenario keyframe state, interfaces strictly descend
   (`zTop > scBot > dej > papBot > dermBot > satBot > sfBot > datBot > dfBot > -10` where present), DEJ within
   `[dejMid - A, dejMid + A]`, papilla tips at 55 +/- 1 um baseline; hypodermis slider 2..8 keeps
   muscle thickness >= 0 and `remapDepth` monotonic; zone blending continuous for numeric fields (no jump
   > 1 % across 1 um; enum slots exempt); wound SDF symmetric about the path; `layout` produces exactly the
   §2.10 counts and constraints (min spacings, pore clearance, F00/E000 sectioned by the -y face, sebaceous
   on +lay side); `FIELDS` covers every TissueFields leaf and every §4 value is inside its range;
   `sampleZonesPacked` equals `sampleTissue` to 1e-6; `PACK`-generated GLSL compiles (string check).
2. `__skin.selfTest()` GLSL vs JS parity <= 1e-4 mm on 256 points (render-to-float-target readback) for
   `sd_layers`, `sd_sampleZones`, `sd_woundCavity`, `sd_follicleBumps`, `sd_tissueToWorld`.
3. Boot under SwiftShader to `ready` <= 25 s, tier 0 detected; presets give H within 5 % of §1.3; scale of
   `view:changed.mmPerPx` correct to 1 %.
4. Engine: scrub 0 -> 1 -> 0 byte-identical state; same t twice identical; variant switch + switch back
   identical; keyframe caption lookup correct at boundaries; `finalizeState` clamps and never reorders zones;
   `evaluate()` runs in Node with the headless ctx for all 17 scenarios; stops-clock camera pose identical
   when scrubbed forward or backward to the same t.
5. Smoke test runs end-to-end on the integrated build and on a build with only WP1 + stubs.
6. Depth/precision: with the camera 0.05 mm outside the -y face and the target 2 mm inside, the face is not
   clipped (near-plane rule of §5.7); no z-fighting between faces and clipped interior meshes at any preset.
7. No program recompiles after boot when toggling microtome, palette, glass or changing scenario
   (`renderer.info.programs.length` constant after the warm-up), except the documented tier-0 first-zoom one.

### WP2: Macro anatomy (block, surface, layers, cut faces, fat, fascia, muscle, vessels, nerves, receptors, sweat glands)

Reads: macro-anatomy.md (all), cell-histology.md §0, §4.1, §5, §6, §8, render-tech §3, §5. Owned files:
`src/anatomy/**` except `src/anatomy/pilo/**`; `tools/check-wp2.mjs`.

Provides: the §5.17 entry points (`buildMacro`, `updateMacro`, `onViewMacro`, `onFrameMacro`); block faces +
microtome cap with `SectionMaterial` (composes WP1 GLSL + WP4 `sdm_cellMosaic`/`sdm_pathology` + own
`sda_structures`; side faces to z = +2 with discard above `zTop`; polygonOffset; analytic capillary loops);
skin surface = GPU-displaced base grid + detail patch (§5.7) reading `sd_sampleZones` per fragment/vertex:
erythema, pallor, pigment (incl. `pigment.spots`), scale, crust, film, gloss, elevation, wound cavity,
`wound.contraction`, fissures, vesicle domes, and the goosebump papules / pustule domes / halos from
`sd_follicleBumps` (WP1 function; the canal contents belong to WP3/WP4); rebuild of hypodermis-dependent
meshes on `hypodermisMm` change via `remapDepth`; pick provider for capsule structures; the `loop:` anchor
resolver; RSTL overlay driven by `state.overlays.rstl`; DEJ sheet; plexuses, vertical pairs, tiled
capillary loops near target (lumen, height, tortuosity, auspitz dots from fields), vein, lymphatics, nerves,
touch dome, Ruffini, optional Pacinian, eccrine glands; fat lobules + septa, superficial fascia, deep fascia
with 3 sublayers, muscle with fibre texture along x; capsules for every structure it builds; anchors and
inventory entries for §3/§2.10. Consumes: layout, layer/zone/wound functions, `ctx.uniforms`, capsule
texture, WP4 GLSL chunks (scaffold stubs return neutral values until WP4 lands), palette, style.

Acceptance:
1. `inventory()` equals §2.10 for every WP2 row (108 eccrine, 50 pairs, 4 collectors, 1 vein, 1 nerve, 1
   touch dome, 1 Ruffini, 0 Pacinian (1 with showRare), 70 + 16 lobules, 0 Meissner/Krause/apocrine/glomus).
2. `probe()` at 200 random points on each face returns the layer that `layerAt` predicts; measured band
   depths on the -y face (pixel sampling in a face-on screenshot at H 1.5 mm) match §2.1 within 2 px.
3. Vessel outer diameters, plexus depths, coil depths, duct/pore positions (pores never inside 0.25 mm of an
   orifice, never in furrows) match §2.4-2.5 (check script reads capsule data).
4. Nothing vascular above the DEJ; capillary loop apex 60 +/- 5 um below the baseline surface.
5. Surface responds to every `surface.*` field used in §4 (visual check screenshots in the smoke run), and
   the rendered skin swatch at the default view is within dE 5 of #B79177 (check script samples a
   200 x 200 px patch, after the Fable pass).
6. Tier-0 section shader compile <= 5 s; Block-preset frame time within §5.13.
7. Seams: at the Epidermis and Cell presets, looking at each block edge, no gap or overlap > 1 px between
   the surface and the side face; the surface relief at the Cell preset shows furrows (detail patch active).

### WP3: Hair and pilosebaceous units

Reads: hair-pilosebaceous.md (all), macro-anatomy §5-§6, render-tech §4. Owned files:
`src/anatomy/pilo/**`, `tools/check-wp3.mjs`.

Review changes: the skin-surface papule/dome of goosebumps and pustules is computed by WP1's
`follicleBumps` and drawn by WP2; WP3 owns everything inside and around the follicle (rotation about the
orifice, APM shortening, canal contents) and must use the same `hair.apm` sampled at the orifice so the hair
and the bump agree. The hair material uses its own shader clipping (§5.7), not `ctx.clipPlanes`.
`hair.apmAmbient` loops apm on `animT` (§5.4). WP3 registers a pick provider for shafts/follicles and the
`Fxx.*` anchors with an `@param` resolver for `shaft@mm`.

Provides: the §5.17 entry points (`buildPilo`, `updatePilo`, `onViewPilo`, `onFramePilo`); 30 hair shafts (above + below surface, tapered tips,
oval section, colour gradient root -> mid -> bleached tip, vellus alpha, Kajiya-Kay + R + TRT + back-scatter,
min-coverage rule, emitting `truescale:notice` so WP5 shows `#notice-truescale`), follicles per phase with
CTS/ORS/companion/IRS(only below isthmus)/cuticle/cortex at meso zoom, bulbs with pigmented matrix cap
(anagen only), hair papillae, telogen white clubs + secondary germ, catagen cord, sebaceous glands (lobules,
duct, sebocytes delegated to WP4 bricks via anchors), APMs on the obtuse side, palisades; goosebumps from
`hair.apm` (APM shortens 25 %, follicle rotates about the orifice, hair 25 -> 60 deg; papule 1 mm x 0.15 mm
and dimple at APM insertion specified here but evaluated in `core/tissue.js` `follicleBumps`, see above); shaving (`hair.cutAtMm`: blunt cut ends, same colour/diameter); `hair.present = 0`
inside scar zones; follicle pustule/plug geometry inside the canal; capsules, anchors (`Fxx.*`), inventory.

Acceptance:
1. 30 follicles with phase counts {5, 1, 14, 3, 7}; 20 terminal shafts 45 um, 10 vellus 20 um; lengths in
   range; tips taper to < 5 um.
2. Geometry: tilt 35 +/- 1 deg; emergence 25 +/- 3 deg; lay within 10 deg of HAIR_LAY field; anagen bulb
   centre depth 1.32 +/- 0.05 mm; telogen club 0.30 +/- 0.03; vellus bulbs <= 0.5 mm (never in fat).
3. For every follicle: sebaceous gland and APM on the +lay (downstream) side (dot product > 0), APM inserts
   at the bulge (450 um along axis) and ends in the papillary dermis (not the epidermis); IRS absent above
   the isthmus; pigment only in anagen bulbs; no medulla.
4. Goosebump state at apm = 0 and apm = 1 is a pure function (identical meshes after 0 -> 1 -> 0).
5. Hair block-view screenshot: hairs visible by glint/backlight, albedo not darkened (shader colour equals
   palette).

### WP4: Micro / cell-scale instancers and particles

Reads: cell-histology.md (all), skincare §0, diseases §0 + cell-size line, wounds §3, render-tech §2. Owned
files: `src/micro/**`, `tools/check-wp4.mjs`.

Review changes: instances live in tissue coordinates mapped by `sd_tissueToWorld` in the vertex shader
(§5.6), bricks regenerate only on a discrete-key change, instances come from per-kind pools with slot blocks,
admission is capped by instances AND triangles per tier, bands are applied per viewport, and WP4 provides the
`brick:` anchor resolver and a cell pick provider using the JS twin. GLSL entry points are `sdm_cellMosaic`
and `sdm_pathology` with the signatures of §5.17 (v1.0's `sd_` names collided with WP1's prefix).

Provides: `initMicro(ctx)` (installs `ctx.micro`), `updateMicro`, `onViewMicro`, `onFrameMicro`,
`ctx.micro.pinRegion({center, radius, id}) -> unpin`; deterministic brick streamer;
instanced kinds of §5.6 with true sizes and stratum-specific shapes (basal columnar 9 x 12, spinous 18 x 10 /
22 x 8, granular 25 x 3, corneocytes 38 um x 1.05 um hexagonal plates in 16 offset shingled layers with
0.075 um gaps); melanin caps and melanosome clusters (particles/texture, not meshes) driven by `epi.melanin`,
`transfer`, `dendricity`; Langerhans (mid-spinous), melanocytes (basal, 1,200 /mm^2), Merkel cells (touch
dome only), IENF fibres (350 /mm^2), T cells; fibroblasts, collagen capsules (basket-weave; parallel where
`dermis.scar`), elastic/oxytalan/elaunin, solar elastosis clumps, mast cells (degranulation), macrophages,
DDCs, endothelium + pericytes + RBC single file in loops (RBC never above DEJ), adipocytes (Voronoi foam),
eccrine clear/dark/myoepithelial, sebocytes; pathology fields (JS + GLSL twins `sdm_cellMosaic`,
`sdm_pathology`, §5.17): spongiosis gaps, microvesicles, Munro/Kogoj, parakeratotic
nuclei, sunburn cells, CPD marks, atypical keratinocytes, naevus/melanoma nests and pagetoid cells, SCC
nests + keratin pearls, hyphae + spores confined to SC, bacteria (S. epidermidis colonies, S. aureus, C.
acnes in follicle canals), neutrophil/lymphocyte/eosinophil/macrophage/melanophage infiltrates from
`dermis.infiltrate` x CELL_MAX, wound clot (fibrin 0.15 um threads + RBC + platelets), migrating epithelial
tongue, granulation, myofibroblasts; SC-zoom films (lather, cream, occlusive, sunscreen with filter particles)
from `surface.film`; particles (§5.8).

Acceptance:
1. Brick determinism: generating the same brick twice (and after evicting) yields identical instance
   matrices; JS lattice vs GLSL mosaic agree (selfTest) so the cut-face mosaic coincides with the 3D cells.
2. Counts per 0.25 mm^2 patch within 10 % of cell-histology §10 (corneocytes ~3,600, granular ~1,500, spinous
   ~4,000, basal ~3,000, melanocytes ~300, Langerhans ~150, fibroblasts ~2,750) at baseline; sizes per §2.8.
3. Positional rules: LCs 2-4 cells above BM; melanocytes and Merkel cells on BM; no RBC/vessel instance above
   the DEJ; hyphae only within SC; C. acnes only in follicle canals; no Demodex.
4. Budgets per tier respected (`stats().instances` and `.triangles`); <= 4 bricks/frame; Cell preset frame
   time within §5.13; cell draw calls <= number of kinds present; playing `cond-psoriasis` 0 -> 1 at the
   Epidermis preset regenerates bricks only at discrete-key changes (logged count <= 3 x live bricks) and
   cells never sit outside their stratum in any frame (vertex mapping, not regeneration, follows thickness).
5. Scenario fields render: for each field in the TissueFields list marked WP4 in the consumer matrix (§6.9)
   a smoke screenshot shows a visible difference between field = default and field = max.

### WP5: UI shell, labels, scale bar, timeline, info cards, references panel (+ anatomy tour)

Reads: render-tech §6, §9, §11; all reports' myth lists (for caveat wording). Owned files: `index.html`,
`src/ui/**`, `src/data/labels.js`, `src/data/sources.js`, `src/scenarios/anatomy-tour.js`,
`tools/check-wp5.mjs`.

Review changes: WP5 installs `ctx.labels` (the registry is reached through ctx, never imported by
scenarios), drives the UI from `scenario:changed` / `time:changed` / `state:changed` (it never computes
scenario time itself; the engine owns playback), turns `pick` into `label:select`, emits `magnifier:rect`,
implements §5.19 (tap equivalents, bottom sheet, chip cap) and `#toggle-autocam` / `#gl-lost` markup.
`anatomy-tour.js` follows §5.10: `update(state, sec, env, variants)` is pure, `glass on` stops use keyframe
`overrides: {glass: true}`, stop 6 sets `hair.apmAmbient = 1` (and `hair.apm = 1` so frozen screenshots are
deterministic), and the stops-clock camera rule of §5.10 rule 4 implements "scrubbing backward flies back".

Provides: `initUI(ctx)`, `ctx.labels` registry (§5.9; `registerLabel` is its `register`), all DOM of §5.12,
mode tabs, scenario list per mode (from `listScenarios`), variant controls (from `def.variants`, honouring
`when`), timeline (scrub 0..1000 emitting `time:set`, play/pause emitting `play`/`pause`; full-run length is
`def.playSeconds`, ticks from keyframes, clock label from `time:changed`, phase bands for cuts),
info card (title, caption <= 18 words, "About this scenario" caveats, sources, estimate badges for L-confidence
values shown), gauges (bars/needles with marks e.g. Breslow 0.8/1/2/4, tensile 100 % grey tick), scale bar
1-2-5 from 10 mm to 1 um with FOV readout and hover ghosts (45 um hair, 7.8 um RBC), magnifier frame and
badge `x N` + its own scale bar, true-scale notice, references panel, structure index (keyboard), a11y
(keyboard map: arrows orbit, +/- zoom, 1-5 presets, Space play, [ ] scrub; `#live` announcements; canvas
`role="img"` aria-label with scenario + clock), layer toggles, glass, microtome, palette, hypodermis slider
(2-8 mm), rare-structures toggle; the `anatomy-tour` scenario (§4.0).

Acceptance:
1. `data/labels.js` contains every §3.1-3.3 row verbatim; every description <= 25 words; every scenario label
   of §3.4 is registered by its scenario (check via `labelsVisible` during smoke); every anchor ref resolves.
2. Scale bar: for 20 random H values the bar length/label is a 1-2-5 value whose on-screen length is within
   1 px of `L / mmPerPx`, label uses "mm" >= 1 mm else "µm" (U+00B5).
3. All DOM ids of §5.12 exist; keyboard-only operation of every control; reduced motion respected.
4. Declutter: never more than the chip cap; no overlapping chips; dropped labels keep dots.
5. References panel lists exactly the active scenario's sources first; every source id used anywhere exists
   in `sources.js`; no source is cited that is not in Appendix A.
6. Thumbnail: default view at rest shows only the tour stop-1 highlights (hair-terminal, epidermis, dermis,
   hypodermis, muscle: 5 chips; v1.0 said "<= 4", which contradicted §4.0 stop 1), panels collapsed at
   1280 px width.
7. Touch (`smoke.mjs --touch`): tap on a structure opens its info card, double-tap flies, chips are >= 44 px,
   no control is hover-only.

### WP6: Scenarios: skin care

Reads: skincare.md (all), cell-histology §1-2, §8, macro §1a. Owned files: `src/scenarios/care-*.js` (6 +
`care-shared.js`), `tools/check-wp6.mjs`.

Provides: the 6 scenario modules of §4.1 with clocks, variants, keyframes (sec, caption, view, magnifier,
highlights), `update` writing the TissueState values tabulated in §4.1, particles, gauges, labels of §3.4,
scenario props (e.g. pH chip, cream dab, sun disc) in `ctx.scenarioLayer`, sources, caveats.

Scenario-module contract for WP5-WP8 (engineering review): `export default def` per §5.10;
`update(state, sec, env, variants)` is pure and never touches `ctx` or three.js objects; props are created in
`enter` (on `layers` 4, added to `ctx.scenarioLayer`) and posed only in `pose(ctx, state, sec, variants)`;
labels via `ctx.labels.register({...SCENARIO_LABELS[id], anchor})`, bricks via `ctx.micro.pinRegion`, prop
anchors via `ctx.anchors.set` (all three handles released in `exit`); display changes through keyframe
`overrides`; RSTL via `state.overlays.rstl`; clocks that do not start at 0 use `s0Sec`; incompatible variant
combinations use `when`; `wound.gape` is a fraction of `state.wound.gapeMm`; §4 "woundBand(N mm)" and "scar
zone width W" map to masks exactly as in §5.4; any value the `FIELDS` range rejects is an errata request,
not a local clamp change.

Acceptance (per scenario, in `check-wp6.mjs`, pure Node using `createEngine` + `createHeadlessContext`, i.e.
`engine.evaluate(id, variants, t)`):
1. Every keyframe value in §4.1 is reproduced within 5 % (or exactly for enums) at its time.
2. Purity: 200 random times evaluated in shuffled order equal the sorted evaluation; 0 -> 1 -> 0 identical;
   every variant combination allowed by `when` evaluates without error; `enter` + `exit` on the headless ctx
   leaves no registered label, pin or anchor behind.
3. Captions <= 18 words; caveats <= 30 words; sources exist; every §3.4 label for the scenario is registered.
4. Physical ratios: TEWL particle rate ratio equals the `sc.tewl` ratio between zones; SPF transmission 1/SPF.
5. Smoke screenshots at keyframes show the expected visible change at macro (main view) and cell (magnifier).

### WP7: Scenarios: conditions

Reads: diseases.md (all), cell-histology §1-4. Owned files: `src/scenarios/cond-*.js` (6 + `cond-shared.js`),
`tools/check-wp7.mjs`.

Provides: the 6 scenario modules of §4.2, including the Breslow probe prop (3D ruler from the granular-layer
top, lines at 0.8 / 1 / 2 / 4 mm on the radial face) and the AK/SCC 2 mm line, the psoriasis "race" tagged
cells and Auspitz scrape, tinea ring kinematics, folliculitis follicle selection, cryotherapy branch.

Acceptance: same 1-5 as WP6, plus: psoriasis rete regular (`regularity` 1) and granular layer 0 in the plaque
at week 8; hyphae never below `scBot`; eczema vesicles intraepidermal (above the DEJ); melanoma Breslow measured
from the granular-layer top (probe value equals `tumour.depthMm`); T category correct at each keyframe;
AK keyframes keep `bm = 1` until invasive.

### WP8: Scenarios: cuts and healing

Reads: wounds.md (all), macro §10.8. Owned files: `src/scenarios/cut-*.js` (4 + `cut-shared.js`),
`tools/check-wp8.mjs`.

Provides: the 4 scenario modules of §4.3: wound geometry, per-zone healing fields, direction/closure/care/
infection/hypertrophic variants, suture props (4-0, 0.15 mm thread, 2 stitches, removed at day 8), gauze
pressure ghost, tensile-strength gauge, phase bands (haemostasis, inflammation, proliferation, remodelling)
for the timeline, re-epithelialisation island maths for `cut-care-compare`.

Acceptance: same 1-5 as WP6, plus: scratch depth 35 um never reaches a capillary (bleed 0, `probe` at the
wound floor returns SS/SB, not papillary dermis); incision 0.35 mm floor in reticular dermis below the
superficial plexus; laceration floor at 4.0 mm, just through the superficial fascia (3.575-3.975) into the top of DAT at h = 3.5; gape values per orientation; scar
zone permanently hairless (`hair.present` 0) with flat DEJ after day 365 in laceration and only where a
follicle was transected in incision; tensile gauge never reaches 100 %; moist closure ~2x faster than dry.

### 6.9 Consumer matrix (who renders which TissueState field)

| Field group | WP2 macro / section | WP3 hair | WP4 cells / particles | WP5 UI |
|---|---|---|---|---|
| sc.* | section band thickness, surface sheen/scale | | corneocyte layers, swelling, curl, rivets, lipid mortar, NMF sparkle, parakeratotic nuclei, flakes | (pH and TEWL reach the UI only through scenario-written `state.gauges`; `sc.tewl` sets scenario particle rates) |
| epi.* | section band thickness, melanin tint, atypia/bm colour | | all epidermal cell kinds, sunburn cells, CPD, vesicles, LC, melanin | |
| dej.* | DEJ sheet, section | | basal lattice follows DEJ | |
| dermis.* | section bands, elastosis band, scar texture, oedema tint | | fibroblasts, collagen, elastic, mast, infiltrates | |
| vessels.* | plexus/loop meshes and section, Auspitz dots | | RBC flow, endothelium | |
| surface.* | surface material/geometry, films (macro sheen), domes, fissures, pigment, crust | | film layers at SC zoom | |
| hair.*, follicle.* | goosebump papule, pustule dome and halo on the surface (via WP1 `follicleBumps`) | shafts, APM, follicle rotation, cuts, `apmAmbient`, pustule in canal, `present` | neutrophils in infundibulum | |
| microbes.* | | | bacteria, hyphae, spores | |
| tumour.* | section nests/nodule, surface elevation and colour | | tumour cells, nests, pearls, pagetoid | Breslow gauge (WP7 prop) |
| wound.* + state.wound | surface cavity, section fill | hair loss in scar | clot, cells, tongue, granulation | tensile gauge |
| particles | | | all | |
| gauges, caption, highlights, view, magnifier | | | | all |
| overrides, overlays | RSTL overlay, glass/microtome/palette via `ctx.display` (WP1 resolves) | glass via `ctx.display` | | toggles show the overridden state as "set by scenario" |

Leaf-level assignments the v1.0 matrix left without a consumer (now in `contract.js` `FIELDS`):
`vessels.perfusion`, `plexusDilation`, `telangiectasia` -> WP2 (surface tint + plexus meshes/section);
`vessels.leak` -> WP4 (plasma/fluid particles, interstitial tint) and WP2 (oedema tint); `vessels.angiogenesis`
-> WP2 loops + WP4 endothelium; `epi.ipd` -> WP2 surface tint + WP4 melanin; `dermis.mmp`, `mastDegran`,
`fibroActivity`, `fibroCollapse`, `collagenIII` -> WP4 (WP2 section tint for `collagenIII`/`fibroCollapse`);
`dermis.verticalStreaks` -> WP2; `wound.contraction`, `retract`, `plane`, `islandMm`, `depthLossUm` -> WP1
(SDF and fill) then WP2/WP4 by fill class; `wound.bleed` -> WP2 surface blood + WP4 RBC/platelet particles;
`wound.infection`, `typeIII`, `myofib` -> WP4 (+ WP2 pus colour); `wound.tensile`, `sutured` -> scenario
gauges/props only (WP8); `sc.pH`, `sc.tewl`, `sc.waterOuter`, `epi.transitDays`, `epi.prolifLayers` ->
informational for scenarios/particles (WP4 `tagged-cell` speed uses `transitDays`).

---

## 7. Accuracy rules for all engineers

### 7.1 The true-scale rule
Restated from §1.2: nothing is drawn larger or smaller than its real size, nothing is moved to a more
visible depth, nothing is made denser or sparser than §2. The only aids are zoom, LOD, the labelled
magnifier and the min-coverage line rule. Representative subsamples (blood cells in clots;
particles) keep **true sizes** and are declared in the info card. Symbolic markers (CPD kinks, photons,
micelles, cytokine particles) are declared "symbolic".

### 7.2 Never draw on this dorsal forearm block
Meissner corpuscles; Krause end bulbs; Pacinian corpuscles in the dermis (one only, in the DAT, only with the
rare toggle); apocrine or apoeccrine glands; stratum lucidum; glomus bodies / AV anastomoses; a panniculus
carnosus; Demodex mites; acne lesions; scabies burrows; blood vessels or lymphatics in the epidermis; RBCs
above the DEJ; mm-sized vessels in the dermis; sweat ducts opening into follicles; Merkel touch domes beside
every hair; scalp-sized follicles, follicular units or a grid of follicles; perpendicular follicles; medullated
vellus hairs; dark/black hair bulbs; blunt hair tips (except after shaving); huge facial-type sebaceous glands;
deep finger-like rete ridges (except psoriasis/lichenification states); "spines" between living spinous cells
(they appear only in the H&E palette as a labelled artefact); white halos around melanocytes; Langerhans cells
in the basal layer; cube-shaped corneocytes; a thick basement membrane; uniform yellow fat slab; spherical
floating adipocytes; H&E colours in the Living palette.

### 7.3 Myths the scenarios must not imply
"Skin renews every 28 days" (use 40 d, range 28-56); hyaluronic acid "hydrates the dermis"; moisturisers "add
water from the cream"; petrolatum "suffocates skin"; flakes = shedding too fast; SPF 30 is "twice SPF 15" or
"30x longer"; mineral filters "reflect like a mirror"; "a base tan protects" (SPF ~3); UV harms only during
exposure; vitamin C is a sunscreen; retinoids "thin the skin"; shaving thickens or darkens hair; hot water
"opens pores"; "let a wound air out"; the scab heals the wound; epidermis has no nerves; scars are "the same
skin"; hydrogen peroxide helps healing; ringworm is a worm; melanoma always arises from a mole or is always
black; Breslow measured from the surface; Clark levels for staging; AK = full-thickness cancer; RBCs leak in
hives; spongiotic blisters are subepidermal; psoriasis rete are irregular or sawtooth; psoriasis has a thick
granular layer; "4 days" as psoriatic cell-cycle time; Ruffini endings as warm receptors and Krause bulbs as
cold receptors; Langer lines = RSTL (label "RSTL").

### 7.4 Numbers, confidence and citations
- Every number shown to users (captions, gauges, labels, info cards) comes from `data/anatomy.js` or the
  scenario's constants with source ids; QC greps for numeric literals in `src/ui`, `src/scenarios`, and
  `src/data/labels.js` and checks each against §2/§4.
- Values with conf. L (and any value flagged unverified in a fact-check log) show the `estimate` badge in any
  info card that states them.
- The superficial-fascia thickness has no verified citation: show it, never cite it.
- Dorsal-forearm data are used where they exist; where a general-body or other-site value is used, the
  references panel note says so. Animal data (mouse lanceolate classes, mouse bulge wound data, pig moist
  healing, rat/mouse NMF) are labelled as such in caveats.
- Never invent a citation. A source not in Appendix A needs a SPEC errata entry first.

### 7.5 Colour and light
Default palette is Living (in-vivo colours, §2.11). H&E is a labelled teaching toggle. Erythema on this
phototype reads true pink-red; the info card for each condition notes that the same disease looks different
on darker skin. Hair visibility comes from glints, backlight and contact shadow, never from darkening the
albedo. The Fable style pass may tune hex values within the hue family, lighting and tone mapping in
`data/palette.js` / `data/style.js`, but may not change any geometry, size, count or depth.

### 7.6 Determinism and honesty of time
Real-time clocks are shown in real units; no scenario compresses a biological sequence out of order;
overlapping phases overlap; reversal orders (psoriasis clearing, scar maturation) follow §4. Same input,
same picture.

---

## Appendix A: Sources (`src/data/sources.js`, verbatim)

Only what the research reports cite. Text in parentheses is a topic note for the references panel, not
the paper's title. `verified`: web = confirmed in a fact-check log by search; knowledge =
checked from knowledge in a fact-check log; textbook; unverified. Where a report gave no journal, none is
given here. Do not add titles or page numbers that are not listed.

Textbooks and standards

| id | cite | kind | verified |
|---|---|---|---|
| elsevierapm | Elsevier. Complete Anatomy. Arrector Muscle of Hair. (muscle attachments and goosebumps) | reference | web |
| bolognia | Bolognia JL, Schaffer JV, Cerroni L. Dermatology, 4th ed. | textbook | textbook |
| fitzpatrick9 | Kang S et al. Fitzpatrick's Dermatology, 9th ed. | textbook | textbook |
| weedon | Weedon's Skin Pathology, 5th ed. | textbook | textbook |
| mckee | McKee's Pathology of the Skin, 5th ed. | textbook | textbook |
| ross | Ross MH, Pawlina W. Histology: A Text and Atlas. | textbook | textbook |
| montagna1974 | Montagna W, Parakkal PF. The Structure and Function of Skin, 3rd ed. 1974. | textbook | textbook |
| robbins | Robbins & Cotran Pathologic Basis of Disease, ch. 3 (tissue repair). | textbook | textbook |
| gray42 | Gray's Anatomy, 42nd ed. | textbook | textbook |
| robbinsHair | Robbins CR. Chemical and Physical Behavior of Human Hair. | textbook | textbook |
| eliasFeingold2006 | Elias, Feingold. Skin Barrier. 2006. | textbook | textbook |
| lewis1927 | Lewis 1927. The Blood Vessels of the Human Skin and Their Responses. | book | knowledge |
| darwin1871 | Darwin 1871. The Descent of Man. | book | knowledge |
| who2002 | WHO/WMO. 2002. Global Solar UV Index. | standard | knowledge |
| cie | CIE standard erythema dose (SED = 100 J/m^2 erythemally weighted). | standard | knowledge |
| iso24444 | ISO 24444 in-vivo SPF test (2 mg/cm^2). | standard | knowledge |
| usp | United States Pharmacopeia suture size classes. | standard | knowledge |
| lauria2010 | Lauria et al. 2010. EFNS/PNS guideline on skin biopsy in peripheral neuropathy. | guideline | knowledge |
| zuberbier2022 | Zuberbier et al. 2022. EAACI/GA2LEN/EuroGuiDerm/APAAACI urticaria guideline. | guideline | knowledge |
| fernandez2012 | Fernandez, Griffiths. 2012. Cochrane review: water for wound cleansing. | review | knowledge |

Skin structure and thickness

| id | cite | verified |
|---|---|---|
| sandby2003 | Sandby-Møller, Poulsen, Wulf. 2003. Acta Derm Venereol 83:410-413. | web |
| lintzeri2022 | Lintzeri et al. 2022. J Eur Acad Dermatol Venereol 36:1191. | web |
| yaxian1999 | Ya-Xian, Suetake, Tagami. 1999. Arch Dermatol Res 291:555. | web |
| egawa2007 | Egawa et al. 2007. Acta Derm Venereol. (volar forearm, confocal Raman) | knowledge |
| caspers2001 | Caspers et al. 2001. (in-vivo confocal Raman, SC water profile) | knowledge |
| seidenari1994 | Seidenari et al. 1994. (20 MHz ultrasound, skin thickness) | knowledge |
| derigal1989 | de Rigal et al. 1989. (ultrasound skin thickness and ageing) | knowledge |
| gniadecka1998 | Gniadecka, Jemec. 1998. (ultrasound, subepidermal low-echogenic band) | knowledge |
| stecco2008 | Stecco et al. 2008. (deep fascia of the limbs) | knowledge |
| stecco2016 | Stecco. 2016. (functional atlas of fascial anatomy; SAT/DAT) | knowledge |
| nakajima2004 | Nakajima et al. 2004. (retinacula cutis) | knowledge |
| huzaira2001 | Huzaira et al. 2001. (reflectance confocal microscopy of normal skin) | knowledge |
| sauermann2002 | Sauermann et al. 2002. Skin Res Technol. | knowledge |
| lavker1979 | Lavker. 1979. (ageing epidermis, DEJ flattening) | knowledge |
| borges1984 | Borges AF. 1984. Plast Reconstr Surg. (relaxed skin tension lines and incision orientation) | web |
| ridge1966 | Ridge, Wright. 1966. (skin anisotropy) | knowledge |
| bouwstra1991 | Bouwstra et al. 1991. (SC lipid lamellar phases) | knowledge |
| bouwstra2003 | Bouwstra et al. 2003. (SC structure, swelling) | knowledge |
| elias1983 | Elias. 1983. J Invest Dermatol. (brick-and-mortar) | knowledge |
| elias1991 | Elias, Menon. 1991. (lamellar bodies) | knowledge |
| yokouchi2016 | Yokouchi et al. 2016. eLife. (SG cell shape, SG1-3) | knowledge |
| kubo2009 | Kubo et al. 2009. J Exp Med. (LC dendrites through tight junctions) | knowledge |
| furuse2002 | Furuse et al. 2002. (claudin-1, epidermal tight junctions) | knowledge |
| garrod2008 | Garrod, Chidgey. 2008. (desmosomes) | knowledge |
| borradori1999 | Borradori, Sonnenberg. 1999. (hemidesmosomes) | knowledge |
| keene1987 | Keene et al. 1987. (anchoring fibrils) | knowledge |
| plewig1970 | Plewig, Marples. 1970. (corneocyte area) | knowledge |
| haftek2001 | Haftek et al. 2001. (corneodesmosomes) | knowledge |
| milstone2004 | Milstone. 2004. J Dermatol Sci. (desquamation) | knowledge |
| baker1967 | Baker, Kligman. 1967. (SC transit, dansyl chloride) | knowledge |
| hoath2003 | Hoath, Leahy. 2003. (epidermal turnover review) | knowledge |
| weinstein1965 | Weinstein, Van Scott. 1965. J Invest Dermatol. | knowledge |
| weinstein1984 | Weinstein, McCullough, Ross. 1984. J Invest Dermatol. | web |
| bergstresser1978 | Bergstresser et al. 1978. (epidermal proliferative units) | knowledge |
| jones1993 | Jones, Watt. 1993. (beta1-integrin-bright epidermal stem cells) | knowledge |
| bauer2001 | Bauer et al. 2001. J Invest Dermatol 116:313. (stereology, breast skin) | web |
| clark2006 | Clark et al. 2006. J Immunol 176:4431. | web |
| fitzpatrick1963 | Fitzpatrick, Breathnach. 1963. (epidermal melanin unit) | knowledge |
| szabo1969 | Szabó et al. 1969. (melanocytes and melanosomes across ethnic groups) | knowledge |
| gilchrest1979 | Gilchrest et al. 1979. (melanocyte density, sun exposure and age) | knowledge |
| thong2003 | Thong et al. 2003. Br J Dermatol. (melanosome size and skin colour) | knowledge |
| liu2005 | Liu Y et al. 2005. Pigment Cell Res. (melanosome morphology) | knowledge |
| jacques1998 | Jacques. 1998. Skin optics (Oregon Medical Laser Center notes). | knowledge |
| driskell2015 | Driskell, Watt. 2015. (papillary vs reticular fibroblast lineages) | knowledge |
| mikhail1964 | Mikhail, Miller-Milinska. 1964. J Invest Dermatol. (mast cell density) | knowledge |
| zaba2007 | Zaba et al. 2007. J Clin Invest. (dermal dendritic cells) | knowledge |
| uitto1979 | Uitto. 1979. (elastic fibres) | knowledge |
| cottapereira1976 | Cotta-Pereira et al. 1976. (oxytalan, elaunin, elastic fibres) | knowledge |
| ueda2019 | Ueda M, Saito S, Murata T et al. 2019. Sci Rep 9:10644. (collagen and elastic fibre orientation in stretched human thigh skin) | web |
| koehler2011 | Koehler MJ et al. 2011. Skin Res Technol 17:479–486. (human keratinocyte morphology by multiphoton imaging) | web |
| lboukili2023 | Lboukili I et al. 2023. Skin Res Technol 29:e13343. (epidermal cell shape and size by reflectance confocal microscopy) | web |
| meigel1977 | Meigel et al. 1977. (collagen III immunolocalisation) | knowledge |
| laforest2015 | Laforest et al. 2015. Crit Rev Clin Lab Sci. (adipocyte size) | knowledge |
| grice2009 | Grice et al. 2009. Science. (skin microbiome; volar forearm dry site) | knowledge |
| lambers2006 | Lambers et al. 2006. Int J Cosmet Sci. (skin surface pH) | knowledge |
| pinnagoda1990 | Pinnagoda et al. 1990. (TEWL measurement guidelines) | knowledge |
| rawlings2004 | Rawlings, Harding. 2004. Dermatol Ther. (moisturisation and NMF) | web |

Vessels, nerves, receptors, adnexa, hair

| id | cite | verified |
|---|---|---|
| braverman1997 | Braverman. 1997. Microcirculation. (cutaneous microcirculation) | knowledge |
| braverman2000 | Braverman. 2000. (cutaneous microvasculature) | knowledge |
| skobe2000 | Skobe, Detmar. 2000. (cutaneous lymphatics) | knowledge |
| kennedy1999 | Kennedy, Nolano, Wendelschafer-Crabb et al. 1999. Muscle Nerve 22:360. | web |
| watkins2021 | Watkins et al. 2021. J Neurophysiol 125:232. (CT afferents in glabrous skin) | web |
| vallbo1984 | Vallbo, Johansson. 1984. (human mechanoreceptor units) | knowledge |
| vallbo1999 | Vallbo et al. 1999. (C-tactile afferents) | knowledge |
| olausson2002 | Olausson et al. 2002. (CT afferents, pleasant touch) | knowledge |
| loken2009 | Löken et al. 2009. (CT afferents, forearm microneurography) | knowledge |
| li2011 | Li L et al. 2011. Cell 147:1615. (LTMR lanceolate endings; mouse) | knowledge |
| abraira2013 | Abraira, Ginty. 2013. (sensory neurons of touch) | knowledge |
| zimmerman2014 | Zimmerman A et al. 2014. Science. (gentle touch receptors) | knowledge |
| reinisch2005 | Reinisch, Tschachler. 2005. (human touch domes) | knowledge |
| moll2005 | Moll et al. 2005. (human Merkel cells) | knowledge |
| pare2001 | Paré et al. 2001. J Neurosci. (Meissner corpuscle) | unverified (year) |
| pare2003 | Paré et al. 2003. (Ruffini endings scarce in human glabrous skin) | knowledge |
| taylor2013 | Taylor NAS, Machado-Moreira CA. 2013. Extreme Physiol Med. (regional sweat gland density) | web |
| sato1989 | Sato et al. 1989. (eccrine gland structure and function) | knowledge |
| rittie2013 | Rittié et al. 2013. (eccrine glands in human re-epithelialisation) | web |
| otberg2004 | Otberg N et al. 2004. J Invest Dermatol 122:14-19. | web (secondary) |
| jonsson2017 | Jönsson EH et al. 2017. Sci Rep 7. doi 10.1038/s41598-017-02308-9 | knowledge |
| seago1985 | Seago SV, Ebling FJ. 1985. Br J Dermatol 113:9-16. | web |
| saitoh1970 | Saitoh M, Uzuka M, Sakamoto M. 1970. J Invest Dermatol 54:65-81. | web |
| vogt2008 | Vogt A et al. 2008. Biology of the hair follicle, in Hair Growth and Disorders. | knowledge |
| cotsarelis1990 | Cotsarelis G et al. 1990. Cell 61:1329. | knowledge |
| ezure2022 | Ezure T, Amano S, Matsuzaki K. 2022. Quantitative characterization of 3D structure of vellus hair arrector pili muscles by micro CT. Skin Res Technol 28:689–694. (abdominal skin) | web |
| fujiwara2011 | Fujiwara H et al. 2011. Cell 144:577. | knowledge |
| elliott1999 | Elliott K et al. 1999. J Invest Dermatol. (dermal papilla size vs hair) | knowledge |
| ito2005 | Ito M et al. 2005. Nat Med 11:1351. (bulge cells in wound healing; mouse) | knowledge |
| itowakamatsu2011 | Ito S, Wakamatsu K. 2011. Pigment Cell Melanoma Res. | knowledge |
| valverde1995 | Valverde P et al. 1995. Nat Genet. (MC1R) | knowledge |
| sturm2009 | Sturm RA. 2009. Hum Mol Genet. | knowledge |
| chardon1991 | Chardon A et al. 1991. Int J Cosmet Sci. (ITA) | knowledge |
| delbino2013 | Del Bino S, Bernerd F. 2013. Br J Dermatol. | knowledge |
| headington1984 | Headington JT. 1984. Arch Dermatol. (follicular units, scalp) | knowledge |
| downing1969 | Downing DT et al. 1969. J Invest Dermatol. (surface lipids) | knowledge |

Skin care, UV

| id | cite | verified |
|---|---|---|
| ananthapadmanabhan2004 | Ananthapadmanabhan et al. 2004. (cleanser-skin interactions) | web |
| hachem2003 | Hachem et al. 2003. (pH and barrier) | knowledge |
| warner2003 | Warner et al. 2003. (water-induced SC disruption) | knowledge |
| menon1992 | Menon et al. 1992. (lamellar body secretion after barrier insult) | knowledge |
| ghadially1992 | Ghadially et al. 1992. (petrolatum and barrier recovery) | knowledge |
| ghadially1995 | Ghadially et al. 1995. (barrier recovery, ageing) | knowledge |
| man1993 | Man et al. 1993. (physiological lipid mixtures) | knowledge |
| fluhr1999 | Fluhr et al. 1999. (glycerol) | knowledge |
| heinrich2003 | Heinrich et al. 2003. (Corneometer norms) | knowledge |
| korting1987 | Korting et al. 1987. (soap and surface pH, adult forearm/forehead) | knowledge |
| tupker1997 | Tupker et al. 1997. (ESCD SLS irritation guideline) | knowledge |
| anderson1981 | Anderson, Parrish. 1981. J Invest Dermatol. (optics of human skin) | knowledge |
| bruls1984 | Bruls et al. 1984. (epidermal UV transmission) | knowledge |
| meinhardt2008 | Meinhardt et al. 2008. (UV transmission of epidermis) | knowledge |
| mouret2006 | Mouret et al. 2006. (CPD in human skin) | web |
| bykov1999 | Bykov et al. 1999. (in-vivo repair of CPD and 6-4PP) | knowledge |
| premi2015 | Premi et al. 2015. (dark CPDs, chemiexcitation) | knowledge |
| schreier2007 | Schreier et al. 2007. Science. (picosecond CPD formation) | knowledge |
| cui2007 | Cui et al. 2007. Cell. (p53-POMC tanning) | knowledge |
| sheehan1998 | Sheehan et al. 1998. J Invest Dermatol. (tan protection) | knowledge |
| harrison2002 | Harrison, Young. 2002. (MED and skin type) | knowledge |
| faurschou2007 | Faurschou, Wulf. 2007. Br J Dermatol 156:716. | web |
| bechthomsen1992 | Bech-Thomsen, Wulf. 1992. (sunscreen use amount) | knowledge |
| autier2001 | Autier et al. 2001. (sunscreen use amount) | knowledge |
| cole2016 | Cole et al. 2016. (ZnO/TiO2 absorb ~95 %) | knowledge |
| matta2019 | Matta et al. 2019/2020. JAMA. (systemic absorption of filters) | knowledge |
| green1999 | Green et al. 1999. Lancet. (Nambour trial, SCC) | knowledge |
| green2011 | Green et al. 2011. J Clin Oncol 29:257. (melanoma) | web |
| hughes2013 | Hughes et al. 2013. (sunscreen and photoageing) | web |
| kang1995 | Kang et al. 1995. (retinol vs retinoic acid) | knowledge |
| weiss1988 | Weiss et al. 1988. (topical tretinoin photoageing) | knowledge |
| griffiths1993 | Griffiths et al. 1993. N Engl J Med. (collagen I formation +80 %) | web |
| kafi2007 | Kafi et al. 2007. (retinol 0.4 %, upper inner arm) | knowledge |
| fisher1996 | Fisher et al. 1996. Nature. (UV, MMPs, retinoic acid) | knowledge |
| fisher1997 | Fisher et al. 1997. N Engl J Med. (photoageing pathophysiology) | web |
| varani2006 | Varani et al. 2006. (fibroblast collapse in aged skin) | knowledge |
| ditre1996 | Ditre et al. 1996. (alpha-hydroxy acids) | knowledge |
| kaidbey2003 | Kaidbey et al. 2003. (glycolic acid and UV sensitivity) | knowledge |
| lin2003 | Lin et al. 2003. J Am Acad Dermatol. (vitamins C + E; pig skin) | knowledge |
| lin2005 | Lin et al. 2005. J Invest Dermatol. (C + E + ferulic; pig skin) | knowledge |
| stucker2002 | Stücker et al. 2002. J Physiol 538:985. (atmospheric O2 supply) | knowledge |
| trotter1928 | Trotter. 1928. (shaving does not change hair) | knowledge |
| lynfield1970 | Lynfield, MacWilliams. 1970. (shaving and hair growth) | knowledge |

Diseases

| id | cite | verified |
|---|---|---|
| palmer2006 | Palmer et al. 2006. Nat Genet. (filaggrin) | knowledge |
| totte2016 | Totté et al. 2016. Br J Dermatol 175:687-695. | web |
| leyden1974 | Leyden, Marples, Kligman. 1974. Br J Dermatol. | knowledge |
| lowes2007 | Lowes, Bowcock, Krueger. 2007. Nature. (psoriasis) | web |
| man2023 | Man AM et al. 2023. Int J Mol Sci 24:16095. (psoriatic inflammation and plaque histology) | web |
| emanuel2013 | Emanuel P, Cheng H. 2013. DermNet. (eczema pathology, spongiosis and inflammatory infiltrates) | web |
| virgens2022 | Virgens AR et al. 2022. Exp Dermatol 31:191–201. (perivascular immune clusters in allergic contact dermatitis) | web |
| miro2012 | Montalván Miró E, Sánchez NP. 2012. Cutaneous Manifestations of Infectious Diseases. (folliculitis histology) | web |
| criscione2009 | Criscione et al. 2009. Cancer. (AK progression) | knowledge |
| werner2013 | Werner et al. 2013. Br J Dermatol. (AK regression) | knowledge |
| brantsch2008 | Brantsch et al. 2008. Lancet Oncol. (SCC thickness and metastasis) | knowledge |
| schmults2013 | Schmults et al. 2013. (SCC outcomes) | knowledge |
| gershenwald2017 | Gershenwald et al. 2017. CA Cancer J Clin. (AJCC 8th melanoma) | web |
| pampena2017 | Pampena et al. 2017. J Am Acad Dermatol. (naevus-associated melanoma) | knowledge |
| tsao2003 | Tsao et al. 2003. Arch Dermatol. (naevus transformation risk) | knowledge |
| abbasi2004 | Abbasi et al. 2004. JAMA. (ABCDE) | knowledge |
| thompson1993 | Thompson, Jolley, Marks. 1993. N Engl J Med. (sunscreen and AK) | knowledge |
| darlington2003 | Darlington et al. 2003. Arch Dermatol. (Nambour AK) | knowledge |
| majno1961 | Majno, Palade. 1961. J Biophys Biochem Cytol. (endothelial gaps) | knowledge |

Wounds

| id | cite | verified |
|---|---|---|
| singer1999 | Singer, Clark. 1999. N Engl J Med. (cutaneous wound healing) | knowledge |
| gurtner2008 | Gurtner et al. 2008. Nature. (wound repair and regeneration) | knowledge |
| martin1997 | Martin. 1997. Science. (wound healing) | knowledge |
| winter1962 | Winter. 1962. Nature. (moist healing, pig) | web |
| hinman1963 | Hinman, Maibach. 1963. Nature. (moist healing, human) | knowledge |
| field1994 | Field, Kerstein. 1994. (moist wound healing) | knowledge |
| robson1973 | Robson et al. 1973. (10^5 organisms/g) | knowledge |
| levenson1965 | Levenson et al. 1965. (wound tensile strength; rat) | knowledge |
| hinz2007 | Hinz. 2007. (myofibroblasts) | knowledge |
| weisel2005 | Weisel JW. 2005. Adv Protein Chem 70:247–299. (fibrin fibres and branched networks) | web |
| schubert1989 | Schubert C et al. 1989. Arch Dermatol Res 281:475–481. (neutrophil passage through venules in inflamed human skin) | web |
| wester1979 | Wester J et al. 1979. Lab Invest 41:182–192. (microscopy of early hemostatic plugs in human skin wounds) | web |
| cines2014 | Cines DB et al. 2014. Blood 123:1596–1603. (fibrin and red cell packing in contracted clots) | web |
| odland1968 | Odland, Ross. 1968. (human wound repair, epidermal regeneration) | web |
| smack1996 | Smack et al. 1996. JAMA. (petrolatum vs antibiotic ointment) | knowledge |
| chadwick2012 | Chadwick et al. 2012. (scar pigmentation) | knowledge |
| ogawa2017 | Ogawa. 2017. (keloid and hypertrophic scars) | knowledge |
| mustoe2002 | Mustoe et al. 2002. (scar management guideline) | knowledge |

---

*End of SPEC v1.0. Changes only via `research/SPEC-ERRATA.md` (lead).*

## Medical review log

Review 2026-12-21 by the dermatopathology / medical-education reviewer, against the seven research reports. The
§2 constants table was cross-checked against the fact-checked report values. No constant needed changing: layer
depths, densities, cell sizes, repair timings, UV photochemistry half-lives and the dose arithmetic (UVI 7 x 60
min = 6.3 SED) all match. The edits below fix captions, storyboard steps and engine notes that were wrong or
taught the wrong lesson. Each edit is minimal and in place.

| # | Where | Problem | Fix |
|---|---|---|---|
| 1 | §4.0 tour stop 4 | "Only five of thirty follicles are growing" ignored the 3 anagen vellus follicles (8/30 in anagen). | Caption: eight of thirty growing; the five terminal ones reach the fat border. |
| 2 | §3.3 `langerhans` | The label said Langerhans cells carry the invaders themselves to lymph nodes. They carry processed antigen. | "carries their fragments". |
| 3 | §3.3 `desmosome` | "Spines are shrinkage artefact" can be misread as "spines are not real". The spines are real desmosomes, pulled out when cells shrink. | Reworded. |
| 4 | §3.4 `sunscreen-film` | "Thinner than the stratum corneum" was false for the label dose: 20 um wet film vs 18 um SC. | Wet film at the label dose is about SC thickness; the dried film is thinner. |
| 5 | §4.1.4 no-reapply +24 h | Z1 received about 0.47 MED (105 min at 1/30 plus 60 min at 1/6, x 2.1 MED/h). That is sub-erythemal, but the table gave it visible erythema 0.15. | Z1 erythema 0, CPD shown (damage without a burn). Z2 is about 1.4 MED, so its pink stays. |
| 6 | §4.1.6 caption | "Each burn switches on collagen-cutting enzymes" taught the wrong lesson. MMPs are induced by sub-erythemal doses, about 0.1 MED (Fisher 1996/1997). | "Even sun that never burns ...". Elastosis location corrected to the upper dermis (papillary + upper reticular) below the grenz zone, not "upper-mid reticular". |
| 7 | §4.2.1 week 8 | "Loops 25 um below the surface": with SC 60 um and suprapapillary plate 25 um, the loop apex is about 85 um below the scale surface. 25 um is the suprapapillary plate. | Reworded. |
| 8 | §4.2.1 variant | The biologic started at week 12, inside the weeks 8-14 "race" segment, but treatment effects first appear at week 14. | Stated that the race segment holds the untreated plaque. |
| 9 | §4.2.2 chronic branch | A single poison-ivy contact does not become chronic lichenification. That needs repeated re-exposure plus scratching. | Branch definition and info-card rule. |
| 10 | §4.2.2 day 5, §2.11 `serousCrust` | "Honey-yellow crust" is the classic sign of impetiginisation, not of uncomplicated eczema. | Yellowish serous crust. The caveat now explains honey crust. A stray reference to a non-existent "atopic branch" was replaced. |
| 11 | §4.2.4 48 h caption | "Thousands of neutrophils" contradicted the caveat and diseases §5 (about 10^5-10^6 in a 1.5 mm pustule). | "Hundreds of thousands". |
| 12 | §4.2.5 invasive SCC | It was unclear what `depthMm` 2.5 is measured from, given exoUm 1500. | Measured from the granular layer of the adjacent normal epidermis (Brantsch 2008). Deepest cell at 2.52 mm, in SAT. |
| 13 | §4.2.6 month 12 | "A few cells in papillary dermis" at Breslow 0.6 mm: the papillary dermis ends at 0.225 mm here, so 0.618 mm is the upper reticular dermis. | Corrected. |
| 14 | §4.2.6 month 24 | "1.5 mm ... reaches the fat" with exoUm 600 was wrong. Breslow is measured from the granular layer *over* the lesion, so the deepest cell was only about 0.92 mm below the skin plane, in mid-dermis. | exoUm 200 (deepest cell 1.318 mm > 1.275 mm, so it touches fat). Caption adds T2a. Engine depth rule added to the caveats. |
| 15 | §4.3.1 24 h and 28 d | With the basal layer intact, the epidermis rebuilds from below rather than by an edge-migration front. "The basal layer survived, so no scar forms" gave the wrong reason: scarring depends on dermal injury. | Cell text and both captions reworded. |
| 16 | §4.3.2 0 s | A 0.35 mm incision also cuts the superficial vascular plexus (0.24 mm), but the storyboard implied only loops were cut. | Added to the cell text and caption. Added a note explaining why F01 still grows hair (split lengthwise above the bulb, not transected below the bulge). |
| 17 | §4.3.3 5 s and WP8 acceptance | The cutaneous vein (2.6 mm, crossing the block) is severed whenever it crosses the path, and the 4.0 mm floor lies just below the superficial fascia (3.975 mm), in DAT. | Conditional venous ooze added. Acceptance wording corrected. |

Checked and confirmed (no change): tissue thicknesses and boundary depths; papilla/loop geometry; follicle phase
counts and depths; eccrine density; absence of Meissner, Krause, apocrine, glomus and panniculus; the RSTL
direction (Borges, transverse on the forearm) and gape logic; MED and dose maths; the 6-4PP and CPD decay values
at each sunburn keyframe (0.17 at 3 h, 0.94 / 0.57 at 3 h / 24 h); erythema and tan timing; the sunscreen linear
SPF caveat; tensile strength 5/20/70/78 % (wounds fact-check); the Lewis triple response timings; moist vs dry
re-epithelialisation arithmetic in `cut-care-compare` (2 mm half-width / 0.5 vs 0.25 mm/d = 4 vs 8 d); AJCC 8th T
thresholds; AK progression of about 0.6 %/lesion/year; psoriasis transit vs cycle time; spongiotic vesicles
intraepidermal; cryotherapy split at the DEJ; the tinea "sandwich", with hyphae confined to the SC.

Open items (low confidence, left as is but flagged): `apmLengthMm` 0.6 mm gives a very shallow (~16 deg) muscle
and needs re-checking against follicle sections; `basalDensityPerMm2` 10,000 is at the low end for a 9 um basal
cell width (hexagonal packing gives about 14,000 /mm^2 of flat DEJ); `tanPeakDays` 8 sits inside 7-10 d, but
some sources give up to 3 weeks.

## Engineering review log

Reviewer: principal graphics engineer, 2026-12-21. Scope: §5 and §6 only (plus the §2/§4 statements they
depend on). No medical value, count, depth, colour, caption or citation was changed. Every change below is
already applied in place in §5/§6; this log is the index.

| # | Where | Problem found | Fix applied |
|---|---|---|---|
| E1 | §5 intro | Several r160 API assumptions unstated; risk of engineers reaching for r163+ APIs. | Verified against installed 0.160.1; added an allowed / not-available API list (no `readRenderTargetPixelsAsync`, no `shadow.intensity`, `updateRange` deprecated -> `addUpdateRange`, no reversed depth, no BatchedMesh). |
| E2 | §5.1 | Scenario index imports 17 modules owned by 4 other WPs; builders imported by `main.js` before they exist; no way to start in parallel without editing others' files. | Lead scaffold commit with stubs for every file, then strict ownership. New WP1 files: `pack.js`, `tissue.js`, `headless.js`, `context.js`, `pick.js`, `glsl/uniforms.glsl.js`, `glsl/tissue.glsl.js`. Import rules for Node-runnable modules; GLSL name prefixes (`sd_`/`sda_`/`sdp_`/`sdm_`); single uniform-declaration chunk; include order. `style.js` hand-over to the Fable pass made explicit. |
| E3 | §5.1 / WP2 / WP3 | Goosebump papule and pustule dome claimed by both WP2 (surface) and WP3 (`hair-state.js`). | Surface bumps computed once in WP1 `follicleBumps` (JS + GLSL), drawn by WP2, consistent with WP3's follicle rotation. |
| E4 | §5.2 | MSAA must be chosen at context creation but the tier was detected from the renderer it configures. `compileAsync` skips invisible LOD meshes, so the first zoom would stall on compiles. Builder entry points named inconsistently (`init`/`buildX`/`update`). | Probe-context tier detection; warm-up compile with all variants visible; exact entry points in new §5.17. |
| E5 | §5.3 | Parity sample count contradicted (10,000 vs 256); `sat(h)`, `dat(h)` undefined; `reteElongation` and `depthLoss` referenced but not fields; `profile(zone)` double-applied; `granularLayers` both a field and derived; slider moved deep structures into the wrong layer. | 10,000 Node invariants + 256 GLSL points; `Math.imul` rule; SAT/DAT split rule (engineering default, errata-able); `remapDepth`; elongation folded into `halfAmpUm`; cavity depth fixed and dry loss made a fill class; gape sampled on the path; `wound.contraction` applied; `woundFill` contract made a per-point enum (JS and GLSL previously returned different shapes: object vs `vec4`); islands via `wound.islandMm`. |
| E6 | §5.4 | Ambiguous fields (`sc.thicknessUm` vs `layers` vs `swelling`, `film.wet` boolean vs fraction, `pigment.spots` shape, `hair.cutAtMm`, `follicle.*` vs follicles mask, tumour centre, gape unit); `props` could hold three.js objects and break the stable hash; scenarios had no way to request glass (tour) or the RSTL overlay; `finalizeState` both "pure" and diffing the previous state, and sorted zones although the lerp is order-dependent. | Semantics table; `overrides`, `overlays`, `hair.apmAmbient`, `wound.islandMm`; JSON-only `props`; `FIELDS` table with ranges and consumers checked by parity; pure finalize + separate `diffState`; zones keep authored order. |
| E7 | §5.4 packing | 10 vec4/zone uniforms omitted fields the shaders need (melanin, pallor, vesicles, tumour radius, ...) and expanding them as uniforms would approach the 224-vec4 WebGL2 floor on mobile; `follicles` masks could not be packed; enum slots would be lerped. | `uStateTex` RGBA32F 24 x 6 DataTexture (20 field texels per zone + masks + wound + spots + settings), `uLayoutTex` for orifices/pores/axes, `PACK` table generating both JS packer and GLSL accessors, enum switching, zero-alloc `sampleZonesPacked`. |
| E8 | §5.6 | Instance budget unrealistic: R = 0.6 H at H = 0.9 mm wants ~135 k instances against caps of 1.5 k / 6 k / 20 k; per-brick InstancedMeshes would blow the draw-call budget; bricks keyed on "fields at centre" would regenerate every frame during playback and step at zone edges; LOD toggled via `visible` leaks between the main view and the magnifier; `onBeforeCompile` helpers share programs by source text. | Cap-limited admission (instances and triangles), per-kind pools with slot blocks and `addUpdateRange`, tissue-coordinate instances mapped in the vertex shader (continuous changes cost nothing; regenerate only on a discrete key), per-viewport bands via `camera.layers` + uniforms, tier-0 low-poly geometry, `customProgramCacheKey` rule, depth-binned capsule grid with analytic capillary loops, pins redefined. |
| E9 | §5.7 depth | `near = 0.2 d` clips the block face (a hole into the interior) whenever the target is deep and the camera close to a face; `far = d + 60` wasted precision; coplanar section faces vs clipped interiors could z-fight; the magnifier camera had no near/far rule. | `near = clamp(min(0.2 d, 0.5 dBlock), 0.001, 2)`, `far = d + 25`, per camera; worst-case depth steps tabulated (<= 6 um at 10 mm in the grazing case); polygonOffset on faces/cap; films as clearcoat at macro. Float32 positions confirmed sufficient (1 nm ulp at 8 mm). |
| E10 | §5.7 surface | CPU 256^2 surface (39 um spacing) cannot show furrows at Epidermis/Cell zoom and leaves gaps against the analytically exact faces; GPU displacement would then break three's `Raycaster`. | GPU-displaced base grid + detail patch near the target; faces extend to z = +2 and discard above `zTop`; analytic picking with provider registry (`pick.js`). |
| E11 | §5.7 clipping | Changing the clipping-plane array length (microtome on/off) recompiles every program; shared side planes would clip the hair overhang §1.1 says must not be clipped; shadows "only at H > 0.5" means runtime `castShadow` toggles (recompiles). | Fixed 6-plane shared array; hair self-clips in its shader; shadows fixed per session; governor never changes MSAA/shadows/variants; WP1 acceptance 7 asserts no recompiles after warm-up. |
| E12 | §5.10 | `update(state, sec, ctx, variants)` + "pose props inside update" made update impure and impossible to run in the Node checks WP6-8 depend on; "scrubbing never flies" contradicted the tour's "scrubbing backward flies back"; tour stop 6 looped on wall time inside state; no playback owner or speed; clocks could not start at non-zero times; invalid variant combinations unspecified; variant switch "same t" ambiguous. | `update(state, sec, env, variants)` pure + browser-only `pose`; `createEngine` / `evaluate` headless; stops-clock camera as a pure function of sec; `hair.apmAmbient` for wall-time loops; engine-owned playback with `playSeconds`; `s0Sec`; `when` on variants; same normalised t; exit leak assertion. |
| E13 | §5.11 | UI could not learn the current time during play or when the scenario/variants changed; `label:select` had two emitters with different meaning; `truescale:notice {active}` let one emitter cancel another; `dirty` shape undefined; magnifier rect read from DOM per frame. | Added `scenario:changed`, `time:changed`, `pick`, `magnifier:rect`, `gl:lost/restored`; defined `dirty`; `truescale:notice {source, ...}`; `view:changed` carries the viewport. |
| E14 | §5.12 / §5.19 | No auto-camera control although rule 4 references it; no context-loss UI; no tap equivalents for double-click, hover tooltips or scale-bar ghosts; overlay could steal gestures; resize only on `window.resize`. | `#toggle-autocam`, `#gl-lost`; ResizeObserver; new §5.19 mobile/touch rules (tap = pick, double-tap = fly-to, no long-press, pointer-events, bottom sheet, safe areas, DPR cap) and a `--touch` smoke run. |
| E15 | §5.15 | Screenshot determinism depended on wall-clock fades and the brick queue; full smoke matrix too slow for per-WP use; `package.json` lacks the thumbnail hint the SPEC requires. | `__skin.idle()`, `pick()`, draw-call accounting across both passes; `--only`/`--quick`/`--touch`; package.json item flagged to the lead. |
| E16 | §5.16 / §5.17 / §5.18 | `ctx` was never defined although every package depends on its members; GLSL function signatures for WP4 chunks and WP1 twins were incomplete or mismatched (`sd_woundFill` returning `vec4`, `sd_layers(vec2)` without fields); no integration/merge protocol. | Full `ctx` shape (browser and headless); module export table with exact GLSL signatures; integration protocol (scaffold, contract changes via lead only, Node checks first, merge order, per-merge checks). |
| E17 | §6 | WP texts still referenced the old signatures, the "<= 4 thumbnail labels" acceptance contradicted the 5 highlights of tour stop 1, the consumer matrix left ~20 leaves with no owner, and `sc.pH/tewl` were listed as a UI consumer although gauges are scenario-written. | WP1-WP8 texts and acceptance updated to §5.16-5.19 (new acceptance items: near-plane, no recompiles, seams, brick regeneration under playback, touch, label/pin/anchor leak checks); matrix completed. |

Remaining risks (not fixable in the SPEC alone; owner in brackets):

1. **Tier-0 cost of GPU-displaced surfaces** [WP2/WP1]: the surface vertex shader now evaluates `sd_layers`
   (relief noise + 5-zone texel fetches) for ~65 k (base) + 37 k (patch) vertices. Under SwiftShader that may
   take a large share of the 400 ms Block-frame budget; fallback if measured too slow: tier 0 bakes the base
   grid on the CPU from the same JS functions on `state:changed` and keeps GPU displacement for the patch only.
2. **Section shader complexity** [WP2/WP4]: layers + 5 zones + wound + capsule bin walk + mosaic + pathology
   in one fragment shader; the 5 s tier-0 compile target is unproven. Mitigation: tier-0 `#define`s drop
   mosaic/pathology at H > 0.5 and the warm-up compiles them asynchronously.
3. **Tissue-coordinate instancing** [WP4/WP1]: mapping every cell through `sd_tissueToWorld` in the vertex
   shader must stay bit-consistent with the JS twin used for picking and anchors; parity is in `selfTest`,
   but float differences near stratum boundaries could flicker a cell between strata. Clamp `s` to
   [0.02, 0.98] inside each stratum.
4. **Brick admission at the L2 band's upper end** [WP4]: with cap-limited admission, tiers 0-1 show only a
   small populated disc at H ~ 0.5-0.9 mm; that is honest (true scale) but may look patchy. The 250 ms fade and
   the section-face mosaic hide the edge; the Fable pass should judge it.
5. **Five-zone limit** [WP6-8]: every §4 scenario fits (max seen: Z0 + 3), but any later scenario needing
   an intersection of masks (e.g. "woundBand AND x < 0") has no mask kind for it; add `{kind:'and', a, b}`
   via errata only if needed.
6. **Numbers the reviewer noticed but did not change (medical owner):** WP4 acceptance 2 (spinous ~4,000 per
   0.25 mm^2) vs the §5.6 per-brick guide (~4 x 30 = 120 per 0.01 mm^2, i.e. ~3,000 per 0.25 mm^2); the §5.6
   per-brick total "~800" vs the sum of its own items (~450 + IENF); label band `cell` going down to H = 0.004
   while the minimum reachable H is 0.0126 (harmless). The SAT/DAT split under the hypodermis slider and the
   "dry tissue loss is a fill class" interpretation (E5) should be confirmed by the medical lead.
7. **Concurrent edits**: this review was applied while a medical review was editing other sections of this
   file; §5/§6 cross-references to §2/§4 were re-checked against the file as it stood at the end of the
   review, but the lead should diff once more before freezing v1.1.
8. **`package.json`** still lacks `gallery.thumbnail` (`{"waitFor": "!#boot", "settle": 1500}`) [LEAD].
