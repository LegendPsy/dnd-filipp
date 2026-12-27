// Рисунки части «Следопыт»: звери, снасть охотника, рой, дрейк. Сцены на листе — ranger.js, броски — ranger-rolls.js.
import { clamp, inn, mix, out, part, rnd } from '../kit.js';
import { limb } from '../../roll-fx/draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
const TAU = Math.PI * 2, DARK = '#17141f';
/** Обвести и залить. @param {G} g @param {string | CanvasGradient} fill @param {number} [lw] @param {string} [line] */
export const ink = (g, fill, lw = 1.5, line = DARK) => { g.fillStyle = fill; g.fill(); g.strokeStyle = line; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); };
/** Точки кривой: f(доля) → место. @param {number} n @param {(q: number) => P} f @param {number} [to] @returns {P[]} */
export const line = (n, f, to = 1) => { const l = []; for (let i = 0; i <= n; i++) l.push(f(i / n * to)); return l; };
/** Плавная кривая через точки. @param {P[]} p @param {number} [n] шагов между соседними @returns {P[]} */
export function smooth(p, n = 5) {
  const l = /** @type {P[]} */ ([]);
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
    for (let j = 0; j < n; j++) { const q = j / n, z = (/** @type {0 | 1} */ k) => .5 * (2 * b[k] + (c[k] - a[k]) * q + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * q * q + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * q ** 3); l.push([z(0), z(1)]); }
  }
  l.push(p[p.length - 1]);
  return l;
}
/** Замкнутая фигура через точки, мягкая. @param {G} g @param {number[]} p x, y, x, y… @param {number} s @param {number} [f] минус один: смотрит влево */
export function blob(g, p, s, f = 1) {
  const n = p.length / 2, at = (/** @type {number} */ i) => [p[(i % n) * 2] * s * f, p[(i % n) * 2 + 1] * s];
  g.beginPath();
  for (let i = 0; i < n; i++) { const [x, y] = at(i), [u, v] = at(i + 1); if (!i) g.moveTo((x + u) / 2, (y + v) / 2); const [a, b] = at(i + 2); g.quadraticCurveTo(u, v, (u + a) / 2, (v + b) / 2); }
  g.closePath();
}

/** Линии наскального зверя: от −1 до 1, морда вправо, в том порядке, в каком их ведёт палец. */
export const BISON = [
  [[-.84, -.06], [-.7, -.36], [-.3, -.42], [.02, -.82], [.3, -.86], [.52, -.5], [.74, -.3], [.92, .06], [.86, .26], [.7, .3], [.62, .5], [.52, .2]],
  [[.52, .2], [.4, .52], [.02, .32], [-.44, .42], [-.76, .22], [-.84, -.06]],
  [[.56, -.46], [.76, -.56], [.86, -.8], [.76, -.98]], [[.36, .46], [.38, .98]], [[.18, .42], [.12, .94]], [[-.5, .4], [-.46, .98]], [[-.68, .3], [-.76, .94]], [[-.84, -.06], [-.98, .12], [-.95, .44]],
].map((p) => smooth(/** @type {P[]} */ (p)));

/**
 * Волк боком: лапы стоят на y = 0, s — высота в холке. run — шаг галопа в радианах, lie 0…1 — лёг, head −1…1 — опустил или поднял голову,
 * wag — хвост, jaw — пасть. f −1: смотрит влево. @param {G} g @param {number} x @param {number} y @param {number} s
 * @param {{f?: number, run?: number, gait?: number, lie?: number, head?: number, wag?: number, jaw?: number, c?: string[]}} [o] c — шерсть, светлое брюхо, тёмная спина
 */
export function wolf(g, x, y, s, { f = 1, run = 0, gait = 0, lie = 0, head = 0, wag = 0, jaw = 0, c = ['#7d8794', '#d5dbe0', '#454d5c'] } = {}) {
  g.save(); g.translate(x, y); g.scale(f, 1);
  const by = -s * mix(.72, .26, lie), bob = Math.sin(run) * .09 * gait, leg = (/** @type {number} */ X, /** @type {number} */ ph, /** @type {boolean} */ far, /** @type {boolean} */ hind) => {
    const a = Math.sin(run + ph) * gait, up = Math.max(0, Math.cos(run + ph)) * gait, x0 = X * s, y0 = by + s * .1, kx = x0 + a * s * .32 + (hind ? -.1 : .04) * s, ky = mix(-s * .34, -s * .1, lie) - up * s * .16, fx = x0 + a * s * .66 + lie * s * .34, fy = -up * s * .3;
    limb(g, line(6, (q) => { const u = 1 - q; return [u * u * x0 + 2 * u * q * kx + q * q * fx, u * u * y0 + 2 * u * q * ky + q * q * fy]; }), s * .25, far ? [c[2], c[2], DARK] : [c[0], c[1], DARK]);
    g.beginPath(); g.ellipse(fx + s * .05, fy - s * .02, s * .1, s * .06, 0, 0, TAU); ink(g, far ? c[2] : c[1], 1);
  };
  leg(.42, .5, true, false); leg(-.52, 2.7, true, true);
  const T = wag * .5; limb(g, line(7, (q) => [-s * (.72 + q * .5), by - s * .1 + (q * q * (.3 - gait * .34 - lie * .1) + T * q * q) * s]), s * .34, [c[0], c[1], DARK]);
  g.save(); g.translate(0, by + bob * s); g.rotate(-bob * .8);
  blob(g, [-.78, -.12, -.5, -.3, 0, -.24, .42, -.36, .66, -.2, .6, .12, .2, .24, -.3, .1, -.66, .16], s); ink(g, c[0], 1.6);
  blob(g, [.56, .06, .3, .2, -.1, .13, -.3, .06, .1, .04, .46, -.06], s); g.fillStyle = c[1]; g.fill();
  blob(g, [-.7, -.18, -.4, -.27, 0, -.21, .4, -.32, .5, -.24, 0, -.14, -.5, -.17], s); g.fillStyle = c[2]; g.fill();
  g.save(); g.translate(s * .56, -s * .2); g.rotate(-head * .55 + (lie ? .35 * lie : 0));
  blob(g, [-.16, .3, -.14, -.12, .1, -.34, .3, -.2, .3, .1, .06, .36], s); ink(g, c[0], 1.4);
  if (jaw > .03) { g.save(); g.translate(s * .3, -s * .1); g.rotate(jaw * .6); g.beginPath(); g.moveTo(-s * .06, 0); g.lineTo(s * .34, s * .03); g.lineTo(s * .28, s * .1); g.lineTo(-s * .04, s * .13); g.closePath(); ink(g, '#b8574f', 1.2); g.restore(); }
  blob(g, [.1, -.42, .3, -.46, .46, -.34, .72, -.24, .72, -.13, .48, -.06, .22, -.04, .06, -.18], s); ink(g, c[0], 1.4);
  blob(g, [.36, -.2, .72, -.18, .68, -.11, .46, -.05, .24, -.05], s); g.fillStyle = c[1]; g.fill();
  for (const e of [-.02, .13]) { g.beginPath(); g.moveTo(s * (.06 + e), -s * .34); g.lineTo(s * (.08 + e), -s * .66); g.lineTo(s * (.24 + e), -s * .38); g.closePath(); ink(g, e < 0 ? c[2] : c[0], 1.2); }
  g.fillStyle = DARK; g.beginPath(); g.ellipse(s * .73, -s * .22, s * .05, s * .04, 0, 0, TAU); g.fill();
  if (lie < .9) { g.fillStyle = '#ffd76a'; g.beginPath(); g.ellipse(s * .38, -s * .29, s * .05, s * .035, .3, 0, TAU); g.fill(); g.fillStyle = DARK; g.beginPath(); g.arc(s * .39, -s * .29, s * .018, 0, TAU); g.fill(); } else { g.strokeStyle = DARK; g.lineWidth = 1.3; g.beginPath(); g.moveTo(s * .33, -s * .28); g.lineTo(s * .44, -s * .26); g.stroke(); }
  g.restore(); g.restore();
  leg(.5, 0, false, false); leg(-.44, 2.2, false, true);
  g.restore();
}

/** Медвежья голова, сложенная из камней: q — сколько камней уже на месте, jaw — рык. @param {G} g @param {number} x @param {number} y @param {number} s @param {number} q @param {number} jaw */
export function bear(g, x, y, s, q, jaw) {
  g.save(); g.translate(x, y);
  const J = jaw * s * .34, R = /** @type {[number[], string, number, number][]} */ ([ // форма, цвет, откуда прилетел, сдвиг челюсти
    [[-.98, -.5, -1.04, -.9, -.72, -1.08, -.42, -.88, -.5, -.5], '#6f6a5e', 2.6, 0], [[.98, -.5, 1.04, -.9, .72, -1.08, .42, -.88, .5, -.5], '#7a7466', .5, 0],
    [[-.46, .3, .46, .3, .42, .72, 0, .86, -.42, .72], '#5e594f', 1.57, 1],
    [[-1.04, -.12, -.6, -.3, -.24, .16, -.42, .56, -.84, .5], '#857e6e', 3.3, 0], [[1.04, -.12, .6, -.3, .24, .16, .42, .56, .84, .5], '#948c7a', -.2, 0],
    [[-1, -.2, -.72, -.78, 0, -.98, .72, -.78, 1, -.2, .6, .22, 0, .12, -.6, .22], '#a1998a', -1.57, 0], [[-.4, .02, 0, -.2, .4, .02, .44, .44, 0, .56, -.44, .44], '#b9b09c', 1.2, 0],
  ]);
  if (jaw > .05) { g.beginPath(); g.ellipse(0, s * .5 + J * .4, s * .36, s * .1 + J * .7, 0, 0, TAU); ink(g, '#3a1518', 1.4); }
  R.forEach(([p, c, a, j], i) => {
    const z = clamp(q * 7 - i), e = out(z, 2.4), d = (1 - e) * s * 2.6; if (z <= 0) return;
    g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d + j * J); g.rotate((1 - e) * (i % 2 ? 3 : -3)); blob(g, p, s); const l = g.createLinearGradient(0, -s, 0, s); l.addColorStop(0, c); l.addColorStop(1, '#4b473f'); ink(g, l, 1.8);
    if (i === 5) { g.beginPath(); for (let n = 0; n < 11; n++) { const u = n / 10 * 2 - 1, X = u * s * .62, Y = (-.86 + u * u * .26) * s, w = s * .1; g.moveTo(X - w, Y); g.quadraticCurveTo(X - w * .4, Y + s * (.12 + (n % 3) * .07), X, Y + s * (.2 + (n % 3) * .08)); g.quadraticCurveTo(X + w * .6, Y + s * .1, X + w, Y); g.quadraticCurveTo(X, Y - s * .16, X - w, Y); } ink(g, '#6f9440', 1, '#2f4420'); }
    g.restore();
  });
  const on = clamp(q * 7 - 6); if (on > 0) {
    g.globalAlpha = on; for (const e of [-1, 1]) { g.beginPath(); g.ellipse(e * s * .36, -s * .3, s * .12, s * .09, -e * .3, 0, TAU); ink(g, '#1d2417', 1); g.fillStyle = '#c9f27a'; g.beginPath(); g.arc(e * s * .35, -s * .3, s * .06, 0, TAU); g.fill(); }
    blob(g, [-.2, .02, 0, -.06, .2, .02, .1, .18, -.1, .18], s); ink(g, '#26231f', 1.2);
    if (jaw > .05) { g.fillStyle = '#efe6cc'; for (const e of [-1, 1]) for (const [ty, dy] of [[.46, 1], [.62 + jaw * .4, -1]]) { g.beginPath(); g.moveTo(e * s * .28, s * ty); g.lineTo(e * s * .19, s * (ty + dy * .2)); g.lineTo(e * s * .12, s * ty); g.closePath(); ink(g, '#efe6cc', 1); } }
  }
  g.restore();
}

/** Орёл анфас-сверху: flap −1 вниз … 1 вверх, talon — выпустил когти. @param {G} g @param {number} x @param {number} y @param {number} s @param {number} flap @param {number} talon @param {number} [a] */
export function eagle(g, x, y, s, flap, talon, a = 0) {
  g.save(); g.translate(x, y); g.rotate(a);
  for (const e of [-1, 1]) {
    for (let i = 7; i >= 0; i--) { const u = i / 7, b = mix(1.5, .35, u) - flap * mix(.2, .85, u), L = s * mix(.72, 1.18, Math.sin((.2 + u * .66) * Math.PI)), rx = e * s * (.2 + u * .62), ry = -s * (.12 + flap * .5 * u); g.save(); g.translate(rx, ry); g.rotate(e * (Math.PI / 2 - b) * -1 + (e > 0 ? 0 : Math.PI)); g.beginPath(); g.moveTo(0, -s * .1); g.quadraticCurveTo(L * .7, -s * .15, L, 0); g.quadraticCurveTo(L * .7, s * .13, 0, s * .1); g.closePath(); ink(g, i % 2 ? '#7a5634' : '#8f683f', 1.2); g.restore(); }
    limb(g, line(7, (q) => [e * s * (.08 + q * .9), -s * (.12 + flap * .5 * q + Math.sin(q * Math.PI) * .12)]), s * .34, ['#5b3f27', '#a98253', DARK]);
  }
  for (const e of [-1, 0, 1]) { g.save(); g.translate(0, s * .34); g.rotate(-e * .34); g.beginPath(); g.moveTo(-s * .1, 0); g.lineTo(-s * .13, s * .5); g.lineTo(0, s * .58); g.lineTo(s * .13, s * .5); g.lineTo(s * .1, 0); g.closePath(); ink(g, '#efe4cc', 1.2); g.restore(); }
  blob(g, [-.24, -.2, 0, -.34, .24, -.2, .22, .3, 0, .48, -.22, .3], s); ink(g, '#6b4a2e', 1.5);
  if (talon > 0) for (const e of [-1, 1]) { const Y = s * (.34 + .3 * talon); limb(g, [[e * s * .12, s * .26], [e * s * .16, Y * .8], [e * s * .16, Y]], s * .13, ['#e2ad3e', '#ffe08a', DARK]); g.strokeStyle = DARK; g.lineWidth = 1.7; for (const d of [-.09, 0, .09]) { g.beginPath(); g.moveTo(e * s * .16, Y); g.lineTo(e * s * .16 + d * s, Y + s * .14); g.stroke(); } }
  blob(g, [-.17, -.3, 0, -.6, .17, -.3, .1, -.12, -.1, -.12], s * 1.15); ink(g, '#f6eedb', 1.4);
  g.beginPath(); g.moveTo(-s * .08, -s * .34); g.quadraticCurveTo(0, -s * .42, s * .08, -s * .34); g.quadraticCurveTo(s * .04, -s * .12, 0, -s * .1); g.quadraticCurveTo(-s * .04, -s * .12, -s * .08, -s * .34); g.closePath(); ink(g, '#f0b440', 1.1);
  for (const e of [-1, 1]) { g.strokeStyle = DARK; g.lineWidth = 1.8; g.beginPath(); g.moveTo(e * s * .03, -s * .4); g.lineTo(e * s * .13, -s * .47); g.stroke(); g.fillStyle = '#2a1a10'; g.beginPath(); g.arc(e * s * .09, -s * .39, s * .032, 0, TAU); g.fill(); }
  g.restore();
}
/** Морской зверь в прыжке: тело согнуто дугой, a — куда летит. @param {G} g @param {number} x @param {number} y @param {number} s @param {number} a @param {number} bend @param {number} f */
export function dolphin(g, x, y, s, a, bend, f) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(1, f);
  const at = (/** @type {number} */ q) => /** @type {P} */ ([mix(-1.05, .95, q) * s, bend * s * (.5 - 2 * (q - .5) ** 2)]), R = (/** @type {number} */ q) => s * .34 * Math.sin((q * .9 + .02) * Math.PI) ** .75;
  const [tx, ty] = at(0); for (const e of [-1, 1]) { g.beginPath(); g.moveTo(tx + s * .12, ty); g.quadraticCurveTo(tx - s * .1, ty + e * s * .14, tx - s * .34, ty + e * s * .36); g.quadraticCurveTo(tx - s * .14, ty + e * s * .04, tx - s * .1, ty); g.closePath(); ink(g, '#2d6f86', 1.4); }
  const [dx, dy] = at(.52); g.beginPath(); g.moveTo(dx + s * .2, dy - R(.6) * .8); g.quadraticCurveTo(dx - s * .06, dy - s * .72, dx - s * .3, dy - s * .7); g.quadraticCurveTo(dx - s * .1, dy - s * .44, dx - s * .18, dy - R(.45) * .8); g.closePath(); ink(g, '#2d6f86', 1.4);
  g.beginPath(); for (let i = 0; i <= 14; i++) { const [X, Y] = at(i / 14); g.lineTo(X, Y - R(i / 14)); } for (let i = 14; i >= 0; i--) { const [X, Y] = at(i / 14); g.lineTo(X, Y + R(i / 14)); } g.closePath(); const l = g.createLinearGradient(0, -s * .3, 0, s * .4); l.addColorStop(0, '#2f7f97'); l.addColorStop(.55, '#5fb9c6'); l.addColorStop(1, '#eafaf4'); ink(g, l, 1.6);
  const [nx, ny] = at(1); g.save(); g.translate(nx, ny + s * .04); g.rotate(bend * -1.4); g.beginPath(); g.ellipse(s * .08, 0, s * .17, s * .075, 0, 0, TAU); ink(g, '#8fd2d6', 1.4); g.restore(); g.beginPath(); g.arc(nx - s * .06, ny, s * .12, 0, TAU); g.fillStyle = '#5fb9c6'; g.fill();
  const [ex, ey] = at(.88); g.fillStyle = DARK; g.beginPath(); g.arc(ex, ey - s * .06, s * .045, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + s * .015, ey - s * .075, s * .016, 0, TAU); g.fill();
  const [px, py] = at(.64); g.beginPath(); g.moveTo(px + s * .1, py + s * .16); g.quadraticCurveTo(px - s * .1, py + s * .3, px - s * .16, py + s * .62); g.quadraticCurveTo(px + s * .02, py + s * .4, px - s * .1, py + s * .22); g.closePath(); ink(g, '#2d6f86', 1.3);
  g.restore();
}

/** Стихии дрейка: чешуя, светлое брюхо, тень, вещество дыхания. @type {Record<string, [string, string, string, string]>} */
export const DRAKE = { acid: ['#7f9a2c', '#e5f0a0', '#3b4a18', 'acid'], cold: ['#8fb8da', '#f2fbff', '#40597e', 'cold'], fire: ['#c4472c', '#ffcf82', '#62201c', 'fire'], elec: ['#4b6fd0', '#d6ecff', '#25336f', 'elec'], poi: ['#4f9350', '#cdeaa4', '#214527', 'poi'] };
/**
 * Дрейк-детёныш боком: лапы на y = 0. wing 0…1 — крылья, jaw — пасть, look — голова вверх, wag — хвост.
 * @param {G} g @param {number} x @param {number} y @param {number} s @param {string[]} c @param {{f?: number, wing?: number, jaw?: number, look?: number, wag?: number}} [o] @returns {P} где пасть
 */
export function drake(g, x, y, s, c, { f = 1, wing = 0, jaw = 0, look = 0, wag = 0 } = {}) {
  const wingAt = (/** @type {string} */ col, /** @type {number} */ off) => { if (wing <= .04) return; const a = -.5 - wing * .9, L = s * 1.05 * (.4 + .6 * wing); g.save(); g.translate(-s * .05 + off, -s * .86); g.beginPath(); g.moveTo(0, 0); const tip = [Math.cos(Math.PI + a * -1) * L, -Math.abs(Math.sin(a)) * L]; g.lineTo(tip[0] * .35, tip[1] * .95); g.lineTo(tip[0], tip[1]); g.quadraticCurveTo(tip[0] * .72, tip[1] * .55, tip[0] * .86, tip[1] * .25); g.quadraticCurveTo(tip[0] * .5, tip[1] * .3, tip[0] * .5, s * .02); g.quadraticCurveTo(tip[0] * .22, s * -.02, 0, s * .18); g.closePath(); ink(g, col, 1.5); g.beginPath(); g.moveTo(0, 0); g.lineTo(tip[0] * .35, tip[1] * .95); g.moveTo(tip[0] * .35, tip[1] * .95); g.lineTo(tip[0] * .8, tip[1] * .28); g.moveTo(tip[0] * .35, tip[1] * .95); g.lineTo(tip[0] * .48, 0); g.lineWidth = 1.3; g.stroke(); g.restore(); };
  g.save(); g.translate(x, y); g.scale(f, 1);
  wingAt(c[2], s * .16);
  limb(g, line(12, (q) => [-s * (.36 + q * .95 - q * q * .2), -s * (.34 - q * .3 + Math.sin(q * 3 + wag) * .14 * q)]), s * .4, [c[0], c[1], DARK]);
  for (const X of [.24, -.26]) limb(g, [[X * s, -s * .36], [(X - .06) * s, -s * .18], [(X + .06) * s, -s * .03]], s * .24, [c[2], c[0], DARK]);
  blob(g, [-.5, -.42, -.2, -.72, .2, -.76, .46, -.5, .3, -.18, -.2, -.14], s); ink(g, c[0], 1.6); blob(g, [.42, -.44, .28, -.2, -.14, -.17, 0, -.3, .24, -.42], s); g.fillStyle = c[1]; g.fill();
  for (const X of [.36, -.38]) { limb(g, [[X * s, -s * .4], [(X - .1) * s, -s * .2], [(X + .06) * s, -s * .04]], s * .27, [c[0], c[1], DARK]); g.beginPath(); g.ellipse((X + .1) * s, -s * .03, s * .13, s * .06, 0, 0, TAU); ink(g, c[0], 1.1); }
  wingAt(c[0], 0);
  g.save(); g.translate(s * .3, -s * .62); g.rotate(-look * .5);
  limb(g, [[-s * .06, s * .06], [s * .12, -s * .16], [s * .2, -s * .38]], s * .4, [c[0], c[1], DARK]); g.translate(s * .22, -s * .42);
  g.beginPath(); g.moveTo(-s * .08, -s * .2); g.lineTo(-s * .4, -s * .44); g.lineTo(-s * .16, -s * .1); g.closePath(); ink(g, '#efe2c0', 1.2);
  if (jaw > .03) { g.save(); g.translate(s * .06, s * .1); g.rotate(jaw * .62); g.beginPath(); g.moveTo(-s * .1, -s * .02); g.lineTo(s * .42, -s * .01); g.lineTo(s * .34, s * .1); g.lineTo(-s * .06, s * .12); g.closePath(); ink(g, c[1], 1.2); g.restore(); }
  blob(g, [-.26, -.12, -.06, -.28, .2, -.24, .5, -.12, .52, .04, .2, .12, -.1, .14, -.24, .06], s); ink(g, c[0], 1.5);
  g.fillStyle = '#fff3b0'; g.beginPath(); g.ellipse(s * .12, -s * .1, s * .085, s * .075, 0, 0, TAU); ink(g, '#fff3b0', 1); g.fillStyle = DARK; g.beginPath(); g.ellipse(s * .14, -s * .1, s * .024, s * .066, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(s * .46, -s * .06, s * .022, 0, TAU); g.fill();
  g.restore(); g.restore();
  const a = -look * .5, X = s * .72, Y = -s * .42; return [x + f * (s * .3 + Math.cos(a) * X - Math.sin(a) * Y), y - s * .62 + Math.sin(a) * X + Math.cos(a) * Y];
}
/** Яйцо: up — скорлупка сверху отлетела на столько, crack 0…1 — трещина. @param {G} g @param {number} x @param {number} y @param {number} s @param {string[]} c @param {number} crack @param {number} a */
export function egg(g, x, y, s, c, crack, a) {
  g.save(); g.translate(x, y); g.rotate(a);
  g.beginPath(); g.moveTo(0, -s * 1.25); g.bezierCurveTo(s * .62, -s * 1.25, s * .92, -s * .3, s * .84, s * .16); g.bezierCurveTo(s * .72, s * .78, -s * .72, s * .78, -s * .84, s * .16); g.bezierCurveTo(-s * .92, -s * .3, -s * .62, -s * 1.25, 0, -s * 1.25); g.closePath();
  const l = g.createRadialGradient(-s * .3, -s * .5, s * .1, 0, 0, s * 1.4); l.addColorStop(0, c[1]); l.addColorStop(.5, c[0]); l.addColorStop(1, c[2]); ink(g, l, 1.8);
  g.save(); g.clip(); g.strokeStyle = c[2]; g.globalAlpha = .55; g.lineWidth = 1.2; for (let r = 0; r < 6; r++) for (let i = -3; i <= 3; i++) { g.beginPath(); g.arc((i + (r % 2) * .5) * s * .36, -s * 1.1 + r * s * .34, s * .2, .2, Math.PI - .2); g.stroke(); } g.restore();
  if (crack > 0) { const p = line(9, (q) => [mix(-.86, .86, q) * s, s * (-.2 + ((Math.round(q * 9) % 2) ? .13 : -.12))], crack); g.lineCap = 'round'; for (const [w, col] of /** @type {[number, string][]} */ ([[4, DARK], [1.8, '#fff6c8']])) { g.beginPath(); p.forEach(([X, Y]) => g.lineTo(X, Y)); g.strokeStyle = col; g.lineWidth = w; g.stroke(); } }
  g.restore();
}

/** Рюкзак с одеялом: низ на y = 0. @param {G} g @param {number} x @param {number} y @param {number} s @param {number} a @param {number} sq сплющен */
export function pack(g, x, y, s, a, sq) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(1 + sq * .14, 1 - sq * .16);
  g.beginPath(); g.roundRect(-s * .94, -s * 1.92, s * 1.88, s * .52, s * .26); ink(g, '#7d4038', 1.6); for (const e of [-1, 1]) { g.beginPath(); g.ellipse(e * s * .78, -s * 1.66, s * .18, s * .25, 0, 0, TAU); ink(g, '#b36a54', 1.2); g.beginPath(); g.ellipse(e * s * .78, -s * 1.66, s * .08, s * .12, 0, 0, TAU); g.stroke(); }
  g.beginPath(); g.moveTo(-s * .7, -s * 1.44); g.quadraticCurveTo(0, -s * 1.6, s * .7, -s * 1.44); g.quadraticCurveTo(s * .92, -s * .6, s * .8, -s * .1); g.quadraticCurveTo(0, s * .1, -s * .8, -s * .1); g.quadraticCurveTo(-s * .92, -s * .6, -s * .7, -s * 1.44); g.closePath(); const l = g.createLinearGradient(-s, 0, s, 0); l.addColorStop(0, '#7a5330'); l.addColorStop(.45, '#b98a54'); l.addColorStop(1, '#6b4526'); ink(g, l, 1.8);
  g.beginPath(); g.moveTo(-s * .74, -s * 1.42); g.quadraticCurveTo(0, -s * 1.62, s * .74, -s * 1.42); g.quadraticCurveTo(s * .7, -s * .86, 0, -s * .78); g.quadraticCurveTo(-s * .7, -s * .86, -s * .74, -s * 1.42); g.closePath(); ink(g, '#8f6238', 1.5);
  g.beginPath(); g.roundRect(-s * .5, -s * .56, s, s * .44, s * .1); ink(g, '#9a6c40', 1.3); for (const e of [-.42, .42]) { g.fillStyle = '#4e3018'; g.fillRect(e * s - s * .06, -s * 1.5, s * .12, s * .9); g.beginPath(); g.roundRect(e * s - s * .12, -s * .86, s * .24, s * .18, 2); ink(g, '#e2b75c', 1.1); }
  g.restore();
}
/** Боевой топор: рукоять вдоль x, обух в нуле. @param {G} g @param {number} s */
export function axe(g, s) {
  limb(g, [[-s * 1.5, 0], [-s * .6, s * .03], [s * .3, 0]], s * .3, ['#7a5330', '#b98a54', DARK]); g.beginPath(); g.moveTo(-s * .18, -s * .12); g.quadraticCurveTo(-s * .1, -s * .5, -s * .52, -s * .86); g.quadraticCurveTo(s * .06, -s * 1.06, s * .56, -s * .74); g.quadraticCurveTo(s * .2, -s * .44, s * .22, -s * .12); g.closePath();
  const l = g.createLinearGradient(0, -s, 0, 0); l.addColorStop(0, '#f2f6fb'); l.addColorStop(.35, '#9aa6b8'); l.addColorStop(1, '#5d6879'); ink(g, l, 1.7); g.beginPath(); g.moveTo(-s * .16, s * .12); g.lineTo(s * .2, s * .12); g.lineTo(s * .03, s * .5); g.closePath(); ink(g, '#8290a6', 1.4); g.beginPath(); g.roundRect(-s * .2, -s * .16, s * .46, s * .32, 2); ink(g, '#4a5262', 1.4);
}
/** Копьё вдоль x: остриё в нуле, древко назад на L. @param {G} g @param {number} L @param {number} b */
export function spear(g, L, b) {
  g.beginPath(); g.rect(-L, -b * .42, L - b * 3, b * .84); ink(g, '#8a6238', 1.4); g.fillStyle = 'rgba(255, 226, 170, .5)'; g.fillRect(-L, -b * .3, L - b * 3, b * .22);
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-b * 2, -b * 1.35, -b * 4, -b * .9); g.lineTo(-b * 3.6, 0); g.lineTo(-b * 4, b * .9); g.quadraticCurveTo(-b * 2, b * 1.35, 0, 0); g.closePath(); ink(g, '#dfe6ef', 1.5); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-b * 2, b * 1.35, -b * 4, b * .9); g.lineTo(-b * 3.6, 0); g.closePath(); g.fillStyle = '#8793a7'; g.fill();
  g.fillStyle = '#b5463a'; for (const y of [-1, 0, 1]) { g.beginPath(); g.moveTo(-b * 4.2, y * b * .3); g.quadraticCurveTo(-b * 6, y * b * 1.6, -b * 7.6, y * b * 1.1 + b * .5); g.quadraticCurveTo(-b * 5.6, y * b * .8, -b * 4.2, y * b * .3); g.fill(); }
}
/** Тяжёлая стрела вдоль x: остриё в нуле. @param {G} g @param {number} L @param {number} b */
export function shaft(g, L, b) {
  g.beginPath(); g.rect(-L, -b * .3, L - b * 2, b * .6); ink(g, '#efe2c0', 1.2);
  g.beginPath(); g.moveTo(0, 0); g.lineTo(-b * 4, -b * 1.5); g.lineTo(-b * 2.8, 0); g.lineTo(-b * 4, b * 1.5); g.closePath(); ink(g, '#ffd98a', 1.4); g.beginPath(); g.moveTo(0, 0); g.lineTo(-b * 4, b * 1.5); g.lineTo(-b * 2.8, 0); g.closePath(); g.fillStyle = '#b87a2c'; g.fill();
  for (const e of [-1, 1]) { g.beginPath(); g.moveTo(-L + b * 5, e * b * .3); g.lineTo(-L + b * 3.4, e * b * 1.9); g.lineTo(-L - b * 1.4, e * b * 1.9); g.lineTo(-L, e * b * .3); g.closePath(); ink(g, e < 0 ? '#4e8a54' : '#35663f', 1.1); }
}
/** Капкан, вид сверху-сбоку: gape 1 — раскрыт, 0 — захлопнут; w, h — что держит. Сначала задняя дуга, потом передняя. @param {G} g @param {number} x @param {number} y @param {number} w @param {number} h @param {number} gape @param {boolean} front */
export function trap(g, x, y, w, h, gape, front) {
  g.save(); g.translate(x, y); const e = front ? 1 : -1, H = mix(h * .1, h * .95, gape), n = 9;
  const arc = (/** @type {number} */ k) => { g.beginPath(); for (let i = 0; i <= 18; i++) { const u = i / 18 * 2 - 1; g.lineTo(u * w * k, e * H * Math.sqrt(Math.max(0, 1 - u * u)) * k); } };
  for (let i = 1; i < n; i++) { const u = i / n * 2 - 1, X = u * w, Y = e * H * Math.sqrt(1 - u * u), T = Math.min(13, h * .55), d = -e * mix(1, .8, gape); g.beginPath(); g.moveTo(X - w * .07, Y); g.lineTo(X, Y + d * T); g.lineTo(X + w * .07, Y); g.closePath(); ink(g, '#e6ebf1', 1.3); }
  g.lineCap = 'round'; for (const [lw, col] of /** @type {[number, string][]} */ ([[8.4, DARK], [5.6, front ? '#7b8492' : '#59616e'], [1.7, '#cfd7e1']])) { arc(1); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); }
  for (const s of [-1, 1]) { g.beginPath(); g.arc(s * w, 0, 5.4, 0, TAU); ink(g, '#8d5a3a', 1.5); }
  g.restore();
}
/** Компас: lid 0…1 крышка открыта, a — куда смотрит стрелка. @param {G} g @param {number} x @param {number} y @param {number} r @param {number} lid @param {number} a */
export function compass(g, x, y, r, lid, a) {
  g.save(); g.translate(x, y);
  g.save(); g.translate(0, -r * .9); g.scale(1, Math.max(.06, lid)); g.beginPath(); g.arc(0, -r * .96, r, 0, TAU); ink(g, '#b98a3c', 1.7); g.beginPath(); g.arc(0, -r * .96, r * .76, 0, TAU); ink(g, '#8a6126', 1.2); g.restore();
  g.beginPath(); g.arc(0, 0, r * 1.1, 0, TAU); ink(g, '#d9a94e', 1.8); g.beginPath(); g.arc(0, 0, r * .86, 0, TAU); const l = g.createRadialGradient(-r * .2, -r * .3, 0, 0, 0, r); l.addColorStop(0, '#324a78'); l.addColorStop(1, '#141c38'); ink(g, l, 1.3);
  g.strokeStyle = '#cfe2ff'; g.lineWidth = 1.2; for (let i = 0; i < 12; i++) { const b = i / 12 * TAU, q = i % 3 ? .74 : .64; g.beginPath(); g.moveTo(Math.cos(b) * r * q, Math.sin(b) * r * q); g.lineTo(Math.cos(b) * r * .82, Math.sin(b) * r * .82); g.stroke(); }
  g.rotate(a); g.beginPath(); g.moveTo(r * .74, 0); g.lineTo(0, -r * .15); g.lineTo(0, r * .15); g.closePath(); ink(g, '#8ff3ff', 1); g.beginPath(); g.moveTo(-r * .6, 0); g.lineTo(0, -r * .15); g.lineTo(0, r * .15); g.closePath(); ink(g, '#c25b8f', 1); g.beginPath(); g.arc(0, 0, r * .1, 0, TAU); ink(g, '#f6dca3', 1); g.restore();
}
/** Серебряный клин охотника на чудовищ вдоль x: остриё в нуле. @param {G} g @param {number} L @param {number} b */
export function spike(g, L, b) {
  g.beginPath(); g.moveTo(0, 0); g.lineTo(-L * .8, -b); g.lineTo(-L * .8, b); g.closePath(); ink(g, '#f4f8ff', 1.5); g.beginPath(); g.moveTo(0, 0); g.lineTo(-L * .8, b); g.lineTo(-L * .8, 0); g.closePath(); g.fillStyle = '#93a2bb'; g.fill(); g.beginPath(); g.roundRect(-L, -b * 1.6, L * .22, b * 3.2, 2); ink(g, '#c9d3e2', 1.5);
}
/** Круг чар: r — радиус, q — докуда начерчен, a — поворот. @param {G} g @param {number} x @param {number} y @param {number} r @param {number} q @param {number} a @param {string} c @param {number} [al] */
export function sigil(g, x, y, r, q, a, c, al = 1) {
  if (q <= 0 || al <= 0) return; g.save(); g.translate(x, y); g.scale(1, .62); g.rotate(a); g.globalAlpha = al; g.lineCap = 'round';
  for (const [w, col] of /** @type {[number, string][]} */ ([[5.4, 'rgba(18, 8, 30, .7)'], [2.4, c], [.9, '#fff']])) { g.strokeStyle = col; g.lineWidth = w; for (const z of [1, .74]) { g.beginPath(); g.arc(0, 0, r * z, 0, TAU * q); g.stroke(); } g.beginPath(); const n = 7, m = Math.floor(n * q); for (let i = 0; i <= m; i++) { const b = i * 3 / n * TAU; g.lineTo(Math.cos(b) * r * .74, Math.sin(b) * r * .74); } g.stroke(); }
  g.restore();
}
/** Чешуя черепицей по месту l, t, w, h: q — сколько поднялось, jar — дрожь. Каждая растёт на своём месте. @param {G} g @param {number} l @param {number} t @param {number} w @param {number} h @param {string[]} c @param {(u: number, row: number) => number} q @param {number} s размер чешуи */
export function scales(g, l, t, w, h, c, q, s) {
  const rows = Math.max(1, Math.round(h / (s * .72))), n = Math.ceil(w / s) + 1;
  for (let r = rows - 1; r >= 0; r--) for (let i = 0; i < n; i++) {
    const u = (i + (r % 2) * .5) / n, z = q(u, r / rows); if (z <= .02) continue; const X = l + u * w + s * .1, Y = t + (r + .1) * h / rows, L = s * 1.18 * z;
    g.beginPath(); g.moveTo(X - s * .56 * z, Y); g.quadraticCurveTo(X - s * .62 * z, Y + L * .62, X, Y + L); g.quadraticCurveTo(X + s * .62 * z, Y + L * .62, X + s * .56 * z, Y); g.closePath(); ink(g, (i + r) % 3 ? c[0] : c[2], 1.3); g.beginPath(); g.moveTo(X, Y + L * .1); g.lineTo(X, Y + L * .72); g.strokeStyle = c[1]; g.lineWidth = 1.5; g.stroke();
  }
}

/**
 * Рой: каждая тянется к своему месту и виляет. Рисуются разом, одним цветом за раз, поэтому восемьдесят жуков дёшевы.
 * @param {number} n @param {number} k размер @param {() => P} from откуда вылетают
 */
export function swarm(n, k, from) {
  const all = Array.from({ length: n }, (_, i) => { const [x, y] = from(); return { x, y, vx: rnd(-60, 60), vy: rnd(-60, 60), p: rnd(0, TAU), v: rnd(.75, 1.3), i, on: 0, hue: i % 5 === 0 }; });
  let last = 0;
  return { all,
    /** Шаг и рисунок. @param {G} g @param {number} t @param {(b: {i: number, p: number}) => P} aim куда @param {{pull?: number, wag?: number, size?: (b: {i: number}) => number, born?: (i: number) => number}} [o] */
    step(g, t, aim, { pull = 60, wag = 420, size, born } = {}) {
      const dt = Math.min(.05, Math.max(0, (t - last) / 1000)); last = t;
      for (let left = dt; left > 0; left -= .017) { const d = Math.min(.017, left), dr = Math.max(0, 1 - 7 * d); for (const b of all) { if (born && t < born(b.i)) continue; const [X, Y] = aim(b), w = t / 90 * b.v; b.vx = b.vx * dr + ((X - b.x) * pull + Math.sin(w + b.p) * wag * 3) * d * b.v; b.vy = b.vy * dr + ((Y - b.y) * pull + Math.cos(w * 1.3 + b.p) * wag * 3) * d * b.v; b.x += b.vx * d; b.y += b.vy * d; } }
      const see = all.filter((b) => !born || t >= born(b.i)), R = (/** @type {any} */ b) => 4.7 * k * b.v * (size ? size(b) : 1);
      const pass = (/** @type {string} */ col, /** @type {(b: any, r: number, a: number) => void} */ f, /** @type {any[]} */ l = see) => { g.beginPath(); for (const b of l) { const r = R(b); if (r > .3) f(b, r, Math.atan2(b.vy, b.vx)); } g.fillStyle = col; g.fill(); };
      const oval = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ r) => { g.moveTo(x + Math.cos(r) * a, y + Math.sin(r) * a); g.ellipse(x, y, a, b, r, 0, TAU); };
      pass('rgba(232, 250, 226, .5)', (b, r, a) => { const f = .35 + .65 * Math.abs(Math.sin(t / 16 + b.p)); for (const s of [-1, 1]) oval(b.x + Math.cos(a + s * 1.9) * r * .9, b.y + Math.sin(a + s * 1.9) * r * .9, r * 1.1, r * .45 * f, a + s * 2); });
      pass('#141b12', (b, r, a) => oval(b.x, b.y, r * 1.28, r * .9, a)); pass('#3f9a4e', (b, r, a) => oval(b.x - Math.cos(a) * r * .15, b.y - Math.sin(a) * r * .15, r * .95, r * .62, a), see.filter((b) => !b.hue)); pass('#d8a63a', (b, r, a) => oval(b.x - Math.cos(a) * r * .15, b.y - Math.sin(a) * r * .15, r * .95, r * .62, a), see.filter((b) => b.hue));
      // голова и шов надкрылий: без них это листья
      pass('#141b12', (b, r, a) => { oval(b.x + Math.cos(a) * r * 1.15, b.y + Math.sin(a) * r * 1.15, r * .46, r * .5, a); oval(b.x - Math.cos(a) * r * .2, b.y - Math.sin(a) * r * .2, r * .95, r * .09, a); });
      pass('#f0ffd0', (b, r) => oval(b.x - r * .25, b.y - r * .3, r * .3, r * .16, .4));
    } };
}
/** Замах, удар, отдача: сколько меча вошло. @param {number} t @param {number} a @param {number} b */
export const thrust = (t, a, b) => inn(part(t, a, b), 2.2);
