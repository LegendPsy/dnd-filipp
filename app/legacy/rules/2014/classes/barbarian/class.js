// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/barbarian/class.js
import { BARBARIAN, RAGING, NO_HEAVY } from './parts.js';
const SKILLS_FROM = ['animals', 'athletics', 'intimidation', 'nature', 'perception', 'survival'];
export const barbarian = {
    id: BARBARIAN, n: 'Варвар', en: 'Barbarian', book: 'phb', page: 46, srd: true,
    hd: 12,
    saves: ['str', 'con'],
    prof: { armor: ['light', 'medium', 'shield'], weapons: ['simple', 'martial'], tools: [] },
    skills: { n: 2, from: SKILLS_FROM },
    multi: { need: { score: { str: 13 } }, prof: { armor: ['shield'], weapons: ['simple', 'martial'] } },
    equip: [
        { or: [[{ id: 'greataxe' }], [{ any: 'martial-melee' }]] },
        { or: [[{ id: 'handaxe', n: 2 }], [{ any: 'simple' }]] },
        { id: 'explorers-pack' }, { id: 'javelin', n: 4 },
    ],
    gold: '2d4 * 10',
    cols: {
        rages: [2, 2, 3, 3, 3, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 6, 6, 6, 6],
        rage: [2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4],
    },
    levels: {
        1: ['rage', 'unarmored-defense'],
        2: ['reckless-attack', 'danger-sense'],
        3: ['primal-path', 'primal-knowledge'],
        4: ['asi'],
        5: ['barbarian-extra-attack', 'fast-movement'],
        7: ['feral-instinct', 'instinctive-pounce'],
        8: ['asi'],
        9: ['brutal-critical'],
        10: ['primal-knowledge'],
        11: ['relentless-rage'],
        12: ['asi'],
        15: ['persistent-rage'],
        16: ['asi'],
        18: ['indomitable-might'],
        19: ['asi'],
        20: ['primal-champion'],
    },
    feats: [
        {
            id: 'rage', n: 'Ярость', en: 'Rage',
            acts: [{
                    id: 'rage', n: 'Ярость', cost: 'bonus', if: 'turn:own & !act:rage', use: { n: 'col.rages', on: 'long' },
                    eff: {
                        id: 'rage', dur: '1 min', end: ['zero', 'unconscious'], quit: 'bonus',
                        mods: [
                            { k: 'adv.check-str', if: NO_HEAVY },
                            { k: 'adv.save-str', if: NO_HEAVY },
                            { k: 'dmg.melee-weapon', v: 'col.rage', if: `ab:str & ${NO_HEAVY}` },
                            { k: 'res.blunt', if: NO_HEAVY },
                            { k: 'res.pierce', if: NO_HEAVY },
                            { k: 'res.slash', if: NO_HEAVY },
                            { k: 'no.cast' },
                            { k: 'no.conc' },
                        ],
                    },
                    note: 'концентрация на заклинании прерывается; кончается раньше, если ход закончился, а с прошлого хода вы не атаковали врага и не получали урона, или бонусным действием по желанию (с 15 уровня — только без сознания или по желанию)',
                }],
            mods: [{ k: 'free.rage', at: 20 }],
        },
        { id: 'unarmored-defense', n: 'Защита без доспехов', en: 'Unarmored Defense', sole: 'unarmored-defense', mods: [{ k: 'ac.calc', v: '10 + mod.dex + mod.con', if: 'armor:none' }] },
        {
            id: 'reckless-attack', n: 'Безрассудная атака', en: 'Reckless Attack',
            acts: [{
                    id: 'reckless-attack', n: 'Безрассудная атака', cost: 'free', if: 'turn:own',
                    eff: { id: 'reckless-attack', dur: 'special', end: 'turn-start', mods: [{ k: 'adv.attack', if: 'atk:melee & atk:weapon & ab:str & turn:own' }, { k: 'adv.attacked' }] },
                    note: 'решается при первой атаке в свой ход',
                }],
        },
        {
            id: 'danger-sense', n: 'Чувство опасности', en: 'Danger Sense',
            mods: [{ k: 'adv.save-dex', if: 'vs:visible & !cond:blinded & !cond:deafened & !cond:incapacitated' }],
        },
        { id: 'primal-path', n: 'Путь дикости', en: 'Primal Path', note: 'выбор подкласса на 3 уровне (LevelEntry.sub); умения пути на 3, 6, 10, 14 уровнях' },
        {
            id: 'primal-knowledge', n: 'Первобытное знание', en: 'Primal Knowledge', book: 'tce', opt: 'tce',
            choose: [{ id: 'primal-knowledge-skill', n: 'Навык варвара', from: { skills: SKILLS_FROM }, count: { 3: 1, 10: 1 } }],
        },
        { id: 'barbarian-extra-attack', n: 'Дополнительная атака', en: 'Extra Attack', mods: [{ k: 'attacks', v: 2 }] },
        { id: 'fast-movement', n: 'Быстрое передвижение', en: 'Fast Movement', mods: [{ k: 'speed.walk.add', v: 10, if: NO_HEAVY }] },
        {
            id: 'feral-instinct', n: 'Дикий инстинкт', en: 'Feral Instinct', lifts: ['rage'],
            mods: [{ k: 'adv.init' }, { k: 'surprise.rage' }, { k: 'say.start', v: 'застали врасплох — первым делом войдите в Ярость, и ход будет обычным' }],
            note: 'застигнуты врасплох и дееспособны — первый ход как обычно, если первым делом впадёте в Ярость',
        },
        { id: 'instinctive-pounce', n: 'Инстинктивный бросок', en: 'Instinctive Pounce', book: 'tce', opt: 'tce', lifts: ['rage'], note: 'тем же бонусным действием, что и Ярость, — перемещение до половины скорости' },
        { id: 'brutal-critical', n: 'Сильный критический удар', en: 'Brutal Critical', mods: [{ k: 'crit.dice', v: 'step(clvl, 9:1, 13:2, 17:3)', if: 'atk:melee & atk:weapon' }] },
        {
            id: 'relentless-rage', n: 'Непреклонная ярость', en: 'Relentless Rage',
            acts: [{
                    id: 'relentless-rage', n: 'Непреклонная ярость', cost: 'auto', when: 'zero', if: RAGING,
                    save: { ab: 'con', dc: '10 + 5 * used' }, use: { n: 6, on: 'short' }, hook: 'relentless',
                    note: 'запас — только счёт попыток для Сл (10, 15, 20 …); после шестой Сл выше 35, её не выкинуть; не при мгновенной смерти',
                }],
        },
        { id: 'persistent-rage', n: 'Непрерывная ярость', en: 'Persistent Rage', lifts: ['rage'], note: 'Ярость не кончается от хода без атак и урона' },
        { id: 'indomitable-might', n: 'Неукротимая мощь', en: 'Indomitable Might', mods: [{ k: 'total.min.check-str', v: 'score.str' }], note: 'итог проверки Силы не меньше значения Силы' },
        {
            id: 'primal-champion', n: 'Дикий чемпион', en: 'Primal Champion',
            mods: [{ k: 'ab.str', v: 4 }, { k: 'ab.con', v: 4 }, { k: 'ab.str.cap', v: 24 }, { k: 'ab.con.cap', v: 24 }],
        },
    ],
    sub: { n: 'Путь дикости', at: 3 },
};
