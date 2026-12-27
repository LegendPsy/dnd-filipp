// УМЕНИЯ ПАЛАДИНА (заход 3, порция 5.5): сцены плитки самого паладина и первых четырёх клятв; остальные клятвы: paladin-oaths.js.
// Вещи: paladin-draw.js, материалы: paladin-mats.js, броски: paladin-rolls.js, Неумирающий часовой: paladin-hurt.js.
// Закон части: у каждой клятвы своё вещество, и каналы божественности не столбы света. Паладин: ладан и тёплые ладони. Преданность: витраж
// и солнце на клинке. Древние: живая зелень. Мщение: калёное железо и сургуч. Клятвопреступник: ржавчина и лиловая тень.
//
// СЦЕНАРИИ (причина, носитель, контакт, материал, последствие, возврат)
// ПАЛАДИН
//  божественное чувство — из-за края на длинной цепи прилетает кадило, проносится над плиткой через весь лист и обратно; дым ложится на
//    плитки, и три выдают себя: над одной дым встаёт золотыми крыльями, над другой багровыми рогами, с третьей бледно-зелёный стекает вниз.
//  наложение рук, лечение — на плитке рваная рана; с двух сторон ложатся тёплые ладони, под ними рана стягивается от краёв к середине;
//    ладони разошлись, плитка глубоко вздохнула. Лечишь другого: рана и ладони на соседней.
//  наложение рук, болезнь или яд — плитка позеленела и дрожит; ладонь тянет из неё зелёные нити, сматывает в горсть и сжимает: зола.
//  очищающее касание — плитку опутали ленты чужих письмён; мокрая ладонь проводит по ней, как по запотевшему стеклу: где прошла, там чисто,
//    буквы стекают каплями; второй проход снимает остаток.
// КЛЯТВА ПРЕДАННОСТИ
//  священное оружие — из плитки поднимается старый клинок в серой корке; солнце бежит по нему изнутри, корка лопается и осыпается, от
//    голого света у соседей ложатся тени; один взмах, и меч уходит обратно.
//  святой нимб — за плиткой, лепесток за лепестком, раскрывается витражная роза; за ней встаёт солнце, и цветные пятна света едут по листу.
//    На ком они остановились, с того валит пар. Роза складывается.
// КЛЯТВА ДРЕВНИХ
//  гнев природы — плитка топнула, под листом побежал зелёный свет; вокруг соседней встают призрачные усики, перекидываются через неё,
//    закручиваются штопором и разом стягиваются.
//  древний защитник — за плиткой во все стороны вырастает крона, и по ней за секунду проходит год: цвет, лето, осень, снег, снова лето.
// КЛЯТВА МЩЕНИЯ
//  отречение врага — на лист падают три раскалённых меча палача: слева от соседней, справа и прямо перед ней. Бежать некуда, она сжалась.
//  клятва вражды — на соседнюю шлёпается комок горячего сургуча, сверху в него вжимают печатку; сургуч темнеет, с него тянется нить к
//    нажатой плитке: теперь они связаны.
//  ангел мщения — из плитки с лязгом выходят мечи и встают крыльями; взмах, на листе остаются порезы от ветра; висит, соседи пятятся; падает
//    камнем, мечи уходят внутрь.
// КЛЯТВОПРЕСТУПНИК
//  контроль нежити — из соседней плитки лезет череп с зелёными огнями в глазах, клацает на нажатую; из неё вылетает ошейник с цепью,
//    защёлкнулся; зелёное в глазах гаснет, загорается лиловое. Нажатая кивает, и череп кивает следом.
//  ужасающий облик — из плитки встаёт ржавый глухой шлем; забрало со скрипом поднимается, а внутри пусто и два угля. Соседей отворачивает
//    одного за другим. Забрало лязгнуло.
//  повелитель ужаса — за плиткой вырастает трон из шипов; от соседей отделяются их тени, ползут к его подножию и кланяются, а сами
//    соседи стоят серые. Тени отпустили.

import { mix, inn, out, both, part, rnd, clamp, press, shove } from '../kit.js';
import { pourNow } from '../glass.js';
import { tug } from '../holds/world.js';
import { coat, foe, round, some } from '../holds/first.js';
import { card, carry } from '../ways.js';
import { sword } from './cantrips-draw.js';
import { often, timed, times } from './circle1-draw.js';
import { at, ink, poly, TAU } from './bard-draw.js';
import { bough, leaf } from './druid-draw.js';
import { hand, runes } from './rogue-draw.js';
import { ribbon } from './sorcerer-draw.js';
import { behind, bladeWing, burst, censer, css, dust, free, gash, GOLD, headsman, helm, hill, hump, line, over, rest, ride, room, roseGlow, roseWindow, skull, stamp, throne, wash, wax, wreath } from './paladin-draw.js';
import { OATHS } from './paladin-oaths.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('../ways.js').Way} Way */
/** @typedef {[number, number]} P */

// ── ПАЛАДИН ──

/** @type {Way} */
export const swingCenser = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, T = 1240, s = 13 * k, dir = me.x - v.l < v.l + v.w - me.x ? 1 : -1, X = Math.abs(me.x - (dir > 0 ? v.l : v.l + v.w)) + 60 * k, low = Math.max(v.t + 26 * k, me.t - 34 * k), R = Math.max(low - v.t + 90 * k, X * 1.35);
  const spot = (/** @type {number} */ t) => { const x = -dir * X * Math.cos(clamp(t / T) * TAU); return [x, low - (1 - Math.sqrt(Math.max(0, 1 - (x / R) ** 2))) * R]; };
  // кто выдал себя: дым над ним своего цвета и своей повадки
  const KIN = /** @type {const} */ ([['255, 214, 122', 0], ['236, 74, 58', 1], ['150, 206, 150', 2]]), seen = some(w, 3).filter((p) => p.el !== me.el).sort((a, b) => (a.x - b.x) * dir).map((p, i) => ({ p, rgb: KIN[i][0], kind: KIN[i][1], T: 420 + i * 150, on: false }));
  return { ms: 1500, begin() { S.move(me.el, [{ transform: 'none' }, { transform: css(dir * 5, 0, dir * 1.5), offset: .28 }, { transform: css(-dir * 3, 0, -dir), offset: .7 }, { transform: 'none' }], { duration: T, easing: 'ease-in-out' }); }, step(t) {
    if (t < T) {
      const [dx, y] = spot(t), x = me.x + dx, a = Math.atan2(dx, R) * -1, vel = (spot(t + 8)[0] - spot(t - 8)[0]) / 16;
      coat(g, () => { g.beginPath(); g.moveTo(me.x, low - R); g.lineTo(x, y); }, [[4 * k, '#17141f'], [2 * k, '#c98f3e']]);
      at(g, x, y, a + vel * .16, 1, 1, () => censer(g, s, .5 + .5 * Math.sin(t / 60))); F.light(g, x, y + s * 1.3, 38 * k, .4, '255, 190, 100');
      for (let i = times(1.5 * Math.min(2, w.f)); i--;) F.puff('fog', x + rnd(-s, s) * .6, y + s * 1.4, vel * 190 + rnd(-24, 24), rnd(-10, 40), 7 * k, rnd(20, 34) * k, rnd(.5, .95), { a: .34, lo: i % 2 === 0 });
      if (often(.3)) F.spark(x, y + s * 2, vel * 120, rnd(10, 60), 'fire', { life: rnd(.2, .4) });
    }
    for (const z of seen) {
      const q = part(t, z.T, z.T + 420), a = part(t, z.T, z.T + 140) * (1 - part(t, 1160, 1470)), p = z.p; if (a <= 0) continue;
      if (!z.on) { z.on = true; tug(S, p.el, 0, z.kind === 2 ? 4 : -4, 320); }
      F.light(g, p.x, p.y, p.w * .55, .3 * a, z.rgb); const H = Math.min(54 * k, p.h * 1.15) * out(q);
      for (const m of [-1, 1]) for (const j of [0, 1]) wreath(g, line(12, (u) => /** @type {P} */ (z.kind === 0
        ? [p.x + m * (6 + 44 * u ** .8 + j * 10) * k * out(q), p.t + 6 - Math.sin(u * 2.5 + .1) * H * (1 - j * .34) + Math.sin(t / 130 + u * 4) * 2 * k]
        : z.kind === 1 ? [p.x + m * (15 + Math.sin(u * 2.9) * 21 + j * 7) * k, p.t + 6 - H * u * (1.06 - j * .3) + Math.sin(t / 90 + u * 5 + m) * 2 * k]
          : [p.x + m * p.w * (.18 + j * .2) + Math.sin(u * 5 + t / 150 + j) * 6 * k, p.t + p.h * .42 + H * u * (1.15 - j * .3)])), (j ? 5 : 8) * k, z.rgb, .85 * a);
    }
  } };
});

/** @type {Way} */
export const layHands = timed((w) => {
  const { S, F, hi: g, k } = w, p = w.opts?.self === false ? foe(w, 130) : w.me, s = Math.min(27 * k, p.h * .56), ON = 360, SEAL = [400, 960], OFF = 1010; let on = false, sigh = false;
  return { ms: 1290, begin() {
    if (p.el !== w.me.el) press(S, w.me.el, .5);
    ride(w, p.el, 0, 1270, (t) => { const sick = 1 - part(t, SEAL[0], SEAL[1]), j = Math.sin(t / 19) * 1.7 * sick, b = hump(t, 980, 1270); return { transform: css(j, 2 * sick, -1.6 * sick, 1 - .03 * sick + .045 * b, 1 - .05 * sick + .08 * b), filter: `brightness(${(1 - .22 * sick + .25 * b).toFixed(2)}) saturate(${(1 - .4 * sick).toFixed(2)})` }; }, 44);
  }, step(t) {
    const open = out(part(t, 0, 110)) * (1 - both(part(t, SEAL[0], SEAL[1])));
    // тепло под ладонями: рана светлеет и уходит с концов к середине
    const heat = part(t, ON, 620) * (1 - part(t, 1080, 1280)), left = mix(1, .04, both(part(t, SEAL[0], SEAL[1]))); g.save(); g.beginPath(); g.rect(p.x - p.w * .46 * left, p.t, p.w * .92 * left, p.h); g.clip(); gash(g, p, mix(1, .7, heat) * Math.min(1, open * 3), ['#5a0f14', heat > .4 ? '#ff9a6a' : '#c3352f', heat > .4 ? '#fff0c4' : '#ff8a78']); g.restore();
    F.light(g, p.x, p.y, p.w * .62, .55 * heat, '255, 206, 140');
    const come = out(part(t, 30, ON), 2.2), go = inn(part(t, OFF, 1240), 1.6), al = part(t, 30, 130) * (1 - part(t, 1130, 1240));
    if (al > 0) for (const m of [-1, 1]) { const x = p.x + m * mix(p.w * .5 + s * 2.6, Math.min(p.w * .27, s * 1.9), come * (1 - go)), y = p.y + (1 - come) * 26 * k + go * 14 * k + 2 * k * Math.sin(t / 150) * come; at(g, x, y, m > 0 ? Math.PI - .16 : .16, 1, m, () => hand(g, s, { c: GOLD, arm: .7, al, curl: .06 })); }
    if (!on && t >= ON) { on = true; tug(S, p.el, 0, 4, 200); for (const m of [-1, 1]) burst(w, p.x + m * p.w * .27, p.y, 8, 'rad', 110); }
    if (heat > .3 && t < 1000) for (let i = times(.9); i--;) F.spark(p.x + rnd(-.4, .4) * p.w * left, p.y + rnd(-.2, .2) * p.h, rnd(-20, 20), rnd(-90, -30), i % 2 ? 'heal' : 'rad', { fall: -30, life: rnd(.35, .7) });
    if (!sigh && t >= 990) { sigh = true; for (let i = 14; i--;) F.puff('heal', p.x + rnd(-.45, .45) * p.w, p.t, rnd(-24, 24), rnd(-70, -20), 5 * k, rnd(12, 20) * k, rnd(.3, .5), { a: .4 }); }
  } };
});

/** @type {Way} */
export const drawPoison = timed((w) => {
  const { S, F, hi: g, k, view: v } = w, p = w.opts?.self === false ? foe(w, 130) : w.me, s = Math.min(26 * k, p.h * .55), top = room(w, p, 74 * k), m = top.m, PULL = [330, 920], CRUSH = 1010, X = p.x + p.w * .06, near = (m < 0 ? p.t : p.t + p.h) - m * p.h * .2;
  const roots = Array.from({ length: 7 }, (_, i) => ({ x: p.l + p.w * (.12 + .76 * i / 6), y: p.y + rnd(-.28, .28) * p.h, T: rnd(0, 130), ph: rnd(0, 6) })); let shut = false;
  const spots = Array.from({ length: 8 }, () => ({ x: p.l + rnd(.08, .92) * p.w, y: p.t + rnd(.15, .85) * p.h, r: rnd(4, 9) * k, T: rnd(0, 380) }));
  return { ms: 1270, begin() { ride(w, p.el, 0, 1240, (t) => { const ill = 1 - both(part(t, PULL[0], PULL[1])), j = Math.sin(t / 23) * 2 * ill; return { transform: css(j, 0, Math.sin(t / 41) * 1.3 * ill, 1, 1 + .05 * hump(t, 960, 1240)), filter: `sepia(${(.75 * ill).toFixed(2)}) hue-rotate(${(48 * ill).toFixed(0)}deg) saturate(${(1 + .5 * ill).toFixed(2)})` }; }, 44); }, step(t) {
    for (const z of spots) { const q = part(t, 0, 120) * (1 - part(t, PULL[0] + z.T, PULL[0] + z.T + 160)); if (q <= 0) continue; g.beginPath(); g.ellipse(z.x, z.y, z.r * q, z.r * .8 * q, z.T, 0, TAU); ink(g, 'rgba(150, 190, 62, .85)', 1.2, 'rgba(60, 84, 20, .9)'); g.beginPath(); g.arc(z.x - z.r * .25 * q, z.y - z.r * .25 * q, z.r * .24 * q, 0, TAU); g.fillStyle = '#f0ffc0'; g.fill(); }
    const come = out(part(t, 40, 300), 2), pull = both(part(t, PULL[0], PULL[1])), go = inn(part(t, 1100, 1260), 1.5), y = mix(near + m * 34 * k, mix(near, near + m * Math.min(top.h * .62, 46 * k), pull), come), al = part(t, 40, 140) * (1 - go), curl = t < CRUSH ? .32 + .22 * Math.sin(t / 60) * pull : mix(.5, 1, part(t, CRUSH, CRUSH + 60));
    // нити яда: выдёргиваются с концом и наматываются на горсть
    if (t > PULL[0] - 60 && t < CRUSH) for (const r of roots) { const q = out(part(t, PULL[0] - 60 + r.T, PULL[0] + 100 + r.T)), end = inn(part(t, PULL[0] + 160 + r.T, PULL[1] + 40), 1.4); if (q <= 0 || end >= 1) continue; const f = (/** @type {number} */ u) => /** @type {P} */ ([mix(r.x, X, u ** 1.3) + Math.sin(u * 9 + t / 55 + r.ph) * 5 * k * (1 - u), mix(r.y, y, u)]); ribbon(g, line(14, f, mix(1 - q, 1, end), 1), (u) => (1.1 + 2.6 * (1 - u)) * k); ink(g, '#a5c65a', 1.1, '#3f5a16'); }
    const ball = part(t, PULL[0] + 60, PULL[1]) * (t < CRUSH ? 1 : 0); if (ball > 0) { g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = s * .62 * ball * (1 + .16 * Math.sin(i * 2.7 + t / 70)); g.lineTo(X + Math.cos(a) * r, y + m * s * .1 + Math.sin(a) * r); } g.closePath(); ink(g, '#bfe06a', 1.5, '#3f5a16'); }
    if (al > 0) at(g, X, y + m * s * .5, m < 0 ? Math.PI / 2 : -Math.PI / 2, 1, 1, () => { F.light(g, 0, 0, s * 2, .35 * al, '255, 206, 140'); hand(g, s, { c: GOLD, arm: .8, al, curl }); });
    if (!shut && t >= CRUSH) { shut = true; tug(S, p.el, 0, m * 5, 240); for (let i = 22; i--;) F.puff('dust', X + rnd(-8, 8), y, rnd(-90, 90), rnd(-60, 90), 3 * k, rnd(7, 13) * k, rnd(.3, .6), { a: .7 }); burst(w, X, y, 14, 'poi', 170, { life: rnd(.2, .4) }); }
    if (v && t < PULL[0] && often(.4)) F.puff('poi', p.x + rnd(-.4, .4) * p.w, p.t + 4, rnd(-14, 14), rnd(-40, -10), 3 * k, rnd(8, 13) * k, rnd(.4, .6), { a: .5 });
  } };
});

/** @type {Way} */
export const wipeClean = timed((w) => {
  const { S, F, hi: g, me: p, k } = w, s = Math.min(26 * k, p.h * .54), A = [330, 680], B = [760, 1040], x0 = p.l - s * .6, x1 = p.l + p.w + s * .6, C = ['#3b1d5e', '#7b45b8', '#f3dcff'], bands = [[-.3, .62], [.18, -.5], [.62, .4]], pour = pourNow;
  const X = (/** @type {number} */ t) => (t < A[1] ? mix(x0, x1, both(part(t, A[0], A[1]))) : mix(x1, x0, both(part(t, B[0], B[1]))));
  /** @type {{x: number, y: number, T: number, v: number, c: string}[]} */ const drops = []; let last = x0, done = false;
  return { ms: 1300, begin() { pour(p.el); ride(w, p.el, 0, 1280, (t) => { const tied = 1 - part(t, A[0], A[1]), q = hump(t, 1030, 1280); return { transform: css(Math.sin(t / 27) * 1.2 * tied, 0, 0, 1 - .035 * tied + .03 * q, 1 - .06 * tied + .06 * q), filter: `brightness(${(1 - .25 * tied + .3 * q).toFixed(2)})` }; }, 44); }, step(t) {
    const x = X(t), first = t < A[1], bind = out(part(t, 0, 260)), left = first ? 1 : 1 - part(t, B[0], B[1]);
    // письмена: первый проход снимает верхние ленты, на второй остаются бледные разводы
    if (left > 0) { g.save(); g.beginPath(); const pad = 5 * k; if (first) g.rect(Math.max(x, p.l - pad), p.t - pad, p.l + p.w + pad - Math.max(x, p.l - pad), p.h + pad * 2); else g.rect(p.l - pad, p.t - pad, Math.max(0, x - p.l + pad), p.h + pad * 2); g.clip(); g.globalAlpha = first ? 1 : .34; bands.forEach(([u, tilt], i) => runes(g, line(12, (q) => /** @type {P} */ ([mix(p.l - pad, p.l + p.w + pad, q), p.y + (u - .16) * p.h * .8 + tilt * p.h * (q - .5) + Math.sin(q * 5 + t / 200 + i) * 2 * k]), i % 2 ? 1 - bind : 0, i % 2 ? 1 : bind), 11 * k, C, (i % 2 ? 1 : -1) * t / 26)); g.restore(); }
    // мокрый след ладони
    if (t > A[0] && t < B[1] + 160) { const wet = (1 - part(t, B[1], B[1] + 160)) * .5, a = first ? p.l : p.l, b = first ? clamp(x, p.l, p.l + p.w) : p.l + p.w; g.save(); g.beginPath(); g.roundRect(p.l, p.t, p.w, p.h, 9); g.clip(); g.globalAlpha = wet; for (let i = 0; i < 5; i++) { const y = p.t + p.h * (.14 + .18 * i); g.beginPath(); g.moveTo(a, y); for (let q = 1; q <= 8; q++) g.lineTo(mix(a, b, q / 8), y + Math.sin(q * 1.7 + i * 2) * 1.6 * k); g.strokeStyle = i % 2 ? '#d8f4ff' : '#9fdcf2'; g.lineWidth = (i % 2 ? 1.4 : 3) * k; g.stroke(); } g.restore(); }
    if (t > A[0] && t < B[1] && Math.abs(x - last) > 7 * k && x > p.l && x < p.l + p.w) { last = x; drops.push({ x: x + rnd(-6, 6), y: p.t + rnd(.2, .8) * p.h, T: t, v: rnd(50, 120), c: Math.random() < (first ? .65 : .2) ? '#8a55c8' : '#b4e6fa' }); }
    for (const d of drops) { const q = (t - d.T) / 1000, y = d.y + d.v * q + 260 * q * q, a = 1 - part(t, d.T + 330, d.T + 520); if (a <= 0) continue; g.globalAlpha = a; g.beginPath(); g.moveTo(d.x, y - 9 * k); g.quadraticCurveTo(d.x + 3.6 * k, y, d.x, y + 2.6 * k); g.quadraticCurveTo(d.x - 3.6 * k, y, d.x, y - 9 * k); g.fillStyle = d.c; g.fill(); g.globalAlpha = 1; }
    const al = part(t, 180, 280) * (1 - part(t, B[1], B[1] + 120)); if (al > 0) { const lean = first ? .3 : -.3; at(g, x, p.y + 2 * k, -Math.PI / 2 + lean, 1, first ? 1 : -1, () => hand(g, s, { c: GOLD, arm: .8, al })); F.light(g, x, p.y, s * 1.8, .4 * al, '190, 236, 255'); if (x > p.l && x < p.l + p.w) for (let i = times(1.1); i--;) F.dot('d', x, p.y + rnd(-.5, .5) * p.h, rnd(-90, 90), rnd(-120, 40), { r: rnd(1, 2.3) * k, c: ['#eafcff', '#7cc4e2'], life: rnd(.3, .5), fall: 420 }); }
    if (!done && t >= B[1]) { done = true; burst(w, p.x, p.y, 18, 'water', 200); }
  } };
});

// ── КЛЯТВА ПРЕДАННОСТИ ──

/** @type {Way} */
export const sunBlade = timed((w) => {
  const { S, F, hi: g, lo, me: p, k } = w, { m, h } = room(w, p, 142 * k), L = h * .86, b = clamp(L * .056, 5, 7.4 * k), OUT = h * .14, UP = [60, 360], RUN = [420, 760], SWING = [860, 1060], DOWN = [1120, 1330], root = m < 0 ? p.t : p.t + p.h, near = w.list.filter((q) => q.el !== p.el && Math.hypot(q.x - p.x, q.y - p.y) < 250 * k), dir = free(w); let cut = false;
  const crust = Array.from({ length: 16 }, (_, i) => ({ q: i / 16, gone: false, e: [rnd(1.05, 1.45), rnd(1.05, 1.45)], c: i % 3 }));
  return { ms: 1380, begin() { ride(w, p.el, 0, 1360, (t) => { const push = hump(t, 0, 260), sw = hump(t, SWING[0], SWING[1]); return { transform: css(dir * 6 * sw, -m * 4 * push, dir * 2 * sw, 1 + .02 * push, 1 - .07 * push) }; }, 40); }, step(t) {
    const rise = out(part(t, UP[0], UP[1]), 2) * (1 - inn(part(t, DOWN[0], DOWN[1]), 1.6)), run = both(part(t, RUN[0], RUN[1])), sun = run * (1 - part(t, DOWN[0] + 60, DOWN[1])); if (rise <= .01) return;
    const swing = both(part(t, SWING[0], SWING[1])), a = m * Math.PI / 2 + dir * (-.5 * hump(t, 760, SWING[0] + 60) + Math.sin(swing * Math.PI) * 1.05), y0 = root + m * OUT * rise - m * (1 - rise) * L * 1.05, tip = [p.x + Math.cos(a) * L * .7, y0 + Math.sin(a) * L * .7];
    // от голого света у соседей ложатся тени: прочь от клинка
    if (sun > .05) w.gaps(lo, () => { for (const q of near) { const d = Math.hypot(q.x - tip[0], q.y - tip[1]) || 1, u = [(q.x - tip[0]) / d * 26 * k, (q.y - tip[1]) / d * 26 * k]; lo.fillStyle = `rgba(18, 12, 30, ${.34 * sun})`; for (let i = 1; i <= 4; i++) { lo.beginPath(); lo.roundRect(q.l + u[0] * i / 4, q.t + u[1] * i / 4, q.w, q.h, 9); lo.globalAlpha = .5; lo.fill(); lo.globalAlpha = 1; } } F.light(lo, tip[0], tip[1], 190 * k, .5 * sun, '255, 224, 150'); });
    g.save(); g.beginPath(); if (m < 0) g.rect(-9999, -9999, 19998, 9999 + root); else g.rect(-9999, root, 19998, 9999); g.clip();
    at(g, p.x, y0, a, 1, 1, () => {
      F.light(g, L * .55, 0, L * .7, .55 * sun, '255, 226, 150'); sword(g, L, b);
      if (sun > 0) { const e = L * run; g.beginPath(); g.moveTo(0, -b); g.lineTo(Math.min(e, L - b * 2.6), -b * .86); g.lineTo(e, 0); g.lineTo(Math.min(e, L - b * 2.6), b * .86); g.lineTo(0, b); g.closePath(); g.fillStyle = wash(g, 0, 0, L, 0, ['#ffc65c', '#fff3c8', '#ffffff']); g.fill(); g.strokeStyle = '#e09a2c'; g.lineWidth = 1.6; g.stroke(); }
      // ржавая корка: рваный чехол по форме клинка, трещины там, где её уже подпирает свет
      const left = crust.filter((c) => c.q >= run - .001), half = (/** @type {number} */ q) => (q > .86 ? Math.max(.12, (1 - q) / .14) : 1) * b; if (left.length) { const up = left.map((c) => /** @type {P} */ ([c.q * L, -half(c.q) * c.e[0]])), low = left.map((c) => /** @type {P} */ ([c.q * L + L * .02, half(c.q) * c.e[1]])).reverse(); poly(g, [...up, [L * 1.015, 0], ...low], true); ink(g, wash(g, 0, -b, 0, b, ['#8a6a4e', '#5d4636', '#3d2f28']), 1.5, '#241a16'); for (const c of left) { const x = c.q * L + L * .02, z = half(c.q); if (c.c < 2) { g.beginPath(); g.ellipse(x + L * .02, (c.e[0] - 1.25) * z * 3, L * .018, z * .3, 0, 0, TAU); g.fillStyle = c.c ? '#a9714a' : '#3a2c25'; g.fill(); } if (c.q < run + .3 && run > 0) { g.beginPath(); g.moveTo(x, -z); g.lineTo(x + L * .012, -z * .2); g.lineTo(x - L * .01, z * .3); g.lineTo(x + L * .008, z); g.strokeStyle = `rgba(255, 220, 130, ${1 - (c.q - run) / .3})`; g.lineWidth = 1.5; g.stroke(); } } }
    });
    g.restore();
    for (const c of crust) if (!c.gone && c.q < run) { c.gone = true; const x = p.x + Math.cos(a) * c.q * L, y = y0 + Math.sin(a) * c.q * L; for (let i = 3; i--;) F.shard(x, y, rnd(-190, 190), rnd(-150, 90), rnd(3, 6) * k, ['#a9714a', '#5d4636', '#2f231d'], { life: rnd(.35, .7) }); for (let i = 4; i--;) F.spark(x, y, rnd(-160, 160), rnd(-160, 60), 'rad'); }
    if (sun > .5 && t < DOWN[0]) { if (often(.7)) F.spark(p.x + Math.cos(a) * L * rnd(.2, 1), y0 + Math.sin(a) * L * rnd(.2, 1), rnd(-30, 30), rnd(-60, 20), 'rad', { fall: 60 }); }
    if (swing > 0 && t < SWING[1] + 160) { const f = 1 - part(t, SWING[1] - 40, SWING[1] + 160); g.save(); g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 12; i++) { const u = clamp(swing - i / 12 * .34), z = m * Math.PI / 2 + dir * Math.sin(u * Math.PI) * 1.05; g.lineTo(p.x + Math.cos(z) * L * .92, y0 + Math.sin(z) * L * .92); } g.strokeStyle = `rgba(255, 240, 196, ${.75 * f})`; g.lineWidth = 7 * k; g.stroke(); g.restore(); }
    if (!cut && t >= (SWING[0] + SWING[1]) / 2) { cut = true; shove(S, { x: p.x, y: root }, { push: 6, far: 130, list: rest(w) }); }
  } };
});

/** @type {Way} */
export const roseLight = timed((w) => {
  const { S, F, hi: g, me: p, view: v, k } = w, R = Math.min(104 * k, v.w * .27), OPEN = [40, 520], SUN = [480, 700], SHUT = [1300, 1560], dir = free(w), hot = foe(w, 170), C = ['58, 124, 240', '236, 72, 62', '250, 196, 70', '74, 188, 126', '156, 92, 226', '84, 200, 232']; let hiss = false;
  return { ms: 1580, begin() {
    ride(w, p.el, 0, 1560, (t) => { const q = hill(t, 80, 420, 1300, 1540); return { transform: css(0, 0, 0, 1 + .04 * q), filter: `brightness(${(1 + .2 * part(t, SUN[0], SUN[1]) * q).toFixed(2)})` }; }, 30);
    if (hot.el !== p.el) ride(w, hot.el, 940, 1400, (t) => { const q = hill(t, 940, 1000, 1240, 1400); return { transform: css(Math.sin(t / 15) * 2.4 * q + (hot.x - p.x > 0 ? 7 : -7) * q, 0, 0, 1 - .05 * q), filter: `brightness(${(1 + .5 * q).toFixed(2)}) sepia(${(.5 * q).toFixed(2)})` }; }, 34);
  }, step(t) {
    const open = part(t, OPEN[0], OPEN[1]) * (1 - part(t, SHUT[0], SHUT[1])), lit = both(part(t, SUN[0], SUN[1])) * (1 - part(t, 1230, 1360)), go = both(part(t, 560, 960));
    if (lit > 0) { // свет из окна
      const cx = mix(p.x - dir * v.w * .5, hot.x, go), cy = mix(p.y + 60 * k, hot.y, go), Z = 104 * k * Math.min(1.35, w.f); g.save(); g.translate(cx, cy); g.transform(1, 0, -.42 * dir, .72, 0, 0); roseGlow(g, Z, -Math.PI / 2 + .1 * go, lit); g.restore();
      // пылинки в луче между окном и пятном
      for (let i = times(1.3); i--;) { const q = Math.random(); F.dot('s', mix(p.x, cx, q) + rnd(-30, 30) * k, mix(p.y, cy, q) + rnd(-26, 26) * k, rnd(-14, 14), rnd(-14, 14), { ramp: [[1, `rgb(${s0(i)})`]], r: rnd(.5, 1.2), life: rnd(.4, .8), len: 0 }); }
    }
    if (open > 0) { behind(g, p, 1, () => { F.light(g, p.x, p.y, R * 1.7, .6 * lit, '255, 232, 170'); at(g, p.x, p.y, 0, 1, 1, () => roseWindow(g, R, open, lit, -Math.PI / 2 + .12 * Math.sin(t / 900))); }); }
    if (open > .1 && open < .98 && t < OPEN[1] && often(.6)) { const a = rnd(0, TAU); F.puff('dust', p.x + Math.cos(a) * R, p.y + Math.sin(a) * R, Math.cos(a) * 60, Math.sin(a) * 60, 3 * k, 9 * k, .35, { a: .55 }); }
    if (!hiss && t >= 950 && hot.el !== p.el) { hiss = true; for (let i = 16; i--;) F.puff('fog', hot.x + rnd(-.45, .45) * hot.w, hot.t + rnd(0, .4) * hot.h, rnd(-30, 30), rnd(-150, -50), 5 * k, rnd(14, 26) * k, rnd(.4, .8), { a: .5 }); burst(w, hot.x, hot.y, 14, 'rad', 190); }
  } };
  /** @param {number} i */ function s0(i) { return C[(i * 5 + Math.floor(rnd(0, 6))) % 6]; }
});

// ── КЛЯТВА ДРЕВНИХ ──

/** @type {Way} */
export const wildTendrils = timed((w) => {
  const { S, F, hi: g, lo, me, k } = w, p = foe(w, 140), RUN = 260, GROW = [230, 640], TIGHT = 700, OFF = [1060, 1330], N = 6, W = p.w / 2 + 11 * k, H = p.h / 2 + 11 * k;
  // усик: корень в щели, перекинулся через плитку, на том боку закрутился штопором
  const vines = Array.from({ length: N }, (_, i) => { const m = i % 2 ? 1 : -1, x = mix(-.8, .8, (i + .5) / N) + rnd(-.05, .05), x1 = clamp(x + rnd(-.3, .3), -.9, .9), T = i * 42; return { m, T, r: rnd(10, 14) * k, f: (/** @type {number} */ q, /** @type {number} */ grip, /** @type {number} */ R) => { const u = Math.min(1, q / .62), z = Math.max(0, (q - .62) / .38), a = z * 9.4, sq = 1 - .14 * grip; return /** @type {P} */ ([p.x + mix(x, x1, u) * W * sq + Math.sin(u * 5.6 + i * 1.7) * 13 * k * (1 - .45 * grip) + (z ? Math.sin(a) * R * (1 - z * .72) : 0), p.y + (mix(m, -m, u) * H * sq - m * Math.sin(u * Math.PI) * 3 * k) - (z ? m * (1 - Math.cos(a) * (1 - z * .72)) * R * .9 : 0)]); } }; });
  let snap = false; const away = Math.atan2(p.y - me.y, p.x - me.x);
  return { ms: 1360, begin() { S.move(me.el, [{ transform: 'none' }, { transform: 'translateY(-7px)', offset: .35 }, { transform: 'translateY(3px) scale(1.02, .9)', offset: .6 }, { transform: 'none' }], { duration: 260, easing: 'ease-in' }); if (p.el !== me.el) ride(w, p.el, GROW[0], OFF[1], (t) => { const fight = hill(t, 360, 460, TIGHT - 40, TIGHT), hold = hill(t, TIGHT, TIGHT + 50, OFF[0], OFF[1]); return { transform: css(Math.sin(t / 33) * 5 * fight + Math.sin(t / 14) * 1.1 * hold, -4 * fight, Math.sin(t / 47) * 3 * fight, 1 - .08 * hold, 1 - .12 * hold), filter: `brightness(${(1 - .2 * hold).toFixed(2)})` }; }, 50); }, step(t) {
    const run = both(part(t, 120, RUN + 40)), dim = 1 - part(t, RUN + 60, RUN + 260); if (run > 0 && dim > 0) w.gaps(lo, () => { const f = (/** @type {number} */ q) => /** @type {P} */ ([mix(me.x, p.x, q) + Math.sin(q * 11) * 12 * k * Math.sin(q * Math.PI), mix(me.y, p.y, q)]); for (const [z, c] of /** @type {[number, string][]} */ ([[16, `rgba(70, 170, 90, ${.4 * dim})`], [6, `rgba(190, 255, 170, ${.9 * dim})`]])) { ribbon(lo, line(18, f, Math.max(0, run - .55), run), (q) => z * k * q ** .6); lo.fillStyle = c; lo.fill(); } });
    const grip = over(part(t, TIGHT, TIGHT + 150)), fade = part(t, OFF[0], OFF[1]);
    for (const v of vines) { const q = out(part(t, GROW[0] + v.T, GROW[1] + v.T), 1.6) * (1 - inn(part(t, OFF[0] + v.T, OFF[1] - 20), 1.3)); if (q <= .02) continue; const R = mix(v.r * 1.5, v.r * .82, grip), pts = line(34, (u) => v.f(u, grip, R), 0, q);
      for (const [z, c] of /** @type {[number, string][]} */ ([[7.5, 'rgba(120, 236, 160, .16)'], [3.6, 'rgba(20, 66, 44, .75)'], [2.4, 'rgba(142, 232, 166, .82)'], [.8, 'rgba(240, 255, 226, .95)']])) { ribbon(g, pts, (u) => z * k * (1 - .7 * u)); g.fillStyle = c; g.fill(); }
      for (const [u, s] of [[.2, 1], [.42, -1], [.62, 1]]) { const z = over(clamp((q - u) / .12)); if (z <= 0) continue; const [x, y] = v.f(u, grip, R), [x2, y2] = v.f(u + .03, grip, R); at(g, x, y, Math.atan2(y2 - y, x2 - x) + s * .95, z, z, () => { g.globalAlpha = .82; leaf(g, 12 * k, s > 0 ? '#8fdcae' : '#cdf6d6'); g.globalAlpha = 1; }); } }
    if (!snap && t >= TIGHT) { snap = true; shove(S, p, { push: 5, far: 100, list: rest(w, p) }); for (let i = 16; i--;) { const [x, y] = round(p, Math.random(), 4); F.spark(x, y, rnd(-130, 130), rnd(-150, 50), 'leaf'); } }
    if (fade > 0 && fade < .8 && often(1)) { const [x, y] = round(p, Math.random(), 6); F.spark(x, y, Math.cos(away) * 20 + rnd(-30, 30), rnd(-70, -20), 'fey', { ramp: [[.4, '#eaffd8'], [1, '#6cc47a']], fall: -20, life: rnd(.3, .6) }); }
  } };
});

const YEAR = [['#ffd3e2', '#fff2f6', '#f7a9c6', '#d9efb0'], ['#5fa04a', '#7fbf5a', '#3f7f46', '#9ccf6a'], ['#e07a2c', '#f2b33c', '#c4452c', '#f6d36a'], ['#e6f0fa', '#ffffff', '#b9cde2', '#d3e2f2'], ['#6bb04f', '#8fd45e', '#4a9048', '#b6e27a']];
/** @type {Way} */
export const greatTree = timed((w) => {
  const { S, F, hi: g, me: p, k } = w, GROW = [60, 430], TURN = [400, 640, 880, 1120], OFF = [1440, 1740], N = 15, H = 56 * k;
  const limbs = Array.from({ length: N }, (_, i) => { const q = (i + rnd(-.18, .18)) / N, [x, y, nx, ny] = round(p, q, -3), L = Math.min(H * rnd(.78, 1.16), ny < 0 ? Math.max(20 * k, p.t - w.view.t + 16 * k) : H * 2), a = Math.atan2(ny * p.h, nx * p.w), b = rnd(-.5, .5); return { q, L, T: Math.abs(q - .5) * 190, f: (/** @type {number} */ u) => /** @type {P} */ ([x + Math.cos(a + b * u) * L * u, y + Math.sin(a + b * u) * L * u * .92 - 6 * k * u * u]) }; });
  // год идёт волной слева направо
  const season = (/** @type {number} */ t, /** @type {number} */ q) => TURN.reduce((n, T) => n + (t > T + 150 * Math.abs(Math.sin(q * Math.PI)) ? 1 : 0), 0); let stamped = false;
  return { ms: 1780, begin() { ride(w, p.el, 0, 1760, (t) => { const q = hill(t, 60, 400, OFF[0], OFF[1]); return { transform: css(0, Math.sin(t / 260) * 1.4 * q, Math.sin(t / 340) * .7 * q, 1 + .07 * q) }; }, 40); }, step(t) {
    const cold = hill(t, TURN[2] + 40, TURN[2] + 140, TURN[3], TURN[3] + 90); behind(g, p, 0, () => { F.light(g, p.x, p.y, p.w * .8, .35 * hill(t, 100, 400, OFF[0], OFF[1]), '176, 236, 140');
      for (const b of limbs) { const grow = out(part(t, GROW[0] + b.T, GROW[1] + b.T), 1.8) * (1 - inn(part(t, OFF[0] + b.T * .5, OFF[1]), 1.5)); if (grow <= .02) continue; const n = season(t, b.q); bough(g, b.f, grow, 7 * k, 14 * k, 6, t, YEAR[n], n === 3 ? .55 : 0); if (n === 3 && cold > 0) { g.globalAlpha = cold; g.beginPath(); for (let i = 0; i <= 8; i++) { const [x, y] = b.f(i / 8 * grow); g.lineTo(x, y - 3 * k); } g.strokeStyle = '#ffffff'; g.lineWidth = 3 * k; g.lineCap = 'round'; g.stroke(); g.globalAlpha = 1; } } });
    // что время года роняет
    for (let j = times(t > GROW[1] && t < OFF[0] ? 1.5 : 0); j--;) { const b = limbs[Math.floor(rnd(0, N))], n = season(t, b.q), [x, y] = b.f(rnd(.4, 1)); if (n === 0 || n === 2) F.shard(x, y, rnd(-50, 50), rnd(0, 60), rnd(2.4, 4.6) * k, [YEAR[n][Math.floor(rnd(0, 4))], YEAR[n][0], ''], { vz: rnd(20, 90), life: rnd(.5, .9), fall: 60, spin: rnd(-6, 6) }); else if (n === 3) F.dot('s', x, y, rnd(-26, 26), rnd(30, 80), { ramp: [[1, '#ffffff']], r: rnd(.9, 2), len: 0, life: rnd(.4, .8) }); }
    if (!stamped && t >= GROW[1] - 60) { stamped = true; shove(S, p, { push: 9, far: 130, list: rest(w) }); }
  } };
});

// ── КЛЯТВА МЩЕНИЯ ──

/** @type {Way} */
export const threeSwords = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 150), HIT = [270, 430, 640], OFF = [1080, 1380], L = Math.max(96 * k, p.h + 44 * k), b = 9.5 * k, X = [p.l - 12 * k, p.l + p.w + 12 * k, p.x], Y = [p.t + p.h * .92, p.t + p.h * .92, p.t + 5 * k], n = { i: 0 };
  return { ms: 1400, begin() { press(S, me.el, .6); if (p.el !== me.el) ride(w, p.el, HIT[0], OFF[1], (t) => { // метнулась от одного меча к другому, а третий встал перед самым носом
    const a = out(part(t, HIT[0], HIT[0] + 90)) * (1 - both(part(t, HIT[1] - 20, HIT[1] + 60))), c = out(part(t, HIT[1], HIT[1] + 80)) * (1 - both(part(t, HIT[2] - 60, HIT[2]))), low = hill(t, HIT[2], HIT[2] + 60, OFF[0] + 60, OFF[1]); return { transform: css(8 * k * a - 8 * k * c + Math.sin(t / 13) * 1.5 * low, 6 * k * low, 2.5 * a - 2.5 * c, 1 - .06 * low, 1 - .2 * low), filter: `brightness(${(1 - .28 * low).toFixed(2)}) saturate(${(1 - .5 * low).toFixed(2)})` }; }, 60); }, step(t) {
    for (let i = 0; i < 3; i++) {
      const T = HIT[i], q = inn(part(t, T - 170, T), 1.5), gone = part(t, OFF[0] + i * 40, OFF[1] - 40 + i * 20); if (t < T - 170 || gone >= 1) continue; const y = mix(v.t - 20, Y[i], q), jar = t > T ? Math.sin((t - T) / 11) * .07 * Math.exp(-(t - T) / 130) : 0, heat = t < T ? 1 : mix(1, .45, part(t, T, T + 500));
      // третий меч встаёт перед ней: остриё в верхнем крае; уходят, рассыпаясь углями сверху вниз
      g.save(); g.beginPath(); g.rect(-9999, y - L * 1.6 * (1 - gone), 19998, 9999); g.clip(); at(g, X[i], y, Math.PI / 2 + jar + [.05, -.05, 0][i], 1, 1, () => { g.translate(-L, 0); headsman(g, L, b, heat); }); g.restore(); if (t < T + 260) F.light(g, X[i], y, 60 * k * (1 - part(t, T, T + 260)) + 10, .6, '255, 90, 50');
      if (t < T && often(1)) F.spark(X[i] + rnd(-8, 8), y - L, rnd(-30, 30), rnd(-80, 0), 'fire'); if (gone > 0) for (let j = times(1.4); j--;) F.spark(X[i] + rnd(-1, 1) * b, y - L * 1.6 * (1 - gone), rnd(-50, 50), rnd(-90, 10), 'fire', { life: rnd(.25, .6) });
      if (n.i === i && t >= T) { n.i++; shove(S, { x: X[i], y: Y[i] }, { push: [6, 6, 10][i], far: 130, list: rest(w, p) }); burst(w, X[i], Y[i], 20, 'fire', 260); for (let j = 6; j--;) F.shard(X[i], Y[i], rnd(-160, 160), rnd(-120, 40), rnd(3, 6) * k, ['#cdbfa9', '#7d7061', '#3b342d'], { life: rnd(.35, .6) }); dust(w, X[i], Y[i], 26 * k, 6); }
    }
  } };
});

/** @type {Way} */
export const waxOath = timed((w) => {
  const { S, F, hi: g, me, k } = w, p = foe(w, 145), a = Math.atan2(p.y - me.y, p.x - me.x), X = p.x + p.w * .24, Y = p.y + 1, s = Math.min(21 * k, p.h * .46), SPLAT = 290, PRESS = 560, UP = 760, TIE = [800, 960], OFF = [1200, 1440]; let hit = false, set = false, tied = false;
  const start = [me.x + Math.cos(a) * me.w * .2, me.y];
  return { ms: 1460, begin() { S.move(me.el, [{ transform: 'none' }, { transform: css(-Math.cos(a) * 6, -Math.sin(a) * 5, 0, .98), offset: .3 }, { transform: css(Math.cos(a) * 9, Math.sin(a) * 7), offset: .5 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
    if (p.el !== me.el) ride(w, p.el, SPLAT, OFF[1], (t) => { const h = hump(t, SPLAT, SPLAT + 170), d = hill(t, PRESS - 30, PRESS, UP, UP + 90), y = hump(t, TIE[1] - 20, TIE[1] + 240); return { transform: css(Math.cos(a) * 7 * h - Math.cos(a) * 9 * y, Math.sin(a) * 6 * h + 5 * d - Math.sin(a) * 8 * y, 2 * h - 2.6 * d, 1 - .02 * d, 1 - .13 * d) }; }, 50); }, step(t) {
    if (t < SPLAT) { // комок сургуча летит и тянет хвост
      const q = part(t, 70, SPLAT); if (q > 0) { const f = (/** @type {number} */ u) => /** @type {P} */ ([mix(start[0], X, u), mix(start[1], Y, u) - Math.sin(u * Math.PI) * 44 * k]), pts = line(10, f, Math.max(0, q - .24), q); ribbon(g, pts, (u) => (2 + 8 * u) * k); ink(g, '#d93430', 1.5, '#4a0811'); const [x, y] = f(q); g.beginPath(); g.ellipse(x, y, 11 * k, 8.5 * k, a, 0, TAU); ink(g, '#ff6a4a', 1.6, '#4a0811'); g.beginPath(); g.arc(x - 3 * k, y - 3 * k, 2.4 * k, 0, TAU); g.fillStyle = '#ffd9c0'; g.fill(); F.light(g, x, y, 34 * k, .5, '255, 110, 70'); }
      return;
    }
    if (!hit) { hit = true; shove(S, p, { push: 4, far: 80, list: rest(w, p) }); for (let i = 14; i--;) F.dot('d', X, Y, rnd(-220, 220), rnd(-200, 60), { r: rnd(1.6, 3.8) * k, c: ['#ff6a4a', '#a51c24'], vz: rnd(40, 160), life: rnd(.4, .7), fall: 200 }); }
    const hot = 1 - part(t, UP, UP + 200), sink = inn(part(t, OFF[0], OFF[1]), 1.6), sq = over(part(t, SPLAT, SPLAT + 170)), flat = 1 + .16 * part(t, PRESS - 10, PRESS + 30); if (sink < 1) at(g, X + (t > PRESS && t < UP ? 0 : 0), Y, -.12, mix(.4, 1, sq) * flat * (1 - .5 * sink), mix(1.5, 1, sq) * (1 - .5 * sink), () => { g.globalAlpha = 1 - sink; wax(g, s, hot, part(t, PRESS, PRESS + 40)); g.globalAlpha = 1; }); F.light(g, X, Y, s * 2.4, .4 * hot, '255, 100, 60');
    const fall = inn(part(t, PRESS - 190, PRESS), 1.8), lift = inn(part(t, UP, UP + 230), 1.3); if (t > PRESS - 190 && lift < 1) { const y = Y - (1 - fall) * 130 * k - lift * 150 * k; g.globalAlpha = part(t, PRESS - 190, PRESS - 110) * (1 - lift); at(g, X, y, .1 * Math.sin(part(t, PRESS, UP) * TAU), 1, 1, () => stamp(g, s * .98)); g.globalAlpha = 1; }
    if (!set && t >= PRESS) { set = true; shove(S, { x: X, y: Y }, { push: 7, far: 110, list: rest(w, p) }); for (let i = 10; i--;) F.puff('fog', X + rnd(-1, 1) * s, Y, rnd(-50, 50), rnd(-70, -20), 3 * k, rnd(9, 15) * k, rnd(.3, .55), { a: .4 }); }
    if (t > TIE[0]) { // нить того же сургуча: дошла и натянулась
      const q = out(part(t, TIE[0], TIE[1]), 1.6), off = inn(part(t, OFF[0], OFF[1] - 30), 1.5), tight = part(t, TIE[1] - 40, TIE[1] + 30), sag = (1 - tight) * 26 * k, buzz = Math.sin(t / 9) * 4 * k * tight * Math.exp(-(t - TIE[1]) / 130), f = (/** @type {number} */ u) => /** @type {P} */ ([mix(X, me.x, u), mix(Y, me.y, u) + Math.sin(u * Math.PI) * (sag + buzz)]); const pts = line(16, f, off, q); if (off < q) { coat(g, () => poly(g, pts), [[5 * k, 'rgba(74, 8, 17, .9)'], [3 * k, '#c9282c'], [1 * k, '#ff9c86']]); const [x, y] = f(q); if (q < 1) { g.beginPath(); g.arc(x, y, 4 * k, 0, TAU); ink(g, '#ff6a4a', 1.2, '#4a0811'); } }
      if (!tied && t >= TIE[1]) { tied = true; tug(S, me.el, Math.cos(a) * 6, Math.sin(a) * 5, 260); }
    }
  } };
});

/** @type {Way} */
export const swordWings = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, HIT = 1610, BEAT = 640, X = clamp((v.x - me.x) * .5, -80, 80), OUT = [90, 520], L = Math.min(104 * k, v.w * .27); let n = 0, wind = false;
  const lift = (/** @type {number} */ t) => mix(.12 * out(part(t, 120, 500)), 1, out(part(t, BEAT, BEAT + 260), 2.4)) * (1 - inn(part(t, 1420, HIT), 2.6)), cuts = [-1, 0, 1].map((i) => ({ x: i * 74 * k + rnd(-10, 10), y: rnd(8, 26) * k, a: Math.PI / 2 + i * -.34, L: rnd(50, 74) * k }));
  const flap = (/** @type {number} */ t) => (t < BEAT ? mix(0, -1, both(part(t, OUT[1], BEAT))) : t < BEAT + 130 ? mix(-1, 1, both(part(t, BEAT, BEAT + 130))) : t < 1380 ? mix(1, -.25 + .14 * Math.sin(t / 120), both(part(t, BEAT + 130, BEAT + 400))) : mix(-.25, -1.15, both(part(t, 1380, 1480))));
  const play = carry(w, HIT, {
    pose: (t) => { const h = lift(t); return { x: X * h, y: -38 * k * h + Math.sin(t / 130) * 3 * h, up: h, r: Math.sin(t / 300) * 1.5 * h, sy: 1 - .1 * hump(t, 0, 200) }; },
    shade: 0,
    under(c, t) { const open = part(t, OUT[0], OUT[1]) * (1 - part(t, HIT - 110, HIT)); if (open > .02) for (const s of [-1, 1]) at(c, s * me.w * .3, -me.h * .08, 0, s, 1, () => bladeWing(c, L, open, flap(t))); },
    step(t, q) {
      while (n < 8 && t >= OUT[0] + n * 52) { n++; for (const s of [-1, 1]) for (let i = 4; i--;) F.spark(me.x + s * me.w * .42, me.y - me.h * .2, s * rnd(60, 300), rnd(-190, 60), 'steel'); tug(S, me.el, 0, 0, 80); }
      if (!wind && t >= BEAT + 70) { wind = true; shove(S, { x: me.x + q.x, y: me.y + me.h * .5 }, { push: 13, far: 190, list: rest(w) }); }
      // ветер от лезвий режет лист: порезы светятся и затягиваются
      for (const c of cuts) { const on = out(part(t, BEAT + 50, BEAT + 130)), off = both(part(t, BEAT + 420, BEAT + 900)); if (on <= 0 || off >= 1) continue; const x = me.x + X + c.x, y = me.t + me.h + c.y, ex = Math.cos(c.a) * c.L * on, ey = Math.sin(c.a) * c.L * on, z = (1 - off) * 4.4 * k; ribbon(g, [[x, y], [x + ex * .33, y + ey * .33], [x + ex * .66, y + ey * .66], [x + ex, y + ey]], (u) => z * Math.sin((u * .9 + .05) * Math.PI)); ink(g, '#ffe9d6', 1.6, '#c9302a'); }
      if (t > 900 && t < 1400 && often(.25)) F.spark(me.x + q.x + rnd(-1, 1) * L, me.y + q.y, rnd(-20, 20), rnd(30, 90), 'fire', { life: rnd(.3, .6) });
    },
    land() { press(S, me.el, 1.1); shove(S, me, { push: 16, far: 180, list: rest(w) }); burst(w, me.x, me.y + me.h * .4, 34, 'steel', 360); dust(w, me.x, me.t + me.h, me.w, 18); },
  }), begin = play.begin;
  play.begin = () => { begin?.(); for (const p of w.list) if (p.el !== me.el && Math.hypot(p.x - me.x, p.y - me.y) < 220 * k) ride(w, p.el, 860, HIT, (t) => { const q = hill(t, 860, 1000, HIT - 60, HIT); return { transform: css(clamp((p.x - me.x - X) * .05, -6, 6) * q, clamp((p.y - me.y) * .05, -5, 6) * q + Math.sin(t / 15) * .8 * q), filter: `brightness(${(1 - .22 * q).toFixed(2)})` }; }, 34); };
  return play;
});

// ── КЛЯТВОПРЕСТУПНИК ──

/** @type {Way} */
export const collarDead = timed((w) => {
  const { S, F, hi: g, me, k } = w, p = foe(w, 145), { m, h } = room(w, p, 70 * k), s = h, a = Math.atan2(p.y - me.y, p.x - me.x), dir = Math.sign(me.x - p.x) || 1, RISE = [60, 330], SNAP = [360, 520], COLLAR = 700, TURN = [760, 980], NOD = [1060, 1230], OFF = [1330, 1560], root = m < 0 ? p.t : p.t + p.h; let on = false, clack = 0;
  const nod = (/** @type {number} */ t) => NOD.reduce((z, T) => z + hump(t, T, T + 150), 0);
  return { ms: 1580, begin() { ride(w, me.el, COLLAR - 130, OFF[1], (t) => { const j = hump(t, COLLAR - 130, COLLAR + 60); return { transform: css(-Math.cos(a) * 7 * j, 8 * k * nod(t) - Math.sin(a) * 5 * j, 0, 1, 1 - .05 * nod(t)) }; }, 44); if (p.el !== me.el) ride(w, p.el, 0, OFF[1], (t) => { const q = hump(t, 0, 300), z = hump(t, COLLAR, COLLAR + 200); return { transform: css(Math.sin(t / 21) * 2.4 * q + dir * 8 * z, 8 * k * nod(t - 70), dir * 2 * z), filter: `brightness(${(1 - .25 * hill(t, 80, 300, OFF[0], OFF[1])).toFixed(2)})` }; }, 50); }, step(t) {
    const up = out(part(t, RISE[0], RISE[1]), 1.8) * (1 - inn(part(t, OFF[0], OFF[1]), 1.5)); if (up <= .01) return; const won = part(t, TURN[0], TURN[1]), snaps = SNAP.reduce((z, T) => z + hump(t, T, T + 130), 0), fight = hill(t, COLLAR, COLLAR + 40, TURN[0], TURN[1]), n = nod(t - 70);
    const x = p.x + dir * 13 * k * snaps + Math.sin(t / 17) * 4 * k * fight, y = root - m * 6 * k - m * (1 - up) * s * 1.1 + 9 * k * n, tilt = dir * (.2 * snaps) + Math.sin(t / 29) * .12 * fight + n * .16 * dir, jaw = Math.max(snaps, .5 * fight), eye = won < .5 ? '96, 255, 130' : '186, 120, 255', lit = Math.abs(won * 2 - 1) * (t < OFF[0] ? 1 : 1 - part(t, OFF[0], OFF[1]) * .4);
    g.save(); g.beginPath(); if (m < 0) g.rect(-9999, -9999, 19998, 9999 + root + 3); else g.rect(-9999, root - 3, 19998, 9999); g.clip(); const base = m < 0 ? y : y + s; F.light(g, x, base - s * .5, s * 1.3, .32 * up, eye); at(g, x, base, tilt, 1, 1, () => {
      skull(g, s, jaw, eye, lit); // ошейник под челюстью
      if (t >= COLLAR) { for (const [lw, c] of /** @type {[number, string][]} */ ([[s * .17, '#0f0a1a'], [s * .11, '#6c4fae'], [s * .03, '#d8c4ff']])) { g.beginPath(); g.ellipse(0, -s * .06, s * .29, s * .1, 0, 0, TAU); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); } }
    }); g.restore();
    // цепь: летит кольцом вперёд, потом держит
    if (t > COLLAR - 170 && t < OFF[1] - 60) { const q = inn(part(t, COLLAR - 170, COLLAR), 1.4), away = inn(part(t, OFF[0], OFF[1] - 60), 1.4), sag = (t < COLLAR ? 10 : 22 * part(t, COLLAR + 180, TURN[1]) + 3) * k, ex = mix(me.x, x, q), ey = mix(me.y, base - s * .06, q), N = Math.max(5, Math.round(Math.hypot(x - me.x, base - me.y) / (10 * k)));
      for (let i = 0; i <= N; i++) { const u = mix(away, 1, i / N), cx = mix(me.x, ex, u), cy = mix(me.y, ey, u) + Math.sin(u * Math.PI) * sag, z = Math.atan2(ey - me.y, ex - me.x); at(g, cx, cy, z, 1, i % 2 ? .4 : 1, () => { g.beginPath(); g.ellipse(0, 0, 7 * k, 4 * k, 0, 0, TAU); g.strokeStyle = '#0f0a1a'; g.lineWidth = 4.4 * k; g.stroke(); g.strokeStyle = i % 2 ? '#8a6ac4' : '#b79cf0'; g.lineWidth = 2.2 * k; g.stroke(); }); } if (t < COLLAR) { g.beginPath(); g.ellipse(ex, ey, s * .24, s * .15, 0, .5, TAU - .5); g.strokeStyle = '#0f0a1a'; g.lineWidth = 6 * k; g.stroke(); g.strokeStyle = '#8a6ac4'; g.lineWidth = 3.4 * k; g.stroke(); } }
    while (clack < 2 && t >= SNAP[clack] + 90) { clack++; for (let i = 5; i--;) F.spark(x, base - s * .2, dir * rnd(20, 130), rnd(-70, 60), 'paper'); }
    if (!on && t >= COLLAR) { on = true; shove(S, p, { push: 7, far: 100, list: rest(w, p) }); burst(w, x, base - s * .06, 20, 'necro', 210); }
    if (t < 420 && often(.6)) F.puff('dust', p.x + rnd(-.3, .3) * p.w, root, rnd(-40, 40), m * rnd(10, 50), 3 * k, rnd(7, 12) * k, .4, { a: .6 });
  } };
});

/** @type {Way} */
export const emptyHelm = timed((w) => {
  const { S, F, hi: g, me: p, k } = w, { m, h } = room(w, p, 88 * k), s = h, root = m < 0 ? p.t : p.t + p.h, UP = [40, 340], VISOR = [400, 640], SHUT = 1240, OFF = [1300, 1540]; let shut = false, howl = false;
  return { ms: 1560, begin() { ride(w, p.el, 0, 1540, (t) => { const push = hump(t, 0, 300), slam = hump(t, SHUT, SHUT + 160); return { transform: css(Math.sin(t / 12) * 1.2 * hill(t, VISOR[1], VISOR[1] + 60, 1160, SHUT), 3 * push + 6 * slam, 0, 1, 1 - .06 * push - .08 * slam) }; }, 50);
    for (const q of w.list) if (q.el !== p.el) { const d = Math.hypot(q.x - p.x, q.y - p.y), T = VISOR[1] - 30 + d * .55, dx = (q.x - p.x) / (d || 1), dy = (q.y - p.y) / (d || 1), f = Math.max(.35, Math.exp(-d / (330 * k))); if (T > 1050) continue; ride(w, q.el, T, 1500, (t) => { // отвернуло, трясёт; лязгнуло забрало, и отпустило
      const z = hill(t, T, T + 90, SHUT, 1490), j = Math.sin(t / 14 + d) * 1.5 * z; return { transform: `perspective(420px) translate(${(dx * 13 * k * f * z + j).toFixed(1)}px, ${(dy * 10 * k * f * z).toFixed(1)}px) rotateY(${(dx * 34 * f * z).toFixed(1)}deg) rotateX(${(-dy * 26 * f * z).toFixed(1)}deg)`, filter: `brightness(${(1 - .34 * f * z).toFixed(2)}) saturate(${(1 - .6 * z).toFixed(2)})` }; }, 44); } }, step(t) {
    const up = out(part(t, UP[0], UP[1]), 1.8) * (1 - inn(part(t, OFF[0], OFF[1]), 1.5)); if (up <= .01) return; const creak = part(t, VISOR[0], VISOR[1]), visor = (creak < 1 ? both(creak) + .05 * Math.sin(creak * 26) * (1 - creak) : 1) * (1 - inn(part(t, SHUT - 70, SHUT), 2)), coal = part(t, VISOR[0] + 80, VISOR[1]) * (1 - part(t, SHUT - 20, SHUT)) * (.86 + .14 * Math.sin(t / 50)), jar = t > SHUT ? Math.sin((t - SHUT) / 12) * 3 * Math.exp(-(t - SHUT) / 80) : 0;
    g.save(); g.beginPath(); if (m < 0) g.rect(-9999, -9999, 19998, 9999 + root + 2); else g.rect(-9999, root - 2, 19998, 9999); g.clip(); const y = m < 0 ? root + (1 - up) * s * 1.2 : root + s * mix(-.1, 1.12, up); F.light(g, p.x, y - s * .4, s * 1.5, .4 * coal, '255, 70, 40'); at(g, p.x + jar, y, Math.sin(t / 60) * .02 * visor, 1, 1, () => helm(g, s, visor, coal)); g.restore();
    if (visor > .7) for (let i = times(2 * Math.min(1.6, w.f)); i--;) { const a = rnd(0, TAU), v = rnd(180, 420) * Math.min(1.5, w.f), c = Math.cos(a), d = Math.sin(a); F.spark(p.x + c * s * .4, y - s * .4 + d * s * .3, c * v, d * v * .8, i % 2 ? 'fire' : 'paper', { r: rnd(.7, 1.7), life: rnd(.3, .6), fall: 40, ramp: [[.4, '#ff9a5c'], [1, '#8f3a1c']] }); }
    if (!howl && t >= VISOR[1] - 20) { howl = true; S.move(p.el, [{ filter: 'brightness(1.4)' }, { filter: 'none' }], { duration: 300 }); }
    if (!shut && t >= SHUT) { shut = true; shove(S, p, { push: 5, far: 200, list: rest(w) }); burst(w, p.x, y - s * .35, 24, 'steel', 280); }
    if (t > VISOR[0] && t < VISOR[1] && often(.6)) F.spark(p.x + rnd(-1, 1) * s * .4, y - s * .6, rnd(-20, 20), rnd(20, 80), 'paper', { ramp: [[1, '#a8542a']], fall: 300 });
  } };
});

/** @type {Way} */
export const thornThrone = timed((w) => {
  const { S, F, hi: g, lo, me: p, k } = w, { m, h } = room(w, p, 118 * k), UP = [40, 460], CRAWL = [420, 820], BOW = [880, 1140], BACK = [1240, 1560], OFF = [1500, 1800], W = Math.min(p.w * 1.15, 230 * k), root = m < 0 ? p.t : p.t + p.h;
  const own = w.list.filter((q) => q.el !== p.el && card(q)).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).slice(0, 7).map((q, i, l) => ({ q, T: i * 34, x: p.x + ((i + .5) / l.length - .5) * W * 1.25, y: p.y - m * (p.h * .5 + (16 + (i % 2) * 13) * k) }));
  return { ms: 1820, begin() { ride(w, p.el, 0, 1800, (t) => { const q = hill(t, 60, 420, OFF[0], OFF[1]); return { transform: css(0, 0, 0, 1 + .05 * q), filter: `brightness(${(1 + .12 * q).toFixed(2)})` }; }, 24); for (const z of own) ride(w, z.q.el, CRAWL[0] + z.T, BACK[1], (t) => { const q = hill(t, CRAWL[0] + z.T, CRAWL[0] + z.T + 180, BACK[0] + 120, BACK[1]); return { transform: css(0, 2 * q, 0, 1 - .02 * q), filter: `grayscale(${(.9 * q).toFixed(2)}) brightness(${(1 - .2 * q).toFixed(2)})` }; }, 26); }, step(t) {
    const grow = out(part(t, UP[0], UP[1])) * (1 - inn(part(t, OFF[0], OFF[1]), 1.5)); if (grow > .01) { g.save(); g.beginPath(); if (m < 0) g.rect(-9999, -9999, 19998, 9999 + root + 1); else g.rect(-9999, root - 1, 19998, 9999); g.clip(); F.light(g, p.x, root + m * h * .3, h * 1.2, .42 * grow, '132, 92, 214'); at(g, p.x, root - m * 4, 0, 1, -m, () => throne(g, W, h, grow)); g.restore(); }
    // тени соседей: плоские, со светлым краем, ползут по листу и гнутся в поклоне
    for (const z of own) { const go = both(part(t, CRAWL[0] + z.T, CRAWL[1] + z.T)), back = both(part(t, BACK[0], BACK[1])), a = part(t, CRAWL[0] + z.T, CRAWL[0] + z.T + 120) * (1 - part(t, BACK[1] - 90, BACK[1])); if (a <= 0) continue; const q = go * (1 - back), bend = hump(t, BOW[0] + z.T * .5, BOW[1] + z.T * .5), x = mix(z.q.x, z.x, q), y = mix(z.q.y, z.y, q), ww = mix(z.q.w, 30 * k, q), hh = mix(z.q.h, 36 * k, q), crawl = Math.sin(t / 45 + z.T) * 4 * k * Math.sin(q * Math.PI);
      g.save(); g.translate(x, y + hh * .5); g.transform(1, 0, crawl / 40, 1 - .42 * bend, 0, 0); g.globalAlpha = a * mix(.5, .92, q); g.beginPath(); // от плитки к фигуре на коленях: плечи и голова
      const b = ww / 2, head = q, to = (/** @type {number} */ x0, /** @type {number} */ y0, /** @type {number} */ x1, /** @type {number} */ y1) => /** @type {P} */ ([b * mix(x0, x1, q), -hh * mix(y0, y1, q)]), side = [to(1, 0, 1, 0), to(1, .5, .98, .2), to(1, .92, .8, .42), to(.94, 1, .34, .56), to(.7, 1, .17, .62), to(.5, 1, .3, .74), to(.3, 1, .32, .88), to(.15, 1, .19, 1)], all = [...side, ...side.map(([x0, y0]) => /** @type {P} */ ([-x0, y0])).reverse()]; g.beginPath(); all.forEach((a0, i) => { const n = all[(i + 1) % all.length], m0 = [(a0[0] + n[0]) / 2, (a0[1] + n[1]) / 2]; if (!i) g.moveTo(b, 0); if (i === all.length - 1) g.lineTo(a0[0], a0[1]); else g.quadraticCurveTo(a0[0], a0[1], m0[0], m0[1]); }); g.closePath(); ink(g, wash(g, 0, -hh, 0, 0, ['#5b438f', '#35245a']), 1.4, '#c4a8ff'); if (head > .9) { g.fillStyle = '#e6d8ff'; for (const e of [-1, 1]) { g.beginPath(); g.ellipse(e * b * .13, -hh * .82, 1.7 * k, 1.2 * k, 0, 0, TAU); g.fill(); } } g.restore(); }
    if (grow > .5 && t < OFF[0] && often(.6)) F.spark(p.x + rnd(-.5, .5) * W, root + m * rnd(0, h * .7), rnd(-10, 10), rnd(-50, -10), 'necro', { fall: -20, life: rnd(.4, .8) }); if (lo && t > UP[1] - 60 && t < UP[1] - 40) shove(S, p, { push: 5, far: 140, list: rest(w) });
  } };
});

/** @type {Record<string, [Way, number]>} */
export const WAYS = {
  'divine-sense': [swingCenser, 1520], 'lay-on-hands-heal': [layHands, 1310], 'lay-on-hands-cure': [drawPoison, 1290], 'cleansing-touch': [wipeClean, 1320],
  'sacred-weapon': [sunBlade, 1400], 'holy-nimbus': [roseLight, 1600], 'natures-wrath': [wildTendrils, 1380], 'elder-champion': [greatTree, 1800],
  'abjure-enemy': [threeSwords, 1420], 'vow-of-enmity': [waxOath, 1480], 'avenging-angel': [swordWings, 1780],
  'control-undead': [collarDead, 1600], 'dreadful-aspect': [emptyHelm, 1580], 'dread-lord': [thornThrone, 1840],
  ...OATHS,
};
