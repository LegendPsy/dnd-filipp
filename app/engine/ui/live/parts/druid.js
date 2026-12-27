// УМЕНИЯ ДРУИДА (заход 1, порция 3.9): сцены плитки. Звери, ветви и грибы: druid-draw.js, броски: druid-rolls.js, материалы: druid-mats.js.
// Закон части: сила друида живая. Зверь приходит сам, ветвь и гриб растут из своего места, огонь оставляет после себя росток.
//
// СЦЕНАРИИ (причина, носитель, контакт, материал, последствие, возврат)
// ДРУИД
//  дикий спутник — плитка отряхивается, как мокрый зверь; с неё слетает лесная роса, и капли собираются в того, кого позвали: он
//    бежит по плиткам (каждая проседает), оставляя светлые следы лап, и прыгает во вкладку «Призванные».
// КРУГ СНОВ
//  очаг лунного света и тени — на плитке без дыма разгорается серебряный огонь; соседи придвигаются к нему и затихают; снизу по бокам
//    поднимаются ветви и смыкаются над ними шатром, свет наружу больше не выходит. Шатёр складывается в плитку.
//  скрытая тропа для другого — плитка толкнула соседнюю; рядом с той из листа вытянулась арка из ветвей, она ушла в неё по край и
//    вышла из такой же арки вдалеке, огляделась и длинным прыжком вернулась. Арки завяли.
// КРУГ ПАСТУХА
//  дух медведя — из-за плитки встаёт огромный медведь, рычит и опускает обе лапы по бокам от неё: лист подпрыгивает, у соседей по
//    краю поднялась медвежья шерсть (их хиты прикрыты). Медведь опускается обратно в плитку.
//  дух ястреба — ястреб приходит из-за края, облетает лист низко, от крыльев плитки кренятся, как трава; садится на свою, складывает
//    крылья, поворачивает голову, и в глазах загорается свет.
//  дух единорога — за плиткой поднялась голова единорога, встряхнула гривой и коснулась рогом соседней; от рога по щелям между плитками
//    побежал свет и обвёл всех по очереди.
//  помощь ястреба — ястреб падает сверху, сложив крылья, хватает соседнюю плитку за верхний край и дёргает: она открылась для удара.
//    Отпустил и ушёл за край, перья ещё падают.
//  верный призыв — плитка рухнула плашмя и погасла; с четырёх сторон из-за края несутся четыре зверя, встают вокруг неё спиной к ней,
//    распихав соседей, толкают её носами, и она поднимается. Звери уходят во вкладку «Призванные».
// КРУГ СПОР
//  симбиотическая сущность — на самой плитке прорастают грибы: по верхнему краю, сперва крупные, потом мелочь; под ними она
//    чуть просела. Вздохнула вместе с ними, замерла на полном вдохе и медленно выдохнула: из-под каждой шляпки посыпались светлые
//    споры. Грибы ушли в плитку: теперь они внутри неё.
//  распространение спор — плитка выбросила дождевик; он лопнул вдалеке, и споры встали кубом над плитками; пыль осела на их верхние
//    кромки. Куб потянуло обратно в плитку: он теперь её.
// КРУГ ДИКОГО ОГНЯ
//  дух дикого огня (после броска) — огонь обежал плитку по краю с двух сторон, встретился наверху, и оттуда выскочил дух с рогами из
//    ветвей; бежит, следы горят, и в каждом поднимается росток.
//  пылающее возрождение — плитка осыпалась пеплом; дух огня ныряет в кучку пепла и весь в неё уходит; пепел раскалился, и плитка
//    встаёт из него на огненных крыльях. На ней остался зелёный росток.
// Лечение в облике, бальзам, ореол спор и прижигающее пламя играют в окне броска: druid-rolls.js.

import { bearSign, hawkSign } from './signs.js';
import { part, mix, inn, out, both, rnd, clamp, press, shove } from '../kit.js';
import { tug } from '../holds/world.js';
import { foe, some } from '../holds/first.js';
import { card, other } from '../ways.js';
import { often, timed, times } from './circle1-draw.js';
import { bearSpirit, faithfulPack, hawkHelp, hawkSpirit, unicornSpirit } from './beasts1.js';
import { visit } from './trace.js';
import { at, bough, creature, flame, hash, ink, poly, pop, print, puffball, shroom, sprout, TAU, thread, wildfire } from './druid-draw.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {import('../ways.js').Way} Way */
/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
/** Доля пути внутри отрезка времени. @param {number} t @param {number[]} span */
const over = (t, [a, b]) => part(t, a, b);
/** Поднялось и опустилось: 0 → 1 на a…b, 1 → 0 на c…d. @param {number} t @param {number} a @param {number} b @param {number} c @param {number} d */
const swell = (t, a, b, c, d) => both(part(t, a, b)) * (1 - both(part(t, c, d)));
/** Остальные плитки. @param {World} w @param {Tile[]} skip */
const rest = (w, ...skip) => w.list.filter((p) => p.el !== w.me.el && !skip.some((s) => s.el === p.el)).map((p) => p.el);
/** Элемент едет по формуле f от T0 до T1; в конце он дома. @param {World} w @param {Element} el @param {number} T0 @param {number} T1 @param {(t: number) => Keyframe} f @param {number} [n] */
const ride = (w, el, T0, T1, f, n = 24) => w.S.move(el, [...Array.from({ length: n }, (_, i) => f(mix(T0, T1, i / n))), { transform: 'none', filter: 'none' }], { delay: T0, duration: T1 - T0, easing: 'linear' });
/** Сколько места над плиткой, но не больше need. @param {World} w @param {number} need */
const above = (w, need) => clamp(w.me.t - w.view.t - 4, need * .55, need);
/** Соседи по удалению от плитки. @param {World} w @param {number} far @param {Tile[]} skip */
const near = (w, far, ...skip) => w.list.filter((p) => p.el !== w.me.el && card(p) && !skip.some((s) => s.el === p.el)).map((p) => ({ p, d: Math.hypot(p.x - w.me.x, p.y - w.me.y) })).filter((x) => x.d < far).sort((a, b) => a.d - b.d);
/** Контур плитки. @param {G} g @param {Tile} p @param {number} [d] */
const frame = (g, p, d = 0) => { g.beginPath(); g.roundRect(p.l - d, p.t - d, p.w + d * 2, p.h + d * 2, 9 + d); };
/** Рисовать так, будто это стоит за плитками ps: сами они вырезаны. @param {World} w @param {G} g @param {Tile[]} ps @param {() => void} f */
const behind = (w, g, ps, f) => { const v = w.view; g.save(); g.beginPath(); g.rect(v.l - 60, v.t - 60, v.w + 120, v.h + 120); for (const p of ps) g.roundRect(p.l, p.t, p.w, p.h, 9); g.clip('evenodd'); f(); g.restore(); };
/** Пыль из-под того, что встало на лист. @param {World} w @param {number} x @param {number} y @param {number} W @param {number} n */
const dust = (w, x, y, W, n) => { for (let i = n; i--;) { const s = i % 2 ? 1 : -1; w.F.puff('dust', x + s * W * rnd(.2, .5), y, s * rnd(30, 150), rnd(-40, 0), 4 * w.k, rnd(9, 17) * w.k, rnd(.25, .45), { a: .75 }); } };
/** Крошки во все стороны. @param {World} w @param {number} x @param {number} y @param {number} n @param {string} ramp @param {number} v @param {any} [p] */
const burst = (w, x, y, n, ramp, v, p) => { for (let i = n; i--;) { const a = rnd(0, TAU), s = rnd(.2, 1) * v; w.F.spark(x, y, Math.cos(a) * s, Math.sin(a) * s, ramp, { life: rnd(.2, .5), ...p }); } };
/** Один раз за сцену. */
const once = () => { const done = new Set(); return (/** @type {string} */ id, /** @type {() => void} */ f) => { if (!done.has(id)) { done.add(id); f(); } }; };
/** Кусок ветви от a к b с прогибом h в сторону. @param {P} a @param {P} b @param {number} h @returns {(q: number) => P} */
const bow = (a, b, h) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return (q) => [a[0] + dx * q + dy / L * h * Math.sin(q * Math.PI), a[1] + dy * q - dx / L * h * Math.sin(q * Math.PI)]; };
/** Дорога от плитки к плитке по щелям, живая, без углов: вдоль просвета между рядами, потом к краю второй. s — номер нити: у каждой своя кривизна. @param {Tile} a @param {Tile} b @param {number} s @returns {(q: number) => P} */
const crawl = (a, b, s) => {
  const j = hash(s * 7.3) - .5, m = s % 2 ? 1 : -1, down = b.y > a.y ? 1 : -1, side = b.x - a.x, gap = Math.abs(side) > b.w * .5 ? (side > 0 ? Math.max(b.l - 12, a.x) : Math.min(b.l + b.w + 12, a.x)) : (m > 0 ? b.l + b.w + 11 : b.l - 11), into = gap < b.x ? b.l + 2 : b.l + b.w - 2, under = gap > a.l + 6 && gap < a.l + a.w - 6;
  const x0 = under ? gap : gap > a.x ? a.l + a.w - 2 : a.l + 2, y0 = under ? (down > 0 ? a.t + a.h - 2 : a.t + 2) : a.y + j * a.h * .5, y1 = b.y + j * b.h * .55, g = gap + j * 13, flat = Math.abs(y1 - y0) < 26;
  const way = /** @type {P[]} */ (flat && Math.abs(side) > b.w * .5 ? [[x0, y0], [mix(x0, into, .35), y0 + m * 9], [mix(x0, into, .7), y1 - m * 8], [into, y1]] : [[x0, y0], [g + j * 14, mix(y0, y1, .16)], [g - m * 7, mix(y0, y1, .38)], [g + m * 6, mix(y0, y1, .63)], [g - m * 4, mix(y0, y1, .86)], [into, y1]]), n = way.length - 1;
  return (q) => { const u = clamp(q, 0, .9999) * n, i = Math.floor(u), f = u - i, A = way[Math.max(0, i - 1)], B = way[i], C = way[i + 1], D = way[Math.min(n, i + 2)]; return /** @type {P} */ ([0, 1].map((k) => .5 * (2 * B[k] + (C[k] - A[k]) * f + (2 * A[k] - 5 * B[k] + 4 * C[k] - D[k]) * f * f + (3 * B[k] - A[k] - 3 * C[k] + D[k]) * f ** 3) + Math.sin(q * 19 + s + k) * 1.3)); };
};
/** Вкладка «Призванные», если она на виду. @param {World} w */
const tabOf = (w) => { const n = /** @type {HTMLElement | null} */ (w.S.app.querySelector('.tab[data-tab="summon"]')); return n && n.getClientRects().length ? { n, p: w.S.at(n) } : null; };
/**
 * Бегун по верхам плиток: вышел из своей, пробежал по соседям и прыгнул во вкладку. Вернёт, где он сейчас. @param {World} w
 * @param {{s: number, T0: number, hop: number, wait: number, arc: number, steps?: number}} o s рост; hop прыжок; wait стоит на плитке; arc высота прыжка
 */
function runner(w, { s, T0, hop, wait, arc, steps = 2 }) {
  const { me, view: v } = w, goal = tabOf(w), room = w.list.filter((p) => p.el !== me.el && card(p) && p.t - v.t > s * 1.1), stops = [me];
  for (let i = 0; i < steps; i++) { const a = stops[stops.length - 1], g = goal?.p || { x: v.x, y: v.t + v.h }, b = room.filter((p) => !stops.includes(p)).sort((x, y) => { const f = (/** @type {Tile} */ p) => Math.abs(Math.hypot(p.x - a.x, p.y - a.y) - 125) + Math.hypot(p.x - g.x, p.y - g.y) * .14; return f(x) - f(y); })[0]; if (b) stops.push(b); }
  const at0 = (/** @type {number} */ i) => T0 + i * (hop + wait), JUMP = at0(stops.length - 1) + wait, END = JUMP + 300, last = stops[stops.length - 1];
  return { stops, at: at0, JUMP, END, goal,
    /** @param {number} t @returns {{x: number, y: number, z: number, q: number, dir: number, i: number, u: number}} q — доля прыжка, 0 — стоит; dir — куда смотрит; u — мс на этой плитке */
    pos(t) {
      if (t >= JUMP) { const q = part(t, JUMP, END), gx = goal ? goal.p.x : last.x, gy = goal ? goal.p.t + goal.p.h * .55 : last.t + s; return { x: mix(last.x, gx, q), y: mix(last.t, gy, inn(q, 1.7)) - Math.sin(q * Math.PI) * arc * 1.5, z: goal ? mix(1, .5, inn(q)) : 1 - q, q, dir: Math.sign(gx - last.x) || 1, i: stops.length - 1, u: 0 }; }
      const i = clamp(Math.floor((t - T0) / (hop + wait)), 0, stops.length - 1), u = t - at0(i), a = stops[i], b = stops[i + 1] || a, q = part(u, wait, wait + hop), dir = Math.sign(b.x - a.x) || Math.sign((goal?.p.x || v.x) - a.x) || 1;
      return { x: mix(a.x, b.x, q), y: mix(a.t, b.t, q) - Math.sin(q * Math.PI) * arc, z: 1, q, dir, i, u };
    } };
}
/** Во вкладку прыгнули: она просела. @param {World} w @param {ReturnType<typeof tabOf>} goal @param {string} ramp */
const entered = (w, goal, ramp) => { if (!goal) return; press(w.S, goal.n, 1.4); burst(w, goal.p.x, goal.p.t + 12, 18, ramp, 210); };

// ── ДРУИД ──

/** @type {Way} */
export const wildCompanion = timed((w) => {
  const { S, F, hi: g, me, k } = w, id = String([w.opts?.creature].flat()[0] || 'cat'), draw = creature(id, 'fey'), s = 54 * k, SHAKE = [0, 380], FORM = [240, 560], run = runner(w, { s, T0: 640, hop: 190, wait: 90, arc: 46 * k }), Y = me.t - s * .5, do1 = once();
  // капли росы: откуда слетели, как разлетелись и где им место в звере
  const dew = Array.from({ length: Math.round(64 * w.f) }, (_, i) => { const q = hash(i), side = i % 4, x0 = side < 2 ? me.l + me.w * q : side === 2 ? me.l : me.l + me.w, y0 = side < 2 ? (side ? me.t : me.t + me.h) : me.t + me.h * q, a = Math.atan2(y0 - me.y, x0 - me.x) + rnd(-.5, .5), d = rnd(26, 86) * k, b = rnd(0, TAU), r = Math.sqrt(Math.random()) * s * .42; return { T: rnd(30, 260), x0, y0, x1: x0 + Math.cos(a) * d, y1: y0 + Math.sin(a) * d - 14 * k, x2: me.x + Math.cos(b) * r, y2: Y + Math.sin(b) * r, r: rnd(1.4, 3.4) * k }; });
  const marks = /** @type {{x: number, y: number, a: number, t: number}[]} */ ([]);
  return { ms: run.END + 170, begin() {
    ride(w, me.el, SHAKE[0], SHAKE[1], (t) => { const q = over(t, SHAKE), z = Math.sin(q * Math.PI) ** .7; return { transform: `rotate(${(Math.sin(t / 15) * 4.6 * z).toFixed(2)}deg) scale(${(1 + .05 * z).toFixed(3)}, ${(1 - .06 * z).toFixed(3)})` }; }, 48);
  }, step(t) {
    for (const d of dew) { // роса: слетела дугой, повисла, собралась
      if (t < d.T || t > FORM[1] + 60) continue; const q = out(part(t, d.T, d.T + 170), 2), z = both(part(t, FORM[0] + d.T * .3, FORM[1])), x = mix(mix(d.x0, d.x1, q), d.x2, z), y = mix(mix(d.y0, d.y1, q), d.y2, z); g.globalAlpha = 1 - part(t, FORM[1] - 40, FORM[1] + 60); g.fillStyle = '#eafff0'; g.beginPath(); g.arc(x, y, d.r, 0, TAU); g.fill(); g.fillStyle = 'rgba(128, 232, 176, .4)'; g.beginPath(); g.arc(x, y, d.r * 2.3, 0, TAU); g.fill(); g.globalAlpha = 1;
    }
    for (const m of marks) { const q = part(t, m.t, m.t + 620); if (q >= 1) continue; g.globalAlpha = 1 - inn(q); print(g, m.x, m.y, 10 * k, m.a, '#c8ffd4'); g.globalAlpha = 1; }
    if (t > FORM[0] + 120 && t < run.END) {
      const p = run.pos(Math.max(t, run.at(0))), born = both(part(t, FORM[0] + 120, FORM[1])), sq = t < run.JUMP && p.q === 0 ? Math.sin(part(p.u, 0, 90) * Math.PI) : 0, y = p.y - s * .5 * p.z * (1 - .2 * sq);
      F.light(g, p.x, y, s * .85 * p.z, .32 * born, '160, 255, 190'); g.globalAlpha = born;
      draw(g, p.x, y, s * p.z * (.8 + .2 * born), ['#ffffff', '#b6f5c0', '#46b089'], p.q ? -p.dir * (1 - 2 * p.q) * .32 : 0, 1 + .1 * sq, 1 - .18 * sq); g.globalAlpha = 1;
      if (t > FORM[1] && often(.6)) F.spark(p.x + rnd(-s, s) * .4, y + rnd(-s, s) * .4, rnd(-30, 30), rnd(-30, 30), 'leaf', { life: rnd(.25, .5), fall: 40 });
    }
    run.stops.forEach((p, i) => { if (i && t >= run.at(i)) do1('s' + i, () => { tug(S, p.el, 0, 5, 190, i % 2 ? 1.6 : -1.6); const a = i % 2 ? .5 : -.4; for (const j of [-1, 1]) marks.push({ x: p.x + j * 11 * k, y: p.t + p.h * .42 + j * 5 * k, a, t }); }); });
    if (t >= run.END) do1('in', () => entered(w, run.goal, 'leaf'));
  } };
});

// ── КРУГ СНОВ ──
const MOONFIRE = ['#3f6fd0', '#93c6ff', '#e4f3ff', '#ffffff'];

/** @type {Way} */
export const hearth = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, H = above(w, 88 * k), R = Math.min(me.w * .5 + 92 * k, v.w * .47), base = me.t + me.h + 26 * k, top = me.t - H, CX = clamp(me.x, v.l + R * .8, v.l + v.w - R * .8), UP = [210, 760], BACK = [1180, 1500], ms = 1560, camp = near(w, R * 1.25), do1 = once();
  return { ms, begin() {
    camp.forEach(({ p, d }, i) => ride(w, p.el, 260 + i * 25, ms - 40, (t) => { const q = swell(t, 260 + i * 25, 560 + i * 25, 1180, ms - 60), n = 9 * k * q; return { transform: `translate(${((me.x - p.x) / d * n).toFixed(1)}px, ${((me.y - p.y) / d * n).toFixed(1)}px) scale(${(1 - .025 * q + .012 * q * Math.sin(t / 190 + i)).toFixed(3)})`, filter: `brightness(${(1 - .34 * q).toFixed(2)}) saturate(${(1 - .3 * q).toFixed(2)})` }; }, 34));
  }, step(t) {
    const lit = out(part(t, 30, 260), 2) * (1 - inn(over(t, BACK), 1.6)), grow = both(over(t, UP)), fold = both(over(t, BACK)), shut = part(t, UP[1] - 120, UP[1] + 60);
    // свет стоит кругом, пока шатёр не сомкнулся; потом не выходит за ветви
    if (lit > 0) { const br = 1 + .05 * Math.sin(t / 70); F.light(lo, me.x, me.t - 14 * k, mix(R * 1.7, R * .92, shut) * br * Math.max(.2, 1 - fold), .5 * lit, '176, 206, 255'); }
    if (grow > 0) for (const m of [-1, 1]) { // ветви с двух сторон: снизу, вокруг лагеря, к вершине
      const P = (/** @type {number} */ z) => (/** @type {number} */ q) => { const a = mix(0, 1.62, q), x = CX + m * (R * z) * Math.cos(a), y = mix(base, top + (1 - z) * 34 * k, Math.sin(Math.min(a, 1.57)) ** .9); return /** @type {P} */ ([mix(x, me.x, fold), mix(y, me.y, fold)]); };
      bough(g, P(1), grow, 13 * k * (1 - .7 * fold), 16 * k * (1 - .8 * fold), 15, t); bough(g, P(.84), clamp(grow * 1.12 - .12), 8 * k * (1 - .7 * fold), 14 * k * (1 - .8 * fold), 13, t + 400, ['#3f7f46', '#5fa04a', '#2f6a4a']);
    }
    if (lit > .02) for (const [dx, h, d] of [[-13, .62, 90], [13, .7, 300], [0, 1, 0]]) { const z = lit * (h + .06 * Math.sin(t / 55 + d)); at(g, me.x + dx * k * lit, me.t + 5 * k, 0, 1, 1, () => flame(g, 12 * k * z, 48 * k * z, t + d, MOONFIRE)); }
    if (t < BACK[0] && often(.35 * lit)) F.spark(me.x + rnd(-14, 14) * k, me.t - rnd(6, 40) * k, rnd(-16, 16), rnd(-70, -30), 'mana', { fall: -30, life: rnd(.4, .8) });
    if (t >= UP[1]) do1('shut', () => { for (let i = 12; i--;) F.shard(me.x + rnd(-40, 40) * k, top + rnd(0, 12), rnd(-60, 60), rnd(10, 60), rnd(2, 4) * k, ['#7fbf5a', '#3f7f46', '#c8ec9a'], { life: rnd(.5, .9) }); });
    if (t >= BACK[1]) do1('in', () => { press(S, me.el, .7); burst(w, me.x, me.y, 16, 'mana', 140); });
  } };
});

/** @type {Way} */
export const pathOther = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, p = other(w, 90), far = w.list.filter((q) => q.el !== me.el && q.el !== p.el && card(q)).sort((a, b) => Math.hypot(b.x - p.x, b.y - p.y) - Math.hypot(a.x - p.x, a.y - p.y))[0] || me;
  // куда идёт: в сторону середины поля; вышла из дальней арки той же стороной
  const dir = p.x <= v.x ? 1 : -1, TOUCH = 130, IN = [400, 690], OUT = [720, 1010], LOOK = 1150, HOME = [1170, 1500], GONE = [1010, 1420], H = p.h * .5 + 34 * k, ax = dir > 0 ? p.l + p.w + 4 : p.l - 4, bx = clamp(far.x - dir * p.w * .5, v.l + 14 * k, v.l + v.w - 14 * k), by = far.y, X = bx + dir * p.w * .5 - p.x, Yd = by - p.y, do1 = once();
  /** Арка из ветвей, узкая: стоит к нам ребром. sides — какую половину рисуем. @param {number} x @param {number} y @param {number} grow @param {number} sag @param {number} t @param {number[]} sides */
  const arch = (x, y, grow, sag, t, sides) => { g.globalAlpha = 1 - inn(sag, 3); for (const m of sides) bough(g, (u) => [x + m * Math.sin(.12 + u * 2.95) * 19 * k * (1 - .4 * sag) + Math.sin(u * 13 + m) * 1.6 * k, mix(y + H * Math.cos(u * Math.PI), y + H, sag * .9)], grow, 10 * k * (1 - .5 * sag), 14 * k, 13, t + m * 300, ['#5fa04a', '#7fbf5a', '#b9d86a', '#3f7f46'], sag); g.globalAlpha = 1; };
  return { ms: 1540, begin() {
    const d = Math.hypot(p.x - me.x, p.y - me.y) || 1, tx = (p.x - me.x) / d * 13 * k, ty = (p.y - me.y) / d * 13 * k;
    S.move(me.el, [{ transform: 'none' }, { transform: `translate(${tx}px, ${ty}px) scale(1.03)`, offset: .4, easing: 'ease-out' }, { transform: 'none' }], { duration: TOUCH * 2.4, easing: 'ease-in' });
    // одна плитка, один путь: ушла в арку по край, вышла из дальней, прыжком домой
    const n = 74, f = (/** @type {number} */ t) => {
      if (t < TOUCH + 170) { const z = Math.sin(part(t, TOUCH, TOUCH + 170) * Math.PI) * 7 * k; return { transform: `translate(${((p.x - me.x) / d * z).toFixed(1)}px, ${((p.y - me.y) / d * z).toFixed(1)}px)`, clipPath: 'inset(-6px)', zIndex: 6 }; }
      if (t < OUT[0]) { const q = both(over(t, IN)), c = Math.max(0, q * (p.w + 10) - 4); return { transform: `translate(${(dir * q * (p.w + 10)).toFixed(1)}px, 0)`, clipPath: dir > 0 ? `inset(-6px ${c.toFixed(1)}px -6px -6px)` : `inset(-6px -6px -6px ${c.toFixed(1)}px)`, zIndex: 6 }; }
      const q = both(over(t, OUT)), c = (1 - q) * (p.w + 6), out1 = X - dir * (1 - q) * (p.w + 6), h = both(over(t, HOME)), look = Math.sin(part(t, OUT[1], LOOK) * TAU) * 4;
      return { transform: `translate(${mix(out1, 0, h).toFixed(1)}px, ${(mix(Yd, 0, h) - Math.sin(h * Math.PI) * 54 * k).toFixed(1)}px) rotate(${(look * (1 - h) - dir * 7 * Math.sin(h * TAU)).toFixed(2)}deg) scale(${(1 + .1 * Math.sin(h * Math.PI)).toFixed(3)})`, clipPath: dir > 0 ? `inset(-6px -6px -6px ${(c > .5 ? c : -6).toFixed(1)}px)` : `inset(-6px ${(c > .5 ? c : -6).toFixed(1)}px -6px -6px)`, zIndex: 6 };
    };
    S.move(p.el, [...Array.from({ length: n }, (_, i) => f(mix(TOUCH, HOME[1], i / n))), { transform: 'none', clipPath: 'inset(-6px)', zIndex: 6 }], { delay: TOUCH, duration: HOME[1] - TOUCH, easing: 'linear' });
    if (far !== me) S.move(far.el, [{ transform: 'none', filter: 'none' }, { transform: 'scale(.9)', filter: 'brightness(.6)', offset: .25 }, { transform: 'scale(.9)', filter: 'brightness(.6)', offset: .7 }, { transform: 'none', filter: 'none' }], { delay: OUT[0] - 100, duration: 640, easing: 'ease-in-out' });
  }, step(t) {
    const ga = both(part(t, 150, 420)), gb = both(part(t, 480, 730)), sa = both(part(t, 760, 1120)), sb = both(over(t, GONE));
    if (ga > .3 && sa < .6) F.light(lo, ax, p.y, 58 * k, .5 * (ga - .3) * (1 - sa), '190, 255, 190'); if (gb > .3 && sb < .6) F.light(lo, bx, by, 58 * k, .5 * (gb - .3) * (1 - sb), '190, 255, 190');
    // дальняя половина арки за плиткой, ближняя перед ней: рисуем обе поверх, но дальняя гаснет там, где идёт плитка
    behind(w, g, t > IN[0] && t < OUT[0] ? [{ ...p, l: p.l + (dir > 0 ? 0 : -40), w: p.w + 40 }] : [], () => arch(ax, p.y, ga, sa, t, [-dir])); arch(ax, p.y, ga, sa, t, [dir]);
    behind(w, g, t > OUT[0] && t < HOME[0] ? [{ ...p, l: bx - (dir > 0 ? 0 : p.w), t: by - p.h / 2 }] : [], () => arch(bx, by, gb, sb, t, [dir])); arch(bx, by, gb, sb, t, [-dir]);
    if (t > IN[0] && t < IN[1]) for (let i = times(1.3); i--;) F.spark(ax, p.y + rnd(-.5, .5) * p.h, dir * rnd(-90, 20), rnd(-50, 30), 'leaf', { life: rnd(.25, .5), fall: 80 });
    if (t > OUT[0] && t < OUT[1]) for (let i = times(1.3); i--;) F.spark(bx, by + rnd(-.5, .5) * p.h, dir * rnd(-20, 110), rnd(-50, 30), 'leaf', { life: rnd(.25, .5), fall: 80 });
    if (t >= HOME[1] - 10) do1('land', () => { press(S, p.el, .8); dust(w, p.x, p.t + p.h, p.w, 10); shove(S, p, { push: 6, far: 90, list: rest(w, p) }); });
  } };
});

// ── КРУГ ПАСТУХА ──






// ── КРУГ СПОР ──
const CAP = ['#7d5aa6', '#e7d0fa', '#e9e2d0'];

/** @type {Way} */
export const symbiotic = timed((w) => {
  const { S, F, hi: g, me, k } = w, D = Math.max(0, 74 * k - me.t), up = D ? 58 * k : above(w, 58 * k), IN = [1420, 1900], OFF = [2420, 2860], SINK = [2860, 3180], END = 3300, do1 = once();
  // грибы встают прямо на плитке: по всему верхнему краю, каждый в свой час, от крупного к мелким
  const n = clamp(Math.round(me.w / (22 * k)), 5, 12), caps = Array.from({ length: n }, (_, i) => { const u = (i + .5 + (hash(i + 3) - .5) * .7) / n, big = hash(i * 3 + 5); return { x: me.l + me.w * (.04 + .92 * u), y: me.t + 3 * k, a: (u - .5) * .55 + (hash(i + 21) - .5) * .3, h: Math.min(up, mix(19, 50, big ** 1.4) * k), T: (D ? 380 : 160) + (1 - big) * (D ? 620 : 760) + hash(i + 40) * 120, s: i }; });
  caps.sort((a, b) => b.h - a.h);
  /** У верхнего края экрана грибам негде расти: строка «Действует» сначала опускается, а в конце возвращается. @param {number} t */
  const down = (t) => D * both(part(t, 40, 480)) * (1 - both(part(t, SINK[0] + 120, END - 20)));
  /** Один вздох на всех: набрали воздуха, замерли, выдохнули. @param {number} t */
  const breath = (t) => both(over(t, IN)) * (1 - both(over(t, OFF)));
  return { ms: END, begin() {
    ride(w, me.el, 60, END - 20, (t) => { const load = both(part(t, 160, 1200)) * (1 - both(over(t, SINK))), b = breath(t), h = Math.sin(part(t, SINK[1] - 80, END - 20) * Math.PI); return { transform: `translateY(${(down(t) + 4 * load - 3 * b + 3 * h).toFixed(1)}px) scale(${(1 + .045 * b).toFixed(3)}, ${(1 - .03 * load + .13 * b - .05 * h).toFixed(3)})`, filter: `brightness(${(1 + .22 * b + .15 * h).toFixed(2)})`, zIndex: 5 }; }, 90);
  }, step(t) {
    const b = breath(t), gone = both(over(t, SINK)), load = both(part(t, 160, 1200)) * (1 - gone), dy = down(t), out1 = part(t, OFF[0], OFF[0] + 320);
    if (b > 0) F.light(g, me.x, me.t + dy, me.w * .75, .34 * b, '214, 240, 150');
    for (const c of caps) {
      const z = part(t, c.T, c.T + 420) * (1 - gone); if (z <= 0) continue; const sway = Math.sin(t / 420 + c.s) * .05 * (1 - gone), swellUp = 1 + .2 * b + .05 * Math.sin(part(t, OFF[0], OFF[1]) * Math.PI);
      at(g, c.x, c.y + dy + 4 * load - 6 * b, c.a * .55 + sway, swellUp, swellUp, () => shroom(g, c.h, z, c.a * .5, CAP));
      do1('up' + c.s, () => { for (let i = 4; i--;) F.puff('dust', c.x, c.y + dy, rnd(-26, 26), rnd(-30, 0), 2 * k, rnd(6, 10) * k, rnd(.3, .5), { a: .5 }); });
      if (out1 > 0 && out1 < 1) for (let i = times(.34); i--;) { // выдох: споры сыплются из-под каждой шляпки и плывут прочь
        const X = c.x + Math.sin(c.a) * c.h * 1.1 + rnd(-.4, .4) * c.h, Y = c.y + dy - Math.cos(c.a) * c.h * .95, a = Math.atan2(Y - me.y - dy, X - me.x) + rnd(-.5, .5), z1 = rnd(40, 170) * Math.sqrt(w.f); F.dot('s', X, Y, Math.cos(a) * z1, Math.sin(a) * z1 * .8 - 14, { ramp: [[.35, '#fbffd8'], [.7, '#d5ea8c'], [1, '#8fae58']], r: rnd(1, 2.3), len: .003, fall: 14, drag: 1.9, life: rnd(.8, 1.5) }); if (i % 2 === 0 && often(.5)) F.puff('sick', X, Y, Math.cos(a) * z1 * .6, Math.sin(a) * z1 * .5 - 10, 5 * k, rnd(16, 28) * k, rnd(.6, 1), { a: .26 }); }
    }
    if (t >= OFF[0] + 40) do1('puff', () => shove(S, me, { push: 6, far: 130, ms: 460, list: rest(w) }));
  } };
});

/** @type {Way} */
export const infestation = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, room = near(w, 400).filter((x) => x.p.t - v.t > 74 * k).sort((a, b) => Math.abs(a.d - 125) - Math.abs(b.d - 125))[0], p = room?.p || foe(w, 125), s = 64 * k, FALL = 170, CRAWL = [120, 460], UP = [600, 640, 760, 800, 930], WALK = [980, 1290], GO = 1300, goal = tabOf(w), dir = goal ? Math.sign(goal.p.x - p.x) || 1 : 1, do1 = once();
  // тот, кто поселился в теле: его не видно, только тяжёлые подошвы, что волочатся по плиткам, и споры за ним
  const V = visit(w), END = V.leave('boot', GO + 170, { from: p, n: 2, dt: 420, r: 1.15, deep: .9, m: 'sick', ramp: 'leaf' }), walk = V.play(Math.max(END, 2700));
  const f1 = crawl(me, p, 1), f2 = crawl(me, p, 2), caps = Array.from({ length: 7 }, (_, i) => ({ x: p.l + p.w * (.1 + i * .133), h: (15 + 13 * hash(i + 3)) * k, a: (hash(i + 20) - .5) * .6, T: 440 + hash(i + 40) * 180 }));
  // где плитка: упала, рывками встала (держится миг на каждом), заковыляла вкривь, осела домой
  const pose = (/** @type {number} */ t) => { const d = inn(part(t, 20, FALL), 1.8), j = [58, 34, 40, 14, 0], n = UP.filter((u) => t >= u).length, a = n ? mix(n > 1 ? j[n - 2] : 62, j[n - 1], out(part(t, UP[n - 1], UP[n - 1] + 34), 2)) : 62 * d, live = part(t, UP[0], UP[4]), wk = over(t, WALK), stp = wk * 3, x = dir * (Math.floor(stp) + out(stp % 1, 3)) * 9 * k * (1 - both(part(t, GO, GO + 170))), r = [0, -7, 5, -9, -5][n % 5] * (n ? 1 : 0) * (t < WALK[0] ? 1 : 0) + (wk > 0 && wk < 1 ? (Math.floor(stp) % 2 ? 6 : -8) * (1 - (stp % 1) * .4) : 0) - 5 * (wk >= 1 ? 1 - both(part(t, GO, GO + 170)) : 0); return { a, x, r, live, grey: d * (1 - both(part(t, GO + 60, GO + 240))) }; };
  return { ms: walk.ms, begin() {
    walk.begin?.(); S.move(me.el, [{ transform: 'none' }, { transform: 'translateY(4px) scale(.98, .9)', offset: .4 }, { transform: 'none' }], { delay: 90, duration: 260, easing: 'ease-in-out' });
    ride(w, p.el, 20, GO + 250, (t) => { const q = pose(t); return { transform: `perspective(300px) translate(${q.x.toFixed(1)}px, ${(q.a * .1).toFixed(1)}px) rotateX(${q.a.toFixed(1)}deg) rotate(${q.r.toFixed(1)}deg)`, filter: `grayscale(${q.grey.toFixed(2)}) brightness(${(1 - .4 * q.grey * (1 - q.live * .5)).toFixed(2)})` }; }, 96);
  }, step(t) {
    if (t >= FALL) do1('fall', () => { dust(w, p.x, p.t + p.h, p.w, 12); shove(S, p, { push: 6, far: 100, list: rest(w, p) }); });
    const back = both(part(t, 940, 1240)); w.gaps(lo, () => { for (const [f, d] of /** @type {[(q: number) => P, number][]} */ ([[f1, 0], [f2, 70]])) { const z = both(part(t, CRAWL[0] + d, CRAWL[1] + d)) * (1 - back); if (z > .01) thread(lo, f, z, 2.2 * k, d + 3, Math.min(1, z * 4)); } });
    const q = pose(t), gone = both(part(t, GO - 40, GO + 120)), top = p.t + p.h * (.5 - .5 * Math.cos(q.a * Math.PI / 180)) + q.a * .1;
    if (t > 430 && gone < 1) for (const c of caps) { const z = part(t, c.T, c.T + 170), b = q.r * Math.PI / 180; if (z > 0) at(g, p.x + q.x, p.y, b, 1, 1, () => at(g, c.x - p.x, top - p.y + 2 * k, 0, 1, 1, () => shroom(g, c.h, z, c.a + Math.sin(t / 60 + c.x) * .06, CAP, gone))); }
    for (const [i, u] of UP.entries()) if (t >= u) do1('j' + i, () => { for (let n = 7; n--;) F.spark(p.x + rnd(-.5, .5) * p.w, p.t, rnd(-70, 70), rnd(-120, -20), 'leaf', { life: rnd(.3, .6), len: .003, r: rnd(.8, 1.6) }); });
    walk.step(t, 0);
  } };
});

/** @type {Way} */
export const spreading = timed((w) => {
  const { S, F, hi: g, me, view: v, k } = w, A = Math.min(150 * k, v.w * .4, v.h * .34), p = foe(w, 150), X = clamp(p.x + (p.x < v.x ? p.w * .3 : -p.w * .3), v.l + A * .5 + 6, v.l + v.w - A * .5 - 20), Y = clamp(p.y, v.t + A * .62, v.t + v.h - A * .56), D = A * .2, FLY = [120, 440], OPEN = [440, 640], PULL = [1080, 1480], r = 15 * k, do1 = once();
  const under = w.list.filter((q) => q.el !== me.el && card(q) && q.l < X + A / 2 && q.l + q.w > X - A / 2 && q.t < Y + A / 2 && q.t + q.h > Y - A / 2);
  // споры стоят в кубе: у каждой своё место, дрейф и свой срок ухода
  const mote = Array.from({ length: Math.round(230 * Math.min(1.4, w.f)) }, (_, i) => { const e = i < 150, z = Math.random(); let u = rnd(-.5, .5), h = rnd(-.5, .5); if (e) { const c = [-.5, .5]; if (i % 3 === 0) u = c[(i / 3 | 0) % 2]; else if (i % 3 === 1) h = c[(i / 3 | 0) % 2]; else { u = c[(i / 3 | 0) % 2]; h = c[(i / 6 | 0) % 2]; } } return { u, h, z: e && i % 3 < 2 ? (i / 7 | 0) % 2 : z, r: (e ? rnd(1, 1.9) : rnd(1.2, 3)) * k, p: rnd(0, TAU), d: rnd(0, 1), c: i % 5 ? (i % 2 ? '#dcecae' : '#b7cf86') : '#f7ffe0' }; });
  const place = (/** @type {{u: number, h: number, z: number}} */ m) => /** @type {P} */ ([X + m.u * A + (m.z - .5) * D * 2 * .7, Y + m.h * A - (m.z - .5) * D * 2 * .5]);
  return { ms: 1540, begin() {
    S.move(me.el, [{ transform: 'none' }, { transform: 'translateY(4px) scale(1.03, .82)', offset: .5 }, { transform: 'translateY(-6px) scale(.97, 1.14)', offset: .72 }, { transform: 'none' }], { duration: 250, easing: 'ease-in-out' });
    for (const q of under) ride(w, q.el, OPEN[0] + 40, PULL[1], (t) => { const z = swell(t, OPEN[0] + 40, OPEN[0] + 260, PULL[0] + 60, PULL[1] - 40); return { transform: `translateY(${(3 * z).toFixed(1)}px)`, filter: `sepia(${(.5 * z).toFixed(2)}) brightness(${(1 - .16 * z).toFixed(2)}) hue-rotate(${(24 * z).toFixed(0)}deg)` }; }, 24);
  }, step(t) {
    if (t > 105 && t < FLY[1]) { const q = over(t, FLY), x = mix(me.x, X, q), y = mix(me.t, Y, q) - Math.sin(q * Math.PI) * 66 * k; at(g, x, y, 0, 1, 1, () => puffball(g, r * (1 + .3 * Math.sin(q * Math.PI)), q * 5, 0)); if (often(.7)) F.puff('sick', x, y, rnd(-14, 14), rnd(-14, 14), 4 * k, 12 * k, .35, { a: .3 }); }
    if (t >= OPEN[0]) do1('pop', () => { for (let i = 9; i--;) { const a = i / 9 * TAU; F.shard(X, Y, Math.cos(a) * rnd(90, 230), Math.sin(a) * rnd(90, 230), rnd(3, 6) * k, ['#f3ead0', '#a8997c', '#ffffff'], { life: rnd(.4, .7) }); } shove(S, { x: X, y: Y }, { push: 9, far: 120, list: rest(w) }); });
    if (t < OPEN[0]) return;
    const o = out(over(t, OPEN), 2.2), a = Math.min(1, o * 2) * (1 - part(t, PULL[1] - 40, PULL[1] + 40));
    // мглистое тело куба и его грани: граница видна, но она из пыли
    const body = o * (1 - both(part(t, PULL[0], PULL[0] + 220))); if (body > .02) { const h = A / 2 * o, d = D * o; g.globalAlpha = body; const l = g.createRadialGradient(X, Y, 0, X, Y, h * 1.25); l.addColorStop(0, 'rgba(176, 200, 120, .3)'); l.addColorStop(.55, 'rgba(176, 200, 120, .2)'); l.addColorStop(1, 'rgba(176, 200, 120, 0)'); g.fillStyle = l; g.fillRect(X - h * 1.3, Y - h * 1.3, h * 2.6, h * 2.6); // рёбра из пыли: мягкая кайма, без резанного края
      const c = (/** @type {number} */ u, /** @type {number} */ v, /** @type {number} */ z) => [X + u * h + z * d * .7, Y + v * h - z * d * .5]; g.lineCap = 'round'; for (const [lw, al] of [[9, .07], [4, .13]]) { g.strokeStyle = `rgba(214, 232, 160, ${al})`; g.lineWidth = lw * k; for (const z of [-1, 1]) { poly(g, [c(-1, -1, z), c(1, -1, z), c(1, 1, z), c(-1, 1, z)], true); g.stroke(); } for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { poly(g, [c(u, v, -1), c(u, v, 1)]); g.stroke(); } }
      g.globalAlpha = 1; }
    for (const m of mote) { const [x1, y1] = place(m), q = inn(part(t, PULL[0] + m.d * 170, PULL[0] + 210 + m.d * 170), 1.9), x = mix(mix(X, x1, o) + Math.sin(t / 240 + m.p) * 3 * k, me.x + m.u * me.w * .6, q), y = mix(mix(Y, y1, o) + Math.cos(t / 280 + m.p) * 3 * k, me.y + m.h * me.h * .5, q); if (q >= 1) continue; g.globalAlpha = a * (m.z > .5 ? .7 : .95); g.fillStyle = m.c; g.beginPath(); g.arc(x, y, m.r * (1 - .4 * q), 0, TAU); g.fill(); } g.globalAlpha = 1;
    // пыль легла на верхние кромки
    const lay = both(part(t, 640, 940)) * (1 - both(part(t, PULL[0] + 40, PULL[0] + 280))); if (lay > .02) for (const q of under) { const l = Math.max(q.l + 5, X - A / 2), R = Math.min(q.l + q.w - 5, X + A / 2); if (R - l < 10) continue; g.beginPath(); g.moveTo(l, q.t + 2); for (let i = 0; i <= 12; i++) { const u = i / 12; g.lineTo(mix(l, R, u), q.t + 1 - (3 + 3 * hash(i + q.l)) * k * lay * Math.sin(u * Math.PI) ** .5); } g.closePath(); ink(g, '#cfe09a', 1, 'rgba(70, 84, 40, .7)'); }
    if (t >= PULL[1] - 60) do1('in', () => { press(S, me.el, .7); burst(w, me.x, me.y, 16, 'leaf', 130); });
  } };
});

// ── КРУГ ДИКОГО ОГНЯ ──

/** Точка на краю плитки: от нижней середины вверх; m — сторона, q 0…1. @param {Tile} p @param {number} m @param {number} q @returns {P} */
const rim = (p, m, q) => { const W = p.w / 2, L = W * 2 + p.h; let d = q * L; if (d < W) return [p.x + m * d, p.t + p.h]; d -= W; if (d < p.h) return [p.x + m * W, p.t + p.h - d]; return [p.x + m * (W - (d - p.h)), p.t]; };

/** @type {Way} */
export const wildfireSpirit = timed((w) => {
  const { S, F, lo, hi: g, me, k } = w, s = 60 * k, RING = [40, 760], run = runner(w, { s, T0: 1180, hop: 380, wait: 280, arc: 50 * k }), do1 = once(), marks = /** @type {{x: number, y: number, t: number}[]} */ ([]);
  return { ms: Math.max(run.END + 520, 2900), begin() {
    ride(w, me.el, 0, 1200, (t) => { const q = over(t, RING), j = Math.sin(part(t, 760, 960) * Math.PI); return { transform: `translateY(${(5 * j).toFixed(1)}px) scale(${(1 + .03 * Math.sin(q * Math.PI)).toFixed(3)}, ${(1 - .1 * j).toFixed(3)})`, filter: `brightness(${(1 + .4 * swell(t, 160, 760, 860, 1180)).toFixed(2)})` }; }, 40);
  }, step(t) {
    const q = both(over(t, RING)), fade = 1 - part(t, 800, 1180);
    if (t < 1180) for (const m of [-1, 1]) { // две головы огня, за ними стоит пламя
      const N = 16; for (let i = 0; i < N; i++) { const u = i / N; if (u > q) continue; const [x, y] = rim(me, m, u), z = fade * clamp((q - u) * 6) * (.55 + .45 * hash(i * 3 + m)); if (z > .04) at(g, x, y + 2, 0, 1, 1, () => flame(g, 6.4 * k * z, 25 * k * z, t + i * 90, ['#c2401a', '#f58a2c', '#ffd15c'])); }
      if (q < 1) { const [x, y] = rim(me, m, q); F.light(g, x, y, 24 * k, .8, '255, 190, 90'); for (let i = times(1.6); i--;) F.spark(x, y, rnd(-90, 90), rnd(-140, 10), 'fire', { life: rnd(.2, .45) }); }
    }
    for (const m of marks) { // след горит, потом в нём росток
      const a = 1 - part(t, m.t + 120, m.t + 520), up = part(t, m.t + 300, m.t + 760), end = 1 - part(t, m.t + 1300, m.t + 1560); if (end <= 0) continue; g.globalAlpha = end; if (a > 0) at(g, m.x, m.y, 0, 1, 1, () => flame(g, 6 * k * a, 19 * k * a, t + m.x, ['#c2401a', '#f58a2c', '#ffd15c'])); F.light(lo, m.x, m.y, 15 * k, .5 * a, '255, 180, 90'); sprout(g, m.x, m.y + 2, 15 * k, up); g.globalAlpha = 1;
    }
    if (t > 740 && t < run.END) {
      const p = run.pos(Math.max(t, run.at(0))), born = pop(part(t, 740, 1080)), sq = p.q === 0 ? Math.sin(part(p.u, 0, 150) * Math.PI) : 0, lean = p.q ? -p.dir * .34 * Math.sin(p.q * Math.PI) : 0;
      F.light(lo, p.x, p.y - s * .4, s * 1.1 * p.z, .42 * born, '255, 176, 84'); at(g, p.x, p.y + 3, 0, p.z * (1 + .16 * sq), p.z * born * (1 - .2 * sq), () => { for (const [x, h, z] of [[-15, .56, 160], [14, .64, 420], [0, 1.06, 0]]) at(g, x * k, 0, 0, 1, 1, () => flame(g, s * .27 * (.5 + .5 * h), s * h * (1 + .07 * Math.sin(t / 80 + z)), t * .8 + z, ['#c2401a', '#f58a2c', '#ffd15c', '#fff6cf'], lean)); });
      if (often(.9)) F.spark(p.x + rnd(-.3, .3) * s, p.y - s * rnd(.2, 1), rnd(-40, 40), rnd(-120, -30), 'fire', { fall: -80, life: rnd(.25, .55) });
    }
    run.stops.forEach((p, i) => { if (i && t >= run.at(i)) do1('s' + i, () => { tug(S, p.el, 0, 5, 190, i % 2 ? 1.5 : -1.5); for (const j of [-1, 0, 1]) marks.push({ x: p.x + j * 15 * k, y: p.t + 4 + Math.abs(j) * 3 * k, t: t + (j + 1) * 60 }); }); });
    if (t >= 760) do1('meet', () => { burst(w, me.x, me.t, 26, 'fire', 280); shove(S, { x: me.x, y: me.t }, { push: 7, far: 110, list: rest(w) }); });
    if (t >= run.END) do1('in', () => entered(w, run.goal, 'fire'));
  } };
});

/** @type {Way} */
export const revival = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, ASH = [20, 420], DIVE = [360, 640], GLOW = [640, 860], UP = [860, 1090], HOLD = 1330, LAND = 1480, s = 62 * k, floor = me.t + me.h, x0 = me.x + (me.x < v.x ? 1 : -1) * Math.min(150 * k, v.w * .3), y0 = v.t - s * 1.4, H = 34 * k, do1 = once(); let was = 0;
  const heap = Array.from({ length: 26 }, (_, i) => ({ u: i / 25 * 2 - 1, h: hash(i) * .3 + .7 }));
  const lift = (/** @type {number} */ t) => out(over(t, UP), 1.8) * (1 - inn(part(t, HOLD, LAND), 1.8)), beat = (/** @type {number} */ t) => Math.sin(part(t, UP[0] + 60, HOLD) * TAU * 1.5);
  return { ms: 1960, begin() {
    // осыпается сверху вниз и сверху же вниз встаёт целой: пепел помнит форму
    const all = [...Array.from({ length: 110 }, (_, i) => { const t = mix(0, LAND + 130, i / 110), c = both(over(t, ASH)) * (1 - both(part(t, UP[0] - 30, UP[0] + 120))), l = lift(t), hit = Math.sin(part(t, LAND, LAND + 130) * Math.PI); return { transform: `translateY(${(-H * l - 3 * k * l * beat(t) + 5 * hit).toFixed(1)}px) scale(${(1 + .07 * l).toFixed(3)}, ${((1 + .07 * l) * (1 - .12 * hit)).toFixed(3)})`, clipPath: `inset(${c > .002 ? (c * 100).toFixed(1) + '%' : '-8px'} -8px -8px -8px)`, filter: `brightness(${(1 - .5 * both(over(t, ASH)) * (t < UP[0] ? 1 : 0) + 1.1 * (1 - part(t, UP[0], UP[1] + 160)) * (t >= UP[0] ? 1 : 0)).toFixed(2)}) saturate(${t < UP[0] ? (1 - .8 * both(over(t, ASH))).toFixed(2) : 1})`, zIndex: 5 }; }), { transform: 'none', clipPath: 'inset(-8px)', filter: 'none', zIndex: 5 }];
    S.move(me.el, all, { duration: LAND + 130, easing: 'linear' });
  }, step(t) {
    const c = both(over(t, ASH)), pile = c * (1 - both(part(t, UP[0], UP[1]))), hot = both(over(t, GLOW)), l = lift(t);
    if (c > was && c < 1) for (let i = times(5 * w.f); i--;) F.shard(me.l + rnd(0, me.w), me.t + me.h * c, rnd(-26, 26), rnd(20, 90), rnd(1, 2.8) * k, ['#c9c4c0', '#8f8a8a', '#f0ece6'], { life: rnd(.25, .5) }); was = c;
    if (pile > .01) { // кучка пепла, светлая; с духом внутри раскаляется
      const W = me.w * .46, hh = me.h * .52 * pile; F.light(lo, me.x, floor - 8, W * 1.5, .55 * hot * pile, '255, 170, 80'); g.beginPath(); g.moveTo(me.x - W, floor + 1); for (const p of heap) g.lineTo(me.x + p.u * W, floor + 1 - hh * p.h * Math.cos(p.u * 1.5) ** .8); g.lineTo(me.x + W, floor + 1); g.closePath(); const n = g.createLinearGradient(0, floor - hh, 0, floor), m1 = (/** @type {number[]} */ a, /** @type {number[]} */ b) => `rgb(${a.map((x, i) => Math.round(mix(x, b[i], hot))).join()})`; n.addColorStop(0, m1([214, 208, 204], [255, 214, 120])); n.addColorStop(1, m1([140, 134, 136], [226, 92, 34])); ink(g, n, 1.4, 'rgba(48, 34, 38, .7)');
      for (let i = 0; i < 14; i++) { const u = hash(i + 60) * 1.6 - .8, y = floor - hh * .8 * Math.cos(u * 1.5) * hash(i + 80); g.globalAlpha = (.35 + .65 * hot) * pile * (.6 + .4 * Math.sin(t / 60 + i * 2)); g.fillStyle = '#ffdf8a'; g.beginPath(); g.arc(me.x + u * W, y, (1.3 + hash(i) * 1.4) * k, 0, TAU); g.fill(); } g.globalAlpha = 1;
    }
    if (t > DIVE[0] && t < DIVE[1] + 60) { // дух летит в пепел и весь в него уходит
      const q = inn(over(t, DIVE), 1.5), x = mix(x0, me.x, q), y = mix(y0, floor - 4, q), a = Math.atan2(me.x - x0, -(floor - y0)) , into = part(t, DIVE[1] - 40, DIVE[1] + 60); F.light(g, x, y, s * 1.1, .5 * (1 - into), '255, 180, 90'); at(g, x, y, a + Math.PI, 1 - .4 * into, 1.15 * (1 - into), () => { g.translate(0, s * .2); wildfire(g, s, t, 0, 1); }); for (let i = times(2.4); i--;) F.spark(x + rnd(-10, 10), y - s * .5, rnd(-60, 60), rnd(-160, -20), 'fire', { life: rnd(.25, .5) });
    }
    if (t >= DIVE[1]) do1('hit', () => { for (let i = 16; i--;) F.puff('dust', me.x + rnd(-.4, .4) * me.w, floor - 6, rnd(-150, 150), rnd(-120, -10), 5 * k, rnd(12, 24) * k, rnd(.3, .6), { a: .7 }); shove(S, { x: me.x, y: floor }, { push: 9, far: 130, list: rest(w) }); });
    const open = out(part(t, UP[0], UP[1]), 2) * (1 - both(part(t, HOLD + 30, LAND + 60))); // крылья огня: взмах, взмах, сложились
    if (open > .02) { const y = me.y - H * l; F.light(lo, me.x, y, me.w * .9, .5 * open, '255, 176, 84'); for (const m of [-1, 1]) { const N = 7, b = beat(t); for (let i = N - 1; i >= 0; i--) { const q = i / (N - 1), a = m * mix(1.95, .5, q) + m * b * .24 * (1 - q * .4), L = (84 - 30 * Math.abs(q - .35)) * k * open; at(g, me.x + m * me.w * .46, y + me.h * .1, a * mix(.3, 1, open), 1, 1, () => flame(g, 10.5 * k * open, L, t + i * 70, i % 2 ? ['#b8391a', '#f58a2c', '#ffd15c'] : ['#d9531e', '#ffb03e', '#fff0b0'], -m * .1)); } } for (let i = times(2.2 * open); i--;) F.spark(me.x + rnd(-.8, .8) * me.w, y + rnd(-10, 30), rnd(-60, 60), rnd(20, 120), 'fire', { life: rnd(.3, .6) }); }
    if (t >= UP[0]) do1('rise', () => { burst(w, me.x, floor - 8, 30, 'fire', 330); shove(S, me, { push: 11, far: 170, list: rest(w) }); });
    if (t >= LAND) do1('land', () => { dust(w, me.x, floor, me.w, 12); shove(S, me, { push: 7, far: 110, list: rest(w) }); });
    const gr = part(t, LAND - 40, LAND + 170) * (1 - both(part(t, 1800, 1940))); sprout(g, me.x, me.t + 3 + (t < LAND ? -H * l : 0), 22 * k, gr); // росток на новой жизни
  } };
});

/** @type {Record<string, [Way, number]>} */
export const WAYS = {
  'wild-companion': [wildCompanion, 1900], 'hearth-of-moonlight-and-shadow': [hearth, 1640], 'hidden-paths-other': [pathOther, 1640],
  'spirit-totem-bear': [bearSign, 3640], 'spirit-totem-hawk': [hawkSign, 3440], 'spirit-totem-unicorn': [unicornSpirit, 3340], 'spirit-totem-hawk-aid': [hawkHelp, 2380], 'faithful-summons': [faithfulPack, 3660],
  'symbiotic-entity': [symbiotic, 3340], 'fungal-infestation': [infestation, 3400], 'spreading-spores': [spreading, 1660],
  'summon-wildfire-spirit': [wildfireSpirit, 3400], 'blazing-revival': [revival, 2020],
};
