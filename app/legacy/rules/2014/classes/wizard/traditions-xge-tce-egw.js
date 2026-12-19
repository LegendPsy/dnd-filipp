// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/classes/wizard/traditions-xge-tce-egw.js
import { weapons } from '../../../2014/items/weapons.js';
const WIZARD = 'wizard';
export const warMagic = {
    id: 'war-magic', n: 'Военная магия', en: 'War Magic', book: 'xge', page: 59, cls: WIZARD,
    levels: { 2: ['arcane-deflection', 'tactical-wit'], 6: ['power-surge'], 10: ['durable-magic'], 14: ['deflecting-shroud'] },
    feats: [
        {
            id: 'arcane-deflection', n: 'Магическое отражение', en: 'Arcane Deflection',
            acts: [{ id: 'arcane-deflection', n: 'Магическое отражение', cost: 'reaction', when: ['hit', 'fail-save'], note: '+2 к КД против этой атаки или +4 к этому спасброску; до конца следующего хода — только заговоры' }],
        },
        { id: 'tactical-wit', n: 'Тактическая смекалка', en: 'Tactical Wit', mods: [{ k: 'init', v: 'mod.int' }] },
        {
            id: 'power-surge', n: 'Всплеск мощи', en: 'Power Surge',
            res: [{ id: 'power-surge', n: 'Магические всплески', max: 'max(1, mod.int)', on: 'never' }],
            mods: [{ k: 'back.power-surge.long', v: 1 }, { k: 'back.power-surge.short-empty', v: 1 }],
            acts: [{ id: 'power-surge', n: 'Всплеск мощи', cost: 'free', when: 'cast-dmg', if: 'cls:wizard', pay: [{ res: 'power-surge' }], hook: 'extra-dmg', dmg: [{ d: 'clvl / 2', t: 'force' }], note: 'раз в ход, урон заклинанием волшебника' }],
            note: 'всплеск за успешные «Рассеивание магии» и «Контрзаклинание» — вручную (res.set); после продолжительного отдыха всплеск ровно один',
        },
        { id: 'durable-magic', n: 'Стойкая магия', en: 'Durable Magic', mods: [{ k: 'ac', v: 2, if: 'conc' }, { k: 'save.all', v: 2, if: 'conc' }] },
        {
            id: 'deflecting-shroud', n: 'Отражающий покров', en: 'Deflecting Shroud',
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
            note: 'Выступлением, если уже владеешь, ничего не добавляется',
        },
        {
            id: 'bladesong', n: 'Песнь клинка', en: 'Bladesong',
            acts: [{
                    id: 'bladesong', n: 'Песнь клинка', cost: 'bonus', use: { n: 'pb', on: 'long' }, if: 'armor:none|light & !shield',
                    eff: {
                        id: 'bladesong', dur: '1 min',
                        mods: [
                            { k: 'ac', v: 'max(1, mod.int)', if: 'armor:none|light & !shield' },
                            { k: 'speed.walk.add', v: 10 },
                            { k: 'adv.skill-acrobatics' },
                            { k: 'save.con', v: 'max(1, mod.int)', if: 'vs:concentration' },
                        ],
                    },
                    note: 'кончается от недееспособности, среднего или тяжёлого доспеха, щита, атаки оружием двумя руками',
                }],
        },
        { id: 'bladesinger-extra-attack', n: 'Дополнительная атака', en: 'Extra Attack', mods: [{ k: 'attacks', v: 2 }], note: 'одну из атак можно заменить заговором' },
        {
            id: 'song-of-defense', n: 'Песнь защиты', en: 'Song of Defense',
            acts: [{ id: 'song-of-defense', n: 'Песнь защиты', cost: 'reaction', when: 'damage', if: 'act:bladesong', pay: [{ slot: 'any' }], note: 'урон меньше на 5 × круг ячейки' }],
        },
        { id: 'song-of-victory', n: 'Песнь победы', en: 'Song of Victory', mods: [{ k: 'dmg.melee-weapon', v: 'max(1, mod.int)', if: 'act:bladesong' }] },
    ],
};
export const orderOfScribes = {
    id: 'order-of-scribes', n: 'Орден писцов', en: 'Order of Scribes', book: 'tce', page: 77, cls: WIZARD,
    levels: { 2: ['wizardly-quill', 'awakened-spellbook'], 6: ['manifest-mind'], 10: ['master-scrivener'], 14: ['one-with-the-word'] },
    feats: [
        {
            id: 'wizardly-quill', n: 'Волшебное перо', en: 'Wizardly Quill',
            acts: [{ id: 'wizardly-quill', n: 'Волшебное перо', cost: 'bonus', note: 'переписать заклинание в книгу — 2 минуты за круг вместо 2 часов (золото то же)' }],
        },
        {
            id: 'awakened-spellbook', n: 'Пробуждённая книга заклинаний', en: 'Awakened Spellbook',
            acts: [{ id: 'awakened-ritual', n: 'Быстрый ритуал', cost: 'free', use: { n: 1, on: 'long' }, note: 'ритуал за обычное время накладывания, без 10 минут' }],
            note: 'книга — фокусировка; вид урона можно сменить на вид из другого заклинания книги того же круга, что и ячейка',
        },
        {
            id: 'manifest-mind', n: 'Пробуждение разума', en: 'Manifest Mind',
            acts: [
                { id: 'manifest-mind', n: 'Проявить разум', cost: 'bonus', range: 60, use: { n: 1, on: 'long' }, payAlt: [{ slot: 'any' }], note: 'пропадает дальше 300 футов, от «Рассеивания магии», если книга уничтожена' },
                { id: 'manifest-mind-cast', n: 'Заклинание из места разума', cost: 'free', when: 'cast', if: 'cls:wizard', use: { n: 'pb', on: 'long' }, note: 'заклинание волшебника в свой ход — как из места духа книги' },
            ],
        },
        {
            id: 'master-scrivener', n: 'Мастер скриптория', en: 'Master Scrivener',
            acts: [{ id: 'master-scrivener', n: 'Написать свиток', cost: 'free', when: 'rest-long', note: 'заклинание 1–2 круга из книги, на круг выше; понятен только тебе' }],
        },
        {
            id: 'one-with-the-word', n: 'Единство со словом', en: 'One with the Word',
            mods: [{ k: 'adv.skill-arcana' }],
            acts: [{ id: 'one-with-the-word', n: 'Единство со словом', cost: 'reaction', when: 'damage', use: { n: 1, on: 'long' }, roll: '3d6', note: 'только когда дух книги проявлен; книга теряет заклинания суммой кругов не меньше выпавшего' }],
        },
    ],
};
export const chronurgyMagic = {
    id: 'chronurgy-magic', n: 'Магия хронургии', en: 'Chronurgy Magic', book: 'egw', page: 184, cls: WIZARD,
    levels: { 2: ['chronal-shift', 'temporal-awareness'], 6: ['momentary-stasis'], 10: ['arcane-abeyance'], 14: ['convergent-future'] },
    feats: [
        {
            id: 'chronal-shift', n: 'Хроно-сдвиг', en: 'Chronal Shift',
            acts: [{ id: 'chronal-shift', n: 'Хроно-сдвиг', cost: 'reaction', when: 'other-roll', range: 30, use: { n: 2, on: 'long' }, note: 'после броска, зная исход; берётся второй бросок' }],
            note: 'традиции доступны заклинания дунамантии («Руководство исследователя Уайлдмаунта»)',
        },
        { id: 'temporal-awareness', n: 'Вневременная осведомлённость', en: 'Temporal Awareness', mods: [{ k: 'init', v: 'mod.int' }] },
        {
            id: 'momentary-stasis', n: 'Кратковременный стазис', en: 'Momentary Stasis',
            acts: [{ id: 'momentary-stasis', n: 'Кратковременный стазис', cost: 'action', range: 60, tgt: { n: 1 }, use: { n: 'max(1, mod.int)', on: 'long' }, save: { ab: 'con' }, cond: [{ id: 'incapacitated' }], note: 'Большое или меньше; скорость 0; кончается от урона' }],
        },
        {
            id: 'arcane-abeyance', n: 'Сжатие магии', en: 'Arcane Abeyance',
            acts: [{ id: 'arcane-abeyance', n: 'Сжатие магии', cost: 'free', when: 'cast', if: 'lvl:1 & !lvl:5', use: { n: 1, on: 'short' }, note: 'ячейка 4 круга и ниже; бусина держится 1 час' }],
        },
        {
            id: 'convergent-future', n: 'Вероятное будущее', en: 'Convergent Future',
            acts: [{ id: 'convergent-future', n: 'Вероятное будущее', cost: 'reaction', when: 'other-roll', range: 60, note: 'успех ровно впритык или провал на 1; ты получаешь ступень истощения (exh.set)' }],
        },
    ],
};
export const graviturgyMagic = {
    id: 'graviturgy-magic', n: 'Магия гравитургии', en: 'Graviturgy Magic', book: 'egw', page: 185, cls: WIZARD,
    levels: { 2: ['adjust-density'], 6: ['gravity-well'], 10: ['violent-attraction'], 14: ['event-horizon'] },
    feats: [
        {
            id: 'adjust-density', n: 'Управление тяжестью', en: 'Adjust Density',
            acts: [{ id: 'adjust-density', n: 'Управление тяжестью', cost: 'action', range: 30, tgt: { n: 1 }, eff: { id: 'adjust-density', dur: '1 min', conc: true }, note: 'Большое или меньше (Огромное с 10 уровня)' }],
            note: 'традиции доступны заклинания дунамантии («Руководство исследователя Уайлдмаунта»)',
        },
        { id: 'gravity-well', n: 'Гравитационный колодец', en: 'Gravity Well', note: 'после заклинания на существо — сдвинуть его на 5 футов в свободное место' },
        {
            id: 'violent-attraction', n: 'Агрессивное притяжение', en: 'Violent Attraction',
            acts: [{ id: 'violent-attraction', n: 'Агрессивное притяжение', cost: 'reaction', when: ['ally-hit', 'fall'], range: 60, use: { n: 'max(1, mod.int)', on: 'long' }, dmg: [{ d: '1d10', t: 'weapon' }], note: 'при падении вместо этого +2к10 урона от падения' }],
        },
        {
            id: 'event-horizon', n: 'Горизонт событий', en: 'Event Horizon',
            acts: [{
                    id: 'event-horizon', n: 'Горизонт событий', cost: 'action', use: { n: 1, on: 'long' }, payAlt: [{ slot: 3 }],
                    area: { shape: 'emanation', size: 30 }, save: { ab: 'str' }, dmg: [{ d: '2d10', t: 'force' }],
                    eff: { id: 'event-horizon', dur: '1 min', conc: true },
                    note: 'каждый враг, начинающий ход в 30 футах; провал — скорость 0; успех — половина урона, перемещение втрое дороже',
                }],
        },
    ],
};
export const traditionsOther = [warMagic, bladesinging, orderOfScribes, chronurgyMagic, graviturgyMagic];
