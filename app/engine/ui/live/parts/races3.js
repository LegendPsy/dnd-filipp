// РАСЫ, ЧАСТЬ ТРЕТЬЯ (порция 6.7): от властного присутствия до выброса адреналина. Здесь плитка двигается сама и двигает лист с соседями. Что её
// накрывает, растворяет или переплавляет (студень, хитин, камень, времена года, трансы), лежит в races3-body.js; у кубиков races3-rolls.js, живое
// стекло races3-mats.js, вещества races3-lens.js. Зверей, лиц и рук нет: видно вес, свет, вещество и то, что стало с соседями.
//
// СЦЕНАРИИ
//  властное присутствие — плитка поднимается, и её от середины покрывает базальт с драконьей кровью в трещинах. Падает всем весом: лист под ней
//    продавило воронкой, соседи съезжают по склону к ней и клонятся. Стоят так, не смея шелохнуться. Отпустила, лист выпрямился.
//  звёздный шаг — плитку вытянуло в черту света, черта сжалась в звезду. Звезда летит дугой на другое место и там раскрывается обратно в плитку.
//    Постояла, и так же домой.
//  ловкие ступни — плитка кувыркается вверх ногами под соседнюю и подбрасывает её ступнями: та крутится в воздухе, ложится точно на ступни, снова
//    вверх, выше, и ровно встаёт на своё место.
//  планирование — плитку вскинуло высоко, она падает камнем. По бокам раскрылась перепонка, поймала воздух: падение сменилось плавным скольжением
//    из стороны в сторону. Сложила перепонку, села.
//  дар фей: помощь — соседняя обмякла и съехала. Наша подлезает под её низкий угол, с первого раза не вышло, со второго распрямила. Та встряхнулась.
//  дар фей: путь — под двумя плитками вздувается бугор и несёт их, как волна, через лист; остальные он только качнул. Донёс и вернул.
//  дар фей: злость — из нашей плитки летят репьи и цепляются к соседней. Та бросается на третью, но репьи дёрнули вбок: мимо. Ещё раз. Мимо.
//  память кенку — соседняя плитка проделывает свои движения: подскок, наклон, два подскока, поворот. Тишина. Наша повторяет их одно в одно.
//  драконий клич — по листу насыпался песок. Клич: лист дрожит, песок сам собирается в узор звука; ещё клич, другой узор. Соседи дрожат и роняют
//    оборону: их развернуло открытым боком.
//  выброс адреналина — два удара сердца, плитка налилась. Рывок: круг по листу, перед ней горит сжатый воздух, а соседи поворачиваются за ней
//    медленно, будто время для них вязкое. Встала, от неё идёт пар.

import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { put } from '../lens.js';
import { foe } from '../holds/first.js';
import { other } from '../ways.js';
import { times, timed } from './circle1-draw.js';
import { cards, dust, go, hump, near, on, rest, tone } from './spells3a-kit.js';
import { twin } from './spells5a-kit.js';
import { hold, once, ring, seg, spray, TAU } from './feats-kit.js';
import { ready } from './redo3-lens.js';
import { line, shade } from './races2-kit.js';
import { BOW, BURR, INGOT, SAND, SKIN, STAR, SWELL, WELL } from './races3-lens.js';
import { coat, lay, once1, pool, roomFor } from './races3-kit.js';
import { BODY, seasonStep } from './races3-body.js';
import { feyStep } from './races.js';

/** @typedef {import('../ways.js').Way} Way */
/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('./races3-kit.js').P} P */
/** @typedef {import('./spells3a-kit.js').Pose} Pose */

/** @type {Way} */
const presence = timed((w) => {
  ready(WELL, INGOT);
  const { S, F, lo, hi: g, me, k } = w, tw = twin(w, me), HIT = 900, UP = [2380, 2900], END = 3300, one = once(), L = cards(w), RAD = clamp(w.view.w * .5, 150, 300) * Math.min(1.1, k);
  const down = (/** @type {number} */ t) => out(part(t, HIT, HIT + 190), 2) * (1 - both(seg(t, UP))) + .16 * ring(t - HIT - 60, 130, 42) * (t > HIT + 60 ? 1 : 0) - .16 * ring(t - UP[1], 130, 46) * (t > UP[1] ? 1 : 0);
  return { ms: END, begin() {
    tw.take();
    for (const p of L) { const dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, n = Math.exp(-((D / RAD) ** 2) * .55), s = dx >= 0 ? 1 : -1, T = D * .35; go(w, p, HIT, END, (t) => { const q = down(t - T), awe = hold(t, HIT + 500, HIT + 900, UP[0] - 100, UP[0] + 200); return { x: -dx / D * 25 * k * q * n, y: -dy / D * 21 * k * q * n + 3 * q * n, r: -s * 8.5 * q * n * (Math.abs(dx) > 24 ? 1 : .3), sx: 1 - .035 * q * n, sy: 1 - (.09 * q + .05 * awe) * n }; }, 110); if (n > .25) tone(w, p, HIT, END - 60, 'brightness(.72)', .14, .72); }
  }, step(t) {
    if (!tw.away) return; const up = both(part(t, 0, 640)), fall = inn(part(t, 720, HIT), 2.4), q = down(t), on1 = both(part(t, 140, 760)), y = -26 * k * up * (1 - fall) + 7 * k * Math.max(0, q), z = ring(t - HIT, 90, 30) * (t > HIT ? 1 : 0), off = part(t, END - 420, END - 20), hot = .45 + .55 * hold(t, HIT, HIT + 120, UP[0], END) + .3 * Math.max(0, z);
    if (Math.abs(q) > .01) put(lo, WELL, me.x - RAD * 1.3, me.y - RAD * 1.05, RAD * 2.6, RAD * 2.1, .7, { C: [RAD * 1.3, RAD * 1.05], RAD, DP: q, SQ: .8 });
    shade(w, me.x, me.y, -y); const o = { x: 0, y, r: .6 * z, sx: 1 + .035 * up * (1 - fall) - .03 * q + .03 * z, sy: 1 + .035 * up * (1 - fall) - .03 * q - .09 * z };
    tw.draw(g, o); coat(g, me, o, INGOT, 0, { ON: on1, HOT: hot, t: t / 1000, AL: 1 - off });
    one('hit', t >= HIT, () => { dust(w, me.x, me.y + me.h * .5, me.w * .55, 26); for (let i = 16; i--;) F.shard(me.x + rnd(-.5, .5) * me.w, me.y + me.h * .5, rnd(-190, 190), rnd(-60, 90), rnd(1.6, 4.4) * k, ['#8a7a70', '#2c2422', '#f0b04a']); });
    if (t > 200 && t < UP[1]) for (let i = times(.35); i--;) F.spark(me.x + rnd(-.5, .5) * me.w, me.y + y + rnd(-.4, .4) * me.h, rnd(-12, 12), rnd(-46, -16), 'fire', { life: rnd(.4, .9), fall: -20 });
    one('home', t >= END - 20, () => tw.put(0));
  } };
});

/** @type {Way} */
const starstep = timed((w) => {
  ready(STAR);
  const { S, F, lo, hi: g, me, k } = w, tw = twin(w, me), p = other(w, 200 * k), dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, one = once(), up = Math.min(70 * k, me.y - w.view.t + 10);
  /** Два прыжка: когда складывается, летит, раскрывается; b откуда и куда. */
  const J = [{ t: 60, a: 0, b: 1 }, { t: 1880, a: 1, b: 0 }], FOLD = 460, FLY = 520, OPEN = 360, END = J[1].t + FOLD + FLY + OPEN + 60;
  const point = (/** @type {number} */ q) => /** @type {P} */ ([dx * q - dy / D * Math.sin(q * Math.PI) * 34 * k, dy * q + dx / D * Math.sin(q * Math.PI) * 34 * k - Math.sin(q * Math.PI) * up]);
  const star = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ r, /** @type {number} */ PW, /** @type {number} */ RG, /** @type {number} */ t) => { if (PW > .02) { put(g, STAR, x - r, y - r, r * 2, r * 2, 1.2, { PW, RG, t: t / 1000 }); F.light(lo, x, y, r * .9, .34 * PW, '176, 190, 255'); } };
  return { ms: END, begin() { tw.take(); if (p.el !== me.el) go(w, p, 700, END - 240, (t) => { const s = dx >= 0 ? 1 : -1, q = hold(t, 760, 1040, 2140, 2420); return { x: s * Math.min(26 * k, roomFor(w, p, s, 0, 60)) * q, y: 6 * q, r: s * 5 * q, sx: 1 - .06 * q, sy: 1 - .06 * q }; }, 60); }, step(t) {
    if (!tw.away) return;
    for (const j of J) {
      const u = t - j.t; if (j === J[0] ? t >= J[1].t : t < J[1].t) continue; const A = point(j.a), B = point(j.b);
      const flat = inn(part(u, 0, FOLD * .62), 2), pull = inn(part(u, FOLD * .52, FOLD), 1.8), f = part(u, FOLD, FOLD + FLY), pt = point(mix(j.a, j.b, both(f))), op = part(u, FOLD + FLY, FOLD + FLY + OPEN), wide1 = out(part(op, 0, .55), 2), tall = out(part(op, .38, 1), 2.2);
      if (u < FOLD) { const h = 1 - .955 * flat, W = (1 + .18 * flat) * (1 - pull); tw.draw(g, { x: A[0], y: A[1], sx: W, sy: h }, 1 - .75 * flat); if (flat > .3) { const l = me.w * W * .5 + 14, x = me.x + A[0], y = me.y + A[1], G = g.createLinearGradient(x - l, 0, x + l, 0); G.addColorStop(0, 'rgba(190, 204, 255, 0)'); G.addColorStop(.5, `rgba(255, 255, 255, ${.95 * flat})`); G.addColorStop(1, 'rgba(190, 204, 255, 0)'); g.fillStyle = G; const H = mix(me.h * .5, 2.6 * k, flat); g.fillRect(x - l, y - H / 2, l * 2, H); } star(me.x + A[0], me.y + A[1], 92 * k * (.4 + .6 * pull), pull, 0, t); }
      else if (f < 1) { star(me.x + pt[0], me.y + pt[1], 78 * k, 1, 0, t); for (let i = times(3); i--;) F.dot('s', me.x + pt[0], me.y + pt[1], rnd(-34, 34), rnd(-34, 34), { ramp: [[.4, '#ffffff'], [1, '#8f9cf0']], r: rnd(.5, 1.7), life: rnd(.4, 1.1), fall: 16, drag: 1, len: .004 }); }
      else { const z = ring(u - FOLD - FLY - OPEN * .8, 80, 34) * (op > .8 ? 1 : 0); tw.draw(g, { x: B[0], y: B[1], sx: mix(.03, 1, wide1) * (1 + .03 * z), sy: mix(.045, 1, tall) * (1 - .06 * z) }); star(me.x + B[0], me.y + B[1], 110 * k, 1 - part(op, .1, .9), 0, t); }
      // линза: кольцо остаётся там, откуда ушла
      if (u > FOLD && u < FOLD + 520) { const q = part(u, FOLD, FOLD + 520); star(me.x + A[0], me.y + A[1], 130 * k, .85 * (1 - q), .12 + .72 * out(q, 2), t); }
      one('in' + j.t, u >= FOLD + FLY, () => { spray(F, me.x + B[0], me.y + B[1], 0, Math.PI, 26, 260 * k, 'mana', { fall: 0 }); shove(S, { ...me, x: me.x + B[0], y: me.y + B[1] }, { push: 7, far: 120 * k, list: rest(w, p) }); });
    }
    one('home', t >= END - 20, () => tw.put(.2));
  } };
});

/** @type {Way} */
const feet = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, tw = twin(w, me), l = near(w, me, 6), p = l.find((x) => x.t - v.t > 46 && x.y + x.h / 2 + me.h * .8 < v.t + v.h) || l[0] || null, tp = p ? twin(w, p) : null, one = once(), END = 3240, TURN = [0, 560], BACK = [2620, 3140];
  // под соседнюю; у самого низа встаём сколько есть места
  const tx = p ? p.x - me.x : 0, ty = p ? Math.min(p.y + p.h / 2 + me.h / 2 - me.y, v.t + v.h - me.h * .55 - me.y) : 0, base = p ? me.y + ty - me.h / 2 - p.h / 2 - p.y : 0, H = p ? clamp(p.y - v.t - 8, 34, 104 * k) : 0;
  /** Броски: когда, сколько летит, как высоко, сколько оборотов. */
  const J = [{ a: 700, d: 480, h: .55, n: 1 }, { a: 1260, d: 640, h: 1, n: -2 }, { a: 1980, d: 460, h: .5, n: 1 }], s = tx >= 0 ? 1 : -1;
  return { ms: END, begin() { tw.take(); tp?.take(); }, step(t) {
    if (!tw.away) return; const a = both(seg(t, TURN)), b = both(seg(t, BACK)), q = a * (1 - b), arc = Math.sin(part(t, TURN[0], TURN[1]) * Math.PI) + Math.sin(part(t, BACK[0], BACK[1]) * Math.PI), kick = J.reduce((n, j) => n + hump(t, j.a - 130, j.a + 10) - .6 * hump(t, j.a, j.a + 120) + .7 * ring(t - j.a - j.d, 90, 34) * (t > j.a + j.d ? 1 : 0), 0);
    if (p && tp) {
      const j = [...J].reverse().find((o) => t >= o.a), u = j ? part(t, j.a, j.a + j.d) : 0, air = j ? 4 * u * (1 - u) * j.h * H : 0, sit = part(t, TURN[1] - 60, TURN[1] + 40) * (1 - part(t, BACK[0] - 60, BACK[0] + 120)), spin = j && u < 1 ? j.n * 360 * (.5 - .5 * Math.cos(u * Math.PI)) : 0;
      const low = Math.max(0, kick) * 5 * k, y = base * sit * (u >= 1 || !j ? 1 : 1) + low * (u > 0 && u < 1 ? 0 : 1) * sit - air;
      shade(w, me.x + tx * q, me.y + ty * q - 20 * k * arc, 14 * arc); tw.draw(g, { x: tx * q, y: ty * q - 30 * k * arc + low * .6, r: s * (180 * a + 180 * b), sx: 1 + .05 * kick, sy: 1 - .13 * kick });
      tp.draw(g, { y, r: spin, sx: 1 + .05 * air / 100, sy: 1 + .05 * air / 100 });
      J.forEach((o, i) => { one('k' + i, t >= o.a, () => { dust(w, p.x, p.y + p.h / 2 + y, p.w * .25, 5); spray(F, p.x, p.y + p.h / 2, -Math.PI / 2, 1, 7, 150 * k, 'steel'); }); one('c' + i, t >= o.a + o.d, () => dust(w, p.x, p.y + p.h / 2, p.w * .35, 7)); });
      if (u > 0 && u < 1 && j && Math.abs(j.n) > 1) for (let i = times(.5); i--;) F.puff('snd', p.x + rnd(-.5, .5) * p.w, p.y + y, rnd(-60, 60), rnd(-20, 20), 4, rnd(10, 18) * k, .3, { a: .35 });
      one('setp', t >= BACK[0], () => tp.put(.25));
    } else tw.draw(g, { y: -30 * k * arc, r: 180 * a + 180 * b });
    one('home', t >= END - 60, () => { tw.put(.3); dust(w, me.x, me.y + me.h * .45, me.w * .4, 8); void S; });
  } };
});

/** @type {Way} */
const gliding = timed((w) => {
  ready(SKIN);
  const { S, F, hi: g, me, view: v, k } = w, tw = twin(w, me), one = once(), UP = 520, OPEN = 760, LAND = 2760, END = 3120, H = clamp(me.y - v.t - me.h * .3, 60, 190 * k), side = me.x > v.x + 8 ? -1 : 1, A = Math.min(74 * k, Math.max(26, roomFor(w, me, side, 0, 90))), W = clamp(me.w * .52, 62, 118) * Math.min(1.1, k), HW = me.h * 1.55;
  // высота одним куском: вскинуло, камнем вниз, перепонка поймала, скользит
  const hgt = (/** @type {number} */ t) => { if (t < UP) return H * out(part(t, 0, UP), 2.2); const f = part(t, UP, OPEN + 60), h1 = H * (1 - .42 * inn(f, 2)); if (t < OPEN + 60) return h1; const u = part(t, OPEN + 60, LAND); return H * (.58 + .10 * Math.sin(Math.min(1, u * 3.4) * Math.PI) * (1 - u)) * (1 - both(u)); };
  const sway = (/** @type {number} */ t) => { const u = part(t, OPEN, LAND); return side * A * Math.sin(u * TAU * 1.0) * Math.sin(Math.min(1, u * 1.6) * Math.PI * .5) * (1 - part(u, .82, 1) * .0); };
  return { ms: END, begin() { tw.take(); S.when(OPEN + 40, () => shove(S, me, { push: 9, far: 190 * k, list: rest(w) })); }, step(t) {
    if (!tw.away) return; const h = hgt(t), x = sway(t), vx = (sway(t + 16) - sway(t - 16)) / 32, sp = out(part(t, OPEN - 60, OPEN + 200), 2) * (1 - inn(part(t, LAND - 90, LAND + 170), 1.5)), puff = .55 + .45 * Math.exp(-Math.max(0, t - OPEN) / 380) + .08 * Math.sin(t / 110) + .3 * hump(t, LAND - 380, LAND), z = ring(t - LAND, 110, 40) * (t > LAND ? 1 : 0), fall = part(t, UP, OPEN) * (1 - part(t, OPEN, OPEN + 120)), jerk = ring(t - OPEN - 40, 170, 60) * (t > OPEN + 40 ? 1 : 0), r = clamp(vx * 62, -15, 15) * sp + Math.sin(t / 21) * 2.4 * fall, sc = 1 + .13 * h / H;
    shade(w, me.x + x, me.y, h); const o = { x, y: -h - 9 * k * jerk, r, sx: sc * (1 - .05 * fall), sy: sc * (1 + .1 * fall - .1 * z) };
    if (sp > .02) on(g, me, o, () => { for (const s of [-1, 1]) { g.save(); g.translate(s * (me.w / 2 - 5), -me.h * .5); g.rotate(s * (-.10 * puff + (1 - sp) * .5)); const W1 = W * sp; put(g, SKIN, s > 0 ? 0 : -W1, -HW * .05, W1, HW, 1.3, { BI: clamp(puff, 0, 1.2), SD: s, t: t / 1000 + s, AL: 1 }); g.restore(); } });
    tw.draw(g, o);
    one('up', t >= 20, () => dust(w, me.x, me.y + me.h * .4, me.w * .45, 12));
    // воздух: пока падает, летит вверх мимо; как поймала, уходит из-под перепонки вниз
    if (fall > .3) for (let i = times(1.4); i--;) F.dot('s', me.x + rnd(-.8, .8) * me.w, me.y - h + rnd(-20, 60), 0, -rnd(380, 700), { ramp: [[.5, '#ffffff'], [1, '#9fb0c8']], r: rnd(.5, 1.2), life: .24, drag: 0, len: .05, a: .6 });
    if (sp > .4 && t < LAND) for (let i = times(.8); i--;) { const s = i % 2 ? 1 : -1; F.puff('snd', me.x + x + s * (me.w * .5 + rnd(0, W)), me.y - h + me.h * .5, rnd(-20, 20) - vx * 200, rnd(50, 150), 5, rnd(12, 26) * k, rnd(.35, .6), { a: .3 }); }
    one('land', t >= LAND, () => { dust(w, me.x, me.y + me.h * .45, me.w * .55, 14); shove(S, me, { push: 4, far: 110 * k, list: rest(w) }); }); one('home', t >= END - 20, () => tw.put(0));
  } };
});

/** @type {Way} */
const lend = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, tw = twin(w, me), p = foe(w, 120 * k), alone = p.el === me.el, one = once(), s = p.x > v.x + 6 ? -1 : 1, GO = [260, 760], TRY = 900, SLIP = 1180, LIFT = [1360, 1780], HOME = [2420, 2900], END = 3020;
  const droop = (/** @type {number} */ t) => both(part(t, 80, 560)) * (1 - .42 * hump(t, TRY, SLIP + 60)) * (1 - both(seg(t, LIFT)));
  const pose = (/** @type {number} */ t) => { const d = droop(t), z = ring(t - LIFT[1], 190, 48) * (t > LIFT[1] ? 1 : 0), sh = hold(t, 2060, 2120, 2240, 2360); return { x: s * 5 * k * d + Math.sin(t / 17) * 2.6 * sh, y: 11 * k * d - 5 * k * z * .6, r: s * (11 * d - 2.4 * z), sx: 1 - .02 * d, sy: 1 - .06 * d + .05 * z }; };
  // наш угол под её низким углом
  const tx = p.x + s * p.w * .22 - me.x, ty = Math.min(p.y + p.h * .5 + me.h * .46 - me.y, v.t + v.h - me.h * .5 - me.y);
  return { ms: END, begin() { tw.take(); if (alone) return; go(w, p, 60, HOME[0] + 200, pose, 120); tone(w, p, 60, LIFT[1] + 200, 'brightness(.55) saturate(.5)', .28, .7); }, step(t) {
    if (!tw.away) return; const q = both(seg(t, GO)) * (1 - both(seg(t, HOME))), push = hump(t, TRY, SLIP) * .5 + both(seg(t, LIFT)) * (1 - part(t, 1960, 2360)), strain = hold(t, TRY, TRY + 60, SLIP - 40, SLIP) + hold(t, LIFT[0], LIFT[0] + 80, LIFT[1], LIFT[1] + 80), low = (1 - push) * hold(t, GO[1] - 120, GO[1] + 60, HOME[0], HOME[0] + 120), hop = hump(t, GO[0], GO[1]) + hump(t, HOME[0], HOME[1]);
    if (alone) { tw.draw(g, { y: -8 * hop }); one('home', t >= END - 20, () => tw.put(.2)); return; }
    const x = tx * q, y = ty * q + 15 * k * low - 26 * k * hop; shade(w, me.x + x, me.y + y, 18 * hop);
    tw.draw(g, { x: x + Math.sin(t / 12) * 1.3 * strain, y, r: -s * (4 * low + 3 * strain) + s * 5 * hop, sx: 1 + .05 * strain, sy: 1 - .15 * low * .6 - .1 * strain + .07 * hump(t, LIFT[1] - 60, LIFT[1] + 200) });
    // тепло там, где плечо упёрлось: ушло в соседнюю и разошлось
    const warm = both(seg(t, LIFT)) * (1 - part(t, 2100, 2600)), cx = me.x + tx, cy = me.y + ty - me.h * .45; F.light(lo, mix(cx, p.x, warm), mix(cy, p.y, warm), (46 + 90 * warm) * k, .6 * hold(t, LIFT[0], LIFT[1], 2100, 2600), '255, 206, 120');
    one('slip', t >= SLIP, () => { dust(w, cx, cy, 30 * k, 7); }); if (strain > .5) for (let i = times(.4); i--;) F.puff('dust', me.x + x + rnd(-.4, .4) * me.w, me.y + y + me.h * .5, rnd(-50, 50), rnd(-10, 10), 4, rnd(8, 16) * k, .35, { a: .6 });
    one('up', t >= LIFT[1], () => { spray(F, cx, cy, -Math.PI / 2, 1.4, 20, 230 * k, 'gold'); shove(S, p, { push: 5, far: 120 * k, list: rest(w, p) }); });
    one('home', t >= END - 100, () => tw.put(.35));
  } };
});

/** @type {Way} */
const surf = timed((w) => {
  ready(SWELL);
  const { S, F, lo, hi: g, me, view: v, k, f } = w, tw = twin(w, me), p = near(w, me, 1)[0] || null, tp = p ? twin(w, p) : null, one = once(), down = me.y < v.y ? 1 : -1, tilt = clamp((v.x - me.x) / (v.h * .5), -.35, .35), n = Math.hypot(tilt, 1), D = /** @type {P} */ ([tilt / n, down / n]), L = Math.min(roomFor(w, me, D[0], D[1], 260 * k), p ? roomFor(w, p, D[0], D[1], 260 * k) : 1e9), T1 = [520, 1420], T2 = [1700, 2640], END = 3020, LN = 62 * k, WD = clamp(v.w * .42, 130, 260), HH = 30 * k, L0 = cards(w).filter((x) => x.el !== p?.el);
  const run = (/** @type {number} */ t) => L * both(seg(t, T1)) - L * both(seg(t, T2)), up = (/** @type {number} */ t) => both(part(t, 60, 480)) * (1 - both(part(t, T2[1], END - 40)));
  const mid = /** @type {P} */ (p ? [(me.x + p.x) / 2, (me.y + p.y) / 2] : [me.x, me.y]);
  return { ms: END, begin() {
    tw.take(); tp?.take();
    for (const q of L0) { const a = (q.x - mid[0]) * D[0] + (q.y - mid[1]) * D[1], c = Math.abs(-(q.x - mid[0]) * D[1] + (q.y - mid[1]) * D[0]), side = Math.exp(-((c / WD) ** 2) * 1.5); go(w, q, 60, END, (t) => { const u = (a - run(t)) / LN, h = Math.exp(-u * u * .9) * up(t) * side; return { x: D[0] * -6 * h, y: -17 * k * h, r: clamp(u, -1, 1) * h * 7 * (q.x > mid[0] ? 1 : -1) * down * .5, sx: 1 + .03 * h, sy: 1 + .03 * h }; }, 130); }
  }, step(t) {
    if (!tw.away) return; const s = run(t), h = up(t), v1 = (run(t + 16) - run(t - 16)) / 32, dir = v1 >= 0 ? 1 : -1, fast = clamp(Math.abs(v1) / (L / 520), 0, 1.4), wob = Math.sin(t / 130) * 2.2 * h;
    if (h > .02) pool(lo, SWELL, mid[0] + D[0] * s, mid[1] + D[1] * s, WD * 1.5, WD * 1.5, { D: [D[0] * dir, D[1] * dir], LN: LN * (1 + .25 * fast), WD, HH: HH * h * (1 + .3 * fast) }, .6);
    [[tw, me, 0], [tp, p, 1]].forEach(([q, c, i]) => { const T = /** @type {ReturnType<typeof twin> | null} */ (q), C = /** @type {Tile | null} */ (c); if (!T || !C) return; const lead = 6 * k * fast * dir * (i ? -1 : 1); shade(w, C.x + D[0] * s, C.y + D[1] * s, 15 * h); T.draw(g, { x: D[0] * s + D[0] * lead, y: D[1] * s + D[1] * lead - 15 * k * h - 3 * Math.sin(t / 150 + Number(i)) * h, r: (i ? -1 : 1) * wob + clamp(v1 * D[0] * 6, -5, 5), sx: 1 + .035 * h, sy: 1 + .035 * h - .05 * fast * h }); });
    // трава стелется за волной
    if (fast > .15) for (let i = times(1.8 * Math.sqrt(f)); i--;) { const a = rnd(-1, 1), x = mid[0] + D[0] * (s - dir * LN) - D[1] * a * WD * .8, y = mid[1] + D[1] * (s - dir * LN) + D[0] * a * WD * .8; F.dot('s', x, y, -D[0] * dir * rnd(20, 90) + rnd(-30, 30), -D[1] * dir * rnd(20, 90) - rnd(10, 50), { ramp: [[.4, '#e6f7b0'], [1, '#6f9a4a']], r: rnd(.7, 1.9), life: rnd(.35, .8), fall: 130, drag: 1.4, len: .03 }); if (i % 3 === 0) F.puff('dust', x, y, rnd(-20, 20), rnd(-20, 10), 5, rnd(12, 22) * k, .4, { a: .5 }); }
    one('home', t >= END - 30, () => { tw.put(.2); tp?.put(.2); void S; });
  } };
});

/** @type {Way} */
const spite = timed((w) => {
  ready(BURR);
  const { S, F, hi: g, me, k } = w, p = foe(w, 140 * k), alone = p.el === me.el, one = once(), N = 6, r0 = clamp(me.h * .36, 14, 24), B = Array.from({ length: N }, (_, i) => ({ c: once1(BURR, r0 * 2, r0 * 2, { S: i * 2 + 1, A: i }), a: 300 + i * 105, x: (((i * .37 + .16) % 1) - .5) * p.w * .9, y: ((i * .61 + .2) % 1 - .5) * p.h * .9, s: rnd(.8, 1.15), z: rnd(-3, 3) }));
  const L = near(w, p, 6).filter((x) => x.el !== me.el), q = L[0] || me, { ux, uy, gap } = q.el === p.el ? { ux: 0, uy: 1, gap: 20 } : line(p, q), nx = -uy, ny = ux, side = roomFor(w, p, nx, ny, 90) >= roomFor(w, p, -nx, -ny, 90) ? 1 : -1, FLY = 300, RUSH = [[1420, 1660], [2280, 2500]], HOME = [2900, 3260], jaw = gap + (Math.abs(uy) > .5 ? p.h : p.w) * .55, miss = Math.min(Math.abs(uy) > .5 ? p.w * .62 : p.h * 1.3, 120 * k);
  /** Бросок и рывок вбок: сперва прямо на жертву, на полпути дёрнуло. @param {number} t @returns {Pose} */
  const pose = (t) => {
    const hit = B.reduce((n, b) => n + ring(t - b.a - FLY, 70, 26) * (t > b.a + FLY ? 1 : 0), 0); let x = 0, y = 0, r = 0, z = 0;
    RUSH.forEach((R, i) => { const u = part(t, R[0], R[1]), back = 1 - both(part(t, R[1] + 260, R[1] + 560)), wind = hump(t, R[0] - 230, R[0] + 40), go1 = inn(u, 1.5) * back, jerk = out(part(u, .42, .8), 2) * back, d = side * (i ? -1 : 1) * (i && roomFor(w, p, -nx * side, -ny * side, 90) < 30 ? -1 : 1); x += ux * (jaw * go1 - 12 * k * wind) + nx * d * miss * jerk; y += uy * (jaw * go1 - 12 * k * wind) + ny * d * miss * jerk; r += d * 21 * jerk * (1 - .3 * part(t, R[1], R[1] + 200)); z += ring(t - R[1], 100, 34) * (t > R[1] ? 1 : 0); });
    return { x: x + 4 * hit * Math.sign(p.x - me.x || 1), y: y + 2 * hit, r: r + 1.6 * hit, sx: 1 + .02 * z, sy: 1 - .09 * z };
  };
  return { ms: HOME[1] + 20, begin() {
    go(w, me, 0, 1200, (t) => { const c = hump(t, 0, 330), j = B.reduce((n, b) => n + ring(t - b.a, 60, 24) * (t > b.a ? 1 : 0), 0); return { sx: 1 - .06 * c + .03 * j, sy: 1 - .08 * c + .05 * j, r: -1.5 * j }; }, 70); if (alone) return; go(w, p, 300, HOME[1], pose, 190);
    if (q.el !== me.el) go(w, q, RUSH[0][0] - 60, HOME[0], (t) => { const h = RUSH.reduce((a, R) => a + hold(t, R[0], R[1], R[1] + 120, R[1] + 420), 0), z = Math.sin(t / 16) * 1.4 * h; return { x: ux * 8 * k * h + z, y: uy * 8 * k * h, r: 1.6 * h }; }, 90);
  }, step(t) {
    const P = alone ? {} : pose(t), off = part(t, HOME[0], HOME[1] - 80), bristle = RUSH.reduce((n, R) => n + hump(t, R[0] + 60, R[1] + 160), 0);
    for (const b of B) {
      const u = part(t, b.a, b.a + FLY); if (u <= 0) continue;
      if (u < 1) { const e = out(u, 1.2), ex = p.x + b.x, ey = p.y + b.y; lay(g, b.c, mix(me.x, ex, e), mix(me.y, ey, e) - Math.sin(u * Math.PI) * 42 * k, b.z + t / 70, 0, b.s * (.5 + .5 * part(u, 0, .3))); continue; }
      // вцепился: едет вместе с плиткой и топорщится, когда та бросается; потом разжался и скатился
      const fall = inn(off, 1.8); if (off >= 1) continue; on(g, p, P, () => lay(g, b.c, b.x + b.z * 8 * fall, b.y + fall * 80 * k, b.z + b.z * fall, 0, b.s * (1 + .28 * bristle) * (1 - .6 * part(off, .6, 1)), 1 - part(off, .7, 1)));
      one('b' + B.indexOf(b), true, () => { spray(F, p.x + b.x, p.y + b.y, -Math.PI / 2, 1.6, 6, 150 * k, 'steel'); });
    }
    if (!alone) RUSH.forEach((R, i) => one('m' + i, t >= R[1], () => { const c = pose(R[1]), x = p.x + (c.x || 0), y = p.y + (c.y || 0); dust(w, x, y + p.h * .3, p.w * .5, 15); shove(S, { ...p, x, y }, { push: 6, far: 110 * k, list: rest(w, p, q) }); }));
    if (bristle > .4) for (let i = times(.5); i--;) { const b = B[i % N]; F.dot('s', p.x + (P.x || 0) + b.x, p.y + (P.y || 0) + b.y, rnd(-90, 90), rnd(-90, 90), { ramp: [[.4, '#f3f0b0'], [1, '#7c7a2c']], r: rnd(.5, 1.3), life: .3, len: .02 }); }
  } };
});

/** Движения, которые запомнит кенку: u мс от начала. @param {number} u @param {number} k @returns {Pose} */
const dance = (u, k) => {
  const up = hump(u, 0, 240) * 26 + hump(u, 620, 790) * 15 + hump(u, 790, 960) * 15, low = [240, 790, 960].reduce((n, T) => n + ring(u - T, 60, 28) * (u > T ? 1 : 0), 0), lean = hold(u, 270, 380, 500, 610), turn = both(part(u, 1010, 1330)); return { x: -15 * k * lean + 7 * k * (hump(u, 620, 790) - hump(u, 790, 960)), y: -up * k, r: -11 * lean + 7 * hump(u, 620, 790) - 7 * hump(u, 790, 960) + (u < 1330 ? 360 * turn : 0), sx: 1 + .035 * low, sy: 1 - .11 * low };
};
/** @type {Way} */
const recall = timed((w) => {
  const { S, F, lo, hi: g, me, k } = w, p = foe(w, 140 * k), alone = p.el === me.el, tw = twin(w, me), tp = alone ? null : twin(w, p), one = once(), A = alone ? 0 : 120, B = alone ? 200 : 1720, LEN = 1420, END = B + LEN + 120, BEAT = [0, 240, 620, 790, 960, 1330];
  return { ms: END, begin() { tw.take(); tp?.take(); }, step(t) {
    if (!tw.away) return; const u = t - A, z = t - B, look = hold(t, A + 60, A + 300, A + LEN - 60, A + LEN + 160), s = p.x > me.x ? 1 : -1;
    if (tp && !alone) { const q = u > 0 && u < LEN ? dance(u, k) : {}; shade(w, p.x + (q.x || 0), p.y, -(q.y || 0)); tp.draw(g, q); }
    // пока та двигается, наша замерла и чуть повёрнута к ней: слушает; каждый стук доходит до неё волной
    const heard = alone ? 0 : BEAT.slice(1).reduce((n, T) => n + ring(u - T - 150, 70, 30) * (u > T + 150 ? 1 : 0), 0), mine = z > 0 && z < LEN ? dance(z, k) : { x: s * 4 * k * look, r: s * 3 * look + 1.2 * heard, sx: 1 + .012 * heard, sy: 1 - .035 * heard };
    shade(w, me.x + (mine.x || 0), me.y, -(mine.y || 0)); tw.draw(g, mine);
    if (!alone) for (const T of BEAT.slice(1)) { const q = part(u, T, T + 190); if (q > 0 && q < 1) F.light(lo, mix(p.x, me.x, both(q)), mix(p.y, me.y, both(q)), 44 * k, .5 * Math.sin(q * Math.PI), '226, 214, 255'); }
    // те же удары о лист в тех же местах: у неё и у нас
    BEAT.slice(1).forEach((T, i) => { for (const [n, c, o] of /** @type {[string, Tile, number][]} */ ([['p', p, u], ['m', me, z]])) if (!(alone && n === 'p')) one(n + i, o >= T, () => { dust(w, c.x + (i === 1 ? 0 : i === 2 ? 7 * k : i === 3 ? -7 * k : 0), c.y + c.h * .46, c.w * .42, i === 0 || i === 4 ? 11 : 6); shove(S, c, { push: i === 0 ? 5 : 3, far: 100 * k, list: rest(w, p) }); }); });
    one('pp', !!tp && u >= LEN, () => tp?.put(0)); one('home', t >= END - 60, () => tw.put(.15));
  } };
});

/** Узоры звука: какие стоячие волны держат песок. @type {P[]} */
const MODES = [[1, 4], [3, 5], [2, 7], [4, 6]];
/** @type {Way} */
const cry = timed((w) => {
  ready(SAND);
  const { S, F, lo, hi: g, me, view: v, k, f } = w, tw = twin(w, me), one = once(), CRY = [760, 1420, 2060], END = 3260, RAD = clamp(v.w * .46, 140, 250) * Math.min(1.15, k), L = cards(w), x0 = clamp(me.x, v.l + RAD * .8, v.l + v.w - RAD * .8);
  const loud = (/** @type {number} */ t) => CRY.reduce((n, T, i) => n + hold(t, T, T + 60, T + 260, T + 480) * (.7 + .15 * i), 0);
  return { ms: END, begin() {
    tw.take();
    for (const p of L) { const dx = p.x - me.x, D = Math.hypot(dx, p.y - me.y) || 1, n = Math.exp(-((D / (RAD * 1.1)) ** 2) * .8), s = dx >= 0 ? 1 : -1; if (n > .04) go(w, p, CRY[0], END, (t) => { const q = loud(t - D * .3), open = both(part(t, CRY[1], CRY[1] + 300)) * .5 + both(part(t, CRY[2], CRY[2] + 300)) * .5, o = open * (1 - both(part(t, END - 460, END - 60))); return { x: (Math.sin(t / 7 + D) * 2.6 * q + s * 5 * k * o) * n, y: Math.cos(t / 8 + D) * 2 * q * n, r: s * 11 * o * n + Math.sin(t / 9) * 1.1 * q * n, sx: 1 - .05 * o * n, sy: 1 - .03 * o * n }; }, 260); }
  }, step(t) {
    if (!tw.away) return; const q = loud(t), i = CRY.filter((T) => t >= T).length, T = CRY[i - 1] || 0, mx = i ? both(part(t, T + 40, T + 420)) : 0, off = inn(part(t, END - 620, END - 60), 1.4), al = part(t, 0, 520) * (1 - off);
    // песок сперва лежит как насыпало; крик собирает его в узор, следующий пересыпает в другой
    pool(lo, SAND, x0, me.y, RAD, RAD, { RAD, M1: MODES[Math.max(0, i - 1)], M2: MODES[i], MX: i > 1 ? mx : i === 1 ? 1 : 0, CR: i > 1 ? 1 - .35 * hump(t, T, T + 420) : i === 1 ? mx : 0, BZ: Math.min(1, q) * 1.6, t: t / 1000, AL: al }, 1.15);
    if (t < 560) for (let j = times(3 * Math.sqrt(f)); j--;) F.dot('s', x0 + rnd(-1, 1) * RAD * .8, me.y + rnd(-1.1, .5) * RAD, rnd(-10, 10), rnd(120, 260), { ramp: [[.6, '#f3d59c'], [1, '#a5743f']], r: rnd(.5, 1.2), life: rnd(.2, .4), len: .012 });
    if (q > .3) for (let j = times(4 * q); j--;) { const a = rnd(0, TAU), r = rnd(.15, .95) * RAD; F.dot('s', x0 + Math.cos(a) * r, me.y + Math.sin(a) * r, rnd(-20, 20), rnd(-120, -50), { ramp: [[.5, '#ffe6b4'], [1, '#a5743f']], r: rnd(.5, 1.4), life: rnd(.25, .45), fall: 560, len: .01 }); }
    if (off > 0 && off < .9) for (let j = times(5); j--;) F.dot('s', x0 + rnd(-1, 1) * RAD, me.y + rnd(-1, 1) * RAD, rnd(120, 420), rnd(-60, 30), { ramp: [[.5, '#f3d59c'], [1, '#a5743f']], r: rnd(.5, 1.3), life: rnd(.3, .6), drag: .6, len: .02 });
    const b = CRY.reduce((n, C) => n + hump(t, C - 260, C + 20), 0), sh = Math.min(1, q); shade(w, me.x, me.y, 7 * sh); tw.draw(g, { x: Math.sin(t / 9) * 2.2 * sh, y: -7 * k * sh + 3 * b, sx: 1 - .05 * b + .09 * sh, sy: 1 - .09 * b + .16 * sh + .03 * Math.sin(t / 14) * sh });
    CRY.forEach((C, n) => one('c' + n, t >= C, () => { shove(S, me, { push: 5 + 2 * n, far: 170 * k, list: [] }); spray(F, me.x, me.y, 0, Math.PI, 12, 320 * k, 'gold', { fall: 0 }); }));
    one('home', t >= END - 30, () => tw.put(.15));
  } };
});

/** @type {Way} */
const rush = timed((w) => {
  ready(BOW);
  const { S, F, hi: g, me, view: v, k, f } = w, tw = twin(w, me), one = once(), BEAT = [120, 470], GO = 860, STOP = 2060, END = 2960, L = cards(w), rx = Math.max(24, v.w * .5 - me.w * .36), ry = Math.min(v.h * .34, 230 * k), cx = v.x, cy = clamp(me.y, v.t + ry + me.h * .6, v.t + v.h - ry - me.h * .6), a0 = Math.atan2((me.y - cy) / ry, (me.x - cx) / rx), d0 = Math.hypot((me.y - cy) / ry, (me.x - cx) / rx), turn = me.x > v.x ? 1 : -1;
  // круг по листу, начинается и кончается ровно дома
  const way = (/** @type {number} */ u) => { const a = a0 + turn * TAU * u, d = mix(d0, 1, both(Math.min(1, Math.min(u, 1 - u) * 5))); return /** @type {P} */ ([cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d]); }, prog = (/** @type {number} */ t) => { const q = part(t, GO, STOP); return q < .5 ? .5 * (q * 2) ** 1.5 : 1 - .5 * ((1 - q) * 2) ** 1.7; };
  return { ms: END, begin() {
    tw.take();
    // остальные живут в вязком времени: медленно поворачиваются вслед и только потом их качнуло
    for (const p of L) { let best = 0, bd = 1e9; for (let i = 0; i <= 60; i++) { const [x, y] = way(i / 60), d = Math.hypot(x - p.x, y - p.y); if (d < bd) { bd = d; best = i / 60; } } let T = GO; while (T < STOP && prog(T) < best) T += 20; const n = Math.exp(-bd / (90 * k)), s = p.x > cx ? 1 : -1, [x1, y1] = way(best), ax = p.x - x1, ay = p.y - y1, D = Math.hypot(ax, ay) || 1; go(w, p, GO, END, (t) => { const q = hold(t, T, T + 520, T + 620, T + 1080), slow = hold(t, GO, GO + 200, STOP, STOP + 300); return { x: ax / D * 20 * k * q * n, y: ay / D * 16 * k * q * n - 2 * slow, r: s * turn * 8 * q * (.35 + n) }; }, 110); }
    S.move(me.el, [{ opacity: 1 }, { opacity: 1 }], { duration: 10 });
  }, step(t) {
    if (!tw.away) return; const beat = BEAT.reduce((n, T) => n + hump(t, T, T + 210), 0), hot = both(part(t, 100, GO)) * (1 - part(t, STOP + 200, END - 100)), low = hump(t, GO - 260, GO + 40), u = prog(t), fly = t > GO && t < STOP, [x, y] = way(u), [x2, y2] = way(Math.min(1, u + .01)), [x1, y1] = way(Math.max(0, u - .01)), A = Math.atan2(y2 - y1, x2 - x1), v1 = clamp((prog(t + 16) - prog(t - 16)) / 32 * (STOP - GO), 0, 1.6), dx = Math.cos(A), dy = Math.sin(A), skid = ring(t - STOP, 140, 50) * (t > STOP ? 1 : 0), breath = t > STOP ? Math.sin((t - STOP) / 95) * (1 - part(t, STOP, END)) : 0;
    const o = { x: x - me.x, y: y - me.y, r: fly ? clamp(dx * 9, -9, 9) * Math.min(1, v1) : 5 * skid, sx: 1 + .06 * beat + .09 * Math.abs(dx) * v1 * (fly ? 1 : 0) + .05 * low + .025 * breath, sy: 1 + .1 * beat - .16 * low + .09 * Math.abs(dy) * v1 * (fly ? 1 : 0) + .05 * breath };
    if (fly) for (let i = 4; i--;) { const [X, Y] = way(clamp(u - .012 * (i + 1) * v1)); tw.draw(g, { ...o, x: X - me.x, y: Y - me.y }, .16 * (1 - i / 5)); }
    tw.draw(g, o); if (hot > .02 && tw.pic) on(g, me, o, () => { g.globalCompositeOperation = 'source-atop'; g.beginPath(); g.roundRect(-me.w / 2, -me.h / 2, me.w, me.h, 9); g.clip(); g.globalCompositeOperation = 'lighter'; const G = g.createRadialGradient(0, 0, 4, 0, 0, me.w * .6); G.addColorStop(0, `rgba(255, 70, 40, ${.24 * hot + .3 * beat})`); G.addColorStop(1, `rgba(200, 20, 20, ${.12 * hot + .1 * beat})`); g.fillStyle = G; g.fillRect(-me.w / 2, -me.h / 2, me.w, me.h); });
    const e = Math.min(me.w / 2 / Math.max(.05, Math.abs(dx)), me.h / 2 / Math.max(.05, Math.abs(dy))) + 8 * k, W = mix(me.h * .8, me.w * .62, Math.abs(dy)), R = W * 2.3; if (fly && v1 > .1) put(g, BOW, x + dx * e - R, y + dy * e - R, R * 2, R * 2, .8, { C: [R, R], D: [dx, dy], W, PW: clamp(v1, 0, 1.05), t: t / 1000 });
    if (fly) { for (let i = times(1.6 * Math.sqrt(f)); i--;) F.puff('dust', x - dx * e * .7 + rnd(-.3, .3) * me.w, y - dy * e * .7 + me.h * .3, -dx * rnd(20, 140), -dy * rnd(20, 140), 5, rnd(12, 26) * k, rnd(.35, .6), { a: .6 }); for (let i = times(1.4); i--;) F.spark(x - dx * e * .5, y - dy * e * .5, -dx * rnd(80, 320) + rnd(-60, 60), -dy * rnd(80, 320) + rnd(-60, 60), 'fire', { life: rnd(.25, .5), fall: 60 }); }
    BEAT.forEach((T, i) => one('b' + i, t >= T + 60, () => shove(S, me, { push: 4 + 3 * i, far: 130 * k, list: rest(w) }))); one('go', t >= GO, () => dust(w, me.x, me.y + me.h * .45, me.w * .55, 20));
    one('stop', t >= STOP, () => { dust(w, me.x + dx * me.w * .4, me.y + me.h * .4, me.w * .4, 18); });
    if (t > STOP && t < END - 200) for (let i = times(.7); i--;) F.puff('fog', me.x + rnd(-.45, .45) * me.w, me.t + 6, rnd(-14, 14), rnd(-90, -46), 5, rnd(16, 32) * k, rnd(.5, .9), { a: .42 });
    one('home', t >= END - 20, () => tw.put(0));
  } };
});

/** Дело → сцена и сколько она идёт (0 — знает сама). @type {Record<string, [Way, number]>} */
export const WAYS = {
  ...BODY, 'forceful-presence': [presence, 3300], 'starlight-step': [starstep, 3280], 'dexterous-feet': [feet, 3240], glide: [gliding, 3120], 'fey-gift': [lend, 3020], 'fey-gift-passage': [surf, 3020], 'fey-gift-spite': [spite, 3280],
  // выбрал время года: шагает им; ещё не выбрал: обычным ведьминым кругом
  'fey-step-2022': [(w) => (w.opts?.kin ? seasonStep(w) : feyStep(w)), 3500],
  'kenku-recall': [recall, 3260], 'draconic-cry': [cry, 3260], 'adrenaline-rush': [rush, 2960],
};
