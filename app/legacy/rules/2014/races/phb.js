// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/races/phb.js
import { AB6, except, dark, resist, weapons, tools, skills, sp, once, d4, plus, anyLang, markSpells, noMat, saying, wings } from './parts.js';
const HUMANOID = { size: 'medium', type: 'humanoid' };
const feyAncestry = (p) => ({
    id: `${p}-fey-ancestry`, n: 'Наследие фей', en: 'Fey Ancestry', where: ['talk'],
    mods: [{ k: 'adv.save', if: 'vs:charmed' }, { k: 'immune.sleep-magic' }],
});
const GADGETS = [
    ['toy', 'заводная игрушка', 'зверёк, человечек или птица: в ваш ход проходит 5 футов в случайную сторону и издаёт звуки'],
    ['lighter', 'зажигалка', 'маленький огонёк: действием поджигает свечу, факел или костёр'],
    ['music', 'музыкальная шкатулка', 'играет одну мелодию негромко, пока открыта'],
];
const sunlight = (p) => ({
    id: `${p}-sunlight-sensitivity`, n: 'Чувствительность к солнцу', en: 'Sunlight Sensitivity',
    mods: [{ k: 'dis.attack', if: 'light:sun' }, { k: 'dis.skill-perception', if: 'light:sun & sense:sight' }],
});
const ELF_WEAPONS = ['longsword', 'shortsword', 'shortbow', 'longbow'];
const dwarfCommon = [
    dark('dwarf'),
    { id: 'dwarven-resilience', n: 'Дварфийская устойчивость', en: 'Dwarven Resilience', mods: [{ k: 'adv.save', if: 'vs:poison' }, { k: 'res.poi' }] },
    weapons('dwarven-combat-training', 'Дварфийская боевая тренировка', 'Dwarven Combat Training', ['battleaxe', 'handaxe', 'light-hammer', 'warhammer']),
    {
        id: 'dwarf-tool-proficiency', n: 'Владение инструментами', en: 'Tool Proficiency',
        choose: [{ id: 'dwarf-tool', n: 'Инструмент дварфа', from: { tools: ['smiths-tools', 'brewers-supplies', 'masons-tools'] } }],
    },
    {
        id: 'stonecunning', n: 'Знание камня', en: 'Stonecunning',
        mods: [{ k: 'skill.exp.history', if: 'target:stonework' }],
        note: 'проверка Интеллекта (История) о происхождении каменной работы: вы владеете навыком и берёте двойной бонус мастерства',
    },
];
export const dwarf = {
    id: 'dwarf', n: 'Дварф', en: 'Dwarf', book: 'phb', page: 18, srd: true, ...HUMANOID,
    speed: { walk: 25 }, asi: { con: 2 }, langs: ['common', 'dwarvish'],
    feats: [
        ...dwarfCommon,
        { id: 'dwarven-speed', n: 'Ношение тяжёлого доспеха не снижает скорость', en: 'Speed', mods: [{ k: 'armor.str.none' }], note: 'тяжёлый доспех не уменьшает скорость, даже при нехватке Силы' },
    ],
    subs: [
        {
            id: 'mountain', n: 'Горный дварф', en: 'Mountain Dwarf', book: 'phb', asi: { str: 2 },
            feats: [{ id: 'dwarven-armor-training', n: 'Владение доспехами дварфов', en: 'Dwarven Armor Training', mods: [{ k: 'prof.armor.light' }, { k: 'prof.armor.medium' }] }],
        },
        {
            id: 'hill', n: 'Холмовой дварф', en: 'Hill Dwarf', book: 'phb', srd: true, asi: { wis: 1 },
            feats: [{ id: 'dwarven-toughness', n: 'Дварфийская выдержка', en: 'Dwarven Toughness', mods: [{ k: 'hp.max', v: 'lvl' }] }],
        },
        {
            id: 'duergar', n: 'Дуэргар', en: 'Duergar', book: 'mtf', asi: { str: 1 }, langs: ['undercommon'],
            feats: [
                dark('duergar', 120),
                { id: 'duergar-resilience', n: 'Дуэргарская устойчивость', en: 'Duergar Resilience', mods: [{ k: 'adv.save', if: 'vs:illusion' }, { k: 'adv.save', if: 'vs:charmed' }, { k: 'adv.save', if: 'vs:paralyzed' }] },
                {
                    id: 'duergar-magic', n: 'Дуэргарская магия', en: 'Duergar Magic',
                    spells: [
                        saying(noMat({ ...once('enlarge-reduce', 'int', 3), self: true, way: 'enlarge' }), 'только на себя и только увеличить; не под прямым солнцем'),
                        saying(noMat({ ...once('invisibility', 'int', 5), self: true }), 'только на себя; не под прямым солнцем'),
                    ],
                    note: 'оба заклинания только на себя и без материальных компонентов, первое только увеличивает; нельзя накладывать, пока вы на прямом солнечном свету (сами заклинания от солнца не кончаются)',
                },
                sunlight('duergar'),
            ],
        },
        {
            id: 'mark-of-warding', n: 'Дварф с меткой опеки', en: 'Dwarf, Mark of Warding', book: 'erlw', asi: { int: 1 },
            feats: [
                d4('warding-intuition', 'Интуиция надзирателя', "Warder's Intuition", 'проверка Интеллекта (Анализ) или проверка воровскими инструментами', ['investigation'], 'воровскими инструментами'),
                {
                    id: 'wards-and-seals', n: 'Обереги и печати', en: 'Wards and Seals',
                    spells: [noMat(once('alarm', 'int', 1)), noMat(once('mage-armor', 'int', 1)), noMat(once('arcane-lock', 'int', 3))],
                    note: 'без материальных компонентов, в том числе ценных',
                },
                markSpells('mark-of-warding', 'опека', 'warding'),
            ],
        },
    ],
};
export const elf = {
    id: 'elf', n: 'Эльф', en: 'Elf', book: 'phb', page: 21, srd: true, ...HUMANOID,
    speed: { walk: 30 }, asi: { dex: 2 }, langs: ['common', 'elvish'],
    feats: [
        dark('elf'),
        skills('keen-senses', 'Обострённые чувства', 'Keen Senses', ['perception']),
        feyAncestry('elf'),
        { id: 'trance', n: 'Транс', en: 'Trance', mods: [{ k: 'rest.long.h', v: 4 }], note: 'продолжительный отдых занимает 4 часа вместо 8' },
    ],
    subs: [
        {
            id: 'high', n: 'Высший эльф', en: 'High Elf', book: 'phb', srd: true, asi: { int: 1 },
            feats: [
                weapons('elf-weapon-training', 'Владение эльфийским оружием', 'Elf Weapon Training', ELF_WEAPONS),
                {
                    id: 'high-elf-cantrip', n: 'Заговор', en: 'Cantrip',
                    choose: [{ id: 'high-elf-cantrip', n: 'Заговор волшебника (Интеллект)', ab: 'int', from: { spells: { lists: ['wizard'], lvl: [0] } } }],
                    note: 'заклинательная характеристика заговора — Интеллект',
                },
            ],
            choose: [anyLang('high-elf-language')],
        },
        {
            id: 'wood', n: 'Лесной эльф', en: 'Wood Elf', book: 'phb', asi: { wis: 1 }, speed: { walk: 35 },
            feats: [
                weapons('elf-weapon-training', 'Владение эльфийским оружием', 'Elf Weapon Training', ELF_WEAPONS),
                { id: 'mask-of-the-wild', n: 'Маскировка в дикой местности', en: 'Mask of the Wild', note: 'можно прятаться, когда вы лишь слегка заслонены листвой, дождём, снегопадом, туманом и прочими природными явлениями' },
            ],
        },
        {
            id: 'drow', n: 'Тёмный эльф (дроу)', en: 'Dark Elf (Drow)', book: 'phb', asi: { cha: 1 },
            feats: [
                dark('drow', 120),
                sunlight('drow'),
                { id: 'drow-magic', n: 'Магия дроу', en: 'Drow Magic', spells: [sp('dancing-lights', 'cha'), once('faerie-fire', 'cha', 3), once('darkness', 'cha', 5)] },
                weapons('drow-weapon-training', 'Владение оружием дроу', 'Drow Weapon Training', ['rapier', 'shortsword', 'hand-crossbow']),
            ],
        },
        {
            id: 'sea', n: 'Морской эльф', en: 'Sea Elf', book: 'mtf', asi: { con: 1 }, speed: { walk: 30, swim: 30 }, langs: ['aquan'],
            feats: [
                weapons('sea-elf-training', 'Боевая подготовка морских эльфов', 'Sea Elf Training', ['spear', 'trident', 'light-crossbow', 'net']),
                { id: 'child-of-the-sea', n: 'Дитя морей', en: 'Child of the Sea', mods: [{ k: 'breathe.water' }] },
                { id: 'friend-of-the-sea', n: 'Морские побратимы', en: 'Friend of the Sea', note: 'простыми звуками и жестами вы передаёте простые мысли любому зверю, у которого от природы есть скорость плавания' },
            ],
        },
        {
            id: 'shadar-kai', n: 'Шадар-кай', en: 'Shadar-kai', book: 'mtf', asi: { con: 1 },
            feats: [
                resist('necrotic-resistance', 'Некротическое сопротивление', 'Necrotic Resistance', 'necro'),
                {
                    id: 'blessing-of-the-raven-queen', n: 'Благословение Королевы воронов', en: 'Blessing of the Raven Queen',
                    acts: [{
                            id: 'blessing-of-the-raven-queen', cost: 'bonus', use: { n: 1, on: 'long' }, range: 30, tgt: { self: 'only' },
                            eff: { id: 'blessing-of-the-raven-queen', dur: '1 round', mods: [{ k: 'res.all', at: 3 }] },
                            note: 'телепортироваться в свободное место, которое вы видите; с 3 уровня до начала вашего следующего хода вы призрачны и сопротивляетесь всему урону',
                        }],
                },
            ],
        },
        {
            id: 'eladrin', n: 'Эладрин', en: 'Eladrin', book: 'mtf', asi: { cha: 1 },
            feats: [
                {
                    id: 'fey-step', n: 'Фейский шаг', en: 'Fey Step',
                    acts: [{ id: 'fey-step', cost: 'bonus', use: { n: 1, on: ['short', 'long'] }, range: 30, tgt: { self: 'only' }, note: 'телепортироваться в свободное место, которое вы видите; с 3 уровня добавляется действие времени года' }],
                },
            ],
            choose: [{
                    id: 'eladrin-season', n: 'Время года эладрина', swap: 'long',
                    from: {
                        opts: [
                            {
                                id: 'autumn', n: 'Осень', en: 'Autumn', note: 'с 3 уровня сразу после Фейского шага до двух существ, которых вы видите в 10 футах, делают спасбросок Мудрости: провал — очарованы вами на 1 минуту или пока вы или ваши спутники не нанесёте им урон',
                                acts: [{ id: 'fey-step-autumn', n: 'Фейский шаг: осень', cost: 'free', if: 'did:fey-step', at: 3, range: 10, save: { ab: 'wis', dc: '8 + pb + mod.cha' }, cond: [{ id: 'charmed', dur: '1 min' }], note: 'сразу после Фейского шага, до двух видимых существ' }],
                            },
                            {
                                id: 'winter', n: 'Зима', en: 'Winter', note: 'с 3 уровня с Фейским шагом одно видимое существо, которое было в 5 футах от вас до перемещения, делает спасбросок Мудрости: провал — испугано вами до конца вашего следующего хода',
                                acts: [{ id: 'fey-step-winter', n: 'Фейский шаг: зима', cost: 'free', if: 'did:fey-step', at: 3, range: 5, save: { ab: 'wis', dc: '8 + pb + mod.cha' }, cond: [{ id: 'frightened', dur: 'next-turn-end' }], note: 'вместе с Фейским шагом, одно существо в 5 футах от места, откуда вы ушли' }],
                            },
                            { id: 'spring', n: 'Весна', en: 'Spring', note: 'с 3 уровня Фейским шагом можно коснуться одного согласного существа в 5 футах: тогда перемещается оно вместо вас, в свободное место в 30 футах, которое вы видите' },
                            {
                                id: 'summer', n: 'Лето', en: 'Summer', note: 'с 3 уровня сразу после Фейского шага выбранные вами существа, которых вы видите в 5 футах, получают урон огнём, равный модификатору Харизмы (минимум 1)',
                                acts: [{ id: 'fey-step-summer', n: 'Фейский шаг: лето', cost: 'free', if: 'did:fey-step', at: 3, range: 5, dmg: [{ d: 'max(1, mod.cha)', t: 'fire' }], note: 'сразу после Фейского шага, выбранные вами существа в 5 футах' }],
                            },
                        ],
                    },
                }],
        },
        {
            id: 'mark-of-shadow', n: 'Эльф с меткой тени', en: 'Elf, Mark of Shadow', book: 'erlw', asi: { cha: 1 },
            feats: [
                d4('cunning-intuition', 'Интуиция лукавого', 'Cunning Intuition', 'проверка Харизмы (Выступление) или Ловкости (Скрытность)', ['performance', 'stealth']),
                { id: 'shape-shadows', n: 'Очертания теней', en: 'Shape Shadows', spells: [sp('minor-illusion', 'cha'), once('invisibility', 'cha', 3)] },
                markSpells('mark-of-shadow', 'тень', 'shadow'),
            ],
        },
        {
            id: 'pallid', n: 'Бледный эльф', en: 'Pallid Elf', book: 'egw', asi: { wis: 1 },
            feats: [
                { id: 'incisive-sense', n: 'Острый ум', en: 'Incisive Sense', mods: [{ k: 'adv.skill-investigation' }, { k: 'adv.skill-insight' }] },
                { id: 'blessing-of-the-moonweaver', n: 'Благословение Лунного ткача', en: 'Blessing of the Moonweaver', spells: [noMat(sp('light', 'wis')), noMat(once('sleep', 'wis', 3)), saying(noMat({ ...once('invisibility', 'wis', 5), self: true }), 'только на себя')], note: 'заклинания без материальных компонентов; невидимость только на себя' },
            ],
        },
        {
            id: 'avariel', n: 'Авариэль', en: 'Avariel', archive: 'черновик Unearthed Arcana (2017), в официальные книги не вошёл', asi: {}, langs: ['auran'],
            feats: [wings('flight', 30)],
        },
        {
            id: 'grugach', n: 'Гругач', en: 'Grugach', archive: 'черновик Unearthed Arcana (2017), в официальные книги не вошёл', asi: { str: 1 }, langs: ['sylvan'], langsNot: ['common'],
            feats: [
                weapons('grugach-weapon-training', 'Боевая подготовка гругачей', 'Grugach Weapon Training', ['spear', 'shortbow', 'longbow', 'net']),
                { id: 'grugach-cantrip', n: 'Заговор', en: 'Cantrip', note: 'заговор друида, заклинательная характеристика Мудрость', choose: [{ id: 'grugach-cantrip', n: 'Заговор друида (Мудрость)', ab: 'wis', from: { spells: { lists: ['druid'], lvl: [0] } } }] },
            ],
            note: 'не знает Общий: вместо него Сильван',
        },
    ],
};
export const halfling = {
    id: 'halfling', n: 'Полурослик', en: 'Halfling', book: 'phb', page: 26, srd: true, size: 'small', type: 'humanoid',
    speed: { walk: 25 }, asi: { dex: 2 }, langs: ['common', 'halfling'],
    feats: [
        { id: 'halfling-lucky', n: 'Везучий', en: 'Lucky', mods: [{ k: 'd20.reroll1' }] },
        { id: 'halfling-brave', n: 'Храбрый', en: 'Brave', mods: [{ k: 'adv.save', if: 'vs:frightened' }] },
        { id: 'halfling-nimbleness', n: 'Проворство полуросликов', en: 'Halfling Nimbleness', note: 'можно проходить сквозь пространство существ крупнее вас' },
    ],
    subs: [
        {
            id: 'lightfoot', n: 'Легконогий полурослик', en: 'Lightfoot', book: 'phb', srd: true, asi: { cha: 1 },
            feats: [{ id: 'naturally-stealthy', n: 'Естественная скрытность', en: 'Naturally Stealthy', note: 'можно прятаться, когда вы заслонены лишь существом хотя бы на размер больше вас' }],
        },
        {
            id: 'stout', n: 'Коренастый полурослик', en: 'Stout', book: 'phb', asi: { con: 1 },
            feats: [{ id: 'stout-resilience', n: 'Устойчивость коренастых', en: 'Stout Resilience', mods: [{ k: 'adv.save', if: 'vs:poison' }, { k: 'res.poi' }] }],
        },
        {
            id: 'ghostwise', n: 'Призрачный полурослик', en: 'Ghostwise', book: 'scag', asi: { wis: 1 },
            feats: [{ id: 'silent-speech', where: ['talk'], n: 'Бесшумная речь', en: 'Silent Speech', note: 'телепатия на 30 футов с существом, с которым у вас общий язык' }],
        },
        {
            id: 'lotusden', n: 'Лотосденский полурослик', en: 'Lotusden', book: 'egw', asi: { wis: 1 },
            feats: [
                { id: 'child-of-the-wood', n: 'Дитя леса', en: 'Child of the Wood', spells: [sp('druidcraft', 'wis'), once('entangle', 'wis', 3), noMat(once('spike-growth', 'wis', 5))], note: 'без материальных компонентов' },
                { id: 'timberwalk', n: 'Блуждание по лесу', en: 'Timberwalk', note: 'проверки, чтобы выследить вас, с помехой; труднопроходимая местность из немагических растений и подлеска не замедляет вас' },
            ],
        },
        {
            id: 'mark-of-healing', n: 'Полурослик с меткой исцеления', en: 'Halfling, Mark of Healing', book: 'erlw', asi: { wis: 1 },
            feats: [
                d4('medical-intuition', 'Врачебная интуиция', 'Medical Intuition', 'проверка Мудрости (Медицина) или проверка набором травника', ['medicine'], 'набором травника'),
                { id: 'healing-touch', n: 'Исцеляющее прикосновение', en: 'Healing Touch', spells: [once('cure-wounds', 'wis', 1), once('lesser-restoration', 'wis', 3)] },
                markSpells('mark-of-healing', 'исцеление', 'healing'),
            ],
        },
        {
            id: 'mark-of-hospitality', n: 'Полурослик с меткой гостеприимства', en: 'Halfling, Mark of Hospitality', book: 'erlw', asi: { cha: 1 },
            feats: [
                d4('ever-hospitable', 'Всегда гостеприимен', 'Ever Hospitable', 'проверка Харизмы (Убеждение) или проверка инструментами пивовара или повара', ['persuasion'], 'инструментами пивовара или повара'),
                { id: 'innkeepers-magic', n: 'Магия трактирщика', en: "Innkeeper's Magic", spells: [sp('prestidigitation', 'cha'), once('purify-food-and-drink', 'cha', 1), once('unseen-servant', 'cha', 1)] },
                markSpells('mark-of-hospitality', 'гостеприимство', 'hospitality'),
            ],
        },
    ],
};
export const human = {
    id: 'human', n: 'Человек', en: 'Human', book: 'phb', page: 29, srd: true, ...HUMANOID,
    speed: { walk: 30 }, asi: { str: 1, dex: 1, con: 1, int: 1, wis: 1, cha: 1 }, langs: ['common'],
    choose: [anyLang('human-language')],
};
const humanMark = (id, n, en, asi, feats, extra = {}) => ({
    id: `human-${id}`, n: `Человек с меткой ${n}`, en: `Human, Mark of ${en}`, book: 'erlw', ...HUMANOID,
    speed: { walk: 30 }, asi, langs: ['common'], feats, ...extra,
});
export const humanVariants = [
    {
        id: 'human-variant', n: 'Человек (вариант)', en: 'Variant Human', book: 'phb', page: 31, srd: false, ...HUMANOID,
        speed: { walk: 30 }, langs: ['common'],
        feats: [
            plus('variant-human-asi', 2),
        ],
        choose: [
            { id: 'variant-human-feat', n: 'Черта', from: { feats: 'any' } },
            { id: 'variant-human-skill', n: 'Навык', from: { skills: 'any' }, count: 1 },
            anyLang('variant-human-language'),
        ],
        note: 'вариант из «Книги игрока»: владение навыком и чертой вместо +1 ко всем характеристикам',
    },
    humanMark('mark-finding', 'поиска', 'Finding', { wis: 2, con: 1 }, [
        dark('mark-finding'),
        d4('hunters-intuition', 'Интуиция охотника', "Hunter's Intuition", 'проверка Мудрости (Восприятие или Выживание)', ['perception', 'survival']),
        { id: 'finders-magic', n: 'Магия искателя', en: "Finder's Magic", spells: [once('hunters-mark', 'wis', 1), once('locate-object', 'wis', 3)] },
        markSpells('mark-finding', 'поиск', 'finding'),
    ], { langs: ['common', 'goblin'] }),
    humanMark('mark-handling', 'ухода', 'Handling', { wis: 2 }, [
        plus('mark-handling-asi', 1, except('wis')),
        d4('wild-intuition', 'Дикая интуиция', 'Wild Intuition', 'проверка Мудрости (Уход за животными) или Интеллекта (Природа)', ['animals', 'nature']),
        {
            id: 'primal-connection', n: 'Первобытная связь', en: 'Primal Connection',
            spells: [sp('animal-friendship', 'wis', { at: 1, use: 'short' }), sp('speak-with-animals', 'wis', { at: 1, use: 'short' })].map((g) => saying(noMat(g), 'с 3 уровня и на чудовищ с Интеллектом 3 и ниже')),
            note: 'без материальных компонентов; с 3 уровня заклинания действуют и на зверей, и на монстров с Интеллектом 3 и ниже; возвращаются после короткого или продолжительного отдыха',
        },
        markSpells('mark-handling', 'уход', 'handling'),
    ], { choose: [anyLang('human-mark-handling-language')] }),
    humanMark('mark-making', 'создания', 'Making', { int: 2 }, [
        plus('mark-making-asi', 1, except('int')),
        d4('artisans-intuition', 'Интуиция ремесленника', "Artisan's Intuition", 'проверка Интеллекта (Магия) или проверка ремесленными инструментами', ['arcana'], 'ремесленными инструментами'),
        { id: 'spellsmith', n: 'Кузнечная магия', en: 'Spellsmith', spells: [sp('mending', 'int'), { ...once('magic-weapon', 'int', 1), alter: [{ k: 'no-conc', v: '1 h' }] }], note: 'Магическое оружие так длится 1 час и не требует концентрации' },
        {
            id: 'makers-gift', n: 'Дар творца', en: "Maker's Gift",
            choose: [{ id: 'mark-making-tool', n: 'Ремесленный инструмент', from: { tools: 'artisan' } }],
        },
        markSpells('mark-making', 'создание', 'making'),
    ], { choose: [anyLang('human-mark-making-language')] }),
    humanMark('mark-passage', 'прохода', 'Passage', { dex: 2 }, [
        plus('mark-passage-asi', 1, except('dex')),
        d4('intuitive-motion', 'Интуитивное движение', 'Intuitive Motion', 'проверка Ловкости (Акробатика) или проверка при управлении наземным транспортом', ['acrobatics'], 'при управлении наземным транспортом'),
        { id: 'magical-passage', n: 'Магический проход', en: 'Magical Passage', spells: [once('misty-step', 'dex', 1)] },
        markSpells('mark-passage', 'проход', 'passage'),
    ], { speed: { walk: 35 }, choose: [anyLang('human-mark-passage-language')] }),
    humanMark('mark-sentinel', 'стража', 'Sentinel', { con: 2, wis: 1 }, [
        d4('guardians-intuition', 'Интуиция стража', "Sentinel's Intuition", 'проверка Мудрости (Проницательность или Восприятие)', ['insight', 'perception']),
        { id: 'guardians-shield', n: 'Щит стража', en: "Guardian's Shield", spells: [once('shield', 'wis', 1)] },
        {
            id: 'vigilant-guardian', n: 'Бдительный страж', en: 'Vigilant Guardian',
            acts: [{ id: 'vigilant-guardian', cost: 'reaction', when: 'ally-hit', range: 5, use: { n: 1, on: 'long' }, note: 'поменяться местами с существом, по которому попали, и принять удар на себя' }],
        },
        markSpells('mark-sentinel', 'страж', 'sentinel'),
    ], { choose: [anyLang('human-mark-sentinel-language')] }),
];
export const ANCESTRY = [
    ['black', 'Чёрный', 'Black', 'acid', 'line', 'dex'], ['blue', 'Синий', 'Blue', 'elec', 'line', 'dex'], ['brass', 'Латунный', 'Brass', 'fire', 'line', 'dex'],
    ['bronze', 'Бронзовый', 'Bronze', 'elec', 'line', 'dex'], ['copper', 'Медный', 'Copper', 'acid', 'line', 'dex'], ['gold', 'Золотой', 'Gold', 'fire', 'cone', 'dex'],
    ['green', 'Зелёный', 'Green', 'poi', 'cone', 'con'], ['red', 'Красный', 'Red', 'fire', 'cone', 'dex'], ['silver', 'Серебряный', 'Silver', 'cold', 'cone', 'con'],
    ['white', 'Белый', 'White', 'cold', 'cone', 'con'],
];
export const dragonborn = {
    id: 'dragonborn', n: 'Драконорождённый', en: 'Dragonborn', book: 'phb', page: 32, srd: true, ...HUMANOID,
    speed: { walk: 30 }, asi: { str: 2, cha: 1 }, langs: ['common', 'draconic'],
    choose: [{
            id: 'dragon-ancestry', n: 'Наследие драконов',
            from: {
                opts: ANCESTRY.map(([id, n, en, dmg, shape, save]) => ({
                    id, n, en: `${en} Dragon`,
                    data: { dmg, save, area: shape === 'line' ? { shape: 'line', size: 30, w: 5 } : { shape: 'cone', size: 15 } },
                })),
            },
        }],
    feats: [
        {
            id: 'breath-weapon', n: 'Оружие дыхания', en: 'Breath Weapon',
            acts: [{
                    id: 'breath-weapon', cost: 'action', use: { n: 1, on: ['short', 'long'] }, range: 'self', area: '$dragon-ancestry.area',
                    save: { ab: '$dragon-ancestry.save', dc: '8 + mod.con + pb', half: true },
                    dmg: [{ d: '(step(lvl, 1:2, 6:3, 11:4, 16:5))d6', t: '$dragon-ancestry.dmg' }],
                }],
        },
        { id: 'draconic-resistance', n: 'Сопротивление урону', en: 'Damage Resistance', mods: [{ k: 'res.$dragon-ancestry.dmg' }] },
    ],
};
export const gnome = {
    id: 'gnome', n: 'Гном', en: 'Gnome', book: 'phb', page: 35, srd: true, size: 'small', type: 'humanoid',
    speed: { walk: 25 }, asi: { int: 2 }, langs: ['common', 'gnomish'],
    feats: [
        dark('gnome'),
        { id: 'gnome-cunning', n: 'Гномья хитрость', en: 'Gnome Cunning', mods: ['int', 'wis', 'cha'].map((a) => ({ k: `adv.save-${a}`, if: 'vs:magic' })) },
    ],
    subs: [
        {
            id: 'forest', n: 'Лесной гном', en: 'Forest Gnome', book: 'phb', asi: { dex: 1 },
            feats: [
                { id: 'natural-illusionist', n: 'Прирождённый иллюзионист', en: 'Natural Illusionist', spells: [sp('minor-illusion', 'int')] },
                { id: 'speak-with-small-beasts', n: 'Разговор с мелкими зверями', en: 'Speak with Small Beasts', note: 'простыми звуками и жестами вы передаёте простые мысли Маленьким и меньшим зверям' },
            ],
        },
        {
            id: 'rock', n: 'Скальный гном', en: 'Rock Gnome', book: 'phb', srd: true, asi: { con: 1 },
            feats: [
                { id: 'artificers-lore', n: 'Ремесленные знания', en: "Artificer's Lore", mods: [{ k: 'skill.exp.history', if: 'target:magic' }], note: 'проверка Интеллекта (История) о магических, алхимических или технических предметах: двойной бонус мастерства' },
                {
                    ...tools('tinker', 'Жестянщик', 'Tinker', ['tinkers-tools']),
                    acts: GADGETS.map(([id, n, what]) => ({
                        id: `tinker-${id}`, n: `Жестянщик: ${n}`, cost: '1 h', pay: [{ gp: 10 }], tgt: { self: 'only' },
                        eff: { id: `tinker-${id}`, dur: '24 h', tags: ['gadget'], cap: { tag: 'gadget', n: 3 } },
                        note: `${what}; 10 зм материалов из кошелька; Крошечное устройство, КД 5 и 1 хит, работает 24 часа (час починки продлевает); разобрать — действием, материалы вернутся`,
                    })),
                    note: 'за 1 час и 10 зм собирает Крошечное устройство (КД 5, 1 хит) на 24 часа: заводная игрушка, зажигалка или музыкальная шкатулка; одновременно не больше трёх',
                },
            ],
        },
        {
            id: 'mark-of-scribing', n: 'Гном с меткой письма', en: 'Gnome, Mark of Scribing', book: 'erlw', asi: { cha: 1 },
            feats: [
                d4('gifted-scribe', 'Талант писаря', 'Gifted Scribe', 'проверка Интеллекта (История) или проверка каллиграфическими принадлежностями', ['history'], 'каллиграфическими принадлежностями'),
                {
                    id: 'scribes-insight', n: 'Проницательность писца', en: "Scribe's Insight",
                    spells: [sp('message', 'int'), sp('comprehend-languages', 'int', { at: 1, use: 'short' }), once('magic-mouth', 'int', 3)],
                    note: 'Понимание языков возвращается после короткого или продолжительного отдыха, Волшебные уста после продолжительного',
                },
                markSpells('mark-of-scribing', 'письмо', 'scribing'),
            ],
        },
        {
            id: 'lorgalan', n: 'Лоргалан', en: 'Lorgalan', archive: 'Chronicles of Eberron: издание DMs Guild, не книга Wizards', asi: {}, langs: ['primordial'],
            feats: [{ id: 'song-of-the-elements', n: 'Песня стихий', en: 'Song of the Elements', spells: [sp('druidcraft', 'cha')] }],
            note: 'гном-лоргалан Эберрона, неофициальная книга; заменяет «Прирождённого иллюзиониста» или «Ремесленные знания»',
        },
    ],
};
export const halfElf = {
    id: 'half-elf', n: 'Полуэльф', en: 'Half-Elf', book: 'phb', page: 38, srd: true, ...HUMANOID,
    speed: { walk: 30 }, asi: { cha: 2 }, langs: ['common', 'elvish'],
    feats: [
        dark('half-elf'),
        feyAncestry('half-elf'),
        plus('half-elf-asi', 2, except('cha')),
    ],
    choose: [
        anyLang('half-elf-language'),
        {
            id: 'half-elf-heritage', n: 'Наследие',
            from: {
                opts: [
                    { id: 'skill-versatility', n: 'Универсальность навыков', en: 'Skill Versatility', choose: [{ id: 'half-elf-skills', n: 'Два навыка на выбор', from: { skills: 'any' }, count: 2 }] },
                    { id: 'elf-weapon-training', n: 'Наследие высших и лесных эльфов: оружие', en: 'Elf Weapon Training', book: 'scag', mods: ELF_WEAPONS.map((w) => ({ k: `prof.weapon.${w}` })) },
                    { id: 'half-elf-fleet-of-foot', n: 'Наследие лесных эльфов: быстрые ноги', en: 'Fleet of Foot', book: 'scag', mods: [{ k: 'speed.walk', v: 35 }] },
                    { id: 'half-elf-mask-of-the-wild', n: 'Наследие лесных эльфов: маскировка в дикой местности', en: 'Mask of the Wild', book: 'scag', note: 'можно прятаться, когда вы лишь слегка заслонены природными явлениями' },
                    {
                        id: 'half-elf-high-cantrip', n: 'Наследие высших эльфов: заговор', en: 'Cantrip', book: 'scag',
                        choose: [{ id: 'half-elf-high-cantrip', n: 'Заговор волшебника (Интеллект)', ab: 'int', from: { spells: { lists: ['wizard'], lvl: [0] } } }],
                    },
                    { id: 'half-elf-drow-magic', n: 'Наследие дроу: магия', en: 'Drow Magic', book: 'scag', spells: [sp('dancing-lights', 'cha'), once('faerie-fire', 'cha', 3), once('darkness', 'cha', 5)] },
                    { id: 'half-elf-swim', n: 'Наследие морских эльфов: плавание', en: 'Swim', book: 'scag', mods: [{ k: 'speed.swim', v: 30 }] },
                ],
            },
        },
    ],
};
export const halfElfMarks = [
    {
        id: 'half-elf-mark-detection', n: 'Полуэльф с меткой обнаружения', en: 'Half-Elf, Mark of Detection', book: 'erlw', ...HUMANOID,
        speed: { walk: 30 }, asi: { wis: 2 }, langs: ['common', 'elvish'],
        feats: [
            dark('mark-detection'), feyAncestry('mark-detection'), plus('mark-detection-asi', 1, except('wis')),
            d4('deductive-intuition', 'Дедуктивная интуиция', 'Deductive Intuition', 'проверка Интеллекта (Анализ) или Мудрости (Проницательность)', ['investigation', 'insight']),
            {
                id: 'magical-detection', n: 'Магическое обнаружение', en: 'Magical Detection',
                spells: [once('detect-magic', 'wis', 1), once('detect-poison-and-disease', 'wis', 1), once('see-invisibility', 'wis', 3)].map(noMat),
                note: 'без материальных компонентов',
            },
            markSpells('mark-detection', 'обнаружение', 'detection'),
        ],
        choose: [anyLang('half-elf-mark-detection-language')],
    },
    {
        id: 'half-elf-mark-storm', n: 'Полуэльф с меткой бури', en: 'Half-Elf, Mark of Storm', book: 'erlw', ...HUMANOID,
        speed: { walk: 30 }, asi: { cha: 2, dex: 1 }, langs: ['common', 'elvish'],
        feats: [
            dark('mark-storm'), feyAncestry('mark-storm'),
            d4('windwrights-intuition', 'Интуиция ветродела', "Windwright's Intuition", 'проверка Ловкости (Акробатика) или проверка инструментами навигатора', ['acrobatics'], 'инструментами навигатора'),
            resist('storms-boon', 'Благословение бури', "Storm's Boon", 'elec'),
            { id: 'headwinds', n: 'Встречные ветра', en: 'Headwinds', spells: [sp('gust', 'cha'), once('gust-of-wind', 'cha', 3)] },
            markSpells('mark-storm', 'буря', 'storm'),
        ],
        choose: [anyLang('half-elf-mark-storm-language')],
    },
];
export const halfOrc = {
    id: 'half-orc', n: 'Полуорк', en: 'Half-Orc', book: 'phb', page: 40, srd: true, ...HUMANOID,
    speed: { walk: 30 }, asi: { str: 2, con: 1 }, langs: ['common', 'orc'],
    feats: [
        dark('half-orc'),
        skills('menacing', 'Угрожающий вид', 'Menacing', ['intimidation']),
        { id: 'relentless-endurance', n: 'Непоколебимая стойкость', en: 'Relentless Endurance', acts: [{ id: 'relentless-endurance', cost: 'auto', when: 'zero', use: { n: 1, on: 'long' }, hook: 'relentless' }] },
        { id: 'savage-attacks', n: 'Свирепые атаки', en: 'Savage Attacks', mods: [{ k: 'crit.dice', v: 1, if: 'atk:melee & atk:weapon' }] },
    ],
};
export const halfOrcMark = {
    id: 'half-orc-mark-finding', n: 'Полуорк с меткой поиска', en: 'Half-Orc, Mark of Finding', book: 'erlw', ...HUMANOID,
    speed: { walk: 30 }, asi: { wis: 2, con: 1 }, langs: ['common', 'goblin'],
    feats: [
        dark('mark-finding-orc'),
        d4('hunters-intuition', 'Интуиция охотника', "Hunter's Intuition", 'проверка Мудрости (Восприятие или Выживание)', ['perception', 'survival']),
        { id: 'finders-magic', n: 'Магия искателя', en: "Finder's Magic", spells: [once('hunters-mark', 'wis', 1), once('locate-object', 'wis', 3)] },
        markSpells('mark-finding', 'поиск', 'finding'),
    ],
};
const INFERNAL = [
    ['asmodeus', 'Асмодей', 'Asmodeus', { int: 1 }, 'thaumaturgy', [['hellish-rebuke', 3, 2], ['darkness', 5]]],
    ['baalzebul', 'Вельзевул', 'Baalzebul', { int: 1 }, 'thaumaturgy', [['ray-of-sickness', 3, 2], ['crown-of-madness', 5]]],
    ['dispater', 'Диспатер', 'Dispater', { dex: 1 }, 'thaumaturgy', [['disguise-self', 3], ['detect-thoughts', 5]]],
    ['fierna', 'Фьёрна', 'Fierna', { wis: 1 }, 'friends', [['charm-person', 3, 2], ['suggestion', 5]]],
    ['glasya', 'Гласия', 'Glasya', { dex: 1 }, 'minor-illusion', [['disguise-self', 3], ['invisibility', 5]]],
    ['levistus', 'Левистус', 'Levistus', { con: 1 }, 'ray-of-frost', [['armor-of-agathys', 3, 2], ['darkness', 5]]],
    ['mammon', 'Маммон', 'Mammon', { int: 1 }, 'mage-hand', [['tensers-floating-disk', 3, undefined, 'short'], ['arcane-lock', 5]], 'Волшебный замок без материального компонента; Парящий диск возвращается и после короткого отдыха'],
    ['mephistopheles', 'Мефистофель', 'Mephistopheles', { int: 1 }, 'mage-hand', [['burning-hands', 3, 2], ['flame-blade', 5]]],
    ['zariel', 'Зариэль', 'Zariel', { str: 1 }, 'thaumaturgy', [['searing-smite', 3, 2], ['branding-smite', 5]]],
];
const SCAG_LEGACY = [
    { id: 'devils-tongue', n: 'Дьявольский язык', en: "Devil's Tongue", spells: [sp('vicious-mockery', 'cha'), once('charm-person', 'cha', 3, 2), once('enthrall', 'cha', 5)] },
    { id: 'hellfire', n: 'Адское пламя', en: 'Hellfire', spells: [sp('thaumaturgy', 'cha'), once('burning-hands', 'cha', 3, 2), once('darkness', 'cha', 5)] },
    { id: 'winged', n: 'Крылатый', en: 'Winged', mods: [{ k: 'speed.fly', v: 30, if: '!armor:heavy' }] },
];
export const tiefling = {
    id: 'tiefling', n: 'Тифлинг', en: 'Tiefling', book: 'phb', page: 42, srd: true, ...HUMANOID,
    speed: { walk: 30 }, langs: ['common', 'infernal'],
    feats: [dark('tiefling'), resist('hellish-resistance', 'Адское сопротивление', 'Hellish Resistance', 'fire')],
    subs: [
        {
            id: 'standard', n: 'Тифлинг (Книга игрока)', en: 'Tiefling', book: 'phb', srd: true, asi: { cha: 2, int: 1 },
            feats: [{ id: 'infernal-legacy', n: 'Дьявольское наследие', en: 'Infernal Legacy', where: ['talk'], spells: [sp('thaumaturgy', 'cha'), once('hellish-rebuke', 'cha', 3, 2), once('darkness', 'cha', 5)] }],
        },
        {
            id: 'feral', n: 'Звероподобный тифлинг', en: 'Feral Tiefling', book: 'scag', asi: { dex: 2, int: 1 },
            choose: [{
                    id: 'feral-legacy', n: 'Наследие звероподобного тифлинга',
                    from: {
                        opts: [
                            ...SCAG_LEGACY.slice(0, 2),
                            { id: 'infernal-legacy', n: 'Дьявольское наследие', en: 'Infernal Legacy', spells: [sp('thaumaturgy', 'cha'), once('hellish-rebuke', 'cha', 3, 2), once('darkness', 'cha', 5)] },
                            SCAG_LEGACY[2],
                        ],
                    },
                }],
            note: 'Дьявольское наследие или одно из трёх вместо него; внешний вид выбирается игроком',
        },
        ...SCAG_LEGACY.map((x) => ({
            id: x.id, n: `Тифлинг: ${x.n}`, en: `Tiefling (${x.en})`, book: 'scag', asi: { cha: 2, int: 1 },
            feats: [x],
            note: 'вместо Дьявольского наследия «Книги игрока»; внешний вид выбирается игроком',
        })),
        ...INFERNAL.map(([id, n, en, plusAb, cantrip, spells, note]) => ({
            id, n: `Тифлинг: ${n}`, en: `Tiefling (${en})`, book: 'mtf', asi: { cha: 2, ...plusAb },
            feats: [{
                    id: `legacy-${id}`, n: 'Наследие', en: 'Legacy',
                    spells: [sp(cantrip, 'cha'), ...spells.map(([s, at, slot, use = 'long']) => (s === 'arcane-lock' ? noMat : (g) => g)(sp(s, 'cha', { at, slot, use })))],
                    ...(note ? { note } : {}),
                }],
        })),
    ],
};
export const deepGnome = {
    id: 'deep-gnome', n: 'Глубинный гном', en: 'Deep Gnome (Svirfneblin)', book: 'pota', size: 'small', type: 'humanoid',
    speed: { walk: 25 }, asi: { int: 2, dex: 1 }, langs: ['common', 'gnomish', 'undercommon'],
    feats: [
        dark('deep-gnome', 120),
        { id: 'deep-gnome-cunning', n: 'Гномья хитрость', en: 'Gnome Cunning', mods: ['int', 'wis', 'cha'].map((a) => ({ k: `adv.save-${a}`, if: 'vs:magic' })) },
        { id: 'stone-camouflage', n: 'Каменный камуфляж', en: 'Stone Camouflage', mods: [{ k: 'adv.skill-stealth', if: 'terrain:rocky' }] },
    ],
};
export const phb = [dwarf, elf, halfling, human, ...humanVariants, dragonborn, gnome, deepGnome, halfElf, ...halfElfMarks, halfOrc, halfOrcMark, tiefling];
