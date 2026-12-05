// @ts-check
// Где тело на экране сейчас: матрица «из своих координат в координаты сцены»
// (сдвиг, поворот, проминание всех предков и самого тела). Одна на всех:
// холст «над» (overlay.js) рисует по ней покрытия, частицы и снаряды
// (motes.js) по ней же сталкиваются с телами — поэтому капля ложится ровно
// на тот край, который нарисован. Без DOM: проверяется в node.

import { CH } from './kinds.js';

/** [a, b, c, d, e, f]: x' = a·x + c·y + e, y' = b·x + d·y + f. @typedef {[number, number, number, number, number, number]} Mat */

/**
 * @param {import('./world.js').Body} b
 * @returns {Mat}
 */
export function placeOf(b) {
  /** @type {import('./world.js').Body[]} */
  const chain = [];
  for (let q = /** @type {import('./world.js').Body|null} */ (b); q; q = q.parent) chain.unshift(q);
  /** @type {Mat} */
  let M = [1, 0, 0, 1, 0, 0];
  for (const q of chain) {
    const cx = q.rect.x + q.rect.w / 2;
    const cy = q.rect.y + q.rect.h / 2;
    const a = (q.p[CH.R] * Math.PI) / 180;
    const s = 1 + q.p[CH.S];
    const c = Math.cos(a) * s;
    const n = Math.sin(a) * s;
    // T(c + p) · R · S · T(−c)
    /** @type {Mat} */
    const L = [c, n, -n, c, cx + q.p[CH.X] - (c * cx - n * cy), cy + q.p[CH.Y] - (n * cx + c * cy)];
    M = mul(M, L);
  }
  return M;
}

/** @param {Mat} A @param {Mat} B @returns {Mat} */
export function mul(A, B) {
  return [
    A[0] * B[0] + A[2] * B[1],
    A[1] * B[0] + A[3] * B[1],
    A[0] * B[2] + A[2] * B[3],
    A[1] * B[2] + A[3] * B[3],
    A[0] * B[4] + A[2] * B[5] + A[4],
    A[1] * B[4] + A[3] * B[5] + A[5],
  ];
}
