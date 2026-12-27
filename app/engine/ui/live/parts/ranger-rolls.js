// БРОСКИ СЛЕДОПЫТА (заход 1, порция 3.7). Общее устройство: ../../roll-fx/forms.js.
//
// СЦЕНАРИИ
//  дыхание дрейка — у руки, что бросила кубики, встаёт дрейк, набирает воздух и дышит им вслед: струя держится за кубиками, пока они
//    катятся, и на каждом ударе расплёскивается тем, что у него внутри (огонь, холод, молния, кислота, яд). Вид
//    урона игрок не назвал — дышит тем, какой у него дрейк. Захлопнул пасть, соскочил.
//  убийца врагов: к атаке — кубик уже лежит, числа не хватает; из-за края сверху слева прилетает тяжёлая стрела, бьёт ему под ребро и
//    доворачивает; прибавка вошла от удара.
//  убийца врагов: к урону — та же стрела вошла в кубик урона неглубоко и дрожит; второй удар вгоняет её насквозь, и она уходит за
//    край вниз и вправо, оставив на миг жаркие трещины.
//  угроза из засады: атака из темноты — за кубиком несутся два жёлтых глаза, он упал, и по нему прошли три чёрных когтя.
//  охотничья ярость: новая атака сразу после промаха — за летящим к20 гонится его чёрная тень, и там, куда он упал, крест-накрест два когтя.

import { clamp, inn, mix, out, both, part, rnd } from '../kit.js';
import { lately } from '../live.js';
import { blade } from '../../roll-fx/draw.js';
import { carry, mid } from '../../roll-fx/forms.js';
import { MATTER } from '../../roll-fx/matter.js';
import { alive, spot } from '../alive.js';
import { TRY } from './beast-try.js';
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
    // образцы: а — никого не видно, дышит из-за края стола; б — дракон из звёздных линий
    if (TRY.v === 'a' || TRY.v === 'b') {
      const rgb = { fire: '255, 150, 70', cold: '170, 220, 255', elec: '130, 170, 255', acid: '196, 240, 90', poi: '130, 214, 120' }[m] || '255, 150, 70', z = clamp(S.w * .0015, .56, .78), B = TRY.v === 'b', bx = clamp(from.x - f * 96 * z, 150 * z, S.w - 150 * z), by = Math.min(from.y - 8, S.h - 24), hot = m === 'fire' || m === 'elec';
      S.run((t, dt) => {
        if (end < 0 && t > 3400) return false;
        const u = end < 0 ? 0 : S.now - end, up = out(part(t, 0, 240), 2), off = inn(part(u, B ? 330 : 700, B ? 760 : 1150), 1.6); if (off >= 1) return false;
        const jaw = both(part(t, 90, 260)) * (1 - both(part(u, B ? 260 : 420, B ? 400 : 600))), p = mid(dice), shake = jaw * Math.sin(t / 10), y = by + (1 - up) * 190 * z + off * 260 * z, edge = Math.min(from.y, S.h) + 6;
        const at = B ? spot('drake', [456, 104], bx, y, z, f) : /** @type {P} */ ([from.x, edge]), dx = p.x - at[0], dy = p.y - at[1], D = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx);
        if (B) { S.light(S.lo, bx + f * 60 * z, y - 90 * z, 210 * z, .3 * up * (1 - off), rgb); alive(S.hi, 'drake', bx + shake, y, z, { f, look: rgb, glow: [rgb, 12], a: up * (1 - part(off, .5, 1)), turn: clamp(-Math.atan2(-dy, Math.abs(dx)) * .3, -.4, .2), bend: { jaw: -.42 * (1 - jaw) + .03 * shake, head: -.12 * jaw + .02 * shake, wing: .16 * Math.sin(t / 130) } }); alive(S.hi, 'drake', bx + shake, y, z, { f, look: '255, 255, 255', a: .5 * up * (1 - off), turn: clamp(-Math.atan2(-dy, Math.abs(dx)) * .3, -.4, .2), bend: { jaw: -.42 * (1 - jaw) + .03 * shake, head: -.12 * jaw + .02 * shake, wing: .16 * Math.sin(t / 130) } }); }
        else { // горло за краем накалилось: свет из-под стола, жар дрожит, искры тянет к нему, потом выдох
          const glow = up * (1 - part(u, 420, 900)); S.light(S.lo, at[0], edge + 26, 250, .6 * glow, rgb); S.light(S.hi, at[0], edge + 8, 120, .55 * glow * (.85 + .15 * Math.sin(t / 24)), rgb);
          if (t < 170) for (let i = Math.ceil(160 * dt); i--;) { const b = rnd(-Math.PI, 0), r = rnd(60, 150); S.spark(at[0] + Math.cos(b) * r, edge + Math.sin(b) * r, -Math.cos(b) * r * 5, -Math.sin(b) * r * 5, m, { life: .18, fall: 0 }); }
        }
        if (jaw > .3 && (B || t > 170)) {
          S.light(S.lo, at[0], at[1], 110, .5 * jaw, rgb);
          for (let i = Math.ceil((B ? 170 : 230) * dt * jaw); i--;) { const b = a + rnd(-1, 1) * rnd(0, B ? .28 : .2), life = rnd(.24, .42), v = D / life * 1.35, o = B ? 0 : rnd(-22, 22); S.puff(m, at[0] - Math.sin(a) * o, at[1] + Math.cos(a) * o, Math.cos(b) * v, Math.sin(b) * v, B ? 7 : 12, rnd(22, 44) * clamp(D / 260, .6, 1.2), life, { add: hot, lo: i % 3 === 0, drag: 1.4 }); }
          for (let i = Math.ceil(60 * dt * jaw); i--;) { const b = a + rnd(-.2, .2), v = rnd(500, 1000); S.spark(at[0], at[1], Math.cos(b) * v, Math.sin(b) * v, m, { life: rnd(.2, .45), fall: 90 }); }
        }
        return undefined;
      });
      return;
    }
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

/** Прибавка без кости: что прилетает к лежащему кубику. @type {Record<string, (S: Fx, d: Seen) => void>} */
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
  'foe-slayer-dmg'(S, d) {
    const T = 190, GO = 430, a = .72, C = Math.cos(a), D = Math.sin(a), X = d.x, Y = d.y, far = Math.min(X, Y) + 260, burst = (/** @type {number} */ n, /** @type {number} */ v0, /** @type {number} */ wide) => { for (let i = n; i--;) { const b = a + rnd(-wide, wide), v = rnd(90, v0); S.spark(X, Y, Math.cos(b) * v, Math.sin(b) * v, i % 3 ? 'gold' : 'fire', { life: rnd(.25, .6), fall: 200 }); } };
    const rays = Array.from({ length: 7 }, (_, i) => { const b = a + (i - 3) * .8 + rnd(-.2, .2), L = d.r * rnd(1.5, 2.4); return [Math.cos(b) * L, Math.sin(b) * L]; });
    let hit = false, through = false;
    S.run((t) => {
      if (t > 900) return false;
      const g = S.hi, u = t - GO, back = (1 - part(t, 0, T)) * far, jar = t > T && u < 0 ? Math.exp(-(t - T) / 90) * Math.sin(t / 10) * .14 : 0, deep = u < 0 ? -d.r * .95 - 16 * both(part(t, GO - 150, GO - 40)) * (1 - part(t, GO - 40, GO)) : -d.r * .95 + u * 3.4;
      if (!hit && t >= T) { hit = true; if (d.die.state === 'rest') S.tray?.bump?.(d.die, { h: 6, dx: C * 4, dy: -D * 4 }); S.tray?.thud?.(.35, C * .4, -D * .4); burst(12, 260, 3.1); }
      if (!through && u >= 0) { through = true; if (d.die.state === 'rest') S.tray?.bump?.(d.die, { h: 16, turn: 1, dx: C * 6, dy: -D * 6 }); S.hop(X, Y, 1.4); S.tray?.thud?.(.85, C * .6, -D * .6); burst(40, 620, .7); }
      if (u > 0 && u < 340) { const q = out(part(u, 0, 90), 2), o = part(u, 130, 340); for (const [x, y] of rays) for (const [w, col] of /** @type {[number, string][]} */ ([[7, 'rgba(38, 14, 10, .85)'], [3.4, '#ffb45e']])) blade(g, (z) => [X + x * z, Y + y * z], o * .98, Math.max(o, q * .99), w, col); }
      const x = X + C * (deep - back), y = Y + D * (deep - back); if (x > S.w + 220 || y > S.h + 220) return undefined;
      if (t < T || u > 0) blade(g, (z) => [x - C * (1 - z) * 190, y - D * (1 - z) * 190], 0, .98, u > 0 ? 14 : 11, 'rgba(255, 232, 170, .7)');
      g.save(); g.translate(x, y); g.rotate(a + jar); shaft(g, 92, 6.4); g.restore();
      return undefined;
    });
  },
};
/** Глаза из темноты: гонятся за к20, ударили, закрылись. @param {Fx} S @param {Seen} d */
function ambush(S, d) {
  let x = d.x, y = d.y + 90, a = -1.57;
  const eyes = (/** @type {CanvasRenderingContext2D} */ g, /** @type {number} */ open, /** @type {number} */ k) => { for (const e of [-1, 1]) { g.save(); g.translate(x, y); g.rotate(a + 1.57); g.translate(e * d.r * .62 * k, 0); g.rotate(e * -.28); g.beginPath(); g.moveTo(-d.r * .42 * k, 0); g.quadraticCurveTo(0, -d.r * .34 * open * k, d.r * .42 * k, 0); g.quadraticCurveTo(0, d.r * .3 * open * k, -d.r * .42 * k, 0); g.closePath(); g.fillStyle = '#ffd257'; g.strokeStyle = '#120b22'; g.lineWidth = 3; g.stroke(); g.fill(); g.beginPath(); g.ellipse(0, 0, d.r * .07 * k, d.r * .24 * open * k, 0, 0, 6.283); g.fillStyle = '#120b22'; g.fill(); g.restore(); } };
  S.run((t, dt) => {
    if (d.hits || t > 3000) return false;
    const dx = d.x - x, dy = d.y - y, D = Math.hypot(dx, dy) || 1, gap = d.r * 2.1, q = 1 - Math.exp(-dt * 9); if (D > gap) { x += dx / D * (D - gap) * q; y += dy / D * (D - gap) * q; } a = Math.atan2(dy, dx);
    for (let i = Math.ceil(50 * dt); i--;) S.puff('necro', x + rnd(-14, 14), y + rnd(-8, 8), rnd(-20, 20), rnd(-20, 20), d.r * .7, d.r * 1.3, rnd(.2, .4), { lo: true, a: .7 });
    eyes(S.hi, out(part(t, 60, 200)), 1); return undefined;
  });
  let done = false;
  return () => {
    // бьют один раз, в первый удар о лист; дальше следы когтей едут вместе с кубиком
    if (done) return; done = true;
    S.hop(d.x, d.y, 1.2); S.tray?.thud?.(.7); const X = d.x, Y = d.y, C = Math.cos(a), D = Math.sin(a), L = d.r * 2.6;
    S.run((t) => { if (t > 460) return false; if (t < 170) eyes(S.hi, 1 - part(t, 90, 170), 1 + .3 * part(t, 0, 90)); for (const s of [-1, 0, 1]) { const t0 = (s + 1) * 28, c = out(part(t, t0, t0 + 100), 1.8), o = part(t, t0 + 150, t0 + 340); if (c <= 0 || o >= 1) continue; const at = (/** @type {number} */ u) => /** @type {P} */ ([d.x + C * mix(-L, L, u) - D * (s * d.r * .62 + Math.sin(u * Math.PI) * 12), d.y + D * mix(-L, L, u) + C * (s * d.r * .62 + Math.sin(u * Math.PI) * 12)]); for (const [w, col] of /** @type {[number, string][]} */ ([[15, '#b48cff'], [10, '#0d0818']])) blade(S.hi, at, o * .98, Math.max(o, c * .99), w, col); } return undefined; });
    for (let i = 26; i--;) { const b = a + rnd(-.8, .8), v = rnd(80, 460); S.spark(X, Y, Math.cos(b) * v, Math.sin(b) * v, i % 2 ? 'psy' : 'steel', { life: rnd(.2, .5) }); }
  };
}
/** Новая атака сразу после «Охотничьей ярости»: у к20 своя тень и два когтя. @param {Fx} S @param {{e: any, dice: Seen[]}} o */
export function deed(S, { e, dice }) {
  const was = lately(1)?.act, by = e.kind !== 'attack' ? '' : was === 'dread-ambusher' ? 'ambush' : was === 'stalkers-flurry' ? 'flurry' : ''; if (!by) return undefined;
  const d = dice[Math.max(0, (e.dice || []).findIndex((/** @type {any} */ x) => !x.off))] || dice[0]; if (!d) return undefined;
  if (by === 'ambush') return ambush(S, d);
  /** @type {P[]} */ const way = [];
  S.run((t) => {
    if (d.hits || t > 3000) return false; way.push([d.x, d.y]); if (way.length > 16) way.shift(); if (way.length < 6) return undefined;
    const g = S.lo; for (let i = way.length - 5; i > 0; i -= 3) { const [x, y] = way[i], r = d.r * mix(.55, 1.02, i / way.length); g.globalAlpha = .34 + .4 * i / way.length; g.beginPath(); for (let j = 0; j < 6; j++) g.lineTo(x + Math.cos(j / 6 * 6.283 + t / 60) * r, y + Math.sin(j / 6 * 6.283 + t / 60) * r); g.closePath(); g.fillStyle = '#1a1030'; g.fill(); g.strokeStyle = '#8f6fd6'; g.lineWidth = 1.6; g.stroke(); } g.globalAlpha = 1; return undefined;
  });
  let done = false;
  return () => {
    if (done) return; done = true;
    S.hop(d.x, d.y, 1.1); S.tray?.thud?.(.6); const x = d.x, y = d.y, L = d.r * 2.5;
    S.run((t) => { if (t > 420) return false; for (const s of [-1, 1]) { const t0 = s > 0 ? 110 : 0, c = out(part(t, t0, t0 + 90), 1.8), o = part(t, t0 + 130, t0 + 300); if (c <= 0 || o >= 1) continue; const at = (/** @type {number} */ u) => /** @type {P} */ ([x + s * mix(-L, L, u), y + mix(-L, L, u) * .8 + Math.sin(u * Math.PI) * -14]); for (const [w, col] of /** @type {[number, string][]} */ ([[17, '#b48cff'], [11.5, '#120b22']])) blade(S.hi, at, o * .98, Math.max(o, c * .99), w, col); } return undefined; });
    for (let i = 26; i--;) { const a = rnd(0, 6.283), v = rnd(80, 420); S.spark(x, y, Math.cos(a) * v, Math.sin(a) * v, i % 2 ? 'psy' : 'steel', { life: rnd(.2, .5) }); }
  };
}
