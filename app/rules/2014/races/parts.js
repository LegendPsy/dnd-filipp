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
 * (skill.<навык> = 1d4). Проверка инструментом — обычная проверка характеристики: к ней к4 прибавляет кнопка (toolDie).
 * @param {string} id @param {string} n @param {string} en @param {string} note @param {string[]} skills @param {string} [tool] какими инструментами («воровскими инструментами»)
 */
export const d4 = (id, n, en, note, skills, tool) => ({
  id, n, en, mods: skills.map((s) => ({ k: `skill.${s}`, v: '1d4' })), ...(tool ? { acts: [toolDie(id, n, tool)] } : {}), note,
});

/** Кнопка «к4 к проверке инструментом»: прибавляется к уже брошенной проверке характеристики. @param {string} id @param {string} n @param {string} tool */
export const toolDie = (id, n, tool) => ({
  id: `${id}-tool`, n: `${n}: к4`, cost: 'free', when: 'check', kinds: ['check'], hook: 'add-to-roll', roll: '1d4',
  note: `проверка ${tool}: бросьте характеристику, потом прибавьте к4; к навыкам этого умения лист бросает к4 сам`,
});

/** Заклинание с ценным компонентом, которому он здесь не нужен («requiring no material component»). @param {any} g */
export const noMat = (g) => ({ ...g, alter: [{ k: 'comp', v: 'ME' }] });

/** «+1 к двум (трём…) характеристикам на ваш выбор». @param {string} id @param {number} n @param {string[]} from */
export const plus = (id, n, from = AB6) => ({ id, n: 'Увеличение характеристик на выбор', en: 'Ability Score Increase', asi: { from, n } });

/** Выбор языков. @param {string} id @param {number} [count] */
export const anyLang = (id, count = 1) => ({ id, n: count > 1 ? 'Языки на выбор' : 'Язык на выбор', from: { langs: /** @type {'any'} */ ('any') }, count });

/**
 * Заклинания меток Эберрона (ERLW, глава 1, «Spells of the Mark») по кругам 1–5: с «Использованием заклинаний» или «Магией
 * договора» они входят в список класса героя (Grant.how 'list'), сами собой известными не становятся.
 * @type {Record<string, string[]>}
 */
export const MARKS = {
  warding: ['alarm', 'armor-of-agathys', 'arcane-lock', 'knock', 'glyph-of-warding', 'magic-circle', 'leomunds-secret-chest', 'mordenkainens-faithful-hound', 'antilife-shell'],
  shadow: ['disguise-self', 'silent-image', 'darkness', 'pass-without-trace', 'clairvoyance', 'major-image', 'greater-invisibility', 'hallucinatory-terrain', 'mislead'],
  detection: ['detect-evil-and-good', 'detect-poison-and-disease', 'detect-thoughts', 'find-traps', 'clairvoyance', 'nondetection', 'arcane-eye', 'divination', 'legend-lore'],
  storm: ['feather-fall', 'fog-cloud', 'gust-of-wind', 'levitate', 'sleet-storm', 'wind-wall', 'conjure-minor-elementals', 'control-water', 'conjure-elemental'],
  finding: ['faerie-fire', 'longstrider', 'locate-animals-or-plants', 'locate-object', 'clairvoyance', 'speak-with-plants', 'divination', 'locate-creature', 'commune-with-nature'],
  healing: ['cure-wounds', 'healing-word', 'lesser-restoration', 'prayer-of-healing', 'aura-of-vitality', 'mass-healing-word', 'aura-of-purity', 'aura-of-life', 'greater-restoration'],
  hospitality: ['goodberry', 'sleep', 'aid', 'calm-emotions', 'create-food-and-water', 'leomunds-tiny-hut', 'aura-of-purity', 'mordenkainens-private-sanctum', 'hallow'],
  handling: ['animal-friendship', 'speak-with-animals', 'beast-sense', 'calm-emotions', 'beacon-of-hope', 'conjure-animals', 'aura-of-life', 'dominate-beast', 'awaken'],
  making: ['identify', 'tensers-floating-disk', 'continual-flame', 'magic-weapon', 'conjure-barrage', 'elemental-weapon', 'fabricate', 'stone-shape', 'creation'],
  passage: ['expeditious-retreat', 'jump', 'misty-step', 'pass-without-trace', 'blink', 'phantom-steed', 'dimension-door', 'freedom-of-movement', 'teleportation-circle'],
  sentinel: ['compelled-duel', 'shield-of-faith', 'warding-bond', 'zone-of-truth', 'counterspell', 'protection-from-energy', 'death-ward', 'guardian-of-faith', 'bigbys-hand'],
  scribing: ['comprehend-languages', 'illusory-script', 'animal-messenger', 'silence', 'sending', 'tongues', 'arcane-eye', 'confusion', 'dream'],
};

/** «Заклинания метки»: заклинания метки добавляются в список класса. @param {string} id @param {string} n @param {string} mark ключ MARKS */
export const markSpells = (id, n, mark) => ({
  id, n: `Заклинания метки (${n})`, en: 'Spells of the Mark',
  spells: MARKS[mark].map((s) => ({ id: s, how: 'list' })),
  note: 'если вы умеете накладывать заклинания, заклинания метки входят в список вашего класса: их можно выучить или подготовить, как остальные',
});

/** Полёт, который пропадает в среднем и тяжёлом доспехе. @param {string} id @param {number|string} v */
export const wings = (id, v) => ({ id, n: 'Полёт', en: 'Flight', mods: [{ k: 'speed.fly', v, if: '!armor:medium|heavy' }], note: 'пока на вас нет среднего или тяжёлого доспеха' });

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
