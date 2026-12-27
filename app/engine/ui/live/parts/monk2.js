// УМЕНИЯ МОНАХА, ЧАСТЬ ВТОРАЯ (заход 3, порция 5.10): сцены на плитке. Броски: monk2-rolls.js, вещи: monk2-draw.js, материалы: monk2-mats.js.
// Закон части: у каждой традиции своё вещество. Кэнсэй: сталь и камень. Солнечная душа: свет, от которого плавится чужое железо.
// Астральное тело: нефрит с меридианами. Восходящий дракон: длинный змеиный дракон и его чешуя. Стихии: огненные змеи и живая вода.
//
// СЦЕНАРИИ (причина, носитель, контакт, материал, последствие, возврат)
//  заострённый клинок — из-за плитки выходит клинок лезвием вверх. Точило проходит по нему столько раз, сколько потрачено ци, искры летят
//    вперёд по ходу, лезвие светлеет. Сверху падает лист бумаги, сам ложится на лезвие и распадается надвое. Клинок уходит обратно.
//  солнечный щит — чужой меч бьёт в плитку сверху слева. Из-под плитки ударило солнце, жар бежит по клинку к рукояти; он белеет, стекает
//    каплями, и рукоять отбрасывает прочь.
//  руки астрального тела — из-за плитки вытягиваются две нефритовые руки, расправляются, упираются ладонями и раздвигают соседей; кулаки
//    сжались, руки ушли обратно.
//  пробуждение астрального тела — за плиткой встаёт великан из нефрита: раскрываются шесть рук, веером, пара за парой; ладони сходятся
//    перед грудью, по меридианам вспыхивает ци, и он весь уходит в плитку.
//  драконий удар — по плитке от края до края встаёт чешуя выбранной стихии, ряд за рядом. Из-за плитки выходит когтистая лапа и полосует
//    соседнюю: в разрезах остаётся стихия. Чешуя ложится гладко и становится материалом.
//  расправленные крылья — плитка разбегается, отталкивается, и над ней раскрываются прозрачные крылья: рывок, как у парашюта. Она закладывает
//    круг, не взмахнув ни разу, и садится на бегу на своё место.
//  ужасающее присутствие — из-под плитки выползает призрачный дракон, обвивает её кольцом, поднимает голову, оглядывает соседей и
//    раскрывает пасть: соседей прижимает прочь. Он уползает под плитку.
//  напугать в ауре — на плитке открывается драконий глаз. Зрачок сузился и повернулся к соседней; та застыла, побледнела и отпрянула.
//  аспект: сопротивление — дракон спит, свернувшись вокруг плитки. Сверху слева в его бок бьёт стихия, растекается по чешуе и стекает,
//    не дойдя до плитки. Он приоткрыл пасть, зевнул и убрался под плитку.
//  зубы огненной змеи — из-под плитки в обе стороны выскальзывают две огненные змеи, изгибаются и одна за другой бьют далёкую соседнюю;
//    дёрнули её к себе и втянулись обратно.
//  текущая река — вода бежит по щелям от края листа, поднимается аркой над плиткой и схватывается льдом: форма стоит. Лёд треснул,
//    снова стал водой и утёк за другой край.

import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { foe } from '../holds/first.js';
import { tug } from '../holds/world.js';
import { carry } from '../ways.js';
import { often, timed, times } from './circle1-draw.js';
import { behind, burst, css, dust, free, hill, hump, over, rest, ride, room } from './paladin-draw.js';
import { armTo, at, curve, drake, DRAKE, hash, ink, jade, JADE, katana, line, poly, run, snake, stream, TAU, veil, wash, wyrmEye } from './monk2-draw.js';

/** @typedef {import('../ways.js').Way} Way */
/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {[number, number]} P */

/** Цвет света и частиц стихии. @type {Record<string, string>} */
const RGB = { fire: '255, 140, 50', cold: '160, 222, 255', elec: '150, 180, 255', acid: '196, 226, 70', poi: '130, 196, 110' };
const kindOf = (/** @type {World} */ w) => { const v = String(w.opts?.way || w.opts?.type || ''); return RGB[v] ? v : 'fire'; };
/** Кусок пути от a до b (доли длины). @param {P[]} p @param {number} a @param {number} b */
const span = (p, a, b) => { const n = p.length - 1; return p.slice(Math.floor(clamp(a) * n), Math.ceil(clamp(b) * n) + 1); };
/** Всё, что ниже кромки плитки, не видно: вещь выходит из неё. @param {CanvasRenderingContext2D} g @param {number} m @param {number} y @param {() => void} f */
const fromTile = (g, m, y, f) => { g.save(); g.beginPath(); if (m < 0) g.rect(-9999, -9999, 19998, 9999 + y); else g.rect(-9999, y, 19998, 9999); g.clip(); f(); g.restore(); };
/** Прозрачное тело позади плитки. @param {World} w @param {number} al @param {(g: CanvasRenderingContext2D) => void} f @param {[number, number, number, number]} box */
const ghost = (w, al, f, [x, y, a, b]) => { const v = w.view, l = Math.max(x, v.l - 30), t = Math.max(y, v.t - 30), r = Math.min(x + a, v.l + v.w + 30), d = Math.min(y + b, v.t + v.h + 30); behind(w.hi, w.me, 0, () => veil(w.hi, l, t, r - l, d - t, al, f)); };

// ── КЭНСЭЙ ──

/** @type {Way} */
export const honeBlade = timed((w) => {
  const { F, hi: g, me: p, k } = w, n = clamp(Math.round(+w.opts?.n || 1), 1, 3), { m } = room(w, p, 74 * k), L = Math.min(p.w * .98, 250 * k), b = clamp(p.h * .2, 8, 13 * k), D = 205, P0 = 300, END = P0 + n * D, CUT = END + 130, BACK = END + 400, y0 = (m < 0 ? p.t : p.t + p.h) + m * (b * 1.5 + 4 * k), x0 = clamp(p.x - L * .34, w.view.l + L * .33 + 4, w.view.l + w.view.w - L - 6); let hit = false, cut = false;
  return { ms: 1480, begin() { ride(w, p.el, 0, BACK + 220, (t) => { const pull = hump(t, 40, 260), work = t > P0 && t < END ? Math.sin((t - P0) / D * Math.PI) : 0; return { transform: css(-5 * pull + 2 * work, 0, .5 * work, 1, 1 - .03 * pull) }; }, 40); }, step(t) {
    const go = out(part(t, 40, 270), 2) * (1 - inn(part(t, BACK, BACK + 210), 1.6)); if (go <= .01) return; const pass = clamp((t - P0) / D, 0, n), i = Math.min(n - 1, Math.floor(pass)), q = both(clamp(pass - i)), dir = i % 2 ? -1 : 1, keen = pass / n, drop = m * (1 - go) * (b * 3 + 6 * k);
    // клинок выходит из-за кромки, лезвием вверх
    fromTile(g, m, m < 0 ? p.t : p.t + p.h, () => at(g, x0, y0 - drop, 0, 1, -1, () => { katana(g, L, b, .2 + keen); if (keen > .3) { g.globalAlpha = keen * .8; line(g, run(12, (u) => /** @type {P} */ ([L * mix(.02, .94, u), -b * 1.7 * u * u + b * .5])), [[1.8, '#ffffff']]); g.globalAlpha = 1; } }));
    // точило
    const X = x0 + L * mix(dir > 0 ? .06 : .9, dir > 0 ? .9 : .06, q), U = clamp((X - x0) / L), Y = y0 + b * 1.7 * U * U - b * .55, on = part(t, P0 - 130, P0) * (1 - part(t, END, END + 110));
    if (on > 0) { at(g, X, Y - 7 * k - (1 - on) * 60 * k, dir * -.1, 1, 1, () => { g.globalAlpha = Math.min(1, on * 3); g.beginPath(); g.roundRect(-22 * k, -7 * k, 44 * k, 14 * k, 3); ink(g, wash(g, 0, -7 * k, 0, 7 * k, ['#c9d2d6', '#8c999f', '#55636b']), 1.7, '#1d252b'); g.beginPath(); g.roundRect(-22 * k, 2 * k, 44 * k, 5 * k, 2); g.fillStyle = '#6fa7b8'; g.fill(); g.globalAlpha = 1; });
      if (t > P0 && t < END) { for (let j = times(3 * (1 + i * .5)); j--;) F.spark(X + dir * 16 * k, Y, dir * rnd(120, 460) * Math.min(1.6, w.f), rnd(-220, 20), 'steel', { life: rnd(.18, .45) }); if (often(.5)) F.dot('d', X, Y, dir * rnd(20, 90), rnd(-60, 0), { c: ['#e8f8ff', '#8cc8dc'], r: rnd(.8, 1.8) * k, life: .4, fall: 380 }); } }
    // лист бумаги ложится на лезвие и распадается
    const px = x0 + L * .52, py = y0 + b * .46 - b * .5, W = 17 * k, H = 23 * k;
    if (t > END - 40 && t < CUT) { const z = inn(part(t, END - 40, CUT), 1.5), top = Math.max(w.view.t + 4, p.t - 130 * k); at(g, px + Math.sin(z * 7) * 9 * k * (1 - z), mix(top - H, py - H * .1, z), Math.sin(z * 9) * .4 * (1 - z), Math.max(.3, Math.abs(Math.cos(z * 5))), 1, () => { g.globalAlpha = part(t, END - 40, END + 20); g.beginPath(); g.rect(-W, -H * .5, W * 2, H); ink(g, '#f6efdd', 1.3, '#5b503e'); g.globalAlpha = 1; }); }
    if (!cut && t >= CUT) { cut = true; burst(w, px, py, 9, 'paper', 120); }
    if (t >= CUT) { const z = part(t, CUT, CUT + 380); if (z < 1) for (const s of [-1, 1]) at(g, px + s * (W * .5 + 30 * k * out(z)), py - H * .1 + 74 * k * z * z - 12 * k * Math.sin(z * Math.PI), s * z * 1.5, 1, 1 - z * .4, () => { g.globalAlpha = 1 - inn(z, 3); g.beginPath(); g.rect(-W * .5, -H * .5, W, H); ink(g, s > 0 ? '#f6efdd' : '#e9dfc8', 1.3, '#5b503e'); g.globalAlpha = 1; }); }
    if (!hit && t >= P0) { hit = true; press(w.S, p.el, .2); }
  } };
});

// ── СОЛНЕЧНАЯ ДУША ──

/** @type {Way} */
export const sunRebuke = timed((w) => {
  const { S, F, hi: g, me: p, k, view: v } = w, HIT = 260, MELT = [380, 860], OFF = 900, A = .82, C = Math.cos(A), N = Math.sin(A), L = 132 * k, b = 7.5 * k, hx = p.x - p.w * .18, hy = p.t + 3, far = Math.min(hy - v.t + 90 * k, 420 * k) / N; let hit = false, thrown = false;
  return { ms: 1260, begin() { ride(w, p.el, 0, 1240, (t) => { const d = t < HIT ? 0 : Math.exp(-(t - HIT) / 90) * Math.cos((t - HIT) / 30), s = hill(t, HIT, HIT + 60, 800, 1200); return { transform: css(C * 7 * d, N * 7 * d, 1.4 * d, 1 + .03 * s), filter: `brightness(${(1 + .45 * s).toFixed(2)})` }; }, 50); }, step(t) {
    const lit = hill(t, HIT, HIT + 110, 780, 1180), f = t < HIT ? (1 - inn(part(t, 60, HIT), 1.7)) * far : 0, heat = part(t, HIT, MELT[0] + 130), melt = both(part(t, MELT[0], MELT[1])), away = inn(part(t, OFF, 1180), 1.4) * far, X = hx - C * (f + away), Y = hy - N * (f + away);
    // солнце из-под плитки: лучи по краю, между ними просветы
    if (lit > 0) behind(g, p, 0, () => { F.light(g, p.x, p.y, p.w * .5 + 80 * k, .7 * lit, '255, 200, 96'); const M = 46; for (let i = 0; i < M; i++) { const h = hash(i), a = i / M * TAU + h * .1, q = lit * (.55 + .45 * Math.sin(t / 90 + i * 1.7)) * mix(26, 74, h) * k, x = p.x + Math.cos(a) * p.w * .5, y = p.y + Math.sin(a) * p.h * .52, z = Math.atan2((y - p.y) * 2.2, x - p.x), e = 3.6 * k; poly(g, [[x - Math.sin(z) * e, y + Math.cos(z) * e], [x + Math.cos(z) * q, y + Math.sin(z) * q], [x + Math.sin(z) * e, y - Math.cos(z) * e]], true); g.fillStyle = i % 3 ? `rgba(255, 176, 62, ${.62 * lit})` : `rgba(255, 238, 178, ${.8 * lit})`; g.fill(); } });
    if (t < 60 || t > 1190) return;
    // чужой клинок: жар идёт от острия к рукояти, остриё стекает
    const tip = L * melt * .92, bend = melt * 26 * k; at(g, X, Y, A + Math.PI, 1, 1, () => {
      const at0 = (/** @type {number} */ x) => -bend * (1 - (x - tip) / Math.max(1, L - tip)) ** 2, pts = Array.from({ length: 13 }, (_, i) => mix(tip, L, i / 12)); const l = g.createLinearGradient(tip, 0, L, 0), h = heat * 1.25; l.addColorStop(0, h > .1 ? '#fffbe0' : '#cfd7e4'); l.addColorStop(clamp(h * .45, .01, .97), h > .1 ? '#ffb13c' : '#cfd7e4'); l.addColorStop(clamp(h * .8, .02, .98), h > .1 ? '#c8461a' : '#b7c1d0'); l.addColorStop(1, '#a9b4c6');
      poly(g, [...pts.map((x, i) => /** @type {P} */ ([x, at0(x) - b * Math.min(1, (melt > 0 ? .5 : .06) + i / 4)])), ...[...pts].reverse().map((x, i) => /** @type {P} */ ([x, at0(x) + b * Math.min(1, (melt > 0 ? .5 : .06) + (12 - i) / 4)]))], true); ink(g, l, 1.8, '#1b1622'); line(g, pts.map((x) => /** @type {P} */ ([x, at0(x) - b * .1])), [[1.2, heat > .4 ? '#fff2c0' : '#f2f6fb']]);
      g.beginPath(); g.roundRect(L - 2 * k, -b * 2.6, 7 * k, b * 5.2, 2); ink(g, '#6b4a2b', 1.8, '#1b1622'); g.beginPath(); g.roundRect(L + 5 * k, -b * .7, 30 * k, b * 1.4, 3); ink(g, '#37221c', 1.8, '#1b1622'); g.beginPath(); g.arc(L + 38 * k, 0, 5.4 * k, 0, TAU); ink(g, '#8a6236', 1.8, '#1b1622'); });
    if (!hit && t >= HIT) { hit = true; shove(S, { x: hx, y: hy }, { push: 8, far: 140, list: rest(w) }); burst(w, hx, hy, 22, 'steel', 320); burst(w, hx, hy, 20, 'rad', 380); }
    if (melt > .02 && melt < 1) { const x = X + Math.cos(A + Math.PI) * tip, y = Y + Math.sin(A + Math.PI) * tip + bend * .6; for (let i = times(1.1); i--;) F.dot('d', x + rnd(-5, 5) * k, y, rnd(-26, 26), rnd(0, 60), { c: ['#fff0b0', '#ff8a24'], r: rnd(1.6, 3.8) * k, life: rnd(.35, .6), fall: 560 }); if (often(.6)) F.spark(x, y, rnd(-90, 90), rnd(-160, -20), 'fire', {}); }
    if (!thrown && t >= OFF) { thrown = true; burst(w, X - C * L, Y - N * L, 14, 'rad', 260); }
  } };
});

// ── АСТРАЛЬНОЕ ТЕЛО ──

/** @type {Way} */
export const jadeArms = timed((w) => {
  const { S, F, me: p, k, view: v } = w, s = clamp(p.h * .62, 24, 34) * k, UP = [30, 360], PUSH = 430, FIST = 720, OFF = [820, 1080], { m } = room(w, p, 90 * k); let done = false;
  const spot = [-1, 1].map((d) => { const x = p.x + d * (p.w * .5 + 62 * k), lim = d < 0 ? v.l + 30 * k : v.l + v.w - 30 * k, tight = (x - lim) * d > 0; return { d, x: tight ? lim : x, tight, y: tight ? (m < 0 ? p.t - 74 * k : p.t + p.h + 74 * k) : p.y - 18 * k, a: tight ? m * Math.PI / 2 + d * m * -.35 : d > 0 ? -.12 : Math.PI + .12 }; });
  return { ms: 1090, begin() { ride(w, p.el, 0, 1080, (t) => { const q = hill(t, 30, 300, OFF[0], OFF[1]), z = hump(t, PUSH - 40, PUSH + 160); return { transform: css(0, 0, 0, 1 + .03 * q - .05 * z, 1 + .03 * q + .05 * z), filter: `brightness(${(1 + .18 * q).toFixed(2)})` }; }, 36); }, step(t) {
    const q = over(part(t, UP[0], UP[1])) * (1 - inn(part(t, OFF[0], OFF[1]), 1.5)), palm = both(part(t, 280, PUSH)), fist = both(part(t, FIST, FIST + 90)), kick = Math.max(0, hump(t, PUSH - 60, PUSH + 180)); if (q <= .02) return;
    for (const z of spot) { const sh = /** @type {P} */ ([p.x + z.d * p.w * .24, p.y]), wx = mix(sh[0], z.x, q) - Math.cos(z.a) * s * .9 * (1 - kick * .5), wy = mix(sh[1], z.y, q) + Math.sin(q * Math.PI) * 26 * k * m - Math.sin(z.a) * s * .9; const l = armTo(sh, [wx, wy], s, z.d * -m, z.a - z.d * mix(.8, 0, palm), { curl: Math.max(mix(.7, 0, palm), fist), wide: mix(.2, .9, palm) * (1 - fist), thumb: 1 - fist }); const show = () => ghost(w, .88 * Math.min(1, q * 4), (g) => jade(g, l, t, .45 + .55 * palm), [Math.min(sh[0], z.x) - 90 * k, Math.min(sh[1], z.y) - 120 * k, Math.abs(sh[0] - z.x) + 180 * k, 280 * k]); if (z.tight) fromTile(w.hi, m, m < 0 ? p.t : p.t + p.h, show); else show(); }
    if (!done && t >= PUSH) { done = true; shove(S, p, { push: 17, far: 170, list: rest(w) }); for (const z of spot) { burst(w, z.x, z.y, 18, 'force', 240); dust(w, z.x, z.y + s * .5, 40 * k, 5); } }
    if (t < UP[1] && often(.7)) F.spark(p.x + rnd(-.5, .5) * p.w, p.y + m * p.h * .5, rnd(-60, 60), m * rnd(20, 130), 'force', { fall: 0 });
  } };
});

/** @type {Way} */
export const jadeGiant = timed((w) => {
  const { S, F, hi: g, me: p, k, view: v } = w, { m, h } = room(w, p, 188 * k), H = Math.max(120 * k, h), UP = [40, 440], FAN = [380, 760], JOIN = [900, 1080], OFF = [1180, 1470], root = m < 0 ? p.t : p.t + p.h, X = clamp(p.x, v.l + H * .5, v.l + v.w - H * .5), s = H * .15; let on = false, clap = false;
  return { ms: 1480, begin() { ride(w, p.el, 0, 1470, (t) => { const q = hill(t, 40, 400, OFF[0], OFF[1]), z = hump(t, OFF[1] - 90, OFF[1]); return { transform: css(0, 0, 0, 1 + .03 * q + .05 * z), filter: `brightness(${(1 + .2 * q + .5 * z).toFixed(2)})` }; }, 40); }, step(t) {
    const up = out(part(t, UP[0], UP[1]), 2.2) * (1 - inn(part(t, OFF[0], OFF[1]), 1.7)); if (up <= .01) return; const small = 1 - .55 * part(t, OFF[0], OFF[1]), y0 = root + (m < 0 ? (1 - up) * H : H * up), fan = [0, 1, 2].map((i) => over(part(t, FAN[0] + i * 70, FAN[0] + 220 + i * 70))), join = both(part(t, JOIN[0], JOIN[1])), ci = .35 + .65 * Math.max(join, part(t, FAN[0], FAN[1]) * .4), z = (/** @type {number} */ a) => a * H * small, tw = Math.sin(t / 260) * .04;
    // торс, шея, голова, пучок
    const body = /** @type {import('./monk2-draw.js').Bit[]} */ ([{ p: [[X, y0 + z(.05)], [X, y0 - z(.18)], [X, y0 - z(.4)]], w: [z(.3), z(.25), z(.36)] }, { p: [[X, y0 - z(.5)], [X, y0 - z(.62)]], w: [z(.1), z(.09)] }, { p: [[X, y0 - z(.71)], [X, y0 - z(.76)]], w: [z(.16), z(.17)] }, { p: [[X, y0 - z(.86)], [X, y0 - z(.9)]], w: [z(.08), z(.06)] }]);
    const arms = [0, 1, 2].flatMap((i) => [-1, 1].map((d) => { const sh = /** @type {P} */ ([X + d * z(.17), y0 - z(.46 - i * .07)]), a = [-1.05, -.35, .42][i], R = z(.4) * fan[i], open = /** @type {P} */ ([sh[0] + d * (Math.cos(a) * R + z(.05)), sh[1] + Math.sin(a) * R + z(.02) + tw * z(.4) * d]), shut = /** @type {P} */ ([X + d * z(i ? .05 : .035), y0 - z(.3 - i * .1) ]), u = i ? both(part(t, JOIN[0] + i * 40, JOIN[1] + i * 40)) : join, wr = /** @type {P} */ ([mix(open[0], shut[0], u), mix(open[1], shut[1], u)]); return armTo(sh, wr, s * small * (i ? .86 : 1), d * (i === 2 ? 1 : -1) * (1 - u) + d * u * -1, mix(d > 0 ? a : Math.PI - a, -Math.PI / 2, u), { curl: mix(.12, 0, u), wide: mix(.7, 0, u), thumb: mix(1, .1, u) }); }));
    fromTile(g, m, root, () => veil(g, X - H * 1.05, y0 - H * 1.2, H * 2.1, H * 1.4, .9 * Math.min(1, up * 3), (c) => { for (const i of join > .3 ? [4, 5, 2, 3] : [4, 5, 2, 3, 0, 1]) jade(c, arms[i], t, ci * .8); jade(c, body, t, ci);
      // лик: закрытые глаза, знак на лбу
      c.lineCap = 'round'; c.strokeStyle = JADE[0]; c.lineWidth = Math.max(1.2, z(.011)); for (const d of [-1, 1]) { c.beginPath(); c.arc(X + d * z(.036), y0 - z(.745), z(.02), .3, Math.PI - .3); c.stroke(); } c.beginPath(); c.arc(X, y0 - z(.7), z(.014), .3, Math.PI - .3); c.stroke(); c.beginPath(); c.arc(X, y0 - z(.79), z(.012) * (1 + join), 0, TAU); c.fillStyle = '#fff6cf'; c.fill(); if (join > .3) { jade(c, arms[0], t, ci); jade(c, arms[1], t, ci); } }));
    if (join > .9 && t < OFF[1]) F.light(g, X, y0 - z(.34), z(.5), .5 * (1 - part(t, OFF[0], OFF[1])), '190, 246, 232');
    if (!on && t >= FAN[0] + 200) { on = true; shove(S, { x: X, y: root }, { push: 9, far: 170, list: rest(w) }); } if (!clap && t >= JOIN[1]) { clap = true; shove(S, { x: X, y: y0 - z(.34) }, { push: 13, far: 200, list: rest(w) }); burst(w, X, y0 - z(.4), 34, 'force', 330 * Math.min(1.5, w.f), { fall: 0 }); }
    if (t > OFF[0] && often(1.4)) F.dot('s', X + rnd(-.4, .4) * H * small, y0 - rnd(0, .8) * H * small, 0, 0, { ramp: [[1, '#c8fff0']], r: rnd(.7, 1.6), life: .3, fall: 0, len: .012, to: { x: p.x, y: p.y, k: 90 } });
  } };
});

// ── ВОСХОДЯЩИЙ ДРАКОН ──

/** Лапа дракона: запястье в нуле, когти вдоль x. @param {CanvasRenderingContext2D} g @param {number} s @param {string[]} c @param {number} L */
function paw(g, s, [light, body, deep, edge], L) {
  g.lineCap = g.lineJoin = 'round'; line(g, curve([[-L, 0], [-L * .5, s * .16], [0, 0]], 6), [[s * .86, edge], [s * .72, body]]); for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-L * (.12 + i * .17), s * .02, s * .2, -1.2, 1.2); g.strokeStyle = i % 2 ? light : deep; g.lineWidth = s * .07; g.stroke(); }
  for (const [y, z] of /** @type {P[]} */ ([[-.62, .78], [-.2, 1], [.24, .98], [.64, .76]])) { const a = y * .55, x1 = Math.cos(a) * s * .72 * z, y1 = y * s * .4 + Math.sin(a) * s * .5; line(g, [[s * .08, y * s * .3], [x1 * .62, y1 * 1.12], [x1, y1]], [[s * .34, edge], [s * .24, body]]); poly(g, [[x1 - s * .04, y1 - s * .12], [x1 + Math.cos(a) * s * .62, y1 + Math.sin(a) * s * .5 + s * .1], [x1 - s * .02, y1 + s * .12]], true); ink(g, '#fff4d8', 1.5, edge); }
  g.beginPath(); g.ellipse(s * .04, 0, s * .4, s * .42, 0, 0, TAU); ink(g, body, 1.6, edge); g.beginPath(); g.arc(-s * .02, -s * .04, s * .24, -1.3, 1.1); g.strokeStyle = light; g.lineWidth = s * .08; g.stroke();
}

/** @type {Way} */
export const dragonClaw = timed((w) => {
  const { S, F, hi: g, me: p, k } = w, el = kindOf(w), c = DRAKE[el], q0 = foe(w, 125), same = q0.el === p.el, GROW = [30, 400], SWING = [500, 700], OFF = [820, 1060], R = clamp(p.h * .24, 11, 15 * k), dx = q0.x - p.x, dy = q0.y - p.y, D = Math.hypot(dx, dy) || 1, dir = dx >= 0 ? 1 : -1, s = clamp(q0.h * .62, 26, 40 * k); let hit = false, grown = false;
  const rows = Math.ceil(p.h / (R * .82)) + 1, cols = Math.ceil(p.w / (R * 1.5)) + 2, tgt = same ? { ...p, x: p.x + 90 * k, y: p.y } : q0;
  return { ms: 1360, begin() { ride(w, p.el, 0, 1080, (t) => { const j = t < GROW[1] ? Math.sin(t / 17) * .9 : 0, z = hump(t, SWING[0] - 90, SWING[1] + 60); return { transform: css(j + dx / D * 9 * z, dy / D * 9 * z, dir * 1.5 * z) }; }, 44); if (!same) ride(w, q0.el, SWING[0] + 60, SWING[0] + 520, (t) => { const u = t - SWING[0] - 60, d = Math.exp(-u / 110) * Math.cos(u / 34); return { transform: css(dir * 9 * d, 5 * d, dir * 2.4 * d) }; }, 26); }, step(t) {
    // чешуя: ряд за рядом от края
    const flat = part(t, OFF[0], OFF[1]); if (flat < 1) { g.save(); g.beginPath(); g.roundRect(p.l, p.t, p.w, p.h, 9); g.clip(); g.globalAlpha = 1 - inn(flat, 1.5); for (let j = rows; j--;) for (let i = -1; i < cols; i++) { const x = p.l + (i + (j % 2 ? .5 : 0)) * R * 1.5 + R * .4, y = p.t + j * R * .82, u = dir > 0 ? (x - p.l) / p.w : 1 - (x - p.l) / p.w, z = over(part(t, GROW[0] + clamp(u) * 230 + j * 12, GROW[0] + clamp(u) * 230 + j * 12 + 130)); if (z <= 0) continue; at(g, x, y, 0, z, z * mix(1, .8, flat), () => { g.beginPath(); g.moveTo(-R * .8, -R * .2); g.quadraticCurveTo(-R * .85, R * .7, 0, R * 1.05); g.quadraticCurveTo(R * .85, R * .7, R * .8, -R * .2); g.closePath(); ink(g, wash(g, 0, -R * .3, 0, R, [c[2], c[1], hash(i * 7 + j) > .8 ? c[0] : c[1]]), 1.4, c[3]); g.beginPath(); g.arc(0, R * .2, R * .5, .5, 1.5); g.strokeStyle = c[0]; g.lineWidth = 1.4; g.globalAlpha *= .8; g.stroke(); }); } g.restore(); }
    if (t < GROW[1] && often(.8)) { const u = part(t, GROW[0], 330), x = dir > 0 ? p.l + p.w * u : p.l + p.w * (1 - u); F.spark(x, p.t + rnd(0, 1) * p.h, dir * rnd(20, 120), rnd(-120, 10), el, {}); } if (!grown && t >= GROW[1]) { grown = true; burst(w, p.x, p.y, 16, el, 200); press(S, p.el, .3); }
    // лапа: замах назад, дуга через соседнюю
    const out0 = part(t, GROW[1] - 40, SWING[0]), sw = both(part(t, SWING[0], SWING[1])), back = inn(part(t, SWING[1] + 40, OFF[1] - 40), 1.5); if (out0 > 0 && back < 1) { const a = mix(-1.15, .75, sw) * dir, ax = p.x + dir * p.w * .12, ay = p.y, tx = mix(ax + dir * 26 * k, tgt.x - dir * mix(tgt.w * .3, -tgt.w * .28, sw), Math.max(sw, .3) * out0 * (1 - back)), ty = mix(ay - 34 * k * out0, tgt.y + mix(-tgt.h * .95, tgt.h * .5, sw), Math.max(sw, .5) * (1 - back)), L = Math.min(Math.hypot(tx - ax, ty - ay), 150 * k), ang = Math.atan2(ty - ay, tx - ax) + a * .5; behind(g, p, 0, () => at(g, tx, ty, ang, 1, dir, () => paw(g, s * mix(.7, 1, out0 * (1 - back)), c, L))); }
    // разрезы, в них стихия
    const cut = part(t, SWING[0] + 50, SWING[1]), heal = part(t, 960, 1330); if (cut > 0 && heal < 1) { for (let i = 0; i < 3; i++) { const o = (i - 1) * tgt.h * .27, A = /** @type {P} */ ([tgt.x - dir * tgt.w * .3, tgt.y - tgt.h * .42 + o]), B = /** @type {P} */ ([tgt.x + dir * tgt.w * .3, tgt.y + tgt.h * .34 + o]), pts = curve([A, [mix(A[0], B[0], .5) + dir * 7 * k, mix(A[1], B[1], .5) - 6 * k], B], 9), l = span(pts, inn(heal, 1.2) * .5, cut * (1 - heal * .5)), n = l.length - 1; if (n < 2) continue; const W = 6.2 * k * (1 - heal), e = (/** @type {number} */ j, /** @type {number} */ s1) => /** @type {P} */ ([l[j][0], l[j][1] + s1 * W * Math.sin(j / n * Math.PI)]); poly(g, [...l.map((_, j) => e(j, -1)), ...l.map((_, j) => e(n - j, 1))], true); ink(g, wash(g, A[0], A[1], B[0], B[1], [c[1], c[0], c[1]]), 1.8, c[3]); if (t > SWING[1] - 60 && often(el === 'elec' ? .5 : .34)) { const [x, y] = l[Math.floor(rnd(0, n))]; if (el === 'fire') F.puff('fire', x, y, rnd(-12, 12), rnd(-70, -30), 3 * k, 9 * k, .3, { a: .8 }); else if (el === 'cold') F.puff('cold', x, y, rnd(-14, 14), rnd(-14, 14), 3 * k, 12 * k, .5, { a: .6 }); else if (el === 'acid') F.dot('d', x, y, rnd(-8, 8), rnd(10, 40), { c: ['#f7ffc0', '#a8d432'], r: rnd(1.4, 3) * k, life: .5, fall: 300 }); else if (el === 'poi') F.puff('poi', x, y, rnd(-16, 16), rnd(-40, -10), 3 * k, 13 * k, .5, { a: .6 }); else F.spark(x, y, rnd(-260, 260), rnd(-260, 260), 'elec', { life: rnd(.08, .2), fall: 0 }); } } F.light(g, tgt.x, tgt.y, tgt.w * .6, .4 * cut * (1 - heal), RGB[el]); }
    if (!hit && t >= SWING[0] + 100) { hit = true; shove(S, { x: tgt.x, y: tgt.y }, { push: 8, far: 120, list: rest(w, q0) }); burst(w, tgt.x, tgt.y, 40, el, 420 * Math.min(1.4, w.f)); }
  } };
});

/** Крыло из света: длинное и узкое, натянуто на пять лучей; u — раскрыто, fill — как надуто. @param {CanvasRenderingContext2D} g @param {number} s @param {number} W @param {number} L @param {number} u @param {number} fill @param {number} t */
function silk(g, s, W, L, u, fill, t) {
  const x0 = s * W * .34, tip = Array.from({ length: 6 }, (_, i) => { const a = mix(1.25, mix(-.42, .62, i / 5), u) + Math.sin(t / 190 + i) * .02, R = L * mix(.45, 1, u) * [1, .96, .84, .7, .56, .42][i]; return /** @type {P} */ ([x0 + s * Math.cos(a) * R, -L * .06 + Math.sin(a) * R - fill * L * .16 * Math.sin((i + .6) / 6 * Math.PI)]); }), root = /** @type {P} */ ([x0, 0]);
  g.beginPath(); g.moveTo(...root); g.quadraticCurveTo(mix(root[0], tip[0][0], .4), root[1] - L * .2 * u, ...tip[0]); for (let i = 1; i < 6; i++) { const [ax, ay] = tip[i - 1], [bx, by] = tip[i]; g.quadraticCurveTo(mix((ax + bx) / 2, x0, .16), mix((ay + by) / 2, 0, .16) - fill * 5, bx, by); } g.closePath();
  const l = g.createLinearGradient(x0, 0, tip[1][0], tip[1][1]); l.addColorStop(0, 'rgba(120, 90, 210, .78)'); l.addColorStop(.45, 'rgba(110, 190, 236, .6)'); l.addColorStop(.8, 'rgba(180, 246, 224, .5)'); l.addColorStop(1, 'rgba(255, 246, 210, .8)'); g.fillStyle = l; g.fill(); g.strokeStyle = '#f4fbff'; g.lineWidth = 1.7; g.stroke();
  g.lineCap = 'round'; tip.forEach(([x, y], i) => { g.beginPath(); g.moveTo(...root); g.quadraticCurveTo(mix(root[0], x, .5), mix(root[1], y, .5) - fill * L * .06 - (i ? 0 : L * .14 * u), x, y); g.strokeStyle = i ? 'rgba(236, 248, 255, .75)' : '#ffffff'; g.lineWidth = i ? 1.3 : 3; g.stroke(); });
}

/** @type {Way} */
export const silkGlide = timed((w) => {
  const { S, F, me: p, k, view: v } = w, { m } = room(w, p, 120 * k), dir = free(w), HIT = 1560, OPEN = 470, L = Math.min(108 * k, v.w * .27), A = Math.min(118 * k * Math.min(1.5, w.f), v.w * .21), B = Math.min(66 * k, (m < 0 ? p.t - v.t : v.t + v.h - p.t - p.h) * .5 + 10); const side = Math.max(0, p.l + p.w + A - (v.l + v.w - 14)) - Math.max(0, v.l + 14 - (p.l - A)); let snap = false, off = false, step0 = 0;
  // путь одним куском: разбег назад и вперёд, отрыв, круг, посадка на бегу
  const way = (/** @type {number} */ t) => { const crouch = hump(t, 0, 190), runs = t < 190 ? 0 : inn(part(t, 190, 420), 1.6) * .11, u = t < 420 ? runs : .11 + .89 * mix(part(t, 420, HIT), both(part(t, 420, HIT)), .35), a = u * TAU, pop = t > OPEN ? Math.exp(-(t - OPEN) / 120) * Math.sin((t - OPEN) / 44) * 12 * k : 0; return { x: dir * (A * Math.sin(a) - 16 * k * crouch) - side * (1 - Math.cos(a)), y: m * B * (1 - Math.cos(a)) - pop * part(t, OPEN, OPEN + 40), u, up: Math.min(1, part(t, 360, 560)) * (1 - inn(part(t, 1330, HIT), 1.6)) * .9 }; };
  return carry(w, HIT, {
    pose: (t) => { const q = way(t), n = way(t + 16), hop = t < 420 ? Math.abs(Math.sin(t / 52)) * 5 * part(t, 190, 230) : t > 1380 ? Math.abs(Math.sin((t - 1380) / 50)) * 4 : 0; return { x: q.x, y: q.y - hop, up: q.up, r: clamp((n.x - q.x) * 1.5, -13, 13) * q.up + dir * -4 * hump(t, 0, 190), sx: 1 + .03 * hump(t, OPEN, OPEN + 140), sy: 1 - .1 * hump(t, 0, 190) - .05 * hump(t, OPEN, OPEN + 140) }; },
    under(g, t) { const u = over(part(t, OPEN - 60, OPEN + 130)) * (1 - inn(part(t, 1360, HIT - 30), 1.4)); if (u <= .02) return; const fill = part(t, OPEN, OPEN + 90) * (.75 + .25 * Math.sin(t / 130)); for (const s of [-1, 1]) silk(g, s, p.w, L, u, fill, t); },
    step(t, q) {
      if (t > 200 && t < 430 && t - step0 > 80) { step0 = t; dust(w, p.x + q.x, p.y + q.y + p.h * .5, p.w * .6, 4); } if (!off && t >= 420) { off = true; dust(w, p.x + q.x, p.y + p.h * .5, p.w, 10); shove(S, p, { push: 7, far: 120, list: rest(w) }); }
      if (!snap && t >= OPEN + 20) { snap = true; for (const s of [-1, 1]) for (let i = 10; i--;) F.spark(p.x + q.x + s * p.w * .5, p.y + q.y - 10 * k, s * rnd(60, 320), rnd(-160, 60), 'force', { fall: 0 }); }
      if (t > OPEN && t < 1340) for (let i = times(.7); i--;) { const n = way(t + 16), a = Math.atan2(n.y - q.y, n.x - q.x), s = Math.random() < .5 ? -1 : 1; F.dot('s', p.x + q.x + s * (p.w * .4 + L * rnd(.4, .9)), p.y + q.y + rnd(-10, 10), -Math.cos(a) * 160, -Math.sin(a) * 160, { ramp: [[1, 'rgba(216, 240, 255, .8)']], r: rnd(.6, 1.1), life: .3, fall: 0, len: .07 }); }
    },
    land() { press(S, p.el, .5); dust(w, p.x, p.t + p.h, p.w, 10); shove(S, p, { push: 5, far: 110, list: rest(w) }); },
  });
});

/** Кольцо вокруг плитки и поднятая шея: путь дракона от хвоста к голове. @param {Tile} p @param {number} d @param {number} m @param {number} dir @param {P[]} neck */
const coil = (p, d, m, dir, neck) => curve([...run(17, (u) => { const a = -m * Math.PI * .5 + dir * (u * 1.16 - 1.04) * TAU, sq = (/** @type {number} */ v) => Math.sign(v) * Math.abs(v) ** .62; return /** @type {P} */ ([p.x + sq(Math.cos(a)) * (p.w * .5 + d), p.y - sq(Math.sin(a)) * (p.h * .5 + d) * -1]); }), ...neck], 7);
const DREAD = ['#ffd9b8', '#c0503f', '#641f33', '#1d0a16', '#f0c08e'];

/** @type {Way} */
export const wyrmDread = timed((w) => {
  const { S, F, me: p, k } = w, { m } = room(w, p, 92 * k), dir = free(w), W = clamp(p.h * .46, 20, 28 * k), IN = [40, 560], ROAR = 860, OFF = [1200, 1540], H = 66 * k, path = coil(p, W * .5 + 2, m, dir, [[p.x - dir * p.w * .18, p.y + m * (p.h * .5 + W * 1.3)], [p.x + dir * 12 * k, p.y + m * (p.h * .5 + H)]]); let done = false;
  const near = w.list.filter((q) => q.el !== p.el && Math.hypot(q.x - p.x, q.y - p.y) < 260 * k);
  return { ms: 1550, begin() { ride(w, p.el, 0, 1540, (t) => { const q = hill(t, 60, 500, OFF[0], OFF[1]); return { transform: css(0, 0, 0, 1 - .025 * q), filter: `brightness(${(1 - .08 * q).toFixed(2)})` }; }, 30); for (const q of near) { const d = Math.hypot(q.x - p.x, q.y - p.y) || 1, u = (q.x - p.x) / d, z = (q.y - p.y) / d, T = d * .35; ride(w, q.el, ROAR + T, ROAR + 520 + T, (t) => { const s = hill(t, ROAR + T, ROAR + T + 90, ROAR + T + 260, ROAR + T + 520), j = Math.sin(t / 13) * 1.6 * s; return { transform: css(u * 15 * k * s + j, z * 15 * k * s, 0, 1 - .05 * s), filter: `saturate(${(1 - .6 * s).toFixed(2)}) brightness(${(1 - .2 * s).toFixed(2)})` }; }, 34); } }, step(t) {
    const a = out(part(t, IN[0], IN[1]), 1.7), z = inn(part(t, OFF[0], OFF[1]), 1.4), look = Math.sin(part(t, 560, 830) * TAU) * 16 * k, q = path.map(([x, y], i) => /** @type {P} */ ([x + Math.sin(i * .34 - t / 130) * 1.6 * k + look * inn(part(i, path.length - 14, path.length - 1), 1.6), y])), jaw = hill(t, ROAR - 90, ROAR, 1100, 1220); if (z >= 1) return;
    const b = q.length - 1, tip = q[b]; q[b] = [tip[0] + dir * 4 * k, tip[1] - 2 * k]; const l = span(q, z, a); ghost(w, .92, (g) => { if (l.length > 4) drake(g, l, W, DREAD, t, { jaw, up: -dir * -m, legs: false }); }, [p.l - 90 * k, p.t - 130 * k, p.w + 180 * k, p.h + 260 * k]);
    if (!done && t >= ROAR) { done = true; F.puff('fog', tip[0] + dir * W, tip[1], dir * 160, 0, 6, 30 * k, .4, { a: .5 }); burst(w, tip[0] + dir * W, tip[1], 26, 'fire', 260); }
    if (a < 1 && often(.6)) { const [x, y] = l[l.length - 1] || [p.x, p.y]; dust(w, x, y, 20 * k, 1); }
  } };
});

/** @type {Way} */
export const wyrmGlare = timed((w) => {
  const { hi: g, me: p, k } = w, q = foe(w, 130), dx = q.x - p.x, dy = q.y - p.y, D = Math.hypot(dx, dy) || 1, W = Math.min(p.w * .4, 92 * k), H = Math.min(p.h * .42, W * .5), OPEN = [40, 260], TURN = [330, 470], FLEE = 640, SHUT = [1060, 1230], same = q.el === p.el;
  return { ms: 1300, begin() { ride(w, p.el, 0, 1240, (t) => ({ transform: css(dx / D * 4 * hill(t, TURN[0], TURN[1], 1000, 1200), 0, 0, 1 + .03 * hill(t, 40, 240, 1060, 1230)) }), 30); if (!same) ride(w, q.el, TURN[1] - 40, 1290, (t) => { const cold = hill(t, TURN[1] - 40, TURN[1] + 60, 1040, 1290), f = hill(t, FLEE, FLEE + 130, 980, 1290), j = t < FLEE ? Math.sin(t / 9) * 1.1 : Math.sin(t / 16) * 1.8 * f; return { transform: css(dx / D * 24 * k * f + j, dy / D * 13 * k * f, -Math.sign(dx || 1) * 3 * f, 1 - .07 * cold), filter: `saturate(${(1 - .75 * cold).toFixed(2)}) brightness(${(1 + .14 * cold).toFixed(2)})` }; }, 60); }, step(t) {
    const open = over(part(t, OPEN[0], OPEN[1])) * (1 - both(part(t, SHUT[0], SHUT[1]))) * (1 - .9 * hump(t, 520, 620)); if (open <= .02) return; const turn = both(part(t, TURN[0], TURN[1]));
    // глаз лежит на плитке, веко из её же стекла
    g.save(); g.beginPath(); g.roundRect(p.l, p.t, p.w, p.h, 9); g.clip(); g.fillStyle = `rgba(20, 8, 14, ${.62 * Math.min(1, open * 1.4)})`; g.fillRect(p.l, p.t, p.w, p.h); at(g, p.x, p.y, 0, 1, 1, () => wyrmEye(g, W, H, Math.min(1.05, open), mix(.9, .12, both(part(t, 260, TURN[1]))), dx / D * turn, ['#fff0a8', '#ff9a2e', '#7c1d14', '#1d0a16'], t)); g.restore();
    if (turn > .5 && t < FLEE + 200 && !same) { const l = 1 - part(t, FLEE, FLEE + 200); w.F.light(w.lo, q.x, q.y, q.w * .7, .4 * l, '255, 150, 60'); }
  } };
});

/** @type {Way} */
export const wyrmSleep = timed((w) => {
  const { S, F, hi: g, me: p, k, view: v } = w, el = kindOf(w), c = DRAKE[el], { m } = room(w, p, 60 * k), dir = p.x > v.x ? 1 : -1, W = clamp(p.h * .5, 21, 30 * k), IN = [30, 520], HIT = 760, YAWN = [1130, 1330], OFF = [1360, 1660], path = coil(p, W * .5 + 1, m, dir, [[p.x - dir * p.w * .24, p.y + m * (p.h * .5 + W * .62)], [p.x + dir * p.w * .04, p.y + m * (p.h * .5 + W * .7)]]); let hit = false;
  const pal = [c[0], '#a99ad2', c[1], '#2a2450', '#cbbbe0'], tx = p.l + p.w * .08, ty = p.t - W * .5, A = .86, far = Math.min((ty - v.t + 80 * k) / Math.sin(A), 480 * k);
  return { ms: 1670, begin() { ride(w, p.el, 0, 1660, (t) => { const q = hill(t, 60, 480, OFF[0], OFF[1]), d = t < HIT ? 0 : Math.exp(-(t - HIT) / 80) * Math.cos((t - HIT) / 26); return { transform: css(3 * d, 3 * d, 0, 1 - .02 * q) }; }, 44); }, step(t) {
    const a = out(part(t, IN[0], IN[1]), 1.6), z = inn(part(t, OFF[0], OFF[1]), 1.4), br = Math.sin(t / 210) * 1.4 * k, d = t < HIT ? 0 : Math.exp(-(t - HIT) / 90) * Math.cos((t - HIT) / 24), q = path.map(([x, y]) => /** @type {P} */ ([x + (x > p.x ? br : -br) + 4 * d, y + (y > p.y ? br : -br) * .6 + 4 * d])), l = span(q, z, a);
    if (z < 1) ghost(w, .94, (h) => { if (l.length > 4) drake(h, l, W, pal, t, { jaw: hump(t, YAWN[0], YAWN[1]) * .8, up: -dir * -m, legs: false }); }, [p.l - 90 * k, p.t - 110 * k, p.w + 180 * k, p.h + 220 * k]);
    // стихия летит из-за края
    if (t > HIT - 260 && t < HIT) { const f = (1 - inn(part(t, HIT - 260, HIT), 1.3)) * far, x = tx - Math.cos(A) * f, y = ty - Math.sin(A) * f; at(g, x, y, A, 1, 1, () => { const s = g.createLinearGradient(0, 0, -96 * k, 0); s.addColorStop(0, `rgba(${RGB[el]}, .95)`); s.addColorStop(1, `rgba(${RGB[el]}, 0)`); g.beginPath(); g.moveTo(9 * k, 0); g.quadraticCurveTo(-6 * k, -13 * k, -96 * k, 0); g.quadraticCurveTo(-6 * k, 13 * k, 9 * k, 0); g.fillStyle = s; g.fill(); g.beginPath(); g.ellipse(0, 0, 9 * k, 5 * k, 0, 0, TAU); g.fillStyle = c[0]; g.fill(); }); }
    if (!hit && t >= HIT) { hit = true; shove(S, { x: tx, y: ty }, { push: 7, far: 130, list: rest(w) }); burst(w, tx, ty, 34, el, 340); }
    // растеклась по чешуе в обе стороны и стекла на лист, плитки не коснулась
    if (t > HIT && t < HIT + 420) { const u = part(t, HIT, HIT + 420); for (const s of [-1, 1]) { const e = out(u, 1.5) * p.w * (s < 0 ? .16 : .92), x = tx + s * e, y = ty - Math.sin(u * 2) * 3 * k; F.light(g, x, y, 30 * k * (1 - u * .5), .7 * (1 - u), RGB[el]); for (let i = times(1.2); i--;) F.dot('d', x + rnd(-6, 6), y + rnd(-5, 5), s * rnd(30, 150), rnd(-70, 10), { c: [c[0], c[1]], r: rnd(1, 2.8) * k, life: rnd(.3, .55), fall: 360 }); } }
  } };
});

// ── СТИХИИ ──

/** @type {Way} */
export const fireSnakes = timed((w) => {
  const { S, F, me: p, k } = w, q = foe(w, 210 * Math.min(1.4, w.f)), dx = q.x - p.x, dy = q.y - p.y, D = Math.hypot(dx, dy) || 1, BITE = [540, 680], PULL = 800, OFF = [880, 1240], W = 17 * k, nx = -dy / D, ny = dx / D, same = q.el === p.el; const hit = [false, false];
  const paths = [-1, 1].map((s) => { const x0 = p.x + s * p.w * .3, side = Math.min(D * .3, 74 * k); return curve([[x0, p.y], [p.x + s * (p.w * .5 + 16 * k), p.y + (p.y < w.view.y ? 1 : -1) * 6 * k], [mix(p.x, q.x, .3) + nx * side * s, mix(p.y, q.y, .3) + ny * side * s], [mix(p.x, q.x, .62) - nx * side * .55 * s, mix(p.y, q.y, .62) - ny * side * .55 * s], [q.x - dx / D * 12 * k + nx * s * q.w * .16, q.y - dy / D * 8 * k + ny * s * 12 * k]], 9); });
  return { ms: 1250, begin() { ride(w, p.el, 0, 1240, (t) => { const z = hill(t, 40, 200, OFF[0], OFF[1]), y = hump(t, PULL - 60, PULL + 200); return { transform: css(-dx / D * 7 * y, -dy / D * 7 * y, 0, 1 + .02 * z), filter: `brightness(${(1 + .25 * z).toFixed(2)}) sepia(${(.3 * z).toFixed(2)})` }; }, 36); if (!same) ride(w, q.el, BITE[0], 1200, (t) => { const a = Math.exp(-(t - BITE[0]) / 70) * Math.cos((t - BITE[0]) / 26), b = t < BITE[1] ? 0 : Math.exp(-(t - BITE[1]) / 70) * Math.cos((t - BITE[1]) / 26), y = hump(t, PULL - 40, PULL + 330); return { transform: css(dx / D * 6 * (a + b) - dx / D * 20 * k * y, dy / D * 6 * (a + b) - dy / D * 14 * k * y, 2 * (a - b)) }; }, 40); }, step(t) {
    const g = w.hi, y = hump(t, PULL - 40, PULL + 330) * 18 * k; behind(g, p, 0, () => paths.forEach((path, i) => { const go = part(t, 50 + i * 90, BITE[i]), h = go < .72 ? both(go / .72) * .8 : go < .86 ? .8 - .04 * Math.sin((go - .72) / .14 * Math.PI) : mix(.8, 1, inn((go - .86) / .14, 1.6)), z = h * (1 - both(part(t, OFF[0] + i * 50, OFF[1] - 40 + i * 40))); if (z <= .03) return; const l = span(path, 0, z).map(([x, v], j, all) => { const u = j / (all.length - 1), s = Math.sin(j * .5 - t / 75) * 5 * k * Math.sin(u * Math.PI); return /** @type {P} */ ([x + nx * s - dx / D * y * u, v + ny * s - dy / D * y * u]); }); if (l.length > 3) snake(g, l, W, t, go < .8 ? 0 : t < BITE[i] ? 1 : t < OFF[0] ? .4 : 0); if (often(.7)) { const [x, v] = l[Math.floor(rnd(0, l.length - 1))]; F.spark(x, v, rnd(-40, 40), rnd(-120, -20), 'fire', { fall: -40 }); } }));
    BITE.forEach((T, i) => { if (hit[i] || t < T) return; hit[i] = true; const [x, v] = paths[i][paths[i].length - 1]; burst(w, x, v, 26, 'fire', 340); F.puff('fire', x, v, 0, -40, 6 * k, 20 * k, .35, { a: .8 }); shove(S, { x, y: v }, { push: 5, far: 100, list: rest(w, q) }); });
    if (t > BITE[0] && t < 1240) F.light(g, q.x, q.y, q.w * .55, .4 * (1 - part(t, OFF[0], 1240)), '255, 130, 50');
  } };
});

/** @type {Way} */
export const riverForm = timed((w) => {
  const { S, F, hi: g, me: p, k, view: v } = w, { m } = room(w, p, 78 * k), RUN = [30, 420], RISE = [380, 660], ICE = [650, 830], CRACK = 1080, OFF = [1130, 1560], y0 = p.y + -m * (p.h * .5 + 7 * k), top = p.y + m * (p.h * .5 + 46 * k), W = 19 * k; let ice = false, broke = false;
  const path = curve([[v.l - 40, y0 + 8 * k], [mix(v.l, p.l, .4), y0 - 2 * k], [Math.max(v.l + W * .4, p.l - 14 * k), y0], [Math.max(v.l + W * .4, p.l - 13 * k), p.y], [p.l + p.w * .16, mix(p.y, top, .86)], [p.x, top], [p.l + p.w * .84, mix(p.y, top, .86)], [Math.min(v.l + v.w - W * .45, p.l + p.w + 13 * k), p.y], [Math.min(v.l + v.w - W * .4, p.l + p.w + 14 * k), y0], [mix(p.l + p.w, v.l + v.w, .6), y0 - 2 * k], [v.l + v.w + 40, y0 + 6 * k]], 9), N = path.length - 1, A = 18 / N, B = 72 / N;
  return { ms: 1580, begin() { ride(w, p.el, 0, 1560, (t) => { const q = hump(t, 300, 640), z = t < CRACK ? 0 : Math.exp(-(t - CRACK) / 80) * Math.cos((t - CRACK) / 24); return { transform: css(0, m * 5 * q + 3 * z, 0, 1), filter: `brightness(${(1 + .12 * hill(t, ICE[0], ICE[1], CRACK, 1300)).toFixed(2)}) saturate(${(1 - .3 * hill(t, ICE[0], ICE[1], CRACK, 1300)).toFixed(2)})` }; }, 44); }, step(t) {
    const head = t < CRACK ? mix(0, A, inn(part(t, RUN[0], RUN[1]), 1.2)) + (B - A) * both(part(t, RISE[0], RISE[1])) : mix(B, 1, both(part(t, OFF[0], OFF[1] - 60))), tail = t < CRACK ? A * both(part(t, RISE[1] - 160, ICE[1])) : mix(A, 1, inn(part(t, OFF[0] + 40, OFF[1]), 1.25)), cold = part(t, ICE[0], ICE[1]) * (t < CRACK ? 1 : 0); if (tail >= 1) return; const l = span(path, tail, head); if (l.length < 4) return;
    behind(g, p, 0, () => { stream(g, l, (u) => W * Math.min(1, u * 5 + .35, (1 - u) * 5 + (cold ? .8 : .35)), t, cold);
      if (cold > 0) { // сосульки вниз от арки и иней
        for (let i = 0; i < 9; i++) { const [x, y] = path[Math.round(mix(A + .06, B - .06, i / 8) * N)], h = (8 + 13 * hash(i)) * k * cold; poly(g, [[x - 3.4 * k, y + W * .34], [x + 3.4 * k, y + W * .34], [x + .6 * k, y + W * .34 + h]], true); ink(g, '#dff5ff', 1.2, '#2b6a9c'); } F.light(g, p.x, mix(p.y, top, .6), p.w * .6, .3 * cold, '190, 236, 255'); } });
    if (!cold) { const [x, y] = l[l.length - 1]; for (let i = times(1.6); i--;) F.dot('d', x, y, rnd(-90, 130), rnd(-130, 20), { c: ['#e2f7ff', '#58bde6'], r: rnd(1, 2.8) * k, life: rnd(.25, .5), fall: 420 }); }
    if (!ice && t >= ICE[0] + 40) { ice = true; for (let i = 18; i--;) { const [x, y] = l[Math.floor(rnd(0, l.length - 1))]; F.puff('cold', x, y, rnd(-30, 30), rnd(-30, 30), 4 * k, rnd(10, 18) * k, rnd(.4, .7), { a: .5 }); } press(S, p.el, .2); }
    if (!broke && t >= CRACK) { broke = true; shove(S, { x: p.x, y: top }, { push: 7, far: 130, list: rest(w) }); for (const [x, y] of l) for (let i = 1; i--;) F.shard(x, y, rnd(-150, 150), rnd(-160, 40), rnd(2.4, 6) * k, ['#f2fbff', '#9fd4ee', '#ffffff'], { life: rnd(.35, .65) }); }
  } };
});

/** @type {Record<string, [Way, number]>} */
export const WAYS = {
  'sharpen-the-blade': [honeBlade, 1560], 'sun-shield': [sunRebuke, 1290],
  'arms-of-the-astral-self': [jadeArms, 1110], 'awakened-astral-self': [jadeGiant, 1510],
  'draconic-strike': [dragonClaw, 1390], 'wings-unfurled': [silkGlide, 1760], 'aspect-of-the-wyrm-fear': [wyrmDread, 1570], 'wyrm-frighten': [wyrmGlare, 1330], 'aspect-of-the-wyrm-resist': [wyrmSleep, 1700],
  'fangs-of-the-fire-snake': [fireSnakes, 1280], 'shape-the-flowing-river': [riverForm, 1610],
};
