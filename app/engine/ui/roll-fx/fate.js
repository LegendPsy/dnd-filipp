// ЭФФЕКТЫ В ПОЛЕ БРОСКА: что решил сам бросок. Двадцатка и единица, преимущество, прибавки, спасбросок от смерти, концентрация,
// инициатива. Всё начинается, когда кубик уже лёг и число видно: эффект объясняет итог, а не опережает его.

import { clamp, inn, mix, out, part, rnd } from '../live/kit.js';
import { blade, crack, trace } from './draw.js';
import { giftOf, glow, join } from './change.js';
import { fan, GLASS, MATTER } from './matter.js';
import { revive, shine } from './joy.js';

/** @typedef {import('./stage.js').Fx} Fx */
/** @typedef {import('./stage.js').Seen} Seen */
const TAU = Math.PI * 2;
const D20 = new Set(['attack', 'check', 'skill', 'save', 'init', 'death', 'conc', 'tool', 'd20']);

export const FATE = {
  /**
   * @param {Fx} S @param {{rolls: any[], dice: Seen[][], leads?: Map<any, string | undefined>, fresh: Set<any>, why: string, gifts?: Record<string, (S: Fx, d: Seen) => void>}} o fresh — кубики, что упали только что; leads — чья кость прибавки
   *   играет у этого броска (lead.js); пусто — кость добавили уже к лежащему броску, и она играет сама
   */
  land(S, { rolls, dice, leads, fresh, why, gifts }) {
    rolls.forEach((e, i) => {
      // урон: число прибавили без кости, кубики лежат — свой рисунок умения бьёт в первый
      if (!D20.has(e.kind)) { const d = dice[i]?.[0]; if (!i && d && why && gifts?.[why] && !fresh.size) S.when(60, () => gifts[why](S, d)); return; }
      const all = dice[i] || [], n = (e.dice || []).length, own = all.slice(0, n), plus = all.slice(n), on = own.find((_, k) => !e.dice[k].off) || own[0];
      if (!on) return;
      const now = fresh.has(on.die);
      // прибавки отдают себя к20 по очереди; из брошенных вместе с ним — только кости первого усиления
      let wait = 90;
      (e.plus || []).filter((/** @type {any} */ p) => p.d).forEach((/** @type {any} */ p, /** @type {number} */ k) => { const d = plus[k]; if (!d || !fresh.has(d.die) || (leads?.has(e) && leads.get(e) !== String(p.of || ''))) return; S.when(wait, () => join(S, d, on, giftOf(String(p.of || ''), !!p.neg))); wait += 260; });
      // число пришло без кости («+10 Направленный удар»): само падает в к20
      if (why && !now && gifts?.[why]) S.when(60, () => gifts[why](S, on));
      else if (why && !now && !plus.some((d) => fresh.has(d.die))) { const f = giftOf(why), src = /** @type {Seen} */ ({ ...on, x: S.w / 2, y: S.h - 60 }); S.when(60, () => join(S, src, on, f)); }
      const off = own.find((d, k) => e.dice[k].off && fresh.has(d.die));
      if (off && own.length > 1) S.when(60, () => shove(S, on, off, e));
      if (!now) return;
      if (e.kind === 'death') { death(S, on, e); return; }
      if (e.crit) S.when(190, () => twenty(S, on));
      else if (e.fumble) one(S, on);
      else if (e.kind === 'conc') hold(S, on, e.ok);
      else if (e.kind === 'init') draw(S, on);
    });
  },
};
/** ДВА К20. Взятый кубик подскакивает, второй от его удара отъезжает на ребро и гаснет. @param {Fx} S @param {Seen} on @param {Seen} off @param {any} e */
function shove(S, on, off, e) {
  const a = Math.atan2(off.y - on.y, off.x - on.x), bad = (e.adv || 0) < 0;
  if (on.die.state === 'rest') S.tray?.bump?.(on.die, { h: 11, dx: Math.cos(a) * 9, dy: -Math.sin(a) * 9 });
  S.when(110, () => { if (off.die.state === 'rest') S.tray?.bump?.(off.die, { h: 5, turn: .42, dx: Math.cos(a) * 7, dy: -Math.sin(a) * 7 }); S.hop(on.x, on.y, .8); const x = off.x - Math.cos(a) * off.r, y = off.y - Math.sin(a) * off.r; for (let i = 14; i--;) { const v = fan({ x: Math.cos(a), y: Math.sin(a) }, 1.2, 60, 300); S.spark(x, y, v.x, v.y, bad ? 'blood' : 'gold', { life: rnd(.2, .5) }); } for (let i = 5; i--;) { const v = fan({ x: Math.cos(a), y: Math.sin(a) }, 1, 40, 130); S.puff('dust', x, y, v.x, v.y, 6, 18, rnd(.3, .5), { lo: true, a: .6 }); } });
}
/** ДВАДЦАТКА. Число ударило о лист, и от этого удара из-под кубика бьёт золото, искры встают столбом (трещину под ним Алексей убрал 2026-12-26). @param {Fx} S @param {Seen} d */
function twenty(S, d) {
  if (d.die.state === 'rest') S.tray?.bump?.(d.die, { h: 20, turn: 0 });
  for (let i = 46; i--;) { const a = -Math.PI / 2 + rnd(-1.5, 1.5), v = rnd(140, 720); S.spark(d.x + rnd(-d.r, d.r) * .7, d.y + rnd(-d.r, d.r) * .5, Math.cos(a) * v, Math.sin(a) * v, 'gold', { life: rnd(.4, 1.05), fall: 760 }); }
  for (let i = 8; i--;) S.puff('rad', d.x + rnd(-d.r, d.r), d.y + rnd(-6, 6), rnd(-60, 60), -rnd(60, 200), 8, rnd(18, 30), rnd(.25, .45), { add: true, lo: true });
  shine(S, d);
}
/** ЕДИНИЦА. Кубик лёг, и по нему прошла трещина: сыплется крошка, он оседает набок, пыль. @param {Fx} S @param {Seen} d */
function one(S, d) {
  S.when(40, () => {
    if (d.die.state === 'rest') S.tray?.bump?.(d.die, { h: 2, turn: -.24, dur: .34, dx: -3 });
    S.run((t) => { if (t > 900 || d.die.state === 'out') { S.tray?.skin?.(d.die, null); return false; } const q = Math.min(1, t / 60) * (1 - part(t, 480, 900)); S.tray?.skin?.(d.die, { a: [.3, .24, .24], b: [.55, .12, .08], p: 1, k: .55 * q, g: .5 * q }); return undefined; });
    const bits = S.tray?.crumb?.() || ['#c9b4dc', '#6d5a86', '']; // крошится то, из чего кубик
    for (let i = 13; i--;) { const v = fan({ x: 0, y: 1 }, 2.2, 30, 170); S.shard(d.x + rnd(-d.r, d.r) * .7, d.y + rnd(0, d.r) * .7, v.x, v.y, rnd(1.6, 4), bits, { vz: rnd(60, 240) }); }
    for (let i = 8; i--;) S.puff('dust', d.x + rnd(-d.r, d.r), d.y + d.r * .8, rnd(-90, 90), rnd(-20, 40), 7, rnd(18, 28), rnd(.4, .7), { lo: true, a: .7 });
    crack(S, d.x, d.y + d.r * .5, { n: 5, len: d.r * 1.5, ms: 760, rgb: '226, 120, 108', w: 1.2 });
  });
}
/** СПАСБРОСОК ОТ СМЕРТИ. Удался: под кубиком стукнуло сердце, два удара. Провал: свет вокруг уходит в кубик. 20: жизнь возвращается (joy.js). @param {Fx} S @param {Seen} d @param {any} e */
function death(S, d, e) {
  const v = e.total ?? 0, face = Math.abs(e.dice?.find((/** @type {any} */ x) => !x.off)?.v ?? v);
  if (face === 20) { revive(S, d); return; }
  if (v >= 10) { for (const [at, k] of [[60, 1], [250, .7], [900, .55], [1080, .35]]) S.when(at, () => { if (d.die.state === 'rest') S.tray?.bump?.(d.die, { h: 7 * k }); S.hop(d.x, d.y, .8 * k); S.run((t) => { if (t > 420) return false; const q = t / 420; S.light(S.lo, d.x, d.y, d.r * (1.6 + 1.8 * out(q)), .75 * k * (1 - q), '255, 120, 104'); return undefined; }); for (let i = Math.round(12 * k); i--;) { const a = rnd(0, TAU); S.spark(d.x + Math.cos(a) * d.r, d.y + Math.sin(a) * d.r, Math.cos(a) * rnd(60, 170), Math.sin(a) * rnd(60, 170), 'blood', { fall: 0, life: rnd(.25, .5), lo: true }); } }); return; }
  for (const [at, k] of [[0, 1.7], [170, 1.2]]) S.when(at, () => MATTER.necro.hit(S, d.x, d.y, k, { x: 0, y: -1 }, d, true));
  S.when(330, () => glow(S, d, { ramp: 'necro', m: 'necro', way: 'bite' }));
  S.when(420, () => { if (d.die.state === 'rest') S.tray?.bump?.(d.die, { h: 3, turn: .1 }); S.hop(d.x, d.y, .9); crack(S, d.x, d.y, { n: 6, len: 40, ms: 900, rgb: '190, 170, 212' }); if (face === 1) S.when(200, () => { crack(S, d.x, d.y, { n: 7, len: 66, ms: 900, rgb: '190, 170, 212' }); S.hop(d.x, d.y, 1.2); S.tray?.thud?.(.7); }); });
}
/** КОНЦЕНТРАЦИЯ. Нить заклинания натянута через кубик: выдержала — дрогнула и затихла; нет — лопнула, концы отлетели. @param {Fx} S @param {Seen} d @param {boolean | undefined} ok */
function hold(S, d, ok) {
  const L = Math.min(150, S.w * .36), T = 760, y = d.y;
  if (ok === false) S.when(230, () => { S.hop(d.x, d.y, .8); for (let i = 24; i--;) S.spark(d.x + rnd(-10, 10), y, rnd(-420, 420), rnd(-160, 160), 'force', { life: rnd(.2, .5), fall: 160 }); });
  S.run((t) => {
    if (t > T) return false;
    const g = S.lo, on = out(part(t, 0, 120)), snap = ok === false && t > 230 ? out(part(t, 230, 620), 1.6) : 0, off = part(t, ok === false ? 430 : 520, T), wave = Math.sin(t * .055) * 12 * Math.exp(-t / 190);
    g.lineCap = 'round';
    for (const s of [-1, 1]) { const x0 = d.x + s * L, pts = /** @type {[number, number][]} */ ([]); for (let i = 0; i <= 18; i++) { const u = i / 18 * (1 - snap) * on; pts.push([mix(x0, d.x, u), y + Math.sin(Math.PI * u * .5) * wave + snap * Math.sin(u * 14 + t * .03) * 12]); } for (const [w, c] of /** @type {[number, string][]} */ ([[6, `rgba(120, 104, 255, ${.3 * (1 - off)})`], [2, `rgba(214, 206, 255, ${.95 * (1 - off)})`]])) { trace(g, pts); g.strokeStyle = c; g.lineWidth = w; g.stroke(); } }
    return undefined;
  });
}
/** ИНИЦИАТИВА. Клинок вышел из ножен: свист стали мимо кубика, искры по кромке. @param {Fx} S @param {Seen} d */
function draw(S, d) {
  const x0 = d.x - 130, y0 = d.y + 62, x1 = d.x + 130, y1 = d.y - 30;
  S.run((t, dt) => { if (t > 340) return false; const q = out(clamp(t / 150), 1.6), off = inn(part(t, 170, 340)), at = (/** @type {number} */ u) => /** @type {[number, number]} */ ([mix(x0, x1, u), mix(y0, y1, u) + Math.sin(Math.PI * u) * 20]); S.lo.globalAlpha = 1 - off; blade(S.lo, at, Math.max(0, q - .9 + off * .9), q, 13, '#fbf6ea'); S.lo.globalAlpha = 1; if (q < .98) for (let i = Math.ceil(150 * dt); i--;) { const [x, y] = at(q); S.spark(x, y, rnd(80, 420), rnd(-220, 60), 'steel', { life: rnd(.2, .5), lo: true }); } return undefined; });
}
void GLASS;
