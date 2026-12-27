// Вещи паладина (заход 3, порция 5.5): кадило, витражная роза, меч палача, сургуч, шлем, трон, ограда турнира, латная перчатка, зеркало,
// лавр, сигнальный огонь, межевой камень, прореха. Их рисуют сцены (paladin.js, paladin-oaths.js), раненый (paladin-hurt.js) и броски.
// Углы и меры: вещь стоит на нуле и растёт вверх либо лежит вдоль оси x, как сказано у каждой.
import { clamp, inn, mix, out, part, rnd } from '../kit.js';
import { at, ink, poly, TAU } from './bard-draw.js';
import { hash, leaf } from './druid-draw.js';
import { ribbon } from './sorcerer-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
export const DARK = '#17141f';

// ── ОБЩЕЕ ДЛЯ СЦЕН ЧАСТИ ──

/** Остальные плитки. @param {World} w @param {Tile[]} skip */
export const rest = (w, ...skip) => w.list.filter((p) => p.el !== w.me.el && !skip.some((s) => s.el === p.el)).map((p) => p.el);
/** Элемент едет по формуле f от T0 до T1; в конце он дома. @param {World} w @param {Element} el @param {number} T0 @param {number} T1 @param {(t: number) => Keyframe} f @param {number} [n] */
export const ride = (w, el, T0, T1, f, n = 30) => w.S.move(el, [...Array.from({ length: n }, (_, i) => f(mix(T0, T1, i / n))), { transform: 'none', filter: 'none' }], { delay: T0, duration: T1 - T0, easing: 'linear' });
/** Горб: 0, 1, 0 между a и b. @param {number} t @param {number} a @param {number} b */
export const hump = (t, a, b) => Math.sin(part(t, a, b) * Math.PI);
/** Поднялось к b, стоит, опустилось от c к d. @param {number} t @param {number} a @param {number} b @param {number} c @param {number} d */
export const hill = (t, a, b, c, d) => out(part(t, a, b), 1.8) * (1 - inn(part(t, c, d), 1.7));
/** Перелёт с качком на месте. @param {number} q */
export const over = (q) => (q <= 0 ? 0 : q >= 1 ? 1 : 1 - (1 - q) ** 2.6 * Math.cos(q * 7));
export const css = (/** @type {number} */ x, /** @type {number} */ y, r = 0, sx = 1, sy = sx) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
/** @param {number} n @param {(q: number) => P} f @param {number} [a] @param {number} [b] @returns {P[]} */
export const line = (n, f, a = 0, b = 1) => Array.from({ length: n + 1 }, (_, i) => f(mix(a, b, i / n)));
/** Крошки во все стороны. @param {World} w @param {number} x @param {number} y @param {number} n @param {string} c @param {number} v @param {any} [o] */
export const burst = (w, x, y, n, c, v, o) => { for (let i = n; i--;) { const a = rnd(0, TAU), s = rnd(.2, 1) * v; w.F.spark(x, y, Math.cos(a) * s, Math.sin(a) * s, c, { fall: 180, life: rnd(.22, .55), ...o }); } };
/** Пыль из-под того, что встало на лист. @param {World} w @param {number} x @param {number} y @param {number} W @param {number} n */
export const dust = (w, x, y, W, n) => { for (let i = n; i--;) { const s = i % 2 ? 1 : -1; w.F.puff('dust', x + s * W * rnd(.2, .5), y, s * rnd(30, 150), rnd(-40, 0), 4 * w.k, rnd(9, 17) * w.k, rnd(.25, .45), { a: .7 }); } };
/** Куда на этом поле больше места. @param {World} w @param {Tile} [p] */
export const free = (w, p = w.me) => (p.x < w.view.x ? 1 : -1);
/** Вещь встаёт из плитки: вверх, а если над ней тесно, вниз. Возвращает знак и сколько есть места. @param {World} w @param {Tile} p @param {number} need @returns {{m: number, h: number}} */
export function room({ view: v }, p, need) { const up = p.t - v.t - 4, low = v.t + v.h - p.t - p.h - 4; return up >= need || up >= low ? { m: -1, h: clamp(up, need * .55, need) } : { m: 1, h: clamp(low, need * .55, need) }; }
/** Рисовать по обе стороны плитки, но не на ней: вещь позади неё. @param {G} g @param {Tile} p @param {number} pad @param {() => void} f */
export function behind(g, p, pad, f) { g.save(); g.beginPath(); g.rect(-9999, -9999, 19998, 19998); g.roundRect(p.l - pad, p.t - pad, p.w + pad * 2, p.h + pad * 2, 9); g.clip('evenodd'); f(); g.restore(); }
/** Переход цветов вдоль отрезка. @param {G} g @param {number} x0 @param {number} y0 @param {number} x1 @param {number} y1 @param {string[]} c */
export const wash = (g, x0, y0, x1, y1, c) => { const l = g.createLinearGradient(x0, y0, x1, y1); c.forEach((v, i) => l.addColorStop(i / (c.length - 1), v)); return l; };
/** Ломаная рана поперёк плитки, в долях её размера. */
export const CUT = /** @type {P[]} */ ([[-.42, .2], [-.27, -.06], [-.12, .13], [.04, -.2], [.18, .02], [.3, -.26], [.43, -.12]]);

export const GOLD = ['#7a4d18', '#f1c469', '#fff4d2', '#fffaf0'], IRON = ['#0f0d15', '#4c4f5e', '#9aa1b4', '#7d1f26'];

// ── ПАЛАДИН ──

/** Кадило: кольцо в нуле, чаша висит вниз. @param {G} g @param {number} s @param {number} glow */
export function censer(g, s, glow) {
  g.strokeStyle = DARK; g.lineWidth = 2.6; for (const c of [DARK, '#d9a94e']) { g.strokeStyle = c; g.lineWidth = c === DARK ? 3.4 : 1.6; for (const m of [-1, 0, 1]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(m * s * .8, s * 1.5); g.stroke(); } }
  g.beginPath(); g.moveTo(-s * .84, s * 1.5); g.bezierCurveTo(-s * 1.05, s * 2.7, s * 1.05, s * 2.7, s * .84, s * 1.5); g.closePath(); ink(g, wash(g, -s, 0, s, 0, ['#8a5a20', '#f6d391', '#b57a2c', '#6e4417']), 1.7);
  g.beginPath(); g.moveTo(-s * .9, s * 1.5); g.quadraticCurveTo(-s * .72, s * .72, 0, s * .6); g.quadraticCurveTo(s * .72, s * .72, s * .9, s * 1.5); g.closePath(); ink(g, wash(g, -s, 0, s, 0, ['#a06a26', '#fff0c4', '#c98f3e', '#7a4d18']), 1.7);
  // прорези, в них угли
  for (const m of [-1, 0, 1]) { g.beginPath(); g.ellipse(m * s * .4, s * 1.18, s * .13, s * .22, m * .2, 0, TAU); ink(g, `rgb(255, ${Math.round(120 + 90 * glow)}, 60)`, 1, '#5a2a10'); }
  g.beginPath(); g.roundRect(-s * 1.02, s * 1.42, s * 2.04, s * .24, 2); ink(g, '#ffe1a0', 1.3);
  g.beginPath(); g.ellipse(0, s * 2.5, s * .34, s * .14, 0, 0, TAU); ink(g, '#8a5a20', 1.3);
}

/** Дымный завиток: снизу плотный, к концу тает. @param {G} g @param {P[]} pts @param {number} w @param {string} rgb @param {number} a */
export function wreath(g, pts, w, rgb, a) {
  if (a <= .01 || pts.length < 3) return;
  const [x0, y0] = pts[0], [x1, y1] = pts[pts.length - 1];
  for (const [z, b] of [[1.9, .26], [1, .62], [.42, .9]]) { ribbon(g, pts, (q) => w * z * Math.sin(clamp(q * .86 + .14) * Math.PI) ** .7); const l = g.createLinearGradient(x0, y0, x1, y1 + .01); l.addColorStop(0, `rgba(${rgb}, ${a * b})`); l.addColorStop(1, `rgba(${rgb}, ${a * b * .12})`); g.fillStyle = l; g.fill(); }
}

/** Рваная рана на плитке; open — насколько разошлась. @param {G} g @param {Tile} p @param {number} open @param {string[]} c край, нутро, жар @param {P[]} [cut] */
export function gash(g, p, open, c, cut = CUT) {
  if (open <= .01) return;
  const pts = /** @type {P[]} */ (cut.map(([x, y]) => [p.x + x * p.w, p.y + y * p.h])), n = pts.length - 1;
  for (const [w, col] of /** @type {[number, string][]} */ ([[.15, c[0]], [.095, c[1]], [.035, c[2]]])) { ribbon(g, pts, (q) => p.h * w * open * Math.sin(clamp(q * .92 + .04) * Math.PI) ** .6 * (1 + .35 * Math.sin(q * n * 5))); g.fillStyle = col; g.fill(); }
}

// ── ПРЕДАННОСТЬ ──

const PANE = ['#2f6fd6', '#d8433f', '#f2b93c', '#3fa870', '#8a4fd0', '#46b6dc'];
const LIGHT = ['88, 150, 255', '255, 96, 84', '255, 206, 96', '96, 226, 158', '190, 130, 255', '110, 224, 255'];
/** Стёкла одного лепестка витражной розы, лепесток смотрит вдоль x: сердцевидное у середины, стрельчатое и круглое у края. @param {G} g @param {number} r @param {(j: number, path: () => void) => void} put */
function panes(g, r, put) {
  put(0, () => { g.moveTo(r * .3, 0); g.bezierCurveTo(r * .36, -r * .1, r * .5, -r * .135, r * .6, -r * .125); g.quadraticCurveTo(r * .64, 0, r * .6, r * .125); g.bezierCurveTo(r * .5, r * .135, r * .36, r * .1, r * .3, 0); });
  put(2, () => { g.moveTo(r * .655, -r * .125); g.quadraticCurveTo(r * .8, -r * .2, r * .915, 0); g.quadraticCurveTo(r * .8, r * .2, r * .655, r * .125); g.quadraticCurveTo(r * .69, 0, r * .655, -r * .125); });
  put(4, () => { const b = TAU / 24; g.arc(Math.cos(b) * r * .885, Math.sin(b) * r * .885, r * .058, 0, TAU); });
}
/** Витражная роза вокруг нуля: open 0…1 — лепестки встают по кругу, lit — солнце за ней. @param {G} g @param {number} r @param {number} open @param {number} lit @param {number} a */
export function roseWindow(g, r, open, lit, a) {
  const N = 12, half = TAU / N / 2;
  for (let i = 0; i < N; i++) {
    const z = out(clamp(open * N * .62 - i * .52), 2); if (z <= 0) continue;
    // свинцовый переплёт с тонким золотым ободом, в нём цветные стёкла: у обода темнее, к середине солнце
    at(g, 0, 0, a + i / N * TAU, z, z, () => {
      g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r, -half * 1.02, half * 1.02); g.closePath(); g.fillStyle = '#241f33'; g.fill(); for (const [q, w] of [[.985, r * .034], [.27, r * .022]]) { g.beginPath(); g.arc(0, 0, r * q, -half * 1.03, half * 1.03); g.strokeStyle = '#d9a94e'; g.lineWidth = w; g.stroke(); }
      panes(g, r, (j, path) => { g.beginPath(); path(); g.closePath(); g.fillStyle = PANE[(i + j) % 6]; g.fill(); if (lit > 0) { const l = g.createRadialGradient(r * .6, 0, 0, r * .6, 0, r * .4); l.addColorStop(0, `rgba(255, 250, 226, ${.62 * lit})`); l.addColorStop(1, `rgba(255, 240, 190, ${.12 * lit})`); g.fillStyle = l; g.fill(); } g.strokeStyle = 'rgba(255, 236, 190, .4)'; g.lineWidth = .8; g.stroke(); });
    });
  }
  const c = clamp(open * 3); if (c > 0) { g.beginPath(); g.arc(0, 0, r * .25 * c, 0, TAU); g.fillStyle = '#241f33'; g.fill(); for (let i = 0; i < 6; i++) at(g, 0, 0, i / 6 * TAU - a, 1, 1, () => { g.beginPath(); g.moveTo(r * .03 * c, 0); g.quadraticCurveTo(r * .14 * c, -r * .1 * c, r * .22 * c, 0); g.quadraticCurveTo(r * .14 * c, r * .1 * c, r * .03 * c, 0); g.fillStyle = i % 2 ? '#fff0c4' : '#f6b84a'; g.fill(); }); }
}
/** Та же роза, лёгшая светом на лист: одни цветные пятна, края мягкие. @param {G} g @param {number} r @param {number} a @param {number} al */
export function roseGlow(g, r, a, al) {
  g.save(); g.globalCompositeOperation = 'lighter'; for (const [w, o] of [[r * .06, .2], [0, .46]]) for (let i = 0; i < 12; i++) at(g, 0, 0, a + i / 12 * TAU, 1, 1, () => panes(g, r, (j, path) => { g.beginPath(); path(); g.closePath(); if (w) { g.strokeStyle = `rgba(${LIGHT[(i + j) % 6]}, ${o * al})`; g.lineJoin = 'round'; g.lineWidth = w; g.stroke(); } else { g.fillStyle = `rgba(${LIGHT[(i + j) % 6]}, ${o * al})`; g.fill(); } })); g.restore();
}

// ── МЩЕНИЕ ──

/** Меч палача вдоль x: гарда в нуле, конец тупой, на L. heat — накал клинка. @param {G} g @param {number} L @param {number} b @param {number} heat */
export function headsman(g, L, b, heat) {
  const body = () => { g.beginPath(); g.moveTo(0, -b * .8); g.lineTo(L - b * .9, -b); g.quadraticCurveTo(L + b * .2, -b * .8, L, 0); g.quadraticCurveTo(L + b * .2, b * .8, L - b * .9, b); g.lineTo(0, b * .8); g.closePath(); };
  body(); ink(g, '#474d5c', 1.7); g.beginPath(); g.moveTo(0, -b * .8); g.lineTo(L - b * .9, -b); g.lineTo(L, 0); g.lineTo(0, 0); g.closePath(); g.fillStyle = '#8d95a8'; g.fill();
  if (heat > 0) { body(); const l = g.createLinearGradient(0, 0, L, 0); l.addColorStop(0, `rgba(120, 18, 24, ${.3 * heat})`); l.addColorStop(.5, `rgba(214, 40, 26, ${heat ** 1.5})`); l.addColorStop(1, `rgba(255, ${Math.round(70 + 130 * heat)}, ${Math.round(30 + 90 * heat)}, ${heat ** .7})`); g.fillStyle = l; g.fill(); }
  g.beginPath(); g.roundRect(L * .1, -b * .16, L * .56, b * .32, b * .16); g.fillStyle = 'rgba(30, 22, 34, .55)'; g.fill();
  for (const m of [0, 1, 2]) { g.beginPath(); g.arc(L * .8 + (m - 1) * b * .5, m === 1 ? b * .26 : -b * .26, b * .14, 0, TAU); g.fillStyle = '#2a1a22'; g.fill(); }
  g.beginPath(); g.roundRect(-b * 4.6, -b * .36, b * 4.6, b * .72, 2); ink(g, '#5c1a20', 1.4); g.beginPath(); g.roundRect(-b * .5, -b * 2.1, b * .9, b * 4.2, 2); ink(g, '#8d6a34', 1.5); g.beginPath(); g.arc(-b * 5, 0, b * .72, 0, TAU); ink(g, '#8d6a34', 1.5);
}

/** Сургучная лепёшка вокруг нуля с потёками. s — радиус, hot — горячая, deep — оттиск. @param {G} g @param {number} s @param {number} hot @param {number} deep */
export function wax(g, s, hot, deep) {
  const N = 18, edge = Array.from({ length: N }, (_, i) => { const a = i / N * TAU, r = s * (1 + .13 * Math.sin(i * 2.3) + .09 * Math.sin(i * 5.1)); return [Math.cos(a) * r, Math.sin(a) * r * .94]; });
  const blob = () => { g.beginPath(); edge.forEach(([x, y], i) => { const [u, v] = edge[(i + 1) % N]; if (!i) g.moveTo((edge[N - 1][0] + x) / 2, (edge[N - 1][1] + y) / 2); g.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2); }); g.closePath(); };
  blob(); const l = g.createRadialGradient(-s * .3, -s * .4, 0, 0, 0, s * 1.2); l.addColorStop(0, hot > .5 ? '#ffb08a' : '#e2574f'); l.addColorStop(.5, hot > .5 ? '#ee4030' : '#b7232b'); l.addColorStop(1, '#6d0f1c'); ink(g, l, 1.8, '#3a0811');
  if (deep > 0) { // оттиск: меч на щите
    g.save(); g.globalAlpha *= deep; g.beginPath(); g.arc(0, 0, s * .72, 0, TAU); g.strokeStyle = '#6d0f1c'; g.lineWidth = s * .1; g.stroke(); g.strokeStyle = 'rgba(255, 176, 150, .8)'; g.lineWidth = s * .035; g.beginPath(); g.arc(s * .02, s * .04, s * .72, .2, 2.6); g.stroke();
    for (const [dx, dy, c, lw] of /** @type {[number, number, string, number][]} */ ([[0, 0, '#5a0a16', .15], [.03, .05, '#ff9c86', .045]])) { g.strokeStyle = c; g.lineWidth = s * lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(s * dx, s * (dy - .5)); g.lineTo(s * dx, s * (dy + .5)); g.moveTo(s * (dx - .26), s * (dy + .16)); g.lineTo(s * (dx + .26), s * (dy + .16)); g.stroke(); } g.restore();
  }
}
/** Печатка с ручкой: матрица в нуле, ручка вверх. @param {G} g @param {number} s */
export function stamp(g, s) {
  g.beginPath(); g.moveTo(-s * .3, -s * .3); g.bezierCurveTo(-s * .16, -s * 1.1, -s * .6, -s * 1.5, 0, -s * 1.9); g.bezierCurveTo(s * .6, -s * 1.5, s * .16, -s * 1.1, s * .3, -s * .3); g.closePath(); ink(g, wash(g, -s * .5, 0, s * .5, 0, ['#4a1c1e', '#a2453c', '#5c2224']), 1.6);
  g.beginPath(); g.roundRect(-s * .72, -s * .36, s * 1.44, s * .4, s * .1); ink(g, wash(g, -s * .7, 0, s * .7, 0, ['#8a5a20', '#ffe6a6', '#a06a26']), 1.6);
}

/** Крыло из мечей, плечо в нуле, раскинуто вправо. open — сколько клинков вышло (0…1), beat — взмах (−1 вверх, 1 вниз). @param {G} g @param {number} L @param {number} open @param {number} beat */
export function bladeWing(g, L, open, beat) {
  const N = 8;
  for (let i = 0; i < N; i++) {
    const q = i / (N - 1), z = out(clamp(open * N * .8 - i * .77), 3); if (z <= 0) continue;
    const a = mix(-1.02, .72, q) + beat * mix(.62, .2, q), l = L * mix(1, .46, q) * z, b = L * .05;
    at(g, q * -L * .05, q * L * .13, a, 1, 1, () => {
      g.beginPath(); g.moveTo(0, -b * .7); g.lineTo(l * .84, -b); g.lineTo(l, 0); g.lineTo(l * .84, b); g.lineTo(0, b * .7); g.closePath(); ink(g, '#8b94a8', 1.4); g.beginPath(); g.moveTo(0, -b * .7); g.lineTo(l * .84, -b); g.lineTo(l, 0); g.lineTo(0, 0); g.closePath(); g.fillStyle = '#eff3f9'; g.fill();
      g.beginPath(); g.moveTo(l * .1, 0); g.lineTo(l * .8, 0); g.strokeStyle = '#d6322f'; g.lineWidth = b * .34; g.stroke(); g.beginPath(); g.roundRect(-b * .5, -b * 1.5, b, b * 3, 1.5); ink(g, '#b98a3e', 1.1);
    });
  }
}

// ── КЛЯТВОПРЕСТУПНИК ──

/** Череп, подбородок в нуле, рост s. jaw — открыта пасть, eye — огонь в глазах [цвет, сила]. @param {G} g @param {number} s @param {number} jaw @param {string} eye @param {number} lit */
export function skull(g, s, jaw, eye, lit) {
  const j = jaw * s * .2;
  g.beginPath(); g.moveTo(-s * .24, -s * .3 + j); g.lineTo(-s * .2, j - s * .02); g.quadraticCurveTo(0, j + s * .06, s * .2, j - s * .02); g.lineTo(s * .24, -s * .3 + j); g.closePath(); ink(g, '#b9ae96', 1.7);
  g.beginPath(); g.moveTo(-s * .21, -s * .2); g.lineTo(-s * .34, -s * .42); g.bezierCurveTo(-s * .52, -s * 1.02, s * .52, -s * 1.02, s * .34, -s * .42); g.lineTo(s * .21, -s * .2); g.closePath(); ink(g, wash(g, 0, -s, 0, -s * .2, ['#f6efdc', '#d8ccb0', '#a3957a']), 1.8);
  g.fillStyle = '#1d1626'; for (const m of [-1, 1]) { g.beginPath(); g.ellipse(m * s * .155, -s * .47, s * .105, s * .115, m * .25, 0, TAU); g.fill(); } g.beginPath(); g.moveTo(0, -s * .37); g.lineTo(-s * .045, -s * .28); g.lineTo(s * .045, -s * .28); g.closePath(); g.fill();
  g.strokeStyle = '#3a3044'; g.lineWidth = 1.1; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * s * .07, -s * .27); g.lineTo(i * s * .07, -s * .19); g.stroke(); if (jaw > .1) { g.beginPath(); g.moveTo(i * s * .07, j - s * .22); g.lineTo(i * s * .07, j - s * .15); g.stroke(); } }
  if (lit > .02) for (const m of [-1, 1]) { const x = m * s * .155, y = -s * .47, l = g.createRadialGradient(x, y, 0, x, y, s * .2); l.addColorStop(0, `rgba(255, 255, 255, ${lit})`); l.addColorStop(.28, `rgba(${eye}, ${lit})`); l.addColorStop(1, `rgba(${eye}, 0)`); g.fillStyle = l; g.beginPath(); g.arc(x, y, s * .2, 0, TAU); g.fill(); }
}

/** Глухой ржавый шлем, низ в нуле, рост s; visor 0…1 — забрало поднято, внутри пусто и два угля. @param {G} g @param {number} s @param {number} visor @param {number} coal */
export function helm(g, s, visor, coal) {
  const W = s * .42, bucket = () => { g.beginPath(); g.moveTo(-W * .86, 0); g.lineTo(-W, -s * .5); g.bezierCurveTo(-W, -s * 1.06, W, -s * 1.06, W, -s * .5); g.lineTo(W * .86, 0); g.quadraticCurveTo(0, s * .12, -W * .86, 0); g.closePath(); };
  bucket(); ink(g, wash(g, -W, 0, W, 0, ['#2b2833', '#6a6876', '#3b3844', '#1c1a23']), 2);
  // темнота под забралом
  g.beginPath(); g.roundRect(-W * .78, -s * .6, W * 1.56, s * .5, s * .06); ink(g, '#120c18', 1.6);
  if (coal > 0) for (const m of [-1, 1]) { const x = m * W * .36, y = -s * .4, l = g.createRadialGradient(x, y, 0, x, y, s * .17); l.addColorStop(0, `rgba(255, 240, 214, ${coal})`); l.addColorStop(.25, `rgba(255, 92, 48, ${coal})`); l.addColorStop(1, 'rgba(180, 26, 30, 0)'); g.fillStyle = l; g.beginPath(); g.ellipse(x, y, s * .17, s * .12, m * .35, 0, TAU); g.fill(); }
  // само забрало: поворачивается на осях у висков
  const y = mix(-s * .6, -s * .95, visor), h = s * mix(.52, .2, Math.sin(visor * Math.PI * .5)); g.beginPath(); g.moveTo(-W * 1.02, y + h * .1); g.quadraticCurveTo(0, y - h * .16, W * 1.02, y + h * .1); g.lineTo(W * .8, y + h); g.quadraticCurveTo(0, y + h * 1.26, -W * .8, y + h); g.closePath(); ink(g, wash(g, -W, 0, W, 0, ['#45414e', '#8d8b98', '#565260', '#2a2731']), 1.9);
  g.fillStyle = '#120c18'; for (const m of [-1, 1]) { g.beginPath(); g.roundRect(m > 0 ? W * .1 : -W * .72, y + h * .26, W * .62, h * .1, 2); g.fill(); for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(m * W * (.2 + .18 * i), y + h * .7, W * .05, h * .08, 0, 0, TAU); g.fill(); } }
  for (const [x, z, r] of [[-.5, .16, .16], [.62, .5, .13], [.2, .92, .1], [-.7, .62, .1]]) { g.beginPath(); g.ellipse(x * W, y + z * h, W * r, h * r * .7, x, 0, TAU); g.fillStyle = 'rgba(158, 78, 36, .55)'; g.fill(); } // ржавчина
  for (const m of [-1, 1]) { g.beginPath(); g.arc(m * W * .98, -s * .56, s * .055, 0, TAU); ink(g, '#8d6a34', 1.4); }
  g.beginPath(); g.moveTo(-W * .1, -s * .92); g.lineTo(0, -s * 1.12); g.lineTo(W * .1, -s * .92); g.closePath(); ink(g, '#6a6876', 1.6);
}

/** Трон из шипов: сиденье в нуле, спинка вверх на h, ширина w; grow 0…1. @param {G} g @param {number} w @param {number} h @param {number} grow */
export function throne(g, w, h, grow) {
  for (let i = 0; i < 11; i++) { // от краёв к середине: средние выше и впереди
    const j = i % 2 ? 10 - (i >> 1) : i >> 1, u = j / 10 * 2 - 1, H = h * (1 - .62 * Math.abs(u) ** 1.4) * (.86 + .28 * hash(j + 3)) * out(clamp(grow * 1.7 - Math.abs(u) * .6), 2.4), x = u * w * .5, b = w * .075, tip = x + u * w * .12; if (H < 2) continue;
    g.beginPath(); g.moveTo(x - b, 4); g.lineTo(tip - b * .5, -H * .62); g.lineTo(tip + b * .4 * u, -H); g.lineTo(tip + b * .5, -H * .58); g.lineTo(x + b, 4); g.closePath(); ink(g, wash(g, 0, -H, 0, 0, ['#8a6ac4', '#4a3672', '#251a3d']), 1.6, '#0f0a1a'); g.beginPath(); g.moveTo(x - b * .5, 0); g.lineTo(tip + b * .1 * u, -H * .9); g.strokeStyle = 'rgba(206, 184, 255, .7)'; g.lineWidth = 1.2; g.stroke();
  }
}

// ── КОРОНА ──

/** Столбик ограды, низ в нуле; flag — цвет вымпела. @param {G} g @param {number} h @param {string} flag @param {number} t */
export function stake(g, h, flag, t) {
  g.beginPath(); g.roundRect(-h * .075, -h, h * .15, h, 2); ink(g, '#e9dcc0', 1.4); g.save(); g.clip(); g.fillStyle = flag; for (let i = 0; i < 3; i++) { g.save(); g.translate(0, -h * (.2 + i * .32)); g.rotate(-.5); g.fillRect(-h * .2, -h * .07, h * .4, h * .13); g.restore(); } g.restore();
  const s = Math.sin(t / 90) * h * .05; g.beginPath(); g.moveTo(h * .06, -h * .98); g.quadraticCurveTo(h * .34, -h * .98 + s, h * .66, -h * .8 + s * 2); g.quadraticCurveTo(h * .34, -h * .76 + s, h * .06, -h * .64); g.closePath(); ink(g, flag, 1.4); g.beginPath(); g.arc(0, -h * 1.02, h * .1, 0, TAU); ink(g, '#f1c469', 1.4);
}
/** Геральдический щит вокруг нуля, рост s. @param {G} g @param {number} s */
export function escutcheon(g, s) {
  const p = (/** @type {number} */ z) => { g.beginPath(); g.moveTo(-s * .42 * z, -s * .5 * z); g.quadraticCurveTo(0, -s * .42 * z, s * .42 * z, -s * .5 * z); g.bezierCurveTo(s * .46 * z, 0, s * .3 * z, s * .36 * z, 0, s * .56 * z); g.bezierCurveTo(-s * .3 * z, s * .36 * z, -s * .46 * z, 0, -s * .42 * z, -s * .5 * z); g.closePath(); };
  p(1); ink(g, '#e5b551', 1.9); p(.84); ink(g, '#27489a', 1.4); g.save(); p(.84); g.clip(); g.fillStyle = '#3d66c8'; g.fillRect(-s, -s, s, s * 2); g.restore();
  g.fillStyle = '#ffe6a6'; g.beginPath(); g.moveTo(-s * .24, s * .1); g.lineTo(-s * .28, -s * .2); g.lineTo(-s * .12, -s * .04); g.lineTo(0, -s * .28); g.lineTo(s * .12, -s * .04); g.lineTo(s * .28, -s * .2); g.lineTo(s * .24, s * .1); g.closePath(); g.fill(); g.strokeStyle = '#7a4d18'; g.lineWidth = 1.2; g.stroke();
}

// ── ПОКОРЕНИЕ ──

/** Зубец крепостной стены: основание в нуле, растёт вверх на h, ширина w. @param {G} g @param {number} w @param {number} h @param {number} fire */
export function merlon(g, w, h, fire) {
  g.beginPath(); g.rect(-w / 2, -h, w, h + 2); ink(g, wash(g, 0, -h, 0, 0, ['#5a5d6c', '#34343f', '#22212b']), 1.6); g.beginPath(); g.moveTo(-w * .56, -h); g.lineTo(-w * .3, -h * 1.26); g.lineTo(w * .3, -h * 1.26); g.lineTo(w * .56, -h); g.closePath(); ink(g, '#767b8c', 1.5);
  g.fillStyle = `rgb(${Math.round(70 + 185 * fire)}, ${Math.round(16 + 74 * fire)}, ${Math.round(20 + 20 * fire)})`; g.beginPath(); g.roundRect(-w * .09, -h * .78, w * .18, h * .5, w * .09); g.fill(); g.fillStyle = '#9aa1b4'; for (const m of [-1, 1]) { g.beginPath(); g.arc(m * w * .34, -h * .2, Math.max(1, w * .055), 0, TAU); g.fill(); }
}
/** Латный кулак, запястье в нуле, костяшки вверх, рост s; clench 0…1. @param {G} g @param {number} s @param {number} clench */
export function gauntletFist(g, s, clench) {
  g.beginPath(); g.moveTo(-s * .24, 0); g.lineTo(-s * .4, s * .46); g.lineTo(s * .4, s * .46); g.lineTo(s * .24, 0); g.closePath(); ink(g, wash(g, -s * .4, 0, s * .4, 0, ['#24232d', '#7b8092', '#33323d']), 1.8); g.beginPath(); g.moveTo(-s * .4, s * .3); g.lineTo(s * .4, s * .3); g.strokeStyle = '#a4262c'; g.lineWidth = s * .07; g.stroke();
  g.beginPath(); g.roundRect(-s * .34, -s * .46, s * .68, s * .52, s * .1); ink(g, wash(g, -s * .34, 0, s * .34, 0, ['#2d2c37', '#858a9c', '#3b3a46']), 1.8);
  for (let i = 0; i < 4; i++) { // пальцы из трёх пластин: распрямлены вверх, в кулаке загнуты вниз
    const x = (i - 1.5) * s * .172, len = s * [.5, .58, .55, .43][i], w = s * .155;
    for (let j = 0; j < 3; j++) { const u = mix(-s * .46 - len * (j + 1) / 3, [-s * .5, -s * .36, -s * .2][j], clench), h = mix(len / 3 + 2, s * .17, clench); g.beginPath(); g.roundRect(x - w / 2, u, w, h, w * .3); ink(g, ['#9aa1b4', '#7b8092', '#5b5f70'][j], 1.4); }
    g.beginPath(); g.moveTo(x - w * .3, -s * .5); g.lineTo(x, -s * mix(.5, .66, clench)); g.lineTo(x + w * .3, -s * .5); g.closePath(); ink(g, '#c9d0dd', 1.2);
  }
  at(g, s * mix(.36, .2, clench), -s * mix(.22, .12, clench), mix(-.75, -2.7, clench), 1, 1, () => { g.beginPath(); g.roundRect(0, -s * .09, s * .36, s * .18, s * .07); ink(g, '#8d93a6', 1.5); });
}

// ── ИСКУПЛЕНИЕ ──

/** Ножны вдоль x: устье в нуле, длина L. @param {G} g @param {number} L @param {number} b */
export function sheath(g, L, b) { g.beginPath(); g.moveTo(0, -b * 1.35); g.lineTo(L * .93, -b * 1.1); g.quadraticCurveTo(L * 1.04, 0, L * .93, b * 1.1); g.lineTo(0, b * 1.35); g.closePath(); ink(g, wash(g, 0, -b * 1.3, 0, b * 1.3, ['#a9c4dc', '#5f86ab', '#38597c']), 1.6); g.beginPath(); g.roundRect(-b * .3, -b * 1.6, b * 1.5, b * 3.2, 2); ink(g, '#e6edf5', 1.4); g.beginPath(); g.arc(L * .96, 0, b * .95, 0, TAU); ink(g, '#e6edf5', 1.4); }
/** Бант: две петли и два хвоста вокруг нуля; q — сколько завязан. @param {G} g @param {number} s @param {number} q @param {number} t */
export function bow(g, s, q, t) {
  const c = ['#ffffff', '#d6e4f2'], f = Math.sin(t / 170) * .12; g.lineCap = 'round';
  for (const m of [-1, 1]) { at(g, 0, 0, m * (.85 + f), 1, 1, () => { for (const [w, k] of /** @type {[number, string][]} */ ([[s * .3, '#4b6580'], [s * .2, c[1]]])) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(m * s * .2, s * .55 * q, -m * s * .1, s * 1.15 * q); g.strokeStyle = k; g.lineWidth = w; g.stroke(); } }); }
  for (const m of [-1, 1]) at(g, 0, 0, m * -.18, m * q, q, () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(s * .4, -s * .75, s * 1.25, -s * .55, s * 1.05, 0); g.bezierCurveTo(s * 1.2, s * .4, s * .4, s * .3, 0, 0); g.closePath(); ink(g, c[0], 1.5, '#4b6580'); g.beginPath(); g.ellipse(s * .66, -s * .1, s * .22, s * .15, -.2, 0, TAU); ink(g, '#a9c4dc', 1, '#4b6580'); });
  g.beginPath(); g.roundRect(-s * .22, -s * .22, s * .44, s * .44, s * .12); ink(g, c[0], 1.5, '#4b6580');
}
/** Круглое зеркало на ручке, середина стекла в нуле. face — разворот от ребра (0) к лицу (1). @param {G} g @param {number} r @param {number} face @param {number} lit */
export function mirror(g, r, face, lit) {
  g.beginPath(); g.roundRect(-r * .13, r * .95, r * .26, r * .95, r * .12); ink(g, '#a9b9cc', 1.5); const w = Math.max(.08, face);
  g.beginPath(); g.ellipse(0, 0, r * 1.14 * w, r * 1.14, 0, 0, TAU); ink(g, '#e6edf5', 1.8, '#4b6580'); g.beginPath(); g.ellipse(0, 0, r * .92 * w, r * .92, 0, 0, TAU); const l = g.createLinearGradient(-r * w, -r, r * w, r); l.addColorStop(0, '#f8fcff'); l.addColorStop(.5, lit > .4 ? '#ffe9a8' : '#9cc0dc'); l.addColorStop(1, lit > .4 ? '#fff6dc' : '#5f86ab'); ink(g, l, 1.4, '#4b6580');
}

// ── СЛАВА ──

/** Лавровая ветвь по дороге f(0…1), листья парами. @param {G} g @param {(q: number) => P} f @param {number} grow @param {number} r @param {number} n @param {number} t */
export function laurel(g, f, grow, r, n, t) {
  if (grow <= .02) return; const pts = line(24, f, 0, grow); g.lineCap = g.lineJoin = 'round'; for (const [w, c] of /** @type {[number, string][]} */ ([[r * .34, DARK], [r * .18, '#b98a3e']])) { poly(g, pts); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
  for (let i = 0; i < n; i++) { const q = (i + .5) / n, z = over(clamp((grow - q) / .14)); if (z <= .02) continue; const [x, y] = f(q), [u, v] = f(Math.min(1, q + .02)), a = Math.atan2(v - y, u - x); for (const m of [-1, 1]) at(g, x, y, a + m * (.62 + .05 * Math.sin(t / 190 + i)), z, z * m, () => leaf(g, r, m > 0 ? '#f4cf72' : '#c8953a', 'rgba(110, 66, 18, .6)')); if (i % 3 === 1) at(g, x, y, a, z, z, () => { g.beginPath(); g.arc(0, -r * .2, r * .16, 0, TAU); ink(g, '#fff0c4', 1); }); }
}

// ── СМОТРИТЕЛИ ──

/** Сигнальная чаша на ножке, низ в нуле. @param {G} g @param {number} s */
export function cresset(g, s) { g.beginPath(); g.rect(-s * .07, -s * .5, s * .14, s * .5); ink(g, '#5b6a86', 1.3); g.beginPath(); g.moveTo(-s * .4, -s * .72); g.quadraticCurveTo(0, -s * .2, s * .4, -s * .72); g.closePath(); ink(g, wash(g, -s * .4, 0, s * .4, 0, ['#2b3650', '#8796b4', '#3a4663']), 1.5); for (const m of [-1, 0, 1]) { g.beginPath(); g.moveTo(m * s * .28, -s * .58); g.lineTo(m * s * .34, -s * .95); g.strokeStyle = DARK; g.lineWidth = s * .12; g.stroke(); g.strokeStyle = '#8796b4'; g.lineWidth = s * .06; g.stroke(); } }
export const WATCH = ['#2a4fb8', '#5fa0ff', '#cfe6ff', '#ffffff'];

/** Межевой камень с глазом стража, низ в нуле, рост h. lit — глаз открыт. @param {G} g @param {number} h @param {number} lit */
export function bournstone(g, h, lit) {
  g.beginPath(); g.moveTo(-h * .26, 0); g.lineTo(-h * .3, -h * .7); g.quadraticCurveTo(-h * .2, -h * 1.02, h * .02, -h); g.quadraticCurveTo(h * .27, -h * .98, h * .28, -h * .66); g.lineTo(h * .25, 0); g.closePath(); ink(g, wash(g, -h * .3, 0, h * .3, 0, ['#8b94a8', '#5d667c', '#3a4256']), 1.7);
  if (lit > .03) { const y = -h * .58; g.beginPath(); g.moveTo(-h * .19, y); g.quadraticCurveTo(0, y - h * .2 * lit, h * .19, y); g.quadraticCurveTo(0, y + h * .2 * lit, -h * .19, y); g.closePath(); g.fillStyle = '#cfe6ff'; g.fill(); g.beginPath(); g.arc(0, y, h * .065 * lit, 0, TAU); g.fillStyle = '#2a4fb8'; g.fill(); }
  g.strokeStyle = `rgba(${lit > .5 ? '207, 230, 255' : '40, 48, 66'}, .8)`; g.lineWidth = 1.5; for (const y of [-.26, -.16]) { g.beginPath(); g.moveTo(-h * .15, h * y); g.lineTo(h * .13, h * y - h * .02); g.stroke(); }
}
/** Прореха в чужой план вдоль x, полудлина L; open 0…1; c — что за ней: глубина, середина, край. @param {G} g @param {number} L @param {number} H @param {number} open @param {string[]} c @param {number} t */
export function rent(g, L, H, open, c, t) {
  if (open <= .02) return; const N = 9, e = (/** @type {number} */ m) => Array.from({ length: N + 1 }, (_, i) => { const q = i / N; return [mix(-L, L, q), m * H * open * Math.sin(q * Math.PI) ** .8 * (1 + (i % 2 ? .3 : -.18))]; });
  poly(g, [...e(-1), ...e(1).reverse()], true); const l = g.createRadialGradient(0, 0, 0, 0, 0, L); l.addColorStop(0, c[1]); l.addColorStop(.75, c[0]); l.addColorStop(1, c[0]); ink(g, l, 2.4, c[2]);
  g.save(); g.clip(); g.fillStyle = c[2]; for (let i = 0; i < 9; i++) { const q = (hash(i) + t / 2600) % 1; g.globalAlpha = .85 * Math.sin(q * Math.PI); g.beginPath(); g.arc(mix(-L, L, hash(i + 20)), mix(H, -H, q), 1 + 1.6 * hash(i + 7), 0, TAU); g.fill(); } g.restore();
}
/** Скоба звёздного железа: стоит поперёк прорехи, середина в нуле, полувысота h. @param {G} g @param {number} h @param {number} glow */
export function cramp(g, h, glow) { g.lineCap = g.lineJoin = 'round'; for (const [w, c] of /** @type {[number, string][]} */ ([[h * .5, DARK], [h * .34, glow > .5 ? '#f4faff' : '#9fb8e6'], [h * .1, '#ffffff']])) { g.beginPath(); g.moveTo(-h * .3, -h); g.lineTo(0, -h * .92); g.lineTo(0, h * .92); g.lineTo(h * .3, h); g.strokeStyle = c; g.lineWidth = w; g.stroke(); } }
