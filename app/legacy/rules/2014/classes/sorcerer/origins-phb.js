// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/sorcerer/origins-phb.js
import { wildSurgeTable } from './wild-surge.js';
const SORC = 'sorcerer';
const DRAGONS = [
    ['black', 'Чёрный', 'Black', 'acid'],
    ['blue', 'Синий', 'Blue', 'elec'],
    ['brass', 'Латунный', 'Brass', 'fire'],
    ['bronze', 'Бронзовый', 'Bronze', 'elec'],
    ['copper', 'Медный', 'Copper', 'acid'],
    ['gold', 'Золотой', 'Gold', 'fire'],
    ['green', 'Зелёный', 'Green', 'poi'],
    ['red', 'Красный', 'Red', 'fire'],
    ['silver', 'Серебряный', 'Silver', 'cold'],
    ['white', 'Белый', 'White', 'cold'],
];
const presence = (kind) => ({
    id: `draconic-presence-${kind}`, n: kind === 'awe' ? 'Аура трепета' : 'Аура страха', cost: 'action',
    pay: [{ res: 'sorcery-points', n: 5 }], range: 'self', area: { shape: 'emanation', size: 60 },
    eff: {
        id: 'draconic-presence', dur: '1 min', conc: true,
        acts: [{
                id: `draconic-presence-${kind}-save`, n: `${kind === 'awe' ? 'Аура трепета' : 'Аура страха'}: враг начал ход`, cost: 'free',
                save: { ab: 'wis' }, cond: [{ id: kind === 'awe' ? 'charmed' : 'frightened', dur: '1 min' }],
                note: 'враждебное существо начинает ход в 60 футах от вас; провал — до конца ауры; успех — ваша аура на него не действует 24 часа',
            }],
    },
    note: 'спасбросок делают враждебные существа, когда начинают свой ход в ауре',
});
export const draconicBloodline = {
    id: 'draconic-bloodline', n: 'Наследие драконьей крови', en: 'Draconic Bloodline', book: 'phb', page: 102, srd: true, cls: SORC,
    levels: { 1: ['dragon-ancestor', 'draconic-resilience'], 6: ['elemental-affinity'], 14: ['dragon-wings'], 18: ['draconic-presence'] },
    feats: [
        {
            id: 'dragon-ancestor', n: 'Драконий предок', en: 'Dragon Ancestor',
            choose: [{ id: 'draconic-ancestor', n: 'Вид дракона', from: { opts: DRAGONS.map(([id, n, en, dmg]) => ({ id, n, en, data: { dmg } })) } }],
            mods: [{ k: 'lang.draconic' }, { k: 'check.exp.cha', if: 'target:dragon' }],
        },
        {
            id: 'draconic-resilience', n: 'Драконья устойчивость', en: 'Draconic Resilience',
            mods: [{ k: 'hp.max', v: 'clvl' }, { k: 'ac.calc', v: '13 + mod.dex', if: 'armor:none' }],
        },
        {
            id: 'elemental-affinity', n: 'Родство со стихией', en: 'Elemental Affinity',
            mods: [{ k: 'dmg.spell', v: 'mod.cha', if: 'type:$draconic-ancestor.dmg', once: 'cast' }],
            acts: [{
                    id: 'elemental-affinity-res', n: 'Сопротивление стихии предка', cost: 'free', when: 'cast', if: 'type:$draconic-ancestor.dmg',
                    pay: [{ res: 'sorcery-points', n: 1 }], eff: { id: 'elemental-affinity-res', dur: '1 h', mods: [{ k: 'res.$draconic-ancestor.dmg' }] },
                }],
        },
        {
            id: 'dragon-wings', n: 'Крылья дракона', en: 'Dragon Wings',
            acts: [{
                    id: 'dragon-wings', cost: 'bonus', if: 'armor:none',
                    eff: { id: 'dragon-wings', dur: 'disp', quit: 'bonus', mods: [{ k: 'speed.fly', v: 'speed.walk' }] },
                    note: 'доспех мешает, если он не сделан под крылья; убрать крылья — бонусным действием',
                }],
        },
        { id: 'draconic-presence', n: 'Образ дракона', en: 'Draconic Presence', acts: [presence('awe'), presence('fear')] },
    ],
};
export const wildMagic = {
    id: 'wild-magic', n: 'Дикая магия', en: 'Wild Magic', book: 'phb', page: 103, cls: SORC,
    levels: { 1: ['wild-magic-surge', 'tides-of-chaos'], 6: ['bend-luck'], 14: ['controlled-chaos'], 18: ['spell-bombardment'] },
    feats: [
        {
            id: 'wild-magic-surge', n: 'Волна дикой магии', en: 'Wild Magic Surge', hook: 'wild-surge', table: wildSurgeTable,
            acts: [{ id: 'wild-magic-surge', cost: 'free', spot: 'window', note: 'мастер попросил к20' }],
        },
        {
            id: 'tides-of-chaos', n: 'Поток хаоса', en: 'Tides of Chaos',
            acts: [{ id: 'tides-of-chaos', cost: 'free', use: { n: 1, on: ['long', 'surge'] }, eff: { dur: 'inst', mods: [{ k: 'adv.d20' }] }, hook: 'tides-of-chaos' }],
        },
        {
            id: 'bend-luck', n: 'Подчинение удачи', en: 'Bend Luck',
            acts: [{ id: 'bend-luck', cost: 'reaction', when: ['other-roll', 'hit', 'ally-hit'], pay: [{ res: 'sorcery-points', n: 2 }], roll: '1d4', hook: 'add-to-roll', note: 'прибавить или вычесть; после броска, до исхода' }],
        },
        { id: 'controlled-chaos', n: 'Контролируемый хаос', en: 'Controlled Chaos', lifts: ['wild-magic-surge'], hook: 'controlled-chaos' },
        {
            id: 'spell-bombardment', n: 'Разрушительные заклинания', en: 'Spell Bombardment',
            acts: [{ id: 'spell-bombardment', cost: 'free', when: 'dmg-roll', use: { n: 1, on: 'each-turn' }, hook: 'spell-bombardment', note: 'только если на кости урона выпал максимум: эту кость бросают ещё раз и прибавляют' }],
        },
    ],
};
