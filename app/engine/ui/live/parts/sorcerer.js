// УМЕНИЯ ЧАРОДЕЯ, ОСТАЛЬНЫЕ ИСТОКИ (заход 1, порция 3.10): дракон, божественная душа, тень, буря. Аберрация, заводная душа и луна:
// sorcerer-far.js; вещи: sorcerer-draw.js; броски: sorcerer-rolls.js; материалы: sorcerer-mats.js; смерть, которую обманули:
// sorcerer-hurt.js. Закон части: чародей не читает заклинание, сила уже в нём. Поэтому каждая сцена выходит из его плитки, и по
// веществу видно, чья это кровь.
//
// СЦЕНАРИИ (причина, носитель, контакт, материал, последствие, возврат)
// ДРАКОН
//  сопротивление стихии предка — из-под плитки выползает чешуйчатый хвост, обвивает её кольцом; из-за края в него бьёт сгусток
//    стихии и разбивается: удар светом уходит по чешуе до кончика и выходит паром. Хвост втягивается обратно под плитку.
//  аура трепета (держим) — из-под плитки под весь лист выскальзывает золотой дракон: в щелях видно, как идёт его чешуя, и плитки
//    одна за другой всплывают у него на спине и замирают. Сделал круг и нырнул в знак.
//  аура страха (держим) — тяжёлые шаги того, кого не видно: в листе вминается огромный горячий след, ещё один и ещё; от каждого всё
//    подпрыгивает. Тишина. Рёв: плитки отбрасывает прочь, они дрожат. Жар следов стекает в знак.
// БОЖЕСТВЕННАЯ ДУША
//  неземное восстановление — плитка осела на бок, вся в трещинах; сверху на неё, как обруч, опускается нимб: всё, что он прошёл,
//    целое и светлое. Дошёл до низа, и плитка стоит ровно. Нимб сжимается в её край.
//  усиленное лечение играет на кубике (sorcerer-rolls.js).
// ТЕНЬ
//  гончая дурного предзнаменования — из плитки вытекает лужа тени, из лужи встаёт волк; прыжок на соседнюю, та сжалась; прыжок во
//    вкладку «Призванные».
//  хождение по теням — плитка складывается в щёлочку, темнеет и уползает лентой тени по щелям; у дальней выросла из-под её края,
//    огляделась и тем же путём домой.
//  мрачная форма — от всех плиток по щелям сползаются их тени и натекают на нажатую снизу доверху; она уже дым: проходит сквозь
//    соседнюю, та только пошла рябью, и возвращается.
// БУРЯ
//  бурная магия — под плиткой закрутился вихрь, поднял её, как мяч на струе, пронёс в сторону и поставил на место.
//  остановить дождь — по листу хлещет ливень; плитка приподнялась, и капли встали в воздухе, волной от неё к краям; висят, дрожат;
//    потом разошлись от неё в стороны туманом.
//  повернуть ветер — ветер метёт через лист, всё клонится по нему; плитка крутанулась, как флюгер, и струи загнулись и пошли обратно.
//  ярость шторма — соседняя плитка бьёт нажатую, а та полна грозы: разряд с её края отшвыривает обидчицу юзом, на ней трещат искры.
//  душа ветра — ветер подхватил плитку и соседних с ней; они поднялись, прошли хороводом полный круг и сели, каждая на своё место.
import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { ghosts, tug } from '../holds/world.js';
import { foe, round } from '../holds/first.js';
import { card, carry } from '../ways.js';
import { jag } from '../../roll-fx/draw.js';
import { often, timed, times } from './circle1-draw.js';
import { beast } from './druid-draw.js';
import { claw, drop, gust, halo, KIN, line, murk, scales, spring, twister } from './sorcerer-draw.js';
import { above, at, behind, beyond, burst, crawl, dust, entered, faraway, glide, hash, near, once, over, pose, rest, ride, rift, rim, rival, swell, tabOf, TAU } from './sorcerer-craft.js';
import { FAR } from './sorcerer-far.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('../holds/world.js').Scene} Scene */
/** @typedef {import('../ways.js').Way} Way */
/** @typedef {[number, number]} P */

// ── ДРАКОН ──

/** Чем бьёт стихия: искра, клуб, свет. @type {Record<string, [string, string, string]>} */
const BLOW = { fire: ['fire', 'fire', '255, 150, 60'], cold: ['cold', 'fey', '170, 220, 255'], lightning: ['elec', 'fey', '130, 180, 255'], acid: ['acid', 'sick', '190, 230, 70'], poison: ['poi', 'sick', '140, 200, 90'], gold: ['fire', 'fire', '255, 170, 80'] };
/** @type {Way} */
export const kinHide = timed((w) => {
  const { S, F, lo, hi: g, me, k } = w, kin = KIN[w.opts?.type] ? w.opts.type : 'gold', c = KIN[kin], [sp, pf, rgb] = BLOW[kin], WRAP = [60, 560], HIT = 720, RUN = [HIT, 1060], BACK = [1120, 1480], T = 11 * k, do1 = once();
  const Q = (/** @type {number} */ q) => { const [x, y] = round(me, .56 + q * 1.16, mix(2, T * (q > .84 ? 1.9 : .9), Math.min(1, q * 8))); return /** @type {P} */ ([x, y]); };
  const [fx, fy] = beyond(w, 60), hitQ = .43, [hx, hy] = Q(hitQ);
  return { ms: 1500, begin() {
    ride(w, me.el, WRAP[0], BACK[1], (t) => { const q = swell(t, 260, WRAP[1], 1150, BACK[1]), h = Math.sin(part(t, HIT, HIT + 200) * Math.PI); return { transform: pose(4 * h, 5 * h, 0, 1 - .05 * q, 1 - .07 * q) }; }, 40);
  }, step(t) {
    const b = both(over(t, WRAP)) * (1 - inn(over(t, BACK), 1.4)), lit = t > RUN[0] ? both(over(t, RUN)) : -1;
    if (b > .04) { const n = Math.max(4, Math.round(44 * b)), pts = line(n, Q, 0, b); F.light(lo, me.x, me.y, me.w * .9, .22 * b, rgb); behind(w, g, [me], () => scales(g, pts, (q) => T * Math.min(1, .75 + q) * (1 - inn(q, 2.4)) ** .7 + .6, c, 1, lit >= 0 && lit < 1 ? lit : -1)); }
    if (t > 430 && t < HIT) { const q = inn(part(t, 430, HIT), 1.4), x = mix(fx, hx, q), y = mix(fy, hy, q); F.light(g, x, y, 46 * k, .8, rgb); for (let i = times(3); i--;) { F.spark(x + rnd(-7, 7) * k, y + rnd(-7, 7) * k, (fx - hx) * rnd(.1, .6), (fy - hy) * rnd(.1, .6), sp, { life: rnd(.15, .4), fall: 40, r: rnd(1, 2.4) }); F.puff(pf, x, y, (fx - hx) * .2, (fy - hy) * .2, 8 * k, 17 * k, .22, { a: .8 }); } }
    if (t >= HIT) do1('hit', () => { for (let i = 34; i--;) { const a = Math.atan2(fy - hy, fx - hx) + rnd(-1.5, 1.5), v = rnd(60, 360); F.spark(hx, hy, Math.cos(a) * v, Math.sin(a) * v, sp, { life: rnd(.2, .6) }); } for (let i = 7; i--;) F.puff(pf, hx, hy, rnd(-90, 90), rnd(-120, 10), 9 * k, rnd(18, 30) * k, rnd(.25, .45), { a: .7 }); shove(S, { x: hx, y: hy }, { push: 7, far: 110, list: rest(w) }); });
    if (lit >= 0 && lit < 1) { const [x, y] = Q(lit * b); F.light(g, x, y, 34 * k, .7, rgb); if (often(.7)) F.spark(x, y, rnd(-50, 50), rnd(-70, 10), sp, { life: rnd(.2, .4) }); }
    if (t >= RUN[1]) do1('steam', () => { const [x, y] = Q(b); for (let i = 9; i--;) F.puff('dust', x, y, rnd(-30, 30), rnd(-150, -40), 5 * k, rnd(12, 22) * k, rnd(.35, .6), { a: .6 }); });
  } };
});

/** @type {Scene} */
export const aweAura = (w) => {
  const { S, F, lo, me, view: v, c, k } = w, ms = 1320, W = 29 * k * Math.min(1.5, w.f ** .4), Rx = v.w * .39, Ry = Math.min(v.h * .3, 300), cy = clamp(me.y, v.t + Ry, v.t + v.h - Ry), s = me.x < v.x ? 1 : -1;
  // круг под листом: из-под своей плитки, мимо обоих краёв, к знаку
  const Q = glide([[me.x, me.y], [v.x + s * Rx * .45, cy + Ry * .7], [v.x + s * Rx, cy + Ry * .1], [v.x + s * Rx * .7, cy - Ry * .8], [v.x - s * Rx * .1, cy - Ry], [v.x - s * Rx * .85, cy - Ry * .5], [v.x - s * Rx * .95, cy + Ry * .35], [v.x - s * Rx * .3, cy + Ry * .85], [mix(v.x, c.x, .5) + s * Rx * .1, mix(cy, c.y, .4)], [c.x, c.y]]), LEN = .44;
  const head = (/** @type {number} */ t) => both(part(t, 60, ms + 60)) * 1, pts = (/** @type {number} */ h, /** @type {number} */ tail) => line(78, Q, Math.max(0, tail), h);
  let kin = /** @type {{p: Tile, T: number}[]} */ ([]);
  return { ms, begin() {
    S.move(me.el, [{ transform: 'none' }, { transform: 'translateY(-6px) scale(1.05)', offset: .3 }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' });
    // над кем прошла спина, тот всплыл и остался висеть, повернувшись к хозяйке
    kin = w.list.filter((p) => p.el !== me.el).map((p) => { let best = 1e9, T = 0; for (let t = 80; t < ms; t += 25) { const [x, y] = Q(head(t)), d = Math.hypot((p.x - x) / (p.w * .5 + W), (p.y - y) / (p.h * .5 + W)); if (d < best) { best = d; T = t; } } return { p, T: best < 1.5 ? T : -1 }; }).filter((x) => x.T >= 0);
    for (const { p, T } of kin) { const a = clamp((me.x - p.x) / 70, -2.2, 2.2), gone = ms + 120 + Math.min(300, Math.hypot(p.x - c.x, p.y - c.y) * .5); ride(w, p.el, T, gone + 220, (t) => { const u = spring(part(t, T, T + 300)) * (1 - both(part(t, gone, gone + 220))); return { transform: pose(0, -8 * k * u, a * u, 1 + .035 * u), filter: `brightness(${(1 + .3 * u).toFixed(2)}) sepia(${(.25 * u).toFixed(2)})` }; }, 34); }
  }, step(t, o) {
    const h = t < ms ? head(t) : 1, tail = o > 0 ? mix(head(ms) - LEN, 1, inn(part(o, 0, 420), 1.5)) : h - LEN * Math.min(1, h * 1.6); if (h - tail < .004) return;
    const P = pts(h, tail), n = P.length - 1, wave = P.map(([x, y], i) => { const a = Math.sin(i * .3 - t / 95) * 5 * k; return /** @type {P} */ ([x + a, y - a * .5]); });
    for (let i = 6; i < n; i += 14) F.light(lo, P[i][0], P[i][1], W * 3.4, .3, '255, 204, 110');
    w.gaps(lo, () => scales(lo, wave, (q) => W * (.12 + Math.sin(Math.min(1, q * 1.02) * Math.PI) ** .55 * (.55 + .5 * q)) * (q > .93 ? 1 - (q - .93) * 6 : 1), KIN.gold, s, part(t % 700, 0, 700)));
    if (Math.random() < .8) { const [x, y] = P[(Math.random() * n) | 0]; F.spark(x + rnd(-W, W), y + rnd(-W, W), rnd(-20, 20), rnd(-60, -10), 'gold', { life: rnd(.3, .7), fall: -20 }); }
  } };
};

/** @type {Scene} */
export const fearAura = (w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, n = 3 + Math.round((w.f - 1) * 1.6), GAP = 290 / Math.max(1, n / 3.4), R = 35 * k, s = me.x < v.x ? 1 : -1, T = (/** @type {number} */ i) => 150 + i * GAP, ROAR = T(n - 1) + 330, ms = ROAR + 370, do1 = once();
  // след за следом через весь лист: левая, правая
  const steps = Array.from({ length: n }, (_, i) => { const q = (i + .55) / n, x = mix(me.x + s * me.w * .3, s > 0 ? v.l + v.w - R * 1.3 : v.l + R * 1.3, q), y = clamp(me.y + (me.y > v.y ? -1 : 1) * q * v.h * .62 + (i % 2 ? 1 : -1) * 30 * k, v.t + R * 1.4, v.t + v.h - R); return { x, y, T: T(i), a: s * (1.25 + (i % 2 ? .22 : -.22)) }; }), L = steps[n - 1];
  return { ms, begin() {
    for (const p of w.list) { // от рёва прочь и дрожат
      const dx = p.x - L.x, dy = p.y - L.y, d = Math.hypot(dx, dy) || 1, f = 17 * k * Math.exp(-d / (420 * w.f)), D = ROAR + d * .28 / w.f;
      ride(w, p.el, D, ms + 260, (t) => { const q = swell(t, D, D + 110, ms - 40, ms + 240), j = Math.sin(t / 11 + p.x) * 1.7 * q; return { transform: pose(dx / d * f * q + j, dy / d * f * q, (dx > 0 ? 1 : -1) * 2 * q, 1 - .05 * q), filter: `brightness(${(1 - .28 * q).toFixed(2)}) saturate(${(1 - .5 * q).toFixed(2)})` }; }, 44);
    }
  }, step(t, o) {
    steps.forEach((p, i) => {
      if (t < p.T) return; const q = out(part(t, p.T, p.T + 70), 2), [x, y, gone] = w.pull(p.x, p.y, o), heat = Math.exp(-(t - p.T) / 420); if (gone >= 1) return;
      F.light(lo, x, y, R * 2.3 * (1 - gone), .5 * (1 - gone * .5), '255, 120, 50'); at(g, x, y, p.a, (1 - .85 * gone) * mix(1.25, 1, q), (1 - .85 * gone) * mix(1.25, 1, q), () => claw(g, R, .92 * q, heat));
      do1('s' + i, () => { const m = .75 + .45 * i / (n - 1 || 1); shove(S, p, { push: 17 * m, far: 210 * w.f ** .5, ms: 280, skip: (e) => t > ROAR - 60 && !e }); for (const e of w.list) if (Math.abs(e.x - p.x) < e.w * .5 + R * .5 && Math.abs(e.y - p.y) < e.h * .5 + R * .5) S.move(e.el, [{ transform: 'translateY(9px) scale(.95)' }, { transform: 'none' }], { duration: 230, easing: 'ease-out' }); for (let j = 16; j--;) { const a = rnd(0, TAU); F.puff('dust', p.x + Math.cos(a) * R * .8, p.y + Math.sin(a) * R * .7, Math.cos(a) * rnd(60, 190), Math.sin(a) * rnd(40, 130), 6 * k, rnd(13, 26) * k, rnd(.25, .5), { a: .6 }); } burst(w, p.x, p.y, 22, 'fire', 330); });
    });
    if (t >= ROAR && t < ROAR + 230) for (let i = times2(1.7 * w.f); i--;) { const a = rnd(0, TAU), z = rnd(260, 620) * w.f; F.spark(L.x + Math.cos(a) * R * 1.7, L.y + Math.sin(a) * R * 1.5, Math.cos(a) * z, Math.sin(a) * z, 'fire', { life: rnd(.3, .6), len: .05, drag: 1.2, fall: 0, r: rnd(.7, 1.6) }); }
  } };
};
/** Дробное число рождений за кадр там, где сцена не знает длины кадра. @param {number} n */
const times2 = (n) => Math.floor(n + Math.random());

// ── БОЖЕСТВЕННАЯ ДУША ──

/** @type {Way} */
export const unearthly = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, SAG = [0, 260], DROP = [180, 560], PASS = [560, 1010], TIGHT = [1010, 1200], rx = me.w * .5 + 15 * k, ry = 13 * k, y0 = Math.max(v.t - 30, me.t - 190 * k), cracks = [2, 5].map((s) => rift(me, s)), do1 = once();
  const Y = (/** @type {number} */ t) => mix(mix(y0, me.t - 12 * k, both(over(t, DROP))), me.t + me.h + 5 * k, both(over(t, PASS)));
  return { ms: 1260, begin() {
    ride(w, me.el, SAG[0], 1240, (t) => { const q = both(over(t, SAG)) * (1 - both(part(t, PASS[0] + 60, PASS[1]))), up = Math.sin(part(t, PASS[1] - 60, 1230) * Math.PI); return { transform: pose(0, 7 * q - 5 * up, -7 * q, 1 - .03 * q + .04 * up), filter: `brightness(${(1 - .35 * q + .35 * up).toFixed(2)}) saturate(${(1 - .5 * q).toFixed(2)})` }; }, 40);
  }, step(t) {
    const y = Y(t), z = 1 - inn(over(t, TIGHT), 2), a = part(t, DROP[0], DROP[0] + 120) * (1 - part(t, TIGHT[1] - 40, TIGHT[1] + 40)), tilt = -7 * Math.PI / 180 * both(over(t, SAG)) * (1 - both(part(t, PASS[0] + 60, PASS[1])));
    // трещины целы только ниже нимба
    if (t < PASS[1]) { g.save(); g.beginPath(); g.rect(me.l - 20, Math.max(me.t - 20, y), me.w + 40, me.h + 60); g.clip(); g.translate(me.x, me.y + 7 * k * over(t, SAG)); g.rotate(tilt); g.translate(-me.x, -me.y); const q = over(t, [60, 300]); g.lineJoin = 'round'; for (const [lw, col] of /** @type {[number, string][]} */ ([[4, 'rgba(20, 12, 16, .8)'], [1.6, '#ff9a86']])) for (const l of cracks) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (const p of l.slice(0, 1 + Math.ceil(8 * q))) g.lineTo(p[0], p[1]); g.stroke(); } g.restore(); }
    if (a <= 0) return;
    if (t < PASS[1] + 60) { const l = g.createLinearGradient(0, y - 90 * k, 0, y); l.addColorStop(0, 'rgba(255, 226, 150, 0)'); l.addColorStop(1, `rgba(255, 232, 170, ${.34 * a})`); g.fillStyle = l; g.fillRect(me.x - rx, y - 90 * k, rx * 2, 90 * k); }
    F.light(lo, me.x, y, me.w * .8, .34 * a, '255, 220, 140'); const R = mix(rx * 1.35, rx, both(over(t, DROP))) * mix(.93, 1, z);
    behind(w, g, [me], () => halo(g, me.x, y, R, ry * z, -1, 4.4 * k, a)); halo(g, me.x, y, R, ry * z, 1, 4.4 * k, a);
    if (t > PASS[0] - 60 && t < PASS[1]) for (let i = times(2.4); i--;) { const b = rnd(0, Math.PI); F.spark(me.x + Math.cos(b) * R, y + Math.sin(b) * ry, rnd(-30, 30), rnd(-90, -20), 'heal', { fall: -30, life: rnd(.25, .5) }); }
    if (t >= TIGHT[0]) do1('end', () => { for (let i = 26; i--;) { const [x, yy, nx, ny] = rim(me, i / 26, 2), z = rnd(50, 210); F.spark(x, yy, nx * z, ny * z, 'rad', { fall: 30, life: rnd(.3, .6) }); } shove(S, me, { push: 5, far: 100, list: rest(w) }); });
  } };
});

// ── ТЕНЬ ──

/** @type {Way} */
export const omenHound = timed((w) => {
  const { S, F, lo, hi: g, me, k } = w, s = 66 * k, wolf = beast('dire-wolf'), p = foe(w, 130 * k), goal = tabOf(w), POOL = [0, 330], RISE = [230, 620], LEAP = [760, 1010], WAIT = 1210, JUMP = [WAIT, WAIT + 320], HUE = ['#cdbcff', '#6b50b4', '#2a1d4a'], do1 = once(), d1 = Math.sign(p.x - me.x) || 1, gx = goal ? goal.p.x : p.x, gy = goal ? goal.p.t + goal.p.h * .55 : p.t + s, d2 = Math.sign(gx - p.x) || d1;
  return { ms: JUMP[1] + 120, begin() {
    S.move(me.el, [{ transform: 'none', filter: 'none' }, { transform: 'translateY(3px)', filter: 'brightness(.55)', offset: .3 }, { transform: 'translateY(3px)', filter: 'brightness(.55)', offset: .8 }, { transform: 'none', filter: 'none' }], { duration: LEAP[0] + 120, easing: 'ease-in-out' });
    if (p.el !== me.el) ride(w, p.el, LEAP[1] - 20, JUMP[0] + 260, (t) => { const q = swell(t, LEAP[1] - 20, LEAP[1] + 50, JUMP[0], JUMP[0] + 220); return { transform: pose(Math.sin(t / 12) * 1.6 * q, 7 * q, d1 * 3 * q, 1 - .07 * q), filter: `brightness(${(1 - .35 * q).toFixed(2)})` }; }, 34);
  }, step(t) {
    // лужа: тень плитки вытекла к нам и легла волной
    const pool = out(over(t, POOL), 2) * (1 - both(part(t, LEAP[0], LEAP[1]))), W = me.w * .72 * pool, base = me.t + me.h * .72;
    if (pool > .02) { const pts = (/** @type {number} */ z) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = 1 + .08 * Math.sin(a * 5 + t / 150) + .05 * Math.sin(a * 3 - t / 210); g.lineTo(me.x + Math.cos(a) * W * r * z, base + Math.sin(a) * 20 * k * pool * r * z); } g.closePath(); }; pts(1.06); g.fillStyle = 'rgba(166, 139, 232, .75)'; g.fill(); pts(1); g.fillStyle = '#1a1229'; g.fill(); pts(.7); g.fillStyle = '#120c1d'; g.fill(); }
    const up = spring(over(t, RISE));
    if (up > 0 && t < JUMP[1]) {
      const a = over(t, LEAP), b = over(t, JUMP), sit = Math.sin(part(t, LEAP[0] - 110, LEAP[0]) * Math.PI * .5) * (t < LEAP[0] ? 1 : 0) + Math.sin(part(t, LEAP[1], LEAP[1] + 120) * Math.PI) + Math.sin(part(t, JUMP[0] - 100, JUMP[0]) * Math.PI * .5) * (t < JUMP[0] ? 1 : 0);
      const x = b > 0 ? mix(p.x, gx, b) : mix(me.x, p.x, a), y = b > 0 ? mix(p.t + p.h * .3, gy, inn(b, 1.7)) - Math.sin(b * Math.PI) * 46 * k : mix(base, p.t + p.h * .3, a) - Math.sin(a * Math.PI) * 44 * k, z = b > 0 && goal ? mix(1, .5, inn(b)) : 1 - (goal ? 0 : b), dir = b > 0 ? d2 : d1;
      F.light(lo, x, y - s * .4 * z, s * .95 * z, .4, '150, 110, 240'); g.save(); if (t < LEAP[0]) { g.beginPath(); g.rect(me.x - s * 2, base - s * 2, s * 4, s * 2); g.clip(); }
      const run = (a > 0 && a < 1) || b > 0 ? 1 : 0; at(g, x, y + (1 - up) * s * 1.15, 0, z * (1 + .1 * sit), z * (1 - .16 * sit), () => wolf(g, 0, 0, s, HUE, dir, t / 60, run, run ? -dir * .28 * Math.cos((b || a) * Math.PI) : 0)); g.restore();
      if (often(a > 0 && a < 1 || b > 0 ? 1.6 : .5)) F.puff('necro', x - dir * rnd(.1, .5) * s * z, y - rnd(.1, .7) * s * z, -dir * rnd(10, 60), rnd(-30, 10), 4 * k, rnd(9, 17) * k * z, rnd(.25, .5), { a: .7, lo: true });
    }
    if (t >= LEAP[1]) do1('bite', () => { dust(w, p.x, p.t + p.h * .4, p.w, 8); burst(w, p.x, p.t + 6, 12, 'necro', 200); });
    if (t >= JUMP[1]) do1('in', () => entered(w, goal, 'necro'));
  } };
});

/** @type {Way} */
export const shadowWalk = timed((w) => {
  const { S, F, lo, hi: g, me, k } = w, p = faraway(w, 230 * k), FOLD = [0, 190], GO = [190, 600], GROW = [600, 770], LOOK = [770, 1030], DIVE = [1030, 1150], BACK = [1150, 1480], OPEN = [1480, 1650], flat = Math.abs(p.y - me.y) < me.h * .6, low = me.t + me.h + 5, sx = Math.sign(p.x - me.x),
    // в одном ряду тень идёт щелью под ним, а не поверх соседей
    road = flat ? glide([[me.x + sx * me.w * .2, low], [mix(me.x, p.x, .3), low + 4 * k], [mix(me.x, p.x, .55), low - 2 * k], [mix(me.x, p.x, .8), low + 4 * k], [p.x, low]]) : crawl(me, p, 3), X = p.x - me.x, Yb = p.t + p.h + 3 - (me.t + me.h), do1 = once();
  /** @type {HTMLElement | undefined} */ let n; let show = () => {};
  return { ms: 1710, begin() {
    n = ghosts(w, me)[0]; show = S.hide(me.el);
    if (p.el !== me.el) S.move(p.el, [{ transform: 'none', transformOrigin: '50% 0%' }, { transform: 'scale(.98, .8)', transformOrigin: '50% 0%', offset: .2 }, { transform: 'scale(.98, .84)', transformOrigin: '50% 0%', offset: .75 }, { transform: 'none', transformOrigin: '50% 0%' }], { delay: GROW[0] - 40, duration: DIVE[1] - GROW[0] + 40, easing: 'ease-in-out' });
  }, step(t) {
    if (!n) return; const there = t >= GO[1] && t < BACK[0];
    // дома складывается к нижнему краю в щёлочку, у дальней из такой же щёлочки вырастает
    const h = t < GO[1] ? 1 - inn(over(t, FOLD), 1.6) : there ? .62 * spring(over(t, GROW)) * (1 - inn(over(t, DIVE), 1.6)) : t < OPEN[0] ? 0 : spring(over(t, OPEN)), dark = 1 - part(h, .1, there ? .7 : .9);
    n.style.transformOrigin = '50% 100%'; n.style.opacity = h > .02 ? '1' : '0'; n.style.transform = `translate(${(there ? X : 0).toFixed(1)}px, ${(there ? Yb : 0).toFixed(1)}px) rotate(${(there ? Math.sin(over(t, LOOK) * TAU) * 5 : 0).toFixed(2)}deg) scale(${mix(.9, 1, h).toFixed(3)}, ${Math.max(.02, h).toFixed(3)})`; n.style.filter = `brightness(${(1 - .75 * dark).toFixed(2)}) saturate(${(1 - .6 * dark).toFixed(2)})`;
    if (h > .02 && h < .5) { const x = me.x + (there ? X : 0), y = me.t + me.h + (there ? Yb : 0); murk(g, line(12, (q) => [x + (q - .5) * me.w * 1.12, y + Math.sin(q * 9 + t / 70) * 2 * k]), 6 * k * (1 - h), .95, t); }
    for (const [span, way] of /** @type {[number[], number][]} */ ([[GO, 1], [BACK, -1]])) {
      const q = over(t, span); if (q <= 0 || q >= 1) continue; const a = clamp(q * 2 - 1), b = Math.min(1, q * 2), pts = line(22, (u) => road(way > 0 ? u : 1 - u), a, b); murk(g, pts, 11 * k, 1, t); for (const i of [4, 11, 18]) F.light(lo, pts[i][0], pts[i][1], 46 * k, .4, '150, 110, 240');
      for (let i = times(1.8); i--;) { const [x, y] = pts[(Math.random() * 22) | 0]; F.puff('necro', x, y, rnd(-24, 24), rnd(-30, 6), 3 * k, rnd(8, 15) * k, rnd(.25, .45), { a: .7 }); }
    }
    if (t >= OPEN[1]) do1('home', () => { n?.remove(); show(); press(S, me.el, .6); burst(w, me.x, me.t + me.h, 14, 'necro', 170); });
  } };
});

/** @type {Way} */
export const umbral = timed((w) => {
  const { S, F, lo, hi: g, me, k } = w, p = rival(w, 110), kin = w.list.filter((q) => q.el !== me.el && card(q)).map((q) => ({ q, d: Math.hypot(q.x - me.x, q.y - me.y) })).sort((a, b) => a.d - b.d).slice(0, Math.round(10 * w.f)), COME = [60, 560], FILL = [330, 720], GO = [760, 1020], BACK = [1080, 1330], FADE = [1340, 1560], roads = kin.map(({ q }, i) => crawl(q, me, i)), dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, X = dx * (1 + 34 * k / D), Y = dy * (1 + 34 * k / D), do1 = once();
  const go = (/** @type {number} */ t) => both(over(t, GO)) * (1 - both(over(t, BACK)));
  /** @type {HTMLElement | undefined} */ let n; let show = () => {};
  return { ms: 1580, begin() {
    n = ghosts(w, me)[0]; show = S.hide(me.el);
    for (const { q, d } of kin) S.move(q.el, [{ transform: 'none', filter: 'none' }, { transform: 'translateY(-3px)', filter: 'brightness(1.22) saturate(.7)', offset: .35 }, { transform: 'none', filter: 'none' }], { delay: COME[0] + Math.min(200, d * .3), duration: 700, easing: 'ease-in-out' });
    for (const T of [GO[0] + 120, BACK[0] + 90]) if (p.el !== me.el) ride(w, p.el, T, T + 260, (t) => { const q = part(t, T, T + 260), z = Math.sin(q * Math.PI * 5) * (1 - q) * .035; return { transform: pose(0, 0, 0, 1 + z, 1 - z), filter: `hue-rotate(${(24 * (1 - q)).toFixed(0)}deg) brightness(${(.7 + .3 * q).toFixed(2)})` }; }, 16);
  }, step(t) {
    const q = go(t), x = X * q, y = Y * q, fill = both(over(t, FILL)), fade = 1 - both(over(t, FADE));
    if (n) { n.style.transform = pose(x, y, 0, 1 + .03 * fill * fade); n.style.opacity = (1 - .3 * fill * fade).toFixed(2); n.style.filter = `brightness(${(1 - .5 * fill * fade).toFixed(2)}) saturate(${(1 - .7 * fill * fade).toFixed(2)})`; }
    roads.forEach((f, i) => { const T = COME[0] + i * 14, a = part(t, T + 150, T + 470), b = part(t, T, T + 330); if (b > 0 && a < 1) w.gaps(lo, () => murk(lo, line(18, f, a, b), 7 * k, 1, t + i * 90)); });
    if (fill > 0 && fade > 0) { // дым на плитке: поднялся снизу, волнуется, за ней тянется
      g.save(); g.translate(me.x + x, me.y + y); const W = me.w * .5 + 5 * k, H = me.h * .5 + 5 * k, top = mix(H, -H, fill); g.globalAlpha = fade;
      // край живой со всех сторон: точка обхода качается сама по себе, верх ещё и поднимается волной
      const L = 2 * (W + H), edge = (/** @type {number} */ z) => { g.beginPath(); for (let i = 0; i < 64; i++) { let u = i / 64 * L, X0, Y0; if (u < W * 2) { X0 = u - W; Y0 = -H; } else if ((u -= W * 2) < H * 2) { X0 = W; Y0 = u - H; } else if ((u -= H * 2) < W * 2) { X0 = W - u; Y0 = H; } else { X0 = -W; Y0 = H - (u - W * 2); } const e = 1 + z / H + (Math.sin(i * .92 + t / 80) * .05 + Math.sin(i * 1.71 - t / 62) * .04) * 1.6, yy = Math.max(Y0, top + Math.sin(X0 / 9 + t / 70) * 3 * k); g.lineTo(X0 + Math.sign(X0) * ((e - 1) * H) * Math.min(1, Math.abs(X0) / W * 1.4), yy * e); } g.closePath(); };
      for (const [z, col] of /** @type {[number, string][]} */ ([[3.4 * k, 'rgba(120, 92, 200, .28)'], [1.4 * k, 'rgba(146, 116, 222, .5)'], [0, 'rgba(24, 16, 38, .55)']])) { edge(z); g.fillStyle = col; g.fill(); }
      g.restore(); F.light(lo, me.x + x, me.y + y, me.w * .8, .3 * fade * fill, '130, 96, 220');
      if (often(1.6 * fade)) F.puff('necro', me.x + x + rnd(-W, W), me.y + y + rnd(-H, H), rnd(-20, 20) - X * .3 * (t > GO[0] && t < GO[1] ? 1 : t > BACK[0] && t < BACK[1] ? -1 : 0), rnd(-60, -10), 5 * k, rnd(12, 22) * k, rnd(.3, .6), { a: .6 });
    }
    if (t >= FADE[1]) do1('home', () => { n?.remove(); show(); });
  } };
});

// ── БУРЯ ──

/** @type {Way} */
export const tempest = timed((w) => {
  const { S, F, lo, me, view: v, k } = w, m = me.x < v.x ? 1 : -1, H = above(w, 62 * k), X = m * Math.min(105 * k, v.w * .3), UP = [90, 330], HIT = 1160, foot = me.t + me.h * .7, felt = new Set([me.el]);
  const way = (/** @type {number} */ t) => { const q = both(part(t, 300, 1040)), a = q * TAU; return { x: X * (1 - Math.cos(a)) * .5, y: Math.sin(a) * 18 * k, q }; }, lift = (/** @type {number} */ t) => spring(over(t, UP)) * (1 - inn(part(t, 1010, HIT), 2));
  return carry(w, HIT, { shade: 0,
    pose: (t) => { const p = way(t), h = lift(t); return { x: p.x, y: p.y - H * h, up: h * .4, r: Math.sin(t / 85) * 7 * h - m * Math.cos(p.q * TAU + 1.6) * 7 * h }; },
    step(t) {
      const p = way(t), h = lift(t), a = part(t, 0, 160) * (1 - part(t, HIT - 110, HIT)); if (a <= 0) return;
      for (const s of [-1, 1]) at(lo, me.x + p.x, foot + p.y, 0, 1, 1, () => twister(lo, H * Math.max(.3, h) + me.h * .5, 13 * k, me.w * .46, t, s, a));
      for (let i = times(1.6); i--;) { const b = rnd(0, TAU); F.puff('dust', me.x + p.x + Math.cos(b) * 18 * k, foot + p.y, -Math.sin(b) * 120, Math.cos(b) * 30 - 20, 4 * k, rnd(9, 16) * k, rnd(.2, .4), { a: .5 }); }
      for (const q of w.list) { const d = q.x - me.x - p.x; if (felt.has(q.el) || Math.hypot(d, q.y - foot - p.y) > 70 * k) continue; felt.add(q.el); tug(S, q.el, Math.sign(d) * 9, 2, 420, Math.sign(d) * 5); }
    },
    land: () => { dust(w, me.x, me.t + me.h, me.w, 14); shove(S, me, { push: 9, far: 120, list: rest(w) }); },
  });
});

/** @type {Way} */
export const rainStop = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, STOP = 560, V = .95 * v.h / 430, PART = [1130, 1560], A = .17, do1 = once(), reach = Math.hypot(v.w, v.h);
  // сначала ливень доходит до плиток, потом останавливается там, где застали
  const wet = Array.from({ length: Math.round(120 * w.f) }, () => { const p = w.list[(Math.random() * w.list.length) | 0] || me; return { x: p.l + rnd(0, p.w), y: p.t + rnd(0, 3), T: rnd(60, STOP + 40), r: rnd(1.3, 2.2) * k, on: false }; });
  const hang = Array.from({ length: Math.round(96 * w.f) }, (_, i) => { const x = v.l + v.w * ((i + .5) / Math.round(96 * w.f) + rnd(-.004, .004)), y = v.t + v.h * hash(i * 1.37), d = Math.hypot(x - me.x, y - me.y); return { x, y, d, T: STOP + d / reach * 300, r: rnd(2.2, 4) * k, s: rnd(0, 6) }; }).filter((p) => p.d > me.w * .62);
  return { ms: 1600, begin() {
    ride(w, me.el, 0, 1580, (t) => { const wetq = 1 - part(t, 420, STOP), up = swell(t, 430, STOP, 1180, 1540); return { transform: pose(0, (2 + Math.sin(t / 24) * 1.4) * wetq - 9 * k * up, 0, 1 + .05 * up), filter: `brightness(${(1 - .18 * wetq + .2 * up).toFixed(2)})` }; }, 50);
    for (const p of w.list) if (p.el !== me.el) ride(w, p.el, 40, STOP + 120, (t) => ({ transform: pose(0, (1.4 + Math.sin(t / 21 + p.x) * 1.3) * swell(t, 40, 130, STOP - 60, STOP + 120)), filter: `brightness(${(1 - .16 * swell(t, 40, 130, STOP, STOP + 120)).toFixed(2)})` }), 26);
  }, step(t) {
    for (const p of wet) {
      if (t < p.T) { const u = (p.T - t) * V; if (u < v.h) drop(g, p.x - u * A, p.y - u, p.r, Math.PI / 2 - A, 1.7); } else if (!p.on) { p.on = true; if (t > 40) for (let i = 2; i--;) F.spark(p.x, p.y, rnd(-70, 70), rnd(-110, -40), 'water', { fall: 520, life: rnd(.14, .28), r: rnd(.5, 1.1) }); }
    }
    const go = over(t, PART);
    if (go < 1) for (const p of hang) {
      const u = Math.max(0, p.T - t), q = part(t, p.T, p.T + 170), away = inn(clamp(go * 1.35 - (1 - p.d / reach) * .3), 1.6) * 150 * k, x = p.x - u * V * A + (p.x - me.x) / p.d * away, y = p.y - u * V + (p.y - me.y) / p.d * away + Math.sin(t / 110 + p.s) * 1.3 * q, z = 1 - both(part(go, .45, 1)); if (y < v.t - 20) continue;
      drop(g, x, y, p.r * mix(.8, 1.15, spring(q)) * z, Math.PI / 2 - A * (1 - q), 1.7 * (1 - spring(q)));
    }
    if (t > STOP && t < STOP + 420) { const q = part(t, STOP, STOP + 420); F.light(lo, me.x, me.y, reach * .5 * q, .16 * (1 - q), '170, 214, 255'); }
    if (t >= PART[0]) do1('off', () => shove(S, me, { push: 6, far: 160 * w.f, list: rest(w) }));
    if (go > .2 && often(1.4 * w.f)) { const a = rnd(0, TAU), d = rnd(.25, .9) * reach * .5; F.puff('dust', me.x + Math.cos(a) * d, me.y + Math.sin(a) * d, Math.cos(a) * 60, Math.sin(a) * 60, 8 * k, rnd(18, 34) * k, rnd(.25, .4), { a: .25 }); }
  } };
});

/** @type {Way} */
export const windTurn = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, TURN = [560, 860], ms = 1480, V = v.w / 520, n = Math.round(17 * w.f), do1 = once(), dir = me.x < v.x ? 1 : -1;
  const A = (/** @type {number} */ t, /** @type {number} */ y) => { const s = y < me.y ? -1 : 1; return s * Math.PI * both(clamp((t - TURN[0] - Math.min(130, Math.abs(y - me.y) * .35)) / (TURN[1] - TURN[0]))); }, blow = (/** @type {number} */ t) => Math.cos(Math.PI * both(over(t, TURN))) * part(t, 40, 220) * (1 - part(t, ms - 240, ms - 40));
  const jets = Array.from({ length: n }, (_, i) => { const y = v.t + v.h * ((i + .5) / n), q = hash(i); return { x: (dir > 0 ? v.l - 40 : v.l + v.w + 40) - dir * q * v.w * .55, y, y0: y, s: V * rnd(.8, 1.25), w: rnd(2.6, 5) * k, tr: /** @type {P[]} */ ([]), leaf: i % 3 === 0 }; }); let last = 0;
  return { ms, begin() {
    for (const p of w.list) if (p.el !== me.el) ride(w, p.el, 30, ms - 20, (t) => { const b = blow(t - Math.min(100, Math.abs(p.y - me.y) * .2)) * dir; return { transform: pose(9 * k * b + Math.sin(t / 30 + p.y) * 1.1 * Math.abs(b), 0, 2.4 * b) }; }, 56);
    // флюгер: сперва по ветру, потом полный оборот вокруг оси
    ride(w, me.el, 30, ms - 20, (t) => { const q = both(over(t, [TURN[0] - 70, TURN[1]])), b = blow(t) * dir; return { transform: `perspective(420px) translateX(${(6 * k * b).toFixed(1)}px) translateY(${(-9 * k * swell(t, 420, 560, 900, 1200)).toFixed(1)}px) rotateY(${(q * 360 * dir).toFixed(1)}deg) rotate(${(3 * b).toFixed(2)}deg)`, zIndex: 6 }; }, 60);
  }, step(t) {
    const dt = clamp(t - last, 0, 50); last = t; const a = part(t, 0, 140) * (1 - part(t, ms - 230, ms - 30));
    for (const j of jets) {
      const b = A(t, j.y0), sp = j.s * dt * (1 - .45 * swell(t, TURN[0], TURN[0] + 120, TURN[1], TURN[1] + 100)); j.x += Math.cos(b) * sp * dir; j.y += Math.sin(b) * sp * .8 + Math.sin(j.x / 60) * .4; j.tr.push([j.x, j.y]); if (j.tr.length > 18) j.tr.shift();
      gust(g, j.tr, j.w, a * .85); if (j.leaf) at(g, j.x, j.y, t / 70 + j.y0, 1, .6 + .4 * Math.sin(t / 60), () => { g.globalAlpha = a; g.beginPath(); g.moveTo(-6 * k, 0); g.quadraticCurveTo(0, -5 * k, 7 * k, 0); g.quadraticCurveTo(0, 5 * k, -6 * k, 0); g.fillStyle = '#d6a24a'; g.fill(); g.strokeStyle = '#5a3a14'; g.lineWidth = 1; g.stroke(); });
      if (t > TURN[0] + 60 && (dir > 0 ? j.x < v.l - 60 : j.x > v.l + v.w + 60)) { j.x = dir > 0 ? v.l + v.w + 30 : v.l - 30; j.tr = []; }
      if (t < TURN[0] && (dir > 0 ? j.x > v.l + v.w + 60 : j.x < v.l - 60)) { j.x = dir > 0 ? v.l - 40 : v.l + v.w + 40; j.tr = []; }
    }
    if (t >= TURN[0]) do1('turn', () => { for (let i = 22; i--;) { const b = i / 22 * TAU; F.puff('dust', me.x + Math.cos(b) * me.w * .5, me.y + Math.sin(b) * me.h * .5, Math.cos(b + 1.2) * 170, Math.sin(b + 1.2) * 130, 5 * k, rnd(11, 20) * k, rnd(.3, .5), { a: .5 }); } });
  } };
});

/** @type {Way} */
export const stormFury = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, p = rival(w, 100), dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, ux = dx / D, uy = dy / D, HIT = 250, SHOT = 400, FLY = [SHOT, SHOT + 260], BACK = [1010, 1290], room = Math.max(26, Math.min(ux > 0 ? v.l + v.w - p.x : p.x - v.l, 999) - p.w * .35), far = Math.min(86 * k, Math.abs(ux) > .3 ? room / Math.abs(ux) + 30 * k : 86 * k), do1 = once(), edge = (/** @type {Tile} */ q, /** @type {number} */ s) => { const z = Math.min(q.w * .5 / (Math.abs(ux) || .01), q.h * .5 / (Math.abs(uy) || .01)); return /** @type {P} */ ([q.x + ux * z * s, q.y + uy * z * s]); };
  const lunge = Math.max(8, D - Math.min(me.w * .5 / (Math.abs(ux) || .01), me.h * .5 / (Math.abs(uy) || .01)) * 2 + 4), spin = dx > 0 ? 1 : -1;
  const pos = (/** @type {number} */ t) => (t < HIT ? -lunge * inn(over(t, [90, HIT]), 2.2) + 9 * Math.sin(over(t, [0, 110]) * Math.PI) : t < SHOT ? -lunge * (1 - .15 * part(t, HIT, SHOT)) : mix(mix(-lunge * .85, far, out(over(t, FLY), 2.6)), 0, both(over(t, BACK))));
  let bolts = /** @type {{pts: P[], w: number}[]} */ ([]), drawn = -99;
  return { ms: 1330, begin() {
    if (p.el !== me.el) ride(w, p.el, 0, BACK[1], (t) => { const u = pos(t), r = t < SHOT ? 0 : (24 * out(over(t, FLY), 2)) * (1 - both(over(t, BACK))) * spin, z = t > SHOT && t < BACK[0] ? Math.sin(t / 9) * 1.6 * (1 - part(t, SHOT, BACK[0])) : 0; return { transform: `translate(${(ux * u + z).toFixed(1)}px, ${(uy * u).toFixed(1)}px) rotate(${r.toFixed(2)}deg)`, filter: `brightness(${(1 + .9 * Math.exp(-Math.abs(t - SHOT - 30) / 70)).toFixed(2)})`, zIndex: 5 }; }, 80);
    ride(w, me.el, HIT, 900, (t) => { const h = Math.exp(-(t - HIT) / 60) * 7, c = swell(t, HIT, SHOT - 20, SHOT, SHOT + 220); return { transform: pose(-ux * h, -uy * h, 0, 1 + .05 * c), filter: `brightness(${(1 + .8 * c).toFixed(2)})` }; }, 36);
  }, step(t) {
    const [ex, ey] = edge(me, 1), u = pos(t), tx = p.x + ux * u, ty = p.y + uy * u;
    if (t >= HIT) do1('hit', () => { burst(w, ex, ey, 12, 'steel', 220); shove(S, me, { push: 5, far: 90, list: rest(w, p) }); });
    if (t > HIT && t < SHOT) for (let i = times(3); i--;) { const [x, y] = round(me, Math.random(), 1), d = F.spark(x, y, rnd(-40, 40), rnd(-40, 40), 'elec', { life: .22, fall: 0, r: rnd(.8, 1.8) }); d.to = { x: ex, y: ey, k: 240 }; }
    if (t >= SHOT && t < SHOT + 210) { // разряд живой: путь каждые несколько кадров новый, конец едет с обидчицей
      if (t - drawn > 45) { drawn = t; bolts = [0, 1, 2].map((i) => ({ pts: /** @type {P[]} */ (jag(ex, ey, tx - ux * p.w * .2 + rnd(-14, 14), ty + rnd(-12, 12), Math.max(30, Math.hypot(tx - ex, ty - ey)) * .24, 6)), w: i ? 1.4 : 3 })); }
      const a = 1 - part(t, SHOT + 110, SHOT + 210); F.light(lo, ex, ey, 130 * k, .6 * a, '150, 195, 255'); g.save(); g.globalAlpha = a; g.lineJoin = g.lineCap = 'round'; for (const b of bolts) for (const [z, c] of /** @type {[number, string][]} */ ([[4.2, 'rgba(80, 130, 255, .35)'], [2, '#9cc8ff'], [.9, '#ffffff']])) { g.strokeStyle = c; g.lineWidth = b.w * z; g.beginPath(); b.pts.forEach(([x, y]) => g.lineTo(x, y)); g.stroke(); } g.restore();
    }
    if (t >= SHOT) do1('shot', () => { burst(w, ex, ey, 30, 'elec', 420); shove(S, { x: ex, y: ey }, { push: 11, far: 140, list: rest(w, p) }); });
    if (t > SHOT && t < FLY[1] && often(1.6)) F.puff('dust', tx + rnd(-.4, .4) * p.w, ty + p.h * .5, -ux * 60, -20, 4 * k, rnd(9, 16) * k, rnd(.25, .4), { a: .6 });
    if (t > SHOT + 60 && t < BACK[0] && often(1.5 * (1 - part(t, SHOT, BACK[0])))) { const [x, y] = round(/** @type {any} */ ({ ...p, x: tx, y: ty }), Math.random(), 0); F.spark(x, y, rnd(-120, 120), rnd(-140, 60), 'elec', { life: rnd(.12, .3), len: .03 }); }
  } };
});

/** @type {Way} */
export const windSoul = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, kin = near(w, 270 * k).slice(0, 4).map((x) => x.p), all = [me, ...kin], cx = all.reduce((s, p) => s + p.x, 0) / all.length, cy = all.reduce((s, p) => s + p.y, 0) / all.length, UP = [60, 380], ROUND = [260, 1240], DOWN = [1180, 1440], m = me.x < v.x ? 1 : -1, do1 = once();
  const turn = (/** @type {number} */ t) => both(over(t, ROUND)) * TAU * m, far = Math.max(60 * k, ...all.map((p) => Math.hypot(p.x - cx, p.y - cy)));
  const where = (/** @type {Tile} */ p, /** @type {number} */ i, /** @type {number} */ t) => { const a = turn(t), x = p.x - cx, y = p.y - cy, h = spring(part(t, UP[0] + i * 45, UP[1] + i * 45)) * (1 - inn(part(t, DOWN[0] + i * 35, DOWN[1] + i * 20), 1.8)); return { x: x * Math.cos(a) - y * Math.sin(a) - x, y: x * Math.sin(a) + y * Math.cos(a) - y - 20 * k * h, h, a }; };
  const jets = Array.from({ length: 9 }, (_, i) => ({ r: far * (.45 + .85 * hash(i)), a: hash(i + 20) * TAU, s: rnd(.8, 1.2), w: rnd(2.6, 4.6) * k }));
  return { ms: 1540, begin() {
    all.forEach((p, i) => ride(w, p.el, 40, DOWN[1] + i * 20 + 20, (t) => { const q = where(p, i, t); return { transform: pose(q.x, q.y, Math.sin(t / 130 + i * 2) * 4 * q.h, 1 + .07 * q.h), filter: `brightness(${(1 + .15 * q.h).toFixed(2)})`, zIndex: i ? 5 : 6 }; }, 70));
  }, step(t) {
    const a = swell(t, 60, 320, 1180, 1460), b = turn(t); if (a <= 0) return;
    for (const j of jets) gust(g, line(16, (q) => { const u = j.a + b * j.s * 1.5 + m * (q - 1) * 1.15; return [cx + Math.cos(u) * j.r, cy + Math.sin(u) * j.r * .82]; }), j.w, a * .8);
    all.forEach((p, i) => { const q = where(p, i, t); if (often(.5 * q.h)) F.puff('dust', p.x + q.x + rnd(-.4, .4) * p.w, p.y + q.y + p.h * .5, rnd(-30, 30), rnd(40, 110), 4 * k, rnd(9, 16) * k, rnd(.2, .35), { a: .45 }); if (t >= DOWN[1] + i * 20) do1('l' + i, () => dust(w, p.x, p.t + p.h, p.w, 6)); });
  } };
});

/** Концентрация: сперва сцена, потом кольца внимания. */
export const HOLDS = { 'draconic-presence-awe': aweAura, 'draconic-presence-fear': fearAura };
/** @type {Record<string, [Way, number]>} */
export const WAYS = {
  'elemental-affinity-res': [kinHide, 1500], 'unearthly-recovery': [unearthly, 1260],
  'hound-of-ill-omen': [omenHound, 1650], 'shadow-walk': [shadowWalk, 1560], 'umbral-form': [umbral, 1580],
  'tempestuous-magic': [tempest, 1320], 'storm-guide-rain': [rainStop, 1600], 'storm-guide-wind': [windTurn, 1480], 'storms-fury': [stormFury, 1330], 'wind-soul': [windSoul, 1540],
  ...FAR,
};
