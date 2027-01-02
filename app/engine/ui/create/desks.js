// «По каким правилам играет ваша компания?» — первый вопрос создания: из чего выбирают. Сначала столы героев этого устройства
// («Как у героя …»: новый герой той же компании берёт всё договорённое разом), потом правила книги, потом свой набор.
import { isOwn, listLocal, readLocal } from '../../store/local.js';
import { isSample } from '../samples.js';
import { deskSay } from '../table.js';

/** Стол на выбор. @typedef {import('../../create/create.js').Desk} Desk */

/** Столов героев показываем не больше: дальше листать дольше, чем собрать свой. */
const MAX = 3;
/** Свой набор: собирают в окне «Правила стола». */
export const OWN = 'own';

/** Одинаковы ли столы: порядок решений не важен. @param {any} v @returns {any} */
const sorted = (v) => (v && typeof v === 'object' ? Object.entries(v).filter(([, x]) => x !== false).sort(([a], [b]) => a.localeCompare(b)).map(([k, x]) => [k, sorted(x)]).filter(([, x]) => !Array.isArray(x) || x.length) : v);

/** @param {Storage} kv @param {any} rules собранный набор со справочником столов @returns {Desk[]} */
export function desksOf(kv, rules) {
  const t = rules.table, base = t.base({});
  const key = (/** @type {any} */ h) => JSON.stringify([t.base(h), sorted({ opt: h.house?.opt, rules: h.house?.rules, mix: h.house?.mix })]);
  const have = new Set([key({})]);
  /** @type {Desk[]} */
  const mine = [];
  for (const { id, name } of listLocal(kv)) {
    if (mine.length === MAX) break;
    const rec = isSample(id, kv) ? null : readLocal(kv, id), hero = rec?.hero;
    if (!hero || !isOwn(kv, id, rec) || have.has(key(hero))) continue;
    have.add(key(hero));
    const { opt, rules: own, mix } = hero.house || {};
    mine.push({ id: `hero:${id}`, n: `Как у героя «${hero.who?.name || name || 'Без имени'}»`, s: deskSay({ rules, hero }), edition: hero.edition, house: { ...(opt ? { opt } : {}), ...(own ? { rules: own } : {}), ...(mix ? { mix } : {}) } });
  }
  return [
    ...mine,
    { id: 'book', n: `Правила ${base} года`, s: 'Все книги, как написано. Поменять можно в любой день: «Настройки», «Правила стола».', house: {}, rec: !mine.length },
    { id: OWN, n: 'Свой набор', s: 'Отдельные правила другого года, книги по частям, домашние правила. Нажмите, чтобы собрать.' },
  ];
}
