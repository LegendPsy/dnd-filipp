// Предыстории «Уайлдмаунта» (EGW, стр. 203), которые книга строит на предысториях «Книги игрока»: числа, вещи и умение те же,
// меняется место в мире. Своё умение только у рождённого Люксоном: приют даёт другая вера.
import { feat, TALK } from './common.js';
import { phb } from './phb.js';

/** @param {string} base id предыстории «Книги игрока» @param {string} id @param {string} n @param {string} en @param {any} [more] */
const like = (base, id, n, en, more = {}) => {
  const { srd: _srd, alt: _alt, note: _note, ...b } = phb.find((x) => x.id === base);
  return {
    ...b, id, n, en, book: 'egw', page: 203,
    // ключи ответов свои: у двух предысторий с одним ключом ответы героя перепутались бы
    ...(b.choose ? { choose: b.choose.map((/** @type {any} */ c) => ({ ...c, id: c.id.replace(base, id) })) } : {}),
    ...more,
  };
};

/** @type {any[]} */
export const egw = [
  like('spy', 'augen-trust', 'Агент Доверия Ауген', 'Augen Trust (Spy)'),
  like('sage', 'cobalt-scholar', 'Кобальтовый учёный', 'Cobalt Scholar (Sage)'),
  like('acolyte', 'luxonborn', 'Рождённый Люксоном', 'Luxonborn (Acolyte)', { feats: [feat('shelter-of-the-luxon', 'Приют для верующих', TALK)] }),
  like('criminal', 'myriad-operative', 'Агент Мириады', 'Myriad Operative (Criminal)'),
  like('sailor', 'revelry-pirate', 'Пират Ревелри', 'Revelry Pirate (Sailor)'),
];
