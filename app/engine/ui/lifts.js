// @ts-check
// УМЕНИЕ СИЛЬНЕЕ, ЧЕМ НАПИСАНО В ЕГО ОСНОВЕ. Текст умения говорит, каким оно приходит на первом своём уровне («один двойник»,
// «30 футов»), а старшее умение его меняет («до четырёх», «60 футов»). Старшее называет, кого улучшает, полем lifts
// (rules/2014, engine/format/types.js), и карточка младшего говорит об этом сама, до основного текста. Что улучшение потеряло
// свою карточку, ловит tests/rules/lifts.test.js.
import { featureText } from '../../texts/ru/describe.js';

/** Показатель опасности словами: 0.5 → «1/2». @param {number} v */
export const crWord = (v) => (v === 0.125 ? '1/8' : v === 0.25 ? '1/4' : v === 0.5 ? '1/2' : String(v));

/**
 * Что у этого героя улучшает умение с такими id (само действие и умение, которое его дало).
 * Текст: своя строка улучшения l, иначе короткое описание s; {destroy_cr} — число листа sheet.x.
 * @param {any} ctx {sheet, rules} @param {(string|undefined)[]} ids
 * @returns {{id: string, n: string, text: string}[]}
 */
export function liftsOf(ctx, ids) {
  /** @type {{id: string, n: string, text: string}[]} */
  const out = [];
  for (const f of ctx?.sheet?.feats || []) {
    const def = ctx.rules?.features?.get?.(f.id)?.f;
    if (!def?.lifts?.some((/** @type {string} */ x) => ids.includes(x)) || out.some((x) => x.id === f.id)) continue;
    const t = /** @type {any} */ (featureText(f));
    const text = String(t?.l || t?.s || def.note || '').replace(/\{(\w+)\}/g, (_, k) => crWord(ctx.sheet.x?.[k] ?? 0));
    out.push({ id: f.id, n: f.n || def.n, text });
  }
  return out;
}

/** То же строками для карточки: имя в кавычках нажимается само (marks.js). @param {any} ctx @param {any} a действие или умение листа @returns {string} */
export function liftText(ctx, a) {
  if (!a) return '';
  return liftsOf(ctx, [a.id, a.src?.id]).map((x) => `Улучшено умением «${x.n}». ${x.text}`).join('\n');
}
