// Вещества и следы монаха, часть вторая (заход 3, порция 5.10): их рисуют сцены (monk2.js) и броски (monk2-rolls.js).
// ЗВЕРЕЙ, РУК И ЛИЦ ЗДЕСЬ НЕТ (Алексей 2026-12-27: животные выходят плохо, придумывать без них). Дракона и змею видно по тому, что они
// делают: выдох, шаги, борозды, прижатые соседи. Астральные руки видно по отпечаткам. У каждой традиции своё вещество: у кэнсэя сталь
// и камень точила, у солнечной души свет, у милосердия иглы и саван, у астрального тела нефритовый свет и меридианы.
import { clamp, mix } from '../kit.js';
import { at, hash, ink, line, poly, run, TAU } from './barbarian-draw.js';

/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
export { at, hash, ink, line, poly, run, TAU };

/** Плавная кривая через точки. @param {P[]} p @param {number} [n] точек на отрезок @returns {P[]} */
export const curve = (p, n = 8) => {
  const o = /** @type {P[]} */ ([]);
  for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const t = j / n, u = t * t, v = u * t, f = (/** @type {0 | 1} */ k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * v); o.push([f(0), f(1)]); } }
  o.push(p[p.length - 1]); return o;
};
/** Нормали кривой. @param {P[]} p @returns {P[]} */
export const sides = (p) => p.map((_, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [y / l, -x / l]; });
/** Переливы. @param {G} g @param {number} x @param {number} y @param {number} u @param {number} v @param {string[]} c */
export const wash = (g, x, y, u, v, c) => { const l = g.createLinearGradient(x, y, u, v); c.forEach((s, i) => l.addColorStop(i / (c.length - 1), s)); return l; };

/** Общий черновой холст для просвечивающих тел. @type {CanvasRenderingContext2D | null} */
let pad = null;
/**
 * Просвечивающее тело без швов: f рисует его плотно на черновике, на лист оно ложится целиком с прозрачностью al. Область в координатах g.
 * @param {G} g @param {number} x @param {number} y @param {number} w @param {number} h @param {number} al @param {(p: G) => void} f
 */
export function veil(g, x, y, w, h, al, f) {
  if (al <= .01 || w < 2 || h < 2) return;
  const k = 1.5; w = Math.min(w, 1400); h = Math.min(h, 1100);
  if (!pad) pad = /** @type {G} */ (document.createElement('canvas').getContext('2d'));
  const c = pad.canvas, W = Math.ceil(w * k), H = Math.ceil(h * k); if (c.width < W || c.height < H) { c.width = Math.max(c.width, W); c.height = Math.max(c.height, H); }
  pad.setTransform(1, 0, 0, 1, 0, 0); pad.globalAlpha = 1; pad.globalCompositeOperation = 'source-over'; pad.clearRect(0, 0, W, H); pad.setTransform(k, 0, 0, k, -x * k, -y * k); f(pad);
  g.save(); g.globalAlpha *= al; g.drawImage(c, 0, 0, W, H, x, y, w, h); g.restore();
}
/** Нефрит астрального тела: край, светлое, тело, глубина. */
export const JADE = ['#eafff8', '#8fe8dc', '#3f9fb4', '#1c4a7c'];

// ── АСТРАЛЬНОЕ ТЕЛО ──

/**
 * Меридиан: нить света, по которой бежит ци, узлы вспыхивают по дороге. q — докуда дотянулась, from — откуда уже ушла.
 * @param {G} g @param {P[]} p @param {number} from @param {number} q @param {number} w @param {number} t @param {number} [al]
 */
export function thread(g, p, from, q, w, t, al = 1) {
  const n = p.length - 1, l = p.slice(Math.floor(clamp(from) * n), Math.ceil(clamp(q) * n) + 1); if (l.length < 2 || al <= .01) return;
  line(g, l, [[w * 3, `rgba(90, 214, 200, ${.24 * al})`], [w * 1.4, `rgba(143, 232, 220, ${.8 * al})`], [w * .5, `rgba(255, 253, 236, ${al})`]]);
  for (let i = 3; i < n; i += 5) { if (i / n < from || i / n > q) continue; const z = .75 + .25 * Math.sin(t / 90 - i); g.beginPath(); g.arc(p[i][0], p[i][1], w * 1.35 * z, 0, TAU); g.fillStyle = `rgba(255, 246, 206, ${al})`; g.fill(); }
}
/** Нефритовая печать: ци ударила в лист и вдавила в него круг с лотосом. s — размер, a — поворот, deep — насколько вдавлено. Верхняя стенка вмятины в тени, нижняя на свету. @param {G} g @param {number} x @param {number} y @param {number} s @param {number} a @param {number} deep @param {number} al */
export function seal(g, x, y, s, a, deep, al) {
  if (al <= .01) return; at(g, x, y, 0, 1, 1, () => { g.globalAlpha *= al; const R = s * .62 * mix(1.25, 1, deep);
    const l = g.createRadialGradient(0, 0, R * .1, 0, 0, R * 1.7); l.addColorStop(0, 'rgba(90, 214, 200, .36)'); l.addColorStop(.55, 'rgba(90, 214, 200, .2)'); l.addColorStop(1, 'rgba(90, 214, 200, 0)'); g.fillStyle = l; g.beginPath(); g.arc(0, 0, R * 1.7, 0, TAU); g.fill();
    g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fillStyle = `rgba(10, 34, 52, ${.5 * deep})`; g.fill();
    const ring = (/** @type {number} */ r, /** @type {number} */ w) => { g.lineWidth = w; g.strokeStyle = 'rgba(6, 18, 34, .85)'; g.beginPath(); g.arc(0, 0, r, Math.PI * 1.02, Math.PI * 1.98); g.stroke(); g.strokeStyle = 'rgba(190, 250, 236, .9)'; g.beginPath(); g.arc(0, 0, r, .06, Math.PI - .06); g.stroke(); g.lineWidth = w * .5; g.strokeStyle = 'rgba(120, 224, 208, .75)'; g.beginPath(); g.arc(0, 0, r - w * .8, 0, TAU); g.stroke(); };
    ring(R, Math.max(2, s * .055)); for (let i = 0; i < 8; i++) { g.save(); g.rotate(a + i / 8 * TAU); g.beginPath(); g.moveTo(R * .26, 0); g.quadraticCurveTo(R * .5, -R * .27, R * .84, 0); g.quadraticCurveTo(R * .5, R * .27, R * .26, 0); g.fillStyle = 'rgba(63, 159, 180, .6)'; g.fill(); g.lineWidth = Math.max(1.1, s * .024); g.strokeStyle = 'rgba(200, 252, 240, .92)'; g.stroke(); g.restore(); }
    g.beginPath(); g.arc(0, 0, R * .15, 0, TAU); g.fillStyle = 'rgba(234, 255, 248, .95)'; g.fill(); });
}
/** Лепесток из нефритового света: основание в нуле, вершина на L вдоль x. ci — ци по средней жилке. @param {G} g @param {number} L @param {number} W @param {number} ci @param {number} t */
export function petal(g, L, W, ci, t) {
  if (L < 3) return; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * .18, -W * .72, L * .7, -W * .62, L, 0); g.bezierCurveTo(L * .7, W * .62, L * .18, W * .72, 0, 0); g.closePath();
  g.fillStyle = wash(g, 0, 0, L, 0, [JADE[3], JADE[2], JADE[1], JADE[0]]); g.fill(); g.strokeStyle = JADE[0]; g.lineWidth = 1.8; g.stroke();
  g.lineWidth = 1; g.strokeStyle = 'rgba(234, 255, 248, .4)'; for (const v of [-.36, -.18, .18, .36]) { g.beginPath(); g.moveTo(L * .08, 0); g.quadraticCurveTo(L * .46, W * v * 1.6, L * .93, W * v * .16); g.stroke(); }
  thread(g, run(20, (u) => /** @type {P} */ ([L * mix(.06, .9, u), 0])), 0, ci, Math.max(1.6, W * .05), t, Math.min(1, ci * 2));
}
/** Линза сжатого света: створка, что закрывается сбоку. m — с какой стороны, r — радиус, u — насколько сжата. @param {G} g @param {number} x @param {number} y @param {number} r @param {number} m @param {number} al @param {number} t */
export function lens(g, x, y, r, m, al, t) {
  if (al <= .01) return; at(g, x, y, 0, m, 1, () => { g.globalAlpha *= al; g.beginPath(); g.arc(0, 0, r, -1.15, 1.15); g.quadraticCurveTo(r * .78, 0, r * Math.cos(1.15), -r * Math.sin(1.15)); g.closePath(); g.fillStyle = wash(g, r * .4, 0, r, 0, ['rgba(63, 159, 180, .2)', 'rgba(143, 232, 220, .85)']); g.fill(); g.strokeStyle = JADE[0]; g.lineWidth = 2; g.stroke();
    thread(g, run(24, (u) => { const a = mix(-1.05, 1.05, u); return /** @type {P} */ ([Math.cos(a) * r * .93, Math.sin(a) * r * .93]); }), 0, 1, 1.9, t); });
}

// ── СТИХИИ ──

/** Плавный шум вдоль линии, от −1 до 1. @param {number} x @param {number} k */
const sway = (x, k) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return mix(hash(i + k * 57), hash(i + 1 + k * 57), u) * 2 - 1; };
/**
 * Струя стихии по кривой, от начала к голове: огонь рваный, мороз идёт иглами, молния ломаная, кислота тянется, яд клубится.
 * w(q) — толщина. Рисунок бежит вдоль струи со временем, поэтому видно, куда она дует.
 * @param {G} g @param {P[]} p @param {(q: number) => number} w @param {string} el @param {number} t @param {number} [k] номер струи
 */
export function torrent(g, p, w, el, t, k = 0) {
  if (p.length < 4) return; const c = TINT[el] || TINT.fire, n = sides(p), N = p.length - 1;
  if (el === 'elec') { // ветка молнии: заново ложится каждые 55 мс, концы держатся
    const f = Math.floor(t / 55) + k * 13; for (let j = 0; j < 3; j++) { const l = p.filter((_, i) => i % 3 === 0 || i === N).map(([x, y], i, all) => { const u = i / (all.length - 1), o = (hash(i * 3.7 + j * 11 + f) - .5) * w(u) * 1.7 * Math.min(1, u * 6, (1 - u) * 6 + .2), z = n[Math.min(N, i * 3)]; return /** @type {P} */ ([x + z[0] * o, y + z[1] * o]); }), W = w(.5) * (j ? .1 : .19); line(g, l, [[W * 3.4, 'rgba(90, 116, 255, .28)'], [W * 1.5, c[1]], [Math.max(1, W * .55), '#ffffff']]); } return;
  }
  const rag = { fire: .5, cold: .2, acid: .16, poi: .34 }[el] ?? .3, fine = { fire: .5, cold: .8, acid: .22, poi: .3 }[el] ?? .4, run0 = t / ({ fire: 48, cold: 60, acid: 90, poi: 120 }[el] ?? 60);
  const band = (/** @type {number} */ z, /** @type {number} */ s) => { const e = (/** @type {number} */ i, /** @type {number} */ m) => { const W = w(i / N) * .5 * z * (1 + rag * sway(i * fine - run0 + s * 3, k + (m > 0 ? 7 : 19) + s)); return /** @type {P} */ ([p[i][0] + n[i][0] * W * m, p[i][1] + n[i][1] * W * m]); }, l = p.map((_, i) => i); poly(g, [...l.map((i) => e(i, 1)), ...l.reverse().map((i) => e(i, -1))], true); };
  g.save(); const a = g.globalAlpha, al = { fire: [.5, .8, .9, .9], cold: [.3, .44, .6, .8], acid: [.9, .95, .95, .8], poi: [.3, .42, .46, .4] }[el] || [.5, .8, .9, .9]; [[1.12, 2], [.86, 1], [.52, 4], [.2, 0]].forEach(([z, i], j) => { band(z, j); g.fillStyle = c[i]; g.globalAlpha = a * al[j]; g.fill(); }); g.globalAlpha = a;
  if (el === 'cold') { g.fillStyle = '#ffffff'; for (let i = 0; i < N / 2; i++) { const j = Math.floor(((hash(i + k) + t / 700) % 1) * N), o = (hash(i * 5 + k) - .5) * w(j / N) * 1.1, d = n[j], L = 5 + 8 * hash(i + 3); poly(g, [[p[j][0] + d[0] * o - d[1] * L, p[j][1] + d[1] * o + d[0] * L], [p[j][0] + d[0] * (o + 1.6), p[j][1] + d[1] * (o + 1.6)], [p[j][0] + d[0] * o + d[1] * L, p[j][1] + d[1] * o - d[0] * L], [p[j][0] + d[0] * (o - 1.6), p[j][1] + d[1] * (o - 1.6)]], true); g.fill(); } }
  g.restore();
}

/** Краски стихий: свет, тело, глубина, край, искра. @type {Record<string, string[]>} */
export const TINT = {
  fire: ['#fff2b0', '#ff8a2e', '#c22f12', '#4c0d08', '#ffd873'], cold: ['#ffffff', '#9fdcf7', '#3b86c4', '#143a63', '#e8f8ff'], elec: ['#ffffff', '#86a8ff', '#3b4fd0', '#151a5c', '#dfe8ff'],
  acid: ['#f7ffc0', '#b4dc3c', '#5f8f1c', '#223b0a', '#eaf79a'], poi: ['#e7ffd0', '#6fb86a', '#2f6e58', '#0f2f2a', '#cfe6a0'], pearl: ['#ffffff', '#d9cdf0', '#8f86c8', '#2f2a5c', '#fff1da'],
};
/** Струя воды по кривой: тёмный край, толща, свет внутри, пена по гребню. w(q) — толщина. @param {G} g @param {P[]} p @param {(q: number) => number} w @param {number} t @param {number} [ice] насколько замёрзла */
export function stream(g, p, w, t, ice = 0) {
  if (p.length < 3) return; const n = sides(p), N = p.length - 1, S = (/** @type {number} */ i, /** @type {number} */ k) => { const r = (1 - ice) * Math.sin(i * .9 - t / 70 + k * 2) * .1, z = w(i / N) / 2 * (k + r * Math.sign(k)); return /** @type {P} */ ([p[i][0] + n[i][0] * z, p[i][1] + n[i][1] * z]); }, band = (/** @type {number} */ a, /** @type {number} */ b) => { const l = p.map((_, i) => i); poly(g, [...l.map((i) => S(i, a)), ...[...l].reverse().map((i) => S(i, b))], true); };
  band(1, -1); ink(g, ice > .5 ? '#7fc4e8' : '#2f8fc4', 2, ice > .5 ? '#2b6a9c' : '#0f3f68'); band(.72, -.5); g.fillStyle = ice > .5 ? '#bfe6f8' : '#58bde6'; g.fill(); band(.56, .12); g.fillStyle = ice > .5 ? '#f4fcff' : '#a9e8fb'; g.fill();
  if (ice > .5) { g.strokeStyle = 'rgba(43, 106, 156, .75)'; g.lineWidth = 1.3; for (let i = 2; i < N - 1; i += 3) { const a = S(i, .9), b = S(i + (hash(i) > .5 ? 1 : -1), -.1), c = S(i, -.85); poly(g, [a, b, c]); g.stroke(); } return; }
  g.lineCap = 'round'; g.strokeStyle = 'rgba(255, 255, 255, .9)'; for (let i = 0; i < 5; i++) { const q0 = (hash(i) + t / 620) % 1, a = Math.floor(q0 * N), b = Math.min(N, a + 3); if (b - a < 2) continue; g.lineWidth = 1.1 + hash(i + 5) * 1.6; g.beginPath(); for (let j = a; j <= b; j++) g.lineTo(...S(j, mix(-.6, .7, hash(i + 9)))); g.stroke(); }
}

// ── КЛИНОК ──

/** Катана вдоль x: гарда в нуле, остриё у L, лезвие со стороны y > 0. keen — насколько наточена. @param {G} g @param {number} L @param {number} b @param {number} keen */
export function katana(g, L, b, keen) {
  const y = (/** @type {number} */ q) => -b * 1.7 * q * q; // изгиб к обуху
  const back = run(12, (q) => /** @type {P} */ ([q * L * .97, y(q) - b * .5])), edge = run(12, (q) => /** @type {P} */ ([q * L * .94, y(q) + b * .5])); poly(g, [...back, [L, y(1) + b * .05], ...edge.reverse()], true); ink(g, '#8e9bb0', 1.8, '#1b2030');
  poly(g, [...run(12, (q) => /** @type {P} */ ([q * L * .95, y(q) - b * .04 + Math.sin(q * 34) * b * .1])), [L, y(1) + b * .05], ...run(12, (q) => /** @type {P} */ ([q * L * .94, y(q) + b * .46])).reverse()], true); g.fillStyle = keen > .5 ? '#f7fbff' : '#c3cddb'; g.fill();
  line(g, run(12, (q) => /** @type {P} */ ([q * L * .93, y(q) - b * .3])), [[1.1, '#dfe6f0']]);
  g.beginPath(); g.ellipse(0, 0, b * .3, b * 1.05, 0, 0, TAU); ink(g, '#d3a146', 1.6, '#2c1a08'); g.beginPath(); g.roundRect(-L * .32, -b * .42, L * .31, b * .84, b * .3); ink(g, '#232838', 1.6, '#0c0e16'); for (let i = 0; i < 6; i++) { const x = -L * (.045 + i * .046); poly(g, [[x, -b * .4], [x - L * .022, 0], [x, b * .4], [x + L * .016, 0]], true); g.fillStyle = '#e9e2cf'; g.fill(); }
}

// ── ЛЕКАРЬ ──

/** Серебряная игла: остриё в нуле, стержень вверх (y < 0), ручка обмотана. @param {G} g @param {number} L @param {string} [knob] */
export function needle(g, L, knob = '#d5483f') {
  line(g, [[0, 0], [0, -L * .62]], [[3, '#1a1c26'], [1.7, '#dfe7f2']]); line(g, [[0, -L * .6], [0, -L]], [[6, '#1a1c26'], [4, '#c9a24a']]);
  g.strokeStyle = '#7a5a1e'; g.lineWidth = 1; for (let i = 1; i < 6; i++) { const y = -L * (.62 + i * .06); g.beginPath(); g.moveTo(-2, y + 1); g.lineTo(2, y - 1); g.stroke(); }
  g.beginPath(); g.arc(0, -L * 1.03, 3.6, 0, TAU); ink(g, knob, 1.4, '#1a1c26');
}
