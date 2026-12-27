// Вещи и духи барда: их рисуют и сцены на листе (bard.js), и броски (bard-rolls.js), чтобы одна и та же вещь везде была той же.
// Духи историй с того света все из одного вещества: бледно-бирюзовое, светлее к верху, внизу тает дымом.
import { clamp, inn, mix, out } from '../kit.js';

/** @typedef {CanvasRenderingContext2D} G */
export const TAU = Math.PI * 2, DARK = '#17141f';
/** Вещество духа: свет, тело, глубина, край. */
export const SOUL = { hi: '#f4fffc', mid: '#a9e6df', low: '#4f9aa3', edge: '#1d4650' };

/** Залить и обвести последний контур. @param {G} g @param {string | CanvasGradient} fill @param {number} [lw] @param {string} [line] */
export const ink = (g, fill, lw = 1.4, line = DARK) => { g.fillStyle = fill; g.fill(); if (lw) { g.strokeStyle = line; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); } };
/** Ломаная по точкам. @param {G} g @param {number[][]} pts @param {boolean} [shut] */
export const poly = (g, pts, shut = false) => { g.beginPath(); for (const [x, y] of pts) g.lineTo(x, y); if (shut) g.closePath(); };
/** Рисовать в своих осях. @param {G} g @param {number} x @param {number} y @param {number} a @param {number} sx @param {number} sy @param {() => void} f */
export const at = (g, x, y, a, sx, sy, f) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(sx, sy); f(); g.restore(); };
/** Заливка духа: сверху плотный, снизу тает. @param {G} g @param {number} y0 @param {number} y1 @param {number} [low] сколько остаётся внизу */
export const soul = (g, y0, y1, low = 0) => { const l = g.createLinearGradient(0, y0, 0, y1); l.addColorStop(0, 'rgba(244, 255, 252, .96)'); l.addColorStop(.45, 'rgba(169, 230, 223, .9)'); l.addColorStop(1, `rgba(79, 154, 163, ${low})`); return l; };

/** Рапира вдоль оси x: гарда в нуле, остриё в L. @param {G} g @param {number} L @param {number} b полуширина клинка */
export function rapier(g, L, b) {
  g.beginPath(); g.moveTo(0, -b); g.lineTo(L, 0); g.lineTo(0, b); g.closePath(); ink(g, '#93a0b6', 1.5);
  g.beginPath(); g.moveTo(0, -b); g.lineTo(L, 0); g.lineTo(0, 0); g.closePath(); g.fillStyle = '#f3f7fd'; g.fill();
  g.beginPath(); g.roundRect(-b * 6.4, -b * .9, b * 6.4, b * 1.8, b * .6); ink(g, '#4b2d3f', 1.2);
  // чашка и дужка
  g.beginPath(); g.ellipse(0, 0, b * 1.7, b * 4.6, 0, 0, TAU); ink(g, '#dcae55', 1.4);
  g.beginPath(); g.ellipse(-b * .3, -b * 1.4, b * .7, b * 1.8, 0, 0, TAU); g.fillStyle = '#fff0c4'; g.fill();
  g.beginPath(); g.moveTo(0, b * 4); g.quadraticCurveTo(-b * 4, b * 5, -b * 6.4, b * .6); g.strokeStyle = DARK; g.lineWidth = b * 1.5; g.stroke(); g.strokeStyle = '#dcae55'; g.lineWidth = b * .7; g.stroke();
  g.beginPath(); g.arc(-b * 7, 0, b * 1.25, 0, TAU); ink(g, '#dcae55', 1.2);
}

/** Тяжёлая ткань между двумя верхними и двумя нижними углами: складки, подол волной, кайма. gather от 0 (расправлена) до 1 (собрана).
 * @param {G} g @param {number[]} a верх слева @param {number[]} b верх справа @param {number[]} c низ справа @param {number[]} d низ слева @param {number} n складок
 * @param {{t?: number, wave?: number, body: string, dark: string, light: string, hem?: string, hemW?: number}} o */
export function drape(g, a, b, c, d, n, { t = 0, wave = 4, body, dark, light, hem, hemW = 5 }) {
  const top = (/** @type {number} */ q) => [mix(a[0], b[0], q), mix(a[1], b[1], q)], low = (/** @type {number} */ q) => { const s = Math.sin(q * n * TAU + t), nx = c[1] - d[1], ny = d[0] - c[0], L = Math.hypot(nx, ny) || 1; return [mix(d[0], c[0], q) - nx / L * s * wave, mix(d[1], c[1], q) - ny / L * s * wave]; };
  const M = n * 6, edge = Array.from({ length: M + 1 }, (_, i) => low(i / M));
  poly(g, [a, b, ...edge.slice().reverse()], true); ink(g, body, 1.8);
  // складка: впадина темнее, гребень светлее, обе от верха до подола
  for (let i = 0; i < n; i++) for (const [q0, q1, col] of /** @type {[number, number, string][]} */ ([[.52, .92, dark], [.12, .34, light]])) {
    const u0 = (i + q0) / n, u1 = (i + q1) / n; poly(g, [top(mix(u0, u1, .35)), top(mix(u0, u1, .65)), low(u1), low((u0 + u1) / 2), low(u0)], true); g.fillStyle = col; g.fill();
  }
  if (hem) { g.lineCap = g.lineJoin = 'round'; for (const [w, col] of /** @type {[number, string][]} */ ([[hemW + 2.4, DARK], [hemW, hem], [hemW * .3, '#fff2c8']])) { poly(g, edge); g.strokeStyle = col; g.lineWidth = w; g.stroke(); } }
}

/** Мантия со шлейфом: от плеч вниз складками, подол лежит на листе дугой. P ведёт каждую точку (её может втягивать знак). z от 1 до 0 — складки и кайма тоньше.
 * @param {G} g @param {(x: number, y: number) => number[]} P @param {{x: number, y0: number, y1: number, w0: number, w1: number, bow: number, n: number, t: number, wave: number, k: number, z: number}} o */
export function train(g, P, { x, y0, y1, w0, w1, bow, n, t, wave, k, z }) {
  // складки у плеч частые, к подолу расходятся веером и ложатся неровно
  const low = (/** @type {number} */ q, s = 1) => { const m = q * 2 - 1, a = Math.sin(q * n * TAU + t) + .5 * Math.sin(q * n * 4.1 + 2 + t * .6); return [x + mix(m * w0, m * w1, s), mix(y0, y1 + bow * (1 - m * m) - Math.abs(m) ** 3 * bow * .5 + a * wave, s)]; }, M = n * 8, at0 = (/** @type {number} */ q, /** @type {number} */ s) => { const [a, b] = low(q, s); return P(a + Math.sin(s * Math.PI) * (q - .5) * (w1 - w0) * -.35, b); };
  const edge = Array.from({ length: M + 1 }, (_, i) => at0(i / M, 1)), rim = (/** @type {number} */ q) => Array.from({ length: 9 }, (_, i) => at0(q, i / 8)), [, ya] = P(x, y0), [, yb] = P(x, y1 + bow), l = g.createLinearGradient(0, ya, 0, yb || ya + 1); l.addColorStop(0, '#4c1640'); l.addColorStop(.45, '#7c2a5c'); l.addColorStop(1, '#93356b');
  poly(g, [...rim(0), ...edge, ...rim(1).reverse()], true); g.fillStyle = l; g.fill(); g.strokeStyle = DARK; g.lineWidth = 1.8; g.lineJoin = 'round'; g.stroke();
  for (let i = 0; i < n; i++) for (const [q0, q1, c, a] of /** @type {[number, number, string, number][]} */ ([[.5, 1.02, '24, 3, 30', .4], [.62, .9, '24, 3, 30', .3], [.08, .4, '255, 164, 196', .15], [.16, .28, '255, 206, 220', .2]])) { const u0 = clamp((i + q0) / n), u1 = clamp((i + q1) / n); poly(g, [...rim(u0), ...rim(u1).reverse()], true); const f = g.createLinearGradient(0, ya, 0, yb || ya + 1); f.addColorStop(0, `rgba(${c}, ${a * .5})`); f.addColorStop(1, `rgba(${c}, ${a})`); g.fillStyle = f; g.fill(); }
  // широкая белая опушка по подолу, над ней золотой галун
  g.lineCap = g.lineJoin = 'round'; for (const [w, c] of /** @type {[number, string][]} */ ([[15, 'rgba(60, 34, 58, .8)'], [13, '#f7efe2'], [7, '#ffffff']])) { poly(g, edge); g.strokeStyle = c; g.lineWidth = w * k * z; g.stroke(); }
  poly(g, Array.from({ length: M + 1 }, (_, i) => at0(i / M, .9))); g.strokeStyle = '#e9b650'; g.lineWidth = 3 * k * z; g.stroke();
  for (let i = 0; i < n * 2; i++) { const [a, b] = at0((i + .5) / n / 2, 1); tail(g, a, b - 1.5 * k * z, 7.5 * k * z, (i % 3 - 1) * .3); }
}
/** Хвостик горностая: чёрная капля остриём вниз. @param {G} g @param {number} x @param {number} y @param {number} s @param {number} a */
export function tail(g, x, y, s, a) { if (s < .6) return; g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, -s * .55); g.quadraticCurveTo(s * .34, s * .1, 0, s * .62); g.quadraticCurveTo(-s * .34, s * .1, 0, -s * .55); g.fillStyle = '#2b2130'; g.fill(); g.restore(); }

/** Буква-лезвие: сталь, срез наискось. @param {G} g @param {string} ch @param {number} s */
export function shard(g, ch, s) {
  g.font = `italic 900 ${s.toFixed(1)}px Georgia, serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'miter'; g.miterLimit = 3;
  g.strokeStyle = DARK; g.lineWidth = s * .24; g.strokeText(ch, 0, 0);
  const l = g.createLinearGradient(0, -s * .45, 0, s * .45); l.addColorStop(0, '#ffffff'); l.addColorStop(.48, '#d3deee'); l.addColorStop(.52, '#7f8ea8'); l.addColorStop(1, '#c3d0e4'); g.fillStyle = l; g.fillText(ch, 0, 0);
}

/** Раскрытая книга, корешок в нуле; flips — листы на лету, от 0 (справа) до 1 (слева). @param {G} g @param {number} s полуширина @param {number} open от 0 до 1 @param {number[]} flips @param {number} glow свет из разворота */
export function tome(g, s, open, flips, glow) {
  const W = s * open, H = s * .62;
  for (const m of [-1, 1]) { g.beginPath(); g.moveTo(0, -H * .82); g.lineTo(m * W * 1.08, -H); g.lineTo(m * W * 1.08, H * .8); g.lineTo(0, H); g.closePath(); ink(g, '#6b3440', 1.8); }
  for (const m of [-1, 1]) {
    g.beginPath(); g.moveTo(0, -H * .7); g.quadraticCurveTo(m * W * .5, -H * 1.12, m * W, -H * .84); g.lineTo(m * W, H * .62); g.quadraticCurveTo(m * W * .5, H * .4, 0, H * .84); g.closePath(); ink(g, m < 0 ? '#ead9b4' : '#f8eccd', 1.2);
    g.strokeStyle = 'rgba(96, 70, 62, .55)'; g.lineWidth = 1.1; for (let i = 0; i < 4; i++) { const y = mix(-H * .5, H * .3, i / 3); g.beginPath(); g.moveTo(m * W * .16, y + H * .1); g.quadraticCurveTo(m * W * .5, y - H * .13, m * W * (i % 2 ? .7 : .86), y - H * .02); g.stroke(); }
  }
  for (const q of flips) { if (q <= 0 || q >= 1) continue; const a = q * Math.PI, x = Math.cos(a) * W, up = Math.sin(a) * H * .9; g.beginPath(); g.moveTo(0, -H * .7); g.quadraticCurveTo(x * .4, -H * 1.1 - up, x, -H * .84 - up); g.lineTo(x, H * .62 - up); g.quadraticCurveTo(x * .4, H * .4 - up * .6, 0, H * .84); g.closePath(); ink(g, q < .5 ? '#fff6dc' : '#e6d3ab', 1.1); }
  if (glow > 0) { const l = g.createRadialGradient(0, 0, 0, 0, 0, W); l.addColorStop(0, `rgba(210, 255, 246, ${glow})`); l.addColorStop(1, 'rgba(150, 230, 220, 0)'); g.fillStyle = l; g.fillRect(-W, -H * 1.1, W * 2, H * 2.2); }
}

/** Лицо духа: глазницы и рот. @param {G} g @param {number} r @param {number} mouth от 0 до 1 @param {number} [shut] глаза закрыты */
function visage(g, r, mouth, shut = 0) {
  g.fillStyle = SOUL.edge;
  for (const m of [-1, 1]) { g.beginPath(); g.ellipse(m * r * .36, -r * .06, r * .17, Math.max(.6, r * .25 * (1 - shut)), m * .12, 0, TAU); g.fill(); }
  g.beginPath(); g.ellipse(0, r * .46, r * (.13 + .07 * mouth), r * (.05 + .22 * mouth), 0, 0, TAU); g.fill();
}
/** Дух: голова, плечи, руки в стороны, внизу дым. h — рост. @param {G} g @param {number} h @param {number} t @param {number} mouth @param {number} arms от 0 (прижаты) до 1 (распахнуты) */
export function ghost(g, h, t, mouth, arms) {
  const r = h * .2, tail = (/** @type {number} */ q) => Math.sin(q * 5 - t / 130) * h * .07 * q;
  for (const m of [-1, 1]) { const s = Math.sin(t / 160 + m) * .1; g.beginPath(); g.moveTo(m * r * .7, h * .24); g.quadraticCurveTo(m * r * (1.6 + arms), h * (.36 - .2 * arms + s), m * r * (1.5 + 2 * arms), h * (.56 - .5 * arms + s)); g.quadraticCurveTo(m * r * (1.4 + arms), h * (.62 - .16 * arms), m * r * .7, h * .46); g.closePath(); ink(g, soul(g, 0, h * .7, .3), 1.6, SOUL.edge); }
  g.beginPath(); g.moveTo(-r * .5, r * 1.7); g.bezierCurveTo(-r * 1.6, h * .3, -r * 1.3 + tail(.6), h * .6, tail(1), h); g.bezierCurveTo(r * 1.5 + tail(.7), h * .66, r * 1.6, h * .3, r * .5, r * 1.7); g.closePath(); ink(g, soul(g, 0, h, 0), 0);
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * 1.25, 0, r * 1.2, r * 1.5, r * .5, r * 1.95); g.lineTo(-r * .5, r * 1.95); g.bezierCurveTo(-r * 1.2, r * 1.5, -r * 1.25, 0, 0, 0); g.closePath(); ink(g, SOUL.hi, 1.8, SOUL.edge);
  g.save(); g.translate(0, r); visage(g, r * .95, mouth); g.restore();
}

/** Сова-дух, сидит на нуле: turn — поворот головы в оборотах, wrap — крылья от 0 (сложены) до 1 (распахнуты вниз-вперёд), blink. @param {G} g @param {number} r @param {number} turn @param {number} wrap @param {number} blink @param {number} span размах */
export function owl(g, r, turn, wrap, blink, span) {
  for (const m of [-1, 1]) { // крыло: три ряда перьев
    g.save(); g.scale(m, 1); g.translate(r * .55, -r * 1.35);
    const X = mix(r * .7, span, wrap), Y = mix(r * 1.35, r * 2.5, wrap);
    g.beginPath(); g.moveTo(-r * .2, -r * .1); g.quadraticCurveTo(X * .6, -r * .55 * wrap, X, Y * .35); for (let i = 1; i <= 5; i++) { const q = i / 5, x = mix(X, -r * .05, q), y = mix(Y * .35, Y * .85, Math.sin(q * Math.PI * .72)); g.quadraticCurveTo(x + X * .14, y + r * .3, x, y); } g.closePath(); ink(g, soul(g, -r, Y, .75), 1.6, SOUL.edge);
    g.strokeStyle = 'rgba(29, 70, 80, .45)'; g.lineWidth = 1.2; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(X * i / 5, -r * .1 * wrap + Y * .08); g.lineTo(X * (i - .35) / 5, Y * .7); g.stroke(); } g.restore();
  }
  g.beginPath(); g.ellipse(0, -r * .95, r * .82, r * 1.02, 0, 0, TAU); ink(g, soul(g, -r * 2, r * .3, .8), 1.8, SOUL.edge);
  g.strokeStyle = 'rgba(29, 70, 80, .5)'; g.lineWidth = 1.3; for (let j = 0; j < 3; j++) for (let i = -1; i <= 1; i++) { const x = (i + (j % 2) * .5 - .25 * (j % 2)) * r * .36, y = -r * (1.05 - j * .32); g.beginPath(); g.arc(x, y, r * .13, .2, Math.PI - .2); g.stroke(); }
  // голова ходит кругом: лицо уезжает за край и возвращается с другой стороны
  g.save(); g.translate(0, -r * 2.05);
  for (const m of [-1, 1]) { g.beginPath(); g.moveTo(m * r * .3, -r * .5); g.lineTo(m * r * .74, -r * 1.02); g.lineTo(m * r * .74, -r * .2); g.closePath(); ink(g, SOUL.mid, 1.5, SOUL.edge); }
  g.beginPath(); g.ellipse(0, 0, r * .86, r * .74, 0, 0, TAU); ink(g, SOUL.hi, 1.8, SOUL.edge); g.clip();
  const a = turn * TAU, X = Math.sin(a) * r * 1.2, face = Math.cos(a);
  if (face > -.35) { const z = clamp(.45 + .55 * face); for (const m of [-1, 1]) { const x = X + m * r * .36 * z; g.beginPath(); g.ellipse(x, 0, r * .33 * z, r * .35, 0, 0, TAU); ink(g, '#ffe7a0', 1.4, SOUL.edge); g.beginPath(); g.ellipse(x, 0, r * .17 * z, Math.max(.7, r * .2 * (1 - blink)), 0, 0, TAU); g.fillStyle = SOUL.edge; g.fill(); } g.beginPath(); g.moveTo(X - r * .11 * z, r * .16); g.lineTo(X + r * .11 * z, r * .16); g.lineTo(X, r * .46); g.closePath(); ink(g, '#f0b85e', 1.2, SOUL.edge); }
  g.restore();
}

/** Силуэт в капюшоном, палец у губ; растёт от нуля вверх. @param {G} g @param {number} h @param {number} hush палец поднят */
export function hood(g, h, hush) {
  const l = g.createLinearGradient(0, -h, 0, 0); l.addColorStop(0, '#6a4b9e'); l.addColorStop(.6, '#48317a'); l.addColorStop(1, '#352360');
  g.beginPath(); g.moveTo(-h * .56, 0); g.bezierCurveTo(-h * .5, -h * .42, -h * .3, -h * .5, -h * .29, -h * .66); g.bezierCurveTo(-h * .28, -h * .94, -h * .06, -h, h * .04, -h * 1.02); g.bezierCurveTo(h * .26, -h * .94, h * .3, -h * .74, h * .27, -h * .6); g.bezierCurveTo(h * .32, -h * .48, h * .5, -h * .42, h * .56, 0); g.closePath(); ink(g, l, 2);
  g.beginPath(); g.ellipse(0, -h * .66, h * .17, h * .22, 0, 0, TAU); g.fillStyle = '#1b1130'; g.fill();
  g.fillStyle = '#e6d2ff'; for (const m of [-1, 1]) { g.beginPath(); g.ellipse(m * h * .07, -h * .69, h * .035, h * .018, m * .25, 0, TAU); g.fill(); }
  g.beginPath(); g.moveTo(-h * .04, -h * .565); g.quadraticCurveTo(0, -h * .55, h * .05, -h * .565); g.strokeStyle = '#b79be0'; g.lineWidth = 1.6; g.stroke();
  // рука сбоку, один палец поперёк губ
  if (hush > 0) at(g, mix(h * .3, h * .17, hush), mix(h * .05, -h * .42, hush), -.62, 1, 1, () => { g.beginPath(); g.roundRect(-h * .028, -h * .2, h * .056, h * .22, h * .028); ink(g, '#d9c6f4', 1.5); g.beginPath(); g.roundRect(-h * .08, -h * .02, h * .17, h * .17, h * .06); ink(g, '#b79be0', 1.6); g.beginPath(); g.moveTo(-h * .1, h * .12); g.lineTo(h * .1, h * .12); g.lineTo(h * .2, h * .46); g.lineTo(-h * .14, h * .46); g.closePath(); ink(g, '#48317a', 1.6); });
}

/** Табурет на трёх живых ногах; ноги в нуле, step — какая поднята, lean — наклон. @param {G} g @param {number} s @param {number[]} lift подъём каждой ноги от 0 до 1 @param {number} lean */
export function stool(g, s, lift, lean) {
  const Y = -s * .95, sway = lean * s * .5; g.lineCap = g.lineJoin = 'round';
  [-.62, .06, .66].forEach((x, i) => { const up = lift[i] || 0, x0 = x * s * .72 + sway, x1 = x * s * 1.05, y1 = -up * s * .42, kx = mix((x0 + x1) / 2, x1 + s * .3 * (i - 1 || 1), up); for (const [w, c] of /** @type {[number, string][]} */ ([[s * .29, DARK], [s * .19, i === 1 ? '#9a6236' : '#b87a45']])) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, Y); g.quadraticCurveTo(kx, (Y + y1) / 2, x1, y1); g.stroke(); } });
  g.save(); g.translate(sway, Y); g.rotate(lean * .5);
  g.beginPath(); g.ellipse(0, s * .06, s * .86, s * .26, 0, 0, TAU); ink(g, '#8a5630', 1.8); g.beginPath(); g.ellipse(0, -s * .07, s * .86, s * .26, 0, 0, TAU); ink(g, '#dca566', 1.8);
  g.beginPath(); g.ellipse(0, -s * .07, s * .54, s * .15, 0, 0, TAU); g.strokeStyle = 'rgba(122, 74, 38, .7)'; g.lineWidth = 1.3; g.stroke(); g.restore();
}

/** Свеча: низ в нуле. @param {G} g @param {number} h @param {number} fire от 0 до 1 @param {number} sway */
export function candle(g, h, fire, sway) {
  const b = h * .17; g.beginPath(); g.roundRect(-b, -h * .62, b * 2, h * .62, [b * .7, b * .7, 2, 2]); ink(g, '#f3e6cb', 1.4);
  g.beginPath(); g.moveTo(-b, -h * .56); g.quadraticCurveTo(-b * .6, -h * .2, -b * .3, -h * .5); g.fillStyle = '#fffaf0'; g.fill();
  g.beginPath(); g.moveTo(0, -h * .62); g.lineTo(sway * h * .06, -h * .72); g.strokeStyle = DARK; g.lineWidth = 1.5; g.stroke();
  if (fire > 0) for (const [z, c] of /** @type {[number, string][]} */ ([[1, '#ff9d3c'], [.62, '#ffe08a'], [.3, '#ffffff']])) { const H = h * .5 * fire * z, B = h * .13 * fire * z; g.beginPath(); g.moveTo(0, -h * .68); g.bezierCurveTo(-B * 1.6, -h * .7 - H * .2, -B + sway * H * .4, -h * .68 - H * .6, sway * H, -h * .68 - H); g.bezierCurveTo(B + sway * H * .4, -h * .68 - H * .6, B * 1.6, -h * .7 - H * .2, 0, -h * .68); g.fillStyle = c; g.fill(); }
}

/** Планшетка сеанса: сердечко с окошком, остриё вверх. @param {G} g @param {number} s */
export function planchette(g, s) {
  g.beginPath(); g.moveTo(0, -s); g.bezierCurveTo(s * .5, -s * .5, s * 1.05, s * .1, s * .62, s * .66); g.quadraticCurveTo(s * .25, s * .9, 0, s * .5); g.quadraticCurveTo(-s * .25, s * .9, -s * .62, s * .66); g.bezierCurveTo(-s * 1.05, s * .1, -s * .5, -s * .5, 0, -s); g.closePath(); ink(g, '#b87a45', 1.7);
  g.beginPath(); g.arc(0, -s * .08, s * .3, 0, TAU); ink(g, 'rgba(220, 255, 248, .9)', 1.6);
}

/** Верстовой столб, низ в нуле. @param {G} g @param {number} h @param {string} n */
export function post(g, h, n) {
  g.beginPath(); g.moveTo(-h * .2, 0); g.lineTo(-h * .2, -h * .74); g.quadraticCurveTo(0, -h * 1.12, h * .2, -h * .74); g.lineTo(h * .2, 0); g.closePath(); ink(g, soul(g, -h, 0, .85), 1.6, SOUL.edge);
  g.fillStyle = SOUL.edge; g.font = `700 ${(h * .34).toFixed(1)}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 0, -h * .56);
}

/** Роза-дух сверху: open от 0 (бутон) до 1 (раскрыта). @param {G} g @param {number} r @param {number} open @param {number} a */
export function rose(g, r, open, a) {
  for (let row = 0; row < 3; row++) { const n = 6 - row, R = r * mix(.25, [.62, .4, .18][row], open), P = r * [.5, .38, .27][row] * mix(.8, 1, open); for (let i = 0; i < n; i++) at(g, 0, 0, a * (row % 2 ? -1 : 1) + (i + row * .5) / n * TAU, 1, 1, () => petal(g, R, P, ['#c9536f', '#e07a90', '#f7a9b4'][row])); }
  g.beginPath(); g.arc(0, 0, r * .12, 0, TAU); ink(g, '#ffe3dc', 1);
}
/** Лепесток на расстоянии R по оси x. @param {G} g @param {number} R @param {number} P @param {string} c */
export function petal(g, R, P, c) { g.beginPath(); g.moveTo(R - P * .7, 0); g.bezierCurveTo(R - P * .4, -P * 1.05, R + P * .9, -P * .9, R + P * .72, 0); g.bezierCurveTo(R + P * .9, P * .9, R - P * .4, P * 1.05, R - P * .7, 0); g.closePath(); ink(g, c, 1.2, '#4a1628'); }

/** Лапа чудовища, когти вверх, ладонь в нуле. @param {G} g @param {number} s @param {number} curl от 0 (растопырена) до 1 (сжата) */
export function paw(g, s, curl) {
  for (let i = 0; i < 4; i++) { const a = mix(-.72, .72, i / 3) * (1 - .35 * curl) - Math.PI / 2, L = s * (.92 - Math.abs(i - 1.5) * .1) * (1 - .3 * curl); g.save(); g.rotate(a); g.beginPath(); g.roundRect(s * .2, -s * .2, L * .72, s * .4, s * .2); ink(g, '#8fcfca', 1.8, SOUL.edge); g.beginPath(); g.moveTo(L * .9 + s * .02, -s * .13); g.quadraticCurveTo(L * 1.35, -s * .16, L * 1.6, s * .06); g.quadraticCurveTo(L * 1.25, s * .16, L * .9, s * .14); g.closePath(); ink(g, SOUL.hi, 1.5, SOUL.edge); g.restore(); }
  g.beginPath(); g.ellipse(0, s * .06, s * .62, s * .52, 0, 0, TAU); ink(g, soul(g, -s * .5, s, .7), 2, SOUL.edge);
  g.beginPath(); g.ellipse(0, s * .16, s * .3, s * .22, 0, 0, TAU); g.fillStyle = 'rgba(29, 70, 80, .5)'; g.fill(); for (const x of [-.36, -.12, .12, .36]) { g.beginPath(); g.ellipse(x * s, -s * .2, s * .1, s * .12, 0, 0, TAU); g.fill(); }
}

/** Голова дракона-духа, смотрит вдоль оси x, пасть в (s, 0). @param {G} g @param {number} s @param {number} jaw раскрыта от 0 до 1 */
export function dragon(g, s, jaw) {
  // шея тает
  const l = g.createLinearGradient(-s * 1.5, 0, s, 0); l.addColorStop(0, 'rgba(79, 154, 163, 0)'); l.addColorStop(.4, SOUL.low); l.addColorStop(.75, SOUL.mid); l.addColorStop(1, SOUL.hi);
  g.save(); g.rotate(jaw * .42); g.beginPath(); g.moveTo(-s * .5, s * .1); g.lineTo(s * .86, s * .02); g.quadraticCurveTo(s * .92, s * .2, s * .7, s * .26); g.lineTo(-s * .3, s * .46); g.closePath(); ink(g, l, 1.8, SOUL.edge); for (let i = 0; i < 4; i++) { const x = s * (.2 + i * .17); g.beginPath(); g.moveTo(x - s * .05, s * .06); g.lineTo(x, -s * .1); g.lineTo(x + s * .05, s * .05); g.closePath(); ink(g, '#ffffff', 1, SOUL.edge); } g.restore();
  g.save(); g.rotate(-jaw * .3);
  for (const [x, y, L] of [[-.3, -.44, .8], [-.08, -.46, .52]]) { g.beginPath(); g.moveTo(s * (x + .16), s * y); g.quadraticCurveTo(s * (x - L * .4), s * (y - .2), s * (x - L), s * (y - .36)); g.quadraticCurveTo(s * (x - L * .4), s * y, s * (x - .06), s * (y + .16)); g.closePath(); ink(g, SOUL.hi, 1.7, SOUL.edge); }
  g.beginPath(); g.moveTo(-s * 1.5, -s * .1); g.quadraticCurveTo(-s * .8, -s * .5, -s * .2, -s * .5); g.quadraticCurveTo(s * .2, -s * .46, s * .42, -s * .24); g.quadraticCurveTo(s * .78, -s * .32, s, -s * .1); g.quadraticCurveTo(s * 1.02, s * .02, s * .9, s * .03); g.lineTo(-s * .1, s * .1); g.quadraticCurveTo(-s * .7, s * .5, -s * 1.5, s * .5); g.closePath(); ink(g, l, 1.8, SOUL.edge);
  for (let i = 0; i < 4; i++) { const x = s * (.3 + i * .17); g.beginPath(); g.moveTo(x - s * .05, 0); g.lineTo(x, s * .16); g.lineTo(x + s * .05, 0); g.closePath(); ink(g, '#ffffff', 1, SOUL.edge); }
  g.beginPath(); g.moveTo(s * .02, -s * .2); g.lineTo(s * .3, -s * .13); g.lineTo(s * .08, -s * .07); g.closePath(); ink(g, '#ffe28a', 1.2, SOUL.edge); g.beginPath(); g.arc(s * .84, -s * .14, s * .035, 0, TAU); g.fillStyle = SOUL.edge; g.fill(); g.restore();
}

/** Крыло из света, плечо в нуле, раскинуто вдоль оси x. fold от 0 (раскинуто) до 1 (сомкнулось вниз). @param {G} g @param {number} L @param {number} fold */
export function wing(g, L, fold) {
  const N = 9; for (const row of [0, 1]) for (let i = N; i--;) { const q = i / (N - 1), a = mix(.05, 1.5, 1 - q) + fold * mix(1.1, .25, 1 - q), l = L * (row ? .5 : 1) * mix(.62, 1, q), x = Math.cos(fold * .8) * L * .34 * q, y = Math.sin(fold * .8) * L * .34 * q; at(g, x, y, a, 1, 1, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * .45, -l * .17, l, -l * .01); g.quadraticCurveTo(l * .62, l * .15, 0, l * .06); g.closePath(); const c = g.createLinearGradient(0, 0, l, 0); c.addColorStop(0, '#f4cf83'); c.addColorStop(.4, '#fff3d3'); c.addColorStop(1, '#ffffff'); ink(g, c, 1.1, '#a37a3a'); }); }
}

/** Саван: ткань с дырами глаз, верх в нуле. @param {G} g @param {number} W @param {number} H @param {number} t @param {number} blow сдувает от 0 до 1 */
export function shroud(g, W, H, t, blow) {
  const N = 14, low = Array.from({ length: N + 1 }, (_, i) => { const q = i / N, s = Math.sin(q * 15 + t / 60); return [mix(-W / 2, W / 2, q) + blow * W * .3, H + s * H * .09 + blow * Math.sin(q * 6 + t / 45) * H * .24]; });
  g.beginPath(); g.moveTo(-W * .47, H * .14); g.quadraticCurveTo(-W * .42, -H * .05, -W * .2, 0); g.quadraticCurveTo(0, -H * .1 - blow * H * .2, W * .2, 0); g.quadraticCurveTo(W * .42, -H * .05, W * .47, H * .14); for (const [x, y] of low.slice().reverse()) g.lineTo(x, y); g.closePath();
  const l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, '#f6fffd'); l.addColorStop(1, '#a5d3d2'); ink(g, l, 1.8, SOUL.edge);
  g.strokeStyle = 'rgba(29, 70, 80, .3)'; g.lineWidth = 2; for (let i = 2; i < N; i += 3) { g.beginPath(); g.moveTo(mix(-W * .4, W * .4, i / N), H * .22); g.lineTo(low[i][0], low[i][1] - 2); g.stroke(); }
}

/** Щупальце от точки a к точке b: толщина тает, присоски по внутренней стороне. @param {G} g @param {number[][]} pts @param {number} w0 @param {number} w1 */
export function arm(g, pts, w0, w1) {
  const n = pts.length - 1, L = [], R = [], c = []; for (let i = 0; i <= n; i++) { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n, i + 1)], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / d, ny = (q[0] - p[0]) / d, w = mix(w0, w1, inn(i / n, .8)); L.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); R.push([pts[i][0] - nx * w, pts[i][1] - ny * w]); if (i % 2 && i > 1) c.push([pts[i][0] + nx * w * .4, pts[i][1] + ny * w * .4, w * .34]); }
  poly(g, [...L, ...R.reverse()], true); ink(g, '#8d79c9', 1.8, '#24163f'); for (const [x, y, r] of c) { g.beginPath(); g.arc(x, y, Math.max(.6, r), 0, TAU); ink(g, '#e3d6ff', .9, '#4a3480'); }
}
/** Плавно показать и убрать: 0…1…0. @param {number} t @param {number} a @param {number} b @param {number} c @param {number} d */
export const hill = (t, a, b, c, d) => out(clamp((t - a) / (b - a)), 1.7) * (1 - inn(clamp((t - c) / (d - c)), 1.6));
