// УМЕНИЯ МОНАХА, ЧАСТЬ ВТОРАЯ (заход 3, порция 5.10): сцены на плитке. Броски: monk2-rolls.js, вещи: monk2-draw.js, материалы: monk2-mats.js.
// Закон части: у каждой традиции своё вещество. Кэнсэй: сталь и камень. Солнечная душа: свет, от которого плавится чужое железо.
// Астральное тело: нефритовый свет и меридианы. Восходящий дракон: вес, выдох и чешуя. Стихии: жгуты пламени и живая вода.
// ЗВЕРЕЙ, РУК И ЛИЦ НЕТ (Алексей 2026-12-27): дракона и змею видно по тому, что они делают с листом.
//
// СЦЕНАРИИ (причина, носитель, контакт, материал, последствие, возврат)
//  заострённый клинок — из-за плитки выходит клинок лезвием вверх. Точило проходит по нему столько раз, сколько потрачено ци, искры летят
//    вперёд по ходу, лезвие светлеет. Сверху падает лист бумаги, сам ложится на лезвие и распадается надвое. Клинок уходит обратно.
//  солнечный щит — чужой меч бьёт в плитку сверху слева. Из-под плитки ударило солнце, жар бежит по клинку к рукояти; он белеет, стекает
//    каплями, и рукоять отбрасывает прочь.
//  руки астрального тела — от плитки по листу бегут нити ци, и на их концах в лист вдавливается нефритовая печать с лотосом: слева,
//    справа и ещё по шагу дальше. От каждой соседи отъезжают. Следы светятся нефритом и расходятся.
//  пробуждение астрального тела — из плитки поднимается и раскрывается лотос из нефритового света: шесть лепестков, пара за парой. По
//    жилкам вспыхивает ци, лепестки складываются в бутон, удар света, и он уходит в плитку.
//  драконий удар — по плитке от края до края встаёт чешуя выбранной стихии, ряд за рядом. Плитка бьёт, и по соседней сами рвутся три
//    борозды; в разрезах остаётся стихия. Чешуя ложится гладко и становится материалом.
//  расправленные крылья — плитка разбегается, отрывается; по бокам прядями бьёт вниз ветер и закручивается, пыль разлетается, соседи пригибаются.
//    Три таких взмаха несут её по кругу, за краями тянется след, и она садится на бегу на своё место.
//  ужасающее присутствие — под листом проходит кто-то огромный: из-за края идёт вал, плитки над ним поднимаются и кренятся по очереди. Он
//    встал под своей плиткой, она приподнялась и дрожит. Рык: соседей швыряет прочь, они бледнеют.
//  напугать в ауре — от плитки к соседней идут три тяжёлых шага: лист проседает и под весом трескается, шаг за шагом сильнее. На последнем соседняя
//    бледнеет и пятится. Трещины затягиваются.
//  аспект: сопротивление — сверху слева в плитку бьёт струя стихии. Там, где она дошла, встают перламутровые пластины; струя раздваивается,
//    обтекает плитку по ним и стекает каплями. Плитка цела, пластины уходят.
//  зубы огненной змеи — из-под плитки в обе стороны вырываются два жгута пламени, изгибаются и один за другим бьют далёкую соседнюю;
//    остаются два горящих прокола. Дёрнули её к себе и втянулись обратно.
//  текущая река — вода бежит по щелям от края листа, поднимается аркой над плиткой и схватывается льдом: форма стоит. Лёд треснул,
//    снова стал водой и утёк за другой край.

import { both, clamp, inn, mix, out, part, press, rnd, shove } from '../kit.js';
import { foe } from '../holds/first.js';
import { carry } from '../ways.js';
import { often, timed, times } from './circle1-draw.js';
import { behind, burst, css, dust, free, hill, hump, over, rest, ride as glide, room } from './paladin-draw.js';
import { at, curve, hash, ink, katana, line, petal, poly, run, seal, stream, TAU, thread, TINT, torrent, veil, wash } from './monk2-draw.js';

/** @typedef {import('../ways.js').Way} Way */
/** @typedef {import('../holds/world.js').World} World */
/** @typedef {import('../holds/world.js').Tile} Tile */
/** @typedef {[number, number]} P */

/**
 * Ход сцены. Сцены написаны коротко, а играют 2,6–3,2 секунды: map ставит точки [время сцены, время на часах], между ними ход плавный.
 * Где точки реже, там пауза, чтобы главное успели рассмотреть (Алексей 2026-12-27: «слишком быстро, не успеваю понять»).
 * @param {[number, number][]} map @param {(w: World) => any} make @returns {Way}
 */
const paced = (map, make) => {
  const n = map.length, h = map.slice(1).map((p, i) => p[1] - map[i][1]), v = map.slice(1).map((p, i) => (p[0] - map[i][0]) / h[i]), d = map.map((_, i) => (!i ? v[0] : i === n - 1 ? v[n - 2] : (h[i - 1] + h[i]) / (h[i] / v[i - 1] + h[i - 1] / v[i])));
  /** Сколько на часах — столько в сцене. @param {number} T */
  const into = (T) => { if (T >= map[n - 1][1]) return map[n - 1][0] + (T - map[n - 1][1]); let i = 0; while (i < n - 2 && T >= map[i + 1][1]) i++; const u = clamp((T - map[i][1]) / h[i]), a = u * u * (3 - 2 * u), b = u * (1 - u) * (1 - u), c = u * u * (u - 1); return map[i][0] * (1 - a) + map[i + 1][0] * a + h[i] * (d[i] * b + d[i + 1] * c); };
  /** И обратно. @param {number} t */
  const from = (t) => { let a = 0, b = map[n - 1][1] + 2000; for (let i = 26; i--;) { const m = (a + b) / 2; if (into(m) < t) a = m; else b = m; } return b; };
  const run1 = timed(make);
  return /** @type {Way} */ ((/** @type {any} */ w) => { const o = Object.create(w, { pace: { value: { into, from } } }), s = run1(o), step = s.step; return { ...s, ms: from(s.ms), step: (/** @type {number} */ t, /** @type {any} */ q) => step.call(s, into(t), q) }; });
};
/** Движение самой плитки: те же часы, что у сцены. @param {any} w @param {HTMLElement} el @param {number} a @param {number} b @param {(t: number) => Keyframe} f @param {number} [n] */
const ride = (w, el, a, b, f, n = 30) => glide(w, el, w.pace.from(a), w.pace.from(b), (T) => f(w.pace.into(T)), Math.round(n * 1.6));

/** Цвет света и частиц стихии. @type {Record<string, string>} */
const RGB = { fire: '255, 140, 50', cold: '160, 222, 255', elec: '150, 180, 255', acid: '196, 226, 70', poi: '130, 196, 110' };
const kindOf = (/** @type {World} */ w) => { const v = String(w.opts?.way || w.opts?.type || ''); return RGB[v] ? v : 'fire'; };
/** Кусок пути от a до b (доли длины). @param {P[]} p @param {number} a @param {number} b */
const span = (p, a, b) => { const n = p.length - 1; return p.slice(Math.floor(clamp(a) * n), Math.ceil(clamp(b) * n) + 1); };
/** Всё, что ниже кромки плитки, не видно: вещь выходит из неё. @param {CanvasRenderingContext2D} g @param {number} m @param {number} y @param {() => void} f */
const fromTile = (g, m, y, f) => { g.save(); g.beginPath(); if (m < 0) g.rect(-9999, -9999, 19998, 9999 + y); else g.rect(-9999, y, 19998, 9999); g.clip(); f(); g.restore(); };

/** Прядь ветра: к концам сходит на нет. @param {CanvasRenderingContext2D} g @param {P[]} p @param {number} W @param {number} al */
function curl(g, p, W, al) {
  const n = p.length - 1; if (n < 2) return; const e = (/** @type {number} */ i, /** @type {number} */ s, /** @type {number} */ b) => { const a = p[Math.max(0, i - 1)], c = p[Math.min(n, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, h = s * b * Math.sin((i / n) ** 1.4 * Math.PI) * .5; return /** @type {P} */ ([p[i][0] - (c[1] - a[1]) / l * h, p[i][1] + (c[0] - a[0]) / l * h]); };
  for (const [b, c] of /** @type {[number, string][]} */ ([[W * 3, `rgba(140, 172, 236, ${.2 * al})`], [W, `rgba(240, 249, 255, ${.9 * al})`]])) { poly(g, [...p.map((_, i) => e(i, -1, b)), ...p.map((_, i) => e(n - i, 1, b))], true); g.fillStyle = c; g.fill(); }
}

// ── КЭНСЭЙ ──

/** @type {Way} */
export const honeBlade = paced([[0, 0], [300, 520], [1045, 2050], [1480, 2850]], (w) => {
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
export const sunRebuke = paced([[0, 0], [260, 380], [330, 500], [440, 820], [860, 1900], [1260, 2700]], (w) => {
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
export const jadePalms = paced([[0, 0], [210, 380], [330, 620], [460, 900], [620, 1300], [860, 2100], [1090, 2700]], (w) => {
  const { S, F, lo: g, me: p, k, view: v } = w, s = clamp(p.h * .66, 26, 38) * k, OFF = [860, 1080], { m } = room(w, p, 100 * k), done = [false, false, false, false];
  // следы расходятся от плитки: левый, правый, и ещё по шагу дальше; у края листа шагают вверх или вниз
  const print = [0, 1].flatMap((i) => [-1, 1].map((d) => { const x0 = p.x + d * (p.w * .5 + (34 + 74 * i) * k), lim = d < 0 ? v.l + 34 * k : v.l + v.w - 34 * k, tight = (x0 - lim) * d > 0, x = tight ? lim - d * i * 16 * k : x0, y = tight ? (m < 0 ? p.t - (40 + 66 * i) * k : p.t + p.h + (40 + 66 * i) * k) : p.y - 4 * k + i * 10 * k * m, a = tight ? m * Math.PI / 2 + d * -m * .28 : d > 0 ? -.18 : Math.PI + .18, T = 210 + i * 250 + (d > 0 ? 60 : 0), b = /** @type {P} */ ([p.x + d * p.w * .3, tight ? (m < 0 ? p.t : p.t + p.h) : p.y]); return { d, x, y, a, T, way: curve([b, [mix(b[0], x, .35), mix(b[1], y, .5) + m * 16 * k], [x - Math.cos(a) * s * .5, y - Math.sin(a) * s * .5]], 12) }; }));
  return { ms: 1090, begin() { ride(w, p.el, 0, 1080, (t) => { const q = hill(t, 30, 200, OFF[0], OFF[1]), z = print.reduce((h, c) => h + hump(t, c.T - 50, c.T + 110), 0) * .5; return { transform: css(0, 0, 0, 1 + .03 * q - .035 * z, 1 + .03 * q + .035 * z), filter: `brightness(${(1 + .18 * q).toFixed(2)})` }; }, 40); }, step(t) {
    const off = inn(part(t, OFF[0], OFF[1]), 1.4); behind(g, p, 0, () => print.forEach((c, i) => {
      if (t < c.T - 170) return; const go = out(part(t, c.T - 170, c.T), 1.4), deep = over(part(t, c.T, c.T + 110)); for (const u of [-1, 0, 1]) thread(g, c.way.map(([x, y], j) => /** @type {P} */ ([x - Math.sin(c.a) * u * 7 * k * Math.min(1, j / 6), y + Math.cos(c.a) * u * 7 * k * Math.min(1, j / 6)])), part(t, c.T + 40, c.T + 260), go, 2.1 * k, t); seal(g, c.x, c.y, s * 1.12, c.a, deep, part(t, c.T, c.T + 30) * (1 - off) * (i < 2 ? 1 - .45 * part(t, 520, 760) : 1));
      if (!done[i] && t >= c.T) { done[i] = true; shove(S, { x: c.x, y: c.y }, { push: 11, far: 120, list: rest(w) }); burst(w, c.x, c.y, 18, 'force', 260); dust(w, c.x, c.y + s * .4, s * 1.4, 6); } }));
    if (t < 460 && often(.7)) F.spark(p.x + rnd(-.5, .5) * p.w, p.y + m * p.h * .5, rnd(-60, 60), m * rnd(20, 130), 'force', { fall: 0 });
  } };
});

/** @type {Way} */
export const jadeLotus = paced([[0, 0], [340, 560], [720, 1300], [900, 2050], [1080, 2400], [1180, 2650], [1480, 3200]], (w) => {
  const { S, F, hi: g, me: p, k, view: v } = w, { m, h } = room(w, p, 160 * k), H = Math.max(96 * k, h * .92), UP = [40, 340], FAN = [320, 720], JOIN = [900, 1080], OFF = [1180, 1470], root = m < 0 ? p.t : p.t + p.h, X = clamp(p.x, v.l + H, v.l + v.w - H); let on = false, clap = false;
  // шесть лепестков, пара за парой: задние выше и уже, передние ниже и шире
  const leaf = [[0, .2, 1, .3], [1, .66, .92, .33], [2, 1.16, .78, .32]];
  return { ms: 1480, begin() { ride(w, p.el, 0, 1470, (t) => { const q = hill(t, 40, 300, OFF[0], OFF[1]), z = hump(t, OFF[1] - 90, OFF[1]); return { transform: css(0, -m * 3 * hump(t, 40, 300), 0, 1 + .03 * q + .05 * z), filter: `brightness(${(1 + .2 * q + .5 * z).toFixed(2)})` }; }, 40); }, step(t) {
    const up = out(part(t, UP[0], UP[1]), 2) * (1 - inn(part(t, OFF[0], OFF[1]), 1.7)); if (up <= .01) return; const join = both(part(t, JOIN[0], JOIN[1])), ci = part(t, FAN[0] + 100, FAN[1]) * .55 + .45 * join, br = Math.sin(t / 210) * .02;
    fromTile(g, m, root, () => veil(g, X - H * 1.1, m < 0 ? root - H * 1.1 : root - 12, H * 2.2, H * 1.1 + 12, .9 * Math.min(1, up * 3), (c) => { for (const [i, ang, L, W] of leaf) { const f = over(part(t, FAN[0] + i * 80, FAN[0] + 230 + i * 80)) * (1 - join); for (const d of [-1, 1]) at(c, X + d * 5 * k * i * f, root - m * -4 * k, m * (Math.PI / 2) + d * -m * (mix(.05 + i * .04, ang, f) + br), 1, 1, () => petal(c, H * L * up * (1 - .05 * join * i), H * W * mix(.62, 1, f), ci, t + i * 90)); } }));
    const Y = root + m * H * .42; if (join > .7 && t < OFF[1]) F.light(g, X, Y, H * .55, .55 * (join - .7) / .3 * (1 - part(t, OFF[0], OFF[1])), '190, 246, 232');
    if (!on && t >= FAN[0] + 170) { on = true; shove(S, { x: X, y: root }, { push: 10, far: 170, list: rest(w) }); burst(w, X, Y, 18, 'force', 240, { fall: 0 }); } if (!clap && t >= JOIN[1]) { clap = true; shove(S, { x: X, y: Y }, { push: 13, far: 200, list: rest(w) }); burst(w, X, Y, 34, 'force', 330 * Math.min(1.5, w.f), { fall: 0 }); }
    if (t > OFF[0] && often(1.4)) F.dot('s', X + rnd(-.3, .3) * H, root + m * rnd(0, .8) * H * up, 0, 0, { ramp: [[1, '#c8fff0']], r: rnd(.7, 1.6), life: .3, fall: 0, len: .012, to: { x: p.x, y: p.y, k: 90 } });
  } };
});

// ── ВОСХОДЯЩИЙ ДРАКОН ──

/** @type {Way} */
export const scaleRake = paced([[0, 0], [400, 800], [500, 1120], [700, 1420], [820, 2050], [1360, 2950]], (w) => {
  const { S, F, hi: g, me: p, k } = w, el = kindOf(w), c = TINT[el], q0 = foe(w, 125), same = q0.el === p.el, GROW = [30, 400], SWING = [500, 700], OFF = [820, 1060], R = clamp(p.h * .24, 11, 15 * k), dx = q0.x - p.x, dy = q0.y - p.y, D = Math.hypot(dx, dy) || 1, dir = dx >= 0 ? 1 : -1; let hit = false, grown = false;
  const rows = Math.ceil(p.h / (R * .82)) + 1, cols = Math.ceil(p.w / (R * 1.5)) + 2, tgt = same ? { ...p, x: p.x + 90 * k, y: p.y } : q0;
  return { ms: 1360, begin() { ride(w, p.el, 0, 1080, (t) => { const j = t < GROW[1] ? Math.sin(t / 17) * .9 : 0, z = hump(t, SWING[0] - 90, SWING[1] + 60); return { transform: css(j + dx / D * 9 * z, dy / D * 9 * z, dir * 1.5 * z) }; }, 44); if (!same) ride(w, q0.el, SWING[0] + 60, SWING[0] + 520, (t) => { const u = t - SWING[0] - 60, d = Math.exp(-u / 110) * Math.cos(u / 34); return { transform: css(dir * 9 * d, 5 * d, dir * 2.4 * d) }; }, 26); }, step(t) {
    // чешуя: ряд за рядом от края
    const flat = part(t, OFF[0], OFF[1]); if (flat < 1) { g.save(); g.beginPath(); g.roundRect(p.l, p.t, p.w, p.h, 9); g.clip(); g.globalAlpha = 1 - inn(flat, 1.5); for (let j = rows; j--;) for (let i = -1; i < cols; i++) { const x = p.l + (i + (j % 2 ? .5 : 0)) * R * 1.5 + R * .4, y = p.t + j * R * .82, u = dir > 0 ? (x - p.l) / p.w : 1 - (x - p.l) / p.w, z = over(part(t, GROW[0] + clamp(u) * 230 + j * 12, GROW[0] + clamp(u) * 230 + j * 12 + 130)); if (z <= 0) continue; at(g, x, y, 0, z, z * mix(1, .8, flat), () => { g.beginPath(); g.moveTo(-R * .8, -R * .2); g.quadraticCurveTo(-R * .85, R * .7, 0, R * 1.05); g.quadraticCurveTo(R * .85, R * .7, R * .8, -R * .2); g.closePath(); ink(g, wash(g, 0, -R * .3, 0, R, [c[2], c[1], hash(i * 7 + j) > .8 ? c[0] : c[1]]), 1.4, c[3]); g.beginPath(); g.arc(0, R * .2, R * .5, .5, 1.5); g.strokeStyle = c[0]; g.lineWidth = 1.4; g.globalAlpha *= .8; g.stroke(); }); } g.restore(); }
    if (t < GROW[1] && often(.8)) { const u = part(t, GROW[0], 330), x = dir > 0 ? p.l + p.w * u : p.l + p.w * (1 - u); F.spark(x, p.t + rnd(0, 1) * p.h, dir * rnd(20, 120), rnd(-120, 10), el, {}); } if (!grown && t >= GROW[1]) { grown = true; burst(w, p.x, p.y, 16, el, 200); press(S, p.el, .3); }
    // борозды рвёт само: впереди каждой бежит вспоротый край, за ней летит крошка
    const go = part(t, SWING[0] - 90, SWING[1]); if (go > 0 && go < 1) for (let i = 0; i < 3; i++) { const o = (i - 1) * tgt.h * .27, q = both(go), x = mix(tgt.x - dir * tgt.w * .52, tgt.x + dir * tgt.w * .32, q), y = mix(tgt.y - tgt.h * .8, tgt.y + tgt.h * .36, q) + o, z = Math.atan2(tgt.h * 1.16, dir * tgt.w * .84); at(g, x, y, z, 1, 1, () => { const l = wash(g, -70 * k, 0, 4 * k, 0, ['rgba(255, 255, 255, 0)', c[0]]); poly(g, [[-70 * k, 0], [0, -3.4 * k], [7 * k, 0], [0, 3.4 * k]], true); g.fillStyle = l; g.fill(); }); if (go > .3) F.spark(x, y, dir * rnd(60, 320), rnd(-200, 60), el, {}); }
    // разрезы, в них стихия
    const cut = part(t, SWING[0] + 50, SWING[1]), heal = part(t, 960, 1330); if (cut > 0 && heal < 1) { for (let i = 0; i < 3; i++) { const o = (i - 1) * tgt.h * .27, A = /** @type {P} */ ([tgt.x - dir * tgt.w * .3, tgt.y - tgt.h * .42 + o]), B = /** @type {P} */ ([tgt.x + dir * tgt.w * .3, tgt.y + tgt.h * .34 + o]), pts = curve([A, [mix(A[0], B[0], .5) + dir * 7 * k, mix(A[1], B[1], .5) - 6 * k], B], 9), l = span(pts, inn(heal, 1.2) * .5, cut * (1 - heal * .5)), n = l.length - 1; if (n < 2) continue; const W = 6.2 * k * (1 - heal), e = (/** @type {number} */ j, /** @type {number} */ s1) => /** @type {P} */ ([l[j][0], l[j][1] + s1 * W * Math.sin(j / n * Math.PI)]); poly(g, [...l.map((_, j) => e(j, -1)), ...l.map((_, j) => e(n - j, 1))], true); ink(g, wash(g, A[0], A[1], B[0], B[1], [c[1], c[0], c[1]]), 1.8, c[3]); if (t > SWING[1] - 60 && often(el === 'elec' ? .5 : .34)) { const [x, y] = l[Math.floor(rnd(0, n))]; if (el === 'fire') F.puff('fire', x, y, rnd(-12, 12), rnd(-70, -30), 3 * k, 9 * k, .3, { a: .8 }); else if (el === 'cold') F.puff('cold', x, y, rnd(-14, 14), rnd(-14, 14), 3 * k, 12 * k, .5, { a: .6 }); else if (el === 'acid') F.dot('d', x, y, rnd(-8, 8), rnd(10, 40), { c: ['#f7ffc0', '#a8d432'], r: rnd(1.4, 3) * k, life: .5, fall: 300 }); else if (el === 'poi') F.puff('poi', x, y, rnd(-16, 16), rnd(-40, -10), 3 * k, 13 * k, .5, { a: .6 }); else F.spark(x, y, rnd(-260, 260), rnd(-260, 260), 'elec', { life: rnd(.08, .2), fall: 0 }); } } F.light(g, tgt.x, tgt.y, tgt.w * .6, .4 * cut * (1 - heal), RGB[el]); }
    if (!hit && t >= SWING[0] + 100) { hit = true; shove(S, { x: tgt.x, y: tgt.y }, { push: 8, far: 120, list: rest(w, q0) }); burst(w, tgt.x, tgt.y, 40, el, 420 * Math.min(1.4, w.f)); }
  } };
});

/** @type {Way} */
export const windRise = paced([[0, 0], [190, 340], [470, 800], [1560, 2650], [1720, 2850]], (w) => {
  const { S, F, me: p, k, view: v } = w, { m } = room(w, p, 120 * k), dir = free(w), HIT = 1560, OPEN = 470, L = Math.min(108 * k, v.w * .27), A = Math.min(118 * k * Math.min(1.5, w.f), v.w * .21), B = Math.min(66 * k, (m < 0 ? p.t - v.t : v.t + v.h - p.t - p.h) * .5 + 10); const side = Math.max(0, p.l + p.w + A - (v.l + v.w - 14)) - Math.max(0, v.l + 14 - (p.l - A)); let snap = false, off = false, step0 = 0; const BEAT = [OPEN, 800, 1100], beat = BEAT.map(() => false), ends = /** @type {{a: P, b: P, t: number}[]} */ ([]);
  // путь одним куском: разбег назад и вперёд, отрыв, круг, посадка на бегу
  const way = (/** @type {number} */ t) => { const crouch = hump(t, 0, 190), runs = t < 190 ? 0 : inn(part(t, 190, 420), 1.6) * .11, u = t < 420 ? runs : .11 + .89 * mix(part(t, 420, HIT), both(part(t, 420, HIT)), .35), a = u * TAU, pop = t > OPEN ? Math.exp(-(t - OPEN) / 120) * Math.sin((t - OPEN) / 44) * 12 * k : 0; return { x: dir * (A * Math.sin(a) - 16 * k * crouch) - side * (1 - Math.cos(a)), y: m * B * (1 - Math.cos(a)) - pop * part(t, OPEN, OPEN + 40), u, up: Math.min(1, part(t, 360, 560)) * (1 - inn(part(t, 1330, HIT), 1.6)) * .9 }; };
  return carry(w, HIT, {
    pose: (t) => { const q = way(t), n = way(t + 16), hop = t < 420 ? Math.abs(Math.sin(t / 52)) * 5 * part(t, 190, 230) : t > 1380 ? Math.abs(Math.sin((t - 1380) / 50)) * 4 : 0; return { x: q.x, y: q.y - hop, up: q.up, r: clamp((n.x - q.x) * 1.5, -13, 13) * q.up + dir * -4 * hump(t, 0, 190), sx: 1 + .03 * hump(t, OPEN, OPEN + 140), sy: 1 - .1 * hump(t, 0, 190) - .05 * hump(t, OPEN, OPEN + 140) }; },
    // самих крыльев нет: ветер из-под плитки уходит в стороны и вниз прядями и закручивается на концах
    under(g, t) { BEAT.forEach((T, i) => { const z = part(t, T - 40, T + 270); if (z <= 0 || z >= 1) return; for (const s of [-1, 1]) for (let j = 0; j < 5; j++) { const h = hash(i * 13 + j * 5 + (s > 0 ? 3 : 0)), R = L * (.42 + .17 * j + .1 * h) * (i ? .8 : 1), r = R * mix(.13, .22, h), c = clamp(z * 1.5 - .09 * j - .1 * h); if (c <= 0) continue; const e = out(c, 1.5) * 1.5, b = Math.max(0, e - mix(.55, .8, h)); curl(g, run(26, (u) => { const v = mix(b, Math.min(1, e), u), a = mix(-.35, 1.05, Math.min(1, v / .62)); let x = Math.cos(a) * R, y = Math.sin(a) * R * .85; if (v > .62) { const n = (v - .62) / .38, f = a - n * mix(3.4, 4.8, h), ex = Math.cos(a), ey = Math.sin(a); const rr = r * (1 - n * .45); x += ex * r - Math.cos(f) * 0 + (Math.cos(f + Math.PI) * rr); y += ey * r * .85 + Math.sin(f + Math.PI) * rr; } return /** @type {P} */ ([s * (p.w * .3 + x), y + p.h * .1]); }), mix(3.4, 1.8, j / 4) * k, .85 * Math.min(1, (1 - z) * 2.2)); } }); },
    step(t, q) {
      if (t > 200 && t < 430 && t - step0 > 80) { step0 = t; dust(w, p.x + q.x, p.y + q.y + p.h * .5, p.w * .6, 4); } if (!off && t >= 420) { off = true; dust(w, p.x + q.x, p.y + p.h * .5, p.w, 10); shove(S, p, { push: 7, far: 120, list: rest(w) }); }
      if (!snap && t >= OPEN + 20) { snap = true; for (const s of [-1, 1]) for (let i = 10; i--;) F.spark(p.x + q.x + s * p.w * .5, p.y + q.y - 10 * k, s * rnd(60, 320), rnd(-160, 60), 'force', { fall: 0 }); }
      BEAT.forEach((T, i) => { if (beat[i] || t < T + 60) return; beat[i] = true; const x = p.x + q.x, y = p.y + q.y + p.h * .5; for (const s of [-1, 1]) dust(w, x + s * p.w * .6, y + 26 * k, 70 * k, i ? 5 : 9); shove(S, { x, y: y + 20 * k }, { push: i ? 6 : 12, far: 130, list: rest(w) }); });
      // след за краями плитки
      if (t > OPEN && t < 1450) { const c = Math.cos((q.r || 0) / 57.3), n = Math.sin((q.r || 0) / 57.3), e = (/** @type {number} */ s) => /** @type {P} */ ([p.x + q.x + s * p.w * .54 * c, p.y + q.y + s * p.w * .54 * n]); ends.push({ a: e(-1), b: e(1), t }); } while (ends.length && t - ends[0].t > 300) ends.shift(); if (ends.length > 2) { const g = w.lo; g.lineCap = 'round'; for (let i = 1; i < ends.length; i++) { const z = 1 - (t - ends[i].t) / 300; for (const s of /** @type {('a' | 'b')[]} */ (['a', 'b'])) line(g, [ends[i - 1][s], ends[i][s]], [[7 * k * z, `rgba(120, 150, 230, ${.3 * z})`], [2.4 * k * z, `rgba(226, 244, 255, ${.85 * z})`]]); } }
      if (t > OPEN && t < 1340) for (let i = times(.7); i--;) { const n = way(t + 16), a = Math.atan2(n.y - q.y, n.x - q.x), s = Math.random() < .5 ? -1 : 1; F.dot('s', p.x + q.x + s * (p.w * .4 + L * rnd(.4, .9)), p.y + q.y + rnd(-10, 10), -Math.cos(a) * 160, -Math.sin(a) * 160, { ramp: [[1, 'rgba(216, 240, 255, .8)']], r: rnd(.6, 1.1), life: .3, fall: 0, len: .07 }); }
    },
    land() { press(S, p.el, .5); dust(w, p.x, p.t + p.h, p.w, 10); shove(S, p, { push: 5, far: 110, list: rest(w) }); },
  });
});

/** @type {Way} */
export const deepTread = paced([[0, 0], [760, 1500], [950, 2050], [1090, 2230], [1300, 2650], [1550, 3100]], (w) => {
  const { S, F, lo: g, me: p, k, view: v } = w, dir = free(w), GO = [40, 760], ROAR = 960, END = 1540, R = 62 * k, x0 = dir > 0 ? v.l + v.w + 90 * k : v.l - 90 * k, far = Math.min(170 * k, v.h * .28), low = p.y + far < v.t + v.h ? 1 : -1; let done = false, dust0 = 0;
  // путь под листом: из-за края, дугой мимо соседей, и встал под своей плиткой
  const way = curve([[x0, p.y + low * far * .9], [mix(x0, p.x, .4), p.y + low * far * 1.05], [p.x - dir * p.w * .35, p.y + low * far * .8], [p.x - dir * p.w * .75, p.y + low * far * .1], [p.x - dir * p.w * .4, p.y - low * 26 * k], [p.x, p.y]], 12), N = way.length - 1, pos = (/** @type {number} */ q) => { const i = clamp(q) * N, a = way[Math.floor(i)], b = way[Math.ceil(i)], f = i % 1; return /** @type {P} */ ([mix(a[0], b[0], f), mix(a[1], b[1], f)]); }, along = (/** @type {number} */ t) => mix(part(t, GO[0], GO[1]), both(part(t, GO[0], GO[1])), .55);
  const near = w.list.filter((q) => q.el !== p.el);
  return { ms: 1550, begin() {
    ride(w, p.el, 0, END, (t) => { const q = hill(t, GO[1] - 130, GO[1] + 60, ROAR + 20, ROAR + 110), j = t > GO[1] && t < ROAR ? Math.sin(t / 11) * 1.4 * part(t, GO[1], ROAR) : 0, z = t < ROAR ? 0 : Math.exp(-(t - ROAR) / 90) * Math.cos((t - ROAR) / 26); return { transform: css(j, -10 * k * q + 6 * z, 0, 1 + .075 * q - .05 * z), filter: `brightness(${(1 + .12 * q).toFixed(2)})` }; }, 80);
    for (const q of near) { const d = Math.hypot(q.x - p.x, q.y - p.y) || 1, a = (q.x - p.x) / d, b = (q.y - p.y) / d, T = ROAR + d * .3, f = Math.exp(-Math.max(0, d - 90 * k) / (210 * k)); ride(w, q.el, 0, END, (t) => { let up = 0, tilt = 0; if (t < ROAR) { const [x, y] = pos(along(t)), e = Math.exp(-(((x - q.x) / (R + q.w * .34)) ** 2) - (((y - q.y) / (R * .8 + q.h * .3)) ** 2)); up = e; tilt = e * clamp((q.x - x) / (q.w * .5), -1, 1); } const s = t < T ? 0 : hill(t, T, T + 80, T + 230, Math.min(END, T + 480)) * f, j = Math.sin(t / 13) * 1.7 * s; return { transform: css(a * 19 * k * s + j, b * 19 * k * s - 9 * k * up, tilt * 3.4, 1 + .05 * up - .05 * s), filter: `saturate(${(1 - .65 * s).toFixed(2)}) brightness(${(1 + .1 * up - .2 * s).toFixed(2)})` }; }, 90); }
  }, step(t) {
    // между плитками видно, как лист вспух мягким бугром: свет сверху, тень под ним, у подошвы сыплется пыль
    if (t < ROAR) { const [x, y] = pos(along(t)), a = part(t, GO[0], 160) * (1 - part(t, GO[1], ROAR)); if (a > 0) w.gaps(g, () => { const lump = (/** @type {number} */ ox, /** @type {number} */ oy, /** @type {number} */ r, /** @type {string} */ c) => at(g, x + ox, y + oy, 0, 1.3, .86, () => { const l = g.createRadialGradient(0, 0, 0, 0, 0, r); l.addColorStop(0, c); l.addColorStop(.45, c.replace(/[\d.]+\)$/, (v) => `${+v.slice(0, -1) * .5})`)); l.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = l; g.fillRect(-r, -r, r * 2, r * 2); }); lump(R * .2, R * .62, R * 1.25, `rgba(4, 3, 10, ${.6 * a})`); lump(-R * .15, -R * .3, R * 1.2, `rgba(176, 160, 204, ${.42 * a})`); }); if (t - dust0 > 40 && t > 90 && t < GO[1]) { dust0 = t; dust(w, x, y + R * .5, R * 1.7, 3); if (often(.8)) F.shard(x + rnd(-R, R) * .7, y + R * .4, rnd(-60, 60), rnd(-150, -50), rnd(1.6, 3.6) * k, ['#cdbfb2', '#7d7078', ''], { life: rnd(.35, .6) }); } }
    // рык: воздух вышибает во все стороны
    if (!done && t >= ROAR) { done = true; for (let i = 26; i--;) { const a = rnd(0, TAU), s = rnd(180, 520) * Math.min(1.5, w.f); F.puff('dust', p.x + Math.cos(a) * p.w * .5, p.y + Math.sin(a) * p.h * .5, Math.cos(a) * s, Math.sin(a) * s * .8, 6 * k, rnd(16, 34) * k, rnd(.3, .6), { a: .75 }); } burst(w, p.x, p.y, 26, 'fire', 420 * Math.min(1.4, w.f)); }
    if (t > ROAR && t < ROAR + 420) for (let i = 0; i < 2; i++) { const z = part(t, ROAR + i * 70, ROAR + 330 + i * 70); if (z <= 0 || z >= 1) continue; const e = out(z, 1.5) * 210 * k * Math.min(1.4, w.f); for (const [W, al] of [[38, .05], [24, .07], [11, .1]]) { g.beginPath(); g.roundRect(p.l - e, p.t - e, p.w + 2 * e, p.h + 2 * e, 10 + e); g.lineWidth = W * k * (1 - z * .5); g.strokeStyle = `rgba(255, 226, 206, ${al * (1 - z) * 2})`; g.stroke(); } }
  } };
});

/** Лист треснул под тяжестью: тонкие ломаные щели от середины, к концу сходят на нет, по одному краю свет. q — насколько разошлось. @param {CanvasRenderingContext2D} g @param {number} s @param {number} q @param {number} al @param {number} id */
function crush(g, s, q, al, id) {
  const n = 7, slit = (/** @type {P} */ o, /** @type {number} */ a, /** @type {number} */ L, /** @type {number} */ W, /** @type {number} */ d) => { let [x, y] = o, z = a; /** @type {P[]} */ const p = [o]; for (let i = 1; i < 6; i++) { z = a + (hash(d + i * 7) - .5) * .8; x += Math.cos(z) * L / 5; y += Math.sin(z) * L / 5 * .78; p.push([x, y]); } const e = (/** @type {number} */ i, /** @type {number} */ m) => /** @type {P} */ ([p[i][0] - Math.sin(a) * m * W * (1 - i / 5), p[i][1] + Math.cos(a) * m * W * (1 - i / 5)]); line(g, p.map((_, i) => { const [u, v] = e(i, 1); return /** @type {P} */ ([u + .7, v + 1]); }), [[1.1, 'rgba(255, 214, 180, .55)']]); poly(g, [...p.map((_, i) => e(i, -1)), ...p.map((_, i) => e(5 - i, 1))], true); g.fillStyle = '#08050d'; g.fill(); return p; };
  g.save(); g.globalAlpha *= al; g.lineJoin = 'round'; for (let i = 0; i < n; i++) { const a = i / n * TAU + hash(id * 11 + i) * .7, L = s * mix(.85, 1.7, hash(id * 5 + i)) * q, p = slit([0, 0], a, L, s * .045, id * 17 + i * 31); if (hash(id + i * 3) > .4) slit(p[2], a + (i % 2 ? .8 : -.8), L * .45, s * .028, id * 23 + i * 13); } g.restore();
}

/** @type {Way} */
export const heavySteps = paced([[0, 0], [140, 260], [230, 460], [370, 800], [460, 1000], [600, 1380], [760, 1650], [1000, 2350], [1310, 2950]], (w) => {
  const { S, F, hi: g, me: p, k } = w, q = foe(w, 130), dx = q.x - p.x, dy = q.y - p.y, D = Math.hypot(dx, dy) || 1, A = Math.atan2(dy, dx), same = q.el === p.el, STEP = [150, 380, 610], FLEE = 640, END = 1300, s = 30 * k, stop = Math.max(.5, 1 - (q.w * .5 * Math.abs(dx) / D + 26 * k) / D), done = [false, false, false];
  // три тяжёлых шага от плитки к соседней: левый, правый и последний, у самого её края
  const foot = STEP.map((T, i) => { const u = mix(.16, 1, i / 2) * stop, o = (i % 2 ? 1 : -1) * 17 * k * (i === 2 ? .3 : 1); return { T, x: p.x + dx * u - dy / D * o, y: p.y + dy * u + dx / D * o, f: .6 + .3 * i }; });
  return { ms: 1310, begin() { ride(w, p.el, 0, 420, (t) => { const z = hump(t, 20, 150), y = t < 150 ? 0 : Math.exp(-(t - 150) / 80) * Math.cos((t - 150) / 28); return { transform: css(-dx / D * 6 * z, -dy / D * 5 * z + 4 * y, 0, 1 + .03 * z - .03 * y) }; }, 30);
    if (!same) ride(w, q.el, STEP[0], END, (t) => { const j = foot.reduce((h, c) => h + (t < c.T ? 0 : Math.exp(-(t - c.T) / 80) * Math.cos((t - c.T) / 22) * c.f), 0), cold = hill(t, STEP[1], FLEE + 60, 1020, END), f = hill(t, FLEE, FLEE + 130, 980, END), tr = Math.sin(t / 12) * 1.5 * cold; return { transform: css(dx / D * 26 * k * f + tr, dy / D * 15 * k * f + 5 * j, -Math.sign(dx || 1) * 3.4 * f, 1 - .08 * cold), filter: `saturate(${(1 - .75 * cold).toFixed(2)}) brightness(${(1 + .16 * cold).toFixed(2)})` }; }, 70); }, step(t) {
    foot.forEach((c, i) => { if (t < c.T) return; const z = over(part(t, c.T, c.T + 110)), al = 1 - part(t, 960 + i * 60, 1220 + i * 30); if (al > 0) at(g, c.x, c.y, 0, 1, 1, () => crush(g, s * (.8 + .3 * i), z, al, i + 2)); if (done[i]) return; done[i] = true; shove(S, c, { push: 5 + 4 * i, far: 100 + 30 * i, list: rest(w, q) }); dust(w, c.x, c.y + s * .3, s * 2.2, 7 + 2 * i); for (let j = 6 + 2 * i; j--;) F.shard(c.x, c.y, rnd(-150, 150), rnd(-220, -40), rnd(1.6, 4) * k, ['#cdbfb2', '#7d7078', ''], { life: rnd(.3, .55) }); if (i === 2) burst(w, c.x, c.y, 18, 'fire', 260); });
    // последний выдох в лицо соседней: тёплый пар
    if (t > FLEE + 60 && t < FLEE + 260 && often(1)) { const c = foot[2]; F.puff('fog', c.x, c.y - 8 * k, Math.cos(A) * rnd(90, 240) + rnd(-30, 30), Math.sin(A) * rnd(90, 240) + rnd(-40, 20), 5 * k, rnd(16, 30) * k, rnd(.3, .5), { a: .45 }); }
  } };
});

/** @type {Way} */
export const pearlPlates = paced([[0, 0], [380, 560], [800, 1400], [940, 2150], [1240, 2650], [1610, 3200]], (w) => {
  const { S, F, hi: g, me: p, k, view: v } = w, el = kindOf(w), c = TINT[el], HIT = 380, CUT = 940, OFF = [1240, 1600], pad = 15 * k, R = 13 * k, P = 2 * (p.w + p.h), n = Math.max(18, Math.round(P / (R * 1.15))), A = .86, C = Math.cos(A), N = Math.sin(A); let hit = false;
  /** Место на обводе плитки: u — доля периметра от верхнего левого угла по часовой. @param {number} u @param {number} [d] отступ наружу @returns {{x: number, y: number, a: number}} */
  const rim = (u, d = pad) => { const r = d + 10, a = p.w - 20, b = p.h - 20, q = r * Math.PI / 2; let e = ((u % 1) + 1) % 1 * 2 * (a + b + 2 * q); for (const [L, x, y, n] of [[a, p.l + 10, p.t + 10, -1], [b, p.l + 10 + a, p.t + 10, 0], [a, p.l + 10 + a, p.t + 10 + b, 1], [b, p.l + 10, p.t + 10 + b, 2]]) { const N1 = n * Math.PI / 2, cx = Math.cos(N1), cy = Math.sin(N1); if (e < L) return { x: x + cx * r - cy * e, y: y + cy * r + cx * e, a: N1 }; e -= L; if (e < q) { const z = N1 + e / r; return { x: x - cy * L + Math.cos(z) * r, y: y + cx * L + Math.sin(z) * r, a: z }; } e -= q; } return { x: p.l + 10, y: p.t - d, a: -Math.PI / 2 }; };
  const u0 = 0, plates = Array.from({ length: n }, (_, i) => { const u = (i + .5) / n, e = ((u - u0 + 1.5) % 1) - .5; return { u, d: Math.abs(e) * 2, s: e < 0 ? -1 : 1 }; }).sort((a, b) => b.d - a.d), spot = rim(u0, pad + 4 * k), far = Math.min((spot.y - v.t + 90 * k) / N, 460 * k), src = /** @type {P} */ ([spot.x - C * far, spot.y - N * far]);
  return { ms: 1610, begin() { ride(w, p.el, 0, 1600, (t) => { const push = hill(t, HIT, HIT + 80, CUT - 60, CUT + 160), j = push * Math.sin(t / 14) * .9; return { transform: css(4 * push + j, 4 * push, 0, 1 - .02 * push) }; }, 60); }, step(t) {
    // пластины встают там, куда дошла стихия, и держат её в стороне от плитки
    const go = out(part(t, HIT, HIT + 420), 1.3), gone = both(part(t, OFF[0], OFF[1])); if (t > HIT - 140 && gone < 1) behind(g, p, 0, () => { for (const { u, d, s } of plates) { const z = over(clamp((go * 1.15 - d) * 6 + (d < .12 ? part(t, HIT - 140, HIT) : 0))) * (1 - inn(clamp(gone * 1.7 - (1 - d) * .7), 1.3)); if (z <= .02) continue; const q = rim(u, pad * .42), hot = clamp(1 - Math.abs(go * 1.1 - d) * 3) * (1 - part(t, CUT, CUT + 200)), heat = Math.max(hot, d < .2 ? .7 * hill(t, HIT, HIT + 60, CUT, CUT + 200) : 0); at(g, q.x, q.y, q.a + s * (Math.PI / 2 - .2), z, z, () => { const shape = () => { g.beginPath(); g.moveTo(-R, -R * .5); g.quadraticCurveTo(R * .5, -R * .74, R * 1.15, 0); g.quadraticCurveTo(R * .5, R * .74, -R, R * .5); g.closePath(); }; shape(); ink(g, wash(g, -R, 0, R * 1.1, 0, ['#3c3468', '#8f86bd', '#d9d2ee']), 1.4, '#231c44'); line(g, [[-R * .4, 0], [R * .8, 0]], [[1.2, 'rgba(255, 250, 240, .6)']]); if (heat > .03) { shape(); g.fillStyle = `rgba(${RGB[el]}, ${.6 * heat})`; g.fill(); } }); } });
    // струя: бьёт из-за края, раздваивается и бежит по пластинам, не касаясь плитки
    const head = inn(part(t, HIT - 230, HIT), 1.2), tail = inn(part(t, CUT - 60, CUT + 130), 1.2); if (head > tail + .06) torrent(g, run(20, (u) => { const q = mix(tail, head, u); return /** @type {P} */ ([mix(src[0], spot.x, q), mix(src[1], spot.y, q)]); }), (u) => 23 * k * Math.min(1, u * 5 + .2) * (u > .92 ? 1.15 : 1), el, t);
    if (t > HIT) { const a = go * .47, b = inn(part(t, CUT + 60, CUT + 330), 1.2) * .47; if (a > b + .03) for (const s of [-1, 1]) torrent(g, run(34, (u) => { const q = rim(u0 + s * mix(b, a, u), pad + 12 * k); return /** @type {P} */ ([q.x, q.y]); }), (u) => 14 * k * Math.min(1, u * 8 + .5, (1 - u) * 5 + .12), el, t, s + 2); if (go > .3 && t < CUT + 300 && often(1.2)) { const q = rim(u0 + (Math.random() < .5 ? -1 : 1) * a, pad + 14 * k); F.dot('d', q.x, q.y, rnd(-50, 50), rnd(-40, 70), { c: [c[0], c[1]], r: rnd(1.2, 3) * k, life: rnd(.3, .55), fall: 420 }); } F.light(w.lo, spot.x, spot.y, 60 * k, .5 * hill(t, HIT, HIT + 60, CUT, CUT + 200), RGB[el]); }
    if (!hit && t >= HIT) { hit = true; shove(S, spot, { push: 8, far: 140, list: rest(w) }); burst(w, spot.x, spot.y, 34, el, 380); }
  } };
});

// ── СТИХИИ ──

/** @type {Way} */
export const fireLashes = paced([[0, 0], [540, 1000], [680, 1270], [790, 1750], [1000, 2150], [1250, 2700]], (w) => {
  const { S, F, me: p, k } = w, q = foe(w, 210 * Math.min(1.4, w.f)), dx = q.x - p.x, dy = q.y - p.y, D = Math.hypot(dx, dy) || 1, BITE = [540, 680], PULL = 800, OFF = [880, 1240], W = 20 * k, nx = -dy / D, ny = dx / D, same = q.el === p.el; const hit = [false, false];
  const paths = [-1, 1].map((s) => { const x0 = p.x + s * p.w * .3, side = Math.min(D * .3, 74 * k); return curve([[x0, p.y], [p.x + s * (p.w * .5 + 12 * k), p.y + clamp(dy * .12, -16 * k, 16 * k)], [mix(p.x + s * p.w * .5, q.x, .45) + nx * side * s, mix(p.y, q.y, .5) + ny * side * s], [q.x - dx / D * 12 * k + nx * s * q.w * .16, q.y - dy / D * 8 * k + ny * s * 12 * k]], 14); });
  return { ms: 1250, begin() { ride(w, p.el, 0, 1240, (t) => { const z = hill(t, 40, 200, OFF[0], OFF[1]), y = hump(t, PULL - 60, PULL + 200); return { transform: css(-dx / D * 7 * y, -dy / D * 7 * y, 0, 1 + .02 * z), filter: `brightness(${(1 + .25 * z).toFixed(2)}) sepia(${(.3 * z).toFixed(2)})` }; }, 36); if (!same) ride(w, q.el, BITE[0], 1200, (t) => { const a = Math.exp(-(t - BITE[0]) / 70) * Math.cos((t - BITE[0]) / 26), b = t < BITE[1] ? 0 : Math.exp(-(t - BITE[1]) / 70) * Math.cos((t - BITE[1]) / 26), y = hump(t, PULL - 40, PULL + 330); return { transform: css(dx / D * 6 * (a + b) - dx / D * 20 * k * y, dy / D * 6 * (a + b) - dy / D * 14 * k * y, 2 * (a - b)) }; }, 40); }, step(t) {
    const g = w.hi, y = hump(t, PULL - 40, PULL + 330) * 18 * k; behind(g, p, 0, () => paths.forEach((path, i) => { const go = part(t, 50 + i * 90, BITE[i]), h = go < .72 ? both(go / .72) * .8 : go < .86 ? .8 - .04 * Math.sin((go - .72) / .14 * Math.PI) : mix(.8, 1, inn((go - .86) / .14, 1.6)), z = h * (1 - both(part(t, OFF[0] + i * 50, OFF[1] - 40 + i * 40))); if (z <= .03) return; const l = span(path, 0, z).map(([x, v], j, all) => { const u = j / (all.length - 1), s = Math.sin(j * .42 - t / 60) * 7 * k * Math.sin(u * Math.PI); return /** @type {P} */ ([x + nx * s - dx / D * y * u, v + ny * s - dy / D * y * u]); }); if (l.length > 3) torrent(g, l, (u) => W * Math.min(1, u * 4 + .3) * mix(1, .1, u ** .8), 'fire', t, i); if (often(.7)) { const [x, v] = l[Math.floor(rnd(0, l.length - 1))]; F.spark(x, v, rnd(-40, 40), rnd(-120, -20), 'fire', { fall: -40 }); } }));
    BITE.forEach((T, i) => { if (hit[i] || t < T) return; hit[i] = true; const [x, v] = paths[i][paths[i].length - 1]; burst(w, x, v, 26, 'fire', 340); F.puff('fire', x, v, 0, -40, 6 * k, 20 * k, .35, { a: .8 }); shove(S, { x, y: v }, { push: 5, far: 100, list: rest(w, q) }); });
    // два прокола на соседней плитке: горят и остывают
    BITE.forEach((T, i) => { const z = part(t, T, T + 560); if (t < T || z >= 1) return; const [x, v] = paths[i][paths[i].length - 1]; at(g, x - dx / D * y, v - dy / D * y, Math.atan2(dy, dx), 1, 1, () => { g.beginPath(); g.ellipse(0, 0, 9 * k * (1 - z * .4), 4.6 * k * (1 - z * .4), 0, 0, TAU); g.fillStyle = `rgba(255, 232, 160, ${1 - z})`; g.fill(); g.strokeStyle = `rgba(214, 70, 20, ${1 - z})`; g.lineWidth = 2.4; g.stroke(); }); });
    if (t > BITE[0] && t < 1240) F.light(g, q.x, q.y, q.w * .55, .4 * (1 - part(t, OFF[0], 1240)), '255, 130, 50');
  } };
});

/** @type {Way} */
export const riverForm = paced([[0, 0], [420, 680], [830, 1450], [1070, 2250], [1200, 2450], [1580, 3200]], (w) => {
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
  'sharpen-the-blade': [honeBlade, 2900], 'sun-shield': [sunRebuke, 2750],
  'arms-of-the-astral-self': [jadePalms, 2750], 'awakened-astral-self': [jadeLotus, 3250],
  'draconic-strike': [scaleRake, 3000], 'wings-unfurled': [windRise, 2900], 'aspect-of-the-wyrm-fear': [deepTread, 3150], 'wyrm-frighten': [heavySteps, 3000], 'aspect-of-the-wyrm-resist': [pearlPlates, 3250],
  'fangs-of-the-fire-snake': [fireLashes, 2750], 'shape-the-flowing-river': [riverForm, 3250],
};
