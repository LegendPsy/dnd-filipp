// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/wizard/schools-phb.js
const WIZARD = 'wizard';
const savant = (school, n, en) => ({ id: `${school}-savant`, n, en, mods: [{ k: `copy.half.${school}` }] });
export const schoolOfAbjuration = {
    id: 'school-of-abjuration', n: 'Школа Ограждения', en: 'School of Abjuration', book: 'phb', page: 115, cls: WIZARD,
    levels: { 2: ['abjuration-savant', 'arcane-ward'], 6: ['projected-ward'], 10: ['improved-abjuration'], 14: ['spell-resistance'] },
    feats: [
        savant('abjuration', 'Знаток ограждения', 'Abjuration Savant'),
        {
            id: 'arcane-ward', n: 'Магическая защита', en: 'Arcane Ward',
            res: [{ id: 'ward-hp', n: 'Хиты магической защиты', max: 'clvl * 2 + mod.int', on: 'long' }],
            acts: [
                { id: 'arcane-ward', n: 'Создать магическую защиту', cost: 'free', when: 'cast', if: 'school:abjuration & lvl:1', use: { n: 1, on: 'long' }, hook: 'arcane-ward', note: 'вместе с заклинанием ограждения 1 круга и выше; держится до продолжительного отдыха' },
                { id: 'arcane-ward-charge', n: 'Подзарядить защиту', cost: 'free', when: 'cast', if: 'school:abjuration & lvl:1', hook: 'arcane-ward', note: 'заклинание ограждения 1 круга и выше: +2 хита за круг ячейки' },
                { id: 'arcane-ward-absorb', n: 'Защита принимает урон', cost: 'free', when: 'damage', hook: 'arcane-ward', note: 'остаток урона получает герой' },
            ],
        },
        {
            id: 'projected-ward', n: 'Проекция защиты', en: 'Projected Ward',
            acts: [{ id: 'projected-ward', n: 'Проекция защиты', cost: 'reaction', when: 'ally-damage', range: 30, hook: 'arcane-ward', note: 'существо в 30 футах, которое видишь; остаток урона получает оно' }],
        },
        { id: 'improved-abjuration', n: 'Улучшенное ограждение', en: 'Improved Abjuration', note: 'к проверке характеристики в заклинании ограждения прибавляется бонус мастерства' },
        {
            id: 'spell-resistance', n: 'Сопротивление заклинаниям', en: 'Spell Resistance',
            mods: [{ k: 'adv.save', if: 'vs:spell' }, { k: 'res.all', if: 'vs:spell' }],
        },
    ],
};
export const schoolOfConjuration = {
    id: 'school-of-conjuration', n: 'Школа Вызова', en: 'School of Conjuration', book: 'phb', page: 116, cls: WIZARD,
    levels: { 2: ['conjuration-savant', 'minor-conjuration'], 6: ['benign-transposition'], 10: ['focused-conjuration'], 14: ['durable-summons'] },
    feats: [
        savant('conjuration', 'Знаток вызова', 'Conjuration Savant'),
        {
            id: 'minor-conjuration', n: 'Малый вызов', en: 'Minor Conjuration',
            acts: [{ id: 'minor-conjuration', n: 'Малый вызов', cost: 'action', range: 10, note: 'предмет до 3 футов и 10 фунтов, держится 1 час' }],
        },
        {
            id: 'benign-transposition', n: 'Безопасное перемещение', en: 'Benign Transposition',
            acts: [{ id: 'benign-transposition', n: 'Безопасное перемещение', cost: 'action', range: 30, tags: ['teleport'], use: { n: 1, on: 'long', cast: 'school:conjuration & lvl:1' }, note: 'возвращается и после заклинания вызова 1 круга и выше' }],
        },
        { id: 'focused-conjuration', n: 'Фокусированный вызов', en: 'Focused Conjuration', mods: [{ k: 'conc.keep', if: 'school:conjuration' }], note: 'концентрацию на заклинании вызова урон не прерывает' },
        { id: 'durable-summons', n: 'Надёжный призыв', en: 'Durable Summons', note: 'призванное заклинанием вызова существо получает 30 временных хитов' },
    ],
};
export const schoolOfDivination = {
    id: 'school-of-divination', n: 'Школа Прорицания', en: 'School of Divination', book: 'phb', page: 116, cls: WIZARD,
    levels: { 2: ['divination-savant', 'portent'], 6: ['expert-divination'], 10: ['the-third-eye'], 14: ['greater-portent'] },
    feats: [
        savant('divination', 'Знаток прорицания', 'Divination Savant'),
        {
            id: 'portent', n: 'Знамение', en: 'Portent',
            res: [{ id: 'portent', n: 'Знамения', max: 'step(clvl, 2:2, 14:3)', on: 'long' }],
            acts: [
                { id: 'portent-roll', n: 'Бросить знамения', cost: 'free', when: 'rest-long', hook: 'portent', note: 'после продолжительного отдыха; прежние числа пропадают' },
                { id: 'portent', n: 'Знамение', cost: 'free', when: 'other-roll', turnOnce: 'portent', hook: 'portent', note: 'до броска, раз в ход; бросок атаки, спасбросок или проверка — свои или видимого существа' },
                { id: 'portent-self', n: 'Знамение', cost: 'free', turnOnce: 'portent', hook: 'portent', eff: { dur: 'inst', mods: [{ k: 'fate.d20' }] }, note: 'до своего броска: к20 следующей атаки, проверки или спасброска заменяется выбранным числом знамения' },
            ],
        },
        { id: 'expert-divination', n: 'Эксперт прорицания', en: 'Expert Divination', acts: [{ id: 'expert-divination', n: 'Эксперт прорицания', cost: 'free', when: 'cast', if: 'school:divination & lvl:2', hook: 'divination-slot', note: 'после прорицания 2 круга и выше ячейкой: вернуть потраченную ячейку ниже его круга, не выше 5' }] },
        {
            id: 'the-third-eye', n: 'Третий глаз', en: 'The Third Eye',
            acts: [{
                    id: 'the-third-eye', n: 'Третий глаз', cost: 'action', use: { n: 1, on: 'short' },
                    eff: { id: 'the-third-eye', dur: 'special', end: ['rest-short', 'rest-long', 'incapacitated'], ask: 'какое зрение?',
                        pick: [
                            { id: 'dark', n: 'Тёмное зрение 60 футов', mods: [{ k: 'sense.darkvision', v: 60 }] },
                            { id: 'ethereal', n: 'Видеть Эфирный план в 60 футах' },
                            { id: 'read', n: 'Читать любой язык' },
                            { id: 'unseen', n: 'Видеть невидимое в 10 футах' },
                        ],
                    },
                    note: 'одно на выбор: тёмное зрение 60 футов, эфирное зрение 60 футов, читать любой язык, видеть невидимое в 10 футах',
                }],
        },
        { id: 'greater-portent', n: 'Великое знамение', en: 'Greater Portent', note: 'знамений три' },
    ],
};
export const schoolOfEnchantment = {
    id: 'school-of-enchantment', n: 'Школа Очарования', en: 'School of Enchantment', book: 'phb', page: 117, cls: WIZARD,
    levels: { 2: ['enchantment-savant', 'hypnotic-gaze'], 6: ['instinctive-charm'], 10: ['split-enchantment'], 14: ['alter-memories'] },
    feats: [
        savant('enchantment', 'Знаток очарования', 'Enchantment Savant'),
        {
            id: 'hypnotic-gaze', n: 'Гипнотический взгляд', en: 'Hypnotic Gaze',
            acts: [{ id: 'hypnotic-gaze', n: 'Гипнотический взгляд', cost: 'action', range: 5, tgt: { n: 1 }, save: { ab: 'wis' }, cond: [{ id: 'charmed' }, { id: 'incapacitated' }], note: 'скорость цели 0; продлить — действием в следующий ход' }],
        },
        {
            id: 'instinctive-charm', n: 'Инстинктивное очарование', en: 'Instinctive Charm',
            acts: [{ id: 'instinctive-charm', n: 'Инстинктивное очарование', cost: 'reaction', when: 'attacked', range: 30, save: { ab: 'wis' }, tags: ['charmed'], note: 'до броска атаки; рядом должна быть другая цель в дальности атаки' }],
        },
        { id: 'split-enchantment', n: 'Усиленное очарование', en: 'Split Enchantment', note: 'заклинание очарования 1+ круга на одну цель — ещё одна цель' },
        {
            id: 'alter-memories', n: 'Ложные воспоминания', en: 'Alter Memories',
            acts: [{ id: 'alter-memories', n: 'Изменить память', cost: 'action', save: { ab: 'int' }, note: 'забывает часов: 1 + модификатор Харизмы (не меньше 1)' }],
        },
    ],
};
export const schoolOfEvocation = {
    id: 'school-of-evocation', n: 'Школа Воплощения', en: 'School of Evocation', book: 'phb', page: 117, srd: true, cls: WIZARD,
    levels: { 2: ['evocation-savant', 'sculpt-spells'], 6: ['potent-cantrip'], 10: ['empowered-evocation'], 14: ['overchannel'] },
    feats: [
        savant('evocation', 'Знаток воплощения', 'Evocation Savant'),
        {
            id: 'sculpt-spells', n: 'Построение заклинаний', en: 'Sculpt Spells',
            acts: [{ id: 'sculpt-spells', n: 'Построение заклинаний', cost: 'free', when: 'cast', if: 'school:evocation & has:save', alter: [{ k: 'protect', v: '1 + slot' }], note: 'только заклинание воплощения; выбранные не получают урона, даже где был бы половинный' }],
        },
        { id: 'potent-cantrip', n: 'Мощный заговор', en: 'Potent Cantrip', mods: [{ k: 'save.half.cantrip' }], note: 'успешный спасбросок от твоего заговора — половина урона, без других эффектов' },
        {
            id: 'empowered-evocation', n: 'Усиленное воплощение', en: 'Empowered Evocation',
            mods: [{ k: 'dmg.spell', v: 'mod.int', if: 'cls:wizard & school:evocation', once: 'cast' }],
        },
        {
            id: 'overchannel', n: 'Перегрузка', en: 'Overchannel',
            acts: [{ id: 'overchannel', n: 'Перегрузка', cost: 'free', when: 'cast', if: 'has:dmg & lvl:1 & !lvl:6 & cls:wizard', use: { n: 1, on: 'long' }, hook: 'overchannel', alter: [{ k: 'dmg.max', v: 1 }], note: 'заклинание волшебника 1–5 круга с уроном; второй и дальше раз до продолжительного отдыха — некротический урон себе' }],
        },
    ],
};
export const schoolOfIllusion = {
    id: 'school-of-illusion', n: 'Школа Иллюзии', en: 'School of Illusion', book: 'phb', page: 118, cls: WIZARD,
    levels: { 2: ['illusion-savant', 'improved-minor-illusion'], 6: ['malleable-illusions'], 10: ['illusory-self'], 14: ['illusory-reality'] },
    feats: [
        savant('illusion', 'Знаток иллюзии', 'Illusion Savant'),
        {
            id: 'improved-minor-illusion', n: 'Улучшенная малая иллюзия', en: 'Improved Minor Illusion',
            spells: [{ id: 'minor-illusion', how: 'known' }],
            note: 'если «Малая иллюзия» уже выучена — другой заговор волшебника; звук и образ сразу',
        },
        { id: 'malleable-illusions', n: 'Пластичные иллюзии', en: 'Malleable Illusions', acts: [{ id: 'malleable-illusions', n: 'Изменить иллюзию', cost: 'action', note: 'иллюзия длительностью от 1 минуты, которую видишь' }] },
        {
            id: 'illusory-self', n: 'Собственная иллюзорность', en: 'Illusory Self',
            acts: [{ id: 'illusory-self', n: 'Собственная иллюзорность', cost: 'reaction', when: 'attacked', use: { n: 1, on: 'short' }, note: 'атака промахивается' }],
        },
        { id: 'illusory-reality', n: 'Иллюзорная реальность', en: 'Illusory Reality', acts: [{ id: 'illusory-reality', n: 'Иллюзорная реальность', cost: 'bonus', note: 'предмет из иллюзии 1+ круга настоящий 1 минуту; не наносит урон' }] },
    ],
};
export const schoolOfNecromancy = {
    id: 'school-of-necromancy', n: 'Школа Некромантии', en: 'School of Necromancy', book: 'phb', page: 118, cls: WIZARD,
    levels: { 2: ['grim-harvest', 'necromancy-savant'], 6: ['undead-thralls'], 10: ['inured-to-undeath'], 14: ['command-undead'] },
    feats: [
        {
            id: 'grim-harvest', n: 'Мрачная жатва', en: 'Grim Harvest',
            acts: [{ id: 'grim-harvest', n: 'Мрачная жатва', cost: 'free', when: 'cast-dmg', if: 'lvl:1 & target:slain', use: { n: 1, on: 'each-turn' }, hook: 'grim-harvest', note: 'хиты: 2 × круг заклинания (некромантия — 3 × круг); раз в ход, когда заклинание 1+ круга убило существо; не конструкт и не нежить' }],
        },
        savant('necromancy', 'Знаток некромантии', 'Necromancy Savant'),
        {
            id: 'undead-thralls', n: 'Неживые рабы', en: 'Undead Thralls',
            spells: [{ id: 'animate-dead', how: 'book' }],
            note: '«Оживление мёртвых» поднимает ещё одного; нежить: хиты + уровень волшебника, урон оружием + бонус мастерства',
        },
        { id: 'inured-to-undeath', n: 'Единение с не-жизнью', en: 'Inured to Undeath', mods: [{ k: 'res.necro' }], note: 'максимум хитов нельзя уменьшить' },
        {
            id: 'command-undead', n: 'Управление нежитью', en: 'Command Undead',
            acts: [{ id: 'command-undead', n: 'Управление нежитью', cost: 'action', range: 60, tgt: { n: 1 }, save: { ab: 'cha' }, note: 'только нежить; успех — на неё больше нельзя' }],
        },
    ],
};
const STONE = [
    { id: 'stone-darkvision', n: 'Тёмное зрение', mods: [{ k: 'sense.darkvision', v: 60 }] },
    { id: 'stone-speed', n: 'Скорость', mods: [{ k: 'speed.walk.add', v: 10 }], note: 'только без перегруза' },
    { id: 'stone-con-save', n: 'Спасброски Телосложения', mods: [{ k: 'save.prof.con' }] },
    {
        id: 'stone-resistance', n: 'Сопротивление', mods: [{ k: 'res.$stone-dmg' }],
        choose: [{ id: 'stone-dmg', n: 'Вид урона', from: { dmg: ['acid', 'cold', 'fire', 'elec', 'snd'] } }],
    },
];
export const schoolOfTransmutation = {
    id: 'school-of-transmutation', n: 'Школа Преобразования', en: 'School of Transmutation', book: 'phb', page: 119, cls: WIZARD,
    levels: { 2: ['minor-alchemy', 'transmutation-savant'], 6: ['transmuters-stone'], 10: ['shapechanger'], 14: ['master-transmuter'] },
    feats: [
        {
            id: 'minor-alchemy', n: 'Малая алхимия', en: 'Minor Alchemy',
            acts: [{ id: 'minor-alchemy', n: 'Малая алхимия', cost: '10 min', note: '1 кубический фут за 10 минут; держится 1 час или до потери концентрации' }],
        },
        savant('transmutation', 'Знаток преобразования', 'Transmutation Savant'),
        {
            id: 'transmuters-stone', n: 'Камень преобразования', en: "Transmuter's Stone",
            choose: [{ id: 'transmuters-stone', n: 'Свойство камня', from: { opts: STONE }, swap: 'level' }],
            note: 'действует у того, у кого камень; сменить свойство можно после заклинания преобразования 1+ круга; в приложении оно меняется при повышении уровня',
        },
        {
            id: 'shapechanger', n: 'Перевёртыш', en: 'Shapechanger',
            spells: [{ id: 'polymorph', how: 'book' }, { id: 'polymorph', how: 'innate', cls: WIZARD, use: { n: 1, on: 'short' } }],
            note: 'без ячейки — только на себя и в зверя с показателем опасности не выше 1',
        },
        {
            id: 'master-transmuter', n: 'Гений преобразования', en: 'Master Transmuter',
            acts: [{ id: 'master-transmuter', n: 'Гений преобразования', cost: 'action', use: { n: 1, on: 'long' }, note: 'одно на выбор: предмет в другой (10 минут), снять проклятия, болезни, яды и вернуть все хиты, «Оживление», моложе на 3к10 лет' }],
        },
    ],
};
export const schoolsPhb = [schoolOfAbjuration, schoolOfConjuration, schoolOfDivination, schoolOfEnchantment, schoolOfEvocation, schoolOfIllusion, schoolOfNecromancy, schoolOfTransmutation];
