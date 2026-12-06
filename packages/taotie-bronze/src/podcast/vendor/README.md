# vendor — the kit snapshot the puppets are rigged against

The show (`src/podcast/**`) does not import the package's live kit (`src/kit`, `src/artifacts`,
`src/app`). It imports this frozen copy instead, so the vitrine's kit can keep moving without
changing how DING, YI and the AXE look or breaking their rigs.

| folder | what it is |
|---|---|
| `kit/` | `src/kit` as it was when the puppets were rigged (mid-November 2026, from the bronze kit branch `ccr-9a1327bc-jhr8k9`). 43 files of the live kit and artifacts have changed since. |
| `artifacts/houmuwu-ding*`, `artifacts/met-fangyi*` | the artifact modules DING and YI are cut from, same snapshot. |
| `artifacts/yachou-yue*` | the AXE's artifact, from upstream commit `3108fc9e`, plus one appended export line in `relief.js` (see `kit-next/PROVENANCE.md`). |
| `kit-next/` | the slice of the newer kit the AXE needs (plate geometry, patina), side by side with `kit/`. Paths in its `PROVENANCE.md` that say `src/kit-next` and `src/kit` now mean `vendor/kit-next` and `vendor/kit`. |
| `app/stage.js` | the vitrine stage used by the pose lab (`puppets.html`). |

Nothing outside `src/podcast/` imports from here. To move a puppet to the live kit, re-rig it
against `src/kit` and re-approve its look; don't edit these files in place.
