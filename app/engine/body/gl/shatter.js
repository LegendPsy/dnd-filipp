// @ts-check
// Нарезка тела на осколки (общая основа для видов, где ломается сама
// карточка: раскол некротики, дробящий). Только геометрия, без рисования:
// поведение осколков (сдвиг, вылет, сборка обратно) пишет каждый вид у себя.
//
// Осколки — ячейки Вороного: у каждого зерна свой кусок, граница между
// соседями — посередине между их зёрнами. Зёрна-ограда (fence) режут
// соседей, но сами осколков не дают: так кусок у края полосы или у конца
// трещины не разрастается на полкарточки.
//
//   const { seeds, fence } = seedsAround(at, 14, 26, rnd);
//   const shards = cut(body.rect, seeds, fence);
//   for (const s of shards) pen.texPoly(snap.canvas, s.xy, s.uv, …);
//
// Координаты — как у тела (body.rect: место из вёрстки в координатах сцены).
// uv — доли снимка тела (snap.js): 0…1 от левого верхнего угла тела.

/** @typedef {{x: number, y: number, w: number, h: number}} Rect */
/** @typedef {{x: number, y: number}} Vec */

/**
 * @typedef {object} Shard
 * @property {number[]} xy    многоугольник [x0,y0, x1,y1, …] (выпуклый, по кругу)
 * @property {number[]} uv    те же вершины в долях снимка тела
 * @property {number} cx      середина (центр тяжести)
 * @property {number} cy
 * @property {number} area    площадь, px²
 * @property {number} i       номер зерна (в seeds), из которого вырос
 */

/**
 * Ячейки Вороного для зёрен: многоугольник каждой (или null, если зерно
 * задавлено соседями). Ячейка не больше квадрата 2R вокруг зерна.
 * @param {number[]} seeds  [x0,y0, …] — зёрна, чьи ячейки нужны
 * @param {number[]} [fence] [x0,y0, …] — зёрна-ограда (режут, но сами не нужны)
 * @param {number} [R]  предел размера ячейки (половина стороны квадрата), px
 * @returns {(number[]|null)[]}
 */
export function cells(seeds, fence = [], R = 9) {
  const n = seeds.length >> 1;
  const all = seeds.concat(fence);
  const m = all.length >> 1;
  // сетка: соседи ищутся только в ближних клетках (зерно дальше 2√2·R не режет)
  const S = 3 * R;
  /** @type {Map<number, number[]>} */
  const grid = new Map();
  const key = (/** @type {number} */ gx, /** @type {number} */ gy) => (gx + 4096) * 8192 + (gy + 4096);
  for (let j = 0; j < m; j++) {
    const k = key(Math.floor(all[j * 2] / S), Math.floor(all[j * 2 + 1] / S));
    const got = grid.get(k);
    if (got) got.push(j);
    else grid.set(k, [j]);
  }
  /** @type {(number[]|null)[]} */
  const out = [];
  /** @type {number[]} */
  const near = [];
  for (let i = 0; i < n; i++) {
    const sx = all[i * 2];
    const sy = all[i * 2 + 1];
    /** @type {number[]|null} */
    let poly = [sx - R, sy - R, sx + R, sy - R, sx + R, sy + R, sx - R, sy + R];
    const gx = Math.floor(sx / S);
    const gy = Math.floor(sy / S);
    // соседи по близости: ближние режут первыми, дальние уже не достают до ячейки
    near.length = 0;
    let dup = false;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const got = grid.get(key(gx + dx, gy + dy));
        if (!got) continue;
        for (const j of got) {
          if (j === i) continue;
          const ox = all[j * 2] - sx;
          const oy = all[j * 2 + 1] - sy;
          const d2 = ox * ox + oy * oy;
          // два зерна в одной точке: ячейка у первого
          if (d2 < 1e-6) {
            if (j < i) dup = true;
            continue;
          }
          if (d2 <= 8 * R * R) near.push(d2, j);
        }
      }
    }
    if (dup) {
      out.push(null);
      continue;
    }
    /** @type {number[]} */
    const order = [];
    for (let q = 0; q < near.length; q += 2) order.push(q);
    order.sort((a, b) => near[a] - near[b]);
    let far2 = 2 * R * R;
    for (const q of order) {
      // сосед дальше двух самых дальних углов ячейки её уже не режет
      if (near[q] > 4 * far2) break;
      const j = near[q + 1];
      const ox = all[j * 2] - sx;
      const oy = all[j * 2 + 1] - sy;
      poly = halfPlane(poly, sx + ox / 2, sy + oy / 2, ox, oy);
      if (!poly) break;
      far2 = 0;
      for (let k = 0; k < poly.length; k += 2) far2 = Math.max(far2, (poly[k] - sx) ** 2 + (poly[k + 1] - sy) ** 2);
    }
    out.push(poly);
  }
  return out;
}

/**
 * Отрезать от многоугольника всё, что по ту сторону прямой (через точку
 * mx, my, нормаль nx, ny наружу). Меньше трёх вершин — null.
 * @param {number[]} poly @param {number} mx @param {number} my @param {number} nx @param {number} ny
 * @returns {number[]|null}
 */
export function halfPlane(poly, mx, my, nx, ny) {
  const n = poly.length >> 1;
  /** @type {number[]} */
  const out = [];
  for (let i = 0; i < n; i++) {
    const ax = poly[i * 2];
    const ay = poly[i * 2 + 1];
    const j = (i + 1) % n;
    const bx = poly[j * 2];
    const by = poly[j * 2 + 1];
    const fa = (ax - mx) * nx + (ay - my) * ny;
    const fb = (bx - mx) * nx + (by - my) * ny;
    if (fa <= 0) out.push(ax, ay);
    if (fa < 0 !== fb < 0) {
      const t = fa / (fa - fb);
      out.push(ax + (bx - ax) * t, ay + (by - ay) * t);
    }
  }
  return out.length >= 6 ? out : null;
}

/**
 * Многоугольник внутри прямоугольника (обрезка по четырём сторонам).
 * @param {number[]} poly @param {Rect} r
 * @returns {number[]|null}
 */
export function clipRect(poly, r) {
  /** @type {number[]|null} */
  let p = poly;
  p = p && halfPlane(p, r.x, 0, -1, 0);
  p = p && halfPlane(p, r.x + r.w, 0, 1, 0);
  p = p && halfPlane(p, 0, r.y, 0, -1);
  p = p && halfPlane(p, 0, r.y + r.h, 0, 1);
  return p;
}

/**
 * Площадь и центр тяжести многоугольника.
 * @param {number[]} poly
 * @returns {{area: number, cx: number, cy: number}}
 */
export function centroid(poly) {
  const n = poly.length >> 1;
  let A = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const x0 = poly[i * 2];
    const y0 = poly[i * 2 + 1];
    const x1 = poly[j * 2];
    const y1 = poly[j * 2 + 1];
    const c = x0 * y1 - x1 * y0;
    A += c;
    cx += (x0 + x1) * c;
    cy += (y0 + y1) * c;
  }
  if (Math.abs(A) < 1e-9) {
    let sx = 0;
    let sy = 0;
    for (let i = 0; i < n; i++) {
      sx += poly[i * 2];
      sy += poly[i * 2 + 1];
    }
    return { area: 0, cx: sx / n, cy: sy / n };
  }
  return { area: Math.abs(A) / 2, cx: cx / (3 * A), cy: cy / (3 * A) };
}

/**
 * Доли снимка тела для вершин многоугольника.
 * @param {number[]} xy @param {Rect} r
 */
export function uvOf(xy, r) {
  /** @type {number[]} */
  const uv = [];
  for (let i = 0; i < xy.length; i += 2) uv.push((xy[i] - r.x) / r.w, (xy[i + 1] - r.y) / r.h);
  return uv;
}

/**
 * Нарезать тело (rect) на осколки: ячейки зёрен seeds, обрезанные по телу.
 * @param {Rect} rect @param {number[]} seeds @param {number[]} [fence] @param {number} [R]
 * @returns {Shard[]}
 */
export function cut(rect, seeds, fence = [], R = 9) {
  const polys = cells(seeds, fence, R);
  /** @type {Shard[]} */
  const out = [];
  for (let i = 0; i < polys.length; i++) {
    const p = polys[i];
    if (!p) continue;
    const xy = clipRect(p, rect);
    if (!xy) continue;
    const c = centroid(xy);
    if (c.area < 0.5) continue;
    out.push({ xy, uv: uvOf(xy, rect), cx: c.cx, cy: c.cy, area: c.area, i });
  }
  return out;
}

/**
 * Зёрна для удара в точку: n зёрен в круге радиуса r (гуще к середине, если
 * dense > 1) и кольцо ограды вокруг.
 * @param {Vec} at @param {number} r @param {number} n @param {() => number} rnd @param {number} [dense]
 * @returns {{seeds: number[], fence: number[]}}
 */
export function seedsAround(at, r, n, rnd, dense = 1) {
  /** @type {number[]} */
  const seeds = [];
  for (let i = 0; i < n; i++) {
    const d = r * Math.pow(rnd(), 0.5 * dense);
    const a = rnd() * Math.PI * 2;
    seeds.push(at.x + Math.cos(a) * d, at.y + Math.sin(a) * d);
  }
  /** @type {number[]} */
  const fence = [];
  const k = Math.max(8, Math.round((2 * Math.PI * r) / 6));
  for (let i = 0; i < k; i++) {
    const a = (i / k) * Math.PI * 2;
    fence.push(at.x + Math.cos(a) * (r + 5), at.y + Math.sin(a) * (r + 5));
  }
  return { seeds, fence };
}

/**
 * Зёрна вдоль пути (полоса раскола): поперёк полосы через каждые ~5 px,
 * вдоль — через step; по краям полосы ограда, у конца — колечко ограды.
 * @param {number[]} path [x0,y0, …] @param {number|((u: number) => number)} hw  полуширина (или по доле пути 0…1)
 * @param {number} step @param {() => number} rnd
 * @returns {{seeds: number[], fence: number[], at: number[]}}  at — доля пути каждого зерна (для бегущего фронта)
 */
export function seedsAlong(path, hw, step, rnd) {
  /** @type {number[]} */
  const seeds = [];
  /** @type {number[]} */
  const fence = [];
  /** @type {number[]} */
  const at = [];
  const n = path.length >> 1;
  if (n < 2) return { seeds, fence, at };
  /** @type {number[]} */
  const L = [0];
  for (let i = 1; i < n; i++) L.push(L[i - 1] + Math.hypot(path[i * 2] - path[i * 2 - 2], path[i * 2 + 1] - path[i * 2 - 1]));
  const len = L[n - 1] || 1;
  let k = 0;
  for (let s = 0; s <= len; s += step) {
    while (k < n - 2 && L[k + 1] < s) k++;
    const u = (s - L[k]) / Math.max(1e-6, L[k + 1] - L[k]);
    const x = path[k * 2] + (path[k * 2 + 2] - path[k * 2]) * u;
    const y = path[k * 2 + 1] + (path[k * 2 + 3] - path[k * 2 + 1]) * u;
    const dx = path[k * 2 + 2] - path[k * 2];
    const dy = path[k * 2 + 3] - path[k * 2 + 1];
    const dl = Math.hypot(dx, dy) || 1;
    const nx = -dy / dl;
    const ny = dx / dl;
    const w = (typeof hw === 'number' ? hw : hw(s / len)) * (0.8 + 0.4 * rnd());
    for (let o = -w; o <= w; o += 4.2 + rnd() * 1.6) {
      if (rnd() < 0.55) {
        seeds.push(x + nx * (o + (rnd() - 0.5) * 2) + (rnd() - 0.5) * 2, y + ny * (o + (rnd() - 0.5) * 2) + (rnd() - 0.5) * 2);
        at.push(s / len);
      }
    }
    for (const sd of [-1, 1]) if (rnd() < 0.7) fence.push(x + nx * sd * (w + 2.5 + rnd() * 3), y + ny * sd * (w + 2.5 + rnd() * 3));
  }
  const tx = path[n * 2 - 2];
  const ty = path[n * 2 - 1];
  for (let q = 0; q < 10; q++) {
    const a = (q / 10) * Math.PI * 2;
    fence.push(tx + Math.cos(a) * 4.5, ty + Math.sin(a) * 4.5);
  }
  return { seeds, fence, at };
}
