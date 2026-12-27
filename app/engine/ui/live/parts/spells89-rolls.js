// БРОСКИ ЗАКЛИНАНИЙ 8 И 9 КРУГА. Общее устройство: ../../roll-fx/forms.js; удар по уже разложенным кубикам (act): feats-rolls.js.
//
// СЦЕНАРИИ
//  клинок разрушения (сам удар и два удара бонусным действием): в воздухе раскрывается щель в пустоту, замахивается и проходит под кубиками; их подбрасывает
//    и разводит в стороны от разреза, края щели гаснут позже. Второй удар идёт следом и режет другим наклоном.
//  радужная стена, слой: сбоку надвигается светящаяся завеса одного цвета, того вида урона, что бросали; кубики проходят сквозь неё и выходят уже горящими,
//    шипящими, под током, во льду.
//  видение дальнего мира: стол под кубиками тонко вздувается, как плёнка, и за ней открывается живое чужое место; кубики качает на нём, потом плёнка стягивается.
//  смертельный ужас, конец хода: тени кубиков вытягиваются вверх, встают над ними и нависают; кубики дрожат; тени разом падают в них.
//  прожорливая пустота, раздавлен: между кубиками открывается точка без света; всё вокруг ползёт к ней, кубики сдвигает к середине и вдавливает в стол.

import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { put } from '../lens.js';
import { carry } from '../../roll-fx/forms.js';
import { chips, room, spray } from './maneuvers-rolls.js';
import { act, kick, often, wideOf } from './feats-rolls.js';
import { ready } from './redo2-rolls.js';
import { hold, once, ring } from './spells6a-kit.js';
import { DREAD, MAW } from './spells89-lens.js';
import { RIP, WORLDS } from './spells89-lens2.js';

/** @typedef {import('../../roll-fx/forms.js').Cast} Cast */
const LAYER = { fire: '255, 96, 48', acid: '255, 168, 60', elec: '255, 228, 100', poi: '100, 230, 116', cold: '96, 184, 255' };
/** Во сколько точек рисовать вещество на весь стол. @param {any} S @param {number} cap */
const res = (S, cap) => Math.min(1, Math.sqrt(cap / Math.max(1, S.w * S.h)));

/** @type {Record<string, (c: Cast) => void>} */
export const FORMS = {
  'nine-blade'(c) {
    const { S } = c, n = c.of % 2, one = once(), LEAD = 460, END = 1800 + n * 520, k = wideOf(S), CUT = [n * 520], ANG = [n ? .5 : -.42]; ready(RIP); carry(c, { trail: .2, hit: .3 }); let s = 0;
    act(c, LEAD + END, LEAD, ({ t, z, fx, fy, R }) => {
      if (!s) s = room(S, fx); const u = z - LEAD, L = clamp(R * 2.3 + 90 * k, 150, Math.min(S.w * .9, 400)), B = L * .2, pw = hold(z, n * 520, n * 520 + 260, LEAD + CUT[CUT.length - 1] + 340, LEAD + END - 420), hang = [fx - s * L * .1, Math.max(B, fy - R - 74 * k), s > 0 ? -.2 : Math.PI + .2];
      // замах: щель отходит назад и проходит сквозь стол под кубиками
      const pose = (/** @type {number} */ i, /** @type {number} */ q) => { const a = ANG[i] * s, x = Math.cos(a) * s, y = Math.sin(a) * s; return [fx + x * mix(-.7, .5, q) * L, fy + y * mix(-.7, .5, q) * L, (s > 0 ? 0 : Math.PI) + a]; };
      let P = hang; CUT.forEach((T, i) => { const w0 = both(part(u, T - 330, T - 60)), q = inn(part(u, T - 60, T + 120), 1.4), p = pose(i, q); P = P.map((v, j) => mix(v, p[j], w0)); }); const back = both(part(u, CUT[CUT.length - 1] + 240, CUT[CUT.length - 1] + 620)); P = P.map((v, j) => mix(v, hang[j], back));
      const hit = CUT.reduce((m, T) => Math.max(m, Math.exp(-Math.abs(u - T - 30) / 90)), 0);
      if (pw > .01) { S.lo.save(); S.lo.translate(P[0], P[1]); S.lo.rotate(P[2]); if (s < 0) S.lo.scale(1, -1); put(S.lo, RIP, -L / 2, -B / 2, L, B, 1.4, { t: t / 1000, PW: pw, HIT: Math.min(1, hit), DR: [P[0] * .012, P[1] * .012] }); S.lo.restore(); S.light(S.lo, P[0], P[1], L * .6, .4 * pw, '216, 90, 200'); }
      // разрез в столе: светлая щель, она затягивается
      CUT.forEach((T, i) => { const v = u - T; if (v < 0) return; const al = 1 - part(v, 260, 900), a = ANG[i] * s, h = L * .52 * out(part(v, 0, 130), 2); if (al > 0) { S.lo.save(); S.lo.translate(fx, fy); S.lo.rotate(a); S.lo.globalCompositeOperation = 'lighter'; for (const [w0, col] of /** @type {[number, string][]} */ ([[9 * k, `rgba(200, 60, 190, ${(.34 * al).toFixed(2)})`], [2.6 * k, `rgba(255, 220, 255, ${(.95 * al).toFixed(2)})`]])) { S.lo.fillStyle = col; S.lo.beginPath(); S.lo.moveTo(-h, 0); S.lo.lineTo(0, -w0 * al); S.lo.lineTo(h, 0); S.lo.lineTo(0, w0 * al); S.lo.fill(); } S.lo.restore(); }
        one(i, true, () => { S.tray?.thud?.(1.1); S.hop(fx, fy, 1.5); for (const d of c.dice) { const n = [-Math.sin(a), Math.cos(a)], sd = (d.x - fx) * n[0] + (d.y - fy) * n[1] >= 0 ? 1 : -1; kick(S, [d], { h: 14, dx: n[0] * sd * 16 + Math.cos(a) * s * 14, dy: n[1] * sd * 12, turn: sd * .16, dur: .5 }); } for (const m of [0, Math.PI]) spray(S, fx, fy, a + m, .3, 30, 640, 'psy', { ramp: [[.35, '#ffffff'], [1, '#d84fb4']] }); chips(S, fx, fy, a, 3, 12, 360, ['#f4e8ff', '#8a5f98', ''], 4.5); }); });
      return undefined;
    });
  },

  'nine-layer'(c) {
    const { S } = c, m = Object.hasOwn(LAYER, c.m) ? /** @type {keyof typeof LAYER} */ (c.m) : 'fire', rgb = LAYER[m], one = once(), LEAD = 760, END = 1900, k = wideOf(S); carry(c, { trail: .2, hit: .3 }); let s = 0;
    act(c, LEAD + END, LEAD, ({ t, z, dt, fx, fy, R, r }) => {
      if (!s) s = room(S, fx); const u = z - LEAD, al = hold(z, 0, 240, LEAD + 460, LEAD + 1040), X = fx + s * mix(R + S.w * .42, -R - S.w * .34, .5 * out(part(z, 0, LEAD), 1.5) + .5 * both(part(u, 0, 1000))), low = Math.max(...S.all.map((d) => d.y + d.r)) + 6, top = Math.max(0, fy - R - 190 * k);
      // завеса: складки света, ближняя кромка ярче; тень кубиков ложится за неё
      if (al > .01) { S.lo.save(); S.lo.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const q = i / 8, w0 = (22 + 16 * Math.sin(t / 380 + i * 1.7)) * k, x = X + s * (q * 86 - 12) * k + Math.sin(t / 460 + i * 1.1) * 9 * k, G = S.lo.createLinearGradient(0, top, 0, low), a = (.34 - .24 * q) * al * (.75 + .25 * Math.sin(t / 240 + i * 2.3)); G.addColorStop(0, `rgba(${rgb}, 0)`); G.addColorStop(.45, `rgba(${rgb}, ${(a * .7).toFixed(3)})`); G.addColorStop(1, `rgba(${rgb}, ${a.toFixed(3)})`); S.lo.fillStyle = G; S.lo.beginPath(); S.lo.moveTo(x - w0 * .5, low); S.lo.bezierCurveTo(x - w0 * .2, mix(low, top, .4), x - w0 * 1.1, mix(low, top, .7), x - w0 * .4, top); S.lo.lineTo(x + w0 * .4, top); S.lo.bezierCurveTo(x + w0 * .1, mix(low, top, .7), x + w0 * 1.1, mix(low, top, .4), x + w0 * .5, low); S.lo.fill(); } const e = S.lo.createLinearGradient(0, top, 0, low); e.addColorStop(0, 'rgba(255, 255, 255, 0)'); e.addColorStop(1, `rgba(255, 255, 255, ${(.8 * al).toFixed(2)})`); S.lo.strokeStyle = e; S.lo.lineWidth = 1.6 * k; S.lo.beginPath(); for (let j = 0; j <= 10; j++) S.lo.lineTo(X + Math.sin(t / 460 + j * .6) * 6 * k, mix(low, top, j / 10)); S.lo.stroke(); S.lo.restore(); S.light(S.lo, X, low - 20, 120 * k, .7 * al, rgb); if (often(26, dt)) S.spark(X + rnd(-20, 60) * s, rnd(top, low), rnd(-20, 20), rnd(-60, -10), 'gold', { fall: 0, life: .5, ramp: [[.4, '#ffffff'], [1, `rgb(${rgb})`]] }); }
      // каждый кубик отвечает, когда кромка дошла до него
      S.all.forEach((d, i) => { const in_ = s > 0 ? X < d.x + 4 : X > d.x - 4; one(i, in_ && z > 60, () => { S.tray?.thud?.(.45); if (c.dice.includes(d)) kick(S, [d], { h: 9, dx: -s * 13, turn: -s * .14, dur: .45 }); spray(S, d.x, d.y, s > 0 ? Math.PI : 0, 1.2, 9, 380, m === 'cold' ? 'ice' : m); if (m === 'cold') chips(S, d.x, d.y, s > 0 ? Math.PI : 0, 1.4, 5, 300, ['#f1fbff', '#8fc2e4', '#ffffff'], 5); at.set(d, z); }); const T = at.get(d); if (T && z - T < 950) for (let n = often(16 * (1 - (z - T) / 950), dt); n--;) { const x = d.x + rnd(-1, 1) * r, y = d.y + rnd(-1, .4) * r; if (m === 'fire') S.puff('fire', x, y, rnd(-20, 20), rnd(-130, -60), 7, rnd(14, 24), rnd(.25, .45), { add: true, lo: true, a: .8 }); else if (m === 'elec') S.spark(x, y, rnd(-300, 300), rnd(-300, 300), 'elec', { fall: 0, life: .14 }); else S.puff(m === 'cold' ? 'fog' : m, x, y, rnd(-24, 24), m === 'cold' ? rnd(6, 26) : rnd(-46, -12), 6, rnd(16, 28), rnd(.5, .9), { a: .5, lo: true }); } });
      return undefined;
    }); const at = new Map();
  },

  'nine-vision'(c) {
    const { S } = c, one = once(), LEAD = 420, END = 2300, k = wideOf(S); ready(WORLDS); carry(c, { trail: .2, hit: .3 });
    act(c, LEAD + END, LEAD, ({ t, z, dt, fx, fy, R }) => {
      const u = z - LEAD, op = out(part(z, 100, LEAD + 260), 2) * (1 - inn(part(u, 1600, 2200), 1.8)), low = Math.max(...S.all.map((d) => d.y + d.r)) + 8, H = (low - Math.max(0, fy - R - 60 * k)) * op, W = Math.min(S.w - 12, R * 2 + 130 * k) * op, cy = low - (low - Math.max(0, fy - R - 60 * k)) / 2;
      if (op > .02 && W > 0 && H > 0) { S.lo.save(); S.lo.globalAlpha = Math.min(1, op * 1.3); const D = Math.min(1, res(S, 200000)); S.lo.beginPath(); S.lo.ellipse(fx, cy, W / 2 * (1 + .02 * Math.sin(t / 190)), H / 2 * (1 + .03 * Math.cos(t / 230)), 0, 0, 6.2832); S.lo.clip(); put(S.lo, WORLDS, fx - W / 2, cy - H / 2, W, H, D, { B: [W / 2, H / 2, W, H], W: [1, 0, 0, 0], SPL: 0, t: t / 1000, AL: 1, WIDE: 0 }); S.lo.restore(); const G = S.lo.createRadialGradient(0, 0, .62, 0, 0, 1.12); G.addColorStop(0, 'rgba(12, 6, 18, 0)'); G.addColorStop(.72, 'rgba(12, 6, 18, .8)'); G.addColorStop(.8, `rgba(240, 150, 220, ${(.75 * op).toFixed(2)})`); G.addColorStop(1, 'rgba(200, 80, 180, 0)'); S.lo.save(); S.lo.translate(fx, cy); S.lo.scale(W / 2, H / 2); S.lo.fillStyle = G; S.lo.beginPath(); S.lo.arc(0, 0, 1.12, 0, 6.2832); S.lo.fill(); S.lo.restore(); S.light(S.lo, fx, cy, W * .62, .4 * op, '226, 120, 200'); }
      [0, 520, 1040].forEach((T, i) => one(i, u >= T, () => { S.tray?.thud?.(i ? .4 : 1); if (!i) S.hop(fx, cy, 1.3); c.dice.forEach((d, j) => kick(S, [d], { h: i ? 6 : 12, dx: Math.sin(j * 2.1 + i * 2) * 13, dy: Math.cos(j * 1.7 + i) * 8, turn: (j % 2 ? .12 : -.12) * (i % 2 ? -1 : 1), dur: .55 })); for (let n = 12; n--;) { const a = rnd(0, 6.283); S.puff('psy', fx + Math.cos(a) * W * .46, cy + Math.sin(a) * H * .46, Math.cos(a) * rnd(20, 90), Math.sin(a) * rnd(20, 60), 7, rnd(18, 30), rnd(.4, .8), { a: .45, lo: true }); } }));
      if (op > .5) for (let i = often(22, dt); i--;) S.spark(fx + rnd(-.4, .4) * W, cy + rnd(-.4, .4) * H, rnd(-20, 20), rnd(-70, -20), 'psy', { fall: -10, life: rnd(.4, .8) }); one('shut', u >= 2170, () => { spray(S, fx, cy, 0, Math.PI, 20, 260, 'psy', { fall: 0 }); }); return undefined;
    });
  },

  'nine-dread'(c) {
    const { S } = c, one = once(), LEAD = 260, END = 2500, T = new Float32Array(40), L = new Float32Array(32), q = res(S, 210000); ready(DREAD); carry(c, { trail: .2, hit: .3 });
    act(c, LEAD + END, LEAD, ({ t, z, fx, fy, R, r }) => {
      const u = z - LEAD, dk = hold(z, 0, 400, LEAD + 1720, LEAD + 2300), all = S.all.slice(0, 8), fall = inn(part(u, 1380, 1560), 1.8); T.fill(0); L.fill(0);
      all.forEach((d, i) => { T.set([d.x - r * 1.25, d.y - r * .7, r * 2.5, r * 1.5], i * 4); L.set([1.45 * out(part(z, i * 50, 720 + i * 50), 1.7) * (1 - fall), (d.x < fx ? 1 : -1) * (.1 + .4 * both(part(u, 500, 1300))), 0, i + 1], i * 4); });
      S.light(S.lo, fx, fy - r * 2.6, R + 150, .85 * dk, '150, 84, 214'); if (dk > .01) put(S.lo, DREAD, 0, 0, S.w, S.h, q, { T, G: L, t: t / 1000, DK: dk * .9, C: [fx, fy + R * .4] }); 
      [420, 760, 1080].forEach((Q, i) => one(i, u >= Q, () => c.dice.forEach((d, j) => kick(S, [d], { h: 3, dx: j % 2 ? 4 : -4, turn: (j % 2 ? .05 : -.05), dur: .18 }))));
      one('fall', u >= 1540, () => { S.tray?.thud?.(1.2); S.hop(fx, fy, 1.7); kick(S, c.dice, { h: 13, dy: 9, turn: .1, dur: .5 }); for (const d of S.all) { spray(S, d.x, d.y, 0, Math.PI, 7, 400, 'psy'); for (let i = 3; i--;) { const a = rnd(0, 6.283); S.puff('necro', d.x, d.y, Math.cos(a) * rnd(60, 200), Math.sin(a) * rnd(40, 130), 9, rnd(22, 38), rnd(.4, .7), { a: .6, lo: true }); } } }); return undefined;
    });
  },

  'nine-crush'(c) {
    const { S } = c, one = once(), LEAD = 420, END = 2300, q = res(S, 220000), k = wideOf(S); ready(MAW); carry(c, { trail: .2, hit: .3 });
    act(c, LEAD + END, LEAD, ({ t, z, dt, fx, fy, R }) => {
      const u = z - LEAD, pw = out(part(z, 0, LEAD + 200), 1.8) * (1 - inn(part(u, 1500, 2150), 1.7)), low = Math.max(...S.all.map((d) => d.y + d.r)), RAD = clamp(Math.min(R * .5 + 22 * k, (low - fy) * .9 + 10), 30, 74 * k), sq = Math.max(0, ring(u - 160, 260, 90));
      if (pw > .01) put(S.lo, MAW, 0, 0, S.w, S.h, q, { C: [fx, fy], RAD: RAD * pw * (1 - .12 * sq), PW: pw, SUCK: .5 + .5 * sq, t: t / 1000, AL: Math.min(1, pw * 1.5) });
      if (pw > .4) for (let i = often(60, dt); i--;) { const a = rnd(0, 6.283), d = rnd(1.6, 3) * RAD, l = rnd(.35, .6), x = Math.cos(a) * d, y = Math.sin(a) * d; S.dot('s', fx + x, fy + y, -x / l - y * 1.6, -y / l + x * 1.6, { ramp: [[.4, '#ffffff'], [1, '#c89bff']], r: rnd(.8, 1.9) * k, life: l, fall: 0, drag: 0, len: .014, lo: true }); }
      [60, 560, 1060].forEach((T, i) => one(i, u >= T, () => { S.tray?.thud?.(i === 0 ? 1.1 : .5); if (!i) S.hop(fx, fy, 1.3); for (const d of c.dice) { const e = Math.hypot(d.x - fx, d.y - fy) || 1, n = (i ? 7 : 15) * Math.min(1, e / 40); kick(S, [d], { h: i ? 3 : 7, dx: (fx - d.x) / e * n, dy: (fy - d.y) / e * n, turn: .1, dur: .5 }); } })); one('out', u >= 2100, () => spray(S, fx, fy, 0, Math.PI, 26, 420, 'psy')); return undefined;
    });
  },
};

/** @type {Record<string, import('../../roll-fx/book.js').Line>} */
export const BOOK = { 'blade-of-disaster': ['nine-blade'], 'blade-of-disaster-more': ['nine-blade'], 'prismatic-wall-layer': ['nine-layer'], 'reality-break-vision': ['nine-vision'], 'weird-end': ['nine-dread'], 'ravenous-void-crush': ['nine-crush'] };
