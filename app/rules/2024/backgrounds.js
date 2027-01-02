// @ts-check
// Предыстории 2024 года: {id: правка записи 2014}. Здесь образец (Прислужник и Солдат, они есть в открытых правилах 5.2.1); остальные
// вносит часть В1 так же. Книга даёт каждой одно и то же: три характеристики, черту происхождения, два навыка, один инструмент и
// снаряжение набором или 50 золотых.
//
// Чего в записи нет, потому что оно общее для всех предысторий и идёт из правила origin (origin.js): самих прибавок (+2 и +1 или по +1,
// здесь только три характеристики полем asi), Общего языка и двух языков на выбор. Поэтому запись годится и столу 2014: там прибавки
// даёт раса, а навыки, черта и снаряжение остаются.

/** Вещь без записи в правилах, по имени. @param {string} name */
const named = (name) => ({ name });

/**
 * Предыстория 2024 года.
 * @param {any} r запись 2014 @param {number} page
 * @param {{asi: string[], feat: string, set?: Record<string, string>, skills: string[], tools?: string[], tool?: any, kit: any[], gp: number, srd?: boolean, s: string, f: string}} o
 *   feat — черта происхождения, set — что в ней уже выбрано («Посвящённый в магию» жреца); tools — инструмент из книги, tool — выбор
 *   инструмента ({id, n, from}); kit — вещи набора А, gp — золото в нём же; набор Б у всех один: 50 золотых
 */
const past = (r, page, { asi, feat, set, skills, tools, tool, kit, gp, srd, s, f }) => ({
  id: r.id, n: r.n, en: r.en, book: 'phb', page, ...(srd ? { srd } : {}),
  asi, skills, ...(tools ? { tools } : {}),
  choose: [{ id: `${r.id}-feat`, n: 'Черта', from: { feats: [feat], ...(set ? { set } : {}) } }, ...(tool ? [tool] : [])],
  equip: [{ or: [[...kit, { gp }], [{ gp: 50 }]] }],
  feats: [], text: { s, f },
});

/** @type {Record<string, (r: any, base?: string) => any>} */
export const backgrounds = {
  // с. 178
  acolyte: (r) => past(r, 178, {
    srd: true, asi: ['int', 'wis', 'cha'], feat: 'magic-initiate', set: { 'magic-initiate-class': 'magic-initiate-cleric' },
    skills: ['insight', 'religion'], tools: ['calligraphers-supplies'],
    kit: [{ id: 'calligraphers-supplies' }, named('Книга с молитвами'), { any: 'holy-symbol' }, { id: 'parchment', n: 10 }, { id: 'robes' }], gp: 8,
    s: 'Вы служили в храме и научились там простой магии жреца.',
    f: 'Вы служили в храме: в городе или в тихой роще. Там вы проводили обряды, переписывали священные тексты и учились у жреца. Служба и вера открыли вам немного божественной магии.',
  }),
  // с. 185
  soldier: (r) => past(r, 185, {
    srd: true, asi: ['str', 'dex', 'con'], feat: 'savage-attacker',
    skills: ['athletics', 'intimidation'], tool: { id: 'soldier-gaming', n: 'Игровой набор', from: { tools: 'gaming' } },
    kit: [{ id: 'spear' }, { id: 'shortbow' }, { id: 'arrow', n: 20 }, { same: 'soldier-gaming' }, { id: 'healers-kit' }, { id: 'quiver' }, { id: 'travelers-clothes' }], gp: 14,
    s: 'Вас рано научили воевать, и бить вы умеете больно.',
    f: 'Вы взяли в руки оружие, едва повзрослев, и с тех пор почти не выпускали его. Учения и бои вошли в привычку: если на вас нападут, тело само вспомнит, что делать.',
  }),
};
