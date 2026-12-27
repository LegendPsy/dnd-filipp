// ДОЛИНА НА ГЛАВНОЙ. Ночь, озеро в горах, костёр на мысу, над долиной созвездие героя. Строит и освещает видеокарта.
//
// СЦЕНАРИЙ (что происходит на самом деле)
//  • Дует ветер. Один на всё: он гонит облака, от них по горам идут тени; он ведёт туман над водой, качает ели, клонит пламя и сносит искры.
//  • Вода зеркало. В ней те же горы, та же луна, тот же костёр и то же созвездие; рябь гнёт отражение, а не рисуется поверх.
//  • Палец тронул воду: от этой точки пошли круги, и отражение на них качнулось.
//  • Луна сегодня такая же, как за окном. Горы освещены ею.
//  • Листаешь героев: поворачивается всё небо. Созвездие одного заходит за горы, другого восходит.
//  • Никто не трогает: порыв стихает, костёр догорает до углей, вода встаёт. Когда всё замерло, рисовать нечего, и телефон не греется.
//
// ЧЕМ ЭТО ДЁШЕВО: землю, её тени и её отражение видеокарта считает один раз, полосками, пока открывается экран. Дальше каждый кадр
// считается только живое: небо, туман, рябь, огонь. Программы: land-src.js.
import { HEAD, DEPTH, LIGHT, PINES, LIVE } from './land-src.js';

const TAIL = '\nvoid main(){vec2 p=gl_FragCoord.xy/Q;p.y=R.y-p.y;gl_FragColor=look(p);}';
const STRIPS = 10;
/** Метка этой долины: поменялись программы, прежние снимки (still.js) не подходят. */
export const LOOK = [...HEAD + DEPTH + LIGHT + PINES + LIVE].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7).toString(36);
/** Костёр: где стоит на мысу. */
const CAMP = { tall: [-3.7, .66, 21], wide: [-11, .66, 23] };

/** Какая сегодня луна: сколько освещено (0…1) и с какой стороны свет (1 справа, растёт; −1 слева, убывает). @param {Date} [d] @returns {[number, number]} */
export function moonOf(d = new Date()) {
  const age = ((d.getTime() / 864e5 - 10962.76) % 29.530589 + 29.530589) % 29.530589, a = age / 29.530589 * Math.PI * 2;
  return [(1 - Math.cos(a)) / 2, a < Math.PI ? 1 : -1];
}

/** Ближние ели стоят по краям и не закрывают середину. @param {number} w @param {number} h @param {boolean} wide */
function pines(w, h, wide) {
  const u = wide ? h / 900 : h / 874, base = h * (wide ? 1. : .99), out = new Float32Array(64);
  /** @type {number[][]} от края внутрь, рост, ниже основания */
  const l = [[-26, 600, 20], [8, 440, 6], [36, 330, 0], [60, 262, -6], [-8, 380, 30], [26, 285, 16]], r = [[-20, 670, 20], [16, 510, 8], [48, 370, 0], [4, 430, 30], [36, 295, 14], [72, 255, -6]];
  if (wide) { l.push([120, 210, 4]); r.push([112, 244, 6], [150, 150, 0]); }
  [...l.map(([x, H, y]) => [x * u, y, H]), ...r.map(([x, H, y]) => [w - x * u, y, H])].slice(0, 16).forEach(([x, y, H], i) => out.set([x, base + y * u, H * u * (wide ? 1.05 : 1), i * 1.37 + .4], i * 4));
  return out;
}

/** @param {HTMLCanvasElement} cv @param {{q?: number, moon?: [number, number]}} [o] @returns долина или null, если видеокарты нет */
export function landOf(cv, o = {}) {
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power', preserveDrawingBuffer: false });
  if (!gl) return null;
  const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
  if (!hp || hp.precision < 23) return null;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.disable(gl.BLEND);

  // программы собираются в стороне: экран в это время отвечает на палец
  const par = gl.getExtension('KHR_parallel_shader_compile');
  /** @param {string} src */
  const prog = (src) => {
    const p = /** @type {WebGLProgram} */ (gl.createProgram()), add = (/** @type {number} */ k, /** @type {string} */ s) => { const x = /** @type {WebGLShader} */ (gl.createShader(k)); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); return x; };
    add(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}');
    const f = add(gl.FRAGMENT_SHADER, HEAD + src + TAIL);
    gl.bindAttribLocation(p, 0, 'a');
    gl.linkProgram(p);
    /** @type {Map<string, WebGLUniformLocation | null>} */ const at = new Map();
    return { p, f, at: (/** @type {string} */ k) => { if (!at.has(k)) at.set(k, gl.getUniformLocation(p, k)); return at.get(k) || null; } };
  };
  const progs = { depth: prog(DEPTH), light: prog(LIGHT), pines: prog(PINES), live: prog(LIVE) };
  /** @param {ReturnType<typeof prog>} m */
  const good = (m) => { if (gl.getProgramParameter(m.p, gl.LINK_STATUS)) return true; if (!gl.isContextLost()) console.warn('Долина не собралась:', gl.getShaderInfoLog(m.f)); return false; };

  /** @typedef {{tex: WebGLTexture, fbo: WebGLFramebuffer | null}} Sheet */
  /** @param {number} w @param {number} h @param {boolean} soft @param {boolean} [fb] @returns {Sheet} */
  const sheet = (w, h, soft, fb = true) => {
    const tex = /** @type {WebGLTexture} */ (gl.createTexture()), k = soft ? gl.LINEAR : gl.NEAREST;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [n, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, k], [gl.TEXTURE_MAG_FILTER, k]]) gl.texParameteri(gl.TEXTURE_2D, n, v);
    if (!fb) return { tex, fbo: null };
    const fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { tex, fbo };
  };

  let w = 0, h = 0, q = 1, W = 0, H = 0, wide = false, hor = 0, foc = 1, camp = CAMP.tall, lost = false, built = false;
  /** @type {Record<string, Sheet>} */ let S = {};
  /** @type {(() => void)[]} */ let jobs = [];
  const signs = [sheet(1, 1, true, false), sheet(1, 1, true, false)];

  /** @param {ReturnType<typeof prog>} m @param {Record<string, number | number[] | Float32Array | Sheet>} args */
  const set = (m, args) => {
    gl.useProgram(m.p);
    let slot = 0;
    for (const [k, v] of Object.entries({ R: [w, h], Q: q, HOR: hor, FOC: foc, CAMP: camp, SEED: [12.6, 5.3], ...args })) {
      const u = m.at(k); if (!u && typeof v !== 'object') continue;
      if (typeof v === 'number') gl.uniform1f(u, v);
      else if (v instanceof Float32Array) gl.uniform4fv(u, v);
      else if (Array.isArray(v)) (v.length === 2 ? gl.uniform2fv(u, v) : v.length === 3 ? gl.uniform3fv(u, v) : gl.uniform4fv(u, v));
      else { gl.activeTexture(gl.TEXTURE0 + slot); gl.bindTexture(gl.TEXTURE_2D, v.tex); gl.uniform1i(u, slot++); }
    }
  };
  /** Полоска готового листа. @param {ReturnType<typeof prog>} m @param {Sheet} to @param {number} i @param {Parameters<typeof set>[1]} args */
  const strip = (m, to, i, args) => {
    set(m, args);
    gl.bindFramebuffer(gl.FRAMEBUFFER, to.fbo); gl.viewport(0, 0, W, H);
    const a = Math.floor(H * i / STRIPS), b = Math.floor(H * (i + 1) / STRIPS);
    gl.enable(gl.SCISSOR_TEST); gl.scissor(0, a, W, b - a); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST);
  };

  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; });

  return {
    /** Собрались ли программы. Не собрались совсем: dead. */
    ready() {
      if (built || lost) return built;
      if (par && !Object.values(progs).every((m) => gl.getProgramParameter(m.p, par.COMPLETION_STATUS_KHR))) return false;
      built = Object.values(progs).every(good); if (!built) lost = true;
      return built;
    },
    get wide() { return wide; }, get left() { return jobs.length; }, get dead() { return lost; }, get hor() { return hor; }, get foc() { return foc; },
    /** Под размер экрана: землю надо построить заново. @param {number} nw @param {number} nh @param {number} dpr */
    size(nw, nh, dpr) {
      w = nw; h = nh; q = Math.min(o.q || 2, dpr); W = Math.round(w * q); H = Math.round(h * q);
      const most = 2.6e6; if (W * H > most) { q *= Math.sqrt(most / (W * H)); W = Math.round(w * q); H = Math.round(h * q); }
      cv.width = W; cv.height = H;
      wide = w > h; hor = h * (wide ? .60 : .48); foc = h * (wide ? .78 : .60); camp = wide ? CAMP.wide : CAMP.tall;
      for (const s of Object.values(S)) { gl.deleteTexture(s.tex); gl.deleteFramebuffer(s.fbo); }
      S = { depth: sheet(W, H, false), mirr: sheet(W, H, false), l0: sheet(W, H, true), l1: sheet(W, H, true), pines: sheet(W, H, true) };
      const T = pines(w, h, wide), each = (/** @type {(i: number) => void} */ f) => Array.from({ length: STRIPS }, (_, i) => () => f(i));
      jobs = [() => { for (let i = 0; i < STRIPS; i++) strip(progs.pines, S.pines, i, { T }); },
        ...each((i) => strip(progs.depth, S.depth, i, { MIRR: 0 })), ...each((i) => strip(progs.depth, S.mirr, i, { MIRR: 1 })).slice(0, Math.ceil(STRIPS * (1 - hor / h)) + 1),
        ...each((i) => strip(progs.light, S.l1, i, { DT: S.depth, MT: S.mirr, PART: 1 })), ...each((i) => strip(progs.light, S.l0, i, { DT: S.depth, MT: S.mirr, PART: 0 }))];
    },
    /** Построить ещё кусок земли. @param {number} n сколько полосок @returns {boolean} готово ли всё */
    build(n) { while (n-- > 0 && jobs.length) /** @type {() => void} */ (jobs.shift())(); return !jobs.length; },
    /** Новый рисунок созвездия. @param {0 | 1} i @param {HTMLCanvasElement} pic */
    sign(i, pic) {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, signs[i].tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
    },
    /** Где на воде точка экрана: место в долине или null, если там не вода (по плоскости, без берега). @param {number} x @param {number} y @returns {[number, number] | null} */
    water(x, y) { const v = (y - hor) / foc; if (v < .03) return null; const z = 3.2 / v; return [(x - w / 2) / foc * z, z]; },
    /** Кадр. @param {Record<string, number | number[] | Float32Array>} args */
    draw(args) {
      if (lost) return;
      set(progs.live, { ...args, DT: S.depth, MT: S.mirr, L0: S.l0, L1: S.l1, PT: S.pines, K0: signs[0], K1: signs[1] });
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
