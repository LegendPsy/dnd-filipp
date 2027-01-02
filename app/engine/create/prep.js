// Подготовка заклинаний после продолжительного отдыха (волна 1): из чего готовить и сколько можно.
// Друид, жрец, паладин, изобретатель — из всего списка класса до доступного круга; волшебник — из своей книги.
// Всегда подготовленные (домен, клятва, круг) в лимит не входят и показываются отдельно.
// Сам выбор отдаётся ядру командой rest.long {prep: {класс: [id…]}}; правильность проверяет checkHero.

import { walkHero, castOf, maxSpellLvl, bookOf, alwaysPrepared } from '../format/hero.js';
import { mayTake, onList, tableOf } from '../format/allow.js';
import { derive } from '../core/derive.js';

/** Отчёт, который ничего не хранит: нужен только обход героя. */
const quiet = { add() {}, errs: [] };

/**
 * Готовящие классы героя: сколько можно, что подготовлено, из чего выбирать.
 * @param {any} hero @param {any} rulesIn собранные правила
 * @returns {Array<{cls: string, n: string, max: number, book: boolean, always: Array<{id: string, n: string, lvl: number}>,
 *   have: string[], options: Array<{id: string, n: string, lvl: number, ritual: boolean}>,
 *   outside: Array<{id: string, n: string, lvl: number, ritual: boolean}>}>} outside — чего мир героя не предлагает
 */
export function prepPlan(hero, rulesIn) {
  const rules = tableOf(rulesIn, hero);
  const w = walkHero(hero, rules, /** @type {any} */ (quiet));
  const sh = derive(hero, rules);
  const st = hero.state || {};
  const out = [];
  for (const sc of sh.spellcasting || []) {
    if (!sc.prep) continue;
    const cast = castOf(rules, sc.cls, w.subs[sc.cls]);
    const cls = rules.classes.get(sc.cls);
    const k = w.levels[sc.cls];
    const top = maxSpellLvl(cast, cls, k);
    const always = new Set(alwaysPrepared(w, sc.cls));
    const isBook = cast.kind === 'book';
    const pool = isBook
      ? bookOf(w, sc.cls, st).map((id) => rules.spells.get(id)).filter(Boolean)
      : [...rules.spells.values()].filter((s) => onList(hero, s, cast.list, sc.adds));
    /** @param {any} who */
    const from = (who) => pool
      .filter((/** @type {any} */ s) => s.lvl >= 1 && s.lvl <= top && !always.has(s.id) && (isBook || mayTake(who, rules, s)))
      .sort((/** @type {any} */ a, /** @type {any} */ b) => a.lvl - b.lvl || String(a.n).localeCompare(String(b.n), 'ru'))
      .map((/** @type {any} */ s) => ({ id: s.id, n: s.n, lvl: s.lvl, ritual: !!s.ritual }));
    const options = from(hero);
    const own = new Set(options.map((/** @type {any} */ o) => o.id));
    // мир героя их не предлагает, но мастер мог разрешить: экран держит их отдельно
    const others = hero.camp && !isBook ? from({ ...hero, camp: undefined }).filter((/** @type {any} */ o) => !own.has(o.id)) : [];
    const ids = new Set([...own, ...others.map((/** @type {any} */ o) => o.id)]);
    out.push({
      cls: sc.cls, n: cls?.n || sc.cls, max: sc.prep.max, book: isBook,
      always: [...always].map((id) => rules.spells.get(id)).filter((/** @type {any} */ s) => s && s.lvl <= top).map((/** @type {any} */ s) => ({ id: s.id, n: s.n, lvl: s.lvl })),
      have: (st.prep?.[sc.cls] || []).filter((/** @type {string} */ id) => ids.has(id)),
      options, outside: others,
    });
  }
  return out;
}

/** Чего не хватает на первый день: новый уровень разрешил готовить больше. @param {any} hero @param {any} rules */
export const needsPrep = (hero, rules) => prepPlan(hero, rules).some((p) => p.have.length < Math.min(p.max, p.options.length));
