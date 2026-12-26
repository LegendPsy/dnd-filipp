// БРОСКИ СЛЕДОПЫТА (заход 1, порция 3.7). Общее устройство: ../../roll-fx/forms.js.
//
// СЦЕНАРИИ
//  дыхание дрейка — у руки, что бросила кубики, встаёт дрейк, набирает воздух и дышит им вслед: струя держится за кубиками, пока они
//    катятся, и на каждом ударе расплёскивается тем, что у него внутри (огонь, холод, молния, кислота, яд). Вид
//    урона игрок не назвал — дышит тем, какой у него дрейк. Захлопнул пасть, соскочил.
//  убийца врагов: к атаке — кубик уже лежит, числа не хватает; из-за края сверху слева прилетает тяжёлая стрела, бьёт ему под ребро и
//    доворачивает; прибавка вошла от удара.
//  охотничья ярость: новая атака сразу после промаха — за летящим к20 гонится его чёрная тень, и там, куда он упал, крест-накрест два когтя.

import { clamp, inn, mix, out, both, part, rnd } from '../kit.js';
import { lately } from '../live.js';
import { blade } from '../../roll-fx/draw.js';
import { carry, mid } from '../../roll-fx/forms.js';
import { MATTER } from '../../roll-fx/matter.js';
import { DRAKE, drake, shaft } from './ranger-draw.js';

/** @typedef {import('../../roll-fx/forms.js').Cast} Cast */
/** @typedef {import('../../roll-fx/stage.js').Fx} Fx */
/** @typedef {import('../../roll-fx/stage.js').Seen} Seen */
/** @typedef {[number, number]} P */

/** @type {Record<string, (c: Cast) => void>} */
export const FORMS = {
  'ranger-breath'(c) {
    const { S, m, dice, from } = c, C = DRAKE[m] || DRAKE.fire, s = clamp(S.w * .18, 56, 86), gas = m === 'fire' || m === 'elec', p0 = mid(dice), f = p0.x < from.x - 30 ? -1 : 1, X = clamp(from.x - f * s * 1.1, s * 1.5, S.w - s * 1.5), Y = Math.min(from.y + 4, S.h - 8);
    carry(c, { trail: .5, hit: .75 }); let end = -1, mouth = /** @type {P} */ ([X, Y]); c.on.push((h) => { end = S.now; S.hop(h.x, h.y, 1.2); S.tray?.thud?.(.7); });
    S.run((t, dt) => {
      if (end < 0 && t > 3000) return false;
      const u = end < 0 ? 0 : S.now - end, up = out(part(t, 0, 110), 2), off = inn(part(u, 330, 560), 1.8), jaw = Math.min(1, part(t, 30, 120)) * (1 - both(part(u, 230, 320))); if (off >= 1) return false;
      const p = mid(dice), shake = jaw * Math.sin(t / 9) * 1.2;
      mouth = drake(S.hi, X + shake, Y + (1 - up) * s * 1.2 + off * s * 2, s, C, { f, wing: .35 + .5 * jaw + .1 * Math.sin(t / 40), jaw, look: clamp((mouth[1] - p.y) / Math.max(60, Math.abs(p.x - mouth[0]) + 60), -.2, 1.1), wag: t / 120 });
      if (jaw > .3) { // струя: частицы рождаются по времени и долетают ровно до кубиков
        const dx = p.x - mouth[0], dy = p.y - mouth[1], D = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx); S.light(S.lo, mouth[0], mouth[1], s * 1.3, .55 * jaw, MATTER[m]?.rgb || '255, 220, 170');
        for (let i = Math.ceil(190 * dt * jaw); i--;) { const b = a + rnd(-1, 1) * rnd(0, .3), life = rnd(.22, .4), v = D / life * 1.35; S.puff(m, mouth[0], mouth[1], Math.cos(b) * v, Math.sin(b) * v, s * .1, rnd(20, 40) * clamp(D / 260, .6, 1.2), life, { add: gas, lo: i % 3 === 0, drag: 1.4 }); }
        for (let i = Math.ceil(60 * dt * jaw); i--;) { const b = a + rnd(-.2, .2), v = rnd(500, 1000); S.spark(mouth[0], mouth[1], Math.cos(b) * v, Math.sin(b) * v, m, { life: rnd(.2, .45), fall: 90 }); }
      }
      return undefined;
    });
  },
};
/** @type {Record<string, import('../../roll-fx/book.js').Line>} */
export const BOOK = { 'drakes-breath': ['ranger-breath', { m: (/** @type {string[]} */ on) => on.map((x) => x.match(/^drake\d+-(\w+)$/)?.[1]).find(Boolean) || 'fire' }] };

/** Прибавка без кости: что прилетает к лежащему к20. @type {Record<string, (S: Fx, d: Seen) => void>} */
export const GIFTS = {
  'foe-slayer'(S, d) {
    const T = 210, a = .72, C = Math.cos(a), D = Math.sin(a), far = Math.min(d.x, d.y) + 260; let hit = false;
    S.run((t) => {
      const u = t - T; if (u > 620) return false;
      const q = part(t, 0, T), k = (1 - q) * far, jar = u > 0 ? Math.exp(-u / 80) * Math.sin(u / 10) * .13 : 0, x = d.x - C * (d.r * .92 + k), y = d.y - D * (d.r * .92 + k), gone = part(u, 380, 620), g = S.hi;
      if (u < 0) blade(g, (z) => [x - C * (1 - z) * 170, y - D * (1 - z) * 170], 0, .98, 11, 'rgba(255, 232, 170, .7)');
      if (!hit && u >= 0) { hit = true; if (d.die.state === 'rest') S.tray?.bump?.(d.die, { h: 13, turn: .5, dx: C * 9, dy: -D * 9 }); S.hop(d.x, d.y, 1.2); S.tray?.thud?.(.6, C * .5, -D * .5); for (let i = 34; i--;) { const b = a + rnd(-.9, .9) + (i % 3 ? 0 : Math.PI), v = rnd(80, 520); S.spark(d.x - C * d.r * .7, d.y - D * d.r * .7, Math.cos(b) * v, Math.sin(b) * v, 'gold', { life: rnd(.25, .6) }); } }
      // выпала: на кубике следа нет
      g.save(); g.translate(x + gone * -30 * C, y - Math.sin(gone * Math.PI) * 16 + gone * gone * 110); g.rotate(a + jar + gone * 1.4); g.globalAlpha = 1 - part(gone, .6, 1); shaft(g, 92, 6.4); g.restore();
      return undefined;
    });
  },
};
/** Новая атака сразу после «Охотничьей ярости»: у к20 своя тень и два когтя. @param {Fx} S @param {{e: any, dice: Seen[]}} o */
export function deed(S, { e, dice }) {
  if (e.kind !== 'attack' || lately(1)?.act !== 'stalkers-flurry') return undefined;
  const d = dice[Math.max(0, (e.dice || []).findIndex((/** @type {any} */ x) => !x.off))] || dice[0]; if (!d) return undefined;
  /** @type {P[]} */ const way = [];
  S.run((t) => {
    if (d.hits || t > 3000) return false; way.push([d.x, d.y]); if (way.length > 16) way.shift(); if (way.length < 6) return undefined;
    const g = S.lo; for (let i = way.length - 5; i > 0; i -= 3) { const [x, y] = way[i], r = d.r * mix(.55, 1.02, i / way.length); g.globalAlpha = .34 + .4 * i / way.length; g.beginPath(); for (let j = 0; j < 6; j++) g.lineTo(x + Math.cos(j / 6 * 6.283 + t / 60) * r, y + Math.sin(j / 6 * 6.283 + t / 60) * r); g.closePath(); g.fillStyle = '#1a1030'; g.fill(); g.strokeStyle = '#8f6fd6'; g.lineWidth = 1.6; g.stroke(); } g.globalAlpha = 1; return undefined;
  });
  return () => {
    S.hop(d.x, d.y, 1.1); S.tray?.thud?.(.6); const x = d.x, y = d.y, L = d.r * 2.5;
    S.run((t) => { if (t > 420) return false; for (const s of [-1, 1]) { const t0 = s > 0 ? 110 : 0, c = out(part(t, t0, t0 + 90), 1.8), o = part(t, t0 + 130, t0 + 300); if (c <= 0 || o >= 1) continue; const at = (/** @type {number} */ u) => /** @type {P} */ ([x + s * mix(-L, L, u), y + mix(-L, L, u) * .8 + Math.sin(u * Math.PI) * -14]); for (const [w, col] of /** @type {[number, string][]} */ ([[17, '#b48cff'], [11.5, '#120b22']])) blade(S.hi, at, o * .98, Math.max(o, c * .99), w, col); } return undefined; });
    for (let i = 26; i--;) { const a = rnd(0, 6.283), v = rnd(80, 420); S.spark(x, y, Math.cos(a) * v, Math.sin(a) * v, i % 2 ? 'psy' : 'steel', { life: rnd(.2, .5) }); }
  };
}
