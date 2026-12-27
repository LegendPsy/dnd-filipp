// ЖРЕЦ, ЧАСТЬ ПЕРВАЯ: домены природы, обмана, магии, кузни. Остальное и закон части: cleric.js. Таблицы собирает cleric.js.
//
// СЦЕНАРИИ
//  очарование животных и растений — по верхним краям соседних плиток волной поднимаются травы и цветы и все клонятся к нажатой.
//    С двух сторон к ней выходят олень и кабан, сверху слетает сова; звери кланяются и прячутся за плитку.
//  ослабление стихий (за другого) — от нажатой к соседней по щели ползёт стебель, над соседней раскрывается лопух. В него бьют огонь,
//    лёд и разряд: лист прогибается, половина скатилась, половина капнула на плитку уже слабой. Лист сложился и ушёл.
//  ослабление стихий (ранили вас) — у полосы хитов встают пять листьев внахлёст. Удар: листья прогнулись, верхние сорвало,
//    остальные выпрямились и опали.
//  благословение обманщика — рука в мягкой перчатке легонько тронула соседнюю плитку. Та приподнялась на четырёх кошачьих лапах
//    и крадётся петлёй: следы гаснут за ней, никто не обернулся. Легла на место, будто и не вставала.
//  призыв двойника (держим) — из плитки вбок вышагнула вторая такая же. Как в игре в напёрстки, они трижды меняются местами.
//    Прилетела стрела, выбрала и прошла насквозь: по двойнику рябь, он расползся дымом.
//  плащ теней — у соседних плиток отрываются их тени, слетаются к нажатой и ложатся на неё, как ткань, одна поверх другой. Ткань
//    стянулась, под ней пусто: плитки не видно, мерцает один обвод. Тени соскользнули к хозяевам, плитка на месте.
//  магическое отречение — с нажатой соскакивает печать и катится по листу колесом; настигла соседнюю, легла на неё и заперлась
//    в три щелчка. С каждым ту отжимает прочь. Печать рассыпалась, соседняя вернулась.
//  благословение кузни, оружие — плитка раскалилась; молот бьёт трижды, она всё площе, искры веером. Закалка: пар, и по нижнему
//    краю пробежал блеск, как по лезвию.
//  благословение кузни, доспех — по краям плитки встают четыре стальные полосы, в углы и середины влетают раскалённые заклёпки, каждую
//    расплющивает удар. Прилетел камень и отскочил. Полосы остыли и вросли.
//  благословение ремесленника — в плитку сыплются монеты и тонут: внутри поднимается жидкий металл. Плитка наклонилась, струя
//    льётся в пустой воздух и наполняет невидимую форму: подсвечник. Остыл, звякнул о лист, прыгнул в плитку.
import { both, clamp, inn, mix, out, part, press, rnd, shove, warm } from '../kit.js';
import { above, behind, beyond, burst, crawl, dust, glide, near, once, pose, rest, ride, rim, rival, swell } from './sorcerer-craft.js';
import { spring, ribbon as band } from './sorcerer-draw.js';
import { often, timed, times } from './circle1-draw.js';
import { beast, creature, meadow, print } from './druid-draw.js';
import { hand } from './rogue-draw.js';
import { coin } from './spells2c-draw.js';
import { stone } from './spells1b-draw.js';
import { shaft } from './ranger-draw.js';
import { face, lap, lay, shade, stand } from './meta-draw.js';
import { other } from '../ways.js';
import { RAMP } from '../kit.js';
import { at, burdock, candelabra, hammer, hash, ink, poly, rivet, seal, TAU, wash } from './cleric-draw.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('../ways.js').Way} Way */
/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */

// ── ПРИРОДА ──

/** @type {Way} */
const charm = timed((w) => {
  const { S, F, lo, hi: g, me, k, view: v } = w, BOW = 860, HIDE = 1340, END = 1720, done = once(), s = 48 * k, foot = Math.min(me.t + me.h + 12 * k, v.t + v.h - 4), deer = beast('deer'), boar = beast('boar'), owl = creature('owl');
  const flora = near(w, 330 * k * Math.sqrt(w.f)).slice(0, 26).flatMap(({ p, d }, i) => Array.from({ length: p.w > 220 * k ? 5 : 3 }, (_, j) => { const n = i * 7 + j; return { x: p.l + p.w * (.12 + .76 * (j + .5 * hash(n)) / (p.w > 220 * k ? 4.4 : 2.4)), y: p.t + 2, h: (15 + 14 * hash(n + 3)) * k, T: 60 + d / k * 1.35 / Math.sqrt(w.f) + 60 * hash(n + 5), kind: n % 4, d: Math.sign(me.x - p.x) || 1, r: (5 + 3 * hash(n + 8)) * k, sway: hash(n) * 6 }; })).filter((f) => Math.abs(f.x - me.x) > me.w * .5 || f.y < me.t - 6 || f.y > me.t + me.h + 4);
  const L = clamp(me.l - 14 * k, v.l + 34 * k, me.x - 20 * k), R = clamp(me.l + me.w + 14 * k, me.x + 20 * k, v.l + v.w - 34 * k);
  const walk = (/** @type {number} */ t, /** @type {number} */ from, /** @type {number} */ to, /** @type {number} */ T) => { const q = part(t, T, T + 620), h = both(part(t, HIDE, END - 80)); return { x: mix(mix(from, to, out(q, 1.5)), me.x + (to - me.x) * .25, h), y: mix(foot, me.t + me.h - 2, both(part(t, HIDE, HIDE + 130))), run: q < 1 ? 1 - q * .6 : h > 0 && h < 1 ? .7 : 0, bow: swell(t, BOW, BOW + 130, HIDE - 170, HIDE - 40), q }; };
  return { ms: END + 80, begin() { press(S, me.el, .5); }, step(t) {
    const away = both(part(t, HIDE, END));
    for (const f of flora) { const q = spring(part(t, f.T, f.T + 260)) * (1 - away); if (q <= .03) continue; const lean = f.d * (.12 + .55 * both(part(t, f.T + 160, f.T + 560)) + .06 * Math.sin(t / 210 + f.sway)), x1 = f.x + Math.sin(lean) * f.h * q, y1 = f.y - Math.cos(lean) * f.h * q; lo.strokeStyle = '#1f4a22'; lo.lineCap = 'round'; for (const [lw, c] of /** @type {[number, string][]} */ ([[3.6, '#1c3d1d'], [1.9, '#7cc24f']])) { lo.strokeStyle = c; lo.lineWidth = lw * k; lo.beginPath(); lo.moveTo(f.x, f.y); lo.quadraticCurveTo(f.x, f.y - f.h * .6 * q, x1, y1); lo.stroke(); } at(g, x1, y1, lean, 1, 1, () => meadow(g, f.r, f.kind, part(t, f.T + 140, f.T + 420) * (1 - away))); if (q > .9 && often(.004)) F.spark(x1, y1, f.d * rnd(20, 70), rnd(-40, 0), 'gold', { fall: 10, life: rnd(.6, 1.1) }); }
    const zoo = () => {
      const a = walk(t, v.l - 70 * k, L, 200), b = walk(t, v.l + v.w + 70 * k, R, 330);
      if (t < END - 60) { deer(g, a.x, a.y, s * 1.12, ['#ffe6bd', '#c98f55', '#7a4a25'], a.x < me.x + 1 && t < HIDE ? 1 : 1, t / 62, a.run, a.bow * .34); boar(g, b.x, b.y, s * .95, ['#d8b592', '#8a5f45', '#4b3027'], -1, t / 55, b.run, -b.bow * .3); }
      // сова: слетела, села на верхний край, поклонилась, спряталась
      const u = part(t, 430, 900), y0 = me.t - s * .4, x = mix(me.x + 150 * k, me.x, out(u, 1.6)), y = mix(v.t - 60 * k, y0, out(u, 2)) + Math.sin(u * 9) * 5 * k * (1 - u) + s * 1.05 * inn(part(t, HIDE - 60, HIDE + 220), 1.6); if (u > 0 && t < HIDE + 230) { const flap = u < 1 ? Math.abs(Math.sin(t / 44)) : 0; owl(g, x, y, s * .86, ['#fff2d4', '#b98e63', '#6a4a35'], .12 * Math.sin(t / 200) * u, 1 + .3 * flap, 1 - .14 * flap - .16 * swell(t, BOW + 60, BOW + 180, HIDE - 260, HIDE - 100)); }
    };
    if (t < HIDE + 60) { g.save(); if (t > HIDE - 60) behind(w, g, [me], zoo); else zoo(); g.restore(); } else behind(w, g, [me], zoo);
    if (t < 900 && t > 220 && often(.4)) F.puff('dust', walk(t, v.l - 70 * k, L, 200).x - 14 * k, foot, -30, -20, 3, 9 * k, .3, { a: .6 });
    if (t >= BOW) done('bow', () => { S.move(me.el, [{ transform: 'none' }, { transform: 'translateY(3px) scale(1.02)', offset: .4 }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' }); for (let i = 18; i--;) F.spark(me.x + rnd(-.5, .5) * me.w, me.t, rnd(-50, 50), rnd(-90, -20), 'leaf', { fall: 50, life: rnd(.5, 1) }); });
    if (t >= HIDE + 190) done('hide', () => S.move(me.el, [{ transform: 'none' }, { transform: 'translateX(3px) rotate(.8deg)', offset: .25 }, { transform: 'translateX(-3px) rotate(-.8deg)', offset: .55 }, { transform: 'none' }], { duration: 320 }));
  } };
});

const LUMPS = [['fire', ['#ffe08a', '#f07a26', '#7a220c']], ['cold', ['#ffffff', '#9ccdf4', '#2c5688']], ['elec', ['#ffffff', '#a9c4ff', '#3346a8']]];
/** @type {Way} */
const dampen = timed((w) => {
  const { S, F, lo, hi: g, me, k } = w, p = rival(w, 150 * k), OPEN = 420, HITS = [560, 760, 960], FOLD = 1230, END = 1540, done = once(), way = crawl(me, p, 2), alone = p.el === me.el, r = clamp(Math.min(p.w * .36, above({ ...w, me: p }, 74 * k) * .72), 30 * k, 62 * k), root = { x: p.x, y: p.t + 9 * k }, src = beyond({ ...w, me: p }, 60 * k);
  /** Куда попал i-й ком: верх листа. @param {number} i @returns {P} */
  const spot = (i) => [root.x + (i - 1) * r * .55, root.y - r * (1.02 + (i === 1 ? .2 : 0))];
  return { ms: END + 60, begin() { press(S, me.el, .6); if (!alone) S.move(p.el, [{ transform: 'none' }, { transform: 'scale(.95, .9)', offset: .3 }, { transform: 'scale(.95, .9)', offset: .8 }, { transform: 'none' }], { duration: FOLD - 200, delay: 300 }); }, step(t) {
    const back = inn(part(t, FOLD, END), 1.6), grow = both(part(t, 0, OPEN - 40)) * (1 - back), leafQ = spring(part(t, OPEN - 130, OPEN + 90)) * (1 - inn(part(t, FOLD - 20, FOLD + 180), 1.4)); let bow = 0; for (const T of HITS) { const s = t - T; if (s > 0) bow += Math.exp(-s / 90) * Math.cos(s / 40) * .75; }
    if (!alone && grow > .02) { const pts = /** @type {P[]} */ (Array.from({ length: 23 }, (_, i) => way(i / 22 * grow))); if (grow > .97) pts.push([root.x, root.y]); for (const [z, c] of /** @type {[number, string][]} */ ([[4.6, '#173415'], [2.9, '#5f9f3a'], [1, '#c8ec8f']])) { band(lo, pts, (q) => z * k * (1 - .35 * q)); lo.fillStyle = c; lo.fill(); } }
    if (leafQ > .02) { at(g, root.x - r * .5, root.y + 2 * k, -.5, 1, 1, () => burdock(g, r * .62, leafQ, bow * .5, ['#8fc658', '#4f8a33', '#275423', '#c2e48e'])); at(g, root.x + r * .5, root.y + 2 * k, .5, 1, 1, () => burdock(g, r * .62, leafQ, bow * .5, ['#8fc658', '#4f8a33', '#275423', '#c2e48e'])); at(g, root.x, root.y, .05 * Math.sin(t / 130) + bow * .1, 1, 1, () => burdock(g, r, leafQ, bow)); }
    LUMPS.forEach(([m, c], i) => { const T = HITS[i], [x1, y1] = spot(i), col = /** @type {string[]} */ (c); if (t > T - 210 && t < T) { const q = inn(part(t, T - 210, T), 1.4), x = mix(src[0] + i * 40 * k, x1, q), y = mix(src[1], y1, q); F.light(lo, x, y, 34 * k, .5, i === 0 ? '255, 150, 60' : i === 1 ? '150, 210, 255' : '150, 170, 255'); at(g, x, y, t / 50, 1, 1, () => { poly(g, Array.from({ length: 8 }, (_, j) => { const a = j / 8 * TAU, z = (j % 2 ? 7 : 12) * k; return [Math.cos(a) * z, Math.sin(a) * z]; }), true); ink(g, wash(g, -9 * k, -9 * k, 9 * k, 9 * k, col), 1.5, col[2]); }); if (often(1)) F.spark(x, y, rnd(-40, 40), rnd(-40, 40), /** @type {string} */ (m), { life: .3 }); }
      if (t >= T) { done(`h${i}`, () => { for (let j = 18; j--;) F.spark(x1, y1, (i - 1 || (j % 2 ? 1 : -1)) * rnd(30, 260), rnd(-190, 20), /** @type {string} */ (m), { fall: 520, life: rnd(.3, .6) }); for (let j = 3; j--;) F.puff(/** @type {string} */ (m), x1, y1, (i - 1 || 1) * rnd(40, 130), rnd(-60, 0), 4, 13 * k, .32, { a: .8 }); });
        // половина прошла: одна слабая капля на плитку
        const s = part(t, T + 60, T + 300); if (s < 1 && s > 0) { const x = x1 * .5 + root.x * .5 + (i - 1) * r * .34, y = mix(y1 + r * .3, p.t + 6 * k, inn(s, 1.7)); g.beginPath(); g.arc(x, y, 3.4 * k, 0, TAU); ink(g, col[1], 1.3, col[2]); } else if (s >= 1) done(`d${i}`, () => { for (let j = 5; j--;) F.spark(root.x + (i - 1) * r * .6, p.t + 5, rnd(-50, 50), rnd(-70, -10), /** @type {string} */ (m), { life: .3 }); }); } });
    if (t >= FOLD) done('fold', () => { for (let i = 12; i--;) F.spark(root.x + rnd(-r, r), root.y - rnd(0, r), rnd(-40, 40), rnd(-40, 10), 'leaf', { fall: 120, life: rnd(.4, .8) }); });
    if (t >= END - 20) done('end', () => { press(S, me.el, .6); if (!alone) warm(S, p.el); });
  } };
});
/** Клочки листа. @type {import('../kit.js').Ramp} */
const LEAF = [[.4, '#d8ee9a'], [.8, '#8fb84e'], [1, '#5f8034']];
/** @type {import('./index.js').Guard} */
export function leafGuard(S, { body: b, bar }) {
  const k = Math.min(1.3, S.w / 402), N = 5, y = Math.max(b.t + b.h, bar.t + bar.h) + 6 * k, R = clamp((b.h + 16) * .78, 30, 74) * Math.min(1, k), torn = Array.from({ length: N }, (_, i) => (i === 1 || i === 3)); let hit = false;
  return { ms: 400, end: 760, step(g, t, T) {
    const u = t - T, d = u > 0 ? Math.exp(-u / 110) * Math.cos(u / 42) : 0;
    if (!hit && u >= 0) { hit = true; for (let i = 0; i < 26; i++) S.crumb(b.x + rnd(-.42, .42) * b.w, b.y, rnd(-190, 190), rnd(-260, -20), { ramp: LEAF, r: rnd(.6, 1.7), life: rnd(.4, .8) }); }
    for (const back of [true, false]) for (let i = 0; i < N; i++) { if ((i % 2 === 1) !== back) continue; const x = b.l + b.w * (i + .5) / N, q = spring(part(t, 30 + Math.abs(i - 2) * 45, 300 + Math.abs(i - 2) * 45)), gone = torn[i] && u > 0 ? part(u, 0, 560) : 0, fold = inn(part(u, 380 + i * 30, 700), 1.6); if (q * (1 - fold) <= .02) continue; at(g, x + gone * (i - 2) * 46 * k, y + gone * gone * 60 * k - gone * 40 * k, (i - 2) * .13 + d * .24 + gone * (i - 2) * 1.7, b.w / N / R * .72, 1, () => { g.globalAlpha = 1 - inn(gone, 2); burdock(g, R, q * (1 - fold), Math.abs(d) * .8, back ? ['#8fc658', '#4f8a33', '#275423', '#c2e48e'] : undefined); g.globalAlpha = 1; }); }
  } };
}

// ── ОБМАН ──

const GLOVE = ['#221634', '#5d4a86', '#a996dc', '#2e6a5a'];
/** @type {Way} */
const trickster = timed((w) => {
  const { S, F, lo, hi: g, me, k, view: v } = w, p = rival(w, 140 * k), alone = p.el === me.el, TAP = 400, UP = 560, HOME = 1430, done = once(), dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx), edge = Math.min(p.w * .5 / Math.max(.01, Math.abs(Math.cos(a))), p.h * .5 / Math.max(.01, Math.abs(Math.sin(a)))), c0 = stand({ ...w, me: p }), sx = p.x < v.x ? 1 : -1, sy = p.y < v.y ? 1 : -1;
  const path = glide(/** @type {P[]} */ ([[0, 0], [sx * 34 * k, sy * 5 * k], [sx * 66 * k, sy * 26 * k], [sx * 40 * k, sy * 46 * k], [sx * 4 * k, sy * 28 * k], [0, 0]])), prints = /** @type {{x: number, y: number, a: number, T: number}[]} */ ([]);
  /** Крадётся мелкими шагами: шаг, замерла, шаг. @param {number} t */
  const step = (t) => { const n = 9, q = part(t, UP + 90, HOME) * n, i = Math.floor(q); return Math.min(1, (i + both(clamp((q - i) * 1.7))) / n); };
  return { ms: HOME + 220, begin() { press(S, me.el, .5); }, step(t) {
    // рука: коснулась одним пальцем и пропала
    const reach = out(part(t, 40, TAP), 2) * (1 - inn(part(t, TAP + 40, TAP + 260), 1.7)); if (reach > .02 && !alone) { const s = 15 * k, L = (D - edge - s * 1.5) * reach; at(g, me.x + Math.cos(a) * L, me.y + Math.sin(a) * L, a, 1, dx < 0 ? -1 : 1, () => hand(g, s, { c: GLOVE, curl: 0, pinch: .2, arm: 1.6, al: Math.min(1, reach * 3) })); }
    if (t >= TAP) done('tap', () => { c0.take(); for (let i = 16; i--;) { const b = rnd(0, TAU); F.spark(p.x - Math.cos(a) * edge, p.y - Math.sin(a) * edge, Math.cos(b) * rnd(20, 130), Math.sin(b) * rnd(20, 130), 'psy', { fall: 0, life: rnd(.3, .6) }); } });
    if (t < TAP || c0.home) return; const up = spring(part(t, TAP + 20, UP + 40)) * (1 - inn(part(t, HOME, HOME + 100), 1.6)), q = step(t), [x, y] = path(q), run = t > UP + 90 && t < HOME, ph = t / 62, lift = 13 * k * up;
    for (const f of prints) { const o = 1 - part(t, f.T, f.T + 520); if (o > 0) print(lo, f.x, f.y, 5.2 * k, f.a, `rgba(206, 190, 255, ${.75 * o})`); }
    if (run) { const n = Math.floor(q * 18); if (prints.length < n) { const [x2, y2] = path(Math.min(1, q + .02)), b = Math.atan2(y2 - y, x2 - x), m = prints.length % 2 ? 1 : -1; prints.push({ x: p.x + x + m * p.w * .36, y: p.y + y + p.h * .5 + 4 * k, a: b + Math.PI / 2, T: t }); } }
    // четыре мягкие лапы под плиткой
    const paw = (/** @type {number} */ i) => { const fx = [-.38, -.2, .2, .38][i], s = run ? Math.sin(ph + [0, 3.1, 3.1, 0][i]) : 0, X = p.x + x + fx * p.w + s * 6 * k, Y = p.y + y + p.h * .5 - lift + 1, H = lift + 3 * k - Math.max(0, s) * 5 * k; g.beginPath(); g.moveTo(X - 6 * k, Y - 5 * k); g.quadraticCurveTo(X - 6 * k, Y + H * .7, X - 7 * k, Y + H); g.quadraticCurveTo(X - 7 * k, Y + H + 5 * k, X, Y + H + 5 * k); g.quadraticCurveTo(X + 8 * k, Y + H + 5 * k, X + 7 * k, Y + H); g.quadraticCurveTo(X + 5 * k, Y + H * .6, X + 6 * k, Y - 5 * k); g.closePath(); ink(g, wash(g, 0, Y, 0, Y + H + 5 * k, ['#6d5b95', '#c9bcec']), 1.5, '#1d1430'); g.strokeStyle = '#4b3b70'; g.lineWidth = 1.1; for (const m of [-2.4, 2.4]) { g.beginPath(); g.moveTo(X + m * k, Y + H + 1 * k); g.lineTo(X + m * k, Y + H + 4 * k); g.stroke(); } };
    if (up > .05) { shade(lo, p, x, y, .16 * up); for (let i = 0; i < 4; i++) paw(i); }
    if (up > .05) { const tail = Array.from({ length: 12 }, (_, i) => { const u = i / 11; return /** @type {P} */ ([p.x + x - sx * (p.w * .5 + u * 22 * k * up), p.y + y - lift - u * u * 26 * k * up + Math.sin(u * 4 - t / 110) * 6 * k * u]); }); for (const [z, c] of /** @type {[number, string][]} */ ([[5.4, '#1d1430'], [3.8, '#8f7cc0']])) { band(g, tail, (u) => z * k * (1 - .45 * u)); g.fillStyle = c; g.fill(); } }
    face(g, c0.img, p, { x, y: y - lift, r: run ? Math.sin(ph) * 1.5 : 0, sy: 1 + (run ? .03 * Math.sin(ph * 2) : 0) });
    if (t >= HOME + 100) c0.back(() => { S.move(p.el, [{ transform: 'scale(1.02, .96)' }, { transform: 'none' }], { duration: 170, easing: 'ease-out' }); });
  } };
});

/** @type {import('../holds/world.js').Scene} */
const duplicity = timed((w) => {
  const { S, F, lo, hi: g, me, k, view: v } = w, STEP = 330, SW = [380, 630, 850], ONE = 220, SHOT = 1200, GONE = 1290, END = 1540, c0 = stand(w), done = once(), mate = other(w, me.w * .9), fit = mate.el !== me.el && Math.abs(mate.w - me.w) < me.w * .4, B = fit ? { x: mate.x - me.x, y: mate.y - me.y } : { x: 0, y: (me.y < v.y ? 1 : -1) * (me.h + 14 * k) }, nx = -B.y / (Math.hypot(B.x, B.y) || 1), ny = B.x / (Math.hypot(B.x, B.y) || 1), arc = Math.min(30 * k, me.h * .7);
  /** Доля пути между местами: сколько раз поменялись. @param {number} t */
  const turn = (t) => { let q = 0; for (const T of SW) q += both(part(t, T, T + ONE)); return q; };
  /** Место плитки: who 0 — настоящая, 1 — двойник. @param {number} t @param {number} who */
  const seat = (t, who) => { const q = turn(t) + who, a = q * Math.PI, u = (1 - Math.cos(a)) / 2, h = Math.sin(a) * (who ? 1 : 1); return { x: B.x * u + nx * arc * h, y: B.y * u + ny * arc * h, z: h }; };
  return { ms: END, begin() { c0.take(); press(S, me.el, .4); }, step(t, o) {
    if (c0.home && t > END + 60) return; const lo1 = part(t, 0, STEP), img = c0.img; if (!img) return;
    // три обмена: нечётное число, настоящую домой возвращает последний рывок после выстрела
    const back = both(part(t, GONE + 20, END - 20)), real = t < SW[0] ? { x: 0, y: 0, z: 0 } : seat(t, 0), fake = t < SW[0] ? { x: B.x * out(lo1, 1.8), y: B.y * out(lo1, 1.8), z: 0 } : seat(t, 1), R = { x: real.x * (1 - back), y: real.y * (1 - back), z: real.z }, order = [{ p: R, f: 0 }, { p: fake, f: 1 }].sort((a, b) => a.p.z - b.p.z);
    for (const { p, f } of order) { const z = 1 + .07 * p.z;
      if (!f) { shade(lo, me, p.x, p.y, .1 + .1 * Math.max(0, p.z)); face(g, img, me, { x: p.x, y: p.y, sx: z }); continue; }
      const melt = part(t, GONE, GONE + 330), rip = t > SHOT ? (1 + 5 * melt) : 0; if (melt >= 1) continue; if (!rip) { face(g, img, me, { x: p.x, y: p.y, sx: z * (1 + .16 * Math.sin(lo1 * Math.PI)), a: .35 + .65 * lo1 }); continue; }
      // пробитый двойник: рябь по полосам, рвётся дымом
      const n = 14, H = me.h / n; g.save(); g.globalAlpha = (1 - melt) ** 1.2; for (let i = 0; i < n; i++) { const dx = Math.sin(i * .9 + t / 34) * 3.4 * k * rip + (i % 2 ? 1 : -1) * melt * 16 * k; g.drawImage(img, 0, img.height * i / n, img.width, img.height / n, me.l + p.x + dx, me.t + p.y + H * i - melt * 10 * k, me.w, H + .6); } g.restore(); if (often(1.2)) F.puff('psy', me.l + p.x + rnd(0, me.w), me.t + p.y + rnd(0, me.h), rnd(-30, 30), rnd(-70, -10), 6 * k, rnd(16, 26) * k, rnd(.35, .6), { a: .5 });
    }
    const goal = seat(SHOT, 1), [x0, y0] = beyond({ ...w, me: { ...me, x: me.x + goal.x, y: me.y + goal.y, t: me.t + goal.y } }, 60 * k), gx = me.x + goal.x, gy = me.y + goal.y, a = Math.atan2(gy - y0, gx - x0), L = 60 * k, far = Math.hypot(v.w, v.h), q = (t - (SHOT - 190)) / 190; if (q > 0 && q < 4) { const d0 = Math.hypot(gx - x0, gy - y0), d = d0 * q; if (d < far + d0) at(g, x0 + Math.cos(a) * d, y0 + Math.sin(a) * d, a, 1, 1, () => shaft(g, L, 3.4 * k)); }
    SW.forEach((T, i) => { if (t >= T + ONE * .5) done(`s${i}`, () => { for (let j = 8; j--;) F.puff('dust', me.x + B.x / 2 + rnd(-30, 30) * k, me.y + B.y / 2 + rnd(-20, 20) * k, rnd(-90, 90), rnd(-40, 40), 4, 11 * k, .3, { a: .6, lo: true }); }); });
    if (t >= SHOT) done('shot', () => burst(w, gx, gy, 14, 'psy', 180));
    if (t >= END - 20) c0.back(() => press(S, me.el, .7));
    if (o > 0) done('in', () => { for (let i = 26; i--;) { const [x, y] = rim(me, i / 26, 3), s = F.spark(x, y, rnd(-40, 40), rnd(-40, 40), 'psy', { life: .6, fall: 0 }); s.to = { x: w.c.x, y: w.c.y, k: 60 }; } });
  } };
});

/** Лоскут тени: мягкая ткань, видна кромкой. @param {G} g @param {number} W @param {number} H @param {number} t @param {number} a @param {number} s */
function veil(g, W, H, t, a, s) {
  const N = 12, wv = (/** @type {number} */ u, /** @type {number} */ b) => Math.sin(u * 6 - t / 85 + s + b) * H * .09, top = /** @type {P[]} */ (Array.from({ length: N + 1 }, (_, i) => [(i / N - .5) * W, -H / 2 + wv(i / N, 0)])), low = /** @type {P[]} */ (Array.from({ length: N + 1 }, (_, i) => [(i / N - .5) * W, H / 2 + wv(i / N, 1.4)]));
  g.save(); g.globalAlpha *= a; poly(g, [...top, ...low.slice().reverse()], true); g.fillStyle = wash(g, 0, -H / 2, 0, H / 2, ['rgba(74, 62, 122, .82)', 'rgba(38, 30, 74, .86)']); g.fill(); g.strokeStyle = 'rgba(190, 176, 255, .85)'; g.lineWidth = 1.5; g.stroke(); g.strokeStyle = 'rgba(160, 146, 230, .3)'; g.lineWidth = 2; for (let i = 2; i < N; i += 3) { g.beginPath(); g.moveTo(...top[i]); g.quadraticCurveTo(top[i][0] + wv(i / N, 2), 0, ...low[i]); g.stroke(); } g.restore();
}
/** @type {Way} */
const cloak = timed((w) => {
  const { S, F, lo, hi: g, me, k } = w, WRAP = 760, VOID = 900, OFF = 1360, END = 1640, c0 = stand(w), done = once(), all = near(w, 420 * k * Math.sqrt(w.f)).slice(0, w.f > 1.6 ? 12 : 8).map(({ p, d }, i) => ({ p, T: 30 + i * 42, L: 330, d, s: i * 1.7 })), last = Math.max(1, all.length - 1);
  return { ms: END + 60, begin() { all.forEach((x) => S.move(x.p.el, [{ transform: 'none' }, { transform: 'translateY(-3px)', offset: .4 }, { transform: 'none' }], { duration: 240, delay: x.T, easing: 'ease-out' })); }, step(t) {
    all.forEach((x, i) => { // тень вытягивается из-под хозяина, летит и ложится полосой: снизу вверх
      const q = both(part(t, x.T, x.T + x.L)), b = both(part(t, OFF + (all.length - i) * 14, END - 40)); if (q <= 0 || b >= 1) return; if (q >= 1 && t > WRAP && b <= 0) return; const p = x.p, h = me.h * Math.min(1, 2.2 / (last + 1)), yT = me.y + me.h * .5 - h * .4 - (me.h - h * .8) * i / last, u = b > 0 ? 1 - b : q, xx = mix(p.x + 4 * k, me.x, u), yy = mix(p.y + p.h * .5, b > 0 ? me.y : yT, u) - Math.sin(u * Math.PI) * 26 * k, W = mix(p.w * .92, me.w * 1.06, u), H = mix(6 * k, h, clamp(u * 2.2)); at(u < .12 ? lo : g, xx, yy, Math.sin(u * Math.PI) * .22 * (i % 2 ? 1 : -1), 1, 1, () => veil(g, W, H, t, Math.min(1, u * 5) * (b > 0 ? 1 - b * .7 : 1), x.s)); });
    if (t >= WRAP - 90) done('wrap', () => c0.take()); if (t > WRAP - 90 && !c0.home) {
      const tight = both(part(t, WRAP, VOID)), un = inn(part(t, OFF, OFF + 170), 1.6); g.save(); g.beginPath(); g.roundRect(me.l - 4, me.t - 4, me.w + 8, me.h + 8, 11); if (tight < 1) { g.save(); g.globalAlpha = 1 - tight; face(g, c0.img, me, {}); g.restore(); at(g, me.x, me.y, 0, 1, 1, () => veil(g, me.w * 1.05, me.h * mix(1.05, .96, tight), t, 1 - tight * .92, 2)); } g.restore();
      // пусто: мерцает один обвод, бежит по нему слабый отблеск
      const a = tight * (1 - un); if (a > .02) { lay(g, () => { g.beginPath(); g.roundRect(me.l, me.t, me.w, me.h, 10); }, [[2.4, `rgba(24, 16, 48, ${.5 * a})`], [1, `rgba(176, 162, 246, ${.42 * a})`]]); const q0 = (t - VOID) / 620, pts = lap(me, q0, q0 + .16, 0); g.strokeStyle = `rgba(236, 230, 255, ${.85 * a})`; g.lineWidth = 1.7 * k; g.lineCap = 'round'; poly(g, pts); g.stroke(); }
      if (un > 0) face(g, c0.img, me, { a: un });
    }
    if (t >= VOID) done('void', () => { for (let i = 18; i--;) { const [x, y, C, N] = rim(me, i / 18, 0); F.spark(x, y, -C * rnd(20, 90), -N * rnd(20, 90), 'necro', { fall: 0, life: rnd(.3, .6) }); } });
    if (t >= OFF + 180) c0.back(() => press(S, me.el, .4));
    if (t >= END - 60) done('home', () => all.forEach((x) => S.move(x.p.el, [{ transform: 'translateY(1.5px)' }, { transform: 'none' }], { duration: 160 })));
  } };
});

// ── МАГИЯ ──

/** @type {Way} */
const abjure = timed((w) => {
  const { S, F, lo, hi: g, me, k, view: v } = w, p = rival(w, 170 * k), JUMP = 240, LAND = 660, LOCKS = [760, 920, 1080], OUT = 1290, END = 1560, done = once(), r0 = Math.min(me.h * .52, 34 * k), r1 = Math.min(Math.max(p.h * .72, 34 * k), 58 * k), dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, ux = dx / D, uy = dy / D, alone = p.el === me.el;
  const pushMax = Math.min(26 * k, ux > .3 ? v.l + v.w - p.l - p.w + 20 * k : ux < -.3 ? p.l - v.l + 20 * k : 26 * k), off = (/** @type {number} */ t) => { let q = 0; LOCKS.forEach((T, i) => { q = mix(q, (i + 1) / 3, out(part(t, T, T + 110), 2.4)); }); return q * pushMax * (1 - both(part(t, OUT + 30, END))); }, roll = Math.min(5, D / (r0 || 1));
  return { ms: END + 60, begin() { S.move(me.el, [{ transform: 'none' }, { transform: 'scale(.95, .88)', offset: .5 }, { transform: 'scale(1.03, 1.05)', offset: .8 }, { transform: 'none' }], { duration: 330, easing: 'ease-in-out' }); if (!alone) ride(w, p.el, LAND, END, (t) => { const o = off(t), f = LOCKS.reduce((s, T) => s + (t > T ? Math.exp(-(t - T) / 70) : 0), 0); return { transform: pose(ux * o, uy * o, (ux >= 0 ? 1 : -1) * 2.4 * f, 1 - .05 * f, 1 - .1 * f) }; }, 50); }, step(t) {
    const q = both(part(t, JUMP, LAND)), form = out(part(t, 0, JUMP), 2), al = Math.min(1, form * 1.4) * (1 - part(t, OUT, OUT + 60)), o = off(t), hop = Math.abs(Math.sin(q * Math.PI * 2)) * 16 * k * (1 - q), x = t < LAND ? mix(me.x, p.x, q) : p.x + ux * o, y = (t < LAND ? mix(me.y, p.y, q) : p.y + uy * o) - hop, r = mix(r0, r1, q) * (t < LAND ? form : 1 + .1 * Math.exp(-(t - LAND) / 60));
    // катится колесом: видно под углом, на цели ложится плашмя
    const flat = t < JUMP ? 1 : t < LAND - 90 ? mix(1, .5, part(t, JUMP, JUMP + 90)) : mix(.5, 1, part(t, LAND - 90, LAND)); let a = q * roll * (dx < 0 ? -1 : 1); LOCKS.forEach((T, i) => { a += (i % 2 ? -1 : 1) * .63 * out(part(t, T - 60, T), 1.5); });
    if (al > 0) { F.light(lo, x, y, r * 2.2, .34 * al, '150, 136, 255'); at(g, x, y, t < LAND ? Math.atan2(dy, dx) * .0 : 0, flat, 1, () => seal(g, r, a, 1, al)); }
    if (t > JUMP && t < LAND && often(1)) F.spark(x, y + r * .9, rnd(-50, 50), rnd(-90, -10), 'force', { fall: 160, life: rnd(.25, .5) });
    if (t >= LAND) done('land', () => { burst(w, p.x, p.y, 18, 'force', 220); });
    LOCKS.forEach((T, i) => { if (t >= T) done(`l${i}`, () => { shove(S, { x: x - ux * r, y: y - uy * r }, { push: 4 + i * 2, far: 120, list: rest(w, p, me) }); for (let j = 10; j--;) { const b = j / 10 * TAU + a; F.spark(x + Math.cos(b) * r, y + Math.sin(b) * r, Math.cos(b) * rnd(40, 170), Math.sin(b) * rnd(40, 170), 'force', { fall: 0, life: rnd(.2, .4) }); } }); });
    if (t >= OUT) done('out', () => { for (let i = 20; i--;) { const b = rnd(0, TAU); F.shard(x + Math.cos(b) * r * .8, y + Math.sin(b) * r * .8, Math.cos(b) * rnd(50, 230), Math.sin(b) * rnd(50, 230), rnd(3, 7) * k, ['#f4f0ff', '#8f86ff', '#2c2470'], { life: rnd(.4, .8) }); } press(S, me.el, .5); });
  } };
});

// ── КУЗНЯ ──

/** Жар поверх плитки: снизу вверх. @param {G} g @param {number} W @param {number} H @param {number} q */
const heat = (g, W, H, q) => { if (q <= .01) return; g.beginPath(); g.roundRect(-W / 2, -H / 2, W, H, 9); const l = g.createLinearGradient(0, H / 2, 0, -H / 2); l.addColorStop(0, `rgba(255, 214, 120, ${.9 * q})`); l.addColorStop(.35, `rgba(255, 132, 40, ${.78 * q})`); l.addColorStop(1, `rgba(190, 40, 20, ${.62 * q})`); g.fillStyle = l; g.fill(); g.strokeStyle = `rgba(255, 236, 178, ${.9 * q})`; g.lineWidth = 1.8; g.stroke(); };
/** Замах и удар молота: угол от поднятого до лежащего. @param {number} t @param {number} T */
const swing = (t, T) => (t < T - 150 ? 0 : t < T ? inn(part(t, T - 110, T), 2.4) : 1 - out(part(t, T + 40, T + 170), 1.6));
/** @type {Way} */
const forgeBlade = timed((w) => {
  const { S, F, lo, hi: g, me, k } = w, HITS = [430, 670, 910], QUENCH = 1080, HOME = 1380, done = once(), c0 = stand(w), X = [-.3, .02, .32], s = 34 * k;
  return { ms: HOME + 180, begin() { c0.take(); }, step(t) {
    const hot = both(part(t, 40, 330)) * (1 - both(part(t, QUENCH, QUENCH + 230))), i = t < HITS[0] + 130 ? 0 : t < HITS[1] + 130 ? 1 : 2, flat = HITS.reduce((z, T, j) => z - (j < 2 ? .09 : .07) * out(part(t, T, T + 40), 2), 1), sq = mix(flat, 1, spring(part(t, QUENCH + 80, HOME))), hit = HITS.reduce((z, T) => z + (t > T ? Math.exp(-(t - T) / 55) : 0), 0);
    F.light(lo, me.x, me.y, me.w * .8, .42 * hot, '255, 140, 50');
    if (t < HOME) { const wide = 1 + (1 - sq) * .28; face(g, c0.img, me, { y: 4 * k * hit, sx: wide, sy: sq * (1 - .08 * hit) }); at(g, me.x, me.y + 4 * k * hit, 0, wide, sq * (1 - .08 * hit), () => heat(g, me.w, me.h, hot)); } else c0.back(() => { press(S, me.el, .5); });
    if (t > HITS[0] - 260 && t < QUENCH) { const T = HITS[i], q = swing(t, T), x = me.x + me.w * X[i], y = me.y - me.h * .5 * sq + 4 * k, come = out(part(t, HITS[0] - 260, HITS[0] - 130), 2) * (1 - inn(part(t, HITS[2] + 60, QUENCH), 1.6)); at(g, x + 62 * k, y - 14 * k, mix(-1.25, 0, q) * -1 * 1 + .0, 1, 1, () => { g.globalAlpha = come; g.translate(-62 * k, 14 * k); hammer(g, s); g.globalAlpha = 1; }); }
    HITS.forEach((T, j) => { if (t >= T) done(`h${j}`, () => { const x = me.x + me.w * X[j], y = me.y - me.h * .5; for (let n = 26; n--;) { const m = n % 2 ? 1 : -1; F.spark(x, y, m * rnd(80, 430), rnd(-190, 10), 'fire', { life: rnd(.25, .6), fall: 520 }); } shove(S, me, { push: 6 + j * 2, far: 170, list: rest(w) }); }); });
    // закалка: пар, потом блеск по кромке
    if (t > QUENCH && t < QUENCH + 260) for (let n = times(2.6); n--;) F.puff('dust', me.x + rnd(-.5, .5) * me.w, me.t + rnd(0, me.h * .4), rnd(-30, 30), rnd(-120, -50), 6 * k, rnd(16, 28) * k, rnd(.35, .6), { a: .5 });
    const q = part(t, QUENCH + 110, HOME + 60); if (q > 0 && q < 1) { const y = me.t + me.h - 1, x = mix(me.l, me.l + me.w, both(q)); g.lineCap = 'round'; const l = g.createLinearGradient(x - 60 * k, 0, x + 16 * k, 0); l.addColorStop(0, 'rgba(214, 230, 255, 0)'); l.addColorStop(.75, 'rgba(236, 244, 255, .95)'); l.addColorStop(1, 'rgba(255, 255, 255, 0)'); g.strokeStyle = l; g.lineWidth = 3 * k; g.beginPath(); g.moveTo(Math.max(me.l + 6, x - 60 * k), y); g.lineTo(Math.min(me.l + me.w - 6, x + 16 * k), y); g.stroke(); at(g, x, y, q * 2, 1, 1, () => { g.fillStyle = '#ffffff'; for (const [a, L] of [[0, 13], [Math.PI / 2, 9]]) at(g, 0, 0, a, 1, 1, () => { poly(g, [[-L * k, 0], [0, -1.7 * k], [L * k, 0], [0, 1.7 * k]], true); g.fill(); }); }); }
  } };
});
/** @type {Way} */
const forgeArmor = timed((w) => {
  const { S, F, lo, hi: g, me, k } = w, SHUT = 260, B = 9 * k, SPOTS = /** @type {P[]} */ ([[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [0, 1]]), T = (/** @type {number} */ i) => 360 + i * 105, LAST = T(5), ROCK = 1130, SINK = /** @type {[number, number]} */ ([1270, 1520]), done = once(), src = beyond(w, 40 * k), W = me.w + 4 * k, H = me.h + 4 * k;
  const bars = [[0, -1, W + 6 * k, B], [1, 0, B, H + 6 * k], [0, 1, W + 6 * k, B], [-1, 0, B, H + 6 * k]];
  return { ms: SINK[1] + 100, begin() { press(S, me.el, .3); }, step(t) {
    const sink = both(part(t, ...SINK)), cool = part(t, LAST + 120, LAST + 420); if (sink >= 1) { done('in', () => { press(S, me.el, 1); warm(S, me.el); }); return; } g.save(); g.globalAlpha = 1 - sink;
    bars.forEach(([ux, uy, bw, bh], i) => { const q = inn(part(t, i * 28, SHUT + i * 28), 2.2), d = (1 - q) * 120 * k, x = me.x + ux * (W / 2 + d) * (1 - .03 * sink), y = me.y + uy * (H / 2 + d); if (q <= 0) return; g.beginPath(); g.roundRect(x - bw / 2, y - bh / 2, bw, bh, 3); ink(g, ux ? wash(g, x - bw / 2, 0, x + bw / 2, 0, ['#eaf0f9', '#8b97ad', '#4b566b']) : wash(g, 0, y - bh / 2, 0, y + bh / 2, ['#eaf0f9', '#8b97ad', '#4b566b']), 1.7, '#1a2030'); if (q >= 1) done(`b${i}`, () => { S.move(me.el, [{ transform: 'none' }, { transform: `translate(${-ux * 4}px, ${-uy * 4}px)`, offset: .3 }, { transform: 'none' }], { duration: 130 }); burst(w, x, y, 7, 'steel', 150); }); });
    SPOTS.forEach(([ux, uy], i) => { const t0 = T(i), x1 = me.x + ux * W / 2, y1 = me.y + uy * H / 2; if (t < t0 - 170) return; const q = inn(part(t, t0 - 170, t0), 1.6), s = t - t0, r = 5.2 * k; if (q < 1) { const x = mix(src[0], x1, q), y = mix(src[1], y1, q); g.strokeStyle = 'rgba(255, 150, 60, .7)'; g.lineWidth = 3 * k; g.lineCap = 'round'; const b = Math.atan2(y1 - src[1], x1 - src[0]); g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(b) * 30 * k, y - Math.sin(b) * 30 * k); g.stroke(); at(g, x, y, 0, 1, 1, () => rivet(g, r * .8, 1)); return; } at(g, x1, y1, 0, 1 + .3 * out(clamp(s / 60)) + .5 * Math.exp(-s / 50), 1 + .3 * out(clamp(s / 60)), () => rivet(g, r, 1 - clamp(s / 380))); done(`r${i}`, () => { for (let j = 11; j--;) F.spark(x1, y1, rnd(-190, 190), rnd(-190, 60), 'fire', { life: rnd(.2, .45), fall: 420 }); S.move(me.el, [{ transform: 'none' }, { transform: `translate(${-ux * 2.5}px, ${-uy * 3.5}px) rotate(${ux * uy * .8}deg)`, offset: .3 }, { transform: 'none' }], { duration: 120 }); }); }); g.restore(); void cool; void lo;
    // проверка: камень прилетел и отскочил
    const goal = [me.x - me.w * .2, me.t - 9 * k], q = part(t, ROCK - 200, ROCK), s = (t - ROCK) / 1000; if (q > 0 && q < 1) at(g, mix(src[0], goal[0], q), mix(src[1], goal[1], q), 0, 1, 1, () => stone(g, 8 * k, t / 90)); else if (s >= 0 && s < .42) { at(g, goal[0] - s * 260 * k, goal[1] - s * 330 * k + s * s * 900 * k, 0, 1, 1, () => { g.globalAlpha = 1 - inn(part(s, .25, .42)); stone(g, 8 * k, -t / 70); g.globalAlpha = 1; }); done('rock', () => { burst(w, goal[0], goal[1] + 5 * k, 14, 'steel', 240); }); }
  } };
});

/** @type {Way} */
const artisan = timed((w) => {
  const { S, F, lo, hi: g, me, k, view: v } = w, N = 9, FALL = (/** @type {number} */ i) => 30 + i * 55, TIP = 720, FULL = 1230, COOL = 1420, JUMP = 1560, HIT = 1800, done = once(), c0 = stand(w), dir = me.x < v.x ? 1 : -1, s = 66 * k, ground = Math.min(me.t + me.h + s + 26 * k, v.t + v.h - 10 * k), lift = Math.max(0, me.t + me.h + s + 26 * k - ground) + 8 * k, gx = me.x + dir * me.w * .42 + dir * 8 * k;
  return { ms: HIT + 200, begin() { c0.take(); }, step(t) {
    const melt = both(part(t, FALL(1) + 200, FALL(N - 1) + 260)), tip = both(part(t, TIP - 130, TIP)) * (1 - both(part(t, FULL - 40, FULL + 160))), a = dir * 21 * tip, up = lift * both(part(t, TIP - 190, TIP - 20)) * (1 - both(part(t, FULL, FULL + 190))), pour = part(t, TIP, FULL), level = melt * (1 - pour), jolt = Array.from({ length: N }, (_, i) => FALL(i) + 230).reduce((z, T) => z + (t > T ? Math.exp(-(t - T) / 40) * 2 : 0), 0);
    if (!c0.home) { face(g, c0.img, me, { y: -up + jolt * k * .6, r: a }); if (level > .01) { g.save(); g.translate(me.x, me.y - up); g.rotate(a * Math.PI / 180); g.beginPath(); g.roundRect(-me.w / 2 + 1, -me.h / 2 + 1, me.w - 2, me.h - 2, 9); g.clip(); g.rotate(-a * Math.PI / 180); const y = me.h * (.5 - .62 * level) + 3, W = me.w; g.beginPath(); for (let i = 0; i <= 12; i++) g.lineTo(-W * .6 + W * 1.2 * i / 12, y + Math.sin(i * 1.2 + t / 90) * 1.6 * k); g.lineTo(W, me.h * 1.6); g.lineTo(-W, me.h * 1.6); g.closePath(); g.fillStyle = wash(g, 0, y, 0, me.h * .7, ['rgba(255, 238, 160, .95)', 'rgba(255, 150, 44, .85)', 'rgba(206, 66, 20, .8)']); g.fill(); g.restore(); } }
    if (t >= FULL + 200) c0.back(() => press(S, me.el, .5));
    // монеты
    for (let i = 0; i < N; i++) { const T0 = FALL(i), q = part(t, T0, T0 + 230), x = me.x + (hash(i * 3) - .5) * me.w * .7; if (q > 0 && q < 1) at(g, x, mix(v.t - 20 * k, me.t + 5 * k, inn(q, 1.5)), .3, 1, 1, () => coin(g, 7.5 * k, Math.cos(t / 46 + i), 0)); else if (t >= T0 + 230) done(`c${i}`, () => { for (let j = 6; j--;) F.spark(x, me.t + 5 * k, rnd(-90, 90), rnd(-150, -30), i > 3 ? 'fire' : 'gold', { life: rnd(.2, .45), fall: 520 }); }); }
    // струя и форма
    const st = tip * part(t, TIP - 30, TIP + 40) * (1 - part(t, FULL - 90, FULL - 10)), fill = both(part(t, TIP + 40, FULL)); if (st > .04) { const rad = a * Math.PI / 180, lx = me.x + Math.cos(rad) * dir * me.w * .47 - Math.sin(rad) * me.h * .4, ly = me.y - up + Math.sin(rad) * dir * me.w * .47 + Math.cos(rad) * me.h * .4, y1 = ground - s * .9 * Math.min(1, fill + .1), W = (4.4 + Math.sin(t / 40)) * k * st; for (const [z, c] of /** @type {[number, string][]} */ ([[1.9, 'rgba(120, 34, 8, .7)'], [1.35, '#ff8a2c'], [.6, '#fff3c4']])) { g.strokeStyle = c; g.lineWidth = W * z; g.lineCap = 'round'; g.beginPath(); g.moveTo(lx, ly); g.quadraticCurveTo(gx, ly + 6 * k, gx, y1); g.stroke(); } if (often(.8)) F.spark(gx, y1, rnd(-90, 90), rnd(-110, -10), 'fire', { life: rnd(.2, .4), fall: 420 }); }
    const cool = part(t, FULL + 20, COOL), j = both(part(t, JUMP, HIT)); if (fill > .02 && t < HIT) { const x = mix(gx, me.x, j), y = mix(ground, me.y + 12 * k, j) - Math.sin(j * Math.PI) * 52 * k + (t > COOL && t < JUMP ? -Math.abs(Math.sin(part(t, COOL, JUMP) * Math.PI)) * 6 * k : 0), z = 1 - .72 * inn(j, 2); F.light(lo, gx, ground - s * .4, 62 * k, .42 * fill * (1 - cool), '255, 150, 60'); at(g, x, y, j * 5 * dir, z, z, () => { g.beginPath(); g.rect(-s, -s * 1.1 * fill, s * 2, s * 1.1 * fill + 8 * k); g.clip(); candelabra(g, s, 0); g.globalAlpha = cool; candelabra(g, s, 1); g.globalAlpha = 1; }); if (cool > 0 && cool < 1 && often(1.2)) F.puff('dust', gx + rnd(-.4, .4) * s, ground - rnd(.2, 1) * s, rnd(-20, 20), rnd(-90, -40), 4 * k, rnd(12, 20) * k, rnd(.3, .5), { a: .5 }); }
    if (t >= JUMP) done('clink', () => { burst(w, gx, ground, 10, 'steel', 150); dust(w, gx, ground, s, 8); });
    if (t >= HIT) done('hit', () => { press(S, me.el, 1); warm(S, me.el); burst(w, me.x, me.y, 18, 'steel', 220); });
  } };
});

/** @type {Record<string, [Way, number]>} */
export const DOMAINS = {
  'charm-animals-and-plants': [charm, 1820], 'dampen-elements': [dampen, 1620], 'blessing-of-the-trickster': [trickster, 1670], 'cloak-of-shadows': [cloak, 1720],
  'arcane-abjuration': [abjure, 1640], 'blessing-of-the-forge': [forgeBlade, 1580], 'blessing-of-the-forge-armor': [forgeArmor, 1640], 'artisans-blessing': [artisan, 2020],
};
/** @type {Record<string, import('../holds/world.js').Scene>} */
export const DOMAIN_HOLDS = { 'invoke-duplicity': duplicity };
/** @type {Record<string, import('./index.js').Guard>} */
export const DOMAIN_GUARDS = { 'dampen-elements': leafGuard };
