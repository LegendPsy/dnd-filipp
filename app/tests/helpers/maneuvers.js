// Мастер боевых искусств с любыми приёмами и мистический лучник с любыми выстрелами: для проверок их эффектов (заход 3, порция 5.3).
import { fighterHero } from './fighters.js';

const FILL = ['trip-attack', 'riposte', 'parry', 'rally', 'menacing-attack', 'evasive-footwork', 'disarming-attack', 'commanders-strike', 'pushing-attack', 'feinting-attack'];
const SHOTS = ['grasping-arrow', 'seeking-arrow', 'bursting-arrow', 'banishing-arrow', 'shadow-arrow', 'beguiling-arrow', 'enfeebling-arrow', 'piercing-arrow'];
/** Разложить выбранное по уровням, где его выбирают: первыми нужные. @param {any} h @param {string} key @param {[number, number][]} at уровень и сколько @param {string[]} want @param {string[]} all */
const spread = (h, key, at, want, all) => {
  const l = [...new Set([...want, ...all])]; let i = 0;
  for (const [lv, n] of at) if (h.build.lv[lv - 1]) h.build.lv[lv - 1].picks = { ...h.build.lv[lv - 1].picks, [key]: l.slice(i, i += n) };
  return h;
};
/** @param {string[]} ids приёмы без приставки man- @param {{n?: number, state?: any}} [o] @returns {any} */
export const masterHero = (ids, o = {}) => spread(fighterHero('battle-master', o), 'maneuvers', [[3, 3], [7, 2], [10, 2], [15, 2]], ids, FILL);
/** @param {string[]} ids выстрелы без приставки shot- @param {{n?: number, state?: any}} [o] @returns {any} */
export const archerHero = (ids, o = {}) => spread(fighterHero('arcane-archer', o), 'arcane-shots', [[3, 2], [7, 1], [10, 1], [15, 1], [18, 1]], ids, SHOTS);
