// Подготовка заклинаний после продолжительного отдыха (волна 1): из чего готовить и сколько можно.
// Друид, жрец, паладин, изобретатель — из всего списка класса до доступного круга; волшебник — из своей книги.
// Всегда подготовленные (домен, клятва, круг) в лимит не входят и показываются отдельно.
// Сам выбор отдаётся ядру командой rest.long {prep: {класс: [id…]}}; правильность проверяет checkHero.

import { walkHero, castOf, maxSpellLvl, bookOf, alwaysPrepared } from '../format/hero.js';
import { derive } from '../core/derive.js';
import { campaignOf, campAllows } from './campaign.js';

/** Отчёт, который ничего не хранит: нужен только обход героя. */
const quiet = { add() {}, errs: [] };

/**
 * Готовящие классы героя: сколько можно, что подготовлено, из чего выбирать.
 * @param {any} hero @param {any} rules собранные правила
 * @returns {Array<{cls: string, n: string, max: number, book: boolean, always: Array<{id: string, n: string, lvl: number}>,
 *   have: string[], options: Array<{id: string, n: string, lvl: number, ritual: boolean}>}>}
 */
export function prepPlan(hero, rules) {
  const w = walkHero(hero, rules, /** @type {any} */ (quiet));
  const sh = derive(hero, rules);
  const st = hero.state || {};
  const tce = hero.house?.opt?.tce === true;
  const camp = campaignOf(rules, hero.camp);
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
      : [...rules.spells.values()].filter((s) => s.lists?.includes(cast.list) || (tce && s.listsOpt?.includes(cast.list)));
    const books = Array.isArray(hero.books) ? hero.books : null;
    const options = pool
      .filter((/** @type {any} */ s) => s.lvl >= 1 && s.lvl <= top && !always.has(s.id) && (isBook || ((!books || !s.book || books.includes(s.book)) && campAllows(camp, s))))
      .sort((/** @type {any} */ a, /** @type {any} */ b) => a.lvl - b.lvl || String(a.n).localeCompare(String(b.n), 'ru'))
      .map((/** @type {any} */ s) => ({ id: s.id, n: s.n, lvl: s.lvl, ritual: !!s.ritual }));
    const ids = new Set(options.map((o) => o.id));
    out.push({
      cls: sc.cls, n: cls?.n || sc.cls, max: sc.prep.max, book: isBook,
      always: [...always].map((id) => rules.spells.get(id)).filter((/** @type {any} */ s) => s && s.lvl <= top).map((/** @type {any} */ s) => ({ id: s.id, n: s.n, lvl: s.lvl })),
      have: (st.prep?.[sc.cls] || []).filter((/** @type {string} */ id) => ids.has(id)),
      options,
    });
  }
  return out;
}
