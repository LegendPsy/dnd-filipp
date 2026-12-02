// @ts-check
// Рисование кубика на его маленьком холсте: грани с честным светом,
// тонкие светлые рёбра, цифры лежат прямо на гранях (с наклоном грани).
// Взгляд сверху на стол; чем выше кубик, тем он крупнее.
//
// Цвета берутся из облика (CSS-переменные --die-*), чтобы общий стиль
// приложения (тред C1) менял кубик без правки кода. Ничего тёмного вокруг
// кубика не рисуется: ни тени, ни пятна (завет 5).

import { rot } from './shapes.js';

/** @typedef {import('./shapes.js').Shape} Shape */
/** @typedef {[number, number, number]} RGB */

/**
 * @typedef {object} Palette
 * @property {RGB} shade   грань в тени
 * @property {RGB} lit     грань на свету
 * @property {RGB} spec    блик
 * @property {string} edge рёбра
 * @property {RGB} ink     цифры
 * @property {RGB} glow    свет цифры результата
 * @property {string} font
 */

/** Свет: сверху слева и чуть спереди (x вправо, y вниз, z к глазу). */
const L = norm3([-0.42, -0.58, 0.7]);
/**
 * Взгляд «три четверти» (как в играх с видом сверху): глаз сверху и чуть
 * со стороны игрока. Точка выше над столом рисуется выше на экране
 * на TILT своей высоты, поэтому видны верх и ближние боковые грани.
 * Верхняя грань при этом не искажается: цифра результата читается прямо.
 */
export const TILT = 0.32;
/** Куда смотрит глаз (единичный): видны грани, чья нормаль смотрит сюда. */
const V = norm3([0, TILT, 1]);
/** Середина между светом и взглядом: для блика. */
const H = norm3([L[0] + V[0], L[1] + V[1], L[2] + V[2]]);

/** @param {number[]} a @returns {[number, number, number]} */
function norm3(a) {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}

/** Цвета по умолчанию: аметистовое стекло, золотые цифры и рёбра. */
export const DEFAULT_PALETTE = /** @type {Palette} */ ({
  shade: [40, 31, 60],
  lit: [128, 106, 172],
  spec: [255, 240, 214],
  edge: 'rgba(246, 222, 172, 0.55)',
  ink: [255, 232, 178],
  glow: [255, 214, 140],
  font: "700 64px Georgia, 'Times New Roman', 'Noto Serif', serif",
});

/**
 * Цвета кубика из облика: переменные --die-shade, --die-lit, --die-spec,
 * --die-edge, --die-ink, --die-glow на элементе (обычно корень сцены).
 * @param {Element} el
 * @returns {Palette}
 */
export function readPalette(el) {
  const cs = getComputedStyle(el);
  /** @param {string} name @param {RGB} def @returns {RGB} */
  const rgb = (name, def) => parseRGB(cs.getPropertyValue(name)) ?? def;
  const edge = cs.getPropertyValue('--die-edge').trim();
  const font = cs.getPropertyValue('--die-font').trim();
  return {
    shade: rgb('--die-shade', DEFAULT_PALETTE.shade),
    lit: rgb('--die-lit', DEFAULT_PALETTE.lit),
    spec: rgb('--die-spec', DEFAULT_PALETTE.spec),
    edge: edge || DEFAULT_PALETTE.edge,
    ink: rgb('--die-ink', DEFAULT_PALETTE.ink),
    glow: rgb('--die-glow', DEFAULT_PALETTE.glow),
    font: font ? `700 64px ${font}` : DEFAULT_PALETTE.font,
  };
}

/**
 * «#rrggbb» или «rgb(r, g, b)» → [r, g, b].
 * @param {string} s
 * @returns {RGB|null}
 */
export function parseRGB(s) {
  s = (s || '').trim();
  let m = /^#([0-9a-f]{6})$/i.exec(s);
  if (m) {
    const n = parseInt(m[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  m = /^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/i.exec(s);
  if (m) return [Number(m[1]), Number(m[2]), Number(m[3])];
  return null;
}

/**
 * @typedef {object} DrawOpts
 * @property {number} [glow]    0…1 свет цифры результата (вспыхивает, когда кубик лёг)
 * @property {number} [result]  какая грань — результат (для свечения), −1 — нет
 * @property {string} [resultText] для к4: какая цифра результат
 */

/**
 * Нарисовать кубик.
 * @param {CanvasRenderingContext2D} ctx   уже с масштабом под плотность экрана
 * @param {Shape} s
 * @param {ArrayLike<number>} M  поворот 3×3 (по строкам)
 * @param {number} cx  центр на холсте, css px
 * @param {number} cy
 * @param {number} k   пикселей на единицу радиуса (радиус кубика на экране)
 * @param {Palette} pal
 * @param {DrawOpts} [o]
 */
export function drawDie(ctx, s, M, cx, cy, k, pal, o = {}) {
  const nv = s.v.length;
  // вершины на экране
  const sx = new Float64Array(nv);
  const sy = new Float64Array(nv);
  for (let i = 0; i < nv; i++) {
    const p = s.v[i];
    const wz = M[6] * p[0] + M[7] * p[1] + M[8] * p[2];
    sx[i] = cx + (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) * k;
    sy[i] = cy + (M[3] * p[0] + M[4] * p[1] + M[5] * p[2] - TILT * wz) * k;
  }
  /** @type {number[]} видимые грани */
  const vis = [];
  /** @type {number[]} */
  const nzs = [];
  for (let f = 0; f < s.faces.length; f++) {
    const n = rot(M, s.faces[f].n);
    const nv = n[0] * V[0] + n[1] * V[1] + n[2] * V[2];
    nzs.push(nv);
    if (nv <= 0.001) continue;
    vis.push(f);
    const b = 0.26 + 0.66 * Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
    const sp = Math.pow(Math.max(0, n[0] * H[0] + n[1] * H[1] + n[2] * H[2]), 28) * 0.5;
    const c = [0, 1, 2].map((j) => {
      const base = pal.shade[j] + (pal.lit[j] - pal.shade[j]) * b;
      return Math.round(base + (pal.spec[j] - base) * sp);
    });
    const face = s.faces[f];
    ctx.beginPath();
    ctx.moveTo(sx[face.vi[0]], sy[face.vi[0]]);
    for (let a = 1; a < face.vi.length; a++) ctx.lineTo(sx[face.vi[a]], sy[face.vi[a]]);
    ctx.closePath();
    ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`;
    ctx.fill();
  }
  // рёбра видимых граней
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(0.7, k * 0.028);
  ctx.strokeStyle = pal.edge;
  ctx.beginPath();
  for (const f of vis) {
    const face = s.faces[f];
    ctx.moveTo(sx[face.vi[0]], sy[face.vi[0]]);
    for (let a = 1; a < face.vi.length; a++) ctx.lineTo(sx[face.vi[a]], sy[face.vi[a]]);
    ctx.closePath();
  }
  ctx.stroke();

  // цифры
  ctx.font = pal.font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const glow = o.glow ?? 0;
  // масштаб холста под плотность экрана: цифры ставятся поверх него
  const m = ctx.getTransform();
  for (const l of s.labels) {
    const nz = nzs[l.face];
    // цифры на гранях «вскользь» не рисуем: они не читаются и рябят
    const a = Math.min(1, (nz - 0.18) / 0.32);
    if (a <= 0) continue;
    const at = rot(M, l.at);
    const up = rot(M, l.up);
    const rt = rot(M, l.right);
    // высота цифр 64 px шрифта → нужный размер
    const sc = (l.size * k) / 64;
    const isRes = glow > 0 && (s.id === 'd4' ? l.text === o.resultText : l.face === o.result);
    // плоскость грани на экране: ось x цифры → правый край, ось y → вниз по цифре
    // взгляд «три четверти»: y на экране = y − TILT·z
    const rx = rt[0] * sc;
    const ry = (rt[1] - TILT * rt[2]) * sc;
    const ux = -up[0] * sc;
    const uy = -(up[1] - TILT * up[2]) * sc;
    const ax = cx + at[0] * k;
    const ay = cy + (at[1] - TILT * at[2]) * k;
    ctx.setTransform(m.a * rx + m.c * ry, m.b * rx + m.d * ry, m.a * ux + m.c * uy, m.b * ux + m.d * uy, m.a * ax + m.c * ay + m.e, m.b * ax + m.d * ay + m.f);
    if (isRes) {
      ctx.shadowColor = `rgba(${pal.glow[0]},${pal.glow[1]},${pal.glow[2]},${(0.9 * glow).toFixed(3)})`;
      ctx.shadowBlur = 14 * glow * Math.abs(m.a);
    }
    const ink = isRes ? mix(pal.ink, [255, 248, 230], 0.5 * glow) : pal.ink;
    ctx.fillStyle = `rgba(${ink[0]},${ink[1]},${ink[2]},${a.toFixed(3)})`;
    ctx.fillText(l.text, 0, 2);
    if (l.mark) ctx.fillRect(-15, 30, 30, 5);
    if (isRes) {
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
    }
  }
  ctx.setTransform(m);
}

/** @param {RGB} a @param {RGB} b @param {number} t @returns {RGB} */
function mix(a, b, t) {
  return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
}
