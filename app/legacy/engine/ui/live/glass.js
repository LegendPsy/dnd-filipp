// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/glass.js
import { can, clamp, part } from './kit.js';
import { matOf, pickMat } from './glass-mats.js';
const HEAD = `precision highp float; uniform vec2 r; uniform float t; uniform float soft; uniform float grow; uniform float veil;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
float hexd(vec2 p){p=abs(p);return max(dot(p,vec2(.5,.866)),p.x);}
`;
const CALM = `
vec3 mat(vec2 u){vec3 c=raw(u);float k=(.43-.06*veil)/(1.-veil),q=.7*k,y=sqrt(dot(c*c,vec3(.21,.72,.07)));return y>q?c*(q+(k-q)*(1.-exp((q-y)/(k-q))))/y:c;}`;
const TAIL = `
void main(){vec2 u=gl_FragCoord.xy/r.y;vec3 c=vec3(0.);
 if(soft>0.){for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=mat(u+vec2(float(i),float(j))*soft);c/=9.;}else c=mat(u);
 float a=1.;
 if(grow<1.){float w=r.x/r.y,d=distance(u,vec2(w*.5,.5))/w;a=smoothstep(0.,.18,grow*1.75-d*1.05-fb(u*3.)*.55);c+=(1.-a)*a*1.6*c;}
 float v=veil*grow;
 gl_FragColor=vec4(c*a*(1.-v)+vec3(.0667,.0549,.0863)*v,a*(1.-v)+v);}`;
const W0 = 1024, H0 = 128, GROW = 900;
const QUICK = 32, SLOW = 65;
let gl = null;
const pic = typeof document === 'undefined' ? null : document.createElement('canvas');
let dead = false;
const progs = new Map();
const off = () => { dead = true; gl = null; document.documentElement.dataset.nogl = '1'; };
function wake() {
    if (gl || dead || !pic)
        return !!gl;
    if (!pic.width || pic.width !== W0) {
        pic.width = W0;
        pic.height = H0;
        pic.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl = null; progs.clear(); begun.clear(); lost = true; });
        pic.addEventListener('webglcontextrestored', () => { lost = false; kick(); });
    }
    if (lost)
        return false;
    gl = (pic.getContext('webgl', { preserveDrawingBuffer: true, antialias: false }));
    if (!gl) {
        off();
        return false;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    return true;
}
let lost = false;
const begun = new Map();
function begin(m) {
    const g = (gl);
    let b = begun.get(m);
    if (b || progs.has(m))
        return b;
    const p = g.createProgram(), sh = (k, s) => { const x = (g.createShader(k)); g.shaderSource(x, s); g.compileShader(x); g.attachShader(p, x); return x; };
    sh(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}');
    const f = sh(g.FRAGMENT_SHADER, `${HEAD}vec3 ${m.calm ? 'raw' : 'mat'}(vec2 u){float w=r.x/r.y;\n${m.gl}\n}${m.calm ? CALM : ''}${TAIL}`);
    g.bindAttribLocation(p, 0, 'a');
    g.linkProgram(p);
    begun.set(m, b = { p, f, at: performance.now() });
    return b;
}
const WAIT = 400;
function ready(m) {
    const b = begin(m);
    if (!b || !can())
        return true;
    const g = (gl), x = g.getExtension('KHR_parallel_shader_compile');
    return x ? g.getProgramParameter(b.p, x.COMPLETION_STATUS_KHR) || performance.now() - b.at > 3000 : performance.now() - b.at > WAIT;
}
function progOf(m) {
    const had = progs.get(m);
    if (had !== undefined)
        return had;
    const g = (gl), { p, f } = (begin(m));
    begun.delete(m);
    const ok = g.getProgramParameter(p, g.LINK_STATUS);
    if (!ok && !g.isContextLost())
        console.warn('Материал плитки не собрался:', g.getShaderInfoLog(f));
    const out = ok ? { p, u: Object.fromEntries(['r', 't', 'soft', 'grow', 'veil'].map((x) => [x, g.getUniformLocation(p, x)])) } : null;
    progs.set(m, out);
    return out;
}
export const warmGlass = () => { if (!dead)
    wake(); };
function paint(m, w, h, t, soft, grow, veil) {
    const g = (gl), q = progOf(m);
    if (!q)
        return false;
    g.useProgram(q.p);
    g.viewport(0, 0, w, h);
    g.enable(g.SCISSOR_TEST);
    g.scissor(0, 0, w, h);
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT);
    g.uniform2f(q.u.r, w, h);
    g.uniform1f(q.u.t, t);
    g.uniform1f(q.u.soft, soft);
    g.uniform1f(q.u.grow, grow);
    g.uniform1f(q.u.veil, veil);
    g.drawArrays(g.TRIANGLES, 0, 3);
    return true;
}
let frostPic = null;
function frost() {
    if (frostPic)
        return frostPic;
    const c = document.createElement('canvas'), g = (c.getContext('2d'));
    c.width = c.height = 96;
    const d = g.createImageData(96, 96);
    for (let i = 0; i < d.data.length; i += 4) {
        d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255;
        d.data[i + 3] = 17;
    }
    g.putImageData(d, 0, 0);
    document.documentElement.style.setProperty('--lv-frost', `url(${c.toDataURL()})`);
    return (frostPic = c);
}
const fresh = new Map();
const secs = (now) => now / 1000 % 1000;
function face(n, now) {
    const id = n.mat || '', m = matOf(id), W = n.clientWidth, H = n.clientHeight;
    if (!W || !H || !wake() || !ready(m))
        return false;
    if (fresh.get(id) === 0)
        fresh.set(id, now);
    const at = fresh.get(id), grow = at === undefined ? 1 : part(now, at, at + GROW);
    const a = clamp(Math.round(W / 2), 8, W0), b = clamp(Math.round(H / 2), 4, H0);
    if (!paint(m, a, b, secs(now), .05, grow, m.veil))
        return false;
    if (n.width !== a || n.height !== b) {
        n.width = a;
        n.height = b;
    }
    const g = (n.getContext('2d'));
    g.globalCompositeOperation = 'copy';
    g.drawImage((pic), 0, H0 - b, a, b, 0, 0, a, b);
    g.globalCompositeOperation = 'source-over';
    return true;
}
const panes = typeof document === 'undefined' ? null : ((document.getElementsByClassName('lv-gl')));
const ALIVE = 6;
const LOOK = 300;
let lit = 0;
let raf = 0, nap = 0, quickAt = 0, slowAt = 0, looked = 0;
const pours = (n, now) => { const at = fresh.get(n.mat || ''); return at !== undefined && (at === 0 || now - at < GROW + 100); };
function frame(now) {
    raf = 0;
    if (dead || !panes)
        return;
    const list = [...panes].filter((n) => { if (n.gone || !n.offsetParent)
        return false; const r = n.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; });
    if (now - looked > LOOK) {
        looked = now;
        for (const n of list)
            n.shut = !open((n.parentElement));
    }
    const quick = now - quickAt > QUICK - 4, slow = now - slowAt > SLOW - 4;
    if (quick)
        quickAt = now;
    if (slow)
        slowAt = now;
    let live = 0, next = LOOK;
    for (const n of list) {
        const pour = pours(n, now), alive = pour || (!n.shut && live++ < ALIVE), fast = pour || !!matOf(n.mat || '').fast;
        if (!n.done || (alive && (fast ? quick : slow)))
            n.done = face(n, now);
        if (alive)
            next = Math.min(next, fast ? QUICK : SLOW);
    }
    if (now < lit && document.querySelector('.sheet[data-live]'))
        lit = Math.max(lit, now + 3000);
    if (list.length && can())
        rest(next);
    else if (panes.length || calls.size || now < lit)
        rest(150);
}
function rest(ms) { clearTimeout(nap); nap = window.setTimeout(kick, ms - 14); }
export function kick() { clearTimeout(nap); if (!raf && !dead)
    raf = requestAnimationFrame(frame); }
export function pane(card, id, way) {
    if (way)
        pickMat(id, way);
    const n = (document.createElement('canvas'));
    n.className = 'lv-gl';
    n.mat = id;
    frost();
    card.prepend(n);
    kick();
}
export function pourNow(card) {
    const n = (card.querySelector('.lv-gl')), now = performance.now();
    if (!n || !fresh.has(n.mat || ''))
        return;
    fresh.set(n.mat || '', now - GROW);
    if (wake())
        progOf(matOf(n.mat || ''));
    n.done = face(n, now);
}
export function still(from, to) {
    const a = from.querySelectorAll('.lv-gl'), b = (to.querySelectorAll('.lv-gl'));
    b.forEach((n, i) => {
        var _a;
        const o = (a[i]);
        n.gone = true;
        if ((o === null || o === void 0 ? void 0 : o.width) && o.height) {
            n.width = o.width;
            n.height = o.height;
            (_a = n.getContext('2d')) === null || _a === void 0 ? void 0 : _a.drawImage(o, 0, 0);
        }
    });
}
const litOf = (hero) => { const s = hero.state || {}; return new Set([...(s.act || []), ...(s.conc ? [s.conc] : [])].filter((x) => x.src !== 'other').map((x) => x.id)); };
const calls = new Set();
export function mountGlass(app) {
    let was = null;
    fresh.clear();
    calls.clear();
    return {
        take(hero, quiet = false) {
            const now = litOf(hero), old = was;
            was = now;
            if (!old || !can())
                return;
            for (const id of now)
                if (!old.has(id)) {
                    calls.delete(id);
                    if (quiet)
                        fresh.delete(id);
                    else {
                        fresh.set(id, 0);
                        lit = performance.now() + 9000;
                        if (wake())
                            begin(matOf(id));
                        kick();
                    }
                }
            for (const id of old)
                if (!now.has(id)) {
                    fresh.delete(id);
                    if (!quiet)
                        blow(app, id);
                }
        },
    };
}
const cardsOf = (app, id) => ([...app.querySelectorAll(`:is(.ft-card, .ps-bar)[data-mat="${CSS.escape(id)}"]`)]).filter((n) => n.getClientRects().length);
function open(card) {
    const r = card.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return !!t && card.contains(t);
}
function blow(app, id) {
    calls.add(id);
    const t0 = performance.now();
    let still = null;
    let ok = 0, none = 0;
    const end = () => { var _a; calls.delete(id); for (const n of panes ? [...panes] : [])
        if (n.gone && n.mat === id) {
            (_a = n.parentElement) === null || _a === void 0 ? void 0 : _a.classList.remove('lv-gone');
            n.remove();
        } };
    const wait = (now) => {
        var _a;
        if (!calls.has(id) || !app.isConnected || now - t0 > 60000 || dead) {
            end();
            return;
        }
        const list = cardsOf(app, id);
        none = list.length ? 0 : none + 1;
        if (none > 90) {
            end();
            return;
        }
        const off = list.filter((n) => !n.classList.contains('is-lv'));
        for (const n of off)
            if (!n.classList.contains('lv-gone')) {
                const c = (document.createElement('canvas'));
                c.className = 'lv-gl';
                c.mat = id;
                c.gone = true;
                n.prepend(c);
                n.classList.add('lv-gone');
                if (still === null || still === void 0 ? void 0 : still.width) {
                    c.width = still.width;
                    c.height = still.height;
                    (_a = c.getContext('2d')) === null || _a === void 0 ? void 0 : _a.drawImage(still, 0, 0);
                }
                else if (face(c, now))
                    still = c;
            }
        const seen = off.filter(open);
        ok = seen.length ? ok + 1 : 0;
        if (ok < 6) {
            requestAnimationFrame(wait);
            return;
        }
        calls.delete(id);
        const fly = seen.flatMap((n) => { const c = (n.querySelector(':scope > .lv-gl')); if (c)
            c.gone = false; return c ? [{ n, c }] : []; });
        end();
        for (const { n, c } of fly) {
            c.gone = true;
            go(app, n, c, id);
        }
    };
    requestAnimationFrame(wait);
}
function go(app, card, n, id) {
    const start = performance.now(), m = matOf(id), G = m.grain, c = G.c, W = n.clientWidth, H = n.clientHeight, r = card.getBoundingClientRect();
    const done = () => { sky.remove(); n.remove(); card.classList.remove('lv-gone'); };
    const sky = document.createElement('canvas'), D = Math.min(2, devicePixelRatio || 1), dir = r.left + r.width / 2 < innerWidth / 2 ? 1 : -1, pad = 130;
    const rw = clamp(Math.round(W), 1, W0), rh = clamp(Math.round(H), 1, H0);
    if (!W || !wake() || !paint(m, rw, rh, secs(start), 0, 1, 0)) {
        done();
        return;
    }
    const raw = document.createElement('canvas');
    raw.width = rw;
    raw.height = rh;
    const rg = (raw.getContext('2d', { willReadFrequently: true }));
    rg.drawImage((pic), 0, H0 - rh, rw, rh, 0, 0, rw, rh);
    const px = rg.getImageData(0, 0, rw, rh).data, was = document.createElement('canvas'), wg = (was.getContext('2d'));
    was.width = Math.round(W * D);
    was.height = Math.round(H * D);
    wg.imageSmoothingQuality = 'high';
    wg.drawImage(n, 0, 0, was.width, was.height);
    wg.fillStyle = (wg.createPattern(frost(), 'repeat'));
    wg.fillRect(0, 0, was.width, was.height);
    n.width = was.width;
    n.height = was.height;
    const R = (a, b) => a + Math.random() * (b - a), bits = [];
    for (let y = 0; y < H; y += c)
        for (let x = 0; x < W; x += c) {
            const i = (Math.min(rh - 1, Math.round(y + c / 2)) * rw + Math.min(rw - 1, Math.round((x + c / 2) * rw / W))) * 4, up = (v) => Math.min(255, v * 1.35 + 24) | 0;
            bits.push({ x, y, go: 420 * (dir > 0 ? x / W : 1 - x / W) + R(0, 130), vx: dir * G.vx * R(.7, 1.5), vy: G.vy * R(.2, 1.8), w: R(-7, 7), s: R(.55, 1.15), p: R(0, 6.28), life: R(620, 980), col: `rgb(${up(px[i])}, ${up(px[i + 1])}, ${up(px[i + 2])})` });
        }
    sky.className = 'lv-sky';
    sky.width = (W + pad * 2) * D;
    sky.height = (H + pad * 2) * D;
    Object.assign(sky.style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${W + pad * 2}px`, height: `${H + pad * 2}px` });
    document.body.append(sky);
    const a = (n.getContext('2d')), b = (sky.getContext('2d'));
    card.animate([{ transform: 'none' }, { transform: `translateX(${dir * 2.5}px)`, offset: .35 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' });
    const shape = (g, z) => {
        g.beginPath();
        if (G.f === 'hex')
            for (let i = 0; i < 6; i++)
                g.lineTo(Math.cos(i * 1.047 + .52) * z * .56, Math.sin(i * 1.047 + .52) * z * .56);
        else if (G.f === 'shard') {
            g.moveTo(-z * .6, -z * .2);
            g.lineTo(z * .1, -z * .45);
            g.lineTo(z * .7, z * .1);
            g.lineTo(-z * .1, z * .4);
        }
        else if (G.f === 'dash')
            g.rect(-z * 1.4, -z * .11, z * 2.8, z * .22);
        else if (G.f === 'pane')
            g.rect(-z * .5, -z * .36, z, z * .72);
        else
            g.arc(0, 0, z * (G.f === 'ember' ? .32 : .6), 0, 6.29);
        g.fill();
    };
    const step = (now) => {
        var _a;
        if (!card.isConnected || !n.isConnected) {
            const x = cardsOf(app, id).find((y) => !y.classList.contains('is-lv'));
            if (!x) {
                done();
                return;
            }
            card = x;
            (_a = card.querySelector(':scope > .lv-gl')) === null || _a === void 0 ? void 0 : _a.remove();
            card.prepend(n);
            card.classList.add('lv-gone');
        }
        const t = Math.max(0, now - start);
        let any = false;
        a.setTransform(1, 0, 0, 1, 0, 0);
        a.globalAlpha = 1;
        a.clearRect(0, 0, n.width, n.height);
        a.drawImage(was, 0, 0);
        for (const q of bits)
            if (t >= q.go)
                a.clearRect(Math.floor(q.x * D), Math.floor(q.y * D), Math.ceil(c * D), Math.ceil(c * D));
        b.setTransform(1, 0, 0, 1, 0, 0);
        b.clearRect(0, 0, sky.width, sky.height);
        for (const q of bits) {
            const s = t - q.go;
            if (s >= q.life)
                continue;
            any = true;
            if (s < 0)
                continue;
            const f = s / 1000, e = Math.min(1, s / 220), z = c * q.s * (1 - .55 * s / q.life), x = q.x + c / 2 + q.vx * f * (.35 + .65 * e) * (1 + f * .6), y = q.y + c / 2 + q.vy * f + G.g * f * f + Math.sin(f * 8 + q.p) * 5 * f;
            const al = Math.min(1, (1 - s / q.life) * 2.2) * (G.f === 'puff' ? .55 : .92), out = x < -2 || x > W + 2 || y < -2 || y > H + 2, g = out ? b : a, o = out ? pad : 0;
            g.setTransform(D, 0, 0, D, (x + o) * D, (y + o) * D);
            if (G.f !== 'dash')
                g.rotate(q.w * f);
            g.globalAlpha = out ? al : al * .5;
            g.fillStyle = q.col;
            shape(g, z);
        }
        if (any)
            requestAnimationFrame(step);
        else
            done();
    };
    requestAnimationFrame(step);
}
