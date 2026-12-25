// Другие драконорождённые (последняя сверка, шаг 6а): хроматический, самоцветный и металлический из «Сокровищницы драконов
// Физбана» (FTD, стр. 10–12) и две разновидности Уайлдмаунта (EGW, стр. 168). Для черт и вещей все они драконорождённые (kin).

import { dark, resist, modernRace, PB_DAY } from './parts.js';
import { dragonborn } from './phb.js';

const KIN = ['dragonborn'];
const DAY = { n: 1, on: 'long' };
const SELF = { self: 'only' };
const DC = '8 + mod.con + pb';
const LINE = { shape: 'line', size: 30, w: 5 };
const CONE = { shape: 'cone', size: 15 };

/**
 * Драконорождённый Физбана: выдох вместо одной атаки, по бонусу мастерства раз, и сопротивление своему виду урона.
 * @param {string} kind chromatic | gem | metallic @param {string} n @param {string} en @param {number} page
 * @param {string[][]} kinds предки: id, название, по-английски, вид урона @param {any} area @param {any[]} more
 */
const fizban = (kind, n, en, page, kinds, area, more) => modernRace('ftd', `dragonborn-${kind}`, `dragonborn-${kind}`, n, en, page, {
  kin: KIN,
  feats: [
    {
      id: `breath-weapon-${kind}`, n: 'Оружие дыхания', en: 'Breath Weapon',
      acts: [{
        id: `breath-weapon-${kind}`, cost: 'action', instead: 'attack', if: 'turn:own', use: PB_DAY, range: 'self', area,
        save: { ab: 'dex', dc: DC, half: true }, dmg: [{ d: '(step(lvl, 1:1, 5:2, 11:3, 17:4))d10', t: `$${kind}-ancestry.dmg` }],
        note: 'вместо одной атаки действия Атака',
      }],
    },
    { id: 'draconic-resistance', n: 'Сопротивление урону', en: 'Draconic Resistance', mods: [{ k: `res.$${kind}-ancestry.dmg` }] },
    ...more,
  ],
  choose: [{ id: `${kind}-ancestry`, n: 'Дракон-предок', from: { opts: kinds.map(([id, w, e, dmg]) => ({ id, n: w, en: `${e} Dragon`, data: { dmg } })) } }],
});

const breathId = (/** @type {any} */ f) => f.id === 'breath-weapon';
/** Драконорождённый Уайлдмаунта: предок и выдох из «Книги игрока», но без сопротивления урону. @param {string} id @param {string} n @param {string} en @param {any} asi @param {any} own */
const wildemount = (id, n, en, asi, own) => ({
  id: `dragonborn-${id}`, n, en, book: 'egw', page: 168, kin: KIN, size: 'medium', type: 'humanoid', speed: { walk: 30 }, asi, langs: ['common', 'draconic'],
  choose: dragonborn.choose,
  feats: [dark(`dragonborn-${id}`), own, dragonborn.feats.find(breathId)],
});

/** @type {any[]} */
export const dragons = [
  fizban('chromatic', 'Драконорождённый (хроматический)', 'Dragonborn (Chromatic)', 10, [
    ['black', 'Чёрный', 'Black', 'acid'], ['blue', 'Синий', 'Blue', 'elec'], ['green', 'Зелёный', 'Green', 'poi'], ['red', 'Красный', 'Red', 'fire'], ['white', 'Белый', 'White', 'cold'],
  ], LINE, [{
    id: 'chromatic-warding', n: 'Хроматическая защита', en: 'Chromatic Warding',
    acts: [{ id: 'chromatic-warding', cost: 'action', at: 5, use: DAY, tgt: SELF, eff: { id: 'chromatic-warding', dur: '1 min', mods: [{ k: 'imm.$chromatic-ancestry.dmg' }] }, note: 'минуту вы невосприимчивы к урону своего предка' }],
  }]),
  fizban('gem', 'Драконорождённый (самоцветный)', 'Dragonborn (Gem)', 11, [
    ['amethyst', 'Аметистовый', 'Amethyst', 'force'], ['crystal', 'Хрустальный', 'Crystal', 'rad'], ['emerald', 'Изумрудный', 'Emerald', 'psy'], ['sapphire', 'Сапфировый', 'Sapphire', 'snd'], ['topaz', 'Топазовый', 'Topaz', 'necro'],
  ], CONE, [
    { id: 'psionic-mind', where: ['talk'], n: 'Псионический разум', en: 'Psionic Mind', note: 'мысленно говорите с видимым существом в 30 футах; общий язык не нужен, но хоть один язык оно понимать должно' },
    {
      id: 'gem-flight', n: 'Самоцветный полёт', en: 'Gem Flight',
      acts: [{ id: 'gem-flight', cost: 'bonus', at: 5, use: DAY, tgt: SELF, eff: { id: 'gem-flight', dur: '1 min', mods: [{ k: 'speed.fly', v: 'speed.walk' }, { k: 'hover' }] }, note: 'минуту призрачные крылья: летаете со скоростью ходьбы и парите' }],
    },
  ]),
  fizban('metallic', 'Драконорождённый (металлический)', 'Dragonborn (Metallic)', 12, [
    ['brass', 'Латунный', 'Brass', 'fire'], ['bronze', 'Бронзовый', 'Bronze', 'elec'], ['copper', 'Медный', 'Copper', 'acid'], ['gold', 'Золотой', 'Gold', 'fire'], ['silver', 'Серебряный', 'Silver', 'cold'],
  ], CONE, [{
    id: 'metallic-breath-weapon', n: 'Металлическое дыхание', en: 'Metallic Breath Weapon',
    acts: [
      { id: 'metallic-breath-weapon', n: 'Металлическое дыхание: обессилить', cost: 'action', at: 5, instead: 'attack', if: 'turn:own', use: DAY, range: 'self', area: CONE, save: { ab: 'con', dc: DC }, cond: [{ id: 'incapacitated', dur: '1 round' }], note: 'вместо одной атаки действия Атака; провал — недееспособны до начала вашего следующего хода' },
      { id: 'repulsion-breath', n: 'Металлическое дыхание: оттолкнуть', cost: 'action', at: 5, instead: 'attack', if: 'turn:own', pay: [{ res: 'metallic-breath-weapon' }], range: 'self', area: CONE, save: { ab: 'str', dc: DC }, cond: [{ id: 'prone' }], note: 'вместо одной атаки действия Атака; провал — отброшены от вас на 20 футов и сбиты с ног' },
    ],
  }]),
  wildemount('draconblood', 'Драконорождённый (драконья кровь)', 'Dragonborn (Draconblood)', { int: 2, cha: 1 }, {
    id: 'forceful-presence', where: ['talk'], n: 'Властное присутствие', en: 'Forceful Presence',
    acts: [{
      id: 'forceful-presence', cost: 'free', use: { n: 1, on: ['short', 'long'] }, tgt: SELF,
      eff: { id: 'forceful-presence', dur: '1 round', once: true, mods: [{ k: 'adv.skill-intimidation' }, { k: 'adv.skill-persuasion' }] },
      note: 'до броска: ваша следующая проверка Харизмы (Запугивание или Убеждение) с преимуществом',
    }],
  }),
  wildemount('ravenite', 'Драконорождённый (равенит)', 'Dragonborn (Ravenite)', { str: 2, con: 1 }, {
    id: 'vengeful-assault', n: 'Мстительный выпад', en: 'Vengeful Assault',
    acts: [{ id: 'vengeful-assault', cost: 'reaction', when: 'damage', use: { n: 1, on: ['short', 'long'] }, grant: { n: 1, only: 'weapon' }, note: 'урон нанесло существо, до которого достаёт ваше оружие: атакуйте его этим оружием' }],
  }),
];
