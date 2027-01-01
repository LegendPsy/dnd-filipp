// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/sorcerer/origins-tce.js
const SORC = 'sorcerer';
const known = (id, at, schools, more = {}) => ({
    id, how: 'known', cls: SORC, at, swap: { schools, lists: ['sorcerer', 'warlock', 'wizard'] }, ...more,
});
const DIV_ENCH = ['divination', 'enchantment'];
const psionic = (id, at) => known(id, at, DIV_ENCH, { payAlt: [{ res: 'sorcery-points', n: 'slot', at: 6 }], alter: [{ k: 'comp', v: 'VSM', if: 'pay:alt' }] });
const flesh = (id, n, mods, note = '') => ({
    id: `revelation-${id}`, n, cost: 'bonus', combo: true, pay: [{ res: 'sorcery-points', n: 1 }],
    eff: { id: 'revelation-in-flesh', dur: '10 min', mods }, ...(note ? { note } : {}),
});
export const aberrantMind = {
    id: 'aberrant-mind', n: 'Аберрантный разум', en: 'Aberrant Mind', book: 'tce', cls: SORC,
    levels: { 1: ['psionic-spells', 'telepathic-speech'], 6: ['psionic-sorcery', 'psychic-defenses'], 14: ['revelation-in-flesh'], 18: ['warping-implosion'] },
    feats: [
        {
            id: 'psionic-spells', n: 'Псионические заклинания', en: 'Psionic Spells',
            spells: [
                known('mind-sliver', 1, DIV_ENCH),
                psionic('arms-of-hadar', 1), psionic('dissonant-whispers', 1),
                psionic('calm-emotions', 3), psionic('detect-thoughts', 3),
                psionic('hunger-of-hadar', 5), psionic('sending', 5),
                psionic('evards-black-tentacles', 7), psionic('summon-aberration', 7),
                psionic('rarys-telepathic-bond', 9), psionic('telekinesis', 9),
            ],
        },
        {
            id: 'telepathic-speech', n: 'Телепатическая речь', en: 'Telepathic Speech',
            acts: [{
                    id: 'telepathic-speech', cost: 'bonus', range: 30, tgt: { n: 1 }, eff: { id: 'telepathic-speech', dur: 'special', end: 'incapacitated' },
                    note: 'длится минут — уровень чародея; действует в милях — модификатор Харизмы (не меньше 1); нужен общий язык',
                }],
        },
        { id: 'psionic-sorcery', n: 'Псионическое чародейство', en: 'Psionic Sorcery', note: 'Псионические заклинания можно оплатить единицами чародейства вместо ячейки' },
        { id: 'psychic-defenses', n: 'Психическая защита', en: 'Psychic Defenses', mods: [{ k: 'res.psy' }, { k: 'adv.save', if: 'vs:charmed|frightened' }] },
        {
            id: 'revelation-in-flesh', n: 'Откровение во плоти', en: 'Revelation in Flesh',
            acts: [
                flesh('sight', 'Видеть невидимое', [{ k: 'sense.invisible', v: 60 }], 'кроме тех, кто за полным укрытием'),
                flesh('fly', 'Полёт', [{ k: 'speed.fly', v: 'speed.walk' }, { k: 'hover' }]),
                flesh('swim', 'Плавание', [{ k: 'speed.swim', v: 'speed.walk * 2' }, { k: 'breathe.water' }]),
                flesh('slick', 'Скользкое тело', [], 'проходит в щель в 1 дюйм без протискивания; 5 футов движения — вырваться из немагических пут или захвата'),
            ],
        },
        {
            id: 'warping-implosion', n: 'Искажающий взрыв', en: 'Warping Implosion',
            acts: [{
                    id: 'warping-implosion', cost: 'action', use: { n: 1, on: 'long' }, payAlt: [{ res: 'sorcery-points', n: 5 }],
                    range: 120, area: { shape: 'emanation', size: 30 }, save: { ab: 'str', half: true }, dmg: [{ d: '3d10', t: 'force' }],
                    tags: ['teleport'], note: 'круг — вокруг места, откуда вы исчезли; при провале существо притягивает к этому месту',
                }],
        },
    ],
};
const ABJ_TRANS = ['abjuration', 'transmutation'];
export const clockworkSoul = {
    id: 'clockwork-soul', n: 'Заводная душа', en: 'Clockwork Soul', book: 'tce', cls: SORC,
    levels: { 1: ['clockwork-magic', 'restore-balance'], 6: ['bastion-of-law'], 14: ['trance-of-order'], 18: ['clockwork-cavalcade'] },
    feats: [
        {
            id: 'clockwork-magic', n: 'Заводная магия', en: 'Clockwork Magic',
            spells: [
                known('alarm', 1, ABJ_TRANS), known('protection-from-evil-and-good', 1, ABJ_TRANS),
                known('aid', 3, ABJ_TRANS), known('lesser-restoration', 3, ABJ_TRANS),
                known('dispel-magic', 5, ABJ_TRANS), known('protection-from-energy', 5, ABJ_TRANS),
                known('freedom-of-movement', 7, ABJ_TRANS), known('summon-construct', 7, ABJ_TRANS),
                known('greater-restoration', 9, ABJ_TRANS), known('wall-of-force', 9, ABJ_TRANS),
            ],
        },
        {
            id: 'restore-balance', n: 'Восстановление баланса', en: 'Restore Balance',
            acts: [{ id: 'restore-balance', cost: 'reaction', when: 'adv-roll', range: 60, use: { n: 'pb', on: 'long' }, note: 'бросок идёт без преимущества и помехи' }],
        },
        {
            id: 'bastion-of-law', n: 'Бастион закона', en: 'Bastion of Law',
            acts: [{
                    id: 'bastion-of-law', cost: 'action', pay: [{ res: 'sorcery-points', n: 'n', min: 1, max: 5 }], range: 30, tgt: { n: 1, self: true },
                    eff: {
                        id: 'bastion-of-law', dur: 'special', end: 'rest-long',
                        acts: [{ id: 'bastion-of-law-ward', cost: 'free', when: 'damage', roll: '(n)d8', less: 'roll', note: 'тратит сколько угодно оставшихся костей щита; урон меньше на выпавшее' }],
                    },
                    note: 'новое использование заменяет прежний щит',
                }],
        },
        {
            id: 'trance-of-order', n: 'Медитация порядка', en: 'Trance of Order',
            acts: [{
                    id: 'trance-of-order', cost: 'bonus', use: { n: 1, on: 'long' }, payAlt: [{ res: 'sorcery-points', n: 5 }],
                    eff: { id: 'trance-of-order', dur: '1 min', mods: [{ k: 'noadv.attacked' }, { k: 'roll.min.attack', v: 10 }, { k: 'roll.min.check', v: 10 }, { k: 'roll.min.save', v: 10 }] },
                }],
        },
        {
            id: 'clockwork-cavalcade', n: 'Заводная кавалькада', en: 'Clockwork Cavalcade',
            acts: [{
                    id: 'clockwork-cavalcade', cost: 'action', use: { n: 1, on: 'long' }, payAlt: [{ res: 'sorcery-points', n: 7 }],
                    range: 'self', area: { shape: 'cube', size: 30 }, tgt: { self: true, many: true, share: true }, heal: 100,
                    note: '100 хитов делятся между существами по выбору; чинит предметы целиком в кубе; заканчивает заклинания 6 круга и ниже на выбранных',
                }],
        },
    ],
};
