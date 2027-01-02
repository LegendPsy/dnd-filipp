// Проверка зрения: страница eyes.html рисует одно и то же двумя десятками способов, а мы смотрим на НАСТОЯЩИЙ снимок экрана,
// вышло ли. Так телефон сам говорит, чему на нём верить: «кнопки не видно» на телефоне, который не видит кнопку
// и на пробной странице, это не ошибка приложения.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export const GREEN = [63, 166, 107];
const NEAR = 42; // снимок айфона чуть меняет цвет, дырка и чужой цвет отличаются намного сильнее

/** Инструмент для картинок: на машине телефона он стоит отдельно от приложения. */
export const sharpOf = async () => (await import(join(process.env.PHONE_MODULES ?? '', 'node_modules/sharp/lib/index.js'))).default;

/**
 * Какие квадраты на снимке не зелёные.
 * @param {{data: Uint8Array|Buffer, width: number, height: number, channels: number}} img
 * @param {{name: string, x: number, y: number}[]} marks середины квадратов в точках экрана
 * @param {number} k сколько точек снимка в одной точке экрана
 * @returns {{name: string, rgb: number[]}[]}
 */
export function wrong(img, marks, k) {
  const out = [];
  for (const m of marks) {
    let good = 0, all = 0; const sum = [0, 0, 0];
    for (let dy = -4; dy <= 4; dy += 2) for (let dx = -4; dx <= 4; dx += 2) {
      const x = Math.round((m.x + dx) * k), y = Math.round((m.y + dy) * k);
      all++;
      if (x < 0 || y < 0 || x >= img.width || y >= img.height) continue;
      const at = (y * img.width + x) * img.channels, c = [img.data[at], img.data[at + 1], img.data[at + 2]];
      c.forEach((v, i) => { sum[i] += v; });
      if (c.every((v, i) => Math.abs(v - GREEN[i]) <= NEAR)) good++;
    }
    if (good < all * 0.8) out.push({ name: m.name, rgb: sum.map((v) => Math.round(v / all)) });
  }
  return out;
}

/** Прочитать снимок в точки. @param {string} file */
export async function pixels(file) {
  const sharp = await sharpOf();
  const { data, info } = await sharp(readFileSync(file)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height, channels: info.channels };
}

/**
 * Подписи кнопок, которых на снимке нет, хотя страница уверена, что они видны: на их месте ровный цвет.
 * @param {{data: Uint8Array|Buffer, width: number, height: number, channels: number}} img
 * @param {{text: string, x: number, y: number, w: number, h: number}[]} inks места подписей в точках экрана
 * @param {number} k
 * @returns {string[]}
 */
export function missing(img, inks, k) {
  return inks.filter((i) => {
    let lo = 255, hi = 0;
    const x1 = Math.max(0, Math.round(i.x * k)), x2 = Math.min(img.width - 1, Math.round((i.x + i.w) * k));
    for (let y = Math.max(0, Math.round(i.y * k)); y <= Math.min(img.height - 1, Math.round((i.y + i.h) * k)); y++) for (let x = x1; x <= x2; x++) {
      const at = (y * img.width + x) * img.channels, l = img.data[at] * 0.3 + img.data[at + 1] * 0.59 + img.data[at + 2] * 0.11;
      if (l < lo) lo = l;
      if (l > hi) hi = l;
    }
    return hi - lo < 16;
  }).map((i) => i.text);
}

/** Какая доля экрана сменилась между снимками (0…1). @typedef {{data: Uint8Array|Buffer, width: number, height: number, channels: number}} Img @param {Img} a @param {Img} b */
export function differ(a, b) {
  if (a.width !== b.width || a.height !== b.height) return 1;
  let n = 0, all = 0;
  for (let y = 0; y < a.height; y += 4) for (let x = 0; x < a.width; x += 4) {
    const i = (y * a.width + x) * a.channels;
    all++;
    if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) > 60) n++;
  }
  return n / all;
}

/**
 * Где на снимке на самом деле стоят буквы: два снимка, со словами и со спрятанными словами, и место, где они разошлись.
 * @param {Img} on @param {Img} off @param {{x: number, y: number, w: number, h: number}} box где искать, в точках экрана @param {number} k
 * @returns {{top: number, bottom: number}|null} верх и низ букв в точках экрана
 */
export function inkOf(on, off, box, k) {
  let top = -1, bottom = -1;
  for (let y = Math.max(0, Math.round(box.y * k)); y < Math.min(on.height, Math.round((box.y + box.h) * k)); y++) {
    let n = 0;
    for (let x = Math.max(0, Math.round(box.x * k)); x < Math.min(on.width, Math.round((box.x + box.w) * k)); x++) {
      const i = (y * on.width + x) * on.channels;
      if (Math.abs(on.data[i] - off.data[i]) + Math.abs(on.data[i + 1] - off.data[i + 1]) + Math.abs(on.data[i + 2] - off.data[i + 2]) > 150) n++;
    }
    if (n >= 2) { if (top < 0) top = y; bottom = y + 1; }
  }
  return top < 0 ? null : { top: top / k, bottom: bottom / k };
}
