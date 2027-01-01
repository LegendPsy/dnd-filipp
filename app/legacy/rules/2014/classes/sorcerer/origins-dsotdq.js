// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/sorcerer/origins-dsotdq.js
const SORC = 'sorcerer';
const LUNAR = {
    full: ['shield', 'lesser-restoration', 'dispel-magic', 'death-ward', 'rarys-telepathic-bond'],
    new: ['ray-of-sickness', 'blindness-deafness', 'vampiric-touch', 'confusion', 'hold-monster'],
    crescent: ['color-spray', 'alter-self', 'phantom-steed', 'hallucinatory-terrain', 'mislead'],
};
const PHASE = (ph) => `mode:lunar-phase=${ph}`;
const PHASE_SCHOOLS = { full: 'abjuration|divination', new: 'enchantment|necromancy', crescent: 'illusion|transmutation' };
const phenomenon = (ph, more) => ({
    id: `lunar-phenomenon-${ph}`, cost: 'bonus', spot: 'bar', if: PHASE(ph), use: { n: 1, on: 'long' }, payAlt: [{ res: 'sorcery-points', n: 5 }], ...more,
});
export const lunarSorcery = {
    id: 'lunar-sorcery', n: 'Лунное чародейство', en: 'Lunar Sorcery', book: 'dsotdq', cls: SORC,
    levels: { 1: ['lunar-embodiment', 'moon-fire'], 6: ['lunar-boons', 'waxing-and-waning'], 14: ['lunar-empowerment'], 18: ['lunar-phenomenon'] },
    feats: [
        {
            id: 'lunar-embodiment', n: 'Лунное воплощение', en: 'Lunar Embodiment',
            spells: [
                ...Object.values(LUNAR).flatMap((list) => list.map((id, i) => ({ id, how: 'known', cls: SORC, at: 1 + 2 * i }))),
                ...Object.entries(LUNAR).map(([ph, list]) => ({ id: list[0], how: 'innate', cls: SORC, slot: 1, if: PHASE(ph), use: { n: 1, on: 'long' } })),
            ],
            modes: [{
                    id: 'lunar-phase', n: 'Фаза луны', set: 'long',
                    opts: [{ id: 'full', n: 'Полнолуние' }, { id: 'new', n: 'Новолуние' }, { id: 'crescent', n: 'Полумесяц' }],
                    change: { id: 'waxing-and-waning', n: 'Сменить фазу луны', cost: 'bonus', at: 6, pay: [{ res: 'sorcery-points', n: 1 }] },
                }],
        },
        {
            id: 'moon-fire', n: 'Лунный огонь', en: 'Moon Fire',
            spells: [{ id: 'sacred-flame', how: 'known', cls: SORC }],
            mods: [{ k: 'spell.two', if: 'spell:sacred-flame' }],
        },
        {
            id: 'lunar-boons', n: 'Лунные дары', en: 'Lunar Boons',
            res: [{ id: 'lunar-boons', n: 'Лунные дары', max: 'pb', on: 'long' }],
            acts: Object.entries(PHASE_SCHOOLS).map(([ph, schools]) => ({
                id: `lunar-boons-${ph}`, cost: 'free', when: 'cast', if: `${PHASE(ph)} & school:${schools}`,
                pay: [{ res: 'lunar-boons' }], alter: [{ k: 'cost.down', v: 1 }],
            })),
        },
        { id: 'waxing-and-waning', n: 'Убывание и рост', en: 'Waxing and Waning', note: 'с 6 уровня фазу можно сменить бонусным действием; заклинание 1 круга каждой фазы раз до отдыха без ячейки' },
        {
            id: 'lunar-empowerment', n: 'Лунное усиление', en: 'Lunar Empowerment',
            mods: [
                { k: 'adv.skill-stealth', if: PHASE('new') }, { k: 'dis.attacked', if: `${PHASE('new')} & light:dark` },
                { k: 'res.necro', if: PHASE('crescent') }, { k: 'res.rad', if: PHASE('crescent') },
            ],
            acts: [{
                    id: 'lunar-empowerment-light', n: 'Лунный свет', cost: 'bonus', spot: 'bar', if: PHASE('full'),
                    eff: { id: 'lunar-light', dur: 'disp', quit: 'bonus', end: 'mode:lunar-phase', tags: ['light'], mods: [{ k: 'adv.skill-investigation', if: PHASE('full') }, { k: 'adv.skill-perception', if: PHASE('full') }] }, note: 'яркий свет 10 футов и тусклый ещё 10; преимущество Анализа и Восприятия — пока в этом свете (союзники по выбору тоже); погасить — бонусным действием',
                }],
        },
        {
            id: 'lunar-phenomenon', n: 'Лунный феномен', en: 'Lunar Phenomenon',
            acts: [
                phenomenon('full', {
                    n: 'Полнолуние', range: 'self', area: { shape: 'emanation', size: 30 }, save: { ab: 'con' }, cond: [{ id: 'blinded', dur: 'next-turn-end' }], tgt: { self: true }, heal: '3d8',
                    note: 'существа по выбору; ослеплены до конца своего следующего хода; 3к8 хитов — одно существо по выбору в этой области',
                }),
                phenomenon('new', {
                    n: 'Новолуние', range: 'self', area: { shape: 'emanation', size: 30 }, save: { ab: 'dex' }, dmg: [{ d: '3d10', t: 'necro' }],
                    eff: { id: 'lunar-new-veil', dur: 'next-turn-end', end: ['attack', 'cast'], cond: ['invisible'] },
                    note: 'существа по выбору; при провале ещё и скорость 0 до конца их следующего хода; невидимость — на вас до конца следующего хода',
                }),
                phenomenon('crescent', {
                    n: 'Полумесяц', range: 60, tags: ['teleport'], eff: { id: 'lunar-crescent-step', dur: '1 round', end: 'turn-start', mods: [{ k: 'res.all' }] },
                    note: 'можно взять одно согласное существо в 5 футах; вы оба с сопротивлением всему урону до начала вашего следующего хода',
                }),
            ],
        },
    ],
};
