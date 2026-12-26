// Общие рисунки части «Первый круг»: кадр сцены и вещи, которыми герой это делает. Сцены на листе — circle1.js.
import { clamp, mix, part } from '../kit.js';

/** @typedef {CanvasRenderingContext2D} G */
const TAU = Math.PI * 2, DARK = '#17141f';

/** Во сколько раз этот кадр длиннее шестидесятой доли секунды: частиц столько же и на медленном, и на быстром экране. */
let pace = 1;
/** Чаще или реже, чем раз в кадр. @param {number} n */
export const often = (n) => Math.random() < n * pace;
/** Сколько родить за этот кадр. @param {number} n */
export const times = (n) => Math.floor(n * pace) + (Math.random() < (n * pace) % 1 ? 1 : 0);
/** Сцена, которая знает длину своего кадра. @template {(w: any) => import('../holds/world.js').Play} T @param {T} make @returns {T} */
export const timed = (make) => /** @type {T} */ ((/** @type {any} */ w) => { const p = make(w), step = p.step; let last = 0; p.step = (t, o) => { pace = clamp((t - last) / 16.7, 0, 3); last = t; return step.call(p, t, o); }; return p; });

/** Обвести и залить. @param {G} g @param {string} fill @param {number} [lw] */
const ink = (g, fill, lw = 1.4) => { g.fillStyle = fill; g.fill(); g.strokeStyle = DARK; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); };

/** Золотой медальон с витком, который крутится. @param {G} g @param {number} x @param {number} y @param {number} r @param {number} a */
export function medal(g, x, y, r, a) {
  g.save(); g.translate(x, y);
  g.beginPath(); g.arc(0, 0, r, 0, TAU); ink(g, '#c98f3e', 1.6);
  g.beginPath(); g.arc(0, 0, r * .8, 0, TAU); g.fillStyle = '#f6d391'; g.fill();
  g.rotate(a); g.beginPath(); for (let i = 0; i <= 26; i++) { const q = i / 26, b = q * TAU * 2.1; g.lineTo(Math.cos(b) * r * .7 * q, Math.sin(b) * r * .7 * q); }
  g.strokeStyle = '#8a4a22'; g.lineWidth = r * .15; g.lineCap = 'round'; g.stroke(); g.restore();
  g.fillStyle = 'rgba(255, 252, 236, .9)'; g.beginPath(); g.ellipse(x - r * .42, y - r * .5, r * .22, r * .12, -.7, 0, TAU); g.fill();
}

/** Незнакомые знаки: ломаные в клетке от -1 до 1. */
const RUNES = [[[-.6, -.8, -.6, .8], [-.6, -.1, .6, -.8], [-.1, -.4, .6, .8]], [[-.7, .8, 0, -.8, .7, .8], [-.8, .1, .8, .1]], [[0, -.9, 0, .9], [-.7, -.4, 0, .2, .7, -.4]], [[-.6, -.8, .6, -.2, -.6, .4, .6, .8]], [[-.7, -.7, .7, -.7], [0, -.7, 0, .3], [-.6, .8, 0, .3, .6, .8]], [[-.5, .8, -.5, -.8, .6, -.3, -.5, .1], [.1, .5, .6, .8]], [[-.7, 0, 0, -.8, .7, 0, 0, .8, -.7, 0], [0, -.2, 0, .2]]];
/** Дощечка со знаком: flip от 0 (чужой знак) до 1 (наша буква), между ними она стоит ребром. @param {G} g @param {number} x @param {number} y @param {number} s @param {number} i @param {string} ch @param {number} flip @param {number} a */
export function letter(g, x, y, s, i, ch, flip, a) {
  const z = Math.max(.06, Math.abs(Math.cos(flip * Math.PI)));
  g.save(); g.translate(x, y); g.rotate(a); g.scale(z, 1);
  g.beginPath(); g.roundRect(-s * .46, -s * .58, s * .92, s * 1.16, s * .14); ink(g, flip > .5 ? '#f7ecd2' : '#b9a988', 1.3);
  if (flip > .5) { g.fillStyle = '#2b2130'; g.font = `700 ${(s * .86).toFixed(1)}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 0, s * .06); } else {
    g.strokeStyle = '#3d2c4a'; g.lineWidth = s * .1; g.lineCap = 'round';
    for (const l of RUNES[i % RUNES.length]) { g.beginPath(); for (let j = 0; j < l.length; j += 2) g.lineTo(l[j] * s * .3, l[j + 1] * s * .38); g.stroke(); }
  }
  g.restore();
}

/** Оттолкнулась, приземлилась вдали, оттолкнулась назад, дома. */
export const LEAP = [190, 530, 720, 1080];

/**
 * Путь «Прыжка» одним куском, чтобы плитка нигде не перескакивала: x — где она (0 дома, 1 вдали), q — ход прыжка, z — присела, way — куда прыгает (1 вдаль, −1 домой),
 * soft — 0 на земле и 1 в полёте: по нему плавно входят наклон и ноги. @param {number} t
 */
export function leap(t) {
  const [a, b, c, d] = LEAP, home = t >= (b + c) / 2, q = home ? part(t, c, d) : part(t, a, b), dip = (/** @type {number} */ l, /** @type {number} */ r) => Math.sin(part(t, l, r) * Math.PI);
  return { x: home ? 1 - q : q, q, y: Math.sin(q * Math.PI), z: dip(20, a) + dip(b, c), way: home ? -1 : 1, soft: clamp(Math.min(q, 1 - q) * 7) };
}

/** Нога кузнечика: бедро hx, hy, стопа fx, fy; колено выгнуто наружу. @param {G} g @param {number} hx @param {number} hy @param {number} fx @param {number} fy @param {number} L @param {number} s */
export function hopper(g, hx, hy, fx, fy, L, s) {
  const dx = fx - hx, dy = fy - hy, d = Math.min(L * 1.98, Math.hypot(dx, dy) || 1), h = Math.sqrt(Math.max(0, L * L - d * d / 4)), kx = hx + dx / 2 + s * h * Math.abs(dy / d) , ky = hy + dy / 2 - h * .55;
  g.lineCap = g.lineJoin = 'round';
  for (const [w, c] of /** @type {[number, string][]} */ ([[L * .5, DARK], [L * .39, '#7fae3f']])) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(hx, hy); g.lineTo(kx, ky); g.stroke(); }
  g.strokeStyle = '#b8dc70'; g.lineWidth = L * .11; g.beginPath(); g.moveTo(mix(hx, kx, .15), mix(hy, ky, .15) - 1); g.lineTo(mix(hx, kx, .85), mix(hy, ky, .85) - 1); g.stroke();
  for (const [w, c] of /** @type {[number, string][]} */ ([[L * .28, DARK], [L * .18, '#94c24c']])) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(kx, ky); g.lineTo(fx, fy); g.lineTo(fx + s * L * .22, fy); g.stroke(); }
}

/** Лисья мордочка, вид спереди: ear — уши (1 торчком, 0 прижаты), eye — глаза (0 зажмурился), bite — рот. @param {G} g @param {number} x @param {number} y @param {number} r @param {number} ear @param {number} eye @param {number} bite @param {number} a */
export function fox(g, x, y, r, ear, eye, bite, a) {
  g.save(); g.translate(x, y); g.rotate(a);
  for (const s of [-1, 1]) {
    g.save(); g.translate(s * r * .58, -r * .48); g.rotate(s * (1 - ear) * .8);
    g.beginPath(); g.moveTo(-r * .36, r * .2); g.quadraticCurveTo(s * r * .1, -r * .55, s * r * .3, -r * .92); g.quadraticCurveTo(r * .42, -r * .3, r * .36, r * .24); g.closePath(); ink(g, '#d9783a');
    g.beginPath(); g.moveTo(-r * .12, r * .06); g.lineTo(s * r * .24, -r * .6); g.lineTo(r * .18, r * .06); g.closePath(); g.fillStyle = '#4a2a2a'; g.fill(); g.restore();
  }
  g.beginPath(); g.moveTo(0, -r * .72); g.bezierCurveTo(r * .8, -r * .78, r * 1.12, -r * .1, r * .8, r * .2); g.quadraticCurveTo(r * .4, r * .66, 0, r * .86); g.quadraticCurveTo(-r * .4, r * .66, -r * .8, r * .2); g.bezierCurveTo(-r * 1.12, -r * .1, -r * .8, -r * .78, 0, -r * .72); g.closePath(); ink(g, '#e8894a', 1.6);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * r * .82, r * .1); g.quadraticCurveTo(s * r * .4, r * .1, s * r * .1, r * .52); g.lineTo(0, r * .8); g.quadraticCurveTo(s * r * .5, r * .56, s * r * .82, r * .1); g.fillStyle = '#fff0dc'; g.fill(); }
  for (const s of [-1, 1]) {
    const X = s * r * .4, Y = -r * .06;
    if (eye < .25) { g.strokeStyle = DARK; g.lineWidth = r * .1; g.lineCap = 'round'; g.beginPath(); g.arc(X, Y + r * .08, r * .15, Math.PI * 1.12, Math.PI * 1.88); g.stroke(); } else { g.fillStyle = DARK; g.beginPath(); g.ellipse(X, Y, r * .13, r * .18 * eye, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(X - r * .04, Y - r * .07 * eye, r * .05, 0, TAU); g.fill(); }
  }
  if (bite > 0) { g.fillStyle = '#6d2a2e'; g.beginPath(); g.ellipse(0, r * .72, r * .2, r * .2 * bite, 0, 0, TAU); g.fill(); }
  g.fillStyle = DARK; g.beginPath(); g.ellipse(0, r * .46, r * .15, r * .11, 0, 0, TAU); g.fill(); g.restore();
}

/** Птаха боком, смотрит вправо: wing — взмах (0 сложены), beak — раскрыт. Лапы в точке x, y. @param {G} g @param {number} x @param {number} y @param {number} r @param {number} dir @param {number} wing @param {number} beak @param {number} nod */
export function bird(g, x, y, r, dir, wing, beak, nod) {
  g.save(); g.translate(x, y); g.scale(dir, 1); g.lineCap = 'round';
  if (Math.abs(wing) < .05) { g.strokeStyle = '#8a5a34'; g.lineWidth = r * .12; for (const s of [-.15, .2]) { g.beginPath(); g.moveTo(r * s, -r * .4); g.lineTo(r * s, 0); g.stroke(); } }
  g.translate(0, -r * 1.05);
  g.beginPath(); g.moveTo(-r * .7, -r * .1); g.lineTo(-r * 1.75, -r * .36); g.lineTo(-r * 1.6, r * .12); g.closePath(); ink(g, '#4f6072', 1.2);
  g.beginPath(); g.ellipse(0, 0, r * .95, r * .72, -.25, 0, TAU); ink(g, '#6e8498', 1.3);
  g.beginPath(); g.ellipse(r * .3, r * .16, r * .6, r * .48, -.3, 0, TAU); g.fillStyle = '#e88f4e'; g.fill();
  g.save(); g.translate(r * .62, -r * .56); g.rotate(nod);
  for (const s of beak > .05 ? [-1, 1] : [0]) { g.save(); g.rotate(s * beak * .38); g.beginPath(); g.moveTo(r * .34, -r * .14); g.lineTo(r * .92, r * .02); g.lineTo(r * .34, r * .15); g.closePath(); ink(g, '#f0c04e', 1); g.restore(); }
  g.beginPath(); g.arc(0, 0, r * .5, 0, TAU); ink(g, '#6e8498', 1.3); g.beginPath(); g.arc(r * .14, r * .14, r * .3, 0, TAU); g.fillStyle = '#e88f4e'; g.fill();
  g.fillStyle = DARK; g.beginPath(); g.arc(r * .16, -r * .1, r * .11, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(r * .2, -r * .14, r * .04, 0, TAU); g.fill(); g.restore();
  g.save(); g.translate(-r * .1, -r * .12); g.rotate(wing); g.beginPath(); g.moveTo(r * .3, 0); g.quadraticCurveTo(-r * .2, -r * .5, -r * 1.2, r * .1); g.quadraticCurveTo(-r * .3, r * .55, r * .3, 0); g.closePath(); ink(g, '#43566a', 1.2); g.restore();
  g.restore();
}

/** Перо вдоль оси x, стержень выгнут на bend. @param {G} g @param {number} L @param {number} b полуширина @param {number} bend */
export function plume(g, L, b, bend) {
  const mid = (/** @type {number} */ q) => [(q - .5) * L, bend * 4 * q * (1 - q)], half = (/** @type {number} */ q) => b * Math.sin(Math.max(0, (q - .12) / .88) ** .8 * Math.PI) ** .6;
  g.beginPath(); for (let i = 3; i <= 24; i++) { const q = i / 24, [x, y] = mid(q); g.lineTo(x - (i % 5 === 0 ? b * .3 : 0), y - half(q)); } for (let i = 24; i >= 3; i--) { const q = i / 24, [x, y] = mid(q); g.lineTo(x - (i % 6 === 0 ? b * .4 : 0), y + half(q)); } g.closePath(); ink(g, '#f4f6fb', 1.3);
  g.strokeStyle = 'rgba(134, 152, 184, .75)'; g.lineWidth = 1; for (let i = 5; i < 23; i++) { const q = i / 24, [x, y] = mid(q), h = half(q) * .86; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + b * .55, y + s * h); g.stroke(); } }
  g.strokeStyle = '#a9b4c8'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 23; i++) { const [x, y] = mid(i / 24); g.lineTo(x, y); } g.stroke();
}

/** Двадцатигранник с числом. @param {G} g @param {number} x @param {number} y @param {number} r @param {number} a @param {string} n @param {number} luck 1 — золотой, 0 — потускнел */
export function d20(g, x, y, r, a, n, luck) {
  const P = (/** @type {number} */ i, /** @type {number} */ R, o = 0) => { const b = i / 6 * TAU - Math.PI / 2 + o; return [Math.cos(b) * R, Math.sin(b) * R]; }, tri = [0, 2, 4].map((i) => P(i, r * .62));
  g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(.../** @type {[number, number]} */ (P(i, r))); g.closePath(); ink(g, luck > .5 ? '#b5792f' : '#565262', 1.8);
  g.beginPath(); for (const [X, Y] of tri) g.lineTo(X, Y); g.closePath(); g.fillStyle = luck > .5 ? '#f3cd83' : '#8a8598'; g.fill();
  g.strokeStyle = 'rgba(23, 20, 31, .65)'; g.lineWidth = 1; tri.forEach(([X, Y], i) => { for (const j of [-1, 0, 1]) { g.beginPath(); g.moveTo(X, Y); g.lineTo(.../** @type {[number, number]} */ (P(i * 2 + j + 6, r))); g.stroke(); } }); g.stroke();
  g.fillStyle = DARK; g.font = `800 ${(r * .62).toFixed(1)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 0, r * .03); g.restore();
}

/** Метла: черенок от нуля вверх на L, прутья вниз; lean — куда их гнёт. @param {G} g @param {number} L @param {number} lean */
export function broom(g, L, lean) {
  const b = L * .17, h = L * .34;
  g.lineCap = 'round'; for (const [w, c] of /** @type {[number, string][]} */ ([[L * .075, DARK], [L * .045, '#a8743f']])) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L); g.stroke(); }
  g.beginPath(); g.moveTo(-b * .45, -2); g.quadraticCurveTo(-b * 1.1 + lean * .3, h * .5, -b * 1.25 + lean, h); g.lineTo(b * 1.25 + lean, h); g.quadraticCurveTo(b * 1.1 + lean * .3, h * .5, b * .45, -2); g.closePath(); ink(g, '#d9b45f', 1.4);
  g.strokeStyle = 'rgba(110, 74, 30, .8)'; g.lineWidth = 1; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * b * .18, 2); g.quadraticCurveTo(i * b * .42 + lean * .3, h * .5, i * b * .52 + lean, h - 1); g.stroke(); }
  g.beginPath(); g.roundRect(-b * .6, -3, b * 1.2, L * .06, 2); ink(g, '#a5413c', 1.2);
}

/** Ягода: ripe — от зелёной завязи до спелой; bite — сколько откусили. @param {G} g @param {number} x @param {number} y @param {number} r @param {number} ripe @param {number} [bite] */
export function berry(g, x, y, r, ripe, bite = 0) {
  if (r < .5) return;
  const c = (/** @type {number[]} */ a, /** @type {number[]} */ b) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], ripe))).join()})`;
  g.save(); g.translate(x, y);
  if (bite) { g.beginPath(); g.rect(-r * 2, -r * 2, r * 4, r * 4); for (const [X, Y] of [[.75, -.7], [1.05, -.05], [.7, .6]]) { g.moveTo(X * r + r * .62 * bite, Y * r); g.arc(X * r, Y * r, r * .62 * bite, 0, TAU); } g.clip('evenodd'); }
  g.beginPath(); g.arc(0, 0, r, 0, TAU); ink(g, c([120, 164, 70], [178, 34, 62]), Math.min(1.4, r * .22));
  g.beginPath(); g.arc(-r * .14, -r * .16, r * .68, 0, TAU); g.fillStyle = c([166, 204, 98], [226, 66, 88]); g.fill();
  if (bite) { g.fillStyle = '#ffd0c4'; g.beginPath(); g.ellipse(r * .2, 0, r * .3, r * .6, 0, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(255, 255, 255, .85)'; g.beginPath(); g.ellipse(-r * .36, -r * .42, r * .22, r * .13, -.7, 0, TAU); g.fill();
  g.fillStyle = '#4f7f34'; for (const a of [-.7, 0, .7]) { g.beginPath(); g.ellipse(Math.sin(a) * r * .34, -r * .98, r * .13, r * .34, a, 0, TAU); g.fill(); }
  g.restore();
}

/** Ледяной кристалл: основание в нуле, растёт вдоль x. @param {G} g @param {number} L @param {number} b */
export function icicle(g, L, b) {
  g.beginPath(); g.moveTo(-1, -b); g.lineTo(L * .72, -b * .62); g.lineTo(L, 0); g.lineTo(L * .72, b * .62); g.lineTo(-1, b); g.closePath(); g.fillStyle = '#8fbbe8'; g.fill();
  g.beginPath(); g.moveTo(-1, -b); g.lineTo(L * .72, -b * .62); g.lineTo(L, 0); g.lineTo(-1, -b * .1); g.closePath(); g.fillStyle = '#eef8ff'; g.fill();
  g.beginPath(); g.moveTo(-1, -b); g.lineTo(L * .72, -b * .62); g.lineTo(L, 0); g.lineTo(L * .72, b * .62); g.lineTo(-1, b); g.strokeStyle = 'rgba(36, 66, 116, .9)'; g.lineWidth = 1.1; g.lineJoin = 'round'; g.stroke();
}

/** След сапога: светлый, смотрит вдоль x. @param {G} g @param {number} s @param {number} a */
export function sole(g, s, a) {
  g.fillStyle = `rgba(255, 233, 184, ${a})`;
  g.beginPath(); g.ellipse(s * .3, 0, s * .52, s * .27, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(-s * .52, 0, s * .25, s * .21, 0, 0, TAU); g.fill();
  g.strokeStyle = `rgba(150, 96, 40, ${a * .7})`; g.lineWidth = 1.2; for (const x of [.04, .24, .44, .62]) { g.beginPath(); g.moveTo(s * x, -s * .17); g.lineTo(s * x, s * .17); g.stroke(); }
}
