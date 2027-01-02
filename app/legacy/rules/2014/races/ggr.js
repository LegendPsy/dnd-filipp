// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/races/ggr.js
import { dark, resist, skills, sp, once, noMat, plus, anyLang, except, toolDie, wings } from './parts.js';
const M = { size: 'medium', type: 'humanoid' };
export const aarakocra = {
    id: 'aarakocra', n: 'Ааракокра', en: 'Aarakocra', book: 'eepc', ...M,
    speed: { walk: 25 }, asi: { dex: 2, wis: 1 }, langs: ['common', 'auran', 'aarakocra'],
    feats: [
        wings('flight', 50),
        { id: 'talons', n: 'Когти', en: 'Talons', mods: [{ k: 'unarmed.die', v: 4 }, { k: 'unarmed.type.slash' }], note: 'безоружный удар когтями: рубящий урон 1к4 + мод. Силы' },
    ],
};
export const genasi = {
    id: 'genasi', n: 'Дженази', en: 'Genasi', book: 'eepc', ...M,
    speed: { walk: 30 }, asi: { con: 2 }, langs: ['common', 'primordial'],
    subs: [
        {
            id: 'air', n: 'Дженази воздуха', en: 'Air Genasi', asi: { dex: 1 },
            feats: [
                { id: 'unending-breath', n: 'Бесконечное дыхание', en: 'Unending Breath', note: 'пока вы дееспособны, можете не дышать сколько угодно' },
                { id: 'mingle-with-the-wind', n: 'Общение с ветром', en: 'Mingle with the Wind', spells: [noMat(once('levitate', 'con', 1))], note: 'без материальных компонентов' },
            ],
        },
        {
            id: 'earth', n: 'Дженази земли', en: 'Earth Genasi', asi: { str: 1 },
            feats: [
                { id: 'earth-walk', n: 'Хождение по земле', en: 'Earth Walk', note: 'труднопроходимая местность из земли или камня не замедляет вас' },
                { id: 'merge-with-stone', n: 'Слияние с камнем', en: 'Merge with Stone', spells: [noMat(once('pass-without-trace', 'con', 1))], note: 'без материальных компонентов' },
            ],
        },
        {
            id: 'fire', n: 'Дженази огня', en: 'Fire Genasi', asi: { int: 1 },
            feats: [
                dark('fire-genasi'),
                resist('fire-resistance', 'Сопротивление огню', 'Fire Resistance', 'fire'),
                { id: 'reach-to-the-blaze', n: 'Выброс пламени', en: 'Reach to the Blaze', spells: [sp('produce-flame', 'con'), once('burning-hands', 'con', 3)] },
            ],
        },
        {
            id: 'water', n: 'Дженази воды', en: 'Water Genasi', asi: { wis: 1 }, speed: { walk: 30, swim: 30 },
            feats: [
                resist('acid-resistance', 'Сопротивление кислоте', 'Acid Resistance', 'acid'),
                { id: 'amphibious', n: 'Амфибия', en: 'Amphibious', mods: [{ k: 'breathe.water' }] },
                { id: 'call-to-the-wave', n: 'Призыв волны', en: 'Call to the Wave', spells: [sp('shape-water', 'con'), once('create-or-destroy-water', 'con', 3, 2)] },
            ],
        },
    ],
};
export const vedalken = {
    id: 'vedalken', n: 'Ведалкен', en: 'Vedalken', book: 'ggr', ...M,
    speed: { walk: 30 }, asi: { int: 2, wis: 1 }, langs: ['common', 'vedalken'],
    feats: [
        { id: 'vedalken-dispassion', n: 'Бесстрастие ведалкенов', en: 'Vedalken Dispassion', mods: ['int', 'wis', 'cha'].map((a) => ({ k: `adv.save-${a}` })) },
        {
            id: 'tireless-precision', n: 'Неустанная скрупулёзность', en: 'Tireless Precision',
            mods: [{ k: 'skill.$tireless-skill', v: '1d4' }],
            acts: [toolDie('tireless-precision', 'Неустанная скрупулёзность', 'выбранным инструментом')],
            note: 'к4 к проверкам с выбранным навыком лист бросает сам; к проверке выбранным инструментом его прибавляет кнопка',
            choose: [
                { id: 'tireless-skill', n: 'Навык', from: { skills: ['performance', 'history', 'sleight', 'arcana', 'medicine', 'investigation'] } },
                { id: 'tireless-tool', n: 'Инструмент', from: { tools: 'any' } },
            ],
        },
        { id: 'partially-amphibious', n: 'Частично амфибия', en: 'Partially Amphibious', acts: [{ id: 'partially-amphibious', cost: 'free', use: { n: 1, on: 'long' }, note: 'дышать под водой до 1 часа' }] },
    ],
    choose: [anyLang('vedalken-language')],
};
export const simicHybrid = {
    id: 'simic-hybrid', n: 'Гибрид Симиков', en: 'Simic Hybrid', book: 'ggr', ...M,
    speed: { walk: 30 }, asi: { con: 2 }, langs: ['common'],
    feats: [dark('simic-hybrid'), plus('simic-hybrid-asi', 1, except('con'))],
    choose: [
        { id: 'simic-hybrid-language', n: 'Язык: Эльфийский или Ведалкенский', from: { langs: ['elvish', 'vedalken'] }, count: 1 },
        {
            id: 'animal-enhancement-1', n: 'Животное усиление, 1 уровень',
            from: {
                opts: [
                    { id: 'manta-glide', n: 'Мантия ската', en: 'Manta Glide', note: 'при падении можно вычесть до 100 футов падения и сместиться на 2 фута вбок за каждый фут падения' },
                    { id: 'nimble-climber', n: 'Проворный скалолаз', en: 'Nimble Climber', mods: [{ k: 'speed.climb', v: 'speed.walk' }] },
                    { id: 'underwater-adaptation', n: 'Подводная адаптация', en: 'Underwater Adaptation', mods: [{ k: 'breathe.water' }, { k: 'speed.swim', v: 'speed.walk' }] },
                ],
            },
        },
        {
            id: 'animal-enhancement-5', n: 'Животное усиление, 5 уровень', count: { 5: 1 }, late: true,
            from: {
                opts: [
                    { id: 'manta-glide-5', pre: { not: { has: ['manta-glide'] } }, n: 'Мантия ската', en: 'Manta Glide', note: 'при падении можно вычесть до 100 футов падения и сместиться на 2 фута вбок за каждый фут падения' },
                    { id: 'nimble-climber-5', pre: { not: { has: ['nimble-climber'] } }, n: 'Проворный скалолаз', en: 'Nimble Climber', mods: [{ k: 'speed.climb', v: 'speed.walk' }] },
                    { id: 'underwater-adaptation-5', pre: { not: { has: ['underwater-adaptation'] } }, n: 'Подводная адаптация', en: 'Underwater Adaptation', mods: [{ k: 'breathe.water' }, { k: 'speed.swim', v: 'speed.walk' }] },
                    { id: 'grappling-appendages', n: 'Хватательные придатки', en: 'Grappling Appendages', mods: [{ k: 'unarmed.die', v: 6 }, { k: 'unarmed.type.blunt' }, { k: 'hand.free' }], acts: [{ id: 'grappling-appendages-grab', n: 'Схватить придатками', cost: 'bonus', when: 'my-hit', if: 'turn:own & atk:unarmed', hook: 'contest', note: 'сразу после попадания придатками: попытка захвата' }], note: 'клешни или щупальца: безоружный удар 1к6 дробящего + Сила; сразу после попадания бонусным действием можно попытаться схватить цель; оружие, предметы и инструменты они не держат' },
                    { id: 'carapace', n: 'Панцирь', en: 'Carapace', mods: [{ k: 'ac', v: 1, if: '!armor:heavy' }] },
                    {
                        id: 'acid-spit', n: 'Кислотный плевок', en: 'Acid Spit',
                        acts: [{
                                id: 'acid-spit', cost: 'action', range: 30, use: { n: 'max(1, mod.con)', on: 'long' },
                                save: { ab: 'dex', dc: '8 + mod.con + pb' }, dmg: [{ d: '(step(lvl, 1:2, 11:3, 17:4))d10', t: 'acid' }], note: 'существо или предмет, который вы видите; существо спасается и не получает урона при успехе',
                            }],
                    },
                ],
            },
        },
    ],
};
export const loxodon = {
    id: 'loxodon', n: 'Локсодон', en: 'Loxodon', book: 'ggr', ...M,
    speed: { walk: 30 }, asi: { con: 2, wis: 1 }, langs: ['common', 'loxodon'],
    feats: [
        { id: 'loxodon-powerful-build', n: 'Крупное телосложение', en: 'Powerful Build', mods: [{ k: 'carry.mul', v: 2 }] },
        { id: 'loxodon-serenity', n: 'Спокойствие локсодонов', en: 'Loxodon Serenity', mods: [{ k: 'adv.save', if: 'vs:charmed' }, { k: 'adv.save', if: 'vs:frightened' }] },
        { id: 'loxodon-natural-armor', n: 'Природный доспех', en: 'Natural Armor', mods: [{ k: 'ac.natural', v: '12 + mod.con' }], note: 'КД 12 + мод. Телосложения без доспеха или если он даёт меньше; щит прибавляется как обычно' },
        { id: 'trunk', n: 'Хобот', en: 'Trunk', mods: [{ k: 'hand.free' }], note: 'хватает и поднимает вес до 5 × Сила фунтов, досягаемость 5 футов, можно дышать через него; оружие, щит, инструменты и соматические компоненты им недоступны' },
        { id: 'keen-smell', n: 'Обострённый нюх', en: 'Keen Smell', mods: [{ k: 'adv.skill-perception', if: 'sense:smell' }, { k: 'adv.skill-survival', if: 'sense:smell' }, { k: 'adv.skill-investigation', if: 'sense:smell' }] },
    ],
};
export const minotaur = {
    id: 'minotaur', n: 'Минотавр', en: 'Minotaur', book: 'ggr', ...M,
    speed: { walk: 30 }, asi: { str: 2, con: 1 }, langs: ['common', 'minotaur'],
    feats: [
        { id: 'horns', n: 'Рога', en: 'Horns', mods: [{ k: 'unarmed.die', v: 6 }, { k: 'unarmed.type.pierce' }], note: 'безоружный удар рогами: колющий урон 1к6 + мод. Силы' },
        {
            id: 'goring-rush', n: 'Пронзающий натиск', en: 'Goring Rush',
            acts: [{ id: 'goring-rush', cost: 'bonus', afterAct: 'dash', atk: 'melee-weapon', hit: 'pb + mod.str', dmg: [{ d: '1d6 + mod.str', t: 'pierce' }], note: 'сразу после действия Рывок, если вы в этот ход переместились хотя бы на 20 футов: одна рукопашная атака рогами' }],
        },
        {
            id: 'hammering-horns', n: 'Сокрушительные рога', en: 'Hammering Horns',
            acts: [{ id: 'hammering-horns', cost: 'bonus', afterAct: 'attack', when: 'my-hit', if: 'turn:own & atk:melee & paid:attack', range: 5, save: { ab: 'str', dc: '8 + pb + mod.str', full: true }, note: 'сразу после попадания рукопашной атакой действия Атака по существу не больше чем на размер больше вас: оттолкнуть на 10 футов при провале спасброска Силы' }],
        },
    ],
    choose: [{ id: 'imposing-presence', n: 'Впечатляющий вид', from: { skills: ['intimidation', 'persuasion'] } }],
};
export const centaur = {
    id: 'centaur', n: 'Кентавр', en: 'Centaur', book: 'ggr', size: 'medium', type: 'fey',
    speed: { walk: 40 }, asi: { str: 2, wis: 1 }, langs: ['common', 'sylvan'],
    feats: [
        {
            id: 'charge', n: 'Разбег', en: 'Charge',
            acts: [{ id: 'charge', cost: 'bonus', when: 'my-hit', if: 'turn:own & atk:melee & atk:weapon', atk: 'melee-weapon', hit: 'pb + mod.str', dmg: [{ d: '1d4 + mod.str', t: 'blunt' }], note: 'после того как вы переместились хотя бы на 30 футов к цели и попали по ней рукопашной атакой оружием: ещё одна атака копытами' }],
        },
        { id: 'hooves', n: 'Копыта', en: 'Hooves', mods: [{ k: 'unarmed.die', v: 4 }, { k: 'unarmed.type.blunt' }], note: 'безоружный удар копытами: дробящий урон 1к4 + мод. Силы' },
        { id: 'equine-build', n: 'Лошадиное телосложение', en: 'Equine Build', mods: [{ k: 'carry.mul', v: 2 }], note: 'лазание руками и ногами: каждый фут стоит ещё 4 фута движения вместо 1' },
    ],
    choose: [{ id: 'centaur-survivor', n: 'Уцелевший', from: { skills: ['animals', 'medicine', 'nature', 'survival'] } }],
};
export const leonin = {
    id: 'leonin', n: 'Леонин', en: 'Leonin', book: 'mot', ...M,
    speed: { walk: 35 }, asi: { con: 2, str: 1 }, langs: ['common', 'leonin'],
    feats: [
        dark('leonin'),
        { id: 'leonin-claws', n: 'Когти', en: 'Claws', mods: [{ k: 'unarmed.die', v: 4 }, { k: 'unarmed.type.slash' }], note: 'безоружный удар когтями: рубящий урон 1к4 + мод. Силы' },
        {
            id: 'daunting-roar', n: 'Устрашающий рёв', en: 'Daunting Roar',
            acts: [{
                    id: 'daunting-roar', cost: 'bonus', range: 10, use: { n: 1, on: ['short', 'long'] },
                    save: { ab: 'wis', dc: '8 + pb + mod.con' }, cond: [{ id: 'frightened', dur: 'next-turn-end' }],
                }],
        },
    ],
    choose: [{ id: 'hunters-instincts', n: 'Инстинкты охотника', from: { skills: ['athletics', 'perception', 'survival', 'intimidation'] } }],
};
export const satyr = {
    id: 'satyr', n: 'Сатир', en: 'Satyr', book: 'mot', size: 'medium', type: 'fey',
    speed: { walk: 35 }, asi: { cha: 2, dex: 1 }, langs: ['common', 'sylvan'],
    feats: [
        { id: 'ram', n: 'Таран', en: 'Ram', mods: [{ k: 'unarmed.die', v: 4 }, { k: 'unarmed.type.blunt' }], note: 'безоружный удар головой и рогами: дробящий урон 1к4 + мод. Силы' },
        { id: 'satyr-magic-resistance', n: 'Сопротивление магии', en: 'Magic Resistance', mods: [{ k: 'adv.save', if: 'vs:spell' }, { k: 'adv.save', if: 'vs:magic' }] },
        { id: 'mirthful-leaps', n: 'Зрелищные прыжки', en: 'Mirthful Leaps', acts: [{ id: 'mirthful-leaps', cost: 'free', roll: '1d8', note: 'прыгаете в длину или в высоту: столько футов прибавляется к прыжку, даже с места; каждый фут стоит фут движения' }], note: 'к дальности и высоте прыжка прибавляется к8 футов (даже с места)' },
        skills('reveler', 'Гуляка', 'Reveler', ['performance', 'persuasion']),
        { id: 'reveler-instrument', n: 'Гуляка: инструмент', en: 'Reveler', choose: [{ id: 'reveler-music-tool', n: 'Музыкальный инструмент', from: { tools: 'music' } }] },
    ],
};
export const verdan = {
    id: 'verdan', n: 'Вердан', en: 'Verdan', book: 'ai', size: 'small', type: 'humanoid',
    speed: { walk: 30 }, asi: { cha: 2, con: 1 }, langs: ['common', 'goblin'],
    feats: [
        { id: 'verdan-growth', n: 'Рост', en: 'Growth', mods: [{ k: 'size', v: 1, at: 5 }], note: 'на 1 уровне вы Маленький, с 5 уровня Средний' },
        { id: 'black-blood-healing', n: 'Чёрная исцеляющая кровь', en: 'Black Blood Healing', mods: [{ k: 'hd.reroll', v: 2 }], note: 'кость хитов на коротком отдыхе выпала 1 или 2: лист перебрасывает её сам, новое число остаётся' },
        { id: 'limited-telepathy', where: ['talk'], n: 'Ограниченная телепатия', en: 'Limited Telepathy', note: 'телепатия на 30 футов с существом, понимающим хотя бы один язык' },
        skills('persuasive', 'Убедительный', 'Persuasive', ['persuasion']),
        { id: 'telepathic-insight', n: 'Телепатическая проницательность', en: 'Telepathic Insight', mods: [{ k: 'adv.save-wis' }, { k: 'adv.save-cha' }] },
    ],
    choose: [anyLang('verdan-language')],
};
export const ggr = [aarakocra, genasi, vedalken, simicHybrid, loxodon, minotaur, centaur, leonin, satyr, verdan];
