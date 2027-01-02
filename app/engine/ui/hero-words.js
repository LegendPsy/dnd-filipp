// Герой словами: «3 уровень · Варвар» и его главный класс. Для строк героя на главной и в «Удалённых».

/** Названия классов (сверено с rules/2014/classes, проверка tests/ui/home-parts.test.js). */
export const CLASS_N = {
  artificer: 'Изобретатель', barbarian: 'Варвар', bard: 'Бард', cleric: 'Жрец', druid: 'Друид', fighter: 'Воин',
  monk: 'Монах', paladin: 'Паладин', ranger: 'Следопыт', rogue: 'Плут', sorcerer: 'Чародей', warlock: 'Колдун',
  wizard: 'Волшебник',
};

/**
 * «3 уровень · Варвар», при нескольких классах «5 уровень · Варвар 3, Жрец 2» (число не отрывается от своего класса).
 * @param {any} hero @returns {string}
 */
export function heroLine(hero) {
  const lv = Array.isArray(hero?.build?.lv) ? hero.build.lv : [];
  if (!lv.length) return '';
  /** @type {Map<string, number>} */
  const by = new Map();
  for (const l of lv) by.set(l?.cls, (by.get(l?.cls) || 0) + 1);
  const name = (/** @type {string} */ c) => /** @type {Record<string, string>} */ (CLASS_N)[c] || c;
  const cls = by.size === 1 ? name([...by.keys()][0]) : [...by].map(([c, n]) => `${name(c)}\u00a0${n}`).join(', ');
  return `${lv.length} уровень · ${cls}`;
}

/** Главный класс героя (больше всего уровней) — для значка в медальоне. @param {any} hero @returns {string} */
export function mainClass(hero) {
  const lv = Array.isArray(hero?.build?.lv) ? hero.build.lv : [];
  /** @type {Map<string, number>} */
  const by = new Map();
  for (const l of lv) by.set(l?.cls, (by.get(l?.cls) || 0) + 1);
  return [...by].sort((x, y) => y[1] - x[1])[0]?.[0] || '';
}
