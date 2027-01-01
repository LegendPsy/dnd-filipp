// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/ranger/class.js
import { RANGER } from './parts.js';
import { RANGER_STYLES } from '../../options/fighting-styles.js';
import { expertise } from '../../feats/parts.js';
const ENEMIES = [
    ['aberration', 'Аберрации'], ['beast', 'Звери'], ['celestial', 'Небожители'], ['construct', 'Конструкты'], ['dragon', 'Драконы'],
    ['elemental', 'Элементали'], ['fey', 'Феи'], ['fiend', 'Исчадия'], ['giant', 'Великаны'], ['monstrosity', 'Монстры'],
    ['ooze', 'Слизи'], ['plant', 'Растения'], ['undead', 'Нежить'], ['humanoids', 'Две расы гуманоидов'],
];
const HUMANOIDS = [
    ['gnoll', 'Гноллы'], ['orc', 'Орки'], ['goblin', 'Гоблины'], ['hobgoblin', 'Хобгоблины'], ['bugbear', 'Багбиры'], ['kobold', 'Кобольды'],
    ['lizardfolk', 'Ящеролюды'], ['sahuagin', 'Сахуагины'], ['merfolk', 'Морской народ'], ['drow', 'Дроу'], ['duergar', 'Дуэргары'], ['deep-gnome', 'Глубинные гномы'],
    ['human', 'Люди'], ['elf', 'Эльфы'], ['dwarf', 'Дварфы'], ['halfling', 'Полурослики'], ['gnome', 'Гномы'], ['dragonborn', 'Драконорождённые'],
    ['tiefling', 'Тифлинги'], ['half-elf', 'Полуэльфы'], ['half-orc', 'Полуорки'],
];
const HUMANOID_PICK = { id: 'favored-enemy-humanoid', n: 'Какие две расы гуманоидов', from: { opts: HUMANOIDS.map(([id, n]) => ({ id: `favored-humanoid-${id}`, n })) }, count: 2, late: true };
const TERRAINS = [
    ['arctic', 'Полярная тундра'], ['coast', 'Побережье'], ['desert', 'Пустыня'], ['forest', 'Лес'],
    ['grassland', 'Луга'], ['mountain', 'Горы'], ['swamp', 'Болото'], ['underdark', 'Подземье'],
];
const PRIMAL = [[3, 'speak-with-animals'], [5, 'beast-sense'], [9, 'speak-with-plants'], [13, 'locate-creature'], [17, 'commune-with-nature']];
export const ranger = {
    id: RANGER, n: 'Следопыт', en: 'Ranger', book: 'phb', page: 89, srd: true,
    hd: 10,
    saves: ['str', 'dex'],
    prof: { armor: ['light', 'medium', 'shield'], weapons: ['simple', 'martial'], tools: [] },
    skills: { n: 3, from: ['animals', 'athletics', 'insight', 'investigation', 'nature', 'perception', 'stealth', 'survival'] },
    multi: { need: { score: { dex: 13, wis: 13 } }, prof: { armor: ['light', 'medium', 'shield'], weapons: ['simple', 'martial'] }, skills: 1 },
    equip: [
        { or: [[{ id: 'scale-mail' }], [{ id: 'leather-armor' }]] },
        { or: [[{ id: 'shortsword', n: 2 }], [{ any: 'simple-melee', n: 2 }]] },
        { or: [[{ id: 'dungeoneers-pack' }], [{ id: 'explorers-pack' }]] },
        { id: 'longbow' }, { id: 'quiver' }, { id: 'arrow', n: 20 },
    ],
    gold: '5d4 * 10',
    cast: { ab: 'wis', kind: 'known', slots: 'half', list: RANGER, ritual: false, from: 2 },
    cols: { known: [0, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11] },
    levels: {
        1: ['ranger-favored-enemy', 'ranger-explorer'],
        2: ['ranger-fighting-style', 'spellcasting-ranger', 'ranger-spellcasting-focus', 'ranger-extra-spells'],
        3: ['ranger-archetype', 'ranger-awareness'],
        4: ['asi', 'ranger-martial-versatility'],
        5: ['ranger-extra-attack'],
        8: ['asi', 'lands-stride'],
        10: ['ranger-hide'],
        12: ['asi'],
        14: ['vanish'],
        16: ['asi'],
        18: ['feral-senses'],
        19: ['asi'],
        20: ['foe-slayer'],
    },
    feats: [
        {
            id: 'ranger-favored-enemy', n: 'Избранный враг', en: 'Favored Enemy',
            choose: [{
                    id: 'ranger-favored-enemy-pick', n: 'Какое умение взять',
                    from: {
                        opts: [
                            {
                                id: 'favored-enemy', n: 'Избранный враг', en: 'Favored Enemy',
                                mods: [{ k: 'adv.skill-survival', if: 'target:favored-enemy' }, { k: 'adv.check-int', if: 'target:favored-enemy' }],
                                choose: [
                                    { id: 'favored-enemy-type', n: 'Избранный враг', from: { opts: ENEMIES.map(([id, n]) => ({ id: `favored-enemy-${id}`, n, ...(id === 'humanoids' ? { choose: [HUMANOID_PICK] } : {}) })) }, count: { 1: 1, 6: 1, 14: 1 } },
                                    { id: 'favored-enemy-lang', n: 'Язык избранного врага', from: { langs: 'any' }, count: { 1: 1, 6: 1, 14: 1 } },
                                ],
                                note: 'преимущество: выследить Мудростью (Выживание) и вспомнить Интеллектом; язык — на котором говорят эти враги, если говорят',
                            },
                            {
                                id: 'favored-foe', n: 'Предпочтительный противник', en: 'Favored Foe', book: 'tce', opt: 'tce',
                                res: [{ id: 'favored-foe', n: 'Предпочтительный противник', max: 'pb', on: 'long' }],
                                acts: [
                                    { id: 'favored-foe', n: 'Предпочтительный противник', cost: 'free', when: 'my-hit', pay: [{ res: 'favored-foe' }, { res: 'favored-foe-hit', soft: true }], tgt: { n: 1 }, eff: { id: 'favored-foe', dur: '1 min', conc: true, foe: {} }, dmg: [{ d: '1d(step(clvl, 1:4, 6:6, 14:8))', t: 'weapon' }], note: 'отмечаете существо, по которому попали атакой; держится минуту, как концентрация на заклинании; кость — только в свой ход и раз в ход' },
                                    { id: 'favored-foe-hit', n: 'Удар по отмеченному врагу', cost: 'free', when: 'my-hit', use: { n: 1, on: 'turn' }, if: 'act:favored-foe & foe:favored-foe & turn:own', dmg: [{ d: '1d(step(clvl, 1:4, 6:6, 14:8))', t: 'weapon' }], note: 'первое попадание по отмеченному врагу в каждый ваш ход, с уроном' },
                                ],
                            },
                        ],
                    },
                }],
        },
        {
            id: 'ranger-explorer', n: 'Исследователь природы', en: 'Natural Explorer',
            choose: [{
                    id: 'ranger-explorer-pick', n: 'Какое умение взять',
                    from: {
                        opts: [
                            {
                                id: 'natural-explorer', n: 'Исследователь природы', en: 'Natural Explorer',
                                mods: [{ k: 'check.exp.int', if: 'terrain:favored & prof' }, { k: 'check.exp.wis', if: 'terrain:favored & prof' }],
                                choose: [{ id: 'favored-terrain', n: 'Избранная местность', from: { opts: TERRAINS.map(([id, n]) => ({ id: `favored-terrain-${id}`, n })) }, count: { 1: 1, 6: 1, 10: 1 } }],
                                note: 'в пути по избранной местности: труднопроходимая не замедляет группу, группа не теряется без магии, вы начеку, в одиночку скрытно обычным шагом, пищи вдвое, по следам — число, размер и давность',
                            },
                            {
                                id: 'deft-explorer', n: 'Искусный исследователь', en: 'Deft Explorer', book: 'tce', opt: 'tce',
                                mods: [
                                    { k: 'exh.short', v: 1, at: 10 },
                                    { k: 'speed.walk.add', v: 5, at: 6 },
                                    { k: 'speed.climb', v: 'speed.walk', at: 6 },
                                    { k: 'speed.swim', v: 'speed.walk', at: 6 },
                                ],
                                acts: [{ id: 'tireless', n: 'Неутомимый', cost: 'action', at: 10, use: { n: 'pb', on: 'long' }, tgt: { self: 'only' }, thp: 'max(1, 1d8 + mod.wis)', note: 'ещё: после короткого отдыха истощение на одну степень меньше' }],
                                choose: [
                                    expertise('deft-explorer-canny'),
                                    { id: 'deft-explorer-langs', n: 'Два языка', from: { langs: 'any' }, count: 2 },
                                ],
                                note: 'Ловкий (1 уровень): компетентность — только в навыке, которым владеете; Странник (6) и Неутомимый (10) приходят сами',
                            },
                        ],
                    },
                }],
        },
        {
            id: 'ranger-fighting-style', n: 'Боевой стиль', en: 'Fighting Style',
            choose: [{ id: 'ranger-style', n: 'Боевой стиль', from: { grp: 'fighting-style', only: RANGER_STYLES }, swap: 'asi-tce' }],
        },
        {
            id: 'spellcasting-ranger', n: 'Использование заклинаний', en: 'Spellcasting',
            choose: [{ id: 'ranger-spells', n: 'Известные заклинания', from: { spells: { lists: [RANGER], lvl: 'slot' } }, total: 'col.known', swap: 'level' }],
        },
        { id: 'ranger-spellcasting-focus', n: 'Заклинательная фокусировка', en: 'Spellcasting Focus', book: 'tce', opt: 'tce', note: 'друидическая фокусировка (омела, посох из живого дерева, тотем) заменяет материальные компоненты без цены' },
        {
            id: 'ranger-extra-spells', n: 'Дополнительные заклинания следопыта', en: 'Additional Ranger Spells', book: 'tce', opt: 'tce',
            note: 'расширяет список следопыта: у заклинаний пометка listsOpt: ranger',
        },
        { id: 'ranger-archetype', n: 'Архетип следопыта', en: 'Ranger Archetype', note: 'архетип выбирается на 3 уровне; умения архетипа на 3, 7, 11, 15 уровнях' },
        {
            id: 'ranger-awareness', n: 'Первозданная осведомлённость', en: 'Primeval Awareness',
            choose: [{
                    id: 'ranger-awareness-pick', n: 'Какое умение взять',
                    from: {
                        opts: [
                            {
                                id: 'primeval-awareness', n: 'Первозданная осведомлённость', en: 'Primeval Awareness',
                                acts: [{ id: 'primeval-awareness', n: 'Первозданная осведомлённость', cost: 'action', pay: [{ slot: 1, own: true }], range: 'self', note: 'минута за каждый круг ячейки; в миле (в избранной местности — в 6 милях): есть ли аберрации, небожители, драконы, элементали, феи, исчадия, нежить; ни где, ни сколько' }],
                            },
                            {
                                id: 'primal-awareness', n: 'Изначальная осведомлённость', en: 'Primal Awareness', book: 'tce', opt: 'tce',
                                spells: PRIMAL.flatMap(([at, id]) => [
                                    { id, how: 'known', cls: RANGER, at },
                                    { id, how: 'innate', cls: RANGER, at, use: { n: 1, on: 'long' } },
                                ]),
                            },
                        ],
                    },
                }],
        },
        {
            id: 'ranger-martial-versatility', n: 'Универсальность воина', en: 'Martial Versatility', book: 'tce', opt: 'swaps',
            note: 'замена записана у выбора стиля: swap asi-tce',
        },
        { id: 'ranger-extra-attack', n: 'Дополнительная атака', en: 'Extra Attack', mods: [{ k: 'attacks', v: 2 }] },
        {
            id: 'lands-stride', n: 'Тропами земли', en: "Land's Stride",
            mods: [{ k: 'adv.save', if: 'vs:magic-plants' }],
            note: 'немагическая труднопроходимая местность не стоит лишнего перемещения; немагические растения не замедляют и не ранят шипами',
        },
        {
            id: 'ranger-hide', n: 'Маскировка на виду', en: 'Hide in Plain Sight',
            choose: [{
                    id: 'ranger-hide-pick', n: 'Какое умение взять',
                    from: {
                        opts: [
                            {
                                id: 'hide-in-plain-sight', n: 'Маскировка на виду', en: 'Hide in Plain Sight',
                                acts: [{ id: 'hide-in-plain-sight', n: 'Маскировка', cost: '1 min', range: 'self', eff: { id: 'hide-in-plain-sight', dur: 'special', mods: [{ k: 'skill.stealth', v: 10 }] }, note: 'нужны свежая грязь, земля, растения, сажа; бонус, пока стоите у стены или дерева не меньше себя и не двигаетесь, не действуете и не реагируете' }],
                            },
                            {
                                id: 'natures-veil', n: 'Природная завеса', en: "Nature's Veil", book: 'tce', opt: 'tce',
                                acts: [{ id: 'natures-veil', n: 'Природная завеса', cost: 'bonus', use: { n: 'pb', on: 'long' }, range: 'self', eff: { id: 'natures-veil', dur: '1 round', cond: ['invisible'] }, note: 'до начала вашего следующего хода, вместе со снаряжением' }],
                            },
                        ],
                    },
                }],
        },
        {
            id: 'vanish', n: 'Исчезновение', en: 'Vanish',
            acts: [{ id: 'vanish', n: 'Засада', cost: 'bonus', range: 'self', note: 'действие Засада бонусным действием; ещё: немагически вас не выследить, если сами не захотите' }],
        },
        {
            id: 'feral-senses', n: 'Дикие чувства', en: 'Feral Senses',
            mods: [{ k: 'sense.invisible', v: 30, if: '!cond:blinded & !cond:deafened' }, { k: 'foe.unseen' }],
            note: 'атаки по существу, которого не видите, без помехи; невидимое существо в 30 футах не спрятано от вас — знаете, где оно',
        },
        {
            id: 'foe-slayer', n: 'Убийца врагов', en: 'Foe Slayer',
            res: [{ id: 'foe-slayer', n: 'Убийца врагов', max: 1, on: 'turn' }],
            acts: [
                { id: 'foe-slayer', n: 'Убийца врагов: к атаке', cost: 'free', when: 'attack', kinds: ['attack'], pay: [{ res: 'foe-slayer' }], if: 'turn:own & target:favored-enemy', roll: 'mod.wis', hook: 'add-to-roll', note: 'раз в свой ход, к броску атаки или к урону, на выбор; по избранному врагу (с «Котлом Таши» — и по отмеченному)' },
                { id: 'foe-slayer-dmg', n: 'Убийца врагов: к урону', cost: 'free', when: 'my-hit', pay: [{ res: 'foe-slayer' }], if: 'turn:own & target:favored-enemy', dmg: [{ d: 'mod.wis', t: 'weapon' }], note: 'раз в свой ход, к броску атаки или к урону, на выбор; по избранному врагу (с «Котлом Таши» — и по отмеченному)' },
            ],
        },
    ],
    sub: { n: 'Архетип следопыта', at: 3 },
};
