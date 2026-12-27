// ОБЛИК ЖИВОГО И ТЕКУЧЕГО: слизь и растение (Алексей 2026-12-26 про прежние: «неестественная слизь», «неестественно»).
// Что было не так: ровная кромка с одинаковыми зубцами и рисунок, который ехал по листу целиком, как наклейка.
//
// СЛИЗЬ. Тяжёлая масса переваливается через верхний край и стекает. Впереди её тянут вниз капли, у каждой свой вес: тяжёлая
//  набухает на конце и уходит вперёд, лёгкая отстаёт. Толща считается по-настоящему: край покатый, на нём блик, тонкое место
//  светлее и просвечивает, толстое тёмное; внутри медленные пузыри. Позади край такой же покатый, за ним тянутся редкие нити
//  и остаются капли, под ними уже новый лист.
// РАСТЕНИЕ. Стебли стоят на своих местах листа и растут, а не едут. Снизу ползут побеги, у каждого своя скорость, верхушка ищет
//  дорогу. Где побег прошёл, раскрываются листья, их становится сплошная чаща. Под ней лист уже новый. Листья отслужили:
//  отрываются по одному и падают, покачиваясь, стебель сохнет и тает.

import { part, mix, inn, out, rnd, clamp } from './kit.js';

/** @typedef {import('./shape.js').Tide} Tide */
/** @typedef {CanvasRenderingContext2D} G */

/** Случайное число узла решётки: у одного облика каждый раз одно и то же. @param {number[]} s @param {number} x @param {number} y */
const knot = (s, x, y) => s[(x * 7 + y * 13 + ((x * y) & 7) * 5) & 63];
/** Мягкий шум. @param {number[]} s @param {number} x @param {number} y */
function soft(s, x, y) {
  const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
  return (knot(s, i, j) * (1 - u) + knot(s, i + 1, j) * u) * (1 - v) + (knot(s, i, j + 1) * (1 - u) + knot(s, i + 1, j + 1) * u) * v;
}

// ——— слизь ———

/** @typedef {{x: number, w: number, len: number, go: number, heavy: number}} Drip */
/** @typedef {{x: number, y: number, r: number, v: number, in: boolean}} Drop капля позади или пузырь внутри: y от ровной линии назад */
/** @typedef {{drips: Drip[], strings: Drip[], drops: Drop[], back: Float32Array, cv: HTMLCanvasElement, g: G, im: ImageData, h: Float32Array, soften: Float32Array, lead: Float32Array, cols: number, rows: number, s: number}} Goo */
/** @type {WeakMap<number[], Goo>} */
const goos = new WeakMap();
/** Насколько вперёд стекает самая длинная капля; и толща массы за кромкой. */
const REACH = 190, THICK = 330;
/** @param {Tide} w @returns {Goo} */
function gooOf(w) {
  const had = goos.get(w.seed); if (had) return had;
  /** @type {Drip[]} */ const drips = [];
  // капли стоят неровно: где густо, где пусто, одна из трёх тяжёлая
  for (let x = rnd(-20, 20); x < w.W + 30; x += rnd(24, 84)) { const heavy = Math.random() ** 2.2; drips.push({ x, w: mix(11, 26, heavy) * rnd(.85, 1.2), len: mix(24, REACH - 30, heavy) * rnd(.7, 1), go: rnd(0, .25), heavy }); }
  // позади: редкие нити с широким основанием, капли на них и сами по себе; внутри пузыри
  /** @type {Drip[]} */ const strings = []; /** @type {Drop[]} */ const drops = [];
  for (let x = rnd(10, 60); x < w.W; x += rnd(46, 150)) { const len = rnd(26, 120); strings.push({ x, w: rnd(5, 12), len, go: rnd(0, 6), heavy: 0 }); if (Math.random() < .75) drops.push({ x: x + rnd(-3, 3), y: THICK - 130 + len + rnd(6, 26), r: rnd(3.5, 8), v: rnd(5, 16), in: false }); }
  for (let n = Math.ceil(w.W / 34); n--;) drops.push({ x: rnd(0, w.W), y: rnd(0, THICK - 160), r: rnd(3, 9), v: rnd(20, 60), in: true });
  // считаем крупнее точки листа: масса мягкая, растянуть её можно без потери
  const s = Math.max(2, Math.sqrt(w.W * (REACH + THICK) / 62000)), cols = Math.ceil(w.W / s) + 1, rows = Math.ceil((REACH + THICK) / s), cv = document.createElement('canvas');
  cv.width = cols; cv.height = rows;
  const g = /** @type {G} */ (cv.getContext('2d')), it = { drips, strings, drops, back: new Float32Array(cols), cv, g, im: g.createImageData(cols, rows), h: new Float32Array(cols * rows), soften: new Float32Array(cols * rows), lead: new Float32Array(cols), cols, rows, s };
  goos.set(w.seed, it);
  return it;
}
/** Кромка массы без капель и сами капли. @param {Goo} o @param {Tide} w @param {number} x */
function front(o, w, x) {
  let e = 46 * soft(w.seed, x / 74, 3) + 10 * soft(w.seed, x / 27, 9);
  for (const d of o.drips) {
    const u = (x - d.x) / d.w; if (u > 3 || u < -3) continue;
    const grow = part(w.q, 0, .3 + d.go * 1.6), l = d.len * (.3 + .7 * grow) + 6;
    // шейка широкая у массы и сужается к капле
    const neck = Math.exp(-u * u * .5) * l * .5, core = Math.abs(u) < 1 ? l * Math.sqrt(1 - u ** 4) : 0;
    e = Math.max(e, e * .4 + neck, core);
  }
  return e;
}
/** @type {import('./shape.js').Matter} */
export const ooze = {
  from: 'down', ms: 1750, thick: THICK, push: 4, cut: 34,
  edge: (x, w) => front(gooOf(w), w, x),
  band(w) {
    const o = gooOf(w), { cols, rows, s, h, lead, im } = o, d = im.data, t = w.t, S = w.seed, { soften } = o;
    for (let i = 0; i < cols; i++) {
      const x = i * s; lead[i] = front(o, w, x);
      // задний край: плавные округлые впадины и нити из них
      let b = THICK - 150 - 62 * soft(S, x / 88 + 11, 5) - 16 * soft(S, x / 31, 17);
      for (const d of o.strings) { const u = Math.abs(x - d.x) / d.w; if (u < 7) b += d.len * (.34 * Math.exp(-u * u * .12) + .66 * Math.exp(-u * u * 1.4)); }
      o.back[i] = b;
    }
    const at = (/** @type {Float32Array} */ e, /** @type {number} */ i) => e[i < 0 ? 0 : i >= cols ? cols - 1 : i];
    // толща: строка 0 — самый низ массы на листе, дальше вверх, к её хвосту
    for (let j = 0; j < rows; j++) {
      const y = REACH - j * s; // насколько эта строка впереди ровной линии
      for (let i = 0; i < cols; i++) {
        const x = i * s, k = j * cols + i;
        if (lead[i] <= y || o.back[i] <= -y) { h[k] = 0; continue; }
        // край покатый со всех сторон: спереди, сзади и с боков капли
        const near = Math.min(lead[i] - y, o.back[i] + y, Math.max(0, Math.min(at(lead, i - 3), at(lead, i + 3)) - y) * .7 + s * 1.2, Math.max(0, Math.min(at(o.back, i - 2), at(o.back, i + 2)) + y) * .7 + s * 1.1);
        const q = Math.min(1, near / 26), round = Math.sqrt(q * (2 - q));
        // масса переваливается буграми: крупные плывут медленнее листа, мелкие стекают быстрее
        h[k] = round * (.42 + .8 * soft(S, x / 52 + 5, (y + t * .06) / 74 + 20) + .26 * soft(S, x / 23, (y + t * .11) / 40 + 40));
      }
    }
    // сгладить ступеньки крутых боков: по строкам, потом по столбцам
    for (const step of [1, cols]) { let a = 0; for (let k = step; k < h.length - step; k++) { if (step === 1) { const v = h[k]; h[k] = (a + v * 2 + h[k + 1]) / 4; a = v; } else soften[k] = (h[k - cols] + h[k] * 2 + h[k + cols]) / 4; } }
    h.set(soften);
    for (const d of o.drops) {
      const y0 = d.in ? -d.y + d.v * t / 1000 : -d.y - d.v * t / 1000, R = d.in ? d.r : d.r * 1.15, i0 = Math.round(d.x / s), j0 = Math.round((REACH - y0) / s), n = Math.ceil(R * 1.4 / s);
      for (let j = j0 - n; j <= j0 + n; j++) for (let i = i0 - n; i <= i0 + n; i++) {
        if (i < 0 || j < 0 || i >= cols || j >= rows) continue;
        const u = Math.hypot(i * s - d.x, (REACH - j * s - y0) * (d.in ? 1 : .8)) / R, k = j * cols + i; if (u >= 1) continue;
        // пузырь приподнимает поверхность куполом, капля лежит сама
        if (d.in) { if (h[k] > .3) h[k] += .34 * Math.sqrt(1 - u * u); } else h[k] = Math.max(h[k], Math.sqrt(1 - u * u) * R / 15);
      }
    }
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const k = j * cols + i, v = h[k], p = k * 4;
      if (v <= .012) { d[p + 3] = 0; continue; }
      const L = i ? h[k - 1] : v, R = i < cols - 1 ? h[k + 1] : v, D = j ? h[k - cols] : v, U = j < rows - 1 ? h[k + cols] : v;
      // склон; свет сверху слева, сквозь тонкий низ капли он просвечивает
      const nx = (L - R) * 25 / s, ny = (D - U) * 25 / s, n = 1 / Math.sqrt(nx * nx + ny * ny + 1), sx = nx * n, sy = ny * n;
      const lit = clamp(.42 + sx * -.38 + sy * .62), thin = Math.exp(-v * 1.9), body = 1 - thin, hot = Math.max(0, sx * -.4 + sy * .62 + n * .67);
      // резкий мокрый блик и широкий мягкий; снизу слева сквозь массу выходит свет
      const sp = hot ** 60 * .95 + hot ** 9 * .16, glow = Math.max(0, -sy * .7 + sx * .3) ** 2 * (.3 + thin), m = .34 + 1.05 * lit;
      d[p] = Math.min(255, mix(158, 58, body) * m + 120 * glow + 240 * sp);
      d[p + 1] = Math.min(255, mix(176, 92, body) * m + 140 * glow + 245 * sp);
      d[p + 2] = Math.min(255, mix(70, 38, body) * m + 30 * glow + 215 * sp);
      d[p + 3] = 255 * Math.min(1, v * 6) * Math.min(1, .6 + .48 * body + sp);
    }
    o.g.putImageData(im, 0, 0);
    // лист рисует полосу вверх ногами: пройденное у него внизу
    w.g.imageSmoothingQuality = 'high';
    w.g.drawImage(o.cv, 0, -REACH, cols * s, rows * s);
  },
};

// ——— растение ———

/** @typedef {{x: number, d: number, r: number, a: number, k: number, j: number, back: boolean, f: number}} Leaf место на листе: x вдоль края, d от края, откуда растёт */
/** @typedef {{P: {x: number, d: number}[], lead: number, w: number, c: number}} Vine */
/** @typedef {{leaves: Leaf[], vines: Vine[]}} Bush */
/** @type {WeakMap<number[], Bush>} */
const bushes = new WeakMap();
const STEP = 15;
/** @type {HTMLCanvasElement[] | null} */
let art = null;
const GREENS = [['#54713a', '#2b4424', '#17281a'], ['#6f8a45', '#3f5b2c', '#1e331d'], ['#8c9c52', '#566c33', '#2b4022'], ['#476a40', '#24432c', '#142619']];
/** Лист плюща и лист попроще, с жилками и светлой половиной; рисуется один раз. */
function leafArt() {
  if (art) return art;
  art = [];
  for (const [hi, mid, low] of GREENS) for (const lobed of [false, true]) {
    const cv = document.createElement('canvas'), g = /** @type {G} */ (cv.getContext('2d')), N = 112; cv.width = cv.height = N;
    g.translate(N / 2, N - 8); g.lineJoin = 'round'; g.lineCap = 'round';
    const L = N - 20, half = (/** @type {number} */ s) => {
      if (lobed) { g.bezierCurveTo(s * 20, 5, s * 45, -6, s * 41, -24); g.quadraticCurveTo(s * 30, -30, s * 27, -36); g.bezierCurveTo(s * 32, -48, s * 24, -66, 0, -L); } else g.bezierCurveTo(s * 34, -12, s * 40, -52, 0, -L);
    };
    const shape = () => { g.beginPath(); g.moveTo(0, 0); half(-1); g.moveTo(0, 0); half(1); };
    const c = g.createLinearGradient(0, 0, 0, -L); c.addColorStop(0, low); c.addColorStop(.45, mid); c.addColorStop(1, hi);
    shape(); g.strokeStyle = 'rgba(9, 17, 11, .75)'; g.lineWidth = 3.5; g.stroke(); g.fillStyle = c; g.fill();
    // половина к свету светлее
    g.save(); g.beginPath(); g.moveTo(0, 0); half(-1); g.closePath(); g.clip(); g.fillStyle = 'rgba(226, 236, 158, .17)'; g.fillRect(-N, -N, N, N * 2); g.restore();
    g.strokeStyle = 'rgba(208, 218, 150, .5)'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(0, 3); g.quadraticCurveTo(2, -L * .5, 0, -L * .92); g.stroke();
    g.lineWidth = 1; g.strokeStyle = 'rgba(208, 218, 150, .32)'; g.beginPath(); for (let i = 1; i < 6; i++) for (const s of [-1, 1]) { const y = -L * i / 7, r = lobed ? 27 - i * 3.4 : 22 - Math.abs(i - 2.5) * 4; g.moveTo(0, y + 6); g.quadraticCurveTo(s * r * .5, y, s * r, y - 9); } g.stroke();
    art.push(cv);
  }
  return art;
}
/** @param {Tide} w @returns {Bush} */
function bushOf(w) {
  const had = bushes.get(w.seed); if (had) return had;
  const span = w.H - 60, /** @type {Leaf[]} */ leaves = [], /** @type {Vine[]} */ vines = [], G = 38;
  /** @param {Partial<Leaf>} o */
  const leaf = (o) => leaves.push(/** @type {Leaf} */ ({ k: Math.floor(rnd(0, 8)), j: Math.random(), f: rnd(-1, 1), back: false, ...o }));
  // чаща: место у каждого листа своё, смотрит он вверх и в сторону
  for (let d = -20; d < span; d += G) for (let x = -10; x < w.W + G; x += G) {
    leaf({ x: x + rnd(-15, 15), d: d + rnd(-15, 15), r: rnd(74, 96), a: rnd(-1.5, 1.5), back: true, k: Math.random() < .5 ? 6 : 7 });
    if (Math.random() < .8) leaf({ x: x + rnd(-19, 19), d: d + rnd(-19, 19), r: rnd(38, 64), a: rnd(-1.25, 1.25) });
  }
  // побеги: идут вверх, ищут дорогу, иногда ветвятся
  const grow = (/** @type {number} */ x, /** @type {number} */ d, /** @type {number} */ a, /** @type {number} */ lead, /** @type {number} */ W, /** @type {number} */ left) => {
    const P = [{ x, d }]; let turn = rnd(-.05, .05);
    for (let i = 0; i < left && d < span + 40; i++) {
      turn = clamp(turn + rnd(-.09, .09), -.2, .2); a = clamp(a * .95 + turn, -1.05, 1.05);
      x += Math.sin(a) * STEP; d += Math.cos(a) * STEP; P.push({ x, d });
      if (i % 2) { const s = i % 4 > 1 ? 1 : -1; leaf({ x: x + s * 3, d, r: rnd(22, 40), a: a + s * rnd(.6, 1.25), j: -lead / 90 }); }
      if (W > 3 && Math.random() < .07) grow(x, d, a + rnd(.5, .9) * (Math.random() < .5 ? -1 : 1), lead - 18, W * .62, Math.floor(rnd(6, 15)));
    }
    vines.push({ P, lead, w: W, c: Math.floor(rnd(0, 3)) });
  };
  for (let x = rnd(4, 20); x < w.W; x += rnd(26, 58)) grow(x, -20, rnd(-.4, .4), rnd(14, 92), rnd(3.4, 6.4), 400);
  leaves.sort((p, q) => +q.back - +p.back || p.r < q.r && 1 || -1);
  const it = { leaves, vines }; bushes.set(w.seed, it);
  return it;
}
/** Где чаща уже сплошная: здесь под ней прежний лист сменяется новым. */
const DENSE = 150;
/** @type {import('./shape.js').Matter} */
export const plant = {
  from: 'up', ms: 1750, thick: 460, push: 4, cut: DENSE,
  edge: (x, w) => (soft(w.seed, x / 60, 2) - .5) * 60,
  band(w) {
    const { g, t, k } = w, o = bushOf(w), A = leafArt(), pos = w.q * w.H;
    const line = (/** @type {number} */ x) => (soft(w.seed, x / 60, 2) - .5) * 60;
    /** Лист: раскрылся, постоял, оторвался и упал. @param {Leaf} l */
    const draw = (l) => {
      const age = pos - l.d - line(l.x) - (l.back ? 24 : 0) - l.j * 38; if (age <= 0) return;
      const drop = part(age, k * .56 + l.j * 70 + (l.back ? 0 : 30), k * .56 + l.j * 70 + (l.back ? 105 : 160)); if (drop >= 1) return;
      const open = out(part(age, 0, l.back ? 74 : 92), 2.4), swell = 1 + .09 * Math.sin(Math.min(1, age / 130) * Math.PI), sway = Math.sin(t / 330 + l.x * .02 + l.f * 3) * .05;
      const r = l.r * open * swell * (1 - .35 * drop), x = l.x + Math.sin(drop * 5 + l.f * 3) * 20 * drop;
      g.save();
      g.globalAlpha = 1 - part(drop, l.back ? .2 : .6, 1);
      g.translate(x, pos - l.d + 150 * inn(drop, 2));
      // почка смотрит вверх, лист раскрывается в свою сторону; падает, кувыркаясь
      g.rotate(l.a * mix(.35, 1, open) + sway + l.f * 1.9 * drop);
      g.scale(Math.max(.12, mix(.3, 1, open) * Math.abs(Math.cos(drop * 4 * l.f))), 1);
      g.drawImage(A[l.k], -r * .5, -r * .93, r, r);
      g.restore();
    };
    let i = 0;
    for (; i < o.leaves.length && o.leaves[i].back; i++) draw(o.leaves[i]);
    g.lineCap = g.lineJoin = 'round';
    for (const v of o.vines) {
      const head = pos + v.lead, tail = pos - k * .62;
      if (v.P[0].d > head || v.P[v.P.length - 1].d < tail) continue;
      for (const [add, col] of /** @type {[number, string][]} */ ([[2.6, 'rgba(10, 18, 11, .7)'], [0, ['#4b5f31', '#5f6a35', '#3f5a34'][v.c]], [-99, 'rgba(206, 214, 150, .3)']])) {
        g.strokeStyle = col;
        for (let n = 1; n < v.P.length; n++) {
          const a = v.P[n - 1], b = v.P[n]; if (a.d > head || b.d < tail) continue;
          // у верхушки тонкий, ниже толстеет, у хвоста высох
          const age = head - b.d, W = v.w * Math.min(1, .22 + age / 190) * (1 - part(-(b.d - tail) + 90, 0, 90)); if (W <= .1) continue;
          const f = Math.min(1, (head - a.d) / Math.max(1, Math.abs(b.d - a.d)));
          g.lineWidth = add === -99 ? W * .22 : W + add; g.beginPath(); g.moveTo(a.x, pos - a.d); g.lineTo(mix(a.x, b.x, f), pos - mix(a.d, b.d, f)); g.stroke();
        }
      }
    }
    for (; i < o.leaves.length; i++) draw(o.leaves[i]);
    g.globalAlpha = 1;
  },
};
