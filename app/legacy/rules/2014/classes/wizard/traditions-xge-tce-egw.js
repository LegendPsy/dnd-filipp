// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/wizard/traditions-xge-tce-egw.js
import { weapons } from '../../../2014/items/weapons.js';
const WIZARD = 'wizard';
const CANTRIPS = { dur: 'next-turn-end', mods: [{ k: 'only.cantrip' }] };
const SONG = 'armor:none|light & !shield';
export const warMagic = {
    id: 'war-magic', n: 'Военная магия', en: 'War Magic', book: 'xge', page: 59, cls: WIZARD,
    levels: { 2: ['arcane-deflection', 'tactical-wit'], 6: ['power-surge'], 10: ['durable-magic'], 14: ['deflecting-shroud'] },
    feats: [
        {
            id: 'arcane-deflection', n: 'Магическое отражение', en: 'Arcane Deflection',
            acts: [
                { id: 'arcane-deflection', n: 'Магическое отражение: КД', cost: 'reaction', when: 'hit', roll: '2', eff: CANTRIPS, note: '+2 к КД против этой атаки; до конца вашего следующего хода — только заговоры' },
                { id: 'arcane-deflection-save', n: 'Магическое отражение: спасбросок', cost: 'reaction', when: 'fail-save', roll: '4', hook: 'add-to-roll', eff: CANTRIPS, note: '+4 к этому спасброску; до конца вашего следующего хода — только заговоры' },
            ],
        },
        { id: 'tactical-wit', n: 'Тактическая смекалка', en: 'Tactical Wit', mods: [{ k: 'init', v: 'max(0, mod.int)' }] },
        {
            id: 'power-surge', n: 'Всплеск мощи', en: 'Power Surge',
            res: [{ id: 'power-surge', n: 'Магические всплески', max: 'max(1, mod.int)', on: 'never', gain: true }],
            mods: [{ k: 'back.power-surge.long-set', v: 1 }, { k: 'back.power-surge.short-empty', v: 1 }],
            acts: [{ id: 'power-surge', n: 'Всплеск мощи', cost: 'free', when: 'cast-dmg', if: 'cls:wizard', pay: [{ res: 'power-surge' }], turnOnce: 'power-surge', hook: 'extra-dmg', dmg: [{ d: 'clvl / 2', t: 'force' }], note: 'раз в ход, урон заклинанием волшебника' },
                { id: 'power-surge-store', n: 'Поглотить всплеск', cost: 'free', when: 'cast', if: 'spell:dispel-magic|counterspell', hook: 'regain-one', note: 'когда Рассеивание магии или Контрзаклинание прервали заклинание: +1 всплеск' }],
            note: 'после продолжительного отдыха всплеск ровно один',
        },
        { id: 'durable-magic', n: 'Стойкая магия', en: 'Durable Magic', mods: [{ k: 'ac', v: 2, if: 'conc' }, { k: 'save.all', v: 2, if: 'conc' }] },
        {
            id: 'deflecting-shroud', n: 'Отражающий покров', en: 'Deflecting Shroud', lifts: ['arcane-deflection'],
            acts: [{ id: 'deflecting-shroud', n: 'Отражающий покров', cost: 'free', when: ['hit', 'fail-save'], range: 60, tgt: { n: 3 }, dmg: [{ d: 'clvl / 2', t: 'force' }], note: 'вместе с Магическим отражением' }],
        },
    ],
};
const weaponName = (id) => { var _a; return ((_a = weapons.find((w) => w.id === id)) === null || _a === void 0 ? void 0 : _a.n) || id; };
const ONE_HANDED = ['club', 'dagger', 'handaxe', 'javelin', 'light-hammer', 'mace', 'quarterstaff', 'sickle', 'spear', 'battleaxe', 'flail', 'longsword', 'morningstar', 'rapier', 'scimitar', 'shortsword', 'trident', 'war-pick', 'warhammer', 'whip'];
export const bladesinging = {
    id: 'bladesinging', n: 'Песнь клинка', en: 'Bladesinging', book: 'tce', page: 76, cls: WIZARD,
    levels: { 2: ['training-in-war-and-song', 'bladesong'], 6: ['bladesinger-extra-attack'], 10: ['song-of-defense'], 14: ['song-of-victory'] },
    feats: [
        {
            id: 'training-in-war-and-song', n: 'Тренировка войны и песни', en: 'Training in War and Song',
            mods: [{ k: 'prof.armor.light' }, { k: 'skill.prof.performance' }],
            choose: [{ id: 'bladesong-weapon', n: 'Оружие', from: { opts: ONE_HANDED.map((id) => ({ id: `bladesong-${id}`, n: weaponName(id), mods: [{ k: `prof.weapon.${id}` }] })) } }],
            note: 'Выступлением, если уже владеете, ничего не добавляется',
        },
        {
            id: 'bladesong', n: 'Песнь клинка', en: 'Bladesong',
            acts: [{
                    id: 'bladesong', n: 'Песнь клинка', cost: 'bonus', use: { n: 'pb', on: 'long' }, if: SONG,
                    eff: {
                        id: 'bladesong', dur: '1 min', end: ['incapacitated', 'don-bulk', 'attack-two-hands'],
                        mods: [
                            { k: 'ac', v: 'max(1, mod.int)', if: SONG },
                            { k: 'speed.walk.add', v: 10, if: SONG },
                            { k: 'adv.skill-acrobatics', if: SONG },
                            { k: 'save.conc', v: 'max(1, mod.int)', if: SONG },
                        ],
                    },
                    note: 'кончается от недееспособности, среднего или тяжёлого доспеха, щита, атаки оружием двумя руками',
                }],
        },
        { id: 'bladesinger-extra-attack', n: 'Дополнительная атака', en: 'Extra Attack', mods: [{ k: 'attacks', v: 2 }, { k: 'cantrip.attack' }], note: 'одну из атак можно заменить заговором' },
        {
            id: 'song-of-defense', n: 'Песнь защиты', en: 'Song of Defense',
            acts: [{ id: 'song-of-defense', n: 'Песнь защиты', cost: 'reaction', when: 'damage', if: 'act:bladesong', pay: [{ slot: 'any' }], less: '5 * slot', note: 'урон меньше на 5 × круг ячейки' }],
        },
        { id: 'song-of-victory', n: 'Песнь победы', en: 'Song of Victory', lifts: ['bladesong'], mods: [{ k: 'dmg.melee-weapon', v: 'max(1, mod.int)', if: 'act:bladesong' }] },
    ],
};
export const orderOfScribes = {
    id: 'order-of-scribes', n: 'Орден писцов', en: 'Order of Scribes', book: 'tce', page: 77, cls: WIZARD,
    levels: { 2: ['wizardly-quill', 'awakened-spellbook'], 6: ['manifest-mind'], 10: ['master-scrivener'], 14: ['one-with-the-word'] },
    feats: [
        {
            id: 'wizardly-quill', n: 'Волшебное перо', en: 'Wizardly Quill',
            acts: [{ id: 'wizardly-quill', n: 'Волшебное перо', cost: 'bonus', spot: 'window', note: 'переписать заклинание в книгу — 2 минуты за круг вместо 2 часов (золото то же)' }],
        },
        {
            id: 'awakened-spellbook', n: 'Пробуждённая книга заклинаний', en: 'Awakened Spellbook',
            acts: [{ id: 'awakened-type', n: 'Другой вид урона', cost: 'free', when: 'cast', if: 'cls:wizard & lvl:1 & has:dmg', alter: [{ k: 'dmg.type', v: 'book' }], note: 'заклинание волшебника ячейкой: вид урона — из другого заклинания книги того же круга, что и ячейка' }, { id: 'awakened-ritual', n: 'Быстрый ритуал', cost: 'free', spot: 'window', use: { n: 1, on: 'long' }, note: 'ритуал за обычное время накладывания, без 10 минут' }],
            note: 'книга — фокусировка; вид урона можно сменить на вид из другого заклинания книги того же круга, что и ячейка',
        },
        {
            id: 'manifest-mind', n: 'Пробуждение разума', en: 'Manifest Mind',
            acts: [
                { id: 'manifest-mind', n: 'Проявить разум', cost: 'bonus', range: 60, use: { n: 1, on: 'long' }, payAlt: [{ slot: 'any' }], eff: { dur: 'special', quit: 'bonus', acts: [{ id: 'manifest-mind-move', n: 'Сдвинуть дух книги', cost: 'bonus', range: 300, note: 'до 30 футов в свободное место, которое видите вы или он; сквозь существ, но не сквозь предметы' }] }, note: 'пропадает дальше 300 футов, от «Рассеивания магии», если книга уничтожена; отпустить — бонусным действием' },
                { id: 'manifest-mind-cast', n: 'Заклинание из места разума', cost: 'free', spot: 'window', when: 'cast', if: 'cls:wizard & act:manifest-mind', use: { n: 'pb', on: 'long' }, note: 'заклинание волшебника в свой ход — как из места духа книги' },
            ],
        },
        {
            id: 'master-scrivener', n: 'Мастер скриптория', en: 'Master Scrivener',
            choose: [{ id: 'scrivener-spell', n: 'Заклинание на свитке', from: { spells: { lists: ['wizard'], lvl: [1, 2], book: true, time: 'action' } }, count: { 10: 1 }, swap: 'act', use: { n: 1, on: 'long' }, up: 1 }],
            acts: [{ id: 'master-scrivener', n: 'Написать свиток', cost: 'free', when: 'rest-long', spot: 'window', use: { n: 1, on: 'long' }, hook: 'pick-spell', pick: 'scrivener-spell', note: 'в конце продолжительного отдыха: заклинание 1–2 круга из книги со временем 1 действие, на круг выше; прочитать его можно один раз без ячейки, оно стоит среди заклинаний; читаете только вы, действием; пропадает после накладывания или следующего продолжительного отдыха' }],
        },
        {
            id: 'one-with-the-word', n: 'Единство со словом', en: 'One with the Word',
            mods: [{ k: 'adv.skill-arcana' }],
            acts: [{ id: 'one-with-the-word', n: 'Единство со словом', cost: 'reaction', spot: 'window', when: 'damage', if: 'act:manifest-mind', ends: 'manifest-mind', use: { n: 1, on: 'long' }, roll: '3d6', less: 'all', note: 'только когда дух книги проявлен; весь урон этого удара пропадает; книга теряет заклинания суммой кругов не меньше выпавшего' }],
        },
    ],
};
const DUNAMANCY = [
    'sapping-sting', 'gift-of-alacrity', 'magnify-gravity', 'fortunes-favor', 'immovable-object', 'wristpocket', 'pulse-wave', 'gravity-sinkhole',
    'temporal-shunt', 'gravity-fissure', 'tether-essence', 'dark-star', 'reality-break', 'ravenous-void', 'time-ravage',
];
const dunamancy = DUNAMANCY.map((id) => ({ id, how: 'list', cls: WIZARD }));
export const chronurgyMagic = {
    id: 'chronurgy-magic', n: 'Магия хронургии', en: 'Chronurgy Magic', book: 'egw', page: 184, cls: WIZARD,
    levels: { 2: ['chronal-shift', 'temporal-awareness'], 6: ['momentary-stasis'], 10: ['arcane-abeyance'], 14: ['convergent-future'] },
    feats: [
        {
            id: 'chronal-shift', n: 'Хроно-сдвиг', en: 'Chronal Shift',
            res: [{ id: 'chronal-shift', n: 'Хроно-сдвиг', max: 2, on: 'long' }],
            acts: [
                { id: 'chronal-shift', n: 'Хроно-сдвиг: чужой бросок', cost: 'reaction', when: ['other-roll', 'hit', 'ally-hit'], range: 30, pay: [{ res: 'chronal-shift' }], note: 'видимое существо бросает заново; после броска, зная исход; берётся второй бросок' },
                { id: 'chronal-shift-self', n: 'Хроно-сдвиг: свой бросок', cost: 'reaction', when: ['miss', 'fail-check', 'fail-save'], pay: [{ res: 'chronal-shift' }], hook: 'reroll-fail', note: 'к20 заново, берётся второй бросок' },
            ],
            spells: dunamancy,
            note: 'заклинания дунамантии («Руководство исследователя Уайлдмаунта») входят в ваш список: пятнадцать, от заговора до 9 круга',
        },
        { id: 'temporal-awareness', n: 'Вневременная осведомлённость', en: 'Temporal Awareness', mods: [{ k: 'init', v: 'max(0, mod.int)' }] },
        {
            id: 'momentary-stasis', n: 'Кратковременный стазис', en: 'Momentary Stasis',
            acts: [{ id: 'momentary-stasis', n: 'Кратковременный стазис', cost: 'action', range: 60, tgt: { n: 1 }, use: { n: 'max(1, mod.int)', on: 'long' }, save: { ab: 'con' }, cond: [{ id: 'incapacitated', dur: 'next-turn-end' }], note: 'Большое или меньше; скорость 0; кончается от урона' }],
        },
        {
            id: 'arcane-abeyance', n: 'Сжатие магии', en: 'Arcane Abeyance',
            acts: [{ id: 'arcane-abeyance', n: 'Сжатие магии', cost: 'free', when: 'cast', if: 'lvl:1 & !lvl:5', use: { n: 1, on: 'short' }, hook: 'bead', alter: [{ k: 'bead' }], eff: { dur: '1 h' }, note: 'ячейка 4 круга и ниже; бусина держится 1 час' }],
        },
        {
            id: 'convergent-future', n: 'Вероятное будущее', en: 'Convergent Future',
            acts: [{ id: 'convergent-future', n: 'Вероятное будущее', cost: 'reaction', when: ['other-roll', 'hit', 'ally-hit', 'check-or-save'], range: 60, exh: 1, note: 'к броску любого видимого существа и к своему: успех ровно впритык или провал на 1; ступень истощения снимает только продолжительный отдых' }],
        },
    ],
};
export const graviturgyMagic = {
    id: 'graviturgy-magic', n: 'Магия гравитургии', en: 'Graviturgy Magic', book: 'egw', page: 185, cls: WIZARD,
    levels: { 2: ['adjust-density'], 6: ['gravity-well'], 10: ['violent-attraction'], 14: ['event-horizon'] },
    feats: [
        {
            id: 'adjust-density', n: 'Управление тяжестью', en: 'Adjust Density',
            acts: [{ id: 'adjust-density', n: 'Управление тяжестью', cost: 'action', range: 30, tgt: { n: 1, self: true },
                    eff: {
                        id: 'adjust-density', dur: '1 min', conc: true, ask: 'легче или тяжелее?',
                        pick: [
                            { id: 'light', n: 'Легче', mods: [{ k: 'speed.walk.add', v: 10 }, { k: 'say.speed', v: 'прыжок вдвое дальше' }, { k: 'dis.check-str' }, { k: 'dis.save-str' }] },
                            { id: 'heavy', n: 'Тяжелее', mods: [{ k: 'speed.walk.add', v: -10 }, { k: 'adv.check-str' }, { k: 'adv.save-str' }] },
                        ],
                    },
                    note: 'легче: прыжок вдвое дальше. Большое или меньше (Огромное с 10 уровня)' }],
            spells: dunamancy,
            note: 'заклинания дунамантии («Руководство исследователя Уайлдмаунта») входят в ваш список: пятнадцать, от заговора до 9 круга',
        },
        { id: 'gravity-well', n: 'Гравитационный колодец', en: 'Gravity Well', mods: [{ k: 'say.spell', v: 'попали, цель провалила спасбросок или согласна — можно сдвинуть её на 5 футов' }], note: 'после заклинания на существо (согласное, попали атакой или провалило спасбросок) — сдвинуть его на 5 футов в свободное место' },
        {
            id: 'violent-attraction', n: 'Агрессивное притяжение', en: 'Violent Attraction',
            acts: [{ id: 'violent-attraction', n: 'Агрессивное притяжение', cost: 'reaction', when: 'ally-hit', range: 60, use: { n: 'max(1, mod.int)', on: 'long' }, dmg: [{ d: '1d10', t: 'weapon' }], note: 'видимое существо в 60 футах попало атакой оружием: её урон больше' },
                { id: 'violent-attraction-fall', n: 'Агрессивное притяжение: падение', cost: 'reaction', when: 'fall', pay: [{ res: 'violent-attraction' }], range: 60, dmg: [{ d: '2d10', t: 'blunt' }], note: 'видимое существо в 60 футах получает урон от падения: он больше' }],
        },
        {
            id: 'event-horizon', n: 'Горизонт событий', en: 'Event Horizon',
            acts: [{
                    id: 'event-horizon', n: 'Горизонт событий', cost: 'action', use: { n: 1, on: 'long' }, payAlt: [{ slot: 3 }],
                    range: 'self', area: { shape: 'emanation', size: 30 },
                    eff: {
                        id: 'event-horizon', dur: '1 min', conc: true,
                        acts: [{ id: 'event-horizon-pull', n: 'Горизонт событий: враг начал ход', cost: 'free', save: { ab: 'str', half: true }, dmg: [{ d: '2d10', t: 'force' }], note: 'враг начинает ход в 30 футах; провал — скорость 0 до начала его следующего хода; успех — половина урона, перемещение втрое дороже' }],
                    },
                    note: 'каждый враг, начинающий ход в 30 футах; провал — скорость 0; успех — половина урона, перемещение втрое дороже',
                }],
        },
    ],
};
export const traditionsOther = [warMagic, bladesinging, orderOfScribes, chronurgyMagic, graviturgyMagic];
