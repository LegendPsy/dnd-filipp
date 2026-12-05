// Наборы снаряжения: вещи внутри набора записаны в contains.
// Собрано из страницы dnd.su «Доспехи, оружие, снаряжение, инструменты» и сверено отдельным разбором (см. README.md).

/** @type {any[]} */
export const packs = [
  { id: 'entertainers-pack', n: 'Набор артиста', en: 'Entertainer\'s Pack', book: 'phb', cat: 'pack', cost: '40 gp', contains: [{ id: 'backpack' }, { id: 'bedroll' }, { id: 'costume-clothes', n: 2 }, { id: 'candle', n: 5 }, { id: 'rations', n: 5 }, { id: 'waterskin' }, { id: 'disguise-kit' }] },
  { id: 'burglars-pack', n: 'Набор взломщика', en: 'Burglar\'s Pack', book: 'phb', cat: 'pack', cost: '16 gp', contains: [{ id: 'backpack' }, { id: 'ball-bearings' }, { id: 'string' }, { id: 'bell' }, { id: 'candle', n: 5 }, { id: 'crowbar' }, { id: 'hammer' }, { id: 'piton', n: 10 }, { id: 'hooded-lantern' }, { id: 'oil-flask', n: 2 }, { id: 'rations', n: 5 }, { id: 'tinderbox' }, { id: 'waterskin' }, { id: 'hempen-rope' }] },
  { id: 'diplomats-pack', n: 'Набор дипломата', en: 'Diplomat\'s Pack', book: 'phb', cat: 'pack', cost: '39 gp', contains: [{ id: 'chest' }, { id: 'map-scroll-case', n: 2 }, { id: 'fine-clothes' }, { id: 'ink' }, { id: 'ink-pen' }, { id: 'lamp' }, { id: 'oil-flask', n: 2 }, { id: 'paper', n: 5 }, { id: 'perfume' }, { id: 'sealing-wax' }, { id: 'soap' }] },
  { id: 'dungeoneers-pack', n: 'Набор исследователя подземелий', en: 'Dungeoneer\'s Pack', book: 'phb', cat: 'pack', cost: '12 gp', contains: [{ id: 'backpack' }, { id: 'crowbar' }, { id: 'hammer' }, { id: 'piton', n: 10 }, { id: 'torch', n: 10 }, { id: 'tinderbox' }, { id: 'rations', n: 10 }, { id: 'waterskin' }, { id: 'hempen-rope' }] },
  { id: 'explorers-pack', n: 'Набор путешественника', en: 'Explorer\'s Pack', book: 'phb', cat: 'pack', cost: '10 gp', contains: [{ id: 'backpack' }, { id: 'bedroll' }, { id: 'mess-kit' }, { id: 'tinderbox' }, { id: 'torch', n: 10 }, { id: 'rations', n: 10 }, { id: 'waterskin' }, { id: 'hempen-rope' }] },
  { id: 'priests-pack', n: 'Набор священника', en: 'Priest\'s Pack', book: 'phb', cat: 'pack', cost: '19 gp', contains: [{ id: 'backpack' }, { id: 'blanket' }, { id: 'candle', n: 10 }, { id: 'tinderbox' }, { id: 'alms-box' }, { id: 'incense', n: 2 }, { id: 'censer' }, { id: 'vestments' }, { id: 'rations', n: 2 }, { id: 'waterskin' }] },
  { id: 'scholars-pack', n: 'Набор учёного', en: 'Scholar\'s Pack', book: 'phb', cat: 'pack', cost: '40 gp', contains: [{ id: 'backpack' }, { id: 'book-of-lore' }, { id: 'ink' }, { id: 'ink-pen' }, { id: 'parchment', n: 10 }, { id: 'sand-bag' }, { id: 'small-knife' }] },
];
