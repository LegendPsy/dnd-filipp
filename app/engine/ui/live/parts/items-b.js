// ВЕЩИ ПО РОДАМ, вторая часть: чем вещь помогает хозяину. Помощники: items-kit.js, вещество: items-tone.js.
// (Сценарии всех родов: в шапке items.js.)
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { foe } from '../holds/first.js';
import { tug } from '../holds/world.js';
import { above, at, bead, beats, blow, burst, dust, fade, go, gust, hash, hump, ink, jolt, lay, line, often, on, once, poly, run, side, slab, spring, TAU, thingOf, timed, times, twin, wash } from './items-kit.js';

/** @typedef {import('../ways.js').Way} Way */
/** @typedef {import('./items-kit.js').Tone} Tone */
/** @typedef {import('./items-kit.js').Tile} Tile */
/** @typedef {import('./items-kit.js').G} G */
/** @typedef {[number, number]} P */

// ── ВЕЩЬ ЗАЩИТИЛА ──

const ROCK = ['#d9d3dc', '#8f8996', '#4a4552'];
/** Тяжёлый осколок, остриём вправо. @param {G} g @param {number} s */
export function boulder(g, s) {
  const pts = /** @type {P[]} */ ([[s * 1.5, 0], [s * .5, -s * .62], [-s * .7, -s * .7], [-s * 1.25, -s * .1], [-s * .8, s * .62], [s * .3, s * .66]]);
  poly(g, pts, true); ink(g, wash(g, 0, -s * .7, 0, s * .7, ROCK), 2);
  poly(g, [[s * 1.5, 0], [s * .1, -s * .12], [-s * .7, -s * .7]]); g.strokeStyle = 'rgba(255, 255, 255, .5)'; g.lineWidth = 1.3; g.stroke();
  poly(g, [[s * .1, -s * .12], [-s * .2, s * .64]]); g.strokeStyle = 'rgba(20, 16, 26, .55)'; g.stroke();
}
/** @type {Way} */
export const intercept = timed((w) => {
  const { S, F, hi: g, me: p, k } = w, T = thingOf(w).tone, tw = twin(w, p), q = foe(w, 150), [ax, ay] = above(w, q.x, q.y, 90), a = Math.atan2(q.y - ay, q.x - ax), s = 17 * k, HIT = 430, HOME = [690, 960], hit = once();
  // место перехвата: между осколком и соседней плиткой
  const sx = (q.x - p.x) * .72 - Math.cos(a) * 20 * k, sy = (q.y - p.y) * .72 - Math.sin(a) * 20 * k, X = p.x + sx, Y = p.y + sy;
  return { ms: 1180, begin() { tw.take(); }, step(t) {
    const run0 = inn(part(t, 180, HIT - 30), 1.6), back = both(part(t, HOME[0], HOME[1])), z = run0 * (1 - back), kick = t > HIT ? 15 * k * Math.exp(-(t - HIT) / 120) * Math.cos((t - HIT) / 70) : 0, sq = t > HIT ? .2 * Math.exp(-(t - HIT) / 110) * Math.cos((t - HIT) / 60) : 0;
    const x = sx * z + Math.cos(a) * kick, y = sy * z + Math.sin(a) * kick - 16 * k * hump(t, HOME[0], HOME[1]);
    if (t < HIT) { const u = inn(part(t, 0, HIT), 1.25), ex = X - Math.cos(a) * p.h * .5, ey = Y - Math.sin(a) * p.h * .5, bx = mix(ax, ex, u), by = mix(ay, ey, u); line(g, [[bx - Math.cos(a) * 95 * k * u, by - Math.sin(a) * 95 * k * u], [bx, by]], [[s * .9, 'rgba(226, 220, 232, .16)'], [s * .35, 'rgba(246, 242, 250, .4)']]); at(g, bx, by, a, 1, 1, () => boulder(g, s)); }
    if (z > .05 && t < HIT) for (let i = times(1.2); i--;) F.puff('dust', p.x + x, p.y + y + p.h * .4, -sx * .4, rnd(-30, 0), 4 * k, rnd(10, 18) * k, .3, { a: .4 });
    if (tw.away) {
      const pose = { x, y, r: 5 * hump(t, 180, HIT) * Math.sign(sx || 1) + 4 * jolt(t, HIT, 130, 30), sx: 1 - sq, sy: 1 + sq * .6 }; tw.draw(g, pose);
      // там, куда пришёлся удар, вещество вещи светится и расходится кругом по плитке
      const f = part(t, HIT, HIT + 420); if (f > 0 && f < 1) on(g, p, pose, () => { slab(g, p, -1); g.clip(); g.strokeStyle = fade(T.lite, .9 * (1 - f)); g.lineWidth = 7 * k * (1 - f) + 1; g.beginPath(); g.ellipse(-Math.cos(a) * p.h * .4, -Math.sin(a) * p.h * .4, p.w * .7 * out(f), p.h * 1.1 * out(f), 0, 0, TAU); g.stroke(); });
      if (t >= HOME[1]) tw.put(.6);
    }
    hit(t >= HIT, () => {
      const cx = X - Math.cos(a) * p.h * .4, cy = Y - Math.sin(a) * p.h * .4;
      for (let i = 18; i--;) { const b = a + Math.PI + rnd(-1.2, 1.2), v = rnd(90, 340); F.shard(cx, cy, Math.cos(b) * v, Math.sin(b) * v, rnd(3, 8) * k, ROCK); }
      burst(w, cx, cy, 26, T.spark, 330); blow(w, cx, cy, 5, 'dust', 160, 26 * k); shove(S, { x: X, y: Y }, { push: 9, far: 190 * w.f, ms: 300, skip: (e) => e === p.el });
    });
  } };
}, [[0, .5], [200, .55], [330, .9], [440, .9], [500, .32], [690, .4], [960, .6], [1180, .6]]);
/** В окне «Меня ранили»: пластина вещества поднялась перед полосой хитов и приняла удар на себя. @param {import('./items-kit.js').Thing} thing @returns {import('./index.js').Guard} */
export const plateGuard = ({ tone: T }, stay = 520) => (S, { bar }) => {
  const UP = 420, n = Math.max(3, Math.round(bar.w / 46)), W = bar.w / n, k = clamp(S.w / 402, 1, 1.3), H = Math.max(30 * k, bar.h + 18 * k), cy = bar.t + bar.h / 2;
  return { ms: 760, end: stay + 310, step(g, t, hit) {
    const z = t - hit;
    for (let i = 0; i < n; i++) {
      const up = spring(part(t, i * 34, UP + i * 34)), d = Math.abs(i - (n - 1) / 2), push = z > 0 ? 12 * k * Math.exp(-z / 110) * Math.exp(-d * .5) * Math.cos(z / 55) : 0, off = inn(part(z, stay + d * 26, stay + 290), 2); if (up <= 0 || off >= 1) continue;
      const lit = z > 0 ? Math.exp(-Math.max(0, z - d * 28) / 130) * (z > d * 28 ? 1 : 0) : 0;
      at(g, bar.l + W * (i + .5), cy + mix(H * 2.2, 0, up) + push + off * 150 * k, off * (i % 2 ? .9 : -.9), 1, 1, () => {
        g.globalAlpha = Math.min(1, up * 2) * (1 - off * off); poly(g, [[-W / 2 - 2, -H * .42], [0, -H * .54], [W / 2 + 2, -H * .42], [W / 2 + 2, H * .4], [0, H * .54], [-W / 2 - 2, H * .4]], true); ink(g, wash(g, 0, -H / 2, 0, H / 2, [T.lite, T.mid, T.deep]), 1.8);
        if (lit > .03) { g.fillStyle = fade('#ffffff', .55 * lit); g.fill(); }
        g.strokeStyle = fade(T.lite, .8); g.lineWidth = 1.4; poly(g, [[-W / 2 + 4, -H * .3], [0, -H * .4], [W / 2 - 4, -H * .3]]); g.stroke(); g.beginPath(); g.arc(0, 0, 2.6 * k, 0, TAU); g.fillStyle = T.lite; g.fill();
      });
      if (z > 0 && z < 34 && d < 1.2) for (let j = 5; j--;) S.crumb(bar.l + W * (i + .5) + rnd(-W, W) * .4, cy - H * .4, rnd(-200, 200), rnd(-280, -40), { ramp: [[.3, T.lite], [.7, T.mid], [1, T.deep]], r: rnd(.6, 1.8), life: rnd(.25, .55) });
    }
  } };
};

// ── КАМЕНЬ ИЛИ УКРАШЕНИЕ ЗАЖГЛОСЬ ──

/** @type {Way} */
export const gem = timed((w) => {
  const { S, F, hi: g, lo, me: p, k } = w, T = thingOf(w).tone, hw = p.w / 2, hh = p.h / 2, c = Math.min(p.h * .34, 17 * k), tx = hw - c * 1.35, ty = hh - c * .82, full = once(), near = w.list.filter((x) => x.el !== p.el);
  const O = /** @type {P[]} */ ([[-hw + c, -hh], [hw - c, -hh], [hw, -hh + c * .7], [hw, hh - c * .7], [hw - c, hh], [-hw + c, hh], [-hw, hh - c * .7], [-hw, -hh + c * .7]]), I = /** @type {P[]} */ ([[-tx + c * .5, -ty], [tx - c * .5, -ty], [tx, -ty + c * .4], [tx, ty - c * .4], [tx - c * .5, ty], [-tx + c * .5, ty], [-tx, ty - c * .4], [-tx, -ty + c * .4]]);
  const beams = Array.from({ length: 7 }, (_, i) => ({ a: i / 7 * TAU + rnd(-.16, .16), w: rnd(.07, .16), L: rnd(190, 300) * k * Math.min(1.6, w.f), v: rnd(.5, .8) }));
  const cut = beats(O.map((_, i) => 30 + i * 30), (i) => { const [x, y] = O[i]; burst(w, p.x + x, p.y + y, 4, T.spark, 120, { life: .2 }); });
  return { ms: 1480, begin() { go(w, p, 0, 1300, (t) => ({ y: -3 * k * both(part(t, 250, 520)) * (1 - both(part(t, 1080, 1290))), sx: 1 + .02 * hump(t, 300, 560), sy: 1 + .03 * hump(t, 300, 560) })); }, step(t) {
    cut(t); const y0 = -3 * k * both(part(t, 250, 520)) * (1 - both(part(t, 1080, 1290))), glow = both(part(t, 260, 620)) * (1 - both(part(t, 1040, 1420))), die = both(part(t, 1120, 1450)), sun = mix(-2.7, .5, both(part(t, 200, 1250)));
    // лучи: выходят из камня под соседние плитки, на соседних ложатся цветными пятнами
    if (glow > .02) {
      const wedge = (/** @type {G} */ c2, /** @type {typeof beams[0]} */ b, /** @type {number} */ al) => { const a = b.a + (t - 700) / 1000 * b.v, L = b.L * out(part(t, 300, 640), 2); const l = c2.createRadialGradient(p.x, p.y, hh * .6, p.x, p.y, L); l.addColorStop(0, fade(T.lite, al)); l.addColorStop(.35, fade(T.mid, al * .55)); l.addColorStop(1, fade(T.mid, 0)); c2.beginPath(); c2.moveTo(p.x, p.y); c2.arc(p.x, p.y, L, a - b.w, a + b.w); c2.closePath(); c2.fillStyle = l; c2.fill(); };
      w.gaps(lo, () => { for (const b of beams) wedge(lo, b, .75 * glow); });
      for (const n of near) { g.save(); g.beginPath(); g.roundRect(n.l, n.t, n.w, n.h, 9); g.clip(); for (const b of beams) wedge(g, b, .22 * glow); g.restore(); }
      F.light(g, p.x, p.y, p.w * .75, .34 * glow, T.rgb);
    }
    // грани: каждая ловит свет, когда он проходит с её стороны
    at(g, p.x, p.y + y0, 0, 1, 1, () => {
      for (let i = 0; i < 8; i++) {
        const j = (i + 1) % 8, on0 = part(t, 30 + i * 30, 110 + i * 30); if (on0 <= 0) continue; const mx = (O[i][0] + O[j][0]) / 2 / hw, my = (O[i][1] + O[j][1]) / 2 / hh, l = Math.max(0, Math.cos(Math.atan2(my, mx) - sun)) ** 3;
        poly(g, [O[i], O[j], I[j], I[i]], true); g.fillStyle = fade(l > .45 ? T.lite : T.mid, (on0 * (.28 + .3 * glow + .42 * l * glow)) * (1 - die)); g.fill(); g.strokeStyle = fade(T.lite, .85 * on0 * (1 - die)); g.lineWidth = 1.2; g.stroke();
      }
      const inner = part(t, 260, 420) * (1 - die); if (inner > 0) { poly(g, I, true); const X = Math.cos(sun) * tx * .8, Y = Math.sin(sun) * ty * .6, l = g.createRadialGradient(X, Y, 2, X, Y, p.w * .5); l.addColorStop(0, fade(T.lite, .62 * inner)); l.addColorStop(.4, fade(T.mid, .34 * inner)); l.addColorStop(1, fade(T.deep, .14 * inner)); g.fillStyle = l; g.fill(); g.strokeStyle = fade(T.lite, .9 * inner); g.lineWidth = 1.6; g.stroke(); }
    });
    if (glow > .3 && often(.7)) F.spark(p.x + rnd(-.5, .5) * p.w, p.y + rnd(-.5, .5) * p.h, rnd(-50, 50), rnd(-70, 10), T.spark, { life: rnd(.25, .55), fall: -30 });
    full(t >= 420, () => { burst(w, p.x, p.y, 26, T.spark, 300); shove(S, p, { push: 6, far: 220 * w.f, ms: 360, skip: (e) => e === p.el }); });
  } };
}, [[0, .5], [420, .5], [1040, .42], [1480, .6]]);

// ── ВЕРНУЛА ЗАПАС ──

/** @type {Way} */
export const refill = timed((w) => {
  const { S, F, hi: g, me: p, view: v, k } = w, T = thingOf(w).tone, N = 5, r = Math.min(p.h * .17, 8.5 * k), gap = Math.min(p.w * .165, r * 3.6), X = (/** @type {number} */ i) => p.x + (i - (N - 1) / 2) * gap, FLY = 400, LAND = [360, 480, 590, 690, 780], JOIN = [900, 1080], done = once();
  // каждая из-за своего края: слева, сверху, справа
  const from = /** @type {P[]} */ ([[v.l - 40, p.y - 90 * k], [mix(v.l, p.x, .4), v.t - 40], [p.x + 30 * k, v.t - 60], [mix(p.x, v.l + v.w, .7), v.t - 40], [v.l + v.w + 40, p.y - 60 * k]]);
  const click = beats(LAND, (i) => { burst(w, X(i), p.y, 9, T.spark, 170, { life: rnd(.2, .4) }); });
  return { ms: 1430, begin() { go(w, p, LAND[0], 1300, (t) => ({ y: LAND.reduce((a, b, i) => a + (2 + i * .5) * k * Math.max(0, jolt(t, b, 60, 22)), 0) + 6 * k * jolt(t, JOIN[1], 100, 34), sy: 1 - .1 * hump(t, JOIN[1], JOIN[1] + 130) }), 80); }, step(t) {
    click(t); const seat = both(part(t, 0, 180)) * (1 - both(part(t, 860, 960))), join = inn(part(t, JOIN[0], JOIN[1]), 1.8);
    if (seat > .01) for (let i = 0; i < N; i++) { const full = t >= LAND[i]; g.beginPath(); g.arc(X(i), p.y, (r + 2.4 * k) * seat, 0, TAU); g.fillStyle = fade(T.deep, .85 * seat); g.fill(); g.lineWidth = 1.7 * k; g.strokeStyle = fade(full ? T.lite : '#8f879c', seat); g.stroke(); g.beginPath(); g.arc(X(i), p.y, (r + 2.4 * k) * seat, .5, 2.6); g.strokeStyle = fade('#ffffff', .55 * seat); g.lineWidth = 1; g.stroke(); }
    for (let i = 0; i < N; i++) {
      const T0 = LAND[i] - FLY, u = part(t, T0, LAND[i]); if (u <= 0 || join >= 1) continue; const e = inn(u, 1.35), [x0, y0] = from[i], pos = (/** @type {number} */ q) => /** @type {P} */ ([mix(x0, X(i), q), mix(y0, p.y, q) + (i % 2 ? -1 : 1) * Math.sin(q * Math.PI) * 30 * k]);
      if (u < 1) { const [bx, by] = pos(e); line(g, run(7, (q) => pos(Math.max(0, e - .2 * (1 - q)))), [[r * 1.1, fade(T.mid, .28)], [r * .5, fade(T.lite, .5)]]); bead(g, bx, by, r, T); } else { const pop = 1 + .35 * Math.exp(-(t - LAND[i]) / 60); F.light(g, X(i), p.y, r * 3.4, .5, T.rgb); bead(g, mix(X(i), p.x, join), p.y, r * pop * (1 + .5 * join * (i === 2 ? 1 : 0)), T); }
    }
    // слились: вещество разошлось по всей плитке и впиталось
    const f = part(t, JOIN[1], 1400); if (f > 0 && f < 1) { g.save(); g.beginPath(); g.roundRect(p.l, p.t, p.w, p.h, 9); g.clip(); const R = p.w * .62 * out(f, 2), l = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, R + 1); l.addColorStop(0, fade(T.mid, .5 * (1 - f))); l.addColorStop(.75, fade(T.lite, .6 * (1 - f))); l.addColorStop(1, fade(T.lite, 0)); g.fillStyle = l; g.fillRect(p.l, p.t, p.w, p.h); g.restore(); }
    done(t >= JOIN[1], () => { burst(w, p.x, p.y, 34, T.spark, 340); shove(S, p, { push: 6, far: 200 * w.f, ms: 320, skip: (e) => e === p.el }); });
  } };
}, [[0, .6], [780, .5], [900, .3], [1080, .7], [1430, .55]]);

// ── ЛЕЧИТ ИЛИ СНИМАЕТ БЕДУ ──

const LINEN = /** @type {[number, string][]} */ ([[1, '#6f6350'], [.86, '#efe4cc'], [.5, '#fbf4e4']]);
/** Полоса льняного бинта по точкам: край, полотно, строчки. @param {G} g @param {P[]} pts @param {number} W @param {string} [stain] @param {number} [q] */
export function linen(g, pts, W, stain = '', q = 0) {
  if (pts.length < 2) return; g.save(); g.lineCap = 'butt'; g.lineJoin = 'round';
  for (const [z, c] of LINEN) { poly(g, pts); g.lineWidth = W * z; g.strokeStyle = c; g.stroke(); }
  if (stain && q > 0) { poly(g, pts); g.lineWidth = W * .62 * q; g.strokeStyle = stain; g.stroke(); }
  g.setLineDash([2, 4]); g.strokeStyle = 'rgba(150, 128, 92, .55)'; g.lineWidth = 1; poly(g, pts); g.stroke(); g.restore();
}
/** @type {Way} */
export const bandage = timed((w) => {
  const { S, F, hi: g, lo, me: p, view: v, k } = w, T = thingOf(w).tone, W = Math.min(p.h * .56, 29 * k), WR = [150, 280, 410, 540, 670], TIGHT = 720, SOAK = [760, 1030], OFF = [1070, 1360], n = 4, lean = p.h * .62, hw = p.w / 2, tight = once(), clean = once(), top = v.t - 30;
  const cx = (/** @type {number} */ i) => p.x + (i - 1.5) * p.w * .235, spots = Array.from({ length: 5 }, (_, i) => ({ x: (hash(i + 3) - .5) * p.w * .66, y: (hash(i + 11) - .5) * p.h * .4, r: rnd(7, 13) * k }));
  return { ms: 1480, begin() { go(w, p, 120, 1400, (t) => ({ sx: 1 - .06 * hump(t, TIGHT, TIGHT + 260), sy: 1 - .08 * hump(t, TIGHT, TIGHT + 260), r: 1.6 * WR.slice(0, 4).reduce((a, b, i) => a + (i % 2 ? -1 : 1) * hump(t, b, b + 160), 0), y: -4 * k * hump(t, OFF[0], OFF[1]) }), 70); }, step(t) {
    const soak = both(part(t, SOAK[0], SOAK[1])), un = both(part(t, OFF[0], OFF[1])), pull = 3 * k * hump(t, TIGHT, TIGHT + 200);
    // пятно беды: проступило на плитке и ушло в ткань
    const ill = both(part(t, 0, 200)) * (1 - soak); if (ill > .01) { g.save(); g.beginPath(); g.roundRect(p.l, p.t, p.w, p.h, 9); g.clip(); for (const z of spots) { const l = g.createRadialGradient(p.x + z.x, p.y + z.y, 0, p.x + z.x, p.y + z.y, z.r * 1.7); l.addColorStop(0, `rgba(98, 60, 82, ${.8 * ill})`); l.addColorStop(.6, `rgba(98, 60, 82, ${.5 * ill})`); l.addColorStop(1, 'rgba(98, 60, 82, 0)'); g.fillStyle = l; g.fillRect(p.x + z.x - z.r * 2, p.y + z.y - z.r * 2, z.r * 4, z.r * 4); } g.restore(); }
    for (let i = 0; i < n; i++) {
      // виток: спереди наискось сверху вниз, сзади обратно наверх; разматывается с последнего
      const on0 = part(t, WR[i], WR[i + 1]), off = clamp(un * n - (n - 1 - i)), a = clamp(on0 * 1.6), b = off, X = cx(i), pts = /** @type {P[]} */ ([[X - lean * .5 + pull, p.t - 5 * k], [X + lean * .5 - pull, p.t + p.h + 5 * k]]); if (a <= 0 || b >= 1) continue;
      const cut = (/** @type {number} */ q) => /** @type {P} */ ([mix(pts[0][0], pts[1][0], q), mix(pts[0][1], pts[1][1], q)]), end = Math.min(a, 1 - b);
      linen(g, run(5, cut, 0, Math.max(.05, end)), W, '#8a5a74', soak * .9);
      if (on0 > .62 && b <= 0) w.gaps(lo, () => linen(lo, run(4, (q) => [mix(X + lean * .5, X + p.w * .235 - lean * .5, q), p.t + p.h + 5 * k + Math.sin(q * Math.PI) * 5 * k]), W * .7));
    }
    // хвост: из-за верхнего края к тому витку, который сейчас кладут; потом его тянут обратно
    const lead = t < WR[4] ? Math.min(n - 1, Math.max(0, WR.findIndex((b, i) => t < WR[i + 1]))) : n - 1, inQ = out(part(t, 0, WR[0]), 1.6), gone = part(t, TIGHT, TIGHT + 90), tail = un > 0 ? 1 : 1 - gone; if (tail > 0 && un < 1) {
      const li = un > 0 ? Math.max(0, n - 1 - Math.floor(un * n)) : lead, hx = cx(li) - lean * .5, hy = p.t - 5 * k, x0 = hx - (hy - top) * .4, sway = Math.sin(t / 70) * 9 * k; g.globalAlpha = tail;
      const seg = run(14, (q) => /** @type {P} */ ([mix(x0, hx, q) + Math.sin(q * 5 + t / 80) * sway * (1 - q) * .6, mix(top, hy, q)]), 0, t < WR[0] ? inQ : 1); linen(g, seg, W * .8, '#8a5a74', un > 0 ? .9 : 0); g.globalAlpha = 1;
    }
    const up = part(t, OFF[1], OFF[1] + 110); if (up > 0 && up < 1) { const hy = mix(p.t - 5 * k, top - 40, inn(up, 1.4)); linen(g, run(6, (q) => [cx(0) - lean * .5 + Math.sin(q * 6) * 10 * k, mix(hy - 70 * k, hy, q)]), W * .8, '#8a5a74', .9); }
    tight(t >= TIGHT, () => { dust(w, p.x, p.t + p.h, p.w * .4, 6); shove(S, p, { push: 5, far: 150 * w.f, ms: 260, skip: (e) => e === p.el }); });
    clean(t >= OFF[1] - 60, () => { burst(w, p.x, p.y, 22, T.spark, 210, { fall: -60 }); for (let i = 5; i--;) F.puff(T.m, p.x + rnd(-hw, hw) * .8, p.y, rnd(-20, 20), rnd(-70, -30), 5 * k, rnd(14, 24) * k, rnd(.4, .7), { a: .4 }); });
    const f = part(t, OFF[1] - 60, 1470); if (f > 0 && f < 1) { g.beginPath(); g.roundRect(p.l, p.t, p.w, p.h, 9); g.fillStyle = fade(T.lite, .34 * (1 - f)); g.fill(); }
  } };
}, [[0, .55], [670, .5], [760, .3], [1030, .36], [1080, .55], [1480, .6]]);

// ── КНИГА ИЛИ КАРТА РАСКРЫЛАСЬ ──

/** @type {Way} */
export const book = timed((w) => {
  const { S, F, hi: g, me: p, k } = w, T = thingOf(w).tone, tw = twin(w, p), m = side(w), hx = p.x + m * p.w / 2, OPEN = [60, 330], LEAF = Array.from({ length: 6 }, (_, i) => 280 + i * 62), RISE = [660, 900], FALL = [1000, 1150], SHUT = [1160, 1320], slam = once(), NAP = p.h * .15;
  const rows = Array.from({ length: 4 }, (_, i) => Array.from({ length: 5 + (i % 2) }, (_, j) => ({ x: -.42 + j * .16 + rnd(-.02, .02), w: rnd(.06, .13), y: -.3 + i * .2, d: rnd(0, 90), up: rnd(24, 62) * k, sway: rnd(0, 6) }))).flat();
  /** Лист на петле: q 0 — лежит на месте плитки, 1 — откинут в сторону. @param {number} q @param {() => void} f рисует в своих долях: ноль на петле, к плитке — минус */
  const hinge = (q, f) => { const c = Math.cos(q * Math.PI), lift = Math.sin(q * Math.PI) * NAP; g.save(); g.transform(m * c, -lift * m * .02, 0, 1, hx, p.y - lift * .6); f(); g.restore(); };
  const sheet = (/** @type {number} */ lit) => { g.beginPath(); g.roundRect(-p.w + 5, -p.h / 2 + 3, p.w - 5, p.h - 6, 4); ink(g, wash(g, -p.w, 0, 0, 0, ['#f4ead2', '#fbf5e6', lit > .5 ? '#cbbd9c' : '#e2d6ba']), 1.2, '#6f6350'); };
  return { ms: 1500, begin() { tw.take(); }, step(t) {
    if (!tw.away) return; const shut = inn(part(t, SHUT[0], SHUT[1]), 1.7), open = both(part(t, OPEN[0], OPEN[1])) * (1 - shut), pic = /** @type {HTMLCanvasElement} */ (tw.pic), y0 = 4 * k * jolt(t, SHUT[1], 80, 20);
    g.save(); g.translate(0, y0);
    if (open > .001) {
      hinge(0, () => { sheet(0); g.strokeStyle = 'rgba(111, 99, 80, .5)'; g.lineWidth = 1; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(-p.w + 5 - i * .1, p.h / 2 - 3 + i * 1.4); g.lineTo(-2, p.h / 2 - 3 + i * 1.4); g.stroke(); } });
      F.light(g, p.x, p.y, p.w * .7, .4 * open * part(t, 400, 700), T.rgb);
      // строки: лежат на листе, встают в воздух, ложатся обратно
      const up = both(part(t, RISE[0], RISE[1])) * (1 - both(part(t, FALL[0], FALL[1])));
      const flips = LEAF.map((b) => both(part(t, b, b + 210)) * (1 - inn(part(t, SHUT[0] - 40, SHUT[1] - 20), 1.4)));
      if (open > .5) for (const c of flips.length ? rows : []) { const u = both(clamp(up * 1.4 - c.d / 300)), x = p.x + c.x * p.w * .94 + Math.sin(t / 130 + c.sway) * 5 * k * u, y = p.y + c.y * p.h - c.up * u; if (u > .1) F.light(g, x, y, 11 * k * u, .5 * u, T.rgb); g.fillStyle = u > .15 ? T.mid : T.deep; g.fillRect(x, y, c.w * p.w, 2.4 * k); if (u > .15) { g.fillStyle = T.lite; g.fillRect(x, y, c.w * p.w, 1.1 * k); } }
      // обложка изнанкой, поверх неё перевёрнутые листы: ложатся один на другой
      if (open > .5) hinge(open, () => { g.beginPath(); g.roundRect(-p.w, -p.h / 2, p.w, p.h, 7); ink(g, wash(g, 0, -p.h / 2, 0, p.h / 2, [T.mid, T.deep]), 1.8); });
      flips.forEach((q) => { if (q > .002) hinge(q * .985, () => sheet(q)); });
    }
    if (open <= .5) hinge(open, () => { if (m > 0) g.drawImage(pic, -p.w, -p.h / 2, p.w, p.h); else { g.scale(-1, 1); g.drawImage(pic, 0, -p.h / 2, p.w, p.h); } if (open > .01) { g.fillStyle = `rgba(8, 6, 14, ${open.toFixed(2)})`; g.fillRect(m > 0 ? -p.w : 0, -p.h / 2, p.w, p.h); } });
    g.restore();
    if (t > LEAF[0] && t < LEAF[5] + 200 && often(.8)) F.puff('dust', hx - m * rnd(0, p.w), p.t, m * rnd(20, 90), rnd(-50, -10), 3 * k, rnd(8, 15) * k, rnd(.3, .6), { a: .35 });
    slam(t >= SHUT[1], () => { dust(w, p.x, p.t + p.h, p.w * .5, 16); for (let i = 10; i--;) F.puff('dust', hx - m * p.w, p.y + rnd(-.4, .4) * p.h, -m * rnd(60, 240), rnd(-30, 20), 4 * k, rnd(12, 22) * k, rnd(.3, .6), { a: .6 }); burst(w, p.x, p.t, 14, T.spark, 200); shove(S, p, { push: 9, far: 180 * w.f, ms: 280, skip: (e) => e === p.el }); });
    if (t >= SHUT[1] + 60) tw.put(.7);
  } };
}, [[0, .5], [640, .5], [850, .32], [1000, .35], [1160, .7], [1320, 1], [1500, .7]]);

// ── ПОЛЁТ ──

/** @type {Way} */
export const flight = timed((w) => {
  const { S, F, hi: g, lo, me: p, view: v, k } = w, T = thingOf(w).tone, tw = twin(w, p), m = side(w), room = m > 0 ? v.l + v.w - p.l - p.w : p.l - v.l, RX = clamp(room * .5, 34 * k, 170 * k), RY = clamp((p.t - v.t - 8) * .52, 20 * k, 88 * k), GO = 220, END = 1560, off = once(), land = once();
  // один непрерывный круг: вверх от места, по дуге над листом и домой сверху
  const pos = (/** @type {number} */ t) => { const u = both(part(t, GO, END)), a = u * TAU; return { x: m * RX * (1 - Math.cos(a)), y: -RY * (1 - Math.cos(a)) * .5 - RY * Math.sin(a) * .85 * (u < .5 ? 1 : .35), h: Math.sin(u * Math.PI) ** .7 }; };
  /** @type {[number, number, number, number, number][]} */ const trail = [];
  return { ms: 1760, begin() { tw.take(); }, step(t) {
    const q = pos(t), q1 = pos(t + 16), vx = q1.x - q.x, vy = q1.y - q.y, crouch = hump(t, 0, GO + 40), s = 1 + .13 * q.h, bank = clamp(vx * 4.4, -26, 26) * (t < END ? 1 : 0), x = p.x + q.x, y = p.y + q.y + 6 * k * crouch, a = bank * Math.PI / 180;
    // мягкая тень остаётся на листе и убегает в сторону, чем выше, тем дальше и бледнее
    if (q.h > .01) { lo.save(); lo.filter = `blur(${(3 + 7 * q.h).toFixed(1)}px)`; at(lo, p.x + q.x + 18 * k * q.h, p.y + q.y + (18 + 44 * q.h) * k, a, 1, 1, () => { lo.globalAlpha = .34 * (1 - .45 * q.h); slab(lo, p, -4); lo.fillStyle = '#05040a'; lo.fill(); }); lo.restore(); }
    // ветер с задних углов
    if (t > GO && t < END) trail.push([x - Math.cos(a) * m * p.w * .46 * s, y - Math.sin(a) * m * p.w * .46 * s - p.h * .34, x - Math.cos(a) * m * p.w * .46 * s, y - Math.sin(a) * m * p.w * .46 * s + p.h * .34, t]);
    while (trail.length && t - trail[0][4] > 330) trail.shift();
    for (const [i, j] of [[0, 1], [2, 3]]) for (let n = 1; n < trail.length; n++) { const A = trail[n - 1], B = trail[n], z = 1 - (t - B[4]) / 330; g.strokeStyle = fade(T.lite, .6 * z); g.lineWidth = 3.2 * k * z + .3; g.lineCap = 'round'; g.beginPath(); g.moveTo(A[i], A[j]); g.lineTo(B[i], B[j]); g.stroke(); }
    if (t > GO && t < END - 120 && often(1.1)) F.puff(T.m, x - m * p.w * .4, y + rnd(-.3, .3) * p.h, -vx * 9, -vy * 9 + 10, 4 * k, rnd(10, 20) * k, rnd(.3, .6), { a: .34 });
    if (tw.away) { const f = t > END ? .15 * Math.exp(-(t - END) / 80) * Math.cos((t - END) / 42) : 0; tw.draw(g, { x: q.x, y: q.y + 6 * k * crouch, r: bank, sx: s * (1 + .05 * crouch + f * .5), sy: s * (1 - .13 * crouch - f) }); if (t >= END + 170) tw.put(0); }
    off(t >= GO + 30, () => { dust(w, p.x, p.t + p.h, p.w * .5, 12); shove(S, p, { push: 5, far: 170 * w.f, ms: 260, skip: (e) => e === p.el }); });
    land(t >= END, () => { dust(w, p.x, p.t + p.h, p.w * .5, 16); burst(w, p.x, p.t + p.h, 12, T.spark, 190); shove(S, p, { push: 9, far: 210 * w.f, ms: 300, skip: (e) => e === p.el }); });
  } };
}, [[0, .5], [220, .62], [1560, .62], [1620, .8], [1760, .7]]);

// ── ПЕРЕНОС В ДРУГОЕ МЕСТО ──

/** Плитка, сложенная как лист бумаги: q 0 — целая, 4 — сложена вчетверо дважды. Ноль в середине того, что осталось. @param {G} g @param {HTMLCanvasElement} pic @param {Tile} p @param {number} q @param {Tone} T */
export function origami(g, pic, p, q, T) {
  let W = p.w, H = p.h; const full = Math.floor(Math.min(3.999, q)), z = both(clamp(q - full));
  for (let i = 0; i < full; i++) if (i % 2) H /= 2; else W /= 2;
  const paper = (/** @type {number} */ w0, /** @type {number} */ h0, /** @type {boolean} */ dim) => { g.beginPath(); g.roundRect(-w0 / 2, -h0 / 2, w0, h0, 4); ink(g, wash(g, -w0 / 2, -h0 / 2, w0 / 2, h0 / 2, dim ? [T.mid, T.deep] : [T.lite, T.mid, T.deep]), 1.6); g.strokeStyle = fade(T.lite, .5); g.lineWidth = 1; g.beginPath(); g.moveTo(-w0 / 2 + 3, h0 / 2 - 3); g.lineTo(w0 / 2 - 3, -h0 / 2 + 3); g.stroke(); };
  const face = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w0, /** @type {number} */ h0) => { if (full === 0) { g.fillStyle = '#2a2438'; g.beginPath(); g.roundRect(x, y, w0, h0, 7); g.fill(); g.drawImage(pic, (x + W / 2) / W * pic.width, (y + H / 2) / H * pic.height, w0 / W * pic.width, h0 / H * pic.height, x, y, w0, h0); } else { g.save(); g.beginPath(); g.rect(x, y, w0, h0); g.clip(); paper(W, H, false); g.restore(); } };
  if (z <= .001) { if (full) paper(W, H, false); else face(-W / 2, -H / 2, W, H); return; }
  // половина переворачивается через сгиб: сперва лицом, после середины изнанкой
  const c = Math.cos(z * Math.PI), wide = full % 2 === 0; g.save(); if (wide) g.translate(W / 4 * z, 0); else g.translate(0, H / 4 * z);
  if (wide) face(-W / 2, -H / 2, W / 2, H); else face(-W / 2, -H / 2, W, H / 2);
  const lift = Math.sin(z * Math.PI); g.save(); if (wide) { g.transform(c, -lift * .12, 0, 1, 0, 0); if (c > 0) face(0, -H / 2, W / 2, H); else { g.translate(W / 4, 0); paper(W / 2, H, true); } } else { g.transform(1, 0, -lift * .2, c, 0, 0); if (c > 0) face(-W / 2, 0, W, H / 2); else { g.translate(0, H / 4); paper(W, H / 2, true); } }
  g.restore(); g.restore();
}
/** @type {Way} */
export const fold = timed((w) => {
  const { S, F, hi: g, me: p, k } = w, T = thingOf(w).tone, tw = twin(w, p), q = foe(w, 190), A = [50, 430], B = [520, 800], C = [960, 1200], D = [1290, 1540], out1 = once(), in2 = once(), out2 = once(), in1 = once(), tx = q.x + (hash(q.x) - .5) * q.w * .16, ty = q.y - q.h * .12;
  const suck = (/** @type {number} */ x, /** @type {number} */ y) => { for (let i = 26; i--;) { const a = rnd(0, TAU), d = rnd(26, 78) * k; F.spark(x + Math.cos(a) * d, y + Math.sin(a) * d, -Math.cos(a) * d * 5, -Math.sin(a) * d * 5, T.spark, { life: .2, fall: 0, drag: .4 }); } }, spit = (/** @type {number} */ x, /** @type {number} */ y) => { burst(w, x, y, 24, T.spark, 260); blow(w, x, y, 7, T.m, 150, 26 * k); };
  const at0 = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ f, /** @type {number} */ t) => { const s = 1 - inn(clamp((f - 3.2) / .8), 1.4); if (s <= .02) return; at(g, x, y, (f > 3 ? (f - 3) * 2.4 : 0) + Math.sin(f * Math.PI) * .05, s, s, () => origami(g, /** @type {HTMLCanvasElement} */ (tw.pic), p, f, T)); if (f > 2.6) F.light(g, x, y, 34 * k, .6 * clamp((f - 2.6) / .8), T.rgb); };
  return { ms: 1700, begin() { tw.take(); go(w, q, B[0], C[1] + 160, (t) => { const d = both(part(t, B[0] + 120, B[1])) * (1 - both(part(t, C[0] + 60, C[1]))); return { y: 4 * k * d, sx: 1 - .02 * d, sy: 1 - .05 * d, r: -1.4 * d }; }, 50); }, step(t) {
    if (!tw.away) return;
    if (t < A[1]) at0(p.x, p.y - 7 * k * hump(t, 0, A[1]), 4 * part(t, A[0], A[1]), t); else if (t > B[0] && t < C[1]) at0(tx, ty - 6 * k * hump(t, B[0], B[1]), 4 * (t < B[1] ? 1 - part(t, B[0], B[1]) : part(t, C[0], C[1])), t); else if (t > D[0]) at0(p.x, p.y, 4 * (1 - part(t, D[0], D[1])), t);
    out1(t >= A[1] - 70, () => suck(p.x, p.y)); in2(t >= B[0], () => spit(tx, ty)); out2(t >= C[1] - 70, () => suck(tx, ty)); in1(t >= D[0], () => { spit(p.x, p.y); });
    if (t >= D[1] + 30 && tw.away) { tw.put(.6); shove(S, p, { push: 7, far: 180 * w.f, ms: 260, skip: (e) => e === p.el }); dust(w, p.x, p.t + p.h, p.w * .4, 8); }
  } };
}, [[0, .55], [800, .5], [860, .3], [960, .3], [1000, .55], [1700, .6]]);

// ── ФИГУРКА ИЛИ КОСТЬ ОЖИЛА ──

/** @type {Way} */
export const awake = timed((w) => {
  const { S, F, hi: g, me: p, k } = w, T = thingOf(w).tone, tw = twin(w, p), nx = Math.max(4, Math.round(p.w / (30 * k))), ny = 2, d = 3 * k, KNOCK = [380, 530, 670], FREE = 720, HOP = [[980, 1200], [1230, 1420]];
  const node = Array.from({ length: (nx + 1) * (ny + 1) }, (_, n) => { const i = n % (nx + 1), j = Math.floor(n / (nx + 1)), ex = i === 0 || i === nx, ey = j === 0 || j === ny; return /** @type {P} */ ([(i / nx - .5) * (p.w + d * 2) + (ex ? rnd(-2, 2) : rnd(-.3, .3) * p.w / nx), (j / ny - .5) * (p.h + d * 2) + (ey ? rnd(-2, 2) : rnd(-.26, .26) * p.h / ny)]); });
  // корка колется наискось: из каждой клетки два куска
  const cell = Array.from({ length: nx * ny * 2 }, (_, n) => {
    const c = n >> 1, i = c % nx, j = Math.floor(c / nx), a = j * (nx + 1) + i, box = [node[a], node[a + 1], node[a + nx + 2], node[a + nx + 1]], pts = hash(c * 7.7) > .5 ? (n % 2 ? [box[0], box[1], box[2]] : [box[0], box[2], box[3]]) : (n % 2 ? [box[0], box[1], box[3]] : [box[1], box[2], box[3]]), cx = pts.reduce((s, q) => s + q[0], 0) / 3, cy = pts.reduce((s, q) => s + q[1], 0) / 3;
    return { pts: /** @type {P[]} */ (pts.map(([x, y]) => [x - cx, y - cy])), cx, cy, T: 20 + 150 * Math.abs(i / (nx - 1) - .5) * 2 + rnd(0, 40), off: FREE + rnd(0, 210), vx: cx * rnd(1.2, 2.4), vy: rnd(-190, -40) * k, spin: rnd(-6, 6), tone: hash(n * 3.1) };
  });
  const knock = beats(KNOCK, (i) => { shove(S, p, { push: 4 + i * 2, far: 150 * w.f, ms: 170, skip: (e) => e === p.el }); for (let j = 8; j--;) F.puff('dust', p.x + rnd(-.5, .5) * p.w, p.t + rnd(0, 1) * p.h, rnd(-40, 40), rnd(-40, 10), 3 * k, rnd(8, 14) * k, .35, { a: .5 }); }), land = beats(HOP.map((h) => h[1]), (i) => { dust(w, p.x, p.t + p.h, p.w * .5, 14 - i * 4); shove(S, p, { push: 11 - i * 4, far: 210 * w.f, ms: 260, skip: (e) => e === p.el }); });
  return { ms: 1620, begin() { tw.take(); }, step(t) {
    knock(t); land(t); const sh = KNOCK.reduce((a, b, i) => a + (2 + i) * k * jolt(t, b, 60, 12), 0), stretch = hump(t, 850, 1010), hop = HOP.reduce((a, [b, c], i) => a + Math.sin(part(t, b, c) * Math.PI) * (i ? 9 : 19) * k, 0), sq = HOP.reduce((a, h, i) => a + (t > h[1] ? (i ? .1 : .17) * Math.exp(-(t - h[1]) / 60) * Math.cos((t - h[1]) / 34) : 0), 0) + .1 * hump(t, 890, 980);
    if (!tw.away) return; const q = { x: sh, y: -hop, r: sh * .35 + (hop > 0 ? Math.sin(t / 60) * 1.4 : 0), sx: 1 - .04 * stretch + sq * .5, sy: 1 + .12 * stretch - sq };
    // под коркой настоящая плитка; внутри проснулось вещество
    tw.draw(g, q); const heat = clamp(part(t, 300, 680)) * (1 - part(t, FREE + 120, FREE + 320)); if (heat > 0) on(g, p, q, () => { slab(g, p); g.fillStyle = fade(T.mid, .55 * heat); g.fill(); });
    for (const c of cell) {
      const set = both(part(t, c.T, c.T + 90)), z = (t - c.off) / 1000; if (set <= 0 || z > .55) continue; const X = p.x + q.x + c.cx + (z > 0 ? c.vx * z : 0), Y = p.y + q.y + c.cy + (z > 0 ? c.vy * z + 900 * k * z * z : 0);
      at(g, X, Y, z > 0 ? c.spin * z : q.r * .017, set * (z > .4 ? 1 - (z - .4) / .15 : 1), set * (z > .4 ? 1 - (z - .4) / .15 : 1), () => { poly(g, c.pts, true); const b = c.tone; g.fillStyle = wash(g, 0, -p.h * .3, 0, p.h * .3, b > .6 ? ['#aaa5b0', '#6f6a78'] : b > .3 ? ['#97919e', '#5d5866'] : ['#87818f', '#4f4a58']); g.fill(); const hot = z < 0 ? part(t, 330, 640) : 1; g.lineJoin = 'round'; g.lineWidth = 1.2 + 1.2 * hot; g.strokeStyle = hot > .02 ? fade(T.mid, mix(.3, .95, hot)) : 'rgba(28, 24, 34, .8)'; g.stroke(); if (hot > .4 && z < 0) { g.lineWidth = .8; g.strokeStyle = T.lite; g.stroke(); } poly(g, [c.pts[2], c.pts[0], c.pts[1]]); g.strokeStyle = 'rgba(255, 255, 255, .28)'; g.lineWidth = 1; g.stroke(); });
      if (z > 0 && z < .02) { F.puff('dust', X, Y, c.vx * .5, -20, 3 * k, rnd(8, 15) * k, .35, { a: .5 }); burst(w, X, Y, 3, T.spark, 130); }
    }
    if (heat > .2 && often(.9)) { const c = cell[Math.floor(rnd(0, cell.length))]; F.spark(p.x + c.cx + c.pts[0][0], p.y + c.cy + c.pts[0][1], rnd(-40, 40), rnd(-90, -20), T.spark, { life: rnd(.2, .45), fall: 60 }); }
    if (t >= HOP[1][1] + 130) tw.put(0);
  } };
}, [[0, .5], [380, .5], [720, .42], [800, .6], [980, .6], [1200, .7], [1620, .7]]);

// ── ДОСПЕХ ОТОЗВАЛСЯ ──

/** @type {Way} */
export const mail = timed((w) => {
  const { S, F, hi: g, me: p, k } = w, T = thingOf(w).tone, N = Math.max(5, Math.round(p.w / (22 * k))), W = p.w / N, H = p.h * .66 + 6 * k, IN = 36, HIT = 760, OFF = 1090, steel = ['#f2f6fb', '#a9b6c6', '#5a6576'], [ax, ay] = above(w, p.x - p.w * .2, p.y, 90), hx = p.x - p.w * .2, a = Math.atan2(p.y - ay, hx - ax), hit = once(), i0 = Math.round((hx - p.l) / W);
  const clack = beats(Array.from({ length: N }, (_, i) => 130 + i * IN), (i) => { burst(w, p.l + W * (i + .5), p.t + 2, 5, 'steel', 140, { life: rnd(.12, .28) }); }), open = beats(Array.from({ length: N }, (_, i) => OFF + i * 24), (i) => { if (i % 2) burst(w, p.l + W * (i + .5), p.t, 3, 'steel', 110, { life: .2 }); });
  return { ms: 1430, begin() { go(w, p, 100, 1100, (t) => ({ y: 1.6 * k * Math.sin(t / 11) * hump(t, 120, 160 + N * IN) * .7 + 7 * k * jolt(t, HIT, 110, 30), x: 5 * k * jolt(t, HIT, 100, 26), r: 1.2 * jolt(t, HIT, 100, 24) }), 80); }, step(t) {
    clack(t); open(t); const dx = 5 * k * jolt(t, HIT, 100, 26), dy = 7 * k * jolt(t, HIT, 110, 30);
    // удар: из-за верхнего левого края, гаснет о железо
    if (t > HIT - 210 && t < HIT) { const u = inn(part(t, HIT - 210, HIT), 1.2), x = mix(ax, hx, u), y = mix(ay, p.y - p.h * .3, u); line(g, [[x - Math.cos(a) * 120 * k * u, y - Math.sin(a) * 120 * k * u], [x, y]], [[9 * k, 'rgba(255, 226, 200, .18)'], [4.4 * k, 'rgba(255, 236, 214, .6)'], [1.8 * k, '#ffffff']]); }
    // два ряда внахлёст: нижний сдвинут на полпластины, верхний ложится на него
    for (const row of [1, 0]) for (let i = 0; i < N - row; i++) {
      const T0 = 40 + i * IN + (row ? 0 : 60), u = part(t, T0, T0 + 95), q = part(t, OFF + i * 24, OFF + 150 + i * 24); if (u <= 0 || q >= 1) continue; const far = Math.abs(i - i0), at0 = HIT + far * 38, ring = t > at0 ? Math.exp(-(t - at0) / 120) : 0, y = -mix(46 * k, 0, inn(u, 2)) + (t > at0 ? 7 * k * ring * Math.sin((t - at0) / 22) : 0) - 5 * k * jolt(t, T0 + 95, 40, 12);
      at(g, p.l + W * (i + .5 + row * .5) + dx, p.y + y + dy + (row ? p.h * .25 : -p.h * .2) - 26 * k * q, 0, 1, 1 - q, () => {
        const b = W * .64, pts = () => { g.beginPath(); g.moveTo(-b, -H / 2); g.lineTo(b, -H / 2); g.lineTo(b, H * .28); g.quadraticCurveTo(b * .7, H * .47, 0, H / 2); g.quadraticCurveTo(-b * .7, H * .47, -b, H * .28); g.closePath(); };
        g.globalAlpha = Math.min(1, u * 3); pts(); ink(g, wash(g, -b, 0, b, 0, [steel[0], steel[1], steel[1], steel[2]]), 1.8); if (T.id !== 'steel') { g.fillStyle = fade(T.deep, .34); g.fill(); } if (ring > .04) { pts(); g.fillStyle = fade('#ffffff', .6 * ring); g.fill(); }
        g.strokeStyle = 'rgba(255, 255, 255, .55)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-b + 3, -H / 2 + 4); g.lineTo(-b + 3, H * .26); g.stroke(); for (const z of [-.36, .16]) { g.beginPath(); g.arc(0, H * z, 2.5 * k, 0, TAU); ink(g, T.id === 'steel' ? steel[0] : T.lite, 1, steel[2]); }
      });
    }
    hit(t >= HIT, () => { burst(w, hx, p.y - p.h * .3, 40, 'steel', 420); burst(w, hx, p.y - p.h * .3, 12, T.spark, 240); shove(S, { x: hx, y: p.y }, { push: 13, far: 230 * w.f, ms: 340, skip: (e) => e === p.el }); blow(w, hx, p.y - p.h * .3, 4, 'dust', 130, 22 * k); });
  } };
}, [[0, .5], [600, .45], [740, .6], [760, 1], [860, .8], [1000, .36], [1100, .4], [1430, .5]]);
