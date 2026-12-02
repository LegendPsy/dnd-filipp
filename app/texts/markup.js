// Разметка важного в своих текстах. Одна общая, её читает экран, а проверки читают тот же разбор.
//
//   {d:fire|8к6}              урон; после «d:» вид урона (id из словаря видов урона, 13 штук)
//   {h|1к8 + модификатор}     лечение и временные хиты
//   {r|спасбросок Ловкости}   бросок: атака, спасбросок, проверка (экран подчёркивает дважды)
//   {e|Когда кончается: …}    условие окончания (экран выносит отдельной строкой)
//
// Метки не вкладываются друг в друга. Всё остальное это обычный текст; \n разделяет абзацы.

/** Виды урона 2014 (как в словаре формата). */
export const DAMAGE_TYPES = ['acid', 'blunt', 'cold', 'elec', 'fire', 'force', 'necro', 'pierce', 'poi', 'psy', 'rad', 'slash', 'snd', 'roll'];

/** @typedef {{kind:'text'|'d'|'h'|'r'|'e', text:string, type?:string}} Piece */

const MARK = /\{([dhre])(?::([a-z]+))?\|([^{}]*)\}/g;

/**
 * Разбирает текст на куски: простой текст и метки.
 * @param {string} src
 * @returns {Piece[]}
 */
export function parseMarkup(src) {
  /** @type {Piece[]} */
  const out = [];
  let last = 0;
  for (const m of src.matchAll(MARK)) {
    if (m.index > last) out.push({ kind: 'text', text: src.slice(last, m.index) });
    /** @type {Piece} */
    const p = { kind: /** @type {any} */ (m[1]), text: m[3] };
    if (m[2]) p.type = m[2];
    out.push(p);
    last = m.index + m[0].length;
  }
  if (last < src.length) out.push({ kind: 'text', text: src.slice(last) });
  return out;
}

/**
 * Текст без меток (для проверок и для поиска).
 * @param {string} src
 */
export function plain(src) {
  return parseMarkup(src).map((p) => p.text).join('');
}
