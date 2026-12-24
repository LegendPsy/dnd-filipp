// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/options/metamagic.js
const mm = (id, n, en, pay, alter, more = {}) => {
    const { book = 'phb', opt, note, where, ...act } = more;
    return {
        id, n, en, book, grp: 'metamagic', ...(opt ? { opt } : {}), ...(where ? { where } : {}), ...(book === 'phb' ? { srd: true } : {}),
        acts: [{ id: `mm-${id}`, cost: 'free', pay: [{ res: 'sorcery-points', also: 'metamagic-adept-points', n: pay }], alter, ...act, ...(note ? { note } : {}) }],
    };
};
const TRANSMUTE = ['acid', 'cold', 'fire', 'elec', 'poi', 'snd'];
export const metamagic = [
    mm('careful', 'Аккуратное заклинание', 'Careful Spell', 1, [{ k: 'protect', v: 'max(1, mod.cha)' }], { if: 'has:save' }),
    mm('distant', 'Далёкое заклинание', 'Distant Spell', 1, [{ k: 'range', v: 2 }], { if: 'has:range|touch' }),
    mm('empowered', 'Усиленное заклинание', 'Empowered Spell', 1, [{ k: 'dmg.reroll', v: 'max(1, mod.cha)' }], { if: 'has:dmg', combo: true }),
    mm('extended', 'Продлённое заклинание', 'Extended Spell', 1, [{ k: 'dur', v: 2 }], { if: 'has:dur', note: 'только длительность от 1 минуты; дольше 24 часов не станет' }),
    mm('heightened', 'Непреодолимое заклинание', 'Heightened Spell', 3, [{ k: 'save.dis', v: 1 }], { if: 'has:save' }),
    mm('quickened', 'Ускоренное заклинание', 'Quickened Spell', 2, [{ k: 'time', v: 'bonus' }], { if: 'time:action' }),
    mm('subtle', 'Неуловимое заклинание', 'Subtle Spell', 1, [{ k: 'comp', v: 'VS' }], { if: 'has:vs', where: ['talk'] }),
    mm('twinned', 'Удвоенное заклинание', 'Twinned Spell', 'max(1, slot)', [{ k: 'target', v: 1 }], { if: 'has:one-target', note: 'не годится для дальности «на себя» и для заклинаний, которые на этом круге берут больше одной цели' }),
    {
        id: 'seeking', n: 'Ищущее заклинание', en: 'Seeking Spell', book: 'tce', grp: 'metamagic', opt: 'tce',
        acts: [{ id: 'mm-seeking', cost: 'free', when: 'spell-miss', pay: [{ res: 'sorcery-points', also: 'metamagic-adept-points', n: 2 }], hook: 'reroll-fail', combo: true, note: 'после промаха атакой заклинания: к20 заново, берётся новый бросок' }],
    },
    mm('transmuted', 'Преобразованное заклинание', 'Transmuted Spell', 1, [{ k: 'dmg.type', v: TRANSMUTE }], { book: 'tce', opt: 'tce', if: `type:${TRANSMUTE.join('|')}` }),
];
