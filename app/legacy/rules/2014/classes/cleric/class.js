// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/cleric/class.js
const COLS = {
    cantrips: [3, 3, 3, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
};
export const CHANNEL = [{ res: 'channel-divinity' }];
export const cleric = {
    id: 'cleric', n: 'Жрец', en: 'Cleric', book: 'phb', page: 56, srd: true,
    hd: 8,
    saves: ['wis', 'cha'],
    prof: { armor: ['light', 'medium', 'shield'], weapons: ['simple'], tools: [] },
    skills: { n: 2, from: ['history', 'insight', 'medicine', 'persuasion', 'religion'] },
    multi: { need: { score: { wis: 13 } }, prof: { armor: ['light', 'medium', 'shield'] } },
    equip: [
        { or: [[{ id: 'mace' }], [{ id: 'warhammer' }]] },
        { or: [[{ id: 'scale-mail' }], [{ id: 'leather-armor' }], [{ id: 'chain-mail' }]] },
        { or: [[{ id: 'light-crossbow' }, { id: 'bolt', n: 20 }], [{ any: 'simple' }]] },
        { or: [[{ id: 'priests-pack' }], [{ id: 'explorers-pack' }]] },
        { id: 'shield' }, { any: 'holy-symbol' },
    ],
    gold: '5d4 * 10',
    cast: { ab: 'wis', kind: 'prepared', slots: 'full', list: 'cleric', focus: 'holy', ritual: 'prepared', prep: 'max(1, mod.wis + clvl)' },
    cols: COLS,
    levels: {
        1: ['spellcasting-cleric', 'divine-domain', 'cleric-extra-spells'],
        2: ['channel-divinity', 'turn-undead', 'harness-divine-power'],
        4: ['asi', 'cleric-cantrip-versatility'],
        5: ['destroy-undead'],
        8: ['asi'],
        10: ['divine-intervention'],
        12: ['asi'],
        16: ['asi'],
        19: ['asi'],
        20: ['divine-intervention-improvement'],
    },
    feats: [
        {
            id: 'spellcasting-cleric', n: 'Использование заклинаний', en: 'Spellcasting',
            choose: [{ id: 'cleric-cantrips', n: 'Заговоры', from: { spells: { lists: ['cleric'], lvl: [0] } }, total: 'col.cantrips', swap: 'asi-tce' }],
        },
        { id: 'divine-domain', n: 'Божественный домен', en: 'Divine Domain', note: 'домен выбирается на 1 уровне; умения домена на 1, 2, 6, 8, 17 уровнях' },
        {
            id: 'cleric-extra-spells', n: 'Дополнительные заклинания жреца', en: 'Additional Cleric Spells', book: 'tce', opt: 'tce',
            note: 'расширяет список жреца: у заклинаний пометка listsOpt: cleric',
        },
        {
            id: 'channel-divinity', n: 'Божественный канал', en: 'Channel Divinity',
            res: [{ id: 'channel-divinity', n: 'Божественный канал', max: 'step(clvl, 2:1, 6:2, 18:3)', on: 'short', share: true }],
        },
        {
            id: 'turn-undead', n: 'Божественный канал: Изгнание нежити', en: 'Channel Divinity: Turn Undead',
            acts: [{
                    id: 'turn-undead', n: 'Изгнание нежити', cost: 'action', pay: CHANNEL, area: { shape: 'emanation', size: 30 }, save: { ab: 'wis' }, tags: ['undead'],
                    note: 'изгнанная нежить уходит от вас как можно дальше, не подходит ближе 30 футов, без реакций; действием только Рывок или попытка освободиться, некуда идти — Уклонение',
                }],
        },
        {
            id: 'harness-divine-power', n: 'Божественный канал: Обуздание божественной силы', en: 'Channel Divinity: Harness Divine Power', book: 'tce', opt: 'tce',
            acts: [{ id: 'harness-divine-power', n: 'Обуздание божественной силы', cost: 'bonus', pay: CHANNEL, use: { n: 'step(clvl, 2:1, 6:2, 18:3)', on: 'long' }, hook: 'harness-divine-power' }],
        },
        {
            id: 'cleric-cantrip-versatility', n: 'Универсальность заговоров', en: 'Cantrip Versatility', book: 'tce', opt: 'swaps',
            note: 'замена записана у выбора заговоров: swap asi-tce',
        },
        {
            id: 'destroy-undead', n: 'Уничтожение нежити', en: 'Destroy Undead', lifts: ['turn-undead'],
            mods: [{ k: 'x.destroy_cr', v: 'step(clvl, 5:0.5, 8:1, 11:2, 14:3, 17:4)' }],
            note: 'порог показателя опасности — x.destroy_cr',
        },
        {
            id: 'divine-intervention', n: 'Божественное вмешательство', en: 'Divine Intervention',
            acts: [{ id: 'divine-intervention', n: 'Божественное вмешательство', cost: 'action', till: 19, use: { n: 1, on: 'long' }, roll: '1d100', note: 'успех, если выпало не больше уровня жреца; после успеха — снова только через 7 дней: считайте дни сами' }],
        },
        { id: 'divine-intervention-improvement', n: 'Улучшенное божественное вмешательство', en: 'Divine Intervention Improvement',
            acts: [{ id: 'divine-intervention-sure', n: 'Божественное вмешательство', cost: 'action', use: { n: 1, on: 'long' }, note: 'удаётся само, без броска к100; снова только через 7 дней: считайте дни сами' }] },
    ],
    sub: { n: 'Божественный домен', at: 1 },
};
