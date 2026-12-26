// Какое заклинание с концентрацией что делает с листом (сценарии в шапках field.js, body.js и first.js). Чего здесь ещё нет, у того пока
// одни кольца внимания, как раньше.
import { web, fog, vines, faerie, moon, pattern, force, sleet } from './field.js';
import { unseen, haste, fly, bless, quarry, hold, guide, sense } from './body.js';
import { friends, trueStrike, resistance, bane, retreat, ward, image, hex, faith, favor, heroism, laughter, fright, duel, searing, snare } from './first.js';

export { world, start, ghosts } from './world.js';
/** @typedef {import('./world.js').Scene} Scene */

/** @type {Record<string, Scene>} */
const BOOK = {
  web, 'fog-cloud': fog, entangle: vines, 'faerie-fire': faerie, moonbeam: moon, 'hypnotic-pattern': pattern, 'wall-of-force': force, 'sleet-storm': sleet,
  invisibility: unseen, haste, fly, bless, 'hunters-mark': quarry, 'hold-person': hold, guidance: guide,
  friends, 'true-strike': trueStrike, resistance, bane, 'expeditious-retreat': retreat, 'protection-from-evil-and-good': ward, 'silent-image': image, hex, 'shield-of-faith': faith, 'divine-favor': favor,
  heroism, 'tashas-hideous-laughter': laughter, 'cause-fear': fright, 'compelled-duel': duel, 'searing-smite': searing, 'ensnaring-strike': snare,
};

/** У каких заклинаний сцена есть. */
export const SCENES = [...Object.keys(BOOK), 'detect-magic'];

/** Своя сцена заклинания, если она есть. @param {string} id @param {any} rules @returns {Scene | null} */
export const sceneOf = (id, rules) => (id === 'detect-magic' ? sense((x) => rules?.spells?.get?.(x)?.school || '') : BOOK[id] || null);
