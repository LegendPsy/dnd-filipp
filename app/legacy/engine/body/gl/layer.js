// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/gl/layer.js
import { LIGHT_MIN, MAX_SPOTS, SEG_W } from './kit.js';
const MAX_KIDS = 16;
export const TUNE = { scissor: true, kids: true, split: false, cache: true, early: true, force: false, soft: null };
const KIDS_PAY = 0.25;
const KIDS_MIN_PX = 40000;
export { MAX_SPOTS };
const FV = 12;
const WHITE = [255, 255, 255];
const VERT = `#version 300 es
in vec2 aPos; in vec4 aCol; in vec2 aUV; in vec4 aK;
uniform mat3 uM; uniform vec2 uRes;
out vec4 vCol; out vec2 vUV; out vec4 vK; out vec2 vLocal; out vec2 vScene;
void main(){
  vec3 s = uM * vec3(aPos, 1.0);
  vScene = s.xy; vLocal = aPos; vCol = aCol; vUV = aUV; vK = aK;
  gl_Position = vec4(s.x / uRes.x * 2.0 - 1.0, 1.0 - s.y / uRes.y * 2.0, 0.0, 1.0);
}`;
export const COMMON = `#version 300 es
precision highp float;
in vec4 vCol; in vec2 vUV; in vec4 vK; in vec2 vLocal; in vec2 vScene;
uniform int uClip; uniform vec4 uBody; uniform float uBodyR;
uniform int uKidN; uniform vec4 uKidA[${MAX_KIDS}]; uniform vec4 uKidB[${MAX_KIDS}]; uniform vec4 uKidR[${MAX_KIDS}];
uniform vec4 uFrame;
uniform float uT;
uniform vec4 uA; uniform vec4 uB; uniform vec4 uC; uniform vec4 uD;
uniform vec3 uK1; uniform vec3 uK2; uniform vec3 uK3;
uniform vec4 uS[${MAX_SPOTS}]; uniform vec4 uS2[${MAX_SPOTS}]; uniform int uSN;
uniform sampler2D uTex;
out vec4 o;
const float TAU = 6.28318530718;
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
float vnoise(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y); }
float fbm(vec2 p){ float s = 0.0; float a = 0.5; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; } return s; }
float fbm3(vec2 p){ float s = 0.0; float a = 0.5; for (int i = 0; i < 3; i++) { s += a * vnoise(p); p = p * 2.03 + vec2(17.1, 9.2); a *= 0.5; } return s / 0.875; }
// ячейки: x — расстояние до ближайшей середины, y — до второй, z — число ячейки
vec3 cells(vec2 p, float t){ vec2 i = floor(p); vec2 f = fract(p); float d1 = 8.0; float d2 = 8.0; float id = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); vec2 h = hash22(i + g);
    vec2 r = g + 0.5 + 0.38 * sin(t + TAU * h) - f; float d = dot(r, r);
    if (d < d1) { d2 = d1; d1 = d; id = hash12(i + g + 3.7); } else if (d < d2) { d2 = d; } }
  return vec3(sqrt(d1), sqrt(d2), id); }
float rrect(vec2 p, vec4 r, float rad){ vec2 c = r.xy + r.zw * 0.5; vec2 q = abs(p - c) - (r.zw * 0.5 - rad); return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - rad; }
float prof(float d, float c){ float f = clamp((1.0 - d) / max(1.0 - c, 1e-4), 0.0, 1.0); return f * f * (3.0 - 2.0 * f); }
float clipMask(){
  float px = uFrame.w;
  float a = clamp(0.5 - rrect(vScene, vec4(0.0, 0.0, uFrame.xy), uFrame.z) / px, 0.0, 1.0);
  if (uClip == 1) {
    a *= clamp(0.5 - rrect(vLocal, uBody, uBodyR) / px, 0.0, 1.0);
    for (int i = 0; i < ${MAX_KIDS}; i++) { if (i >= uKidN) break;
      vec2 q = vec2(uKidA[i].x * vScene.x + uKidA[i].z * vScene.y + uKidB[i].x, uKidA[i].y * vScene.x + uKidA[i].w * vScene.y + uKidB[i].y);
      a *= clamp(0.5 + rrect(q, uKidR[i], uKidB[i].z) / px, 0.0, 1.0); }
  }
  return a;
}
vec4 shade();
void main(){
  vec4 c = shade();
  float a = clamp(c.a, 0.0, 1.0) * clipMask();
  if (a < 0.002) discard;
  float m = max(c.r, max(c.g, c.b));
  const float LMIN = ${(LIGHT_MIN / 255).toFixed(4)};
  if (m < LMIN) c.rgb = m < 1e-3 ? vec3(LMIN) : c.rgb * (LMIN / m);
  o = vec4(min(c.rgb, vec3(1.0)) * a, a);
}
`;
const LIFT = '  if (m < LMIN) c.rgb = m < 1e-3 ? vec3(LMIN) : c.rgb * (LMIN / m);\n';
const COMMON_REAL = COMMON.replace(LIFT, '');
if (COMMON_REAL === COMMON)
    throw new Error('Не нашёл подъём до светлого в шейдере');
const INK = `
vec4 shade(){
  float a = vCol.a;
  if (vK.x > 1.5) a *= prof(abs(length(vUV) - vK.z) / vK.w, vK.y);
  else if (vK.x > 0.5) a *= prof(length(vUV), vK.y);
  return vec4(vCol.rgb, a);
}`;
const TEX = `
vec4 shade(){
  vec4 c = texture(uTex, vUV);
  if (c.a < 0.004) return vec4(0.0);
  vec3 rgb = c.rgb / c.a;
  float l = max(rgb.r, max(rgb.g, rgb.b));
  return vec4(mix(rgb, vCol.rgb * (0.6 + 0.4 * l), vK.y), c.a * vCol.a);
}`;
const PIECE = `
vec4 shade(){
  vec4 c = texture(uTex, vUV);
  if (c.a < 0.004) return vec4(0.0);
  vec3 rgb = c.rgb / c.a;
  float rim = exp(-max(vK.z, 0.0) / max(vK.x, 0.05)) * vK.w;
  float l = clamp(vK.y + rim, 0.0, 1.0);
  rgb += l * max(vCol.rgb - rgb, 0.0);
  return vec4(rgb, c.a * vCol.a);
}`;
const MASK = `#version 300 es
precision mediump float;
out vec4 o;
void main(){ o = vec4(0.0); }`;
export function edgeGuard(dpr, M) {
    const s = Math.sqrt(Math.abs(M[0] * M[3] - M[1] * M[2])) || 1;
    return 0.5 / dpr + Math.max(0.25, 0.75 / (dpr * s));
}
export function innerOct(rect, r, e) {
    const a = rect.w / 2 - e;
    const b = rect.h / 2 - e;
    if (!(a > 0 && b > 0))
        return null;
    const q = Math.max(r - e, 0);
    if (!(q <= a && q <= b))
        return null;
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;
    return [cx - a + q, cy - b, cx + a - q, cy - b, cx + a, cy - b + q, cx + a, cy + b - q, cx + a - q, cy + b, cx - a + q, cy + b, cx - a, cy + b - q, cx - a, cy - b + q];
}
export function cutPoly(poly, a, b, c) {
    const out = [];
    const n = poly.length >> 1;
    for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const ax = poly[i * 2];
        const ay = poly[i * 2 + 1];
        const bx = poly[j * 2];
        const by = poly[j * 2 + 1];
        const da = a * ax + b * ay + c;
        const db = a * bx + b * by + c;
        if (da >= 0)
            out.push(ax, ay);
        if (da >= 0 !== db >= 0) {
            const t = da / (da - db);
            out.push(ax + (bx - ax) * t, ay + (by - ay) * t);
        }
    }
    return out;
}
export function polyArea(poly) {
    let s = 0;
    const n = poly.length >> 1;
    for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        s += poly[i * 2] * poly[j * 2 + 1] - poly[j * 2] * poly[i * 2 + 1];
    }
    return Math.abs(s) / 2;
}
export function polyInside(poly, hole) {
    const n = hole.length >> 1;
    let turn = 0;
    for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        turn += hole[i * 2] * hole[j * 2 + 1] - hole[j * 2] * hole[i * 2 + 1];
    }
    const sg = turn >= 0 ? 1 : -1;
    let out = poly;
    for (let i = 0; i < n && out.length >= 6; i++) {
        const j = (i + 1) % n;
        const ex = hole[j * 2] - hole[i * 2];
        const ey = hole[j * 2 + 1] - hole[i * 2 + 1];
        if (ex === 0 && ey === 0)
            continue;
        out = cutPoly(out, -ey * sg, ex * sg, (ey * hole[i * 2] - ex * hole[i * 2 + 1]) * sg);
    }
    return out.length >= 6 ? out : [];
}
function light(c) {
    if (Math.max(c[0], c[1], c[2]) < LIGHT_MIN)
        throw new Error(`Тёмный цвет в эффекте: ${c.join(',')}`);
    return c;
}
export function triInside(x0, y0, x1, y1, x2, y2, w, h) {
    const minX = Math.min(x0, x1, x2);
    const maxX = Math.max(x0, x1, x2);
    const minY = Math.min(y0, y1, y2);
    const maxY = Math.max(y0, y1, y2);
    if (maxX <= 0 || minX >= w || maxY <= 0 || minY >= h)
        return 0;
    if (minX >= 0 && maxX <= w && minY >= 0 && maxY <= h)
        return Math.abs((x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)) / 2;
    let poly = [x0, y0, x1, y1, x2, y2];
    const sides = [
        [0, 0, 1],
        [0, w, -1],
        [1, 0, 1],
        [1, h, -1],
    ];
    for (const [axis, lim, sign] of sides) {
        const out = [];
        const n = poly.length >> 1;
        for (let i = 0; i < n; i++) {
            const j = (i + 1) % n;
            const ax = poly[i * 2];
            const ay = poly[i * 2 + 1];
            const bx = poly[j * 2];
            const by = poly[j * 2 + 1];
            const da = sign * ((axis ? ay : ax) - lim);
            const db = sign * ((axis ? by : bx) - lim);
            if (da >= 0)
                out.push(ax, ay);
            if (da >= 0 !== db >= 0) {
                const t = da / (da - db);
                out.push(ax + (bx - ax) * t, ay + (by - ay) * t);
            }
        }
        poly = out;
        if (poly.length < 6)
            return 0;
    }
    let s = 0;
    const n = poly.length >> 1;
    for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        s += poly[i * 2] * poly[j * 2 + 1] - poly[j * 2] * poly[i * 2 + 1];
    }
    return Math.abs(s) / 2;
}
export function createGLLayer(root) {
    var _a;
    const cv = document.createElement('canvas');
    cv.className = 'fx-over-gl';
    cv.setAttribute('aria-hidden', 'true');
    Object.assign(cv.style, {
        position: 'absolute',
        left: `${-root.clientLeft}px`,
        top: `${-root.clientTop}px`,
        pointerEvents: 'none',
        zIndex: '4',
        visibility: 'hidden',
    });
    let gl = null;
    try {
        gl = (cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: true, preserveDrawingBuffer: false }));
    }
    catch (_b) {
        gl = null;
    }
    if (!gl)
        return null;
    const G = gl;
    root.append(cv);
    let lost = false;
    cv.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        lost = true;
    });
    const sources = { ink: INK, tex: TEX, piece: PIECE };
    const reals = new Set(['piece']);
    let hideReal = false;
    const progs = new Map();
    const unsent = () => ({ w: NaN, h: NaN, fr: NaN, d: NaN, m0: NaN, m1: NaN, m2: NaN, m3: NaN, m4: NaN, m5: NaN, clip: undefined, clipF: -1, kidN: -1, u: undefined, uF: -1, sn: 0, tex: false });
    const PCS = G.getExtension('KHR_parallel_shader_compile');
    function ready(name) {
        const got = start(name);
        if (got.u || !PCS || G.isContextLost())
            return true;
        return !!G.getProgramParameter(got.p, PCS.COMPLETION_STATUS_KHR);
    }
    function shader(type, src) {
        const s = (G.createShader(type));
        G.shaderSource(s, src);
        G.compileShader(s);
        return s;
    }
    const vs = shader(G.VERTEX_SHADER, VERT);
    const UNIFORMS = ['uM', 'uRes', 'uClip', 'uBody', 'uBodyR', 'uKidN', 'uKidA', 'uKidB', 'uKidR', 'uFrame', 'uT', 'uA', 'uB', 'uC', 'uD', 'uK1', 'uK2', 'uK3', 'uS', 'uS2', 'uSN', 'uTex', 'uSeg'];
    function start(name) {
        let got = progs.get(name);
        if (got)
            return got;
        const body = sources[name];
        if (!body)
            throw new Error(`Нет такого материала WebGL: ${name}`);
        const p = (G.createProgram());
        const fs = shader(G.FRAGMENT_SHADER, (reals.has(name) ? COMMON_REAL : COMMON) + body);
        G.attachShader(p, vs);
        G.attachShader(p, fs);
        G.bindAttribLocation(p, 0, 'aPos');
        G.bindAttribLocation(p, 1, 'aCol');
        G.bindAttribLocation(p, 2, 'aUV');
        G.bindAttribLocation(p, 3, 'aK');
        G.linkProgram(p);
        got = { p, u: null, fs, c: unsent(), drawn: 0 };
        progs.set(name, got);
        return got;
    }
    function program(name) {
        const got = start(name);
        if (!got.u) {
            if (!G.getProgramParameter(got.p, G.LINK_STATUS) && !G.isContextLost()) {
                throw new Error('Материал не собрался: ' + name + ' ' + (G.getShaderInfoLog(got.fs) || '') + (G.getProgramInfoLog(got.p) || ''));
            }
            const u = {};
            for (const n of UNIFORMS)
                u[n] = G.getUniformLocation(got.p, n);
            got.u = u;
        }
        return (got);
    }
    const hasStencil = !!((_a = G.getContextAttributes()) === null || _a === void 0 ? void 0 : _a.stencil);
    const soft = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer());
    function renderer() {
        const plain = String(G.getParameter(G.RENDERER) || '');
        if (plain && !/^webkit webgl$/i.test(plain) && !/^mozilla$/i.test(plain))
            return plain;
        const ext = G.getExtension('WEBGL_debug_renderer_info');
        return String((ext && G.getParameter(ext.UNMASKED_RENDERER_WEBGL)) || plain);
    }
    const maskP = (G.createProgram());
    G.attachShader(maskP, vs);
    G.attachShader(maskP, shader(G.FRAGMENT_SHADER, MASK));
    G.bindAttribLocation(maskP, 0, 'aPos');
    G.bindAttribLocation(maskP, 1, 'aCol');
    G.bindAttribLocation(maskP, 2, 'aUV');
    G.bindAttribLocation(maskP, 3, 'aK');
    G.linkProgram(maskP);
    let maskU = null;
    function maskReady() {
        if (maskU === null) {
            if (!hasStencil)
                maskU = false;
            else if (PCS && !G.getProgramParameter(maskP, PCS.COMPLETION_STATUS_KHR))
                return false;
            else if (!G.getProgramParameter(maskP, G.LINK_STATUS))
                maskU = false;
            else
                maskU = { uM: G.getUniformLocation(maskP, 'uM'), uRes: G.getUniformLocation(maskP, 'uRes') };
        }
        return !!maskU;
    }
    const vao = G.createVertexArray();
    const vbo = G.createBuffer();
    G.bindVertexArray(vao);
    G.bindBuffer(G.ARRAY_BUFFER, vbo);
    const stride = FV * 4;
    G.enableVertexAttribArray(0);
    G.vertexAttribPointer(0, 2, G.FLOAT, false, stride, 0);
    G.enableVertexAttribArray(1);
    G.vertexAttribPointer(1, 4, G.FLOAT, false, stride, 8);
    G.enableVertexAttribArray(2);
    G.vertexAttribPointer(2, 2, G.FLOAT, false, stride, 24);
    G.enableVertexAttribArray(3);
    G.vertexAttribPointer(3, 4, G.FLOAT, false, stride, 32);
    G.bindVertexArray(null);
    let buf = new Float32Array(FV * 6 * 2048);
    let LX = new Float32Array(256);
    let LY = new Float32Array(256);
    let LM = new Float32Array(256);
    let nv = 0;
    const runs = [];
    let cur = null;
    let itemM = [1, 0, 0, 1, 0, 0];
    let itemClip = null;
    let itemTag = '';
    let addMode = false;
    let W = 1;
    let H = 1;
    let dpr = 1;
    let frameR = 0;
    let aa = 1;
    const plans = new Map();
    let maskOf = null;
    let stencilClean = false;
    let scOn = null;
    const MASK_BOX = ({});
    let stOn = false;
    let lastAdd = null;
    function room(n) {
        if ((nv + n) * FV <= buf.length)
            return;
        const next = new Float32Array(Math.max(buf.length * 2, (nv + n) * FV * 1.5));
        next.set(buf);
        buf = next;
    }
    function run(prog, u, tex = null) {
        if (cur && cur.u === u && cur.prog === prog && cur.add === addMode && cur.M === itemM && cur.clip === itemClip && cur.tex === tex)
            return cur;
        cur = { prog, add: addMode, M: itemM, clip: itemClip, u, first: nv, count: 0, tex, tag: itemTag };
        runs.push(cur);
        return cur;
    }
    function vert(x, y, c, a, u, v, k, k1, k2, k3) {
        const i = nv * FV;
        buf[i] = x;
        buf[i + 1] = y;
        buf[i + 2] = c[0] / 255;
        buf[i + 3] = c[1] / 255;
        buf[i + 4] = c[2] / 255;
        buf[i + 5] = a;
        buf[i + 6] = u;
        buf[i + 7] = v;
        buf[i + 8] = k;
        buf[i + 9] = k1;
        buf[i + 10] = k2;
        buf[i + 11] = k3;
        nv++;
        (cur).count++;
    }
    function quad4(x0, y0, x1, y1, x2, y2, x3, y3, u0, v0, u1, v1, u2, v2, u3, v3, c, a, k, k1, k2, k3) {
        room(6);
        vert(x0, y0, c, a, u0, v0, k, k1, k2, k3);
        vert(x1, y1, c, a, u1, v1, k, k1, k2, k3);
        vert(x2, y2, c, a, u2, v2, k, k1, k2, k3);
        vert(x0, y0, c, a, u0, v0, k, k1, k2, k3);
        vert(x2, y2, c, a, u2, v2, k, k1, k2, k3);
        vert(x3, y3, c, a, u3, v3, k, k1, k2, k3);
    }
    function lights(u) {
        if (u.k1)
            light(u.k1);
        if (u.k2)
            light(u.k2);
        if (u.k3)
            light(u.k3);
    }
    const pen = {
        get aa() {
            return aa;
        },
        over() {
            addMode = false;
            return pen;
        },
        add() {
            addMode = true;
            return pen;
        },
        disc(x, y, R, c, a, core = 0, ry = R, rot = 0) {
            if (R <= 0 || a <= 0.001)
                return;
            light(c);
            run('ink', null);
            const ex = R + aa;
            const ey = ry + aa;
            const cc = core >= 1 ? 1 - aa / Math.max(aa, Math.min(R, ry) + aa) : core;
            const cs = Math.cos(rot);
            const sn = Math.sin(rot);
            const xc = ex * cs;
            const xs = ex * sn;
            const yc = ey * cs;
            const ys = ey * sn;
            quad4(x - xc + ys, y - xs - yc, x + xc + ys, y + xs - yc, x + xc - ys, y + xs + yc, x - xc - ys, y - xs + yc, -1, -1, 1, -1, 1, 1, -1, 1, c, a, 1, cc, 0, 0);
        },
        ring(x, y, R, w, c, a, soft = 0) {
            if (R <= 0 || a <= 0.001)
                return;
            light(c);
            run('ink', null);
            const hw = w / 2 + aa;
            const ext = R + hw;
            const core = (w / 2 / hw) * (1 - soft);
            quad4(x - ext, y - ext, x + ext, y - ext, x + ext, y + ext, x - ext, y + ext, -1, -1, 1, -1, 1, 1, -1, 1, c, a, 2, core, R / ext, hw / ext);
        },
        line(pts, w, c, a, soft = 0, caps = true) {
            const n = pts.length >> 1;
            if (n < 2)
                return;
            const wN = typeof w === 'number';
            const aN = typeof a === 'number';
            if (aN && (a) <= 0.001)
                return;
            light(c);
            run('ink', null);
            if (LX.length < n) {
                LX = new Float32Array(n * 2);
                LY = new Float32Array(n * 2);
                LM = new Float32Array(n * 2);
            }
            for (let i = 0; i < n; i++) {
                const i0 = i > 0 ? i - 1 : 0;
                const i1 = i < n - 1 ? i + 1 : n - 1;
                let dx0 = pts[i * 2] - pts[i0 * 2];
                let dy0 = pts[i * 2 + 1] - pts[i0 * 2 + 1];
                let dx1 = pts[i1 * 2] - pts[i * 2];
                let dy1 = pts[i1 * 2 + 1] - pts[i * 2 + 1];
                let l0 = Math.sqrt(dx0 * dx0 + dy0 * dy0);
                let l1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);
                if (l0 < 1e-6) {
                    dx0 = dx1;
                    dy0 = dy1;
                    l0 = l1;
                }
                if (l1 < 1e-6) {
                    dx1 = dx0;
                    dy1 = dy0;
                    l1 = l0;
                }
                if (l0 < 1e-6) {
                    LX[i] = 0;
                    LY[i] = 1;
                    LM[i] = 1;
                    continue;
                }
                const ax = -dy0 / l0;
                const ay = dx0 / l0;
                const bx = -dy1 / l1;
                const by = dx1 / l1;
                let mx = ax + bx;
                let my = ay + by;
                const mlen = Math.sqrt(mx * mx + my * my);
                if (mlen < 1e-3) {
                    mx = ax;
                    my = ay;
                }
                else {
                    mx /= mlen;
                    my /= mlen;
                }
                LX[i] = mx;
                LY[i] = my;
                LM[i] = Math.min(2, 1 / Math.max(0.5, mx * ax + my * ay));
            }
            room((n - 1) * 6 + (caps ? 12 : 0));
            const cr = c[0] / 255;
            const cg = c[1] / 255;
            const cb = c[2] / 255;
            const keep = 1 - soft;
            let o = nv * FV;
            let cnt = 0;
            const B = buf;
            const put = (x, y, al, v, cc) => {
                B[o] = x;
                B[o + 1] = y;
                B[o + 2] = cr;
                B[o + 3] = cg;
                B[o + 4] = cb;
                B[o + 5] = al;
                B[o + 6] = 0;
                B[o + 7] = v;
                B[o + 8] = 1;
                B[o + 9] = cc;
                B[o + 10] = 0;
                B[o + 11] = 0;
                o += FV;
                cnt++;
            };
            let hw0 = (wN ? (w) : (w)[0]) / 2;
            let al0 = aN ? (a) : (a)[0];
            for (let i = 0; i < n - 1; i++) {
                const j = i + 1;
                const hw1 = (wN ? (w) : (w)[j]) / 2;
                const al1 = aN ? (a) : (a)[j];
                if (al0 > 0.001 || al1 > 0.001) {
                    const h0 = hw0 + aa;
                    const h1 = hw1 + aa;
                    const c0 = (hw0 / h0) * keep;
                    const c1 = (hw1 / h1) * keep;
                    const x0 = pts[i * 2];
                    const y0 = pts[i * 2 + 1];
                    const x1 = pts[j * 2];
                    const y1 = pts[j * 2 + 1];
                    const e0 = h0 * LM[i];
                    const e1 = h1 * LM[j];
                    const ax = x0 + LX[i] * e0;
                    const ay = y0 + LY[i] * e0;
                    const bx = x1 + LX[j] * e1;
                    const by = y1 + LY[j] * e1;
                    const cx = x1 - LX[j] * e1;
                    const cy = y1 - LY[j] * e1;
                    const dx = x0 - LX[i] * e0;
                    const dy = y0 - LY[i] * e0;
                    put(ax, ay, al0, 1, c0);
                    put(bx, by, al1, 1, c1);
                    put(cx, cy, al1, -1, c1);
                    put(ax, ay, al0, 1, c0);
                    put(cx, cy, al1, -1, c1);
                    put(dx, dy, al0, -1, c0);
                }
                hw0 = hw1;
                al0 = al1;
            }
            nv += cnt;
            (cur).count += cnt;
            if (!caps)
                return;
            for (let e = 0; e < 2; e++) {
                const i = e ? n - 1 : 0;
                const a0 = aN ? (a) : (a)[i];
                if (a0 <= 0.001)
                    continue;
                const k = e ? n - 2 : 1;
                let dx = pts[i * 2] - pts[k * 2];
                let dy = pts[i * 2 + 1] - pts[k * 2 + 1];
                const l = Math.hypot(dx, dy) || 1;
                dx /= l;
                dy /= l;
                const hw = (wN ? (w) : (w)[i]) / 2;
                const h = hw + aa;
                const cc = (hw / h) * keep;
                const x = pts[i * 2];
                const y = pts[i * 2 + 1];
                const px = -dy * h;
                const py = dx * h;
                quad4(x + px, y + py, x + px + dx * h, y + py + dy * h, x - px + dx * h, y - py + dy * h, x - px, y - py, 0, 1, 1, 1, 1, -1, 0, -1, c, a0, 1, cc, 0, 0);
            }
        },
        fan(cx, cy, rim, at, rings = [1]) {
            const n = rim.length >> 1;
            if (n < 3)
                return;
            run('ink', null);
            const ks = [0, ...rings];
            const cols = ks.map((t) => {
                const [c, a] = at(t);
                light(c);
                return { c, a };
            });
            for (let i = 0; i < n; i++) {
                const j = (i + 1) % n;
                for (let q = 0; q < ks.length - 1; q++) {
                    const t0 = ks[q];
                    const t1 = ks[q + 1];
                    const A0 = cols[q];
                    const A1 = cols[q + 1];
                    if (A0.a <= 0.001 && A1.a <= 0.001)
                        continue;
                    const i0x = cx + (rim[i * 2] - cx) * t0;
                    const i0y = cy + (rim[i * 2 + 1] - cy) * t0;
                    const i1x = cx + (rim[i * 2] - cx) * t1;
                    const i1y = cy + (rim[i * 2 + 1] - cy) * t1;
                    const j1x = cx + (rim[j * 2] - cx) * t1;
                    const j1y = cy + (rim[j * 2 + 1] - cy) * t1;
                    room(6);
                    vert(i0x, i0y, A0.c, A0.a, 0, 0, 0, 0, 0, 0);
                    vert(i1x, i1y, A1.c, A1.a, 0, 0, 0, 0, 0, 0);
                    vert(j1x, j1y, A1.c, A1.a, 0, 0, 0, 0, 0, 0);
                    if (t0 > 0) {
                        vert(i0x, i0y, A0.c, A0.a, 0, 0, 0, 0, 0, 0);
                        vert(j1x, j1y, A1.c, A1.a, 0, 0, 0, 0, 0, 0);
                        vert(cx + (rim[j * 2] - cx) * t0, cy + (rim[j * 2 + 1] - cy) * t0, A0.c, A0.a, 0, 0, 0, 0, 0, 0);
                    }
                }
            }
        },
        radial(x, y, R, stops, seg = 40) {
            if (R <= 0.5)
                return;
            const rim = [];
            for (let i = 0; i < seg; i++)
                rim.push(x + Math.cos((i / seg) * Math.PI * 2) * R, y + Math.sin((i / seg) * Math.PI * 2) * R);
            pen.fan(x, y, rim, (t) => {
                let k = 0;
                while (k < stops.length - 1 && stops[k + 1][0] < t)
                    k++;
                const s0 = stops[k];
                const s1 = stops[Math.min(stops.length - 1, k + 1)];
                const u = s1[0] > s0[0] ? Math.min(1, Math.max(0, (t - s0[0]) / (s1[0] - s0[0]))) : 0;
                const cc = [s0[1][0] + (s1[1][0] - s0[1][0]) * u, s0[1][1] + (s1[1][1] - s0[1][1]) * u, s0[1][2] + (s1[1][2] - s0[1][2]) * u];
                return [cc, s0[2] + (s1[2] - s0[2]) * u];
            }, stops.map((s) => s[0]).filter((t) => t > 0));
        },
        image(src, x, y, w, h, a, tint, amount = 0.6) {
            if (w <= 0 || h <= 0 || a <= 0.001)
                return;
            light(tint);
            if (!ready('tex'))
                return;
            run('tex', null, src);
            quad4(x, y, x + w, y, x + w, y + h, x, y + h, 0, 0, 1, 0, 1, 1, 0, 1, tint, a, 0, amount, 0, 0);
        },
        texPoly(src, xy, uv, a = 1, lit = 0, rim = 0, o = {}) {
            var _a, _b, _c, _d, _e;
            const n = xy.length >> 1;
            if (n < 3 || a <= 0.001)
                return;
            const tint = (_a = o.tint) !== null && _a !== void 0 ? _a : WHITE;
            light(tint);
            const rt = (_b = o.rimTint) !== null && _b !== void 0 ? _b : tint;
            if (Array.isArray(rt[0]))
                for (const c of (rt))
                    light(c);
            else
                light((rt));
            if (!ready('piece'))
                return;
            fixed.add(src);
            run('piece', null, src);
            const rimW = (_c = o.rimW) !== null && _c !== void 0 ? _c : 1.1;
            let cx = 0;
            let cy = 0;
            let mu = 0;
            let mv = 0;
            for (let i = 0; i < n; i++) {
                cx += xy[i * 2];
                cy += xy[i * 2 + 1];
                mu += uv[i * 2];
                mv += uv[i * 2 + 1];
            }
            cx /= n;
            cy /= n;
            mu /= n;
            mv /= n;
            room(n * 3);
            for (let i = 0; i < n; i++) {
                const j = (i + 1) % n;
                const ax = xy[i * 2];
                const ay = xy[i * 2 + 1];
                const bx = xy[j * 2];
                const by = xy[j * 2 + 1];
                const ex = bx - ax;
                const ey = by - ay;
                const el = Math.hypot(ex, ey);
                if (el < 1e-4)
                    continue;
                const d = Math.abs((cx - ax) * ey - (cy - ay) * ex) / el;
                const e = rim * (o.edges ? (_d = o.edges[i]) !== null && _d !== void 0 ? _d : 1 : 1);
                const rc = (Array.isArray(rt[0]) ? (_e = (rt)[i]) !== null && _e !== void 0 ? _e : tint : rt);
                vert(cx, cy, tint, a, mu, mv, rimW, lit, d, e);
                vert(ax, ay, rc, a, uv[i * 2], uv[i * 2 + 1], rimW, lit, 0, e);
                vert(bx, by, rc, a, uv[j * 2], uv[j * 2 + 1], rimW, lit, 0, e);
            }
        },
        matPoly(name, xy, u, a = 1, k = 0) {
            const n = xy.length >> 1;
            if (n < 3 || a <= 0.001)
                return;
            if ((cur === null || cur === void 0 ? void 0 : cur.u) !== u)
                lights(u);
            if (!ready(name))
                return;
            run(name, u);
            let cx = 0;
            let cy = 0;
            for (let i = 0; i < n; i++) {
                cx += xy[i * 2];
                cy += xy[i * 2 + 1];
            }
            cx /= n;
            cy /= n;
            room(n * 3);
            for (let i = 0; i < n; i++) {
                const j = (i + 1) % n;
                const ax = xy[i * 2];
                const ay = xy[i * 2 + 1];
                const bx = xy[j * 2];
                const by = xy[j * 2 + 1];
                const el = Math.hypot(bx - ax, by - ay);
                if (el < 1e-4)
                    continue;
                const d = Math.abs((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / el;
                vert(cx, cy, WHITE, a, cx, cy, 0, k, d, 0);
                vert(ax, ay, WHITE, a, ax, ay, 0, k, 0, 0);
                vert(bx, by, WHITE, a, bx, by, 0, k, 0, 0);
            }
        },
        matQuad(name, P, u) {
            lights(u);
            if (!ready(name))
                return;
            run(name, u);
            quad4(P[0], P[1], P[2], P[3], P[4], P[5], P[6], P[7], P[0], P[1], P[2], P[3], P[4], P[5], P[6], P[7], WHITE, 1, 0, 0, 0, 0);
            cur = null;
        },
        mat(name, x, y, w, h, u, tex = null, k = null) {
            if (w <= 0 || h <= 0)
                return;
            lights(u);
            if (!ready(name))
                return;
            if (tex)
                fixed.add(tex);
            run(name, u, tex);
            const x1 = x + w;
            const y1 = y + h;
            if (k) {
                quad4(x, y, x1, y, x1, y1, x, y1, x, y, x1, y, x1, y1, x, y1, WHITE, 1, 0, k[0], k[1], k[2]);
                return;
            }
            quad4(x, y, x1, y, x1, y1, x, y1, x, y, x1, y, x1, y1, x, y1, WHITE, 1, 0, 0, 0, 0);
            cur = null;
        },
    };
    function define(name, body, real = false) {
        if (sources[name] && sources[name] !== body)
            throw new Error(`Материал ${name} уже есть`);
        sources[name] = body;
        if (real)
            reals.add(name);
    }
    function begin(w, h, d, fr) {
        const cw = Math.max(1, Math.round(w * d));
        const ch = Math.max(1, Math.round(h * d));
        if (cv.width !== cw || cv.height !== ch) {
            cv.width = cw;
            cv.height = ch;
        }
        if (w !== W || h !== H) {
            cv.style.width = `${w}px`;
            cv.style.height = `${h}px`;
        }
        W = w;
        H = h;
        dpr = d;
        frameR = fr;
        aa = 1 / d;
        nv = 0;
        runs.length = 0;
        cur = null;
        addMode = false;
        plans.clear();
        maskOf = null;
    }
    function item(M, clip, tag = '') {
        itemM = M;
        itemClip = clip;
        itemTag = tag;
        addMode = false;
        cur = null;
    }
    const texs = new WeakMap();
    const fixed = new WeakSet();
    let frameNo = 0;
    function texOf(src) {
        let got = texs.get(src);
        if (!got) {
            const t = (G.createTexture());
            G.bindTexture(G.TEXTURE_2D, t);
            G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MIN_FILTER, G.LINEAR);
            G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MAG_FILTER, G.LINEAR);
            G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_S, G.CLAMP_TO_EDGE);
            G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_T, G.CLAMP_TO_EDGE);
            got = { t, frame: -1 };
            texs.set(src, got);
        }
        G.activeTexture(G.TEXTURE0);
        G.bindTexture(G.TEXTURE_2D, got.t);
        if (got.frame !== frameNo && !(got.frame >= 0 && fixed.has(src))) {
            G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
            G.texImage2D(G.TEXTURE_2D, 0, G.RGBA, G.RGBA, G.UNSIGNED_BYTE, src);
            G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
            got.frame = frameNo;
        }
    }
    const KA = new Float32Array(MAX_KIDS * 4);
    const KB = new Float32Array(MAX_KIDS * 4);
    const KR = new Float32Array(MAX_KIDS * 4);
    const SA = new Float32Array(MAX_SPOTS * 4);
    const SB = new Float32Array(MAX_SPOTS * 4);
    const M9 = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);
    const UNIT9 = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);
    let lastProg = null;
    function setup(r) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
        const P = program(r.prog);
        if (lastProg !== r.prog) {
            G.useProgram(P.p);
            lastProg = r.prog;
        }
        const U = P.u;
        const C = P.c;
        const all = !TUNE.cache;
        if (all || lastAdd !== r.add) {
            if (r.add)
                G.blendFunc(G.ONE, G.ONE);
            else
                G.blendFunc(G.ONE, G.ONE_MINUS_SRC_ALPHA);
            lastAdd = r.add;
        }
        const M = r.M;
        if (all || C.m0 !== M[0] || C.m1 !== M[1] || C.m2 !== M[2] || C.m3 !== M[3] || C.m4 !== M[4] || C.m5 !== M[5]) {
            M9[0] = C.m0 = M[0];
            M9[1] = C.m1 = M[1];
            M9[3] = C.m2 = M[2];
            M9[4] = C.m3 = M[3];
            M9[6] = C.m4 = M[4];
            M9[7] = C.m5 = M[5];
            G.uniformMatrix3fv(U.uM, false, M9);
        }
        if (all || C.w !== W || C.h !== H || C.fr !== frameR || C.d !== dpr) {
            C.w = W;
            C.h = H;
            C.fr = frameR;
            C.d = dpr;
            G.uniform2f(U.uRes, W, H);
            G.uniform4f(U.uFrame, W, H, frameR, 1 / dpr);
        }
        const c = r.clip;
        const kn = c ? Math.min(MAX_KIDS, c.kids.length) : 0;
        if (all || C.clip !== c || C.clipF !== frameNo) {
            C.clip = c;
            C.clipF = frameNo;
            G.uniform1i(U.uClip, c ? 1 : 0);
            if (c) {
                G.uniform4f(U.uBody, c.rect.x, c.rect.y, c.rect.w, c.rect.h);
                G.uniform1f(U.uBodyR, c.r);
                for (let i = 0; i < kn; i++) {
                    const k = c.kids[i];
                    const o = i * 4;
                    KA[o] = k.inv[0];
                    KA[o + 1] = k.inv[1];
                    KA[o + 2] = k.inv[2];
                    KA[o + 3] = k.inv[3];
                    KB[o] = k.inv[4];
                    KB[o + 1] = k.inv[5];
                    KB[o + 2] = k.r;
                    KB[o + 3] = 0;
                    KR[o] = k.rect.x;
                    KR[o + 1] = k.rect.y;
                    KR[o + 2] = k.rect.w;
                    KR[o + 3] = k.rect.h;
                }
                if (kn) {
                    G.uniform4fv(U.uKidA, KA);
                    G.uniform4fv(U.uKidB, KB);
                    G.uniform4fv(U.uKidR, KR);
                }
            }
        }
        kids(P, kn);
        const u = r.u;
        if (u && (all || C.u !== u || C.uF !== frameNo)) {
            C.u = u;
            C.uF = frameNo;
            G.uniform1f(U.uT, (_a = u.t) !== null && _a !== void 0 ? _a : 0);
            four(U.uA, u.a);
            four(U.uB, u.b);
            four(U.uC, u.c);
            four(U.uD, u.d);
            three(U.uK1, u.k1);
            three(U.uK2, u.k2);
            three(U.uK3, u.k3);
            if (U.uS || U.uS2 || U.uSN) {
                const s = u.s;
                const n = s ? Math.min(MAX_SPOTS, s.length) : 0;
                if (all || n || C.sn) {
                    SA.fill(0);
                    SB.fill(0);
                    for (let i = 0; i < n; i++) {
                        const o = i * 4;
                        const v = (s)[i];
                        SA[o] = (_b = v[0]) !== null && _b !== void 0 ? _b : 0;
                        SA[o + 1] = (_c = v[1]) !== null && _c !== void 0 ? _c : 0;
                        SA[o + 2] = (_d = v[2]) !== null && _d !== void 0 ? _d : 0;
                        SA[o + 3] = (_e = v[3]) !== null && _e !== void 0 ? _e : 0;
                        const v2 = (_f = u.s2) === null || _f === void 0 ? void 0 : _f[i];
                        if (v2) {
                            SB[o] = (_g = v2[0]) !== null && _g !== void 0 ? _g : 0;
                            SB[o + 1] = (_h = v2[1]) !== null && _h !== void 0 ? _h : 0;
                            SB[o + 2] = (_j = v2[2]) !== null && _j !== void 0 ? _j : 0;
                            SB[o + 3] = (_k = v2[3]) !== null && _k !== void 0 ? _k : 0;
                        }
                    }
                    G.uniform4fv(U.uS, SA);
                    G.uniform4fv(U.uS2, SB);
                    C.sn = n;
                }
                G.uniform1i(U.uSN, n);
            }
        }
        if ((u === null || u === void 0 ? void 0 : u.seg) && U.uSeg)
            segTex(u.seg, U, C);
        if (r.tex) {
            texOf(r.tex);
            if (all || !C.tex) {
                G.uniform1i(U.uTex, 0);
                C.tex = true;
            }
        }
        return P;
    }
    let segT = null;
    const segGot = { data: null, frame: -1 };
    function segTex(data, U, C) {
        G.activeTexture(G.TEXTURE1);
        if (!segT) {
            segT = (G.createTexture());
            G.bindTexture(G.TEXTURE_2D, segT);
            G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MIN_FILTER, G.NEAREST);
            G.texParameteri(G.TEXTURE_2D, G.TEXTURE_MAG_FILTER, G.NEAREST);
            G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_S, G.CLAMP_TO_EDGE);
            G.texParameteri(G.TEXTURE_2D, G.TEXTURE_WRAP_T, G.CLAMP_TO_EDGE);
        }
        else
            G.bindTexture(G.TEXTURE_2D, segT);
        if (segGot.data !== data || segGot.frame !== frameNo) {
            const h = Math.max(1, Math.ceil(data.length / (SEG_W * 4)));
            G.texImage2D(G.TEXTURE_2D, 0, G.RGBA32F, SEG_W, h, 0, G.RGBA, G.FLOAT, data.length === SEG_W * 4 * h ? data : data.subarray(0, SEG_W * 4 * h));
            segGot.data = data;
            segGot.frame = frameNo;
        }
        G.activeTexture(G.TEXTURE0);
        if (!TUNE.cache || !C.seg) {
            G.uniform1i(U.uSeg, 1);
            C.seg = true;
        }
    }
    function four(loc, v) {
        var _a, _b, _c, _d;
        if (v)
            G.uniform4f(loc, (_a = v[0]) !== null && _a !== void 0 ? _a : 0, (_b = v[1]) !== null && _b !== void 0 ? _b : 0, (_c = v[2]) !== null && _c !== void 0 ? _c : 0, (_d = v[3]) !== null && _d !== void 0 ? _d : 0);
        else
            G.uniform4f(loc, 0, 0, 0, 0);
    }
    function three(loc, v) {
        if (v)
            G.uniform3f(loc, v[0] / 255, v[1] / 255, v[2] / 255);
        else
            G.uniform3f(loc, 1, 1, 1);
    }
    function kids(P, n) {
        if (TUNE.cache && P.c.kidN === n)
            return;
        P.c.kidN = n;
        G.uniform1i(P.u.uKidN, n);
    }
    function planOf(c, M) {
        const cw = cv.width;
        const ch = cv.height;
        const sx = cw / W;
        const sy = ch / H;
        const p = { M, x0: 0, y0: 0, x1: cw, y1: ch, first: -1, outer: 0, inner: 0, holes: [], boxes: [], area: 0, cx0: Infinity, cy0: Infinity, cx1: -Infinity, cy1: -Infinity, mx0: 0, my0: 0, mx1: 0, my1: 0 };
        const e = edgeGuard(dpr, M);
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        for (let i = 0; i < 4; i++) {
            const x = i === 0 || i === 3 ? c.rect.x - e : c.rect.x + c.rect.w + e;
            const y = i < 2 ? c.rect.y - e : c.rect.y + c.rect.h + e;
            const X = (M[0] * x + M[2] * y + M[4]) * sx;
            const Y = (M[1] * x + M[3] * y + M[5]) * sy;
            minX = Math.min(minX, X);
            maxX = Math.max(maxX, X);
            minY = Math.min(minY, Y);
            maxY = Math.max(maxY, Y);
        }
        if (Number.isFinite(minX) && Number.isFinite(maxX) && Number.isFinite(minY) && Number.isFinite(maxY)) {
            p.x0 = Math.max(0, Math.min(cw, Math.floor(minX) - 1));
            p.y0 = Math.max(0, Math.min(ch, Math.floor(minY) - 1));
            p.x1 = Math.max(0, Math.min(cw, Math.ceil(maxX) + 1));
            p.y1 = Math.max(0, Math.min(ch, Math.ceil(maxY) + 1));
        }
        return p;
    }
    function planKids(p, c) {
        const n = Math.min(MAX_KIDS, c.kids.length);
        if (!n)
            return;
        for (let i = 0; i < n; i++) {
            const m = c.kids[i].m;
            if (!m || !Number.isFinite(m[0] + m[1] + m[2] + m[3] + m[4] + m[5]))
                return;
        }
        room(n * 24);
        p.first = nv;
        if (TUNE.split) {
            for (let i = 0; i < n; i++) {
                const k = c.kids[i];
                const g = edgeGuard(dpr, k.m);
                const x0 = k.rect.x - g;
                const y0 = k.rect.y - g;
                const x1 = k.rect.x + k.rect.w + g;
                const y1 = k.rect.y + k.rect.h + g;
                spot(k.m, x0, y0);
                spot(k.m, x1, y0);
                spot(k.m, x1, y1);
                spot(k.m, x0, y0);
                spot(k.m, x1, y1);
                spot(k.m, x0, y1);
            }
        }
        p.outer = nv - p.first;
        for (let i = 0; i < n; i++) {
            const k = c.kids[i];
            const oct = innerOct(k.rect, k.r, edgeGuard(dpr, k.m));
            if (!oct)
                continue;
            const m = k.m;
            const hole = [];
            const box = [Infinity, Infinity, -Infinity, -Infinity];
            for (let j = 0; j < 8; j++) {
                const x = m[0] * oct[j * 2] + m[2] * oct[j * 2 + 1] + m[4];
                const y = m[1] * oct[j * 2] + m[3] * oct[j * 2 + 1] + m[5];
                hole.push(x, y);
                box[0] = Math.min(box[0], x);
                box[1] = Math.min(box[1], y);
                box[2] = Math.max(box[2], x);
                box[3] = Math.max(box[3], y);
            }
            p.holes.push(hole);
            p.boxes.push(box);
            for (let j = 1; j < 7; j++) {
                spot(m, oct[0], oct[1]);
                spot(m, oct[j * 2], oct[j * 2 + 1]);
                spot(m, oct[j * 2 + 2], oct[j * 2 + 3]);
            }
        }
        p.inner = nv - p.first - p.outer;
        if (!p.inner) {
            nv = p.first;
            p.first = -1;
            p.outer = 0;
        }
    }
    function spot(m, x, y) {
        const i = nv * FV;
        buf[i] = m[0] * x + m[2] * y + m[4];
        buf[i + 1] = m[1] * x + m[3] * y + m[5];
        buf.fill(0, i + 2, i + FV);
        nv++;
    }
    function span(r, p) {
        let x0 = p.cx0;
        let y0 = p.cy0;
        let x1 = p.cx1;
        let y1 = p.cy1;
        for (let i = r.first * FV, e = (r.first + r.count) * FV; i < e; i += FV) {
            const x = buf[i];
            const y = buf[i + 1];
            if (x < x0)
                x0 = x;
            if (x > x1)
                x1 = x;
            if (y < y0)
                y0 = y;
            if (y > y1)
                y1 = y;
        }
        p.cx0 = x0;
        p.cy0 = y0;
        p.cx1 = x1;
        p.cy1 = y1;
        const tris = (r.count / 3) | 0;
        const step = Math.max(1, Math.ceil(tris / 96));
        let sum = 0;
        for (let t = 0; t < tris; t += step) {
            const a = (r.first + t * 3) * FV;
            const b = a + FV;
            const c = b + FV;
            sum += Math.abs((buf[b] - buf[a]) * (buf[c + 1] - buf[a + 1]) - (buf[c] - buf[a]) * (buf[b + 1] - buf[a + 1])) / 2;
        }
        p.area += sum * step;
    }
    function maskBox(p, c) {
        const e = edgeGuard(dpr, p.M);
        const lx0 = Math.max(p.cx0, c.rect.x - e);
        const ly0 = Math.max(p.cy0, c.rect.y - e);
        const lx1 = Math.min(p.cx1, c.rect.x + c.rect.w + e);
        const ly1 = Math.min(p.cy1, c.rect.y + c.rect.h + e);
        if (!(lx1 > lx0 && ly1 > ly0))
            return 0;
        const M = p.M;
        const sx = cv.width / W;
        const sy = cv.height / H;
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        for (let i = 0; i < 4; i++) {
            const x = i === 0 || i === 3 ? lx0 : lx1;
            const y = i < 2 ? ly0 : ly1;
            const X = (M[0] * x + M[2] * y + M[4]) * sx;
            const Y = (M[1] * x + M[3] * y + M[5]) * sy;
            minX = Math.min(minX, X);
            maxX = Math.max(maxX, X);
            minY = Math.min(minY, Y);
            maxY = Math.max(maxY, Y);
        }
        if (!(Number.isFinite(minX) && Number.isFinite(maxX) && Number.isFinite(minY) && Number.isFinite(maxY)))
            return 0;
        p.mx0 = Math.max(p.x0, Math.floor(minX) - 1);
        p.my0 = Math.max(p.y0, Math.floor(minY) - 1);
        p.mx1 = Math.min(p.x1, Math.ceil(maxX) + 1);
        p.my1 = Math.min(p.y1, Math.ceil(maxY) + 1);
        if (!(p.mx1 > p.mx0 && p.my1 > p.my0))
            return 0;
        return (lx1 - lx0) * (ly1 - ly0);
    }
    function plan() {
        var _a;
        const withKids = TUNE.kids && maskReady() && (TUNE.force || !((_a = TUNE.soft) !== null && _a !== void 0 ? _a : soft));
        if (!TUNE.scissor && !withKids)
            return;
        let any = false;
        for (const r of runs) {
            const c = r.clip;
            if (!c || !r.count)
                continue;
            let p = plans.get(c);
            if (!p) {
                p = planOf(c, r.M);
                plans.set(c, p);
            }
            if (!withKids || !c.kids.length || p.M !== r.M)
                continue;
            span(r, p);
            any = true;
        }
        if (!any)
            return;
        for (const [c, p] of plans) {
            if (!c.kids.length || p.cx1 < p.cx0)
                continue;
            const box = maskBox(p, c);
            if (!box)
                continue;
            const pays = p.area >= KIDS_PAY * box && Math.min(p.area, box) * dpr * dpr >= KIDS_MIN_PX;
            if (TUNE.force || pays)
                planKids(p, c);
        }
    }
    function scissor(p) {
        if (p === scOn)
            return;
        if (!p)
            G.disable(G.SCISSOR_TEST);
        else {
            if (!scOn)
                G.enable(G.SCISSOR_TEST);
            G.scissor(p.x0, cv.height - p.y1, p.x1 - p.x0, p.y1 - p.y0);
        }
        scOn = p;
    }
    function scissorMask(p) {
        if (!scOn)
            G.enable(G.SCISSOR_TEST);
        G.scissor(p.mx0, cv.height - p.my1, p.mx1 - p.mx0, p.my1 - p.my0);
        scOn = MASK_BOX;
    }
    function stencil(on) {
        if (on === stOn)
            return;
        if (on)
            G.enable(G.STENCIL_TEST);
        else
            G.disable(G.STENCIL_TEST);
        stOn = on;
    }
    function mask(p, c) {
        const U = (maskU);
        scissorMask(p);
        stencil(true);
        G.colorMask(false, false, false, false);
        G.stencilMask(0xff);
        if (!stencilClean)
            G.clear(G.STENCIL_BUFFER_BIT);
        G.useProgram(maskP);
        lastProg = null;
        G.uniformMatrix3fv(U.uM, false, UNIT9);
        G.uniform2f(U.uRes, W, H);
        G.stencilOp(G.KEEP, G.KEEP, G.REPLACE);
        if (p.outer) {
            G.stencilFunc(G.ALWAYS, 1, 0xff);
            G.drawArrays(G.TRIANGLES, p.first, p.outer);
        }
        G.stencilFunc(G.ALWAYS, 2, 0xff);
        G.drawArrays(G.TRIANGLES, p.first + p.outer, p.inner);
        G.stencilOp(G.KEEP, G.KEEP, G.KEEP);
        G.stencilMask(0);
        G.colorMask(true, true, true, true);
        stencilClean = false;
        maskOf = c;
        if (meter.on) {
            meter.calls += p.outer ? 2 : 1;
            meter.masks++;
        }
    }
    function drawRun(r) {
        const c = r.clip;
        const got = c ? plans.get(c) : undefined;
        const p = got && got.M === r.M ? got : null;
        if (p && TUNE.scissor && (p.x1 <= p.x0 || p.y1 <= p.y0))
            return 0;
        const cut = !!(c && p && p.first >= 0 && TUNE.kids && maskU);
        if (cut && maskOf !== c)
            mask((p), (c));
        scissor(p && TUNE.scissor ? p : null);
        const P = setup(r);
        const bit = (r.add ? 2 : 1) << (cut ? 2 : 0);
        if (!(P.drawn & bit)) {
            P.drawn |= bit;
            if (meter.on)
                meter.firsts++;
        }
        if (!cut) {
            stencil(false);
            G.drawArrays(G.TRIANGLES, r.first, r.count);
            return 1;
        }
        stencil(true);
        if (!TUNE.split || !((p).outer)) {
            G.stencilFunc(G.NOTEQUAL, 2, 0xff);
            G.drawArrays(G.TRIANGLES, r.first, r.count);
            return 1;
        }
        const kn = Math.min(MAX_KIDS, (c).kids.length);
        G.stencilFunc(G.EQUAL, 0, 0xff);
        kids(P, 0);
        G.drawArrays(G.TRIANGLES, r.first, r.count);
        G.stencilFunc(G.EQUAL, 1, 0xff);
        kids(P, kn);
        G.drawArrays(G.TRIANGLES, r.first, r.count);
        return 2;
    }
    function wipe() {
        scissor(null);
        if (hasStencil && !stencilClean) {
            G.stencilMask(0xff);
            G.clear(G.COLOR_BUFFER_BIT | G.STENCIL_BUFFER_BIT);
            G.stencilMask(0);
        }
        else
            G.clear(G.COLOR_BUFFER_BIT);
        stencilClean = true;
        maskOf = null;
    }
    function rest() {
        scissor(null);
        stencil(false);
        G.bindVertexArray(null);
    }
    function end() {
        if (lost || G.isContextLost())
            return;
        G.viewport(0, 0, cv.width, cv.height);
        G.clearColor(0, 0, 0, 0);
        wipe();
        if (meter.on)
            meterReset();
        if (!nv)
            return;
        frameNo++;
        plan();
        G.bindVertexArray(vao);
        G.bindBuffer(G.ARRAY_BUFFER, vbo);
        G.bufferData(G.ARRAY_BUFFER, buf.subarray(0, nv * FV), G.STREAM_DRAW);
        G.enable(G.BLEND);
        lastProg = null;
        lastAdd = null;
        const counted = meter.on ? [] : null;
        for (const r of runs) {
            if (!r.count)
                continue;
            if (hideReal && reals.has(r.prog))
                continue;
            const n = drawRun(r);
            if (counted)
                counted.push([r, n]);
        }
        rest();
        if (counted) {
            const t0 = performance.now();
            for (const [r, n] of counted)
                meterCount(r, n);
            meter.self = performance.now() - t0;
        }
    }
    function prime(name) {
        var _a;
        if (lost || G.isContextLost())
            return 0;
        let P;
        try {
            P = program(name);
        }
        catch (_b) {
            return 0;
        }
        const withKids = hasStencil && maskReady() && (TUNE.force || !((_a = TUNE.soft) !== null && _a !== void 0 ? _a : soft));
        const want = withKids ? 15 : 3;
        if ((P.drawn & want) === want)
            return 0;
        G.viewport(0, 0, cv.width, cv.height);
        G.bindVertexArray(vao);
        G.bindBuffer(G.ARRAY_BUFFER, vbo);
        const tri = new Float32Array(FV * 3);
        for (const [i, x, y] of [[0, 0, 0], [1, 2 * W, 0], [2, 0, 2 * H]]) {
            tri[i * FV] = x;
            tri[i * FV + 1] = y;
        }
        G.bufferData(G.ARRAY_BUFFER, tri, G.STREAM_DRAW);
        G.enable(G.BLEND);
        G.enable(G.SCISSOR_TEST);
        G.scissor(0, 0, 1, 1);
        scOn = MASK_BOX;
        lastProg = null;
        lastAdd = null;
        let n = 0;
        for (const cut of withKids ? [false, true] : [false]) {
            stencil(cut);
            if (cut)
                G.stencilFunc(G.NOTEQUAL, 2, 0xff);
            for (const add of [false, true]) {
                const bit = (add ? 2 : 1) << (cut ? 2 : 0);
                if (P.drawn & bit)
                    continue;
                setup({ prog: name, add, M: PRIME_M, clip: null, u: PRIME_U, first: 0, count: 3, tex: null, tag: 'prime' });
                G.drawArrays(G.TRIANGLES, 0, 3);
                P.drawn |= bit;
                n++;
            }
        }
        if (withKids && !maskPrimed) {
            maskPrimed = true;
            const U = (maskU);
            G.colorMask(false, false, false, false);
            G.stencilMask(0xff);
            G.useProgram(maskP);
            G.uniformMatrix3fv(U.uM, false, UNIT9);
            G.uniform2f(U.uRes, W, H);
            G.stencilOp(G.KEEP, G.KEEP, G.REPLACE);
            G.stencilFunc(G.ALWAYS, 2, 0xff);
            G.drawArrays(G.TRIANGLES, 0, 3);
            G.stencilOp(G.KEEP, G.KEEP, G.KEEP);
            G.stencilMask(0);
            G.colorMask(true, true, true, true);
            lastProg = null;
            stencilClean = false;
            maskOf = null;
        }
        scissor(null);
        stencil(false);
        G.clearColor(0, 0, 0, 0);
        wipe();
        G.bindVertexArray(null);
        lastProg = null;
        lastAdd = null;
        return n;
    }
    let maskPrimed = false;
    const PRIME_M = ([1, 0, 0, 1, 0, 0]);
    const PRIME_U = ({});
    function preload(src) {
        if (lost || G.isContextLost())
            return;
        fixed.add(src);
        texOf(src);
    }
    const meter = { on: false, calls: 0, verts: 0, px: 0, masks: 0, firsts: 0, self: 0, mats: {}, tags: {} };
    function meterReset() {
        meter.calls = 0;
        meter.verts = 0;
        meter.px = 0;
        meter.masks = 0;
        meter.firsts = 0;
        meter.self = 0;
        meter.mats = {};
        meter.tags = {};
    }
    function meterCount(r, calls) {
        var _a, _b;
        const px = calls ? areaOf(r) : 0;
        meter.calls += calls;
        meter.verts += r.count * calls;
        meter.px += px;
        meter.mats[r.prog] = ((_a = meter.mats[r.prog]) !== null && _a !== void 0 ? _a : 0) + px;
        meter.tags[r.tag] = ((_b = meter.tags[r.tag]) !== null && _b !== void 0 ? _b : 0) + px;
    }
    function areaOf(r) {
        const M = r.M;
        const got = r.clip ? plans.get(r.clip) : undefined;
        const p = got && got.M === M ? got : null;
        let bx0 = 0;
        let by0 = 0;
        let bx1 = W;
        let by1 = H;
        if (p && TUNE.scissor) {
            bx0 = (p.x0 * W) / cv.width;
            bx1 = (p.x1 * W) / cv.width;
            by0 = (p.y0 * H) / cv.height;
            by1 = (p.y1 * H) / cv.height;
            if (bx1 <= bx0 || by1 <= by0)
                return 0;
        }
        const holes = p && p.first >= 0 && TUNE.kids && maskU ? p.holes : null;
        const boxes = p ? p.boxes : [];
        const bw = bx1 - bx0;
        const bh = by1 - by0;
        let sum = 0;
        for (let i = r.first, e = r.first + r.count; i + 2 < e; i += 3) {
            const a = i * FV;
            const b = a + FV;
            const c = b + FV;
            const x0 = M[0] * buf[a] + M[2] * buf[a + 1] + M[4] - bx0;
            const y0 = M[1] * buf[a] + M[3] * buf[a + 1] + M[5] - by0;
            const x1 = M[0] * buf[b] + M[2] * buf[b + 1] + M[4] - bx0;
            const y1 = M[1] * buf[b] + M[3] * buf[b + 1] + M[5] - by0;
            const x2 = M[0] * buf[c] + M[2] * buf[c + 1] + M[4] - bx0;
            const y2 = M[1] * buf[c] + M[3] * buf[c + 1] + M[5] - by0;
            const s = triInside(x0, y0, x1, y1, x2, y2, bw, bh);
            if (!s)
                continue;
            sum += s;
            if (!holes)
                continue;
            const minX = Math.max(0, Math.min(x0, x1, x2));
            const maxX = Math.min(bw, Math.max(x0, x1, x2));
            const minY = Math.max(0, Math.min(y0, y1, y2));
            const maxY = Math.min(bh, Math.max(y0, y1, y2));
            let tri = null;
            for (let k = 0; k < holes.length; k++) {
                const h = holes[k];
                const hb = boxes[k];
                if (hb[2] - bx0 <= minX || hb[0] - bx0 >= maxX || hb[3] - by0 <= minY || hb[1] - by0 >= maxY)
                    continue;
                if (!tri) {
                    tri = [x0 + bx0, y0 + by0, x1 + bx0, y1 + by0, x2 + bx0, y2 + by0];
                    tri = cutPoly(cutPoly(cutPoly(cutPoly(tri, 1, 0, -bx0), -1, 0, bx1), 0, 1, -by0), 0, -1, by1);
                }
                if (tri.length >= 6)
                    sum -= polyArea(polyInside(tri, h));
            }
        }
        return Math.max(0, sum) * dpr * dpr;
    }
    const one = new Uint8Array(4);
    function sync() {
        G.readPixels(0, 0, 1, 1, G.RGBA, G.UNSIGNED_BYTE, one);
    }
    function timeOf(fn, ms, batch, max) {
        sync();
        let n = 0;
        const t0 = performance.now();
        let t = t0;
        do {
            for (let i = 0; i < batch; i++)
                fn();
            sync();
            n += batch;
            t = performance.now();
        } while (t - t0 < ms && n < max);
        return (t - t0) / n;
    }
    function profile(o = {}) {
        var _a;
        const list = [];
        if (lost || G.isContextLost() || !nv)
            return { frame: 0, blank: 0, unit: 0, runs: list };
        const ms = (_a = o.ms) !== null && _a !== void 0 ? _a : 12;
        const live = runs.filter((r) => r.count && !(hideReal && reals.has(r.prog)));
        G.viewport(0, 0, cv.width, cv.height);
        G.clearColor(0, 0, 0, 0);
        G.bindVertexArray(vao);
        G.bindBuffer(G.ARRAY_BUFFER, vbo);
        G.enable(G.BLEND);
        const all = () => {
            wipe();
            lastProg = null;
            lastAdd = null;
            for (const r of live)
                drawRun(r);
        };
        all();
        const blank = timeOf(wipe, ms, 1, 64);
        const frame = timeOf(all, ms * 2, 1, 32);
        if (o.runs !== false) {
            const each = o.budget ? Math.max(1.5, Math.min(ms, o.budget / Math.max(1, live.length))) : ms;
            for (const r of live) {
                wipe();
                lastProg = null;
                lastAdd = null;
                drawRun(r);
                const draw = () => drawRun(r);
                const B = 4;
                const per = timeOf(draw, each, B, 256);
                list.push({ prog: r.prog, tag: r.tag, add: r.add, px: areaOf(r), verts: r.count, ms: Math.max(0, per - blank / B) });
            }
        }
        room(6);
        const first = nv;
        const fill = { prog: 'ink', add: true, M: [1, 0, 0, 1, 0, 0], clip: null, u: null, first, count: 0, tex: null, tag: '' };
        const keep = cur;
        cur = fill;
        for (const [x, y] of [[0, 0], [W, 0], [W, H], [0, 0], [W, H], [0, H]])
            vert(x, y, WHITE, 0.5, 0, 0, 0, 0, 0, 0);
        cur = keep;
        nv = first;
        G.bufferData(G.ARRAY_BUFFER, buf.subarray(0, (first + 6) * FV), G.STREAM_DRAW);
        wipe();
        lastProg = null;
        lastAdd = null;
        drawRun(fill);
        const unit = Math.max(0, timeOf(() => drawRun(fill), ms, 4, 256) - blank / 4);
        all();
        rest();
        return { frame, blank, unit, runs: list };
    }
    function once() {
        if (lost || G.isContextLost() || !nv)
            return 0;
        const live = runs.filter((r) => r.count && !(hideReal && reals.has(r.prog)));
        G.viewport(0, 0, cv.width, cv.height);
        G.clearColor(0, 0, 0, 0);
        G.bindVertexArray(vao);
        G.bindBuffer(G.ARRAY_BUFFER, vbo);
        G.enable(G.BLEND);
        const t0 = performance.now();
        wipe();
        lastProg = null;
        lastAdd = null;
        for (const r of live)
            drawRun(r);
        sync();
        const ms = performance.now() - t0;
        rest();
        return ms;
    }
    function clear() {
        if (lost || G.isContextLost())
            return;
        G.viewport(0, 0, cv.width, cv.height);
        G.clearColor(0, 0, 0, 0);
        G.clear(G.COLOR_BUFFER_BIT);
    }
    function read() {
        const w = cv.width;
        const h = cv.height;
        const px = new Uint8Array(w * h * 4);
        G.readPixels(0, 0, w, h, G.RGBA, G.UNSIGNED_BYTE, px);
        const out = new Uint8ClampedArray(w * h * 4);
        for (let y = 0; y < h; y++) {
            const src = (h - 1 - y) * w * 4;
            const dst = y * w * 4;
            for (let x = 0; x < w * 4; x += 4) {
                const a = px[src + x + 3];
                out[dst + x + 3] = a;
                if (a) {
                    out[dst + x] = Math.min(255, (px[src + x] * 255) / a);
                    out[dst + x + 1] = Math.min(255, (px[src + x + 1] * 255) / a);
                    out[dst + x + 2] = Math.min(255, (px[src + x + 2] * 255) / a);
                }
            }
        }
        return { w, h, data: out };
    }
    return {
        canvas: cv,
        pen,
        define,
        begin,
        item,
        end,
        clear,
        read,
        meter,
        profile,
        once,
        sync() {
            if (!lost && !G.isContextLost())
                sync();
        },
        get gpu() {
            return lost || G.isContextLost() ? '' : renderer();
        },
        soft,
        get lost() {
            return lost || G.isContextLost();
        },
        prime,
        preload,
        warm(name) {
            if (!lost)
                start(name);
        },
        settled(name, force = false) {
            if (lost || G.isContextLost())
                return true;
            const got = start(name);
            if (got.u)
                return true;
            if (PCS && !G.getProgramParameter(got.p, PCS.COMPLETION_STATUS_KHR))
                return false;
            if (!PCS && !force)
                return false;
            try {
                program(name);
            }
            catch (_a) {
            }
            return true;
        },
        get hideReal() {
            return hideReal;
        },
        set hideReal(v) {
            hideReal = v;
        },
    };
}
