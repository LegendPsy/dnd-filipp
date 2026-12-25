// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/monk/traditions-phb.js
import { MONK, KI_DC, ki } from './parts.js';
export const openHand = {
    id: 'way-of-the-open-hand', n: 'Путь открытой ладони', en: 'Way of the Open Hand', book: 'phb', page: 79, cls: MONK,
    levels: { 3: ['open-hand-technique'], 6: ['wholeness-of-body'], 11: ['tranquility'], 17: ['quivering-palm'] },
    feats: [
        {
            id: 'open-hand-technique', n: 'Техники открытой ладони', en: 'Open Hand Technique',
            acts: [
                { id: 'open-hand-prone', hitOne: 'open-hand', n: 'Открытая ладонь: сбить с ног', cost: 'free', if: 'atk:unarmed & paid:flurry-of-blows', when: 'my-hit', save: { ab: 'dex', dc: KI_DC }, cond: [{ id: 'prone' }], note: 'попадание атакой Шквала ударов' },
                { id: 'open-hand-push', hitOne: 'open-hand', n: 'Открытая ладонь: оттолкнуть', cost: 'free', if: 'atk:unarmed & paid:flurry-of-blows', when: 'my-hit', save: { ab: 'str', dc: KI_DC }, note: 'попадание атакой Шквала ударов; провал — толкнуть до 15 футов от себя' },
                { id: 'open-hand-no-reactions', hitOne: 'open-hand', n: 'Открытая ладонь: без реакций', cost: 'free', if: 'atk:unarmed & paid:flurry-of-blows', when: 'my-hit', note: 'попадание атакой Шквала ударов; цель без реакций до конца вашего следующего хода' },
            ],
        },
        {
            id: 'wholeness-of-body', n: 'Исцеление тела', en: 'Wholeness of Body',
            acts: [{ id: 'wholeness-of-body', n: 'Исцеление тела', cost: 'action', use: { n: 1, on: 'long' }, tgt: { self: 'only' }, heal: '3 * clvl' }],
        },
        {
            id: 'tranquility', n: 'Умиротворение', en: 'Tranquility',
            acts: [{ id: 'tranquility', n: 'Умиротворение', cost: 'free', when: 'rest-long', tgt: { self: 'only' }, spell: 'sanctuary', ab: 'wis', spellDur: '24 h', note: 'держится до начала следующего продолжительного отдыха (кончается раньше, как обычно у заклинания)' }],
        },
        {
            id: 'quivering-palm', n: 'Дрожащая ладонь', en: 'Quivering Palm',
            acts: [
                { id: 'quivering-palm', n: 'Дрожащая ладонь', cost: 'free', if: 'atk:unarmed', when: 'my-hit', pay: ki(3), eff: { id: 'quivering-palm', dur: 'special' }, note: 'после попадания безоружным ударом; вибрации держатся столько дней, каков уровень монаха; одна цель за раз; оборвать безвредно — без действия' },
                { id: 'quivering-palm-end', n: 'Дрожащая ладонь: оборвать', cost: 'action', if: 'act:quivering-palm', save: { ab: 'con', dc: KI_DC, full: true, fail: 'у цели 0 хитов' }, dmg: [{ d: '10d10', t: 'necro' }], note: 'вы и цель на одном плане; провал — у цели 0 хитов, успех — 10к10 некротической энергии' },
            ],
        },
    ],
};
export const shadow = {
    id: 'way-of-shadow', n: 'Путь тени', en: 'Way of Shadow', book: 'phb', page: 80, cls: MONK,
    levels: { 3: ['shadow-arts'], 6: ['shadow-step'], 11: ['shadow-cloak'], 17: ['opportunist'] },
    feats: [
        {
            id: 'shadow-arts', n: 'Техника тени', en: 'Shadow Arts',
            spells: [{ id: 'minor-illusion', how: 'known', cls: MONK, ab: 'wis' }],
            acts: ['darkness', 'darkvision', 'pass-without-trace', 'silence'].map((id) => ({ id: `shadow-arts-${id}`, cost: 'action', pay: ki(2), spell: id, ab: 'wis', note: 'без материальных компонентов' })),
        },
        {
            id: 'shadow-step', n: 'Шаг тени', en: 'Shadow Step',
            acts: [{
                    id: 'shadow-step', n: 'Шаг тени', cost: 'bonus', if: 'light:dim|dark', range: 60, tgt: { self: 'only' }, tags: ['teleport'],
                    eff: { id: 'shadow-step', dur: 'special', end: ['turn-end', 'attack'], mods: [{ k: 'adv.attack', if: 'atk:melee' }] },
                    note: 'куда — тоже в тусклый свет или темноту; преимущество на первую рукопашную атаку до конца хода',
                }],
        },
        {
            id: 'shadow-cloak', n: 'Плащ теней', en: 'Cloak of Shadows',
            acts: [{ id: 'shadow-cloak', n: 'Плащ теней', cost: 'action', if: 'light:dim|dark', tgt: { self: 'only' }, eff: { id: 'shadow-cloak', dur: 'special', end: ['attack', 'cast'], cond: ['invisible'] }, note: 'кончается и на ярком свету' }],
        },
        {
            id: 'opportunist', n: 'Оппортунист', en: 'Opportunist',
            acts: [{ id: 'opportunist', n: 'Оппортунист', cost: 'reaction', when: 'ally-hit', grant: { n: 1, only: 'melee' }, note: 'по существу в 5 футах от вас попал атакой кто-то другой — рукопашная атака по нему' }],
        },
    ],
};
export const fourElements = {
    id: 'way-of-the-four-elements', n: 'Путь четырёх стихий', en: 'Way of the Four Elements', book: 'phb', page: 80, cls: MONK,
    levels: { 3: ['disciple-of-the-elements'], 6: ['extra-elemental-discipline-6'], 11: ['extra-elemental-discipline-11'], 17: ['extra-elemental-discipline-17'] },
    feats: [
        {
            id: 'disciple-of-the-elements', n: 'Адепт стихий', en: 'Disciple of the Elements',
            acts: [{ id: 'elemental-attunement', n: 'Созвучие стихиям', cost: 'action', range: 30, note: 'мелкое безвредное чудо стихий: искры, порыв, туман, гул камня; зажечь или погасить свечу, факел, костерок; охладить или согреть фунт неживого на час; придать грубую форму кубическому футу земли, огня, воды или тумана на минуту' }],
            choose: [{ id: 'elemental-disciplines', n: 'Стихийные дисциплины', from: { grp: 'elemental-discipline' }, count: { 3: 1, 6: 1, 11: 1, 17: 1 }, swap: 'learn' }],
        },
        { id: 'extra-elemental-discipline-6', n: 'Ещё одна дисциплина стихий', en: 'Extra Elemental Discipline', note: 'новая дисциплина (выбор elemental-disciplines); можно заменить одну известную' },
        { id: 'extra-elemental-discipline-11', n: 'Ещё одна дисциплина стихий', en: 'Extra Elemental Discipline', note: 'новая дисциплина (выбор elemental-disciplines); можно заменить одну известную' },
        { id: 'extra-elemental-discipline-17', n: 'Ещё одна дисциплина стихий', en: 'Extra Elemental Discipline', note: 'новая дисциплина (выбор elemental-disciplines); можно заменить одну известную' },
    ],
};
export const traditionsPhb = [openHand, shadow, fourElements];
