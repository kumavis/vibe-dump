# Skin Deep: macro / tissue-scale anatomy of dorsal forearm skin

Scope: everything visible at roughly 0.05 to 10 mm scale inside a nominal 1 x 1 x 1 cm block of skin from the **dorsal (extensor, hair-bearing, sun-exposed) forearm**, mid-shaft, of a healthy adult (about 25 to 45 y), lightly tanned Caucasian skin (Fitzpatrick II to III), lean-normal BMI.

## How to read this

- **Range**: the published or usual range for healthy adults. **Model**: the single value the 3D model should use.
- **Confidence**: **H** = several concordant sources and/or site-specific measurement. **M** = solid general data, or site-specific data from a single study. **L** = extrapolated, sparse or debated; treat it as a reasonable placeholder.
- **Site-specific?** "DF" = measured at the dorsal forearm. "F" = forearm, side unspecified or volar. "Gen" = general or other-site data used as a fallback.
- Sources are textbooks (Bolognia *Dermatology* 4th ed.; *Fitzpatrick's Dermatology* 9th ed.; Weedon's *Skin Pathology*; McKee's *Pathology of the Skin*; Ross & Pawlina *Histology*; Montagna & Parakkal *The Structure and Function of Skin*), or primary papers cited by first author and year. Web search during this task confirmed the Sandby-Moller 2003 stratum corneum value and the Taylor & Machado-Moreira 2013 eccrine density. A 2022 ultrasound study also gave the posterior-forearm superficial fascia thickness; I found it through search but did not pin down the citation. All other values come from domain knowledge, and their confidence is lowered where appropriate.

---

## 1. Layer stack (vertical proportions)

| Layer | Range | Model value | Conf. | Site | Source / note |
|---|---|---|---|---|---|
| Stratum corneum (SC) | 11 to 25 um (histology; it swells about 2 to 3x when hydrated) | **18 um** | H | DF | Sandby-Moller 2003 (Acta Derm Venereol): 18.3 +/- 4.9 um at the dorsal forearm (11.0 um shoulder, 14.9 um buttock). Number of SC cell layers about 15 to 20 (Ya-Xian 1999, general). |
| Viable (cellular) epidermis | 45 to 75 um | **57 um** | H | DF | Sandby-Moller 2003 (verified): 56.6 +/- 11.5 um cellular epidermis at the dorsal forearm (70.3 shoulder, 81.5 buttock). Lintzeri 2022 meta-analysis (J Eur Acad Dermatol Venereol 36:1191) gives pooled site values; forearm total in the about 60 to 80 um range (exact pooled forearm value unverified). |
| **Total epidermis** (SC + viable; mean thickness, averaged over the undulating DEJ) | 60 to 100 um | **75 um** | H | DF | 18.3 + 56.6 = 74.9 um (Sandby-Moller 2003). About 0.75% of the 1 cm cube height. Thicker at the rete ridges (interpapillary) and thinner over the dermal papilla tips. |
| Stratum lucidum | absent | **0** | H | Gen | Present only in thick (palmoplantar) skin. |
| Stratum granulosum | 1 to 3 cell layers (about 3 to 8 um) | 2 layers | H | Gen | Ross; Bolognia ch. 1 |
| Stratum spinosum | about 4 to 8 cell layers | 5 to 6 layers | M | Gen | Thin-skin values |
| Stratum basale | 1 layer (about 8 to 10 um) | 1 layer | H | Gen | |
| Basement membrane zone | 0.05 to 0.1 um (lamina densa); about 0.5 to 1 um PAS-positive zone in light microscopy | draw as a 1 um line | H | Gen | Too thin to see at block scale; show it only in zoom. |
| Papillary dermis (including dermal papillae) | 80 to 250 um | **150 um** | M | Gen to DF | Bolognia; Weedon. In sun-exposed adults the upper dermis gradually turns into solar elastosis (see 1a). |
| Reticular dermis | 0.8 to 1.4 mm | **1.05 mm** | M | F | Derived as total dermis minus papillary. |
| **Total dermis** (dermo-epidermal junction to fat) | 0.9 to 1.6 mm (20 MHz ultrasound, dorsal > volar) | **1.2 mm** | M | F/DF | High-frequency ultrasound studies of forearm skin (e.g. Seidenari 1994; de Rigal 1989; Gniadecka & Jemec 1998). Dorsal forearm skin is consistently thicker than volar (volar about 0.9 to 1.1 mm). Men > women by about 10 to 20%. |
| **Total skin** (epidermis + dermis) | 1.0 to 1.7 mm | **1.28 mm** | M | F | |
| Hypodermis (subcutaneous adipose tissue) | 2 to 8 mm in lean-normal adults. Men often 2 to 4 mm; women often 4 to 8 mm. Over 10 mm in obesity. | **3.5 mm** | M/L | Gen to F | Forearm skinfold and ultrasound data (forearm skinfolds about 4 to 10 mm = double fold incl. skin). I found no dedicated reference table for the dorsal forearm; the model value assumes a lean-to-average adult. Make it a slider. |
| - superficial adipose tissue (SAT) | 1.5 to 4 mm | **2.3 mm** | L | Gen | Stecco 2016 (fascial anatomy): honeycomb of vertical retinacula and big lobules |
| - superficial (membranous) fascia | 0.3 to 0.6 mm | **0.4 mm** | L/M (citation unverified) | DF | "2022 upper-limb ultrasound study": posterior forearm superficial fascia 0.41 +/- 0.10 mm. **UNVERIFIED: no author/journal identified; do not cite in the app until the reference is pinned down.** |
| - deep adipose tissue (DAT) | 0.3 to 1.5 mm (thin in the forearm) | **0.8 mm** | L | Gen | Stecco: flatter lobules and oblique, loose septa; this is the sliding layer |
| Deep (antebrachial) fascia | 0.5 to 1.0 mm | **0.7 mm** | M | F | Stecco 2008/2011: the deep fascia of the limbs is about 1 mm on average, built from 2 to 3 collagen sublayers at different angles. The antebrachial fascia is thinner distally. |
| Depth at which the deep fascia begins | 3.5 to 9 mm | **about 4.8 mm** | M/L | derived | 1.28 + 3.5 mm |
| Depth at which muscle begins (epimysium) | 4 to 10 mm | **about 5.5 mm** | M/L | derived | Mid-shaft dorsal forearm: extensor digitorum (central), ECRL/ECRB and brachioradialis (radial side), extensor carpi ulnaris (ulnar side). A thin areolar plane lies between the fascia and the epimysium. |
| Muscle in the block | 0 to 6 mm | **about 4.5 mm** | M/L | derived | Fills the rest of the 10 mm cube in a lean adult |

### 1a. Photoaging and age (relevant for disease and care demonstrations)
| Feature | Value | Conf. | Source |
|---|---|---|---|
| Solar elastosis (dorsal forearm, adults over about 40 with sun exposure) | Band of amorphous basophilic material in the upper and mid dermis, separated from the epidermis by a **grenz zone** of normal collagen about 50 to 100 um thick | M | Weedon; McKee; Bolognia ch. 101 |
| Subepidermal low-echogenic band (SLEB) on ultrasound | Thickens with age and sun exposure; very characteristic of the dorsal forearm | M | Gniadecka 1998; de Rigal 1989 |
| Rete ridge flattening with age | Interdigitation amplitude falls by about 50% or more by the 7th to 8th decade; the DEJ becomes almost flat | M | Lavker 1979/1987; Montagna |
| Epidermal thinning with age | About 6% per decade (viable epidermis) | L/M | Widely quoted rate (Bolognia-level general data). Lintzeri 2022 confirms thinner epidermis in aged skin. The "6% per decade" figure is **unverified** against a primary source and is not a Sandby-Moller 2003 result as far as verified. |

### 1b. Dermo-epidermal junction (rete ridges / dermal papillae)
| Parameter | Range | Model | Conf. | Source / note |
|---|---|---|---|---|
| Rete ridge / papilla interdigitation amplitude (young adult forearm) | 20 to 80 um | **40 um** | M/L | Gen and F. Forearm is "fairly flat": far shallower than the palm (about 100 to 200 um). Confocal microscopy (RCM) of the forearm shows small dermal papillae as "rings" (Huzaira 2001; Sauermann 2002). |
| Papilla centre-to-centre spacing | 70 to 150 um | **110 um** | L/M | Derived from capillary loop density |
| Dermal papilla density | 40 to 100 /mm^2 | **70 /mm^2** | L/M | RCM forearm studies. It falls with age. |
| Morphology | Irregular, short, rounded papillae. **Not** the long parallel ridges of glabrous skin. | (H) | Montagna; Bolognia |

### 1c. Surface microrelief (skin "texture")
| Parameter | Range | Model | Conf. | Source / note |
|---|---|---|---|---|
| Primary lines (furrows) depth | 20 to 100 um (young adult forearm about 30 to 60 um; deeper with age) | **45 um** | M/L | Profilometry literature (e.g. Lévêque; Hashimoto 1974; Corcuff 1980s replica studies). Primary lines run in 2 to 3 main directions, roughly aligned with the forearm's tension lines. |
| Primary furrow width | 20 to 100 um | **50 um** | L | |
| Secondary lines depth | 5 to 40 um | **15 um** | L | They subdivide the plateaus. |
| Tertiary / quaternary lines | 0.5 to 5 um (cell borders) | texture only | L | |
| Polygon (plateau) size | 0.2 to 1.0 mm across (rhomboid / triangular facets) | **0.5 mm** | M/L | Forearm "dermatoglyphic" polygons. They become larger, less regular and anisotropic with age and photodamage. |
| Polygons per cm^2 | about 100 to 2,500 (geometric consequence of 0.2 to 1.0 mm facets); typical young forearm about 300 to 1,000 | **about 400 to 450** (0.5 mm facets give 400 /cm^2) | L | derived |
| Where hair emerges | At furrow intersections ("nodes") | (M) | Montagna; Hashimoto 1974 |
| Where sweat pores open | On or near the crests and plateaus, often at the edges of furrows. Usually *not* at the hair nodes. | (L/M) | Montagna; replica microscopy |
| RSTL (relaxed skin tension lines) on the dorsal forearm | RSTL (Borges; essentially Kraissl wrinkle lines) run roughly **transversely / obliquely around** the forearm, perpendicular to the pull of the extensors | M | Borges 1984. **Do not equate with Langer lines:** Langer's 1861 cadaver cleavage lines on the limbs are classically drawn running largely **longitudinally / spirally**, i.e. nearly perpendicular to the RSTL here (Borges pointed out Langer's limb lines depended on cadaver posture). Use RSTL for the cut demo: a cut across the RSTL (longitudinal on the forearm) gapes more than one along them (transverse). Label the overlay "RSTL", not "Langer lines". |

---

## 2. Hypodermis detail

| Parameter | Range | Model | Conf. | Source |
|---|---|---|---|---|
| Primary fat lobule size (SAT, thin limb fat) | 0.5 to 3 mm. Up to about 1 cm in thick abdominal fat. | **1.5 mm** (polyhedral, vertically elongated in SAT) | M/L | Weedon (panniculitis chapters); Stecco 2016 |
| Microlobules (subunits) | about 0.2 to 1 mm | 0.5 mm | L | |
| Adipocyte diameter | 50 to 150 um (mean about 80 to 100 um subcutaneous) | **90 um** | H | General adipose literature (cell-scale report) |
| Fibrous septa (retinacula cutis) thickness | 10 to 100 um | **40 um** (superficial vertical retinacula). The deep retinacula are thinner and oblique. | L/M | Stecco; Nakajima 2004 |
| Septal arrangement | SAT: vertical/oblique **retinacula cutis superficialis** tie the dermis to the superficial fascia. DAT: sparse, oblique **retinacula cutis profundus** tie the superficial fascia to the deep fascia. | M | Stecco 2016; Nakajima 2004 |
| Contents of septa | Arterioles and venules (deep plexus feeders), lymphatics, cutaneous nerve twigs | H | |
| Larger elements that may or may not be in a given 1 cm^2 | Tributaries of the cephalic/basilic veins (dorsal forearm venous network; 1 to 3 mm diameter). Branches of the **posterior antebrachial cutaneous nerve** (radial nerve) and of the lateral/medial antebrachial cutaneous nerves (about 0.2 to 1 mm). These run *in the hypodermis*, mostly just over or in the superficial fascia. | M | Gray's Anatomy (42nd ed.). Optional: one small vein (about 1 mm) crossing the block in the SAT/DAT is anatomically plausible and educationally useful. |
| Panniculus carnosus | **Absent** in the human forearm | H | Only vestiges in humans (platysma, palmaris brevis, dartos). |

---

## 3. Cutaneous vasculature

| Parameter | Range | Model | Conf. | Source |
|---|---|---|---|---|
| Superficial (subpapillary) plexus depth below the skin surface | 0.1 to 0.4 mm (at the papillary/reticular dermis junction) | **0.25 mm** | H/M | Braverman 1989, 1997, 2000 (Microcirculation; J Invest Dermatol). Bolognia ch. 102 |
| Deep (cutaneous) plexus depth | at the dermis/hypodermis junction, about 1.1 to 1.6 mm | **1.25 mm** | H/M | Braverman |
| Communicating (ascending arterioles / descending venules) | Run vertically between the plexuses, often next to follicles and sweat glands. Spacing about 1 to 2 mm. | ~40 to 80 vertical pairs per block | M/L | Braverman; Yen & Braverman 1976 |
| Arterioles of the superficial plexus | outer diameter 17 to 26 um | **20 um** | M | Braverman 2000 |
| Venules of the superficial plexus (post-capillary) | outer diameter 12 to 35 um | **25 um** | M | Braverman 2000 |
| Arterioles of the deep plexus / hypodermis | 40 to 100 um; feeders in septa up to about 150 um | **60 um** | M/L | Braverman; Gen |
| Venules of the deep plexus | 40 to 150 um | **80 um** | M/L | |
| Capillary loops (one per dermal papilla) | outer diameter about 10 um (arterial limb) and 10 to 15 um (venous limb); lumen about 4 to 6 um arterial (RBCs of 7.5 um deform to pass). The hairpin portion inside the papilla is limited by papilla height (about 20 to 80 um here); the ascending/descending capillary segments run from the subpapillary plexus (about 0.15 to 0.25 mm deep). | **10 / 12 um outer; hairpin height about 40 um (matches papilla amplitude)** | M (exact outer diameters unverified) | Braverman 1997, 2000. Original "6 um outer" arterial limb was physically too small (thinner than an erythrocyte plus endothelium); the original 50 um loop height exceeded the 40 um model papilla. |
| Capillary loop density (dorsal forearm) | 30 to 90 loops /mm^2 by capillaroscopy / RCM / OCT angiography | **60 /mm^2 = about 6,000 per cm^2** | M/L | F. Forearm values in capillaroscopy reviews (e.g. Gniadecka; Kelly 1995); range varies with method. |
| Vessels in the epidermis | **None** (the epidermis is avascular) | 0 | H | |
| Glomus / AV anastomoses (Sucquet-Hoyer canals) | Mostly in acral skin (fingers, palms, soles, nail bed). Rare or none in dorsal forearm. | 0 | H/M | Bolognia; Braverman |
| Adventitial / perifollicular and periglandular capillary networks | A capillary basket around each follicle bulb and each eccrine coil | include | H | Montagna; Braverman |

## 4. Lymphatics

| Parameter | Range | Model | Conf. | Source |
|---|---|---|---|---|
| Initial (blind-ended) lymphatic capillaries | Start in the papillary dermis just below the papillae (do **not** enter papillae in most cases), depth about 0.1 to 0.3 mm. Diameter 20 to 70 um, irregular lumen, no valves, anchoring filaments. | **40 um**, at 0.2 to 0.3 mm | M | Skobe & Detmar 2000; Braverman; Bolognia ch. 102 |
| Superficial lymphatic plexus | Just beneath the subpapillary blood plexus | depth about 0.3 mm | M | |
| Pre-collectors / collecting lymphatics | Deep dermis to hypodermis, with valves, 70 to 200 um; drain along septa toward superficial forearm collectors (which run in the hypodermis toward the cubital/axillary nodes) | **100 um** | M | |
| Density | Initial lymphatics are sparser than blood capillaries: roughly 5 to 15 vessel profiles per mm^2 of section in the upper dermis | low | L | Gen |

---

## 5. Nerves and sensory end organs (hairy forearm skin)

| Structure | Present in dorsal forearm? | Depth / size / density | Model | Conf. | Source |
|---|---|---|---|---|---|
| Dermal nerve plexuses | Yes. Deep plexus with the deep vessels; superficial (subepidermal) plexus under the DEJ. | Deep at about 1.2 mm, superficial at about 0.15 to 0.2 mm. Fascicles 20 to 200 um. | include | H | Bolognia ch. 4; Weedon |
| **Free nerve endings** (intraepidermal nerve fibres, IENF; C and A-delta fibres: nociceptors, thermoreceptors, itch) | Yes, abundant | Penetrate the basement membrane and end in the spinosum/granulosum (up to about 10 um below the SC). Linear density in 50 um sections about **10 to 25 fibres per mm of epidermal length** (forearm/upper limb; distal leg normative about 10 to 15). A naive section-to-area conversion (15 fibres per 1 mm x 0.05 mm sampled = 0.05 mm^2) gives about **300 /mm^2** of fibres crossing the basement membrane; blister en-face counts report areal densities of the same order (a few hundred per mm^2, with branching endings giving more terminals). Original "500 to 2,000 /mm^2" was **unverified and probably high**. | **15 /mm (section); ~300 to 400 /mm^2 entry points (model 350)** | M/L (areal value unverified) | Lauria 2010 (EFNS/PNS guideline; formal normative values are for the **distal leg**, not the forearm, so the forearm linear value is extrapolated); Kennedy, Nolano, Wendelschafer-Crabb et al. 1999 (Muscle Nerve 22:360, blister technique). [Corrected: the blister method paper is 1999, not "Kennedy & Wendelschafer-Crabb 1996", which was a punch-biopsy study.] |
| C-tactile (CT) afferents ("pleasant touch", slow stroking) | **Yes; a hallmark of hairy skin** (very sparse in glabrous hand skin, about 7x lower density; Watkins 2021, J Neurophysiol 125:232; not strictly "absent") | Unmyelinated free endings in the upper dermis / epidermis | include as a labelled subset of free endings | H | Vallbo 1999; Olausson 2002; Löken 2009 (forearm microneurography) |
| **Hair follicle endings** (longitudinal lanceolate and circumferential endings: Abeta, Adelta-LTMR, C-LTMR) | **Yes, on every follicle** | Palisade of about 10 to 30 lanceolate endings around the isthmus, just below the sebaceous duct. Depth about 0.2 to 0.5 mm. Circumferential fibres wrap outside them. | one palisade per follicle (about 20 per block) | H | Montagna; Abraira & Ginty 2013; Li 2011 (mouse anatomy, human homologous) |
| **Merkel cells, scattered** | Yes | Single cells in the basal layer, plus clusters in the follicle bulge / outer root sheath | include sparse | H | Moll 2005; Bolognia ch. 1 |
| **Merkel touch domes** (Haarscheiben / Pinkus corpuscles; SA-I) | Yes, but sparse in humans | Each dome about 0.2 to 0.5 mm, a slightly raised epidermal disc next to a hair follicle, with about 20 to 50 Merkel cells. Human hairy-skin density poorly known: roughly **0 to 5 per cm^2**. | **1 to 2 per block** | L | Pinkus 1905; Reinisch & Tschachler 2005 (human touch domes); Moll 1996 |
| **Ruffini endings** (SA-II) | **Probably, but anatomical evidence in human hairy skin is weak and debated.** SA-II units are recorded in forearm hairy skin by microneurography. | Spindle 0.5 to 2 mm long, 0.1 to 0.2 mm wide, in the reticular dermis, aligned with collagen / skin stretch lines. Density probably well under 1 to a few per cm^2. | **0 to 1 per block; show 1 labelled "sparse / debated"** | L | Vallbo & Johansson 1984; Paré 2003 (Ruffini scarce even in human glabrous skin) |
| **Pacinian (lamellar) corpuscles** | **Rare in the dorsal forearm.** Found mainly in deep dermis / hypodermis of palms, soles and digits, and near deep fascia, joints, periosteum and the interosseous membrane. | 0.5 to 2 mm long (up to 4 mm), 0.3 to 0.7 mm wide, in the hypodermis or near the fascia. Density in forearm hypodermis well under 1 per cm^2. | **0 in the standard block** (optional "rare" toggle: 1 corpuscle near the deep fascia, about 1 mm) | M/L | Bolognia ch. 4; Zimmerman 2014 review; Bell 1994. Microneurography finds few FA-II units in forearm hairy skin. |
| Meissner corpuscles | **Absent** (glabrous skin only) | | 0 | H | Bolognia; Paré 2001 (J Neurosci, "The Meissner corpuscle revised"; year corrected from 2002, unverified by search) |
| Mucocutaneous end organs (Krause end bulbs, genital corpuscles) | **Absent** | | 0 | H | |
| Autonomic fibres | Yes: sympathetic adrenergic to arterioles and the arrector pili muscles; sympathetic **cholinergic** to eccrine coils | Follow the vessels and glands | include as thin fibres | H | |

---

## 6. Glands and adnexa (tissue scale; follicles in brief)

| Parameter | Range | Model | Conf. | Source |
|---|---|---|---|---|
| **Eccrine gland density** (dorsal forearm, physiologically active) | about 80 to 150 /cm^2 | **108 /cm^2 = 108 per block** | H/M | DF. Taylor & Machado-Moreira 2013 (Extreme Physiol Med, Table 1): dorsal forearm 108 /cm^2, ventral forearm 159 /cm^2. Table 2 lists the whole forearm as about 104 /cm^2. Anatomical counts are somewhat higher than "active gland" counts. |
| Eccrine coil depth | Lower reticular dermis to the dermis/hypodermis junction: about 1.0 to 1.8 mm below the surface. Some coils sit in the upper fat. | **1.2 to 1.4 mm** (centre at about 1.3 mm) | H/M | Bolognia ch. 39; Sato 1989 |
| Coil size | Coiled tubule forming a glomerulus about 0.3 to 0.7 mm across. Single tubule diameter: secretory about 30 to 50 um, duct about 20 to 30 um. Total tubule length about 3 to 5 mm (about half secretory). | **0.45 mm glomerulus; secretory tubule 40 um (unverified; may be up to 60 to 80 um); dermal duct about 35 um outer** | M/L | Sato 1989 (gland volume); Taylor 2013 (Table 2 gland dimensions). Tubule diameters and total length **unverified** against those tables. |
| Dermal duct | Runs nearly straight up through the dermis. Lumen about 10 to 15 um, lined by **two layers** of cuboidal cells (each about 5 to 10 um), so outer diameter is about **30 to 45 um**. | **35 um** | M/L | Bolognia; Ross. [Corrected: the original 20 to 30 um outer diameter was geometrically impossible with a 10 to 15 um lumen plus a bilayered wall.] Exact value unverified. |
| Acrosyringium (intraepidermal duct) | Spiral course through the epidermis (fewer turns in thin skin, about 2 to 4) | include spiral | M/H | Montagna; Bolognia |
| Sweat pore on the surface | 20 to 80 um across (opening often funnel-like) | **40 um** | L/M | Gen |
| **Apocrine glands** | **Absent** (only axilla, anogenital region, areola, periumbilical skin, eyelid (Moll), external ear canal (ceruminous)) | 0 | H | Bolognia ch. 39 |
| Apoeccrine glands | Absent (axilla only) | 0 | H | Sato 1987 |
| Hair follicle density (forearm) | about 15 to 35 /cm^2 (men often higher on the dorsum) | **20 per block** (singly and in units of 2 to 3); consider 25 for an adult male dorsal forearm | M | F, **probably volar**. Otberg 2004 (J Invest Dermatol 122:14; cyanoacrylate biopsies; forearm had the lowest values of all 7 sites and the authors discuss the *inner* forearm as the usual penetration-study site): forearm about 18 /cm^2 (exact figure and side **unverified** by search). Dorsal forearm is visibly hairier than volar, so 18 is likely a lower bound for this site. Szabo 1958. Follicle details belong to the hair / micro report. |
| Follicle orientation | **Oblique**, about 30 to 60 deg to the surface. Hair-stream direction on the dorsal forearm: commonly described as sloping toward the ulnar border; whether it points distally (wrist) or proximally (toward the elbow, as Darwin described for the forearm) varies and is **unverified**; check against reference photographs before fixing it in the model. | include | M (angle) / L (direction, unverified) | Gray's; Montagna |
| Bulb depth of forearm (intermediate / vellus-terminal) hairs | Mid-to-deep dermis, about 1 to 2 mm (anagen). Telogen follicles are shorter. | **1.3 mm (anagen)** | L/M | Gen and F. Otberg 2004 gives forearm follicle volumes; confirm in the hair report. |
| Sebaceous glands | One (sometimes 2 to 3 lobes) per follicle, at about 0.3 to 0.6 mm depth. Small at this site: lobule about 0.1 to 0.3 mm. | 1 per follicle | M | Bolognia; Montagna |
| Arrector pili muscle | One per follicle. Runs from the bulge (just below the sebaceous gland, about 0.5 to 0.8 mm deep) obliquely up to the papillary dermis, on the side of the obtuse angle. Width about 50 to 100 um. | 1 per follicle | H/M | Montagna |

---

## 7. Counts per 1 cm^2 block (dorsal forearm)

| Structure | Count per block (model) | Range |
|---|---|---|
| Hair follicles (and arrector pili muscles, sebaceous units) | 20 | 15 to 35 |
| Eccrine sweat glands / pores | 108 | 80 to 150 |
| Apocrine glands | 0 | 0 |
| Dermal papillae / capillary loops | about 6,000 (render instanced or as a texture) | 3,000 to 9,000 |
| Surface polygons | about 400 to 450 | 100 to 2,500 (typ. 300 to 1,000) |
| Merkel touch domes | 1 to 2 | 0 to 5 |
| Hair follicle nerve palisades | 20 (one per follicle) | = follicles |
| Intraepidermal free nerve fibres (entry points through the BM) | about 35,000 (do NOT render all; show a local patch) | 20,000 to 60,000 (unverified; terminal branches are more numerous) |
| Ruffini endings | 0 to 1 (show 1, flagged "sparse / debated") | 0 to a few |
| Pacinian corpuscles | 0 (optional rare toggle: 1) | 0 to 1 |
| Meissner corpuscles / Krause bulbs | 0 | 0 |
| Ascending arteriole / descending venule pairs | about 50 | 25 to 100 |
| Fat lobules (SAT) in cross-section | about 30 to 60 | |
| Cutaneous vein tributary / nerve branch in the hypodermis | 0 to 1 each (optional) | |

---

## 8. Is a 1 x 1 x 1 cm cube appropriate?

**Yes: keep it.** In a lean-to-average adult at the dorsal forearm, 10 mm depth covers:

```
 0.000 - 0.018 mm  stratum corneum
 0.018 - 0.075 mm  viable epidermis   (mean; DEJ undulates +/- 20 um)
 0.075 - 0.23  mm  papillary dermis   (superficial vascular plexus at ~0.25)
 0.23  - 1.28  mm  reticular dermis   (eccrine coils and follicle bulbs at ~1.2-1.4; deep plexus at ~1.25)
 1.28  - 3.6   mm  superficial adipose tissue (vertical retinacula)
 3.6   - 4.0   mm  superficial (membranous) fascia
 4.0   - 4.8   mm  deep adipose tissue (loose, oblique septa)
 4.8   - 5.5   mm  antebrachial (deep) fascia, 2-3 crossed collagen sublayers
 5.5   - 10.0  mm  extensor muscle (e.g. extensor digitorum), fibres running proximal-distal
```

So the cube captures the full skin, the whole hypodermis, the deep fascia **and** about 4.5 mm of muscle. That is good: it shows how thin skin is relative to the fat and muscle under it, which is itself a key educational point. With a hypodermis slider (2 to 8 mm), the muscle portion shrinks to 0 at about **8.0 mm** of fat (10 - 1.28 mm skin - 0.7 mm deep fascia; the earlier "8.7 mm" forgot the deep fascia). At the slider maximum of 8 mm the cube therefore ends at the deep fascia, so the slider range 2 to 8 mm keeps every layer inside the cube; values above 8 mm (common in women and in overweight adults) would push muscle out of the block.

**Lateral size**: 1 cm^2 holds a statistically meaningful sample: about 20 follicles, about 108 sweat glands and about 450 surface polygons. A smaller block (e.g. 5 x 5 mm) would contain only about 5 follicles and about 27 glands, which is too few to show distribution. Going bigger adds no new structure types at this site.

**The real problem is scale range, not cube size.** The epidermis is 0.75% of the cube height, the capillaries are 0.1% of it, and keratinocytes are 0.1 to 0.3%. True proportions must therefore be kept **without exaggerating layer thickness**. Make detail visible through **zoom with level of detail (LOD)**, not by inflating layers:
1. Block level (10 mm): true-scale layers, follicles, hairs, sweat coils, fat lobules, fascia, muscle, larger vessels.
2. Mid level (about 1 mm field): DEJ undulation, plexuses, capillary loops, nerve palisades, sebaceous glands, arrector pili, touch dome.
3. Cell level (about 0.1 mm field): a local high-detail "inset" patch (e.g. 0.5 x 0.5 mm column) with individual keratinocytes, corneocytes, melanocytes, Merkel cells, IENF, capillary endothelium. Render this only for the zoomed region.

**Recommendation: final block = 10.0 x 10.0 x 10.0 mm (unchanged)**, with depth layer values as in the table above, plus a hypodermis-thickness slider (2 to 8 mm, default 3.5 mm) that pushes the fascia and muscle down. Optionally offer a "show true scale bar / 1 mm grid" overlay so users can verify proportions.

---

## 9. Myths to avoid (common textbook-diagram errors)

1. **Meissner corpuscles in hairy skin.** They are glabrous-only (fingertips, palms, soles, lips). Do not draw them in forearm dermal papillae.
2. **Pacinian corpuscles as a standard feature of every skin block.** They are mostly palmoplantar / digital and periarticular, and rare in dorsal forearm hypodermis. If shown at all, show them as "rare" near the fascia, at a realistic 0.5 to 2 mm size (not giant onions filling the dermis).
3. **Krause end bulbs** as "cold receptors" in generic skin. This is outdated; cold sensing is done by free nerve endings (TRPM8). Krause bulbs are mucocutaneous / genital only.
4. **Ruffini endings as "warm receptors"** (also outdated) or drawn as abundant. In humans they are scarce and debated; warmth is sensed by free endings.
5. **Apocrine glands on the forearm.** They are absent. The forearm has eccrine glands only (plus sebaceous glands with follicles).
6. **Stratum lucidum.** It is absent in thin skin.
7. **Deep, finger-like rete ridges** (as in palm diagrams). Forearm DEJ undulation is gentle (about 40 um), and nearly flat in older sun-damaged skin.
8. **Epidermis and dermis drawn about as thick as the fat.** In reality the epidermis is about 0.075 mm, the dermis about 1.2 mm and the fat about 3.5 mm (and much more in many people).
9. **Hair follicles perpendicular to the surface.** They are oblique, with the arrector pili on the obtuse-angle side, and they emerge at furrow intersections.
10. **Sweat glands deep in the fat with ducts opening into hair follicles.** Eccrine coils sit at the dermis/hypodermis junction, and their ducts open directly onto the surface via a spiral acrosyringium. (Apocrine ducts open into follicles, but there are none here.)
11. **Blood vessels or lymphatics in the epidermis.** The epidermis is avascular; capillary loops stop at the papilla tip, about 50 to 100 um below the surface.
12. **Large arteries / veins running through the dermis.** Dermal vessels are microvessels (mostly under about 100 um; deep-plexus venules reach about 150 um). Anything mm-sized (e.g. a cephalic vein tributary) lies in the hypodermis.
13. **Glomus bodies / AV anastomoses in generic skin.** They are an acral feature.
14. **"Subcutaneous muscle layer" (panniculus carnosus)** under forearm fat. This is absent in humans here; the first muscle is skeletal muscle below the deep fascia.
15. **Fat as a uniform yellow slab.** It is lobulated with fibrous septa, and divided into SAT and DAT by a superficial fascia in the limbs.
16. **Uniform, "cartoon" melanin or flat surface.** The surface has real microrelief (polygons about 0.5 mm, furrows about 45 um).

---

## 10. Recommendations for the 3D model

1. **Geometry stack (mm, from surface; default lean adult):** SC 0 to 0.018; viable epidermis to 0.075 (mean); papillary dermis to 0.23; reticular dermis to 1.28; SAT to 3.6; superficial fascia to 4.0; DAT to 4.8; deep fascia to 5.5; muscle to 10.0. Keep everything at true scale. Expose a hypodermis slider (2 to 8 mm).
2. **Surface:** displacement or normal map with about 0.5 mm polygons, primary furrows about 45 um deep / 50 um wide in 2 to 3 dominant directions (one roughly circumferential, matching RSTL), and secondary lines about 15 um. Hairs emerge at nodes; pores sit on plateaus. Lightly tanned Fitzpatrick II to III colouration comes from basal-layer melanin, not a surface paint.
3. **DEJ:** gentle sinusoid / noise surface with about 40 um amplitude and about 110 um spacing (about 70 papillae per mm^2). Add an "age / photoaging" toggle that flattens it, thins the epidermis about 20 to 30%, and adds a solar elastosis band under a grenz zone of about 80 um.
4. **Adnexa:** 20 oblique follicles (about 45 deg, hair pointing distally), each with a sebaceous gland, arrector pili and a lanceolate nerve palisade. 108 eccrine units with coils of about 0.45 mm at about 1.3 mm depth, straight dermal ducts and spiral acrosyringia. Use Poisson-disc placement with a minimum spacing of about 0.3 mm.
5. **Vessels:** two horizontal plexuses (0.25 mm and 1.25 mm) linked by about 50 vertical arteriole/venule pairs; capillary loops in every papilla (instanced, shown only at mid zoom); perifollicular and periglandular baskets; feeding vessels running up the fat septa. Arterioles red, venules blue-purple, lymphatics pale and translucent (initial lymphatics at about 0.25 mm, collectors in the deep dermis / septa).
6. **Nerves:** deep and superficial dermal plexuses; IENF shown only in the cell-level patch (about 350 entry points per mm^2, i.e. about 90 in a 0.5 x 0.5 mm patch); one palisade per follicle; 1 to 2 touch domes beside follicles; 1 Ruffini ending (flagged "sparse") in the reticular dermis. **No** Meissner, Krause or (by default) Pacinian corpuscles. An optional "rare structures" toggle can add 1 Pacinian corpuscle near the deep fascia.
7. **Hypodermis:** lobules about 1.5 mm in the SAT with vertical retinacula (about 40 um); flatter lobules in the DAT; superficial fascia sheet 0.4 mm; deep fascia 0.7 mm with 2 to 3 crossed fibre sublayers; muscle fibres running along the forearm's long axis. Optionally add one 1 mm vein tributary and one cutaneous nerve twig in the SAT/DAT.
8. **Cut demonstrations:** use real depths. An epidermal abrasion is under about 0.075 mm (no bleeding; at the papilla tips the epidermis is only about 0.05 mm, so pinpoint bleeding starts very soon after). A papillary-dermis cut at about 0.1 to 0.25 mm causes pinpoint bleeding from capillary loops. A reticular cut at about 0.3 to 1.2 mm bleeds more and heals from adnexal epithelium (follicles and eccrine ducts are the reservoirs for re-epithelialisation). Going past 1.3 mm exposes yellow fat, which signals a full-thickness wound. A cut perpendicular to the RSTL gapes; one parallel to it gapes less.
9. **Labels:** attach labels to their depth (an "0.25 mm superficial plexus" style readout), and show a true-scale bar at every zoom level.

---

## Open questions / items for other reports to confirm
- A dorsal-forearm-specific hypodermis thickness reference (by sex and BMI) was not found; the 3.5 mm default is an informed estimate.
- Human touch dome and Ruffini densities in forearm hairy skin are poorly quantified.
- The forearm capillary loop density varies by method (30 to 90 /mm^2).
- Surface microrelief numbers come from general forearm profilometry, not an atlas for this exact site.
- Hair follicle depth and diameter for strawberry-blonde forearm hair should be confirmed by the hair / micro-anatomy report (Otberg 2004 full data).

---

## Fact-check log

Adversarial review by a dermatopathology-minded fact-checker, 2026-12-21. Web search was used where marked "verified".

### Corrections made
1. **Total epidermis 76 -> 75 um; viable 58 -> 57 um.** Sandby-Moller 2003 (Acta Derm Venereol 83:410) gives SC 18.3 +/- 4.9 and cellular epidermis 56.6 +/- 11.5 um at the dorsal forearm, so the total is 74.9 um. Stack, percentages and section 10 updated to match.
2. **Contradiction in the "total epidermis" definition removed.** It said "measured at the interpapillary plateau" and then "thicker over the rete ridges". Interpapillary means the rete ridges, so the two statements conflicted. It is now defined as the mean thickness.
3. **Lintzeri 2022 journal corrected:** J Eur Acad Dermatol Venereol 36:1191 (verified), not Br J Dermatol.
4. **Hypodermis slider arithmetic fixed.** Muscle reaches 0 at about 8.0 mm of fat, not 8.7 mm: 10 - 1.28 - 0.7 (the deep fascia was left out).
5. **IENF areal density lowered** from "500 to 2,000 /mm^2, model 1,000" to "about 300 to 400 /mm^2, model 350". A 15 fibres/mm count in a 50 um section samples 0.05 mm^2, so it converts to about 300 /mm^2. The per-block count drops from about 100,000 to about 35,000. The areal value is still **unverified**.
6. **IENF citation corrected.** The blister method is Kennedy, Nolano, Wendelschafer-Crabb et al. 1999, Muscle Nerve 22:360 (verified), not "Kennedy & Wendelschafer-Crabb 1996". Also noted that the formal Lauria 2010 normative values are for the distal leg, so the forearm value is extrapolated.
7. **"CT afferents absent in glabrous skin" softened.** Watkins 2021 (J Neurophysiol, verified) found sparse CT afferents in glabrous hand skin, about 7x lower density.
8. **Langer lines vs RSTL disentangled.** The file had merged the two. On the forearm, RSTL (Borges) run transversely. Langer's cadaver lines on the limbs are classically drawn longitudinally or spirally, nearly perpendicular to the RSTL here. The cut demo must use and label RSTL. The gaping statement (a longitudinal cut gapes more) is kept, on an RSTL basis.
9. **Capillary loop dimensions fixed.** A 6 um *outer* arterial limb is thinner than an erythrocyte plus its endothelium, so it is physically implausible. The model is now 10/12 um outer. The loop hairpin height (50 um) was larger than the model papilla amplitude (40 um); it now matches at 40 um. Exact diameters are unverified.
10. **Eccrine dermal duct outer diameter 25 -> 35 um.** A 10 to 15 um lumen plus a bilayered cuboidal wall cannot fit inside 20 to 30 um. Secretory tubule diameter and total tubule length are marked unverified.
11. **Follicle density source flagged.** Otberg 2004 (verified as a real paper; forearm had the lowest values of 7 sites) most likely sampled the *inner/volar* forearm. The figure of 18 /cm^2 was not confirmed by search. Dorsal forearm density is probably higher, so 20 to 25 is a reasonable model value.
12. **Hair-stream direction marked unverified.** "Points distally toward the wrist" conflicts with classic descriptions of forearm hair converging toward the elbow (Darwin). Confirm against photographs.
13. **Polygon count range widened.** 0.2 to 1.0 mm facets give about 100 to 2,500 /cm^2, not 300 to 1,000. A 0.5 mm facet gives 400 /cm^2.
14. **Superficial fascia 0.41 mm "2022 study":** there is no identifiable citation, so it is marked UNVERIFIED and must not be cited in the app until found.
15. **"6% per decade" epidermal thinning:** the attribution to Sandby-Moller 2003 could not be confirmed. Marked unverified, confidence lowered.
16. **Paré Meissner paper year:** 2002 -> 2001 (J Neurosci). This is from memory and was not search-verified.
17. **Myth 12 threshold** changed from "under 100 um" to "mostly under 100 um; deep venules about 150 um", to match the file's own vessel table.

### Verified as correct (kept)
- SC 18.3 um at the dorsal forearm; shoulder 11.0 and buttock 14.9 (Sandby-Moller 2003, verified).
- Eccrine density 108 /cm^2 dorsal forearm and 159 /cm^2 ventral (Taylor & Machado-Moreira 2013, Table 1, verified). Table 2 gives 104 /cm^2 for the whole forearm (verified).
- Absence of stratum lucidum, Meissner corpuscles, Krause bulbs, apocrine and apoeccrine glands, glomus bodies and panniculus carnosus in dorsal forearm skin is correct, and so is the "myths" list.
- Pacinian corpuscles rare / absent in the standard block: appropriate.
- Ruffini endings scarce and debated in humans (Paré 2003): appropriate.
- Superficial plexus at about 0.25 mm and deep plexus at the dermis/fat junction; terminal arteriole 17 to 26 um and postcapillary venule 12 to 35 um (Braverman 2000): consistent with my knowledge, not search-verified.
- Capillary loop density (60 /mm^2) and papilla spacing (110 um, about 80 /mm^2 hexagonal) are internally consistent.
- Arrector pili on the obtuse-angle side; hair emerging at furrow nodes; eccrine ducts opening directly onto the surface: correct.
- Overall depth stack, the decision to keep the 1 cm cube, and the zoom/LOD strategy: sound, with no layer exaggeration.
- All other citations named (Huzaira 2001, Sauermann 2002, Lavker 1979/1987, Gniadecka & Jemec 1998, de Rigal 1989, Seidenari 1994, Yen & Braverman 1976, Skobe & Detmar 2000, Reinisch & Tschachler 2005, Moll 2005, Vallbo 1999, Olausson 2002, Löken 2009, Li 2011, Abraira & Ginty 2013, Zimmerman 2014, Bell 1994, Borges 1984, Nakajima 2004, Stecco 2008, Sato 1987, Ya-Xian 1999) correspond to real publications as far as I know. They were not individually search-verified.

### Still unverified / open
- Hypodermis thickness at the dorsal forearm (no site-specific table).
- Touch dome and Ruffini densities.
- Eccrine tubule dimensions.
- Microrelief depths.
- Forearm IENF linear density (the normative data are leg-based).
- Hair-stream direction.
