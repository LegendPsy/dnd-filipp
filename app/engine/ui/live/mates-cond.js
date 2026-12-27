// ОКНО «ПАРТИЯ», СОСТОЯНИЯ ДРУГА: наложено и прошло (отравление живёт в mates.js, оно было первым).
//
// Карточка друга чувствует то же, что его лист (states.js), только коротко: движется сама карточка, рисунка почти нет.
//  НАЛОЖЕНО. У каждого состояния своё движение: подсекли — карточка грохнулась и медленно встаёт; схватили — сжало с боков и
//     дёргает; испуган — отпрянула и дрожит; окаменел — снизу поднимается камень, и она тяжело садится… В конце на карточку
//     ложится слово.
//  ПРОШЛО. Слово расшатывается и рассыпается, карточка сбрасывает тяжесть: подскочила, по ней прошёл свет, соседи съехались.

import { stage, part, mix, inn, out, both, rnd } from './kit.js';
import { shot } from './shot.js';
import { mateRow, pushed, land, shake } from './mates-kit.js';

/** @typedef {import('./mates-kit.js').Stage} Stage */
/** @typedef {{l: number, t: number, w: number, h: number, x: number, y: number}} Box */
/**
 * Одно состояние: ms — сколько длится до слова; kf — как движется карточка; from — вокруг чего; paint — свет и вещество поверх;
 * beats — тяжёлые мгновения [мс, сила]: соседи вздрагивают, летит пыль; pic — карточку рисует сама сцена, снимком.
 * @typedef {{ms: number, kf?: Keyframe[], from?: string, beats?: [number, number][], dust?: string[],
 *   paint?: (g: CanvasRenderingContext2D, p: Box, t: number, T: number) => void,
 *   pic?: (g: CanvasRenderingContext2D, cv: HTMLCanvasElement, p: Box, t: number, T: number) => void}} Way
 */

const DUST = ['#e9dfcd', '#b8ab96', '#7d725f'];
/** Поднялось, держится, отпустило. @param {number} t @param {number} T @param {number} [a] @param {number} [b] */
const hold = (t, T, a = 260, b = 320) => both(part(t, 0, a)) * (1 - both(part(t, T - b, T)));
/** Ровный цвет по карточке. @param {CanvasRenderingContext2D} g @param {Box} p @param {string} c */
const fill = (g, p, c) => { g.fillStyle = c; g.fillRect(p.l - 20, p.t - 40, p.w + 40, p.h + 80); };
/** Свет сверху вниз. @param {CanvasRenderingContext2D} g @param {number} a @param {number} b @param {[number, string][]} s */
const fall = (g, a, b, s) => { const l = g.createLinearGradient(0, a, 0, b); for (const [q, c] of s) l.addColorStop(q, c); return l; };
/** Дрожь: ряд малых сдвигов. @param {number} n @param {number} a @param {(k: number) => string} [more] @returns {Keyframe[]} */
const shiver = (n, a, more = () => '') => Array.from({ length: n }, (_, i) => ({ transform: `translateX(${(i % 2 ? 1 : -1) * a * (1 - i / n)}px) ${more(i / n)}` }));
const REST = { transform: 'none' };

/** @type {Record<string, Way>} */
const WAYS = {
  // веки сошлись, дрогнули, пытаясь открыться, и разошлись в муть
  'Ослеплённый': { ms: 1500, kf: [REST, { transform: 'scale(.985)', offset: .3 }, { transform: 'scale(.985)', offset: .7 }, REST],
    paint(g, p, t, T) {
      const q = both(part(t, 60, 420)) * (1 - .3 * Math.sin(part(t, 560, 840) * Math.PI)) * (1 - both(part(t, T - 460, T - 60))), H = p.h * .56 * q;
      for (const [edge, d] of [[p.t, 1], [p.t + p.h, -1]]) {
        g.fillStyle = fall(g, edge, edge + d * (H + 14), [[0, 'rgba(9, 9, 14, .97)'], [H / (H + 14), 'rgba(12, 12, 18, .95)'], [1, 'rgba(12, 12, 18, 0)']]);
        g.beginPath();
        g.moveTo(p.l, edge);
        g.lineTo(p.l, edge + d * (H + 10) * .7);
        g.quadraticCurveTo(p.x, edge + d * (H + 16) * 1.25, p.l + p.w, edge + d * (H + 10) * .7);
        g.lineTo(p.l + p.w, edge);
        g.fill();
      }
      fill(g, p, `rgba(205, 208, 214, ${.18 * both(part(t, 700, T - 300)) * (1 - both(part(t, T - 260, T)))})`);
    } },
  // тянется к тёплому свету и покачивается, как заворожённая
  'Очарованный': { ms: 1700, kf: [REST, { transform: 'translateX(9px) rotate(.7deg)', offset: .26 }, { transform: 'translateX(4px) rotate(-.4deg)', offset: .46 }, { transform: 'translateX(10px) rotate(.7deg)', offset: .68 }, REST],
    paint(g, p, t, T) {
      const k = hold(t, T), x = p.l + p.w * (1.02 - .05 * Math.sin(t / 260)), l = g.createRadialGradient(x, p.y, 0, x, p.y, p.w * .85);
      l.addColorStop(0, `rgba(255, 190, 206, ${.72 * k})`);
      l.addColorStop(.45, `rgba(240, 122, 160, ${.34 * k})`);
      l.addColorStop(1, 'rgba(210, 80, 130, 0)');
      g.fillStyle = l;
      g.fillRect(p.l, p.t, p.w, p.h);
    } },
  // прошёл звук, карточка задребезжала, дребезг опал в тишину
  'Оглохший': { ms: 1450, kf: [REST, ...shiver(22, 4.5), REST, REST, REST, REST, REST, REST],
    paint(g, p, t, T) {
      const q = part(t, 0, 620), x = mix(p.l - 40, p.l + p.w + 60, q), l = g.createLinearGradient(x - 90, 0, x + 18, 0);
      l.addColorStop(0, 'rgba(225, 235, 250, 0)');
      l.addColorStop(.85, `rgba(232, 240, 252, ${.6 * (1 - q * .5)})`);
      l.addColorStop(1, 'rgba(232, 240, 252, 0)');
      g.fillStyle = l;
      g.fillRect(p.l, p.t, p.w, p.h);
      fill(g, p, `rgba(120, 128, 142, ${.36 * both(part(t, 380, 760)) * (1 - both(part(t, T - 260, T)))})`);
    } },
  // отпрянула, съёжилась и дрожит на холоде
  'Испуганный': { ms: 1650, kf: [REST, { transform: 'translateX(-13px) scale(.93)', offset: .1, easing: 'linear' }, ...shiver(20, 2.6, () => 'translateX(-11px) scale(.935)'), { transform: 'translateX(-9px) scale(.95)', offset: .8 }, REST],
    paint(g, p, t, T) { const k = hold(t, T, 160, 420); fill(g, p, `rgba(96, 132, 190, ${.2 * k})`); g.fillStyle = fall(g, p.t, p.t + p.h, [[0, `rgba(190, 216, 255, ${.2 * k})`], [1, 'rgba(60, 80, 140, 0)']]); g.fillRect(p.l, p.t, p.w, p.h); } },
  // стиснули с боков и дёргают к себе, она рвётся обратно
  'Схваченный': { ms: 1550, beats: [[210, 3], [760, 3]], kf: [REST, { transform: 'scale(.92, 1.03)', offset: .13 }, { transform: 'translateX(14px) scale(.92, 1.03) rotate(1deg)', offset: .24 }, { transform: 'translateX(-5px) scale(.94, 1.02) rotate(-.5deg)', offset: .42 },
    { transform: 'translateX(12px) scale(.91, 1.04) rotate(.9deg)', offset: .55 }, { transform: 'translateX(4px) scale(.93, 1.02)', offset: .8 }, REST], paint: (g, p, t, T) => sides(g, p, .2, hold(t, T, 200)) },
  // стягивает в три рывка, всё туже
  'Опутанный': { ms: 1600, beats: [[190, 2], [520, 2.5], [850, 3]], kf: [REST, { transform: 'scale(.975, 1)', offset: .1 }, { transform: 'scale(.97, 1) rotate(-.3deg)', offset: .3 }, { transform: 'scale(.945, .99) rotate(.4deg)', offset: .35 },
    { transform: 'scale(.945, .99)', offset: .52 }, { transform: 'scale(.91, .975) rotate(-.4deg)', offset: .57 }, { transform: 'scale(.915, .98)', offset: .84 }, REST], paint: (g, p, t, T) => sides(g, p, .1 + .08 * part(t, 160, 220) + .08 * part(t, 520, 580) + .1 * part(t, 850, 920), hold(t, T, 160)) },
  // обмякла и повисла на одном гвозде
  'Недееспособный': { ms: 1700, from: '14px 14px', kf: [REST, { transform: 'rotate(4.6deg)', offset: .22, easing: 'ease-in-out' }, { transform: 'rotate(1.6deg)', offset: .38, easing: 'ease-in-out' }, { transform: 'rotate(3.6deg)', offset: .54, easing: 'ease-in-out' }, { transform: 'rotate(2.8deg)', offset: .78, easing: 'ease-in-out' }, REST],
    paint: (g, p, t, T) => fill(g, p, `rgba(40, 42, 52, ${.3 * hold(t, T)})`) },
  // от карточки остаётся стеклянное очертание
  'Невидимый': { ms: 1650, 
    // гаснет снимок, а не сама карточка: Safari оставлял на ней слова
    pic(g, cv, p, t, T) { g.globalAlpha = 1 - .92 * both(part(t, 60, 500)) * (1 - both(part(t, T - 460, T - 40))); g.drawImage(cv, p.l, p.t, p.w, p.h); },
    paint(g, p, t, T) {
      const k = hold(t, T, 420, 420), x = p.l + p.w * part(t, 120, T - 200) * 1.3 - p.w * .15, l = g.createLinearGradient(x - 70, p.t, x + 70, p.t + p.h);
      l.addColorStop(0, `rgba(200, 226, 244, ${.16 * k})`);
      l.addColorStop(.5, `rgba(240, 250, 255, ${.9 * k})`);
      l.addColorStop(1, `rgba(200, 226, 244, ${.16 * k})`);
      g.strokeStyle = l;
      g.lineWidth = 2.4;
      g.beginPath();
      g.roundRect(p.l + 1.5, p.t + 1.5, p.w - 3, p.h - 3, 13);
      g.stroke();
    } },
  // свело: рывок, и застыла вполоборота
  'Парализованный': { ms: 1600, beats: [[90, 4]], kf: [REST, { transform: 'rotate(-2deg) scale(1.02)', offset: .05, easing: 'steps(1)' }, { transform: 'rotate(1.6deg) translateX(5px)', offset: .09, easing: 'steps(1)' }, { transform: 'rotate(-1.4deg) translateX(-4px)', offset: .13, easing: 'steps(1)' },
    { transform: 'rotate(1.3deg) translateX(3px)', offset: .17, easing: 'linear' }, { transform: 'rotate(1.3deg) translateX(3px)', offset: .8, easing: 'ease-in-out' }, REST],
    paint(g, p, t, T) { fill(g, p, `rgba(255, 252, 214, ${.4 * (1 - part(t, 40, 300)) * part(t, 0, 40)})`); fill(g, p, `rgba(150, 178, 206, ${.3 * hold(t, T, 220)})`); } },
  // снизу поднимается камень, доходит до верха, карточка тяжело садится, пыль осыпается
  'Окаменевший': { ms: 1900, beats: [[960, 6]], dust: DUST, kf: [REST, { transform: 'none', offset: .44, easing: 'ease-in' }, { transform: 'translateY(9px) scale(1.012, .955)', offset: .51 }, { transform: 'translateY(6px)', offset: .6 }, { transform: 'translateY(6px)', offset: .84 }, REST],
    paint(g, p, t, T) {
      const k = 1 - both(part(t, T - 340, T)), top = mix(p.t + p.h, p.t - 8, both(part(t, 60, 880)));
      g.fillStyle = fall(g, p.t, p.t + p.h, [[0, `rgba(178, 172, 160, ${.86 * k})`], [.5, `rgba(136, 131, 122, ${.88 * k})`], [1, `rgba(98, 94, 88, ${.92 * k})`]]);
      g.beginPath();
      g.moveTo(p.l - 4, p.t + p.h + 20);
      for (let i = 0; i <= 26; i++) g.lineTo(p.l - 4 + (p.w + 8) * i / 26, top + Math.sin(i * 2.4) * 4 + Math.sin(i * 5.1) * 3);
      g.lineTo(p.l + p.w + 4, p.t + p.h + 20);
      g.fill();
    } },
  // подсекли: грохнулась навзничь, отскочила и медленно встаёт
  'Сбитый с ног': { ms: 1800, from: '50% 100%', beats: [[270, 8]], dust: DUST, kf: [REST, { transform: 'rotate(-3deg) translateY(-7px)', offset: .07, easing: 'cubic-bezier(.6, 0, 1, .6)' }, { transform: 'scale(1.03, .34)', offset: .15, easing: 'ease-out' }, { transform: 'scale(1, .5)', offset: .23, easing: 'ease-in' },
    { transform: 'scale(1.02, .36)', offset: .3 }, { transform: 'scale(1.01, .38)', offset: .56, easing: 'ease-in-out' }, { transform: 'scale(1, .72)', offset: .74, easing: 'ease-in-out' }, { transform: 'scale(1, .66)', offset: .82, easing: 'ease-in-out' }, REST] },
  // удар в голову: карточка разошлась надвое и медленно сводится в одну
  'Ошеломлённый': { ms: 1700, beats: [[40, 5]],
    pic(g, cv, p, t, T) {
      const d = 20 * Math.exp(-t / 900) * (1 - both(part(t, T - 420, T - 40))), u = Math.sin(t / 210);
      for (const [k, a] of [[1, 1], [-1, .5]]) {
        g.globalAlpha = a;
        g.drawImage(cv, p.l + k * d * (.55 + .45 * u), p.t + k * d * .3 * Math.cos(t / 260), p.w, p.h);
      }
    },
    paint: (g, p, t) => fill(g, p, `rgba(255, 246, 220, ${.34 * (1 - part(t, 30, 260)) * part(t, 0, 30)})`) },
  // свет уходит сверху вниз, карточка оседает
  'Бессознательный': { ms: 1800, from: '50% 100%', beats: [[840, 4]], kf: [REST, { transform: 'rotate(.8deg)', offset: .18, easing: 'ease-in' }, { transform: 'translateY(8px) rotate(1.8deg) scale(1.01, .93)', offset: .47 }, { transform: 'translateY(5px) rotate(1.5deg) scale(1, .95)', offset: .56 }, { transform: 'translateY(5px) rotate(1.5deg) scale(1, .95)', offset: .8, easing: 'ease-in-out' }, REST],
    paint(g, p, t, T) {
      const k = 1 - both(part(t, T - 380, T)), y = mix(p.t - 50, p.t + p.h + 6, both(part(t, 80, 900)));
      g.fillStyle = fall(g, y - 10, y + 50, [[0, `rgba(8, 9, 16, ${.86 * k})`], [1, 'rgba(8, 9, 16, 0)']]);
      g.fillRect(p.l - 10, p.t - 20, p.w + 20, p.h + 50);
    } },
  // два тяжёлых вдоха, и каждый раз не поднимается до конца
  'Истощение': { ms: 1950, from: '50% 100%', kf: [REST, { transform: 'scale(1.012, .9)', offset: .2, easing: 'ease-in-out' }, { transform: 'scale(1, .985)', offset: .4, easing: 'ease-in-out' }, { transform: 'scale(1.016, .87)', offset: .62, easing: 'ease-in-out' }, { transform: 'scale(1.01, .9)', offset: .78, easing: 'ease-in-out' }, REST],
    paint: (g, p, t, T) => { const k = hold(t, T, 420); g.fillStyle = fall(g, p.t, p.t + p.h, [[0, `rgba(20, 18, 24, ${.62 * k})`], [1, `rgba(60, 46, 40, ${.22 * k})`]]); g.fillRect(p.l, p.t - 10, p.w, p.h + 20); } },
};

/** Сжали с боков: тень от краёв внутрь. @param {CanvasRenderingContext2D} g @param {Box} p @param {number} w доля ширины @param {number} k */
function sides(g, p, w, k) {
  const l = g.createLinearGradient(p.l, 0, p.l + p.w, 0);
  l.addColorStop(0, `rgba(10, 9, 13, ${.82 * k})`);
  l.addColorStop(w, 'rgba(10, 9, 13, 0)');
  l.addColorStop(1 - w, 'rgba(10, 9, 13, 0)');
  l.addColorStop(1, `rgba(10, 9, 13, ${.82 * k})`);
  g.fillStyle = l;
  g.fillRect(p.l, p.t, p.w, p.h);
}

/** Вещество поверх карточки: движется вместе с ней. @param {Stage} S @param {HTMLElement} r @param {Box} p где она лежит в покое @param {() => void} f */
function over(S, r, p, f) {
  const g = S.g, st = getComputedStyle(r), m = new DOMMatrix(st.transform), [ox, oy] = st.transformOrigin.split(' ').map(parseFloat), x = p.l + ox, y = p.t + oy;
  g.save();
  g.translate(x, y);
  g.transform(m.a, m.b, m.c, m.d, m.e, m.f);
  g.translate(-x, -y);
  g.beginPath();
  g.roundRect(p.l, p.t, p.w, p.h, 14);
  g.clip();
  f();
  g.restore();
}

/** @type {Record<string, (app: HTMLElement, e: import('./mates-kit.js').MateEvent, o: import('./mates-kit.js').Turn) => void>} */
export const COND_SCENES = {
  cond(app, e, o) {
    const name = e.n || '', way = WAYS[name] || WAYS[name.replace(/ \d+$/, '')] || WAYS['Недееспособный'];
    const S = stage(app, { end: o.done }), g = S.g, r = mateRow(app, e.seat);
    if (!r) { S.end(); return; }
    const p = S.at(r), T = way.ms, pic = way.pic ? shot(r) : null;
    if (way.from) { r.style.transformOrigin = way.from; S.back(() => { r.style.transformOrigin = ''; }); }
    if (way.kf) S.move(r, way.kf, { duration: T });
    for (const [ms, k] of way.beats || []) {
      S.when(ms, () => {
        shake(S, e.seat, p.y, k);
        if (way.dust) for (let i = 0; i < 34; i++) S.crumb(rnd(p.l, p.l + p.w), p.t + p.h - 2, rnd(-150, 150), rnd(-120, -20), { ramp: way.dust.map((c, j) => [(j + 1) / 3, c]), fall: 360, r: rnd(.7, 2.1), life: rnd(.4, .9), len: 0 });
      });
    }
    let show = () => {}, turned = false;
    if (pic) S.when(40, () => { show = S.hide(r); });
    S.run((t) => {
      if (t < T) {
        if (pic && t > 45) { way.pic?.(g, pic.canvas, p, t, T); g.globalAlpha = 1; }
        if (way.paint) over(S, r, p, () => way.paint?.(g, p, t, T));
      } else if (!turned) {
        turned = true;
        show();
        pushed(S, o.turn);
        land(S, e.seat, name);
      }
      return t < T + 440;
    });
  },

  uncond(app, e, o) {
    const S = stage(app, { end: o.done }), g = S.g, r = mateRow(app, e.seat), name = e.n || '';
    const tag = [...(r?.querySelectorAll('.party-tag') || [])].find((x) => x.textContent?.startsWith(name));
    if (!r || !tag) { S.end(); return; }
    const p = S.at(r), b = S.at(tag), pic = shot(/** @type {HTMLElement} */ (tag)), CRACK = 520, TURN = 860, END = TURN + 620;
    S.move(tag, [REST, ...shiver(14, -3.5).reverse(), { transform: 'none' }], { duration: CRACK });
    S.move(r, [REST, { transform: 'translateY(4px) scale(1.006, .965)' }], { duration: CRACK, easing: 'ease-in', fill: 'forwards' });
    /** Кусок слова: откуда вырезан и как летит. @type {{x: number, w: number, dx: number, dy: number, vx: number, vy: number, a: number, s: number}[]} */
    const bits = [];
    let done = false;
    S.run((t, dt) => {
      if (t >= CRACK && !bits.length) { // слово раскололось и отлетело
        S.hide(tag);
        const n = Math.max(4, Math.round(b.w / 14));
        for (let i = 0; i < n; i++) bits.push({ x: b.w * i / n, w: b.w / n, dx: 0, dy: 0, vx: ((i + .5) / n - .5) * 190 + rnd(-30, 30), vy: rnd(-190, -90), a: 0, s: rnd(-6, 6) });
        for (let i = 0; i < 26; i++) S.crumb(rnd(b.l, b.l + b.w), rnd(b.t, b.t + b.h), rnd(-90, 90), rnd(-150, -20), { r: rnd(.6, 1.7), life: rnd(.35, .75), fall: 420, len: .004 });
        r.getAnimations().forEach((a) => a.cancel());
        S.move(r, [{ transform: 'translateY(4px) scale(1.006, .965)' }, { transform: 'translateY(-9px) scale(.996, 1.015)', offset: .42, easing: 'ease-in' }, REST], { duration: TURN - CRACK, easing: 'ease-out' });
      }
      const gone = part(t, CRACK + 160, CRACK + 520);
      for (const c of bits) {
        c.vy += 620 * dt;
        c.dx += c.vx * dt;
        c.dy += c.vy * dt;
        c.a += c.s * dt;
        if (gone >= 1 || !pic) continue;
        const k = pic.canvas.width / b.w;
        g.save();
        g.globalAlpha = 1 - gone;
        g.translate(b.l + c.x + c.w / 2 + c.dx, b.y + c.dy);
        g.rotate(c.a);
        g.drawImage(pic.canvas, c.x * k, 0, c.w * k, pic.canvas.height, -c.w / 2, -b.h / 2, c.w, b.h);
        g.restore();
      }
      if (t >= TURN && !done) {
        done = true;
        pushed(S, o.turn);
        shake(S, e.seat, p.y, 3);
      }
      const now = mateRow(app, e.seat), q = part(t, CRACK + 40, END - 60);
      if (now && q > 0 && q < 1) { // стало легко: снизу вверх прошёл свет
        const at = S.at(now), y = mix(at.t + at.h + 40, at.t - 60, inn(q, 1.2) * .5 + out(q, 1.2) * .5), k = Math.sin(q * Math.PI);
        g.save();
        g.beginPath();
        g.roundRect(at.l, at.t, at.w, at.h, 14);
        g.clip();
        g.fillStyle = fall(g, y - 34, y + 60, [[0, 'rgba(255, 240, 214, 0)'], [.35, `rgba(255, 242, 218, ${.5 * k})`], [1, 'rgba(255, 220, 170, 0)']]);
        g.fillRect(at.l, at.t, at.w, at.h);
        g.restore();
      }
      return t < END;
    });
  },
};
