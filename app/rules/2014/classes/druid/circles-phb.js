// Круги друидов из «Книги игрока» 2014: Круг Земли, Круг Луны.
// Внесено заново из правил (этап F). Сверка: PHB 2014 стр. 68–69 (английский оригинал, Circle of the Land — SRD 5.1)
// и выписка правил dnd.su (класс 89-druid).

import { WILD_FORM } from './class.js';

const DRUID = 'druid';

/**
 * Заклинания круга по местности (таблицы «Арктика» … «Подземье»): по два на 3, 5, 7, 9 уровнях друида.
 * Всегда подготовлены, в лимит не входят; не из списка друида — всё равно заклинания друида (cls).
 */
const LANDS = [
  ['arctic', 'Арктика', 'Arctic', ['hold-person', 'spike-growth'], ['sleet-storm', 'slow'], ['freedom-of-movement', 'ice-storm'], ['commune-with-nature', 'cone-of-cold']],
  ['coast', 'Побережье', 'Coast', ['mirror-image', 'misty-step'], ['water-breathing', 'water-walk'], ['control-water', 'freedom-of-movement'], ['conjure-elemental', 'scrying']],
  ['desert', 'Пустыня', 'Desert', ['blur', 'silence'], ['create-food-and-water', 'protection-from-energy'], ['blight', 'hallucinatory-terrain'], ['insect-plague', 'wall-of-stone']],
  ['forest', 'Лес', 'Forest', ['barkskin', 'spider-climb'], ['call-lightning', 'plant-growth'], ['divination', 'freedom-of-movement'], ['commune-with-nature', 'tree-stride']],
  ['grassland', 'Луга', 'Grassland', ['invisibility', 'pass-without-trace'], ['daylight', 'haste'], ['divination', 'freedom-of-movement'], ['dream', 'insect-plague']],
  ['mountain', 'Горы', 'Mountain', ['spider-climb', 'spike-growth'], ['lightning-bolt', 'meld-into-stone'], ['stone-shape', 'stoneskin'], ['passwall', 'wall-of-stone']],
  ['swamp', 'Болото', 'Swamp', ['darkness', 'melfs-acid-arrow'], ['water-walk', 'stinking-cloud'], ['freedom-of-movement', 'locate-creature'], ['insect-plague', 'scrying']],
  ['underdark', 'Подземье', 'Underdark', ['spider-climb', 'web'], ['gaseous-form', 'stinking-cloud'], ['greater-invisibility', 'stone-shape'], ['cloudkill', 'insect-plague']],
];

/** Варианты группы «land-terrain»: местность круга и её заклинания. @type {any[]} */
export const landTerrains = LANDS.map(([id, n, en, ...tiers]) => ({
  id: `land-${id}`, n: /** @type {string} */ (n), en: /** @type {string} */ (en), book: 'phb', srd: true, grp: 'land-terrain',
  spells: /** @type {string[][]} */ (tiers).flatMap((pair, i) => pair.map((sid) => ({ id: sid, how: 'prepared', cls: DRUID, at: 3 + i * 2 }))),
}));

/** @type {any} */
export const circleOfTheLand = {
  id: 'circle-of-the-land', n: 'Круг Земли', en: 'Circle of the Land', book: 'phb', page: 68, srd: true, cls: DRUID,
  levels: { 2: ['land-bonus-cantrip', 'natural-recovery'], 3: ['circle-spells-land'], 6: ['lands-stride'], 10: ['natures-ward'], 14: ['natures-sanctuary'] },
  feats: [
    // ещё один заговор друида
    { id: 'land-bonus-cantrip', n: 'Дополнительный заговор', en: 'Bonus Cantrip', choose: [{ id: 'land-cantrip', n: 'Заговор друида', from: { spells: { lists: [DRUID], lvl: [0] } }, count: { 2: 1 } }] },
    {
      // Раз в день после короткого отдыха: вернуть ячейки суммой кругов до половины уровня друида (вверх), не выше 5 круга.
      id: 'natural-recovery', n: 'Естественное восстановление', en: 'Natural Recovery',
      acts: [{ id: 'natural-recovery', n: 'Естественное восстановление', cost: 'free', when: 'rest-short', use: { n: 1, on: 'long' }, hook: 'recover-slots', note: 'когда заканчиваете короткий отдых' }],
    },
    {
      // Выбор местности на 3 уровне (связь с землёй, где друид стал друидом); заклинания — у варианта группы land-terrain.
      id: 'circle-spells-land', n: 'Заклинания круга', en: 'Circle Spells',
      choose: [{ id: 'land-terrain', n: 'Местность', from: { grp: 'land-terrain' } }],
    },
    {
      // Немагическая труднопроходимая местность не тратит лишнего перемещения; немагические растения не замедляют и не ранят;
      // преимущество на спасброски от растений, созданных или изменённых магией, чтобы мешать движению («Опутывание»).
      id: 'lands-stride', n: 'Тропами земли', en: "Land's Stride",
      mods: [{ k: 'adv.save', if: 'vs:magic-plants' }],
      note: 'немагическая труднопроходимая местность и растения не замедляют и не ранят',
    },
    {
      // Элементали и феи не могут очаровать или испугать; иммунитет к яду и болезням.
      id: 'natures-ward', n: 'Защита природы', en: "Nature's Ward",
      mods: [{ k: 'imm.poi' }, { k: 'cimm.poisoned' }, { k: 'immune.disease' }, { k: 'cimm.charmed', if: 'target:elemental|fey' }, { k: 'cimm.frightened', if: 'target:elemental|fey' }],
    },
    {
      // Зверь или растение, атакуя друида, спасается Мудростью против Сл заклинаний; провал — выбирает другую цель
      // или атака мимо; успех — иммунитет на 24 часа. Существо знает об этом заранее.
      id: 'natures-sanctuary', n: 'Святилище природы', en: "Nature's Sanctuary",
      acts: [{ id: 'natures-sanctuary', n: 'Святилище природы', cost: 'auto', when: 'attacked', save: { ab: 'wis' }, note: 'только звери и растения; провал — другая цель или промах; успех — иммунитет на 24 часа' }],
    },
  ],
};

/** @type {any} */
export const circleOfTheMoon = {
  id: 'circle-of-the-moon', n: 'Круг Луны', en: 'Circle of the Moon', book: 'phb', page: 69, cls: DRUID,
  levels: { 2: ['combat-wild-shape', 'circle-forms'], 6: ['primal-strike'], 10: ['elemental-wild-shape'], 14: ['thousand-forms'] },
  feats: [
    {
      // Дикий облик бонусным действием; в облике бонусным действием ячейка → 1к8 хитов за каждый круг ячейки.
      id: 'combat-wild-shape', n: 'Боевой дикий облик', en: 'Combat Wild Shape',
      acts: [
        { id: 'wild-shape-bonus', n: 'Дикий облик', as: 'wild-shape', cost: 'bonus', pay: [{ res: 'wild-shape' }], form: WILD_FORM, hook: 'wild-shape' },
        { id: 'moon-heal', n: 'Лечение ячейкой в облике', cost: 'bonus', if: 'form:wild', pay: [{ slot: 'any' }], tgt: { self: 'only' }, heal: '(slot)d8' },
      ],
    },
    // Облик с ПО до 1 уже на 2 уровне; с 6 уровня — до уровня друида, делённого на 3 (вниз). Ограничения плавания и полёта прежние.
    { id: 'circle-forms', n: 'Формы круга', en: 'Circle Forms', lifts: ['wild-shape'], mods: [{ k: 'x.wild_cr', v: 'max(1, clvl / 3)' }] },
    // Атаки в облике зверя считаются магическими (против сопротивления и иммунитета к немагическим).
    { id: 'primal-strike', n: 'Первобытный удар', en: 'Primal Strike', mods: [{ k: 'atk.magic', if: 'form:wild' }] },
    {
      // Два использования Дикого облика сразу — облик элементаля воздуха, земли, огня или воды.
      id: 'elemental-wild-shape', n: 'Стихийный дикий облик', en: 'Elemental Wild Shape',
      acts: [{
        id: 'elemental-wild-shape', n: 'Облик элементаля', cost: 'bonus', pay: [{ res: 'wild-shape', n: 2 }], hook: 'wild-shape',
        form: { kind: 'wild', from: { type: 'elemental', only: ['air-elemental', 'earth-elemental', 'fire-elemental', 'water-elemental'] }, cr: 5, swim: 1, fly: 1, hours: 'clvl / 2' },
        note: 'по правилам Дикого облика; бонусное действие вместо действия даёт Боевой дикий облик',
      }],
    },
    // «Смена обличья» неограниченно, без ячейки.
    { id: 'thousand-forms', n: 'Тысяча обликов', en: 'Thousand Forms', spells: [{ id: 'alter-self', how: 'innate', ab: 'wis', cls: DRUID }] },
  ],
};
