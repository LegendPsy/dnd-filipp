// @ts-check
// ЧТО НАПОМНИТЬ В ЭТОМ ОКНЕ. Многое у героя работает само, и расчёт об этом знает, а решает игрок: бить ли вслед
// уходящему, с кем драться, вставать ли. Слова лежат в самих правилах изменением say.<минута> (dict.SAYS), поэтому
// приходят тем же путём, что и числа: от класса, расы, черты, вещи, состояния и чужого заклинания, с тем же условием.
// Показывает их одна деталь, engine/ui/remind.js.

/**
 * События, о которых экран сам не узнаёт, а минута для напоминания есть (ОЩ-126): умение вещи «когда враг убит» называет
 * себя в этом окне само, отдельных слов say.<минута> в данных вещи не нужно. @type {Record<string, string[]>}
 */
const BY_WHEN = {
  kill: ['kill'], fall: ['fall'], attacked: ['attacked'], ally: ['ally-damage', 'ally-hit', 'ally-attacked', 'ally-pushed'],
  other: ['other-roll', 'adv-roll', 'ally-fail', 'ally-save', 'see-cast'],
};
const listOf = (/** @type {any} */ x) => /** @type {string[]} */ ([]).concat(x ?? []);

/** Какие ещё события экран «Бой» приносит сам и тут же предлагает ответ кнопкой. */
const SEEN = new Set(['hit', 'hit-melee', 'damage', 'damage-elemental', 'zero', 'kept', 'turn-start', 'turn-end', 'my-hit', 'miss', 'attack', 'fail-save',
  'fail-check', 'save', 'check', 'crit', 'my-dmg', 'dmg-roll', 'cast-dmg', 'edge', 'one', 'half-save', 'my-heal', 'magic-missile', 'cast', 'dead']);

/**
 * Кто покажет умение с поводом (when): 'fight' — экран «Бой» в свой момент, 'rest' — окно «Отдых», '' — никто: случилось оно
 * за столом, и кнопка нужна игроку под рукой. @param {any} raw умение @returns {'fight'|'rest'|''}
 */
export function shownBy(raw) {
  const w = listOf(raw?.when).flatMap((x) => x.split(','));
  if (raw?.cost === 'auto' || w.some((x) => SEEN.has(x))) return 'fight';
  return w.some((x) => x === 'rest-short' || x === 'rest-long') ? 'rest' : '';
}

/**
 * @param {any} sheet лист @param {string} when слово dict.SAYS @param {import('./mods.js').RollCtx} [c] что известно о броске
 * @returns {Array<{n: string, v: string, src: any}>}
 */
export function says(sheet, when, c = {}) {
  /** @type {Array<{n: string, v: string, src: any}>} */
  const out = [];
  for (const m of sheet.changes?.get(`say.${when}`, c, sheet.hpOk) || []) {
    const n = m.src?.n || '';
    // число героя в словах: «Сл {8 + pb + mod.cha}» — считает лист
    const v = typeof m.v === 'string' && m.v.includes('{') ? m.v.replace(/\{([^}]+)\}/g, (/** @type {string} */ _a, /** @type {string} */ f) => String(sheet.valueOf({ ...m, v: f }))) : m.v;
    if (!out.some((x) => x.n === n && x.v === v)) out.push({ n, v, src: m.src });
  }
  for (const a of BY_WHEN[when] ? sheet.acts || [] : []) {
    if (!a.item || a.ok === false || a.cost === 'auto' || !listOf(a.when).some((w) => BY_WHEN[when].includes(w))) continue;
    if (a.res !== undefined && sheet.res?.[a.res]?.left === 0) continue;
    const n = a.src?.n || '', v = `можно «${a.n}»${a.cost === 'reaction' ? ', это ваша реакция' : ''}`;
    // своё слово у источника уже есть — оно точнее
    if (!out.some((x) => x.n === n)) out.push({ n, v, src: a.src });
  }
  return out;
}
