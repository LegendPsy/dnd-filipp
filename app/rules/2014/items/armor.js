// Доспехи и щит редакции 2014 (Книга игрока).
// Собрано из страницы dnd.su «Доспехи, оружие, снаряжение, инструменты» и сверено отдельным разбором (см. README.md).

/** @type {any[]} */
export const armor = [
  { id: 'padded-armor', n: 'Стёганый доспех', en: 'Padded', book: 'phb', cat: 'armor', cost: '5 gp', lb: 8, armor: { cat: 'light', ac: 11, dex: true, stealth: 'dis' } },
  { id: 'leather-armor', n: 'Кожаный доспех', en: 'Leather', book: 'phb', cat: 'armor', cost: '10 gp', lb: 10, armor: { cat: 'light', ac: 11, dex: true } },
  { id: 'studded-leather-armor', n: 'Проклёпанный кожаный доспех', en: 'Studded Leather', book: 'phb', cat: 'armor', cost: '45 gp', lb: 13, armor: { cat: 'light', ac: 12, dex: true } },
  { id: 'hide-armor', n: 'Шкурный доспех', en: 'Hide', book: 'phb', cat: 'armor', cost: '10 gp', lb: 12, armor: { cat: 'medium', ac: 12, dex: 2 } },
  { id: 'chain-shirt', n: 'Кольчужная рубаха', en: 'Chain Shirt', book: 'phb', cat: 'armor', cost: '50 gp', lb: 20, armor: { cat: 'medium', ac: 13, dex: 2, metal: true } },
  { id: 'scale-mail', n: 'Чешуйчатый доспех', en: 'Scale Mail', book: 'phb', cat: 'armor', cost: '50 gp', lb: 45, armor: { cat: 'medium', ac: 14, dex: 2, stealth: 'dis', metal: true } },
  { id: 'breastplate', n: 'Кираса', en: 'Breastplate', book: 'phb', cat: 'armor', cost: '400 gp', lb: 20, armor: { cat: 'medium', ac: 14, dex: 2, metal: true } },
  { id: 'half-plate', n: 'Полулаты', en: 'Half Plate', book: 'phb', cat: 'armor', cost: '750 gp', lb: 40, armor: { cat: 'medium', ac: 15, dex: 2, stealth: 'dis', metal: true } },
  { id: 'spiked-armor', n: 'Шипастый доспех', en: 'Spiked Armor', book: 'scag', page: 121, cat: 'armor', cost: '75 gp', lb: 45, armor: { cat: 'medium', ac: 14, dex: 2, stealth: 'dis', metal: true } },
  { id: 'ring-mail', n: 'Колечный доспех', en: 'Ring Mail', book: 'phb', cat: 'armor', cost: '30 gp', lb: 40, armor: { cat: 'heavy', ac: 14, stealth: 'dis', metal: true } },
  { id: 'chain-mail', n: 'Кольчуга', en: 'Chain Mail', book: 'phb', cat: 'armor', cost: '75 gp', lb: 55, armor: { cat: 'heavy', ac: 16, str: 13, stealth: 'dis', metal: true } },
  { id: 'splint-armor', n: 'Наборный доспех', en: 'Splint', book: 'phb', cat: 'armor', cost: '200 gp', lb: 60, armor: { cat: 'heavy', ac: 17, str: 15, stealth: 'dis', metal: true } },
  { id: 'plate-armor', n: 'Латы', en: 'Plate', book: 'phb', cat: 'armor', cost: '1500 gp', lb: 65, armor: { cat: 'heavy', ac: 18, str: 15, stealth: 'dis', metal: true } },
  { id: 'shield', n: 'Щит', en: 'Shield', book: 'phb', cat: 'shield', cost: '10 gp', lb: 6, armor: { cat: 'shield', ac: 2 } },
];
