// ГОСТЬ, КОТОРОГО НЕ ВИДНО. Зверя, духа и скакуна мы не рисуем: видно только то, что они делают с листом.
// Алексей 2026-12-27: «Ты не умеешь рисовать… чаще всего на животных», «придумывать так, чтобы без рисунков этих животных»;
// образцы «только след и вес» (медведь, ястреб, волк) одобрены.
//
// ЗАКОНЫ
//  • Плитка — земля под гостем: наступил, и она просела со своей стороны, вскинулась, качнулась и встала (weigh).
//  • След — прозрачная вмятина в плитке и едет вместе с ней: тень у верхней стенки, свет у нижней, слово под следом читается.
//  • Дыхание, ветер, пыль, перо появляются там, где у гостя пасть, крыло, лапа.
//  • Не спешить: каждое дело занимает своё место во времени, между ними гость стоит.
// Силы на одну плитку складываются (push), поэтому она может разом оседать под лапой и дрожать от рыка.

import { both, clamp, inn, mix, part, press, rnd } from '../kit.js';
import { coat } from '../holds/first.js';
import { card } from '../ways.js';
import { often, plume, times } from './circle1-draw.js';

/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {CanvasRenderingContext2D} G */
/** Сдвиг плитки: x, y, поворот r, наклон от нас rx, прибавка к размеру sx, sy, к яркости b, к цвету c. @typedef {{x?: number, y?: number, r?: number, rx?: number, sx?: number, sy?: number, b?: number, c?: number}} Pose */
/** Кто оставил след. @typedef {'bear' | 'wolf' | 'cat' | 'hoof' | 'split' | 'bird' | 'claw' | 'boot'} Foot */

const TAU = Math.PI * 2;
/** Поднялось и опало за отрезок. @param {number} t @param {number} a @param {number} b */
export const hump = (t, a, b) => Math.sin(part(t, a, b) * Math.PI);
/** Поднялось на a…b, держится, опустилось на c…d. @param {number} t @param {number} a @param {number} b @param {number} c @param {number} d */
export const hold = (t, a, b, c, d) => both(part(t, a, b)) * (1 - both(part(t, c, d)));
/** Тяжесть легла на плитку и отпустила. @param {number} u мс от удара */
export const weigh = (u) => (u < 0 ? 0 : Math.exp(-u / 150) * Math.cos(u / 52));
/** Контур плитки. @param {G} g @param {Tile} p @param {number} [d] */
const frame = (g, p, d = 0) => { g.beginPath(); g.roundRect(p.l - d, p.t - d, p.w + d * 2, p.h + d * 2, 9 + d); };

/** Чей след по имени существа. @param {string} [id] @returns {Foot} */
export const footOf = (id = '') => (/bear/.test(id) ? 'bear' : /horse|pony|mule|steed|pegasus|unicorn|camel/.test(id) ? 'hoof' : /deer|elk|goat|boar|aurochs|ox|bull|satyr|peryton|rhino/.test(id) ? 'split' : /hawk|eagle|owl|raven|vulture|bat|stirge|beak|quetz|pteran|sky|air|bird/.test(id) ? 'bird' : /cat|panther|lion|tiger|weasel|rat|badger/.test(id) ? 'cat' : /drag|drake|griff|saur|croc|lizard|frog|toad/.test(id) ? 'claw' : 'wolf');
/** Рост следа, в точках. @type {Record<Foot, number>} */
const SIZE = { bear: 21, wolf: 14, cat: 11.5, hoof: 14.5, split: 14, bird: 15, claw: 21, boot: 16 };

/** Подушки, пальцы и когти следа в клетке от −1 до 1, носком вверх. @param {G} g @param {Foot} kind */
function shape(g, kind) {
  g.beginPath();
  const kite = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ a, /** @type {number} */ L, /** @type {number} */ b) => { const c = Math.cos(a - Math.PI / 2), s = Math.sin(a - Math.PI / 2); g.moveTo(x - s * b * .6, y + c * b * .6); g.quadraticCurveTo(x + c * L * .5 - s * b, y + s * L * .5 + c * b, x + c * L, y + s * L); g.quadraticCurveTo(x + c * L * .5 + s * b, y + s * L * .5 - c * b, x + s * b * .6, y - c * b * .6); g.closePath(); };
  if (kind === 'hoof') { g.arc(0, 0, .78, Math.PI * .74, Math.PI * 2.26); g.quadraticCurveTo(.36, .78, .3, .56); g.arc(0, 0, .46, Math.PI * 2.24, Math.PI * .76, true); g.quadraticCurveTo(-.36, .78, -.56, .54); g.closePath(); return; }
  if (kind === 'split') { for (const s of [-1, 1]) { g.moveTo(s * .08, .72); g.bezierCurveTo(s * .06, .1, s * .1, -.5, s * .24, -.92); g.bezierCurveTo(s * .74, -.5, s * .84, .2, s * .56, .7); g.quadraticCurveTo(s * .3, .92, s * .08, .72); } return; }
  if (kind === 'bird') { for (const [a, L] of [[-.62, 1], [0, 1.15], [.62, 1], [Math.PI, .62]]) kite(0, .15, a, L, .13); return; }
  if (kind === 'claw') { for (const [a, L] of [[-.66, 1.05], [0, 1.25], [.66, 1.05]]) kite(0, .1, a, L, .24); g.moveTo(.4, .34); g.ellipse(0, .34, .4, .3, 0, 0, TAU); return; }
  if (kind === 'boot') { g.moveTo(.36, -.36); g.bezierCurveTo(.38, .1, .28, .26, 0, .26); g.bezierCurveTo(-.28, .26, -.34, .1, -.34, -.36); g.bezierCurveTo(-.32, -.98, .32, -1.04, .36, -.36); g.moveTo(.26, .64); g.ellipse(0, .64, .26, .3, 0, 0, TAU); return; }
  const big = kind === 'bear', toes = big ? [[-.78, -.3, .2, .27], [-.42, -.66, .22, .3], [0, -.8, .23, .31], [.42, -.66, .22, .3], [.78, -.3, .2, .27]] : [[-.6, -.28, .22, .34], [-.23, -.72, .22, .36], [.23, -.72, .22, .36], [.6, -.28, .22, .34]];
  if (big) { g.moveTo(-.8, .3); g.bezierCurveTo(-.82, -.2, -.36, -.32, 0, -.3); g.bezierCurveTo(.36, -.32, .82, -.2, .8, .3); g.bezierCurveTo(.76, .66, .34, .5, 0, .56); g.bezierCurveTo(-.34, .5, -.76, .66, -.8, .3); } else { g.moveTo(0, -.22); g.bezierCurveTo(.3, -.2, .62, .28, .46, .5); g.bezierCurveTo(.3, .64, .14, .46, 0, .46); g.bezierCurveTo(-.14, .46, -.3, .64, -.46, .5); g.bezierCurveTo(-.62, .28, -.3, -.2, 0, -.22); }
  for (const [X, Y, w, h] of toes) { g.moveTo(X + w, Y); g.ellipse(X, Y, w, h, X * .4, 0, TAU); }
  if (kind !== 'cat') for (const [X, Y, , h] of toes) { const cy = Y - h - (big ? .26 : .14), cx = X * 1.12; g.moveTo(cx - .05, cy + .12); g.quadraticCurveTo(cx, cy - .14, cx + .05, cy + .12); }
}
/** @type {Map<string, HTMLCanvasElement>} */
const PRINTS = new Map();
/** @param {G} g @param {Foot} kind @param {number} dpr @param {string} [rgb] */
function print(g, kind, dpr, rgb) {
  if (rgb) { g.save(); g.shadowColor = `rgb(${rgb})`; g.shadowBlur = 9 * dpr; shape(g, kind); g.fillStyle = `rgba(${rgb}, .5)`; g.fill(); g.restore(); } else { shape(g, kind); g.fillStyle = 'rgba(10, 7, 15, .34)'; g.fill(); }
  g.save(); shape(g, kind); g.clip(); g.lineWidth = .2; g.strokeStyle = rgb ? 'rgba(14, 9, 22, .5)' : 'rgba(5, 3, 9, .62)'; g.translate(0, -.05); shape(g, kind); g.stroke(); g.restore();
  g.translate(0, .045); shape(g, kind); g.lineWidth = .05; g.strokeStyle = rgb ? `rgba(${rgb}, 1)` : 'rgba(255, 232, 196, .72)'; g.stroke();
}
/** Вмятина: q — сколько ещё видно; rgb — чем светится, если гость из света. @param {G} g @param {Foot} kind @param {number} x @param {number} y @param {number} r @param {number} a @param {number} q @param {string} [rgb] */
export function dent(g, kind, x, y, r, a, q, rgb) {
  if (q <= 0 || r <= 0) return;
  // один и тот же след рисуется раз и дальше ложится готовым: светящихся на листе бывает два десятка
  const dpr = Math.min(3, devicePixelRatio || 1), key = `${kind}|${r.toFixed(1)}|${dpr}|${rgb || ''}`, half = r * 1.6 + 14; let c = PRINTS.get(key);
  if (!c) { c = document.createElement('canvas'); c.width = c.height = Math.ceil(half * 2 * dpr); const o = /** @type {G} */ (c.getContext('2d')); o.scale(dpr, dpr); o.translate(half, half); o.scale(r, r); print(o, kind, dpr, rgb); if (PRINTS.size > 60) PRINTS.clear(); PRINTS.set(key, c); }
  g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = q; g.drawImage(c, -half, -half, half * 2, half * 2); g.restore();
}

/**
 * Светящееся перо: рисуется раз и летит готовым. Свет вокруг каждой из пятидесяти его чёрточек, да ещё в каждом кадре, айфон не успевает.
 * @param {string} rgb @param {number} k @param {number} half полусторона куска @param {number} D точек экрана на точку листа
 */
function shining(rgb, k, half, D) {
  const key = `plume|${rgb}|${k}|${D}`; let c = PRINTS.get(key);
  if (!c) { c = document.createElement('canvas'); c.width = c.height = Math.ceil(half * 4 * D); const o = /** @type {G} */ (c.getContext('2d')); o.scale(D * 2, D * 2); o.translate(half, half); o.shadowColor = `rgb(${rgb})`; o.shadowBlur = 28; plume(o, 36 * k, 7.2 * k, -5 * k); PRINTS.set(key, c); }
  return c;
}

/** @param {World} w */
export function visit(w) {
  const { S, F, lo, hi, me, view: v, k } = w, all = w.list.filter((p) => p.el !== me.el && card(p)), by = (/** @type {Tile} */ p) => (p.el === me.el ? me.el : p.el), dist = (/** @type {{x: number, y: number}} */ p, a = me) => Math.hypot(p.x - a.x, p.y - a.y) || 1;
  /** @type {Map<HTMLElement, {T: number, ms: number, f: (q: number, u: number) => Pose}[]>} */
  const forces = new Map();
  /** @type {{T: number, f: () => void}[]} */ let later = [];
  /** @type {{a: number, b: number, f: (q: number, t: number) => void}[]} */ const shows = [];
  /** @type {{p: Tile, kind: Foot, x: number, y: number, r: number, a: number, T: number, end: number, rgb?: string}[]} */ const marks = [];
  const side = me.x < v.x ? 1 : -1, tab = /** @type {HTMLElement | null} */ (S.app.querySelector('.tab[data-tab="summon"]')), goal = tab?.getClientRects().length ? { n: tab, p: S.at(tab) } : null;
  /** Где сейчас плитка. @param {Tile} p @param {number} t */
  const pose = (p, t) => { const r = { x: 0, y: 0, r: 0, rx: 0, sx: 0, sy: 0, b: 0, c: 0 }; for (const m of forces.get(by(p)) || []) if (t >= m.T && t < m.T + m.ms) { const q = m.f((t - m.T) / m.ms, t - m.T); for (const n of /** @type {(keyof typeof r)[]} */ (Object.keys(q))) r[n] += q[n] || 0; } return r; };
  const V = {
    all, side, goal, dist, pose,
    /** Силу на плитку: q — доля, u — мс от T. @param {Tile} p @param {number} T @param {number} ms @param {(q: number, u: number) => Pose} f */
    push(p, T, ms, f) { const el = by(p); if (!forces.has(el)) forces.set(el, []); forces.get(el)?.push({ T, ms, f }); },
    /** Один раз в миг T. @param {number} T @param {() => void} f */
    at(T, f) { later.push({ T, f }); },
    /** Рисовать от a до b. @param {number} a @param {number} b @param {(q: number, t: number) => void} f */
    show(a, b, f) { shows.push({ a, b, f }); },
    /** Рисовать на самой плитке: ноль в её середине, холст едет вместе с ней; clip — не вылезать за край. @param {Tile} p @param {number} t @param {() => void} f @param {boolean} [clip] @param {G} [g] */
    on(p, t, f, clip = true, g = hi) { const q = pose(p, t); g.save(); g.translate(p.x + q.x, p.y + q.y); g.rotate(q.r * Math.PI / 180); g.scale(1 + q.sx, 1 + q.sy); if (clip) { g.beginPath(); g.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 9); g.clip(); } f(); g.restore(); },
    /** Пыль из-под того, что встало. @param {number} x @param {number} y @param {number} W @param {number} n @param {string} [m] */
    dust(x, y, W, n, m = 'dust') { for (let i = n; i--;) { const s = i % 2 ? 1 : -1; F.puff(m, x + s * W * rnd(.2, .5), y, s * rnd(30, 150), rnd(-40, 0), 4 * k, rnd(9, 17) * k, rnd(.3, .5), { a: .7 }); } },
    /** Крошки во все стороны. @param {number} x @param {number} y @param {number} n @param {string} ramp @param {number} s @param {any} [o] */
    burst(x, y, n, ramp, s, o) { for (let i = n; i--;) { const a = rnd(0, TAU), z = rnd(.2, 1) * s; F.spark(x, y, Math.cos(a) * z, Math.sin(a) * z, ramp, { life: rnd(.25, .6), ...o }); } },
    /** Волна по листу от точки: соседи подаются и возвращаются. @param {number} T @param {{x: number, y: number}} c @param {number} pow @param {Tile[]} [skip] @param {number} [far] */
    wave(T, c, pow, skip = [], far = 130) { for (const p of all) { if (skip.some((s) => s.el === p.el)) continue; const d = dist(p, /** @type {any} */ (c)), f = pow * Math.exp(-d / (far * k)), dx = (p.x - c.x) / d, dy = (p.y - c.y) / d; if (f > .6) V.push(p, T + d * .35, 420, (q) => { const z = Math.sin(q * Math.PI * 1.5) * (1 - q) * 1.4; return { x: dx * f * z, y: dy * f * z }; }); } },
    /** Лист подпрыгнул: тяжёлое упало. @param {number} T @param {{x: number, y: number}} c @param {number} [pow] */
    jump(T, c, pow = 1) { for (const p of all) { const d = dist(p, /** @type {any} */ (c)), h = 2300 * pow / (110 + d) * k, s = p.x < c.x ? -1 : 1; V.push(p, T + d * .35, 380, (q) => { const z = q < .7 ? Math.sin(q / .7 * Math.PI) : -.14 * Math.sin((q - .7) / .3 * Math.PI); return { y: -h * z, r: s * 2.2 * pow * z }; }); } },
    /** Рык: плитки дрожат и подаются прочь. @param {number} T @param {number} ms @param {number} [pow] @param {{x: number, y: number}} [c] */
    roar(T, ms, pow = 1, c = me) { for (const p of all) { const d = dist(p, /** @type {any} */ (c)); if (d > 330 * k) continue; const m = 9 * pow * Math.exp(-d / (190 * k)), dx = (p.x - c.x) / d, dy = (p.y - c.y) / d; V.push(p, T + d * .4, ms, (q, u) => { const e = Math.sin(q * Math.PI) ** .6, j = Math.sin(u / 8.5) * m * .28; return { x: (dx * m + j) * e, y: dy * m * e }; }); } V.push(me, T, ms, (q, u) => ({ x: Math.sin(u / 8) * 1.5 * Math.sin(q * Math.PI) * pow })); },
    /** Пар из ноздрей: он стоит здесь и дышит. @param {number} T @param {number} x @param {number} y @param {number} dir @param {number} [n] @param {string} [m] */
    breath(T, x, y, dir, n = 2, m = 'fog') { V.show(T, T + 120, () => { for (let i = times(n); i--;) for (const s of [-1, 1]) F.puff(m, x + s * 6 * k, y, s * rnd(20, 60) + dir * rnd(40, 110), rnd(20, 90), 3 * k, rnd(12, 20) * k, rnd(.45, .75), { a: .45 }); }); },
    /** Крик виден клубами во все стороны. @param {number} T @param {number} ms @param {number} x @param {number} y @param {string} [m] */
    shout(T, ms, x, y, m = 'snd') { V.show(T, T + ms, () => { for (let i = times(3); i--;) { const a = rnd(0, TAU), s = rnd(190, 500) * k; F.puff(m, x + Math.cos(a) * 12 * k, y + Math.sin(a) * 8 * k, Math.cos(a) * s, Math.sin(a) * s * .8, 7 * k, rnd(20, 38) * k, rnd(.3, .5), { a: .4 }); } }); },
    /**
     * Наступил: вмятина в точке x, y от середины плитки (доли полуширины и полувысоты), плитка просела этой стороной.
     * @param {Foot} kind @param {Tile} p @param {number} x @param {number} y @param {number} a @param {number} T @param {number} [stay] сколько след виден @param {{r?: number, deep?: number, rgb?: string, m?: string}} [o]
     */
    step(kind, p, x, y, a, T, stay = 900, { r = 1, deep = 1, rgb, m } = {}) {
      const R = Math.min(SIZE[kind] * r * k, p.h * .46);
      marks.push({ p, kind, x: x * p.w / 2, y: y * Math.max(0, p.h / 2 - R * .8), r: R, a, T, end: T + stay, rgb });
      V.push(p, T, 560, (_, u) => { const q = weigh(u) * deep * SIZE[kind] / 21; return { y: 9 * q * k, r: x * 5 * q, sx: -.02 * q, sy: -.09 * Math.max(0, q) }; });
      if (deep) V.at(T, () => V.dust(p.x + x * p.w / 2, p.t + p.h * .92, R * 2.4, Math.round(4 + 5 * deep * SIZE[kind] / 21), m));
    },
    /** Дорога к плитке to (по умолчанию к своей) издалека: до n чужих плиток. @param {number} n @param {Tile} [to] @returns {Tile[]} */
    road(n, to = me) { const l = all.filter((p) => p.el !== to.el && dist(p, to) < 340 * k && dist(p, to) > 40).sort((a, b) => dist(b, to) - dist(a, to)); return [...new Set(Array.from({ length: n }, (_, i) => l[Math.floor(l.length * i / n)]).filter(Boolean))]; },
    /** Дорога от плитки ко вкладке «Призванные» (нет её — к нижнему краю). @param {number} n @param {Tile} [from] @returns {Tile[]} */
    away(n, from = me) { const c = goal?.p || { x: v.x, y: v.t + v.h }, d0 = Math.hypot(from.x - c.x, from.y - c.y), l = all.filter((p) => p.el !== from.el && dist(p, from) > 40 && Math.hypot(p.x - c.x, p.y - c.y) < d0 - 24).sort((a, b) => Math.hypot(b.x - c.x, b.y - c.y) - Math.hypot(a.x - c.x, a.y - c.y)); return [...new Set(Array.from({ length: n }, (_, i) => l[Math.floor(l.length * (i + .5) / n)]).filter(Boolean))]; },
    /**
     * Идёт по плиткам, по паре следов на каждой. Вернёт миг, когда ступил на последнюю. @param {Foot} kind @param {Tile[]} way @param {number} T @param {number} dt @param {{r?: number, deep?: number, rgb?: string, stay?: number, last?: {x: number, y: number}, m?: string}} [o] last — куда идти с последней
     */
    walk(kind, way, T, dt, o = {}) {
      way.forEach((p, i) => { const q = way[i + 1] || o.last || (i ? { x: p.x * 2 - way[i - 1].x, y: p.y * 2 - way[i - 1].y } : { x: p.x + side * 50, y: p.y }), a = clamp(Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2, -9, 9), c = Math.cos(a), s = Math.sin(a), T0 = T + i * dt, d = kind === 'bird' ? .16 : .2; for (const m of [-1, 1]) V.step(kind, p, (c * d + s * .16) * m, s * m * .7 - c * m * .5, a, T0 + (kind === 'bird' ? 0 : m > 0 ? dt * .34 : 0), o.stay || 800, o); });
      return T + Math.max(0, way.length - 1) * dt;
    },
    /** Ушёл во вкладку «Призванные»: следы по плиткам, вкладка приняла. Вернёт миг конца. @param {Foot} kind @param {number} T @param {{from?: Tile, dt?: number, n?: number, ramp?: string, r?: number, deep?: number, rgb?: string, m?: string}} [o] */
    leave(kind, T, { from = me, dt = 210, n = 2, ramp = 'gold', ...o } = {}) { const way = V.away(n, from), E = V.walk(kind, way, T, dt, { ...o, last: goal?.p }) + (way.length ? dt : 40); V.enter(E, ramp); return E + 260; },
    /** Вкладка приняла гостя. @param {number} T @param {string} ramp */
    enter(T, ramp) { V.at(T, () => { if (!goal) return; press(S, goal.n, 1.4); V.burst(goal.p.x, goal.p.t + 12, 18, ramp, 210); }); },
    /** Пролетел низко: плитки кренятся там, где прошло крыло, ветер тянется следом. @param {number} T @param {number} ms @param {{pow?: number, rgb?: string, y?: number, m?: string, from?: number}} [o] */
    fly(T, ms, { pow = 1, rgb = '214, 238, 255', y: Y = .3, m = 'snd', from = side } = {}) {
      const path = (/** @type {number} */ q) => [v.x + from * v.w * mix(.62, -.62, q), v.t + v.h * (Y + .3 * Math.sin(q * Math.PI))];
      for (const p of all) { let best = 1e9, Q = 0; for (let i = 0; i <= 50; i++) { const [x, y] = path(i / 50), d = Math.hypot(p.x - x, p.y - y); if (d < best) { best = d; Q = i / 50; } } const f = Math.exp(-best / (120 * k)) * pow, [x, y] = path(Q), s = p.x >= x ? 1 : -1; if (f > .1) V.push(p, Math.max(0, T + Q * ms - 60), 760, (q) => { const a = Math.sin(clamp(q / .52) * Math.PI) - .4 * Math.sin(clamp((q - .52) / .48) * Math.PI); return { x: (p.x - x) / (best || 1) * 9 * f * a, y: 5 * f * a, rx: -26 * f * a, r: s * 9 * f * a, sx: -.05 * f * a, sy: -.05 * f * a }; }); void y; }
      V.show(T, T + ms, (q) => { const [x, y] = path(q); for (let i = times(3.2 * pow); i--;) F.puff(m, x + rnd(-80, 80) * k, y + rnd(-60, 60) * k, -from * rnd(120, 420), rnd(-50, 60), 5 * k, rnd(16, 34) * k, rnd(.35, .6), { a: .3 }); if (often(.8)) F.dot('s', x + rnd(-90, 90) * k, y + rnd(-60, 60) * k, -from * rnd(300, 620), rnd(-30, 40), { ramp: [[1, `rgba(${rgb}, .7)`]], r: .7, life: rnd(.25, .45), fall: 0, len: .09 }); });
    },
    /** Взмах крыльев над плиткой: воздух бьёт вниз и в стороны. @param {number} T @param {Tile} [p] @param {number} [pow] @param {string} [m] */
    flap(T, p = me, pow = 1, m = 'dust') { V.wave(T + 40, { x: p.x, y: p.t }, 14 * pow, [p], 140); V.at(T + 30, () => { for (const s of [-1, 1]) for (let j = 9; j--;) F.puff(m, p.x + s * rnd(.2, .7) * p.w, p.t - 6 * k, s * rnd(120, 380), rnd(40, 170), 6 * k, rnd(18, 32) * k, rnd(.4, .65), { a: .5 }); }); },
    /** Падает сверху: воздух расступается. @param {number} T миг касания @param {{x: number, t: number}} [p] @param {number} [slant] откуда, в точках вбок */
    dive(T, p = me, slant = 0) { V.show(T - 190, T, (q) => { const y = mix(v.t - 60, p.t, inn(q, 1.5)), L = 210 * k, up = Math.max(1, p.t - v.t + 60), X = (/** @type {number} */ Y) => p.x + slant * k * (p.t - Y) / up; for (const d of [-15, 0, 15]) { const l = hi.createLinearGradient(0, y - L, 0, y); l.addColorStop(0, 'rgba(220, 240, 255, 0)'); l.addColorStop(1, 'rgba(236, 248, 255, .8)'); hi.strokeStyle = l; hi.lineWidth = 2; hi.beginPath(); hi.moveTo(X(y - L) + d * k, y - L); hi.lineTo(X(y) + d * .4 * k, y); hi.stroke(); } }); },
    /** Когти вошли в верхний край плитки и держат, потом проколы затягиваются. @param {number} T @param {number} end @param {Tile} [p] @param {number} [dir] */
    grip(T, end, p = me, dir = side) { V.at(T, () => { V.dust(p.x, p.t + 2, p.w * .7, 12); V.burst(p.x, p.t + 4, 14, 'steel', 150); }); V.wave(T, { x: p.x, y: p.t }, 9, [p]); V.push(p, T, 520, (_, u) => ({ y: 9 * weigh(u) * k, r: dir * 3 * weigh(u), sy: -.09 * Math.max(0, weigh(u)) })); V.show(T, end + 460, (_, t) => { const a = part(t, T, T + 40) * (1 - both(part(t, end, end + 460))); V.on(p, t, () => { hi.globalAlpha = a; [-.2, -.09, .02, .21].forEach((u, i) => { const x = dir * u * p.w * .8, y = -p.h / 2, L = (i === 3 ? 11 : 19) * k; hi.beginPath(); hi.moveTo(x - 3.4 * k, y); hi.quadraticCurveTo(x - 2.4 * k, y + L * .6, x + dir * 2 * k, y + L); hi.quadraticCurveTo(x + 3.4 * k, y + L * .5, x + 3.8 * k, y); hi.closePath(); hi.fillStyle = 'rgba(8, 7, 13, .9)'; hi.fill(); hi.strokeStyle = 'rgba(214, 238, 255, .75)'; hi.lineWidth = 1; hi.stroke(); }); }, false); }); },
    /** Рвёт плитку вверх взмахами и роняет. @param {number[]} beats @param {number} drop @param {Tile} [p] @param {number} [H] @param {number} [sway] на сколько точек пронести вбок и вернуть */
    haul(beats, drop, p = me, H = 26, sway = 0) { const T = beats[0], last = drop + 150, up = Math.min(H * k, Math.max(8, p.t - v.t + 4)), lift = (/** @type {number} */ t) => beats.reduce((a, b, i) => Math.max(a, (.55 + .45 * (i + 1) / beats.length) * both(part(t, b, b + 130)) * (1 - .4 * both(part(t, b + 150, b + 330)))), 0) * (1 - inn(part(t, drop, last), 2)); V.push(p, T, last + 480 - T, (_, u) => { const t = T + u, q = lift(t), z = weigh(t - last); return { x: (q > .05 ? Math.sin(t / 21) * 1.6 * q : 0) + sway * q * Math.sin(part(t, T, last) * Math.PI), y: -up * q + 9 * z * k, rx: 26 * q, r: Math.sin(t / 95) * 1.6 * q, sx: .05 * q, sy: .05 * q - .09 * Math.max(0, z), b: .2 * q }; }); for (const b of beats) V.flap(b, p, 1); V.at(last, () => V.dust(p.x, p.t + p.h, p.w, 14)); V.wave(last, p, 8, [p]); },
    /** Перья падают, качаясь. @param {number} T @param {number} n @param {{x: number, t: number}} [p] @param {string} [rgb] подкраска */
    plumes(T, n, p = me, rgb) { for (let i = 0; i < n; i++) { const x = p.x + (i - (n - 1) / 2) * 46 * k + rnd(-10, 10), y = p.t - 26 * k - (i % 3) * 8 * k, a0 = rnd(0, TAU), z = rnd(.8, 1.15), T0 = T + i * 170; V.show(T0, T0 + 1200, (q) => { const s = Math.sin(q * 8 + a0); hi.save(); hi.globalAlpha = Math.min(1, q * 8) * (1 - inn(q, 5)); hi.translate(x + s * 26 * k, y + (q * 120 - Math.abs(s) * 9) * k * z); hi.rotate(s * .55); if (rgb) { const B = 20 * k + 16; hi.drawImage(shining(rgb, k, B, S.k), -B, -B, B * 2, B * 2); } else plume(hi, 36 * k, 7.2 * k, -5 * k); hi.restore(); }); } },
    /** Края плиток загораются волной от точки. @param {number} T @param {string} rgb @param {{x: number, y: number}} [c] @param {number} [slow] */
    spread(T, rgb, c = me, slow = 1) { const wv = w.list.filter((p) => card(p)).map((p) => ({ p, d: Math.hypot(p.x - c.x, p.y - c.y) })), Z = 1.15 * slow / w.f, far = Math.max(1, ...wv.map((x) => x.d)); V.show(T, T + far * Z + 820, (_, t) => { for (const { p, d } of wv) { const u = t - T - d * Z, a = both(part(u, 0, 130)) * (1 - both(part(u, 300, 800))); if (a > .01) V.on(p, t, () => { lo.globalAlpha = a; coat(lo, () => frame(lo, { ...p, l: -p.w / 2, t: -p.h / 2 }, 1), [[13, `rgba(${rgb}, .16)`], [7, `rgba(${rgb}, .4)`], [2.4, `rgba(${rgb}, 1)`]]); }, false, lo); } }); },
    /** Нюхает: стекло плитки запотевает в точке x (доля полуширины). @param {number} T @param {Tile} [p] @param {number} [x] */
    sniff(T, p = me, x = .6) { V.show(T, T + 1100, (_, t) => { const q = both(part(t, T, T + 160)) * (1 - part(t, T + 260, T + 1100)); V.on(p, t, () => { for (const n of [-1, 1]) { const X = x * p.w / 2 + n * 9 * k, Y = 3 * k, R = 21 * k * (.6 + .4 * q), l = hi.createRadialGradient(X, Y, 0, X, Y, R); l.addColorStop(0, `rgba(226, 236, 246, ${.5 * q})`); l.addColorStop(.6, `rgba(214, 226, 240, ${.28 * q})`); l.addColorStop(1, 'rgba(214, 226, 240, 0)'); hi.fillStyle = l; hi.fillRect(X - R, Y - R, R * 2, R * 2); } }); }); },
    /** Ткнулся носом: плитку подбросило сбоку. @param {number} T @param {Tile} [p] @param {number} [dir] @param {number} [pow] */
    nudge(T, p = me, dir = side, pow = 1) { V.push(p, T, 340, (q) => { const n = Math.sin(q * Math.PI); return { x: dir * 9 * n * pow * k, y: -4 * n * pow * k, r: dir * 4.6 * n * pow }; }); },
    /** Мокрый нос коснулся стекла: остался след, высох. @param {number} T @param {number} end @param {Tile} [p] @param {number} [x] */
    nose(T, end, p = me, x = .6) { V.show(T, end + 400, (_, t) => { const q = part(t, T, T + 40) * (1 - both(part(t, end, end + 400))); V.on(p, t, () => { const g = hi; g.globalAlpha = q; g.translate(x * p.w / 2, 3 * k); g.scale(k, k); g.beginPath(); g.moveTo(-11, -6); g.quadraticCurveTo(0, -11, 11, -6); g.quadraticCurveTo(13, 2, 4, 7); g.lineTo(0, 11); g.lineTo(-4, 7); g.quadraticCurveTo(-13, 2, -11, -6); g.closePath(); g.fillStyle = 'rgba(206, 222, 238, .3)'; g.fill(); g.fillStyle = 'rgba(18, 15, 26, .6)'; for (const n of [-1, 1]) { g.beginPath(); g.ellipse(n * 5.4, -.5, 3, 2.1, n * .5, 0, TAU); g.fill(); } g.beginPath(); g.ellipse(-2, -6.4, 4.4, .9, -.2, 0, TAU); g.fillStyle = 'rgba(255, 255, 255, .9)'; g.fill(); }); }); },
    /** Стоит на плитке: она просела и дышит вместе с ним. @param {number} T @param {number} end @param {number} [deep] @param {Tile} [p] */
    stand(T, end, deep = 1, p = me) { V.push(p, T, end - T + 160, (_, u) => { const q = both(part(u, 0, 140)) * (1 - both(part(u, end - T, end - T + 160))); return { y: (6 * deep + Math.sin(u / 210) * .9) * q * k, sx: .02 * q * deep, sy: -.06 * q * deep }; }); },
    /** Две передние лапы разом: удар, вмятины глубже. @param {Foot} kind @param {number} T @param {{p?: Tile, pow?: number, stay?: number, rgb?: string, ramp?: string, r?: number}} [o] */
    slam(kind, T, { p = me, pow = 1, stay = 560, rgb, ramp = 'gold', r = 1.12 } = {}) { V.push(p, T - 260, 260, (q) => ({ y: -5 * Math.sin(q * Math.PI) * k })); for (const s of [-1, 1]) V.step(kind, p, s * .52, 0, s * .12, T, stay, { r, deep: 1.1 * pow, rgb }); V.jump(T, p, 1.05 * pow); V.at(T, () => { for (const s of [-1, 1]) { V.dust(p.x + s * p.w * .27, p.t + p.h, 80 * k, 14); V.burst(p.x + s * p.w * .27, p.t + p.h * .7, Math.round(18 * pow), ramp, 320); } }); },
    /** Собрать сцену; tail — цвет искр, что собираются с плитки в знак сосредоточения (держится заклинание). @param {number} ms @param {string} [tail] @returns {import('../holds/world.js').Play} */
    play(ms, tail) {
      return { ms, begin() {
        for (const [el, l] of forces) {
          const a = Math.min(...l.map((m) => m.T)), b = Math.min(ms, Math.max(...l.map((m) => m.T + m.ms))), n = Math.ceil((b - a) / 18), p = /** @type {Tile} */ ({ el }); if (n < 1) continue; let lit = false;
          const kf = Array.from({ length: n }, (_, i) => { const q = pose(p, a + (b - a) * i / n); lit ||= !!(q.b || q.c); return { q, f: { transform: `${q.rx ? 'perspective(420px) ' : ''}translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px) rotate(${q.r.toFixed(2)}deg)${q.rx ? ` rotateX(${q.rx.toFixed(1)}deg)` : ''} scale(${(1 + q.sx).toFixed(3)}, ${(1 + q.sy).toFixed(3)})` } }; });
          S.move(el, [...kf.map(({ q, f }) => (lit ? { ...f, filter: `brightness(${Math.max(0, 1 + q.b).toFixed(2)}) saturate(${Math.max(0, 1 + q.c).toFixed(2)})` } : f)), { transform: 'none', ...(lit ? { filter: 'none' } : {}) }], { delay: a, duration: b - a, easing: 'linear' });
        }
      }, step(t, o) {
        if (tail && o > 0 && o < 260) for (let i = times(1.8); i--;) { const a = rnd(0, TAU), x = clamp(Math.cos(a) * 1.5, -1, 1) * me.w / 2, y = clamp(Math.sin(a) * 1.5, -1, 1) * me.h / 2; F.dot('s', me.x + x, me.y + y, x * rnd(.4, 1.4), y * rnd(.6, 2), { ramp: [[.4, '#ffffff'], [1, `rgb(${tail})`]], r: rnd(1, 2.2) * k, life: .5, fall: 0, drag: 4, to: { x: w.c.x, y: w.c.y, k: 70 } }); }
        const now = later.filter((e) => t >= e.T); if (now.length) { later = later.filter((e) => t < e.T); for (const e of now) e.f(); }
        for (const m of marks) if (t >= m.T && t < m.end + 420) V.on(m.p, t, () => dent(hi, m.kind, m.x, m.y, m.r, m.a, part(t, m.T, m.T + 40) * (1 - both(part(t, m.end - 120, m.end + 300))), m.rgb));
        for (const s of shows) if (t >= s.a && t < s.b) { hi.globalAlpha = lo.globalAlpha = 1; s.f((t - s.a) / (s.b - s.a), t); }
        hi.globalAlpha = lo.globalAlpha = 1;
      } };
    },
  };
  return V;
}
