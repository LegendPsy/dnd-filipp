// Колдуны всех покровителей для эффектов умений (порция 3.6): один и тот же герой, меняется только покровитель.
import { vesselHero } from './feature-heroes.js';

/** @param {string} sub покровитель @param {number} [n] уровень @param {any} [state] @returns {any} */
export const patronHero = (sub, n = 14, state = {}) => {
  const h = structuredClone(vesselHero(n));
  h.id = `f-${sub}`;
  if (sub !== 'genie') h.build.lv[0] = { ...h.build.lv[0], sub, picks: {} };
  h.state = { ...h.state, ...state };
  return h;
};
