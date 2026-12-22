# Hair and pilosebaceous unit: dorsal forearm, fair adult (Fitzpatrick II-III)

Research brief for **Skin Deep**, a Three.js model of a 1 x 1 x 1 cm block of skin from the dorsal (hair-bearing, sun-exposed) forearm. The subject has lightly tanned Caucasian skin and light strawberry-blonde arm hair.

**How to read the tables.** Each number has a range, one **model value** to build with, a confidence level and a source.
- **High** confidence: standard textbook value, found consistently across sources.
- **Medium**: well supported, but the data comes from another body site, or published studies disagree.
- **Low**: an informed estimate or extrapolation. Verify it if it matters for a lesson.

**Sources.** Textbooks cited: Bolognia *Dermatology* (4th ed.), *Fitzpatrick's Dermatology* (9th ed.), Ross & Pawlina *Histology*, Montagna & Parakkal *The Structure and Function of Skin* (1974), and Weedon's *Skin Pathology*. Primary papers are cited by first author and year.

**Verification.** One web search confirmed the scope and conclusions of Otberg 2004: seven sites, and the **forearm had the lowest values for almost every follicular parameter**. It did not return the paper's numeric tables. Forearm numbers attributed to Otberg below come from memory of that paper, so they are marked **medium**. *Fact-check update:* secondary sources confirm Otberg's forearm density (~18/cm²) and orifice diameter (~78 µm). See the fact-check log at the end.

---

## 1. Hair density and type mix

| Quantity | Range | Model value | Conf. | Source / note |
|---|---|---|---|---|
| Total follicles, forearm (all types) | 15-60 /cm² | **30 /cm²** (FACT-CHECK: changed from 20) | medium | Otberg 2004: forearm about 18/cm², lowest or near-lowest of 7 sites (value confirmed only via secondary sources; which forearm surface was sampled is **unverified**). Jönsson 2017 (*Sci Rep* 2017; cyanoacrylate stripping, 55 adults): forearm **37.4 ± 10.0 /cm², range 17-59** (forearm surface **unverified**, probably the stroked hairy/dorsal side). Szabo 1958/1967 regional counts are of the same order. 30 sits between the two studies. |
| Fraction of follicles making visible terminal or intermediate hair: adult male | 50-85 % | **~65 % (20 of 30)** | low-medium (**unverified**, no direct forearm study found) | Androgen-driven vellus→terminal conversion on the extensor forearm. Wide individual variation. |
| Same fraction: adult female | 10-50 % | ~30 % | low (**unverified**) | Same follicle count, but mostly vellus or intermediate. |
| Follicle count male vs female | ~equal per body | — | high (count) / medium (density) | The follicle number is fixed before birth. Sex changes the hair *type*, not the follicle count (Bolognia; Fitzpatrick's; chapter numbers unverified). Density per cm² is slightly **higher in women** because the same follicles cover a smaller skin area (Jönsson 2017). |

**Decision for the model:** use **an adult man, 30 follicles in the 1 cm² top face**.
- **20 fine terminal or intermediate hairs** (pale, visible).
- **10 vellus hairs** (almost invisible).
- About 70-75 % are in telogen, so most are **club hairs**; see §6.

Arm hair is mostly **single hairs, not follicular units**; see §5.

Implied spacing: about 1.8 mm between follicles (√(100 mm² / 30)). Place them semi-randomly with a minimum gap of about 0.8-1 mm. Do not use a grid.

---

## 2. Hair shaft

| Quantity | Range | Model value | Conf. | Source / note |
|---|---|---|---|---|
| Terminal arm-hair shaft diameter (fine, light) | 30-70 µm | **45 µm** | low-medium | Body terminal hair is 40-80 µm. Fair and red/blonde hair is at the thin end. Scalp hair is 60-100 µm (Bolognia). FACT-CHECK: the claim "Otberg 2004 gives about 40-50 µm for forearm" is **unverified** and removed as a source: Otberg's cyanoacrylate biopsies average all follicles including vellus, so its site means are not terminal-shaft diameters. |
| Vellus shaft diameter | < 30 µm (typically 10-30) | **20 µm** | high | The textbook definition of vellus is ≤ 30 µm wide, unmedullated, ≤ 1-2 mm long, follicle in the dermis (Vogt 2008; Bolognia). |
| Terminal hair length (uncut, forearm) | 5-25 mm | **12 mm** (mix 8-16 mm) | medium | Set by growth rate × anagen length; see §6. |
| Vellus length | 0.5-2 mm | **1.5 mm** | medium | |
| Tip | tapered over the last 1-3 mm | **tapered to < 5 µm** | high | Forearm hair is **never cut**, so it ends in a natural tapered point, not a blunt cut end. |
| Cross-section | oval, ratio 1.1-1.5 | ratio 1.25 | medium | Body hair is more oval than scalp hair. |
| Emergence angle from surface | 15-45° | **25°** | low-medium | Attribution to Montagna & Parakkal 1974 for these specific angles is **unverified**. Body hair lies close to the skin. The follicle inside the skin is usually a little steeper, about 30-45°. |
| Lay direction, dorsal forearm | — | **proximal (toward the elbow), with an ulnar component** | medium | Darwin 1871 (*Descent of Man*): human and ape forearm hair converges on the elbow. Hair-stream ("tract") maps of the dorsal forearm show proximal-ulnar slope. Note: the slant is an oblique sweep, not straight. |
| Shaft curvature | gently curved, a few degrees per mm | slight arc toward the skin | low | Long arm hairs bend back to lie nearly flat. |

### Microstructure (for the cell-scale zoom)

| Layer | Dimensions | Model value | Conf. | Source |
|---|---|---|---|---|
| Cuticle: number of cell layers | 5-10 on scalp; 2-5 on fine body hair | **3 layers** | medium | Robbins *Chemical and Physical Behavior of Human Hair* |
| Cuticle cell thickness | 0.3-0.5 µm each | 0.5 µm | high | Robbins |
| Visible scale-edge spacing along the shaft | 5-10 µm | **7 µm** | medium | SEM of human hair: imbricate pattern, free edges pointing toward the tip |
| Cuticle cell size | ~45-60 µm long, ~30 µm wide (mostly overlapped) | 50 µm | medium | Robbins |
| Cortex cells | spindle-shaped, 50-100 µm long, 3-6 µm wide | 80 × 4 µm | medium | Robbins; Ross Histology |
| Melanin granules in cortex | pheomelanosomes 0.3-0.7 µm, round; eumelanosomes ~0.9 × 0.3 µm, ellipsoidal | sparse round granules | medium | Ito & Wakamatsu 2011; Liu 2005 |
| Medulla | usually absent or fragmented when shaft < ~60 µm | **absent** (terminal hairs: optional short interrupted segments) | medium | Fine and vellus hair is unmedullated (Bolognia) |

---

## 3. Follicle geometry (anagen terminal follicle, dorsal forearm)

Reference skin thickness at this site is about **1.1-1.4 mm of epidermis plus dermis** (epidermis 50-90 µm). This matches the other research reports; reconcile values with the layers report.

| Quantity | Range | Model value | Conf. | Source / note |
|---|---|---|---|---|
| Follicle length along its axis (anagen terminal) | 1.5-3 mm | **2.3 mm** | low-medium | Scalp anagen follicles are 3-5 mm. Body follicles are shorter, scaling roughly with shaft size (Bolognia ch. 68; Montagna). |
| Follicle tilt from surface | 30-50° | **35°** | medium | |
| Vertical depth of bulb | 1.0-2.0 mm | **~1.35 mm** (2.3 × sin 35°) | medium | Sits at the **dermis / hypodermis junction**, just poking into the upper fat. Body terminal bulbs are typically deep reticular dermis to upper subcutis; scalp bulbs are deep in fat. |
| Vellus follicle length / bulb depth | 0.4-1 mm / 0.3-0.7 mm | 0.8 mm / 0.5 mm | medium | Bulb in the **upper to mid reticular dermis**, never in fat (Vogt 2008) |
| Telogen follicle length | ~1/3 of anagen | **0.6-0.8 mm** along the axis (club at or just below bulge level, ~0.3 mm deep; follicle base with secondary germ ~0.4 mm deep) | medium | Bolognia. FACT-CHECK: depths corrected from "~0.4-0.5 mm"; they must agree with the bulge at ~0.26 mm vertical and 0.7 mm × sin 35° ≈ 0.4 mm. |
| Follicle orifice diameter (infundibular opening) | 60-110 µm | **80 µm** | medium | Otberg 2004: forearm about 78 µm (confirmed via secondary sources). FACT-CHECK: the forehead (~66 µm) is smaller, so the forearm is **second-smallest**, not smallest. |
| Infundibulum length (orifice to sebaceous duct) | 150-350 µm | **250 µm** | low-medium | Lined by epidermis-like keratinizing epithelium with a granular layer |
| Isthmus (sebaceous duct to APM insertion / bulge) | 100-300 µm | **200 µm** | low | Trichilemmal keratinization (no granular layer) |
| Bulge position along follicle | 400-700 µm from the orifice | **~450 µm** (≈ 0.26 mm vertical) | low-medium | At the arrector pili insertion; the K15+/CD200+ stem-cell niche (Cotsarelis 1990; Ohyama 2006) |
| Follicle outer diameter (outer root sheath edge, mid follicle) | 100-200 µm | **140 µm** for a 45 µm shaft | low-medium | |
| Connective tissue sheath thickness | 5-20 µm | **10 µm** | medium | Includes the glassy (vitreous) membrane, 0.5-3 µm. The glassy membrane thickens and corrugates in catagen. |
| Outer root sheath thickness | 1 cell (bulb) to 5-8 cells (isthmus); 15-50 µm | **30 µm** | medium | Clear glycogen-rich cells. Thickest around the bulge. |
| Inner root sheath | 3 layers: Henle (1 cell), Huxley (1-3 cells), IRS cuticle (1 cell); total 10-20 µm | **15 µm** | high (structure) / medium (thickness) | The IRS breaks down at the isthmus, so it is **absent in the infundibulum** (Ross; Bolognia) |
| Companion layer | 1 cell, ~3-5 µm | 4 µm | medium | Between ORS and Henle |
| Bulb diameter | 120-250 µm (scalp 300-400 µm) | **170 µm** | low-medium | Scales with shaft diameter |
| Dermal papilla | ~50-100 µm wide, 80-150 µm tall, pear/onion shape | **70 × 110 µm** | low-medium | DP volume correlates with shaft size (Elliott 1999). Contains capillary loops. |
| Matrix (germinative cells around DP) | covers the lower half of the DP | high (structure) / low (kinetics) | Among the most rapidly proliferating cell populations in the body (FACT-CHECK: "highest in the body" overstated). Cell cycle reported in the order of ~1 day; the exact 18-24 h figure is **unverified**. |
| Melanogenic zone | single row of melanocytes over the upper DP (apex) | — | high | Bulb melanocytes; see §7 |

**Zones from top to bottom.** Infundibulum (surface → sebaceous duct) → isthmus (→ APM / bulge) → inferior segment (suprabulbar region + bulb).
- The inferior segment exists **only in anagen**. It regresses in catagen and is absent in telogen.
- The upper two zones are permanent.

---

## 4. Arrector pili muscle (APM) and goosebumps

| Quantity | Range | Model value | Conf. | Source / note |
|---|---|---|---|---|
| Tissue | smooth muscle bundle | — | high | |
| Length | 0.3-1.0 mm | **0.6 mm** | low-medium | Spans from the bulge to the papillary dermis |
| Thickness | 20-100 µm (often several fascicles) | **50 µm** (taper to ~20 µm at top) | low-medium | Smaller on forearm than scalp. Often splits into 2-3 strands near the top. |
| Lower attachment | the bulge, below the sebaceous gland | — | high | Anchored through nephronectin in the bulge stem-cell basement membrane (Fujiwara 2011) |
| Upper attachment | **papillary dermis just beneath the basement membrane**, via elastic fibres | — | high | The APM does **not** insert into the epidermis itself |
| Side of follicle | **obtuse-angle side** = the side toward which the shaft points (downstream / underside of the lay) | — | high | The muscle runs from the bulge obliquely up toward the surface, **downstream of the orifice** |
| Relation to sebaceous gland | the gland sits in the angle between the APM and the follicle | — | high | Contraction may help squeeze sebum out (contested; low confidence) |
| Innervation | sympathetic adrenergic (α1) fibres | — | high | Triggered by cold, fear and awe (Fitzpatrick's) |
| Goosebump (cutis anserina) papule | 0.5-1.5 mm diameter, 0.1-0.3 mm high | **1 mm wide, 0.15 mm high** | low | Skin around the orifice is pushed up. Where the APM pulls on the papillary dermis, a small dimple forms beside it. |
| Hair angle change on contraction | from ~25° to 45-70° | **25° → 60° over ~1-3 s** | low | |

**Attachment and movement.** The arrector pili runs between the papillary dermis and the connective tissue sheath around the follicle. Its contraction draws the hair upright and lifts skin around the opening ([Complete Anatomy](https://www.elsevier.com/resources/anatomy/integument/dermis/arrector-muscle-of-hair/16219)). [Ezure et al., 2022](https://pubmed.ncbi.nlm.nih.gov/35726958/) measured the three-dimensional structure of vellus hair muscles in abdominal skin. The study provides structural context only. The animation estimates how the upper follicle flexes while movement decreases with depth. Hair angles, shifts of the bulb, papule height, contraction timing and breeze amplitude have no individual forearm calibration.

---

## 5. Sebaceous gland

| Quantity | Range | Model value | Conf. | Source / note |
|---|---|---|---|---|
| Glands per follicle on forearm | 1-2 | **1** (an occasional 2nd small lobule set on the opposite side) | medium | Montagna 1974 |
| Gland density, forearm | ~20-100 /cm² (nearly all follicle-associated) | **~30 /cm²** (one per follicle; matches §1) | medium | Face and scalp have 400-900/cm². Extremities have the fewest. (Bolognia; Fitzpatrick's; chapter numbers unverified) |
| Gland size (whole) | 100-400 µm across | **220 × 140 µm** | low-medium | Small on the forearm. Face glands are often > 1 mm. |
| Lobules (acini) | 1-4 | **3** | medium | |
| Position | opens into the follicle at the infundibulum / isthmus junction, ~0.25-0.4 mm deep | duct at 250 µm along the follicle | medium | Lies on the same (obtuse) side as the APM, above it |
| Duct | short, 50-150 µm, lined by keratinizing squamous epithelium | 80 µm | low-medium | |
| Sebocytes | basal germinative cells ~10 µm; mature lipid-laden cells 20-40 µm; holocrine rupture centrally | basal 10 µm → mature 30 µm | medium | Ross Histology |
| Sebocyte transit time | 7-14 days (up to ~3 weeks) | **8 days** | medium | Downing / Plewig (Bolognia ch. 36) |
| Forearm sebum vs face | ~1/20 to 1/100 of forehead | **~1/50** | low-medium | Forehead casual sebum level (Sebumeter) is about 100-300 µg/cm². Forearm is usually < 5-10 µg/cm². |
| Sebum composition (whole skin surface lipids) | triglycerides + free fatty acids ~57 %, wax esters ~26 %, squalene ~12 %, cholesterol(-esters) ~4 % | — | high | Downing 1969 / Bolognia. Wax esters and squalene are sebum-specific. FACT-CHECK: these percentages describe **sebum-rich (e.g. forehead) surface lipid**. On the sebum-poor forearm a large share of surface lipid is **epidermal** (ceramides, cholesterol, free fatty acids), so do not present this mix as forearm surface lipid. |

**Follicular units.** On forearm skin, hairs mostly emerge **singly**. Scalp-style follicular units of 2-4 hairs sharing one sebaceous gland and APM are not the norm here. Occasional loose pairs or triplets are seen, a relic of the fetal "trio" pattern (Montagna; Headington 1984 describes units for the *scalp*). **Model:** 28 single follicles plus one loose pair (two orifices about 0.3 mm apart).

---

## 6. Hair cycle on the forearm

| Quantity | Range | Model value | Conf. | Source / note |
|---|---|---|---|---|
| % follicles in anagen (arm) | ~15-35 % | **~25 %** (≈ 7-8 of 30) | low-medium | Seago & Ebling 1985 (upper arm, male: anagen 28 d of a 108 d cycle ≈ 26 %); textbook tables give ~20 %. Saitoh 1970 measured arm hair in only 3 Japanese men. |
| % in telogen | 65-85 % | **~72 %** (≈ 21-22 of 30) | low-medium | Same sources |
| % in catagen | 1-5 % | **1 follicle (≈ 3 %)** | low (**unverified**) | FACT-CHECK: a 2-3 week catagen in a ~3.5-month cycle would predict ~10 % in catagen, inconsistent with the 1-3 % observed. Body-hair catagen is probably shorter (~1-2 weeks); unverified for the arm. |
| Anagen duration (arm) | ~3-12 weeks | **~6 weeks** (FACT-CHECK: changed from ~2 months) | medium | Seago & Ebling 1985: **upper arm 28 d (men), 22 d (women)**; thigh 54 d (men). Textbook "1.5-3 months" tables are older and less direct. Scalp anagen is 2-7 **years**. |
| Telogen duration (arm) | ~2.5-4.5 months (often quoted ~18 weeks) | **~3 months** | low-medium | Seago & Ebling 1985 upper-arm cycle of ~106-108 d leaves ~2.5-3 months for catagen + telogen. The "18 weeks" figure comes from widely copied secondary tables (unverified primary source). |
| Linear growth rate (arm) | 0.2-0.35 mm/day | **0.27 mm/day** | low-medium (**unverified** exact value) | Attributed to Saitoh 1970 (3 subjects); exact arm value not confirmed. Scalp is 0.35-0.44 mm/day. |
| Implied max hair length | rate × anagen | 0.27 × 42 d ≈ **11 mm** (range ~6-25 mm) | — | Consistent with the §2 model length of 12 mm. Long (> 15 mm) hairs need longer anagen, seen in hairier men. |
| Club hair | keratinized, unpigmented, brush-like root; anchored in a sac at bulge level; follicle about 1/3 of anagen length | club ~1.5 × shaft width, white/clear | high | Shed when a new anagen hair grows beneath it. Both can share one canal briefly. |
| Secondary germ | small cell cluster under the club | ~50 µm | medium | |

**Implication for the model:** most visible forearm hairs at any moment are **telogen club hairs** with a **short follicle about 0.6-0.8 mm long** that sits in the upper dermis. Only about 5 terminal follicles (plus 2-3 small vellus anagen follicles) reach down to the dermis-fat junction with a pigmented bulb. This is the opposite of the usual textbook picture, where every follicle is a deep anagen follicle.

---

## 7. Pigment: "light strawberry blonde"

### Biology

- **Melanin type.** Strawberry blonde means **low total melanin** with a **high pheomelanin : eumelanin ratio**.
  - Red hair: eumelanin very low, pheomelanin dominant. Hair pheo:eu ratio can exceed 1, versus around 0.05-0.3 in brown and black hair.
  - Blonde hair: both pigments low.
  - Strawberry blonde sits between the two.
  - Sources: Ito & Wakamatsu 2011 (Pigment Cell Melanoma Res); Ito 2003; Thody 1991. Confidence: high for direction, medium for exact ratios.
- **Genetics.** Most commonly due to **MC1R loss-of-function variants**, the "R alleles" R151C, R160W, D294H. People carry one or two copies.
  - These are typically paired with alleles for light pigmentation, e.g. HERC2/OCA2 and SLC45A2.
  - Low MC1R signalling (via cAMP) shifts melanocytes from eumelanin to pheomelanin synthesis.
  - MC1R variant carriers have higher UV sensitivity and melanoma risk (Valverde 1995; Sturm 2009). Confidence: high.
- **Melanosomes.** Pheomelanosomes are small, round, about 0.3-0.7 µm, with granular/fibrillar contents. Eumelanosomes are ellipsoidal and lamellar, about 0.9 × 0.3 µm (Liu 2005). Confidence: medium.
- **Where pigment lives in the follicle.** Only **anagen bulb** melanocytes over the dermal papilla apex make pigment. They transfer it to precortical cortex cells, so the cortex carries the colour and the cuticle is nearly colourless.
  - **Catagen and telogen:** melanogenesis stops, so the **club root is white and unpigmented**.
  - Melanocytes in the outer root sheath and bulge are amelanotic: they include the stem cells and do not make pigment.
- **Sun bleaching.** UV and oxidation degrade melanin (pheomelanin is especially photolabile). Distal shaft segments, the oldest, go paler and more golden. A tip can be noticeably lighter than the root; the "10-20 L* units" magnitude is **unverified**. Confidence: medium (direction), low (magnitude).

### Colour suggestions (sRGB, under D65 / daylight)

Values were converted from estimated CIELAB with the standard D65 formula. Treat them as **albedo starting points** to be tuned by eye in the final lighting. Confidence: low-medium, because measured hair L*a*b* varies widely.

| Element | Est. L*, a*, b* | Hex | Notes |
|---|---|---|---|
| Shaft, mid-length (diffuse albedo) | 66, 11, 28 | **#C4986F** | Warm apricot-gold |
| Shaft near root / in shadow | 58, 13, 26 | **#AF825F** | Slightly redder and darker |
| Sun-bleached distal 1/3 and tip | 76, 7, 24 | **#D8B690** | Pale champagne. Taper the alpha too. |
| Specular / sunlit glint | — | **#F3DDBA** to **#FFF1DA** | Narrow highlight (Marschner R lobe). A second coloured lobe (TT/TRT) tinted **#E0A878** gives the glow of backlit red-blonde hair. |
| Vellus hair | 74, 6, 18 | ~#CDB195 (FACT-CHECK: was #D2B69E, which does not match the stated L*a*b*), alpha 0.35-0.5 | Nearly invisible except in raking or back light |
| Anagen bulb (pigmented matrix) | 50, 15, 24 | **#9B6D4F** | Faint orange-brown cap over the DP. Strawberry-blonde bulbs are pale, nothing like the black bulb of dark hair. |
| Club root (telogen) | — | **#EDE6DA** | Off-white, keratin only |
| Dermal papilla (vascular) | — | ~#C98A86 | Pinkish connective tissue |

**Translucency.** Fine pale hair transmits a lot of light. Use transmission of about 0.3-0.5 (or a thin-cylinder subsurface approximation) so the hair glows orange-gold when backlit.

### Skin tone: Fitzpatrick II-III, lightly tanned dorsal forearm

Measured colour of in-vivo Caucasian skin:
- **L\*** about 58-68 on a sun-exposed dorsal forearm, and about 65-72 on the unexposed volar side.
- **a\*** about 8-13.
- **b\*** about 15-20.
- **ITA°** (individual typology angle) for lightly tanned II-III dorsal forearm skin is about **28-41°** ("intermediate") to low **41-55°** ("light"). FACT-CHECK: the L*/b* ranges above span wider than this (L* 58, b* 20 gives ITA ≈ 22°, "tan"); the recommended albedo (63, 11, 19) gives ITA ≈ 34°, which is correctly "intermediate".
- Sources: Chardon 1991; Del Bino 2013. Confidence: medium.

| Use | Est. L*, a*, b* | Hex |
|---|---|---|
| **Recommended surface albedo (dorsal forearm, lightly tanned)** | 63, 11, 19 | **#B79177** |
| Lighter variant (if the scene lighting is dim) | 68, 9, 16 | #C09F89 |
| Unexposed volar comparison | 72, 8, 15 | #C9AB96 |
| Subsurface scatter tint (dermal blood) | — | ~#C8705A, scatter radius R > G > B (red *diffuse* mean free path of the order of 1-4 mm; a rendering parameter, not the ~0.1 mm single-scattering mean free path; **unverified**) |

**Hair visibility against this skin.** The contrast is **low**: mid-shaft hair (#C4986F) and skin (#B79177) differ by only about 3 L*, mostly in hue (the hair is more golden; its b* is higher).
- In real life, light strawberry-blonde forearm hair is seen mainly through **specular glints**, **backlit rim glow** and **shadows cast onto the skin**.
- It shows up best in grazing light. Under flat front light it almost disappears.
- The render should rely on anisotropic hair specular plus contact shadows, not darken the hair albedo. Darkening it would misrepresent the subject.

---

## 8. Other pilosebaceous neighbours to place correctly

- **Innervation around the follicle.** Longitudinal **lanceolate endings** form a palisade around the isthmus just below the sebaceous duct. Circumferential fibres wrap outside them. FACT-CHECK: the Aβ / Aδ / C-LTMR assignment of lanceolate endings comes from **mouse** genetics (Li 2011). Human hairy skin has a follicle palisade and C-tactile afferents, but the per-class ending map is not established in humans. Label it "lanceolate nerve endings", not by fibre class.
- **Merkel touch domes.** Human hairy skin has these (Haarscheiben / Pinkus discs) near some terminal follicles: a slightly raised epidermal patch, about 0.2-0.5 mm across (size **unverified**), holding Merkel cells. "Guard hair" is mouse terminology; avoid it for humans. They are sparse; do not give every follicle one.
- **Meissner corpuscles do not occur** here (Li 2011 Cell; Zimmerman 2014; Bolognia).
- **Blood supply.** The dermal papilla capillary loop arises from the deep dermal plexus. A perifollicular vascular network surrounds the inferior segment and grows larger in anagen.
- **Eccrine sweat ducts** open **separately** on the surface, not into the follicle. Forearm density is about 100-200 glands/cm² (Taylor & Machado-Moreira 2013), so sweat pores outnumber follicles about 3-7:1 (with 30 follicles/cm²).
- **Apocrine glands:** none on the forearm. They occur in the axilla, anogenital area, areola, etc.

---

## Myths to avoid

1. **Meissner corpuscles in hairy forearm skin.** They belong to glabrous skin (fingertips, palms). Hairy skin uses follicle lanceolate endings and Merkel touch domes.
2. **Follicles drawn perpendicular to the surface.** They are slanted about 30-50°, and the hair emerges at about 20-30°.
3. **Every follicle drawn as a deep anagen follicle with a big pigmented bulb in the fat.** On the forearm about 70-80 % are in **telogen**. They are short, shallow, end in a white club, and have no dermal papilla cap or pigment.
4. **Scalp-scale follicles.** Forearm follicles have about half the shaft diameter, a smaller bulb and DP, and shallower depth than scalp follicles. Bulbs sit at the dermis-fat border, not deep in fat.
5. **Thick, dark, dense hair.** For this subject, about 30 follicles/cm² (20 visible terminal hairs), about 45 µm, pale gold. At 1 cm scale a 45 µm hair is only 0.45 % of the block width: very thin.
6. **Blunt cut ends on body hair.** Uncut hair tapers to a fine point.
7. **Medulla in every hair.** Fine and pale hair is usually unmedullated.
8. **Huge sebaceous glands.** Forearm glands are small, at about 1/50 the output of the face. Do not copy facial or acne diagrams.
9. **APM attached on the wrong side, or into the epidermis.** It sits on the obtuse-angle side, from the bulge to the papillary dermis below the basement membrane.
10. **Sweat ducts emptying into hair follicles.** Eccrine ducts open independently. Apocrine glands, which do drain into follicles, are absent here.
11. **"Pores" as one thing.** Follicle orifices (about 80 µm, ~30/cm²) and eccrine pores (about 20-60 µm, pore size **unverified**; 100-200/cm²) are different structures.
12. **Living, nerve-carrying, blood-supplied hair shaft.** The shaft is dead keratinized cells. Only the follicle is alive.
13. **Hair pigment coming from the skin's epidermal melanocytes.** Hair pigment comes from the follicle bulb melanocytes only, and only in anagen.
14. **Uniform follicle grid or scalp-type follicular units.** Arm hairs are mostly single and irregularly spaced.
15. **Shaving makes hair thicker / darker.** Not true. Relevant if the care-routine module covers shaving.

---

## Recommendations for the 3D model

1. **Follicle population (1 cm² top face):** 30 follicles, irregular, minimum spacing about 0.8-1 mm. (FACT-CHECK: changed from 20 = 4 + 9 + 1 + 6, which also disagreed with the 13 terminal / 7 vellus split in §1.)
   - **5 anagen terminal:** shaft 45 µm, 8-14 mm long, follicle 2.3 mm along a 35° axis, bulb at about 1.35 mm depth (dermis-fat junction), pigmented bulb #9B6D4F, DP 70 × 110 µm.
   - **14 telogen terminal:** shaft 40-50 µm, 6-14 mm long, follicle 0.7 mm, white club at about 0.3 mm depth, secondary germ below it at about 0.4 mm.
   - **1 catagen:** cord of epithelium retracting, thickened glassy membrane, DP rising.
   - **10 vellus** (mixed phases, about 2-3 in anagen): 20 µm, 1-2 mm long, bulb at about 0.5 mm.
   - Optionally one loose pair.
2. **Orientation:** hairs point **proximally (toward the elbow) with a ~15-25° ulnar slant**, emerging at about 25° and curving gently toward the skin. Set a block-wide "flow field" so neighbouring hairs are nearly parallel with ±10° jitter.
3. **Every follicle gets:**
   - Infundibulum (80 µm orifice, 250 µm long).
   - One sebaceous gland (3 lobules, about 220 × 140 µm) on the downstream side, duct at about 250 µm along the follicle.
   - APM (0.6 mm × 50 µm) from the bulge at about 450 µm along the follicle, running up and downstream to the papillary dermis.
   - Lanceolate nerve palisade at the isthmus.
4. **Layered follicle cross-section for close zoom,** from outside in: CTS 10 µm (with glassy membrane) → ORS 30 µm (clear cells) → companion layer → Henle → Huxley → IRS cuticle → hair cuticle (3 scale layers, 7 µm edge spacing, pointing tipward) → cortex (spindle cells with round pheomelanosomes) → no medulla. The IRS stops at the isthmus.
5. **Goosebump demo (show, not tell):** a cold or fear trigger contracts every APM by about 25 % over about 1.5 s. Hairs rise from 25° to about 60°, 1 mm skin papules rise 0.15 mm, and a dimple forms at each APM insertion. Then relax.
6. **Hair cycle demo:** time-lapse with about 6 weeks of anagen growth at about 0.27 mm/day, 1-2 weeks of catagen regression, about 3 months of telogen club, then shedding as the new anagen hair pushes up.
7. **Shading:**
   - Use a Marschner-style or anisotropic Kajiya-Kay hair shader.
   - Root-to-tip gradient #AF825F → #C4986F → #D8B690. Alpha taper over the last 1-2 mm.
   - Transmission tint #E0A878 for back-lighting.
   - Skin albedo #B79177 with red-biased SSS.
   - Use a key light at a grazing angle, or a rim light, so the pale hair reads. Do not darken the hair to make it visible.
8. **Scale honesty:** at whole-block zoom, shafts are 45 µm in a 10 mm block. Render true thickness, but add screen-space line width or a minimum pixel width so hairs stay visible, and flag it in the UI ("hair drawn ≥ 1 px; true width 0.045 mm").
9. **Hooks for disease and care modules:**
   - Folliculitis: neutrophils in the infundibulum.
   - Keratosis pilaris: keratin plug in the infundibulum, commonest on the posterolateral **upper** arm; it can extend to the extensor forearm.
   - Shaving: cuts the shaft to a blunt end. Regrowth looks coarser only because of the blunt tip.
   - Waxing or epilation: pulls out the anagen bulb or the telogen club.
   - Cuts: the bulge and infundibular stem cells re-epithelialize a wound from each follicle (Ito 2005, **mouse** data; in mice the bulge contribution is transient. The human follicle contribution to re-epithelialization is well established clinically). A partial-thickness cut should show the epidermis regrowing from the follicle stumps. A full-thickness scar does not regrow follicles.
   - Sunburn and UV: the MC1R-variant phenotype is UV-sensitive. Sun-bleached distal hair.

---

## Open questions / to verify

- Otberg 2004 forearm density (~18/cm²) and orifice (~78 µm) were confirmed via secondary sources only. Its shaft diameters were not confirmed. Which forearm surface Otberg and Jönsson 2017 sampled is **unverified**. Jönsson's 37 ± 10/cm² (range 17-59) shows that 18/cm² is low for many adults.
- Arm hair-cycle percentages and durations rest on small older studies (Saitoh 1970, 3 subjects; Seago & Ebling 1985, upper arm, 20 subjects). No forearm-specific cycle study was found. Individual variation is large.
- The Bolognia (ch. 36, ch. 68) and Fitzpatrick's (ch. 7) chapter numbers were not checked against the editions cited.
- No good published direct measurement exists of APM dimensions on the forearm specifically.
- The colour hex values are derived from estimated CIELAB, not a measured strawberry-blonde sample. Tune them visually under the final lighting.
- Hair-stream direction varies between individuals. The proximal-ulnar lay is the commonest pattern, not universal.

## References (as cited)

- Bolognia JL, Schaffer JV, Cerroni L. *Dermatology*, 4th ed. (ch. 36 sebaceous glands, ch. 68 hair biology).
- Kang S et al. *Fitzpatrick's Dermatology*, 9th ed. (hair follicle biology; pigmentation).
- Ross MH, Pawlina W. *Histology: A Text and Atlas*.
- Montagna W, Parakkal PF. *The Structure and Function of Skin*, 3rd ed., 1974.
- Robbins CR. *Chemical and Physical Behavior of Human Hair*.
- Otberg N et al. 2004. Variations of hair follicle size and distribution in different body sites. *J Invest Dermatol* 122:14-19.
- Jönsson EH et al. 2017. The relation between human hair follicle density and touch perception. *Sci Rep* 7 (doi 10.1038/s41598-017-02308-9).
- Szabo G. 1958 / 1967. Regional anatomy of the human integument, hair follicle and sweat-gland counts.
- Saitoh M, Uzuka M, Sakamoto M. 1970. Human hair cycle. *J Invest Dermatol* 54:65-81.
- Seago SV, Ebling FJ. 1985. The hair cycle on the human thigh and upper arm. *Br J Dermatol* 113:9-16.
- Vogt A et al. 2008. Biology of the hair follicle (vellus vs terminal), in *Hair Growth and Disorders*.
- Cotsarelis G et al. 1990. *Cell* 61:1329 (bulge stem cells). Ohyama M et al. 2006. *J Clin Invest*.
- Fujiwara H et al. 2011. *Cell* 144:577 (APM–bulge nephronectin niche).
- Elliott K et al. 1999. *J Invest Dermatol* (dermal papilla size vs hair size).
- Ito M et al. 2005. *Nat Med* 11:1351 (bulge cells in wound healing).
- Li L et al. 2011. *Cell* 147:1615 (LTMR lanceolate endings in hairy skin). Zimmerman A et al. 2014. *Science*.
- Ito S, Wakamatsu K. 2011. *Pigment Cell Melanoma Res* (eu/pheomelanin in hair). Liu Y et al. 2005. *Pigment Cell Res* (melanosome morphology).
- Valverde P et al. 1995. *Nat Genet* (MC1R red hair). Sturm RA. 2009. *Hum Mol Genet*.
- Chardon A et al. 1991. *Int J Cosmet Sci* (ITA°). Del Bino S, Bernerd F. 2013. *Br J Dermatol*.
- Taylor NAS, Machado-Moreira CA. 2013. *Extreme Physiol Med* (regional sweat gland density).
- Darwin C. 1871. *The Descent of Man* (direction of arm hair).
- Headington JT. 1984. *Arch Dermatol* (follicular units, scalp).
- Downing DT et al. 1969. *J Invest Dermatol* (skin surface lipid composition).

Web search used to confirm Otberg 2004 scope: [thieme-connect abstract](https://thieme-connect.de/products/ejournals/abstract/10.1055/s-2004-826124), [record](https://data.zhenzhi.com/details/1/889731637), [Seago & Ebling 1985 PubMed](https://pubmed.ncbi.nlm.nih.gov/4015973/).

---

## Fact-check log

Adversarial review (dermatopathology lens), 2026-12-21. Web search was available; full-text fetches of journal sites were blocked by the sandbox network, so the checks below rest on search-result abstracts and secondary citations.

### Corrections made

1. **Follicle density model value raised from 20 to 30 /cm²; range widened from 15-35 to 15-60.** Otberg 2004 (~18/cm²) is at the low end. Jönsson 2017 (*Sci Rep*, cyanoacrylate stripping, n = 55) found **37.4 ± 10.0 /cm² (range 17-59)** on the forearm. A density of 20 would have under-drawn hair for a typical adult male. All downstream counts were rescaled: 20 terminal + 10 vellus; spacing ~1.8 mm; gland density ~30; pore:follicle ratio 3-7:1; 28 singles + 1 pair.
2. **Internal inconsistency in the follicle population fixed.** §1 said 13 terminal + 7 vellus, but the recommendations listed 4 + 9 + 1 terminal + 6 vellus. That is 14 terminal and 6 vellus. The new population is 5 anagen + 14 telogen + 1 catagen terminal + 10 vellus = 30.
3. **Anagen duration on the arm corrected from ~2 months to ~6 weeks (range 3-12 weeks).** Seago & Ebling 1985 (upper arm, the source the file itself cited) report anagen of **28 d in men and 22 d in women**, with a complete cycle of 108 and 106 d. The file's "~2 months anagen + ~4 months telogen" contradicted its own source. Telogen was cut to ~3 months. The anagen fraction went to ~25 %, which matches 28/108. The implied maximum length became ~11 mm, which still matches the 12 mm model length. The hair-cycle demo timings were updated.
4. **Catagen inconsistency flagged.** A 2-3 week catagen in a ~3.5-month cycle would predict ~10 % in catagen, not 1-3 %. Marked unverified; demo catagen shortened to 1-2 weeks.
5. **Telogen club depth fixed** from ~0.4-0.5 mm to ~0.3 mm, with the follicle base at ~0.4 mm. The old value put the club deeper than the bulge (0.26 mm) it is supposed to sit at, and deeper than a 0.7 mm follicle at 35° can reach.
6. **Orifice: "smallest of the sites" corrected to second-smallest.** Forehead is ~66 µm and forearm ~78 µm (Otberg, via secondary sources). The 80 µm model value stands.
7. **"Otberg 2004 gives about 40-50 µm shaft for forearm" removed as a source** (unverified). Otberg's site means include vellus follicles, so they are not terminal-shaft values. The 45 µm model value stands, at lower confidence.
8. **Vellus hex corrected** from #D2B69E to **#CDB195**. Recomputing L*a*b* (74, 6, 18) with D65 gives #CDB195. All other hex values were recomputed and match their stated L*a*b*.
9. **ITA note added.** The stated L*/b* ranges reach ITA ≈ 22° ("tan"), wider than the quoted 28-55°. The recommended albedo gives ITA ≈ 34°, correctly "intermediate".
10. **Sebum composition caveat added.** Downing's mix (TG + FFA 57 %, wax esters 26 %, squalene 12 %) describes sebum-rich (e.g. forehead) surface lipid. Forearm surface lipid is largely epidermal.
11. **Matrix "highest proliferation rate in the body" softened** to "among the most rapid". The 18-24 h cell cycle is marked unverified.
12. **Mouse-to-human transfers flagged:**
    - Aβ/Aδ/C-LTMR lanceolate classes (Li 2011, mouse).
    - "Guard hair" touch domes (mouse terminology).
    - Bulge wound-healing contribution (Ito 2005, mouse, transient).
13. **Keratosis pilaris site corrected.** It is commonest on the posterolateral *upper* arm, not specifically the extensor forearm.
14. **Vellus bulb depth** changed to "upper to mid reticular dermis" (0.5 mm is upper-mid in ~1.2 mm thick dermis).
15. **SSS "mean free path" clarified** as a diffuse rendering parameter, unverified.
16. **Items marked unverified, not deleted:**
    - the emergence-angle attribution to Montagna & Parakkal
    - the terminal/vellus fraction
    - the arm growth rate of 0.27 mm/day (Saitoh 1970 had only 3 subjects)
    - sun-bleaching magnitude
    - touch-dome size
    - eccrine pore size
    - the Bolognia and Fitzpatrick's chapter numbers

### Verified as correct (or consistent with sources found)

- **Otberg 2004:**
  - Confirmed: forearm density ~18/cm², orifice ~78 µm (secondary sources), seven sites, and the forearm lowest on most parameters.
  - Citation correct: *J Invest Dermatol* 122:14-19.
- **Seago & Ebling 1985:** *Br J Dermatol* 113:9-16; upper arm and thigh; 20 subjects aged 20-30.
- **Saitoh 1970:** *J Invest Dermatol* 54:65-81; arm included; 3 Japanese men.
- **Meissner corpuscles absent from hairy skin:** correct; this is a common textbook myth.
- **Absence of apocrine glands on the forearm:** correct.
- **Eccrine ducts open separately:** correct.
- **APM anatomy:**
  - The APM sits on the obtuse-angle (downstream) side, with the sebaceous gland in the angle between muscle and follicle.
  - It inserts in the papillary dermis, not the epidermis.
  - Its innervation is sympathetic α1.
  - The geometry of rotation on contraction was re-derived and is correct.
- **Infundibulum, isthmus and inferior segment:**
  - Keratinization patterns are correct.
  - The IRS is absent above the isthmus.
  - The companion layer sits between the ORS and Henle's layer.
  - The glassy membrane thickens in catagen.
- **Pigment:**
  - Telogen club hairs are unpigmented.
  - Only anagen bulb melanocytes are melanogenic.
- **MC1R:** the R151C/R160W/D294H alleles are correct (Valverde 1995 *Nat Genet*; Sturm 2009 *Hum Mol Genet*).
- **Vellus definition:** ≤ 30 µm, unmedullated, follicle confined to the dermis.
- **Bulge geometry:** the bulge position (250 + 200 = 450 µm along the axis, ≈ 0.26 mm vertical) is internally consistent.
- **Bulb depth:** 2.3 mm × sin 35° ≈ 1.32 mm is consistent with the dermis-fat junction for a ~1.2-1.4 mm dermis.
- **Citations checked as real and correctly attributed (from knowledge):**
  - Cotsarelis 1990 *Cell* 61:1329
  - Ohyama 2006 *J Clin Invest*
  - Fujiwara 2011 *Cell* 144:577
  - Ito 2005 *Nat Med* 11:1351
  - Li 2011 *Cell* 147:1615
  - Zimmerman 2014 *Science*
  - Elliott 1999 *J Invest Dermatol*
  - Headington 1984 *Arch Dermatol*
  - Chardon 1991 *Int J Cosmet Sci*
  - Del Bino & Bernerd 2013 *Br J Dermatol*
  - Taylor & Machado-Moreira 2013 *Extrem Physiol Med*
  - Darwin 1871 (arm hair converging on the elbow)
  - No invented citations found.
