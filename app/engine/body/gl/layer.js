// @ts-check
// Холст «над» на WebGL2 (этап W, решение Алексея 2026-12-02: «все всегда
// рисовать в WebGL… богаче, тоньше, детализированнее»). Планка — уровень
// Path of Exile 2.
//
// Чем рисуют рисунки (paint.js, свойство gl):
//   перо (pen) — мазки с мягким краем, который считается в шейдере, поэтому
//     тонко и чётко при любой плотности экрана:
//       line   светящаяся линия, толщина и прозрачность по точкам, круглые концы;
//       disc   мягкое пятно или эллипс; ring — кольцо; fan — заливка звёздной
//       фигуры с цветом от середины к краю; radial — круглый переход цвета;
//   материал (mat) — прямоугольник, каждая точка которого считается своим
//     шейдером: шум, ячейки, растворение с горящей кромкой, дым, лучи.
//
// Только светлое (завет 5): цвета пера проходят ту же проверку, что col();
// любой материал в конце поднимается до светлоты LIGHT_MIN — тёмная точка
// не может появиться, даже если шейдер ошибся.
//
// Настоящие куски интерфейса (texPoly, осколки со снимка тела, snap.js) —
// исключение: это сама карточка своими цветами, а не рисунок эффекта.
// Их шейдер без подъёма до светлого, но кусок может только светлеть
// (c + l·(свет − c), l ≥ 0), темнее своего места в снимке он не станет.
// Проверки «только светлое» читают холст без настоящих кусков (read с
// hideReal), то есть всё, что эффект добавил сам.
//
// Покрытие обрезается по скруглённому телу (в его координатах) и не ложится
// на детей тела; всё — по скруглённой раме экрана. Край обрезки мягкий
// (в одну точку экрана), без лесенки.

import { LIGHT_MIN, MAX_SPOTS, SEG_W } from './kit.js';

/** @typedef {[number, number, number]} RGB */
/** @typedef {[number, number, number, number, number, number]} Mat */

/** Сколько детей тела вырезается из покрытия (больше — редкость, лишние не вырезаются). */
const MAX_KIDS = 16;

/**
 * Выключатели ускорений (PERF.md). Ни одно ускорение не меняет ни одной точки
 * картинки; выключатель нужен, чтобы это проверить (сверка кадров «включено |
 * выключено») и измерить на телефоне, что оно даёт. Стенд: ?off=scissor,kids,cache.
 *   scissor — покрытие тела не закрашивается за границами тела (ножницы видеокарты);
 *   kids    — под детьми тела покрытие не закрашивается вовсе (трафарет видеокарты).
 *             Включается само, только когда окупается: покрытия тела большие и
 *             плотные (см. KIDS_PAY), а видеокарта настоящая (программная
 *             отбрасывает точку по трафарету уже после шейдера: выигрыша нет);
 *   split   — вдали от детей обрезка их не проверяет: покрытие рисуется двумя
 *             вызовами, «вдали» и «у края ребёнка» (только вместе с kids).
 *             Пока выключено: выигрыш зависит от видеокарты, ждём замера на телефонах;
 *   cache   — числа материала не пересылаются видеокарте повторно, пока не изменились;
 *   early   — тяжёлые материалы выходят из шейдера рано там, где итог заведомо тот же
 *             (сейчас кислота acidPool, gl/acid.js; задание С4): точка в точку, а
 *             выключатель нужен, чтобы замер на телефоне сравнил «с ним | без него»;
 *   force   — для проверок: трафарет детей всегда, когда он возможен (не глядя, окупается ли);
 *   soft    — считать видеокарту программной (true) или настоящей (false); null — как есть.
 * @type {{scissor: boolean, kids: boolean, split: boolean, cache: boolean, early: boolean, force: boolean, soft: boolean|null}}
 */
export const TUNE = { scissor: true, kids: true, split: false, cache: true, early: true, force: false, soft: null };

/**
 * Когда отмечать детей тела в трафарете. Детей отмечаем только там, где лежат
 * покрытия тела (в их общих границах), так что цена трафарета — границы
 * покрытий, а выигрыш — то, что покрытия закрашивали бы под детьми. Окупается,
 * когда покрытия плотные (занимают не меньше этой доли своих границ: росчерки
 * линий не в счёт) и не мелкие (не меньше стольких точек холста).
 */
const KIDS_PAY = 0.25;
const KIDS_MIN_PX = 40000;
export { MAX_SPOTS };
/** Чисел на вершину: место (2), цвет (4), uv (2), вид и три числа (4). */
const FV = 12;
/** @type {[number, number, number]} */
const WHITE = [255, 255, 255];

const VERT = `#version 300 es
in vec2 aPos; in vec4 aCol; in vec2 aUV; in vec4 aK;
uniform mat3 uM; uniform vec2 uRes;
out vec4 vCol; out vec2 vUV; out vec4 vK; out vec2 vLocal; out vec2 vScene;
void main(){
  vec3 s = uM * vec3(aPos, 1.0);
  vScene = s.xy; vLocal = aPos; vCol = aCol; vUV = aUV; vK = aK;
  gl_Position = vec4(s.x / uRes.x * 2.0 - 1.0, 1.0 - s.y / uRes.y * 2.0, 0.0, 1.0);
}`;

/** Общее начало шейдера точки: входы, шум, обрезка. */
export const COMMON = `#version 300 es
precision highp float;
in vec4 vCol; in vec2 vUV; in vec4 vK; in vec2 vLocal; in vec2 vScene;
uniform int uClip; uniform vec4 uBody; uniform float uBodyR;
uniform int uKidN; uniform vec4 uKidA[${MAX_KIDS}]; uniform vec4 uKidB[${MAX_KIDS}]; uniform vec4 uKidR[${MAX_KIDS}];
uniform vec4 uFrame;
uniform float uT;
uniform vec4 uA; uniform vec4 uB; uniform vec4 uC; uniform vec4 uD;
uniform vec3 uK1; uniform vec3 uK2; uniform vec3 uK3;
uniform vec4 uS[${MAX_SPOTS}]; uniform vec4 uS2[${MAX_SPOTS}]; uniform int uSN;
uniform sampler2D uTex;
out vec4 o;
const float TAU = 6.28318530718;
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
float vnoise(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y); }
float fbm(vec2 p){ float s = 0.0; float a = 0.5; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; } return s; }
float fbm3(vec2 p){ float s = 0.0; float a = 0.5; for (int i = 0; i < 3; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; } return s / 0.875; }
// ячейки: x — расстояние до ближайшей середины, y — до второй, z — число ячейки
vec3 cells(vec2 p, float t){ vec2 i = floor(p); vec2 f = fract(p); float d1 = 8.0; float d2 = 8.0; float id = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); vec2 h = hash22(i + g);
    vec2 r = g + 0.5 + 0.38 * sin(t + TAU * h) - f; float d = dot(r, r);
    if (d < d1) { d2 = d1; d1 = d; id = hash12(i + g + 3.7); } else if (d < d2) { d2 = d; } }
  return vec3(sqrt(d1), sqrt(d2), id); }
float rrect(vec2 p, vec4 r, float rad){ vec2 c = r.xy + r.zw * 0.5; vec2 q = abs(p - c) - (r.zw * 0.5 - rad); return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - rad; }
float prof(float d, float c){ float f = clamp((1.0 - d) / max(1.0 - c, 1e-4), 0.0, 1.0); return f * f * (3.0 - 2.0 * f); }
float clipMask(){
  float px = uFrame.w;
  float a = clamp(0.5 - rrect(vScene, vec4(0.0, 0.0, uFrame.xy), uFrame.z) / px, 0.0, 1.0);
  if (uClip == 1) {
    a *= clamp(0.5 - rrect(vLocal, uBody, uBodyR) / px, 0.0, 1.0);
    for (int i = 0; i < ${MAX_KIDS}; i++) { if (i >= uKidN) break;
      vec2 q = vec2(uKidA[i].x * vScene.x + uKidA[i].z * vScene.y + uKidB[i].x, uKidA[i].y * vScene.x + uKidA[i].w * vScene.y + uKidB[i].y);
      a *= clamp(0.5 + rrect(q, uKidR[i], uKidB[i].z) / px, 0.0, 1.0); }
  }
  return a;
}
vec4 shade();
void main(){
  vec4 c = shade();
  float a = clamp(c.a, 0.0, 1.0) * clipMask();
  if (a < 0.002) discard;
  float m = max(c.r, max(c.g, c.b));
  const float LMIN = ${(LIGHT_MIN / 255).toFixed(4)};
  if (m < LMIN) c.rgb = m < 1e-3 ? vec3(LMIN) : c.rgb * (LMIN / m);
  o = vec4(min(c.rgb, vec3(1.0)) * a, a);
}
`;

/** Подъём тёмного до светлого в конце шейдера (нет только у настоящих кусков интерфейса). */
const LIFT = '  if (m < LMIN) c.rgb = m < 1e-3 ? vec3(LMIN) : c.rgb * (LMIN / m);\n';
/** Начало шейдера настоящих кусков: всё то же, без подъёма до светлого. */
const COMMON_REAL = COMMON.replace(LIFT, '');
if (COMMON_REAL === COMMON) throw new Error('Не нашёл подъём до светлого в шейдере');

/** Перо: вид мазка в aK.x — 0 ровная заливка, 1 мягкое пятно или линия, 2 кольцо. */
const INK = `
vec4 shade(){
  float a = vCol.a;
  if (vK.x > 1.5) a *= prof(abs(length(vUV) - vK.z) / vK.w, vK.y);
  else if (vK.x > 0.5) a *= prof(length(vUV), vK.y);
  return vec4(vCol.rgb, a);
}`;

/**
 * Картинка (кубик для двойников): цвет картинки, подкрашенный цветом пера на долю vK.y.
 * Тёмные места картинки поднимаются до светлого в общем конце шейдера.
 */
const TEX = `
vec4 shade(){
  vec4 c = texture(uTex, vUV);
  if (c.a < 0.004) return vec4(0.0);
  vec3 rgb = c.rgb / c.a;
  float l = max(rgb.r, max(rgb.g, rgb.b));
  return vec4(mix(rgb, vCol.rgb * (0.6 + 0.4 * l), vK.y), c.a * vCol.a);
}`;

/**
 * Настоящий кусок интерфейса (осколок со снимка тела): своими цветами, без
 * подъёма до светлого. Только светлеет: вся грань на долю vK.y к цвету
 * vCol (свет), у кромки ещё на vK.w (блик кромки), vK.z — до кромки, px,
 * vK.x — ширина блика, px.
 */
const PIECE = `
vec4 shade(){
  vec4 c = texture(uTex, vUV);
  if (c.a < 0.004) return vec4(0.0);
  vec3 rgb = c.rgb / c.a;
  float rim = exp(-max(vK.z, 0.0) / max(vK.x, 0.05)) * vK.w;
  float l = clamp(vK.y + rim, 0.0, 1.0);
  rgb += l * max(vCol.rgb - rgb, 0.0);
  return vec4(rgb, c.a * vCol.a);
}`;

/**
 * @typedef {object} Uniforms  свои числа материала
 * @property {number} [t]  время, мс
 * @property {number[]} [a] @property {number[]} [b] @property {number[]} [c] @property {number[]} [d]  до четырёх чисел
 * @property {RGB} [k1] @property {RGB} [k2] @property {RGB} [k3]  цвета 0…255 (только светлые)
 * @property {number[][]} [s]  массив до MAX_SPOTS четвёрок (пятна, точки)
 * @property {number[][]} [s2] второй такой массив
 * @property {Float32Array} [seg]  длинный список чисел для материала (uSeg): строки по SEG_W
 *   точек RGBA; материал читает его texelFetch, номер куска — в вершинах (mat(…, k)).
 *   Так много кусков со своими отрезками рисуются одним вызовом.
 */

/**
 * @typedef {object} Clip  обрезка покрытия по телу
 * @property {{x: number, y: number, w: number, h: number}} rect  тело в своих координатах
 * @property {number} r  скругление
 * @property {{inv: Mat, m: Mat, rect: {x: number, y: number, w: number, h: number}, r: number}[]} kids  дети: обратное положение, положение, место, скругление
 */

/**
 * @typedef {object} Plan  как рисовать покрытие одного тела в этом кадре
 * @property {Mat} M  положение тела, для которого посчитаны границы
 * @property {number} x0 @property {number} y0 @property {number} x1 @property {number} y1
 *   границы тела в точках холста (с запасом: вне их обрезка тела даёт ноль) — ножницы
 * @property {number} first  где в общем буфере лежат фигуры детей (−1 — их нет)
 * @property {number} outer  вершин у фигур «у края ребёнка» (вне их ребёнок обрезку не трогает)
 * @property {number} inner  вершин у фигур «под ребёнком» (внутри них обрезка даёт ноль)
 * @property {number[][]} holes  фигуры «под ребёнком» в координатах сцены, по 16 чисел (для измерителя)
 * @property {number[][]} boxes  их границы: [x0, y0, x1, y1]
 * @property {number} area  сколько площади занимают покрытия тела в этом кадре (в его единицах, оценка)
 * @property {number} cx0 @property {number} cy0 @property {number} cx1 @property {number} cy1
 *   общие границы покрытий тела в его координатах
 * @property {number} mx0 @property {number} my0 @property {number} mx1 @property {number} my1
 *   они же в точках холста, внутри границ тела: только здесь в трафарете отмечены дети
 */

/**
 * @typedef {object} Run
 * @property {string} prog
 * @property {boolean} add
 * @property {Mat} M
 * @property {Clip|null} clip
 * @property {Uniforms|null} u
 * @property {number} first
 * @property {number} count
 * @property {TexImageSource|null} tex  картинка (только у рисунков картинкой)
 * @property {string} tag  чей это проход: имя рисунка (для измерителя)
 */

/** Материал трафарета: нужно только место фигуры, цвет не пишется. */
const MASK = `#version 300 es
precision mediump float;
out vec4 o;
void main(){ o = vec4(0.0); }`;

/**
 * Запас у края тела, в его координатах: дальше него (в любую сторону) обрезка
 * по краю даёт ровно 0 или ровно 1. Край в шейдере шириной в одну точку экрана
 * (половина по каждую сторону от линии края); остальное — запас на округления
 * видеокарты: не меньше 3/4 точки экрана и не меньше 1/4 единицы.
 * @param {number} dpr  плотность холста
 * @param {Mat} M  положение тела
 */
export function edgeGuard(dpr, M) {
  const s = Math.sqrt(Math.abs(M[0] * M[3] - M[1] * M[2])) || 1;
  return 0.5 / dpr + Math.max(0.25, 0.75 / (dpr * s));
}

/**
 * Восьмиугольник внутри скруглённого прямоугольника: все его точки глубже e
 * от края. Это прямоугольник, ужатый на e, со срезанными по хордам углами
 * (хорда лежит внутри дуги угла). Не помещается — null.
 * @param {{x: number, y: number, w: number, h: number}} rect @param {number} r скругление @param {number} e
 * @returns {number[]|null} [x0,y0, …, x7,y7] по кругу
 */
export function innerOct(rect, r, e) {
  const a = rect.w / 2 - e;
  const b = rect.h / 2 - e;
  if (!(a > 0 && b > 0)) return null;
  const q = Math.max(r - e, 0);
  if (!(q <= a && q <= b)) return null;
  const cx = rect.x + rect.w / 2;
  const cy = rect.y + rect.h / 2;
  return [cx - a + q, cy - b, cx + a - q, cy - b, cx + a, cy - b + q, cx + a, cy + b - q, cx + a - q, cy + b, cx - a + q, cy + b, cx - a, cy + b - q, cx - a, cy - b + q];
}

/**
 * Часть выпуклого многоугольника [x0,y0,…] там, где a·x + b·y + c ≥ 0.
 * @param {number[]} poly @param {number} a @param {number} b @param {number} c
 */
export function cutPoly(poly, a, b, c) {
  /** @type {number[]} */
  const out = [];
  const n = poly.length >> 1;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const ax = poly[i * 2];
    const ay = poly[i * 2 + 1];
    const bx = poly[j * 2];
    const by = poly[j * 2 + 1];
    const da = a * ax + b * ay + c;
    const db = a * bx + b * by + c;
    if (da >= 0) out.push(ax, ay);
    if (da >= 0 !== db >= 0) {
      const t = da / (da - db);
      out.push(ax + (bx - ax) * t, ay + (by - ay) * t);
    }
  }
  return out;
}

/** Площадь многоугольника [x0,y0,…]. @param {number[]} poly */
export function polyArea(poly) {
  let s = 0;
  const n = poly.length >> 1;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    s += poly[i * 2] * poly[j * 2 + 1] - poly[j * 2] * poly[i * 2 + 1];
  }
  return Math.abs(s) / 2;
}

/**
 * Часть выпуклого многоугольника внутри другого выпуклого (hole, по кругу в любую сторону).
 * @param {number[]} poly @param {number[]} hole
 */
export function polyInside(poly, hole) {
  const n = hole.length >> 1;
  // в какую сторону обходится hole: знак площади
  let turn = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    turn += hole[i * 2] * hole[j * 2 + 1] - hole[j * 2] * hole[i * 2 + 1];
  }
  const sg = turn >= 0 ? 1 : -1;
  let out = poly;
  for (let i = 0; i < n && out.length >= 6; i++) {
    const j = (i + 1) % n;
    const ex = hole[j * 2] - hole[i * 2];
    const ey = hole[j * 2 + 1] - hole[i * 2 + 1];
    if (ex === 0 && ey === 0) continue;
    // внутри — слева от ребра при обходе против часовой (sg = 1)
    out = cutPoly(out, -ey * sg, ex * sg, (ey * hole[i * 2] - ex * hole[i * 2 + 1]) * sg);
  }
  return out.length >= 6 ? out : [];
}

/**
 * Проверка цвета пера: тёмный цвет — ошибка (завет 5), как col() в paint.js.
 * @param {RGB} c
 */
function light(c) {
  if (Math.max(c[0], c[1], c[2]) < LIGHT_MIN) throw new Error(`Тёмный цвет в эффекте: ${c.join(',')}`);
  return c;
}

/**
 * Площадь части треугольника внутри прямоугольника 0…w × 0…h (для измерителя:
 * сколько точек холста закрашивает треугольник).
 * @param {number} x0 @param {number} y0 @param {number} x1 @param {number} y1 @param {number} x2 @param {number} y2
 * @param {number} w @param {number} h
 */
export function triInside(x0, y0, x1, y1, x2, y2, w, h) {
  const minX = Math.min(x0, x1, x2);
  const maxX = Math.max(x0, x1, x2);
  const minY = Math.min(y0, y1, y2);
  const maxY = Math.max(y0, y1, y2);
  if (maxX <= 0 || minX >= w || maxY <= 0 || minY >= h) return 0;
  if (minX >= 0 && maxX <= w && minY >= 0 && maxY <= h) return Math.abs((x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)) / 2;
  // обрезка по четырём сторонам (Сазерленд — Ходжмен), потом площадь многоугольника
  let poly = [x0, y0, x1, y1, x2, y2];
  /** @type {[number, number, number][]} сторона: ось (0 — x, 1 — y), граница, знак (внутри там, где sign·(v − lim) ≥ 0) */
  const sides = [
    [0, 0, 1],
    [0, w, -1],
    [1, 0, 1],
    [1, h, -1],
  ];
  for (const [axis, lim, sign] of sides) {
    /** @type {number[]} */
    const out = [];
    const n = poly.length >> 1;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const ax = poly[i * 2];
      const ay = poly[i * 2 + 1];
      const bx = poly[j * 2];
      const by = poly[j * 2 + 1];
      const da = sign * ((axis ? ay : ax) - lim);
      const db = sign * ((axis ? by : bx) - lim);
      if (da >= 0) out.push(ax, ay);
      if (da >= 0 !== db >= 0) {
        const t = da / (da - db);
        out.push(ax + (bx - ax) * t, ay + (by - ay) * t);
      }
    }
    poly = out;
    if (poly.length < 6) return 0;
  }
  let s = 0;
  const n = poly.length >> 1;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    s += poly[i * 2] * poly[j * 2 + 1] - poly[j * 2] * poly[i * 2 + 1];
  }
  return Math.abs(s) / 2;
}

/**
 * Создать холст «над» на WebGL2. Нет WebGL2 — null (тогда рисует 2D-холст).
 * @param {HTMLElement} root
 */
export function createGLLayer(root) {
  const cv = document.createElement('canvas');
  cv.className = 'fx-over-gl';
  cv.setAttribute('aria-hidden', 'true');
  Object.assign(cv.style, {
    position: 'absolute',
    left: `${-root.clientLeft}px`,
    top: `${-root.clientTop}px`,
    pointerEvents: 'none',
    zIndex: '4',
    visibility: 'hidden',
  });
  /** @type {WebGL2RenderingContext|null} */
  let gl = null;
  try {
    gl = /** @type {WebGL2RenderingContext|null} */ (
      cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: true, preserveDrawingBuffer: false })
    );
  } catch {
    gl = null;
  }
  if (!gl) return null;
  const G = gl;
  root.append(cv);

  let lost = false;
  cv.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    lost = true;
  });

  /** @type {Record<string, string>} тела шейдеров по имени (перо и материалы) */
  const sources = { ink: INK, tex: TEX, piece: PIECE };
  /** Материалы настоящих кусков интерфейса: без подъёма до светлого, не видны проверкам (hideReal). */
  const reals = new Set(['piece']);
  /** Проверка «только светлое» читает холст без настоящих кусков. */
  let hideReal = false;
  /**
   * Что материалу уже передано (пока не изменилось — не пересылаем): размер и
   * рама холста, положение рисунка, обрезка и числа материала (их объекты
   * живут один кадр, поэтому рядом номер кадра), число детей, картинка.
   * @typedef {{w: number, h: number, fr: number, d: number, m0: number, m1: number, m2: number, m3: number, m4: number, m5: number,
   *   clip: Clip|null|undefined, clipF: number, kidN: number, u: Uniforms|null|undefined, uF: number, sn: number, tex: boolean}} Sent
   */
  /**
   * drawn — в каких сочетаниях материал уже рисовал (биты: обычное наложение,
   * сложение; без трафарета и с ним). Первое рисование в новом сочетании
   * видеокарта достраивает (на айфоне 30–60 мс): его делает прогрев (prime).
   * @type {Map<string, {p: WebGLProgram, u: Record<string, WebGLUniformLocation|null>|null, fs: WebGLShader, c: Sent, drawn: number}>}
   */
  const progs = new Map();
  /** @returns {Sent} */
  const unsent = () => ({ w: NaN, h: NaN, fr: NaN, d: NaN, m0: NaN, m1: NaN, m2: NaN, m3: NaN, m4: NaN, m5: NaN, clip: undefined, clipF: -1, kidN: -1, u: undefined, uF: -1, sn: 0, tex: false });
  // сборка шейдеров идёт параллельно, не держит страницу (где умеет)
  const PCS = G.getExtension('KHR_parallel_shader_compile');

  /**
   * Материал собран? Пока собирается (где сборка параллельная), рисунок этим
   * материалом пропускает кадр, а не ждёт: ожидание сборки на слабом
   * телефоне — долгий кадр. Перо (ink) ждёт всегда.
   * @param {string} name
   */
  function ready(name) {
    const got = start(name);
    if (got.u || !PCS || G.isContextLost()) return true;
    return !!G.getProgramParameter(got.p, PCS.COMPLETION_STATUS_KHR);
  }

  /** Собрать шейдер, не дожидаясь (проверка — при первом рисовании). @param {number} type @param {string} src */
  function shader(type, src) {
    const s = /** @type {WebGLShader} */ (G.createShader(type));
    G.shaderSource(s, src);
    G.compileShader(s);
    return s;
  }

  const vs = shader(G.VERTEX_SHADER, VERT);
  const UNIFORMS = ['uM', 'uRes', 'uClip', 'uBody', 'uBodyR', 'uKidN', 'uKidA', 'uKidB', 'uKidR', 'uFrame', 'uT', 'uA', 'uB', 'uC', 'uD', 'uK1', 'uK2', 'uK3', 'uS', 'uS2', 'uSN', 'uTex', 'uSeg'];

  /** Начать сборку материала (не ждёт). @param {string} name */
  function start(name) {
    let got = progs.get(name);
    if (got) return got;
    const body = sources[name];
    if (!body) throw new Error(`Нет такого материала WebGL: ${name}`);
    const p = /** @type {WebGLProgram} */ (G.createProgram());
    const fs = shader(G.FRAGMENT_SHADER, (reals.has(name) ? COMMON_REAL : COMMON) + body);
    G.attachShader(p, vs);
    G.attachShader(p, fs);
    G.bindAttribLocation(p, 0, 'aPos');
    G.bindAttribLocation(p, 1, 'aCol');
    G.bindAttribLocation(p, 2, 'aUV');
    G.bindAttribLocation(p, 3, 'aK');
    G.linkProgram(p);
    got = { p, u: null, fs, c: unsent(), drawn: 0 };
    progs.set(name, got);
    return got;
  }

  /** Материал, готовый к рисованию (при первом — проверка сборки). @param {string} name */
  function program(name) {
    const got = start(name);
    if (!got.u) {
      if (!G.getProgramParameter(got.p, G.LINK_STATUS) && !G.isContextLost()) {
        throw new Error('Материал не собрался: ' + name + ' ' + (G.getShaderInfoLog(got.fs) || '') + (G.getProgramInfoLog(got.p) || ''));
      }
      /** @type {Record<string, WebGLUniformLocation|null>} */
      const u = {};
      for (const n of UNIFORMS) u[n] = G.getUniformLocation(got.p, n);
      got.u = u;
    }
    return /** @type {{p: WebGLProgram, u: Record<string, WebGLUniformLocation|null>, c: Sent, drawn: number}} */ (got);
  }

  /**
   * Трафарет: в нём отмечено, где дети тела (под ними покрытие не видно).
   * Браузер мог не дать трафарет — тогда дети вырезаются по-старому, в шейдере.
   */
  const hasStencil = !!G.getContextAttributes()?.stencil;
  /**
   * Видеокарта программная (её работу делает процессор: браузер проверок,
   * телефон с запрещённой видеокартой). Такая отбрасывает точку по трафарету
   * уже после шейдера, поэтому трафарет детей на ней не окупается.
   */
  const soft = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer());

  /** Как видеокарту называет браузер. */
  function renderer() {
    const plain = String(G.getParameter(G.RENDERER) || '');
    // Chrome и Safari настоящее имя отдают только через расширение; Firefox — сразу
    if (plain && !/^webkit webgl$/i.test(plain) && !/^mozilla$/i.test(plain)) return plain;
    const ext = G.getExtension('WEBGL_debug_renderer_info');
    return String((ext && G.getParameter(ext.UNMASKED_RENDERER_WEBGL)) || plain);
  }
  const maskP = /** @type {WebGLProgram} */ (G.createProgram());
  G.attachShader(maskP, vs);
  G.attachShader(maskP, shader(G.FRAGMENT_SHADER, MASK));
  G.bindAttribLocation(maskP, 0, 'aPos');
  G.bindAttribLocation(maskP, 1, 'aCol');
  G.bindAttribLocation(maskP, 2, 'aUV');
  G.bindAttribLocation(maskP, 3, 'aK');
  G.linkProgram(maskP);
  /** Числа материала трафарета: null — ещё не проверен, false — не собрался. */
  /** @type {{uM: WebGLUniformLocation|null, uRes: WebGLUniformLocation|null}|null|false} */
  let maskU = null;

  /** Можно ли рисовать трафарет (материал собран, трафарет у холста есть). */
  function maskReady() {
    if (maskU === null) {
      if (!hasStencil) maskU = false;
      else if (PCS && !G.getProgramParameter(maskP, PCS.COMPLETION_STATUS_KHR)) return false;
      else if (!G.getProgramParameter(maskP, G.LINK_STATUS)) maskU = false;
      else maskU = { uM: G.getUniformLocation(maskP, 'uM'), uRes: G.getUniformLocation(maskP, 'uRes') };
    }
    return !!maskU;
  }

  const vao = G.createVertexArray();
  const vbo = G.createBuffer();
  G.bindVertexArray(vao);
  G.bindBuffer(G.ARRAY_BUFFER, vbo);
  const stride = FV * 4;
  G.enableVertexAttribArray(0);
  G.vertexAttribPointer(0, 2, G.FLOAT, false, stride, 0);
  G.enableVertexAttribArray(1);
  G.vertexAttribPointer(1, 4, G.FLOAT, false, stride, 8);
  G.enableVertexAttribArray(2);
  G.vertexAttribPointer(2, 2, G.FLOAT, false, stride, 24);
  G.enableVertexAttribArray(3);
  G.vertexAttribPointer(3, 4, G.FLOAT, false, stride, 32);
  G.bindVertexArray(null);

  let buf = new Float32Array(FV * 6 * 2048);
  /** Черновики линии (нормали и выносы), растут по надобности. */
  let LX = new Float32Array(256);
  let LY = new Float32Array(256);
  let LM = new Float32Array(256);
  let nv = 0;
  /** @type {Run[]} */
  const runs = [];
  /** @type {Run|null} */
  let cur = null;
  /** Состояние пера: положение и обрезка текущего рисунка, режим наложения. */
  /** @type {Mat} */
  let itemM = [1, 0, 0, 1, 0, 0];
  /** @type {Clip|null} */
  let itemClip = null;
  /** Имя рисунка, который сейчас рисует (для измерителя). */
  let itemTag = '';
  let addMode = false;
  let W = 1;
  let H = 1;
  let dpr = 1;
  let frameR = 0;
  /** Ширина мягкого края в точках сцены: одна точка экрана. */
  let aa = 1;
  /** Планы покрытий этого кадра: границы тела на холсте и фигуры его детей. @type {Map<Clip, Plan>} */
  const plans = new Map();
  /** Чьи дети сейчас отмечены в трафарете. @type {Clip|null} */
  let maskOf = null;
  /** Трафарет чист: после очистки кадра в него ещё не рисовали. */
  let stencilClean = false;
  /** Что сейчас включено у видеокарты: ножницы (чей план), проверка трафарета, наложение. */
  /** @type {Plan|null} */
  let scOn = null;
  /** Ножницы стоят по границам трафарета (не по плану): следующий проход поставит свои. */
  const MASK_BOX = /** @type {Plan} */ ({});
  let stOn = false;
  /** @type {boolean|null} */
  let lastAdd = null;

  /** @param {number} n вершин */
  function room(n) {
    if ((nv + n) * FV <= buf.length) return;
    const next = new Float32Array(Math.max(buf.length * 2, (nv + n) * FV * 1.5));
    next.set(buf);
    buf = next;
  }

  /** @param {string} prog @param {Uniforms|null} u @param {TexImageSource|null} [tex] */
  function run(prog, u, tex = null) {
    // один и тот же объект чисел (u) — тот же проход: много кусков одним вызовом
    if (cur && cur.u === u && cur.prog === prog && cur.add === addMode && cur.M === itemM && cur.clip === itemClip && cur.tex === tex) return cur;
    cur = { prog, add: addMode, M: itemM, clip: itemClip, u, first: nv, count: 0, tex, tag: itemTag };
    runs.push(cur);
    return cur;
  }

  /**
   * Одна вершина.
   * @param {number} x @param {number} y @param {RGB} c @param {number} a
   * @param {number} u @param {number} v @param {number} k @param {number} k1 @param {number} k2 @param {number} k3
   */
  function vert(x, y, c, a, u, v, k, k1, k2, k3) {
    const i = nv * FV;
    buf[i] = x;
    buf[i + 1] = y;
    buf[i + 2] = c[0] / 255;
    buf[i + 3] = c[1] / 255;
    buf[i + 4] = c[2] / 255;
    buf[i + 5] = a;
    buf[i + 6] = u;
    buf[i + 7] = v;
    buf[i + 8] = k;
    buf[i + 9] = k1;
    buf[i + 10] = k2;
    buf[i + 11] = k3;
    nv++;
    /** @type {Run} */ (cur).count++;
  }

  /**
   * Четырёхугольник мягкого мазка: углы 0..3 по кругу (x, y) и их uv. Числами,
   * а не массивами: мазков в кадре тысячи, временные массивы — лишний мусор.
   * @param {number} x0 @param {number} y0 @param {number} x1 @param {number} y1 @param {number} x2 @param {number} y2 @param {number} x3 @param {number} y3
   * @param {number} u0 @param {number} v0 @param {number} u1 @param {number} v1 @param {number} u2 @param {number} v2 @param {number} u3 @param {number} v3
   * @param {RGB} c @param {number} a @param {number} k @param {number} k1 @param {number} k2 @param {number} k3
   */
  function quad4(x0, y0, x1, y1, x2, y2, x3, y3, u0, v0, u1, v1, u2, v2, u3, v3, c, a, k, k1, k2, k3) {
    room(6);
    vert(x0, y0, c, a, u0, v0, k, k1, k2, k3);
    vert(x1, y1, c, a, u1, v1, k, k1, k2, k3);
    vert(x2, y2, c, a, u2, v2, k, k1, k2, k3);
    vert(x0, y0, c, a, u0, v0, k, k1, k2, k3);
    vert(x2, y2, c, a, u2, v2, k, k1, k2, k3);
    vert(x3, y3, c, a, u3, v3, k, k1, k2, k3);
  }

  /** Цвета материала — только светлые. @param {Uniforms} u */
  function lights(u) {
    if (u.k1) light(u.k1);
    if (u.k2) light(u.k2);
    if (u.k3) light(u.k3);
  }

  const pen = {
    /** Ширина мягкого края в точках сцены (одна точка экрана). */
    get aa() {
      return aa;
    },
    /** Обычное наложение (как краска). */
    over() {
      addMode = false;
      return pen;
    },
    /** Сложение света (как 'lighter'). */
    add() {
      addMode = true;
      return pen;
    },

    /**
     * Мягкое пятно (или эллипс). core — доля ровной середины: 0 весь мягкий, 1 чёткий край.
     * @param {number} x @param {number} y @param {number} R @param {RGB} c @param {number} a @param {number} [core]
     * @param {number} [ry] @param {number} [rot]
     */
    disc(x, y, R, c, a, core = 0, ry = R, rot = 0) {
      if (R <= 0 || a <= 0.001) return;
      light(c);
      run('ink', null);
      const ex = R + aa;
      const ey = ry + aa;
      const cc = core >= 1 ? 1 - aa / Math.max(aa, Math.min(R, ry) + aa) : core;
      const cs = Math.cos(rot);
      const sn = Math.sin(rot);
      // углы (u, v) = (−1,−1), (1,−1), (1,1), (−1,1): x + u·ex·cs − v·ey·sn, y + u·ex·sn + v·ey·cs
      const xc = ex * cs;
      const xs = ex * sn;
      const yc = ey * cs;
      const ys = ey * sn;
      quad4(x - xc + ys, y - xs - yc, x + xc + ys, y + xs - yc, x + xc - ys, y + xs + yc, x - xc - ys, y - xs + yc, -1, -1, 1, -1, 1, 1, -1, 1, c, a, 1, cc, 0, 0);
    },

    /**
     * Кольцо радиуса R толщиной w. soft — доля мягкости (0 чёткое, 1 всё мягкое).
     * @param {number} x @param {number} y @param {number} R @param {number} w @param {RGB} c @param {number} a @param {number} [soft]
     */
    ring(x, y, R, w, c, a, soft = 0) {
      if (R <= 0 || a <= 0.001) return;
      light(c);
      run('ink', null);
      const hw = w / 2 + aa;
      const ext = R + hw;
      const core = (w / 2 / hw) * (1 - soft);
      quad4(x - ext, y - ext, x + ext, y - ext, x + ext, y + ext, x - ext, y + ext, -1, -1, 1, -1, 1, 1, -1, 1, c, a, 2, core, R / ext, hw / ext);
    },

    /**
     * Линия по точкам [x0,y0,x1,y1,…]: ровная середина и мягкий край, круглые концы.
     * w — толщина (число или по точкам), a — прозрачность (число или по точкам).
     * soft: 0 чёткий край в одну точку экрана, 1 вся линия мягкая (свечение).
     * @param {number[]} pts @param {number|number[]} w @param {RGB} c @param {number|number[]} a @param {number} [soft]
     * @param {boolean} [caps]
     */
    line(pts, w, c, a, soft = 0, caps = true) {
      const n = pts.length >> 1;
      if (n < 2) return;
      const wN = typeof w === 'number';
      const aN = typeof a === 'number';
      if (aN && /** @type {number} */ (a) <= 0.001) return;
      light(c);
      run('ink', null);
      // нормаль и длина выноса в каждой точке (стык — по биссектрисе, не длиннее двух толщин)
      if (LX.length < n) {
        LX = new Float32Array(n * 2);
        LY = new Float32Array(n * 2);
        LM = new Float32Array(n * 2);
      }
      for (let i = 0; i < n; i++) {
        const i0 = i > 0 ? i - 1 : 0;
        const i1 = i < n - 1 ? i + 1 : n - 1;
        let dx0 = pts[i * 2] - pts[i0 * 2];
        let dy0 = pts[i * 2 + 1] - pts[i0 * 2 + 1];
        let dx1 = pts[i1 * 2] - pts[i * 2];
        let dy1 = pts[i1 * 2 + 1] - pts[i * 2 + 1];
        let l0 = Math.sqrt(dx0 * dx0 + dy0 * dy0);
        let l1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);
        if (l0 < 1e-6) {
          dx0 = dx1;
          dy0 = dy1;
          l0 = l1;
        }
        if (l1 < 1e-6) {
          dx1 = dx0;
          dy1 = dy0;
          l1 = l0;
        }
        if (l0 < 1e-6) {
          LX[i] = 0;
          LY[i] = 1;
          LM[i] = 1;
          continue;
        }
        const ax = -dy0 / l0;
        const ay = dx0 / l0;
        const bx = -dy1 / l1;
        const by = dx1 / l1;
        let mx = ax + bx;
        let my = ay + by;
        const mlen = Math.sqrt(mx * mx + my * my);
        if (mlen < 1e-3) {
          mx = ax;
          my = ay;
        } else {
          mx /= mlen;
          my /= mlen;
        }
        LX[i] = mx;
        LY[i] = my;
        LM[i] = Math.min(2, 1 / Math.max(0.5, mx * ax + my * ay));
      }
      room((n - 1) * 6 + (caps ? 12 : 0));
      const cr = c[0] / 255;
      const cg = c[1] / 255;
      const cb = c[2] / 255;
      const keep = 1 - soft;
      let o = nv * FV;
      let cnt = 0;
      const B = buf;
      /** @param {number} x @param {number} y @param {number} al @param {number} v @param {number} cc */
      const put = (x, y, al, v, cc) => {
        B[o] = x;
        B[o + 1] = y;
        B[o + 2] = cr;
        B[o + 3] = cg;
        B[o + 4] = cb;
        B[o + 5] = al;
        B[o + 6] = 0;
        B[o + 7] = v;
        B[o + 8] = 1;
        B[o + 9] = cc;
        B[o + 10] = 0;
        B[o + 11] = 0;
        o += FV;
        cnt++;
      };
      let hw0 = (wN ? /** @type {number} */ (w) : /** @type {number[]} */ (w)[0]) / 2;
      let al0 = aN ? /** @type {number} */ (a) : /** @type {number[]} */ (a)[0];
      for (let i = 0; i < n - 1; i++) {
        const j = i + 1;
        const hw1 = (wN ? /** @type {number} */ (w) : /** @type {number[]} */ (w)[j]) / 2;
        const al1 = aN ? /** @type {number} */ (a) : /** @type {number[]} */ (a)[j];
        if (al0 > 0.001 || al1 > 0.001) {
          const h0 = hw0 + aa;
          const h1 = hw1 + aa;
          const c0 = (hw0 / h0) * keep;
          const c1 = (hw1 / h1) * keep;
          const x0 = pts[i * 2];
          const y0 = pts[i * 2 + 1];
          const x1 = pts[j * 2];
          const y1 = pts[j * 2 + 1];
          const e0 = h0 * LM[i];
          const e1 = h1 * LM[j];
          const ax = x0 + LX[i] * e0;
          const ay = y0 + LY[i] * e0;
          const bx = x1 + LX[j] * e1;
          const by = y1 + LY[j] * e1;
          const cx = x1 - LX[j] * e1;
          const cy = y1 - LY[j] * e1;
          const dx = x0 - LX[i] * e0;
          const dy = y0 - LY[i] * e0;
          put(ax, ay, al0, 1, c0);
          put(bx, by, al1, 1, c1);
          put(cx, cy, al1, -1, c1);
          put(ax, ay, al0, 1, c0);
          put(cx, cy, al1, -1, c1);
          put(dx, dy, al0, -1, c0);
        }
        hw0 = hw1;
        al0 = al1;
      }
      nv += cnt;
      /** @type {Run} */ (cur).count += cnt;
      if (!caps) return;
      // круглые концы: полукруг за последней точкой
      for (let e = 0; e < 2; e++) {
        const i = e ? n - 1 : 0;
        const a0 = aN ? /** @type {number} */ (a) : /** @type {number[]} */ (a)[i];
        if (a0 <= 0.001) continue;
        const k = e ? n - 2 : 1;
        let dx = pts[i * 2] - pts[k * 2];
        let dy = pts[i * 2 + 1] - pts[k * 2 + 1];
        const l = Math.hypot(dx, dy) || 1;
        dx /= l;
        dy /= l;
        const hw = (wN ? /** @type {number} */ (w) : /** @type {number[]} */ (w)[i]) / 2;
        const h = hw + aa;
        const cc = (hw / h) * keep;
        const x = pts[i * 2];
        const y = pts[i * 2 + 1];
        const px = -dy * h;
        const py = dx * h;
        quad4(x + px, y + py, x + px + dx * h, y + py + dy * h, x - px + dx * h, y - py + dy * h, x - px, y - py, 0, 1, 1, 1, 1, -1, 0, -1, c, a0, 1, cc, 0, 0);
      }
    },

    /**
     * Заливка звёздной фигуры от середины (cx, cy) до края rim [x0,y0,…] (замкнут сам).
     * Цвет по доле пути от середины: at(доля) → [цвет, прозрачность]; rings — доли, где ставить кольца вершин.
     * @param {number} cx @param {number} cy @param {number[]} rim
     * @param {(t: number) => [RGB, number]} at @param {number[]} [rings]
     */
    fan(cx, cy, rim, at, rings = [1]) {
      const n = rim.length >> 1;
      if (n < 3) return;
      run('ink', null);
      const ks = [0, ...rings];
      const cols = ks.map((t) => {
        const [c, a] = at(t);
        light(c);
        return { c, a };
      });
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        for (let q = 0; q < ks.length - 1; q++) {
          const t0 = ks[q];
          const t1 = ks[q + 1];
          const A0 = cols[q];
          const A1 = cols[q + 1];
          if (A0.a <= 0.001 && A1.a <= 0.001) continue;
          const i0x = cx + (rim[i * 2] - cx) * t0;
          const i0y = cy + (rim[i * 2 + 1] - cy) * t0;
          const i1x = cx + (rim[i * 2] - cx) * t1;
          const i1y = cy + (rim[i * 2 + 1] - cy) * t1;
          const j1x = cx + (rim[j * 2] - cx) * t1;
          const j1y = cy + (rim[j * 2 + 1] - cy) * t1;
          room(6);
          vert(i0x, i0y, A0.c, A0.a, 0, 0, 0, 0, 0, 0);
          vert(i1x, i1y, A1.c, A1.a, 0, 0, 0, 0, 0, 0);
          vert(j1x, j1y, A1.c, A1.a, 0, 0, 0, 0, 0, 0);
          if (t0 > 0) {
            vert(i0x, i0y, A0.c, A0.a, 0, 0, 0, 0, 0, 0);
            vert(j1x, j1y, A1.c, A1.a, 0, 0, 0, 0, 0, 0);
            vert(cx + (rim[j * 2] - cx) * t0, cy + (rim[j * 2 + 1] - cy) * t0, A0.c, A0.a, 0, 0, 0, 0, 0, 0);
          }
        }
      }
    },

    /**
     * Круглый переход цвета: stops [[доля радиуса, цвет, прозрачность], …].
     * @param {number} x @param {number} y @param {number} R @param {[number, RGB, number][]} stops @param {number} [seg]
     */
    radial(x, y, R, stops, seg = 40) {
      if (R <= 0.5) return;
      /** @type {number[]} */
      const rim = [];
      for (let i = 0; i < seg; i++) rim.push(x + Math.cos((i / seg) * Math.PI * 2) * R, y + Math.sin((i / seg) * Math.PI * 2) * R);
      pen.fan(
        x,
        y,
        rim,
        (t) => {
          let k = 0;
          while (k < stops.length - 1 && stops[k + 1][0] < t) k++;
          const s0 = stops[k];
          const s1 = stops[Math.min(stops.length - 1, k + 1)];
          const u = s1[0] > s0[0] ? Math.min(1, Math.max(0, (t - s0[0]) / (s1[0] - s0[0]))) : 0;
          /** @type {RGB} */
          const cc = [s0[1][0] + (s1[1][0] - s0[1][0]) * u, s0[1][1] + (s1[1][1] - s0[1][1]) * u, s0[1][2] + (s1[1][2] - s0[1][2]) * u];
          return [cc, s0[2] + (s1[2] - s0[2]) * u];
        },
        stops.map((s) => s[0]).filter((t) => t > 0),
      );
    },

    /**
     * Картинка (холст кубика): x, y, w, h — где, a — прозрачность, tint — цвет
     * подкраски, amount — доля подкраски (0 своя картинка, 1 вся в цвет).
     * @param {TexImageSource} src @param {number} x @param {number} y @param {number} w @param {number} h
     * @param {number} a @param {RGB} tint @param {number} [amount]
     */
    image(src, x, y, w, h, a, tint, amount = 0.6) {
      if (w <= 0 || h <= 0 || a <= 0.001) return;
      light(tint);
      if (!ready('tex')) return;
      run('tex', null, src);
      quad4(x, y, x + w, y, x + w, y + h, x, y + h, 0, 0, 1, 0, 1, 1, 0, 1, tint, a, 0, amount, 0, 0);
    },

    /**
     * Настоящий кусок интерфейса: многоугольник (выпуклый) с картинкой src
     * (снимок тела, snap.js). xy — где вершины сейчас (в координатах рисунка),
     * uv — их места в картинке (0…1). Своими цветами, только светлеет:
     *   lit  — вся грань на эту долю к цвету tint (грань повернулась к свету);
     *   rim  — блик у кромки (на столько к цвету кромки), rimW — его ширина, px;
     *   edges — сила блика у каждой кромки (i — от вершины i к i+1), по умолчанию 1;
     *   rimTint — цвет блика: один или по кромкам.
     * Картинка неизменная: в текстуру заливается один раз (новый снимок —
     * новый холст). Подряд идущие куски с одной картинкой — один вызов.
     * @param {TexImageSource} src @param {number[]} xy @param {number[]} uv
     * @param {number} [a] @param {number} [lit] @param {number} [rim]
     * @param {{tint?: RGB, rimTint?: RGB|RGB[], rimW?: number, edges?: number[]}} [o]
     */
    texPoly(src, xy, uv, a = 1, lit = 0, rim = 0, o = {}) {
      const n = xy.length >> 1;
      if (n < 3 || a <= 0.001) return;
      const tint = o.tint ?? WHITE;
      light(tint);
      const rt = o.rimTint ?? tint;
      if (Array.isArray(rt[0])) for (const c of /** @type {RGB[]} */ (rt)) light(c);
      else light(/** @type {RGB} */ (rt));
      if (!ready('piece')) return;
      fixed.add(src);
      run('piece', null, src);
      const rimW = o.rimW ?? 1.1;
      // веер от середины: у вершины-середины расстояние до кромки, у вершин кромки 0 —
      // между ними оно меняется ровно (расстояние до прямой линейно), блик точный
      let cx = 0;
      let cy = 0;
      let mu = 0;
      let mv = 0;
      for (let i = 0; i < n; i++) {
        cx += xy[i * 2];
        cy += xy[i * 2 + 1];
        mu += uv[i * 2];
        mv += uv[i * 2 + 1];
      }
      cx /= n;
      cy /= n;
      mu /= n;
      mv /= n;
      room(n * 3);
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const ax = xy[i * 2];
        const ay = xy[i * 2 + 1];
        const bx = xy[j * 2];
        const by = xy[j * 2 + 1];
        const ex = bx - ax;
        const ey = by - ay;
        const el = Math.hypot(ex, ey);
        if (el < 1e-4) continue;
        const d = Math.abs((cx - ax) * ey - (cy - ay) * ex) / el;
        const e = rim * (o.edges ? o.edges[i] ?? 1 : 1);
        const rc = /** @type {RGB} */ (Array.isArray(rt[0]) ? /** @type {RGB[]} */ (rt)[i] ?? tint : rt);
        vert(cx, cy, tint, a, mu, mv, rimW, lit, d, e);
        vert(ax, ay, rc, a, uv[i * 2], uv[i * 2 + 1], rimW, lit, 0, e);
        vert(bx, by, rc, a, uv[j * 2], uv[j * 2 + 1], rimW, lit, 0, e);
      }
    },

    /**
     * Многоугольник (выпуклый), каждую точку которого считает материал name.
     * uv в шейдере — координаты точки в рисунке; vK.z — расстояние до кромки
     * многоугольника, px (для швов и кромок); vCol.a — прозрачность a.
     * Подряд идущие многоугольники с тем же объектом u — один вызов.
     * @param {string} name @param {number[]} xy @param {Uniforms} u @param {number} [a] @param {number} [k]  своё число (vK.y)
     */
    matPoly(name, xy, u, a = 1, k = 0) {
      const n = xy.length >> 1;
      if (n < 3 || a <= 0.001) return;
      if (cur?.u !== u) lights(u);
      if (!ready(name)) return;
      run(name, u);
      let cx = 0;
      let cy = 0;
      for (let i = 0; i < n; i++) {
        cx += xy[i * 2];
        cy += xy[i * 2 + 1];
      }
      cx /= n;
      cy /= n;
      room(n * 3);
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const ax = xy[i * 2];
        const ay = xy[i * 2 + 1];
        const bx = xy[j * 2];
        const by = xy[j * 2 + 1];
        const el = Math.hypot(bx - ax, by - ay);
        if (el < 1e-4) continue;
        const d = Math.abs((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / el;
        vert(cx, cy, WHITE, a, cx, cy, 0, k, d, 0);
        vert(ax, ay, WHITE, a, ax, ay, 0, k, 0, 0);
        vert(bx, by, WHITE, a, bx, by, 0, k, 0, 0);
      }
    },

    /**
     * Четырёхугольник (углы P по кругу), каждую точку которого считает материал
     * name: как mat, но повёрнутый (полоса вдоль своего направления).
     * @param {string} name @param {number[]} P [x0,y0, …, x3,y3] @param {Uniforms} u
     */
    matQuad(name, P, u) {
      lights(u);
      if (!ready(name)) return;
      run(name, u);
      quad4(P[0], P[1], P[2], P[3], P[4], P[5], P[6], P[7], P[0], P[1], P[2], P[3], P[4], P[5], P[6], P[7], WHITE, 1, 0, 0, 0, 0);
      cur = null;
    },

    /**
     * Прямоугольник, каждую точку которого считает материал name (свой шейдер).
     * uv в шейдере — координаты точки в рисунке (как x, y здесь).
     * tex — картинка в uTex (снимок тела: материал настоящих кусков, define(…, true));
     * заливается в текстуру один раз, как у texPoly.
     * @param {string} name @param {number} x @param {number} y @param {number} w @param {number} h @param {Uniforms} u
     * @param {TexImageSource|null} [tex]
     * @param {number[]|null} [k]  три числа в вершины (vK.y, vK.z, vK.w): одни и те же числа
     *   материала (u) на много кусков, а своё у куска — здесь; тогда всё одним вызовом
     */
    mat(name, x, y, w, h, u, tex = null, k = null) {
      if (w <= 0 || h <= 0) return;
      lights(u);
      if (!ready(name)) return;
      if (tex) fixed.add(tex);
      run(name, u, tex);
      const x1 = x + w;
      const y1 = y + h;
      if (k) {
        // свои числа куска в вершинах: следующий кусок с тем же u идёт тем же вызовом
        quad4(x, y, x1, y, x1, y1, x, y1, x, y, x1, y, x1, y1, x, y1, WHITE, 1, 0, k[0], k[1], k[2]);
        return;
      }
      quad4(x, y, x1, y, x1, y1, x, y1, x, y, x1, y, x1, y1, x, y1, WHITE, 1, 0, 0, 0, 0);
      cur = null;
    },
  };

  /**
   * Добавить материал: тело шейдера с функцией vec4 shade() (цвет без
   * премультипликации, 0…1). Доступно всё из COMMON.
   * real — настоящий кусок интерфейса: без подъёма до светлого (см. начало файла).
   * @param {string} name @param {string} body @param {boolean} [real]
   */
  function define(name, body, real = false) {
    if (sources[name] && sources[name] !== body) throw new Error(`Материал ${name} уже есть`);
    sources[name] = body;
    if (real) reals.add(name);
  }

  /**
   * Начать кадр.
   * @param {number} w @param {number} h @param {number} d плотность @param {number} fr скругление рамы
   */
  function begin(w, h, d, fr) {
    const cw = Math.max(1, Math.round(w * d));
    const ch = Math.max(1, Math.round(h * d));
    if (cv.width !== cw || cv.height !== ch) {
      cv.width = cw;
      cv.height = ch;
    }
    // размер на странице — только когда поменялся (запись стиля каждый кадр стоит пересчёта)
    if (w !== W || h !== H) {
      cv.style.width = `${w}px`;
      cv.style.height = `${h}px`;
    }
    W = w;
    H = h;
    dpr = d;
    frameR = fr;
    aa = 1 / d;
    nv = 0;
    runs.length = 0;
    cur = null;
    addMode = false;
    plans.clear();
    maskOf = null;
  }

  /**
   * Следующий рисунок: его положение (из своих координат в координаты сцены) и обрезка.
   * @param {Mat} M @param {Clip|null} clip @param {string} [tag]  имя рисунка (для измерителя)
   */
  function item(M, clip, tag = '') {
    itemM = M;
    itemClip = clip;
    itemTag = tag;
    addMode = false;
    cur = null;
  }

  /** Текстуры картинок: одна на холст-источник, обновляется раз за кадр. */
  /** @type {WeakMap<object, {t: WebGLTexture, frame: number}>} */
  const texs = new WeakMap();
  /** Неизменные картинки (снимки тел): заливаются в текстуру один раз. */
  const fixed = new WeakSet();
  let frameNo = 0;

  /** Текстура картинки (залить свежую, если в этом кадре ещё не заливали). @param {TexImageSource} src */
  function texOf(src) {
    let got = texs.get(src);
    if (!got) {
      const t = /** @type {WebGLTexture} */ (G.createTexture());
      G.bindTexture(G.TEXTURE_2D, t);
      G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MIN_FILTER, G.LINEAR);
      G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MAG_FILTER, G.LINEAR);
      G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_S, G.CLAMP_TO_EDGE);
      G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_T, G.CLAMP_TO_EDGE);
      got = { t, frame: -1 };
      texs.set(src, got);
    }
    G.activeTexture(G.TEXTURE0);
    G.bindTexture(G.TEXTURE_2D, got.t);
    if (got.frame !== frameNo && !(got.frame >= 0 && fixed.has(src))) {
      G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      G.texImage2D(G.TEXTURE_2D, 0, G.RGBA, G.RGBA, G.UNSIGNED_BYTE, src);
      G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      got.frame = frameNo;
    }
  }

  const KA = new Float32Array(MAX_KIDS * 4);
  const KB = new Float32Array(MAX_KIDS * 4);
  const KR = new Float32Array(MAX_KIDS * 4);
  const SA = new Float32Array(MAX_SPOTS * 4);
  const SB = new Float32Array(MAX_SPOTS * 4);
  /** Положение рисунка для видеокарты (3×3 по столбцам); третья строка всегда 0, 0, 1. */
  const M9 = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);
  const UNIT9 = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);

  /** Какой материал сейчас включён (между проходами одного кадра не включаем заново). @type {string|null} */
  let lastProg = null;

  /**
   * Включить материал прохода и передать его числа. Число, которое материал
   * уже получил и которое с тех пор не изменилось, не пересылается (TUNE.cache):
   * картинка от этого не зависит, а вызовов видеокарты в кадре в разы меньше.
   * @param {Run} r
   */
  function setup(r) {
    const P = program(r.prog);
    if (lastProg !== r.prog) {
      G.useProgram(P.p);
      lastProg = r.prog;
    }
    const U = P.u;
    const C = P.c;
    const all = !TUNE.cache;
    if (all || lastAdd !== r.add) {
      if (r.add) G.blendFunc(G.ONE, G.ONE);
      else G.blendFunc(G.ONE, G.ONE_MINUS_SRC_ALPHA);
      lastAdd = r.add;
    }
    const M = r.M;
    if (all || C.m0 !== M[0] || C.m1 !== M[1] || C.m2 !== M[2] || C.m3 !== M[3] || C.m4 !== M[4] || C.m5 !== M[5]) {
      M9[0] = C.m0 = M[0];
      M9[1] = C.m1 = M[1];
      M9[3] = C.m2 = M[2];
      M9[4] = C.m3 = M[3];
      M9[6] = C.m4 = M[4];
      M9[7] = C.m5 = M[5];
      G.uniformMatrix3fv(U.uM, false, M9);
    }
    if (all || C.w !== W || C.h !== H || C.fr !== frameR || C.d !== dpr) {
      C.w = W;
      C.h = H;
      C.fr = frameR;
      C.d = dpr;
      G.uniform2f(U.uRes, W, H);
      G.uniform4f(U.uFrame, W, H, frameR, 1 / dpr);
    }
    const c = r.clip;
    const kn = c ? Math.min(MAX_KIDS, c.kids.length) : 0;
    if (all || C.clip !== c || C.clipF !== frameNo) {
      C.clip = c;
      C.clipF = frameNo;
      G.uniform1i(U.uClip, c ? 1 : 0);
      if (c) {
        G.uniform4f(U.uBody, c.rect.x, c.rect.y, c.rect.w, c.rect.h);
        G.uniform1f(U.uBodyR, c.r);
        for (let i = 0; i < kn; i++) {
          const k = c.kids[i];
          const o = i * 4;
          KA[o] = k.inv[0];
          KA[o + 1] = k.inv[1];
          KA[o + 2] = k.inv[2];
          KA[o + 3] = k.inv[3];
          KB[o] = k.inv[4];
          KB[o + 1] = k.inv[5];
          KB[o + 2] = k.r;
          KB[o + 3] = 0;
          KR[o] = k.rect.x;
          KR[o + 1] = k.rect.y;
          KR[o + 2] = k.rect.w;
          KR[o + 3] = k.rect.h;
        }
        if (kn) {
          G.uniform4fv(U.uKidA, KA);
          G.uniform4fv(U.uKidB, KB);
          G.uniform4fv(U.uKidR, KR);
        }
      }
    }
    kids(P, kn);
    const u = r.u;
    if (u && (all || C.u !== u || C.uF !== frameNo)) {
      C.u = u;
      C.uF = frameNo;
      G.uniform1f(U.uT, u.t ?? 0);
      four(U.uA, u.a);
      four(U.uB, u.b);
      four(U.uC, u.c);
      four(U.uD, u.d);
      three(U.uK1, u.k1);
      three(U.uK2, u.k2);
      three(U.uK3, u.k3);
      // пятна: материалу без пятен их не шлём вовсе; нули поверх нулей — тоже
      if (U.uS || U.uS2 || U.uSN) {
        const s = u.s;
        const n = s ? Math.min(MAX_SPOTS, s.length) : 0;
        if (all || n || C.sn) {
          SA.fill(0);
          SB.fill(0);
          for (let i = 0; i < n; i++) {
            const o = i * 4;
            const v = /** @type {number[][]} */ (s)[i];
            SA[o] = v[0] ?? 0;
            SA[o + 1] = v[1] ?? 0;
            SA[o + 2] = v[2] ?? 0;
            SA[o + 3] = v[3] ?? 0;
            const v2 = u.s2?.[i];
            if (v2) {
              SB[o] = v2[0] ?? 0;
              SB[o + 1] = v2[1] ?? 0;
              SB[o + 2] = v2[2] ?? 0;
              SB[o + 3] = v2[3] ?? 0;
            }
          }
          G.uniform4fv(U.uS, SA);
          G.uniform4fv(U.uS2, SB);
          C.sn = n;
        }
        G.uniform1i(U.uSN, n);
      }
    }
    if (u?.seg && U.uSeg) segTex(u.seg, U, C);
    if (r.tex) {
      texOf(r.tex);
      if (all || !C.tex) {
        G.uniform1i(U.uTex, 0);
        C.tex = true;
      }
    }
    return P;
  }

  /** Картинка чисел uSeg (точная: 32 бита на число, без сглаживания). @type {WebGLTexture|null} */
  let segT = null;
  /** Что в ней сейчас. @type {{data: Float32Array|null, frame: number}} */
  const segGot = { data: null, frame: -1 };
  /**
   * Залить список чисел в uSeg (раз за кадр на список) и подключить к материалу.
   * @param {Float32Array} data @param {Record<string, WebGLUniformLocation|null>} U @param {any} C
   */
  function segTex(data, U, C) {
    G.activeTexture(G.TEXTURE1);
    if (!segT) {
      segT = /** @type {WebGLTexture} */ (G.createTexture());
      G.bindTexture(G.TEXTURE_2D, segT);
      G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MIN_FILTER, G.NEAREST);
      G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MAG_FILTER, G.NEAREST);
      G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_S, G.CLAMP_TO_EDGE);
      G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_T, G.CLAMP_TO_EDGE);
    } else G.bindTexture(G.TEXTURE_2D, segT);
    if (segGot.data !== data || segGot.frame !== frameNo) {
      const h = Math.max(1, Math.ceil(data.length / (SEG_W * 4)));
      G.texImage2D(G.TEXTURE_2D, 0, G.RGBA32F, SEG_W, h, 0, G.RGBA, G.FLOAT, data.length === SEG_W * 4 * h ? data : data.subarray(0, SEG_W * 4 * h));
      segGot.data = data;
      segGot.frame = frameNo;
    }
    G.activeTexture(G.TEXTURE0);
    if (!TUNE.cache || !C.seg) {
      G.uniform1i(U.uSeg, 1);
      C.seg = true;
    }
  }

  /** Четыре числа материала (нет — нули). @param {WebGLUniformLocation|null} loc @param {number[]|undefined} v */
  function four(loc, v) {
    if (v) G.uniform4f(loc, v[0] ?? 0, v[1] ?? 0, v[2] ?? 0, v[3] ?? 0);
    else G.uniform4f(loc, 0, 0, 0, 0);
  }

  /** Цвет материала (нет — белый). @param {WebGLUniformLocation|null} loc @param {RGB|undefined} v */
  function three(loc, v) {
    if (v) G.uniform3f(loc, v[0] / 255, v[1] / 255, v[2] / 255);
    else G.uniform3f(loc, 1, 1, 1);
  }

  /** Сколько детей проверяет обрезка в шейдере. @param {{u: Record<string, WebGLUniformLocation|null>, c: Sent}} P @param {number} n */
  function kids(P, n) {
    if (TUNE.cache && P.c.kidN === n) return;
    P.c.kidN = n;
    G.uniform1i(P.u.uKidN, n);
  }

  // ───────────── не закрашивать невидимое (engine/body/PERF.md) ─────────────
  //
  // Покрытие тела видно только внутри тела и не под его детьми. Раньше это
  // решал шейдер в каждой точке: сначала считал цвет, потом обрезка множила
  // его на ноль. Теперь точки, где обрезка заведомо даёт ноль, видеокарта
  // отбрасывает до шейдера: за границами тела — ножницами, под детьми —
  // трафаретом. Где обрезка не ровно ноль и не ровно единица (у самого края),
  // всё считается как раньше, поэтому картинка та же точка в точку.

  /**
   * План покрытия: границы тела на холсте (для ножниц).
   * @param {Clip} c @param {Mat} M
   * @returns {Plan}
   */
  function planOf(c, M) {
    const cw = cv.width;
    const ch = cv.height;
    const sx = cw / W;
    const sy = ch / H;
    /** @type {Plan} */
    const p = { M, x0: 0, y0: 0, x1: cw, y1: ch, first: -1, outer: 0, inner: 0, holes: [], boxes: [], area: 0, cx0: Infinity, cy0: Infinity, cx1: -Infinity, cy1: -Infinity, mx0: 0, my0: 0, mx1: 0, my1: 0 };
    const e = edgeGuard(dpr, M);
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < 4; i++) {
      const x = i === 0 || i === 3 ? c.rect.x - e : c.rect.x + c.rect.w + e;
      const y = i < 2 ? c.rect.y - e : c.rect.y + c.rect.h + e;
      const X = (M[0] * x + M[2] * y + M[4]) * sx;
      const Y = (M[1] * x + M[3] * y + M[5]) * sy;
      minX = Math.min(minX, X);
      maxX = Math.max(maxX, X);
      minY = Math.min(minY, Y);
      maxY = Math.max(maxY, Y);
    }
    // ещё по точке холста с каждой стороны: округления при переводе в точки
    if (Number.isFinite(minX) && Number.isFinite(maxX) && Number.isFinite(minY) && Number.isFinite(maxY)) {
      p.x0 = Math.max(0, Math.min(cw, Math.floor(minX) - 1));
      p.y0 = Math.max(0, Math.min(ch, Math.floor(minY) - 1));
      p.x1 = Math.max(0, Math.min(cw, Math.ceil(maxX) + 1));
      p.y1 = Math.max(0, Math.min(ch, Math.ceil(maxY) + 1));
    }
    return p;
  }

  /**
   * Фигуры детей тела для трафарета (кладутся в общий буфер вершин: звать до
   * его отправки видеокарте). «Под ребёнком» — восьмиугольник внутри него: там
   * обрезка даёт ровно ноль. «У края ребёнка» (только для TUNE.split) —
   * прямоугольник ребёнка с запасом: вне его ребёнок обрезку не трогает.
   * @param {Plan} p @param {Clip} c
   */
  function planKids(p, c) {
    const n = Math.min(MAX_KIDS, c.kids.length);
    if (!n) return;
    for (let i = 0; i < n; i++) {
      const m = c.kids[i].m;
      if (!m || !Number.isFinite(m[0] + m[1] + m[2] + m[3] + m[4] + m[5])) return;
    }
    room(n * 24);
    p.first = nv;
    if (TUNE.split) {
      for (let i = 0; i < n; i++) {
        const k = c.kids[i];
        const g = edgeGuard(dpr, k.m);
        const x0 = k.rect.x - g;
        const y0 = k.rect.y - g;
        const x1 = k.rect.x + k.rect.w + g;
        const y1 = k.rect.y + k.rect.h + g;
        spot(k.m, x0, y0);
        spot(k.m, x1, y0);
        spot(k.m, x1, y1);
        spot(k.m, x0, y0);
        spot(k.m, x1, y1);
        spot(k.m, x0, y1);
      }
    }
    p.outer = nv - p.first;
    for (let i = 0; i < n; i++) {
      const k = c.kids[i];
      const oct = innerOct(k.rect, k.r, edgeGuard(dpr, k.m));
      if (!oct) continue;
      const m = k.m;
      /** @type {number[]} */
      const hole = [];
      const box = [Infinity, Infinity, -Infinity, -Infinity];
      for (let j = 0; j < 8; j++) {
        const x = m[0] * oct[j * 2] + m[2] * oct[j * 2 + 1] + m[4];
        const y = m[1] * oct[j * 2] + m[3] * oct[j * 2 + 1] + m[5];
        hole.push(x, y);
        box[0] = Math.min(box[0], x);
        box[1] = Math.min(box[1], y);
        box[2] = Math.max(box[2], x);
        box[3] = Math.max(box[3], y);
      }
      p.holes.push(hole);
      p.boxes.push(box);
      for (let j = 1; j < 7; j++) {
        spot(m, oct[0], oct[1]);
        spot(m, oct[j * 2], oct[j * 2 + 1]);
        spot(m, oct[j * 2 + 2], oct[j * 2 + 3]);
      }
    }
    p.inner = nv - p.first - p.outer;
    // под детьми ничего не нашлось (все дети крошечные): трафарет ни к чему
    if (!p.inner) {
      nv = p.first;
      p.first = -1;
      p.outer = 0;
    }
  }

  /** Вершина фигуры трафарета: точка (x, y) тела с положением m. @param {Mat} m @param {number} x @param {number} y */
  function spot(m, x, y) {
    const i = nv * FV;
    buf[i] = m[0] * x + m[2] * y + m[4];
    buf[i + 1] = m[1] * x + m[3] * y + m[5];
    buf.fill(0, i + 2, i + FV);
    nv++;
  }

  /**
   * Учесть проход в плане тела: общие границы покрытий (по всем вершинам) и их
   * площадь (сумма треугольников; у длинных проходов — по выборке: это оценка
   * «стоит ли отмечать детей», а не точное число).
   * @param {Run} r @param {Plan} p
   */
  function span(r, p) {
    let x0 = p.cx0;
    let y0 = p.cy0;
    let x1 = p.cx1;
    let y1 = p.cy1;
    for (let i = r.first * FV, e = (r.first + r.count) * FV; i < e; i += FV) {
      const x = buf[i];
      const y = buf[i + 1];
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    p.cx0 = x0;
    p.cy0 = y0;
    p.cx1 = x1;
    p.cy1 = y1;
    const tris = (r.count / 3) | 0;
    const step = Math.max(1, Math.ceil(tris / 96));
    let sum = 0;
    for (let t = 0; t < tris; t += step) {
      const a = (r.first + t * 3) * FV;
      const b = a + FV;
      const c = b + FV;
      sum += Math.abs((buf[b] - buf[a]) * (buf[c + 1] - buf[a + 1]) - (buf[c] - buf[a]) * (buf[b + 1] - buf[a + 1])) / 2;
    }
    p.area += sum * step;
  }

  /**
   * Где отмечать детей: общие границы покрытий внутри границ тела, в точках
   * холста. Возвращает площадь этих границ в единицах тела (0 — пусто).
   * @param {Plan} p @param {Clip} c
   */
  function maskBox(p, c) {
    const e = edgeGuard(dpr, p.M);
    const lx0 = Math.max(p.cx0, c.rect.x - e);
    const ly0 = Math.max(p.cy0, c.rect.y - e);
    const lx1 = Math.min(p.cx1, c.rect.x + c.rect.w + e);
    const ly1 = Math.min(p.cy1, c.rect.y + c.rect.h + e);
    if (!(lx1 > lx0 && ly1 > ly0)) return 0;
    const M = p.M;
    const sx = cv.width / W;
    const sy = cv.height / H;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < 4; i++) {
      const x = i === 0 || i === 3 ? lx0 : lx1;
      const y = i < 2 ? ly0 : ly1;
      const X = (M[0] * x + M[2] * y + M[4]) * sx;
      const Y = (M[1] * x + M[3] * y + M[5]) * sy;
      minX = Math.min(minX, X);
      maxX = Math.max(maxX, X);
      minY = Math.min(minY, Y);
      maxY = Math.max(maxY, Y);
    }
    if (!(Number.isFinite(minX) && Number.isFinite(maxX) && Number.isFinite(minY) && Number.isFinite(maxY))) return 0;
    // по точке холста с каждой стороны, как у границ тела, и не шире их
    p.mx0 = Math.max(p.x0, Math.floor(minX) - 1);
    p.my0 = Math.max(p.y0, Math.floor(minY) - 1);
    p.mx1 = Math.min(p.x1, Math.ceil(maxX) + 1);
    p.my1 = Math.min(p.y1, Math.ceil(maxY) + 1);
    if (!(p.mx1 > p.mx0 && p.my1 > p.my0)) return 0;
    return (lx1 - lx0) * (ly1 - ly0);
  }

  /** Посчитать планы всех покрытий кадра (до отправки буфера вершин). */
  function plan() {
    const withKids = TUNE.kids && maskReady() && (TUNE.force || !(TUNE.soft ?? soft));
    if (!TUNE.scissor && !withKids) return;
    let any = false;
    for (const r of runs) {
      const c = r.clip;
      if (!c || !r.count) continue;
      let p = plans.get(c);
      if (!p) {
        p = planOf(c, r.M);
        plans.set(c, p);
      }
      if (!withKids || !c.kids.length || p.M !== r.M) continue;
      span(r, p);
      any = true;
    }
    if (!any) return;
    for (const [c, p] of plans) {
      if (!c.kids.length || p.cx1 < p.cx0) continue;
      const box = maskBox(p, c);
      if (!box) continue;
      const pays = p.area >= KIDS_PAY * box && Math.min(p.area, box) * dpr * dpr >= KIDS_MIN_PX;
      if (TUNE.force || pays) planKids(p, c);
    }
  }

  /** Ножницы: рисовать только в границах плана (null — весь холст). @param {Plan|null} p */
  function scissor(p) {
    if (p === scOn) return;
    if (!p) G.disable(G.SCISSOR_TEST);
    else {
      if (!scOn) G.enable(G.SCISSOR_TEST);
      G.scissor(p.x0, cv.height - p.y1, p.x1 - p.x0, p.y1 - p.y0);
    }
    scOn = p;
  }

  /** Ножницы на время рисования трафарета: только там, где лежат покрытия тела. @param {Plan} p */
  function scissorMask(p) {
    if (!scOn) G.enable(G.SCISSOR_TEST);
    G.scissor(p.mx0, cv.height - p.my1, p.mx1 - p.mx0, p.my1 - p.my0);
    scOn = MASK_BOX;
  }

  /** Проверка трафарета. @param {boolean} on */
  function stencil(on) {
    if (on === stOn) return;
    if (on) G.enable(G.STENCIL_TEST);
    else G.disable(G.STENCIL_TEST);
    stOn = on;
  }

  /**
   * Отметить в трафарете детей тела: 1 — у края ребёнка, 2 — под ребёнком, 0 — вдали от всех.
   * @param {Plan} p @param {Clip} c
   */
  function mask(p, c) {
    const U = /** @type {{uM: WebGLUniformLocation|null, uRes: WebGLUniformLocation|null}} */ (maskU);
    // детей отмечаем только там, где лежат покрытия этого тела: дальше их проходы не рисуют
    scissorMask(p);
    stencil(true);
    G.colorMask(false, false, false, false);
    G.stencilMask(0xff);
    if (!stencilClean) G.clear(G.STENCIL_BUFFER_BIT);
    G.useProgram(maskP);
    lastProg = null;
    G.uniformMatrix3fv(U.uM, false, UNIT9);
    G.uniform2f(U.uRes, W, H);
    G.stencilOp(G.KEEP, G.KEEP, G.REPLACE);
    if (p.outer) {
      G.stencilFunc(G.ALWAYS, 1, 0xff);
      G.drawArrays(G.TRIANGLES, p.first, p.outer);
    }
    G.stencilFunc(G.ALWAYS, 2, 0xff);
    G.drawArrays(G.TRIANGLES, p.first + p.outer, p.inner);
    // дальше в трафарет никто не пишет: видеокарта вправе проверять его до шейдера
    G.stencilOp(G.KEEP, G.KEEP, G.KEEP);
    G.stencilMask(0);
    G.colorMask(true, true, true, true);
    stencilClean = false;
    maskOf = c;
    if (meter.on) {
      meter.calls += p.outer ? 2 : 1;
      meter.masks++;
    }
  }

  /**
   * Нарисовать проход. Возвращает, сколько вызовов рисования ушло.
   * @param {Run} r
   */
  function drawRun(r) {
    const c = r.clip;
    const got = c ? plans.get(c) : undefined;
    const p = got && got.M === r.M ? got : null;
    // тело целиком за холстом: его покрытие не видно
    if (p && TUNE.scissor && (p.x1 <= p.x0 || p.y1 <= p.y0)) return 0;
    const cut = !!(c && p && p.first >= 0 && TUNE.kids && maskU);
    if (cut && maskOf !== c) mask(/** @type {Plan} */ (p), /** @type {Clip} */ (c));
    scissor(p && TUNE.scissor ? p : null);
    const P = setup(r);
    const bit = (r.add ? 2 : 1) << (cut ? 2 : 0);
    if (!(P.drawn & bit)) {
      P.drawn |= bit;
      if (meter.on) meter.firsts++;
    }
    if (!cut) {
      stencil(false);
      G.drawArrays(G.TRIANGLES, r.first, r.count);
      return 1;
    }
    stencil(true);
    if (!TUNE.split || !(/** @type {Plan} */ (p).outer)) {
      // всё, кроме «под ребёнком»; обрезка проверяет детей везде
      G.stencilFunc(G.NOTEQUAL, 2, 0xff);
      G.drawArrays(G.TRIANGLES, r.first, r.count);
      return 1;
    }
    // вдали от детей — без проверки детей; у края ребёнка — с проверкой
    const kn = Math.min(MAX_KIDS, /** @type {Clip} */ (c).kids.length);
    G.stencilFunc(G.EQUAL, 0, 0xff);
    kids(P, 0);
    G.drawArrays(G.TRIANGLES, r.first, r.count);
    G.stencilFunc(G.EQUAL, 1, 0xff);
    kids(P, kn);
    G.drawArrays(G.TRIANGLES, r.first, r.count);
    return 2;
  }

  /** Очистить холст (и трафарет) перед кадром. */
  function wipe() {
    scissor(null);
    // трафарет чистим, только если в него рисовали (иначе он и так пуст)
    if (hasStencil && !stencilClean) {
      G.stencilMask(0xff);
      G.clear(G.COLOR_BUFFER_BIT | G.STENCIL_BUFFER_BIT);
      G.stencilMask(0);
    } else G.clear(G.COLOR_BUFFER_BIT);
    stencilClean = true;
    maskOf = null;
  }

  /** Вернуть видеокарту в обычное состояние (после кадра). */
  function rest() {
    scissor(null);
    stencil(false);
    G.bindVertexArray(null);
  }

  /** Нарисовать всё, что набрано за кадр. */
  function end() {
    if (lost || G.isContextLost()) return;
    G.viewport(0, 0, cv.width, cv.height);
    G.clearColor(0, 0, 0, 0);
    wipe();
    if (meter.on) meterReset();
    if (!nv) return;
    frameNo++;
    plan();
    G.bindVertexArray(vao);
    G.bindBuffer(G.ARRAY_BUFFER, vbo);
    G.bufferData(G.ARRAY_BUFFER, buf.subarray(0, nv * FV), G.STREAM_DRAW);
    G.enable(G.BLEND);
    lastProg = null;
    lastAdd = null;
    /** @type {[Run, number][]|null} */
    const counted = meter.on ? [] : null;
    for (const r of runs) {
      if (!r.count) continue;
      if (hideReal && reals.has(r.prog)) continue;
      const n = drawRun(r);
      if (counted) counted.push([r, n]);
    }
    rest();
    // счёт измерителя (площадь каждого треугольника) идёт после рисования и отдельным
    // куском, а его время пишется в meter.self: оно не должно попадать в «страница, мс»
    // (у холода с его 40 тысячами вершин это было до половины времени страницы)
    if (counted) {
      const t0 = performance.now();
      for (const [r, n] of counted) meterCount(r, n);
      meter.self = performance.now() - t0;
    }
  }

  /**
   * Прогрев материала настоящим рисованием (PERF.md, «Начало удара»). Сборки
   * шейдера мало: видеокарта достраивает материал при первом рисовании в
   * каждом сочетании наложения и трафарета (на айфоне Алексея 30–60 мс на
   * материал, у некротики и дробящего вместе со снимком карточки 135–157 мс:
   * это и был рывок в миг удара). Здесь рисуем один треугольник под ножницами
   * в одну точку холста, во всех сочетаниях, какие бывают у кадра, и стираем.
   * Картинку это не меняет: холст в это время спрятан и сразу стёрт, а числа,
   * которые материал запомнил (память чисел), — правда о его состоянии.
   * Возвращает, сколько сочетаний прогрето впервые.
   * @param {string} name
   */
  function prime(name) {
    if (lost || G.isContextLost()) return 0;
    let P;
    try {
      P = program(name);
    } catch {
      return 0; // ошибку сборки покажет первый рисунок этим материалом
    }
    const withKids = hasStencil && maskReady() && (TUNE.force || !(TUNE.soft ?? soft));
    const want = withKids ? 15 : 3;
    if ((P.drawn & want) === want) return 0;
    G.viewport(0, 0, cv.width, cv.height);
    G.bindVertexArray(vao);
    G.bindBuffer(G.ARRAY_BUFFER, vbo);
    // треугольник на весь холст, прозрачный; ножницы оставляют одну точку
    const tri = new Float32Array(FV * 3);
    for (const [i, x, y] of [[0, 0, 0], [1, 2 * W, 0], [2, 0, 2 * H]]) {
      tri[i * FV] = x;
      tri[i * FV + 1] = y;
    }
    G.bufferData(G.ARRAY_BUFFER, tri, G.STREAM_DRAW);
    G.enable(G.BLEND);
    G.enable(G.SCISSOR_TEST);
    G.scissor(0, 0, 1, 1);
    scOn = MASK_BOX;
    lastProg = null;
    lastAdd = null;
    let n = 0;
    for (const cut of withKids ? [false, true] : [false]) {
      stencil(cut);
      if (cut) G.stencilFunc(G.NOTEQUAL, 2, 0xff);
      for (const add of [false, true]) {
        const bit = (add ? 2 : 1) << (cut ? 2 : 0);
        if (P.drawn & bit) continue;
        setup({ prog: name, add, M: PRIME_M, clip: null, u: PRIME_U, first: 0, count: 3, tex: null, tag: 'prime' });
        G.drawArrays(G.TRIANGLES, 0, 3);
        P.drawn |= bit;
        n++;
      }
    }
    if (withKids && !maskPrimed) {
      // материал трафарета: пишет только трафарет, тоже в одну точку
      maskPrimed = true;
      const U = /** @type {{uM: WebGLUniformLocation|null, uRes: WebGLUniformLocation|null}} */ (maskU);
      G.colorMask(false, false, false, false);
      G.stencilMask(0xff);
      G.useProgram(maskP);
      G.uniformMatrix3fv(U.uM, false, UNIT9);
      G.uniform2f(U.uRes, W, H);
      G.stencilOp(G.KEEP, G.KEEP, G.REPLACE);
      G.stencilFunc(G.ALWAYS, 2, 0xff);
      G.drawArrays(G.TRIANGLES, 0, 3);
      G.stencilOp(G.KEEP, G.KEEP, G.KEEP);
      G.stencilMask(0);
      G.colorMask(true, true, true, true);
      lastProg = null;
      stencilClean = false;
      maskOf = null;
    }
    // стереть след прогрева (и трафарет, если в него писали)
    scissor(null);
    stencil(false);
    G.clearColor(0, 0, 0, 0);
    wipe();
    G.bindVertexArray(null);
    lastProg = null;
    lastAdd = null;
    return n;
  }
  let maskPrimed = false;
  const PRIME_M = /** @type {Mat} */ ([1, 0, 0, 1, 0, 0]);
  const PRIME_U = /** @type {Uniforms} */ ({});

  /**
   * Залить неизменную картинку (снимок тела) в текстуру заранее, в покое: в
   * миг удара она уже в видеокарте. Та же текстура, что дал бы texPoly.
   * @param {TexImageSource} src
   */
  function preload(src) {
    if (lost || G.isContextLost()) return;
    fixed.add(src);
    texOf(src);
  }

  // ───────────── измеритель (engine/body/PERF.md) ─────────────
  //
  // Выключен, пока его не попросят (стенд ?perf=1, tools/perf.js): в обычной
  // работе это одна проверка meter.on за кадр. Картинку не меняет никогда.

  /**
   * Счётчики прошлого кадра: вызовы рисования (вместе с трафаретом), вершины и
   * сколько точек холста закрашено (площадь треугольников в границах холста и
   * ножниц, без мест под детьми, до отбрасывания прозрачного: столько раз
   * считался шейдер) — всего, по материалам и по рисункам. masks — сколько раз
   * за кадр в трафарете отмечали детей.
   * firsts — сколько проходов рисовали материалом в новом для него сочетании
   * (наложение, трафарет): видеокарта достраивает материал, кадр замирает.
   * self — сколько мс страницы ушло на сам этот счёт (его вычитают из времени страницы).
   * @type {{on: boolean, calls: number, verts: number, px: number, masks: number, firsts: number, self: number, mats: Record<string, number>, tags: Record<string, number>}}
   */
  const meter = { on: false, calls: 0, verts: 0, px: 0, masks: 0, firsts: 0, self: 0, mats: {}, tags: {} };

  function meterReset() {
    meter.calls = 0;
    meter.verts = 0;
    meter.px = 0;
    meter.masks = 0;
    meter.firsts = 0;
    meter.self = 0;
    meter.mats = {};
    meter.tags = {};
  }

  /** @param {Run} r @param {number} calls */
  function meterCount(r, calls) {
    const px = calls ? areaOf(r) : 0;
    meter.calls += calls;
    meter.verts += r.count * calls;
    meter.px += px;
    meter.mats[r.prog] = (meter.mats[r.prog] ?? 0) + px;
    meter.tags[r.tag] = (meter.tags[r.tag] ?? 0) + px;
  }

  /**
   * Сколько точек холста закрашивает проход: в границах холста и ножниц, без
   * мест под детьми тела (их отбрасывает трафарет).
   * @param {Run} r
   */
  function areaOf(r) {
    const M = r.M;
    const got = r.clip ? plans.get(r.clip) : undefined;
    const p = got && got.M === M ? got : null;
    // границы в координатах сцены
    let bx0 = 0;
    let by0 = 0;
    let bx1 = W;
    let by1 = H;
    if (p && TUNE.scissor) {
      bx0 = (p.x0 * W) / cv.width;
      bx1 = (p.x1 * W) / cv.width;
      by0 = (p.y0 * H) / cv.height;
      by1 = (p.y1 * H) / cv.height;
      if (bx1 <= bx0 || by1 <= by0) return 0;
    }
    const holes = p && p.first >= 0 && TUNE.kids && maskU ? p.holes : null;
    const boxes = p ? p.boxes : [];
    const bw = bx1 - bx0;
    const bh = by1 - by0;
    let sum = 0;
    for (let i = r.first, e = r.first + r.count; i + 2 < e; i += 3) {
      const a = i * FV;
      const b = a + FV;
      const c = b + FV;
      const x0 = M[0] * buf[a] + M[2] * buf[a + 1] + M[4] - bx0;
      const y0 = M[1] * buf[a] + M[3] * buf[a + 1] + M[5] - by0;
      const x1 = M[0] * buf[b] + M[2] * buf[b + 1] + M[4] - bx0;
      const y1 = M[1] * buf[b] + M[3] * buf[b + 1] + M[5] - by0;
      const x2 = M[0] * buf[c] + M[2] * buf[c + 1] + M[4] - bx0;
      const y2 = M[1] * buf[c] + M[3] * buf[c + 1] + M[5] - by0;
      const s = triInside(x0, y0, x1, y1, x2, y2, bw, bh);
      if (!s) continue;
      sum += s;
      if (!holes) continue;
      // что из этого под детьми: вычесть
      const minX = Math.max(0, Math.min(x0, x1, x2));
      const maxX = Math.min(bw, Math.max(x0, x1, x2));
      const minY = Math.max(0, Math.min(y0, y1, y2));
      const maxY = Math.min(bh, Math.max(y0, y1, y2));
      /** @type {number[]|null} */
      let tri = null;
      for (let k = 0; k < holes.length; k++) {
        const h = holes[k];
        const hb = boxes[k];
        if (hb[2] - bx0 <= minX || hb[0] - bx0 >= maxX || hb[3] - by0 <= minY || hb[1] - by0 >= maxY) continue;
        if (!tri) {
          tri = [x0 + bx0, y0 + by0, x1 + bx0, y1 + by0, x2 + bx0, y2 + by0];
          tri = cutPoly(cutPoly(cutPoly(cutPoly(tri, 1, 0, -bx0), -1, 0, bx1), 0, 1, -by0), 0, -1, by1);
        }
        if (tri.length >= 6) sum -= polyArea(polyInside(tri, h));
      }
    }
    return Math.max(0, sum) * dpr * dpr;
  }

  const one = new Uint8Array(4);
  /** Дождаться видеокарты: чтение одной точки не вернётся, пока всё отправленное не нарисовано. */
  function sync() {
    G.readPixels(0, 0, 1, 1, G.RGBA, G.UNSIGNED_BYTE, one);
  }

  /**
   * Сколько миллисекунд стоит fn вместе с работой видеокарты: повторяем пачками
   * (в конце пачки ждём видеокарту), пока не наберётся ms миллисекунд, и делим.
   * Часы браузера грубые (в Safari шаг 1 мс), поэтому одного раза мало.
   * @param {() => void} fn @param {number} ms @param {number} batch @param {number} max
   */
  function timeOf(fn, ms, batch, max) {
    sync();
    let n = 0;
    const t0 = performance.now();
    let t = t0;
    do {
      for (let i = 0; i < batch; i++) fn();
      sync();
      n += batch;
      t = performance.now();
    } while (t - t0 < ms && n < max);
    return (t - t0) / n;
  }

  /**
   * Измерить прошлый кадр: сколько миллисекунд он стоит целиком и каждый его
   * проход отдельно — с работой видеокарты, на этом самом устройстве. Звать
   * сразу после end() (кадр ещё в памяти). Пока идёт замер, на холсте каша;
   * в конце кадр нарисован заново как был.
   *
   * blank — цена пустого прохода (очистка и ожидание): её несёт любой кадр.
   * У проходов время без этой цены. unit — цена одной простой заливки всего
   * холста: мерка устройства («кадр стоит как N заливок экрана»).
   * @param {{ms?: number, runs?: boolean, budget?: number}} [o]  ms — сколько мерить каждое число;
   *   runs: false — только кадр целиком; budget — не больше стольких мс на все проходы вместе
   *   (когда проходов сотни, каждый меряется короче, зато страница не замирает надолго)
   */
  function profile(o = {}) {
    /** @type {{prog: string, tag: string, add: boolean, px: number, verts: number, ms: number}[]} */
    const list = [];
    if (lost || G.isContextLost() || !nv) return { frame: 0, blank: 0, unit: 0, runs: list };
    const ms = o.ms ?? 12;
    const live = runs.filter((r) => r.count && !(hideReal && reals.has(r.prog)));
    G.viewport(0, 0, cv.width, cv.height);
    G.clearColor(0, 0, 0, 0);
    G.bindVertexArray(vao);
    G.bindBuffer(G.ARRAY_BUFFER, vbo);
    G.enable(G.BLEND);
    const all = () => {
      wipe();
      lastProg = null;
      lastAdd = null;
      for (const r of live) drawRun(r);
    };
    all();
    const blank = timeOf(wipe, ms, 1, 64);
    const frame = timeOf(all, ms * 2, 1, 32);
    if (o.runs !== false) {
      const each = o.budget ? Math.max(1.5, Math.min(ms, o.budget / Math.max(1, live.length))) : ms;
      for (const r of live) {
        wipe();
        lastProg = null;
        lastAdd = null;
        // первый раз — вместе с трафаретом детей; дальше меряется только сам проход
        drawRun(r);
        const draw = () => drawRun(r);
        const B = 4;
        // пачка из B рисований и одного ожидания; цена ожидания (blank) делится на пачку
        const per = timeOf(draw, each, B, 256);
        list.push({ prog: r.prog, tag: r.tag, add: r.add, px: areaOf(r), verts: r.count, ms: Math.max(0, per - blank / B) });
      }
    }
    // мерка устройства: одна простая заливка всего холста (самый дешёвый шейдер,
    // сложение света). Цена кадра в таких заливках сравнима между устройствами.
    room(6);
    const first = nv;
    /** @type {Run} */
    const fill = { prog: 'ink', add: true, M: [1, 0, 0, 1, 0, 0], clip: null, u: null, first, count: 0, tex: null, tag: '' };
    const keep = cur;
    cur = fill;
    for (const [x, y] of [[0, 0], [W, 0], [W, H], [0, 0], [W, H], [0, H]]) vert(x, y, WHITE, 0.5, 0, 0, 0, 0, 0, 0);
    cur = keep;
    nv = first;
    G.bufferData(G.ARRAY_BUFFER, buf.subarray(0, (first + 6) * FV), G.STREAM_DRAW);
    wipe();
    lastProg = null;
    lastAdd = null;
    drawRun(fill);
    const unit = Math.max(0, timeOf(() => drawRun(fill), ms, 4, 256) - blank / 4);
    all();
    rest();
    return { frame, blank, unit, runs: list };
  }

  /**
   * Перерисовать прошлый кадр один раз и дождаться видеокарты: сколько мс он стоил.
   * Для «Замера»: цена первых кадров после паузы (видеокарта телефона в простое
   * сбавляет обороты, и первые кадры после него идут медленнее). Звать сразу
   * после end() или profile(); на холсте остаётся тот же кадр.
   */
  function once() {
    if (lost || G.isContextLost() || !nv) return 0;
    const live = runs.filter((r) => r.count && !(hideReal && reals.has(r.prog)));
    G.viewport(0, 0, cv.width, cv.height);
    G.clearColor(0, 0, 0, 0);
    G.bindVertexArray(vao);
    G.bindBuffer(G.ARRAY_BUFFER, vbo);
    G.enable(G.BLEND);
    const t0 = performance.now();
    wipe();
    lastProg = null;
    lastAdd = null;
    for (const r of live) drawRun(r);
    sync();
    const ms = performance.now() - t0;
    rest();
    return ms;
  }

  /** Очистить холст. */
  function clear() {
    if (lost || G.isContextLost()) return;
    G.viewport(0, 0, cv.width, cv.height);
    G.clearColor(0, 0, 0, 0);
    G.clear(G.COLOR_BUFFER_BIT);
  }

  /**
   * Точки холста (для проверок): RGBA без премультипликации, сверху вниз.
   * Вызывать сразу после end() в той же задаче.
   */
  function read() {
    const w = cv.width;
    const h = cv.height;
    const px = new Uint8Array(w * h * 4);
    G.readPixels(0, 0, w, h, G.RGBA, G.UNSIGNED_BYTE, px);
    const out = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) {
      const src = (h - 1 - y) * w * 4;
      const dst = y * w * 4;
      for (let x = 0; x < w * 4; x += 4) {
        const a = px[src + x + 3];
        out[dst + x + 3] = a;
        if (a) {
          out[dst + x] = Math.min(255, (px[src + x] * 255) / a);
          out[dst + x + 1] = Math.min(255, (px[src + x + 1] * 255) / a);
          out[dst + x + 2] = Math.min(255, (px[src + x + 2] * 255) / a);
        }
      }
    }
    return { w, h, data: out };
  }

  return {
    canvas: cv,
    pen,
    define,
    begin,
    item,
    end,
    clear,
    read,
    /** Измеритель: счётчики прошлого кадра (meter.on = true включает счёт). */
    meter,
    profile,
    once,
    /** Дождаться, пока видеокарта нарисует всё отправленное (только для измерителя). */
    sync() {
      if (!lost && !G.isContextLost()) sync();
    },
    /** Что за видеокарта (для отчёта измерителя); браузер может не сказать. */
    get gpu() {
      return lost || G.isContextLost() ? '' : renderer();
    },
    /** Видеокарта программная: трафарет детей на ней не включается сам (см. TUNE.kids). */
    soft,
    /** Контекст потерян: дальше рисует 2D. */
    get lost() {
      return lost || G.isContextLost();
    },
    prime,
    preload,
    /** Начать сборку материала заранее, не дожидаясь (первый удар не ждёт). @param {string} name */
    warm(name) {
      if (!lost) start(name);
    },
    /**
     * Собран ли материал (для экрана загрузки). Где сборка не параллельная, force
     * собирает его сейчас (держит страницу на время сборки одного материала).
     * Не собрался или контекст потерян — тоже «готов»: рисовать будет 2D.
     * @param {string} name @param {boolean} [force]
     */
    settled(name, force = false) {
      if (lost || G.isContextLost()) return true;
      const got = start(name);
      if (got.u) return true;
      if (PCS && !G.getProgramParameter(got.p, PCS.COMPLETION_STATUS_KHR)) return false;
      if (!PCS && !force) return false;
      try {
        program(name);
      } catch {
        /* ошибку сборки покажет первый рисунок этим материалом */
      }
      return true;
    },
    /** Для проверок: рисовать без настоящих кусков интерфейса (только то, что эффект добавил сам). */
    get hideReal() {
      return hideReal;
    },
    set hideReal(v) {
      hideReal = v;
    },
  };
}

/** @typedef {NonNullable<ReturnType<typeof createGLLayer>>} GLLayer */
/** @typedef {GLLayer['pen']} Pen */
