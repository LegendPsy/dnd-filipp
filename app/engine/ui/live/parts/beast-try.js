// ОБРАЗЦЫ (ждут выбора Алексея, в main не вливать): один и тот же зверь двумя путями.
//  а — зверя не видно, есть его вес, дыхание и след; б — живая гравюра (../alive.js).
import { part, mix, inn, out, both, rnd, clamp, shove } from '../kit.js';
import { card } from '../ways.js';
import { alive, picture, SHAPES, spot } from '../alive.js';
import { coat } from '../holds/first.js';
import { often, plume, timed, times } from './circle1-draw.js';
import { above, behind, burst, dust, frame, near, once, over, rest, ride, swell } from './druid.js';

/** @typedef {import('../ways.js').Way} Way */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {CanvasRenderingContext2D} G */
export const TRY = { v: 'b' };
if (typeof Image === 'function') setTimeout(() => { for (const n of Object.keys(SHAPES)) picture(n); }, 0);
const TAU = Math.PI * 2, hump = (/** @type {number} */ t, /** @type {number} */ a, /** @type {number} */ b) => Math.sin(part(t, a, b) * Math.PI);
/** Толчок вниз с отдачей: вес встал на плитку. @param {number} u мс от удара */
const weigh = (u) => (u < 0 ? 0 : Math.exp(-u / 150) * Math.cos(u / 52));

/** Вмятина от лапы: подушка, пять пальцев и ямки от когтей; сверху тень, снизу светлая кромка. @param {G} g @param {number} x @param {number} y @param {number} r @param {number} a @param {number} q сколько ещё видно @param {boolean} [big] медведь (иначе волк) */
function dent(g, x, y, r, a, q, big = true) {
  if (q <= 0) return;
  const toes = big ? [[-.78, -.3, .2, .27], [-.42, -.66, .22, .3], [0, -.8, .23, .31], [.42, -.66, .22, .3], [.78, -.3, .2, .27]] : [[-.6, -.28, .22, .34], [-.23, -.72, .22, .36], [.23, -.72, .22, .36], [.6, -.28, .22, .34]];
  const path = () => { g.beginPath(); if (big) { g.moveTo(-.8, .3); g.bezierCurveTo(-.82, -.2, -.36, -.32, 0, -.3); g.bezierCurveTo(.36, -.32, .82, -.2, .8, .3); g.bezierCurveTo(.76, .66, .34, .5, 0, .56); g.bezierCurveTo(-.34, .5, -.76, .66, -.8, .3); } else { g.moveTo(0, -.22); g.bezierCurveTo(.3, -.2, .62, .28, .46, .5); g.bezierCurveTo(.3, .64, .14, .46, 0, .46); g.bezierCurveTo(-.14, .46, -.3, .64, -.46, .5); g.bezierCurveTo(-.62, .28, -.3, -.2, 0, -.22); } for (const [X, Y, w, h] of toes) { g.moveTo(X + w, Y); g.ellipse(X, Y, w, h, X * .4, 0, TAU); } for (const [X, Y, , h] of toes) { const cy = Y - h - (big ? .26 : .14), cx = X * 1.12; g.moveTo(cx - .05, cy + .12); g.quadraticCurveTo(cx, cy - .14, cx + .05, cy + .12); } };
  g.save(); g.translate(x, y); g.rotate(a); g.scale(r, r);
  // продавлено, но не закрашено: слово под лапой читается; тень только у верхней стенки ямки, свет у нижней
  g.globalAlpha = q; path(); g.fillStyle = 'rgba(10, 7, 15, .34)'; g.fill();
  g.save(); g.clip(); g.lineWidth = .2; g.strokeStyle = 'rgba(5, 3, 9, .62)'; g.translate(0, -.05); path(); g.stroke(); g.translate(0, .1); path(); g.lineWidth = .09; g.strokeStyle = 'rgba(255, 226, 184, .3)'; g.stroke(); g.restore();
  g.save(); g.translate(0, .045); path(); g.lineWidth = .045; g.strokeStyle = 'rgba(255, 232, 196, .72)'; g.stroke(); g.restore();
  g.restore();
}
/** Тепло уходит от плитки к соседям: у каждого загорается край. */
const spread = (/** @type {import('../holds/world.js').World} */ w, /** @type {number} */ T, /** @type {string} */ rgb) => {
  const wave = w.list.filter((p) => card(p)).map((q) => ({ q, d: Math.hypot(q.x - w.me.x, q.y - w.me.y) })), V = 1.15 / w.f;
  return (/** @type {number} */ t) => { if (t < T) return; for (const { q, d } of wave) { const u = t - T - d * V, a = both(part(u, 0, 130)) * (1 - both(part(u, 260, 760))); if (a <= .01) continue; w.lo.globalAlpha = a; coat(w.lo, () => frame(w.lo, q, 1), [[13, `rgba(${rgb}, .16)`], [7, `rgba(${rgb}, .4)`], [2.4, `rgba(${rgb}, 1)`]]); w.lo.globalAlpha = 1; } };
};
/** Рык: плитки дрожат и подаются прочь от пасти. */
const quake = (/** @type {import('../holds/world.js').World} */ w, /** @type {number} */ T0, /** @type {number} */ T1, pow = 1) => { for (const { p, d } of near(w, 330 * w.k)) { const m = 9 * pow * Math.exp(-d / (190 * w.k)), dx = (p.x - w.me.x) / d, dy = (p.y - w.me.y) / d, D = d * .4; ride(w, p.el, T0 + D, T1 + D, (t) => { const e = Math.sin(part(t, T0 + D, T1 + D) * Math.PI) ** .6, j = Math.sin(t / 8.5) * m * .28; return { transform: `translate(${((dx * m + j) * e).toFixed(2)}px, ${(dy * m * e).toFixed(2)}px)` }; }, 46); } };
/** Тяжёлое упало на плитку: лист подпрыгнул. */
const jump = (/** @type {import('../holds/world.js').World} */ w, /** @type {number} */ T, pow = 1) => { for (const { p, d } of near(w, 420 * w.k)) w.S.move(p.el, [{ transform: 'none' }, { transform: `translateY(${(-2300 * pow / (110 + d) * w.k).toFixed(1)}px) rotate(${(p.x < w.me.x ? -1 : 1) * 2.2 * pow}deg)`, offset: .34, easing: 'ease-in' }, { transform: 'translateY(2px)', offset: .74 }, { transform: 'none' }], { delay: T + d * .35, duration: 360, easing: 'ease-out' }); };

// ── ДУХ МЕДВЕДЯ ──
/** @type {Way} */
export const bearA = timed((w) => {
  const { F, hi: g, me, view: v, k } = w, m = me.x < v.x ? 1 : -1, do1 = once(), R = 27 * k, ROAR = [1620, 2160], SLAM = 2360, END = 3000;
  // идёт к своей плитке по чужим: каждая оседает под ним
  const road = w.list.filter((p) => p.el !== me.el && card(p)).map((p) => ({ p, d: Math.hypot(p.x - me.x, p.y - me.y) })).filter((x) => x.d > 40 && x.d < 300 * k).sort((a, b) => b.d - a.d), way = [road[0], road[Math.floor(road.length / 2)]].filter(Boolean).map((x) => x.p);
  const steps = [...way.map((p, i) => ({ p, t: 120 + i * 370, x: p.x + (i % 2 ? 26 : -26) * k, a: (i % 2 ? .16 : -.16) })), { p: me, t: 860, x: me.x - me.w * .27, a: -.12 }, { p: me, t: 1220, x: me.x + me.w * .27, a: .12 }], glow = spread(w, SLAM + 30, '255, 190, 96');
  return { ms: END, begin() {
    for (const s of steps) if (s.p !== me) ride(w, s.p.el, s.t, s.t + 640, (t) => { const q = weigh(t - s.t), n = Math.sign(s.x - s.p.x); return { transform: `translateY(${(9 * q * k).toFixed(1)}px) rotate(${(n * 4.4 * q).toFixed(2)}deg) scale(${(1 - .03 * q).toFixed(3)}, ${(1 - .1 * q).toFixed(3)})` }; }, 34);
    ride(w, me.el, 860, END, (t) => { const a = weigh(t - 860), b = weigh(t - 1220), on = both(part(t, 860, 980)) * (1 - both(part(t, 2820, 2980))), z = weigh(t - SLAM), up = hump(t, SLAM - 260, SLAM), tilt = -4 * both(part(t, 860, 960)) * (1 - both(part(t, 1220, 1320))) - 2 * a + 2.4 * b, br = Math.sin(t / 190) * on * (t < ROAR[0] ? .8 : 0), j = Math.sin(t / 8) * 1.5 * hump(t, ROAR[0], ROAR[1]); return { transform: `translate(${j.toFixed(1)}px, ${((6 * on + 5 * a + 5 * b + 15 * z - 5 * up + br) * k).toFixed(1)}px) rotate(${tilt.toFixed(2)}deg) scale(${(1 + .02 * on).toFixed(3)}, ${(1 - .07 * on - .14 * Math.max(0, z)).toFixed(3)})` }; }, 110);
    quake(w, ROAR[0], ROAR[1], 1.15); jump(w, SLAM, 1.1);
  }, step(t) {
    glow(t);
    for (const s of steps) { const u = t - s.t; if (u < 0) continue; do1(`s${s.t}`, () => { dust(w, s.x, s.p.t + s.p.h * .9, 54 * k, 12); shove(w.S, { x: s.x, y: s.p.y }, { push: 5, far: 90, list: rest(w, s.p) }); }); const own = s.p === me, q = part(u, 0, 50) * (1 - both(own ? part(t, SLAM - 260, SLAM - 60) : part(u, 420, 900))); dent(g, s.x, s.p.y + (4 + 5 * weigh(u)) * k, R * .8, s.a, q); }
    // пар из ноздрей: он стоит здесь и дышит
    const hx = me.x + m * me.w * .16, hy = me.t - 34 * k; for (const T of [1330, 1480]) if (t > T && t < T + 110) for (let i = times(2); i--;) for (const n of [-1, 1]) F.puff('fog', hx + n * 7 * k, hy, n * rnd(40, 90) + m * 60, rnd(40, 110), 3 * k, rnd(13, 22) * k, rnd(.4, .65), { a: .5 });
    if (t > ROAR[0] && t < ROAR[1] - 80) for (let i = times(3.4); i--;) { const a = rnd(0, TAU), s = rnd(190, 520) * k; F.puff('snd', hx + Math.cos(a) * 12 * k, hy + Math.sin(a) * 8 * k, Math.cos(a) * s, Math.sin(a) * s * .8, 7 * k, rnd(20, 40) * k, rnd(.28, .46), { a: .42 }); }
    if (t >= SLAM) do1('slam', () => { for (const x of [-1, 1]) { dust(w, me.x + x * me.w * .27, me.t + me.h, 80 * k, 16); burst(w, me.x + x * me.w * .27, me.t + me.h * .7, 20, 'gold', 330); } });
    if (t >= SLAM) for (const x of [-1, 1]) dent(g, me.x + x * me.w * .27, me.y + (3 + 13 * Math.max(0, weigh(t - SLAM))) * k, R * .92, x * .12, part(t, SLAM, SLAM + 30) * (1 - both(part(t, 2720, END - 40))));
  } };
});
/** @type {Way} */
export const bearB = timed((w) => {
  const { F, lo, hi: g, me, view: v, k } = w, m = me.x < v.x ? 1 : -1, H = above(w, 186 * k), s = H / 262, X = me.x + m * 4 * k, Y = me.t + 5 * k, CLIMB = [80, 900], IN = [1000, 1260], ROAR = [1260, 2020], REAR = [2080, 2360], SLAM = 2470, SINK = [2820, 3300], do1 = once(), glow = spread(w, SLAM + 20, '255, 190, 96');
  return { ms: SINK[1] + 40, begin() {
    ride(w, me.el, 60, SINK[1], (t) => { const on = both(part(t, CLIMB[0], CLIMB[1])) * (1 - both(over(t, SINK))), z = weigh(t - SLAM), paw = hump(t, 420, 560) + hump(t, 700, 860), j = Math.sin(t / 8) * 1.4 * hump(t, ROAR[0], ROAR[1]); return { transform: `translate(${j.toFixed(1)}px, ${((5 * on + 2 * paw + 12 * z) * k).toFixed(1)}px) rotate(${(m * (-1.6 * hump(t, REAR[0], SLAM) + 2.4 * z)).toFixed(2)}deg) scale(${(1 + .015 * on).toFixed(3)}, ${(1 - .06 * on - .1 * Math.max(0, z)).toFixed(3)})` }; }, 110);
    quake(w, ROAR[0], ROAR[1] - 60, 1.1); jump(w, SLAM, 1);
  }, step(t) {
    glow(t);
    // лезет двумя рывками, лапа за лапой; уходит обратно за плитку
    const c = .52 * both(part(t, 80, 440)) + .48 * both(part(t, 560, 900)), gone = inn(over(t, SINK), 1.5), up = c * (1 - gone), roar = swell(t, ROAR[0], ROAR[0] + 110, ROAR[1] - 180, ROAR[1]), air = swell(t, IN[0], IN[1], IN[1], IN[1] + 120), rear = both(part(t, REAR[0], REAR[1])) * (1 - inn(part(t, REAR[1], SLAM), 2)), z = weigh(t - SLAM), br = Math.sin(t / 230) * .012;
    const y = Y + (1 - up) * H * 1.08 - rear * 7 * k + z * 7 * k, turn = -.17 * rear + .03 * Math.max(0, z), shake = roar * Math.sin(t / 11), x = X + shake * 1.1 * k;
    if (up <= .01) return;
    F.light(lo, X, me.t - H * .42, H * 1.25, .3 * up, '255, 190, 110');
    const draw = () => alive(g, 'bear', x, y, s, { f: m, turn, look: 'amber', glow: ['255, 170, 70', 11], breath: br + .05 * air + .02 * roar, bend: { jaw: -.44 * (1 - roar) + .06 * shake * roar, head: .1 * (1 - c) - .1 * air + .05 * roar + .03 * shake - .1 * rear + .16 * Math.max(0, z), near: .28 * hump(t, 120, 440) - .5 * rear, fore: -.34 * hump(t, 560, 900) - .62 * rear } });
    behind(w, g, [me], () => { g.beginPath(); g.rect(X - H * 2, me.t - H * 1.6, H * 4, H * 1.6 + me.h * .5); g.clip(); draw(); });
    const [hx, hy] = spot('bear', [380, 152], x, y, s, m, turn);
    if (roar > .35) for (let i = times(2.6); i--;) { const a = rnd(-.5, .75), q = rnd(230, 520) * k; F.puff(i % 2 ? 'fog' : 'snd', hx, hy, m * Math.cos(a) * q, Math.sin(a) * q, 5 * k, rnd(18, 34) * k, rnd(.3, .5), { a: .36 }); if (often(.5)) F.spark(hx, hy, m * Math.cos(a) * q, Math.sin(a) * q, 'gold', { life: rnd(.25, .5), fall: 80 }); }
    if (t > 420) do1('p1', () => dust(w, X - m * 50 * k, me.t + 2, 40 * k, 5));
    if (t > 880) do1('p2', () => dust(w, X + m * 60 * k, me.t + 2, 50 * k, 7));
    if (t >= SLAM) do1('slam', () => { for (const q of [-.1, .62]) { dust(w, X + m * q * H * .8, me.t + 3, 90 * k, 14); burst(w, X + m * q * H * .8, me.t + 2, 22, 'gold', 340); } });
  } };
});

// ── ДУХ ЯСТРЕБА ──
/** Плитки кренятся там, где прошло крыло. */
const bank = (/** @type {import('../holds/world.js').World} */ w, /** @type {(t: number) => number[]} */ path, /** @type {number} */ T, pow = 1) => { for (const p of w.list) { if (!card(p)) continue; let best = 1e9, T0 = 0; for (let t = 0; t < T; t += 16) { const [x, y] = path(t), d = Math.hypot(p.x - x, p.y - y); if (d < best) { best = d; T0 = t; } } const f = Math.exp(-best / (120 * w.k)) * pow, [x, y] = path(T0), a = (p.x >= x ? 1 : -1) * 9 * f; if (f < .1) continue; w.S.move(p.el, [{ transform: 'none' }, { transform: `perspective(420px) translate(${((p.x - x) / (best || 1) * 9 * f).toFixed(1)}px, ${(5 * f).toFixed(1)}px) rotateX(${(-26 * f).toFixed(1)}deg) rotate(${a.toFixed(1)}deg) scale(${(1 - .05 * f).toFixed(3)})`, offset: .3 }, { transform: `perspective(420px) rotateX(${(12 * f).toFixed(1)}deg) rotate(${(-a * .4).toFixed(1)}deg)`, offset: .62 }, { transform: 'none' }], { delay: Math.max(0, T0 - 60), duration: 720, easing: 'ease-in-out' }); void y; } };
/** @type {Way} */
export const hawkA = timed((w) => {
  const { F, hi: g, me, view: v, k } = w, m = me.x < v.x ? 1 : -1, FLY = 900, GRAB = 1180, BEAT = [1300, 1580, 1860], DROP = 2140, END = 2900, do1 = once();
  // проход: ветер идёт низко над листом, по дуге
  const path = (/** @type {number} */ t) => { const q = t / FLY; return [v.x + m * v.w * mix(.62, -.62, q), v.t + v.h * (.3 + .34 * Math.sin(q * Math.PI))]; };
  const claws = [-.2, -.09, .02, .21].map((u, i) => ({ x: me.x + m * u * me.w * .8, back: i === 3 })), lift = (/** @type {number} */ t) => BEAT.reduce((a, b, i) => Math.max(a, (.55 + .22 * i) * both(part(t, b, b + 110)) * (1 - .5 * both(part(t, b + 130, b + 280)))), 0) * (1 - inn(part(t, DROP, DROP + 150), 2));
  const plumes = Array.from({ length: 3 }, (_, i) => ({ x: me.x + (i - 1) * 46 * k + rnd(-10, 10), y: me.t - 26 * k - i * 8 * k, T: 1420 + i * 250, a: rnd(0, TAU), v: rnd(.8, 1.15) }));
  return { ms: END, begin() {
    bank(w, path, FLY, 1.25);
    ride(w, me.el, GRAB, DROP + 420, (t) => { const h = weigh(t - GRAB), q = lift(t), z = weigh(t - DROP - 150), sh = q > .05 ? Math.sin(t / 21) * 1.6 * q : 0; return { transform: `perspective(420px) translate(${sh.toFixed(1)}px, ${((9 * h - 26 * q + 9 * z) * k).toFixed(1)}px) rotateX(${(30 * q).toFixed(1)}deg) rotate(${(m * 3 * h + Math.sin(t / 95) * 1.6 * q).toFixed(2)}deg) scale(${(1 + .05 * q).toFixed(3)}, ${(1 - .09 * Math.max(0, h)).toFixed(3)})`, filter: `brightness(${(1 + .25 * q).toFixed(2)})`, zIndex: 4 }; }, 90);
    for (const b of BEAT) for (const { p, d } of near(w, 260 * k)) { const f = 13 * Math.exp(-d / (140 * k)), x = (p.x - me.x) / d * f, y = (p.y - me.y) / d * f; w.S.move(p.el, [{ transform: 'none' }, { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`, offset: .35 }, { transform: 'none' }], { delay: b + 40 + d * .3, duration: 260, easing: 'ease-out' }); }
  }, step(t) {
    if (t < FLY) { const [x, y] = path(t); for (let i = times(3.4); i--;) F.puff('snd', x + rnd(-80, 80) * k, y + rnd(-60, 60) * k, -m * rnd(120, 420), rnd(-50, 60), 5 * k, rnd(16, 34) * k, rnd(.3, .55), { a: .3 }); if (often(.8)) F.dot('s', x + rnd(-90, 90) * k, y + rnd(-60, 60) * k, -m * rnd(300, 620), rnd(-30, 40), { ramp: [[1, 'rgba(214, 238, 255, .7)']], r: .7, life: rnd(.2, .4), fall: 0, len: .09 }); }
    // свист: воздух расступается сверху вниз
    const dive = part(t, GRAB - 170, GRAB); if (dive > 0 && dive < 1) { const y = mix(v.t - 60, me.t, inn(dive, 1.5)); for (const d of [-15, 0, 15]) { const l = g.createLinearGradient(0, y - 210 * k, 0, y); l.addColorStop(0, 'rgba(220, 240, 255, 0)'); l.addColorStop(1, 'rgba(236, 248, 255, .8)'); g.strokeStyle = l; g.lineWidth = 2; g.beginPath(); g.moveTo(me.x + d * k, y - 210 * k); g.lineTo(me.x + d * .4 * k, y); g.stroke(); } }
    if (t >= GRAB) do1('grab', () => { dust(w, me.x, me.t + 2, me.w * .7, 12); shove(w.S, { x: me.x, y: me.t }, { push: 9, far: 120, list: rest(w) }); for (const c of claws) burst(w, c.x, me.t + 4, 5, 'steel', 150); });
    // проколы от когтей в верхнем крае: держат, потом затягиваются
    const hold = part(t, GRAB, GRAB + 40) * (1 - both(part(t, DROP + 180, DROP + 640))); if (hold > 0) { const q = lift(t), h = weigh(t - GRAB), y = me.t + (9 * h - 26 * q + 9 * weigh(t - DROP - 150)) * k; for (const c of claws) { const L = (c.back ? 11 : 19) * k; g.globalAlpha = hold; g.beginPath(); g.moveTo(c.x - 3.4 * k, y); g.quadraticCurveTo(c.x - 2.4 * k, y + L * .6, c.x + m * 2 * k, y + L); g.quadraticCurveTo(c.x + 3.4 * k, y + L * .5, c.x + 3.8 * k, y); g.closePath(); g.fillStyle = 'rgba(8, 7, 13, .95)'; g.fill(); g.strokeStyle = 'rgba(214, 238, 255, .75)'; g.lineWidth = 1; g.stroke(); g.globalAlpha = 1; } }
    BEAT.forEach((b, i) => { if (t >= b + 30) do1(`b${i}`, () => { for (const s of [-1, 1]) for (let j = 9; j--;) F.puff('dust', me.x + s * rnd(.2, .7) * me.w, me.t - 6 * k, s * rnd(120, 380), rnd(40, 170), 6 * k, rnd(18, 32) * k, rnd(.35, .6), { a: .5 }); }); });
    if (t >= DROP + 150) do1('fall', () => { dust(w, me.x, me.t + me.h, me.w, 14); shove(w.S, me, { push: 8, far: 110, list: rest(w) }); });
    for (const f of plumes) { const u = part(t, f.T, f.T + 1100); if (u <= 0 || u >= 1) continue; const s = Math.sin(u * 8 + f.a); g.save(); g.globalAlpha = Math.min(1, u * 8) * (1 - inn(u, 5)); g.translate(f.x + s * 26 * k, f.y + (u * 120 - Math.abs(s) * 9) * k * f.v); g.rotate(s * .55); plume(g, 38 * k, 7.5 * k, -5 * k); g.restore(); }
  } };
});
/** @type {Way} */
export const hawkB = timed((w) => {
  const { F, lo, hi: g, me, view: v, k } = w, m = me.x < v.x ? 1 : -1, FLY = 1050, s = .66 * k, s2 = clamp(above(w, 150 * k) / 215, .3, .62 * k), DIVE = [1130, 1560], LAND = 1560, TURN = [1800, 2280], OFF = 2420, END = 3150, do1 = once(), glow = spread(w, LAND + 260, '150, 214, 244');
  const path = (/** @type {number} */ t) => { const q = t / FLY, e = mix(q, both(q), .35); return [v.x - m * mix(-1, 1, e) * (v.w * .5 + 190 * k), v.t + v.h * (.26 + .3 * Math.sin(e * Math.PI)), e]; };
  return { ms: END, begin() {
    bank(w, path, FLY, 1.2);
    ride(w, me.el, LAND, END, (t) => { const h = weigh(t - LAND), on = both(part(t, LAND, LAND + 120)) * (1 - both(part(t, OFF, OFF + 160))), z = weigh(t - OFF - 60); return { transform: `translateY(${((9 * h + 4 * on - 5 * z * (t > OFF + 60 ? 1 : 0)) * k).toFixed(1)}px) rotate(${(-m * 2.6 * h).toFixed(2)}deg) scale(1, ${(1 - .04 * on - .08 * Math.max(0, h)).toFixed(3)})` }; }, 80);
    for (const T of [LAND - 120, OFF + 40]) for (const { p, d } of near(w, 260 * k)) { const f = 12 * Math.exp(-d / (150 * k)); w.S.move(p.el, [{ transform: 'none' }, { transform: `translate(${((p.x - me.x) / d * f).toFixed(1)}px, ${((p.y - me.y) / d * f).toFixed(1)}px)`, offset: .35 }, { transform: 'none' }], { delay: T + d * .3, duration: 340, easing: 'ease-out' }); }
  }, step(t) {
    glow(t);
    if (t < FLY) {
      const [x, y, e] = path(t), [, y2] = path(t + 30), turn = clamp((y2 - y) * .035, -.4, .4) - .16, flap = Math.sin(t / 105) * mix(.24, .07, both(part(e, .2, .5)));
      alive(lo, 'hawk', x + 26 * k, y + 54 * k, s * .94, { f: -m, turn, look: '6, 5, 12', a: .3, bend: { left: flap, right: -flap } });
      alive(g, 'hawk', x, y, s, { f: -m, turn, look: 'sky', glow: ['90, 180, 230', 9], bend: { left: flap, right: -flap, tail: .08 * Math.sin(t / 160) } });
      if (often(.9)) F.puff('snd', x + rnd(-110, 110) * k, y + rnd(-50, 50) * k, m * rnd(100, 260), rnd(-20, 50), 5 * k, rnd(14, 28) * k, rnd(.3, .5), { a: .25 });
      return;
    }
    if (t < DIVE[0]) return;
    // садится сверху, гасит скорость крыльями, цепляется за край
    const q = out(over(t, DIVE), 1.7), off = inn(part(t, OFF, OFF + 560), 1.5), x = mix(me.x - m * 120 * k, me.x + m * 4 * k, q) + m * off * 170 * k, y = mix(v.t - 90 * k, me.t + 5 * k, q) + 7 * weigh(t - LAND) * k - off * (me.t - v.t + 220 * k), brake = 1 - part(t, LAND + 60, LAND + 420), beat = Math.sin(t / 62), idle = Math.sin(t / 260), look = swell(t, TURN[0], TURN[0] + 160, TURN[1] - 160, TURN[1]), go = part(t, OFF - 110, OFF), flap = off > 0 || go >= 1 ? .5 * Math.sin((t - OFF) / 62) : .42 * beat * brake + .05 * idle * (1 - brake) + .22 * go;
    const d = 1 - .3 * both(part(t, LAND + 120, LAND + 460)) * (1 - both(part(t, OFF - 160, OFF)));
    F.light(lo, x, y - 60 * k, 130 * k, .24 * (1 - off), '140, 210, 245');
    alive(g, 'talon', x, y, s2, { f: m, turn: -.12 * (1 - q) - .14 * off, look: 'sky', glow: ['90, 180, 230', 9], sx: d, bend: { left: flap + .16 * (1 - d) * 3, right: -flap - .1 * (1 - d) * 3, head: .34 * look - .12 * hump(t, TURN[1] - 100, TURN[1] + 60), claw: -.35 * (1 - q) - .3 * off, tail: .1 * beat * brake } });
    if (t >= LAND) do1('land', () => { dust(w, me.x, me.t + 3, me.w * .8, 14); burst(w, me.x, me.t + 4, 16, 'ice', 200); });
    if (t >= OFF) do1('off', () => { dust(w, me.x, me.t + 3, me.w, 12); });
  } };
});

// ── СПУТНИК: ВОЛК ──
/** Откуда бежать: с ближнего бокового края. */
const lane = (/** @type {import('../holds/world.js').World} */ w) => { const { me, view: v } = w, f = me.x > v.x ? -1 : 1; return { f, x0: f > 0 ? v.l - 90 * w.k : v.l + v.w + 90 * w.k }; };
/** @type {Way} */
export const wolfA = timed((w) => {
  const { F, hi: g, me, view: v, k } = w, { f } = lane(w), do1 = once(), NOSE = [1380, 1700], HOP = 2240, END = 2760, r = 14.5 * k;
  // дорожка по чужим плиткам к своей: каждая оседает и вскидывается
  const road = w.list.filter((p) => p.el !== me.el && card(p)).sort((a, b) => Math.hypot(b.x - me.x, b.y - me.y) - Math.hypot(a.x - me.x, a.y - me.y)).filter((p) => Math.hypot(p.x - me.x, p.y - me.y) < 330 * k), pick = [road[0], road[Math.floor(road.length * .35)], road[Math.floor(road.length * .7)]].filter((p, i, l) => p && l.indexOf(p) === i), hops = [...pick, me].map((p, i) => ({ p, t: 120 + i * 230 })), last = hops[hops.length - 1].t, side = hops.length > 1 ? Math.sign(me.x - hops[hops.length - 2].p.x) || f : f, nx = me.x + side * me.w * .3;
  const marks = hops.flatMap(({ p, t }, i) => { const q = hops[i + 1]?.p || { x: p.x + side * 50, y: p.y }, a = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2, c = Math.cos(a - Math.PI / 2), d = Math.sin(a - Math.PI / 2); return [-1, 1].map((s) => ({ p, t: t + (s > 0 ? 60 : 0), a, x: p.x + (p === me ? -side * 30 * k : 0) + c * s * 13 * k - d * s * 9 * k, y: p.y + d * s * 7 * k + c * s * 7 * k })); });
  return { ms: END, begin() {
    for (const { p, t: T } of hops) if (p !== me) ride(w, p.el, T, T + 520, (t) => { const q = weigh(t - T); return { transform: `translateY(${(8 * q * k).toFixed(1)}px) rotate(${(side * 3.4 * q).toFixed(2)}deg) scale(1, ${(1 - .08 * Math.max(0, q)).toFixed(3)})` }; }, 30);
    ride(w, me.el, last, END, (t) => { const h = weigh(t - last), on = both(part(t, last, last + 120)) * (1 - both(part(t, HOP - 20, HOP + 60))), n = NOSE.reduce((a, b) => a + hump(t, b, b + 260), 0), z = weigh(t - HOP - 40) * (t > HOP + 40 ? 1 : 0), wag = Math.sin(t / 48) * 1.3 * swell(t, 1960, 2040, HOP - 60, HOP); return { transform: `translate(${((side * 8 * hump(t, last, last + 300) + side * 9 * n + wag) * k).toFixed(1)}px, ${((8 * h + 4 * on - 4 * n - 6 * z) * k).toFixed(1)}px) rotate(${(-side * 1.6 * on + side * 4.6 * n + wag * .5).toFixed(2)}deg)` }; }, 100);
  }, step(t) {
    for (const m of marks) { const u = t - m.t, q = part(u, 0, 40) * (1 - both(m.p === me ? part(t, HOP + 60, END - 60) : part(u, 420, 900))); dent(g, m.x, m.y + 4 * weigh(u) * k, r, m.a, q, false); }
    hops.forEach(({ p, t: T }, i) => { if (t >= T) do1(`h${i}`, () => { dust(w, p.x, p.t + p.h * .95, 40 * k, 8); shove(w.S, p, { push: 4, far: 80, list: rest(w, p) }); }); });
    // нюхает: на стекле плитки запотевает пятно, дважды
    for (const T of [1000, 1200]) { const q = both(part(t, T, T + 130)) * (1 - part(t, T + 190, T + 900)); if (q > 0) { g.save(); g.beginPath(); g.roundRect(me.l, me.t, me.w, me.h, 9); g.clip(); for (const n of [-1, 1]) { const x = nx + n * 9 * k, y = me.y + 3 * k, R = 21 * k * (.6 + .4 * q), l = g.createRadialGradient(x, y, 0, x, y, R); l.addColorStop(0, `rgba(226, 236, 246, ${.5 * q})`); l.addColorStop(.6, `rgba(214, 226, 240, ${.28 * q})`); l.addColorStop(1, 'rgba(214, 226, 240, 0)'); g.fillStyle = l; g.fillRect(x - R, y - R, R * 2, R * 2); } g.restore(); } }
    // мокрый нос боднул: остался блестящий след
    for (const T of NOSE) { const q = part(t, T + 60, T + 100) * (1 - both(part(t, T + 500, T + 900))); if (q > 0) { g.save(); g.globalAlpha = q; g.translate(nx, me.y + 3 * k); g.scale(k, k); g.beginPath(); g.moveTo(-11, -6); g.quadraticCurveTo(0, -11, 11, -6); g.quadraticCurveTo(13, 2, 4, 7); g.lineTo(0, 11); g.lineTo(-4, 7); g.quadraticCurveTo(-13, 2, -11, -6); g.closePath(); g.fillStyle = 'rgba(206, 222, 238, .3)'; g.fill(); g.fillStyle = 'rgba(18, 15, 26, .6)'; for (const n of [-1, 1]) { g.beginPath(); g.ellipse(n * 5.4, -.5, 3, 2.1, n * .5, 0, TAU); g.fill(); } g.beginPath(); g.ellipse(-2, -6.4, 4.4, .9, -.2, 0, TAU); g.fillStyle = 'rgba(255, 255, 255, .9)'; g.fill(); g.restore(); } }
    // хвост метёт: пыль то с одной стороны, то с другой
    if (t > 1960 && t < HOP - 40 && often(1.4)) { const s = Math.sin(t / 48) > 0 ? 1 : -1; F.puff('dust', me.x - side * me.w * .42, me.t + 2, s * rnd(90, 220), rnd(-60, -10), 4 * k, rnd(10, 19) * k, rnd(.3, .5), { a: .6 }); }
    if (t >= HOP) do1('hop', () => dust(w, me.x, me.t + me.h, me.w, 14));
  } };
});
/** @type {Way} */
export const wolfB = timed((w) => {
  const { S, F, lo, hi: g, me, k } = w, { f, x0 } = lane(w), s = above(w, 128 * k) / 286, RUN = 900, STOP = 1160, NOSE = [1640, 1960], HOP = 2420, END = 3000, X = me.x - f * me.w * .16, Y = me.t + 3 * k, hit = new Set(), do1 = once(), path = w.list.filter((p) => p.el !== me.el && card(p) && Math.abs(p.t - me.t) < 12 && (p.x - me.x) * f < 0);
  return { ms: END, begin() {
    ride(w, me.el, RUN - 80, END, (t) => { const on = both(part(t, RUN - 80, RUN + 80)) * (1 - both(part(t, HOP, HOP + 120))), n = NOSE.reduce((a, b) => a + hump(t, b, b + 240), 0), z = weigh(t - HOP - 40) * (t > HOP + 40 ? 1 : 0); return { transform: `translate(${((f * 6 * hump(t, RUN, STOP) + f * 4 * n) * k).toFixed(1)}px, ${((5 * on + 3 * n - 5 * z) * k).toFixed(1)}px) rotate(${(f * (-1.6 * on + 4 * n)).toFixed(2)}deg)` }; }, 100);
  }, step(t) {
    const q = part(t, 0, RUN), br = out(part(t, RUN, STOP), 2), x = t < RUN ? mix(x0, X - f * 46 * k, q) : mix(X - f * 46 * k, X, br), gait = t < RUN ? 1 : 1 - br, p = t / 62, sniff = NOSE.reduce((a, b) => a + hump(t, b - 170, b + 250), 0), hop = part(t, HOP, HOP + 480), calm = both(part(t, STOP, STOP + 180));
    const A = .44 * gait, y = Y - Math.abs(Math.sin(p)) * 9 * k * gait - Math.sin(Math.min(1, hop * 1.2) * Math.PI) * 44 * k + inn(hop, 2) * (me.h + 140 * k), xx = x + f * hop * 74 * k, turn = .05 * Math.sin(p * 2) * gait - .12 * hump(t, RUN, STOP) - .2 * hump(hop, 0, .4) + .5 * inn(hop, 1.6);
    const draw = () => alive(g, 'wolf', xx, y, s, { f, turn, glow: ['8, 6, 12', 5], breath: .02 * Math.sin(t / (t < STOP ? 60 : 150)), bend: { fore: A * Math.sin(p) - .3 * hop, near: A * Math.sin(p + 2.6) - .3 * hop, hind: A * Math.sin(p + 3.4) + .3 * hop, back: A * Math.sin(p + .5) + .3 * hop, head: -.07 * Math.sin(p * 2) * gait + .52 * sniff - .06 * calm, jaw: -.5 * calm - .2 * gait * (.5 + .5 * Math.sin(p)), tail: .16 * Math.sin(p + 1) * gait + .3 * calm * Math.sin(t / 95) * (1 - hop) } });
    if (hop < .4) { if (hop === 0) { lo.save(); lo.beginPath(); lo.ellipse(xx, me.t + 3, 78 * k, 5 * k, 0, 0, TAU); lo.fillStyle = 'rgba(4, 3, 8, .45)'; lo.fill(); lo.restore(); } draw(); } else if (hop < 1) behind(w, g, [me], () => { g.beginPath(); g.rect(0, 0, S.w, me.t + me.h * .5); g.clip(); draw(); });
    if (t < RUN) for (const z of path) if (!hit.has(z.el) && (x - z.x) * f > 0) { hit.add(z.el); S.move(z.el, [{ transform: 'none' }, { transform: `translateY(6px) rotate(${f * 2.4}deg)`, offset: .3 }, { transform: 'none' }], { duration: 300 }); }
    if (t < RUN && often(.6)) F.puff('dust', x - f * 40 * k, me.t + 2, -f * rnd(60, 170), rnd(-40, -5), 4 * k, rnd(10, 18) * k, rnd(.3, .5), { a: .55 });
    if (t > RUN && t < STOP) { do1('stop', () => shove(S, me, { push: 7, far: 110, list: rest(w) })); for (let i = times(1.3); i--;) F.puff('dust', x + f * 60 * k, me.t + 1, f * rnd(80, 240), rnd(-60, -5), 4 * k, rnd(12, 21) * k, rnd(.3, .5), { a: .65 }); }
    if (sniff > .6 && often(.3)) { const [a, b] = spot('wolf', [404, 172], xx, y, s, f); F.puff('fog', a, b + 14 * k, f * rnd(10, 60), rnd(5, 40), 3 * k, rnd(9, 15) * k, rnd(.35, .6), { a: .4 }); }
    if (t >= HOP) do1('hop', () => dust(w, me.x, me.t + 4, me.w * .8, 12));
  } };
});
/** Два пути под одним именем: какой играть, говорит показ. @param {Way} a @param {Way} b @returns {Way} */
export const either = (a, b) => (w) => (TRY.v === 'a' ? a : b)(w);
