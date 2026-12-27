// ЧАСТЬ «СЛЕДОПЫТ» (заход 1, порция 3.7): умения класса и архетипов. У класса своё вещество: охра, мох, корни, трава, стрела. У
// архетипов своё: Охотник встречает удар; Повелитель зверей зовёт живого зверя; Сумрачный охотник бьёт из темноты; Странник
// горизонта видит другие планы; Убийца чудовищ носит серебро, капкан и холодную голову; Странник фей кружит чужие чары лентой;
// Хранитель роя выпускает жуков; Наездник растит дрейка. Дыхание дрейка живёт в окне броска (ranger-rolls.js).
//
// СЦЕНАРИИ
//  предпочтительный противник (держим) — палец в охре рисует на соседней плитке зверя, как на стене пещеры: спина, рога, ноги; из нажатой
//    летит нарисованное копьё и бьёт в плечо, плитка вздрагивает, охра пылит. Рисунок втягивается в знак.
//  неутомимый — из-за плитки поднимается тяжёлый рюкзак и придавливает её; два тяжёлых шага; лямка съехала, рюкзак падает за плитки, плитка
//    выпрямляется и подпрыгивает налегке.
//  первозданная осведомлённость — плитка вжимается в землю, от неё под плитками расходятся корни до краёв листа; издалека по трём корням
//    бегут три толчка чужого цвета (кто-то там есть), каждый доходит и вздрагивает в плитке; корни уходят обратно.
//  маскировка — из-за нижнего края летят комья грязи и мха и шлёпаются на плитку, пока её не станет видно; по ней проходит жук и не замечает.
//  природная завеса — сверху опускаются плети ивы и закрывают плитку; ветер их отдувает: за ними пусто; сомкнулись, поднялись, плитка тут.
//  засада — из-под плитки встаёт высокая трава, плитка опускается в неё; блеснули глаза, трава дрогнула и побежала дорожкой в сторону и
//    назад; плитка выпрыгивает из неё броском.
//  убийца врагов — плитка оттягивается, как тетива, и пускает одну тяжёлую стрелу: она проходит насквозь несколько плиток подряд и уходит
//за край. В окне броска та же стрела бьёт в к20.
//  убийца врагов, к урону — стрела уже торчит в соседней плитке; нажатая взлетает над ней и бьёт по хвосту, как молот: стрела входит по
//    самые перья, от неё расходятся трещины.
//  стоять против течения — из-за края летит топор; плитка отклоняется ровно настолько, чтобы принять его боком, топор высекает искру и
//    уходит в соседнюю, застревает в ней, вываливается.
//  взять спутника — из-за края по верху ряда бежит волк, плитки под лапами проседают; тормозит на нажатой, тычется в неё носом, она качается;
//    спрыгивает за неё.
//  призвать спутника — первозданный дух складывается из своей среды. Земля: камни и мох слетаются в медвежью голову, рык. Море: из плитки
//    дугой выпрыгивает морской зверь и уходит обратно в воду. Небо: сверху падает орёл, берёт плитку когтями, приподнимает и ставит.
//  вернуть спутника — на плитке лежит серый зверь; из неё по нему снизу вверх идёт тепло, шерсть наливается цветом, под лапами раскрываются
//    цветы; он встал, отряхнулся и убежал домой, за плитку.
//  угроза из засады — сверху на лист падает ночь, видны только звёзды и два глаза; глаза срываются с места к соседней плитке, три чёрных
//    когтя, и они уже дома; ночь уходит вверх.
//  охотничья ярость — бросок на соседнюю плитку, та увернулась; в тот же миг, не остановившись, разворот и второй бросок с другой стороны:
//    теперь попал. За плиткой тянутся её тёмные следы.
//  теневое уклонение — из-за края бьёт копьё, плитка скользит вбок, а на её месте остаётся тень той же формы; копьё пробивает тень, она
//    рвётся в клочья; копьё выдёргивают, плитка возвращается.
//  обнаружить портал — из плитки поднимается медный компас, стрелка мечется, замирает и показывает: там в листе расходится щель в чужое небо.
//  планарный воин — из плитки в соседнюю бьёт белый луч, на полпути его ломает призма; три цветных луча выбивают из соседней три её двойника
//    с других планов, они расходятся и со щелчком сходятся в одну.
//  спектральная защита (меня ранили) — у полосы хитов встаёт прозрачный доспех; рана бьёт в него, он лопается и уносит половину.
//  охотничьи чувства — из плитки по очереди летят три пробы: огонь отскочил, холод только прихватил угол, серебро вошло и высветило
//    трещины. Теперь известно, чего она боится.
//  добыча убийцы — из плитки на цепи вылетает раскрытый капкан, ложится вокруг соседней и захлопывается; рывок цепи, и он снова дома.
//  враг заклинателя — над соседней плиткой чертится круг чар; из нажатой летит серебряный клин, пробивает его в середине; круг трескается, как
//    стекло, и осыпается, соседняя оседает.
//  заманивающий трюк — из-за края в плитку летит лента чужих чар и обвивает её; плитка делает пируэт, лента сматывается с неё и ложится на
//    соседнюю. Очарование розовое, та покачивается; страх чёрно-лиловый, та дрожит.
//  рой: оттолкнуть — жуки вылетают из плитки, собираются в кулак и толкают соседнюю; рой: перенести — жуки подхватывают плитку снизу,
//    несут в сторону и обратно; рой: прикрыть — жуки кружат вокруг плитки, прилетевший камень вязнет в них.
//  извивающаяся волна — жуки сбегаются под плитку волной, и она едет на гребне, как на доске.
//  растворение в рое (меня ранили) — хиты рассыпаются жуками, рана проходит сквозь них, они слетаются обратно.
//  призвать дрейка — из-за плитки выкатывается яйцо; качнулось, треснуло, скорлупа летит, дрейк встаёт, расправляет крылья и пробует своё
//    дыхание. Цвет и вещество по выбранной сущности.
//  рефлективное сопротивление — по плитке (или по полосе хитов, если ранили героя) черепицей встаёт чешуя, удар скребёт по ней, чешуя
//    укладывается обратно.

import { part, mix, inn, out, both, rnd, clamp, press, shove, RAMP } from '../kit.js';
import { ghosts, tug, gather } from '../holds/world.js';
import { coat, foe, round } from '../holds/first.js';
import { card, carry, other } from '../ways.js';
import { blade, jag, limb, trace } from '../../roll-fx/draw.js';
import { often, timed, times } from './circle1-draw.js';
import { TRY, wolfA, wolfB } from './beast-try.js';
import { axe, bear, BISON, blob, compass, DRAKE, dolphin, drake, eagle, egg, ink, line, pack, scales, shaft, sigil, spear, spike, swarm, trap, wolf } from './ranger-draw.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('../holds/world.js').Scene} Scene */
/** @typedef {import('../ways.js').Way} Way */
/** @typedef {import('../kit.js').Ramp} Ramp */
/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
const TAU = Math.PI * 2;
/** Остальные плитки. @param {World} w @param {Tile[]} skip */
const rest = (w, ...skip) => w.list.filter((p) => p.el !== w.me.el && !skip.some((s) => s.el === p.el)).map((p) => p.el);
/** Элемент едет по формуле f от T0 до T1; в конце он дома. @param {World} w @param {Element} el @param {number} T0 @param {number} T1 @param {(t: number) => Keyframe} f @param {number} [n] */
const ride = (w, el, T0, T1, f, n = 26) => {
  // потраченная плитка на листе тусклая и просвечивает: пока она летит, она плотная, к концу снова тусклая
  const dim = +getComputedStyle(el).opacity, o = (/** @type {number} */ q) => (dim < 1 ? { opacity: `${mix(dim, 1, Math.min(1, q * 8, (1 - q) * 5)).toFixed(2)}` } : {});
  w.S.move(el, [...Array.from({ length: n }, (_, i) => ({ ...f(mix(T0, T1, i / n)), ...o(i / n) })), { transform: 'none', filter: 'none', ...o(1) }], { delay: T0, duration: T1 - T0, easing: 'linear' });
};
/** Горб: 0 → 1 → 0 между a и b. @param {number} t @param {number} a @param {number} b */
const hump = (t, a, b) => Math.sin(part(t, a, b) * Math.PI);
/** За плиткой: рисунок виден везде, кроме неё самой. @param {World} w @param {G} g @param {Tile} p @param {() => void} f */
const behind = (w, g, p, f) => { g.save(); g.beginPath(); g.rect(-60, -60, w.S.w + 120, w.S.h + 120); g.roundRect(p.l, p.t, p.w, p.h, 9); g.clip('evenodd'); f(); g.restore(); };
const inside = (/** @type {G} */ g, /** @type {Tile} */ p, /** @type {() => void} */ f) => { g.save(); g.beginPath(); g.roundRect(p.l, p.t, p.w, p.h, 9); g.clip(); f(); g.restore(); };
/** Место в поле, не ближе m к краям. @param {World} w @param {number} x @param {number} y @param {number} m @returns {P} */
const keep = ({ view: v }, x, y, m) => [clamp(x, v.l + m, v.l + v.w - m), clamp(y, v.t + m, v.t + v.h - m)];
const OCHRE = /** @type {Ramp} */ ([[.4, '#f0a860'], [1, '#a84a22']]), GREEN = /** @type {Ramp} */ ([[.4, '#e6ffc4'], [1, '#6fae3c']]), SILVER = /** @type {Ramp} */ ([[.4, '#ffffff'], [1, '#93a2bb']]);
const MUD = ['#7a5b3c', '#4a3420', ''], LEAFY = ['#8fbf52', '#4e7a30', 'rgba(230, 255, 190, .5)'];
const chip = (/** @type {World} */ w, /** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ vx, /** @type {number} */ vy, /** @type {string[]} */ c, s = 1) => w.F.shard(x, y, vx, vy, rnd(1.8, 4.4) * w.k * s, c, { vz: rnd(60, 260), life: rnd(.35, .7) });

// ── СЛЕДОПЫТ ──

/** @type {Scene} */
export const favoredFoe = timed((w) => {
  const { S, F, hi: g, me, k } = w, p = foe(w), H = p.h * .56, W = Math.min(p.w * .43, H * 1.5), DRAW = 190, STEP = [250, 170, 60, 45, 45, 45, 45, 60], HIT = 960, ms = 1130, side = Math.sign(me.x - p.x) || 1, f = -side;
  const at = STEP.map((_, i) => DRAW + STEP.slice(0, i).reduce((a, b) => a + b, 0) * .8), grit = BISON.map((l) => l.map(() => rnd(-.7, .7)));
  let hit = false, free = false;
  const spot = (/** @type {number[]} */ [x, y], /** @type {number} */ o, n = 0) => w.pull(p.x + x * W * f + n, p.y + y * H + n * .6, o);
  return { ms, begin() {
    ride(w, me.el, 0, 260, (t) => ({ transform: `scale(${(1 - .05 * hump(t, 0, 260)).toFixed(3)}, ${(1 - .14 * hump(t, 0, 260)).toFixed(3)})` }), 10);
    if (p.el !== me.el) ride(w, p.el, HIT, HIT + 420, (t) => { const s = t - HIT, q = Math.exp(-s / 130) * Math.sin(s / 24); return { transform: `translate(${(-side * 9 * q).toFixed(1)}px, ${(3 * q).toFixed(1)}px) rotate(${(-side * 3 * q).toFixed(2)}deg)` }; });
  }, step(t, o) {
    // охра летит с пальца нажатой плитки на соседнюю
    if (t < DRAW + 60) for (let i = times(1.6); i--;) { const q = rnd(0, 1); F.dot('s', mix(me.x, p.x, q * .3) + rnd(-14, 14), mix(me.y, p.y, q * .3) + rnd(-8, 8), (p.x - me.x) * 3.2, (p.y - me.y) * 3.2 - 40, { ramp: OCHRE, r: rnd(.7, 1.8), life: rnd(.18, .3), fall: 60 }); }
    const wall = both(part(t, 90, 300)) * (1 - part(o, 0, 240)); if (wall > 0) inside(g, p, () => { const l = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.w * .6); l.addColorStop(0, `rgba(92, 46, 26, ${.82 * wall})`); l.addColorStop(1, `rgba(38, 18, 14, ${.88 * wall})`); g.fillStyle = l; g.fillRect(p.l, p.t, p.w, p.h); });
    const jar = hit ? Math.exp(-(t - HIT) / 130) * Math.sin((t - HIT) / 24) * 6 : 0;
    g.lineCap = g.lineJoin = 'round';
    BISON.forEach((l, i) => {
      const q = part(t, at[i], at[i] + STEP[i]), n = Math.max(0, Math.ceil(l.length * q)); if (n < 2) return;
      for (const [lw, col, d] of /** @type {[number, string, number][]} */ ([[4.6, 'rgba(70, 22, 10, .85)', .8], [3, '#d9743a', 0], [1, '#ffc58a', -.6]])) { g.beginPath(); for (let j = 0; j < n; j++) { const [x, y, z] = spot(l[j], o, grit[i][j] * (d ? 1 : .4)); if (!j) g.moveTo(x - side * jar, y + d); else g.lineTo(x - side * jar, y + d); if (z > .97) break; } g.strokeStyle = col; g.lineWidth = lw * Math.min(k, 1.15) * (1 - .5 * part(o, 0, 420)); g.stroke(); }
      if (q < 1 && often(.7)) { const [x, y] = spot(l[n - 1], o); F.dot('s', x, y, rnd(-50, 50), rnd(-20, 70), { ramp: OCHRE, r: rnd(.6, 1.4), life: rnd(.2, .4), fall: 260 }); }
    });
    // копьё нарисовано той же охрой: летит из плитки и остаётся в плече зверя
    const X = p.x + .16 * W * f, Y = p.y - .1 * H, a0 = Math.atan2(Y - me.y, X - me.x), fl = inn(part(t, HIT - 190, HIT), 1.6), L = 54 * k;
    if (fl > 0) { const hx = mix(me.x, X, fl) + jar, hy = mix(me.y, Y, fl), z = 1 - part(o, 0, 300), T = /** @type {P[]} */ ([[-L * z, 0], [0, 0], [-9 * z, -5 * z], [0, 0], [-9 * z, 5 * z]]).map(([x, y]) => { const s = hx + Math.cos(a0) * x - Math.sin(a0) * y, r = hy + Math.sin(a0) * x + Math.cos(a0) * y; return w.pull(s, r, o); }); coat(g, () => trace(g, T.map(([x, y]) => /** @type {P} */ ([x, y]))), [[5, 'rgba(60, 18, 8, .85)'], [2.8, '#f3e3c4']]); }
    if (!hit && t >= HIT) { hit = true; shove(S, p, { push: 5, far: 90, list: rest(w, p) }); for (let i = 0; i < 26; i++) { const b = a0 + Math.PI + rnd(-1.2, 1.2), s = rnd(40, 260); F.dot('s', X, Y, Math.cos(b) * s, Math.sin(b) * s, { ramp: OCHRE, r: rnd(.7, 1.9), life: rnd(.25, .55), fall: 240 }); } F.puff('dust', X, Y, 0, -20, 6 * k, 22 * k, .4, { a: .5 }); }
    if (o > 0 && !free) { free = true; gather(w, Array.from({ length: 22 }, () => { const l = BISON[(Math.random() * 3) | 0], [x, y] = spot(l[(Math.random() * l.length) | 0], 0); return F.dot('s', x, y, rnd(-40, 40), rnd(-40, 40), { ramp: OCHRE, r: rnd(.7, 1.6), life: .6, fall: 0 }); })); }
  } };
});

/** @type {Way} */
export const tireless = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, s = Math.min(30 * k, me.h * .62), UP = 260, STEP = [420, 640], SLIP = 760, OFF = 900, JUMP = 930, LAND = 1230, END = 1420, side = me.x > v.x ? -1 : 1, x0 = me.x - side * me.w * .06;
  const foot = (/** @type {number} */ t) => STEP.reduce((a, b) => a + hump(t, b - 90, b + 90), 0);
  let fell = false, land = false; const under = new Set();
  return { ms: END - 40, begin() {
    ride(w, me.el, 60, JUMP, (t) => { const q = both(part(t, 120, UP)) * (1 - out(part(t, SLIP + 60, JUMP - 20))), z = Math.sin(part(t, STEP[0] - 100, STEP[1] + 100) * TAU) * 2.4 * q; return { transform: `translateY(${(7 * q + 3 * foot(t)).toFixed(1)}px) rotate(${(z + side * 2.4 * hump(t, SLIP - 60, JUMP)).toFixed(2)}deg) scale(${(1 + .02 * q).toFixed(3)}, ${(1 - .13 * q - .06 * foot(t)).toFixed(3)})`, filter: `brightness(${(1 - .16 * q).toFixed(2)})` }; }, 40);
    ride(w, me.el, JUMP, END, (t) => { const a = hump(t, JUMP + 30, LAND), b = hump(t, LAND, LAND + 90), c = hump(t, LAND + 90, END) * .26; return { transform: `translateY(${(-24 * k * (a + c) + 3 * b).toFixed(1)}px) rotate(${(-side * 5 * Math.sin(part(t, JUMP, LAND) * TAU)).toFixed(2)}deg) scale(${(1 + .06 * b - .03 * a).toFixed(3)}, ${(1 - .12 * b + .06 * a).toFixed(3)})`, filter: `brightness(${(1 + .2 * a).toFixed(2)})` }; }, 32);
  }, step(t) {
    const q = out(part(t, 0, UP), 1.8), sl = both(part(t, SLIP - 60, OFF)), y0 = mix(me.t + me.h, me.t + 9, q) + 3 * foot(t), sq = .9 * hump(t, UP - 60, UP + 120) + foot(t) * .8;
    if (t < OFF) behind(w, g, me, () => pack(g, x0 + side * sl * me.w * .46, y0 + sl * sl * 10, s, side * (sl * .9 + Math.sin(t / 90) * .05), sq));
    else { // упал за плитки: видно его только в щелях, а каждая, за которой он пролетел, вздрагивает
      const u = (t - OFF) / 1000, x = x0 + side * (me.w * .46 + 90 * k * u), y = me.t + 19 + 60 * u + 1500 * u * u; if (y > v.t + v.h + s * 3) return;
      if (!fell) { fell = true; for (let i = 0; i < 14; i++) F.puff('dust', x + rnd(-14, 14), y - rnd(0, 20), side * rnd(10, 90), rnd(-70, 20), 5 * k, rnd(12, 20) * k, rnd(.3, .5), { a: .6 }); }
      w.gaps(g, () => pack(g, x, y, s, side * (.9 + u * 5), 0));
      for (const p of w.list) if (p.el !== me.el && !under.has(p.el) && x > p.l - s && x < p.l + p.w + s && y > p.t + 6) { under.add(p.el); tug(S, p.el, side * 2.4, 5, 230, side * 1.6); }
    }
    for (const b of STEP) if (Math.abs(t - b) < 9 && often(1)) for (const e of [-1, 1]) for (let i = 3; i--;) F.puff('dust', me.x + e * me.w * .4, me.t + me.h, e * rnd(20, 80), rnd(-20, 0), 4 * k, rnd(9, 15) * k, .36, { a: .55 });
    if (!land && t >= LAND) { land = true; shove(S, me, { push: 7, far: 110, list: rest(w) }); for (let i = 0; i < 16; i++) F.dot('s', me.x + rnd(-.45, .45) * me.w, me.t + me.h - 2, rnd(-90, 90), rnd(-260, -80), { ramp: RAMP.gold, r: rnd(.6, 1.5), life: rnd(.3, .55), fall: 420 }); }
  } };
});

/** @type {Way} */
export const primevalAwareness = timed((w) => {
  const { S, F, lo: g, me, view: v, k } = w, GROW = 620, HOME = [860, 1000, 1140], BACK = 1200, END = 1520, far = Math.hypot(v.w, v.h) * .5, N = 9;
  // корни от краёв плитки наружу, до края листа; каждый виляет по-своему
  const roots = Array.from({ length: N }, (_, i) => {
    const [x, y, nx, ny] = round(me, (i + rnd(.2, .8)) / N, -4); let a = Math.atan2(ny * me.h, nx * me.w) + rnd(-.3, .3), X = x, Y = y; const l = /** @type {P[]} */ ([[X, Y]]), L = far * rnd(.8, 1.25), n = 26, a0 = a;
    for (let j = 0; j < n; j++) { a += rnd(-.42, .42) + (a0 - a) * .22; X += Math.cos(a) * L / n; Y += Math.sin(a) * L / n; l.push([X, Y]); }
    const tw = [7, 12, 17].map((j) => { const s = i % 2 ? 1 : -1, z = Math.atan2(l[j + 1][1] - l[j][1], l[j + 1][0] - l[j][0]) + s * (j % 2 ? .8 : -.8); return { j, l: line(6, (q) => [l[j][0] + Math.cos(z + q * s * .5) * L * .17 * q, l[j][1] + Math.sin(z + q * s * .5) * L * .17 * q]) }; });
    return { l, tw, in: l.filter(([u, b]) => u > v.l && u < v.l + v.w && b > v.t && b < v.t + v.h).length };
  });
  const who = [...roots].sort((a, b) => b.in - a.in), beat = [['#ff7a4a', '255, 110, 60', who[0]], ['#b98cff', '170, 110, 255', who[3]], ['#ffe08a', '255, 214, 110', who[1]]].map(([c, rgb, r], i) => ({ c: /** @type {string} */ (c), rgb: /** @type {string} */ (rgb), r: /** @type {typeof roots[0]} */ (r), at: HOME[i], hit: false }));
  return { ms: END - 40, begin() {
    ride(w, me.el, 0, END, (t) => { const d = both(part(t, 0, 180)) * (1 - both(part(t, BACK + 120, END))), j = HOME.reduce((a, b) => a + (t > b ? Math.exp(-(t - b) / 70) * Math.sin((t - b) / 16) : 0), 0); return { transform: `translate(${(j * 3).toFixed(1)}px, ${(4 * d - Math.abs(j) * 3).toFixed(1)}px) scale(${(1 + .025 * d).toFixed(3)}, ${(1 - .11 * d + .05 * Math.abs(j)).toFixed(3)})`, filter: `brightness(${(1 - .18 * d + .5 * Math.abs(j)).toFixed(2)})` }; }, 60);
  }, step(t) {
    const q = out(part(t, 90, GROW), 1.5) * (1 - inn(part(t, BACK, END - 60), 1.6)); if (q <= 0) return;
    w.gaps(g, () => {
      for (const r of roots) {
        const n = (r.l.length - 1) * q, l = r.l.slice(0, Math.ceil(n) + 1); if (l.length < 2) continue;
        for (const b of r.tw) { const z = clamp((n - b.j) / 6); if (z > .1) limb(g, b.l.slice(0, 1 + Math.ceil(6 * z)), 4.6 * k * (1 - b.j / 26), ['#8a6440', '#d9b07a', '#23150c']); }
        limb(g, l, 9.5 * k, ['#8a6440', '#d9b07a', '#23150c']);
      }
      for (const b of beat) { // толчок бежит по корню к плитке: корень вздувается и светится изнутри
        const z = part(t, b.at - 430, b.at); if (z <= 0 || z >= 1) continue; const n = b.r.l.length - 1, j = n * (1 - inn(z, 1.15)) * Math.min(1, q + .05), i = Math.floor(j), A = b.r.l[i], B = b.r.l[Math.min(n, i + 1)], x = mix(A[0], B[0], j - i), y = mix(A[1], B[1], j - i), tail = b.r.l.slice(i, i + 6).reverse();
        F.light(g, x, y, 46 * k, .8, b.rgb); if (tail.length > 1) { trace(g, [...tail, [x, y]]); g.lineCap = 'round'; g.strokeStyle = b.c; g.lineWidth = 6 * k; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); }
        g.beginPath(); g.arc(x, y, 7 * k, 0, TAU); g.fillStyle = b.c; g.fill(); g.beginPath(); g.arc(x, y, 3.4 * k, 0, TAU); g.fillStyle = '#fff'; g.fill();
      }
    });
    for (const b of beat) if (!b.hit && t >= b.at) { b.hit = true; const [x, y] = b.r.l[0]; for (let i = 0; i < 14; i++) { const a = rnd(0, TAU), s = rnd(40, 210); F.dot('s', x, y, Math.cos(a) * s, Math.sin(a) * s, { ramp: [[.35, '#ffffff'], [1, b.c]], r: rnd(.7, 1.7), life: rnd(.25, .5), fall: 0 }); } shove(S, me, { push: 3.5, far: 90, ms: 200, list: rest(w) }); }
  } };
});

/** @type {Way} */
export const hideInPlainSight = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, N = 8, FULL = 110 + N * 78 + 190, WALK = 1240, END = 1560, KEY = [[-.36, -.2], [.34, .2], [-.1, .22], [.12, -.26], [-.38, .3], [.4, -.24], [.02, 0], [-.22, -.3]];
  const clod = KEY.map(([x, y], i) => { const n = 14, a = rnd(0, TAU); return { at: 110 + i * 78, X: me.x + x * me.w, Y: me.y + y * me.h, x0: me.x + (x * 1.6 + rnd(-.3, .3)) * me.w, r: me.h * rnd(.4, .52), c: i % 3 === 1 ? ['#5f8a3a', '#9cc466'] : i % 3 ? ['#5b4128', '#8a6741'] : ['#6d4f31', '#9c7a50'], s: rnd(-6, 6), hit: false, p: Array.from({ length: n }, (_, j) => { const b = a + j / n * TAU, z = rnd(.84, 1.2); return [Math.cos(b) * z * 1.35, Math.sin(b) * z * .8]; }).flat() }; });
  const bits = Array.from({ length: 15 }, (_, i) => ({ x: me.l + me.w * (i + rnd(.2, .8)) / 15, y: me.t + me.h * rnd(.12, .88), a: rnd(-1.2, 1.2), s: rnd(5, 9) * k, leaf: i % 3 !== 0, at: 300 + i * 26 }));
  return { ms: END - 40, step(t) {
    const fade = 1 - part(t, WALK + 60, END - 40);
    for (const c of clod) {
      const q = part(t, c.at, c.at + 190); if (q <= 0) continue;
      if (q < 1) { const y0 = v.t + v.h + 50, x = mix(c.x0, c.X, q), y = mix(y0, c.Y, out(q, 1.5)) - Math.sin(q * Math.PI) * 46 * k; g.save(); g.translate(x, y); g.rotate(c.s * q); blob(g, c.p, c.r * .62); ink(g, c.c[0], 1.4); g.restore(); if (often(.5)) chip(w, x, y, rnd(-30, 30), rnd(0, 60), MUD, .7); continue; }
      if (!c.hit) { c.hit = true; const s = (c.X - me.x) / me.w; tug(S, me.el, s * 5, 4, 170, s * 5); for (let i = 7; i--;) { const a = rnd(0, TAU), z = rnd(60, 230); chip(w, c.X, c.Y, Math.cos(a) * z, Math.sin(a) * z, i % 2 ? MUD : LEAFY, .9); } }
      const sq = .55 + .45 * out(part(t, c.at + 190, c.at + 300), 3); inside(lo, me, () => { lo.globalAlpha = fade; lo.save(); lo.translate(c.X, c.Y); lo.scale(sq, 1.25 - .25 * sq); blob(lo, c.p, c.r); ink(lo, c.c[0], 1.2, 'rgba(30, 20, 12, .7)'); lo.translate(-c.r * .14, -c.r * .16); blob(lo, c.p, c.r * .55); lo.fillStyle = c.c[1]; lo.globalAlpha = fade * .55; lo.fill(); lo.restore(); lo.globalAlpha = 1; });
    }
    // листья и прутики прилипли к грязи
    for (const b of bits) { const q = out(part(t, b.at, b.at + 160), 2) * fade; if (q <= 0) continue; lo.save(); lo.translate(b.x, b.y); lo.rotate(b.a); lo.scale(q, q); if (b.leaf) { lo.beginPath(); lo.moveTo(-b.s, 0); lo.quadraticCurveTo(0, -b.s * .75, b.s, 0); lo.quadraticCurveTo(0, b.s * .75, -b.s, 0); lo.closePath(); ink(lo, b.at % 2 ? '#7fae48' : '#a9803c', 1.1); lo.beginPath(); lo.moveTo(-b.s, 0); lo.lineTo(b.s * .6, 0); lo.lineWidth = .9; lo.stroke(); } else { lo.lineCap = 'round'; for (const [lw, c] of /** @type {[number, string][]} */ ([[3.6, '#20150d'], [2, '#8a6440']])) { lo.beginPath(); lo.moveTo(-b.s * 1.3, 0); lo.lineTo(b.s * 1.3, 0); lo.moveTo(0, 0); lo.lineTo(b.s * .6, -b.s * .6); lo.strokeStyle = c; lo.lineWidth = lw; lo.stroke(); } } lo.restore(); }
    // мимо идёт жук: остановился, пошевелил усами, ничего не заметил
    if (t > FULL - 60 && t < WALK + 120) { const q = part(t, FULL - 60, WALK + 120), u = q < .42 ? q / .42 * .5 : q < .6 ? .5 : .5 + (q - .6) / .4 * .5, mv = q < .42 || q > .6, x = mix(me.l - 14, me.l + me.w + 14, u), y = me.y + Math.sin(u * 7) * me.h * .16, s = 7.5 * k, a = Math.cos(u * 7) * .3; g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = '#17110c'; g.lineWidth = 1.7; g.lineCap = 'round'; for (const e of [-1, 1]) for (let i = -1; i < 2; i++) { const z = mv ? Math.sin(t / 26 + i * 2 + e) * .3 : 0; g.beginPath(); g.moveTo(i * s * .5, 0); g.lineTo((i * .7 + z) * s, e * s * 1.05); g.stroke(); } for (const e of [-1, 1]) { g.beginPath(); g.moveTo(s * .9, e * s * .2); g.quadraticCurveTo(s * 1.4, e * s * .3, s * (1.7 + (mv ? 0 : .12 * Math.sin(t / 30 + e))), e * s * (.7 + (mv ? 0 : .3 * Math.sin(t / 34)))); g.stroke(); } g.beginPath(); g.ellipse(s * .85, 0, s * .36, s * .4, 0, 0, TAU); ink(g, '#2a1d14', 1.2); g.beginPath(); g.ellipse(-s * .1, 0, s, s * .72, 0, 0, TAU); ink(g, '#c7502e', 1.4); g.beginPath(); g.moveTo(-s * 1.1, 0); g.lineTo(s * .85, 0); g.stroke(); g.fillStyle = '#17110c'; for (const [X, Y] of [[-.3, -.36], [-.3, .36], [.34, -.32], [.34, .32]]) { g.beginPath(); g.arc(X * s, Y * s, s * .15, 0, TAU); g.fill(); } g.restore(); }
    if (t > WALK + 60 && often(.5)) { const x = rnd(me.l, me.l + me.w); chip(w, x, me.t + me.h * rnd(.2, 1), rnd(-30, 30), rnd(20, 80), Math.random() < .5 ? MUD : LEAFY, .7); }
  } };
});

/** @type {Way} */
export const naturesVeil = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, DOWN = 440, OPEN = 640, SHUT = 1020, UP = 1130, END = 1560, N = Math.round(me.w / (11.5 * k)) + 3, y0 = v.t - 46, L = me.t + me.h + 16 * k - y0, step = 13 * k;
  const all = Array.from({ length: N }, (_, i) => { const u = (i + .5) / N * 2 - 1; return { u, x: me.x + u * (me.w * .5 + 14 * k), L: L * rnd(.94, 1.06), late: rnd(0, .24), p: rnd(0, 6), c: ['#4e7a35', '#6b9c42', '#86b653'][i % 3], s: rnd(.85, 1.15) }; });
  let show = () => {}, hid = false, back = false;
  return { ms: END - 40, step(t) {
    if (!hid && t >= DOWN + 40) { hid = true; show = S.hide(me.el); } if (!back && t >= SHUT + 60) { back = true; show(); }
    const gust = both(part(t, OPEN - 80, OPEN + 90)) * (1 - both(part(t, SHUT - 130, SHUT + 60)));
    // за завесой пусто: остался только примятый мох
    if (hid && !back) { const x = me.x, y = me.y; g.beginPath(); g.roundRect(me.l + 1, me.t + 1, me.w - 2, me.h - 2, 9); g.fillStyle = 'rgba(16, 24, 16, .55)'; g.fill(); g.setLineDash([3, 6]); g.strokeStyle = 'rgba(176, 214, 140, .55)'; g.lineWidth = 1.3; g.stroke(); g.setLineDash([]); void x; void y; }
    for (const [i, s] of all.entries()) {
      const q = out(part(t, s.late * 200, DOWN + s.late * 160), 1.7) * (1 - inn(part(t, UP + s.late * 160, END - 40), 1.7)); if (q <= 0) continue;
      const len = s.L * q, push = gust * (Math.sign(s.u || .1) * (26 + 34 * (1 - Math.abs(s.u))) * k + Math.sin(t / 60 + s.p) * 5), sw = Math.sin(t / 210 + s.p) * 7 * k, n = Math.max(3, Math.ceil(len / 22)), at = (/** @type {number} */ z) => /** @type {P} */ ([s.x + (sw + push * 1.5) * z * z + Math.sin(z * 5 + t / 260 + s.p) * 3, y0 + len * z]), pts = line(n, at);
      trace(g, pts); g.lineCap = 'round'; g.strokeStyle = '#1b2413'; g.lineWidth = 3.4; g.stroke(); g.strokeStyle = '#8a7a45'; g.lineWidth = 1.5; g.stroke();
      const M = Math.floor(len / step), path = (/** @type {number} */ side) => { g.beginPath(); for (let j = 0; j < M; j++) { if (j % 2 !== side) continue; const z = 1 - j * step / len, [x, y] = at(z); if (y < v.t - 20) break; const e = (j >> 1) % 2 ? 1 : -1, l = 11.5 * k * s.s * (1 - .3 * z * z * 0), a = Math.PI / 2 - e * (.62 + .16 * Math.sin(t / 130 + j + s.p)), c = Math.cos(a), d = Math.sin(a), h = l * .26; g.moveTo(x, y); g.quadraticCurveTo(x + c * l * .5 - d * h, y + d * l * .5 + c * h, x + c * l, y + d * l); g.quadraticCurveTo(x + c * l * .5 + d * h, y + d * l * .5 - c * h, x, y); } };
      path(0); g.strokeStyle = '#1f2c17'; g.lineWidth = 1.6; g.stroke(); g.fillStyle = s.c; g.fill(); path(1); g.stroke(); g.fillStyle = i % 2 ? '#9cc866' : '#7bab4b'; g.fill();
      if (gust > .3 && often(.05)) F.shard(at(.95)[0], at(.95)[1] - rnd(0, 50), Math.sign(s.u) * rnd(60, 190), rnd(-60, 20), rnd(2.6, 4.4) * k, LEAFY, { vz: 0, drag: 1, fall: 60, life: rnd(.4, .7) });
    }
    if (back && t < SHUT + 90) press(S, me.el, .3);
  } };
});

/** @type {Way} */
export const vanish = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, GROW = 280, SINK = 420, LOOK = 520, GO = 700, TURN = 900, HOME = 1080, LAND = 1330, END = 1520, base = me.t + me.h + 5, H = me.h * 1.28, side = v.l + v.w - (me.l + me.w) > me.l - v.l ? 1 : -1, far = Math.min(150 * k, (side > 0 ? v.l + v.w - me.x : me.x - v.l) - 26);
  const R = me.w * .62, l0 = Math.min(me.x - R, me.x + side * far - 40), l1 = Math.max(me.x + R, me.x + side * far + 40), N = Math.round((l1 - l0) / (4.4 * k));
  const all = Array.from({ length: N }, (_, i) => ({ x: l0 + (l1 - l0) * (i + rnd(.1, .9)) / N, h: rnd(.72, 1.08), b: rnd(-9, 9), p: rnd(0, 6), y: rnd(-5, 4), c: i % 3 })), C = ['#54803a', '#76a748', '#3a5f2d'];
  /** Где в траве идёт тот, кто спрятался. @param {number} t */
  const sly = (t) => me.x + side * far * (both(part(t, GO, TURN)) - both(part(t, TURN, HOME)));
  let up = false, land = false;
  return { ms: END - 40, begin() {
    ride(w, me.el, 150, HOME, (t) => { const q = both(part(t, 150, SINK)); return { transform: `translateY(${(q * me.h * 1.02).toFixed(1)}px)`, clipPath: `inset(-20px -20px ${(q * 102 - 2 * (1 - q)).toFixed(1)}% -20px)` }; }, 40);
    ride(w, me.el, HOME, LAND + 160, (t) => { const q = out(part(t, HOME, HOME + 110), 2), a = hump(t, HOME + 30, LAND), b = hump(t, LAND, LAND + 120); return { transform: `translateY(${((1 - q) * me.h - 44 * k * a + 4 * b).toFixed(1)}px) rotate(${(-side * 9 * Math.sin(part(t, HOME, LAND) * Math.PI) * (1 - 2 * part(t, HOME, LAND))).toFixed(2)}deg) scale(${(1 + .05 * b).toFixed(3)}, ${(1 + .07 * a - .12 * b).toFixed(3)})`, clipPath: `inset(-60px -40px ${((1 - q) * 100 - 60 * q).toFixed(1)}% -40px)` }; }, 34);
  }, step(t) {
    const X = sly(t), open = out(part(t, 0, GROW), 1.6) * (1 - inn(part(t, LAND - 60, END - 40), 1.7)), run = part(t, GO - 40, GO + 60) * (1 - part(t, HOME, HOME + 80)), burst = hump(t, HOME - 20, HOME + 260);
    /** @type {Path2D[]} */ const lay = [new Path2D(), new Path2D(), new Path2D()];
    for (const b of all) {
      const home = both(clamp((R - Math.abs(b.x - me.x)) / (R * .3))), d = b.x - X, trail = run * Math.exp(-((d / (34 * k)) ** 2)) * .72, h = H * b.h * Math.max(home * open, trail); if (h < 2) continue;
      const lean = b.b * k + Math.sin(t / 170 + b.p) * 4 + Math.sign(d || 1) * run * 20 * k * Math.exp(-((d / (30 * k)) ** 2)) + Math.sign(b.x - me.x) * 26 * k * burst * home, q = h / (H * b.h), z = 2.7 * k, p = lay[b.c], y = base + b.y * k; p.moveTo(b.x - z * .4, y); p.quadraticCurveTo(b.x - z + lean * .25, y - h * .55, b.x + lean * q, y - h); p.quadraticCurveTo(b.x + z + lean * .25, y - h * .5, b.x + z * .4, y); p.closePath();
    }
    lay.forEach((p, i) => { g.strokeStyle = '#16210f'; g.lineWidth = 1.8; g.stroke(p); g.fillStyle = C[i]; g.fill(p); });
    // из травы смотрят
    const see = part(t, LOOK - 60, LOOK) * (1 - part(t, HOME - 30, HOME)), wink = 1 - hump(t, LOOK + 60, LOOK + 150); if (see > 0) for (const e of [-1, 1]) { const x = X + side * 3 * k + e * 10 * k, y = base - H * .46, r = 6.4 * k; g.beginPath(); g.moveTo(x - r, y - e * .8); g.quadraticCurveTo(x, y - r * 1.05 * wink * see, x + r, y + e * .8); g.quadraticCurveTo(x, y + r * .95 * wink * see, x - r, y - e * .8); g.closePath(); ink(g, '#ffd75e', 1.6, '#131a0d'); if (wink > .4) { g.fillStyle = '#17140c'; g.beginPath(); g.ellipse(x + side * .8, y, r * .2, r * .55 * wink, 0, 0, TAU); g.fill(); } }
    if (run > .4 && often(.35)) F.shard(X + rnd(-14, 14), base - H * rnd(.3, .7), rnd(-60, 60), rnd(-60, 0), rnd(2, 4) * k, LEAFY, { vz: rnd(40, 120), life: rnd(.3, .5) });
    if (!up && t >= HOME) { up = true; for (let i = 0; i < 26; i++) F.shard(me.x + rnd(-.5, .5) * me.w, base - rnd(6, 30), rnd(-190, 190), rnd(-210, -20), rnd(2.6, 5.4) * k, LEAFY, { vz: rnd(60, 280), life: rnd(.4, .8) }); }
    if (!land && t >= LAND) { land = true; shove(S, me, { push: 9, far: 120, list: rest(w) }); }
  } };
});

/** @type {Way} */
export const foeSlayer = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, DRAW = 400, FLY = 300, END = DRAW + FLY + 520;
  // направление: сквозь сколько плиток пройдёт
  const line0 = (/** @type {number} */ a) => { const c = Math.cos(a), s = Math.sin(a); return w.list.filter((p) => p.el !== me.el && card(p)).map((p) => { const dx = p.x - me.x, dy = p.y - me.y, d = dx * c + dy * s; return { p, d, off: Math.abs(dy * c - dx * s) }; }).filter((o) => o.d > 30 && o.off < o.p.h * .42).sort((x, y) => x.d - y.d); };
  const a = Array.from({ length: 72 }, (_, i) => i / 72 * TAU).map((b) => ({ b, n: line0(b).length })).sort((x, y) => y.n - x.n)[0].b, C = Math.cos(a), D = Math.sin(a), hits = line0(a).slice(0, 5).map((o) => ({ ...o, done: false })), L = 78 * k, far = Math.hypot(v.w, v.h) + L * 2;
  let shot = false;
  return { ms: END - 120, begin() {
    ride(w, me.el, 0, DRAW + 320, (t) => { const q = both(part(t, 0, DRAW - 60)), s = t - DRAW, z = s < 0 ? -q : Math.exp(-s / 70) * Math.cos(s / 26) * .55, tr = s < 0 ? Math.sin(t / 9) * .8 * part(t, DRAW - 160, DRAW) : 0; return { transform: `translate(${(C * z * 17 * k + tr).toFixed(1)}px, ${(D * z * 17 * k).toFixed(1)}px) scale(${(1 - .05 * Math.abs(C) * z * -1).toFixed(3)}, ${(1 - .05 * Math.abs(D) * z * -1).toFixed(3)})`, filter: `brightness(${(1 + (s < 0 ? .35 * q : .35 * Math.exp(-s / 120))).toFixed(2)})` }; }, 48);
  }, step(t) {
    const q = both(part(t, 40, DRAW - 60)), d = t < DRAW ? -17 * k * q + 26 * k : 26 * k + (far) * (t - DRAW) / FLY, x = me.x + C * d, y = me.y + D * d;
    if (t < DRAW) { // натянутая тетива: от краёв плитки к хвосту стрелы
      const nx = -D, ny = C, B = 30 * k * out(part(t, 0, 200)), tx = x - C * L, ty = y - D * L, bow = line(12, (u) => { const z = u * 2 - 1; return [me.x + C * (30 * k - 16 * k * z * z - 6 * k * q * z * z) + nx * z * B, me.y + D * (30 * k - 16 * k * z * z - 6 * k * q * z * z) + ny * z * B]; });
      coat(g, () => trace(g, bow), [[7.4, '#17141f'], [4.8, '#8a5a30'], [1.6, '#e2b478']]); coat(g, () => trace(g, [bow[0], [tx + C * 6, ty + D * 6], bow[12]]), [[2.8, 'rgba(20, 14, 20, .8)'], [1.2, '#f6eedb']]);
    } else if (d < far) blade(g, (u) => [x - C * (1 - u) * Math.min(d, 210 * k), y - D * (1 - u) * Math.min(d, 210 * k)], 0, .99, 9 * k, 'rgba(255, 232, 170, .62)');
    if (d < far && q > .05) { g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = Math.min(1, q * 3); shaft(g, L, 5.4 * k); g.restore(); }
    if (!shot && t >= DRAW) { shot = true; shove(S, { x: me.x - C * 40, y: me.y - D * 40 }, { push: 5, far: 90, list: rest(w, ...hits.map((h) => h.p)) }); }
    for (const [i, h] of hits.entries()) if (!h.done && d - 26 * k >= h.d) { h.done = true; const { p } = h, X = me.x + C * h.d, Y = me.y + D * h.d; tug(S, p.el, C * 15, D * 15, 360, (i % 2 ? 1 : -1) * 5); S.move(p.el, [{ filter: 'brightness(2.1)' }, { filter: 'none' }], { duration: 300 }); for (let j = 0; j < 20; j++) { const b = a + rnd(-.5, .5) + (j % 4 ? 0 : Math.PI), s = rnd(90, 460); F.dot('s', X, Y, Math.cos(b) * s, Math.sin(b) * s, { ramp: RAMP.gold, r: rnd(.6, 1.7), life: rnd(.2, .5), fall: 260 }); } for (let j = 0; j < 5; j++) chip(w, X, Y, C * rnd(40, 240) + rnd(-60, 60), D * rnd(40, 240) + rnd(-60, 60), ['#efe2c0', '#a8864a', '']); }
  } };
});

// ── ОХОТНИК ──

/** @type {Way} */
export const foeSlayerDmg = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 165), STUCK = 210, UP = 430, HIT = 600, HOME = 960, END = 1300, L = 66 * k, low = p.y - L * .85 - me.h < v.t, a = low ? .2 : 1, C = Math.cos(a), D = Math.sin(a), X = p.x + 4, Y = p.y - p.h * .1, far = Math.hypot(X - v.l, Y - v.t) + L * 2;
  // хвост стрелы: по нему плитка и бьёт
  const nock = (/** @type {number} */ d) => /** @type {P} */ ([X - C * (L - d), Y - D * (L - d)]), deep = (/** @type {number} */ t) => (t < HIT ? L * .16 : L * (.16 + .62 * out(part(t, HIT, HIT + 70), 2)));
  const veins = Array.from({ length: 9 }, (_, i) => { const b = i / 9 * TAU + rnd(-.2, .2); return jag(X, Y, X + Math.cos(b) * p.w * rnd(.28, .5), Y + Math.sin(b) * p.h * rnd(.4, .62), 13 * k, 4); });
  let stuck = false, hit = false, land = false;
  return { ms: END - 40, begin() {
    ride(w, me.el, 60, HOME + 170, (t) => {
      const [nx, ny] = nock(deep(t)), tx = Math.max(v.l + me.w * .5 + 3, nx - C * me.h * .5) - me.x, ty = ny - D * me.h * .5 - me.y, q = both(part(t, 120, UP)), z = inn(part(t, UP, HIT), 2.2), b = both(part(t, HIT + 70, HOME)), lift = q * (1 - z) * 46 * k + Math.sin(b * Math.PI) * 24 * k, go = q * (1 - b), sq = hump(t, HIT - 10, HIT + 120), l = hump(t, HOME, HOME + 170);
      return { transform: `translate(${(tx * go - C * lift).toFixed(1)}px, ${(ty * go - lift * Math.max(D, .5) + 4 * l).toFixed(1)}px) rotate(${(-13 * q * (1 - z) + 5 * z * (1 - b)).toFixed(1)}deg) scale(${(1 + .1 * q * (1 - z) + .07 * sq).toFixed(3)}, ${(1 + .1 * q * (1 - z) - .2 * sq - .07 * l).toFixed(3)})`, filter: `brightness(${(1 + .3 * q * (1 - b)).toFixed(2)})` };
    }, 90);
  }, step(t) {
    const heal = part(t, HOME, END - 60), d = deep(t), c = out(part(t, HIT, HIT + 80), 2);
    if (c > 0 && heal < 1) inside(g, p, () => { for (const l of veins) { const m = Math.max(2, Math.ceil(l.length * c * (1 - heal))); coat(g, () => trace(g, l.slice(0, m)), [[4.6, 'rgba(20, 10, 14, .9)'], [1.7, '#ffb45e']]); } });
    if (t < STUCK) { const s = (1 - part(t, 40, STUCK)) * far; if (t > 40) { blade(g, (u) => [X - C * (s + L * .4 + (1 - u) * 150 * k), Y - D * (s + L * .4 + (1 - u) * 150 * k)], 0, .98, 7 * k, 'rgba(255, 232, 170, .5)'); g.save(); g.translate(X - C * s, Y - D * s); g.rotate(a); shaft(g, L, 5 * k); g.restore(); } } else if (heal < 1) {
      // сидит в плитке: видно только то, что ещё не вошло
      const u = t - STUCK, jar = hit ? 0 : Math.exp(-u / 110) * Math.sin(u / 11) * .13; g.save(); g.globalAlpha = 1 - part(t, HOME + 60, END - 80); g.translate(X, Y); g.rotate(a + jar); g.beginPath(); g.rect(-L * 1.4, -20 * k, L * 1.4 + 1.5, 40 * k); g.clip(); g.translate(d, 0); shaft(g, L, 5 * k); g.restore();
    }
    if (!stuck && t >= STUCK) { stuck = true; tug(S, p.el, C * 7, D * 7, 240, 2); for (let i = 7; i--;) chip(w, X, Y, -C * rnd(30, 200) + rnd(-70, 70), -D * rnd(30, 200) + rnd(-70, 70), ['#efe2c0', '#a8864a', '']); }
    if (!hit && t >= HIT) {
      hit = true; tug(S, p.el, C * 13, D * 13, 420, -5); shove(S, p, { push: 12, far: 150, list: rest(w, p) }); F.puff('dust', X, Y, 0, -20, 10 * k, 34 * k, .4, { a: .6 });
      for (let i = 34; i--;) { const b = rnd(0, TAU), z = rnd(90, 430); F.dot('s', X, Y, Math.cos(b) * z, Math.sin(b) * z, { ramp: RAMP.gold, r: rnd(.7, 1.9), life: rnd(.25, .55), fall: 280 }); } for (let i = 9; i--;) chip(w, X, Y, rnd(-240, 240), rnd(-260, 40), ['#efe2c0', '#a8864a', '']);
    }
    if (!land && t >= HOME) { land = true; shove(S, me, { push: 5, far: 90, list: rest(w) }); }
  } };
});

/** @type {Way} */
export const standAgainst = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 150), A = 420, B = 660, OUT = 960, END = 1440, s = 25 * k, from = { x: v.l - 90, y: Math.max(v.t - 120, me.y - Math.max(170 * k, me.x - v.l)) }, dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, side = Math.sign(dx || 1), T = { x: me.x + side * me.w * .1, y: me.t + 2 }, ang = Math.atan2(dy, dx);
  let clang = false, stuck = false;
  return { ms: END - 60, begin() {
    ride(w, me.el, A - 190, A + 420, (t) => { const q = both(part(t, A - 190, A - 20)) * (1 - both(part(t, A + 120, A + 420))), j = t > A ? Math.exp(-(t - A) / 60) * Math.sin((t - A) / 10) * 3 : 0; return { transform: `perspective(420px) translate(${(-side * 6 * q + j).toFixed(1)}px, ${(7 * q).toFixed(1)}px) rotateX(${(34 * q).toFixed(1)}deg) rotate(${(side * 5 * q).toFixed(1)}deg)`, filter: `brightness(${(1 + (t > A ? .8 * Math.exp(-(t - A) / 90) : 0)).toFixed(2)})` }; }, 40);
    if (p.el !== me.el) ride(w, p.el, B, END, (t) => { const u = t - B, z = Math.exp(-u / 190) * Math.cos(u / 40), h = 1 - both(part(t, OUT, OUT + 260)); return { transform: `translate(${(dx / D * 13 * Math.exp(-u / 110)).toFixed(1)}px, ${(dy / D * 13 * Math.exp(-u / 110) + 4 * h).toFixed(1)}px) rotate(${(side * (4 * h + 5 * z)).toFixed(2)}deg)`, filter: `brightness(${(1 - .24 * h + .9 * Math.exp(-u / 60)).toFixed(2)})` }; }, 44);
  }, step(t) {
    const spin = t / 62; let x, y, a;
    if (t < A) { const q = part(t, 40, A); x = mix(from.x, T.x, q); y = mix(from.y, T.y, q) - Math.sin(q * Math.PI) * 30 * k; a = spin; } else if (t < B) { const q = part(t, A, B); x = mix(T.x, p.x, q); y = mix(T.y, p.t + 6, q) - Math.sin(q * Math.PI) * Math.min(46 * k, 30 + D * .12); a = spin * 1.15; } else if (t < OUT) { const u = t - B; x = p.x + dx / D * 13 * Math.exp(-u / 110); y = p.t + 6 + 4; a = side * (.5 + Math.exp(-u / 120) * Math.sin(u / 17) * .22); } else { const u = (t - OUT) / 1000; x = p.x - side * 70 * k * u; y = p.t + 10 - 150 * u + 2100 * u * u; a = side * .5 - side * u * 9; }
    if (y > v.t + v.h + s * 3) return;
    if (t > 60 && t < B) blade(g, (u) => { const b = a - 1.5 + u * 1.2; return [x + Math.cos(b) * s * 1.3, y + Math.sin(b) * s * 1.3]; }, 0, .99, 7 * k, 'rgba(226, 236, 250, .5)');
    g.save(); g.translate(x, y); g.rotate(t >= B ? a + Math.PI : a); if (t >= B && t < OUT) { g.beginPath(); g.rect(-s * 3, -s * .74, s * 6, s * 6); g.clip(); } axe(g, s); g.restore();
    if (!clang && t >= A) { clang = true; shove(S, me, { push: 5, far: 100, list: rest(w, p) }); for (let i = 0; i < 34; i++) { const b = ang + rnd(-.9, .9), z = rnd(80, 480); F.dot('s', T.x, T.y, Math.cos(b) * z, Math.sin(b) * z - 70, { ramp: RAMP.steel, r: rnd(.6, 1.8), life: rnd(.2, .55), fall: 520 }); } }
    if (!stuck && t >= B) { stuck = true; shove(S, p, { push: 8, far: 110, list: rest(w, p) }); for (let i = 0; i < 16; i++) chip(w, p.x, p.t + 6, rnd(-190, 190), rnd(-160, 60), ['#d9ccb4', '#7a6c58', ''], 1.2); }
  } };
});

// ── ПОВЕЛИТЕЛЬ ЗВЕРЕЙ ──

/** Куда бежать: зверь появляется из-за ближнего по ходу края. @param {World} w */
const lane = (w) => { const { me, view: v } = w, f = me.x > v.x ? -1 : 1; return { f, x0: f > 0 ? v.l - 90 * w.k : v.l + v.w + 90 * w.k }; };
/** @type {Way} */
export const callCompanion = timed((w) => {
  const { S, F, hi: g, me, k } = w, { f, x0 } = lane(w), s = 34 * k, RUN = 560, STOP = 760, NOSE = [860, 1040], HOP = 1220, END = 1520, X = me.x - f * me.w * .2, y0 = me.t + 1, hit = new Set(); let on = false;
  const path = w.list.filter((p) => p.el !== me.el && Math.abs(p.t - me.t) < 12 && (p.x - me.x) * f < 0);
  return { ms: END - 40, begin() {
    ride(w, me.el, RUN - 60, END, (t) => { const w0 = both(part(t, RUN - 60, RUN + 60)) * (1 - both(part(t, HOP, HOP + 120))), n = NOSE.reduce((a, b) => a + hump(t, b - 80, b + 110), 0), l = hump(t, HOP + 60, HOP + 260); return { transform: `translate(${(f * 3 * hump(t, RUN, STOP) + f * 3 * n).toFixed(1)}px, ${(4.5 * w0 + 3 * l).toFixed(1)}px) rotate(${(f * (-2.2 * w0 + 4.4 * n)).toFixed(2)}deg)`, filter: `brightness(${(1 + .16 * n).toFixed(2)})` }; }, 60);
  }, step(t) {
    const q = part(t, 0, RUN), br = out(part(t, RUN, STOP), 2), x = t < RUN ? mix(x0, X - f * 34 * k, q) : mix(X - f * 34 * k, X, br), gait = t < RUN ? 1 : 1 - br, run = t / 52 * (t < RUN ? 1 : .6), nose = NOSE.reduce((a, b) => a + hump(t, b - 110, b + 130), 0);
    const hop = part(t, HOP, HOP + 300), draw = () => wolf(g, x + f * hop * 20 * k, y0 - Math.sin(Math.min(1, hop * 1.25) * Math.PI) * 34 * k + inn(hop, 2) * (me.h + s * 1.9), s, { f, run, gait, head: t > STOP ? .5 - 1.5 * Math.min(1, nose) : 0, wag: t > STOP - 40 ? Math.sin(t / 42) * .8 : 0, jaw: t < STOP ? .4 + .3 * Math.sin(run) : .25 * (1 - Math.min(1, nose)) });
    if (hop < .42) draw(); else if (hop < 1) behind(w, g, me, () => { g.beginPath(); g.rect(0, 0, w.S.w, me.t + me.h * .5); g.clip(); draw(); });
    if (t < RUN) for (const p of path) if (!hit.has(p.el) && (x - p.x) * f > 0) { hit.add(p.el); tug(S, p.el, f * 2, 6, 240, f * 3); for (let i = 4; i--;) F.puff('dust', x, y0, -f * rnd(30, 110), rnd(-30, 0), 4 * k, rnd(9, 15) * k, .35, { a: .6 }); }
    if (t > RUN && t < STOP) { if (!on) { on = true; shove(S, me, { push: 6, far: 100, list: rest(w) }); } for (let i = times(1); i--;) F.puff('dust', x + f * s * .5, y0 - 2, f * rnd(60, 190), rnd(-50, -5), 4 * k, rnd(10, 18) * k, rnd(.25, .45), { a: .65 }); }
  } };
});

/** @type {Way} */
export const callPrimal = (w) => { const c = String(w.opts?.creature || ''); return (/sea/.test(c) ? primalSea : /sky/.test(c) ? primalSky : primalLand)(w); };
/** @type {Way} */
const primalLand = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, s = 40 * k, IN = 660, ROAR = 780, CALM = 1080, END = 1460, y0 = me.t - s * .62 > v.t - 30 ? me.t - s * .56 : me.y + 4, moss = Array.from({ length: 26 }, () => ({ a: rnd(0, TAU), d: rnd(60, 150) * k, at: rnd(0, 380), r: rnd(2.4, 5) * k }));
  let on = false;
  return { ms: END - 40, begin() {
    ride(w, me.el, 60, END, (t) => { const h = both(part(t, 60, IN)) * (1 - both(part(t, CALM + 60, END - 60))), r = hump(t, ROAR - 40, CALM), j = Math.sin(t / 11) * 2.4 * r; return { transform: `translate(${j.toFixed(1)}px, ${(5 * h).toFixed(1)}px) scale(${(1 + .02 * h).toFixed(3)}, ${(1 - .08 * h).toFixed(3)})` }; }, 60);
  }, step(t) {
    const q = out(part(t, 40, IN), 1.2) * (1 - inn(part(t, CALM + 40, END - 40), 1.6)), jaw = both(part(t, ROAR - 90, ROAR)) * (1 - both(part(t, CALM - 90, CALM + 40))), jr = jaw * Math.sin(t / 10) * 2;
    for (const m of moss) { const z = part(t, m.at, m.at + 260); if (z <= 0 || z >= 1) continue; const e = inn(z, 1.6), x = me.x + Math.cos(m.a) * m.d * (1 - e), y = y0 + Math.sin(m.a) * m.d * (1 - e); g.beginPath(); g.ellipse(x, y, m.r, m.r * .62, m.a + t / 90, 0, TAU); ink(g, '#7fa348', 1); }
    if (q > 0) bear(g, me.x + jr, y0 - 6 * k * jaw, s * (1 + .12 * jaw), q, jaw);
    if (!on && t >= ROAR) { on = true; for (const p of w.list) { if (p.el === me.el) continue; const dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy) || 1, m = 13 * Math.exp(-d / (190 * k)); if (m < .8) continue; ride(w, p.el, ROAR + d * .3, CALM + 160 + d * .3, (u) => { const z = u - ROAR - d * .3, e = hump(z, 0, 380); return { transform: `translate(${(dx / d * m * e + Math.sin(z / 9) * m * .16 * e).toFixed(1)}px, ${(dy / d * m * e).toFixed(1)}px)` }; }, 26); } }
    if (jaw > .5) for (let i = times(1.3); i--;) { const a = rnd(0, TAU); F.puff('snd', me.x + Math.cos(a) * 14 * k, y0 + s * .5, Math.cos(a) * rnd(150, 330), Math.sin(a) * rnd(60, 200), 7 * k, rnd(18, 30) * k, rnd(.25, .4), { a: .5 }); }
  } };
});
/** @type {Way} */
const primalSea = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, OUT = 330, IN = 1010, END = 1460, s = 38 * k, f = me.x > v.x ? -1 : 1, W = Math.min(me.w * .32, 60 * k), H = Math.min(150 * k, me.y - v.t + 30 * k), up = H > 74 * k ? 1 : -1, HH = Math.max(H, 90 * k), wet = ['#d6f3ff', '#3f9fb8', '#ffffff'];
  let a = false, b = false;
  const level = (/** @type {number} */ t) => both(part(t, 0, 200)) * (1 - both(part(t, IN + 150, END - 60)));
  const splash = (/** @type {number} */ x, /** @type {number} */ n) => { for (let i = 0; i < n; i++) F.shard(x + rnd(-14, 14) * k, me.y, rnd(-190, 190), -up * rnd(60, 360), rnd(2, 5) * k, wet, { vz: rnd(40, 200), life: rnd(.4, .8) }); for (let i = 0; i < 9; i++) F.puff('water', x, me.y, rnd(-110, 110), -up * rnd(20, 170), 7 * k, rnd(16, 26) * k, rnd(.3, .5), { a: .75 }); shove(S, me, { push: 7, far: 100, list: rest(w) }); };
  return { ms: END - 40, begin() { ride(w, me.el, 0, END, (t) => { const j = [OUT, IN].reduce((z, T) => z + (t > T ? Math.exp(-(t - T) / 130) * Math.sin((t - T) / 30) : 0), 0); return { transform: `translateY(${(up * j * 6 + 2 * level(t)).toFixed(1)}px) rotate(${(f * j * 3).toFixed(2)}deg)` }; }, 60); }, step(t) {
    const q = level(t); if (q > 0) inside(g, me, () => { for (const [d, c] of /** @type {[number, string][]} */ ([[0, 'rgba(20, 74, 96, .9)'], [7, 'rgba(47, 127, 151, .85)'], [15, 'rgba(110, 200, 208, .55)']])) { g.beginPath(); g.moveTo(me.l, me.t + me.h); for (let i = 0; i <= 16; i++) { const X = me.l + me.w * i / 16; g.lineTo(X, me.t + me.h - me.h * .74 * q + d + Math.sin(i * .9 + t / 90 + d) * 3.4); } g.lineTo(me.l + me.w, me.t + me.h); g.closePath(); g.fillStyle = c; g.fill(); } });
    const z = (t - OUT) / (IN - OUT); if (z > -.1 && z < 1.12) { const x = me.x + f * W * (z * 2 - 1), y = me.y - up * HH * (1 - (z * 2 - 1) ** 2) * .86, slope = Math.atan2(up * 4 * HH * .86 * (z * 2 - 1) / 2, f * W * 2); g.save(); g.beginPath(); g.rect(0, up > 0 ? -80 : me.y, S.w, up > 0 ? me.y + 80 : S.h); g.clip(); dolphin(g, x, y, s, slope, .28 * (up > 0 ? -1 : 1) * f, f); g.restore(); if (z > .05 && z < .95 && often(1.1)) F.shard(x + rnd(-20, 20), y + 10, rnd(-20, 20), 20, rnd(1.6, 3.2) * k, wet, { vz: 0, fall: 500, life: rnd(.3, .5) }); }
    if (!a && t >= OUT - 10) { a = true; splash(me.x - f * W, 22); } if (!b && t >= IN) { b = true; splash(me.x + f * W, 34); }
  } };
});
/** @type {Way} */
const primalSky = (w) => {
  const { S, F, hi, me, view: v, k } = w, GRAB = 430, LIFT = 560, HIT = 1290, s = 50 * k, top = v.t - 160 * k, room = clamp((me.t - v.t) / 80, .35, 1);
  const h = (/** @type {number} */ t) => both(part(t, GRAB + 40, LIFT + 260)) * (1 - inn(part(t, 1060, HIT), 1.8)), wing = (/** @type {number} */ t) => (t < GRAB ? mix(-.4, 1, part(t, GRAB - 160, GRAB)) : Math.sin((t - GRAB) / 62) * .9);
  let grip = false;
  const play = carry(w, HIT, { pose: (t) => { const q = h(t); return { x: Math.sin(t / 150) * 6 * q, y: (-34 * room * k + Math.sin((t - GRAB) / 62) * 5) * q + 5 * hump(t, GRAB - 30, GRAB + 90), up: q, r: Math.sin(t / 150) * 3 * q }; }, step(t, p) {
    const q = inn(part(t, 60, GRAB), 1.6), off = inn(part(t, HIT - 40, HIT + 260), 1.8), z = 1 + .34 * p.up, y = t < GRAB ? mix(top, me.t - s * .42, q) : me.y + p.y - me.h * .5 * z - s * .42 - off * (me.t - v.t + 220 * k), x = me.x + (t < GRAB ? (1 - q) * 120 * k : p.x) + off * 110 * k;
    if (y > v.t - 150 * k) eagle(hi, x, y, s, wing(t), t > GRAB - 150 ? 1 : 0, t < GRAB ? (1 - q) * .5 : off * .3);
    if (!grip && t >= GRAB) { grip = true; shove(S, me, { push: 8, far: 120, list: rest(w) }); for (let i = 0; i < 9; i++) F.shard(me.x + rnd(-40, 40) * k, me.t, rnd(-120, 120), rnd(-120, 20), rnd(3, 6) * k, ['#a98253', '#5b3f27', '#efe4cc'], { vz: 0, fall: 80, drag: 2, life: rnd(.6, 1) }); }
    if (t > GRAB && often(.5)) F.puff('fog', x + rnd(-1, 1) * s, y + s * .6, rnd(-60, 60), rnd(90, 230), 7 * k, rnd(16, 26) * k, rnd(.25, .4), { a: .45 });
  } });
  return { ...play, ms: HIT + 260 };
};

/** @type {Way} */
export const revivePrimal = timed((w) => {
  const { S, F, hi: g, me, k } = w, f = me.x > w.view.x ? 1 : -1, s = 36 * k, SHOW = 260, HEAT = [340, 760], UP = [800, 980], SHAKE = 1010, GO = 1260, END = 1560, y0 = me.t + 1, x0 = me.x, GREY = ['#8a8b8f', '#b9babd', '#5d5e63'], LIVE = ['#a8703c', '#f0d3a0', '#5f3b20'];
  const hue = (/** @type {number} */ q) => GREY.map((c, i) => { const a = parseInt(c.slice(1), 16), b = parseInt(LIVE[i].slice(1), 16), m = (/** @type {number} */ sh) => Math.round(mix((a >> sh) & 255, (b >> sh) & 255, q)); return `rgb(${m(16)}, ${m(8)}, ${m(0)})`; });
  const buds = Array.from({ length: 9 }, (_, i) => ({ x: me.l + me.w * (i + .5) / 9 + rnd(-4, 4), h: rnd(9, 17) * k, at: HEAT[0] + 60 + i * 42, c: ['#fff1b8', '#ffc2d6', '#e6dcff'][i % 3], p: rnd(0, 6) }));
  return { ms: END - 40, begin() { ride(w, me.el, 0, END, (t) => { const q = both(part(t, 60, SHOW)) * (1 - both(part(t, GO, GO + 160))), b = hump(t, HEAT[0], HEAT[0] + 130) + hump(t, HEAT[0] + 190, HEAT[0] + 330); return { transform: `translateY(${(4 * q - 4 * b).toFixed(1)}px) scale(${(1 + .02 * b).toFixed(3)}, ${(1 - .05 * q + .06 * b).toFixed(3)})`, filter: `brightness(${(1 + .5 * b).toFixed(2)})` }; }, 60); }, step(t) {
    const show = part(t, 60, SHOW), heat = both(part(t, HEAT[0], HEAT[1])), lie = 1 - both(part(t, UP[0], UP[1])), sh = hump(t, SHAKE - 30, SHAKE + 220) * Math.sin(t / 15), go = part(t, GO, END - 60), hop = Math.sin(Math.min(1, go * 1.2) * Math.PI) * 30 * k;
    for (const b of buds) { const q = out(part(t, b.at, b.at + 240), 1.7) * (1 - inn(part(t, GO + 60, END - 40), 1.4)); if (q <= 0) continue; const x = b.x + Math.sin(t / 200 + b.p) * 2, y = y0 - b.h * q; coat(g, () => { g.beginPath(); g.moveTo(b.x, y0); g.quadraticCurveTo(b.x + 3, y0 - b.h * .5 * q, x, y); }, [[3.4, '#1a2412'], [1.7, '#7fb24a']]); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + b.p; g.beginPath(); g.ellipse(x + Math.cos(a) * 3.1 * k * q, y + Math.sin(a) * 3.1 * k * q, 2.7 * k * q, 2 * k * q, a, 0, TAU); g.fillStyle = b.c; g.fill(); } g.beginPath(); g.arc(x, y, 1.8 * k * q, 0, TAU); g.fillStyle = '#e8a53a'; g.fill(); }
    if (show > 0 && go < 1) {
      const draw = () => { const y = y0 - hop + inn(go, 2) * (me.h + s * 2), o = { f, lie, head: t < UP[0] ? 0 : mix(-.3, .7, part(t, UP[0], UP[1])) - 1.1 * Math.abs(sh), wag: t > UP[1] ? Math.sin(t / 40) * .8 : 0, gait: go > 0 ? .8 : 0, run: t / 60 }; g.globalAlpha = show;
        wolf(g, x0 + sh * 4 + f * go * 16 * k, y, s, { ...o, c: hue(0) }); if (heat > 0) { g.save(); g.beginPath(); g.rect(0, y - s * 1.8 * heat, S.w, s * 4); g.clip(); wolf(g, x0 + sh * 4 + f * go * 16 * k, y, s, { ...o, c: hue(1) }); g.restore(); } g.globalAlpha = 1; };
      if (go < .4) draw(); else behind(w, g, me, () => { g.beginPath(); g.rect(0, 0, S.w, me.t + me.h * .5); g.clip(); draw(); });
    }
    if (t < SHOW + 60) for (let i = times(1); i--;) F.puff('dust', x0 + rnd(-1, 1) * s * 1.2, y0 - rnd(0, .4) * s, rnd(-20, 20), rnd(-50, -10), 4 * k, rnd(9, 16) * k, .35, { a: .5 });
    if (heat > 0 && heat < 1) for (let i = times(1.4); i--;) F.dot('s', x0 + rnd(-1.1, 1.1) * s, y0 - s * 1.3 * heat * lie * .6, rnd(-20, 20), rnd(-130, -50), { ramp: GREEN, r: rnd(.7, 1.6), life: rnd(.3, .55), fall: -40 });
    if (Math.abs(sh) > .5 && often(.9)) F.dot('s', x0 + rnd(-1, 1) * s, y0 - s * rnd(.4, 1), Math.sign(sh) * rnd(60, 220), rnd(-160, 0), { ramp: RAMP.paper, r: rnd(.6, 1.5), life: rnd(.2, .45), fall: 420 });
  } };
});

// ── СУМРАЧНЫЙ ОХОТНИК ──

/** @type {Way} */
export const dreadAmbusher = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, p = foe(w, 160), NIGHT = 300, OPEN = 400, GO = 620, HIT = 720, BACK = 960, DAY = 1040, END = 1440, dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, side = Math.sign(dx || 1), X = p.x - dx / D * me.w * .3, Y = p.y - dy / D * me.h * .4;
  const stars = Array.from({ length: Math.round(34 * Math.min(4, w.f)) }, () => ({ x: v.l + rnd(0, v.w), y: v.t + rnd(0, v.h), r: rnd(.5, 1.5), p: rnd(0, 6) }));
  const at = (/** @type {number} */ t) => inn(part(t, GO, HIT), 1.7) * (1 - both(part(t, BACK - 130, BACK)));
  let hit = false;
  return { ms: END - 60, begin() {
    ride(w, me.el, GO - 160, BACK + 200, (t) => { const q = at(t), c = hump(t, GO - 160, GO + 20), l = hump(t, BACK, BACK + 200); return { transform: `translate(${((X - me.x) * q - dx / D * 9 * c).toFixed(1)}px, ${((Y - me.y) * q - dy / D * 9 * c + 3 * l).toFixed(1)}px) rotate(${(side * 5 * hump(t, GO, BACK)).toFixed(1)}deg) scale(${(1 - .05 * c).toFixed(3)}, ${(1 - .1 * c - .05 * l).toFixed(3)})` }; }, 44);
    if (p.el !== me.el) ride(w, p.el, HIT, END - 60, (t) => { const u = t - HIT, z = Math.exp(-u / 160) * Math.cos(u / 34); return { transform: `translate(${(dx / D * 12 * z).toFixed(1)}px, ${(dy / D * 12 * z).toFixed(1)}px) rotate(${(side * 6 * z).toFixed(2)}deg)` }; }, 36);
  }, step(t) {
    // ночь падает занавесом сверху и так же уходит: край рваный
    const q = out(part(t, 0, NIGHT), 1.7) * (1 - inn(part(t, DAY, END - 60), 1.6)), e = v.t - 40 + (v.h + 80) * q; if (q > 0) { lo.save(); lo.beginPath(); lo.rect(v.l, v.t - 60, v.w, v.h + 60); lo.clip(); lo.beginPath(); lo.moveTo(v.l, v.t - 60); for (let i = 0; i <= 26; i++) lo.lineTo(v.l + v.w * i / 26, e + (i % 2 ? 20 : -14) * k + Math.sin(i * 1.7 + t / 90) * 9); lo.lineTo(v.l + v.w, v.t - 60); lo.closePath(); const l = lo.createLinearGradient(0, v.t, 0, e); l.addColorStop(0, 'rgba(10, 8, 26, .9)'); l.addColorStop(.75, 'rgba(18, 14, 44, .86)'); l.addColorStop(1, 'rgba(66, 48, 118, .7)'); lo.fillStyle = l; lo.fill();
      for (const s of stars) if (s.y < e - 16) { lo.globalAlpha = .4 + .5 * Math.abs(Math.sin(t / 260 + s.p)); lo.fillStyle = '#e8e4ff'; lo.beginPath(); lo.arc(s.x, s.y, s.r * k, 0, TAU); lo.fill(); } lo.restore(); }
    const z = at(t), x = mix(me.x, X, z), y = mix(me.y, Y, z), o = both(part(t, NIGHT - 40, OPEN)) * (1 - part(t, DAY + 60, DAY + 200)), wink = 1 - hump(t, OPEN + 70, OPEN + 170), r = 8.5 * k;
    if (o > 0) { if (z > .05 && z < .98 && t < HIT + 20) for (const s of [-1, 1]) blade(g, (u) => [mix(me.x, x, u) + s * 14 * k, mix(me.y, y, u)], .15, .98, 5 * k, 'rgba(255, 214, 90, .55)');
      for (const s of [-1, 1]) { const X1 = x + s * 14 * k, h = r * .74 * o * wink; g.beginPath(); g.moveTo(X1 - s * r * 1.1, y + r * .34); g.quadraticCurveTo(X1 - s * r * .1, y - h * 1.5, X1 + s * r * 1.15, y - r * .46); g.quadraticCurveTo(X1 + s * r * .4, y + h * 1.3, X1 - s * r * 1.1, y + r * .34); g.closePath(); ink(g, '#ffd75e', 2, '#0b0818'); if (h > 2) { g.beginPath(); g.ellipse(X1 + dx / D * 2, y + dy / D * 1.6 - r * .05, r * .17, h * .72, 0, 0, TAU); g.fillStyle = '#120c1d'; g.fill(); } } }
    // три когтя
    for (let i = 0; i < 3; i++) { const c = out(part(t, HIT + i * 26, HIT + 90 + i * 26), 1.8), f = part(t, HIT + 170 + i * 20, HIT + 330 + i * 20); if (c <= 0 || f >= 1) continue; const off = (i - 1) * 15 * k, L = Math.min(p.w * .52, 74 * k), S1 = (/** @type {number} */ u) => /** @type {P} */ ([p.x + side * (mix(-L, L, u)) + off * .5, p.y + mix(-p.h * .62, p.h * .62, u) + Math.sin(u * Math.PI) * -9 * k + off]); for (const [lw, col] of /** @type {[number, string][]} */ ([[15 * k, '#b48cff'], [10.5 * k, '#120b22']])) blade(g, S1, f * .98, Math.max(f, c * .99), lw, col); }
    if (!hit && t >= HIT) { hit = true; shove(S, p, { push: 9, far: 120, list: rest(w, p) }); for (let i = 0; i < 24; i++) F.dot('s', p.x + rnd(-20, 20), p.y + rnd(-10, 10), side * rnd(40, 330), rnd(-190, 150), { ramp: [[.4, '#eadcff'], [1, '#6a48b8']], r: rnd(.7, 1.8), life: rnd(.25, .5), fall: 160 }); }
  } };
});

/** @type {Way} */
export const stalkersFlurry = timed((w) => {
  const { S, F, me, k } = w, p = foe(w, 150), dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, nx = -dy / D, ny = dx / D, side = Math.sign(dx || 1), SET = 130, MISS = 330, SKID = 470, HIT = 640, HOME = 960, END = 1180;
  const [bx, by] = keep(w, p.x + dx / D * 74 * k + nx * 26, p.y + dy / D * 60 * k + ny * 26, 36), past = { x: bx - me.x, y: by - me.y }, at = (/** @type {number} */ t) => {
    if (t < SET) { const q = both(part(t, 0, SET)); return [-dx / D * 10 * q, -dy / D * 10 * q, 0]; }
    if (t < MISS) { const q = inn(part(t, SET, MISS), 1.4); return [mix(-dx / D * 10, dx + nx * 14, q), mix(-dy / D * 10, dy + ny * 14, q) - Math.sin(q * Math.PI) * 20, side * 10 * q]; }
    if (t < SKID) { const q = out(part(t, MISS, SKID), 2); return [mix(dx + nx * 14, past.x, q), mix(dy + ny * 14, past.y, q), side * mix(10, -14, q)]; }
    if (t < HIT) { const q = inn(part(t, SKID + 30, HIT), 1.8); return [mix(past.x, dx * .96, q), mix(past.y, dy * .96, q), side * mix(-14, -5, q)]; }
    const q = both(part(t, HIT + 60, HOME)); return [dx * .96 * (1 - q), dy * .96 * (1 - q) - Math.sin(q * Math.PI) * 26 * k, side * -5 * (1 - q)];
  };
  /** @type {HTMLElement[]} */ let trail = []; let hit = false, skid = false, land = false;
  return { ms: END - 40, begin() {
    trail = ghosts(w, me, 3); trail.forEach((n) => { n.style.opacity = '0'; });
    ride(w, me.el, 0, HOME + 160, (t) => { const [x, y, r] = at(t), b = hump(t, HOME, HOME + 160), c = hump(t, HIT - 20, HIT + 110); return { transform: `translate(${x.toFixed(1)}px, ${(y + 4 * b).toFixed(1)}px) rotate(${r.toFixed(1)}deg) scale(${(1 + .05 * b - .1 * c * Math.abs(dx / D)).toFixed(3)}, ${(1 - .08 * b - .1 * c * Math.abs(dy / D)).toFixed(3)})` }; }, 80);
    if (p.el !== me.el) ride(w, p.el, MISS - 110, END, (t) => { const a = both(part(t, MISS - 110, MISS)) * (1 - both(part(t, SKID, HIT - 60))), u = t - HIT, z = u > 0 ? Math.exp(-u / 170) * Math.cos(u / 38) : 0; return { transform: `translate(${(-nx * 26 * k * a - dx / D * 17 * z).toFixed(1)}px, ${(-ny * 26 * k * a - dy / D * 17 * z).toFixed(1)}px) rotate(${(-side * 7 * a - side * 8 * z).toFixed(2)}deg)`, filter: `brightness(${(1 + (u > 0 ? 1.2 * Math.exp(-u / 80) : 0)).toFixed(2)})` }; }, 60);
  }, step(t) {
    trail.forEach((n, i) => { const [x, y, r] = at(Math.max(0, t - 34 * (i + 1))), [x1, y1] = at(t), far = Math.hypot(x - x1, y - y1); n.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(1)}deg)`; n.style.opacity = `${(clamp(far / 26) * (.86 - i * .2)).toFixed(2)}`; n.style.filter = 'brightness(.6) saturate(2.6) hue-rotate(20deg)'; n.style.boxShadow = '0 0 0 1.5px #8f6fd6'; });
    if (t > MISS && t < SKID + 30) { const [x, y] = at(t); if (!skid) { skid = true; shove(S, p, { push: 4, far: 80, list: rest(w, p) }); } for (let i = times(1.2); i--;) F.puff('dust', me.x + x + dx / D * me.w * .3, me.y + y + me.h * .4, dx / D * rnd(60, 190) + rnd(-40, 40), dy / D * rnd(60, 190) - 20, 5 * k, rnd(12, 20) * k, rnd(.25, .45), { a: .7 }); }
    if (!hit && t >= HIT) { hit = true; shove(S, p, { push: 11, far: 130, list: rest(w, p) }); const X = p.x + dx / D * p.w * .3, Y = p.y + dy / D * p.h * .4; for (let i = 0; i < 34; i++) { const a = Math.atan2(-dy, -dx) + rnd(-1.3, 1.3), s = rnd(70, 460); F.dot('s', X, Y, Math.cos(a) * s, Math.sin(a) * s, { ramp: i % 3 ? RAMP.steel : [[.4, '#eadcff'], [1, '#6a48b8']], r: rnd(.7, 2), life: rnd(.25, .55), fall: 300 }); } for (let i = 0; i < 7; i++) chip(w, X, Y, -dx / D * rnd(40, 240) + rnd(-90, 90), -dy / D * rnd(40, 240) + rnd(-90, 90), ['#c9bfe0', '#5b4a86', '']); }
    if (!land && t >= HOME) { land = true; shove(S, me, { push: 5, far: 90, list: rest(w) }); }
  } };
});

/** @type {Way} */
export const shadowyDodge = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, SLIDE = 90, HIT = 350, PULL = 560, OUT = 760, HOME = 1080, END = 1240, L = Math.max(me.x - v.l, 120) + 200 * k, a = Math.atan2(me.y - (v.t - 40), L) * .5, C = Math.cos(a), D = Math.sin(a), down = me.t + me.h * 2.2 < v.t + v.h ? 1 : -1;
  /** @type {HTMLElement | undefined} */ let n; let torn = false, home = false;
  return { ms: END - 40, begin() {
    n = ghosts(w, me)[0]; if (n) { n.style.filter = 'brightness(.12) saturate(2.4)'; n.style.opacity = '.96'; }
    ride(w, me.el, SLIDE, HOME, (t) => { const q = out(part(t, SLIDE, HIT - 60), 2.4) * (1 - both(part(t, OUT, HOME))); return { transform: `translate(${(22 * k * q).toFixed(1)}px, ${(down * (me.h * .92) * q).toFixed(1)}px) rotate(${(down * 5 * hump(t, SLIDE, HIT) - down * 4 * hump(t, OUT, HOME)).toFixed(1)}deg)`, filter: `brightness(${(1 - .35 * q).toFixed(2)})` }; }, 46);
  }, step(t) {
    // копьё: удар, миг в тени, рывок обратно за край
    const q = t < HIT ? inn(part(t, HIT - 230, HIT), 2) : 1 - inn(part(t, PULL, OUT), 1.8), jar = t > HIT ? Math.exp(-(t - HIT) / 60) * Math.sin((t - HIT) / 9) * 3 : 0, d = mix(-L, 30 * k, q);
    if (q > 0) { g.save(); g.translate(me.x + C * d - D * jar, me.y + D * d + C * jar); g.rotate(a); spear(g, L + 120 * k, 7 * k); g.restore(); }
    if (n) { const s = t - HIT; if (s < 0) n.style.transform = `translate(${(Math.sin(t / 40) * 1.2).toFixed(1)}px, 0)`; else { n.style.transform = `translate(${(C * 9 * Math.exp(-s / 90)).toFixed(1)}px, 0) scale(${(1 + .06 * part(s, 0, 260)).toFixed(3)})`; n.style.opacity = `${(.96 * (1 - part(s, 30, 260))).toFixed(2)}`; } }
    if (!torn && t >= HIT) { torn = true; shove(S, me, { push: 5, far: 90, list: rest(w) }); }
    // тень рвётся лентами и утекает к хозяйке
    const s = t - HIT; if (s > 0 && s < 520) for (let i = 0; i < 11; i++) { const b = i / 11 * TAU + .3, r = out(part(s, 0, 260), 2), X = me.x + Math.cos(b) * me.w * (.2 + .42 * r), Y = me.y + Math.sin(b) * me.h * (.2 + .8 * r), fade = 1 - part(s, 240, 520), tx = me.x + 22 * k, ty = me.y + down * me.h * .92, z = inn(part(s, 230, 520), 1.8); limb(g, line(8, (u) => { const x = mix(X, me.x + Math.cos(b) * me.w * .1, u), y = mix(Y, me.y + Math.sin(b) * me.h * .1, u); return [mix(x, tx, z) + Math.sin(u * 6 + s / 40 + i) * 7 * k * r, mix(y, ty, z) + Math.cos(u * 5 + s / 46 + i) * 5 * k]; }), 13 * k * fade, ['#1c1233', '#8f6fd6', '#0b0716']); }
    if (s > 0 && s < 200) for (let i = times(1.6); i--;) F.puff('necro', me.x + rnd(-.4, .4) * me.w, me.y + rnd(-.4, .4) * me.h, rnd(-70, 70), rnd(-60, 60), 6 * k, rnd(14, 24) * k, rnd(.3, .5), { a: .8 });
    if (!home && t >= HOME) { home = true; press(S, me.el, .4); shove(S, me, { push: 3, far: 80, list: rest(w) }); }
  } };
});

// ── СТРАННИК ГОРИЗОНТА ──

/** @type {Way} */
export const detectPortal = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, UP = 240, FIND = 760, OPEN = 800, WIDE = 1000, SHUT = 1300, BACK = 1340, END = 1620, r = 23 * k, top = me.t - r * 1.5 > v.t + 4, cy = top ? me.t - r * 1.28 : me.t + me.h + r * 3.1;
  // портал там, где до края поля дальше всего
  const spots = [[.16, .2], [.84, .2], [.16, .8], [.84, .8], [.5, .14], [.5, .86]].map(([x, y]) => keep(w, v.l + v.w * x, v.t + v.h * y, 66 * k)), [X, Y] = spots.sort((a, b) => Math.hypot(b[0] - me.x, b[1] - me.y) - Math.hypot(a[0] - me.x, a[1] - me.y)).find(([x, y]) => Math.hypot(x - me.x, y - me.y) < 520 * k) || spots[0], aim = Math.atan2(Y - cy, X - me.x), H = 74 * k, W = 34 * k;
  const st = Array.from({ length: 26 }, () => [rnd(-1, 1), rnd(-1, 1), rnd(.6, 1.7)]); let on = false, shut = false;
  const door = (/** @type {number} */ z, more = 0) => { lo.beginPath(); lo.moveTo(X, Y - H - more); lo.bezierCurveTo(X + W * z * 1.3 + more, Y - H * .4, X + W * z * 1.1 + more, Y + H * .5, X, Y + H + more); lo.bezierCurveTo(X - W * z * 1.1 - more, Y + H * .4, X - W * z * 1.3 - more, Y - H * .5, X, Y - H - more); lo.closePath(); };
  return { ms: END - 40, begin() {
    ride(w, me.el, 0, END, (t) => { const q = both(part(t, 0, UP)) * (1 - both(part(t, BACK, END - 80))), s = hump(t, FIND - 20, FIND + 120); return { transform: `translateY(${((top ? 1 : -1) * 4 * q).toFixed(1)}px) scale(${(1 - .02 * s).toFixed(3)}, ${(1 - .05 * q - .05 * s).toFixed(3)})` }; }, 40);
    for (const p of w.list) { if (p.el === me.el) continue; const dx = X - p.x, dy = Y - p.y, d = Math.hypot(dx, dy) || 1, m = 11 * Math.exp(-d / (110 * k)); if (m > .8) ride(w, p.el, OPEN, SHUT + 220, (t) => { const q = both(part(t, OPEN, WIDE)) * (1 - out(part(t, SHUT, SHUT + 200), 2)); return { transform: `translate(${(dx / d * m * q + Math.sin(t / 30 + d) * q).toFixed(1)}px, ${(dy / d * m * q).toFixed(1)}px)` }; }, 30); }
  }, step(t) {
    const q = out(part(t, 0, UP), 1.7) * (1 - inn(part(t, BACK, END - 60), 1.7)), y = mix(me.y, cy, q), lid = both(part(t, UP - 40, UP + 110)) * (1 - both(part(t, BACK - 110, BACK))), hunt = (FIND - t) / FIND, needle = t < FIND ? aim + Math.sin(t / 62) * 3.6 * Math.max(0, hunt) ** .8 + Math.max(0, hunt) ** 2 * 11 : aim + Math.sin(t / 26) * .16 * Math.exp(-(t - FIND) / 90);
    const z = out(part(t, OPEN, WIDE), 1.8) * (1 - inn(part(t, SHUT - 120, SHUT), 2)), slit = part(t, OPEN - 70, OPEN) * (1 - part(t, SHUT, SHUT + 60));
    if (slit > 0) { // за щелью чужое небо
      F.light(lo, X, Y, H * 1.9, .6 * slit, '140, 226, 255'); door(Math.max(.05, z), 3.4); lo.fillStyle = '#17141f'; lo.fill(); door(Math.max(.05, z), 1.6); lo.fillStyle = '#c9fbff'; lo.fill(); lo.save(); door(z); lo.clip(); const l = lo.createLinearGradient(0, Y - H, 0, Y + H); l.addColorStop(0, '#1a1648'); l.addColorStop(.45, '#7a3f9c'); l.addColorStop(.72, '#f08a6a'); l.addColorStop(1, '#ffdc8a'); lo.fillStyle = l; lo.fillRect(X - W * 2, Y - H, W * 4, H * 2);
      for (const [x, b, s] of st) { lo.globalAlpha = .5 + .5 * Math.sin(t / 90 + x * 9); lo.fillStyle = '#fff'; lo.beginPath(); lo.arc(X + x * W * 1.4, Y - H * .4 + b * H * .5, s, 0, TAU); lo.fill(); } lo.globalAlpha = 1; for (const [x, b, s, c] of /** @type {[number, number, number, string][]} */ ([[.32, -.42, .24, '#fff3d0'], [-.4, -.16, .13, '#9fe8ff']])) { lo.beginPath(); lo.arc(X + x * W, Y + b * H, s * W * 1.3, 0, TAU); lo.fillStyle = c; lo.fill(); }
      lo.fillStyle = '#3a1c4e'; lo.beginPath(); lo.moveTo(X - W * 1.6, Y + H); lo.lineTo(X - W * 1.1, Y + H * .3); lo.lineTo(X - W * .5, Y + H * .52); lo.lineTo(X + W * .1, Y + H * .14); lo.lineTo(X + W * .7, Y + H * .5); lo.lineTo(X + W * 1.6, Y + H * .26); lo.lineTo(X + W * 1.6, Y + H); lo.closePath(); lo.fill(); lo.restore();
      if (z > .3) for (let i = times(.9); i--;) { const e = rnd(-1, 1); F.dot('s', X + W * z * .8 * Math.sign(rnd(-1, 1)), Y + e * H * .8, rnd(-60, 60), rnd(-60, 60), { ramp: RAMP.mana, r: rnd(.6, 1.4), life: rnd(.3, .5), fall: 0 }); } }
    if (q > 0) { const d = () => compass(g, me.x, y, r, lid, needle); if (q < .98) behind(w, g, me, d); else d(); }
    if (!on && t >= FIND) { on = true; for (let i = 0; i < 12; i++) F.dot('s', me.x + Math.cos(aim) * r, cy + Math.sin(aim) * r, Math.cos(aim) * rnd(80, 360) + rnd(-30, 30), Math.sin(aim) * rnd(80, 360) + rnd(-30, 30), { ramp: RAMP.mana, r: rnd(.7, 1.6), life: rnd(.25, .5), fall: 0 }); }
    if (!shut && t >= SHUT) { shut = true; shove(S, { x: X, y: Y }, { push: 6, far: 120, list: rest(w) }); for (let i = 0; i < 24; i++) F.dot('s', X, Y + rnd(-1, 1) * H, rnd(-240, 240), rnd(-60, 60), { ramp: RAMP.mana, r: rnd(.6, 1.6), life: rnd(.25, .5), fall: 0 }); }
  } };
});

/** @type {Way} */
export const planarWarrior = timed((w) => {
  const { S, F, hi: g, me, k } = w, p = foe(w, 170), dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx), GLASS = 230, FIRE = 300, HIT = 390, SPIN = 900, SNAP = 1040, END = 1330, mx = me.x + dx * .5, my = me.y + dy * .5, s = 19 * k, COL = ['255, 92, 120', '110, 255, 170', '96, 170, 255'], HUE = [300, 90, 190];
  /** @type {HTMLElement[]} */ let twins = []; let hit = false, snap = false;
  return { ms: END - 40, begin() {
    twins = p.el === me.el ? [] : ghosts(w, p, 3); twins.forEach((n, i) => { n.style.opacity = '0'; n.style.mixBlendMode = 'screen'; n.style.filter = `sepia(1) saturate(4) hue-rotate(${HUE[i]}deg) brightness(1.25)`; });
    ride(w, me.el, 0, HIT + 200, (t) => { const q = both(part(t, 60, FIRE)) * (1 - out(part(t, FIRE, HIT + 200))); return { transform: `translate(${(-Math.cos(a) * 6 * q).toFixed(1)}px, ${(-Math.sin(a) * 6 * q).toFixed(1)}px)`, filter: `brightness(${(1 + .6 * q).toFixed(2)})` }; });
    if (p.el !== me.el) ride(w, p.el, HIT, END, (t) => { const q = both(part(t, HIT, HIT + 130)) * (1 - both(part(t, SNAP - 40, SNAP))), z = t > SNAP ? Math.exp(-(t - SNAP) / 80) : 0; return { transform: `translate(${(Math.cos(a) * 8 * hump(t, HIT, HIT + 160)).toFixed(1)}px, ${(Math.sin(a) * 8 * hump(t, HIT, HIT + 160)).toFixed(1)}px) scale(${(1 - .07 * z * Math.cos((t - SNAP) / 30)).toFixed(3)})`, filter: `brightness(${(1 - .5 * q + 1.3 * z).toFixed(2)})` }; }, 44);
  }, step(t) {
    const gl = out(part(t, 20, GLASS), 1.8) * (1 - inn(part(t, SPIN - 120, SPIN + 60), 1.6)), rot = a + Math.PI / 2 + (1 - out(part(t, 20, GLASS), 1.6)) * 3 + part(t, SPIN - 120, SPIN + 60) * 2, beam = part(t, FIRE - 50, FIRE), dim = 1 - part(t, HIT + 230, HIT + 420), jit = Math.sin(t / 13) * .6;
    if (beam > 0 && dim > 0) { const X = mix(me.x, mx, beam), Y = mix(me.y, my, beam); coat(g, () => trace(g, [[me.x + Math.cos(a) * me.w * .2, me.y + Math.sin(a) * me.h * .4], [X, Y]]), [[(13 + jit) * k * dim, `rgba(200, 220, 255, ${.3 * dim})`], [(5.4 + jit) * k * dim, '#eaf2ff'], [2.4 * k * dim, '#ffffff']]);
      const q = part(t, FIRE, HIT); if (q > 0) COL.forEach((c, i) => { const e = (i - 1) * Math.min(p.w, 2.4 * p.h) * .3, tx = p.x - Math.sin(a) * e, ty = p.y + Math.cos(a) * e * .7; coat(g, () => trace(g, [[mx, my], [mix(mx, tx, q), mix(my, ty, q)]]), [[(11 + jit) * k * dim, `rgba(${c}, ${.32 * dim})`], [(4.6 + jit) * k * dim, `rgb(${c})`], [1.5 * k * dim, '#fff']]); }); }
    if (gl > 0) { g.save(); g.translate(mx, my); g.rotate(rot); g.scale(gl, gl); const T = (/** @type {number} */ z) => { g.beginPath(); for (let i = 0; i < 3; i++) { const b = i / 3 * TAU - Math.PI / 2; g.lineTo(Math.cos(b) * s * z, Math.sin(b) * s * z); } g.closePath(); }; T(1.15); ink(g, 'rgba(196, 226, 246, .82)', 2); T(.72); g.fillStyle = 'rgba(255, 255, 255, .55)'; g.fill(); g.beginPath(); g.moveTo(0, -s * 1.1); g.lineTo(0, 0); g.lineTo(s * .95, s * .55); g.moveTo(0, 0); g.lineTo(-s * .95, s * .55); g.strokeStyle = 'rgba(40, 60, 100, .8)'; g.lineWidth = 1.3; g.stroke(); g.restore(); }
    const R = out(part(t, HIT, HIT + 260), 2) * (1 - inn(part(t, SPIN, SNAP), 2.2)), on = part(t, HIT, HIT + 40) * (1 - part(t, SNAP, SNAP + 50));
    twins.forEach((n, i) => { const b = i / 3 * TAU + (t - HIT) / 330 + .5; n.style.transform = `translate(${(Math.cos(b) * 25 * k * R).toFixed(1)}px, ${(Math.sin(b) * 17 * k * R).toFixed(1)}px) rotate(${(Math.sin(b) * 5 * R).toFixed(1)}deg)`; n.style.opacity = `${(on * .95).toFixed(2)}`; });
    if (!hit && t >= HIT) { hit = true; shove(S, p, { push: 6, far: 100, list: rest(w, p) }); COL.forEach((c) => { for (let i = 0; i < 9; i++) { const b = a + rnd(-1.4, 1.4), z = rnd(60, 300); F.dot('s', p.x, p.y, Math.cos(b) * z, Math.sin(b) * z, { ramp: [[.35, '#ffffff'], [1, `rgb(${c})`]], r: rnd(.7, 1.7), life: rnd(.25, .5), fall: 0 }); } }); }
    if (!snap && t >= SNAP) { snap = true; shove(S, p, { push: 9, far: 120, list: rest(w, p) }); for (let i = 0; i < 27; i++) { const [x, y, nx, ny] = round(p, i / 27, 0), z = rnd(90, 260); F.dot('s', x, y, nx * z, ny * z, { ramp: [[.35, '#ffffff'], [1, `rgb(${COL[i % 3]})`]], r: rnd(.7, 1.6), life: rnd(.2, .45), fall: 0 }); } }
  } };
});

// ── УБИЙЦА ЧУДОВИЩ ──

/** @type {Way} */
export const huntersSense = timed((w) => {
  const { S, F, hi: g, me, k } = w, p = foe(w, 160), dx = p.x - me.x, dy = p.y - me.y, side = Math.sign(dx || 1), LAND = [420, 700, 990], FLY = 270, END = 1500, U = [-.3, 0, .27], to = U.map((u) => /** @type {P} */ ([p.x + u * p.w, p.t + 5])), up = 44 * k;
  const veins = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU + rnd(-.2, .2); return jag(to[2][0], p.y, to[2][0] + Math.cos(a) * p.w * rnd(.3, .55), p.y + Math.sin(a) * p.h * rnd(.4, .7), .32, 4); }), done = [false, false, false];
  const pos = (/** @type {number} */ i, /** @type {number} */ q) => /** @type {P} */ ([mix(me.x, to[i][0], q), mix(me.y, to[i][1], q) - Math.sin(q * Math.PI) * (up + Math.abs(dy) * .1)]);
  return { ms: END - 60, begin() {
    ride(w, me.el, 0, LAND[2], (t) => { const z = LAND.reduce((a, b) => a + hump(t, b - FLY - 70, b - FLY + 80), 0); return { transform: `translate(${(side * 4 * z).toFixed(1)}px, ${(-3 * z).toFixed(1)}px) scale(${(1 + .02 * z).toFixed(3)}, ${(1 - .06 * z).toFixed(3)})` }; }, 48);
    if (p.el !== me.el) ride(w, p.el, LAND[0], END, (t) => { const b = t - LAND[1], c = t - LAND[2], ice = b > 0 ? 1 - both(part(t, LAND[2] - 40, LAND[2])) : 0, z = c > 0 ? Math.exp(-c / 210) : 0; return { transform: `translate(${(hump(t, LAND[0], LAND[0] + 60) * 1.5 + ice * Math.sin(t / 13) * .9 + z * Math.sin(c / 14) * 6).toFixed(1)}px, ${(9 * z).toFixed(1)}px) rotate(${(z * Math.sin(c / 26) * 4).toFixed(2)}deg) scale(${(1 - .07 * z).toFixed(3)}, ${(1 - .13 * z).toFixed(3)})`, filter: `brightness(${(1 + .1 * ice + .9 * z).toFixed(2)})` }; }, 70);
  }, step(t) {
    LAND.forEach((T, i) => {
      const q = part(t, T - FLY, T), [x, y] = pos(i, q);
      if (q > 0 && q < 1) { if (i === 2) { const [x1, y1] = pos(i, Math.min(1, q + .03)); g.save(); g.translate(x1, y1); g.rotate(Math.atan2(y1 - y, x1 - x)); spike(g, 30 * k, 4.2 * k); g.restore(); } else { g.beginPath(); g.arc(x, y, 7 * k, 0, TAU); ink(g, i ? '#a9dcff' : '#ff8a3a', 1.6); g.beginPath(); g.arc(x - 1.6 * k, y - 1.8 * k, 3.2 * k, 0, TAU); g.fillStyle = i ? '#fff' : '#ffe9a0'; g.fill(); for (let j = times(1.4); j--;) F.puff(i ? 'cold' : 'fire', x, y, rnd(-20, 20), rnd(-30, 10), 4 * k, rnd(8, 13) * k, .26, { a: .8, add: !i }); } }
      if (!done[i] && t >= T) { done[i] = true; const [X, Y] = to[i];
        if (!i) { for (let j = 0; j < 22; j++) F.dot('s', X, Y, rnd(-170, 170), rnd(-330, -90), { ramp: RAMP.steel, r: rnd(.7, 1.8), life: rnd(.25, .5), fall: 560 }); for (let j = 0; j < 4; j++) F.puff('fire', X, Y, rnd(-60, 60), rnd(-150, -60), 6 * k, 15 * k, .26, { add: true }); } else if (i === 1) for (let j = 0; j < 12; j++) F.shard(X, Y, rnd(-150, 150), rnd(-150, 0), rnd(2, 4.6) * k, ['#f2f9ff', '#8fc4ee', '#fff'], { vz: rnd(60, 190), life: rnd(.3, .6) }); else { shove(S, p, { push: 9, far: 120, list: rest(w, p) }); for (let j = 0; j < 26; j++) { const b = rnd(0, TAU), z = rnd(60, 330); F.dot('s', X, p.y, Math.cos(b) * z, Math.sin(b) * z, { ramp: SILVER, r: rnd(.7, 1.8), life: rnd(.25, .55), fall: 200 }); } } }
    });
    // огонь отскочил вверх и погас; холод прихватил только угол
    const b = (t - LAND[0]) / 1000; if (b > 0 && b < .34) { const x = to[0][0] - side * 130 * k * b, y = to[0][1] - 330 * b + 900 * b * b, z = 1 - b / .34; g.beginPath(); g.arc(x, y, 6 * k * z, 0, TAU); ink(g, '#ff9a4a', 1.4 * z); }
    const ice = out(part(t, LAND[1], LAND[1] + 150), 2) * (1 - inn(part(t, LAND[2] - 90, LAND[2] + 20), 1.6)); if (ice > 0) for (let i = 0; i < 7; i++) { const u = (i - 3) / 3, X = to[1][0] + u * 17 * k, h = (12 - Math.abs(u) * 6) * k * ice; g.beginPath(); g.moveTo(X - 4 * k, p.t + 2); g.lineTo(X + u * 3, p.t + 2 + h); g.lineTo(X + 4 * k, p.t + 2); g.closePath(); ink(g, i % 2 ? '#dff2ff' : '#a4d2f4', 1.1); }
    // серебро вошло: изнутри светятся трещины
    const c = out(part(t, LAND[2], LAND[2] + 130), 2) * (1 - part(t, END - 260, END - 70)); if (c > 0) { inside(g, p, () => { for (const l of veins) { const n = Math.max(2, Math.ceil(l.length * c)); coat(g, () => trace(g, l.slice(0, n)), [[7 * k, `rgba(255, 90, 110, ${.35 * c})`], [2.8 * k, `rgba(255, 150, 140, ${c})`], [1.1 * k, `rgba(255, 246, 240, ${c})`]]); } }); g.save(); g.translate(to[2][0], p.y); g.rotate(side * .25 + Math.PI / 2); g.globalAlpha = 1 - part(t, END - 260, END - 100); spike(g, 32 * k, 4.4 * k); g.restore(); g.globalAlpha = 1; }
  } };
});

/** Звенья от точки к точке. @param {G} g @param {number} x0 @param {number} y0 @param {number} x1 @param {number} y1 @param {number} sag @param {number} r */
function links(g, x0, y0, x1, y1, sag, r) {
  const d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(d / (r * 2.1))), a = Math.atan2(y1 - y0, x1 - x0);
  for (let i = 0; i <= n; i++) { const q = i / n; g.save(); g.translate(mix(x0, x1, q), mix(y0, y1, q) + Math.sin(q * Math.PI) * sag); g.rotate(a); g.beginPath(); g.ellipse(0, 0, r * 1.35, i % 2 ? r * .8 : r * .26, 0, 0, TAU); g.strokeStyle = '#17141f'; g.lineWidth = r * .95; g.stroke(); g.strokeStyle = i % 2 ? '#9aa6b8' : '#dfe6ef'; g.lineWidth = r * .46; g.stroke(); g.restore(); }
}
/** @type {Way} */
export const slayersPrey = timed((w) => {
  const { S, F, lo, hi: g, me, k } = w, p = foe(w, 165), DOWN = 380, BITE = 520, YANK = 860, HOME = 1160, END = 1330, dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, side = Math.sign(dx || 1), W = p.w * .5 + 9, H = p.h * .5 + 13 * k;
  let land = false, bite = false, home = false;
  return { ms: END - 40, begin() {
    ride(w, me.el, 0, END, (t) => { const c = hump(t, 0, 200), y = hump(t, YANK - 60, YANK + 160), l = hump(t, HOME, END); return { transform: `translate(${((-c * 6 - y * 9 + l * -4) * dx / D).toFixed(1)}px, ${((-c * 5 - y * 7 + l * -3) * dy / D + 2 * l).toFixed(1)}px) scale(${(1 + .03 * l).toFixed(3)}, ${(1 - .08 * l).toFixed(3)})` }; }, 50);
    if (p.el !== me.el) ride(w, p.el, BITE, END, (t) => { const u = t - BITE, h = 1 - both(part(t, YANK, YANK + 200)), j = Math.exp(-u / 140) * Math.sin(u / 13), y = hump(t, YANK - 50, YANK + 190); return { transform: `translate(${(j * 5 - dx / D * 13 * y).toFixed(1)}px, ${(-13 * k * hump(t, BITE, BITE + 190) - dy / D * 11 * y).toFixed(1)}px) rotate(${(j * 4 + side * 3 * h).toFixed(2)}deg) scale(${(1 - .05 * h).toFixed(3)}, ${(1 - .13 * h).toFixed(3)})`, filter: `brightness(${(1 - .16 * h + .8 * Math.exp(-u / 70)).toFixed(2)})` }; }, 64);
  }, step(t) {
    const fly = out(part(t, 40, DOWN), 1.3), back = inn(part(t, YANK + 40, HOME), 1.5), q = fly * (1 - back), x = mix(me.x, p.x, q), y = mix(me.y, p.y, q) - Math.sin(fly * Math.PI) * 40 * k * (t < DOWN ? 1 : 0) - Math.sin(back * Math.PI) * 26 * k, z = mix(.42, 1, q), gape = t < BITE ? 1 : 1 - inn(part(t, BITE - 55, BITE), 2) + .9 * hump(t, BITE, BITE + 50) * .1 + .8 * both(part(t, YANK, YANK + 60)) * (1 - part(t, YANK + 90, YANK + 200)), g1 = t >= BITE - 55 && t < BITE ? 1 - inn(part(t, BITE - 55, BITE), 2) : gape;
    if (t < 40 || t > HOME) { if (!home && t >= HOME) { home = true; shove(S, me, { push: 6, far: 90, list: rest(w) }); for (let i = 0; i < 12; i++) F.dot('s', me.x, me.y, rnd(-190, 190), rnd(-160, 120), { ramp: SILVER, r: rnd(.6, 1.5), life: rnd(.2, .4), fall: 320 }); } return; }
    const tight = both(part(t, BITE, BITE + 90)) * (1 - back), ex = x - dx / D * W * z * Math.min(1, Math.abs(dx / D) + .25), ey = y - dy / D * H * z * .8; behind(w, g, me, () => links(g, me.x + dx / D * me.w * .3, me.y + dy / D * me.h * .3, ex, ey, 20 * k * (1 - tight) * q, 4.6 * k));
    trap(lo, x, y, W * z, H * z, clamp(g1), false); if (t < BITE - 20) void 0; trap(g, x, y + 4 * k * (1 - clamp(g1)), W * z, H * z, clamp(g1), true);
    if (!land && t >= DOWN) { land = true; shove(S, p, { push: 5, far: 90, list: rest(w, p) }); for (let i = 0; i < 12; i++) { const [X, Y, nx, ny] = round(p, i / 12, 8); F.puff('dust', X, Y, nx * p.w * 40, ny * p.h * 40, 4 * k, rnd(10, 16) * k, .34, { a: .6 }); } }
    if (!bite && t >= BITE) { bite = true; shove(S, p, { push: 12, far: 130, list: rest(w, p) }); for (let i = 0; i < 34; i++) { const u = rnd(-1, 1); F.dot('s', p.x + u * W * .9, p.y, rnd(-150, 150), rnd(-330, 130), { ramp: RAMP.steel, r: rnd(.6, 1.8), life: rnd(.2, .5), fall: 460 }); } }
  } };
});

/** @type {Way} */
export const magesNemesis = timed((w) => {
  const { S, F, hi: g, me, k } = w, p = other(w, 165), GROW = 620, GO = 500, HIT = 690, END = 1360, r = Math.min(50 * k, p.w * .46), Y = p.y - 2, dx = p.x - me.x, dy = Y - me.y, D = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx), side = Math.sign(dx || 1), COL = '#c07bff';
  // круг лопается кусками: дуги, что летят врозь
  const bits = Array.from({ length: 12 }, (_, i) => ({ a0: i / 12 * TAU, a1: (i + .92) / 12 * TAU, v: rnd(60, 170), s: rnd(-5, 5), z: i % 2 ? .74 : 1 })); let hit = false;
  return { ms: END - 60, begin() {
    ride(w, me.el, GO - 160, HIT + 120, (t) => { const c = hump(t, GO - 160, GO + 40), f = hump(t, GO + 20, HIT + 120); return { transform: `translate(${((-c * 8 + f * 7) * dx / D).toFixed(1)}px, ${((-c * 8 + f * 7) * dy / D).toFixed(1)}px)` }; }, 24);
    if (p.el !== me.el) ride(w, p.el, 0, END, (t) => { const u = t - HIT, up = both(part(t, 60, GROW)) * (t < HIT ? 1 : Math.max(0, 1 - u / 60)), fall = u > 0 ? hump(t, HIT, HIT + 520) : 0; return { transform: `translate(${(dx / D * 8 * (u > 0 ? Math.exp(-u / 90) : 0)).toFixed(1)}px, ${(-7 * k * up + 7 * fall).toFixed(1)}px) rotate(${(side * (u > 0 ? 6 * fall : Math.sin(t / 80) * 1.4 * up)).toFixed(2)}deg) scale(1, ${(1 - .1 * fall).toFixed(3)})`, filter: `brightness(${(1 + .5 * up - .45 * fall).toFixed(2)}) saturate(${(1 - .7 * fall).toFixed(2)})` }; }, 60);
  }, step(t) {
    const q = part(t, 40, GROW), u = t - HIT, rot = t / 420;
    if (u < 0) { const pulse = 1 + .05 * Math.sin(t / 34) * q; sigil(g, p.x, Y, r * pulse, q, rot, COL); if (q > .2) for (let i = times(.9 * q); i--;) { const b = rnd(0, TAU), z = rnd(1.5, 2.3) * r; const d = F.dot('s', p.x + Math.cos(b) * z, Y + Math.sin(b) * z * .62, 0, 0, { ramp: [[.4, '#f6e8ff'], [1, COL]], r: rnd(.6, 1.5), life: rnd(.25, .4), fall: 0 }); d.to = { x: p.x, y: Y, k: 70 }; } } else if (u < 560) { const z = out(u / 560, 1.7), al = 1 - part(u, 260, 560); g.lineCap = 'round'; for (const b of bits) { const m = (b.a0 + b.a1) / 2 + rot, ox = Math.cos(m) * b.v * z * k, oy = Math.sin(m) * b.v * z * k * .62 + 150 * (u / 560) ** 2 * k; g.save(); g.translate(p.x + ox, Y + oy); g.scale(1, .62); g.rotate(b.s * z); g.globalAlpha = al; for (const [lw, c] of /** @type {[number, string][]} */ ([[5.4, '#1a0c26'], [2.6, u < 90 ? '#fff' : '#8f7f9c']])) { g.beginPath(); for (let j = 0; j <= 4; j++) { const e = mix(b.a0, b.a1, j / 4) + rot; g.lineTo(Math.cos(e) * r * b.z - Math.cos(m) * r * b.z * z * .5, Math.sin(e) * r * b.z - Math.sin(m) * r * b.z * z * .5); } g.strokeStyle = c; g.lineWidth = lw; g.stroke(); } g.restore(); } }
    if (t > GO && t < END - 60) { const f = inn(part(t, GO, HIT), 1.4), drop = (t - HIT - 300) / 1000, fall = Math.max(0, drop), X = mix(me.x, p.x, f), y = mix(me.y, Y, f) + 1700 * fall * fall, jar = u > 0 ? Math.exp(-u / 80) * Math.sin(u / 10) * .1 : 0; if (y < w.view.t + w.view.h + 60) { if (u < 0) blade(g, (z) => [X - Math.cos(a) * (1 - z) * Math.min(f * D, 120 * k), y - Math.sin(a) * (1 - z) * Math.min(f * D, 120 * k)], 0, .98, 6 * k, 'rgba(236, 244, 255, .7)'); g.save(); g.translate(X, y); g.rotate(a + jar + fall * 6); g.translate(11 * k, 0); spike(g, 44 * k, 5.6 * k); g.restore(); } }
    if (!hit && u >= 0) { hit = true; shove(S, p, { push: 10, far: 130, list: rest(w, p) }); for (let i = 0; i < 26; i++) { const b = rnd(0, TAU), z = rnd(60, 340); F.dot('s', p.x, Y, Math.cos(b) * z, Math.sin(b) * z, { ramp: i % 2 ? SILVER : [[.4, '#f6e8ff'], [1, COL]], r: rnd(.7, 1.8), life: rnd(.25, .55), fall: 260 }); } for (let i = 0; i < 8; i++) F.puff('dust', p.x + rnd(-r, r), Y + rnd(-12, 12), rnd(-50, 50), rnd(-70, -10), 5 * k, rnd(14, 22) * k, rnd(.4, .7), { a: .6 }); }
  } };
});

// ── СТРАННИК ФЕЙ ──

/** @type {Way} */
export const beguilingTwist = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, fear = w.opts?.way === 'frightened', p = foe(w, 165), COME = 520, SPIN = 860, LAND = 1080, END = 1560, C = fear ? ['#33204f', '#a88be0', '#100a1c'] : ['#ff8fc0', '#fff0f6', '#7a2f58'], side = Math.sign(p.x - me.x) || 1, turns = 2;
  // весь путь ленты одной линией: из-за края, два витка вокруг нажатой, перелёт, два витка вокруг соседней
  const wrap = (/** @type {Tile} */ b, /** @type {number} */ n, /** @type {number} */ s) => line(30 * n, (q) => { const a = -Math.PI / 2 - s * q * n * TAU; return [b.x + Math.cos(a) * (b.w * .5 + 7 * k), b.t + b.h * (.1 + .8 * q) + Math.sin(a) * 9 * k + 9 * k]; });
  const A = wrap(me, turns, -side), B = wrap(p, turns, side), from = /** @type {P} */ ([v.l - 70, Math.max(v.t - 60, me.y - 190 * k)]), way = [...line(26, (q) => [mix(from[0], A[0][0], q) + Math.sin(q * 6) * 14 * k, mix(from[1], A[0][1], q) - Math.sin(q * Math.PI) * 24 * k + Math.sin(q * 9) * 10 * k]), ...A, ...line(22, (q) => { const a = A[A.length - 1]; return [mix(a[0], B[0][0], q), mix(a[1], B[0][1], q) - Math.sin(q * Math.PI) * 42 * k]; }), ...B], n0 = 27, n1 = n0 + A.length, n2 = n1 + 23, N = way.length - 1, LEN = A.length;
  const back = way.map((_, i) => { const s = i >= n0 && i < n1 ? [A, i - n0] : i >= n2 ? [B, i - n2] : null; return !!s && Math.sin(-Math.PI / 2 - (s[0] === A ? -side : side) * /** @type {number} */ (s[1]) / 30 * TAU) < 0; });
  let hit = false, on = false;
  return { ms: END - 40, begin() {
    ride(w, me.el, COME - 130, SPIN + 260, (t) => { const c = both(part(t, COME - 130, COME + 60)) * (1 - part(t, COME + 60, COME + 160)), q = both(part(t, COME + 40, SPIN + 40)); return { transform: `perspective(420px) scale(${(1 - .07 * c).toFixed(3)}) rotateY(${(side * 360 * q).toFixed(1)}deg) translateY(${(-9 * k * hump(t, COME + 40, SPIN + 40)).toFixed(1)}px)`, filter: `brightness(${(1 + (fear ? -.2 : .2) * c).toFixed(2)})` }; }, 50);
    if (p.el !== me.el) ride(w, p.el, LAND - 60, END, (t) => { const q = both(part(t, LAND - 60, LAND + 90)) * (1 - both(part(t, END - 170, END))), z = fear ? Math.sin(t / 10) * 2 : 0; return { transform: fear ? `translate(${(z * q + side * 5 * q).toFixed(1)}px, ${(2 * q).toFixed(1)}px) scale(${(1 - .09 * q).toFixed(3)})` : `translate(${(-side * 7 * q).toFixed(1)}px, ${(-3 * q).toFixed(1)}px) rotate(${(Math.sin(t / 105) * 5 * q).toFixed(2)}deg)`, filter: fear ? `brightness(${(1 - .35 * q).toFixed(2)}) saturate(${(1 - .4 * q).toFixed(2)})` : `brightness(${(1 + .2 * q).toFixed(2)})` }; }, 60);
  }, step(t) {
    const head = t < COME ? N * 0 + mix(0, n1, out(part(t, 0, COME), 1.25)) : t < COME + 80 ? n1 : mix(n1, N, both(part(t, COME + 80, LAND + 80))), tail = t < COME + 60 ? Math.max(0, head - LEN - 8) : mix(n0 - 8, n2, both(part(t, COME + 60, LAND + 120))), gone = part(t, END - 330, END - 60), i0 = Math.max(0, Math.floor(tail)), i1 = Math.min(N, Math.ceil(head)); if (i1 - i0 < 3 || gone >= 1) return;
    const W = 11 * k * (1 - gone), wave = (/** @type {number} */ i) => Math.sin(i * .5 - t / 55) * 2.2, half = (/** @type {number} */ i) => W * .5 * Math.sin(clamp((i - i0) / (i1 - i0), .04, .96) * Math.PI) ** .35 * (.62 + .38 * Math.abs(Math.sin(i * .21 + t / 300)));
    const seg = (/** @type {boolean} */ bk) => { for (const [lw, col] of /** @type {[number, string][]} */ ([[3, C[2]], [0, C[0]], [-1, C[1]]])) { g.beginPath(); for (let i = i0; i < i1; i++) { if (back[i] !== bk) continue; const [x, y] = way[i], [X, Y] = way[i + 1], a = Math.atan2(Y - y, X - x), nx = -Math.sin(a), ny = Math.cos(a), o = wave(i), O = wave(i + 1); if (lw < 0) { const h = half(i) * .35, H = half(i + 1) * .35; g.moveTo(x + nx * (o + h), y + ny * (o + h)); g.lineTo(X + nx * (O + H), Y + ny * (O + H)); } else { const h = half(i) + lw / 2, H = half(i + 1) + lw / 2; g.moveTo(x + nx * (o + h), y + ny * (o + h)); g.lineTo(X + nx * (O + H), Y + ny * (O + H)); g.lineTo(X + nx * (O - H), Y + ny * (O - H)); g.lineTo(x + nx * (o - h), y + ny * (o - h)); g.closePath(); } } if (lw < 0) { g.strokeStyle = col; g.lineWidth = 1.7 * k; g.lineCap = 'round'; g.stroke(); } else { g.fillStyle = bk && !lw ? C[2] : col; g.fill(); if (!lw) { g.strokeStyle = bk ? C[2] : col; g.lineWidth = .8; g.stroke(); } } } };
    behind(w, g, me, () => behind(w, g, p, () => seg(true))); seg(false);
    if (!on && t >= COME - 40) { on = true; shove(S, me, { push: 4, far: 80, list: rest(w, p) }); }
    if (!hit && t >= LAND) { hit = true; shove(S, p, { push: 5, far: 90, list: rest(w, p) }); for (let i = 0; i < 24; i++) { const [x, y, nx, ny] = round(p, i / 24, 3); F.dot('s', x, y, nx * (90 + 160 * (i * .618 % 1)), ny * (90 + 160 * (i * .618 % 1)), { ramp: fear ? [[.4, '#d9c8ff'], [1, '#5a3f96']] : RAMP.pink, r: rnd(.7, 1.7), life: rnd(.3, .55), fall: fear ? 120 : -20 }); } }
  } };
});

// ── ХРАНИТЕЛЬ РОЯ ──

/** Откуда вылетает жук: из любого места плитки. @param {Tile} p @returns {() => P} */
const hive = (p) => () => [p.x + rnd(-.45, .45) * p.w, p.y + rnd(-.4, .4) * p.h];
/** @type {Way} */
export const swarmPush = timed((w) => {
  const { S, F, hi: g, me, k } = w, p = foe(w, 165), dx = p.x - me.x, dy = p.y - me.y, D = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx), BALL = 420, HIT = 620, HOLD = 860, HOME = 1240, END = 1400, bee = swarm(74, k, hive(me)), form = bee.all.map((_, i) => { const z = Math.sqrt((i + .5) / 74), b = i * 2.4; return [Math.cos(b) * z, Math.sin(b) * z]; }); let hit = false;
  return { ms: END - 40, begin() {
    ride(w, me.el, 0, BALL, (t) => ({ transform: `translate(${(Math.sin(t / 12) * 1.8 * (1 - part(t, 260, BALL))).toFixed(1)}px, ${(Math.cos(t / 9) * 1.2 * (1 - part(t, 260, BALL))).toFixed(1)}px)` }), 34);
    if (p.el !== me.el) ride(w, p.el, HIT, HOME, (t) => { const q = out(part(t, HIT, HIT + 170), 2.2) * (1 - both(part(t, HOLD, HOME - 60))); return { transform: `translate(${(dx / D * 34 * k * q + Math.sin(t / 11) * 1.4 * q).toFixed(1)}px, ${(dy / D * 26 * k * q).toFixed(1)}px) rotate(${(Math.sign(dx || 1) * 6 * q).toFixed(1)}deg)` }; }, 44);
  }, step(t) {
    const q = t < HIT ? inn(part(t, BALL, HIT), 1.7) : 1 - both(part(t, HOLD, HOME)), push = out(part(t, HIT, HIT + 170), 2.2) * 26 * k * (1 - part(t, HOLD, HOME)), open = t < BALL ? out(part(t, 0, 200)) : 1, R = (t < BALL ? mix(52, 25, part(t, 180, BALL)) : t < HIT ? 25 : mix(25, 40, part(t, HIT, HOLD))) * k * (1 - .8 * part(t, HOME - 60, END)), cx = me.x + dx / D * (D - p.w * .4 * Math.abs(dx / D) - p.h * .5 * Math.abs(dy / D)) * q + dx / D * push, cy = me.y - 22 * k * hump(t, 60, BALL + 60) + dy / D * (D - p.h * .5) * q + dy / D * push;
    bee.step(g, t, (b) => { const [x, y] = form[b.i], fist = part(t, BALL, HIT); return [cx + (x * Math.cos(a) * mix(1, 1.5, fist) - y * Math.sin(a) * mix(1, .8, fist)) * R * open, cy + (x * Math.sin(a) * mix(1, 1.5, fist) + y * Math.cos(a) * mix(1, .8, fist)) * R * open]; }, { pull: t > BALL && t < HIT + 60 ? 190 : 80, wag: t > BALL && t < HOLD ? 200 : 520, born: (i) => i * 2.4, size: () => 1 - part(t, HOME, END - 40) });
    if (!hit && t >= HIT) { hit = true; shove(S, p, { push: 10, far: 130, list: rest(w, p) }); for (let i = 0; i < 20; i++) { const b = a + Math.PI + rnd(-1.4, 1.4), s = rnd(60, 300); F.dot('s', p.x - dx / D * p.w * .4, p.y - dy / D * p.h * .4, Math.cos(b) * s, Math.sin(b) * s, { ramp: GREEN, r: rnd(.6, 1.6), life: rnd(.2, .45), fall: 200 }); } }
  } };
});
/** Плитку подхватили снизу и несут. @type {Way} */
export const swarmMove = (w) => {
  const { hi: g, me, view: v, k } = w, HIT = 1300, side = me.x > v.x ? -1 : 1, X = side * 58 * k, bee = swarm(70, k, () => [me.x + rnd(-.6, .6) * me.w, me.t + me.h + rnd(-4, 8)]), h = (/** @type {number} */ t) => both(part(t, 260, 480)) * (1 - inn(part(t, 1090, HIT), 1.7)), x = (/** @type {number} */ t) => X * (both(part(t, 420, 780)) - both(part(t, 820, 1180)));
  const play = carry(w, HIT, { pose: (t) => ({ x: x(t), y: -17 * k * h(t) + Math.sin(t / 60) * 2 * h(t), up: .5 * h(t), r: Math.sin(t / 95) * 3 * h(t) }), under: () => {}, step(t, p) { behindMoved(w, g, p, () => bee.step(g, t, (b) => { const u = (b.i + .5) / 70 * 2 - 1, z = 1 - part(t, HIT - 40, HIT + 120); return [me.x + p.x + u * me.w * .56 * z, me.y + p.y + me.h * .56 + (b.i % 4) * 5 * k + Math.sin(u * 5 + t / 80) * 4 * k]; }, { pull: 150, wag: 300, born: (i) => i * 2.6, size: () => 1 - part(t, HIT - 20, HIT + 150) })); } });
  return { ...play, ms: HIT + 180 };
};
/** То же, что behind, но плитка сейчас в воздухе. @param {World} w @param {G} g @param {{x: number, y: number}} p @param {() => void} f */
const behindMoved = (w, g, p, f) => behind(w, g, { ...w.me, l: w.me.l + p.x, t: w.me.t + p.y }, f);
/** @type {Way} */
export const swarmCover = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, FULL = 420, HIT = 760, HOME = 1080, END = 1380, bee = swarm(84, k, hive(me)), rx = me.w * .5 + 13 * k, ry = me.h * .5 + 15 * k, a = -2.3, from = { x: v.l - 60, y: Math.min(v.t - 40, me.y - 200 * k) }, sx = me.x + Math.cos(a) * rx * .8, sy = me.y + Math.sin(a) * ry; let hit = false;
  void lo; return { ms: END - 40, begin() { ride(w, me.el, HIT, HIT + 260, (t) => { const u = t - HIT, q = Math.exp(-u / 60) * Math.sin(u / 14); return { transform: `translate(${(q * 2).toFixed(1)}px, ${(q * 2).toFixed(1)}px)` }; }, 18); }, step(t) {
    const R = out(part(t, 0, FULL), 1.6) * (1 - inn(part(t, HOME, END - 60), 1.5)), thick = hump(t, HIT - 160, HIT + 260), q = part(t, HIT - 330, HIT), u = t - HIT;
    // камень вязнет в рое и сползает по нему вниз
    const stone = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ r) => { g.save(); g.translate(x, y); g.rotate(r); blob(g, [-1, -.3, -.4, -1, .6, -.8, 1, .1, .4, .9, -.7, .7], 11 * k); ink(g, '#9a8f7e', 1.7); blob(g, [-.7, -.3, -.3, -.75, .3, -.6, 0, -.1], 11 * k); g.fillStyle = '#cdbfa9'; g.fill(); g.restore(); };
    if (q > 0 && u < 0) stone(mix(from.x, sx, q), mix(from.y, sy, q), t / 70); else if (u >= 0 && u < 620) { const s = Math.max(0, u - 150) / 1000; stone(sx + 5 * Math.exp(-u / 90) - 60 * k * s, sy + 5 * Math.exp(-u / 90) - 40 * s + 1500 * s * s, HIT / 70 + s * -7); }
    bee.step(g, t, (b) => { const e = b.i / 84 * TAU + t / 210 * (b.i % 3 ? 1 : 1.35), near = thick * (b.i % 2) * .7, d = Math.atan2(Math.sin(a - e), Math.cos(a - e)), z = e + d * near, o = 1 + ((b.i * 7) % 5) * .045; return [me.x + Math.cos(z) * rx * R * o, me.y + Math.sin(z) * ry * R * o]; }, { pull: 130, wag: 260, born: (i) => i * 2.2, size: () => 1 - part(t, HOME + 120, END - 40) });
    if (!hit && t >= HIT) { hit = true; shove(S, me, { push: 4, far: 80, list: rest(w) }); for (let i = 0; i < 16; i++) F.dot('s', sx, sy, rnd(-190, 60), rnd(-190, 60), { ramp: GREEN, r: rnd(.6, 1.6), life: rnd(.2, .45), fall: 200 }); }
  } };
});

/** @type {Way} */
export const writhingTide = (w) => {
  const { S, F, hi: g, me, view: v, k } = w, HIT = 1560, R = Math.min(v.w * .2, 88 * k), away = me.x > v.x ? -1 : 1, bee = swarm(96, k, () => [me.x + rnd(-.8, .8) * me.w, me.t + me.h + rnd(0, 14)]), room = clamp((me.t - v.t) / 60, .3, 1);
  const h = (/** @type {number} */ t) => both(part(t, 260, 520)) * (1 - inn(part(t, 1330, HIT), 1.8)), x = (/** @type {number} */ t) => away * R * Math.sin(part(t, 440, 1380) * Math.PI) * (1 + .12 * Math.sin(t / 130)), y = (/** @type {number} */ t) => (-32 * room * k + Math.sin(t / 105) * 9 * k) * h(t);
  let on = false;
  const play = carry(w, HIT, { pose: (t) => { const dx = x(t + 30) - x(t - 30); return { x: x(t), y: y(t), up: .7 * h(t), r: clamp(dx * .5, -9, 9) * h(t) + Math.sin(t / 105 + 1) * 3.4 * h(t) }; }, step(t, p) {
    behindMoved(w, g, p, () => bee.step(g, t, (b) => { const u = (b.i + .5) / 96 * 2 - 1, row = b.i % 5, q = h(t), z = 1 - part(t, HIT - 20, HIT + 140), W = me.w * .62 + 24 * k * q; return [me.x + p.x + u * W * z, me.y + p.y + me.h * .54 + (Math.sin(u * 4.2 - t / 85) * 9 + row * 7.5 * (1 - .5 * Math.abs(u))) * k * (.3 + .7 * q) + 5 * k]; }, { pull: 170, wag: 260, born: (i) => i * 2.6, size: () => 1 - part(t, HIT - 10, HIT + 170) }));
    if (!on && t >= 300) { on = true; shove(S, me, { push: 6, far: 100, list: rest(w) }); }
    if (h(t) > .5 && often(.35)) F.dot('s', me.x + p.x + rnd(-.6, .6) * me.w, me.y + p.y + me.h * .9, -(x(t + 30) - x(t - 30)) * 8, rnd(20, 90), { ramp: GREEN, r: rnd(.6, 1.4), life: rnd(.25, .45), fall: 120 });
  } });
  return { ...play, ms: HIT + 200 };
};

// ── НАЕЗДНИК НА ДРЕЙКЕ ──

/** Какая сущность у дрейка: от неё цвет и дыхание. @param {any} opts */
export const kindOf = (opts) => { const s = JSON.stringify(opts?.pick || opts || ''); return Object.keys(DRAKE).find((k) => s.includes(`-${k}`)) || 'fire'; };
/** @type {Way} */
export const callDrake = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, C = DRAKE[kindOf(w.opts)], f = me.x > v.x ? -1 : 1, s = 32 * k, UP = 260, ROCK = [420, 560, 680], BURST = 800, WING = 940, PUFF = [1060, 1290], GO = 1360, END = 1660, pic = me.h > me.w * .6, low = !pic && me.t < s * 2.1, y0 = pic ? me.t + me.h * .88 : low ? me.t + me.h + s * 1.9 : me.t + 1; // pic: прямо в портрете дрейка; low: над строкой у самого края места нет, вылупляется под ней
  let burst = false;
  return { ms: END - 40, begin() { ride(w, me.el, 0, END, (t) => { const q = both(part(t, 80, UP)) * (1 - both(part(t, GO, GO + 160))), r = ROCK.reduce((a, b) => a + hump(t, b - 60, b + 60), 0), b = hump(t, BURST, BURST + 160), l = hump(t, GO + 100, END - 60); return { transform: `translateY(${(4 * q + 2.5 * r + 5 * b + 3 * l).toFixed(1)}px) rotate(${(ROCK.reduce((a, z, i) => a + hump(t, z - 60, z + 60) * (i % 2 ? 2 : -2), 0)).toFixed(2)}deg)` }; }, 70); }, step(t) {
    const q = out(part(t, 0, UP), 1.8), e = s * .78, rock = ROCK.reduce((a, b, i) => a + hump(t, b - 70, b + 70) * (i % 2 ? .3 : -.3) * (1 + i * .2), 0), crack = clamp(part(t, ROCK[0], ROCK[0] + 60) * .3 + part(t, ROCK[1], ROCK[1] + 60) * .35 + part(t, ROCK[2], ROCK[2] + 60) * .35);
    if (t < BURST) { const d = () => egg(g, me.x + rock * 22 * k, mix(low ? me.t - e : me.t + me.h + e, y0 - e * .56, q), e, C, crack, rock); if (pic) inside(g, me, d); else if (q < 1) behind(w, g, me, d); else d(); }
    if (!burst && t >= BURST) { burst = true; shove(S, me, { push: 8, far: 120, list: rest(w) }); for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + rnd(-1.5, 1.5), z = rnd(80, 360); F.shard(me.x + rnd(-.5, .5) * e, y0 - e * rnd(.2, 1.2), Math.cos(a) * z, Math.sin(a) * z, rnd(3, 7.5) * k, [C[1], C[0], '#fff6dc'], { vz: rnd(60, 260), life: rnd(.45, .9) }); } }
    if (t < BURST || t > END - 60) return;
    const grow = out(part(t, BURST, BURST + 150), 2), wing = both(part(t, WING - 60, WING + 100)) * (1 - .55 * both(part(t, WING + 160, PUFF[0]))) + .3 * Math.max(0, Math.sin(t / 60)) * hump(t, WING, PUFF[0]), jaw = both(part(t, PUFF[0] - 70, PUFF[0])) * (1 - both(part(t, PUFF[1], PUFF[1] + 60))), go = part(t, GO, END - 60), hop = Math.sin(Math.min(1, go * 1.2) * Math.PI) * 28 * k; let mouth = /** @type {P} */ ([me.x, y0]);
    const d = () => { mouth = drake(g, me.x - f * 8 * k + f * go * 18 * k, y0 - hop + inn(go, 2) * (me.h + s * 2.2) * (low ? -1 : 1), s * mix(.55, 1, grow), C, { f, wing: Math.max(wing, .9 * hump(t, GO, END - 80)), jaw, look: .9 * hump(t, PUFF[0] - 160, PUFF[1] + 120), wag: t / 110 }); };
    if (go < (pic ? .1 : .4)) d(); else if (pic) inside(g, me, d); else behind(w, g, me, () => { g.beginPath(); g.rect(0, low ? me.t + me.h * .5 : 0, S.w, low ? S.h : me.t + me.h * .5); g.clip(); d(); });
    // первое дыхание: робкое, но своё
    if (jaw > .4) for (let i = times(2.2); i--;) F.puff(C[3], mouth[0], mouth[1], f * rnd(110, 260), rnd(-150, -40), 4 * k, rnd(11, 19) * k, rnd(.26, .44), { add: C[3] === 'fire' || C[3] === 'elec', a: .9 });
  } };
});

/** Чешуя по месту: поднялась, приняла удар, улеглась. @type {Way} */
export const reflexiveResistance = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, C = DRAKE[kindOf(w.opts)], UP = 340, HIT = 560, DONE = 800, REST = 940, END = 1300, y = me.t + me.h * .34, x0 = me.l - 26, x1 = me.l + me.w + 40, claws = [-1, 0, 1]; let next = 0;
  return { ms: END - 40, begin() { ride(w, me.el, HIT, DONE + 200, (t) => { const q = hump(t, HIT, DONE), z = Math.sin(t / 9) * 1.6 * q; return { transform: `translate(${(4 * q + z).toFixed(1)}px, ${(4 * q).toFixed(1)}px)` }; }, 34); }, step(t) {
    const q = part(t, HIT, DONE), at = mix(-.1, 1.15, q);
    inside(g, me, () => scales(g, me.l, me.t - 4, me.w, me.h + 6, C, (u, r) => { const a = out(part(t, u * 190 + r * 60, UP - 60 + u * 60), 2), b = 1 - inn(part(t, REST + u * 150, END - 60), 1.6), hit = t > HIT && t < DONE + 60 ? .3 * Math.exp(-(((u - at) / .12) ** 2)) : 0; return a * b * (1 - hit); }, 16 * k));
    // чужая лапа скребёт по чешуе: искры есть, следа нет
    if (t > HIT - 120 && t < DONE + 120) { const X = t < HIT ? mix(v.l - 80, x0, inn(part(t, HIT - 120, HIT), 1.4)) : t < DONE ? mix(x0, x1, q) : mix(x1, x1 + 120 * k, part(t, DONE, DONE + 120)), Y = y + 6 * Math.sin(q * Math.PI), al = 1 - part(t, DONE, DONE + 120); g.globalAlpha = al; for (const c of claws) { const cy = Y + c * me.h * .26, cx = X - Math.abs(c) * 5; blade(g, (u) => [cx - (1 - u) * 74 * k, cy - (1 - u) ** 2 * 16 * k], 0, .98, 8 * k, 'rgba(255, 238, 214, .55)'); limb(g, line(7, (u) => [cx - u * 30 * k, cy - Math.sin(u * 1.5) * 24 * k]).reverse(), 13 * k, ['#3a2a30', '#d9c7b4', '#120c12']); } g.globalAlpha = 1; }
    if (t >= HIT && t < DONE) while (next < q * 26) { next++; const X = mix(x0, x1, next / 26), Y = y + claws[next % 3] * me.h * .26; if (X > me.l && X < me.l + me.w) for (let i = 3; i--;) F.dot('s', X, Y, rnd(40, 320), rnd(-230, 60), { ramp: RAMP.steel, r: rnd(.6, 1.6), life: rnd(.18, .42), fall: 420 }); }
    if (t > HIT && next === 1) shove(S, me, { push: 5, far: 90, list: rest(w) });
  } };
});

// ── МЕНЯ РАНИЛИ: реакция гасит половину. Сцена стоит у полосы хитов, рана бьёт в неё (../body.js) ──

/** @typedef {import('../kit.js').Stage} Stage */
/** @typedef {import('../kit.js').Spot} Spot */
/** @typedef {{ms: number, end: number, step: (g: G, t: number, hit: number) => void}} Guard ms — на сколько раньше раны начать; end — сколько жить после удара; t — мс от начала сцены, hit — когда рана ударит */
/** Крошка на холсте листа. @param {Stage} S @param {number} x @param {number} y @param {Ramp} ramp @param {number} v @param {number} [dir] */
const spray = (S, x, y, ramp, v, dir = rnd(0, TAU)) => S.crumb(x, y, Math.cos(dir) * rnd(.2, 1) * v, Math.sin(dir) * rnd(.2, 1) * v, { ramp, r: rnd(.6, 1.7), life: rnd(.25, .6), fall: 300 });

/** @param {Stage} S @param {{body: Spot, bar: Spot, el: HTMLElement}} o @returns {Guard} */
export function spectralDefense(S, { body: b }) {
  const pad = 9, L = b.l - pad, T = b.t - pad, W = b.w + pad * 2, H = b.h + pad * 2, N = Math.max(5, Math.round(W / 26)); let hit = false;
  // пластины доспеха: каждая своей грани, лопаются порознь
  const pl = Array.from({ length: N * 2 }, (_, i) => { const x = i % N, r = i >= N ? 1 : 0, w = W / N, h = H / 2; return { x: L + (x + .5) * w, y: T + (r + .5) * h, w, h, r, at: Math.abs(x - (N - 1) / 2) / N * 240 + r * 60, vx: rnd(-90, 190), vy: rnd(-260, -40), s: rnd(-6, 6) }; });
  return { ms: 420, end: 620, step(g, t, at) {
    const u = t - at; if (!hit && u >= 0) { hit = true; for (let i = 0; i < 46; i++) spray(S, L + W * rnd(.1, .9), T + H * rnd(.1, .9), RAMP.mana, 330, rnd(-2.6, -.4)); }
    for (const p of pl) { const q = out(part(t, p.at, p.at + 180), 2), z = Math.max(0, u) / 1000, al = q * (1 - part(u, 200, 600)); if (al <= 0) continue; g.save(); g.globalAlpha = al; g.translate(p.x + p.vx * z, p.y + p.vy * z + 420 * z * z + (1 - q) * -14); g.rotate(p.s * z); g.scale(.7 + .3 * q, .7 + .3 * q);
      const w = p.w * .5 - 1, h = p.h * .5 - 1, d = p.r ? 1 : -1; g.beginPath(); g.moveTo(-w, -h * (p.r ? 1 : .6)); g.lineTo(0, -h * (p.r ? .7 : 1.05)); g.lineTo(w, -h * (p.r ? 1 : .6)); g.lineTo(w * .86, h * .7); g.lineTo(0, h * (p.r ? 1.15 : .8)); g.lineTo(-w * .86, h * .7); g.closePath(); const l = g.createLinearGradient(-w, -h, w, h); l.addColorStop(0, 'rgba(214, 250, 255, .62)'); l.addColorStop(.5, 'rgba(96, 180, 240, .3)'); l.addColorStop(1, 'rgba(120, 110, 240, .46)'); g.fillStyle = l; g.fill(); g.strokeStyle = 'rgba(16, 24, 50, .75)'; g.lineWidth = 2.8; g.stroke(); g.strokeStyle = 'rgba(210, 248, 255, .95)'; g.lineWidth = 1.2; g.stroke(); g.beginPath(); g.moveTo(-w * .6, d * h * .1); g.lineTo(0, d * h * -.1); g.lineTo(w * .6, d * h * .1); g.strokeStyle = 'rgba(230, 252, 255, .6)'; g.lineWidth = 1; g.stroke(); g.restore(); }
  } };
}
/** @param {Stage} S @param {{body: Spot, bar: Spot, el: HTMLElement}} o @returns {Guard} */
export function swarmingDispersal(S, { body: b, el }) {
  const bee = swarm(92, Math.min(1.2, S.w / 402), () => [rnd(b.l + 6, b.l + b.w - 6), rnd(b.t + 4, b.t + b.h - 4)]), home = bee.all.map((x) => [x.x, x.y]), MS = 400, END = 900; let on = false;
  return { ms: MS, end: END, step(g, t, at) {
    if (!on) { on = true; const n = 40, all = at + END; S.move(el, Array.from({ length: n + 1 }, (_, i) => { const T = all * i / n, q = both(part(T, 30, 230)) * (1 - both(part(T, at + 180, at + 460))); return { opacity: (1 - .74 * q).toFixed(2) }; }), { duration: all, easing: 'linear' }); }
    const u = t - at, open = both(part(t, 0, 300)) * (1 - both(part(u, 160, 560))), hole = hump(u, -120, 240);
    // рой расступился: удар проходит сквозь него
    bee.step(g, t, (x) => { const [X, Y] = home[x.i], dx = X - b.x, dy = Y - b.y, side = x.i % 2 ? 1 : -1; return [b.x + dx * (1 + .3 * open) + Math.sin(t / 130 + x.i) * 18 * open, b.y + dy * (1 + 1.3 * open) + side * 26 * hole + Math.cos(t / 110 + x.i * 2) * 14 * open]; }, { pull: 95, wag: 420, size: () => part(t, 0, 90) * (1 - part(u, 480, END - 160)) });
  } };
}
/** @param {Stage} S @param {{body: Spot, bar: Spot, el: HTMLElement}} o @returns {Guard} */
export function reflexiveGuard(S, { body: b }) {
  const C = DRAKE.fire, k = Math.min(1.3, S.w / 402), pad = 5, L = b.l - pad, T = b.t - pad, W = b.w + pad * 2, H = b.h + pad * 2; let hit = false;
  return { ms: 400, end: 640, step(g, t, at) {
    const u = t - at; if (!hit && u >= 0) { hit = true; for (let i = 0; i < 34; i++) spray(S, b.x + rnd(-.4, .4) * b.w, b.y, RAMP.steel, 340, rnd(-2.8, -.3)); }
    g.save(); g.beginPath(); g.roundRect(L, T, W, H, 14); g.clip(); scales(g, L, T - 4, W, H + 6, C, (x, r) => out(part(t, x * 210 + r * 70, 330 + x * 60), 2) * (1 - inn(part(u, 260 + x * 150, 600), 1.6)) * (1 - (u > 0 ? .35 * Math.exp(-u / 70) * Math.abs(Math.sin(u / 12 + x * 8)) : 0)), 17 * k); g.restore();
  } };
}

/** @type {Record<string, Scene>} */
export const HOLDS = { 'favored-foe': favoredFoe };
/** @type {Record<string, [Way, number]>} */
export const WAYS = {
  tireless: [tireless, 1500], 'primeval-awareness': [primevalAwareness, 1600], 'hide-in-plain-sight': [hideInPlainSight, 1640], 'natures-veil': [naturesVeil, 1640], vanish: [vanish, 1600],
  'foe-slayer': [foeSlayer, 1300], 'foe-slayer-dmg': [foeSlayerDmg, 1340], 'stand-against-the-tide': [standAgainst, 1520],
  'rangers-companion-call': [(w) => (TRY.v === 'a' ? wolfA : wolfB)(w), 3100], 'primal-companion-call': [callPrimal, 1640], 'primal-companion-revive': [revivePrimal, 1640],
  'dread-ambusher': [dreadAmbusher, 1520], 'stalkers-flurry': [stalkersFlurry, 1260], 'shadowy-dodge': [shadowyDodge, 1320],
  'detect-portal': [detectPortal, 1700], 'planar-warrior': [planarWarrior, 1410],
  'hunters-sense': [huntersSense, 1580], 'slayers-prey': [slayersPrey, 1410], 'magic-users-nemesis': [magesNemesis, 1440], 'beguiling-twist': [beguilingTwist, 1640],
  'gathered-swarm-push': [swarmPush, 1480], 'gathered-swarm-move': [swarmMove, 1560], 'gathered-swarm-cover': [swarmCover, 1460], 'writhing-tide': [writhingTide, 1840],
  'drake-companion': [callDrake, 1740], 'reflexive-resistance': [reflexiveResistance, 1380],
};
/** Реакции из окна «Меня ранили». @type {Record<string, (S: Stage, o: {body: Spot, bar: Spot, el: HTMLElement}) => Guard>} */
export const GUARDS = { 'spectral-defense': spectralDefense, 'swarming-dispersal': swarmingDispersal, 'reflexive-resistance': reflexiveGuard };
