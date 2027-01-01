// @ts-check
// ЧТО НАПОМНИТЬ В ЭТОМ ОКНЕ. Многое у героя работает само, и расчёт об этом знает, а решает игрок: бить ли вслед
// уходящему, с кем драться, вставать ли. Слова лежат в самих правилах изменением say.<минута> (dict.SAYS), поэтому
// приходят тем же путём, что и числа: от класса, расы, черты, вещи, состояния и чужого заклинания, с тем же условием.
// Показывает их одна деталь, engine/ui/remind.js.

/**
 * @param {any} sheet лист @param {string} when слово dict.SAYS @param {import('./mods.js').RollCtx} [c] что известно о броске
 * @returns {Array<{n: string, v: string, src: any}>}
 */
export function says(sheet, when, c = {}) {
  /** @type {Array<{n: string, v: string, src: any}>} */
  const out = [];
  for (const m of sheet.changes?.get(`say.${when}`, c, sheet.hpOk) || []) {
    const n = m.src?.n || '';
    if (!out.some((x) => x.n === n && x.v === m.v)) out.push({ n, v: m.v, src: m.src });
  }
  return out;
}
