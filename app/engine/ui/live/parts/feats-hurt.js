// ЧЕРТЫ ГАСЯТ РАНУ (порция 6.4). Сцена у полосы хитов: начинается раньше раны, рана бьёт уже в неё (../body.js).
//
// СЦЕНАРИИ
//  дар цветного дракона — сбоку летит струя того самого вещества, которым ранят. Из звёзд под полосой поднимается дракон, раскрывает пасть и
//    втягивает половину струи в себя; до полосы доходит только остаток. Захлопнул пасть, погас.
//  коварство облачного великана — полосу съедает облако, удар проходит сквозь него и оставляет рваную дыру; облако относит в сторону, и
//    полоса выходит из него уже с другого края.

import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { fxStage } from '../../roll-fx/stage.js';
import { maw, starDragon, STAR, wakeDragon } from '../star-dragon.js';
import { TONES } from './items-tone.js';
import { cloud, hold, once, ring } from './feats-kit.js';

/** @typedef {import('./index.js').Guard} Guard */
/** Частицы поверх листа: у защиты свой холст, у раны свой. @param {import('../kit.js').Stage} S */
function field(S) {
  const pad = document.createElement('canvas'); pad.className = 'r2-fx'; S.layer.prepend(pad);
  const F = fxStage(S.layer, () => pad, () => null); F.run(() => false); S.back(() => F.clear()); return F;
}

/** @type {Guard} */
export const reactiveResistance = (S, { bar, body: b, type }) => {
  wakeDragon(); const F = field(S), k = clamp(S.w / 402, 1, 1.35), kind = TONES[type || ''] ? /** @type {string} */ (type) : 'fire', T0 = TONES[kind], rgb = /** @type {any} */ (STAR)[kind] || STAR.fire, one = once(), hot = kind === 'fire' || kind === 'elec';
  // дракон стоит под полосой, справа, и смотрит влево, навстречу струе
  const s = clamp(b.w / 420, .5, .8), x = clamp(bar.l + bar.w * .8, 140 * s, S.w - 175 * s), y = b.t + b.h + 214 * s, m0 = maw(x, y, s, -1), src = { x: Math.max(-30, bar.l - 170 * k), y: b.t + b.h + 128 * k }, aim = { x: bar.l + bar.w * .3, y: bar.y };
  return { ms: 1150, end: 900, step(g, t, HIT) {
    const u = t - HIT, up = out(part(t, 60, 460), 2), off = both(part(u, 420, 880)), a = up * (1 - off), jaw = both(part(t, 420, 640)) * (1 - inn(part(u, 60, 200), 2)), drink = hold(t, 620, 800, HIT, HIT + 160), y1 = y + (1 - up) * 70 * k;
    S.light(m0[0], m0[1], 150 * s, .32 * a, rgb);
    starDragon(g, x, y1, s, { rgb, f: -1, a, jaw: jaw + .05 * Math.sin(t / 30) * drink, head: -.1 * jaw + .16 * ring(u, 130, 50) * (u > 0 ? 1 : 0), wing: .12 * Math.sin(t / 210) + .3 * (1 - up) });
    if (t > 480 && u < 40) for (let i = 4; i--;) {
      // половина в пасть, половина дальше, в полосу
      const eat = i % 2 === 0, to = eat ? { x: m0[0], y: m0[1] } : aim, L = Math.hypot(to.x - src.x, to.y - src.y), life = rnd(.42, .56), V = L / life * 1.12, A = Math.atan2(to.y - src.y, to.x - src.x) + rnd(-.05, .05);
      F.puff(T0.m, src.x + rnd(-8, 8), src.y + rnd(-8, 8), Math.cos(A) * V, Math.sin(A) * V, 8 * k, (eat ? rnd(7, 12) : rnd(15, 24)) * k, life, { a: .92, add: hot, drag: .25 });
      if (Math.random() < .3) F.spark(src.x, src.y, Math.cos(A) * V, Math.sin(A) * V, T0.spark, { fall: 0, drag: .3, life });
    }
    one('shut', u >= 150, () => { for (let i = 22; i--;) { const c = rnd(-1.2, 1.2) + Math.PI; F.spark(m0[0], m0[1], Math.cos(c) * rnd(40, 250), Math.sin(c) * rnd(40, 250), T0.spark, { life: rnd(.25, .6), fall: 60 }); } });
  } };
};

/** @type {Guard} */
export const cloudyEscape = (S, { body: b, el }) => {
  const F = field(S), k = clamp(S.w / 402, 1, 1.35), one = once(), W = b.w * 1.34, H = b.h * 2.5, side = b.x < S.w * .5 ? 1 : -1; let on = false;
  return { ms: 900, end: 1500, step(g, t, HIT) {
    const u = t - HIT, up = out(part(t, 0, 620), 2), drift = both(part(u, 380, 1450)), a = up * (1 - part(u, 760, 1450)), hole = 34 * k * out(part(u, -60, 160), 2) * (1 + .5 * part(u, 160, 900));
    if (!on) { on = true; S.move(el, [{ opacity: 1, transform: 'none' }, { opacity: .25, transform: 'none', offset: .24 }, { opacity: .25, transform: `translateX(${side * 26 * k}px)`, offset: .52 }, { opacity: 1, transform: `translateX(${side * 14 * k}px)`, offset: .74 }, { opacity: 1, transform: 'none' }], { duration: HIT + 1450, easing: 'ease-in-out' }); }
    const w = W * mix(.7, 1.12, up) * (1 + .2 * drift), h = H * mix(.6, 1, up), X = b.x - side * drift * b.w * .75, Y = b.y - drift * 14 * k;
    // удар пробивает его насквозь: сверху слева вниз вправо
    if (u > -230 && u < 170) { const q = part(u, -230, 170), x = mix(b.x - 170 * k, b.x + 150 * k, q), y = mix(b.y - 190 * k, b.y + 165 * k, q); for (let i = 5; i--;) F.puff('dust', x - i * 5, y - i * 6, 420 * k, 440 * k, 5 * k, rnd(9, 15) * k, .2, { a: .95 }); }
    cloud(g, X, Y, w, h, t, { S: 3, AL: .9 * a, HIT: u > -60 ? [w / 2 + (b.x - X), h / 2 + (b.y - Y), hole * 2] : [0, 0, 1], q: .8 });
    one('rip', u >= 0, () => { for (let i = 16; i--;) { const c = .8 + rnd(-.5, .5), v = rnd(80, 380) * k; F.puff('fog', b.x, b.y, Math.cos(c) * v, Math.sin(c) * v, 7 * k, rnd(16, 32) * k, rnd(.4, .8), { a: .7 }); } });
    if (drift > 0 && drift < .9 && Math.random() < .5) F.puff('fog', X + rnd(-.4, .4) * w, Y + rnd(-.3, .3) * h, -side * rnd(20, 90), rnd(-30, 10), 8 * k, rnd(18, 32) * k, rnd(.5, .9), { a: .45 });
  } };
};

/** @type {Record<string, Guard>} */
export const GUARDS = { 'reactive-resistance': reactiveResistance, 'cloudy-escape': cloudyEscape };
