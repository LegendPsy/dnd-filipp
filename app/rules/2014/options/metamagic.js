// Варианты метамагии чародея (группа «metamagic»). Редакция 2014: десять вариантов — восемь из «Книги игрока»
// и два необязательных из «Котла Таши» (Ищущее, Преобразованное). Сверено с dnd.su (класс 101-sorcerer).
// На одно заклинание — один вариант; «Усиленное» и «Ищущее» можно добавить к другому (combo).

/**
 * Вариант метамагии: свободное действие при накладывании, цена в единицах чародейства, изменение заклинания alter.
 * @param {string} id @param {string} n @param {string} en @param {number|string} pay @param {any[]} alter @param {any} [more]
 */
const mm = (id, n, en, pay, alter, more = {}) => {
  const { book = 'phb', opt, note, where, ...act } = more;
  return {
    id, n, en, book, grp: 'metamagic', ...(opt ? { opt } : {}), ...(where ? { where } : {}), ...(book === 'phb' ? { srd: true } : {}),
    acts: [{ id: `mm-${id}`, cost: 'free', pay: [{ res: 'sorcery-points', n: pay }], alter, ...act, ...(note ? { note } : {}) }],
  };
};

/** Виды урона, которые меняет «Преобразованное заклинание»: звук, кислота, огонь, холод, электричество, яд. */
const TRANSMUTE = ['acid', 'cold', 'fire', 'elec', 'poi', 'snd'];

/** @type {any[]} */
export const metamagic = [
  // спасбросок от заклинания: Харизма существ (не меньше одного) преуспевают сами
  mm('careful', 'Аккуратное заклинание', 'Careful Spell', 1, [{ k: 'protect', v: 'max(1, mod.cha)' }], { if: 'has:save' }),
  // дальность 5 футов и больше — вдвое; «касание» — 30 футов
  mm('distant', 'Далёкое заклинание', 'Distant Spell', 1, [{ k: 'range', v: 2 }], { if: 'has:range|touch' }),
  // перебросить кости урона, не больше модификатора Харизмы (не меньше одной); можно вместе с другим вариантом
  mm('empowered', 'Усиленное заклинание', 'Empowered Spell', 1, [{ k: 'dmg.reroll', v: 'max(1, mod.cha)' }], { if: 'has:dmg', combo: true }),
  // длительность 1 минута и больше — вдвое, не больше 24 часов
  mm('extended', 'Продлённое заклинание', 'Extended Spell', 1, [{ k: 'dur', v: 2 }], { if: 'has:dur', note: 'только длительность от 1 минуты' }),
  // одна цель с помехой на первый спасбросок от заклинания
  mm('heightened', 'Непреодолимое заклинание', 'Heightened Spell', 3, [{ k: 'save.dis', v: 1 }], { if: 'has:save' }),
  // «1 действие» становится бонусным действием
  mm('quickened', 'Ускоренное заклинание', 'Quickened Spell', 2, [{ k: 'time', v: 'bonus' }], { if: 'time:action' }),
  // без вербального и соматического компонентов
  mm('subtle', 'Неуловимое заклинание', 'Subtle Spell', 1, [{ k: 'comp', v: 'VS' }], { where: ['talk'] }),
  // одна цель, не «на себя» → вторая цель; цена — круг заклинания, у заговора 1
  mm('twinned', 'Удвоенное заклинание', 'Twinned Spell', 'max(1, slot)', [{ k: 'target', v: 1 }], { if: 'has:one-target', note: 'не годится для дальности «на себя» и для заклинаний, которые на этом круге берут больше одной цели' }),
  // промах атакой заклинания — перебросить к20; можно вместе с другим вариантом
  mm('seeking', 'Ищущее заклинание', 'Seeking Spell', 2, [{ k: 'atk.reroll' }], { book: 'tce', opt: 'tce', if: 'has:atk', combo: true }),
  // сменить вид урона на другой из шести
  mm('transmuted', 'Преобразованное заклинание', 'Transmuted Spell', 1, [{ k: 'dmg.type', v: TRANSMUTE }], { book: 'tce', opt: 'tce', if: `type:${TRANSMUTE.join('|')}` }),
];
