// СЛОЙ РАДУЖНОЙ СТЕНЫ БЬЁТ ПО КУБИКАМ (рисунки: LAYERS в spells89-lens3.js). Алексей о первом варианте, завесе из полос света: «Стрёмно».
//
// СЦЕНАРИЙ: стена проходит через весь стол сбоку, и это само вещество, а не цветная полоса. Огонь: ревущая стена пламени, кубики горят, стол за ней раскалён.
// Холод: по столу нарастает лёд, вмораживает кубики, потом раскалывается, и они вырываются. Молния: стена разрядов бьёт в кубики и дальше по цепочке. Кислота:
// густая едкая волна. Яд: тяжёлый вал газа обтекает кубики. Кубики несёт вместе со стеной, каждый отвечает, когда она дошла до него.
import { clamp, mix, part, rnd } from '../kit.js';
import { put } from '../lens.js';
import { carry } from '../../roll-fx/forms.js';
import { chips, room, spray } from './maneuvers-rolls.js';
import { act, kick, often, wideOf } from './feats-rolls.js';
import { ready } from './redo2-rolls.js';
import { hold, once } from './spells6a-kit.js';
import { LAYERS } from './spells89-lens3.js';

/** Свет вещества и чем летит от кубиков. @type {Record<string, {rgb: string, c: string}>} */
const LOOK = { fire: { rgb: '255, 120, 50', c: 'fire' }, cold: { rgb: '130, 205, 255', c: 'ice' }, elec: { rgb: '255, 214, 110', c: 'elec' }, acid: { rgb: '255, 160, 50', c: 'acid' }, poi: { rgb: '130, 230, 100', c: 'poi' } };
/** @type {[number, string][]} */ const DROP = [[.4, '#ffe9a0'], [1, '#ff9a1f']];
const ICE = ['#f1fbff', '#8fc2e4', '#ffffff'];

/** @param {import('../../roll-fx/forms.js').Cast} c */
export function layer(c) {
  const { S } = c, m = LAYERS[c.m] ? c.m : 'fire', L = LOOK[m], SRC = LAYERS[m], one = once(), LEAD = 520, GO = 1750, FADE = [LEAD + 1750, LEAD + 2600], END = 2620, k = wideOf(S), D = new Float32Array(44), CRACK = LEAD + 1560; ready(SRC); carry(c, { trail: .2, hit: .3 });
  /** Когда стена дошла до кубика. @type {Map<any, number>} */ const met = new Map(); let s = 0, HW = 0, A = 0, B = 0, last = 0, fine = 1, slow = 0;
  act(c, LEAD + END, LEAD, ({ t, z, dt, fx, fy, R, r }) => {
    if (!s) { s = room(S, fx); HW = Math.min(S.w * .5 + 130, R + 430 * k); A = fx + s * Math.min(HW, S.w - Math.min(fx, S.w - fx) + 70); B = fx - s * (Math.min(HW, S.w) + 90); }
    if (last && t - last > 30 && ++slow > 5) { fine = Math.max(.55, fine * .8); slow = 0; } last = t;
    const X = mix(A, B, part(z, 0, GO)), pw = hold(z, 0, 160, FADE[0], FADE[1]), low = Math.max(...S.all.map((d) => d.y + d.r)) + 10, x0 = fx - HW, H = Math.min(S.h, low + 26), sh = m === 'cold' ? part(z, CRACK, CRACK + 760) : 0; D.fill(0);
    S.all.slice(0, 10).forEach((d, i) => { const T = met.get(d); D.set([d.x - x0, d.y, d.r, T === undefined ? -1 : (z - T) / 1000], i * 4); });
    if (pw > .01) put(S.lo, SRC, x0, 0, HW * 2, H, Math.min(1, Math.sqrt(210000 / Math.max(1, HW * 2 * H))) * fine, { D, X: X - x0, S: s, PW: pw, t: t / 1000, LOW: low, HW, SH: sh });
    S.light(S.lo, clamp(X, 0, S.w), fy, 170 * k, .42 * pw * (1 - part(z, GO * .8, GO)), L.rgb);
    // стена дошла до кубика: его подхватывает и несёт вместе с ней; лёд, наоборот, вмораживает
    for (const d of S.all) {
      if (!met.has(d) && z > 60 && (d.x - X) * s > -2) { met.set(d, z); S.tray?.thud?.(.5); if (c.dice.includes(d)) kick(S, [d], m === 'cold' ? { h: 3, dx: -s * 5, turn: -s * .05, dur: .2 } : { h: 13, dx: -s * 22, dy: rnd(-5, 5), turn: -s * .2, dur: .55 }); spray(S, d.x, d.y, s > 0 ? Math.PI : 0, 1.1, 10, 420, L.c, m === 'acid' ? { ramp: DROP } : undefined); }
      const T = met.get(d), u = T === undefined ? 1e4 : z - T; if (u > 1100) continue; const x = d.x + rnd(-1, 1) * r, y = d.y + rnd(-1, .5) * r;
      for (let n = often((m === 'elec' ? 13 : 9) * (1 - u / 1100), dt); n--;) { if (m === 'fire') S.spark(x, y, rnd(-50, 50), rnd(-260, -90), 'fire', { fall: -60, life: rnd(.4, .8), lo: true }); else if (m === 'elec') S.spark(x, y, rnd(-320, 320), rnd(-320, 320), 'elec', { fall: 0, life: .14 }); else if (m === 'acid') S.spark(x, y, rnd(-60, 60), rnd(-170, -60), 'gold', { fall: 420, life: rnd(.3, .5), ramp: DROP }); else S.puff(m === 'cold' ? 'fog' : m, x, y, rnd(-24, 24), m === 'cold' ? rnd(4, 20) : rnd(-46, -12), 6, rnd(14, 26), rnd(.5, .9), { a: m === 'cold' ? .16 : .35, lo: true }); }
    }
    // лёд раскололся: кубики вырываются
    one('crack', m === 'cold' && z >= CRACK + 60, () => { S.tray?.thud?.(1.2); S.hop(fx, fy, 1.5); c.dice.forEach((d, i) => kick(S, [d], { h: 14, dx: (d.x - fx) * .08, dy: -4, turn: (i % 2 ? .14 : -.14), dur: .5 })); for (const d of S.all) chips(S, d.x, d.y, -Math.PI / 2, 3, 7, 330, ICE, 6); });
    return undefined;
  });
}
