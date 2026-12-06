// kit-next — the slice of the upstream Taotie Kit (see PROVENANCE.md) that the AXE puppet needs, side by
// side with the current kit so DING, YI and every rendered clip stay byte-identical.
// New here: plate() (flat cast plates with true openings) and the rewritten PatinaMaterial (its own
// shared uniforms — NOT the ones src/kit's setPatina drives; see src/podcast/puppets/yue.js for the adapter).
// Modules that are byte-identical upstream and here are re-exported from src/kit, not copied.

export { ReliefPanel, ReliefMap, signedDistance, createCanvas, Rng } from '../kit/index.js'
export { plate } from './geometry/plate.js'
export {
  PatinaMaterial,
  patina,
  setPatina,
  getPatina,
  setPatinaMode,
  PATINA_PARAMS,
  PATINA_PRESETS,
} from './material/patina.js'
