// Волшебные вещи, которых не хватало в базе (последняя сверка, шаг 6): официальные сетевые выпуски 2014–2023 годов.
// Написаны сразу целиком, с кнопками: слои fix.js и check-*.js их не касаются. Имена-марки заменены (память brand-names).

const DAWN = { n: 1, on: 'dawn' };

/** Маски пяти драконов («Возвышение Тиамат», сетевое дополнение, стр. 4): у четырёх из них общее всё, кроме последнего свойства. */
const mask = (/** @type {string} */ color, /** @type {string} */ n, /** @type {string} */ en, /** @type {string} */ t, /** @type {any} */ own) => {
  const id = `${color}-dragon-mask`;
  return {
    id, n, en, book: 'rotos', page: 4, cat: 'wondrous', magic: { rarity: 'legendary', attune: true }, when: 'worn',
    mods: [
      { k: `res.${t}.or` }, { k: 'ac', v: 'max(0, mod.cha)', if: 'armor:none' }, { k: 'sense.darkvision.or', v: 60 }, { k: 'lang.draconic' },
      { k: 'adv.check-cha', if: `vs:${color}-dragon` }, ...(own.mods || []),
    ],
    acts: [
      { id: `${id}-sight`, n: 'Драконье зрение', cost: 'free', use: DAWN, eff: { dur: '5 min', mods: [{ k: 'sense.blindsight', v: 30 }] }, note: '5 минут слепое зрение на 30 футов' },
      { id: `${id}-resist`, n: 'Легендарное сопротивление', cost: 'free', when: 'fail-save', use: DAWN, hook: 'roll-pass', note: 'провалили спасбросок: он успешный' },
      { id: `${id}-breath`, n: 'Вернуть дыхание', cost: 'free', roll: '1d6', table: [[1, 5, 'дыхание ещё не вернулось'], [6, 6, 'дыхание снова готово']], note: 'начало вашего хода, а ваше оружие дыхания уже потрачено' },
      ...(own.acts || []),
    ],
  };
};

const NB = 'nightbringer';

/** @type {any[]} */
export const magicMore = [
  mask('blue', 'Маска синего дракона', 'Blue Dragon Mask', 'elec', {
    acts: [{ id: 'blue-dragon-mask-shock', n: 'Остаточный разряд', cost: 'free', when: 'my-dmg', if: 'type:elec', note: 'существо, которому вы нанесли урон электричеством, не совершает реакций до своего следующего хода' }],
  }),
  mask('green', 'Маска зелёного дракона', 'Green Dragon Mask', 'poi', { mods: [{ k: 'breathe.water' }] }),
  mask('red', 'Маска красного дракона', 'Red Dragon Mask', 'fire', {
    acts: [{ id: 'red-dragon-mask-burn', n: 'Горение', cost: 'free', dmg: [{ d: '1d6', t: 'fire' }], note: 'начало хода существа, которое загорелось от вашего урона огнём. Тот, кто до него дотянется, тушит пламя действием' }],
  }),
  mask('white', 'Маска белого дракона', 'White Dragon Mask', 'cold', { mods: [{ k: 'dmg.dice.melee', v: '1d8', t: 'cold', if: 'hp:half' }] }),

  {
    id: 'helm-of-disjunction', n: 'Шлем рассеивания', en: 'Helm of Disjunction', book: 'hat-lmi', cat: 'wondrous', magic: { rarity: 'legendary', attune: 'чародеем', by: { cls: ['sorcerer'] } }, when: 'worn',
    acts: [{
      id: 'helm-of-disjunction-pulse', n: 'Антимагический импульс', cost: 'action', range: 'self', area: { shape: 'sphere', size: 300 }, use: { n: 1, on: 'long', rests: '1d4' },
      save: { ab: 'str', dc: 15 }, cond: [{ id: 'prone' }],
      note: 'в 300 футах от вас: зелья и свитки уничтожены, чужие волшебные вещи на минуту теряют силу, действующие заклинания кончаются. Спасбросок только тем, кто в 30 футах: провал — падают ничком',
    }],
  },
  {
    id: 'hither-thither-staff', n: 'Посох «Туда и сюда»', en: 'Hither-Thither Staff', book: 'hat-lmi', cat: 'staff', lb: 4, magic: { rarity: 'legendary', charges: { max: 4, on: 'dawn', back: '1d4' } }, when: 'held',
    weapon: { cat: 'simple', range: 'melee', d: '1d6', t: 'blunt', props: ['versatile'], vers: '1d8' },
    acts: [
      { id: 'hither-thither-staff-open', n: 'Открыть порталы', cost: 'action', range: 1500, pay: [{ charges: 1 }], eff: { dur: '24 h', off: 'stay' }, note: 'два видимых места на ровных поверхностях: вошедший в один портал выходит из другого. Проём 6 футов в высоту и 4 в ширину' },
      { id: 'hither-thither-staff-move', n: 'Перенести портал', cost: 'action', range: 1500, if: 'act:hither-thither-staff-open', pay: [{ charges: 1 }], note: 'один или оба портала на новые видимые места; погашенный портал так снова открывается' },
      { id: 'hither-thither-staff-hide', n: 'Погасить портал', cost: 'bonus', if: 'act:hither-thither-staff-open', note: 'один портал исчезает, пока вы его не перенесёте; второй пока не работает. Закрыть оба — снимите эффект, тоже бонусным действием' },
    ],
  },
  {
    id: 'horn-of-beckoning-death', n: 'Рог зовущей смерти', en: 'Horn of Beckoning Death', book: 'hat-lmi', cat: 'wondrous', magic: { rarity: 'legendary', attune: 'чародеем, колдуном или волшебником', by: { cls: ['sorcerer', 'warlock', 'wizard'] } }, when: 'held',
    acts: [{
      id: 'horn-of-beckoning-death-call', n: 'Зовущая смерть', cost: 'action', area: { shape: 'sphere', size: 30 }, use: { n: 1, on: 'never' }, eff: { dur: '10 min', conc: true, off: 'stay' },
      note: 'облако появится в начале вашего следующего хода и дальше в начале каждого растёт на 30 футов. Кто кончил в нём ход с 9 хитами или меньше, умирает, и вы тоже; гуманоид встаёт зомби, который слушается создателя рога, а не вас. Снова через год: заряд вернёт мастер',
    }],
  },
  {
    id: 'red-wizard-blade', n: 'Кинжал алого мага', en: 'Red Wizard Blade', book: 'hat-lmi', cat: 'weapon', lb: 1, magic: { rarity: 'legendary' }, when: 'held',
    weapon: { cat: 'simple', range: 'melee', d: '1d4', t: 'pierce', props: ['finesse', 'light', 'thrown'], rng: [20, 60] },
    mods: [{ k: 'dmg.dice.weapon', v: '3d12', t: 'necro', if: 'atk:melee' }],
  },
  {
    id: 'tablet-of-reawakening', n: 'Табличка пробуждения', en: 'Tablet of Reawakening', book: 'hat-lmi', cat: 'wondrous', magic: { rarity: 'legendary' }, when: 'carried',
    acts: [{ id: 'tablet-of-reawakening-cast-true-resurrection', cost: 'action', spell: 'true-resurrection', pay: [{ item: 1 }], note: 'табличка рассыпается в прах. Поднимает и того, кого убил кинжал алого мага' }],
  },
  {
    id: NB, n: 'Несущая ночь', en: 'Nightbringer', book: 'mcv2dc', page: 14, cat: 'weapon', lb: 4, magic: { rarity: 'legendary', attune: true, charges: { max: 6, on: 'dawn', back: '1d6' } }, when: 'held',
    weapon: { cat: 'simple', range: 'melee', d: '1d6', t: 'blunt', props: [] },
    mods: [{ k: 'atk.weapon', v: 3 }, { k: 'dmg.weapon', v: 3 }, { k: 'dmg.dice.weapon', v: '4d4', t: 'rad' }],
    acts: [
      {
        id: `${NB}-blessing`, n: 'Благословение Королевы драконов', cost: 'special', note: 'только злому герою, выбирают один раз, при настройке',
        eff: {
          dur: 'disp', off: 'idle', ask: 'Невосприимчивость к какому урону?', mods: [{ k: 'cimm.charmed' }, { k: 'cimm.frightened' }, { k: 'sense.darkvision.or', v: 60 }],
          pick: Object.entries({ acid: 'Кислота', cold: 'Холод', fire: 'Огонь', elec: 'Электричество', poi: 'Яд' }).map(([t, n]) => ({ id: t, n, mods: [{ k: `imm.${t}` }] })),
        },
      },
      { id: `${NB}-shroud`, n: 'Полуночный саван', cost: 'free', when: 'my-hit', if: `with:${NB}`, pay: [{ charges: 1 }], save: { ab: 'con', dc: 20 }, cond: [{ id: 'blinded', dur: '1 round' }], note: 'только злому герою. Провал — цель ослеплена до начала вашего следующего хода' },
    ],
  },
];
