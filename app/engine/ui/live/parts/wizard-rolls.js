// БРОСКИ ВОЛШЕБНИКА (заход 3, порция 5.8). Общее устройство: ../../roll-fx/forms.js. Вещи: wizard-draw.js.
//
// СЦЕНАРИИ
//  всплеск мощи — кубик заклинания уже лежит. Три серпа чужой силы, пойманные раньше, сходятся к нему по спирали и входят один за
//    другим, каждый поворачивает его и вгоняет глубже; третий вошёл, и кубик выдохнул всё разом: раскат силы по листу.
//  магическое отражение: спасбросок — провалившийся кубик лежит; под него с края въезжает пластина силы, поддевает и подбрасывает,
//    пластина пружинит и уходит.
//  единство со словом — над кубиками раскрыта живая книга. Сверху слева летит смертельный удар, она захлопывается на нём: он бьётся
//    внутри, из щелей свет. Переплёт лопнул, страницы разлетелись, на лету с них осыпаются буквы: столько заклинаний книга забыла.
//  агрессивное притяжение — кубик ударил, и лист под ним провалился: всё, что лежало вокруг, камни и крошка, рвётся ВНУТРЬ, к нему,
//    и бьёт его второй раз, со всех сторон сразу. Наружу не летит ничего.
//  агрессивное притяжение: падение — кубики не катятся, а падают: воздух над ними вытянуло в отвесные полосы. Удар, лист проседает
//    ступенями, края ступеней встают дыбом.

import { clamp, inn, mix, out, part, rnd } from '../kit.js';
import { carry, mid } from '../../roll-fx/forms.js';
import { crack, peal } from '../../roll-fx/draw.js';
import { at, hash, ink, leafOf, letter, line, mindBook, PAGE, poly, span, TAU, wash } from './wizard-draw.js';

/** @typedef {import('../../roll-fx/forms.js').Cast} Cast */
/** @typedef {import('../../roll-fx/stage.js').Fx} Fx */
/** @typedef {import('../../roll-fx/stage.js').Seen} Seen */
/** @typedef {[number, number]} P */
const lies = (/** @type {Seen} */ d) => d.die.state === 'rest' || d.die.state === 'done';
/** Камень листа. @param {CanvasRenderingContext2D} g @param {number} r @param {number} seed */
const rock = (g, r, seed) => { g.beginPath(); for (let i = 0; i < 6; i++) { const z = i / 6 * TAU, q = r * (.75 + .4 * hash(seed + i)); g.lineTo(Math.cos(z) * q, Math.sin(z) * q); } g.closePath(); ink(g, seed % 3 ? '#a59a88' : '#7d7365', 1.5); };

/** @type {Record<string, (c: Cast) => void>} */
export const FORMS = {
  'wizard-pull'(c) {
    const { S } = c; let end = -1, X = 0, Y = 0, bang = false; carry(c, { trail: .5, hit: .55 }); c.on.push((f) => { end = S.now; X = f.d.x; Y = f.d.y; S.hop(f.x, f.y, 1); });
    const IN = 330, bits = Array.from({ length: 26 }, (_, i) => ({ a: i / 26 * TAU + rnd(-.1, .1), R: rnd(80, 190), r: rnd(2.6, 7), T: rnd(0, 90), i }));
    S.run(() => {
      if (end < 0) return S.now > 1e9 ? false : c.dice.every((d) => d.die.state === 'out') ? false : undefined; const s = S.now - end; if (s > 820) return false; const p = mid(c.dice), g = S.lo; X = p.x; Y = p.y;
      // складки проседают к кубику: кольца сжимаются, а не расходятся
      for (let i = 0; i < 4; i++) { const u = part(s, i * 45, IN + 60 + i * 20); if (u <= 0 || u >= 1) continue; const R = mix(170 - i * 14, p.r * 1.1, inn(u, 1.7)), al = Math.sin(Math.min(1, u * 1.6) * Math.PI * .5) * (1 - part(u, .85, 1)); g.beginPath(); for (let j = 0; j <= 34; j++) { const z = j / 34 * TAU, q = R * (1 + .035 * Math.sin(z * 5 + i * 2)); g.lineTo(X + Math.cos(z) * q, Y + Math.sin(z) * q * .86); } g.closePath(); for (const [w, col] of /** @type {[number, string][]} */ ([[8, `rgba(14, 10, 20, ${.5 * al})`], [2.4, `rgba(236, 226, 206, ${al})`]])) { g.strokeStyle = col; g.lineWidth = w; g.stroke(); } }
      for (const b of bits) { const u = part(s, b.T, IN - 30 + b.T * .4); if (u >= 1) continue; const e = inn(u, 2.1), R = mix(b.R, p.r * .9, e), a = b.a + e * .5, x = X + Math.cos(a) * R, y = Y + Math.sin(a) * R * .9; if (e > .1) { const R0 = mix(b.R, p.r * .9, inn(Math.max(0, u - .13), 2.1)); line(g, [[X + Math.cos(b.a + e * .4) * R0, Y + Math.sin(b.a + e * .4) * R0 * .9], [x, y]], [[b.r * .9, 'rgba(236, 226, 206, .35)']]); } g.globalAlpha = Math.min(1, u * 9 + .2); at(g, x, y, u * 7 + b.i, 1, 1, () => rock(g, b.r, b.i)); g.globalAlpha = 1; }
      if (!bang && s >= IN) { bang = true; S.hop(X, Y, 1.7); S.tray?.thud?.(1); for (const d of c.dice) if (d.die.state === 'rest') S.tray?.bump?.(d.die, { h: 14, turn: .5, dx: 0 }); crack(S, X, Y, { n: 9, len: 78, ms: 520, w: 2.4 }); for (let i = 34; i--;) { const a = rnd(0, TAU), v = rnd(50, 260); S.spark(X + Math.cos(a) * p.r, Y + Math.sin(a) * p.r, Math.cos(a) * v, Math.sin(a) * v - 60, i % 3 ? 'steel' : 'force', { life: rnd(.2, .45) }); } }
      return undefined;
    });
  },

  'wizard-plunge'(c) {
    const { S } = c; let end = -1, two = false; carry(c, { trail: 0, hit: .9 }); c.on.push((f) => { end = S.now; S.hop(f.x, f.y, 1.7); S.tray?.thud?.(1); });
    S.run((t, dt) => {
      if (end < 0 && t > 3200) return false; const s = end < 0 ? 0 : S.now - end, fall = end < 0 ? Math.min(1, t / 120) : 1 - part(s, 0, 130); if (s > 760) return false;
      // отвесные полосы: воздух не успевает расступиться
      if (fall > 0) for (const [k, d] of c.dice.entries()) for (let i = 0; i < 7; i++) { const x = d.x + (i - 3) * d.r * .36, h = (130 + 120 * hash(i + k * 9)) * fall, y = d.y - d.r * (.2 + .5 * (1 - Math.abs(i - 3) / 3)), l = S.lo.createLinearGradient(0, y, 0, y - h); l.addColorStop(0, 'rgba(240, 234, 222, .8)'); l.addColorStop(1, 'rgba(240, 234, 222, 0)'); S.lo.strokeStyle = l; S.lo.lineWidth = i % 2 ? 1.6 : 3.6; S.lo.lineCap = 'round'; S.lo.beginPath(); S.lo.moveTo(x, y); S.lo.lineTo(x, y - h); S.lo.stroke(); }
      if (end >= 0) { const p = mid(c.dice), g = S.lo, w = Math.max(...c.dice.map((d) => Math.abs(d.x - p.x))) + p.r * 1.25, h = Math.max(...c.dice.map((d) => Math.abs(d.y - p.y))) + p.r * 1.2, al = 1 - part(s, 480, 760);
        // ступени провала с поднятыми краями
        for (let i = 2; i >= 0; i--) { const u = out(part(s, i * 55, 90 + i * 55), 2); if (u <= 0) continue; const W = w + (9 + i * 19) * u, H = h + (6 + i * 15) * u, pts = Array.from({ length: 13 }, (_, j) => { const z = j / 13 * TAU + i * .3, q = .9 + .2 * hash(j + i * 13); return /** @type {P} */ ([p.x + Math.cos(z) * W * q, p.y + Math.sin(z) * H * q]); }); poly(g, pts, true); g.lineJoin = 'round'; for (const [lw, col, dy] of /** @type {[number, string, number][]} */ ([[7, `rgba(14, 10, 18, ${.55 * al})`, 3], [2.6, `rgba(238, 228, 208, ${al * (1 - i * .2)})`, 0]])) { g.save(); g.translate(0, dy); poly(g, pts, true); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); g.restore(); } }
        if (s < 120) for (let i = Math.ceil(170 * dt); i--;) { const a = rnd(0, TAU); S.puff('dust', p.x + Math.cos(a) * w, p.y + Math.sin(a) * h, Math.cos(a) * rnd(60, 260), Math.sin(a) * rnd(40, 160) - 20, 8, rnd(20, 38), rnd(.4, .7), { a: .7, lo: true }); }
        if (!two && s >= 60) { two = true; for (const d of c.dice) for (let i = 14; i--;) { const a = rnd(0, TAU); S.shard(d.x + Math.cos(a) * w * .6, d.y + Math.sin(a) * h * .6, Math.cos(a) * rnd(60, 250), Math.sin(a) * rnd(40, 160), rnd(3, 7), ['#a59a88', '#5b5248', ''], { vz: rnd(160, 380) }); } }
      }
      return undefined;
    });
  },
};

/** Прибавка без кости. @type {Record<string, (S: Fx, d: Seen) => void>} */
export const GIFTS = {
  'power-surge'(S, d) {
    const T = [170, 300, 430], BOOM = 500; let n = 0, boom = false; const a0 = [-2.4, -.3, 1.8];
    S.run((t) => {
      if (t > 1000) return false; const g = S.hi;
      T.forEach((e, i) => { const u = part(t, e - 260, e); if (u <= 0 || u >= 1) return; const R = mix(190, d.r * 1.02, inn(u, 1.6)), a = a0[i] + (1 - inn(u, 1.3)) * -2.6, w = mix(34, 20, u), pts = (/** @type {number} */ s) => Array.from({ length: 13 }, (_, j) => { const z = j / 12, b = a + (z - .5) * 1.5, r = R + s * Math.sin(z * Math.PI) * w * .5; return /** @type {P} */ ([d.x + Math.cos(b) * r, d.y + Math.sin(b) * r]); }); g.globalAlpha = Math.min(1, u * 5); poly(g, [...pts(1), ...pts(-.55).reverse()], true); const l = g.createRadialGradient(d.x, d.y, Math.max(1, R - w), d.x, d.y, R + w); l.addColorStop(0, '#ffffff'); l.addColorStop(.5, '#a996ff'); l.addColorStop(1, '#5338c8'); ink(g, l, 2.4, '#1d1552'); g.globalAlpha = 1; if (i % 2 || t % 2 > 1) S.spark(d.x + Math.cos(a - .7) * R, d.y + Math.sin(a - .7) * R, rnd(-60, 60), rnd(-60, 60), 'force', { fall: 0, life: .25 }); });
      while (n < 3 && t >= T[n]) { const b = a0[n], C = -Math.cos(b), N = -Math.sin(b); if (d.die.state === 'rest') S.tray?.bump?.(d.die, { h: 4 + n * 3, turn: .35, dx: C * 5, dy: -N * 5 }); S.hop(d.x, d.y, .5 + n * .25); S.tray?.thud?.(.3 + n * .15); for (let i = 14; i--;) { const z = b + rnd(-1.1, 1.1), v = rnd(60, 340); S.spark(d.x + Math.cos(b) * d.r, d.y + Math.sin(b) * d.r, Math.cos(z) * v, Math.sin(z) * v, 'force', { fall: 0, life: rnd(.2, .4) }); } n++; }
      const lit = t < T[0] ? 0 : t < BOOM ? .2 + .5 * part(t, T[0], BOOM) : .8 * (1 - part(t, BOOM, 900)); if (lit > 0) S.light(S.lo, d.x, d.y, d.r * 3.6, lit, '150, 124, 255');
      if (!boom && t >= BOOM) { boom = true; peal(S, d.x, d.y, { R: 170, k: 1.1, ms: 430, rgb: '190, 176, 255' }); S.hop(d.x, d.y, 1.6); S.tray?.thud?.(.95); if (d.die.state === 'rest') S.tray?.bump?.(d.die, { h: 18, turn: .9, dx: 0 }); for (let i = 56; i--;) { const z = rnd(0, TAU), v = rnd(120, 620); S.spark(d.x + Math.cos(z) * d.r, d.y + Math.sin(z) * d.r, Math.cos(z) * v, Math.sin(z) * v, 'force', { fall: 0, life: rnd(.25, .6) }); } }
      return undefined;
    });
  },
  'arcane-deflection-save'(S, d) {
    const HIT = 230, OFF = span([430, 640]); let hit = false; const m = d.x > S.w * .5 ? 1 : -1, W = d.r * 2.5;
    S.run((t) => {
      if (t > 760) return false; const g = S.lo, q = inn(part(t, 0, HIT), 1.4), o = inn(part(t, ...OFF), 1.6), j = t < HIT ? 0 : Math.exp(-(t - HIT) / 90) * Math.cos((t - HIT) / 22), x = d.x + m * ((1 - q) * (S.w * .6 + W) + o * (S.w * .6 + W)), y = d.y + d.r * .5 - 9 * j, a = -m * (.16 + .22 * Math.max(0, j)), lit = t < HIT ? 0 : Math.exp(-(t - HIT) / 160);
      at(g, x, y, a, 1, 1, () => { const p = /** @type {P[]} */ ([[-W * .62, -d.r * .52], [W * .52, -d.r * .62], [W * .64, d.r * .5], [-W * .52, d.r * .62]]); g.save(); g.translate(3, 7); poly(g, p, true); g.fillStyle = 'rgba(20, 22, 70, .75)'; g.fill(); g.restore(); poly(g, p, true); ink(g, wash(g, -W * .5, -d.r, W * .5, d.r, [`rgba(214, 222, 255, ${.7 + .3 * lit})`, 'rgba(104, 124, 236, .75)']), 2.6, '#1b2260'); g.lineCap = 'round'; for (let i = -2; i <= 2; i++) { const X = i * W * .2 * 1; g.beginPath(); g.moveTo(X - m * -7, -d.r * .3); g.lineTo(X + m * -7, 0); g.lineTo(X - m * -7, d.r * .3); g.strokeStyle = `rgba(255, 255, 255, ${.45 + .55 * lit})`; g.lineWidth = 3; g.stroke(); } });
      if (!hit && t >= HIT) { hit = true; if (d.die.state === 'rest') S.tray?.bump?.(d.die, { h: 34, turn: -m * 1.1, dx: -m * 6 }); S.hop(d.x, d.y, 1.3); S.tray?.thud?.(.7, -m * .4, 0); for (let i = 36; i--;) { const z = -Math.PI / 2 + rnd(-1.4, 1.4), v = rnd(80, 480); S.spark(d.x + rnd(-.6, .6) * d.r, d.y + d.r * .5, Math.cos(z) * v, Math.sin(z) * v, i % 3 ? 'force' : 'steel', { life: rnd(.2, .5) }); } }
      return undefined;
    });
  },
};

/** @type {Record<string, (S: Fx, o: {e: any, dice: Seen[]}) => (() => void) | void>} */
const DEEDS = {
  'one-with-the-word'(S, { dice }) {
    let on = 0, shut = false, burst = false; const HIT = 360, POP = 720, END = 1500, a = .86, C = Math.cos(a), N = Math.sin(a), page = Array.from({ length: 20 }, (_, i) => ({ i, a: -Math.PI / 2 + (i / 19 - .5) * 4.4 + rnd(-.1, .1), v: rnd(120, 300), s: rnd(11, 17), w: rnd(-5, 5), ph: rnd(0, 6) }));
    S.run((t, dt) => {
      if (!on) { if (dice.every(lies)) on = t || 1; else if (t > 4000) return false; } const s = on ? t - on : -1; if (s > END) return false; const m = mid(dice); let R = 0; for (const d of dice) R = Math.max(R, Math.abs(d.y - m.y) + d.r); const z = clamp(S.w * .17, 52, 78), x = m.x, y = Math.max(z * .85 + 6, m.y - R - z * .72), come = out(part(t, 0, 260), 2), far = Math.min(y / N, x / C) + 120, g = S.hi;
      if (s < POP) { const c = s < 0 ? 0 : inn(part(s, HIT - 90, HIT), 2), jar = s > HIT ? Math.sin(s / 13) * (.05 + .1 * part(s, HIT, POP)) : 0, sw = 1 + .16 * part(s, HIT, POP);
        if (c < 1) at(g, x, y, 0, come * (1 - .3 * c), come, () => mindBook(g, z, mix(.3 + .12 * Math.sin(t / 130), 1.25, c), -1, 0));
        else at(g, x + jar * 40, y, jar, sw, sw, () => { // захлопнута на ударе: переплёт с двух сторон, свет из щелей
          const W = z * .74, H = z * .56, l = part(s, HIT, POP); g.save(); g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const b = i / 9 * TAU + .3, L = z * (1 + .55 * l * hash(i)) * (.7 + .5 * l); line(g, [[Math.cos(b) * W * .5, Math.sin(b) * H * .5], [Math.cos(b) * L, Math.sin(b) * L * .8]], [[9 * l + 2, 'rgba(255, 120, 70, .55)'], [3.4 * l + 1, '#fff3d6']]); } g.restore(); for (let i = 3; i >= 0; i--) { g.beginPath(); g.roundRect(-W + i * 2, -H + i * 3.4, W * 2, H * 2, 7); ink(g, i === 0 ? wash(g, -W, -H, W, H, ['#3f8c94', '#1d4854']) : i % 2 ? PAGE[0] : PAGE[1], 2, PAGE[3]); } g.strokeStyle = '#ffd98a'; g.lineWidth = 2; g.strokeRect(-W + 8, -H + 8, W * 2 - 16, H * 2 - 16); letter(g, 5, z * .27, '#ffd98a'); }); }
      if (s > HIT - 200 && s < HIT) { const f = (1 - inn(part(s, HIT - 200, HIT), 1.3)) * far; at(g, x - C * f, y - N * f, a, 1, 1, () => { g.beginPath(); g.moveTo(17, 0); g.bezierCurveTo(12, -21, -14, -15, -92, 0); g.bezierCurveTo(-14, 15, 12, 21, 17, 0); g.closePath(); ink(g, wash(g, 17, 0, -92, 0, ['#ffe6d6', '#e0483c', 'rgba(110, 14, 24, .05)']), 2, 'rgba(70, 8, 16, .7)'); }); }
      if (s > HIT && s < POP && Math.random() < 50 * dt) S.spark(x + rnd(-1, 1) * z * .7, y + rnd(-.5, .5) * z, rnd(-200, 200), rnd(-200, 100), 'fire', { life: .3 });
      if (!shut && s >= HIT) { shut = true; S.hop(x, y, 1.5); S.tray?.thud?.(.9); for (const d of dice) if (d.die.state === 'rest') S.tray?.bump?.(d.die, { h: 8, turn: rnd(-.12, .12), dx: 0 }); for (let i = 22; i--;) S.puff('dust', x + rnd(-1, 1) * z * .7, y + rnd(-.6, .6) * z, rnd(-160, 160), rnd(-90, 60), 5, rnd(12, 22), .4, { a: .6 }); }
      if (!burst && s >= POP) { burst = true; S.hop(x, y, 1.8); S.tray?.thud?.(.8); for (let i = 40; i--;) { const b = rnd(0, TAU), v = rnd(100, 560); S.spark(x, y, Math.cos(b) * v, Math.sin(b) * v, i % 2 ? 'mana' : 'gold', { life: rnd(.3, .7) }); } }
      // страницы: каждая планирует по-своему и теряет буквы
      if (s >= POP) { const u = (s - POP) / 1000, al = 1 - part(s, END - 330, END); for (const p of page) { const k = (1 - Math.exp(-u * 3.2)) / 3.2, X = x + Math.cos(p.a) * p.v * k * 2.2 + Math.sin(u * 6 + p.ph) * 14 * u, Y = y + Math.sin(p.a) * p.v * k * 1.6 + 62 * u * u; if (Y > m.y - R * .4 && Math.abs(X - m.x) < R * 1.5 + 20) continue; g.globalAlpha = al; at(g, X, Y, p.w * u + Math.sin(u * 5 + p.ph) * .4, Math.cos(u * 4 + p.ph) * .5 + .62, 1, () => leafOf(g, p.s, p.i, part(u, .08, .5))); g.globalAlpha = 1; if (u < .5 && Math.random() < 9 * dt) S.dot('s', X, Y, rnd(-30, 30), rnd(20, 90), { ramp: [[.5, '#ffd98a'], [1, '#b0722c']], r: rnd(1.2, 2.2), life: rnd(.3, .6) }); } }
      return undefined;
    });
  },
};

/** @param {Fx} S @param {{e: any, dice: Seen[]}} o */
export function deed(S, o) { return o.dice.length ? DEEDS[o.e.of]?.(S, o) : undefined; }
/** Чьи кубики гасят урон со своим рисунком. */
export const LESS = Object.keys(DEEDS);
/** @type {Record<string, import('../../roll-fx/book.js').Line>} */
export const BOOK = { 'violent-attraction': ['wizard-pull'], 'violent-attraction-fall': ['wizard-plunge'] };
