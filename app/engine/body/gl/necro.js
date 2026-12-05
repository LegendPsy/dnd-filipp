// @ts-check
// Некротическая энергия: удар рвёт саму карточку, как будто в неё упал
// некротический метеор (Алексей 2026-12-02: «сама плитка трескается, под ней
// проступает некротика, потом зашивается обратно, как рвалась»; «пусть просто
// расходятся разломы из центра, куда будто упал некротический метеор, и
// оставил след удара, жилы в разные стороны и чуть-чуть своих осколков;
// свечение как у углей, а не неоновые палочки»).
//
// Ломается только плитка, по которой ударили: панель под ней и соседи целы,
// разлом, дошедший до края плитки, выходит на край зазубриной.
// В точке удара — воронка: пластинки самой карточки смяты (чуть ушли вглубь,
// раздвинулись), в середине пластинки нет — там тлеет сердце удара. Вокруг —
// пара кольцевых разломов. С края воронки отлетает немного крошки и ложится
// рядом. От воронки во все стороны бегут жилы-разломы: почти прямые, с
// изломами и развилками; по разлому САМ материал карточки (её снимок, snap.js)
// расходится в стороны, край тянется, как ткань, надписи рвутся вместе с ним.
// На дне щелей и воронки — размытый материал карточки, на нём тлеют угли:
// комья остывшей корки, между ними жар, в глубине щели горячее; угли медленно
// дышат. Поверх — только еле заметный волосок и тёплый отсвет у кромки.
// Из щелей и из воронки поднимается могильный туман.
// Потом разломы зашиваются от концов к воронке, пластинки встают на место,
// крошка истлевает, воронка зарастает с краёв к середине, туман уходит.
// Сцена после этого совпадает с исходной.
//
// Материал карточки — настоящие куски интерфейса (только светлеют); угли,
// волоски, отсвет, туман — только светлое (завет 5).
// Без движения (prefers-reduced-motion): карточка не рвётся, видны угли в
// разломах и воронке, как в миг наибольшего раскрытия.
// Запасной 2D (нет WebGL2): светлые разломы, тлеющая воронка, туман пятнами.

import { TAU, LIGHT_MIN, MAX_SPOTS, SEG_W, clamp01, ease, smooth, noise1 } from './kit.js';
import { cells, clipRect, centroid, uvOf } from './shatter.js';
import { seeded } from '../rand.js';

/** @typedef {import('./layer.js').Pen} Pen */
/** @typedef {import('./layer.js').Uniforms} Uniforms */
/** @typedef {import('../overlay.js').Item} Item */
/** @typedef {import('../overlay.js').Env} Env */
/** @typedef {import('../world.js').Body} Body */
/** @typedef {import('../world.js').Rect} Rect */
/** @typedef {[number, number, number]} RGB */

/** Время разрыва, мс от удара. */
export const RIFT_T = {
  /** трещины бегут от удара, px/мс */
  run: 0.28,
  /** щель раскрывается за … после того, как дошла трещина */
  open: 140,
  /** с этого мига всё идёт вспять (как появлялось, только обратно) и растворяется */
  hold: 1350,
  /** скорость обратного хода (1 — как шло вперёд) */
  rewind: 0.9,
  /** без движения: картинка как в этот миг */
  still: 700,
};

/** Крошка летит …, потом подскакивает за …, мс. */
const CRUMB_FLY = 230;
const CRUMB_BOUNCE = 130;

/** Ширина, на которой материал карточки тянется у щели, px. */
const STRETCH = 6;
/** Свет падает сверху слева: кромки кусочков к нему ловят блик. */
const LX = -0.6;
const LY = -0.8;
/** @type {RGB} */
const RIM_LIGHT = [246, 252, 248];
/** @type {RGB} */
const RIM_MINT = [150, 246, 206];
/** @type {RGB} */
const FACE = [236, 248, 240];
/** Туман: светло-серый, у щелей с мятным отсветом. @type {RGB} */
const FOG = [214, 230, 220];
/** @type {RGB} */
const FOG_LIT = [163, 242, 204];

/** Материалы настоящих кусков интерфейса (снимок тела). */
export const NECRO_REAL = ['tear'];

/**
 * Общее начало материалов разрыва: ближайшая трещина в точке p.
 * Отрезки прямоугольника лежат в картинке чисел uSeg (все прямоугольники одним вызовом):
 * vK.y — номер первого, vK.z — сколько их; у каждого две точки:
 * A — отрезок трещины (ax, ay, bx, by); B — (раскрытие у a, у b, номер трещины, свечение волоска).
 * Отрезки одной трещины идут подряд: у каждой трещины берётся ближайший отрезок.
 */
const TEAR = `
uniform highp sampler2D uSeg;
vec4 segA(int e){ return texelFetch(uSeg, ivec2((e % ${SEG_W / 2}) * 2, e / ${SEG_W / 2}), 0); }
vec4 segB(int e){ return texelFetch(uSeg, ivec2((e % ${SEG_W / 2}) * 2 + 1, e / ${SEG_W / 2}), 0); }
struct Tear { float g; float o; float dl; float hair; vec2 disp; float cr; };
// g — до края щели (меньше 0 — в щели), o — раскрытие у ближайшей щели,
// dl — до линии трещины, hair — свечение волоска там, disp — куда сдвинут материал
void tearAdd(inout Tear T, float bd, vec2 bv, float bo, float bh, float W, float jag){
  // край скола неровный: щель местами шире, местами уже (одинаково во всех проходах)
  float g = bd - bo * jag;
  if (g < T.g) { T.g = g; T.o = bo; }
  if (bd < T.dl) { T.dl = bd; T.hair = bh; }
  T.disp += bv * bo * clamp(1.0 - max(bd - bo, 0.0) / W, 0.0, 1.0);
}
// растворение (uB.x = 0…1) пятнами шума: x — что осталось, y — тлеющая кромка растворения
vec2 melt(vec2 p){
  if (uB.x <= 0.0) return vec2(1.0, 0.0);
  float n = vnoise(p * 0.16) * 0.6 + vnoise(p * 0.5 + 5.0) * 0.4;
  float q = uB.x * 1.25 - 0.12;
  float m = smoothstep(q, q + 0.1, n);
  return vec2(m, m * (1.0 - m) * 4.0);
}
Tear tearAt(vec2 p, float W){
  Tear T; T.g = 1e3; T.o = 0.0; T.dl = 1e3; T.hair = 0.0; T.disp = vec2(0.0); T.cr = 0.0;
  float id = -1.0; float bd = 1e3; vec2 bv = vec2(0.0); float bo = 0.0; float bh = 0.0;
  float jag = 0.6 + 0.55 * vnoise(p * 0.9) + 0.25 * vnoise(p * 2.3 + 7.0);
  // целые числа в вершинах: округляем (по треугольнику они одинаковы, но не обязательно точно)
  int e0 = int(floor(vK.y + 0.5)); int sn = int(floor(vK.z + 0.5));
  for (int i = 0; i < ${MAX_SPOTS}; i++) {
    if (i >= sn) break;
    vec4 sa = segA(e0 + i); vec4 sb = segB(e0 + i);
    vec2 a = sa.xy; vec2 ba = sa.zw - a;
    float t = clamp(dot(p - a, ba) / max(dot(ba, ba), 1e-4), 0.0, 1.0);
    vec2 dv = p - a - ba * t;
    float d = length(dv);
    if (sb.z != id) {
      if (id >= 0.0) tearAdd(T, bd, bv, bo, bh, W, jag);
      id = sb.z; bd = 1e3;
    }
    if (d < bd) { bd = d; bv = dv / max(d, 1e-4); bo = mix(sb.x, sb.y, t); bh = sb.w; }
  }
  if (id >= 0.0) tearAdd(T, bd, bv, bo, bh, W, jag);
  // воронка удара (uC = x, y, радиус): материал тут смят и выбит, край зубчатый, без растяжки
  if (uC.z > 0.01) {
    float dc = length(p - uC.xy);
    float gc = dc - uC.z * (0.78 + 0.22 * jag);
    if (gc < T.g) { T.g = gc; T.o = uC.z; T.dl = dc; T.hair = 0.0; T.cr = 1.0; }
  }
  return T;
}`;

export const NECRO_MATS = {
  tearLava: `${TEAR}
// uA = (ширина растяжки, время с, слабый, проход: 0 — угли в щели, 1 — свет поверх);
// uK3 — остывшая корка, uK1 — жар, uK2 — самое горячее
vec4 shade(){
  Tear T = tearAt(vUV, uA.x);
  float px = uFrame.w;
  bool low = uA.z > 0.5;
  float t = uA.y;
  if (uA.w < 0.5) {
    // угли в щели: комья остывшей корки, между ними тлеет жар; в глубине щели горячее
    float inG = smoothstep(0.5 * px, -0.5 * px, T.g) * smoothstep(0.0, 0.1, T.o);
    if (inG < 0.003) return vec4(0.0);
    float mid = clamp(1.0 - T.dl / max(T.o, 0.3), 0.0, 1.0);
    // комья крупные (во всю ширину щели и длиннее), чтобы читались издалека
    vec3 ce = low ? vec3(0.3, 0.6, 0.5) : cells(vUV * mix(0.15, 0.12, T.cr) + vec2(t * 0.04, -t * 0.06), t * 0.4);
    float ed = ce.y - ce.x;
    float seam = 1.0 - smoothstep(0.0, 0.09, ed);
    float rimL = exp(-ed / 0.1);
    float fl = low ? 0.5 : fbm3(vUV * 0.3 + vec2(t * 0.25, -t * 0.45));
    // угли дышат: жар то разгорается, то притухает (медленно, пятнами)
    float br = low ? 1.0 : 0.74 + 0.4 * vnoise(vUV * 0.2 + vec2(t * 1.1, -t * 0.6));
    // комья корки почти не светятся (сквозь них дно), жар — в швах между ними;
    // отдельные комья раскалены изнутри, по глубине щели идёт горячая жилка
    // часть комьев раскалена изнутри, остальные — тёмная корка; швы между ними горят
    float lump = step(0.7, ce.z) * (1.0 - smoothstep(0.0, 0.5, ce.x));
    float heat = 0.95 * seam + 0.3 * rimL + 0.75 * lump + 0.2 * pow(mid, 3.0) + 0.1 * (fl - 0.5);
    heat += T.cr * 0.5 * pow(mid, 2.0);
    vec2 me = melt(vUV);
    // растворяясь, угли вспыхивают по кромке и гаснут
    heat = clamp(heat * br + 0.45 * me.y, 0.0, 1.0);
    vec3 c = heat < 0.5 ? mix(uK3, uK1, heat / 0.5) : mix(uK1, uK2, (heat - 0.5) / 0.5);
    return vec4(c, inG * me.x * clamp(0.02 + 1.15 * heat, 0.0, 1.0));
  }
  // поверх: еле заметный волосок там, где щель узкая, и тёплый отсвет у кромки (без неона)
  float hw = max(0.4, 0.75 * px);
  float hair = T.hair * exp(-pow(T.dl / hw, 2.0)) * (1.0 - smoothstep(0.3, 1.0, T.o)) * 0.35;
  float bloom = clamp(T.o / 2.5, 0.0, 1.0) * exp(-max(T.g, 0.0) / 1.1) * 0.08;
  float A = max(hair, bloom) * melt(vUV).x;
  if (A < 0.003) return vec4(0.0);
  return vec4(mix(uK1, uK2, clamp(hair, 0.0, 1.0)), A);
}`,
  tear: `${TEAR}
// Материал самой карточки (снимок тела в uTex), разошедшийся у трещин.
// uA.x — ширина растяжки; uD — тело (x, y, w, h) для снимка; uK1 — свет углей на кромке.
// В щели — дно: тот же материал карточки, размытый (без надписей); на нём тлеют угли.
vec4 shade(){
  Tear T = tearAt(vUV, uA.x);
  float px = uFrame.w;
  float A = smoothstep(-0.5 * px, 0.5 * px, T.g) * (1.0 - smoothstep(uA.x - 1.5, uA.x, T.g));
  // пока трещина не раскрылась (и когда зашилась), здесь настоящая карточка
  A *= smoothstep(0.01, 0.12, max(max(T.o, length(T.disp)), T.cr));
  float B = (1.0 - smoothstep(-0.5 * px, 0.5 * px, T.g)) * smoothstep(0.0, 0.1, T.o);
  // растворяется пятнами: под ним целая карточка
  float me = melt(vUV).x;
  A *= me;
  B *= me;
  if (A + B < 0.003) return vec4(0.0);
  vec4 c = vec4(0.0);
  if (A > 0.003) {
    c = texture(uTex, (vUV - T.disp - uD.xy) / uD.zw);
    if (c.a > 0.004) {
      vec3 rgb = c.rgb / c.a;
      // кромка у щели чуть подсвечена углями снизу (только светлее)
      float lip = clamp(T.o / 1.6, 0.0, 1.0) * exp(-max(T.g, 0.0) / 0.8) * 0.42;
      c = vec4((rgb + lip * max(uK1 - rgb, 0.0)) * c.a * A, c.a * A);
    } else c = vec4(0.0);
  }
  if (B > 0.003) {
    vec4 m = vec4(0.0);
    for (int k = 0; k < 8; k++) {
      float an = float(k) * 0.785 + 0.4;
      m += texture(uTex, (vUV + vec2(cos(an), sin(an)) * 9.0 - uD.xy) / uD.zw);
    }
    m /= 8.0;
    c += m * B * (1.0 - A);
  }
  if (c.a < 0.003) return vec4(0.0);
  return vec4(c.rgb / c.a, c.a);
}`,
  tearFog: `
// Туман из щелей. uA = (прозрачность, время с, слабый, зерно); uB = (ямка x, y, радиус, сила);
// uC.x — насколько туман уже поднялся после зашивания, px; uD — рамка рисунка (x0, y0, x1, y1);
// uS[i] — отрезок щели, uS2[i].xy — сила тумана у его концов
float segd(vec2 p, vec2 a, vec2 b, out float t){ vec2 ba = b - a; t = clamp(dot(p - a, ba) / max(dot(ba, ba), 1e-4), 0.0, 1.0); return length(p - a - ba * t); }
vec4 shade(){
  vec2 p = vUV + vec2(0.0, uC.x);
  bool low = uA.z > 0.5;
  float t = uA.y;
  float m = 0.0;
  // клубы поднимаются: смотрим, что выходит из щелей ниже точки
  for (int k = 0; k < 4; k++) {
    float up = float(k) * 7.0;
    vec2 q = p + vec2(0.0, up);
    float sg = 5.0 + up * 0.9;
    float best = 0.0;
    for (int i = 0; i < ${MAX_SPOTS}; i++) {
      if (i >= uSN) break;
      float h;
      float d = segd(q, uS[i].xy, uS[i].zw, h);
      best = max(best, mix(uS2[i].x, uS2[i].y, h) * exp(-d * d / (sg * sg)));
    }
    vec2 dh = q - uB.xy;
    best = max(best, uB.w * exp(-dot(dh, dh) / ((uB.z + up * 0.6) * (uB.z + up * 0.6))));
    m = max(m, best * (1.0 - float(k) * 0.18));
  }
  float edge = min(min(vUV.x - uD.x, uD.z - vUV.x), min(vUV.y - uD.y, uD.w - vUV.y));
  m *= smoothstep(0.0, 14.0, edge);
  if (m < 0.01) return vec4(0.0);
  float fn = low ? 0.6 : fbm3(vec2(p.x * 0.08 + sin(p.y * 0.05 + uA.w) * 0.4, (p.y + t * 34.0) * 0.08) + uA.w);
  float fn2 = low ? 0.6 : fbm3(vec2(p.x * 0.17, (p.y + t * 50.0) * 0.17) + 31.0 + uA.w);
  float fog = m * smoothstep(0.1, 0.9, fn * 0.75 + fn2 * 0.45);
  vec3 c = mix(uK1, uK2, clamp(m * 0.6, 0.0, 1.0));
  return vec4(c, fog * 0.55 * uA.x);
}`,
};

/**
 * @typedef {object} Crack  трещина
 * @property {number[]} pts   точки [x0,y0, …] (изломы)
 * @property {number[]} L     путь от точки удара до каждой точки, px
 * @property {number[]} o     наибольшее раскрытие (полщели) в каждой точке, px
 */

/**
 * @typedef {object} Seg  отрезок трещины
 * @property {number} c   номер трещины
 * @property {number} ax @property {number} ay @property {number} bx @property {number} by
 * @property {number} La @property {number} Lb  путь от удара
 * @property {number} oa @property {number} ob  наибольшее раскрытие
 */

/**
 * @typedef {object} Chip  смятая пластинка в воронке удара
 * @property {number[]} poly
 * @property {number} cx @property {number} cy
 * @property {number} x0 @property {number} y0 @property {number} x1 @property {number} y1
 * @property {number} tb      когда смялась, мс
 * @property {number} lift @property {number} tilt @property {number} rot
 * @property {number} ox @property {number} oy  направление от середины воронки
 * @property {number} i       номер
 * @property {boolean} core   середина: пластинки нет, там тлеет сердце удара
 */

/**
 * @typedef {object} Crumb  крошка карточки, отлетевшая из воронки
 * @property {number[]} tri   осколок на своём месте (3–4 угла)
 * @property {number} x @property {number} y  откуда
 * @property {number} tx @property {number} ty  куда ляжет (сдвиг), px
 * @property {number} t0      когда вылетела, мс
 * @property {number} h       высота полёта, px
 * @property {number} spin    поворот за полёт, рад
 */

/**
 * @typedef {object} Plan
 * @property {number} t0
 * @property {{x: number, y: number}} at
 * @property {number} rc      радиус воронки
 * @property {Crack[]} cracks
 * @property {{x: number, y: number, o: number, L: number}[]} exits  где плитка расколота до края
 * @property {Seg[]} segs
 * @property {Chip[]} chips
 * @property {Crumb[]} crumbs
 * @property {number} Lmax
 * @property {number} peak    к этому мигу всё, что шло вперёд, дошло до конца, мс
 * @property {number} hold    с этого мига всё идёт вспять и растворяется, мс
 * @property {number} end     к этому мигу всё вернулось и растворилось, мс
 * @property {number[]} fogIdx  отрезки, из которых идёт туман (самые широкие)
 * @property {number[]} fogBox  рамка тумана
 * @property {Float32Array} open  раскрытие концов отрезков сейчас (a, b по очереди)
 * @property {{at: number, tau: number, flow: number, d: number}|null} [cut]  новый удар по той же плитке: с мига at этот след быстро затягивается (HURRY)
 * @property {Float32Array} hair  свечение волоска на отрезке сейчас
 * @property {number} openT   миг, для которого посчитаны open/hair
 */

/** Планы по номеру удара (одни трещины на все тела). @type {Map<number, Plan>} */
const plans = new Map();

/**
 * План разрыва для удара: трещины, кусочки. Один на удар.
 * @param {Record<string, any>} o  что передали рисунку (strike, t0, at или x/y, P, target)
 * @returns {Plan}
 */
export function riftPlan(o) {
  const id = /** @type {number} */ (o.strike ?? -1);
  const got = plans.get(id);
  if (got) return got;
  const plan = makePlan(o);
  if (id >= 0) {
    plans.set(id, plan);
    if (plans.size > 8) plans.delete(/** @type {number} */ (plans.keys().next().value));
  }
  return plan;
}

/**
 * Где живёт разрыв: только плитка, по которой ударили. Панель под ней и
 * соседние плитки целы — трещина доходит до края плитки и там кончается.
 * @param {Body|null|undefined} target @param {{x: number, y: number}} at
 * @returns {Rect}
 */
function boxOf(target, at) {
  return target && target.rect.w > 0 ? target.rect : { x: at.x - 60, y: at.y - 60, w: 120, h: 120 };
}

/** @param {Record<string, any>} o @returns {Plan} */
function makePlan(o) {
  const rnd = seeded(((o.strike ?? 0) + 1) * 7919 + 13);
  const at = o.at ?? { x: o.x, y: o.y };
  const P = Math.max(0.5, Math.min(5, o.P ?? 3));
  const box = boxOf(o.target, at);
  // воронка удара: смятые пластинки карточки, между ними тлеет некротика
  const rc = 9 + 2.4 * P;
  /** @type {Crack[]} */
  const cracks = [];
  /** @type {{x: number, y: number, o: number, L: number}[]} */
  const exits = [];
  /**
   * Трещина от точки: почти прямо, изредка резкий излом. Дошла до края плитки —
   * плитка расколота насквозь: щель выходит на край (на рамке зазубрина) и там кончается.
   * @param {number} x @param {number} y @param {number} ang @param {number} max @param {number} L0 @param {number} o0
   * @param {number} depth
   */
  const grow = (x, y, ang, max, L0, o0, depth) => {
    const pts = [x, y];
    const L = [L0];
    const base = ang;
    let d = 0;
    let edge = false;
    while (d < max) {
      ang += (rnd() - 0.5) * 0.3 + (rnd() < 0.2 ? (rnd() - 0.5) * 1.1 : 0);
      ang += (base - ang) * 0.15;
      const l = 4 + 7 * rnd();
      const nx = x + Math.cos(ang) * l;
      const ny = y + Math.sin(ang) * l;
      if (nx < box.x || ny < box.y || nx > box.x + box.w || ny > box.y + box.h) {
        // до края плитки и чуть за него (за краем рисунок обрезан телом)
        const dx = nx - x;
        const dy = ny - y;
        let t = 1;
        if (nx < box.x) t = Math.min(t, (box.x - x) / dx);
        if (nx > box.x + box.w) t = Math.min(t, (box.x + box.w - x) / dx);
        if (ny < box.y) t = Math.min(t, (box.y - y) / dy);
        if (ny > box.y + box.h) t = Math.min(t, (box.y + box.h - y) / dy);
        const ex = 2.5 / l;
        x += dx * (t + ex);
        y += dy * (t + ex);
        d += l * (t + ex);
        pts.push(x, y);
        L.push(L0 + d);
        edge = true;
        break;
      }
      x = nx;
      y = ny;
      d += l;
      pts.push(x, y);
      L.push(L0 + d);
    }
    if (pts.length < 4) return;
    const len = d;
    // щель неровная по длине: где шире, где уже; к концу сходит в волосок,
    // а если плитка расколота насквозь — открыта до самого края
    const op = L.map((v, i) => (i ? o0 * (0.65 + 0.6 * rnd()) : o0) * Math.pow(Math.max(0, (edge ? 0.45 : 0) + (edge ? 0.55 : 1) * (1 - (v - L0) / len)), 0.9));
    const ci = cracks.length;
    cracks.push({ pts, L, o: op });
    if (edge) exits.push({ x, y, o: op[op.length - 1], L: L[L.length - 1] });
    if (depth >= 2) return;
    // развилки
    const nb = depth === 0 ? (len > 28 ? 1 : 0) + (rnd() < 0.55 ? 1 : 0) : rnd() < 0.35 ? 1 : 0;
    for (let k = 0; k < nb; k++) {
      const n = pts.length >> 1;
      const j = Math.max(1, Math.min(n - 2, Math.floor((0.25 + 0.45 * rnd()) * (n - 1))));
      const a0 = Math.atan2(pts[j * 2 + 3] - pts[j * 2 + 1], pts[j * 2 + 2] - pts[j * 2]);
      const sd = rnd() < 0.5 ? -1 : 1;
      grow(pts[j * 2], pts[j * 2 + 1], a0 + sd * (0.4 + 0.5 * rnd()), (len - (L[j] - L0)) * (0.4 + 0.4 * rnd()), L[j], cracks[ci].o[j] * 0.65, depth + 1);
    }
  };
  // жилы-разломы во все стороны от воронки
  const NP = 5 + Math.round(0.6 * P);
  const off = rnd() * TAU;
  const o0 = 1.05 + 0.38 * P;
  for (let i = 0; i < NP; i++) {
    const th = off + (i / NP) * TAU + (rnd() - 0.5) * (TAU / NP) * 0.7;
    const len = (25 + 14 * P) * (0.5 + 0.65 * rnd());
    grow(at.x + Math.cos(th) * rc * 0.85, at.y + Math.sin(th) * rc * 0.85, th, len, rc * 0.85, o0, 0);
  }
  // кольцевые разломы вокруг воронки (как от удара метеора): короткие дуги между жилами
  const NA = 2 + (P >= 3 ? 1 : 0);
  for (let i = 0; i < NA; i++) {
    const R = rc * (1.55 + 0.5 * rnd());
    const mid = off + ((i + 0.5) / NA) * TAU + (rnd() - 0.5) * 0.8;
    const span = 0.45 + 0.4 * rnd();
    const n = Math.max(3, Math.round((R * span * 2) / 4.5));
    /** @type {number[]} */ const pts = [];
    /** @type {number[]} */ const L = [];
    for (let k = 0; k <= n; k++) {
      const a = mid - span + (2 * span * k) / n;
      const rr = R + (rnd() - 0.5) * 1.6;
      const x = at.x + Math.cos(a) * rr;
      const y = at.y + Math.sin(a) * rr;
      if (x < box.x + 1 || y < box.y + 1 || x > box.x + box.w - 1 || y > box.y + box.h - 1) break;
      pts.push(x, y);
      L.push(rr + 6 * Math.abs(k / n - 0.5));
    }
    if (pts.length < 6) continue;
    const m = pts.length >> 1;
    cracks.push({ pts, L, o: L.map((_, k) => o0 * 0.5 * Math.pow(Math.sin((Math.PI * k) / (m - 1)), 0.7)) });
  }
  /** @type {Seg[]} */
  const segs = [];
  let Lmax = rc;
  for (let c = 0; c < cracks.length; c++) {
    const k = cracks[c];
    for (let i = 0; i + 3 < k.pts.length; i += 2) {
      const j = i >> 1;
      segs.push({ c, ax: k.pts[i], ay: k.pts[i + 1], bx: k.pts[i + 2], by: k.pts[i + 3], La: k.L[j], Lb: k.L[j + 1], oa: k.o[j], ob: k.o[j + 1] });
      Lmax = Math.max(Lmax, k.L[j + 1]);
    }
  }
  // воронка: ячейки в кружке (к середине мельче), за кружком ограда
  /** @type {number[]} */ const seeds = [at.x + (rnd() - 0.5) * 1.5, at.y + (rnd() - 0.5) * 1.5];
  /** @type {number[]} */ const fence = [];
  const nc = Math.round(7 + 0.7 * P);
  for (let i = 1; i < nc; i++) {
    const r = rc * 0.82 * Math.pow(i / (nc - 1), 0.6);
    const a = i * 2.39996 + off;
    seeds.push(at.x + Math.cos(a) * r + (rnd() - 0.5) * 1.5, at.y + Math.sin(a) * r + (rnd() - 0.5) * 1.5);
  }
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * TAU;
    const rr = rc + 2.5 + (rnd() - 0.5) * 2.5;
    fence.push(at.x + Math.cos(a) * rr, at.y + Math.sin(a) * rr);
  }
  const polys = cells(seeds, fence, rc + 4);
  /** @type {Chip[]} */
  const chips = [];
  for (let ci = 0; ci < polys.length; ci++) {
    const poly = polys[ci];
    if (!poly) continue;
    const c = centroid(poly);
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (let k = 0; k < poly.length; k += 2) {
      x0 = Math.min(x0, poly[k]);
      x1 = Math.max(x1, poly[k]);
      y0 = Math.min(y0, poly[k + 1]);
      y1 = Math.max(y1, poly[k + 1]);
    }
    const dx = c.cx - at.x;
    const dy = c.cy - at.y;
    const dl = Math.hypot(dx, dy) || 1;
    chips.push({
      poly,
      cx: c.cx,
      cy: c.cy,
      x0,
      y0,
      x1,
      y1,
      tb: 4 + 22 * (dl / rc) + rnd() * 12,
      lift: 0.3 + 0.7 * rnd(),
      tilt: rnd(),
      rot: (rnd() - 0.5) * 2,
      ox: dx / dl,
      oy: dy / dl,
      i: chips.length,
      // в самой середине пластинку выбило: там тлеет сердце удара
      core: ci === 0,
    });
  }
  // крошка: чуть-чуть осколков с края воронки, отлетают недалеко и ложатся
  /** @type {Crumb[]} */
  const crumbs = [];
  const NCr = 16 + Math.round(2.5 * P);
  for (let i = 0; i < NCr; i++) {
    const a = off + (i / NCr) * TAU + (rnd() - 0.5) * 0.9;
    const r0 = rc * (0.55 + 0.4 * rnd());
    const x = at.x + Math.cos(a) * r0;
    const y = at.y + Math.sin(a) * r0;
    const sz = 1.8 + (rnd() < 0.35 ? 3 : 1.6) * rnd();
    /** @type {number[]} */ const tri = [];
    const b0 = rnd() * TAU;
    const nv = rnd() < 0.5 ? 3 : 4;
    for (let k = 0; k < nv; k++) {
      const bk = b0 + (k / nv) * TAU + (rnd() - 0.5) * (2.4 / nv);
      const rk = sz * (0.65 + 0.5 * rnd());
      tri.push(x + Math.cos(bk) * rk, y + Math.sin(bk) * rk);
    }
    const fly = rc * (0.3 + 1.3 * Math.pow(rnd(), 0.8)) + 3;
    const aa = a + (rnd() - 0.5) * 0.5;
    crumbs.push({ tri, x, y, tx: Math.cos(aa) * fly, ty: Math.sin(aa) * fly, t0: 8 + rnd() * 50, h: 3 + 6 * rnd(), spin: (rnd() - 0.5) * 8 });
  }
  // туман идёт из самых широких мест (не больше 16 отрезков на рисунок)
  const fogIdx = segs
    .map((s, i) => ({ i, o: s.oa + s.ob }))
    .sort((a, b) => b.o - a.o)
    .slice(0, MAX_SPOTS)
    .map((v) => v.i);
  let fx0 = at.x - rc;
  let fy0 = at.y - rc;
  let fx1 = at.x + rc;
  let fy1 = at.y + rc;
  for (const i of fogIdx) {
    const s = segs[i];
    fx0 = Math.min(fx0, s.ax, s.bx);
    fx1 = Math.max(fx1, s.ax, s.bx);
    fy0 = Math.min(fy0, s.ay, s.by);
    fy1 = Math.max(fy1, s.ay, s.by);
  }
  // всё, что шло вперёд, дошло до конца: жилы раскрылись, крошка легла, пластинки смяты
  let peak = 20 + Lmax / RIFT_T.run + RIFT_T.open + 20;
  for (const c of crumbs) peak = Math.max(peak, c.t0 + CRUMB_FLY + CRUMB_BOUNCE + 10);
  return {
    t0: o.t0 ?? 0,
    at,
    rc,
    cracks,
    exits,
    segs,
    chips,
    crumbs,
    Lmax,
    peak,
    hold: Math.max(RIFT_T.hold, peak + 300),
    end: Math.max(RIFT_T.hold, peak + 300) + peak / RIFT_T.rewind,
    fogIdx,
    fogBox: [fx0 - 26, fy0 - 70, fx1 + 26, fy1 + 16],
    open: new Float32Array(segs.length * 2),
    hair: new Float32Array(segs.length),
    openT: NaN,
  };
}

/**
 * Раскрытие трещины в точке на пути L к мигу tau (полщели, px) и свечение волоска.
 * Только вперёд: назад его ведёт обратный ход времени (clockOf).
 * @param {Plan} plan @param {number} L @param {number} omax @param {number} tau
 */
function openAt(plan, L, omax, tau) {
  const tf = 20 + L / RIFT_T.run;
  const gr = ease((tau - tf) / RIFT_T.open);
  if (gr <= 0) return { o: 0, h: 0 };
  // волосок: на бегущем конце ярче, потом ровный
  return { o: omax * gr, h: Math.min(1, gr * 1.4) * 0.8 };
}

/**
 * Сколько тумана идёт из щели в точке пути L к мигу tau.
 * @param {number} L @param {number} omax @param {number} tau
 */
function fogAt(L, omax, tau) {
  const tf = 20 + L / RIFT_T.run;
  const gr = ease((tau - tf) / (RIFT_T.open * 2));
  if (gr <= 0) return 0;
  return Math.min(1, (omax / 1.6) * 1.4) * gr;
}

/**
 * Ход времени рисунка: вперёд до пика, держится, потом идёт вспять (в обратном
 * порядке: жилы втягиваются к воронке, крошка летит обратно, пластинки встают,
 * воронка затягивается) и одновременно растворяется шумом.
 * tau — миг «по сюжету» (вспять убывает); flow — время течения углей и тумана
 * (вспять течёт обратно); d — растворение 0…1.
 * @param {Plan} plan @param {Env} env
 * @returns {{tau: number, flow: number, d: number}}
 */
function clockOf(plan, env) {
  if (env.still) return { tau: RIFT_T.still, flow: 0, d: 0 };
  const T = env.world.time - plan.t0;
  const cut = plan.cut;
  if (cut && T >= cut.at) {
    // по плитке ударили снова: этот след затягивается быстро, с того места, где был
    const k = Math.min(1, (T - cut.at) / HURRY);
    return { tau: cut.tau * (1 - k), flow: cut.flow - (T - cut.at), d: cut.d + (1 - cut.d) * smooth(k) };
  }
  return clockAt(plan, T);
}

/** Ход времени без нового удара по той же плитке. @param {Plan} plan @param {number} T @returns {{tau: number, flow: number, d: number}} */
function clockAt(plan, T) {
  if (T < plan.hold) return { tau: Math.min(T, plan.peak), flow: T, d: 0 };
  const r = (T - plan.hold) * RIFT_T.rewind;
  // растворение чуть отстаёт: сначала видно, как время пошло вспять
  return { tau: Math.max(0, plan.peak - r), flow: plan.hold - (T - plan.hold), d: smooth((r / plan.peak - 0.12) / 0.88) };
}

/** Посчитать раскрытие всех отрезков к мигу T (один раз за кадр на все тела). @param {Plan} plan @param {number} T */
function openAll(plan, T) {
  if (plan.openT === T) return;
  plan.openT = T;
  for (let i = 0; i < plan.segs.length; i++) {
    const s = plan.segs[i];
    const a = openAt(plan, s.La, s.oa, T);
    const b = openAt(plan, s.Lb, s.ob, T);
    plan.open[i * 2] = a.o;
    plan.open[i * 2 + 1] = b.o;
    plan.hair[i] = Math.max(a.h, b.h);
  }
}

/** Расстояние от точки до отрезка трещины. @param {Seg} s @param {number} x @param {number} y */
function segDist(s, x, y) {
  const ex = s.bx - s.ax;
  const ey = s.by - s.ay;
  const t = clamp01(((x - s.ax) * ex + (y - s.ay) * ey) / Math.max(1e-6, ex * ex + ey * ey));
  return Math.hypot(x - s.ax - ex * t, y - s.ay - ey * t);
}

/**
 * @typedef {object} Tile  прямоугольник тела вокруг трещин
 * @property {number} x @property {number} y @property {number} w @property {number} h
 * @property {number[]} segs  номера отрезков рядом
 * @property {number[]} k     в вершины: первый отрезок в uSeg, сколько их, 0
 */

/**
 * Прямоугольники тела вокруг трещин, в каждом не больше MAX_SPOTS отрезков.
 * @param {Plan} plan @param {Rect} r @param {Rect[]} kids  дети тела (там рисуют они)
 * @returns {Tile[]}
 */
function tilesOn(plan, r, kids) {
  let om = 0;
  for (const s of plan.segs) om = Math.max(om, s.oa, s.ob);
  const M = STRETCH + om + 1.5;
  /** @param {Seg} s @param {number} x @param {number} y @param {number} w @param {number} h */
  const near = (s, x, y, w, h) => {
    // расстояние от отрезка до прямоугольника (приближённо: по рамке отрезка с полями)
    if (Math.max(s.ax, s.bx) < x - M || Math.min(s.ax, s.bx) > x + w + M) return false;
    if (Math.max(s.ay, s.by) < y - M || Math.min(s.ay, s.by) > y + h + M) return false;
    return segDist(s, x + w / 2, y + h / 2) < Math.hypot(w, h) / 2 + M;
  };
  const inKid = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ h) =>
    kids.some((k) => x >= k.x && y >= k.y && x + w <= k.x + k.w && y + h <= k.y + k.h);
  /** @type {Tile[]} */
  const out = [];
  /** @param {number} x @param {number} y @param {number} w @param {number} h @param {number[]} from */
  const tile = (x, y, w, h, from) => {
    if (inKid(x, y, w, h)) return;
    let segs = from.filter((i) => near(plan.segs[i], x, y, w, h));
    if (!segs.length) return;
    // у каждой трещины нужны только отрезки, что могут оказаться ближайшими в этом прямоугольнике
    const cx = x + w / 2;
    const cy = y + h / 2;
    const diag = Math.hypot(w, h);
    /** @type {Map<number, number>} */
    const best = new Map();
    const dist = new Map(segs.map((i) => [i, segDist(plan.segs[i], cx, cy)]));
    for (const i of segs) {
      const c = plan.segs[i].c;
      best.set(c, Math.min(best.get(c) ?? Infinity, /** @type {number} */ (dist.get(i))));
    }
    segs = segs.filter((i) => /** @type {number} */ (dist.get(i)) <= /** @type {number} */ (best.get(plan.segs[i].c)) + diag + 0.5);
    if (segs.length > MAX_SPOTS && w <= 7) {
      // совсем тесно (у самой точки удара): ближайшие
      segs.sort((a, b) => /** @type {number} */ (dist.get(a)) - /** @type {number} */ (dist.get(b)));
      segs = segs.slice(0, MAX_SPOTS);
    }
    if (segs.length > MAX_SPOTS && w > 7) {
      const hw = w / 2;
      const hh = h / 2;
      for (const [dx, dy] of [[0, 0], [hw, 0], [0, hh], [hw, hh]]) tile(x + dx, y + dy, hw, hh, segs);
      return;
    }
    // отрезки одной трещины подряд (материал берёт у трещины ближайший)
    segs.sort((a, b) => a - b);
    out.push({ x, y, w, h, segs, k: [0, segs.length, 0] });
  };
  const all = plan.segs.map((_, i) => i);
  const S = 26;
  for (let y = r.y; y < r.y + r.h; y += S) for (let x = r.x; x < r.x + r.w; x += S) tile(x, y, Math.min(S, r.x + r.w - x), Math.min(S, r.y + r.h - y), all);
  return out;
}

/**
 * @typedef {object} Piece  пластинка воронки на этом теле
 * @property {Chip} s
 * @property {number[]} xy
 * @property {number[]} uv
 * @property {number[]} edges  сила блика по кромкам (0 — кромка по краю тела)
 * @property {RGB[]} tints     цвет блика по кромкам
 */

/**
 * Пластинки воронки на этом теле: обрезанные по телу, с кромками. Кромка, что
 * смотрит к сердцу удара, подсвечена углями; что смотрит к свету — чуть бликует.
 * @param {Plan} plan @param {Rect} r
 * @returns {Piece[]}
 */
function piecesOn(plan, r) {
  /** @type {Piece[]} */
  const out = [];
  const X1 = r.x + r.w;
  const Y1 = r.y + r.h;
  const on = (/** @type {number} */ v, /** @type {number} */ e) => Math.abs(v - e) < 0.01;
  for (const s of plan.chips) {
    if (s.core) continue;
    if (s.x1 < r.x || s.x0 > X1 || s.y1 < r.y || s.y0 > Y1) continue;
    const xy = clipRect(s.poly, r);
    if (!xy) continue;
    const c = centroid(xy);
    if (c.area < 0.6) continue;
    const n = xy.length >> 1;
    /** @type {number[]} */ const edges = [];
    /** @type {RGB[]} */ const tints = [];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const ax = xy[i * 2];
      const ay = xy[i * 2 + 1];
      const bx = xy[j * 2];
      const by = xy[j * 2 + 1];
      const border = (on(ax, r.x) && on(bx, r.x)) || (on(ax, X1) && on(bx, X1)) || (on(ay, r.y) && on(by, r.y)) || (on(ay, Y1) && on(by, Y1));
      let nx = by - ay;
      let ny = -(bx - ax);
      const nl = Math.hypot(nx, ny) || 1;
      nx /= nl;
      ny /= nl;
      if (nx * ((ax + bx) / 2 - c.cx) + ny * ((ay + by) / 2 - c.cy) < 0) {
        nx = -nx;
        ny = -ny;
      }
      const mx = (ax + bx) / 2;
      const my = (ay + by) / 2;
      const dl = Math.hypot(plan.at.x - mx, plan.at.y - my) || 1;
      const toC = (nx * (plan.at.x - mx) + ny * (plan.at.y - my)) / dl;
      const toL = Math.max(0, nx * LX + ny * LY);
      if (border) {
        edges.push(0);
        tints.push(RIM_LIGHT);
      } else if (toC > 0.2) {
        edges.push(0.5 + 0.5 * toC);
        tints.push(RIM_MINT);
      } else {
        edges.push(0.15 + 0.35 * toL);
        tints.push(RIM_LIGHT);
      }
    }
    out.push({ s, xy, uv: uvOf(xy, r), edges, tints });
  }
  return out;
}

/**
 * @typedef {object} CrumbOn  крошка на этом теле
 * @property {Crumb} c
 * @property {number[]} uv
 */

/** Крошки, что вылетели из этого тела. @param {Plan} plan @param {Rect} r @returns {CrumbOn[]} */
function crumbsOn(plan, r) {
  return plan.crumbs.filter((c) => c.x > r.x && c.x < r.x + r.w && c.y > r.y && c.y < r.y + r.h).map((c) => ({ c, uv: uvOf(c.tri, r) }));
}

/** Без движения: держится, потом гаснет к концу жизни. @param {Item} it */
const stillFade = (it) => {
  const k = it.t / it.life;
  return k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
};

/**
 * Радиус воронки к мигу tau: раскрывается первой (вспять — затягивается последней).
 * @param {Plan} plan @param {number} tau
 */
function craterAt(plan, tau) {
  return plan.rc * 0.86 * ease((tau - 4) / 110);
}

/**
 * Где пластинка сейчас: смята ударом — чуть ушла вглубь (меньше, сжата поперёк,
 * чуть вниз), раздвинулась от середины, повернулась; в конце встаёт на место.
 * @typedef {{sc: number, sr: number, rot: number, ox: number, oy: number, lit: number, open: number}} Pose
 * @param {Piece} p @param {number} tau мс с удара по ней @param {number} back 0…1
 * @returns {Pose}
 */
function poseOf(p, tau, back) {
  const s = p.s;
  const k = ease(tau / 90) * (1 - back);
  return {
    sc: 1 - (0.05 + 0.06 * s.lift) * k,
    sr: 1 - 0.14 * k,
    rot: s.rot * 0.1 * k,
    ox: s.ox * (0.5 + 0.5 * s.lift) * k,
    oy: s.oy * (0.5 + 0.5 * s.lift) * k + 0.6 * k,
    lit: 0.06 * s.tilt * k,
    open: k,
  };
}

/** Черновик для сдвинутой пластинки (перо копирует вершины сразу, массив общий). @type {number[]} */
const SCRATCH = [];

/**
 * Вершины пластинки в позе q: сжатие поперёк — вдоль направления от середины воронки.
 * @param {number[]} xy @param {Chip} s @param {{sc: number, sr: number, rot: number, ox: number, oy: number}} q
 * @param {{x: number, y: number}} at
 */
function moved(xy, s, q, at) {
  let ux = s.cx - at.x;
  let uy = s.cy - at.y;
  const ul = Math.hypot(ux, uy);
  if (ul < 1e-3) {
    ux = 1;
    uy = 0;
  } else {
    ux /= ul;
    uy /= ul;
  }
  const c = Math.cos(q.rot) * q.sc;
  const n = Math.sin(q.rot) * q.sc;
  const out = SCRATCH;
  out.length = xy.length;
  for (let i = 0; i < xy.length; i += 2) {
    let dx = xy[i] - s.cx;
    let dy = xy[i + 1] - s.cy;
    const dr = (dx * ux + dy * uy) * (q.sr - 1);
    dx += ux * dr;
    dy += uy * dr;
    out[i] = s.cx + dx * c - dy * n + q.ox;
    out[i + 1] = s.cy + dx * n + dy * c + q.oy;
  }
  return out;
}

/**
 * Где крошка к мигу tau: вылетела дугой, легла с подскоком (вспять — летит обратно в воронку).
 * @param {Crumb} c @param {number} tau
 * @returns {{x: number, y: number, rot: number, sc: number} | null}
 */
function crumbAt(c, tau) {
  const t = tau - c.t0;
  if (t < 0) return null;
  const f = clamp01(t / CRUMB_FLY);
  const g = 1 - (1 - f) * (1 - f);
  let z = c.h * 4 * f * (1 - f);
  const f2 = clamp01((t - CRUMB_FLY) / CRUMB_BOUNCE);
  z += c.h * 0.22 * 4 * f2 * (1 - f2);
  return { x: c.tx * g, y: c.ty * g - z, rot: c.spin * g, sc: 1 + 0.04 * z };
}

/** Цвет для 2D-холста: тёмный — ошибка (завет 5). @param {RGB} c @param {number} a */
function rgba(c, a) {
  if (Math.max(c[0], c[1], c[2]) < LIGHT_MIN) throw new Error(`Тёмный цвет в эффекте: ${c.join(',')}`);
  return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${clamp01(a).toFixed(3)})`;
}

/**
 * За сколько мс прежний след затягивается, когда по той же плитке ударили
 * снова. Без этого при частых ударах следы копились стопкой (каждый — три
 * прохода шейдера во всю карточку), телефон не успевал, холст «над» решал,
 * что телефон слабый, и дальше рисовал в четверть чёткости и упрощённо:
 * некротика становилась тусклой и мутной (Алексей 2026-12-03).
 */
export const HURRY = 450;

/** Живые следы по плиткам: новый удар по плитке торопит прежние. @type {WeakMap<Body, Plan[]>} */
const onTile = new WeakMap();

/**
 * Новый след на плитке: прежние там же начинают быстро затягиваться с того места, где были.
 * @param {Body} b @param {Plan} plan @param {number} now время мира
 */
function hurryOlder(b, plan, now) {
  const list = (onTile.get(b) ?? []).filter((p) => p !== plan && now - p.t0 < p.end);
  for (const p of list) {
    if (p.cut) continue;
    const T = now - p.t0;
    p.cut = { at: T, ...clockAt(p, T) };
  }
  list.push(plan);
  onTile.set(b, list);
}

/** Начало разрыва на теле (общее для 2D и WebGL): своя часть плана. @param {Item} it @param {Env} env */
function initRift(it, env) {
  const b = /** @type {Body} */ (it.body);
  const plan = riftPlan(it.o);
  // ломается только плитка, по которой ударили
  const mine = !it.o.target || it.o.target === b;
  if (mine && !env.still) hurryOlder(b, plan, env.world.time);
  const r = b.rect;
  const kids = env.world.bodies.filter((c) => c.parent === b).map((c) => c.rect);
  const tiles = mine ? tilesOn(plan, r, kids) : [];
  const pieces = mine ? piecesOn(plan, r) : [];
  const crumbs = mine ? crumbsOn(plan, r) : [];
  it.data.rift = { plan, tiles, pieces, crumbs, snap: null };
}

/** 2D-холст (запасной): светлые трещины по ширине щели, тлеющая воронка, туман пятнами. */
export const NECRO_2D = {
  rift: {
    clip: true,
    /** @param {Item} it @param {Env} env */
    init(it, env) {
      initRift(it, env);
    },
    /** @param {CanvasRenderingContext2D} ctx @param {Item} it @param {Env} env */
    draw(ctx, it, env) {
      const D = it.data.rift;
      if (!D || !D.tiles.length) return;
      const K = it.o.K;
      const plan = /** @type {Plan} */ (D.plan);
      const C = clockOf(plan, env);
      const T = C.tau;
      const F = (env.still ? stillFade(it) : 1) * (1 - C.d);
      if (F <= 0.001) return;
      openAll(plan, T);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let i = 0; i < plan.segs.length; i++) {
        const s = plan.segs[i];
        const o = (plan.open[i * 2] + plan.open[i * 2 + 1]) / 2;
        const h = plan.hair[i];
        if (o < 0.02 && h < 0.02) continue;
        ctx.beginPath();
        ctx.moveTo(s.ax, s.ay);
        ctx.lineTo(s.bx, s.by);
        ctx.lineWidth = Math.max(0.7, o * 1.6);
        ctx.strokeStyle = rgba(K.glow, Math.max(h * 0.3, Math.min(0.7, o * 0.5)) * F);
        ctx.stroke();
      }
      const R = craterAt(plan, T);
      if (R > 0.5) {
        const g = ctx.createRadialGradient(plan.at.x, plan.at.y, 0, plan.at.x, plan.at.y, R);
        g.addColorStop(0, rgba(K.core, 0.55 * F));
        g.addColorStop(0.45, rgba(K.glow, 0.3 * F));
        g.addColorStop(1, rgba(K.glow, 0));
        ctx.fillStyle = g;
        ctx.fillRect(plan.at.x - R, plan.at.y - R, R * 2, R * 2);
      }
      ctx.globalCompositeOperation = 'source-over';
    },
  },
  riftFog: {
    life: 3200,
    /** @param {CanvasRenderingContext2D} ctx @param {Item} it @param {Env} env */
    draw(ctx, it, env) {
      const plan = (it.data.plan ??= riftPlan(it.o));
      const C = clockOf(plan, env);
      const T = C.tau;
      const aF = env.still ? stillFade(it) : smooth(T / 200) * (1 - C.d);
      if (aF <= 0.001) return;
      const blob = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ R, /** @type {number} */ a) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, R);
        g.addColorStop(0, rgba(FOG, a));
        g.addColorStop(1, rgba(FOG, 0));
        ctx.fillStyle = g;
        ctx.fillRect(x - R, y - R, R * 2, R * 2);
      };
      const up = env.still ? 10 : Math.min(40, T * 0.02);
      blob(plan.at.x, plan.at.y - up * 0.5, plan.rc * 2.6, 0.15 * aF);
      for (const i of plan.fogIdx.slice(0, 6)) {
        const s = plan.segs[i];
        blob((s.ax + s.bx) / 2, (s.ay + s.by) / 2 - up, 12, 0.08 * aF);
      }
    },
  },
};

/** Угли: остывшая корка (самый тёмный цвет углей, всё ещё светлый), жар, самое горячее. @type {RGB} */
const EMBER_DEEP = [40, 156, 118];
/** @type {RGB} */
const EMBER_GLOW = [60, 252, 170];
/** @type {RGB} */
const EMBER_CORE = [214, 255, 234];

/**
 * Пластинки воронки и крошка (WebGL): настоящий материал карточки. Вспять —
 * крошка летит обратно, пластинки встают; при этом всё тает (под ним целая карточка).
 * @param {Pen} g @param {any} D @param {Plan} plan @param {{tau: number, d: number}} C @param {Env} env @param {number} F
 * @param {TexImageSource|null|undefined} src
 */
function drawCrater(g, D, plan, C, env, F, src) {
  if (!src) return;
  const T = C.tau;
  const a = F * (1 - C.d);
  if (a <= 0.001) return;
  /** @type {Piece[]} */
  const pieces = D.pieces;
  for (const p of pieces) {
    const tau = T - p.s.tb;
    if (tau < 0) continue;
    const q = poseOf(p, tau, 0);
    g.texPoly(src, moved(p.xy, p.s, q, plan.at), p.uv, a, q.lit, q.open, { tint: FACE, rimTint: p.tints, edges: p.edges });
  }
  if (env.still) return;
  /** @type {CrumbOn[]} */
  const crumbs = D.crumbs;
  for (const k of crumbs) {
    const q = crumbAt(k.c, T);
    if (!q) continue;
    const c = Math.cos(q.rot) * q.sc;
    const n = Math.sin(q.rot) * q.sc;
    const xy = SCRATCH;
    xy.length = k.c.tri.length;
    for (let i = 0; i < xy.length; i += 2) {
      const dx = k.c.tri[i] - k.c.x;
      const dy = k.c.tri[i + 1] - k.c.y;
      xy[i] = k.c.x + dx * c - dy * n + q.x;
      xy[i + 1] = k.c.y + dx * n + dy * c + q.y;
    }
    // лежит на поверхности: свой материал карточки, кромки скола ловят свет углей
    g.texPoly(src, xy, k.uv, a, 0.12, 1, { tint: FACE, rimTint: RIM_MINT, rimW: 0.8 });
  }
}

/**
 * Список чисел отрезков рисунка (uSeg): по две точки RGBA на отрезок каждого прямоугольника,
 * целыми строками по SEG_W точек. Один на рисунок, переиспользуется каждый кадр.
 * @param {any} D @returns {Float32Array}
 */
function segList(D) {
  if (D.seg) return D.seg;
  let n = 0;
  for (const t of D.tiles) n += t.segs.length;
  const row = SEG_W * 4;
  D.seg = new Float32Array(Math.max(1, Math.ceil((n * 8) / row)) * row);
  return D.seg;
}

/** WebGL: полный рисунок. */
export const NECRO = {
  rift: {
    /** @param {Item} it @param {Env} env */
    init(it, env) {
      const D = it.data.rift;
      // снимок тела: из него сам материал карточки (без движения не нужен)
      if (D && D.tiles.length && !env.still) D.snap = env.snap(/** @type {Body} */ (it.body));
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const D = it.data.rift;
      if (!D || !D.tiles.length) return;
      const plan = /** @type {Plan} */ (D.plan);
      const C = clockOf(plan, env);
      if (C.d >= 0.999) return;
      const T = C.tau;
      openAll(plan, T);
      const r = /** @type {Body} */ (it.body).rect;
      const ts = C.flow / 1000;
      const low = env.low ? 1 : 0;
      const F = env.still ? stillFade(it) : 1;
      // воронка удара (без движения — как в миг наибольшего раскрытия)
      const CR = craterAt(plan, T);
      // отрезки всех прямоугольников и их раскрытие сейчас — одним списком (uSeg):
      // у каждого прямоугольника свой кусок списка, номер куска — в вершинах.
      // Так каждый проход — один вызов, а не по вызову на прямоугольник.
      const seg = segList(D);
      let e = 0;
      for (const t of D.tiles) {
        t.k[0] = e;
        for (const i of t.segs) {
          const q = plan.segs[i];
          const o = e * 8;
          seg[o] = q.ax;
          seg[o + 1] = q.ay;
          seg[o + 2] = q.bx;
          seg[o + 3] = q.by;
          seg[o + 4] = plan.open[i * 2];
          seg[o + 5] = plan.open[i * 2 + 1];
          seg[o + 6] = q.c;
          seg[o + 7] = plan.hair[i] * F;
          e++;
        }
      }
      const u = { a: [STRETCH, ts, low, 0], b: [C.d, F, 0, 0], c: [plan.at.x, plan.at.y, CR, 0], d: [r.x, r.y, r.w, r.h], seg, k1: EMBER_GLOW, k2: EMBER_CORE, k3: EMBER_DEEP };
      const u2 = { ...u, a: [STRETCH, ts, low, 1] };
      const src = env.still ? null : D.snap?.canvas;
      g.over();
      // 1) сама карточка, разошедшаяся у разломов; в щелях и в воронке — её размытое дно
      if (src) for (const t of D.tiles) g.mat('tear', t.x, t.y, t.w, t.h, u, src, t.k);
      // 2) на дне тлеют некротические угли
      for (const t of D.tiles) g.mat('tearLava', t.x, t.y, t.w, t.h, u, null, t.k);
      // 3) смятые пластинки воронки и крошка
      drawCrater(g, D, plan, C, env, F, src);
      // 4) поверх: еле заметный волосок и тёплый отсвет у кромок
      g.add();
      for (const t of D.tiles) g.mat('tearLava', t.x, t.y, t.w, t.h, u2, null, t.k);
    },
  },
  riftFog: {
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      // свой план держим при себе: общий запас планов помнит только 8 последних ударов
      const plan = (it.data.plan ??= riftPlan(it.o));
      const C = clockOf(plan, env);
      const T = C.tau;
      // туман редкий; вспять втягивается обратно в щели и тает
      const aF = (env.still ? stillFade(it) : smooth(T / 200)) * (1 - C.d) * 0.5;
      if (aF <= 0.001) return;
      openAll(plan, T);
      /** @type {number[][]} */
      const s = [];
      /** @type {number[][]} */
      const s2 = [];
      for (const i of plan.fogIdx) {
        const q = plan.segs[i];
        s.push([q.ax, q.ay, q.bx, q.by]);
        s2.push([fogAt(q.La, q.oa, T), fogAt(q.Lb, q.ob, T), 0, 0]);
      }
      const rise = 0;
      const fb = plan.fogBox;
      // где плитка расколота до края, свет магмы выходит из-под неё на панель
      if (!env.still) {
        g.add();
        for (const e of plan.exits) {
          const k = e.o > 0 ? openAt(plan, e.L, e.o, T).o / e.o : 0;
          if (k > 0.01) g.disc(e.x, e.y, 4 + e.o * 2.5, EMBER_GLOW, 0.16 * k * (1 - C.d), 0);
        }
      }
      g.over();
      g.mat('tearFog', fb[0], fb[1] - rise, fb[2] - fb[0], fb[3] - fb[1] + rise, {
        a: [aF, C.flow / 1000, env.low ? 1 : 0, ((plan.at.x * 0.37 + plan.at.y * 0.11) % 40) + 3],
        b: [plan.at.x, plan.at.y, plan.rc * 1.1, 0.6 * clamp01(craterAt(plan, T) / (plan.rc * 0.86))],
        c: [rise, 0, 0, 0],
        d: [fb[0], fb[1] - rise, fb[2], fb[3]],
        s,
        s2,
        k1: FOG,
        k2: FOG_LIT,
      });
    },
  },
};
