// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/ranger/archetypes-other.js
import { RANGER, archetypeSpells } from './parts.js';
import { otherSave } from '../parts.js';
const SHORT = { n: 1, on: 'short' };
const PB_LONG = { n: 'pb', on: 'long' };
export const gloomStalker = {
    id: 'gloom-stalker', n: 'Сумрачный охотник', en: 'Gloom Stalker', book: 'xge', page: 41, cls: RANGER,
    levels: { 3: ['gloom-stalker-magic', 'dread-ambusher', 'umbral-sight'], 7: ['iron-mind'], 11: ['stalkers-flurry'], 15: ['shadowy-dodge'] },
    feats: [
        { id: 'gloom-stalker-magic', n: 'Магия сумрачного охотника', en: 'Gloom Stalker Magic', spells: archetypeSpells(['disguise-self', 'rope-trick', 'fear', 'greater-invisibility', 'seeming']) },
        {
            id: 'dread-ambusher', n: 'Угроза из засады', en: 'Dread Ambusher',
            mods: [{ k: 'init', v: 'max(0, mod.wis)' }, { k: 'speed.walk.add', v: 10, if: 'turn:first' }],
            acts: [{ id: 'dread-ambusher', n: 'Угроза из засады', cost: 'free', afterAct: 'attack', if: 'turn:first', use: { n: 1, on: 'init' }, grant: { n: 1, part: true, only: 'weapon', dmg: [{ d: '1d8', t: 'weapon' }] }, note: 'только первый ход боя, когда вы уже атаковали действием «Атака»: ещё одна атака оружием в нём же, при попадании ей +1к8 урона вида оружия; скорость +10 футов в этот ход лист прибавляет сам' }],
        },
        {
            id: 'umbral-sight', n: 'Теневой взор', en: 'Umbral Sight',
            mods: [{ k: 'sense.darkvision.or', v: 30 }, { k: 'sense.darkvision.else', v: 30 }, { k: 'say.attacked', v: 'в темноте вы невидимы для тех, кто смотрит тёмным зрением: их атаки по вам с помехой' }],
            note: 'тёмное зрение 60 футов, а если оно уже есть, на 30 футов дальше; в темноте вы невидимы для существ, которые видят вас тёмным зрением',
        },
        { id: 'iron-mind', n: 'Железный разум', en: 'Iron Mind', mods: [{ k: 'save.prof.wis' }], choose: [otherSave('iron-mind-save')], note: 'если владение спасбросками Мудрости уже было (первый класс), вместо него — Интеллекта или Харизмы' },
        {
            id: 'stalkers-flurry', n: 'Охотничья ярость', en: "Stalker's Flurry",
            acts: [{ id: 'stalkers-flurry', n: 'Охотничья ярость', cost: 'free', when: 'miss', hook: 'new-attack', if: 'turn:own & atk:weapon', use: { n: 1, on: 'turn' }, note: 'ещё одна атака оружием в том же действии' }],
        },
        {
            id: 'shadowy-dodge', n: 'Теневое уклонение', en: 'Shadowy Dodge',
            acts: [{ id: 'shadowy-dodge', n: 'Теневое уклонение', cost: 'reaction', when: 'attacked', note: 'атакующий бросает с помехой; только если у него нет преимущества и до того, как известен итог броска' }],
        },
    ],
};
export const horizonWalker = {
    id: 'horizon-walker', n: 'Странник горизонта', en: 'Horizon Walker', book: 'xge', page: 42, cls: RANGER,
    levels: { 3: ['horizon-walker-magic', 'detect-portal', 'planar-warrior'], 7: ['ethereal-step'], 11: ['distant-strike'], 15: ['spectral-defense'] },
    feats: [
        { id: 'horizon-walker-magic', n: 'Магия странников горизонта', en: 'Horizon Walker Magic', spells: archetypeSpells(['protection-from-evil-and-good', 'misty-step', 'haste', 'banishment', 'teleportation-circle']) },
        {
            id: 'detect-portal', n: 'Обнаружить портал', en: 'Detect Portal',
            acts: [{ id: 'detect-portal', n: 'Обнаружить портал', cost: 'action', use: SHORT, range: 'self', area: { shape: 'emanation', size: 5280 }, note: 'расстояние и направление до ближайшего портала на другой план в пределах мили' }],
        },
        {
            id: 'planar-warrior', n: 'Планарный воин', en: 'Planar Warrior',
            acts: [{ id: 'planar-warrior', n: 'Планарный воин', cost: 'bonus', if: 'turn:own', range: 30, tgt: { n: 1 }, eff: { id: 'planar-warrior', dur: '1 round', end: 'turn-end', foe: {}, acts: [{ id: 'planar-warrior-hit', n: 'Планарный воин: попадание', cost: 'free', when: 'my-hit', if: 'foe:planar-warrior & atk:weapon', dmg: [{ d: '(step(clvl, 3:1, 11:2))d8', t: 'force' }], recolor: 'force', next: true, note: 'весь урон этой атаки становится силовым полем' }] }, note: 'следующее попадание по цели атакой оружием в этот ход: весь урон атаки — силовым полем, и ещё 1к8 (с 11 уровня 2к8)' }],
        },
        {
            id: 'ethereal-step', n: 'Эфирный шаг', en: 'Ethereal Step',
            acts: [{ id: 'ethereal-step', n: 'Эфирный шаг', cost: 'bonus', use: SHORT, spell: 'etherealness', spellDur: 'turn-end', note: 'без ячейки; заклинание кончается в конце этого хода' }],
        },
        {
            id: 'distant-strike', n: 'Далёкий удар', en: 'Distant Strike',
            acts: [{ id: 'distant-strike', n: 'Далёкий удар: ещё атака', cost: 'free', if: 'turn:own', afterAct: 'attack', use: { n: 1, on: 'turn' }, grant: { n: 1, only: 'weapon' }, note: 'если действием Атака вы атаковали двух разных существ — ещё одна атака по третьему; перед каждой атакой телепорт до 10 футов' }],
            note: 'действием Атака: перед каждой атакой телепорт до 10 футов в видимое место; атаковали двух разных — ещё одна атака по третьему существу',
        },
        {
            id: 'spectral-defense', n: 'Спектральная защита', en: 'Spectral Defense',
            acts: [{ id: 'spectral-defense', n: 'Спектральная защита', cost: 'reaction', when: 'hit', hook: 'res-dmg', note: 'сопротивление всему урону этой атаки' }],
        },
    ],
};
export const monsterSlayer = {
    id: 'monster-slayer', n: 'Убийца чудовищ', en: 'Monster Slayer', book: 'xge', page: 43, cls: RANGER,
    levels: { 3: ['monster-slayer-magic', 'hunters-sense', 'slayers-prey'], 7: ['supernatural-defense'], 11: ['magic-users-nemesis'], 15: ['slayers-counter'] },
    feats: [
        { id: 'monster-slayer-magic', n: 'Магия убийцы чудовищ', en: 'Monster Slayer Magic', spells: archetypeSpells(['protection-from-evil-and-good', 'zone-of-truth', 'magic-circle', 'banishment', 'hold-monster']) },
        {
            id: 'hunters-sense', n: 'Охотничьи чувства', en: "Hunter's Sense",
            acts: [{ id: 'hunters-sense', n: 'Охотничьи чувства', cost: 'action', use: { n: 'max(1, mod.wis)', on: 'long' }, range: 60, tgt: { n: 1 }, note: 'иммунитеты, сопротивления и уязвимости цели к урону; скрытая от прорицания — кажется, что их нет' }],
        },
        {
            id: 'slayers-prey', n: 'Добыча убийцы', en: "Slayer's Prey",
            acts: [
                { id: 'slayers-prey', n: 'Добыча убийцы', cost: 'bonus', range: 60, tgt: { n: 1 }, eff: { id: 'slayers-prey', dur: 'special', end: ['rest-short', 'rest-long'], foe: {} }, note: 'держится до короткого или продолжительного отдыха; новая цель снимает отметку с прежней' },
                { id: 'slayers-prey-hit', n: 'Удар по добыче', cost: 'free', when: 'my-hit', use: { n: 1, on: 'each-turn' }, if: 'act:slayers-prey & foe:slayers-prey & atk:weapon', dmg: [{ d: '1d6', t: 'weapon' }], note: 'первое попадание по отмеченной цели атакой оружием в каждый ход' },
            ],
        },
        {
            id: 'supernatural-defense', n: 'Сверхъестественная защита', en: 'Supernatural Defense',
            acts: [
                { id: 'supernatural-defense', n: 'Сверхъестественная защита', hook: 'add-to-roll', cost: 'free', when: 'save', if: 'act:slayers-prey & foe:slayers-prey', roll: '1d6', note: 'прибавить к каждому спасброску, который заставляет делать цель Добычи убийцы' },
                { id: 'supernatural-defense-escape', n: 'Сверхъестественная защита: захват', hook: 'add-to-roll', cost: 'free', when: 'check', if: 'act:slayers-prey & foe:slayers-prey & cond:grappled', roll: '1d6', note: 'прибавить к проверке, чтобы вырваться из захвата цели Добычи убийцы' },
            ],
        },
        {
            id: 'magic-users-nemesis', n: 'Враг заклинателя', en: "Magic-User's Nemesis",
            acts: [{ id: 'magic-users-nemesis', n: 'Враг заклинателя', cost: 'reaction', when: 'see-cast', use: SHORT, range: 60, tgt: { n: 1 }, save: { ab: 'wis' }, note: 'и при телепортации существа; провал — заклинание или телепорт пропадает впустую' }],
        },
        {
            id: 'slayers-counter', n: 'Контратака убийцы', en: "Slayer's Counter",
            acts: [{ id: 'slayers-counter', n: 'Контратака убийцы', cost: 'reaction', when: 'save', if: 'act:slayers-prey & foe:slayers-prey', grant: { n: 1, only: 'weapon' }, note: 'когда цель Добычи убийцы заставляет вас делать спасбросок: атака оружием по ней до броска; попали — спасбросок сам успешен' }],
        },
    ],
};
export const feyWanderer = {
    id: 'fey-wanderer', n: 'Странник фей', en: 'Fey Wanderer', book: 'tce', page: 58, cls: RANGER,
    levels: { 3: ['dreadful-strikes', 'fey-wanderer-magic', 'otherworldly-glamour'], 7: ['beguiling-twist'], 11: ['fey-reinforcements'], 15: ['misty-wanderer'] },
    feats: [
        {
            id: 'dreadful-strikes', n: 'Ужасающие удары', en: 'Dreadful Strikes',
            acts: [{ id: 'dreadful-strikes', n: 'Ужасающие удары', cost: 'free', if: 'atk:weapon & !atk:unarmed', when: 'my-hit', dmg: [{ d: '1d(step(clvl, 3:4, 11:6))', t: 'psy' }], note: 'попадание оружием; одно существо получает этот урон не чаще раза в ход' }],
        },
        {
            id: 'fey-wanderer-magic', n: 'Магия странника фей', en: 'Fey Wanderer Magic',
            spells: archetypeSpells(['charm-person', 'misty-step', 'dispel-magic', 'dimension-door', 'mislead']),
            note: 'ещё дар фей на выбор или к6 (бабочки во время отдыха, цветы в волосах, запах трав, танцующая тень, рога, цвет по сезону) — облик, без механики',
        },
        {
            id: 'otherworldly-glamour', n: 'Потустороннее очарование', en: 'Otherworldly Glamour',
            mods: [{ k: 'check.cha', v: 'max(1, mod.wis)' }],
            choose: [{ id: 'otherworldly-glamour-skill', n: 'Навык', from: { skills: ['deception', 'performance', 'persuasion'] } }],
        },
        {
            id: 'beguiling-twist', n: 'Заманивающий трюк', en: 'Beguiling Twist',
            mods: [{ k: 'adv.save', if: 'vs:charmed' }, { k: 'adv.save', if: 'vs:frightened' }],
            acts: [{ id: 'beguiling-twist', n: 'Заманивающий трюк', cost: 'reaction', when: 'ally-save', range: 120, tgt: { n: 1 }, save: { ab: 'wis' }, eff: { dur: '1 min', them: true, ask: 'Что с целью?', pick: [{ id: 'charmed', n: 'Очарована' }, { id: 'frightened', n: 'Испугана' }] }, note: 'после успешного спасброска от очарования или испуга (вашего или видимого существа в 120 футах); очарование или испуг — на ваш выбор; цель повторяет спасбросок в конце каждого своего хода' }],
        },
        {
            id: 'fey-reinforcements', n: 'Подкрепление фей', en: 'Fey Reinforcements',
            spells: [
                { id: 'summon-fey', how: 'known', cls: RANGER, alter: [{ k: 'comp', v: 'M' }] },
                { id: 'summon-fey', how: 'innate', cls: RANGER, use: { n: 1, on: 'long' }, alter: [{ k: 'comp', v: 'M' }] },
            ],
            acts: [{ id: 'fey-reinforcements', n: 'Без концентрации', cost: 'free', when: 'cast', if: 'spell:summon-fey', alter: [{ k: 'no-conc', v: '1 min' }], note: '«Призыв духа феи» без концентрации длится 1 минуту' }],
            note: 'можно наложить без концентрации — тогда длительность 1 минута',
        },
        {
            id: 'misty-wanderer', n: 'Туманный странник', en: 'Misty Wanderer',
            spells: [{ id: 'misty-step', how: 'innate', cls: RANGER, use: { n: 'max(1, mod.wis)', on: 'long' } }],
            note: 'при любом «Туманном шаге» можно взять с собой согласное видимое существо в 5 футах',
        },
    ],
};
const SWARM = [{ res: 'gathered-swarm' }];
export const swarmkeeper = {
    id: 'swarmkeeper', n: 'Хранитель роя', en: 'Swarmkeeper', book: 'tce', page: 60, cls: RANGER,
    levels: { 3: ['gathered-swarm', 'swarmkeeper-magic'], 7: ['writhing-tide'], 11: ['mighty-swarm'], 15: ['swarming-dispersal'] },
    feats: [
        {
            id: 'gathered-swarm', n: 'Собранный рой', en: 'Gathered Swarm',
            res: [{ id: 'gathered-swarm', n: 'Собранный рой', max: 1, on: 'turn' }],
            acts: [
                { id: 'gathered-swarm-bite', n: 'Рой: укусы', cost: 'free', if: 'turn:own', when: 'my-hit', pay: SWARM, dmg: [{ d: '1d(step(clvl, 3:6, 11:8))', t: 'pierce' }], note: 'раз в ход на все три способа роя' },
                { id: 'gathered-swarm-push', n: 'Рой: оттолкнуть', cost: 'free', if: 'turn:own', when: 'my-hit', pay: SWARM, save: { ab: 'str' }, note: 'провал — до 15 футов по горизонтали в выбранную сторону; с 11 уровня ещё и сбить с ног; раз в ход на все три способа роя' },
                { id: 'gathered-swarm-move', n: 'Рой: перенести вас', till: 10, cost: 'free', if: 'turn:own', when: 'my-hit', pay: SWARM, range: 'self', note: 'вы сдвигаетесь на 5 футов по горизонтали; раз в ход на все три способа роя' },
                { id: 'gathered-swarm-cover', n: 'Рой: перенести и укрыть вас', at: 11, cost: 'free', if: 'turn:own', when: 'my-hit', pay: SWARM, range: 'self', eff: { id: 'gathered-swarm-cover', dur: '1 round', end: 'turn-start', mods: [{ k: 'ac', v: 2 }, { k: 'save.dex', v: 2 }] }, note: 'вы сдвигаетесь на 5 футов по горизонтали, укрытие наполовину до начала вашего следующего хода; раз в ход на все три способа роя' },
            ],
            note: 'облик роя — насекомые, веточники, птицы или пикси; три способа — один на ход',
        },
        {
            id: 'swarmkeeper-magic', n: 'Магия хранителя роя', en: 'Swarmkeeper Magic',
            spells: [{ id: 'mage-hand', how: 'known', cls: RANGER }, ...archetypeSpells(['faerie-fire', 'web', 'gaseous-form', 'arcane-eye', 'insect-plague'])],
        },
        {
            id: 'writhing-tide', n: 'Извивающаяся волна', en: 'Writhing Tide',
            acts: [{ id: 'writhing-tide', n: 'Извивающаяся волна', cost: 'bonus', use: PB_LONG, range: 'self', eff: { id: 'writhing-tide', dur: '1 min', end: 'incapacitated', mods: [{ k: 'speed.fly', v: 10 }, { k: 'hover' }] }, note: 'кончается раньше, если вы недееспособны' }],
        },
        { id: 'mighty-swarm', n: 'Могущественный рой', en: 'Mighty Swarm', lifts: ['gathered-swarm'], note: 'укусы 1к8 (формулой у Собранного роя); проваливший спасбросок ещё и сбит с ног; перенесённые роем вы — укрыты наполовину (+2 к КД и спасброскам Ловкости) до начала вашего следующего хода' },
        {
            id: 'swarming-dispersal', n: 'Растворение в рое', en: 'Swarming Dispersal',
            acts: [{ id: 'swarming-dispersal', n: 'Растворение в рое', cost: 'reaction', when: 'damage', hook: 'res-dmg', use: PB_LONG, note: 'сопротивление этому урону; вы растворяетесь в рое и появляетесь в видимом свободном месте в 30 футах' }],
        },
    ],
};
const DRAKE_DMG = ['acid', 'cold', 'fire', 'elec', 'poi'];
export const drakewarden = {
    id: 'drakewarden', n: 'Наездник на дрейке', en: 'Drakewarden', book: 'ftd', page: 15, cls: RANGER,
    levels: { 3: ['draconic-gift', 'drake-companion'], 7: ['bond-of-fang-and-scale'], 11: ['drakes-breath'], 15: ['perfected-bond'] },
    feats: [
        {
            id: 'draconic-gift', n: 'Драконий дар', en: 'Draconic Gift',
            spells: [{ id: 'thaumaturgy', how: 'known', cls: RANGER }],
            choose: [{ id: 'draconic-gift-lang', n: 'Драконий или другой язык', from: { langs: 'any' } }],
        },
        {
            id: 'drake-companion', n: 'Дрейк-компаньон', en: 'Drake Companion',
            acts: [{
                    id: 'drake-companion', n: 'Призвать дрейка', cost: 'action', range: 30, use: { n: 1, on: 'long' }, payAlt: [{ slot: 1 }], tags: ['summon'],
                    summon: {
                        by: [
                            { creature: 'drake-companion', n: 1, on: 'step(lvl.ranger, 1:1, 7:0)' },
                            { creature: 'drake-companion-7', n: 1, on: 'step(lvl.ranger, 1:0, 7:1, 15:0)' },
                            { creature: 'drake-companion-15', n: 1, on: 'step(lvl.ranger, 1:0, 15:1)' },
                        ],
                        turn: 'after-me', order: 'bonus', pb: true, mortal: true,
                    },
                    note: 'при призыве выберите вид урона драконьей сущности (кислота, холод, огонь, электричество, яд); ходит сразу после вас, сам только уклоняется; бонусным действием приказ — другое действие; новый призыв прогоняет прежнего',
                }, {
                    id: 'drake-infused-strikes', n: 'Наполненные удары', cost: 'free', when: 'my-hit', if: 'atk:weapon & sum:drake-companion', hook: 'drake-strike',
                    dmg: [{ d: '1d6', t: DRAKE_DMG }], note: 'реакция дрейка: он видит цель в 30 футах от себя, и ваш удар получает ещё 1к6 урона его сущности',
                }],
        },
        {
            id: 'bond-of-fang-and-scale', n: 'Единство клыков и чешуи', en: 'Bond of Fang and Scale',
            note: 'сопротивление виду урона сущности, пока дрейк рядом (сущность выбирается при каждом призыве); дракончик растёт до Среднего, летает, можно ехать верхом (верхом без полёта), укус +1к6',
        },
        {
            id: 'drakes-breath', n: 'Дыхание дрейка', en: "Drake's Breath",
            acts: [{ id: 'drakes-breath', n: 'Дыхание дрейка', cost: 'action', use: { n: 1, on: 'long' }, payAlt: [{ slot: 3 }], area: { shape: 'cone', size: 30 }, save: { ab: 'dex', half: true }, dmg: [{ d: '(step(clvl, 11:8, 15:10))d6', t: DRAKE_DMG }], note: 'выдыхаете вы или дракончик; вид урона — любой из пяти, не обязательно как у сущности' }],
        },
        {
            id: 'perfected-bond', n: 'Превосходная связь', en: 'Perfected Bond',
            acts: [{ id: 'reflexive-resistance', n: 'Рефлективное сопротивление', cost: 'reaction', when: ['damage', 'ally-damage'], if: 'sum:drake-companion', hook: 'res-dmg', use: PB_LONG, note: 'вам или дракончику, если вы в 30 футах друг от друга: сопротивление этому урону' }],
            note: 'укус дракончика +2к6 урона его сущности; дракончик Большой; верхом может летать',
        },
    ],
};
export const archetypesOther = [gloomStalker, horizonWalker, monsterSlayer, feyWanderer, swarmkeeper, drakewarden];
