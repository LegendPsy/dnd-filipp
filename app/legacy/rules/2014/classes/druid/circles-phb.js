// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/druid/circles-phb.js
import { WILD_FORM } from './class.js';
const DRUID = 'druid';
const LANDS = [
    ['arctic', 'Арктика', 'Arctic', ['hold-person', 'spike-growth'], ['sleet-storm', 'slow'], ['freedom-of-movement', 'ice-storm'], ['commune-with-nature', 'cone-of-cold']],
    ['coast', 'Побережье', 'Coast', ['mirror-image', 'misty-step'], ['water-breathing', 'water-walk'], ['control-water', 'freedom-of-movement'], ['conjure-elemental', 'scrying']],
    ['desert', 'Пустыня', 'Desert', ['blur', 'silence'], ['create-food-and-water', 'protection-from-energy'], ['blight', 'hallucinatory-terrain'], ['insect-plague', 'wall-of-stone']],
    ['forest', 'Лес', 'Forest', ['barkskin', 'spider-climb'], ['call-lightning', 'plant-growth'], ['divination', 'freedom-of-movement'], ['commune-with-nature', 'tree-stride']],
    ['grassland', 'Луга', 'Grassland', ['invisibility', 'pass-without-trace'], ['daylight', 'haste'], ['divination', 'freedom-of-movement'], ['dream', 'insect-plague']],
    ['mountain', 'Горы', 'Mountain', ['spider-climb', 'spike-growth'], ['lightning-bolt', 'meld-into-stone'], ['stone-shape', 'stoneskin'], ['passwall', 'wall-of-stone']],
    ['swamp', 'Болото', 'Swamp', ['darkness', 'melfs-acid-arrow'], ['water-walk', 'stinking-cloud'], ['freedom-of-movement', 'locate-creature'], ['insect-plague', 'scrying']],
    ['underdark', 'Подземье', 'Underdark', ['spider-climb', 'web'], ['gaseous-form', 'stinking-cloud'], ['greater-invisibility', 'stone-shape'], ['cloudkill', 'insect-plague']],
];
export const landTerrains = LANDS.map(([id, n, en, ...tiers]) => ({
    id: `land-${id}`, n: (n), en: (en), book: 'phb', srd: true, grp: 'land-terrain',
    spells: (tiers).flatMap((pair, i) => pair.map((sid) => ({ id: sid, how: 'prepared', cls: DRUID, at: 3 + i * 2 }))),
}));
export const circleOfTheLand = {
    id: 'circle-of-the-land', n: 'Круг Земли', en: 'Circle of the Land', book: 'phb', page: 68, srd: true, cls: DRUID,
    levels: { 2: ['land-bonus-cantrip', 'natural-recovery'], 3: ['circle-spells-land'], 6: ['lands-stride'], 10: ['natures-ward'], 14: ['natures-sanctuary'] },
    feats: [
        { id: 'land-bonus-cantrip', n: 'Дополнительный заговор', en: 'Bonus Cantrip', choose: [{ id: 'land-cantrip', n: 'Заговор друида', from: { spells: { lists: [DRUID], lvl: [0] } }, count: { 2: 1 } }] },
        {
            id: 'natural-recovery', n: 'Естественное восстановление', en: 'Natural Recovery',
            acts: [{ id: 'natural-recovery', n: 'Естественное восстановление', cost: 'free', when: 'rest-short', use: { n: 1, on: 'long' }, hook: 'recover-slots', note: 'когда заканчиваете короткий отдых' }],
        },
        {
            id: 'circle-spells-land', n: 'Заклинания круга', en: 'Circle Spells',
            choose: [{ id: 'land-terrain', n: 'Местность', from: { grp: 'land-terrain' } }],
        },
        {
            id: 'lands-stride', n: 'Тропами земли', en: "Land's Stride",
            mods: [{ k: 'adv.save', if: 'vs:magic-plants' }],
            note: 'немагическая труднопроходимая местность и растения не замедляют и не ранят',
        },
        {
            id: 'natures-ward', n: 'Защита природы', en: "Nature's Ward",
            mods: [{ k: 'imm.poi' }, { k: 'cimm.poisoned' }, { k: 'immune.disease' }, { k: 'cimm.charmed', if: 'target:elemental|fey' }, { k: 'cimm.frightened', if: 'target:elemental|fey' }],
        },
        {
            id: 'natures-sanctuary', n: 'Святилище природы', en: "Nature's Sanctuary",
            acts: [{ id: 'natures-sanctuary', n: 'Святилище природы', cost: 'auto', when: 'attacked', save: { ab: 'wis' }, note: 'только звери и растения; провал — другая цель или промах; успех — иммунитет на 24 часа' }],
        },
    ],
};
export const circleOfTheMoon = {
    id: 'circle-of-the-moon', n: 'Круг Луны', en: 'Circle of the Moon', book: 'phb', page: 69, cls: DRUID,
    levels: { 2: ['combat-wild-shape', 'circle-forms'], 6: ['primal-strike'], 10: ['elemental-wild-shape'], 14: ['thousand-forms'] },
    feats: [
        {
            id: 'combat-wild-shape', n: 'Боевой дикий облик', en: 'Combat Wild Shape',
            acts: [
                { id: 'wild-shape-bonus', n: 'Дикий облик', as: 'wild-shape', cost: 'bonus', pay: [{ res: 'wild-shape' }], form: WILD_FORM, hook: 'wild-shape' },
                { id: 'moon-heal', n: 'Лечение ячейкой в облике', cost: 'bonus', if: 'form:wild', pay: [{ slot: 'any' }], tgt: { self: 'only' }, heal: '(slot)d8' },
            ],
        },
        { id: 'circle-forms', n: 'Формы круга', en: 'Circle Forms', lifts: ['wild-shape'], mods: [{ k: 'x.wild_cr', v: 'max(1, clvl / 3)' }] },
        { id: 'primal-strike', n: 'Первобытный удар', en: 'Primal Strike', mods: [{ k: 'atk.magic', if: 'form:wild' }] },
        {
            id: 'elemental-wild-shape', n: 'Стихийный дикий облик', en: 'Elemental Wild Shape',
            acts: [{
                    id: 'elemental-wild-shape', n: 'Облик элементаля', cost: 'bonus', pay: [{ res: 'wild-shape', n: 2 }], hook: 'wild-shape',
                    form: { kind: 'wild', from: { type: 'elemental', only: ['air-elemental', 'earth-elemental', 'fire-elemental', 'water-elemental'] }, cr: 5, swim: 1, fly: 1, hours: 'clvl / 2' },
                    note: 'по правилам Дикого облика; бонусное действие вместо действия даёт Боевой дикий облик',
                }],
        },
        { id: 'thousand-forms', n: 'Тысяча обликов', en: 'Thousand Forms', spells: [{ id: 'alter-self', how: 'innate', ab: 'wis', cls: DRUID }] },
    ],
};
