// Public engine API. Pure: no DOM, no three, no static import of src/data.
// Before createGame either call setRegistry(registry) or pass opts.registry,
// e.g. `import * as data from '../data/index.js'; setRegistry(data);`
export { createGame } from './state.js';
export { applyAction } from './actions.js';
export { getStats, getEnt, hasKeyword, isStunned, isEngaged, engagers } from './stats.js';
export {
  canCast, castError, canUseAbility, abilityError, getTargetSpec, isValidTarget, targetError,
  getMoveInfo, isValidMove, clampMove, pathTo, getAttackTargets, attackError, getCastOrigin,
  previewArea, previewSummon, listLegalActions, validateAction, actionError,
  deployMode, deployLine, behindLine,
} from './queries.js';
export { hasLoS } from './nav.js';
export { baseIncome } from './turn.js';
export { setRegistry, getRegistry, getDef } from './registry.js';
export { FIELD, RULES, WELLS, OBSTACLES, COMMANDER_POS, SCHEMA_VERSION } from './config.js';
export { dist, edgeDist, inArea } from './geometry.js';
