// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/artificer/class.js
import { ARTIFICER } from './parts.js';
import { tools } from '../../../2014/items/tools.js';
const COLS = {
    infusions: [0, 4, 4, 4, 4, 6, 6, 6, 6, 8, 8, 8, 8, 10, 10, 10, 10, 12, 12, 12],
    infused: [0, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6],
    cantrips: [2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4],
};
const TINKER = [
    ['light', 'Свет', 'яркий свет 5 футов и тусклый ещё 5'],
    ['message', 'Запись', 'при касании звучит записанное вами сообщение до 6 секунд, слышно в 10 футах'],
    ['scent', 'Запах или звук', 'постоянный запах или неречевой звук (ветер, волны, щебет), заметный в 10 футах'],
    ['picture', 'Изображение', 'неподвижный рисунок, до 25 слов текста, линии и фигуры на одной поверхности'],
];
export const artificer = {
    id: ARTIFICER, n: 'Изобретатель', en: 'Artificer', book: 'tce', page: 9,
    hd: 8,
    saves: ['con', 'int'],
    prof: { armor: ['light', 'medium', 'shield'], weapons: ['simple'], tools: ['thieves-tools', 'tinkers-tools'] },
    skills: { n: 2, from: ['arcana', 'history', 'investigation', 'medicine', 'nature', 'perception', 'sleight'] },
    multi: { need: { score: { int: 13 } }, prof: { armor: ['light', 'medium', 'shield'], tools: ['thieves-tools', 'tinkers-tools'] } },
    equip: [
        { any: 'simple', n: 2 },
        { id: 'light-crossbow' }, { id: 'bolt', n: 20 },
        { or: [[{ id: 'studded-leather-armor' }], [{ id: 'scale-mail' }]] },
        { id: 'thieves-tools' }, { id: 'dungeoneers-pack' },
    ],
    gold: '5d4 * 10',
    cast: { ab: 'int', kind: 'prepared', slots: 'half-up', list: ARTIFICER, focus: 'tools', ritual: 'prepared', prep: 'max(1, mod.int + clvl / 2)' },
    cols: COLS,
    levels: {
        1: ['magical-tinkering', 'spellcasting-artificer', 'artificer-tools', 'artificer-firearms'],
        2: ['infuse-item'],
        3: ['artificer-specialist', 'the-right-tool-for-the-job'],
        4: ['asi'],
        6: ['tool-expertise'],
        7: ['flash-of-genius'],
        8: ['asi'],
        10: ['magic-item-adept'],
        11: ['spell-storing-item'],
        12: ['asi'],
        14: ['magic-item-savant'],
        16: ['asi'],
        18: ['magic-item-master'],
        19: ['asi'],
        20: ['soul-of-artifice'],
    },
    feats: [
        {
            id: 'magical-tinkering', n: 'Магический мастеровой', en: 'Magical Tinkering',
            acts: TINKER.map(([id, n, note]) => ({
                id: `tinker-${id}`, n: `Мастеровитость: ${n}`, cost: 'action', range: 'touch',
                eff: { id: `tinker-${id}`, dur: 'disp', tags: ['tinkering'], cap: { tag: 'tinkering', n: 'max(1, mod.int)' } },
                note: `${note}; крошечный немагический предмет, в руке воровские инструменты или инструменты ремесленника; снять — действием касанием`,
            })),
            note: 'одно свойство на предмет; ядро держит одно свойство каждого вида — разные предметы с одинаковым свойством считает лист словами',
        },
        {
            id: 'spellcasting-artificer', n: 'Использование заклинаний', en: 'Spellcasting',
            choose: [{ id: 'artificer-cantrips', n: 'Заговоры', from: { spells: { lists: [ARTIFICER], lvl: [0] } }, total: 'col.cantrips', swap: 'level' }],
            note: 'заклинание накладывается с воровскими инструментами или инструментами ремесленника в руке (компонент М), нужно ими владеть; со 2 уровня фокусировка — и любая вещь с вашим вливанием',
        },
        {
            id: 'artificer-tools', n: 'Инструменты ремесленника', en: 'Tool Proficiencies',
            choose: [{ id: 'artificer-artisan-tool', n: 'Инструменты ремесленника', from: { tools: 'artisan' }, count: 1, multi: 0 }],
        },
        { id: 'artificer-firearms', n: 'Владение огнестрельным оружием', en: 'Optional Rule: Firearm Proficiency', mods: [{ k: 'prof.weapon.firearm' }], note: 'только если мастер вводит огнестрельное оружие «Руководства мастера»' },
        {
            id: 'infuse-item', n: 'Инфузирование предмета', en: 'Infuse Item',
            choose: [{ id: 'artificer-infusions', n: 'Вливания', from: { grp: 'artificer-infusion' }, total: 'col.infusions', swap: 'level' }],
            acts: [{ id: 'infuse-item', n: 'Вливания', spot: 'bar', cost: 'free', when: 'rest-long', note: 'что вложено и куда; вкладывают после продолжительного отдыха, касаясь вещи' }],
            note: 'вливают после продолжительного отдыха; на вещь с настройкой можно сразу настроиться; после смерти изобретателя вливания держатся дней — Интеллект (не меньше 1); забытое вливание пропадает',
        },
        { id: 'artificer-specialist', n: 'Специальность изобретателя', en: 'Artificer Specialist', note: 'выбор подкласса на 3 уровне (LevelEntry.sub); умения специальности на 3, 5, 9, 15 уровнях' },
        {
            id: 'the-right-tool-for-the-job', n: 'Подходящий инструмент', en: 'The Right Tool for the Job',
            acts: [{ id: 'the-right-tool-for-the-job', n: 'Подходящий инструмент', cost: '1 h', note: 'один набор инструментов ремесленника в 5 футах; немагический; прежний исчезает при новом создании' }],
        },
        { id: 'tool-expertise', n: 'Компетентность во владении инструментами', en: 'Tool Expertise', mods: tools.map((t) => ({ k: `tool.exp.${t.id}` })), note: 'ядро прибавляет только к инструментам, которыми владеете' },
        {
            id: 'flash-of-genius', n: 'Проблеск гениальности', en: 'Flash of Genius',
            acts: [{ id: 'flash-of-genius', n: 'Проблеск гениальности', roll: 'mod.int', hook: 'add-to-roll', cost: 'reaction', when: 'check-or-save', use: { n: 'max(1, mod.int)', on: 'long' }, range: 30, anyRoll: true, note: 'к броску прибавляется модификатор Интеллекта' }],
        },
        { id: 'magic-item-adept', n: 'Эксперт в обращении с магическими предметами', en: 'Magic Item Adept', mods: [{ k: 'x.attune', v: 4 }], note: 'обычную и необычную волшебную вещь создаёте за четверть времени и половину золота' },
        {
            id: 'spell-storing-item', n: 'Хранящий заклинания предмет', en: 'Spell-Storing Item',
            choose: [{ id: 'spell-storing-spell', n: 'Заклинание в хранилище', from: { spells: { lists: [ARTIFICER], lvl: [1, 2], time: 'action' } }, count: 1, swap: 'long', use: { n: 'max(2, 2 * mod.int)', on: 'long' } }],
            note: 'накладывается из предмета без ячейки; вызывает любой держащий вещь, действием, вашими Сл и атакой; концентрация — на нём; новое сохранение стирает прежнее',
        },
        { id: 'magic-item-savant', n: 'Учёный по магическим предметам', en: 'Magic Item Savant', mods: [{ k: 'x.attune', v: 5 }, { k: 'x.anyitem', v: 1 }], note: 'требования класса, расы, заклинания и уровня у волшебных вещей вас не касаются' },
        { id: 'magic-item-master', n: 'Мастер в обращении с магическими предметами', en: 'Magic Item Master', mods: [{ k: 'x.attune', v: 6 }] },
        {
            id: 'soul-of-artifice', n: 'Душа изобретения', en: 'Soul of Artifice',
            mods: [{ k: 'save.all', v: 'attuned' }],
            acts: [{ id: 'soul-of-artifice', n: 'Душа изобретения: остаться на 1 хите', cost: 'reaction', when: 'zero', tgt: { self: 'only' }, heal: '1', hook: 'end-infusion', cure: ['prone'], note: 'хиты опустились до 0, но вы не умерли сразу: хиты 1 вместо 0, а одно своё вливание кончается' }],
        },
    ],
    sub: { n: 'Специальность изобретателя', at: 3 },
};
