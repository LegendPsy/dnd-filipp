// Дисциплины стихий монаха Пути четырёх стихий (группа «elemental-discipline»): «Книга игрока» 2014 стр. 81–82.
// Внесено заново из правил (этап F, тред «Сделать класс монаха»). Сверка: английский оригинал (зеркало 5etools,
// optionalfeatures.json, featureType ED). Русские названия сверены со страницами dnd.su.
// Требование уровня — уровень монаха (lvl). Созвучие стихиям знают все, оно в умении «Ученик стихий», а не в выборе.
// Заклинание за ци: действие со spell и ab 'wis'; с 5 уровня доплата ци поднимает круг (n — сколько ци всего, круг = n − базовая цена + круг заклинания),
// только у заклинаний, что усиливаются на высоком круге; предел ци на заклинание — kiCap.

import { KI_DC, ki, kiN, kiCap } from '../classes/monk/parts.js';

/** Действие зовётся как дисциплина, а не как заклинание внутри неё. @param {string} id @param {string} n @param {string} en @param {any} body */
const ed = (id, n, en, body) => ({ id, n, en, book: 'phb', page: 81, grp: 'elemental-discipline', ...body, acts: body.acts.map((/** @type {any} */ a) => ({ n, ...a })) });

/**
 * Заклинание за ци. up — можно поднять круг доплатой ци.
 * @param {string} id @param {string} spell @param {number} cost @param {number} lvl круг заклинания @param {boolean} up @param {string} [cost2] время
 */
const castFor = (id, spell, cost, lvl, up, cost2 = 'action') => ({
  id, cost: cost2, spell, ab: 'wis',
  ...(up ? { pay: kiN(cost, kiCap(cost)), slot: `n - ${cost - lvl}` } : { pay: ki(cost) }),
  note: up ? 'без материальных компонентов; с 5 уровня монаха за каждое лишнее ци круг на 1 выше' : 'без материальных компонентов',
});

/** @type {any[]} */
export const elementalDisciplines = [
  ed('breath-of-winter', 'Дыхание зимы', 'Breath of Winter', { lvl: 17, acts: [castFor('breath-of-winter', 'cone-of-cold', 6, 5, true)] }),
  ed('clench-of-the-north-wind', 'Хватка северного ветра', 'Clench of the North Wind', { lvl: 6, acts: [castFor('clench-of-the-north-wind', 'hold-person', 3, 2, true)] }),
  ed('eternal-mountain-defense', 'Защита вечной горы', 'Eternal Mountain Defense', { lvl: 17, acts: [{ ...castFor('eternal-mountain-defense', 'stoneskin', 5, 4, false), tgt: { self: 'only' }, note: 'только на себя, без материальных компонентов' }] }),
  ed('fangs-of-the-fire-snake', 'Зубы огненной змеи', 'Fangs of the Fire Snake', {
    acts: [
      {
        id: 'fangs-of-the-fire-snake', n: 'Зубы огненной змеи', cost: 'free', if: 'turn:own', pay: ki(1),
        eff: { id: 'fangs-of-the-fire-snake', dur: '1 round', end: 'turn-end', mods: [{ k: 'unarmed.reach', v: 10 }, { k: 'unarmed.type.fire' }] },
        note: 'в действии Атака: досягаемость безоружных ударов +10 футов на это действие и до конца хода; попадание — огонь вместо дробящего',
      },
      { id: 'fangs-of-the-fire-snake-burn', n: 'Зубы огненной змеи: ожог', cost: 'free', when: 'my-hit', if: 'act:fangs-of-the-fire-snake & atk:unarmed', pay: ki(1), dmg: [{ d: '1d10', t: 'fire' }], note: 'попали безоружным ударом с огненными щупальцами' },
    ],
  }),
  ed('fist-of-four-thunders', 'Кулак четырёх громов', 'Fist of Four Thunders', { acts: [castFor('fist-of-four-thunders', 'thunderwave', 2, 1, true)] }),
  ed('fist-of-unbroken-air', 'Несокрушимый воздушный кулак', 'Fist of Unbroken Air', {
    acts: [{
      id: 'fist-of-unbroken-air', n: 'Несокрушимый воздушный кулак', cost: 'action', range: 30, tgt: { n: 1 }, pay: kiN(2, 'lvl.monk'),
      save: { ab: 'str', dc: KI_DC, half: true }, dmg: [{ d: '(n + 1)d10', t: 'blunt' }],
      note: 'провал — ещё можно оттолкнуть до 20 футов и сбить с ног; успех — половина урона, без толчка',
    }],
  }),
  ed('flames-of-the-phoenix', 'Пламя феникса', 'Flames of the Phoenix', { lvl: 11, acts: [castFor('flames-of-the-phoenix', 'fireball', 4, 3, true)] }),
  ed('gong-of-the-summit', 'Гонг вершины', 'Gong of the Summit', { lvl: 6, acts: [castFor('gong-of-the-summit', 'shatter', 3, 2, true)] }),
  ed('mist-stance', 'Стойка тумана', 'Mist Stance', { lvl: 11, acts: [{ ...castFor('mist-stance', 'gaseous-form', 4, 3, false), tgt: { self: 'only' }, note: 'только на себя, без материальных компонентов' }] }),
  ed('ride-the-wind', 'Оседлать ветер', 'Ride the Wind', { lvl: 11, acts: [{ ...castFor('ride-the-wind', 'fly', 4, 3, true), tgt: { self: 'only' }, note: 'только на себя, без материальных компонентов' }] }),
  ed('river-of-hungry-flame', 'Река голодного пламени', 'River of Hungry Flame', { lvl: 17, acts: [castFor('river-of-hungry-flame', 'wall-of-fire', 5, 4, true)] }),
  ed('rush-of-the-gale-spirits', 'Порыв духов бури', 'Rush of the Gale Spirits', { acts: [castFor('rush-of-the-gale-spirits', 'gust-of-wind', 2, 2, false)] }),
  ed('shape-the-flowing-river', 'Формирование текущей реки', 'Shape the Flowing River', {
    acts: [{ id: 'shape-the-flowing-river', n: 'Формирование текущей реки', cost: 'action', range: 120, pay: ki(1), note: 'лёд или вода в квадрате до 30 футов: вода ↔ лёд, лёд меняет форму (вал, ров, столб) не больше половины наибольшей стороны; нельзя запереть или ранить существо' }],
  }),
  ed('sweeping-cinder-strike', 'Сметающий удар пепла', 'Sweeping Cinder Strike', { acts: [castFor('sweeping-cinder-strike', 'burning-hands', 2, 1, true)] }),
  ed('water-whip', 'Водяной кнут', 'Water Whip', {
    acts: [{
      id: 'water-whip', n: 'Водяной кнут', cost: 'action', range: 30, tgt: { n: 1 }, pay: kiN(2, 'lvl.monk'),
      save: { ab: 'dex', dc: KI_DC, half: true }, dmg: [{ d: '(n + 1)d10', t: 'blunt' }],
      note: 'провал — ещё сбить с ног или подтянуть до 25 футов к себе; успех — половина урона',
    }],
  }),
  ed('wave-of-rolling-earth', 'Волна катящейся земли', 'Wave of Rolling Earth', { lvl: 17, acts: [castFor('wave-of-rolling-earth', 'wall-of-stone', 6, 5, false)] }),
];
