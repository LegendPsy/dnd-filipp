// Кирпичики для записи рас (тред E2): одинаковые особенности пишутся одной строкой.
// Всё это только сокращения: на выходе обычные записи формата (engine/format/README.md).

/** Все шесть характеристик. */
export const AB6 = ['str', 'dex', 'con', 'int', 'wis', 'cha'];

/** Все характеристики, кроме перечисленных. @param {string[]} not */
export const except = (...not) => AB6.filter((a) => !not.includes(a));

/** Тёмное зрение; больше 60 футов называется «превосходным». @param {string} p @param {number} [ft] */
export const dark = (p, ft = 60) => ({
  id: `${p}-darkvision`,
  n: ft > 60 ? 'Превосходное тёмное зрение' : 'Тёмное зрение',
  en: ft > 60 ? 'Superior Darkvision' : 'Darkvision',
  mods: [{ k: 'sense.darkvision', v: ft }],
});

/** Сопротивление одному или нескольким видам урона. @param {string} id @param {string} n @param {string} en @param {string|string[]} dmg */
export const resist = (id, n, en, dmg) => ({ id, n, en, mods: [].concat(/** @type {any} */ (dmg)).map((d) => ({ k: `res.${d}` })) });

/** Владение оружием. @param {string} id @param {string} n @param {string} en @param {string[]} weapons */
export const weapons = (id, n, en, weapons) => ({ id, n, en, mods: weapons.map((w) => ({ k: `prof.weapon.${w}` })) });

/** Владение инструментом без выбора. @param {string} id @param {string} n @param {string} en @param {string[]} tools */
export const tools = (id, n, en, tools) => ({ id, n, en, mods: tools.map((t) => ({ k: `prof.tool.${t}` })) });

/** Владение навыками. @param {string} id @param {string} n @param {string} en @param {string[]} skills */
export const skills = (id, n, en, skills) => ({ id, n, en, mods: skills.map((s) => ({ k: `skill.prof.${s}` })) });

/**
 * Врождённое заклинание расы.
 * @param {string} id заклинание  @param {string} ab характеристика  @param {{at?:number, slot?:number, use?:'long'|'short', swapable?:boolean}} [o]
 * Без `at` и без `use` — заговор (всегда с вами). С `use` — раз за отдых.
 */
export const sp = (id, ab, o = {}) => {
  const g = /** @type {any} */ ({ id, how: 'innate', ab });
  if (o.at) g.at = o.at;
  if (o.slot) g.slot = o.slot;
  if (o.use) g.use = { n: 1, on: o.use };
  return g;
};

/** Заклинание раз в продолжительный отдых с 1, 3 или 5 уровня. @param {string} id @param {string} ab @param {number} at @param {number} [slot] */
export const once = (id, ab, at, slot) => sp(id, ab, { at, slot, use: 'long' });

/**
 * «Интуиция»: к4 к проверке навыка — прибавка всегда к пользе, поэтому лист бросает её сам вместе с к20
 * (skill.<навык> = 1d4). Проверки инструментами лист не бросает — они в note.
 * @param {string} id @param {string} n @param {string} en @param {string} note @param {string[]} skills
 */
export const d4 = (id, n, en, note, skills) => ({
  id, n, en, mods: skills.map((s) => ({ k: `skill.${s}`, v: '1d4' })), note,
});

/** «+1 к двум (трём…) характеристикам на ваш выбор». @param {string} id @param {number} n @param {string[]} from */
export const plus = (id, n, from = AB6) => ({ id, n: 'Увеличение характеристик на выбор', en: 'Ability Score Increase', asi: { from, n } });

/** Выбор языков. @param {string} id @param {number} [count] */
export const anyLang = (id, count = 1) => ({ id, n: count > 1 ? 'Языки на выбор' : 'Язык на выбор', from: { langs: /** @type {'any'} */ ('any') }, count });

/** Ссылка в «Заклинания метки»: список заклинаний метки добавляется в список класса. Таблицу метки вносят треды классов. @param {string} id @param {string} n */
export const markSpells = (id, n) => ({
  id, n: `Заклинания метки (${n})`, en: 'Spells of the Mark',
  note: 'если есть «Использование заклинаний» или «Магия договора», заклинания метки добавляются в список класса; таблица метки — в книге Эберрона (ждёт тредов классов)',
});

/** Гибкие прибавки новых книг: либо +1 к трём разным характеристикам, либо +2 к одной и +1 к другой. @param {string} id */
export const flexPlus = (id) => ({ id, n: 'Увеличение характеристик на выбор', en: 'Ability Score Increase', asi: { from: AB6, n: 3, flex: true } });

/**
 * Размер «Маленький или Средний» на выбор игрока. Раса с этим выбором пишет `size: 'small'`:
 * «Средний» прибавляет одну ступень (`size` +1), «Маленький» оставляет как есть. Проверяет races.test.js.
 * @param {string} id
 */
export const sizeChoice = (id) => ({
  id, n: 'Размер',
  from: { opts: [{ id: 'small', n: 'Маленький', en: 'Small' }, { id: 'medium', n: 'Средний', en: 'Medium', mods: [{ k: 'size', v: 1 }] }] },
});
