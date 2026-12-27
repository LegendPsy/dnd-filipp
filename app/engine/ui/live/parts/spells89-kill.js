// «СЛОВО СИЛЫ: СМЕРТЬ», на весь лист (рисунки: KNELL и CINDER в spells89-lens3.js). Алексей о первом варианте: «Более эпично надо, это же супер заклинание».
//
// СЦЕНАРИЙ: лист гаснет, слышно только сердце соседней плитки: с каждым ударом из неё бьёт тёплый свет, и тени всех плиток ложатся от неё. Наша набирает воздух и
// говорит слово: чёрная волна идёт через лист, снимая с плиток цвет и сдвигая их. Дошла: сердце встало, полная тишина. Потом жизнь вырывает из плитки столбом
// света до самого верха, её саму поднимает, снизу вверх она обугливается. Свет ушёл, на миг не видно ничего, и мёртвый вес падает: лист трескается, всех
// подбрасывает. Пепел оседает. Последним ударом сердца всё возвращается: лист нужен целым.
import { clamp, inn, mix, out, part, press, rnd } from '../kit.js';
import { often, timed, times } from './circle1-draw.js';
import { twin } from './spells5a-kit.js';
import { cards, dust, go, on } from './spells3a-kit.js';
import { clear } from './redo2.js';
import { ready } from './redo2-rolls.js';
import { chips, hash, hold, once, ring, spray } from './spells6a-kit.js';
import { put } from '../lens.js';
import { ease, solid } from './spells89-kit.js';
import { CINDER, KNELL } from './spells89-lens3.js';
import { skin } from './spells89-self.js';

/** @typedef {import('../ways.js').Way} Way */
/** Удар сердца: быстро вспыхнул, медленно гаснет. @param {number} u мс от удара */
const thump = (u) => (u < 0 ? 0 : Math.min(1, u / 45) * Math.exp(-Math.max(0, u - 45) / 150));

/**
 * Плитки, на которые и от которых ложится свет, со всего экрана, а не только из шторки: ближние к c, те, что ничем не закрыты.
 * @param {import('../holds/world.js').World} w @param {{x: number, y: number, el: HTMLElement}} c
 */
function lit(w, c) {
  const out = new Float32Array(64), box = w.S.app.getBoundingClientRect(), up = (/** @type {Element} */ n, /** @type {{x: number, y: number}} */ p) => n.contains(document.elementFromPoint(box.left + p.x, box.top + p.y));
  [...w.S.app.querySelectorAll('.ft-card')].filter((n) => n !== c.el && n.getClientRects().length).map((n) => ({ n, ...w.S.at(n) })).filter((p) => p.w > 20 && p.h > 14 && up(p.n, p)).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y)).slice(0, 16).forEach((p, i) => out.set([p.l, p.t, p.w, p.h], i * 4));
  return out;
}

/** @type {Way} */
export const killWord = timed((w) => {
  const { S, F, lo, hi: g, me, view: v, k } = w, END = 5000, SAY = 1300, HIT = 1720, TEAR = [1900, 2680], DROP = [2820, 3020], BOOM = DROP[1], RISE = [4060, 4480], BEATS = [240, 410, 880, 1050], LAST = 4060;
  const p = solid(w, 190 * k), solo = p.el === me.el, tw = twin(w, p), one = once(), all = cards(w).filter((x) => x.el !== p.el), d = Math.max(60, Math.hypot(p.x - me.x, p.y - me.y)), VW = S.w, VH = S.h, far = Math.hypot(Math.max(me.x, VW - me.x), Math.max(me.y, VH - me.y)) + 90, s = p.x > v.x ? -1 : 1, q = clear(VW, VH, 200000), T = lit(w, p), C = [p.x, p.y], M = [me.x, me.y];
  const heart = (/** @type {number} */ t) => BEATS.reduce((m, b, i) => m + thump(t - b) * (i % 2 ? .62 : 1), 0) + thump(t - LAST) * .9;
  // волна доходит до плитки ровно в HIT, дальше разгоняется к краям листа
  const wave = (/** @type {number} */ t) => { const u = (t - SAY) / (HIT - SAY); return u <= 0 ? 0 : u < 1 ? d * u : d * u + 1.6 * d * (u - 1) ** 2; }, when = (/** @type {number} */ r) => { let t = SAY; while (t < SAY + 1600 && wave(t) < r) t += 12; return t; };
  /** Как стоит сама плитка; z высота над листом 0…1. @param {number} t */
  const pose = (t) => {
    const up = out(part(t, TEAR[0], TEAR[1] - 120), 1.5) * (1 - inn(part(t, DROP[0], DROP[1]), 2.2)), sh = hold(t, TEAR[0], TEAR[0] + 260, TEAR[1] - 60, TEAR[1]), b = heart(t), dead = part(t, DROP[0], DROP[1]) * (1 - ease(t, RISE[0], RISE[1])), jolt = Math.max(0, 1 - Math.abs(t - HIT - 40) / 70), slam = ring(t - BOOM, 90, 34), sz = 1 + .05 * b + .3 * up - .07 * jolt - .07 * Math.max(0, slam);
    return { z: up, q: { x: (Math.sin(t / 11) * 2.6 * sh + s * 5 * dead) * k + s * p.w * .17 * up, y: (-30 * up + Math.cos(t / 13) * 1.8 * sh + 7 * dead - 9 * Math.sin(part(t, RISE[0], RISE[1]) * Math.PI)) * k, r: s * (3 * up + 6 * dead) + 1.4 * Math.sin(t / 17) * sh, sx: sz, sy: sz - .05 * Math.max(0, slam) } };
  };
  return { ms: END, begin() {
    ready(KNELL, CINDER); tw.take(); S.layer.style.clipPath = 'none'; // темнеет весь экран: у шторки не должно быть видно, где кончается рисунок
    for (const e of [...all, ...(solo || all.some((x) => x.el === me.el) ? [] : [me])]) {
      const own = e.el === me.el, D = Math.hypot(e.x - p.x, e.y - p.y) || 1, R = Math.hypot(e.x - me.x, e.y - me.y) || 1, W = when(R), near = Math.exp(-D / (260 * k)), i = hash(e.x + e.y * 3), J = BOOM + D * .32, back = Math.min(END - 300, RISE[0] + D * .7), ux = (e.x - p.x) / D, uy = (e.y - p.y) / D, wx = (e.x - me.x) / R, wy = (e.y - me.y) / R;
      go(w, e, 0, END, (t) => { const b = heart(t) * (.35 + .65 * near), hit = own ? 0 : ring(t - W, 170, 62), wind = hold(t, TEAR[0], TEAR[0] + 300, TEAR[1] - 80, TEAR[1] + 60) * (.3 + .7 * near), j = part(t, J, J + 380), hop = Math.sin(j * Math.PI) * (.35 + .65 * near), inh = own ? ease(t, SAY - 520, SAY - 60) * (1 - part(t, SAY - 60, SAY + 20)) : 0, say = own ? Math.max(0, ring(t - SAY, 170, 52)) : 0; return { x: (ux * (3 * b + 7 * wind) + wx * 13 * hit + Math.sin(t / 10 + i * 9) * 1.2 * wind) * k, y: (uy * (3 * b + 7 * wind) + wy * 13 * hit - 17 * hop) * k, r: (i - .5) * (9 * hit + 13 * hop + 5 * wind), sx: 1 - .09 * inh + .11 * say, sy: 1 - .17 * inh + .2 * say }; }, 150);
      S.move(e.el, [{ filter: 'none' }, { filter: 'none', offset: W / END }, { filter: 'grayscale(1) brightness(.72)', offset: Math.min(.8, (W + 120) / END) }, { filter: 'grayscale(1) brightness(.72)', offset: back / END }, { filter: 'none' }], { duration: END, easing: 'linear' });
    }
  }, step(t) {
    const P = pose(t), Q = P.q, b = heart(t), tear = hold(t, TEAR[0], TEAR[0] + 170, TEAR[1] - 130, TEAR[1]), dk = ease(t, 0, 420) * (1 - .4 * ease(t, BOOM + 60, BOOM + 420)) * (1 - ease(t, RISE[0], END - 180)), glow = .06 * ease(t, 0, 300) * (1 - part(t, HIT, HIT + 60)), flash = .5 * thump(t - BOOM), lf = Math.min(2.4, glow + 1.2 * b + 2.3 * tear * (.88 + .12 * Math.sin(t / 23)) + flash), hot = clamp(tear * 1.4), top = VH * -.12, cover = dk * .6 * (1 - clamp(b * 1.3 + tear * 1.6));
    // столб: сначала дотягивается до верха, под конец отрывается от плитки и уходит за край
    const base = C[1] + Q.y, reachUp = mix(base, top, out(part(t, TEAR[0], TEAR[0] + 420), 1.7)), low = mix(base, top - 60, inn(part(t, TEAR[1] - 230, TEAR[1] + 40), 1.7)), pl = hold(t, TEAR[0], TEAR[0] + 90, TEAR[1] - 20, TEAR[1] + 60), WV = wave(t);
    put(g, KNELL, 0, 0, VW, VH, q(t), { T, C: [C[0] + Math.sin(t / 95) * 20 * k * tear, C[1] + Q.y * .6 + Math.cos(t / 70) * 9 * k * tear], AR: [p.w * .3, p.h * .34], FAR: (60 + 230 * Math.min(1, lf)) * k, K: C, M, DK: dk, LF: lf, CO: [1, mix(.4, .72, Math.max(hot, t > RISE[0] ? .7 : 0)), mix(.2, .36, Math.max(hot, t > RISE[0] ? .5 : 0))], WV: [WV, t > SAY ? 1 - part(WV, far * .8, far) : 0], PL: [low, reachUp, pl], PW: p.w * .36, CR: [t > BOOM ? out(part(t, BOOM, BOOM + 260), 2) * Math.max(150 * k, p.w * 1.5) : 0, 1 - ease(t, RISE[0], RISE[1])], t: t / 1000 });
    // тень под поднятой плиткой: чем ближе к листу, тем чернее и уже
    if (P.z > .02) { const m = 1 + .5 * P.z; g.save(); g.translate(p.x + 14 * k * P.z, p.y + 22 * k * P.z); g.scale(p.w * .62 * m, p.h * .74 * m); const G = g.createRadialGradient(0, 0, .3, 0, 0, 1); G.addColorStop(0, `rgba(0, 0, 0, ${(.75 - .35 * P.z).toFixed(2)})`); G.addColorStop(1, 'rgba(0, 0, 0, 0)'); g.fillStyle = G; g.beginPath(); g.arc(0, 0, 1, 0, 6.2832); g.fill(); g.restore(); }
    if (tw.away) {
      const burn = part(t, TEAR[0] + 60, TEAR[1] - 80) * 1, rise = ease(t, RISE[0], RISE[1]), heat = .9 * part(t, TEAR[0], TEAR[1]) * Math.exp(-Math.max(0, t - TEAR[1]) / 520) + .9 * thump(t - BOOM); tw.draw(g, Q); if (cover > .01) on(g, p, Q, () => { g.fillStyle = `rgba(4, 3, 7, ${cover.toFixed(3)})`; g.beginPath(); g.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 9); g.fill(); });
      if (t < HIT && b > .02) { g.save(); g.globalCompositeOperation = 'lighter'; F.light(g, p.x, p.y, p.w * .62, .4 * b, '255, 130, 80'); g.restore(); }
      if (burn > 0 && rise < 1) skin(g, p, Q, CINDER, { FR: burn * (1 - rise), HT: heat, t: t / 1000 }, 2, 1.5);
    }
    if (tear > .3) for (let i = times(2.4); i--;) { const x = p.x + rnd(-.42, .42) * p.w; F.dot('s', x, p.y + Q.y * 1 + rnd(-.4, .3) * p.h, (p.x - x) * .5 + rnd(-24, 24), -rnd(260, 760) * k, { ramp: [[.4, '#fff7e2'], [1, '#ffb45c']], r: rnd(.4, 1.1) * k, life: rnd(.3, .6), fall: -60, drag: 0, len: .012 }); }
    // пепел: редкий и медленный
    if (t > BOOM + 120 && t < RISE[0] && often(.35)) F.dot('s', p.x + rnd(-1.5, 1.5) * p.w, p.y - rnd(20, 150) * k, rnd(-12, 12), rnd(14, 36), { ramp: [[.5, '#a7a2b2'], [1, '#4b4756']], r: rnd(.7, 1.7) * k, life: rnd(1, 1.7), fall: 4, drag: .4 });
    BEATS.forEach((T0, i) => one('b' + i, t >= T0, () => spray(F, p.x, p.y, 0, Math.PI, i % 2 ? 4 : 8, 120 * k, 'fire', { fall: 0, life: .4 })));
    one('say', t >= SAY, () => { press(S, me.el, .7); });
    one('boom', t >= BOOM, () => { const y = p.t + p.h * .8; dust(w, p.x, y, p.w * .8, 46); chips(F, p.x, y, 26, 330 * k, ['#6c6676', '#2c2833', '#a7a0b4'], 4.4 * k); for (let i = 26; i--;) { const a = rnd(0, 6.283); F.puff('dust', p.x + Math.cos(a) * p.w * .5, p.y + Math.sin(a) * p.h * .5, Math.cos(a) * rnd(90, 330) * k, Math.sin(a) * rnd(50, 190) * k, 8 * k, rnd(20, 40) * k, rnd(.5, 1.1), { a: .5 }); } });
    one('up', t >= LAST, () => spray(F, p.x, p.y, 0, Math.PI, 26, 220 * k, 'gold', { fall: 20 })); one('end', t >= END - 120, () => tw.put(.4));
    F.light(lo, p.x, p.y, p.w, .3 * b, '255, 140, 90');
  } };
});
