// @ts-check
// Правила стола: сменить год вещи, взять или не брать её, книгу или её раздел (hero.house.mix; сборщик — rules/table.js).
//
// ЗАКОН. Решение меняет только правила. Взятое раньше остаётся у героя; потраченное остаётся потраченным, но не больше нового
// предела; действующее, чего в новых правилах нет, кончается. «Отменить» возвращает всё: и правила, и потраченное.
// Какого года вещь и из какой она книги, ядро не знает: спрашивает справочник столов (rules.table).

import { walkHero } from '../format/hero.js';
import { tableOf } from '../format/allow.js';
import { Report } from '../format/check.js';
import { fitLevel } from './level-fit.js';

/** @typedef {import('./ctx.js').Ctx} Ctx */

/** Ошибки записи героя по его правилам. @param {any} hero @param {any} rules */
function wrong(hero, rules) {
  const r = new Report();
  walkHero(hero, rules, r);
  return r.errs;
}

/**
 * «Первобытное знание» (3 уровень): о чём спрашивает умение и на каком оно уровне. Спросить можно о том, чего не хватает: ответа,
 * прибавки черты («+1 к чему») или годного варианта вместо того, которого в этих правилах нет. Саму черту заново не спрашивают.
 * @param {any} rules @param {string} err
 */
function askWords(rules, err) {
  const m = /^build\.(?:lv\[(\d+)\]\.)?picks\.([\w-]+): (.*)/.exec(err);
  if (!m) return null;
  const at = m[1] ? `${Number(m[1]) + 1} уровень` : 'создание героя', plus = /^черта «?([\w-]+)»?: (?:ещё нужно выбрать )?\+1 к/.exec(m[3]);
  if (plus) return `«${rules.feats.get(plus[1])?.n || plus[1]}»: какая характеристика вырастет (${at})`;
  const born = !m[1] && rules.features.get(m[2])?.f;
  if (born?.asi) return `«${born.n}» (${at})`;
  const c = rules.choices.get(m[2]), f = c && [...rules.features.values()].find((/** @type {any} */ x) => x.f.choose?.includes(c.c));
  if (!/^не выбрано/.test(m[3]) && (!c || c.c.from?.feats || c.c.from?.asi)) return null;
  return `«${f?.f.n || c?.c.n || m[2]}» (${at})`;
}

/**
 * Герой с ответами, которые дают вместе с решением. @param {any} hero @param {Record<string, any>} [picks] {уровень: {выбор: ответ}},
 * уровень 0 — создание
 */
export function withPicks(hero, picks = {}) {
  const b = hero.build;
  return { ...hero, build: { ...b, ...(picks[0] ? { picks: { ...b.picks, ...picks[0] } } : {}), lv: b.lv.map((/** @type {any} */ e, /** @type {number} */ i) => (picks[i + 1] ? { ...e, picks: { ...e.picks, ...picks[i + 1] } } : e)) } };
}

/** Что из взятого держится на прежнем решении, именами. @param {any} rules @param {string[]} errs */
function usedWords(rules, errs) {
  const ids = errs.flatMap((e) => [...e.matchAll(/«([a-z0-9-]+)»/g)].map((m) => m[1]));
  const maps = [rules.options, rules.feats, rules.spells, rules.features, rules.subclasses, rules.classes, rules.races, rules.backgrounds];
  const names = [...new Set(ids.map((id) => { const x = maps.find((m) => m.has(id))?.get(id); return x?.n || x?.f?.n; }).filter(Boolean))];
  return names.length ? `Герой уже пользуется этим: ${names.slice(0, 3).join(', ')}` : 'Герой уже пользуется тем, что это решение меняет';
}

/**
 * table.set {k, v?} или {list: [{k, v?}…]}: решение стола. v — год, 'yes', 'no'; без v — как в основе; k '*' — снять все решения;
 * k 'base' — другая основа: меняются общие правила и то, что герой возьмёт дальше, а взятое остаётся прежним (house.kept).
 * picks {уровень: {выбор: ответ}} — ответы на вопросы, которые появляются вместе с правилом (L.late в create/levelup.js); 0 — создание.
 * @param {Ctx} c @param {any} cmd
 */
export function tableSet(c, cmd) {
  const T = c.rules.table;
  if (!T) c.no('bad', 'Правила стола здесь не настраивают');
  const list = cmd.list || [{ k: cmd.k, v: cmd.v }];
  for (const x of list) {
    if (typeof x?.k !== 'string' || (x.k !== '*' && !['no', c.h.edition].some((v) => T.can(x.k, v)))) c.no('bad', 'Такой вещи в правилах нет');
    if (x.k !== '*' && x.v !== undefined && !T.can(x.k, x.v)) c.no('bad', 'Для этой вещи так решить нельзя');
  }
  const was = c.h, { edition, house } = T.turn(was, { list });
  if (edition === was.edition && ['mix', 'opt', 'rules'].every((p) => JSON.stringify(house?.[p] ?? null) === JSON.stringify(was.house?.[p] ?? null))) c.no('same', 'У вашего стола уже так');
  const { house: _h, ...rest } = was;
  if (Object.keys(cmd.picks || {}).some((lvl) => Number(lvl) !== 0 && !was.build.lv[Number(lvl) - 1])) c.no('bad', 'Такого уровня у героя нет');
  const next = withPicks({ ...rest, edition, ...(house ? { house } : {}) }, cmd.picks);
  const rules = tableOf(c.rules, next), before = new Set(wrong(was, c.rules));
  const errs = wrong(next, rules).filter((e) => !before.has(e));
  if (errs.length) {
    const asks = [...new Set(errs.map((e) => askWords(rules, e)).filter(Boolean))];
    c.no(asks.length ? 'ask' : 'in-use', asks.length ? `Вместе с этим правилом нужно выбрать: ${asks.join(', ')}`
      : `${usedWords(c.rules, errs)}. Отмените в «Пути героя» уровень, где это взято, и решите снова`, { go: 'grow', ...(asks.length ? { need: { field: 'table', n: 'Выберите вместе с правилом' } } : {}) });
  }
  // здоровый остаётся здоровым: черта другого года меняет самый большой запас хитов, а не ранит и не лечит
  const whole = c.st.hp.cur > 0 && c.st.hp.cur === c.sheet().hp.max;
  c.h = next;
  c.rules = rules;
  c._subst = null;
  c.dirty();
  fitLevel(c);
  // хитов не больше нового максимума
  const max = c.sheet().hp.max;
  if (c.st.hp.cur > max || (whole && c.st.hp.cur !== max)) { c.st.hp = { ...c.st.hp, cur: max }; c.dirty(); }
  c.emit('house', { k: `table.${list.length === 1 ? list[0].k : 'list'}`, on: list.some((/** @type {any} */ x) => x.v !== undefined && x.v !== 'no') });
}
