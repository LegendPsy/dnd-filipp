// Рисунки части «Заклинания 3 круга, половина вторая»: существа и вещи. Сами ничего не двигают. Сцены: spells3b-*.js.
import { clamp, mix, part } from '../kit.js';
import { at, DARK, hash, ink, poly, TAU } from './druid-draw.js';
import { limb } from '../../roll-fx/draw.js';
import { line } from './spells2a-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */

/** Дуга-мазок: линия в два слоя. @param {G} g @param {number[][]} pts @param {number} w @param {string} c */
export const stroke = (g, pts, w, c) => line(g, /** @type {P[]} */ (pts), [[w + 2.2, DARK], [w, c]]);
/** Круглый глаз без зрачка, светится. @param {G} g @param {number} x @param {number} y @param {number} r @param {string} rgb @param {number} [a] */
export function ember(g, x, y, r, rgb, a = 1) {
  const l = g.createRadialGradient(x, y, 0, x, y, r * 3.2); l.addColorStop(0, `rgba(255, 255, 255, ${a})`); l.addColorStop(.3, `rgba(${rgb}, ${a})`); l.addColorStop(1, `rgba(${rgb}, 0)`);
  g.fillStyle = l; g.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
}

/** Точки вокруг нескольких плиток, как натянутая резинка: снимок углов с запасом pad, n точек поровну. @param {{x: number, y: number, w: number, h: number, r?: number}[]} boxes @param {number} pad @param {number} n @returns {P[]} */
export function band(boxes, pad, n) {
  const all = boxes.flatMap((b) => { const c = Math.cos(b.r || 0), s = Math.sin(b.r || 0); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([u, v]) => Array.from({ length: 7 }, (_, i) => { const a = i / 7 * TAU, x = u * (b.w / 2 - 6) + Math.cos(a) * (pad + 6), y = v * (b.h / 2 - 6) + Math.sin(a) * (pad + 6); return /** @type {P} */ ([b.x + x * c - y * s, b.y + x * s + y * c]); })); }).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (/** @type {P[]} */ l) => { /** @type {P[]} */ const h = []; for (const p of l) { while (h.length > 1) { const [a, b] = h.slice(-2); if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break; h.pop(); } h.push(p); } h.pop(); return h; };
  const hull = [...half(all), ...half(all.slice().reverse())], len = hull.map((p, i) => { const q = hull[(i + 1) % hull.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); }), L = len.reduce((a, b) => a + b, 0);
  let i = 0, d = 0; return Array.from({ length: n }, (_, j) => { const s = j / n * L; while (d + len[i] < s && i < hull.length - 1) { d += len[i]; i++; } const p = hull[i], q = hull[(i + 1) % hull.length], u = (s - d) / (len[i] || 1); return /** @type {P} */ ([mix(p[0], q[0], u), mix(p[1], q[1], u)]); });
}

// ── СУЩЕСТВА ──

/** Бесёнок боком, бежит вправо, низ в нуле: s — рост, ph — шаг, claw — замахнулся. @param {G} g @param {number} s @param {number} dir @param {number} ph @param {number} claw @param {string[]} [c] тень, тело, свет */
export function imp(g, s, dir, ph, claw, c = ['#5e1420', '#c23a34', '#f0825a']) {
  g.save(); g.scale(dir, 1); g.lineCap = g.lineJoin = 'round'; const y = -s * .42 - Math.abs(Math.sin(ph)) * s * .07;
  stroke(g, [[-s * .16, y + s * .08], [-s * .42, y - s * .02], [-s * .5, y - s * .28], [-s * .4, y - s * .4]], s * .055, c[1]); g.beginPath(); g.moveTo(-s * .46, y - s * .36); g.lineTo(-s * .36, y - s * .56); g.lineTo(-s * .28, y - s * .36); g.closePath(); ink(g, c[1], 1.1);
  for (const d of [Math.PI, 0]) { const a = Math.sin(ph + d) * .85; stroke(g, [[-s * .02, y + s * .12], [Math.sin(a) * s * .18 + s * .06, y + s * .27], [Math.sin(a) * s * .34, -Math.max(0, Math.cos(ph + d)) * s * .1]], s * .1, d ? c[0] : c[1]); }
  stroke(g, [[s * .02, y - s * .02], [s * .2, y - s * .08 - claw * s * .1], [s * .32, y + s * .06 - claw * s * .4]], s * .075, c[0]);
  g.beginPath(); g.ellipse(0, y, s * .21, s * .24, .3, 0, TAU); const l = g.createLinearGradient(-s * .1, y - s * .3, s * .1, y + s * .25); l.addColorStop(0, c[2]); l.addColorStop(.5, c[1]); l.addColorStop(1, c[0]); ink(g, l);
  for (const [x, z] of [[.02, 1], [.24, .9]]) { g.beginPath(); g.moveTo(s * x, y - s * .4); g.quadraticCurveTo(s * (x - .08), y - s * .58, s * (x - .2 * z), y - s * .66); g.quadraticCurveTo(s * (x + .06), y - s * .62, s * (x + .12), y - s * .42); g.closePath(); ink(g, '#f0dcb8', 1.1); }
  g.beginPath(); g.ellipse(s * .14, y - s * .3, s * .22, s * .18, .1, 0, TAU); ink(g, l); g.beginPath(); g.moveTo(-s * .04, y - s * .32); g.lineTo(-s * .24, y - s * .44); g.lineTo(-s * .02, y - s * .22); g.closePath(); ink(g, c[1], 1.1);
  g.beginPath(); g.ellipse(s * .2, y - s * .33, s * .065, s * .05, -.4, 0, TAU); g.fillStyle = '#ffe36a'; g.fill(); g.beginPath(); g.arc(s * .23, y - s * .33, s * .022, 0, TAU); g.fillStyle = DARK; g.fill();
  g.beginPath(); g.moveTo(s * .1, y - s * .22); g.quadraticCurveTo(s * .22, y - s * .13, s * .33, y - s * .25); g.closePath(); g.fillStyle = '#2a0810'; g.fill(); g.fillStyle = '#fff4dc'; for (const x of [.15, .22, .28]) { g.beginPath(); g.moveTo(s * x, y - s * .225); g.lineTo(s * (x + .02), y - s * .175); g.lineTo(s * (x + .04), y - s * .23); g.fill(); }
  g.restore();
}

/** Настроения тени: глаза и вещество. @type {Record<string, {eye: string, c: string[]}>} */
export const MOOD = { fury: { eye: '255, 70, 40', c: ['#a5668a', '#4a2444', '#170c1c'] }, despair: { eye: '120, 190, 255', c: ['#7d88b4', '#2f355c', '#0f1122'] }, fear: { eye: '226, 255, 120', c: ['#9477c4', '#3f2a68', '#130d24'] } };
/** Дух тени по пояс в дыму, низ в нуле: h — рост, grow — встал, reach — тянется (−1…1), wide — раскинул руки, gape — пасть. @param {G} g @param {number} h @param {number} t @param {string} mood @param {number} grow @param {number} reach @param {number} wide @param {number} gape */
export function shade(g, h, t, mood, grow, reach, wide, gape) {
  const m = MOOD[mood] || MOOD.fury, sag = mood === 'despair' ? 1 : 0, H = h * grow, w = h * .3 * (.5 + .5 * grow); if (grow <= .01) return;
  g.save(); g.transform(1, 0, -reach * .34, 1, 0, 0); const l = g.createLinearGradient(0, -H, 0, 0); l.addColorStop(0, m.c[0]); l.addColorStop(.3, m.c[1]); l.addColorStop(.75, m.c[2]); l.addColorStop(1, 'rgba(18, 12, 30, 0)');
  const hem = Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [mix(w * 1.15, -w * 1.15, u), -h * .04 + (i % 2 ? -h * .1 : h * .06 * Math.sin(t / 130 + i * 1.7))]; });
  g.beginPath(); g.moveTo(-w * 1.15, 0); g.bezierCurveTo(-w * .9, -H * .3, -w * 1.1, -H * .62, -w * .72, -H * .7); g.bezierCurveTo(-w * .5, -H * .78, -w * .46, -H * 1.02, reach * w * .2, -H * (1 - sag * .05)); g.bezierCurveTo(w * .46, -H * 1.02, w * .5, -H * .78, w * .72, -H * .7); g.bezierCurveTo(w * 1.1, -H * .62, w * .9, -H * .3, w * 1.15, 0); for (const [x, y] of hem) g.lineTo(x, y); g.closePath(); g.fillStyle = l; g.fill();
  g.strokeStyle = m.c[0]; g.lineWidth = 1.6; g.globalAlpha = .8; g.beginPath(); g.moveTo(-w * .72, -H * .7); g.bezierCurveTo(-w * .5, -H * .78, -w * .46, -H * 1.02, reach * w * .2, -H * (1 - sag * .05)); g.bezierCurveTo(w * .46, -H * 1.02, w * .5, -H * .78, w * .72, -H * .7); g.stroke(); g.globalAlpha = 1;
  for (const s of [-1, 1]) { // рука и три длинных когтя
    const up = mix(sag ? .42 : -.1, -.9, wide), ex = s * w * mix(1.15, 1.9, wide) + reach * w * 1.1, ey = -H * .66 + Math.sin(up) * -H * .02 + H * mix(sag ? .3 : .2, -.16, wide), hx = ex + s * w * mix(sag ? -.1 : .1, .5, wide) + reach * w * .9, hy = ey + H * mix(sag ? .3 : .16, -.18, wide) + Math.sin(t / 120 + s) * h * .012;
    limb(g, [[s * w * .55, -H * .64], [ex, ey], [hx, hy]], h * .085, [m.c[1], m.c[0], m.c[2]]); for (let i = -1; i < 2; i++) stroke(g, [[hx, hy], [hx + s * i * h * .035 + reach * h * .05, hy + h * (sag ? .1 : .05)], [hx + s * i * h * .05 + reach * h * .11, hy + h * (sag ? .17 : .1) * (wide > .5 ? -1 : 1)]], h * .014, m.c[0]);
  }
  const y = -H * (.86 - sag * .05), e = clamp(grow * 2 - 1); for (const s of [-1, 1]) { ember(g, s * w * .19 + reach * w * .16, y, h * .034, m.eye, e * (.85 + .15 * Math.sin(t / 60))); }
  if (gape > 0) { g.beginPath(); g.ellipse(reach * w * .16, y + h * .09, h * .04, h * .07 * gape, 0, 0, TAU); g.fillStyle = `rgba(${m.eye}, .55)`; g.fill(); } g.restore();
}

/** Череп лицом к нам, подбородок опускается: r — полуширина, jaw — раскрыт, lit — глаза горят цветом rgb. Нуль в середине лба. @param {G} g @param {number} r @param {number} jaw @param {number} lit @param {string} [rgb] @param {string[]} [c] свет, кость, тень */
export function skull(g, r, jaw, lit, rgb = '140, 255, 200', c = ['#fff8e6', '#e4d5b4', '#a8936c']) {
  g.lineJoin = 'round'; const l = g.createLinearGradient(-r * .5, -r, r * .4, r); l.addColorStop(0, c[0]); l.addColorStop(.55, c[1]); l.addColorStop(1, c[2]);
  const y = r * (.72 + .42 * jaw); g.beginPath(); g.moveTo(-r * .56, y - r * .3); g.lineTo(-r * .46, y + r * .24); g.quadraticCurveTo(0, y + r * .5, r * .46, y + r * .24); g.lineTo(r * .56, y - r * .3); g.quadraticCurveTo(0, y + r * .02, -r * .56, y - r * .3); g.closePath(); ink(g, c[1], 1.5);
  g.strokeStyle = 'rgba(60, 44, 30, .7)'; g.lineWidth = 1; for (let i = -2; i < 3; i++) { g.beginPath(); g.moveTo(i * r * .16, y - r * .14); g.lineTo(i * r * .15, y + r * .08); g.stroke(); }
  g.beginPath(); g.moveTo(-r * .52, r * .62); g.quadraticCurveTo(-r * .58, r * .34, -r * .84, r * .24); g.bezierCurveTo(-r * 1.12, -r * .5, -r * .7, -r * 1.02, 0, -r * 1.02); g.bezierCurveTo(r * .7, -r * 1.02, r * 1.12, -r * .5, r * .84, r * .24); g.quadraticCurveTo(r * .58, r * .34, r * .52, r * .62); g.closePath(); ink(g, l, 1.7);
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * r * .4, r * .02, r * .27, r * .24, s * .25, 0, TAU); g.fillStyle = '#22161c'; g.fill(); if (lit > 0) ember(g, s * r * .4, r * .04, r * .11, rgb, lit); }
  g.beginPath(); g.moveTo(0, r * .2); g.lineTo(-r * .11, r * .42); g.lineTo(r * .11, r * .42); g.closePath(); g.fillStyle = '#22161c'; g.fill(); g.strokeStyle = 'rgba(60, 44, 30, .7)'; g.lineWidth = 1; for (let i = -2; i < 3; i++) { g.beginPath(); g.moveTo(i * r * .18, r * .48); g.lineTo(i * r * .17, r * .64); g.stroke(); }
}

/** Кость от a к b с двумя головками. @param {G} g @param {P} a @param {P} b @param {number} w @param {string[]} c */
export function bone(g, a, b, w, c) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, knob = () => { for (const [p, s] of /** @type {[P, number][]} */ ([[a, 1], [b, -1]])) for (const e of [-1, 1]) { g.moveTo(p[0] + s * ux * w * .3 - uy * e * w * .5 + w * .62, p[1] + s * uy * w * .3 + ux * e * w * .5); g.arc(p[0] + s * ux * w * .3 - uy * e * w * .5, p[1] + s * uy * w * .3 + ux * e * w * .5, w * .62, 0, TAU); } };
  g.lineCap = 'round'; g.strokeStyle = DARK; g.lineWidth = w + 2.4; poly(g, [a, b]); g.stroke(); g.beginPath(); knob(); g.lineWidth = 2.4; g.stroke(); g.strokeStyle = c[1]; g.lineWidth = w; poly(g, [a, b]); g.stroke(); g.beginPath(); knob(); g.fillStyle = c[1]; g.fill(); g.strokeStyle = c[0]; g.lineWidth = w * .3; poly(g, [[a[0] - uy * w * .2, a[1] + ux * w * .2], [b[0] - uy * w * .2, b[1] + ux * w * .2]]); g.stroke();
}
export const BONE = ['#fff8e6', '#e4d5b4', '#a8936c'];
const FLESH = ['#c4cf8a', '#7f9455', '#3f5030'], ROT = ['#8a7a62', '#5c4c3e', '#33281f'];
/**
 * Мертвец в рост, ступни в нуле. kind: skeletal, putrid, ghostly. fit(i) — насколько каждая из 12 частей встала на место (0 лежит грудой, 1 на месте). step — шаг, raise — поднял руку, jaw — пасть.
 * @param {G} g @param {number} h @param {string} kind @param {(i: number) => number} fit @param {number} step @param {number} raise @param {number} jaw @param {number} t @param {number} [lean]
 */
export function undead(g, h, kind, fit, step, raise, jaw, t, lean = 0) {
  const c = kind === 'putrid' ? FLESH : kind === 'ghostly' ? ['#f4fffc', '#a9e6df', '#4f9aa3'] : BONE, hx = lean * h * .12, HIP = /** @type {P} */ ([0, -h * .42]), NECK = /** @type {P} */ ([hx, -h * .76]), w = h * (kind === 'putrid' ? .1 : .05), eye = kind === 'putrid' ? '255, 210, 90' : kind === 'ghostly' ? '255, 255, 255' : '110, 255, 190';
  /** Часть летит из груды на своё место. @param {number} i @param {() => void} f */
  const put = (i, f) => { const q = fit(i); if (q <= 0) return; if (q >= 1) { f(); return; } const e = both2(q), a = hash(i * 3.1) * TAU; g.save(); g.globalAlpha *= Math.min(1, q * 3); g.translate((hash(i) - .5) * h * .9 * (1 - e), (1 - e) * h * .42 - Math.sin(q * Math.PI) * h * .3); g.translate(0, -h * .4); g.rotate(a * (1 - e)); g.translate(0, h * .4); f(); g.restore(); };
  if (kind === 'ghostly') { // от пояса вниз пар
    const q = fit(0); if (q > 0) { g.save(); g.globalAlpha *= .88 * Math.min(1, q * 1.6); const W = h * .2 * q, l = g.createLinearGradient(0, -h * .8, 0, 0); l.addColorStop(0, '#d9fbf4'); l.addColorStop(.6, 'rgba(130, 206, 200, .85)'); l.addColorStop(1, 'rgba(79, 154, 163, 0)'); g.beginPath(); g.moveTo(hx - W, NECK[1] + h * .04); g.bezierCurveTo(-W * 1.1, -h * .5, -W * .5, -h * .25, Math.sin(t / 160) * h * .12, 0); g.bezierCurveTo(W * .6, -h * .25, W * 1.1, -h * .5, hx + W, NECK[1] + h * .04); g.quadraticCurveTo(hx, NECK[1] - h * .02, hx - W, NECK[1] + h * .04); g.fillStyle = l; g.fill(); g.strokeStyle = '#1d4650'; g.lineWidth = 1.3; g.stroke(); g.restore(); }
  } else for (const [i, s] of [[0, -1], [1, 1]]) { const a = Math.sin(step + (s > 0 ? Math.PI : 0)) * .5, lift = Math.max(0, Math.cos(step + (s > 0 ? Math.PI : 0))) * h * .05 * (step ? 1 : 0), foot = /** @type {P} */ ([s * h * .08 + Math.sin(a) * h * .3, -lift]), knee = /** @type {P} */ ([s * h * .1 + Math.sin(a) * h * .18 + h * .03, -h * .2 - lift]), top = /** @type {P} */ ([s * h * .07, HIP[1]]); put(i, () => (kind === 'putrid' ? limb(g, [top, knee, foot], w * 1.5, [ROT[1], ROT[0], ROT[2]]) : bone(g, top, knee, w, c))); if (kind !== 'putrid') put(i + 2, () => { bone(g, knee, foot, w * .9, c); stroke(g, [foot, [foot[0] + h * .07, foot[1]]], w * .8, c[1]); }); }
  const arm = (/** @type {number} */ s, /** @type {number} */ up) => { const el = /** @type {P} */ ([NECK[0] + s * h * mix(.2, .3, up), NECK[1] + h * mix(.2, .02, up)]), ha = /** @type {P} */ ([el[0] + h * mix(.05, s * .05, up), el[1] + h * mix(.18, -.2, up)]), sh = /** @type {P} */ ([NECK[0] + s * h * .13, NECK[1] + h * .05]); if (kind === 'putrid') limb(g, [sh, el, ha], w * 1.3, [c[1], c[0], c[2]]); else if (kind === 'ghostly') limb(g, [sh, el, ha], w * 1.6, ['#a9e6df', '#f4fffc', '#1d4650']); else { bone(g, sh, el, w * .9, c); bone(g, el, ha, w * .8, c); } for (let i = -1; i < 2; i++) stroke(g, [ha, [ha[0] + i * h * .025, ha[1] + h * .055 * (up > .5 ? -1 : 1)]], w * .34, c[0]); };
  put(4, () => arm(-1, 0));
  if (kind === 'putrid') put(5, () => { g.beginPath(); g.moveTo(hx - h * .15, NECK[1] + h * .02); g.bezierCurveTo(hx - h * .2, -h * .6, -h * .15, -h * .46, -h * .13, -h * .36); for (let i = 1; i < 6; i++) g.lineTo(mix(-h * .13, h * .14, i / 6), -h * (i % 2 ? .3 : .37)); g.lineTo(h * .14, -h * .36); g.bezierCurveTo(h * .17, -h * .5, hx + h * .2, -h * .6, hx + h * .15, NECK[1] + h * .02); g.closePath(); ink(g, ROT[0], 1.5); g.fillStyle = FLESH[1]; g.beginPath(); g.ellipse(hx + h * .03, -h * .56, h * .06, h * .08, .4, 0, TAU); g.fill(); g.strokeStyle = BONE[1]; g.lineWidth = h * .014; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(hx - h * .01, -h * (.6 - i * .035)); g.lineTo(hx + h * .07, -h * (.59 - i * .035)); g.stroke(); } });
  else if (kind === 'skeletal') { put(5, () => stroke(g, [HIP, [hx * .5, -h * .58], NECK], w * .8, c[1])); put(6, () => { g.beginPath(); g.ellipse(0, HIP[1], h * .1, h * .045, 0, 0, TAU); ink(g, c[1], 1.4); }); for (let i = 0; i < 3; i++) put(7 + i, () => { const y = NECK[1] + h * (.06 + i * .065), r = h * (.135 - i * .02); stroke(g, Array.from({ length: 9 }, (_, j) => { const a = Math.PI * (-.08 + 1.16 * j / 8); return [hx * (1 - i * .2) + Math.cos(a) * r, y + Math.sin(a) * h * .03]; }), w * .55, c[i ? 1 : 0]); }); }
  put(10, () => arm(1, raise)); put(11, () => at(g, NECK[0], NECK[1] - h * .11, lean * .3, 1, 1, () => skull(g, h * .1, jaw, fit(11), eye, kind === 'putrid' ? ['#dfe3b0', '#9aa968', '#5a6a3c'] : c)));
}
/** @param {number} q */
const both2 = (q) => q * q * (3 - 2 * q);

/** Крылатый страж в профиль, летит вправо: flap — взмах, cut — меч опущен. c: свет, тело, глубина, край. @param {G} g @param {number} s @param {number} dir @param {number} flap @param {number} cut @param {string[]} c */
export function warden(g, s, dir, flap, cut, c) {
  g.save(); g.scale(dir, 1); g.lineJoin = g.lineCap = 'round';
  const wing = (/** @type {string} */ col, /** @type {number} */ z) => { g.beginPath(); const u = -flap * .75 - .35; g.moveTo(-s * .02, -s * .12); for (let i = 0; i < 5; i++) { const a = Math.PI - u * .9 - .25 + i * .3 + z * .1, L = s * (.82 - i * .1); g.lineTo(-s * .02 + Math.cos(a) * L, -s * .12 - Math.sin(a) * L * (flap > 0 ? 1 : .8)); g.lineTo(-s * .02 + Math.cos(a + .16) * L * .62, -s * .12 - Math.sin(a + .16) * L * .62); } g.closePath(); ink(g, col, 1.3, c[3]); };
  wing(c[2], 1);
  g.beginPath(); g.moveTo(s * .1, -s * .16); g.bezierCurveTo(s * .14, s * .1, -s * .1, s * .3, -s * .56, s * .46); g.quadraticCurveTo(-s * .3, s * .26, -s * .34, s * .2); g.quadraticCurveTo(-s * .16, s * .1, -s * .1, -s * .14); g.closePath(); const l = g.createLinearGradient(0, -s * .2, -s * .4, s * .46); l.addColorStop(0, c[0]); l.addColorStop(.5, c[1]); l.addColorStop(1, c[2]); ink(g, l, 1.4, c[3]);
  g.beginPath(); g.arc(s * .06, -s * .27, s * .12, 0, TAU); ink(g, c[0], 1.4, c[3]); g.beginPath(); g.ellipse(s * .04, -s * .46, s * .12, s * .035, -.15, 0, TAU); g.strokeStyle = c[0]; g.lineWidth = 1.6; g.stroke();
  const a = mix(-1.25, .75, cut), hx = s * .08 + Math.cos(a) * s * .24, hy = -s * .06 + Math.sin(a) * s * .24; line(g, [[s * .06, -s * .08], [hx, hy]], [[s * .11, c[3]], [s * .07, c[1]]]);
  at(g, hx, hy, a - .2, 1, 1, () => { poly(g, [[0, -s * .035], [s * .5, -s * .025], [s * .6, 0], [s * .5, s * .025], [0, s * .035]], true); ink(g, '#ffffff', 1.3, c[3]); poly(g, [[-s * .02, -s * .1], [s * .03, -s * .1], [s * .03, s * .1], [-s * .02, s * .1]], true); ink(g, c[2], 1.1, c[3]); });
  wing(c[0], 0); g.restore();
}

/** Призрачная лента с лицом: pts от хвоста к голове. c: свет, тело, глубина, край. @param {G} g @param {P[]} pts @param {number} r @param {number} mouth @param {string[]} c */
export function spook(g, pts, r, mouth, c) {
  if (pts.length < 3) return; limb(g, pts.slice().reverse(), r * 2.1, [c[2], c[1], c[3]]); const [x, y] = pts[pts.length - 1], b = pts[pts.length - 3], a = Math.atan2(y - b[1], x - b[0]);
  g.beginPath(); g.ellipse(x, y, r * 1.12, r, a, 0, TAU); const l = g.createRadialGradient(x - r * .3, y - r * .4, 0, x, y, r * 1.1); l.addColorStop(0, '#ffffff'); l.addColorStop(1, c[1]); ink(g, l, 1.3, c[3]);
  g.fillStyle = c[3]; for (const m of [-1, 1]) { g.beginPath(); g.ellipse(x + Math.cos(a) * r * .2 + m * r * .38, y - r * .1, r * .17, r * .27, m * .2, 0, TAU); g.fill(); } if (mouth > 0) { g.beginPath(); g.ellipse(x + Math.cos(a) * r * .2, y + r * .5, r * .2, r * .1 + r * .3 * mouth, 0, 0, TAU); g.fill(); }
}

/** Конь галопом боком, бежит вправо, копыта в нуле: s — рост в холке, ph — фаза, show — докуда проступил от копыт (0…1). @param {G} g @param {number} s @param {number} dir @param {number} ph @param {number} show @param {number} t */
export function steed(g, s, dir, ph, show, t) {
  const top = s * 1.75 * show; if (show <= 0) return; g.save(); g.scale(dir, 1); g.beginPath(); g.rect(-s * 2.2, -top, s * 4.2, top + s * .2); g.clip(); g.lineCap = g.lineJoin = 'round';
  const C = { hi: '#dff0ff', mid: '#8fb4e8', low: '#4a62ae', edge: '#1a2350' }, bob = Math.sin(ph * 2) * s * .035, y = -s * .8 + bob, l = g.createLinearGradient(0, -s * 1.6, 0, -s * .1); l.addColorStop(0, C.hi); l.addColorStop(.5, C.mid); l.addColorStop(1, C.low);
  const leg = (/** @type {number} */ x, /** @type {number} */ p, /** @type {number} */ far, /** @type {number} */ hind) => { const a = Math.sin(ph + p) * .95, up = Math.max(0, Math.cos(ph + p)), kx = x + Math.sin(a) * s * .3 + (hind ? -s * .04 : s * .05), ky = y + s * .4 - up * s * .06, fx = kx + Math.sin(a - (hind ? .3 : -.1)) * s * .34 - up * s * .22, fy = Math.min(0, ky + s * .4 - up * s * .28); limb(g, [[x, y + s * .06], [kx, ky], [fx, fy]], s * .17, far ? [C.low, C.mid, C.edge] : [C.mid, C.hi, C.edge]); at(g, fx, fy, a * .4, 1, 1, () => { poly(g, [[-s * .055, -s * .05], [s * .05, -s * .05], [s * .08, s * .02], [-s * .07, s * .02]], true); ink(g, '#f4fbff', 1.2, C.edge); }); };
  leg(-s * .5, .5, 1, 1); leg(s * .42, 3.4, 1, 0);
  // хвост дымом
  limb(g, Array.from({ length: 7 }, (_, i) => [-s * .68 - i * s * .13, y - s * .14 + Math.sin(ph * .8 - i * .8) * s * .05 * i + i * s * .02]), s * .24, [C.mid, C.hi, C.edge]);
  g.beginPath(); g.moveTo(-s * .72, y - s * .1); g.bezierCurveTo(-s * .7, y - s * .34, -s * .3, y - s * .28, 0, y - s * .2); g.bezierCurveTo(s * .24, y - s * .24, s * .42, y - s * .44, s * .66, y - s * .82); g.lineTo(s * .86, y - s * .66); g.bezierCurveTo(s * .74, y - s * .34, s * .7, y - s * .04, s * .52, y + s * .14); g.bezierCurveTo(s * .2, y + s * .24, -s * .2, y + s * .2, -s * .42, y + s * .2); g.bezierCurveTo(-s * .66, y + s * .2, -s * .74, y + s * .08, -s * .72, y - s * .1); g.closePath(); ink(g, l, 1.6, C.edge);
  leg(-s * .42, 0, 0, 1); leg(s * .48, 2.8, 0, 0);
  at(g, s * .74, y - s * .8, .5 + Math.sin(ph * 2) * .05, 1, 1, () => { for (const x of [-.02, .08]) { poly(g, [[s * (x - .05), -s * .08], [s * x, -s * .26], [s * (x + .06), -s * .08]], true); ink(g, C.mid, 1.2, C.edge); } g.beginPath(); g.moveTo(-s * .1, -s * .1); g.quadraticCurveTo(s * .08, -s * .2, s * .24, -s * .08); g.lineTo(s * .5, s * .02); g.quadraticCurveTo(s * .56, s * .12, s * .46, s * .15); g.lineTo(s * .2, s * .15); g.quadraticCurveTo(s * .02, s * .2, -s * .12, s * .1); g.closePath(); ink(g, l, 1.5, C.edge); ember(g, s * .18, -s * .01, s * .032, '170, 230, 255'); g.fillStyle = C.edge; g.beginPath(); g.arc(s * .46, s * .06, s * .018, 0, TAU); g.fill(); });
  // грива струится назад
  for (let i = 0; i < 6; i++) { const q = i / 5, x = mix(s * .74, s * .26, q), Y = mix(y - s * .9, y - s * .32, q); limb(g, [[x, Y], [x - s * .22, Y - s * .06 + Math.sin(t / 70 + i) * s * .04], [x - s * (.44 + .1 * hash(i)), Y + s * .02 + Math.sin(t / 60 + i * 1.3) * s * .08]], s * .12, [C.mid, C.hi, C.edge]); }
  g.restore();
}

/** Кружка-слуга: низ в нуле. legs — ноги отросли 0…1, ph — шаг, wave — рука поднята, blink. @param {G} g @param {number} s высота кружки @param {number} legs @param {number} ph @param {number} wave @param {number} look куда смотрит −1…1 @param {number} blink */
export function mug(g, s, legs, ph, wave, look, blink) {
  const L = s * .36 * legs, y = -L; g.lineCap = g.lineJoin = 'round';
  if (legs > .02) for (const m of [-1, 1]) { const a = Math.sin(ph + (m > 0 ? Math.PI : 0)), up = Math.max(0, Math.cos(ph + (m > 0 ? Math.PI : 0))) * (ph ? 1 : 0), f = [m * s * .17 + a * s * .18, -up * s * .12]; stroke(g, [[m * s * .16, y], [m * s * .2 + a * s * .12, y + L * .5 - up * s * .06], f], s * .07, '#7a4a26'); g.beginPath(); g.ellipse(f[0] + s * .05, f[1], s * .12, s * .06, 0, 0, TAU); ink(g, '#5a3018', 1.2); }
  g.beginPath(); g.arc(s * .4, y - s * .42, s * .2, -1.5, 1.5); g.strokeStyle = DARK; g.lineWidth = s * .15; g.stroke(); g.strokeStyle = '#b0763c'; g.lineWidth = s * .085; g.stroke();
  const l = g.createLinearGradient(-s * .4, 0, s * .4, 0); l.addColorStop(0, '#e8b271'); l.addColorStop(.45, '#c08243'); l.addColorStop(1, '#8a5426'); g.beginPath(); g.roundRect(-s * .4, y - s * .9, s * .8, s * .9, s * .08); ink(g, l, 1.7); g.strokeStyle = 'rgba(80, 44, 18, .55)'; g.lineWidth = 1.2; for (const x of [-.2, 0, .2]) { g.beginPath(); g.moveTo(s * x, y - s * .84); g.lineTo(s * x, y - s * .06); g.stroke(); }
  for (const u of [.12, .76]) { g.beginPath(); g.rect(-s * .42, y - s * (u + .09), s * .84, s * .09); ink(g, '#9aa6ba', 1.2); }
  g.beginPath(); g.ellipse(0, y - s * .92, s * .4, s * .1, 0, 0, TAU); ink(g, '#fdf6e2', 1.5); for (const [x, r] of [[-.24, .13], [-.02, .16], [.22, .12]]) { g.beginPath(); g.arc(s * x, y - s * .96, s * r, Math.PI, TAU); g.fillStyle = '#fffaf0'; g.fill(); g.strokeStyle = DARK; g.lineWidth = 1.1; g.stroke(); }
  if (legs > .3) { const e = part(legs, .3, 1); for (const m of [-1, 1]) { g.beginPath(); g.ellipse(m * s * .16, y - s * .52, s * .12 * e, s * .15 * e * Math.max(.08, 1 - blink), 0, 0, TAU); ink(g, '#ffffff', 1.3); if (blink < .6) { g.beginPath(); g.arc(m * s * .16 + look * s * .05, y - s * .5, s * .055 * e, 0, TAU); g.fillStyle = DARK; g.fill(); } } g.beginPath(); g.arc(0, y - s * .33, s * .1 * e, .2, Math.PI - .2); g.strokeStyle = DARK; g.lineWidth = 1.8; g.stroke();
    for (const m of [-1, 1]) { const u = m > 0 ? wave : 0, ex = m * s * (.56 + .02 * u), ey = y - s * mix(.24, .56, u); stroke(g, [[m * s * .4, y - s * .4], [ex, ey], [m * s * mix(.5, .3, u), y - s * mix(.06, .82, u)]], s * .065 * e, '#7a4a26'); } }
}

/** Тряпичная кукла лицом к нам, середина груди в нуле: s — рост, pins — [x, y, угол, насколько вошла]. @param {G} g @param {number} s @param {number[][]} pins @param {number} hurt */
export function doll(g, s, pins, hurt) {
  const C = ['#e0bf88', '#b98f57', '#7c5a32'], l = g.createLinearGradient(-s * .2, -s * .5, s * .2, s * .5); l.addColorStop(0, C[0]); l.addColorStop(.6, C[1]); l.addColorStop(1, C[2]); g.lineJoin = g.lineCap = 'round';
  for (const [x, y, X, Y] of [[-.1, -.12, -.4, -.02 - hurt * .12], [.1, -.12, .4, -.02 - hurt * .12], [-.08, .16, -.17, .5], [.08, .16, .17, .5]]) { line(g, [[s * x, s * y], [s * X, s * Y]], [[s * .19, DARK], [s * .15, C[1]]]); for (let i = -1; i < 2; i++) { g.strokeStyle = '#e9d08c'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(s * X, s * Y); const a = Math.atan2(Y - y, X - x) + i * .45; g.lineTo(s * X + Math.cos(a) * s * .13, s * Y + Math.sin(a) * s * .13); g.stroke(); } }
  g.beginPath(); g.ellipse(0, s * .04, s * .16, s * .23, 0, 0, TAU); ink(g, l, 1.6); g.beginPath(); g.ellipse(0, -s * .34, s * .2, s * .19, 0, 0, TAU); ink(g, l, 1.6);
  g.strokeStyle = 'rgba(90, 60, 30, .35)'; g.lineWidth = .8; for (let i = -3; i < 4; i++) { g.beginPath(); g.moveTo(s * i * .045, -s * .5); g.lineTo(s * i * .045, -s * .19); g.stroke(); g.beginPath(); g.moveTo(-s * .16, -s * .34 + i * s * .04); g.lineTo(s * .16, -s * .34 + i * s * .04); g.stroke(); }
  g.strokeStyle = DARK; g.lineWidth = Math.max(1.4, s * .026); for (const m of [-1, 1]) for (const d of [-1, 1]) { g.beginPath(); g.moveTo(m * s * .085 - s * .035, -s * .37 - d * s * .035); g.lineTo(m * s * .085 + s * .035, -s * .37 + d * s * .035); g.stroke(); }
  g.beginPath(); g.moveTo(-s * .09, -s * .25); g.lineTo(s * .09, -s * .25); g.stroke(); g.lineWidth = 1.2; for (let i = -2; i < 3; i++) { g.beginPath(); g.moveTo(i * s * .04, -s * .275); g.lineTo(i * s * .04, -s * .225); g.stroke(); }
  g.beginPath(); g.moveTo(-s * .05, s * .02); g.bezierCurveTo(-s * .13, -s * .06, -s * .05, -s * .12, -s * .05, -s * .05); g.bezierCurveTo(-s * .04, -s * .12, s * .04, -s * .06, -s * .05, s * .02); g.fillStyle = '#b8283c'; g.fill();
  for (const [x, y, a, q] of pins) pin(g, s * x, s * y, a, s * .46, 1 - q);
}
/** Булавка: остриё в точке x, y, головка по направлению a; far — насколько ещё не дошла. @param {G} g @param {number} x @param {number} y @param {number} a @param {number} L @param {number} far @param {string} [c] */
export const pin = (g, x, y, a, L, far, c = '#b26aff') => at(g, x, y, a, 1, 1, () => { g.translate(far * L * 2.6, 0); poly(g, [[0, 0], [L, -L * .035], [L, L * .035]], true); ink(g, '#e6ecf8', 1.2); g.beginPath(); g.arc(L, 0, L * .13, 0, TAU); ink(g, c, 1.4); g.beginPath(); g.arc(L - L * .04, -L * .05, L * .035, 0, TAU); g.fillStyle = '#fff'; g.fill(); });

// ── ВЕЩИ ──

/** Циркуль в рабочем положении: острая ножка в нуле, грифель в точке (R, 0), вершина над серединой. @param {G} g @param {number} R @param {number} h @param {number} up вид сверху: куда на листе смотрит вершина */
export function compass(g, R, h, up) {
  const c = Math.cos(up), s = Math.sin(up), top = [R * .5 + c * h, s * h]; for (const [a, col] of /** @type {[number[], string][]} */ ([[[0, 0], '#c9a45a'], [[R, 0], '#e9cf8c']])) { line(g, /** @type {P[]} */ ([a, top]), [[8, DARK], [5, col], [1.4, '#fff6d8']]); }
  const m = [mix(0, top[0], .55), mix(0, top[1], .55)], n = [mix(R, top[0], .55), mix(0, top[1], .55)]; line(g, /** @type {P[]} */ ([m, n]), [[4.4, DARK], [2.2, '#c9a45a']]); g.beginPath(); g.arc(top[0], top[1], 7, 0, TAU); ink(g, '#f6dfa0', 1.6); g.beginPath(); g.arc(top[0] + c * 11, top[1] + s * 11, 3.6, 0, TAU); ink(g, '#c9a45a', 1.4);
}

/** Черты знака в клетке −1…1. Каждый знак свой. @type {number[][][]} */
export const SIGNS = [
  [[0, -1, .72, .52, -.86, -.3, .86, -.3, -.72, .52, 0, -1], [0, -.36, 0, .36]],
  [[-.62, -.9, -.62, .9], [-.62, -.86, .5, -.4, -.62, .06], [-.2, .06, .6, .9]],
  [[.62, -.9, .62, .9], [.62, .86, -.5, .4, .62, -.06], [.2, -.06, -.6, -.9]],
  [[0, -.95, 0, .95], [-.6, -.5, 0, .05, .6, -.5], [-.45, .6, .45, .6]],
  [[-.7, .8, 0, -.85, .7, .8], [-.42, .2, .42, .2], [0, .2, 0, .8]],
  [[-.7, -.7, .7, .7], [.7, -.7, -.7, .7], [-.35, 0, 0, -.35, .35, 0, 0, .35, -.35, 0]],
  [[-.65, -.85, .55, -.3, -.55, .25, .65, .85]],
];
/** Прочертить знак до доли q; cb получает точку резца. @param {G} g @param {number[][]} sign @param {number} r @param {number} q @param {[number, string][]} coat @returns {P} */
export function carve(g, sign, r, q, coat) {
  const seg = /** @type {number[][]} */ ([]); for (const [n, l] of sign.entries()) for (let i = 2; i < l.length; i += 2) seg.push([l[i - 2], l[i - 1], l[i], l[i + 1], n]);
  const len = seg.map((s) => Math.hypot(s[2] - s[0], s[3] - s[1])), L = len.reduce((a, b) => a + b, 0) * q; g.lineCap = g.lineJoin = 'round'; let end = /** @type {P} */ ([0, 0]);
  for (const [lw, c] of coat) { g.beginPath(); let d = 0, was = -1; for (let i = 0; i < seg.length && d < L; i++) { const s = seg[i], u = Math.min(1, (L - d) / len[i]); if (s[4] !== was) { g.moveTo(s[0] * r, s[1] * r); was = s[4]; } end = [mix(s[0], s[2], u) * r, mix(s[1], s[3], u) * r]; g.lineTo(end[0], end[1]); d += len[i]; } g.lineWidth = lw; g.strokeStyle = c; g.stroke(); }
  return end;
}

/** Алмаз сбоку: площадка сверху, остриё вниз. @param {G} g @param {number} r @param {number} [lit] */
export function diamond(g, r, lit = 0) {
  poly(g, [[-r * .55, -r * .6], [r * .55, -r * .6], [r, -r * .15], [0, r], [-r, -r * .15]], true); const l = g.createLinearGradient(-r, -r, r, r); l.addColorStop(0, '#ffffff'); l.addColorStop(.45, '#c6ecff'); l.addColorStop(1, '#7db4e6'); ink(g, l, 1.4, '#24466c');
  g.strokeStyle = 'rgba(36, 70, 108, .6)'; g.lineWidth = 1; for (const p of [[-r, -r * .15, r, -r * .15], [-r * .55, -r * .6, -r * .3, -r * .15, 0, r], [r * .55, -r * .6, r * .3, -r * .15, 0, r]]) { g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); }
  poly(g, [[-r * .5, -r * .55], [-r * .1, -r * .55], [-r * .34, -r * .18], [-r * .9, -r * .18]], true); g.fillStyle = 'rgba(255, 255, 255, .85)'; g.fill(); if (lit > 0) ember(g, 0, 0, r * .8, '190, 236, 255', lit);
}

/** Маяк: низ в нуле, рост h; lit — огонь. @param {G} g @param {number} h @param {number} lit */
export function tower(g, h, lit) {
  const w = h * .2; poly(g, [[-w, 0], [-w * .62, -h * .7], [w * .62, -h * .7], [w, 0]], true); const l = g.createLinearGradient(-w, 0, w, 0); l.addColorStop(0, '#fffaf0'); l.addColorStop(.5, '#e6dccb'); l.addColorStop(1, '#a49a94'); ink(g, l, 1.6);
  g.save(); g.clip(); g.fillStyle = '#c8473c'; for (const y of [.1, .38]) { poly(g, [[-w * 1.2, -h * y], [w * 1.2, -h * (y + .06)], [w * 1.2, -h * (y + .19)], [-w * 1.2, -h * (y + .13)]], true); g.fill(); } g.restore(); g.beginPath(); g.roundRect(-w * .18, -h * .13, w * .36, h * .13, [w * .18, w * .18, 0, 0]); ink(g, '#4a3226', 1.2);
  g.beginPath(); g.rect(-w * .84, -h * .735, w * 1.68, h * .045); ink(g, '#6b6470', 1.4); g.beginPath(); g.rect(-w * .46, -h * .88, w * .92, h * .15); ink(g, lit > 0 ? '#fff2bd' : '#5d6a80', 1.4); g.beginPath(); g.moveTo(0, -h * .88); g.lineTo(0, -h * .735); g.strokeStyle = DARK; g.lineWidth = 1.1; g.stroke(); poly(g, [[-w * .6, -h * .88], [0, -h], [w * .6, -h * .88]], true); ink(g, '#c8473c', 1.5); if (lit > 0) ember(g, 0, -h * .805, w * .42, '255, 232, 150', lit);
}

/** Стрела вдоль x, остриё справа в L/2: bark — сколько дерева ещё не стало молнией. @param {G} g @param {number} L @param {number} bark */
export function arrow(g, L, bark) {
  if (bark <= 0) return; g.save(); g.globalAlpha *= Math.min(1, bark * 2); const a = -L / 2, b = L / 2; line(g, [[a, 0], [b - L * .08, 0]], [[6, DARK], [3.8, '#a8743f'], [1.2, '#e2b577']]);
  for (const s of [-1, 1]) { poly(g, [[a, 0], [a - L * .04, s * L * .06], [a + L * .1, s * L * .06], [a + L * .15, 0]], true); ink(g, s < 0 ? '#f3efe6' : '#c9c2b6', 1.2); } poly(g, [[b, 0], [b - L * .12, -L * .042], [b - L * .09, 0], [b - L * .12, L * .042]], true); ink(g, '#d7e2f2', 1.4); g.restore();
}

/** Кирпичный ярус башни: низ в нуле. @param {G} g @param {number} w @param {number} h @param {number} seed @param {number} lit окно горит 0…1, меньше нуля — окна нет */
export function storey(g, w, h, seed, lit) {
  const l = g.createLinearGradient(-w / 2, 0, w / 2, 0); l.addColorStop(0, '#c9bda8'); l.addColorStop(.35, '#a2958a'); l.addColorStop(1, '#5f5863'); g.beginPath(); g.rect(-w / 2, -h, w, h); ink(g, l, 1.6); g.save(); g.clip(); const n = Math.max(2, Math.round(h / 8)), rh = h / n;
  for (let j = 0; j < n; j++) for (let i = -1; i < 7; i++) { const bw = w / 5.4, x = -w / 2 + (i + (j + seed) % 2 * .5) * bw, s = hash(seed * 13 + j * 7 + i); g.fillStyle = s > .6 ? `rgba(255, 240, 214, ${(s - .6) * .7})` : `rgba(40, 30, 50, ${(.6 - s) * .5})`; g.fillRect(x, -h + j * rh, bw - 1.1, rh - 1.1); g.strokeStyle = 'rgba(34, 26, 40, .55)'; g.lineWidth = 1; g.strokeRect(x, -h + j * rh, bw, rh); } g.restore();
  if (lit >= 0) for (const x of [-.24, .24]) { g.beginPath(); g.roundRect(w * x - w * .07, -h * .82, w * .14, h * .58, [w * .07, w * .07, 1, 1]); ink(g, lit > 0 ? `rgb(${Math.round(mix(40, 255, lit))}, ${Math.round(mix(34, 214, lit))}, ${Math.round(mix(52, 120, lit))})` : '#282234', 1.4); g.beginPath(); g.moveTo(w * x, -h * .8); g.lineTo(w * x, -h * .24); g.strokeStyle = DARK; g.lineWidth = 1; g.stroke(); }
}

/** Снедь на скатерти: 0 каравай, 1 яблоко, 2 сыр, 3 кувшин. left — сколько ещё не съели. Низ в нуле. @param {G} g @param {number} kind @param {number} s @param {number} left */
export function food(g, kind, s, left) {
  if (left <= 0) return; g.save(); g.lineJoin = 'round'; const bite = (/** @type {number} */ y) => { if (left >= 1) return; g.beginPath(); g.rect(-s * 2, -s * 2, s * 4, s * 3); for (let i = 0; i < 4; i++) { const x = s * (.75 - 1.5 * (1 - left)) + (i % 2) * s * .08; g.moveTo(x + s * .3, y - s * .36 + i * s * .24); g.arc(x + s * .1, y - s * .36 + i * s * .24, s * .2, 0, TAU); } g.rect(s * (.78 - 1.5 * (1 - left)), -s * 2, s * 3, s * 3); g.clip('evenodd'); };
  if (kind === 0) { bite(-s * .3); g.beginPath(); g.ellipse(0, -s * .32, s * .78, s * .4, 0, 0, TAU); const l = g.createLinearGradient(0, -s * .7, 0, 0); l.addColorStop(0, '#f2bd6c'); l.addColorStop(1, '#a4602a'); ink(g, l, 1.6); g.strokeStyle = '#ffe9bd'; g.lineWidth = s * .08; g.lineCap = 'round'; for (const x of [-.36, 0, .36]) { g.beginPath(); g.moveTo(s * (x - .08), -s * .56); g.lineTo(s * (x + .1), -s * .34); g.stroke(); } }
  if (kind === 1) { bite(-s * .4); g.beginPath(); g.moveTo(0, -s * .72); g.bezierCurveTo(s * .5, -s * .92, s * .58, 0, 0, 0); g.bezierCurveTo(-s * .58, 0, -s * .5, -s * .92, 0, -s * .72); ink(g, '#d8423a', 1.5); g.beginPath(); g.ellipse(-s * .17, -s * .5, s * .07, s * .13, .4, 0, TAU); g.fillStyle = 'rgba(255, 236, 214, .8)'; g.fill(); line(g, [[0, -s * .7], [s * .06, -s * .94]], [[2.2, '#5a3a1e']]); }
  if (kind === 2) { bite(-s * .3); poly(g, [[-s * .7, 0], [-s * .7, -s * .4], [s * .6, -s * .62], [s * .74, 0]], true); ink(g, '#f7cf57', 1.6); poly(g, [[-s * .7, -s * .4], [s * .6, -s * .62], [s * .2, -s * .74]], true); ink(g, '#ffe48c', 1.3); g.fillStyle = '#d39a2c'; for (const [x, y, r] of [[-.35, -.18, .09], [.1, -.28, .12], [.42, -.14, .08]]) { g.beginPath(); g.arc(s * x, s * y, s * r, 0, TAU); g.fill(); } }
  if (kind === 3) { g.beginPath(); g.moveTo(-s * .24, 0); g.bezierCurveTo(-s * .62, -s * .3, -s * .4, -s * .72, -s * .2, -s * .84); g.lineTo(-s * .26, -s * 1.1); g.lineTo(s * .26, -s * 1.1); g.lineTo(s * .2, -s * .84); g.bezierCurveTo(s * .4, -s * .72, s * .62, -s * .3, s * .24, 0); g.closePath(); const l = g.createLinearGradient(-s * .5, 0, s * .5, 0); l.addColorStop(0, '#8fc6e8'); l.addColorStop(1, '#3a6c9c'); ink(g, l, 1.6); g.beginPath(); g.ellipse(0, -s * 1.1, s * .26, s * .07, 0, 0, TAU); ink(g, left > .5 ? '#d8f4ff' : '#24466c', 1.3); g.beginPath(); g.arc(s * .42, -s * .62, s * .2, -1.6, 1.3); g.strokeStyle = DARK; g.lineWidth = s * .13; g.stroke(); g.strokeStyle = '#3a6c9c'; g.lineWidth = s * .07; g.stroke(); }
  g.restore();
}

/** Пружина вертикально: верх в нуле, низ на h. @param {G} g @param {number} r @param {number} h @param {number} n */
export function coil(g, r, h, n) {
  for (const back of [true, false]) for (const [lw, c] of /** @type {[number, string][]} */ ([[6, DARK], [3.8, back ? '#8a7a5c' : '#f0cf7a'], [1.2, back ? '#a8987a' : '#fff6d6']])) { g.lineCap = 'round'; g.lineWidth = lw; g.strokeStyle = c; for (let i = 0; i < n; i++) { const y = (i + (back ? .5 : 0)) / n * h, s = h / n * .5; g.beginPath(); g.moveTo(back ? r : -r, y); g.bezierCurveTo(back ? r * .5 : -r * .5, y + s * (back ? .1 : 1.2), back ? -r * .5 : r * .5, y + s * (back ? .1 : 1.2), back ? -r : r, y + s); g.stroke(); } }
}

/** Вязь: строка чужих знаков вдоль x, для проклятой плёнки. @param {G} g @param {number} L @param {number} s @param {number} seed @param {string} c */
export function script(g, L, s, seed, c) {
  g.strokeStyle = c; g.lineWidth = Math.max(1.1, s * .15); g.lineCap = g.lineJoin = 'round'; for (let i = 0; i * s * 1.05 < L; i++) { const l = SIGNS[1 + Math.floor(hash(seed * 5 + i) * 6)], x = i * s * 1.05 + s * .5; for (const p of l) { g.beginPath(); for (let j = 0; j < p.length; j += 2) g.lineTo(x + p[j] * s * .4, p[j + 1] * s * .5); g.stroke(); } }
}

/** Клинок стихии вдоль x: гарда в нуле, остриё в L. m — вид, k — сколько покрыто. @param {G} g @param {number} L @param {number} b @param {string} m @param {number} k @param {number} t */
export function coated(g, L, b, m, k, t) {
  if (k <= 0) return; const c = ELEM[m] || ELEM.fire; g.save(); g.globalCompositeOperation = 'lighter'; for (const [z, a] of [[2.6, .2], [1.7, .4], [1.1, .7]]) { g.beginPath(); g.moveTo(0, -b * .6 * z); const n = 12; for (let i = 0; i <= n; i++) { const q = i / n * k; g.lineTo(q * L * 1.03, -b * z * (1 - q * .5) * (m === 'elec' ? (i % 2 ? 1.5 : .6) : 1 + .4 * Math.sin(t / 50 + i * 1.7))); } for (let i = n; i >= 0; i--) { const q = i / n * k; g.lineTo(q * L * 1.03, b * z * (1 - q * .5) * (m === 'elec' ? (i % 2 ? .6 : 1.5) : 1 + .4 * Math.sin(t / 56 + i * 1.3))); } g.closePath(); g.fillStyle = `rgba(${c.rgb}, ${a * .6})`; g.fill(); } g.restore();
}
/** Стихии: свет, вещество клуба, искры, жидкость в плитке. @type {Record<string, {rgb: string, puff: string, spark: string, c: string[]}>} */
export const ELEM = {
  fire: { rgb: '255, 140, 50', puff: 'fire', spark: 'fire', c: ['#fff3c0', '#ff9a34', '#c2401a'] }, cold: { rgb: '150, 214, 255', puff: 'cold', spark: 'cold', c: ['#ffffff', '#a8dcff', '#4b86c8'] }, acid: { rgb: '180, 236, 60', puff: 'acid', spark: 'acid', c: ['#f6ffc0', '#a8dc3c', '#4f7a1c'] },
  elec: { rgb: '130, 180, 255', puff: 'elec', spark: 'elec', c: ['#ffffff', '#8fb8ff', '#3c50c8'] }, snd: { rgb: '210, 226, 250', puff: 'snd', spark: 'snd', c: ['#ffffff', '#c3d2ea', '#6e80a4'] },
};

/** Когтистая рука снизу: запястье в нуле, пальцы вверх; grip — сжата. @param {G} g @param {number} s @param {number} grip @param {string[]} c свет, тело, тень */
export function claw(g, s, grip, c) {
  limb(g, [[0, s * 1.2], [0, s * .4], [0, 0]], s * .3, [c[1], c[0], DARK]); g.beginPath(); g.ellipse(0, -s * .1, s * .26, s * .24, 0, 0, TAU); ink(g, c[1], 1.5); for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 + (i - 1.5) * .42, L = s * (.62 - Math.abs(i - 1.5) * .06), x = Math.cos(a) * s * .24, y = -s * .1 + Math.sin(a) * s * .2; stroke(g, [[x, y], [x + Math.cos(a) * L * .55, y + Math.sin(a) * L * .55], [x + Math.cos(a) * L * mix(1, .55, grip), y + Math.sin(a) * L * mix(1, .3, grip)]], s * .11, c[i % 2 ? 0 : 1]); }
}
