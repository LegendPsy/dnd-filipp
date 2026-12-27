// БРОСКИ ВЕЩЕЙ ПО РОДАМ (заход 4, порция 6.1). Устройство: ../../roll-fx/forms.js. Рисунок один на род, вещество своё у каждой вещи (tone).
// Кому какой рисунок: ROLL_OF внизу, раздаёт learnKin (../item-kin.js).
//
// СЦЕНАРИИ
//  бросили, склянка — влетает из-за края листа вместе с кубиками, кувыркаясь, и лопается там, где они ударили. Лужа ползёт из-под кубиков
//    неровными языками, вещество в ней работает (огонь горит, кислота парит), потом она мелеет и впитывается.
//  бросили, бомба — падает рядом с кубиками, подпрыгивает, фитиль догорает. Пауза. Взрыв: кубики подбрасывает, лист вздрагивает, дым
//    расходится и редеет.
//  бросили, оружие — щит, топор или молот влетает вращаясь, бьёт в кубики и от удара уходит дугой обратно, откуда прилетел.
//  выпили — кубик падает в налитое зелье: круги, качка. Три глотка: зелье каждый раз убывает в кубик, и он теплеет.
//  лечит — льняная лента прилетает из-за края, обходит кубик, ещё виток, затягивается; сквозь неё проступает тепло; лента ложится и тает.
//  вмешалась в бросок — по листу к лежащему кубику катится тяжёлая бусина из вещества вещи, бьёт его в бок и сама уходит в него: кубик
//    вздрогнул, налился её цветом и остыл.

import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { carry, eta, mid } from '../../roll-fx/forms.js';
import { strikeOf } from '../../roll-fx/change.js';
import { bead, bombshell, vial } from './items-things.js';
import { at, ink, poly, TAU, wash } from './spells5a-draw.js';

/** @typedef {import('../../roll-fx/forms.js').Cast} Cast */
/** @typedef {import('../../roll-fx/stage.js').Fx} Fx */
/** @typedef {import('../../roll-fx/stage.js').Seen} Seen */
/** @typedef {import('./items-tone.js').Tone} Tone */
/** @typedef {CanvasRenderingContext2D} G */
/** @typedef {[number, number]} P */
const lies = (/** @type {Seen} */ d) => d.die.state === 'rest' || d.die.state === 'done';
const kick = (/** @type {Fx} */ S, /** @type {Seen} */ d, /** @type {any} */ o) => { if (d.die.state === 'rest') S.tray?.bump?.(d.die, o); };
const fade = (/** @type {string} */ rgb, /** @type {number} */ a) => `rgba(${rgb}, ${a.toFixed(3)})`;
/** Цвет #rrggbb для кубика, доли от 0 до 1. @param {string} c */
const unit = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
/** Кубик налился веществом. @param {Fx} S @param {Seen} d @param {Tone} T @param {number} q */
const warm = (S, d, T, q) => { if (lies(d)) S.tray?.skin?.(d.die, q > .01 ? { a: unit(T.deep), b: unit(T.mid), p: 4, k: .7 * q, g: .6 * q } : null); };
/** Где кубики лягут: лужу и бомбу ставим сразу туда. @param {Cast} c */
const nest = (c) => { const l = c.dice.map((d) => { const e = c.S.tray?.lie?.(d.die); return { ...d, x: e?.x ?? d.x, y: e?.y ?? d.y }; }), m = mid(l); let far = 0; for (const d of l) far = Math.max(far, Math.hypot(d.x - m.x, d.y - m.y)); return { ...m, R: far + m.r }; };
/** Плавный замкнутый край через середины отрезков. @param {G} g @param {P[]} p */
function smooth(g, p) { g.beginPath(); const n = p.length; g.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2); for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } g.closePath(); }
/** Лужа: толща, край и блик сверху слева. @param {G} g @param {number} x @param {number} y @param {P[]} p @param {Tone} T @param {number} a */
function puddle(g, x, y, p, T, a) {
  const pts = /** @type {P[]} */ (p.map(([u, v]) => [x + u, y + v])), R = Math.max(...p.map(([u, v]) => Math.hypot(u, v)));
  g.save(); g.globalAlpha = a; smooth(g, pts); const l = g.createRadialGradient(x - R * .25, y - R * .3, R * .1, x, y, R * 1.05); l.addColorStop(0, T.lite); l.addColorStop(.35, T.mid); l.addColorStop(1, T.deep); g.fillStyle = l; g.fill();
  g.clip(); g.lineJoin = 'round'; g.strokeStyle = 'rgba(12, 8, 20, .34)'; g.lineWidth = 7; g.translate(-2, -3); smooth(g, pts); g.stroke(); g.translate(5, 7); g.strokeStyle = 'rgba(255, 255, 255, .5)'; g.lineWidth = 3; smooth(g, pts); g.stroke(); g.restore();
}
/** Предмет летит из-за левого верхнего края туда, где ударят кубики: u от 0 до 1. @param {Cast} c @param {(g: G, x: number, y: number, u: number, t: number) => void} draw @param {() => P | null} [to] */
function fling(c, draw, to) {
  const { S } = c, from = /** @type {P} */ ([-70, Math.max(-60, S.h * .08 - 80)]);
  S.run((t) => { if (c.first) return false; const e = eta(c), u = e ? clamp(t / Math.max(1, t + e.ms)) : t > 3000 ? 2 : 1; if (u > 1) return false; const p = to?.() || e || mid(c.dice), [x, y] = Array.isArray(p) ? p : [p.x, p.y]; draw(S.hi, mix(from[0], x, u), mix(from[1], y, u) - Math.sin(Math.PI * u) * 60, u, t); return undefined; });
}
/** Оружие в полёте: диск щита, топор или молот. Середина в нуле. @param {G} g @param {string} shape @param {number} s @param {Tone} T */
function arm(g, shape, s, T) {
  const steel = wash(g, -s, -s, s, s, ['#ffffff', '#b9c5d4', '#5c6779']);
  if (shape === 'disc') { g.beginPath(); g.arc(0, 0, s, 0, TAU); ink(g, steel, 2); g.beginPath(); g.arc(0, 0, s * .74, 0, TAU); ink(g, wash(g, -s, -s, s, s, [T.mid, T.deep]), 1.6); g.strokeStyle = '#d6dfea'; g.lineWidth = s * .1; for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI; g.beginPath(); g.moveTo(Math.cos(a) * s * .72, Math.sin(a) * s * .72); g.lineTo(-Math.cos(a) * s * .72, -Math.sin(a) * s * .72); g.stroke(); } g.beginPath(); g.arc(0, 0, s * .26, 0, TAU); ink(g, steel, 1.6); return; }
  g.beginPath(); g.roundRect(-s * .09, -s * .95, s * .18, s * 2.1, s * .08); ink(g, wash(g, -s * .1, 0, s * .1, 0, ['#a9804f', '#5b3d22']), 1.6);
  if (shape === 'hammer') { g.beginPath(); g.roundRect(-s * .62, -s * 1.12, s * 1.24, s * .62, s * .1); ink(g, steel, 2); g.fillStyle = T.mid; for (const m of [-1, 1]) g.fillRect(m * s * .42 - s * .05, -s * 1.06, s * .1, s * .5); return; }
  for (const m of [-1, 1]) { g.save(); g.scale(m, 1); g.beginPath(); g.moveTo(s * .06, -s * .86); g.quadraticCurveTo(s * .4, -s * .86, s * .66, -s * 1.16); g.quadraticCurveTo(s * .98, -s * .6, s * .66, -s * .04); g.quadraticCurveTo(s * .4, -s * .36, s * .06, -s * .36); g.closePath(); ink(g, steel, 1.8); g.restore(); }
}
/** Лента: полотно вдоль точек, со швом. @param {G} g @param {P[]} p @param {number} w @param {string[]} col */
function band(g, p, w, col) { if (p.length < 2) return; g.lineJoin = 'round'; g.lineCap = 'butt'; for (const [k, c] of /** @type {[number, string][]} */ ([[w + 3, '#2a221c'], [w, col[1]], [w * .55, col[0]]])) { g.strokeStyle = c; g.lineWidth = k; poly(g, p); g.stroke(); } }

/** @type {Record<string, (c: Cast) => void>} */
export const FORMS = {
  'items-flask'(c) {
    const { S } = c, T = /** @type {Tone} */ (c.p.tone), LAST = 2500; carry(c, { trail: .25, hit: .45 }); let end = -1, x = 0, y = 0, R = 60;
    const lobes = Array.from({ length: 16 }, (_, i) => ({ a: i / 16 * TAU + rnd(-.1, .1), l: rnd(.72, 1.02) * (i % 4 === 1 ? 1.28 : 1), T: rnd(0, 160) }));
    fling(c, (g, X, Y, u, t) => { S.light(g, X, Y, 52, .28, T.rgb); at(g, X, Y, u * 8.6, 1, 1, () => vial(g, 24, T, Math.sin(t / 50))); if (Math.random() < .35) S.spark(X, Y, rnd(-30, 10), rnd(-20, 40), T.spark, { life: rnd(.15, .3) }); });
    c.on.push((f) => {
      end = S.now; const n = nest(c); x = n.x; y = n.y; R = Math.min(n.R + 34, S.w * .3); S.hop(f.x, f.y, 1.1); S.tray?.thud?.(.7);
      for (let i = 20; i--;) { const a = rnd(0, TAU), v = rnd(70, 330); S.shard(f.x, f.y, Math.cos(a) * v, Math.sin(a) * v, rnd(2.5, 6.5), ['rgba(240, 249, 255, .95)', 'rgba(150, 188, 212, .85)', '#ffffff'], { vz: rnd(150, 420), life: rnd(.6, 1.1) }); }
      for (let i = 34; i--;) { const a = rnd(0, TAU), v = rnd(60, 340); S.dot('d', f.x, f.y, Math.cos(a) * v, Math.sin(a) * v, { c: [T.lite, T.mid], r: rnd(1.4, 5), vz: rnd(120, 420), life: rnd(.5, 1) }); }
    });
    S.run((t, dt) => {
      if (end < 0) return t > 3500 ? false : undefined; const s = S.now - end; if (s > LAST) return false;
      const dry = both(part(s, 1500, LAST)), pts = lobes.map((l) => { const q = out(part(s, l.T * .3, 420 + l.T * 2), 2), d = R * l.l * q * (1 - dry * .45) + Math.sin(s / 170 + l.a * 3) * 1.6 * (1 - dry); return /** @type {P} */ ([Math.cos(l.a) * d, Math.sin(l.a) * d * .82]); });
      S.light(S.lo, x, y, R * 1.9, .3 * (1 - dry), T.rgb); puddle(S.lo, x, y, pts, T, .92 * (1 - dry));
      const work = (1 - dry) * Math.min(1, s / 260); for (let i = Math.floor((T.id === 'fire' ? 46 : 20) * work * dt + Math.random()); i--;) { const a = rnd(0, TAU), d = R * Math.sqrt(Math.random()) * .9; S.puff(T.m, x + Math.cos(a) * d, y + Math.sin(a) * d * .8, rnd(-12, 12), rnd(-90, -34), 7, rnd(15, 30), rnd(.45, .85), { a: .55, lo: d < R * .55 }); }
      if (Math.random() < 14 * work * dt) S.dot('d', x + rnd(-.7, .7) * R, y + rnd(-.5, .5) * R, rnd(-16, 16), rnd(-10, 10), { c: [T.lite, T.mid], r: rnd(1.5, 3), vz: rnd(90, 190), life: rnd(.35, .6) });
      return undefined;
    });
  },

  'items-bomb'(c) {
    const { S } = c, T = /** @type {Tone} */ (c.p.tone), FUSE = 760, LAST = 2500; carry(c, { trail: 0, hit: .25 }); let end = -1, x = 0, y = 0, R = 50, boom = false, hops = 0;
    const spot = () => { const n = nest(c); return /** @type {P} */ ([Math.max(34, n.x - n.R - 26), n.y + n.r * .5]); };
    const fuse = (/** @type {number} */ X, /** @type {number} */ Y, /** @type {number} */ a, /** @type {number} */ dt, /** @type {number} */ k) => { const fx = X + Math.cos(a) * 13 + Math.sin(a) * 34, fy = Y + Math.sin(a) * 13 - Math.cos(a) * 34; S.light(S.hi, fx, fy, 26 * k, .85, '255, 226, 150'); for (let i = Math.floor(70 * dt * k + Math.random()); i--;) S.spark(fx, fy, rnd(-90, 90), rnd(-150, 20), 'gold', { life: rnd(.15, .35) }); };
    fling(c, (g, X, Y, u) => { const a = u * 7.4 - 7.4; at(g, X, Y, a, 1, 1, () => bombshell(g, 25, T)); fuse(X, Y, a, .016, 1); }, spot);
    c.on.push(() => { end = S.now; const n = nest(c); [x, y] = spot(); R = n.R; S.hop(x, y, .8); S.tray?.thud?.(.5); });
    S.run((t, dt) => {
      if (end < 0) return t > 3500 ? false : undefined; const s = S.now - end; if (s > LAST) return false; const g = S.hi;
      if (s < FUSE) {
        // тяжёлая: два коротких подскока, перекатилась и замерла, фитиль дотлевает
        const h = s < 200 ? Math.sin(s / 200 * Math.PI) * 22 : s < 320 ? Math.sin((s - 200) / 120 * Math.PI) * 7 : 0, a = .3 * out(part(s, 0, 420)), sw = 1 + .1 * inn(part(s, FUSE - 200, FUSE), 2);
        if (hops < 2 && s > [200, 320][hops]) { S.hop(x, y, .5 - hops * .2); for (let i = 5; i--;) S.puff('dust', x + rnd(-16, 16), y + 22, rnd(-70, 70), rnd(-24, 6), 5, rnd(12, 20), rnd(.3, .5), { lo: true, a: .5 }); hops++; }
        at(g, x + 5 * a, y - h, a, sw, sw, () => bombshell(g, 25, T)); fuse(x + 5 * a, y - h, a, dt, 1 + .5 * part(s, FUSE - 260, FUSE)); return undefined;
      }
      if (!boom) {
        boom = true; for (let i = 7; i--;) S.hop(x + rnd(-120, 120), y + rnd(-90, 90), 1.5); S.tray?.thud?.(1.5, .3, 0);
        for (const d of c.dice) { const a = Math.atan2(d.y - y, d.x - x), k = clamp(1.4 - Math.hypot(d.x - x, d.y - y) / 260, .4, 1); kick(S, d, { h: 46 * k, turn: rnd(-.3, .3), dx: Math.cos(a) * 12 * k, dy: -Math.sin(a) * 12 * k }); }
        for (let i = 26; i--;) { const a = rnd(0, TAU), v = rnd(60, 520); S.puff(T.m, x + Math.cos(a) * 10, y + Math.sin(a) * 10, Math.cos(a) * v, Math.sin(a) * v * .85, 14, rnd(34, 64), rnd(.45, .95), { a: .85 }); }
        for (let i = 16; i--;) { const a = rnd(0, TAU), v = rnd(140, 520); S.shard(x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(3, 7), ['#8f879e', '#3a3547', '#cfc6dd'], { vz: rnd(240, 620), life: rnd(.7, 1.2) }); }
        for (let i = 60; i--;) { const a = rnd(0, TAU), v = rnd(160, 760); S.spark(x, y, Math.cos(a) * v, Math.sin(a) * v, T.spark, { life: rnd(.3, .8) }); }
      }
      const b = s - FUSE; S.light(S.lo, x, y, 210, .75 * Math.exp(-b / 190), T.rgb);
      // воздух: светлый вал катится по листу от взрыва, за ним пыль
      const q = out(part(b, 0, 460), 1.8), a = 1 - part(b, 120, 460); if (a > 0) { S.lo.strokeStyle = fade('255, 250, 236', .75 * a); S.lo.lineWidth = 12 * a + 1; S.lo.beginPath(); S.lo.ellipse(x, y, 24 + 210 * q, (24 + 210 * q) * .84, 0, 0, TAU); S.lo.stroke(); }
      for (let i = Math.floor(26 * dt * (1 - part(b, 0, 900)) + Math.random()); i--;) S.puff('dust', x + rnd(-1, 1) * (40 + R * .5), y + rnd(-.8, .8) * 44, rnd(-24, 24), rnd(-46, -14), 14, rnd(28, 50), rnd(.6, 1.05), { a: .42 });
      return undefined;
    });
  },

  'items-hurl'(c) {
    const { S } = c, T = /** @type {Tone} */ (c.p.tone), s = c.p.shape === 'disc' ? 32 : 36, LAST = 980; carry(c, { trail: .2, hit: 1 }); let end = -1, x = 0, y = 0;
    const show = (/** @type {G} */ g, /** @type {number} */ X, /** @type {number} */ Y, /** @type {number} */ a, /** @type {number} */ m) => { for (const [k, al] of [[.5, .16], [.25, .3], [0, 1]]) at(g, X, Y, a - m * k, 1, 1, () => { g.globalAlpha = al; arm(g, c.p.shape, s, T); }); g.globalAlpha = 1; };
    fling(c, (g, X, Y, u, t) => { S.light(g, X, Y, 60, .2, T.rgb); show(g, X, Y, t * .02, 1); });
    c.on.push((f) => { end = S.now; x = f.x; y = f.y; S.hop(x, y, 1.3); S.tray?.thud?.(1); S.when(130, () => { for (const d of c.dice) kick(S, d, { h: 16, turn: .16, dx: 6 }); }); for (let i = 30; i--;) { const a = rnd(-.9, 1.7), v = rnd(90, 460); S.spark(x, y, Math.cos(a) * v, Math.sin(a) * v, i % 3 ? 'steel' : T.spark, { life: rnd(.2, .55) }); } });
    S.run((t) => {
      if (end < 0) return t > 3500 ? false : undefined; const z = S.now - end, u = part(z, 70, LAST); if (u >= 1) return false;
      // отскочил вверх, завис на миг в верхней точке и ушёл назад за тот же край
      const q = u < .45 ? .45 * out(u / .45, 1.6) : .45 + .55 * inn((u - .45) / .55, 1.7), X = (1 - q) ** 2 * x + 2 * q * (1 - q) * (x + 90) + q * q * -90, Y = (1 - q) ** 2 * y + 2 * q * (1 - q) * (y - 330) + q * q * (y - 210);
      show(S.hi, X, Y, -z * .017, -1); return undefined;
    });
  },

  'items-drink'(c) {
    const { S } = c, T = /** @type {Tone} */ (c.p.tone), SIP = [820, 1180, 1540], LAST = 2300; carry(c, { trail: .5, hit: .4 }); let end = -1, x = 0, y = 0, R = 60, sip = 0;
    c.on.push((f) => { end = S.now; const n = nest(c); x = n.x; y = n.y; R = Math.min(n.R + 26, S.w * .28); S.hop(f.x, f.y, .8); for (let i = 30; i--;) { const a = rnd(0, TAU), v = rnd(60, 260); S.dot('d', f.x, f.y, Math.cos(a) * v, Math.sin(a) * v, { c: [T.lite, T.mid], r: rnd(1.4, 4.6), vz: rnd(160, 470), life: rnd(.5, 1) }); } });
    S.run((t, dt) => {
      if (end < 0) return t > 3500 ? false : undefined; const s = S.now - end; if (s > LAST) { for (const d of c.dice) warm(S, d, T, 0); return false; } const g = S.lo;
      let full = out(part(s, 0, 340), 2); for (const [i, b] of SIP.entries()) full -= [.26, .3, .44][i] * both(part(s, b, b + 260));
      const r = R * Math.max(0, full), sw = Math.sin(s / 95) * 5 * Math.exp(-s / 700) + SIP.reduce((a, b) => a + (s > b ? Math.sin((s - b) / 48) * 3.4 * Math.exp(-(s - b) / 150) : 0), 0);
      if (r > 3) {
        const pts = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * TAU; return /** @type {P} */ ([Math.cos(a) * (r + Math.sin(a * 3 + s / 210) * 2.4 + Math.cos(a) * sw), Math.sin(a) * (r + Math.sin(a * 2 - s / 260) * 2.4 - Math.cos(a) * sw) * .86]); });
        S.light(g, x, y, r * 1.7, .3, T.rgb); puddle(g, x, y, pts, T, .95);
        // круги от упавшего кубика и пузырьки
        for (const k of [0, 170, 340]) { const u = part(s, 40 + k, 760 + k), q = mix(R * .3, r * .95, out(u)); if (u <= 0 || u >= 1 || q > r) continue; g.strokeStyle = fade('255, 255, 255', .55 * (1 - u)); g.lineWidth = 2.4 * (1 - u) + .6; g.beginPath(); g.ellipse(x, y, q, q * .86, 0, 0, TAU); g.stroke(); }
        if (Math.random() < 20 * dt) S.dot('d', x + rnd(-.6, .6) * r, y + rnd(-.5, .5) * r, 0, 0, { c: [T.lite, T.mid], r: rnd(1.4, 3), vz: rnd(60, 130), life: rnd(.25, .45), lo: true });
      }
      while (sip < 3 && s >= SIP[sip]) { sip++; for (const d of c.dice) kick(S, d, { h: 5 + sip * 3, turn: .05, dx: 0 }); for (let i = 16; i--;) { const a = rnd(0, TAU), p = S.spark(x + Math.cos(a) * r, y + Math.sin(a) * r * .86, 0, 0, T.spark, { life: .45, fall: 0, len: .03 }); p.to = { x, y, k: 80 }; } }
      const heat = both(part(s, SIP[0], SIP[2] + 260)) * (1 - part(s, 1880, LAST)); for (const d of c.dice) { warm(S, d, T, heat); if (heat > .4 && Math.random() < 9 * dt) S.puff(T.m, d.x + rnd(-10, 10), d.y - d.r * .5, rnd(-8, 8), rnd(-60, -30), 5, rnd(12, 20), rnd(.5, .8), { a: .35 }); }
      return undefined;
    });
  },

  'items-mend'(c) {
    const { S } = c, T = /** @type {Tone} */ (c.p.tone), COME = 260, WRAP = 1180, TIE = 1360, OFF = 1980, LAST = 2550; carry(c, { trail: .15, hit: .25 }); let end = -1, tied = false; const seed = c.dice.map(() => rnd(-.3, .3));
    c.on.push(() => { end = S.now; });
    S.run((t, dt) => {
      if (end < 0) return t > 3500 ? false : undefined; const s = S.now - end; if (s > LAST) { for (const d of c.dice) warm(S, d, T, 0); return false; }
      c.dice.forEach((d, i) => {
        // путь ленты: из-за левого верхнего края, дугой к кубику и два витка вокруг него; второй виток шире, ложится поверх края первого
        const tight = inn(part(s, WRAP, TIE), 1.6), loose = both(part(s, OFF, LAST)), w = clamp(d.r * .42, 8, 13), a0 = -2.5 + seed[i], IN = .42, N = 74, head = both(part(s, COME - 200, WRAP)), tail = .94 * both(part(s, COME + 420, WRAP + 80)) * IN;
        const spot = (/** @type {number} */ u) => {
          if (u < IN) { const q = u / IN, R = d.r * 1.8, x1 = d.x + Math.cos(a0) * R, y1 = d.y + Math.sin(a0) * R; return /** @type {P} */ ([mix(-50 - i * 20, x1, q) + Math.sin(q * 6 + s / 160) * 7 * (1 - q), mix(d.y - 250, y1, q) + Math.sin(q * Math.PI) * 46 + Math.cos(q * 7 + s / 140) * 6 * (1 - q)]); }
          const q = (u - IN) / (1 - IN), a = a0 + q * TAU * 1.9, R = d.r * (mix(1.8, 1.5, part(q, 0, .3)) - .22 * tight + .2 * part(q, .45, 1) + .5 * loose) + 2 * Math.sin(a * 3 + s / 110) * (1 - tight); return /** @type {P} */ ([d.x + Math.cos(a) * R, d.y + Math.sin(a) * R * .93]);
        };
        const lo = tail, hi = head, pts = /** @type {P[]} */ ([]); for (let j = 0; j <= N; j++) { const u = j / N; if (u >= lo && u <= hi) pts.push(spot(u)); } if (hi > lo) pts.push(spot(hi));
        const g = S.hi, glow = part(s, TIE, TIE + 260) * (1 - loose); if (glow > 0) S.light(S.lo, d.x, d.y, d.r * 3.4, .5 * glow, T.rgb);
        g.save(); g.globalAlpha = 1 - loose; band(g, pts, w * (1 - .3 * loose), ['#f7efdc', '#d3c4a4']);
        if (glow > 0) { g.globalAlpha = .5 * glow; g.strokeStyle = T.mid; g.lineWidth = w * .5; g.lineJoin = 'round'; poly(g, pts); g.stroke(); } g.restore();
        warm(S, d, T, .8 * glow); if (loose > 0 && Math.random() < 40 * dt) { const a = rnd(0, TAU); S.spark(d.x + Math.cos(a) * d.r * 1.6, d.y + Math.sin(a) * d.r * 1.5, rnd(-20, 20), rnd(-60, -20), T.spark, { life: rnd(.3, .6), fall: -30 }); }
      });
      if (!tied && s >= TIE - 20) { tied = true; S.tray?.thud?.(.35); for (const d of c.dice) { kick(S, d, { h: 9, turn: .09, dx: 0 }); S.hop(d.x, d.y, .5); for (let i = 14; i--;) { const a = rnd(0, TAU); S.puff('dust', d.x + Math.cos(a) * d.r * 1.4, d.y + Math.sin(a) * d.r * 1.3, Math.cos(a) * rnd(20, 90), Math.sin(a) * rnd(20, 90), 4, rnd(9, 16), rnd(.3, .55), { a: .4, lo: true }); } } }
      return undefined;
    });
  },
};

/**
 * Бусина вещества катится к лежащему кубику и бьёт его в бок. @param {Fx} S @param {Seen} d @param {Tone} T @param {(a: number) => void} hit
 */
function roll(S, d, T, hit) {
  const COME = 720, LAST = 1900, m = d.x > S.w * .5 ? 1 : -1, r = clamp(d.r * .5, 11, 17), X0 = m > 0 ? S.w + r * 2 : -r * 2, bend = -46; let on = false, X = d.x, Y = d.y;
  S.run((t, dt) => {
    if (t > LAST) { warm(S, d, T, 0); return false; }
    const g = S.hi, u = inn(part(t, 0, COME), 1.25), tx = d.x + m * (d.r + r * .8), x = mix(X0, tx, u), y = d.y + r * .5 + Math.sin(u * Math.PI) * bend;
    if (t < COME) {
      // катится: тень под ней, полоса на боку проворачивается, за ней тянется вещество
      S.lo.fillStyle = 'rgba(20, 14, 30, .22)'; S.lo.beginPath(); S.lo.ellipse(x + 3, y + r * .8, r, r * .45, 0, 0, TAU); S.lo.fill(); S.light(S.lo, x, y, r * 3.6, .4, T.rgb); bead(g, x, y, r, T);
      g.save(); g.beginPath(); g.arc(x, y, r * .94, 0, TAU); g.clip(); const roll0 = (x / r) % TAU; g.strokeStyle = 'rgba(255, 255, 255, .7)'; g.lineWidth = r * .22; g.beginPath(); g.ellipse(x + Math.sin(roll0) * r, y, Math.max(.5, Math.abs(Math.cos(roll0)) * r * .5), r * 1.05, 0, 0, TAU); g.stroke(); g.restore();
      if (Math.random() < 42 * dt) S.puff(T.m, x + m * r * .7, y + rnd(-4, 6), m * rnd(10, 50), rnd(-20, 4), 5, rnd(11, 19), rnd(.35, .6), { a: .4, lo: true }); return undefined;
    }
    if (!on) { on = true; X = d.x + m * d.r * .9; Y = d.y + r * .3; S.hop(d.x, d.y, 1.1); S.tray?.thud?.(.7, -m * .4, 0); hit(m > 0 ? Math.PI : 0); for (let i = 22; i--;) { const a = (m > 0 ? 0 : Math.PI) + rnd(-1.2, 1.2), v = rnd(60, 300); S.dot('d', X, Y, Math.cos(a) * v, Math.sin(a) * v, { c: [T.lite, T.mid], r: rnd(1.3, 4), vz: rnd(90, 300), life: rnd(.35, .7) }); } }
    // впиталась: остаток бусины плющится о грань и втягивается в кубик, тот наливается её цветом
    const z = t - COME, q = part(z, 0, 240); if (q < 1) at(g, d.x + m * (d.r * .95 + r * .3 * (1 - q)), d.y + r * .3, 0, (1 - q) * .8, 1.25 - q * .5, () => bead(g, 0, 0, r, T));
    if (z < 420 && Math.random() < 90 * dt) { const a = rnd(0, TAU), p = S.spark(d.x + Math.cos(a) * d.r * 2.1, d.y + Math.sin(a) * d.r * 2.1, 0, 0, T.spark, { life: .45, fall: 0, len: .03 }); p.to = { x: d.x, y: d.y, k: 90 }; }
    warm(S, d, T, both(part(z, 60, 360)) * (1 - both(part(z, 620, LAST - COME)))); return undefined;
  });
}

/** Чем бросают: по названию. @param {any} thing */
const missile = (thing) => { const s = `${thing.act} ${thing.n}`; return /карт/i.test(s) ? 'card' : /щит/i.test(s) ? 'disc' : /молот/i.test(s) ? 'hammer' : /топор|лезви|секир/i.test(s) ? 'axe' : /бомб|гранат|динамит|шашк|снаряд|взрывн|бочон|бусин/i.test(s) ? 'bomb' : 'flask'; };
/** Рисунок бросков рода. @param {string} kin @param {any} thing @returns {{book?: import('../../roll-fx/book.js').Line, redo?: any, gift?: any, grow?: any}} */
export function ROLL_OF(kin, thing) {
  const { a, tone, id } = thing, h = a.hook || '';
  if (h === 'add-to-roll' && a.when && JSON.stringify(a.dice || a.add || a.roll || a).match(/\dd\d|"d\d/)) return { grow: (/** @type {Fx} */ S, /** @type {Seen[]} */ l, /** @type {(d?: Seen) => void} */ go) => { const d = l.find((x) => x.die.shape?.id === 'd20') || l[0]; if (!d) { go(); return; } roll(S, d, tone, () => { kick(S, d, { h: 12, turn: .1, dx: 0 }); go(d); }); } };
  if (h === 'roll-pass' || h === 'add-to-roll') return { gift: (/** @type {Fx} */ S, /** @type {Seen} */ d) => roll(S, d, tone, (b) => kick(S, d, { h: 16, turn: .22, dx: Math.cos(b) * 8 })) };
  if (/^(reroll-fail|reroll-die|reroll-dmg|lucky)$/.test(h) && strikeOf(id) === 'flick') return { redo: (/** @type {Fx} */ S, /** @type {any} */ r, /** @type {any} */ go) => { const d = r.dice[0]; roll(S, d, tone, (b) => go({ a: b, k: 1.1 })); } };
  if (!a.dmg && !a.heal && !a.healHalf) return {};
  if (kin === 'прочитали свиток, он рассыпался') return { book: ['rain', { size: 1.7, small: 26, bits: tone.id, m: tone.id }] };
  if (kin === 'бросили или рассыпали') { const k = missile(thing); return { book: k === 'card' ? ['cards'] : k === 'flask' || k === 'bomb' ? [`items-${k}`, { tone }] : ['items-hurl', { tone, shape: k }] }; }
  if (kin === 'выпили, съели, намазали') return { book: /Дохнуть/.test(thing.act) ? ['cone', { wide: .5, pow: 1.2 }] : ['items-drink', { tone }] };
  if (kin === 'лечит или снимает беду') return { book: ['items-mend', { tone }] };
  return {};
}
