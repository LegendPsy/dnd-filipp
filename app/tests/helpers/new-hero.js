// Готовый герой 1 уровня для проверок: собран тем же созданием героя, что у игрока, с принятыми советами; невыбранного
// в нём нет. Герои из tests/rules/helpers.js (walk) для этого не годятся: там заполнено только то, что нужно подклассу.
import { creator } from '../../engine/create/create.js';
import { apply } from '../../engine/core/apply.js';
import { quick } from '../../rules/2014/create/quick.js';
import { rules2014 } from '../../rules/2014/index.js';

export const C = creator(rules2014(), { quick });

/**
 * Герой 1 уровня нужного класса и подкласса; остальное — совет создания, а где совета нет, первое, что годится.
 * @param {string} cls @param {{sub?: string, house?: any, race?: string, bg?: string, name?: string, C?: any, edition?: string}} [o] @returns {any}
 */
export function newHero(cls, o = {}) {
  const K = o.C || C;
  let d = K.start({ house: o.house || {}, ...(o.edition ? { edition: o.edition } : {}) });
  for (let i = 0; i < 120; i++) {
    const q = K.questions(d).find((/** @type {any} */ x) => x.need && !x.done);
    if (!q) break;
    const ok = q.options.filter((/** @type {any} */ x) => x.ok);
    /** @type {any} */
    let v;
    if (q.id === 'class') v = cls;
    else if (q.id === 'race' && o.race) v = o.race;
    else if (q.id === 'bg' && o.bg) v = o.bg;
    else if (q.kind === 'scores') v = q.rec;
    else if (q.id === 'name') v = o.name || 'Проба';
    else if (q.kind === 'yesno') v = 'yes';
    else if (o.sub && ok.some((x) => x.id === o.sub)) v = o.sub;
    else if (q.rec !== null && q.rec !== undefined) v = q.rec;
    else if (q.kind === 'plus') v = Object.fromEntries(ok.slice(0, q.n).map((x) => [x.id, 1]));
    else v = q.n > 1 ? ok.slice(0, q.n).map((x) => x.id) : ok[0]?.id;
    d = K.answer(d, q.id, v);
  }
  const { hero, problems } = K.finish(d);
  if (problems.length) throw new Error(`герой не собрался: ${problems.join('; ')}`);
  return hero;
}

/** Ответ на вопрос нового уровня: то, чего хотим, иначе первое, что годится. @param {any} q @param {string} sub @returns {any} пусто — отвечать нечем */
export function reply(q, sub) {
  const ok = q.options.filter((/** @type {any} */ o) => o.ok);
  if (q.kind === 'hp') return 'avg';
  if (q.kind === 'sub') return ok.some((/** @type {any} */ o) => o.id === sub) ? sub : ok[0]?.id;
  if (q.kind === 'asi') {
    const two = ok.find((/** @type {any} */ o) => o.v + 2 <= (q.cap?.[o.id] || 20));
    return ok.length ? { ab: two ? { [two.id]: 2 } : Object.fromEntries(ok.slice(0, 2).map((/** @type {any} */ o) => [o.id, 1])) } : undefined;
  }
  if (q.kind === 'plus') return ok.length >= q.n ? Object.fromEntries(ok.slice(0, q.n).map((/** @type {any} */ o) => [o.id, 1])) : undefined;
  if (ok.length < q.n) return undefined;
  // заклинания — самого высокого круга: иначе у волшебника к 18 уровню в книге нет ни одного заклинания 2 круга, и «Мастерству заклинателя» брать нечего
  if (ok[0]?.lvl !== undefined) ok.sort((/** @type {any} */ a, /** @type {any} */ b) => b.lvl - a.lvl);
  return q.n > 1 ? ok.slice(0, q.n).map((/** @type {any} */ o) => o.id) : ok[0].id;
}

/**
 * Запись следующего уровня, собранная ответами на вопросы по одному, как в окне уровня.
 * @param {any} L leveler(rules) @param {any} hero @param {{id: string, cls: string}} sub @returns {{entry?: any, no?: string}} no — где тупик
 */
export function nextLevel(L, hero, sub) {
  let d = L.start(hero, sub.cls);
  for (let i = 0; ; i++) {
    const q = L.questions(hero, d).find((/** @type {any} */ x) => x.need && !x.done);
    if (!q) break;
    if (i > 40) return { no: `вопросы не кончаются, «${q.title}»` };
    const v = reply(q, sub.id);
    if (v === undefined) return { no: `«${q.title}» — выбирать не из чего, нужно ${q.n}` };
    d = L.answer(hero, d, q.id, v);
  }
  const { entry, problems } = L.finish(hero, d);
  return problems.length ? { no: problems.join('; ') } : { entry };
}

/**
 * Полный герой подкласса на уровне n: брал уровни по одному, как игрок.
 * @param {any} L leveler(rules) @param {{id: string, cls: string}} sub @param {number} n @returns {any}
 */
export function grownHero(L, sub, n) {
  let h = newHero(sub.cls, { sub: sub.id });
  while (h.build.lv.length < n) {
    const r = apply(h, { t: 'level.up', entry: nextLevel(L, h, sub).entry }, C.rules, {});
    if (r.no) throw new Error(`${sub.id}, ${h.build.lv.length + 1} уровень: ${r.no.n}`);
    h = r.hero;
  }
  return h;
}

/** Прошлые герои нескольких классов: следующий растёт из них. @type {Map<string, any>} */
const mixed = new Map();

/**
 * Герой нескольких классов: уровни по порядку, каждый взят ответами на вопросы окна уровня, как у игрока.
 * mixHero(L, [['champion', 2], ['school-of-evocation', 3]]) — воин 2, потом волшебник 3. Второй класс мастер разрешил,
 * характеристики по умолчанию все 15: требования второго класса не мешают проверке.
 * @param {any} L leveler(rules) @param {[string, number][]} plan подкласс и сколько уровней подряд
 * @param {{opt?: Record<string, boolean>, base?: Record<string, number>, C?: any, edition?: string}} [o] правила мастера, характеристики; C и edition —
 *   создание за другим столом и его основа
 * @returns {any}
 */
export function mixHero(L, plan, o = {}) {
  const { C: K = C, ...rest } = o, key = JSON.stringify([plan, rest]);
  if (!mixed.has(key)) {
    const [id, n] = plan[plan.length - 1];
    const sub = K.rules.subclasses.get(id);
    if (plan.length === 1 && n === 1) {
      const h = newHero(sub.cls, { sub: id, house: { opt: { multi: true, ...o.opt } }, C: K, edition: o.edition });
      mixed.set(key, { ...h, build: { ...h.build, gen: 'manual', base: { str: 15, dex: 15, con: 15, int: 15, wis: 15, cha: 15, ...o.base } } });
    } else {
      const h = mixHero(L, n > 1 ? [...plan.slice(0, -1), [id, n - 1]] : plan.slice(0, -1), o);
      const next = nextLevel(L, h, sub);
      const r = next.entry ? apply(h, { t: 'level.up', entry: next.entry }, K.rules, {}) : { no: { n: next.no } };
      if (r.no) throw new Error(`${key}, ${h.build.lv.length + 1} уровень: ${r.no.n}`);
      mixed.set(key, /** @type {any} */ (r).hero);
    }
  }
  return structuredClone(mixed.get(key));
}
