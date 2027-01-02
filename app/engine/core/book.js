// @ts-check
// Что можно переписать в книгу: книга заклинаний волшебника и книги ритуалов («Книга древних секретов» колдуна,
// «Ритуальный заклинатель»). Одно правило для команды book.copy и для экрана (ui/book.js).
//
// Книга ритуалов описана у самого умения: Feature.copies {key, lists, by}. key — под каким именем она лежит в
// sheet.book и state.book (класс или 'ritual-caster'), lists — из чьих списков ('any' — любых), круг — не выше
// половины уровня класса (by 'cls') или героя (by 'lvl'), вверх. Записывают только ритуалы.

import { castOf, maxSpellLvl } from '../format/hero.js';
import { onList } from '../format/allow.js';

/**
 * Правило книги key: предел круга и подходит ли заклинание. null — такой книги у героя нет или в неё не переписывают.
 * @param {any} sh лист @param {any} rules @param {any} hero @param {string} key
 * @returns {{key: string, max: number, main: boolean, ok: (rec: any) => boolean, half: (rec: any) => boolean} | null}
 */
export function bookRule(sh, rules, hero, key) {
  const sc = (sh.spellcasting || []).find((/** @type {any} */ x) => x.cls === key);
  if (sc?.kind === 'book') {
    const cast = castOf(rules, key, sh.subs?.[key]);
    return {
      key, main: true, max: maxSpellLvl(cast, rules.classes.get(key), sh.levels[key]),
      ok: (rec) => onList(hero, rec, cast.list, sc.adds),
      // «Знаток школы»: своя школа вдвое дешевле и быстрее, только в книге волшебника
      half: (rec) => (sh.flags?.copyHalf || []).includes(rec.school),
    };
  }
  const t = sh.tomes?.[key];
  if (!t) return null;
  return {
    key, main: false, max: t.max, half: () => false,
    ok: (rec) => !!rec.ritual && (t.lists === 'any' || onList(hero, rec, t.lists)),
  };
}

/** Книги героя, в которые можно переписывать. @param {any} sh @param {any} rules @param {any} hero */
export const bookRules = (sh, rules, hero) => Object.keys(sh.book || {}).map((k) => bookRule(sh, rules, hero, k)).filter((x) => !!x);
