// Броски в кнопках вещей (тред «Добавить броски в умения классов», 2026-12-14). Алексей: кнопка, которая только списывает заряд,
// а броска, о котором говорит описание, не делает, — «бред». Надстройка поверх всех слоёв вещей (magic, more, last, special, buttons, use):
// к действию вещи по его id дописываются числа. Что тут бывает:
// — save {ab, dc, half}: цель делает спасбросок; в описании кнопки видна Сл, после броска урона — сколько при провале и при успехе;
// — dmg [{d, t}]: кости урона бросаются в лоток вместе с нажатием;
// — atk + hit: бросок атаки вещью (до урона);
// — check {skill: [навыки или характеристика], dc}: проверку делает сам герой — кнопки навыков прямо в описании.
// Числа сверены с текстом вещи в приложении (texts/ru/items) и английским оригиналом книг; Сл и кости там записаны.

/** @type {Record<string, any>} */
export const ITEM_ROLLS = {
  // яды: спасбросок Телосложения цели, урон ядом
  'assassins-blood-use': { save: { ab: 'con', dc: 10, half: true }, dmg: [{ d: '1d12', t: 'poi' }] },
  'burnt-othur-fumes-use': { save: { ab: 'con', dc: 13 }, dmg: [{ d: '3d6', t: 'poi' }] },
  'drow-poison-use': { save: { ab: 'con', dc: 13 } },
  'midnight-tears-use': { save: { ab: 'con', dc: 17, half: true }, dmg: [{ d: '9d6', t: 'poi' }] },
  'pale-tincture-use': { save: { ab: 'con', dc: 16 }, dmg: [{ d: '1d6', t: 'poi' }] },
  'purple-worm-poison-use': { save: { ab: 'con', dc: 19, half: true }, dmg: [{ d: '12d6', t: 'poi' }] },
  'serpent-venom-use': { save: { ab: 'con', dc: 11, half: true }, dmg: [{ d: '3d6', t: 'poi' }] },
  'wyvern-poison-use': { save: { ab: 'con', dc: 15, half: true }, dmg: [{ d: '7d6', t: 'poi' }] },
  // палочки, жезлы, посохи и прочее с зарядами: Сл цели и урон
  'amethyst-lodestone-p2': { save: { ab: 'str', dc: 18 } },
  'blasted-goggles-p1': { save: { ab: 'dex', dc: 15 }, dmg: [{ d: '3d6', t: 'fire' }] },
  'gem-of-brightness-p1': { save: { ab: 'con', dc: 15 } },
  'gem-of-brightness-p2': { save: { ab: 'con', dc: 15 } },
  'hammer-of-thunderbolts-p1': { save: { ab: 'con', dc: 17 } },
  'mace-of-terror-p1': { save: { ab: 'wis', dc: 15 } },
  'mizzium-mortar-p1': { save: { ab: 'dex', dc: 15, half: true }, dmg: [{ d: '5d4', t: 'fire' }] },
  'mizzium-mortar-p2': { save: { ab: 'dex', dc: 15, half: true }, dmg: [{ d: '5d8', t: 'fire' }] },
  'pipes-of-haunting-p1': { save: { ab: 'wis', dc: 15 } },
  'ring-of-shooting-stars-p2': { save: { ab: 'dex', dc: 15, half: true }, dmg: [{ d: '5d4', t: 'fire' }] },
  'robe-of-scintillating-colors-p1': { save: { ab: 'wis', dc: 15 } },
  'rod-of-retribution-p1': { save: { ab: 'dex', dc: 13, half: true }, dmg: [{ d: '2d10', t: 'elec' }] },
  'staff-of-the-forgotten-one-p1': { save: { ab: 'con', dc: 'spell' } },
  'staff-of-withering-p1': { save: { ab: 'con', dc: 15 } },
  'talisman-of-pure-good-p1': { save: { ab: 'dex', dc: 20 } },
  'talisman-of-ultimate-evil-p1': { save: { ab: 'dex', dc: 20 } },
  'wand-of-fear-p1': { save: { ab: 'wis', dc: 15 } },
  'wand-of-paralysis-p1': { save: { ab: 'con', dc: 15 } },
  'wand-of-scowls-p1': { save: { ab: 'cha', dc: 10 } },
  'wand-of-smiles-p1': { save: { ab: 'cha', dc: 10 } },
  // бросок атаки вещью
  'iron-bands-of-bilarro-b1': { atk: 'ranged-weapon', hit: 'pb + mod.dex' },
  'ring-of-the-ram-p1': { atk: 'ranged-spell', hit: 7, dmg: [{ d: '2d10', t: 'force' }] },
  // проверку делает сам герой
  'amulet-of-the-planes-b1': { check: { skill: 'int', dc: 15 } },
  'cartographers-map-case-b1': { check: { skill: 'perception', dc: 15 } },
  'cartographers-map-case-b2': { check: { skill: 'perception', dc: 15 } },
  'coin-of-decisionry-b2': { check: { skill: 'arcana', dc: 15 } },
  'dark-shard-amulet-l1': { check: { skill: 'arcana', dc: 10 } },
  'hat-of-wizardry-l1': { check: { skill: 'arcana', dc: 10 } },
  'living-loot-satchel-b1': { check: { skill: 'sleight', dc: 15 } },
  'living-loot-satchel-b2': { check: { skill: 'sleight', dc: 15 } },
  'spyglass-of-clairvoyance-b1': { check: { skill: 'wis', dc: 15 } },
};

/**
 * Дописать числа к действиям вещей. Неизвестный id — ошибка сборки (опечатка не должна молча пропасть).
 * @param {any[]} list @returns {any[]}
 */
export function withRolls(list) {
  const seen = new Set();
  const out = list.map((it) => {
    if (!it.acts?.some((/** @type {any} */ a) => ITEM_ROLLS[a.id])) return it;
    return { ...it, acts: it.acts.map((/** @type {any} */ a) => { if (!ITEM_ROLLS[a.id]) return a; seen.add(a.id); return { ...a, ...ITEM_ROLLS[a.id] }; }) };
  });
  for (const id of Object.keys(ITEM_ROLLS)) if (!seen.has(id)) throw new Error(`items/rolls.js: нет действия вещи ${id}`);
  return out;
}
