// @ts-check
// Дробящий в WebGL (этап W2, планка Path of Exile 2). Ощущение то же, что в B3:
// тяжёлый тупой удар, панель проседает, волна идёт широко, светлая пыль.
//
// Слои:
//   пыль на теле (dust) — в точке удара короткая вспышка сжатия и тонкое
//     кольцо вмятины; облако пыли с клубящимся краем (шум) расползается и
//     оседает вниз; крупинки падают и чуть подпрыгивают; по нижнему краю
//     тела ложится светлая полоска осевшей пыли;
//   волна по столу (quakeRing) — два неровных кольца пыли (толщина и яркость
//     меняются по кругу), на фронте взлетают крупинки, внутри лёгкая
//     светлая муть;
//   клубы (dustPuff) — пыль низко над столом клубами с рваным краем;
//   раскол (crackPlate на теле) — по пожеланию Алексея (видео «crash
//     simulation»): от точки удара поверхность колется на клинья, трещины
//     бегут лучами и кольцами, куски ловят свет по-разному, середина светло
//     вдавлена; потом трещины растворяются на месте, кусочками. Только
//     светлое: ни ямы, ни тёмных щелей — трещина светится;
//   куски карточки (chips) — просьба Алексея: из места удара выламываются
//     НАСТОЯЩИЕ куски карточки (снимок тела, общая основа snap.js и
//     shatter.js): свой фон, рамка, надписи. Кусок взлетает, кувыркается
//     (то лицом, то светлой изнанкой-сколом), падает на стол, подскакивает и
//     ложится; на месте ушедших кусков открывается основание — разбитый
//     светлый материал, на котором держалась карточка (непрозрачный, с
//     рельефом и крошкой), по краю воронки светлый скол; потом карточка
//     срастается обратно от края к середине, по шву бежит светлая кромка;
//   осколки (rubble) — светлые пластинки вылетают из точки, кувыркаются
//     (грань то ловит свет, то гаснет), падают на стол, подскакивают и
//     ложатся плашмя; мелкая крошка; на месте падения — пыльный хлопок.
// Пыль — обычное наложение (не свет), вспышка, трещины и осколки — сложение.

import { TAU, MAX_SPOTS, clamp01, ease, smooth, noise1, mix } from './kit.js';
import { circlePts } from './shape.js';
import { cut, seedsAround } from './shatter.js';

/** @typedef {import('./layer.js').Pen} Pen */
/** @typedef {import('../overlay.js').Item} Item */
/** @typedef {import('../overlay.js').Env} Env */
/** @typedef {[number, number, number]} RGB */

/** Свет, к которому светлеет грань куска, повёрнутая к свету. @type {[number, number, number]} */
/** Когда дыра начинает зарастать и сколько зарастает, мс от удара. */
const BED_GROW_AT = 600;
const BED_GROW_MS = 1300;

/** @type {[number, number, number]} */
const WHITE_SOFT = [255, 250, 240];

export const BLUNT_MATS = {
  dustCloud: `
// uA = (прозрачность, время с, зерно, слабый); uB = (cx, cy, R, оседание px)
vec4 shade(){
  vec2 d = vUV - uB.xy;
  d.y -= uB.w;
  float R = max(uB.z, 1.0);
  float L = length(d * vec2(1.0, 1.3)) / R;
  if (L > 1.5) return vec4(0.0);
  bool low = uA.w > 0.5;
  float n = low ? 0.5 : fbm3(vUV * 0.085 + vec2(uA.z, uA.z * 0.6 - uA.y * 0.4));
  float m = smoothstep(1.05, 0.1, L + (n - 0.5) * 0.8);
  // клубы: второй слой шума крупнее, медленно поворачивает (пыль клубится)
  float n2 = low ? 0.5 : fbm3(d * 0.06 + vec2(uA.z * 1.3 + uA.y * 0.25, -uA.y * 0.3));
  float A = m * (0.1 + 0.3 * n * n2 + 0.12 * exp(-L * L * 3.0));
  return vec4(mix(uK1, uK2, clamp(n * m * 1.2, 0.0, 1.0)), A * uA.x);
}`,
  crackPlate: `
// uA = (прозрачность, фронт трещин px, зерно, слабый); uB = (точка удара x, y, растворение 0..1, вдавленность 0..1)
// Клинья: ячейки в полярных координатах вокруг точки удара (по кругу N
// кусков, по радиусу — логарифм: у точки куски мелкие, дальше крупнее).
// Центр общий для всех тел, поэтому раскол продолжается через щели.
vec4 shade(){
  vec2 d = vUV - uB.xy;
  float r = length(d);
  float front = uA.y;
  if (r > front * 1.3 + 4.0) return vec4(0.0);
  float z = uA.z;
  bool low = uA.w > 0.5;
  float N = 8.0;
  float ang = atan(d.y, d.x) / TAU * N;
  float lr = log(1.0 + r / 7.0) * 1.55;
  vec2 c = vec2(ang, lr);
  vec2 i = floor(c);
  vec2 f = fract(c);
  float d1 = 8.0; float d2 = 8.0; float id = 0.0; vec2 o1 = vec2(0.0); vec2 o2 = vec2(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y));
    vec2 k = i + g;
    k.x = mod(k.x, N);
    vec2 h = hash22(k + z);
    vec2 rr = g + 0.5 + 0.8 * (h - 0.5) - f;
    float e = dot(rr, rr);
    if (e < d1) { d2 = d1; o2 = o1; d1 = e; o1 = rr; id = hash12(k + z + 3.7); }
    else if (e < d2) { d2 = e; o2 = rr; }
  }
  vec2 nrm = normalize(o2 - o1);
  // расстояние до стенки между двумя ближайшими ячейками
  float wall = dot(0.5 * (o1 + o2), nrm);
  float px = wall / max(fwidth(wall), 1e-4);
  // стенка между соседями по кругу — луч (длинный, яркий); между соседями по радиусу — поперечная (короче, тусклее)
  float radial = abs(nrm.x);
  float reach = front * mix(0.55, 0.75 + 0.5 * hash12(vec2(floor(ang + 0.5), z)), radial);
  float grow = smoothstep(reach + 3.0, reach - 4.0, r);
  // трещины растворяются на месте (Алексей: не сужающимся кругом): каждый
  // кусочек трещины гаснет в своё время, неровно, по всей сетке сразу
  float dn = 0.6 * vnoise(vUV * 0.12 + z) + 0.4 * vnoise(vUV * 0.45 + z * 2.0);
  float th = uB.z * 1.25 - 0.15;
  float heal = smoothstep(th, th + 0.22, dn) * (1.0 - 0.35 * uB.z);
  float vis = grow * heal;
  float crack = (1.0 - smoothstep(0.3, 1.25, px)) * mix(0.45, 0.9, radial);
  float halo = low ? 0.0 : exp(-px * 0.5) * 0.16 * radial;
  // кусок ловит свет: у каждого свой наклон, у некоторых светлая кромка скола
  float tilt = (0.015 + 0.07 * id) * (1.0 - smoothstep(front * 0.3, front, r));
  float lip = low ? 0.0 : exp(-px * 0.8) * 0.3 * step(0.6, fract(id * 7.3));
  // середина вдавлена (только у тела под ударом): светлое кольцо-кромка
  float rc = 5.0 + 3.0 * uB.w;
  float dent = exp(-pow(r / rc, 2.0)) * 0.18 * uB.w;
  float rim = exp(-pow((r - rc) / 1.2, 2.0)) * 0.45 * uB.w;
  float A = vis * (crack + halo + tilt + lip) + (dent + rim) * heal;
  float hot = clamp(crack * 1.2 + rim + lip, 0.0, 1.0);
  return vec4(mix(uK1, uK2, hot), A * uA.x);
}`,
  chipBed: `
// Основание под выломанными кусками (просьба Алексея: под плиткой не та же
// плитка, а разбитый материал, на котором она держалась). Непрозрачное,
// светлое: шершавая известь, рельеф из шума с освещением сверху слева,
// раздробленные зёрна, светлая крошка. Потом дыра зарастает: от края к
// середине её затягивают маленькие пластинки, каждая сначала светлая
// свежая корка со светящимися швами, потом становится карточкой — к концу
// карточка точно как до удара.
// uA = (прозрачность, время с, зерно, слабый); uB = (точка удара x, y, зарастание 0…1.1, радиус воронки px)
vec4 shade(){
  vec2 p = vUV;
  vec2 d = p - uB.xy;
  float r = length(d);
  bool low = uA.w > 0.5;
  float z = uA.z;
  // зарастание: пластинка (ячейка) со своим временем — от края воронки к середине, с разбросом
  vec2 gp = p / 4.2 + z * 1.3;
  vec2 gi = floor(gp);
  vec2 gf = fract(gp);
  float b1 = 8.0; float b2 = 8.0; vec2 bc = vec2(0.0);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = vec2(float(x), float(y));
    vec2 pt = o + 0.5 + 0.76 * (hash22(gi + o) - 0.5);
    float e = dot(pt - gf, pt - gf);
    if (e < b1) { b2 = b1; b1 = e; bc = gi + pt; } else if (e < b2) { b2 = e; }
  }
  vec2 cc = (bc - z * 1.3) * 4.2;
  float rc = length(cc - uB.xy);
  float tc = clamp(1.0 - rc / max(uB.w, 1.0), 0.0, 1.0) * 0.74 + hash12(bc * 1.7 + z) * 0.2;
  float gs = (uB.z - tc) / 0.17;
  if (gs >= 1.0) return vec4(0.0);
  // раздробленные глыбки: у каждой своя наклонённая грань (свет сверху слева
  // ложится на них по-разному), между ними щели с бликом на верхнем крае
  vec3 L = normalize(vec3(-0.6, -0.7, 0.8));
  vec3 c3 = cells(p / 6.0 + z, 0.0);
  vec2 tiltv = (hash22(vec2(c3.z * 97.0, z)) - 0.5) * 1.1;
  // мягкие бугры внутри глыбки
  float h = fbm3(p * 0.11 + z);
  vec2 g = low ? vec2(0.0) : vec2(dFdx(h), dFdy(h)) * 4.0;
  vec3 nrm = normalize(vec3(tiltv - g, 1.0));
  float sh = clamp(0.5 + 0.62 * dot(nrm, L), 0.55, 1.15);
  float gap = c3.y - c3.x;
  float seam = 1.0 - smoothstep(0.0, 0.1, gap);
  sh *= 1.0 - 0.22 * seam;
  // чем ближе к середине удара, тем глубже вмято (чуть темнее, но светлое)
  float deep = exp(-pow(r / max(uB.w * 0.5, 1.0), 2.0));
  sh *= 1.0 - 0.1 * deep;
  vec3 base = mix(uK1, uK2, 0.2 + 0.45 * h);
  // светлая крошка лежит сверху: редкие мелкие зёрна
  float crumb = 0.0;
  if (!low) { vec3 c4 = cells(p / 1.8 + z * 2.3, 0.0); crumb = step(0.9, c4.z) * smoothstep(0.3, 0.1, c4.x); }
  vec3 col = base * sh + crumb * 0.15;
  float A = 1.0;
  if (gs > 0.0) {
    // пластинка нарастает: светлая свежая корка, швы между пластинками светятся, потом она — карточка
    float fresh = smoothstep(0.0, 0.35, gs);
    float sw = 1.0 - smoothstep(0.0, 0.06, sqrt(b2) - sqrt(b1));
    // кромка, по которой нарастает карточка, светится
    float rest0 = 0.8 * (1.0 - smoothstep(0.15, 1.0, gs));
    sw = max(sw, exp(-pow((sqrt(b1) - rest0) / 0.07, 2.0)) * step(0.15, gs));
    col = mix(col, uK2, fresh * 0.8);
    col = mix(col, vec3(1.0), sw * fresh * 0.5);
    // карточка нарастает в пластинку от её краёв к середине: светлый остаток сжимается в точку
    float rest = 0.8 * (1.0 - smoothstep(0.15, 1.0, gs));
    A = smoothstep(rest + 0.06, rest - 0.06, sqrt(b1));
  }
  return vec4(col, A * uA.x);
}`,
  dustPuffs: `
// uS[i] = (x, y, радиус, прозрачность), uS2[i].x = зерно; uA.x = время с
vec4 shade(){
  vec2 p = vUV;
  float t = uA.x;
  float A = 0.0;
  float hot = 0.0;
  for (int i = 0; i < ${MAX_SPOTS}; i++) {
    if (i >= uSN) break;
    vec4 s = uS[i];
    if (s.w < 0.003) continue;
    vec2 d = (p - s.xy) / s.z;
    float L = length(d * vec2(1.0, 1.4));
    if (L > 1.7) continue;
    float z = uS2[i].x;
    float n = fbm3(p * 0.17 + vec2(z, z * 0.7 + t * 0.7));
    float m = smoothstep(1.1, 0.0, L + (n - 0.5) * 1.0);
    A += m * s.w * (0.55 + 0.9 * n * n);
    hot += m * n * s.w;
  }
  return vec4(mix(uK1, uK2, clamp(hot, 0.0, 1.0)), min(A, 0.7));
}`,
};

export const BLUNT = {
  dust: {
    /** @param {Item} it */
    init(it) {
      const rnd = it.rand;
      for (const s of it.data.specks) {
        s.bounce = 1 + 2 * rnd();
        s.tw = rnd() * 40;
      }
      it.data.gl = { seed: rnd() * 40 };
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const { K, f, P } = it.o;
      const { q, specks, R } = it.data;
      const b = /** @type {import('../world.js').Body} */ (it.body);
      const r = b.rect;
      const t = it.t;
      const k = t / it.life;
      const ff = Math.min(1, f);
      const a = Math.pow(1 - k, 1.4) * ff;
      const g0 = env.still ? 1 : ease(t / 260);
      // облако пыли: растёт, оседает вниз
      const RR = R * (0.55 + 0.6 * g0);
      g.over();
      g.mat('dustCloud', q.x - RR * 1.5, q.y - RR * 1.3, RR * 3, RR * 3, {
        a: [a * 1.1, env.still ? 0.5 : t / 1000, it.data.gl.seed, env.low ? 1 : 0],
        b: [q.x, q.y, RR, env.still ? 3 : 7 * ease(t / 900)],
        k1: K.glow,
        k2: K.core,
      });
      // осевшая пыль по нижнему краю: светлая неровная полоска
      const settle = env.still ? 1 : clamp01((t - 250) / 600);
      if (settle > 0) {
        /** @type {number[]} */
        const pts = [];
        /** @type {number[]} */
        const al = [];
        /** @type {number[]} */
        const wd = [];
        const n = 18;
        for (let i = 0; i <= n; i++) {
          const u = i / n;
          const x = r.x + 4 + (r.w - 8) * u;
          const near = Math.exp(-Math.pow((x - q.x) / (r.w * 0.45), 2));
          const nz = noise1(u * 7 + it.data.gl.seed);
          pts.push(x, r.y + r.h - 2.2 - nz * 1.2);
          wd.push(1.2 + 2.2 * nz * near);
          al.push(0.32 * settle * a * (0.35 + 0.65 * near) * Math.sin(Math.PI * u));
        }
        g.line(pts, wd, K.glow, al, 1, false);
      }
      g.add();
      // раскол поверхности: от точки удара, общий для соседей (трещины идут через щели)
      if (f >= 0.6) {
        const at = it.o.at;
        const front = (58 + 12 * P) * (env.still ? 1 : ease(t / 170));
        const heal = env.still ? 0 : clamp01((k - 0.45) / 0.5);
        const ca = Math.min(1, f) * (env.still ? 0.8 : 1);
        const M = front * 1.3 + 6;
        const x0 = Math.max(r.x - 1, at.x - M);
        const y0 = Math.max(r.y - 1, at.y - M);
        const x1 = Math.min(r.x + r.w + 1, at.x + M);
        const y1 = Math.min(r.y + r.h + 1, at.y + M);
        if (x1 > x0 && y1 > y0)
          g.mat('crackPlate', x0, y0, x1 - x0, y1 - y0, {
            a: [ca, front, it.o.crackSeed ?? 7, env.low ? 1 : 0],
            b: [at.x, at.y, heal, f >= 0.99 ? 1 : 0],
            k1: K.glow,
            k2: K.core,
          });
      }
      // светлый отсвет пыли в точке удара (как в 2D)
      g.disc(q.x, q.y, R, K.glow, 0.2 * a, 0);
      if (!env.still && ff > 0.99 && t < 260) {
        // сжатие в точке: вспышка и кольцо вмятины
        const e = t / 260;
        g.disc(q.x, q.y, 5 + 9 * ease(e), K.core, 0.42 * Math.pow(1 - e, 2), 0);
        g.ring(q.x, q.y, 3 + (10 + 2 * P) * ease(e), 0.6 + 1.6 * (1 - e), K.core, 0.55 * Math.pow(1 - e, 1.6), 0.4);
      }
      // крупинки падают и подпрыгивают
      for (const s of specks) {
        const tt = t - s.d;
        if (tt < 0) continue;
        const u = env.still ? 1 : clamp01(tt / 380);
        const hop = env.still ? 0 : Math.abs(Math.sin(Math.PI * clamp01((tt - 380) / 220))) * s.bounce * (tt > 380 && tt < 600 ? 1 : 0);
        const y = s.y + s.dy * ease(u) - hop;
        const tw = 0.75 + 0.25 * noise1(t / 60 + s.tw);
        const sa = clamp01(a * 0.9 * s.w) * tw;
        g.disc(s.x, y, s.s * 2.4, K.glow, 0.18 * sa, 0);
        g.disc(s.x, y, s.s * 0.75, K.core, sa, 0.6);
      }
    },
  },

  quakeRing: {
    /** @param {Item} it */
    init(it) {
      const rnd = it.rand;
      const bits = [];
      for (let i = 0; i < 22; i++) bits.push({ a: rnd() * TAU, o: 0.86 + 0.14 * rnd(), s: 0.6 + 1.1 * rnd(), up: 3 + 7 * rnd(), ring: rnd() < 0.7 ? 0 : 1 });
      it.data.gl = { seed: rnd() * 40, bits };
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      if (env.still) return;
      const { K, P, x, y } = it.o;
      const G = it.data.gl;
      const n = env.low ? 40 : 72;
      for (const [ri, st] of [[0, 0], [1, 90]]) {
        const tt = it.t - st;
        if (tt < 0) continue;
        const u = clamp01(tt / (it.life - st));
        const R = 8 + (100 + 30 * P) * ease(u);
        const fade = Math.pow(1 - u, 1.6) * (ri ? 0.55 : 1);
        const z = G.seed + ri * 9;
        const pts = circlePts(x, y, R, n, (a) => (noise1(a * 2.2 + z) - 0.5) * 0.06);
        /** @type {number[]} */
        const wd = [];
        /** @type {number[]} */
        const al = [];
        for (let i = 0; i <= n; i++) {
          const a = (i / n) * TAU;
          const nz = noise1(a * 3.1 + z * 1.7);
          wd.push((9 * (1 - u) + 1.4) * (0.5 + 0.9 * nz));
          al.push(fade * (0.3 + 0.7 * nz));
        }
        g.over();
        if (!env.low) g.line(pts, wd.map((w) => w * 1.8), K.glow, al.map((v) => 0.16 * v), 1, false);
        g.add();
        g.line(pts, wd.map((w) => w * 0.45), K.core, al.map((v) => 0.3 * v), 0.6, false);
        // крупинки взлетают на фронте
        if (env.low) continue;
        for (const b of G.bits) {
          if (b.ring !== ri) continue;
          const rr = R * b.o;
          const hop = Math.sin(Math.PI * clamp01(u * 1.6)) * b.up;
          g.disc(x + Math.cos(b.a) * rr, y + Math.sin(b.a) * rr * 0.98 - hop, b.s, K.core, 0.75 * fade, 0.5);
        }
      }
      // лёгкая муть внутри первой волны
      const u0 = clamp01(it.t / it.life);
      const R0 = 8 + (100 + 30 * P) * ease(u0);
      g.over();
      g.radial(x, y, R0, [
        [0, K.glow, 0],
        [0.7, K.glow, 0.05 * Math.pow(1 - u0, 1.5)],
        [1, K.glow, 0],
      ]);
    },
  },

  rubble: {
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      if (env.still) return;
      const { K } = it.o;
      const t = it.t;
      g.add();
      for (const p of it.data.ps) {
        const s = flight(p, t);
        if (s.a <= 0.003) continue;
        // кувырок: пластинка сжимается вдоль своей оси, грань то к свету, то ребром
        const fl = Math.abs(Math.cos(s.flip));
        const sx = 0.18 + 0.82 * fl;
        const cs = Math.cos(s.rot);
        const sn = Math.sin(s.rot);
        const k = 1 + s.z * 0.012;
        /** @type {number[]} */
        const pts = [];
        for (let i = 0; i < p.shape.length; i += 2) {
          const lx = p.shape[i] * p.size * sx * k;
          const ly = p.shape[i + 1] * p.size * k;
          pts.push(s.x + lx * cs - ly * sn, s.y + lx * sn + ly * cs);
        }
        const lit = 0.35 + 0.65 * fl;
        g.fan(s.x, s.y, pts, () => [mix(K.glow, K.core, lit), (0.35 + 0.45 * lit) * s.a]);
        // ребро вспыхивает, когда пластинка поворачивается к свету
        const glint = Math.pow(Math.abs(Math.sin(s.flip + 0.6)), 6);
        pts.push(pts[0], pts[1]);
        g.line(pts, 0.7, K.core, (0.45 + 0.55 * glint) * s.a, 0.3, false);
        if (glint > 0.5 && !env.low) g.disc(pts[0], pts[1], 2.2 + 2 * glint, K.core, 0.5 * (glint - 0.5) * s.a, 0);
        // хлопок пыли там, где упала
        if (s.land >= 0 && s.land < 260) {
          const u = s.land / 260;
          g.disc(s.x, s.y + 1, (3 + p.size * 0.9) * (0.5 + ease(u)), K.glow, 0.22 * (1 - u) * s.a, 0, (2 + p.size * 0.5) * (0.5 + ease(u)));
        }
      }
      // крошка
      for (const p of it.data.cs) {
        const s = flight(p, t);
        if (s.a <= 0.003) continue;
        const tw = 0.7 + 0.3 * noise1(t / 50 + p.ph);
        g.disc(s.x, s.y, p.size * (1 + s.z * 0.012), K.core, 0.85 * s.a * tw, 0.6);
      }
    },
  },

  chips: {
    /** @param {Item} it @param {Env} env */
    init(it, env) {
      const { target, x, y, P } = it.o;
      it.data.gl = null;
      if (!target || env.still) return;
      const r = /** @type {import('../world.js').Body} */ (target).rect;
      // ломается карточка, а не панель или рама: большое тело не крошим
      if (r.w * r.h > 60000 || r.w < 30 || r.h < 30) return;
      const snap = env.snap(target);
      if (!snap) return;
      const rnd = it.rand;
      const R = 22 + 3 * P;
      const { seeds, fence } = seedsAround({ x, y }, R, 6 + Math.round(P), rnd, 1.2);
      const shards = cut(r, seeds, fence, 18);
      const pieces = shards.map((sh) => {
        const dx = sh.cx - x;
        const dy = sh.cy - y;
        const dl = Math.hypot(dx, dy) || 1;
        const near = 1 - Math.min(1, dl / (R * 1.2));
        const big = Math.min(1, sh.area / 420);
        const sp = (0.08 + 0.14 * rnd()) * (1 - 0.35 * big) * (0.85 + 0.08 * P);
        return {
          xy: sh.xy,
          uv: sh.uv,
          x: sh.cx,
          y: sh.cy,
          vx: (dx / dl) * sp,
          vy: (dy / dl) * sp * 0.8,
          vz: (0.22 + 0.22 * near + 0.1 * rnd()) * (1 - 0.3 * big) * (0.85 + 0.08 * P),
          w: (rnd() - 0.5) * 0.012,
          wf: (rnd() < 0.5 ? -1 : 1) * (rnd() < 0.25 ? 0.008 + 0.004 * rnd() : 0.0012 + 0.0028 * rnd()) * (1.2 - 0.4 * big),
          rot: 0,
          flip: 0,
          axis: rnd() * Math.PI,
          bounce: 0.28 + 0.12 * rnd(),
          life: 880 + 240 * rnd(),
          d: 0,
          /** @type {number[][]} */
          rims: [],
        };
      });
      // кромка воронки: стороны кусков, за которыми осталась целая карточка
      // (сосед — зерно ограды или край карточки); между ушедшими кусками кромки нет
      const all = seeds.concat(fence);
      const nSeeds = seeds.length >> 1;
      let Rmax = 0;
      for (const p of pieces) {
        /** @type {number[][]} */
        const rims = [];
        const n = p.xy.length >> 1;
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n;
          const ax = p.xy[i * 2];
          const ay = p.xy[i * 2 + 1];
          const bx = p.xy[j * 2];
          const by = p.xy[j * 2 + 1];
          Rmax = Math.max(Rmax, Math.hypot(ax - x, ay - y));
          const mx = (ax + bx) / 2;
          const my = (ay + by) / 2;
          const ml = Math.hypot(mx - p.x, my - p.y) || 1;
          const qx = mx + ((mx - p.x) / ml) * 2;
          const qy = my + ((my - p.y) / ml) * 2;
          let outer = qx < r.x || qy < r.y || qx > r.x + r.w || qy > r.y + r.h;
          if (!outer) {
            let best = Infinity;
            let bi = -1;
            for (let k = 0; k < all.length; k += 2) {
              const dd = (all[k] - qx) ** 2 + (all[k + 1] - qy) ** 2;
              if (dd < best) {
                best = dd;
                bi = k >> 1;
              }
            }
            outer = bi >= nSeeds;
          }
          if (outer) rims.push([ax, ay, bx, by]);
        }
        p.rims = rims;
      }
      it.data.gl = { snap, pieces, rect: { ...r }, Rmax, seed: rnd() * 40 };
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      const G = it.data.gl;
      if (!G || env.still) return;
      const { K, target } = it.o;
      const t = it.t;
      const k = t / it.life;
      // место ушедших кусков едет вместе с карточкой (она проседает и качается)
      const M = env.mat(target);
      const tr = (/** @type {number[]} */ xy) => {
        /** @type {number[]} */
        const o = [];
        for (let i = 0; i < xy.length; i += 2) o.push(M[0] * xy[i] + M[2] * xy[i + 1] + M[4], M[1] * xy[i] + M[3] * xy[i + 1] + M[5]);
        return o;
      };
      // 1) основание под ушедшими кусками: разбитый светлый материал (непрозрачный —
      //    карточки под ним больше нет); потом карточка срастается от края к середине
      const at = { x: M[0] * it.o.x + M[2] * it.o.y + M[4], y: M[1] * it.o.x + M[3] * it.o.y + M[5] };
      // куски растворяются там, где упали, и дыра зарастает
      const grow = clamp01((t - BED_GROW_AT) / BED_GROW_MS) * 1.12;
      const ba = clamp01(t / 30);
      g.over();
      const U = {
        a: [ba, t / 1000, G.seed, env.low ? 1 : 0],
        b: [at.x, at.y, grow, G.Rmax + 4],
        k1: K.glow,
        k2: K.core,
      };
      for (const p of G.pieces) g.matPoly('chipBed', tr(p.xy), U, 1);
      // кромка воронки: светлый скол по краю целой карточки, гаснет по мере срастания
      g.add();
      const ra = ba * (1 - smooth(grow * 2.2));
      if (ra > 0.01)
        for (const p of G.pieces)
          for (const e of p.rims) {
            const pts = tr(e);
            g.line(pts, 1.6, K.glow, 0.35 * ra, 0.8);
            g.line(pts, 0.7, K.core, 0.8 * ra, 0.3);
          }
      // 2) сами куски карточки: летят, кувыркаются, падают
      g.over();
      for (const p of G.pieces) {
        const s = flight(p, t);
        if (s.a <= 0.003) continue;
        const c = Math.cos(s.flip);
        const ca = Math.cos(p.axis);
        const sa = Math.sin(p.axis);
        const cr = Math.cos(s.rot);
        const sr = Math.sin(s.rot);
        // растворяется на месте: чуть съёживается, рассыпается светлой крошкой
        const kk = (t - p.d) / p.life;
        const melt = clamp01((kk - 0.7) / 0.3);
        const sc = (1 + s.z * 0.014) * (1 - 0.3 * melt);
        // кувырок: кусок сжимается вдоль своей оси (через ребро — зеркально, видна изнанка)
        const sx = Math.abs(c) < 0.12 ? 0.12 * Math.sign(c || 1) : c;
        /** @type {number[]} */
        const pts = [];
        for (let i = 0; i < p.xy.length; i += 2) {
          const lx = p.xy[i] - p.x;
          const ly = p.xy[i + 1] - p.y;
          let u = lx * ca + ly * sa;
          const v = -lx * sa + ly * ca;
          u *= sx;
          const X = (u * ca - v * sa) * sc;
          const Y = (u * sa + v * ca) * sc;
          pts.push(s.x + X * cr - Y * sr, s.y + X * sr + Y * cr);
        }
        const lift = Math.min(1, s.z / 6);
        // толщина: светлое ребро скола под куском, видно, когда он поднят
        if (lift > 0.05) {
          const off = 1.2 + 1.4 * Math.abs(Math.sin(s.flip));
          /** @type {number[]} */
          const sl = [];
          for (let i = 0; i < pts.length; i += 2) sl.push(pts[i], pts[i + 1] + off);
          g.fan(s.x, s.y + off, sl, () => [K.glow, 0.75 * s.a * lift]);
        }
        const glint = Math.pow(Math.abs(Math.sin(s.flip + 0.7)), 8) * lift;
        if (c >= 0) g.texPoly(G.snap.canvas, pts, p.uv, s.a, 0.04 + 0.3 * glint, 0.25 + 0.6 * Math.max(glint, lift * 0.3), { tint: WHITE_SOFT, rimTint: K.core });
        // изнанка: светлый свежий скол
        else g.texPoly(G.snap.canvas, pts, p.uv, s.a, 0.5, 0.7, { tint: K.glow, rimTint: K.core });
        if (melt > 0 && melt < 1) {
          g.add();
          for (let i = 0; i < 5; i++) {
            const an = p.axis * 3 + i * 1.9;
            const rr = (2 + 3 * melt) * (0.6 + 0.4 * Math.sin(i * 2.3));
            g.disc(s.x + Math.cos(an) * rr, s.y + Math.sin(an) * rr * 0.7 - 4 * melt, 0.8, K.core, 0.7 * Math.sin(Math.PI * melt), 0.5);
          }
          g.over();
        }
      }
    },
  },

  dustPuff: {
    /** @param {Item} it */
    init(it) {
      for (const p of it.data.ps) p.seed = it.rand() * 40;
    },
    /** @param {Pen} g @param {Item} it @param {Env} env */
    draw(g, it, env) {
      if (env.still) return;
      const { K } = it.o;
      const dt = env.dt;
      /** @type {number[][]} */
      const s = [];
      /** @type {number[][]} */
      const s2 = [];
      let x0 = Infinity;
      let y0 = Infinity;
      let x1 = -Infinity;
      let y1 = -Infinity;
      for (const p of it.data.ps) {
        const u = it.t / p.life;
        if (u >= 1) continue;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const dr = Math.exp(-dt / 240);
        p.vx *= dr;
        p.vy *= dr;
        const rr = p.r0 * (1.6 + 2.2 * ease(u));
        const al = 0.42 * Math.pow(1 - u, 1.3) * clamp01(it.t / 60);
        if (env.low || s.length >= MAX_SPOTS) {
          g.over();
          g.disc(p.x, p.y, rr, K.glow, al * 0.8, 0);
          continue;
        }
        s.push([p.x, p.y, rr, al]);
        s2.push([p.seed, 0, 0, 0]);
        x0 = Math.min(x0, p.x - rr * 1.8);
        y0 = Math.min(y0, p.y - rr * 1.8);
        x1 = Math.max(x1, p.x + rr * 1.8);
        y1 = Math.max(y1, p.y + rr * 1.8);
      }
      if (!s.length) return;
      g.over();
      g.mat('dustPuffs', x0, y0, x1 - x0, y1 - y0, { a: [it.t / 1000, 0, 0, 0], k1: K.glow, k2: K.core, s, s2 });
    },
  },
};

/**
 * Полёт куска: от точки вверх (к глазу), падение на стол, подскоки, лёг.
 * Считается от времени (не копится по кадрам), чтобы 2D и WebGL совпадали.
 * @param {{x: number, y: number, vx: number, vy: number, vz: number, w: number, wf: number, rot: number, flip: number, bounce: number, life: number, d: number}} p
 * @param {number} t
 * @returns {{x: number, y: number, z: number, rot: number, flip: number, land: number, a: number}}
 */
export function flight(p, t) {
  const tt = t - p.d;
  if (tt < 0) return { x: p.x, y: p.y, z: 0, rot: p.rot, flip: p.flip, land: -1, a: 0 };
  const G = 0.0021;
  // подскоки: каждый следующий ниже
  let vz = p.vz;
  let t0 = 0;
  let z = 0;
  let land = -1;
  let rest = -1;
  for (let i = 0; i < 4; i++) {
    const T = (2 * vz) / G;
    if (tt < t0 + T) {
      const u = tt - t0;
      z = vz * u - 0.5 * G * u * u;
      break;
    }
    if (land < 0) land = tt - (t0 + T);
    t0 += T;
    vz *= p.bounce;
    if (i === 3 || vz < 0.02) {
      rest = tt - t0;
      break;
    }
  }
  // по столу кусок скользит и тормозит; в полёте вращается, лёжа — замирает
  const tau = 420;
  const e = 1 - Math.exp(-tt / tau);
  const x = p.x + p.vx * tau * e;
  const y = p.y + p.vy * tau * e;
  let flip = p.flip + p.wf * tau * e;
  if (rest >= 0) {
    const flat = Math.round(flip / Math.PI) * Math.PI;
    flip += (flat - flip) * clamp01(rest / 160);
  }
  const rot = p.rot + p.w * tau * e;
  const k = tt / p.life;
  const a = k >= 1 ? 0 : clamp01(tt / 40) * (k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3);
  return { x, y: y - z * 0.55, z, rot, flip, land, a };
}
