// Поправки данных вещей после сверки текстов с английской книгой (тред «Вернуть условия в тексты вещей», 2026-12-18).
// Надстройка поверх magic.js и всех остальных слоёв (magic.js собирает build.py, руками его не правим).
//
// FIX[id] = {drop?, mods?, cost?}:
//   drop — ключи изменений листа, которые у вещи были неверными (убираются все с таким ключом);
//   mods — верные изменения вместо них;
//   cost — цена хода кнопок вещи по id кнопки, где книга говорит иначе, чем записано.
//
// Время накладывания заклинаний из вещей не трогаем, если книга прямо не называет действие вещи
// (по правилам 2014 заклинание из вещи идёт со своим временем накладывания, пока вещь не скажет иначе).

/** @typedef {{drop?: string[], mods?: any[], cost?: Record<string, string>}} Fix */

/** @type {Record<string, Fix>} */
export const FIX = {
  // «+1 к КД и спасброскам»; +4 только к спасброскам и проверкам, чтобы не выронить вещь из руки (это в тексте).
  'netherese-ring-of-protection': { drop: ['save.all'], mods: [{ k: 'save.all', v: 1 }] },
  // +1 доспехом он становится, только когда весь руидий уничтожен (решает мастер); до того — сопротивление, дыхание под водой и плавание.
  'ruidium-armor': { drop: ['ac'], mods: [{ k: 'speed.swim', v: 'speed.walk' }] },
  // +1 к спасброскам только против заклинаний и других магических эффектов.
  'leather-golem-armor': { drop: ['save.all'], mods: [{ k: 'save.all', v: 1, if: 'vs:spell|magic' }] },
  // Заклинания бонусным действием; владение Запугиванием и Убеждением.
  'weapon-of-thrones-command': {
    mods: [{ k: 'skill.prof.intimidation' }, { k: 'skill.prof.persuasion' }],
    cost: Object.fromEntries(['command', 'zone-of-truth', 'banishment', 'compulsion', 'dominate-person'].map((s) => [`weapon-of-thrones-command-cast-${s}`, 'bonus'])),
  },
  // Прыжок и Левитация на себя бонусным действием.
  'armor-of-weightlessness': { cost: { 'armor-of-weightlessness-cast-jump': 'bonus', 'armor-of-weightlessness-cast-levitate': 'bonus' } },
  // Элементаль призывается действием (слово команды), а не за минуту, как само заклинание.
  'bowl-of-commanding-water-elementals': { cost: { 'bowl-of-commanding-water-elementals-cast-conjure-elemental': 'action' } },
  'brazier-of-commanding-fire-elementals': { cost: { 'brazier-of-commanding-fire-elementals-cast-conjure-elemental': 'action' } },
  'censer-of-controlling-air-elementals': { cost: { 'censer-of-controlling-air-elementals-cast-conjure-elemental': 'action' } },
  'stone-of-controlling-earth-elementals': { cost: { 'stone-of-controlling-earth-elementals-cast-conjure-elemental': 'action' } },
};
