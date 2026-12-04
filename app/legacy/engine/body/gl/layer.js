// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/gl/layer.js
import { LIGHT_MIN, MAX_SPOTS } from './kit.js';
const MAX_KIDS = 16;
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
        gl = (cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false }));
    }
    catch (_a) {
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
    const UNIFORMS = ['uM', 'uRes', 'uClip', 'uBody', 'uBodyR', 'uKidN', 'uKidA', 'uKidB', 'uKidR', 'uFrame', 'uT', 'uA', 'uB', 'uC', 'uD', 'uK1', 'uK2', 'uK3', 'uS', 'uS2', 'uSN', 'uTex'];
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
        got = { p, u: null, fs };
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
    function quad4(P, UV, c, a, k, k1, k2, k3) {
        room(6);
        for (const j of [0, 1, 2, 0, 2, 3])
            vert(P[j * 2], P[j * 2 + 1], c, a, UV[j * 2], UV[j * 2 + 1], k, k1, k2, k3);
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
            const P = [];
            for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]])
                P.push(x + u * ex * cs - v * ey * sn, y + u * ex * sn + v * ey * cs);
            quad4(P, [-1, -1, 1, -1, 1, 1, -1, 1], c, a, 1, cc, 0, 0);
        },
        ring(x, y, R, w, c, a, soft = 0) {
            if (R <= 0 || a <= 0.001)
                return;
            light(c);
            run('ink', null);
            const hw = w / 2 + aa;
            const ext = R + hw;
            const core = (w / 2 / hw) * (1 - soft);
            quad4([x - ext, y - ext, x + ext, y - ext, x + ext, y + ext, x - ext, y + ext], [-1, -1, 1, -1, 1, 1, -1, 1], c, a, 2, core, R / ext, hw / ext);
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
            for (const [i, s] of [[0, -1], [n - 1, 1]]) {
                const a0 = aN ? (a) : (a)[i];
                if (a0 <= 0.001)
                    continue;
                const k = s < 0 ? 1 : n - 2;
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
                quad4([x + px, y + py, x + px + dx * h, y + py + dy * h, x - px + dx * h, y - py + dy * h, x - px, y - py], [0, 1, 1, 1, 1, -1, 0, -1], c, a0, 1, cc, 0, 0);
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
                    const pi0 = [cx + (rim[i * 2] - cx) * t0, cy + (rim[i * 2 + 1] - cy) * t0];
                    const pj0 = [cx + (rim[j * 2] - cx) * t0, cy + (rim[j * 2 + 1] - cy) * t0];
                    const pi1 = [cx + (rim[i * 2] - cx) * t1, cy + (rim[i * 2 + 1] - cy) * t1];
                    const pj1 = [cx + (rim[j * 2] - cx) * t1, cy + (rim[j * 2 + 1] - cy) * t1];
                    room(6);
                    vert(pi0[0], pi0[1], A0.c, A0.a, 0, 0, 0, 0, 0, 0);
                    vert(pi1[0], pi1[1], A1.c, A1.a, 0, 0, 0, 0, 0, 0);
                    vert(pj1[0], pj1[1], A1.c, A1.a, 0, 0, 0, 0, 0, 0);
                    if (t0 > 0) {
                        vert(pi0[0], pi0[1], A0.c, A0.a, 0, 0, 0, 0, 0, 0);
                        vert(pj1[0], pj1[1], A1.c, A1.a, 0, 0, 0, 0, 0, 0);
                        vert(pj0[0], pj0[1], A0.c, A0.a, 0, 0, 0, 0, 0, 0);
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
            quad4([x, y, x + w, y, x + w, y + h, x, y + h], [0, 0, 1, 0, 1, 1, 0, 1], tint, a, 0, amount, 0, 0);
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
                for (const c of [u.k1, u.k2, u.k3])
                    if (c)
                        light(c);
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
            for (const k of [u.k1, u.k2, u.k3])
                if (k)
                    light(k);
            if (!ready(name))
                return;
            run(name, u);
            quad4(P, P, WHITE, 1, 0, 0, 0, 0);
            cur = null;
        },
        mat(name, x, y, w, h, u, tex = null) {
            if (w <= 0 || h <= 0)
                return;
            for (const k of [u.k1, u.k2, u.k3])
                if (k)
                    light(k);
            if (!ready(name))
                return;
            if (tex)
                fixed.add(tex);
            run(name, u, tex);
            quad4([x, y, x + w, y, x + w, y + h, x, y + h], [x, y, x + w, y, x + w, y + h, x, y + h], WHITE, 1, 0, 0, 0, 0);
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
    let lastProg = null;
    function setup(r) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s;
        const P = program(r.prog);
        if (lastProg !== r.prog) {
            G.useProgram(P.p);
            lastProg = r.prog;
        }
        const U = P.u;
        if (r.add)
            G.blendFunc(G.ONE, G.ONE);
        else
            G.blendFunc(G.ONE, G.ONE_MINUS_SRC_ALPHA);
        const M = r.M;
        G.uniformMatrix3fv(U.uM, false, [M[0], M[1], 0, M[2], M[3], 0, M[4], M[5], 1]);
        G.uniform2f(U.uRes, W, H);
        G.uniform4f(U.uFrame, W, H, frameR, 1 / dpr);
        const c = r.clip;
        G.uniform1i(U.uClip, c ? 1 : 0);
        if (c) {
            G.uniform4f(U.uBody, c.rect.x, c.rect.y, c.rect.w, c.rect.h);
            G.uniform1f(U.uBodyR, c.r);
            const n = Math.min(MAX_KIDS, c.kids.length);
            for (let i = 0; i < n; i++) {
                const k = c.kids[i];
                KA.set([k.inv[0], k.inv[1], k.inv[2], k.inv[3]], i * 4);
                KB.set([k.inv[4], k.inv[5], k.r, 0], i * 4);
                KR.set([k.rect.x, k.rect.y, k.rect.w, k.rect.h], i * 4);
            }
            G.uniform1i(U.uKidN, n);
            if (n) {
                G.uniform4fv(U.uKidA, KA);
                G.uniform4fv(U.uKidB, KB);
                G.uniform4fv(U.uKidR, KR);
            }
        }
        else
            G.uniform1i(U.uKidN, 0);
        const u = r.u;
        if (u) {
            G.uniform1f(U.uT, (_a = u.t) !== null && _a !== void 0 ? _a : 0);
            for (const [key, loc] of ([['a', 'uA'], ['b', 'uB'], ['c', 'uC'], ['d', 'uD']])) {
                const v = (_b = u[key]) !== null && _b !== void 0 ? _b : [0, 0, 0, 0];
                G.uniform4f(U[loc], (_c = v[0]) !== null && _c !== void 0 ? _c : 0, (_d = v[1]) !== null && _d !== void 0 ? _d : 0, (_e = v[2]) !== null && _e !== void 0 ? _e : 0, (_f = v[3]) !== null && _f !== void 0 ? _f : 0);
            }
            for (const [key, loc] of ([['k1', 'uK1'], ['k2', 'uK2'], ['k3', 'uK3']])) {
                const v = (_g = u[key]) !== null && _g !== void 0 ? _g : [255, 255, 255];
                G.uniform3f(U[loc], v[0] / 255, v[1] / 255, v[2] / 255);
            }
            const s = (_h = u.s) !== null && _h !== void 0 ? _h : [];
            const n = Math.min(MAX_SPOTS, s.length);
            SA.fill(0);
            SB.fill(0);
            for (let i = 0; i < n; i++) {
                SA.set([(_j = s[i][0]) !== null && _j !== void 0 ? _j : 0, (_k = s[i][1]) !== null && _k !== void 0 ? _k : 0, (_l = s[i][2]) !== null && _l !== void 0 ? _l : 0, (_m = s[i][3]) !== null && _m !== void 0 ? _m : 0], i * 4);
                const s2 = (_o = u.s2) === null || _o === void 0 ? void 0 : _o[i];
                if (s2)
                    SB.set([(_p = s2[0]) !== null && _p !== void 0 ? _p : 0, (_q = s2[1]) !== null && _q !== void 0 ? _q : 0, (_r = s2[2]) !== null && _r !== void 0 ? _r : 0, (_s = s2[3]) !== null && _s !== void 0 ? _s : 0], i * 4);
            }
            G.uniform1i(U.uSN, n);
            G.uniform4fv(U.uS, SA);
            G.uniform4fv(U.uS2, SB);
        }
        if (r.tex) {
            texOf(r.tex);
            G.uniform1i(U.uTex, 0);
        }
    }
    function end() {
        if (lost || G.isContextLost())
            return;
        G.viewport(0, 0, cv.width, cv.height);
        G.clearColor(0, 0, 0, 0);
        G.clear(G.COLOR_BUFFER_BIT);
        if (meter.on)
            meterReset();
        if (!nv)
            return;
        frameNo++;
        G.bindVertexArray(vao);
        G.bindBuffer(G.ARRAY_BUFFER, vbo);
        G.bufferData(G.ARRAY_BUFFER, buf.subarray(0, nv * FV), G.STREAM_DRAW);
        G.enable(G.BLEND);
        lastProg = null;
        for (const r of runs) {
            if (!r.count)
                continue;
            if (hideReal && reals.has(r.prog))
                continue;
            setup(r);
            G.drawArrays(G.TRIANGLES, r.first, r.count);
            if (meter.on)
                meterCount(r);
        }
        G.bindVertexArray(null);
    }
    const meter = { on: false, calls: 0, verts: 0, px: 0, mats: {}, tags: {} };
    function meterReset() {
        meter.calls = 0;
        meter.verts = 0;
        meter.px = 0;
        meter.mats = {};
        meter.tags = {};
    }
    function meterCount(r) {
        var _a, _b;
        const px = areaOf(r);
        meter.calls++;
        meter.verts += r.count;
        meter.px += px;
        meter.mats[r.prog] = ((_a = meter.mats[r.prog]) !== null && _a !== void 0 ? _a : 0) + px;
        meter.tags[r.tag] = ((_b = meter.tags[r.tag]) !== null && _b !== void 0 ? _b : 0) + px;
    }
    function areaOf(r) {
        const M = r.M;
        let sum = 0;
        for (let i = r.first, e = r.first + r.count; i + 2 < e; i += 3) {
            const a = i * FV;
            const b = a + FV;
            const c = b + FV;
            sum += triInside(M[0] * buf[a] + M[2] * buf[a + 1] + M[4], M[1] * buf[a] + M[3] * buf[a + 1] + M[5], M[0] * buf[b] + M[2] * buf[b + 1] + M[4], M[1] * buf[b] + M[3] * buf[b + 1] + M[5], M[0] * buf[c] + M[2] * buf[c + 1] + M[4], M[1] * buf[c] + M[3] * buf[c + 1] + M[5], W, H);
        }
        return sum * dpr * dpr;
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
            G.clear(G.COLOR_BUFFER_BIT);
            lastProg = null;
            for (const r of live) {
                setup(r);
                G.drawArrays(G.TRIANGLES, r.first, r.count);
            }
        };
        all();
        const blank = timeOf(() => G.clear(G.COLOR_BUFFER_BIT), ms, 1, 64);
        const frame = timeOf(all, ms * 2, 1, 32);
        if (o.runs !== false) {
            const each = o.budget ? Math.max(1.5, Math.min(ms, o.budget / Math.max(1, live.length))) : ms;
            for (const r of live) {
                G.clear(G.COLOR_BUFFER_BIT);
                lastProg = null;
                setup(r);
                const draw = () => G.drawArrays(G.TRIANGLES, r.first, r.count);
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
        G.clear(G.COLOR_BUFFER_BIT);
        lastProg = null;
        setup(fill);
        const unit = Math.max(0, timeOf(() => G.drawArrays(G.TRIANGLES, first, 6), ms, 4, 256) - blank / 4);
        all();
        G.bindVertexArray(null);
        return { frame, blank, unit, runs: list };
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
        sync() {
            if (!lost && !G.isContextLost())
                sync();
        },
        get gpu() {
            const ext = G.getExtension('WEBGL_debug_renderer_info');
            return String((ext && G.getParameter(ext.UNMASKED_RENDERER_WEBGL)) || G.getParameter(G.RENDERER) || '');
        },
        get lost() {
            return lost || G.isContextLost();
        },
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
