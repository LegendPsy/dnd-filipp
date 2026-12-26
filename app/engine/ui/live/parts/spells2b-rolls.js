// БРОСКИ ВТОРОГО КРУГА, вторая треть (заход 2, порция 3.12). Общее устройство: ../../roll-fx/forms.js. Рисунки: spells2b-draw.js.
//
// СЦЕНАРИИ
//  теневой клинок — меч идёт сверху вниз через то место, куда падает кубик, за ним отстают две его же тени; удар приходится трижды:
//    клинок, тень, вторая тень. Разрез светится холодным, из него сыплются осколки.
//  горящий клинок — подсекает снизу вверх, навстречу кубику: дуга, по которой он прошёл, остаётся гореть и выгорает с хвоста.
//  пылающий шар — катится за кубиками по листу, нагоняет их и подбрасывает, сам проходит насквозь и укатывается за край.
//  исцеляющий дух — прыгает за кубиком, приземляется на него, жмурится, встряхивает листом-зонтиком, с листа падают тёплые капли; спрыгнул.
//  дыхание дракона — у руки поднимается голова из той стихии, которую выбрали, вдыхает и выдыхает вслед кубикам.
//  земляная рука, сжать — кубик упал в раскрытую ладонь: пальцы складываются через него сверху, большой снизу; сжали раз, другой, рассыпались.
//  расцвести — из-под кубика тянется сухая ветка, она уже мертва; дошла до конца, и по ней от основания к концу раскрываются цветы, лепестки облетают.

import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { carry, eta, FORMS as COMMON, mid } from '../../roll-fx/forms.js';
import { limb } from '../../roll-fx/draw.js';
import { at, pop, TAU } from './druid-draw.js';
import { CLAY, clay, clod, fireBall, fireSword, maw, run, shadeSword, sprite } from './spells2b-draw.js';

/** @typedef {import('../../roll-fx/forms.js').Cast} Cast */
/** @typedef {[number, number]} P */
/** Куда кубики упадут, а после удара куда упали. @param {Cast} c */
const goal = (c) => c.first || eta(c) || mid(c.dice);
/** Доля пути до удара по часам кубика 0…1. @param {Cast} c @param {number} t */
const near = (c, t) => { if (c.first) return 1; const e = eta(c); return e ? clamp(t / Math.max(1, t + e.ms)) : 0; };
/** Стихия → тень, тело, свет головы дракона. @type {Record<string, string[]>} */
const HEAD = { fire: ['#8c2a12', '#f07a2a', '#ffd98a'], cold: ['#2d5f92', '#8cc4ee', '#f0faff'], elec: ['#2f4aa8', '#7fa6ff', '#eef4ff'], acid: ['#4a6a14', '#a4cc3a', '#f0ffb0'], poi: ['#3c5524', '#8bab4c', '#e2f0a6'] };
const RGB = /** @type {Record<string, string>} */ ({ fire: '255, 150, 60', cold: '170, 214, 255', elec: '130, 190, 255', acid: '196, 240, 80', poi: '176, 214, 96' });

/** @type {Record<string, (c: Cast) => void>} */
export const FORMS = {
  'spells2b-shade'(c) {
    const { S } = c, L = clamp(S.w * .46, 150, 210), arm = L * .62, end = { t: -1 }; carry(c, { trail: .25, hit: .7 });
    /** Замах: угол меча, пока кубик летит и после. @param {number} q @param {number} u */
    const turn = (q, u) => (u < 0 ? mix(-2.75, -.72, inn(q, 2.4)) : mix(-.72, .75, out(part(u, 0, 190), 2)));
    c.on.push((f) => {
      end.t = S.now; S.hop(f.x, f.y, 1.1); S.tray?.thud?.(.5);
      // клинок и две тени бьют по очереди в одно место
      for (const i of [1, 2]) S.when(i * 85, () => { S.hop(f.d.x, f.d.y, .7 - i * .2); if (f.d.die.state === 'rest') S.tray?.bump?.(f.d.die, { h: 7 - i * 2, turn: .12, dx: 3, dy: -3 }); for (let j = 8; j--;) { const a = -.72 + Math.PI / 2 + rnd(-.5, .5), v = rnd(80, 320); S.spark(f.d.x, f.d.y, Math.cos(a) * v, Math.sin(a) * v, 'psy', { life: rnd(.2, .5) }); } });
      for (let i = 12; i--;) { const a = -.72 + Math.PI / 2 + rnd(-.8, .8), v = rnd(90, 380); S.shard(f.x, f.y, Math.cos(a) * v, Math.sin(a) * v, rnd(1.5, 3.6), ['#8f7cd6', '#4a3a86', '#d8ceff']); }
      S.run((t) => { // разрез: раскрылся, сошёлся
        if (t > 620) return false; const w = 9 * out(part(t, 0, 60)) * (1 - both(part(t, 180, 620))), g = S.lo, R = 92;
        at(g, f.x, f.y, -.72 + Math.PI / 2 - .5, 1, 1, () => { S.light(g, 0, 0, R * 1.1, .4 * (1 - t / 620), '150, 126, 236'); for (const [k, col] of /** @type {[number, string][]} */ ([[1, 'rgba(150, 126, 236, .85)'], [.45, '#f3eeff']])) { g.beginPath(); g.moveTo(-R, 0); g.quadraticCurveTo(0, -w * k * 1.5, R, 0); g.quadraticCurveTo(0, w * k, -R, 0); g.closePath(); g.fillStyle = col; g.fill(); } });
        return undefined;
      });
    });
    S.run((t) => {
      if (end.t < 0 && t > 3000) return false; const u = end.t < 0 ? -1 : S.now - end.t; if (u > 520) return false; const p = goal(c), g = S.hi;
      const x = p.x - Math.cos(-.72) * arm, y = p.y - Math.sin(-.72) * arm, show = out(part(t, 0, 130), 2), fade = 1 - part(u, 260, 500);
      for (const i of [2, 1, 0]) { const lag = i * 85, uu = u < 0 ? -1 : u - lag < 0 ? -1 : u - lag, q = u < 0 ? near(c, Math.max(0, t - lag * 1.2)) * (1 - i * .07) : u < lag ? 1 - i * .07 * (1 - u / lag) : 1; g.globalAlpha = fade * [1, .42, .22][i]; at(g, x - i * 5, y + i * 3, turn(q, uu), 1, 1, () => shadeSword(g, L, L * .085, t + i * 300, show)); }
      g.globalAlpha = 1;
      return undefined;
    });
  },

  'spells2b-scimitar'(c) {
    const { S } = c, L = clamp(S.w * .44, 144, 200), R = L * .7, end = { t: -1 }; carry(c, { trail: .5, hit: .8 });
    c.on.push((f) => { end.t = S.now; S.hop(f.x, f.y, 1.2); S.tray?.thud?.(.6); if (f.d.die.state === 'rest') S.tray?.bump?.(f.d.die, { h: 13, turn: .3, dx: -4, dy: 9 }); for (let i = 26; i--;) { const a = -Math.PI / 2 + rnd(-.9, .7), v = rnd(120, 560); S.spark(f.x, f.y, Math.cos(a) * v, Math.sin(a) * v, 'fire', { life: rnd(.25, .7) }); } });
    const AH = 2.42; // рукоять справа снизу, остриё идёт от низа вверх, через кубик, за голову
    S.run((t, dt) => {
      if (end.t < 0 && t > 3000) return false; const u = end.t < 0 ? -1 : S.now - end.t; if (u > 760) return false; const p = goal(c), g = S.hi;
      const x = p.x - Math.cos(AH) * R, y = p.y - Math.sin(AH) * R, face = AH;
      const a = u < 0 ? mix(1.15, face, inn(near(c, t), 2.2)) : mix(face, face + 1.5, out(part(u, 0, 200), 2)), show = out(part(t, 0, 150), 2), gone = part(u, 240, 480);
      // дуга, по которой прошло остриё, горит и выгорает с хвоста
      const from = u < 0 ? Math.max(1.15, a - 1.1) : mix(Math.max(1.15, face - 1), a, inn(part(u, 160, 760), 1.4));
      if (a - from > .05) for (let i = Math.ceil(150 * dt * Math.min(1, (a - from) * 1.4)); i--;) { const b = rnd(from, a), r = L * rnd(.66, .98); S.puff('fire', x + Math.cos(b) * r, y + Math.sin(b) * r, rnd(-12, 12), -rnd(20, 80), rnd(5, 8), rnd(9, 17), rnd(.16, .34), { add: true, lo: i % 2 === 0 }); }
      if (gone < 1) { g.globalAlpha = 1 - part(gone, .45, 1); at(g, x, y, a, 1, -1, () => fireSword(g, L, L * .1, t, Math.min(show, 1 - inn(gone, 1.5)))); g.globalAlpha = 1; }
      S.light(S.lo, p.x, p.y, 120, .35 * show * (1 - part(u, 300, 760)), '255, 150, 60'); return undefined;
    });
  },

  'spells2b-ball'(c) {
    const { S, from } = c, r = clamp(S.w * .085, 28, 40), end = { t: -1, x: 0, y: 0, a: 0 }; carry(c, { trail: .6, hit: .6 });
    c.on.push((f) => { end.t = S.now; end.x = f.x; end.y = f.y; end.a = Math.atan2(f.y - from.y, f.x - from.x); S.hop(f.x, f.y, .8); });
    let hit = false;
    S.run((t, dt) => {
      if (end.t < 0 && t > 3000) return false; const u = end.t < 0 ? -1 : S.now - end.t, p = goal(c), a = u < 0 ? Math.atan2(p.y - from.y, p.x - from.x) : end.a, D = Math.hypot(p.x - from.x, p.y - from.y) || 1, C = Math.cos(a), N = Math.sin(a);
      // шар катится по листу следом: нагоняет через 170 мс после удара кубика и проходит дальше
      const s = u < 0 ? mix(-r * 3, D * .62, near(c, t) ** 1.15) : u < 170 ? mix(D * .62, D, u / 170) : D + (u - 170) * D * .38 / 170 * .95, x = from.x + C * s, y = from.y + N * s;
      if (x < -r * 3 || x > S.w + r * 3 || y < -r * 3 || y > S.h + r * 3) if (u > 0) return false; if (u > 1500) return false;
      if (!hit && u >= 150) { hit = true; S.tray?.thud?.(.8, C * .5, -N * .5); S.hop(x, y, 1.4); for (const d of c.dice) if (d.die.state === 'rest') S.tray?.bump?.(d.die, { h: rnd(18, 26), turn: rnd(-.6, .6), dx: C * 8 + rnd(-6, 6), dy: -N * 8 + rnd(-4, 4) }); for (let i = 34; i--;) { const b = a + rnd(-1.3, 1.3), v = rnd(100, 560); S.spark(x, y, Math.cos(b) * v, Math.sin(b) * v, 'fire', { life: rnd(.25, .7) }); } }
      // дорожка огня за шаром догорает сама
      for (let i = Math.ceil(80 * dt); i--;) S.puff('fire', x - C * r * rnd(.2, 1.2) + rnd(-r, r) * .5, y - N * r * rnd(.2, 1.2) + rnd(-r, r) * .5, rnd(-14, 14), -rnd(20, 60), 7, rnd(12, 20), rnd(.25, .5), { add: true, lo: true });
      S.light(S.lo, x, y, r * 3.6, .5, '255, 140, 50'); fireBall(S.lo, x, y, r, s / r, C, N, t); return undefined;
    });
  },

  'spells2b-sprite'(c) {
    const { S, from } = c, s = clamp(S.w * .13, 44, 60), end = { t: -1 }; carry(c, { trail: .4, hit: .5 }); let on = false, shook = false; /** @type {any} */ let D = null;
    /** @type {{x: number, y: number, vx: number, vy: number, T: number}[]} */ const drops = [];
    c.on.push((f) => { end.t = S.now; D = f.d; S.hop(f.x, f.y, .5); });
    S.run((t, dt) => {
      if (end.t < 0 && t > 3000) return false; const u = end.t < 0 ? -1 : S.now - end.t, p = goal(c), g = S.hi, L = p.x < from.x ? -1 : 1; if (u > 1250 && !drops.length) return false;
      const top = D ? { x: D.x, y: D.y - D.r * .8 } : { x: p.x, y: p.y };
      let x, y, lean = 0, joy = 0, step = t / 45, sq = 0;
      if (u < 260) { // скачет следом: два прыжка, третий на кубик
        const q = u < 0 ? near(c, t) * .72 : mix(.72, 1, u / 260), h = Math.abs(Math.sin(q * Math.PI * 3.57 - .001)) * s * (q > .72 ? 1.5 : .8), e = q >= 1 ? 0 : 1;
        x = mix(from.x - L * 10, top.x, q); y = mix(from.y - 10, top.y, q) - h * e; lean = L * .16; sq = 0;
      } else {
        if (!on) { on = true; S.hop(top.x, top.y, .9); S.tray?.thud?.(.2); if (D.die.state === 'rest') S.tray?.bump?.(D.die, { h: 4, turn: .05 }); }
        const v = u - 260, off = part(v, 640, 960); x = top.x + L * off * s * 2.1; y = top.y - Math.sin(off * Math.PI * .62) * s * 1.3 + off * off * s * 3.2; sq = Math.exp(-v / 90) * Math.cos(v / 34) * .28; joy = off > 0 ? 0 : 1; step = 0;
        const sh = part(v, 170, 520); lean = sh > 0 && sh < 1 ? Math.sin(sh * TAU * 2.5) * .3 * (1 - sh * .5) : 0;
        if (!shook && sh > .2) { shook = true; for (let i = 15; i--;) { const a = rnd(-2.9, -.25), w = rnd(60, 190); drops.push({ x: x + rnd(-s * .5, s * .6), y: y - s * 1.1, vx: Math.cos(a) * w, vy: Math.sin(a) * w * .8, T: S.now + i * 14 }); } }
        S.light(S.lo, D.x, D.y, D.r * 3.6, .42 * Math.min(1, v / 200) * (1 - part(v, 620, 990)), '190, 255, 190');
        if (off < .9 && Math.random() < 16 * dt) S.spark(D.x + rnd(-1, 1) * D.r, D.y + rnd(-.4, .8) * D.r, rnd(-10, 10), -rnd(30, 70), 'heal', { life: rnd(.4, .7), fall: -30 });
        if (off > 0) g.globalAlpha = 1 - part(off, .7, 1);
      }
      if (u < 1220) at(g, x, y, 0, 1 + sq, 1 - sq, () => sprite(g, s, step, lean, joy)); g.globalAlpha = 1;
      // капли с листа: падают на лист, и там на миг встаёт росток света
      for (let i = drops.length; i--;) { const d = drops[i]; if (S.now < d.T) continue; d.vy += 760 * dt; d.x += d.vx * dt; d.y += d.vy * dt; g.beginPath(); g.ellipse(d.x, d.y, 3, 4.6, Math.atan2(d.vy, d.vx) - Math.PI / 2, 0, TAU); g.fillStyle = '#ffe9a0'; g.fill(); g.strokeStyle = 'rgba(84, 120, 40, .8)'; g.lineWidth = 1; g.stroke(); if (d.vy > 0 && d.y > (D?.y ?? 0) + D.r * .5 + (i % 5) * 9) { for (let j = 4; j--;) S.spark(d.x, d.y, rnd(-60, 60), -rnd(20, 90), 'heal', { life: rnd(.2, .5) }); drops.splice(i, 1); } }
      return undefined;
    });
  },

  'spells2b-breath'(c) {
    const { S, from, dice } = c, m = HEAD[c.m] ? c.m : 'fire', s = clamp(S.w * .19, 64, 92), f = goal(c), a = Math.atan2(f.y - from.y || -1, f.x - from.x), hx = from.x - Math.cos(a) * s * .3, hy = Math.min(from.y, S.h - s * 1.5) - Math.sin(a) * s * .3; let end = -1; c.on.push(() => { end = S.now; });
    c.from = { x: hx + Math.cos(a) * s * .8, y: hy + Math.sin(a) * s * .8 }; c.p.wide ??= .42; let blown = false;
    S.run((t, dt) => {
      if (end < 0 && t > 3000) return false; const u = end < 0 ? 0 : S.now - end, up = out(part(t, 0, 120), 2), off = inn(part(u, 260, 520), 1.7); if (off >= 1) return false;
      // выдыхает, когда кубики уже перед пастью, а не под ней
      const p = mid(dice), to = goal(c), b = to.y > hy - s ? a : Math.atan2(to.y - hy, to.x - hx); if (!blown && (c.first || p.y < c.from.y - 12 || near(c, t) > .55)) { blown = true; c.from = { x: hx + Math.cos(b) * s * .8, y: hy + Math.sin(b) * s * .8 }; COMMON.cone(c); }
      const jaw = part(t, 20, 110) * (1 - both(part(u, 150, 260))), sh = jaw * Math.sin(t / 9) * 1.4, z = up * (1 - off * .5), g = S.hi, flip = Math.cos(b) < 0 ? -1 : 1;
      S.light(S.lo, hx, hy, s * 2, .5 * z, RGB[m]); g.globalAlpha = up * (1 - off);
      at(g, hx - Math.cos(b) * (1 - up + off) * s + sh, hy - Math.sin(b) * (1 - up + off) * s, b, z, z * flip, () => maw(g, s, jaw, HEAD[m])); g.globalAlpha = 1;
      if (off > 0 && Math.random() < 22 * dt) S.puff(m, hx + (rnd(-1, 1) + rnd(-1, 1)) * s * .4, hy + (rnd(-1, 1) + rnd(-1, 1)) * s * .5, rnd(-20, 20), -rnd(10, 50), 6, 16, .4, { a: .5 });
      return undefined;
    });
  },

  'spells2b-crush'(c) {
    const { S } = c; carry(c, { trail: .3, hit: .5 });
    c.on.push((f) => {
      const many = c.dice.length > 1, r = f.d.r, R = r * (many ? 1.9 : 1.35), W = clamp(R * .4, 15, 24), END = 1120; S.hop(f.x, f.y, .8); let n = 0, X = f.x, Y = f.y;
      // пальцы разной длины и чуть веером, корни на краю ладони справа
      const root = [0, 1, 2, 3].map((i) => ({ k: (i - 1.5) * W * 1.24, fan: (i - 1.5) * W * .2, len: [.5, .82, .72, .34][i], T: i * 30 })), bits = Array.from({ length: 16 }, (_, i) => ({ a: i / 16 * TAU + rnd(-.2, .2), d: rnd(.5, 1.3), r: rnd(3, 9), s: Math.floor(rnd(0, 99)), v: rnd(40, 150) }));
      const bone = (/** @type {P} */ a, /** @type {P} */ k, /** @type {P} */ b, /** @type {number} */ q) => run(10, (z) => { const v = z * q, w = 1 - v; return [w * w * a[0] + 2 * w * v * k[0] + v * v * b[0], w * w * a[1] + 2 * w * v * k[1] + v * v * b[1]]; });
      const finger = (/** @type {CanvasRenderingContext2D} */ g, /** @type {P[]} */ pts, /** @type {number} */ w) => { // складки на сгибах и ноготь
        clay(g, pts, w); const [x, y] = pts[10], [x0, y0] = pts[8], a = Math.atan2(y - y0, x - x0);
        g.strokeStyle = 'rgba(58, 47, 38, .8)'; g.lineWidth = 1.4; for (const i of [4, 7]) { const [u, v] = pts[i], [u1, v1] = pts[i + 1], b = Math.atan2(v1 - v, u1 - u); at(g, u, v, b, 1, 1, () => { g.beginPath(); g.moveTo(0, -w * .42); g.quadraticCurveTo(w * .2, 0, 0, w * .42); g.stroke(); }); }
        at(g, x, y, a, 1, 1, () => { g.beginPath(); g.ellipse(w * .14, 0, w * .3, w * .24, 0, 0, TAU); g.fillStyle = '#e2d2b0'; g.fill(); g.stroke(); });
      };
      S.run((t, dt) => {
        if (t >= END) return false; const p = many ? mid(c.dice) : f.d; X = p.x; Y = p.y;
        const x = X, y = Y, rise = out(part(t, 0, 170), 2), fold = both(part(t, 130, 330)), sq = Math.sin(Math.PI * part(t, 340, 500)) + Math.sin(Math.PI * part(t, 560, 730)), gone = part(t, 760, END), drop = inn(gone, 1.6) * 34, lo = S.lo, hi = S.hi;
        // ладонь под кубиком, запястье уходит вправо вниз и тает
        if (gone < .8) { lo.globalAlpha = 1 - part(gone, .3, .8); at(lo, x + (1 - rise) * 60, y + (1 - rise) * 60 + drop, 0, 1, 1, () => {
          lo.beginPath(); lo.moveTo(-R * .9, -R * .35); lo.bezierCurveTo(-R * .7, -R * 1.25, R * .5, -R * 1.35, R * 1.25, -R * .95); lo.bezierCurveTo(R * 1.7, -R * .5, R * 1.65, R * .3, R * 2.7, R * 1.5); lo.lineTo(R * 1.5, R * 2.6); lo.bezierCurveTo(R * .8, R * 1.5, -R * .1, R * 1.5, -R * .5, R * 1.05); lo.bezierCurveTo(-R * 1.05, R * .7, -R * 1.05, R * .1, -R * .9, -R * .35); lo.closePath();
          const l = lo.createLinearGradient(-R, -R, R * 2.1, R * 2.1); l.addColorStop(0, '#b9a583'); l.addColorStop(.6, '#7a6751'); l.addColorStop(1, 'rgba(74, 60, 46, 0)'); lo.fillStyle = l; lo.fill(); const e = lo.createLinearGradient(0, 0, R * 2, R * 2); e.addColorStop(.3, CLAY[2]); e.addColorStop(1, 'rgba(58, 47, 38, 0)'); lo.strokeStyle = e; lo.lineWidth = 1.8; lo.stroke();
        }); lo.globalAlpha = 1; }
        if (gone < .75) { hi.globalAlpha = 1 - part(gone, .25, .75);
          for (const h of root) { const q = both(part(t, 90 + h.T, 300 + h.T)); if (q <= .05) continue; const y0 = y - R * .12 + h.k + drop, tip = R * (.1 - h.len - sq * .16); finger(hi, bone([x + R * 1.3, y0 + h.fan], [x + R * .5, y0 - W * (1.7 - fold * .9 - sq * .25) + h.fan], [x + tip, y0 + W * .2 - h.fan], .3 + .7 * q), W * (1 + sq * .07)); }
          const q = both(part(t, 150, 340)); if (q > .05) finger(hi, bone([x + R * .7, y + R * 1.35 + drop], [x - R * .7, y + R * 1.5 + drop], [x - R * (.5 - sq * .12), y + R * (.62 - sq * .14) + drop], .3 + .7 * q), W * 1.2); hi.globalAlpha = 1; }
        // кулак закрылся и стянул кубики к середине, потом два сжатия
        for (const [i, T, k] of [[0, 230, .5], [1, 400, .16], [2, 620, .16]]) if (n === i && t > T) { n++; S.hop(x, y, i ? 1.1 : .6); S.tray?.thud?.(i ? .6 : .3); for (const d of c.dice) if (d.die.state === 'rest') S.tray?.bump?.(d.die, { h: 6, turn: rnd(-.3, .3), dx: (x - d.x) * k, dy: -(y - d.y) * k }); if (i) for (let j = 16; j--;) { const a = rnd(0, TAU), v = rnd(60, 300); S.shard(x + Math.cos(a) * R, y + Math.sin(a) * R, Math.cos(a) * v, Math.sin(a) * v, rnd(1.6, 4), ['#cdb994', '#7a6751', '']); } }
        // рассыпалась комьями
        if (gone > .1) for (const b of bits) { const q = part(gone, .1, 1), d = R * b.d + b.v * q * .5; lo.globalAlpha = 1 - part(q, .55, 1); clod(lo, x + W * .4 + Math.cos(b.a) * d, y + W * .4 + Math.sin(b.a) * d * .85 + q * q * 26, b.r * (1 - q * .3), b.s); } lo.globalAlpha = 1;
        if (gone > 0 && Math.random() < 40 * dt) S.puff('dust', x + rnd(-R, R), y + rnd(-R, R), rnd(-30, 30), rnd(-20, 20), 6, 18, .4, { a: .35, lo: true });
        return undefined;
      });
    });
  },

  'spells2b-bloom'(c) {
    const { S } = c; carry(c, { trail: .3, hit: .4 });
    c.on.push((f) => {
      const p = mid(c.dice), X = c.dice.length > 1 ? p.x : f.x, Y = c.dice.length > 1 ? p.y : f.y, base = rnd(0, TAU), END = 1750; S.hop(f.x, f.y, .7);
      const arms = [0, 1, 2].map((i) => { const a = base + i * TAU / 3 + rnd(-.3, .3), L = rnd(92, 122), s = i % 2 ? 1 : -1, F = (/** @type {number} */ q) => /** @type {P} */ ([X + Math.cos(a + s * q * .55) * (f.d.r * .6 + L * q) + Math.sin(q * 9 + i) * 3, Y + Math.sin(a + s * q * .55) * (f.d.r * .6 + L * q) + Math.cos(q * 8 + i) * 3]); return { F, a, s, buds: Array.from({ length: 5 }, (_, j) => ({ q: .3 + j * .165 + rnd(-.03, .03), r: rnd(8, 13) * (1 - j * .06), a: rnd(0, TAU), side: j % 2 ? 1 : -1, T: 430 + j * 85 + i * 40 + rnd(0, 50) })) }; });
      const petals = Array.from({ length: 16 }, (_, i) => ({ x: X + rnd(-110, 110), y: Y + rnd(-80, 60), T: 1000 + rnd(0, 280), vx: rnd(-26, 40), r: rnd(3, 5), a: rnd(0, TAU), w: i }));
      S.run((t) => {
        if (t >= END) return false; const g = S.lo, fade = 1 - part(t, 1380, END), live = part(t, 430, 900), at0 = c.dice.length > 1 ? mid(c.dice) : f.d; g.save(); g.translate(at0.x - X, at0.y - Y); g.globalAlpha = fade; // ветка растёт из-под кубика и едет с ним
        S.light(g, X, Y, 150, .3 * live * fade, '255, 190, 200');
        for (const h of arms) {
          const q = out(part(t, 0, 340), 1.5); if (q <= 0) continue;
          limb(g, run(14, h.F, 0, q), 7, [live > .5 ? '#5a4a34' : '#4c433f', live > .5 ? '#9a8558' : '#8d8380', '#241c1a']);
          for (const b of h.buds) { // сперва голый сучок, потом цветок
            if (q < b.q) continue; const [x0, y0] = h.F(b.q), n = h.a + h.s * b.q * .55 + b.side * 1.1, x = x0 + Math.cos(n) * 9, y = y0 + Math.sin(n) * 9, z = pop(part(t, b.T, b.T + 240));
            g.strokeStyle = '#241c1a'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke(); if (z <= 0) continue;
            at(g, x, y, b.a, z, z, () => { for (let k = 0; k < 5; k++) at(g, 0, 0, k * TAU / 5, 1, 1, () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(b.r * .35, -b.r * .62, b.r * 1.1, -b.r * .5, b.r, 0); g.bezierCurveTo(b.r * 1.1, b.r * .5, b.r * .35, b.r * .62, 0, 0); g.closePath(); g.fillStyle = k % 2 ? '#f7a9bd' : '#ffd0da'; g.fill(); g.strokeStyle = 'rgba(122, 40, 66, .75)'; g.lineWidth = 1; g.stroke(); }); g.beginPath(); g.arc(0, 0, b.r * .24, 0, TAU); g.fillStyle = '#ffd76a'; g.fill(); });
          }
        }
        for (const o of petals) { const u = part(t, o.T, END); if (u <= 0) continue; at(g, o.x + o.vx * u + Math.sin(u * 7 + o.w) * 9, o.y + u * 74, o.a + u * 5, 1, .35 + .65 * Math.abs(Math.cos(u * 8 + o.w)), () => { g.beginPath(); g.ellipse(0, 0, o.r, o.r * .62, 0, 0, TAU); g.fillStyle = '#ffc4d2'; g.fill(); }); }
        g.restore(); return undefined;
      });
    });
  },
};

/** @type {Record<string, import('../../roll-fx/book.js').Line>} */
export const BOOK = {
  'shadow-blade': ['spells2b-shade'], 'shadow-blade-hit': ['spells2b-shade'], 'flame-blade': ['spells2b-scimitar'], 'flame-blade-hit': ['spells2b-scimitar'],
  'flaming-sphere': ['spells2b-ball'], 'flaming-sphere-ram': ['spells2b-ball'], 'healing-spirit': ['spells2b-sprite'], 'healing-spirit-heal': ['spells2b-sprite'],
  'dragons-breath': ['spells2b-breath'], 'dragons-breath-blow': ['spells2b-breath'], 'wither-and-bloom-heal': ['spells2b-bloom'],
  // то же самое ещё раз: раскалить снова и схватить другого
  'heat-metal-more': ['heat'], 'maximilians-earthen-grasp-reach': ['grip', { c: CLAY }], 'maximilians-earthen-grasp-crush': ['spells2b-crush'],
};
