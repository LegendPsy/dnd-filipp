// Новые черты «Книги игрока» 2024 (гл. 5): в 2014 их не было, записи целиком.
import { half } from '../../2014/feats/parts.js';

/** @type {Record<string, any>} */
export const phbNew = {
  // с. 205. Требование «4 уровень» у новой черты своё, оно действует и в основе 2014
  'martial-weapon-training': {
    id: 'martial-weapon-training', n: 'Владение воинским оружием', en: 'Martial Weapon Training', book: 'phb', page: 205, pre: { lvl: 4 }, asi: half('str', 'dex'),
    mods: [{ k: 'prof.weapon.martial' }],
    text: {
      s: 'Сила или Ловкость +1, вы владеете всем воинским оружием.',
      f: 'Вы упражнялись с оружием воинов.\n— Сила или Ловкость растёт на 1, но не выше 20.\n— Вы владеете всем воинским оружием.',
    },
  },
};
