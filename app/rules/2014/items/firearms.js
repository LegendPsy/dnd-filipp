// Огнестрельное оружие «Руководства мастера» (стр. 267–268): эпоха Возрождения, современное и футуристическое.
// Отдельно от weapons.js нарочно: оттуда берут выборы «воинское оружие» (черты, монах, мастер оружия), а владеть
// огнестрельным надо отдельно (свойство firearm, ключ prof.weapon.firearm или правило мастера firearms).
// «Боекомплект» (reload): патроны в магазине — это charges оружия, выстрел тратит один, кнопка «Перезарядить» берёт патроны
// из сумки; цену, действие или бонусное действие, выбирает игрок (два умения с as, как «Дикий облик» Круга Луны).

/**
 * Современное и футуристическое оружие с магазином.
 * @param {string} id @param {string} n @param {string} en @param {number} lb @param {string} d @param {string} t
 * @param {[number, number]} rng @param {number} max выстрелов в магазине @param {string[]} props @param {string} ammo
 */
const gun = (id, n, en, lb, d, t, rng, max, props, ammo) => {
  const reload = { hook: 'reload', reload: { from: ammo, ...(ammo === 'energy-cell' ? { full: true } : {}) }, note: ammo === 'energy-cell' ? 'новая энергоячейка из сумки наполняет магазин целиком' : 'патроны берутся из сумки: сколько не хватает и сколько есть' };
  return {
    id, n, en, book: 'dmg', page: 268, cat: 'weapon', lb, when: 'carried', charges: { max },
    weapon: { cat: 'martial', range: 'ranged', d, t, props: ['ammunition', 'firearm', 'reload', ...props].sort(), rng, ammo },
    acts: [
      { id: `${id}-reload`, n: 'Перезарядить', cost: 'action', ...reload },
      { id: `${id}-reload-bonus`, n: 'Перезарядить', as: `${id}-reload`, cost: 'bonus', ...reload },
      ...(props.includes('burst') ? [{
        id: `${id}-burst`, n: 'Очередь', cost: 'action', pay: [{ charges: 10 }], range: rng[0], area: { shape: 'cube', size: 10 },
        save: { ab: 'dex', dc: 15 }, dmg: [{ d: `${d} + mod.dex`, t }], note: '10 патронов; каждый в кубе 10 футов спасается или получает обычный урон оружия',
      }] : []),
    ],
  };
};

/** @type {any[]} */
export const firearms = [
  { id: 'pistol', n: 'Пистоль', en: 'Pistol', book: 'dmg', page: 268, cat: 'weapon', cost: '250 gp', lb: 3, weapon: { cat: 'martial', range: 'ranged', d: '1d10', t: 'pierce', props: ['ammunition', 'firearm', 'loading'], rng: [30, 90], ammo: 'firearm-bullet' } },
  { id: 'musket', n: 'Мушкет', en: 'Musket', book: 'dmg', page: 268, cat: 'weapon', cost: '500 gp', lb: 10, weapon: { cat: 'martial', range: 'ranged', d: '1d12', t: 'pierce', props: ['ammunition', 'firearm', 'loading', 'two-handed'], rng: [40, 120], ammo: 'firearm-bullet' } },
  {
    id: 'firearm-bullet', n: 'Пули', en: 'Renaissance Bullets (10)', book: 'dmg', page: 268, cat: 'ammo', cost: '3 gp', lb: 2, qty: 10, when: 'carried',
    acts: [{ id: 'firearm-bullet-use', n: 'Выстрелить', cost: 'free', pay: [{ item: 1 }], nock: true, note: 'заряжаете сами, следующая атака её и выпустит; обычно пуля уходит с атакой сама; пулю после боя не подобрать' }],
  },
  gun('automatic-pistol', 'Автоматический пистолет', 'Automatic Pistol', 3, '2d6', 'pierce', [50, 150], 15, [], 'modern-bullet'),
  gun('revolver', 'Револьвер', 'Revolver', 3, '2d8', 'pierce', [40, 120], 6, [], 'modern-bullet'),
  gun('hunting-rifle', 'Охотничья винтовка', 'Hunting Rifle', 8, '2d10', 'pierce', [80, 240], 5, ['two-handed'], 'modern-bullet'),
  gun('automatic-rifle', 'Автоматическая винтовка', 'Automatic Rifle', 8, '2d8', 'pierce', [80, 240], 30, ['burst', 'two-handed'], 'modern-bullet'),
  gun('shotgun', 'Дробовик', 'Shotgun', 7, '2d8', 'pierce', [30, 90], 2, ['two-handed'], 'modern-bullet'),
  { id: 'modern-bullet', n: 'Патроны', en: 'Modern Bullets (10)', book: 'dmg', page: 268, cat: 'ammo', lb: 1, qty: 10, when: 'carried' },
  gun('laser-pistol', 'Лазерный пистолет', 'Laser Pistol', 2, '3d6', 'rad', [40, 120], 50, [], 'energy-cell'),
  gun('antimatter-rifle', 'Винтовка на антиматерии', 'Antimatter Rifle', 10, '6d8', 'necro', [120, 360], 2, ['two-handed'], 'energy-cell'),
  gun('laser-rifle', 'Лазерная винтовка', 'Laser Rifle', 7, '3d8', 'rad', [100, 300], 30, ['two-handed'], 'energy-cell'),
  { id: 'energy-cell', n: 'Энергоячейка', en: 'Energy Cell', book: 'dmg', page: 268, cat: 'ammo', lb: 0.3125, when: 'carried' },
];
