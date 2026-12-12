// @ts-check
// Журнал шагов: отмена последнего действия.
//
// Шаг — всё, что случилось между двумя нажатиями игрока (команда и всё, что она вызвала сама: концентрация,
// 0 хитов, события). Журнал хранит до 40 прошлых героев; это обычная запись, её сохраняет хранилище (D4),
// поэтому отмена переживает перезагрузку. Журнал бросков героя (hero.log) при отмене не откатывается:
// что выпало, то выпало (кубик честный).

import { apply } from './apply.js';

/** Сколько шагов назад можно отменить. */
export const UNDO_MAX = 40;

/**
 * @typedef {Object} Journal
 * @property {any} hero     герой сейчас
 * @property {any[]} past   прошлые герои (без журнала бросков), последний — шаг назад
 */

/** Начать журнал с героя. @param {any} hero @returns {Journal} */
export function journal(hero) {
  return { hero, past: [] };
}

/** Герой без журнала бросков: в прошлом он не нужен (при отмене журнал бросков берётся текущий). @param {any} hero */
function bare(hero) {
  const { log, ...rest } = hero;
  return rest;
}

/**
 * Выполнить команду с записью шага. {t:'undo'} — вернуть героя на шаг назад.
 * env.join — продолжение того же шага (экран сам решает, что нажатие не новое): прошлый герой не пишется.
 * @param {Journal} j @param {any} cmd @param {any} rules
 * @param {{src?: import('./dice.js').Source32, join?: boolean, now?: number}} [env]
 * @returns {{journal: Journal, events: any[], out: Record<string, any>, no?: any}}
 */
export function play(j, cmd, rules, env = {}) {
  if (cmd?.t === 'undo') {
    if (!j.past.length) return { journal: j, events: [], out: {}, no: { code: 'empty', n: 'Отменять нечего' } };
    const prev = j.past[j.past.length - 1];
    const hero = { ...structuredClone(prev), ...(j.hero.log ? { log: j.hero.log } : {}) };
    return { journal: { hero, past: j.past.slice(0, -1) }, events: [{ t: 'undo' }], out: {} };
  }
  const r = apply(j.hero, cmd, rules, env);
  if (r.no) return { journal: j, events: [], out: r.out, no: r.no };
  const past = env.join && j.past.length ? j.past : [...j.past, bare(j.hero)].slice(-UNDO_MAX);
  return { journal: { hero: r.hero, past }, events: r.events, out: r.out };
}
