// РИСУНОК НА СЕТКЕ СИЛАМИ ВИДЕОКАРТЫ: для звёздного дракона (star-dragon.js).
//
// ЗАЧЕМ. Дракон гнётся, потому что его рисунок натянут на сетку из 236 треугольников. Обычный холст умеет положить кусок картинки
// в треугольник только через вырезание, и на кадр выходило 944 вырезания (с выдохом 1416) и размытая тень. Айфон считает каждое вырезание
// отдельно, и призыв духа дракона шёл рывками (Алексей 2026-12-29). Видеокарта кладёт ту же сетку одним движением.
//
// ЧТО ВЫХОДИТ. Один холст, на нём два рисунка один под другим: сам дракон и его свечение. Их кладут на лист двумя drawImage.
// Свечение то же, что давала тень холста: размытие по Гауссу, сигма — половина shadowBlur.

/** @typedef {[number, number]} P */
/** @typedef {{canvas: HTMLCanvasElement, w: number, h: number, pad: number, gw: number, gh: number}} Out сам рисунок: w × h от верхнего левого угла; свечение: gw × gh под ним, шире рисунка на pad с каждой стороны */

const QUAD = 'attribute vec2 a;varying vec2 v;uniform vec4 box;uniform vec2 size;uniform float flip;void main(){v=a;vec2 p=(box.xy+a*box.zw)/size*2.-1.;gl_Position=vec4(p.x,p.y*flip,0.,1.);}';
const MESH = 'attribute vec2 a;attribute vec2 b;varying vec2 v;uniform vec2 size;uniform vec2 pic;void main(){v=b/pic;gl_Position=vec4(a/size*2.-1.,0.,1.);}';
const DYE = 'precision mediump float;varying vec2 v;uniform sampler2D s;uniform vec4 c;void main(){gl_FragColor=vec4(c.rgb,1.)*(texture2D(s,v).a*c.a);}';
const COPY = 'precision mediump float;varying vec2 v;uniform sampler2D s;uniform vec2 k;void main(){gl_FragColor=texture2D(s,v*k);}';
/** Размытие вдоль одной оси; q — половина сигмы в точках половинного холста. Точки за краем рисунка пустые. */
const BLUR = `precision highp float;varying vec2 v;uniform sampler2D s;uniform vec2 from;uniform vec2 span;uniform vec2 most;uniform vec2 d;uniform float sig;uniform vec4 c;
float at(vec2 p){vec2 i=step(vec2(0.),p)*step(p,most);return texture2D(s,p).a*i.x*i.y;}
void main(){vec2 p=from+v*span;float sum=at(p),all=1.;for(int i=1;i<19;i++){float x=float(i),w=exp(-.5*x*x/(sig*sig));sum+=w*(at(p+d*x)+at(p-d*x));all+=2.*w;}gl_FragColor=c*(sum/all);}`;

/**
 * @param {HTMLImageElement} img загруженная картинка @param {P[]} pts узлы сетки в точках картинки @param {number[][]} cells треугольники
 */
export function starMesh(img, pts, cells) {
  const canvas = document.createElement('canvas');
  /** @type {any} */ let K = null;
  let lost = false;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; K = null; });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; });

  function make() {
    const g = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: true });
    if (!g) return null;
    const prog = (/** @type {string} */ vs, /** @type {string} */ fs) => {
      const p = g.createProgram();
      for (const [k, s] of /** @type {[number, string][]} */ ([[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]])) { const x = /** @type {WebGLShader} */ (g.createShader(k)); g.shaderSource(x, s); g.compileShader(x); g.attachShader(p, x); }
      g.bindAttribLocation(p, 0, 'a'); g.bindAttribLocation(p, 1, 'b'); g.linkProgram(p);
      /** @type {Map<string, WebGLUniformLocation | null>} */ const at = new Map();
      return { p, u: (/** @type {string} */ n) => { if (!at.has(n)) at.set(n, g.getUniformLocation(p, n)); return /** @type {WebGLUniformLocation} */ (at.get(n)); } };
    };
    const tex = () => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); return t; };
    /** Холст в памяти: растёт, а не пересоздаётся каждый кадр. */
    const page = () => { const t = tex(), f = g.createFramebuffer(); return { t, f, w: 0, h: 0 }; };
    const buf = (/** @type {BufferSource | number} */ d, /** @type {number} */ use) => { const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, /** @type {any} */ (d), use); return b; };
    const src = tex();
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img);
    g.enableVertexAttribArray(0);
    return {
      g, src, dye: prog(MESH, DYE), copy: prog(QUAD, COPY), blur: prog(QUAD, BLUR), full: page(), half: page(),
      quad: buf(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW), uv: buf(new Float32Array(cells.flatMap((c) => c.flatMap((i) => pts[i]))), g.STATIC_DRAW),
      pos: buf(cells.length * 24, g.DYNAMIC_DRAW), xy: new Float32Array(cells.length * 6),
    };
  }

  return {
    /** Отдать рисунки телефону на сборку и не ждать. */
    begin() { if (!lost) K ||= make(); },
    /**
     * Нарисовать сетку. Видеокарты нет (или телефон её отнял) — null, рисуют по-старому.
     * @param {P[]} to куда встали узлы, в точках холста @param {number} W @param {number} H размер рисунка @param {[number, number, number, number][]} inks краски по очереди: красный, зелёный, синий 0…1, плотность @param {number} blur как shadowBlur; 0 — без свечения
     * @returns {Out | null}
     */
    draw(to, W, H, inks, blur) {
      if (lost) return null;
      K ||= make();
      if (!K || K.g.isContextLost()) return null;
      const { g, full, half, xy } = K, sig = blur / 2, pad = Math.ceil(sig * 3), gw = W + pad * 2, gh = H + pad * 2, hw = Math.ceil(gw / 2), hh = Math.ceil(H / 2);
      const cw = blur ? gw : W, ch = H + (blur ? gh : 0);
      if (canvas.width < cw || canvas.height < ch) { canvas.width = Math.max(cw, canvas.width); canvas.height = Math.max(ch, canvas.height); }
      const fit = (/** @type {any} */ p, /** @type {number} */ w, /** @type {number} */ h) => {
        g.bindFramebuffer(g.FRAMEBUFFER, p.f);
        if (p.w < w || p.h < h) { p.w = Math.max(p.w, w); p.h = Math.max(p.h, h); g.bindTexture(g.TEXTURE_2D, p.t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, p.w, p.h, 0, g.RGBA, g.UNSIGNED_BYTE, null); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, p.t, 0); }
        g.viewport(0, 0, p.w, p.h); g.disable(g.SCISSOR_TEST); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
      };
      // 1. сетка
      fit(full, W, H);
      let n = 0;
      for (const c of cells) for (const i of c) { xy[n++] = to[i][0]; xy[n++] = to[i][1]; }
      g.bindBuffer(g.ARRAY_BUFFER, K.pos); g.bufferSubData(g.ARRAY_BUFFER, 0, xy); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
      g.enableVertexAttribArray(1); g.bindBuffer(g.ARRAY_BUFFER, K.uv); g.vertexAttribPointer(1, 2, g.FLOAT, false, 0, 0);
      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
      g.useProgram(K.dye.p); g.bindTexture(g.TEXTURE_2D, K.src); g.uniform2f(K.dye.u('size'), full.w, full.h); g.uniform2f(K.dye.u('pic'), img.naturalWidth, img.naturalHeight);
      for (const c of inks) { g.uniform4fv(K.dye.u('c'), c); g.drawArrays(g.TRIANGLES, 0, cells.length * 3); }
      g.disableVertexAttribArray(1); g.disable(g.BLEND);
      g.bindBuffer(g.ARRAY_BUFFER, K.quad); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
      const box = (/** @type {any} */ p, /** @type {number[]} */ b, /** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ flip) => { g.uniform4f(p.u('box'), b[0], b[1], b[2], b[3]); g.uniform2f(p.u('size'), w, h); g.uniform1f(p.u('flip'), flip); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); };
      if (blur) {
        // 2. свечение вширь, на холст вдвое мельче; точки рисунка лежат со сдвигом pad
        const B = K.blur;
        fit(half, hw, hh);
        g.useProgram(B.p); g.bindTexture(g.TEXTURE_2D, full.t); g.uniform1f(B.u('sig'), sig / 2);
        g.uniform2f(B.u('from'), -pad / full.w, 0); g.uniform2f(B.u('span'), hw * 2 / full.w, hh * 2 / full.h); g.uniform2f(B.u('most'), W / full.w, H / full.h); g.uniform2f(B.u('d'), 2 / full.w, 0); g.uniform4f(B.u('c'), 0, 0, 0, 1);
        box(B, [0, 0, hw, hh], half.w, half.h, 1);
      }
      // 3. на холст: сверху сам рисунок, под ним свечение ввысь своим цветом
      g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, canvas.width, canvas.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
      g.useProgram(K.copy.p); g.bindTexture(g.TEXTURE_2D, full.t); g.uniform2f(K.copy.u('k'), W / full.w, H / full.h);
      box(K.copy, [0, 0, W, H], canvas.width, canvas.height, -1);
      if (blur) {
        const B = K.blur, [r, q, b] = inks[0];
        g.useProgram(B.p); g.bindTexture(g.TEXTURE_2D, half.t);
        g.uniform2f(B.u('from'), 0, -pad / 2 / half.h); g.uniform2f(B.u('span'), gw / 2 / half.w, gh / 2 / half.h); g.uniform2f(B.u('most'), hw / half.w, hh / half.h); g.uniform2f(B.u('d'), 0, 1 / half.h); g.uniform4f(B.u('c'), r, q, b, 1);
        box(B, [0, H, gw, gh], canvas.width, canvas.height, -1);
      }
      return { canvas, w: W, h: H, pad, gw, gh };
    },
  };
}
