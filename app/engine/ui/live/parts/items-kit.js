// ПОМОЩНИКИ ЧАСТИ «ВЕЩИ ПО РОДАМ»: снимок плитки и что с ним можно сделать, брызги, порывы, лента. Сценарии: в шапках items*.js.
// Закон части (Алексей 2026-12-27: «Ты не умеешь рисовать… придумывать так чтобы без рисунков этих животных»): зверей, людей, лиц и рук
// здесь нет. Вещь играет сама: её плитка гнётся, раскрывается, складывается, летит, а вокруг работает вещество этой вещи (w.thing.tone).
import { clamp, mix, part, rnd } from '../kit.js';
import { go as move, twin } from './spells5a-kit.js';
import { timed as base } from './circle1-draw.js';
import { at, ink, TAU } from './spells5a-draw.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('./items-tone.js').Tone} Tone */
/** @typedef {{id: string, n: string, cat: string, act: string, tone: Tone, a: any}} Thing вещь, которой нажали */
/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
export { at, ink, TAU };
export { hash, line, poly, run, wash } from './spells5a-draw.js';
export { above, around, beats, cards, dust, hump, next, on, roomy, twin } from './spells5a-kit.js';
export { often, times } from './circle1-draw.js';

/**
 * ТЕМП. Алексей 2026-12-27: «слишком быстро, истерично, не успеваю понять». Сцена написана в своём времени, а играет медленнее: замах и
 * главное тянутся, сам удар остаётся быстрым, иначе он без веса. Точки: [миг сцены, во сколько раз быстрее настоящего времени].
 * @typedef {[number, number][]} Tempo
 * @param {Tempo} pts @param {number} ms длина в своём времени @returns {{real: (s: number) => number, scene: (t: number) => number, ms: number}}
 */
export function clock(pts, ms) {
  const D = 5, sum = [0], speed = (/** @type {number} */ s) => { let i = pts.findIndex(([x]) => x > s); if (i < 0) return pts[pts.length - 1][1]; if (!i) return pts[0][1]; const [a, va] = pts[i - 1], [b, vb] = pts[i]; return mix(va, vb, (s - a) / (b - a)); };
  for (let s = 0; s < ms; s += D) sum.push(sum[sum.length - 1] + D / speed(s + D / 2));
  const all = sum[sum.length - 1], end = (sum.length - 1) * D, last = speed(end);
  return {
    ms: all,
    real(s) { if (s <= 0) return s; if (s >= end) return all + (s - end) / last; const i = Math.floor(s / D); return mix(sum[i], sum[i + 1], s / D - i); },
    scene(t) { if (t <= 0) return t; if (t >= all) return end + (t - all) * last; let a = 0, b = sum.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (sum[m] <= t) a = m; else b = m; } return (a + (t - sum[a]) / (sum[b] - sum[a])) * D; },
  };
}
/** Сцена со своим темпом: play.tempo у повадки или общий. @param {(w: World) => any} make @param {Tempo} [tempo] @returns {import('../ways.js').Way} */
export const timed = (make, tempo = [[0, .5]]) => base((/** @type {any} */ w) => {
  const p = make(w), c = clock(p.tempo || tempo, p.ms); w.clock = c;
  return { ms: Math.round(c.ms), begin: () => p.begin?.(), step: (/** @type {number} */ t, /** @type {number} */ o) => p.step(c.scene(t), o) };
});
/** Плитка движется по формуле f от T0 до T1 (время сцены) и в конце дома. @param {World} w @param {Tile} p @param {number} T0 @param {number} T1 @param {(t: number) => import('./spells5a-kit.js').Pose} f @param {number} [n] */
export const go = (w, p, T0, T1, f, n = 36) => { const c = /** @type {any} */ (w).clock; return c ? move(w, p, c.real(T0), c.real(T1), (t) => f(c.scene(t)), Math.round(n * 1.7)) : move(w, p, T0, T1, f, n); };

/** Вещь этой сцены. @param {World} w @returns {Thing} */
export const thingOf = (w) => /** @type {any} */ (w).thing;
/** Как назвали дело и вещь: по словам выбирается повадка. @param {World} w */
export const wordsOf = (w) => { const x = thingOf(w); return `${x.act} ${x.n}`; };
/** Прозрачный оттенок из #rrggbb. @param {string} c @param {number} a */
export const fade = (c, a) => `rgba(${parseInt(c.slice(1, 3), 16)}, ${parseInt(c.slice(3, 5), 16)}, ${parseInt(c.slice(5, 7), 16)}, ${a.toFixed(3)})`;
/** Искры во все стороны. @param {World} w @param {number} x @param {number} y @param {number} n @param {string} c @param {number} v @param {any} [o] */
export const burst = (w, x, y, n, c, v, o) => { for (let i = Math.round(n * Math.min(1.6, w.f)); i--;) { const a = rnd(0, TAU), s = rnd(.2, 1) * v; w.F.spark(x, y, Math.cos(a) * s, Math.sin(a) * s, c, o); } };
/** Клубы вещества во все стороны. @param {World} w @param {number} x @param {number} y @param {number} n @param {string} m @param {number} v @param {number} r @param {any} [o] */
export const blow = (w, x, y, n, m, v, r, o) => { for (let i = n; i--;) { const a = rnd(0, TAU), s = rnd(.3, 1) * v; w.F.puff(m, x, y, Math.cos(a) * s, Math.sin(a) * s, r * .35, r * rnd(.8, 1.2), rnd(.3, .6), { a: .6, ...o }); } };
/** Капли. @param {World} w @param {number} x @param {number} y @param {number} n @param {Tone} T @param {number} v @param {any} [o] */
export const drops = (w, x, y, n, T, v, o) => { for (let i = Math.round(n * Math.min(1.5, w.f)); i--;) { const a = rnd(-Math.PI, 0), s = rnd(.25, 1) * v; w.F.dot('d', x, y, Math.cos(a) * s, Math.sin(a) * s, { c: [T.lite, T.mid], r: rnd(1.2, 3.4) * w.k, life: rnd(.35, .7), fall: 620, ...o }); } };
/** Ровно один раз. @returns {(ok: boolean, f: () => void) => void} */
export const once = () => { let was = false; return (ok, f) => { if (ok && !was) { was = true; f(); } }; };
/** Место плитки как прямоугольник вокруг нуля. @param {G} g @param {Tile} p @param {number} [d] */
export const slab = (g, p, d = 0) => { g.beginPath(); g.roundRect(-p.w / 2 - d, -p.h / 2 - d, p.w + d * 2, p.h + d * 2, 9 + d * .5); };
/** Снимок, перекрашенный цветом: форма и слова те же, вещество другое. @param {HTMLCanvasElement | undefined} pic @param {string} c @param {number} a @param {boolean} [grey] */
export function dyed(pic, c, a, grey = false) {
  const n = document.createElement('canvas'); if (!pic) return n; n.width = pic.width; n.height = pic.height; const g = /** @type {G} */ (n.getContext('2d'));
  g.drawImage(pic, 0, 0); g.globalCompositeOperation = 'source-atop'; if (grey) { g.fillStyle = 'rgba(128, 128, 128, 1)'; g.globalCompositeOperation = 'saturation'; g.fillRect(0, 0, n.width, n.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(pic, 0, 0); g.globalCompositeOperation = 'source-atop'; }
  g.fillStyle = c; g.globalAlpha = a; g.fillRect(0, 0, n.width, n.height); return n;
}
/** Любая картинка на месте плитки. @param {G} g @param {CanvasImageSource | undefined} pic @param {Tile} p @param {{x?: number, y?: number, r?: number, sx?: number, sy?: number}} q @param {number} [a] */
export const lay = (g, pic, p, { x = 0, y = 0, r = 0, sx = 1, sy = 1 }, a = 1) => { if (pic && a > 0) at(g, p.x + x, p.y + y, r * Math.PI / 180, sx, sy, () => { g.globalAlpha *= a; g.drawImage(pic, -p.w / 2, -p.h / 2, p.w, p.h); }); };
/** Снимок столбиками: f(доля слева) → [сдвиг вниз, свет −1…1]. Ткань, струна, волна. Середина в p. @param {G} g @param {CanvasImageSource | undefined} pic @param {Tile} p @param {(u: number) => [number, number, number?]} f @param {number} [N] */
export function wave(g, pic, p, f, N = Math.round(p.w / 4)) {
  if (!pic) return; const c = /** @type {HTMLCanvasElement} */ (pic), sw = c.width / N, W = p.w / N;
  for (let i = 0; i < N; i++) { const [y, lit, sy = 1] = f((i + .5) / N), x = p.l + i * W, h = p.h * sy, t = p.y - h / 2 + y; g.drawImage(c, i * sw, 0, sw, c.height, x, t, W + .8, h); if (Math.abs(lit) > .02) { g.fillStyle = lit > 0 ? `rgba(255, 246, 226, ${Math.min(.4, lit).toFixed(3)})` : `rgba(8, 6, 14, ${Math.min(.6, -lit).toFixed(3)})`; g.fillRect(x, t + 2, W + .8, h - 4); } }
}
/** Свободная сторона плитки: куда хватает места, 1 вправо или −1 влево. @param {World} w @param {Tile} [p] */
export const side = (w, p = w.me) => (w.view.l + w.view.w - (p.l + p.w) >= p.l - w.view.l ? 1 : -1);
/** Сила затухающей дрожи. @param {number} t @param {number} T @param {number} [tau] @param {number} [per] */
export const jolt = (t, T, tau = 90, per = 24) => (t < T ? 0 : Math.sin((t - T) / per) * Math.exp(-(t - T) / tau));
/** Вылезло чуть дальше и село. @param {number} q */
export const spring = (q) => (q <= 0 ? 0 : q >= 1 ? 1 : 1 - Math.exp(-5.2 * q) * Math.cos(q * 9));
/** Вещи всегда одной сцены: снимок плитки взят и на время сцены её нет на листе. @param {World} w */
export const own = (w) => { const tw = twin(w, w.me); return tw; };
/** Глянцевая бусина вещества. @param {G} g @param {number} x @param {number} y @param {number} r @param {Tone} T */
export function bead(g, x, y, r, T) {
  if (r < .4) return; const l = g.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); l.addColorStop(0, T.lite); l.addColorStop(.45, T.mid); l.addColorStop(1, T.deep);
  g.beginPath(); g.arc(x, y, r, 0, TAU); ink(g, /** @type {any} */ (l), Math.min(1.6, r * .2), T.deep);
}
/** Порыв ветра: светлые нити, дуют вдоль a. @param {World} w @param {number} x @param {number} y @param {number} a @param {number} L @param {number} wide @param {number} q 0…1 @param {string} rgb @param {number} [n] */
export function gust(w, x, y, a, L, wide, q, rgb, n = 7) {
  if (q <= 0 || q >= 1) return; const g = w.hi, al = Math.sin(q * Math.PI);
  at(g, x, y, a, 1, 1, () => { g.lineCap = 'round'; for (let i = 0; i < n; i++) { const z = (i / (n - 1) - .5) * wide, u = clamp(q * 1.5 - (i % 3) * .16), x1 = L * u, x0 = Math.max(0, x1 - L * .42); if (x1 - x0 < 2) continue; g.strokeStyle = `rgba(${rgb}, ${(.5 * al * (i % 2 ? 1 : .6)).toFixed(3)})`; g.lineWidth = (i % 3 ? 1.2 : 2.2) * w.k; g.beginPath(); for (let j = 0; j <= 12; j++) { const X = mix(x0, x1, j / 12); g.lineTo(X, z + Math.sin(X / 26 + i * 2) * 4 * w.k); } g.stroke(); } });
}
/** Горка и отклик: 0…1…0 с плоской вершиной. @param {number} t @param {number} a @param {number} b @param {number} c @param {number} d */
export const hold = (t, a, b, c, d) => { const u = part(t, a, b), v = part(t, c, d); return (1 - (1 - u) ** 2) * (1 - v * v); };
