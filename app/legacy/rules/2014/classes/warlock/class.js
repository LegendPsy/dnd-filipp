// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/warlock/class.js
const COLS = {
    cantrips: [2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
    known: [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15],
    slots: [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4],
    slot_lvl: [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
    invocations: [0, 2, 2, 2, 3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 8],
};
export const PACT_SLOT = [{ res: 'pact-slots' }];
const arcanum = (lvl) => ({
    id: `mystic-arcanum-${lvl}`, n: `Таинственный арканум (${lvl} круг)`, en: `Mystic Arcanum (${lvl}th level)`,
    choose: [{ id: `arcanum-${lvl}`, n: `Арканум ${lvl} круга`, from: { spells: { lists: ['warlock'], lvl: [lvl] } }, count: 1, use: { n: 1, on: 'long' }, swap: 'asi-tce' }],
});
export const warlock = {
    id: 'warlock', n: 'Колдун', en: 'Warlock', book: 'phb', page: 105, srd: true,
    hd: 8,
    saves: ['wis', 'cha'],
    prof: { armor: ['light'], weapons: ['simple'], tools: [] },
    skills: { n: 2, from: ['arcana', 'deception', 'history', 'intimidation', 'investigation', 'nature', 'religion'] },
    multi: { need: { score: { cha: 13 } }, prof: { armor: ['light'], weapons: ['simple'] } },
    equip: [
        { or: [[{ id: 'light-crossbow' }, { id: 'bolt', n: 20 }], [{ any: 'simple' }]] },
        { or: [[{ id: 'component-pouch' }], [{ any: 'arcane-focus' }]] },
        { or: [[{ id: 'scholars-pack' }], [{ id: 'dungeoneers-pack' }]] },
        { id: 'leather-armor' }, { any: 'simple' }, { id: 'dagger', n: 2 },
    ],
    gold: '4d4 * 10',
    cast: { ab: 'cha', kind: 'known', slots: 'pact', list: 'warlock', focus: 'arcane', ritual: false },
    cols: COLS,
    levels: {
        1: ['pact-magic', 'otherworldly-patron', 'warlock-extra-spells'],
        2: ['eldritch-invocations'],
        3: ['pact-boon'],
        4: ['asi', 'eldritch-versatility'],
        8: ['asi'],
        11: ['mystic-arcanum-6'],
        12: ['asi'],
        13: ['mystic-arcanum-7'],
        15: ['mystic-arcanum-8'],
        16: ['asi'],
        17: ['mystic-arcanum-9'],
        19: ['asi'],
        20: ['eldritch-master'],
    },
    feats: [
        {
            id: 'pact-magic', n: 'Магия договора', en: 'Pact Magic',
            res: [{ id: 'pact-slots', n: 'Ячейки договора', max: 'col.slots', on: 'short' }],
            choose: [
                { id: 'warlock-cantrips', n: 'Заговоры', from: { spells: { lists: ['warlock'], lvl: [0] } }, total: 'col.cantrips', swap: 'asi-tce' },
                { id: 'warlock-spells', n: 'Известные заклинания', from: { spells: { lists: ['warlock'], lvl: 'slot' } }, total: 'col.known', swap: 'level' },
            ],
        },
        { id: 'otherworldly-patron', n: 'Потусторонний покровитель', en: 'Otherworldly Patron', note: 'покровитель выбирается на 1 уровне; умения покровителя на 1, 6, 10, 14 уровнях' },
        {
            id: 'warlock-extra-spells', n: 'Дополнительные заклинания колдуна', en: 'Additional Warlock Spells', book: 'tce', opt: 'tce',
            note: 'расширяет список колдуна: у заклинаний пометка listsOpt: warlock',
        },
        {
            id: 'eldritch-invocations', n: 'Таинственные воззвания', en: 'Eldritch Invocations',
            choose: [{ id: 'invocations', n: 'Воззвания', from: { grp: 'invocation' }, count: { 2: 2, 5: 1, 7: 1, 9: 1, 12: 1, 15: 1, 18: 1 }, swap: 'level' }],
        },
        {
            id: 'pact-boon', n: 'Дар договора', en: 'Pact Boon',
            choose: [{ id: 'pact-boon', n: 'Дар договора', from: { grp: 'pact-boon' }, count: { 3: 1 }, swap: 'asi-tce' }],
        },
        {
            id: 'eldritch-versatility', n: 'Таинственная универсальность', en: 'Eldritch Versatility', book: 'tce', opt: 'swaps',
            note: 'замены записаны у выборов: swap asi-tce у заговоров, дара договора и арканума; воззвания, на которые пропало право, меняются тут же',
        },
        arcanum(6), arcanum(7), arcanum(8), arcanum(9),
        {
            id: 'eldritch-master', n: 'Таинственный мастер', en: 'Eldritch Master',
            acts: [{ id: 'eldritch-master', n: 'Таинственный мастер', cost: 'special', use: { n: 1, on: 'long' }, hook: 'pact-restore', note: 'одна минута мольбы покровителю' }],
        },
    ],
    sub: { n: 'Потусторонний покровитель', at: 1 },
};
