// Рисунки части «Колдун»: кто за каждым покровителем стоит. Сцены на листе — warlock.js, броски — warlock-rolls.js.
import { clamp, mix, rnd } from '../kit.js';
import { limb } from '../../roll-fx/draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
const TAU = Math.PI * 2, DARK = '#17141f';
/** Обвести и залить. @param {G} g @param {string | CanvasGradient} fill @param {number} [lw] @param {string} [line] */
export const ink = (g, fill, lw = 1.5, line = DARK) => { g.fillStyle = fill; g.fill(); g.strokeStyle = line; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); };
/** Точки кривой: f(доля) → место. @param {number} n @param {(q: number) => P} f @param {number} [to] @returns {P[]} */
export const line = (n, f, to = 1) => { const l = []; for (let i = 0; i <= n; i++) l.push(f(i / n * to)); return l; };

/** Звёзды внутри руки покровителя: место, величина, мерцание. */
const STARS = Array.from({ length: 34 }, (_, i) => [((i * 37) % 100) / 50 - 1, -((i * 61) % 100) / 34 + .9, .5 + ((i * 13) % 7) / 7, i]);
/**
 * Рука из ночного неба свисает сверху: ладонь в точке x, y, пальцы вниз. open — от горсти до раскрытой.
 * @param {G} g @param {number} x @param {number} y @param {number} s @param {number} open @param {number} t @param {number} top докуда рукав
 */
export function starHand(g, x, y, s, open, t, top) {
  g.save(); g.translate(x, y);
  const finger = (/** @type {number} */ i) => { const a = (i - 1.5) * mix(.1, .3, open), L = s * [.86, 1.04, 1, .8][i], bx = (i - 1.5) * s * .27, by = s * .42, kx = bx + Math.sin(a) * L * .5 + (i - 1.5) * s * .05, ky = by + Math.cos(a) * L * .5, c = mix(1.15, .1, open), ex = kx + Math.sin(a - (i - 1.5) * .16 * c) * L * .5 * mix(.5, 1, open), ey = ky + Math.cos(c * .8) * L * .5 * mix(.55, 1, open); return /** @type {P[]} */ ([[bx, by], [kx, ky], [ex, ey]]); };
  const thumb = /** @type {P[]} */ ([[-s * .46, s * .08], [-s * mix(.56, .84, open), s * .42], [-s * mix(.3, .86, open), s * .84]]);
  const all = [...[0, 1, 2, 3].map(finger), thumb], body = () => { g.moveTo(-s * .5, s * .5); g.quadraticCurveTo(-s * .62, 0, -s * .36, -s * .5); g.lineTo(-s * .52, top - y); g.lineTo(s * .5, top - y); g.lineTo(s * .34, -s * .5); g.quadraticCurveTo(s * .62, 0, s * .52, s * .5); g.closePath(); };
  g.lineCap = g.lineJoin = 'round';
  const pass = (/** @type {number} */ more, /** @type {string} */ col) => { g.strokeStyle = g.fillStyle = col; for (const [i, f] of all.entries()) { g.lineWidth = s * (i === 4 ? .27 : .25) + more; g.beginPath(); g.moveTo(...f[0]); g.quadraticCurveTo(...f[1], ...f[2]); g.stroke(); } g.beginPath(); body(); g.fill(); if (more) { g.lineWidth = more; g.stroke(); } };
  pass(5, '#b9a4ff'); pass(2.6, '#241a45'); pass(0, '#33255f');
  // звёзды видны только внутри руки
  for (const [u, v, r, i] of STARS) {
    const X = u * s * .4, Y = v * s; if (Y < top - y) continue;
    g.fillStyle = i % 5 ? '#fff' : '#9fe8ff'; g.globalAlpha = .45 + .55 * Math.abs(Math.sin(t / 260 + i)); g.beginPath(); g.arc(X, Y, r * s * .034, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
  g.strokeStyle = '#f0c66a'; g.lineWidth = s * .1; g.beginPath(); g.moveTo(-s * .37, -s * .52); g.quadraticCurveTo(0, -s * .42, s * .35, -s * .52); g.stroke();
  g.restore();
}
/** Кристалл ячейки. @param {G} g @param {number} x @param {number} y @param {number} r @param {number} a */
export function gem(g, x, y, r, a) {
  g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, -r * 1.25); g.lineTo(r * .8, 0); g.lineTo(0, r * 1.25); g.lineTo(-r * .8, 0); g.closePath(); ink(g, '#4fc3ea');
  g.beginPath(); g.moveTo(0, -r * 1.25); g.lineTo(0, r * 1.25); g.lineTo(-r * .8, 0); g.closePath(); g.fillStyle = '#d8f7ff'; g.fill(); g.restore();
}

/** Цветок: пять лепестков. open 0…1. @param {G} g @param {number} x @param {number} y @param {number} r @param {number} open @param {number} a @param {string} c */
export function bloom(g, x, y, r, open, a, c) {
  if (open <= .03) return;
  g.save(); g.translate(x, y); g.rotate(a); g.scale(open, open);
  for (let i = 0; i < 5; i++) { g.save(); g.rotate(i / 5 * TAU); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-r * .62, -r * .5, -r * .5, -r * 1.12, 0, -r * .94); g.bezierCurveTo(r * .5, -r * 1.12, r * .62, -r * .5, 0, 0); ink(g, c, 1, 'rgba(70, 30, 70, .75)'); g.restore(); }
  g.beginPath(); g.arc(0, 0, r * .26, 0, TAU); g.fillStyle = '#ffe58a'; g.fill(); g.restore();
}
/** Ветки одного рога: [от какой ветки, где на ней, угол, длина, когда растёт]. */
const TINES = [[-1, 0, -1.12, 1, 0], [0, .3, -1.95, .4, .22], [0, .52, -.42, .46, .38], [0, .72, -1.75, .42, .52], [0, .88, -.35, .34, .64], [2, .55, -1.35, .26, .7]];
/**
 * Пара рогов из точек x ± gap, y вверх на H. grow 0…1. Вернёт кончики: [x, y, доля].
 * @param {G} g @param {number} x @param {number} y @param {number} gap @param {number} H @param {number} grow @param {string[]} c @returns {[number, number, number][]}
 */
export function antlers(g, x, y, gap, H, grow, c) {
  const tips = /** @type {[number, number, number][]} */ ([]);
  for (const s of [-1, 1]) {
    /** @type {{at: (q: number) => P}[]} */ const all = [];
    for (const [from, where, a, L, late] of TINES) {
      const [x0, y0] = from < 0 ? [x + s * gap, y] : all[from].at(where), z = clamp((grow - late) / (1 - late) * 1.25), at = (/** @type {number} */ q) => /** @type {P} */ ([x0 + s * (Math.cos(a) * L * H * q + Math.sin(q * Math.PI) * H * .13 * L), y0 + Math.sin(a) * L * H * q]);
      all.push({ at }); if (z <= 0) continue;
      limb(g, line(9, at, z), H * (from < 0 ? .13 : .085), c); const [X, Y] = at(z); if (from >= 0) tips.push([X, Y, clamp((z - .8) / .2)]);
    }
  }
  return tips;
}

/** Бабочка: flap — взмах, крылья смотрят вверх. @param {G} g @param {number} x @param {number} y @param {number} r @param {number} a @param {number} flap @param {string} c @param {string} c2 */
export function moth(g, x, y, r, a, flap, c, c2) {
  g.save(); g.translate(x, y); g.rotate(a);
  for (const s of [-1, 1]) {
    g.save(); g.scale(s * mix(.25, 1, Math.abs(Math.cos(flap))), 1);
    g.beginPath(); g.moveTo(0, r * .1); g.bezierCurveTo(r * .3, r * .1, r * .95, r * .3, r * .62, r * .86); g.quadraticCurveTo(r * .2, r * .9, 0, r * .2); ink(g, c2, 1.2);
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * .2, -r * .9, r * 1.1, -r * 1.25, r * 1.2, -r * .62); g.bezierCurveTo(r * 1.16, -r * .06, r * .5, r * .22, 0, r * .16); ink(g, c, 1.2);
    g.beginPath(); g.arc(r * .76, -r * .54, r * .17, 0, TAU); g.fillStyle = '#fff6ea'; g.fill(); g.restore();
  }
  g.beginPath(); g.ellipse(0, r * .06, r * .1, r * .46, 0, 0, TAU); g.fillStyle = DARK; g.fill(); g.restore();
}

/** Глаз Древнего: open 0…1, lx, ly куда смотрит (−1…1), slit — сузился зрачок. @param {G} g @param {number} x @param {number} y @param {number} R @param {number} open @param {number} lx @param {number} ly @param {number} slit */
export function eye(g, x, y, R, open, lx, ly, slit) {
  const h = R * .74 * open, lid = () => { g.beginPath(); g.moveTo(x - R, y); g.quadraticCurveTo(x, y - h * 1.7, x + R, y); g.quadraticCurveTo(x, y + h * 1.7, x - R, y); g.closePath(); };
  g.lineCap = g.lineJoin = 'round';
  lid(); g.strokeStyle = DARK; g.lineWidth = R * .3; g.stroke(); g.strokeStyle = '#5b3f86'; g.lineWidth = R * .19; g.stroke(); g.fillStyle = '#efe6c8'; g.fill();
  if (open > .08) {
    g.save(); lid(); g.clip(); const X = x + lx * R * .42, Y = y + ly * h * .5, r = R * .5;
    g.beginPath(); g.arc(X, Y, r, 0, TAU); const l = g.createRadialGradient(X, Y, r * .1, X, Y, r); l.addColorStop(0, '#fff3a8'); l.addColorStop(.45, '#3fd6b4'); l.addColorStop(1, '#205a78'); ink(g, l, 1.6);
    g.strokeStyle = 'rgba(16, 48, 70, .6)'; g.lineWidth = 1.1; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; g.beginPath(); g.moveTo(X + Math.cos(a) * r * .5, Y + Math.sin(a) * r * .5); g.lineTo(X + Math.cos(a) * r * .92, Y + Math.sin(a) * r * .92); g.stroke(); }
    // зрачок не человеческий: песочные часы на боку
    const pw = r * mix(.62, .84, slit), ph = r * mix(.5, .17, slit); g.beginPath(); g.moveTo(X - pw, Y - ph); g.quadraticCurveTo(X, Y - ph * .1, X + pw, Y - ph); g.quadraticCurveTo(X + pw * 1.12, Y, X + pw, Y + ph); g.quadraticCurveTo(X, Y + ph * .1, X - pw, Y + ph); g.quadraticCurveTo(X - pw * 1.12, Y, X - pw, Y - ph); g.fillStyle = '#120c1d'; g.fill();
    g.fillStyle = 'rgba(255, 255, 255, .92)'; g.beginPath(); g.ellipse(X - r * .36, Y - r * .46, r * .2, r * .12, -.6, 0, TAU); g.fill(); g.restore();
  }
  // ресницы-щупальца
  for (let i = 0; i < 7; i++) { const u = (i + .5) / 7 * 2 - 1, X = x + u * R * .9, Y = y - h * .85 * (1 - u * u) - R * .06, L = R * (.2 + .24 * open); limb(g, line(6, (q) => [X + (u * L * .8 + Math.sin(q * 4 + i) * R * .05) * q, Y - L * q * (1 - Math.abs(u) * .4)]), R * .13, ['#5b3f86', '#a888dc', DARK]); }
}

/** Ведьмовской клинок вдоль x: гарда в нуле, остриё в L. lit — сколько рун горит (0…1). @param {G} g @param {number} L @param {number} b @param {number} lit @param {number} [t] */
export function hexblade(g, L, b, lit, t = 0) {
  // лезвие с зазубринами по нижней кромке
  const edge = () => { g.beginPath(); g.moveTo(0, -b); g.lineTo(L * .8, -b * .86); g.quadraticCurveTo(L * .93, -b * .5, L, 0); g.lineTo(L * .8, b * .72); for (let i = 0; i < 5; i++) { const x = L * (.74 - i * .15); g.lineTo(x, b * .84); g.lineTo(x - L * .035, b * 1.36); g.lineTo(x - L * .06, b * .8); } g.lineTo(0, b); g.closePath(); };
  edge(); g.strokeStyle = 'rgba(176, 110, 255, .95)'; g.lineWidth = 4.4; g.lineJoin = 'round'; g.stroke(); edge(); g.fillStyle = '#1c1528'; g.fill();
  g.beginPath(); g.moveTo(0, -b * .74); g.lineTo(L * .8, -b * .64); g.quadraticCurveTo(L * .92, -b * .4, L * .97, 0); g.lineTo(0, -b * .1); g.closePath(); g.fillStyle = '#4a3b66'; g.fill();
  g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const q = (i + .5) / 6, x = L * (.09 + q * .74), a = clamp(lit * 6 - i); if (a <= 0) continue; const s = b * .52, R = [[-1, -1, 0, 1, 1, -1], [-.7, -1, -.7, 1, .8, 0, -.7, -.2], [0, -1, 0, 1, .9, .2], [-1, 0, 0, -1, 1, 0, 0, 1], [-.8, 1, 0, -1, .8, 1], [-.8, -.8, .8, .8, .8, -.8]][i]; g.beginPath(); for (let j = 0; j < R.length; j += 2) g.lineTo(x + R[j] * s, R[j + 1] * s); for (const [w, c] of /** @type {[number, string][]} */ ([[b * .42, `rgba(190, 90, 255, ${.55 * a})`], [b * .17, `rgba(246, 226, 255, ${a * (.85 + .15 * Math.sin(t / 60 + i))})`]])) { g.strokeStyle = c; g.lineWidth = w; g.stroke(); } }
  g.fillStyle = '#3a2a30'; g.beginPath(); g.roundRect(-b * 4.6, -b * .5, b * 4.6, b, 2); ink(g, '#4b3038');
  g.beginPath(); g.moveTo(b * .5, -b * 2.7); g.quadraticCurveTo(-b * 1.1, -b * 1.2, -b * .5, 0); g.quadraticCurveTo(-b * 1.1, b * 1.2, b * .5, b * 2.7); g.quadraticCurveTo(b * .7, 0, b * .5, -b * 2.7); g.closePath(); ink(g, '#7d6a9c');
  g.beginPath(); g.arc(-b * 4.9, 0, b * .9, 0, TAU); ink(g, '#c47bff');
}

/** Призрак: капюшон, пустые глаза, рваный хвост. bow — поклон. tail — куда тянет хвост. @param {G} g @param {number} x @param {number} y @param {number} s @param {number} a @param {number} t @param {number} al @param {number} tail */
export function specter(g, x, y, s, a, t, al, tail) {
  if (al <= 0) return;
  g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = al;
  const hem = Array.from({ length: 9 }, (_, i) => { const u = i / 8 * 2 - 1; return [u * s * .72 + tail * s * .6, s * (1.35 + .42 * (i % 2) + .1 * Math.sin(t / 70 + i * 2)) * (1 - .22 * u * u)]; });
  g.beginPath(); g.moveTo(0, -s); g.bezierCurveTo(s * .72, -s, s * .66, -s * .1, s * .8, s * .3); g.quadraticCurveTo(s * .76 + tail * s * .3, s * .8, hem[8][0], hem[8][1]); for (let i = 7; i >= 0; i--) g.lineTo(hem[i][0], hem[i][1]); g.quadraticCurveTo(-s * .76 + tail * s * .3, s * .8, -s * .8, s * .3); g.bezierCurveTo(-s * .66, -s * .1, -s * .72, -s, 0, -s); g.closePath();
  const l = g.createLinearGradient(0, -s, 0, s * 1.5); l.addColorStop(0, '#eaf6f2'); l.addColorStop(.5, '#a5cfcb'); l.addColorStop(1, 'rgba(96, 140, 160, .35)'); ink(g, l, 1.6, '#24343f');
  g.beginPath(); g.ellipse(0, -s * .3, s * .43, s * .5, 0, 0, TAU); g.fillStyle = '#22303c'; g.fill();
  g.fillStyle = '#dffcf2'; for (const e of [-1, 1]) { g.beginPath(); g.ellipse(e * s * .18, -s * .4, s * .1, s * .15, e * .3, 0, TAU); g.fill(); }
  g.beginPath(); g.ellipse(0, -s * .06, s * .09, s * .17, 0, 0, TAU); g.fill();
  for (const e of [-1, 1]) limb(g, line(7, (q) => [e * s * (.7 + .34 * Math.sin(q * 2.4)), s * (.1 + q * .72 + .05 * Math.sin(t / 80 + e))]), s * .26, ['#c2e2dc', '#f4fffb', '#24343f']);
  g.restore();
}
/** Цепь: звенья через одно боком. @param {G} g @param {P[]} pts @param {number} r @param {string[]} c */
export function chain(g, pts, r, c) {
  let run = 0;
  for (let i = 1, n = 0; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], d = Math.hypot(x1 - x0, y1 - y0); run += d; if (run < r * 1.7) continue; run = 0; n++; g.save(); g.translate(x1, y1); g.rotate(Math.atan2(y1 - y0, x1 - x0)); g.beginPath(); g.ellipse(0, 0, r * 1.25, n % 2 ? r * .74 : r * .2, 0, 0, TAU); g.strokeStyle = DARK; g.lineWidth = r * .82; g.stroke(); g.strokeStyle = c[n % 2]; g.lineWidth = r * .44; g.stroke(); g.restore(); }
}

/** Череп анфас: jaw — раскрыта челюсть, glow — огонь в глазницах. @param {G} g @param {number} x @param {number} y @param {number} s @param {number} jaw @param {number} glow @param {number} a */
export function skull(g, x, y, s, jaw, glow, a) {
  g.save(); g.translate(x, y); g.rotate(a);
  const J = s * (.1 + .52 * jaw);
  g.beginPath(); g.moveTo(-s * .5, s * .36 + J * .3); g.lineTo(-s * .4, s * .72 + J); g.quadraticCurveTo(0, s * 1.02 + J, s * .4, s * .72 + J); g.lineTo(s * .5, s * .36 + J * .3); g.lineTo(s * .34, s * .5 + J * .8); g.lineTo(-s * .34, s * .5 + J * .8); g.closePath(); ink(g, '#b9b7a0');
  if (jaw > .05) { g.beginPath(); g.moveTo(-s * .36, s * .46); g.lineTo(s * .36, s * .46); g.lineTo(s * .32, s * .56 + J * .8); g.lineTo(-s * .32, s * .56 + J * .8); g.closePath(); g.fillStyle = '#1a2320'; g.fill(); }
  g.beginPath(); g.moveTo(-s * .42, s * .5); g.quadraticCurveTo(-s * .52, s * .26, -s * .8, s * .16); g.bezierCurveTo(-s * 1.12, -s * .5, -s * .66, -s * 1.12, 0, -s * 1.12); g.bezierCurveTo(s * .66, -s * 1.12, s * 1.12, -s * .5, s * .8, s * .16); g.quadraticCurveTo(s * .52, s * .26, s * .42, s * .5); g.closePath();
  const l = g.createLinearGradient(0, -s, 0, s * .6); l.addColorStop(0, '#f1eedb'); l.addColorStop(1, '#b8b69e'); ink(g, l, 1.8);
  for (const e of [-1, 1]) { g.beginPath(); g.moveTo(e * s * .14, -s * .02); g.quadraticCurveTo(e * s * .2, -s * .4, e * s * .56, -s * .42); g.quadraticCurveTo(e * s * .76, -s * .06, e * s * .46, s * .12); g.closePath(); g.fillStyle = '#16201d'; g.fill(); if (glow > 0) { const X = e * s * .4, Y = -s * .13, r = s * .3, h = g.createRadialGradient(X, Y, 0, X, Y, r); h.addColorStop(0, `rgba(226, 255, 226, ${glow})`); h.addColorStop(.35, `rgba(126, 240, 178, ${.85 * glow})`); h.addColorStop(1, 'rgba(60, 190, 140, 0)'); g.fillStyle = h; g.fillRect(X - r, Y - r, r * 2, r * 2); } }
  g.beginPath(); g.moveTo(0, s * .1); g.lineTo(-s * .13, s * .32); g.lineTo(s * .13, s * .32); g.closePath(); g.fillStyle = '#16201d'; g.fill();
  g.strokeStyle = '#4b4a3c'; g.lineWidth = Math.max(1, s * .045); for (const y0 of [s * .4, s * .52 + J * .82]) for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * s * .13, y0); g.lineTo(i * s * .13, y0 + s * .13); g.stroke(); }
  g.beginPath(); g.moveTo(s * .2, -s * 1.02); g.lineTo(s * .32, -s * .8); g.lineTo(s * .22, -s * .66); g.lineTo(s * .36, -s * .5); g.stroke();
  g.restore();
}
/** Костлявый палец, обхвативший край: от корня x, y внутрь на L. s — в какую сторону. @param {G} g @param {number} x @param {number} y @param {number} L @param {number} s @param {number} b */
export function bone(g, x, y, L, s, b) {
  if (L < 1) return;
  g.lineCap = 'round'; const P = [[x - s * L * .25, y - b * .4], [x + s * L * .28, y - b * .7], [x + s * L * .68, y], [x + s * L, y + b * 1.1]];
  for (let i = 0; i < 3; i++) { const [a, c] = [P[i], P[i + 1]], w = b * (1.15 - i * .17); for (const [lw, col] of /** @type {[number, string][]} */ ([[w + 2.8, DARK], [w, '#d9d6bf']])) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.stroke(); } }
  for (const [X, Y] of P.slice(1, 3)) { g.beginPath(); g.arc(X, Y, b * .74, 0, TAU); ink(g, '#efecd6', 1.3); }
  g.beginPath(); g.moveTo(P[3][0] - s * b * .3, P[3][1] - b * .5); g.lineTo(P[3][0] + s * b * 1.5, P[3][1] + b * .9); g.lineTo(P[3][0] - s * b * .2, P[3][1] + b * .6); g.closePath(); ink(g, '#5c5a49', 1.1);
}

/**
 * Джинн по пояс из дыма: пояс в точке x, y, s — полширины плеч. fold 1 — руки на груди, 0 — правая поднята. nod — кивок. Вернёт место ладони.
 * @param {G} g @param {number} x @param {number} y @param {number} s @param {number} fold @param {number} nod @returns {P}
 */
export function genie(g, x, y, s, fold, nod) {
  g.save(); g.translate(x, y);
  const SKIN = '#3f9fb4', LIT = '#8fe0de', arm = (/** @type {P[]} */ p, /** @type {number} */ w) => { g.lineCap = g.lineJoin = 'round'; for (const [lw, c] of /** @type {[number, string][]} */ ([[w + 3, DARK], [w, SKIN], [w * .3, LIT]])) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); p.forEach(([X, Y]) => g.lineTo(X, Y - (lw === w * .3 ? w * .18 : 0))); g.stroke(); } };
  const hand = /** @type {P} */ ([mix(s * 1.35, -s * .38, fold), mix(-s * 2.35, -s * .92, fold)]), elbow = /** @type {P} */ ([mix(s * 1.5, s * 1.12, fold), mix(-s * 1.25, -s * .62, fold)]);
  g.beginPath(); g.moveTo(-s * .3, 0); g.quadraticCurveTo(-s * .62, -s * .7, -s * 1.02, -s * 1.42); g.quadraticCurveTo(-s * .5, -s * 1.8, 0, -s * 1.72); g.quadraticCurveTo(s * .5, -s * 1.8, s * 1.02, -s * 1.42); g.quadraticCurveTo(s * .62, -s * .7, s * .3, 0); g.closePath(); const l = g.createLinearGradient(-s, 0, s, 0); l.addColorStop(0, '#2c7c94'); l.addColorStop(.45, '#58bcc8'); l.addColorStop(1, '#2f8299'); ink(g, l, 1.7);
  g.beginPath(); g.moveTo(-s * .9, -s * 1.5); g.lineTo(-s * .34, -s * .16); g.lineTo(-s * .5, -s * .1); g.lineTo(-s * 1.04, -s * 1.38); g.closePath(); ink(g, '#d9a94e', 1.2); g.beginPath(); g.moveTo(s * .9, -s * 1.5); g.lineTo(s * .34, -s * .16); g.lineTo(s * .5, -s * .1); g.lineTo(s * 1.04, -s * 1.38); g.closePath(); ink(g, '#d9a94e', 1.2);
  g.save(); g.translate(0, -s * 1.72); g.rotate(nod * .1); g.translate(0, nod * s * .2);
  g.beginPath(); g.ellipse(0, -s * .38, s * .42, s * .5, 0, 0, TAU); ink(g, '#58bcc8', 1.6);
  g.beginPath(); g.moveTo(-s * .16, 0); g.quadraticCurveTo(0, s * .42, s * .1, s * .4); g.quadraticCurveTo(s * .1, s * .1, s * .16, 0); g.closePath(); ink(g, '#1f2b40', 1);
  g.strokeStyle = DARK; g.lineWidth = s * .07; g.lineCap = 'round'; for (const e of [-1, 1]) { g.beginPath(); g.moveTo(e * s * .28, -s * .5); g.lineTo(e * s * .1, -s * .42); g.stroke(); g.fillStyle = '#fff1b8'; g.beginPath(); g.ellipse(e * s * .18, -s * .34 + nod * s * .04, s * .08, s * .06 * (1 - nod * .7), 0, 0, TAU); g.fill(); }
  g.beginPath(); g.moveTo(-s * .2, -s * .1); g.quadraticCurveTo(0, -s * .2, s * .2, -s * .1); g.stroke();
  g.beginPath(); g.ellipse(0, -s * .88, s * .58, s * .36, 0, 0, TAU); ink(g, '#f4ead2', 1.6); g.strokeStyle = 'rgba(140, 110, 70, .8)'; g.lineWidth = 1.2; for (const d of [-.3, 0, .3]) { g.beginPath(); g.ellipse(d * s, -s * .88, s * .22, s * .33, d, 0, TAU); g.stroke(); }
  g.beginPath(); g.arc(0, -s * .8, s * .13, 0, TAU); ink(g, '#d94f5c', 1.2); limb(g, line(6, (q) => [s * .1 * Math.sin(q * 3), -s * (1.15 + q * .5)]), s * .16, ['#d94f5c', '#ffb0a8', DARK]); g.restore();
  arm([[-s * .96, -s * 1.32], [-s * 1.1, -s * .66], [s * .42, -s * .74]], s * .36);
  arm([[s * .96, -s * 1.32], elbow, hand], s * .36);
  g.strokeStyle = '#d9a94e'; g.lineWidth = s * .16; const u = .7, X = mix(elbow[0], hand[0], u), Y = mix(elbow[1], hand[1], u), a = Math.atan2(hand[1] - elbow[1], hand[0] - elbow[0]) + Math.PI / 2; g.beginPath(); g.moveTo(X + Math.cos(a) * s * .2, Y + Math.sin(a) * s * .2); g.lineTo(X - Math.cos(a) * s * .2, Y - Math.sin(a) * s * .2); g.stroke();
  g.restore();
  return [x + hand[0], y + hand[1]];
}

/** Щупальце глубин с присосками вдоль внутренней стороны s. @param {G} g @param {P[]} pts @param {number} w @param {number} s */
export function tentacle(g, pts, w, s) {
  if (pts.length < 3) return;
  limb(g, pts, w + 3, ['#0d2a33', '#0d2a33']); limb(g, pts, w, ['#1f7f86', '#8ff0dc', '']);
  for (let i = 1; i < pts.length - 2; i++) { const q = i / (pts.length - 1), [x0, y0] = pts[i - 1], [x1, y1] = pts[i + 1], l = Math.hypot(x1 - x0, y1 - y0) || 1, h = w * .5 * (1 - q) ** .7, X = pts[i][0] - (y1 - y0) / l * h * .52 * s, Y = pts[i][1] + (x1 - x0) / l * h * .52 * s, r = h * .36; if (r < .8) continue; g.beginPath(); g.arc(X, Y, r, 0, TAU); g.fillStyle = '#c8f7e6'; g.fill(); g.beginPath(); g.arc(X, Y, r * .5, 0, TAU); g.fillStyle = '#1a5f69'; g.fill(); }
}
/** Случайная ветка-жила из точки. @param {number} x @param {number} y @param {number} a @param {number} L @param {number} n @returns {P[]} */
export const vein = (x, y, a, L, n) => { const s = /** @type {P[]} */ ([[x, y]]); for (let i = 0; i < n; i++) { a += rnd(-.6, .6); x += Math.cos(a) * L / n; y += Math.sin(a) * L / n; s.push([x, y]); } return s; };
/** Ломаная до доли q. @param {G} g @param {P[]} pts @param {number} q */
export function partial(g, pts, q) { const L = (pts.length - 1) * clamp(q); g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) { const f = clamp(L - i + 1); if (f <= 0) break; g.lineTo(mix(pts[i - 1][0], pts[i][0], f), mix(pts[i - 1][1], pts[i][1], f)); } }
