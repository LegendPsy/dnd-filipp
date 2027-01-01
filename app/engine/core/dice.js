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
 * Получает число граней: «Назад» в окне бросков (ui/sheet.js) так возвращает уже выпавшие кубики тем же числом.
 * @typedef {(n?: number) => number} Source32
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
    const x = src(n) >>> 0;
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

// ——— броски по правилам (тред A4) ———
// Ядро решает, какие кости и с каким режимом; кубик только честно выдаёт значения.

/**
 * Бросок к20 по правилам: с преимуществом бросают два и берут больший, с помехой — меньший.
 * Преимущество и помеха вместе гасят друг друга (это решает rollInfo, сюда приходит итог).
 * @param {{adv?: number, min?: number, reroll1?: boolean}} [how]
 *   adv: 1 — преимущество, −1 — помеха, 0 — обычный;
 *   min: выпавшее ниже — считается этим числом («Надёжный талант»: 10);
 *   reroll1: единицу один раз перебросить и взять новое («Везучий» полурослика).
 * @param {Source32} [src]
 * @returns {{dice: number[], first: number[], kept: number, adv: number, re?: number}}
 *   dice — что легло на стол (после переброса), first — что выпало сначала, kept — какое берётся (после min),
 *   re — номер кубика, на котором перебросили единицу (новое число может снова быть 1)
 */
export function rollD20(how = {}, src = cryptoSource) {
  const adv = Math.sign(how.adv || 0);
  const first = adv ? [rollDie(20, src), rollDie(20, src)] : [rollDie(20, src)];
  const dice = [...first];
  const re = how.reroll1 ? dice.indexOf(1) : -1;
  if (re >= 0) dice[re] = rollDie(20, src);
  let kept = adv > 0 ? Math.max(...dice) : adv < 0 ? Math.min(...dice) : dice[0];
  if (how.min && kept < how.min) kept = how.min;
  return { dice, first, kept, adv, ...(re >= 0 ? { re } : {}) };
}

/**
 * Бросок костей «как в книге»: список кубиков и число. Например {dice:[{n:2, d:6}], k:4} — 2к6 + 4.
 * Кубики с минусом (n < 0) вычитаются.
 * @param {{dice: Array<{n:number, d:number}>, k:number}} plan
 * @param {Source32} [src]
 * @returns {{rolls: Array<{d:number, v:number, sign:number}>, k:number, total:number}}
 */
export function rollPlan(plan, src = cryptoSource) {
  /** @type {Array<{d:number, v:number, sign:number}>} */
  const rolls = [];
  let total = plan.k;
  for (const { n, d } of plan.dice) {
    const sign = n < 0 ? -1 : 1;
    for (let i = 0; i < Math.abs(n); i++) {
      const v = rollDie(d, src);
      rolls.push({ d, v, sign });
      total += sign * v;
    }
  }
  return { rolls, k: plan.k, total };
}
