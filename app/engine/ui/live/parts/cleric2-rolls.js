// БРОСКИ ЖРЕЦА И ВОЛШЕБНИКА (заход 3, порция 5.7). Общее устройство: ../../roll-fx/forms.js. Вещи: cleric2-draw.js.
//
// СЦЕНАРИИ
//  божественный удар Кузни — кубик летит чёрной поковкой, в корке окалины, сквозь трещины рвётся жар. От удара корка лопается и разлетается
//    чешуёй, под ней белое железо; оно желтеет, краснеет и остывает.
//  божественный удар Порядка — от кубика по листу бегут трещины, но не вкривь, а строго по линейке, под прямым углом. Встали ровной
//    сеткой, и вся сетка разом сжимается в кубик: второй удар, уже не по телу, а по уму.
//  бальзам мира — через лист проходят босые светлые следы, от кубика к кубику. У каждого остановились, и он согрелся; дальше пошли сами.
//  бросить знамения — под каждым кубиком ложится астролябия: кольца крутятся, пока он летит, а он лёг, и они щёлкнули и сошлись стрелкой на нём.
//  перегрузка — вокруг кубиков дуга с делениями и стрелкой. Удар, и стрелка летит через всю шкалу, бьёт в упор, срывает его и уходит дальше;
//    урон хлещет из-под кубиков во все стороны, больше не бывает.

import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { carry, mid } from '../../roll-fx/forms.js';
import { crack } from '../../roll-fx/draw.js';
import { MATTER } from '../../roll-fx/matter.js';
import { jolt, spring } from './fighter-draw.js';
import { at, BRASS, DARK, LAW, poly, same, sole, star, TAU } from './cleric2-draw.js';

/** @typedef {import('../../roll-fx/forms.js').Cast} Cast */
/** @typedef {import('../../roll-fx/stage.js').Fx} Fx */
/** @typedef {import('../../roll-fx/stage.js').Seen} Seen */
/** @typedef {[number, number]} P */
const lies = (/** @type {Seen} */ d) => d.die.state === 'rest' || d.die.state === 'done';
/** Крупнее на большом экране. @param {Fx} S */
const big = (S) => clamp(S.w / 400, .8, 1.5);

/** Железо остывает: белое, жёлтое, вишнёвое. @param {number} q */
const heat = (q) => { const c = [[255, 252, 236], [255, 206, 96], [240, 104, 36], [150, 26, 22]], z = clamp(q) * 2.999, i = Math.floor(z), f = z - i; return [0, 1, 2].map((k) => Math.round(mix(c[i][k], c[i + 1][k], f))).join(', '); };

/** @type {Record<string, (c: Cast) => void>} */
export const FORMS = {
  'cleric2-scale'(c) {
    const { S, dice } = c; carry(c, { trail: .35, hit: .55 }); const plates = dice.map((_, i) => Array.from({ length: 9 }, (_x, j) => ({ a: j / 9 * TAU + same(i * 11 + j) * .3, r: .5 + .55 * same(i * 7 + j + 20), w: .46 + .2 * same(i * 5 + j + 40) })));
    dice.forEach((d, i) => { let hit = -1; S.run((t, dt) => {
      if (t > 4200) return false; const g = S.hi; if (!d.hits) { // корка летит вместе с кубиком и крутится с ним
        if (!d.at) return undefined; const spin = t / 110; S.light(S.lo, d.x, d.y, d.r * 2.6, .5, '255, 120, 40'); at(g, d.x, d.y, spin, 1, 1, () => { g.beginPath(); g.arc(0, 0, d.r * 1.1, 0, TAU); g.fillStyle = `rgba(255, ${130 + 40 * Math.sin(t / 40)}, 40, .95)`; g.fill(); for (const p of plates[i]) { const x = Math.cos(p.a) * p.r * d.r, y = Math.sin(p.a) * p.r * d.r; poly(g, Array.from({ length: 6 }, (_x, k) => { const b = k / 6 * TAU + p.a, r = d.r * p.w * (.8 + .35 * same(p.a * 9 + k)); return [x + Math.cos(b) * r, y + Math.sin(b) * r]; }), true); g.fillStyle = '#26211f'; g.fill(); g.strokeStyle = '#5a4e48'; g.lineWidth = 1.4; g.stroke(); } }); if (Math.random() < 45 * dt) S.spark(d.x, d.y, rnd(-80, 80), rnd(-80, 40), 'fire', {}); return undefined; }
      if (hit < 0) { hit = t; for (let j = 26; j--;) { const a = rnd(0, TAU), v = rnd(110, 480); S.shard(d.x + Math.cos(a) * d.r * .7, d.y + Math.sin(a) * d.r * .7, Math.cos(a) * v, Math.sin(a) * v, rnd(2.4, 7), ['#6a5c54', '#241f1d', j % 3 ? '#8a4a28' : '#ffb050'], { vz: rnd(120, 420), life: rnd(.45, .9) }); } for (let j = 34; j--;) { const a = rnd(0, TAU), v = rnd(140, 620); S.spark(d.x, d.y, Math.cos(a) * v, Math.sin(a) * v, 'fire', { life: rnd(.2, .55) }); } S.hop(d.x, d.y, 1.3); S.tray?.thud?.(.8); }
      const s = t - hit, q = s / 1050; if (q >= 1) return false; const rgb = heat(q), pow = (1 - q) ** 1.3; S.light(S.lo, d.x, d.y, d.r * mix(4, 2.2, q), .85 * pow, rgb); for (const [lw, al] of /** @type {[number, number][]} */ ([[7, .35], [2.6, 1]])) { g.beginPath(); g.arc(d.x, d.y, d.r * 1.12, 0, TAU); g.strokeStyle = `rgba(${rgb}, ${al * pow})`; g.lineWidth = lw; g.stroke(); } if (Math.random() < 40 * dt * pow) S.spark(d.x + rnd(-1, 1) * d.r, d.y - d.r * .5, rnd(-20, 20), -rnd(30, 120), 'fire', { fall: -20, life: rnd(.3, .6) }); return undefined;
    }); });
  },

  'cleric2-rule'(c) {
    const { S, dice } = c; let end = -1, back = false, last = false; carry(c, { trail: .5, hit: .6 }); c.on.push(() => { end = S.now; }); const k = big(S), step = 30 * k;
    // сетка растёт от узла к узлу: сперва четыре дороги от кубика, от каждой поперечные
    /** @type {{a: P, b: P, T: number}[]} */ const seg = []; for (let i = 0; i < 5; i++) for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { seg.push({ a: [x * i, y * i], b: [x * (i + 1), y * (i + 1)], T: i * 42 }); if (i < 4) for (const m of [-1, 1]) for (let j = 0; j < 4 - i; j++) { const X = x * (i + 1), Y = y * (i + 1); if (same(i * 31 + j * 7 + m * 3 + x * 11 + y * 17) > .74) continue; seg.push({ a: [X + y * m * j, Y + x * m * j], b: [X + y * m * (j + 1), Y + x * m * (j + 1)], T: (i + 1) * 42 + j * 42 }); } }
    S.run((t) => {
      if (end < 0) return t > 3400 ? false : undefined; const s = S.now - end; if (s > 1080) return false; const p = mid(dice), g = S.lo, PULL = 560, DONE = 780, z = 1 - inn(part(s, PULL, DONE), 1.8); if (s < DONE) { g.save(); g.lineCap = 'butt'; for (const [lw, col, al] of /** @type {[number, string, number][]} */ ([[7 * k, LAW[1], .28], [3 * k, LAW[2], .9], [1.4 * k, LAW[0], 1]])) { g.beginPath(); for (const e of seg) { const q = part(s, e.T, e.T + 60); if (q <= 0) continue; const far = Math.hypot(...e.b) / 6, u = clamp(z * 1.5 - .5 * (1 - far)); g.moveTo(p.x + e.a[0] * step * u, p.y + e.a[1] * step * u); g.lineTo(p.x + mix(e.a[0], e.b[0], q) * step * u, p.y + mix(e.a[1], e.b[1], q) * step * u); } g.globalAlpha = al; g.strokeStyle = col; g.lineWidth = lw; g.stroke(); } g.globalAlpha = 1; for (const e of seg) { const lit = 1 - Math.abs(s - e.T - 70) / 90; if (lit > 0) S.light(g, p.x + e.b[0] * step, p.y + e.b[1] * step, 13 * k, .9 * lit, '255, 200, 240'); } g.restore(); }
      if (!back && s >= PULL) { back = true; for (let i = 20; i--;) { const e = seg[(Math.random() * seg.length) | 0]; const d = S.spark(p.x + e.b[0] * step, p.y + e.b[1] * step, 0, 0, 'psy', { life: .35, fall: 0 }); d.to = { x: p.x, y: p.y, k: 60 }; } }
      if (!last && s >= DONE) { last = true; S.hop(p.x, p.y, 1.2); S.tray?.thud?.(.7); for (const d of dice) { if (lies(d)) S.tray?.bump?.(d.die, { h: 16, turn: Math.PI / 2 * (Math.random() < .5 ? .12 : -.12), dx: 0 }); for (let i = 24; i--;) { const a = Math.floor(rnd(0, 4)) * Math.PI / 2, v = rnd(120, 520); S.spark(d.x, d.y, Math.cos(a) * v + rnd(-16, 16), Math.sin(a) * v + rnd(-16, 16), 'psy', { life: rnd(.2, .5), fall: 0 }); } } }
      const f = jolt(s, DONE, 110, 999); if (f > .02) S.light(g, p.x, p.y, p.r * 4.5, .7 * f, '255, 150, 226'); return undefined;
    });
  },

  'cleric2-steps'(c) {
    const { S, dice } = c; let end = -1; carry(c, { trail: .25, hit: .45 }); c.on.push(() => { end = S.now; }); const k = big(S), STEP = 105, L = 33 * k; /** @type {{x: number, y: number, a: number, m: number, T: number, d?: Seen}[] | null} */ let feet = null; const warm1 = new Set();
    const lay = () => { // дорога ложится, когда все кубики уже лежат: снизу слева, мимо каждого, и дальше за край
      const list = [...dice].sort((a, b) => a.x - b.x), pts = /** @type {{x: number, y: number, d?: Seen}[]} */ ([{ x: -20, y: Math.min(S.h + 10, Math.max(...dice.map((d) => d.y)) + 120 * k) }, ...list.map((d) => ({ x: d.x - d.r * .2, y: d.y + d.r * 1.55, d })), { x: S.w + 30, y: list[list.length - 1].y - 20 * k }]), res = /** @type {NonNullable<typeof feet>} */ ([]); let T = 0, m = 1;
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], D = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.round(D / L)), ang = Math.atan2(b.y - a.y, b.x - a.x); for (let j = 1; j <= n; j++) { const u = j / n; res.push({ x: mix(a.x, b.x, u) - Math.sin(ang) * m * 8 * k, y: mix(a.y, b.y, u) + Math.cos(ang) * m * 8 * k, a: ang + m * .12, m, T, ...(j === n && b.d ? { d: b.d } : {}) }); m = -m; T += STEP * .62; } if (b.d) T += 150; } return res;
    };
    S.run((t) => {
      if (end < 0 || (!feet && !dice.every(lies) && S.now - end < 700)) return t > 4600 ? false : undefined; if (!feet) { feet = lay(); end = S.now; } const s = S.now - end, g = S.lo, over1 = feet[feet.length - 1].T + 700; if (s > over1) return false;
      for (const f of feet) { const q = part(s, f.T, f.T + 90), off = part(s, f.T + 330, f.T + 700); if (q <= 0 || off >= 1) continue; const al = q * (1 - off); S.light(g, f.x, f.y, 26 * k, .42 * al, '255, 196, 160'); at(g, f.x, f.y, f.a, mix(1.25, 1, out(q)), mix(1.25, 1, out(q)), () => { sole(g, 12.5 * k, f.m, '150, 78, 60', .5 * al); g.translate(0, -1.6); sole(g, 12 * k, f.m, '255, 238, 220', .95 * al); });
        if (f.d && s > f.T + 60 && !warm1.has(f.d)) { const d = f.d; warm1.add(d); if (lies(d)) S.tray?.bump?.(d.die, { h: 10, turn: .06, dx: 0 }); const T0 = S.now; S.run(() => { const z = (S.now - T0) / 640; if (z >= 1) return false; const b = Math.sin(z * Math.PI); S.light(S.lo, d.x, d.y, d.r * 3.4, .7 * b, '255, 186, 150'); S.hi.beginPath(); S.hi.arc(d.x, d.y, d.r * mix(1.05, 1.5, z), 0, TAU); S.hi.strokeStyle = `rgba(255, 224, 200, ${.9 * (1 - z)})`; S.hi.lineWidth = 3 * (1 - z) + .6; S.hi.stroke(); return undefined; }); for (let i = 18; i--;) { const a = rnd(0, TAU); S.spark(d.x + Math.cos(a) * d.r, d.y + Math.sin(a) * d.r, Math.cos(a) * rnd(20, 110), -rnd(20, 150), 'heal', { life: rnd(.4, .8), fall: -50 }); } } }
      return undefined;
    });
  },
};

/** Астролябия под кубиком предсказания. @param {Fx} S @param {Seen} d @param {number} n */
const omen = (S, d, n) => {
  let hit = -1; const born = S.now, a0 = same(n + 3) * TAU, k = big(S), R = 58 * k;
  S.run((t) => {
    if (t > 5200) return false; const s = hit < 0 ? -1 : t - hit, g = S.lo, on1 = out(part(t, 0, 260), 2), off = s < 0 ? 0 : both(part(s, 1250, 1700)); if (off >= 1) return false; const lock = s < 0 ? 0 : spring(part(s, 60, 520)), free = (s < 0 ? t : hit) / 260, al = on1 * (1 - off), x = d.x, y = d.y;
    g.save(); g.globalAlpha = al; g.translate(x, y); g.scale(mix(1.3, 1, on1) * (1 - .2 * off), mix(1.3, 1, on1) * (1 - .2 * off)); S.light(g, 0, 0, R * 1.6, .22 + .4 * jolt(Math.max(0, s), 60, 260, 999), '150, 172, 255');
    const outer = a0 + free * 1.1, turn = mix(outer % TAU, 0, clamp(lock)) + (lock - clamp(lock)) * .3, inner = mix((-free * 1.7) % TAU, 0, clamp(lock)) - (lock - clamp(lock)) * .4;
    for (const [r, lw, c] of /** @type {[number, number, string][]} */ ([[R, 7 * k, DARK], [R, 4.6 * k, BRASS[1]], [R, 1.2, BRASS[0]], [R * .76, 4.4 * k, DARK], [R * .76, 2.4 * k, BRASS[2]]])) { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); }
    g.save(); g.rotate(turn); for (let i = 0; i < 24; i++) { const b = i / 24 * TAU, long = i % 6 === 0; g.beginPath(); g.moveTo(Math.cos(b) * R * (long ? .84 : .9), Math.sin(b) * R * (long ? .84 : .9)); g.lineTo(Math.cos(b) * R * .97, Math.sin(b) * R * .97); g.strokeStyle = BRASS[long ? 0 : 1]; g.lineWidth = long ? 2.4 : 1.2; g.stroke(); } poly(g, [[0, -R * 1.2], [-6 * k, -R * .98], [6 * k, -R * .98]], true); g.fillStyle = BRASS[1]; g.fill(); g.strokeStyle = DARK; g.lineWidth = 1.4; g.stroke(); g.restore();
    g.save(); g.rotate(inner); for (let i = 0; i < 7; i++) { const b = i / 7 * TAU - Math.PI / 2; star(g, Math.cos(b) * R * .76, Math.sin(b) * R * .76, (i ? 5 : 8) * k, '#eef2ff'); } poly(g, [[-R * .7, 0], [-R * .52, -3 * k], [-R * .52, 3 * k]], true); g.fillStyle = BRASS[0]; g.fill(); poly(g, [[0, -R * .52], [-5 * k, -R * .72], [5 * k, -R * .72]], true); g.fillStyle = '#ffffff'; g.fill(); g.strokeStyle = DARK; g.lineWidth = 1.2; g.stroke(); g.restore(); g.restore(); return undefined;
  });
  return () => { if (hit >= 0) return; hit = S.now - born; S.when(200, () => { for (let i = 18; i--;) { const b = i / 18 * TAU; S.spark(d.x + Math.cos(b) * R, d.y + Math.sin(b) * R, Math.cos(b) * rnd(30, 170), Math.sin(b) * rnd(30, 170), i % 2 ? 'gold' : 'mana', { life: rnd(.25, .5), fall: 0 }); } if (lies(d)) S.tray?.bump?.(d.die, { h: 6 }); }); };
};
let seenOmen = 0;
/** @param {Fx} S @param {{e: any, dice: Seen[]}} o */
export function deed(S, o) { if (o.e.of !== 'portent' || o.e.kind !== 'die' || !o.dice.length) return undefined; const hits = o.dice.map((d) => omen(S, d, seenOmen++)); return () => { for (const h of hits) h(); }; }
/** Кубики, что ничего не бьют, а решают: своя сцена вокруг них. */
export const DEED = ['portent-roll'];

/** @type {Record<string, import('./rolls.js').Meta>} */
export const META = {
  overchannel(o) {
    const { S, dice } = o, k = big(S), M = MATTER[o.m] || MATTER.force; let hit = -1, burst = false; const A0 = Math.PI * .8, A1 = Math.PI * 2.06, ticks = 15; /** @type {{x: number, y: number, r: number} | null} */ let c = null;
    S.run((t) => {
      if (t > 5000) return false; const p = mid(dice), g = S.lo; if (hit < 0 && dice.some((d) => d.hits > 0)) hit = t; const s = hit < 0 ? -1 : t - hit, SWEEP = 260, off = s < 0 ? 0 : part(s, 1050, 1400); if (off >= 1) return false; if (!c || s < 420) { const far = Math.max(...dice.map((d) => Math.hypot(d.x - p.x, d.y - p.y) + d.r)), r = clamp(Math.max(68 * k, far + 20 * k), 0, Math.min(S.w * .44, 170 * k)); c = c ? { x: mix(c.x, p.x, .3), y: mix(c.y, p.y, .3), r: mix(c.r, r, .2) } : { x: p.x, y: p.y, r }; }
      const { x, y, r } = c, idle = .12 + .04 * Math.sin(t / 60), q = s < 0 ? idle : mix(idle, 1, inn(part(s, 0, SWEEP), 1.5)) + (s > SWEEP ? .16 * out(part(s, SWEEP, SWEEP + 120)) + .012 * Math.sin(s / 18) * (1 - part(s, SWEEP, 900)) : 0), al = out(part(t, 60, 260)) * (1 - off), a = mix(A0, A1, q), rgb = M.rgb;
      g.save(); g.globalAlpha = al; g.lineCap = 'butt'; for (const [lw, col] of /** @type {[number, string][]} */ ([[17 * k, 'rgba(23, 20, 31, .85)'], [12 * k, '#3a3350']])) { g.beginPath(); g.arc(x, y, r, A0, A1); g.strokeStyle = col; g.lineWidth = lw; g.stroke(); }
      // дуга наливается тем же веществом, что и удар
      g.beginPath(); g.arc(x, y, r, A0, Math.min(a, A1 + .22)); g.strokeStyle = `rgba(${rgb}, 1)`; g.lineWidth = 9 * k; g.stroke(); g.beginPath(); g.arc(x, y, r + 2 * k, A0, Math.min(a, A1 + .22)); g.strokeStyle = 'rgba(255, 255, 255, .8)'; g.lineWidth = 2 * k; g.stroke();
      for (let i = 0; i <= ticks; i++) { const b = mix(A0, A1, i / ticks), long = i % 5 === 0; g.beginPath(); g.moveTo(x + Math.cos(b) * (r - (long ? 13 : 9) * k), y + Math.sin(b) * (r - (long ? 13 : 9) * k)); g.lineTo(x + Math.cos(b) * (r + 6 * k), y + Math.sin(b) * (r + 6 * k)); g.strokeStyle = i > 11 ? '#ff8f7a' : '#f3eefc'; g.lineWidth = long ? 2.6 : 1.4; g.stroke(); }
      if (s < SWEEP) at(g, x + Math.cos(A1) * r, y + Math.sin(A1) * r, A1, 1, 1, () => { g.beginPath(); g.roundRect(-12 * k, 1 * k, 24 * k, 7 * k, 2); g.fillStyle = BRASS[1]; g.fill(); g.strokeStyle = DARK; g.lineWidth = 1.6; g.stroke(); });
      at(g, x, y, a, 1, 1, () => { poly(g, [[r * .66, -5 * k], [r * 1.12, 0], [r * .66, 5 * k]], true); g.fillStyle = '#ffffff'; g.fill(); g.strokeStyle = DARK; g.lineWidth = 1.8; g.lineJoin = 'round'; g.stroke(); }); g.restore();
      if (!burst && s >= SWEEP) { burst = true; const X = x + Math.cos(A1) * r, Y = y + Math.sin(A1) * r; for (const [i, col] of [['#ffe6a6', '#8a5f24', '#ffffff'], ['#d9a94e', '#5a3b14', '#ffe6a6']].entries()) for (let j = 3; j--;) S.shard(X, Y, rnd(40, 380), rnd(-260, 120), (i ? 3 : 6) * k, col, { vz: rnd(160, 420), life: rnd(.5, .9) }); S.hop(x, y, 1.8); S.tray?.thud?.(1); crack(S, x, y, { n: 9, len: r * 1.5, hot: rgb }); for (const d of dice) { if (lies(d)) S.tray?.bump?.(d.die, { h: 20, turn: rnd(-.2, .2), dx: 0 }); for (let i = Math.ceil(70 / dice.length ** .6); i--;) { const b = rnd(0, TAU), v = rnd(160, 760); S.spark(d.x + Math.cos(b) * d.r, d.y + Math.sin(b) * d.r, Math.cos(b) * v, Math.sin(b) * v, o.m in MATTER ? o.m : 'force', { life: rnd(.25, .7), fall: 60 }); } } }
      if (s > SWEEP) { const f = Math.exp(-(s - SWEEP) / 260); S.light(S.lo, x, y, r * 2.2, .6 * f, rgb); } return undefined;
    });
  },
};

/** @type {Record<string, import('../../roll-fx/book.js').Line>} */
export const BOOK = { 'forge-divine-strike': ['cleric2-scale'], 'order-divine-strike': ['cleric2-rule'], 'balm-of-peace': ['cleric2-steps'] };
