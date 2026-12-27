// РАСЫ, ЧАСТЬ ПЕРВАЯ (порция 6.5): от «Благословения Королевы воронов» до «Кислотного плевка». Здесь то, что плитка делает сама: перенеслась,
// прошла, выскользнула, спряталась. Что в неё вошло или из неё вышло (свет, саван, золото, вода), лежит в races-body.js; у кубиков races-rolls.js,
// у хитов races-hurt.js, живое стекло races-mats.js, вещества races-lens.js. Зверей, людей и рук нет: видно вещь, вещество и вес.
//
// СЦЕНАРИИ
//  благословение Королевы воронов — сверху, качаясь, опускается чёрное перо. Коснулось плитки, и она ушла в дым. Ветер относит перо дальше,
//    и там, где оно легло, из дыма встаёт плитка, полупрозрачная. Домой она идёт сквозь соседей, не задев ни одного.
//  фейский шаг — вокруг плитки один за другим вылезают грибы ведьмина круга. Она проваливается в него, выпрыгивает из такого же круга в
//    стороне, постояла и нырнула обратно. Грибы пыхнули спорами и ушли в землю.
//  бдительный страж — над соседней плиткой уже висит чужой клинок. Наша срывается, выталкивает её на своё место и встаёт под удар; по ней
//    загорается знак стражи, клинок отскакивает. Потом обе возвращаются.
//  заводная игрушка — в плитку входит ключ, три тугих оборота. Отпустили: ключ крутится назад, шестерни бегут, плитка, переваливаясь, обходит
//    круг, шагает всё медленнее и встаёт на месте. Завод кончился.
//  кошачье проворство — плитка обегает лист, отталкиваясь от соседних. Собралась, замерла, и тот же путь ещё раз, вдвое быстрее. Встала мягко,
//    без единой пылинки.
//  отход — плитку намылили. Соседи бросаются на неё с двух сторон, и она выскальзывает из их хватки, как мокрое мыло; они стукаются лбами.
//  засада — плитка пригнулась, прокралась к соседней и скрылась за ней. Выглянула с одного края, спряталась; выглянула с другого.
//  склонись, съёжься и умоляй — плитка кланяется до самого листа, раз, другой, третий. Соседи засмотрелись, нависли над ней, и одного сзади
//    сбивает с ног товарищ.
//  агрессивный — три шага на месте, каждый тяжелее. Рывок по прямой: по листу остаётся борозда, встречных сносит. Встала вплотную к врагу и
//    дышит на него; тот пятится.

import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { put } from '../lens.js';
import { foe, round } from '../holds/first.js';
import { other } from '../ways.js';
import { times, timed } from './circle1-draw.js';
import { cards, dust, go, hump, near, rest, tone } from './spells3a-kit.js';
import { twin } from './spells5a-kit.js';
import { at, blade, drops, fine, hold, once, ring, seg, smoke, spray, TAU } from './feats-kit.js';
import { FEATHER, GEAR, KEY, RELIEF, SHROOM, SOAP } from './races-lens.js';
import { BODY } from './races-body.js';

/** @typedef {import('../ways.js').Way} Way */
/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('./feats-kit.js').P} P */

/** Плавная дорога через точки: доля 0…1. @param {P[]} l @param {number} q @returns {P} */
const road = (l, q) => {
  const n = l.length - 1, u = clamp(q) * n, i = Math.min(n - 1, Math.floor(u)), f = u - i, a = l[Math.max(0, i - 1)], b = l[i], c = l[i + 1], d = l[Math.min(n, i + 2)];
  const s = (/** @type {number} */ j) => .5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f ** 3); return [s(0), s(1)];
};
/** Снимок плитки, выцветший до серого. @param {HTMLCanvasElement | undefined} pic */
const ashen = (pic) => { if (!pic) return null; const c = document.createElement('canvas'); c.width = pic.width; c.height = pic.height; const g = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d')); g.drawImage(pic, 0, 0); g.globalCompositeOperation = 'saturation'; g.fillStyle = '#808080'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(pic, 0, 0); return c; };
/** Холодный дым вокруг плитки. @param {World} w @param {number} x @param {number} y @param {number} n @param {number} v */
const wisps = (w, x, y, n, v) => { const { me, k, F } = w; for (let i = Math.round(n); i--;) { const a = rnd(-.5, .5) * me.w, b = rnd(-.5, .5) * me.h; F.puff(i % 3 ? 'dust' : 'necro', x + a, y + b, a / me.w * v + rnd(-20, 20), b / me.h * v - rnd(4, 26), 6 * k, rnd(15, 28) * k, rnd(.45, .9), { a: .5, drag: 1.2 }); } };

/** Плотная подложка: потраченная плитка полупрозрачна, и без неё надпись соседа читается сквозь нашу. @param {CanvasRenderingContext2D} g @param {Tile} me @param {{x?: number, y?: number, r?: number, sx?: number, sy?: number}} q @param {number} [a] */
const under = (g, me, { x = 0, y = 0, r = 0, sx = 1, sy = 1 }, a = 1) => at(g, me.x + x, me.y + y, r * Math.PI / 180, sx, sy, () => { g.globalAlpha *= a; g.fillStyle = '#2b2639'; g.beginPath(); g.roundRect(-me.w / 2, -me.h / 2, me.w, me.h, 9); g.fill(); });

/** @type {Way} */
const ravenQueen = timed((w) => {
  const { S, lo, hi: g, me, view: v, k } = w, tw = twin(w, me), p = other(w, 165 * k), dx = p.x - me.x, dy = p.y - me.y, L = clamp(me.w * .82, 128, 190) * Math.min(1.1, k), TOUCH = 980, GONE = 1420, FLY = [1080, 1840], RISE = [1800, 2220], HOME = [2560, 3320], one = once(); /** @type {HTMLCanvasElement | null} */ let grey = null;
  /** Где перо: качается вниз, потом его несёт. @param {number} t @returns {[number, number, number]} */
  const plume = (t) => { const q = part(t, 0, TOUCH), sw = Math.sin(q * 8.6 + .6) * (1 - q * .82), x0 = me.x + sw * 66 * k, y0 = mix(v.t - 70 * k, me.t + me.h * .3, 1 - (1 - q) ** 1.25) - Math.abs(sw) * 13 * k, f = both(seg(t, FLY)); return [x0 + dx * f, y0 + dy * f - Math.sin(f * Math.PI) * 62 * k, .16 + sw * .55 + Math.sin(f * Math.PI) * -.7 * Math.sign(dx || 1)]; };
  return { ms: HOME[1] + 60, begin() { const pic = tw.take(); grey = ashen(pic); }, step(t) {
    const go0 = both(part(t, TOUCH, GONE)), up = both(seg(t, RISE)), h = both(seg(t, HOME)), f = seg(t, FLY), here = t < RISE[0];
    if (tw.away) {
      if (here && go0 < 1) { tw.draw(g, { sx: 1 + .05 * go0, sy: 1 + .12 * go0, y: -5 * k * go0 }, 1 - go0); if (grey && go0 > 0) { g.save(); g.globalAlpha = .7 * go0 * (1 - go0) * 2; g.drawImage(grey, me.l, me.t - 5 * k * go0, me.w, me.h); g.restore(); } }
      if (!here) { const x = dx * (1 - h), y = dy * (1 - h), a = .62 * up, z = 1 + .06 * hold(t, RISE[1], RISE[1] + 200, HOME[1] - 200, HOME[1]); g.save(); g.shadowColor = 'rgba(150, 170, 220, .55)'; g.shadowBlur = 15 * k * up; tw.draw(g, { x, y: y + (1 - up) * 10 * k, sx: z, sy: z * (1 + .1 * (1 - up)) }, mix(a, 1, part(h, .72, 1))); g.restore(); if (grey) { g.save(); g.globalAlpha = .5 * up * (1 - h); g.drawImage(grey, me.x + x - me.w * z / 2, me.y + y + (1 - up) * 10 * k - me.h * z / 2, me.w * z, me.h * z); g.restore(); } }
    }
    if (go0 > 0 && go0 < 1) wisps(w, me.x, me.y, times(2.2), 90); if (up > 0 && up < 1) wisps(w, p.x, p.y, times(1.8), 46); if (h > .02 && h < .97) wisps(w, me.x + dx * (1 - h), me.y + dy * (1 - h), times(.7), 20);
    one('touch', t >= TOUCH, () => press(S, me.el, .2));
    // само перо, оно темнее всего вокруг; под ним тихий холодный свет, чтобы читалось
    const [x, y, a] = plume(t), off = both(part(t, RISE[1] - 160, RISE[1] + 340)); if (off < 1) { S.light(x, y, 74 * k, .16 * (1 - off), '150, 170, 220'); at(g, x, y + off * 5, a, 1, 1, () => put(g, FEATHER, -L / 2, -L * .16, L, L * .32, fine(), { BEND: L * .05 * Math.sin(t / 210), AL: 1 - off })); if (off > 0) wisps(w, x, y, times(.5), 12); }
    one('home', t >= HOME[1], () => { tw.put(.3); }); void lo; void f;
  } };
});

/** Ведьмин круг вокруг плитки: где стоят грибы. @param {World} w @param {Tile} p @param {number} N */
const fairyRing = (w, p, N) => Array.from({ length: N }, (_, i) => { const [x, y] = round(p, (i + .5) / N + rnd(-.014, .014), rnd(5, 11) * w.k); return { x, y: y + 9 * w.k, h: rnd(25, 37) * w.k * (y > p.y ? 1.12 : .92), T: i * 46, tint: i % 3 === 1 ? 1 : i % 3 === 2 ? .42 : 0, s: i * 1.7 + 1 }; }).sort((a, b) => a.y - b.y);
/** @type {Way} */
const feyStep = timed((w) => {
  const { S, F, lo, hi: g, me, k } = w, tw = twin(w, me), p = other(w, 170 * k), dx = p.x - me.x, dy = p.y - me.y, N = me.w > 190 ? 15 : 12, A = fairyRing(w, me, N), B = fairyRing(w, { ...me, x: p.x, y: p.y, l: p.x - me.w / 2, t: p.y - me.h / 2 }, N), one = once();
  const GROW = [100, 520], IN = [900, 1160], UP = [1200, 1600], IN2 = [2160, 2400], UP2 = [2440, 2820], SINK = 2960, END = 3440;
  /** Нырнула и выпрыгнула: 0 в земле, выше 1 подлетела. @param {number} t @param {number[]} ab */
  const dive = (t, ab) => 1 - inn(seg(t, ab), 1.8), leap = (/** @type {number} */ t, /** @type {number[]} */ ab) => out(part(t, ab[0], ab[0] + 130), 2);
  const circle = (/** @type {ReturnType<typeof fairyRing>} */ l, /** @type {number} */ T, /** @type {number} */ t, /** @type {number} */ glow) => {
    for (const m of l) { const u = t - T - m.T, q = out(part(u, 0, 260), 2), dn = inn(part(t, SINK + m.T * .4, SINK + 300 + m.T * .4), 1.6), z = q * (1 + .22 * ring(u - 260, 90, 40)) * (1 - dn); if (z <= .02) continue; const W = m.h * .9; at(g, m.x, m.y, .05 * Math.sin(t / 300 + m.s) + .12 * glow * Math.sin(t / 60 + m.s), 1.1 - .1 * z, z, () => put(g, SHROOM, -W / 2, -m.h, W, m.h, fine(), { TINT: m.tint, GL: .35 + .65 * glow, S: m.s })); }
  };
  return { ms: END + 40, begin() { tw.take(); press(S, me.el, .3); }, step(t) {
    const g1 = hold(t, IN[0] - 260, IN[0], UP[0], UP[1]), g2 = hold(t, IN2[0] - 260, IN2[0], UP2[0], UP2[1]), gl = Math.max(g1, g2);
    for (const c of [[me.x, me.y], [p.x, p.y]]) { lo.save(); lo.translate(c[0], c[1]); lo.scale(me.w / me.h * .8, 1); F.light(lo, 0, 0, me.h * 1.15, .55 * gl, '120, 255, 214'); lo.restore(); }
    if (tw.away) {
      const home = t < IN[1] || t >= UP2[0], q = t < IN[1] ? dive(t, IN) : t < UP[0] ? 0 : t < IN2[0] ? leap(t, UP) : t < IN2[1] ? dive(t, IN2) : t < UP2[0] ? 0 : leap(t, UP2), J = t < IN2[0] ? UP : UP2, air = t >= J[0] && t < J[1] ? Math.sin(seg(t, J) * Math.PI) : 0, sq = ring(t - J[1], 110, 42) * (t >= J[1] && t < J[1] + 500 ? 1 : 0), wind = t < IN[0] ? hump(t, IN[0] - 170, IN[0]) : hump(t, IN2[0] - 170, IN2[0]);
      if (q > .03) { const pose = { x: home ? 0 : dx, y: (home ? 0 : dy) + (1 - q) * me.h * .32 - air * 46 * k - wind * 5 * k, r: (1 - q) * (home ? 7 : -7), sx: q ** .55 * (1 + .05 * sq + .03 * wind), sy: q * (1 - .12 * sq + .06 * wind) }; if (!home) under(g, me, pose); tw.draw(g, pose); }
    }
    circle(A, GROW[0], t, g1 + g2); circle(B, GROW[1] - 60, t, g1 + g2);
    [[IN[1], me], [IN2[1], p], [UP[0], p], [UP2[0], me]].forEach(([T, c], i) => one(i, t >= /** @type {number} */ (T), () => { const { x, y } = /** @type {Tile} */ (c); smoke(F, 'fey', x, y, 0, Math.PI, 12, 150 * k, 24 * k, { a: .75 }); spray(F, x, y, -Math.PI / 2, 1.5, 18, 210 * k, 'leaf', { fall: 160 }); }));
    [UP[1], UP2[1]].forEach((T, i) => one(`l${i}`, t >= T, () => { const c = i ? me : p; dust(w, c.x, c.y + me.h * .5, me.w * .45, 10); shove(S, c, { push: 5, far: 120, list: rest(w) }); if (i) tw.put(.5); }));
    // споры: каждый гриб пыхнул на прощание
    [A, B].forEach((l, i) => one(`s${i}`, t >= SINK - 40, () => { for (const m of l) for (let j = 3; j--;) F.dot('s', m.x + rnd(-6, 6), m.y - m.h * .7, rnd(-34, 34), rnd(-80, -20), { ramp: [[.4, '#f2ffe0'], [1, '#8fe0b8']], r: rnd(.7, 1.7), fall: -10, drag: 1.6, len: .002, life: rnd(.6, 1.2) }); }));
  } };
});

/** Знак стражи на плитке: щит в щите, линии бегут от удара. Ноль в середине. @param {CanvasRenderingContext2D} g @param {Tile} p @param {number} q докуда дошло @param {number} a @param {number} k */
function mark(g, p, q, a, k) {
  if (a <= .01) return; g.save(); g.lineCap = g.lineJoin = 'round'; g.shadowColor = 'rgb(110, 180, 255)'; g.shadowBlur = 11 * k; const W = p.w / 2 - 5, H = p.h / 2 - 5, L = (W + H) * 4;
  for (const [z, lw, b] of [[1, 2.2, 1], [.72, 1.4, .8], [.46, 1.1, .6]]) { g.beginPath(); g.moveTo(0, -H * z); g.lineTo(W * z, -H * z); g.lineTo(W * z, H * z * .2); g.quadraticCurveTo(W * z * .8, H * z * .9, 0, H * z); g.quadraticCurveTo(-W * z * .8, H * z * .9, -W * z, H * z * .2); g.lineTo(-W * z, -H * z); g.lineTo(0, -H * z); g.setLineDash([L * q, L * 2]); g.strokeStyle = `rgba(206, 232, 255, ${a * b})`; g.lineWidth = lw * k; g.stroke(); }
  g.restore();
}
/** @type {Way} */
const guardian = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, tw = twin(w, me), p = foe(w, 112 * k), alone = p.el === me.el, dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, sx = -dy / D, sy = dx / D, L = clamp((p.y - v.t) * .9, 150 * k, 250 * k), COME = 520, GO = [560, 860], HIT = 1040, OFF = [1180, 1640], BACK = [2200, 2860], one = once(), A = Math.PI / 2 + (p.x > v.x ? .2 : -.2);
  const there = (/** @type {number} */ t) => inn(seg(t, GO), 1.5) * (1 - both(seg(t, BACK)));
  return { ms: BACK[1] + 60, begin() {
    tw.take(); if (alone) return; go(w, p, 120, BACK[1], (t) => { const q = both(part(t, GO[0] + 150, GO[1] + 130)) * (1 - both(seg(t, BACK))), arc = Math.sin(q * Math.PI) * 30 * k, fear = hold(t, 260, 480, GO[1], GO[1] + 100); return { x: -dx * q + sx * arc + Math.sin(t / 19) * 1.5 * fear, y: -dy * q + sy * arc, r: 5 * Math.sin(q * Math.PI), sx: 1 - .05 * fear, sy: 1 - .07 * fear }; }, 100);
  }, step(t) {
    const q = there(t), u = t - HIT, z = ring(u, 170, 38), x = dx * q, y = dy * q + (alone ? 0 : 0) + 8 * k * z, crouch = hump(t, GO[0] - 160, GO[0] + 60);
    // чужой клинок: висит над соседней, рубит, отскакивает
    const near0 = out(part(t, 0, COME), 2), chop = inn(part(t, HIT - 170, HIT), 2), o = seg(t, OFF), lift = (1 - near0) * (L + 70 * k) + (1 - chop) * 74 * k + (u > 60 ? out(o, 1.6) * (p.t - v.t + L + 40) : 0), tx = p.x + (u > 0 ? Math.sin(o * 2) * 40 * k : 0), ty = p.t + 7 * k * chop - lift, a = A - .16 * (1 - chop) * Math.sign(A - Math.PI / 2) * -1 + o * 2.6 * (p.x > v.x ? 1 : -1);
    F.light(lo, p.x, p.y, me.w * .7, .4 * hold(t, HIT, HIT + 120, 1800, 2300), '110, 180, 255');
    if (tw.away) { tw.draw(g, { x, y, sx: 1 + .05 * crouch + .04 * z, sy: 1 - .1 * crouch - .12 * z, r: 1.5 * z }); if (u > 0) { g.save(); g.translate(me.x + x, me.y + y); g.scale(1 + .04 * z, 1 - .12 * z); mark(g, me, out(part(u, 0, 360), 2), 1 - part(t, 1950, 2300), k); g.restore(); } }
    if (o < 1) at(g, tx - Math.cos(a) * L, ty - Math.sin(a) * L, a, 1, 1, () => blade(g, L, 'steel', 0, t, 1, .2));
    one('go', t >= GO[0], () => smoke(F, 'dust', me.x, me.t + me.h, Math.atan2(-dy, -dx), .8, 12, 200 * k, 18 * k)); one('bump', t >= GO[1] - 40, () => shove(S, p, { push: 5, far: 110, list: rest(w, p) }));
    one('hit', u >= 0, () => { spray(F, p.x, p.t + 4, -Math.PI / 2, 1.4, 46, 430 * k, 'steel'); spray(F, p.x, p.t + 6, 0, Math.PI, 16, 240 * k, 'mana', { fall: 0 }); shove(S, p, { push: 10, far: 170 * k, list: rest(w, p) }); dust(w, p.x, p.t + p.h, p.w * .5, 14); });
    one('home', t >= BACK[1], () => { tw.put(.4); });
  } };
});

/** @type {Way} */
const clockwork = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, tw = twin(w, me), s = me.x < v.x ? 1 : -1, KW = clamp(me.h * 1.25, 52, 78) * Math.min(1.15, k), KH = KW * .72, IN = 420, TURN = [[560, 860], [980, 1280], [1400, 1720]], GO = 1920, STOP = 3260, END = 3620, one = once(), RX = Math.min(54 * k, Math.max(20, (v.w - me.w) * .32)), RY = 25 * k, G = [{ x: -.22, r: .74, n: 14, cu: 0 }, { x: .17, r: .52, n: 10, cu: 1 }, { x: .4, r: .38, n: 8, cu: 0 }], open = Math.min(20 * k, me.h * .4);
  const wound = (/** @type {number} */ t) => TURN.reduce((a, ab) => a + both(seg(t, ab)), 0);
  /** Завод тратится: шаги всё медленнее. @param {number} t */
  const spent = (t) => 1 - (1 - part(t, GO, STOP)) ** 1.7;
  return { ms: END, begin() { tw.take(); press(S, me.el, .3); }, step(t) {
    if (!tw.away) return;
    const w0 = wound(t), e = spent(t), live = t > GO && t < STOP, ang = w0 * Math.PI - e * Math.PI * 9, tight = TURN.reduce((a, ab) => a + hump(t, ab[0], ab[1] + 60), 0), st = e * 9, walk = live ? Math.min(1, (t - GO) / 120) * (1 - part(t, STOP - 160, STOP)) : 0;
    const a = e * TAU, x = Math.sin(a) * RX * s, y = (1 - Math.cos(a)) * RY * (me.y > v.y ? -1 : 1) - Math.abs(Math.sin(st * Math.PI)) * 8 * k * walk, r = Math.sin(st * Math.PI) * 6.5 * walk + s * 2.4 * tight, pose = { x, y, r, sx: 1 - .025 * tight, sy: 1 - .045 * tight };
    // под плиткой ход: сверху видны бегущие шестерни
    const gu = both(part(t, IN - 60, IN + 220)) * (1 - both(part(t, STOP + 40, END - 60)));
    at(g, me.x + x, me.y + y, r * Math.PI / 180, 1, 1, () => { let turn = ang * .5; for (const c of G) { const R = me.h * c.r; put(g, GEAR, c.x * me.w * s - R, -me.h / 2 - open * gu + (R - open * .9) * 1 - R + 2, R * 2, R * 2, fine(), { N: c.n, TURN: turn, CU: c.cu }); turn *= -c.n / 8; } });
    tw.draw(g, pose);
    const kin = inn(part(t, 40, IN), 1.7), kout = inn(part(t, STOP + 60, END - 60), 1.6), far = (1 - kin) * (s > 0 ? v.l + v.w - me.l - me.w + KW : me.l - v.l + KW) + kout * 70 * k, kx = me.x + x + s * (me.w / 2 - KW * .16 + far) * Math.cos(r * Math.PI / 180), ky = me.y + y + s * me.w / 2 * Math.sin(r * Math.PI / 180) + kout * kout * 60 * k;
    if (kout < 1) at(g, kx, ky, r * Math.PI / 180 + kout * s * 1.6, s, 1, () => { g.globalAlpha *= 1 - part(kout, .5, 1); put(g, KEY, 0, -KH / 2, KW, KH, fine(), { ANG: ang }); });
    one('in', t >= IN, () => { spray(F, me.x + s * me.w / 2, me.y, s > 0 ? 0 : Math.PI, 1, 14, 170 * k, 'steel'); shove(S, me, { push: 3, far: 90, list: rest(w) }); });
    TURN.forEach((ab, i) => one(`c${i}`, t >= ab[1], () => spray(F, me.x + s * me.w / 2, me.y, s > 0 ? 0 : Math.PI, 1.4, 5 + i * 3, 130 * k, 'gold')));
    if (live) for (let i = 1; i <= 9; i++) one(`s${i}`, st >= i - .02, () => { dust(w, me.x + x, me.y + y + me.h * .5, me.w * .34, 5); });
    one('end', t >= END - 40, () => tw.put(.3));
  } };
});

/** @type {Way} */
const feline = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, tw = twin(w, me), N = 4, one = once(), all = near(w, me, 9), CR = [80, 420], R1 = [420, 1380], WAIT = 1860, R2 = [1860, 2360], END = 2820;
  // четыре опоры вокруг: в разные стороны, чтобы отталкиваться
  /** @type {Tile[]} */ const hops = []; for (let i = 0; i < N; i++) { const a = -Math.PI / 2 + (i + .5) * TAU / N * (me.x < v.x ? 1 : -1), l = all.filter((p) => !hops.includes(p)).sort((p, q) => Math.cos(Math.atan2(q.y - me.y, q.x - me.x) - a) * 90 - Math.hypot(q.x - me.x, q.y - me.y) * .3 - (Math.cos(Math.atan2(p.y - me.y, p.x - me.x) - a) * 90 - Math.hypot(p.x - me.x, p.y - me.y) * .3)); if (l[0]) hops.push(l[0]); }
  const pts = /** @type {P[]} */ ([[0, 0], ...hops.map((p) => { const dx = p.x - me.x, dy = p.y - me.y, z = 1 - Math.min(.5, 24 * k / (Math.hypot(dx, dy) || 1)); return /** @type {P} */ ([clamp(dx * z, v.l + me.w * .42 - me.x, v.l + v.w - me.w * .42 - me.x), clamp(dy * z, v.t + me.h * .5 - me.y, v.t + v.h - me.h * .5 - me.y)]); }), [0, 0]]), M = pts.length - 1;
  /** Доля пути: между опорами летит, на опоре на миг собирается. @param {number} t @param {number[]} ab */
  const run = (t, ab) => { const u = seg(t, ab) * M, i = Math.min(M - 1, Math.floor(u)), f = u - i; return (i + mix(f, both(f), .75)) / M; };
  const where = (/** @type {number} */ t) => (t < R1[0] ? 0 : t < WAIT ? run(t, R1) : run(t, R2) % 1);
  return { ms: END, begin() {
    tw.take(); for (const [j, p] of hops.entries()) for (const [i, ab] of [R1, R2].entries()) { const T = mix(ab[0], ab[1], (j + 1) / M), dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1; S.move(p.el, [{ transform: 'none' }, { transform: `translate(${dx / D * 11 * k}px, ${dy / D * 11 * k}px) rotate(${j % 2 ? 3 : -3}deg) scale(.96)`, offset: .2 }, { transform: `translate(${-dx / D * 3 * k}px, ${-dy / D * 3 * k}px)`, offset: .55 }, { transform: 'none' }], { delay: T - 20, duration: i ? 260 : 380, easing: 'ease-out' }); }
  }, step(t) {
    if (!tw.away) return; const fast = t >= R2[0], ab = fast ? R2 : R1, q = where(t), [x, y] = road(pts, q), mv = t > ab[0] && t < ab[1], [x1, y1] = road(pts, Math.min(1, q + .02)), a = Math.atan2(y1 - y, x1 - x), f = mv ? Math.abs(Math.sin(q * M * Math.PI)) : 0, cr = hump(t, CR[0], CR[1] + 40) + hold(t, R1[1], R1[1] + 160, WAIT - 40, WAIT + 30), soft = ring(t - R2[1], 150, 90) * (t > R2[1] ? 1 : 0), shiver = fast ? 0 : hold(t, R1[1] + 200, R1[1] + 260, WAIT - 60, WAIT) * Math.sin(t / 16) * .8;
    // след в воздухе: где только что была
    if (mv && f > .2) for (let i = fast ? 5 : 3; i--;) { const [X, Y] = road(pts, Math.max(0, q - (i + 1) * (fast ? .026 : .013))); tw.draw(g, { x: X, y: Y, r: Math.cos(a) * 3 * f, sx: 1, sy: .94 }, (fast ? .2 : .13) * f * (1 - i / 6)); }
    tw.draw(g, { x: x + shiver, y: y + 3 * k * cr, r: Math.cos(a) * 5 * f, sx: 1 + .05 * cr + .05 * f + .04 * soft, sy: 1 - .17 * cr - .05 * f - .1 * soft });
    if (mv) for (let i = times(fast ? 2.4 : 1); i--;) F.dot('s', me.x + x + rnd(-.45, .45) * me.w, me.y + y + rnd(-.5, .5) * me.h, -Math.cos(a) * 60, -Math.sin(a) * 60, { ramp: [[.4, '#ffe9bd'], [1, '#c98a45']], r: rnd(.6, 1.3), fall: 0, len: .02, life: rnd(.16, .34) });
    one('home', t >= END - 60, () => tw.put(.12));
  } };
});

/** Самая близкая плитка с каждой стороны. @param {World} w @returns {Tile[]} */
const jaws = (w) => { const { me } = w, l = near(w, me, 10), D = (/** @type {Tile} */ p) => Math.hypot(p.x - me.x, p.y - me.y), a = l[0]; if (!a) return []; const b = l.slice(1).sort((p, q) => ((p.x - me.x) * (a.x - me.x) + (p.y - me.y) * (a.y - me.y)) / D(p) - ((q.x - me.x) * (a.x - me.x) + (q.y - me.y) * (a.y - me.y)) / D(q) + (D(p) - D(q)) * .4)[0]; return b ? [a, b] : [a]; };
/** @type {Way} */
const soapy = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, tw = twin(w, me), J = jaws(w), one = once(), WETS = [80, 700], LUNGE = [700, 960], POP = 1060, AIR = [1060, 1560], CLASH = 1180, HOME = [2160, 2860], a = J[0], vert = a ? Math.abs(a.y - me.y) > Math.abs(a.x - me.x) : false;
  // вылетает поперёк хватки, туда, где просторнее
  const far = clamp(84 * k, 50, 130), ox = vert ? (me.x < v.x ? 1 : -1) * Math.min(far, Math.max(26, (me.x < v.x ? v.l + v.w - me.l - me.w : me.l - v.l) + me.w * .28)) : 0, oy = vert ? 0 : (me.y < v.y ? 1 : -1) * far;
  return { ms: HOME[1] + 60, begin() {
    tw.take(); for (const p of J) { const dx = me.x - p.x, dy = me.y - p.y, D = Math.hypot(dx, dy) || 1, gap = vert ? Math.max(0, Math.abs(dy) - (me.h + p.h) / 2) : Math.max(0, Math.abs(dx) - (me.w + p.w) / 2), e = gap + (vert ? me.h * .16 : me.w * .07), full = gap + (vert ? me.h * .5 : me.w * .5) - 1; go(w, p, 420, HOME[1] - 200, (t) => { const wind = hump(t, 460, LUNGE[0]), h = inn(part(t, LUNGE[0], LUNGE[1]), 1.8), c = inn(part(t, POP, CLASH), 1.6), off = both(part(t, 1700, 2200)), m = (e * h + (full - e) * c) * (1 - off) - 9 * k * wind, z = ring(t - CLASH, 180, 44) * (t > CLASH ? 1 : 0); return { x: dx / D * (vert ? 0 : m) - dx / D * 9 * k * z, y: dy / D * (vert ? m : 0) - dy / D * 9 * k * z, r: (p === a ? 1 : -1) * 5 * z, sx: 1 - .03 * Math.abs(z), sy: 1 }; }, 110); }
  }, step(t) {
    if (!tw.away) return; const wet = both(seg(t, WETS)), grip = hold(t, LUNGE[1] - 60, LUNGE[1], POP, POP + 60), q = out(seg(t, AIR), 2.2), h = both(seg(t, HOME)), slide = q * (1 - h), arc = Math.sin(seg(t, AIR) * Math.PI) * 26 * k, wob = ring(t - AIR[1], 260, 58) * (t > AIR[1] ? 1 : 0), pose = { x: ox * slide, y: oy * slide - arc, r: 12 * Math.sin(seg(t, AIR) * Math.PI) * Math.sign(ox || oy) + 3 * wob - 3 * Math.sin(h * Math.PI), sx: (vert ? 1 + .09 * grip : 1 - .15 * grip) + .03 * wob, sy: (vert ? 1 - .3 * grip : 1 + .12 * grip) - .05 * wob };
    tw.draw(g, pose); at(g, me.x + pose.x, me.y + pose.y, pose.r * Math.PI / 180, pose.sx, pose.sy, () => put(g, SOAP, -me.w / 2, -me.h / 2, me.w, me.h, fine(), { t: t / 1000 * (1 + 2 * grip), WET: wet, S: 2 }));
    const bub = (/** @type {number} */ n, /** @type {number} */ V) => { for (let i = n; i--;) F.dot('d', me.x + pose.x + rnd(-.5, .5) * me.w, me.y + pose.y + rnd(-.5, .5) * me.h, rnd(-1, 1) * V, rnd(-1, .3) * V, { c: ['rgba(255, 255, 255, .95)', 'rgba(180, 220, 255, .35)'], r: rnd(1.4, 4.4) * k, life: rnd(.4, 1), fall: -30, drag: 2.4 }); };
    if (t > WETS[0] && t < WETS[1]) bub(times(.6), 50 * k); if (slide > .05 && (q < 1 || (h > 0 && h < 1))) bub(times(.7), 40 * k);
    one('pop', t >= POP, () => { bub(26, 260 * k); spray(F, me.x, me.y, 0, Math.PI, 14, 260 * k, 'water'); });
    one('clash', t >= CLASH && J.length > 1, () => { spray(F, me.x, me.y, 0, Math.PI, 22, 260 * k, 'steel'); dust(w, me.x, me.y + 6, me.w * .3, 12); shove(S, me, { push: 6, far: 130, list: rest(w, ...J) }); });
    one('home', t >= HOME[1], () => tw.put(.3));
  } };
});

/** @type {Way} */
const ambush = timed((w) => {
  const { S, F, hi: g, me, k, view: v } = w, tw = twin(w, me), p = foe(w, 125 * k), alone = p.el === me.el, dx = p.x - me.x, dy = p.y - me.y, SNEAK = [240, 960], P1 = [1320, 1480, 1720, 1820], P2 = [2060, 2240, 2560, 2660], HOME = [2700, 3240], one = once(), side = p.x < v.x ? 1 : -1, z = Math.min(.92, p.w / me.w * .94, p.h / me.h * .94);
  return { ms: HOME[1] + 60, begin() { tw.take(); if (!alone) go(w, p, SNEAK[1] - 60, HOME[1], (t) => { const a = ring(t - SNEAK[1], 120, 40) * (t > SNEAK[1] ? 1 : 0); return { x: 2.4 * a, r: .8 * a }; }, 40); }, step(t) {
    if (!tw.away) return; const low = both(part(t, 40, SNEAK[0])) * (1 - both(part(t, HOME[1] - 200, HOME[1]))), q = both(seg(t, SNEAK)) * (1 - both(seg(t, HOME))), step = Math.sin(q * Math.PI * 5) * (q > .02 && q < .98 ? 1 : 0), pk = (/** @type {number[]} */ P) => hold(t, P[0], P[1], P[2], P[3]), a = pk(P1), b = pk(P2);
    const out0 = Math.min(26 * k, p.w * .22), px = side * a * (p.w * (1 - z) / 2 + out0) - side * b * out0 * .7, py = -b * (p.h * .5 + 3) - a * p.h * .1, pose = { x: dx * q + px, y: dy * q + py - Math.abs(step) * 2.5 * k, r: side * a * 5 - side * b * 6 + step * 1.4, sx: mix(1, z, low), sy: mix(1, z * (q > .97 ? 1 : .78), low) };
    // за соседней плиткой не видно: рисуем всё, кроме неё
    const cover = !alone && q > .5; g.save(); if (cover) { g.beginPath(); g.rect(v.l - 40, v.t - 40, v.w + 80, v.h + 80); g.roundRect(p.l, p.t, p.w, p.h, 9); g.clip('evenodd'); } g.shadowColor = `rgba(4, 3, 9, ${.5 * low})`; g.shadowBlur = 10 * k; tw.draw(g, pose); g.restore();
    if (q > .02 && q < .98 && Math.abs(step) < .12) for (let i = times(1); i--;) F.puff('dust', me.x + pose.x + rnd(-.4, .4) * me.w, me.y + pose.y + me.h * .4, rnd(-20, 20), rnd(-14, 0), 3, rnd(7, 12) * k, .35, { a: .4 });
    one('home', t >= HOME[1], () => tw.put(.4)); void S;
  } };
});

/** @type {Way} */
const grovel = timed((w) => {
  const { S, F, me, k, view: v } = w, L = near(w, me, 3), bows = [420, 960, 1500], one = once(), KICK = 2180, END = 2960, fool = L.find((p) => p.y > v.t + 60) || L[0], pal = fool && cards(w).filter((p) => !L.includes(p)).sort((a, b) => Math.hypot(a.x - fool.x, a.y - fool.y) - Math.hypot(b.x - fool.x, b.y - fool.y))[0];
  const dip = (/** @type {number} */ t) => bows.reduce((a, T) => Math.max(a, inn(part(t, T - 230, T), 1.8) * (1 - .55 * both(part(t, T + 90, T + 300)))), 0) * (1 - both(part(t, 2520, END)));
  return { ms: END, begin() {
    go(w, me, 60, END, (t) => { const d = dip(t), h = bows.reduce((a, T) => a + ring(t - T, 80, 30), 0); return { x: Math.sin(t / 15) * 1.3 * d, y: me.h * .24 * d + 2 * k * h, sx: 1 - .07 * d, sy: 1 - .46 * d }; }, 170);
    for (const p of L) { const dx = me.x - p.x, dy = me.y - p.y, D = Math.hypot(dx, dy) || 1; go(w, p, 620, END, (t) => { const h = hold(t, 700 + D * .5, 1250 + D * .5, KICK - 20, KICK + 240), z = ring(t - KICK, 220, 60) * (p === fool && t > KICK ? 1 : 0), fall = p === fool ? hold(t, KICK, KICK + 110, KICK + 260, END - 60) : 0; return { x: dx / D * (13 * h + 15 * fall) * k, y: dy / D * (11 * h + 12 * fall) * k - 5 * k * h, r: (dx > 0 ? 1 : -1) * (5 * h + 13 * fall + 5 * z), sx: 1 + .06 * h, sy: 1 + .06 * h - .05 * z }; }, 110); }
    if (pal && fool) { const dx = fool.x - pal.x, dy = fool.y - pal.y, D = Math.hypot(dx, dy) || 1, reach = Math.max(14, D - Math.min((pal.w + fool.w) / 2 / Math.max(.02, Math.abs(dx / D)), (pal.h + fool.h) / 2 / Math.max(.02, Math.abs(dy / D)))) + 5 * k; go(w, pal, KICK - 460, KICK + 460, (t) => { const q = inn(part(t, KICK - 180, KICK), 1.9) * (1 - both(part(t, KICK + 60, KICK + 440))), b = hump(t, KICK - 440, KICK - 160); return { x: dx / D * (reach * q - 12 * k * b), y: dy / D * (reach * q - 12 * k * b), sx: 1 - .03 * b, sy: 1 - .05 * b }; }, 70); }
  }, step(t) {
    bows.forEach((T, i) => one(i, t >= T, () => { dust(w, me.x, me.t + me.h, me.w * .5, 8); drops(F, me.x + rnd(-.3, .3) * me.w, me.y, 5, 150 * k, ['#ffffff', '#9fd4f2'], { r: rnd(1.4, 2.6) * k }); }));
    if (dip(t) > .4) for (let i = times(.16); i--;) F.dot('d', me.x + rnd(-.45, .45) * me.w, me.y + me.h * .1, rnd(-50, 50), rnd(-90, -20), { c: ['#ffffff', '#9fd4f2'], r: rnd(1.2, 2.4) * k, life: .5, fall: 520 });
    if (fool) one('kick', t >= KICK, () => { spray(F, fool.x, fool.y, 0, Math.PI, 26, 330 * k, 'steel'); shove(S, fool, { push: 7, far: 120, list: rest(w, ...L, .../** @type {Tile[]} */ (pal ? [pal] : [])) }); dust(w, fool.x, fool.t + fool.h, fool.w * .5, 12); });
  } };
});

/** @type {Way} */
const charge = timed((w) => {
  const { S, F, lo, hi: g, me, k } = w, tw = twin(w, me), p = foe(w, 250 * k), alone = p.el === me.el, dx = alone ? 0 : p.x - me.x, dy = alone ? -60 : p.y - me.y, D = Math.hypot(dx, dy) || 1, ux = dx / D, uy = dy / D, A = Math.atan2(dy, dx), reach = Math.max(18 * k, D - Math.min((me.w + p.w) / 2 / Math.max(.02, Math.abs(ux)), (me.h + p.h) / 2 / Math.max(.02, Math.abs(uy))) - 3 * k), STEP = [300, 620, 920], GO = [1060, 1480], BACK = [2460, 3080], one = once(), H = clamp(me.h * .78, 34, 60) * k, x0 = me.x + ux * 8, y0 = me.y + uy * 8;
  const run = (/** @type {number} */ t) => inn(seg(t, GO), 1.7) * (1 - both(seg(t, BACK)));
  return { ms: BACK[1] + 60, begin() {
    tw.take(); if (alone) return;
    for (const n of cards(w)) { if (n.el === p.el) continue; const c = (n.x - me.x) * ux + (n.y - me.y) * uy, d = -(n.x - me.x) * uy + (n.y - me.y) * ux, R = (Math.abs(uy) * (me.w + n.w) + Math.abs(ux) * (me.h + n.h)) / 2; if (c < 10 || c > reach + 10 || Math.abs(d) > R) continue; const s = d >= 0 ? 1 : -1, T = mix(GO[0], GO[1], (Math.max(0, c - 30 * k) / reach) ** (1 / 1.7)), f = Math.min(34 * k, R - Math.abs(d) + 6); go(w, n, T, BACK[1], (t) => { const q = out(part(t, T, T + 170), 2.4) * (1 - both(part(t, BACK[0] - 60, BACK[1]))); return { x: -uy * s * f * q, y: ux * s * f * q, r: s * 7 * q + 2 * Math.sin((t - T) / 30) * Math.exp(-(t - T) / 220) }; }, 60); }
    go(w, p, GO[1] - 80, BACK[1], (t) => { const h = hold(t, GO[1] - 60, GO[1] + 160, BACK[0], BACK[1]), z = hold(t, GO[1] + 240, GO[1] + 420, 2160, 2420); return { x: ux * 10 * k * h + Math.sin(t / 22) * 1.6 * z, y: uy * 10 * k * h, sx: 1 - .08 * h, sy: 1 - .08 * h }; }, 90);
  }, step(t) {
    if (!tw.away) return; const q = run(t), x = ux * reach * q, y = uy * reach * q, st = STEP.reduce((a, T, i) => a + (t > T ? ring(t - T, 100, 36) * (.55 + .3 * i) : 0), 0), up = STEP.reduce((a, T) => a + hump(t, T - 210, T), 0), stop = ring(t - GO[1], 150, 46) * (t > GO[1] ? 1 : 0), mv = t > GO[0] && t < GO[1], breath = t > GO[1] + 200 && t < 2300 ? Math.sin((t - GO[1]) / 150) : 0;
    // борозда остаётся там, где прошла
    const far = out(part(t, GO[0], GO[1]), 1) ** 1.7 * reach, off = part(t, 1900, 2900); if (!alone && far > 20 && off < 1) at(lo, x0, y0, A, 1, 1, () => put(lo, RELIEF, 0, -H / 2, reach + 14, H, 1, { MODE: 1, A: [0, 0], C: [0, 0], RAD: 1, UP: 1, HD: far, AL: 1 - both(off), t: 0 }));
    tw.draw(g, { x: x - ux * 5 * k * hump(t, STEP[2], GO[0] + 40), y: y - 9 * k * up + 5 * k * st, r: ux * (6 * (mv ? seg(t, GO) : 0) - 3 * stop), sx: 1 + .04 * st + .05 * stop * Math.abs(ux) + .015 * breath, sy: 1 - .09 * st + .05 * stop + .025 * breath });
    STEP.forEach((T, i) => one(i, t >= T, () => { dust(w, me.x, me.t + me.h, me.w * .5, 8 + i * 5); shove(S, me, { push: 4 + i * 4, far: 110 + i * 40, list: rest(w) }); }));
    if (mv) for (let i = times(2.6); i--;) { const s = Math.random() < .5 ? -1 : 1, a = A + Math.PI + s * rnd(.35, .9), V = rnd(120, 320) * k; F.shard(me.x + x - ux * me.w * .3 * Math.abs(ux), me.y + y + me.h * .3, Math.cos(a) * V, Math.sin(a) * V, rnd(2, 5) * k, ['#8a6a48', '#4a3422', ''], { vz: rnd(80, 260), life: rnd(.35, .7) }); if (i % 2) F.puff('dust', me.x + x, me.y + y + me.h * .3, Math.cos(a) * V * .5, Math.sin(a) * V * .5, 6 * k, rnd(16, 28) * k, rnd(.35, .6), { a: .7 }); }
    one('stop', t >= GO[1], () => { spray(F, me.x + x + ux * me.w * .4, me.y + y + uy * me.h * .5, A, .9, 20, 300 * k, 'steel'); smoke(F, 'dust', me.x + x, me.y + y + me.h * .4, A, .9, 18, 280 * k, 28 * k); shove(S, { x: me.x + x, y: me.y + y }, { push: 9, far: 150, list: rest(w, p) }); });
    // дышит в лицо: два тяжёлых выдоха
    for (const T of [GO[1] + 300, GO[1] + 700]) if (t > T && t < T + 240) for (let i = times(1.6); i--;) for (const s of [-1, 1]) F.puff('fog', me.x + x + ux * me.w * .5 * Math.abs(ux) - uy * s * 12 * k, me.y + y + uy * me.h * .5 + ux * s * 12 * k, ux * rnd(90, 190) - uy * s * rnd(10, 50), uy * rnd(90, 190) + ux * s * rnd(10, 50), 4 * k, rnd(12, 24) * k, rnd(.4, .7), { a: .5 });
    one('home', t >= BACK[1], () => { tw.put(.5); dust(w, me.x, me.t + me.h, me.w * .4, 8); });
  } };
});

/** @type {Record<string, [Way, number]>} */
const OWN = {
  'blessing-of-the-raven-queen': [ravenQueen, 3400], 'fey-step': [feyStep, 3500], 'vigilant-guardian': [guardian, 2940], 'tinker-toy': [clockwork, 3640], 'felines-agility': [feline, 2840],
  'nimble-disengage': [soapy, 2940], 'nimble-hide': [ambush, 3320], 'grovel-cower-and-beg': [grovel, 2980], aggressive: [charge, 3160], ...BODY,
};
/** Второе издание той же расы делает то же самое тем же рисунком. */
const AGAIN = ['blessing-of-the-raven-queen', 'fey-step', 'radiant-soul', 'radiant-consumption', 'necrotic-shroud', 'hidden-step'];
/** @type {Record<string, [Way, number]>} */
export const WAYS = { ...OWN, ...Object.fromEntries(AGAIN.map((id) => [`${id}-2022`, OWN[id]])) };
