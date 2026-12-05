// Слова и числа на экране: знак прибавки, склонения. Без сокращений (завет: слова целиком).

/** «+2», «−1», «+0» (настоящий минус, а не дефис). @param {number} n */
export function signed(n) {
  return (n < 0 ? '−' : '+') + Math.abs(n);
}

/**
 * Склонение по числу: plural(5, 'фут', 'фута', 'футов') → «футов».
 * @param {number} n @param {string} one @param {string} few @param {string} many
 */
export function plural(n, one, few, many) {
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b === 1) return one;
  if (b >= 2 && b <= 4) return few;
  return many;
}

/** Родительный падеж характеристик: «Проверка Силы». @type {Record<string,string>} */
export const ABILITY_OF = {
  str: 'Силы', dex: 'Ловкости', con: 'Телосложения', int: 'Интеллекта', wis: 'Мудрости', cha: 'Харизмы',
};
