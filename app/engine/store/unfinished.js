// @ts-check
// НЕЗАКОНЧЕННОЕ ПРИМЕНЕНИЕ НА ТЕЛЕФОНЕ (app-use:<id>). Первый луч лёг, а телефон выгрузил приложение: ячейка и действие
// потрачены, а остальные лучи и урон бросить негде. Окно применения живёт в памяти страницы, поэтому рядом с героем лежит
// маленькая запись: сколько шагов назад оно началось, с какой команды и какие кубики уже легли. Сам герой до применения
// берётся из прошлых шагов записи (journal.past), второй раз он не хранится. При открытии лист спрашивает, что сделать
// (sheet.js askLeft). Запись годится только тому герою, при котором сделана (mark): сыграли дальше на другом устройстве —
// спрашивать не о чем.

import { KEY } from './local.js';
import { numsOf } from '../core/journal.js';

/** @typedef {import('../core/journal.js').Journal} Journal */
/**
 * @typedef {Object} Left
 * @property {string} n        что применяли
 * @property {any} cmd         команда, с которой началось
 * @property {number} adv      режим броска до применения
 * @property {[string, Record<number, number[]>][]} facts  что уже легло (sheet.js Facts)
 * @property {string[]} rolls  номера бросков применения в журнале героя
 */

/** Отпечаток героя: то, что меняет игра. @param {any} hero */
function mark(hero) {
  const s = JSON.stringify([hero.state, hero.bag, hero.build]);
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) | 0;
  return `${s.length}:${h}`;
}

/** Каким по счёту с конца лежит в прошлых шагах герой, с которого началось применение; 0 — это нынешний: атака вне боя ничего не потратила, и шага нет; −1 — его там нет. @param {Journal} j @param {any} base */
function backTo(j, base) {
  for (let i = j.past.length - 1; i >= 0; i--) {
    const p = j.past[i];
    if (p.state === base.state && p.bag === base.bag && p.build === base.build) return j.past.length - i;
  }
  return mark(j.hero) === mark(base) ? 0 : -1;
}

/** @param {import('./local.js').KV} kv @param {string} id код героя */
export function makeUnfinished(kv, id) {
  const key = KEY.use(id);
  let has = true; // от прошлого открытия запись могла остаться
  const clear = () => {
    if (!has) return;
    has = false;
    try { kv.removeItem(key); } catch { /* хранилище закрыто */ }
  };
  return {
    clear,
    /** @param {Journal} j лист сейчас @param {any} base герой до применения @param {Left} left */
    note(j, base, left) {
      const back = backTo(j, base);
      if (back < 0) { clear(); return; }
      has = true;
      // нет места: останется, как было раньше, без вопроса
      try { kv.setItem(key, JSON.stringify({ ...left, back, mark: mark(j.hero) })); } catch { clear(); }
    },
    /** Осталось ли что-то с прошлого открытия: запись и лист до применения. @param {Journal} j @returns {(Left & {base: Journal}) | null} */
    read(j) {
      try {
        const x = JSON.parse(kv.getItem(key) || 'null');
        const at = j.past.length - (x?.back ?? 0), from = x?.back === 0 ? j.hero : j.past[at];
        if (!x || !(x.back >= 0) || !from || x.mark !== mark(j.hero)) { clear(); return null; }
        const num = x.back ? numsOf(j)[at] : j.num;
        // броски применения уходят из журнала: их кубики лягут снова теми же числами
        const log = (j.hero.log || []).filter((/** @type {any} */ e) => !x.rolls.includes(e.id));
        return { ...x, base: { hero: { ...structuredClone(from), log }, past: j.past.slice(0, at), ...(num ? { num, nums: numsOf(j).slice(0, at) } : {}) } };
      } catch {
        clear();
        return null;
      }
    },
  };
}
