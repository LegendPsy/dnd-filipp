// РИСУНКИ ДЛЯ ЗАКЛИНАНИЙ 2 КРУГА, ПЕРВАЯ ТРЕТЬ (spells2a.js): кинжал, корона, кошачий глаз, мышь с письмом, гончая, дракончик, кобра.
// Каждый рисует одну вещь в своих осях и ничего не знает о плитках. Общие приёмы: druid-draw.js.

import { clamp, mix, out, part } from '../kit.js';
import { limb } from '../../roll-fx/draw.js';
import { at, creature, DARK, hash, ink, poly, shag, TAU } from './druid-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */

/** Линия в несколько слоёв по точкам. @param {G} g @param {P[]} pts @param {[number, string][]} coat */
export function line(g, pts, coat) { g.lineCap = g.lineJoin = 'round'; for (const [lw, col] of coat) { g.beginPath(); for (const [x, y] of pts) g.lineTo(x, y); g.lineWidth = lw; g.strokeStyle = col; g.stroke(); } }
/** Плавная дорога через точки: место на доле q. @param {P[]} pts @returns {(q: number) => P} */
export function road(pts) {
  const n = pts.length - 1, seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]) || .01), L = seg.reduce((a, b) => a + b, 0);
  const one = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ c, /** @type {number} */ d, /** @type {number} */ u) => .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3);
  return (q) => { let d = clamp(q) * L, i = 0; while (i < n - 1 && d > seg[i]) d -= seg[i++]; const u = Math.min(1, d / seg[i]), a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], e = pts[Math.min(n, i + 2)]; return [one(a[0], b[0], c[0], e[0], u), one(a[1], b[1], c[1], e[1], u)]; };
}

/** Кинжал вдоль оси x, остриё справа; roll — как повёрнут к свету. @param {G} g @param {number} L @param {number} roll */
export function dagger(g, L, roll) {
  const b = L * .1 * (.35 + .65 * Math.abs(Math.cos(roll))), up = Math.cos(roll) > 0;
  poly(g, [[-L * .12, -b], [L * .34, -b * .8], [L * .55, 0], [L * .34, b * .8], [-L * .12, b]], true); ink(g, up ? '#8d9bb4' : '#dfe8f6', Math.max(1, L * .04));
  poly(g, [[-L * .12, -b], [L * .34, -b * .8], [L * .55, 0], [-L * .12, 0]], true); g.fillStyle = up ? '#f4f8ff' : '#8290a9'; g.fill();
  g.beginPath(); g.roundRect(-L * .18, -b * 1.9, L * .07, b * 3.8, 2); ink(g, '#b98a45', Math.max(.8, L * .03));
  g.beginPath(); g.roundRect(-L * .42, -b * .55, L * .25, b * 1.1, 2); ink(g, '#5b3140', Math.max(.8, L * .03));
  g.beginPath(); g.arc(-L * .44, 0, b * .72, 0, TAU); ink(g, '#d9aa5c', Math.max(.8, L * .03));
}

/** Кривая железная корона: w — ширина, h — высота зубцов; back — та половина обруча, что позади. @param {G} g @param {number} w @param {number} h @param {boolean} back @param {number} heat глаза в железе 0…1 */
export function crown(g, w, h, back, heat) {
  const e = w * .13, n = back ? 4 : 5, up = back ? -1 : 1;
  /** @type {number[][]} */ const top = [];
  for (let i = 0; i <= n * 2; i++) { const u = i / (n * 2), a = Math.PI * u, x = -Math.cos(a) * w / 2, y = Math.sin(a) * e * up, tip = i % 2; top.push([x + (tip ? (hash(i + (back ? 40 : 0)) - .5) * w * .1 : 0), y - h * .34 - (tip ? h * (.5 + .4 * hash(i * 3 + (back ? 9 : 2))) : 0)]); }
  g.beginPath(); for (const [x, y] of top) g.lineTo(x, y); for (let i = 12; i >= 0; i--) { const a = Math.PI * i / 12; g.lineTo(-Math.cos(a) * w / 2, Math.sin(a) * e * up); } g.closePath();
  const l = g.createLinearGradient(-w / 2, 0, w / 2, 0); if (back) { l.addColorStop(0, '#2c2836'); l.addColorStop(1, '#3a3446'); } else { l.addColorStop(0, '#4a4358'); l.addColorStop(.3, '#a89fbd'); l.addColorStop(.55, '#5d556d'); l.addColorStop(1, '#2f2a3a'); } ink(g, l, 1.6);
  if (back) return;
  g.strokeStyle = 'rgba(232, 224, 248, .55)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; g.lineTo(-Math.cos(a) * w * .48, Math.sin(a) * e - h * .27); } g.stroke();
  for (const [i, u] of [.22, .5, .78].entries()) { const a = Math.PI * u, x = -Math.cos(a) * w / 2, y = Math.sin(a) * e - h * .16, r = (i === 1 ? .085 : .06) * w; g.beginPath(); g.ellipse(x, y, r, r * .78, 0, 0, TAU); ink(g, heat > .5 ? '#ff5a4a' : '#8e2436', 1); g.fillStyle = heat > .5 ? '#ffe2a8' : '#e08a86'; g.beginPath(); g.ellipse(x, y, r * mix(.18, .3, heat), r * .62, 0, 0, TAU); g.fill(); }
}

/** Кошачий глаз: open — веки, wide — зрачок (0 щель, 1 круглый), look — куда смотрит. @param {G} g @param {number} x @param {number} y @param {number} r @param {number} open @param {number} wide @param {P} look @param {number} side */
export function catEye(g, x, y, r, open, wide, look, side) {
  if (open <= .03) return;
  const h = r * .74 * open, lid = () => { g.beginPath(); g.moveTo(-r * side, h * .18); g.quadraticCurveTo(-r * .3 * side, -h * 1.25, r * 1.05 * side, -h * .5); g.quadraticCurveTo(r * .5 * side, h * 1.15, -r * side, h * .18); g.closePath(); };
  at(g, x, y, 0, 1, 1, () => {
    lid(); const l = g.createRadialGradient(look[0] * r * .3, look[1] * h * .3, r * .1, 0, 0, r); l.addColorStop(0, '#f6ffb0'); l.addColorStop(.5, '#b8e04a'); l.addColorStop(1, '#4d8a2c'); ink(g, l, r * .16, '#0b0d18');
    g.save(); lid(); g.clip(); const X = look[0] * r * .34, Y = look[1] * h * .3 - h * .04; g.fillStyle = '#0a0b12'; g.beginPath(); g.ellipse(X, Y, r * mix(.09, .42, wide), r * mix(.6, .46, wide), 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(X - r * .2, Y - r * .2, r * .12, r * .1, 0, 0, TAU); g.fill(); g.restore();
  });
}

/** Зверь из света целиком, бежит вправо (dir = 1); низ в нуле, s — рост. kind: bull, cat, fox. ph — шаг, run — размах. @param {G} g @param {string} kind @param {number} s @param {number} dir @param {number} ph @param {number} run @param {string[]} c свет, тело, тень */
export function lightBeast(g, kind, s, dir, ph, run, c) {
  const bull = kind === 'bull', cat = kind === 'cat', edge = 'rgba(74, 44, 14, .9)', leg = bull ? .16 : .1, hip = bull ? .56 : .5;
  at(g, 0, 0, 0, dir, 1, () => {
    const foot = (/** @type {number} */ X, /** @type {number} */ p, /** @type {string} */ col) => { const q = Math.sin(ph + p) * run, up = Math.max(0, Math.cos(ph + p)) * run * .2; limb(g, [[X, -s * hip], [X + s * (.02 + q * .16), -s * (.28 + up * .4)], [X + s * (q * .3 - .03), -s * (.12 + up)], [X + s * (q * .38 + .05), -s * up]], s * leg * 1.5, [col, c[0], edge]); };
    foot(-s * .4, .7, c[2]); foot(s * .24, 3.4, c[2]);
    // хвост: у быка кисточка, у кошки трубой, у лисы пушистый
    const w = Math.sin(ph * .6) * .08;
    if (bull) { line(g, [[-s * .54, -s * .74], [-s * .72, -s * (.62 + w)], [-s * .82, -s * (.36 + w)]], [[s * .075, edge], [s * .045, c[1]]]); g.beginPath(); g.ellipse(-s * .84, -s * (.3 + w), s * .05, s * .1, .3, 0, TAU); ink(g, c[2], 1, edge); }
    else if (cat) line(g, [[-s * .52, -s * .66], [-s * .76, -s * (.74 + w)], [-s * .9, -s * (.98 + w)], [-s * .82, -s * (1.16 + w)], [-s * .7, -s * (1.13 + w)]], [[s * .13, edge], [s * .085, c[1]]]);
    else { g.beginPath(); g.moveTo(-s * .46, -s * .62); g.quadraticCurveTo(-s * .8, -s * (.86 + w), -s * 1.24, -s * (.6 + w)); g.quadraticCurveTo(-s * .84, -s * (.36 + w), -s * .44, -s * .48); g.closePath(); ink(g, c[1], 1.2, edge); g.beginPath(); g.moveTo(-s * 1.02, -s * (.7 + w)); g.lineTo(-s * 1.24, -s * (.6 + w)); g.lineTo(-s * 1, -s * (.48 + w)); g.closePath(); g.fillStyle = '#fffdf2'; g.fill(); }
    const l = g.createLinearGradient(0, -s, 0, -s * .3); c.forEach((v, i) => l.addColorStop(i / (c.length - 1), v));
    g.beginPath();
    if (bull) { g.moveTo(-s * .56, -s * .74); g.quadraticCurveTo(-s * .2, -s * .84, s * .1, -s * 1.02); g.quadraticCurveTo(s * .36, -s * 1.04, s * .5, -s * .8); g.quadraticCurveTo(s * .5, -s * .42, s * .24, -s * .36); g.quadraticCurveTo(-s * .2, -s * .3, -s * .46, -s * .4); }
    else { g.moveTo(-s * .54, -s * .62); g.quadraticCurveTo(-s * .3, -s * (cat ? .84 : .76), s * .1, -s * .7); g.quadraticCurveTo(s * .34, -s * .8, s * .46, -s * .72); g.quadraticCurveTo(s * .46, -s * .44, s * .2, -s * .38); g.quadraticCurveTo(-s * .16, -s * (cat ? .46 : .42), -s * .42, -s * .4); }
    g.closePath(); ink(g, l, 1.5, edge);
    foot(-s * .36, 0, c[1]); foot(s * .3, 2.7, c[1]);
    at(g, s * (bull ? .62 : .56), -s * (bull ? .74 : .84), run * (bull ? .34 : .04), s, s, () => {
      const lw = 1.5 / s;
      if (bull) {
        for (const [y, col] of /** @type {[number, string][]} */ ([[.03, '#c9b48c'], [0, '#fffaf0']])) { g.beginPath(); g.moveTo(-.06, -.12 - y); g.quadraticCurveTo(.02, -.42 - y, .36, -.4 - y); g.quadraticCurveTo(.12, -.3 - y, .1, -.1 - y); g.closePath(); ink(g, col, lw, edge); }
        g.beginPath(); g.moveTo(-.16, -.14); g.quadraticCurveTo(.06, -.24, .2, -.08); g.lineTo(.36, .12); g.quadraticCurveTo(.36, .28, .2, .27); g.quadraticCurveTo(-.02, .22, -.16, .1); g.closePath(); ink(g, c[1], lw, edge); g.beginPath(); g.ellipse(-.12, -.07, .13, .055, .5, 0, TAU); ink(g, c[2], lw, edge); g.beginPath(); g.ellipse(.29, .2, .075, .06, .5, 0, TAU); g.fillStyle = c[0]; g.fill();
      } else {
        const snout = cat ? .2 : .4; for (const d of [-.09, .05]) { g.beginPath(); g.moveTo(d - .07, -.1); g.lineTo(d - (cat ? .02 : .05), -(cat ? .32 : .4)); g.lineTo(d + .1, -.12); g.closePath(); ink(g, d < 0 ? c[2] : c[1], lw, edge); }
        g.beginPath(); g.moveTo(-.18, .02); g.quadraticCurveTo(-.12, -.2, .08, -.17); g.quadraticCurveTo(.16, -.06, snout, .03); g.quadraticCurveTo(.16, .16, -.04, .16); g.closePath(); ink(g, c[1], lw, edge);
      }
      g.fillStyle = '#4a2c0e'; g.beginPath(); g.ellipse(bull ? .1 : .07, -.03, .026, .036, 0, 0, TAU); g.fill();
    });
  });
}
/** Сова из света на лету, лицом к нам: flap — взмах, head — наклон головы. @param {G} g @param {number} s @param {number} flap @param {number} head @param {string[]} c */
export function lightOwl(g, s, flap, head, c) {
  const edge = 'rgba(74, 44, 14, .9)';
  for (const d of [-1, 1]) at(g, d * s * .16, -s * .1, d * flap * .5, d, 1, () => { g.beginPath(); g.moveTo(0, -s * .12); g.quadraticCurveTo(s * .5, -s * .42, s * .98, -s * .1); for (let i = 0; i < 5; i++) g.quadraticCurveTo(s * (.94 - i * .19), s * (.2 + .05 * (i % 2)), s * (.8 - i * .18), s * (.02 + i * .05)); g.quadraticCurveTo(s * .1, s * .26, 0, s * .2); g.closePath(); ink(g, c[1], 1.4, edge); for (let i = 1; i < 5; i++) { g.strokeStyle = c[2]; g.lineWidth = 1; g.beginPath(); g.moveTo(s * .1 * i, -s * .14); g.lineTo(s * (.12 + .17 * i), s * .06); g.stroke(); } });
  g.beginPath(); g.ellipse(0, s * .12, s * .26, s * .42, 0, 0, TAU); ink(g, c[1], 1.4, edge); g.fillStyle = c[0]; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse((i % 3 - 1) * s * .12, s * (.08 + .12 * Math.floor(i / 3)), s * .035, s * .05, 0, 0, TAU); g.fill(); }
  at(g, 0, -s * .28, head, 1, 1, () => { g.beginPath(); g.moveTo(-s * .26, -s * .26); g.quadraticCurveTo(0, -s * .14, s * .26, -s * .26); g.quadraticCurveTo(s * .36, s * .12, 0, s * .2); g.quadraticCurveTo(-s * .36, s * .12, -s * .26, -s * .26); ink(g, c[1], 1.4, edge); for (const d of [-1, 1]) { g.beginPath(); g.arc(d * s * .12, -s * .02, s * .115, 0, TAU); ink(g, '#fffdf2', 1, edge); g.fillStyle = '#4a2c0e'; g.beginPath(); g.arc(d * s * .11, -s * .02, s * .055, 0, TAU); g.fill(); } g.beginPath(); g.moveTo(-s * .035, s * .03); g.lineTo(s * .035, s * .03); g.lineTo(0, s * .12); g.closePath(); ink(g, '#e8a13c', .8, edge); });
}

/** Шип: остриё в нуле, толстый конец справа. @param {G} g @param {number} L @param {number} [q] сколько осталось */
export function thorn(g, L, q = 1) {
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * .5, -L * .05, L, -L * .19 * q); g.quadraticCurveTo(L * 1.08, 0, L * .96, L * .2 * q); g.quadraticCurveTo(L * .5, L * .13, 0, 0); g.closePath();
  const l = g.createLinearGradient(0, -L * .15, 0, L * .2); l.addColorStop(0, '#9fb06a'); l.addColorStop(.5, '#5c7038'); l.addColorStop(1, '#33401f'); ink(g, l, 1.5);
  g.strokeStyle = 'rgba(226, 240, 170, .6)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(L * .12, -L * .01); g.lineTo(L * .9, -L * .09); g.stroke();
}

/** Записка: полоска бумаги с бегущей строкой. @param {G} g @param {number} L длина (в минус по x) @param {number} b полуширина @param {number} t @param {number} wave */
export function note(g, L, b, t, wave) {
  const n = 14, y = (/** @type {number} */ u) => Math.sin(u * 5 - t / 90) * wave * u; g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(-L * i / n, y(i / n) - b); g.lineTo(-L - b * .7, y(1)); for (let i = n; i >= 0; i--) g.lineTo(-L * i / n, y(i / n) + b); g.closePath(); ink(g, '#f6ead0', 1.5);
  g.strokeStyle = '#8c3f7c'; g.lineWidth = Math.max(1, b * .17); g.lineCap = g.lineJoin = 'round';
  for (const [r, off] of [[-.36, 0], [.34, 3]]) { g.beginPath(); let pen = false; for (let i = 0; i <= 60; i++) { const u = .05 + i / 60 * .88, a = i * 1.7 + off, gap = hash(Math.floor(i / 7) + off) > .72; if (gap) { pen = false; continue; } const X = -L * u, Y = y(u) + b * r + Math.sin(a) * b * .17 * (1 + hash(i + off)); if (pen) g.lineTo(X, Y); else g.moveTo(X, Y); pen = true; } g.stroke(); }
}

/** Ивовая рогулька: два рога внизу, нос вверх. d — насколько рога разведены. @param {G} g @param {number} s @param {number} d @param {number} q выросла 0…1 */
export function twig(g, s, d, q) {
  const J = /** @type {P} */ ([0, -s * .46]), N = /** @type {P} */ ([s * .03, -s * 1.06]);
  const bark = (/** @type {P[]} */ pts, /** @type {number} */ w) => line(g, pts, [[w + 2.6, DARK], [w, '#7a5230'], [w * .34, '#c79a63']]);
  for (const e of [-1, 1]) { const pts = /** @type {P[]} */ (Array.from({ length: 9 }, (_, i) => { const u = i / 8 * Math.min(1, q * 1.6); return [e * d * (1 - u) ** 1.3 * (1 + .1 * Math.sin(u * 5)), mix(0, J[1], u)]; })); bark(pts, s * .085); }
  if (q > .5) { const u = part(q, .5, 1); bark([J, [mix(0, N[0], u) - s * .02, mix(J[1], N[1], u * .5)], [mix(0, N[0], u), mix(J[1], N[1], u)]], s * .1); if (q > .85) for (const [x, y, a] of [[.02, -.72, -.6], [-.02, -.88, -2.5]]) at(g, x * s, y * s, a, 1, 1, () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * .1, -s * .08, s * .24, 0); g.quadraticCurveTo(s * .1, s * .07, 0, 0); ink(g, '#9ecb62', 1); }); }
}
/** Ключ вдоль оси x, бородка справа. @param {G} g @param {number} s */
export function key(g, s) {
  const p = () => { g.beginPath(); g.arc(-s * .34, 0, s * .2, 0, TAU); g.moveTo(-s * .14, 0); g.lineTo(s * .48, 0); g.moveTo(s * .3, 0); g.lineTo(s * .3, s * .17); g.moveTo(s * .43, 0); g.lineTo(s * .43, s * .22); };
  g.lineCap = g.lineJoin = 'round'; for (const [lw, c] of /** @type {[number, string][]} */ ([[s * .17 + 2.6, DARK], [s * .17, '#c98f3e'], [s * .07, '#ffe9b4']])) { p(); g.lineWidth = lw; g.strokeStyle = c; g.stroke(); }
}

/** Мышь, бежит вправо, низ в нуле; во рту свёрнутое письмо. @param {G} g @param {number} s длина тела @param {number} dir @param {number} ph @param {number} mail 0 пусто, 1 несёт @param {number} up встала на задние 0…1 */
export function mouse(g, s, dir, ph, mail, up) {
  at(g, 0, 0, 0, dir, 1, () => { g.translate(-s * .2, 0); g.rotate(-up * .85); g.translate(s * .2, 0);
    line(g, /** @type {P[]} */ (Array.from({ length: 9 }, (_, i) => [-s * (.42 + i * .11), -s * (.16 + .05 * Math.sin(i * .9 - ph * .7) * i * .5)])), [[s * .1, DARK], [s * .055, '#e2a598']]);
    for (const [X, p] of [[-.3, 0], [.22, 2.4], [-.2, 3.1], [.3, 5.2]]) { const a = Math.sin(ph + p); line(g, [[X * s, -s * .12], [(X + a * .15) * s, -Math.max(0, Math.cos(ph + p)) * s * .08]], [[s * .12, DARK], [s * .065, '#e2a598']]); }
    g.beginPath(); g.moveTo(-s * .48, -s * .16); g.bezierCurveTo(-s * .46, -s * .56, s * .06, -s * .6, s * .3, -s * .44); g.quadraticCurveTo(s * .48, -s * .36, s * .62, -s * .2); g.quadraticCurveTo(s * .5, -s * .08, s * .24, -s * .07); g.lineTo(-s * .36, -s * .06); g.closePath(); const l = g.createLinearGradient(0, -s * .56, 0, 0); l.addColorStop(0, '#d7bfa4'); l.addColorStop(.6, '#a88263'); l.addColorStop(1, '#f0dfc9'); ink(g, l, 1.4);
    for (const [x, y, r] of [[.14, -.52, .13], [.26, -.48, .15]]) { g.beginPath(); g.ellipse(x * s, y * s, r * s, r * s * 1.05, .2, 0, TAU); ink(g, '#a88263', 1.3); g.beginPath(); g.ellipse(x * s, y * s, r * s * .6, r * s * .66, .2, 0, TAU); g.fillStyle = '#efb7ab'; g.fill(); }
    g.fillStyle = DARK; g.beginPath(); g.arc(s * .44, -s * .29, s * .038, 0, TAU); g.fill(); g.fillStyle = '#d9776e'; g.beginPath(); g.arc(s * .62, -s * .2, s * .04, 0, TAU); g.fill();
    if (mail > 0) at(g, s * .6, -s * .1, .18, mail, mail, () => { g.beginPath(); g.roundRect(-s * .14, -s * .34, s * .24, s * .68, s * .1); ink(g, '#f6ead0', 1.4); g.beginPath(); g.ellipse(-s * .02, -s * .34, s * .12, s * .07, 0, 0, TAU); ink(g, '#e0c99c', 1); g.fillStyle = '#c0392f'; g.fillRect(-s * .14, -s * .05, s * .24, s * .1); g.beginPath(); g.arc(-s * .02, 0, s * .1, 0, TAU); ink(g, '#c0392f', 1); });
  });
}

/** Гончая, смотрит вправо, лапы в нуле: sniff — нос у земли, point — стойка (лапа поджата, хвост струной). @param {G} g @param {number} s @param {number} dir @param {number} ph @param {number} sniff @param {number} point */
export function hound(g, s, dir, ph, sniff, point) {
  const coat = '#b9793f', dark = '#7a4a26', cream = '#f3dfbd', run = 1 - point;
  at(g, 0, 0, 0, dir, 1, () => {
    const leg = (/** @type {number} */ X, /** @type {number} */ p, /** @type {string} */ c, /** @type {number} */ tuck = 0) => { const q = Math.sin(ph + p) * run, u = Math.max(0, Math.cos(ph + p)) * run * .16; limb(g, [[X * s, -s * .46], [(X + q * .1 + tuck * .12) * s, -s * (.28 + u + tuck * .08)], [(X + q * .24 + tuck * .02) * s, -s * (u + tuck * .2)], [(X + q * .26 + .05 + tuck * .03) * s, -s * (u + tuck * .16)]], s * .17, [c, cream, DARK]); };
    leg(-.36, .6, dark); leg(.2, 3.3, dark, point);
    const w = Math.sin(ph * .9) * .1 * run; line(g, [[-s * .48, -s * .58], [-s * .68, -s * mix(.78 + w, .62, point)], [-s * .82, -s * mix(1.02 + w * 2, .64, point)]], [[s * .1, DARK], [s * .06, coat]]);
    g.beginPath(); g.moveTo(-s * .52, -s * .58); g.quadraticCurveTo(-s * .2, -s * .68, s * .2, -s * .66); g.quadraticCurveTo(s * .38, -s * .6, s * .36, -s * .42); g.quadraticCurveTo(s * .16, -s * .3, -s * .1, -s * .38); g.quadraticCurveTo(-s * .4, -s * .4, -s * .52, -s * .58); g.closePath(); const l = g.createLinearGradient(0, -s * .7, 0, -s * .3); l.addColorStop(0, dark); l.addColorStop(.5, coat); l.addColorStop(1, cream); ink(g, l, 1.5);
    leg(-.3, 0, coat); leg(.28, 2.7, coat);
    const a = mix(-.18, .72, sniff), nx = s * mix(.42, .5, sniff), ny = -s * mix(.84, .34, sniff); g.beginPath(); g.moveTo(s * .14, -s * .64); g.quadraticCurveTo(s * .3, -s * .7, nx - s * .02, ny - s * .1); g.lineTo(nx + s * .04, ny + s * .1); g.quadraticCurveTo(s * .4, -s * .4, s * .26, -s * .38); g.closePath(); ink(g, coat, 1.4);
    at(g, nx, ny, a, s, s, () => { const lw = 1.4 / s; g.beginPath(); g.moveTo(-.12, -.06); g.quadraticCurveTo(.02, -.18, .14, -.09); g.lineTo(.34, -.02); g.quadraticCurveTo(.4, .05, .33, .1); g.quadraticCurveTo(.12, .16, -.06, .11); g.closePath(); ink(g, coat, lw); g.beginPath(); g.ellipse(.36, -.005, .045, .038, 0, 0, TAU); g.fillStyle = DARK; g.fill(); g.beginPath(); g.arc(.11, -.03, .024, 0, TAU); g.fill(); at(g, -.02, -.08, mix(.3, -.5, sniff) + Math.sin(ph) * .1 * run, 1, 1, () => { g.beginPath(); g.moveTo(-.06, 0); g.quadraticCurveTo(-.13, .2, 0, .29); g.quadraticCurveTo(.1, .2, .06, 0); g.closePath(); ink(g, dark, lw); }); });
  });
}
export const stag = creature('deer', 'beast');

/** Мысль: пузырь из клубов, внутри картинка kind 0 меч, 1 монета, 2 сердце, 3 кружка, 4 ключ. @param {G} g @param {number} r @param {number} kind @param {number} t */
export function thought(g, r, kind, t) {
  const n = 9, puffs = (/** @type {number} */ z) => { g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU + kind, R = r * (.34 + .07 * hash(i + kind * 7) + .02 * Math.sin(t / 130 + i * 2)) + z, x = Math.cos(a) * r * .84, y = Math.sin(a) * r * .62; g.moveTo(x + R, y); g.arc(x, y, R, 0, TAU); } g.rect(-r * .7, -r * .5, r * 1.4, r); };
  puffs(1.6); g.fillStyle = 'rgba(52, 34, 78, .95)'; g.fill(); puffs(0); const l = g.createRadialGradient(-r * .3, -r * .4, 0, 0, 0, r * 1.3); l.addColorStop(0, '#fff6ff'); l.addColorStop(.6, '#e6d2f4'); l.addColorStop(1, '#b796d6'); g.fillStyle = l; g.fill();
  const q = r * .5;
  if (kind === 0) at(g, 0, 0, -.8, 1, 1, () => dagger(g, q * 2.3, .4));
  else if (kind === 1) { g.beginPath(); g.arc(0, 0, q * .8, 0, TAU); ink(g, '#e9b550', 1.4); g.beginPath(); g.arc(0, 0, q * .5, 0, TAU); g.strokeStyle = '#96662a'; g.lineWidth = 1.4; g.stroke(); }
  else if (kind === 2) { g.beginPath(); g.moveTo(0, q * .8); g.bezierCurveTo(-q * 1.5, -q * .2, -q * .6, -q * 1.1, 0, -q * .35); g.bezierCurveTo(q * .6, -q * 1.1, q * 1.5, -q * .2, 0, q * .8); ink(g, '#e0525c', 1.4); }
  else if (kind === 3) { g.beginPath(); g.arc(q * .5, 0, q * .42, -1.4, 1.4); g.strokeStyle = DARK; g.lineWidth = q * .3; g.stroke(); g.beginPath(); g.roundRect(-q * .7, -q * .6, q * 1.2, q * 1.35, 2); ink(g, '#b9793f', 1.4); g.beginPath(); g.ellipse(-q * .1, -q * .62, q * .66, q * .28, 0, 0, TAU); ink(g, '#fff8e6', 1.2); }
  else at(g, 0, 0, -.6, 1, 1, () => key(g, q * 2));
}

/** Прядь: одна сужающаяся с концов полоса без швов. lead — где самое толстое место (0…1). @param {G} g @param {number[][]} pts @param {number} w @param {string} c @param {number} [lead] */
export function wisp(g, pts, w, c, lead = .7) {
  const n = pts.length - 1; if (n < 1) return; const e = pts.map(([x, y], i) => { const o = pts[Math.max(0, i - 1)], q = pts[Math.min(n, i + 1)], l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, u = i / n, b = w / 2 * (u < lead ? Math.sin(u / lead * Math.PI / 2) : Math.cos((u - lead) / (1 - lead) * Math.PI / 2) ** .7); return [x, y, -(q[1] - o[1]) / l * b, (q[0] - o[0]) / l * b]; });
  g.beginPath(); for (const [x, y, u, v] of e) g.lineTo(x + u, y + v); for (let i = n; i >= 0; i--) { const [x, y, u, v] = e[i]; g.lineTo(x - u, y - v); } g.closePath(); g.fillStyle = c; g.fill();
}

/** Воронка вихря: низ в нуле, h — рост, t — время. Тело из пыли, по нему рваные нити. @param {G} g @param {number} h @param {number} t @param {number} lean @param {number} grow */
export function devil(g, h, t, lean, grow) {
  if (grow <= .02) return; const mid = (/** @type {number} */ z) => lean * h * z * z + Math.sin(t / 95 - z * 5) * h * .07 * z, half = (/** @type {number} */ z) => h * (.035 + .34 * z ** 1.5) * (1 + .1 * Math.sin(z * 17 + t / 40)), top = grow, N = 14;
  // стенки: сзади плотнее, верх растворяется
  for (const [m, a] of [[1.12, .2], [.86, .26], [.5, .24]]) { const l = g.createLinearGradient(0, 0, 0, -h * top); l.addColorStop(0, `rgba(196, 158, 100, ${a * 1.7})`); l.addColorStop(.6, `rgba(180, 146, 98, ${a})`); l.addColorStop(1, 'rgba(180, 146, 98, 0)'); g.fillStyle = l; g.beginPath(); for (let i = 0; i <= N; i++) { const z = i / N * top; g.lineTo(mid(z) - half(z) * m, -h * z); } for (let i = N; i >= 0; i--) { const z = i / N * top; g.lineTo(mid(z) + half(z) * m, -h * z); } g.closePath(); g.fill(); }
  for (let i = 0; i < 34; i++) {
    const r = hash(i), z0 = top * (.02 + .95 * ((r + t / 2600) % 1)), b0 = hash(i + 40), len = .9 + 1.5 * hash(i + 80), a0 = t / (62 + 60 * z0) + i * 2.4, n = 10, pts = [], back = Math.sin(a0 + len / 2) < 0;
    for (let j = 0; j <= n; j++) { const u = j / n, z = z0 + (u - .5) * .07 * top, b = half(z) * (.82 + .3 * b0), a = a0 + u * len; pts.push([mid(z) + Math.cos(a) * b, -h * z + Math.sin(a) * b * .3]); }
    const al = (back ? .4 : .85) * (1 - .55 * z0) * (.5 + .5 * hash(i + 20)); wisp(g, pts, h * (.02 + .05 * hash(i + 60)) * (.6 + z0), back ? `rgba(150, 116, 70, ${al})` : i % 3 ? `rgba(222, 190, 134, ${al})` : `rgba(255, 242, 212, ${al})`);
  }
}

/** Навесной замок: open — дужка выскочила. Середина тела в нуле. @param {G} g @param {number} s @param {number} open */
export function padlock(g, s, open) {
  at(g, -s * .26, -s * .3 - open * s * .26, -open * .5, 1, 1, () => line(g, /** @type {P[]} */ ([[0, s * .2], [0, 0], ...Array.from({ length: 9 }, (_, i) => /** @type {P} */ ([s * .26 - Math.cos(Math.PI * i / 8) * s * .26, -Math.sin(Math.PI * i / 8) * s * .3])), [s * .52, s * (.2 - open * .14)]]), [[s * .2, DARK], [s * .13, '#8f9bb0'], [s * .045, '#eef3fb']]));
  g.beginPath(); g.roundRect(-s * .46, -s * .32, s * .92, s * .78, s * .12); const l = g.createLinearGradient(0, -s * .3, 0, s * .46); l.addColorStop(0, '#f0c873'); l.addColorStop(.5, '#bb8539'); l.addColorStop(1, '#77501f'); ink(g, l, 1.6);
  g.fillStyle = DARK; g.beginPath(); g.arc(0, s * .02, s * .1, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-s * .045, 0); g.lineTo(s * .045, 0); g.lineTo(s * .075, s * .26); g.lineTo(-s * .075, s * .26); g.closePath(); g.fill();
}
/** Звено цепи вдоль x. @param {G} g @param {number} r @param {boolean} side ребром к нам */
export function link(g, r, side) { g.lineCap = 'round'; const p = () => { g.beginPath(); if (side) { g.moveTo(-r * .8, 0); g.lineTo(r * .8, 0); } else g.ellipse(0, 0, r, r * .58, 0, 0, TAU); }; for (const [lw, c] of /** @type {[number, string][]} */ ([[r * .56, DARK], [r * .34, '#8b97ad'], [r * .12, '#eef3fb']])) { p(); g.lineWidth = lw; g.strokeStyle = c; g.stroke(); } }

/** Фейский дракончик с крыльями бабочки, летит вправо: flap — взмах. @param {G} g @param {number} s @param {number} dir @param {number} flap @param {number} t */
export function pixieDragon(g, s, dir, flap, t) {
  at(g, 0, 0, 0, dir, 1, () => {
    const wing = (/** @type {number} */ z, /** @type {string[]} */ c) => at(g, -s * .02, -s * .16, -.35 * z, 1, mix(.34, 1, (flap + 1) / 2), () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-s * .06, -s * .7, s * .5, -s * .92, s * .42, -s * .44); g.quadraticCurveTo(s * .3, -s * .14, 0, 0); ink(g, c[0], 1.2); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-s * .62, -s * .62, -s * .72, -s * .04, -s * .3, s * .04); g.closePath(); ink(g, c[1], 1.2); for (const [x, y, r] of [[.27, -.52, .1], [-.32, -.2, .08]]) { g.beginPath(); g.arc(x * s, y * s, r * s, 0, TAU); g.fillStyle = c[2]; g.fill(); } });
    wing(1.5, ['#b35ac9', '#7f4ac0', '#ffd98a']);
    const tail = /** @type {[number, number][]} */ (Array.from({ length: 9 }, (_, i) => [-s * (.02 + i * .1), s * (.04 + .1 * Math.sin(i * .8 - t / 80) * i / 5)])); limb(g, tail, s * .3, ['#39b88f', '#a7f2cf', DARK]);
    g.beginPath(); g.ellipse(s * .1, 0, s * .27, s * .17, -.35, 0, TAU); ink(g, '#39b88f', 1.4); g.beginPath(); g.ellipse(s * .13, s * .05, s * .17, s * .08, -.35, 0, TAU); g.fillStyle = '#d8ffe4'; g.fill();
    for (const x of [.0, .16]) line(g, [[x * s, s * .12], [(x - .05) * s, s * .24], [(x + .03) * s, s * .28]], [[s * .085, DARK], [s * .045, '#39b88f']]);
    at(g, s * .4, -s * .2, -.1, s, s, () => { const lw = 1.3 / s; for (const d of [-.05, .05]) { g.beginPath(); g.moveTo(d - .03, -.1); g.quadraticCurveTo(d - .14, -.26, d - .22, -.27); g.quadraticCurveTo(d - .06, -.2, d + .05, -.1); g.closePath(); ink(g, '#ffd98a', lw); } g.beginPath(); g.moveTo(-.18, .06); g.quadraticCurveTo(-.16, -.16, .04, -.14); g.quadraticCurveTo(.16, -.08, .28, .01); g.quadraticCurveTo(.26, .1, .1, .12); g.quadraticCurveTo(-.08, .16, -.18, .06); ink(g, '#39b88f', lw); g.beginPath(); g.ellipse(.03, -.02, .055, .065, 0, 0, TAU); ink(g, '#fff8e0', lw * .7); g.fillStyle = DARK; g.beginPath(); g.arc(.045, -.015, .03, 0, TAU); g.fill(); g.strokeStyle = DARK; g.lineWidth = lw * .8; g.beginPath(); g.arc(.14, .02, .07, .3, 1.6); g.stroke(); });
    wing(0, ['#ff9ad2', '#a86be6', '#fff0b8']);
  });
}

/** Призрачная кобра: растёт из нуля вверх на h; lean — выпад вбок (−1…1), hood — капюшон, bite — пасть. @param {G} g @param {number} h @param {number} t @param {number} lean @param {number} hood @param {number} bite @param {number} a прозрачность */
export function cobra(g, h, t, lean, hood, bite, a) {
  const n = 18, P = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, x = Math.sin(u * 4.4 + t / 260) * h * .13 * (1 - u * .7) + lean * h * .72 * u ** 2.2, y = -h * (u - Math.max(0, Math.abs(lean) - .1) * .9 * u ** 2.6); return [x, y, h * (.085 - .025 * u) + hood * h * .2 * Math.exp(-(((u - .78) / .12) ** 2))]; });
  const nrm = P.map(([x, y], i) => { const p = P[Math.max(0, i - 1)], q = P[Math.min(n, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
  const side = (/** @type {number} */ z) => { g.beginPath(); P.forEach(([x, y, b], i) => g.lineTo(x + nrm[i][0] * b * z, y + nrm[i][1] * b * z)); [...P].reverse().forEach(([x, y, b], j) => { const i = n - j; g.lineTo(x - nrm[i][0] * b * z, y - nrm[i][1] * b * z); }); g.closePath(); };
  g.save(); g.globalAlpha = a; g.lineJoin = 'round';
  // переливается, как масло на воде: видно, что её на самом деле нет
  const l = g.createLinearGradient(-h * .3, -h, h * .3, 0); const s = (Math.sin(t / 240) + 1) / 2; l.addColorStop(0, '#ff8fdc'); l.addColorStop(clamp(.2 + s * .3), '#a06bff'); l.addColorStop(clamp(.55 + s * .3), '#5fd6e8'); l.addColorStop(1, 'rgba(120, 80, 220, .2)');
  side(1); g.fillStyle = l; g.fill(); g.strokeStyle = '#f7e6ff'; g.lineWidth = 1.7; g.stroke();
  g.strokeStyle = 'rgba(255, 244, 255, .7)'; g.lineWidth = 1.3; for (let i = 1; i < n - 1; i++) { const [x, y, b] = P[i], [u, v] = nrm[i]; g.beginPath(); g.moveTo(x - u * b * .42, y - v * b * .42); g.quadraticCurveTo(x + v * b * .2, y - u * b * .2 + 2, x + u * b * .42, y + v * b * .42); g.stroke(); }
  const [hx, hy] = P[n], face = lean >= -.3 ? 1 : -1, turn = lean * 1.15;
  at(g, hx, hy, turn, face * h, h, () => {
    const lw = 1.6 / h, jaw = bite * .5; g.beginPath(); g.moveTo(-.09, .03); g.quadraticCurveTo(-.08, -.11, .06, -.11); g.quadraticCurveTo(.2, -.09, .22, -.02 - bite * .03); g.lineTo(.02, .02); g.closePath(); ink(g, '#d889ff', lw, '#f7e6ff');
    at(g, -.03, .02, jaw, 1, 1, () => { g.beginPath(); g.moveTo(-.05, 0); g.lineTo(.2, -.01); g.quadraticCurveTo(.14, .07, -.03, .06); g.closePath(); ink(g, '#9a5ce6', lw, '#f7e6ff'); });
    if (bite > .2) for (const x of [.13, .19]) { g.beginPath(); g.moveTo(x - .016, -.01); g.lineTo(x + .016, -.015); g.lineTo(x - .01, .085); g.closePath(); g.fillStyle = '#fff'; g.fill(); }
    g.fillStyle = '#fff36b'; g.beginPath(); g.ellipse(.08, -.06, .026, .02, -.3, 0, TAU); g.fill(); g.fillStyle = '#2b1140'; g.beginPath(); g.ellipse(.083, -.06, .006, .018, 0, 0, TAU); g.fill();
    if (bite < .2 && Math.sin(t / 110) > 0) { g.strokeStyle = '#ff5e9c'; g.lineWidth = lw; g.beginPath(); g.moveTo(.2, 0); g.lineTo(.29, .02); g.lineTo(.33, 0); g.moveTo(.29, .02); g.lineTo(.33, .045); g.stroke(); }
  });
  g.restore();
}

/** Человек на цыпочках: точки силуэта для пудры, рост 1, ступни в нуле. step — шаг, sneak — крадётся (руки к груди). @param {number} step @param {number} sneak @returns {P[]} */
export function sneaker(step, sneak) {
  /** @type {P[]} */ const pts = [], s = Math.sin(step), c = Math.cos(step), limbs = (/** @type {P[]} */ way, /** @type {number} */ w, /** @type {number} */ n) => { const f = road(way); for (let i = 0; i <= n; i++) { const [x, y] = f(i / n), [a, b] = f(Math.min(1, i / n + .05)), [d, e] = f(Math.max(0, i / n - .05)), l = Math.hypot(a - d, b - e) || 1; pts.push([x + (b - e) / l * w, y - (a - d) / l * w], [x - (b - e) / l * w, y + (a - d) / l * w]); } };
  const lean = .1 * sneak, H = -.52, hip = /** @type {P} */ ([0, H]), sh = /** @type {P} */ ([lean, -.8]);
  for (const [z, m] of [[1, s], [-1, -s]]) { const lift = Math.max(0, z * c) * .16; limbs([hip, [m * .13 + .06, -.27 - lift * .6], [m * .2, -.05 - lift], [m * .2 + .08, -.012 - lift * .8]], .042, 13); }
  limbs([hip, [lean * .5 - .01, -.66], sh], .1, 9);
  for (const z of [1, -1]) limbs([sh, [lean + .11 + z * .03 * s, -.68], [lean + mix(.02, .2, sneak) + z * .04, mix(-.5, -.74, sneak)]], .034, 8);
  for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; pts.push([lean * 1.3 + .02 + Math.cos(a) * .078, -.93 + Math.sin(a) * .098]); }
  return pts;
}
/** Раскрывается и гаснет: удобно для вспышек. @param {number} t @param {number} a @param {number} b @param {number} c */
export const flash = (t, a, b, c) => out(part(t, a, b)) * (1 - part(t, b, c));
export { shag };
