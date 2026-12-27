// Друиды всех кругов для проверок и показа: 14 уровень, ранены, чтобы лечению было что возвращать.
import { moonDruid } from './feature-heroes.js';

/** @param {string} sub круг: dreams, shepherd, spores, wildfire, the-moon @param {any} [state] @returns {any} */
export const druidOf = (sub, state = {}) => { const h = moonDruid(14); h.build.lv[1].sub = `circle-of-${sub === 'shepherd' ? 'the-shepherd' : sub}`; h.state = { ...h.state, ...state }; return h; };
/** Дело, ради которого всё, что нужно до него, уже сделано: команды «до». @type {Record<string, any[]>} */
export const BEFORE = {
  'moon-heal': [{ t: 'use', act: 'wild-shape', opts: { creature: 'brown-bear' } }, { t: 'hp.damage', n: 20 }],
  'spirit-totem-hawk-aid': [{ t: 'use', act: 'spirit-totem-hawk' }],
  'spreading-spores': [{ t: 'use', act: 'symbiotic-entity' }],
  'halo-of-spores-symbiotic': [{ t: 'use', act: 'symbiotic-entity' }],
  'blazing-revival': [{ t: 'use', act: 'summon-wildfire-spirit' }, { t: 'hp.damage', n: 60 }],
  'faithful-summons': [{ t: 'hp.damage', n: 60 }],
};
