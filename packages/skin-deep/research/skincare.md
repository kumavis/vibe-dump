# Skin Deep — Research: skin-care routines and daily exposures

**Scope.** What cleansing, moisturizing, sun protection, retinoids, exfoliants, shaving/friction, dry
weather and "actives" (vitamin C, niacinamide) do to the **dorsal forearm** of an adult with lightly
tanned Fitzpatrick II–III skin, at tissue and cell level, in terms the 3D model can **show**.

**How to read the tables.** *Range* = values reported in the literature. *Model* = the single value
we recommend the app uses. *Conf.* = high / medium / low. **Site** says whether the number is for the
forearm ("FA": volar or dorsal, and which one if known) or is general body data ("gen"). Sources are
first author + year or a standard textbook. No web search was available while writing this, so all
numbers come from memory of the cited literature. Where I was unsure of a figure, I lowered its
confidence and say so. **Before shipping, QC should spot-check every "low" row and any "medium" row
that drives a headline animation.**

Main references used throughout: Bolognia *Dermatology* (4th ed.), *Fitzpatrick's Dermatology* (9th
ed.), Elias & Feingold *Skin Barrier* (2006), Rawlings & Harding 2004 (Dermatol Ther), Anderson &
Parrish 1981 (J Invest Dermatol).

---

## 0. Baseline numbers the scenarios change

Every scenario below is a change from this baseline. The anatomy agent owns the master values; these
are the ones the skin-care animations need.

| Quantity | Range | Model | Conf. | Site | Source |
|---|---|---|---|---|---|
| Stratum corneum (SC) thickness | 13–25 µm (dorsal FA histology mean 18.3 ± 4.9 µm; volar FA in-vivo Raman ~22.6 µm) | **18 µm** | high (dorsal value) | FA (dorsal) | Sandby-Møller 2003 (dorsal FA biopsies, n=71); Egawa 2007 (volar FA, Raman) |
| SC cell layers | 10–20 | **15** | medium | FA | Ya-Xian 1999 |
| Viable (cellular) epidermis, dorsal FA | 45–70 µm (mean 56.6 ± 11.5 µm) | **57 µm** | high | FA (dorsal) | Sandby-Møller 2003 |
| Viable epidermis + SC total, dorsal FA | 55–95 µm (mean ≈ 75 µm) | **75 µm** | high | FA (dorsal) | Sandby-Møller 2003 (18.3 + 56.6) |
| Corneocyte diameter (polygonal, flat) | 30–45 µm | **38 µm** | medium | gen/FA | Bolognia ch.; Rawlings 2004 |
| Corneocyte thickness | 0.2–0.5 µm in dried/fixed EM material; the *in-vivo* layer pitch (SC thickness ÷ layer count, i.e. cell + lipid gap, hydrated) is ~1–1.3 µm | **render pitch 1.2 µm** (cell ~1 µm + gap) so that 15 layers = 18 µm | medium-low (**unverified** in vivo per-cell value) | gen | EM values: Holbrook & Odland 1974-type data; pitch is arithmetic from the two rows above |
| SC water content, outer surface → SC/SG junction | ~15–25% → ~65–70% (gradient) | 20% → 70% | high | FA (volar) | Caspers 2001 |
| Natural moisturizing factor (NMF) | 10–20% of corneocyte dry mass | **15%** | medium | gen | Rawlings 2004 |
| NMF composition | free amino acids ~40%, PCA ~12%, lactate ~12%, urea ~7%, ions/sugars remainder | as listed | medium | gen | Rawlings 2004 (after Clar/Jacobi) |
| SC intercellular lipids (by mass) | ceramides ~50%, cholesterol ~25%, free fatty acids 10–20% (≈ equimolar) | 50/25/15 | high | gen | Elias; Bouwstra |
| Lipid lamellar repeat (long / short periodicity phase) | ~13 nm / ~6 nm | 13 nm | high | gen | Bouwstra 1991 |
| Skin surface pH | 4.1–5.8 (mean ≈ 4.7 in Lambers' unwashed volar forearms) | **4.9** (acceptable; 4.7 if you want the cited mean) | high | FA (volar) | Lambers 2006 |
| Basal transepidermal water loss (TEWL) | 4–10 g/m²/h | **6 g/m²/h** | medium | FA | many; Pinnagoda 1990 (guidelines) |
| Desquamation | ~1 corneocyte layer/day | 1 /day | medium | gen | Bolognia |
| SC transit time | ~14 days | 14 d | medium | gen | Weinstein 1984; Bolognia |
| Total epidermal renewal (basal → shed) | 28–56 days (often "28 d"; measured ~40–50) | **40 d** | medium | gen | Weinstein 1984; Hoath & Leahy 2003 |
| Sebaceous output on forearm | very low (forearm is a "sebum-poor" site) | low film | medium | FA | Bolognia; Pochi & Strauss |
| Melanocyte density, sun-exposed skin | ~1000–2000 /mm² (≈ 2× sun-protected) | **1500 /mm²** | medium | gen (sun-exposed) | Gilchrest 1979 |
| Epidermal melanin unit | 1 melanocyte : ~36 keratinocytes | 1:36 | high | gen | Fitzpatrick & Breathnach 1963 |

**Scale reality check, important for the renderer.** At the 1 cm block scale every skin-care film
is less than 0.3% of block height. A 20 µm sunscreen film is 1/500 of the block. The whole SC is
about 18 µm thick on the dorsal forearm. Nothing in this report can be shown at whole-block zoom except colour change
(erythema, tan, dryness sheen/scale) and hair cut length. Every mechanism needs the **"epidermis
inset"** (≈ 200 × 200 µm field) or the **"SC brick-and-mortar"** zoom (≈ 50 µm field). See §10.

---

## 1. Cleansing: mild syndet vs harsh soap, over-washing, hot water

### Mechanism, step by step
1. **Water alone.** The SC absorbs water within minutes and corneocytes swell. Prolonged immersion
   (≥ 30 min) disrupts lipid lamellae, forming "cisternae" (pools of water) between lamellae. That
   damage is similar to what surfactants do (Warner 2003). Hard water (Ca²⁺/Mg²⁺) leaves insoluble
   calcium soaps when used with soap.
2. **Surfactant contact (seconds to minutes).** Surfactant micelles take up surface sebum (thin on
   the forearm) and some SC intercellular lipid, mostly free fatty acids and cholesterol.
   Ceramides come off less easily.
3. **Protein binding.** Anionic surfactants, especially SLS and alkaline soaps (pH 9–10), bind
   keratin. The negative charge repulsion makes corneocytes **over-swell** during the wash. When the
   surfactant is left behind after drying, the cells **over-dry and shrink**, which is the "tight"
   feeling. Syndets (pH 5.5–7; mild anionics such as sodium cocoyl isethionate, plus amphoteric and
   non-ionic surfactants) bind keratin far less
   (Ananthapadmanabhan 2004).
4. **pH shift.** Surface pH goes from ~4.9 toward 6–7+ right after a soap wash. It recovers over
   about 1–6 h. Persistent alkalinity:
   - activates serine proteases (kallikreins KLK5/7), which **degrade corneodesmosomes** early
     (premature, patchy shedding);
   - inhibits β-glucocerebrosidase (pH optimum ~5.6) and acid sphingomyelinase (~4.5), the enzymes
     that make ceramides from lamellar-body precursors;
   - so new lamellae form poorly (Hachem 2003).
5. **Barrier function.** TEWL rises. Water-binding NMF is partly washed out of the outer SC, and
   capacitance-measured SC hydration falls.
6. **Repair (hours to days).** Stratum granulosum (SG) keratinocytes secrete pre-formed **lamellar
   bodies** within ~30 min of barrier insult. New cholesterol, ceramide and fatty acid synthesis
   then follows over hours. In humans the barrier is ~50–60% restored at 24 h and mostly restored
   in 3–7 days after an acute insult (Elias; Ghadially 1995). Chronic over-washing outpaces repair,
   giving irritant contact dermatitis.
7. **Hot water** (≥ 40 °C) increases lipid extraction and surfactant penetration. It makes SLS
   irritation measurably worse than the same wash at ~20–30 °C (Berardesca 1995; Clarys 1997).
   Hot water alone is a minor irritant.

### Numbers

| Quantity | Range | Model | Conf. | Site | Source |
|---|---|---|---|---|---|
| Bar soap pH | 9–10.5 | 10 | high | — | Ananthapadmanabhan 2004 |
| Syndet pH | 5.5–7 | 5.5 | high | — | same |
| Surface pH right after soap wash | +0.5 to +2 units (to ~6–7) | 6.5 | medium-low (**unverified** magnitude) | FA/forehead (Korting); **infants** (Gfatter) | Korting 1987 (adult forearm/forehead); Gfatter 1997 is an *infant* study, so do not use it as adult forearm data |
| pH recovery time | 1–6 h (mostly back within ~2 h) | 3 h | medium-low (**unverified**) | FA | same |
| TEWL after single mild wash | ±0–20% | +10% | low | FA | various cleanser studies |
| TEWL after repeated harsh washing (e.g. SLS 1% exaggerated arm wash 2–4×/day × 5 d) | 2–4× baseline (≈ 12–25 g/m²/h) | 18 g/m²/h | medium | FA (volar) | Exaggerated arm-wash/SLS literature (e.g. Lukacovic-type forearm controlled application tests; the Frosch-Kligman test is a *soap-chamber* occlusion test, not an arm wash) |
| SLS 0.5–1% occlusive patch 24 h | TEWL 15–30 g/m²/h | 20 | medium | FA/back | Tupker 1997 (ESCD SLS guideline) |
| Corneocyte swelling in surfactant solution | soap/SLS ≫ syndet (SLS swells SC ~ 2× more than water alone, in vitro) | qualitative | medium | in vitro | Ananthapadmanabhan 2004 |
| SC thickness after 30–60 min soak (water) | +50% to +200% | +100% | low–medium | in vitro/gen | Bouwstra 2003; Warner 2003 |
| Barrier recovery after acute disruption | ~50–60% at 24 h; ~90% by 5–7 d (human, age-dependent; older = slower) | 55% at 24 h | medium | gen (human) | Ghadially 1995; Elias |
| Lamellar body secretion onset after insult | minutes, ≤ 30 min | 15 min | medium | gen (mouse > human) | Menon 1992 |

### What to SHOW
- **Macro:** two forearm swatches. One washed with a foaming soap bar under steaming water, one with
  a creamy syndet. The soap side gets a faint matte, scaly sheen after drying. Leave the colour
  change subtle: mild visible erythema only after days of repeat over-washing.
- **SC zoom:** micelles (tiny spheres) pick ochre lipid "mortar" fragments out of gaps between
  corneocyte "bricks". Under soap, the bricks swell visibly (thicker) while wet, then shrink and
  curl at the edges when dry. A pH chip at the surface shifts from **4.9 (warm yellow-orange)** to
  **6.5–7 (green-blue)** and fades back over a 3 h scrubbed timeline. Corneodesmosome "rivets"
  (small dark dots between bricks) dissolve under alkaline pH. Water-vapour particles leaking
  upward increase 2–3× (TEWL meter).
- **SG zoom:** lamellar bodies (ovoid granules 0.2–0.3 µm) fuse with the SG cell membrane and
  release stacked discs into the gap. Show the repair; that is the hopeful half of the story.

---

## 2. Moisturizers: humectants, emollients, occlusives, ceramides

### Mechanism
- **Humectants** (glycerin, urea, lactate, PCA, hyaluronic acid, sorbitol) are hygroscopic. Glycerin
  and urea **penetrate the SC**. They add to NMF and raise SC water content. Glycerin also keeps
  lipids in a liquid-crystal (fluid) state at low humidity, and it promotes corneodesmosome
  breakdown, so it **normalizes desquamation** in dry skin (Rawlings & Harding 2004).
  - **Urea:** ≤10% is a humectant; >10% is keratolytic. 40% is used on nails and calluses.
  - **Hyaluronic acid:** high-molecular-weight HA (≥ 1000 kDa) stays **on the surface** as a
    water-holding film. Low-MW fragments (< ~50–300 kDa) partly enter the outer SC. **Topical HA
    does not reach the dermis to "replace" dermal HA.**
- **Emollients** (esters, plant oils, squalane, fatty alcohols) fill gaps between curling
  corneocyte edges, which smooths the surface and reduces visible scale.
- **Occlusives** (petrolatum, mineral oil, dimethicone, lanolin, waxes) slow water evaporation.
  - **Petrolatum** cuts TEWL by **>98%**; lanolin, mineral oil and silicones cut it by only
    **20–30%** (Ghadially 1992).
  - Petrolatum does *not* stay a simple surface film. It permeates the **interstices of the outer
    SC** and is found in intercellular spaces, and it **speeds barrier recovery** (Ghadially 1992).
  - A fully occlusive film for many hours causes over-hydration and maceration. Overnight
    petrolatum under normal use is fine.
- **Physiological lipid mixtures** (ceramide:cholesterol:FFA at ~3:1:1 or equimolar) are taken up
  by SG lamellar bodies and **speed repair**. A single lipid alone, or an incomplete mixture, can
  **delay** it (Man 1993; Elias). This is a nice, non-obvious teaching point.

### Numbers

| Quantity | Range | Model | Conf. | Site | Source |
|---|---|---|---|---|---|
| Petrolatum TEWL reduction (occlusive film) | > 98% | 98% | high | gen (human SC) | Ghadially 1992 |
| Lanolin / mineral oil / silicone TEWL reduction | 20–30% | 25% | medium | gen | Ghadially 1992 (citing earlier work) |
| Typical moisturizer use amount | 0.5–2 mg/cm² | 1 mg/cm² | medium | gen | Diffey-type use studies |
| Wet film thickness at 2 mg/cm² (density ~1 g/cm³) | ~20 µm | 20 µm | high (arithmetic) | — | 2 mg/cm² = 20 g/m² → 20 µm at ρ=1 |
| Residual film after water/volatiles evaporate (lotion 60–80% water) | at 2 mg/cm²: 4–8 µm; at the *typical* 1 mg/cm²: 2–4 µm | 5 µm at 2 mg/cm² (3 µm at 1 mg/cm²) | low–medium | — | arithmetic from formulation water content (20–40% non-volatile × wet film) |
| Capacitance hydration rise, single application (glycerin-containing) | +20% to +100% at 1–2 h; decays over 4–24 h | +50% at 1 h, baseline by ~24 h | medium | FA (volar, standard test site) | many corneometer studies; Fluhr 1999 (glycerol) |
| Glycerin effective concentrations | 3–20% (20% gives large xerosis benefit) | 10% | medium | gen | Fluhr 1999 / Loden |
| Urea humectant vs keratolytic boundary | ≤10% humectant; 10–40% keratolytic | 10% | high | gen | Bolognia |
| SC thickness change when well hydrated (not soaked) | +10% to +30% (isolated SC swells ~25% dry → hydrated) | +20% (18 → ~22 µm) | low (**unverified** for ordinary moisturizer use) | gen | Egawa 2007 (thickness tracks water content); inferred |
| Daily moisturizer → xerosis grade improvement | visible within 1–3 weeks | 2 weeks | medium | legs/FA | xerosis trials (Loden) |

### What to SHOW
- **Macro:** dry, faintly ashy forearm (see §7) becomes evenly satin within the animated "1 h" mark.
  Fine scales lie flat. Hairs are unchanged. A light film sheen sits at the surface.
- **SC zoom:**
  - **Humectant:** glowing glycerin/urea molecules diffuse into the top 5–10 µm. Corneocytes plump
    (~+20–30% thickness in the top layers, using the render pitch from §0) and edges uncurl.
  - **Occlusive:** a continuous golden film settles on the surface and slips into the gaps of the
    top 2–4 layers. Water-vapour particles bounce back down (TEWL meter falls to ~2% of baseline
    under petrolatum, ~75% under mineral oil).
  - **Ceramide cream:** three-colour lipid "beads" reorganize into the mortar as stacked lamellae.
- **Teaching beat:** the wet film is ~20 µm, about the height of the whole SC, but almost all of
  it is water that evaporates within minutes, leaving ~5 µm.

---

## 3. Sunscreen vs unprotected UV

### 3a. Optics: how deep each wavelength goes

Penetration depth to 1/e (37%) of incident energy in fair Caucasian skin (Anderson & Parrish 1981,
widely reproduced table):

| λ (nm) | Band | Depth to 1/e | Model use |
|---|---|---|---|
| 280 | UVB/UVC edge | ~1.5 µm | stops in SC |
| 300 | UVB | ~6 µm | most absorbed in SC/upper epidermis |
| 350 | UVA | ~60 µm | reaches basal layer and papillary dermis |
| 400 | violet/UVA edge | ~90 µm | papillary dermis |
| 450 | blue | ~150 µm | upper dermis |
| 500 | green | ~230 µm | — |
| 600 | red | ~550 µm | — |
| 700 | red | ~750 µm | — |
| 800 | NIR | ~1200 µm | reticular dermis |
| 1000 | NIR | ~1600 µm | — |

Conf.: **medium-high** for the ranking and orders of magnitude. **Medium-low** for exact values: the
figures come from a 1981 composite, and the 1/e definition mixes absorption and scatter.

Fraction reaching each layer (summary used in teaching texts; Fitzpatrick's / Bolognia
photobiology chapters; Bruls 1984 epidermal transmission):

| Band | Fraction absorbed in epidermis | Fraction reaching dermis | Model | Conf. |
|---|---|---|---|---|
| UVB (290–315) | ~85–95% | ~5–15% (papillary only) | 90% / 10% | medium |
| UVA (315–400) | ~50–70% | ~30–50% (papillary + upper reticular; UVA-I deepest) | 55% / 45% | medium-low |

**Do not use the Anderson & Parrish 1/e depth as a per-photon stop depth for UVB.** exp(−75/6)
≈ 4 × 10⁻⁶, i.e. essentially zero UVB would reach the basal layer, which contradicts measured
epidermal transmission and documented basal CPDs. The A&P figures describe whole skin including
dermal scattering. For UVB/UVA *epidermal* transmission use excised-epidermis spectra (Bruls 1984;
Meinhardt 2008) and use A&P only for the visible/NIR ordering.

**Basal layer reach:** for a ~75 µm dorsal epidermis (SC + viable), measurable UVB reaches basal keratinocytes and
melanocytes in skin type II–III. Basal CPD formation is well documented, and it is lower than in
the upper layers because of attenuation by the SC and the melanin "supranuclear caps" (Mouret 2006
and others). **Model:** show ~10–20% of incident UVB photons reaching the basal layer at 300 nm and
fewer at 290 nm. Conf. low-medium.

### 3b. Dose, sunburn and DNA damage

| Quantity | Range | Model | Conf. | Site | Source |
|---|---|---|---|---|---|
| UV index 1 | 25 mW/m² erythemally weighted | — | high | — | WHO/WMO Global Solar UVI 2002 |
| SED (standard erythema dose) | 100 J/m² erythemally weighted | — | high | — | CIE |
| Minimal erythema dose (MED), skin type II | 2–3.5 SED (200–350 J/m²) | 2.5 SED | medium | buttock/back tested; FA similar-to-less sensitive | Fitzpatrick's; Harrison & Young 2002 (MED weakly predicted by skin type) |
| MED, skin type III | 3–5 SED | 3.5 SED | medium | same | same |
| Time to 1 MED at UVI 7 (type II–III) | ~20–35 min | 25 min | medium | arithmetic (175 mW/m² → 1 SED / 9.5 min) | derived |
| Erythema onset / peak / fade (UVB) | 3–6 h / 12–24 h / 48–96 h | 4 h / 18 h / 72 h | high | gen | Fitzpatrick's; Bolognia |
| CPD formation | within picoseconds of photon absorption | instant | high | gen | Schreier 2007 (Science) |
| CPD : 6-4 photoproduct ratio | ~3:1 | 3:1 | medium | gen | Mouret 2006 |
| 6-4PP repair half-life (human skin in vivo) | ~2–4 h | 3 h | medium | gen | Bykov 1999 |
| CPD repair half-life (human skin in vivo) | ~24–36 h (some remain days) | 30 h | medium | gen | Bykov 1999 |
| "Dark" CPDs in melanocytes (melanin chemiexcitation) | keep forming for ≥ 3 h after exposure ends | 3 h | medium | mouse & human melanocytes in vitro | Premi 2015 |
| Sunburn (apoptotic) cells appear / peak | first seen within hours (some reports from ~1 h; clearly by 8 h) / ~24 h; scattered suprabasal, mostly mid spinous layer | appear 8 h, peak 24 h | medium (onset time **unverified**) | gen | Fitzpatrick's |
| Sunburn cell density after ~2–3 MED | tens per mm of epidermal length (histology section) | ~20 per mm | low (**unverified**; no specific paper located, so "Young lab studies" is a placeholder rather than a citation) | gen | needs primary source |
| Langerhans cell depletion after ~2 MED | 40–80% fewer epidermal LCs at 24–72 h | 60% | medium-low (**unverified** magnitude) | gen | Cooper KD et al. (1980s–1992, human UVB / CD1a⁺ depletion studies); Fitzpatrick's. "Cooper 1986-type" is not a precise citation |
| Dermal vasodilation | superficial plexus, papillary capillary loops dilate; mediated by PGE₂, NO, histamine | — | high | gen | Fitzpatrick's |

### 3c. Pigmentation responses

| Response | Driver | Onset | Peak | Fades | Mechanism (what to show) | Conf. | Source |
|---|---|---|---|---|---|---|---|
| Immediate pigment darkening (IPD) | UVA (and visible) | seconds–minutes | minutes | 10–20 min (up to ~2 h at high dose) | photo-oxidation/redistribution of **existing** melanin; no new melanin | high | Fitzpatrick's |
| Persistent pigment darkening (PPD) | UVA, larger doses | ~1–2 h | 2–24 h | days | same, more lasting | high | Fitzpatrick's (PPD is the basis of UVA-PF testing) |
| Delayed tanning (melanogenesis) | mostly UVB (UVA too) | 48–72 h | **7–10 days** (up to ~3 weeks) | weeks–months, carried off by epidermal turnover (~40 d) plus melanin degradation | p53 → POMC/α-MSH → MC1R → tyrosinase ↑; more stage III/IV melanosomes; more dendrites; transfer to keratinocytes; **supranuclear caps** over keratinocyte nuclei; melanocyte number ↑ with repeat exposure | high (timing), medium (magnitudes) | Cui 2007 (Cell: p53–POMC); Fitzpatrick's |
| Epidermal thickening ("hardening") | UVB | days | 1–3 weeks | weeks | SC and spinous layer thicken (~1.5–2× after *repeated* exposures; a single 2 MED dose gives a smaller, transient thickening) | medium (magnitude after single dose **unverified**) | Fitzpatrick's |
| Photoprotection a tan gives (type II–III) | — | — | — | — | **equivalent SPF ~3** (about the same in skin types II and IV; comes from epidermal thickening as much as from melanin) | medium-high | Sheehan 1998 (JID) |

**Melanosomes in type II–III skin:** smaller (~0.3–0.5 µm), partly packaged in membrane-bound
clusters, and largely degraded by the upper spinous/granular layer. In darker skin they are larger,
single and persist into the SC. Show this as clusters of small brown ovals that thin out toward the
surface. Conf. medium-high (Szabó 1969; Fitzpatrick's).

### 3d. Sunscreen

| Quantity | Range | Model | Conf. | Source |
|---|---|---|---|---|
| Test application density (ISO 24444 / FDA) | 2 mg/cm² | 2 mg/cm² | high | ISO 24444 |
| Wet film thickness at 2 mg/cm² | ~20 µm (ρ ≈ 1 g/cm³) | 20 µm | high (arithmetic) | — |
| Dry film after volatiles evaporate | ~5–12 µm, very uneven: pools in furrows, thin on ridges | 8 µm mean | low–medium | film-topography studies (e.g. Rohr 2010) |
| Real-world application | 0.4–1.0 mg/cm² | 0.75 mg/cm² | high | Bech-Thomsen & Wulf 1992; Autier 2001; Diffey (the use-amount surveys; Faurschou & Wulf 2007 measured SPF vs amount, not real-world use) |
| SPF achieved at reduced amount | **disputed shape**: Faurschou & Wulf 2007 (BJD 156:716) report an exponential relation (SPF 30 at 0.75 mg/cm² → ~3–4); multicentre and later in-vivo studies report ~linear (→ ~11) | SPF 30 → ~10 at 0.75 mg/cm² (linear; optimistic end) | medium-low | Faurschou & Wulf 2007 vs linear studies (e.g. 2007 multicentre; Schalka 2009/2012) |
| Erythemal UV transmitted = 1/SPF | SPF 15 → 6.7%; 30 → 3.3%; 50 → 2.0% | — | high | definition |
| % blocked | SPF 15 → 93.3%; 30 → 96.7%; 50 → 98% | — | high | definition |
| **Equivalent time to burn** | ≈ SPF × unprotected time, *only at 2 mg/cm² and before sweat/rub-off* | — | high | definition; but see myths |
| ZnO / TiO₂ (mineral) mode | ~95% **absorption**; only ~4–5% reflected/scattered | 95/5 | medium-high | Cole 2016 |
| Organic filters | absorb UV → excited state → release as heat (and some photodegradation, e.g. avobenzone without stabilizer) | — | high | Fitzpatrick's |
| Where sunscreen sits | top layers of SC and the furrows; minimal penetration into viable epidermis | top 2–5 µm of SC | medium | multiple tape-strip studies |
| Systemic absorption of some organic filters (avobenzone, oxybenzone…) | plasma > 0.5 ng/mL FDA threshold after max-use application | — | high (finding); **safety significance unknown** | Matta 2019/2020 (JAMA) |
| Daily sunscreen: SCC reduction | ~40% | 40% | high | Green 1999 (Nambour RCT) |
| Daily sunscreen: melanoma reduction | all new primary melanomas −50% (HR 0.50, 95% CI 0.24–1.02, p = 0.051, 11 vs 22 cases); **invasive** melanoma −73% (HR 0.27, 3 vs 11 cases); ~10-y follow-up | 50% (all primaries) | medium (small numbers, borderline significance) | Green 2011 (J Clin Oncol 29:257) |
| Daily sunscreen: photoaging | no detectable increase in skin aging over 4.5 y (24% less likely to show aging vs discretionary use) | 24% | high | Hughes 2013 |
| Reapplication | every ~2 h outdoors, and after swimming/sweating/towelling | 2 h | high (guidance) | AAD/EU guidance |

### 3e. Chronic photoaging (dorsal forearm is a classic site)

| Feature | Change | Magnitude | Conf. | Source |
|---|---|---|---|---|
| Solar elastosis | tangled, thickened, amorphous grey-blue elastotic material in **upper–mid reticular dermis**; on H&E it replaces collagen | can occupy a large fraction of the upper dermis in severely photoaged skin | high | Weedon; McKee |
| Grenz zone | a narrow band of relatively normal-looking collagen just under the epidermis, above the elastosis | ~ tens of µm (typ. 20–100 µm) | medium | Weedon |
| Collagen I/III | net loss: MMP-1/-3/-9 induced within hours of each UV exposure (via AP-1); procollagen synthesis suppressed; incomplete repair leaves "solar scars" | single 2-MED dose raises MMP-1 several-fold within 24 h and cuts procollagen I synthesis ~80% at 24 h; photoaged skin has ~20–50% less collagen I (Griffiths 1993 reported collagen I formation ~56% lower in photodamaged vs protected skin) | medium (the "20–50%" range is **unverified**) | Fisher 1996 (Nature), 1997 (NEJM), Fisher 2000 (JCI); Griffiths 1993 |
| Fibroblasts | fewer, collapsed (lose attachment to fragmented collagen) and make less collagen | — | medium | Varani 2006 |
| Epidermis | variable: **atrophy** (flattened rete ridges, thin spinous layer) in severe chronic photodamage, or acanthosis; keratinocyte atypia → actinic keratosis | dorsal FA epidermis may thin by ~10–30% in elderly photoaged skin | low (**unverified** magnitude) | Weedon; McKee. (Sandby-Møller 2003 does **not** support an age effect: it found epidermal thickness *not* correlated with age, so it was removed as a source here) |
| Pigment | irregular: solar lentigines (more melanocytes plus elongated pigmented rete), guttate hypomelanosis on forearms/shins | — | high (qualitative) | Bolognia |
| Vessels | ectasia, then loss of capillary loops; senile (actinic) purpura on dorsal forearm from fragile dermis | — | high (qualitative) | Bolognia |
| Mutational burden | sun-exposed normal skin has thousands of clones with driver mutations (NOTCH1, TP53) | ~25–30% of cells carry drivers (eyelid study) | medium | Martincorena 2015 (Science; eyelid skin) |

### What to SHOW
See storyboards §9.3 (sunburn/tan) and §9.4 (sunscreen) and §9.7 (photoaging time-lapse).

---

## 4. Topical retinoids (tretinoin, retinol, adapalene)

### Mechanism
Retinoic acid binds nuclear **RAR-γ** (the dominant epidermal RAR) and RXR. That leads to:
- keratinocyte proliferation ↑ → **epidermal thickening (acanthosis)**;
- the SC becomes **thinner and more compact** (less "basket-weave"), and the granular layer
  thickens;
- melanin is dispersed and reduced (less transfer, faster loss), so mottling and lentigines fade;
- AP-1 is inhibited → **MMP induction by UV is blocked** (Fisher 1996);
- fibroblasts make more procollagen I/III;
- glycosaminoglycans increase in the epidermis and papillary dermis.

In the first weeks, irritation ("retinoid dermatitis": erythema, scaling, burning) briefly raises
TEWL. The skin then accommodates.

| Quantity | Range | Model | Conf. | Site | Source |
|---|---|---|---|---|---|
| Tretinoin concentrations | 0.01–0.1% | 0.05% | high | — | Bolognia |
| Retinol potency vs tretinoin | ~10–20× weaker (needs conversion: retinol → retinaldehyde → retinoic acid) | 20× weaker | medium | Kang 1995; Mukherjee 2006 |
| Epidermal hyperplasia onset | within 4 days (retinoic acid 0.025% or retinol 1.6% under occlusion) | 4 d | medium (concentration of the RA arm **unverified**; recalled as 0.025%) | Kang 1995 |
| Viable epidermal thickness increase | ~+20% to +100% (higher under occlusion/short-term; ~+30% typical clinical) | +30% (viable 57 → ~74 µm; SC 18 → ~14 µm; total 75 → ~88 µm) | medium | Weiss 1988; Kang 1995 |
| SC | thinner/compacted (fewer looser layers) | −20% | low | Bolognia; Kligman 1986 |
| Retinoid dermatitis onset / peak / accommodation | 3–7 d / 2–3 wk / 4–8 wk | 5 d / 2 wk / 6 wk | medium | clinical trials (Weiss 1988; Bolognia) |
| Collagen I formation in photodamaged skin (10–12 months tretinoin 0.1%) | **+80%** (vehicle −14%) | +80% | high | Griffiths 1993 (NEJM) |
| Retinol 0.4% (24 wk, upper inner arm, elderly) | ↑ procollagen I, ↑ GAG, fewer fine wrinkles | qualitative + significant | high | Kafi 2007 |
| Clinically visible improvement (wrinkles, mottling) | 3–6 months; dermal changes 6–12 months | 6 mo | high | Weiss 1988; Griffiths 1993 |
| Photosensitivity | tretinoin is **photolabile** (degrades in light) → apply at night; MED reduced only modestly via thinner SC/irritation | — | medium | Bolognia |
| Pregnancy | topical tretinoin avoided by convention; oral isotretinoin teratogenic | — | high | Bolognia |

### What to SHOW
- **Epidermis inset, 0 → 6 months:**
  - basal mitoses (dividing-cell flashes) double;
  - viable epidermis (mostly spinous layer) grows ~57 → ~74 µm (+30%);
  - granular layer adds a row;
  - SC compacts from a loose basket-weave to tight, flat stacks;
  - melanosome caps thin out.
- **Weeks 1–3:** a red/flaky "irritation band": surface scale lifts, vasodilation glow in papillary
  loops, TEWL meter up ~1.5–2×. Then it settles. That is the "it gets worse before better" lesson.
- **Dermis, months 6–12:** fibroblasts become spindle-shaped and active. New thin pink collagen
  fibrils appear in the papillary dermis (count +80%). The pre-existing elastotic mass shrinks only
  slightly. Be honest: retinoids **partly repair** photoaging.

---

## 5. Chemical exfoliants (AHA/BHA) and physical scrubs

### Mechanism
- **AHAs** (glycolic, lactic, mandelic) are water-soluble. At low pH they reduce corneocyte cohesion
  by **chelating Ca²⁺** and loosening corneodesmosomes, mainly in the **lower/compact SC**. Outer
  layers shed in sheets → smoother, brighter surface.
  - Lactic acid also acts as a humectant and NMF component, so it is a good choice for forearm
    xerosis and keratosis pilaris (extensor arms).
  - Long-term AHAs: epidermal thickness and dermal GAG/collagen increase (Ditre 1996).
- **BHA** (salicylic acid 0.5–2%) is lipophilic. It is keratolytic by disrupting intercellular
  cohesion and is **comedolytic**, entering follicles. That matters less on a sebum-poor forearm.
- **Physical scrubs** shear off loose corneocytes from the outermost 1–3 layers. Harsh particles
  (e.g. crushed shells) can cause micro-abrasions.
- **Over-exfoliation:** SC thins below what the barrier needs → TEWL ↑, erythema, stinging, more
  UV transmission.

| Quantity | Range | Model | Conf. | Source |
|---|---|---|---|---|
| Glycolic acid in cosmetics | ≤10% at pH ≥3.5 (US FDA/CIR); peels 20–70% (in-office) | 8% | high | FDA guidance; CIR 1998 |
| Salicylic acid OTC | 0.5–2% | 2% | high | FDA monograph |
| Lactic acid / ammonium lactate (xerosis) | 5–12% | 12% | high | Bolognia |
| SC removed per tape strip | ~0.2–1 µm (one-ish layer, declines with depth) | 0.5 µm | medium | tape-stripping literature (Lademann 2009) |
| Long-term AHA (25%, 6 months) skin thickness change | ~+25% (epidermis + papillary dermis) | +25% | medium | Ditre 1996 |
| UV sensitivity with glycolic 10% (4 wk) | MED ↓ ~ 13–18%; sunburn cells ~2× | −15% MED | medium | Kaidbey 2003 |
| Recovery of UV sensitivity after stopping AHA | ~1 week | 7 d | medium | Kaidbey 2003 |
| TEWL with over-exfoliation | ↑ 1.5–3× | 2× | low | inferred from tape-strip data |

### What to SHOW
- **SC zoom:**
  - **AHA:** small glowing acid molecules flood the gaps and Ca²⁺ ions are pulled away.
    Corneodesmosome rivets in the **lower** SC dissolve. The top 3–4 layers release as one sheet and
    drift off. The surface is now smoother; a light ray reflects more specularly.
  - **Scrub:** round beads (gentle) vs jagged shell fragments (harsh). Harsh fragments gouge a
    V-notch 2–5 µm deep into the SC.
  - **Over-exfoliation:** SC layer count drops from 15 to ~7. Vapour particles stream out. Then the
    UV beam shows more photons reaching the basal layer: the link to the photosensitivity warning.

---

## 6. Shaving and friction on the forearm

Forearm shaving is uncommon but real (cosmetic, sports, ECG/IV prep).

- **Razor:** cuts the hair shaft at the surface. It also removes some outer corneocytes. The blade
  "dry-shaves" the top layers, and nicks are possible. Folliculitis and ingrown hairs are more
  likely in curly hair; arm hair is fine and straight-to-wavy, so the risk is low.
- **Regrowth:** the shaft regrows from an unchanged follicle with a blunt tip, so it *feels* coarser.
  - Forearm vellus/intermediate hair grows **~0.15–0.3 mm/day** (**unverified**: no forearm-specific
    mm/day figure was confirmed; Saitoh 1970 measured "arm" hair in only 3 Japanese men, and Seago &
    Ebling 1985 studied the *upper* arm and thigh). Model **0.2 mm/day** (lowered from 0.27, since body
    hair grows more slowly than scalp hair at ~0.35 mm/day). Conf. low. Defer to the hair-agent number.
    Note the short upper-arm anagen (~3–4 weeks, Seago & Ebling 1985): this is why arm hair stays short.
  - So a shaved forearm shows ~1–2 mm of stubble in a week (model 1.4 mm).
- **Myth:** shaving does **not** make hair thicker, darker or faster-growing (Trotter 1928; Lynfield
  & MacWilliams 1970). A light strawberry-blonde regrowing hair is the same colour and diameter. The
  blunt cut end catches light differently.
- **Friction** (sleeves, watch straps, sports): mild repeated friction → transient erythema.
  Chronic friction → thickened SC (hyperkeratosis) and, at some sites, lichenification. **Friction
  blisters** form in the **upper spinous layer** (just beneath SG). They are rare on the dorsal
  forearm. **Callus is not a forearm feature** (needs thick palmoplantar SC).

**SHOW (optional, low priority):** whole-block view. Shave sweep cuts the 2–3 visible hairs flush.
A 7-day time-lapse shows stubble growing ~1.4 mm with blunt tips, beside an unshaved hair with a
tapered tip.

---

## 7. Dry winter skin (xerosis): low humidity, cold, central heating

Very relevant: forearms and shins are the classic xerosis sites. They have few sebaceous glands and
are exposed to dry air.

### Mechanism
1. **Low relative humidity** (< 30–40% indoors in winter) and cold reduce SC water in the outer
   layers.
2. **Desquamation stalls.** Desquamatory proteases (KLK5/7, cathepsin D) need water. Corneodesmosomes
   persist in the outer SC, so cells shed as **visible clumps (scale)** instead of single invisible
   cells. Electron microscopy of xerotic SC shows retained corneodesmosomes in upper layers
   (Rawlings 1994/1995).
3. **NMF.** Filaggrin → NMF processing responds to humidity. Low humidity triggers proteolysis within
   days (Scott & Harding 1986, rat; Katagiri 2003, hairless mouse; animal data, so the human time
   course is **unverified**). With age and chronic dryness, though, NMF is **low**
   in xerotic outer SC.
4. **Lipids** shift toward a more ordered, gel phase at low temperature/humidity. Ceramide levels
   fall in winter/aged skin.
5. **Surface** cracks along natural skin-line furrows in severe xerosis, giving **eczema craquelé**
   (asteatotic eczema): cracked-porcelain fissures. Fissures through the SC let irritants in → itch
   → scratch.
6. Aggravated by hot showers, soap and age (> 60 y: lower lipids, slower lamellar-body secretion).

| Quantity | Range | Model | Conf. | Source |
|---|---|---|---|---|
| Indoor winter relative humidity (heated building, cold climate) | 15–35% | 25% | medium | building science |
| Water content of outer SC in xerosis | < 10% (vs ~15–25% normal) | 8% | medium | Rawlings 2004 |
| Capacitance hydration (Corneometer, arbitrary units) | dry < 30–35 AU; normal ~40–60 AU (forearm) | 30 vs 50 AU | medium | Heinrich 2003 (Corneometer norms) |
| TEWL in xerosis | normal to mildly ↑ (barrier often only slightly impaired in simple xerosis) | 8 g/m²/h | medium | Rawlings 2004 |
| Visible scale size | clumps of ~5–50 corneocytes; flakes 0.1–1 mm | 0.3 mm flakes | low–medium | inferred from corneocyte size × clump count |
| Fissure (eczema craquelé) depth | through the SC (~18 µm dorsal FA), sometimes into upper epidermis → bleeding pinpoints only if it reaches papillary capillaries (needs ≥ ~75 µm) | 25 µm (no bleeding) | low (**unverified**) | Weedon (asteatotic eczema) |
| Response to humectant moisturizer | visible improvement 1–3 weeks | 2 wk | medium | Loden xerosis trials |

### What to SHOW
- **Macro (whole block):** the forearm surface gets a fine white "ashy" haze. Triangular skin-line
  tiles become prominent. Tiny white flakes lift at their edges. In the severe preset, a polygonal
  network of shallow red-edged cracks appears. The light strawberry-blonde hairs are unchanged.
- **SC zoom:** corneocytes curl up at the edges like dry roof tiles. Corneodesmosome rivets stay
  intact in the top layers (should be dissolved there). Clumps of 10–30 cells lift off together.
  NMF "sparkles" inside top corneocytes dim. A moisture gauge at the side drops 20% → 8%. Then apply
  a moisturizer (§2) and reverse the scene: cells uncurl, rivets dissolve normally, single cells shed.

---

## 8. Antioxidants and niacinamide (only well-evidenced claims)

| Agent | Well-evidenced effect | Magnitude | Not evidenced / overclaimed | Conf. | Source |
|---|---|---|---|---|---|
| L-ascorbic acid (vit C) 10–20% | Must be at **pH < 3.5** to penetrate SC; skin levels saturate in ~3 days at 20% (**pig skin**). Cofactor for prolyl/lysyl hydroxylase (collagen); reduces UV-induced erythema and sunburn cells; modest photoaging improvement in small RCTs | vit C alone ~2×; C+E ~4× (Lin 2003, JAAD); C+E+ferulic ~8× (Lin 2005, JID) protection against erythema/sunburn cells — **all measured on pig skin**, not human forearm | it is **not a sunscreen** (no UV absorption at use levels); unstable (oxidizes yellow-brown) | medium (low for human magnitude) | Pinnell 2001; Lin 2003; Lin 2005; Humbert 2003 |
| Vitamin C + E + ferulic acid | as above, more stable | ~8× (doubles C+E's ~4×), pig skin | — | medium | Lin 2005 |
| Niacinamide 2–5% | ↑ ceramide & FFA synthesis → TEWL ↓; ↓ melanosome **transfer** to keratinocytes → reduced hyperpigmentation over 4–8 wk | melanosome transfer ↓ ~35–68% in vitro; TEWL ↓ ~ 20–30% after 4–6 wk (low conf. on number) | anti-wrinkle claims are weaker | medium | Tanno 2000; Hakozaki 2002; Bissett 2004 |
| **Oral** nicotinamide 500 mg twice daily | ↓ new non-melanoma skin cancers in high-risk (immunocompetent) patients | **−23%** over 12 months; **no significant benefit in organ-transplant recipients** (Allen 2023, NEJM) | topical cancer prevention not shown | high (for ONTRAC population only) | Chen 2015 (NEJM, ONTRAC); Allen 2023 (NEJM) |

**SHOW:** one combined optional scene. A UV burst generates reactive-oxygen "sparks" (red stars) in
spinous cells. Vit-C molecules (small green dots) neutralize a proportion of them. Sunburn cells
form at ~1/2–1/4 the untreated rate, while CPDs still form, because vit C does not block photons.
That visually makes the "not a sunscreen" point. Niacinamide: melanosome transfer arrows from a
melanocyte dendrite slow to ~half.

---

## 9. Recommended scenarios and storyboards (ranked)

Each storyboard has a **macro track** (whole 1 cm block; camera can stay out) and a **cell track**
(auto-zoom inset). Time runs on a scrubbable timeline with non-linear scale (minutes | hours | days |
weeks | years). Compare-mode (left half vs right half of the block, a common split-face/split-arm
trial design) is ideal for 9.1, 9.2 and 9.4.

### 9.1 "Wash" — syndet vs soap and hot water (minutes → 3 days)
| t | Macro | Cell (SC zoom, 50 µm field) |
|---|---|---|
| 0 | both halves identical; pH 4.9 chip | 15 layers of bricks, ochre mortar, rivets, NMF sparkles |
| 0–2 min (wash) | lather; hot side gives off steam | micelles grab mortar; soap side bricks swell ~2×, syndet ~1.2× |
| 10 min (dry) | soap side slightly matte | soap-side bricks shrink and curl; mortar gaps; NMF sparkles washed out of top 3 layers; pH chip 6.5–7; TEWL meter 6 → 10 |
| 3 h | — | pH back to ~5; SG lamellar bodies fuse and release new discs |
| Repeat 4×/day × 5 days (fast-forward) | soap side faint pink and scaly | top layers disorganized; TEWL ~18; lower spinous shows mild spongiosis (irritant dermatitis) |
| Stop + 3–7 d | recovers | mortar restacked; TEWL back to ~6 |

### 9.2 "Moisturize" — humectant vs occlusive vs ceramide (minutes → 2 weeks)
| t | Macro | Cell |
|---|---|---|
| 0 | dry, ashy start (reuse §7 state) | curled bricks, dim NMF |
| 0–1 min | 20 µm cream film settles (visible only in the inset; macro gets a sheen) | film covers surface; water fraction evaporates over ~10 min, leaving ~5 µm |
| 1 h | ash disappears | glycerin enters top ~10 µm; bricks plump; edges flatten; TEWL: petrolatum −98%, mineral oil −25% |
| 24 h | glycerin effect fades unless reapplied | — |
| 2 weeks daily | smooth, even surface | normal single-cell shedding; ceramide beads stacked into lamellae |

### 9.3 "Sunburn and tan" — 2 MED unprotected (seconds → 4 weeks) — the flagship scenario
| t | Macro | Cell (epidermis inset, 200 µm field) |
|---|---|---|
| 0 | midday sun, UVI 7; 50 min ≈ 5.3 SED ≈ 2 MED for type II (≈ 1.5 MED for type III; type III needs ~65 min for 2 MED) | photon rays (violet = UVB, lavender = UVA). UVB mostly stops in SC/upper spinous; ~10–20% reach basal. UVA reaches papillary dermis. **CPD markers** (small yellow kinks in nuclear DNA) appear instantly, densest in upper layers; melanin caps shade some basal nuclei |
| 0–15 min | faint greyish darkening (IPD), fades | existing melanin darkens slightly |
| 0–3 h | — | 6-4PP markers mostly repaired (half-life ~3 h); CPDs persist; **dark CPDs keep appearing in melanocytes for ~3 h** |
| 4 h | pink begins | papillary capillary loops dilate (vessel diameter ↑, red glow) |
| 18–24 h | **peak redness** | sunburn cells: shrunken, eosinophilic (hot-pink), pyknotic nuclei in mid-spinous layer (~20/mm); Langerhans cells (dendritic) drop ~60%; CPDs ~50% repaired |
| 3 days | redness fading; tan starting | melanocytes enlarge, extend more dendrites; melanosome production ↑ |
| 7–10 days | **peak tan** (modest in type II–III) | melanosome clusters transferred into keratinocytes; supranuclear caps; epidermis modestly thickened (≈1.2–1.5×, **unverified** for a single dose); possible peeling of upper SC |
| 4–6 weeks | tan fading | pigmented keratinocytes carried upward and shed |
| Caption overlay (numbers only) | tan ≈ SPF 3 | — |

### 9.4 "Sunscreen" — same sun, SPF 30 at 2 mg/cm² vs real-world 0.75 mg/cm² (split block)
| t | Macro | Cell |
|---|---|---|
| 0 | left: 20 µm film; right: ~7.5 µm, uneven (thin on ridges, pooled in furrows) | film zoom shows filter particles/molecules; incoming photons mostly absorbed (flash → heat shimmer); ZnO particles reflect ~1 in 20 |
| 0–50 min | left: transmits 1/30; right: ~1/10 | left: CPD markers ~3% of 9.3; right: ~10% plus clusters under the thin ridges |
| 24 h | left: no redness; right: faint pink on ridges | right: a few sunburn cells |
| Variant: no reapplication after swim at 2 h | protection collapses | shows why reapplication matters |

### 9.5 "Retinoid" — tretinoin 0.05% nightly (days → 12 months)
See §4 SHOW. Timeline beats: **week 2** irritation peak; **week 6** accommodated; **month 6**
thicker viable epidermis, compact SC, fewer melanin caps; **month 12** new papillary collagen (+80%).
Overlay "use sunscreen" by linking to 9.4, since AHA/retinoid users get more UV sensitivity
(Kaidbey 2003, for AHA).

### 9.6 "Winter forearm" — xerosis and recovery (weeks)
See §7 SHOW. Pair with 9.2 for the recovery half. Shows desquamation failure (rivets retained) as
the cause of visible flakes. That is the key non-obvious lesson: **flakes mean shedding failed, not
that the skin is shedding too much.**

### 9.7 "Twenty summers" — chronic photoaging vs daily sunscreen (years, split block)
| t | Left (unprotected habit) | Right (daily sunscreen; Hughes 2013) |
|---|---|---|
| Each summer exposure | MMP "scissors" cut collagen bundles in papillary and upper reticular dermis; procollagen production dips ~80% for a day after each burn | far fewer scissor events |
| 10 y | early elastosis: grey-blue tangled fibres in upper reticular dermis; a few solar lentigines on the macro surface | — |
| 20 y | thick elastotic mass under a thin grenz zone; fragmented, sparse collagen; collapsed fibroblasts; flattened rete ridges / thinner epidermis; irregular pigment (lentigines + white guttate spots); ectatic vessels; one actinic keratosis patch with atypical basal keratinocytes | near-normal collagen; pigment even |

(Lower priority: §5 exfoliant/over-exfoliation, §6 shaving, §8 antioxidants. These are good
"advanced" toggles.)

**Recommended core set (7):** 9.3 Sunburn & tan · 9.4 Sunscreen · 9.7 Photoaging · 9.1 Wash ·
9.2 Moisturize · 9.6 Winter xerosis · 9.5 Retinoid. Optional: §5 Exfoliation, §6 Shaving,
§8 Vitamin C.

---

## 10. Recommendations for the 3D model

1. **Two inset zoom levels are mandatory.**
   - **Epidermis inset:** ~200 × 200 µm, showing SC + epidermis + papillary dermis.
   - **SC zoom:** ~50 µm, brick-and-mortar.

   The whole-block camera can only show colour/texture changes. A 20 µm film is invisible at 1 cm,
   so don't fake it by thickening films at macro scale. If anything is exaggerated, show a scale
   badge ("film 20 µm, drawn ×1").
2. **Keep corneocytes geometrically right and internally consistent:** ~38 µm wide, stacked ~15
   deep in an ~18 µm SC, i.e. a layer pitch of ~1.2 µm (cell ≈ 1 µm + lipid gap) and an aspect
   ratio of **~30–40:1**. (The earlier 0.35 µm × 15 layers would only make a ~5 µm SC, which
   contradicts the measured 18 µm. 0.2–0.5 µm is a dried/fixed EM thickness.) Textbook drawings
   that make them look like cube-ish bricks are still wrong. Draw them as overlapping flat polygonal
   sheets.
3. **Water/TEWL as particles** escaping the surface at a rate ∝ TEWL. Baseline ~6 g/m²/h is a calm
   trickle. Show 18 g/m²/h (harsh washing) as 3×. Show petrolatum as near-zero, with particles
   bouncing back.
4. **pH as a surface colour chip** (4.9 → 7), not a whole-tissue colour change.
5. **UV:**
   - photons as short coloured rays;
   - stop depths drawn from epidermal transmission spectra (Bruls 1984; Meinhardt 2008) for UV, with
     probabilistic absorption. Anderson & Parrish 1/e depths are for ranking and visible/NIR only; a
     6 µm exponential at 300 nm would let ~0% reach the basal layer;
   - the UVB fraction reaching the basal layer kept small (~10–20%);
   - UVA reaching the papillary dermis;
   - CPDs as nuclear markers;
   - timescales as in §3b (instant CPD, 3 h 6-4PP repair, 30 h CPD half-life, erythema peak 18 h,
     sunburn cells 24 h, tan peak 7–10 d, tan fades ~4–6 wk).
6. **Sunburn cell look** (H&E-inspired but keep the app's palette): shrunken, rounded, intensely
   eosinophilic cytoplasm, small dark pyknotic nucleus, a halo around it, in the mid–upper spinous
   layer.
7. **Melanin for type II–III:** small clustered melanosomes, supranuclear caps in basal/lower
   spinous cells, degraded by the granular layer. A tan increases cap density; it should **not**
   create melanin in the SC as in dark skin.
8. **Hair:** skin-care scenarios do not change the light strawberry-blonde hairs, except shaving
   (blunt tip, same colour/diameter) and photoaging (no change; hair greying is intrinsic, not UV).
9. **Photoaging dermis:** use a distinct grey-blue, amorphous "elastotic" material in the upper–mid
   reticular dermis with a thin normal grenz zone above it. Don't put elastosis right under the
   epidermis.
10. **Moisturizer/sunscreen film:** wet 20 µm → dry ~5–8 µm, and uneven (pooling in surface furrows).
11. **Honest captions with numbers** (show, not tell: one number per beat, e.g. "TEWL 6 → 18 g/m²/h",
    "SPF 30 lets through 1 in 30").

---

## 11. Myths to avoid

| Myth | Reality | Source |
|---|---|---|
| "Skin renews every 28 days" | measured total epidermal transit ~40–56 d (SC alone ~14 d); 28 d is a rounded textbook figure | Weinstein 1984; Hoath & Leahy 2003 |
| "Hyaluronic acid holds 1000× its weight in water so it hydrates deep skin" | topical HA mostly sits on/in the outer SC as a film; it does not replenish dermal HA; the 1000× figure is a marketing number for HA in pure water | Bolognia; formulation literature |
| "Moisturizers add water into the skin from the cream" | they mainly slow water loss (occlusives) or attract water from the deeper epidermis/air (humectants) | Rawlings 2004 |
| "Petrolatum just sits on top and suffocates skin" | it penetrates SC interstices, cuts TEWL >98%, and *speeds* barrier recovery; normal overnight use does no harm | Ghadially 1992. (**Corrected:** the original row claimed the epidermis gets O₂ mostly from the dermis. That is wrong. The top ~0.25–0.4 mm of skin, epidermis included, gets most of its O₂ by diffusion from the air; Stücker 2002, J Physiol 538:985. So do not use "skin doesn't breathe" as a teaching point.) |
| "Flaky skin means it's shedding too fast" | xerotic flakes = desquamation *failure* (retained corneodesmosomes) | Rawlings 1994 |
| "SPF 30 is twice as strong as SPF 15" | 96.7% vs 93.3% blocked; transmitted UV halves (6.7% → 3.3%) | definition |
| "SPF 30 means you can stay out 30× longer" | only at 2 mg/cm²; people apply ¼–½ of that; sweat/rubbing remove it; reapply every 2 h | Faurschou & Wulf 2007 |
| "Mineral sunscreens reflect UV like a mirror" | ZnO/TiO₂ mostly *absorb* (~95%); only ~5% is reflected/scattered | Cole 2016 |
| "A base tan protects you" | equivalent SPF ~3, and the tan itself is a DNA-damage response | Sheehan 1998 |
| "UV only damages during exposure" | melanin chemiexcitation forms CPDs for hours after exposure ends | Premi 2015 |
| "UVA is the tanning ray, harmless" | UVA reaches the dermis, drives photoaging (MMPs) and contributes to carcinogenesis | Fitzpatrick's |
| "Sunscreen causes vitamin D deficiency" | real-world use does not cause clinically significant deficiency in trials | Neale 2019 (review) |
| "Retinoids thin your skin" | they thicken the viable epidermis and dermal collagen; only the SC gets thinner/compacted | Kang 1995; Griffiths 1993 |
| "Retinoids make you burn because they make skin absorb UV" | tretinoin is photolabile (light inactivates it), hence night use; modest photosensitivity from irritation/thinner SC | Bolognia |
| "Shaving makes hair grow back thicker/darker" | no change in rate, diameter or colour; blunt tips feel coarser | Lynfield 1970; Trotter 1928 |
| "Vitamin C serum is a sunscreen" | antioxidant; reduces some UV consequences, doesn't block photons | Pinnell 2001; Lin 2005 |
| "Exfoliate daily for healthy skin" | over-exfoliation thins the barrier, raises TEWL and UV sensitivity | Kaidbey 2003 |
| "pH-balanced cleanser = mild cleanser" | surfactant type/protein binding matters at least as much as pH | Ananthapadmanabhan 2004 |
| "Hot water opens pores" | pores have no muscles to open; heat increases lipid extraction/irritation | Bolognia |
| Textbook diagram: thick corneocyte bricks / SC as thick as the spinous layer | dorsal forearm SC ~18 µm vs viable epidermis ~57 µm; corneocytes ~30–40:1 width:layer pitch in vivo | Sandby-Møller 2003 |
| Meissner corpuscles in dorsal forearm skin (in UV/scenario cut-aways) | Meissner corpuscles belong to glabrous skin; hairy forearm skin uses hair-follicle (longitudinal lanceolate + circumferential) endings, Merkel-cell touch domes (Haarscheiben), free nerve endings and (sparse, debated in humans) Ruffini endings; Pacinian corpuscles only deep in subcutis | Bolognia (cross-ref anatomy agent) |

---

## 12. Open questions / items for QC verification

1. ~~Exact dorsal forearm SC and epidermal thickness~~ **resolved in fact-check**: Sandby-Møller 2003
   dorsal forearm SC 18.3 ± 4.9 µm, viable epidermis 56.6 ± 11.5 µm (histology). Dorsal TEWL is still
   open, since most instrumented studies use the **volar** forearm.
2. UVB fraction reaching basal cells at 300 nm for type II–III. The Anderson & Parrish 1/e depth
   (~6 µm) seems inconsistent with documented basal CPDs. Get Bruls 1984 / Meinhardt 2008
   transmission spectra to set the render probability.
3. Sunburn-cell density per mm epidermis after 2 MED (low confidence).
4. Forearm hair growth rate (now 0.15–0.3 mm/day, model 0.2; unverified). Coordinate with the hair-anatomy agent.
5. Dry-film thickness distribution of sunscreen on forearm microrelief. Furrow depth on dorsal
   forearm (~20–100 µm?) affects pooling visuals.
6. Magnitude of SC swelling with ordinary moisturizer use (vs soaking). Literature mostly gives water
   content, not thickness.
7. Niacinamide TEWL reduction magnitude (numbers vary by study).

---

## Fact-check log

Adversarial review (dermatopathology standpoint), 2026-12-21. Web search was available, so the most
load-bearing numbers were checked against abstracts or secondary reproductions. PubMed full text
could not be fetched from this sandbox (blocked host), so items checked only from search snippets
are marked "abstract-level". Items not confirmed are marked **unverified** in place rather than
deleted.

### Corrections made

1. **SC and epidermal thickness (§0, §10, §11): the dorsal forearm values were wrong.** Sandby-Møller
   2003 (Acta Derm Venereol, dorsal forearm biopsies, n=71) gives SC **18.3 ± 4.9 µm** and viable
   epidermis **56.6 ± 11.5 µm**, total ≈ **75 µm**. The file had 17 µm (attributed to volar data)
   and a 70 µm total. Model values are now SC 18, viable 57, total 75 µm. Egawa 2007 is a *volar*
   in-vivo Raman study and gives ~22.6 µm; it is kept as the volar comparison. (Abstract-level.)
2. **Corneocyte thickness was internally inconsistent (§0, §2, §10.2, §11).** 15 layers × 0.35 µm
   = 5 µm, not 17–18 µm. 0.2–0.5 µm is a dried/fixed EM figure. The renderer now uses an in-vivo
   layer pitch of ~1.2 µm (aspect ratio ~30–40:1, not 100:1). The per-cell in-vivo value is marked
   unverified.
3. **Sandby-Møller 2003 had been misused as evidence for age-related epidermal thinning (§3e).** The
   paper reports thickness *not* correlated with age. The citation is removed from that row, and the
   magnitude is now low confidence and unverified.
4. **UV penetration model contradicted itself (§3a, §10.5).** Using the Anderson & Parrish 6 µm 1/e
   depth at 300 nm as a stop depth gives ~4×10⁻⁶ transmission to the basal layer, which is
   incompatible with the "10–20% reach basal" target and with documented basal CPDs. The renderer
   should now use epidermal transmission spectra (Bruls 1984 / Meinhardt 2008) for UV. The A&P table
   values themselves match the published table.
5. **Green 2011 melanoma figure was mislabelled.** −50% is for *all* new primary melanomas (HR 0.50,
   CI 0.24–1.02, p = 0.051). Invasive melanoma fell **73%** (HR 0.27, 3 vs 11 cases). Confidence is
   lowered to medium because of the small numbers. (Abstract-level verified.)
6. **SPF vs amount (§3d).** Faurschou & Wulf 2007 actually reported an *exponential* relation, which
   would give SPF 30 → ~3–4 at 0.75 mg/cm². Other in-vivo studies find it ~linear (→ ~11). The row
   now says the shape is disputed. The "real-world use" amount was misattributed to Faurschou & Wulf
   and is now credited to the use-amount surveys (Bech-Thomsen & Wulf 1992; Autier 2001).
7. **Vitamin C / E / ferulic (§8).** The two rows contradicted each other (2×→4× vs 4–8×). Correct
   figures: C alone ~2×, C+E ~4× (Lin 2003 JAAD), C+E+ferulic ~8× (Lin 2005 JID). **All of these are
   pig-skin data**, and both the rows and the Pinnell saturation claim now say so.
8. **Myth table "skin does not breathe; epidermal O₂ comes from the dermis" was itself a myth.** Stücker
   2002 (J Physiol 538:985) shows the top ~0.25–0.4 mm of skin is supplied mainly by atmospheric O₂.
   The claim is removed; the petrolatum point stands.
9. **Retinoid thickness inconsistency (§4).** "Spinous layer 70 → 90 µm" mixed a total (SC+viable)
   value with a layer value. Now: viable 57 → ~74 µm, SC 18 → ~14 µm. Kang 1995's retinoic-acid arm
   was ~0.025%, not 0.1% (concentration marked unverified).
10. **Forearm hair growth 0.27 mm/day was not supported.** Seago & Ebling 1985 studied the upper
    arm/thigh, and Saitoh 1970 had n = 3. Body hair grows slower than scalp hair (0.34–0.36 mm/day).
    Model is now 0.2 mm/day (low confidence, unverified), so stubble after 7 days is ~1.4 mm.
11. **9.3 dose arithmetic.** At UVI 7, 50 min = 5.25 SED ≈ 2 MED for type II but only ~1.5 MED for
    type III. The caption is corrected.
12. **Single-dose epidermal thickening of 1.5× (§9.3)** is an overstatement: 1.5–2× applies to
    *repeated* exposures. It is now 1.2–1.5× and unverified.
13. **Tan photoprotection.** Sheehan 1998 found ~3 in both type II and type IV. The model value is
    now SPF ~3, and the row notes that thickening contributes as well as melanin.
14. **Citation hygiene.** "Young lab studies" and "Cooper 1986-type" are placeholders, not citations;
    they are flagged and the numbers marked unverified. Gfatter 1997 is an *infant* study, now flagged
    as not adult forearm data. The Frosch-Kligman test is a soap-chamber test, not an arm wash.
    Katagiri 2003 (mouse) and Scott & Harding 1986 (rat) are now flagged as animal data. "Isethionate"
    surfactants are anionic, not non-ionic.
15. **ONTRAC nicotinamide (§8).** Added Allen 2023 (NEJM): no significant benefit in transplant
    recipients, so −23% applies only to the immunocompetent high-risk population.
16. **Residual moisturizer film.** 2–8 µm was computed for 2 mg/cm², but the table's typical use is
    1 mg/cm² (→ 2–4 µm). Both are now given.
17. **Sunburn-cell onset.** Changed from a firm "8 h, high" to "first seen within hours, clearly by
    8 h; peak 24 h", medium confidence with onset unverified.
18. **Eczema craquelé.** Fissures only bleed if they reach papillary capillaries (≥ ~75 µm on the
    dorsal forearm). The 25 µm model fissure should therefore not bleed.
19. **Meissner myth row** expanded with what *does* belong in hairy forearm skin (hair-follicle
    lanceolate/circumferential endings, Merkel touch domes, free endings; Pacinian only deep).

### Checked and judged correct (kept)

- Anderson & Parrish 1981 1/e depths (1.5 / 6 / 60 / 90 / 150 / 230 / 550 / 750 / 1200 / 1600 µm)
  match the published table.
- UVI 1 = 25 mW/m²; SED = 100 J/m²; UVI 7 → 1 SED per 9.5 min (arithmetic).
- SPF transmission arithmetic (1/SPF) and wet film 2 mg/cm² = 20 µm at ρ = 1.
- Petrolatum >98% TEWL reduction vs 20–30% for other oils, penetration of SC interstices and faster
  barrier recovery (Ghadially 1992).
- Lipid composition ~50/25/15 by mass, ≈ equimolar; LPP ~13 nm / SPP ~6 nm (Bouwstra).
- NMF composition after Clar (amino acids ~40%, PCA ~12%, lactate ~12%, urea ~7%).
- Lambers 2006 (volar forearm, mean pH ≈ 4.7; 4.9 model is acceptable).
- Caspers 2001 SC water gradient; Epidermal melanin unit 1:36 (Fitzpatrick & Breathnach 1963).
- Schreier 2007 (ps CPD formation); Premi 2015 (dark CPDs ≥ 3 h); Cui 2007 (p53–POMC).
- Cole 2016 (ZnO/TiO₂ ~95% absorption); Matta 2019/2020 (0.5 ng/mL threshold exceeded).
- Green 1999 (SCC ~40% reduction); Hughes 2013 (24% less photoaging); Chen 2015 (−23% NMSC).
- Griffiths 1993 (+80% collagen I formation, vehicle −14%); Kafi 2007 (retinol 0.4%, upper inner
  arm, elderly); Weiss 1988; RAR-γ as dominant epidermal RAR.
- Ditre 1996 (25% AHA, +~25% thickness); Kaidbey 2003 (glycolic 10% → MED ↓, SBC ~2×, reversible in
  ~1 wk); FDA/CIR glycolic ≤10% at pH ≥3.5.
- Fisher 1996/1997/2000 (MMP induction; procollagen ~80% ↓ at 24 h).
- Martincorena 2015, correctly flagged as **eyelid** skin.
- Friction blister plane (subgranular/upper spinous); no callus on the forearm; Meissner corpuscles
  absent from hairy skin; solar elastosis in the upper–mid reticular dermis beneath a grenz zone.
- Shaving myth (Trotter 1928; Lynfield & MacWilliams 1970).

### Still open for QC

- Sunburn-cell density per mm (no primary source found).
- Langerhans-cell depletion magnitude.
- Soap-induced pH shift magnitude and recovery time in adult forearm skin.
- Per-cell corneocyte thickness in vivo.
- Forearm-specific hair growth rate.
- Dorsal (vs volar) forearm TEWL.
- Single-dose UVB epidermal thickening magnitude.
