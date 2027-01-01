// СЦЕНЫ «ЗАКЛИНАНИЯ 7 И 8 КРУГА»: кто приходит. Небожитель, маген, стая из своих, иллюзорный дракон: все светящимися знаками (beast-calls.js, guests.js,
// star-dragon.js), своё здесь только то, откуда они берутся. Сценарии: в шапке spells78.js.
import { both, clamp, inn, mix, out, part, press, rnd } from '../kit.js';
import { put } from '../lens.js';
import { guest } from '../guests.js';
import { born, dusk } from '../star-sign.js';
import { STAR, dragonRise } from '../star-dragon.js';
import { called, herd } from './beast-calls.js';
import { often, timed, times } from './circle1-draw.js';
import { cards, tone } from './spells3a-kit.js';
import { clear } from './redo2.js';
import { ready } from './redo2-rolls.js';
import { chips, crowd, hold, once, spray, TAU } from './spells6a-kit.js';
import { drain, field } from './spells78-kit.js';
import { GLORY, MERC, SHADE_SMOKE } from './spells78-lens.js';
import { visit } from './trace.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('../holds/world.js').Scene} Scene */
/** @typedef {import('../ways.js').Way} Way */

/** @type {Scene} */
export const celestial = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, OPEN = [160, 900], q = clear(v.w, v.h, 380000), H = v.h, { V, L, END } = herd(w, called(w, 'pegasus').slice(0, 1), { from: 760, deep: .34 }), { Q } = L[0], C = [clamp(Q.x, v.l, v.l + v.w) - v.l, Math.min(H, Q.y - v.t + 30 * k)], one = once();
  // облака сошлись у верха, разошлись, и столб света встал там, где нитка рисует гостя
  V.at(0, () => { ready(GLORY); press(S, me.el, .5); });
  V.show(0, END, (_, t) => { const cl = both(part(t, 0, 420)) * (1 - both(part(t, END - 640, END - 80))), op = .62 * both(part(t, OPEN[0], OPEN[1])), pw = hold(t, OPEN[0], OPEN[1], END - 700, END - 120); field(w, g, GLORY, q(t), { C, OP: Math.max(.03, op), PW: pw * .8, t: t / 1000, CL: cl, CO: [1, .88, .62] });
    for (let i = times(1.8 * pw * w.f); i--;) { const a = rnd(-.5, .5) * op; F.spark(v.l + C[0] + a * H * .6 * rnd(.3, 1), v.t + rnd(.1, .8) * H, rnd(-10, 10), rnd(10, 46) * k, 'gold', { fall: 4, life: rnd(.7, 1.3), len: .002, r: rnd(.6, 1.5) }); } one('p', pw > .9, () => press(S, me.el, .3)); });
  V.push(me, OPEN[0], 900, (e) => ({ y: 4 * k * Math.sin(e * Math.PI), b: .5 * Math.sin(e * Math.PI) }));
  return V.play(END + 200, '255, 226, 160');
});

/** Ртуть поднялась из плитки каплей, вытянулась, и из неё нитка рисует магена. @param {string} id @param {string} rgb @param {string} c @returns {Way} */
const magen = (id, rgb, c) => timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, { V, L, END } = herd(w, [`${id}-magen`], { from: 620, ramp: c }), { Q } = L[0], W = 150 * k, H = Math.min(190 * k, me.y - v.t + 90 * k), X = me.x - W / 2, Y = me.y + 30 * k - H, G = new Float32Array(32), q = clear(W, H, 60000);
  V.at(0, () => { ready(MERC); press(S, me.el, .7); });
  V.show(0, 1240, (_, t) => { const up = out(part(t, 60, 640), 1.6), thin = both(part(t, 640, 1200)), y0 = H - 30 * k, top = Math.min(H * .6, 96 * k) * up; for (let i = 0; i < 6; i++) { const u = i / 5, r = (15 - 6 * u + 7 * (i === 5 ? 1 : 0)) * k * (1 - thin) * Math.min(1, up * 1.4); G.set([W / 2 + Math.sin(t / 120 + u * 4) * 5 * k * u, y0 - top * u, r, r * (1.1 - .1 * u)], i * 4); } put(g, MERC, X, Y, W, H, q(t), { G, K: 11 * k, VT: [0, 0, 0, 0], LV: 0, t: t / 1000, AL: 1, WARM: 0 }); F.light(w.lo, me.x, me.y - top, 70 * k, .4 * up * (1 - thin), rgb); if (thin > 0 && thin < 1 && often(2)) F.dot('s', me.x + rnd(-8, 8), me.y - rnd(0, top), 0, 0, { ramp: [[.4, '#ffffff'], [1, `rgb(${rgb})`]], r: rnd(1, 2.4) * k, life: .5, fall: 0, drag: 3, to: { x: Q.x, y: Q.y, k: 30 } }); });
  V.at(180, () => spray(F, me.x, me.t, -Math.PI / 2, 1, 14, 200 * k, c)); V.wave(120, me, 6, [me]); return V.play(END + 200, rgb);
});
export const magenDemos = magen('demos', '210, 222, 240', 'ice'), magenGalvan = magen('galvan', '130, 200, 255', 'elec'), magenHypnos = magen('hypnos', '226, 140, 255', 'psy');

const SHAPES = ['wolf', 'brown-bear', 'eagle', 'elk', 'tiger', 'giant-owl', 'boar', 'crab'];
/** @type {Scene} */
export const animalShapes = timed((w) => {
  const { S, F, lo, k, view: v, me } = w, V = visit(w), size = clamp(me.w * .74, 84 * k, 132 * k), all = [me]; for (const p of crowd(w, 12, 460)) if (all.length < 6 && all.every((x) => Math.hypot(x.x - p.x, x.y - p.y) > size * .96)) all.push(p); const side = all.slice(1), ids = [w.opts?.creature ?? []].flat().filter(Boolean), one = once(), END = 3700, BACK = END - 520;
  dusk(w, V, 0, END, .42); V.at(0, () => press(S, me.el, .6));
  all.forEach((p, i) => { const T = 80 + i * 130, id = String(ids[i % Math.max(1, ids.length)] || SHAPES[i % SHAPES.length]), H0 = size * .9, y = clamp(p.y, v.t + H0 * .5 + 4, v.t + v.h - H0 * .5 - 4), Q = guest(w, id, { at: () => ({ x: p.x, y }), to: { x: p.x + (i % 2 ? -1 : 1), y }, size, call: T + 1380, go: 1e6, n: i, side: 1, still: i > 1 });
    // плитка сжалась в горсть света, из неё нитка рисует зверя; потом знак распускается, и плитка снова на месте
    V.push(p, T, BACK + 420 - T + i * 30, (_, u) => { const t = T + u, a = inn(part(t, T, T + 300), 1.7), b = out(part(t, BACK + i * 30, BACK + 300 + i * 30), 2), z = a * (1 - b), pop = Math.sin(part(t, BACK + 180 + i * 30, BACK + 420 + i * 30) * Math.PI); return { sx: -.98 * z + .05 * pop, sy: -.98 * z + .08 * pop, r: (i % 2 ? 1 : -1) * 16 * z, b: .8 * a * (1 - part(t, T + 300, T + 500)) }; });
    const pose = (/** @type {number} */ t) => { const o = Q.pose(t), e = inn(part(t, BACK - 60 + i * 30, BACK + 220 + i * 30), 1.8); return { ...o, z: (o.z ?? 1) * mix(1, .12, e), a: (o.a ?? 1) * (1 - part(e, .5, 1)) }; };
    const at = { ...w, me: p }; born(/** @type {World} */ (at), V, Q.Z, { T: T + 60, dt: 760, end: BACK + 240 + i * 30, pose }); Q.feel(V);
    V.at(T + 280, () => { spray(F, p.x, p.y, 0, Math.PI, 16, 210 * k, 'gold', { fall: 0, ramp: [[.35, '#ffffff'], [1, `rgb(${Q.Z.rgb})`]] }); }); V.at(BACK + 200 + i * 30, () => { spray(F, p.x, p.y, 0, Math.PI, 14, 200 * k, 'gold', { ramp: [[.35, '#ffffff'], [1, `rgb(${Q.Z.rgb})`]] }); V.dust(p.x, p.t + p.h, p.w, 8); }); });
  // друидская сила бежит от него к каждому
  V.show(60, 900, (_, t) => { side.forEach((p, i) => { const u = part(t, 60 + i * 110, 400 + i * 130); if (u <= 0 || u >= 1) return; const X = mix(me.x, p.x, u), Y = mix(me.y, p.y, u) - Math.sin(u * Math.PI) * 24 * k; F.light(lo, X, Y, 30 * k, .6, '170, 236, 150'); for (let j = times(2); j--;) F.spark(X, Y, rnd(-40, 40), rnd(-50, 20), 'leaf', { fall: 60, life: .4 }); one(i, u > .9, () => {}); }); });
  const P = V.play(END + 100, '180, 236, 160'), step = P.step; P.step = (t, o) => { step.call(P, t, o); drain(w, o, me.x, me.y, v.w * .36, 80 * k, '#b8f09a', 3); }; return P;
});

/** @type {Scene} */
export const illusoryDragon = timed((w) => {
  const { F, lo, hi: g, me, view: v, k } = w, V = visit(w), id = String([w.opts?.type ?? w.opts?.way ?? 'fire'].flat()[0]), m = STAR[/** @type {keyof typeof STAR} */ (id)] ? id : id === 'necro' ? 'necro' : 'fire', rgb = { ...STAR, necro: '196, 160, 240' }[m] || STAR.fire, CO = rgb.split(',').map((x) => Number(x) / 255), q = clear(v.w, v.h * .8, 260000);
  const END = dragonRise(w, V, { m, rgb, T: 420, breath: false, home: true }), s = clamp(v.w * .0015, .44, .8), W = 250 * s, H = 105 * s, cx = clamp(me.x, v.l + W, v.l + v.w - W), above = me.t - v.t > H * 2 + 10, cy = above ? me.t - H - 8 * k : Math.min(v.t + v.h - H, me.t + me.h + H + 14 * k);
  // тени стекаются со всего листа, и дракон встаёт из них; он не настоящий, сквозь него видно
  V.show(0, END, (_, t) => { const a = both(part(t, 120, 900)) * (1 - both(part(t, END - 700, END - 120))); if (a > .01) put(lo, SHADE_SMOKE, v.l, v.t, v.w, v.h, q(t), { C: [cx - v.l, cy - v.t], RR: [W * mix(1.9, 1.15, both(part(t, 100, 1300))), H * mix(2.6, 1.5, both(part(t, 100, 1300)))], t: t / 1000, AL: a, CO }); if (a > .01) { g.save(); g.globalAlpha = .55; put(g, SHADE_SMOKE, v.l, v.t, v.w, v.h, q(t) * .8, { C: [cx - v.l, cy - v.t], RR: [W * 1.2, H * 1.35], t: t / 1000 + 9, AL: a, CO }); g.restore(); }
    if (t < 900) for (let i = times(4 * w.f); i--;) { const b = rnd(0, TAU), r = rnd(120, 300) * k, X = cx + Math.cos(b) * r, Y = cy + Math.sin(b) * r, l = rnd(.4, .6); F.puff('necro', X, Y, -Math.cos(b) * r / l * 1.4, -Math.sin(b) * r / l * 1.4, 7 * k, rnd(14, 26) * k, l, { a: .4, lo: true }); } });
  // страх: кто рядом, тот пятится и дрожит, пока он не ушёл
  cards(w).forEach((p, i) => { const d = Math.hypot(p.x - cx, p.y - cy) || 1; if (d > 420 * k) return; const T = 1500 + d * .6, f = clamp(1.3 - d / (360 * k), .3, 1) * k, ms = END - 500 - T; V.push(p, T, ms, (_, u) => { const z = both(part(u, 0, 180)) * (1 - both(part(u, ms - 420, ms))), tr = Math.exp(-u / 900) + .35; return { x: (p.x - cx) / d * 26 * f * z + Math.sin(u / 10 + i) * 2 * tr * z, y: (p.y - cy) / d * 22 * f * z + Math.cos(u / 12 + i) * 1.4 * tr * z, sx: -.07 * z, sy: -.09 * z }; }); tone(w, p, T, END - 300, 'brightness(.72) saturate(.6)', .15, .8); });
  V.wave(1420, { x: cx, y: cy }, 14, [me], 170); V.at(1420, () => chips(F, cx, cy + H, 6, 160 * k, ['#8f86b8', '#4a4468', ''], 3 * k));
  return V.play(END + 60, rgb);
});
