// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/lens.js
const HEAD = `precision highp float; uniform vec2 R; uniform float Q;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*13.7);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
float n3(vec3 p){float z=floor(p.z),f=fract(p.z);f=f*f*(3.-2.*f);return mix(n(p.xy+z*vec2(37.,17.)),n(p.xy+(z+1.)*vec2(37.,17.)),f);}
`;
const TAIL = '\nvoid main(){vec2 p=gl_FragCoord.xy/Q;p.y=R.y-p.y;gl_FragColor=look(p);}';
let gl = null;
let pic = null;
let dead = false;
const progs = new Map();
function wake() {
    if (gl || dead || typeof document === 'undefined')
        return gl;
    if (!pic) {
        pic = document.createElement('canvas');
        pic.width = pic.height = 16;
        pic.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl = null; progs.clear(); begun.clear(); dead = true; });
        pic.addEventListener('webglcontextrestored', () => { dead = false; });
    }
    gl = pic.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true });
    if (!gl) {
        dead = true;
        return null;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    return gl;
}
const begun = new Map();
function begin(g, src) {
    const p = g.createProgram(), sh = (k, s) => { const x = (g.createShader(k)); g.shaderSource(x, s); g.compileShader(x); g.attachShader(p, x); return x; };
    sh(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}');
    const f = sh(g.FRAGMENT_SHADER, HEAD + src + TAIL), b = { p, f, at: performance.now() };
    g.bindAttribLocation(p, 0, 'a');
    g.linkProgram(p);
    begun.set(src, b);
    return b;
}
function progOf(g, src) {
    const had = progs.get(src);
    if (had !== undefined)
        return had;
    const { p, f } = begun.get(src) || begin(g, src);
    begun.delete(src);
    const ok = g.getProgramParameter(p, g.LINK_STATUS);
    if (!ok && !g.isContextLost())
        console.warn('Рисунок сцены не собрался:', g.getShaderInfoLog(f));
    const out = ok ? { p, u: new Map() } : null;
    progs.set(src, out);
    return out;
}
const WAIT = 400, LAST = 5000;
export const ahead = (src) => () => {
    const g = wake();
    if (!g || progs.has(src))
        return false;
    const b = begun.get(src);
    if (!b) {
        begin(g, src);
        return true;
    }
    const x = g.getExtension('KHR_parallel_shader_compile'), t = performance.now() - b.at;
    if (t < LAST && !(x ? g.getProgramParameter(b.p, x.COMPLETION_STATUS_KHR) : t > WAIT))
        return true;
    g.bindFramebuffer(g.FRAMEBUFFER, null);
    run(g, src, 2, 2, 1, {});
    return false;
};
function run(g, src, w, h, q, args) {
    const m = progOf(g, src);
    if (!m)
        return false;
    g.useProgram(m.p);
    g.viewport(0, 0, Math.round(w * q), Math.round(h * q));
    const at = (k) => { let u = m.u.get(k); if (u === undefined)
        m.u.set(k, u = g.getUniformLocation(m.p, k)); return u; };
    let slot = 0;
    for (const [k, v] of Object.entries({ ...args, R: [w, h], Q: q })) {
        if (typeof v === 'number')
            g.uniform1f(at(k), v);
        else if (v instanceof Float32Array)
            g.uniform4fv(at(k), v);
        else if (Array.isArray(v))
            (v.length === 2 ? g.uniform2fv(at(k), v) : v.length === 3 ? g.uniform3fv(at(k), v) : g.uniform4fv(at(k), v));
        else {
            g.activeTexture(g.TEXTURE0 + slot);
            g.bindTexture(g.TEXTURE_2D, (v).tex);
            g.uniform1i(at(k), slot++);
        }
    }
    g.disable(g.BLEND);
    g.drawArrays(g.TRIANGLES, 0, 3);
    return true;
}
export function put(to, src, x, y, w, h, q, args) {
    const g = wake(), W = Math.round(w * q), H = Math.round(h * q);
    if (!g || !pic || W < 2 || H < 2)
        return false;
    if (pic.width < W || pic.height < H) {
        pic.width = Math.max(pic.width, W);
        pic.height = Math.max(pic.height, H);
    }
    g.bindFramebuffer(g.FRAMEBUFFER, null);
    g.enable(g.SCISSOR_TEST);
    g.scissor(0, 0, W + 2, H + 2);
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT);
    g.disable(g.SCISSOR_TEST);
    if (!run(g, src, w, h, q, args))
        return false;
    to.drawImage(pic, 0, pic.height - H, W, H, x, y, w, h);
    return true;
}
export function plate(src, w, h, q, args) {
    const g = wake(), W = Math.round(w * q), H = Math.round(h * q);
    if (!g || W < 2 || H < 2)
        return null;
    const tex = g.createTexture(), fbo = g.createFramebuffer();
    g.activeTexture(g.TEXTURE0);
    g.bindTexture(g.TEXTURE_2D, tex);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, W, H, 0, g.RGBA, g.UNSIGNED_BYTE, null);
    for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST]])
        g.texParameteri(g.TEXTURE_2D, k, v);
    g.bindFramebuffer(g.FRAMEBUFFER, fbo);
    g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tex, 0);
    const ok = run(g, src, w, h, q, args);
    g.bindFramebuffer(g.FRAMEBUFFER, null);
    if (ok)
        return { tex, fbo, w: W, h: H };
    g.deleteTexture(tex);
    g.deleteFramebuffer(fbo);
    return null;
}
export const drop = (...l) => { for (const p of l)
    if (p && gl) {
        gl.deleteTexture(p.tex);
        gl.deleteFramebuffer(p.fbo);
    } };
