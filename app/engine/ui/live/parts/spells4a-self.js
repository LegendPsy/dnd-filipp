// ЗАКЛИНАНИЯ 4 КРУГА, ПЕРВАЯ ПОЛОВИНА: что герой делает с собой, и погоня. Общий список части в spells4a.js.
//
// СЦЕНАРИИ
//  каменная кожа — на плитку сыплется алмазная пыль; где легла, вырастает камень, кусок к куску; камень тяжёлый, плитка бухнулась, лист
//    вздрогнул. Сбоку прилетел молот и раскололся о неё, она не шелохнулась. Камни снялись и ушли в знак.
//  высшая невидимость — светлая черта проехала по плитке и стёрла её из воздуха; трое соседей по очереди получают затрещину от
//    пустого места (видно только, как дрогнул воздух), озираются. Черта проехала обратно, плитка на месте.
//  страж природы, зверь — плитка обросла медвежьей шерстью, вылезли уши, морда и лапы; рявкнула, прыгнула, полоснула соседнюю.
//  страж природы, дерево — из-под плитки полезли корни и подняли её; над ней раскрылась крона, корни доползли до соседних плиток и
//    вцепились им в края. Всё втянулось.
//  поиск существа — кто-то удирает под плитками, те подскакивают; по щелям за ним катится красный клубок и оставляет нить; дальняя плитка
//    приподнялась, из-под неё выглянул беглец, моргнул; нить натянулась.

import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { tug } from '../holds/world.js';
import { coat, foe } from '../holds/first.js';
import { card } from '../ways.js';
import { often, timed, times } from './circle1-draw.js';
import { pop, shag } from './druid-draw.js';
import { ribbon } from './sorcerer-draw.js';
import { on } from './spells4a-kit.js';
import { lift, pose, rest, ride } from './spells2b-self.js';
import { at, bow, clew, hash, ink, line, lurker, paw, poly, run, TAU } from './spells4a-draw.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('../holds/world.js').Scene} Scene */
/** @typedef {import('./spells4a-draw.js').P} P */

/** Боевой молот: рукоять вниз от нуля, боёк в нуле. gap — боёк разошёлся на куски. @param {CanvasRenderingContext2D} g @param {number} s @param {number} gap */
function hammer(g, s, gap) {
  line(g, [[0, 0], [0, s * 2.1]], [[s * .3, '#24150b'], [s * .2, '#8a5a30'], [s * .06, '#d9a868']]);
  for (const [i, d] of /** @type {[number, P[]][]} */ ([[0, [[-.95, -.42], [-.3, -.46], [-.18, -.1], [-.36, .42], [-.95, .4]]], [1, [[-.3, -.46], [.42, -.46], [.26, -.02], [.34, .44], [-.36, .42], [-.18, -.1]]], [2, [[.42, -.46], [1, -.38], [1, .38], [.34, .44], [.26, -.02]]]])) { const a = [-2.6, -1.4, -.4][i], T = gap; at(g, Math.cos(a) * T * s * 2.4, Math.sin(a) * T * s * 1.8 + T * T * s * 4, T * (i - 1) * 5 + T * 2, 1, 1, () => { poly(g, d.map(([x, y]) => /** @type {P} */ ([x * s, y * s])), true); const l = g.createLinearGradient(0, -s * .5, 0, s * .5); l.addColorStop(0, '#f0f4fc'); l.addColorStop(.4, '#a4aec4'); l.addColorStop(1, '#4a5268'); ink(g, l, 1.9, '#171a24'); }); }
}
/** @type {Scene} */
export const stoneskin = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, FALL = [20, 360], THUD = 560, SWING = [640, 830], HIT = 830, ms = 1240, OFF = ms + 330, side = me.x > v.x ? -1 : 1, st = 17 * k, W = me.w / 2 + 3, H = me.h / 2 + 3;
  // куски камня: сетка со сбитыми углами, соседние делят один угол
  const nx = Math.max(3, Math.round(W * 2 / st)), ny = Math.max(2, Math.round(H * 2 / (st * .9))), node = (/** @type {number} */ i, /** @type {number} */ j) => /** @type {P} */ ([mix(-W, W, i / nx) + (i % nx ? (hash(i * 7 + j * 31) - .5) * st * .62 : 0) + (j % 2 && i % nx ? st * .28 : 0), mix(-H, H, j / ny) + (j % ny ? (hash(i * 13 + j * 17) - .5) * st * .5 : 0)]);
  const rocks = Array.from({ length: nx * ny }, (_, n) => { const i = n % nx, j = Math.floor(n / nx), p = [node(i, j), node(i + 1, j), node(i + 1, j + 1), node(i, j + 1)], x = p.reduce((m, q) => m + q[0], 0) / 4, y = p.reduce((m, q) => m + q[1], 0) / 4; return { p: p.map(([a, b]) => /** @type {P} */ ([(a - x) * .97, (b - y) * .96])), x, y, id: n, at: 150 + (Math.abs(x) / W * .6 + (y + H) / (2 * H) * .5) * 300 + hash(n) * 60, c: hash(n + 90) }; });
  let thud = false, hit = false;
  return { ms, begin() { ride(w, me.el, 60, THUD + 40, (t) => { const q = part(t, 420, THUD); return { transform: `translate(${(Math.sin(t / 11) * 1.1 * part(t, 160, 300) * (1 - q)).toFixed(1)}px, ${(-Math.sin(Math.min(1, q * 1.25) * Math.PI) * 13 * k).toFixed(1)}px)` }; }, 26); }, step(t, o) {
    const q0 = part(t, 420, THUD), dy = t < THUD ? -Math.sin(Math.min(1, q0 * 1.25) * Math.PI) * 13 * k : Math.sin(part(t, THUD, THUD + 150) * Math.PI) * 5 * k, dx = t < THUD ? Math.sin(t / 11) * 1.1 * part(t, 160, 300) * (1 - q0) : 0, jolt = Math.sin(part(t, HIT, HIT + 70) * Math.PI) * side * -1.6;
    // пыль: мелкие гранёные искры, падают из-за верхнего края
    if (t < FALL[1]) for (let i = times(3.2); i--;) { const x = me.x + rnd(-.52, .52) * me.w, T = rnd(.22, .3), y0 = Math.max(v.t - 10, me.t - 150 * k); F.shard(x, y0, rnd(-10, 10), (me.t + rnd(0, me.h * .5) - y0) / T, rnd(1.6, 3.4) * k, ['#ffffff', '#bfe2ff', '#6f8fb8'], { life: T, fall: 0 }); }
    for (const r of rocks) {
      const q = clamp(pop(part(t, r.at, r.at + 130))); if (q <= .02) continue; const e = o < 0 ? 0 : inn(part(o, hash(r.id + 4) * 130, 200 + hash(r.id + 4) * 130), 1.9), arc = Math.sin(e * Math.PI) * 26 * k; if (e >= .99) continue;
      at(g, mix(me.x + r.x + dx + jolt, w.c.x, e), mix(me.y + r.y + dy, w.c.y, e) - arc, e * (r.c - .5) * 9, q * (1 - .8 * e), q * (1 - .8 * e), () => { poly(g, r.p, true); const l = g.createLinearGradient(-st * .5, -st * .5, st * .5, st * .6), a = Math.round(mix(0, 26, r.c)); l.addColorStop(0, `rgb(${206 + a}, ${206 + a}, ${212 + a})`); l.addColorStop(.5, `rgb(${142 + a}, ${142 + a}, ${152 + a})`); l.addColorStop(1, `rgb(${82 + a}, ${80 + a}, ${94 + a})`); ink(g, l, 1.7, '#26242e'); line(g, [r.p[3], r.p[0], r.p[1]].map(([x, y]) => /** @type {P} */ ([x * .8, y * .8])), [[1.2, 'rgba(255, 255, 255, .7)']]); if (r.c > .55) line(g, [[-st * .1, -st * .3], [st * .06, 0], [-st * .04, st * .28]], [[1, 'rgba(38, 36, 46, .6)']]); });
    }
    if (!thud && t >= THUD) { thud = true; press(S, me.el, 1.4); shove(S, me, { push: 14, far: 190, list: rest(w) }); for (let i = 0; i < 26; i++) F.puff('dust', me.x + rnd(-.55, .55) * me.w, me.t + me.h, rnd(-230, 230), rnd(-60, 0), 5 * k, rnd(12, 22) * k, rnd(.3, .5), { a: .8 }); }
    // молот: замах из-за края, удар, раскололся
    const s = 25 * k, sw = part(t, SWING[0], SWING[1]), away = part(t, HIT, HIT + 420); if (sw > 0 && away < 1) {
      const a = -side * mix(-1.5, .35, inn(sw, 2.2)) * 1, R = 116 * k, hx = me.x + side * (me.w * .5 + s * .9), hy = me.y, X = hx + side * Math.sin(mix(1.35, 0, inn(sw, 2.2))) * R * .8, Y = hy - Math.cos(mix(1.35, 0, inn(sw, 2.2))) * R * .55 + R * .55 - (1 - inn(sw, 2.2)) * R; const T = away * .42; at(g, X + side * 190 * k * T * (away > 0 ? 1 : 0), Y - (away > 0 ? 90 * T - 520 * T * T : 0) * k, a + side * away * 2.4, 1, 1, () => { g.globalAlpha = Math.min(1, sw * 6) * (1 - inn(away, 3)); hammer(g, s, away > 0 ? away : 0); });
    }
    if (!hit && t >= HIT) { hit = true; for (const el of rest(w)) { const p = S.at(el); if (Math.hypot(p.x - me.x, p.y - me.y) < 200 * k) tug(S, el, Math.sign(p.x - me.x || 1) * 4, 0, 240, 0); } const X = me.x + side * (me.w * .5 + 3); for (let i = 0; i < 26; i++) F.spark(X, me.y + rnd(-10, 10), side * rnd(20, 330), rnd(-250, 160), 'steel', { life: rnd(.2, .5) }); for (let i = 0; i < 9; i++) F.shard(X, me.y, side * rnd(60, 260), rnd(-240, 40), rnd(3, 7) * k, ['#f0f4fc', '#8a94ac', '#171a24'], { life: .6, fall: 760 }); }
  } };
});

/** @type {Scene} */
export const unseen = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, WIPE = [30, 340], SLAP = [440, 640, 840], ms = 1110, SHOW = [ms, ms + 320], ps = w.list.filter((p) => p.el !== me.el && card(p)).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)).slice(0, 5).filter((_, i, l) => l.length < 4 || i % 2 === 0).slice(0, 3), way = [me, ...ps, me];
  /** @type {ReturnType<typeof lift> | null} */
  let up = null, done = false, n = 0;
  /** Черта: где край видимого, доля ширины. @param {number} t */
  const cut = (t) => (t < SHOW[0] ? both(part(t, WIPE[0], WIPE[1])) : 1 - both(part(t, SHOW[0], SHOW[1])));
  return { ms, begin() { up = lift(w, me); }, step(t) {
    if (t >= SHOW[1]) { if (!done) { done = true; up?.home(); press(S, me.el, .3); } return; }
    const q = cut(t), x = mix(me.l - 6, me.l + me.w + 6, q), busy = q > 0 && q < 1; if (up?.l[0]) { up.l[0].style.clipPath = `inset(-6px -6px -6px ${Math.max(-6, x - me.l).toFixed(1)}px)`; up.put(pose(0, -3 * k * Math.sin(q * Math.PI), 0, 1)); }
    if (busy) { // черта, за которой плитки нет: воздух сгибается и расходится радугой
      const sway = (/** @type {number} */ d) => run(14, (u) => /** @type {P} */ ([x + d + Math.sin(u * 7 + t / 34) * 2.6 * k, mix(me.t - 12 * k, me.t + me.h + 12 * k, u)])); for (const [d, lw, c] of /** @type {[number, number, string][]} */ ([[-5, 7, 'rgba(120, 220, 255, .28)'], [4, 5, 'rgba(255, 170, 226, .3)'], [-1.6, 2.4, 'rgba(170, 240, 255, .85)'], [1.2, 1.8, 'rgba(255, 214, 240, .85)'], [0, 1.4, '#ffffff']])) line(g, sway(d * k), [[lw * k, c]]); if (often(1.2)) F.spark(x, me.y + rnd(-.6, .6) * me.h, rnd(-60, 10), rnd(-40, 40), 'ice', { life: .35, fall: 0 });
    }
    // невидимка бегает: только дрожь воздуха и пыль из-под ног
    const leg = SLAP.findIndex((T) => t < T), i = leg < 0 ? SLAP.length : leg, T0 = i ? SLAP[i - 1] + 40 : WIPE[1], T1 = i < SLAP.length ? SLAP[i] - 20 : ms, m = both(part(t, T0, T1)), A = way[Math.min(i, way.length - 1)], B = way[Math.min(i + 1, way.length - 1)], dir = Math.sign(B.x - A.x) || 1, X = mix(A.x, B.x - (i < ps.length ? dir * B.w * .4 : 0), m), Y = mix(A.y, B.y, m) - Math.sin(m * Math.PI) * 20 * k;
    if (t > WIPE[1] && t < ms) { for (let j = 0; j < 3; j++) { const a = (1 - j * .28) * .5 * Math.sin(m * Math.PI); if (a > .03) coat(g, () => { g.beginPath(); g.ellipse(X - dir * j * 11 * k, Y, 9 * k, 24 * k, 0, dir > 0 ? -1.3 : Math.PI - 1.3, dir > 0 ? 1.3 : Math.PI + 1.3); }, [[3.4 * k, `rgba(150, 214, 255, ${(a * .5).toFixed(2)})`], [1.3 * k, `rgba(255, 255, 255, ${a.toFixed(2)})`]]); } if (m > 0 && m < 1 && often(.5)) F.puff('dust', X, Math.min(Y + 26 * k, v.t + v.h), -dir * 30, -10, 3 * k, 8 * k, .3, { a: .55 }); }
    if (n < ps.length && t >= SLAP[n]) { // шлёп: плитка дёрнулась, потом завертела головой
      const p = ps[n], prev = way[n], d = Math.sign(p.x - prev.x) || 1, T = SLAP[n]; n++; ride(w, p.el, T, T + 460, (z) => { const h = out(part(z, T, T + 50), 2) * (1 - both(part(z, T + 60, T + 200))), look = Math.sin(part(z, T + 200, T + 450) * TAU); return { transform: `perspective(380px) translate(${(d * 20 * h).toFixed(1)}px, ${(-5 * h).toFixed(1)}px) rotate(${(d * 11 * h).toFixed(2)}deg) rotateY(${(look * 26).toFixed(1)}deg)` }; }, 30);
      const hx = p.x - d * p.w * .42; for (let j = 0; j < 12; j++) F.spark(hx, p.y + rnd(-8, 8), d * rnd(20, 220), rnd(-190, 110), 'paper', { life: rnd(.18, .36) }); for (let j = 0; j < 4; j++) F.puff('dust', hx, p.y, d * rnd(20, 90), rnd(-60, 30), 4 * k, 12 * k, .3, { a: .7 });
    }
    for (const [j, T] of SLAP.entries()) { const a = part(t, T, T + 230), p = ps[j]; if (!p || a <= 0 || a >= 1) continue; const d = Math.sign(p.x - way[j].x) || 1, hx = p.x - d * p.w * .42; for (let u = -2; u <= 2; u++) { const b = (d > 0 ? Math.PI : 0) + u * .42, r0 = (11 + 20 * out(a)) * k, r1 = r0 + 13 * k * (1 - a); line(g, [[hx + Math.cos(b) * r0, p.y + Math.sin(b) * r0], [hx + Math.cos(b) * r1, p.y + Math.sin(b) * r1]], [[4.4 * k * (1 - a), 'rgba(40, 60, 90, .7)'], [2.4 * k * (1 - a), '#ffffff']]); } }
  } };
});

const BEAR = { hi: '#f0b878', mid: '#9c5a2c', low: '#5a2f18', edge: '#22100a' }, LEAF = ['#cdea7c', '#6fb244', '#3a7a34', '#17351a'];
/** Крона: куча листьев, раскрывается от середины. @param {CanvasRenderingContext2D} g @param {number} R @param {number} q @param {number} t */
function canopy(g, R, q, t) {
  const n = 30; for (const [z, dy, c] of /** @type {[number, number, string][]} */ ([[1, 7, LEAF[3]], [1, 0, LEAF[2]], [.76, -4, LEAF[1]], [.42, -9, LEAF[0]]])) { g.beginPath(); for (let i = 0; i < n; i++) { const a = Math.PI * (1 + i / (n - 1)), b = a + Math.PI / (n - 1), r = R * z * q * (1 + .08 * Math.sin(i * 2.4)), r2 = R * z * q * (1.13 + .05 * Math.sin(t / 170 + i * 1.3)), X = Math.cos(a) * r, Y = Math.sin(a) * r * .62 + dy; if (!i) g.moveTo(X, Y); g.quadraticCurveTo(Math.cos((a + b) / 2) * r2 * 1.06, Math.sin((a + b) / 2) * r2 * .7 + dy, Math.cos(b) * r, Math.sin(b) * r * .62 + dy); } for (let i = 0; i < 9; i++) { const x = mix(R * z * q, -R * z * q, (i + .5) / 9); g.quadraticCurveTo(x + R * .06, dy + R * .17 * q * z, x - R * z * q / 9, dy + Math.sin(i * 3) * 3); } g.closePath(); ink(g, c, z === 1 && dy ? 0 : 1.3, LEAF[3]); }
  for (let i = 0; i < 24; i++) { const a = Math.PI * (1 + hash(i)), r = R * q * Math.sqrt(hash(i + 40)) * .92, x = Math.cos(a) * r, y = Math.sin(a) * r * .6 + 2; at(g, x, y, hash(i + 9) * 6 + Math.sin(t / 150 + i) * .2, q, q, () => { g.beginPath(); g.moveTo(-R * .06, 0); g.quadraticCurveTo(0, -R * .05, R * .08, 0); g.quadraticCurveTo(0, R * .05, -R * .06, 0); ink(g, LEAF[i % 3], .9, LEAF[3]); }); }
}
/** Зверь или дерево, что выбрали, накладывая. @type {Scene} */
export const guardian = timed((w) => (w.opts?.way === 'tree' ? tree(w) : beast(w)));
/** @param {World} w @returns {import('../holds/world.js').Play} */
function beast(w) {
  const { S, F, lo, hi: g, me, k } = w, p = foe(w, 125), GROW = [30, 330], ROAR = [380, 660], LEAP = [690, 850], CUT = 850, HOME = [930, 1120], ms = 1180, OFF = ms + 270, d = Math.hypot(p.x - me.x, p.y - me.y) || 1, ux = (p.x - me.x) / d, uy = (p.y - me.y) / d, go = p.el === me.el ? 0 : d * .56, side = Math.sign(ux) || 1;
  const W = me.w / 2, H = me.h / 2, fur = run(45, (u) => { const a = -Math.PI / 2 + u * TAU * 45 / 46, c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** .45 * (W + 1), Math.sign(s) * Math.abs(s) ** .6 * (H + 1)]; });
  /** @type {ReturnType<typeof lift> | null} */
  let up = null, done = false, roared = false, cut = false;
  return { ms, begin() { up = lift(w, me); }, step(t) {
    if (t >= OFF) { if (!done) { done = true; up?.home(); tug(S, me.el, 0, 2, 170); } return; }
    const q = clamp(pop(part(t, GROW[0], GROW[1]))) * (1 - inn(part(t, ms, OFF - 10), 1.5)), roar = Math.sin(part(t, ROAR[0], ROAR[1]) * Math.PI), jump = inn(part(t, LEAP[0], LEAP[1]), 1.7), back = both(part(t, HOME[0], HOME[1])), m = jump * (1 - back), air = Math.sin(part(t, LEAP[0], LEAP[1]) * Math.PI) + Math.sin(part(t, HOME[0], HOME[1]) * Math.PI) * .6, b = { x: ux * go * m, y: uy * go * m - air * 26 * k - roar * 5 * k, r: side * (air * 9 - roar * 5) + Math.sin(t / 8) * roar * 1.3, sx: 1 + .05 * q + .05 * roar, sy: 1 + .05 * q + .04 * roar };
    up?.put(pose(b.x, b.y, b.r, b.sx, b.sy));
    on(lo, me, b, () => { if (q <= .02) return; const L = 15 * k * q; shag(lo, fur, L * 1.25, t); ink(lo, BEAR.low, 1.6, BEAR.edge); shag(lo, fur, L * .8, t + 400); const l = lo.createLinearGradient(0, -H - L, 0, H + L); l.addColorStop(0, BEAR.hi); l.addColorStop(.5, BEAR.mid); l.addColorStop(1, BEAR.low); ink(lo, l, 1.2, BEAR.edge); for (const e of [-1, 1]) { lo.beginPath(); lo.arc(e * W * .46, -H - 8 * k * q, 10 * k * q, 0, TAU); ink(lo, BEAR.mid, 1.8, BEAR.edge); lo.beginPath(); lo.arc(e * W * .46, -H - 7 * k * q, 5 * k * q, 0, TAU); lo.fillStyle = '#e0a184'; lo.fill(); } });
    on(g, me, b, () => { if (q <= .02) return;
      // морда на верхнем крае: лоб, глаза, нос и пасть
      at(g, 0, -H - 6 * k * q, 0, q, q, () => { const r = 19 * k; shag(g, run(17, (u) => { const a = -Math.PI / 2 + u * TAU * 17 / 18; return [Math.cos(a) * r * 1.2, Math.sin(a) * r * .86]; }), 4.4 * k, t); const l = g.createLinearGradient(0, -r, 0, r); l.addColorStop(0, BEAR.hi); l.addColorStop(1, BEAR.mid); ink(g, l, 1.7, BEAR.edge);
        const J = roar * 11 * k; g.beginPath(); g.ellipse(0, 7 * k + J * .5, 9.5 * k, 6.5 * k + J * .7, 0, 0, TAU); ink(g, '#f3d6ae', 1.4, BEAR.edge); if (roar > .08) { g.beginPath(); g.ellipse(0, 10 * k + J * .55, 6.8 * k, 1 + J * .62, 0, 0, TAU); ink(g, '#5c1420', 1.2, BEAR.edge); for (const e of [-1, 1]) { g.beginPath(); g.moveTo(e * 5.6 * k, 10 * k); g.lineTo(e * 4 * k, 10 * k + J * .55); g.lineTo(e * 2.4 * k, 10 * k); g.closePath(); g.fillStyle = '#fff6dc'; g.fill(); } }
        g.beginPath(); g.ellipse(0, 3.4 * k, 4.4 * k, 3 * k, 0, 0, TAU); g.fillStyle = BEAR.edge; g.fill(); for (const e of [-1, 1]) { g.beginPath(); g.arc(e * 9.4 * k, -4 * k, 3.5 * k, 0, TAU); ink(g, '#d8ff9a', 1.3, BEAR.edge); g.beginPath(); g.arc(e * 9 * k, -3.6 * k, 1.5 * k, 0, TAU); g.fillStyle = BEAR.edge; g.fill(); line(g, [[e * 5 * k, -6.4 * k], [e * 13.6 * k, -10.4 * k]], [[3 * k, BEAR.edge]]); } });
      for (const e of [-1, 1]) { const reach = e === side ? Math.sin(part(t, LEAP[0], CUT + 70) * Math.PI) : 0; paw(g, e * W * .84 + e * reach * 13 * k, H * .55 - reach * 22 * k, 12.5 * k * q, 1, BEAR); } });
    if (!roared && t >= ROAR[0] + 30) { roared = true; for (const el of rest(w)) { const n = S.at(el), dx = n.x - me.x, dy = n.y - me.y, D = Math.hypot(dx, dy) || 1, z = 11 * Math.exp(-D / 190); if (z > 1) S.move(el, Array.from({ length: 9 }, (_, i) => ({ transform: i && i < 8 ? `translate(${(dx / D * z * (i % 2 ? 1 : .35)).toFixed(1)}px, ${(dy / D * z * (i % 2 ? 1 : .35)).toFixed(1)}px)` : 'none' })), { duration: 300, delay: D / 3 }); } }
    for (let j = 0; j < 3; j++) { const u = part(t, ROAR[0] + j * 55, ROAR[0] + 260 + j * 55); if (u <= 0 || u >= 1) continue; const r = (24 + 120 * u) * k; for (const e of [-1, 1]) coat(g, () => { g.beginPath(); g.arc(me.x, me.t - 4, r, e > 0 ? -.75 : Math.PI + .05, e > 0 ? -.05 : Math.PI + .75); }, [[4 * k * (1 - u), 'rgba(70, 40, 16, .5)'], [2 * k * (1 - u), 'rgba(255, 238, 206, .95)']]); }
    if (!cut && t >= CUT) { cut = true; if (go) { tug(S, p.el, ux * 16, uy * 12, 360, side * 6); for (let i = 0; i < 24; i++) F.spark(p.x + rnd(-24, 24), p.y + rnd(-14, 14), ux * rnd(40, 300) + rnd(-80, 80), uy * rnd(40, 300) + rnd(-120, 60), 'steel', { life: rnd(.2, .45) }); } }
    const s1 = part(t, CUT - 10, CUT + 60), s0 = 1 - part(t, CUT + 180, CUT + 420); if (go && s1 > 0 && s0 > 0) for (let i = -1; i <= 1; i++) { const pts = run(9, (u) => [p.x + i * 16 * k + side * mix(-18, 18, u) * k + Math.sin(u * Math.PI) * side * 5 * k, p.y + mix(-p.h * .56, p.h * .56, u) + i * 2], 0, s1); if (pts.length < 3) continue; ribbon(g, pts, (u) => 3.6 * k * Math.sin(Math.min(1, u + .06) * Math.PI) ** .6 * s0); ink(g, '#fff3dc', 1.6 * s0, '#5a1f12'); }
    if (t < GROW[1] && often(.9)) { const u = fur[Math.floor(rnd(0, fur.length))]; F.dot('d', me.x + u[0], me.y + u[1], u[0] * .8, u[1] * 1.5 - 30, { c: [BEAR.hi, BEAR.low], r: rnd(1, 2.4) * k, fall: 300, life: .4 }); }
  } };
}
/** @param {World} w @returns {import('../holds/world.js').Play} */
function tree(w) {
  const { S, F, lo, hi: g, me, view: v, k } = w, room = me.t - v.t, UP = Math.min(44 * k, Math.max(10, room * .4)), RISE = [40, 420], OPEN = [330, 660], GRIP = [430, 760], SQ = 800, ms = 1200, OFF = ms + 330, R = 116 * k, bark = ['#241309', '#7a4a26', '#c28a50'], ps = w.list.filter((p) => p.el !== me.el && card(p) && p.y > me.t - 8 && Math.hypot(p.x - me.x, p.y - me.y) < 215 * k).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)).slice(0, 4);
  const roots = [-.42, -.26, -.09, .1, .27, .43].map((u, i) => ({ u, i, fx: me.x + u * me.w * 1.7 + (hash(i) - .5) * 16 * k, fy: me.t + me.h + mix(7, 17, hash(i + 5)) * k })), arms = ps.map((p, i) => { const d = Math.sign(p.x - me.x) || (i % 2 ? 1 : -1), over = Math.abs(p.x - me.x) < p.w * .5, side = over ? d * (i % 2 ? -1 : 1) : d; return { p, i, side, a: /** @type {P} */ ([me.x + side * me.w * .42, me.t + me.h * .6]), m: /** @type {P} */ ([over ? me.x + side * me.w * .72 : mix(me.x, p.x, .55), Math.max(me.t + me.h + 14 * k, p.t + p.h + 12 * k)]), b: /** @type {P} */ ([p.x + (over ? side * p.w * .5 : -side * p.w * .2), p.t + p.h + 4]) }; });
  /** @type {ReturnType<typeof lift> | null} */
  let up = null, done = false, sq = false;
  const root = (/** @type {CanvasRenderingContext2D} */ c, /** @type {P[]} */ pts, /** @type {number} */ r) => { if (pts.length < 3) return; ribbon(c, pts, (q) => mix(r, r * .34, q)); ink(c, bark[1], 1.8, bark[0]); ribbon(c, pts.map(([x, y]) => [x - r * .2, y - r * .25]), (q) => mix(r * .28, .4, q)); c.fillStyle = bark[2]; c.fill(); };
  return { ms, begin() { up = lift(w, me); }, step(t) {
    if (t >= OFF) { if (!done) { done = true; up?.home(); press(S, me.el, .6); } return; }
    const shut = both(part(t, ms, OFF - 20)), q = out(part(t, RISE[0], RISE[1]), 1.7) * (1 - shut), open = clamp(pop(part(t, OPEN[0], OPEN[1]))) * (1 - inn(part(t, ms - 30, ms + 200), 1.4)), H = UP * q, sway = Math.sin(t / 210) * 1.6 * q;
    up?.put(pose(0, -H, sway, 1)); if (t < RISE[1] && often(1.4)) F.dot('d', me.x + rnd(-.6, .6) * me.w, me.t + me.h + 6, rnd(-120, 120), rnd(-180, -30), { c: ['#b08a58', '#54371f'], r: rnd(1.4, 3.2) * k, fall: 560, life: .5 });
    if (H > 1) for (const r of roots) { const x = me.x + r.u * me.w * .9, y = me.t + me.h - H - 6; root(lo, run(10, (u) => bow([x, y], [mix(x, r.fx, .2), mix(y, r.fy, .8)], [mix(x, r.fx, q), mix(y, r.fy, q)], u)), 6.4 * k * Math.min(1, q * 1.3)); }
    // крона: выше плитки и шире неё, тень не кладёт
    if (open > .02) { root(lo, run(8, (u) => [me.x + Math.sin(u * 3) * 4 * k, me.t - H + 8 - u * Math.min(30 * k, room * .4) * open]), 9 * k * open); at(lo, me.x + sway * k, Math.max(v.t + R * .55 * open, me.t - H - 12 * k * open), sway * .02, 1, 1, () => canopy(lo, R, open, t)); if (t < ms && often(.4)) { const a = rnd(-1, 1); F.dot('d', me.x + a * R, me.t - H - rnd(0, 20) * k, rnd(-20, 20), rnd(4, 30), { c: [LEAF[0], LEAF[2]], r: rnd(1.6, 3) * k, fall: 60, drag: 1.4, life: .8 }); } }
    // корни-руки ползут к соседям и берут их за край
    for (const a of arms) { const z = both(part(t, GRIP[0] + a.i * 40, GRIP[1] + a.i * 40)) * (1 - both(part(t, ms, ms + 260))); if (z < .04) continue; const pts = run(16, (u) => { const [x, y] = bow([a.a[0], a.a[1] - H], a.m, a.b, u); return [x + Math.sin(u * 12 + a.i) * 2.4 * k, y + Math.cos(u * 9 + a.i) * 2 * k]; }, 0, z); root(g, pts, 5.6 * k); if (z > .97) for (const d of [-13, 0, 13]) root(g, run(5, (u) => [a.b[0] - a.side * 4 * k + d * k * (.5 + u * .5), a.b[1] + 1 - u * a.p.h * .62 + Math.sin(u * 3) * 2]), 3 * k); }
    if (!sq && t >= SQ + 40) { sq = true; for (const a of arms) ride(w, a.p.el, SQ + 40, ms + 260, (T) => { const u = Math.sin(part(T, SQ + 40, SQ + 200) * Math.PI), h = part(T, SQ + 40, SQ + 160) * (1 - both(part(T, ms, ms + 250))), j = Math.sin(T / 17 + a.i) * (T < ms ? 1.5 : 0) * h; return { transform: `translate(${j.toFixed(1)}px, ${(6 * k * h + 3 * u).toFixed(1)}px) rotate(${(a.side * -2.4 * h).toFixed(2)}deg) scale(${(1 - .02 * u).toFixed(3)}, ${(1 - .06 * u).toFixed(3)})` }; }, 34); shove(S, me, { push: 5, far: 110, list: rest(w, ...arms.map((a) => a.p)) }); }
  } };
}

/** @type {Scene} */
export const locate = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, far = w.list.filter((p) => p.el !== me.el && card(p) && p.t - v.t > 38 * k).sort((a, b) => Math.hypot(b.x - me.x, b.y - me.y) - Math.hypot(a.x - me.x, a.y - me.y)), q0 = far.find((p) => Math.hypot(p.x - me.x, p.y - me.y) < 420 * k) || me, cards = w.list.filter(card), RUN = [40, 560], ROLL = [260, 880], PEEK = 860, ms = 1260, R = 13.5 * k;
  // щели: под рядом нажатой вбок, вниз по столбцу, под рядом беглеца; из каждой щели видно только нить
  const under = (/** @type {Tile} */ p) => { const n = cards.filter((c) => c !== p && Math.abs(c.x - p.x) < p.w * .5 && c.t >= p.t + p.h - 2).sort((a, b) => a.t - b.t)[0]; return n && n.t - p.t - p.h < 40 ? (p.t + p.h + n.t) / 2 : p.t + p.h + 7; }, dir = Math.sign(q0.x - me.x) || (me.x < v.x ? 1 : -1), beside = cards.filter((c) => c !== me && Math.abs(c.y - me.y) < 12 && (c.x - me.x) * dir > 0).sort((a, b) => Math.abs(a.x - me.x) - Math.abs(b.x - me.x))[0], col = beside ? (dir > 0 ? (me.l + me.w + beside.l) / 2 : (beside.l + beside.w + me.l) / 2) : clamp(me.x + dir * (me.w * .5 + 12 * k), v.l + 8, v.l + v.w - 8), y1 = under(me), y2 = under(q0), path = /** @type {P[]} */ ([[me.x, y1], [col, y1], [col, y2], [q0.x + (col - q0.x > 0 ? 1 : -1) * q0.w * .16, y2]]), legs = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1])), all = legs.reduce((a, b) => a + b, 0) || 1;
  /** Точка пути на доле q. @param {number} q @returns {P} */
  const way = (q) => { let d = clamp(q) * all; for (let i = 0; i < legs.length; i++) { if (d <= legs[i] || i === legs.length - 1) { const u = legs[i] ? clamp(d / legs[i]) : 1; return [mix(path[i][0], path[i + 1][0], u), mix(path[i][1], path[i + 1][1], u)]; } d -= legs[i]; } return path[3]; };
  /** @type {ReturnType<typeof lift> | null} */
  let up = null, done = false; const s = 26 * k;
  return { ms, begin() {
    press(S, me.el, .4);
    // беглец несётся под плитками напрямик: каждая подскакивает, когда он под ней
    for (const p of cards) { if (p.el === me.el || p === q0) continue; let best = 1e9, bq = 0; for (let i = 0; i <= 24; i++) { const u = i / 24, x = mix(me.x, q0.x, u) + Math.sin(u * 9) * 46 * k, y = mix(me.y, q0.y, u), d = Math.hypot((p.x - x) / 1.6, p.y - y); if (d < best) { best = d; bq = u; } } if (best > 42 * k) continue; const T = mix(RUN[0], RUN[1], bq), a = dir * 5; ride(w, p.el, T, T + 250, (t) => { const u = part(t, T, T + 250), h = Math.sin(u * Math.PI); return { transform: `translateY(${(-13 * k * h).toFixed(1)}px) rotate(${(a * Math.cos(u * Math.PI) * h * 1.6).toFixed(2)}deg)` }; }, 16); }
  }, step(t, o) {
    if (t > RUN[0] && t < RUN[1] && often(.9)) { const u = part(t, RUN[0], RUN[1]), x = mix(me.x, q0.x, u) + Math.sin(u * 9) * 46 * k, y = mix(me.y, q0.y, u); F.puff('dust', x, y + 26 * k, rnd(-40, 40), rnd(-24, 0), 3 * k, 10 * k, .35, { a: .65 }); }
    const q = both(part(t, ROLL[0], ROLL[1])), back = o < 0 ? 0 : inn(part(o, 0, 420), 1.5);
    // дальняя плитка приподнялась, под ней тот, кого искали
    if (!up && t >= RUN[1] - 30 && q0 !== me) up = lift(w, q0); if (up && !done) { const jump = Math.sin(part(t, RUN[1] - 30, RUN[1] + 150) * Math.PI), peek = out(part(t, PEEK, PEEK + 150), 2) * (1 - inn(part(t, ms - 60, ms + 110), 1.6)); up.put(pose(Math.sin(t / 24) * 1.4 * part(t, RUN[1], RUN[1] + 60) * (1 - part(t, PEEK - 60, PEEK)), -10 * k * jump - 4 * k * peek, peek * dir * 3, 1)); if (peek > .02) at(w.lo, q0.x, q0.t + 4 * k - 15 * k * peek, 0, 1, 1, () => lurker(w.lo, s, peek, Math.sin(part(t, PEEK + 190, PEEK + 290) * Math.PI), Math.sin(t / 90))); if (t >= ms + 140) { done = true; up.home(); press(S, q0.el, .4); } }
    // нить: от клубка назад к нажатой; нашёл — натянулась, потом её сматывает знак
    if (q > 0 && back < 1) {
      const tense = part(t, ROLL[1], ROLL[1] + 120), n = 60, pts = run(n, (u) => { const [x, y] = way(u); return [mix(x + Math.sin(u * 40) * 3.4 * k * (1 - tense), w.c.x, inn(back) * (1 - u * .4) + back * u * .4), mix(y + Math.cos(u * 33) * 2.4 * k * (1 - tense), w.c.y, inn(back) * (1 - u * .4) + back * u * .4) + Math.sin(tense * Math.PI) * Math.sin(u * 30) * 3]; }, 0, q); line(g, pts, [[4.8 * k, '#4a0d18'], [2.8 * k, '#e2434a'], [1, '#ffb4a6']]);
      const [x, y] = way(q), hop = Math.sin(part(t, ROLL[1] - 10, ROLL[1] + 130) * Math.PI) * 11 * k; at(g, mix(x, w.c.x, back), mix(y, w.c.y, back) - hop, 0, (1 - .8 * back) * mix(1.15, .8, q), (1 - .8 * back) * mix(1.15, .8, q), () => clew(g, R, q * all / R * (path[3][0] > path[0][0] ? 1 : -1))); if (q < 1 && often(.5)) F.puff('dust', x, y + 4, rnd(-30, 30), rnd(-14, 0), 2.4 * k, 7 * k, .25, { a: .5 });
    }
  } };
});
