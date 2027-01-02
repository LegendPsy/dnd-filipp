// Законы робота «Новичок», которым не нужен браузер (novice.js).

/** @typedef {{id: string, text: string, on: boolean, off: boolean}} Pick */
/** @typedef {{sheet: string, on: Pick[], last: Pick | null, lvl?: number}} Chosen */

/** Закон 2: выбранное лежит в записи. @param {Chosen[]} chosen @param {any} was @param {any} now @param {Set<string>} ids */
export function unwritten(chosen, was, now, ids) {
  const text = JSON.stringify([was, now]), out = [];
  const isIn = (/** @type {string} */ id) => text.includes(`"${id}"`) || text.includes(`:${id}"`);
  for (const { sheet, on, last } of chosen) {
    if (/берёте с собой/.test(sheet)) continue; // там называют набор («снаряжение прислужника»), а в записи лежат сами вещи
    for (const p of on) if (ids.has(p.id) && !isIn(p.id)) out.push(`на листе «${sheet}» было выбрано «${p.text}», а в записи героя этого нет`);
    if (last && ids.has(last.id) && !on.some((p) => p.id === last.id) && !isIn(last.id)) {
      out.push(`на листе «${sheet}» последним нажали «${last.text}», ушли дальше с «${on.map((p) => p.text).join('», «') || 'ничем'}», и «${last.text}» у героя нет`);
    }
  }
  return out;
}

/** Описки, которые делают люди: соседняя по звуку гласная, лишняя или пропущенная буква, «е» вместо «ё». @param {string} n @returns {string[]} */
export function slips(n) {
  const w = n.toLowerCase().replace(/ё/g, 'е').replace(/\s*\(.*\)/, ''), out = new Set([w]);
  const near = /** @type {Record<string, string>} */ ({ а: 'о', о: 'а', у: 'о', е: 'и', и: 'е', я: 'е', ы: 'и', э: 'е' });
  // у длинного имени люди помнят начало: ошибку ставим в первую гласную
  const i = [...w].findIndex((c, k) => near[c] && (k > 0 || c === 'э'));
  if (i >= 0 && w.length > 3) out.add(w.slice(0, i) + near[w[i]] + w.slice(i + 1));
  const d = /([а-я])\1/.exec(w);
  if (d) out.add(w.replace(d[0], d[1]));
  return [...out];
}
