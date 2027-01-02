// @ts-check
// Живые кубики скинов: камень отвечает на то, что с ним делают (Алексей 2027-01-02: «чтобы оно на что-то реагировало»;
// выбрал чародею осколки, друиду корни и листья). Рисунок кубика скин называет в --die-mat: 2 осколки, 3 корни и листья.
//
// Осколки («Чародей», после взрыва):
//  • Причина: кубик вертят пальцем, бросают, он падает на лист.
//  • Носитель: камень разбит по граням, куски держит энергия изнутри. Светится она, а не камень.
//  • Материал: каждый кусок на своей пружине. Вращение разводит куски наружу, рывок и удар сбивают их с места,
//    энергия стягивает обратно. Цифра едет вместе со своим куском.
//  • Возврат: вращение кончилось, куски сошлись, в швах тихий ровный свет. Сами по себе не шевелятся.
//
// Корни и листья («Друид»):
//  • Носитель: замшелый речной камень, его держат корни по рёбрам; на корнях сидят листья.
//  • Материал: тонкие корешки и листья упругие, отстают от поворота и раскачиваются, когда кубик встал.
//  • Последствие: крутят быстро, и листья срывает по одному, дальше летит сам лист: быстро теряет разгон, качается,
//    планирует на лист героя. От удара о лист слетает горсть с того бока, которым ударились.
//  • Возврат: упавшие сохнут там, где легли, и рассыпаются; на корнях отрастают новые, когда кубик успокоился.
//
// Всё движение берётся из движения самого кубика (положение и поворот по кадрам), поэтому одинаково работает в руке,
// в полёте и при переносе. Успокоилось — step() отвечает false, и кадры останавливаются.

/** @typedef {import('./shapes.js').Shape} Shape */
/** @typedef {[number, number, number]} V3 */
/** Где кубик нарисован в этом кадре: поворот по строкам, середина, радиус. @typedef {{M: ArrayLike<number>, x: number, y: number, z: number, r: number}} Seen */
/** @typedef {{vao: WebGLVertexArrayObject, n: number, buf?: WebGLBuffer|null}} Mesh */
/** Лист на корне: место и направление на кубике, длина, оттенок. @typedef {{p: V3, d: V3, n: V3, L: number, hue: number}} Bud */
/** @typedef {{p: V3, v: V3, dir: V3, n: V3, w: V3, L: number, hue: number, dim: number, t: number, lie: number, ph: number, old: number}} Loose */
/**
 * @typedef {object} Life  что помнит один кубик
 * @property {Float64Array} P @property {V3} at @property {V3} v  прошлый кадр: поворот, место, скорость (радиусов в секунду)
 * @property {V3} w  вращение, рад/с
 * @property {{x: number, v: number}[]} sh  куски: на сколько отошли
 * @property {number} heat  вспышка от удара 0…1
 * @property {V3} fr @property {V3} frv @property {V3} fa @property {V3} fav  изгиб корешков и листьев
 * @property {{g: number, wait: number, stress: number, life: number}[]} lv  листья: вырос 0…1, ждёт, сколько натерпелся и сколько выдержит
 */

export const SHARDS = 2;
export const ROOTS = 3;
/** Кусков и листьев на одном кубике не больше (к34 из колоды карт: 34 грани). */
const PIECES = 34;
const LEAVES = 64;
/** Сколько сорванных листьев живёт сразу на всём листе. */
const LOOSE = 60;
/** Щель между кусками в покое, в радиусах. */
const SEAM = 0.034;

/** Сдвиг вершины; одна и та же функция в кадре и в карте тени, иначе тень не совпала бы с куском. */
export const ALIVE_MOVE = `
  uniform highp int uPart; uniform vec3 uShift[${PIECES}]; uniform vec3 uFlex; uniform vec3 uFlexA; uniform vec4 uGrow[${LEAVES / 4}];
  vec3 alive(vec3 p, vec2 uv, float e, vec4 base){
    if (uPart == 1) return p + uShift[int(uv.x + 0.5)];
    if (uPart == 2) return p + uShift[int(e + 0.5)];
    if (uPart == 5) return p + (cross(uFlex, p) + uFlexA) * uv.y;
    if (uPart == 6) { int i = int(base.w + 0.5); float g = uGrow[i / 4][i % 4]; return base.xyz + (p - base.xyz) * g + clamp(cross(uFlex, base.xyz) * 3.2 + uFlexA * 2.0, -0.9, 0.9) * uv.y * 0.25 * g; }
    return p;
  }`;

/** Краска: shards() для осколков, grove() для корней и листьев. Ждёт рядом ns, h31 и общие имена box3d.js. */
export const ALIVE_PAINT = `
  uniform highp int uPart; uniform float uHeat; uniform float uDim;
  const mat3 TW = mat3(0.36, 0.48, -0.8, -0.8, 0.6, 0.0, 0.48, 0.64, 0.6); // повёрнуто: плоская грань не совпадает с клетками шума
  vec3 shards(vec3 N, vec3 V, vec3 Hv, float d, float sh){
    vec3 Vo = normalize(transpose(uNM) * V); float l = d * mix(0.35, 1.0, sh), lum = dot(uBase, vec3(0.3, 0.6, 0.1));
    vec3 g = mix(uBase * mix(1.35, 1.0, smoothstep(0.30, 0.6, lum)), uSkB, uSk.x * 0.85), hot = vec3(1.0, 0.93, 1.0);
    if (uPart == 3) { // энергия под кусками: тёмная середина, яркие нити
      float a = ns(vO * 3.4 + 4.1) * 0.7 + ns(vO * 8.2 + 1.3) * 0.3, r = 1.0 - abs(2.0 * a - 1.0);
      return g * (0.87 + 0.60 * smoothstep(0.55, 0.95, r)) + hot * smoothstep(0.86, 0.985, r) * 0.76 * uDim + (0.12 + uHeat * 0.3) * uDim;
    }
    vec3 p = TW * vO; float E = vE, fw = fwidth(E) + 1e-4;
    float n = ns(p * 5.0 + 2.3) * 0.6 + ns(p * 13.0 + 7.1) * 0.4;
    if (uPart == 1 && vUv.y > 0.001) { // бок куска: сверху камень, в глубине залит светом
      float k = vUv.y + (ns(p * 9.0) - 0.5) * 0.22;
      return mix(vec3(0.17, 0.18, 0.30) * (0.45 + 0.8 * l + 0.5 * n) * uDim, g * 0.95, max(smoothstep(0.02, 0.50, k), uSk.x * 0.8)) + hot * smoothstep(0.35, 0.95, k) * 0.55 * uDim;
    }
    // сколы: широкая фаска неровной ширины, у каждой своя светлота
    float w = 0.050 + 0.055 * ns(p * 7.0 + 4.0), bev = 1.0 - smoothstep(w - fw, w + fw, E);
    vec3 col = mix(vec3(0.125, 0.142, 0.225), vec3(0.195, 0.218, 0.325), n) * (0.50 + 0.95 * l);
    col = mix(col, vec3(0.21, 0.235, 0.34) * (0.30 + 0.95 * l) * (0.66 + 0.55 * ns(p * 9.0)), bev);
    col += vec3(0.72, 0.77, 1.0) * (1.0 - smoothstep(0.0, 0.012 + fw, E)) * (0.16 + 0.32 * l);
    // двадцатка: золотеет сам камень, на нём тёмная цифра видна и без сияния
    col = mix(col, uBase * (0.42 + 0.62 * l) * (0.72 + 0.5 * n), smoothstep(0.5, 0.65, lum) * 0.82);
    // трещины в глубине куска: от рёбер к середине гаснут, под цифрой камень целый
    vec3 q = p - (TW * Vo) * 0.10; float a = ns(q * 1.55 + 11.3) * 0.78 + ns(q * 5.1 + 3.9) * 0.22, r = abs(2.0 * a - 1.0), cw = fwidth(r) + 1e-4;
    float near = 1.0 - smoothstep(0.08, 0.24, E), c = (1.0 - smoothstep(0.010, 0.010 + cw * 1.3, r)) * near, halo = pow(1.0 - smoothstep(0.0, 0.15, r), 2.0) * near;
    col = col * uDim + g * halo * 0.22 + (g * 0.45 + 0.06 * uDim) * c;
    col += g * pow(1.0 - smoothstep(0.0, 0.11, E), 2.0) * (0.42 + 0.9 * uHeat);
    return col + vec3(0.85, 0.88, 1.0) * pow(max(dot(N, Hv), 0.0), 34.0) * 0.16 * sh * (0.4 + n) * uDim;
  }
  vec3 grove(vec3 N, vec3 V, vec3 Hv, float d, float sh){
    float l = d * mix(0.4, 1.0, sh), lum = dot(uBase, vec3(0.3, 0.6, 0.1)); vec3 p = TW * vO, warm = vec3(1.0, 0.95, 0.84);
    if (uPart == 4 || uPart == 6) { // лист: две половинки, жилка; сухой буреет
      vec3 n2 = dot(N, V) < 0.0 ? -N : N; float dd = max(dot(n2, uLight), 0.0), old = fract(vE), h = mod(floor(vE), 8.0) / 8.0, dim = uPart == 4 ? floor(vE / 8.0) / 7.0 : uDim;
      vec3 c = mix(mix(vec3(0.16, 0.42, 0.15), vec3(0.42, 0.62, 0.18), h), mix(vec3(0.50, 0.30, 0.10), vec3(0.34, 0.20, 0.09), h), smoothstep(0.1, 0.9, old));
      float rib = 1.0 - smoothstep(0.02, 0.10, abs(vUv.x)), vein = smoothstep(0.80, 0.98, abs(sin((vUv.y * 9.0 - abs(vUv.x) * 4.0) * 1.57)));
      c = mix(c, c * 1.5 + 0.06, rib * 0.7 + vein * 0.22) * (0.80 + 0.35 * abs(vUv.x));
      if (uPart == 6) c = mix(c, uSkA * 0.8 + uSkB * uSk.y * (0.12 + 0.6 * rib), uSk.x * 0.8); // стихия заклинания захватывает и листья
      return (c * (0.42 + 0.95 * dd * mix(0.5, 1.0, sh)) + warm * pow(max(dot(n2, Hv), 0.0), 30.0) * 0.18) * dim;
    }
    if (uPart == 5) { // корень: кора волокнами вдоль
      float a = ns(vec3(vUv.x * 5.0, vE * 3.0, 1.7)) * 0.6 + ns(vec3(vUv.x * 16.0, vE * 7.0, 5.1)) * 0.4;
      vec3 c = mix(vec3(0.20, 0.145, 0.095), vec3(0.68, 0.58, 0.43), a * 0.9 + 0.12);
      c = mix(c, vec3(0.22, 0.36, 0.13), smoothstep(0.56, 0.80, ns(p * 3.4 + 2.0)) * 0.65);
      return (c * (0.30 + 0.95 * l) + warm * pow(max(dot(N, Hv), 0.0), 22.0) * 0.14 * sh) * uDim;
    }
    // речной камень, от рёбер зарастает мхом; двадцатка и единица красят сам камень
    float n = ns(p * 4.2 + 2.3) * 0.6 + ns(p * 11.0 + 7.1) * 0.4, won = smoothstep(0.5, 0.65, lum), lost = smoothstep(0.1, 0.3, uBase.r - uBase.g) * (1.0 - won);
    vec3 col = mix(vec3(0.085, 0.135, 0.115), vec3(0.19, 0.27, 0.215), n) * (0.50 + 0.95 * l);
    col = mix(col, uBase * (0.42 + 0.62 * l) * (0.62 + 0.6 * n), max(won, lost) * 0.9);
    float moss = smoothstep(0.16, 0.03, vE + (ns(p * 8.0) - 0.5) * 0.14);
    col = mix(col, mix(vec3(0.10, 0.22, 0.07), vec3(0.34, 0.50, 0.16), ns(p * 24.0)) * (0.40 + 0.85 * l), moss * mix(0.85, 0.45, max(won, lost)));
    return (col + warm * pow(max(dot(N, Hv), 0.0), 30.0) * 0.10 * sh) * uDim;
  }`;

/** Имена, которыми кубик говорит с видеокартой: для сдвига и для краски. */
export const MOVE_NAMES = ['uPart', 'uShift', 'uFlex', 'uFlexA', 'uGrow'];
export const PAINT_NAMES = ['uHeat', 'uDim'];

// ───────────── счёт ─────────────
/** @param {number} v @param {number} a @param {number} b */
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/** @param {ArrayLike<number>} a @param {ArrayLike<number>} b @returns {V3} */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
/** @param {ArrayLike<number>} a @param {ArrayLike<number>} b @returns {V3} */
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** @param {ArrayLike<number>} a */
const len = (a) => Math.hypot(a[0], a[1], a[2]);
/** @param {ArrayLike<number>} a @returns {V3} */
const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
/** Кубик → мир. @param {ArrayLike<number>} M @param {ArrayLike<number>} v @returns {V3} */
const toWorld = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
/** Мир → кубик. @param {ArrayLike<number>} M @param {ArrayLike<number>} v @returns {V3} */
const toBody = (M, v) => [M[0] * v[0] + M[3] * v[1] + M[6] * v[2], M[1] * v[0] + M[4] * v[1] + M[7] * v[2], M[2] * v[0] + M[5] * v[1] + M[8] * v[2]];
/** Повернуть v вокруг w на |w|·dt. @param {V3} v @param {V3} w @param {number} dt @returns {V3} */
function spun(v, w, dt) {
  const a = len(w) * dt;
  if (a < 1e-6) return v;
  const u = norm(w), c = Math.cos(a), s = Math.sin(a), x = cross(u, v), k = (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) * (1 - c);
  return norm([v[0] * c + x[0] * s + u[0] * k, v[1] * c + x[1] * s + u[1] * k, v[2] * c + x[2] * s + u[2] * k]);
}

/** Лист вдоль жилки: место и полуширина. */
const LEAF = [[0, 0], [0.16, 0.19], [0.4, 0.29], [0.68, 0.2], [1, 0]];
const LEAF_V = 48;
/**
 * Вершины одного листа: две половинки, сложенные по жилке. @param {(...v: number[]) => void} put
 * @param {V3} p @param {V3} dir @param {V3} n @param {number} L @param {number} tag оттенок и сухость @param {number} old
 */
function leaf(put, p, dir, n, L, tag, old) {
  const sd = norm(cross(dir, n)), up = cross(sd, dir), fold = 0.35 + 0.5 * old, sag = 0.22 * (1 + old);
  /** @param {number} t @param {number} w @returns {V3} */
  const at = (t, w) => { const h = Math.abs(w) * fold - t * t * sag; return [p[0] + (dir[0] * t + sd[0] * w + up[0] * h) * L, p[1] + (dir[1] * t + sd[1] * w + up[1] * h) * L, p[2] + (dir[2] * t + sd[2] * w + up[2] * h) * L]; };
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
    const [a, wa] = LEAF[i], [b, wb] = LEAF[i + 1], q = [at(a, 0), at(b, 0), at(b, wb * s), at(a, wa * s)];
    const nn = norm(cross(sub(q[1], q[0]), sub(wb ? q[2] : q[3], q[0]))), uv = [[0, a], [0, b], [(s * wb) / 0.29, b], [(s * wa) / 0.29, a]];
    for (const k of [0, 1, 2, 0, 2, 3]) put(q[k][0], q[k][1], q[k][2], nn[0], nn[1], nn[2], uv[k][0], uv[k][1], tag);
  }
}

// ───────────── сетки ─────────────
/** Куски граней с боками и светящаяся середина под ними. @param {Shape} s */
function cutShards(s) {
  /** @type {number[]} */ const b = [];
  /** @type {number[]} */ const c0 = [];
  /** @param {number[]} o @param {ArrayLike<number>} p @param {ArrayLike<number>} n @param {number} u @param {number} v @param {number} e */
  const put = (o, p, n, u, v, e) => o.push(p[0], p[1], p[2], n[0], n[1], n[2], u, v, e);
  const DEEP = 0.74, CORE = 0.8;
  s.faces.forEach((f, fi) => {
    for (let i = 0; i < f.vi.length; i++) {
      const p = s.v[f.vi[i]], q = s.v[f.vi[(i + 1) % f.vi.length]], c = f.c;
      put(b, c, f.n, fi, 0, len(cross(sub(q, p), sub(c, p))) / len(sub(q, p)));
      put(b, p, f.n, fi, 0, 0);
      put(b, q, f.n, fi, 0, 0);
      const P = p.map((v) => v * DEEP), Q = q.map((v) => v * DEEP);
      let n = norm(cross(sub(q, p), sub(P, p)));
      if (n[0] * (p[0] - c[0]) + n[1] * (p[1] - c[1]) + n[2] * (p[2] - c[2]) < 0) n = [-n[0], -n[1], -n[2]];
      for (const [v, k] of /** @type {[number[], number][]} */ ([[p, 0.002], [P, 1], [Q, 1], [p, 0.002], [Q, 1], [q, 0.002]])) put(b, v, n, fi, k, 0);
      for (const v of [c, p, q]) put(c0, v.map((x) => x * CORE), f.n, 0, 0, 1);
    }
  });
  return { b, c0 };
}

/** Корни по рёбрам, тонкие корешки от углов на грани и места листьев. @param {Shape} s */
function growRoots(s) {
  let z = 11;
  const rn = () => (z = (z * 16807) % 2147483647) / 2147483647;
  /** @type {number[]} */ const b = [];
  /** @type {Bud[]} */ const buds = [];
  /** @type {Map<string, {a: number, c: number, n: number[]}>} */ const edges = new Map();
  /** @param {V3[]} pts @param {(t: number) => number} rad @param {(t: number) => number} flex @param {V3} nr @param {number} sides */
  const tube = (pts, rad, flex, nr, sides) => {
    const L = pts.length, rings = pts.map((p, i) => {
      const a = norm(cross(norm(sub(pts[Math.min(L - 1, i + 1)], pts[Math.max(0, i - 1)])), nr)), c = cross(a, norm(sub(pts[Math.min(L - 1, i + 1)], pts[Math.max(0, i - 1)]))), R = rad(i / (L - 1));
      return Array.from({ length: sides + 1 }, (_, k) => { const g = (k / sides) * Math.PI * 2, n = [0, 1, 2].map((j) => a[j] * Math.cos(g) + c[j] * Math.sin(g)); return [p[0] + n[0] * R, p[1] + n[1] * R, p[2] + n[2] * R, n[0], n[1], n[2], k / sides]; });
    });
    for (let i = 0; i < L - 1; i++) for (let k = 0; k < sides; k++) {
      const A = rings[i][k], B = rings[i][k + 1], C = rings[i + 1][k + 1], D = rings[i + 1][k], u = i / (L - 1), v = (i + 1) / (L - 1);
      for (const [q, t] of /** @type {[number[], number][]} */ ([[A, u], [B, u], [C, v], [A, u], [C, v], [D, v]])) b.push(q[0], q[1], q[2], q[3], q[4], q[5], t * 1.3 + L, flex(t), q[6]);
    }
  };
  for (const f of s.faces) f.vi.forEach((a, i) => {
    const c = f.vi[(i + 1) % f.vi.length], key = Math.min(a, c) + '_' + Math.max(a, c);
    let e = edges.get(key);
    if (!e) edges.set(key, (e = { a, c, n: [0, 0, 0] }));
    for (let j = 0; j < 3; j++) e.n[j] += f.n[j];
  });
  const per = edges.size > LEAVES / 2 ? 1 : 2;
  for (const e of edges.values()) {
    const A = s.v[e.a], B = s.v[e.c], n = norm(e.n), sd = norm(cross(sub(B, A), n)), l = len(sub(B, A)), ph = rn() * 6.3;
    const am = (0.022 + 0.022 * rn()) * Math.min(1.3, l), R = 0.034 + 0.018 * rn();
    /** @param {number} amp @param {number} p0 @param {number} lift @param {number} turns @returns {V3[]} */
    const line = (amp, p0, lift, turns) => Array.from({ length: 12 }, (_, i) => {
      const t = i / 11, s1 = Math.sin(t * turns + p0) * amp * (0.35 + 0.65 * Math.sin(Math.PI * t)), s2 = Math.cos(t * turns + p0) * lift - 0.012;
      return /** @type {V3} */ ([0, 1, 2].map((j) => A[j] + (B[j] - A[j]) * t + sd[j] * s1 + n[j] * s2));
    });
    tube(line(am, ph, 0.008, 5.2), (t) => R * (1.25 - 0.5 * Math.sin(Math.PI * t)) * (1 + 0.14 * Math.sin(t * 17 + ph)), () => 0, n, 6);
    // местами второй корень обвивает первый
    if (rn() < 0.6) tube(line(R * 1.25, ph + 2, R * 0.95, 8.5), (t) => R * 0.52 * (1.1 - 0.3 * t), (t) => 0.1 * Math.sin(Math.PI * t), n, 5);
    for (let q = 0; q < per && buds.length < LEAVES; q++) {
      const t = 0.2 + 0.6 * rn(), sg = rn() < 0.5 ? -1 : 1, a = 0.55 + 0.5 * rn(), c = 0.55 + 0.4 * rn(), k = ((rn() - 0.5) * 1.3) / l;
      buds.push({ p: /** @type {V3} */ ([0, 1, 2].map((j) => A[j] + (B[j] - A[j]) * t + n[j] * R * 0.8)), d: norm([0, 1, 2].map((j) => sd[j] * sg * a + n[j] * c + (B[j] - A[j]) * k)), n, L: 0.2 + 0.11 * rn(), hue: Math.floor(rn() * 8) });
    }
  }
  for (const f of s.faces) for (const vi of f.vi) {
    if (rn() < 0.42) continue;
    const A = s.v[vi], inn = sub(f.c, A), u = norm(inn), sd = norm(cross(u, f.n)), bend = (rn() - 0.5) * 0.9, go = Math.min(0.36, len(inn) * 0.48) * (0.7 + 0.4 * rn());
    const pts = Array.from({ length: 8 }, (_, i) => { const t = i / 7; return /** @type {V3} */ ([0, 1, 2].map((j) => A[j] + u[j] * go * t + sd[j] * (bend * t * t * 0.34 + Math.sin(t * 7 + bend * 9) * 0.012) + f.n[j] * (0.004 + 0.035 * t * t * t))); });
    tube(pts, (t) => 0.026 * (1 - t) ** 0.8 + 0.003, (t) => t * t, /** @type {V3} */ (f.n), 5);
  }
  return { b, buds };
}

/**
 * @param {WebGL2RenderingContext} gl
 * @param {(data: number[]) => Mesh} mesh  сетка box3d.js: место, нормаль, два числа, край
 * @param {() => number} rand
 */
export function createAlive(gl, mesh, rand) {
  /** @type {Map<string, {body: Mesh, core: Mesh}>} */ const cut = new Map();
  /** @type {Map<string, {body: Mesh, buds: Bud[], leaves: Mesh}>} */ const grown = new Map();
  /** @type {WeakMap<object, Life>} */ const lives = new WeakMap();
  /** @type {Loose[]} */ let loose = [];
  const fly = new Float32Array(LOOSE * LEAF_V * 9);
  /** @type {Mesh|null} */ let flyMesh = null;
  /** @type {number[]|null} */ let box = null;
  const shift = new Float32Array(PIECES * 3), grow = new Float32Array(LEAVES);

  /** @param {Shape} s */
  const shardsFor = (s) => { let m = cut.get(s.id); if (!m) { const c = cutShards(s); cut.set(s.id, (m = { body: mesh(c.b), core: mesh(c.c0) })); } return m; };
  /** @param {Shape} s */
  const rootsFor = (s) => {
    let m = grown.get(s.id);
    if (m) return m;
    const g = growRoots(s);
    /** @type {number[]} */ const o = [];
    /** @type {number[]} */ const base = [];
    g.buds.forEach((l, i) => { leaf((...v) => { o.push(...v); base.push(l.p[0], l.p[1], l.p[2], i); }, l.p, l.d, l.n, l.L, l.hue + 0.03, 0); });
    const leaves = mesh(o);
    // откуда растёт каждый лист и его номер: по ним он гнётся и отрастает
    gl.bindVertexArray(leaves.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(base), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(4);
    gl.vertexAttribPointer(4, 4, gl.FLOAT, false, 16, 0);
    gl.bindVertexArray(null);
    grown.set(s.id, (m = { body: mesh(g.b), buds: g.buds, leaves }));
    return m;
  };

  /** @param {{shape: Shape}} d @param {Seen} at @param {number} mat @returns {Life} */
  function lifeOf(d, at, mat) {
    let e = lives.get(d);
    if (!e) lives.set(d, (e = { P: Float64Array.from(at.M), at: [at.x, at.y, at.z], v: [0, 0, 0], w: [0, 0, 0], sh: d.shape.faces.map(() => ({ x: SEAM, v: 0 })), heat: 0, fr: [0, 0, 0], frv: [0, 0, 0], fa: [0, 0, 0], fav: [0, 0, 0], lv: [] }));
    // сколько поворота выдержит лист, у каждого своё: срывает по одному
    if (mat === ROOTS && !e.lv.length) e.lv = rootsFor(d.shape).buds.map((_, i) => ({ g: 1, wait: 0, stress: 0, life: 0.5 + 2.6 * ((i * 0.618) % 1) }));
    return e;
  }

  /** Лист сорвало: дальше летит сам. @param {{shape: Shape}} d @param {Life} e @param {number} i @param {Seen} at @param {number} dim */
  function shed(d, e, i, at, dim) {
    const b = rootsFor(d.shape).buds[i], l = e.lv[i], arm = toWorld(at.M, b.p), sp = cross(e.w, arm);
    loose.push({
      p: [at.x + arm[0] * at.r, at.y + arm[1] * at.r, at.z + arm[2] * at.r],
      v: /** @type {V3} */ ([0, 1, 2].map((j) => (e.v[j] * 0.5 + clamp(sp[j] * 0.55, -12, 12)) * at.r + arm[j] * 50 + (rand() - 0.5) * 50)),
      dir: toWorld(at.M, b.d), n: toWorld(at.M, b.n), w: [(rand() - 0.5) * 9, (rand() - 0.5) * 9, (rand() - 0.5) * 9],
      L: b.L * at.r * l.g, hue: b.hue, dim, t: 0, lie: 0, ph: rand() * 6.3, old: 0,
    });
    if (loose.length > LOOSE) loose.shift();
    l.g = 0;
    l.wait = 0.9 + 2.2 * rand();
    l.stress = 0;
  }

  return {
    /**
     * Кубик прожил кадр: поворот, скорость и рывок берутся из того, как он сдвинулся.
     * @param {{shape: Shape}} d @param {Seen} at @param {number} mat @param {number} dt @param {number} dim
     * @returns {boolean} ещё не успокоился
     */
    step(d, at, mat, dt, dim) {
      if (dt <= 0) return false;
      const e = lifeOf(d, at, mat), M = at.M, P = e.P;
      /** @param {number} i @param {number} j */
      const R = (i, j) => M[i * 3] * P[j * 3] + M[i * 3 + 1] * P[j * 3 + 1] + M[i * 3 + 2] * P[j * 3 + 2];
      const a = Math.acos(clamp((R(0, 0) + R(1, 1) + R(2, 2) - 1) / 2, -1, 1)), k = a > 1e-5 ? a / (2 * Math.sin(a) * dt) : 0;
      const v = /** @type {V3} */ ([(at.x - e.at[0]) / at.r / dt, (at.y - e.at[1]) / at.r / dt, (at.z - e.at[2]) / at.r / dt]);
      // подписи сменились посреди полёта или кубик переставили: это не поворот и не рывок
      const jump = a > 2.4 || a / dt > 70 || len(v) > 90;
      const acc = jump ? [0, 0, 0] : [0, 1, 2].map((i) => clamp((v[i] - e.v[i]) / dt, -160, 160));
      if (!jump) {
        const f = 1 - Math.exp(-dt * 30), w = [(R(2, 1) - R(1, 2)) * k, (R(0, 2) - R(2, 0)) * k, (R(1, 0) - R(0, 1)) * k];
        for (let i = 0; i < 3; i++) e.w[i] += (w[i] - e.w[i]) * f;
        e.v = v;
      }
      e.P.set(M);
      e.at = [at.x, at.y, at.z];
      const om = len(e.w), ab = toBody(M, acc);
      let moving = om > 0.03;
      if (mat === SHARDS) {
        const open = SEAM + Math.min(0.17, om * 0.016), N = d.shape.faces;
        let far = 0;
        for (let left = dt; left > 1e-6; left -= 1 / 120) {
          const h = Math.min(left, 1 / 120);
          e.sh.forEach((o, i) => {
            const n = N[i].n, to = open * (0.7 + 0.6 * ((i * 0.618) % 1));
            o.v += ((to - o.x) * 260 - o.v * 13 - (n[0] * ab[0] + n[1] * ab[1] + n[2] * ab[2]) * 0.1) * h;
            o.x = clamp(o.x + o.v * h, 0.004, 0.24);
            far = Math.max(far, Math.abs(o.v));
          });
        }
        e.heat *= Math.exp(-dt * 2.2);
        return moving || far > 0.004 || e.heat > 0.004;
      }
      const wb = toBody(M, e.w);
      let sway = 0;
      for (let left = dt; left > 1e-6; left -= 1 / 120) {
        const h = Math.min(left, 1 / 120);
        for (let i = 0; i < 3; i++) {
          e.frv[i] += ((-clamp(wb[i], -14, 14) * 0.03 - e.fr[i]) * 420 - e.frv[i] * 9) * h;
          e.fr[i] += e.frv[i] * h;
          e.fav[i] += (-e.fa[i] * 420 - e.fav[i] * 9 - ab[i] * 0.16) * h;
          e.fa[i] = clamp(e.fa[i] + e.fav[i] * h, -0.12, 0.12);
          sway = Math.abs(e.frv[i]) + Math.abs(e.fav[i]) + Math.abs(e.fr[i]) > 0.003 ? 1 : sway;
        }
      }
      e.lv.forEach((l, i) => {
        if (l.g >= 1) {
          if (om > 2.6 && (l.stress += (om - 2.6) * dt * 0.24) > l.life) shed(d, e, i, at, dim);
        } else {
          moving = true;
          if (l.wait > 0) { if (om < 2.5) l.wait -= dt; } else l.g = Math.min(1, l.g + dt / 1.5);
        }
      });
      return moving || sway > 0;
    },

    /** Кубик ударился о лист самым нижним углом. @param {{shape: Shape}} d @param {Seen} at @param {number} mat @param {number} k сила 0…1 @param {number} dim */
    hit(d, at, mat, k, dim) {
      const e = lifeOf(d, at, mat);
      e.heat = Math.max(e.heat, k);
      if (mat !== ROOTS) return;
      const low = toBody(at.M, [0, 0, -1]), buds = rootsFor(d.shape).buds;
      /** @param {number} i */
      const under = (i) => buds[i].p[0] * low[0] + buds[i].p[1] * low[1] + buds[i].p[2] * low[2];
      e.lv.map((_, i) => i).filter((i) => e.lv[i].g >= 1).sort((p, q) => under(q) - under(p)).slice(0, Math.round(1 + 7 * k)).forEach((i) => shed(d, e, i, at, dim));
    },

    /** Сорванные листья: летят, ложатся, сохнут. @param {number} dt @returns {boolean} есть ещё живые */
    stepLoose(dt) {
      loose = loose.filter((q) => {
        q.t += dt;
        if (q.p[2] > 1.5 && !q.lie) {
          // лёгкий: быстро теряет разгон, качается с боку на бок и планирует
          const dr = Math.exp(-3.4 * dt), sw = Math.sin(q.t * 5.2 + q.ph) * 260;
          q.v[0] = q.v[0] * dr + sw * Math.cos(q.ph) * dt;
          q.v[1] = q.v[1] * dr + (170 + sw * Math.sin(q.ph)) * dt;
          q.v[2] = q.v[2] * dr - 420 * dt;
          for (let j = 0; j < 3; j++) q.p[j] += q.v[j] * dt;
          q.dir = spun(q.dir, q.w, dt);
          q.n = spun(q.n, q.w, dt);
          for (let j = 0; j < 3; j++) q.w[j] *= Math.exp(-0.8 * dt);
          return true;
        }
        q.p[2] = 1.5;
        q.lie += dt;
        const k = 1 - Math.exp(-dt * 9);
        q.n = norm([q.n[0] * (1 - k), q.n[1] * (1 - k), q.n[2] + ((q.n[2] < 0 ? -1 : 1) - q.n[2]) * k]);
        q.dir = norm([q.dir[0], q.dir[1] + 1e-3, q.dir[2] * (1 - k)]);
        q.old = clamp((q.lie - 0.5) / 1.6, 0, 0.99);
        return q.lie < 2.9;
      });
      return loose.length > 0;
    },

    /** Сетка летящих листьев на этот кадр. */
    gather() {
      box = null;
      if (!loose.length) return;
      let o = 0, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const q of loose) {
        const L = q.L * (q.lie > 2.1 ? Math.max(0, 1 - (q.lie - 2.1) / 0.8) : 1);
        leaf((a, b, c, d, e, f, g, h, i) => { fly[o++] = a; fly[o++] = b; fly[o++] = c; fly[o++] = d; fly[o++] = e; fly[o++] = f; fly[o++] = g; fly[o++] = h; fly[o++] = i; }, q.p, q.dir, q.n, L, Math.round(q.dim * 7) * 8 + q.hue + 0.03 + q.old * 0.94, q.old);
        x0 = Math.min(x0, q.p[0] - L); x1 = Math.max(x1, q.p[0] + L);
        y0 = Math.min(y0, q.p[1] - L); y1 = Math.max(y1, q.p[1] + L);
      }
      box = [x0, y0, x1, y1];
      if (!flyMesh) flyMesh = mesh(Array.from(fly));
      gl.bindBuffer(gl.ARRAY_BUFFER, flyMesh.buf ?? null);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, fly, 0, o);
      flyMesh.n = o / 9;
    },
    /** Где летят листья (мир, px): там тоже нужна тень. */
    get box() { return box; },

    /**
     * Нарисовать тело кубика: одинаково в кадре и в карте тени. Поворот и место уже отданы.
     * @param {{shape: Shape}} d @param {Seen} at @param {number} mat @param {Record<string, WebGLUniformLocation|null>} U
     * @param {Mesh} plain  цельный кубик @param {(m: Mesh) => void} put @param {number} [dim]
     */
    body(d, at, mat, U, plain, put, dim = 1) {
      const e = lifeOf(d, at, mat);
      gl.uniform1f(U.uHeat ?? null, e.heat);
      gl.uniform1f(U.uDim ?? null, dim);
      /** @param {number} p @param {Mesh} m */
      const part = (p, m) => { gl.uniform1i(U.uPart, p); put(m); };
      if (mat === SHARDS) {
        this.spread(d, U);
        const m = shardsFor(d.shape);
        part(3, m.core);
        part(1, m.body);
      } else {
        const m = rootsFor(d.shape);
        gl.uniform3fv(U.uFlex, e.fr);
        gl.uniform3fv(U.uFlexA, e.fa);
        e.lv.forEach((l, i) => { grow[i] = l.g; });
        gl.uniform4fv(U.uGrow, grow);
        part(0, plain);
        part(5, m.body);
        part(6, m.leaves);
      }
      gl.uniform1i(U.uPart, 0);
    },
    /** Куда отошли куски: цифры едут вместе с ними. @param {{shape: Shape}} d @param {Record<string, WebGLUniformLocation|null>} U */
    spread(d, U) {
      const e = lives.get(d);
      if (!e) return;
      e.sh.slice(0, PIECES).forEach((o, i) => { const n = d.shape.faces[i].n; shift[i * 3] = n[0] * o.x; shift[i * 3 + 1] = n[1] * o.x; shift[i * 3 + 2] = n[2] * o.x; });
      gl.uniform3fv(U.uShift, shift);
    },
    /** Летящие листья (место уже в мире). @param {Record<string, WebGLUniformLocation|null>} U @param {(m: Mesh) => void} put */
    leaves(U, put) {
      if (!box || !flyMesh) return;
      gl.uniform1i(U.uPart, 4);
      put(flyMesh);
      gl.uniform1i(U.uPart, 0);
    },
    /** Собрать сетку вида заранее, до первого броска. @param {Shape} s @param {number} mat */
    ready(s, mat) { if (mat === SHARDS) shardsFor(s); else if (mat === ROOTS) rootsFor(s); },
    /** Лист пуст: летящих листьев больше нет. */
    clear() { loose = []; box = null; },
    /** Видеокарта всё забыла: сетки соберутся заново. */
    lost() { cut.clear(); grown.clear(); flyMesh = null; },
  };
}
