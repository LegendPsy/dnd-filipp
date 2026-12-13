// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/sorcerer/class.js
const COLS = {
    cantrips: [4, 4, 4, 5, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6],
    known: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 13, 13, 14, 14, 15, 15, 15, 15],
    points: [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
};
export const SLOT_COST = 'step(slot, 1:2, 2:3, 3:5, 4:6, 5:7)';
export const sorcerer = {
    id: 'sorcerer', n: 'Чародей', en: 'Sorcerer', book: 'phb', page: 99, srd: true,
    hd: 6,
    saves: ['con', 'cha'],
    prof: {
        armor: [],
        weapons: ['quarterstaff', 'dart', 'dagger', 'light-crossbow', 'sling'],
        tools: [],
    },
    skills: { n: 2, from: ['intimidation', 'arcana', 'deception', 'insight', 'religion', 'persuasion'] },
    multi: { need: { score: { cha: 13 } } },
    equip: [
        { or: [[{ id: 'light-crossbow' }, { id: 'bolt', n: 20 }], [{ any: 'simple' }]] },
        { or: [[{ id: 'component-pouch' }], [{ any: 'arcane-focus' }]] },
        { or: [[{ id: 'dungeoneers-pack' }], [{ id: 'explorers-pack' }]] },
        { id: 'dagger', n: 2 },
    ],
    gold: '3d4 * 10',
    cast: { ab: 'cha', kind: 'known', slots: 'full', list: 'sorcerer', focus: 'arcane', ritual: false },
    cols: COLS,
    levels: {
        1: ['spellcasting-sorcerer', 'sorcerous-origin', 'sorcerer-extra-spells'],
        2: ['font-of-magic'],
        3: ['metamagic'],
        4: ['asi', 'sorcerous-versatility'],
        5: ['magical-guidance'],
        8: ['asi'],
        10: ['metamagic'],
        12: ['asi'],
        16: ['asi'],
        17: ['metamagic'],
        19: ['asi'],
        20: ['sorcerous-restoration'],
    },
    feats: [
        {
            id: 'spellcasting-sorcerer', n: 'Использование заклинаний', en: 'Spellcasting',
            choose: [
                { id: 'sorcerer-cantrips', n: 'Заговоры', from: { spells: { lists: ['sorcerer'], lvl: [0] } }, total: 'col.cantrips', swap: 'asi-tce' },
                { id: 'sorcerer-spells', n: 'Известные заклинания', from: { spells: { lists: ['sorcerer'], lvl: 'slot' } }, total: 'col.known', swap: 'level' },
            ],
        },
        { id: 'sorcerous-origin', n: 'Происхождение чародея', en: 'Sorcerous Origin', note: 'выбор подкласса на 1 уровне (LevelEntry.sub); умения на 1, 6, 14, 18 уровнях' },
        {
            id: 'sorcerer-extra-spells', n: 'Дополнительные заклинания чародея', en: 'Additional Sorcerer Spells', book: 'tce', opt: 'tce',
            note: 'расширяет список чародея: у заклинаний пометка listsOpt: sorcerer (тред заклинаний D2)',
        },
        {
            id: 'font-of-magic', n: 'Источник магии', en: 'Font of Magic',
            res: [{ id: 'sorcery-points', n: 'Единицы чародейства', max: 'col.points', on: 'long' }],
            acts: [
                { id: 'slot-to-points', n: 'Ячейка в единицы чародейства', cost: 'bonus', pay: [{ slot: 'any' }], hook: 'flexible-casting' },
                { id: 'points-to-slot', n: 'Единицы чародейства в ячейку', cost: 'bonus', pay: [{ res: 'sorcery-points', n: SLOT_COST }], hook: 'flexible-casting' },
            ],
        },
        {
            id: 'metamagic', n: 'Метамагия', en: 'Metamagic',
            choose: [{ id: 'metamagic', n: 'Варианты метамагии', from: { grp: 'metamagic' }, count: { 3: 2, 10: 1, 17: 1 }, swap: 'asi-tce' }],
        },
        {
            id: 'sorcerous-versatility', n: 'Универсальность чародея', en: 'Sorcerous Versatility', book: 'tce', opt: 'tce',
            note: 'замены записаны у выборов: swap asi-tce у заговоров и метамагии',
        },
        {
            id: 'magical-guidance', n: 'Волшебное указание', en: 'Magical Guidance', book: 'tce', opt: 'tce',
            acts: [{ id: 'magical-guidance', hook: 'reroll-fail', cost: 'free', when: 'fail-check', pay: [{ res: 'sorcery-points', n: 1 }], note: 'перебросить к20 проваленной проверки, новый результат обязателен' }],
        },
        { id: 'sorcerous-restoration', n: 'Чародейское восстановление', en: 'Sorcerous Restoration', mods: [{ k: 'back.sorcery-points.short', v: 4 }] },
    ],
    sub: { n: 'Происхождение чародея', at: 1 },
};
