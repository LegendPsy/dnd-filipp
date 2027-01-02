// @ts-check
// Пробные классы 2024 года для проверок основы (base-24*.test.js): те же классы 2014, у которых по-новому только то, что одинаково у
// всех: подкласс с 3 уровня, на 19 уровне эпический дар, паладин и следопыт колдуют с 1 уровня и считаются половиной вверх.
// Настоящие записи вносят К1–К7 (rules/2024/index.js, R24.cls): появились — здесь их не подменяем, проверяем настоящие.
//
// Подложить их нужно ДО makeTables() и робота: импортировать этот файл первым.
import { R24 } from '../../rules/2024/index.js';
import { rules2014 } from '../../rules/2014/index.js';

/** @param {any} r запись 2014 @returns {any} */
const late = (r) => {
  const half = r.cast?.slots === 'half', levels = structuredClone(r.levels);
  levels[19] = levels[19].map((/** @type {string} */ x) => (x === 'asi' ? 'epic-boon' : x));
  if (half) {
    const cast = `spellcasting-${r.id}`;
    levels[2] = levels[2].filter((/** @type {string} */ x) => x !== cast);
    levels[1] = [...levels[1], cast];
  }
  const { from: _from, ...magic } = r.cast || {};
  return { ...r, sub: { ...r.sub, at: 3 }, levels, ...(half ? { cast: { ...magic, slots: 'half-up' } } : {}) };
};
/** Классы Книги игрока: версия 2024 года есть у каждого. */
export const LATE = rules2014().classes.filter((/** @type {any} */ c) => c.book === 'phb').map((/** @type {any} */ c) => c.id);
/** @type {any} */
const all = R24;
all.cls = { ...Object.fromEntries(LATE.map((/** @type {string} */ id) => [id, late])), ...(all.cls || {}) };
