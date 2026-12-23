// Броски в кнопках вещей (тред «Добавить броски в умения классов», 2026-12-14). Алексей: кнопка, которая только списывает заряд,
// а броска, о котором говорит описание, не делает, — «бред». Надстройка поверх всех слоёв вещей (magic, more, last, special, buttons, use):
// к действию вещи по его id дописываются числа. Что тут бывает:
// — save {ab, dc, half}: цель делает спасбросок; в описании кнопки видна Сл, после броска урона — сколько при провале и при успехе;
// — dmg [{d, t}]: кости урона бросаются в лоток вместе с нажатием;
// — atk + hit: бросок атаки вещью (до урона);
// — check {skill: [навыки или характеристика], dc}: проверку делает сам герой — кнопки навыков прямо в описании;
// — rep: несколько атак одним нажатием; roll + table: кость и строка таблицы словами (Палочка чудес, Додекаэдр, Мешок фокусов).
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
  'staff-of-withering-p1': { save: { ab: 'con', dc: 15, full: true } },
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
  'sphere-of-annihilation-b1': { check: { skill: 'arcana', dc: 25 } },
  // несколько атак одним нажатием (rep): у каждой свой бросок и свой урон
  'tentacle-rod-b1': { atk: 'melee-weapon', hit: 9, rep: 3 },
  'bracer-of-flying-daggers-b1': { atk: 'ranged-weapon', hit: 'pb + mod.dex', rep: 2, dmg: [{ d: '1d4 + mod.dex', t: 'pierce' }] },
  'wand-of-viscid-globs-p1': { atk: 'ranged-weapon', hit: 'spell.atk' },
  'dust-of-dryness-use': { save: { ab: 'con', dc: 13, half: true }, dmg: [{ d: '10d6', t: 'necro' }] },
  // сколько выпало — число на кости (духи рога, годы, часы до нового портала)
  'horn-of-valhalla-silver-m1': { roll: '2d4 + 2' },
  'horn-of-valhalla-brass-m1': { roll: '3d4 + 3' },
  'horn-of-valhalla-bronze-m1': { roll: '4d4 + 4' },
  'horn-of-valhalla-iron-m1': { roll: '5d4 + 5' },
  'horn-of-the-endless-maze-m1': { roll: '3d4 + 3' },
  'potion-of-longevity-use': { roll: '1d6 + 6' },
  'hammock-of-worlds-b1': { roll: '1d8' },
  'lesser-hammock-of-worlds-b1': { roll: '1d8' },
  'well-of-many-worlds-b1': { roll: '1d8' },
  // таблицы: кость бросается нажатием, строка таблицы — сразу словами (table: [от, до, что])
  // Палочка чудес: заряд и действие тратит «Случайное чудо»; выпало заклинание — его кнопка открывается на этот раунд,
  // бесплатно (отдельно заклинания палочки не выбрать: по правилам эффект только случайный)
  ...Object.fromEntries(['darkness', 'detect-thoughts', 'enlarge-reduce', 'faerie-fire', 'fireball', 'gust-of-wind', 'invisibility', 'lightning-bolt', 'slow', 'stinking-cloud']
    .map((sp) => [`wand-of-wonder-cast-${sp}`, { cost: 'free', pay: undefined, dc: 15, if: 'act:wand-of-wonder-p1' }])),
  'wand-of-wonder-p1': {
    roll: '1d100', eff: { dur: '1 round' },
    table: [
      [1, 5, 'Замедление на цель, Сл 15', 'wand-of-wonder-cast-slow'],
      [6, 10, 'Огонь фей вокруг цели, Сл 15', 'wand-of-wonder-cast-faerie-fire'],
      [11, 15, 'вы ошеломлены до начала своего следующего хода и считаете, что случилось что-то потрясающее'],
      [16, 20, 'Порыв ветра в сторону цели, Сл 15', 'wand-of-wonder-cast-gust-of-wind'],
      [21, 25, 'Обнаружение мыслей на цель; если цель не существо, вы получаете 1к6 психической энергией', 'wand-of-wonder-cast-detect-thoughts'],
      [26, 30, 'Зловонное облако на цели, Сл 15', 'wand-of-wonder-cast-stinking-cloud'],
      [31, 33, 'ливень радиусом 60 футов на цели до начала вашего хода, местность слабо заслонена'],
      [34, 36, 'рядом с целью появляется животное, которое вас не слушается: бросьте к100 — 1–25 носорог, 26–50 слон, 51–100 крыса'],
      [37, 46, 'Молния в сторону цели, Сл 15', 'wand-of-wonder-cast-lightning-bolt'],
      [47, 49, '600 бабочек радиусом 30 футов на 10 минут, местность сильно заслонена'],
      [50, 53, 'цель увеличивается, как от «Увеличения/уменьшения»; если не может — увеличиваетесь вы', 'wand-of-wonder-cast-enlarge-reduce'],
      [54, 58, 'Тьма на цели', 'wand-of-wonder-cast-darkness'],
      [59, 62, 'земля радиусом 60 футов зарастает травой; старая трава на минуту вырастает в 10 раз'],
      [63, 65, 'предмет на выбор мастера в 120 футах от цели, никем не носимый, уходит в Эфирный план'],
      [66, 69, 'вы уменьшаетесь, как от «Увеличения/уменьшения»', 'wand-of-wonder-cast-enlarge-reduce'],
      [70, 79, 'Огненный шар на цели, Сл 15', 'wand-of-wonder-cast-fireball'],
      [80, 84, 'вы становитесь невидимы, как от «Невидимости»', 'wand-of-wonder-cast-invisibility'],
      [85, 87, 'на цели вырастают листья, опадут через 24 часа'],
      [88, 90, 'поток самоцветов линией 30 на 5 футов: бросьте 1к4 × 10, каждый самоцвет — 1 дробящего, урон делится поровну между существами в линии'],
      [91, 95, 'вспышка радиусом 30 футов вокруг вас: вы и все видящие — спасбросок Телосложения Сл 15, иначе ослеплены на минуту'],
      [96, 97, 'кожа цели синеет на 1к10 дней'],
      [98, 100, 'цель (или вы, если цель не существо) — спасбросок Телосложения Сл 15: провал на 5 и больше — окаменение, другой провал — опутана и каменеет'],
    ],
  },
  'dodecahedron-of-doom-l1': {
    table: [
      [1, 2, 'взрыв: все в 20 футах — спасбросок Ловкости Сл 13, 9к8 силовым полем, успех — половина; додекаэдр уничтожен'],
      [3, 4, '«Свет» на додекаэдре'],
      [5, 6, '«Луч холода» (+5) в случайное существо в 60 футах'],
      [7, 8, '«Электрошок» (+5) по первому, кто его коснётся'],
      [9, 10, '«Тьма» на 10 минут'],
      [11, 12, 'первый коснувшийся получает 1к10 временных хитов на час'],
    ],
  },
  'faerie-dust-l1': {
    table: [
      [1, 70, 'полёт 60 футов на 10 минут'],
      [71, 80, 'спасбросок Телосложения Сл 11, иначе без сознания на минуту'],
      [81, 90, 'спасбросок Мудрости Сл 11, иначе «Смятение»'],
      [91, 100, 'невидимость на час, пока не атакует, не ранит и не наложит заклинание'],
    ],
  },
  'hook-of-fishers-delight-l1': {
    table: [
      [1, 10, 'сытная рыба: накормит на день'],
      [11, 14, 'рыбу можно метнуть на 120 футов: цель — спасбросок Силы Сл 15, иначе сбита с ног'],
      [15, 18, 'летучая певчая рыба на 2к4 часа'],
      [19, 20, 'сытная рыба и 2к10 временных хитов'],
    ],
  },
  'witchlight-watch-b3': {
    table: [
      [1, 2, 'часы снова готовы'],
      [3, 3, '«Невидимость» из часов недоступна до рассвета'],
      [4, 7, 'часы снова готовы'],
      [8, 8, '«Невидимость» из часов недоступна до рассвета'],
    ],
  },
  'mystery-key-l1': { table: [[1, 5, 'замок открылся, ключ исчез'], [6, 100, 'не подошёл']] },
  'sword-of-sharpness-l1': { table: [[1, 19, 'конечность цела, только лишний урон'], [20, 20, 'вы отсекли конечность — что это значит, решает мастер']] },
  'deck-of-wild-cards-b1': {
    atk: 'ranged-spell', hit: 'pb + mod.dex', roll: '1d4',
    table: [
      [1, 1, '♣ взрыв огня: цель и все в 5 футах — спасбросок Ловкости Сл 15, иначе 2к8 огнём'],
      [2, 2, '♦ молнии: цель — спасбросок Ловкости Сл 15, иначе ослеплена до конца вашего следующего хода; все в 10 футах от неё получают 1к6 электричеством'],
      [3, 3, '♥ лёд: ещё 1к10 холодом и спасбросок Телосложения Сл 15, иначе опутана до конца вашего следующего хода'],
      [4, 4, '♠ удар: цель и все в 5 футах получают 1к6 силовым полем и спасбросок Силы Сл 15, иначе падают ничком'],
    ],
  },
  ...Object.fromEntries([
    ['bag-of-tricks-gray', ['ласка', 'гигантская крыса', 'барсук', 'кабан', 'пантера', 'гигантский барсук', 'лютый волк', 'гигантский лось']],
    ['bag-of-tricks-rust', ['крыса', 'сова', 'мастиф', 'козёл', 'гигантский козёл', 'гигантский кабан', 'лев', 'бурый медведь']],
    ['bag-of-tricks-tan', ['шакал', 'обезьяна', 'бабуин', 'секироклюв', 'чёрный медведь', 'гигантская ласка', 'гигантская гиена', 'тигр']],
  ].map(([id, list]) => [`${id}-b1`, { roll: '1d8', table: /** @type {string[]} */ (list).map((n, i) => [i + 1, i + 1, n]) }])),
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
