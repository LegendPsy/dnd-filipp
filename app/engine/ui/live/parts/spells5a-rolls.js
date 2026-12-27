// БРОСКИ ПЯТОГО КРУГА, ПЕРВАЯ ПОЛОВИНА (заход 2, порция 4.2). Общее устройство: ../../roll-fx/forms.js.
//
// СЦЕНАРИИ
//  вытягивать жизнь — в кубик впивается чёрная жила, и по ней к руке уходят четыре красных глотка; жила опала.
//  луч из стены — над лотком стоит полотно света. Кубик летит, полотно стянулось к одному месту и ударило лучом ровно ему навстречу; само после
//    этого стало короче.
//  кошмар — из лилового мрака над и под кубиками встают зубы-полумесяцы, пасть смыкается на них, разжалась, и зубы осыпались пеплом.
//  нарушен приказ — под кубиком загорелась сургучная печать, и строка приказа хлестнула по нему, как плеть: раз и ещё раз.
//  метнуть камень — лист вспучился, вырвался ком земли с камнем и травой, на лету догнал кубик и разбился о него; яма затянулась травой.
//  «Синаптический разряд», «Нашествие насекомых», «Облако смерти», «Испепеление» и «Стена света» играют свои прежние рисунки из общей книги: Алексей их одобрил.

import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { carry, eta, mid } from '../../roll-fx/forms.js';
import { sprout } from './druid-draw.js';
import { clod } from './spells2b-draw.js';
import { word } from './spells2c-draw.js';
import { PSY } from './spells5a-kit.js';
import { TAU, hash, line, run, seal } from './spells5a-draw.js';

/** @typedef {import('../../roll-fx/forms.js').Cast} Cast */
/** @typedef {[number, number]} P */
const hump = (/** @type {number} */ t, /** @type {number} */ a, /** @type {number} */ b) => Math.sin(part(t, a, b) * Math.PI);

/** @type {Record<string, (c: Cast) => void>} */
export const FORMS = {
  'spells5a-sip'(c) {
    const { S, from } = c, SIP = [190, 370, 550, 730], RUN = 300, END = 1260; let on = false; carry(c, { trail: .4, hit: .6 });
    c.on.push((f) => {
      if (on) return; on = true; const d = f.d; for (let i = 16; i--;) { const a = rnd(0, TAU), v = rnd(60, 220); S.spark(f.x, f.y, Math.cos(a) * v, Math.sin(a) * v, 'necro', { life: rnd(.2, .5) }); }
      S.run((t) => {
        if (t >= END) return false; const g = S.hi, L = Math.hypot(d.x - from.x, d.y - from.y) || 1, nx = -(d.y - from.y) / L, ny = (d.x - from.x) / L, bow = Math.min(70, L * .22), grow = out(part(t, 0, 170), 1.6), fall = part(t, END - 260, END), W = 9 * (1 - .75 * fall);
        const pts = run(30, (q) => { const v = Math.sin(q * Math.PI) * bow + Math.sin(q * 9 - t / 130) * 6 * Math.sin(q * Math.PI); return [mix(d.x, from.x, q) + nx * v, mix(d.y, from.y, q) + ny * v + 40 * fall * fall * Math.sin(q * Math.PI)]; }), m = Math.max(2, Math.ceil(31 * grow));
        // жила растёт от руки к кубику, глотки идут обратно
        const part1 = pts.slice(31 - m); g.save(); g.globalAlpha = 1 - fall; g.lineCap = 'round';
        for (const [k, col, a] of /** @type {[number, string, number][]} */ ([[3, '#0a0710', 1], [0, '#3c2350', 1], [-W * .55, '#8f6bb0', .3]])) for (let i = 1; i < part1.length; i++) { const u = (i + 31 - m) / 30; let fat = 0; for (const b of SIP) { const s = part(t, b, b + RUN); if (s > 0 && s < 1) fat += Math.exp(-(((u - s) / .08) ** 2)); } g.beginPath(); g.moveTo(...part1[i - 1]); g.lineTo(...part1[i]); g.globalAlpha = (1 - fall) * a; g.lineWidth = Math.max(.8, W * (1 + fat * 1.3) + k); g.strokeStyle = fat > .25 && k <= 0 ? (k ? '#ffc0a8' : '#e0303c') : col; g.stroke(); }
        g.restore(); if (t > 150 && t < END - 260) S.light(S.lo, d.x, d.y, d.r * 2.6, .5, '200, 40, 60'); return undefined;
      });
    });
  },

  'spells5a-ray'(c) {
    const { S } = c; let hit = -1, set = false, X = 0, Y = 0, hx = 0, hy = 0; const W = 190, H = 92, END = 900; carry(c, { trail: .5, hit: .8 });
    c.on.push((f) => { if (hit >= 0) return; hit = S.now; hx = f.x; hy = f.y; S.hop(f.x, f.y, 1.2); for (let i = 34; i--;) { const a = rnd(0, TAU), v = rnd(70, 330); S.spark(f.x, f.y, Math.cos(a) * v, Math.sin(a) * v, 'rad', { life: rnd(.25, .6) }); } });
    S.run((t) => {
      if (hit < 0 && t > 3000) return false; const s = hit < 0 ? 0 : S.now - hit; if (s > END) return false; const e = eta(c); if (!set) { const p = e || (t > 200 ? mid(c.dice) : null); if (!p) return undefined; set = true; X = p.x; Y = p.y - Math.min(150, Math.max(96, p.y * .42)); }
      const g = S.hi, soon = hit >= 0 ? 1 : e ? 1 - part(e.ms, 0, 200) : 0, up = out(part(t, 0, 240), 1.6), gone = part(s, 480, END), wide = W * mix(1, .66, both(part(s, 0, 260))), h = H * up * (1 - gone), pinch = soon * (1 - part(s, 60, 300));
      const l = g.createLinearGradient(0, Y - h, 0, Y + 6); l.addColorStop(0, 'rgba(255, 240, 180, 0)'); l.addColorStop(.6, 'rgba(255, 244, 200, .45)'); l.addColorStop(1, 'rgba(255, 255, 240, .95)'); g.save(); g.globalAlpha = 1 - gone; g.beginPath(); g.moveTo(X - wide, Y); for (let i = 0; i <= 22; i++) { const u = i / 22 * 2 - 1, edge = Math.min(1, (1 - Math.abs(u)) * 5 + .15); g.lineTo(X + u * wide, Y - h * edge * (.9 + .1 * Math.sin(u * 11 + t / 90)) * (1 - .55 * pinch * (1 - Math.exp(-u * u * 9)))); } g.lineTo(X + wide, Y); g.closePath(); g.fillStyle = l; g.fill();
      for (const [lw, col] of /** @type {[number, string][]} */ ([[9, 'rgba(255, 220, 120, .6)'], [3, '#fffef2']])) { g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = lw * up; g.beginPath(); g.moveTo(X - wide * up, Y); g.lineTo(X + wide * up, Y); g.stroke(); } g.restore(); if (pinch > 0) S.light(g, X, Y, 60 * pinch, .8 * pinch, '255, 246, 200');
      // сам луч: вышел из полотна ровно к удару
      const p = hit >= 0 ? { x: hx, y: hy } : e, b = hit >= 0 ? 1 - part(s, 60, 320) : e ? 1 - part(e.ms, 0, 70) : 0; if (p && b > 0) { const reach = hit >= 0 ? 1 : b, x = mix(X, p.x, reach), y = mix(Y, p.y, reach), w0 = hit >= 0 ? b : 1; for (const [lw, col] of /** @type {[number, string][]} */ ([[30, 'rgba(255, 210, 100, .28)'], [15, 'rgba(255, 232, 150, .75)'], [6, '#fffef4']])) { g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = lw * w0; g.beginPath(); g.moveTo(X, Y); g.lineTo(x, y); g.stroke(); } }
      if (hit >= 0) S.light(S.lo, hx, hy, 130, .7 * (1 - part(s, 0, 600)), '255, 226, 140'); return undefined;
    });
  },

  'spells5a-maw'(c) {
    const { S } = c; let on = false; const RISE = 330, BITE = 620, OPEN = 900, END = 1360; carry(c, { trail: .5, hit: .5 });
    c.on.push(() => {
      if (on) return; on = true; let bit = false, ash = false;
      S.run((t, dt) => {
        if (t >= END) return false; const m = mid(c.dice), spread = Math.max(...c.dice.map((d) => Math.abs(d.x - m.x))), W = Math.max(96, spread + m.r * 2.4), up = out(part(t, 0, RISE), 1.7), shut = t < BITE ? inn(part(t, RISE, BITE), 2.6) - .14 * hump(t, RISE, RISE + 150) : 1 - both(part(t, BITE + 120, OPEN)), gap = mix(W * .95, m.r * .95, shut), a = 1 - part(t, OPEN, OPEN + 120), n = 7, g = S.hi;
        const jaw = (/** @type {number} */ s) => /** @type {{x: number, y: number, h: number, l: number}[]} */ (Array.from({ length: n }, (_, i) => { const u = (i + (s > 0 ? .5 : 0)) / (n - (s > 0 ? 0 : 1)) * 2 - 1; return { x: m.x + u * W * .92, y: m.y + s * (gap + W * .34 * (1 - u * u) * 0 + W * .2 * u * u * -1 + W * .3), h: W * mix(.34, .56, 1 - u * u) * up, l: u }; }));
        if (a > 0) for (const s of [-1, 1]) {
          if (Math.random() < 26 * dt) S.puff('psy', m.x + rnd(-W, W), m.y + s * (gap + W * .42), rnd(-20, 20), rnd(-16, 16), 16, 38, rnd(.4, .7), { a: .5 });
          const J = jaw(s), dk = (/** @type {CanvasRenderingContext2D} */ q) => { const l = q.createLinearGradient(0, m.y + s * gap, 0, m.y + s * (gap + W * .8)); l.addColorStop(0, 'rgba(40, 14, 58, .92)'); l.addColorStop(1, 'rgba(60, 20, 84, 0)'); q.fillStyle = l; q.beginPath(); q.moveTo(J[0].x - 16, J[0].y); for (const p of J) q.lineTo(p.x, p.y); q.lineTo(J[n - 1].x + 16, J[n - 1].y); q.quadraticCurveTo(m.x, m.y + s * (gap + W * 1.1), J[0].x - 16, J[0].y); q.closePath(); q.fill(); };
          g.save(); g.globalAlpha = a * up; dk(g); for (const p of J) { g.save(); g.translate(p.x, p.y); g.rotate(-p.l * .34 * s); g.scale(1, -s); const w = W * .115; g.beginPath(); g.moveTo(-w, -4); g.quadraticCurveTo(-w * .9, p.h * .6, w * .5, p.h); g.quadraticCurveTo(w * .35, p.h * .5, w, -4); g.closePath(); const l = g.createLinearGradient(0, 0, 0, p.h); l.addColorStop(0, '#9a86c8'); l.addColorStop(1, '#fbf6ff'); g.fillStyle = l; g.fill(); g.strokeStyle = '#1c0a2a'; g.lineWidth = 2.2; g.lineJoin = 'round'; g.stroke(); g.restore(); } g.restore();
          if (t >= OPEN && !ash) { for (const p of J) for (let i = 9; i--;) S.dot('s', p.x + rnd(-8, 8), p.y - s * rnd(0, p.h), rnd(-50, 50), rnd(-30, 50), { ramp: PSY, r: rnd(1, 2.6), life: rnd(.3, .7), fall: 220 }); if (s > 0) ash = true; }
        }
        if (!bit && t >= BITE) { bit = true; for (const d of c.dice) S.hop(d.x, d.y, 1.1); for (let i = 34; i--;) S.spark(m.x + rnd(-W, W) * .7, m.y + rnd(-8, 8), rnd(-240, 240), rnd(-200, 200), 'psy', { life: rnd(.25, .6) }); }
        return undefined;
      });
    });
  },

  'spells5a-seal'(c) {
    const { S } = c, LASH = [300, 660], END = 1280; let on = false; carry(c, { trail: .3, hit: .4 });
    c.on.push(() => {
      if (on) return; on = true; let n = 0;
      S.run((t) => {
        if (t >= END) return false; const m = mid(c.dice), R = clamp(Math.max(...c.dice.map((d) => Math.hypot(d.x - m.x, d.y - m.y))) + m.r, 62, 104), a = 1 - inn(part(t, END - 300, END), 1.5), hot = Math.min(1, part(t, 60, 260)) * (.75 + .25 * Math.max(hump(t, LASH[0], LASH[0] + 240), hump(t, LASH[1], LASH[1] + 240)));
        for (const g of [S.lo]) { g.save(); g.globalAlpha = a; g.translate(m.x, m.y); g.scale(1, .92); seal(g, R * out(part(t, 0, 200), 1.6), 0, part(t, 40, 200), hot); g.restore(); }
        while (n < 2 && t >= LASH[n] + 90) { for (const d of c.dice) S.hop(d.x, d.y, 1.15); const s = n ? -1 : 1; for (let i = 26; i--;) S.spark(m.x + rnd(-R, R) * .7, m.y + rnd(-14, 14), s * rnd(40, 330), rnd(-220, 80), i % 3 ? 'fire' : 'psy', { life: rnd(.25, .6) }); n++; }
        // строка приказа: слова на раскалённой ленте, хлещет слева, потом справа
        LASH.forEach((b, i) => { const q = part(t, b - 130, b + 90), off = part(t, b + 90, b + 330); if (q <= 0 || off >= 1) return; const s = i ? -1 : 1, g = S.hi, D = Math.max(210, S.w * .62), x0 = m.x - s * D, y0 = m.y - 170 - 30 * i, far = R * .9, tip = out(q, 2.2); const pts = run(26, (u) => { const v = u * tip, curl = (1 - q) * Math.sin(v * 7 + 1) * 60 * v, X = mix(x0, m.x + s * far, v), Y = mix(y0, m.y, inn(v, .8)) - Math.sin(v * Math.PI) * 44 + curl + Math.sin(u * 12 - t / 28) * 9 * off; return /** @type {P} */ ([X, Y]); }); g.save(); g.globalAlpha = 1 - off; line(g, pts, [[21, '#3a060e'], [16, '#c22a2c'], [11, '#ff7a3a']]); for (let j = 2; j < 25; j += 5) { const [x, y] = pts[j], [x2, y2] = pts[j + 1]; g.save(); g.translate(x, y); g.rotate(Math.atan2(y2 - y, x2 - x) + (s < 0 ? Math.PI : 0)); word(g, j, 5.4, '#fff6d0', '#a01a1e'); g.restore(); } g.restore(); });
        return undefined;
      });
    });
  },

  'spells5a-rock'(c) {
    const { S } = c; let hit = -1, set = false, X = 0, Y = 0, T = 460; const END = 1080, R = 30; carry(c, { trail: 0, hit: .8 });
    c.on.push((f) => { if (hit >= 0) return; hit = S.now; S.hop(f.x, f.y, 1.5); for (let i = 26; i--;) S.shard(f.x + rnd(-8, 8), f.y + rnd(-8, 8), rnd(-330, 330), rnd(-300, 160), rnd(3, 9), i % 3 ? ['#7a5a3a', '#a5825a', '#3a2a1c'] : ['#a99f92', '#d8cfc0', '#3a332e'], { vz: rnd(120, 360), life: rnd(.5, 1) }); for (let i = 16; i--;) S.spark(f.x, f.y, rnd(-260, 260), rnd(-260, 120), 'leaf', { life: rnd(.4, .8) }); for (let i = 6; i--;) S.puff('dust', f.x + rnd(-20, 20), f.y, rnd(-60, 60), rnd(-50, 0), 12, 36, rnd(.4, .7), { a: .6 }); });
    S.run((t) => {
      const g = S.hi, e = eta(c); if (hit < 0 && t > 3000) return false; if (!set) { const p = e || (t > 200 ? mid(c.dice) : null); if (!p) return undefined; set = true; X = p.x > S.w / 2 ? p.x - 128 : p.x + 128; Y = p.y + 66; if (e) T = t + e.ms; }
      if (e && hit < 0) T = t + e.ms; const s = hit < 0 ? 0 : S.now - hit; if (s > END) return false; const q = hit >= 0 ? 1 : Math.min(1, t / Math.max(60, T)), burst = part(q, .22, .4), heal = both(part(s, 300, 900));
      // место, откуда вырвало: рыхлая земля, на ней проросла трава
      const w = 46 * out(part(q, 0, .4)) * (1 - .9 * heal); if (w > 1) { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, k = 1 + .5 * hump(q, .1, .4); clod(S.lo, X + Math.cos(a) * w, Y + Math.sin(a) * w * .36 - 4 * k, 9 * (.7 + .5 * hash(i)) * (1 - .8 * heal), i); } S.lo.save(); S.lo.globalAlpha = 1 - heal; S.lo.fillStyle = '#5b412b'; S.lo.beginPath(); S.lo.ellipse(X, Y, w * .9, w * .3, 0, 0, TAU); S.lo.fill(); S.lo.restore(); }
      if (s > 200) for (let i = 0; i < 6; i++) sprout(g, X + (i - 2.5) * 13, Y + 5 * Math.sin(i * 2), 20 * (1 - part(s, END - 220, END)), part(s, 240 + i * 40, 480 + i * 40));
      if (hit < 0 && burst > 0) { const p = e || mid(c.dice), up = out(part(q, .22, .55), 1.8), fly = inn(part(q, .5, 1), 1.7), x = mix(X, p.x, fly), y = mix(Y - 74 * up, p.y, fly); g.save(); g.translate(x, y); g.rotate(t / 150 * (X > p.x ? -1 : 1)); clod(g, 0, 0, R * out(burst), 2); for (const [a, r] of [[.6, .55], [2.4, .5], [4.2, .6]]) clod(g, Math.cos(a) * R * .5, Math.sin(a) * R * .4, R * r * .7, 3); g.save(); g.rotate(-.2); for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 5, -R * .7); g.quadraticCurveTo(i * 6, -R * 1.1, i * 9 + 3, -R * 1.3); g.strokeStyle = i % 2 ? '#8fcb66' : '#4f8f42'; g.lineWidth = 3; g.lineCap = 'round'; g.stroke(); } g.restore(); g.restore(); if (Math.random() < .6) S.shard(x, y, rnd(-50, 50), rnd(0, 60), rnd(2, 4), ['#7a5a3a', '#a5825a', '#3a2a1c'], { vz: 20, life: .5 }); }
      return undefined;
    });
  },
};

/** @type {Record<string, import('../../roll-fx/book.js').Line>} */
export const BOOK = { 'enervation-more': ['spells5a-sip'], 'wall-of-light-ray': ['spells5a-ray'], 'dream-nightmare': ['spells5a-maw'], 'geas-pain': ['spells5a-seal'], 'wrath-of-nature-rock': ['spells5a-rock'] };
