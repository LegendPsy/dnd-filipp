// РАСЫ, ЧАСТЬ ВТОРАЯ (порция 6.6): от рогов минотавра до металлического дыхания. Здесь плитка сама двигает лист и соседей. Что в неё вошло или из неё
// вышло (панцирь, мех, кровь, чешуя, крылья), лежит в races2-body.js; у кубиков races2-rolls.js, живое стекло races2-mats.js, вещества races2-lens.js.
// Зверей, лиц и рук нет: видно вес, след в листе и то, что стало с соседями.
//
// СЦЕНАРИИ
//  сокрушительные рога — плитка опускает лоб, из её края выходят два рога. Отходит, дважды роет лист. Рывок, удар: соседнюю поддело и увезло,
//    на листе остаётся борозда. Пауза. Обе возвращаются.
//  устрашающий рёв — плитка вдыхает, и соседей тянет к ней. Рёв: воздух идёт валами, соседние плитки гнёт прочь и трясёт. Стихло, а они ещё
//    дрожат и держатся подальше.
//  перевёртыш — плитка размякла, как тёплый воск, осела и потекла. Течение прошло по ней, и она уже ростом и видом с соседнюю, не отличить.
//    Постояла и перелилась обратно.
//  отскок — соседняя бросается вплотную. Плитка пружиной уходит боком, оставив на листе полосу торможения; та бьёт в пустое место.
//  кроличий прыжок — плитка приседает всё ниже, до дрожи. Толчок двумя ногами: в листе две длинные вмятины. Высокая дуга, приземление, ещё
//    два коротких прыжка домой.
//  жуткий сувенир — от плитки откалывается уголок, живой, на тонкой светящейся жиле. Он ложится на соседнюю, жила бьётся и гаснет, а у нашей
//    на месте скола подрастает новый.
//  послание — от нашей плитки к чужой протянута жила. По ней бегут три волны, каждая доходит, и там вздрагивает только та, что держит сувенир.
//  транс — свет вокруг нашей плитки гаснет, она слепнет. Светлое пятно уходит по жиле к чужой плитке, и видно только то, что там. Жила рвётся,
//    сувенир рассыпается в пыль.
//  насмешка — плитка приплясывает перед соседней, та закипает и бросается. Мимо. Ещё раз. Мимо остальных она проходит, не глядя.
//  металлическое дыхание, обессилить — из плитки валит тяжёлый металлический туман и оседает на соседей. Они обмякли, сползли и лежат. Туман ушёл.
//  металлическое дыхание, оттолкнуть — короткий выдох: стена воздуха сносит соседей, они опрокидываются. Пауза. Поднимаются.

import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { put } from '../lens.js';
import { foe } from '../holds/first.js';
import { other } from '../ways.js';
import { shot } from '../shot.js';
import { times, timed } from './circle1-draw.js';
import { cards, dust, go, hump, near, rest } from './spells3a-kit.js';
import { twin } from './spells5a-kit.js';
import { at, hold, once, ring, seg, spray } from './feats-kit.js';
import { ready } from './redo3-lens.js';
import { FUME, HORN, ROAR, SCAR, WAX } from './races2-lens.js';
import { horn, line, rigid, scar, shade, within } from './races2-kit.js';
import { BODY } from './races2-body.js';

/** @typedef {import('../ways.js').Way} Way */
/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('./races2-kit.js').P} P */
/** @typedef {{x?: number, y?: number, r?: number, sx?: number, sy?: number}} Pose */

const T360 = Math.PI * 2;
/** Насколько плитка может уехать вдоль (ux, uy), не выйдя серединой за край поля. @param {World} w @param {Tile} p @param {number} ux @param {number} uy @param {number} want */
const roomFor = ({ view: v }, p, ux, uy, want) => { const x = Math.abs(ux) < .02 ? 1e9 : ((ux > 0 ? v.l + v.w - p.x : p.x - v.l) - p.w * .47) / Math.abs(ux), y = Math.abs(uy) < .02 ? 1e9 : ((uy > 0 ? v.t + v.h - p.y : p.y - v.t) - p.h * .6) / Math.abs(uy); return clamp(Math.min(x, y), 14, want); };
/** @type {Way} */
const hammering = timed((w) => {
  ready(SCAR, HORN);
  const { S, F, hi: g, me, k } = w, tw = twin(w, me), p = foe(w, 120 * k), alone = p.el === me.el, { ux, uy, A, e, gap } = alone ? { ux: 0, uy: -1, A: -Math.PI / 2, e: me.h / 2, gap: 60 } : line(me, p), LEN = 46 * k, HIT = 1240, BACK = [2300, 2960], one = once(), far = roomFor(w, p, ux, uy, 78 * k), wide = clamp((Math.abs(uy) > .7 ? me.w * .3 : me.h * .42), 15, 58), s0 = -Math.max(26 * k, LEN + 10 - gap), s1 = gap - LEN + 13 * k;
  /** Сдвиг вдоль удара. @param {number} t */
  const run = (t) => { const paw = hump(t, 560, 740) + hump(t, 800, 980); if (t < 1080) return s0 * both(part(t, 220, 540)) - 7 * k * paw; if (t < HIT) return mix(s0, s1, inn(part(t, 1080, HIT), 2)); return mix(s1 + 16 * k * out(part(t, HIT, HIT + 170), 2), 0, both(seg(t, BACK))); };
  const flung = (/** @type {number} */ t) => far * out(part(t, HIT, HIT + 420), 2.6) * (1 - both(part(t, BACK[0] + 80, BACK[1])));
  return { ms: BACK[1] + 40, begin() {
    tw.take(); if (alone) return; go(w, p, 500, BACK[1], (t) => { const q = flung(t), z = ring(t - HIT, 210, 52) * (t > HIT ? 1 : 0), fear = hold(t, 520, 760, HIT - 40, HIT); return { x: ux * q + Math.sin(t / 18) * 1.5 * fear, y: uy * q - 10 * k * hump(t, HIT, HIT + 260), r: (ux >= 0 ? 1 : -1) * (7 * hump(t, HIT, HIT + 420) + 3 * z), sx: 1 - .03 * Math.abs(z), sy: 1 }; }, 110);
    shove(S, p, { push: 0, far: 1, list: [] });
  }, step(t) {
    if (!tw.away) return; const d = run(t), low = hold(t, 0, 420, BACK[0], BACK[1] - 60), out0 = out(part(t, 120, 480), 2) * (1 - inn(part(t, BACK[0] - 60, BACK[0] + 340), 1.6)), sh = ring(t - HIT, 120, 40) * (t > HIT ? 1 : 0), x = ux * d, y = uy * d, r = -4 * low * ux + 1.4 * sh;
    // борозда, по которой увезло соседнюю, и две ямки под копытом
    const F0 = flung(t), off = 1 - part(t, BACK[0], BACK[1]); if (!alone && t > HIT) scar(g, [-1, 1].map((s) => { const a = /** @type {P} */ ([p.x - uy * s * wide * .8 - ux * p.w * .1, p.y + ux * s * wide * .8 - uy * p.h * .1]); return { k: 'cut', a, b: [a[0] + ux * Math.min(F0, far * .92), a[1] + uy * Math.min(F0, far * .92)], r: 5 * k, d: 8 * off }; }));
    scar(g, [-1, 1].map((s, i) => ({ k: 'cut', a: [me.x + ux * (s0 - e * .5) - uy * s * wide * .7, me.y + uy * (s0 - e * .5) + ux * s * wide * .7], b: [me.x + ux * (s0 - e * .5 - 26 * k) - uy * s * wide * .7, me.y + uy * (s0 - e * .5 - 26 * k) + ux * s * wide * .7], r: 6 * k, d: 7 * part(t, 580 + i * 230, 740 + i * 230) * off })));
    // рога выходят из края и дальше едут вместе с плиткой, не сгибаясь
    if (out0 > .02) for (const s of [-1, 1]) { const b = e - 8 - LEN * (1 - out0), l = rigid([[b, s * wide], [b + LEN * .62, s * (wide + 21 * k)], [b + LEN + 6, s * wide * .62]], A + r * Math.PI / 180, me.x + x, me.y + y); horn(g, l[0], l[1], l[2], 9.5 * k); }
    tw.draw(g, { x, y, r, sx: 1 - .05 * low * Math.abs(ux) + .05 * sh * Math.abs(uy), sy: 1 - .09 * low * Math.abs(uy) - .05 * sh });
    [580, 820].forEach((T, i) => one('p' + i, t >= T + 60, () => { for (let j = 12; j--;) F.shard(me.x + ux * (s0 - e), me.y + uy * (s0 - e) + rnd(-10, 10), -ux * rnd(60, 220) + rnd(-50, 50), -uy * rnd(60, 220) + rnd(-50, 50), rnd(1.5, 4) * k, ['#7d6f8e', '#453a55', '']); dust(w, me.x + ux * (s0 - e * .4), me.y + uy * s0 + me.h * .4, me.w * .25, 7); }));
    one('hit', t >= HIT, () => { spray(F, p.x - ux * p.w * .3, p.y - uy * p.h * .4, A, 1.3, 34, 460 * k, 'steel'); dust(w, p.x, p.y + p.h * .4, p.w * .5, 16); shove(S, p, { push: 13, far: 190 * k, list: rest(w, p) }); });
    if (t > HIT && t < HIT + 340 && !alone) for (let i = times(1.2); i--;) F.puff('dust', p.x + ux * F0 + rnd(-.4, .4) * p.w, p.y + uy * F0 + p.h * .4, rnd(-40, 40), rnd(-40, 0), 5, rnd(12, 22) * k, .45, { a: .7 });
    one('home', t >= BACK[1], () => tw.put(.35));
  } };
});

/** @type {Way} */
const roar = timed((w) => {
  ready(ROAR);
  const { S, F, lo, me, view: v, k, f } = w, IN = [60, 760], GO = 860, STOP = 1960, END = 3000, one = once(), L = cards(w), far = Math.max(v.w, v.h);
  const loud = (/** @type {number} */ t) => hold(t, GO, GO + 90, STOP - 260, STOP);
  return { ms: END, begin() {
    go(w, me, 0, END - 300, (t) => { const b = both(seg(t, IN)) * (1 - part(t, GO, GO + 80)), q = loud(t), z = q * (.6 + .4 * Math.sin(t / 90)); return { x: Math.sin(t / 11) * 2.2 * q * k, y: Math.cos(t / 13) * 1.6 * q * k, r: Math.sin(t / 17) * 1.1 * q, sx: 1 + .07 * b + .07 * z, sy: 1 + .16 * b + .1 * z }; }, 220);
    for (const p of L) {
      const dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, near0 = Math.exp(-D / (300 * k * Math.sqrt(f))), T = D / (1.5 * f * k), s = dx >= 0 ? 1 : -1;
      go(w, p, 0, END, (t) => { const u = t - T, i = hump(t, IN[0] + 60, GO + 60), q = loud(u), sway = q * (.72 + .28 * Math.sin(t / 48 - D * .02)), afraid = hold(t, STOP + T, STOP + T + 160, END - 620, END - 40), m = (-13 * i + 30 * sway + 15 * afraid) * near0 * k; return { x: dx / D * m + Math.sin(t / 15 + D) * (1.4 * q * near0 + 1.5 * afraid * near0), y: dy / D * m, r: s * (9 * sway - 3 * i) * near0 + Math.sin(t / 21 + D) * 1.2 * afraid * near0, sx: 1 - .05 * afraid * near0, sy: 1 - (.12 * sway + .07 * afraid) * near0 }; }, 170);
    }
  }, step(t) {
    // вдох: пыль со всего листа стягивается к плитке
    if (t > IN[0] && t < IN[1]) for (let i = times(1.6 * f); i--;) { const a = rnd(0, T360), r = rnd(90, 210) * k; F.dot('s', me.x + Math.cos(a) * r, me.y + Math.sin(a) * r * .8, -Math.cos(a) * r * 2.4, -Math.sin(a) * r * 2, { ramp: [[.4, '#fff3dc'], [1, '#a8977c']], r: rnd(.6, 1.5), life: .4, drag: 0, len: .04 }); }
    const q = loud(t), u = t - GO; if (u > 0 && u < STOP - GO + far * .55) put(lo, ROAR, v.l, v.t, v.w, v.h, .5, { C: [me.x - v.l, me.y - v.t], FR: u * 1.5 * f * k + 30, PW: Math.min(1, u / 80) * (1 - part(t, STOP - 200, STOP + 240)), t: t / 1000, S: 3 });
    if (q > .1) for (let i = times(2.2 * f * q); i--;) { const a = rnd(0, T360), c = Math.cos(a), s = Math.sin(a), V = rnd(260, 620) * k; F.dot('s', me.x + c * me.w * .5, me.y + s * me.h * .6, c * V, s * V, { ramp: [[.4, '#fff3dc'], [1, '#8d7f6b']], r: rnd(.6, 1.8), life: rnd(.4, .8), drag: 1.6, len: .035 }); if (i % 2) F.puff('dust', me.x + c * me.w * .5, me.y + s * me.h * .6, c * V * .8, s * V * .8, 8, rnd(22, 44) * k, rnd(.4, .7), { a: .42 }); }
    one('go', t >= GO, () => { dust(w, me.x, me.y + me.h * .5, me.w * .6, 18); }); void S;
  } };
});

/** Снимок чужой плитки: что показать вместо себя. @param {Tile} p */
const likeness = (p) => shot(p.el)?.canvas;
/** @type {Way} */
const wax = timed((w) => {
  ready(WAX);
  const { S, F, hi: g, me, k } = w, tw = twin(w, me), p = other(w, 150 * k), T1 = [760, 1340], T2 = [2140, 2700], END = 3080, one = once(), zx = clamp(p.w / me.w, .6, 1.5), zy = clamp(p.h / me.h, .6, 1.6); /** @type {HTMLCanvasElement | undefined} */ let pic;
  return { ms: END, begin() { pic = likeness(p); tw.take(); press(S, me.el, .2); if (p.el !== me.el) go(w, p, T1[1], T2[0] + 100, (t) => { const h = hold(t, T1[1] + 60, T1[1] + 260, T2[0] - 160, T2[0] + 60); return { x: (p.x > me.x ? 1 : -1) * 6 * k * h, r: (p.x > me.x ? 1 : -1) * 3.4 * h * Math.cos((t - T1[1]) / 240) }; }, 50); }, step(t) {
    if (!tw.away) return; const wet = hold(t, 0, 620, T1[1], T1[1] + 260) + hold(t, T2[0] - 420, T2[0] - 60, T2[1], END - 80), a = both(seg(t, T1)), b = both(seg(t, T2)), q = a * (1 - b), W = me.w * mix(1, zx, q), H = me.h * mix(1, zy, q), sag = wet * (.6 + .4 * Math.sin(t / 130));
    // тело течёт полосами: низ тяжелее верха
    const N = 26, X = me.x, Y = me.y; g.save(); g.beginPath();
    const edge = (/** @type {number} */ u, /** @type {number} */ s) => /** @type {P} */ ([X + s * W / 2 * (1 + sag * (.045 * u * u - .02) + .016 * wet * Math.sin(u * 7 + t / 160 + s)), Y - H / 2 + H * u * (1 + .07 * sag) + sag * 2]);
    for (let i = 0; i <= N; i++) g.lineTo(...edge(i / N, 1)); for (let i = N; i >= 0; i--) g.lineTo(...edge(i / N, -1)); g.closePath(); g.clip();
    const slab = (/** @type {CanvasImageSource & {width: number, height: number} | undefined} */ c, /** @type {number} */ x0, /** @type {number} */ x1) => { if (!c || x1 <= x0) return; g.save(); g.beginPath(); for (let i = 0; i <= N; i++) { const u = i / N; g.lineTo(X - W / 2 - 14 + (W + 28) * x1 + (x1 < 1 ? 13 * Math.sin(u * 6 + t / 120) * wet : 40), Y - H + H * 2.2 * u); } for (let i = N; i >= 0; i--) { const u = i / N; g.lineTo(X - W / 2 - 14 + (W + 28) * x0 + (x0 > 0 ? 13 * Math.sin(u * 6 + t / 120) * wet : -40), Y - H + H * 2.2 * u); } g.closePath(); g.clip(); for (let i = 0; i < N; i++) { const u = i / N, [l, y] = edge(u, -1), [r] = edge(u, 1); g.drawImage(c, 0, u * c.height, c.width, c.height / N, l, y, r - l, H / N * (1 + .07 * sag) + .8); } g.restore(); };
    if (!a) slab(tw.pic, 0, 1); else if (b >= 1) slab(tw.pic, 0, 1); else if (!b) { slab(tw.pic, a, 1); slab(pic || tw.pic, 0, a); } else { slab(pic || tw.pic, b, 1); slab(tw.pic, 0, b); }
    g.restore();
    const fr = b > 0 ? b : a; if (wet > .01) put(g, WAX, X - W / 2, Y - H / 2, W, H * (1 + .06 * sag), 1.2, { t: t / 1000, WET: wet, FR: fr >= 1 ? 0 : fr, AL: 1 });
    // с нижнего края срываются тяжёлые капли
    if (wet > .5) for (let i = times(.22); i--;) F.dot('d', X + rnd(-.45, .45) * W, Y + H * .54, 0, rnd(10, 40), { c: ['#f2e4d4', '#6d5b7e'], r: rnd(1.6, 3.4) * k, life: rnd(.4, .7), fall: 420 });
    one('set', t >= T1[1] + 240, () => { shove(S, me, { push: 4, far: 110, list: rest(w, p) }); }); one('home', t >= END - 30, () => tw.put(.3));
  } };
});

/** @type {Way} */
const sidestep = timed((w) => {
  ready(SCAR);
  const { S, F, hi: g, me, view: v, k } = w, tw = twin(w, me), p = near(w, me, 1)[0] || me, alone = p.el === me.el, { ux, uy, gap } = alone ? { ux: 0, uy: 1, gap: 0 } : line(me, p), LUNGE = [420, 720], GO = 560, LAND = 860, STOP = 1240, HOME = [2160, 2640], one = once();
  // прочь от соседней и вбок, где просторнее
  const vert = Math.abs(uy) > .5, sx = me.x < v.x ? 1 : -1, sy = me.y < v.y ? 1 : -1, ex = vert ? sx * clamp(Math.max(me.w * .34, 70 * k), 30, v.w * .5) : -Math.sign(ux) * 26 * k, ey = vert ? -Math.sign(uy) * me.h * .35 : sy * (me.h + 30 * k), A = Math.atan2(ey, ex), L = Math.hypot(ex, ey), jaw = alone ? 0 : gap + (vert ? me.h : me.w) * .62;
  const way = (/** @type {number} */ t) => (.66 * out(part(t, GO, LAND), 1.6) + .34 * out(part(t, LAND, STOP), 2)) * (1 - both(seg(t, HOME)));
  return { ms: HOME[1] + 40, begin() { tw.take(); if (!alone) go(w, p, 80, HOME[1], (t) => { const q = inn(seg(t, LUNGE), 1.8) * (1 - both(part(t, 1700, 2160))), wind = hump(t, 100, LUNGE[0] + 60), z = ring(t - LUNGE[1], 190, 44) * (t > LUNGE[1] ? 1 : 0); return { x: ux * -(jaw * q - 10 * k * wind), y: uy * -(jaw * q - 10 * k * wind), r: 4 * z + 5 * hold(t, 1000, 1200, 1500, 1800) * Math.sin(t / 150), sy: 1 - .1 * z }; }, 120); }, step(t) {
    if (!tw.away) return; const q = way(t), air = hump(t, GO, LAND), crouch = hold(t, 260, 470, GO - 30, GO + 40), skid = t > LAND && t < STOP ? 1 - part(t, LAND, STOP) : 0, back = seg(t, HOME), x = ex * q, y = ey * q - 34 * k * air - 14 * k * Math.sin(back * Math.PI);
    // толчок и полоса торможения
    const off = 1 - part(t, HOME[0] - 100, HOME[1] - 200), h = Math.min(q, 1), b0 = .66; scar(g, [{ k: 'foot', a: [me.x - ex * .06, me.y + me.h * .12], b: [me.x + ex, me.y + ey], r: 15 * k, d: 7 * part(t, GO, GO + 40) * off }, ...(t > LAND ? [-1, 1].map((s) => /** @type {import('./races2-kit.js').Mark} */ ({ k: 'cut', a: [me.x + ex * b0 - Math.sin(A) * s * me.h * .24, me.y + ey * b0 + Math.cos(A) * s * me.h * .24], b: [me.x + ex * Math.max(b0 + .04, t > HOME[0] ? 1 : h) - Math.sin(A) * s * me.h * .24, me.y + ey * Math.max(b0 + .04, t > HOME[0] ? 1 : h) + Math.cos(A) * s * me.h * .24], r: 5 * k, d: 6 * off })) : [])]);
    shade(w, me.x + ex * q, me.y + ey * q, 40 * air); tw.draw(g, { x, y, r: Math.sign(ex) * (-7 * crouch + 11 * air - 8 * skid), sx: 1 + .06 * crouch - .05 * air, sy: 1 - .16 * crouch + .06 * air - .05 * skid });
    if (skid > .05) for (let i = times(1.3 * skid + .2); i--;) F.puff('dust', me.x + x + rnd(-.4, .4) * me.w, me.y + y + me.h * .4, Math.cos(A) * rnd(40, 160), Math.sin(A) * rnd(40, 160) - 20, 5, rnd(12, 24) * k, .45, { a: .7 });
    one('go', t >= GO, () => dust(w, me.x, me.y + me.h * .4, me.w * .3, 9)); one('miss', t >= LUNGE[1], () => { dust(w, me.x, me.y + me.h * .4, me.w * .5, 14); shove(S, me, { push: 6, far: 120 * k, list: rest(w, p) }); }); one('home', t >= HOME[1], () => tw.put(.35));
  } };
});

/** @type {Way} */
const hare = timed((w) => {
  ready(SCAR);
  const { S, F, hi: g, me, k } = w, tw = twin(w, me), p = other(w, 210 * k), dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, GO = 1040, one = once(); /** Три прыжка: откуда, куда (доля пути), когда, высота. @type {{a: number, b: number, t0: number, t1: number, h: number}[]} */
  const J = [{ a: 0, b: 1, t0: GO, t1: GO + 760, h: clamp(96 * k, 70, me.y - w.view.t + 40) }, { a: 1, b: .46, t0: GO + 1240, t1: GO + 1560, h: 34 * k }, { a: .46, b: 0, t0: GO + 1700, t1: GO + 2020, h: 34 * k }], END = J[2].t1 + 260;
  const feet = (/** @type {number} */ q) => /** @type {P[]} */ ([-1, 1].map((s) => [me.x + dx * q + s * Math.min(17 * k, me.w * .14), me.y + dy * q + me.h * .16]));
  return { ms: END, begin() { tw.take(); }, step(t) {
    if (!tw.away) return; const j = J.find((o) => t < o.t1) || J[2], u = part(t, j.t0, j.t1), q = mix(j.a, j.b, u), air = Math.sin(u * Math.PI), first = j === J[0], low = first ? both(part(t, 60, GO - 160)) * (1 - part(t, GO, GO + 60)) : hump(t, j.t0 - 130, j.t0 + 20), last = [...J].reverse().find((o) => t >= o.t1), sq = last ? ring(t - last.t1, 100, 40) : 0, tense = first ? part(t, 420, GO - 60) * (t < GO ? 1 : 0) : 0;
    // пары длинных вмятин там, где толкнулась и где приземлилась
    const m = /** @type {import('./races2-kit.js').Mark[]} */ ([]), dig = (/** @type {number} */ at0, /** @type {number} */ r, /** @type {number} */ d) => { for (const a of feet(at0)) m.push({ k: 'foot', a, b: [a[0] + dx / D * 10, a[1] - Math.abs(dy / D) * 4 - 20], r, d }); };
    dig(0, 25 * k, (2.5 * low * (t < GO ? 1 : 0) + 11 * part(t, GO, GO + 50)) * (1 - part(t, GO + 1500, GO + 2000))); dig(1, 18 * k, 8 * part(t, J[0].t1, J[0].t1 + 40) * (1 - part(t, GO + 1800, END - 60))); dig(.46, 15 * k, 5 * part(t, J[1].t1, J[1].t1 + 40) * (1 - part(t, J[2].t1, END - 40)));
    scar(g, m); shade(w, me.x + dx * q, me.y + dy * q, j.h * air); const z = 1 + .16 * air * (first ? 1 : .3);
    tw.draw(g, { x: dx * q + Math.sin(t / 13) * 1.6 * tense, y: dy * q - j.h * air + me.h * .13 * low, r: (dx >= 0 ? 1 : -1) * (first ? 9 : 5) * Math.cos(u * Math.PI) * (u > 0 && u < 1 ? -1 : 0), sx: z * (1 + .08 * low - .06 * air + .05 * sq), sy: z * (1 - (first ? .34 : .18) * low + .09 * air - .13 * sq) });
    one('go', t >= GO, () => { for (const [x, y] of feet(0)) { dust(w, x, y, 14, 7); for (let i = 7; i--;) F.shard(x, y, rnd(-110, 110) - dx / D * 90, rnd(-60, 60) - dy / D * 90, rnd(1.4, 3.6) * k, ['#7d6f8e', '#453a55', '']); } shove(S, me, { push: 9, far: 150 * k, list: rest(w) }); });
    J.forEach((o, i) => one('l' + i, t >= o.t1, () => { dust(w, me.x + dx * o.b, me.y + dy * o.b + me.h * .4, me.w * .4, i ? 6 : 14); if (!i) shove(S, p, { push: 9, far: 150 * k, list: rest(w) }); })); one('home', t >= END - 20, () => tw.put(.2));
  } };
});

/** Дразнится. @type {Way} */
const taunt = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, tw = twin(w, me), p = foe(w, 125 * k), alone = p.el === me.el, { ux, uy, gap } = alone ? { ux: 0, uy: 1, gap: 20 } : line(me, p), s0 = Math.abs(uy) > .5 ? (me.x < v.x ? 1 : -1) : 0, side = s0 ? [s0 * clamp(me.w * .46, 40, 110), 0] : [0, (me.y < v.y ? 1 : -1) * (me.h * .9 + 10)], HOP = [180, 420, 660, 900], RUSH = [[1240, 1430], [2060, 2240]], HOME = [2700, 3120], one = once(), jaw = gap + (Math.abs(uy) > .5 ? me.h : me.w) * .5, L = near(w, p, 4).filter((x) => x.el !== p.el);
  /** Где наша: 0 дома, 1 ушла вбок. @param {number} t */
  const off = (t) => both(part(t, RUSH[0][0] + 20, RUSH[0][1])) * (1 - both(part(t, RUSH[1][0] + 10, RUSH[1][1])));
  return { ms: HOME[1] + 40, begin() {
    tw.take(); if (alone) return;
    go(w, p, 400, HOME[1], (t) => { const boil = part(t, 500, RUSH[0][0] - 60) * (1 - part(t, HOME[0], HOME[1])), a = (/** @type {number[]} */ r) => inn(seg(t, r), 1.7) * (1 - both(part(t, r[1] + 260, r[1] + 560))), q = a(RUSH[0]), b = a(RUSH[1]), z = RUSH.reduce((n, r) => n + (t > r[1] ? ring(t - r[1], 150, 40) : 0), 0), wind = hump(t, RUSH[0][0] - 240, RUSH[0][0] + 30) + hump(t, RUSH[1][0] - 200, RUSH[1][0] + 30); return { x: -ux * (jaw * q - 12 * k * wind) + (side[0] * 1 - ux * jaw) * b + Math.sin(t / 14) * 2 * boil * (1 - q - b), y: -uy * (jaw * q - 12 * k * wind) + (side[1] - uy * jaw) * b, r: Math.sin(t / 19) * 1.6 * boil + 5 * z, sx: 1 + .04 * boil, sy: 1 + .05 * boil - .1 * z }; }, 170);
    S.move(p.el, [{ filter: 'none' }, { filter: 'saturate(1.7) brightness(1.28) sepia(.25) hue-rotate(-18deg)', offset: .3 }, { filter: 'saturate(1.7) brightness(1.28) sepia(.25) hue-rotate(-18deg)', offset: .75 }, { filter: 'none' }], { delay: 460, duration: HOME[1] - 460 });
    // остальные шарахаются, а он их не видит
    for (const n of L) go(w, n, RUSH[0][0], HOME[0], (t) => { const h = RUSH.reduce((a, r) => a + hump(t, r[0], r[1] + 420), 0), x = n.x - p.x, y = n.y - p.y, d = Math.hypot(x, y) || 1; return { x: x / d * 9 * k * h, y: y / d * 9 * k * h, r: (x > 0 ? 1 : -1) * 2 * h }; }, 60);
  }, step(t) {
    if (!tw.away) return; const q = off(t), hop = HOP.reduce((a, T) => a + hump(t, T, T + 220), 0), dir = HOP.reduce((a, T, i) => a + (i % 2 ? -1 : 1) * hump(t, T - 30, T + 250), 0), dodge = hump(t, RUSH[0][0], RUSH[0][1] + 60) + hump(t, RUSH[1][0], RUSH[1][1] + 60), smug = hold(t, 1560, 1700, 1960, 2040) + hold(t, 2380, 2520, HOME[0] - 60, HOME[0]), y0 = -(13 * hop + 24 * dodge) * k;
    shade(w, me.x + side[0] * q, me.y + side[1] * q, -y0 * .8); tw.draw(g, { x: side[0] * q + dir * 15 * k + ux * 7 * k * hold(t, 100, 300, 1100, 1240), y: side[1] * q + y0 + uy * 7 * k * hold(t, 100, 300, 1100, 1240), r: dir * 8 + smug * 5 * Math.sin(t / 95), sx: 1 + .04 * smug, sy: 1 - .05 * smug * Math.abs(Math.sin(t / 95)) });
    HOP.forEach((T, i) => one('h' + i, t >= T + 220, () => dust(w, me.x + dir * 10, me.y + me.h * .45, me.w * .3, 4))); RUSH.forEach((r, i) => one('m' + i, t >= r[1], () => { const x = me.x + (i ? side[0] : 0), y = me.y + (i ? side[1] : 0); dust(w, x, y + me.h * .3, me.w * .45, 13); spray(F, x, y, 0, Math.PI, 12, 200 * k, 'steel'); }));
    if (!alone && t > 640 && t < RUSH[1][0]) for (let i = times(.35); i--;) F.puff('snd', p.x + rnd(-.35, .35) * p.w, p.t, rnd(-10, 10), rnd(-70, -30), 4, rnd(10, 18) * k, .5, { a: .5 });
    one('home', t >= HOME[1], () => tw.put(.35));
  } };
});

/** Жила от точки к точке: провисает, по ней бегут волны. @param {CanvasRenderingContext2D} g @param {P} a @param {P} b @param {number} al @param {number} sag @param {(u: number) => number} wob сдвиг поперёк @param {(u: number) => number} [lit] где светится @param {number} [to] */
function vein(g, a, b, al, sag, wob, lit = () => 0, to = 1) {
  if (al <= .01) return; const dx = b[0] - a[0], dy = b[1] - a[1], D = Math.hypot(dx, dy) || 1, N = 48, at0 = (/** @type {number} */ u) => { const m = wob(u); return /** @type {P} */ ([a[0] + dx * u - dy / D * m, a[1] + dy * u + dx / D * m + Math.sin(u * Math.PI) * sag]); };
  g.save(); g.lineCap = 'butt'; for (let i = 0; i < N * to; i++) { const u = i / N, [x, y] = at0(u), [X, Y] = at0(Math.min(to, (i + 1) / N)), q = clamp(lit(u)); for (const [W, c] of /** @type {[number, string][]} */ ([[6 + 9 * q, `rgba(120, 255, 176, ${al * (.1 + .3 * q)})`], [2.6 + 1.6 * q, `rgba(38, 74, 58, ${al})`], [1.1 + 1.6 * q, `rgba(${Math.round(150 + 100 * q)}, 255, ${Math.round(200 + 40 * q)}, ${al * (.65 + .35 * q)})`]])) { g.strokeStyle = c; g.lineWidth = W; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); } } g.restore();
}
/** Скол: правый нижний угол плитки, неровный. Точки от середины плитки. @param {Tile} me @returns {P[]} */
const chip = ({ w: W, h: H }) => { const a = Math.min(W * .26, 52), b = H * .72, x = W / 2, y = H / 2; return [[x, y - b], [x - a * .2, y - b * .86], [x - a * .34, y - b * .6], [x - a * .62, y - b * .5], [x - a * .7, y - b * .2], [x - a, y], [x, y]]; };
/** Нарисовать только скол или всё, кроме него. @param {CanvasRenderingContext2D} g @param {ReturnType<typeof twin>} tw @param {Tile} me @param {P[]} l @param {boolean} only @param {Pose} q @param {number} [a] */
function broken(g, tw, me, l, only, { x = 0, y = 0, r = 0, sx = 1, sy = 1 }, a = 1) { if (tw.pic) at(g, me.x + x, me.y + y, r * Math.PI / 180, sx, sy, () => { g.globalAlpha *= a; g.beginPath(); if (!only) g.rect(-me.w, -me.h, me.w * 2, me.h * 2); l.forEach(([X, Y], i) => (i ? g.lineTo(X, Y) : g.moveTo(X, Y))); g.closePath(); g.save(); g.clip('evenodd'); g.drawImage(/** @type {HTMLCanvasElement} */ (tw.pic), -me.w / 2, -me.h / 2, me.w, me.h); g.restore(); g.beginPath(); l.slice(0, -1).forEach(([X, Y], i) => (i ? g.lineTo(X, Y) : g.moveTo(X, Y))); g.lineJoin = 'round'; g.lineWidth = 2.6; g.strokeStyle = 'rgba(120, 255, 176, .3)'; g.stroke(); g.lineWidth = 1; g.strokeStyle = 'rgba(206, 255, 224, .85)'; g.stroke(); }); }
/** Середина скола. @param {P[]} l @returns {P} */
const mid = (l) => [l.reduce((a, q) => a + q[0], 0) / l.length, l.reduce((a, q) => a + q[1], 0) / l.length];

/** @type {Way} */
const token = timed((w) => {
  const { S, F, hi: g, me, k } = w, tw = twin(w, me), p = foe(w, 150 * k), l = chip(me), c = mid(l), CR = [120, 640], TEAR = 700, FLY = [860, 1620], BEAT = [1780, 2100, 2420], END = 3060, one = once(), ex = p.x - me.x - c[0], ey = p.y - me.y - c[1], home = /** @type {P} */ ([me.x + c[0], me.y + c[1]]);
  return { ms: END, begin() { tw.take(); if (p.el !== me.el) go(w, p, FLY[1] - 40, END, (t) => { const z = ring(t - FLY[1], 130, 42) * (t > FLY[1] ? 1 : 0), b = BEAT.reduce((a, T) => a + hump(t, T, T + 200), 0); return { y: 5 * z, sx: 1 + .025 * b, sy: 1 - .05 * z + .05 * b }; }, 60); }, step(t) {
    if (!tw.away) return; const cr = seg(t, CR), pull = hump(t, CR[1] - 80, TEAR + 160), f = both(seg(t, FLY)), x = ex * f + 5 * part(t, TEAR, TEAR + 120), y = ey * f - Math.sin(f * Math.PI) * 44 * k + 6 * part(t, TEAR, TEAR + 120), grow = both(part(t, 2280, END - 120)), pulse = BEAT.reduce((a, T) => a + hump(t, T, T + 220), 0), fade = 1 - part(t, 2560, END - 60), sh = Math.sin(t / 12) * 1.6 * cr * (t < TEAR ? 1 : 0);
    if (t < TEAR) { tw.draw(g, { x: sh, r: .4 * sh }); g.save(); g.translate(me.x + sh, me.y); const n = Math.max(2, Math.ceil(cr * (l.length - 1))); for (const [W, s] of /** @type {[number, string][]} */ ([[4, 'rgba(6, 4, 10, .8)'], [1.4, 'rgba(170, 255, 206, .9)']])) { g.beginPath(); l.slice(0, n).forEach(([X, Y], i) => (i ? g.lineTo(X, Y) : g.moveTo(X, Y))); g.lineWidth = W * Math.min(1, cr * 3); g.strokeStyle = s; g.stroke(); } g.restore(); } else {
      broken(g, tw, me, l, false, { x: -4 * pull, r: -1.6 * pull });
      // на сколе подрастает новый уголок
      if (grow > 0) { g.save(); g.translate(home[0] + 8 * (1 - grow), home[1] + 8 * (1 - grow)); g.scale(grow, grow); g.translate(-home[0], -home[1]); broken(g, tw, me, l, true, {}, .35 + .65 * grow); g.restore(); }
      const a = 1 - part(t, 2640, END - 40), z = 1 + .16 * Math.sin(f * Math.PI) + .1 * pulse; vein(g, home, [home[0] + x, home[1] + y], fade * part(t, TEAR, TEAR + 60), 26 * k * part(t, FLY[0], FLY[1]) * (1 - .5 * pulse), (u) => Math.sin(u * 14 - t / 70) * 3 * k * (1 - f) + Math.sin(u * 9 - t / 50) * 2 * k * pulse, (u) => BEAT.reduce((s, T) => s + Math.exp(-(((t - T) / 260 - u) ** 2) * 60), 0));
      if (a > 0) { g.save(); g.translate(home[0] + x, home[1] + y); g.scale(z, z); g.rotate(f * .5 + .05 * Math.sin(t / 90)); g.translate(-home[0], -home[1]); broken(g, tw, me, l, true, {}, a); g.restore(); F.light(g, home[0] + x, home[1] + y, 46 * k, (.3 + .3 * pulse) * a, '120, 255, 176'); }
    }
    one('tear', t >= TEAR, () => { for (let i = 16; i--;) F.shard(home[0] + rnd(-20, 6), home[1] + rnd(-16, 10), rnd(-90, 130), rnd(-120, 60), rnd(1.6, 4) * k, ['#8f7fa6', '#4b4160', '#baffd6']); }); one('on', t >= FLY[1], () => dust(w, p.x, p.y + p.h * .3, p.w * .25, 7)); one('home', t >= END - 20, () => tw.put(.35));
  } };
});

/** @type {Way} */
const whisper = timed((w) => {
  const { S, F, hi: g, me, k } = w, tw = twin(w, me), p = other(w, 230 * k), a = /** @type {P} */ ([me.x + me.w * (p.x > me.x ? .3 : -.3), me.y]), b = /** @type {P} */ ([p.x, p.y]), GO = [640, 980, 1320], WAY = 760, END = 2900, one = once(), l = chip(me), c = mid(l);
  return { ms: END, begin() { tw.take(); if (p.el !== me.el) go(w, p, GO[0] + WAY - 40, END, (t) => { const q = GO.reduce((s, T) => s + (t > T + WAY ? ring(t - T - WAY, 170, 26) : 0), 0), hear = hold(t, GO[2] + WAY, GO[2] + WAY + 180, END - 420, END - 60); return { x: 2.6 * q, r: 1.5 * q + 4 * hear * (p.x > me.x ? -1 : 1), sy: 1 + .04 * hear }; }, 100); }, step(t) {
    const on = both(part(t, 80, 560)), off = 1 - both(part(t, END - 420, END - 60)), D = Math.hypot(b[0] - a[0], b[1] - a[1]), speak = GO.reduce((s, T) => s + hump(t, T - 120, T + 120), 0);
    // волна бежит по натянутой жиле: впереди резко, за ней хвост
    const at0 = (/** @type {number} */ u) => GO.map((T) => ((t - T) / WAY - u) * D / (34 * k)), wave = (/** @type {number} */ u) => at0(u).reduce((s, z) => s + (z > -1.5 && z < 9 ? Math.exp(-((z - 1.4) ** 2) * .28) * Math.sin(z * 2.2) : 0), 0) * 8 * k * Math.sin(Math.min(1, u * 8) * Math.PI / 2) * Math.sin(Math.min(1, (1 - u) * 8) * Math.PI / 2);
    vein(g, a, b, .95 * off, 20 * k * (1 - on) + 3, wave, (u) => at0(u).reduce((s, z) => s + Math.exp(-((z - 1.4) ** 2) * .22), 0), on);
    // сувенир на той плитке: тот самый уголок
    if (tw.pic && on > .9) { const z = 1 + GO.reduce((s, T) => s + .22 * hump(t, T + WAY, T + WAY + 260), 0); g.save(); g.translate(b[0], b[1]); g.scale(z, z); g.rotate(.5); g.translate(-me.x - c[0], -me.y - c[1]); broken(g, tw, me, l, true, {}, off * part(on, .9, 1)); g.restore(); F.light(g, b[0], b[1], 42 * k, .3 * off, '120, 255, 176'); }
    if (tw.away) tw.draw(g, { sx: 1 + .035 * speak, sy: 1 + .07 * speak, r: .8 * Math.sin(t / 24) * speak }); GO.forEach((T, i) => one(i, t >= T + WAY, () => { for (let j = 9; j--;) F.dot('s', b[0], b[1], rnd(-120, 120), rnd(-120, 60), { ramp: [[.4, '#eafff2'], [1, '#5fd894']], r: rnd(.7, 1.6), life: rnd(.3, .7), drag: 2 }); })); one('home', t >= END - 20, () => tw.put(.15)); void S;
  } };
});

/** @type {Way} */
const trance = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, tw = twin(w, me), p = other(w, 220 * k), a = /** @type {P} */ ([me.x, me.y]), b = /** @type {P} */ ([p.x, p.y]), DARK = [100, 820], GO = [900, 1640], SNAP = 2560, END = 3260, one = once(), l = chip(me), c = mid(l), e = /** @type {P} */ ([p.x + p.w * .3, p.y]), R0 = Math.max(me.w, 150) * .62;
  return { ms: END, begin() { tw.take(); if (p.el !== me.el) go(w, p, GO[1] - 60, SNAP + 300, (t) => { const h = hold(t, GO[1] - 40, GO[1] + 220, SNAP - 60, SNAP + 280); return { sx: 1 + .05 * h, sy: 1 + .07 * h }; }, 40); }, step(t) {
    const dk = hold(t, DARK[0], DARK[1], SNAP + 60, END - 60), q = both(seg(t, GO)), x = mix(a[0], b[0], q), y = mix(a[1], b[1], q), r = mix(R0, Math.max(p.w, 150) * .95, q) * (1 + .03 * Math.sin(t / 190)), blind = hold(t, DARK[1] - 200, GO[0] + 300, SNAP, END - 100);
    // чувства ушли в сувенир: весь лист погас, кроме места, где он лежит
    g.save(); const s = g.createRadialGradient(x, y, r * .45, x, y, r * 1.25); s.addColorStop(0, 'rgba(8, 9, 18, 0)'); s.addColorStop(.55, `rgba(8, 9, 18, ${.42 * dk})`); s.addColorStop(1, `rgba(8, 9, 18, ${.9 * dk})`); g.fillStyle = s; g.fillRect(v.l - 40, v.t - 40, v.w + 80, v.h + 80); g.restore();
    if (tw.away) { g.save(); g.globalAlpha = 1; tw.draw(g, { sy: 1 - .06 * blind, y: 3 * blind }); if (blind > 0) { g.fillStyle = `rgba(10, 11, 20, ${.72 * blind})`; g.beginPath(); g.roundRect(me.l, me.t, me.w, me.h, 9); g.fill(); } g.restore(); }
    const cut = part(t, SNAP, SNAP + 260), al = part(t, 300, 800) * (1 - part(cut, .6, 1)); if (!cut) vein(g, a, e, al, 14 * k, (u) => Math.sin(u * 11 - t / 110) * 2.4 * k, (u) => Math.exp(-((q - u) ** 2) * 90) * (q > 0 && q < 1 ? 1 : 0) + .35); else for (const [o, d] of /** @type {[P, P][]} */ ([[a, e], [e, a]])) vein(g, o, [mix(o[0], d[0], .5 * (1 - out(cut, 2))), mix(o[1], d[1], .5 * (1 - out(cut, 2))) + 40 * cut], al, 20 * cut, (u) => Math.sin(u * 9 + t / 30) * 9 * k * u, () => .4);
    F.light(lo, x, y, r * 1.2, .34 * dk, '150, 255, 200');
    if (tw.pic && t < SNAP + 160) { g.save(); g.translate(b[0] + p.w * .3, b[1]); g.rotate(.5); g.translate(-me.x - c[0], -me.y - c[1]); broken(g, tw, me, l, true, {}, part(t, 200, 500) * (1 - part(t, SNAP, SNAP + 160))); g.restore(); }
    if (q >= 1 && t < SNAP) for (let i = times(.5); i--;) F.dot('s', b[0] + rnd(-.5, .5) * p.w, b[1] + rnd(-.5, .5) * p.h, 0, rnd(-26, -8), { ramp: [[.5, '#dcffe9'], [1, '#6fcf9c']], r: rnd(.6, 1.3), life: rnd(.6, 1.1), drag: .4, len: .002 });
    one('snap', t >= SNAP, () => { const X = b[0] + p.w * .3; for (let i = 26; i--;) F.puff(i % 3 ? 'dust' : 'fey', X, b[1], rnd(-90, 90), rnd(-90, 30), 4, rnd(8, 18) * k, rnd(.5, 1), { a: .7 }); for (let i = 14; i--;) F.shard(X, b[1], rnd(-120, 120), rnd(-90, 90), rnd(1.4, 3.6) * k, ['#8f7fa6', '#4b4160', '#baffd6']); }); one('home', t >= END - 30, () => tw.put(.3)); void S;
  } };
});

/** Металл предка: тень и свет тумана, искра. @type {Record<string, [number[], number[]]>} */
const HAZE = { brass: [[.4, .3, .12], [1, .87, .52]], bronze: [[.3, .19, .1], [.86, .62, .38]], copper: [[.36, .15, .08], [1, .63, .44]], gold: [[.44, .3, .05], [1, .84, .4]], silver: [[.33, .37, .45], [.95, .98, 1]] };
/** Те, на кого выдохнули: ближние в эту сторону, хотя бы двое. @param {World} w @param {number} A @param {number} n */
const ahead = (w, A, n) => { const l = near(w, w.me, 14), hit = l.filter((p) => within(p.x - w.me.x, p.y - w.me.y, A, .72)); return (hit.length >= 2 ? hit : l).slice(0, n); };
/** Куда дохнуть: к середине поля. @param {World} w */
const aim = (w) => { const { me, view: v } = w, l = cards(w), x = l.reduce((a, p) => a + p.x, 0) / (l.length || 1), y = l.reduce((a, p) => a + p.y, 0) / (l.length || 1); return Math.hypot(x - me.x, y - me.y) < 30 ? Math.atan2(v.y - me.y, v.x - me.x || 1) : Math.atan2(y - me.y, x - me.x); };
/** @type {Way} */
const stupor = timed((w) => {
  ready(FUME);
  const { S, F, hi: g, me, view: v, k, f } = w, A = aim(w), ux = Math.cos(A), uy = Math.sin(A), L = ahead(w, A, w.f > 1.4 ? 7 : 5), sky = HAZE[w.opts?.kin] || HAZE.gold, GO = 620, END = 3500, one = once(), far = Math.max(90 * k, ...L.map((p) => Math.hypot(p.x - me.x, p.y - me.y))) + 30 * k;
  return { ms: END, begin() {
    go(w, me, 0, 1700, (t) => { const b = hump(t, 60, GO + 60), q = hold(t, GO, GO + 80, 1240, 1500); return { x: -ux * 8 * k * b + ux * 9 * k * q + Math.sin(t / 19) * q, y: -uy * 8 * k * b + uy * 9 * k * q, sx: 1 + .05 * b, sy: 1 + .12 * b - .05 * q }; }, 90);
    for (const p of L) { const D = Math.hypot(p.x - me.x, p.y - me.y), T = GO + 260 + D * 1.7 / f, s = p.x > me.x ? 1 : -1; go(w, p, T, END, (t) => { const d = hold(t, T, T + 620, END - 520, END - 60), nod = hump(t, T, T + 260) - hump(t, T + 220, T + 480); return { x: s * 5 * k * d, y: p.h * .15 * d, r: s * (7.5 * d + 2.6 * nod), sx: 1 - .02 * d, sy: 1 - .15 * d - .05 * nod }; }, 100); S.move(p.el, [{ filter: 'none' }, { filter: 'brightness(.62) saturate(.45)', offset: .3 }, { filter: 'brightness(.62) saturate(.45)', offset: .8 }, { filter: 'none' }], { delay: T, duration: END - T }); }
  }, step(t) {
    // тяжёлый туман выкатывается, расползается и оседает вниз
    const fr = (far + 60 * k) * out(part(t, GO, GO + 1000), 1.7), thin = both(part(t, 2000, END - 120)); if (t > GO && thin < 1) put(g, FUME, v.l, v.t, v.w, v.h, .6, { C: [me.x - v.l, me.y - v.t], D: [ux, uy], FR: fr, HA: .82, THIN: thin, SINK: part(t, 1400, 2600), t: t / 1000, DK: sky[0], LT: sky[1], AL: .95, Z: k });
    if (t > GO && t < 1500) for (let i = times(1.2 * f); i--;) { const a = A + rnd(-.4, .4), V = rnd(120, 380) * k; F.dot('s', me.x + ux * me.w * .3, me.y + uy * me.h * .4, Math.cos(a) * V, Math.sin(a) * V, { ramp: [[.4, '#ffffff'], [1, `rgb(${sky[1].map((c) => Math.round(c * 230)).join()})`]], r: rnd(.6, 1.5), life: rnd(.5, 1.1), fall: 90, drag: 1.4, len: .01 }); }
    // искры металла медленно падают на обмякших
    if (t > 1300 && t < 2700) for (let i = times(.5 * f); i--;) { const p = L[Math.floor(rnd(0, L.length))]; if (p) F.dot('s', p.x + rnd(-.5, .5) * p.w, p.t - 12, rnd(-6, 6), rnd(12, 34), { ramp: [[.5, '#fffdf2'], [1, `rgb(${sky[1].map((c) => Math.round(c * 200)).join()})`]], r: rnd(.5, 1.2), life: rnd(.7, 1.2), drag: .3, len: .002 }); }
    one('go', t >= GO, () => dust(w, me.x, me.y + me.h * .4, me.w * .4, 8));
  } };
});
/** @type {Way} */
const repel = timed((w) => {
  ready(ROAR);
  const { S, F, hi: g, me, view: v, k, f } = w, A = aim(w), ux = Math.cos(A), uy = Math.sin(A), L = ahead(w, A, w.f > 1.4 ? 8 : 6), sky = HAZE[w.opts?.kin] || HAZE.gold, GO = 640, END = 3100, one = once(), hue = `rgb(${sky[1].map((c) => Math.round(c * 235)).join()})`;
  return { ms: END, begin() {
    go(w, me, 0, 1500, (t) => { const b = both(part(t, 40, GO - 40)) * (1 - part(t, GO, GO + 50)), q = t > GO ? ring(t - GO, 170, 60) : 0; return { x: -ux * (9 * b + 15 * q) * k, y: -uy * (9 * b + 15 * q) * k, sx: 1 + .06 * b, sy: 1 + .15 * b - .1 * q }; }, 100);
    for (const p of L) { const dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, X = dx / D, Y = dy / D, T = GO + 20 + D * .55 / f, d0 = roomFor(w, p, X, Y, (70 + 40 * Math.exp(-D / 200)) * k), s = X >= 0 ? 1 : -1; go(w, p, T, END, (t) => { const q = out(part(t, T, T + 360), 2.6) * (1 - both(part(t, 2260, END - 60))), fall = inn(part(t, T + 120, T + 400), 1.6) * (1 - both(part(t, 2140, 2560))), z = t > T + 400 ? ring(t - T - 400, 110, 38) : 0; return { x: X * d0 * q, y: Y * d0 * q - 16 * k * hump(t, T, T + 360) + p.h * .2 * fall, r: s * (13 * hump(t, T, T + 520) + 4 * fall), sx: 1 + .05 * fall, sy: 1 - .5 * fall - .07 * z }; }, 130); S.when(T + 400, () => dust(w, p.x + X * d0, p.y + Y * d0 + p.h * .4, p.w * .5, 9)); }
  }, step(t) {
    const u = t - GO; if (t < GO) for (let i = times(1.1 * f); i--;) { const a = A + rnd(-1, 1), r = rnd(70, 180) * k; F.dot('s', me.x + Math.cos(a) * r, me.y + Math.sin(a) * r, -Math.cos(a) * r * 2.6, -Math.sin(a) * r * 2.6, { ramp: [[.4, '#ffffff'], [1, hue]], r: rnd(.6, 1.4), life: .36, drag: 0, len: .04 }); }
    // стена воздуха идёт только туда, куда дохнули
    if (u > 0 && u < 900) { g.save(); g.beginPath(); g.moveTo(me.x - ux * 30, me.y - uy * 30); const R = Math.hypot(v.w, v.h); for (let i = 0; i <= 10; i++) { const a = A - .85 + .17 * i; g.lineTo(me.x + Math.cos(a) * R, me.y + Math.sin(a) * R); } g.closePath(); g.clip(); put(g, ROAR, v.l, v.t, v.w, v.h, .5, { C: [me.x - v.l, me.y - v.t], FR: u * 1.7 * f * k + 20, PW: 1.7 * (1 - part(u, 260, 760)), t: t / 1000, S: 8 }); g.restore(); }
    if (u > 0 && u < 260) for (let i = times(5 * f); i--;) { const a = A + rnd(-.72, .72), V = rnd(420, 1050) * k; F.puff(i % 3 ? 'snd' : 'dust', me.x + ux * me.w * .3, me.y + uy * me.h * .4, Math.cos(a) * V, Math.sin(a) * V, 10, rnd(30, 60) * k, rnd(.35, .65), { a: .55, drag: 2.2 }); F.dot('s', me.x, me.y, Math.cos(a) * V, Math.sin(a) * V, { ramp: [[.4, '#ffffff'], [1, hue]], r: rnd(.8, 1.9), life: rnd(.35, .7), drag: 1.4, len: .035 }); }
    one('go', t >= GO, () => { shove(S, me, { push: 7, far: 130 * k, list: rest(w, ...L) }); dust(w, me.x, me.y + me.h * .4, me.w * .5, 14); });
  } };
});

/** Дело → сцена и сколько она идёт (0 — знает сама). @type {Record<string, [Way, number]>} */
export const WAYS = {
  ...BODY, 'hammering-horns': [hammering, 3000], 'daunting-roar': [roar, 3000], shapechanger: [wax, 3080], 'shapechanger-2022': [wax, 3080], 'swiftstride-step': [sidestep, 2680], 'swiftstride-step-2022': [sidestep, 2680], 'rabbit-hop': [hare, 3320],
  'eerie-token': [token, 3060], 'eerie-token-word': [whisper, 2900], 'eerie-token-trance': [trance, 3260], taunt: [taunt, 3160], 'metallic-breath-weapon': [stupor, 3500], 'repulsion-breath': [repel, 3100],
};
