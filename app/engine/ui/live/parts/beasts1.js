// ГОСТИ ЗАХОДА 1 БЕЗ РИСУНКОВ ЗВЕРЕЙ (Алексей 2026-12-27: «придумывать так, чтобы без рисунков этих животных»). Как видно того,
// кого не видно: trace.js. Дракон из звёздных линий: ../star-dragon.js. Медведь, ястреб и волк одобрены на странице образцов.
//
// СЦЕНАРИИ (причина, носитель, контакт, материал, последствие, возврат)
//  дух единорога — подошёл на копытах из света, постоял, коснулся ближней плитки кончиком рога: там загорелась точка, и свет побежал по
//    щелям, обводя всех по очереди. Следы погасли последними.
//  помощь ястреба — свист, когти взяли соседнюю за край, два рывка: она открылась. Упала, перья догоняют.
//  дрейк — искры стихии из плитки собираются в созвездие дракона; взмах, первый выдох, нырок домой.
//  сказ о мудром звере — на край сели тяжёлые когти; плитка наклонила голову в одну сторону, в другую и медленно повернулась вверх
//    ногами, как голова совы; вернулась. Воздух с двух сторон обнял её, осталось перо.

import { part, mix, both, rnd, clamp } from '../kit.js';
import { coat, foe } from '../holds/first.js';
import { card } from '../ways.js';
import { often, timed, times } from './circle1-draw.js';
import { hold, hump, visit, weigh } from './trace.js';
import { dragonRise } from '../star-dragon.js';

/** @typedef {import('../ways.js').Way} Way */
/** @typedef {import('../holds/world.js').Tile} Tile */
const TAU = Math.PI * 2;
/** @type {Way} */
export const unicornSpirit = timed((w) => {
  const V = visit(w), { F, lo, hi: g, me, k } = w, RGB = '206, 190, 255', way = V.road(2), T1 = 100 + way.length * 300, TIP = 1560;
  const tx = me.x + V.side * (me.w * .5 + 12 * k), ty = me.y, p = V.all.slice().sort((a, b) => Math.hypot(a.x - tx, a.y - ty) - Math.hypot(b.x - tx, b.y - ty))[0] || me, hx = clamp(tx, p.l + 8, p.l + p.w - 8), hy = clamp(ty, p.t + 6, p.t + p.h - 6);
  V.walk('hoof', way, 100, 300, { rgb: RGB, last: me, stay: 1500, m: 'rad' });
  for (const s of [-1, 1]) V.step('hoof', me, s * .34, s * .2, V.side * .5, T1 + (s > 0 ? 130 : 0), 2700 - T1, { rgb: RGB }); V.stand(T1, 2760, .7);
  V.breath(T1 + 380, me.x + V.side * me.w * .3, me.t - 26 * k, V.side, 1.4);
  // рог опускается: видно только его кончик
  V.show(TIP - 520, TIP + 700, (_, t) => { const q = both(part(t, TIP - 520, TIP)), a = Math.min(1, q * 3) * (1 - part(t, TIP + 260, TIP + 700)), x = mix(me.x + V.side * me.w * .2, hx, q), y = mix(me.t - 74 * k, hy, q), hit = hump(t, TIP - 30, TIP + 420); F.light(g, x, y, (20 + 26 * hit) * k, a * .9, '255, 246, 226'); g.globalAlpha = a; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, (2.4 + 1.8 * hit) * k, 0, TAU); g.fill(); if (often(.7)) F.spark(x, y, rnd(-24, 24), rnd(-10, 40), 'mana', { fall: 10, life: rnd(.4, .8) }); });
  V.nudge(TIP, p, V.side, .5); V.at(TIP, () => V.burst(hx, hy, 26, 'mana', 210));
  const wave = w.list.filter(card).map((q) => ({ q, d: Math.hypot(q.x - hx, q.y - hy) })), Z = 1.15 / w.f;
  for (const { q, d } of wave) V.push(q, TIP + d * Z, 460, (u) => ({ y: -4 * Math.sin(u * Math.PI), sx: .02 * Math.sin(u * Math.PI), sy: .02 * Math.sin(u * Math.PI), b: .28 * Math.sin(u * Math.PI) }));
  V.show(TIP, 3200, (_, t) => w.gaps(lo, () => { for (const { q, d } of wave) { const a = both(part(t, TIP + d * Z - 40, TIP + d * Z + 90)) * (1 - both(part(t, TIP + d * Z + 420, TIP + d * Z + 860))); if (a <= 0) continue; lo.globalAlpha = a; coat(lo, () => { lo.beginPath(); lo.roundRect(q.l - 2, q.t - 2, q.w + 4, q.h + 4, 11); }, [[8, 'rgba(196, 180, 255, .3)'], [3.6, 'rgba(206, 192, 255, .85)'], [1.4, '#ffffff']]); } lo.globalAlpha = 1; }));
  return V.play(3260);
});

/** @type {Way} */
export const hawkHelp = timed((w) => { const V = visit(w), p = foe(w, 140), d = p.x < w.view.x ? 1 : -1; V.push(w.me, 0, 420, (q) => ({ sy: -.06 * Math.sin(q * Math.PI), y: 3 * Math.sin(q * Math.PI) })); V.dive(520, p, -d * 90); V.grip(520, 1500, p, d); V.haul([660, 980], 1360, p, 30, d * 26 * w.k); V.push(p, 700, 800, (q) => ({ b: .3 * Math.sin(q * Math.PI) })); V.plumes(820, 4, p); return V.play(2300); });

/** Дрейк: он живёт в «Призванных», а если зовут из его портрета, то в портрете. @param {(o: any) => string} kindOf @returns {Way} */
export const drakeOf = (kindOf) => timed((w) => { const V = visit(w); return V.play(dragonRise(w, V, { m: kindOf(w.opts) })); });

/** @type {Way} */
export const wiseBeast = timed((w) => {
  const V = visit(w), { F, hi: g, me, k } = w, SIT = 420, TILT = [760, 1120], TURN = [1240, 2020], HUG = [2160, 2520], OFF = 2700;
  V.dive(SIT, me, V.side * 60); V.push(me, SIT, OFF - SIT, (_, u) => ({ y: (6 * weigh(u) + 3 * hold(u, 0, 160, OFF - SIT - 160, OFF - SIT)) * k }));
  V.show(SIT, OFF + 300, (_, t) => { const a = part(t, SIT, SIT + 60) * (1 - both(part(t, OFF, OFF + 300))) * (1 - both(part(t, TURN[0] - 60, TURN[0] + 60)) * (1 - both(part(t, TURN[1] - 60, TURN[1] + 40)))); if (a <= 0) return; V.on(me, t, () => { g.globalAlpha = a; g.lineCap = 'round'; for (const m of [-1, 1]) for (const j of [-1, 0, 1]) { const x = (m * 24 + j * 8) * k, y = -me.h / 2 - 2; for (const [W, c] of /** @type {[number, string][]} */ ([[6, '#241a14'], [3.4, '#e6c78e']])) { g.strokeStyle = c; g.lineWidth = W * k * .8; g.beginPath(); g.moveTo(x - j * 2 * k, y - 4 * k); g.quadraticCurveTo(x + j * 1.5 * k, y - 1 * k, x + j * 2 * k, y + 10 * k); g.stroke(); } } }, false); });
  V.at(SIT, () => V.dust(me.x, me.t, 60 * k, 8)); V.wave(SIT, { x: me.x, y: me.t }, 6, [me]);
  // голова совы: в одну сторону, в другую, и совсем вокруг
  V.push(me, TILT[0] - 100, TURN[1] + 200 - TILT[0], (_, u) => { const t = u + TILT[0] - 100, a = 17 * both(part(t, TILT[0] - 100, TILT[0] + 60)) - 34 * both(part(t, TILT[1] - 140, TILT[1])), b = 197 * both(part(t, TURN[0], TURN[0] + 330)) - 180 * both(part(t, TURN[1] - 330, TURN[1])); return { r: a + b, sx: -.1 * hump(t, TURN[0], TURN[1]), sy: -.1 * hump(t, TURN[0], TURN[1]) }; });
  // крылья: воздух с двух сторон сходится к плитке
  V.show(HUG[0], HUG[1], (q) => { for (const s of [-1, 1]) for (let i = times(3.4); i--;) { const a = rnd(-1.1, 1.1), R = mix(me.w * .5 + 96 * k, me.w * .5 + 12 * k, both(q)); F.puff('fog', me.x + s * R * Math.cos(a * .5), me.y + Math.sin(a) * (me.h * .8 + 26 * k), -s * rnd(60, 190), rnd(-16, 16), 5 * k, rnd(13, 22) * k, rnd(.35, .55), { a: .32 }); } });
  for (const p of V.all) { const d = V.dist(p); if (d < 230 * k) V.push(p, HUG[0], 760, (q) => ({ x: (me.x - p.x) / d * 7 * Math.sin(q * Math.PI) * k, y: (me.y - p.y) / d * 7 * Math.sin(q * Math.PI) * k })); }
  V.push(me, HUG[0] + 180, 520, (q) => ({ sx: -.05 * Math.sin(q * Math.PI), sy: .05 * Math.sin(q * Math.PI), b: .25 * Math.sin(q * Math.PI) }));
  V.flap(OFF, me, .8); V.plumes(OFF, 1); return V.play(3500);
});
