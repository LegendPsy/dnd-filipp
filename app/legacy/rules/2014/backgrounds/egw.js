// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/backgrounds/egw.js
import { feat, TALK } from './common.js';
import { phb } from './phb.js';
const like = (base, id, n, en, more = {}) => {
    const { srd: _srd, alt: _alt, note: _note, ...b } = phb.find((x) => x.id === base);
    return {
        ...b, id, n, en, book: 'egw', page: 203,
        ...(b.choose ? { choose: b.choose.map((c) => ({ ...c, id: c.id.replace(base, id) })) } : {}),
        ...more,
    };
};
export const egw = [
    like('spy', 'augen-trust', 'Агент Доверия Ауген', 'Augen Trust (Spy)'),
    like('sage', 'cobalt-scholar', 'Кобальтовый учёный', 'Cobalt Scholar (Sage)'),
    like('acolyte', 'luxonborn', 'Рождённый Люксоном', 'Luxonborn (Acolyte)', { feats: [feat('shelter-of-the-luxon', 'Приют для верующих', TALK)] }),
    like('criminal', 'myriad-operative', 'Агент Мириады', 'Myriad Operative (Criminal)'),
    like('sailor', 'revelry-pirate', 'Пират Ревелри', 'Revelry Pirate (Sailor)'),
];
