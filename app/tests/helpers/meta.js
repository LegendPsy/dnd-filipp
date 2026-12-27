// Герои порции 5.1: чародейка с любой метамагией, колдунья с любым договором и воззваниями, варвар дикой магии (feature-heroes.js).
import { sorcHero, vesselHero, wildHero } from './feature-heroes.js';

/** Чародейка 20 уровня: четыре варианта метамагии и заклинания к ним. @param {string[]} mm @param {string[]} spells @param {string[]} [cantrips] @returns {any} */
export const metaHero = (mm, spells, cantrips = ['fire-bolt', 'light']) => {
  const h = structuredClone(sorcHero(20, 'draconic-bloodline', 0)), at = [2, 9, 16], cut = [mm.slice(0, 2), mm.slice(2, 3), mm.slice(3, 4)];
  h.id = 'f-meta';
  at.forEach((i, k) => { h.build.lv[i].picks = { ...h.build.lv[i].picks, metamagic: cut[k] }; });
  h.build.lv[0].picks = { ...h.build.lv[0].picks, 'sorcerer-cantrips': cantrips };
  // заклинание круга n выучено на уровне, где этот круг уже открыт
  spells.forEach((id, k) => { const i = [4, 6, 8, 10, 12][k]; h.build.lv[i].picks = { ...h.build.lv[i].picks, 'sorcerer-spells': [id] }; });
  return h;
};
/** Колдунья с договором и воззваниями. @param {string} boon @param {string[]} inv @param {any} [state] @returns {any} */
export const pactHero = (boon, inv, state = {}) => {
  const h = structuredClone(vesselHero(20)), at = [1, 4, 6, 8, 11, 14, 17];
  h.id = 'f-pact';
  h.build.lv[0] = { ...h.build.lv[0], sub: 'fiend', picks: { 'warlock-cantrips': ['eldritch-blast', 'light'], 'warlock-spells': ['hex', 'hellish-rebuke'] } };
  h.build.lv[2].picks = { 'pact-boon': [boon] };
  // сильным воззваниям нужен уровень: раздаём с последнего выбора
  inv.forEach((id, k) => { const i = at[at.length - 1 - k], p = h.build.lv[i].picks; h.build.lv[i].picks = { ...p, invocations: [...(p.invocations || []), id] }; });
  h.state = { ...h.state, hp: { cur: 90, temp: 0 }, ...state };
  return h;
};
/** Варвар дикой магии уже в Ярости, и выпала строка row. @param {string} row @param {number} [n] @returns {any} */
export const waveHero = (row, n = 13) => {
  const h = structuredClone(wildHero(n));
  h.id = 'f-wave';
  h.state = { ...h.state, hp: { cur: 70, temp: 0 }, act: [{ id: 'rage', src: 'act', left: '1 min' }, ...(row ? [{ id: 'barbarian-wild-surge', src: 'act', left: '1 min', opts: { rows: [row] } }] : [])], res: { rage: 1 } };
  return h;
};
