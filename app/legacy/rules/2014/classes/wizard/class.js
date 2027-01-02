// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/wizard/class.js
const COLS = {
    cantrips: [3, 3, 3, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
};
const BOOK_COUNT = ({ 1: 6 });
for (let k = 2; k <= 20; k++)
    BOOK_COUNT[k] = 2;
export const wizard = {
    id: 'wizard', n: 'Волшебник', en: 'Wizard', book: 'phb', page: 112, srd: true,
    hd: 6,
    saves: ['int', 'wis'],
    prof: {
        armor: [],
        weapons: ['dagger', 'dart', 'sling', 'quarterstaff', 'light-crossbow'],
        tools: [],
    },
    skills: { n: 2, from: ['arcana', 'history', 'insight', 'investigation', 'medicine', 'religion'] },
    multi: { need: { score: { int: 13 } } },
    equip: [
        { or: [[{ id: 'quarterstaff' }], [{ id: 'dagger' }]] },
        { or: [[{ id: 'component-pouch' }], [{ any: 'arcane-focus' }]] },
        { or: [[{ id: 'scholars-pack' }], [{ id: 'explorers-pack' }]] },
        { id: 'spellbook' },
    ],
    gold: '4d4 * 10',
    cast: { ab: 'int', kind: 'book', slots: 'full', list: 'wizard', focus: 'arcane', ritual: 'book', prep: 'max(1, mod.int + clvl)' },
    cols: COLS,
    levels: {
        1: ['spellcasting-wizard', 'arcane-recovery'],
        2: ['arcane-tradition'],
        3: ['cantrip-formulas'],
        4: ['asi'],
        8: ['asi'],
        12: ['asi'],
        16: ['asi'],
        18: ['spell-mastery'],
        19: ['asi'],
        20: ['signature-spells'],
    },
    feats: [
        {
            id: 'spellcasting-wizard', n: 'Использование заклинаний', en: 'Spellcasting',
            choose: [
                { id: 'wizard-cantrips', n: 'Заговоры', from: { spells: { lists: ['wizard'], lvl: [0] } }, total: 'col.cantrips' },
                { id: 'wizard-spellbook', n: 'Книга заклинаний', from: { spells: { lists: ['wizard'], lvl: 'slot' } }, count: BOOK_COUNT, how: 'book' },
            ],
            note: 'потерянную книгу восстанавливают так же: подготовленные заклинания переписываются за 1 час и 10 зм за круг',
        },
        {
            id: 'arcane-recovery', n: 'Магическое восстановление', en: 'Arcane Recovery',
            acts: [{ id: 'arcane-recovery', n: 'Магическое восстановление', cost: 'free', when: 'rest-short', use: { n: 1, on: 'long' }, hook: 'recover-slots', note: 'когда заканчиваете короткий отдых' }],
        },
        { id: 'arcane-tradition', n: 'Магические традиции', en: 'Arcane Tradition', note: 'выбор подкласса на 2 уровне (LevelEntry.sub); умения на 2, 6, 10, 14 уровнях' },
        {
            id: 'cantrip-formulas', n: 'Формулы заговоров', en: 'Cantrip Formulas', book: 'tce', opt: 'swaps',
            rest: { swap: 'wizard-cantrips' },
            note: 'замена одного заговора после продолжительного отдыха: окно «Отдых»',
        },
        {
            id: 'spell-mastery', n: 'Мастерство заклинателя', en: 'Spell Mastery',
            choose: [
                { id: 'spell-mastery-1', n: 'Заклинание I круга', from: { spells: { lists: ['wizard'], lvl: [1], book: true } }, count: { 18: 1 }, how: 'innate', swap: 'long' },
                { id: 'spell-mastery-2', n: 'Заклинание II круга', from: { spells: { lists: ['wizard'], lvl: [2], book: true } }, count: { 18: 1 }, how: 'innate', swap: 'long' },
            ],
            note: 'без ячейки — только пока заклинание подготовлено; замена за 8 часов учёбы',
        },
        {
            id: 'signature-spells', n: 'Фирменное заклинание', en: 'Signature Spells',
            choose: [{ id: 'signature-spells', n: 'Фирменное заклинание', from: { spells: { lists: ['wizard'], lvl: [3], book: true } }, count: { 20: 2 }, how: 'prepared', use: { n: 1, on: 'short' } }],
        },
    ],
    sub: { n: 'Магические традиции', at: 2 },
};
