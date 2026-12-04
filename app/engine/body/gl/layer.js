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

import { LIGHT_MIN, MAX_SPOTS } from './kit.js';

/** @typedef {[number, number, number]} RGB */
/** @typedef {[number, number, number, number, number, number]} Mat */

/** Сколько детей тела вырезается из покрытия (больше — редкость, лишние не вырезаются). */
const MAX_KIDS = 16;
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
 */

/**
 * @typedef {object} Clip  обрезка покрытия по телу
 * @property {{x: number, y: number, w: number, h: number}} rect  тело в своих координатах
 * @property {number} r  скругление
 * @property {{inv: Mat, rect: {x: number, y: number, w: number, h: number}, r: number}[]} kids  дети: обратное положение, место, скругление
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
      cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false })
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
  /** @type {Map<string, {p: WebGLProgram, u: Record<string, WebGLUniformLocation|null>|null, fs: WebGLShader}>} */
  const progs = new Map();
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
  const UNIFORMS = ['uM', 'uRes', 'uClip', 'uBody', 'uBodyR', 'uKidN', 'uKidA', 'uKidB', 'uKidR', 'uFrame', 'uT', 'uA', 'uB', 'uC', 'uD', 'uK1', 'uK2', 'uK3', 'uS', 'uS2', 'uSN', 'uTex'];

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
    got = { p, u: null, fs };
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
    return /** @type {{p: WebGLProgram, u: Record<string, WebGLUniformLocation|null>}} */ (got);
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
   * Четырёхугольник мягкого мазка: углы p0..p3 (по кругу), uv углов.
   * @param {number[]} P  [x0,y0, x1,y1, x2,y2, x3,y3]
   * @param {number[]} UV [u0,v0, …]
   * @param {RGB} c @param {number} a @param {number} k @param {number} k1 @param {number} k2 @param {number} k3
   */
  function quad4(P, UV, c, a, k, k1, k2, k3) {
    room(6);
    for (const j of [0, 1, 2, 0, 2, 3]) vert(P[j * 2], P[j * 2 + 1], c, a, UV[j * 2], UV[j * 2 + 1], k, k1, k2, k3);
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
      /** @type {number[]} */
      const P = [];
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) P.push(x + u * ex * cs - v * ey * sn, y + u * ex * sn + v * ey * cs);
      quad4(P, [-1, -1, 1, -1, 1, 1, -1, 1], c, a, 1, cc, 0, 0);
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
      quad4([x - ext, y - ext, x + ext, y - ext, x + ext, y + ext, x - ext, y + ext], [-1, -1, 1, -1, 1, 1, -1, 1], c, a, 2, core, R / ext, hw / ext);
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
      for (const [i, s] of [[0, -1], [n - 1, 1]]) {
        const a0 = aN ? /** @type {number} */ (a) : /** @type {number[]} */ (a)[i];
        if (a0 <= 0.001) continue;
        const k = s < 0 ? 1 : n - 2;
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
        quad4([x + px, y + py, x + px + dx * h, y + py + dy * h, x - px + dx * h, y - py + dy * h, x - px, y - py], [0, 1, 1, 1, 1, -1, 0, -1], c, a0, 1, cc, 0, 0);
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
          const pi0 = [cx + (rim[i * 2] - cx) * t0, cy + (rim[i * 2 + 1] - cy) * t0];
          const pj0 = [cx + (rim[j * 2] - cx) * t0, cy + (rim[j * 2 + 1] - cy) * t0];
          const pi1 = [cx + (rim[i * 2] - cx) * t1, cy + (rim[i * 2 + 1] - cy) * t1];
          const pj1 = [cx + (rim[j * 2] - cx) * t1, cy + (rim[j * 2 + 1] - cy) * t1];
          room(6);
          vert(pi0[0], pi0[1], A0.c, A0.a, 0, 0, 0, 0, 0, 0);
          vert(pi1[0], pi1[1], A1.c, A1.a, 0, 0, 0, 0, 0, 0);
          vert(pj1[0], pj1[1], A1.c, A1.a, 0, 0, 0, 0, 0, 0);
          if (t0 > 0) {
            vert(pi0[0], pi0[1], A0.c, A0.a, 0, 0, 0, 0, 0, 0);
            vert(pj1[0], pj1[1], A1.c, A1.a, 0, 0, 0, 0, 0, 0);
            vert(pj0[0], pj0[1], A0.c, A0.a, 0, 0, 0, 0, 0, 0);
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
      quad4([x, y, x + w, y, x + w, y + h, x, y + h], [0, 0, 1, 0, 1, 1, 0, 1], tint, a, 0, amount, 0, 0);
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
      if (cur?.u !== u) for (const c of [u.k1, u.k2, u.k3]) if (c) light(c);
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
      for (const k of [u.k1, u.k2, u.k3]) if (k) light(k);
      if (!ready(name)) return;
      run(name, u);
      quad4(P, P, WHITE, 1, 0, 0, 0, 0);
      cur = null;
    },

    /**
     * Прямоугольник, каждую точку которого считает материал name (свой шейдер).
     * uv в шейдере — координаты точки в рисунке (как x, y здесь).
     * tex — картинка в uTex (снимок тела: материал настоящих кусков, define(…, true));
     * заливается в текстуру один раз, как у texPoly.
     * @param {string} name @param {number} x @param {number} y @param {number} w @param {number} h @param {Uniforms} u
     * @param {TexImageSource|null} [tex]
     */
    mat(name, x, y, w, h, u, tex = null) {
      if (w <= 0 || h <= 0) return;
      for (const k of [u.k1, u.k2, u.k3]) if (k) light(k);
      if (!ready(name)) return;
      if (tex) fixed.add(tex);
      run(name, u, tex);
      quad4([x, y, x + w, y, x + w, y + h, x, y + h], [x, y, x + w, y, x + w, y + h, x, y + h], WHITE, 1, 0, 0, 0, 0);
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

  /** Какой материал сейчас включён (между проходами одного кадра не включаем заново). @type {string|null} */
  let lastProg = null;

  /** Включить материал прохода и передать его числа. @param {Run} r */
  function setup(r) {
    const P = program(r.prog);
    if (lastProg !== r.prog) {
      G.useProgram(P.p);
      lastProg = r.prog;
    }
    const U = P.u;
    if (r.add) G.blendFunc(G.ONE, G.ONE);
    else G.blendFunc(G.ONE, G.ONE_MINUS_SRC_ALPHA);
    const M = r.M;
    G.uniformMatrix3fv(U.uM, false, [M[0], M[1], 0, M[2], M[3], 0, M[4], M[5], 1]);
    G.uniform2f(U.uRes, W, H);
    G.uniform4f(U.uFrame, W, H, frameR, 1 / dpr);
    const c = r.clip;
    G.uniform1i(U.uClip, c ? 1 : 0);
    if (c) {
      G.uniform4f(U.uBody, c.rect.x, c.rect.y, c.rect.w, c.rect.h);
      G.uniform1f(U.uBodyR, c.r);
      const n = Math.min(MAX_KIDS, c.kids.length);
      for (let i = 0; i < n; i++) {
        const k = c.kids[i];
        KA.set([k.inv[0], k.inv[1], k.inv[2], k.inv[3]], i * 4);
        KB.set([k.inv[4], k.inv[5], k.r, 0], i * 4);
        KR.set([k.rect.x, k.rect.y, k.rect.w, k.rect.h], i * 4);
      }
      G.uniform1i(U.uKidN, n);
      if (n) {
        G.uniform4fv(U.uKidA, KA);
        G.uniform4fv(U.uKidB, KB);
        G.uniform4fv(U.uKidR, KR);
      }
    } else G.uniform1i(U.uKidN, 0);
    const u = r.u;
    if (u) {
      G.uniform1f(U.uT, u.t ?? 0);
      for (const [key, loc] of /** @type {const} */ ([['a', 'uA'], ['b', 'uB'], ['c', 'uC'], ['d', 'uD']])) {
        const v = u[key] ?? [0, 0, 0, 0];
        G.uniform4f(U[loc], v[0] ?? 0, v[1] ?? 0, v[2] ?? 0, v[3] ?? 0);
      }
      for (const [key, loc] of /** @type {const} */ ([['k1', 'uK1'], ['k2', 'uK2'], ['k3', 'uK3']])) {
        const v = u[key] ?? [255, 255, 255];
        G.uniform3f(U[loc], v[0] / 255, v[1] / 255, v[2] / 255);
      }
      const s = u.s ?? [];
      const n = Math.min(MAX_SPOTS, s.length);
      SA.fill(0);
      SB.fill(0);
      for (let i = 0; i < n; i++) {
        SA.set([s[i][0] ?? 0, s[i][1] ?? 0, s[i][2] ?? 0, s[i][3] ?? 0], i * 4);
        const s2 = u.s2?.[i];
        if (s2) SB.set([s2[0] ?? 0, s2[1] ?? 0, s2[2] ?? 0, s2[3] ?? 0], i * 4);
      }
      G.uniform1i(U.uSN, n);
      G.uniform4fv(U.uS, SA);
      G.uniform4fv(U.uS2, SB);
    }
    if (r.tex) {
      texOf(r.tex);
      G.uniform1i(U.uTex, 0);
    }
  }

  /** Нарисовать всё, что набрано за кадр. */
  function end() {
    if (lost || G.isContextLost()) return;
    G.viewport(0, 0, cv.width, cv.height);
    G.clearColor(0, 0, 0, 0);
    G.clear(G.COLOR_BUFFER_BIT);
    if (meter.on) meterReset();
    if (!nv) return;
    frameNo++;
    G.bindVertexArray(vao);
    G.bindBuffer(G.ARRAY_BUFFER, vbo);
    G.bufferData(G.ARRAY_BUFFER, buf.subarray(0, nv * FV), G.STREAM_DRAW);
    G.enable(G.BLEND);
    lastProg = null;
    for (const r of runs) {
      if (!r.count) continue;
      if (hideReal && reals.has(r.prog)) continue;
      setup(r);
      G.drawArrays(G.TRIANGLES, r.first, r.count);
      if (meter.on) meterCount(r);
    }
    G.bindVertexArray(null);
  }

  // ───────────── измеритель (engine/body/PERF.md) ─────────────
  //
  // Выключен, пока его не попросят (стенд ?perf=1, tools/perf.js): в обычной
  // работе это одна проверка meter.on за кадр. Картинку не меняет никогда.

  /**
   * Счётчики прошлого кадра: вызовы рисования, вершины и сколько точек холста
   * закрашено (площадь треугольников в границах холста, до отбрасывания
   * прозрачного: столько раз считался шейдер) — всего, по материалам и по рисункам.
   * @type {{on: boolean, calls: number, verts: number, px: number, mats: Record<string, number>, tags: Record<string, number>}}
   */
  const meter = { on: false, calls: 0, verts: 0, px: 0, mats: {}, tags: {} };

  function meterReset() {
    meter.calls = 0;
    meter.verts = 0;
    meter.px = 0;
    meter.mats = {};
    meter.tags = {};
  }

  /** @param {Run} r */
  function meterCount(r) {
    const px = areaOf(r);
    meter.calls++;
    meter.verts += r.count;
    meter.px += px;
    meter.mats[r.prog] = (meter.mats[r.prog] ?? 0) + px;
    meter.tags[r.tag] = (meter.tags[r.tag] ?? 0) + px;
  }

  /** Сколько точек холста закрашивает проход (в границах холста). @param {Run} r */
  function areaOf(r) {
    const M = r.M;
    let sum = 0;
    for (let i = r.first, e = r.first + r.count; i + 2 < e; i += 3) {
      const a = i * FV;
      const b = a + FV;
      const c = b + FV;
      sum += triInside(
        M[0] * buf[a] + M[2] * buf[a + 1] + M[4],
        M[1] * buf[a] + M[3] * buf[a + 1] + M[5],
        M[0] * buf[b] + M[2] * buf[b + 1] + M[4],
        M[1] * buf[b] + M[3] * buf[b + 1] + M[5],
        M[0] * buf[c] + M[2] * buf[c + 1] + M[4],
        M[1] * buf[c] + M[3] * buf[c + 1] + M[5],
        W,
        H,
      );
    }
    return sum * dpr * dpr;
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
      G.clear(G.COLOR_BUFFER_BIT);
      lastProg = null;
      for (const r of live) {
        setup(r);
        G.drawArrays(G.TRIANGLES, r.first, r.count);
      }
    };
    all();
    const blank = timeOf(() => G.clear(G.COLOR_BUFFER_BIT), ms, 1, 64);
    const frame = timeOf(all, ms * 2, 1, 32);
    if (o.runs !== false) {
      const each = o.budget ? Math.max(1.5, Math.min(ms, o.budget / Math.max(1, live.length))) : ms;
      for (const r of live) {
        G.clear(G.COLOR_BUFFER_BIT);
        lastProg = null;
        setup(r);
        const draw = () => G.drawArrays(G.TRIANGLES, r.first, r.count);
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
    G.clear(G.COLOR_BUFFER_BIT);
    lastProg = null;
    setup(fill);
    const unit = Math.max(0, timeOf(() => G.drawArrays(G.TRIANGLES, first, 6), ms, 4, 256) - blank / 4);
    all();
    G.bindVertexArray(null);
    return { frame, blank, unit, runs: list };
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
    /** Дождаться, пока видеокарта нарисует всё отправленное (только для измерителя). */
    sync() {
      if (!lost && !G.isContextLost()) sync();
    },
    /** Что за видеокарта (для отчёта измерителя); браузер может не сказать. */
    get gpu() {
      const ext = G.getExtension('WEBGL_debug_renderer_info');
      return String((ext && G.getParameter(ext.UNMASKED_RENDERER_WEBGL)) || G.getParameter(G.RENDERER) || '');
    },
    /** Контекст потерян: дальше рисует 2D. */
    get lost() {
      return lost || G.isContextLost();
    },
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
