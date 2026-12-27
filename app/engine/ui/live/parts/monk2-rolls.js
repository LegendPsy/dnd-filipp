// БРОСКИ МОНАХА, ЧАСТЬ ВТОРАЯ (заход 3, порция 5.10). Общее устройство: ../../roll-fx/forms.js. Вещи: monk2-draw.js.
//
// СЦЕНАРИИ
//  луч сияющего солнца — ладонь света у нижнего края толкнула кубик, от неё к нему тянется натянутый луч. Удар: луч срывается с ладони и
//    втягивается в кубик, как отпущенная тетива. Два луча обвивают друг друга и бьют с двух сторон.
//  пылающий взрыв — кубик упал маленьким солнцем. Вдох: свет сжался в точку между кубиками. Выдох: свет идёт клиньями, а за каждым кубиком
//    остаётся его тень; по краю бежит рваная корона.
//  повреждающая рука — под кубиком через весь лист проступила живая жила. Два пальца лекаря пережали её: перед ними она вздулась, за ними
//    высохла и растрескалась.
//  исцеляющая рука — удар оставил на листе вмятину-синяк. Рука ставит вокруг три серебряные иглы, поворачивает их, между иглами проступает
//    тёплая сеть, синяк уходит; рука одним движением вынимает все три.
//  рука абсолютного милосердия — кубики упали на саван, под ним тело. Ладонь давит на грудь раз, другой: вдох, саван вздымается вместе с
//    кубиками. Ткань срывают из-под них рывком, под ней тепло.
//  руки астрального тела — из-за двух краёв вырастают две нефритовые руки и бьют ладонями в лист по обе стороны кубиков. Лист прогибается.
//  усиленные руки — нефритовый кулак вминает кость в лист, второй бьёт следом с другой стороны. На листе оттиск костяшек, он расходится.
//  отражение энергии — чужой заряд летит сверху; две ладони ловят его над кубиками, сжимают, он вырывается всё слабее и гаснет искрой.
//  дыхание дракона — само дыхание и есть дракон: длинный, из выбранной стихии, он несёт кубики в пасти, обвивает место удара и уходит в лист.
//  усиленное дыхание — над столом проходит огромный дракон: видна часть тела, он огибает лист, поворачивает голову и выдыхает на кубики.
//  воздушный кулак — кулака не видно: видны линии сжатого воздуха, что его обтекают, и пыль. Он сдвигает кубики и рассыпается ветром.
//  водяной кнут — струя воды догоняет кубики, обвивает, натягивается и дёргает к себе; узел распадается каплями.
//  укус огненной змеи — змея поднимается из-под кости, замирает и кусает её; ожог остывает.

import { eta, carry } from '../../roll-fx/forms.js';
import { crack } from '../../roll-fx/draw.js';
import { both, clamp, inn, mix, out, rnd } from '../kit.js';
import { armTo, at, curve, drake, DRAKE, hand, hash, healer, jade, line, needle, poly, put, run, snake, stream, TAU, veil } from './monk2-draw.js';
import { chips, dust, heap, kick, lies, rig, spray } from './maneuvers-rolls.js';

/** @typedef {import('../../roll-fx/forms.js').Cast} Cast */
/** @typedef {import('../../roll-fx/stage.js').Fx} Fx */
/** @typedef {import('../../roll-fx/stage.js').Seen} Seen */
/** @typedef {[number, number]} P */
const part = (/** @type {number} */ s, /** @type {number} */ a, /** @type {number} */ b) => clamp((s - a) / (b - a));
const jolt = (/** @type {number} */ s, /** @type {number} */ T, /** @type {number} */ d, /** @type {number} */ w) => (s < T ? 0 : Math.exp(-(s - T) / d) * Math.cos((s - T) / w));
/** Размер вещей на этом листе. @param {Fx} S */
const big = (S) => clamp(S.w / 390, .85, 1.35);
/** Пройденная часть пути: точки от a до b. @param {P[]} p @param {number} a @param {number} b */
const bite = (p, a, b) => { const n = p.length - 1, i = Math.floor(clamp(a) * n), j = Math.ceil(clamp(b) * n); return p.slice(i, j + 1); };
const GOLD = '255, 214, 120';

/** @type {Record<string, (c: Cast) => void>} */
export const FORMS = {
  'monk2-bolt'(c) {
    const { S } = c, k = big(S), two = !!c.p.two, arms = two ? [-1, 1] : [1]; carry(c, { trail: .5, hit: .45 }); let hit = 0, sx = 0;
    rig(c, 330, ({ t, s, X, Y, hx, hy, r }) => {
      if (!sx) sx = clamp(c.from.x, two ? 110 * k : 60, S.w - (two ? 110 * k : 60)); const base = S.h - 46 * k, push = out(Math.min(1, t / 150), 1.5), back = s < 0 ? 0 : part(s, 160, 420), y0 = S.h + mix(70, 4, push) * k + 110 * k * inn(back, 1.4);
      const x1 = s < 0 ? X : hx, y1 = s < 0 ? Y : hy, q = s < 0 ? 0 : inn(part(s, 0, 210), 1.3);
      for (const m of arms) { // ладонь света и натянутый от неё луч; пара лучей обвивает друг друга
        const px = sx + (two ? m * 52 * k : 0), l = put(hand((two ? 38 : 46) * k, { curl: .06, wide: .5, thumb: .7 }), px, y0, -Math.PI / 2 - (two ? m * .12 : -.06), two ? -m : 1); veil(S.lo, px - 80 * k, y0 - 110 * k, 160 * k, 130 * k, .9, (g) => glow(g, l, 2.2, ['#fff6d2', '#f0a93a', '#ffd873'])); if (q >= 1) continue;
        const L = Math.hypot(x1 - px, y1 - base) || 1, nx = -(y1 - base) / L, ny = (x1 - px) / L, p = run(26, (u) => { const v = mix(q, 1, u), w = (two ? m * 17 * k * Math.sin(v * Math.PI * 2.5 - t / 90) * Math.sin(v * Math.PI) : 0) + (s < 0 ? 0 : Math.sin(v * 16 - s / 14) * 11 * k * Math.sin(u * Math.PI) * (1 - q)); return /** @type {P} */ ([mix(px, x1, v) + nx * w, mix(base, y1, v) + ny * w]); }); line(S.lo, p, [[9 * k, `rgba(${GOLD}, .22)`], [4.4 * k, `rgba(${GOLD}, .7)`], [1.8 * k, '#fffbe6']]);
      }
      if (two && s < 210) for (const m of arms) { const a = t / 70 + (m > 0 ? Math.PI : 0), z = r * mix(1.5, .4, q); S.light(S.lo, X + Math.cos(a) * z, Y + Math.sin(a) * z * .8, 16 * k, .9, GOLD); }
      if (!hit && s >= 0) { hit = 1; S.hop(hx, hy, 1.1); }
      // тетива дошла: последний толчок, у пары с двух сторон
      if (hit === 1 && s >= 210) { hit = 2; const a = Math.atan2(Y - base, X - sx); for (const m of arms) spray(S, X, Y, two ? (m > 0 ? 0 : Math.PI) : a, two ? .7 : 1.2, two ? 24 : 34, 460, 'rad'); S.tray?.thud?.(two ? .7 : .5); if (two) kick(S, c.dice, { h: 7, turn: .16 }); }
      if (s > 200) { const z = part(s, 200, 480); S.light(S.lo, X, Y, r * mix(1.6, 3.2, out(z)), .5 * (1 - z), GOLD); } return undefined;
    });
  },

  'monk2-sunburst'(c) {
    const { S } = c, k = big(S), IN = 180, seed = rnd(0, 90); let sx = 0, sy = 0, gone = false, R0 = 0; carry(c, { trail: .6, hit: .25 }); const shade = /** @type {{a: number, w: number, d: number}[]} */ ([]);
    rig(c, 620, ({ t, dt, s, X, Y, fx, fy, r, R }) => {
      const g = S.lo;
      if (s < 0) { corona(g, X, Y, r * 1.5, t, .8, seed); return undefined; }
      if (s < IN) { const q = part(s, 0, IN), x = mix(X, fx, q), y = mix(Y, fy, q); corona(g, x, y, mix(Math.max(R, r * 1.7), 7, inn(q, 1.5)), t, 1, seed); if (Math.random() < 90 * dt) for (let i = 3; i--;) { const a = rnd(0, TAU), d = rnd(70, 150) * k; S.spark(x + Math.cos(a) * d, y + Math.sin(a) * d, -Math.cos(a) * d * 5, -Math.sin(a) * d * 5, 'rad', { life: .19, fall: 0, drag: .2 }); } return undefined; }
      if (!gone) { gone = true; sx = fx; sy = fy; R0 = Math.min(178 * k, S.w * .47); S.hop(sx, sy, 1.9); S.tray?.thud?.(1.1); for (const d of c.dice) { const D = Math.hypot(d.x - sx, d.y - sy), a = D > 4 ? Math.atan2(d.y - sy, d.x - sx) : rnd(0, TAU); shade.push({ a, w: D > 4 ? Math.asin(clamp(d.r / Math.max(D, d.r * 1.05))) : 0, d: Math.max(D, 1) }); S.tray?.bump?.(d.die, { h: 13, early: 260, dx: Math.cos(a) * 7, dy: Math.sin(a) * 5, turn: rnd(-.15, .15) }); } for (let i = 70; i--;) { const a = rnd(0, TAU), v = rnd(180, 760); S.spark(sx, sy, Math.cos(a) * v, Math.sin(a) * v, i % 3 ? 'rad' : 'fire', { life: rnd(.25, .7), fall: 60 }); } }
      const z = s - IN, q = out(part(z, 0, 300), 1.8), off = part(z, 150, 470), W = 62; if (off >= 1) return false;
      // клинья света, за кубиками тень
      for (let i = 0; i < W; i++) { const a = i / W * TAU + seed, h0 = hash(i + seed), h1 = hash(i * 3 + seed); if (h0 < .16) continue; let stop = R0 * mix(.62, 1.12, h1); for (const d of shade) { const u = Math.abs(((a - d.a + Math.PI * 5) % TAU) - Math.PI); if (d.w && u < d.w * .5) stop = Math.min(stop, d.d * .8); } const e = stop * q, b = Math.min(e, stop * inn(part(z, 70, 460), 1.1)); if (e - b < 2) continue; const w = .055 * mix(.5, 1.3, h0); poly(g, [[sx + Math.cos(a - w * .4) * b, sy + Math.sin(a - w * .4) * b], [sx + Math.cos(a - w) * e, sy + Math.sin(a - w) * e], [sx + Math.cos(a + w) * e, sy + Math.sin(a + w) * e], [sx + Math.cos(a + w * .4) * b, sy + Math.sin(a + w * .4) * b]], true); g.fillStyle = `rgba(${i % 3 ? '255, 190, 70' : '255, 240, 190'}, ${mix(.34, .68, h1) * (1 - off)})`; g.fill(); }
      corona(g, sx, sy, R0 * q, t, 1 - both(part(z, 130, 440)), seed); S.light(g, sx, sy, R0 * 1.2, .34 * (1 - off), GOLD); return undefined;
    });
  },

  'monk2-harm'(c) {
    const { S } = c, k = big(S), T = 330, OUT = 760; let hit = false, y0 = 0, wob = rnd(0, 9); carry(c, { trail: .5, hit: .35 });
    rig(c, 900, ({ dt, s, fx, fy, r, t }) => {
      if (s < 0) return undefined; if (!y0) y0 = 1; const g = S.lo, on = part(s, 0, 200), px = fx - r * 1.75, N = 46, end = 1 - part(s, 980, 1240);
      const vein = (/** @type {number} */ u) => /** @type {P} */ ([mix(-20, S.w + 20, u), fy + Math.sin(u * 7 + wob) * 13 * k + Math.sin(u * 17 + wob) * 5 * k - (u - .5) * 40 * k]), u0 = (px + 20) / (S.w + 40), dry = part(s, T, T + 420), swell = both(part(s, T - 60, T + 170)), pts = run(N, vein), beat = .5 + .5 * Math.sin(t / 95);
      g.save(); g.globalAlpha *= end; const cut = Math.round(u0 * N), A = pts.slice(Math.max(0, Math.round(cut - on * cut)), cut + 1), B = pts.slice(cut, Math.round(mix(cut, N, on)) + 1);
      // перед пальцами кровь копится
      if (A.length > 1) { const w = (/** @type {number} */ i) => (7 + 2 * beat) * k * (1 + swell * 1.25 * Math.max(0, 1 - Math.abs(i - (A.length - 3)) / 6)); for (const [e, col] of /** @type {[number, string][]} */ ([[4, '#3a0a1c'], [0, '#a01f3e'], [-4, '#ec6a72']])) { for (let i = 1; i < A.length; i++) line(g, [A[i - 1], A[i]], [[Math.max(1, w(i) + e * k * .8), col]]); } }
      // за пальцами сохнет, и сухость бежит дальше
      if (B.length > 1) { const D = Math.max(1, Math.round(dry * B.length)); if (D < B.length) line(g, B.slice(D - 1), [[11 * k, '#3a0a1c'], [7.4 * k, '#a01f3e'], [3 * k, '#ec6a72']]); if (dry > 0) { line(g, B.slice(0, D), [[7 * k, '#2a2630'], [4.2 * k, '#8d8496'], [1.4 * k, '#cfc6d6']]); for (let i = 2; i < D; i += 2) { const [x, y] = B[i], a = (hash(i + wob) - .5) * 1.6 + (i % 4 ? Math.PI / 2 : -Math.PI / 2), L = mix(8, 24, hash(i * 7)) * k; line(g, [[x, y], [x + Math.cos(a) * L * .5 + 3, y + Math.sin(a) * L * .5], [x + Math.cos(a) * L, y + Math.sin(a) * L]], [[1.6, '#8d8496']]); } } }
      g.restore();
      // рука сверху: два пальца
      const q = out(part(s, 60, T), 1.6), up = inn(part(s, OUT, OUT + 300), 1.5), pin = part(s, T - 70, T), [vx, vy] = vein(u0), hx = vx + 4, hy = vy - mix(fy + 260 * k, 0, q) - up * (fy + 260 * k) + jolt(s, T, 80, 18) * 3; at(S.hi, hx, hy, Math.PI / 2 + .12, 1, 1, () => { S.hi.translate(-58 * k, 0); healer(S.hi, 40 * k, { curl: [mix(.12, .46, pin), .72, 1, 1], wide: .1, thumb: mix(.8, .06, pin) }, 420 * k); });
      if (!hit && s >= T) { hit = true; S.hop(vx, vy, 1.4); S.tray?.thud?.(.7); kick(S, c.dice, { h: 9, dx: 3, turn: .12 }); spray(S, vx, vy, Math.PI, .8, 24, 320, 'blood'); }
      if (dry > 0 && dry < 1 && Math.random() < 80 * dt) { const [x, y] = B[Math.min(B.length - 1, Math.round(dry * B.length))] || [vx, vy]; S.spark(x, y, rnd(-70, 70), rnd(-160, -20), 'necro', { fall: 260 }); } return undefined;
    });
  },

  'monk2-needles'(c) {
    const { S } = c, k = big(S), AT = [150, 270, 390], TURN = 490, PULL = 740; let n = 0, hit = false, pulled = false, s0 = -1; carry(c, { trail: .5, hit: .3 });
    rig(c, 1080, ({ s: now, z, fx, fy, r, R }) => {
      if (now < 0) return undefined; if (s0 < 0 && z >= -150) s0 = now; if (s0 < 0) return undefined; const s = now - s0; // синяк остаётся там, где кубик лёг
      const D = Math.max(R, r) + 25 * k, g = S.lo, spot = /** @type {P[]} */ ([-2.75, -1.57, -.39].map((a) => [fx + Math.cos(a) * D * 1.08, fy + Math.sin(a) * D * .92 + 4])), L = 66 * k, hurt = 1 - both(part(s, TURN, TURN + 260)), warm = both(part(s, TURN - 60, TURN + 200)) * (1 - part(s, PULL + 60, PULL + 330));
      // синяк: вмятина с тёмным краем
      if (hurt > 0) { const z = out(part(s, 0, 160)); for (let i = 0; i < 3; i++) { const p = run(28, (u) => { const a = u * TAU, w = D * (.98 - i * .21) * z * (1 + .1 * Math.sin(a * 3 + i * 2) + .05 * Math.sin(a * 7 + i)); return /** @type {P} */ ([fx + Math.cos(a) * w, fy + Math.sin(a) * w * .86]); }); poly(g, p, true); g.fillStyle = `rgba(${['122, 74, 150', '150, 70, 128', '176, 92, 120'][i]}, ${.2 * hurt})`; g.fill(); } }
      // тёплая сеть между иглами
      if (warm > 0) { const p = [...spot, spot[0]]; for (let i = 0; i < 3; i++) { const [a, b] = [p[i], p[i + 1]], q = curve([a, [(a[0] + b[0]) / 2 + (fx - (a[0] + b[0]) / 2) * .3, (a[1] + b[1]) / 2 + (fy - (a[1] + b[1]) / 2) * .3], b], 9), z = part(s, TURN + i * 60, TURN + 160 + i * 60); if (z > .06) line(g, bite(q, 0, z), [[8 * k, `rgba(140, 226, 150, ${.26 * warm})`], [2.6 * k, `rgba(210, 255, 196, ${.9 * warm})`]]); } S.light(g, fx, fy, D * 1.7, .34 * warm, '160, 235, 150'); }
      const pull = inn(part(s, PULL, PULL + 260), 1.6), rise = pull * (fy + 200 * k), tw = jolt(s, TURN, 150, 22) * .16;
      while (n < 3 && s >= AT[n]) { const [x, y] = spot[n]; S.hop(x, y, .5); S.tray?.thud?.(.18); spray(S, x, y, -Math.PI / 2, 1.2, 9, 190, 'heal'); n++; }
      if (!hit && s >= TURN) { hit = true; kick(S, c.dice, { h: 5, turn: .1 }); for (const [x, y] of spot) spray(S, x, y, -Math.PI / 2, 1.6, 12, 210, 'heal', { fall: 0 }); } if (!pulled && s >= PULL) { pulled = true; for (const [x, y] of spot) spray(S, x, y, -Math.PI / 2, .7, 10, 330, 'heal'); }
      const lean = (/** @type {number} */ i) => (i - 1) * .26 + tw; for (let i = 0; i < n; i++) at(S.hi, spot[i][0], spot[i][1] - rise, lean(i), 1, 1, () => needle(S.hi, L));
      // рука: ведёт очередную иглу, в конце забирает все
      if (s > 40) { const i = Math.min(2, n), next = spot[i], prev = i ? spot[i - 1] : /** @type {P} */ ([spot[0][0] - 10, -90 * k]), q = n < 3 ? both(part(s, n ? AT[n - 1] + 30 : 40, AT[n])) : 0, tip = (/** @type {P} */ p, /** @type {number} */ j) => /** @type {P} */ ([p[0] + Math.sin(lean(j)) * L, p[1] - Math.cos(lean(j)) * L]); let [x, y] = n < 3 ? (() => { const a = i ? tip(prev, i - 1) : prev, b = tip(next, i); return [mix(a[0], b[0], q), mix(a[1], b[1], q) - Math.sin(q * Math.PI) * 26 * k]; })() : (() => { const a = tip(spot[2], 2), b = tip(spot[1], 1), z = both(part(s, AT[2] + 40, TURN)); return [mix(a[0], b[0], z), mix(a[1], b[1], z)]; })();
        y -= rise; if (n < 3 && q > 0) { const a = lean(i); at(S.hi, x - Math.sin(a) * L, y + Math.cos(a) * L, a, 1, 1, () => needle(S.hi, L)); } at(S.hi, x, y, 2.18, 1, -1, () => { S.hi.translate(-41 * k, 2); healer(S.hi, 27 * k, { curl: [.42, .5, .9, 1], wide: .1, thumb: .12 }, 520 * k); }); }
      return undefined;
    });
  },

  'monk2-shroud'(c) {
    const { S } = c, k = big(S), P1 = 190, P2 = 370, B = 450, OFF = 570; let n = 0, off = false, lit = false; carry(c, { trail: .5, hit: .3 });
    rig(c, 980, ({ t, s, left, fx: fx0, fy }) => {
      const g = S.lo, W = Math.min(S.w * .45, 186 * k), H = 78 * k, fx = clamp(fx0, W + 8, S.w - W - 8), come = s < 0 ? out(clamp(1 - (left - 30) / 330), 1.7) : 1, pull = inn(part(s, OFF, OFF + 250), 1.7), y = fy - (1 - come) * (fy + H + 40) - pull * (fy + H * 2 + 60), press = Math.max(jolt(s, P1, 90, 60), jolt(s, P2, 90, 60)), breath = both(part(s, B - 60, B + 90)) * (1 - pull);
      if (come > 0 && pull < 1) { const N = 26, top = run(N, (u) => /** @type {P} */ ([fx - W + u * 2 * W, y - H + Math.sin(u * 19 + 1) * 3 * k - pull * 40 * Math.sin(u * Math.PI)])), bot = run(N, (u) => /** @type {P} */ ([fx - W * (1 - pull * .5) + u * 2 * W * (1 - pull * .5), y + H * .8 + Math.sin(u * 23 + t / 60 * pull) * (3 + 14 * pull) * k + pull * 70 * k]));
        const wave = (/** @type {number} */ m) => run(8, (u) => /** @type {P} */ ([fx + m * (W * (1 - pull * .5 * u) + Math.sin(u * 9 + m) * 5 * k + Math.sin(u * Math.PI) * 5 * k), mix(top[0][1], bot[0][1], u)])); poly(g, [...top, ...wave(1), ...[...bot].reverse(), ...wave(-1).reverse()], true); const l = g.createLinearGradient(0, y - H, 0, y + H); l.addColorStop(0, '#8b8173'); l.addColorStop(.45, '#b9ae9c'); l.addColorStop(1, '#7c7264'); g.fillStyle = l; g.fill(); g.strokeStyle = '#3c352c'; g.lineWidth = 1.6; g.stroke();
        // складки: лежат по телу, от ладони расходятся лучами
        g.lineCap = 'round'; for (let i = 0; i < 11; i++) { const u = (i + .5) / 11, x = fx - W + u * 2 * W, b = Math.sin(u * Math.PI) * (breath * 15 - Math.max(0, press) * 9) * k; g.beginPath(); g.moveTo(x, y - H + 5); g.quadraticCurveTo(x + (x - fx) * .12, y - b, x + (hash(i) - .5) * 16, y + H * .72); g.strokeStyle = `rgba(62, 54, 46, ${.3 + .3 * hash(i + 3)})`; g.lineWidth = mix(1.2, 3.4, hash(i + 5)) * k; g.stroke(); }
        const cx = fx, cy = y - H * .12; const m = g.createRadialGradient(cx, cy - 10 * breath, 4, cx, cy, W * .72); m.addColorStop(0, `rgba(255, 246, 222, ${.2 + .5 * breath})`); m.addColorStop(.7, 'rgba(255, 246, 226, .06)'); m.addColorStop(1, 'rgba(120, 108, 100, .0)'); g.fillStyle = m; g.beginPath(); g.ellipse(cx, cy, W * .74, H * .72 * (1 + .1 * breath), 0, 0, TAU); g.fill(); }
      if (s < 0) return undefined;
      // ладонь сверху давит на край груди, потом она же срывает саван
      const q = out(part(s, 20, P1), 1.5), hy = fy - H * .78 - (1 - q) * (fy + 60) - pull * (fy + H * 2) - (s > P1 && s < P2 ? Math.sin(part(s, P1, P2) * Math.PI) * 26 * k : 0) - breath * 9 * k + Math.max(0, press) * 6; at(S.hi, fx, hy, Math.PI / 2, 1, 1, () => { S.hi.translate(-34 * k, 0); healer(S.hi, 38 * k, { curl: s > B + 60 ? mix(.06, .8, part(s, B + 60, OFF)) : .06, wide: .42, thumb: .8 }, 420 * k); });
      if (n < 1 && s >= P1) { n = 1; S.hop(fx, fy, .9); S.tray?.thud?.(.55); kick(S, c.dice, { h: 5 }); } if (n < 2 && s >= P2) { n = 2; S.hop(fx, fy, 1.1); S.tray?.thud?.(.65); kick(S, c.dice, { h: 6 }); }
      if (!lit && s >= B) { lit = true; c.dice.forEach((d) => S.tray?.bump?.(d.die, { h: 20, early: 260, turn: rnd(-.12, .12) })); for (let i = 26; i--;) S.spark(fx + rnd(-W, W) * .7, fy + rnd(-.6, .4) * H, rnd(-40, 40), rnd(-190, -50), 'heal', { fall: -40, life: rnd(.4, .9) }); }
      if (!off && s >= OFF + 60) { off = true; kick(S, c.dice, { h: 5, dy: -4, turn: -.06 }); dust(S, fx, fy - H * .4, -Math.PI / 2, .9, 9, 260, 26); }
      const w = part(s, OFF, OFF + 160) * (1 - part(s, OFF + 200, OFF + 520)); S.light(g, fx, fy, W * 1.25, .46 * w, '255, 226, 160'); return undefined;
    });
  },

  'monk2-arms'(c) {
    const { S } = c, k = big(S); let hit = false, ax = 0, ay = 0, AR = 0, T = 1e9; carry(c, { trail: .6, hit: .5 });
    rig(c, 700, ({ t, s, z, left, hx, hy, fx, fy, r, R }) => {
      // ладони уже подняты, бьют, когда кубики подъехали между ними
      if (T > 1e8 && s >= 0 && z >= -170) T = s + 90; const pre = s < 0 ? clamp(1 - (left - 20) / 330) : 1; if (pre <= 0) return undefined; if (!hit) { ax = s < 0 ? hx : fx; ay = s < 0 ? hy : fy; AR = Math.max(R, r * 1.6); }
      const down = inn(part(s, T - 90, T), 2), up = inn(part(s, T + 330, T + 640), 1.6), sz = Math.min(56 * k, S.w * .15), D = Math.min(AR + sz * .85, S.w / 2 - sz * .7), shake = jolt(s, T, 90, 17) * 5;
      for (const m of [-1, 1]) { const tx = clamp(ax, D + sz * .4, S.w - D - sz * .4) + m * D, ty = ay + 12 * k, away = 1 - out(pre, 1.5), wx = mix(tx + m * 30 * k, m < 0 ? -190 * k : S.w + 190 * k, Math.max(away, up)), wy = ty - mix(120 * k, 34 * k, down) - up * 130 * k - away * 80 * k + shake, sh = /** @type {P} */ ([m < 0 ? -sz * 1.4 : S.w + sz * 1.4, ay - 210 * k]);
        const l = armTo(sh, [wx, wy], sz * 1.12, -m, Math.PI / 2 + m * .34, { curl: mix(.22, -.05, down), wide: .85, thumb: 1 }); const x0 = m < 0 ? -8 : S.w / 2 - 20; veil(S.hi, x0, Math.max(-10, ay - 330 * k), S.w / 2 + 28, 480 * k, .84, (g) => jade(g, l, t, .55 + .45 * down)); }
      if (!hit && s >= T) { hit = true; S.hop(ax, ay, 2); S.tray?.thud?.(1.2); kick(S, c.dice, { h: 22, turn: rnd(-.2, .2) }); for (const m of [-1, 1]) { const x = ax + m * D, y = ay + 26 * k; crack(S, x, y, { n: 6, len: 54 * k, ms: 620, rgb: '190, 244, 232', w: 1.8 }); spray(S, x, y, -Math.PI / 2, 1.6, 26, 420, 'force'); dust(S, x, y, -Math.PI / 2, 1.8, 7, 190, 24); } }
      // лист между ладонями прогнулся и отдал
      if (s > T) { const z = part(s, T, T + 420); for (let i = 0; i < 3; i++) { const q = clamp(z * 1.5 - i * .2); if (q <= 0 || q >= 1) continue; S.lo.beginPath(); S.lo.ellipse(ax, ay + 20 * k, D * mix(.95, .25, q), D * .5 * mix(.95, .25, q), 0, 0, TAU); S.lo.strokeStyle = `rgba(180, 240, 232, ${.6 * (1 - q)})`; S.lo.lineWidth = 2.6 * (1 - q) + .6; S.lo.stroke(); } } return undefined;
    });
  },

  'monk2-fists'(c) {
    const { S } = c, k = big(S), T1 = 160, T2 = 330; let n = 0; const marks = /** @type {{x: number, y: number, a: number, t: number}[]} */ ([]); carry(c, { trail: .5, hit: .35 });
    rig(c, 640, ({ t, s, fx, fy, r }) => {
      if (s < 0) return undefined; const sz = 50 * k;
      for (const [i, m, T, a] of /** @type {[number, number, number, number][]} */ ([[0, -1, T1, .5], [1, 1, T2, Math.PI - .62]])) { const go = s < T ? 1 - inn(part(s, T - 190, T), 1.7) : 0, back = both(part(s, T + 90, T + 420)), far = 330 * k * go + (back + jolt(s, T, 70, 20) * .04) * 380 * k; if (s < T - 190 || back >= 1) continue; const C = Math.cos(a), N = Math.sin(a), d = r * .86 + sz * 1.0 + far, wx = fx - C * d, wy = fy - N * d, sh = /** @type {P} */ ([wx - C * 260 * k, wy - N * 150 * k - 40 * k]); const l = armTo(sh, [wx, wy], sz, m, a, { curl: 1, wide: 0, thumb: 0 }); veil(S.hi, m < 0 ? -10 : fx - 20, Math.max(-10, fy - 300 * k), m < 0 ? fx + 40 : S.w - fx + 40, 420 * k, .86, (g) => jade(g, l, t, i ? 1 : .8));
        if (n === i && s >= T) { n++; marks.push({ x: fx + C * r * .4, y: fy + N * r * .5, a, t: s }); S.hop(fx, fy, i ? 1.9 : 1.2); S.tray?.thud?.(i ? 1.1 : .7); kick(S, c.dice, { h: i ? 17 : 8, dx: C * 7, dy: N * 4, turn: m * .14 }); spray(S, fx + C * r, fy + N * r, a, .9, i ? 40 : 22, i ? 520 : 360, 'force'); crack(S, fx, fy, { n: i ? 8 : 5, len: (i ? 78 : 50) * k, ms: 560, rgb: '190, 244, 232', w: 1.8 }); } }
      // оттиск костяшек
      for (const q of marks) { const z = part(s, q.t + 60, q.t + 620); if (z >= 1) continue; at(S.lo, q.x, q.y, q.a, 1, 1, () => { for (let i = 0; i < 4; i++) { S.lo.beginPath(); S.lo.arc(sz * .55, (i - 1.5) * sz * .3, sz * .15, -1.3, 1.3); S.lo.strokeStyle = `rgba(214, 252, 244, ${.8 * (1 - z)})`; S.lo.lineWidth = 2.4 * (1 - z) + .5; S.lo.stroke(); } }); } return undefined;
    });
  },

  'monk2-breath'(c) {
    const { S } = c, k = big(S); if (!DRAKE[c.m]) c.m = 'fire'; const pal = DRAKE[c.m], W = Math.min(52 * k, S.w * .13), LEN = 300 * k; let p0 = /** @type {P[] | null} */ (null), tot = 0, cum = /** @type {number[]} */ ([]), hit = false, sunk = 0; carry(c, { trail: .5, hit: .55 });
    const track = /** @type {P[]} */ ([]); let run0 = 0;
    rig(c, 900, ({ t, dt, s, X, Y, fx, fy, r, R }) => {
      // пока летит: голова сразу за кубиками, тело тянется из-за края
      if (s < 0) { const l = track[track.length - 1]; if (!l || Math.hypot(X - l[0], Y - l[1]) > 5) track.push([X, Y]); const f = track[0], v = curve([[f[0] - 50 * k, S.h + LEN], [f[0] + 34 * k, S.h + LEN * .5], [mix(f[0], X, .1) - 12 * k, S.h + 30], [mix(f[0], X, .55) + Math.sin(t / 60) * 9, mix(f[1], Y, .55)], [X, Y]], 9); if (track.length > 1) drake(S.lo, v, W, pal, t, { jaw: .9, up: -1, legs: false }); return undefined; }
      if (!p0) { // путь: от удара вокруг кубиков и сверху в лист
        const D = Math.max(R, r) + W * 1.05, H = Math.min(D * .84, fy - 30), f = track[0] || [fx, S.h], q = track[track.length - 1] || [fx, fy], ring = run(9, (u) => { const a = 1.1 - u * TAU * .94; return /** @type {P} */ ([fx + Math.cos(a) * D * mix(1, .86, u), fy + Math.sin(a) * H * mix(.86, .8, u)]); });
        p0 = curve([[f[0] - 50 * k, S.h + LEN], [f[0] + 30 * k, S.h + LEN * .4], [mix(f[0], q[0], .3), mix(S.h, q[1], .4)], ...ring, [fx + D * .25, fy - H * .72], [fx + r * .1, fy - r * .5]], 8); cum = [0]; for (let i = 1; i < p0.length; i++) cum.push(cum[i - 1] + Math.hypot(p0[i][0] - p0[i - 1][0], p0[i][1] - p0[i - 1][1])); tot = cum[cum.length - 1]; let j = 0; while (j < p0.length - 1 && p0[j][1] > q[1] + 40 * k) j++; run0 = cum[j]; }
      const path = /** @type {P[]} */ (p0), T = 560, head = s < T ? mix(run0, tot, both(part(s, 0, T))) : tot + (s - T) * LEN / 330, tail = head - LEN, pick = path.filter((_, i) => cum[i] <= Math.min(head, tot) && cum[i] >= tail);
      if (pick.length > 3) drake(S.lo, pick, W * (1 - .25 * part(s, T, T + 330)), pal, t, { jaw: s < T - 150 ? .25 : .25 + .75 * part(s, T - 150, T - 20), up: -1, from: 0, head: s < T + 40 ? 1 : 0, legs: false });
      const RM = c.m;
      if (!hit && s >= T) { hit = true; S.hop(fx, fy, 1.7); S.tray?.thud?.(1); kick(S, c.dice, { h: 15, turn: rnd(-.2, .2) }); spray(S, fx, fy, 0, Math.PI, 60, 560, RM); for (let i = 9; i--;) { const a = rnd(0, TAU); S.puff(c.m === 'fire' ? 'fire' : c.m === 'poi' ? 'poi' : c.m === 'cold' ? 'cold' : 'fog', fx + Math.cos(a) * 20, fy + Math.sin(a) * 16, Math.cos(a) * 190, Math.sin(a) * 130, 12, 34 * k, rnd(.3, .6), { lo: true, a: .7 }); } }
      if (s > T && s < T + 330) { sunk += 120 * dt; while (sunk > 1) { sunk--; const a = rnd(0, TAU); S.spark(fx, fy, Math.cos(a) * rnd(80, 380), Math.sin(a) * rnd(60, 300), RM, {}); } } else if (s < T && pick.length && Math.random() < 50 * dt) { const [x, y] = pick[Math.floor(rnd(0, pick.length - 1))]; S.spark(x, y, rnd(-60, 60), rnd(-90, 30), RM, {}); }
      return undefined;
    });
  },

  'monk2-great'(c) {
    const { S } = c, k = big(S); if (!DRAKE[c.m]) c.m = 'fire'; const pal = DRAKE[c.m], W = clamp(S.w * .19, 70, 140), RM = c.m; let p0 = /** @type {P[] | null} */ (null), cum = /** @type {number[]} */ ([]), hit = false, blow = 0, ax = 0, ay = 0; carry(c, { trail: .5, hit: .4 }); const T = 330, END = 640;
    rig(c, 1050, ({ t, dt, s, fx, fy, r }) => {
      if (s < 0) return undefined; if (!p0) { ax = fx + 20 * k; ay = fy; const top = Math.min(...c.dice.map((d) => S.tray?.lie?.(d.die)?.y ?? d.y)), x0 = Math.max(W * .7, fx - 150 * k), y0 = Math.max(W * .42, top - r - W * .8); p0 = curve([[S.w + 900, y0 - 330], [S.w + 420, y0 - 250], [S.w + 130, y0 - 60], [S.w * .72, y0 - W * .75], [S.w * .4, y0 - W * 1.0], [x0 - W * .35, y0 - W * .5], [x0 - W * .42, y0 - W * .02], [x0 + W * .02, y0 + W * .16]], 14); cum = [0]; for (let i = 1; i < p0.length; i++) cum.push(cum[i - 1] + Math.hypot(p0[i][0] - p0[i - 1][0], p0[i][1] - p0[i - 1][1])); }
      const tot = cum[cum.length - 1], off = inn(part(s, END, END + 460), 1.5), q = out(part(s, 0, T - 60), 1.5), head = tot * mix(.3, 1, q), al = 1 - part(s, END + 200, END + 460), pick = p0.filter((_, i) => cum[i] <= head && cum[i] >= head - 640 * k).map(([x, y]) => /** @type {P} */ ([x - off * 60, y - off * (y + W * 2.6)])), aim = s > T - 160 && s < END + 80;
      if (pick.length > 4) { S.hi.save(); S.hi.globalAlpha *= al; drake(S.hi, pick, W, pal, t, { jaw: both(part(s, T - 160, T)) * (1 - part(s, END, END + 120)), up: -1, legs: false }); S.hi.restore(); }
      // выдох идёт из пасти к кубикам
      if (aim && s > T && s < END) { const [x, y] = pick[pick.length - 1], [u, v] = pick[pick.length - 3], b = Math.atan2(y - v, x - u), mx = x + Math.cos(b) * W * .85, my = y + Math.sin(b) * W * .85, a = Math.atan2(ay - my, ax - mx), L = Math.hypot(ax - mx, ay - my); blow += 190 * dt; while (blow > 1) { blow--; const z = a + rnd(-.24, .24), w = L * rnd(3.6, 5.6); S.puff(({ fire: 'fire', cold: 'cold', poi: 'poi', acid: 'acid' })[RM] || 'fog', mx, my, Math.cos(z) * w, Math.sin(z) * w, 12 * k, 46 * k, rnd(.3, .5), { lo: true, a: .9, drag: 1.6 }); if (blow % 2 < 1) S.spark(mx, my, Math.cos(z) * w * 1.2, Math.sin(z) * w * 1.2, RM, { life: rnd(.25, .5), fall: 40 }); } }
      if (!hit && s >= T + 90) { hit = true; S.hop(ax, ay, 1.6); S.tray?.thud?.(1); kick(S, c.dice, { h: 13, dx: 9, dy: 3, turn: .2 }); spray(S, ax, ay, .5, 1.4, 40, 520, RM); } return undefined;
    });
  },

  'monk2-gust'(c) {
    const { S } = c, k = big(S), A = .52, C = Math.cos(A), N = Math.sin(A), T = 260; let hit = false, ax = 0, ay = 0, acc = 0; carry(c, { trail: .4, hit: 0 }); c.on.push((f) => { S.hop(f.x, f.y, .8); dust(S, f.x, f.y, -Math.PI / 2, 1.8, 9, 260, 24); }); const lanes = Array.from({ length: 11 }, (_, i) => ({ v: (i - 5) / 5, o: rnd(-30, 30), w: rnd(1, 2.4) }));
    rig(c, 700, ({ dt, s, fx, fy, r }) => {
      if (s < 0) return undefined; if (!hit) { ax = fx; ay = fy; } const g = S.lo, sz = Math.max(60 * k, r * 1.9), go = s < T ? 1 - inn(part(s, T - 230, T), 1.6) : 0, z = part(s, T, T + 330), al = Math.min(1, part(s, T - 230, T - 90)) * (1 - z), d = r + sz * .95 + go * 420 * k - z * 12, x = ax - C * d, y = ay - N * d;
      if (al > 0) at(g, x, y, A, 1, 1, () => { // воздух обтекает невидимый кулак
        g.lineCap = 'round'; for (const l of lanes) { const h = l.v * sz * 1.05, tip = sz * 1.08, p = run(18, (u) => { const X = mix(tip + 16 * k + z * 40 * Math.abs(l.v), -sz * 2.6 + l.o, u), b = Math.exp(-(((X - sz * .35) / (sz * .78)) ** 2)), Y = Math.sign(l.v || .01) * Math.max(Math.abs(h) * .62, b * sz * (.56 + Math.abs(l.v) * .34)) * (1 + z * .8); return /** @type {P} */ ([X, Y]); }); line(g, p, [[l.w * 2.4 * k, `rgba(150, 178, 200, ${.2 * al})`], [l.w * k, `rgba(240, 250, 255, ${.72 * al})`]]); }
        // уплотнение перед костяшками
        for (let i = 0; i < 4; i++) { const Y = (i - 1.5) * sz * .3; g.beginPath(); g.arc(sz * .98, Y, sz * .17, -1.25, 1.25); g.strokeStyle = `rgba(255, 255, 255, ${.9 * al})`; g.lineWidth = 2.4 * k; g.stroke(); } g.beginPath(); g.arc(sz * .5, 0, sz * .86, -.95, .95); const l = g.createRadialGradient(sz * .5, 0, sz * .5, sz * .5, 0, sz * .9); l.addColorStop(0, 'rgba(255, 255, 255, 0)'); l.addColorStop(1, `rgba(226, 242, 252, ${.42 * al})`); g.fillStyle = l; g.fill(); });
      if (s > T - 200 && s < T) { acc += 80 * dt; while (acc > 1) { acc--; const v = rnd(-1, 1) * sz; S.puff('fog', x - C * sz * 1.4 - N * v, y - N * sz * 1.4 + C * v, C * 260, N * 260, 8, 26 * k, rnd(.2, .4), { lo: true, a: .4 }); } }
      if (!hit && s >= T) { hit = true; S.hop(ax, ay, 2); S.tray?.thud?.(1.1); kick(S, c.dice, { h: 12, dx: C * 24 * k, dy: N * 10 * k, turn: .4 }); dust(S, ax - C * r, ay - N * r, A, 1.1, 20, 620, 34 * k); for (const m of [-1, 1]) dust(S, ax, ay, A + m * 1.4, .5, 7, 420, 26 * k); spray(S, ax, ay, A, 1, 30, 640, 'paper'); chips(S, ax, ay, A, .9, 8, 420, ['#e8e2d2', '#a79f8e', ''], 4); }
      // борозды на листе за кулаком
      if (s > T) { const q = part(s, T + 60, T + 640); if (q < 1) at(S.lo, ax, ay, A, 1, 1, () => { for (let i = 0; i < 5; i++) { const Y = (i - 2) * sz * .3, L = (110 + 40 * hash(i)) * k * out(part(s, T, T + 160)); line(S.lo, [[L * q, Y * 1.1], [L, Y * 1.5]], [[2.2 * (1 - q) + .4, `rgba(236, 246, 252, ${.55 * (1 - q)})`]]); } }); } return undefined;
    });
  },

  'monk2-whip'(c) {
    const { S } = c, k = big(S), WRAP = 250, YANK = 330, FALL = 450; let hit = false, fell = false, x0 = 0, drip = 0; carry(c, { trail: .6, hit: .5 });
    rig(c, 640, ({ t, dt, s, X, Y, fx, fy, r }) => {
      const w0 = 20 * k; if (!x0) x0 = clamp(c.from.x, S.w * .25, S.w * .75); const g = S.lo, base = /** @type {P} */ ([x0, S.h + 30]);
      if (s < 0) { const dx = X - x0; stream(g, curve([base, [x0 + dx * .1 + 24 * k * Math.sin(t / 70), mix(base[1], Y, .35)], [x0 + dx * .55 - 20 * k * Math.sin(t / 70 + 1), mix(base[1], Y, .7)], [X, Y]], 8), (q) => w0 * mix(1.35, .5, q), t); return undefined; }
      if (s > FALL + 420) return false; let ex = r, ey = r; for (const d of c.dice) { const b = S.tray?.lie?.(d.die) || d; ex = Math.max(ex, Math.abs(b.x - fx) + d.r); ey = Math.max(ey, Math.abs(b.y - fy) + d.r); } const DX = Math.min(ex + 14 * k, S.w * .46), D = clamp(ey + 14 * k, DX * .5, S.w * .3), q = out(part(s, 0, WRAP), 1.3), tight = both(part(s, WRAP - 60, YANK)), pull = jolt(s, YANK, 110, 70), fall = part(s, FALL, FALL + 160), cy = fy + Math.max(0, pull) * 15 * k, ring = run(74, (u) => { const a = Math.PI / 2 + u * TAU * 1.55 * q, z = mix(1.25, 1.02, tight) * (1 - u * .1); return /** @type {P} */ ([fx + Math.cos(a) * z * DX, cy + Math.sin(a) * z * D]); }), slack = (1 - tight) * 34 * k, tailp = curve([base, [mix(x0, fx, .3) + slack, mix(base[1], cy + D, .35)], [mix(x0, fx, .7) - slack, mix(base[1], cy + D, .72)], ring[0]], 7);
      if (fall < 1) { const gone = both(fall); g.save(); g.globalAlpha *= 1 - gone * .3; stream(g, bite(tailp, gone, 1), (u) => w0 * mix(1.25, .9, u) * (1 - tight * .22), t); stream(g, ring, (u) => w0 * mix(.95, .5, u) * (1 - gone * .9), t); g.restore(); }
      if (!hit && s >= YANK) { hit = true; S.hop(fx, fy + D, 1.6); S.tray?.thud?.(.8); for (const d of c.dice) S.tray?.bump?.(d.die, { h: 11, early: 260, dy: 14 * k, dx: (fx - d.x) * .3, turn: -.24 }); for (let i = 26; i--;) { const a = rnd(0, TAU); S.dot('d', fx + Math.cos(a) * DX, fy + Math.sin(a) * D, Math.cos(a) * rnd(40, 260), Math.sin(a) * rnd(40, 200) + 60, { c: ['#d6f3ff', '#58bde6'], r: rnd(1.6, 4), vz: rnd(60, 260), life: rnd(.4, .8) }); } }
      if (!fell && s >= FALL) { fell = true; for (const [x, y] of ring) for (let i = 2; i--;) S.dot('d', x, y, rnd(-70, 70), rnd(-40, 60), { c: ['#d6f3ff', '#3f9fd0'], r: rnd(2, 5.4), vz: rnd(20, 130), life: rnd(.35, .75), lo: true }); }
      if (s < YANK) { drip += 60 * dt; while (drip > 1) { drip--; const p = ring[Math.floor(rnd(0, 73))]; S.dot('d', p[0], p[1], rnd(-60, 60), rnd(-60, 60), { c: ['#d6f3ff', '#58bde6'], r: rnd(1, 2.6), vz: rnd(40, 160), life: rnd(.3, .6) }); } } return undefined;
    });
  },

  'monk2-snake'(c) {
    const { S } = c, k = big(S), B = 300, OUT = 420; let hit = false, m = 0, s0 = -1; carry(c, { trail: .8, hit: .45 });
    rig(c, 740, ({ t, dt, s: now, z, fx, fy, r }) => {
      if (now < 0) return undefined; if (s0 < 0 && z >= -230) s0 = now; if (s0 < 0) return undefined; const s = now - s0; if (!m) m = fx > S.w / 2 ? -1 : 1; const D = r + 24 * k, rear = both(part(s, 60, B - 110)), go = inn(part(s, B - 80, B), 1.8), W = 21 * k, off = part(s, OUT, OUT + 280);
      // кольца вокруг кости, шея поднята сбоку
      const nk = /** @type {P} */ ([fx + m * (D + 34 * k * rear), fy - (20 + 62 * rear) * k]), tip = /** @type {P} */ ([mix(nk[0] - m * 20 * k * rear, fx + m * r * .5, go), mix(nk[1] - 16 * k, fy - r * .45, go)]), body = curve([...run(9, (u) => { const a = (m > 0 ? 0 : Math.PI) + m * (Math.PI * 1.55 * (1 - u) + .2); return /** @type {P} */ ([fx + Math.cos(a) * D * 1.04, fy + Math.sin(a) * D * .9]); }), [mix(fx + m * D, nk[0], .55) + m * 14 * k, mix(fy, nk[1], .5)], nk, tip], 5), q = out(part(s, 0, 210), 1.4);
      if (off < 1) snake(q > .72 && off < .5 ? S.hi : S.lo, bite(body, Math.max(off, 0), q), W * (1 - off * .4), t, s < B - 120 ? 0 : s < OUT ? part(s, B - 120, B - 30) * (s < B ? 1 : .45) : 0);
      if (!hit && s >= B) { hit = true; S.hop(fx, fy, 1.4); S.tray?.thud?.(.7); kick(S, c.dice, { h: 12, dx: -m * 7, turn: -m * .22 }); spray(S, fx, fy - r * .4, -Math.PI / 2, 1.5, 44, 420, 'fire'); }
      if (hit) for (const u of [-1, 1]) { const z = part(s, B, B + 520); if (z < 1) S.light(S.lo, fx + m * r * .5 + u * 7, fy - r * .5, 26 * k * (1 - z * .5), .7 * (1 - z), '255, 130, 50'); }
      if (off > 0 && off < 1 && Math.random() < 110 * dt) { const p = body[Math.floor(clamp(off) * (body.length - 1))]; S.spark(p[0], p[1], rnd(-70, 70), rnd(-200, -40), 'fire', { fall: -60 }); } return undefined;
    });
  },
};

/** Светящаяся кисть: край, тело с перепадом к глубине. @param {CanvasRenderingContext2D} g @param {import('./monk2-draw.js').Bit[]} l @param {number} e @param {string[]} c */
function glow(g, l, e, [edge, body, mid]) {
  g.lineCap = g.lineJoin = 'round'; for (const [col, d] of /** @type {[string, number][]} */ ([[edge, e * 2], [body, 0], [mid, -e * 3.4]])) for (const b of l) for (let i = 1; i < b.p.length; i++) line(g, [b.p[i - 1], b.p[i]], [[Math.max(1, (b.w[i] + b.w[i - 1]) / 2 + d), col]]);
}
/** Кромка солнца: мягкий обод и языки короны разной длины, внутри пусто. @param {CanvasRenderingContext2D} g @param {number} x @param {number} y @param {number} R @param {number} t @param {number} a @param {number} seed */
function corona(g, x, y, R, t, a, seed) {
  if (a <= .01 || R < 2) return; g.save(); g.globalAlpha *= a; const l = g.createRadialGradient(x, y, R * .62, x, y, R * 1.22); l.addColorStop(0, 'rgba(255, 190, 70, 0)'); l.addColorStop(.52, 'rgba(255, 214, 120, .38)'); l.addColorStop(.62, 'rgba(255, 246, 206, .95)'); l.addColorStop(.7, 'rgba(255, 164, 50, .6)'); l.addColorStop(1, 'rgba(255, 110, 24, 0)'); g.fillStyle = l; g.beginPath(); g.arc(x, y, R * 1.22, 0, TAU); g.fill();
  const n = Math.round(clamp(R * .55, 16, 54)); for (let i = 0; i < n; i++) { const h = hash(i + seed), b = (i + h * .8) / n * TAU, f = clamp(R * .42, 5, 44) * (.25 + .75 * Math.abs(Math.sin(t / 210 + i * 2.1 + seed))) * (h < .3 ? 1.35 : .7), w = mix(.03, .075, hash(i * 3 + seed)) * clamp(46 / R + .6, .8, 2.4), e = b + (hash(i * 7) - .5) * .5, p = (/** @type {number} */ v, /** @type {number} */ z) => /** @type {P} */ ([x + Math.cos(v) * z, y + Math.sin(v) * z]); g.beginPath(); g.moveTo(...p(b - w, R * .98)); g.quadraticCurveTo(...p(b - w * .3, R + f * .6), ...p(e, R + f)); g.quadraticCurveTo(...p(b + w * .8, R + f * .45), ...p(b + w, R * .98)); g.closePath(); g.fillStyle = i % 3 ? 'rgba(255, 150, 44, .62)' : 'rgba(255, 224, 140, .75)'; g.fill(); }
  g.restore();
}

/** @type {Record<string, (S: Fx, o: {e: any, dice: Seen[], hurt?: string}) => (() => void) | void>} */
const DEEDS = {
  'deflect-energy'(S, { dice, hurt }) {
    const k = big(S), T = 260, HOLD = 600, dt0 = ['acid', 'cold', 'fire', 'force', 'elec', 'snd'].find((x) => x === hurt) || 'force'; let on = 0, hit = false, done = false, m = { X: 0, Y: 0, R: 0, r: 0 }; const RGB = { acid: '190, 230, 80', cold: '170, 225, 255', fire: '255, 160, 60', force: '190, 170, 255', elec: '170, 200, 255', snd: '220, 214, 240' }[/** @type {'fire'} */ (dt0)];
    S.run((t, dt) => {
      if (!on) { if (dice.every(lies)) { on = t || 1; m = heap(dice); } else return t > 4000 ? false : undefined; } const s = t - on; if (s > 1050) return false;
      const sz = 46 * k, cx = m.X, cy = Math.max(sz * 1.1, m.Y - m.R - sz * .62), sq = both(part(s, T, HOLD)), rad = mix(26, 5, sq) * k * (1 + .13 * Math.sin(s / 17) * (1 - sq)), up = inn(part(s, HOLD + 40, 1010), 1.5), come = out(part(s, 0, T - 40), 1.5), sh = jolt(s, T, 90, 18) * 5, a = 1.02, C = Math.cos(a), N = Math.sin(a), g = S.hi;
      // заряд
      const f = s < T ? inn(1 - part(s, 60, T), .8) * (Math.hypot(cx, cy) + 160) : 0, x = cx - C * f, y = cy - N * f + sh; if (s > 60 && s < HOLD + 40) { if (s < T + 60) { const L = mix(210, 40, part(s, T, T + 60)) * k; at(S.lo, x, y, a, 1, 1, () => { const l = S.lo.createLinearGradient(0, 0, -L, 0); l.addColorStop(0, `rgba(${RGB}, .8)`); l.addColorStop(1, `rgba(${RGB}, 0)`); S.lo.fillStyle = l; S.lo.beginPath(); S.lo.moveTo(0, -rad); S.lo.quadraticCurveTo(-L * .4, -rad * .5, -L, 0); S.lo.quadraticCurveTo(-L * .4, rad * .5, 0, rad); S.lo.closePath(); S.lo.fill(); }); }
        S.light(S.lo, x, y, rad * 3.4, .6, RGB); poly(g, run(26, (u) => { const b = u * TAU, z = rad * (1 + .16 * Math.sin(b * 5 + s / 30) + .1 * Math.sin(b * 8 - s / 22)); return /** @type {P} */ ([x + Math.cos(b) * z, y + Math.sin(b) * z]); }), true); const l = g.createRadialGradient(x, y, 1, x, y, rad * 1.2); l.addColorStop(0, '#fffdf4'); l.addColorStop(.5, `rgb(${RGB})`); l.addColorStop(1, `rgba(${RGB}, .55)`); g.fillStyle = l; g.fill(); if (s > T && Math.random() < 120 * dt) { const b = -Math.PI / 2 + rnd(-.5, .5) + (Math.random() < .5 ? 0 : Math.PI), v = rnd(120, 420) * (1 - sq * .6); S.spark(x, y, Math.cos(b) * v, Math.sin(b) * v, dt0, {}); } }
      // ладони: сошлись чашей и сжимают
      for (const u of [-1, 1]) { const D = mix(sz * 1.5 * (1 - come) + sz * .3, 0, sq) + rad * .8 + sz * .24, wx = cx + u * (D + sz * .5 + (1 - come) * 210 * k + up * 230 * k), wy = cy + sz * .62 + sh - up * 90 * k, l = armTo([u < 0 ? -sz * 2 : S.w + sz * 2, cy - 40 * k], [wx, wy], sz, u, -Math.PI / 2 - u * mix(.3, .02, sq), { curl: mix(.34, .12, sq), wide: .22, thumb: .5 }); veil(g, u < 0 ? -8 : cx - 24, Math.max(-10, cy - 160 * k), (u < 0 ? cx : S.w - cx) + 32, 330 * k, .84, (p) => jade(p, l, t, .5 + .5 * sq)); }
      if (!hit && s >= T) { hit = true; S.hop(cx, cy, 1.5); S.tray?.thud?.(.8); spray(S, cx, cy, -Math.PI / 2, 1.4, 34, 460, dt0); for (const d of dice) S.tray?.bump?.(d.die, { h: 6, dy: 3, turn: .06 }); } if (!done && s >= HOLD) { done = true; S.tray?.thud?.(.4); spray(S, cx, cy, Math.PI / 2, .9, 9, 130, dt0, { life: .6 }); }
      return undefined;
    });
  },
};
/** @param {Fx} S @param {{e: any, dice: Seen[], hurt?: string}} o */
export const deed = (S, o) => (o.dice.length ? DEEDS[o.e.of]?.(S, o) : undefined);
/** Чьи кубики гасят урон со своим рисунком. */
export const LESS = Object.keys(DEEDS);

/** @type {Record<string, import('../../roll-fx/book.js').Line>} */
export const BOOK = {
  'radiant-sun-bolt': ['monk2-bolt'], 'radiant-sun-bolt-bonus': ['monk2-bolt', { two: 1 }], 'searing-sunburst': ['monk2-sunburst'],
  'hand-of-harm': ['monk2-harm'], 'hand-of-healing': ['monk2-needles'], 'hand-of-ultimate-mercy': ['monk2-shroud'],
  'arms-of-the-astral-self': ['monk2-arms'], 'empowered-arms': ['monk2-fists'], 'breath-of-the-dragon': ['monk2-breath'], 'augment-breath': ['monk2-great'],
  'fist-of-unbroken-air': ['monk2-gust'], 'water-whip': ['monk2-whip', { m: 'water' }], 'fangs-of-the-fire-snake-burn': ['monk2-snake'],
};
