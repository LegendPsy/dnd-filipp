// ДИКАЯ МАГИЯ: общее для сцен волны (surge-a.js, surge-b.js). Портрет выходит из рамки, вырастает, с ним случается своё,
// и он возвращается; то, что останется при герое, перетекает в строку «Действует». Здесь же мелкие рисунки: перо, грани, клякса.

import { part, mix, both, inn, out, rnd, press, shove } from '../kit.js';

/** @typedef {import('../surge.js').Bag} Bag */
/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {{x: number, y: number, w: number, r: number, sx: number, sy: number, q: number}} Pose w — ширина портрета, q — насколько он вышел */
export const TAU = Math.PI * 2;
/** Цвета дикой магии: все сразу, ни один не главный. */
export const HUES = ['#ff8ad0', '#8fe0ff', '#ffe08a', '#b79bff', '#9cf0b4', '#ffab7a'];

/** Свой холст. @param {number} w @param {number} h @returns {[HTMLCanvasElement, G]} */
export function sheet(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return [c, /** @type {G} */ (c.getContext('2d'))]; }
/** Копия холста, по которой ещё порисовали. @param {HTMLCanvasElement} from @param {(g: G, w: number, h: number) => void} f */
export function copy(from, f) { const [c, g] = sheet(from.width, from.height); g.drawImage(from, 0, 0); f(g, c.width, c.height); return c; }

/** Портрет картинкой, крупно и без щита и кнопок на углах: картинка игрока или буква имени. @param {HTMLElement} pic @param {{w: number, h: number}} p */
export function cardOf(pic, p) {
  const K = Math.min(5, 520 / p.w), [c, g] = sheet(p.w * K, p.h * K), img = /** @type {HTMLImageElement | null} */ (pic.querySelector('.ch-face')), mono = pic.querySelector('.ch-mono'), m = 1.6;
  g.scale(K, K);
  g.beginPath(); g.roundRect(m, m, p.w - m * 2, p.h - m * 2, 11); g.save(); g.clip();
  const l = g.createLinearGradient(0, 0, 0, p.h); l.addColorStop(0, '#423650'); l.addColorStop(1, '#2a2233'); g.fillStyle = l; g.fillRect(0, 0, p.w, p.h);
  if (img?.naturalWidth) { const z = Math.max(p.w / img.naturalWidth, p.h / img.naturalHeight), w = img.naturalWidth * z, h = img.naturalHeight * z; g.drawImage(img, (p.w - w) / 2, (p.h - h) / 2, w, h); }
  else if (mono) { const s = getComputedStyle(mono); g.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; g.fillStyle = s.color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(mono.textContent || '', p.w / 2, p.h / 2 + 2); }
  g.restore(); g.strokeStyle = '#d9b675'; g.lineWidth = 1.5; g.stroke();
  return c;
}

/** Куда портрет выходит: под своё место, на телефоне к середине листа, на широком экране вбок. @param {Bag} b @param {number} [low] насколько ниже */
export function stagePoint({ v, p, k }, low = 0) {
  const w = Math.min(196 * k, v.w * .5), h = w * p.h / p.w, x = Math.abs(v.x - p.x) < 260 ? v.x : p.x + w * 1.05;
  return { x, y: Math.max(p.y + h * .5 + 46 * k, v.t + h * .5 + 60 * k) + low, w, h };
}
/** Дробная скорость рождения: сколько частиц в этом кадре при n в секунду. @param {number} n @param {number} dt */
export const many = (n, dt) => Math.floor(n * dt + Math.random());

/**
 * Герой выходит вперёд, с ним что-то происходит, он возвращается в рамку.
 * @param {Bag} b
 * @param {{back: number, tail?: number, low?: number, up?: number, shade?: (t: number) => number, land?: () => void, pose?: (t: number, a: Pose) => void, src?: (t: number) => HTMLCanvasElement, under?: (g: G, w: number, h: number, t: number, q: number) => void, over?: (g: G, w: number, h: number, t: number, q: number) => void, step?: (t: number, dt: number, a: Pose) => void}} o
 *   back — когда пошёл назад; tail — сколько ещё идёт сцена после посадки; shade — сила тени 0–1; under и over рисуют вокруг середины портрета в его движении
 * @returns {import('../surge.js').Run}
 */
export function hero(b, o) {
  const { hi, lo, p, card } = b, OUT = 170, UP = OUT + 330, HOME = o.back + 330, c = stagePoint(b, o.low), lift = o.up ?? 26;
  let gone = false, home = false;
  return { ms: HOME + (o.tail ?? 420), step(t, dt) {
    if (!gone && t >= OUT) { gone = true; b.face.hide(); }
    const go = both(part(t, OUT, UP)), back = both(part(t, o.back, HOME)), q = go * (1 - back);
    /** @type {Pose} */
    const a = { x: mix(p.x, c.x, q), y: mix(p.y, c.y, q) - Math.sin(q * Math.PI) * lift, w: mix(p.w, c.w, q), r: 0, sx: 1, sy: 1, q };
    if (gone && t < HOME) {
      o.pose?.(t, a);
      const w = a.w, h = w * p.h / p.w, z = w / c.w;
      // тень мягкая и той же формы, на листе под портретом
      const dark = .085 * q * (o.shade?.(t) ?? 1);
      for (let i = 0; i < 6 && dark > .001; i++) { const d = (i - 3) * 3.4 * q; lo.fillStyle = `rgba(6, 4, 10, ${dark.toFixed(3)})`; lo.beginPath(); lo.roundRect(a.x - w * a.sx / 2 + 9 * q + d, a.y + h / 2 - h * a.sy + 16 * q + d, w * a.sx - d * 2, h * a.sy - d * 2, 18); lo.fill(); }
      for (const f of [o.under, () => hi.drawImage(o.src?.(t) || card, -w / 2, -h / 2, w, h), o.over]) {
        if (!f) continue;
        // тянется и сжимается от нижнего края: стоит на ногах
        hi.save(); hi.translate(a.x, a.y + h / 2); hi.rotate(a.r); hi.scale(a.sx, a.sy); hi.translate(0, -h / 2); f(hi, w, h, t, z); hi.restore();
      }
    }
    o.step?.(t, dt, a);
    if (!home && t >= HOME) { home = true; b.face.show(); shove(b.S, p, { push: 6, far: 120, skip: (n) => n === b.pic }); o.land?.(); }
  } };
}

/** Перетекло в строку «Действует»: капли летят и впитываются, лист становится новым. @param {Bag} b @param {{x: number, y: number}} from @param {string[]} colors @param {number} [n] @param {number} [r] */
export function pour(b, from, colors, n = 34, r = 1) {
  const { F, S, row } = b;
  for (let i = 0; i < n; i++) {
    const f = rnd(0, TAU), v = rnd(30, 190);
    F.dot('s', from.x + Math.cos(f) * rnd(6, 46), from.y + Math.sin(f) * rnd(6, 38), Math.cos(f) * v, Math.sin(f) * v, { ramp: [[1, colors[i % colors.length]]], r: rnd(.8, 2.1) * r, life: .55, drag: 5, len: .012, to: { x: row.x + rnd(-.3, .3) * row.w, y: row.y, k: 80 } });
  }
  S.when(S.now + 360, () => b.turn());
}

/** Ломаная, нарисованная до доли q. @param {G} g @param {number[][]} l @param {number} [q] */
export function line(g, l, q = 1) {
  const n = (l.length - 1) * q; g.beginPath(); g.moveTo(l[0][0], l[0][1]);
  for (let i = 1; i <= n; i++) g.lineTo(l[i][0], l[i][1]);
  const i = Math.floor(n), f = n - i; if (f > 0 && i + 1 < l.length) g.lineTo(mix(l[i][0], l[i + 1][0], f), mix(l[i][1], l[i + 1][1], f));
}
/** Перо от корня в нуле вдоль оси x. @param {G} g @param {number} L @param {number} w @param {string} a @param {string} z @param {number} [bend] */
export function plume(g, L, w, a, z, bend = 0) {
  const l = g.createLinearGradient(0, 0, L, 0); l.addColorStop(0, a); l.addColorStop(1, z);
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * .2, -w, L * .75, -w * .95 + bend * .7, L, bend); g.bezierCurveTo(L * .75, w * .95 + bend * .7, L * .2, w, 0, 0); g.closePath();
  g.fillStyle = l; g.fill(); g.strokeStyle = 'rgba(24, 14, 30, .55)'; g.lineWidth = .9; g.stroke();
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * .6, bend * .3, L * .94, bend * .9); g.strokeStyle = 'rgba(255, 250, 236, .8)'; g.lineWidth = 1; g.stroke();
  // надрывы бородки
  g.strokeStyle = 'rgba(24, 14, 30, .3)'; g.lineWidth = .8;
  for (const [q, s] of [[.38, 1], [.52, -1], [.68, 1], [.8, -1]]) { g.beginPath(); g.moveTo(L * q, bend * q * q); g.lineTo(L * (q + .13), s * w * .62 + bend * q); g.stroke(); }
}

/** Затухающее качание: быстро в начале, стихает к концу. @param {number} q @param {number} n сколько раз */
export const shake = (q, n) => Math.sin(q * n * TAU) * (1 - q) ** 1.5;
/** Рамка портрета, чтобы рисовать внутри неё. @param {G} g @param {number} w @param {number} h */
export const frame = (g, w, h) => { g.beginPath(); g.roundRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4, 11 * w / 118); };
/** @param {G} g @param {number} x @param {number} y @param {number} r @param {string} c */
export const ball = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
/** Портрет на холсте в точке. @param {Bag} b @param {G} g @param {number} x @param {number} y @param {number} [sx] @param {number} [sy] @param {number} [r] */
export const put = (b, g, x, y, sx = 1, sy = sx, r = 0) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(sx, sy); g.drawImage(b.card, -b.p.w / 2, -b.p.h / 2, b.p.w, b.p.h); g.restore(); };

/** Кубик к6 в полразворота: сверху его число. @param {G} g @param {number} x @param {number} y @param {number} s @param {number} r @param {number[]} f верх, левая и правая грань @param {number} hot */
export function cube(g, x, y, s, r, f, hot) {
  const c = Math.cos(Math.PI / 6), u = .5;
  /** @type {[number, number, number, number, string, string][]} */
  const faces = [[c, u, -c, u, '#fff8e6', '#ffd58a'], [c, u, 0, 1, '#d6c7ea', '#ff9b4e'], [c, -u, 0, 1, '#a394c0', '#e8642c']];
  const at = [[0, -1], [-c, -u], [0, 0]], DOT = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 1, 2, 6, 7, 8]];
  g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.lineJoin = 'round';
  g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU - Math.PI / 2; g.lineTo(Math.cos(a), Math.sin(a)); } g.closePath(); g.strokeStyle = '#1a1422'; g.lineWidth = .16; g.stroke();
  faces.forEach(([ax, ay, bx, by, cold, warm], i) => {
    g.save(); g.transform(ax, ay, bx, by, at[i][0], at[i][1]);
    g.beginPath(); g.rect(0, 0, 1, 1); g.fillStyle = cold; g.fill(); if (hot > 0) { g.globalAlpha = hot; g.fillStyle = warm; g.fill(); g.globalAlpha = 1; } g.strokeStyle = 'rgba(26, 20, 34, .55)'; g.lineWidth = .035; g.stroke();
    g.fillStyle = hot > .5 ? '#7a2408' : '#33264a';
    for (const n of DOT[f[i]]) { g.beginPath(); g.arc(.24 + (n % 3) * .26, .24 + Math.floor(n / 3) * .26, .095, 0, TAU); g.fill(); }
    g.restore();
  });
  g.restore();
}

/** Кубик к20 с числом. fill 0–1: сколько его залило свинцом снизу. @param {G} g @param {number} x @param {number} y @param {number} s @param {number} r @param {string} n @param {number} fill */
export function d20(g, x, y, s, r, n, fill) {
  const P = Array.from({ length: 6 }, (_, i) => { const a = i / 6 * TAU - Math.PI / 2; return [Math.cos(a), Math.sin(a)]; }), T = [[0, -.58], [.52, .34], [-.52, .34]];
  const tri = [[P[5], P[0], T[0]], [P[0], P[1], T[0]], [P[1], T[0], T[1]], [P[1], P[2], T[1]], [P[2], P[3], T[1]], [P[3], T[1], T[2]], [P[3], P[4], T[2]], [P[4], P[5], T[2]], [P[5], T[0], T[2]], [T[0], T[1], T[2]]];
  const tone = ['#b8a4ec', '#8a74cc', '#9d88dc', '#6a57a8', '#54438c', '#6a57a8', '#7b68ba', '#9d88dc', '#c9b9f4', '#e2d8fb'], lead = ['#aab0ba', '#7c838e', '#8f96a2', '#636a75', '#4e545e', '#636a75', '#747b87', '#8f96a2', '#bcc2cb', '#d2d6dc'];
  const face = (/** @type {string[]} */ c) => tri.forEach((q, i) => { g.beginPath(); q.forEach(([X, Y], j) => (j ? g.lineTo(X, Y) : g.moveTo(X, Y))); g.closePath(); g.fillStyle = c[i]; g.fill(); g.strokeStyle = 'rgba(30, 20, 50, .5)'; g.lineWidth = .03; g.stroke(); });
  g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.lineJoin = 'round';
  g.beginPath(); P.forEach(([X, Y]) => g.lineTo(X, Y)); g.closePath(); g.strokeStyle = '#1a1422'; g.lineWidth = .13; g.stroke();
  face(tone);
  // уровень металла всегда ровный: как бы кубик ни лежал
  if (fill > 0) { g.save(); g.beginPath(); P.forEach(([X, Y]) => g.lineTo(X, Y)); g.closePath(); g.clip(); g.rotate(-r); g.beginPath(); g.rect(-1.2, 1.05 - 2.1 * fill, 2.4, 2.4); g.clip(); g.rotate(r); face(lead); g.restore(); }
  g.fillStyle = '#33205e'; g.font = '700 .56px Georgia, serif'; g.font = '700 56px Georgia, serif'; g.scale(.01, .01); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 0, 6);
  g.restore();
}
/** Удар о лист: пыль, вздрогнули соседи. @param {Bag} b @param {{x: number, y: number}} c @param {number} push @param {number} [r] */
export function thud(b, c, push, r = 30) {
  shove(b.S, c, { push, far: 150, skip: (n) => n === b.pic });
  for (let i = 0; i < 18; i++) { const f = rnd(0, TAU); b.F.puff('dust', c.x + Math.cos(f) * r, c.y + Math.sin(f) * r * .35, Math.cos(f) * rnd(70, 210), Math.sin(f) * rnd(20, 80), 5, rnd(11, 20), rnd(.25, .5), { a: .8, lo: true }); }
}
export { inn, out, press };
