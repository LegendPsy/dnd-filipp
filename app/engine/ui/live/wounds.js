// РАНА ПО ВИДУ УРОНА. Ход раны прежний, одобренный (body.js, «РАНИЛИ»): удар приходится в полосу хитов там, где они теперь
// кончаются, отбитый кусок покидает лист, в сердце убыло и плещется. Меняется только то, ЧЕМ ударило, и что от этого стало
// с куском: он сломан так, как ломает именно это вещество. Вид урона не назван: рана прежняя.
//
// СЦЕНАРИИ (кто принёс → касание → что с куском → чем кончилось)
//  дробящий   булава падает на лист, как на стол, рукоять у нижнего края; отскок. Кусок в щебень и пыль, он сыплется с листа.
//  колющий    стрела входит в полосу и дрожит; от прокола лучи. Древко тянет вниз, стрела выпадает и уносит кусок на себе.
//  рубящий    лезвие проходит наискось и не останавливается. Кусок целый, со срезанным краем, сползает по срезу и падает.
//  огонь      прилетает сгусток пламени и разбивается. Кусок горит от точки удара к краям: жар, уголь, искры вверх.
//  холод      ледяной осколок бьётся о полосу, иней бежит по куску и схватывает его. Промёрзшее лопается, льдинки падают.
//  электро    разряд от края листа в полосу, ветки уходят по стеклу к сердцу, и его дважды сводит. Кусок рассыпается искрами.
//  звук       фронт сжатого воздуха проходит через полосу. Она звенит, как струна, и вызвенивший кусок осыпается пылью.
//  кислота    летит тягучий ком, шлёпает. Кусок плавится, оплывает вниз каплями, капли шипят там, куда упали.
//  яд         тяжёлый пар наползает на полосу. Кусок мутнеет, пузырится, пузыри лопаются, и он вытекает.
//  некротика  в кусок впиваются нити и вытягивают из него цвет: жизнь уходит по нитям за край листа, хиты убывают, пока
//             тянут. Остаётся серая шелуха, она осыпается прахом.
//  излучение  сверху на кусок падает столб света. Он прожигает кусок сверху вниз тонкой золотой кромкой; прожжённое
//             уходит вверх по столбу светлыми пылинками.
//  психика    снаружи не прилетает ничего: полоса сама двоится, половины расходятся и схлопываются. От этого кусок лопается.
//  силовое    сухой толчок: сверху бьёт плотный фронт сжатой силы и вышибает кусок целиком. Он летит прямо, без веса, и на лету расходится в щепу.
// Слабая и сильная рана отличаются силой: величиной куска, толчком, числом осколков. Второго рисунка для сильной нет.

import { part, mix, inn, out, rnd, clamp, shove } from './kit.js';
import { shot } from './shot.js';
import { fxStage } from '../roll-fx/stage.js';
import { MATTER, ICE, STONE, ACID, VENOM } from '../roll-fx/matter.js';
import { arc, crack, blade, trace } from '../roll-fx/draw.js';

/** @typedef {import('./kit.js').Stage} Stage */
/** @typedef {{l: number, t: number, w: number, h: number}} Box */
/** @typedef {{pts: number[][], x: number, y: number, vx: number, vy: number, a: number, w: number, c: string, edge?: string}} Chip */
/**
 * @typedef {{S: Stage, F: import('../roll-fx/stage.js').Fx, g: CanvasRenderingContext2D, x0: number, x1: number, t: number, h: number, w: number, cx: number, cy: number, k: number, force: number,
 *   big: number, cv: HTMLCanvasElement, tone: (f: number) => string, body: HTMLElement, seal: HTMLElement, view: {w: number, h: number}, jolt: (x: number, y: number, push?: number) => void, chips: (o?: any) => Chip[], put: (q: number) => void}} Bit
 *   x0…x1, t, h — место куска; big — во сколько раз сцена крупнее от силы; cv — сам кусок; tone — цвет полосы в доле f
 */
/** @typedef {{hit: number, ms: number, slow?: number, strike: () => void, step: (t: number, dt: number) => void}} Wound hit — касание; ms — конец; slow — хиты убывают столько мс, а не разом */

const hex = (/** @type {number[]} */ c, a = 1) => `rgba(${c.map(Math.round).join()}, ${a})`;

/** Крупинки, на которые распадается кусок; каждой свой час at(доля по ширине, доля по высоте). @param {Bit} P @param {number} size @param {(x: number, y: number) => number} at */
function grains(P, size, at) {
  const nx = Math.max(3, Math.round(P.w / size)), ny = Math.max(3, Math.round(P.h / size)), w = P.w / nx, h = P.h / ny;
  /** @type {{x: number, y: number, w: number, h: number, go: number, a: number, b: number, sx: number, sy: number}[]} */
  const list = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) list.push({ x: P.x0 + i * w, y: P.t + j * h, w, h, go: at((i + .5) / nx, (j + .5) / ny), a: rnd(-1, 1), b: Math.random(), sx: i / nx, sy: j / ny });
  return { list, w, h, /** Часть куска на своём месте или рядом. @param {CanvasRenderingContext2D} g @param {any} c @param {number} x @param {number} y @param {number} [s] */
    put(g, c, x, y, s = 1) { const W = P.cv.width, H = P.cv.height; g.drawImage(P.cv, c.sx * W, c.sy * H, W / nx, H / ny, x + w * (1 - s) / 2, y + h * (1 - s) / 2, w * s + .35, h * s + .35); } };
}
/** Осколки падают с листа, крутясь. @param {CanvasRenderingContext2D} g @param {Chip[]} list @param {number} dt @param {number} o @param {number} [fall] */
export function fallChips(g, list, dt, o, fall = 1500) {
  g.globalAlpha = Math.max(0, o);
  for (const c of list) {
    c.vy += fall * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.w * dt;
    g.save();
    g.translate(c.x, c.y);
    g.rotate(c.a);
    g.beginPath();
    c.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
    g.fillStyle = c.c; g.fill();
    g.strokeStyle = c.edge || 'rgba(255, 226, 205, .75)'; g.lineWidth = 1; g.stroke();
    g.restore();
  }
  g.globalAlpha = 1;
}
/** Вещество бьёт в точку так же, как в поле броска. @param {Bit} P @param {string} m @param {{x: number, y: number}} dir @param {number} [k] */
const strike = (P, m, dir, k = 1) => MATTER[m].hit(P.F, P.cx, P.cy, k * (.55 + P.k * .9), dir, null, true);

/**
 * Откуда прилетело: место всегда за краем экрана, чтобы начала не было видно (Алексей 2026-12-26). На телефоне шапка у правого
 * края, и бьют снизу справа; на планшете и компьютере она слева вверху, и бьют сверху слева.
 * @param {Bit} P @param {number} [drop] насколько ниже, доля пути
 */
const from = (P, drop = 1.25) => { const d = P.view.w + 24 - P.cx; return d < 360 ? { x: P.cx + d, y: P.cy + d * drop, wide: false } : { x: P.cx - 130 * P.big, y: -44 * P.big, wide: true }; };

/** Дробящий. @param {Bit} P @returns {Wound} */
function blunt(P) {
  const HIT = 170, top = from(P).wide, L = (top ? 190 : 150) * P.big, ang = top ? Math.atan2(-150, -112) : Math.atan2(150, 92), R = 17 * P.big;
  /** @type {Chip[]} */
  let list = [];
  // булава поднята над листом: чем выше голова, тем она крупнее и ближе к руке
  const mace = (/** @type {number} */ up, /** @type {number} */ far, /** @type {number} */ o) => {
    const g = P.g, off = top ? -far : far, c = Math.cos(up), s = 1 + 1.1 * Math.sin(up), ex = P.cx + Math.cos(ang) * L + off, ey = P.cy + Math.sin(ang) * L + off * 1.4, d = L * c;
    g.save(); g.globalAlpha = o; g.translate(ex, ey); g.rotate(ang + Math.PI);
    const p = g.createLinearGradient(0, -4, 0, 4); p.addColorStop(0, '#8d6a48'); p.addColorStop(.45, '#5c4230'); p.addColorStop(1, '#2f2119');
    g.fillStyle = p; g.beginPath(); g.moveTo(-26, -3.2 * P.big); g.lineTo(d, -3.6 * s * P.big); g.lineTo(d, 3.6 * s * P.big); g.lineTo(-26, 3.2 * P.big); g.closePath(); g.fill();
    g.fillStyle = '#3b2a20'; for (let i = 0; i < 6; i++) g.fillRect(-20 + i * 9, -3.6 * P.big, 3, 7.2 * P.big);
    g.translate(d, 0); g.scale(s, s);
    // шесть граней головы: свет сверху слева
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, b = a + Math.PI / 4, l = Math.cos(a + Math.PI / 8 + ang + Math.PI + 2.2); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * R, Math.sin(a) * R); g.lineTo(Math.cos(a + .39) * R * 1.24, Math.sin(a + .39) * R * 1.24); g.lineTo(Math.cos(b) * R, Math.sin(b) * R); g.closePath(); const v = 96 + 74 * l; g.fillStyle = `rgb(${v | 0}, ${(v * 1.01) | 0}, ${(v * 1.1) | 0})`; g.fill(); g.strokeStyle = 'rgba(20, 18, 26, .5)'; g.lineWidth = .8; g.stroke(); }
    g.fillStyle = '#c9c6d2'; g.beginPath(); g.arc(-R * .18, -R * .18, R * .36, 0, 7); g.fill();
    g.restore();
  };
  return { hit: HIT, ms: HIT + 760,
    strike() {
      P.jolt(-2, 9, 13);
      list = P.chips({ up: 1.05, size: .72 });
      crack(P.F, P.cx, P.cy, { n: 7, len: 46 * P.big, ms: 520, dir: 1.57, spread: 4.4 });
      for (let i = Math.round(9 + 16 * P.k); i--;) { const a = rnd(0, 6.28), v = rnd(50, 260) * P.force; P.F.shard(P.cx + rnd(-.5, .5) * P.w, P.cy, Math.cos(a) * v, Math.sin(a) * v + 40, rnd(1.6, 3.8), STONE); }
      for (let i = 7; i--;) { const a = rnd(0, 6.28); P.F.puff('dust', P.cx, P.cy + 4, Math.cos(a) * 130, Math.sin(a) * 90 + 20, 9, 34 * P.big, rnd(.4, .75), { lo: true, a: .8 }); }
    },
    step(t, dt) {
      if (list.length) fallChips(P.g, list, dt, 1 - part(t, HIT + 480, HIT + 720));
      const up = t < HIT ? 1.25 * (1 - inn(t / HIT, 2.2)) : .5 * Math.sin(out(part(t, HIT, HIT + 330)) * Math.PI * .62);
      if (t < HIT + 420) mace(up, t < HIT ? 0 : 190 * inn(part(t, HIT + 110, HIT + 420), 2), t < HIT ? part(t, 0, 50) : 1);
    } };
}

/** Колющий. @param {Bit} P @returns {Wound} */
function pierce(P) {
  const HIT = 130, OFF = 420, ang = Math.atan2(150, 118) + Math.PI, L = 74 * P.big, deep = 9;
  /** @type {Chip | null} */
  let bit = null;
  /** Стрела: остриё в начале координат, древко назад. @param {number} hide сколько наконечника уже внутри */
  const arrow = (/** @type {number} */ hide) => {
    const g = P.g;
    g.save(); g.beginPath(); g.rect(-L - 20, -14, L + 20 - hide, 28); g.clip();
    const w = g.createLinearGradient(0, -2, 0, 2); w.addColorStop(0, '#d9b98a'); w.addColorStop(1, '#7d5b38');
    g.fillStyle = w; g.fillRect(-L, -1.5, L - 10, 3);
    g.fillStyle = '#dfe3ea'; g.beginPath(); g.moveTo(2, 0); g.lineTo(-13, -4.6); g.lineTo(-10, 0); g.lineTo(-13, 4.6); g.closePath(); g.fill();
    g.fillStyle = '#8f96a4'; g.beginPath(); g.moveTo(2, 0); g.lineTo(-10, 0); g.lineTo(-13, 4.6); g.closePath(); g.fill();
    for (const s of [-1, 1]) { g.fillStyle = s < 0 ? '#e9dfd0' : '#b9a994'; g.beginPath(); g.moveTo(-L + 20, s * 1.4); g.lineTo(-L + 12, s * 6.4); g.lineTo(-L - 4, s * 6.4); g.lineTo(-L + 2, s * 1.4); g.closePath(); g.fill(); }
    g.restore();
  };
  let fx = 0, fy = 0, vy = 0, fa = 0;
  return { hit: HIT, ms: OFF + 640,
    strike() {
      P.jolt(-6, -5, 7);
      crack(P.F, P.cx, P.cy, { n: 6, len: 24 * P.big, ms: 620 });
      for (let i = Math.round(8 + 10 * P.k); i--;) { const a = ang + Math.PI + rnd(-.7, .7), v = rnd(80, 360) * P.force; P.F.shard(P.cx, P.cy, Math.cos(a) * v, Math.sin(a) * v, rnd(1.2, 2.8), ['#ffb3a0', '#b5342e', 'rgba(255, 230, 215, .7)']); }
      bit = P.chips({ whole: true })[0];
    },
    step(t, dt) {
      const g = P.g, s = t - HIT;
      const away = t < HIT ? (1 - t / HIT) * 330 : 0, buzz = s > 0 ? Math.exp(-s / 130) * Math.sin(s / 11) * .13 : 0;
      if (t > OFF) { vy += 1400 * dt; fy += vy * dt; fx += 26 * dt; fa += 1.5 * dt; }
      const o = 1 - part(t, OFF + 380, OFF + 600);
      g.save(); g.globalAlpha = o; g.translate(P.cx + fx, P.cy + fy); g.rotate(fa);
      // кусок надет на стрелу и падает вместе с ней
      if (bit) { const sag = .16 * inn(part(t, HIT + 170, OFF)); g.save(); g.rotate(-sag); g.beginPath(); bit.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip(); g.drawImage(P.cv, -P.w / 2, -P.h / 2, P.w, P.h); g.restore(); g.save(); g.rotate(-sag); g.beginPath(); bit.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.strokeStyle = 'rgba(255, 226, 205, .8)'; g.lineWidth = 1; g.stroke(); g.restore(); }
      g.rotate(ang + buzz); g.translate(-away + (s > 0 ? deep * out(part(s, 0, 40)) : 0), 0);
      if (away > 20) { g.strokeStyle = 'rgba(255, 244, 224, .3)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-L, 0); g.lineTo(-L - 60, 0); g.stroke(); }
      arrow(s > 0 ? deep : -4);
      g.restore();
    } };
}

/** Рубящий. @param {Bit} P @returns {Wound} */
function slash(P) {
  const HIT = 110, R = 118 * P.big, tilt = P.h * .55;
  // дуга лезвия проходит через точку удара, центр ниже и левее: это взмах, а не прямая
  const at = (/** @type {number} */ q) => /** @type {[number, number]} */ ([P.cx + 96 * P.big - q * 192 * P.big, P.cy - 62 * P.big + q * 124 * P.big - Math.sin(q * Math.PI) * 26 * P.big + 26 * P.big]);
  let x = 0, y = 0, vx = 0, vy = 0, a = 0, done = false;
  return { hit: HIT, ms: 900,
    strike() {
      done = true;
      P.jolt(-9, 4, 9);
      for (let i = Math.round(14 + 20 * P.k); i--;) P.F.spark(P.cx + rnd(-10, 10), P.cy + rnd(-4, 4), rnd(-420, -60) * P.force, rnd(-60, 260) * P.force, 'steel', { life: rnd(.2, .5), fall: 900 });
    },
    step(t, dt) {
      const g = P.g;
      if (done) {
        // срезанный кусок сначала съезжает вдоль среза, потом падает целиком
        const s = t - HIT - 60;
        if (s > 0) { const free = part(s, 90, 150); vx = mix(-34, vx, free); vy = free > 0 ? vy + 1500 * dt : 26; x += (s < 120 ? 22 : -30) * dt; y += vy * dt; a += (free > 0 ? 2.6 : .4) * dt; }
        const o = 1 - part(t, 640, 860);
        g.save(); g.globalAlpha = o; g.translate(P.cx + x, P.cy + y); g.rotate(a);
        const w = P.w / 2, h = P.h / 2;
        const path = () => { g.beginPath(); g.moveTo(-w + tilt, -h); g.lineTo(w, -h); g.lineTo(w, h); g.lineTo(-w, h); g.closePath(); };
        path(); g.save(); g.clip(); g.drawImage(P.cv, -w, -h, P.w, P.h); g.restore();
        g.strokeStyle = 'rgba(255, 226, 205, .7)'; g.lineWidth = 1; g.stroke();
        g.strokeStyle = '#fff6ea'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-w + tilt, -h); g.lineTo(-w, h); g.stroke();
        g.restore();
      }
      if (t < 300) {
        const q1 = clamp(t / 210), q0 = clamp((t - 74) / 210), o = 1 - part(t, 200, 300);
        g.globalAlpha = o; g.globalCompositeOperation = 'lighter';
        blade(g, at, q0, q1, R * .15, 'rgba(150, 176, 230, .34)');
        g.globalCompositeOperation = 'source-over';
        blade(g, at, Math.max(q0, q1 - .34), q1, R * .085, '#f7f5ff');
        g.globalAlpha = 1;
      }
    } };
}

/** Сгусток вещества летит к куску от src, по умолчанию от нижнего правого края. @param {Bit} P @param {number} HIT @param {(x: number, y: number, vx: number, vy: number, q: number, dt: number) => void} each @param {number} [bow] @param {{x: number, y: number}} [src] */
function flight(P, HIT, each, bow = 46, src = { x: P.view.w - P.cx < 340 ? P.view.w + 20 : P.cx + 190 * P.big, y: P.cy + 230 * P.big }) {
  const sx = src.x, sy = src.y;
  const at = (/** @type {number} */ q) => [mix(sx, P.cx, q) - Math.sin(q * Math.PI) * bow, mix(sy, P.cy, q) - Math.sin(q * Math.PI) * bow * .4];
  return (/** @type {number} */ t, /** @type {number} */ dt) => {
    if (t >= HIT) return;
    const q = inn(t / HIT, 1.35), [x, y] = at(q), [a, b] = at(q + .02), l = Math.hypot(a - x, b - y) || 1, v = Math.hypot(P.cx - sx, P.cy - sy) / HIT * 1000;
    each(x, y, (a - x) / l * v, (b - y) / l * v, q, dt);
  };
}

/** Огонь. @param {Bit} P @returns {Wound} */
function fire(P) {
  const HIT = 210, BURN = 460, N = grains(P, 1.7, (x, y) => 40 + BURN * Math.abs(x - .5) * 1.7 + y * -50 + rnd(0, 120));
  let on = false;
  const fly = flight(P, HIT, (x, y, vx, vy, q, dt) => {
    for (let i = 4; i--;) P.F.puff('fire', x - vx * dt * i / 4 + rnd(-3, 3), y - vy * dt * i / 4 + rnd(-3, 3), vx * .16, vy * .16, 9 * P.big, 17 * P.big, rnd(.14, .26), { add: true, lo: i > 1 });
    if (Math.random() < .6) P.F.spark(x, y, vx * .2 + rnd(-60, 60), vy * .2 + rnd(-60, 60), 'fire', { life: rnd(.2, .5) });
  });
  return { hit: HIT, ms: HIT + 40 + BURN + 520,
    strike() { on = true; strike(P, 'fire', { x: -.6, y: -.8 }, .9); P.jolt(-4, -5, 8); },
    step(t, dt) {
      fly(t, dt);
      if (!on) return;
      const g = P.g, s = t - HIT;
      for (const c of N.list) {
        const age = s - c.go;
        if (age < 0) { N.put(g, c, c.x, c.y); continue; }
        if (age > 420) continue;
        // жар, потом уголь: он съёживается и рассыпается
        const q = age / 420, r = age < 110 ? [255, mix(236, 128, age / 110), mix(150, 34, age / 110)] : [mix(214, 34, part(age, 110, 260)), mix(74, 24, part(age, 110, 260)), mix(24, 26, part(age, 110, 260))];
        const z = 1 - inn(part(q, .5, 1), 1.4);
        g.fillStyle = hex(r); g.fillRect(c.x + c.w * (1 - z) / 2, c.y + c.h * (1 - z) + inn(part(q, .55, 1)) * 5, c.w * z + .3, c.h * z + .3);
        if (age < 110 && Math.random() < dt * 4) P.F.puff('fire', c.x, c.y, rnd(-10, 10), rnd(-70, -30), 4, 11 * P.big, rnd(.2, .36), { add: true });
        if (age < 200 && Math.random() < dt * 1.5) P.F.spark(c.x, c.y, rnd(-26, 26), rnd(-150, -40), 'fire', { fall: -60, life: rnd(.35, .8), r: rnd(.5, 1.1) });
      }
    } };
}

/** Холод. @param {Bit} P @returns {Wound} */
function cold(P) {
  const HIT = 180, SNAP = HIT + 300, far = Math.max(P.w * .7, 22) + 12;
  /** @type {Chip[]} */
  let list = [];
  let on = false, broke = false;
  // иней: иглы от точки удара, каждая со своей длиной и веточками
  const ice = Array.from({ length: 26 }, (_, i) => { const a = (i + rnd(-.4, .4)) / 26 * 6.283; return { a, l: far * rnd(.5, 1.1), b: rnd(.3, .8) }; });
  const fly = flight(P, HIT, (x, y, vx, vy, q, dt) => {
    const g = P.g, a = Math.atan2(vy, vx), r = 11 * P.big;
    P.F.puff('cold', x, y, vx * .1, vy * .1, 8, 20 * P.big, rnd(.25, .45), { lo: true, a: .9 });
    if (Math.random() < .7) P.F.spark(x, y, rnd(-40, 40), rnd(-40, 40), 'cold', { fall: 120, len: .006 });
    g.save(); g.translate(x, y); g.rotate(a);
    for (const [c, pts] of /** @type {[string, number[][]][]} */ ([['#e9f5ff', [[r * 1.7, 0], [-r * .4, -r * .62], [-r * 1.5, -r * .1], [-r * .3, r * .1]]], ['#8fb8e6', [[r * 1.7, 0], [-r * .3, r * .1], [-r * 1.5, -r * .1], [-r * .6, r * .55]]]])) { trace(g, /** @type {any} */ (pts)); g.closePath(); g.fillStyle = c; g.fill(); }
    g.restore();
  }, 30);
  return { hit: HIT, ms: SNAP + 760,
    strike() { on = true; strike(P, 'cold', { x: -.6, y: -.8 }, .7); P.jolt(-4, -5, 7); },
    step(t, dt) {
      fly(t, dt);
      if (!on) return;
      const g = P.g, s = t - HIT;
      if (!broke) {
        const q = out(part(s, 0, 220), 1.6), shake = t > SNAP - 90 ? rnd(-.8, .8) : 0;
        g.drawImage(P.cv, P.x0 + shake, P.t, P.w, P.h);
        g.save(); g.beginPath(); g.rect(P.x0 + shake, P.t, P.w, P.h); g.clip();
        const f = g.createRadialGradient(P.cx, P.cy, 0, P.cx, P.cy, far * q + 1); f.addColorStop(0, 'rgba(232, 245, 255, .92)'); f.addColorStop(.75, 'rgba(176, 212, 246, .82)'); f.addColorStop(1, 'rgba(176, 212, 246, 0)');
        g.fillStyle = f; g.fillRect(P.x0 - 2, P.t, P.w + 4, P.h); g.restore();
        g.strokeStyle = 'rgba(244, 251, 255, .95)'; g.lineWidth = 1.1; g.lineCap = 'round';
        // иглы вылезают за край куска: холод не остановился на нём
        g.beginPath();
        for (const n of ice) { const l = n.l * q, c = Math.cos(n.a), e = Math.sin(n.a) * .62; g.moveTo(P.cx + c * l * .2, P.cy + e * l * .2); g.lineTo(P.cx + c * l, P.cy + e * l); const m = l * n.b; for (const d of [-.6, .6]) { g.moveTo(P.cx + c * m, P.cy + e * m); g.lineTo(P.cx + c * m + Math.cos(n.a + d) * l * .2, P.cy + e * m + Math.sin(n.a + d) * l * .2); } }
        g.stroke();
        if (t >= SNAP) {
          broke = true;
          list = P.chips({ up: .5, size: .9 }).map((c) => ({ ...c, c: Math.random() < .5 ? '#cfe6fb' : '#9cc4ec', edge: 'rgba(255, 255, 255, .9)' }));
          P.jolt(1, 3, 5);
          for (let i = 14; i--;) { const a = rnd(0, 6.28), v = rnd(40, 200); P.F.shard(P.cx + rnd(-.5, .5) * P.w, P.cy, Math.cos(a) * v, Math.sin(a) * v, rnd(1.4, 3.6), ICE); }
          for (let i = 6; i--;) P.F.puff('cold', P.x0 + rnd(0, P.w), P.cy, rnd(-40, 40), rnd(-10, 50), 8, 26 * P.big, rnd(.4, .8), { lo: true, a: .8 });
        }
        return;
      }
      fallChips(g, list, dt, 1 - part(t, SNAP + 480, SNAP + 720));
    } };
}

/** Электричество. @param {Bit} P @returns {Wound} */
function elec(P) {
  const HIT = 60;
  /** @type {Chip[]} */
  let list = [];
  const s0 = P.S.at(P.seal), far = from(P, 1.5);
  return { hit: HIT, ms: 820,
    strike() {
      // разряд приходит мгновенно и живёт, пока не стечёт в стекло
      arc(P.F, () => [far.x, far.y, P.cx, P.cy], { ms: 230, w: 2.1 * P.big, fork: 4, amp: .26 });
      strike(P, 'elec', { x: -.5, y: -1 }, .8);
      for (const d of [90, 210]) P.S.when(HIT + d, () => arc(P.F, () => [P.cx + rnd(-4, 4), P.cy, s0.x + rnd(-9, 9), s0.y + rnd(-8, 8)], { ms: 110, w: 1.1, fork: 1, amp: .5 }));
      for (let i = 3; i--;) { const x = P.cx - rnd(26, 90); arc(P.F, () => [P.cx, P.cy, Math.max(P.x0 - 100, x), P.cy + rnd(-5, 5)], { ms: rnd(120, 230), w: .9, fork: 1, amp: .3 }); }
      P.S.move(P.seal, [{ transform: 'none' }, { transform: 'scale(.84, .9)', offset: .12 }, { transform: 'scale(1.03)', offset: .3 }, { transform: 'none', offset: .42 }, { transform: 'scale(.88, .93)', offset: .54 }, { transform: 'scale(1.02)', offset: .76 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
      P.S.move(P.body, [{ transform: 'none' }, { transform: 'translate(-4px, -2px)', offset: .08 }, { transform: 'translate(3px, 1px)', offset: .2 }, { transform: 'translate(-2px, 0)', offset: .34 }, { transform: 'none' }], { duration: 300 });
      shove(P.S, { x: P.cx, y: P.cy }, { push: 7 * P.force, far: 120, ms: 260, skip: (n) => n === P.body });
      list = P.chips({ up: 1.2, size: .5 }).map((c) => ({ ...c, c: '#ffd9cf', edge: 'rgba(190, 220, 255, .95)' }));
      for (let i = Math.round(18 + 34 * P.k); i--;) P.F.spark(rnd(P.x0, P.x1), P.cy + rnd(-.5, .5) * P.h, rnd(-260, 260), rnd(-300, 160), 'elec', { life: rnd(.18, .55), fall: 700 });
    },
    step(t, dt) { fallChips(P.g, list, dt, 1 - part(t, 300, 560)); } };
}

/** Звук. @param {Bit} P @returns {Wound} */
function snd(P) {
  const HIT = 190, N = grains(P, 2.2, (x) => 170 + 210 * Math.abs(x - .5) + rnd(0, 130)), sx = Math.min(P.view.w + 10, P.cx + 150 * P.big), sy = P.cy + 210 * P.big, D = Math.hypot(sx - P.cx, sy - P.cy), a = Math.atan2(P.cy - sy, P.cx - sx);
  let on = false;
  // фронты сжатого воздуха: проходят через полосу и уходят за неё
  const wave = (/** @type {number} */ d, /** @type {number} */ o) => {
    if (o <= 0 || d < 14) return;
    // край фронта не гладкий: он дрожит, как струна, и к концам дуги сходит на нет; за ним тянется уплотнённый воздух
    const g = P.g, n = 34, half = .62, pt = (/** @type {number} */ i, /** @type {number} */ back) => { const b = a + (i / n - .5) * 2 * half, r = d - back + Math.sin(i * 1.15 + d * .07) * 3.4; return [sx + Math.cos(b) * r, sy + Math.sin(b) * r]; };
    const p0 = pt(0, 0), p1 = pt(n, 0);
    g.lineCap = g.lineJoin = 'round'; g.globalCompositeOperation = 'lighter';
    for (const [w, k, back] of [[26, .1, 15], [9, .2, 4], [2.4, .95, 0]]) {
      const l = g.createLinearGradient(p0[0], p0[1], p1[0], p1[1]); l.addColorStop(0, 'rgba(214, 230, 252, 0)'); l.addColorStop(.3, `rgba(214, 230, 252, ${o * k})`); l.addColorStop(.7, `rgba(214, 230, 252, ${o * k})`); l.addColorStop(1, 'rgba(214, 230, 252, 0)');
      trace(g, /** @type {any} */ (Array.from({ length: n + 1 }, (_, i) => pt(i, back)))); g.strokeStyle = l; g.lineWidth = w; g.stroke();
    }
    g.globalCompositeOperation = 'source-over';
  };
  return { hit: HIT, ms: 1080,
    strike() {
      on = true;
      const f = P.force * 4.2;
      P.S.move(P.body, Array.from({ length: 19 }, (_, i) => ({ transform: i === 18 ? 'none' : `translate(${(i % 2 ? -1 : 1) * f * Math.exp(-i / 6) * .5}px, ${(i % 2 ? 1 : -1) * f * Math.exp(-i / 6)}px)` })), { duration: 430 });
      P.S.move(P.seal, [{ transform: 'scale(1)' }, { transform: 'scale(.93)', offset: .2 }, { transform: 'scale(1.05)', offset: .5 }, { transform: 'none' }], { duration: 360 });
      shove(P.S, { x: sx, y: sy }, { push: 11 * P.force, far: 260, ms: 300, skip: (n) => n === P.body });
    },
    step(t) {
      for (let i = 0; i < 3; i++) { const q = (t - i * 62) / HIT; wave(q * D, (1 - part(q, 1.05, 1.7)) * (1 - i * .25) * part(q, .05, .3)); }
      if (!on) return;
      const g = P.g, s = t - HIT, f = P.force * 4.2 * Math.exp(-s / 140);
      for (const c of N.list) {
        const age = s - c.go, y = Math.sin(s * .16 + c.sx * 9) * f;
        if (age < 0) { N.put(g, c, c.x, c.y + y); continue; }
        const u = age / 1000; if (age > 620) continue;
        g.globalAlpha = 1 - part(age, 340, 620);
        N.put(g, c, c.x + c.a * 26 * u, c.y - 20 * c.b * u + 420 * u * u, 1 - .45 * part(age, 0, 500));
      }
      g.globalAlpha = 1;
    } };
}

/** Кислота. @param {Bit} P @returns {Wound} */
function acid(P) {
  const HIT = 230, MELT = 620, n = Math.max(5, Math.round(P.w / 4));
  const col = Array.from({ length: n + 1 }, (_, i) => ({ go: Math.abs(i / n - .5) * 380 + rnd(0, 110), drip: Math.random() ** 2 * 13 + 2, s: rnd(0, 6) }));
  let on = false, next = 0;
  const fly = flight(P, HIT, (x, y, vx, vy, q) => {
    const g = P.g, a = Math.atan2(vy, vx), r = 9 * P.big, wob = Math.sin(q * 22) * .12;
    g.save(); g.translate(x, y); g.rotate(a); g.scale(1.35 + wob, .86 - wob);
    const c = g.createRadialGradient(-r * .2, -r * .4, 1, 0, 0, r); c.addColorStop(0, '#f6ffc2'); c.addColorStop(.5, ACID[0]); c.addColorStop(1, ACID[1]);
    g.fillStyle = c; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore();
    if (Math.random() < .5) P.F.dot('d', x, y, vx * .3 + rnd(-30, 30), vy * .3 + rnd(-30, 30), { c: ACID, r: rnd(1, 2.6), life: rnd(.3, .5), z: 10, vz: rnd(0, 60), lo: true });
  }, from(P).wide ? 12 : 46, from(P));
  return { hit: HIT, ms: HIT + MELT + 460,
    strike() { on = true; strike(P, 'acid', { x: -.5, y: -.8 }, .8); P.jolt(-3, -4, 5); },
    step(t, dt) {
      fly(t, dt);
      if (!on) return;
      const g = P.g, s = t - HIT;
      if (s > MELT + 380) return;
      // верх куска оседает, низ течёт: каждый столбик со своего часа
      const top = [], low = [];
      for (let i = 0; i <= n; i++) { const c = col[i], q = part(s, c.go, c.go + 330), x = P.x0 + P.w * i / n; top.push([x, P.t + P.h * inn(q, 1.4)]); low.push([x, P.t + P.h * (1 + .12 * Math.sin(Math.PI * q)) + Math.sin(Math.PI * Math.min(1, q * 1.15)) * c.drip * .55]); }
      g.save(); g.beginPath(); top.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); low.reverse().forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.clip();
      g.drawImage(P.cv, P.x0, P.t, P.w, P.h); const y = part(s, 0, 300);
      g.fillStyle = `rgba(178, 214, 58, ${.2 + .66 * y})`; g.fillRect(P.x0 - 2, P.t - 2, P.w + 4, P.h + 24);
      g.restore();
      g.strokeStyle = 'rgba(246, 255, 190, .9)'; g.lineWidth = 1.3; g.lineJoin = 'round'; trace(g, /** @type {any} */ (top)); g.stroke();
      if (s < MELT && t > next) {
        next = t + rnd(34, 70);
        const i = (Math.random() * n) | 0, q = part(s, col[i].go, col[i].go + 330);
        if (q > .15 && q < .95) P.F.dot('d', P.x0 + P.w * i / n, P.t + P.h + 3, rnd(-6, 6), rnd(20, 60), { c: ACID, r: rnd(1.4, 2.9), life: rnd(.36, .62), fall: 760, drag: .2, len: .03 });
        if (q > 0 && q < 1) P.F.puff('acid', P.x0 + P.w * i / n, P.t, rnd(-8, 8), rnd(-46, -20), 3, 13, rnd(.3, .55), { a: .4 });
      }
    } };
}

/** Яд. @param {Bit} P @returns {Wound} */
function poi(P) {
  const HIT = 300, END = HIT + 640;
  const bub = Array.from({ length: Math.round(7 + P.w / 6) }, () => ({ x: rnd(P.x0 + 2, P.x1 - 2), y: P.t + rnd(.2, .9) * P.h, r: rnd(1.6, 4.4), go: rnd(60, 470), ms: rnd(120, 220), pop: false }));
  const sx = Math.min(P.view.w, P.cx + 130 * P.big), sy = P.cy + 150 * P.big;
  let on = false, next = 0;
  return { hit: HIT, ms: END + 420,
    strike() { on = true; P.jolt(-1, -2, 3); P.S.move(P.seal, [{ transform: 'none' }, { transform: 'scale(.9) rotate(-3deg)', offset: .3 }, { transform: 'scale(1.03)', offset: .65 }, { transform: 'none' }], { duration: 560, easing: 'ease-in-out' }); },
    step(t) {
      if (t < HIT + 160 && t > next) { // пар тяжёлый: ползёт по листу к полосе, а не летит
        next = t + 16;
        const q = out(clamp(t / HIT), 1.5), x = mix(sx, P.cx, q), y = mix(sy, P.cy, q) + Math.sin(q * 5) * 10 * (1 - q);
        for (let i = 2; i--;) P.F.puff('poi', x + rnd(-13, 13), y + rnd(-9, 9), (P.cx - sx) * .5, (P.cy - sy) * .5, 9, rnd(22, 34) * P.big, rnd(.5, .95), { lo: i > 0, a: .75, drag: 3 });
      }
      if (!on) return;
      const g = P.g, s = t - HIT, q = part(s, 0, 260), left = 1 - inn(part(s, 240, 640), 1.3);
      if (left > 0) {
        // мутнеет и вытекает через дно: стенки остаются, уровень падает
        const y0 = P.t + P.h * (1 - left);
        g.save(); g.beginPath(); g.moveTo(P.x0, y0 + Math.sin(s * .02) * 1.2);
        for (let i = 1; i <= 8; i++) g.lineTo(P.x0 + P.w * i / 8, y0 + Math.sin(s * .02 + i * 1.7) * 1.6 * (left < 1 ? 1 : 0));
        g.lineTo(P.x1, P.t + P.h); g.lineTo(P.x0, P.t + P.h); g.closePath(); g.clip();
        g.drawImage(P.cv, P.x0, P.t, P.w, P.h); g.fillStyle = `rgba(104, 138, 48, ${.88 * q})`; g.fillRect(P.x0, P.t, P.w, P.h);
        g.fillStyle = `rgba(58, 74, 26, ${.4 * q})`; g.fillRect(P.x0, P.t + P.h * .6, P.w, P.h * .4); g.restore();
      }
      for (const b of bub) {
        const u = part(s, b.go, b.go + b.ms); if (!u) continue;
        if (u >= 1) { if (!b.pop) { b.pop = true; for (let i = 3; i--;) P.F.dot('d', b.x, b.y, rnd(-60, 60), rnd(-90, 20), { c: VENOM, r: rnd(.9, 2), life: rnd(.4, .7), fall: 620, drag: .4 }); P.F.puff('poi', b.x, b.y, rnd(-8, 8), -16, 3, 13, rnd(.3, .6), { a: .6 }); } continue; }
        const r = b.r * out(u) * P.big; g.fillStyle = 'rgba(150, 184, 74, .82)'; g.beginPath(); g.arc(b.x, b.y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(226, 244, 160, .95)'; g.lineWidth = 1; g.stroke(); g.fillStyle = 'rgba(250, 255, 220, .9)'; g.fillRect(b.x - r * .45, b.y - r * .5, 1.4, 1.4);
      }
      if (s > 200 && s < 640 && Math.random() < .5) P.F.dot('d', rnd(P.x0 + 2, P.x1 - 2), P.t + P.h, rnd(-6, 6), rnd(10, 50), { c: VENOM, r: rnd(1.2, 2.6), life: rnd(.4, .66), fall: 640, drag: .2 });
    } };
}

/** Некротика. @param {Bit} P @returns {Wound} */
function necro(P) {
  const HIT = 180, PULL = 430, { x: sx, y: sy } = from(P);
  const N = grains(P, 2.4, (x, y) => PULL + 60 + 190 * (1 - x) + y * 40 + rnd(0, 110));
  const line = Array.from({ length: 6 }, (_, i) => ({ x: mix(P.x0 + 3, P.x1 - 3, (i + .5) / 6), ox: rnd(-34, 34), oy: rnd(-20, 20), s: rnd(0, 6), go: rnd(0, 50), len: rnd(16, 34) }));
  let on = false;
  const pt = (/** @type {any} */ l, /** @type {number} */ q, /** @type {number} */ t, /** @type {number} */ slack) => { const x = mix(sx + l.ox, l.x, q), y = mix(sy + l.oy, P.cy, q), w = Math.sin(q * Math.PI) * (l.len * slack + Math.sin(t * .02 + l.s) * 5 * slack); return /** @type {[number, number]} */ ([x + w * .8, y - w * .6]); };
  return { hit: HIT, ms: HIT + PULL + 900, slow: PULL,
    strike() {
      on = true;
      P.S.move(P.body, [{ transform: 'none' }, { transform: 'translate(3px, 4px)', offset: .25 }, { transform: 'translate(4px, 5px)', offset: .75 }, { transform: 'none' }], { duration: PULL + 190, easing: 'ease-in-out' });
      P.S.move(P.seal, [{ transform: 'none' }, { transform: 'scale(.86)', offset: .7 }, { transform: 'none' }], { duration: PULL + 260, easing: 'ease-in-out' });
    },
    step(t) {
      const g = P.g, s = t - HIT, gray = part(s, 40, PULL), gone = part(s, PULL, PULL + 150);
      if (on) for (const c of N.list) {
        const age = s - c.go, u = Math.max(0, age) / 1000; if (age > 700) continue;
        g.globalAlpha = 1 - part(age, 400, 700);
        const x = c.x + (age > 0 ? c.a * 20 * u : 0), y = c.y + (age > 0 ? 26 * u + 170 * u * u : 0), z = 1 - .4 * part(age, 0, 600);
        N.put(g, c, x, y, z); if (gray) { const v = 96 + 40 * c.b; g.globalAlpha *= gray * .95; g.fillStyle = `rgb(${v | 0}, ${(v * .95) | 0}, ${(v * 1.02) | 0})`; g.fillRect(x + c.w * (1 - z) / 2, y + c.h * (1 - z) / 2, c.w * z + .35, c.h * z + .35); }
      }
      g.globalAlpha = 1;
      g.lineCap = 'round';
      for (const l of line) {
        const a = clamp((t - l.go) / (HIT - 50)), slack = on ? 1 - out(part(s, 0, 90)) * .86 : 1, q0 = gone; if (a <= 0 || q0 >= 1) continue;
        /** @type {[number, number][]} */
        const pts = []; for (let i = 0; i <= 14; i++) pts.push(pt(l, mix(0, a * (1 - q0), i / 14), t, slack));
        for (const [w, c] of /** @type {[number, string][]} */ ([[4.4, 'rgba(120, 90, 160, .3)'], [1.7, 'rgba(206, 188, 226, .95)']])) { trace(g, pts); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
        // по нитям уходит красное: сама жизнь, комками
        if (on) for (let i = 0; i < 4; i++) { const q = 1 - (s / 300 + i / 4 + l.s) % 1; if (s < 30 || gone > 0 && q < gone || q > a * (1 - q0)) continue; const [x, y] = pt(l, q, t, slack); g.fillStyle = 'rgba(255, 122, 104, .95)'; g.beginPath(); g.arc(x, y, 2.3 * P.big * (.5 + .5 * q), 0, 7); g.fill(); }
      }
    } };
}

/** Излучение. @param {Bit} P @returns {Wound} */
function rad(P) {
  // свет прожигает кусок сверху вниз: горит только тонкая кромка, выше неё уже пылинки, ниже ещё целая полоса
  const HIT = 130, BURN = 400, wave = [rnd(0, 6), rnd(0, 6)], edge = (/** @type {number} */ x) => Math.sin(x * 9 + wave[0]) * 38 + Math.sin(x * 23 + wave[1]) * 20;
  const N = grains(P, 1.8, (x, y) => 60 + BURN * y + edge(x) + rnd(-12, 12)), W = P.w / 2 + 8;
  let on = false;
  return { hit: HIT, ms: 1240,
    strike() { on = true; P.jolt(0, 6, 6); for (let i = Math.round(12 + 14 * P.k); i--;) P.F.spark(rnd(P.x0, P.x1), P.t + P.h, rnd(-190, 190), rnd(-30, 120), 'rad', { life: rnd(.25, .5), fall: 0, drag: 4 }); },
    step(t) {
      const g = P.g, s = t - HIT, o = part(t, 0, 60) * (1 - part(t, HIT + BURN + 40, HIT + BURN + 330)), y1 = mix(-20, P.t + P.h, inn(clamp(t / HIT), 1.4));
      if (o > 0) {
        g.globalCompositeOperation = 'lighter';
        // столб стоит за куском: кусок остаётся полосой, а не белым пятном; плотная середина и пыль, что светится в нём
        for (const [w, a] of [[1.35, .12], [1, .2], [.45, .2]]) { const l = g.createLinearGradient(P.cx - W * w, 0, P.cx + W * w, 0); l.addColorStop(0, 'rgba(255, 206, 120, 0)'); l.addColorStop(.25, `rgba(255, 214, 134, ${a * o})`); l.addColorStop(.5, `rgba(255, 234, 178, ${a * o * 1.2})`); l.addColorStop(.75, `rgba(255, 214, 134, ${a * o})`); l.addColorStop(1, 'rgba(255, 206, 120, 0)'); g.fillStyle = l; g.fillRect(P.cx - W * w, 0, W * 2 * w, y1); }
        g.globalCompositeOperation = 'source-over';
        if (on) P.S.light(P.cx, P.t + P.h, 50 * P.big, .28 * o, '255, 206, 120');
      }
      if (on) for (const c of N.list) {
        const age = s - c.go;
        if (age < 0) {
          // целое: чем ближе кромка, тем сильнее просвечено золотом, но это всё та же полоса
          N.put(g, c, c.x, c.y);
          const near = part(age, -120, 0); if (near > 0) { g.fillStyle = `rgba(255, ${mix(120, 226, near)}, ${mix(50, 140, near)}, ${.8 * near * near})`; g.fillRect(c.x, c.y, c.w + .35, c.h + .35); }
          continue;
        }
        const life = 420 + 260 * c.b; if (age > life) continue;
        // пылинка: сжалась в точку и всплывает в столбе света
        const q = age / life, u = age / 1000, r = mix(c.w * .62, .35, Math.min(1, q * 1.5)) * (.6 + .6 * c.b), x = c.x + c.w / 2 + Math.sin(u * 8 + c.a * 6) * 10 * u + c.a * 9 * u, y = c.y + c.h / 2 - (40 + 110 * c.b) * u - 70 * u * u;
        if (c.b < .45 && q > .2) continue; // не каждой крупинке хватило света долететь
        g.globalAlpha = 1 - part(q, .55, 1);
        g.fillStyle = q < .12 ? '#fff4cf' : q < .5 ? '#ffd98a' : '#e8a64e'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      }
      g.globalAlpha = 1;
    } };
}

/** Психический. @param {Bit} P @returns {Wound} */
function psy(P) {
  const HIT = 330;
  /** @type {Chip[]} */
  let list = [];
  // двойники: настоящий снимок полосы и сердца в двух красках, поэтому раздваиваются и слова, и рамка
  const im = [P.body, P.seal].map((n) => ({ s: shot(n), p: P.S.at(n) }));
  const two = [[255, 70, 190], [70, 220, 255]].map((rgb) => im.flatMap(({ s, p }) => {
    if (!s) return [];
    const c = document.createElement('canvas'), g = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d'));
    c.width = s.canvas.width; c.height = s.canvas.height;
    // значки ложатся на снимок мигом позже, поэтому красим каждый кадр заново
    return { c, p, dye() { g.globalCompositeOperation = 'copy'; g.drawImage(s.canvas, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = hex(rgb, .5); g.fillRect(0, 0, c.width, c.height); } };
  }));
  return { hit: HIT, ms: HIT + 700,
    strike() {
      P.S.move(P.body, [{ transform: 'none' }, { transform: 'scale(.965)', offset: .16 }, { transform: 'scale(1.015)', offset: .45 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
      shove(P.S, { x: P.cx, y: P.cy }, { push: -8 * P.force, far: 150, ms: 320, skip: (n) => n === P.body });
      list = P.chips({ up: .9, size: .8 }).map((c, i) => ({ ...c, c: i % 2 ? '#ff8fd6' : '#d8468f', edge: i % 2 ? 'rgba(140, 236, 255, .95)' : 'rgba(255, 226, 246, .9)' }));
      for (let i = Math.round(12 + 18 * P.k); i--;) P.F.spark(rnd(P.x0, P.x1), P.cy, rnd(-240, 240), rnd(-220, 160), 'psy', { life: rnd(.25, .6) });
    },
    step(t, dt) {
      const g = P.g;
      if (t < HIT + 130) {
        const q = t / HIT, far = t < HIT ? Math.sin(Math.PI * q ** .8) * 27 * P.big : 9 * Math.exp(-(t - HIT) / 40) * Math.sin((t - HIT) / 9), o = t < HIT ? part(t, 0, 50) : 1 - part(t, HIT, HIT + 130);
        g.globalAlpha = .66 * o;
        two.forEach((x, i) => { const s = i ? 1 : -1, a = .35 + q * 1.5; for (const y of x) { y.dye(); g.drawImage(y.c, y.p.l + s * Math.cos(a) * far, y.p.t + s * Math.sin(a) * far * .7, y.p.w, y.p.h); } });
        g.globalAlpha = 1;
      }
      if (list.length) fallChips(g, list, dt, 1 - part(t, HIT + 440, HIT + 680));
    } };
}

/** Силовое поле. @param {Bit} P @returns {Wound} */
function force(P) {
  const HIT = 110, ux = -.16, uy = .987, V = 620 * P.force;
  let on = false, x = 0, y = 0;
  return { hit: HIT, ms: 640,
    strike() {
      on = true;
      P.jolt(-2, 11, 14);
      strike(P, 'force', { x: ux, y: uy }, .8);
    },
    step(t, dt) {
      const g = P.g, q = clamp(t / HIT), o = t < HIT ? 1 : 1 - part(t, HIT, HIT + 90);
      if (o > 0) { // сжатая сила идёт сверху плотным фронтом шириной с кусок: край острый, позади сдавленный воздух
        const y1 = mix(-46, P.t, inn(q, 1.3)), w = P.w / 2 + 9, l = 58 * P.big;
        g.globalCompositeOperation = 'lighter';
        const p = g.createLinearGradient(0, y1 - l, 0, y1 + 7); p.addColorStop(0, 'rgba(96, 72, 255, 0)'); p.addColorStop(.72, `rgba(132, 112, 255, ${.5 * o})`); p.addColorStop(1, `rgba(220, 212, 255, ${.9 * o})`);
        g.fillStyle = p; g.beginPath(); g.moveTo(P.cx - w * .6, y1 - l); g.lineTo(P.cx - w, y1); g.quadraticCurveTo(P.cx, y1 + 13, P.cx + w, y1); g.lineTo(P.cx + w * .6, y1 - l); g.closePath(); g.fill();
        g.strokeStyle = `rgba(250, 248, 255, ${o})`; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(P.cx - w, y1); g.quadraticCurveTo(P.cx, y1 + 13, P.cx + w, y1); g.stroke();
        g.globalCompositeOperation = 'source-over';
      }
      if (!on) return;
      const s = t - HIT, z = part(s, 170, 380); if (z >= 1) return;
      const m = dt * (1 - .5 * part(s, 0, 400)); x += ux * V * m; y += uy * V * m;
      // летит прямо и не крутится; к концу пути расщепляется вдоль хода
      g.globalAlpha = 1 - z;
      const n = 5; for (let i = 0; i < n; i++) { const f = i - (n - 1) / 2, gap = z * 11 * f; g.drawImage(P.cv, P.cv.width * i / n, 0, P.cv.width / n, P.cv.height, P.x0 + x + P.w * i / n + gap, P.t + y - z * 9 * Math.abs(f), P.w / n + (z ? 0 : .4), P.h); }
      g.strokeStyle = `rgba(190, 178, 255, ${.95 * (1 - z)})`; g.lineWidth = 1.5; if (!z) g.strokeRect(P.x0 + x, P.t + y, P.w, P.h);
      g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const px = P.x0 + x + P.w * (i + .5) / 4, l = Math.min(54, s * .3) * (1 - z); g.strokeStyle = 'rgba(160, 144, 255, .55)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(px - ux * 6, P.t + y - 3); g.lineTo(px - ux * (6 + l), P.t + y - 3 - uy * l); g.stroke(); }
      g.globalAlpha = 1;
    } };
}

/** @type {Record<string, (P: Bit) => Wound>} */
export const WOUNDS = { blunt, pierce, slash, fire, cold, elec, snd, acid, poi, necro, rad, psy, force };

/**
 * Каким видом ранило: команд урона бывает несколько подряд, берём тот, которого больше. @param {any[]} cmds @param {string} [t] команда: hp.damage у героя, summon.hurt у призванного
 * @returns {string}
 */
export function woundType(cmds, t = 'hp.damage') {
  /** @type {Record<string, number>} */
  const sum = {};
  for (const c of cmds) if (c.t === t && WOUNDS[c.type]) sum[c.type] = (sum[c.type] || 0) + (c.n || 0);
  return Object.keys(sum).sort((a, b) => sum[b] - sum[a])[0] || '';
}

/**
 * Подготовить рану к игре. @param {Stage} S @param {string} type @param {{b: Box, fill: Box, x0: number, x1: number, force: number, k: number, body: HTMLElement, seal: HTMLElement, tone: (f: number) => string, chips: Bit['chips']}} o
 * @returns {Wound & {fx: import('../roll-fx/stage.js').Fx}}
 */
export function wound(S, type, { b, fill, x0, x1, force: f, k, body, seal, tone, chips }) {
  const pad = document.createElement('canvas');
  pad.className = 'r2-fx';
  S.layer.prepend(pad);
  const F = fxStage(S.layer, () => pad, () => null);
  F.run(() => false);
  S.back(() => F.clear());
  const t = fill.t, h = fill.h, w = x1 - x0, cv = document.createElement('canvas'), z = Math.max(2, S.k);
  cv.width = Math.max(2, Math.round(w * z)); cv.height = Math.max(2, Math.round(h * z));
  const g = /** @type {CanvasRenderingContext2D} */ (cv.getContext('2d')), l = g.createLinearGradient(0, 0, cv.width, 0);
  l.addColorStop(0, tone((x0 - b.l) / b.w)); l.addColorStop(1, tone((x1 - b.l) / b.w));
  g.fillStyle = l; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = 'rgba(255, 200, 190, .16)'; g.fillRect(0, 0, cv.width, cv.height * .2); g.fillStyle = 'rgba(40, 4, 8, .22)'; g.fillRect(0, cv.height * .72, cv.width, cv.height * .28);
  /** @type {Bit} */
  const P = { S, F, g: S.g, x0, x1, t, h, w, cx: (x0 + x1) / 2, cy: t + h / 2, k, force: f, big: clamp(S.w / 402, 1, 1.5) * (.85 + .3 * clamp(k * 2)), cv, tone, body, seal, view: { w: S.w, h: S.h }, chips, put: () => {},
    jolt(x, y, push = 9) {
      const j = (/** @type {number} */ q) => `translate(${(x * f * q).toFixed(1)}px, ${(y * f * q).toFixed(1)}px)`;
      S.move(body, [{ transform: 'none' }, { transform: j(1), offset: .18 }, { transform: j(-.4), offset: .45 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
      S.move(seal, [{ transform: 'scale(1)' }, { transform: `scale(${1 - .15 * f})`, offset: .2 }, { transform: `scale(${1 + .06 * f})`, offset: .55 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
      shove(S, { x: x0, y: b.t }, { push: push * f, far: 130, ms: 280, skip: (n) => n === body });
    } };
  return { fx: F, ...WOUNDS[type](P) };
}
