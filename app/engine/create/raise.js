// Герой, который начинает не с 1 уровня (Алексей 2026-12-27: «предлагать начинать с какого-то уровня надо»).
// Создание делает 1 уровень как обычно, дальше тут же, внутри создания, по порядку берутся остальные. Пока не взят
// последний, героя ещё нет: лист не открывается, на телефон и сервер он не пишется, всё живёт в черновике создания.
//
//   raised(base, was, rules, aim) — герой, на котором остановились: base — герой 1 уровня из creator.finish
//   pack(base, hero)              — то же для черновика (без портрета: он уже лежит в ответах создания)
//   done(hero, rules)                 — готовый герой: черновые пометки убраны
//   needsPrep(hero, rules)        — осталось выбрать заклинания на первый день
//
// НИЧЕГО НЕ ПРОПАДАЕТ. Вернулись в создание и поменяли ответ — уровни, которые с ним сходятся, берутся сами; с первого
// несхожего выборы лежат отложенными (prefs.back, core/level-fit.js), и окно уровня предложит их же.
// Проверка: tests/create/raise.test.js.

import { apply } from '../core/apply.js';
import { gmClamp } from '../core/gm.js';
import { prepPlan } from './prep.js';

/** @typedef {{key: string, hero: any}} Raised взятое в черновике создания: от какого героя шли и что вышло */

/** @param {any} hero */
const bare = (hero) => {
  const { portrait: _pic, ...who } = hero.who || {};
  return { ...hero, who };
};
/** @param {any} hero @param {Record<string, any>} change пусто — пометку убрать */
function mark(hero, change) {
  const prefs = Object.fromEntries(Object.entries({ ...hero.prefs, ...change }).filter(([, v]) => v !== undefined));
  const { prefs: _was, ...rest } = hero;
  return Object.keys(prefs).length ? { ...rest, prefs } : rest;
}

/**
 * Домашние правила, включённые уже на уровнях (второй класс, черты, замены): создание о них не знает, и герой, собранный
 * заново после смены ответа, терял бы их вместе с уровнями, которые на них держатся. Что в самом создании поменяли, то и
 * верно; чего там не трогали, берётся с уровней. Так же и решения мастера об этом герое (build.gm: класс, который
 * разрешили и без 13): уровни соберутся заново с первого, поэтому решение в силе с него же.
 * @param {any} base @param {Raised} was @returns {any}
 */
function ruled(base, was) {
  /** @type {any} */
  const house = { ...(base.house || {}) };
  const from = JSON.parse(was.key).house || {}, now = was.hero.house || {};
  for (const kind of ['opt', 'rules', 'mix']) {
    const part = { ...(house[kind] || {}) };
    for (const k of new Set([...Object.keys(from[kind] || {}), ...Object.keys(now[kind] || {})])) {
      if (part[k] !== from[kind]?.[k]) continue;
      if (now[kind]?.[k] === undefined) delete part[k]; else part[k] = now[kind][k];
    }
    if (Object.keys(part).length) house[kind] = part; else delete house[kind];
  }
  const { house: _was, ...rest } = base;
  const gm = was.hero.build?.gm;
  if (Array.isArray(gm)) {
    rest.build = { ...base.build, gm };
    gmClamp(rest.build, 1);
  }
  return Object.keys(house).length ? { ...rest, house } : rest;
}

/** @param {any} base @param {any} hero @returns {Raised} */
export const pack = (base, hero) => ({ key: JSON.stringify(bare(base)), hero: bare(hero) });

/**
 * Герой на том уровне, до которого дошли, но не выше предпоследнего: последний всегда берут нажатием, увидев его итог.
 * @param {any} base герой 1 уровня @param {Raised | null | undefined} was @param {any} rules @param {number} aim до какого уровня
 * @returns {any}
 */
export function raised(base, was, rules, aim) {
  const lv = was?.hero?.build?.lv || [];
  if (!was) return base;
  if (lv[0]?.cls !== base.build.lv[0].cls) return ruled(base, was);
  if (lv.length < aim && was.key === JSON.stringify(bare(base))) {
    return base.who?.portrait === undefined ? was.hero : { ...was.hero, who: { ...was.hero.who, portrait: base.who.portrait } };
  }
  /** Взятые уровни и отложенные за ними. @type {Array<{lvl: number, entry: any}>} */
  const all = [
    ...lv.slice(1).map((/** @type {any} */ entry, /** @type {number} */ i) => ({ lvl: i + 2, entry })),
    ...(was.hero.prefs?.back || []).filter((/** @type {any} */ x) => x.entry && x.lvl > lv.length).map((/** @type {any} */ x) => ({ lvl: x.lvl, entry: x.entry })),
  ];
  let hero = ruled(base, was);
  for (const { entry } of all.slice(0, Math.max(0, Math.min(aim - 1, lv.length) - 1))) {
    const r = apply(hero, { t: 'level.up', entry }, rules);
    if (r.no) break;
    hero = r.hero;
  }
  const kept = hero.build.lv.length;
  const rest = all.filter((x) => x.lvl > kept);
  // кость хитов начатого уровня брошена один раз: смена ответа её не перебрасывает
  const grow = was.hero.prefs?.grow;
  return mark(hero, { back: rest.length ? rest : undefined, grow: grow?.lvl === kept + 1 ? grow : undefined });
}

/** Чего не хватает на первый день: новый уровень разрешил готовить больше. @param {any} hero @param {any} rules */
export const needsPrep = (hero, rules) => prepPlan(hero, rules).some((p) => p.have.length < Math.min(p.max, p.options.length));

/**
 * Готовый герой: отложенного у него нет (выше выбранного уровня он ещё не был). Заклинания на первый день можно
 * сменить, пока он не начался, как после долгого отдыха. @param {any} hero @param {any} rules
 */
export function done(hero, rules) {
  const h = mark(hero, { back: undefined, grow: undefined });
  return prepPlan(h, rules).length ? { ...h, state: { ...h.state, prepOpen: true } } : h;
}
