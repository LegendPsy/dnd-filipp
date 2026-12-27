// ГОСТИ ЗАХОДА 1 БЕЗ РИСУНКОВ ЗВЕРЕЙ (Алексей 2026-12-27: «придумывать так, чтобы без рисунков этих животных»). Как видно того,
// кого не видно: trace.js. Дракон из звёздных линий: ../star-dragon.js. Медведь, ястреб и волк одобрены на странице образцов.
//
// СЦЕНАРИИ (причина, носитель, контакт, материал, последствие, возврат)
//  дух медведя — кто-то тяжёлый идёт к плитке: каждая под ним оседает, остаётся лапа. Встал на свою, выдохнул пар, рыкнул (лист дрожит
//    и подаётся прочь), ударил двумя лапами: всё подпрыгнуло, от удара к соседям пошло тепло.
//  дух ястреба — низко прошёл ветер, плитки накренились; сверху свист, когти вошли в край плитки, три взмаха рвут её вверх, отпустил.
//  дух единорога — подошёл на копытах из света, постоял, коснулся ближней плитки кончиком рога: там загорелась точка, и свет побежал по
//    щелям, обводя всех по очереди. Следы погасли последними.
//  помощь ястреба — свист, когти взяли соседнюю за край, два рывка: она открылась. Упала, перья догоняют.
//  верный призыв — плитка упала плашмя и посерела. С четырёх сторон пришли следы, встали вокруг, толкнули раз, другой: она поднялась,
//    порозовела; следы ушли во вкладку «Призванные».
//  спутник следопыта — прибежал по плиткам, понюхал свою (стекло запотело), ткнулся мокрым носом, вильнул хвостом и спрыгнул.
//  зверь неба — низко прошёл ветер, когти взяли саму плитку, пронесли её над соседями и поставили на место.
//  вернуть первобытного зверя — плитка посерела, на ней остались холодные следы. По краю прорастают цветы, под плиткой дважды стукнуло сердце,
//    следы затеплились, она задышала, отряхнулась, и по плиткам ушли живые следы.
//  дрейк — искры стихии из плитки собираются в созвездие дракона; взмах, первый выдох, нырок домой.
//  гончая дурного знамения — плитка потемнела, из-под неё вытекла лужа тени; из лужи вышли светящиеся по краю лапы, прыжок на соседнюю:
//    она просела под весом и дрожит от рычания. Потом следы ушли во вкладку.
//  сказ о мудром звере — на край сели тяжёлые когти; плитка наклонила голову в одну сторону, в другую и медленно повернулась вверх
//    ногами, как голова совы; вернулась. Воздух с двух сторон обнял её, осталось перо.

import { part, mix, inn, out, both, rnd, clamp, RAMP } from '../kit.js';
import { coat, foe } from '../holds/first.js';
import { card } from '../ways.js';
import { often, timed, times } from './circle1-draw.js';
import { footOf, hold, hump, visit, weigh } from './trace.js';
import { dragonRise } from '../star-dragon.js';

/** @typedef {import('../ways.js').Way} Way */
/** @typedef {import('../holds/world.js').Tile} Tile */
const TAU = Math.PI * 2;
/** Чья это тварь: из выбора призыва. @param {any} o @param {string} no */
const whose = (o, no) => String([o?.creature].flat()[0] || no);

/** @type {Way} */
export const bearSpirit = timed((w) => {
  const V = visit(w), { me, k } = w, SLAM = 2360, hx = me.x + V.side * me.w * .16, hy = me.t - 34 * k;
  V.road(2).forEach((p, i) => V.step('bear', p, (i % 2 ? .3 : -.3), 0, i % 2 ? .16 : -.16, 120 + i * 370, 480));
  V.step('bear', me, -.54, 0, -.12, 860, SLAM - 1080); V.step('bear', me, .54, 0, .12, 1220, SLAM - 1440); V.stand(860, 2820);
  V.breath(1330, hx, hy, V.side); V.breath(1480, hx, hy, V.side);
  V.roar(1620, 540, 1.15); V.shout(1620, 460, hx, hy);
  V.slam('bear', SLAM, { stay: 400 }); V.spread(SLAM + 30, '255, 190, 96');
  return V.play(3000);
});

/** @type {Way} */
export const hawkSpirit = timed((w) => { const V = visit(w); V.fly(0, 900, { pow: 1.25 }); V.dive(1180); V.grip(1180, 2320); V.haul([1300, 1580, 1860], 2140); V.plumes(1420, 3); return V.play(2900); });

/** @type {Way} */
export const unicornSpirit = timed((w) => {
  const V = visit(w), { F, lo, hi: g, me, k } = w, RGB = '206, 190, 255', way = V.road(2), T1 = 100 + way.length * 300, TIP = 1560;
  const tx = me.x + V.side * (me.w * .5 + 12 * k), ty = me.y, p = V.all.slice().sort((a, b) => Math.hypot(a.x - tx, a.y - ty) - Math.hypot(b.x - tx, b.y - ty))[0] || me, hx = clamp(tx, p.l + 8, p.l + p.w - 8), hy = clamp(ty, p.t + 6, p.t + p.h - 6);
  V.walk('hoof', way, 100, 300, { rgb: RGB, last: me, stay: 1500, m: 'rad' });
  for (const s of [-1, 1]) V.step('hoof', me, s * .34, s * .2, V.side * .5, T1 + (s > 0 ? 130 : 0), 2700 - T1, { rgb: RGB }); V.stand(T1, 2760, .7);
  V.breath(T1 + 380, me.x + V.side * me.w * .3, me.t - 26 * k, V.side, 1.4);
  // рог опускается: видно только его кончик
  V.show(TIP - 520, TIP + 700, (_, t) => { const q = both(part(t, TIP - 520, TIP)), a = Math.min(1, q * 3) * (1 - part(t, TIP + 260, TIP + 700)), x = mix(me.x + V.side * me.w * .2, hx, q), y = mix(me.t - 74 * k, hy, q), hit = hump(t, TIP - 30, TIP + 420); F.light(g, x, y, (20 + 26 * hit) * k, a * .9, '255, 246, 226'); g.globalAlpha = a; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, (2.4 + 1.8 * hit) * k, 0, TAU); g.fill(); if (often(.7)) F.spark(x, y, rnd(-24, 24), rnd(-10, 40), 'mana', { fall: 10, life: rnd(.4, .8) }); });
  V.nudge(TIP, p, V.side, .5); V.at(TIP, () => V.burst(hx, hy, 26, 'mana', 210));
  const wave = w.list.filter(card).map((q) => ({ q, d: Math.hypot(q.x - hx, q.y - hy) })), Z = 1.15 / w.f;
  for (const { q, d } of wave) V.push(q, TIP + d * Z, 460, (u) => ({ y: -4 * Math.sin(u * Math.PI), sx: .02 * Math.sin(u * Math.PI), sy: .02 * Math.sin(u * Math.PI), b: .28 * Math.sin(u * Math.PI) }));
  V.show(TIP, 3200, (_, t) => w.gaps(lo, () => { for (const { q, d } of wave) { const a = both(part(t, TIP + d * Z - 40, TIP + d * Z + 90)) * (1 - both(part(t, TIP + d * Z + 420, TIP + d * Z + 860))); if (a <= 0) continue; lo.globalAlpha = a; coat(lo, () => { lo.beginPath(); lo.roundRect(q.l - 2, q.t - 2, q.w + 4, q.h + 4, 11); }, [[8, 'rgba(196, 180, 255, .3)'], [3.6, 'rgba(206, 192, 255, .85)'], [1.4, '#ffffff']]); } lo.globalAlpha = 1; }));
  return V.play(3260);
});

/** @type {Way} */
export const hawkHelp = timed((w) => { const V = visit(w), p = foe(w, 140), d = p.x < w.view.x ? 1 : -1; V.push(w.me, 0, 420, (q) => ({ sy: -.06 * Math.sin(q * Math.PI), y: 3 * Math.sin(q * Math.PI) })); V.dive(520, p, -d * 90); V.grip(520, 1500, p, d); V.haul([660, 980], 1360, p, 30, d * 26 * w.k); V.push(p, 700, 800, (q) => ({ b: .3 * Math.sin(q * Math.PI) })); V.plumes(820, 4, p); return V.play(2300); });

/** @type {Way} */
export const faithfulPack = timed((w) => {
  const V = visit(w), { me, k } = w, ids = [w.opts?.creature].flat().filter(Boolean).map(String), FALL = 200, UP = 2060, GO = 2420;
  V.push(me, 0, UP + 420, (_, t) => { const q = inn(part(t, 20, FALL), 1.8) * (1 - out(part(t, UP, UP + 240), 2)), z = weigh(t - FALL), y = weigh(t - UP - 230); return { rx: 62 * q, y: 7 * q + 4 * z - 6 * y * (t > UP + 230 ? 1 : 0), r: -3 * q, sx: -.04 * q, sy: -.04 * q, b: -.5 * q, c: -.75 * q }; });
  V.at(FALL, () => V.dust(me.x, me.t + me.h * .8, me.w, 14)); V.wave(FALL, me, 9, [me]);
  // с каждой стороны ближняя плитка, перед ней дальняя
  const used = new Set(), sides = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([x, y]) => { const on = V.all.filter((p) => !used.has(p.el) && ((p.x - me.x) * x + (p.y - me.y) * y) > .62 * V.dist(p)).sort((a, b) => V.dist(a) - V.dist(b)), p = on[0]; if (!p) return null; used.add(p.el); const far = on.find((q) => q !== p && V.dist(q) > V.dist(p) + 40 && !used.has(q.el)); if (far) used.add(far.el); return { p, way: far ? [far, p] : [p] }; }).filter(Boolean);
  sides.forEach((s, i) => { if (!s) return; const kind = footOf(ids[i % (ids.length || 1)] || 'wolf'), T = 560 + i * 190, E = V.walk(kind, s.way, T, 250, { last: me, stay: 1500 }), dx = (s.p.x - me.x) / V.dist(s.p), dy = (s.p.y - me.y) / V.dist(s.p); V.stand(E, GO + i * 60, .5, s.p); V.push(s.p, E, GO + 260 - E, (_, u) => { const q = both(part(u, 0, 160)) * (1 - both(part(u, GO - E, GO + 260 - E))); return { x: dx * 6 * q * k, y: dy * 5 * q * k }; }); V.breath(E + 260, s.p.x - dx * s.p.w * .3, s.p.y - dy * s.p.h * .3 - 8 * k, -dx, 1); });
  [1620, 1860].forEach((T, i) => { V.push(me, T, 320, (q) => ({ x: (i ? -1 : 1) * 9 * Math.sin(q * Math.PI) * k, r: (i ? -1 : 1) * 3.4 * Math.sin(q * Math.PI), rx: -14 * Math.sin(q * Math.PI) })); V.at(T, () => V.dust(me.x + (i ? 1 : -1) * me.w * .5, me.y, 20 * k, 6)); });
  V.at(UP + 200, () => V.burst(me.x, me.y, 22, 'gold', 200)); V.wave(UP + 230, me, 6, [me]);
  const end = V.leave(footOf(ids[0] || 'wolf'), GO, { n: 2, dt: 230, ramp: 'gold' }); if (ids.length !== 1) V.leave(footOf(ids[1] || ids[0] || 'wolf'), GO + 130, { n: 1, dt: 260 });
  return V.play(Math.max(end, 3300));
});

/** Зверь прибежал к хозяину. @type {Way} */
export const companion = timed((w) => {
  const V = visit(w), { F, me, k } = w, kind = footOf(whose(w.opts, 'wolf')), all = V.road(99), pick = [...new Set([all[0], all[Math.floor(all.length * .35)], all[Math.floor(all.length * .7)]].filter(Boolean))], T1 = 120 + pick.length * 230, side = pick.length ? Math.sign(me.x - pick[pick.length - 1].x) || 1 : 1, HOP = 2240;
  V.walk(kind, pick, 120, 230, { last: me, stay: 560 });
  for (const s of [-1, 1]) V.step(kind, me, -side * .34 + s * .17, s * .4, side * Math.PI / 2, T1 + (s > 0 ? 60 : 0), HOP + 180 - T1); V.stand(T1, HOP, .7);
  V.push(me, T1, 300, (q) => ({ x: side * 8 * Math.sin(q * Math.PI) * k }));
  V.sniff(1000, me, side * .6); V.sniff(1200, me, side * .6); V.nudge(1380, me, side); V.nudge(1700, me, side); V.nose(1440, 1960, me, side * .6); V.nose(1760, 2280, me, side * .6);
  V.push(me, 1960, HOP - 1960, (q, u) => ({ x: Math.sin(u / 48) * 1.3 * Math.sin(q * Math.PI) * k, r: Math.sin(u / 48) * .8 * Math.sin(q * Math.PI) }));
  V.show(1960, HOP - 40, (_, t) => { if (often(1.4)) { const s = Math.sin((t - 1960) / 48) > 0 ? 1 : -1; F.puff('dust', me.x - side * me.w * .42, me.t + 2, s * rnd(90, 220), rnd(-60, -10), 4 * k, rnd(10, 19) * k, rnd(.3, .5), { a: .6 }); } });
  V.push(me, HOP, 460, (_, u) => ({ y: -6 * weigh(u) * k })); V.at(HOP, () => V.dust(me.x, me.t + me.h, me.w, 14));
  const end = V.leave(kind, HOP + 120, { n: 2, dt: 200 }); return V.play(Math.max(2800, end));
});

/** Зверь неба: берёт саму плитку. @type {Way} */
export const skyBeast = timed((w) => {
  const V = visit(w), { me, k } = w, room = V.side * Math.min(120 * k, Math.abs(w.view.x - me.x) + 24 * k), OFF = 2260;
  V.fly(0, 900, { pow: 1.15 }); V.dive(1080); V.grip(1080, OFF + 40); V.haul([1200, 1520, 1840, 2100], OFF, me, 46, room); V.plumes(1420, 4);
  V.wave(1500, me, 8, [me]); V.fly(OFF + 260, 620, { pow: .7, from: -V.side, y: .5 }); V.enter(OFF + 860, 'ice');
  return V.play(3240);
});

/** @type {Way} */
export const backToLife = timed((w) => {
  const V = visit(w), { F, hi: g, me, k } = w, GROW = 500, BEAT = [1080, 1380], AIR = [1620, 2140], SHAKE = 2200, GO = 2480, y0 = -me.h / 2 + 1, kind = footOf(whose(w.opts, 'land'));
  const buds = Array.from({ length: 9 }, (_, i) => ({ x: -me.w / 2 + me.w * (i + .5) / 9 + rnd(-4, 4), h: rnd(10, 19) * k, at: GROW + i * 34 * (i % 2 ? 1.6 : 1), c: ['#fff1b8', '#ffc2d6', '#e6dcff'][i % 3], p: rnd(0, 6) }));
  V.stand(0, GO, .8); V.push(me, 0, 1700, (_, t) => { const q = both(part(t, 0, 260)) * (1 - both(part(t, GROW + 200, 1650))); return { b: -.42 * q, c: -.8 * q }; });
  for (const T of BEAT) { V.push(me, T, 260, (q) => ({ sx: .035 * Math.sin(q * Math.PI), sy: .09 * Math.sin(q * Math.PI), b: .35 * Math.sin(q * Math.PI) })); V.wave(T + 20, me, 7, [me], 90); }
  V.push(me, AIR[0], AIR[1] - AIR[0], (q) => ({ y: -4 * Math.sin(q * Math.PI) * k, sy: .06 * Math.sin(q * Math.PI) })); V.breath(AIR[1] - 160, me.x + V.side * me.w * .34, me.t - 8 * k, V.side, 2);
  V.push(me, SHAKE, 300, (q, u) => ({ r: 3.6 * Math.sin(u / 15) * Math.sin(q * Math.PI), x: 2 * Math.sin(u / 13) * Math.sin(q * Math.PI) }));
  // последние следы: сперва холодные, потом в них возвращается тепло
  for (const m of [-1, 1]) { V.step(kind, me, m * .26, m * .24, V.side * .5, -200, BEAT[0] + 200, { r: 1.15, deep: 0 }); V.step(kind, me, m * .26, m * .24, V.side * .5, BEAT[0], GO - BEAT[0] - 40, { r: 1.15, deep: .2, rgb: '255, 176, 112' }); }
  V.show(GROW, 3300, (_, t) => V.on(me, t, () => { for (const b of buds) { const q = out(part(t, b.at, b.at + 420), 1.7) * (1 - inn(part(t, 2900, 3250), 1.4)); if (q <= 0) continue; const x = b.x + Math.sin(t / 240 + b.p) * 2, y = y0 - b.h * q; coat(g, () => { g.beginPath(); g.moveTo(b.x, y0); g.quadraticCurveTo(b.x + 3, y0 - b.h * .5 * q, x, y); }, [[3.4, '#1a2412'], [1.7, '#7fb24a']]); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + b.p; g.beginPath(); g.ellipse(x + Math.cos(a) * 3.1 * k * q, y + Math.sin(a) * 3.1 * k * q, 2.7 * k * q, 2 * k * q, a, 0, TAU); g.fillStyle = b.c; g.fill(); } g.beginPath(); g.arc(x, y, 1.8 * k * q, 0, TAU); g.fillStyle = '#e8a53a'; g.fill(); } }, false));
  V.show(SHAKE, SHAKE + 220, () => { for (let i = times(2); i--;) F.dot('s', me.x + rnd(-.5, .5) * me.w, me.t, rnd(-180, 180), rnd(-190, -30), { ramp: i % 2 ? RAMP.pink : RAMP.paper, r: rnd(.7, 1.7), life: rnd(.3, .6), fall: 420 }); });
  const end = V.leave(kind, GO, { n: 2, dt: 240, ramp: 'leaf' }); return V.play(Math.max(3320, end));
});

/** Дрейк: он живёт в «Призванных», а если зовут из его портрета, то в портрете. @param {(o: any) => string} kindOf @returns {Way} */
export const drakeOf = (kindOf) => timed((w) => { const V = visit(w); return V.play(dragonRise(w, V, { m: kindOf(w.opts) })); });

/** @type {Way} */
export const omenHound = timed((w) => {
  const V = visit(w), { F, lo, hi: g, me, k } = w, p = foe(w, 130 * k), RGB = '166, 139, 232', d = Math.sign(p.x - me.x) || 1, RISE = 700, LEAP = 1240, LAND = 1480, GO = 2380, a = Math.atan2(p.y - me.y, p.x - me.x) + Math.PI / 2;
  V.push(me, 0, LEAP + 200, (_, t) => { const q = hold(t, 0, 380, LEAP - 60, LEAP + 200); return { y: 3 * q, b: -.42 * q }; });
  // лужа: тень плитки вытекла к нам и легла волной; под лапами по ней идут круги
  V.show(0, LAND, (_, t) => { const pool = out(part(t, 0, 520), 2) * (1 - both(part(t, LEAP - 40, LAND))), W = me.w * .72 * pool, base = me.t + me.h * .72; if (pool < .02) return; const pts = (/** @type {number} */ z) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const b = i / 40 * TAU, r = 1 + .08 * Math.sin(b * 5 + t / 220) + .05 * Math.sin(b * 3 - t / 310); g.lineTo(me.x + Math.cos(b) * W * r * z, base + Math.sin(b) * 20 * k * pool * r * z); } g.closePath(); }; pts(1.06); g.fillStyle = `rgba(${RGB}, .75)`; g.fill(); pts(1); g.fillStyle = '#1a1229'; g.fill(); pts(.7); g.fillStyle = '#120c1d'; g.fill(); for (const T of [RISE, RISE + 220]) { const u = part(t, T, T + 460); if (u > 0 && u < 1) { g.beginPath(); g.ellipse(me.x + (T > RISE ? .26 : -.06) * me.w * d, me.y + 6 * k, (10 + 34 * u) * k, (4 + 9 * u) * k, 0, 0, TAU); g.strokeStyle = `rgba(${RGB}, ${1 - u})`; g.lineWidth = 2; g.stroke(); } } if (often(.6)) F.puff('necro', me.x + rnd(-.8, .8) * W, base, rnd(-10, 10), rnd(-50, -16), 4 * k, rnd(10, 18) * k, rnd(.4, .7), { a: .6 }); });
  for (const s of [-1, 1]) V.step('wolf', me, d * .1 + s * .16, s * .3, a, RISE + (s > 0 ? 220 : 0), LEAP - RISE - 80, { r: 1.25, rgb: RGB, m: 'necro' });
  V.push(me, LEAP, 380, (_, u) => ({ y: 8 * weigh(u) * k })); V.show(LEAP, LAND, (q) => { const x = mix(me.x, p.x, q), y = mix(me.y, p.t, q) - Math.sin(q * Math.PI) * 40 * k; F.light(lo, x, y, 40 * k, .5, '150, 110, 240'); for (let i = times(2.4); i--;) F.puff('necro', x + rnd(-24, 24) * k, y + rnd(-12, 12) * k, -d * rnd(20, 90), rnd(-20, 20), 5 * k, rnd(14, 26) * k, rnd(.3, .55), { a: .75 }); });
  if (p.el !== me.el) { for (const s of [-1, 1]) V.step('wolf', p, s * .3, s * .26, a, LAND, GO - LAND - 60, { r: 1.35, deep: 1.5, rgb: RGB, m: 'necro' }); V.stand(LAND, GO, 1.3, p); V.push(p, LAND + 260, GO - LAND - 260, (q, u) => ({ x: Math.sin(u / 12) * 1.7 * Math.sin(q * Math.PI), b: -.3 * Math.sin(q * Math.PI) ** .5 })); V.wave(LAND, p, 11, [p]); V.show(LAND + 300, GO - 150, () => { if (often(.7)) F.puff('necro', p.x + d * p.w * .2 + rnd(-20, 20) * k, p.t - rnd(0, 14) * k, rnd(-16, 16), rnd(-40, -10), 4 * k, rnd(12, 20) * k, rnd(.4, .7), { a: .5 }); }); }
  const end = V.leave('wolf', GO, { from: p, n: 2, dt: 210, rgb: RGB, r: 1.15, ramp: 'necro', m: 'necro' }); return V.play(Math.max(2900, end));
});

/** @type {Way} */
export const wiseBeast = timed((w) => {
  const V = visit(w), { F, hi: g, me, k } = w, SIT = 420, TILT = [760, 1120], TURN = [1240, 2020], HUG = [2160, 2520], OFF = 2700;
  V.dive(SIT, me, V.side * 60); V.push(me, SIT, OFF - SIT, (_, u) => ({ y: (6 * weigh(u) + 3 * hold(u, 0, 160, OFF - SIT - 160, OFF - SIT)) * k }));
  V.show(SIT, OFF + 300, (_, t) => { const a = part(t, SIT, SIT + 60) * (1 - both(part(t, OFF, OFF + 300))) * (1 - both(part(t, TURN[0] - 60, TURN[0] + 60)) * (1 - both(part(t, TURN[1] - 60, TURN[1] + 40)))); if (a <= 0) return; V.on(me, t, () => { g.globalAlpha = a; g.lineCap = 'round'; for (const m of [-1, 1]) for (const j of [-1, 0, 1]) { const x = (m * 24 + j * 8) * k, y = -me.h / 2 - 2; for (const [W, c] of /** @type {[number, string][]} */ ([[6, '#241a14'], [3.4, '#e6c78e']])) { g.strokeStyle = c; g.lineWidth = W * k * .8; g.beginPath(); g.moveTo(x - j * 2 * k, y - 4 * k); g.quadraticCurveTo(x + j * 1.5 * k, y - 1 * k, x + j * 2 * k, y + 10 * k); g.stroke(); } } }, false); });
  V.at(SIT, () => V.dust(me.x, me.t, 60 * k, 8)); V.wave(SIT, { x: me.x, y: me.t }, 6, [me]);
  // голова совы: в одну сторону, в другую, и совсем вокруг
  V.push(me, TILT[0] - 100, TURN[1] + 200 - TILT[0], (_, u) => { const t = u + TILT[0] - 100, a = 17 * both(part(t, TILT[0] - 100, TILT[0] + 60)) - 34 * both(part(t, TILT[1] - 140, TILT[1])), b = 197 * both(part(t, TURN[0], TURN[0] + 330)) - 180 * both(part(t, TURN[1] - 330, TURN[1])); return { r: a + b, sx: -.1 * hump(t, TURN[0], TURN[1]), sy: -.1 * hump(t, TURN[0], TURN[1]) }; });
  // крылья: воздух с двух сторон сходится к плитке
  V.show(HUG[0], HUG[1], (q) => { for (const s of [-1, 1]) for (let i = times(3.4); i--;) { const a = rnd(-1.1, 1.1), R = mix(me.w * .5 + 96 * k, me.w * .5 + 12 * k, both(q)); F.puff('fog', me.x + s * R * Math.cos(a * .5), me.y + Math.sin(a) * (me.h * .8 + 26 * k), -s * rnd(60, 190), rnd(-16, 16), 5 * k, rnd(13, 22) * k, rnd(.35, .55), { a: .32 }); } });
  for (const p of V.all) { const d = V.dist(p); if (d < 230 * k) V.push(p, HUG[0], 760, (q) => ({ x: (me.x - p.x) / d * 7 * Math.sin(q * Math.PI) * k, y: (me.y - p.y) / d * 7 * Math.sin(q * Math.PI) * k })); }
  V.push(me, HUG[0] + 180, 520, (q) => ({ sx: -.05 * Math.sin(q * Math.PI), sy: .05 * Math.sin(q * Math.PI), b: .25 * Math.sin(q * Math.PI) }));
  V.flap(OFF, me, .8); V.plumes(OFF, 1); return V.play(3500);
});
