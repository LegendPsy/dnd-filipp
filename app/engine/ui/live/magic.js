// СИЛЫ, КОТОРЫЕ НЕ БРОСАЮТ КУБИКОВ: магическая защита, сосуд гения.
// Здесь же рисунок звезды и кристалла (mote, gem): ими пользуются другие эффекты.
// Ярость и Поток хаоса живут в своей плитке (panel-own.js).
//
// СЦЕНАРИИ
//  1, 2. ЕДИНИЦЫ ↔ ЯЧЕЙКА играют в самом окне обмена, прямо под пальцем (tabs/swap-board.js): на листе второй раз не повторяются.
//  3. МАГИЧЕСКАЯ ЗАЩИТА. Из сердца, как стеклянный пузырь, выдувается второе: растёт, отодвигает первое, отрывается,
//     качнулось и затвердело.
//  4. СОСУД ГЕНИЯ. Вошли: появляется сосуд, и весь лист сворачивается струёй и втягивается в его горлышко; сосуд дрогнул, в
//     нём загорелся огонёк, мы ныряем следом — и вот лист внутри. Вышли: сосуд качнулся, и лист вытекает обратно.

import { stage, clamp, part, mix, inn, out, both, rnd, RAMP, shove, press, seen, oldParts, holdParts } from './kit.js';
import { shot, cover, place } from './shot.js';
import { vesselPic } from '../vessel-pics.js';
import { vesselOf, VESSEL } from '../../core/vessel.js';

/** @typedef {import('./live.js').Effect} Effect */
/** @typedef {import('./live.js').News} News */
const acts = (/** @type {import('./live.js').Shot} */ s) => (s.hero.state?.act || []).map((/** @type {any} */ x) => x.id);
/** Включилось то, чего не было. @param {News} n @param {string | RegExp} id */
const turnedOn = ({ a, b }, id) => { const was = acts(a), t = (/** @type {string} */ x) => (typeof id === 'string' ? x === id : id.test(x)); return acts(b).some(t) && !was.some(t); };
const cardOf = (/** @type {HTMLElement} */ app, /** @type {string} */ id) => seen(app, `.ft-card[data-act="${id}"]`);
const spot = (/** @type {import('./kit.js').Stage} */ S, /** @type {Element | null} */ n, /** @type {number} */ x, /** @type {number} */ y) => (n ? S.at(n) : { x, y, l: x - 20, t: y - 20, w: 40, h: 40 });

/* ── ЕДИНИЦЫ И ЯЧЕЙКИ ── */
/** Искра чародейства: четыре луча, как на плитке. @param {CanvasRenderingContext2D} g @param {number} x @param {number} y @param {number} r @param {number} a */
export function mote(g, x, y, r, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.beginPath();
  for (let i = 0; i < 8; i++) { const R = i % 2 ? r * .36 : r, b = i * Math.PI / 4; g.lineTo(Math.cos(b) * R, Math.sin(b) * R); }
  g.closePath();
  g.lineWidth = 1.6;
  g.strokeStyle = 'rgba(18, 13, 21, .6)';
  g.stroke();
  g.fillStyle = '#ff7ac8';
  g.fill();
  g.scale(.36, .36);
  g.fillStyle = '#ffe3f4';
  g.fill();
  g.restore();
}
/** Кристалл ячейки. @param {CanvasRenderingContext2D} g @param {number} x @param {number} y @param {number} w @param {number} a @param {number} [hot] */
export function gem(g, x, y, w, a, hot = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  const c = g.createLinearGradient(-w / 2, -w / 2, w / 2, w / 2);
  c.addColorStop(0, '#d9fbff'); c.addColorStop(.45, '#5fd8f0'); c.addColorStop(1, '#2a86a8');
  g.beginPath();
  g.roundRect(-w / 2, -w / 2, w, w, w * .28);
  g.strokeStyle = 'rgba(18, 13, 21, .6)'; g.lineWidth = 2; g.stroke();
  g.fillStyle = c; g.fill();
  if (hot > .01) { g.globalAlpha = hot; g.fillStyle = '#fff'; g.fill(); }
  g.restore();
}
/** Огоньки в узлах детали. @param {ChildNode[]} list */
const pipsOf = (list) => list.flatMap((n) => (n instanceof Element ? [...(n.matches('.pip') ? [n] : []), ...n.querySelectorAll('.pip')] : []));
/** Какие огоньки круга сменились: номера по порядку. @param {{keep: ChildNode[], mine: ChildNode[]}} row придержанный ряд */
export function pipsChanged(row) {
  const old = pipsOf(row.keep), now = pipsOf(row.mine), [few, many] = old.length < now.length ? [old, now] : [now, old];
  return many.map((_, i) => i).filter((i) => !few[i] || few[i].className !== many[i].className);
}

/* ── МАГИЧЕСКАЯ ЗАЩИТА ── */
/** @type {Effect} */
export const wardOn = {
  id: 'magic.ward',
  when: ({ app, a, b }) => !(a.hero.state?.res?.['arcane-ward']) && !!b.hero.state?.res?.['arcane-ward'] && !app.querySelector('.ward-seal'),
  pre: ({ app }) => { const s = seen(app, '.hp-seal'), o = app.getBoundingClientRect(), r = s?.getBoundingClientRect(); return r ? { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 } : null; },
  post: ({ app }, _d, was) => {
    const w = seen(app, '.ward-seal'), heart = seen(app, '.hp-seal');
    if (!w || !heart || !was) return null;
    const o = app.getBoundingClientRect(), r = heart.getBoundingClientRect(), dx = was.x - (r.left - o.left + r.width / 2);
    w.style.visibility = 'hidden';
    heart.style.transform = `translateX(${dx}px)`;
    const drop = () => { w.style.visibility = ''; heart.style.transform = ''; };
    return { drop, go: () => {
      const S = stage(app, { end: drop }), g = S.g;
      const b = S.at(w), h1 = { x: was.x, y: was.y }, num = w.querySelector('b');
      const BLOW = 560, OFF = 660, DUR = 1250;
      w.style.visibility = '';
      heart.style.transform = '';
      const K = [[0, .12, .12], [.16, .34, .28], [.24, .3, .32], [.45, .72, .62], [.53, .66, .7], [.8, 1.12, .98], [.9, 1.02, 1.1], [1, 1, 1]];
      // выдувается вдохами: вдох — вырос, пауза — опал; пока растёт, держится за сердце
      S.move(w, K.map(([q, sx, sy]) => ({ offset: q, transform: `translate(${((h1.x + 6 - b.x) * (1 - q ** .8)).toFixed(1)}px, ${((h1.y - b.y) * (1 - q)).toFixed(1)}px) scale(${sx}, ${sy})`, opacity: q < .1 ? .5 : 1 })), { duration: BLOW, easing: 'ease-in-out' });
      S.move(num, [{ opacity: 0 }, { opacity: 0, offset: .72 }, { opacity: 1 }], { duration: OFF + 200 });
      S.move(heart, [{ transform: `translateX(${dx}px)` }, { transform: `translateX(${dx * .8}px) scale(1.07, .96)`, offset: .3 }, { transform: `translateX(${dx * .3}px) scale(.95, 1.03)`, offset: .75 }, { transform: 'translateX(-3px)', offset: .9 }, { transform: 'none' }], { duration: OFF, easing: 'ease-in-out' });
      let off = false;
      S.when(OFF, () => {
        off = true;
        // оторвалось, качнулось на месте и затвердело
        S.move(w, [{ transform: 'none' }, { transform: 'rotate(7deg) scale(1.05)', offset: .25 }, { transform: 'rotate(-4deg)', offset: .55 }, { transform: 'rotate(1.5deg)', offset: .8 }, { transform: 'none' }], { duration: 480, easing: 'ease-in-out' });
        press(S, heart, .5);
        for (let i = 0; i < 16; i++) S.crumb((S.at(heart).x + b.x) / 2, b.y, rnd(-120, 120), rnd(-150, 40), { ramp: RAMP.ice, r: rnd(.4, 1.1), life: rnd(.25, .5) });
        shove(S, b, { push: 5, far: 110, ms: 260, skip: (n) => n.classList.contains('vit-hp') });
      });
      S.run((t) => {
        // стеклянная перемычка между сердцами: тянется и рвётся
        if (!off && t > 120) {
          const p = S.at(heart), q = S.at(w), thin = mix(9, 1, part(t, 200, OFF)), x0 = p.x + p.w * .3, x1 = Math.max(x0 + 2, q.x - q.w * .34);
          g.fillStyle = 'rgba(148, 196, 240, .55)';
          g.beginPath();
          g.moveTo(x0, p.y - thin); g.quadraticCurveTo((x0 + x1) / 2, (p.y + q.y) / 2 - thin * .15, x1, q.y - thin);
          g.lineTo(x1, q.y + thin); g.quadraticCurveTo((x0 + x1) / 2, (p.y + q.y) / 2 + thin * .15, x0, p.y + thin);
          g.fill();
        }
        return t < DUR;
      });
    } };
  },
};

/* ── СОСУД ГЕНИЯ ── */
/** Горлышко сосуда на рисунке 100×94. @type {Record<string, [number, number]>} */
const MOUTH = { lamp: [92, 46], bottle: [50, 12], urn: [50, 22], ring: [50, 28], idol: [50, 14], lantern: [50, 24] };
/** Сосуд на слое сцены: put(x, y, ширина, наклон). @param {import('./kit.js').Stage} S @param {string} look @param {boolean} lit */
function pot(S, look, lit) {
  const box = document.createElement('div');
  box.innerHTML = vesselPic(look, lit);
  const svg = /** @type {SVGElement} */ (box.firstElementChild);
  svg.style.cssText = 'width:100px;height:94px;transform-origin:0 0;filter:drop-shadow(0 3px 8px rgba(6, 4, 9, .7))';
  S.layer.append(svg);
  return { svg, lit(/** @type {boolean} */ on) { svg.classList.toggle('is-lit', on); },
    put(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ a = 0, /** @type {number} */ o = 1) { const k = w / 100; svg.style.transform = `translate(${x}px, ${y}px) rotate(${a}deg) scale(${k}) translate(-50px, -47px)`; svg.style.opacity = String(o); } };
}
/**
 * Лист струёй: каждая полоска листа едет к горлышку, сужаясь. @param {CanvasRenderingContext2D} g @param {HTMLCanvasElement} cv
 * @param {{l: number, t: number, w: number, h: number}} p @param {{x: number, y: number}} m горлышко @param {number} q 0 — лист на месте, 1 — весь втянут @param {number} t
 */
function stream(g, cv, p, m, q, t) {
  const N = 130, k = cv.height / p.h, sh = p.h / N;
  // первыми уходят полоски, что ближе к горлышку
  const row = (/** @type {number} */ i) => { const v = i / N, near = Math.abs(p.t + v * p.h - m.y) / p.h; return inn(clamp((q * 1.9 - near * .9)), 2.2); };
  for (let i = 0; i < N; i++) {
    const a = row(i), b = row(i + 1);
    if (a >= 1 && b >= 1) continue;
    const y0 = p.t + i * sh, y1 = y0 + sh, Y0 = mix(y0, m.y, a), Y1 = mix(y1, m.y, b), w = mix(p.w, 9, out(a, 1.6));
    const x = mix(p.l + p.w / 2, m.x, a) + Math.sin(i / 9 + t / 70) * 26 * a * (1 - a) * 4 * .6;
    g.drawImage(cv, 0, i * sh * k, cv.width, sh * k + 1, x - w / 2, Math.min(Y0, Y1), w, Math.abs(Y1 - Y0) + 1.2);
  }
}

/** @type {Effect} */
export const vesselIn = {
  id: 'magic.vesselIn',
  when: (n) => (turnedOn(n, VESSEL) ? { look: vesselOf(n.b.hero, n.b.sheet, n.rules)?.look || 'lamp' } : null),
  pre: ({ app }) => shot(/** @type {HTMLElement} */ (app.querySelector('.sheet-pane'))),
  post: ({ app }, { look }, s) => {
    if (!s) return null;
    const pane = /** @type {HTMLElement} */ (app.querySelector('.sheet-pane')), off = cover(app, s);
    const drop = () => { off(); pane.style.visibility = ''; };
    return { drop, go: () => {
      const S = stage(app, { end: drop }), g = S.g, p = place(app, s);
      const pt = pot(S, look, false), c = { x: S.w / 2, y: S.h * .56 }, W = 170, mp = MOUTH[look] || MOUTH.lamp;
      const m = { x: c.x + (mp[0] - 50) * W / 100, y: c.y + (mp[1] - 47) * W / 100 };
      const COME = 200, PULL = 780, CLOSE = 960, DIVE = 1300;
      let full = false, on = false;
      pt.put(c.x, c.y, 0, 0, 0);
      S.run((t) => {
        // лист прячется в том же кадре, где его уже держит поток, иначе на миг экран пуст
        if (!on) { on = true; off(); pane.style.visibility = 'hidden'; }
        if (t < PULL) stream(g, s.canvas, p, m, part(t, COME, PULL), t);
        // сосуд: вырос, пьёт лист и раздувается, дрогнул, вспыхнул огонёк
        const gulp = part(t, COME, PULL), wob = t > PULL ? Math.exp(-(t - PULL) / 90) * Math.sin((t - PULL) / 24) : 0;
        const w = W * out(part(t, 0, COME), 2.4) * (1 + .05 * Math.sin(t / 40) * (gulp > 0 && gulp < 1 ? 1 : 0) + .1 * wob), dive = inn(part(t, CLOSE, DIVE), 2.4);
        // ныряем: сосуд растёт к глазам, огонёк в середине, вокруг уже видно, что внутри
        pt.put(mix(c.x, c.x + 0, dive), mix(c.y, c.y - 40 * dive, dive), w * (1 + dive * 7), wob * 9 - gulp * (gulp < 1 ? 6 : 0), 1 - inn(part(t, CLOSE + 170, DIVE)));
        if (t >= PULL && !full) { full = true; pt.lit(true); for (let i = 0; i < 26; i++) { const a = rnd(-2.6, -.5), v = rnd(80, 320); S.crumb(m.x, m.y, Math.cos(a) * v, Math.sin(a) * v, { r: rnd(.5, 1.4) }); } }
        if (t >= PULL) S.light(c.x, c.y, 150 + 400 * dive, .4 * part(t, PULL, CLOSE) * (1 - part(t, DIVE - 40, DIVE + 260)), '255, 206, 130');
        if (t >= CLOSE + 90 && pane.style.visibility) {
          pane.style.visibility = '';
          S.move(pane, [{ transform: 'scale(.72)', opacity: 0, filter: 'brightness(1.7) sepia(.5)' }, { transform: 'scale(1)', opacity: 1, filter: 'brightness(1.15) sepia(.25)', offset: .6 }, { transform: 'none', opacity: 1, filter: 'none' }], { duration: 480, easing: 'cubic-bezier(.2, .7, .3, 1)' });
        }
        return t < CLOSE + 600;
      });
    } };
  },
};

/** @type {Effect} */
export const vesselOut = {
  id: 'magic.vesselOut',
  when: ({ a, b, rules }) => (acts(a).includes(VESSEL) && !acts(b).includes(VESSEL) ? { look: vesselOf(a.hero, a.sheet, rules)?.look || 'lamp' } : null),
  pre: ({ app }) => shot(/** @type {HTMLElement} */ (app.querySelector('.sheet-pane'))),
  post: ({ app }, { look }, s) => {
    if (!s) return null;
    const pane = /** @type {HTMLElement} */ (app.querySelector('.sheet-pane')), z = shot(pane), off = cover(app, s);
    if (!z) { off(); return null; }
    const drop = () => { off(); pane.style.visibility = ''; };
    return { drop, go: () => {
      const S = stage(app, { end: drop }), g = S.g, p = place(app, s);
      const pt = pot(S, look, true), c = { x: S.w / 2, y: S.h * .56 }, W = 170, mp = MOUTH[look] || MOUTH.lamp;
      const m = { x: c.x + (mp[0] - 50) * W / 100, y: c.y + (mp[1] - 47) * W / 100 };
      const BACK = 280, RUB = 520, POUR = 1080;
      const inner = document.createElement('canvas');
      inner.width = s.canvas.width; inner.height = s.canvas.height;
      let popped = false, on = false;
      pt.put(c.x, c.y, 0, 0, 0);
      S.run((t) => {
        if (!on) { on = true; off(); pane.style.visibility = 'hidden'; }
        // отъезжаем: лист внутри уменьшается, вокруг него проступает сосуд
        const b = both(part(t, 0, BACK));
        if (b < 1) { const k = mix(1, .16, b); g.globalAlpha = 1 - inn(b, 3); g.drawImage(s.canvas, c.x - (c.x - p.l) * k, c.y - (c.y - p.t) * k, p.w * k, p.h * k); g.globalAlpha = 1; }
        const wob = Math.sin(part(t, BACK, RUB) * Math.PI * 5) * 9 * (1 - part(t, RUB - 60, RUB + 40)), q = part(t, RUB, POUR);
        if (t >= RUB && t < POUR + 40) stream(g, z.canvas, p, m, 1 - out(q, 1.5), t);
        pt.put(c.x, c.y, W * mix(3.4, 1, out(b, 2)) * (1 - inn(part(t, POUR - 90, POUR + 90))), wob, out(b) * (1 - part(t, POUR, POUR + 90)));
        if (t >= RUB && !popped) { popped = true; pt.lit(false); for (let i = 0; i < 34; i++) { const a = rnd(-2.7, -.4), v = rnd(100, 380); S.crumb(m.x, m.y, Math.cos(a) * v, Math.sin(a) * v, { r: rnd(.5, 1.5) }); } }
        if (t >= POUR && pane.style.visibility) { pane.style.visibility = ''; shove(S, m, { push: 9, far: 260, ms: 340 }); }
        return t < POUR + 360;
      });
    } };
  },
};
