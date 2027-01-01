// КАМЕНЬ ГЛАВНОГО МЕНЮ НА ВИДЕОКАРТЕ: краски стихий, знаки классов на гранях, поворот. Что с камнем происходит, решает stone.js,
// как он выглядит, написано в gem-src.js. Один герой = пятая часть оборота: пять граней пояса одинаковы, поэтому листать можно без конца.
import { GEM } from './gem-src.js';

/** @typedef {[number, number, number]} Rgb */
/** @typedef {[Rgb, Rgb, Rgb, [number, number, number, number]]} Life глубина, свет, искра; частота, жилы (0 клубы, 1 нити), ход вверх, искры */
/** Что живёт в камне каждого класса. @type {Record<string, Life>} */
export const LIFE = {
  barbarian: [[.34, .03, .01], [1, .30, .05], [1, .74, .30], [2, 0, .55, 1]],
  bard: [[.30, .02, .20], [1, .28, .62], [1, .80, .56], [2.1, .5, .18, 1]],
  cleric: [[.32, .18, .03], [1, .68, .22], [1, .95, .74], [1.7, .2, .14, .9]],
  druid: [[.01, .16, .07], [.16, .80, .30], [.82, 1, .48], [2.1, .55, .10, .5]],
  fighter: [[.20, .05, .03], [.80, .34, .20], [1, .84, .62], [2, .1, .10, .6]],
  monk: [[.02, .20, .24], [.22, .82, .88], [.90, 1, .98], [1.7, .8, .22, .4]],
  paladin: [[.22, .20, .22], [.92, .82, .58], [1, .97, .85], [1.8, .75, .10, .6]],
  ranger: [[.02, .13, .10], [.14, .62, .46], [.95, .86, .42], [2.2, .35, .10, .7]],
  rogue: [[.05, .05, .09], [.34, .36, .52], [.80, .86, 1], [2.4, .15, .08, .3]],
  sorcerer: [[.50, .02, .10], [1, .15, .13], [1, .58, .20], [2, .45, .30, 1]],
  warlock: [[.12, .01, .26], [.52, .16, .95], [.55, 1, .62], [2, .6, .16, .5]],
  wizard: [[.02, .06, .34], [.16, .42, 1], [.72, .92, 1], [2.5, .9, .12, 1]],
  artificer: [[.24, .10, .02], [.96, .52, .14], [.55, 1, .90], [2.6, .9, .16, .8]],
};
/** Камень без героя. @type {Life} */
const NONE = [[.10, .08, .16], [.44, .38, .62], [1, .88, .62], [1.9, .4, .10, .8]];
export const lifeOf = (/** @type {string} */ cls) => LIFE[cls] || NONE;
/** Цвет камешка-точки героя, три числа. @param {string} cls */
export const tint = (cls) => lifeOf(cls)[1].map((x) => Math.round(Math.min(1, x * .8 + .18) * 255)).join(', ');

/** @typedef {number[][]} Mat */
const STEP = Math.PI * 2 / 5, LEAN = .18871; // насколько наклонить ось, чтобы грань легла ровно к глазам
const mul = (/** @type {Mat} */ a, /** @type {Mat} */ b) => a.map((r) => b[0].map((_, j) => r.reduce((s, x, k) => s + x * b[k][j], 0)));
const rx = (/** @type {number} */ a) => [[1, 0, 0], [0, Math.cos(a), -Math.sin(a)], [0, Math.sin(a), Math.cos(a)]];
const ry = (/** @type {number} */ a) => [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]];

/** Двадцатигранник, стоящий на вершине: его вершины и направления десяти пар граней. */
function shape() {
  const V = [[0, 1, 0], [0, -1, 0]], c = 2 / Math.sqrt(5), s = 1 / Math.sqrt(5), /** @type {number[][]} */ N = [];
  for (let i = 0; i < 5; i++) { const a = (i + .5) * STEP, b = i * STEP; V.push([c * Math.sin(b), s, c * Math.cos(b)], [c * Math.sin(a), -s, c * Math.cos(a)]); }
  const near = (/** @type {number} */ x, /** @type {number} */ y) => Math.hypot(...V[x].map((v, k) => v - V[y][k])) < 1.1;
  for (let a = 0; a < 12; a++) for (let b = a + 1; b < 12; b++) for (let d = b + 1; d < 12; d++) {
    if (!near(a, b) || !near(b, d) || !near(a, d)) continue;
    const m = [0, 1, 2].map((k) => V[a][k] + V[b][k] + V[d][k]), l = Math.hypot(...m), n = m.map((x) => x / l);
    if (!N.some((o) => Math.abs(o.reduce((q, x, k) => q + x * n[k], 0)) > .99)) N.push(n);
  }
  return { V, N };
}

/** Знак как картинка. @type {Map<string, Promise<HTMLImageElement | null>>} */
const pics = new Map();
const picOf = (/** @type {string} */ svg) => {
  let p = pics.get(svg);
  if (!p) {
    p = new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = 'data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" color="white"')); });
    pics.set(svg, p);
  }
  return p;
};
const SIGN = 256;

/** @typedef {{v: number, x: number, y: number, r: number, a: Life, b: Life, mix: number, t: number, rock: number[], lag: number, hot: number, dim: number}} Look
 *   v место героя (дробное), x y r середина и радиус камня в точках, a b стихии двух соседей и mix между ними, lag отставание вещества, hot вспышка, dim 0 спит … 1 горит */

/** @param {HTMLCanvasElement} cv холст на весь лист: цвет сквозь камень ложится и на лист */
export function gemOf(cv) {
  const gl = /** @type {WebGLRenderingContext} */ (cv.getContext('webgl', { antialias: false, alpha: true, depth: false, premultipliedAlpha: true, powerPreference: 'low-power' }));
  if (!gl) return null;
  const { V, N } = shape(), art = document.createElement('canvas'), g2 = /** @type {CanvasRenderingContext2D} */ (art.getContext('2d'));
  art.width = SIGN * 5; art.height = SIGN;
  /** @type {WebGLProgram | null} */ let prog = null; /** @type {WebGLShader | null} */ let frag = null; let par = /** @type {any} */ (null), built = false, dead = false, q = 1;
  /** @type {Map<string, WebGLUniformLocation | null>} */ const names = new Map();
  const at = (/** @type {string} */ k) => { if (!names.has(k)) names.set(k, gl.getUniformLocation(/** @type {WebGLProgram} */ (prog), k)); return names.get(k) || null; };
  const send = () => { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art); };
  const boot = () => {
    names.clear(); built = dead = false; par = gl.getExtension('KHR_parallel_shader_compile'); prog = gl.createProgram();
    const add = (/** @type {number} */ k, /** @type {string} */ s) => { const x = /** @type {WebGLShader} */ (gl.createShader(k)); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(/** @type {WebGLProgram} */ (prog), x); return x; };
    add(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'); frag = add(gl.FRAGMENT_SHADER, GEM);
    gl.bindAttribLocation(prog, 0, 'a'); gl.linkProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [n, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, n, v);
    send();
  };
  boot();
  // телефон забрал видеопамять, пока приложение было свёрнуто: вернёт, и камень собирается заново
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); built = false; });
  cv.addEventListener('webglcontextrestored', boot);

  /** @type {string[]} */ const held = [];
  /** Знак на свою грань. Красное это сам знак, зелёное он же размытый: из него рельеф. Размываем сдвигами: на айфоне у холста нет filter.
   * @param {number} s место 0…4 @param {string} svg @returns {Promise<boolean>} грань поменялась */
  const put = async (s, svg) => {
    if (held[s] === svg) return false;
    held[s] = svg;
    const i = svg ? await picOf(svg) : null;
    if (held[s] !== svg) return false;
    g2.clearRect(s * SIGN, 0, SIGN, SIGN);
    if (i) {
      const c = document.createElement('canvas'), g = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d')), d = SIGN * .7, m = (SIGN - d) / 2;
      c.width = c.height = SIGN;
      const ink = (/** @type {string} */ col, /** @type {number} */ blur, /** @type {number} */ n) => {
        g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, SIGN, SIGN);
        for (let k = 0; k < n; k++) { const r = blur * Math.sqrt((k + .5) / n); g.globalAlpha = 1 / (k + 1); g.drawImage(i, m + Math.cos(k * 2.4) * r, m + Math.sin(k * 2.4) * r, d, d); }
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, SIGN, SIGN);
        g2.globalCompositeOperation = 'lighter'; g2.drawImage(c, s * SIGN, 0); g2.globalCompositeOperation = 'source-over';
      };
      ink('lime', 5, 24); ink('red', 0, 1);
    }
    if (!gl.isContextLost()) send();
    return true;
  };

  return {
    put,
    /** Собран ли камень: видеокарта собирает его не сразу, меню в это время не стоит. */
    ready() {
      if (built || dead || gl.isContextLost() || !prog) return built;
      if (par && !gl.getProgramParameter(prog, par.COMPLETION_STATUS_KHR)) return false;
      built = gl.getProgramParameter(prog, gl.LINK_STATUS);
      if (!built) { dead = !gl.isContextLost(); if (dead) console.warn('Камень не собрался:', gl.getShaderInfoLog(/** @type {WebGLShader} */ (frag))); return false; }
      gl.useProgram(prog); gl.uniform3fv(at('N[0]'), new Float32Array(N.flat())); gl.uniform3f(at('CAM'), 0, 0, 7.5); gl.uniform3f(at('LIT'), -.55, .62, .62);
      return true;
    },
    get dead() { return dead; },
    /** @param {number} w @param {number} h @param {number} k точек холста на точку экрана */
    size(w, h, k) { q = k; cv.width = Math.round(w * q); cv.height = Math.round(h * q); },
    /** @param {Look} s */
    draw(s) {
      if (!built || gl.isContextLost()) return;
      const m = mul(mul(mul(rx(s.rock[1]), ry(s.rock[0])), rx(-LEAN)), ry(-s.v * STEP));
      // камень лежит на нижней точке: перекатывается через ребро и на миг приподнимается
      const low = Math.max(...V.map((p) => -(m[2][0] * p[0] + m[2][1] * p[1] + m[2][2] * p[2])));
      const c = s.a.map((l, k) => l.map((x, i) => x + (s.b[k][i] - x) * s.mix));
      gl.viewport(0, 0, cv.width, cv.height);
      // кольцо доходит до 1,45 радиуса, свет сквозь камень тянется вправо вниз до трёх: дальше лист пустой
      const x0 = Math.max(0, Math.floor((s.x - s.r * 1.5) * q)), y0 = Math.max(0, Math.floor(cv.height - (s.y + s.r * 3) * q));
      gl.enable(gl.SCISSOR_TEST); gl.scissor(x0, y0, Math.ceil(s.r * 4.5 * q), Math.ceil(s.r * 4.5 * q));
      gl.uniform2f(at('MID'), s.x * q, cv.height - s.y * q); gl.uniform1f(at('PX'), s.r * q); gl.uniform1f(at('T'), s.t); gl.uniform1f(at('HI'), low);
      gl.uniformMatrix3fv(at('M'), false, new Float32Array([0, 1, 2].flatMap((j) => m.map((r) => r[j]))));
      gl.uniform3fv(at('CA'), c[0]); gl.uniform3fv(at('CB'), c[1]); gl.uniform3fv(at('CC'), c[2]); gl.uniform4fv(at('K'), c[3]);
      gl.uniform1f(at('LAG'), s.lag); gl.uniform1f(at('HOT'), s.hot); gl.uniform1f(at('DIM'), s.dim);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    end() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
