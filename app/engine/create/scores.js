// Характеристики при создании: стандартный набор, покупка за 27 очков, бросок 4к6 (честный кубик ядра), вручную.
// Числа правил — из dict.js (POINT_BUY, POINT_BUY_TOTAL, STANDARD_ARRAY), «Книга игрока» 2014, гл. 1.

import * as D from '../format/dict.js';
import { rollDice, cryptoSource } from '../core/dice.js';

/** Способы. manual — значения назвал мастер (или герой уже был на бумаге). */
export const GEN = {
  array: { n: 'Стандартный набор', about: `Шесть готовых чисел: ${D.STANDARD_ARRAY.join(', ')}. Раздайте их по характеристикам.` },
  buy: { n: 'Покупка очками', about: `${D.POINT_BUY_TOTAL} очков, каждая характеристика от 8 до 15.` },
  roll: { n: 'Бросок кубиков', about: 'Шесть раз по четыре к6, младший кубик откладывается. Бросок один, переиграть нельзя.' },
  manual: { n: 'Числа уже есть', about: 'Их назвал мастер, или герой есть на бумаге. Впишете как есть.' },
};

/** Сколько очков стоит набор при покупке; null — значение вне 8–15. @param {Record<string, number>} base */
export function buyCost(base) {
  let sum = 0;
  for (const a of D.ABILITIES) {
    const c = /** @type {Record<number, number>} */ (D.POINT_BUY)[base[a]];
    if (c === undefined) return null;
    sum += c;
  }
  return sum;
}

/**
 * Один бросок 4к6 без младшего: кости и сумма трёх старших.
 * @param {import('../core/dice.js').Source32} [src]
 * @returns {{dice: number[], drop: number, total: number}}
 */
export function roll4d6(src = cryptoSource) {
  const dice = rollDice(4, 6, src);
  const drop = dice.indexOf(Math.min(...dice));
  const total = dice.reduce((s, v, i) => (i === drop ? s : s + v), 0);
  return { dice, drop, total };
}

/** Шесть бросков 4к6. @param {import('../core/dice.js').Source32} [src] */
export function rollSix(src = cryptoSource) {
  return Array.from({ length: 6 }, () => roll4d6(src));
}

/** Какие числа нужно раздать (для набора и броска), по убыванию. @param {string} gen @param {Array<{total:number}>} [rolls] */
export function poolOf(gen, rolls) {
  if (gen === 'array') return [...D.STANDARD_ARRAY];
  if (gen === 'roll' && rolls) return rolls.map((r) => r.total).sort((a, b) => b - a);
  return null;
}

/**
 * Раздать числа по порядку важности характеристик: первому — самое большое.
 * @param {number[]} pool по убыванию @param {string[]} order характеристики по важности (все шесть)
 */
export function spread(pool, order) {
  /** @type {Record<string, number>} */
  const out = {};
  order.forEach((a, i) => (out[a] = pool[i]));
  return out;
}

/**
 * Совет для покупки: те же числа, что в стандартном наборе (15, 14, 13, 12, 10, 8 стоят ровно 27 очков).
 * @param {string[]} order
 */
export function buySuggest(order) {
  return spread([...D.STANDARD_ARRAY], order);
}

/**
 * Годятся ли значения для способа. Пустая строка — годятся, иначе «что сделать».
 * @param {string} gen @param {any} base @param {Array<{total:number}>} [rolls]
 */
export function scoresProblem(gen, base, rolls) {
  if (!base || !D.ABILITIES.every((a) => Number.isInteger(base[a]))) return 'Поставьте число каждой из шести характеристик.';
  const vals = D.ABILITIES.map((a) => base[a]);
  const pool = poolOf(gen, rolls);
  if (gen === 'roll' && !rolls) return 'Сначала бросьте кубики.';
  if (pool) {
    const want = [...pool].sort((a, b) => b - a).join();
    if ([...vals].sort((a, b) => b - a).join() !== want) return `Раздайте ровно эти числа: ${pool.join(', ')}.`;
    return '';
  }
  if (gen === 'buy') {
    const c = buyCost(base);
    if (c === null) return 'При покупке каждая характеристика от 8 до 15.';
    if (c > D.POINT_BUY_TOTAL) return `Потрачено ${c} очков из ${D.POINT_BUY_TOTAL}: убавьте где-нибудь ${c - D.POINT_BUY_TOTAL}.`;
    return '';
  }
  if (gen === 'manual') return vals.every((v) => v >= 1 && v <= 30) ? '' : 'Числа от 1 до 30.';
  return 'Выберите способ.';
}
