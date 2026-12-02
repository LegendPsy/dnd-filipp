// @ts-check
// Некротическая энергия: удар рвёт саму карточку (Алексей 2026-12-02: «сама
// плитка, об которую ударяешься, трескается, её кусочки немножко отваливаются,
// под ними проступает некротическая магма; трещина потом зашивается обратно,
// как рвалась, и туман перестаёт идти»; «как будто элемент интерфейса правда
// получил настоящее физическое повреждение»). Референс — след взрыва на полу
// (`/mnt/project-files/движок/референсы-Алексея/некротика-след-взрыва.png`).
//
// От точки удара бегут трещины: почти прямые, с резкими изломами и развилками,
// как настоящий скол. По трещине САМ материал карточки (её снимок, snap.js)
// расходится в стороны: у удара щель шире, к концу трещина — волосок. Край
// материала у щели тянется, как ткань (ровно сходит на нет в нескольких
// точках от щели), надписи рвутся вместе с карточкой. В щели мятная магма,
// края подсвечены ею снизу. У самой точки удара карточка колется на кусочки
// (shatter.js): часть отваливается и улетает, под ними лужица магмы. Из щелей
// и из ямки поднимается могильный туман.
// Потом трещины зашиваются: от концов к точке удара щель сходится, магма
// гаснет, остаётся светлый шов и тает; кусочки возвращаются на место; туман
// перестаёт идти и рассеивается. Сцена после этого совпадает с исходной.
//
// План общий на весь удар (по номеру удара): одни трещины на карточке, в
// щелях панели и на соседях. Каждое тело рисует свою часть: прямоугольники
// вокруг трещин (до 16 отрезков на каждый), материал считает ближайшие трещины.
// Материал карточки — настоящие куски интерфейса (только светлеют); магма,
// волоски, отсвет, туман, крошка — только светлое (завет 5).
// Без движения (prefers-reduced-motion): карточка не рвётся, видны светлые
// трещины и магма в них, как в миг наибольшего раскрытия.
// Запасной 2D (нет WebGL2): светлые трещины, ямка, туман пятнами.

import { TAU, LIGHT_MIN, MAX_SPOTS, clamp01, ease, smooth, noise1 } from './kit.js';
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
  /** с этого мига трещины зашиваются: от концов к точке удара */
  close: 1450,
  /** скорость зашивания, px/мс */
  closeV: 0.26,
  /** щель в одном месте сходится за … */
  closeMs: 170,
  /** светлый шов после зашивания тает за … */
  seamMs: 320,
  /** кусочки возвращаются за … */
  backMs: 220,
  /** туман тает за … после того, как всё зашилось */
  fogMs: 700,
  /** без движения: картинка как в этот миг */
  still: 700,
};

/** Набросок: что делают выломанные кусочки — 'fall' падают в щель и сгорают, 'lift' торчат на струях. */
const chipMode = () => (/** @type {any} */ (globalThis).__necroChips === 'fall' ? 'fall' : 'lift');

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
 * uS[i] — отрезок трещины (ax, ay, bx, by); uS2[i] — (раскрытие у a, у b, номер трещины, свечение волоска).
 * Отрезки одной трещины идут подряд: у каждой трещины берётся ближайший отрезок.
 */
const TEAR = `
struct Tear { float g; float o; float dl; float hair; vec2 disp; };
// g — до края щели (меньше 0 — в щели), o — раскрытие у ближайшей щели,
// dl — до линии трещины, hair — свечение волоска там, disp — куда сдвинут материал
void tearAdd(inout Tear T, float bd, vec2 bv, float bo, float bh, float W, float jag){
  // край скола неровный: щель местами шире, местами уже (одинаково во всех проходах)
  float g = bd - bo * jag;
  if (g < T.g) { T.g = g; T.o = bo; }
  if (bd < T.dl) { T.dl = bd; T.hair = bh; }
  T.disp += bv * bo * clamp(1.0 - max(bd - bo, 0.0) / W, 0.0, 1.0);
}
Tear tearAt(vec2 p, float W){
  Tear T; T.g = 1e3; T.o = 0.0; T.dl = 1e3; T.hair = 0.0; T.disp = vec2(0.0);
  float id = -1.0; float bd = 1e3; vec2 bv = vec2(0.0); float bo = 0.0; float bh = 0.0;
  float jag = 0.6 + 0.55 * vnoise(p * 0.9) + 0.25 * vnoise(p * 2.3 + 7.0);
  for (int i = 0; i < ${MAX_SPOTS}; i++) {
    if (i >= uSN) break;
    vec2 a = uS[i].xy; vec2 ba = uS[i].zw - a;
    float t = clamp(dot(p - a, ba) / max(dot(ba, ba), 1e-4), 0.0, 1.0);
    vec2 dv = p - a - ba * t;
    float d = length(dv);
    if (uS2[i].z != id) {
      if (id >= 0.0) tearAdd(T, bd, bv, bo, bh, W, jag);
      id = uS2[i].z; bd = 1e3;
    }
    if (d < bd) { bd = d; bv = dv / max(d, 1e-4); bo = mix(uS2[i].x, uS2[i].y, t); bh = uS2[i].w; }
  }
  if (id >= 0.0) tearAdd(T, bd, bv, bo, bh, W, jag);
  return T;
}`;

export const NECRO_MATS = {
  tearLava: `${TEAR}
// uA = (ширина растяжки, время с, слабый, проход: 0 — магма в щели, 1 — свет поверх)
vec4 shade(){
  Tear T = tearAt(vUV, uA.x);
  float px = uFrame.w;
  bool low = uA.z > 0.5;
  if (uA.w < 0.5) {
    // магма в щели: к середине щели ярче, течёт
    float inG = smoothstep(0.5 * px, -0.5 * px, T.g) * smoothstep(0.0, 0.1, T.o);
    if (inG < 0.003) return vec4(0.0);
    float n = low ? 0.5 : fbm3(vUV * 0.7 + vec2(uA.y * 1.4, -uA.y * 0.9));
    float n2 = low ? 0.5 : vnoise(vUV * 2.1 - vec2(uA.y * 2.0, uA.y * 1.3));
    float mid = clamp(1.0 - T.dl / max(T.o, 0.3), 0.0, 1.0);
    // в глубине щели раскалённая жила, у краёв гуще; течёт и мерцает
    vec3 c = mix(uK1, uK2, clamp(0.05 + 0.8 * pow(mid, 3.0) + 0.55 * (n - 0.5) + 0.3 * (n2 - 0.5), 0.0, 1.0));
    return vec4(c, inG);
  }
  // свет поверх: волосок трещины (и шов, пока тает) и мягкий отсвет у щели
  float hw = max(0.4, 0.75 * px);
  // волосок виден там, где щель узкая (к концу трещины и шов после зашивания)
  float hair = T.hair * exp(-pow(T.dl / hw, 2.0)) * (1.0 - smoothstep(0.3, 1.0, T.o));
  float bloom = clamp(T.o / 2.2, 0.0, 1.0) * exp(-max(T.g, 0.0) / 1.4) * 0.14;
  float A = max(hair * 0.8, bloom);
  if (A < 0.003) return vec4(0.0);
  vec3 c = mix(uK1, uK2, clamp(hair * 0.8, 0.0, 1.0));
  return vec4(c, A);
}`,
  tear: `${TEAR}
// Материал самой карточки (снимок тела в uTex), разошедшийся у трещин.
// uA.x — ширина растяжки; uD — тело (x, y, w, h) для снимка; uK1 — свет магмы на краях
vec4 shade(){
  Tear T = tearAt(vUV, uA.x);
  float px = uFrame.w;
  // в щели карточки нет; дальше растяжки — настоящая карточка (тут не рисуем)
  float A = smoothstep(-0.5 * px, 0.5 * px, T.g) * (1.0 - smoothstep(uA.x - 1.5, uA.x, T.g));
  // пока трещина не раскрылась (и когда зашилась), здесь настоящая карточка
  A *= smoothstep(0.01, 0.12, max(T.o, length(T.disp)));
  if (A < 0.003) return vec4(0.0);
  vec4 c = texture(uTex, (vUV - T.disp - uD.xy) / uD.zw);
  if (c.a < 0.004) return vec4(0.0);
  vec3 rgb = c.rgb / c.a;
  // край у щели подсвечен магмой снизу (только светлее)
  float lip = clamp(T.o / 1.4, 0.0, 1.0) * exp(-max(T.g, 0.0) / 0.9) * 0.6;
  rgb += lip * max(uK1 - rgb, 0.0);
  return vec4(rgb, c.a * A);
}`,
  tearPool: `
// Ямка под кусочками у точки удара. uA = (прозрачность, время с, 0, слабый);
// vK.z — до кромки кусочка, px; vK.y — 1 у отвалившегося
vec4 shade(){
  bool low = uA.w > 0.5;
  float gone = step(0.5, vK.y);
  float n = low ? 0.55 : fbm3(vUV * 0.5 + vec2(uA.y * 0.9, -uA.y * 0.6));
  float seam = exp(-vK.z / 1.2);
  float pool = gone * smoothstep(0.5, 3.0, vK.z);
  vec3 c = mix(uK1, uK2, clamp(0.25 + 0.5 * pool + 0.4 * (n - 0.5) + 0.35 * seam, 0.0, 1.0));
  return vec4(c, vCol.a * uA.x);
}`,
  chipBurn: `
// Кусочек сгорает в магме (или срастается обратно). uA = (глубина 0…1, время с, 1 — срастается, слабый);
// vK.z — до кромки, px; vK.y — внутренний радиус кусочка, px
vec4 shade(){
  bool low = uA.w > 0.5;
  float n = low ? 0.75 : vnoise(vUV * 0.9 + uA.y * 0.5) + 0.5 * vnoise(vUV * 2.3 - uA.y);
  float e = vK.z + (n - 0.75) * 2.0;
  float depth = uA.x * (vK.y + 2.0);
  float f = uA.z > 0.5 ? e - depth : depth - e;
  if (f < -1.2) return vec4(0.0);
  float rim = exp(-abs(f) / 0.5);
  float A = smoothstep(-0.3, 0.3, f);
  float n2 = low ? 0.5 : fbm3(vUV * 0.5 + vec2(uA.y * 0.9, -uA.y * 0.6));
  vec3 c = mix(uK1, uK2, clamp(0.3 + 0.55 * rim + 0.4 * (n2 - 0.5), 0.0, 1.0));
  return vec4(c, max(A, rim * 0.9) * vCol.a);
}`,
  abyss: `
// Яма, куда падают кусочки (fall): зубчатая кромка скола, под ней светящаяся бездна
// с жилами магмы, чем глубже к середине — тем ярче. uA = (прозрачность, время с,
// заживает 0…1, слабый); uB = (середина ямы x, y, радиус, 0); uK3 — свет на кромке скола;
// vK.z — до кромки, px; vK.y — внутренний радиус кусочка, px
vec4 shade(){
  bool low = uA.w > 0.5;
  float n = low ? 0.5 : vnoise(vUV * 0.75) * 0.65 + vnoise(vUV * 2.2 + 3.0) * 0.35;
  float e = vK.z - n * 1.9 - uA.z * (vK.y + 2.5);
  if (e < 0.0) return vec4(0.0);
  float deep = clamp(1.0 - length(vUV - uB.xy) / max(uB.z, 1.0), 0.0, 1.0);
  float t = uA.y;
  float f1 = low ? 0.5 : fbm3(vUV * 0.28 + vec2(t * 0.35, -t * 0.6));
  float f2 = low ? 0.5 : fbm3(vUV * 0.6 - vec2(t * 0.5, t * 0.2) + 9.0);
  float vein = pow(1.0 - abs(f1 * 2.0 - 1.0), 4.0) * 0.8 + pow(1.0 - abs(f2 * 2.0 - 1.0), 6.0) * 0.5;
  float heat = clamp(0.04 + 0.4 * deep * deep + vein * (0.3 + 0.45 * deep), 0.0, 1.0);
  vec3 c = mix(uK1, uK2, heat);
  // у самого скола — светлый край (на изломе ловит свет), чуть дальше — дымка глубины
  float lip = exp(-e / 0.6);
  c = mix(c, uK3, lip * 0.75);
  return vec4(c, uA.x * vCol.a);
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
 * @typedef {object} Chip  кусочек у точки удара
 * @property {number[]} poly
 * @property {number} cx @property {number} cy
 * @property {number} x0 @property {number} y0 @property {number} x1 @property {number} y1
 * @property {number} tb      когда откололся, мс
 * @property {number} lift @property {number} tilt @property {number} rot
 * @property {number} ox @property {number} oy  куда сдвинется, px
 * @property {number} r       внутренний радиус (насколько кусочек «толстый»), px
 * @property {number} i       номер (для дрожи)
 * @property {boolean} gone   выломан: падает в щель и сгорает или торчит на струях
 */

/**
 * @typedef {object} Plan
 * @property {number} t0
 * @property {{x: number, y: number}} at
 * @property {number} rc      радиус ямки (кусочки)
 * @property {Crack[]} cracks
 * @property {{x: number, y: number, o: number, L: number}[]} exits  где плитка расколота до края
 * @property {Seg[]} segs
 * @property {Chip[]} chips
 * @property {number} Lmax
 * @property {number} back    когда кусочки возвращаются, мс
 * @property {number} end     когда всё зашилось, мс
 * @property {number[]} fogIdx  отрезки, из которых идёт туман (самые широкие)
 * @property {number[]} fogBox  рамка тумана
 * @property {Float32Array} open  раскрытие концов отрезков сейчас (a, b по очереди)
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
  const mode = chipMode();
  // кусочки падают внутрь — яма крупнее, чтобы было видно откол и падение
  const rc = (11 + 2.8 * P) * (mode === 'fall' ? 1.3 : 1);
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
  const NP = 4 + Math.round(0.6 * P);
  const off = rnd() * TAU;
  for (let i = 0; i < NP; i++) {
    const th = off + (i / NP) * TAU + (rnd() - 0.5) * (TAU / NP) * 0.7;
    const len = (25 + 14 * P) * (0.5 + 0.65 * rnd());
    grow(at.x + Math.cos(th) * rc * 0.85, at.y + Math.sin(th) * rc * 0.85, th, len, rc * 0.85, 0.8 + 0.3 * P, 0);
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
  // кусочки у точки удара: ячейки в кружке, за кружком ограда
  /** @type {number[]} */ const seeds = [];
  /** @type {number[]} */ const fence = [];
  // кусочков немного и они крупные: их должно быть видно на телефоне
  const nc = Math.round(mode === 'fall' ? 4.5 + 0.6 * P : 3.5 + 0.5 * P);
  for (let i = 0; i < nc; i++) {
    const r = rc * 0.8 * Math.sqrt((i + 0.6) / nc);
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
  for (const poly of polys) {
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
    const fly = 4 + 6 * rnd();
    let per = 0;
    for (let k = 0; k < poly.length; k += 2) per += Math.hypot(poly[(k + 2) % poly.length] - poly[k], poly[(k + 3) % poly.length] - poly[k + 1]);
    chips.push({
      poly,
      cx: c.cx,
      cy: c.cy,
      x0,
      y0,
      x1,
      y1,
      tb: 5 + 25 * (dl / rc) + rnd() * 15,
      lift: 0.25 + 0.45 * rnd(),
      tilt: rnd(),
      rot: (rnd() - 0.5) * 2,
      ox: (dx / dl) * fly + (rnd() - 0.5) * 3,
      oy: (dy / dl) * fly + (rnd() - 0.5) * 3 - 3,
      r: (2 * c.area) / Math.max(per, 1e-3),
      i: chips.length,
      gone: false,
    });
  }
  // выломано около половины (хотя бы два), остальные только приподняты
  const order = chips.map((c) => ({ c, k: rnd() })).sort((a, b) => a.k - b.k);
  const nGone = Math.min(chips.length, Math.max(mode === 'fall' ? 3 : 2, Math.round(chips.length * (mode === 'fall' ? 0.7 : 0.5))));
  for (let i = 0; i < nGone; i++) order[i].c.gone = true;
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
  const end = RIFT_T.close + (Lmax - rc * 0.85) / RIFT_T.closeV + RIFT_T.closeMs;
  return {
    t0: o.t0 ?? 0,
    at,
    rc,
    cracks,
    exits,
    segs,
    chips,
    Lmax,
    back: end,
    end: end + RIFT_T.backMs,
    fogIdx,
    fogBox: [fx0 - 26, fy0 - 70, fx1 + 26, fy1 + 16],
    open: new Float32Array(segs.length * 2),
    hair: new Float32Array(segs.length),
    openT: NaN,
  };
}

/**
 * Раскрытие трещины в точке на пути L к мигу T (полщели, px) и свечение волоска.
 * @param {Plan} plan @param {number} L @param {number} omax @param {number} T
 */
function openAt(plan, L, omax, T) {
  const tf = 20 + L / RIFT_T.run;
  const gr = ease((T - tf) / RIFT_T.open);
  if (gr <= 0) return { o: 0, h: 0 };
  const tc = RIFT_T.close + (plan.Lmax - L) / RIFT_T.closeV;
  const cl = 1 - smooth((T - tc) / RIFT_T.closeMs);
  const seam = cl > 0.999 ? 1 : cl + (1 - cl) * Math.exp(-Math.max(0, T - tc - RIFT_T.closeMs) / RIFT_T.seamMs);
  // волосок: пока бежит — ярче на бегущем конце, потом ровный; после зашивания тает
  return { o: omax * gr * cl, h: Math.min(1, gr * 1.4) * (0.55 + 0.25 * cl) * seam };
}

/**
 * Сколько тумана идёт из щели в точке пути L к мигу T: пока щель открыта, потом
 * ещё немного после зашивания (туман не обрывается разом).
 * @param {Plan} plan @param {number} L @param {number} omax @param {number} T
 */
function fogAt(plan, L, omax, T) {
  const tf = 20 + L / RIFT_T.run;
  const gr = ease((T - tf) / (RIFT_T.open * 2));
  if (gr <= 0) return 0;
  const tc = RIFT_T.close + (plan.Lmax - L) / RIFT_T.closeV;
  const live = T < tc ? 1 : Math.exp(-(T - tc) / 450);
  return Math.min(1, (omax / 1.6) * 1.4) * gr * live;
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
 * @property {Uniforms} u     числа материала (магма, карточка)
 * @property {Uniforms} u2    то же для света поверх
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
    out.push({ x, y, w, h, segs, u: {}, u2: {} });
  };
  const all = plan.segs.map((_, i) => i);
  const S = 26;
  for (let y = r.y; y < r.y + r.h; y += S) for (let x = r.x; x < r.x + r.w; x += S) tile(x, y, Math.min(S, r.x + r.w - x), Math.min(S, r.y + r.h - y), all);
  return out;
}

/**
 * @typedef {object} Piece  кусочек на этом теле
 * @property {Chip} s
 * @property {number[]} xy
 * @property {number[]} uv
 * @property {number[]} edges  сила блика по кромкам (0 — кромка по краю тела)
 * @property {RGB[]} tints     цвет блика по кромкам
 * @property {number[]} nrm    наружная нормаль каждой кромки (nx, ny по очереди)
 * @property {number[]} wall   высота стенки ямы под кромкой (fall), px; 0 — стенки не видно
 * @property {number[]} pit    многоугольник ямы: кромки к соседним кусочкам вынесены наружу,
 *                             чтобы зубчатый край был только у настоящего скола
 */

/**
 * Многоугольник с кромками, сдвинутыми наружу на d[i] (выпуклый остаётся выпуклым).
 * @param {number[]} xy @param {number[]} nrm @param {number[]} d
 */
function pushEdges(xy, nrm, d) {
  const n = xy.length >> 1;
  /** @type {number[]} */
  const out = [];
  for (let i = 0; i < n; i++) {
    const h = (i + n - 1) % n;
    // вершина i — между кромкой h (от h к i) и кромкой i (от i к i+1)
    const px = xy[i * 2];
    const py = xy[i * 2 + 1];
    const ax = px + nrm[h * 2] * d[h];
    const ay = py + nrm[h * 2 + 1] * d[h];
    const bx = px + nrm[i * 2] * d[i];
    const by = py + nrm[i * 2 + 1] * d[i];
    const ux = px - xy[h * 2];
    const uy = py - xy[h * 2 + 1];
    const vx = xy[((i + 1) % n) * 2] - px;
    const vy = xy[((i + 1) % n) * 2 + 1] - py;
    const den = ux * vy - uy * vx;
    if (Math.abs(den) < 1e-6) {
      out.push((ax + bx) / 2, (ay + by) / 2);
      continue;
    }
    const t = ((bx - ax) * vy - (by - ay) * vx) / den;
    out.push(ax + ux * t, ay + uy * t);
  }
  return out;
}

/** Внутри выпуклого многоугольника? @param {number} x @param {number} y @param {number[]} poly */
function inPoly(x, y, poly) {
  const n = poly.length >> 1;
  let sgn = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const c = (poly[j * 2] - poly[i * 2]) * (y - poly[i * 2 + 1]) - (poly[j * 2 + 1] - poly[i * 2 + 1]) * (x - poly[i * 2]);
    if (Math.abs(c) < 1e-6) continue;
    const k = c > 0 ? 1 : -1;
    if (sgn && k !== sgn) return false;
    sgn = k;
  }
  return true;
}

/** Стенка ямы видна под верхними кромками (смотрим чуть сверху и спереди), px. */
const WALL_H = 5;

/**
 * Кусочки плана на этом теле: обрезанные по телу, с кромками.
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
    if (s.x1 < r.x || s.x0 > X1 || s.y1 < r.y || s.y0 > Y1) continue;
    const xy = clipRect(s.poly, r);
    if (!xy) continue;
    const c = centroid(xy);
    if (c.area < 0.6) continue;
    const n = xy.length >> 1;
    /** @type {number[]} */ const edges = [];
    /** @type {RGB[]} */ const tints = [];
    /** @type {number[]} */ const nrm = [];
    /** @type {number[]} */ const wall = [];
    /** @type {number[]} */ const push = [];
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
      nrm.push(nx, ny);
      // стенка ямы: под верхней кромкой, если за ней не такая же дыра
      const mx = (ax + bx) / 2 + nx * 1.5;
      const my = (ay + by) / 2 + ny * 1.5;
      const next = plan.chips.find((o) => o !== s && inPoly(mx, my, o.poly));
      push.push(next ? 2.5 : 0);
      const open = border || ny > -0.15 || !!next?.gone;
      wall.push(open ? 0 : WALL_H * Math.min(1, -ny * 1.3));
      const toL = Math.max(0, nx * LX + ny * LY);
      if (border) {
        edges.push(0);
        tints.push(RIM_LIGHT);
      } else if (toL > 0.35) {
        edges.push(0.35 * toL);
        tints.push(RIM_LIGHT);
      } else {
        edges.push(0.4);
        tints.push(RIM_MINT);
      }
    }
    out.push({ s, xy, uv: uvOf(xy, r), edges, tints, nrm, wall, pit: pushEdges(xy, nrm, push) });
  }
  return out;
}

/**
 * Время от удара для рисунка (без движения — застывший миг).
 * @param {Plan} plan @param {Env} env
 */
function timeOf(plan, env) {
  return env.still ? RIFT_T.still : env.world.time - plan.t0;
}

/** Без движения: держится, потом гаснет к концу жизни. @param {Item} it */
const stillFade = (it) => {
  const k = it.t / it.life;
  return k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
};


/** Сгоревший кусочек срастается обратно за … мс. */
const HEAL_MS = 320;

/**
 * @typedef {object} Pose  где кусочек сейчас
 * @property {number} sc   размер (больше — ближе к глазу, меньше — глубже)
 * @property {number} sr   сжатие поперёк (наклон: край от точки удара выше или ниже)
 * @property {number} rot  поворот, рад
 * @property {number} ox @property {number} oy  сдвиг, px
 * @property {number} lit  грань светлеет к цвету
 * @property {number} open блик кромок
 * @property {number} glow 0…1 — насколько его заливает свет магмы
 */

/** Выломанные кусочки падают не разом: задержка до … мс. */
const FALL_LAG = 220;

/** Подскок с перелётом (выбило снизу). @param {number} x */
function kick(x) {
  const t = clamp01(x) - 1;
  return 1 + 2.2 * t * t * t + 1.2 * t * t;
}

/**
 * Где кусочек сейчас.
 * fall: выломанный проваливается в щель — уменьшается, кренится, крутится и
 * съезжает к середине ямы, его заливает светом магмы; потом сгорает с краёв.
 * lift: выломанный выбит снизу наружу и торчит, накренившись, — его держат
 * струи энергии из бездны, он чуть ходит на них; в конце падает на место.
 * Целые кусочки только чуть оседают или приподнимаются.
 * @param {Piece} p @param {number} tau мс с откола @param {number} back 0…1 — насколько вернулся
 * @param {'fall'|'lift'} mode @param {number} T мс от удара
 * @returns {Pose}
 */
function poseOf(p, tau, back, mode, T) {
  const s = p.s;
  const k = 1 - back;
  const open = clamp01(tau / 40) * k;
  if (!s.gone) {
    const j = (mode === 'lift' ? 0.15 : -0.25) * s.lift * ease(tau / 90) * k;
    return { sc: 1 + 0.05 * j, sr: 1, rot: s.rot * 0.04 * open, ox: 0, oy: -0.8 * Math.max(0, j), lit: 0.1 * s.tilt * open, open: open * 0.6, glow: 0 };
  }
  if (mode === 'fall') {
    // сначала чуть проседает (вырвался), потом всё быстрее уходит вглубь
    const f = clamp01((tau - 40 - FALL_LAG * s.tilt) / 460);
    const fall = f * f * (1.6 - 0.6 * f);
    return {
      sc: 1 - 0.1 * clamp01(tau / 60) - 0.55 * fall,
      sr: 1 - 0.4 * fall,
      rot: s.rot * 0.9 * fall,
      ox: -s.ox * 0.4 * fall,
      oy: -s.oy * 0.4 * fall,
      lit: 0.05 + 0.3 * fall,
      open,
      glow: fall,
    };
  }
  const up = kick(tau / 210) * k;
  const w = (noise1(T * 0.011 + s.i * 3.1) - 0.5) * 2 * up;
  const w2 = (noise1(T * 0.009 + s.i * 5.7 + 11) - 0.5) * 2 * up;
  return {
    sc: 1 + (0.2 + 0.12 * s.lift) * up,
    sr: 1 - 0.22 * up,
    rot: s.rot * 0.3 * up + 0.06 * w,
    ox: s.ox * 0.25 * up + 0.7 * w,
    oy: s.oy * 0.25 * up - 4.5 * up + 0.5 * w2,
    lit: (0.15 + 0.25 * s.tilt) * up,
    open: up,
    glow: 0,
  };
}

/** Черновик для сдвинутого кусочка (перо копирует вершины сразу, массив общий). @type {number[]} */
const SCRATCH = [];

/**
 * Вершины кусочка в позе q: сжатие поперёк — вдоль направления от точки удара.
 * @param {number[]} xy @param {Chip} s @param {{sc: number, sr: number, rot: number, ox: number, oy: number}} q
 * @param {{x: number, y: number}} at @param {number[]} [out]
 */
function moved(xy, s, q, at, out = SCRATCH) {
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

/** Цвет для 2D-холста: тёмный — ошибка (завет 5). @param {RGB} c @param {number} a */
function rgba(c, a) {
  if (Math.max(c[0], c[1], c[2]) < LIGHT_MIN) throw new Error(`Тёмный цвет в эффекте: ${c.join(',')}`);
  return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${clamp01(a).toFixed(3)})`;
}

/** Начало разрыва на теле (общее для 2D и WebGL): своя часть плана. @param {Item} it @param {Env} env */
function initRift(it, env) {
  const b = /** @type {Body} */ (it.body);
  const plan = riftPlan(it.o);
  // ломается только плитка, по которой ударили
  const mine = !it.o.target || it.o.target === b;
  const r = b.rect;
  const kids = env.world.bodies.filter((c) => c.parent === b).map((c) => c.rect);
  const tiles = mine ? tilesOn(plan, r, kids) : [];
  const pieces = mine ? piecesOn(plan, r) : [];
  it.data.rift = { plan, tiles, pieces, snap: null };
}

/** Кусочки возвращаются: 0 → 1. @param {Plan} plan @param {number} T */
const backOf = (plan, T) => smooth((T - plan.back) / RIFT_T.backMs);

/** 2D-холст (запасной): светлые трещины по ширине щели, ямка, туман пятнами. */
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
      const T = timeOf(plan, env);
      const F = env.still ? stillFade(it) : 1;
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
        ctx.lineWidth = Math.max(0.7, o * 2);
        ctx.strokeStyle = rgba(K.glow, Math.max(h * 0.7, Math.min(1, o)) * F);
        ctx.stroke();
      }
      const holes = new Path2D();
      const back = env.still ? 0 : backOf(plan, T);
      for (const p of D.pieces) {
        if (!p.s.gone || T < p.s.tb) continue;
        holes.moveTo(p.xy[0], p.xy[1]);
        for (let i = 2; i < p.xy.length; i += 2) holes.lineTo(p.xy[i], p.xy[i + 1]);
        holes.closePath();
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = rgba(K.glow, 0.85 * (1 - back) * F);
      ctx.fill(holes);
    },
  },
  riftFog: {
    life: 3200,
    /** @param {CanvasRenderingContext2D} ctx @param {Item} it @param {Env} env */
    draw(ctx, it, env) {
      const plan = riftPlan(it.o);
      const T = timeOf(plan, env);
      const aF = env.still ? stillFade(it) : smooth(T / 200) * (1 - smooth((T - plan.end) / RIFT_T.fogMs));
      if (aF <= 0.001) return;
      const blob = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ R, /** @type {number} */ a) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, R);
        g.addColorStop(0, rgba(FOG, a));
        g.addColorStop(1, rgba(FOG, 0));
        ctx.fillStyle = g;
        ctx.fillRect(x - R, y - R, R * 2, R * 2);
      };
      const up = env.still ? 10 : Math.min(40, T * 0.02);
      blob(plan.at.x, plan.at.y - up * 0.5, plan.rc * 2.6, 0.22 * aF);
      for (const i of plan.fogIdx.slice(0, 6)) {
        const s = plan.segs[i];
        blob((s.ax + s.bx) / 2, (s.ay + s.by) / 2 - up, 12, 0.12 * aF);
      }
    },
  },
};

/** Толщина кусочка, px (видна, когда его выбило наружу). */
const CHIP_THICK = 4.2;
/** Стенка ямы и толщина кусочка: изнанка карточки, подсвеченная снизу. @type {RGB} */
const WALL = [200, 230, 216];
/** Струи энергии под выбитым кусочком: сколько и из скольких точек. */
const STREAMS = 5;
const STREAM_PTS = 9;
/** Черновики: сдвинутый кусочек, стенка, струя. @type {number[]} */
const QUAD = [0, 0, 0, 0, 0, 0, 0, 0];
const QUV = [0, 0, 0, 0, 0, 0, 0, 0];
const SPTS = new Array(STREAM_PTS * 2).fill(0);
const SW = new Array(STREAM_PTS).fill(0);
const SA = new Array(STREAM_PTS).fill(0);

/**
 * Стенка под кромкой i многоугольника xy: от кромки вниз на h (смотрим чуть спереди).
 * Картинка — сама карточка у этой кромки, подсвеченная: сверху светлый излом, снизу свет магмы.
 * @param {Pen} g @param {TexImageSource} src @param {number[]} xy @param {number[]} uv @param {number} i
 * @param {number} h @param {number} dx  сдвиг низа вбок, px @param {number} a @param {RGB} glow
 */
function wallAt(g, src, xy, uv, i, h, dx, a, glow) {
  const n = xy.length >> 1;
  const j = (i + 1) % n;
  QUAD[0] = xy[i * 2];
  QUAD[1] = xy[i * 2 + 1];
  QUAD[2] = xy[j * 2];
  QUAD[3] = xy[j * 2 + 1];
  QUAD[4] = xy[j * 2] + dx;
  QUAD[5] = xy[j * 2 + 1] + h;
  QUAD[6] = xy[i * 2] + dx;
  QUAD[7] = xy[i * 2 + 1] + h;
  QUV[0] = QUV[6] = uv[i * 2];
  QUV[1] = QUV[7] = uv[i * 2 + 1];
  QUV[2] = QUV[4] = uv[j * 2];
  QUV[3] = QUV[5] = uv[j * 2 + 1];
  g.texPoly(src, QUAD, QUV, a * clamp01(h / 1.5), 0.62, 1, { tint: WALL, rimTint: glow, edges: [0.35, 0, 0.8, 0], rimW: Math.max(0.6, h * 0.3) });
}

/**
 * Струи энергии из бездны под выбитым кусочком: бьют из-под кромок наружу и вверх,
 * по ним бегут волны света. Светятся только сами (без искр).
 * @param {Pen} g @param {Piece} p @param {Pose} q @param {number} T @param {number} tau @param {number} j
 * @param {{glow: RGB, core: RGB}} K
 */
function streamsOf(g, p, q, T, tau, j, K) {
  const s = p.s;
  const r = Math.max(3, s.r);
  const burst = 1 + 0.45 * Math.exp(-tau / 160);
  for (let k = 0; k < STREAMS; k++) {
    const ang = (k / STREAMS) * TAU + s.i * 1.3 + (noise1(k * 3.7 + s.i * 1.9) - 0.5) * 0.9;
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    const L = (15 + 11 * noise1(T * 0.004 + k * 5.3 + s.i * 2.1)) * j * burst;
    // из-под кромки выбитого кусочка (он поднят и сдвинут)
    const x0 = s.cx + q.ox + dx * r * q.sc * 1.05;
    const y0 = s.cy + q.oy + dy * r * q.sc * 1.05 + 1.5;
    for (let m = 0; m < STREAM_PTS; m++) {
      const t = m / (STREAM_PTS - 1);
      const sway = Math.sin(t * 5 - T * 0.012 + k * 1.9) * 3.2 * t + Math.sin(t * 11 - T * 0.02 + k) * 0.8 * t;
      SPTS[m * 2] = x0 + dx * (r * 0.6 + L * 0.4) * t - dy * sway;
      SPTS[m * 2 + 1] = y0 + dy * (r * 0.6 + L * 0.4) * t - L * 0.8 * Math.pow(t, 1.5) + dx * sway;
      SW[m] = 6.5 * Math.pow(1 - t, 0.7) * (0.8 + 0.4 * t) + 0.6;
      SA[m] = j * 0.75 * Math.pow(1 - t, 0.8) * (0.5 + 0.5 * Math.sin(t * 7 - T * 0.022 + k * 2.1));
    }
    // мягкая струя и яркая сердцевина у основания (бьёт снизу, к концу рассеивается)
    g.line(SPTS, SW, K.glow, SA, 1);
    for (let m = 0; m < STREAM_PTS; m++) {
      const t = m / (STREAM_PTS - 1);
      SW[m] = 1.3 * (1 - t) + 0.25;
      SA[m] = Math.min(1, SA[m] * 1.3) * (1 - t * t);
    }
    g.line(SPTS, SW, K.core, SA, 0.6);
  }
}

/**
 * Ямка и кусочки у точки удара (WebGL).
 * fall: выломанные кусочки проваливаются в яму с зубчатой кромкой и стенками, в бездне
 * сгорают вспышкой; потом яма зарастает с краёв.
 * lift: выломанные выбиты наружу и торчат — видна их толщина, снизу бьют струи энергии.
 * @param {Pen} g @param {any} D @param {Plan} plan @param {number} T @param {Env} env
 * @param {{glow: RGB, core: RGB}} K @param {number} F @param {number} ts @param {number} low
 * @param {TexImageSource|null|undefined} src
 */
function drawChips(g, D, plan, T, env, K, F, ts, low, src) {
  const mode = chipMode();
  const back = env.still ? 0 : backOf(plan, T);
  const heal = env.still ? 0 : smooth((T - plan.back) / HEAL_MS);
  /** @type {Piece[]} */
  const pieces = D.pieces;
  if (env.still || !src) {
    const U = { a: [1, ts, 0, low], k1: K.glow, k2: K.core };
    for (const p of pieces) if (p.s.gone) g.matPoly('tearPool', p.xy, U, 0.95 * F, 1);
    if (src) for (const p of pieces) if (!p.s.gone) g.texPoly(src, p.xy, p.uv, F, 0, 0.4, { tint: FACE, rimTint: p.tints, edges: p.edges });
    return;
  }
  if (mode === 'fall') {
    // яма: бездна, стенки под верхними кромками
    const UA = { a: [1, ts, heal, low], b: [plan.at.x, plan.at.y, plan.rc, 0], k1: K.glow, k2: K.core, k3: RIM_LIGHT };
    const UA0 = { ...UA, a: [1, ts, 0, low] };
    for (const p of pieces) {
      if (T < p.s.tb) continue;
      if (!p.s.gone) {
        // под целыми кусочками — только щели между ними
        if (back < 1) g.matPoly('abyss', p.pit, UA0, F * (1 - back), p.s.r);
        continue;
      }
      if (heal > 0) g.texPoly(src, p.xy, p.uv, F, 0, 0, { tint: FACE });
      if (heal < 1) g.matPoly('abyss', p.pit, UA, F, p.s.r);
    }
    for (const p of pieces) {
      if (!p.s.gone || T < p.s.tb || heal >= 1) continue;
      const n = p.xy.length >> 1;
      for (let i = 0; i < n; i++) if (p.wall[i] > 0) wallAt(g, src, p.xy, p.uv, i, p.wall[i] * (1 - heal), 0, F * (1 - heal), K.glow);
    }
    // падают: уменьшаются, кренятся, их заливает светом бездны; внизу сгорают вспышкой
    for (const p of pieces) {
      const tau = T - p.s.tb;
      if (tau < 0) continue;
      const q = poseOf(p, tau, back, mode, T);
      if (!p.s.gone) {
        g.texPoly(src, moved(p.xy, p.s, q, plan.at), p.uv, F, q.lit, q.open, { tint: FACE, rimTint: p.tints, edges: p.edges });
        continue;
      }
      if (T >= plan.back) continue;
      const burn = smooth((tau - 300 - FALL_LAG * p.s.tilt) / 500);
      if (burn >= 0.999) continue;
      // уходит вглубь — немного вниз (смотрим чуть спереди)
      const xy = moved(p.xy, p.s, { ...q, oy: q.oy + 3.5 * q.glow }, plan.at);
      // свой тёмный материал карточки: силуэт виден на светлой бездне, кромки горят
      g.texPoly(src, xy, p.uv, F, q.lit, 0.6 + 0.4 * q.glow, { tint: K.glow, rimTint: K.core, rimW: 1.4 });
      if (burn > 0.001) g.matPoly('chipBurn', xy.slice(), { a: [burn, ts, 0, low], k1: K.glow, k2: K.core }, F, p.s.r * q.sc);
    }
    g.add();
    for (const p of pieces) {
      const tau = T - p.s.tb;
      const hit = tau - 380 - FALL_LAG * p.s.tilt;
      if (!p.s.gone || hit <= 0 || T >= plan.back) continue;
      const fl = Math.exp(-hit / 260) * (1 - Math.exp(-hit / 40));
      const r = Math.max(3, p.s.r);
      const q = poseOf(p, tau, back, mode, T);
      g.disc(p.s.cx + q.ox, p.s.cy + q.oy + 3.5, r * 2.2, K.glow, 0.3 * fl, 0.3);
      g.disc(p.s.cx + q.ox, p.s.cy + q.oy + 3.5, r * 0.9, K.core, 0.3 * fl, 0.5);
    }
    g.over();
    return;
  }
  // lift: ямка под выбитым, струи из неё, кусочек с толщиной сверху
  const U = { a: [1, ts, 0, low], k1: K.glow, k2: K.core };
  for (const p of pieces) {
    const tau = T - p.s.tb;
    if (tau < 0) continue;
    g.matPoly('tearPool', p.xy, U, 0.95 * clamp01(tau / 40) * (1 - back) * F, p.s.gone ? 1 : 0);
  }
  for (const p of pieces) {
    const tau = T - p.s.tb;
    if (tau < 0) continue;
    const q = poseOf(p, tau, back, mode, T);
    const xy = moved(p.xy, p.s, q, plan.at);
    if (p.s.gone && q.open > 0.02) {
      // толщина: стенки кромок, что смотрят вниз, — изнанка, подсвеченная струями
      const th = CHIP_THICK * q.open;
      const n = xy.length >> 1;
      for (let i = 0; i < n; i++) {
        const k2 = (i + 1) % n;
        const ex = xy[k2 * 2] - xy[i * 2];
        const ey = xy[k2 * 2 + 1] - xy[i * 2 + 1];
        const el = Math.hypot(ex, ey) || 1;
        // наружная нормаль: кусочек выпуклый, вершины по кругу — сверяемся с серединой
        let nx = ey / el;
        let ny = -ex / el;
        if (nx * ((xy[i * 2] + xy[k2 * 2]) / 2 - (p.s.cx + q.ox)) + ny * ((xy[i * 2 + 1] + xy[k2 * 2 + 1]) / 2 - (p.s.cy + q.oy)) < 0) {
          nx = -nx;
          ny = -ny;
        }
        if (ny > 0.05) wallAt(g, src, xy, p.uv, i, th, th * 0.25, F, K.glow);
      }
    }
    g.texPoly(src, xy, p.uv, F, q.lit, q.open, { tint: FACE, rimTint: p.s.gone ? FACE : p.tints, edges: p.edges });
  }
  // струи поверх: выходят из-под кромок выбитых кусочков
  g.add();
  for (const p of pieces) {
    const tau = T - p.s.tb;
    if (tau < 0 || !p.s.gone) continue;
    const j = clamp01(tau / 50) * (1 - back);
    if (j <= 0.01) continue;
    const q = poseOf(p, tau, back, mode, T);
    g.disc(p.s.cx + q.ox * 0.5, p.s.cy + q.oy * 0.5, Math.max(3, p.s.r) * 2.6, K.glow, 0.2 * j, 0.2);
    streamsOf(g, p, q, T, tau, j, K);
  }
  g.over();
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
      const K = it.o.K;
      const plan = /** @type {Plan} */ (D.plan);
      const T = timeOf(plan, env);
      if (!env.still && T > plan.end + RIFT_T.seamMs) return;
      openAll(plan, T);
      const r = /** @type {Body} */ (it.body).rect;
      const ts = env.still ? 0 : T / 1000;
      const low = env.low ? 1 : 0;
      const F = env.still ? stillFade(it) : 1;
      // числа каждого прямоугольника: отрезки и их раскрытие сейчас
      for (const t of D.tiles) {
        const s = t.segs.map((i) => {
          const q = plan.segs[i];
          return [q.ax, q.ay, q.bx, q.by];
        });
        const s2 = t.segs.map((i) => [plan.open[i * 2], plan.open[i * 2 + 1], plan.segs[i].c, plan.hair[i] * F]);
        t.u = { a: [STRETCH, ts, low, 0], d: [r.x, r.y, r.w, r.h], s, s2, k1: K.glow, k2: K.core };
        t.u2 = { ...t.u, a: [STRETCH, ts, low, 1] };
      }
      const src = env.still ? null : D.snap?.canvas;
      g.over();
      // 1) магма в щелях (под карточкой)
      for (const t of D.tiles) g.mat('tearLava', t.x, t.y, t.w, t.h, t.u);
      // 2) сама карточка, разошедшаяся у трещин
      if (src) for (const t of D.tiles) g.mat('tear', t.x, t.y, t.w, t.h, t.u, src);
      // 3) ямка и кусочки у точки удара
      if (D.pieces.length) drawChips(g, D, plan, T, env, K, F, ts, low, src);
      // 4) свет поверх: волоски трещин, светлый шов, отсвет у щелей
      g.add();
      for (const t of D.tiles) g.mat('tearLava', t.x, t.y, t.w, t.h, t.u2);
    },
  },
  riftFog: {
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const plan = riftPlan(it.o);
      const T = timeOf(plan, env);
      const aF = env.still ? stillFade(it) : smooth(T / 200) * (1 - smooth((T - plan.end) / RIFT_T.fogMs));
      if (aF <= 0.001) return;
      openAll(plan, T);
      /** @type {number[][]} */
      const s = [];
      /** @type {number[][]} */
      const s2 = [];
      for (const i of plan.fogIdx) {
        const q = plan.segs[i];
        s.push([q.ax, q.ay, q.bx, q.by]);
        s2.push([fogAt(plan, q.La, q.oa, T), fogAt(plan, q.Lb, q.ob, T), 0, 0]);
      }
      const back = env.still ? 0 : backOf(plan, T);
      // после зашивания оставшийся туман уходит вверх
      const rise = env.still ? 0 : Math.max(0, T - plan.back) * 0.03;
      const fb = plan.fogBox;
      // где плитка расколота до края, свет магмы выходит из-под неё на панель
      if (!env.still) {
        g.add();
        const K = it.o.K;
        for (const e of plan.exits) {
          const k = e.o > 0 ? openAt(plan, e.L, e.o, T).o / e.o : 0;
          if (k > 0.01) g.disc(e.x, e.y, 5 + e.o * 3, K.glow, 0.28 * k, 0);
        }
      }
      g.over();
      g.mat('tearFog', fb[0], fb[1] - rise, fb[2] - fb[0], fb[3] - fb[1] + rise, {
        a: [aF, env.still ? 0 : T / 1000, env.low ? 1 : 0, ((plan.at.x * 0.37 + plan.at.y * 0.11) % 40) + 3],
        b: [plan.at.x, plan.at.y, plan.rc * 1.1, 0.9 * (1 - back)],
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
