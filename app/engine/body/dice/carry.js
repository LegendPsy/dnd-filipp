// @ts-check
// Кубик урона несёт свой вид урона на себе (2026-12-02, просьба Алексея):
// ледяной покрыт морозом, огненный раскалён изнутри, кислотный разъеден…
// Узор лежит НА ГРАНЯХ (в плоскости каждой грани), поэтому крутится вместе
// с кубиком в полёте, а не висит поверх. Узор неподвижен: никакого мерцания
// и бегущих бликов (завет 3), меняется только вместе с поворотом кубика.
// Только светлое (завет 5): все цвета светлые, свечение — сложением света.
//
// Каждый вид рисуется своей функцией (завет 4: каждый эффект свой).
// Когда кубик станет WebGL (этап W3), узоры переедут в шейдер граней.

/** @typedef {import('./shapes.js').Shape} Shape */
/** @typedef {[number, number, number]} RGB */

/**
 * Цвет граней кубика, несущего вид урона: [тёмная сторона, светлая сторона, сила].
 * Грань только светлеет (завет 5).
 * @type {Record<string, {lo: RGB, hi: RGB, k: number, edge: RGB, ew: number}>}
 */
export const CARRY = {
  blunt: { lo: [184, 168, 142], hi: [242, 228, 202], k: 0.68, edge: [250, 242, 226], ew: 0.03 },
  pierce: { lo: [168, 182, 196], hi: [242, 248, 255], k: 0.5, edge: [255, 255, 255], ew: 0.022 },
  slash: { lo: [190, 176, 166], hi: [246, 238, 228], k: 0.42, edge: [255, 246, 230], ew: 0.026 },
  fire: { lo: [255, 120, 52], hi: [255, 214, 140], k: 0.78, edge: [255, 226, 150], ew: 0.05 },
  cold: { lo: [158, 200, 236], hi: [240, 250, 255], k: 0.7, edge: [248, 253, 255], ew: 0.07 },
  elec: { lo: [150, 186, 250], hi: [230, 242, 255], k: 0.45, edge: [236, 246, 255], ew: 0.04 },
  snd: { lo: [176, 188, 226], hi: [238, 242, 255], k: 0.45, edge: [246, 248, 255], ew: 0.03 },
  acid: { lo: [170, 214, 96], hi: [236, 255, 176], k: 0.5, edge: [236, 255, 180], ew: 0.035 },
  poi: { lo: [120, 196, 120], hi: [206, 255, 198], k: 0.55, edge: [200, 255, 190], ew: 0.035 },
  necro: { lo: [178, 190, 186], hi: [230, 242, 238], k: 0.78, edge: [150, 255, 206], ew: 0.035 },
  rad: { lo: [250, 222, 160], hi: [255, 246, 214], k: 0.5, edge: [255, 250, 228], ew: 0.05 },
  psy: { lo: [186, 160, 236], hi: [238, 226, 255], k: 0.5, edge: [214, 196, 255], ew: 0.03 },
  force: { lo: [184, 200, 236], hi: [240, 246, 255], k: 0.48, edge: [246, 250, 255], ew: 0.045 },
};

/**
 * Цвет грани кубика, несущего вид урона.
 * @param {RGB} c @param {number} b  освещённость 0…1 @param {string} kind @param {number} a  0…1
 * @returns {RGB}
 */
export function carryFace(c, b, kind, a) {
  const C = CARRY[kind];
  if (!C || a <= 0) return c;
  if (kind === 'necro') {
    // сначала цвет уходит в серый той же яркости
    const L = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
    c = mix(c, [L, L, L], 0.85 * a);
  }
  return mix(c, mix(C.lo, C.hi, b), C.k * a);
}

/**
 * Грань на экране: вершины, середина и две оси в плоскости грани
 * (узор, построенный в осях грани, поворачивается вместе с ней).
 * @typedef {object} FaceGeo
 * @property {number} f
 * @property {number[]} px
 * @property {number[]} py
 * @property {number} cx
 * @property {number} cy
 * @property {number} a     насколько грань смотрит на нас (узор на гранях «вскользь» бледнее)
 * @property {number} b     освещённость
 * @property {() => number} rnd  своё зерно у каждой грани
 */

/**
 * Узор вида урона на гранях. Вызывается из drawDie после рёбер.
 * @param {CanvasRenderingContext2D} ctx @param {Shape} s
 * @param {Float64Array} sx @param {Float64Array} sy
 * @param {number[]} vis  видимые грани @param {number[]} nzs  к глазу @param {number[]} lit  освещённость
 * @param {number} k  радиус на экране @param {string} kind @param {number} a  0…1 @param {number} seed
 * @param {number} [loose]  0…1 — ещё сидит ли на кубике то, что стряхнётся при ударе (угольки, капли)
 */
export function drawCarry(ctx, s, sx, sy, vis, nzs, lit, k, kind, a, seed, loose = 0) {
  const draw = KINDS[kind];
  if (!draw || a <= 0.004) return;
  /** @type {FaceGeo[]} */
  const faces = [];
  for (const f of vis) {
    const vi = s.faces[f].vi;
    const px = vi.map((i) => sx[i]);
    const py = vi.map((i) => sy[i]);
    let cx = 0;
    let cy = 0;
    for (let i = 0; i < px.length; i++) ((cx += px[i]), (cy += py[i]));
    cx /= px.length;
    cy /= py.length;
    faces.push({ f, px, py, cx, cy, a: Math.min(1, Math.max(0, (nzs[f] - 0.04) / 0.34)), b: lit[f], rnd: lcg(seed * 7919 + f * 104729 + 17) });
  }
  ctx.save();
  // всё внутри силуэта кубика
  ctx.beginPath();
  for (const g of faces) polyPath(ctx, g.px, g.py);
  ctx.clip();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const C = CARRY[kind];
  // рёбра в цвет вида (иней на рёбрах толще)
  ctx.lineWidth = Math.max(0.8, k * C.ew);
  ctx.strokeStyle = rgba(C.edge, 0.9 * a);
  ctx.beginPath();
  for (const g of faces) polyPath(ctx, g.px, g.py);
  ctx.stroke();
  for (const g of faces) {
    if (g.a <= 0) continue;
    ctx.save();
    ctx.beginPath();
    polyPath(ctx, g.px, g.py);
    ctx.clip();
    draw(ctx, g, k, a * g.a);
    if (loose > 0) LOOSE[kind]?.(ctx, g, k, a * g.a * loose);
    ctx.restore();
  }
  ctx.restore();
}

/**
 * То, что сидит на кубике в полёте и стряхивается от удара (слово Алексея
 * 2026-12-03: должно быть видно, что угольки и капли были на кубике, пока он
 * летел). В миг удара пропадает с граней — и слетает с кубика частицами
 * (gl/land/: fire, acid, poison). Неподвижно, как и весь узор.
 * @type {Record<string, (ctx: CanvasRenderingContext2D, g: FaceGeo, k: number, a: number) => void>}
 */
const LOOSE = {
  // огонь: тлеющие угольки прилипли к граням, гуще у рёбер
  fire(ctx, g, k, a) {
    ctx.globalCompositeOperation = 'lighter';
    const n = 3 + Math.floor(g.rnd() * 3);
    for (let i = 0; i < n; i++) {
      const p = at(g, Math.floor(g.rnd() * g.px.length), 0.55 + 0.4 * g.rnd(), g.rnd());
      const r = k * (0.035 + 0.03 * g.rnd());
      const gl = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], r * 3);
      gl.addColorStop(0, rgba([255, 200, 110], 0.7 * a));
      gl.addColorStop(1, rgba([255, 150, 70], 0));
      ctx.fillStyle = gl;
      ctx.beginPath();
      ctx.arc(p[0], p[1], r * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = rgba([255, 246, 210], a);
      ctx.beginPath();
      ctx.arc(p[0], p[1], r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  },

  // кислота: блестящие капли на гранях, с бликом
  acid(ctx, g, k, a) {
    const n = 2 + Math.floor(g.rnd() * 3);
    for (let i = 0; i < n; i++) {
      const p = inside(g, 0.85);
      const r = k * (0.065 + 0.05 * g.rnd());
      ctx.fillStyle = rgba([226, 255, 150], 0.75 * a);
      ctx.beginPath();
      ctx.ellipse(p[0], p[1], r, r * 1.15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = Math.max(0.5, k * 0.012);
      ctx.strokeStyle = rgba([246, 255, 214], 0.9 * a);
      ctx.stroke();
      ctx.fillStyle = rgba([255, 255, 255], 0.9 * a);
      ctx.beginPath();
      ctx.arc(p[0] - r * 0.35, p[1] - r * 0.4, r * 0.32, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  // яд: тяжёлые капли повисли у рёбер
  poi(ctx, g, k, a) {
    const n = 1 + Math.floor(g.rnd() * 2);
    for (let i = 0; i < n; i++) {
      const p = at(g, Math.floor(g.rnd() * g.px.length), 0.7 + 0.25 * g.rnd(), g.rnd());
      const r = k * (0.075 + 0.045 * g.rnd());
      ctx.fillStyle = rgba([196, 255, 186], 0.8 * a);
      ctx.beginPath();
      ctx.ellipse(p[0], p[1], r, r * 1.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = rgba([255, 255, 255], 0.85 * a);
      ctx.beginPath();
      ctx.arc(p[0] - r * 0.3, p[1] - r * 0.5, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  },
};

/** Точка в грани: u от середины к вершине i (0…1), с подмесом соседней вершины. */
function at(/** @type {FaceGeo} */ g, /** @type {number} */ i, /** @type {number} */ u, /** @type {number} */ side = 0) {
  const n = g.px.length;
  const j = (((i % n) + n) % n);
  const j2 = (j + 1) % n;
  const vx = g.px[j] + (g.px[j2] - g.px[j]) * side;
  const vy = g.py[j] + (g.py[j2] - g.py[j]) * side;
  return [g.cx + (vx - g.cx) * u, g.cy + (vy - g.cy) * u];
}

/** Случайная точка внутри грани (смесь середины и двух соседних вершин). */
function inside(/** @type {FaceGeo} */ g, /** @type {number} */ spread = 0.8) {
  const n = g.px.length;
  const i = Math.floor(g.rnd() * n);
  return at(g, i, spread * Math.sqrt(g.rnd()), g.rnd());
}

/**
 * Узоры по видам. (ctx, грань, радиус, сила 0…1)
 * @type {Record<string, (ctx: CanvasRenderingContext2D, g: FaceGeo, k: number, a: number) => void>}
 */
const KINDS = {
  // дробящий: тяжёлый камень — сколы на углах светлыми гранками и волосяные трещины от угла
  blunt(ctx, g, k, a) {
    const n = g.px.length;
    for (let i = 0; i < n; i++) {
      if (g.rnd() < 0.45) continue;
      const u = 0.62 + 0.16 * g.rnd();
      const p0 = [g.px[i], g.py[i]];
      const p1 = at(g, i, u, -0.0);
      const pa = at(g, i, 0.86, 0.12 + 0.1 * g.rnd());
      const pb = at(g, i - 1, 0.86, 0.78 + 0.1 * g.rnd());
      ctx.fillStyle = rgba([250, 244, 230], 0.8 * a);
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]);
      ctx.lineTo(pa[0], pa[1]);
      ctx.lineTo(p1[0] + (pa[0] - p1[0]) * 0.3, p1[1] + (pa[1] - p1[1]) * 0.3);
      ctx.lineTo(pb[0], pb[1]);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = rgba([255, 250, 238], 0.8 * a);
      ctx.lineWidth = Math.max(0.5, k * 0.014);
      ctx.stroke();
    }
    // трещина-волосок
    ctx.strokeStyle = rgba([255, 248, 232], 0.75 * a);
    ctx.lineWidth = Math.max(0.5, k * 0.012);
    ctx.beginPath();
    const i = Math.floor(g.rnd() * n);
    let p = [g.px[i], g.py[i]];
    ctx.moveTo(p[0], p[1]);
    for (let s = 1; s <= 4; s++) {
      const q = at(g, i + (g.rnd() < 0.5 ? 0 : 1), 1 - s * 0.22, g.rnd() * 0.4);
      p = [q[0] + (g.rnd() - 0.5) * k * 0.06, q[1] + (g.rnd() - 0.5) * k * 0.06];
      ctx.lineTo(p[0], p[1]);
    }
    ctx.stroke();
  },

  // колющий: закалённая сталь — тонкая полировка вдоль грани и острый блеск на одном углу
  pierce(ctx, g, k, a) {
    const n = g.px.length;
    const i = Math.floor(g.rnd() * n);
    const j = (i + 1) % n;
    ctx.lineWidth = Math.max(0.4, k * 0.008);
    ctx.strokeStyle = rgba([250, 252, 255], 0.5 * a);
    ctx.beginPath();
    for (let s = 1; s < 7; s++) {
      const u = s / 7;
      const p = [g.px[i] + (g.px[j] - g.px[i]) * u, g.py[i] + (g.py[j] - g.py[i]) * u];
      const q = [p[0] + (g.cx - p[0]) * 1.6, p[1] + (g.cy - p[1]) * 1.6];
      ctx.moveTo(p[0], p[1]);
      ctx.lineTo(q[0], q[1]);
    }
    ctx.stroke();
    // острый блеск: самая освещённая грань сильнее
    if (g.b < 0.45) return;
    const v = Math.floor(g.rnd() * n);
    const x = g.px[v] + (g.cx - g.px[v]) * 0.12;
    const y = g.py[v] + (g.cy - g.py[v]) * 0.12;
    const L = k * 0.28 * g.b;
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = rgba([255, 255, 255], 0.9 * a);
    ctx.lineWidth = Math.max(0.5, k * 0.012);
    ctx.beginPath();
    ctx.moveTo(x - L, y);
    ctx.lineTo(x + L, y);
    ctx.moveTo(x, y - L * 0.7);
    ctx.lineTo(x, y + L * 0.7);
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
  },

  // рубящий: свежие зарубки — прямой надрез через грань, светлая сердцевина и губы по краям
  slash(ctx, g, k, a) {
    if (g.rnd() < 0.25) return;
    const n = g.px.length;
    const i = Math.floor(g.rnd() * n);
    const p0 = at(g, i, 1.1, 0.2 + 0.3 * g.rnd());
    const p1 = at(g, i + Math.floor(n / 2), 1.1, 0.3 + 0.4 * g.rnd());
    for (const [w, c, al] of /** @type {[number, RGB, number][]} */ ([
      [0.08, [250, 226, 206], 0.55],
      [0.035, [255, 246, 230], 0.9],
      [0.012, [255, 255, 250], 1],
    ])) {
      ctx.lineWidth = Math.max(0.5, k * w);
      ctx.strokeStyle = rgba(c, al * a);
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]);
      ctx.lineTo(p1[0], p1[1]);
      ctx.stroke();
    }
  },

  // огонь: раскалён изнутри — светящиеся прожилки-трещины, жар у краёв грани
  fire(ctx, g, k, a) {
    ctx.globalCompositeOperation = 'lighter';
    const n = g.px.length;
    {
      const i = Math.floor(g.rnd() * n);
      /** @type {number[][]} */
      const pts = [at(g, i, 1, g.rnd())];
      for (let s = 1; s <= 4; s++) {
        const q = at(g, i + (g.rnd() < 0.5 ? 0 : 1), 1 - s * 0.24, g.rnd());
        pts.push([q[0] + (g.rnd() - 0.5) * k * 0.08, q[1] + (g.rnd() - 0.5) * k * 0.08]);
      }
      for (const [w, c, al] of /** @type {[number, RGB, number][]} */ ([
        [0.05, [255, 150, 70], 0.4],
        [0.022, [255, 214, 140], 0.8],
        [0.009, [255, 248, 220], 1],
      ])) {
        ctx.lineWidth = Math.max(0.5, k * w);
        ctx.strokeStyle = rgba(c, al * a);
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let s = 1; s < pts.length; s++) ctx.lineTo(pts[s][0], pts[s][1]);
        ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  },

  // холод: мороз растёт перьями от углов к середине, на рёбрах корка, искорки инея
  cold(ctx, g, k, a) {
    const n = g.px.length;
    ctx.strokeStyle = rgba([248, 253, 255], 0.9 * a);
    ctx.lineWidth = Math.max(0.5, k * 0.016);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const x0 = g.px[i];
      const y0 = g.py[i];
      const u = 0.45 + 0.25 * g.rnd();
      const x1 = x0 + (g.cx - x0) * u;
      const y1 = y0 + (g.cy - y0) * u;
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      // боковые перья
      const dx = x1 - x0;
      const dy = y1 - y0;
      for (const t of [0.3, 0.55, 0.78]) {
        const mx = x0 + dx * t;
        const my = y0 + dy * t;
        const l = 0.32 * (1 - t * 0.6);
        for (const sg of [-1, 1]) {
          const ca = Math.cos(sg * 0.8);
          const sa = Math.sin(sg * 0.8);
          ctx.moveTo(mx, my);
          ctx.lineTo(mx + (dx * ca - dy * sa) * l, my + (dx * sa + dy * ca) * l);
        }
      }
    }
    ctx.stroke();
    // мутная изморозь у краёв грани
    ctx.fillStyle = rgba([236, 246, 255], 0.22 * a);
    ctx.beginPath();
    polyPath(ctx, g.px, g.py);
    for (let i = n - 1; i >= 0; i--) {
      const p = at(g, i, 0.72);
      if (i === n - 1) ctx.moveTo(p[0], p[1]);
      else ctx.lineTo(p[0], p[1]);
    }
    ctx.closePath();
    ctx.fill('evenodd');
    // искорки инея (неподвижные)
    ctx.fillStyle = rgba([255, 255, 255], 0.95 * a);
    for (let s = 0; s < 3; s++) {
      const p = inside(g, 0.9);
      const R = k * (0.012 + 0.012 * g.rnd());
      ctx.fillRect(p[0] - R, p[1] - R, R * 2, R * 2);
    }
  },

  // электричество: заряд застыл на гранях — ломаная дуга от ребра к ребру
  elec(ctx, g, k, a) {
    if (g.rnd() < 0.3) return;
    const n = g.px.length;
    const i = Math.floor(g.rnd() * n);
    const p0 = at(g, i, 1, 0.2 + 0.6 * g.rnd());
    const p1 = at(g, i + 1 + Math.floor(g.rnd() * (n - 2)), 1, 0.2 + 0.6 * g.rnd());
    /** @type {number[][]} */
    const pts = [p0];
    const m = 6;
    for (let s = 1; s < m; s++) {
      const t = s / m;
      const nx = -(p1[1] - p0[1]);
      const ny = p1[0] - p0[0];
      const l = Math.hypot(nx, ny) || 1;
      const off = (g.rnd() - 0.5) * k * 0.22;
      pts.push([p0[0] + (p1[0] - p0[0]) * t + (nx / l) * off, p0[1] + (p1[1] - p0[1]) * t + (ny / l) * off]);
    }
    pts.push(p1);
    ctx.globalCompositeOperation = 'lighter';
    for (const [w, c, al] of /** @type {[number, RGB, number][]} */ ([
      [0.06, [150, 196, 255], 0.4],
      [0.022, [214, 234, 255], 0.9],
      [0.009, [255, 255, 255], 1],
    ])) {
      ctx.lineWidth = Math.max(0.5, k * w);
      ctx.strokeStyle = rgba(c, al * a);
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let s = 1; s < pts.length; s++) ctx.lineTo(pts[s][0], pts[s][1]);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
  },

  // звук: грани гудят — вложенные контуры грани, как круги от камертона
  snd(ctx, g, k, a) {
    ctx.lineWidth = Math.max(0.5, k * 0.014);
    for (const [u, al] of [
      [0.78, 0.7],
      [0.56, 0.5],
      [0.34, 0.32],
    ]) {
      ctx.strokeStyle = rgba([240, 244, 255], al * a);
      ctx.beginPath();
      for (let i = 0; i < g.px.length; i++) {
        const p = at(g, i, u);
        if (i === 0) ctx.moveTo(p[0], p[1]);
        else ctx.lineTo(p[0], p[1]);
      }
      ctx.closePath();
      ctx.stroke();
    }
  },

  // кислота: вытравленные оспинки в плоскости грани, с яркой кромкой
  acid(ctx, g, k, a) {
    const n = 2 + Math.floor(g.rnd() * 3);
    for (let s = 0; s < n; s++) {
      const c = inside(g, 0.75);
      const R = 0.12 + 0.12 * g.rnd();
      ctx.beginPath();
      for (let i = 0; i <= g.px.length; i++) {
        const j = i % g.px.length;
        // маленький многоугольник — сжатая копия грани: лежит в её плоскости
        const x = c[0] + (g.px[j] - g.cx) * R * (0.8 + 0.4 * g.rnd());
        const y = c[1] + (g.py[j] - g.cy) * R * (0.8 + 0.4 * g.rnd());
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = rgba([226, 255, 156], 0.32 * a);
      ctx.fill();
      ctx.lineWidth = Math.max(0.5, k * 0.016);
      ctx.strokeStyle = rgba([246, 255, 216], 0.9 * a);
      ctx.stroke();
    }
  },

  // яд: вязкая плёнка натекла к краю грани, в ней пузырьки с бликом
  poi(ctx, g, k, a) {
    const n = g.px.length;
    const i = Math.floor(g.rnd() * n);
    const j = (i + 1) % n;
    const m1 = at(g, i, 0.45);
    const m2 = at(g, j, 0.45);
    ctx.fillStyle = rgba([180, 250, 172], 0.4 * a);
    ctx.beginPath();
    ctx.moveTo(g.px[i], g.py[i]);
    ctx.lineTo(g.px[j], g.py[j]);
    ctx.quadraticCurveTo(m2[0], m2[1], (m1[0] + m2[0]) / 2, (m1[1] + m2[1]) / 2);
    ctx.quadraticCurveTo(m1[0], m1[1], g.px[i], g.py[i]);
    ctx.fill();
    for (let s = 0; s < 2; s++) {
      const c = at(g, i, 0.7 + 0.2 * g.rnd(), 0.2 + 0.6 * g.rnd());
      const R = k * (0.03 + 0.03 * g.rnd());
      ctx.lineWidth = Math.max(0.5, k * 0.012);
      ctx.strokeStyle = rgba([220, 255, 212], 0.9 * a);
      ctx.beginPath();
      ctx.arc(c[0], c[1], R, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = rgba([250, 255, 248], 0.95 * a);
      ctx.fillRect(c[0] - R * 0.45, c[1] - R * 0.45, R * 0.35, R * 0.35);
    }
  },

  // некротика: мятные жилы-разломы бегут от угла через грань и ветвятся
  necro(ctx, g, k, a) {
    const n = g.px.length;
    const i = Math.floor(g.rnd() * n);
    /** @type {number[][][]} */
    const lines = [];
    /** @type {number[][]} */
    const main = [[g.px[i], g.py[i]]];
    for (let s = 1; s <= 5; s++) {
      const q = at(g, i + Math.round((Math.floor(n / 2) * s) / 5), 1 - Math.abs(2.5 - s) * 0.18, g.rnd());
      main.push([q[0] + (g.rnd() - 0.5) * k * 0.08, q[1] + (g.rnd() - 0.5) * k * 0.08]);
    }
    lines.push(main);
    const b = main[2];
    lines.push([b, at(g, i + 1, 0.9, g.rnd())]);
    for (const [w, c, al] of /** @type {[number, RGB, number][]} */ ([
      [0.05, [130, 250, 200], 0.55],
      [0.02, [226, 255, 240], 1],
    ])) {
      ctx.lineWidth = Math.max(0.5, k * w);
      ctx.strokeStyle = rgba(c, al * a);
      ctx.beginPath();
      for (const L of lines) {
        ctx.moveTo(L[0][0], L[0][1]);
        for (let s = 1; s < L.length; s++) ctx.lineTo(L[s][0], L[s][1]);
      }
      ctx.stroke();
    }
  },

  // излучение: грань светится изнутри — мягкое светлое ядро в середине грани
  rad(ctx, g, k, a) {
    let r = 0;
    for (let i = 0; i < g.px.length; i++) r = Math.max(r, Math.hypot(g.px[i] - g.cx, g.py[i] - g.cy));
    const gr = ctx.createRadialGradient(g.cx, g.cy, 0, g.cx, g.cy, r);
    gr.addColorStop(0, rgba([255, 252, 236], 0.5 * a));
    gr.addColorStop(0.5, rgba([255, 240, 196], 0.2 * a));
    gr.addColorStop(1, rgba([255, 240, 192], 0));
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = gr;
    ctx.fillRect(g.cx - r, g.cy - r, r * 2, r * 2);
    ctx.globalCompositeOperation = 'source-over';
  },

  // психическая энергия: грань двоится — второй контур сдвинут внутри неё
  psy(ctx, g, k, a) {
    const dx = k * 0.05;
    for (const [sh, c] of /** @type {[number, RGB][]} */ ([
      [1, [214, 168, 255]],
      [-1, [160, 236, 255]],
    ])) {
      ctx.lineWidth = Math.max(0.5, k * 0.016);
      ctx.strokeStyle = rgba(c, 0.75 * a);
      ctx.beginPath();
      for (let i = 0; i < g.px.length; i++) {
        const p = at(g, i, 0.82);
        const x = p[0] + sh * dx;
        const y = p[1] - sh * dx * 0.3;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }
  },

  // силовое поле: в грани натянута сетка поля (линии в плоскости грани)
  force(ctx, g, k, a) {
    const n = g.px.length;
    ctx.lineWidth = Math.max(0.4, k * 0.01);
    ctx.strokeStyle = rgba([238, 246, 255], 0.55 * a);
    ctx.beginPath();
    for (const e of [0, 1]) {
      const i = e;
      const j = (i + 1) % n;
      const ex = g.px[j] - g.px[i];
      const ey = g.py[j] - g.py[i];
      for (let s = -3; s <= 3; s++) {
        // линии вдоль ребра i, сдвинутые к середине
        const o = s / 4;
        const ox = (g.cx - (g.px[i] + g.px[j]) / 2) * o * 1.6;
        const oy = (g.cy - (g.py[i] + g.py[j]) / 2) * o * 1.6;
        ctx.moveTo(g.cx + ox - ex, g.cy + oy - ey);
        ctx.lineTo(g.cx + ox + ex, g.cy + oy + ey);
      }
    }
    ctx.stroke();
  },
};

/** @param {CanvasRenderingContext2D} ctx @param {number[]} px @param {number[]} py */
function polyPath(ctx, px, py) {
  ctx.moveTo(px[0], py[0]);
  for (let i = 1; i < px.length; i++) ctx.lineTo(px[i], py[i]);
  ctx.closePath();
}

/** @param {RGB} c @param {number} a */
function rgba(c, a) {
  return `rgba(${c[0]},${c[1]},${c[2]},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
}

/** @param {number} seed */
function lcg(seed) {
  let x = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
  return () => (x = (x * 48271) % 2147483647) / 2147483647;
}

/** @param {RGB} a @param {RGB} b @param {number} t @returns {RGB} */
function mix(a, b, t) {
  return [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t)];
}
