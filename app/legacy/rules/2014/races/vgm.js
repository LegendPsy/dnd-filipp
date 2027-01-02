// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/races/vgm.js
import { weaponPick } from '../feats/parts.js';
import { dark, resist, skills, sp, once, saying } from './parts.js';
const M = { size: 'medium', type: 'humanoid' };
const lvlDmg = (id, n, t) => {
    const note = 'раз в свой ход, одной цели атаки или заклинания';
    return [
        { id: `${id}-hit`, n: `${n}: урон`, cost: 'free', when: 'my-hit', if: 'turn:own', turnOnce: `${id}-dmg`, dmg: [{ d: 'lvl', t }], note },
        { id: `${id}-spell`, n: `${n}: урон заклинанию`, cost: 'free', when: 'cast-dmg', if: 'turn:own', turnOnce: `${id}-dmg`, hook: 'extra-dmg', dmg: [{ d: 'lvl', t }], note },
    ];
};
export const aasimar = {
    id: 'aasimar', n: 'Аасимар', en: 'Aasimar', book: 'vgm', ...M,
    speed: { walk: 30 }, asi: { cha: 2 }, langs: ['common', 'celestial'],
    feats: [
        dark('aasimar'),
        resist('celestial-resistance', 'Небесное сопротивление', 'Celestial Resistance', ['necro', 'rad']),
        {
            id: 'healing-hands', n: 'Исцеляющие руки', en: 'Healing Hands',
            acts: [{ id: 'healing-hands', cost: 'action', range: 'touch', use: { n: 1, on: 'long' }, tgt: { n: 1, self: true }, heal: 'lvl' }],
        },
        { id: 'light-bearer', n: 'Несущий свет', en: 'Light Bearer', spells: [sp('light', 'cha')] },
    ],
    subs: [
        {
            id: 'protector', n: 'Аасимар-защитник', en: 'Protector Aasimar', asi: { wis: 1 },
            feats: [{
                    id: 'radiant-soul', n: 'Сияющая душа', en: 'Radiant Soul',
                    acts: [{
                            id: 'radiant-soul', cost: 'action', at: 3, use: { n: 1, on: 'long' },
                            eff: { id: 'radiant-soul', dur: '1 min', quit: 'bonus', mods: [{ k: 'speed.fly', v: 30 }], acts: lvlDmg('radiant-soul', 'Сияющая душа', 'rad') },
                            note: 'раз в свой ход одной цели, которой вы нанесли урон атакой или заклинанием: дополнительный урон излучением, равный вашему уровню; прекратить можно бонусным действием',
                        }],
                }],
        },
        {
            id: 'scourge', n: 'Аасимар-каратель', en: 'Scourge Aasimar', asi: { con: 1 },
            feats: [{
                    id: 'radiant-consumption', n: 'Испускание сияния', en: 'Radiant Consumption',
                    acts: [{
                            id: 'radiant-consumption', cost: 'action', at: 3, use: { n: 1, on: 'long' },
                            eff: {
                                id: 'radiant-consumption', dur: '1 min', quit: 'bonus',
                                acts: [
                                    ...lvlDmg('radiant-consumption', 'Испускание сияния', 'rad'),
                                    { id: 'radiant-consumption-burn', n: 'Испускание сияния: конец хода', cost: 'free', when: 'turn-end', turnOnce: 'radiant-consumption-burn', area: { shape: 'emanation', size: 10 }, dmg: [{ d: '(lvl + 1) / 2', t: 'rad' }], hurts: { d: '(lvl + 1) / 2', t: 'rad' }, note: 'в конце каждого вашего хода: вы и все существа в 10 футах получаете урон излучением, половину вашего уровня (вверх)' },
                                ],
                            },
                            note: 'яркий свет 10 футов и тусклый ещё 10; в конце каждого вашего хода вы и все в 10 футах получаете урон излучением, равный половине вашего уровня (вверх); раз в ход дополнительный урон излучением, равный вашему уровню; прекратить можно бонусным действием',
                        }],
                }],
        },
        {
            id: 'fallen', n: 'Падший аасимар', en: 'Fallen Aasimar', asi: { str: 1 },
            feats: [{
                    id: 'necrotic-shroud', n: 'Саван смерти', en: 'Necrotic Shroud',
                    acts: [{
                            id: 'necrotic-shroud', cost: 'action', at: 3, use: { n: 1, on: 'long' }, range: 'self', area: { shape: 'sphere', size: 10 },
                            save: { ab: 'cha', dc: '8 + pb + mod.cha' }, cond: [{ id: 'frightened', dur: 'next-turn-end' }],
                            eff: { id: 'necrotic-shroud', dur: '1 min', quit: 'bonus', acts: lvlDmg('necrotic-shroud', 'Саван смерти', 'necro') },
                            note: 'существа в 10 футах, которые вас видят, пугаются до конца вашего следующего хода; раз в ход дополнительный урон некротической энергией, равный вашему уровню; прекратить можно бонусным действием',
                        }],
                }],
        },
    ],
};
export const firbolg = {
    id: 'firbolg', n: 'Фирболг', en: 'Firbolg', book: 'vgm', ...M,
    speed: { walk: 30 }, asi: { wis: 2, str: 1 }, langs: ['common', 'elvish', 'giant'],
    feats: [
        {
            id: 'firbolg-magic', n: 'Магия фирболгов', en: 'Firbolg Magic',
            spells: [sp('detect-magic', 'wis', { at: 1, use: 'short' }), sp('disguise-self', 'wis', { at: 1, use: 'short' })],
            note: '«Маскировка» может делать вас на 3 фута ниже',
        },
        {
            id: 'hidden-step', n: 'Незримая поступь', en: 'Hidden Step',
            acts: [{
                    id: 'hidden-step', cost: 'bonus', use: { n: 1, on: ['short', 'long'] },
                    eff: { id: 'hidden-step', dur: 'upto 1 round', end: ['attack', 'cast-dmg', 'cast-save'], cond: ['invisible'] },
                    note: 'невидимость до начала вашего следующего хода или пока вы не атакуете, не бросите урон и не заставите кого-то делать спасбросок',
                }],
        },
        { id: 'firbolg-powerful-build', n: 'Мощное телосложение', en: 'Powerful Build', mods: [{ k: 'carry.mul', v: 2 }] },
        { id: 'speech-of-beast-and-leaf', where: ['talk'], n: 'Язык зверей и листвы', en: 'Speech of Beast and Leaf', mods: [{ k: 'adv.check-cha', if: 'target:beast' }], note: 'ограниченное общение со зверями и растениями; преимущество на проверки Харизмы, чтобы повлиять на них' },
    ],
};
export const goliath = {
    id: 'goliath', n: 'Голиаф', en: 'Goliath', book: 'vgm', ...M,
    speed: { walk: 30 }, asi: { str: 2, con: 1 }, langs: ['common', 'giant'],
    feats: [
        skills('natural-athlete', 'Истинный атлет', 'Natural Athlete', ['athletics']),
        {
            id: 'stones-endurance', n: 'Выносливость камня', en: "Stone's Endurance",
            acts: [{ id: 'stones-endurance', cost: 'reaction', when: 'damage', use: { n: 1, on: 'short' }, roll: '1d12 + mod.con', less: 'roll', note: 'уменьшить полученный урон на выпавшую сумму' }],
        },
        { id: 'goliath-powerful-build', n: 'Сильные руки', en: 'Powerful Build', mods: [{ k: 'carry.mul', v: 2 }] },
        { ...resist('mountain-born', 'Рождённый в горах', 'Mountain Born', 'cold'), note: 'привыкли к высоте, даже выше 20 000 футов' },
    ],
};
export const kenku = {
    id: 'kenku', n: 'Кенку', en: 'Kenku', book: 'vgm', ...M,
    speed: { walk: 30 }, asi: { dex: 2, wis: 1 }, langs: ['common', 'auran'],
    feats: [
        { id: 'expert-forgery', n: 'Мастер подделок', en: 'Expert Forgery', mods: [{ k: 'adv.check', if: 'target:forgery' }] },
        { id: 'mimicry', where: ['talk'], n: 'Имитирование', en: 'Mimicry', note: 'вы можете говорить только имитацией слышанных звуков; Проницательность против вашего Обмана раскрывает подделку' },
    ],
    choose: [{ id: 'kenku-training', n: 'Подготовка кенку', from: { skills: ['acrobatics', 'deception', 'stealth', 'sleight'] }, count: 2 }],
    note: 'читает и пишет на Общем и Ауране, но говорить может только имитацией',
};
export const lizardfolk = {
    id: 'lizardfolk', n: 'Людоящер', en: 'Lizardfolk', book: 'vgm', ...M,
    speed: { walk: 30, swim: 30 }, asi: { con: 2, wis: 1 }, langs: ['common', 'draconic'],
    feats: [
        { id: 'bite', n: 'Укус', en: 'Bite', mods: [{ k: 'unarmed.die', v: 6 }, { k: 'unarmed.type.pierce' }], note: 'безоружный удар укусом: колющий урон 1к6 + мод. Силы' },
        { id: 'cunning-artisan', n: 'Умелый ремесленник', en: 'Cunning Artisan',
            acts: [
                { id: 'cunning-artisan', n: 'Умелый ремесленник: вещь', cost: 'free', when: 'rest-short', use: { n: 1, on: 'short' }, hook: 'give', give: { from: ['shield', 'club', 'javelin'], ask: 'Что смастерить?' }, note: 'на коротком отдыхе, нужны кинжал или другой нож и останки Маленького или большего существа' },
                { id: 'cunning-artisan-ammo', n: 'Умелый ремесленник: дротики или иглы', cost: 'free', when: 'rest-short', pay: [{ res: 'cunning-artisan' }], hook: 'give', give: { from: ['dart', 'blowgun-needle'], n: '1d4', ask: 'Дротики или иглы для трубки?' }, note: 'на коротком отдыхе: 1к4 штук вместо щита, дубинки или копья' },
            ],
            note: 'за короткий отдых из останков Маленького или большего зверя, конструкта, дракона, монстра или растения: щит, дубинка, метательное копьё или 1к4 дротиков или игл для духовой трубки' },
        { id: 'hold-breath', n: 'Задерживание дыхания', en: 'Hold Breath', note: 'можно не дышать 15 минут' },
        { id: 'natural-armor', n: 'Природный доспех', en: 'Natural Armor', mods: [{ k: 'ac.natural', v: '13 + mod.dex' }], note: 'КД 13 + мод. Ловкости без доспеха или если он даёт меньше; щит прибавляется как обычно' },
        {
            id: 'hungry-jaws', n: 'Голодная пасть', en: 'Hungry Jaws',
            res: [{ id: 'hungry-jaws-use', n: 'Голодная пасть', max: 1, on: 'short' }],
            acts: [
                { id: 'hungry-jaws', cost: 'bonus', pay: [{ res: 'hungry-jaws-use', keep: true }], atk: 'melee-weapon', hit: 'pb + mod.str', dmg: [{ d: '1d6 + mod.str', t: 'pierce' }], note: 'особая атака укусом; если попала — временные хиты, равные модификатору Телосложения (минимум 1)' },
                { id: 'hungry-jaws-thp', n: 'Голодная пасть: временные хиты', cost: 'free', when: 'my-hit', if: 'with:hungry-jaws', pay: [{ res: 'hungry-jaws-use' }], tgt: { self: 'only' }, thp: 'max(1, mod.con)', note: 'укус Голодной пасти попал: использование тратится сейчас, промах его не тратит' },
            ],
        },
    ],
    choose: [{ id: 'hunters-lore', n: 'Знания охотника', from: { skills: ['perception', 'survival', 'nature', 'stealth', 'animals'] }, count: 2 }],
};
export const tabaxi = {
    id: 'tabaxi', n: 'Табакси', en: 'Tabaxi', book: 'vgm', ...M,
    speed: { walk: 30, climb: 20 }, asi: { dex: 2, cha: 1 }, langs: ['common'],
    feats: [
        dark('tabaxi'),
        {
            id: 'felines-agility', n: 'Кошачье проворство', en: "Feline Agility",
            acts: [
                { id: 'felines-agility', cost: 'free', if: 'turn:own', use: { n: 1, on: ['short', 'long'] }, tgt: { self: 'only' }, eff: { id: 'felines-agility', dur: 'special', end: 'turn-end', mods: [{ k: 'speed.mul', v: 2 }] }, note: 'в бою в свой ход: скорость вдвое больше до конца хода; снова можно после хода, в который вы прошли 0 футов' },
                { id: 'felines-agility-back', n: 'Кошачье проворство: стоял на месте', cost: 'free', hook: 'regain', regain: { res: 'felines-agility' }, note: 'за этот ход вы не прошли ни фута: проворство снова готово' },
            ],
        },
        { id: 'cats-claws', n: 'Кошачьи когти', en: "Cat's Claws", mods: [{ k: 'unarmed.die', v: 4 }, { k: 'unarmed.type.slash' }], note: 'безоружный удар когтями: рубящий урон 1к4 + мод. Силы; скорость лазания 20 футов' },
        skills('cats-talent', 'Кошачьи способности', "Cat's Talent", ['perception', 'stealth']),
    ],
    choose: [{ id: 'tabaxi-language', n: 'Язык на выбор', from: { langs: 'any' }, count: 1 }],
};
export const triton = {
    id: 'triton', n: 'Тритон', en: 'Triton', book: 'vgm', ...M,
    speed: { walk: 30, swim: 30 }, asi: { str: 1, con: 1, cha: 1 }, langs: ['common', 'primordial'],
    feats: [
        dark('triton'),
        { id: 'amphibious', n: 'Амфибия', en: 'Amphibious', mods: [{ k: 'breathe.water' }] },
        {
            id: 'control-air-and-water', n: 'Управление воздухом и водой', en: 'Control Air and Water',
            spells: [once('fog-cloud', 'cha', 1), once('gust-of-wind', 'cha', 3), once('wall-of-water', 'cha', 5)],
        },
        { id: 'emissary-of-the-sea', n: 'Посланник моря', en: 'Emissary of the Sea', note: 'простые мысли можно передавать зверям, дышащим водой; они понимают вас, но вы их не обязательно' },
        resist('guardians-of-the-depths', 'Стражи глубин', 'Guardians of the Depths', 'cold'),
    ],
};
export const bugbear = {
    id: 'bugbear', n: 'Багбир', en: 'Bugbear', book: 'vgm', ...M,
    speed: { walk: 30 }, asi: { str: 2, dex: 1 }, langs: ['common', 'goblin'],
    feats: [
        dark('bugbear'),
        { id: 'long-limbed', n: 'Длинные конечности', en: 'Long-Limbed', mods: [{ k: 'reach', v: 5, if: 'turn:own' }], note: 'рукопашные атаки в ваш ход: досягаемость больше на 5 футов' },
        { id: 'bugbear-powerful-build', n: 'Мощное телосложение', en: 'Powerful Build', mods: [{ k: 'carry.mul', v: 2 }] },
        skills('sneaky', 'Скрытность', 'Sneaky', ['stealth']),
        {
            id: 'surprise-attack', n: 'Внезапное нападение', en: 'Surprise Attack',
            acts: [{ id: 'surprise-attack', cost: 'free', when: 'my-hit', if: 'turn:first & target:surprised', use: { n: 1, on: 'init' }, dmg: [{ d: '2d6', t: 'weapon' }], note: 'раз за бой, в ваш первый ход: ещё 2к6 урона' }],
        },
    ],
};
export const goblin = {
    id: 'goblin', n: 'Гоблин', en: 'Goblin', book: 'vgm', size: 'small', type: 'humanoid',
    speed: { walk: 30 }, asi: { dex: 2, con: 1 }, langs: ['common', 'goblin'],
    feats: [
        dark('goblin'),
        {
            id: 'fury-of-the-small', n: 'Разъярённая мелкота', en: 'Fury of the Small',
            acts: [{ id: 'fury-of-the-small', cost: 'free', when: 'my-hit', if: 'target:bigger', use: { n: 1, on: ['short', 'long'] }, dmg: [{ d: 'lvl', t: 'weapon' }], note: 'урон существу крупнее вас атакой или заклинанием: ещё столько, каков ваш уровень' },
                { id: 'fury-of-the-small-spell', n: 'Разъярённая мелкота: заклинанию', cost: 'free', when: 'cast-dmg', if: 'target:bigger', pay: [{ res: 'fury-of-the-small' }], hook: 'extra-dmg', dmg: [{ d: 'lvl', t: 'weapon' }], note: 'урон существу крупнее вас заклинанием: ещё столько, каков ваш уровень' }],
        },
        { id: 'nimble-escape', n: 'Шустрый побег', en: 'Nimble Escape',
            acts: [
                { id: 'nimble-disengage', n: 'Отход', cost: 'bonus', eff: { id: 'nimble-disengage', dur: 'special', end: 'turn-end' }, note: 'до конца хода ваше перемещение не провоцирует атак' },
                { id: 'nimble-hide', n: 'Засада', cost: 'bonus', note: 'проверка Ловкости (Скрытность), чтобы спрятаться' },
            ],
            note: 'действие Отход или Засада — бонусным действием в каждый ваш ход' },
    ],
};
export const hobgoblin = {
    id: 'hobgoblin', n: 'Хобгоблин', en: 'Hobgoblin', book: 'vgm', ...M,
    speed: { walk: 30 }, asi: { con: 2, int: 1 }, langs: ['common', 'goblin'],
    feats: [
        dark('hobgoblin'),
        { id: 'martial-training', n: 'Боевая подготовка', en: 'Martial Training', mods: [{ k: 'prof.armor.light' }], choose: [{ ...weaponPick('hobgoblin-weapons', 2, ['martial']), n: 'Два вида воинского оружия' }], note: 'владение двумя видами воинского оружия на выбор' },
        {
            id: 'saving-face', n: 'Сохранить лицо', en: 'Saving Face',
            acts: [{ id: 'saving-face', cost: 'free', when: ['miss', 'fail-check', 'fail-save'], use: { n: 1, on: ['short', 'long'] }, hook: 'add-to-roll', roll: 'n', upTo: { n: 5, ask: 'Сколько союзников видите в 30 футах?' }, note: 'если вы промахнулись, провалили проверку или спасбросок: бонус к броску, равный числу видимых союзников в 30 футах (не больше +5)' }],
        },
    ],
};
export const kobold = {
    id: 'kobold', n: 'Кобольд', en: 'Kobold', book: 'vgm', size: 'small', type: 'humanoid',
    speed: { walk: 30 }, asi: { dex: 2 }, langs: ['common', 'draconic'],
    feats: [
        dark('kobold'),
        {
            id: 'grovel-cower-and-beg', n: 'Склонись, съёжься и умоляй', en: 'Grovel, Cower, and Beg',
            acts: [{ id: 'grovel-cower-and-beg', cost: 'action', use: { n: 1, on: ['short', 'long'] }, range: 10, eff: { id: 'grovel-cower-and-beg', dur: 'next-turn-end' }, note: 'до конца вашего следующего хода атаки ваших союзников по врагам в 10 футах от вас, которых вы видите, — с преимуществом' }],
        },
        { id: 'pack-tactics', n: 'Тактика стаи', en: 'Pack Tactics', mods: [{ k: 'adv.attack', if: 'ally:near' }] },
        {
            id: 'kobold-sunlight-sensitivity', n: 'Чувствительность к солнечному свету', en: 'Sunlight Sensitivity',
            mods: [{ k: 'dis.attack', if: 'light:sun' }, { k: 'dis.skill-perception', if: 'light:sun & sense:sight' }],
        },
    ],
};
export const orc = {
    id: 'orc', n: 'Орк', en: 'Orc', book: 'erlw', ...M,
    speed: { walk: 30 }, asi: { str: 2, con: 1 }, langs: ['common', 'orc'],
    feats: [
        dark('orc'),
        { id: 'aggressive', n: 'Агрессивный', en: 'Aggressive', acts: [{ id: 'aggressive', cost: 'bonus', note: 'переместиться на полную скорость к видимому или слышимому врагу; закончить ближе к нему, чем начали' }] },
        { id: 'orc-powerful-build', n: 'Мощное телосложение', en: 'Powerful Build', mods: [{ k: 'carry.mul', v: 2 }] },
    ],
    choose: [{ id: 'primal-intuition', n: 'Чутьё дикаря', from: { skills: ['perception', 'survival', 'intimidation', 'medicine', 'nature', 'insight', 'animals'] }, count: 2 }],
};
export const yuanTiPureblood = {
    id: 'yuan-ti-pureblood', n: 'Чистокровный юань-ти', en: 'Yuan-ti Pureblood', book: 'vgm', ...M,
    speed: { walk: 30 }, asi: { cha: 2, int: 1 }, langs: ['common', 'draconic', 'abyssal'],
    feats: [
        dark('yuan-ti'),
        {
            id: 'innate-spellcasting', n: 'Врождённая магия', en: 'Innate Spellcasting',
            spells: [sp('poison-spray', 'cha'), saying(sp('animal-friendship', 'cha'), 'только на змей'), once('suggestion', 'cha', 3)],
            note: '«Дружба с животными» без ограничения, но только на змей',
        },
        { id: 'magic-resistance', n: 'Сопротивление магии', en: 'Magic Resistance', mods: [{ k: 'adv.save', if: 'vs:spell' }, { k: 'adv.save', if: 'vs:magic' }] },
        { id: 'poison-immunity', n: 'Иммунитет к яду', en: 'Poison Immunity', mods: [{ k: 'imm.poi' }, { k: 'cimm.poisoned' }] },
    ],
};
export const vgm = [aasimar, firbolg, goliath, kenku, lizardfolk, tabaxi, triton, bugbear, goblin, hobgoblin, kobold, orc, yuanTiPureblood];
