// @ts-check
// ОБЪЁМ ЗНАКОВ ЗАПАСОВ (Алексей 2026-12-26: «ровно такими же, просто объёмными»).
// Каждый рисунок из res-icons.js как будто выточен из камня: от края внутрь идёт скос, свет падает слева сверху, как у
// ячеек заклинаний. Здесь считаются только свет и тень (белое и тёмное с прозрачностью), цвет знака остаётся его собственный.
// Все скосы лежат одной картинкой в облике: skins/cut/img/res-relief-<печать>.webp, имя --m-res-relief в skin.css.
// Печать это отпечаток рисунков: добавили или поправили рисунок — запустить `node tools/relief.js`, картинка и имя
// обновятся сами. Забыли — не пропустит tests/ui/res-icons.test.js.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { RELIEF, glyphSvg } from '../engine/ui/res-relief.js';

const IMG = fileURLToPath(new URL('../skins/cut/img/', import.meta.url)), SKIN = fileURLToPath(new URL('../skins/cut/skin.css', import.meta.url));
/** Размер клетки картинки и сетка, на которой считается скос. */
const CELL = 64, N = 256;

/** Считает в браузере: там рисунки svg рисует тот же движок, что и на листе. @param {{svgs: string[], cols: number, rows: number, CELL: number, N: number}} o */
async function carve({ svgs, cols, rows, CELL, N }) {
  const INF = 1e9, out = document.createElement('canvas'), og = /** @type {CanvasRenderingContext2D} */ (out.getContext('2d'));
  out.width = cols * CELL; out.height = rows * CELL;
  og.imageSmoothingQuality = 'high';
  /** Квадрат расстояния до края по одной строке. @param {Float64Array} f @param {number} off @param {number} st */
  const line = (f, off, st) => {
    const d = new Float64Array(N), v = new Int32Array(N), z = new Float64Array(N + 1);
    for (let q = 0; q < N; q++) d[q] = f[off + q * st];
    let k = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < N; q++) {
      let s = 0;
      do { const r = v[k]; s = ((d[q] + q * q) - (d[r] + r * r)) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1);
      v[++k] = q; z[k] = s; z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < N; q++) { while (z[k + 1] < q) k++; const r = v[k]; f[off + q * st] = (q - r) * (q - r) + d[r]; }
  };
  for (let n = 0; n < svgs.length; n++) {
    const im = new Image();
    im.src = 'data:image/svg+xml,' + encodeURIComponent(svgs[n]);
    await im.decode();
    const c = document.createElement('canvas'); c.width = c.height = N;
    const g = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d', { willReadFrequently: true }));
    g.drawImage(im, 0, 0, N, N);
    const p = g.getImageData(0, 0, N, N), a = new Float64Array(N * N);
    for (let i = 0; i < N * N; i++) a[i] = p.data[i * 4 + 3] > 90 ? INF : 0;
    for (let x = 0; x < N; x++) line(a, x, N);
    for (let y = 0; y < N; y++) line(a, y * N, 1);
    // высота: скос шириной W, дальше ровная грань; чуть сглажен, чтобы рёбра не дрожали на мелком размере
    const W = N * 0.1, h = new Float64Array(N * N), b = new Float64Array(N * N), R = 2;
    for (let i = 0; i < N * N; i++) h[i] = Math.min(Math.sqrt(a[i]), W);
    for (let y = R; y < N - R; y++) for (let x = R; x < N - R; x++) { let s = 0; for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) s += h[(y + j) * N + x + i]; b[y * N + x] = s / (2 * R + 1) ** 2; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x, edge = !x || !y || x === N - 1 || y === N - 1;
      const l = edge ? 0 : Math.max(-1, Math.min(1, ((b[i + 1] - b[i - 1]) * 0.5 + (b[i + N] - b[i - N]) * 0.86) / 2)), o = i * 4;
      const [r, gg, bb, al] = l > 0 ? [255, 255, 255, l * 0.55] : [26, 6, 20, -l * 0.68];
      p.data[o] = r; p.data[o + 1] = gg; p.data[o + 2] = bb; p.data[o + 3] = Math.round(al * 255);
    }
    g.putImageData(p, 0, 0);
    og.drawImage(c, (n % cols) * CELL, Math.floor(n / cols) * CELL, CELL, CELL);
  }
  // шестнадцати ступеней света глазу хватает, а картинка без потерь выходит втрое легче
  const all = og.getImageData(0, 0, out.width, out.height), d = all.data, STEP = 12;
  for (let i = 0; i < d.length; i += 4) {
    const lit = d[i] > 140;
    d[i + 3] = Math.round(d[i + 3] / STEP) * STEP;
    d[i] = lit ? 255 : 26; d[i + 1] = lit ? 255 : 6; d[i + 2] = lit ? 255 : 20;
  }
  og.putImageData(all, 0, 0);
  return out.toDataURL('image/webp', 1);
}

/** Отпечаток: все рисунки по порядку и способ огранки. */
export const seal = () => createHash('sha256').update(RELIEF.names.map((n) => n + glyphSvg(n)).join('\n') + [RELIEF.cols, RELIEF.rows, CELL, N] + carve).digest('hex').slice(0, 8);

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { launch } = await import('../tests/helpers/browser.js');
  const browser = await launch(), page = await browser.newPage();
  const url = await page.evaluate(carve, { svgs: RELIEF.names.map(glyphSvg), cols: RELIEF.cols, rows: RELIEF.rows, CELL, N });
  await browser.close();
  const file = `res-relief-${seal()}.webp`, data = Buffer.from(url.split(',')[1], 'base64');
  for (const f of readdirSync(IMG)) if (/^res-relief-/.test(f)) unlinkSync(join(IMG, f));
  writeFileSync(join(IMG, file), data);
  writeFileSync(SKIN, readFileSync(SKIN, 'utf8').replace(/res-relief-\w+\.webp/, file));
  console.log(`${file}: ${RELIEF.names.length} знаков, ${Math.round(data.length / 1024)} КБ`);
}
