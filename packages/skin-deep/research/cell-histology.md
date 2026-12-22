# Skin Deep: cellular-scale histology of dorsal forearm skin

Scope: 0.5–200 µm scale, true-to-scale rendering of individual cells and fibres in
a block of **dorsal (extensor, hair-bearing, sun-exposed) forearm** skin of an
adult with lightly tanned Fitzpatrick II–III skin.

Conventions:

- **Range**: the spread reported in normal adults. **Model**: the single value the
  3D model should use.
- **Conf.**: H = high (several concordant sources, or direct site-specific
  measurement); M = medium (general body data, or one site-specific study);
  L = low (estimate, reasoning from first principles, or conflicting sources).
- **Site**: DF = measured at the dorsal forearm; F = forearm, side not stated or
  volar; G = general body or textbook data used as a fallback.
- Sources are given by textbook or first author + year. Where a value is my own
  derivation (for example, counts per patch), the table says **derived** and
  shows the arithmetic. I have not invented citations. Where I could not confirm
  a figure against the primary paper, the confidence is lowered and the gap is
  listed under *Open questions*.

Numbers confirmed by web search during this research are marked (✓web).

---

## 0. Whole-column summary (dorsal forearm, top to bottom)

| Layer | Thickness range | Model | Conf. | Site | Source |
|---|---|---|---|---|---|
| Stratum corneum (SC), fixed biopsy | 13–23 µm | **18 µm** | H | DF | Sandby-Møller 2003, Acta Derm Venereol 83:410 (18.3 ± 4.9 µm) ✓web |
| SC, in vivo hydrated (confocal Raman) | 12–20 µm | (use 18) | M | F (volar) | Egawa 2007, Acta Derm Venereol; Caspers 2001 |
| Viable epidermis (SB + SS + SG) | 45–70 µm | **57 µm** | H | DF | Sandby-Møller 2003 (56.6 ± 11.5 µm) ✓web |
| Total epidermis | 62–88 µm | **75 µm** | H | DF | Sandby-Møller 2003 (74.9 ± 12.7 µm) ✓web |
| Basement membrane zone | 0.05–0.1 µm (EM); 0.5–1 µm PAS band | 0.1 µm (render as 0.5 µm line) | H | G | Bolognia ch. 28; Ross Histology |
| Papillary dermis | 60–150 µm | **100 µm** | M | G/F | Bolognia ch. 95; Montagna 1974 |
| Reticular dermis | 0.8–1.2 mm | **1.0 mm** | M | F | Ultrasound dermal thickness of forearm ~1.0–1.3 mm total (Seidenari 1994; Tan 1982, Br J Dermatol) |
| Total dermis | 0.9–1.4 mm | **1.1 mm** | M | F | as above |
| Subcutaneous fat (dorsal forearm) | 2–8 mm (depends on adiposity, sex) | 4–5 mm (owned by gross-anatomy report) | M | F | Ultrasound literature; see sibling report |

Note: forearm rete ridges are shallow; the dermal–epidermal junction (DEJ) is
gently undulating. The viable epidermis is 40–50 µm over the dermal papillae and
70–90 µm at the rete ridges (unverified estimate; no forearm-specific source).
Thickness and age: several histometric studies report thinning (~ 10–20 %) and DEJ
flattening after ~ 60, but Sandby-Møller 2003 (ages 20–68, same site) found **no**
correlation of epidermal thickness with age. DEJ flattening with age is the more
robust finding. (Fact-check: age-thinning claim downgraded to M/contested.)

---

## 1. Epidermis, layer by layer

### 1.1 Stratum corneum

| Parameter | Range | Model | Conf. | Site | Source / note |
|---|---|---|---|---|---|
| Corneocyte layers | 12–20 | **16** | M | F | Kobayashi & Tagami 2004 (forearm 16 ± 4; face 10 ± 2), quoted in secondary literature ✓web; Ya-Xian, Suetake & Tagami 1999, Arch Dermatol Res 291:555 (site variation) ✓web |
| Corneocyte shape | flat polygon, 5–7 sides (mostly hexagonal) | hexagon with ±15 % jitter | H | G | Christophers 1971; Menon 2002 review |
| Corneocyte face diameter | 30–45 µm | **38 µm** | M | G/F | Area 900–1200 µm² on forearm tape strips (Plewig & Marples 1970); "Machado 2010" not verified as a corneocyte-area source (unverified); larger with age |
| Corneocyte thickness | 0.3–1.5 µm (thinner dry/outer, thicker hydrated/inner) | **1.0 µm** (fact-check: was 0.7) | M | G | Bouwstra 2003; Richter 2004. Model value raised so that 16 layers × (1.0 µm cell + 0.07 µm lipid) ≈ 17 µm matches the 18 µm SC thickness; 0.7 µm gave only ~ 12 µm. Inner (compactum) cells are thicker than outer (disjunctum) cells |
| Cornified envelope | 10–15 nm protein + 5 nm lipid envelope | not rendered; edge shading only | H | G | Candi 2005, Nat Rev Mol Cell Biol |
| Intercellular lipid lamellae (gap) | 50–80 nm total; long periodicity phase 13 nm; short phase 6 nm | **0.07 µm** | H | G | Bouwstra 1991; Elias "brick-and-mortar" model 1983 |
| Lamellar lipid composition | ceramides ~50 %, cholesterol ~25 %, free fatty acids ~10–20 % (by mass) | (for UI captions only) | H | G | Elias 1983, J Invest Dermatol; Feingold 2007 |
| Corneodesmosomes | ~0.2–0.5 µm plaques; dense in compactum, degraded toward the surface (mostly at cell edges in disjunctum) | dots at cell rims, density falling to ~20 % at the top 3 layers | M | G | Haftek 2001; Ishida-Yamamoto 2018 |
| SC zones | compactum (lower ~2/3), disjunctum (upper ~1/3) | 11 compact + 5 loose layers | M | G | Bolognia ch. 124 |
| Desquamation rate | ~1 cell layer/day (≈ 1 corneocyte per ~1100 µm² per day ≈ 90,000 /cm²/day). Whole body sheds on the order of 10⁹ cells/day | 1 layer/day | M | G | Milstone 2004, J Dermatol Sci (review); per-cm² figure derived |
| SC transit time | 10–20 days | **14 days** | M | G (volar forearm data exist) | Rothberg 1961; Baker & Kligman 1967 (dansyl chloride on forearm: ~14 days) |
| SC water content | ~15–30 % outer, rising to ~40 % at SC/SG junction | gradient | H | F (volar) | Caspers 2001 confocal Raman |
| pH at surface | 4.5–5.5 ("acid mantle") | 5.0 | H | F | Lambers 2006, Int J Cosmet Sci (forearm) |

### 1.2 Stratum granulosum

| Parameter | Range | Model | Conf. | Source |
|---|---|---|---|---|
| Layers | 1–3 (named SG3 deepest, SG2, SG1 outermost) | **3** | H | Bolognia ch. 124; Yokouchi 2016 (SG1–3 nomenclature) |
| Cell shape | flattened, rhomboid/flat hexagon (the "Kelvin tetrakaidecahedron" packing in SG1–2) | flat polygon | H | Yokouchi 2016, eLife |
| Cell face diameter | 20–30 µm | **25 µm** | M | Ross; Montagna |
| Cell thickness | 2–5 µm (SG3 thicker, SG1 thinnest) | **3 µm** (fact-check: was 4, reduced to fit the 57 µm viable epidermis) | M | Ross |
| Keratohyalin granules | 0.5–3 µm, irregular, basophilic (profilaggrin + loricrin) | 0.5–2 µm, 20–50 per cell | M | Bolognia; Steinert |
| Lamellar bodies (Odland bodies) | 0.1–0.3 µm ovoid, membrane-bound with stacked lipid lamellae; secreted at SG1/SC interface | **0.2 µm**, hundreds per cell (render as speckle) | H | Odland 1960; Elias & Menon 1991 |
| Tight junctions | functional barrier in the **SG2** layer only | show "zip" ring around SG2 cells only | H | Furuse 2002 (claudin-1 KO); Kubo 2009 (LC dendrites poke through SG2 TJs) |
| Nucleus | pyknotic, dissolving in SG1 | shrink 50 %, fade in SG1 | H | Ross |

### 1.3 Stratum spinosum

| Parameter | Range | Model | Conf. | Source |
|---|---|---|---|---|
| Layers | 3–6 over papillae in thin forearm skin, up to ~ 8 at rete ridges (textbook "5–10" refers to average/thicker skin) | **4** (fact-check: was 6) | M | Ross; Montagna; derived from Sandby-Møller 2003 thickness |
| Cell shape | polyhedral, flattening upward | lower: mildly flattened; upper: ~ 2.5:1 flatter | H | Ross |
| Cell diameter | 15–25 µm wide; ~ 7–12 µm tall | **18 × 10 µm** (lower), **22 × 8 µm** (upper) (fact-check: was 18 isodiametric / 22 × 12) | M | Ross; Bolognia. Arithmetic check: 12 (SB) + 2×10 + 2×8 (SS) + 3×3 (SG) = 57 µm = measured viable epidermis. Six isodiametric 18 µm spinous layers would need ~ 100 µm, almost twice the measured thickness |
| Nucleus | 6–8 µm round/oval, euchromatic | 7 µm | M | Ross |
| Desmosomes | plaques 0.2–0.5 µm; 30 nm intercellular gap; several hundred per cell (often quoted ~1000s per cell in upper spinous layer) | **0.3 µm** dots on cell faces, ~300 per cell (visible only at cell LOD) | M | Garrod & Chidgey 2008; Kowalczyk 2013 |
| "Spines" | fixation artefact: cells shrink, desmosomes hold, making spiny bridges | show a gap only in a "histology slide" mode; living cells abut | H | Ross; Bolognia |
| Keratin filaments | 10 nm (K1/K10 suprabasal), bundled into 0.1–0.5 µm tonofibrils | optional faint fibres | H | Fuchs |

### 1.4 Stratum basale

| Parameter | Range | Model | Conf. | Source |
|---|---|---|---|---|
| Layers | 1 | 1 | H | – |
| Cell shape | columnar to cuboidal | column | H | Ross |
| Cell size | 7–10 µm wide × 10–14 µm tall | **9 × 12 µm** | M | Ross; Montagna |
| Nucleus | ovoid 5–7 µm, long axis perpendicular to BMZ | 6 × 8 µm | M | Ross |
| Basal cell density (projected) | 8,000–14,000 per mm² | **10,000 /mm²** | M | Derived from cell width; Bergstresser 1978 (EPU studies); Potten 1974 (mouse, EPU concept) |
| Stem : transit-amplifying | stem cells ~10 % of basal cells (estimates 2–10 %); concentrated at tips of rete ridges or papillae depending on site; TA cells divide 3–5 times | **10 % stem** (bright β1-integrin), 50–60 % TA, rest post-mitotic committed | M/L | Jones & Watt 1993 (β1-integrin high); Jensen 1999; Clayton 2007 challenges hierarchy (single committed progenitor model in mouse) |
| Mitotic index | 0.1–0.5 % of basal cells in mitosis at any time | **0.3 %** → ~3 mitotic figures per 1000 basal cells | M | Weinstein 1984, J Invest Dermatol; Bolognia |
| Basal cell cycle | ~ 100–460 h reported (≈ 4–19 days) | **~ 300 h** (≈ 12.5 days) (fact-check: was 100 h) | L/M | Weinstein & Van Scott 1965: 457 h normal vs 37.5 h psoriasis. Weinstein, McCullough & Ross 1984 (J Invest Dermatol, "Cell proliferation in normal epidermis"): Tc of the proliferative compartment **311 h** vs 36 h psoriatic ✓web, with only part of basal cells cycling (growth fraction < 1). The earlier text's claim that Weinstein 1984 "revised it to ~ 50–60 h" was wrong (fact-check). Shorter estimates (~ 100–200 h) exist from other methods; keep L/M |
| Hemidesmosomes | ~0.2–0.5 µm electron-dense plaques along basal membrane | dots, ~1 per µm of basal membrane | M | Borradori & Sonnenberg 1999 |

### 1.5 Turnover

| Parameter | Range | Model | Conf. | Source |
|---|---|---|---|---|
| Basal → top of SG (viable transit) | ~ 13–14 days (normal); ~ 2 days in psoriasis | **14 days** | M | Weinstein & Van Scott 1965; Halprin 1972, Br J Dermatol 86:14 ("Epidermal 'turnover time' — a re-examination", which argued for longer total turnover, ~ 50+ days) — Halprin figures unverified |
| SC transit | 10–20 days | **14 days** | M | Baker & Kligman 1967 |
| Total epidermal turnover | 28–56 days (≈ 4–8 weeks; longer in older adults) | **~ 40 days** | M | Hoath & Leahy 2003 (review: 40–56 d); Grove & Kligman 1983 (slows with age) |
| Psoriasis comparison | whole transit 4–7 days; cell cycle ~ 36–37 h (note: the "12-fold faster cycle" story is contested; recruitment of non-cycling cells into the growth fraction also matters) | for disease scenario | M (fact-check: was H) | Weinstein & Van Scott 1965 (37.5 h); Weinstein 1984/1985 (36 h) ✓web |

---

## 2. Non-keratinocyte epidermal cells

### 2.1 Melanocytes and pigment

| Parameter | Range | Model | Conf. | Site | Source |
|---|---|---|---|---|---|
| Melanocyte density, sun-exposed forearm | 900–1500 /mm²; higher on chronically exposed skin (×1.5–2 vs covered) | **1200 /mm²** | M | F | Pooled mean across sites ≈ 955 /mm² (meta-analysis, PMC5685878) ✓web; Szabó 1954; Gilchrest 1979 (sun-exposed > covered, and decline ~10–20 %/decade) |
| Density is the same across ethnic groups | yes; colour depends on melanosomes, not on melanocyte number | – | H | G | Szabó 1969; Alaluf 2002 |
| Basal keratinocyte : melanocyte | 4:1 to 10:1 | **8:1** (10,000 / 1200) | M | derived | Bolognia ch. 65 |
| Epidermal melanin unit | 1 melanocyte : ~36 keratinocytes (all layers) | 36 | H | G | Fitzpatrick & Breathnach 1963 |
| Melanocyte cell body | 7–10 µm, sits on BMZ between basal cells, pale (clear halo in H&E is artefact) | 9 µm, oval | M | Ross |
| Dendrites | 4–8 per cell, reach 50–100 µm, touch basal + lower spinous cells | **5 dendrites, 60 µm**, branching | M | Bolognia; Tadokoro |
| Melanosome size, light (FP II–III) skin | 0.4–0.6 µm long × 0.15–0.25 µm wide (ellipsoid); stage III–IV | **0.5 × 0.2 µm** | M | Szabó 1969; Thong 2003, Br J Dermatol; Alaluf 2002 |
| Melanosome size, very dark (FP VI) skin | 0.8–1.0 × 0.3–0.4 µm, single, fully melanised | for comparison only | M | same |
| Packaging in light skin | grouped in **clusters of 2–8** inside a membrane (melanosome complexes); in dark skin dispersed singly | clusters of 3–5 | H | Szabó 1969; Toda 1972 |
| Distribution | supranuclear cap ("parasol") over keratinocyte nuclei in basal + lower spinous cells; degraded upward; little reaches SC in light skin | caps in basal & first 2 spinous layers, faint dust above | H | Kobayashi 1998 (caps reduce UV DNA damage) |
| Melanin type | FP II–III: mixed eumelanin + pheomelanin (pheo fraction higher in red/strawberry-blonde phenotype; often MC1R variants) | – | M | Thody 1991; Ito & Wakamatsu 2003 |
| Melanosome volume fraction, whole epidermis (light skin) | ~ 1.3–6.3 % in light-skinned adults (Jacques' optical estimate); higher in the basal layer itself | **3 %** (fact-check: was 1–3 %, model 2 %) | M | Jacques 1998 (OMLC skin-optics notes; light 1.3–6.3 %, moderately pigmented 11–16 %, dark 18–43 %); Alaluf 2002 |

**What a tan changes (show, not tell):**

1. **Immediate pigment darkening** (minutes, UVA): existing melanin oxidises/redistributes; grey-brown cast; fades in hours. No new cells. (H; Bolognia ch. 65)
2. **Delayed tanning** (starts 48–72 h, peaks ~ 7–10 days after UV): melanocytes enlarge, dendrites lengthen and branch more, more stage IV melanosomes, more transfer, larger and denser supranuclear caps; melanosomes may become more dispersed; repeated exposure increases active melanocyte density (up to ~ 2×). (M; Gilchrest; Tadokoro 2005, FASEB J)
3. **Epidermal thickening**: SC and viable epidermis thicken (by up to ~ 2× in SC) over weeks of exposure, which gives more protection than the pigment in FP II–III. (M; Bolognia; Sheehan 1998)
4. **Fade**: as keratinocytes migrate up and shed (~ 4–6 weeks), the tan fades. Tie the animation to the 40-day turnover clock.

Animation target: lightly tanned model state = melanin density factor ~ 1.5× untanned baseline, caps on most basal and lower spinous nuclei.

### 2.2 Langerhans cells

| Parameter | Range | Model | Conf. | Source |
|---|---|---|---|---|
| Density | 400–1000 /mm² typical textbook range; stereology on (covered) breast skin gave up to ~ 900–1800 /mm² (figures from a secondary listing, unverified). Fewer on chronically sun-exposed and aged skin; UV depletes them | **600 /mm²** (reasonable for sun-exposed dorsal forearm) | M | Bauer 2001, J Invest Dermatol 116:313 — fact-check: this is a **stereological study of breast-skin biopsies by confocal microscopy of cryosections, not in-vivo confocal**, and not forearm ✓web; Gilchrest 1982 (UV/age depletion ~ 20–50 %); Bolognia ch. 4 |
| Fraction of epidermal cells | ~ 2–4 % (Bauer 2001: 1 LC per 53 other epidermal cells ≈ 1.9 %) | 2 % (fact-check: was 3 %) | H | Bauer 2001 ✓web; Ross; Bolognia |
| Position | suprabasal, mid stratum spinosum | 2–4 cells above the BMZ | H | Ross |
| Body | 10–15 µm | 12 µm | M | |
| Dendrites | 4–6, span 30–60 µm; activated LCs extend dendrites through SG2 tight junctions | 5 dendrites, 40 µm reach | M | Kubo 2009, J Exp Med |
| Birbeck granules | 0.2–0.5 µm rod with terminal bleb ("tennis racket") | detail texture only | H | Ross |

### 2.3 Merkel cells

| Parameter | Range | Model | Conf. | Source |
|---|---|---|---|---|
| Location in hairy skin | clustered in **touch domes** (Haarscheiben / Pinkus corpuscles) next to some hair follicles; otherwise rare | 1 touch dome near one follicle, 0 elsewhere | H | Moll 2005; Lumpkin & Caterina 2007 |
| Cells per touch dome | 20–80 (in humans ~ 20–50) | 30 | M | Moll 2005 (human); mouse ~ 70–150 |
| Touch dome diameter | 0.2–0.5 mm | 0.3 mm | M | Pinkus 1905; Reinisch & Tschachler 2005 |
| Cell size | 10–15 µm, oval, on BMZ, few short spines; dense-core granules 80–120 nm basal-side | 12 µm | M | Ross |
| Merkel disc | flattened nerve terminal (Aβ SAI afferent) under each cell | flat disc | H | – |

### 2.4 Other epidermal residents

- Intra-epidermal T cells: ~ 2 % of skin T cells live in the epidermis, mostly basal/suprabasal CD8+ resident memory (TRM) cells. Density ~ 50–200 /mm² of surface. (M; Clark 2006; Watanabe 2015, Sci Transl Med)
- Free nerve endings: unmyelinated C and Aδ fibres end in the spinous layer. Intra-epidermal nerve fibre density at distal leg ~ 10 fibres/mm *section length* (punch biopsy standard); forearm is similar or a little higher. Diameter 0.2–1.5 µm, beaded. (H for method; forearm value **unverified**/L; Lauria 2010, EFNS/PNS guideline.)

---

## 3. Basement membrane zone (BMZ)

| Component | Size | Model | Conf. | Source |
|---|---|---|---|---|
| Lamina lucida | 20–40 nm | combine into 1 band | H | Bolognia ch. 28; Burgeson & Christiano 1997 |
| Lamina densa (collagen IV, laminin) | 30–60 nm | | H | same |
| Total BM (EM) | 50–100 nm | **0.1 µm** (render at 0.5 µm, looks like the PAS band) | H | |
| Hemidesmosomes | 0.2–0.5 µm long, spaced ~ 0.5–1 µm | | M | Borradori & Sonnenberg 1999 |
| Anchoring filaments (laminin-332) | 3–10 nm, cross the lucida | not rendered | H | |
| Anchoring fibrils (collagen VII) | 200–800 nm long, 20–75 nm wide, loop into papillary dermis, cross-banded | short hooks below the densa at highest zoom | H | Keene 1987 |
| Disease link | collagen VII loss = dystrophic EB; BP180/230 = bullous pemphigoid split in lamina lucida | for disease scenarios | H | Bolognia |

---

## 4. Dermis

### 4.1 Papillary dermis

| Parameter | Range | Model | Conf. | Source |
|---|---|---|---|---|
| Collagen types | mainly I; type III relatively enriched in the papillary (adventitial) dermis by immunostaining. The quantitative split "~ 20–30 % III vs ~ 10–15 % reticular" is **unverified** | – | L/M (fact-check: was M) | Meigel 1977 (immunofluorescence: type III mainly in the adventitial dermis); Bolognia ch. 95. Fact-check: Epstein & Munderloh 1978 (J Biol Chem 253:1336) is titled "Presence of type I and type III at **all levels** of the dermis" ✓web and does not support a strong papillary enrichment; it was mis-cited here |
| Collagen fibril diameter | 30–70 nm (thinner than reticular) | not rendered as fibrils | H | Ross; Bolognia |
| Fibre (bundle) diameter | 0.3–3 µm, loose, random felt | **1–2 µm** strands, loose random mesh | M | Ross; Montagna |
| Oxytalan fibres | ~ 0.1–0.5 µm, run **perpendicular** to DEJ, end at the lamina densa ("candelabra") | 0.3 µm vertical threads | M | Cotta-Pereira 1976; Bolognia |
| Elaunin fibres | ~ 0.5–1 µm, horizontal plexus at papillary/reticular border | 0.8 µm horizontal mesh | M | Cotta-Pereira 1976 |
| Dermal papillae density (forearm) | ~ 50–100 /mm² | **70 /mm²** | L/M | Reflectance confocal studies (Huzaira 2001; Sauermann 2002, Skin Res Technol); falls with age |
| Papilla size | 40–100 µm wide, 50–100 µm tall on forearm (flatter than palms) | 60 µm wide × 60 µm tall | M | as above |
| Capillary loops | ~ 1 per papilla; loop height 100–200 µm total, apex in papilla | 1 loop/papilla | H | Braverman 1997, Microcirculation; Braverman 2000 |
| Capillary lumen diameter | 4–8 µm (arterial limb narrower, venous limb ~ 6–8 µm) | **6 µm** lumen, 8 µm outer | H | Braverman 1997 |
| Capillary wall | 1 endothelial cell around (0.2–0.5 µm thin wall, 10–40 µm long cells), pericytes cover ~ 20–50 % of surface | | M | Braverman 2000; Ross |
| Endothelial cell | 10–40 µm long × 10 µm wide, nucleus bulges into lumen | 25 µm long | M | Ross |
| Pericyte | 10–20 µm body with wrapping processes | | M | Ross |
| Superficial (subpapillary) plexus | horizontal, at the papillary/reticular border, ~ 0.15–0.4 mm below the surface in thin forearm skin (epidermis 75 µm + papillary dermis ~ 100 µm); terminal arterioles 17–26 µm outer diameter; post-capillary venules 12–35 µm (mostly 10–20 µm) | at ~ 0.2–0.3 mm depth | M (fact-check: was H) | Braverman 1983, 1997, 2000. Fact-check: the 0.3–0.4 mm depth is not stated by Braverman; one Braverman 1997 passage is quoted as "1–1.5 mm below the skin surface" (apparently for thicker skin / ambiguous); depth here is derived from layer thicknesses — unverified. Vessel diameters ✓web (secondary) |
| Deep plexus | at dermis–subcutis junction | – | H | Braverman |

### 4.2 Reticular dermis

| Parameter | Range | Model | Conf. | Source |
|---|---|---|---|---|
| Collagen fibril diameter | 60–120 nm (mean ~ 100 nm) | not rendered as fibrils | H | Bolognia; Ross |
| Collagen fibre bundles | 10–40 µm, occasionally 100 µm | **20 µm** bundles, gently wavy (crimp period ~ 20–100 µm) | M | Ross; Montagna |
| Orientation | interwoven, mostly parallel to the surface; a weak dominant direction follows skin tension lines. **Unverified**: Langer's (cadaver cleavage) lines and Kraissl's/relaxed skin tension lines differ on the limbs; Kraissl/RSTL lines on the forearm run roughly transverse (circumferential), whereas Langer's lines on the limbs are often drawn more longitudinal/spiral. Treat the transverse orientation as an RSTL convention, not a measured collagen statistic | ~ 60 % of bundles within ±30° of the transverse direction, all within ±15° of horizontal (artistic choice, not measured) | L (fact-check: was M) | Langer 1861; Ridge & Wright 1966; Bolognia (Kraissl lines) |
| Elastic fibres (normal) | 1–3 µm thick, branching, mainly horizontal, ~ 2–4 % dermal dry weight | **2 µm** wavy fibres, 1 per ~ 4 collagen bundles | M | Uitto 1979; Bolognia |
| Solar elastosis (dorsal forearm, chronic sun) | upper/mid reticular dermis; thick, tangled, amorphous grey-yellow masses; present in many fair adults over 30–40 | optional "sun-damage" state, OFF in the healthy baseline for a young adult | H | Weedon; Kligman 1969 |
| Ground substance | GAGs (hyaluronan, dermatan sulfate), proteoglycans (decorin, versican); water ~ 60–70 % of dermal wet weight | transparent gel, slight blue-pink | H | Bolognia |
| Collagen fraction | ~ 70–80 % of dermal dry weight (type I ~ 80–85 %, III ~ 10–15 %) | – | H | Bolognia; Uitto |

### 4.3 Resident dermal cells

| Cell | Size | Density | Model | Conf. | Source |
|---|---|---|---|---|---|
| Fibroblast (active) | spindle 20–50 µm long × 5–10 µm thick; long thin processes; nucleus 10–15 × 3–5 µm | papillary: ~ 20,000–40,000 /mm³; reticular: ~ 5,000–10,000 /mm³ | papillary **30,000**, reticular **8,000 /mm³** | L/M | Densities derived from spacing in sections (papillary cells ~ 30 µm apart, reticular ~ 50 µm apart); Ross; Montagna; Driskell & Watt 2015 (papillary vs reticular lineages) |
| Fibrocyte (quiescent fibroblast) | flatter, nucleus thin and dark | majority of reticular fibroblasts | | M | Ross |
| Mast cell | 8–20 µm round/oval, granules 0.3–1 µm metachromatic; perivascular and around adnexa | ~ 2,000–10,000 /mm³ (densest in the upper dermis) | **7,000 /mm³** | L/M | Mikhail & Miller-Milinska 1964, J Invest Dermatol (~ 7000/mm³ cited); fact-check: "Weber 1995" could not be identified — the known mapping study is Weber, Knop & Maurer 2003, Br J Dermatol (total-body mast-cell mapping); its forearm values are unverified here |
| Dermal macrophage | 15–20 µm (up to 40 µm), irregular, perivascular | ~ 1,000–5,000 /mm³ | 3,000 | L | Bolognia ch. 4; Zaba 2007 |
| Dermal dendritic cells (CD1c+, etc.) | 10–15 µm, dendrites 20–40 µm | similar order to LC per mm² surface (~ 200–600 /mm² surface), mostly upper dermis | 400 /mm² | L | Zaba 2007, J Clin Invest; Nestle 2009 |
| T lymphocytes | 7–10 µm, round, clustered perivascularly | ~ **10⁶ per cm² of skin** (all depths) = 10,000 /mm² surface; ~ 98 % in the dermis | 10,000 per mm² surface | H | Clark 2006, J Immunol 176:4431 (~ 2 × 10¹⁰ in whole skin, about twice the number in blood) ✓web |
| Plasma cells, eosinophils, neutrophils | not normally present in healthy dermis | 0 | 0 | H | Weedon (presence = inflammation) |

### 4.4 Blood cells (for vessels and disease scenarios)

| Cell | Size | Model | Conf. | Source |
|---|---|---|---|---|
| Erythrocyte (RBC) | 7.5–8.0 µm diameter, 2.0–2.5 µm thick rim, ~ 1 µm centre (biconcave) | **7.8 × 2.2 µm** | H | Ross; Hoffbrand |
| Neutrophil | 10–12 µm in smear (12–15 µm), 3–5 nuclear lobes | 12 µm | H | Ross |
| Lymphocyte | 7–10 µm (small), large ones 10–14 µm | 8 µm | H | Ross |
| Monocyte | 12–20 µm | 16 µm | H | Ross |
| Tissue macrophage | 15–25 µm (resting), up to 50–80 µm when engorged | 20 µm | M | Ross |
| Platelet | 2–4 µm disc, 0.5–1 µm thick | 2.5 µm | H | Ross |
| Blood counts per µL (= per mm³ of blood) | RBC 4–6 × 10⁶; WBC 4–11 × 10³; platelets 150–400 × 10³ | 5 × 10⁶; 7 × 10³; 250 × 10³ | H | clinical reference ranges |
| Dermal blood volume fraction | ~ 0.5–5 % (much higher in the subpapillary plexus band than the reticular dermis) | 2 % | L/M | Jacques 2013 (skin optics review); Meglinski & Matcher 2002 |
| RBCs in single capillary file | capillary lumen ~ 6 µm < RBC diameter: RBCs deform and pass in single file, ~ 1 per 8–10 µm of length | single file | H | Braverman |

---

## 5. Eccrine sweat gland (cellular detail)

| Parameter | Range | Model | Conf. | Site | Source |
|---|---|---|---|---|---|
| Gland density, forearm | ~ 100–200 /cm² anatomical; active glands ~ 100–120 /cm² | **120 /cm²** (≈ 1.2 per mm²) | M | F | Taylor & Machado-Moreira 2013, Extrem Physiol Med; Sato 1989 |
| Secretory coil location | lower reticular dermis / dermis–fat junction | at 1.0–1.5 mm depth | H | G | Sato 1989 |
| Coil overall size | ~ 0.3–0.6 mm diameter ball | 0.4 mm | M | G | Sato 1989, Rev Physiol Biochem Pharmacol |
| Secretory tubule | outer diameter 40–80 µm, lumen 10–30 µm | 60 µm OD, 20 µm lumen | M | G | Sato 1989; Ross |
| Clear cells | pyramidal, 10–15 µm, glycogen-rich, sit on BMZ/myoepithelium; intercellular canaliculi | ~ 50 % of secretory cells | H | G | Sato 1989 |
| Dark cells | lining lumen, inverted pyramids, mucin granules | ~ 50 % | H | G | Sato 1989 |
| Myoepithelial cells | spindle, 1 discontinuous layer, inside BMZ, outside clear cells | thin spindles | H | G | Ross |
| Dermal duct | bilayered cuboidal (basal/peripheral + luminal cells with cuticle), outer diameter ~ 30–40 µm, lumen ~ 10–20 µm, straight-ish | 35 µm OD | M | G | Ross; Bolognia |
| Acrosyringium | intraepidermal, spiral, single layer of luminal cells + outer ring; enters at a rete ridge (not a papilla); spirals more tightly with a thicker SC; opens as a pore ~ 20–60 µm | 2–3 helical turns in the viable epidermis, ~ 1 turn in SC | H | Bolognia; Ross |

---

## 6. Subcutaneous fat (cellular)

| Parameter | Range | Model | Conf. | Source |
|---|---|---|---|---|
| Adipocyte diameter | 50–150 µm (mean ~ 80–110 µm in subcutaneous abdominal; forearm limb fat similar or slightly smaller) | **90 µm** | M | Laforest 2015, Crit Rev Clin Lab Sci (review of adipocyte size; fact-check: was garbled as "Fang 2015 (Laforest)"); Ross. Forearm-specific adipocyte size: unverified |
| Adipocyte shape | polyhedral when packed (not spheres); one lipid droplet with a thin rim of cytoplasm (≤ 1 µm) and a flattened crescent nucleus at the edge | polyhedra (Voronoi foam) | H | Ross |
| Lobule size | primary lobules ~ 1 mm; septa 10–50 µm fibrous, carrying vessels and nerves | 1 mm lobules, 20 µm septa | M | Bolognia ch. 100; Weedon |
| Capillaries | each adipocyte touches ≥ 1 capillary | network | M | Ross |
| Adipocytes per mm³ | ~ 1,500–3,000 (at 90 µm diameter, ~ 2,600 in a packed foam) | 2,500 | derived | from volume: (4/3)π(45 µm)³ ≈ 3.8 × 10⁵ µm³ |

---

## 7. Resident microbiome

| Organism | Location | Size | Density | Model | Conf. | Source |
|---|---|---|---|---|---|---|
| *Staphylococcus epidermidis* (+ other CoNS) | skin surface, between and under loose corneocytes, follicle openings | coccus 0.5–1.5 µm (mean ~ 1 µm), grape-like clusters | dry forearm: ~ 10²–10⁴ CFU/cm² (surface culture; culture undercounts, molecular estimates for skin generally run 10⁴–10⁶ cells/cm², dry sites at the low end) | **10³/cm²** → 50–250 microcolonies of 4–20 cells per cm², i.e. one every ~ 0.6–1.4 mm (fact-check: was "every few mm") | M/L | Grice 2009, Science (forearm = dry site); Kong & Segre 2012 |
| *Cutibacterium acnes* | anaerobic, in hair follicle infundibulum and sebaceous duct, not on the open surface | rod (pleomorphic) 0.4–0.7 × 1–5 µm | low on dry forearm (sebum-poor); high in sebaceous sites | small colony in follicle canal only | M | Grice 2009; Byrd 2018, Nat Rev Microbiol |
| *Corynebacterium* spp. | surface, more in moist sites | rods 0.5 × 1–3 µm | minor on forearm | optional | M | Grice 2009 |
| *Malassezia* yeast | surface and follicle ostia | 2–5 µm oval | low on dry forearm | optional | M | Findley 2013, Nature |
| Demodex mites | face, not forearm | 0.2–0.4 mm | rare/absent on forearm | **do not show** | M | Lacey 2009 |

Implication: a 0.5 × 0.5 mm patch (0.0025 cm²) of dry forearm would carry about
2–3 bacteria at the model density (range ~ 0–25 across 10²–10⁴/cm²; fact-check: was "2–25"). Note Grice 2009 sampled the **volar** forearm. A
realistic model shows a sparse, patchy surface, not a carpet of bacteria.

---

## 8. Natural in-vivo colours (not H&E stains)

These are suggestions for rendering living, unstained tissue as seen in a fresh
surgical cut or under a stereo microscope. Use them with PBR translucency or
subsurface scattering. Note the two-layer appearance: surface colour comes from
melanin (epidermis) plus haemoglobin (papillary vessels), seen through the
translucent SC.

| Tissue | Appearance | Hex (sRGB) | Opacity / SSS hint | Conf. |
|---|---|---|---|---|
| Stratum corneum, dry | translucent, faintly yellow-white, matt, with whitish flakes at edges | `#EFE4D2` | alpha 0.25–0.35; whitens (`#F7F3EC`) when dry/scaly; nearly clear when hydrated | M |
| Viable epidermis, lightly tanned | translucent warm beige; the tan sits in the basal layer | `#E6C3A5` | alpha 0.5, SSS radius ~ 0.1 mm | M |
| Basal layer melanin band (tanned FP II–III) | thin tan-brown line | `#A9764F` | | M |
| Melanosome / melanin cap | dark brown (eumelanin); red-brown with pheomelanin | `#4B2E1E` eu / `#8A4A2B` pheo | | M |
| Whole-skin surface (lightly tanned dorsal forearm) | light olive-peach | `#D9A884` (range `#E3B994`–`#C99572`) | | M |
| Papillary dermis | pink (from capillary blood) | `#E8B2A6` | SSS red | M |
| Reticular dermis | pearly, glistening white with slight pink-cream | `#F1E5DC` | fairly opaque | H |
| Collagen bundle (close-up) | white, silky, slightly translucent | `#F4EEE6` | | M |
| Elastic fibres | yellowish (elastin is yellow in bulk) | `#E8D49A` | | M |
| Solar elastosis | grey-yellow amorphous | `#CFC08C` | | M |
| Subcutaneous fat | bright buttery yellow; lobules glisten | `#F0CD6B` (range `#F2D27E`–`#E8BD4F`) | translucent lobules | H |
| Fibrous septa / fascia | silvery white | `#ECE9E3` | | H |
| Arteriole (oxygenated blood) | bright red | `#C0282D` | | H |
| Venule (deoxygenated) | dark red-purple | `#6E1F2E` | | H |
| Capillary (wall + blood) | pink-red thread | `#D25A5A` | | M |
| Red blood cell (single) | single RBCs look pale orange-red, not dark | `#D8584A` | alpha 0.8 | M |
| Nerves | glistening white, cord-like | `#F5F1E6` | | H |
| Sweat gland coil | pale pinkish-tan | `#E7C5B4` | | L |
| Hair (light strawberry blonde) | pale golden copper | `#D9A36A` (tip `#E8C08A`) | | M |
| Sebum | clear to pale yellow oil | `#F3E6B3` alpha 0.4 | | M |
| Cells (individual, unstained) | nearly colourless, refractile; nuclei slightly denser grey | cytoplasm `#F2E6E0` alpha 0.15; nucleus `#B8A6B8` alpha 0.4 | | L — artistic convention; real living cells are near-transparent |

Optional teaching toggle: "H&E view". Nuclei `#3B2A7A`, cytoplasm and collagen `#E58FB6`, SC `#F2A3C6`, RBC `#E0335A`.

---

## 9. Vertical column: cells per layer

A column of 30 × 30 µm (about the footprint of one surface corneocyte). Derived
from the model values above; conf. M/L.

| Layer | Cells stacked vertically | Cells per layer in the 30 × 30 µm footprint | Total in column |
|---|---|---|---|
| SC | 16 | ~ 0.8 (900 ÷ 1100 µm²; fact-check: was 0.6) | ~ 16 cell profiles (anucleate) |
| SG | 3 | ~ 1.8 (900 ÷ 490 µm²; was 1.5) | ~ 5 |
| SS | 4 (fact-check: was 6) | ~ 3.5 (lower, 18 µm) to 2 (upper, 22 µm) | ~ 11 |
| SB | 1 | ~ 9 (10,000 /mm² × 900 µm²) | ~ 9 basal (+ ~ 1 melanocyte per column: 1,200 /mm² × 900 µm² = 1.1; fact-check: was "every second column") |
| Total viable epidermis | ~ 8 cells deep (fact-check: was ~ 10) | | ~ 25 nucleated cells |

This loosely matches the epidermal proliferative unit idea: ~ 10 basal cells feed one
column topped by a single wide corneocyte (Potten 1974; Christophers 1971). Caveat:
the neat stacked columns were described in **mouse** (ear/dorsal) epidermis; human
epidermis is not organised into regular columns, so do not render tidy stacks.

---

## 10. Instance budget: cells in a 0.5 × 0.5 mm patch

Patch area = 0.25 mm². Depth through the full dermis 1.1 mm (volume 0.275 mm³);
fat below it given per 1 mm of depth. All numbers are **derived** from the model
values above (conf. L/M); round them for instancing.

| Population | Derivation | Count in patch |
|---|---|---|
| Corneocytes | 0.25 mm² ÷ 1100 µm² × 16 layers | **~ 3,600** |
| Granular cells | 0.25 mm² ÷ 490 µm² (25 µm hexagon) × 3 | **~ 1,500** |
| Spinous cells | 0.25 mm² ÷ ~ 300 µm² × 4 (× 1.2 for rete undulation) | **~ 4,000** (fact-check: was 6,000 with 6 layers) |
| Basal keratinocytes | 10,000 /mm² × 0.25 × 1.2 (undulation) | **~ 3,000** |
| … of which mitotic now | 0.3 % | **~ 9** |
| … of which stem cells | ~ 10 % | **~ 300** |
| Melanocytes | 1,200 /mm² × 0.25 | **~ 300** |
| Langerhans cells | 600 /mm² × 0.25 | **~ 150** |
| Merkel cells | only if the patch has a touch dome | **0 (or ~ 30)** |
| Intra-epidermal T cells | ~ 100 /mm² × 0.25 | **~ 25** |
| Melanosomes | ~ 50–200 per basal keratinocyte cap in a tanned FP II–III | **~ 3 × 10⁵** (render as a texture/particles, not meshes) |
| Dermal papillae | 70 /mm² × 0.25 | **~ 18** |
| Capillary loops | 1 per papilla | **~ 18** |
| Capillary endothelial cells | ~ 200 µm loop ÷ 25 µm × ~ 1.5 cells round | **~ 200–250** |
| Fibroblasts | papillary 0.025 mm³ × 30,000 + reticular 0.25 mm³ × 8,000 | **~ 2,750** |
| Mast cells | 0.275 mm³ × 7,000 (L confidence) | **~ 1,900** (could be ~ 600–2,500) |
| Dermal macrophages | 0.275 × 3,000 | **~ 800** |
| Dermal dendritic cells | 400 /mm² × 0.25 | **~ 100** |
| Dermal T cells | 10,000 /mm² surface × 0.25 | **~ 2,500** |
| RBCs in dermal vessels | 0.275 mm³ × 2 % blood × 5 × 10⁶ /mm³ | **~ 27,000** (mostly in subpapillary plexus venules; use instancing, or show flow only in a few vessels) |
| WBCs in vessels | 0.0055 mm³ × 7,000 | **~ 40** |
| Platelets in vessels | 0.0055 × 250,000 | **~ 1,400** |
| Eccrine glands | 1.2 /mm² × 0.25 | **~ 0.3** (place one gland deliberately in the patch shown at cell scale) |
| Adipocytes | 0.25 mm² × 1 mm × 2,500 /mm³ | **~ 625 per mm of fat depth** |
| Surface bacteria | 10³ /cm² × 0.0025 cm² | **~ 2–3** (range 0–25; fact-check: was "2–25") |

Total nucleated tissue cells in a 0.25 mm² full-thickness column (epidermis +
dermis, excluding corneocytes, blood and fat): ~ **17,000** (1,500 SG + 4,000 SS +
3,000 SB + 300 + 150 + 25 + ~ 225 endothelial + 2,750 + 1,900 + 800 + 100 + 2,500;
fact-check: was ~ 22,000, which counted the anucleate corneocytes as nucleated and
used 6 spinous layers). Plus ~ 3,600 anucleate corneocytes. Including RBCs:
~ **48,000** cell bodies. At 1 cm² the counts are × 400 (≈ 7 million nucleated
cells + ≈ 1.4 million corneocytes + ≈ 11 million RBCs),
so **cell-level rendering must be restricted to a "zoom window"** of about
0.5 × 0.5 mm or smaller.

---

## 11. Myths to avoid (common textbook-diagram errors)

1. **Meissner corpuscles in hairy forearm skin.** They belong to glabrous skin
   (fingertips, palms, soles, lips). Hairy skin uses hair-follicle lanceolate
   endings, touch domes (Merkel) and free endings. Do **not** draw Meissner
   corpuscles in this model. (H; Bolognia; Zimmerman 2014, Science)
2. **Pacinian corpuscles in the dermis of the dorsal forearm.** They sit deep in the
   subcutis (mostly hands, feet, joints, periosteum, mesentery). They are
   uncommon under forearm skin. If shown, place one deep in fat or at fascia,
   1–4 mm long. (M)
3. **"Stratum lucidum" in forearm skin.** It exists only in thick glabrous skin
   (palms/soles). Do not draw it. (H; Ross)
4. **Spinous "spines" as a living feature.** They are shrinkage artefacts of
   fixation. Living spinous cells abut closely. (H)
5. **Melanocytes ringed by a white halo.** The clear halo is a fixation
   artefact. (H)
6. **Darker skin = more melanocytes.** Density is similar across skin types;
   melanosome size, number, packaging and melanin type differ. (H; Szabó 1969)
7. **Uniform "brick" corneocytes stacked in neat columns of identical cubes.**
   Corneocytes are very thin (~ 0.3–1.5 µm, model 1 µm) wide polygons (~ 38 µm):
   an aspect ratio of ~ 30–40:1 (fact-check: was "~ 50:1"). Diagrams usually draw them 5–10× too thick. They overlap like
   offset shingles with interdigitated edges. (H)
8. **Dense rete ridges like a sawtooth everywhere.** Forearm rete ridges are
   shallow and widely spaced compared with palm, sole or back skin. (M)
9. **Big blood vessels in the papillary dermis.** Only capillary loops (6 µm
   lumen) are in the papillae; arterioles/venules lie in the subpapillary plexus
   (~ 0.3 mm deep) and the deep plexus. (H; Braverman 1997)
10. **Sweat glands opening into hair follicles.** Eccrine ducts open directly on
    the surface via the spiral acrosyringium. Apocrine glands (which open into
    follicles) are **not** found on the forearm (axilla, anogenital region,
    areola/nipple, plus modified apocrine glands of the eyelid and ear canal). (H)
11. **Huge sebaceous glands on forearm hair.** Forearm vellus/intermediate hairs
    have small sebaceous glands; large ones belong to face, scalp and upper
    trunk. (M — see sibling follicle report)
12. **Fat as round spheres floating in space.** Packed adipocytes are polyhedral,
    forming a foam with thin septa. (H)
13. **Bacteria carpeting the skin.** On dry forearm skin, bacteria are sparse
    (~ 10²–10⁴/cm²). Densities ≥ 10⁶/cm² apply to sebaceous/moist sites. (M)
14. **Demodex mites on the forearm.** They live in facial follicles. (M)
15. **Colours from H&E slides used for "real" skin.** Living dermis is pearly
    white, not pink-purple; fat is yellow, not white; SC is translucent, not
    pink. (H)
16. **Langerhans cells in the basal layer.** They sit in the mid spinous layer.
    Melanocytes and Merkel cells are the basal residents. (H)
17. **Capillaries drawn as wide as several RBCs.** Lumen ≈ 6 µm: RBCs pass in
    single file and deform. (H)
18. **Equal-sized cells in all layers.** Basal ~ 9 µm wide, spinous ~ 18 µm,
    granular ~ 25 µm, corneocytes ~ 38 µm: cells grow wider and flatter upward. (H)
19. **Epidermal "replacement every 28 days" as an exact rule.** Total turnover is
    ~ 4–8 weeks and rises with age. (M)

---

## 12. Recommendations for the 3D model

1. **Units**: model space in micrometres (1 unit = 1 µm), or millimetres with
   explicit LOD scaling. Keep float precision in mind: a 10 mm block at µm units
   is 10,000 units across; use a floating origin or a separate cell-scale scene.
2. **Levels of detail (LOD)**:
   - LOD0 (whole block, 10 mm): layers as textured slabs at true thickness (SC
     18 µm and epidermis 75 µm are hairline-thin at this scale; that is accurate,
     and the UI should say "zoom in" rather than exaggerate them). If an
     exaggerated "schematic" mode is offered, label it clearly with its scale
     factor.
   - LOD1 (~ 1 mm): rete undulation, papillae, capillary loops, collagen bundles,
     glands, follicle, fat lobules.
   - LOD2 (~ 100–200 µm, the "zoom window" of 0.5 × 0.5 mm or less): instanced
     cells, using the counts in section 10.
   - LOD3 (~ 10–30 µm): single-cell detail (desmosomes, melanosome caps,
     keratohyalin, lamellar bodies, RBCs deforming in a capillary).
3. **Instancing**: all keratinocyte layers via `InstancedMesh` with per-instance
   scale/flattening driven by depth (cell width 9 → 18–22 → 25 → 38 µm; thickness
   12 → 10–8 → 3 → 1.0 µm; fact-check: was 12 → 15 → 4 → 0.7, which did not sum to
   the measured 57 µm viable epidermis / 18 µm SC). Use a Voronoi tessellation per layer so cells tile
   without gaps; offset layers so corneocytes overlap like shingles.
4. **Melanin**: render melanosomes as a GPU particle field or a texture on
   supranuclear-cap meshes, not as meshes (~ 3 × 10⁵ in the window). The tanned
   baseline uses factor 1.5×; the "tan" scenario animates 1.0 → 2.0× with dendrite
   growth over a 7–10 day timeline, and fades over ~ 40 days.
5. **Turnover clock**: drive the cell conveyor at true relative speed: basal →
   top SG 14 days; SC transit 14 days; 1 corneocyte layer shed per day. A time
   slider (days) is more honest than an arbitrary speed.
6. **Disease and injury states should alter these exact parameters** (show, not
   tell):
   - *Psoriasis*: transit 4–7 days, viable epidermis 3–5× thicker, elongated rete,
     parakeratosis (nuclei retained in SC), SG lost, dilated tortuous capillary
     loops close to the surface, neutrophil microabscesses in SC.
   - *Atopic dermatitis / dry skin*: SC lipid lamellae disrupted (gaps), fewer
     ceramides, corneocytes lifting at edges, spongiosis (widened gaps between
     spinous cells), more T cells and mast-cell degranulation, scratching
     excoriations.
   - *Sunburn*: "sunburn cells" (apoptotic, shrunken, eosinophilic keratinocytes
     with pyknotic nuclei) in the spinous layer at 24 h, vasodilation, LC
     depletion (~ 50 %).
   - *Chronic photoaging (dorsal forearm is a classic site)*: solar elastosis,
     thinner disorganised collagen, flattened DEJ, irregular melanocyte
     distribution, fewer LCs.
   - *Cut*: show RBC extravasation, platelet plug, fibrin mesh (fibres ~ 0.1–0.5
     µm), neutrophils arriving within hours and peaking at ~ 24–48 h (fact-check:
     was "arriving at 6–24 h"), macrophages peaking at 2–3 days, keratinocyte
     migration from the edges starting at ~ 24 h (re-epithelialisation rate
     **unverified**: published figures range roughly 0.1–1 mm/day per edge
     depending on wound type and species; was stated as 0.5–1 mm/day), fibroblast-rich granulation tissue at 3–7 days, scar with parallel
     collagen and no rete or adnexa after weeks.
   - *Skin care*: moisturiser/occlusive film on SC (petrolatum ~ 5–20 µm film),
     humectant swelling corneocytes (thickness 1.0 → ~ 1.3 µm, SC thickening
     roughly 20–40 % on full hydration; magnitude unverified), ceramide creams
     refilling lamellar gaps, sunscreen film (~ 2 mg/cm² ≈ 20 µm film when applied
     as directed; typical real use ~ 0.5–1 mg/cm²), exfoliation removing the top
     disjunctum layers, retinoid thickening of the viable epidermis and
     compacting SC.
7. **Colour**: use the in-vivo palette in section 8 by default; offer an "H&E"
   toggle for students comparing with slides.
8. **Labels to anchor** (cell-scale): corneocyte, lipid lamellae, corneodesmosome,
   granular cell + keratohyalin, lamellar body, tight-junction layer (SG2),
   spinous cell + desmosome, basal cell (stem/TA), mitotic figure, melanocyte +
   dendrite, supranuclear melanin cap, Langerhans cell, Merkel cell (touch dome
   only), basement membrane, hemidesmosome, dermal papilla, capillary loop + RBC,
   pericyte, fibroblast, collagen bundle, elastic fibre (oxytalan/elaunin),
   mast cell, macrophage, T cell, eccrine clear/dark/myoepithelial cells,
   acrosyringium, adipocyte, S. epidermidis, C. acnes.
9. **Honesty about uncertainty**: surface low-confidence numbers (dermal cell
   densities, blood fraction, stem cell fraction) as "estimate" in the info
   panel.

---

## Open questions

1. The exact forearm SC layer count in Ya-Xian 1999 (full text not checked);
   16 ± 4 comes via a secondary citation of Kobayashi & Tagami 2004. Volar vs
   dorsal is not separated.
2. A dorsal-forearm-specific melanocyte density per mm² was not confirmed; the
   pooled meta-analysis mean (~ 955/mm²) plus sun-exposure uplift supports
   1,000–1,500/mm².
3. Dermal fibroblast and mast-cell densities per mm³ are poorly standardised
   (most papers count per mm² of section); treat as order-of-magnitude.
4. Dermal papilla density for the forearm by RCM varies with age and method
   (~ 50–100/mm²).
5. Basal cell-cycle time in normal human epidermis has conflicting estimates
   (~ 50 h to > 200 h).
6. Whether to model the dorsal forearm of a young adult (no elastosis) or a
   middle-aged adult (some elastosis, common on this site) is a product
   decision.

---

## Fact-check log

Adversarial review (dermatopathology lens), 2026-12-21. Web search was available;
items marked ✓web were confirmed against an abstract or bibliographic record,
not always the full text.

### Corrections made

1. **Viable-epidermis layer arithmetic (internal inconsistency, most important).**
   The original model (basal 12 µm + 6 isodiametric 18 µm spinous layers + 3 × 4 µm
   granular) needs ~ 120 µm, but the measured viable epidermis at this site is
   56.6 µm. Spinous layers cut from 6 to 4, spinous cells made flattened
   (18 × 10 µm lower, 22 × 8 µm upper), granular cells 3 µm thick. Now sums to 57 µm.
   Knock-on changes: section 9 column (~ 8 cells deep, ~ 25 nucleated cells),
   section 10 spinous count (6,000 → 4,000), recommendation 3 thickness ladder.
2. **SC arithmetic.** 16 layers × (0.7 µm + 0.07 µm) = 12 µm, not the 18 µm measured.
   Corneocyte model thickness raised to 1.0 µm (range widened to 0.3–1.5 µm);
   myth 7 aspect ratio changed from ~ 50:1 to ~ 30–40:1; humectant swelling
   re-based (1.0 → ~ 1.3 µm).
3. **Basal cell cycle misattribution.** The file said Weinstein 1984 revised the
   normal cycle to ~ 50–60 h. Weinstein, McCullough & Ross 1984 actually report
   Tc ≈ 311 h for normal vs 36 h psoriatic ✓web. Model value 100 h → ~ 300 h, conf. L/M.
   Psoriasis comparison downgraded H → M (the "faster cycle" explanation is contested).
4. **Bauer 2001 mis-described** as in-vivo confocal on (implicitly) forearm skin.
   It is a stereological (optical disector) study of breast-skin cryosections:
   1 LC : 53 other epidermal cells (≈ 1.9 %) ✓web. LC fraction model 3 % → 2 %
   (also consistent with ~ 600 LC/mm² over ~ 30,000 nucleated epidermal cells/mm²).
5. **Epstein & Munderloh 1978 mis-cited** for papillary enrichment of collagen III;
   its title states type I and III at all dermal levels ✓web. Claim kept as
   immunostaining-based (Meigel 1977) and the 20–30 % vs 10–15 % split marked unverified.
6. **Subpapillary plexus depth** "0.3–0.4 mm, H, Braverman" — depth not found in
   Braverman; one Braverman 1997 passage is quoted with a 1–1.5 mm figure ✓web
   (contradictory). Re-derived from layer thicknesses (~ 0.15–0.4 mm), conf. H → M.
   Vessel diameters (17–26 µm arterioles, 12–35 µm venules) confirmed via a secondary
   review ✓web.
7. **Age thinning of epidermis.** Sandby-Møller 2003 (the file's own key source) found
   no correlation of epidermal thickness with age ✓web; text now says so.
8. **Melanosome volume fraction** 1–3 % (model 2 %) understated Jacques' estimate
   for light-skinned adults (1.3–6.3 %); range corrected, model 3 %.
9. **Langer/Kraissl orientation.** Conflated Langer's cleavage lines with Kraissl/RSTL
   lines; downgraded to L and flagged as unverified convention.
10. **Citation fixes:** "Fang 2015 (Laforest)" → Laforest 2015; "Weber 1995" not
    identifiable → flagged, likely Weber, Knop & Maurer 2003 Br J Dermatol;
    "Machado 2010" as corneocyte-area source flagged unverified; Halprin 1972
    figures flagged unverified.
11. **Section 9 column arithmetic:** SC coverage 0.6 → 0.8, SG 1.5 → 1.8,
    melanocytes "1 every second column" → ~ 1 per column (1,200/mm² × 900 µm² = 1.1).
    Added caveat that ordered EPU columns are a mouse finding.
12. **Section 10 totals:** "~ 22,000 nucleated" included anucleate corneocytes and
    6 spinous layers; now ~ 17,000 nucleated + ~ 3,600 corneocytes; × 400 per cm²
    ≈ 7 million nucleated (was 9 million).
13. **Bacteria:** 10³/cm² × 0.0025 cm² = 2.5, so the patch carries ~ 2–3 (not "2–25");
    microcolony spacing at that density is ~ 1 mm, not "every few mm". Noted Grice
    2009 sampled the volar forearm and that culture undercounts.
14. **Wound healing:** neutrophils arrive within hours and peak 24–48 h;
    re-epithelialisation rate 0.5–1 mm/day marked unverified (range ~ 0.1–1 mm/day).
15. **Apocrine distribution** list completed (anogenital, eyelid/ear modified glands).
16. **IENFD on forearm** "similar or a little higher than distal leg" marked unverified.

### Verified as correct (or acceptable)

- Sandby-Møller 2003, dorsal forearm: SC 18.3 ± 4.9 µm, cellular epidermis
  56.6 ± 11.5 µm, total 74.9 ± 12.7 µm (71 subjects, fixed biopsies) ✓web. Note:
  fixed-section SC thickness is subject to processing artefact.
- Pooled melanocyte density ~ 955/mm² (all sites, meta-analysis PMC5685878) ✓web;
  sun-exposed sites higher (Takano 2010) ✓web. No dorsal-forearm-specific density was
  found, so 1,200/mm² remains M.
- Melanocyte density independent of ethnicity; 1:36 epidermal melanin unit; melanosome
  clustering in light skin; supranuclear caps (Kobayashi 1998); pheomelanin presence
  (Thody 1991) — consistent with standard texts.
- Lipid lamellae LPP ~ 13 nm / SPP ~ 6 nm; ceramide:cholesterol:FFA mass split;
  desquamation arithmetic (≈ 9 × 10⁴ corneocytes/cm²/day); SC transit ~ 14 days
  (Baker & Kligman 1967); surface pH 4.5–5.5 (Lambers 2006).
- Tight junctions in SG2 and the tetrakaidecahedral SG cell shape (Yokouchi 2016;
  Kubo 2009).
- BMZ dimensions, anchoring fibrils (Keene 1987), oxytalan/elaunin orientation
  (Cotta-Pereira 1976).
- Skin T-cell numbers: ~ 10⁶/cm², ~ 2 × 10¹⁰ whole skin (Clark 2006) ✓web (in source file).
- Mast cells ~ 7,000/mm³ (Mikhail & Miller-Milinska 1964) — classic figure, L/M.
- RBC, platelet, WBC sizes; blood-count arithmetic for the patch.
- Sunscreen 2 mg/cm² ≈ 20 µm film (density ~ 1 g/cm³); real use 0.5–1 mg/cm².
- Myths list: Meissner corpuscles absent from hairy skin, no stratum lucidum,
  spinous "spines" and melanocyte halos are fixation artefacts, LCs suprabasal,
  Demodex not a forearm resident — all correct.

### Still unverified (left in place, flagged)

Corneocyte layer count for dorsal (vs volar) forearm; dermal papilla density
(50–100/mm²); papillary dermis thickness (60–150 µm, general data); eccrine
secretory-tubule diameter and forearm gland density; fibroblast, macrophage and
dermal DC densities per mm³; delayed-tanning peak timing; re-epithelialisation rate.
