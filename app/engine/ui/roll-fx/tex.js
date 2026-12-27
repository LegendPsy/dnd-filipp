// ЭФФЕКТЫ В ПОЛЕ БРОСКА: из чего нарисованы пламя, пар, лучи. Клубы и лучи считаются один раз из шума и дальше только
// печатаются на холст: на телефоне это дешевле, чем рисовать каждый клуб заново.

/** @typedef {[number, number, number, number, number][]} Heat ряд цветов: жар 0…1, красный, зелёный, синий, плотность 0…1 */

/** Цвета вещества от края клуба к середине. @type {Record<string, Heat>} */
export const HEAT = {
  fire: [[0, 90, 12, 4, 0], [.16, 150, 28, 8, .32], [.38, 232, 78, 20, .8], [.62, 255, 158, 48, 1], [.84, 255, 228, 140, 1], [1, 255, 252, 236, 1]],
  cold: [[0, 120, 165, 230, 0], [.25, 140, 190, 245, .2], [.6, 190, 222, 255, .5], [1, 244, 251, 255, .9]],
  elec: [[0, 30, 70, 220, 0], [.3, 60, 120, 255, .35], [.65, 140, 205, 255, .85], [1, 250, 253, 255, 1]],
  acid: [[0, 70, 120, 10, 0], [.3, 120, 175, 24, .4], [.62, 186, 236, 62, .8], [1, 248, 255, 190, 1]],
  poi: [[0, 70, 104, 34, 0], [.3, 92, 136, 44, .26], [.65, 142, 184, 74, .5], [1, 214, 236, 146, .75]],
  snd: [[0, 140, 160, 190, 0], [.4, 170, 192, 220, .22], [1, 236, 244, 255, .7]],
  force: [[0, 70, 44, 210, 0], [.3, 104, 82, 250, .4], [.62, 164, 150, 255, .85], [1, 246, 243, 255, 1]],
  necro: [[0, 60, 44, 84, 0], [.3, 98, 78, 132, .3], [.65, 152, 132, 186, .55], [1, 222, 212, 236, .8]],
  rad: [[0, 255, 222, 150, 0], [.3, 255, 226, 156, .2], [.62, 255, 238, 190, .62], [1, 255, 254, 244, 1]],
  moon: [[0, 150, 178, 236, 0], [.3, 164, 190, 240, .22], [.62, 206, 222, 252, .62], [1, 250, 252, 255, 1]],
  sick: [[0, 126, 170, 40, 0], [.3, 158, 196, 66, .26], [.62, 204, 230, 118, .6], [1, 250, 255, 214, 1]],
  psy: [[0, 130, 20, 120, 0], [.3, 190, 44, 160, .36], [.65, 255, 104, 206, .8], [1, 255, 232, 250, 1]],
  heal: [[0, 190, 90, 70, 0], [.3, 232, 136, 108, .3], [.65, 255, 200, 164, .8], [1, 255, 250, 240, 1]],
  dust: [[0, 150, 134, 110, 0], [.4, 172, 156, 130, .16], [1, 226, 212, 186, .42]],
  water: [[0, 40, 110, 150, 0], [.3, 62, 140, 184, .4], [.65, 130, 200, 230, .7], [1, 240, 252, 255, .95]],
  fog: [[0, 150, 156, 168, 0], [.22, 168, 174, 186, .34], [.55, 200, 205, 215, .78], [1, 238, 241, 246, .96]],
  fey: [[0, 20, 150, 120, 0], [.3, 46, 196, 150, .36], [.65, 134, 240, 196, .82], [1, 240, 255, 248, 1]],
  blood: [[0, 120, 16, 14, 0], [.35, 158, 30, 26, .55], [.7, 206, 64, 52, .85], [1, 255, 170, 150, 1]],
};

/** @param {number} n */
const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
/** @type {Float32Array | null} */
let lat = null;
/** Шум 0…1, повторяется каждые 32 клетки. @param {number} x @param {number} y @param {number} z */
export function noise(x, y, z) {
  if (!lat) { lat = new Float32Array(32768); for (let i = 0; i < 32768; i++) lat[i] = hash(i + 1); }
  const L = lat, xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  let u = x - xi, v = y - yi, w = z - zi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const x0 = xi & 31, x1 = (xi + 1) & 31, y0 = (yi & 31) << 5, y1 = ((yi + 1) & 31) << 5, z0 = (zi & 31) << 10, z1 = ((zi + 1) & 31) << 10;
  const a = L[x0 + y0 + z0] + (L[x1 + y0 + z0] - L[x0 + y0 + z0]) * u, b = L[x0 + y1 + z0] + (L[x1 + y1 + z0] - L[x0 + y1 + z0]) * u;
  const c = L[x0 + y0 + z1] + (L[x1 + y0 + z1] - L[x0 + y0 + z1]) * u, d = L[x0 + y1 + z1] + (L[x1 + y1 + z1] - L[x0 + y1 + z1]) * u;
  const e = a + (b - a) * v, f = c + (d - c) * v;
  return e + (f - e) * w;
}

export const PUFF = 72;
const FRAMES = 12, SEEDS = 3;
/** Жар клуба: 12 кадров жизни (плотный → рваный → ничего), три разных клуба. @type {Float32Array | null} */
let body = null;
/** Сколько строк клубов уже посчитано, из скольких. */
let rows = 0;
const ROWS = SEEDS * PUFF;
/** Посчитать ещё n строк. @param {number} n */
function brew(n) {
  if (!body) body = new Float32Array(PUFF * PUFF * FRAMES * SEEDS);
  for (const to = Math.min(ROWS, rows + n); rows < to; rows++) {
    const s = Math.floor(rows / PUFF), y = rows % PUFF;
    let i = rows * FRAMES * PUFF;
    for (let f = 0; f < FRAMES; f++) for (let x = 0; x < PUFF; x++) {
      const u = (x / PUFF - .5) * 2, v = (y / PUFF - .5) * 2, q = f / (FRAMES - 1);
      const z = s * 7 + q * 2.2;
      const wx = u + (noise(u * 2 + 5, v * 2 + s * 3, z) - .5) * .7, wy = v + (noise(u * 2 + 11, v * 2 + 9, z) - .5) * .7;
      const r = Math.hypot(wx, wy);
      const w = noise(wx * 3 + 3, wy * 3 + 7, z) * .6 + noise(wx * 7, wy * 7, z * 1.6) * .4;
      const edge = Math.max(0, 1 - Math.hypot(u, v));
      body[i++] = Math.max(0, Math.min(1, ((1 - r * 1.05) * .95 + (w - .5) * 1.15 - q * .85 + .12) * Math.min(1, edge * 5)));
    }
  }
  return body;
}
const puffBody = () => brew(ROWS);
/** Приготовить клубы заранее, понемногу, пока лист просто открыт: иначе первое заклинание с дымом дёргается в самый миг нажатия. */
export function warmPuffs() {
  if (rows >= ROWS) return;
  brew(4);
  setTimeout(warmPuffs, 50);
}
/** @param {Heat} ramp @param {number} h @param {Uint8ClampedArray} o @param {number} at */
function dye(ramp, h, o, at) {
  if (h <= 0) return;
  let k = 1;
  while (k < ramp.length - 1 && ramp[k][0] < h) k++;
  const a = ramp[k - 1], b = ramp[k], q = (h - a[0]) / (b[0] - a[0]);
  for (let c = 0; c < 3; c++) o[at + c] = a[c + 1] + (b[c + 1] - a[c + 1]) * q;
  o[at + 3] = (a[4] + (b[4] - a[4]) * q) * 255;
}
/** @type {Map<string, HTMLCanvasElement>} */
const made = new Map();
/** @param {string} key @param {number} w @param {number} h @param {(o: Uint8ClampedArray) => void} fill */
function sheet(key, w, h, fill) {
  let cv = made.get(key);
  if (cv) return cv;
  cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const g = /** @type {CanvasRenderingContext2D} */ (cv.getContext('2d'));
  const im = g.createImageData(w, h);
  fill(im.data);
  g.putImageData(im, 0, 0);
  made.set(key, cv);
  return cv;
}
/** Клубы вещества: по столбцам кадры, по строкам разные клубы. @param {string} m */
export const puffs = (m) => sheet(`p-${m}`, PUFF * FRAMES, PUFF * SEEDS, (o) => {
  const b = puffBody(), r = HEAT[m] || HEAT.dust;
  for (let i = 0; i < b.length; i++) dye(r, b[i], o, i * 4);
});
/** @param {CanvasRenderingContext2D} g @param {string} m @param {number} seed @param {number} q доля жизни @param {number} x @param {number} y @param {number} r @param {number} rot */
export function puff(g, m, seed, q, x, y, r, rot) {
  const f = Math.min(FRAMES - 1, Math.floor(q * FRAMES));
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.drawImage(puffs(m), f * PUFF, (seed % SEEDS) * PUFF, PUFF, PUFF, -r, -r, r * 2, r * 2);
  g.restore();
}

export const BEAM_W = 512, BEAM_H = 64;
/** Луч: длинные струи вдоль, рваный край; по длине повторяется. @param {string} m */
export const beam = (m) => sheet(`b-${m}`, BEAM_W, BEAM_H, (o) => {
  const r = HEAT[m] || HEAT.snd; // у стали и камня своего света нет: линия колющего урона идёт полосой воздуха
  for (let y = 0; y < BEAM_H; y++) for (let x = 0; x < BEAM_W; x++) {
    const u = x / 32, v = (y / BEAM_H - .5) * 2; // 16 крупных клеток шума на длину, мелких 32: шов не виден
    const w = .46 + (noise(u * 2, v * .6 + 4, 2) - .5) * .5 + (noise(u * 2 + v * 1.5, v * 2 + 14, 5) - .5) * .34;
    const n = noise(u * 2, v * 4 + 9, 6) * .55 + noise(u * 2 + 7, v * 9 + 3, 11) * .45;
    const d = 1 - Math.abs(v) / Math.max(.1, w);
    dye(r, Math.max(0, Math.min(1, d * 1.05 + (n - .5) * .8)) * Math.min(1, (1 - Math.abs(v)) * 6), o, (y * BEAM_W + x) * 4);
  }
});
/** Подготовить заранее, пока никто не ждёт. @param {string[]} list */
export function warmTex(list) { for (const m of list) if (HEAT[m]) { puffs(m); beam(m); } }
