// @ts-check
// Рисование кубика на его маленьком холсте: грани с честным светом,
// тонкие светлые рёбра, цифры лежат прямо на гранях (с наклоном грани).
// Взгляд сверху на стол; чем выше кубик, тем он крупнее.
//
// Цвета берутся из облика (CSS-переменные --die-*), чтобы общий стиль
// приложения (тред C1) менял кубик без правки кода. Ничего тёмного вокруг
// кубика не рисуется: ни тени, ни пятна (завет 5).

import { drawCarry, carryFace } from './carry.js';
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
 * @property {number} [px]      точек холста на css-пиксель (для размытия свечения), по умолчанию 1
 * @property {Record<string, number>|null} [coat]  покрытия граней 0…1 (B3): heat, ice, acid, poi, necro, rad, elec
 * @property {number} [seed]    узор инея и потёков у этого кубика
 * @property {{kind: string, a: number, loose?: number}|null} [carry]  вид урона, который кубик несёт на себе (carry.js)
 */

/**
 * Покрытия граней (B3, таблица react.js, строка «кубик»). Цвет грани только
 * светлеет: каждое покрытие тянет её к светлому цвету (завет 5).
 * [тёмная сторона, светлая сторона, сила, цвет рёбер]
 * @type {Record<string, {lo: RGB, hi: RGB, k: number, edge: RGB}>}
 */
export const COAT = {
  heat: { lo: [255, 118, 58], hi: [255, 226, 160], k: 0.72, edge: [255, 214, 140] },
  ice: { lo: [150, 192, 232], hi: [236, 248, 255], k: 0.62, edge: [244, 252, 255] },
  acid: { lo: [168, 214, 92], hi: [234, 255, 170], k: 0.36, edge: [232, 255, 170] },
  poi: { lo: [118, 196, 118], hi: [204, 255, 196], k: 0.45, edge: [196, 255, 186] },
  necro: { lo: [176, 188, 184], hi: [228, 240, 236], k: 0.72, edge: [150, 255, 206] },
  rad: { lo: [255, 232, 186], hi: [255, 253, 240], k: 0.7, edge: [255, 250, 228] },
  elec: { lo: [150, 186, 255], hi: [232, 244, 255], k: 0.28, edge: [226, 240, 255] },
};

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
  /** @type {number[]} освещённость граней */
  const lits = [];
  for (let f = 0; f < s.faces.length; f++) {
    const n = rot(M, s.faces[f].n);
    const nv = n[0] * V[0] + n[1] * V[1] + n[2] * V[2];
    nzs.push(nv);
    if (nv <= 0.001) continue;
    vis.push(f);
    const b = 0.26 + 0.66 * Math.max(0, n[0] * L[0] + n[1] * L[1] + n[2] * L[2]);
    lits[f] = b;
    const sp = Math.pow(Math.max(0, n[0] * H[0] + n[1] * H[1] + n[2] * H[2]), 28) * 0.5;
    let c = [0, 1, 2].map((j) => {
      const base = pal.shade[j] + (pal.lit[j] - pal.shade[j]) * b;
      return Math.round(base + (pal.spec[j] - base) * sp);
    });
    if (o.carry) c = carryFace(/** @type {RGB} */ (c), b, o.carry.kind, o.carry.a);
    if (o.coat) c = coatFace(/** @type {RGB} */ (c), b, o.coat);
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
  if (o.carry) drawCarry(ctx, s, sx, sy, vis, nzs, lits, k, o.carry.kind, o.carry.a, o.seed ?? 1, o.carry.loose ?? 0);
  if (o.coat) coatOver(ctx, s, sx, sy, vis, cx, cy, k, o.coat, o.seed ?? 1);

  // цифры
  ctx.font = pal.font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const glow = o.glow ?? 0;
  // цифра ставится поверх масштаба холста: save → transform → restore
  // (без getTransform: его нет в старых Safari)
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
    ctx.save();
    ctx.transform(rx, ry, ux, uy, ax, ay);
    if (isRes) {
      ctx.shadowColor = `rgba(${pal.glow[0]},${pal.glow[1]},${pal.glow[2]},${(0.9 * glow).toFixed(3)})`;
      ctx.shadowBlur = 14 * glow * (o.px ?? 1);
    }
    let ink = isRes ? mix(pal.ink, [255, 248, 230], 0.5 * glow) : pal.ink;
    // на раскалённой и светящейся грани цифра светлеет вместе с ней
    const hot = Math.max(o.coat?.heat ?? 0, o.coat?.rad ?? 0, o.carry && o.carry.kind === 'fire' ? o.carry.a : 0);
    if (hot > 0) ink = mix(ink, [255, 252, 238], 0.6 * hot);
    ctx.fillStyle = `rgba(${ink[0]},${ink[1]},${ink[2]},${a.toFixed(3)})`;
    ctx.fillText(l.text, 0, 2);
    if (l.mark) ctx.fillRect(-15, 30, 30, 5);
    ctx.restore();
  }
}

/**
 * Цвет грани под покрытиями.
 * @param {RGB} c  цвет грани
 * @param {number} b  освещённость грани 0…1
 * @param {Record<string, number>} coat
 * @returns {RGB}
 */
function coatFace(c, b, coat) {
  // некротическая энергия: сначала цвет уходит в серый той же яркости, потом бледнеет
  const n = coat.necro ?? 0;
  if (n > 0) {
    const L = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
    c = mix(c, [L, L, L], 0.85 * n);
  }
  for (const ch of ['necro', 'heat', 'ice', 'acid', 'poi', 'rad', 'elec']) {
    const a = coat[ch];
    if (!a) continue;
    const C = COAT[ch];
    c = mix(c, mix(C.lo, C.hi, b), C.k * a);
  }
  return c;
}

/**
 * Рёбра и узоры покрытий поверх граней, внутри силуэта кубика: иней, разъедание, заряд.
 * @param {CanvasRenderingContext2D} ctx @param {Shape} s
 * @param {Float64Array} sx @param {Float64Array} sy @param {number[]} vis
 * @param {number} cx @param {number} cy @param {number} k
 * @param {Record<string, number>} coat @param {number} seed
 */
function coatOver(ctx, s, sx, sy, vis, cx, cy, k, coat, seed) {
  ctx.save();
  ctx.beginPath();
  for (const f of vis) {
    const face = s.faces[f];
    ctx.moveTo(sx[face.vi[0]], sy[face.vi[0]]);
    for (let a = 1; a < face.vi.length; a++) ctx.lineTo(sx[face.vi[a]], sy[face.vi[a]]);
    ctx.closePath();
  }
  const outline = new Path2D();
  for (const f of vis) {
    const face = s.faces[f];
    outline.moveTo(sx[face.vi[0]], sy[face.vi[0]]);
    for (let a = 1; a < face.vi.length; a++) outline.lineTo(sx[face.vi[a]], sy[face.vi[a]]);
    outline.closePath();
  }
  ctx.clip();
  // рёбра в цвет покрытия (самое сильное)
  let best = '';
  let ba = 0;
  for (const ch of Object.keys(coat)) if (COAT[ch] && coat[ch] > ba) ((best = ch), (ba = coat[ch]));
  if (best) {
    const e = COAT[best].edge;
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(0.8, k * (best === 'elec' ? 0.06 : 0.04));
    ctx.strokeStyle = `rgba(${e[0]},${e[1]},${e[2]},${(0.9 * ba).toFixed(3)})`;
    ctx.stroke(outline);
  }
  const rnd = lcg(seed * 9301 + 49297);
  // лёд: веточки инея от края к середине
  const ice = coat.ice ?? 0;
  if (ice > 0) {
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(0.6, k * 0.028);
    ctx.strokeStyle = `rgba(246,252,255,${(0.85 * ice).toFixed(3)})`;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + (rnd() - 0.5) * 0.5;
      const r0 = k * (0.95 - 0.1 * rnd());
      const r1 = k * (0.42 + 0.22 * rnd()) * (0.4 + 0.6 * ice);
      const x0 = cx + Math.cos(a) * r0;
      const y0 = cy + Math.sin(a) * r0;
      const x1 = cx + Math.cos(a) * (r0 - r1);
      const y1 = cy + Math.sin(a) * (r0 - r1);
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      for (const u of [0.35, 0.65]) {
        const mx = x0 + (x1 - x0) * u;
        const my = y0 + (y1 - y0) * u;
        for (const sg of [-1, 1]) {
          const a2 = a + Math.PI + sg * 0.9;
          const l2 = r1 * 0.3;
          ctx.moveTo(mx, my);
          ctx.lineTo(mx + Math.cos(a2) * l2, my + Math.sin(a2) * l2);
        }
      }
    }
    ctx.stroke();
  }
  // кислота: грани разъедены светлыми оспинками с яркой кромкой
  const acid = coat.acid ?? 0;
  if (acid > 0) {
    ctx.lineWidth = Math.max(0.6, k * 0.025);
    for (let i = 0; i < 7; i++) {
      const an = rnd() * Math.PI * 2;
      const rr = Math.sqrt(rnd()) * 0.72 * k;
      const x = cx + Math.cos(an) * rr;
      const y = cy + Math.sin(an) * rr;
      const R = k * (0.05 + 0.08 * rnd()) * Math.min(1, 0.4 + acid);
      ctx.fillStyle = `rgba(224,255,150,${(0.28 * acid).toFixed(3)})`;
      ctx.strokeStyle = `rgba(244,255,214,${(0.85 * acid).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(x, y, R, R * (0.7 + 0.3 * rnd()), rnd() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  // некротическая энергия: призрачные мятные струи стекают по граням и ветвятся
  const necro = coat.necro ?? 0;
  if (necro > 0) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const st = k * 0.12;
    const path = new Path2D();
    for (let i = 0; i < 4; i++) {
      let x = cx + (rnd() - 0.5) * 1.1 * k;
      let y = cy - k * (0.5 + 0.35 * rnd());
      let h = Math.PI / 2 + (rnd() - 0.5) * 0.8;
      const L = k * (0.7 + 0.8 * rnd()) * Math.min(1, necro * 1.3);
      path.moveTo(x, y);
      for (let d = 0; d < L; d += st) {
        h += (Math.PI / 2 - h) * 0.2 + (rnd() - 0.5) * 0.6;
        x += Math.cos(h) * st;
        y += Math.sin(h) * st;
        path.lineTo(x, y);
      }
    }
    for (const [lw, c, al] of /** @type {[number, string, number][]} */ ([
      [k * 0.05, '150,255,206', 0.9],
      [k * 0.02, '236,255,246', 1],
    ])) {
      ctx.lineWidth = Math.max(0.5, lw);
      ctx.strokeStyle = `rgba(${c},${(al * necro).toFixed(3)})`;
      ctx.stroke(path);
    }
  }
  ctx.restore();
}

/** Простая случайность с зерном для узора. @param {number} seed */
function lcg(seed) {
  let x = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
  return () => (x = (x * 48271) % 2147483647) / 2147483647;
}

/** @param {RGB} a @param {RGB} b @param {number} t @returns {RGB} */
function mix(a, b, t) {
  return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
}
