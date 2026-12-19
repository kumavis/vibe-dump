// Public engine API. Pure: no DOM, no three, no static import of src/data.
// Before createGame either call setRegistry(registry) or pass opts.registry,
// e.g. `import * as data from '../data/index.js'; setRegistry(data);`
export { createGame } from './state.js';
export { applyAction } from './actions.js';
export { getStats, getEnt, hasKeyword, isStunned, isEngaged, engagers, wallBetween } from './stats.js';
export {
  canCast, castError, canUseAbility, abilityError, getTargetSpec, isValidTarget, targetError,
  getMoveInfo, isValidMove, clampMove, pathTo, getAttackTargets, attackError, getCastOrigin,
  previewArea, previewSummon, listLegalActions, validateAction, actionError,
  deployMode, deployLine, behindLine, deployRings, inDeployZone,
} from './queries.js';
export { hasLoS, walkDist } from './nav.js';
export { baseIncome } from './turn.js';
export { setRegistry, getRegistry, getDef } from './registry.js';
export { FIELD, RULES, SCHEMA_VERSION } from './config.js';
export { MAPS, MAX_BASE, GATE_MIN, DEFAULT_MAP, listMaps, getMap } from './maps.js';
export { dist, edgeDist, inArea, isWall, obstacleR, coreDist, overlapsObstacle, segHitsObstacle } from './geometry.js';
// v1 aliases of the default map's layout.
import { MAPS as _M } from './maps.js';
export const WELLS = _M.crossroads.wells, OBSTACLES = _M.crossroads.obstacles, COMMANDER_POS = _M.crossroads.commanders;
