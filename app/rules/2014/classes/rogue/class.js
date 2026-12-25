// Плут (Rogue), «Книга игрока» 2014 (стр. 94–97), с необязательным умением «Котла Таши» (Точное прицеливание, стр. 62).
// Внесено заново из правил (этап F, тред «Сделать класс плута»). Сверка: английский оригинал PHB 2014
// (класс плута в SRD 5.1; зеркало 5etools, class-rogue.json, источник PHB и TCE). Русские названия сверены со страницами dnd.su.
// Тексты на экран пишет тред текстов; здесь только короткие имена и заметки для разработчика.
// Своих заклинаний у плута нет (они у Мистического ловкача). Колонка таблицы — кости Скрытой атаки: 1к6 за каждые два уровня (вверх).
// Проверка — tests/rules/rogue.test.js.

import { SKILLS } from '../../../../engine/format/dict.js';
import { ROGUE } from './parts.js';

/**
 * Компетентность плута: два навыка, которыми владеете, или один навык и воровские инструменты (1 уровень), ещё два — на 6 уровне.
 * Двойной бонус мастерства только при владении: без него ядро компетентность не прибавляет.
 */
const expertise = {
  id: 'rogue-expertise-pick', n: 'Компетентность: навыки или воровские инструменты', count: { 1: 2, 6: 2 },
  from: {
    opts: [
      ...Object.entries(SKILLS).map(([k, v]) => ({ id: `rogue-expertise-${k}`, n: v.n, mods: [{ k: `skill.exp.${k}` }] })),
      { id: 'rogue-expertise-thieves-tools', n: 'Воровские инструменты', mods: [{ k: 'tool.exp.thieves-tools' }] },
    ],
  },
};

/** @type {any} */
export const rogue = {
  id: ROGUE, n: 'Плут', en: 'Rogue', book: 'phb', page: 94, srd: true,
  hd: 8,
  saves: ['dex', 'int'],
  // лёгкие доспехи; простое оружие, ручные арбалеты, длинные мечи, рапиры, короткие мечи; воровские инструменты
  prof: { armor: ['light'], weapons: ['simple', 'hand-crossbow', 'longsword', 'rapier', 'shortsword'], tools: ['thieves-tools'] },
  // четыре навыка: Акробатика, Атлетика, Обман, Проницательность, Запугивание, Анализ, Восприятие, Выступление,
  // Убеждение, Ловкость рук, Скрытность
  skills: { n: 4, from: ['acrobatics', 'athletics', 'deception', 'insight', 'intimidation', 'investigation', 'perception', 'performance', 'persuasion', 'sleight', 'stealth'] },
  // мультикласс: Ловкость 13; вторым классом — лёгкие доспехи, один навык из списка, воровские инструменты
  multi: { need: { score: { dex: 13 } }, prof: { armor: ['light'], tools: ['thieves-tools'] }, skills: 1 },
  equip: [
    { or: [[{ id: 'rapier' }], [{ id: 'shortsword' }]] },
    { or: [[{ id: 'shortbow' }, { id: 'quiver' }, { id: 'arrow', n: 20 }], [{ id: 'shortsword' }]] },
    { or: [[{ id: 'burglars-pack' }], [{ id: 'dungeoneers-pack' }], [{ id: 'explorers-pack' }]] },
    { id: 'leather-armor' }, { id: 'dagger', n: 2 }, { id: 'thieves-tools' },
  ],
  // вместо снаряжения класса и предыстории
  gold: '4d4 * 10',
  // «Скрытая атака» из таблицы «Плут» (PHB стр. 95): сколько к6
  cols: { sneak: [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10] },
  levels: {
    1: ['rogue-expertise', 'sneak-attack', 'thieves-cant'],
    2: ['cunning-action'],
    3: ['roguish-archetype', 'steady-aim'],
    4: ['asi'],
    5: ['uncanny-dodge'],
    6: ['rogue-expertise'],
    7: ['evasion'],
    8: ['asi'],
    10: ['asi'],
    11: ['reliable-talent'],
    12: ['asi'],
    14: ['blindsense'],
    15: ['slippery-mind'],
    16: ['asi'],
    18: ['elusive'],
    19: ['asi'],
    20: ['stroke-of-luck'],
  },
  feats: [
    {
      // Двойной бонус мастерства к проверкам с выбранными владениями: два на 1 уровне, ещё два на 6-м.
      id: 'rogue-expertise', n: 'Компетентность', en: 'Expertise',
      choose: [expertise],
      note: 'только навыки, которыми владеете, и воровские инструменты, если владеете ими',
    },
    {
      // Раз в ход: попали атакой фехтовальным или дальнобойным оружием — ещё к6 по таблице. Нужно преимущество, или рядом с целью
      // (в 5 футах) другой её враг, не недееспособный, и у вас нет помехи.
      id: 'sneak-attack', n: 'Скрытая атака', en: 'Sneak Attack',
      acts: [{ id: 'sneak-attack', n: 'Скрытая атака', cost: 'free', when: 'my-hit', if: 'weapon:finesse|ammunition', use: { n: 1, on: 'each-turn' }, dmg: [{ d: '(col.sneak)d6', t: 'weapon' }], note: 'фехтовальное или дальнобойное оружие; преимущество на атаку, или в 5 футах от цели другой её враг (не недееспособный) и у вас нет помехи' }],
    },
    {
      // Тайный говор воров: послание прячется в обычной речи (вчетверо дольше), плюс тайные знаки и символы.
      id: 'thieves-cant', n: 'Воровской жаргон', en: "Thieves' Cant",
      mods: [{ k: 'lang.thieves' }],
      note: 'передать тайное послание вчетверо дольше, чем сказать прямо; знаки: опасно, территория гильдии, добыча рядом, лёгкая жертва, укрытие',
    },
    {
      // Бонусным действием в каждый свой ход в бою — только Рывок, Отход или Засада.
      id: 'cunning-action', n: 'Хитрое действие', en: 'Cunning Action',
      acts: [
        { id: 'cunning-dash', n: 'Рывок', cost: 'bonus', eff: { id: 'cunning-dash', dur: 'special', end: 'turn-end', mods: [{ k: 'speed.dash', v: 1 }] }, note: 'в этот ход перемещения ещё на вашу скорость' },
        { id: 'cunning-disengage', n: 'Отход', cost: 'bonus', eff: { id: 'cunning-disengage', dur: 'special', end: 'turn-end' }, note: 'до конца хода ваше перемещение не провоцирует атак' },
        { id: 'cunning-hide', n: 'Засада', cost: 'bonus', note: 'проверка Ловкости (Скрытность), чтобы спрятаться' },
      ],
    },
    { id: 'roguish-archetype', n: 'Архетип плута', en: 'Roguish Archetype', note: 'выбор подкласса на 3 уровне (LevelEntry.sub); умения архетипа на 3, 9, 13, 17 уровнях' },
    {
      // «Котёл Таши»: бонусным действием преимущество на следующую атаку в этот ход; только если в этот ход не перемещались,
      // и после него скорость 0 до конца хода.
      id: 'steady-aim', n: 'Точное прицеливание', en: 'Steady Aim', book: 'tce', opt: 'tce',
      acts: [{ id: 'steady-aim', n: 'Точное прицеливание', cost: 'bonus', if: 'turn:own', eff: { id: 'steady-aim', dur: 'special', end: 'turn-end', mods: [{ k: 'adv.attack', once: 'attack' }, { k: 'speed.mul', v: 0 }] }, note: 'только если в этот ход вы не перемещались; преимущество — на следующую атаку в этот ход' }],
    },
    {
      // Видимый вами атакующий попал по вам атакой — реакцией урон этой атаки вдвое меньше.
      id: 'uncanny-dodge', n: 'Невероятное уклонение', en: 'Uncanny Dodge',
      acts: [{ id: 'uncanny-dodge', n: 'Невероятное уклонение', cost: 'reaction', when: 'hit', hook: 'half-dmg', note: 'урон этой атаки по вам вдвое меньше; атакующего вы видите' }],
    },
    {
      // Спасбросок Ловкости «на половину урона»: успех — урона нет, провал — половина.
      id: 'evasion', n: 'Увёртливость', en: 'Evasion',
      acts: [{ id: 'evasion', n: 'Увёртливость', cost: 'auto', when: 'half-save', note: 'успех — урона нет, провал — половина' }],
    },
    {
      // Проверка характеристики с бонусом мастерства: на к20 9 и меньше считается 10.
      id: 'reliable-talent', n: 'Надёжный талант', en: 'Reliable Talent',
      mods: [{ k: 'roll.min.check', v: 10, if: 'prof' }],
    },
    {
      // Если слышите — знаете, где спрятанные и невидимые существа в 10 футах.
      id: 'blindsense', n: 'Слепое зрение', en: 'Blindsense',
      mods: [{ k: 'sense.invisible', v: 10, if: '!cond:deafened' }],
      note: 'и спрятавшихся тоже; только пока слышите',
    },
    // Владение спасбросками Мудрости.
    { id: 'slippery-mind', n: 'Скользкий ум', en: 'Slippery Mind', mods: [{ k: 'save.prof.wis' }] },
    {
      // Пока вы не недееспособны, ни одна атака по вам не совершается с преимуществом.
      id: 'elusive', n: 'Неуловимость', en: 'Elusive',
      mods: [{ k: 'noadv.attacked', if: '!cond:incapacitated' }],
    },
    {
      // Промах атакой по цели в пределах дальности — попадание; или провал проверки характеристики — на к20 считается 20.
      // Раз до короткого или продолжительного отдыха.
      id: 'stroke-of-luck', n: 'Удача', en: 'Stroke of Luck',
      acts: [{ id: 'stroke-of-luck', n: 'Удача', hook: 'roll-twenty', cost: 'free', when: ['miss', 'fail-check'], use: { n: 1, on: 'short' }, note: 'промах становится попаданием, или проваленная проверка — 20 на к20' }],
    },
  ],
  sub: { n: 'Архетип плута', at: 3 },
};
