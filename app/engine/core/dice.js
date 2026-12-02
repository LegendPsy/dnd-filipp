// @ts-check
// Честный кубик (завет 14). Значение выдаёт ядро, а не картинка:
// живая панель только показывает уже известный результат.
//
// Случайность берётся из crypto.getRandomValues. Чтобы не было перекоса,
// лишние числа отбрасываются: из 2³² возможных берутся только те, что
// делятся на число граней поровну (иначе маленькие значения выпадали бы
// чуть чаще). Так к20 даёт каждую грань ровно с вероятностью 1/20.
//
// Тред A4 вправе расширить этот файл (броски с бонусами, преимущество
// в правилах); правило честности остаётся здесь одно на всё приложение.

/**
 * Источник случайных 32-битных чисел. По умолчанию crypto.
 * Проверки могут подставить свой, чтобы проверить отбрасывание.
 * @typedef {() => number} Source32
 */

/** @type {Source32} */
export function cryptoSource() {
  const c = globalThis.crypto;
  if (!c || !c.getRandomValues) throw new Error('Нет crypto.getRandomValues: честный кубик невозможен');
  return c.getRandomValues(new Uint32Array(1))[0];
}

/**
 * Честное целое от 0 до n − 1.
 * @param {number} n   от 1 до 2³²
 * @param {Source32} [src]
 */
export function uniform(n, src = cryptoSource) {
  if (!Number.isInteger(n) || n < 1 || n > 2 ** 32) throw new Error(`Нельзя бросить кубик с ${n} гранями`);
  // самое большое число, до которого все остатки встречаются поровну
  const limit = 2 ** 32 - (2 ** 32 % n);
  for (;;) {
    const x = src() >>> 0;
    if (x < limit) return x % n;
  }
}

/**
 * Бросок одного кубика: 1…sides.
 * @param {number} sides
 * @param {Source32} [src]
 */
export function rollDie(sides, src = cryptoSource) {
  return 1 + uniform(sides, src);
}

/**
 * Бросок нескольких одинаковых кубиков.
 * @param {number} count
 * @param {number} sides
 * @param {Source32} [src]
 * @returns {number[]}
 */
export function rollDice(count, sides, src = cryptoSource) {
  /** @type {number[]} */
  const out = [];
  for (let i = 0; i < count; i++) out.push(rollDie(sides, src));
  return out;
}
