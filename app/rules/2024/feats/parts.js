// @ts-check
// Кирпичики черт 2024 года. Требование, прибавка к характеристике и строка о них пишутся один раз: слова карточки собирает сама запись,
// поэтому «Требуется Ловкость 13» на экране не может разойтись с тем, что проверяет приложение.

import { ABILITY_NAMES } from '../../../engine/format/dict.js';
import { AB6 } from '../../2014/feats/parts.js';

/** «Сила или Ловкость 13». */
export const STR_DEX = { any: [{ str: 13 }, { dex: 13 }] };

const AB = /** @type {Record<string, string>} */ (ABILITY_NAMES);
const ARMOR = /** @type {Record<string, string>} */ ({ light: 'лёгкими доспехами', medium: 'средними доспехами', heavy: 'тяжёлыми доспехами', shield: 'щитами' });
/** «Сила, Ловкость или Мудрость». @param {string[]} list */
const orList = (list) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} или ${list[list.length - 1]}`);

/** Требование словами. @param {any} pre @param {string} [need] то, чего нет в pre словами («метка тени») */
export function needLine(pre, need) {
  const out = [];
  if (!pre) return need ? `Требуется: ${need}.` : '';
  if (pre.lvl) out.push(`${pre.lvl} уровень`);
  if (pre.score) out.push(...Object.entries(pre.score).map(([a, v]) => `${AB[a]} ${v}`));
  if (pre.any) out.push(`${orList(pre.any.map((/** @type {any} */ x) => AB[Object.keys(x)[0]]))} ${Object.values(pre.any[0])[0]}`);
  if (pre.prof) out.push(`владение ${pre.prof === 'weapon.martial' ? 'воинским оружием' : ARMOR[pre.prof.slice(6)]}`);
  if (pre.cast) out.push(pre.cast === 'class' ? 'умение класса накладывать заклинания' : 'умение накладывать заклинания');
  if (need) out.push(need);
  return out.length ? `Требуется: ${out.join(', ')}.` : '';
}

/** Прибавка к характеристике словами. @param {any} asi */
export function asiLine(asi) {
  if (!asi) return '';
  // какая именно, решает другая черта героя (asi.like)
  if (asi.like) return `Характеристика заклинаний вашей метки +1 (не выше ${asi.max ?? 20}).`;
  const who = asi.from.length === AB6.length ? 'Любая характеристика' : orList(asi.from.map((/** @type {string} */ a) => AB[a]));
  return `${who} +1 (не выше ${asi.max ?? 20}).`;
}

/**
 * Запись черты. need — требование словами, которых в поле pre нет (метка дракона, боевой стиль); only — правило о самой черте, строкой перед описанием.
 * @param {any} head id, n, en, book, page @param {string} cat вид черты (dict.FEAT_CATS) @param {any} pre @param {any} body остальное и слова s, f
 */
export function feat(head, cat, pre, { s, f, need, only, ...rest }) {
  const line = [needLine(pre, need), only].filter(Boolean).join(' ');
  return { ...head, cat, ...(pre && Object.keys(pre).length ? { pre } : {}), ...rest, text: { s, f: [line, asiLine(rest.asi), f].filter(Boolean).join('\n') } };
}

/** Что остаётся от записи 2014 года: id и имя. @param {any} r @param {number} page */
const head = (r, page) => ({ id: r.id, n: r.n, en: r.en, book: 'phb', page });

/** Черта происхождения: в основе 2024 её даёт предыстория на 1 уровне, а взять можно и вместо обычной. @param {any} r @param {number} page @param {any} body */
export const origin = (r, page, { n, en, srd, ...body }) => feat({ ...head(r, page), ...(n ? { n, en } : {}), ...(srd ? { srd } : {}) }, 'origin', undefined, body);

/**
 * Общая черта, у которой есть версия 2014 года. «4 уровень» действует только в основе 2024 (там первый уровень даёт черту происхождения);
 * стол 2014 года берёт одну черту другого года и её уровня не меняет: человек возьмёт её и на первом.
 * @param {any} r @param {string} base @param {number} page @param {any} pre @param {any} body
 */
export const general = (r, base, page, pre, { n, en, srd, ...body }) => feat({ ...head(r, page), ...(n ? { n, en } : {}), ...(srd ? { srd } : {}) }, 'general', { ...(base === '2024' ? { lvl: 4 } : {}), ...pre }, body);

/** Новая общая черта: её «4 уровень» свой, он действует в любой основе. @param {string} id @param {string} n @param {string} en @param {string} book @param {number} page @param {any} pre @param {any} body */
export const fresh = (id, n, en, book, page, pre, body) => feat({ id, n, en, book, page }, 'general', { lvl: 4, ...pre }, body);

/** Новая черта происхождения. @param {string} id @param {string} n @param {string} en @param {string} book @param {number} page @param {any} body */
export const freshOrigin = (id, n, en, book, page, body) => feat({ id, n, en, book, page }, 'origin', undefined, body);

/** Эпический дар: 19 уровень, характеристика растёт до 30. @param {string} id @param {string} n @param {string} en @param {string} book @param {number} page @param {any} body @param {string[]} [from] @param {any} [pre] */
export const boon = (id, n, en, book, page, body, from = AB6, pre = {}) => feat({ id, n, en, book, page }, 'epic', { lvl: 19, ...pre }, { asi: { from, n: 1, max: 30 }, ...body });
