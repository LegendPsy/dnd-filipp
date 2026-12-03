// @ts-check
// След удара кубика урона (просьба Алексея 2026-12-03): общая физика для
// рисунков следа. Сами рисунки у каждого вида свои (файл на вид), здесь
// только то, что одинаково по смыслу: как крошка/капля/уголёк, сорвавшись
// с кубика, летит, падает на панель и подскакивает.
//
// Всё считается от времени рисунка (без накопления по кадрам): один и тот же
// миг всегда выглядит одинаково, в том числе в проверках с виртуальным временем.

import { LIGHT_MIN } from '../kit.js';

/** Ускорение падения, точек в секунду² (на экране «вниз» = к панели). */
const G = 900;
/** Сколько точек экрана вверх даёт точка высоты (взгляд «три четверти»). */
export const LIFT = 0.75;

/**
 * @typedef {object} Bit  частица, сорвавшаяся с кубика
 * @property {number} x  @property {number} y   откуда (по панели)
 * @property {number} vx @property {number} vy  скорость по панели, точек/с
 * @property {number} z  @property {number} vz  высота и скорость вверх
 * @property {number} drag  торможение по панели (больше — быстрее встаёт)
 * @property {number} bounce  доля скорости после касания (0 — прилипла)
 * @property {number} d   задержка, мс
 */

/**
 * Частица: летит из точки удара в сторону a.
 * @param {() => number} rnd
 * @param {{x: number, y: number}} at
 * @param {number} a   направление по панели, радианы
 * @param {number} sp  скорость по панели
 * @param {number} up  скорость вверх
 * @param {Partial<Bit>} [more]
 * @returns {Bit}
 */
export function bit(rnd, at, a, sp, up, more = {}) {
  return { x: at.x, y: at.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.62, z: 2 + 4 * rnd(), vz: up, drag: 3.2, bounce: 0.28, d: 0, ...more };
}

/**
 * Где частица в миг t (мс от рождения рисунка): по панели, высота, легла ли.
 * @param {Bit} b @param {number} t
 * @returns {{x: number, y: number, z: number, sx: number, sy: number, down: number}}
 *   sx, sy — где рисовать на экране; down — мс с первого касания панели (меньше нуля — ещё летит)
 */
export function fly(b, t) {
  const s = Math.max(0, t - b.d) / 1000;
  const f = (1 - Math.exp(-b.drag * s)) / b.drag;
  const x = b.x + b.vx * f;
  const y = b.y + b.vy * f;
  // первая дуга до панели, потом один маленький подскок
  const tl = (b.vz + Math.sqrt(b.vz * b.vz + 2 * G * b.z)) / G;
  let z;
  if (s < tl) z = b.z + b.vz * s - (G * s * s) / 2;
  else {
    const v2 = (G * tl - b.vz) * b.bounce;
    const q = s - tl;
    z = Math.max(0, v2 * q - (G * q * q) / 2);
  }
  return { x, y, z, sx: x, sy: y - z * LIFT, down: (s - tl) * 1000 };
}

/**
 * Цвет для 2D-запасного рисунка (только светлое, как col() в paint.js).
 * @param {[number, number, number]} c @param {number} a
 */
export function rgba(c, a) {
  if (Math.max(c[0], c[1], c[2]) < LIGHT_MIN) throw new Error(`Тёмный цвет в эффекте: ${c.join(',')}`);
  return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
}

/** Доля жизни, после которой след гаснет: до hold держится, потом мягко тает. @param {number} k @param {number} hold */
export function fade(k, hold = 0.25) {
  if (k <= hold) return 1;
  const u = Math.min(1, (k - hold) / (1 - hold));
  return Math.pow(1 - u, 1.6);
}

/**
 * Где сейчас нарисован кубик: точка на панели под ним (gx, gy) и середина
 * картинки на экране (sy), с учётом высоты (взгляд «три четверти»).
 * @param {any} d @param {number} tilt  TILT из dice/draw.js
 */
export function dieNow(d, tilt) {
  const gx = d.x + d.offX;
  const gy = d.y + d.offY;
  return { gx, gy, sy: gy - Math.max(0, d.z - d.zRest) * tilt };
}

/**
 * Частица, которая сидела на кубике и сорвалась с него (слово Алексея: всё
 * осыпается с самого кубика, а не из следа). Рождается на силуэте кубика там,
 * где он нарисован сейчас, на своей высоте, и падает на панель.
 * @param {{gx: number, gy: number, sy: number}} dn  где кубик (dieNow)
 * @param {number} R  радиус кубика
 * @param {{a: number, q: number, sp: number, dirA: number, up: number, d: number}} s  место на кубике и толчок
 * @param {Partial<Bit>} [more]
 * @returns {Bit}
 */
export function shed(dn, R, s, more = {}) {
  const ox = Math.cos(s.a) * R * s.q;
  const oy = Math.sin(s.a) * R * s.q * 0.9;
  // точка панели под частицей — у нижнего края кубика; высота — до её места на картинке
  const gy = dn.gy + R * 0.35;
  const sy = dn.sy + oy;
  return { x: dn.gx + ox, y: gy, vx: Math.cos(s.dirA) * s.sp + ox * 2.2, vy: Math.sin(s.dirA) * s.sp * 0.6, z: Math.max(1, (gy - sy) / LIFT), vz: s.up, drag: 2.6, bounce: 0.35, d: s.d, ...more };
}
