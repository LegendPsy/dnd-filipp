// ПРИЗЫВ ЗВЕРЕЙ ЗНАКАМИ: приходит именно тот, кого позвали. Знак и походка зверя: ../star-kin.js, общее поведение: ../guests.js, вес и плитки: ./trace.js.
// Алексей 2026-12-27: «все, что относится к друидовским призывам животных… делаем вот в таком стиле… для каждого призыва свою».
//
// СЦЕНАРИИ (зверь у каждого призыва живёт по своей походке, а приходят они по-разному)
//  призыв животных — край плитки распускается на столько ниток, сколько зверей. Каждый дорисован, постоял, сделал своё и ушёл к «Призванным».
//  дух зверя — с плитки срывает листья, капли или перья, они сбиваются в вихрь, и из вихря нитка рисует один большой знак. С ним уходит и вихрь.
//  верный призыв — плитка героя упала и погасла. Вокруг неё из земли встают четыре знака, головами к ней; разом подались, и плитка поднялась и загорелась. Ушли.
//  дикий спутник — роса со всех плиток сбегается к нажатой, капля за каплей рисует маленького зверя; он отряхнулся и убежал.
//  гигантские насекомые — из-под плитки выбрались маленькие. Толчок, ещё толчок, третий: каждый раз они больше, и лист под ними просел сильнее.
//  спутник следопыта — свист: воздух от плитки. Зверь уже нарисован, он прибегает из-за края своей походкой, тормозит у плитки, делает своё и уходит.
//  первобытный зверь — дух места: у суши знак поднимается из земли, у моря выходит из волны, у неба падает с ветром сверху.
//  вернуть спутника — знак лежит серый, линия рваная. Удар сердца, ещё удар: линия срастается, загораются звёзды и цвет. Встал, отряхнулся, ушёл.
//  гончая дурного знамения — из-под плитки вытекла тень, из тени поднялся тёмный волк с горящими глазами. Рык, прыжок на соседнюю: она просела и дрожит.

import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { foe } from '../holds/first.js';
import { guest, sizeOf } from '../guests.js';
import { kinOf } from '../star-kin.js';
import { born, dusk, sign } from '../star-sign.js';
import { often, times, timed } from './circle1-draw.js';
import { hump, visit, weigh } from './trace.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Scene} Scene */
/** @typedef {import('../ways.js').Way} Way */
/** @typedef {ReturnType<typeof visit>} Visit */
/** @typedef {ReturnType<typeof guest>} Guest */
/** @typedef {{x: number, y: number}} Pt */

/** Кого призвали: столько знаков, сколько пришло (на листе помещается восемь); не выбрали — тот, кто приходит чаще. @param {World} w @param {string} dflt @param {number} [min] @returns {string[]} */
export function called(w, dflt, min = 1) {
  const l = /** @type {string[]} */ ([w.opts?.creature ?? []].flat()).filter((id) => kinOf(id)), r = l.length ? l : [dflt];
  while (r.length < min) r.push(r[r.length % Math.max(1, l.length || 1)]);
  return r.slice(0, 8);
}
/** Места для n знаков вокруг плитки. @param {World} w @param {number} n */
function places({ me, view: v, k }, n) {
  const cols = n === 1 ? 1 : n <= 4 ? 2 : n <= 6 && v.w > v.h ? 3 : v.w > v.h ? 4 : 2, rows = Math.ceil(n / cols), cell = Math.min((v.w - 20) / cols, (v.h - 40 * k) / rows, n === 2 ? 210 * k : n <= 4 ? 196 * k : 150 * k), W = cell * cols, H = cell * rows;
  const cx = clamp(me.x, v.l + W / 2 + 6, v.l + v.w - W / 2 - 6), cy = clamp(me.y, v.t + H / 2 + 8, v.t + v.h - H / 2 - 8);
  return { cell, at: Array.from({ length: n }, (_, i) => { const r = Math.floor(i / cols), m = Math.min(cols, n - r * cols); return { x: cx + (i % cols - (m - 1) / 2) * cell, y: cy + (r - (rows - 1) / 2) * cell }; }) };
}
/** Прошёл над плитками: ближние к дороге проседают и качаются. @param {World} w @param {Visit} V @param {Guest} Q @param {number} go @param {number} pow */
function brush(w, V, Q, go, pow) {
  const l = Array.from({ length: 25 }, (_, i) => ({ ...Q.road(i / 24), q: i / 24 }));
  for (const p of V.all) { let best = 1e9, o = l[0]; for (const u of l) { const d = Math.hypot(p.x - u.x, p.y - u.y); if (d < best) { best = d; o = u; } } const f = pow * Math.exp(-best / (70 * w.k)); if (f > .12) V.push(p, go + o.q * (Q.end - go), 460, (_, u) => { const z = weigh(u); return { y: 9 * f * z * w.k, r: (p.x < o.x ? 4 : -4) * f * z }; }); }
}
/** Куда уходят. @param {World} w @param {Visit} V */
const home = ({ view: v }, V) => V.goal?.p || { x: v.x, y: v.t + v.h + 40 };
/** Чем зверь пылит. @param {World} w @param {Guest} Q @param {Pt} to */
const kick = ({ F, k }, Q, to) => { const D = Math.hypot(to.x - Q.x, to.y - Q.y) || 1; for (let j = 9; j--;) F.puff('dust', Q.x + rnd(-.3, .3) * Q.Z.W, Q.y + Q.Z.H * .42, -(to.x - Q.x) / D * rnd(40, 160), rnd(-20, 30), 4 * k, rnd(12, 24) * k, rnd(.35, .6), { a: .5 }); };

/**
 * Стая: рождаются, живут, уходят. Общая для призывов, где звери приходят из плитки.
 * @param {World} w @param {string[]} ids @param {{from?: number, dt?: number, first?: number, step?: number, deep?: number, ramp?: string, scale?: (t: number) => number, size?: number, spots?: Pt[], cell?: number, pose?: (o: any, t: number, i: number, Q: Guest) => any, after?: (V: Visit, Q: Guest[]) => void}} [o]
 *   from — когда пошла нитка; first — когда первый начинает своё дело; step — через сколько следующий; scale — рост знака по времени
 */
export function herd(w, ids, { from = 40, dt, first, step, deep = .5, ramp = 'gold', scale, size, spots, cell: c0, pose, after } = {}) {
  const V = visit(w), n = ids.length, to = home(w, V), lay = places(w, n), at = spots || lay.at, cell = c0 || lay.cell, D = dt || (n === 1 ? 980 : 820), S0 = step ?? (n <= 2 ? 300 : n <= 4 ? 240 : 130), CALL = first ?? from + 180 + D + 110;
  const L = ids.map((id, i) => {
    const K = /** @type {import('../star-kin.js').Kin} */ (kinOf(id)), s = size || (n === 1 ? sizeOf(w, K.big) : cell * .86 * clamp(K.big ** .4, .78, 1.08)), call = CALL + i * S0, G = guest(w, id, { at: () => at[i], to, size: s, call, go: 0 }).G, go = call + Math.min(G.call, n > 4 ? 520 : 1e4) + (G.back ? 200 : 40);
    const place = (/** @type {number} */ W, /** @type {number} */ H) => (n > 1 || spots ? at[i] : { x: clamp(w.me.x, w.view.l + W / 2 + 10, w.view.l + w.view.w - W / 2 - 10), y: clamp(w.me.t - H / 2 + H * .12, w.view.t + H / 2 + 14, w.view.t + w.view.h - H / 2 - 10) });
    return { go, Q: guest(w, id, { at: place, to, size: s, call, go, n: i, side: i % 2 ? -1 : 1, still: i > 0 && ids.indexOf(id) !== i }) };
  });
  const END = Math.max(...L.map(({ Q }) => Q.end)); if (deep) dusk(w, V, 0, END, deep);
  L.forEach(({ Q, go }, i) => {
    const P = (/** @type {number} */ t) => { let o = Q.pose(t); if (scale && t < go) o = { ...o, z: (o.z ?? 1) * scale(t), y: (o.y ?? 0) + (1 - scale(t)) * Q.Z.H / 2 }; return pose ? pose(o, t, i, Q) : o; };
    born(w, V, Q.Z, { T: from + i * (n > 4 ? 45 : 100), dt: D, end: Q.end, pose: P, trail: [go + 20, Q.end] });
    Q.feel(V); brush(w, V, Q, go, .9 * clamp(Q.K.big, .5, 1.3) * (n > 4 ? .5 : 1)); V.at(go, () => kick(w, Q, to)); V.enter(Q.end - 20, ramp);
  });
  after?.(V, L.map((x) => x.Q));
  return { V, L, END };
}

/** Призыв животных. @type {Scene} */
export const packCall = timed((w) => {
  const { V, END } = herd(w, called(w, 'wolf', 2)); V.push(w.me, 0, 420, (q, u) => ({ x: Math.sin(u / 13) * 2 * (1 - q), sy: -.06 * Math.sin(q * Math.PI) })); return V.play(END + 240);
});

/** Что приносит дух места. @type {Record<string, {m: string, ramp: string, rgb: string}>} */
const LAND = { land: { m: 'dust', ramp: 'leaf', rgb: '178, 232, 150' }, water: { m: 'fog', ramp: 'ice', rgb: '140, 214, 240' }, sea: { m: 'fog', ramp: 'ice', rgb: '140, 214, 240' }, air: { m: 'snd', ramp: 'ice', rgb: '206, 230, 255' }, sky: { m: 'snd', ramp: 'ice', rgb: '206, 230, 255' } };
const landOf = (/** @type {string} */ id) => LAND[/(land|water|sea|air|sky)$/.exec(id)?.[1] || 'land'];

/** Дух зверя: вихрь листьев, капель или перьев. @type {Scene} */
export const spiritCall = timed((w) => {
  const id = called(w, 'bestial-spirit-land')[0], A = landOf(id), { F, me, k } = w, { V, L, END } = herd(w, [id], { from: 420, dt: 1040, ramp: A.ramp }), { Q, go } = L[0], N = 34;
  V.push(me, 0, 620, (q, u) => ({ x: Math.sin(u / 17) * 3 * Math.sin(q * Math.PI), y: -5 * Math.sin(q * Math.PI) * k, r: Math.sin(u / 40) * 2 * (1 - q) }));
  const bits = Array.from({ length: N }, (_, i) => ({ a: rnd(0, 6.28), r: rnd(.35, 1.05), h: rnd(-.5, .5), s: rnd(3, 6.4) * k, v: rnd(.8, 1.3), i }));
  // вихрь: поднялся с плитки, обернулся вокруг знака, уходит вместе с ним
  V.show(60, Q.end, (_, t) => {
    const g = w.hi, up = both(part(t, 60, 760)), o = Q.pose(t), z = o.z ?? 1, R = Q.Z.W * .62 * mix(1.15, .92, part(t, 760, go)) * z, X = mix(me.x, o.x, up), Y = mix(me.y, o.y, up), al = part(t, 60, 260) * (1 - part(t, Q.end - 120, Q.end)) * mix(1, .62, part(t, 900, 1500));
    for (const b of bits) {
      const a = b.a + t / 520 * b.v, d = Math.sin(a), x = X + Math.cos(a) * R * b.r, y = Y + b.h * Q.Z.H * .9 * z * up + d * R * .24 * b.r; g.save(); g.globalAlpha = al * (d < 0 ? .42 : .95); g.translate(x, y); g.rotate(a * 1.7 + b.i); g.scale(1, .45 + .55 * Math.abs(Math.sin(a * 2 + b.i))); const s = b.s * mix(1, .5, 1 - z);
      g.beginPath(); if (A.m === 'dust') { g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * .85, s, 0); g.quadraticCurveTo(0, s * .85, -s, 0); g.fillStyle = b.i % 3 ? `rgb(${A.rgb})` : '#f0e8a8'; } else if (A.m === 'fog') { g.arc(0, 0, s * .5, 0, 7); g.fillStyle = b.i % 3 ? `rgb(${A.rgb})` : '#ffffff'; } else { g.moveTo(-s * 1.5, 0); g.quadraticCurveTo(-s * .2, -s * .5, s * 1.4, 0); g.quadraticCurveTo(-s * .2, s * .34, -s * 1.5, 0); g.fillStyle = b.i % 3 ? `rgb(${A.rgb})` : '#ffffff'; } g.fill(); g.restore();
    }
    if (often(.5)) F.puff(A.m, X + rnd(-.5, .5) * R, Y + rnd(-.4, .5) * Q.Z.H * z, rnd(-60, 60), rnd(-50, 10), 5 * k, rnd(14, 28) * k, rnd(.4, .7), { a: .3 });
  });
  return V.play(END + 240);
});

/** Дикий спутник: роса рисует его каплями. @type {Way} */
export const wildFriend = timed((w) => {
  const id = called(w, 'cat')[0], { F, me, k } = w, { V, END } = herd(w, [id], { from: 520, dt: 900, size: sizeOf(w, .72) * .82, ramp: 'ice' });
  // капли бегут по щелям со всех плиток
  const src = V.all.filter((p) => V.dist(p) < 330 * k).slice(0, 10), drops = src.flatMap((p, i) => [0, 1].map((j) => ({ x: p.x + rnd(-.45, .45) * p.w, y: p.t + p.h - 2, T: 40 + i * 34 + j * 90, i })));
  for (const d of drops) { V.show(d.T, d.T + 460, (_, t) => { const q = inn(part(t, d.T, d.T + 460), 1.5), x = mix(d.x, me.x, q), y = mix(d.y, me.y, q) + Math.sin(q * Math.PI) * 14 * k, s = (3.4 - 1.2 * q) * k, a = Math.atan2(me.y - d.y, me.x - d.x), g = w.hi; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(196, 238, 255, .95)'; g.beginPath(); g.ellipse(0, 0, s * (1 + 1.3 * q), s, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(s * .3, -s * .35, s * .32, 0, 7); g.fill(); g.restore(); }); V.push(src[d.i], d.T, 300, (q) => ({ y: 2.4 * Math.sin(q * Math.PI) * k })); }
  V.at(520, () => { V.burst(me.x, me.y, 26, 'ice', 190); }); V.push(me, 480, 420, (_, u) => ({ sx: .04 * weigh(u), sy: -.08 * weigh(u), b: .4 * Math.exp(-u / 160) }));
  V.show(700, 1500, () => { if (often(.35)) F.dot('s', me.x + rnd(-.5, .5) * me.w, me.t, rnd(-10, 10), rnd(10, 40), { ramp: [[1, 'rgba(206, 240, 255, .9)']], r: 1.2 * k, life: .5, fall: 340 }); });
  return V.play(END + 240);
});

/** Верный призыв: четверо поднимают героя. @type {Way} */
export const faithfulCall = timed((w) => {
  const ids = called(w, 'wolf', 4).slice(0, 4), { me, k, view: v } = w, FALLEN = 380, LIFT = 2080, cell = clamp(Math.min(v.w * .42, v.h * .24), 118, 210), cx = clamp(me.x, v.l + cell + 4, v.l + v.w - cell - 4), cy = clamp(me.y, v.t + cell + 8, v.t + v.h - cell - 8), spots = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => ({ x: cx + a * cell * .52, y: cy + b * cell * .56 }));
  const { V, END } = herd(w, ids, { from: 420, dt: 800, first: 2420, step: 170, spots, cell, ramp: 'gold', pose: (o, t, i, Q) => { const q = hump(t, LIFT - 330, LIFT) - .8 * hump(t, LIFT, LIFT + 420), dx = me.x - Q.x, dy = me.y - Q.y; return { ...o, x: o.x + dx * .16 * q, y: o.y + dy * .16 * q, eyes: Math.max(o.eyes || 0, hump(t, LIFT - 360, LIFT + 320)) }; } });
  // герой упал: плитка рухнула и погасла, поднялась под их светом
  V.push(me, 0, LIFT + 560, (_, u) => { const d = inn(part(u, 0, 200), 2) * (1 - both(part(u, LIFT - 40, LIFT + 260))), z = weigh(u - 200) * (u > 200 ? 1 : 0), r = u > LIFT ? weigh(u - LIFT) : 0; return { y: (10 * d + 7 * z - 9 * r) * k, r: -4 * d, b: -.5 * d + .5 * hump(u, LIFT - 60, LIFT + 500), c: -.6 * d, sx: .03 * r, sy: .06 * r }; });
  V.at(200, () => V.dust(me.x, me.t + me.h, me.w, 14)); V.jump(200, me, .35); V.at(FALLEN, () => V.dust(me.x, me.t + me.h, me.w * .7, 6)); V.wave(LIFT, me, 13); V.spread(LIFT, w.F ? '255, 224, 150' : '');
  return V.play(END + 240);
});

/** Гигантские насекомые: растут толчками. @type {Scene} */
export const giantBugs = timed((w) => {
  const ids = called(w, 'giant-spider', 1), n = ids.length > 1 ? Math.min(ids.length, 6) : ({ 'giant-centipede': 6, 'giant-wasp': 5 }[ids[0]] || (ids[0] === 'giant-scorpion' ? 1 : 3)), l = Array.from({ length: n }, (_, i) => ids[i % ids.length]), GROW = [1240, 1620, 2000];
  const scale = (/** @type {number} */ t) => .34 + GROW.reduce((a, T) => { const q = part(t, T, T + 210); return a + .22 * (q < 1 ? both(q) * (1 + .5 * Math.sin(q * Math.PI)) : 1); }, 0);
  const { V, L, END } = herd(w, l, { from: 40, dt: 760, first: 2360, step: n > 4 ? 90 : 170, scale });
  V.push(w.me, 0, 520, (q, u) => ({ x: Math.sin(u / 11) * 2.6 * (1 - q), y: -3 * Math.sin(q * Math.PI * 3) }));
  GROW.forEach((T, i) => { V.jump(T + 90, w.me, .26 + .2 * i); V.roar(T, 260, .34 + .2 * i); V.at(T + 60, () => { for (const { Q } of L) for (let j = n > 3 ? 4 : 8; j--;) w.F.puff('dust', Q.x + rnd(-.3, .3) * Q.Z.W * scale(T + 200), Q.y + Q.Z.H * .5, rnd(-120, 120), rnd(-60, -5), 4 * w.k, rnd(10, 22) * w.k, rnd(.3, .55), { a: .5 }); }); });
  return V.play(END + 240);
});

/** Зверь прибегает из-за края своей походкой, стоит, делает своё, уходит. @param {World} w @param {string} id @param {{T: number, ms: number, size?: number, deep?: number}} o */
function runIn(w, id, { T, ms, size, deep = .42 }) {
  const V = visit(w), { me, view: v } = w, K = /** @type {import('../star-kin.js').Kin} */ (kinOf(id)), s = size || sizeOf(w, K.big), to = home(w, V), side = me.x < v.x ? 1 : -1, place = (/** @type {number} */ W, /** @type {number} */ H) => ({ x: clamp(me.x, v.l + W / 2 + 10, v.l + v.w - W / 2 - 10), y: clamp(me.t - H / 2 + H * .12, v.t + H / 2 + 14, v.t + v.h - H / 2 - 10) });
  const G = guest(w, id, { at: place, to, size: s, call: 0, go: 1 }).G, CALL = T + ms + 260, go = CALL + G.call + (G.back ? 200 : 60), Q = guest(w, id, { at: place, to, size: s, call: CALL, go });
  const far = { x: side > 0 ? v.l + v.w + Q.Z.W * .7 : v.l - Q.Z.W * .7, y: Q.y - v.h * .1 }, In = guest(w, id, { at: () => far, to: { x: Q.x, y: Q.y }, size: s, call: 1e7, go: T, ms, small: 1 }), STOP = T + ms;
  dusk(w, V, 0, Q.end, deep);
  V.show(T, Q.end, (_, t) => {
    const g = w.hi, coming = t < STOP, P = coming ? In : Q, o = P.pose(t);
    if (!coming) { const z = weigh(t - STOP); o.x += -side * 13 * Math.max(0, z) * w.k; o.sy = (o.sy ?? 1) - .06 * Math.max(0, z); o.sx = (o.sx ?? 1) + .04 * Math.max(0, z); }
    w.F.light(w.lo, o.x, o.y, Math.max(Q.Z.W, Q.Z.H) * .7 * (o.z ?? 1), .2 * (o.a ?? 1), Q.K.rgb);
    if (t > T + 60 && (coming || t > go + 20)) for (const b of [150, 100, 50]) if (t - b > (coming ? T : go)) { const q = P.pose(t - b); P.Z.draw(g, { ...q, a: (q.a ?? 1) * (.34 - b / 600), fill: 0, link: 0, sky: 0 }); }
    P.Z.draw(g, o);
  });
  In.feel(V); V.at(STOP, () => V.dust(Q.x, Q.y + Q.Z.H * .44, Q.Z.W, 14)); V.wave(STOP, Q, 9 * clamp(K.big, .6, 1.4)); Q.feel(V); brush(w, V, Q, go, .9); V.at(go, () => kick(w, Q, to)); V.enter(Q.end - 20, 'gold');
  return { V, Q, STOP, CALL, go, END: Q.end };
}

/** Спутник следопыта: свистнул, прибежал. @type {Way} */
export const rangerFriend = timed((w) => {
  const { F, me, k } = w, { V, END } = runIn(w, called(w, 'wolf')[0], { T: 520, ms: 900 }), side = V.side;
  // два свиста: плитка подаётся, воздух уходит в сторону, откуда ждут
  for (const T of [40, 260]) { V.push(me, T, 260, (q) => ({ x: -side * 5 * Math.sin(q * Math.PI) * k, sx: -.03 * Math.sin(q * Math.PI) })); V.show(T, T + 150, () => { for (let i = times(4); i--;) F.puff('snd', me.x + side * me.w * .4, me.y + rnd(-.2, .2) * me.h, side * rnd(300, 620) * k, rnd(-70, 70), 4 * k, rnd(16, 34) * k, rnd(.35, .55), { a: .4 }); }); }
  return V.play(END + 240);
});

/** Первобытный зверь: дух суши, моря или неба. @type {Way} */
export const primalCall = timed((w) => {
  const id = called(w, 'beast-of-the-land')[0], kind = /(land|sea|sky)$/.exec(id)?.[1] || 'land', A = LAND[kind], { F, me, view: v, k } = w;
  const UP = 1180, { V, L, END } = herd(w, [id], { from: 260, dt: 980, ramp: A.ramp, pose: (o, t, _, Q) => { const q = 1 - out(part(t, 440, UP), 2.2); if (!q) return o; return kind === 'land' ? { ...o, y: o.y + Q.Z.H * .5 * q } : kind === 'sea' ? { ...o, y: o.y + Q.Z.H * .36 * q, turn: .1 * Math.sin(t / 130) * q } : { ...o, y: o.y - (Q.y - v.t + Q.Z.H * .3) * q, x: o.x + 40 * k * q }; } }), { Q } = L[0], floor = Q.y + Q.Z.H / 2;
  if (kind === 'land') { for (const T of [120, 380, 640]) { V.jump(T, me, .22); V.at(T, () => { for (let i = 14; i--;) F.spark(Q.x + rnd(-.5, .5) * Q.Z.W, floor, rnd(-90, 90), rnd(-260, -60), i % 3 ? 'leaf' : 'gold', { life: rnd(.4, .8), fall: 520 }); V.dust(Q.x, floor, Q.Z.W, 12); }); } V.show(260, UP, () => { for (let i = times(2); i--;) F.puff('dust', Q.x + rnd(-.5, .5) * Q.Z.W, floor, rnd(-50, 50), rnd(-70, -10), 5 * k, rnd(16, 30) * k, rnd(.4, .7), { a: .5 }); }); }
  if (kind === 'sea') V.show(120, UP + 500, (_, t) => {
    const g = w.hi, a = both(part(t, 120, 360)) * (1 - both(part(t, UP, UP + 500))), W = Q.Z.W * 1.25; g.save(); g.globalAlpha = a; g.lineCap = 'round';
    for (let j = 0; j < 3; j++) { const y = floor - (10 - j * 9) * k - 16 * k * both(part(t, 120, 700)) * (1 - j * .3); g.beginPath(); for (let i = 0; i <= 26; i++) { const u = i / 26, x = Q.x + (u - .5) * W, Y = y + Math.sin(u * 13 + t / 150 + j * 1.9) * 6 * k * Math.sin(u * Math.PI); if (i) g.lineTo(x, Y); else g.moveTo(x, Y); } g.strokeStyle = `rgba(${A.rgb}, ${.35 + .2 * j})`; g.lineWidth = (5 - j) * k; g.stroke(); g.strokeStyle = 'rgba(248, 254, 255, .9)'; g.lineWidth = 1.5 * k; g.stroke(); } g.restore();
    if (often(.8)) F.dot('s', Q.x + rnd(-.5, .5) * W, floor - 16 * k, rnd(-60, 60), rnd(-190, -50), { ramp: [[1, 'rgba(206, 240, 255, .95)']], r: rnd(1, 2) * k, life: rnd(.35, .7), fall: 520 });
  });
  if (kind === 'sky') { V.fly(60, 760, { pow: .8, from: V.side }); V.at(UP - 40, () => { V.dust(Q.x, floor, Q.Z.W, 14); }); V.wave(UP - 30, Q, 13); V.plumes(UP, 5, { x: Q.x, t: Q.y }, A.rgb); }
  return V.play(END + 240);
});

/** Вернуть спутника. @type {Way} */
export const friendBack = timed((w) => {
  const id = called(w, 'beast-of-the-land')[0], V = visit(w), { me, view: v, k } = w, K = /** @type {import('../star-kin.js').Kin} */ (kinOf(id)), size = sizeOf(w, K.big), to = home(w, V), BEAT = [900, 1480], RISE = 1760, CALL = 2380;
  const place = (/** @type {number} */ W, /** @type {number} */ H) => ({ x: clamp(me.x, v.l + W / 2 + 10, v.l + v.w - W / 2 - 10), y: clamp(me.t - H / 2 + H * .12, v.t + H / 2 + 14, v.t + v.h - H / 2 - 10) }), G = guest(w, id, { at: place, to, size, call: 0, go: 1 }).G, go = CALL + G.call + (G.back ? 200 : 60), Q = guest(w, id, { at: place, to, size, call: CALL, go }), dead = sign(K.sign, size, { f: Q.f, rgb: '150, 150, 164', k: k });
  dusk(w, V, 0, Q.end, .56);
  V.show(60, Q.end, (_, t) => {
    const g = w.hi, heal = .5 * both(part(t, BEAT[0], BEAT[0] + 260)) + .5 * both(part(t, BEAT[1], BEAT[1] + 260)), up = both(part(t, RISE, RISE + 420)), beat = BEAT.reduce((a, T) => a + hump(t, T, T + 300), 0), o = Q.pose(t), lie = 1 - up;
    const P = { ...o, y: o.y + Q.Z.H * .2 * lie, turn: (o.turn || 0) + .5 * lie, sy: (o.sy ?? 1) * (1 - .22 * lie), z: (o.z ?? 1) * (1 + .05 * beat), a: (o.a ?? 1) * both(part(t, 60, 520)) }, c = 1 - heal;
    if (heal < 1) dead.draw(g, { ...P, a: P.a * (1 - heal) * .9, crack: .75 * c + .01, link: 0, fill: .5, sky: 0 });
    if (heal > 0) { w.F.light(w.lo, P.x, P.y, Math.max(Q.Z.W, Q.Z.H) * .72 * (P.z ?? 1), (.2 + .3 * beat) * heal * P.a, K.rgb); if (t > go + 20) for (const b of [150, 100, 50]) if (t - b > go) { const q = Q.pose(t - b); Q.Z.draw(g, { ...q, a: (q.a ?? 1) * (.34 - b / 600), fill: 0, link: 0, sky: 0 }); } Q.Z.draw(g, { ...P, a: P.a * heal, crack: c > .02 ? .5 * c : 0, sky: heal, link: heal > .6 ? (heal - .6) / .4 : 0, eyes: Math.max(P.eyes || 0, hump(t, RISE - 60, RISE + 500)) }); }
  });
  V.push(me, 0, RISE + 300, (_, u) => { const d = both(part(u, 0, 300)) * (1 - both(part(u, RISE - 200, RISE + 200))); return { c: -.6 * d, b: -.3 * d }; });
  for (const T of BEAT) { V.jump(T, Q, .22); V.push(me, T, 320, (_, u) => ({ sx: .04 * weigh(u), sy: .08 * weigh(u), b: .5 * Math.exp(-u / 110) })); V.at(T, () => V.burst(Q.x, Q.y, 18, 'leaf', 200)); }
  V.at(RISE + 380, () => V.dust(Q.x, Q.y + Q.Z.H * .46, Q.Z.W, 12)); Q.feel(V); brush(w, V, Q, go, .9); V.at(go, () => kick(w, Q, to)); V.enter(Q.end - 20, 'gold'); return V.play(Q.end + 240);
});

/** Гончая дурного знамения: тень поднялась волком. @type {Way} */
export const omenCall = timed((w) => {
  const V = visit(w), { F, lo, me, view: v, k } = w, C = '186, 150, 255', size = sizeOf(w, 1.15), Z0 = sign('wolf-head', size), p = foe(w, 120), f = p.x < me.x ? -1 : 1, Z = sign('wolf-head', size, { f, rgb: C, k }), x = clamp(me.x, v.l + Z0.W / 2 + 10, v.l + v.w - Z0.W / 2 - 10), y = clamp(me.t - Z0.H * .36, v.t + Z0.H / 2 + 14, v.t + v.h - Z0.H / 2 - 10), UP = 1180, HOWL = 1500, LEAP = 2360, LAND = 2700, END = 3340;
  dusk(w, V, 0, END, .62);
  const pose = (/** @type {number} */ t) => { const q = out(part(t, 260, UP), 1.8), open = Math.max(hump(t, HOWL - 80, HOWL + 700) ** .6, hump(t, LEAP - 40, LAND + 260)), l = part(t, LEAP, LAND), e = inn(l, 1.35), back = hump(t, LEAP - 260, LEAP + 40), sink = inn(part(t, LAND + 380, END), 1.5), sh = hump(t, HOWL, HOWL + 620) * Math.sin(t / 10); return { x: mix(x, p.x, e) - f * 14 * back * k + 2.4 * sh * k, y: mix(y, p.y, e) - Math.sin(l * Math.PI) * 70 * k + Z.H * .42 * (1 - q) + Z.H * .34 * sink, open, turn: .22 * (e - .3) * (l > 0 && l < 1 ? 1 : 0) + .02 * sh, z: (1 + .07 * open) * mix(1, .82, e), a: both(part(t, 260, 620)) * (1 - both(part(t, END - 260, END))), fill: 1.5, link: 0, sky: 1, eyes: .5 + .5 * hump(t, UP - 200, HOWL + 500) }; };
  // лужа тени вытекла из-под плитки и осталась под зверем
  V.show(0, END, (_, t) => { const o = pose(t), a = both(part(t, 0, 420)) * (1 - both(part(t, END - 300, END))), W = Z.W * .75 * both(part(t, 0, 700)), X = t < LEAP ? x : o.x, Y = (t < LEAP ? y : p.y) + Z.H * .42; for (let i = times(3.4 * a); i--;) F.puff('smoke', X + rnd(-1, 1) * W * .7, Y + rnd(-10, 10) * k, rnd(-46, 46), rnd(-46, -4), 8 * k, rnd(22, 46) * k, rnd(.5, .9), { a: .5 }); F.light(lo, X, Y, W, .16 * a, C); });
  V.show(200, END, (_, t) => { const o = pose(t); if (t > LEAP + 30 && t < LAND + 160) for (const b of [130, 85, 40]) { const q = pose(t - b); Z.draw(w.hi, { ...q, a: (q.a ?? 1) * (.32 - b / 600), fill: 0, sky: 0, eyes: 0 }); } Z.draw(w.hi, o); if (often(.6)) for (const [a, b] of Z.crumbs(1, o)) F.puff('smoke', a, b, rnd(-20, 20), rnd(-60, -20), 3 * k, rnd(10, 20) * k, rnd(.4, .7), { a: .4 }); });
  V.push(me, 0, UP, (q) => ({ y: 5 * Math.sin(q * Math.PI) * k, b: -.35 * Math.sin(q * Math.PI) })); V.roar(HOWL, 640, 1.1, { x, y }); V.push(p, LAND, END - LAND, (_, u) => ({ y: 15 * weigh(u) * k + 4 * k * (1 - part(u, 300, END - LAND)), sy: -.12 * Math.max(0, weigh(u)), x: Math.sin(u / 9) * 1.6 * (1 - part(u, 0, END - LAND)), b: -.3 * (1 - part(u, 300, END - LAND)) }));
  V.jump(LAND, p, .8); V.at(LAND, () => { V.dust(p.x, p.t + p.h, p.w, 14, 'smoke'); V.burst(p.x, p.y, 20, 'ice', 260); }); V.enter(END - 60, 'ice'); return V.play(END + 160);
});

