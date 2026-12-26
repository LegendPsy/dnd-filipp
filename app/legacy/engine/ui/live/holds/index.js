// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/holds/index.js
import { web, fog, vines, faerie, moon, pattern, force, sleet } from './field.js';
import { unseen, haste, fly, bless, quarry, hold, guide, sense } from './body.js';
import { HOLDS } from '../parts/index.js';
export { world, start, ghosts, field } from './world.js';
const BOOK = {
    web, 'fog-cloud': fog, entangle: vines, 'faerie-fire': faerie, moonbeam: moon, 'hypnotic-pattern': pattern, 'wall-of-force': force, 'sleet-storm': sleet,
    invisibility: unseen, haste, fly, bless, 'hunters-mark': quarry, 'hold-person': hold, guidance: guide,
    ...HOLDS,
};
export const SCENES = [...Object.keys(BOOK), 'detect-magic'];
export const sceneOf = (id, rules) => (id === 'detect-magic' ? sense((x) => { var _a, _b, _c; return ((_c = (_b = (_a = rules === null || rules === void 0 ? void 0 : rules.spells) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, x)) === null || _c === void 0 ? void 0 : _c.school) || ''; }) : BOOK[id] || null);
