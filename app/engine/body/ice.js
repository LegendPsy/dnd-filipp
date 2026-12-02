// @ts-check
// Трещины тонкого льда (холод): общие для 2D (paint.js) и WebGL (gl/cold.js).
// Алексей 2026-12-02: в точке удара ни снежинки, ни трещины — замерзание расходится
// от центра, а в конце лёд лопается сам, как корка на мокрой поверхности.

/** @typedef {import('./world.js').Rect} Rect */
/** @typedef {import('./world.js').Vec} Vec */

/**
 * @typedef {{ pts: number[], len: number[], t0: number, dur: number, w: number, o?: Vec }} IceCrack
 *   pts — точки x,y подряд; len — пройденная длина до каждой точки; t0 — когда начинает
 *   бежать (мс от начала хруста); dur — за сколько пробегает; w — толщина (ветки тоньше);
 *   o — откуда главная трещина побежала (у веток нет)
 */

/**
 * Трещины тонкого льда: каждая начинается в своём месте корки (не в точке удара),
 * бежит в обе стороны почти прямыми отрезками с изломами, даёт развилки, обходит
 * точку удара и кончается у края корки или тела.
 * @param {Rect} r тело @param {Vec} q где начался лёд @param {number} R радиус корки
 * @param {() => number} rnd @param {number} n сколько главных трещин
 * @returns {IceCrack[]}
 */
export function iceCracks(r, q, R, rnd, n) {
  /** @type {IceCrack[]} */
  const out = [];
  const pad = 3;
  const keep = Math.min(16, R * 0.25); // точку удара трещины обходят
  /** @param {number} x @param {number} y */
  const inIce = (x, y) =>
    x > r.x + pad && x < r.x + r.w - pad && y > r.y + pad && y < r.y + r.h - pad && Math.hypot(x - q.x, y - q.y) < R * 0.92;
  /**
   * Один путь трещины от точки по направлению.
   * @param {number} x @param {number} y @param {number} ang @param {number} max
   */
  const run = (x, y, ang, max) => {
    const pts = [x, y];
    let d = 0;
    const base = ang;
    while (d < max) {
      // почти прямо; изредка резкий излом, но в целом держит направление
      ang += (rnd() - 0.5) * 0.3 + (rnd() < 0.18 ? (rnd() - 0.5) * 1.1 : 0);
      ang += (base - ang) * 0.15;
      const l = 4 + 6 * rnd();
      let nx = x + Math.cos(ang) * l;
      let ny = y + Math.sin(ang) * l;
      // у точки удара — отворачивает
      const dq = Math.hypot(nx - q.x, ny - q.y);
      if (dq < keep) {
        const away = Math.atan2(ny - q.y, nx - q.x);
        ang = away + (Math.sin(ang - away) > 0 ? 1.2 : -1.2);
        nx = x + Math.cos(ang) * l;
        ny = y + Math.sin(ang) * l;
        if (Math.hypot(nx - q.x, ny - q.y) < keep) break;
      }
      if (!inIce(nx, ny)) {
        // добегает до края корки и там гаснет
        pts.push(x + (nx - x) * 0.3, y + (ny - y) * 0.3, x + (nx - x) * 0.6, y + (ny - y) * 0.6);
        break;
      }
      // волосок не идеально ровный: середина отрезка чуть в сторону
      const j = (rnd() - 0.5) * 1.4;
      pts.push((x + nx) / 2 - Math.sin(ang) * j, (y + ny) / 2 + Math.cos(ang) * j);
      x = nx;
      y = ny;
      d += l;
      pts.push(x, y);
    }
    return pts;
  };
  /** @param {number[]} pts */
  const lens = (pts) => {
    const len = [0];
    for (let i = 2; i < pts.length; i += 2) len.push(len[len.length - 1] + Math.hypot(pts[i] - pts[i - 2], pts[i + 1] - pts[i - 1]));
    return len;
  };
  const times = [0, 55, 100, 170, 250];
  for (let j = 0; j < n; j++) {
    // начало: на кольце вокруг точки удара, подальше от неё
    let ox = 0;
    let oy = 0;
    let found = false;
    for (let k = 0; k < 12 && !found; k++) {
      const a = rnd() * Math.PI * 2;
      const rr = R * (0.3 + 0.4 * rnd());
      ox = q.x + Math.cos(a) * rr;
      oy = q.y + Math.sin(a) * rr;
      found = inIce(ox, oy) && Math.hypot(ox - q.x, oy - q.y) > keep + 6;
    }
    if (!found) continue;
    // направление: скорее поперёк радиуса (как трескается натянутая корка)
    const rad = Math.atan2(oy - q.y, ox - q.x);
    const ang = rad + Math.PI / 2 + (rnd() - 0.5) * 1.2;
    // тонкие волоски, не через всю карточку
    const max = Math.min(R * (0.35 + 0.25 * rnd()), Math.min(r.w, r.h) * (0.45 + 0.3 * rnd()));
    const A = run(ox, oy, ang, max * 0.5);
    const B = run(ox, oy, ang + Math.PI, max * 0.5);
    // A наоборот + B: трещина бежит из середины в обе стороны — время по расстоянию от начала
    /** @type {number[]} */
    const pts = [];
    for (let i = A.length - 2; i >= 0; i -= 2) pts.push(A[i], A[i + 1]);
    for (let i = 2; i < B.length; i += 2) pts.push(B[i], B[i + 1]);
    if (pts.length < 6) continue;
    const t0 = times[j % times.length] + rnd() * 25;
    const v = 2.6 + 1.2 * rnd(); // пикселей за мс: почти мгновенно
    const half = A.length / 2 - 1;
    const len = lens(pts);
    const mid = len[half];
    // для каждой точки — расстояние от начала трещины (бежит в обе стороны)
    out.push({ pts, len: len.map((l) => Math.abs(l - mid)), t0, dur: Math.max(mid, len[len.length - 1] - mid) / v, w: 1, o: { x: ox, y: oy } });
    // развилки: от точек главной трещины, под углом, короче и тоньше
    for (let i = 2; i < pts.length - 2; i += 2) {
      if (rnd() > 0.14) continue;
      const seg = Math.atan2(pts[i + 1] - pts[i - 1], pts[i] - pts[i - 2]);
      const side = rnd() < 0.5 ? -1 : 1;
      const br = run(pts[i], pts[i + 1], seg + side * (0.5 + 0.6 * rnd()), max * (0.15 + 0.2 * rnd()));
      if (br.length < 4) continue;
      const bl = lens(br);
      const at0 = Math.abs(len[i / 2] - mid) / v;
      out.push({ pts: br, len: bl, t0: t0 + at0, dur: bl[bl.length - 1] / (v * 0.8), w: 0.65 });
    }
  }
  return out;
}

/**
 * Видимая часть трещины к моменту t (мс от начала хруста): точки x,y подряд.
 * Трещина может бежать из середины в обе стороны — тогда показываем участок вокруг начала.
 * @param {IceCrack} c @param {number} t
 * @returns {number[]}
 */
export function crackShown(c, t) {
  const reach = ((t - c.t0) / Math.max(1, c.dur)) * Math.max(...c.len);
  if (reach <= 0) return [];
  /** @type {number[]} */
  const out = [];
  const n = c.len.length;
  for (let i = 0; i < n; i++) {
    const inside = c.len[i] <= reach;
    if (inside) {
      // вход в видимый участок: кусок отрезка от соседа снаружи
      if (!out.length && i > 0 && c.len[i - 1] > reach) {
        const f = (c.len[i - 1] - reach) / Math.max(1e-6, c.len[i - 1] - c.len[i]);
        out.push(c.pts[2 * i - 2] + (c.pts[2 * i] - c.pts[2 * i - 2]) * f, c.pts[2 * i - 1] + (c.pts[2 * i + 1] - c.pts[2 * i - 1]) * f);
      }
      out.push(c.pts[2 * i], c.pts[2 * i + 1]);
    } else if (out.length) {
      const f = (reach - c.len[i - 1]) / Math.max(1e-6, c.len[i] - c.len[i - 1]);
      out.push(c.pts[2 * i - 2] + (c.pts[2 * i] - c.pts[2 * i - 2]) * f, c.pts[2 * i - 1] + (c.pts[2 * i + 1] - c.pts[2 * i - 1]) * f);
      break;
    }
  }
  return out;
}
