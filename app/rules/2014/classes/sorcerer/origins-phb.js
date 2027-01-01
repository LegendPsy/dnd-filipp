// Происхождения чародея из «Книги игрока» 2014: Наследие драконьей крови, Дикая магия.
// Внесено заново из правил (тред D1), сверено с dnd.su (класс 101-sorcerer).

import { wildSurgeTable } from './wild-surge.js';

const SORC = 'sorcerer';

/** Драконий предок: вид дракона → вид урона (таблица «Драконий предок»). */
const DRAGONS = [
  ['black', 'Чёрный', 'Black', 'acid'],
  ['blue', 'Синий', 'Blue', 'elec'],
  ['brass', 'Латунный', 'Brass', 'fire'],
  ['bronze', 'Бронзовый', 'Bronze', 'elec'],
  ['copper', 'Медный', 'Copper', 'acid'],
  ['gold', 'Золотой', 'Gold', 'fire'],
  ['green', 'Зелёный', 'Green', 'poi'],
  ['red', 'Красный', 'Red', 'fire'],
  ['silver', 'Серебряный', 'Silver', 'cold'],
  ['white', 'Белый', 'White', 'cold'],
];

/**
 * «Образ дракона»: действием, 5 единиц, аура 60 футов на минуту с концентрацией.
 * Враждебные существа, начинающие ход в ауре, спасаются Мудростью или очарованы (трепет) / испуганы (страх), пока аура идёт.
 * @param {'awe'|'fear'} kind
 */
const presence = (kind) => ({
  id: `draconic-presence-${kind}`, n: kind === 'awe' ? 'Аура трепета' : 'Аура страха', cost: 'action',
  pay: [{ res: 'sorcery-points', n: 5 }], range: 'self', area: { shape: 'emanation', size: 60 },
  eff: {
    id: 'draconic-presence', dur: '1 min', conc: true,
    acts: [{
      id: `draconic-presence-${kind}-save`, n: `${kind === 'awe' ? 'Аура трепета' : 'Аура страха'}: враг начал ход`, cost: 'free',
      save: { ab: 'wis' }, cond: [{ id: kind === 'awe' ? 'charmed' : 'frightened', dur: '1 min' }],
      note: 'враждебное существо начинает ход в 60 футах от вас; провал — до конца ауры; успех — ваша аура на него не действует 24 часа',
    }],
  },
  note: 'спасбросок делают враждебные существа, когда начинают свой ход в ауре',
});

/** @type {any} */
export const draconicBloodline = {
  id: 'draconic-bloodline', n: 'Наследие драконьей крови', en: 'Draconic Bloodline', book: 'phb', page: 102, srd: true, cls: SORC,
  levels: { 1: ['dragon-ancestor', 'draconic-resilience'], 6: ['elemental-affinity'], 14: ['dragon-wings'], 18: ['draconic-presence'] },
  feats: [
    {
      // Вид дракона-предка; Драконий язык; удвоенный бонус мастерства к проверкам Харизмы при общении с драконами.
      id: 'dragon-ancestor', n: 'Драконий предок', en: 'Dragon Ancestor',
      choose: [{ id: 'draconic-ancestor', n: 'Вид дракона', from: { opts: DRAGONS.map(([id, n, en, dmg]) => ({ id, n, en, data: { dmg } })) } }],
      mods: [{ k: 'lang.draconic' }, { k: 'check.exp.cha', if: 'target:dragon' }],
    },
    {
      // +1 к максимуму хитов за каждый уровень чародея; без доспеха КД = 13 + Ловкость.
      id: 'draconic-resilience', n: 'Драконья устойчивость', en: 'Draconic Resilience',
      mods: [{ k: 'hp.max', v: 'clvl' }, { k: 'ac.calc', v: '13 + mod.dex', if: 'armor:none' }],
    },
    {
      // Заклинание с уроном вида предка: +Харизма к одному броску урона; заодно 1 единица — сопротивление этому виду на час.
      id: 'elemental-affinity', n: 'Родство со стихией', en: 'Elemental Affinity',
      mods: [{ k: 'dmg.spell', v: 'mod.cha', if: 'type:$draconic-ancestor.dmg', once: 'cast' }],
      acts: [{
        id: 'elemental-affinity-res', n: 'Сопротивление стихии предка', cost: 'free', when: 'cast', if: 'type:$draconic-ancestor.dmg',
        pay: [{ res: 'sorcery-points', n: 1 }], eff: { id: 'elemental-affinity-res', dur: '1 h', mods: [{ k: 'res.$draconic-ancestor.dmg' }] },
      }],
    },
    {
      // Бонусным действием крылья: скорость полёта = текущая скорость; убрать — тоже бонусным. В доспехе нельзя.
      id: 'dragon-wings', n: 'Крылья дракона', en: 'Dragon Wings',
      acts: [{
        id: 'dragon-wings', cost: 'bonus', if: 'armor:none',
        eff: { id: 'dragon-wings', dur: 'disp', quit: 'bonus', mods: [{ k: 'speed.fly', v: 'speed.walk' }] },
        note: 'доспех мешает, если он не сделан под крылья; убрать крылья — бонусным действием',
      }],
    },
    { id: 'draconic-presence', n: 'Образ дракона', en: 'Draconic Presence', acts: [presence('awe'), presence('fear')] },
  ],
};

/** @type {any} */
export const wildMagic = {
  id: 'wild-magic', n: 'Дикая магия', en: 'Wild Magic', book: 'phb', page: 103, cls: SORC,
  levels: { 1: ['wild-magic-surge', 'tides-of-chaos'], 6: ['bend-luck'], 14: ['controlled-chaos'], 18: ['spell-bombardment'] },
  feats: [
    {
      // Раз в ход, сразу после заклинания чародея 1 круга и выше, мастер может попросить к20; на «1» — таблица к100.
      // Заклинание из волны без метамагии и без концентрации, на полную длительность.
      id: 'wild-magic-surge', n: 'Волна дикой магии', en: 'Wild Magic Surge', hook: 'wild-surge', table: wildSurgeTable,
      // бросок просит мастер: своя плитка в «Запасах» (Алексей 2026-12-25), а не вопрос внутри чужого броска
      acts: [{ id: 'wild-magic-surge', cost: 'free', spot: 'window', note: 'мастер попросил к20' }],
    },
    {
      // Преимущество на одну атаку, проверку или спасбросок; возвращается после продолжительного отдыха
      // или когда мастер после заклинания чародея 1+ круга попросил бросок по таблице волн.
      id: 'tides-of-chaos', n: 'Поток хаоса', en: 'Tides of Chaos',
      acts: [{ id: 'tides-of-chaos', cost: 'free', use: { n: 1, on: ['long', 'surge'] }, eff: { dur: 'inst', mods: [{ k: 'adv.d20' }] }, hook: 'tides-of-chaos' }],
    },
    {
      // Видимое существо бросает атаку, проверку или спасбросок: реакцией 2 единицы, 1к4 — прибавить или вычесть.
      id: 'bend-luck', n: 'Подчинение удачи', en: 'Bend Luck',
      acts: [{ id: 'bend-luck', cost: 'reaction', when: ['other-roll', 'hit', 'ally-hit'], pay: [{ res: 'sorcery-points', n: 2 }], roll: '1d4', hook: 'add-to-roll', note: 'прибавить или вычесть; после броска, до исхода' }],
    },
    // По таблице волн бросают дважды и берут любой из двух (ядро: engine/core/surge.js).
    { id: 'controlled-chaos', n: 'Контролируемый хаос', en: 'Controlled Chaos', lifts: ['wild-magic-surge'], hook: 'controlled-chaos' },
    {
      // Бросок урона заклинания, на кости максимум — одну такую кость бросить ещё раз и прибавить; раз в ход.
      id: 'spell-bombardment', n: 'Разрушительные заклинания', en: 'Spell Bombardment',
      acts: [{ id: 'spell-bombardment', cost: 'free', when: 'dmg-roll', use: { n: 1, on: 'each-turn' }, hook: 'spell-bombardment', note: 'только если на кости урона выпал максимум: эту кость бросают ещё раз и прибавляют' }],
    },
  ],
};
