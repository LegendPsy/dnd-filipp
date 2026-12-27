// ЖИВАЯ ГРАВЮРА: готовый хороший рисунок зверя, который движется сам. Рисовать зверя линиями и кругами на холсте нельзя:
// Алексей 2026-12-27: «Ты не умеешь рисовать… чаще всего на животных», «или без сложных рисунков, или рисовать иначе».
//
// Рисунок (app/art/beasts/*.webp, вырезан из гравюр приложения) натянут на сетку. У сетки есть кости: челюсть, голова, лапы,
// крылья. Кость поворачивается, и рисунок гнётся вместе с ней, без швов: зверь дышит, рычит, шагает и машет крыльями.
// Дух — тот же рисунок, но штрихи его из света (SPIRIT). Точки ниже в точках самой картинки, 500 на 300.

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
/** Кость: p — сустав, t — конец, r — толщина того, что гнётся вместе с ней; soft — какая доля длины уходит на сгиб. @typedef {{p: P, t: P, r: number, soft?: number}} Bone */
/** foot — где зверь стоит (или середина тела у летящего); box — где на картинке что-то есть; порядок костей — от кончика к телу. @typedef {{foot: P, box: number[], bones: Record<string, Bone>}} Shape */

/** @type {Record<string, Shape>} */
export const SHAPES = {
  bear: { foot: [215, 294], box: [34, 32, 388, 300], bones: { jaw: { p: [318, 132], t: [346, 180], r: 26, soft: .3 }, head: { p: [262, 110], t: [378, 108], r: 74, soft: .45 }, fore: { p: [318, 188], t: [352, 292], r: 38, soft: .5 }, near: { p: [178, 180], t: [204, 288], r: 44, soft: .5 } } },
  wolf: { foot: [225, 286], box: [0, 6, 420, 292], bones: { jaw: { p: [338, 142], t: [372, 178], r: 20, soft: .3 }, head: { p: [292, 100], t: [404, 120], r: 72, soft: .45 }, tail: { p: [82, 150], t: [2, 220], r: 34, soft: .6 }, fore: { p: [336, 180], t: [402, 282], r: 30, soft: .55 }, near: { p: [240, 172], t: [280, 284], r: 30, soft: .55 }, hind: { p: [178, 168], t: [148, 256], r: 26, soft: .55 }, back: { p: [98, 160], t: [66, 250], r: 26, soft: .55 } } },
  hawk: { foot: [216, 178], box: [4, 6, 416, 286], bones: { left: { p: [204, 158], t: [20, 24], r: 104, soft: .9 }, right: { p: [240, 172], t: [406, 266], r: 74, soft: .9 }, tail: { p: [176, 188], t: [86, 214], r: 40, soft: .8 } } },
  talon: { foot: [246, 236], box: [34, 0, 474, 246], bones: { claw: { p: [232, 172], t: [246, 236], r: 34, soft: .5 }, head: { p: [292, 128], t: [366, 134], r: 40, soft: .5 }, left: { p: [262, 104], t: [44, 12], r: 100, soft: .9 }, right: { p: [282, 92], t: [466, 44], r: 60, soft: .9 }, tail: { p: [206, 168], t: [106, 184], r: 44, soft: .8 } } },
  drake: { foot: [330, 200], box: [16, 4, 488, 206], bones: { jaw: { p: [404, 86], t: [446, 140], r: 26, soft: .3 }, head: { p: [352, 84], t: [482, 78], r: 80, soft: .5 }, wing: { p: [246, 104], t: [40, 60], r: 110, soft: .9 } } },
};
/** Свет духа: от тени к блику. @type {Record<string, [number, number, number, number][]>} доля яркости, r, g, b */
export const SPIRIT = {
  amber: [[0, 46, 26, 16], [.3, 138, 84, 42], [.62, 230, 178, 104], [1, 255, 246, 220]],
  sky: [[0, 16, 40, 66], [.3, 52, 112, 158], [.62, 146, 214, 244], [1, 246, 254, 255]],
};

/** @type {Map<string, HTMLImageElement>} */
const IMG = new Map();
/** Картинки едут заранее: сцена не ждёт. @param {string} name */
export function picture(name) {
  let i = IMG.get(name);
  if (!i) { i = new Image(); i.src = new URL(`../../../art/beasts/${name}.webp`, /** @type {any} */ (globalThis).ART_FROM || import.meta.url).href; IMG.set(name, i); i.decode?.().catch(() => {}); }
  return i;
}
/** @type {Map<string, HTMLCanvasElement>} */
const DYED = new Map();
/** Перекрасить рисунок в свет духа; одноцветный (rgb) — для рисунка из одних светлых линий. @param {string} name @param {string} look @returns {CanvasImageSource | null} */
function dyed(name, look) {
  const i = picture(name);
  if (!i.complete || !i.naturalWidth) return null;
  if (!look) return i;
  const key = `${name}|${look}`, has = DYED.get(key);
  if (has) return has;
  const c = document.createElement('canvas'), g = /** @type {G} */ (c.getContext('2d')), ramp = SPIRIT[look];
  c.width = i.naturalWidth; c.height = i.naturalHeight; g.drawImage(i, 0, 0);
  if (!ramp) { g.globalCompositeOperation = 'source-in'; g.fillStyle = `rgb(${look})`; g.fillRect(0, 0, c.width, c.height); DYED.set(key, c); return c; }
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data, lut = new Uint8ClampedArray(256 * 3);
  for (let v = 0; v < 256; v++) { const q = Math.min(1, (v / 255) ** .92 * 1.22), j = Math.max(1, ramp.findIndex(([a]) => q <= a)), [a, ...A] = ramp[j - 1], [b, ...B] = ramp[j], z = (q - a) / (b - a); for (let n = 0; n < 3; n++) lut[v * 3 + n] = A[n] + (B[n] - A[n]) * z; }
  for (let n = 0; n < p.length; n += 4) { if (!p[n + 3]) continue; const v = (p[n] * .3 + p[n + 1] * .59 + p[n + 2] * .11) | 0; p[n] = lut[v * 3]; p[n + 1] = lut[v * 3 + 1]; p[n + 2] = lut[v * 3 + 2]; }
  g.putImageData(d, 0, 0); DYED.set(key, c);
  return c;
}

const NX = 16, NY = 11, ease = (/** @type {number} */ q) => { const v = Math.max(0, Math.min(1, q)); return v * v * (3 - 2 * v); };
/** Сетка рисунка и доля каждой кости в каждом узле; клетки, где пусто, выброшены. */
/** @type {Map<string, {pts: P[], w: number[][], cells: number[][], names: string[]}>} */
const NET = new Map();
/** @param {string} name @param {HTMLImageElement} img */
function net(name, img) {
  const has = NET.get(name); if (has) return has;
  const { box: [x0, y0, x1, y1], bones } = SHAPES[name], names = Object.keys(bones), pts = /** @type {P[]} */ ([]), cells = [];
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) pts.push([x0 + (x1 - x0) * i / NX, y0 + (y1 - y0) * j / NY]);
  const c = document.createElement('canvas'); c.width = NX * 4; c.height = NY * 4; const g = /** @type {G} */ (c.getContext('2d')); g.drawImage(img, x0, y0, x1 - x0, y1 - y0, 0, 0, c.width, c.height); const a = g.getImageData(0, 0, c.width, c.height).data;
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { let on = false; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) on ||= a[((j * 4 + y) * c.width + i * 4 + x) * 4 + 3] > 6; if (on) { const n = j * (NX + 1) + i; cells.push([n, n + 1, n + NX + 2], [n, n + NX + 2, n + NX + 1]); } }
  const w = names.map((b) => { const { p, t, r, soft = .5 } = bones[b], dx = t[0] - p[0], dy = t[1] - p[1], L = Math.hypot(dx, dy); return pts.map(([x, y]) => { const u = ((x - p[0]) * dx + (y - p[1]) * dy) / L, v = Math.abs((x - p[0]) * dy - (y - p[1]) * dx) / L; return ease(u / (L * soft)) * (1 - ease((v - r * .7) / (r * .6))); }); });
  const made = { pts, w, cells, names }; NET.set(name, made); return made;
}
/** @type {HTMLCanvasElement | undefined} */
let pad;
/**
 * Нарисовать. x, y — куда встанет foot; s — во сколько раз крупнее картинки. bend — углы костей в радианах; breath — грудь
 * шире на долю; turn — поворот всего зверя вокруг foot; f = −1 — смотрит влево.
 * @param {G} g @param {string} name @param {number} x @param {number} y @param {number} s
 * @param {{bend?: Record<string, number>, breath?: number, turn?: number, f?: number, look?: string, a?: number, sx?: number, sy?: number, add?: boolean, glow?: [string, number] | null}} [o]
 */
export function alive(g, name, x, y, s, { bend = {}, breath = 0, turn = 0, f = 1, look = '', a = 1, sx = 1, sy = 1, add = false, glow = null } = {}) {
  const img = picture(name), src = dyed(name, look); if (!src || a <= 0) return false;
  const { pts, w, cells, names } = net(name, img), sh = SHAPES[name], [fx, fy] = sh.foot, K = Math.min(2, devicePixelRatio || 1) * s, M = 34, W = Math.ceil((500 + M * 2) * K), H = Math.ceil((300 + M * 2) * K);
  const to = pts.map(([X, Y], i) => { let u = X, v = Y; names.forEach((n, j) => { const r = (bend[n] || 0) * 1, q = w[j][i]; if (!r || q < .004) return; const [px, py] = sh.bones[n].p, z = r * q, c = Math.cos(z), d = Math.sin(z), dx = u - px, dy = v - py; u = px + dx * c - dy * d; v = py + dx * d + dy * c; }); if (breath) { const q = Math.exp(-(((X - fx) / 90) ** 2) - ((Y - fy + 130) / 80) ** 2) * breath; u += (X - fx) * q; v += (Y - fy + 100) * q; } return [(u + M) * K, (v + M) * K]; });
  pad ||= document.createElement('canvas'); if (pad.width < W) pad.width = W; if (pad.height < H) pad.height = H;
  const c = /** @type {G} */ (pad.getContext('2d')); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, pad.width, pad.height);
  for (const [i, j, k] of cells) {
    const [x0, y0] = pts[i], [x1, y1] = pts[j], [x2, y2] = pts[k], [X0, Y0] = to[i], [X1, Y1] = to[j], [X2, Y2] = to[k], D = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0), mx = (X0 + X1 + X2) / 3, my = (Y0 + Y1 + Y2) / 3;
    const A = ((X1 - X0) * (y2 - y0) - (X2 - X0) * (y1 - y0)) / D, B = ((Y1 - Y0) * (y2 - y0) - (Y2 - Y0) * (y1 - y0)) / D, C = ((X2 - X0) * (x1 - x0) - (X1 - X0) * (x2 - x0)) / D, E = ((Y2 - Y0) * (x1 - x0) - (Y1 - Y0) * (x2 - x0)) / D;
    c.save(); c.beginPath(); for (const [X, Y] of [[X0, Y0], [X1, Y1], [X2, Y2]]) { const l = Math.hypot(X - mx, Y - my) || 1; c.lineTo(X + (X - mx) / l * .9, Y + (Y - my) / l * .9); } c.closePath(); c.clip(); c.setTransform(A, B, C, E, X0 - A * x0 - C * y0, Y0 - B * x0 - E * y0); c.drawImage(src, 0, 0); c.restore();
  }
  g.save(); g.translate(x, y); g.rotate(turn * f); g.scale(f * sx, sy); g.globalAlpha *= a; if (add) g.globalCompositeOperation = 'lighter';
  if (glow) { g.shadowColor = `rgb(${glow[0]})`; g.shadowBlur = glow[1] * Math.min(2, devicePixelRatio || 1); }
  g.drawImage(pad, 0, 0, W, H, -(fx + M) * s, -(fy + M) * s, W / K * s, H / K * s); g.restore();
  return true;
}
/** Где сейчас точка рисунка на листе (без изгиба костей): откуда идёт дыхание, чем коснулся. @param {string} name @param {P} p @param {number} x @param {number} y @param {number} s @param {number} [f] @param {number} [turn] @returns {P} */
export function spot(name, [px, py], x, y, s, f = 1, turn = 0) { const [fx, fy] = SHAPES[name].foot, a = (px - fx) * s, b = (py - fy) * s, c = Math.cos(turn), d = Math.sin(turn); return [x + f * (a * c - b * d), y + a * d + b * c]; }
