// @ts-check
// Случайность для движения панели (не для кубика!).
// Нужна, чтобы два одинаковых удара выглядели чуть по-разному.
// С зерном: проверки повторяют один и тот же мир кадр в кадр.
// Честный кубик живёт в ядре правил и сюда не ходит (завет 14).

/**
 * Генератор с зерном (mulberry32): числа от 0 до 1.
 * @param {number} seed
 * @returns {() => number}
 */
export function seeded(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Зерно для настоящей работы: каждый запуск свой. */
export function freshSeed() {
  const c = globalThis.crypto;
  if (c && c.getRandomValues) return c.getRandomValues(new Uint32Array(1))[0];
  return (Date.now() ^ 0x9e3779b9) >>> 0;
}
