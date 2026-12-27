// ТОТЕМЫ И СТРАЖ ПРИРОДЫ ЗНАКАМИ (одобрено Алексеем 2026-12-27: «это прям очень круто»). Призывы: beast-calls.js, скакуны: crest.js. Как устроен знак: ../star-sign.js, вес и движение плиток: trace.js.
//
// СЦЕНАРИИ (край плитки распускается в светящуюся нитку, нитка рисует знак, на поворотах загораются звёзды, внутри складывается созвездие)
//  дух медведя — морда встаёт над плиткой с закрытой пастью. Выдохнул пар, раскрыл пасть и заревел: лист дрожит и подаётся прочь.
//    Приподнялся и всей тяжестью упал на плитку: всё подпрыгнуло, знак рассыпался, свет разошёлся по краям соседей.
//  дух ястреба — встал над плиткой с раскрытыми крыльями, вошёл когтями в её край, три взмаха рвут её вверх; отпустил и ушёл в небо.
//  страж природы, зверь (превращение) — плитка рассыпается листьями, тигриная морда рисуется вокруг неё самой: плитка теперь внутри зверя.
//    Глаза вспыхнули, рёв, рывок к соседней, на той борозды. Знак сжался в плитку, и край её остался звериным.

import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { coat, foe } from '../holds/first.js';
import { timed } from './circle1-draw.js';
import { hold, hump, visit, weigh } from './trace.js';
import { gouge } from './beasts2.js';
import { born, dusk, shed, sign } from '../star-sign.js';

/** @typedef {import('../ways.js').Way} Way */
/** @typedef {import('../holds/world.js').Scene} Scene */
/** @typedef {import('../holds/world.js').World} World */
/** @typedef {ReturnType<typeof visit>} Visit */

/** Рост одного знака на этом листе. @param {World} w @param {number} [k] */
const tall = (w, k = 1) => clamp(Math.min(w.view.w * .6, w.view.h * .36), 150, 330) * k;
/** Где стоять знаку W на H над плиткой: ногами на её верхнем крае, но целиком на листе. @param {World} w @param {number} W @param {number} H @param {number} [foot] на сколько ниже края */
const above = ({ me, view: v, k }, W, H, foot = 0) => ({ x: clamp(me.x, v.l + W / 2 + 10, v.l + v.w - W / 2 - 10), y: clamp(me.t - H / 2 + foot * k, v.t + H / 2 + 14 * k, v.t + v.h - H / 2 - 10) });

/** @type {Way} */
export const bearSign = timed((w) => {
  const V = visit(w), { me, k } = w, Z = sign('bear-face', tall(w), { k }), { x, y } = above(w, Z.W, Z.H, 26), ROAR = 1760, LIFT = 2560, SLAM = 2860, my = Z.H * .32, down = me.t + me.h * .4 - Z.H / 2;
  dusk(w, V, 0, SLAM + 260);
  const pose = (/** @type {number} */ t) => { const open = hold(t, ROAR, ROAR + 170, ROAR + 560, ROAR + 760), sh = open * Math.sin(t / 10), up = both(part(t, LIFT, LIFT + 170)), fall = inn(part(t, LIFT + 170, SLAM), 2.2), breath = Math.sin(t / 260) * (1 - open); return { x: x + 3 * sh * k, y: mix(y + breath * 2 * k - 34 * k * up, Math.max(down, y), fall), z: 1 + .1 * open + .04 * up, open, turn: .012 * sh, sy: 1 - .06 * fall, eyes: open * .9 }; };
  born(w, V, Z, { T: 60, dt: 980, end: SLAM, pose }); V.breath(1330, x, y + Z.H * .06, V.side, 2.4); V.breath(1480, x, y + Z.H * .06, -V.side, 2.4);
  V.roar(ROAR + 60, 640, 1.2, { x, y }); V.shout(ROAR + 60, 520, x, y + my); V.stand(1200, SLAM - 60, .6);
  V.at(SLAM, () => shed(w, Z, pose(SLAM), { n: 150, blow: 300, up: 160 })); V.push(me, SLAM, 620, (_, u) => ({ y: 14 * weigh(u) * k, sx: .03 * weigh(u), sy: -.15 * Math.max(0, weigh(u)), b: .5 * Math.exp(-u / 160) })); V.jump(SLAM, me, 1.25); V.at(SLAM, () => { for (const s of [-1, 1]) V.dust(me.x + s * me.w * .3, me.t + me.h, 90 * k, 14); }); V.spread(SLAM + 60, '255, 200, 116');
  return V.play(3560);
});

/** @type {Way} */
export const hawkSign = timed((w) => {
  const V = visit(w), { F, me, view: v, k } = w, Z = sign('eagle-emblem', tall(w, 1.08), { k }), { x, y } = above(w, Z.W * 1.2, Z.H, Z.H * .1 / k), GRIP = 1500, B = [1580, 1900, 2220], OFF = 2470, END = 3160, tx = x + V.side * v.w * .34, ty = v.t - Z.H * .7;
  dusk(w, V, 0, END);
  // взмах: крылья медленно идут вверх и резко бьют вниз
  const beat = (/** @type {number} */ t) => [...B, OFF + 60, OFF + 340].reduce((a, T) => a + .75 * hump(t, T + 90, T + 300) - .85 * hump(t, T - 130, T + 90), 0), glide = (/** @type {number} */ t) => .1 * Math.sin(t / 230) * part(t, 1200, 1400);
  const pose = (/** @type {number} */ t) => { const q = V.pose(me, t), go = inn(part(t, OFF, END), 1.6), dip = both(part(t, GRIP - 190, GRIP)) * 12 * k; return { x: mix(x + q.x, tx, go), y: mix(y + dip + (t > GRIP ? q.y * .9 : 0), ty, go), flap: clamp(-beat(t) + glide(t), -1, 1), z: 1 - .35 * go, turn: V.side * .16 * hump(t, OFF, END + 200), a: 1 - part(go, .75, 1), eyes: hump(t, 1240, 1560) * .7 }; };
  born(w, V, Z, { T: 60, dt: 980, end: END, pose, trail: [OFF + 60, END] }); V.at(GRIP, () => { V.dust(me.x, me.t + 2, me.w * .7, 12); V.burst(me.x, me.t + 4, 16, 'ice', 170); }); V.push(me, GRIP, 420, (_, u) => ({ y: 9 * weigh(u) * k, sy: -.09 * Math.max(0, weigh(u)) })); V.wave(GRIP, { x: me.x, y: me.t }, 9, [me]); V.haul(B, OFF, me, 30);
  for (const T of B) { V.wave(T + 40, { x, y: me.t }, 13, [me], 150); V.at(T + 30, () => { for (const s of [-1, 1]) for (let j = 8; j--;) F.puff('snd', x + s * rnd(.2, .5) * Z.W, y + rnd(-.1, .2) * Z.H, s * rnd(60, 220), rnd(140, 380), 6 * k, rnd(20, 38) * k, rnd(.35, .6), { a: .34 }); }); }
  V.plumes(1980, 4, { x, t: y + 20 * k }, Z.rgb); return V.play(3360);
});

/** Превращение: зверь рисуется вокруг самой плитки. @type {Scene} */
export const beastSign = timed((w) => {
  const V = visit(w), { F, lo, me, view: v, k } = w, Z = sign('tiger-head', tall(w, 1.12), { k }), x = clamp(me.x, v.l + Z.W / 2 + 8, v.l + v.w - Z.W / 2 - 8), y = clamp(me.y, v.t + Z.H / 2 + 12 * k, v.t + v.h - Z.H / 2 - 8);
  const p = foe(w, 90), D = V.dist(p), dx = (p.x - me.x) / D, dy = (p.y - me.y) / D, d = Math.sign(dx) || 1, own = p.el === me.el, L = own ? 0 : D * .45, ROAR = 1600, LEAP = 2300, CUT = LEAP + 170, HOME = 2960, END = 3380, ms = 3640;
  dusk(w, V, 0, END);
  // герой рассыпается листьями и уходит в туман
  V.push(me, 60, HOME, (_, u) => { const q = both(part(u, 0, 260)) * (1 - both(part(u, HOME - 420, HOME - 60))); return { b: -.4 * q, c: -.5 * q, sx: -.05 * q, sy: -.05 * q }; }); V.at(120, () => { V.burst(me.x, me.y, 46, 'leaf', 420, { life: .9, fall: 160 }); for (let i = 14; i--;) { const a = rnd(0, 6.28), s = rnd(60, 210); F.puff('fog', me.x + Math.cos(a) * me.w * .3, me.y + Math.sin(a) * me.h * .4, Math.cos(a) * s, Math.sin(a) * s * .7, 8 * k, rnd(26, 48) * k, rnd(.7, 1.2), { a: .3 }); } });
  const lunge = (/** @type {number} */ t) => out(part(t, LEAP, CUT), 2.2) * (1 - both(part(t, CUT + 170, CUT + 480)));
  const pose = (/** @type {number} */ t) => { const open = Math.max(hold(t, ROAR, ROAR + 160, ROAR + 500, ROAR + 680), hold(t, LEAP - 60, CUT, CUT + 120, CUT + 420)), q = lunge(t), sh = hold(t, ROAR, ROAR + 160, ROAR + 500, ROAR + 680) * Math.sin(t / 10), back = both(part(t, LEAP - 240, LEAP)) * (1 - part(t, LEAP, LEAP + 60)), home = inn(part(t, HOME, END), 1.5); return { x: mix(x + dx * (L * q - 14 * back * k) + 3 * sh * k, me.x, home), y: mix(y + dy * (L * q - 14 * back * k) + (1 - open) * Math.sin(t / 250) * 2 * k, me.y, home), z: 1 + .09 * open + .1 * q, sx: mix(1, me.w / Z.W, home), sy: mix(1, me.h / Z.H, home), open, turn: d * .1 * q, eyes: Math.max(hump(t, 1220, 1620), hold(t, ROAR, ROAR + 100, CUT + 200, HOME)) * .9, a: 1 - part(home, .8, 1), fill: t > HOME ? 1 + home : undefined }; };
  const DONE = born(w, V, Z, { T: 160, dt: 1040, end: END, pose: (t) => { const o = pose(t); if (o.fill === undefined) o.fill = both(part(t, DONE0 - 120, DONE0 + 200)); return o; }, trail: [LEAP, CUT + 480] }); void DONE;
  V.roar(ROAR + 40, 560, 1.2, { x, y }); V.shout(ROAR + 40, 440, x, y + Z.H * .36); V.push(me, LEAP, 800, (_, u) => { const q = lunge(LEAP + u); return { x: dx * L * q, y: dy * L * q, r: d * 7 * q }; });
  gouge(w, V, p, CUT, CUT + 640, -d, Z.rgb); V.push(p, CUT, 640, (_, u) => { const z = weigh(u); return { x: dx * 22 * z * k, y: dy * 14 * z * k + 4 * z, r: d * 8 * z }; }); V.at(CUT, () => { V.burst(p.x, p.y, 28, 'leaf', 320); V.dust(p.x, p.t + p.h, p.w, 12); }); V.wave(CUT, p, 10, [p, me]);
  // знак вошёл в плитку: она вздрогнула, край горит, пока её держат
  V.push(me, END - 40, 420, (_, u) => ({ sx: .07 * weigh(u), sy: .1 * weigh(u), b: .5 * Math.exp(-u / 150) })); V.show(END - 120, ms, (_, t) => V.on(me, t, () => { lo.globalAlpha = both(part(t, END - 120, END + 20)); coat(lo, () => { lo.beginPath(); lo.roundRect(-me.w / 2 - 2, -me.h / 2 - 2, me.w + 4, me.h + 4, 11); }, [[9, `rgba(${Z.rgb}, .2)`], [5, `rgba(${Z.rgb}, .5)`], [1.8, '#fbfff4']]); }, false, lo));
  return V.play(ms, Z.rgb);
});
/** Когда тигр дорисован. */
const DONE0 = 160 + 180 + 1040;
