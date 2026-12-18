// Public engine API. Pure: no DOM, no three, no static import of src/data.
// Before createGame either call setRegistry(registry) or pass opts.registry,
// e.g. `import * as data from '../data/index.js'; setRegistry(data);`
export { createGame } from './state.js';
export { applyAction } from './actions.js';
export { getStats, getEnt, hasKeyword, isStunned } from './stats.js';
export {
  canCast, canUseAbility, getTargetSpec, isValidTarget, getMoveInfo, isValidMove, clampMove,
  getAttackTargets, previewArea, listLegalActions, validateAction,
} from './queries.js';
export { setRegistry, getRegistry, getDef } from './registry.js';
export { FIELD, RULES, WELLS, OBSTACLES, COMMANDER_POS } from './config.js';
export { dist, edgeDist, inArea } from './geometry.js';
