// Какое заклинание с концентрацией что делает с листом (сценарии в шапках field.js и body.js, остальные приходят частями: ../parts/index.js). Чего здесь ещё нет, у того пока
// одни кольца внимания, как раньше.
import { web, fog, vines, faerie, moon, pattern, force, sleet } from './field.js';
import { unseen, haste, fly, bless, quarry, hold, guide, sense } from './body.js';
import { HOLDS } from '../parts/index.js';

export { world, start, ghosts, field } from './world.js';
/** @typedef {import('./world.js').Scene} Scene */

/** @type {Record<string, Scene>} */
const BOOK = {
  web, 'fog-cloud': fog, entangle: vines, 'faerie-fire': faerie, moonbeam: moon, 'hypnotic-pattern': pattern, 'wall-of-force': force, 'sleet-storm': sleet,
  invisibility: unseen, haste, fly, bless, 'hunters-mark': quarry, 'hold-person': hold, guidance: guide,
  ...HOLDS,
};

/** У каких заклинаний сцена есть. */
export const SCENES = [...Object.keys(BOOK), 'detect-magic'];

/** Своя сцена заклинания, если она есть. @param {string} id @param {any} rules @returns {Scene | null} */
export const sceneOf = (id, rules) => (id === 'detect-magic' ? sense((x) => rules?.spells?.get?.(x)?.school || '') : BOOK[id] || null);
