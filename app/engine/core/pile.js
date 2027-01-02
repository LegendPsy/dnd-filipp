// @ts-check
// СТОПКА: одинаковые вещи лежат в сумке одной строкой «Зелье лечения · 3» (находка ПТ-6), откуда бы ни пришли: из запасов партии,
// «Находки», броска по таблице.

/** Надетость, место в рюкзаке, «к бою», номер и счёт принадлежат прежнему хозяину. @param {any} it */
export function bare(it) {
  const { uid, n, eq, att, in: box, rdy, ...rest } = structuredClone(it);
  return rest;
}
/** Вид вещи одной строкой: одинаковые вещи складываются в стопку. Порядок полей и пустые отметки роли не играют. @param {any} it */
export const faceOf = (it) => JSON.stringify(bare(it), (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined && x !== false && x !== 0 && x !== '').sort(([a], [b]) => (a < b ? -1 : 1))) : v));

/**
 * Куда ложится новая вещь: стопка таких же, которую не надели, не настроили и не убрали в рюкзак. Нет такой — undefined.
 * Сама по себе остаётся вещь, у которой что-то своё: заряды, настройка, содержимое (рюкзак), место под заклинание (чистый свиток).
 * Неизученные тоже порознь: общая стопка сказала бы игроку, что это одно и то же.
 * @param {any[]} items @param {any} it @param {any} rules
 */
export function pileOf(items, it, rules) {
  const rec = it.id === undefined ? undefined : rules?.items?.get?.(it.id);
  if (it.hid || it.via || rec?.charges || rec?.magic?.charges || rec?.magic?.attune || rec?.box) return undefined;
  if (it.sp === undefined && (rec?.acts || []).some((/** @type {any} */ a) => a.scroll !== undefined || a.store)) return undefined;
  const face = faceOf(it);
  return items.find((x) => x.eq === undefined && x.att === undefined && x.in === undefined && faceOf(x) === face);
}
