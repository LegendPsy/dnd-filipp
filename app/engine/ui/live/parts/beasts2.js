// ГОСТИ ЗАХОДА 2 БЕЗ РИСУНКОВ ЗВЕРЕЙ. Как видно того, кого не видно: trace.js; почему так: шапка trace.js и beasts1.js.
//
// СЦЕНАРИИ (причина, носитель, контакт, материал, последствие, возврат)
//  звериная связь — пришёл волк: следы на соседних, потом на своей. Понюхал, ткнулся носом. В следе и в плитке бьётся по сердцу, каждое
//    по-своему; сбились в один стук, и от общего удара качнуло соседей.
//  улучшение характеристики — чья сила, так и движется плитка:
//    медведь (выносливость) встал всей тяжестью, рыкнул, а она под ним уже не гнётся; бык (сила) дважды роет копытом соседнюю плитку,
//    разбегается и бьёт сбоку: полетела она, а от неё соседи; кошка (ловкость) перебежала по самым краям, не качнув ни одной, приземлилась
//    на угол, и плитка балансирует; лиса (ум) прошла мимо, вернулась по своим же следам и прыгнула вбок: следы кончаются, а она уже здесь.
//  дух зверя, суша и воздух — жёлудь упал, треснул; из трещины вышел волк: следы по листу и вой; или птица: воздух ударил вниз, плитки
//    накренились, перо легло последним.
//  призыв животных — из плитки разом вырвалась стая: у каждого свои следы и свой свет, круг по соседям и назад. Встали вокруг неё, отряхнулись.
//  страж природы, зверь — плитка тяжелеет и припадает, на ней проступают лапы, рык; рывок к соседней, на той остались три борозды от когтей.
//  скакун — следы копыт из света по плиткам, встал, выдохнул, поднялся на дыбы и ударил; плитка кланяется, следы уходят к «Призванным».
//  великий скакун — у каждого своя поступь: крылатый приходит ветром, садится с пером и уходит ветром; волк, саблезубый и носорог приходят
//    по плиткам, и чем тяжелее, тем глубже они проседают. Свет следов: небо, фея, преисподняя.
//  дрёма — стемнело, пришла кошка: лёгкие следы, круг на месте, мнёт плитку лапами, левой, правой. Легла: плитка просела, дышит и мурчит
//    мелкой дрожью, рядом задышали ещё две. Потянулась, спрыгнула, все бодро подскочили.
//  дух дракона — упал медальон, звёзды на нём вспыхнули и отстали от металла: созвездие дракона встало над листом, выдохнуло и нырнуло к
//    «Призванным».

import { part, mix, inn, out, both, rnd, clamp } from '../kit.js';
import { coat, foe } from '../holds/first.js';
import { STAR, dragonRise, starDragon } from '../star-dragon.js';
import { often, timed, times } from './circle1-draw.js';
import { at } from './druid-draw.js';
import { acorn } from './spells2b-draw.js';
import { medallion } from './spells5a-draw.js';
import { dent, footOf, hump, visit, weigh } from './trace.js';

/** @typedef {import('../holds/world.js').Scene} Scene */
/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('../ways.js').Way} Way */
/** @typedef {import('./trace.js').Foot} Foot */
/** Кого зовут. @param {any} o @param {string} no */
const whose = (o, no) => String([o?.creature].flat()[0] || no);
const GOLD = '255, 214, 120', TAU = Math.PI * 2;
/** Край плитки светится: сколько видно, решает a(t). @param {World} w @param {ReturnType<typeof visit>} V @param {number} T @param {number} end @param {string} rgb @param {(t: number) => number} a @param {Tile} [p] */
const rim = (w, V, T, end, rgb, a, p = w.me) => V.show(T, end, (_, t) => { const q = a(t); if (q > .01) V.on(p, t, () => { const g = w.hi; g.globalAlpha = q; coat(g, () => { g.beginPath(); g.roundRect(-p.w / 2 - 2, -p.h / 2 - 2, p.w + 4, p.h + 4, 11); }, [[9, `rgba(${rgb}, .2)`], [5, `rgba(${rgb}, .5)`], [1.8, '#fffdf2']]); }, false); });

/** @type {Scene} */
export const beastBond = timed((w) => {
  const V = visit(w), { F, lo, me, k } = w, d = V.side, way = V.road(2), T0 = V.walk('wolf', way, 80, 260, { last: me }) + (way.length ? 260 : 0), SNIFF = T0 + 260, NOSE = SNIFF + 420, BEAT = NOSE + 360, ONE = BEAT + 1000, ms = ONE + 1050, a = -d * .25;
  for (const s of [-1, 1]) V.step('wolf', me, d * .5 + s * .13, s * .3, a, T0 + (s > 0 ? 130 : 0), ms - T0 - 100);
  V.stand(T0, ms, .5); V.sniff(SNIFF, me, d * .12); V.nudge(NOSE, me, -d); V.nose(NOSE, NOSE + 420, me, d * .12);
  /** Стук-стук. @param {number} u */ const thump = (u) => { const q = ((u % 1) + 1) % 1; return hump(q, 0, .17) + .6 * hump(q, .22, .4); };
  const mine = (/** @type {number} */ t) => thump((t - ONE) / 520), his = (/** @type {number} */ t) => thump(t > ONE ? (t - ONE) / 520 : (t - ONE) / 350 + .5 * (1 - part(t, ONE - 200, ONE)));
  V.push(me, BEAT, ms - BEAT, (_, u) => { const b = mine(u + BEAT); return { sx: .02 * b, sy: .06 * b, b: .22 * b }; });
  // два сердца: в следе и в плитке
  V.show(BEAT, ms, (_, t) => { const on = both(part(t, BEAT, BEAT + 200)) * (1 - part(t, ms - 200, ms)), b = his(t) * on, one = part(t, ONE, ONE + 200); V.on(me, t, () => { for (const s of [-1, 1]) dent(w.hi, 'wolf', (d * .5 + s * .13) * me.w / 2, s * .3 * (me.h / 2 - 11 * k), (14 + 2.4 * b) * k, a, (.25 + .75 * b) * on, one > 0 ? '255, 150, 160' : '255, 190, 110'); }); F.light(lo, me.x + d * me.w * .25, me.y, (30 + 26 * b) * k, .5 * b, '255, 170, 120'); });
  rim(w, V, BEAT, ms, '255, 130, 150', (t) => mine(t) * (.35 + .65 * part(t, ONE, ONE + 120)));
  V.at(ONE, () => V.burst(me.x + d * me.w * .1, me.y, 18, 'pink', 170)); V.wave(ONE, me, 9, [me]); V.wave(ONE + 520, me, 6, [me]);
  return V.play(ms, '255, 150, 165');
});

/** @type {Record<string, (w: World, V: ReturnType<typeof visit>) => number>} */
const FORCE = {
  con(w, V) { // медведь: тяжесть есть, а плитка больше не гнётся
    const { me, k } = w, hx = me.x + V.side * me.w * .16, hy = me.t - 34 * k; V.road(1).forEach((p) => V.step('bear', p, -.2, 0, -.16, 80, 520, { rgb: GOLD })); V.step('bear', me, -.52, 0, -.12, 420, 1900, { rgb: GOLD }); V.step('bear', me, .52, 0, .12, 720, 1600, { rgb: GOLD }); V.stand(420, 1240, 1.1);
    V.breath(960, hx, hy, V.side); V.push(me, 1240, 700, (q) => ({ sx: .05 * Math.sin(q * Math.PI), sy: .1 * Math.sin(q * Math.PI), b: .3 * Math.sin(q * Math.PI) })); V.roar(1300, 520, .9); V.shout(1300, 380, hx, hy); V.jump(1980, me, .8); V.at(1980, () => { V.dust(me.x, me.t + me.h, me.w, 16); V.burst(me.x, me.t + me.h, 20, 'gold', 260); }); return 2500;
  },
  str(w, V) { // бык: роет копытом, разбег, удар в бок
    const { me, k } = w, d = -V.side, p = V.all.filter((q) => V.dist(q) > 60).sort((a, b) => V.dist(a) - V.dist(b))[0] || me, a = Math.atan2(me.y - p.y, me.x - p.x) + Math.PI / 2, HIT = 1500, dx = (me.x - p.x) / V.dist(p) || 0, dy = (me.y - p.y) / V.dist(p) || -1;
    for (const [i, T] of [120, 520].entries()) { V.step('split', p, i ? .16 : -.16, .1, a, T, 1100 - i * 300, { r: 1.3, rgb: GOLD }); V.push(p, T, 260, (q) => ({ x: -dx * 9 * Math.sin(q * Math.PI) * k, y: -dy * 6 * Math.sin(q * Math.PI) * k })); V.at(T + 60, () => { for (let j = 12; j--;) w.F.puff('dust', p.x, p.t + p.h * .8, -dx * rnd(60, 260), -dy * rnd(40, 200) - 30, 5 * k, rnd(12, 22) * k, rnd(.35, .6), { a: .7 }); }); }
    V.breath(900, p.x + dx * 20 * k, p.t - 8 * k, dx, 3); V.push(p, 1220, 240, (q) => ({ sy: -.12 * Math.sin(q * Math.PI), y: 5 * Math.sin(q * Math.PI) * k })); V.at(1300, () => V.dust(p.x, p.t + p.h, p.w, 16));
    V.push(me, HIT, 900, (_, u) => { const o = out(part(u, 0, 110), 2) * (1 - both(part(u, 380, 800))), z = part(u, 0, 110) * (1 - part(u, 300, 760)); return { x: dx * 30 * o * k, y: dy * 24 * o * k - 7 * hump(u, 0, 380) * k, r: (dx || 1) * 12 * z * Math.cos(u / 120), b: .5 * hump(u, 0, 260) }; }); V.wave(HIT + 90, { x: me.x + dx * 26 * k, y: me.y + dy * 20 * k }, 19, [me], 190);
    V.at(HIT, () => { const x = me.x - dx * me.w * .5, y = me.y - dy * me.h * .5; V.burst(x, y, 34, 'gold', 360); V.dust(x, y + me.h * .4, 90 * k, 16); }); for (const s of [-1, 1]) V.step('split', me, s * .24, 0, a, HIT + 420, 620, { r: 1.3, deep: .5, rgb: GOLD }); return 2500;
  },
  dex(w, V) { // кошка: бежит по краям, ни одна плитка не качнулась
    const { me, k } = w, way = V.road(4), T1 = 160 + way.length * 170 + 160; way.forEach((p, i) => { for (const s of [-1, 1]) V.step('cat', p, (i % 2 ? .5 : -.5) + s * .13, -.9, V.side * .9, 160 + i * 170 + (s > 0 ? 60 : 0), 900, { deep: 0, rgb: GOLD }); });
    const e = -V.side; for (const s of [-1, 1]) V.step('cat', me, e * .72 + s * .1, s * .3, 0, T1 + (s > 0 ? 40 : 0), 1500, { deep: 0, rgb: GOLD });
    // приземлилась на угол: плитка накренилась и балансирует, не падая
    V.push(me, T1, 1500, (q, u) => { const z = both(part(q, 0, .12)) * (1 - both(part(q, .78, 1))); return { r: e * (13 + 4 * Math.sin(u / 105)) * z, y: 6 * z * k, x: -e * 6 * Math.sin(u / 105) * z * k }; }); V.push(me, T1 + 1480, 420, (q) => ({ y: -15 * Math.sin(q * Math.PI) * k })); V.at(T1 + 1900, () => V.dust(me.x, me.t + me.h, me.w * .6, 5)); return T1 + 2050;
  },
  int(w, V) { // лиса путает след: туда, назад по своим же, прыжок вбок
    const { me, k } = w, way = V.road(3).reverse(), dt = 230, n = way.length, back = 160 + n * dt + 160; V.walk('wolf', [...way].reverse(), 120, dt, { r: .8, deep: .35, rgb: GOLD, stay: 1900 });
    way.slice(0, -1).forEach((p, i) => { V.at(back + i * 190, () => V.burst(p.x, p.y, 9, 'gold', 90)); V.push(p, back + i * 190, 240, (q) => ({ y: 3 * Math.sin(q * Math.PI) * k })); });
    const T1 = back + Math.max(0, n - 1) * 190 + 420, d = V.side; for (const s of [-1, 1]) V.step('wolf', me, -d * .5 + s * .13, s * .3, d * 1.2, T1 + (s > 0 ? 60 : 0), 1000, { r: .85, deep: .4, rgb: GOLD }); V.show(T1 - 60, T1 + 200, () => { for (let i = times(2); i--;) w.F.spark(me.x - d * me.w * .5 + rnd(-10, 10), me.y + rnd(-14, 14), d * rnd(30, 200), rnd(-80, 30), 'gold', { life: rnd(.2, .45) }); });
    // склонила голову в одну сторону, в другую: поняла
    V.push(me, T1 + 300, 820, (q) => ({ r: d * 9 * Math.sin(both(q) * TAU), y: -4 * Math.sin(q * Math.PI) * k })); V.at(T1 + 1100, () => V.burst(me.x, me.t, 20, 'gold', 170)); return T1 + 1350;
  },
};
/** @type {Scene} */
export const enhance = timed((w) => { const V = visit(w), ms = FORCE[w.opts?.way || 'con'](w, V); rim(w, V, ms - 950, ms, GOLD, (t) => both(part(t, ms - 950, ms - 650))); return V.play(ms, GOLD); });

/** @type {Scene} */
export const spiritBeast = timed((w) => {
  const V = visit(w), { S, F, hi: g, me, view: v, k } = w, air = /air/.test(whose(w.opts, 'land')), RGB = air ? '190, 226, 255' : '170, 240, 150', s = 24 * k, X = me.x, Y = me.t + me.h * .3 - s, HIT = 260, HIT2 = 560, CRACK = [820, 1000], BORN = 1080; void S;
  V.push(me, HIT, 420, (_, u) => ({ y: 8 * weigh(u) * k, sy: -.09 * Math.max(0, weigh(u)) })); V.push(me, HIT2, 300, (_, u) => ({ y: 4 * weigh(u) * k })); V.wave(HIT, me, 7, [me]); V.at(HIT, () => V.dust(X, Y + s, 40 * k, 12)); V.at(HIT2, () => V.dust(X, Y + s, 30 * k, 5));
  V.show(0, CRACK[1] + 260, (_, t) => { const y = t < HIT ? mix(v.t - 40 * k, Y, inn(part(t, 0, HIT), 1.7)) : t < HIT2 ? Y - Math.sin(part(t, HIT, HIT2) * Math.PI) * 44 * k : Y, sh = t > HIT2 + 80 && t < CRACK[0] ? Math.sin(t / 9) * 2 : 0; g.save(); g.globalAlpha = 1 - part(t, CRACK[1], CRACK[1] + 240); g.translate(X + sh, y); g.rotate(t < HIT2 ? (t - HIT2) / 130 : 0); acorn(g, s, out(part(t, CRACK[0], CRACK[1]), 1.8)); g.restore(); F.light(g, X, y, 46 * k, .8 * hump(t, CRACK[0], CRACK[1] + 260), RGB); });
  V.at(CRACK[0], () => V.burst(X, Y, 30, air ? 'ice' : 'heal', 240));
  let end; if (air) { V.flap(BORN, me, 1.2); V.flap(BORN + 330, me, 1.1); V.push(me, BORN, 900, (q) => ({ y: 7 * Math.sin(q * TAU * 1.5) * (1 - q) * k, rx: -16 * Math.sin(q * TAU * 1.5) * (1 - q) })); V.fly(BORN + 560, 1050, { pow: 1.2, from: -V.side, rgb: RGB }); V.plumes(BORN + 300, 2, me, RGB); end = BORN + 1700; V.enter(end - 160, 'ice'); } else {
    for (const m of [-1, 1]) V.step('wolf', me, m * .2, m * .3, V.side * .5, BORN + (m > 0 ? 140 : 0), 1000, { r: 1.15, rgb: RGB, m: 'fey' }); V.stand(BORN, BORN + 1000, .7); V.shout(BORN + 380, 420, me.x + V.side * 26 * k, me.t - 24 * k); V.roar(BORN + 380, 560, .7); end = V.leave('wolf', BORN + 1060, { n: 3, dt: 220, rgb: RGB, ramp: 'heal', m: 'fey' });
  }
  return V.play(end, RGB);
});

/** @type {Scene} */
export const packOfBeasts = timed((w) => {
  const V = visit(w), { me, k } = w, kinds = /** @type {Foot[]} */ (['wolf', 'split', 'cat', 'bird']), RGB = ['170, 240, 140', '255, 214, 130', '160, 214, 255', '236, 190, 255'], near = V.all.filter((p) => V.dist(p) < 300 * k).sort((a, b) => Math.atan2(a.y - me.y, a.x - me.x) - Math.atan2(b.y - me.y, b.x - me.x)), n = near.length, OUT = 320, dt = 215; let last = OUT + 900;
  V.push(me, 0, OUT, (q, u) => ({ x: Math.sin(u / 11) * 2.4 * q, sy: -.09 * q })); V.push(me, OUT, 420, (_, u) => ({ y: -10 * weigh(u) * k })); V.at(OUT, () => { V.burst(me.x, me.y, 34, 'heal', 330); V.dust(me.x, me.t + me.h, me.w, 14); }); V.wave(OUT, me, 12, [me]);
  // четыре дороги: каждая уходит в свою сторону и возвращается по кругу
  kinds.forEach((kind, i) => { if (!n) return; const way = Array.from({ length: Math.min(4, n) }, (_, j) => near[(Math.floor(i * n / 4) + (i % 2 ? -j : j) + n * 4) % n]), T = OUT + 60 + i * 90, E = V.walk(kind, [...new Set(way)], T, dt, { rgb: RGB[i], last: me, stay: 620, deep: .9, m: 'fey' }); last = Math.max(last, E + dt); });
  kinds.forEach((kind, i) => V.step(kind, me, [-.68, -.24, .24, .68][i], i % 2 ? .3 : -.3, [.5, .15, -.15, -.5][i], last + i * 110, 1000, { rgb: RGB[i], deep: .6, m: 'fey' })); V.stand(last, last + 1000, .6); const SHAKE = last + 640; V.push(me, SHAKE, 420, (q, u) => ({ r: Math.sin(u / 22) * 3 * (1 - q), x: Math.sin(u / 17) * 3 * (1 - q) })); V.at(SHAKE, () => V.burst(me.x, me.t, 26, 'heal', 260));
  return V.play(last + 1080, RGB[0]);
});

/** Когти прошли по плитке: три борозды. @param {World} w @param {ReturnType<typeof visit>} V @param {Tile} p @param {number} T @param {number} end @param {number} d @param {string} [rgb] */
export const gouge = (w, V, p, T, end, d, rgb) => V.show(T, end + 400, (_, t) => { const g = w.hi, q = part(t, T, T + 110), a = 1 - both(part(t, end, end + 400)); V.on(p, t, () => { for (const j of [-1, 0, 1]) { const u = clamp(q * 1.3 - (j + 1) * .15), X = (/** @type {number} */ z) => d * (z - .5) * p.w * .3 + j * 19 * w.k, Y = (/** @type {number} */ z) => (z - .5) * p.h * 1.02 - d * j * 2; if (u <= 0) continue; const m = X(u * .5), n = Y(u * .5), W = 4.6 * w.k; g.globalAlpha = a; g.beginPath(); g.moveTo(X(0), Y(0)); g.quadraticCurveTo(m + W, n - d * W * .5, X(u), Y(u)); g.quadraticCurveTo(m - W, n + d * W * .5, X(0), Y(0)); g.closePath(); if (rgb) { g.shadowColor = `rgb(${rgb})`; g.shadowBlur = 12; } g.fillStyle = 'rgba(9, 7, 13, .9)'; g.fill(); g.shadowBlur = 0; g.lineWidth = 1.1; g.strokeStyle = rgb ? `rgb(${rgb})` : 'rgba(255, 236, 206, .8)'; g.stroke(); } }); });

/** @type {Scene} */
export const wildGuardian = timed((w) => {
  const V = visit(w), { me, k } = w, p = foe(w, 60), D = V.dist(p), dx = (p.x - me.x) / D, dy = (p.y - me.y) / D, d = Math.sign(dx) || 1, ROAR = 780, LEAP = 1420, CUT = LEAP + 170, ms = 2700, L = p.el === me.el ? 0 : D * .42;
  V.step('wolf', me, -.52, 0, -.14, 160, ms - 500, { r: 1.45, rgb: '150, 220, 110' }); V.step('wolf', me, .52, 0, .14, 440, ms - 780, { r: 1.45, rgb: '150, 220, 110' }); V.stand(160, LEAP - 220, 1.1);
  V.breath(640, me.x + d * me.w * .2, me.t - 16 * k, d); V.roar(ROAR, 520, 1.1); V.shout(ROAR, 420, me.x + d * me.w * .2, me.t - 18 * k); V.push(me, LEAP - 240, 240, (q) => ({ x: -dx * 9 * both(q) * k, y: -dy * 9 * both(q) * k + 5 * q * k, sy: -.12 * q }));
  V.push(me, LEAP, 760, (_, u) => { const q = out(part(u, 0, 170), 2.2) * (1 - both(part(u, 330, 740))); return { x: dx * L * q - dx * 9 * k * (1 - part(u, 0, 60)), y: dy * L * q - 16 * hump(u, 0, 200) * k, r: d * 9 * hump(u, 0, 330), sx: .06 * hump(u, 0, 200) }; });
  gouge(w, V, p, CUT, CUT + 620, -d, '190, 240, 140'); V.push(p, CUT, 640, (_, u) => { const z = weigh(u); return { x: dx * 20 * z * k, y: dy * 12 * z * k + 4 * z, r: d * 7 * z }; }); V.at(CUT, () => { V.burst(p.x, p.y, 26, 'leaf', 300); V.dust(p.x, p.t + p.h, p.w, 12); }); V.wave(CUT, p, 9, [p, me]); V.at(LEAP + 740, () => V.dust(me.x, me.t + me.h, me.w, 10));
  rim(w, V, ROAR, ms, '150, 220, 110', (t) => both(part(t, ROAR, ROAR + 200)) * (.75 + .25 * Math.sin(t / 150))); return V.play(ms, '160, 226, 120');
});

/** Чем светится скакун из другого мира. @type {Record<string, [string, string, string]>} */
const REALM = { celestial: ['255, 226, 150', 'gold', 'rad'], fey: ['140, 240, 180', 'heal', 'fey'], fiend: ['255, 110, 60', 'fire', 'fire'] };
/** @type {Way} */
export const steedOfLight = timed((w) => {
  const V = visit(w), { me, k } = w, [rgb, ramp, m] = REALM[w.opts?.as] || REALM.celestial, kind = footOf(whose(w.opts, 'warhorse')), way = V.road(3), T1 = V.walk(kind, way, 100, 270, { rgb, last: me, stay: 1300, m }) + (way.length ? 270 : 0), REAR = T1 + 720, BOW = REAR + 540, GO = BOW + 580;
  for (const s of [-1, 1]) V.step(kind, me, s * .34, s * .22, V.side * .5, T1 + (s > 0 ? 130 : 0), REAR - T1 - 60, { rgb, m }); V.stand(T1, REAR - 200, .8); V.breath(T1 + 380, me.x + V.side * me.w * .24, me.t - 24 * k, V.side, 2.4);
  V.slam(kind, REAR, { pow: .85, stay: GO - REAR - 80, rgb, ramp, r: 1.15 }); V.push(me, BOW, 520, (q) => ({ rx: 34 * Math.sin(q * Math.PI), y: 5 * Math.sin(q * Math.PI) * k })); return V.play(V.leave(kind, GO, { n: 3, dt: 170, rgb, ramp, m }));
});
/** Кто как ходит: след, рост, тяжесть. @type {Record<string, [Foot, number, number]>} */
const GAIT = { pegasus: ['hoof', 1.1, .9], peryton: ['split', 1.05, .8], griffon: ['claw', 1.05, 1.1], dragonnel: ['claw', 1.2, 1.2], 'dire-wolf': ['wolf', 1.5, 1.2], rhinoceros: ['split', 1.7, 2.1], 'saber-toothed-tiger': ['cat', 1.9, 1.1] };
/** @type {Way} */
export const greatSteed = timed((w) => {
  const V = visit(w), { me, k } = w, id = whose(w.opts, 'pegasus'), [kind, r, deep] = GAIT[id] || [footOf(id), 1.2, 1], wing = /pegasus|griffon|peryton|dragonnel/.test(id), [rgb, ramp, m] = REALM[w.opts?.as] || REALM.celestial, hx = me.x + V.side * me.w * .2, hy = me.t - 28 * k, o = { r, deep, rgb, m };
  let T1; if (wing) { V.fly(60, 950, { pow: 1.3, rgb }); V.flap(820, me, 1); V.flap(1080, me, 1.2); T1 = 1300; if (id !== 'dragonnel') V.plumes(900, 2, me, rgb); } else { const way = V.road(3), dt = id === 'rhinoceros' ? 330 : 240; T1 = V.walk(kind, way, 100, dt, { ...o, last: me, stay: 900 }) + (way.length ? dt : 0); if (id === 'rhinoceros') way.forEach((p, i) => V.jump(100 + i * dt, p, .7)); }
  const CALL = T1 + 520, BOW = CALL + 620, GO = BOW + 600;
  V.step(kind, me, -.46, 0, -.1, T1, GO - T1 - 60, o); V.step(kind, me, .46, 0, .1, T1 + 110, GO - T1 - 170, o); V.stand(T1, GO, deep * .8); V.jump(T1, me, .5 * deep); V.breath(T1 + 260, hx, hy, V.side, 2.4);
  // голос: ржёт, рычит, трубит; потом кланяется
  V.roar(CALL, 460, .7 + .2 * deep); V.shout(CALL, 340, hx, hy, kind === 'hoof' || kind === 'split' ? 'fog' : 'snd'); V.push(me, BOW, 520, (q) => ({ rx: 32 * Math.sin(q * Math.PI), y: 4 * Math.sin(q * Math.PI) * k }));
  if (!wing) return V.play(V.leave(kind, GO, { n: 3, dt: id === 'rhinoceros' ? 240 : 190, ramp, ...o }));
  V.flap(GO, me, 1.2); V.flap(GO + 250, me, 1); V.push(me, GO, 520, (_, u) => ({ y: -9 * weigh(u) * k })); V.fly(GO + 260, 900, { pow: 1.1, from: -V.side, rgb }); V.enter(GO + 900, ramp); return V.play(GO + 1200);
});

/** @type {Way} */
export const catNap = timed((w) => {
  const V = visit(w), { F, lo, me, view: v, k } = w, d = -V.side, T1 = 480, KNEAD = [1020, 1160, 1300, 1440, 1580, 1720], LIE = 1880, WAKE = 3000, HOP = 3300, END = 3800, pals = V.all.slice().sort((a, b) => V.dist(a) - V.dist(b)).slice(0, 2);
  const dark = (/** @type {number} */ t) => .5 * both(part(t, 0, 500)) * (1 - both(part(t, WAKE, WAKE + 420)));
  V.show(0, WAKE + 420, (_, t) => { lo.fillStyle = `rgba(20, 16, 54, ${dark(t)})`; w.gaps(lo, () => lo.fillRect(v.l, v.t, v.w, v.h)); F.light(lo, me.x, me.y, me.w * .95, dark(t) * .7, '160, 150, 255'); });
  for (const p of V.all) V.push(p, 0, WAKE + 420, (_, u) => ({ b: -.7 * dark(u) * (pals.includes(p) ? .4 : 1) })); for (const p of [me, ...pals]) V.push(p, 0, 16, () => ({ b: 0 }));
  const RGB = '196, 186, 255', cat = { deep: .35, rgb: RGB }; V.road(1).forEach((p) => { for (const s of [-1, 1]) V.step('cat', p, s * .14, s * .3, d * .9, 200 + (s > 0 ? 90 : 0), 700, cat); });
  // обошла место кругом
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .6; V.step('cat', me, Math.cos(a) * .42, Math.sin(a) * .8, a + Math.PI, T1 + i * 120, 620, cat); }
  // мнёт лапами: левой, правой
  KNEAD.forEach((T, i) => { const s = i % 2 ? 1 : -1; V.step('cat', me, s * .13, -.35, s * .1, T, 330, { r: 1.25, deep: 0, rgb: RGB }); V.push(me, T, 260, (q) => ({ y: 4 * Math.sin(q * Math.PI) * k, r: s * 2.6 * Math.sin(q * Math.PI) })); });
  [me, ...pals].forEach((p, i) => { const T = LIE + i * 200; V.push(p, T, WAKE - T, (_, u) => { const q = both(part(u, 0, 260)) * (1 - both(part(u, WAKE - T - 160, WAKE - T))), b = Math.sin(u / 190); return { y: (5 + 1.6 * b) * q * k, sy: (-.07 + .045 * b) * q, sx: (.015 + .012 * b) * q, r: i ? (i % 2 ? 2.6 : -2.6) * q : 0, x: i ? 0 : Math.sin(u / 8) * .7 * q * (.5 + .5 * b) }; }); });
  V.show(LIE + 300, WAKE, () => { if (often(.09)) F.puff('fey', me.x + d * me.w * .3, me.t, d * rnd(6, 20), rnd(-34, -16), 3 * k, 10 * k, rnd(.5, .8), { a: .35 }); });
  V.push(me, WAKE, 300, (q) => ({ sx: .1 * Math.sin(q * Math.PI), sy: -.08 * Math.sin(q * Math.PI) })); for (const s of [-1, 1]) V.step('cat', me, -d * .75 + s * .08, s * .3, -d * 1.4, WAKE + 60, 220, { ...cat, r: 1.2, deep: 0 });
  V.away(1).forEach((p) => { for (const s of [-1, 1]) V.step('cat', p, s * .14, s * .3, 0, HOP + 160 + (s > 0 ? 80 : 0), 260, cat); });
  [me, ...pals].forEach((p, i) => V.push(p, HOP + i * 70, 340, (q) => ({ y: -(i ? 13 : 9) * Math.sin(q * Math.PI) * k, r: Math.sin(q * TAU) * 3, b: .25 * Math.sin(q * Math.PI) }))); return V.play(END);
});

/** @type {Scene} */
export const dragonSpirit = timed((w) => {
  const V = visit(w), { F, lo, hi: g, me, view: v, k } = w, kin = w.opts?.pick?.['spirit-family'] || 'gem', share = w.opts?.pick?.['spirit-share'], rgb = kin === 'metallic' ? STAR.gold : kin === 'gem' ? STAR.gem : STAR[share] || STAR.fire, m = ['fire', 'cold', 'elec', 'acid', 'poi', 'psy', 'necro', 'rad', 'force', 'snd'].includes(share) ? share : 'fire', R = 33 * k, X = me.x, Y = clamp(me.y, v.t + R + 6, v.t + v.h - R - 6), LAND = 380, REST = 760, GLOW = 900, RISE = 1250;
  V.push(me, LAND, 420, (_, u) => ({ y: 8 * weigh(u) * k })); V.wave(LAND, me, 9, [me]); V.at(LAND, () => V.dust(X, Y + R * .6, R * 2, 12)); const end = dragonRise(w, V, { m, rgb, T: RISE }), p = V.play(end, rgb), step = p.step;
  return { ...p, step(t, o) {
    const flat = t < LAND ? Math.cos(t / 48) : t < REST ? 1 - .16 * Math.sin(t / 26) * (1 - part(t, LAND, REST)) : 1, hop = Math.abs(Math.sin(part(t, LAND, LAND + 190) * Math.PI)) * 20 * k, glow = both(part(t, GLOW, RISE)) * (1 - part(t, RISE + 260, RISE + 700)), [mx, my, q] = w.pull(X, Y, o - 60), z = 1 - .92 * q, gone = 1 - part(t, RISE + 420, RISE + 800);
    if (q < 1 && gone > 0) { F.light(lo, mx, my, R * 2.6, .7 * glow, rgb); g.globalAlpha = gone; at(g, t < LAND ? mix(X + V.side * 150 * k, X, part(t, 0, LAND)) : mx, t < LAND ? mix(v.t - 60, Y, inn(part(t, 0, LAND), 1.5)) : my - hop, 0, z, z, () => { medallion(g, R, flat); g.scale(Math.max(.1, Math.abs(flat)), 1); const sc = R / 270; for (const [d, c, lit] of /** @type {[number, string, number][]} */ ([[1, '255, 226, 160', .8], [0, '62, 32, 10', 1]])) starDragon(g, 80 * sc, 95 * sc + d, sc, { rgb: c, cut: true, a: lit }); if (glow > .02) starDragon(g, 80 * sc, 95 * sc, sc, { rgb, a: glow }); }); g.globalAlpha = 1; }
    step.call(p, t, o);
  } };
});
