// ВАРВАР (заход 3, порция 5.4): класс, берсерк, тотемный воин, бушующий в бою, предок-хранитель. Буревестник, фанатик, зверь и великан:
// barbarian-wild.js. Вещи и существа: barbarian-draw.js, материалы: barbarian-mats.js, броски: barbarian-rolls.js, непреклонная ярость:
// barbarian-hurt.js. «Ярость» нарисована раньше, и эти умения играют поверх неё: своего огня у них нет.
//
// СЦЕНАРИИ (причина, носитель, контакт, материал, последствие, возврат)
//  безрассудная атака — плитка швыряет щит за край листа: защищаться не будет. Из-за спины выходит двуручная секира, замах до самых пят,
//    прыжок, удар: соседнюю вбивает, секира в ней застряла. Рывок, вырвала. А сама открыта: из-за края прилетела стрела и торчит в
//    плитке. Та встряхнулась, стрела отлетела.
//  бешенство — с двух сторон листа к плитке натянуты цепи: её держат. Рвётся влево, рвётся вправо, цепи звенят, и одно за другим
//    лопаются звенья; концы хлещут обратно за край. На третий рывок держать нечем, плитка вылетает вперёд и трясётся.
//  пугающее присутствие — на плитку облокотился берсерк, его кулаки легли на её край. Он подался к соседней и рявкнул: та отъехала. Ещё
//    раз: отъехала, сжалась и побледнела. Он хмыкнул и ушёл за плитку, а соседняя ещё дрожит.
//  рывок орла — у плитки по бокам со стуком раскладываются резные крашеные крылья. Два взмаха, и она идёт петлёй по листу. Кто рядом,
//    бьёт ей вслед и каждый раз хватает пустоту. Вернулась, крылья сложились.
//  хватка волка — из-за плитки выпрыгивает резной волк, ловит соседнюю за угол и мотает; та теряет опору и ложится плашмя. Волк ставит на
//    неё лапу, потом прыжком уходит домой, и она поднимается.
//  полное безрассудство — плитка трижды бьётся лбом о лист и хохочет: от каждого удара из неё наружу выходят кованые шипы. После третьего
//    она вся в броне; летевший в неё камень разбился о шипы.
//  рывок (налёт) — плитка сжалась в колесо, обросла шипами и катится через лист: за ней остаётся дорожка проколов, соседи подпрыгивают.
//    Ударилась о край, прикатилась назад, развернулась.
//  древние защитники — соседнюю, которую только что ударили, обступают трое светлых предков. Она кидается к третьей плитке, и каждый раз
//    упирается в их щиты; копья теснят её назад. Предки растаяли снизу вверх.

import { part, mix, inn, out, both, rnd, clamp, press, shove } from '../kit.js';
import { tug } from '../holds/world.js';
import { foe } from '../holds/first.js';
import { often, timed, times } from './circle1-draw.js';
import { above, around, beats, cards, dust, go, hump, next, on, twin } from './spells5a-kit.js';
import { shaft, smooth } from './ranger-draw.js';
import { at, berserker, carvedWing, carvedWolf, chain, fist, forebear, greataxe, hash, ink, pop, run, targe, TAU, thorn, WOOD } from './barbarian-draw.js';
import * as wild from './barbarian-wild.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('../ways.js').Way} Way */
/** @typedef {import('./spells5a-kit.js').Pose} Pose */
/** @typedef {[number, number]} P */

/** Соседи, кроме названных. @param {World} w @param {Tile[]} skip */
const rest = (w, ...skip) => cards(w).filter((n) => !skip.some((s) => s.el === n.el)).map((n) => n.el);

// ── КЛАСС ──

/** @type {Way} */
export const recklessAttack = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 125), T = twin(w, me), m = p.x >= me.x ? 1 : -1, THROW = 90, WIND = [170, 430], HIT = 560, PULL = 800, FREE = 900, HOME = 1130, ARROW = 1210, SHAKE = 1390, END = 1620, L = 92 * k, D = Math.hypot(p.x - me.x, p.y - me.y) || 1;
  // секира входит в ближний угол соседней: рукоять в руках у плитки, поэтому плитка встаёт на её длину
  const tx = p.x - m * p.w * .1, ty = p.t + p.h * .3, stand = /** @type {P} */ ([tx - m * L * .86 - me.x, ty - L * .5 - me.y]), side = m > 0 ? v.l + v.w + 60 : v.l - 60, from = m > 0 ? v.l - 40 : v.l + v.w + 40;
  /** @param {number} t @returns {Pose & {up: number}} */
  const pose = (t) => {
    const wind = both(part(t, WIND[0], WIND[1])), leap = part(t, WIND[1], HIT), back = both(part(t, FREE, HOME)), tugs = t > PULL - 170 && t < FREE ? Math.sin((t - PULL + 170) / 26) * 3 * k : 0, z = leap < 1 ? inn(leap, 1.4) : 1 - back;
    return { x: -m * 12 * k * wind * (1 - part(t, WIND[1], HIT - 40)) + stand[0] * z - m * 8 * k * hump(t, PULL, FREE) + tugs, y: 5 * k * wind * (1 - leap) + stand[1] * z - Math.sin(leap * Math.PI) * 26 * k - Math.sin(back * Math.PI) * 20 * k, r: -m * 11 * wind * (1 - leap) + m * 13 * (leap >= 1 ? 1 - back : leap) - m * 7 * hump(t, PULL, FREE) + (t > ARROW ? m * 9 * Math.exp(-(t - ARROW) / 120) * Math.cos((t - ARROW) / 34) : 0) + (t > SHAKE ? Math.sin((t - SHAKE) / 15) * 5 * (1 - part(t, SHAKE, SHAKE + 170)) : 0), up: Math.sin(leap * Math.PI) };
  };
  let arrow = /** @type {{x: number, y: number, a: number, t: number} | null} */ (null);
  const ax = -m * me.w * .3, ay = -me.h * .1, far = 210 * k, aa = Math.atan2(1, -m * -2.1);
  const tick = beats([THROW, HIT, FREE, ARROW, SHAKE + 60], (i) => {
    if (!i) for (let j = 8; j--;) F.dot('s', me.x + m * me.w * .4, me.y, m * rnd(60, 260), rnd(-120, 60), { ramp: [[.5, '#e2b75c'], [1, '#7a5330']], r: rnd(1, 2.4) * k, life: .4, fall: 900 });
    if (i === 1) { shove(S, p, { push: 14, far: 200, list: rest(w, p) }); dust(w, p.x, p.t + p.h, p.w * .55, 16); for (let j = 26; j--;) { const a = rnd(-Math.PI, 0), b = rnd(90, 420); F.spark(tx, ty, Math.cos(a) * b, Math.sin(a) * b, 'steel', { life: rnd(.2, .5) }); } for (let j = 8; j--;) F.shard(tx, ty, rnd(-240, 240), rnd(-320, -60), rnd(2, 5) * k, ['#e8d8bc', '#8a7a66', '#ffffff']); }
    if (i === 2) for (let j = 9; j--;) F.shard(tx, ty, -m * rnd(30, 230), rnd(-260, -40), rnd(2, 4.5) * k, ['#e8d8bc', '#8a7a66', '#ffffff']);
    if (i === 3) { for (let j = 12; j--;) F.spark(me.x + ax, me.y + ay, m * rnd(-60, 160), rnd(-160, 60), 'blood', { life: rnd(.2, .45) }); shove(S, me, { push: 4, far: 120, list: rest(w) }); }
    if (i === 4) arrow = { x: me.x + ax, y: me.y + ay, a: aa, t: SHAKE + 60 };
  });
  return { ms: END - 40, begin() { T.take(); if (p.el !== me.el) go(w, p, HIT - 8, HOME + 200, (t) => { const q = part(t, HIT - 8, HIT + 40), lift = hump(t, PULL + 20, FREE + 120), off = 1 - both(part(t, PULL + 40, HOME + 160)); return { x: m * 9 * k * q * off, y: 11 * k * q * off - 9 * k * lift, r: m * (8 * q * off - 5 * lift), sx: 1 + .03 * q * off, sy: 1 - .09 * q * off }; }, 60); }, step(t) {
    tick(t); const q = pose(t), W = [me.x + (q.x || 0), me.y + (q.y || 0)];
    // щит улетает за край, вертясь: больше не нужен
    const s = part(t, THROW, THROW + 520), R = Math.min(30 * k, me.h * .46); if (s < 1) at(g, mix(me.x + m * me.w * .32, side, inn(s, 1.2)), me.y - Math.sin(s * 2.4) * 70 * k + 10, m * s * 11, mix(1, .5 + .5 * Math.abs(Math.cos(s * 14)), Math.min(1, s * 6)), 1, () => targe(g, R * mix(.2, 1, pop(part(t, 0, THROW)))));
    // секира: выходит из-за спины, замах, удар сверху, застряла, вырвали, ушла за спину
    const show = pop(part(t, WIND[0], WIND[0] + 130)) * (1 - inn(part(t, HOME - 60, HOME + 90))), swing = part(t, WIND[1] + 20, HIT), a0 = -Math.PI / 2 - m * mix(.1, 1.75, both(part(t, WIND[0], WIND[1]))), a1 = -Math.PI / 2 + m * 2.12, held = t < FREE ? mix(a0, a1, inn(swing, 2)) : mix(a1, -Math.PI / 2 - m * .4, both(part(t, FREE, HOME))), wob = t > HIT ? Math.sin((t - HIT) / 19) * .09 * Math.exp(-(t - HIT) / 110) + (t > PULL - 170 && t < FREE ? Math.sin((t - PULL + 170) / 26) * .07 : 0) : 0;
    const axe = () => { if (show > .02) at(g, W[0] + m * me.w * .1, W[1] - me.h * .1, held + wob, show, show, () => greataxe(g, L, 25 * k)); };
    if (q.up > 0) w.gaps(w.lo, () => { w.lo.fillStyle = 'rgba(8, 5, 12, .28)'; w.lo.beginPath(); w.lo.roundRect(me.l + (q.x || 0) + 10, me.t + (q.y || 0) + 16 + 26 * k * q.up, me.w, me.h, 12); w.lo.fill(); });
    if (t < WIND[1]) axe(); if (T.away) T.draw(g, q); if (t >= WIND[1]) axe();
    if (swing > 0 && swing < 1) for (let i = times(3); i--;) { const b = held - m * rnd(0, .5); F.dot('s', W[0] + Math.cos(b) * L, W[1] + Math.sin(b) * L, 0, 0, { ramp: [[.5, '#ffffff'], [1, '#9fb0c8']], r: rnd(.7, 1.8), life: .16, fall: 0 }); }
    // стрела: сама открылась
    const f = part(t, ARROW - 170, ARROW); if (f > 0 && t < SHAKE + 60) { const b = Math.atan2(me.y + ay - v.t + 40, me.x + ax - from), d = (1 - inn(f, 1.1)) * Math.max(far, Math.hypot(me.x + ax - from, me.y)); on(g, me, t > ARROW ? q : {}, () => at(g, ax - Math.cos(b) * d + Math.cos(b) * 8, ay - Math.sin(b) * d + Math.sin(b) * 8, b + (t > ARROW ? Math.sin((t - ARROW) / 13) * .08 * Math.exp(-(t - ARROW) / 90) : 0), 1, 1, () => shaft(g, 50 * k, 3.4 * k))); if (arrow) arrow.a = b; }
    if (arrow) { const z = (t - arrow.t) / 1000, a = 1 - part(t, END - 130, END); if (a > 0) { g.save(); g.globalAlpha = a; at(g, arrow.x - m * 130 * z * k, arrow.y - 210 * z * k + 900 * z * z * k, m * -z * 13, 1, 1, () => shaft(g, 50 * k, 3.4 * k)); g.restore(); } }
    if (t >= END - 60) T.put(.3);
  } };
});

// ── БЕРСЕРК ──

/** @type {Way} */
export const frenzy = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, T = twin(w, me), TAUT = 170, SNAP = [380, 610, 860], END = 1330, r = 6.4 * k, L = v.l - 30, R = v.l + v.w + 30, top = v.t - 30;
  // три цепи: слева, справа, сверху; каждая уходит за край листа. b — на каком рывке лопнет, y — за что держит
  const all = [{ to: /** @type {P} */ ([L, clamp(me.y + me.h * .9, v.t + 40, v.t + v.h - 20)]), at: /** @type {P} */ ([-me.w * .5, me.h * .16]), b: 1, s: -1 }, { to: /** @type {P} */ ([R, clamp(me.y - me.h * 1.1, v.t + 20, v.t + v.h - 40)]), at: /** @type {P} */ ([me.w * .5, -me.h * .14]), b: 0, s: 1 }, { to: /** @type {P} */ ([clamp(me.x + (me.x > v.x ? -1 : 1) * v.w * .3, L, R), Math.max(top, me.t - 330 * k)]), at: /** @type {P} */ ([0, -me.h * .5]), b: 2, s: 0 }];
  /** Рывок n: разгон, цепь поймала, отбросило. @param {number} t @returns {Pose} */
  const pose = (t) => {
    const a = part(t, SNAP[0] - 170, SNAP[0]), b = part(t, SNAP[1] - 170, SNAP[1]), c = part(t, SNAP[2] - 200, SNAP[2]), pull = (/** @type {number} */ q, /** @type {number} */ T0) => inn(q, 1.8) * Math.exp(-Math.max(0, t - T0) / 70), wild = part(t, SNAP[2], SNAP[2] + 60) * (1 - part(t, SNAP[2] + 60, END)), z = wild * wild;
    return { x: -20 * k * pull(a, SNAP[0]) + 24 * k * pull(b, SNAP[1]) + Math.sin(t / 13) * 7 * k * z, y: 26 * k * pull(c, SNAP[2]) + Math.cos(t / 17) * 5 * k * z, r: -5 * pull(a, SNAP[0]) + 6 * pull(b, SNAP[1]) + Math.sin(t / 19) * 6 * z + (t > TAUT ? Math.sin(t / 11) * .7 * (1 - part(t, SNAP[2], SNAP[2] + 40)) : 0), sx: 1 + .07 * pull(c, SNAP[2]) + .06 * z, sy: 1 - .08 * pull(a, SNAP[0]) + .06 * z };
  };
  const tick = beats([TAUT, ...SNAP], (i) => {
    if (!i) { tug(S, me.el, 0, 0, 1); for (const c of all) for (let j = 4; j--;) F.spark(me.x + c.at[0], me.y + c.at[1], rnd(-90, 90), rnd(-120, 40), 'steel', { life: .25 }); return; }
    const c = /** @type {(typeof all)[0]} */ (all.find((x) => x.b === i - 1)), q = pose(SNAP[i - 1]), x = me.x + (q.x || 0) + c.at[0], y = me.y + (q.y || 0) + c.at[1], a = Math.atan2(c.to[1] - y, c.to[0] - x);
    for (let j = 18; j--;) { const b = a + rnd(-1.4, 1.4), u = rnd(80, 420); F.spark(x + Math.cos(a) * 22 * k, y + Math.sin(a) * 22 * k, Math.cos(b) * u, Math.sin(b) * u, 'steel', { life: rnd(.18, .5) }); }
    for (let j = 3; j--;) F.shard(x + Math.cos(a) * 20 * k, y + Math.sin(a) * 20 * k, Math.cos(a + rnd(-1, 1)) * rnd(80, 280), rnd(-300, -80), rnd(3, 5) * k, ['#e8edf4', '#8d97a8', '#ffffff']);
    shove(S, me, { push: [6, 9, 17][i - 1], far: 210, list: rest(w) }); if (i === 3) dust(w, me.x, me.t + me.h, me.w * .55, 18);
  });
  return { ms: END - 40, begin() { T.take(); }, step(t) {
    tick(t); const q = pose(t), co = Math.cos((q.r || 0) * Math.PI / 180), si = Math.sin((q.r || 0) * Math.PI / 180);
    if (t >= END - 30) T.put(.2); if (T.away) T.draw(g, q);
    for (const c of all) {
      const gone = t - SNAP[c.b], come = out(part(t, 0, TAUT - 20), 1.8), x = me.x + (q.x || 0) + c.at[0] * co - c.at[1] * si, y = me.y + (q.y || 0) + c.at[0] * si + c.at[1] * co, D = Math.hypot(c.to[0] - x, c.to[1] - y), a = Math.atan2(c.to[1] - y, c.to[0] - x), nx = -Math.sin(a), ny = Math.cos(a);
      if (gone < 0) { // натянута: провисает, пока плитка не рванула; на рывке звенит
        const pull = part(t, SNAP[c.b] - 150, SNAP[c.b]), sag = 26 * k * (1 - part(t, TAUT - 60, TAUT)) + 9 * k * (1 - pull), ring = Math.sin(t / 9) * 2.4 * k * pull; g.save(); g.lineWidth = 1; chain(g, run(18, (u) => { const z = Math.sin(u * Math.PI) * (sag + ring); return [mix(c.to[0], x, u) - nx * z * (nx < 0 ? 1 : -1) * 0 + z * nx * .3, mix(c.to[1], y, u) + z]; }, 0, come), r); g.restore();
        // обхват: по плитке цепь лежит дальше, иначе она приклеена к краю
        if (t > TAUT) on(g, me, q, () => { g.beginPath(); g.roundRect(-me.w / 2 - 2, -me.h / 2 - 2, me.w + 4, me.h + 4, 10); g.save(); g.clip(); chain(g, c.s ? run(8, (u) => [c.at[0] - c.s * me.w * .34 * u, c.at[1] + (c.s < 0 ? -1 : 1) * me.h * .9 * u]) : run(8, (u) => [me.w * .12 * u, -me.h * .5 + me.h * u]), r); g.restore(); });
      } else if (gone < 330) { // лопнула: дальний конец хлещет за край, ближний слетает
        const u = gone / 330, e = inn(u, 1.3); chain(g, run(18, (z) => { const s = mix(e, 1, z), wave = Math.sin(z * 9 - gone / 22) * 26 * k * (1 - z) * (1 - u * .4); return [mix(x, c.to[0], s) + nx * wave, mix(y, c.to[1], s) + ny * wave]; }), r);
        g.save(); g.globalAlpha = 1 - inn(u, 2); chain(g, run(5, (z) => [x + Math.cos(a) * z * 24 * k - Math.cos(a) * 40 * u * k, y + Math.sin(a) * z * 24 * k + 110 * u * u * k - 40 * u * k + z * 20 * u * k]), r); g.restore(); void D;
      }
    }
    if (t > SNAP[2] && t < END - 120 && often(.5)) F.puff('fog', me.x + (q.x || 0) + rnd(-.4, .4) * me.w, me.t + (q.y || 0), rnd(-40, 40), rnd(-90, -30), 5 * k, rnd(12, 20) * k, rnd(.3, .5), { a: .45 });
  } };
});

/** @type {Way} */
export const intimidate = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 130), T = twin(w, me), H = clamp(me.w * .62, 74 * k, 118 * k), m = p.x >= me.x ? 1 : -1, UP = [40, 330], ROAR = [470, 800], OFF = [1200, 1430], END = 1560, low = Math.max(0, v.t + H * 1.36 - me.t);
  const cry = (/** @type {number} */ t) => ROAR.reduce((a, b, i) => a + part(t, b - 50, b + 40) * (1 - part(t, b + 170 + i * 90, b + 260 + i * 100)), 0), rise = (/** @type {number} */ t) => pop(part(t, UP[0], UP[1])) * (1 - inn(part(t, OFF[0], OFF[1]), 1.5)), lean = (/** @type {number} */ t) => ROAR.reduce((a, b, i) => a - .1 * hump(t, b - 170, b - 20) + (.2 + .1 * i) * out(part(t, b - 40, b + 60)) * (1 - both(part(t, b + 190 + i * 90, b + 330 + i * 90))), 0);
  /** @param {number} t @returns {Pose} */
  const pose = (t) => ({ y: low * both(part(t, 0, UP[1] - 60)) * (1 - both(part(t, OFF[0] + 60, END - 30))) + 5 * k * part(t, UP[1] - 60, UP[1]) * (1 - part(t, OFF[0], OFF[1])) + 3 * hump(t, OFF[1] - 40, END), r: m * 3.4 * cry(t), sy: 1 - .03 * cry(t) });
  const X = (p.x - me.x), Y = (p.y - me.y), D = Math.hypot(X, Y) || 1;
  const tick = beats([UP[1] - 90, ...ROAR], (i) => {
    if (!i) { dust(w, me.x, me.t + low, me.w * .4, 6); return; }
    shove(S, { x: me.x, y: me.t + low }, { push: 5 + i * 3, far: 200, list: rest(w, p) });
    // слюна и воздух из глотки летят на соседнюю
    const a = Math.atan2(p.y - me.t - low + H * .6, p.x - me.x - m * H * .2), mx = me.x + m * H * .2 + Math.cos(a) * H * .24, my = me.t + low - H * .56 + Math.sin(a) * H * .16; for (let j = 16; j--;) { const b = a + rnd(-.34, .34), u = rnd(160, 460); F.dot('s', mx, my, Math.cos(b) * u, Math.sin(b) * u, { ramp: [[.5, '#ffffff'], [1, '#c9d6e2']], r: rnd(.8, 2), life: rnd(.25, .5), fall: 260 }); } for (let j = 7; j--;) { const b = a + rnd(-.3, .3), u = rnd(120, 320); F.puff('fog', mx, my, Math.cos(b) * u, Math.sin(b) * u, 6 * k, rnd(18, 30) * k, rnd(.3, .5), { a: .5 }); }
  });
  return { ms: END - 40, begin() { T.take(); if (p.el !== me.el) go(w, p, ROAR[0], END, (t) => { const a = out(part(t, ROAR[0], ROAR[0] + 150)) * 11 + out(part(t, ROAR[1], ROAR[1] + 170)) * 12, b = 1 - both(part(t, END - 230, END)), s = part(t, ROAR[1], ROAR[1] + 120) * b, sh = Math.sin(t / 12) * (part(t, ROAR[0] + 150, ROAR[0] + 200) * 1.4 + 1.4 * s) * b; return { x: X / D * a * k * b + sh, y: Y / D * a * k * b, r: -m * -(3 * out(part(t, ROAR[0], ROAR[0] + 120)) + 4 * s) * b + sh * .6, sx: 1 - .08 * s, sy: 1 - .12 * s }; }, 90); S.move(p.el, [{ filter: 'none' }, { filter: 'none', offset: .3 }, { filter: 'saturate(.25) brightness(1.18)', offset: .45 }, { filter: 'saturate(.25) brightness(1.18)', offset: .8 }, { filter: 'none' }], { delay: ROAR[0], duration: END - ROAR[0] }); }, step(t) {
    tick(t); const q = pose(t), z = rise(t), y0 = me.t + (q.y || 0) + 3; if (t >= END - 30) T.put(.3);
    if (z > .01) { g.save(); g.beginPath(); g.rect(v.l, v.t - 60, v.w, y0 - v.t + 60); g.clip(); at(g, me.x + m * H * .5 * lean(t), y0 + H * 1.4 * (1 - z), lean(t) * m * .7, 1, 1, () => berserker(g, H, Math.min(1, cry(t)), m * lean(t), m * .9 * part(t, UP[1] - 60, UP[1] + 60), t)); g.restore(); }
    if (T.away) T.draw(g, q);
    if (z > .5) for (const s of [-1, 1]) at(g, me.x + s * H * .62, y0 + 1 + 14 * k * (1 - pop(part(t, UP[1] - 150, UP[1] - 60))) + 16 * k * part(t, OFF[0] - 40, OFF[0] + 60), 0, 1, 1, () => { const al = part(t, UP[1] - 150, UP[1] - 100) * (1 - part(t, OFF[0] - 20, OFF[0] + 60)); g.globalAlpha *= al; fist(g, 14 * k, s); });
  } };
});

// ── ТОТЕМНЫЙ ВОИН ──

/** Щепка и краска: чем сыплются резные звери. @type {import('../kit.js').Ramp} */
const CHIP = [[.35, '#f3e4c4'], [.7, '#c98a4e'], [1, '#6b3b1e']];

/** @type {Way} */
export const eagleDash = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, T = twin(w, me), OPEN = [60, 260], GO = 480, BACK = 1330, FOLD = [1330, 1530], END = 1600, s = me.x > v.x ? -1 : 1, span = clamp(me.h * 1.15, 58 * k, 84 * k);
  // петля: через поле и назад, внутри видимого
  const fitX = (/** @type {number} */ x) => clamp(x, v.l + me.w * .42 + 12, v.l + v.w - me.w * .42 - 12), fitY = (/** @type {number} */ y) => clamp(y, v.t + me.h * .6 + 20 * k, v.t + v.h - me.h * .6 - 20 * k), rx = v.w * .6, ry = Math.min(v.h * .26, 210 * k), dy = me.y > v.y ? -1 : 1;
  const way = smooth([[me.x, me.y], [fitX(me.x + s * rx * .3), fitY(me.y - 30 * k)], [fitX(me.x + s * rx), fitY(me.y + dy * ry * .35)], [fitX(me.x + s * rx * .9), fitY(me.y + dy * ry)], [fitX(me.x + s * rx * .1), fitY(me.y + dy * ry * 1.1)], [fitX(me.x - s * rx * .25), fitY(me.y + dy * ry * .55)], [me.x, me.y]], 12);
  const pos = (/** @type {number} */ q) => { const u = clamp(q) * (way.length - 1), i = Math.min(way.length - 2, Math.floor(u)); return /** @type {P} */ ([mix(way[i][0], way[i + 1][0], u - i), mix(way[i][1], way[i + 1][1], u - i)]); }, q0 = (/** @type {number} */ t) => mix(part(t, GO, BACK), both(part(t, GO, BACK)), .75);
  const flap = (/** @type {number} */ t) => (t < GO ? Math.sin(part(t, OPEN[1], GO) * TAU * 1.5) : Math.sin((t - GO) / 62) * .7 * (1 - part(t, BACK - 180, BACK))), up = (/** @type {number} */ t) => both(part(t, OPEN[1], GO)) * (1 - inn(part(t, BACK - 70, FOLD[0] + 90), 1.4));
  /** @param {number} t @returns {Pose} */
  const pose = (t) => { const q = q0(t), [x, y] = pos(q), [u] = pos(q + .03), h = up(t), bank = clamp((u - x) * .9, -20, 20); return { x: x - me.x, y: y - me.y - 15 * k * h - 5 * k * flap(t) * h + 6 * k * hump(t, 0, OPEN[0] + 60), r: bank * h, sx: (1 - .16 * h) * (1 + .03 * hump(t, 0, 160)), sy: (1 - .16 * h) * (1 - .08 * hump(t, 0, 160)) }; };
  // кто мимо: бьёт вслед и промахивается
  const near = cards(w).map((p) => { let best = 1e9, T0 = 0; for (let i = 0; i <= 40; i++) { const t = mix(GO, BACK, i / 40), [x, y] = pos(q0(t)), d = Math.hypot((x - p.x) / 1.3, y - p.y); if (d < best) { best = d; T0 = t; } } return { p, best, T0 }; }).filter((o) => o.best < 96 * k && o.T0 > GO + 90 && o.T0 < BACK - 60).sort((a, b) => a.best - b.best).slice(0, Math.round(6 * Math.min(2, w.f)));
  const tick = beats([OPEN[0] + 60, OPEN[0] + 110, OPEN[0] + 160, GO - 60, FOLD[0] + 90], (i) => { if (i < 3) for (const m of [-1, 1]) for (let j = 4; j--;) F.dot('s', me.x + m * me.w * .5, me.y, m * rnd(40, 220), rnd(-140, 60), { ramp: CHIP, r: rnd(.8, 2.2) * k, life: .4, fall: 700 }); else if (i === 3) { shove(S, me, { push: 9, far: 170, list: rest(w) }); dust(w, me.x, me.t + me.h, me.w * .6, 18); } else { shove(S, me, { push: 7, far: 150, list: rest(w) }); dust(w, me.x, me.t + me.h, me.w * .55, 14); } });
  return { ms: END - 40, begin() { T.take(); for (const o of near) { const [x, y] = pos(q0(o.T0 + 70)), a = Math.atan2(y - o.p.y, x - o.p.x); go(w, o.p, o.T0 - 60, o.T0 + 330, (t) => { const q = part(t, o.T0 - 60, o.T0 + 330), z = q < .22 ? -.25 * Math.sin(q / .22 * Math.PI) : Math.sin(part(q, .22, 1) * Math.PI) ** .6 * (1 - part(q, .6, 1) * .5); return { x: Math.cos(a) * 17 * k * z, y: Math.sin(a) * 12 * k * z, r: Math.cos(a) * 8 * z }; }, 30); } }, step(t) {
    tick(t); const q = pose(t), h = up(t), open = [0, 1].map((i) => pop(part(t, OPEN[0] + i * 40, OPEN[1] + i * 40)) * (1 - both(part(t, FOLD[0] + i * 40, FOLD[1])))); if (t >= END - 30) T.put(.3);
    if (h > .02) w.gaps(lo, () => { lo.fillStyle = `rgba(8, 5, 12, ${.3 * h})`; lo.beginPath(); lo.ellipse(me.x + (q.x || 0) + 10 * h, me.y + (q.y || 0) + 40 * k * h, me.w * .62, me.h * .4, 0, 0, TAU); lo.fill(); });
    // ветер за крыльями
    if (t > GO && t < BACK) for (let i = times(2.4); i--;) { const m = i % 2 ? 1 : -1, [x, y] = pos(q0(t)), [x1, y1] = pos(q0(t - 30)); F.dot('s', x + m * (me.w * .42 + rnd(0, span * .6)), y + rnd(-14, 14) * k, (x1 - x) * 5, (y1 - y) * 5, { ramp: [[.5, '#f4fbff'], [1, '#a8c4d6']], r: rnd(.7, 1.5), life: rnd(.2, .4), fall: 0, len: .05 }); }
    if (T.away) { on(g, me, q, () => { for (const [i, m] of [-1, 1].entries()) if (open[i] > .02) { g.save(); g.translate(m * me.w * .44, -me.h * .1); g.scale(m * Math.min(1, open[i] * 1.6), Math.min(1, open[i] * 1.6)); carvedWing(g, span, open[i], flap(t) * h); g.restore(); } }); T.draw(g, q); }
    if (t > GO && t < BACK && often(.14)) F.dot('s', me.x + (q.x || 0) + rnd(-.8, .8) * me.w, me.y + (q.y || 0), rnd(-30, 30), rnd(-20, 40), { ramp: CHIP, r: rnd(1, 2) * k, life: .6, fall: 240 });
  } };
});

/** @type {Way} */
export const wolfTakedown = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, p = foe(w, 130), s = clamp(p.h * 1.05, 56 * k, 80 * k), roomL = p.l - v.l, roomR = v.l + v.w - p.l - p.w, m = Math.max(roomL, roomR) < s ? (p.x >= me.x ? 1 : -1) : (p.x >= me.x ? roomL >= s : roomR < s) ? 1 : -1, OUT = 60, BITE = 390, SHAKE = 760, FLAT = 900, PAW = 1010, LEAVE = 1290, END = 1620;
  // волк стоит сбоку от соседней и держит её нижний ближний угол; если сбоку тесно, заходит на неё снизу
  const bx = clamp(p.x - m * (p.w * .5 + s * .42), v.l + s * .9, v.l + v.w - s * .9), by = clamp(p.t + p.h + s * .16, v.t + s * 1.5, v.t + v.h - 4), home = /** @type {P} */ ([me.x, me.t + me.h * .7]), mouth = /** @type {P} */ ([bx + m * s * 1.2, by - s * .62]);
  void mouth; const tick = beats([OUT, BITE, FLAT, PAW, LEAVE + 250], (i) => {
    if (!i) { for (let j = 14; j--;) F.dot('s', me.x + rnd(-.3, .3) * me.w, me.t + 6, rnd(-120, 120), rnd(-240, -40), { ramp: CHIP, r: rnd(1, 2.6) * k, life: rnd(.3, .6), fall: 800 }); tug(S, me.el, -m * 4, 7, 260); }
    if (i === 1) { for (let j = 12; j--;) F.dot('s', p.x - m * p.w * .45, p.t + p.h * .8, rnd(-160, 160), rnd(-190, 30), { ramp: CHIP, r: rnd(1, 2.4) * k, life: .4, fall: 800 }); }
    if (i === 2) { shove(S, p, { push: 13, far: 190, list: rest(w, p) }); dust(w, p.x, p.t + p.h, p.w * .6, 20); }
    if (i === 3) { dust(w, p.x - m * p.w * .2, p.t + p.h * .8, p.w * .2, 5); }
    if (i === 4) { press(S, me.el, .5); }
  });
  return { ms: END - 40, begin() {
    if (p.el !== me.el) S.move(p.el, [...Array.from({ length: 80 }, (_, i) => { const t = mix(BITE, END, i / 80), sh = t < SHAKE ? Math.sin((t - BITE) / 34) * (1 - .3 * part(t, BITE, SHAKE)) : 0, yank = part(t, SHAKE, FLAT), f = inn(yank, 1.6) * (1 - pop(part(t, LEAVE + 60, END - 30))), pr = hump(t, PAW, PAW + 130) + (t > PAW + 100 && t < LEAVE ? .5 : 0); return { transform: `perspective(420px) translate(${(sh * 9 * k - m * 16 * k * hump(t, SHAKE - 20, FLAT + 60) - m * 8 * k * f).toFixed(1)}px, ${(p.h * .2 * f + 3 * pr * f).toFixed(1)}px) rotate(${(sh * 5 + m * 4 * f).toFixed(2)}deg) rotateX(${(62 * f).toFixed(1)}deg)` }; }), { transform: 'none' }], { delay: BITE, duration: END - BITE, easing: 'linear' });
  }, step(t) {
    tick(t); const c = part(t, OUT, BITE), b = part(t, LEAVE, LEAVE + 260); if (c <= 0 || b >= 1) return;
    const x = mix(mix(home[0], bx, c), home[0], b), y = mix(mix(home[1], by, c), home[1], b) - Math.sin(c * Math.PI) * 62 * k - Math.sin(b * Math.PI) * 54 * k, f = b > 0 ? -m : m, z = Math.min(1, .35 + c * 1.6) * (1 - .55 * inn(b, 2)), sh = t > BITE && t < SHAKE ? Math.sin((t - BITE) / 34) : 0, fly = (c < 1 ? Math.sin(c * Math.PI) : 0) + Math.sin(b * Math.PI), al = Math.min(1, c * 5) * (1 - part(b, .82, 1));
    // тень прыжка в щелях
    if (fly > .05) w.gaps(lo, () => { lo.fillStyle = `rgba(8, 5, 12, ${.3 * fly})`; lo.beginPath(); lo.ellipse(x, y + 50 * k * fly, s * .8, s * .16, 0, 0, TAU); lo.fill(); });
    const jaw = c < 1 ? hump(c, .1, 1.3) : t < FLAT ? .28 : .3 + .22 * Math.abs(Math.sin(t / 90)), stand = part(t, FLAT, PAW), drag = part(t, SHAKE, FLAT) * (1 - part(t, FLAT, PAW));
    g.save(); g.globalAlpha = al; at(g, x + sh * 7 * k * m - m * 10 * k * drag, y, (fly && c < 1 ? mix(-.5, .3, c) * f : 0) + sh * .05, f * z, z, () => carvedWolf(g, s, { run: fly ? .9 : sh * .6 + 1.2 * stand, gait: fly ? 1 : .12 + .5 * stand * (b > 0 ? 0 : 1), jaw, head: c < 1 ? .15 : mix(-.75, .1, stand) + sh * .16 - .3 * drag, lean: drag * -.16 })); g.restore();
    if (c < 1 && often(.4)) F.dot('s', x - f * s * .5, y - s * .5, -f * rnd(20, 90), rnd(-30, 50), { ramp: CHIP, r: rnd(.8, 1.8) * k, life: .4, fall: 400 });
    if (b > .75 && often(.9)) F.dot('s', x + rnd(-.4, .4) * s, y - rnd(.2, .8) * s, rnd(-90, 90), rnd(-120, 40), { ramp: CHIP, r: rnd(1, 2.4) * k, life: .45, fall: 700 });
  } };
});
void WOOD;

// ── БУШУЮЩИЙ В БОЮ ──

const STEEL = ['#ffffff', '#a4afc0', '#454d5c'];

/** @type {Way} */
export const recklessAbandon = timed((w) => {
  const { S, F, hi: g, me, k } = w, T = twin(w, me), BUTT = [190, 430, 690], ROCK = 1010, SINK = 1230, END = 1430, N = Math.max(18, Math.round((me.w + me.h) / (8.4 * k))), [x0, y0] = above(w, me.x + me.w * .2, me.t);
  const horns = Array.from({ length: N }, (_, i) => { const [x, y, nx, ny] = around(me, (i + .5) / N, -2); return { x: x - me.x, y: y - me.y, a: Math.atan2(ny + (hash(i) - .5) * .5, nx + (hash(i + 7) - .5) * .5), T: BUTT[i % 3], L: mix(13, 22, hash(i + 3)) * k * (i % 3 === 2 ? 1.25 : 1) }; });
  /** @param {number} t @returns {Pose} */
  const pose = (t) => { let y = 0, r = 0, s = 0; BUTT.forEach((b, i) => { const m = i % 2 ? 1 : -1; y += -(13 + 4 * i) * k * hump(t, b - 150, b - 10) + (9 + 2 * i) * k * hump(t, b - 14, b + 110); r += m * (6 * hump(t, b - 150, b) - 4 * hump(t, b - 10, b + 120)); s += hump(t, b - 14, b + 100); }); const ha = t > BUTT[2] + 120 && t < ROCK - 30 ? Math.sin((t - BUTT[2]) / 24) : 0, h = hump(t, ROCK, ROCK + 120); return { x: -4 * h * k, y: y + ha * 2.6 * k, r: r + ha * 1.6 - 3 * h, sx: 1 + .05 * s, sy: 1 - .13 * s }; };
  const tick = beats([...BUTT, ROCK], (i) => {
    if (i < 3) { shove(S, { x: me.x, y: me.t + me.h }, { push: 6 + i * 3, far: 170, list: rest(w) }); dust(w, me.x, me.t + me.h, me.w * .5, 7 + i * 4); for (const h of horns) if (h.T === BUTT[i]) F.spark(me.x + h.x, me.y + h.y, Math.cos(h.a) * rnd(50, 190), Math.sin(h.a) * rnd(50, 190), 'steel', { life: rnd(.18, .4) }); return; }
    const X = me.x + me.w * .2, Y = me.t - 14 * k; for (let j = 20; j--;) F.shard(X + rnd(-9, 9), Y, rnd(-280, 280), rnd(-320, 30), rnd(2.4, 7) * k, ['#b9ad9b', '#6d6357', '#e8dfd0'], { life: rnd(.4, .8) }); for (let j = 10; j--;) F.spark(X, Y, rnd(-220, 220), rnd(-260, -20), 'steel', { life: .3 }); for (let j = 6; j--;) F.puff('dust', X, Y, rnd(-90, 90), rnd(-80, 0), 6 * k, rnd(16, 26) * k, rnd(.3, .5), { a: .7 });
  });
  return { ms: END - 40, begin() { T.take(); }, step(t) {
    tick(t); const q = pose(t), sink = both(part(t, SINK, END - 30)); if (t >= END - 30) T.put(.2); if (!T.away) return;
    on(g, me, q, () => { for (const h of horns) { const z = pop(part(t, h.T, h.T + 130)) * (1 - sink); if (z > .02) at(g, h.x, h.y, h.a, 1, 1, () => thorn(g, h.L * z, 4.6 * k * Math.min(1, z * 1.4), STEEL)); } });
    T.draw(g, q);
    // кованая кайма с заклёпками держится, пока шипы наружу
    const band = part(t, BUTT[0], BUTT[2] + 60) * (1 - sink); if (band > .02) on(g, me, q, () => { g.globalAlpha *= band; for (const [lw, c] of /** @type {[number, string][]} */ ([[6.4 * k, '#262b35'], [4.2 * k, '#8d97a8'], [1.2 * k, '#eef3f9']])) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.roundRect(-me.w / 2 + 1, -me.h / 2 + 1, me.w - 2, me.h - 2, 10); g.stroke(); } for (let i = 0; i < 12; i++) { const [x, y] = around(me, i / 12 + .03, -1); g.beginPath(); g.arc(x - me.x, y - me.y, 2.2 * k, 0, TAU); ink(g, '#dba544', .9); } });
    const f = part(t, ROCK - 330, ROCK); if (f > 0 && f < 1) { const u = inn(f, 1.5), R = 15 * k, x = mix(x0, me.x + me.w * .2, u), y = mix(y0, me.t - 14 * k, u); at(g, x, y, t / 90, 1, 1, () => { g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = R * mix(.78, 1.12, hash(i + 2)); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); ink(g, '#9a8f80', 1.8); g.beginPath(); g.ellipse(-R * .25, -R * .3, R * .42, R * .25, .4, 0, TAU); g.fillStyle = '#d2c8b8'; g.fill(); }); }
  } };
});

/** @type {Way} */
export const battleCharge = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, T = twin(w, me), R = clamp(me.h * .5, 24 * k, 38 * k), s = me.x > v.x ? -1 : 1, CURL = [40, 230], WALL = 640, TURN = 720, HOME = 1230, OPEN = [1230, 1390], END = 1450, far = (s > 0 ? v.l + v.w - R - 6 : v.l + R + 6) - me.x, y1 = clamp(me.y + (me.y > v.y ? -1 : 1) * Math.min(150 * k, v.h * .2), v.t + R + 20, v.t + v.h - R - 20) - me.y;
  /** Середина колеса. @param {number} t @returns {P} */
  const pos = (t) => { if (t < CURL[1]) return [0, 0]; if (t < WALL) { const q = inn(part(t, CURL[1], WALL), 1.5); return [far * q, y1 * Math.sin(q * Math.PI / 2) ** 2 * .5]; } const hop = t < TURN ? hump(t, WALL, TURN + 40) : 0; if (t < TURN) return [far - s * 12 * k * hop, y1 * mix(.5, .6, part(t, WALL, TURN)) - 10 * k * hop]; const q = both(part(t, TURN, HOME)); return [mix(far, 0, q), y1 * mix(.6, 0, q) + y1 * .55 * Math.sin(q * Math.PI)]; };
  // пройденный путь крутит колесо
  /** @type {{t: number, x: number, y: number, a: number}[]} */ const road = []; { let a = 0, [x, y] = pos(0); for (let t = 0; t <= HOME + 20; t += 8) { const [u, z] = pos(t), d = Math.hypot(u - x, z - y) * (Math.sign(u - x) || 1); a += d / (R * 1.15); road.push({ t, x: u, y: z, a }); x = u; y = z; } }
  const hitAt = cards(w).map((p) => { let b = 1e9, T0 = 0; for (const o of road) { const d = Math.hypot((me.x + o.x - p.x) / 1.5, me.y + o.y + R - p.y); if (d < b) { b = d; T0 = o.t; } } return { p, b, T0 }; }).filter((o) => o.b < 46 * k && o.T0 > CURL[1]);
  const holes = road.filter((o, i) => i && o.t > CURL[1] && Math.floor(o.a / .62) !== Math.floor(road[i - 1].a / .62));
  const tick = beats([CURL[1], WALL, HOME + 40], (i) => { if (!i) dust(w, me.x - s * R, me.t + me.h, R, 12); else if (i === 1) { shove(S, { x: me.x + far + s * R, y: me.y + y1 * .5 }, { push: 12, far: 200, list: rest(w) }); for (let j = 24; j--;) F.spark(me.x + far + s * R, me.y + y1 * .5 + rnd(-10, 10), -s * rnd(40, 380), rnd(-260, 160), 'steel', { life: rnd(.2, .5) }); } else { shove(S, me, { push: 7, far: 150, list: rest(w) }); dust(w, me.x, me.t + me.h, me.w * .5, 10); } });
  return { ms: END - 40, begin() { T.take(); for (const o of hitAt) go(w, o.p, o.T0 - 60, o.T0 + 240, (t) => { const q = hump(t, o.T0 - 60, o.T0 + 60), z = hump(t, o.T0 + 40, o.T0 + 240); return { y: 6 * k * q - 7 * k * z, r: s * (3 * q - 2 * z), sy: 1 - .08 * q }; }, 24); }, step(t) {
    tick(t); const curl = both(part(t, ...(/** @type {P} */ (CURL)))) * (1 - both(part(t, ...(/** @type {P} */ (OPEN))))), i = Math.min(road.length - 1, Math.floor(t / 8)), o = road[i], X = me.x + o.x, Y = me.y + o.y;
    // дорожка проколов: светлая рваная кромка, тёмного внутри чуть
    for (const h of holes) { const q = part(t, h.t, h.t + 60) * (1 - part(t, h.t + 330, h.t + 620)); if (q <= 0) continue; const x = me.x + h.x, y = me.y + h.y + R + 7 * k; g.save(); g.globalAlpha = q; g.beginPath(); g.moveTo(x - 4.5 * k, y); g.lineTo(x - 1.4 * k, y - 2.4 * k); g.lineTo(x + 4.5 * k, y - .4 * k); g.lineTo(x + 1.2 * k, y + 2.6 * k); g.closePath(); g.fillStyle = 'rgba(28, 20, 22, .8)'; g.fill(); g.strokeStyle = '#f0dcb8'; g.lineWidth = 1.3; g.stroke(); g.restore(); }
    if (t >= END - 30) T.put(.3); const pic = T.pic; if (!T.away || !pic) return;
    if (t > CURL[1] && t < HOME) { if (often(.8)) F.puff('dust', X - s * 8, Y + R, rnd(-70, 70), rnd(-60, -10), 5 * k, rnd(11, 18) * k, rnd(.25, .45), { a: .7 }); if (often(.6)) F.spark(X, Y + R, rnd(-160, 160), rnd(-190, -30), 'steel', { life: rnd(.15, .35) }); }
    if (curl < .02) { T.draw(g, {}); return; }
    // плитка стягивается в круг: ширина и высота сходятся к двум радиусам
    const W = mix(me.w, R * 2, curl), H = mix(me.h, R * 2, curl), rr = mix(10, R, curl), a = o.a * part(curl, .6, 1); if (t < HOME && t > CURL[1]) w.gaps(lo, () => { lo.fillStyle = 'rgba(8, 5, 12, .3)'; lo.beginPath(); lo.ellipse(X + 5, Y + R + 7 * k, R * 1.1, R * .3, 0, 0, TAU); lo.fill(); });
    at(g, X, Y, a, 1, 1, () => { const z = part(curl, .5, 1); for (let j = 0; j < 12; j++) { const b = j / 12 * TAU, c = Math.cos(b), d = Math.sin(b), L = Math.min(W / 2 / (Math.abs(c) || .01), H / 2 / (Math.abs(d) || .01)), e = mix(L, R, part(curl, .3, .8)); at(g, c * (e - 2), d * (e - 2), b, 1, 1, () => thorn(g, 13 * k * z, 4.4 * k, STEEL)); }
      g.save(); g.beginPath(); g.roundRect(-W / 2, -H / 2, W, H, rr); g.clip(); const iw = mix(me.w, Math.max(me.w * .62, R * 2.2), curl), ih = mix(me.h, Math.max(R * 2.2, me.h), curl); g.drawImage(pic, -iw / 2, -ih / 2, iw, ih); if (z > 0) { g.globalAlpha = .35 * z; g.fillStyle = '#2b303b'; g.fillRect(-W, -H, W * 2, H * 2); g.globalAlpha = z; for (const [lw, c] of /** @type {[number, string][]} */ ([[R * .17, '#20252e'], [R * .1, '#8d97a8']])) { g.strokeStyle = c; g.lineWidth = lw; for (let j = 0; j < 3; j++) { g.beginPath(); g.moveTo(Math.cos(j * TAU / 6) * R, Math.sin(j * TAU / 6) * R); g.lineTo(-Math.cos(j * TAU / 6) * R, -Math.sin(j * TAU / 6) * R); g.stroke(); } } g.beginPath(); g.arc(0, 0, R * .24, 0, TAU); ink(g, '#dba544', 1.4); } g.restore();
      for (const [lw, c] of /** @type {[number, string][]} */ ([[7.4 * k * z + .01, '#20252e'], [5 * k * z + .01, '#8d97a8'], [1.3 * k * z + .01, '#f2f6fb']])) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.roundRect(-W / 2, -H / 2, W, H, rr); g.stroke(); } });
  } };
});

// ── ПРЕДОК-ХРАНИТЕЛЬ ──

/** @type {Way} */
export const protectors = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 130), t3 = next(w, p), H = clamp(p.h * 1.35, 82 * k, 112 * k), RISE = [60, 160, 250], RUSH = [560, 840], AWAY = [1230, 1520], END = 1560;
  const dir = Math.sign(t3.x - p.x) || (p.x > v.x ? -1 : 1), base = clamp(p.t + p.h + 12 * k, v.t + H * 1.14 + 4, v.t + v.h - 4), X = (/** @type {number} */ u) => clamp(p.x + u, v.l + H * .34, v.l + v.w - H * .34);
  // двое встают там, куда она рвётся, один сзади
  const men = [{ x: X(dir * (p.w * .5 + H * .06)), y: base, f: -dir, i: 0 }, { x: X(dir * (p.w * .5 - H * .26)), y: base + 3 * k, f: -dir, i: 1 }, { x: X(-dir * (p.w * .5 - H * .02)), y: base, f: dir, i: 2 }];
  const lunge = (/** @type {number} */ t) => RUSH.reduce((a, b) => a + inn(part(t, b - 150, b), 1.8) * (1 - out(part(t, b, b + 150), 1.6)), 0), hit = (/** @type {number} */ t) => RUSH.reduce((a, b) => a + (t > b ? Math.exp(-(t - b) / 90) * Math.cos((t - b) / 30) : 0), 0);
  const tick = beats([...RISE, ...RUSH], (i) => { if (i < 3) { const n = men[i]; for (let j = 10; j--;) F.dot('s', n.x + rnd(-.24, .24) * H, n.y, rnd(-30, 30), rnd(-190, -40), { ramp: [[.4, '#fffbe8'], [1, '#c9963c']], r: rnd(.8, 2.2) * k, life: rnd(.4, .8), fall: -40 }); return; } const x = p.x + dir * (p.w * .5 + 4 * k), y = p.y; for (let j = 20; j--;) { const a = rnd(-1.5, 1.5) + (dir > 0 ? Math.PI : 0), u = rnd(60, 330); F.spark(x, y, Math.cos(a) * u, Math.sin(a) * u, 'gold', { life: rnd(.2, .5) }); } shove(S, { x, y }, { push: 5, far: 130, list: rest(w, p) }); });
  return { ms: END - 40, begin() { if (p.el !== me.el) go(w, p, RUSH[0] - 210, AWAY[1], (t) => { const a = lunge(t), b = RUSH.reduce((z, x) => z + hump(t, x, x + 230), 0); return { x: dir * (13 * k * a - 9 * k * b), y: -3 * k * a, r: dir * (6 * a - 5 * b), sx: 1 - .05 * RUSH.reduce((z, x) => z + hump(t, x - 10, x + 90), 0) }; }, 70); }, step(t) {
    tick(t); const j = hit(t); F.light(w.lo, p.x, p.y, Math.max(p.w, H) * .95, .26 * part(t, RISE[0], RISE[2]) * (1 - part(t, AWAY[0], AWAY[1])), '255, 220, 150');
    men.forEach((n, i) => {
      const up = part(t, RISE[i], RISE[i] + 240), off = part(t, AWAY[0] + i * 60, AWAY[1] - 120 + i * 60), y = n.y + 10 * k * (1 - out(up)) - 16 * k * inn(off, 1.6), al = both(up) * (1 - both(off)); if (al <= .01) return;
      const step = i < 2 ? j : 0, poke = i === 2 ? RUSH.reduce((a, b) => a + hump(t, b + 60, b + 300), 0) : 0; at(g, n.x + dir * 6 * k * Math.max(0, step) * (i < 2 ? 1 : 0), y, dir * .05 * step, 1, 1, () => forebear(g, H * (i === 1 ? .94 : 1), t, al * .96, { f: n.f, i: n.i, guard: i < 2 ? both(part(t, RUSH[0] - 220, RUSH[0] - 90)) : 0, thrust: i === 2 ? .35 + .5 * Math.min(1, poke) : .15 }));
      if (off > 0 && off < 1 && often(1.2)) F.dot('s', n.x + rnd(-.2, .2) * H, n.y - H * off + rnd(-8, 8), rnd(-20, 20), rnd(-90, -30), { ramp: [[.4, '#fffbe8'], [1, '#c9963c']], r: rnd(.8, 2) * k, life: rnd(.4, .7), fall: -50 });
    });
  } };
});

/** Сцена и сколько она длится. @type {Record<string, [Way, number]>} */
export const WAYS = {
  'reckless-attack': [recklessAttack, 1640],
  frenzy: [frenzy, 1350],
  'intimidating-presence': [intimidate, 1580],
  'eagle-dash': [eagleDash, 1620],
  'wolf-takedown': [wolfTakedown, 1640],
  'reckless-abandon': [recklessAbandon, 1450],
  'battlerager-charge': [battleCharge, 1470],
  'ancestral-protectors': [protectors, 1580],
  ...wild.WAYS,
};
