// ЧАСТЬ «КОЛДУН» (заход 1, порция 3.6): умения покровителей. У каждого покровителя своё вещество и свой слуга, поэтому видно, чья это
// сила. Архифея — цветы, рога и туман; Великий Древний — глаз и неправильное пространство; Ведьмовской клинок — чёрный клинок с
// рунами; Глубинный — вода; Гений — дымный джинн в чалме; Нежить — кость и могильный туман. Исчадие, Бессмертный, Небожитель и
// щупальце живут в окне броска (warlock-rolls.js).
//
// СЦЕНАРИИ
//  таинственный мастер — плитка трижды кланяется; сверху из-за края опускается рука из ночного неба, раскрывает ладонь, и из неё
//    падают кристаллы ячеек; каждый бьёт в плитку весом; рука уходит туда, откуда пришла.
//  фейское присутствие — из плитки вырастают рога. Очаровать: на них распускаются цветы, лепестки несёт по листу, соседи клонятся к
//    плитке. Испугать: рога голые и колючие, метёт сухой лист, соседи пятятся и дрожат. Рога втягиваются обратно.
//  туманный побег — плитку ударило, она расползается полосами тумана; туман перетекает в другое место, там на миг виден один пустой
//    контур; контур идёт домой по листу, оставляя клочья, и собирается в плитку.
//  вернуть очарование — от соседней летит розовая бабочка; плитка поворачивается к ней зеркалом, бабочка отскакивает золотой, садится
//    на хозяйку, та обмякла и тянется к плитке.
//  тёмное исступление (держим) — вокруг соседней плитки встаёт кривой лес, всё остальное меркнет: она видит только себя и вас.
//    Озирается. Очаровано: в лесу цветут огоньки. Испугано: из-за стволов смотрят глаза.
//  энтропийная защита — в плитку летит стрела, но пространство вокруг неё свёрнуто: стрела уходит на виток, другой и вылетает прочь.
//  он промахнулся — над плиткой открывается глаз Древнего, рыщет, находит соседнюю, зрачок сужается: на ней раскрылась щель.
//  создание раба — из плитки вырастает нить-щупальце, касается соседней, пускает в неё корни; дальше они кланяются и поворачиваются
//    вместе, как кукла и кукловод.
//  проклятие ведьмовского клинка — чёрный клинок, крутясь, летит из плитки и втыкается в соседнюю; от раны бегут лиловые трещины,
//    клинок тает и утекает в них.
//  оружие проклятий — над плиткой поднимается обычный меч; по нему от гарды к острию идёт лиловый огонь, за огнём сталь уже чёрная,
//    с зазубринами и рунами; меч ложится обратно с весом.
//  проклятый призрак — соседняя плитка падает замертво, из неё выходит призрак и хочет улететь; цепь от нажатой ловит его за шею,
//    подтаскивает, он кланяется и уходит внутрь.
//  бездонное погружение — под плиткой раскручивается водоворот, её и соседей (их пятеро) утягивает по спирали; вода сомкнулась, и
//    каждого выбрасывает струёй на его место, мокрого.
//  малое желание — из плитки дымом встаёт джинн, руки на груди, кивает; на ладони по очереди огонь, лёд, молния: любое заклинание;
//    сжал ладонь, и желание сбылось золотой вспышкой; дым ушёл обратно.
//  облик ужаса — костлявые пальцы берутся за края плитки изнутри, из-за неё встаёт череп и раскрывает пасть; соседей отбрасывает.
//    Испуг: тот же череп бросается на одну соседнюю, она сжимается.
//  проекция духа (держим) — тело-плитка обмякло и посерело, из него выходит светлый двойник на серебряной нити, плывёт сквозь соседей.
// СОСУД ГЕНИЯ и ПОЛЁТ ГЕНИЯ уже нарисованы и одобрены (magic.js, ways.js): здесь у них только материал.

import { part, mix, inn, out, both, rnd, clamp, press, shove } from '../kit.js';
import { shot } from '../shot.js';
import { ghosts, tug, gather } from '../holds/world.js';
import { coat, foe, round } from '../holds/first.js';
import { card, other } from '../ways.js';
import { jag, limb, volt } from '../../roll-fx/draw.js';
import { often, timed, times } from './circle1-draw.js';
import { sword, tongue } from './cantrips-draw.js';
import { antlers, bloom, bone, chain, eye, gem, hexblade, line, moth, partial, skull, specter, starHand, vein } from './warlock-draw.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('../holds/world.js').Scene} Scene */
/** @typedef {import('../ways.js').Way} Way */
/** @typedef {import('../kit.js').Ramp} Ramp */
/** @typedef {[number, number]} P */
const TAU = Math.PI * 2;
/** Остальные плитки. @param {World} w @param {Tile[]} skip */
const rest = (w, ...skip) => w.list.filter((p) => p.el !== w.me.el && !skip.some((s) => s.el === p.el)).map((p) => p.el);
/** Элемент едет по формуле f от T0 до T1; в конце он дома. @param {World} w @param {Element} el @param {number} T0 @param {number} T1 @param {(t: number) => Keyframe} f @param {number} [n] */
const ride = (w, el, T0, T1, f, n = 24) => w.S.move(el, [...Array.from({ length: n }, (_, i) => f(mix(T0, T1, i / n))), { transform: 'none', filter: 'none' }], { delay: T0, duration: T1 - T0, easing: 'linear' });
const clipTile = (/** @type {CanvasRenderingContext2D} */ g, /** @type {Tile} */ p) => { g.beginPath(); g.roundRect(p.l, p.t, p.w, p.h, 9); g.clip(); };
/** Горб: 0 → 1 → 0 между a и b. @param {number} t @param {number} a @param {number} b */
const hump = (t, a, b) => Math.sin(part(t, a, b) * Math.PI);
const VIO = /** @type {Ramp} */ ([[.3, '#f6e8ff'], [.7, '#c07bff'], [1, '#7a3fc0']]), SLOT = /** @type {Ramp} */ ([[.3, '#ffffff'], [.7, '#8fe9ff'], [1, '#3fa9d8']]), PINK = /** @type {Ramp} */ ([[.4, '#ffe6f4'], [1, '#ff8ec6']]), GILT = /** @type {Ramp} */ ([[.4, '#fff3c8'], [1, '#e7b25f']]);
const SEA = ['#c9fff0', '#2b9aa0'];
/** Лепесток: лёгкий осколок без веса. @param {World} w @param {number} x @param {number} y @param {number} vx @param {number} vy @param {string[]} c @param {number} [s] */
const petal = (w, x, y, vx, vy, c, s = 1) => w.F.shard(x, y, vx, vy, rnd(2.6, 4.6) * w.k * s, c, { vz: 0, drag: 1.1, fall: 26, spin: rnd(-6, 6), life: rnd(.5, .95) });

// ── ЛЮБОЙ ПОКРОВИТЕЛЬ ──

/** @type {Way} */
export const eldritchMaster = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, s = 46 * k, COME = 330, AT = 640, GO = 1120, END = 1400, top = v.t - 200 * k, hy = Math.max(v.t + s * .55, me.t - s * 1.7), drops = [0, 1, 2, 3].map((i) => ({ at: AT + 40 + i * 95, dx: (i - 1.5) * Math.min(me.w * .19, 30 * k), hit: false }));
  return { ms: END - 40, begin() { ride(w, me.el, 0, 560, (t) => { const q = Math.abs(Math.sin(part(t, 0, 560) * Math.PI * 3)); return { transform: `perspective(340px) translateY(${(q * 5).toFixed(1)}px) rotateX(${(-q * 38).toFixed(1)}deg)` }; }, 36); }, step(t) {
    const q = out(part(t, COME, AT), 2) * (1 - inn(part(t, GO, END), 1.8)), y = mix(top, hy, q), open = both(part(t, AT - 50, AT + 90)) * (1 - both(part(t, GO - 80, GO + 60)));
    if (q > 0) starHand(g, me.x, y + Math.sin(t / 130) * 2, s, open, t, v.t - 260 * k);
    for (const d of drops) {
      const y0 = hy + s * .7, y1 = me.y, f = part(t, d.at, d.at + 190); if (f <= 0 || d.hit) continue;
      gem(g, me.x + d.dx * out(f), mix(y0, y1, inn(f, 1.9)), 8.5 * k, f * 5 * Math.sign(d.dx));
      if (f >= 1) { d.hit = true; S.move(me.el, [{ transform: 'none' }, { transform: `translateY(5px) rotate(${(d.dx / me.w * 9).toFixed(1)}deg) scale(1.01, .93)`, offset: .3 }, { transform: 'none' }], { duration: 150, easing: 'ease-out' }); shove(S, me, { push: 4, far: 80, list: rest(w) }); for (let i = 0; i < 12; i++) F.dot('s', me.x + d.dx, me.y, rnd(-170, 170), rnd(-230, 30), { ramp: SLOT, r: rnd(.7, 1.6), life: rnd(.2, .45), fall: 420 }); }
    }
  } };
});

// ── АРХИФЕЯ ──

/** @type {Way} */
export const feyPresence = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, fear = w.opts?.way === 'frightened', GROW = 480, WAVE = 520, SHRINK = 1040, END = 1340, H = clamp(me.t - v.t + 14, 62 * k, 98 * k), gap = Math.min(me.w * .16, 26 * k), near = w.list.filter((p) => p.el !== me.el && card(p) && Math.hypot(p.x - me.x, p.y - me.y) < 300 * k), leaf = fear ? ['#8c8a78', '#4d4a40', ''] : ['#ffc6e2', '#e58abf', 'rgba(255, 255, 255, .5)'], wood = fear ? ['#6d7470', '#b9c4bd', '#191c1e'] : ['#d8c49a', '#fff6da', '#3a2a22'];
  let wave = false;
  return { ms: END - 40, begin() {
    ride(w, me.el, 0, SHRINK + 200, (t) => ({ transform: `translateY(${(-5 * both(part(t, 120, GROW)) * (1 - part(t, SHRINK, SHRINK + 200))).toFixed(1)}px) scale(${(1 + .05 * hump(t, WAVE - 60, WAVE + 200)).toFixed(3)})` }), 30);
    for (const p of near) {
      const dx = me.x - p.x, dy = me.y - p.y, d = Math.hypot(dx, dy) || 1, at = WAVE + d * .45, f = 15 * Math.exp(-d / 260), s = Math.sign(dx || 1);
      ride(w, p.el, at, END, (t) => { const q = out(part(t, at, at + 150)) * (1 - both(part(t, SHRINK, END))), sh = fear ? Math.sin(t / 11) * 1.7 * q : 0, r = fear ? -s * 3 * q : s * (3 + 1.6 * Math.sin(t / 110)) * q, z = fear ? -1 : 1; return { transform: `translate(${(dx / d * f * q * z + sh).toFixed(1)}px, ${(dy / d * f * q * z).toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${(1 - (fear ? .06 : 0) * q).toFixed(3)})`, filter: fear ? `brightness(${(1 - .3 * q).toFixed(2)}) saturate(${(1 - .5 * q).toFixed(2)})` : `brightness(${(1 + .14 * q).toFixed(2)})` }; }, 34);
    }
  }, step(t) {
    const grow = out(part(t, 30, GROW), 1.4) * (1 - inn(part(t, SHRINK, END), 1.6)), open = out(part(t, 330, WAVE + 60), 1.5) * (1 - part(t, SHRINK - 90, SHRINK + 60)); if (t >= END) return;
    g.save(); g.beginPath(); g.rect(v.l, v.t - 60, v.w, me.t + 5 - v.t + 60); g.clip();
    const tips = antlers(g, me.x, me.t + 6, gap, H, grow, wood); g.restore();
    if (!fear) for (const [i, [x, y, q]] of tips.entries()) { bloom(g, x, y, (i % 2 ? 7.5 : 9.5) * k, open * q, i * 1.3 + t / 900, i % 3 ? '#ffd3e8' : '#fff4fa'); if (t > WAVE && t < SHRINK && often(.05)) petal(w, x, y, rnd(-70, 70), rnd(-10, 50), leaf); } else for (const [x, y, q] of tips) if (q > .5) { g.fillStyle = '#eef6f0'; g.beginPath(); g.arc(x, y, 1.6 * k, 0, TAU); g.fill(); }
    if (!wave && t >= WAVE) { wave = true; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + rnd(-.08, .08), [x, y] = round(me, i / 40, 2), s = rnd(160, 470) * k; petal(w, x, y, Math.cos(a) * s, Math.sin(a) * s, leaf, 1.1); } for (let i = 0; i < 16; i++) { const [x, y, nx, ny] = round(me, i / 16, 0); F.puff('fey', x, y, nx * 210, ny * 210, 5 * k, rnd(14, 22) * k, rnd(.3, .5), { a: fear ? .35 : .6 }); } }
  } };
});

/** Полосы снимка: каждая едет сама. @param {World} w */
function strips(w) {
  const s = shot(w.me.el), { me, hi: g } = w, N = Math.round(me.h / 2.6);
  return (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ torn, /** @type {number} */ al, /** @type {number} */ t, /** @type {number} */ drift) => {
    if (!s || al <= .01) return;
    const c = s.canvas, sh = c.height / N, hh = me.h / N;
    for (let i = 0; i < N; i++) { const z = Math.sin(i * 1.7 + 4) * .5 + Math.sin(i * .61) * .5; g.globalAlpha = al * clamp(1 - torn * (.55 + .45 * Math.abs(z)) * 1.1); if (g.globalAlpha < .01) continue; g.drawImage(c, 0, i * sh, c.width, sh, x - me.w / 2 + torn * (z * 34 + drift) + Math.sin(t / 60 + i * .5) * 5 * torn, y - me.h / 2 + i * hh - torn * 8 * Math.abs(z), me.w * (1 + torn * .25), hh + .5); }
    g.globalAlpha = 1;
  };
}
/** @type {Way} */
export const mistyEscape = timed((w) => {
  const { S, F, hi: g, me, k } = w, p = other(w, 150), HIT = 60, GONE = 330, THERE = 600, WALK = 760, HOME = 1130, END = 1330, dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, dir = Math.sign(dx || 1);
  /** @type {ReturnType<typeof strips> | undefined} */ let body;
  let show = () => {}, home = false, hit = false;
  const outline = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ a) => { if (a <= 0) return; const path = () => { g.beginPath(); g.roundRect(x - me.w / 2, y - me.h / 2, me.w, me.h, 9); }; coat(g, path, [[5, `rgba(190, 226, 220, ${.2 * a})`], [1.6, `rgba(236, 250, 246, ${.75 * a})`]]); };
  return { ms: END, begin() { body = strips(w); show = S.hide(me.el); }, step(t) {
    if (!body) return;
    if (!hit && t >= HIT) { hit = true; shove(S, me, { push: 5, far: 90, list: rest(w) }); }
    const jolt = hump(t, 0, HIT * 2) * 7;
    if (t < GONE) body(me.x - dir * jolt, me.y + jolt * .4, inn(part(t, HIT, GONE), 1.3), 1, t, dir * 26);
    // туман течёт рекой от места удара к новому месту и потом домой
    const fog = (/** @type {number} */ q, /** @type {number} */ n, /** @type {number} */ way) => { for (let i = times(n); i--;) { const x = mix(me.x, p.x, q) + rnd(-.5, .5) * me.w * .8, y = mix(me.y, p.y, q) + rnd(-.5, .5) * me.h; F.puff(Math.random() < .3 ? 'fey' : 'fog', x, y, dx / D * 90 * way + rnd(-26, 26), dy / D * 90 * way + rnd(-26, 12), 8 * k, rnd(15, 26) * k, rnd(.28, .5), { a: .72 }); } };
    if (t > HIT && t < THERE) fog(both(part(t, HIT + 60, THERE)), 3.4, 1);
    if (t > WALK && t < HOME) fog(1 - both(part(t, WALK, HOME)), 1.7, -1);
    const a = part(t, THERE - 60, THERE + 60) * (1 - part(t, HOME, HOME + 120)), q = 1 - both(part(t, WALK, HOME)), sway = Math.sin(part(t, WALK, HOME) * Math.PI * 3) * 6 * k;
    if (a > 0) { const x = mix(me.x, p.x, q) - dy / D * sway, y = mix(me.y, p.y, q) + dx / D * sway; outline(x, y, a); body(x, y, .35, .2 * a, t, 0); }
    if (t > HOME && !home) body(me.x, me.y, 1 - out(part(t, HOME, END - 40), 1.5), 1, t, -dir * 20);
    if (!home && t >= END - 40) { home = true; show(); press(S, me.el, .35); for (let i = 0; i < 12; i++) { const [x, y, nx, ny] = round(me, Math.random(), 0); F.puff('fog', x, y, nx * 60, ny * 60, 5 * k, 13 * k, .3, { a: .5 }); } }
  } };
});

/** @type {Way} */
export const beguilingDefenses = timed((w) => {
  const { S, F, hi: g, me, k } = w, p = foe(w, 135), COME = 400, BACK = 500, LAND = 840, END = 1300, r = 15 * k, side = Math.sign(p.x - me.x) || 1, X = me.x + side * me.w * .28, Y = me.y, dx = clamp((me.x - p.x) * .16, -20, 20), dy = clamp((me.y - p.y) * .16, -16, 16);
  let hit = false, sat = false;
  const at = (/** @type {number} */ q, /** @type {number} */ n) => /** @type {P} */ ([mix(p.x, X, q) + Math.sin(q * 9 + n * 2.1) * 15 * k * Math.sin(q * Math.PI), mix(p.t + 4, Y, q) - Math.sin(q * Math.PI) * (38 + n * 17) * k + Math.sin(q * 14 + n) * 5 * k * Math.sin(q * Math.PI)]);
  return { ms: END - 40, begin() {
    ride(w, me.el, COME - 170, BACK + 330, (t) => ({ transform: `perspective(360px) rotateY(${(-side * 40 * (both(part(t, COME - 170, COME - 10)) - both(part(t, BACK + 60, BACK + 330)))).toFixed(1)}deg)`, filter: `brightness(${(1 + .9 * hump(t, COME - 40, BACK + 60)).toFixed(2)})` }), 26);
    if (p.el !== me.el) ride(w, p.el, LAND, END, (t) => { const q = both(part(t, LAND + 30, LAND + 220)) * (1 - both(part(t, END - 150, END))); return { transform: `translate(${(dx * q).toFixed(1)}px, ${(dy * q + 3 * hump(t, LAND, LAND + 120)).toFixed(1)}px) rotate(${(-side * (4 + 2 * Math.sin(t / 90)) * q).toFixed(2)}deg)`, filter: `brightness(${(1 + .22 * q).toFixed(2)}) sepia(${(.35 * q).toFixed(2)})` }; }, 30);
  }, step(t) {
    if (t < COME) { const q = both(part(t, 0, COME)), [x, y] = at(q, 0), [x1, y1] = at(Math.min(1, q + .03), 0); moth(g, x, y, r * Math.min(1, .3 + q * 3), Math.atan2(y1 - y, x1 - x) + Math.PI / 2, t / 26, '#ff86c4', '#c24b98'); if (often(.6)) F.dot('s', x, y, rnd(-20, 20), rnd(10, 40), { ramp: PINK, r: rnd(.6, 1.2), life: rnd(.25, .5), fall: 40 }); }
    if (!hit && t >= COME) { hit = true; tug(S, me.el, -side * 3, 0, 160); for (let i = 0; i < 22; i++) F.dot('s', X, Y, side * rnd(20, 260), rnd(-170, 170), { ramp: i % 2 ? PINK : GILT, r: rnd(.6, 1.5), life: rnd(.2, .45), fall: 120 }); }
    // вернулась золотой и привела ещё двух
    if (t >= COME && t < END) for (let n = 0; n < 3; n++) {
      const go = BACK - 100 + n * 55, q = both(part(t, go, LAND + n * 40)), off = part(t, END - 260 + n * 50, END - 40); if (t < go || off >= 1) continue;
      const S1 = 1 - q, [x, y] = at(S1, n), sit = q >= 1, sx = p.x + (n - 1) * Math.min(p.w * .3, 34 * k), X1 = mix(x, sx, inn(q, 3)), Y1 = mix(y, p.t + 1, inn(q, 3));
      moth(g, X1, Y1, r * (n ? .78 : 1) * (1 - inn(off, 1.5)), sit ? (n - 1) * .3 : -side * .7, sit ? Math.sin(t / 150 + n) * .8 : t / 27 + n, '#ffd76a', '#b8862f');
      if (!sit && often(.4)) F.dot('s', X1, Y1, rnd(-20, 20), rnd(10, 40), { ramp: GILT, r: rnd(.6, 1.1), life: rnd(.25, .45), fall: 40 });
    }
    if (!sat && t >= LAND) { sat = true; for (let i = 0; i < 12; i++) F.dot('s', p.x + rnd(-.4, .4) * p.w, p.t, rnd(-50, 50), rnd(-60, 20), { ramp: GILT, r: rnd(.7, 1.4), life: rnd(.4, .7), fall: 90 }); }
  } };
});

/** @type {Scene} */
export const darkDelirium = timed((w) => {
  const { S, F, hi: g, me, k } = w, p = foe(w, 130), fear = w.opts?.way === 'frightened', ms = 1180, far = w.list.filter((q) => ![me.el, p.el].some((el) => q.el.contains(el))), others = far.filter((q) => !far.some((z) => z !== q && z.el.contains(q.el))), n = 9; // поле внутри поля второй раз не темнить
  // стволы стоят вокруг неё: по бокам ближе и ниже, сзади выше
  const wood = Array.from({ length: n }, (_, i) => { const u = i / (n - 1) * 2 - 1, back = 1 - Math.abs(u) ** 2, x = p.x + u * (p.w * .5 + 24 * k), y = back > .3 ? p.t + 3 : p.t + p.h + 6 * k, H = rnd(.8, 1.15) * (back > .3 ? 76 : 88) * k; return { x, y, H, lean: u * .3 + rnd(-.16, .16), at: 90 + Math.abs(u) * 60 + rnd(0, 160), s: rnd(0, 6), b: rnd(9, 13) * k, arms: [.4, .58, .74].map((q, j) => ({ q, s: j % 2 ? 1 : -1, L: rnd(.26, .4) })) }; });
  /** @type {any[]} */ const dots = [];
  let got = false;
  return { ms, begin() {
    for (const q of others) S.move(q.el, [{ filter: 'none' }, { filter: 'brightness(.5) saturate(.35)', offset: .3 }, { filter: 'brightness(.5) saturate(.35)', offset: .8 }, { filter: 'none' }], { duration: ms + 380, easing: 'ease-in-out' });
    if (p.el !== me.el) ride(w, p.el, 420, ms + 60, (t) => { const q = part(t, 420, ms + 60), z = Math.sin(q * Math.PI * 5) * (1 - q) ** .5; return { transform: `perspective(320px) translateX(${(z * 5).toFixed(1)}px) rotateY(${(z * 24).toFixed(1)}deg) scale(${(1 - (fear ? .07 : 0) * hump(t, 420, ms + 60)).toFixed(3)})` }; }, 40);
  }, step(t, o) {
    for (const [i, b] of wood.entries()) {
      const up = out(part(t, b.at, b.at + 380), 1.7); if (up <= 0) continue;
      const at = (/** @type {number} */ q) => { const H = b.H * q; return /** @type {P} */ (w.pull(b.x + Math.sin(b.lean) * H + Math.sin(q * 5 + b.s) * 7 * k * q, b.y - Math.cos(b.lean) * H, o).slice(0, 2)); }, fade = 1 - part(o, 180, 420); if (fade <= 0) continue;
      const c = ['#2a3340', '#7f95a0', '#0d1016'], thin = 1 - part(o, 0, 420) * .7;
      for (const a of b.arms) { const z = clamp((up - a.q) / (1 - a.q) * 1.2); if (z > 0) limb(g, line(6, (q) => { const H = b.H * a.q, L = b.H * a.L * q, y0 = b.y - Math.cos(b.lean) * H, x0 = b.x + Math.sin(b.lean) * H + Math.sin(a.q * 5 + b.s) * 7 * k * a.q; return /** @type {P} */ (w.pull(x0 + a.s * L, y0 - L * (.35 + q * .7), o).slice(0, 2)); }, z), b.b * .42 * thin, c); }
      limb(g, line(12, at, up), b.b * thin, c);
      if (o < 0 && t > 520 && i % 2 === (fear ? 0 : 1)) { // глаза из-за стволов или огоньки в ветвях
        const [x, y] = at(fear ? .52 : .78), z = out(part(t, 520 + i * 40, 640 + i * 40)); if (z <= 0) continue;
        if (fear) for (const s of [-1, 1]) { g.fillStyle = '#0d1016'; g.beginPath(); g.ellipse(x + (s * 4.6 + 8) * k, y, 4.6 * k, 3.6 * k * z, 0, 0, TAU); g.fill(); g.fillStyle = '#f7e27a'; g.beginPath(); g.ellipse(x + (s * 4.6 + 8) * k, y, 3.2 * k, 2.6 * k * z * (Math.sin(t / 150 + i) > .96 ? .1 : 1), s * .3, 0, TAU); g.fill(); }
        else { F.light(g, x, y, 20 * k * z, .5, '150, 246, 200'); bloom(g, x, y, 7 * k, z, i, '#c9fbe6'); }
      }
    }
    if (o < 0) for (let i = times(1.7 * part(t, 60, 300)); i--;) dots.push(F.puff(Math.random() < .3 ? 'fey' : 'fog', p.x + rnd(-.7, .7) * p.w, p.t + p.h + rnd(-6, 10) * k, rnd(-44, 44), rnd(-26, 4), 8 * k, rnd(16, 27) * k, rnd(.45, .8), { a: .5 }));
    if (!got && o >= 0) { got = true; gather(w, dots); }
  } };
});

// ── ВЕЛИКИЙ ДРЕВНИЙ ──

/** Стрела остриём в нуле, смотрит вдоль x. @param {CanvasRenderingContext2D} g @param {number} L @param {number} a */
function dart(g, L, a) {
  g.globalAlpha = a; g.lineCap = 'round'; for (const [lw, c] of /** @type {[number, string][]} */ ([[5, '#17141f'], [2.4, '#c9a06a']])) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(-L, 0); g.lineTo(-8, 0); g.stroke(); }
  g.beginPath(); g.moveTo(3, 0); g.lineTo(-11, -6); g.lineTo(-7, 0); g.lineTo(-11, 6); g.closePath(); g.fillStyle = '#eef3fa'; g.fill(); g.strokeStyle = '#17141f'; g.lineWidth = 1.4; g.stroke();
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-L + 13, 0); g.lineTo(-L + 6, s * 6.5); g.lineTo(-L - 6, s * 6.5); g.lineTo(-L, 0); g.closePath(); g.fillStyle = '#d9574c'; g.fill(); g.stroke(); } g.globalAlpha = 1;
}
/** @type {Way} */
export const entropicWard = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, IN = 300, LOOP = 940, OUTT = 1130, END = 1340, right = me.x < v.x, sx = right ? 1 : -1, x0 = me.x - sx * (Math.abs(me.x - v.l) * .3), y0 = v.t - 70, q0 = right ? .9 : .1, TURN = 1.6 * sx, L = 46 * k;
  // путь: издалека к плитке, полтора витка вокруг неё и прочь
  const at = (/** @type {number} */ t) => {
    const [ex, ey] = round(me, q0, 30 * k); if (t < IN) { const q = part(t, 0, IN); return /** @type {P} */ ([mix(x0, ex, q), mix(y0, ey, q)]); }
    if (t < LOOP) { const q = part(t, IN, LOOP), [x, y] = round(me, q0 + TURN * q, (30 - 19 * hump(t, IN, LOOP)) * k); return /** @type {P} */ ([x, y]); }
    const [x, y] = round(me, q0 + TURN, 30 * k), [a, b] = round(me, q0 + TURN - .02 * sx, 30 * k), d = Math.hypot(x - a, y - b) || 1, z = (t - LOOP) / (OUTT - LOOP) * 620 * k; return /** @type {P} */ ([x + (x - a) / d * z, y + (y - b) / d * z]);
  };
  let bye = false;
  return { ms: END - 40, begin() { ride(w, me.el, 150, 1200, (t) => { const q = hump(t, 150, 1200); return { transform: `skewX(${(Math.sin(t / 74) * 7 * q).toFixed(2)}deg) scale(${(1 + Math.sin(t / 58) * .045 * q).toFixed(3)}, ${(1 - Math.sin(t / 58) * .08 * q).toFixed(3)})` }; }, 50); for (const p of w.list) if (p.el !== me.el && Math.hypot(p.x - me.x, p.y - me.y) < 130 * k) ride(w, p.el, 200, 1150, (t) => ({ transform: `skewY(${(Math.sin(t / 80 + p.x) * 2.4 * hump(t, 200, 1150)).toFixed(2)}deg)` }), 30); }, step(t) {
    // линии пространства вокруг плитки загнуты и ползут, как жир на воде
    const a = both(part(t, 90, 330)) * (1 - both(part(t, 1050, END)));
    if (a > 0) for (let i = 0; i < 5; i++) {
      const path = () => { g.beginPath(); for (let j = 0; j <= 64; j++) { const u = j / 64, z = (7 + i * 10) * k * (.5 + .5 * a) + Math.sin(u * TAU * (3 + i % 3) + t / (150 + i * 22) * (i % 2 ? 1 : -1)) * (4 + i * 1.4) * k, [x, y] = round(me, u + Math.sin(t / 400 + i) * .03, z); g.lineTo(x, y); } g.closePath(); };
      coat(g, path, [[4.4 * k, `rgba(40, 20, 66, ${.5 * a * (1 - i * .15)})`], [1.7 * k, `rgba(${i % 2 ? '92, 236, 206' : '186, 130, 255'}, ${a * (.95 - i * .15)})`]]);
    }
    if (t < OUTT) for (const [late, al] of [[90, .2], [48, .38], [0, 1]]) { const T = t - late; if (T < 0) continue; const [x, y] = at(T), [x1, y1] = at(T + 8); g.save(); g.translate(x, y); g.rotate(Math.atan2(y1 - y, x1 - x)); dart(g, L, al); g.restore(); }
    if (t > IN && t < LOOP && often(.6)) { const [x, y] = at(t); F.spark(x, y, rnd(-50, 50), rnd(-50, 50), 'force', { life: rnd(.2, .4), fall: 0 }); }
    if (!bye && t >= LOOP) { bye = true; const [x, y] = at(LOOP); for (let i = 0; i < 12; i++) F.spark(x, y, rnd(-150, 150), rnd(-150, 150), i % 2 ? 'force' : 'elec', { life: rnd(.2, .4), fall: 0 }); }
  } };
});

/** @type {Way} */
export const entropicStrike = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 140), R = 31 * k, OPEN = 220, FIND = 560, GAP = 720, SHUT = 1080, END = 1260, y = me.t - v.t > R * 1.5 ? me.t - R * .62 : me.t + me.h + R * .62, a = Math.atan2(p.y - y, p.x - me.x), seam = jag(p.x - p.w * .4, p.y + p.h * .22, p.x + p.w * .4, p.y - p.h * .22, 13 * k, 4);
  let hit = false;
  return { ms: END - 40, begin() { press(S, me.el, .5); if (p.el !== me.el) { ride(w, p.el, FIND, SHUT + 90, (t) => ({ transform: `translateX(${(Math.sin(t / 10) * 1.6 * (1 - part(t, SHUT - 60, SHUT + 90))).toFixed(1)}px)`, filter: `brightness(${(1 - .25 * part(t, FIND, GAP)).toFixed(2)})` }), 40); } }, step(t) {
    const open = out(part(t, 40, OPEN), 1.8) * (1 - inn(part(t, SHUT, END - 30), 1.5)) * (Math.abs(t - 395) < 34 ? .2 : 1), hunt = part(t, OPEN, FIND), lock = both(part(t, 460, FIND)), lx = mix(Math.sin(hunt * 9), Math.cos(a), lock), ly = mix(Math.cos(hunt * 7) * .5, Math.sin(a), lock); if (t >= END) return;
    // взгляд виден: воздух между глазом и целью стянут в нити
    const see = part(t, FIND - 30, GAP) * (1 - part(t, SHUT - 80, SHUT)); if (see > 0) for (let i = 0; i < 5; i++) { const u = (i - 2) / 2, X = p.x + u * p.w * .42, Y = p.y - u * p.h * .1, q = Math.min(1, see * 1.4); coat(g, () => { g.beginPath(); g.moveTo(me.x + lx * R * .4, y); g.lineTo(mix(me.x, X, q), mix(y, Y, q)); }, [[2.6 * k, `rgba(40, 20, 66, ${.4 * see})`], [1.1 * k, `rgba(146, 244, 214, ${.8 * see})`]]); }
    eye(g, me.x, y, R, Math.max(.02, open), lx, ly, lock);
    if (!hit && t >= GAP) { hit = true; tug(S, p.el, Math.cos(a) * 5, Math.sin(a) * 5, 220); for (let i = 0; i < 18; i++) { const c = seam[(Math.random() * seam.length) | 0]; F.spark(c[0], c[1], rnd(-90, 90), rnd(-120, 40), i % 3 ? 'force' : 'elec', { life: rnd(.25, .5) }); } }
    const z = out(part(t, GAP, GAP + 90)) * (1 - inn(part(t, SHUT, END - 20), 1.4)); if (z > 0) { g.save(); clipTile(g, p); g.beginPath(); seam.forEach(([x, Y], i) => g.lineTo(x, Y - 6 * k * z * Math.sin(i / (seam.length - 1) * Math.PI))); seam.slice().reverse().forEach(([x, Y], i) => g.lineTo(x, Y + 6 * k * z * Math.sin(i / (seam.length - 1) * Math.PI))); g.closePath(); g.fillStyle = '#d9fff2'; g.fill(); g.strokeStyle = '#3fd6b4'; g.lineWidth = 2.4 * k; g.lineJoin = 'round'; g.stroke(); g.restore(); }
  } };
});

/** @type {Way} */
export const createThrall = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 135), DOWN = 620, TIE = [560, 980], PULL = 1080, PLAY = [1240, 2420], END = 3000, W = Math.min(p.w * .36, 62 * k), up = clamp(p.t - v.t - 14 * k, 46 * k, 92 * k), y0 = p.t - up, knot = [[-1, -.5], [1, -.5], [-1, .5], [1, .5]].map(([x, y], i) => ({ x: x * p.w * .44, y: y * p.h * .8, bx: x * W * (i < 2 ? .96 : .5), T: TIE[0] + i * 90 })); let on = false;
  // крестовина качается, плитка повторяет за ней чуть позже; нажатая плитка делает то же самое
  const sway = (/** @type {number} */ t) => { const q = part(t, PLAY[0], PLAY[1]), z = Math.sin(q * Math.PI) ** .5; return { r: 9 * z * Math.sin(q * TAU * 1.5), x: 11 * k * z * Math.sin(q * TAU * 1.5), y: -7 * k * z * Math.abs(Math.sin(q * TAU * 1.5)) }; }, lift = (/** @type {number} */ t) => both(part(t, PULL, PULL + 200)) * (1 - both(part(t, PLAY[1], PLAY[1] + 260)));
  const doll = (/** @type {number} */ t) => { const s = sway(t - 70), q = lift(t); return { x: s.x, y: s.y - 7 * k * q + 5 * Math.sin(part(t, PLAY[1] + 200, PLAY[1] + 420) * Math.PI), r: s.r * .8 }; };
  return { ms: END - 40, begin() { for (const el of new Set([me.el, p.el])) ride(w, el, PULL, END - 100, (t) => { const d = doll(t), a = el === p.el ? 1 : .45; return { transform: `translate(${(d.x * a).toFixed(1)}px, ${(d.y * a).toFixed(1)}px) rotate(${(d.r * a).toFixed(2)}deg)` }; }, 80); }, step(t) {
    const come = out(part(t, 0, DOWN), 2), go = inn(part(t, PLAY[1] + 180, END - 60), 1.8), a = Math.min(1, come * 2) * (1 - go), s = sway(t), X = p.x + s.x, Y = y0 - (1 - come) * 60 * k - go * 50 * k + s.y * .6 - 3 * k * lift(t), c = Math.cos(s.r * Math.PI / 180), n = Math.sin(s.r * Math.PI / 180), d = doll(t), dc = Math.cos(d.r * Math.PI / 180), dn = Math.sin(d.r * Math.PI / 180); if (a <= 0) return;
    g.save(); g.globalAlpha = a; g.lineCap = 'round';
    for (const [i, o] of knot.entries()) { // нить упала из крестовины, нашла угол, завязалась; натянулась, когда потянули
      const q = both(part(t, o.T, o.T + 260)), x0 = X + o.bx * c, y1 = Y + o.bx * n + (i < 2 ? 0 : 3 * k), tx = p.x + d.x + o.x * dc - o.y * .5 * dn, ty = p.y + d.y + o.x * dn + o.y * .5 * dc, x = mix(x0, tx, q), y = mix(y1 + 10 * k, ty, q), slack = 13 * k * (1 - both(part(t, PULL - 90, PULL + 30))) + 24 * k * go; if (t < o.T) continue;
      for (const [lw, col] of /** @type {[number, string][]} */ ([[3, 'rgba(60, 34, 98, .7)'], [1.2, '#e2ccff']])) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x0, y1); g.quadraticCurveTo((x0 + x) / 2 + (i % 2 ? 1 : -1) * slack, (y1 + y) / 2 + slack * .6, x, y); g.stroke(); }
      if (q >= 1) { F.light(g, x, y, 9 * k, .5, '211, 180, 255'); g.fillStyle = '#f0e4ff'; g.beginPath(); g.arc(x, y, 2.4 * k, 0, TAU); g.fill(); }
    }
    g.translate(X, Y); g.rotate(s.r * Math.PI / 180); for (const [b, L, y] of [[-.42, W * .62, 1], [0, W, 0]]) { g.save(); g.translate(0, y * k); g.rotate(b); for (const [lw, col] of /** @type {[number, string][]} */ ([[8.4, '#1b1030'], [5.4, '#7a5336'], [1.6, 'rgba(255, 226, 184, .55)']])) { g.strokeStyle = col; g.lineWidth = lw * k; g.beginPath(); g.moveTo(-L, lw < 2 ? -1.6 * k : 0); g.lineTo(L, lw < 2 ? -1.6 * k : 0); g.stroke(); } g.restore(); }
    g.restore();
    if (!on && t >= PULL) { on = true; shove(S, p, { push: 5, far: 90, list: rest(w, p) }); for (let i = 12; i--;) F.spark(p.x + rnd(-.5, .5) * p.w, p.t, rnd(-90, 90), rnd(-120, 10), 'force', { life: rnd(.3, .6) }); }
  } };
});

// ── ВЕДЬМОВСКОЙ КЛИНОК ──

/** @type {Way} */
export const hexbladesCurse = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 135), FLY = 310, MELT = 640, HEAL = 1010, END = 1290, L = 88 * k, b = 5.4 * k, X = p.x, Y = p.t + p.h * .42, tilt = clamp((me.x - p.x) / 300, -.35, .35), cracks = Array.from({ length: 8 }, (_, i) => vein(X, Y, i / 8 * TAU + rnd(-.2, .2), p.w * (Math.abs(Math.cos(i / 8 * TAU)) * .42 + .1), 6));
  let hit = false, sunk = false;
  return { ms: END - 40, begin() { press(S, me.el, .5); }, step(t) {
    const f = part(t, 0, FLY);
    if (t < HEAL) {
      const e = inn(f, 1.25), q = f < 1 ? 0 : Math.sin((t - FLY) / 17) * Math.exp(-(t - FLY) / 85) * .16, melt = part(t, MELT, HEAL), stab = L * .24;
      const tipX = mix(me.x, X, e), tipY = mix(me.y, Y, e) - Math.sin(e * Math.PI) * 46 * k, a = f < 1 ? mix(Math.PI / 2 - TAU * 1.5 * Math.sign(X - me.x || 1), Math.PI / 2, e) : Math.PI / 2 + q;
      g.save(); g.translate(tipX, tipY); g.rotate(a + tilt * e); g.translate(-L + (f >= 1 ? stab * 0 : 0), 0);
      // тает с рукояти: тень стекает по клинку в рану
      if (melt > 0) { g.beginPath(); const x = mix(-b * 7, L, melt); g.moveTo(L + 9, -60); g.lineTo(L + 9, 60); for (let i = 12; i >= 0; i--) g.lineTo(x + (i % 2 ? 7 : -5) * k, -60 + i * 10); g.closePath(); g.clip(); }
      hexblade(g, L, b, f < 1 ? .4 : 1, t); g.restore();
      if (melt > 0 && often(.8)) { const u = mix(-L, 0, melt); F.dot('d', X + Math.cos(Math.PI / 2 + tilt) * u + rnd(-3, 3), Y + Math.sin(Math.PI / 2 + tilt) * u, rnd(-12, 12), rnd(20, 60), { c: ['#c47bff', '#4a3b66'], r: rnd(1.2, 2.4) * k, fall: 420, life: rnd(.2, .35) }); }
    }
    if (!hit && f >= 1) { hit = true; if (p.el !== me.el) S.move(p.el, [{ transform: 'none' }, { transform: 'translateY(8px) scale(.98, .9)', offset: .14 }, { transform: 'translateY(-2px)', offset: .4 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); shove(S, p, { push: 9, far: 110, list: rest(w, p) }); for (let i = 0; i < 22; i++) F.dot('s', X, Y, rnd(-230, 230), rnd(-260, 40), { ramp: VIO, r: rnd(.7, 1.7), life: rnd(.25, .5), fall: 420 }); }
    if (!sunk && t >= MELT + 80) { sunk = true; if (p.el !== me.el) ride(w, p.el, t, HEAL + 140, (T) => ({ transform: `translateX(${(Math.sin(T / 12) * 1.4 * (1 - part(T, HEAL, HEAL + 140))).toFixed(1)}px)`, filter: `brightness(${(1 - .3 * hump(T, MELT, HEAL + 140)).toFixed(2)}) hue-rotate(${(20 * hump(T, MELT, HEAL + 140)).toFixed(0)}deg)` }), 28); }
    const z = out(part(t, FLY, MELT + 60), 1.6) * (1 - inn(part(t, HEAL, END - 30), 1.4)), hot = .6 + .4 * hump(t, MELT, HEAL + 100); if (z > 0) { g.save(); clipTile(g, p); g.lineCap = g.lineJoin = 'round'; for (const c of cracks) for (const [lw, col] of /** @type {[number, string][]} */ ([[6, `rgba(24, 14, 38, .7)`], [3.1, `rgba(176, 90, 255, ${hot})`], [1.1, `rgba(250, 232, 255, ${hot})`]])) { partial(g, c, z); g.strokeStyle = col; g.lineWidth = lw * k; g.stroke(); } g.restore(); }
    void v;
  } };
});

/** @type {Way} */
export const hexWarrior = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, UP = 230, RUN = 300, DONE = 800, SLAM = 1010, END = 1240, L = clamp(me.w * .82, 96 * k, 170 * k), b = 6 * k, up = me.t - v.t > 60 * k ? -1 : 1, y1 = up < 0 ? me.t - 26 * k : me.t + me.h + 26 * k, x0 = me.x - L * .34;
  let hit = false;
  return { ms: END - 40, begin() { ride(w, me.el, 0, UP, (t) => ({ transform: `translateY(${(3 * hump(t, 0, UP)).toFixed(1)}px)` }), 10); }, step(t) {
    if (t < SLAM) {
      const q = out(part(t, 0, UP), 1.8) * (1 - inn(part(t, DONE + 60, SLAM), 2.2)), z = mix(.35, 1, out(part(t, 0, UP))), y = mix(me.y, y1, q) - Math.sin(part(t, DONE, SLAM) * Math.PI) * 13 * k, f = part(t, RUN, DONE), X = mix(-b * 6, L + 6, both(f)), tip = Math.sin(part(t, DONE, SLAM) * Math.PI) * -.1;
      g.save(); g.translate(x0, y); g.rotate(tip); g.scale(z, z);
      g.save(); g.beginPath(); g.rect(X, -80, L * 2, 160); g.clip(); sword(g, L, b); g.restore();
      if (f > 0) { g.save(); g.beginPath(); g.rect(-L, -80, X + L, 160); g.clip(); hexblade(g, L, b, part(t, RUN + 90, DONE + 60), t); g.restore(); }
      // лиловый огонь идёт по стали
      if (f > 0 && f < 1) for (let i = -1; i < 2; i++) tongue(g, X + i * 6 * k, b * 1.7, 7 * k, (30 - Math.abs(i) * 9) * k * (1 + .2 * Math.sin(t / 27 + i)), -6 * k + Math.sin(t / 40 + i) * 4, ['#7a3fc0', '#c07bff', '#f6e8ff']);
      g.restore();
      if (f > 0 && f < 1) for (let i = times(1.6); i--;) F.dot('s', x0 + X, y + rnd(-b, b), rnd(-120, 40), rnd(-150, 30), { ramp: VIO, r: rnd(.7, 1.6), life: rnd(.2, .45), fall: 260 });
    }
    if (!hit && t >= SLAM) { hit = true; S.move(me.el, [{ transform: 'none' }, { transform: 'translateY(6px) scale(1.02, .88)', offset: .22 }, { transform: 'translateY(-1px)', offset: .6 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); shove(S, me, { push: 10, far: 110, list: rest(w) }); for (let i = 0; i < 26; i++) { const [x, y, nx, ny] = round(me, Math.random(), 0), s = rnd(60, 230); F.dot('s', x, y, nx * s, ny * s, { ramp: VIO, r: rnd(.7, 1.6), life: rnd(.25, .5), fall: 200 }); } }
    const lit = part(t, SLAM, SLAM + 40) * (1 - part(t, SLAM + 60, END - 20)); if (lit > 0) { g.save(); clipTile(g, me); g.translate(me.x - me.w * .4, me.y); g.globalAlpha = lit; hexblade(g, me.w * .8, Math.min(b * 1.3, me.h * .16), 1, t); g.restore(); }
  } };
});

/** @type {Way} */
export const accursedSpecter = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 140), FALL = 190, RISE = 480, CAST = 400, CATCH = 560, DRAG = 960, BOW = 1160, END = 1390, s = 23 * k, hx = p.x, hy = Math.max(v.t + s, p.t - 48 * k), mx = me.x + Math.sign(p.x - me.x || 1) * me.w * .16, my = Math.max(v.t + s, me.t - s * 1.15), side = Math.sign(me.x - p.x) || 1;
  let hit = false, gone = false;
  return { ms: END - 40, begin() {
    if (p.el !== me.el) ride(w, p.el, 0, END, (t) => { const q = inn(part(t, 0, FALL), 2), z = 1 - both(part(t, DRAG, END)); return { transform: `translateY(${(9 * q * z + 2 * hump(t, FALL, FALL + 90)).toFixed(1)}px) rotate(${(side * 8 * q * z).toFixed(2)}deg)`, filter: `brightness(${(1 - .5 * q * z).toFixed(2)}) saturate(${(1 - .8 * q * z).toFixed(2)})` }; }, 50);
    ride(w, me.el, CAST - 60, DRAG, (t) => ({ transform: `translate(${(-side * (3 * hump(t, CAST - 60, CATCH) - 4 * hump(t, CATCH, CATCH + 220) * -1)).toFixed(1)}px, 0) rotate(${(side * 2 * hump(t, CATCH, DRAG)).toFixed(2)}deg)` }), 24);
  }, step(t) {
    if (t >= END) return;
    const up = out(part(t, FALL - 30, RISE), 1.5), yank = t > CATCH ? Math.exp(-(t - CATCH) / 80) * Math.sin((t - CATCH) / 20) : 0, d = both(part(t, CATCH + 70, DRAG)), dive = inn(part(t, BOW, END - 40), 1.8), bow = hump(t, DRAG, BOW + 60);
    const x = mix(mix(hx, mx, d), me.x, dive) - side * (1 - d) * 16 * k * hump(t, RISE - 80, CATCH + 60) + yank * 5, y = mix(mix(p.y, hy, up), my, d) - Math.sin(d * Math.PI) * 16 * k + (me.y - my) * dive + bow * 7 * k, S0 = s * mix(.45, 1, up) * (1 - dive * .85);
    const nx = x, ny = y + S0 * .12;
    if (up > 0) specter(g, x, y, S0, (t < CATCH ? -side * .14 * up : side * (.22 * hump(t, CATCH, DRAG) + .5 * bow)) + yank * .12, t, Math.min(1, up * 1.5) * .94, t < DRAG ? -side * hump(t, CATCH - 60, DRAG + 60) : 0);
    const c = part(t, CAST, CATCH), off = part(t, BOW, BOW + 80); if (c > 0 && off < 1 && up > 0) {
      const slack = (1 - d) * (t < CATCH ? 26 : 26 * Math.exp(-(t - CATCH) / 60)) * k, tip = inn(c, 1.2); chain(g, line(60, (q) => [mix(me.x, nx, q), mix(me.y, ny, q) + Math.sin(q * Math.PI) * slack], tip), 4.4 * k, ['#8f7bb8', '#cbb7f2']);
      if (c >= 1) { g.beginPath(); g.ellipse(nx, ny, S0 * .55, S0 * .2, 0, 0, TAU); g.strokeStyle = '#17141f'; g.lineWidth = 6 * k; g.stroke(); g.strokeStyle = '#a78fd8'; g.lineWidth = 3.2 * k; g.stroke(); }
    }
    if (!hit && t >= CATCH) { hit = true; for (let i = 0; i < 16; i++) F.dot('s', nx, ny, rnd(-190, 190), rnd(-190, 90), { ramp: VIO, r: rnd(.6, 1.4), life: rnd(.2, .4), fall: 260 }); }
    if (up > 0 && dive < 1 && often(.5)) F.puff('fog', x + rnd(-.6, .6) * S0, y + S0 * 1.2, rnd(-14, 14), rnd(0, 34), 4 * k, rnd(8, 13) * k, rnd(.3, .5), { a: .4 });
    if (!gone && t >= END - 60) { gone = true; press(S, me.el, .5); for (let i = 0; i < 12; i++) { const [a, b, u, z] = round(me, Math.random(), 0); F.puff('fog', a, b, u * 80, z * 80, 4 * k, 12 * k, .32, { a: .55 }); } }
  } };
});

// ── ГЛУБИННЫЙ ──

/** @type {Way} */
export const fathomlessPlunge = timed((w) => {
  const { S, F, hi: g, me, k } = w, crew = w.list.filter((p) => p.el !== me.el && card(p)).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)).slice(0, 5), all = [me, ...crew], SUCK = 220, SHUT = 800, BACK = 860, END = 1480, R = Math.max(66 * k, me.w * .66);
  const ride1 = all.map((p, i) => ({ p, a: Math.atan2(p.y - me.y, p.x - me.x), d: Math.hypot(p.x - me.x, p.y - me.y), go: i ? SUCK - 60 + (i - 1) * 34 : SUCK + 170, back: BACK + i * 52, n: /** @type {HTMLElement | undefined} */ (undefined), show: () => {}, up: false, on: false }));
  return { ms: END - 40, step(t) {
    const open = out(part(t, 20, SUCK + 60), 1.7) * (1 - inn(part(t, SHUT - 140, SHUT), 1.6));
    if (open > .01) {
      const r = R * open; g.save(); g.translate(me.x, me.y + me.h * .2); g.scale(1, .56);
      const l = g.createRadialGradient(0, 0, 0, 0, 0, r); l.addColorStop(0, '#0c3b46'); l.addColorStop(.35, '#176873'); l.addColorStop(.8, '#2fa3a8'); l.addColorStop(1, '#9ff0e2');
      g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, z = r * (1 + .05 * Math.sin(a * 5 + t / 70)); g.lineTo(Math.cos(a) * z, Math.sin(a) * z); } g.closePath(); g.fillStyle = l; g.fill(); g.strokeStyle = '#d9fff6'; g.lineWidth = 3 * k; g.stroke();
      g.lineCap = 'round'; for (let j = 0; j < 5; j++) for (const [lw, c] of /** @type {[number, string][]} */ ([[7, 'rgba(12, 59, 70, .5)'], [3, 'rgba(218, 255, 246, .85)']])) { g.beginPath(); for (let i = 0; i <= 20; i++) { const q = i / 20, a = j / 5 * TAU + q * 3.6 + t / 95, z = r * (1 - q) ** 1.1 * .95; g.lineTo(Math.cos(a) * z, Math.sin(a) * z); } g.strokeStyle = c; g.lineWidth = lw * k; g.stroke(); }
      g.restore();
      for (let i = times(1.8); i--;) { const a = rnd(0, TAU); F.dot('d', me.x + Math.cos(a) * r, me.y + me.h * .2 + Math.sin(a) * r * .56, -Math.sin(a) * 120 + rnd(-30, 30), Math.cos(a) * 70 - rnd(40, 130), { c: SEA, r: rnd(1, 2.6) * k, fall: 520, life: rnd(.25, .45) }); }
    }
    for (const c of ride1) {
      if (!c.on && t >= c.go) { c.on = true; c.n = ghosts(w, c.p)[0]; c.show = S.hide(c.p.el); }
      const q = inn(part(t, c.go, SHUT - 40), 1.35);
      if (c.on && c.n) { if (q >= 1) { c.n.remove(); c.n = undefined; } else { const a = c.a + q * 5.2, d = c.d * (1 - q), z = mix(1, .1, q); c.n.style.transform = `translate(${(me.x + Math.cos(a) * d - c.p.x).toFixed(1)}px, ${(me.y + Math.sin(a) * d * mix(1, .6, q) + 14 * q - c.p.y).toFixed(1)}px) rotate(${(q * 330).toFixed(1)}deg) scale(${z.toFixed(3)})`; } }
      // струя выносит каждого на его место
      if (!c.up && t >= c.back) {
        c.up = true; c.show(); S.move(c.p.el, [{ transform: 'translateY(26px) scale(.35, .5)', filter: 'brightness(1.8) hue-rotate(20deg)' }, { transform: 'translateY(-15px) scale(1.06, 1.1)', filter: 'brightness(1.25)', offset: .42 }, { transform: 'translateY(3px) scale(1.02, .93)', offset: .74 }, { transform: 'none', filter: 'none' }], { duration: 330, easing: 'ease-out' });
        for (let i = 0; i < 15; i++) F.dot('d', c.p.x + rnd(-.45, .45) * c.p.w, c.p.t + c.p.h, rnd(-90, 90), rnd(-400, -150), { c: SEA, r: rnd(1.2, 3.6) * k, fall: 980, life: rnd(.35, .6), drag: .6 }); for (let i = 0; i < 4; i++) F.puff('water', c.p.x + rnd(-.3, .3) * c.p.w, c.p.t + c.p.h, rnd(-40, 40), rnd(-120, -50), 7 * k, rnd(16, 24) * k, rnd(.25, .4), { a: .7 });
      }
      if (c.up && t < END - 160 && often(.13)) F.dot('d', c.p.x + rnd(-.45, .45) * c.p.w, c.p.t + c.p.h - 1, 0, 10, { c: SEA, r: rnd(1, 2) * k, fall: 420, life: rnd(.25, .4) });
    }
  } };
});

// ── ГЕНИЙ ──

/** Что просят: огонь, лёд, молния. @param {World} w @param {number} x @param {number} y @param {number} i @param {number} z @param {number} t */
function wish(w, x, y, i, z, t) {
  const { hi: g, F, k } = w; if (z <= .02) return; g.save(); g.translate(x, y); g.scale(z * 1.3, z * 1.3);
  if (i === 0) { F.light(g, 0, -8 * k, 32 * k, .5, '255, 160, 70'); tongue(g, 0, 4 * k, 9 * k, 28 * k, Math.sin(t / 40) * 4, ['#d9531e', '#ff9a3c', '#fff0b0']); }
  if (i === 1) { F.light(g, 0, -8 * k, 32 * k, .45, '170, 214, 255'); g.translate(0, -9 * k); g.rotate(t / 260); for (let j = 0; j < 6; j++) { g.save(); g.rotate(j / 6 * TAU); g.lineCap = 'round'; for (const [lw, c] of /** @type {[number, string][]} */ ([[4.4, '#24427a'], [2.2, '#e6f6ff']])) { g.strokeStyle = c; g.lineWidth = lw * k * .8; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -14 * k); g.moveTo(-4 * k, -12 * k); g.lineTo(0, -8 * k); g.lineTo(4 * k, -12 * k); g.stroke(); } g.restore(); } }
  if (i === 2) { F.light(g, 0, -8 * k, 34 * k, .55, '150, 200, 255'); for (let j = 0; j < 4; j++) { const a = j / 4 * TAU + t / 120, r = 16 * k; volt(g, jag(0, -9 * k, Math.cos(a) * r, -9 * k + Math.sin(a) * r, 9 * k, 3), 1.4 * k, 1); } }
  g.restore();
}
/** @type {Way} */
export const limitedWish = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, RISE = 720, SHOW = 860, EACH = 460, SNAP = SHOW + EACH * 3 + 120, END = SNAP + 720, H = clamp(me.t - v.t + me.h * .3, 78 * k, 124 * k); let snap = false;
  // дым стоит столбом и сверху раздаётся клубами; у каждого клуба своё место и свой ход
  const puffs = Array.from({ length: 15 }, (_, i) => ({ a: i / 15 * TAU + rnd(-.2, .2), d: rnd(.35, 1), r: rnd(15, 25) * k, s: rnd(0, TAU) }));
  return { ms: END - 40, begin() { ride(w, me.el, 0, END - 60, (t) => ({ transform: `scale(${(1 + .025 * Math.sin(t / 130) * part(t, 0, 200) * (1 - part(t, SNAP, END - 60))).toFixed(3)}, ${(1 - .06 * hump(t, 0, 320)).toFixed(3)})` }), 40); }, step(t) {
    const up = out(part(t, 30, RISE), 1.6) * (1 - inn(part(t, SNAP + 160, END - 60), 1.7)); if (up <= .01) return;
    const bx = me.x + Math.sin(t / 340) * 6 * k * up, by = me.y - H * up, head = both(part(t, RISE * .55, RISE + 120)) * (1 - both(part(t, SNAP + 120, SNAP + 420))), Z = 40 * k * head;
    const at = (/** @type {number} */ q) => mix(me.x, bx, q) + Math.sin(q * 5 - t / 170) * 9 * k * Math.sin(q * Math.PI), wide = (/** @type {number} */ q) => mix(Math.min(me.w * .26, 40 * k), 9 * k, q ** .5) + 9 * k * inn(q, 5) * head;
    g.beginPath(); for (let i = 0; i <= 18; i++) { const q = i / 18; g.lineTo(at(q) - wide(q) * up, mix(me.y, by, q)); } for (let i = 18; i >= 0; i--) { const q = i / 18; g.lineTo(at(q) + wide(q) * up, mix(me.y, by, q)); } g.closePath(); const l = g.createLinearGradient(0, me.y, 0, by); l.addColorStop(0, 'rgba(143, 224, 222, 0)'); l.addColorStop(.35, 'rgba(110, 206, 212, .75)'); l.addColorStop(1, 'rgba(60, 146, 168, .9)'); g.fillStyle = l; g.fill();
    for (let i = times(1.1 * up); i--;) { const q = rnd(0, .9); F.puff('fey', at(q) + rnd(-1, 1) * wide(q), mix(me.y, by, q), rnd(-24, 24), rnd(-46, -8), 5 * k, rnd(10, 17) * k, rnd(.35, .6), { a: .45 }); }
    // клуб дыма: сзади темнее, спереди светлее, в середине просвет для того, что загадано
    if (head > .02) { F.light(lo, bx, by, Z * 2.6, .3 * head, '143, 224, 222'); for (const [dy, c] of /** @type {[number, string][]} */ ([[5, 'rgba(38, 104, 126, .8)'], [0, 'rgba(76, 168, 184, .72)'], [-4, 'rgba(164, 228, 226, .34)']])) for (const p of puffs) { const a = p.a + t / 2600, R = Z * p.d, r = p.r * head * (1 + .08 * Math.sin(t / 260 + p.s)), x = bx + Math.cos(a) * R * 1.12, y = by - 6 * k + Math.sin(a) * R * .74 + dy * k, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(.55, c.replace(/[\d.]+\)$/, (z) => `${parseFloat(z) * .6})`)); q.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } }
    const u = (t - SHOW) / EACH, i = Math.floor(u); if (u >= 0 && i < 3) wish(w, bx, by, i, Math.sin(clamp(u - i) * Math.PI) ** .45 * 1.15, t * .6);
    if (!snap && t >= SNAP) { snap = true; for (let j = 0; j < 44; j++) { const a = rnd(0, TAU), z = rnd(80, 420); F.spark(bx, by, Math.cos(a) * z, Math.sin(a) * z, 'gold', { life: rnd(.4, .9), fall: 200, r: rnd(.7, 1.8) }); } for (const p of w.list) S.move(p.el, [{ filter: 'none' }, { filter: 'brightness(1.4) sepia(.3)', offset: .25 }, { filter: 'none' }], { duration: 480, delay: Math.hypot(p.x - bx, p.y - by) / v.w * 340, easing: 'ease-out' }); shove(S, { x: bx, y: by }, { push: 7, far: 170, list: rest(w) }); }
    const b = part(t, SNAP, SNAP + 300); if (b > 0 && b < 1) F.light(g, bx, by, 92 * k * out(b), .8 * (1 - b), '255, 222, 140');
  } };
});

// ── НЕЖИТЬ ──

/** @type {Way} */
export const formOfDread = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, GRIP = 270, RISE = 560, SCREAM = 640, SINK = 1080, END = 1360, s = clamp((me.t - v.t + 10) / 2.3, 22 * k, 36 * k), H = s * 1.62, base = me.t + clamp(H + s * .3 - (me.t - v.t), 0, me.h); // тесно сверху (на компьютере строка у самого края) — череп встаёт ниже, прямо из строки
  let loud = false;
  return { ms: END - 40, begin() { ride(w, me.el, 60, END, (t) => { const q = part(t, 60, GRIP) * (1 - part(t, SINK, END)); return { transform: `translate(${(Math.sin(t / 12) * 1.2 * q).toFixed(1)}px, ${(3 * q).toFixed(1)}px) scale(${(1 - .03 * q).toFixed(3)})`, filter: `brightness(${(1 - .38 * q).toFixed(2)}) saturate(${(1 - .7 * q).toFixed(2)})` }; }, 60); }, step(t) {
    if (t >= END) return;
    const up = out(part(t, GRIP - 40, RISE), 1.8) * (1 - inn(part(t, SINK, END - 40), 1.6)), jaw = out(part(t, SCREAM - 90, SCREAM + 40), 2) * (1 - both(part(t, SINK - 110, SINK + 30))), sh = jaw * Math.sin(t / 9) * 2;
    if (up > 0) { g.save(); g.beginPath(); g.rect(v.l, v.t - 60, v.w, base - v.t + 61); g.clip(); // встаёт из-за плитки
      for (let i = 0; i < 3; i++) { const u = i - 1; g.beginPath(); g.ellipse(me.x + u * s * .75 + Math.sin(t / 130 + i) * 3, base + H * (1 - up) - s * .5, s * .9, s * (1.5 - Math.abs(u) * .3), u * .3, 0, TAU); g.fillStyle = `rgba(70, 92, 84, ${.4 * up})`; g.fill(); }
      skull(g, me.x + sh, base - H * up + s * .8, s, jaw, up, sh * .02); g.restore(); }
    const grip = out(part(t, 20, GRIP), 1.7) * (1 - inn(part(t, SINK + 60, END - 20), 1.5)); for (const side of [-1, 1]) for (let i = 0; i < 4; i++) bone(g, side < 0 ? me.l : me.l + me.w, me.t + me.h * (.16 + i * .225), 24 * k * [.85, 1.05, 1, .8][i] * clamp(grip * 1.3 - i * .08), -side, 4.6 * k);
    if (often(.7 * up)) F.puff('necro', me.x + rnd(-.5, .5) * me.w, me.t + rnd(-4, 6), rnd(-24, 24), rnd(-30, 20), 6 * k, rnd(13, 21) * k, rnd(.4, .7), { a: .5 });
    if (!loud && t >= SCREAM) {
      loud = true; const c = { x: me.x, y: base - H + s * 1.1 };
      for (const p of w.list) { if (p.el === me.el) continue; const dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy) || 1, f = 17 * Math.exp(-d / 240); if (f < 1) continue; ride(w, p.el, t + d / v.w * 130, SINK + 160, (T) => { const q = 1 - both(part(T, SINK - 160, SINK + 160)); return { transform: `translate(${(dx / d * f * q + Math.sin(T / 10 + d) * 1.6 * q).toFixed(1)}px, ${(dy / d * f * q).toFixed(1)}px) rotate(${(Math.sign(dx) * f * .22 * q).toFixed(2)}deg)`, filter: `brightness(${(1 - .25 * q).toFixed(2)})` }; }, 26); }
      for (let i = 0; i < 26; i++) { const a = rnd(-Math.PI, 0) * 1.25 + .4, z = rnd(140, 380); F.puff('necro', c.x + rnd(-8, 8), c.y, Math.cos(a) * z, Math.sin(a) * z, 5 * k, rnd(12, 24) * k, rnd(.3, .55), { a: .6 }); }
    }
  } };
});
/** @type {Way} */
export const dreadFear = timed((w) => {
  const { S, F, hi: g, me, k } = w, p = foe(w, 135), GO = 130, HIT = 430, END = 960, s = 26 * k, a = Math.atan2(p.y - me.y, p.x - me.x);
  let hit = false;
  return { ms: END - 40, begin() { press(S, me.el, .5); if (p.el !== me.el) ride(w, p.el, HIT - 70, END, (t) => { const q = out(part(t, HIT - 70, HIT + 40)) * (1 - both(part(t, END - 230, END))); return { transform: `translate(${(Math.cos(a) * 11 * q + Math.sin(t / 10) * 2 * q).toFixed(1)}px, ${(Math.sin(a) * 11 * q).toFixed(1)}px) scale(${(1 - .13 * q).toFixed(3)})`, filter: `brightness(${(1 - .35 * q).toFixed(2)}) saturate(${(1 - .6 * q).toFixed(2)})` }; }, 34); }, step(t) {
    const q = inn(part(t, GO, HIT), 1.5), up = out(part(t, 0, GO), 2), thru = part(t, HIT, HIT + 190), jaw = part(t, GO, HIT - 40); if (thru >= 1) return;
    const x = mix(me.x, p.x, q) + Math.cos(a) * 46 * k * thru, y = mix(me.y, p.y, q) + Math.sin(a) * 46 * k * thru - Math.sin(q * Math.PI) * 18 * k; g.save(); g.globalAlpha = 1 - thru; skull(g, x, y, s * mix(.4, 1, up) * (1 + .5 * q + .4 * thru), jaw, 1, clamp(Math.cos(a), -.3, .3) * q); g.restore();
    for (let i = times(2); i--;) F.puff('necro', x + rnd(-s, s) * .6, y + rnd(-s, s) * .6, -Math.cos(a) * rnd(30, 120), -Math.sin(a) * rnd(30, 120), 5 * k, rnd(11, 18) * k, rnd(.25, .45), { a: .55 });
    if (!hit && t >= HIT) { hit = true; for (let i = 0; i < 18; i++) { const b = a + rnd(-1.2, 1.2), z = rnd(90, 300); F.spark(x, y, Math.cos(b) * z, Math.sin(b) * z, 'necro', { life: rnd(.25, .5), fall: 0 }); } }
  } };
});

/** @type {Scene} */
export const spiritProjection = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, ms = 1200, LEAVE = 330, dir = me.x > v.x ? -1 : 1, room = me.t - v.t, up = room > 40 * k ? Math.min(70 * k, Math.max(44 * k, room - 4)) : -64 * k, rx = 62 * k; // сверху места нет — всплывает под строкой
  /** @type {HTMLElement | undefined} */ let n;
  // вышел, проплыл петлёй над соседями
  const at = (/** @type {number} */ t) => { const q = out(part(t, 90, LEAVE), 1.5), z = both(part(t, LEAVE - 60, ms)) * TAU * .8; return /** @type {P} */ ([me.x + dir * (Math.sin(z) * rx) * q, me.y - up * q * (.75 + .25 * Math.cos(z)) + (1 - Math.cos(z)) * 14 * k]); };
  const passed = new Set();
  return { ms, begin() { if (card(me)) n = ghosts(w, me)[0]; if (n) n.style.filter = 'brightness(1.5) saturate(.35) hue-rotate(60deg) drop-shadow(0 0 7px rgba(170, 255, 226, .9))'; ride(w, me.el, 60, ms + 420, (t) => { const q = both(part(t, 60, LEAVE)) * (1 - both(part(t, ms + 180, ms + 420))); return { transform: `translateY(${(5 * q).toFixed(1)}px) rotate(${(-dir * 2.6 * q).toFixed(2)}deg)`, filter: `brightness(${(1 - .5 * q).toFixed(2)}) saturate(${(1 - .9 * q).toFixed(2)})` }; }, 50); }, step(t, o) {
    const [bx, by] = at(t), [x, y, z] = w.pull(bx, by, o); if (z >= 1) { n?.remove(); n = undefined; return; }
    const r = Math.sin(t / 170) * 5, s = (1 + .05 * Math.sin(t / 120)) * (1 - z * .92);
    if (n) { n.style.opacity = String(.72 * Math.min(1, t / 90)); n.style.transform = `translate(${(x - me.x).toFixed(1)}px, ${(y - me.y).toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(3)})`; }
    // плитки на листе уже нет, тело это строка «Действует»: слова её не летают, выходит светлая тень с головой и плечами
    else { g.save(); g.translate(x, y); g.rotate(r * .017); g.scale(s, s); const a = .85 * Math.min(1, t / 90), u = 19 * k, sil = () => { g.beginPath(); g.arc(0, -u * 1.05, u * .52, Math.PI * .72, Math.PI * 2.28); g.bezierCurveTo(u * .5, -u * .4, u * 1.05, -u * .3, u * 1.02, u * .5); for (let i = 0; i <= 6; i++) g.lineTo(mix(u * .8, -u * .8, i / 6), u * (1.5 + (i % 2 ? .3 : 0) + .14 * Math.sin(t / 80 + i))); g.lineTo(-u * 1.02, u * .5); g.bezierCurveTo(-u * 1.05, -u * .3, -u * .5, -u * .4, -u * .37, -u * .66); g.closePath(); }; const l = g.createLinearGradient(0, -u * 1.6, 0, u * 1.8); l.addColorStop(0, `rgba(226, 255, 244, ${a})`); l.addColorStop(.5, `rgba(132, 214, 192, ${a * .75})`); l.addColorStop(1, 'rgba(96, 180, 164, 0)'); F.light(g, 0, 0, u * 2.6, .35 * a, '150, 255, 220'); sil(); g.fillStyle = l; g.fill(); g.restore(); }
    // серебряная нить держит дух у тела
    const cord = part(t, 120, 260) * (1 - part(o, 120, 330)); if (cord > 0) { const path = () => { g.beginPath(); for (let i = 0; i <= 22; i++) { const q = i / 22; g.lineTo(mix(me.x, x, q) + Math.sin(q * 9 - t / 80) * 7 * k * Math.sin(q * Math.PI), mix(me.y, y, q)); } }; coat(g, path, [[5 * k, `rgba(150, 255, 220, ${.22 * cord})`], [2 * k, `rgba(236, 255, 250, ${.95 * cord})`]]); }
    if (often(.8)) F.puff('fey', x + rnd(-.45, .45) * me.w * (1 - z), y + me.h * .4 * (1 - z), rnd(-14, 14), rnd(4, 40), 4 * k, rnd(9, 15) * k, rnd(.3, .55), { a: .4 });
    // сквозь кого прошёл, тот зябко вздрогнул
    if (o < 0 && t > LEAVE) for (const p of w.list) if (p.el !== me.el && !passed.has(p.el) && Math.abs(p.x - x) < p.w * .4 && Math.abs(p.y - y) < p.h * .5) { passed.add(p.el); ride(w, p.el, t, t + 260, (T) => ({ transform: `translateX(${(Math.sin(T / 11) * 1.8 * (1 - part(T, t, t + 260))).toFixed(1)}px)`, filter: `brightness(${(1 + .3 * (1 - part(T, t, t + 260))).toFixed(2)}) saturate(.6)` }), 16); }
  } };
});

/** @type {Record<string, Scene>} */
export const HOLDS = { 'dark-delirium': darkDelirium, 'spirit-projection': spiritProjection };
/** @type {Record<string, [Way, number]>} */
export const WAYS = {
  'eldritch-master': [eldritchMaster, 1480],
  'fey-presence': [feyPresence, 1460], 'misty-escape': [mistyEscape, 1440], 'beguiling-defenses': [beguilingDefenses, 1400],
  'entropic-ward': [entropicWard, 1440], 'entropic-ward-strike': [entropicStrike, 1360], 'create-thrall': [createThrall, 3080],
  'hexblades-curse': [hexbladesCurse, 1400], 'hex-warrior': [hexWarrior, 1360], 'accursed-specter': [accursedSpecter, 1480],
  'fathomless-plunge': [fathomlessPlunge, 1560], 'limited-wish': [limitedWish, 3160], 'form-of-dread': [formOfDread, 1440], 'form-of-dread-fear': [dreadFear, 1060],
};
