// «Удвоенное заклинание» (Twinned Spell, PHB 2014): только заклинание, которое нацеливается на одно существо и у которого
// дальность не «на себя». Разъяснение Sage Advice Compendium: заклинание должно быть НЕ СПОСОБНО нацелиться больше чем
// на одно существо на том круге, которым его накладывают (Волшебная стрела, Палящий луч — нельзя; Луч холода,
// Цветной шарик — можно). Число целей и лучей с ростом круга ядро считает само по tgt.n и rep
// (Удержание личности — только 2 круг, Мистический заряд — только пока луч один).
//
// Здесь — то, чего по полям записи не видно: у заклинания нет tgt, области и «на себя», а целей больше одной
// или цель не существо (предмет, точка, труп, призыв). false — удвоить нельзя, true — можно, хотя поля говорят иное.
// Проверка: tests/rules/twin.test.js (каждое заклинание данных сверено с ожидаемым ответом).

/** @type {Record<string, boolean>} */
export const twin = {
  // цель не существо: предмет, место, область, труп, призванный дух, свой эффект без цели
  alarm: false, 'animal-shapes': false, 'wind-walk': false, 'bones-of-the-earth': false, 'druid-grove': false, 'animate-dead': false, 'animate-objects': false, 'antipathy-sympathy': false, 'arcane-eye': false, 'arcane-gate': false,
  'arcane-lock': false, 'bigbys-hand': false, 'blade-of-disaster': false, catapult: false, ceremony: false, clairvoyance: false,
  clone: false, 'conjure-animals': false, 'conjure-celestial': false, 'conjure-elemental': false, 'conjure-fey': false,
  'conjure-minor-elementals': false, 'conjure-woodland-beings': false, 'continual-flame': false, 'control-flames': false,
  'cordon-of-arrows': false, 'create-food-and-water': false, 'create-homunculus': false, 'create-magen': false,
  'create-or-destroy-water': false, 'create-spelljamming-helm': false, creation: false, 'dancing-lights': false, demiplane: false,
  'dimension-door': false, 'distort-value': false, 'drawmijs-instant-summons': false, druidcraft: false, 'dust-devil': false,
  'elemental-weapon': false, fabricate: false, 'find-familiar': false, 'find-greater-steed': false, 'find-steed': false,
  'find-traps': false, 'flame-arrows': false, 'flaming-sphere': false, forbiddance: false, 'galders-speedy-courier': false,
  'galders-tower': false, gate: false, 'gentle-repose': false, 'giant-insect': false, 'glyph-of-warding': false, goodberry: false,
  'grasping-vine': false, 'guardian-of-faith': false, 'guards-and-wards': false, 'heat-metal': false, 'holy-weapon': false,
  'illusory-script': false, 'infernal-calling': false, knock: false, 'leomunds-secret-chest': false, light: false, 'mage-hand': false,
  'magic-mouth': false, 'magic-stone': false, 'magic-weapon': false, 'meld-into-stone': false, mending: false, 'mighty-fortress': false,
  'minor-illusion': false, 'mirage-arcane': false, 'mold-earth': false, 'mordenkainens-faithful-hound': false,
  'mordenkainens-magnificent-mansion': false, 'mordenkainens-sword': false, passwall: false, 'phantom-steed': false,
  'planar-ally': false, prestidigitation: false, 'prismatic-wall': false, 'project-image': false, pyrotechnics: false,
  'rope-trick': false, 'shape-water': false, shillelagh: false, simulacrum: false, skywrite: false, snare: false, 'soul-cage': false,
  'speak-with-dead': false, 'spirit-of-death': false, 'spiritual-weapon': false, 'stone-shape': false, 'summon-aberration': false,
  'summon-beast': false, 'summon-celestial': false, 'summon-construct': false, 'summon-draconic-spirit': false,
  'summon-elemental': false, 'summon-fey': false, 'summon-fiend': false, 'summon-greater-demon': false, 'summon-lesser-demons': false,
  'summon-shadowspawn': false, 'summon-undead': false, 'swift-quiver': false, symbol: false, 'teleportation-circle': false,
  'temple-of-the-gods': false, 'tensers-floating-disk': false, thaumaturgy: false, 'tidal-wave': false, 'tiny-servant': false,
  'transport-via-plants': false, 'unseen-servant': false, 'wall-of-force': false, 'wall-of-ice': false, 'wall-of-stone': false,
  // целей может быть больше одной (в записи не числом, а словами)
  'beacon-of-hope': false, 'chaos-bolt': false, compulsion: false, 'divine-word': false, enthrall: false, 'incite-greed': false,
  'mass-heal': false, 'plane-shift': false, seeming: false, 'silvery-barbs': false,
  // область в записи — это дыхание, а цель одна: согласное существо, которого касаетесь
  'dragons-breath': true,
  // дунамантия и связанные знаки: предмет, свой карман, место
  'immovable-object': false, 'linked-glyphs': false,
};
