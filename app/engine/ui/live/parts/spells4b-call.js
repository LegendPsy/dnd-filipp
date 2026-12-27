// СЦЕНЫ С ТЕМИ, КОГО ПОЗВАЛИ: демон, насекомые, конструкт, гончая, страж, скакун. 4 круг, половина вторая. Сценарии словами: spells4b.js.
import { clamp, part, mix, inn, out, both, rnd, press, shove } from '../kit.js';
import { tug } from '../holds/world.js';
import { foe, round, some } from '../holds/first.js';
import { often, timed, times } from './circle1-draw.js';
import { at, hash, ink, pop, print, TAU } from './druid-draw.js';
import { gale } from './spells1b-draw.js';
import { hound, line } from './spells2a-draw.js';
import { coin } from './spells2c-draw.js';
import { ember } from './spells3b-draw.js';
import { behind, cards, dust, dye, go, hump, near, once, pic } from './spells3b-kit.js';
import { bulwark, casket, centipede, chest, demon, golem, inky, mote, moteOf, mount, orb, REALM, run, scorpion, sentinel, spider, STUFF, talons, wasp, wash, whistle } from './spells4b-draw.js';

/** @typedef {import('../holds/world.js').Scene} Scene */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('../ways.js').Way} Way */
/** @typedef {import('./spells3b-kit.js').P} P */
/** Кого позвали. @param {import('../holds/world.js').World} w @returns {string[]} */
const who = (w) => /** @type {string[]} */ ([w.opts?.creature].flat().filter(Boolean));
/** Сосед сбоку: до него дотянется удар вправо или влево. Плитки одним столбцом: берём обычного соседа. @param {import('../holds/world.js').World} w @param {number} far */
export const beside = (w, far) => near(w, w.me).find((p) => Math.abs(p.x - w.me.x) > w.me.w * .5) || foe(w, far);
/** Удар в землю: плитка просела, соседей качнуло, пыль. @param {import('../holds/world.js').World} w @param {number} x @param {number} y @param {number} b @param {number} push */
const thud = (w, x, y, b, push) => { dust(w, x, y, b, 12); shove(w.S, { x, y }, { push, far: 210 * w.k, list: cards(w).map((p) => p.el) }); };

/** @type {Record<string, import('../../roll-fx/stage.js').Fx['puff'] extends (m: infer M, ...a: any[]) => any ? M : string>} */
const BREATH = { fire: 'fire', ice: 'cold', mud: 'dust', steam: 'fog', dust: 'dust' };
/** @type {Scene} */
export const minorElementals = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, got = who(w), kinds = (got.length ? got.map(moteOf) : ['fire', 'ice', 'mud', 'steam']).slice(0, 8), N = kinds.length, ms = 1660, s = (N > 5 ? 36 : N > 2 ? 44 : 56) * k, KNOCK = [60, 150, 240], ALL = 1330;
  const RX = Math.min(me.w * .5 + s * .55, v.w * .5 - s * .6), RY = me.h * .5 + s * .3, cy = clamp(me.y + s * .4, v.t + s * 1.25 + RY, v.t + v.h - RY - 8), cx = clamp(me.x, v.l + RX + s * .5, v.l + v.w - RX - s * .5), popped = kinds.map(() => once()), stamped = once(), dancers = near(w, me).slice(0, 5);
  const born = (/** @type {number} */ i) => 260 + i * (N > 5 ? 55 : 85), a0 = (/** @type {number} */ i) => -Math.PI / 2 + (i + .5) / N * TAU;
  return { ms, begin() {
    // в плитку стучат снизу, потом она пританцовывает вместе с ними
    go(w, me, 0, ms + 120, (t) => { let y = 0, r = 0; for (const [i, T] of KNOCK.entries()) { y -= 9 * hump(t, T, T + 80); r += (i % 2 ? 2 : -2) * hump(t, T, T + 80); } return { y: y - 5 * Math.abs(Math.sin(t / 105)) * part(t, 620, 760) * (1 - part(t, ALL, ALL + 60)) + 8 * hump(t, ALL + 200, ALL + 330), r }; }, 110);
    for (const [i, p] of dancers.entries()) go(w, p, 640 + i * 30, ALL + 330, (t) => ({ y: -5 * Math.abs(Math.sin(t / 105)) * part(t, 660, 800) * (1 - part(t, ALL, ALL + 40)), r: 2 * Math.sin(t / 105) * part(t, 660, 800) * (1 - part(t, ALL, ALL + 60)) }), 50);
  }, step(t, o) {
    /** @type {{y: number, back: boolean, f: () => void}[]} */ const all = [];
    for (const [i, kind] of kinds.entries()) {
      const T = born(i), u = part(t, T, T + 260); if (u <= 0) continue; const a = a0(i) + both(part(t, 640, ALL)) * TAU * .62, X = cx + Math.cos(a) * RX, Y = cy + Math.sin(a) * RY, out0 = round(me, (a0(i) / TAU + .25 + 1) % 1, 0), jump = Math.sin(part(t, ALL, ALL + 230) * Math.PI) * 26 * k, fly = Math.sin(u * Math.PI) * 34 * k;
      const x = mix(out0[0], X, both(u)), y = mix(out0[1], Y, both(u)) - fly - jump, [px, py, q] = w.pull(x, y, o - i * 14); if (q >= 1) continue; const z = mix(.25, 1, pop(u)) * (1 - .85 * q), back = Math.sin(a) < -.05 && u >= 1 && o <= 0;
      popped[i](true, () => { for (let j = 0; j < 7; j++) F.puff(BREATH[kind], out0[0], out0[1], out0[2] * me.w * .5 + rnd(-60, 60), rnd(-90, 10), 4 * k, rnd(10, 18) * k, rnd(.25, .5), { a: .7, add: kind === 'fire' }); for (let j = 0; j < 6; j++) F.spark(out0[0], out0[1], rnd(-150, 150), rnd(-190, -30), kind === 'fire' ? 'fire' : kind === 'ice' ? 'ice' : 'steel', { life: rnd(.3, .5) }); });
      if (kind === 'fire') F.light(lo, px, py - s * .5, s * 1.1, .3 * z, '255, 150, 60');
      all.push({ y: Y, back, f: () => at(g, px, py, Math.sin(t / 105 + i) * .13 + q * 5 * (i % 2 ? 1 : -1), z, z, () => mote(g, kind, s, t / 58 + i * 2, t + i * 170, Math.max(part(t, ALL - 40, ALL + 60), u < 1 ? 1 : .5 + .5 * Math.sin(t / 105 + i * Math.PI)))) });
      if (u >= 1 && o <= 0 && often(.12)) F.puff(BREATH[kind], x, y - 3, rnd(-20, 20), rnd(-26, -4), 2.6 * k, rnd(6, 11) * k, rnd(.25, .45), { a: .5, add: kind === 'fire' });
    }
    for (const m of all.sort((a, b) => a.y - b.y)) if (m.back) behind(w, g, me, {}, m.f); else m.f();
    stamped(t > ALL + 225, () => { dust(w, cx, cy + RY, RX, 14); shove(S, me, { push: 9, far: 170 * k, list: cards(w).map((p) => p.el) }); });
  } };
});

/** @type {Scene} */
export const greaterDemon = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, ms = 1780, s = Math.min(44 * k, me.w * .3, v.h * .1), tall = s * 2.9, seat = clamp(me.t + 5, v.t + tall, v.t + v.h - 20), CIRCLE = 420, ROAR = 800, HIT = 1230, CHAIN = 1440, foeT = beside(w, 150), dir = Math.sign(foeT.x - me.x) || 1, d = 11 * k, roar = once(), hit = once(), snap = once(), claws = once();
  // кровь бежит кругом плитки с двух сторон и смыкается внизу: демон из круга выйти не может
  const trail = (/** @type {number} */ q, /** @type {number} */ e) => run(26, (u) => { const [x, y] = round(me, e > 0 ? u * .5 : 1 - u * .5, d); return /** @type {P} */ ([x, y]); }, q);
  const rise = (/** @type {number} */ t) => pop(part(t, CIRCLE, CIRCLE + 260)), sink = (/** @type {number} */ t) => 22 * k * out(part(t, CHAIN, CHAIN + 90), 2);
  return { ms, begin() {
    go(w, me, 0, ms + 200, (t) => ({ y: -5 * hump(t, CIRCLE - 40, CIRCLE + 130) + 7 * hump(t, CHAIN, CHAIN + 170), x: Math.sin(t / 13) * 2.4 * hump(t, ROAR - 40, ROAR + 300) + Math.sin(t / 15) * 1.6 * part(t, 200, CIRCLE) * (1 - part(t, CIRCLE, CIRCLE + 120)) }), 120);
    for (const p of cards(w)) { const a = Math.atan2(p.y - seat, p.x - me.x), D = Math.hypot(p.x - me.x, p.y - seat), T = ROAR + D * .35, f = 13 * Math.exp(-D / (300 * k)); go(w, p, T, T + 330, (t) => ({ x: Math.cos(a) * f * hump(t, T, T + 330) + Math.sin(t / 12) * 1.9 * hump(t, T, T + 330), y: Math.sin(a) * f * hump(t, T, T + 330) }), 34); dye(w, p, 'brightness(.72) saturate(.8)', 160, ms + 160, .25, .8); }
  }, step(t, o) {
    const ring = both(part(t, 40, CIRCLE)), end = 1 - part(o, 220, 460), hot = .5 + .5 * hump(t, HIT - 60, HIT + 200);
    if (end > 0) { F.light(lo, me.x, me.y, me.w * .8, .42 * ring * end * hot, '255, 60, 40'); g.save(); g.globalAlpha = end; for (const e of [-1, 1]) { const pts = trail(ring, e); line(g, pts, [[7 * k, '#2a0308'], [4.6 * k, '#a5121c'], [1.6 * k, '#ff6a5a']]); if (ring < 1) { const [x, y] = pts[pts.length - 1]; g.beginPath(); g.arc(x, y, 5.5 * k, 0, TAU); ink(g, '#d2202a', 1.4, '#2a0308'); } }
      // капли на круге: густые бусины, а не точки по линейке
      for (let i = 0; i < 9; i++) { const q = (i + .5) / 9, show = part(ring, Math.abs(q - .5) < .5 ? (q < .5 ? q * 2 : (1 - q) * 2) : 1, 1.02); if (show <= 0) continue; const [x, y, nx, ny] = round(me, q, d), r = (2.6 + 2.4 * hash(i)) * k * pop(show); g.beginPath(); g.arc(x + nx * me.w * .012, y + ny * me.h * .02, r, 0, TAU); ink(g, '#b5141f', 1.1, '#2a0308'); g.beginPath(); g.arc(x - r * .3, y - r * .3, r * .28, 0, TAU); g.fillStyle = '#ffb0a0'; g.fill(); } g.restore(); }
    const u = rise(t); if (u > 0) {
      const jaw = Math.max(both(part(t, ROAR - 90, ROAR)) * (1 - both(part(t, ROAR + 260, ROAR + 360))), .8 * hump(t, HIT - 160, HIT + 60)), bow = both(part(t, CHAIN + 60, CHAIN + 200)), lash = part(t, HIT - 190, HIT), back = both(part(t, HIT + 30, HIT + 210)), hy = seat + s * .1 + s * 2.7 * (1 - u) + sink(t) - jaw * s * .3, shake = Math.sin(t / 14) * 2.4 * jaw, [X, Y, q] = w.pull(me.x + shake, hy, o); if (q < 1) {
        const z = 1 - .88 * q, wall = me.x + dir * (me.w * .5 + d), draw = () => {
          at(g, X, Y, dir * (.08 * lash * (1 - back)) + q * 3, z, z, () => { demon(g, s, jaw, .5 + .5 * hot, bow);
            const c = part(t, CHAIN - 130, CHAIN); if (c > 0) { const w1 = s * mix(1.5, .72, inn(c, 2)); for (const [m, a, b] of [[0, Math.PI, TAU], [1, 0, Math.PI]]) { if (!m) continue; line(g, run(16, (j) => { const A = mix(a, b, j); return /** @type {P} */ ([Math.cos(A) * w1, s * .12 + Math.sin(A) * s * .24]); }), [[s * .2, '#3a1a04'], [s * .14, '#ffb63a'], [s * .05, '#fff6cf']]); for (let j = 0; j < 7; j++) { const A = .3 + j * .42; g.fillStyle = '#5a1008'; g.fillRect(Math.cos(A) * w1 - s * .02, s * .06 + Math.sin(A) * s * .24, s * .045, s * .12); } } } }); };
        g.save(); if (o <= 0) { g.beginPath(); g.rect(v.l - 40, v.t - 60, v.w + 80, seat - v.t + 60 + 3); g.clip(); } draw(); g.restore();
        // лапы вцепились в кромку; одна бьёт в соседа и натыкается на стену круга
        const grab = part(t, CIRCLE + 40, CIRCLE + 190); for (const e of [-1, 1]) { const hitter = e === dir, L = hitter ? inn(lash, 1.8) * (1 - back) : 0, hx = me.x + e * me.w * .4 * (1 + .04 * jaw), px = mix(hx, wall - e * s * .6, L), py = mix(seat + s * .3, seat - s * 1.1, Math.sin(L * Math.PI * .5)) + s * 1.6 * (1 - pop(grab)) + sink(t) * .4, [x, y, q1] = w.pull(px, py, o); if (grab <= 0 || q1 >= 1) continue; const z1 = 1 - .88 * q1; g.save(); if (!L && o <= 0) { g.beginPath(); g.rect(v.l - 40, v.t - 60, v.w + 80, seat - v.t + 60 + s * .75); g.clip(); } at(g, x, y, L ? e * 1.1 * L : e * .1, z1, z1, () => talons(g, s * .62, L ? .25 : grab, e)); g.restore(); }
        claws(grab > .8, () => { for (const e of [-1, 1]) for (let i = 0; i < 6; i++) F.shard(me.x + e * me.w * .4 + rnd(-10, 10), seat, rnd(-90, 90), rnd(-150, -20), rnd(2, 4), ['#c4a68a', '#5a4232', '#f0dcc0'], { life: .5 }); });
        roar(t > ROAR, () => { for (let i = 0; i < 26 * w.f; i++) { const a = rnd(0, TAU); F.puff('fire', X, Y - s * .3, Math.cos(a) * rnd(60, 360), Math.sin(a) * rnd(40, 240), 5 * k, rnd(14, 26) * k, rnd(.25, .5), { a: .5, add: true }); } });
        if (jaw > .3 && often(.9)) F.spark(X + rnd(-.4, .4) * s, Y - s * .2, rnd(-160, 160), rnd(-60, 200), 'fire', { life: .4 });
      }
    }
    const b = part(t, HIT, HIT + 260); if (b > 0 && b < 1) { // стена круга вспыхнула там, куда попала лапа
      const x = me.x + dir * (me.w * .5 + d), y = seat - s * 1.1; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const r = s * (.5 + 1.7 * out(b, 2) + i * .35); g.strokeStyle = `rgba(255, ${90 - i * 20}, 60, ${(1 - b) * (.9 - i * .25)})`; g.lineWidth = 3 * k; g.beginPath(); g.ellipse(x, y, r * .3, r, 0, 0, TAU); g.stroke(); } g.restore();
    }
    hit(t > HIT, () => { const x = me.x + dir * (me.w * .5 + d), y = seat - s * 1.1; for (let i = 0; i < 22; i++) F.spark(x, y, -dir * rnd(-40, 260), rnd(-240, 200), 'fire', { life: rnd(.3, .6) }); tug(S, foeT.el, dir * 9, 0, 280, dir * 2); });
    snap(t > CHAIN, () => { for (let i = 0; i < 16; i++) F.spark(me.x + rnd(-1, 1) * s, seat + rnd(-4, 10), rnd(-190, 190), rnd(-120, 60), 'rad', { life: rnd(.3, .5) }); press(S, me.el, .4); });
  } };
});

/** @type {Record<string, {n: number, s: number, fly?: boolean}>} */
const SWARM = { 'giant-centipede': { n: 10, s: 7.5 }, 'giant-spider': { n: 3, s: 42 }, 'giant-wasp': { n: 5, s: 40, fly: true }, 'giant-scorpion': { n: 1, s: 74 } };
/** @type {Scene} */
export const giantInsect = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, id = SWARM[who(w)[0]] ? who(w)[0] : 'giant-spider', { n: N, s: s0, fly } = SWARM[id], ms = 1660, s = s0 * k, GROW = [330, 560, 790], ARR = 1080, goals = some(w, N === 1 ? 1 : Math.min(N, 6)), grew = GROW.map(() => once()), came = once(), stung = once();
  if (N === 1) goals[0] = foe(w, 150);
  // дорога: из-под кромки плитки, петлёй по щелям, на соседа. Точка в доле пути u
  const bugs = Array.from({ length: N }, (_, i) => { const p = goals[i % goals.length] || me, to = /** @type {P} */ ([p.x + (N > goals.length ? (hash(i) - .5) * p.w * .7 : 0), p.y + (N > goals.length ? (hash(i + 9) - .5) * p.h * .5 : 0)]), a = Math.atan2(to[1] - me.y, to[0] - me.x), [x0, y0] = round(me, ((a / TAU + .25) % 1 + 1) % 1, -6), bend = (i % 2 ? 1 : -1) * (26 + 30 * hash(i + 3)) * k; return { p, x0, y0, to, a, bend, at: 60 + i * (N > 5 ? 34 : 70) }; });
  const spot = (/** @type {typeof bugs[0]} */ b, /** @type {number} */ u) => { const nx = -Math.sin(b.a), ny = Math.cos(b.a), m = Math.sin(u * Math.PI * 1.6) * b.bend * (1 - u); return /** @type {P} */ ([mix(b.x0, b.to[0], u) + nx * m, mix(b.y0, b.to[1], u) + ny * m]); };
  const size = (/** @type {number} */ t) => .26 + GROW.reduce((q, T) => q + .2467 * pop(part(t, T, T + 170)), 0), way = (/** @type {typeof bugs[0]} */ b, /** @type {number} */ t) => { const u = part(t, b.at, ARR + b.at * .4); return u * .55 + .45 * both(u); };
  return { ms, begin() {
    go(w, me, 0, 940, (t) => ({ x: Math.sin(t / 19) * 1.8 * (1 - part(t, 260, 420)), r: Math.sin(t / 31) * 1.3 * (1 - part(t, 260, 420)), y: -5 * GROW.reduce((q, T) => q + hump(t, T, T + 130), 0) }), 56);
    const heavy = fly ? 0 : N > 5 ? 2.4 : N > 1 ? 7 : 11; for (const p of new Set(bugs.map((b) => b.p))) { if (p === me) continue; const T = ARR - 130; go(w, p, T, ms + 260, (t) => ({ y: heavy * both(part(t, T, T + 130)) * (1 - both(part(t, ms, ms + 240))) + (fly ? Math.sin(t / 15) * 1.2 * part(t, T, T + 200) * (1 - part(t, ms - 40, ms + 80)) : 0), r: (hash(p.x) - .5) * (heavy ? 4 : 1.6) * both(part(t, T, T + 160)) * (1 - both(part(t, ms, ms + 240))) }), 50); }
  }, step(t, o) {
    const z0 = size(t);
    for (const [i, b] of bugs.entries()) { if (t < b.at) continue; const u = way(b, t), [x, y] = spot(b, u), [x1, y1] = spot(b, Math.min(1, u + .02)), run1 = Math.hypot(b.to[0] - b.x0, b.to[1] - b.y0) * u, idle = u >= 1, [X, Y, q] = w.pull(x, y, o - i * 9); if (q >= 1) continue; const a = u > .97 ? Math.atan2(b.to[1] - spot(b, .95)[1], b.to[0] - spot(b, .95)[0]) + Math.sin(t / 170 + i) * .12 : Math.atan2(y1 - y, x1 - x), z = z0 * (1 - .85 * q), ph = run1 / (s * .16 * (id === 'giant-centipede' ? 2.4 : 1)) + (idle ? Math.sin(t / 90 + i) * .5 : 0);
      if (id === 'giant-centipede') { const L = s * 9 * z, n = 13, D = Math.hypot(b.to[0] - b.x0, b.to[1] - b.y0) || 1; const pts = Array.from({ length: n }, (_, j) => { const back = u - j / (n - 1) * L / D, [px, py] = back >= 0 ? spot(b, back) : [b.x0 + Math.cos(b.a) * back * D, b.y0 + Math.sin(b.a) * back * D], m = Math.sin(t / 95 + j * .8 + i) * s * .3 * z * (.3 + j / n); return /** @type {P} */ ([mix(px - Math.sin(b.a) * m, w.c.x, q), mix(py + Math.cos(b.a) * m, w.c.y, q)]); }).filter(([px, py], j) => j < 3 || u - j / (n - 1) * L / D > -.02 || Math.hypot(px - b.x0, py - b.y0) < 4); if (pts.length > 2) centipede(g, pts, s * z, ph); continue; }
      const lift = fly ? part(t, b.at, b.at + 200) * (12 + 5 * Math.sin(t / 110 + i * 2)) * k : 0; if (fly && o <= 0) { g.save(); g.globalAlpha = .22; g.fillStyle = '#0a0710'; at(g, X + 8 * k, Y + 12 * k, a, z, z, () => { g.beginPath(); g.ellipse(-s * .3, 0, s * .55, s * .16, 0, 0, TAU); g.fill(); }); g.restore(); }
      at(g, X, Y - lift, a + q * 4, z, z, () => { if (id === 'giant-wasp') wasp(g, s, t + i * 60); else if (id === 'giant-scorpion') { const T = ARR + 240, tail = Math.sin(part(t, T, T + 240) * Math.PI) ** .7; scorpion(g, s, ph, tail, .5 + .5 * Math.sin(t / 60) * part(t, ARR, ARR + 60)); } else spider(g, s, ph); });
    }
    for (const [i, T] of GROW.entries()) grew[i](t > T, () => { for (const b of bugs.slice(0, 5)) { const [x, y] = spot(b, way(b, t)); for (let j = 0; j < (N > 3 ? 4 : 8); j++) { const a = rnd(0, TAU); F.puff('poi', x, y, Math.cos(a) * rnd(40, 130), Math.sin(a) * rnd(40, 130), 3 * k, rnd(9, 15) * k, rnd(.22, .4), { a: .5 }); } shove(S, { x, y }, { push: N > 5 ? 3 : 7, far: 90 * k, ms: 240, list: cards(w).filter((p) => !bugs.some((c) => c.p === p)).map((p) => p.el) }); } });
    came(!fly && t > ARR, () => { for (const p of new Set(bugs.map((b) => b.p))) dust(w, p.x, p.t + p.h, p.w * .4, 5); });
    stung(id === 'giant-scorpion' && t > ARR + 360, () => { const [b] = bugs, x = b.to[0] + Math.cos(b.a) * s * 1.1, y = b.to[1] + Math.sin(b.a) * s * 1.1; for (let i = 0; i < 14; i++) F.spark(x, y, rnd(-170, 170), rnd(-170, 170), 'poi', { life: rnd(.3, .5) }); });
  } };
});

/** @type {Scene} */
export const blackTentacles = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, ms = 1540, prey = near(w, foe(w, 60)).concat(me).filter((p, i, a) => a.indexOf(p) === i).slice(0, 3), GRAB = 560, SQ = [660, 860, 1060], T0 = 15 * k, crack = once(), bite = SQ.map(() => once());
  if (!prey.length) prey.push(me);
  // два щупальца на плитку: растут из щели сбоку, встают над ней, перекидываются и ложатся поперёк
  const arms = prey.flatMap((p, i) => [-1, 1].map((e) => { const T = 40 + i * 80 + (e > 0 ? 70 : 0), y1 = p.y + e * p.h * .16; return { p, e, T, f: (/** @type {number} */ q, /** @type {number} */ t) => { const grip = both(part(t, T + 240, GRAB + i * 50)), sway = Math.sin(t / 130 + q * 4 + i + e) * 8 * k * q; if (q < .4) { const u = q / .4; return /** @type {P} */ ([p.x + e * (p.w * .5 + 3 * k + Math.sin(u * Math.PI * .8) * 13 * k) + sway * (1 - grip), mix(p.t + p.h + 5 * k, y1 - 10 * k, u)]); } const u = (q - .4) / .6, up = [p.x + e * (p.w * .5 + 9 * k - u * 34 * k) + sway * 1.6, y1 - 10 * k - u * 74 * k], on = [p.x + e * (p.w * .5 + 6 * k - u * p.w * .92), y1 - 10 * k + Math.sin(u * 3.1) * 15 * k + Math.sin(u * 6.5 + t / 150) * 3 * k]; return /** @type {P} */ ([mix(up[0], on[0], grip), mix(up[1], on[1], grip)]); } }; }));
  // и лес вокруг: растут в щелях между плитками
  const wood = Array.from({ length: Math.round(9 * w.f) }, (_, i) => { const p = cards(w)[(i * 5 + 2) % Math.max(1, cards(w).length)] || me; return { x: clamp(p.l + (hash(i) > .5 ? -4 : p.w + 4) * 1, v.l + 8, v.l + v.w - 8), y: p.t + p.h * (.5 + .5 * hash(i + 4)), h: (46 + 38 * hash(i + 7)) * k, T: 60 + 260 * hash(i + 11), s: i % 2 ? 1 : -1 }; });
  const squeeze = (/** @type {number} */ t) => SQ.reduce((s, T) => s + hump(t, T, T + 170), 0);
  return { ms, begin() {
    for (const [i, p] of prey.entries()) { const T = GRAB - 60 + i * 50; go(w, p, T, ms + 240, (t) => { const h = both(part(t, T, T + 140)) * (1 - both(part(t, ms, ms + 220))), z = squeeze(t); return { y: 6 * h + 4 * z, x: Math.sin(t / 14) * 2.2 * z, r: (i % 2 ? 2.6 : -2.6) * h + Math.sin(t / 90 + i) * 1.6 * h, sx: 1 - .05 * h - .07 * z, sy: 1 - .02 * h - .05 * z }; }, 80); dye(w, p, 'brightness(.74) saturate(.7) hue-rotate(20deg)', T, ms + 260, .25, .75); }
  }, step(t, o) {
    const live = 1 - part(o, 0, 420); if (live <= 0) return;
    w.gaps(lo, () => { const a = part(t, 0, 260) * live; lo.fillStyle = `rgba(92, 60, 160, ${.09 * a})`; lo.fillRect(v.l, v.t, v.w, v.h); });
    const limbs = (/** @type {(q: number) => P} */ f, /** @type {number} */ grow, /** @type {number} */ wd, /** @type {number} */ e, /** @type {number} */ lag) => { if (grow <= .06) return; /** @type {P[]} */ const pts = run(18, f, grow).map(([x, y], j) => { const [X, Y] = w.pull(x, y, o - lag - (18 - j) * 5); return [X, Y]; }); if (o > 0 && Math.hypot(pts[0][0] - pts[18][0], pts[0][1] - pts[18][1]) < 5) return; inky(g, /** @type {P[]} */ (pts), wd * mix(.6, 1, grow) * (1 - .6 * part(o, 60, 400)), e); };
    for (const [i, n] of wood.entries()) { const u = out(part(t, n.T, n.T + 420), 1.6), sw = Math.sin(t / 190 + i * 1.7); limbs((q) => [n.x + n.s * Math.sin(q * 3.4) * 9 * k + sw * q * q * 20 * k, n.y - q * n.h], u, T0 * .72, n.s, i * 6); }
    for (const [i, a] of arms.entries()) limbs((q) => a.f(q, t), out(part(t, a.T, a.T + 420), 1.5), T0, a.e, 30 + i * 12);
    crack(t > 30, () => { for (const n of [...wood, ...arms.map((a) => ({ x: a.p.x + a.e * a.p.w * .5, y: a.p.t + a.p.h }))]) for (let i = 0; i < 3; i++) F.shard(n.x, n.y, rnd(-90, 90), rnd(-170, -40), rnd(2, 4), ['#8d76c8', '#2b2140', '#cbb8ff'], { life: .5 }); });
    for (const [i, T] of SQ.entries()) bite[i](t > T + 60, () => { for (const p of prey) for (let j = 0; j < 5; j++) F.puff('necro', p.x + rnd(-.4, .4) * p.w, p.y + rnd(-.3, .3) * p.h, rnd(-90, 90), rnd(-70, 40), 3 * k, rnd(8, 14) * k, rnd(.25, .4), { a: .55 }); });
  } };
});

/** @type {Scene} */
export const summonConstruct = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, kind = /** @type {string} */ (Object.keys(STUFF).find((n) => who(w)[0]?.endsWith(n)) || 'stone'), c = STUFF[kind], ms = 1640, LAND = 240, OPEN = 360, SLAM = 1230, h = Math.min(160 * k, v.h * .34), foot = clamp(me.y + me.h * .38, v.t + h * 1.02 + 6, v.t + v.h - 6), W = h * .34, fell = once(), slam = once(), ORDER = [0, 1, 1.4, 2.6, 3.8, 4.2, 5.4], click = ORDER.map(() => once());
  const fit = (/** @type {number} */ i, /** @type {number} */ t) => { const T = OPEN + ORDER[i] * 88; return pop(part(t, T, T + 190)); };
  return { ms, begin() {
    go(w, me, LAND - 10, ms + 200, (t) => ({ y: 11 * hump(t, LAND - 10, LAND + 170) + 5 * part(t, OPEN, 900) * (1 - both(part(t, ms, ms + 180))) + 9 * hump(t, SLAM, SLAM + 200), sy: 1 - .04 * hump(t, LAND, LAND + 150) - .03 * hump(t, SLAM, SLAM + 160) }), 100);
  }, step(t, o) {
    const u = inn(part(t, 0, LAND), 1.9), y = mix(v.t - h * .5, foot, u), box = 1 - part(t, OPEN + 40, OPEN + 210), body = part(t, OPEN, OPEN + 230), [X, Y, q] = w.pull(me.x, foot, o); if (q >= 1) return; const z = 1 - .88 * q;
    F.light(lo, X, Y - h * .5, h * .9, .26 * part(t, 900, 1050) * (1 - q), c[4]);
    if (body > 0) { const up = both(part(t, 960, SLAM - 70)) * (1 - inn(part(t, SLAM - 70, SLAM), 2)); at(g, X, Y, q * 2, z, z * (1 - .06 * hump(t, SLAM, SLAM + 170)), () => golem(g, kind, h * mix(.55, 1, both(body)), (i) => fit(i, t), up, t > SLAM + 180 ? Math.sin(t / 200) * .3 : 0, part(t, 900, 1000))); }
    if (box > 0) at(g, me.x, y, t < LAND ? -.4 * (1 - u) : Math.sin(t / 14) * .05 * part(t, LAND + 40, OPEN), box, 1, () => casket(g, W, c));
    fell(t >= LAND, () => { thud(w, me.x, foot, W, 11); });
    for (let i = 0; i < 7; i++) click[i](fit(i, t) > .6, () => { const yy = foot - h * [.36, .1, .1, .62, .5, .5, .86][i], xx = me.x + h * [0, -.12, .12, 0, -.3, .3, 0][i]; for (let j = 0; j < 5; j++) { if (kind === 'metal') F.spark(xx, yy, rnd(-170, 170), rnd(-150, 90), 'fire', { life: .35 }); else F.puff('dust', xx, yy, rnd(-80, 80), rnd(-60, 40), 3 * k, rnd(8, 13) * k, rnd(.25, .4), { a: .6 }); } });
    slam(t >= SLAM, () => { thud(w, me.x, foot, h * .4, 17); for (let i = 0; i < 16; i++) F.shard(me.x + rnd(-.4, .4) * h, foot, rnd(-230, 230), rnd(-270, -60), rnd(2.5, 5), [c[0], c[2], '#fff'], { life: .6 }); });
  } };
});

/** @type {Scene} */
export const arcaneEye = timed((w) => {
  const { F, lo, hi: g, me, view: v, k } = w, ms = 1760, r = Math.min(27 * k, me.h * .42), p = foe(w, 170 * k), a = Math.atan2(p.y - me.y, p.x - me.x), WAKE = 260, SLIT = 620, POP = 760, LOOK = [860, 1010, 1160], PEEK = 1240, BLINK = 1600, popped = once(), side = Math.sign(p.x - v.x) || 1, X1 = p.x - side * p.w * .1, up = p.t - r * .9 < v.t + r ? p.t + p.h + r * .4 : p.t - r * .55;
  // щель у края соседней плитки: глаз сплющивается, протискивается и выскакивает по ту сторону
  const horiz = Math.abs(p.x - me.x) > (p.w + me.w) * .3, slit = /** @type {P} */ (horiz ? [p.x - Math.sign(p.x - me.x) * (p.w * .5 + 4), mix(me.y, p.y, .5)] : [mix(me.x, p.x, .5), p.y - Math.sign(p.y - me.y) * (p.h * .5 + 4)]);
  const spot = (/** @type {number} */ t) => { const b = Math.sin(t / 210) * 4 * k; if (t < SLIT) { const u = both(part(t, WAKE, SLIT - 90)); return [mix(me.x, slit[0], u), mix(me.y - 12 * k * part(t, 60, WAKE), slit[1], u) + b * (1 - u)]; } if (t < POP) return slit; const u = out(part(t, POP, POP + 130), 2), d = both(part(t, PEEK - 80, PEEK + 40)) * (1 - both(part(t, BLINK - 150, BLINK - 20))); return [mix(slit[0], X1, u) + side * p.w * .38 * d, mix(slit[1], up, u) + b * u + (up < p.t ? p.h * .62 * d : -p.h * .3 * d)]; };
  const gaze = (/** @type {number} */ t) => { if (t < SLIT) return [Math.cos(a) * .7 * part(t, WAKE - 60, WAKE + 60), Math.sin(a) * .7 * part(t, WAKE - 60, WAKE + 60)]; if (t < LOOK[0]) return [Math.cos(a) * .7, Math.sin(a) * .7]; const l = both(part(t, LOOK[0], LOOK[0] + 70)), m = both(part(t, LOOK[1], LOOK[1] + 80)), n = both(part(t, LOOK[2], LOOK[2] + 80)), z = both(part(t, BLINK - 130, BLINK - 30)); return [mix(mix(mix(mix(Math.cos(a) * .7, -.85, l), .85, m), -side * .5, n), 0, z), mix(mix(mix(Math.sin(a) * .7, 0, l), .8, n), 0, z)]; };
  return { ms, begin() {
    go(w, me, 60, ms, (t) => ({ r: 3.4 * gaze(t)[0] * (1 - part(t, BLINK, ms - 20)), x: 3 * gaze(t)[0] * (1 - part(t, BLINK, ms - 20)), y: 3 * gaze(t)[1] * (1 - part(t, BLINK, ms - 20)) }), 90);
    go(w, p, SLIT - 80, BLINK + 60, (t) => { const n = horiz ? Math.sign(p.x - me.x) : 0, m = horiz ? 0 : Math.sign(p.y - me.y), z = hump(t, SLIT - 80, POP + 40), l = both(part(t, PEEK, PEEK + 120)) * (1 - both(part(t, BLINK - 160, BLINK - 40))); return { x: n * 5 * z, y: m * 5 * z - 9 * l, r: side * -9 * l + Math.sin(t / 16) * .7 * z }; }, 70);
  }, step(t, o) {
    const [x, y] = spot(t), [X, Y, q] = w.pull(x, y, o); if (q >= 1) return; const born = pop(part(t, 20, 200)), sq = part(t, SLIT - 110, SLIT) * (1 - part(t, POP - 20, POP + 40)), bo = .24 * Math.sin(part(t, POP, POP + 260) * Math.PI * 3) * (1 - part(t, POP, POP + 260)), z = r * born * (1 - .8 * q), lid = part(t, 90, 230) * (1 - hump(t, BLINK, BLINK + 130)) * (1 - .9 * hump(t, LOOK[1] - 60, LOOK[1] + 50)), [lx, ly] = gaze(t);
    F.light(lo, X, Y, z * 2.6, .4 * born * (1 - q), '130, 190, 255');
    // тонкий хвост магии тянется за ним
    if (t > WAKE && o <= 0) for (let i = 1; i < 9; i++) { const [tx, ty] = spot(t - i * 22), d = Math.hypot(tx - x, ty - y); if (d > 3) ember(g, tx, ty, r * .24 * (1 - i / 10), '120, 170, 255', .4 * (1 - i / 9)); }
    const flat = horiz ? [.5, 1.2] : [1.35, .34]; at(g, X, Y, 0, mix(1, flat[0], sq) * (1 + bo), mix(1, flat[1], sq) * (1 - bo), () => { g.save(); g.globalAlpha = .95; orb(g, Math.max(1, z), lx, ly, lid); g.restore(); });
    // луч взгляда под приподнятую плитку
    const l = both(part(t, PEEK + 60, PEEK + 160)) * (1 - both(part(t, BLINK - 170, BLINK - 90))); if (l > 0) { g.save(); g.globalCompositeOperation = 'lighter'; const X2 = p.x - side * p.w * .5, y2 = p.t + p.h; g.fillStyle = wash(g, X, Y, X2, y2, [`rgba(150, 205, 255, ${.5 * l})`, 'rgba(150, 205, 255, 0)']); g.beginPath(); g.moveTo(X - side * z * .6, Y + z * .4); g.lineTo(X2, y2 - 3); g.lineTo(X2, y2 + 15 * k); g.lineTo(X - side * z * .3, Y + z * .8); g.closePath(); g.fill(); g.restore(); }
    popped(t > POP, () => { for (let i = 0; i < 14; i++) F.spark(slit[0], slit[1], rnd(-160, 160), rnd(-160, 160), 'force', { life: rnd(.25, .45) }); });
  } };
});

/** @type {Way} */
export const speedyCourier = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, END = 2260, far = [...cards(w)].sort((a, b) => Math.hypot(b.x - me.x, b.y - me.y) - Math.hypot(a.x - me.x, a.y - me.y)).find((p) => p.t - v.t > 60 * k) || foe(w, 260), EAT = 300, LOAD = 760, FLY = 900, DROP = 1640, GONE = 1800, H = 74 * k, W = 25 * k, cw = 40 * k, dropped = once(), loaded = once(), left = once(), passed = new Set();
  const seat = Math.max(v.t + H * 1.25, me.t + me.h * .5), y1 = far.t + 5, S1 = (far.x > me.x ? 1 : -1), coins = Array.from({ length: 5 }, (_, i) => EAT + i * 74);
  // дорога петлёй между плитками: ни одной не задел, все качнулись от ветра
  const spot = (/** @type {number} */ t) => { const u = both(part(t, FLY, DROP - 60)), a = Math.atan2(y1 - seat, far.x - me.x), m = Math.sin(u * TAU * 1.25) * 46 * k * Math.sin(u * Math.PI); return [clamp(mix(me.x, far.x, u) - Math.sin(a) * m, v.l + W, v.l + v.w - W), Math.max(v.t + H * 1.2, mix(seat, y1, u) + Math.cos(a) * m)]; };
  return { ms: END - 60, begin() {
    go(w, me, 60, FLY, (t) => ({ x: Math.sin(t / 24) * 1.6, y: 5 * hump(t, 60, 240) - 7 * hump(t, LOAD - 160, LOAD) + coins.reduce((s, T) => s + 2.6 * hump(t, T, T + 70), 0) }), 56);
    go(w, far, DROP + 90, DROP + 420, (t) => ({ y: 13 * hump(t, DROP + 90, DROP + 210) - 9 * hump(t, DROP + 210, DROP + 400), r: S1 * 3 * hump(t, DROP + 90, DROP + 330) }), 30);
  }, step(t) {
    const [x, y] = spot(t), [x0] = spot(t - 40), lean = clamp((x - x0) / (9 * k), -1, 1), born = pop(part(t, 20, 260)), melt = part(t, GONE, END - 40), gulp = coins.reduce((s, T) => s + hump(t, T + 90, T + 190), 0) * .16, h = H * born * (1 + .7 * melt), wd = W * born * (1 + gulp + 1.2 * melt), al = 1 - inn(melt, 1.3), top = y - h - melt * 46 * k;
    if (al > 0 && born > 0) { // вихрь: сужается книзу, витки бегут
      g.save(); g.globalAlpha = al; for (let i = 0; i < 9; i++) { const q = i / 8, r = wd * (.16 + .84 * q ** .8), yy = mix(y, top + 9 * k, q), xx = x + Math.sin(t / 95 + q * 3.2) * 4 * k * (1 - q) - lean * 13 * k * q; if (i < 8) { g.beginPath(); g.ellipse(xx, yy, r, r * .3, 0, 0, TAU); g.fillStyle = `rgba(188, 222, 240, ${.17 + .06 * q})`; g.fill(); } for (const [a, c, lw] of /** @type {[number, string, number][]} */ ([[0, '#e9f8ff', 2.6], [2.3, '#9cc8e2', 2.2], [4.2, '#5f97b8', 1.8]])) { g.strokeStyle = c; g.lineWidth = lw * k; g.lineCap = 'round'; g.beginPath(); g.ellipse(xx, yy, r, r * .3, 0, a + t / 62 + i * .8, a + 1.6 * (1 - .5 * melt) + t / 62 + i * .8); g.stroke(); } }
      const ey = mix(y, top, .7), ex = x + lean * wd * .3, blink = 1 - hump(t, 520, 600) - hump(t, 1340, 1420); for (const e of [-1, 1]) { g.beginPath(); g.ellipse(ex + e * wd * .33, ey, wd * .16, wd * .25 * Math.max(.1, blink), 0, 0, TAU); ink(g, '#ffffff', 1.6, '#244a60'); g.beginPath(); g.arc(ex + e * wd * .33 + lean * wd * .07, ey + wd * .04, wd * .09, 0, TAU); g.fillStyle = '#17324a'; g.fill(); }
      const m = Math.max(gulp * 5, .12); g.beginPath(); g.ellipse(ex, ey + wd * .52, wd * (.16 + .08 * Math.min(1, m)), wd * .2 * Math.min(1, m), 0, 0, TAU); g.fillStyle = '#17324a'; g.fill(); g.restore(); }
    for (const [i, T] of coins.entries()) { const u = part(t, T - 40, T + 150); if (u > 0 && u < 1) { const sx = me.x + (i - 2) * me.w * .16, mx = x + lean * wd * .3, my = mix(y, y - H, .56); at(g, mix(sx, mx, both(u)), mix(me.y, my, u) - Math.sin(u * Math.PI) * 42 * k, 0, 1 - .4 * u, 1 - .4 * u, () => coin(g, 9 * k, Math.cos(t / 40 + i), 0)); } }
    // сундучок: выпрыгнул из плитки на макушку вихря, на месте съехал и шлёпнулся
    const u = part(t, LOAD - 170, LOAD), d = inn(part(t, DROP, DROP + 100), 1.6), sink = both(part(t, DROP + 330, DROP + 480)); if (u > 0 && sink < 1) { const hx = x - lean * 13 * k, hy = y - H * .96 + Math.sin(t / 48) * 1.4 * k, cx = mix(mix(me.x, hx, u), far.x, d), cy = mix(mix(me.y, hy, u) - Math.sin(u * Math.PI) * 26 * k, far.y + 8 * k, d); at(g, cx, cy, lean * -.14 + .5 * hump(t, DROP, DROP + 100), pop(u) * (1 - sink), (1 - .15 * hump(t, DROP + 100, DROP + 200)) * pop(u) * (1 - sink), () => chest(g, cw, both(part(t, DROP + 180, DROP + 290)))); if (d >= 1 && sink > 0) F.light(lo, far.x, far.y, far.w * .7, .5 * Math.sin(sink * Math.PI), '255, 220, 130'); }
    loaded(t > LOAD, () => { for (let i = 0; i < 6; i++) F.puff('fog', x + rnd(-1, 1) * W, y - H * .8, rnd(-80, 80), rnd(-30, 40), 3 * k, rnd(9, 14) * k, .35, { a: .5 }); });
    if (t > FLY && t < DROP) { for (const p of cards(w)) if (!passed.has(p) && p !== far && Math.hypot(p.x - x, p.y - y) < p.w * .6 + 24 * k) { passed.add(p); const s = Math.sign(p.x - x) || 1; tug(S, p.el, s * 9, -2, 340, s * 3); } for (let i = times(1.1); i--;) F.puff('fog', x + rnd(-1, 1) * W * .7, y - rnd(0, .8) * H, -lean * rnd(30, 120), rnd(-30, 20), 3 * k, rnd(8, 14) * k, rnd(.25, .4), { a: .4 }); }
    dropped(t > DROP + 95, () => { dust(w, far.x, far.t + far.h, far.w * .5, 10); for (let i = 0; i < 8; i++) F.spark(far.x, far.y, rnd(-140, 140), rnd(-180, -40), 'rad', { life: rnd(.3, .5) }); });
    left(t > GONE + 60, () => { for (let i = 0; i < 14 * w.f; i++) F.puff('fog', x + rnd(-1, 1) * W, y - rnd(.2, 1) * H, S1 * rnd(-160, 40) * 1.2, rnd(-110, -20), 5 * k, rnd(14, 24) * k, rnd(.4, .7), { a: .45 }); });
    if (melt > 0 && melt < 1) for (let i = 0; i < 3; i++) at(g, x + (i - 1) * 40 * k * melt, top - 14 * k * i * melt, i * 2.1 + melt * 3, 1, 1, () => { g.strokeStyle = '#d6efff'; gale(g, (18 + 14 * melt) * k, .55 * Math.sin(melt * Math.PI)); });
  } };
});

/** @type {Way} */
export const faithfulHound = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, END = 2360, s = Math.min(50 * k, me.w * .34), side = me.x <= v.x ? 1 : -1, BLOW = 180, THROW = 330, CATCH = 590, HOME = 1080, BARK = [1500, 1660], WAG = 1960, guest = foe(w, 170 * k), gs = Math.sign(guest.x - me.x) || side, seatY = Math.max(v.t + s * 1.25, me.t + 4), restX = me.x - gs * me.w * .16, blew = once(), caught = once(), lay = once(), barked = BARK.map(() => once()), ended = once();
  const cx = clamp(me.x + side * v.w * .36, v.l + 40 * k, v.l + v.w - 40 * k), cy = Math.max(v.t + 34 * k, seatY - 70 * k), ground = Math.max(seatY + 4, cy + 46 * k);
  // дорога невидимых лап: выскочил из-за плитки к кости, поймал и рысью домой
  const steps = Array.from({ length: 16 }, (_, i) => { const u = i / 15, out1 = u < .4, q = out1 ? u / .4 : (u - .4) / .6, x = out1 ? mix(me.x, cx, q) : mix(cx, restX, q), y = out1 ? mix(seatY + me.h * .3, ground, q) + Math.sin(q * 3) * 8 * k : mix(ground, seatY + 2, both(q)) + Math.sin(q * Math.PI) * 24 * k; return { x, y: y + (i % 2 ? 5 : -5) * k, T: out1 ? mix(THROW, CATCH, q) : mix(CATCH + 40, HOME, q), a: Math.atan2(out1 ? ground - seatY : seatY - ground, out1 ? cx - me.x : restX - cx) }; });
  /** @type {HTMLCanvasElement | undefined} */ let ghost, ghostB;
  const shape = (/** @type {number} */ jaw) => pic(s * 3.4 * 2, s * 2.4 * 2, (c) => { c.scale(2, 2); c.translate(s * 1.6, s * 1.75); hound(c, s, gs, 0, 0, jaw); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(176, 228, 255, .8)'; c.fillRect(-s * 2, -s * 2, s * 4, s * 4); });
  const bone = () => { g.lineCap = 'round'; const L = 17 * k; for (const [c, z] of /** @type {[string, number][]} */ ([['#17141f', 2.6], ['#fff6e0', 0]])) { g.strokeStyle = g.fillStyle = c; g.lineWidth = 6.4 * k + z; g.beginPath(); g.moveTo(-L * .8, 0); g.lineTo(L * .8, 0); g.stroke(); for (const e of [-1, 1]) for (const f of [-1, 1]) { g.beginPath(); g.arc(e * L * .92, f * 4 * k, 4.6 * k + z / 2, 0, TAU); g.fill(); } } };
  return { ms: END - 60, begin() {
    ghost = shape(0); ghostB = shape(1);
    go(w, me, 40, END, (t) => ({ y: 4 * hump(t, HOME - 20, HOME + 160) + 3.4 * both(part(t, HOME, HOME + 160)) * (1 - both(part(t, WAG + 160, END - 60))), r: -gs * 1.6 * both(part(t, HOME, HOME + 160)) * (1 - both(part(t, WAG + 160, END - 60))) + BARK.reduce((q, T) => q + gs * 2.4 * hump(t, T, T + 130), 0) }), 110);
    // чужой крадётся к плитке, на лай отскакивает и дрожит
    go(w, guest, HOME + 60, END, (t) => { const L = Math.min(58 * k, Math.hypot(guest.x - me.x, guest.y - me.y) * .3), a = Math.atan2(me.y - guest.y, me.x - guest.x), q = part(t, HOME + 60, BARK[0]), creep = (Math.floor(q * 3) + both(part(q * 3 % 1, .2, .8)) * (q < 1 ? 1 : 0)) / 3, back = out(part(t, BARK[0] + 10, BARK[0] + 170), 2), home = both(part(t, WAG, END - 80)), d = (Math.min(1, creep) * (1 - back) - .34 * back * (1 - home)) * L; return { x: Math.cos(a) * d + Math.sin(t / 13) * 2 * back * (1 - home), y: Math.sin(a) * d, r: gs * (q < 1 ? Math.sin(q * 19) * 1.4 : 0) + gs * 5 * back * (1 - home) * hump(t, BARK[0], WAG) }; }, 90);
  }, step(t) {
    const wh = part(t, 0, 130) * (1 - part(t, THROW - 20, THROW + 110)); if (wh > 0) at(g, me.x - side * me.w * .08, me.y - 2 * k, -side * .2, side * wh, wh * (1 + .12 * hump(t, BLOW, BLOW + 130)), () => whistle(g, 19 * k));
    blew(t > BLOW, () => { for (let i = 0; i < 10; i++) F.spark(me.x + side * 18 * k, me.y - 4 * k, side * rnd(120, 340), rnd(-70, 40), 'steel', { life: .4 }); });
    for (const [i, p] of steps.entries()) { const a = part(t, p.T, p.T + 50) * (1 - part(t, p.T + 420, p.T + 760)); if (a > 0) { g.save(); g.globalAlpha = a; print(g, p.x, p.y, 6.4 * k, p.a + Math.PI / 2, '#d9f0ff'); g.restore(); if (t - p.T < 40 && often(.7)) F.puff('dust', p.x, p.y, rnd(-30, 30), rnd(-30, 0), 2 * k, 8 * k, .3, { a: .6 }); } }
    // кость: брошена дугой, в воздухе её схватил тот, кого не видно, и понёс рысью
    const fly = part(t, THROW, CATCH), carryQ = part(t, CATCH + 40, HOME), bury = both(part(t, WAG + 180, END - 60)); if (fly > 0 && bury < 1) { const st = Math.min(1, carryQ), q = .4 + .6 * st, i = q * 15, A = steps[Math.min(15, Math.floor(i))], B = steps[Math.min(15, Math.ceil(i))], f = i % 1, hx = mix(A.x, B.x, f), hy = mix(A.y, B.y, f), x = fly < 1 ? mix(me.x, cx, fly) : hx, y = fly < 1 ? mix(me.y, cy, fly) - Math.sin(fly * Math.PI) * 26 * k : mix(cy, hy - s * .42 * (1 - both(part(st, .85, 1))) - Math.abs(Math.sin(t / 62)) * 6 * k * (st < 1 ? 1 : 0), both(part(t, CATCH, CATCH + 90))); at(g, x, y + 9 * k * bury, fly < 1 ? t / 60 * side : .16 * Math.sin(t / 62) * (1 - st) + .1, 1 - bury * .3, 1 - bury * .9, bone); }
    caught(t > CATCH, () => { for (let i = 0; i < 9; i++) F.spark(cx, cy, rnd(-130, 130), rnd(-130, 130), 'ice', { life: .35 }); });
    lay(t > HOME + 20, () => dust(w, restX, seatY + 2, s * .6, 8));
    // дыхание выдаёт, где он лежит; на лай пёс виден весь
    if (t > HOME + 100 && t < BARK[0] && often(.14)) F.puff('fog', restX + gs * s * .8, seatY - s * .55, gs * rnd(20, 50), rnd(-14, 4), 2 * k, rnd(7, 11) * k, .5, { a: .5 });
    const see = Math.max(...BARK.map((T) => part(t, T - 20, T + 20) * (1 - part(t, T + 60, T + 320) * .75))) * (1 - both(part(t, WAG, WAG + 260))); if (see > 0 && ghost && ghostB) { const open = BARK.some((T) => t > T - 10 && t < T + 110), im = open ? ghostB : ghost, hop = BARK.reduce((q, T) => q + hump(t, T - 20, T + 130), 0); F.light(lo, restX, seatY - s * .6, s * 1.9, .5 * see, '140, 205, 255'); g.save(); g.globalAlpha = Math.min(1, see); g.shadowColor = '#4fb4ff'; g.shadowBlur = 14 * k; g.drawImage(im, restX - s * 1.6 + gs * 7 * k * hop, seatY + 4 - s * 1.75 - 7 * k * hop, s * 3.4, s * 2.4); g.restore(); }
    for (const [i, T] of BARK.entries()) { barked[i](t > T, () => { for (let j = 0; j < 9; j++) F.spark(restX + gs * s * .9, seatY - s * .8, gs * rnd(120, 380), rnd(-120, 90), 'ice', { life: rnd(.25, .45) }); }); const u = part(t, T, T + 260); if (u > 0 && u < 1) for (let j = 0; j < 2; j++) { g.save(); g.globalAlpha = (1 - u) * .8; g.translate(restX + gs * s * .9, seatY - s * .8); g.scale(gs, 1); g.strokeStyle = '#e6f6ff'; g.lineWidth = 3.4 * k * (1 - u); g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, (14 + j * 13 + 62 * out(u)) * k, -.55, .55); g.stroke(); g.restore(); } }
    ended(t > WAG + 100, () => { for (let i = 0; i < 9; i++) F.puff('cold', restX + rnd(-.8, .8) * s, seatY - rnd(.2, 1) * s, rnd(-20, 20), rnd(-40, -8), 3 * k, rnd(9, 15) * k, rnd(.35, .6), { a: .4 }); });
  } };
});

/** @type {Way} */
export const guardianOfFaith = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, END = 2320, h = Math.min(190 * k, v.h * .36), foot = clamp(me.y + me.h * .45, v.t + h * 1.12, v.t + v.h - 4), FALL = 230, RISE = 400, PLANT = 800, UP = 1190, HIT = 1330, SHEATH = 1640, GO = 1880, p = beside(w, 160 * k), dir = Math.sign(p.x - me.x) || 1, sh = h * .5, fell = once(), stood = once(), hit = once(), plant2 = once();
  return { ms: END - 60, begin() {
    go(w, me, FALL - 10, END, (t) => ({ y: 12 * hump(t, FALL - 10, FALL + 170) + 5 * hump(t, PLANT, PLANT + 150) + 4 * hump(t, SHEATH, SHEATH + 150) - 5 * hump(t, GO, GO + 200) }), 110);
    go(w, p, PLANT + 40, HIT + 460, (t) => { const L = Math.min(48 * k, Math.abs(p.x - me.x) * .3 + 14 * k), a = Math.atan2(me.y - p.y, me.x - p.x), q = both(part(t, PLANT + 40, HIT - 10)), b = out(part(t, HIT, HIT + 130), 2), m = both(part(t, HIT + 170, HIT + 440)), d = (q * (1 - b) - .55 * b * (1 - m)) * L; return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: dir * 12 * b * (1 - m) + Math.sin(t / 60) * 1.2 * q * (1 - b) }; }, 60);
    dye(w, p, 'brightness(1.6) sepia(.5)', HIT, HIT + 420, .1, .3);
  }, step(t) {
    const u = inn(part(t, 0, FALL), 1.8), rise = both(part(t, RISE, RISE + 330)), leave = part(t, GO, END - 40), al = 1 - both(leave), blade = both(part(t, UP - 180, UP)) * (1 - inn(part(t, HIT - 90, HIT + 10), 2)) , chop = part(t, HIT - 90, HIT + 10), down = both(part(t, SHEATH - 200, SHEATH));
    F.light(lo, me.x, foot - h * .5, h * .95, .5 * rise * al, '255, 220, 130');
    if (rise > 0 && al > 0) { // встаёт из-за щита, просвечивает
      g.save(); g.globalAlpha = .94 * al; g.beginPath(); g.rect(v.l - 60, v.t - 80, v.w + 120, foot - v.t + 80); g.clip(); g.translate(me.x, foot + h * .92 * (1 - rise) + h * .1 * inn(leave)); g.scale(dir, 1); const hold = chop > 0 && t < SHEATH - 200 ? mix(1, .32, inn(chop, 2)) : chop > 0 ? .32 * (1 - down) : blade; sentinel(g, h, hold, part(t, RISE + 260, RISE + 380), t); g.restore(); }
    // щит: упал ребром на плитку, потом страж ставит его у ноги
    const put = both(part(t, RISE + 120, PLANT)); if (al > 0) at(g, me.x - dir * h * .27 * put, mix(v.t - 20, foot + 4, u) + (t < FALL ? -sh * .2 : 0), t < FALL ? -.3 * (1 - u) : -dir * .1 * put, (1 - .3 * put) * al, (1 - .3 * put - .08 * hump(t, FALL, FALL + 140)) * (1 - inn(leave)), () => bulwark(g, sh));
    // дуга удара
    const c = part(t, HIT - 80, HIT + 210); if (c > 0 && c < 1) { g.save(); g.translate(me.x + dir * h * .1, foot - h * .78); g.scale(dir, 1); g.globalCompositeOperation = 'lighter'; const a0 = -2, a1 = mix(-2, .5, out(part(t, HIT - 80, HIT + 20), 1.4)); for (const [r, lw, col, z] of /** @type {[number, number, string, number][]} */ ([[.66, 24, '255, 214, 110', .28], [.68, 11, '255, 236, 170', .6], [.7, 4, '255, 255, 240', 1]])) { g.strokeStyle = `rgba(${col}, ${z * (1 - part(t, HIT + 20, HIT + 210))})`; g.lineWidth = lw * k; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, h * r, mix(a0, a1, part(t, HIT, HIT + 200)), a1); g.stroke(); } g.restore(); }
    fell(t >= FALL, () => { thud(w, me.x, foot, sh * .4, 14); for (let i = 0; i < 12; i++) F.spark(me.x + rnd(-.3, .3) * sh, foot, rnd(-190, 190), rnd(-170, -20), 'rad', { life: rnd(.3, .5) }); });
    stood(t >= PLANT, () => { for (let i = 0; i < 10; i++) F.spark(me.x, foot - 4, rnd(-150, 150), rnd(-150, -20), 'rad', { life: .4 }); });
    hit(t >= HIT, () => { const x = p.x - dir * p.w * .35, y = p.y; for (let i = 0; i < 26; i++) F.spark(x, y, dir * rnd(-60, 330), rnd(-230, 210), 'rad', { life: rnd(.3, .6) }); for (let i = 0; i < 9; i++) F.puff('rad', x, y, dir * rnd(0, 200), rnd(-90, 90), 4 * k, rnd(14, 24) * k, rnd(.25, .4), { a: .6, add: true }); shove(S, { x, y }, { push: 8, far: 130 * k, list: cards(w).filter((q) => q !== p).map((q) => q.el) }); });
    plant2(t >= SHEATH, () => dust(w, me.x, foot, 24 * k, 8));
    if (leave > 0 && leave < .8 && often(1.4)) F.spark(me.x + rnd(-.2, .2) * h, foot - rnd(0, .9) * h, rnd(-20, 20), rnd(-70, -10), 'rad', { life: rnd(.3, .6), fall: 0 });
  } };
});

const WINGED = new Set(['griffon', 'pegasus', 'peryton', 'dragonnel']), SPARKS = { celestial: 'rad', fey: 'heal', fiend: 'fire' };
/** @type {Way} */
export const greaterSteed = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, id = who(w)[0] || 'pegasus', wing = WINGED.has(id), as = /** @type {keyof typeof REALM} */ (REALM[w.opts?.as] ? w.opts.as : 'celestial'), c = REALM[as], spark = SPARKS[/** @type {keyof typeof SPARKS} */ (as)], rgb = as === 'fiend' ? '255, 90, 50' : as === 'fey' ? '130, 240, 180' : '255, 224, 140';
  const s = Math.min(112 * k, v.h * .2, v.w * .3), foot = clamp(me.y + me.h * .4, v.t + s * (wing ? 1.5 : 1.25), v.t + v.h - 6), LAND = 700, BOW = 1000, CALL = 1370, GO = 1660, END = 2300, x0 = v.l - s * 1.6 - me.x, x1 = v.l + v.w + s * 1.6 - me.x, flaps = [120, 330, 540].map(() => once()), landed = once(), away = once(), met = new Set(); let step = 0;
  const f0 = foot - v.t + s * .4;
  const spot = (/** @type {number} */ t) => { if (t < LAND) { const u = part(t, 0, LAND); return wing ? [x0 * (1 - out(u, 1.5)), -f0 * (1 - u) ** 1.5 - 14 * k * Math.sin(u * Math.PI)] : [x0 * (1 - out(u, 1.35)), -Math.abs(Math.sin(u * Math.PI * 3)) * 26 * k * (1 - u * .5)]; } if (t < GO) return [0, 0]; const u = part(t, GO, END - 40); return wing ? [x1 * inn(u, 1.7), -s * 1.6 * inn(u, 1.4)] : [x1 * inn(u, 1.6), -Math.abs(Math.sin(u * Math.PI * 2)) * 24 * k]; };
  return { ms: END - 60, begin() {
    go(w, me, LAND - 20, GO + 260, (t) => ({ y: 13 * hump(t, LAND - 20, LAND + 180) + 5 * both(part(t, LAND, LAND + 200)) * (1 - both(part(t, GO, GO + 200))) + 6 * hump(t, GO - 60, GO + 120), sy: 1 - .06 * hump(t, LAND, LAND + 160) }), 80);
  }, step(t) {
    const [dx, dy] = spot(t), x = me.x + dx, y = foot + dy, moving = t < LAND || t > GO, air = wing && moving ? 1 : 0, run1 = Math.abs(dx) / (s * .4), nod = both(part(t, BOW, BOW + 170)) * (1 - both(part(t, BOW + 230, BOW + 340))), call = hump(t, CALL, CALL + 230), fold = wing ? (t < LAND ? 1 : t < GO ? Math.max(1 - both(part(t, LAND + 60, LAND + 260)), both(part(t, CALL - 20, CALL + 110))) : 1) : 0, flap = wing ? Math.sin(t / 62) * (moving ? 1 : .25 * fold) : 0;
    if (x > v.l - s * 1.6 && x < v.l + v.w + s * 1.6) { F.light(lo, x, y - s * .6, s * 1.3, .3, rgb);
      const lift = air * part(Math.abs(dx), 0, s * .8), rear = -.3 * call - (t > GO ? .2 * hump(t, GO, GO + 240) : 0) + (air ? (t < LAND ? .16 * (1 - part(t, LAND - 200, LAND)) : -.16) : 0);
      at(g, x, y, rear, 1, 1 - .1 * hump(t, LAND, LAND + 150), () => mount(g, id, s, c, { ph: moving ? run1 : Math.sin(t / 170) * .1, gait: moving ? 1 - lift : 0, open: fold, flap, nod, tuck: lift, jaw: call })); }
    // перья, искры или пепел сыплются с него и метут плитки
    if (moving && often(wing ? .5 : .8)) { if (wing && id !== 'dragonnel') F.shard(x - s * rnd(-.2, .5), y - s * rnd(.7, 1.3), rnd(-70, 20), rnd(-10, 60), rnd(4, 7) * k, [c[0], c[1], '#fff'], { life: .9 }); else F.spark(x - rnd(0, .6) * s, y - rnd(0, .9) * s, -rnd(30, 140), rnd(-60, 40), spark, { life: rnd(.3, .6) }); }
    for (const [i, T] of [120, 330, 540].entries()) flaps[i](wing && t > T, () => { shove(S, { x, y: y - s }, { push: 8 + i * 3, far: 200 * k, list: cards(w).map((p) => p.el) }); for (let j = 0; j < 8; j++) F.puff('fog', x + rnd(-1, 1) * s, y, rnd(-150, 150), rnd(30, 130), 4 * k, rnd(12, 20) * k, rnd(.25, .4), { a: .35 }); });
    if (!wing && moving) { const n = Math.floor(run1 / 2.4); if (n !== step) { step = n; dust(w, x - s * .2, y, s * .4, id === 'rhinoceros' ? 8 : 5); } for (const p of cards(w)) if (!met.has(p) && Math.abs(p.x - x) < p.w * .4 && Math.abs(p.y - foot) < p.h * .8) { met.add(p); tug(S, p.el, 3, id === 'rhinoceros' ? 11 : 7, 260, id === 'rhinoceros' ? 3 : 1.5); } }
    landed(t >= LAND, () => { thud(w, x, foot, s * .7, id === 'rhinoceros' ? 20 : 14); for (let i = 0; i < 18; i++) F.spark(x + rnd(-.6, .6) * s, foot, rnd(-240, 240), rnd(-190, -20), spark, { life: rnd(.3, .6) }); });
    away(t >= GO + 30, () => { dust(w, x, foot, s * .6, 14); met.clear(); });
  } };
});
