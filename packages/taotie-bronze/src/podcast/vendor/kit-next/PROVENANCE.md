# kit-next — provenance

Upstream: branch `origin/ccr-9a1327bc-jhr8k9`, commit `3108fc9e7bca943845f2852b6ac8c7bbc249ca07`
(`packages/taotie-bronze/src/kit/…`), extracted with `git archive` (no checkout, no merge).

Brought in for the AXE puppet (`src/podcast/puppets/yue.js`) only; DING, YI, the engine and the vitrine
keep using `src/kit/`.

| file | upstream path | changes |
|---|---|---|
| `geometry/plate.js` | `src/kit/geometry/plate.js` | none |
| `material/patina.js` | `src/kit/material/patina.js` | `customProgramCacheKey()` prefix `'patina2:'` → `'patina-next:'` (both kits' materials share one three.js program cache; with the same key three.js would hand one kit's shader to the other's material) |
| `material/noise.glsl.js` | `src/kit/material/noise.glsl.js` | none (identical to `src/kit` too; kept beside patina.js so it is unmodified) |
| `index.js` | — | new: exports the slice above; re-exports ReliefPanel / ReliefMap / signedDistance / createCanvas / Rng from `src/kit` (those modules are byte-identical upstream) |

Also from the same commit, unmodified unless noted:
- `src/artifacts/yachou-yue.js`, `src/artifacts/yachou-yue/{form,traced}.js` — none.
- `src/artifacts/yachou-yue/relief.js` — one line appended: `export { BROW, MOUTH, NOSE, EAR_OUT }` (the puppet cuts its moving pieces along these outlines).
- `reference/yachou-yue/**` — none.

The artifact is not registered in `src/artifacts/index.js` (the vitrine still runs on `src/kit`, whose patina has no
`yachou-yue` preset).
