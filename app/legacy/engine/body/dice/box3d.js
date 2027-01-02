// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/dice/box3d.js
import { SHAPES, shapeFor, splitD100 } from './shapes.js';
import { Planner, plan as planFlight, poseAt, quatToMat, matToQuat, matMul, axisAngle, downFace, DT, REC } from './sim.js';
import { DEFAULT_PALETTE } from './draw.js';
import { rollDie } from '../../core/dice.js';
const FPS = 1 / (DT * REC);
const HAND_Z = 44;
const INK_S = 0.14;
const PRE = 0.09;
const GRAV = 5200;
const TOSS_R = 0.75;
const TOSS_MIN = 28;
const AIR_ROOM = 0.6;
const DUST_J = 380;
const DUST_MAX = 96;
const HEFT = {
    d20: { shake: 1, dust: 1 },
    d12: { shake: 0.75, dust: 0.8 },
    d10: { shake: 0.5, dust: 0.6 },
    d10t: { shake: 0.5, dust: 0.6 },
    d10u: { shake: 0.5, dust: 0.6 },
    d8: { shake: 0.3, dust: 0.45 },
    d6: { shake: 0, dust: 0.33 },
    d4: { shake: 0, dust: 0 },
};
const PLAIN = { lit: DEFAULT_PALETTE.lit, ink: DEFAULT_PALETTE.ink, rim: [245, 222, 171], mat: 0, font: DEFAULT_PALETTE.font };
export function createTray3d(canvas, opts = {}) {
    var _a, _b, _c;
    let look = PLAIN;
    const gl = (canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true }));
    if (!gl)
        throw new Error('Нет WebGL2');
    const rand = (_a = opts.rand) !== null && _a !== void 0 ? _a : Math.random;
    const roll = (_b = opts.roll) !== null && _b !== void 0 ? _b : ((n) => rollDie(n));
    let tiltDeg = (_c = opts.tilt) !== null && _c !== void 0 ? _c : 0;
    let H = 40;
    let W = 0;
    let Hh = 0;
    let dpr = 1;
    const A = { x0: 0, y0: 0, x1: 0, y1: 0 };
    const VS = `#version 300 es
  layout(location=0) in vec3 aPos;
  layout(location=1) in vec3 aNor;
  layout(location=2) in vec2 aUv;
  layout(location=3) in float aEdge;
  uniform mat4 uVP; uniform mat4 uModel; uniform mat4 uLVP; uniform mat3 uNM;
  out vec3 vW; out vec3 vN; out vec2 vUv; out vec4 vL; out float vE; out vec3 vO;
  void main(){
    vO = aPos;
    vec4 w = uModel * vec4(aPos,1.0);
    vW = w.xyz; vN = normalize(uNM * aNor); vUv = aUv; vE = aEdge;
    vL = uLVP * w;
    gl_Position = uVP * w;
  }`;
    const FS = `#version 300 es
  precision highp float;
  precision highp sampler2DShadow;
  in vec3 vW; in vec3 vN; in vec2 vUv; in vec4 vL; in float vE; in vec3 vO;
  uniform vec3 uSkA; uniform vec3 uSkB; uniform vec4 uSk; // вещество на кубике (skin): корка, жар, (сколько, сколько жара, рисунок, время)
  uniform sampler2D uTex; uniform sampler2DShadow uShadow;
  uniform int uMode; uniform vec3 uLight; uniform vec3 uEye; uniform vec3 uBase; uniform vec3 uInk;
  uniform vec4 uRim; uniform mat3 uNM; // камень скина (look): металл рёбер и сам рисунок (w: 0 — аметист «Огранки», 1 — болотное стекло, 2 — осколок камня)
  uniform float uTexel; uniform float uShade; uniform highp sampler2D uDepth; uniform float uSoft; uniform float uInkA;
  out vec4 o;
  float h31(vec3 p){ p = fract(p * vec3(0.1031, 0.11369, 0.13787)); p += dot(p, p.yzx + 19.19); return fract((p.x + p.y) * p.z); }
  float ns(vec3 x){
    vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  // вещество заклинания на гранях: 1 — корка с раскалёнными швами, 2 — налёт пятнами, 3 — иней от рёбер, 4 — бегущие прожилки, 5 — свет изнутри
  vec3 skin(vec3 col, float edge, float lit){
    float k = uSk.x; float g = uSk.y; float t = uSk.w;
    vec3 p = mat3(0.36, 0.48, -0.8, -0.8, 0.6, 0.0, 0.48, 0.64, 0.6) * vO * 2.6 + 0.37; // повёрнуто: плоская грань не совпадает с клетками шума
    float n = ns(p + 3.1) * 0.62 + ns(p * 2.3 + 9.7) * 0.38;
    float w = 0.0; vec3 base = col;
    if (uSk.z < 1.5) { w = 1.0; base = uSkA * (0.45 + 0.6 * lit) * (0.75 + 0.5 * n); float r = 1.0 - abs(2.0 * n - 1.0); g *= smoothstep(0.80, 0.98, r) * 1.25 + smoothstep(0.62, 0.92, r) * 0.35 + edge * 0.35; }
    else if (uSk.z < 2.5) { w = smoothstep(0.62 - k * 0.42, 0.72 - k * 0.36, n); base = uSkA * (0.5 + 0.7 * lit); g *= w * (0.25 + 0.75 * smoothstep(0.55, 0.8, n)); }
    else if (uSk.z < 3.5) { float e = 1.0 - smoothstep(0.0, 0.55, vE); w = clamp(e * 1.1 + smoothstep(0.42, 0.75, ns(p * 4.0)) * 0.55, 0.0, 1.0); base = uSkA * (0.55 + 0.6 * lit); g *= w * smoothstep(0.6, 0.85, ns(p * 7.0)); }
    else if (uSk.z < 4.5) { w = 0.45; base = uSkA * (0.4 + 0.7 * lit); float a = ns(p * 1.5 + vec3(t * 2.7, -t * 1.9, t)); float r = 1.0 - abs(2.0 * a - 1.0); g *= smoothstep(0.90, 0.995, r) * 1.3 + smoothstep(0.75, 0.97, r) * 0.22 + edge * 0.3; }
    else { w = 0.7; base = mix(col, uSkA * (0.55 + 0.6 * lit), 0.85); g *= 0.35 + edge * 0.9 + 0.25 * n; }
    return mix(col, base, w * k) + uSkB * g;
  }
  // болотное стекло («Карнавал»): туман и светлячки ВНУТРИ кубика, поэтому при вращении они смещаются за гранью, а не
  // едут вместе с ней; рёбра и уголки из латуни. Сами собой не мигают: всё движение от вращения кубика.
  vec3 bog(vec3 N, vec3 V, vec3 Hv, float d, float sh, out float metal){
    vec3 Vo = normalize(transpose(uNM) * V);
    vec3 q = vO - Vo * 0.42;
    float fog = ns(q * 2.1 + 1.7) * 0.6 + ns(q * 4.6 + 5.2) * 0.4;
    float lum = dot(uBase, vec3(0.3, 0.6, 0.1));
    vec3 col = uBase * mix(mix(0.30, 0.80, smoothstep(0.34, 0.5, lum)), 1.35, smoothstep(0.36, 0.80, fog));
    // к середине грани стекло толще и темнее: там стоит цифра
    if (lum < 0.4) col *= 1.0 - 0.46 * smoothstep(0.06, 0.24, vE);
    col *= 0.55 + 0.55 * d * mix(0.4, 1.0, sh);
    vec3 P[5] = vec3[5](vec3(0.30, 0.22, 0.18), vec3(-0.34, 0.10, -0.24), vec3(0.06, -0.40, 0.20), vec3(-0.12, 0.26, 0.40), vec3(0.20, -0.08, -0.42));
    float g = 0.0;
    for (int i = 0; i < 5; i++) { vec3 a = P[i] - vO; float s = length(cross(a, Vo)); g += (exp(-s * s * 420.0) * 0.9 + exp(-s * s * 40.0) * 0.22) * step(0.0, -dot(a, Vo)); }
    col += vec3(1.0, 0.84, 0.42) * g * 0.75;
    col += vec3(0.8, 1.0, 0.92) * (pow(max(dot(N, Hv), 0.0), 70.0) * 0.5 * sh + pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.16);
    // латунь: выпуклое ребро, тонкая нитка внутри грани, уголки с бусиной
    float fw = fwidth(vE) + 1e-4, L = vUv.y;
    float c = min(length(vec2(vUv.x, vE)), length(vec2(L - vUv.x, vE)));
    float R = min(0.2, L * 0.24), rim = 0.042;
    float side = 1.0 - smoothstep(rim - fw, rim + fw, vE);
    float cap = 1.0 - smoothstep(R - fw, R + fw, c + 0.035 * sin(atan(vE, abs(vUv.x - step(L * 0.5, vUv.x) * L)) * 6.0));
    float line = (1.0 - smoothstep(0.006, 0.006 + fw * 1.4, abs(vE - 0.080))) * 0.75;
    float round_ = mix(sqrt(max(0.0, 1.0 - pow(vE / rim - 0.35, 2.0) * 1.2)), 0.72 + 0.28 * sin(c / R * 9.0), cap * (1.0 - side));
    metal = max(max(side, cap), line);
    vec3 br = uRim.rgb * (0.24 + 0.74 * d * mix(0.45, 1.0, sh)) * (0.58 + 0.5 * round_) + vec3(1.0, 0.92, 0.7) * pow(max(dot(N, Hv), 0.0), 26.0) * 0.30 * sh;
    // металл лежит на стекле: по его краю тонкая тень
    col *= 1.0 - 0.45 * (1.0 - smoothstep(rim, rim + 0.03, vE)) - 0.4 * (1.0 - smoothstep(R, R + 0.035, c));
    return mix(max(col, 0.0), br, metal);
  }
  // осколок («Чародей»): тёмный сколотый камень, а свет идёт ИЗНУТРИ через трещины: они лежат в глубине, поэтому при
  // вращении сдвигаются за гранью. Сами собой не мигают: всё движение от вращения кубика.
  vec3 stone(vec3 N, vec3 V, vec3 Hv, float d, float sh){
    vec3 Vo = normalize(transpose(uNM) * V); float l = d * mix(0.35, 1.0, sh), lum = dot(uBase, vec3(0.3, 0.6, 0.1));
    vec3 p = mat3(0.36, 0.48, -0.8, -0.8, 0.6, 0.0, 0.48, 0.64, 0.6) * vO;
    float n = ns(p * 5.0 + 2.3) * 0.6 + ns(p * 13.0 + 7.1) * 0.4, fw = fwidth(vE) + 1e-4;
    // сколы: широкая фаска неровной ширины, у каждой своя светлота
    float w = 0.050 + 0.055 * ns(p * 7.0 + 4.0), bev = 1.0 - smoothstep(w - fw, w + fw, vE);
    vec3 col = mix(vec3(0.125, 0.142, 0.225), vec3(0.195, 0.218, 0.325), n) * (0.50 + 0.95 * l);
    col = mix(col, vec3(0.34, 0.38, 0.55) * (0.30 + 0.95 * l) * (0.66 + 0.55 * ns(p * 9.0)), bev);
    col += vec3(0.72, 0.77, 1.0) * (1.0 - smoothstep(0.0, 0.012 + fw, vE)) * (0.25 + 0.5 * l);
    // трещины: от рёбер к середине гаснут, под цифрой камень целый
    vec3 q = p - (mat3(0.36, 0.48, -0.8, -0.8, 0.6, 0.0, 0.48, 0.64, 0.6) * Vo) * 0.10; float a = ns(q * 1.55 + 11.3) * 0.78 + ns(q * 5.1 + 3.9) * 0.22, r = abs(2.0 * a - 1.0), cw = fwidth(r) + 1e-4;
    float near = 1.0 - smoothstep(0.08, 0.24, vE), c = (1.0 - smoothstep(0.010, 0.010 + cw * 1.3, r)) * near, halo = pow(1.0 - smoothstep(0.0, 0.15, r), 2.0) * near;
    vec3 g = uBase * mix(1.35, 1.0, smoothstep(0.30, 0.6, lum));
    col += g * halo * 0.42 + (g * 0.55 + 0.16) * c;
    return col + vec3(0.85, 0.88, 1.0) * pow(max(dot(N, Hv), 0.0), 34.0) * 0.16 * sh * (0.4 + n);
  }
  float shadow(){
    vec3 p = vL.xyz / vL.w * 0.5 + 0.5;
    if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0) return 1.0;
    float s = 0.0;
    for (int i=-1;i<=1;i++) for (int j=-1;j<=1;j++)
      s += texture(uShadow, vec3(p.xy + vec2(float(i),float(j))*uTexel*1.3, p.z - 0.0012));
    return s / 9.0;
  }
  // тень на листе: лампа широкая, поэтому край тем мягче, чем выше кубик над листом (Алексей 2026-12-26: чёрное пятно
  // с резким краем поверх плиток некрасиво). Сначала узнаём, высоко ли то, что заслоняет, потом размываем на столько.
  float softShadow(){
    vec3 p = vL.xyz / vL.w * 0.5 + 0.5;
    float n = 0.0, gap = 0.0;
    for (int i = 0; i < 12; i++) {
      float a = float(i) * 2.39996;
      float h = p.z - textureLod(uDepth, p.xy + vec2(cos(a), sin(a)) * sqrt((float(i) + 0.5) / 12.0) * uSoft, 0.0).r;
      if (h > 0.0012) { n += 1.0; gap += h; }
    }
    if (n < 0.5) return 1.0;
    float w = clamp(gap / n * 0.9, uTexel * 2.0, uSoft);
    float s = 0.0;
    for (int i = 0; i < 24; i++) {
      float a = float(i) * 2.39996;
      s += step(p.z - 0.0012, textureLod(uDepth, p.xy + vec2(cos(a), sin(a)) * sqrt((float(i) + 0.5) / 24.0) * w, 0.0).r);
    }
    return s / 24.0;
  }
  void main(){
    vec3 N = normalize(vN);
    float d = max(dot(N, uLight), 0.0);
    float sh = uMode == 4 ? softShadow() : shadow();
    vec3 V = normalize(uEye - vW);
    vec3 Hv = normalize(uLight + V);
    if (uMode == 1) {
      // кубик: аметистовое стекло, светлые тонкие рёбра ловят свет
      float fw = fwidth(vE);
      float edge = 1.0 - smoothstep(0.035, 0.035 + fw * 1.5, vE);
      vec3 base = uBase;
      vec3 amb = vec3(0.42, 0.40, 0.48);
      vec3 col = base * (amb + vec3(1.0, 0.94, 0.84) * d * mix(0.35, 1.0, sh) * 0.85);
      float fr = pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.18;
      float sp = pow(max(dot(N, Hv), 0.0), 60.0) * 0.55 * sh;
      col += vec3(1.0, 0.94, 0.84) * sp + vec3(0.85, 0.78, 1.0) * fr;
      col = mix(col, vec3(0.96, 0.87, 0.67) * (0.55 + 0.5 * d * mix(0.5, 1.0, sh)), edge * 0.6);
      if (uRim.w > 1.5) { col = stone(N, V, Hv, d, sh); edge = 0.0; }
      else if (uRim.w > 0.5) col = bog(N, V, Hv, d, sh, edge);
      if (uSk.x > 0.0) col = skin(col, edge, d * mix(0.35, 1.0, sh));
      o = vec4(col, 1.0);
    } else if (uMode == 2) {
      // цифры: золотая краска на грани
      float a = texture(uTex, vUv).r;
      if (a < 0.02) discard;
      vec3 col = uInk * (0.62 + 0.45 * d * mix(0.45, 1.0, sh));
      col += vec3(1.0, 0.95, 0.85) * pow(max(dot(N, Hv), 0.0), 40.0) * 0.4 * sh;
      o = vec4(col, a * uInkA);
    } else {
      // самой поверхности не рисуем (она под холстом: затемнённый лист), от кубика на ней только тень
      o = vec4(0.0, 0.0, 0.0, (1.0 - sh) * uShade);
    }
  }`;
    const SVS = `#version 300 es
  layout(location=0) in vec3 aPos;
  uniform mat4 uLVP; uniform mat4 uModel;
  void main(){ gl_Position = uLVP * uModel * vec4(aPos,1.0); }`;
    const SFS = `#version 300 es
  precision mediump float; out vec4 o; void main(){ o = vec4(1.0); }`;
    const DVS = `#version 300 es
  layout(location=0) in vec3 aPos;
  layout(location=1) in vec2 aSA;
  uniform mat4 uVP; uniform float uPx;
  out float vA;
  void main(){ vA = aSA.y; gl_Position = uVP * vec4(aPos,1.0); gl_PointSize = aSA.x * uPx; }`;
    const DFS = `#version 300 es
  precision mediump float;
  in float vA; out vec4 o;
  void main(){
    vec2 q = gl_PointCoord * 2.0 - 1.0;
    float a = (1.0 - smoothstep(0.15, 1.0, dot(q, q))) * vA;
    o = vec4(vec3(0.94, 0.90, 0.83), a);
  }`;
    const dustData = new Float32Array(DUST_MAX * 5);
    const SM = 2048;
    function initGL() {
        const prog = link(gl, VS, FS);
        const dprog = link(gl, DVS, DFS);
        const DU = uniforms(gl, dprog, ['uVP', 'uPx']);
        const dustBuf = gl.createBuffer();
        const dustVao = (gl.createVertexArray());
        gl.bindVertexArray(dustVao);
        gl.bindBuffer(gl.ARRAY_BUFFER, dustBuf);
        gl.bufferData(gl.ARRAY_BUFFER, dustData.byteLength, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
        gl.bindVertexArray(null);
        const sprog = link(gl, SVS, SFS);
        const U = uniforms(gl, prog, ['uVP', 'uModel', 'uLVP', 'uNM', 'uTex', 'uShadow', 'uMode', 'uLight', 'uEye', 'uBase', 'uInk', 'uTexel', 'uShade', 'uDepth', 'uSoft', 'uInkA', 'uSkA', 'uSkB', 'uSk', 'uRim']);
        const SU = uniforms(gl, sprog, ['uLVP', 'uModel']);
        const shTex = (gl.createTexture());
        gl.bindTexture(gl.TEXTURE_2D, shTex);
        gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
        const deep = gl.createSampler();
        gl.samplerParameteri(deep, gl.TEXTURE_COMPARE_MODE, gl.NONE);
        gl.samplerParameteri(deep, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.samplerParameteri(deep, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.samplerParameteri(deep, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.samplerParameteri(deep, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.bindSampler(2, deep);
        const shFb = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, shFb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shTex, 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        return { prog, dprog, DU, dustBuf, dustVao, sprog, U, SU, shTex, shFb, atlas: buildAtlas() };
    }
    let { prog, dprog, DU, dustBuf, dustVao, sprog, U, SU, shTex, shFb, atlas } = initGL();
    const LIGHT = norm([-0.42, -0.5, 1.15]);
    let floorMesh = null;
    function buildFloor() {
        const q = [];
        quad(q, [0, 0, 0], [W, 0, 0], [W, Hh, 0], [0, Hh, 0], [0, 0, 1], [0, 0], [1, 1]);
        floorMesh = mesh(gl, q, floorMesh);
    }
    const dieMesh = new Map();
    function meshFor(s) {
        let m = dieMesh.get(s.id);
        if (m)
            return m;
        const b = [];
        for (const f of s.faces) {
            const c = f.c;
            for (let i = 0; i < f.vi.length; i++) {
                const p = s.v[f.vi[i]];
                const q = s.v[f.vi[(i + 1) % f.vi.length]];
                const ed = Math.hypot(...cross3(sub3(q, p), sub3(c, p))) / Math.hypot(...sub3(q, p));
                const e = sub3(q, p);
                const L = Math.hypot(...e);
                const k = sub3(c, p);
                pushV(b, c, f.n, [(k[0] * e[0] + k[1] * e[1] + k[2] * e[2]) / L, L], ed);
                pushV(b, p, f.n, [0, L], 0);
                pushV(b, q, f.n, [L, L], 0);
            }
        }
        const l = [];
        for (const lab of s.labels) {
            const key = lab.text + (lab.mark ? '_' : '');
            const cell = atlas.cells.get(key);
            if (!cell)
                continue;
            const n = s.faces[lab.face].n;
            const sc = lab.size / 64;
            const h = atlas.half * sc;
            const at = [lab.at[0] + n[0] * 0.004, lab.at[1] + n[1] * 0.004, lab.at[2] + n[2] * 0.004];
            const R = lab.right;
            const D = [-lab.up[0], -lab.up[1], -lab.up[2]];
            const oy = 2 * sc;
            const P = (ux, uy) => [at[0] + R[0] * ux + D[0] * (uy + oy), at[1] + R[1] * ux + D[1] * (uy + oy), at[2] + R[2] * ux + D[2] * (uy + oy)];
            const p00 = P(-h, -h);
            const p10 = P(h, -h);
            const p11 = P(h, h);
            const p01 = P(-h, h);
            pushV(l, p00, n, [cell.u0, cell.v0]);
            pushV(l, p10, n, [cell.u1, cell.v0]);
            pushV(l, p11, n, [cell.u1, cell.v1]);
            pushV(l, p00, n, [cell.u0, cell.v0]);
            pushV(l, p11, n, [cell.u1, cell.v1]);
            pushV(l, p01, n, [cell.u0, cell.v1]);
        }
        m = { body: mesh(gl, b, null), labels: mesh(gl, l, null) };
        dieMesh.set(s.id, m);
        return m;
    }
    function dress(v) {
        const was = look.font;
        look = { ...PLAIN, ...v };
        for (const d of dice)
            d.col = null;
        if (look.font !== was) {
            gl.deleteTexture(atlas.tex);
            gl.deleteFramebuffer(atlas.fb);
            atlas = buildAtlas();
        }
        wake();
    }
    function buildAtlas() {
        const ink = inkSheet(look.font);
        return { tex: inkTex(gl, ink), fb: gl.createFramebuffer(), cells: ink.cells, half: INK_CELL / 4, ok: ink.ok };
    }
    function inkThere() {
        const c = (atlas.cells.get('8'));
        const ink = inkSheet(look.font);
        const n = INK_CELL / 4;
        const px = new Uint8Array(n * n * 4);
        gl.bindFramebuffer(gl.FRAMEBUFFER, atlas.fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, atlas.tex, 2);
        gl.readPixels(Math.round((c.u0 * ink.w) / 4), Math.round((c.v0 * ink.h) / 4), n, n, gl.RGBA, gl.UNSIGNED_BYTE, px);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        for (let i = 0; i < px.length; i += 4)
            if (px[i] > 128)
                return true;
        return false;
    }
    function heal() {
        if (gone || lost)
            return true;
        if (gl.isContextLost()) {
            lost = true;
            return true;
        }
        if (atlas.ok && inkThere())
            return true;
        gl.deleteTexture(atlas.tex);
        gl.deleteFramebuffer(atlas.fb);
        atlas = buildAtlas();
        wake();
        return atlas.ok && inkThere();
    }
    let VP = new Float32Array(16);
    let invVP = new Float32Array(16);
    let LVP = new Float32Array(16);
    let eye = [0, 0, 1];
    function camera() {
        const cx = W / 2;
        const cy = Hh / 2;
        const th = (tiltDeg * Math.PI) / 180;
        const fov = (26 * Math.PI) / 180;
        const aspect = W / Hh;
        const corners = [[0, 0, 0], [W, 0, 0], [W, Hh, 0], [0, Hh, 0]];
        let lo = 100;
        let hi = 20000;
        let best = null;
        for (let it = 0; it < 40; it++) {
            const D = (lo + hi) / 2;
            const e = [cx, cy + Math.sin(th) * D, Math.cos(th) * D];
            const V = mul4(FLIPX, lookAt(e, [cx, cy, 0], [0, -1, 0]));
            const P = perspective(fov, aspect, D * 0.3, D * 2.5);
            const M = mul4(P, V);
            let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
            for (const p of corners) {
                const q = project(M, p);
                x0 = Math.min(x0, q[0]);
                x1 = Math.max(x1, q[0]);
                y0 = Math.min(y0, q[1]);
                y1 = Math.max(y1, q[1]);
            }
            const sx = -(x0 + x1) / 2;
            const sy = -(y0 + y1) / 2;
            let ok = true;
            for (const p of corners) {
                const q = project(M, p);
                if (Math.abs(q[0] + sx) > 0.998 || Math.abs(q[1] + sy) > 0.998)
                    ok = false;
            }
            if (ok) {
                hi = D;
                const Ps = Float32Array.from(P);
                Ps[8] += sx;
                Ps[9] += sy;
                best = { V, P: Ps, e };
            }
            else
                lo = D;
        }
        if (!best)
            return;
        VP = mul4(best.P, best.V);
        invVP = invert4(VP);
        eye = best.e;
        const R = Math.hypot(W, Hh) / 2 + H + 20;
        const le = [cx + LIGHT[0] * 2000, cy + LIGHT[1] * 2000, LIGHT[2] * 2000];
        const LV = lookAt(le, [cx, cy, 0], [0, 0, 1]);
        const LP = ortho(-R, R, -R, R, 2000 - R * 2, 2000 + R * 2);
        LVP = mul4(LP, LV);
    }
    function screenToWorld(sx, sy, z) {
        const nx = (sx / W) * 2 - 1;
        const ny = 1 - (sy / Hh) * 2;
        const a = project(invVP, [nx, ny, -1]);
        const b = project(invVP, [nx, ny, 1]);
        const t = (z - a[2]) / (b[2] - a[2]);
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    }
    function worldToScreen(p) {
        const q = project(VP, p);
        return [((q[0] + 1) / 2) * W, ((1 - q[1]) / 2) * Hh];
    }
    let dice = [];
    const flights = [];
    function r0() {
        var _a, _b;
        return clamp(W * ((_a = opts.size) !== null && _a !== void 0 ? _a : 0.125), 28, (_b = opts.sizeMax) !== null && _b !== void 0 ? _b : 52);
    }
    let capR = Infinity;
    const many = opts.many || [0.84, 0.72, 0.62, 0.52];
    function baseR(count) {
        return Math.min(capR, r0() * (count <= 1 ? 1 : count <= 3 ? many[0] : count <= 6 ? many[1] : count <= 10 ? many[2] : many[3]));
    }
    const edgeY = () => Hh;
    function randomQuat() {
        const u1 = rand();
        const u2 = rand() * 2 * Math.PI;
        const u3 = rand() * 2 * Math.PI;
        const a = Math.sqrt(1 - u1);
        const b = Math.sqrt(u1);
        return ([a * Math.sin(u2), a * Math.cos(u2), b * Math.sin(u3), b * Math.cos(u3)]);
    }
    function spinFor(vx, vy, r, extra) {
        const k = 0.55 / r;
        const a = [rand() - 0.5, rand() - 0.5, rand() - 0.5];
        const l = Math.hypot(a[0], a[1], a[2]) || 1;
        return ([-vy * k + (a[0] / l) * extra, vx * k + (a[1] / l) * extra, (a[2] / l) * extra]);
    }
    function obstaclesFor(moving) {
        return dice.filter((d) => !moving.includes(d) && d.state === 'rest').map((d, i) => ({ x: d.x, y: d.y, z: d.z, r: d.r * d.shape.rCol, id: i }));
    }
    function makeDie(shape, value, r) {
        return { shape, r, value, state: 'wait', x: 0, y: 0, z: 0, M: new Float64Array([1, 0, 0, 0, 1, 0, 0, 0, 1]), zRest: r * 0.6, fl: null, fi: 0, hand: null, out: null, init: null };
    }
    function throwDice(o) {
        var _a;
        gather();
        const list = [];
        for (const d of o.dice) {
            if (d.sides === 100) {
                const [t, u] = splitD100(d.value);
                list.push({ shape: SHAPES.d10t, value: t }, { shape: SHAPES.d10u, value: u });
            }
            else
                list.push({ shape: shapeFor(d.sides), value: d.value });
        }
        const R0 = baseR(list.length);
        const cx = (A.x0 + A.x1) / 2;
        const P = Math.max(0.5, Math.min(1.6, (_a = o.power) !== null && _a !== void 0 ? _a : 1));
        const made = [];
        const pd = [];
        const base = -Math.PI / 2 + (rand() - 0.5) * 0.7;
        const fx = cx + (rand() - 0.5) * (A.x1 - A.x0) * 0.3;
        list.forEach((it, i) => {
            const r = R0 * it.shape.size;
            const d = makeDie(it.shape, it.value, r);
            const a = i * 2.4;
            const rr = R0 * 0.9 * Math.sqrt(i);
            const x = clamp(fx + Math.cos(a) * rr, A.x0 + r, A.x1 - r);
            const y = clamp(A.y1 - r * 1.05 - Math.abs(Math.sin(a) * rr) * 0.6, A.y0 + r, A.y1 - r);
            const z = H + r + 14 + (i % 3) * 5;
            const ang = base + (rand() - 0.5) * 0.35;
            const sp = (560 + 260 * rand()) * P;
            const vx = Math.cos(ang) * sp;
            const vy = Math.sin(ang) * sp;
            const vz = (-40 + 90 * rand()) * Math.sqrt(P);
            const init = { shape: it.shape, r, x: [x, y, z], v: [vx, vy, vz], q: randomQuat(), w: spinFor(vx, vy, r, 10 + 10 * rand()) };
            d.init = init;
            pd.push({ init, want: it.shape.downFor[it.value], visible: false });
            made.push(d);
        });
        dice.push(...made);
        return start(made, new Planner({ arena: { ...A }, dice: pd, obstacles: obstaclesFor(made) }), true);
    }
    function gather() {
        if (held) {
            for (const d of held.dice)
                if (d.state === 'hand' || d.state === 'in')
                    d.state = 'rest';
            held.resolve([]);
            held = null;
        }
        for (const d of dice) {
            if (d.state === 'move' && d.mv) {
                const m = d.mv;
                d.mv = null;
                d.state = 'rest';
                m.done();
            }
            if (d.state !== 'rest')
                continue;
            d.state = 'out';
            const ax = norm([rand() - 0.5, 1, rand() * 0.4]);
            d.out = { t: 0, x0: d.x, y0: d.y, z0: d.z, x1: d.x + (rand() - 0.5) * 30, y1: edgeY() + d.r * 3 + 40, z1: H + d.r + 30, M0: Float64Array.from(d.M), ax };
        }
        wake();
    }
    function scatter() {
        if (held) {
            for (const d of held.dice)
                if (d.state === 'hand' || d.state === 'in')
                    d.state = 'rest';
            held.resolve([]);
            held = null;
            group = null;
        }
        const run = dice.filter((d) => d.state === 'rest' || d.state === 'move');
        if (!run.length)
            return;
        const cx = run.reduce((s, d) => s + d.x, 0) / run.length;
        const cy = run.reduce((s, d) => s + d.y, 0) / run.length;
        const order = run.slice().sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
        const base = run.length > 1 ? Math.atan2(order[0].y - cy, order[0].x - cx) : rand() * Math.PI * 2;
        order.forEach((d, i) => {
            const m = d.mv;
            d.mv = null;
            d.state = 'out';
            d.out = null;
            d.run = {
                t: -rand() * 0.09,
                a: base + ((i + (rand() - 0.5) * 0.9) * Math.PI * 2) / run.length,
                v: 0,
                top: Hh * (0.95 + 0.6 * rand()),
                turn: (rand() < 0.5 ? -1 : 1) * (0.5 + 0.5 * rand()),
                f: 15 + 9 * rand(),
            };
            m === null || m === void 0 ? void 0 : m.done();
        });
        wake();
    }
    function stepRun(d, dt) {
        const o = (d.run);
        o.t += dt;
        if (o.t < 0)
            return;
        o.v += (o.top - o.v) * (1 - Math.exp(-dt * 11));
        const a = o.a + Math.sin(o.t * o.f) * o.turn;
        let vx = Math.cos(a) * o.v;
        let vy = Math.sin(a) * o.v;
        for (const b of dice) {
            if (b === d || !b.run)
                continue;
            const dx = d.x - b.x;
            const dy = d.y - b.y;
            const l = Math.hypot(dx, dy) || 1;
            const deep = (d.r + b.r) * 0.95 - l;
            if (deep > 0) {
                vx += (dx / l) * deep * 22;
                vy += (dy / l) * deep * 22;
            }
        }
        d.x += vx * dt;
        d.y += vy * dt;
        const sp = Math.hypot(vx, vy);
        if (sp > 1)
            d.M = matMul(axisAngle(-vy / sp, vx / sp, 0, (sp * dt) / (d.r * 0.85)), d.M);
        let low = 0;
        for (const v of d.shape.v)
            low = Math.max(low, -(d.M[6] * v[0] + d.M[7] * v[1] + d.M[8] * v[2]));
        d.z = low * d.r;
    }
    function place(list) {
        const todo = list.filter((p) => p.die.state === 'rest' && dice.includes(p.die));
        if (!todo.length)
            return Promise.resolve();
        const goal = todo.map((p) => {
            const d = p.die;
            const [x, y] = screenToWorld(p.sx, p.sy, d.zRest);
            return { d, x: clamp(x, A.x0 + d.r, A.x1 - d.r), y: clamp(y, A.y0 + d.r, A.y1 - d.r) };
        });
        const blocks = (g) => goal.some((o) => o !== g && Math.hypot(o.x - g.d.x, o.y - g.d.y) < (o.d.r + g.d.r) * 1.1);
        const order = [...goal.filter(blocks), ...goal.filter((g) => !blocks(g))];
        const gap = clamp(0.5 / order.length, 0.035, 0.09);
        const all = Promise.all(order.map((g, k) => new Promise((done) => {
            const d = g.d;
            const dist = Math.hypot(g.x - d.x, g.y - d.y);
            if (dist < d.r * 0.25)
                return done(undefined);
            d.state = 'move';
            d.mv = {
                t: -k * gap,
                dur: 0.44 + 0.16 * Math.min(1, dist / 320),
                x0: d.x, y0: d.y, x1: g.x, y1: g.y, z0: d.zRest,
                lift: d.r * 1.7,
                M0: Float64Array.from(d.M),
                ax: dist > 1e-3 ? -(g.y - d.y) / dist : 0,
                ay: dist > 1e-3 ? (g.x - d.x) / dist : 0,
                done: () => done(undefined),
            };
        }))).then(() => { });
        wake();
        return all;
    }
    function stepMove(d, dt) {
        const m = (d.mv);
        m.t += dt;
        if (m.t < 0)
            return;
        const u = Math.min(1, m.t / m.dur);
        const a = clamp((u - 0.12) / 0.74, 0, 1);
        const e = a * a * a * (a * (a * 6 - 15) + 10);
        d.x = m.x0 + (m.x1 - m.x0) * e;
        d.y = m.y0 + (m.y1 - m.y0) * e;
        const up = smooth(u / 0.24);
        const down = smooth((u - 0.74) / 0.26);
        const top = m.z0 + m.lift;
        d.z = u < 0.74 ? m.z0 + (top - m.z0) * up : top + (m.z0 - top) * down;
        const acc = (a > 0 && a < 1 ? 60 * a * (1 - a) * (1 - 2 * a) : 0) / (0.74 * 0.74);
        const dist = Math.hypot(m.x1 - m.x0, m.y1 - m.y0);
        const tilt = clamp((acc * dist) / (m.dur * m.dur) * 0.00007, -0.12, 0.12);
        d.M = Math.abs(tilt) > 1e-5 ? matMul(axisAngle(m.ax, m.ay, 0, tilt), m.M0) : Float64Array.from(m.M0);
        if (u < 1)
            return;
        d.M = Float64Array.from(m.M0);
        d.x = m.x1;
        d.y = m.y1;
        d.z = m.z0;
        d.zRest = m.z0;
        d.state = 'rest';
        d.mv = null;
        m.done();
    }
    function hold(o) {
        if (o.keep && held && !group)
            return regroup(o.dice);
        const aim = o.to || (held === null || held === void 0 ? void 0 : held.to);
        const lying = o.stay ? dice.find((d) => d.state === 'rest') : undefined;
        if (!o.stay || held)
            gather();
        const list = [];
        for (const d of o.dice) {
            if (d.sides === 100) {
                const [t, u] = splitD100(d.value);
                list.push({ shape: SHAPES.d10t, value: t }, { shape: SHAPES.d10u, value: u });
            }
            else
                list.push({ shape: shapeFor(d.sides), value: d.value });
        }
        const R0 = lying ? lying.r / lying.shape.size : baseR(list.length);
        const cx = (A.x0 + A.x1) / 2;
        const perRow = Math.max(1, Math.min(list.length, Math.floor((A.x1 - A.x0) / (R0 * 2.5))));
        const rows = Math.ceil(list.length / perRow);
        const made = [];
        list.forEach((it, i) => {
            var _a;
            const r = R0 * it.shape.size;
            const d = makeDie(it.shape, it.value, r);
            d.ink = 0;
            const row = Math.floor(i / perRow);
            const inRow = Math.min(perRow, list.length - row * perRow);
            const col = i - row * perRow;
            const x1 = clamp(cx + (col - (inRow - 1) / 2) * R0 * 2.5 + (rand() - 0.5) * R0 * 0.4, A.x0 + r, A.x1 - r);
            const yb = Math.min(A.y1 - R0 * 1.9, A.y0 + (A.y1 - A.y0) * ((_a = opts.home) !== null && _a !== void 0 ? _a : 0.76));
            const y1 = clamp(yb - (rows - 1 - row) * R0 * 2.4, A.y0 + r, A.y1 - r);
            const M0 = quatToMat(randomQuat());
            d.M = Float64Array.from(M0);
            d.state = 'in';
            d.x = x1;
            d.y = edgeY() + r * 3 + 40;
            d.z = H + r + 30;
            d.out = { t: 0, x0: x1 + (rand() - 0.5) * 30, y0: d.y, z0: d.z, x1, y1, z1: 0, M0, ax: norm([rand() - 0.5, -1, rand() * 0.4]) };
            d.out.z1 = handZ(d);
            if (o.from && !o.ready) {
                const z = handZ(d);
                const [fx, fy] = screenToWorld(o.from.sx, o.from.sy, z);
                const a = i * 2.4;
                const rr = R0 * 0.9 * Math.sqrt(i);
                d.x = clamp(fx + Math.cos(a) * rr, r, W - r);
                d.y = clamp(fy + Math.sin(a) * rr, r, Hh - r);
                d.z = z;
                d.out = { t: 0, x0: d.x, y0: d.y, z0: z, x1, y1, z1: z, M0, ax: d.out.ax, dur: 0.3, arc: r * 0.45 };
            }
            if (o.ready) {
                d.state = 'hand';
                d.out = null;
                d.x = x1;
                d.y = y1;
                d.z = handZ(d);
                d.hand = { tx: x1, ty: y1, vx: 0, vy: 0, vz: 0, w: [0, 0, 0] };
            }
            made.push(d);
        });
        dice.push(...made);
        let resolve = () => { };
        const done = (new Promise((r) => (resolve = r)));
        held = { dice: made, resolve, to: aim, made: o.made };
        wake();
        return { done };
    }
    function regroup(want) {
        var _a;
        const h = (held);
        const list = [];
        for (const d of want) {
            if (d.sides === 100) {
                const [t, u] = splitD100(d.value);
                list.push({ shape: SHAPES.d10t, value: t }, { shape: SHAPES.d10u, value: u });
            }
            else
                list.push({ shape: shapeFor(d.sides), value: d.value });
        }
        const left = h.dice.slice();
        const next = [];
        const R0 = ((_a = left[0]) === null || _a === void 0 ? void 0 : _a.r) ? left[0].r / left[0].shape.size : baseR(list.length);
        let added = 0;
        for (const it of list) {
            const i = left.findIndex((d) => d.shape.id === it.shape.id);
            if (i >= 0) {
                const d = left.splice(i, 1)[0];
                d.value = it.value;
                next.push(d);
                continue;
            }
            const r = R0 * it.shape.size;
            const d = makeDie(it.shape, it.value, r);
            d.ink = 0;
            const ref = next[next.length - 1] || h.dice[0];
            const side = added++ % 2 ? -1 : 1;
            const x1 = clamp((ref ? ref.x : (A.x0 + A.x1) / 2) + side * R0 * 2.5 * Math.ceil(added / 2), A.x0 + r, A.x1 - r);
            const y1 = clamp(ref ? ref.y : A.y0 + (A.y1 - A.y0) * 0.76, A.y0 + r, A.y1 - r);
            const M0 = quatToMat(randomQuat());
            d.M = Float64Array.from(M0);
            d.state = 'in';
            d.x = x1;
            d.y = edgeY() + r * 3 + 40;
            d.z = H + r + 30;
            d.out = { t: 0, x0: x1 + (rand() - 0.5) * 30, y0: d.y, z0: d.z, x1, y1, z1: 0, M0, ax: norm([rand() - 0.5, -1, rand() * 0.4]) };
            d.out.z1 = handZ(d);
            dice.push(d);
            next.push(d);
        }
        for (const d of left) {
            d.state = 'out';
            d.hand = null;
            const ax = norm([rand() - 0.5, 1, rand() * 0.4]);
            d.out = { t: 0, x0: d.x, y0: d.y, z0: d.z, x1: d.x + (rand() - 0.5) * 30, y1: edgeY() + d.r * 3 + 40, z1: H + d.r + 30, M0: Float64Array.from(d.M), ax };
        }
        h.resolve([]);
        let resolve = () => { };
        const done = (new Promise((r) => (resolve = r)));
        held = { dice: next, resolve, to: h.to, made: h.made };
        wake();
        return { done };
    }
    function aimed(group, to, seen, power = 0, fan) {
        const t0 = performance.now();
        let b = aimOnce(group, to, seen, power, fan);
        const free = !obstaclesFor(group).length;
        const far = free ? 60 : 1;
        const cost = (c) => c.err * (free ? 0.8 : 4) + c.time * 160;
        const good = () => b.err < far && b.time < (group.length > 1 ? 1.7 : 1.4) * (1 + power * 0.6);
        for (let n = 0; opts.hit && n < 9 && !good() && performance.now() - t0 < 24; n++) {
            const c = aimOnce(group, to, seen, power, fan);
            if (cost(c) < cost(b))
                b = c;
        }
        if (opts.hit && free)
            nudge(b, to);
        group.forEach((d, i) => {
            d.init = b.inits[i];
            d.hand = null;
            d.out = null;
        });
        const fl = start(group, ({ work: () => true, plan: b.P }), true, true);
        flights[flights.length - 1].t = -b.pre;
        return fl;
    }
    function nudge(b, to) {
        const [tx, ty] = screenToWorld(to.sx, to.sy, 0);
        const keep = (v, m) => v - clamp(v, -m, m);
        const dx = -keep(b.mx - tx, Math.min(to.rx * 0.5, 10));
        const dy = -keep(b.my - ty, Math.min(to.ry * 0.5, 6));
        if (!dx && !dy)
            return;
        const sim = b.P.sim;
        const touch = sim.impacts.find((i) => i.kind === 'table');
        const t1 = Math.max(0.1, touch ? touch.t : 0.3);
        for (const r of sim.rec) {
            for (let k = 0; k < r.length; k += 7) {
                const u = Math.min(1, k / 7 / FPS / t1);
                r[k] += dx * u;
                r[k + 1] += dy * u;
            }
        }
        for (const i of sim.impacts)
            if (i.t >= t1) {
                i.x += dx;
                i.y += dy;
            }
    }
    function aimOnce(group, to, seen, power, fan) {
        const [tx0, ty0] = screenToWorld(to.sx, to.sy, 0);
        const rMax = group.reduce((m, d) => Math.max(m, d.r), 0);
        const tx = clamp(tx0, A.x0 + rMax, A.x1 - rMax);
        const ty = clamp(ty0, A.y0 + rMax, A.y1 - rMax);
        let gx = 0;
        let gy = 0;
        for (const d of group) {
            gx += d.x / group.length;
            gy += d.y / group.length;
        }
        const obst = obstaclesFor(group);
        const q0 = group.map((d) => matToQuat(d.M));
        const ax = clamp(tx + (rand() - 0.5) * to.rx * 0.5, A.x0 + rMax, A.x1 - rMax);
        const ay = clamp(ty + (rand() - 0.5) * to.ry * 0.5, A.y0 + rMax, A.y1 - rMax);
        const a0 = Math.atan2(ay - gy, ax - gx);
        const dist = Math.hypot(ax - gx, ay - gy);
        const lift = clamp(dist * 0.2, rMax * 0.9, 150) * (0.85 + 0.3 * rand()) * (1 + power * 1.1);
        const tumble = (13 + 8 * rand()) * (1 + power * 0.7) * clamp(50 / rMax, 0.55, 1);
        const ks = group.map((_, i) => (fan && i && fan[i] === fan[i - 1] ? 0 : 0.93 + 0.14 * rand()));
        ks.forEach((v, i) => { if (!v)
            ks[i] = ks[i - 1]; });
        const axes = group.map(() => {
            const e = [rand() - 0.5, rand() - 0.5, rand() - 0.5];
            const l = Math.hypot(e[0], e[1], e[2]) || 1;
            return [e[0] / l, e[1] / l, e[2] / l];
        });
        const tryOne = (rot, path) => {
            const a = a0 + rot;
            const L = launchFor(group, a, Math.max(rMax * 1.5, path), lift);
            const cr = Math.cos(rot);
            const sr = Math.sin(rot);
            const ch = Math.cos(rot / 2);
            const sh = Math.sin(rot / 2);
            let pre = 0;
            group.forEach((d, i) => {
                const vy = Math.sin(a) * L.sp * ks[i];
                const over = d.y - (A.y1 - d.r * 1.02);
                if (over > 0 && vy < -1)
                    pre = Math.max(pre, over / -vy);
            });
            let vz = L.vz;
            if (pre > 0)
                for (const d of group)
                    vz = Math.max(vz, (8 - (d.z - d.zRest) + 0.5 * GRAV * pre * pre) / pre);
            const inits = group.map((d, i) => {
                const ux = Math.cos(a + ((fan === null || fan === void 0 ? void 0 : fan[i]) || 0)) * L.sp * ks[i];
                const uy = Math.sin(a + ((fan === null || fan === void 0 ? void 0 : fan[i]) || 0)) * L.sp * ks[i];
                const x = clamp(d.x + ux * pre, A.x0 + d.r, A.x1 - d.r);
                const y = clamp(d.y + uy * pre, A.y0 + d.r, A.y1 - d.r);
                const z = Math.max(d.zRest + 6, d.z + vz * pre - 0.5 * GRAV * pre * pre);
                const k = 0.55 / d.r;
                const e = axes[i];
                const w = ([-uy * k + (e[0] * cr - e[1] * sr) * tumble, ux * k + (e[0] * sr + e[1] * cr) * tumble, e[2] * tumble]);
                const q = q0[i];
                const qr = ([ch * q[0] - sh * q[3], ch * q[1] - sh * q[2], ch * q[2] + sh * q[1], ch * q[3] + sh * q[0]]);
                return ({ shape: d.shape, r: d.r, x: [x, y, z], v: [ux, uy, vz - GRAV * pre], q: qr, w });
            });
            const P = planFlight({ arena: { ...A }, dice: inits.map((init, i) => ({ init, want: group[i].shape.downFor[group[i].value], visible: seen })), obstacles: obst });
            let err = 0;
            let mx = 0;
            let my = 0;
            const out = new Float64Array(12);
            inits.forEach((_, i) => {
                poseAt(P, i, P.sim.frames - 1, out);
                mx += out[0] / inits.length;
                my += out[1] / inits.length;
                err = Math.max(err, Math.hypot(Math.max(0, Math.abs(out[0] - tx) - to.rx), Math.max(0, Math.abs(out[1] - ty) - to.ry)));
            });
            return { P, inits, pre, err, time: pre + P.sim.frames / FPS, mx, my };
        };
        const t0 = performance.now();
        let rot = 0;
        let path = dist;
        let best = null;
        for (let k = 0; k < (opts.hit ? 5 : 6); k++) {
            const c = tryOne(rot, path);
            const score = c.err * 4 + c.time * 160;
            if (!best || score < best.score)
                best = { ...c, score };
            if (c.err < 1 || performance.now() - t0 > 14)
                break;
            const ex = c.mx - gx;
            const ey = c.my - gy;
            const el = Math.hypot(ex, ey);
            if (el < 1 || dist < 1)
                break;
            let da = a0 - Math.atan2(ey, ex);
            da -= Math.round(da / (2 * Math.PI)) * 2 * Math.PI;
            rot += da;
            path = clamp(path * clamp(dist / el, 0.55, 1.8), rMax, 2400);
        }
        return (best);
    }
    function toss(o) {
        var _a;
        const at = (o.at || []).filter((d) => dice.includes(d));
        dice = dice.filter((d) => !at.includes(d));
        if (!o.keep)
            gather();
        const list = [];
        for (const d of o.dice) {
            if (d.sides === 100) {
                const [t, u] = splitD100(d.value);
                list.push({ shape: SHAPES.d10t, value: t }, { shape: SHAPES.d10u, value: u });
            }
            else
                list.push({ shape: shapeFor(d.sides), value: d.value });
        }
        const lying = dice.find((d) => d.state === 'rest');
        const R0 = lying ? lying.r / lying.shape.size : baseR(list.length);
        const made = list.map((it, i) => {
            var _a;
            const r = R0 * it.shape.size;
            const d = makeDie(it.shape, it.value, r);
            d.z = d.zRest + HAND_Z;
            const [fx, fy] = screenToWorld(o.from.sx, o.from.sy, d.z);
            const a = i * 2.4 + 1;
            const rr = R0 * 0.95 * Math.sqrt(i);
            const sp = (_a = o.spots) === null || _a === void 0 ? void 0 : _a[i];
            d.x = clamp(fx + (sp ? sp[0] * R0 : Math.cos(a) * rr), r, W - r);
            d.y = clamp(fy + (sp ? sp[1] * R0 : Math.sin(a) * rr), r, Hh - r);
            d.M = quatToMat(randomQuat());
            const was = at[i];
            if (was && was.shape.id === it.shape.id) {
                d.x = was.x;
                d.y = was.y;
                d.z = was.zRest + 2;
                d.M = Float64Array.from(was.M);
                if (was.skin)
                    d.skin = was.skin;
            }
            return d;
        });
        dice.push(...made);
        (_a = o.made) === null || _a === void 0 ? void 0 : _a.call(o, made);
        return aimed(made, o.to, at.length > 0, o.power || 0, o.fan);
    }
    function drop(list) {
        for (const d of list) {
            if (d.state !== 'rest' || !dice.includes(d))
                continue;
            d.state = 'out';
            const ax = norm([rand() - 0.5, 1, rand() * 0.4]);
            d.out = { t: 0, x0: d.x, y0: d.y, z0: d.z, x1: d.x + (rand() - 0.5) * 30, y1: edgeY() + d.r * 3 + 40, z1: H + d.r + 30, M0: Float64Array.from(d.M), ax };
        }
        wake();
    }
    function scale(count) {
        var _a;
        const R0 = baseR(count);
        for (const d of dice) {
            if (d.state !== 'rest')
                continue;
            const r = R0 * d.shape.size;
            if (Math.abs(r - d.r) < 0.5)
                continue;
            d.vs = (((_a = d.vs) !== null && _a !== void 0 ? _a : 1) * d.r) / r;
            d.zRest *= r / d.r;
            d.z = d.zRest;
            d.r = r;
        }
        wake();
    }
    function tone(d, name) {
        const pal = look;
        const lit = [pal.lit[0] / 255, pal.lit[1] / 255, pal.lit[2] / 255];
        const ink = [pal.ink[0] / 255, pal.ink[1] / 255, pal.ink[2] / 255];
        const T3 = ({
            '': { b: lit, i: ink },
            gold: { b: [0.9, 0.68, 0.26], i: [0.2, 0.11, 0.03] },
            red: { b: [0.62, 0.17, 0.2], i: [1, 0.86, 0.78] },
            dim: { b: lit.map((v) => v * 0.4), i: ink.map((v) => v * 0.42) },
        });
        const t = T3[name] || T3[''];
        if (!d.col) {
            if (!name)
                return;
            d.col = { b: lit.slice(), i: ink.slice(), tb: t.b, ti: t.i, on: true };
        }
        else {
            d.col.tb = t.b;
            d.col.ti = t.i;
            d.col.on = true;
        }
        wake();
    }
    function launchFor(group, a, path, lift) {
        const cx = Math.cos(a);
        const cy = Math.sin(a);
        let room = Infinity;
        for (const d of group) {
            const tx = cx > 1e-6 ? (A.x1 - d.r - d.x) / cx : cx < -1e-6 ? (A.x0 + d.r - d.x) / cx : Infinity;
            const ty = cy > 1e-6 ? (A.y1 - d.r - d.y) / cy : cy < -1e-6 ? (A.y0 + d.r - d.y) / cy : Infinity;
            room = Math.min(room, Math.max(0, tx), Math.max(0, ty));
        }
        const z0 = group.reduce((m, d) => Math.max(m, d.z - d.zRest), 0);
        for (let h = lift, n = 0;; h *= 0.75, n++) {
            const vz = Math.sqrt(2 * GRAV * h);
            const fall = Math.sqrt(2 * GRAV * (h + z0));
            const T = (vz + fall) / GRAV;
            const sp = clamp(path / (0.2 + 0.0047 * h), 60, 1500);
            if (n > 40 || Number.isNaN(h))
                return { sp: 300, vz: 60 };
            if (sp * T <= room * AIR_ROOM || h < 14) {
                if (sp * T > room * AIR_ROOM) {
                    return { sp: clamp(path * 2.9, 120, 1300), vz: 60 };
                }
                return { sp, vz };
            }
        }
    }
    function throwHeld(moved) {
        var _a, _b, _c, _d, _e;
        if (!held)
            return;
        const h = held;
        held = null;
        const group = h.dice;
        inkUp(group);
        (_a = h.made) === null || _a === void 0 ? void 0 : _a.call(h, group);
        let vx = 0;
        let vy = 0;
        for (const d of group) {
            vx += (_c = (_b = d.hand) === null || _b === void 0 ? void 0 : _b.vx) !== null && _c !== void 0 ? _c : 0;
            vy += (_e = (_d = d.hand) === null || _d === void 0 ? void 0 : _d.vy) !== null && _e !== void 0 ? _e : 0;
        }
        vx /= group.length;
        vy /= group.length;
        let sp = Math.hypot(vx, vy);
        let gx = 0;
        let gy = 0;
        for (const d of group) {
            gx += d.x / group.length;
            gy += d.y / group.length;
        }
        const travel = Math.max(120, Math.hypot((A.x0 + A.x1) / 2 - gx, (A.y0 + A.y1) / 2 - gy));
        const tap = sp < 150 || moved < 8;
        if (tap && h.to) {
            aimed(group, h.to, true).done.then(h.resolve);
            return;
        }
        let a;
        let path;
        let lift;
        const r = group.reduce((m, d) => Math.max(m, d.r), 0);
        if (tap) {
            a = Math.atan2((A.y0 + A.y1) / 2 - gy, (A.x0 + A.x1) / 2 - gx) + (rand() - 0.5) * 0.5;
            path = travel * (0.5 + 0.15 * rand());
            lift = Math.max(TOSS_MIN, r * TOSS_R) * (0.9 + 0.2 * rand());
        }
        else {
            const k = clamp(sp / 900, 0.75, 1.35);
            a = Math.atan2(vy, vx);
            path = travel * k * 0.85;
            lift = clamp(r * (0.24 + 0.36 * (k - 0.75) / 0.6), 9, r * 0.64);
        }
        {
            const ix = (A.x1 - A.x0) * 0.24;
            const iy = (A.y1 - A.y0) * 0.2;
            const ca = Math.cos(a);
            const sa = Math.sin(a);
            const tx = ca > 1e-6 ? (A.x1 - ix - gx) / ca : ca < -1e-6 ? (A.x0 + ix - gx) / ca : Infinity;
            const ty = sa > 1e-6 ? (A.y1 - iy - gy) / sa : sa < -1e-6 ? (A.y0 + iy - gy) / sa : Infinity;
            path = Math.min(path, Math.max(r * 2, Math.min(tx, ty)));
        }
        const L = launchFor(group, a, path, lift);
        vx = Math.cos(a) * L.sp;
        vy = Math.sin(a) * L.sp;
        sp = L.sp;
        let pre = 0.08;
        for (const d of group) {
            const room = Math.min(vx > 0 ? A.x1 - d.r - d.x : d.x - A.x0 - d.r, vy > 0 ? A.y1 - d.r - d.y : d.y - A.y0 - d.r);
            pre = Math.min(pre, Math.max(0.015, room / (sp * 1.2)));
        }
        const vz = L.vz;
        const tumble = tap ? 15 + 7 * rand() : 8 + 0.01 * sp + 6 * rand();
        const mk = (d, k) => {
            var _a, _b;
            const ux = vx * k;
            const uy = vy * k;
            const s = spinFor(ux, uy, d.r, tumble);
            const w0 = (_b = (_a = d.hand) === null || _a === void 0 ? void 0 : _a.w) !== null && _b !== void 0 ? _b : [0, 0, 0];
            const x = clamp(d.x + ux * pre, A.x0 + d.r, A.x1 - d.r);
            const y = clamp(d.y + uy * pre, A.y0 + d.r, A.y1 - d.r);
            const z = Math.max(d.zRest + 6, d.z + vz * pre - 0.5 * GRAV * pre * pre);
            return ({ shape: d.shape, r: d.r, x: [x, y, z], v: [ux, uy, vz], q: matToQuat(d.M), w: [s[0] + w0[0] * 0.3, s[1] + w0[1] * 0.3, s[2] + w0[2] * 0.3] });
        };
        const ks = group.map(() => 0.9 + 0.2 * rand());
        const pd = group.map((d, i) => {
            const init = mk(d, ks[i]);
            d.init = init;
            d.hand = null;
            return { init, want: d.shape.downFor[d.value], visible: true };
        });
        const planner = new Planner({
            arena: { ...A }, dice: pd, obstacles: obstaclesFor(group),
            vary: (i) => (group[i].init = mk(group[i], ks[i])),
            budget: 10, maxTrials: group.length <= 2 ? 8 : 2,
        });
        planner.work(12);
        const fl = start(group, planner, true, true);
        fl.done.then(h.resolve);
        const f = flights[flights.length - 1];
        f.t = -pre;
    }
    function start(made, planner, pre, vis = false) {
        let resolve = () => { };
        const done = (new Promise((r) => (resolve = r)));
        const fl = { planner, plan: null, dice: made, t: pre ? -PRE : 0, pre, vis, imp: 0, dust: made.map(() => 0), resolve };
        made.forEach((d, i) => {
            d.fl = fl;
            d.fi = i;
            d.state = 'wait';
        });
        flights.push(fl);
        wake();
        return { done };
    }
    let grip = null;
    let held = null;
    let group = null;
    let clockMs = 0;
    function inkUp(list) {
        for (const d of list)
            if (d.ink === 0)
                d.ink = 0.01;
    }
    function pick(sx, sy) {
        let best = null;
        let bd = Infinity;
        for (const d of dice) {
            if (d.state !== 'rest' || opts.lock)
                continue;
            const c = worldToScreen([d.x, d.y, d.z]);
            const e = worldToScreen([d.x + d.r, d.y, d.z]);
            const rs = Math.abs(e[0] - c[0]);
            const dd = Math.hypot(c[0] - sx, c[1] - sy);
            if (dd < rs * 1.25 && dd < bd) {
                bd = dd;
                best = d;
            }
        }
        return best;
    }
    function local(e) {
        const r = canvas.getBoundingClientRect();
        return [e.clientX - r.left, e.clientY - r.top];
    }
    function fingerDown(sx, sy, id) {
        if (grip || group)
            return false;
        if (held && held.dice.every((d) => d.state === 'hand')) {
            const f = screenToWorld(sx, sy, handZ(held.dice[0]));
            inkUp(held.dice);
            group = { id, fx: f[0], fy: f[1], off: held.dice.map((d) => { var _a, _b, _c, _d; return [((_b = (_a = d.hand) === null || _a === void 0 ? void 0 : _a.tx) !== null && _b !== void 0 ? _b : d.x) - f[0], ((_d = (_c = d.hand) === null || _c === void 0 ? void 0 : _c.ty) !== null && _d !== void 0 ? _d : d.y) - f[1]]; }), moved: 0 };
            wake();
            return true;
        }
        const d = pick(sx, sy);
        if (!d)
            return false;
        const [wx, wy] = screenToWorld(sx, sy, handZ(d));
        d.state = 'hand';
        d.hand = { tx: wx, ty: wy, vx: 0, vy: 0, vz: 0, w: [0, 0, 0] };
        grip = { d, id, trail: [{ x: wx, y: wy, t: clockMs }] };
        wake();
        return true;
    }
    function fingerMove(sx, sy, id) {
        if (group && held && id === group.id) {
            const f = screenToWorld(sx, sy, handZ(held.dice[0]));
            group.moved = Math.max(group.moved, Math.hypot(f[0] - group.fx, f[1] - group.fy));
            const off = group.off;
            held.dice.forEach((d, i) => {
                if (!d.hand)
                    return;
                d.hand.tx = clamp(f[0] + off[i][0], A.x0 + d.r, A.x1 - d.r);
                d.hand.ty = clamp(f[1] + off[i][1], A.y0 + d.r, A.y1 - d.r);
            });
            wake();
            return;
        }
        if (!grip || id !== grip.id || !grip.d.hand)
            return;
        const [wx, wy] = screenToWorld(sx, sy, handZ(grip.d));
        grip.d.hand.tx = wx;
        grip.d.hand.ty = wy;
        grip.trail.push({ x: wx, y: wy, t: clockMs });
        if (grip.trail.length > 10)
            grip.trail.shift();
        wake();
    }
    function fingerUp(id) {
        if (group && id === group.id) {
            const g = group;
            group = null;
            throwHeld(g.moved);
            return;
        }
        if (!grip || id !== grip.id)
            return;
        const g = grip;
        grip = null;
        release(g);
    }
    canvas.addEventListener('pointerdown', (e) => {
        var _a;
        const [sx, sy] = local(e);
        if (!fingerDown(sx, sy, e.pointerId))
            return;
        e.preventDefault();
        (_a = canvas.setPointerCapture) === null || _a === void 0 ? void 0 : _a.call(canvas, e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
        const [sx, sy] = local(e);
        fingerMove(sx, sy, e.pointerId);
    });
    const up = (e) => fingerUp(e.pointerId);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    function handZ(d) {
        return d.zRest + HAND_Z;
    }
    function release(g) {
        const d = g.d;
        const h = d.hand;
        if (!h)
            return;
        let vx = h.vx;
        let vy = h.vy;
        let sp = Math.hypot(vx, vy);
        if (sp > 2000) {
            vx *= 2000 / sp;
            vy *= 2000 / sp;
            sp = 2000;
        }
        let vz;
        if (sp < 150) {
            const a = rand() * Math.PI * 2;
            const L = launchFor([d], a, 50 + 40 * rand(), Math.max(TOSS_MIN, d.r * TOSS_R) * 0.8);
            vx = Math.cos(a) * L.sp;
            vy = Math.sin(a) * L.sp;
            sp = L.sp;
            vz = L.vz;
        }
        else {
            const a = Math.atan2(vy, vx);
            const lift = clamp(d.r * (0.2 + sp / 3500), 9, d.r * 0.64);
            const L = launchFor([d], a, sp / 2.9 + sp * 0.2, lift);
            vz = L.vz;
            if (L.vz <= 60)
                vz = 60 + 0.04 * sp;
        }
        const value = roll(d.shape.id === 'd10t' || d.shape.id === 'd10u' ? 10 : d.shape.sides);
        d.value = value;
        const x = clamp(d.x, A.x0 + d.r, A.x1 - d.r);
        const y = clamp(d.y, A.y0 + d.r, A.y1 - d.r);
        const q = matToQuat(d.M);
        const z = Math.max(d.z, d.zRest + 6);
        const w0 = h.w;
        const mk = () => {
            const s = spinFor(vx, vy, d.r, 8 + 0.01 * sp + 6 * rand());
            return ({ shape: d.shape, r: d.r, x: [x, y, z], v: [vx, vy, vz], q, w: [s[0] + w0[0] * 0.3, s[1] + w0[1] * 0.3, s[2] + w0[2] * 0.3] });
        };
        d.hand = null;
        const planner = new Planner({ arena: { ...A }, dice: [{ init: mk(), want: d.shape.downFor[value], visible: true }], obstacles: obstaclesFor([d]), vary: () => mk(), budget: 16 });
        planner.work(Infinity);
        d.init = null;
        start([d], planner, false);
    }
    function separate(group) {
        const others = dice.filter((d) => d.state === 'rest');
        for (let it = 0; it < 10; it++) {
            let hit = false;
            for (let i = 0; i < group.length; i++) {
                const a = group[i];
                const ra = a.r * a.shape.rCol;
                for (let j = i + 1; j < group.length + others.length; j++) {
                    const b = j < group.length ? group[j] : others[j - group.length];
                    const fixed = j >= group.length;
                    const need = ra + b.r * b.shape.rCol;
                    let dx = b.x - a.x;
                    let dy = b.y - a.y;
                    let L = Math.hypot(dx, dy);
                    if (L >= need)
                        continue;
                    hit = true;
                    if (L < 1e-3) {
                        const ang = (i * 2.4 + j) % 6.283;
                        dx = Math.cos(ang);
                        dy = Math.sin(ang);
                        L = 1;
                    }
                    const nx = dx / L;
                    const ny = dy / L;
                    const over = need - L;
                    const ka = fixed ? 1 : 0.5;
                    a.x -= nx * over * ka;
                    a.y -= ny * over * ka;
                    if (!fixed) {
                        b.x += nx * over * 0.5;
                        b.y += ny * over * 0.5;
                    }
                    const ha = a.hand;
                    const hb = fixed ? null : b.hand;
                    const va = ha ? ha.vx * nx + ha.vy * ny : 0;
                    const vb = hb ? hb.vx * nx + hb.vy * ny : 0;
                    if (va > vb) {
                        const m = fixed ? vb : (va + vb) / 2;
                        if (ha) {
                            ha.vx += (m - va) * nx;
                            ha.vy += (m - va) * ny;
                        }
                        if (hb) {
                            hb.vx += (m - vb) * nx;
                            hb.vy += (m - vb) * ny;
                        }
                    }
                }
            }
            for (const d of group) {
                d.x = clamp(d.x, A.x0 + d.r * 0.85, A.x1 - d.r * 0.85);
                d.y = clamp(d.y, A.y0 + d.r * 0.85, A.y1 - d.r * 0.85);
            }
            if (!hit)
                break;
        }
    }
    function stepHand(d, dt) {
        const h = d.hand;
        if (!h)
            return;
        const Wn = 2 * Math.PI * 6.5;
        const ax = Wn * Wn * (h.tx - d.x) - 2 * 0.62 * Wn * h.vx;
        const ay = Wn * Wn * (h.ty - d.y) - 2 * 0.62 * Wn * h.vy;
        h.vx += ax * dt;
        h.vy += ay * dt;
        d.x = clamp(d.x + h.vx * dt, A.x0 + d.r * 0.85, A.x1 - d.r * 0.85);
        d.y = clamp(d.y + h.vy * dt, A.y0 + d.r * 0.85, A.y1 - d.r * 0.85);
        const zt = handZ(d);
        const az = Wn * Wn * (zt - d.z) - 2 * 0.7 * Wn * h.vz;
        h.vz += az * dt;
        d.z += h.vz * dt;
        const k = 0.9 / d.r;
        const tw = [-h.vy * k, h.vx * k, 0];
        for (let i = 0; i < 3; i++)
            h.w[i] += (tw[i] - h.w[i]) * Math.min(1, dt * 10);
        const wl = Math.hypot(h.w[0], h.w[1], h.w[2]);
        if (wl > 1e-4)
            d.M = matMul(axisAngle(h.w[0] / wl, h.w[1] / wl, h.w[2] / wl, wl * dt), d.M);
    }
    let raf = 0;
    let last = 0;
    let need = true;
    let lost = false;
    let gone = false;
    function wake() {
        need = true;
        if (opts.manual || raf || gone)
            return;
        last = performance.now();
        raf = requestAnimationFrame(loop);
    }
    function loop(now) {
        var _a;
        raf = 0;
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        let moving = false;
        try {
            moving = step(dt, 5);
            if (moving || need)
                draw();
        }
        catch (err) {
            settleAll();
            console.error(err);
        }
        need = false;
        if (moving)
            raf = requestAnimationFrame(loop);
        (_a = opts.drawn) === null || _a === void 0 ? void 0 : _a.call(opts, now);
    }
    function settleAll() {
        var _a;
        for (const fl of flights.splice(0)) {
            try {
                if (!fl.plan)
                    fl.planner.work(Infinity);
            }
            catch (_b) {
            }
            const p = fl.plan || fl.planner.plan;
            fl.dice.forEach((d, i) => {
                if (d.fl !== fl)
                    return;
                d.ink = undefined;
                if (p) {
                    const out = poseAt(p, i, p.sim.frames - 1);
                    d.x = out[0];
                    d.y = out[1];
                    d.z = out[2];
                    d.M = out.slice(3, 12);
                    d.zRest = d.z;
                }
                else
                    d.z = d.zRest;
                d.state = 'rest';
                d.fl = null;
            });
            fl.resolve(fl.dice);
        }
        for (const d of dice) {
            if (d.state !== 'move' || !d.mv)
                continue;
            const m = d.mv;
            d.M = Float64Array.from(m.M0);
            d.x = m.x1;
            d.y = m.y1;
            d.z = d.zRest = m.z0;
            d.state = 'rest';
            d.mv = null;
            m.done();
        }
        dice = dice.filter((d) => d.state !== 'out');
        jolt.x = jolt.y = jolt.z = jolt.vx = jolt.vy = jolt.vz = 0;
        jolt.on = false;
        dustN = 0;
        (_a = opts.jolt) === null || _a === void 0 ? void 0 : _a.call(opts, 0, 0, 0);
    }
    function step(dt, slice) {
        var _a, _b, _c;
        clockMs += dt * 1000;
        let moving = false;
        for (const fl of flights.slice()) {
            if (!fl.plan) {
                if (!fl.planner.work(slice)) {
                    moving = true;
                    if (fl.vis) {
                        fl.t = Math.min(fl.t + dt, -1e-3);
                        fl.dice.forEach((d) => {
                            if (d.fl !== fl || !d.init)
                                return;
                            d.state = 'fly';
                            preFlight(d, null, 0, fl.t);
                        });
                    }
                    continue;
                }
                fl.plan = fl.planner.plan;
            }
            const p = (fl.plan);
            fl.t += dt * ((_a = opts.speed) !== null && _a !== void 0 ? _a : 1);
            const imps = p.sim.impacts;
            while (fl.imp < imps.length && imps[fl.imp].t <= fl.t) {
                const im = imps[fl.imp++];
                if (im.kind === 'table')
                    landed(fl, im);
            }
            let all = true;
            fl.dice.forEach((d, i) => {
                if (d.fl !== fl)
                    return;
                if (d.state === 'wait')
                    d.state = 'fly';
                if (fl.t < 0 && d.init) {
                    preFlight(d, p, i, fl.t);
                    all = false;
                    return;
                }
                const f = fl.t * FPS;
                const out = poseAt(p, i, f);
                d.x = out[0];
                d.y = out[1];
                d.z = out[2];
                d.M = out.slice(3, 12);
                if (f >= p.sim.frames - 1) {
                    d.state = 'rest';
                    d.fl = null;
                    d.zRest = d.z;
                }
                else
                    all = false;
            });
            if (all) {
                flights.splice(flights.indexOf(fl), 1);
                fl.resolve(fl.dice);
            }
            else
                moving = true;
        }
        const inHand = dice.filter((d) => d.state === 'hand');
        if (inHand.length) {
            for (let left = dt; left > 1e-6; left -= 1 / 120) {
                const h = Math.min(left, 1 / 120);
                for (const d of inHand)
                    stepHand(d, h);
                if (inHand.length > 1 || dice.length > 1)
                    separate(inHand);
            }
        }
        for (const d of dice) {
            if (d.state === 'hand') {
                moving = true;
            }
            else if (d.state === 'move' && d.mv) {
                for (let left = dt; left > 1e-6; left -= 1 / 120)
                    if (d.state === 'move')
                        stepMove(d, Math.min(left, 1 / 120));
                moving = true;
            }
            else if (d.state === 'in' && d.out) {
                const o = d.out;
                o.t += dt / ((_b = o.dur) !== null && _b !== void 0 ? _b : 0.4);
                const t = Math.min(1, o.t);
                const e = t * t * (3 - 2 * t);
                d.x = o.x0 + (o.x1 - o.x0) * e;
                d.y = o.y0 + (o.y1 - o.y0) * e;
                d.z = o.arc !== undefined ? o.z0 + (o.z1 - o.z0) * e + Math.sin(Math.PI * e) * o.arc : o.z0 + (o.z1 - o.z0) * Math.max(0, (e - 0.55) / 0.45);
                d.M = matMul(axisAngle(o.ax[0], o.ax[1], o.ax[2], (1 - e) * 2.4), o.M0);
                if (t >= 1) {
                    d.state = 'hand';
                    d.out = null;
                    d.hand = { tx: o.x1, ty: o.y1, vx: 0, vy: 0, vz: 0, w: [0, 0, 0] };
                }
                moving = true;
            }
            else if (d.state === 'out' && d.run) {
                for (let left = dt; left > 1e-6; left -= 1 / 120)
                    stepRun(d, Math.min(left, 1 / 120));
                moving = true;
            }
            else if (d.state === 'out' && d.out) {
                const o = d.out;
                o.t += dt / ((_c = o.dur) !== null && _c !== void 0 ? _c : 0.42);
                const t = Math.min(1, o.t);
                const e = t * t * (3 - 2 * t);
                d.x = o.x0 + (o.x1 - o.x0) * e;
                d.y = o.y0 + (o.y1 - o.y0) * e;
                d.z = o.z0 + (o.z1 - o.z0) * Math.min(1, t * 2.2);
                d.M = matMul(axisAngle(o.ax[0], o.ax[1], o.ax[2], e * 2.4), o.M0);
                moving = true;
            }
        }
        dice = dice.filter((d) => !(d.state === 'out' && (d.run ? Math.max(-d.x, d.x - W, -d.y, d.y - Hh) > d.r * 2.2 : d.out && d.out.t >= 1)));
        for (const d of dice) {
            if (d.ink) {
                d.ink += dt / INK_S;
                if (d.ink >= 1)
                    d.ink = undefined;
                moving = true;
            }
            if (d.vs !== undefined) {
                d.vs += (1 - d.vs) * (1 - Math.exp(-dt * 10));
                if (Math.abs(d.vs - 1) < 0.004)
                    d.vs = undefined;
                moving = true;
            }
            if (d.skin)
                moving = true;
            if (d.bump) {
                d.bump.t += dt;
                if (d.bump.t >= d.bump.dur)
                    d.bump = null;
                moving = true;
            }
            const c = d.col;
            if (!c || !c.on)
                continue;
            const k = 1 - Math.exp(-dt * 9);
            let far = 0;
            for (let i = 0; i < 3; i++) {
                c.b[i] += (c.tb[i] - c.b[i]) * k;
                c.i[i] += (c.ti[i] - c.i[i]) * k;
                far = Math.max(far, Math.abs(c.tb[i] - c.b[i]), Math.abs(c.ti[i] - c.i[i]));
            }
            if (far < 0.004) {
                c.b = c.tb.slice();
                c.i = c.ti.slice();
                c.on = false;
            }
            moving = true;
        }
        if (stepJolt(dt))
            moving = true;
        if (stepDust(dt))
            moving = true;
        return moving;
    }
    const jolt = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, on: false, peak: 0 };
    const DS = 10;
    const dust = new Float32Array(DUST_MAX * DS);
    let dustN = 0;
    function landed(fl, im) {
        var _a, _b, _c;
        const d = fl.dice[im.die];
        if (!d || d.fl !== fl)
            return;
        const j = im.j;
        if (opts.hit && j > 260) {
            const [hx, hy] = worldToScreen([d.x, d.y, 0]);
            opts.hit(hx, hy, clamp((j - 200) / 1300, 0, 1) * (0.35 + 0.65 * ((_b = (_a = HEFT[d.shape.id]) === null || _a === void 0 ? void 0 : _a.shake) !== null && _b !== void 0 ? _b : 0)) * Math.min(1.15, d.r / 44), d, clamp((j - 200) / 1300, 0, 1));
        }
        const hf = (_c = HEFT[d.shape.id]) !== null && _c !== void 0 ? _c : { shake: 0, dust: 0 };
        const heft = hf.dust;
        const k = clamp((j - 150) / 1400, 0, 1);
        if (k > 0 && hf.shake > 0) {
            const m = (d.r / r0()) * hf.shake;
            jolt.vz -= 2000 * k * m;
            const hv = Math.hypot(im.nx, im.ny);
            if (hv > 1) {
                jolt.vx += (im.nx / hv) * 260 * k * m * Math.min(1, hv / 600);
                jolt.vy += (im.ny / hv) * 260 * k * m * Math.min(1, hv / 600);
            }
            jolt.on = true;
        }
        if (heft <= 0 || j < DUST_J || fl.dust[im.die] >= 3)
            return;
        fl.dust[im.die]++;
        const pw = clamp((j - DUST_J) / 1100, 0, 1);
        const n = Math.round((10 + 16 * pw) * heft) >> (fl.dust[im.die] > 1 ? 1 : 0);
        if (n < 2)
            return;
        const hv = Math.hypot(im.nx, im.ny);
        const mx = hv > 1 ? im.nx / hv : 0;
        const my = hv > 1 ? im.ny / hv : 0;
        const bias = Math.min(1, hv / 700);
        const gusts = [rand() * 6.283, rand() * 6.283, rand() * 6.283];
        const foot = d.r * 0.85;
        for (let i = 0; i < n; i++) {
            if (dustN >= DUST_MAX)
                break;
            let ang = gusts[i % 3] + (rand() - 0.5) * 1.3;
            if (bias > 0.1 && rand() < bias * 0.6)
                ang = Math.atan2(my, mx) + (rand() - 0.5) * 1.6;
            const ca = Math.cos(ang);
            const sa = Math.sin(ang);
            const rr = foot * (0.75 + 0.35 * rand());
            const v = (110 + 230 * rand()) * (0.6 + 0.6 * pw);
            const o = dustN++ * DS;
            dust[o] = d.x + ca * rr;
            dust[o + 1] = d.y + sa * rr;
            dust[o + 2] = 1 + 3 * rand();
            dust[o + 3] = ca * v + mx * hv * 0.18;
            dust[o + 4] = sa * v + my * hv * 0.18;
            dust[o + 5] = 18 + 55 * rand() * (0.5 + pw);
            dust[o + 6] = 0;
            dust[o + 7] = 0.6 + 0.6 * rand();
            dust[o + 8] = 1.4 + 2.4 * rand() * rand();
            dust[o + 9] = (0.3 + 0.3 * rand()) * (0.6 + 0.4 * pw) * (0.6 + 0.4 * heft);
        }
    }
    function stepJolt(dt) {
        var _a;
        if (!jolt.on)
            return false;
        const w = 2 * Math.PI * 11;
        const z = 0.2;
        for (let left = dt; left > 1e-6; left -= 1 / 240) {
            const h = Math.min(left, 1 / 240);
            jolt.vx += (-w * w * jolt.x - 2 * z * w * jolt.vx) * h;
            jolt.vy += (-w * w * jolt.y - 2 * z * w * jolt.vy) * h;
            jolt.vz += (-w * w * jolt.z - 2 * z * w * jolt.vz) * h;
            jolt.x += jolt.vx * h;
            jolt.y += jolt.vy * h;
            jolt.z += jolt.vz * h;
            jolt.peak = Math.min(jolt.peak, jolt.z);
        }
        if (Math.abs(jolt.x) + Math.abs(jolt.y) + Math.abs(jolt.z) < 0.02 && Math.abs(jolt.vx) + Math.abs(jolt.vy) + Math.abs(jolt.vz) < 0.5) {
            jolt.x = jolt.y = jolt.z = jolt.vx = jolt.vy = jolt.vz = 0;
            jolt.on = false;
        }
        (_a = opts.jolt) === null || _a === void 0 ? void 0 : _a.call(opts, jolt.x, jolt.y, jolt.z);
        return true;
    }
    function stepDust(dt) {
        if (!dustN)
            return false;
        const drag = Math.exp(-6 * dt);
        let w = 0;
        for (let i = 0; i < dustN; i++) {
            const o = i * DS;
            dust[o + 6] += dt;
            if (dust[o + 6] >= dust[o + 7])
                continue;
            dust[o + 3] *= drag;
            dust[o + 4] *= drag;
            dust[o + 5] = dust[o + 5] * drag - 90 * dt;
            dust[o] += dust[o + 3] * dt;
            dust[o + 1] += dust[o + 4] * dt;
            dust[o + 2] = Math.max(0.4, dust[o + 2] + dust[o + 5] * dt);
            if (w !== i)
                dust.copyWithin(w * DS, o, o + DS);
            w++;
        }
        dustN = w;
        return true;
    }
    function preFlight(d, p, i, t) {
        const init = (d.init);
        d.x = init.x[0] + init.v[0] * t;
        d.y = init.x[1] + init.v[1] * t;
        d.z = init.x[2] + init.v[2] * t - 0.5 * GRAV * t * t;
        const w = init.w;
        const wl = Math.hypot(w[0], w[1], w[2]);
        const R0 = quatToMat(init.q);
        const Rt = wl > 1e-6 ? matMul(axisAngle(w[0] / wl, w[1] / wl, w[2] / wl, wl * t), R0) : R0;
        d.M = p && !p.switchAt[i] ? matMul(Rt, p.S[i]) : Rt;
    }
    const NM = new Float32Array(9);
    const MODEL = new Float32Array(16);
    const TRAY = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
    const ID3 = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);
    function dieModel(d) {
        var _a;
        let M = d.M;
        const vs = (_a = d.vs) !== null && _a !== void 0 ? _a : 1;
        let bz = 0, bx = 0, by = 0;
        if (d.bump && d.bump.t > 0) {
            const b = d.bump, u = Math.min(1, b.t / b.dur), arc = 4 * u * (1 - u);
            bz = b.h * arc;
            bx = b.dx * arc;
            by = b.dy * arc;
            const l = Math.hypot(b.dx, b.dy);
            M = matMul(axisAngle(l ? -b.dy / l : .8, l ? b.dx / l : .6, 0, b.turn * arc + b.spin * u * Math.PI * 2), d.M);
        }
        const r = d.r * vs;
        MODEL[0] = M[0] * r;
        MODEL[1] = M[3] * r;
        MODEL[2] = M[6] * r;
        MODEL[3] = 0;
        MODEL[4] = M[1] * r;
        MODEL[5] = M[4] * r;
        MODEL[6] = M[7] * r;
        MODEL[7] = 0;
        MODEL[8] = M[2] * r;
        MODEL[9] = M[5] * r;
        MODEL[10] = M[8] * r;
        MODEL[11] = 0;
        const on = d.state === 'rest' ? 1 : 0;
        MODEL[12] = d.x + bx + jolt.x * on;
        MODEL[13] = d.y + by + jolt.y * on;
        MODEL[14] = d.z * vs + bz + jolt.z * on;
        MODEL[15] = 1;
        NM[0] = M[0];
        NM[1] = M[3];
        NM[2] = M[6];
        NM[3] = M[1];
        NM[4] = M[4];
        NM[5] = M[7];
        NM[6] = M[2];
        NM[7] = M[5];
        NM[8] = M[8];
    }
    function shadowBox() {
        let x0 = Infinity;
        let y0 = Infinity;
        let x1 = -Infinity;
        let y1 = -Infinity;
        const kx = -LIGHT[0] / LIGHT[2];
        const ky = -LIGHT[1] / LIGHT[2];
        for (const d of dice) {
            if (d.state === 'wait')
                continue;
            const m = d.r * 2.1 + 6;
            const sx = d.x + kx * d.z;
            const sy = d.y + ky * d.z;
            x0 = Math.min(x0, d.x - m, sx - m);
            y0 = Math.min(y0, d.y - m, sy - m);
            x1 = Math.max(x1, d.x + m, sx + m);
            y1 = Math.max(y1, d.y + m, sy + m);
        }
        if (x0 > x1)
            return null;
        const a = worldToScreen([x0, y0, 0]);
        const b = worldToScreen([x1, y1, 0]);
        const px0 = clamp(Math.floor(Math.min(a[0], b[0]) * dpr), 0, canvas.width);
        const px1 = clamp(Math.ceil(Math.max(a[0], b[0]) * dpr), 0, canvas.width);
        const py0 = clamp(Math.floor(Math.min(a[1], b[1]) * dpr), 0, canvas.height);
        const py1 = clamp(Math.ceil(Math.max(a[1], b[1]) * dpr), 0, canvas.height);
        if (px1 <= px0 || py1 <= py0)
            return null;
        return { x: px0, y: canvas.height - py1, w: px1 - px0, h: py1 - py0 };
    }
    function draw() {
        var _a, _b;
        if (lost || !floorMesh)
            return;
        gl.bindFramebuffer(gl.FRAMEBUFFER, shFb);
        gl.viewport(0, 0, SM, SM);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LEQUAL);
        gl.disable(gl.BLEND);
        gl.colorMask(false, false, false, false);
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(2, 4);
        gl.useProgram(sprog);
        gl.uniformMatrix4fv(SU.uLVP, false, LVP);
        TRAY[12] = jolt.x;
        TRAY[13] = jolt.y;
        TRAY[14] = jolt.z;
        gl.uniformMatrix4fv(SU.uModel, false, TRAY);
        for (const d of dice) {
            if (d.state === 'wait')
                continue;
            dieModel(d);
            gl.uniformMatrix4fv(SU.uModel, false, MODEL);
            drawMesh(meshFor(d.shape).body);
        }
        gl.disable(gl.POLYGON_OFFSET_FILL);
        gl.colorMask(true, true, true, true);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.useProgram(prog);
        gl.uniformMatrix4fv(U.uVP, false, VP);
        gl.uniformMatrix4fv(U.uLVP, false, LVP);
        gl.uniform3fv(U.uLight, LIGHT);
        gl.uniform3fv(U.uEye, eye);
        gl.uniform1f(U.uTexel, 1 / SM);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, shTex);
        gl.uniform1i(U.uShadow, 1);
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, shTex);
        gl.uniform1i(U.uDepth, 2);
        gl.uniform1f(U.uSoft, 0.05);
        gl.uniform1i(U.uTex, 0);
        gl.activeTexture(gl.TEXTURE0);
        gl.uniformMatrix4fv(U.uModel, false, TRAY);
        gl.uniformMatrix3fv(U.uNM, false, ID3);
        const sb = shadowBox();
        if (sb) {
            gl.uniform1i(U.uMode, 4);
            const glow = dice.reduce((m, d) => (d.skin ? Math.max(m, d.skin.under || 0, Math.min(1, d.skin.g * (d.skin.b[0] + d.skin.b[1] + d.skin.b[2]) * 0.45)) : m), 0);
            gl.uniform1f(U.uShade, ((_a = opts.shade) !== null && _a !== void 0 ? _a : 0.5) * (1 - 0.85 * glow));
            gl.enable(gl.SCISSOR_TEST);
            gl.scissor(sb.x, sb.y, sb.w, sb.h);
            drawMesh(floorMesh);
            gl.disable(gl.SCISSOR_TEST);
        }
        gl.uniform1i(U.uMode, 1);
        const pal = look;
        gl.uniform4f(U.uRim, look.rim[0] / 255, look.rim[1] / 255, look.rim[2] / 255, look.mat);
        gl.uniform3f(U.uBase, pal.lit[0] / 255, pal.lit[1] / 255, pal.lit[2] / 255);
        for (const d of dice) {
            if (d.state === 'wait')
                continue;
            dieModel(d);
            gl.uniformMatrix4fv(U.uModel, false, MODEL);
            gl.uniformMatrix3fv(U.uNM, false, NM);
            if (d.col)
                gl.uniform3f(U.uBase, d.col.b[0], d.col.b[1], d.col.b[2]);
            if (d.skin) {
                gl.uniform3f(U.uSkA, d.skin.a[0], d.skin.a[1], d.skin.a[2]);
                gl.uniform3f(U.uSkB, d.skin.b[0], d.skin.b[1], d.skin.b[2]);
                gl.uniform4f(U.uSk, d.skin.k, d.skin.g, d.skin.p, (clockMs / 1000) % 100);
            }
            else
                gl.uniform4f(U.uSk, 0, 0, 0, 0);
            drawMesh(meshFor(d.shape).body);
            if (d.col)
                gl.uniform3f(U.uBase, pal.lit[0] / 255, pal.lit[1] / 255, pal.lit[2] / 255);
        }
        gl.uniform1i(U.uMode, 2);
        gl.uniform3f(U.uInk, pal.ink[0] / 255, pal.ink[1] / 255, pal.ink[2] / 255);
        gl.bindTexture(gl.TEXTURE_2D, atlas.tex);
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        for (const d of dice) {
            if (d.state === 'wait')
                continue;
            if (d.ink === 0)
                continue;
            gl.uniform1f(U.uInkA, (_b = d.ink) !== null && _b !== void 0 ? _b : 1);
            dieModel(d);
            gl.uniformMatrix4fv(U.uModel, false, MODEL);
            gl.uniformMatrix3fv(U.uNM, false, NM);
            if (d.col)
                gl.uniform3f(U.uInk, d.col.i[0], d.col.i[1], d.col.i[2]);
            drawMesh(meshFor(d.shape).labels);
            if (d.col)
                gl.uniform3f(U.uInk, pal.ink[0] / 255, pal.ink[1] / 255, pal.ink[2] / 255);
        }
        if (dustN) {
            for (let i = 0; i < dustN; i++) {
                const o = i * DS;
                const t = dust[o + 6] / dust[o + 7];
                const a = dust[o + 9] * Math.min(1, dust[o + 6] / 0.04) * (1 - t) * (1 - t);
                const q = i * 5;
                dustData[q] = dust[o];
                dustData[q + 1] = dust[o + 1];
                dustData[q + 2] = dust[o + 2];
                dustData[q + 3] = dust[o + 8];
                dustData[q + 4] = a;
            }
            gl.useProgram(dprog);
            gl.uniformMatrix4fv(DU.uVP, false, VP);
            gl.uniform1f(DU.uPx, dpr);
            gl.bindBuffer(gl.ARRAY_BUFFER, dustBuf);
            gl.bufferSubData(gl.ARRAY_BUFFER, 0, dustData, 0, dustN * 5);
            gl.bindVertexArray(dustVao);
            gl.drawArrays(gl.POINTS, 0, dustN);
        }
        gl.depthMask(true);
        gl.disable(gl.BLEND);
    }
    function drawMesh(m) {
        gl.bindVertexArray(m.vao);
        gl.drawArrays(gl.TRIANGLES, 0, m.n);
    }
    function resize() {
        const r = canvas.getBoundingClientRect();
        if (r.width < 2 || r.height < 2)
            return;
        sizeTo(r.width, r.height);
    }
    function sizeTo(w, h) {
        var _a, _b, _c;
        W = Math.max(1, w);
        Hh = Math.max(1, h);
        dpr = (_a = opts.dpr) !== null && _a !== void 0 ? _a : Math.min(2, window.devicePixelRatio || 1);
        const cw = Math.round(W * dpr);
        const ch = Math.round(Hh * dpr);
        const wiped = canvas.width !== cw || canvas.height !== ch;
        if (canvas.width !== cw)
            canvas.width = cw;
        if (canvas.height !== ch)
            canvas.height = ch;
        A.x0 = 0;
        A.y0 = 0;
        A.x1 = W;
        A.y1 = Math.max(Hh * 0.28, Hh - Math.max(0, (_c = (_b = opts.bottom) === null || _b === void 0 ? void 0 : _b.call(opts)) !== null && _c !== void 0 ? _c : 0));
        H = clamp(r0() * 1.5, 34, 64);
        const key = [W, Hh, dpr, A.y1, H, tiltDeg].join();
        if (key !== built) {
            camera();
            if (!lost) {
                built = key;
                buildFloor();
            }
        }
        if (wiped && dice.length)
            draw();
        wake();
    }
    let built = '';
    resize();
    const sizeWatch = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => resize()) : null;
    sizeWatch === null || sizeWatch === void 0 ? void 0 : sizeWatch.observe(canvas);
    canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        lost = true;
    });
    canvas.addEventListener('webglcontextrestored', () => {
        if (gone)
            return;
        try {
            ({ prog, dprog, DU, dustBuf, dustVao, sprog, U, SU, shTex, shFb, atlas } = initGL());
            dieMesh.clear();
            floorMesh = null;
            lost = false;
            built = '';
            if (W >= 2)
                sizeTo(W, Hh);
        }
        catch (err) {
            lost = true;
            console.error(err);
        }
    });
    const onShown = () => {
        if (document.visibilityState !== 'visible' || !dice.length)
            return;
        heal();
        wake();
    };
    document.addEventListener('visibilitychange', onShown);
    function warm(w, h) {
        if (lost || dice.length || flights.length || held)
            return;
        if (W < 2 && w && h && w >= 2 && h >= 2)
            sizeTo(w, h);
        if (!floorMesh)
            return;
        const r = r0();
        dice = Object.values(SHAPES).map((shape, i) => {
            const d = makeDie(shape, 1, r * shape.size);
            d.state = 'rest';
            d.x = W * (0.2 + 0.2 * (i % 4));
            d.y = Hh * (0.3 + 0.2 * Math.floor(i / 4));
            d.z = d.zRest;
            return d;
        });
        dust.fill(0, 0, DS);
        dust.set([W / 2, Hh / 2, 2, 0, 0, 0, 0.1, 1, 2, 0.3]);
        dustN = 1;
        try {
            draw();
        }
        finally {
            dice = [];
            dustN = 0;
        }
        draw();
    }
    return {
        throw: throwDice,
        hold,
        gather,
        scatter,
        place,
        toss,
        cap(v) { capR = v; },
        drop,
        skin(d, v) { if (!d.skin && !v)
            return; d.skin = v; wake(); },
        bump(d, o) { var _a, _b; if (d.state !== 'rest' && !(o.early && ((_b = (_a = this.lie(d)) === null || _a === void 0 ? void 0 : _a.ms) !== null && _b !== void 0 ? _b : 1e4) <= o.early))
            return; d.bump = { t: -(o.wait || 0), dur: o.dur || 2 * Math.sqrt((2 * o.h) / GRAV) + 0.05, h: o.h, dx: o.dx || 0, dy: o.dy || 0, turn: o.turn || 0, spin: o.spin || 0 }; wake(); },
        tone,
        dress,
        crumb() {
            if (!look.mat)
                return null;
            const mixed = (to, k) => `rgb(${look.lit.map((v, i) => Math.round(v + (to[i] - v) * k)).join(', ')})`;
            return [mixed([255, 255, 255], .45), mixed([0, 0, 0], .45), ''];
        },
        scale,
        sizeFor: baseR,
        finger: { down: fingerDown, move: fingerMove, up: fingerUp },
        look(d) {
            const c = worldToScreen([d.x, d.y, d.z]);
            const e = worldToScreen([d.x + d.r, d.y, d.z]);
            return { x: c[0], y: c[1], r: Math.abs(e[0] - c[0]) };
        },
        eta(d) {
            var _a, _b, _c;
            const fl = d.fl;
            if (!fl || fl.imp === undefined || !(d.state === 'wait' || d.state === 'fly'))
                return null;
            const im = (_b = (fl.plan || ((_a = fl.planner) === null || _a === void 0 ? void 0 : _a.plan))) === null || _b === void 0 ? void 0 : _b.sim.impacts.slice(fl.plan ? fl.imp : 0).find((i) => i.kind === 'table' && i.die === d.fi && i.j > 260);
            if (!im)
                return null;
            const [x, y] = worldToScreen([im.x, im.y, 0]);
            return { ms: ((im.t - fl.t) / ((_c = opts.speed) !== null && _c !== void 0 ? _c : 1)) * 1000, x, y };
        },
        lie(d) {
            var _a, _b;
            const fl = d.fl, p = fl && (fl.plan || ((_a = fl.planner) === null || _a === void 0 ? void 0 : _a.plan));
            if (d.state === 'rest') {
                const [x, y] = worldToScreen([d.x, d.y, d.z]);
                return { ms: 0, x, y };
            }
            if (!p || d.fi === undefined || !(d.state === 'wait' || d.state === 'fly'))
                return null;
            const last = p.sim.frames - 1, end = Array.from(poseAt(p, d.fi, last)).slice(0, 12);
            if (fl.still === undefined)
                fl.still = [];
            if (fl.still[d.fi] === undefined) {
                let f = last;
                for (; f > 0; f--) {
                    const o = poseAt(p, d.fi, f);
                    if (Math.hypot(o[0] - end[0], o[1] - end[1], o[2] - end[2]) > 4 || end.some((v, i) => i > 2 && Math.abs(o[i] - v) > .16))
                        break;
                }
                fl.still[d.fi] = f / FPS;
            }
            const [x, y] = worldToScreen([end[0], end[1], end[2]]);
            return { ms: Math.max(0, (fl.still[d.fi] - fl.t) / ((_b = opts.speed) !== null && _b !== void 0 ? _b : 1)) * 1000, x, y };
        },
        thud(k, x = 0, y = 0) { jolt.vz -= 1500 * k; jolt.vx += x * 260 * k; jolt.vy += y * 260 * k; jolt.on = true; wake(); },
        inner() {
            const a = worldToScreen([A.x0, A.y0, 0]);
            const b = worldToScreen([A.x1, A.y1, 0]);
            return { x0: Math.min(a[0], b[0]), y0: Math.min(a[1], b[1]), x1: Math.max(a[0], b[0]), y1: Math.max(a[1], b[1]) };
        },
        restR(d) {
            const c = worldToScreen([d.x, d.y, d.zRest]);
            const e = worldToScreen([d.x + d.r, d.y, d.zRest]);
            return Math.abs(e[0] - c[0]);
        },
        clear() {
            var _a;
            if (held) {
                held.resolve([]);
                held = null;
            }
            group = null;
            grip = null;
            for (const fl of flights)
                fl.resolve([]);
            flights.length = 0;
            for (const d of dice)
                (_a = d.mv) === null || _a === void 0 ? void 0 : _a.done();
            dice = [];
            dustN = 0;
            jolt.x = jolt.y = jolt.z = jolt.vx = jolt.vy = jolt.vz = 0;
            jolt.on = false;
            jolt.peak = 0;
            draw();
        },
        fit: resize,
        warm,
        heal,
        get lost() {
            return lost;
        },
        dispose() {
            var _a;
            if (gone)
                return;
            gone = true;
            if (raf)
                cancelAnimationFrame(raf);
            raf = 0;
            sizeWatch === null || sizeWatch === void 0 ? void 0 : sizeWatch.disconnect();
            document.removeEventListener('visibilitychange', onShown);
            lost = true;
            (_a = gl.getExtension('WEBGL_lose_context')) === null || _a === void 0 ? void 0 : _a.loseContext();
        },
        advance(ms) {
            const n = Math.max(1, Math.round(ms / (1000 / 120)));
            for (let i = 0; i < n; i++)
                step(ms / 1000 / n, Infinity);
            draw();
        },
        draw,
        screenOf(i) {
            const d = dice[i];
            return d ? worldToScreen([d.x, d.y, d.z]) : null;
        },
        get dice() {
            return dice.map((d) => { var _a; return ({ sides: d.shape.sides, id: d.shape.id, value: d.value, shown: d.shape.valueOfDown[downFace(d.shape, d.M).face], state: d.state, ink: (_a = d.ink) !== null && _a !== void 0 ? _a : 1, x: d.x, y: d.y, z: d.z, r: d.r }); });
        },
        get shake() {
            return { x: jolt.x, y: jolt.y, z: jolt.z, peak: jolt.peak, dust: dustN };
        },
        get holding() {
            return !!held;
        },
        get busy() {
            return flights.length > 0 || dice.some((d) => d.state === 'hand' || d.state === 'out' || d.state === 'move');
        },
        arena: A,
    };
}
function link(gl, vs, fs) {
    const p = (gl.createProgram());
    for (const [type, src] of ([[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]])) {
        const s = (gl.createShader(type));
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
            throw new Error('Шейдер: ' + gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS))
        throw new Error('Программа: ' + gl.getProgramInfoLog(p));
    return p;
}
function uniforms(gl, p, names) {
    const o = {};
    for (const n of names)
        o[n] = gl.getUniformLocation(p, n);
    return o;
}
function pushV(out, p, n, uv, e = 1) {
    out.push(p[0], p[1], p[2], n[0], n[1], n[2], uv[0], uv[1], e);
}
function quad(out, a, b, c, d, n, uv0, uv1) {
    pushV(out, a, n, [uv0[0], uv0[1]]);
    pushV(out, b, n, [uv1[0], uv0[1]]);
    pushV(out, c, n, [uv1[0], uv1[1]]);
    pushV(out, a, n, [uv0[0], uv0[1]]);
    pushV(out, c, n, [uv1[0], uv1[1]]);
    pushV(out, d, n, [uv0[0], uv1[1]]);
}
function mesh(gl, data, old) {
    var _a;
    const vao = (_a = old === null || old === void 0 ? void 0 : old.vao) !== null && _a !== void 0 ? _a : (gl.createVertexArray());
    gl.bindVertexArray(vao);
    if (old === null || old === void 0 ? void 0 : old.buf)
        gl.deleteBuffer(old.buf);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    const st = 9 * 4;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, st, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, st, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, st, 24);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 1, gl.FLOAT, false, st, 32);
    gl.bindVertexArray(null);
    return { vao, n: data.length / 9, buf };
}
const INK_CELL = 192;
let inkKept = null;
function inkSheet(font) {
    if ((inkKept === null || inkKept === void 0 ? void 0 : inkKept.font) === font)
        return inkKept;
    const texts = new Set();
    for (const s of Object.values(SHAPES))
        for (const l of s.labels)
            texts.add(l.text + (l.mark ? '_' : ''));
    for (let i = 21; i <= 34; i++)
        texts.add(String(i));
    const list = [...texts];
    const C = INK_CELL;
    const cols = 8;
    const w = C * cols;
    const h = C * Math.ceil(list.length / cols);
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    if (ctx) {
        ctx.font = font.replace('64px', '128px');
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = ctx.strokeStyle = '#fff';
        ctx.lineWidth = 4;
        ctx.lineJoin = 'round';
    }
    const cells = new Map();
    list.forEach((k, i) => {
        const cx = (i % cols) * C + C / 2;
        const cy = Math.floor(i / cols) * C + C / 2;
        const mark = k.endsWith('_');
        const word = mark ? k.slice(0, -1) : k;
        const m = font === DEFAULT_PALETTE.font ? null : ctx === null || ctx === void 0 ? void 0 : ctx.measureText(word);
        const y = m ? cy + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 - 2 : cy;
        ctx === null || ctx === void 0 ? void 0 : ctx.fillText(word, cx, y);
        if (m)
            ctx === null || ctx === void 0 ? void 0 : ctx.strokeText(word, cx, y);
        if (mark)
            ctx === null || ctx === void 0 ? void 0 : ctx.fillRect(cx - 30, cy + 60, 60, 10);
        cells.set(k, { u0: (cx - C / 2) / w, v0: (cy - C / 2) / h, u1: (cx + C / 2) / w, v1: (cy + C / 2) / h });
    });
    const px = ctx === null || ctx === void 0 ? void 0 : ctx.getImageData(0, 0, w, h).data;
    const top = new Uint8Array(w * h);
    if (px)
        for (let i = 0; i < top.length; i++)
            top[i] = px[i * 4 + 3];
    cv.width = cv.height = 0;
    const ok = list.every((_, i) => {
        const x0 = (i % cols) * C;
        const y0 = Math.floor(i / cols) * C;
        for (let y = y0; y < y0 + C; y++)
            for (let x = x0; x < x0 + C; x++)
                if (top[y * w + x] > 128)
                    return true;
        return false;
    });
    const levels = [top];
    for (let a = w, b = h; a > 1 || b > 1;) {
        const from = levels[levels.length - 1];
        const na = Math.max(1, a >> 1);
        const nb = Math.max(1, b >> 1);
        const to = new Uint8Array(na * nb);
        for (let y = 0; y < nb; y++) {
            const r0 = Math.min(b - 1, y * 2) * a;
            const r1 = Math.min(b - 1, y * 2 + 1) * a;
            for (let x = 0; x < na; x++) {
                const c0 = Math.min(a - 1, x * 2);
                const c1 = Math.min(a - 1, x * 2 + 1);
                to[y * na + x] = (from[r0 + c0] + from[r0 + c1] + from[r1 + c0] + from[r1 + c1] + 2) >> 2;
            }
        }
        levels.push(to);
        a = na;
        b = nb;
    }
    const ink = { w, h, levels, cells, ok, font };
    if (ok)
        inkKept = ink;
    return ink;
}
function inkTex(gl, ink) {
    const t = (gl.createTexture());
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, ink.levels.length, gl.R8, ink.w, ink.h);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    ink.levels.forEach((px, i) => gl.texSubImage2D(gl.TEXTURE_2D, i, 0, 0, Math.max(1, ink.w >> i), Math.max(1, ink.h >> i), gl.RED, gl.UNSIGNED_BYTE, px));
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const ext = gl.getExtension('EXT_texture_filter_anisotropic');
    if (ext)
        gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return t;
}
function norm(a) {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
}
function sub3(a, b) {
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}
function cross3(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function smooth(t) {
    const x = clamp(t, 0, 1);
    return x * x * (3 - 2 * x);
}
function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
}
const FLIPX = new Float32Array([-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
function lookAt(e, c, up) {
    const z = norm(sub3(e, c));
    const x = norm(cross3(up, z));
    const y = cross3(z, x);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -(x[0] * e[0] + x[1] * e[1] + x[2] * e[2]), -(y[0] * e[0] + y[1] * e[1] + y[2] * e[2]), -(z[0] * e[0] + z[1] * e[1] + z[2] * e[2]), 1]);
}
function perspective(fov, aspect, n, f) {
    const t = 1 / Math.tan(fov / 2);
    return new Float32Array([t / aspect, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]);
}
function ortho(l, r, b, t, n, f) {
    return new Float32Array([2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]);
}
function mul4(a, b) {
    const o = new Float32Array(16);
    for (let c = 0; c < 4; c++)
        for (let r = 0; r < 4; r++) {
            let s = 0;
            for (let k = 0; k < 4; k++)
                s += a[k * 4 + r] * b[c * 4 + k];
            o[c * 4 + r] = s;
        }
    return o;
}
function project(M, p) {
    const x = M[0] * p[0] + M[4] * p[1] + M[8] * p[2] + M[12];
    const y = M[1] * p[0] + M[5] * p[1] + M[9] * p[2] + M[13];
    const z = M[2] * p[0] + M[6] * p[1] + M[10] * p[2] + M[14];
    const w = M[3] * p[0] + M[7] * p[1] + M[11] * p[2] + M[15];
    return [x / w, y / w, z / w];
}
function invert4(m) {
    const inv = new Float32Array(16);
    inv[0] = m[5] * m[10] * m[15] - m[5] * m[11] * m[14] - m[9] * m[6] * m[15] + m[9] * m[7] * m[14] + m[13] * m[6] * m[11] - m[13] * m[7] * m[10];
    inv[4] = -m[4] * m[10] * m[15] + m[4] * m[11] * m[14] + m[8] * m[6] * m[15] - m[8] * m[7] * m[14] - m[12] * m[6] * m[11] + m[12] * m[7] * m[10];
    inv[8] = m[4] * m[9] * m[15] - m[4] * m[11] * m[13] - m[8] * m[5] * m[15] + m[8] * m[7] * m[13] + m[12] * m[5] * m[11] - m[12] * m[7] * m[9];
    inv[12] = -m[4] * m[9] * m[14] + m[4] * m[10] * m[13] + m[8] * m[5] * m[14] - m[8] * m[6] * m[13] - m[12] * m[5] * m[10] + m[12] * m[6] * m[9];
    inv[1] = -m[1] * m[10] * m[15] + m[1] * m[11] * m[14] + m[9] * m[2] * m[15] - m[9] * m[3] * m[14] - m[13] * m[2] * m[11] + m[13] * m[3] * m[10];
    inv[5] = m[0] * m[10] * m[15] - m[0] * m[11] * m[14] - m[8] * m[2] * m[15] + m[8] * m[3] * m[14] + m[12] * m[2] * m[11] - m[12] * m[3] * m[10];
    inv[9] = -m[0] * m[9] * m[15] + m[0] * m[11] * m[13] + m[8] * m[1] * m[15] - m[8] * m[3] * m[13] - m[12] * m[1] * m[11] + m[12] * m[3] * m[9];
    inv[13] = m[0] * m[9] * m[14] - m[0] * m[10] * m[13] - m[8] * m[1] * m[14] + m[8] * m[2] * m[13] + m[12] * m[1] * m[10] - m[12] * m[2] * m[9];
    inv[2] = m[1] * m[6] * m[15] - m[1] * m[7] * m[14] - m[5] * m[2] * m[15] + m[5] * m[3] * m[14] + m[13] * m[2] * m[7] - m[13] * m[3] * m[6];
    inv[6] = -m[0] * m[6] * m[15] + m[0] * m[7] * m[14] + m[4] * m[2] * m[15] - m[4] * m[3] * m[14] - m[12] * m[2] * m[7] + m[12] * m[3] * m[6];
    inv[10] = m[0] * m[5] * m[15] - m[0] * m[7] * m[13] - m[4] * m[1] * m[15] + m[4] * m[3] * m[13] + m[12] * m[1] * m[7] - m[12] * m[3] * m[5];
    inv[14] = -m[0] * m[5] * m[14] + m[0] * m[6] * m[13] + m[4] * m[1] * m[14] - m[4] * m[2] * m[13] - m[12] * m[1] * m[6] + m[12] * m[2] * m[5];
    inv[3] = -m[1] * m[6] * m[11] + m[1] * m[7] * m[10] + m[5] * m[2] * m[11] - m[5] * m[3] * m[10] - m[9] * m[2] * m[7] + m[9] * m[3] * m[6];
    inv[7] = m[0] * m[6] * m[11] - m[0] * m[7] * m[10] - m[4] * m[2] * m[11] + m[4] * m[3] * m[10] + m[8] * m[2] * m[7] - m[8] * m[3] * m[6];
    inv[11] = -m[0] * m[5] * m[11] + m[0] * m[7] * m[9] + m[4] * m[1] * m[11] - m[4] * m[3] * m[9] - m[8] * m[1] * m[7] + m[8] * m[3] * m[5];
    inv[15] = m[0] * m[5] * m[10] - m[0] * m[6] * m[9] - m[4] * m[1] * m[10] + m[4] * m[2] * m[9] + m[8] * m[1] * m[6] - m[8] * m[2] * m[5];
    let det = m[0] * inv[0] + m[1] * inv[4] + m[2] * inv[8] + m[3] * inv[12];
    det = det ? 1 / det : 0;
    for (let i = 0; i < 16; i++)
        inv[i] *= det;
    return inv;
}
