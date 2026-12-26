// БРОСКИ КОЛДУНА (заход 1, порция 3.6). Общее устройство: ../../roll-fx/forms.js.
//
// СЦЕНАРИИ
//  бросок сквозь ад — под кубиками рвётся лист, в разломе снизу вверх несётся пекло; кубики держатся на краю, края сходятся с ударом.
//  вызов смерти — из-за края сверху слева замахивается коса, бьёт в кубик и ломается о него: смерть отступила. Искры тёплые.
//  неразрушимая жизнь — осколки слетаются со всех сторон, встают вокруг кубика на свои места, швы заливает золотом, целое уходит в него.
//  исцеляющий свет — каждый кубик несёт за собой ленту света и, упав, распускается солнцем: лучи-лепестки раскрылись и вошли в него.
//  палящее возмездие — от удара из листа встают два крыла золотого огня, раскрываются и один раз бьют вниз; лист отбрасывает.
//  щупальце глубин — в листе открывается вода, из неё встаёт щупальце и бьёт сверху вместе с кубиками; брызги прихватывает льдом.
//  щупальце: сдвинуть и ударить — щупальце уже здесь: режет лист, как воду, с двумя волнами по бокам, и хлещет поперёк.
//  некротическая оболочка — кубики внутри сухой скорлупы; она трещит, лопается, и наружу идёт волна тлена.
//  доспех проклятий (к6) — рунные пластины кружат у кубика; прилетает чужой клинок. Выпало 4 и больше: пластины сомкнулись, клинок
//    отскочил. Меньше: пластины разлетелись, клинок прошёл насквозь.
//  защитное кольцо (к8) — щупальце обвивает кубик витками; удар приходится в кольцо, оно проседает и гасит его.

import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { jag, limb } from '../../roll-fx/draw.js';
import { carry, eta, mid } from '../../roll-fx/forms.js';
import { cut, ICE } from '../../roll-fx/matter.js';
import { sword, tongue } from './cantrips-draw.js';
import { line, tentacle } from './warlock-draw.js';

/** @typedef {import('../../roll-fx/forms.js').Cast} Cast */
/** @typedef {import('../../roll-fx/stage.js').Fx} Fx */
/** @typedef {import('../../roll-fx/stage.js').Seen} Seen */
/** @typedef {[number, number]} P */
const TAU = Math.PI * 2, DARK = '#17141f';
/** Лежит ли кубик. @param {Seen} d */
const lies = (d) => d.die.state === 'rest' || d.die.state === 'done';
/**
 * Кадр сцены вокруг горсти: s — мс от первого удара (до него −1), X, Y — где горсть, R — её размах.
 * @param {Cast} c @param {number} END @param {(o: {t: number, dt: number, s: number, X: number, Y: number, R: number, r: number}) => void} draw
 */
function rig(c, END, draw) {
  let end = -1; c.on.push(() => { end = c.S.now; });
  c.S.run((t, dt) => {
    if (end < 0 && t > 3000) return false;
    const s = end < 0 ? -1 : c.S.now - end; if (s > END) return false;
    const p = mid(c.dice); let R = 0; for (const d of c.dice) R = Math.max(R, Math.hypot(d.x - p.x, d.y - p.y) + d.r);
    draw({ t, dt, s, X: p.x, Y: p.y, R, r: p.r }); return undefined;
  });
}
/** Брызги воды с льдинками. @param {Fx} S @param {number} x @param {number} y @param {number} n @param {number} k */
const splash = (S, x, y, n, k) => { for (let i = n; i--;) { const a = rnd(0, TAU), v = rnd(70, 330) * k; S.shard(x + Math.cos(a) * 14, y + Math.sin(a) * 10, Math.cos(a) * v, Math.sin(a) * v * .8, rnd(1.6, 5) * k, i % 3 ? ['#c9fff0', '#2b9aa0', '#ffffff'] : ICE, { vz: rnd(160, 460), life: rnd(.35, .75) }); } for (let i = 6; i--;) { const a = rnd(0, TAU); S.puff('water', x, y, Math.cos(a) * 130, Math.sin(a) * 100, 9, rnd(24, 38), rnd(.3, .5), { a: .8 }); } };
/** Открытая вода в листе. @param {CanvasRenderingContext2D} g @param {number} x @param {number} y @param {number} r @param {number} t */
function pool(g, x, y, r, t) {
  if (r < 2) return; g.save(); g.translate(x, y); g.scale(1, .5);
  g.beginPath(); for (let i = 0; i <= 32; i++) { const a = i / 32 * TAU, z = r * (1 + .06 * Math.sin(a * 4 + t / 90)); g.lineTo(Math.cos(a) * z, Math.sin(a) * z); } g.closePath();
  const l = g.createRadialGradient(0, 0, 0, 0, 0, r); l.addColorStop(0, '#176873'); l.addColorStop(.7, '#2b9aa0'); l.addColorStop(1, '#8fe8da'); g.fillStyle = l; g.fill(); g.strokeStyle = '#e2fff8'; g.lineWidth = 2.6; g.stroke();
  for (let j = 0; j < 2; j++) { const q = (t / 620 + j / 2) % 1; g.globalAlpha = 1 - q; g.beginPath(); g.arc(0, 0, r * mix(.25, .95, q), 0, TAU); g.lineWidth = 1.8; g.stroke(); } g.restore();
}

/** @type {Record<string, (c: Cast) => void>} */
export const FORMS = {
  'warlock-hell'(c) {
    const { S } = c, up = jag(-1, 0, 1, 0, .5, 4), dn = jag(-1, 0, 1, 0, .5, 4), fire = Array.from({ length: 46 }, () => ({ u: rnd(-.92, .92), v: rnd(.7, 1.6), p: rnd(0, 1), b: rnd(4, 9) })); let shut = false;
    c.m = 'fire'; carry(c, { trail: .7, hit: .35 }); c.on.push((f) => S.hop(f.x, f.y, 1.3));
    rig(c, 1250, ({ t, dt, s, X, Y, R }) => {
      if (s < 0) return; const z = out(part(s, 0, 230), 1.8) * (1 - inn(part(s, 800, 1000), 2)), W = clamp(R * 1.1, 110, Math.min(S.w * .47, 260)), H = clamp(R * .5, 40, 82) * z, g = S.lo; if (z > .01) {
        const L = W * mix(.6, 1, z); S.light(g, X, Y, W * 1.7, .5 * z, '255, 120, 40');
        const path = (/** @type {number} */ k) => { g.beginPath(); up.forEach(([x, y]) => g.lineTo(X + x * L * k, Y - H * k * (1 - Math.abs(x) ** 2.4) * (1 + y * .7))); dn.slice().reverse().forEach(([x, y]) => g.lineTo(X + x * L * k, Y + H * k * (1 - Math.abs(x) ** 2.4) * (1 + y * .7))); g.closePath(); };
        path(1.07); g.fillStyle = '#4a1a10'; g.fill(); g.save(); path(1); g.clip();
        const l = g.createLinearGradient(0, Y - H, 0, Y + H); l.addColorStop(0, '#5a1208'); l.addColorStop(.5, '#b8330e'); l.addColorStop(.85, '#f07a1e'); l.addColorStop(1, '#ffc95c'); g.fillStyle = l; g.fillRect(X - L, Y - H * 1.4, L * 2, H * 2.8);
        for (const f of fire) { const q = (t / 520 * f.v + f.p) % 1, y = Y + H * mix(1.5, -1.5, q), x = X + f.u * L; for (const [w, col] of /** @type {[number, string][]} */ ([[f.b * 1.9, 'rgba(90, 14, 6, .5)'], [f.b, '#f58a2a'], [f.b * .4, '#ffe08a']])) { const k = 14 + w * 2.6, b = Math.sin(t / 60 + f.p * 9) * 6; g.beginPath(); g.moveTo(x + b, y - k * 1.5); g.quadraticCurveTo(x + w, y, x, y + k * .5); g.quadraticCurveTo(x - w, y, x + b, y - k * 1.5); g.fillStyle = col; g.fill(); } }
        g.restore(); path(1); g.strokeStyle = '#ffe9a8'; g.lineWidth = 2.4; g.lineJoin = 'round'; g.stroke();
        if (Math.random() < 60 * dt * z) S.puff('fire', X + rnd(-.8, .8) * L, Y - H * .4, rnd(-30, 30), rnd(-240, -90), 6, rnd(14, 24), rnd(.25, .5), { add: true });
      }
      if (!shut && s >= 985) { shut = true; S.hop(X, Y, 1.5); S.tray?.thud?.(.9); for (let i = 40; i--;) { const x = X + rnd(-1, 1) * W; S.spark(x, Y, rnd(-90, 90), rnd(-420, 160), 'fire', { life: rnd(.25, .6), r: rnd(.7, 2) }); } }
    });
  },

  'warlock-scythe'(c) {
    const { S } = c; let hit = false; carry(c, { trail: .4, hit: .5 });
    const HIT = 230, bits = 14;
    rig(c, 1050, ({ t, s, X, Y, r }) => {
      if (s < 0) return; const g = S.hi, L = Math.min(230, Y + 60), px = X - 30, py = Y - L, q = inn(part(s, 0, HIT), 2.1), back = out(part(s, HIT, HIT + 420), 1.6), a = mix(1.75, 0, q) + back * .62, fade = 1 - part(s, HIT + 240, HIT + 430), jar = s > HIT ? Math.sin(s / 9) * 2 * (1 - back) : 0;
      if (fade > 0) { g.save(); g.globalAlpha = fade; g.translate(px + jar, py); g.rotate(a);
        g.lineCap = 'round'; for (const [w, col] of /** @type {[number, string][]} */ ([[9, DARK], [5.4, '#7a6a5c'], [1.6, '#c9b9a4']])) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(-6, -L * .4); g.quadraticCurveTo(8, L * .4, 0, L * .93); g.stroke(); }
        // лезвие: целое до удара, потом у косы остался обломок
        const cutAt = hit ? .34 : 1; g.beginPath(); g.moveTo(-4, L * .88); g.quadraticCurveTo(58 * cutAt, L * .86, 104 * cutAt, L * (hit ? .9 : 1.13)); g.quadraticCurveTo(50 * cutAt, L * 1.02, -4, L * 1.0); g.closePath();
        const l = g.createLinearGradient(0, L * .86, 0, L * 1.1); l.addColorStop(0, '#6f7d92'); l.addColorStop(.6, '#dfe8f4'); l.addColorStop(1, '#ffffff'); g.fillStyle = l; g.fill(); g.strokeStyle = DARK; g.lineWidth = 2; g.lineJoin = 'round'; g.stroke(); g.restore(); }
      if (!hit && s >= HIT) { hit = true; S.hop(X, Y, 1.2); S.tray?.thud?.(1); for (let i = bits; i--;) { const b = rnd(-1, 1) * 1.3 - Math.PI / 2, v = rnd(160, 470); S.shard(X + rnd(-10, 60), Y - r * .6, Math.cos(b) * v, Math.sin(b) * v, rnd(4, 11), ['#eef4fb', '#8290a6', '#ffffff'], { vz: rnd(120, 420), life: rnd(.5, .95) }); } for (let i = 30; i--;) { const b = rnd(0, TAU), v = rnd(60, 330); S.spark(X, Y - r * .5, Math.cos(b) * v, Math.sin(b) * v, 'heal', { life: rnd(.3, .7), r: rnd(.7, 1.9) }); } }
      // кубик устоял: в нём бьётся тепло, два удара
      if (hit) { const h = s - HIT, z = (Math.exp(-(((h - 60) / 90) ** 2)) + .8 * Math.exp(-(((h - 330) / 100) ** 2))); S.light(S.lo, X, Y, r * (2.4 + z), .75 * z, '255, 196, 110'); }
      void t;
    });
  },

  'warlock-mend'(c) {
    const { S } = c, N = 8, HOME = 420, SEAM = 640, IN = 860, END = 1130; carry(c, { trail: .5, hit: .4 });
    const cutR = Array.from({ length: N }, () => rnd(.92, 1.2)), away = Array.from({ length: N }, (_, i) => ({ d: rnd(120, 230), r: rnd(-3, 3), at: (i * 5 % N) * 26 })), clack = new Set();
    rig(c, END, ({ s, X, Y, r }) => {
      if (s < 0) return; const g = S.lo, R0 = r * 1.12, R1 = r * 1.95, sink = inn(part(s, IN, END), 1.7), z = 1 - sink * .62, al = 1 - part(s, IN + 90, END), gold = part(s, HOME, SEAM); S.light(g, X, Y, R1 * 2, .6 * gold * al, '255, 206, 110');
      for (let i = 0; i < N; i++) {
        const a0 = i / N * TAU, a1 = (i + 1) / N * TAU, w = away[i], q = both(part(s, w.at, w.at + 240)), am = (a0 + a1) / 2; if (s < w.at * .4) continue;
        if (q >= 1 && !clack.has(i)) { clack.add(i); for (let j = 3; j--;) S.spark(X + Math.cos(am) * R1, Y + Math.sin(am) * R1, rnd(-90, 90), rnd(-90, 90), 'heal', { life: rnd(.2, .4) }); }
        g.save(); g.globalAlpha = al * Math.min(1, q * 3 + .15); g.translate(X + Math.cos(am) * w.d * (1 - q), Y + Math.sin(am) * w.d * (1 - q)); g.scale(z, z); const cx = Math.cos(am) * (R0 + R1) / 2, cy = Math.sin(am) * (R0 + R1) / 2; g.translate(cx, cy); g.rotate(w.r * (1 - q)); g.translate(-cx, -cy);
        g.beginPath(); g.moveTo(Math.cos(a0) * R0, Math.sin(a0) * R0); g.lineTo(Math.cos(a0) * R1 * cutR[i], Math.sin(a0) * R1 * cutR[i]); g.lineTo(Math.cos(am) * R1 * 1.06, Math.sin(am) * R1 * 1.06); g.lineTo(Math.cos(a1) * R1 * cutR[(i + 1) % N], Math.sin(a1) * R1 * cutR[(i + 1) % N]); g.lineTo(Math.cos(a1) * R0, Math.sin(a1) * R0); g.closePath();
        g.fillStyle = ['#b98f77', '#c9a186', '#a87f6a'][i % 3]; g.fill(); g.strokeStyle = '#4a2f2a'; g.lineWidth = 1.6; g.lineJoin = 'round'; g.stroke(); g.restore();
      }
      if (gold > 0) { g.save(); g.globalAlpha = al; g.translate(X, Y); g.scale(z, z); g.lineCap = 'round'; for (let i = 0; i < N; i++) { const a = i / N * TAU, q = clamp(gold * 1.7 - i * .08); if (q <= 0) continue; for (const [w, col] of /** @type {[number, string][]} */ ([[6.5, 'rgba(214, 140, 30, .7)'], [3.2, '#ffd76a'], [1.2, '#fffbe6']])) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(Math.cos(a) * R0, Math.sin(a) * R0); g.lineTo(Math.cos(a + .06) * mix(R0, R1 * cutR[i], q * .5), Math.sin(a + .06) * mix(R0, R1 * cutR[i], q * .5)); g.lineTo(Math.cos(a) * mix(R0, R1 * cutR[i], q), Math.sin(a) * mix(R0, R1 * cutR[i], q)); g.stroke(); } } g.restore(); }
    });
  },

  'warlock-sun'(c) {
    const { S, from } = c; carry(c, { trail: 0, hit: .3 }); let id = 0;
    /** @type {Map<Seen, P[]>} */ const way = new Map(c.dice.map((d) => [d, []]));
    S.run((t) => { // лента света за каждым кубиком
      let any = false; const g = S.lo; for (const [d, p] of way) { if (!d.hits && t < 3000) { p.push([d.x, d.y]); if (p.length > 22) p.shift(); any = true; } else if (p.length) { p.shift(); p.shift(); any = any || p.length > 0; } if (p.length < 3) continue;
        const wav = p.map(([x, y], i) => /** @type {P} */ ([x + Math.sin(i * .7 - t / 60) * 5, y + Math.cos(i * .7 - t / 60) * 4])).reverse(); limb(g, wav, 15, ['#f0b440', '#fff6cf', '#c2781e']); } return any || t < 60; });
    c.each.push((_x, _y, _k, _dir, d, first) => {
      if (!first) return; const n = id++, N = 12, END = 980, spin = rnd(0, 1);
      S.run((t, dt) => {
        if (t > END) return false; const { x, y, r } = d, op = out(part(t, 0, 260), 2), close = inn(part(t, 560, END), 1.7), L = r * 1.15 * op * (1 - close), g = S.lo; S.light(g, x, y, r * 3.1, .8 * op * (1 - close), '255, 214, 120');
        for (let j = 0; j < 2; j++) for (let i = 0; i < N; i++) { const a = (i + j * .5) / N * TAU + spin + t / 1700 * (j ? -1 : 1), R = r * (.92 - close * .5), l = L * (j ? .62 : 1) * (1 + .1 * Math.sin(t / 80 + i * 2)), b = r * .17; g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(R - 4, -b); g.quadraticCurveTo(R + l * .5, -b * 1.5, R + l, 0); g.quadraticCurveTo(R + l * .5, b * 1.5, R - 4, b); g.closePath(); g.fillStyle = j ? '#fff3bf' : '#ffc648'; g.fill(); g.strokeStyle = 'rgba(150, 84, 18, .8)'; g.lineWidth = 1.2; g.stroke(); g.restore(); }
        if (close > 0 && Math.random() < 40 * dt) { const a = rnd(0, TAU); S.spark(x + Math.cos(a) * r * 1.8, y + Math.sin(a) * r * 1.8, -Math.cos(a) * 110, -Math.sin(a) * 110, 'heal', { life: .3, fall: 0 }); }
        return undefined;
      }); void n; void from;
    });
  },

  'warlock-wings'(c) {
    const { S } = c, F0 = ['#c2500f', '#ffb02e', '#fff6c8']; carry(c, { trail: 1, hit: .7 }); c.on.push((f) => S.hop(f.x, f.y, 1)); let beat = false;
    const UP = 330, HOLD = 470, DOWN = 640, END = 1050;
    rig(c, END, ({ t, dt, s, X, Y, r }) => {
      if (s < 0) return; const g = S.hi, open = out(part(s, 0, UP), 1.7), flap = inn(part(s, HOLD, DOWN), 1.8) - .35 * part(s, DOWN, END), a = 1 - inn(part(s, DOWN + 60, END), 1.3), B = Math.min(152, S.w * .36); if (a <= 0) return; S.light(S.lo, X, Y - 20, 170 * open, .6 * a, '255, 180, 70');
      g.save(); g.globalAlpha = a; for (const side of [-1, 1]) for (let i = 0; i < 9; i++) { // маховые перья длиннее, у плеча короче
        const u = i / 8, base = mix(.22, 1.62, u) + flap * mix(.35, 1.05, u), L = B * (.5 + .5 * Math.sin((.16 + u * .72) * Math.PI)) * open * (1 + .05 * Math.sin(t / 45 + i * 1.9)), arm = B * .42 * open * u, ax = X + side * (r * .5 + Math.sin(mix(.5, 1.3, flap)) * arm), ay = Y - r * .2 - Math.cos(mix(.5, 1.3, flap)) * arm * .8;
        g.save(); g.translate(ax, ay); g.rotate(side * base); tongue(g, 0, 4, mix(7, 12, Math.sin(u * Math.PI)), L, -side * L * .16, F0); g.restore(); } g.restore();
      if (Math.random() < 90 * dt * a) S.puff('rad', X + rnd(-1, 1) * B * .8 * open, Y - rnd(0, B * .6), rnd(-20, 20), rnd(-120, -30), 5, rnd(11, 19), rnd(.25, .5), { add: true });
      if (!beat && s >= DOWN - 40) { beat = true; S.tray?.thud?.(1); S.hop(X, Y, 1.5); for (let i = 46; i--;) { const b = i / 46 * TAU, v = rnd(190, 470); S.puff(i % 3 ? 'fire' : 'rad', X + Math.cos(b) * 26, Y + Math.sin(b) * 18, Math.cos(b) * v, Math.sin(b) * v * .7, 8, rnd(18, 32), rnd(.25, .5), { add: true, lo: true }); } }
    });
  },

  'warlock-tentacle'(c) {
    const { S } = c; carry(c, { trail: .6, hit: .7 }); let X = 0, Y = 0, slam = false, side = 1, born = -1;
    c.on.push((f) => { X = f.x; Y = f.y; slam = true; S.hop(X, Y, 1.6); S.tray?.thud?.(1.1); cut(S, X, Y, .9, side > 0 ? Math.PI : 0, { len: 150, hot: '170, 240, 255', ramp: 'cold', w: 12 }); splash(S, X, Y, 34, 1); });
    let end = -1;
    S.run((t, dt) => {
      if (!slam) { const e = eta(c), p = e || mid(c.dice); if (born < 0) side = p.x > S.w * .5 ? -1 : 1; X = p.x; Y = p.y; if (t > 3000) return false; born = e ? e.ms : 999; } else if (end < 0) end = t;
      const s = end < 0 ? 0 : t - end, open = out(part(t, 0, 260), 1.7) * (1 - inn(part(s, 620, 900), 1.6)), bx = clamp(X + side * 104, 34, S.w - 34), by = Y + 46; if (s > 900) return false;
      pool(S.lo, bx, by, 52 * open, t); if (open < .05) return undefined;
      const rise = out(part(t, 60, 330), 1.5) * (1 - inn(part(s, 380, 780), 1.5)), hit = slam ? 1 : inn(part(born, 130, 0), 1.6), coil = slam ? 0 : 1;
      // замах: встало дугой, кончик закручен назад; удар: легло поперёк кубиков
      const up = (/** @type {number} */ q) => /** @type {P} */ ([bx + side * Math.sin(q * 3.4) * 34 * q - side * q * 10 + Math.sin(t / 110 + q * 5) * 5 * q, by - Math.sin(q * 2.1) * 148]), dn = (/** @type {number} */ q) => /** @type {P} */ ([mix(bx, X - side * 52, q ** .85), mix(by, Y, Math.min(1, q * 1.5)) - Math.sin(q * Math.PI) * 48 * (1 - part(s, 0, 60) * .55) + Math.sin(q * 9 - s / 50) * 4 * q]);
      tentacle(S.hi, line(20, (q) => { const a = up(q), b = dn(q); return [mix(a[0], b[0], hit), mix(a[1], b[1], hit)]; }, rise), 25, side); void coil;
      if (Math.random() < 50 * dt) S.shard(bx + rnd(-24, 24), by - rnd(0, 60) * rise, rnd(-20, 20), 0, rnd(1.4, 3), ['#c9fff0', '#2b9aa0', ''], { vz: rnd(0, 60), life: rnd(.3, .5) });
      return undefined;
    });
  },

  'warlock-lash'(c) {
    const { S, from } = c; carry(c, { trail: .4, hit: .7 }); let X = 0, Y = 0, end = -1; const side = from.x > S.w * .5 ? 1 : -1;
    /** @type {P[]} */ const wake = [];
    c.on.push((f) => { X = f.x; Y = f.y; S.hop(X, Y, 1.4); S.tray?.thud?.(.9, -side * .5, 0); cut(S, X, Y, 1, side > 0 ? Math.PI : 0, { len: 190, bend: .5, hot: '170, 240, 255', ramp: 'cold', w: 14 }); splash(S, X, Y, 26, .9); });
    S.run((t) => {
      if (c.first && end < 0) end = t; if (end < 0) { const p = eta(c) || mid(c.dice); X = p.x; Y = p.y; if (t > 3000) return false; }
      const s = end < 0 ? 0 : t - end; if (s > 860) return false;
      const e = end < 0 ? eta(c) : null, q = end < 0 ? both(clamp(t / Math.max(1, t + (e?.ms ?? 300)))) : 1, gone = inn(part(s, 420, 840), 1.6);
      // корень режет лист, как плавник воду
      const bx = mix(S.w * .5 + side * (S.w * .5 + 50), X + side * 84, q) + side * gone * S.w * .6, by = mix(Y + 130, Y + 34, q) + gone * 60, last = wake[wake.length - 1]; if (!last || Math.hypot(last[0] - bx, last[1] - by) > 5) wake.push([bx, by]); if (wake.length > 26) wake.shift();
      const g = S.lo; g.lineCap = 'round'; for (const z of [-1, 1]) for (const [w, col] of /** @type {[number, string][]} */ ([[7, 'rgba(43, 154, 160, .6)'], [2.4, '#dffff6']])) { g.beginPath(); wake.forEach(([x, y], i) => { const far = (wake.length - 1 - i) * 1.9; g.lineTo(x + side * 0, y + z * far + Math.sin(i * .9 + t / 60) * 1.5); }); g.strokeStyle = col; g.lineWidth = w; g.globalAlpha = .9 * (1 - gone * .6); g.stroke(); } g.globalAlpha = 1;
      pool(g, bx, by, 30, t);
      const lash = end < 0 ? mix(-1.15, 0, inn(part(e?.ms ?? 300, 170, 0), 1.8)) : mix(0, .85, out(part(s, 0, 200), 1.8)), L = 156, a0 = Math.PI / 2 + side * (Math.PI / 2) + 0;
      tentacle(S.hi, line(18, (u) => { const a = a0 - side * lash * (1 + .5 * u) - side * .3 * Math.sin(u * 4 - t / 90) * (1 - Math.abs(lash)), r = L * u; return [bx + Math.cos(a) * r, by - 26 * Math.sin(Math.min(1, u * 2) * Math.PI / 2) + Math.sin(a) * r * .9]; }), 21, side);
      return undefined;
    });
  },

  'warlock-husk'(c) {
    const { S } = c; c.m = 'necro'; carry(c, { trail: .7, hit: .4 }); const N = 9, POP = 380, ins = Array.from({ length: N }, () => rnd(.88, 1.12)), veins = Array.from({ length: 6 }, (_, i) => jag(0, 0, Math.cos(i / 6 * TAU + .3), Math.sin(i / 6 * TAU + .3), .3, 3)); let pop = false;
    rig(c, 1100, ({ dt, s, X, Y, R }) => {
      const g = S.hi, A = R * 1.12 + 14, B = Math.min(A, R * .95 + 14);
      if (s >= 0 && s < POP) { const q = out(part(s, 0, 130), 1.8), sh = part(s, 150, POP), j = Math.sin(s / 7) * 2.4 * sh, z = (1.35 - .35 * q) * (1 + .1 * sh); g.save(); g.globalAlpha = q; g.translate(X + j, Y); g.scale(A * z, B * z);
        for (let i = 0; i < N; i++) { const a = i / N * TAU, b = (i + 1) / N * TAU; g.beginPath(); g.moveTo(Math.cos((a + b) / 2) * .52, Math.sin((a + b) / 2) * .52); g.lineTo(Math.cos(a) * ins[i] * .82, Math.sin(a) * ins[i] * .82); g.lineTo(Math.cos(a) * ins[i], Math.sin(a) * ins[i]); g.lineTo(Math.cos(b) * ins[(i + 1) % N], Math.sin(b) * ins[(i + 1) % N]); g.lineTo(Math.cos(b) * ins[(i + 1) % N] * .82, Math.sin(b) * ins[(i + 1) % N] * .82); g.closePath(); g.fillStyle = ['#8d7f68', '#a8987c', '#756852'][i % 3]; g.fill(); g.strokeStyle = '#2b241c'; g.lineWidth = 2 / A; g.lineJoin = 'round'; g.stroke(); }
        g.globalAlpha = sh; g.lineCap = 'round'; for (const v of veins) for (const [w, col] of /** @type {[number, string][]} */ ([[5, 'rgba(110, 70, 170, .8)'], [1.8, '#eafff0']])) { g.beginPath(); v.forEach(([x, y]) => g.lineTo(x, y)); g.strokeStyle = col; g.lineWidth = w / A * (.4 + sh); g.stroke(); } g.restore(); }
      if (!pop && s >= POP) { pop = true; S.hop(X, Y, 1.6); S.tray?.thud?.(1.1); for (let i = 34; i--;) { const a = i / 34 * TAU, v = rnd(180, 460); S.shard(X + Math.cos(a) * A * .8, Y + Math.sin(a) * B * .8, Math.cos(a) * v, Math.sin(a) * v * .85, rnd(5, 13), ['#b7a789', '#5d503e', ''], { vz: rnd(120, 420), life: rnd(.45, .9) }); } for (let i = 40; i--;) { const a = i / 40 * TAU, v = rnd(230, 420); S.puff('necro', X + Math.cos(a) * A * .6, Y + Math.sin(a) * B * .6, Math.cos(a) * v, Math.sin(a) * v * .8, 10, rnd(26, 42), rnd(.4, .7), { lo: i % 2 === 0, a: .85 }); } }
      if (s > POP && Math.random() < 26 * dt) S.puff('necro', X + rnd(-R, R), Y + rnd(-R, R) * .7, rnd(-8, 8), rnd(-50, -20), 5, 15, .5, { a: .5 });
    });
  },
};

/** Пластина с руной. @param {CanvasRenderingContext2D} g @param {number} r @param {number} i @param {number} lit */
function plate(g, r, i, lit) {
  g.beginPath(); for (let j = 0; j < 6; j++) g.lineTo(Math.cos(j / 6 * TAU) * r * .62, Math.sin(j / 6 * TAU) * r); g.closePath(); g.fillStyle = '#2b2140'; g.fill(); g.strokeStyle = '#c79bff'; g.lineWidth = 2.6; g.lineJoin = 'round'; g.stroke();
  g.strokeStyle = `rgba(240, 222, 255, ${.6 + .4 * lit})`; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -r * .52); g.lineTo(0, r * .52); g.moveTo(0, -r * .4); g.lineTo(r * .26 * (i % 2 ? 1 : -1), -r * .12); g.lineTo(0, r * .1); if (i % 3) { g.moveTo(-r * .24, r * .34); g.lineTo(r * .24, r * .34); } g.stroke();
}
/** @type {Record<string, (S: Fx, o: {e: any, dice: Seen[]}) => () => void>} */
const DEEDS = {
  'armor-of-hexes'(S, o) {
    const d = o.dice[0], N = 5, COME = 300, HIT = 520, END = 1150; let at = 0, done = false;
    S.run((t) => {
      if (!at && lies(d)) at = t; if (!at && t > 4000) return false; const s = at ? t - at : -1, ok = d.die.value >= 4; if (s > END) return false;
      const { x, y, r } = d, R = r * 1.75, ux = -.707, uy = -.707, join = both(part(s, 60, COME + 100)) * (ok ? 1 : .35), burst = !ok && s > HIT ? out(part(s, HIT, HIT + 420), 1.6) : 0, away = inn(part(s, HIT + 330, END), 1.5), g = S.hi;
      if (burst < 1) for (let i = 0; i < N; i++) { // кружат; сошлись стеной навстречу клинку или разлетелись
        const a = i / N * TAU + t / 210, wall = -Math.PI * .75 + (i - (N - 1) / 2) * .47, A = mix(Math.atan2(Math.sin(a), Math.cos(a)), wall, join), jolt = ok && s > HIT ? 9 * Math.exp(-(s - HIT) / 70) : 0, rr = R * mix(1, 1.06, join) * Math.min(1, t / 200) * (1 - away * .5) - jolt + burst * 130; g.save(); g.globalAlpha = (1 - burst) * (1 - away); g.translate(x + Math.cos(A) * rr, y + Math.sin(A) * rr * .92); g.rotate(A + burst * 5 * (i % 2 ? 1 : -1)); plate(g, r * .56, i, s > COME ? 1 : .3); g.restore(); }
      if (s > COME - 160) { // чужой клинок сверху слева, из-за края
        const L = 108, far = Math.hypot(x, y) + L + 60, stop = ok ? R + r * .42 : 0, q = inn(part(s, COME - 160, HIT), 1.7); let dist = mix(far, stop, q), al = 1, ang = Math.PI / 4;
        if (s > HIT) { const z = part(s, HIT, HIT + 420); if (ok) { dist = stop + out(z, 1.5) * 210; ang += out(z) * 4.2; al = 1 - part(z, .55, 1); } else { dist = -inn(z, .8) * far; al = 1 - part(z, .7, 1); } }
        const tx = x + ux * dist, ty = y + uy * dist; g.save(); g.globalAlpha = al; g.translate(tx, ty); g.rotate(ang); g.translate(-L, 0); sword(g, L, 6.5); g.restore();
      }
      if (!done && s >= HIT) { done = true; if (ok) { S.hop(x, y, 1); S.tray?.thud?.(.7, .4, .4); const px = x + ux * (R + r * .4), py = y + uy * (R + r * .4); for (let i = 34; i--;) { const a = Math.PI * 1.25 + rnd(-1.4, 1.4), v = rnd(90, 460); S.spark(px, py, Math.cos(a) * v, Math.sin(a) * v, i % 3 ? 'steel' : 'force', { life: rnd(.25, .55), r: rnd(.7, 2) }); } } else { S.hop(x, y, 1.3); cut(S, x, y, .9, Math.PI / 4, { len: 170 }); for (let i = 22; i--;) { const a = rnd(0, TAU), v = rnd(120, 360); S.shard(x + Math.cos(a) * R, y + Math.sin(a) * R, Math.cos(a) * v, Math.sin(a) * v, rnd(3, 8), ['#8a63c8', '#2b2140', '#e8d4ff'], { vz: rnd(80, 300), life: rnd(.4, .8) }); } } }
      return undefined;
    });
    return () => {};
  },
  'guardian-coil'(S, o) {
    const HIT = 640, OFF = 900, END = 1300, TURNS = 2; let at = 0, done = false;
    S.run((t) => {
      if (!at && o.dice.every(lies)) at = t; if (!at && t > 4000) return false; const s = at ? t - at : 0; if (s > END) return false;
      const p = mid(o.dice), R = Math.max(...o.dice.map((d) => Math.hypot(d.x - p.x, d.y - p.y) + d.r)) * 1.16 + 6, wind = both(part(s, 0, 460)) * TURNS, off = inn(part(s, OFF, END), 1.6), sq = s > HIT ? 1 - .16 * Math.exp(-(s - HIT) / 110) * Math.cos((s - HIT) / 38) : 1, W = p.r * .46, N = 26 * TURNS;
      if (!at) return undefined;
      pool(S.lo, p.x, p.y + p.r * .55, R * 1.05 * out(part(s, 0, 200)) * (1 - off), t);
      // спираль снизу вверх: ближняя половина витка поверх кубика, дальняя под ним; сходит обратно в воду
      const pt = (/** @type {number} */ u) => { const a = u * TAU + .6, h = (u / TURNS) * 2 - 1; return /** @type {P} */ ([p.x + Math.cos(a) * R * 1.02 * sq * (1 - .12 * h), p.y + p.r * .22 - h * p.r * .5 * sq + Math.sin(a) * R * .3 + off * 40]); };
      const to = wind * (1 - off); let run = /** @type {[number, number, number][]} */ ([]), front = false;
      const put = () => { if (run.length > 1) { const g = front ? S.hi : S.lo; g.lineCap = 'round'; g.lineJoin = 'round'; for (const [w, col, dy] of /** @type {[number, string, number][]} */ ([[1.16, '#0c2a30', 0], [1, '#2b8f97', 0], [.42, '#8fe8da', -W * .16]])) for (let i = 1; i < run.length; i++) { g.beginPath(); g.moveTo(run[i - 1][0], run[i - 1][1] + dy); g.lineTo(run[i][0], run[i][1] + dy); g.strokeStyle = col; g.lineWidth = W * w * run[i][2]; g.stroke(); } if (front) for (let i = 2; i < run.length - 1; i += 3) { g.beginPath(); g.ellipse(run[i][0], run[i][1] + W * .2, W * .15 * run[i][2], W * .12 * run[i][2], 0, 0, TAU); g.fillStyle = '#f3c9b8'; g.fill(); g.strokeStyle = '#0c2a30'; g.lineWidth = 1; g.stroke(); } } };
      for (let i = 0; i <= N; i++) { const u = i / N * TURNS; if (u > to) break; const f = Math.sin(u * TAU + .6) > 0; if (f !== front) { const last = run[run.length - 1]; put(); run = last ? [last] : []; front = f; } run.push([...pt(u), clamp((to - u) / .5 + .16, 0, 1)]); } // кончик сходит на нет put();
      // удар приходит сверху слева и вязнет в кольце
      const q = part(s, HIT - 170, HIT); if (q > 0 && q < 1) { const far = Math.hypot(p.x, p.y) + 90, dist = mix(far, R, inn(q, 1.3)), g = S.hi, X = p.x - .707 * dist, Y = p.y - .707 * dist; g.save(); g.translate(X, Y); g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(12, 0); g.quadraticCurveTo(-4, -26, -120, -7); g.quadraticCurveTo(-60, 0, -120, 7); g.quadraticCurveTo(-4, 26, 12, 0); g.closePath(); g.fillStyle = '#ff8a5c'; g.fill(); g.strokeStyle = '#6e1f14'; g.lineWidth = 2; g.stroke(); g.beginPath(); g.moveTo(8, 0); g.quadraticCurveTo(-8, -10, -70, 0); g.quadraticCurveTo(-8, 10, 8, 0); g.fillStyle = '#ffe9c4'; g.fill(); g.restore(); }
      if (!done && s >= HIT) { done = true; const X = p.x - .707 * R, Y = p.y - .707 * R; S.hop(p.x, p.y, .8); S.tray?.thud?.(.6, .4, .4); splash(S, X, Y, 24, .9); for (let i = 14; i--;) { const a = Math.PI * 1.25 + rnd(-1.2, 1.2), v = rnd(80, 320); S.spark(X, Y, Math.cos(a) * v, Math.sin(a) * v, 'fire', { life: rnd(.2, .4) }); } }
      return undefined;
    });
    return () => {};
  },
};
/** Дело, ради которого бросают кубик защиты. @param {Fx} S @param {{e: any, dice: Seen[]}} o */
export const deed = (S, o) => (o.dice.length ? DEEDS[o.e.of]?.(S, o) : undefined);

/** @type {Record<string, import('../../roll-fx/book.js').Line>} */
export const BOOK = {
  'hurl-through-hell': ['warlock-hell'], 'defy-death': ['warlock-scythe'], 'defy-death-spare': ['warlock-scythe'], 'indestructible-life': ['warlock-mend'],
  'healing-light': ['warlock-sun'], 'searing-vengeance': ['warlock-wings'], 'tentacle-of-the-deeps': ['warlock-tentacle'], 'tentacle-strike': ['warlock-lash'], 'necrotic-husk': ['warlock-husk'],
};
