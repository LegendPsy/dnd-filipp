// ЧЕРТЫ ГАСЯТ РАНУ (порция 6.4). Сцена у полосы хитов: начинается раньше раны, рана бьёт уже в неё (../body.js).
//
// СЦЕНАРИИ
//  дар цветного дракона — под полосой хитов поднимается выпуклая чешуя, чешуйка за чешуйкой, от середины к краям. Сбоку бьёт струя того самого
//    вещества, которым ранят: чешуя там прогибается и раскаляется, половина струи остаётся в ней, до полосы доходит тонкий остаток. Жар
//    расходится по краям чешуек, гаснет, и чешуя ложится обратно.
//  коварство облачного великана — полосу съедает облако, удар проходит сквозь него и оставляет рваную дыру; облако относит в сторону, и
//    полоса выходит из него уже с другого края.

import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { fxStage } from '../../roll-fx/stage.js';
import { put } from '../lens.js';
import { TONES } from './items-tone.js';
import { cloud, fine, once } from './feats-kit.js';
import { rgb3 } from './feats-lens.js';
import { ready } from './redo3-lens.js';
import { SCALES } from './redo5-lens.js';

/** @typedef {import('./index.js').Guard} Guard */
/** Частицы поверх листа: у защиты свой холст, у раны свой. @param {import('../kit.js').Stage} S */
function field(S) {
  const pad = document.createElement('canvas'); pad.className = 'r2-fx'; S.layer.prepend(pad);
  const F = fxStage(S.layer, () => pad, () => null); F.run(() => false); S.back(() => F.clear()); return F;
}

/** @type {Guard} */
export const reactiveResistance = (S, { bar, type }) => {
  ready(SCALES); const F = field(S), k = clamp(S.w / 402, 1, 1.35), kind = TONES[type || ''] ? /** @type {string} */ (type) : 'fire', T0 = TONES[kind], one = once(), hot = kind === 'fire' || kind === 'elec';
  // чешуя стоит под полосой, струя приходит оттуда же, откуда рана: справа снизу
  const RX = Math.min(S.w * .52, 230 * k), RAD = 112 * k, Z = 23 * k, x = clamp(bar.l + bar.w * .3, RX * .92, S.w - RX * .92), y = bar.t + bar.h + RAD * .98, H = { x: x + RX * .34, y: y + RAD * .2 }, src = { x: Math.min(S.w + 40, H.x + 330 * k), y: H.y + 150 * k }, aim = { x: bar.l + bar.w * .34, y: bar.y };
  const w = RX * 2.1, h = RAD * 2.2, last = { t: 0 }, tint = { CD: rgb3(T0.deep), CM: rgb3(T0.mid), CL: rgb3(T0.lite) }, A0 = Math.atan2(H.y - src.y, H.x - src.x), FROM = 640, KNOCK = 860;
  /** @param {{ x: number, y: number }} a @param {{ x: number, y: number }} b @param {number} n @param {number} r @param {number} life @param {number} dt */
  const jet = (a, b, n, r, life, dt) => { for (let i = n; i--;) {
    const L = Math.hypot(b.x - a.x, b.y - a.y), V = L / life * 1.12, A = Math.atan2(b.y - a.y, b.x - a.x) + rnd(-.05, .05);
    const d = V * dt * i / n; // за кадр струя пролетает далеко: клубы ставятся вдоль пути, чтобы она не рвалась
    F.puff(T0.m, a.x + Math.cos(A) * d + rnd(-6, 6), a.y + Math.sin(A) * d + rnd(-6, 6), Math.cos(A) * V, Math.sin(A) * V, 9 * k, r * rnd(.75, 1.2), life * rnd(.9, 1.1), { a: .92, add: hot, drag: .25 });
    if (Math.random() < .3) F.spark(a.x, a.y, Math.cos(A) * V, Math.sin(A) * V, T0.spark, { fall: 0, drag: .3, life });
  } };
  return { ms: 1500, end: 1150, step(g, t, HIT) {
    const dt = Math.min(.05, (t - last.t) / 1000); last.t = t;
    const u = t - HIT, on = out(part(t, 40, 620), 1.6), off = both(part(u, 480, 1120)), press = part(t, KNOCK - 20, KNOCK + 90) * (1 - both(part(u, 20, 320))), heat = out(part(t, KNOCK - 20, HIT - 60), 1.5) * (1 - both(part(u, 120, 760)));
    // удар толкает всю чешую назад, потом она возвращается
    const push = 9 * k * press + (u > 0 ? 7 * k * Math.exp(-u / 120) * Math.sin(u / 44) : 0), X = x + Math.cos(A0) * push, Y = y + Math.sin(A0) * push;
    S.light(X, Y, RAD * 1.5, .1 * on * (1 - off) + .34 * heat, T0.rgb);
    put(g, SCALES, X - w / 2, Y - h / 2, w, h, fine(), { C: [w / 2, h / 2], RAD: [RX, RAD], Z, ON: on, OFF: off, H: [H.x - x + w / 2, H.y - y + h / 2], HEAT: heat * (1 + .08 * Math.sin(t / 90)), PRESS: press, t: t / 1000, ...tint });
    if (t > FROM && t < HIT - 60) jet(src, H, 6, 24 * k, (KNOCK - FROM) / 1000, dt);
    if (t > KNOCK && t < HIT) {
      // о чешую струю разбрызгивает, а вверх к полосе пробирается тонкий остаток
      for (let i = 2; i--;) { const c = A0 + Math.PI + rnd(-1.35, 1.35), v = rnd(60, 260) * k; F.puff(T0.m, H.x, H.y, Math.cos(c) * v, Math.sin(c) * v, 4 * k, rnd(6, 13) * k, rnd(.2, .42), { a: .8, add: hot, drag: 2 }); if (i) F.spark(H.x, H.y, Math.cos(c) * v * 1.3, Math.sin(c) * v * 1.3, T0.spark, { fall: 120, life: rnd(.25, .6) }); }
      if (t > HIT - 330) jet({ x: H.x + RAD * .1, y: H.y - RAD * .3 }, aim, 2, 9 * k, .26, dt);
    }
    one('sink', u >= 480, () => { for (let i = 18; i--;) { const c = rnd(0, 6.28), r = rnd(.4, .8); F.spark(X + Math.cos(c) * r * RX, Y + Math.sin(c) * r * RAD, Math.cos(c) * rnd(5, 40), rnd(-40, 10), T0.spark, { life: rnd(.3, .7), fall: 60 }); } });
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
