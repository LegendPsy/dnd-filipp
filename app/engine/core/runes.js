// @ts-check
// Руны Рыцаря рун (TCE): на какой вещи какая вырезана (state.runes: {руна: uid вещи, '' — ни на какой}). По книге на одной
// вещи одна руна, вырезают после продолжительного отдыха, а подходит всё, что носят или держат в руке. Игрок ничего не
// назвал — руны сами ложатся на вещи по порядку, поэтому герои, начатые до этого поля, играются как раньше. Свойства рун
// лист считает и без вещи: чего нет в сумке приложения, то могло быть у героя за столом.

import { wornKind } from './wear.js';

/** @typedef {import('./ctx.js').Ctx} Ctx */

/** Что держат в руке или носят, кроме одежды и украшений. */
const HELD = new Set(['weapon', 'armor', 'shield', 'tool', 'focus', 'ring', 'staff', 'wand', 'rod', 'wondrous']);

/** Руны, которые герой знает. @param {any} sheet @returns {string[]} */
export const runesOf = (sheet) => (sheet.feats || []).filter((/** @type {any} */ f) => f.kind === 'option' && f.ch === 'runes').map((/** @type {any} */ f) => f.id);

/** Вещи, на которых можно вырезать руну: сначала то, что надето или в руках. @param {any} hero @param {any} rules @returns {any[]} */
export function runeThings(hero, rules) {
  const fit = (hero.bag?.items || []).filter((/** @type {any} */ it) => {
    if (it.eq !== undefined) return true;
    const rec = rules.items.get(it.id);
    return !!rec && (HELD.has(rec.cat) || wornKind(rec) !== 'bags' || String(rec.id).startsWith('signet-ring'));
  });
  return [...fit.filter((/** @type {any} */ x) => x.eq !== undefined), ...fit.filter((/** @type {any} */ x) => x.eq === undefined)];
}

/**
 * Где чья руна: {руна: uid}. Вещи, названной игроком, больше нет — руна ищет свободную; вещей меньше, чем рун, — '' (ждёт).
 * @param {any} hero @param {any} rules @param {string[]} ids руны героя @returns {Record<string, string>}
 */
export function runeMap(hero, rules, ids) {
  const uids = runeThings(hero, rules).map((x) => x.uid), said = hero.state?.runes || {};
  /** @type {Record<string, string>} */
  const m = {};
  for (const id of ids) if (said[id] === '' || uids.includes(said[id])) m[id] = said[id];
  for (const id of ids) if (m[id] === undefined) m[id] = uids.find((u) => !Object.values(m).includes(u)) || '';
  return Object.fromEntries(ids.map((id) => [id, m[id]]));
}

/** rune.set {id, uid}: вырезать руну на вещи; занята другой — руны меняются местами. @param {Ctx} c @param {any} cmd */
export function runeSet(c, cmd) {
  const ids = runesOf(c.sheet());
  if (!ids.includes(cmd.id)) c.no('none', 'Такой руны герой не знает');
  if (!runeThings(c.h, c.rules).some((x) => x.uid === cmd.uid)) c.no('item', 'На этой вещи руну не вырезать: подойдёт то, что носят или держат в руке', { go: 'bag' });
  const m = runeMap(c.h, c.rules, ids), was = m[cmd.id];
  if (was === cmd.uid) c.no('same', 'Эта руна уже на этой вещи');
  const other = ids.find((id) => m[id] === cmd.uid);
  if (other) m[other] = was;
  m[cmd.id] = cmd.uid;
  c.st.runes = m;
  c.emit('rune.set', { id: cmd.id, uid: cmd.uid });
  c.dirty();
}
