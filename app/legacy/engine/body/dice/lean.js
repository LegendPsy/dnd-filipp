// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/dice/lean.js
import { axisAngle, matMul, alignMat, downFace } from './sim.js';
const MU_S = 0.55;
const MU_K = 0.42;
const V_STOP = 6;
const TIP_DAMP = 0.6;
const W_ROLL = 1.2;
const mul = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
export function restPose(s, M, r) {
    const f = downFace(s, M).face;
    const fix = alignMat(mul(M, s.faces[f].n), [0, 0, -1]);
    const R = matMul(fix, M);
    let mz = Infinity;
    for (const v of s.v)
        mz = Math.min(mz, (R[6] * v[0] + R[7] * v[1] + R[8] * v[2]) * r);
    return { M: R, z: -mz, face: f, fix };
}
export function createLean(arena) {
    const dice = [];
    function add(d, drop) {
        const p = restPose(d.shape, d.M, d.r);
        const b = { shape: d.shape, r: d.r, x: d.x, y: d.y, z: p.z, M: p.M, mode: 'rest', face: p.face, vx: 0, vy: 0, tip: null, fall: null, wall: 0 };
        if (drop && d.z > p.z + 1) {
            const fx = axisOf(alignMat(mul(d.M, d.shape.faces[p.face].n), [0, 0, -1]));
            b.mode = 'fall';
            b.fall = { z0: d.z, z: d.z, vz: 0, M0: Float64Array.from(d.M), ax: fx.ax, ang: fx.ang, zr: p.z };
            b.z = d.z;
            b.M = Float64Array.from(d.M);
        }
        dice.push(b);
        return b;
    }
    function step(dt, g) {
        let moving = false;
        for (let left = dt; left > 1e-6; left -= 1 / 240) {
            const h = Math.min(left, 1 / 240);
            for (const b of dice)
                if (stepDie(b, h, g))
                    moving = true;
            push();
        }
        return moving;
    }
    function stepDie(b, h, g) {
        const gz = Math.max(1, -g[2]);
        if (b.mode === 'fall') {
            const f = b.fall;
            f.vz -= gz * h;
            f.z += f.vz * h;
            const k = Math.min(1, (f.z0 - f.z) / Math.max(1, f.z0 - f.zr));
            b.M = matMul(axisAngle(f.ax[0], f.ax[1], f.ax[2], f.ang * k), f.M0);
            b.z = f.z;
            if (f.z <= f.zr) {
                const p = restPose(b.shape, b.M, b.r);
                b.M = p.M;
                b.z = p.z;
                b.face = p.face;
                b.mode = 'rest';
                b.fall = null;
            }
            return true;
        }
        if (b.mode === 'tip')
            return stepTip(b, h, g);
        const ax = g[0];
        const ay = g[1];
        const along = Math.hypot(ax, ay);
        const edge = along > 1 ? overEdge(b, ax / gz, ay / gz) : null;
        if (edge) {
            startTip(b, edge, 0);
            return true;
        }
        if (b.mode === 'rest') {
            if (along <= MU_S * gz)
                return false;
            b.mode = 'slide';
        }
        const sp = Math.hypot(b.vx, b.vy);
        const fr = MU_K * gz;
        if (sp > 1e-3) {
            b.vx += (ax - (fr * b.vx) / sp) * h;
            b.vy += (ay - (fr * b.vy) / sp) * h;
        }
        else if (along > fr) {
            b.vx += (ax - (fr * ax) / along) * h;
            b.vy += (ay - (fr * ay) / along) * h;
        }
        const ns = Math.hypot(b.vx, b.vy);
        if (ns < V_STOP && along <= MU_S * gz) {
            b.vx = 0;
            b.vy = 0;
            b.mode = 'rest';
            return false;
        }
        b.x += b.vx * h;
        b.y += b.vy * h;
        wallsSlide(b);
        return true;
    }
    function wallsSlide(b) {
        const e = b.r * (b.shape.rCol || 1) * 0.92;
        if (b.x < arena.x0 + e) {
            b.x = arena.x0 + e;
            if (b.vx < 0)
                b.vx *= -0.15;
        }
        if (b.x > arena.x1 - e) {
            b.x = arena.x1 - e;
            if (b.vx > 0)
                b.vx *= -0.15;
        }
        if (b.y < arena.y0 + e) {
            b.y = arena.y0 + e;
            if (b.vy < 0)
                b.vy *= -0.15;
        }
        if (b.y > arena.y1 - e) {
            b.y = arena.y1 - e;
            if (b.vy > 0)
                b.vy *= -0.15;
        }
    }
    function overEdge(b, tx, ty) {
        const poly = bottom(b);
        const px = b.x + tx * b.z;
        const py = b.y + ty * b.z;
        let best = null;
        let most = 0;
        for (const e of poly.edges) {
            const out = ((px - b.x) * e.nx + (py - b.y) * e.ny) / Math.max(1e-6, e.d);
            if (out > 1 && out > most) {
                most = out;
                best = e;
            }
        }
        if (best && !roomFor(b, best.nx, best.ny))
            return null;
        return best;
    }
    function roomFor(b, nx, ny) {
        const need = b.r * (b.shape.rCol || 1) * 1.6;
        if (nx > 0.3 && b.x + need > arena.x1)
            return false;
        if (nx < -0.3 && b.x - need < arena.x0)
            return false;
        if (ny > 0.3 && b.y + need > arena.y1)
            return false;
        if (ny < -0.3 && b.y - need < arena.y0)
            return false;
        return true;
    }
    function bottom(b) {
        const vi = b.shape.faces[b.face].vi;
        const pts = vi.map((i) => {
            const w = mul(b.M, b.shape.v[i]);
            return [b.x + w[0] * b.r, b.y + w[1] * b.r];
        });
        const edges = [];
        for (let k = 0; k < vi.length; k++) {
            const a = pts[k];
            const c = pts[(k + 1) % vi.length];
            let nx = c[1] - a[1];
            let ny = -(c[0] - a[0]);
            const l = Math.hypot(nx, ny) || 1;
            nx /= l;
            ny /= l;
            let d = (a[0] - b.x) * nx + (a[1] - b.y) * ny;
            if (d < 0) {
                nx = -nx;
                ny = -ny;
                d = -d;
            }
            edges.push({ i: vi[k], j: vi[(k + 1) % vi.length], a, c, nx, ny, d });
        }
        return { edges };
    }
    function startTip(b, e, w0) {
        const next = b.shape.faces.findIndex((f, n) => n !== b.face && f.vi.includes(e.i) && f.vi.includes(e.j));
        if (next < 0)
            return;
        const n2 = mul(b.M, b.shape.faces[next].n);
        const beta = Math.acos(Math.max(-1, Math.min(1, -n2[2])));
        const k = [-e.ny, e.nx, 0];
        const P = [(e.a[0] + e.c[0]) / 2, (e.a[1] + e.c[1]) / 2, 0];
        const c0 = [b.x - P[0], b.y - P[1], b.z];
        const kc = k[0] * c0[0] + k[1] * c0[1];
        const d2 = c0[0] ** 2 + c0[1] ** 2 + c0[2] ** 2 - kc * kc;
        const Ic = (b.shape.kI || 0.4) * b.r * b.r;
        b.mode = 'tip';
        b.vx = 0;
        b.vy = 0;
        b.tip = { k, P, c0, M0: Float64Array.from(b.M), phi: 0, w: w0, beta, next, Ie: Ic + d2, Ic, d2, nx: e.nx, ny: e.ny };
    }
    function stepTip(b, h, g) {
        const t = b.tip;
        const R = axisAngle(t.k[0], t.k[1], t.k[2], t.phi);
        const c = mul(R, t.c0);
        const cx = c[1] * g[2] - c[2] * g[1];
        const cy = c[2] * g[0] - c[0] * g[2];
        const cz = c[0] * g[1] - c[1] * g[0];
        const tau = t.k[0] * cx + t.k[1] * cy + t.k[2] * cz;
        t.w += (tau / t.Ie) * h;
        t.w *= Math.exp(-TIP_DAMP * h);
        t.phi += t.w * h;
        if (t.phi <= 0) {
            t.phi = 0;
            pose(b, 0);
            b.mode = 'rest';
            b.tip = null;
            return true;
        }
        if (t.phi >= t.beta) {
            pose(b, t.beta);
            const p = restPose(b.shape, b.M, b.r);
            b.M = p.M;
            b.z = p.z;
            b.face = p.face;
            const w1 = (t.w * (t.Ic + t.d2 * Math.cos(t.beta))) / (t.Ic + t.d2);
            const dir = [t.nx, t.ny];
            b.tip = null;
            b.mode = 'rest';
            if (w1 > W_ROLL) {
                const poly = bottom(b);
                let e = null;
                let best = -1;
                for (const x of poly.edges) {
                    const s = x.nx * dir[0] + x.ny * dir[1];
                    if (s > best) {
                        best = s;
                        e = x;
                    }
                }
                if (e && best > 0.5 && roomFor(b, e.nx, e.ny))
                    startTip(b, e, w1);
            }
            return true;
        }
        pose(b, t.phi);
        return true;
    }
    function pose(b, phi) {
        const t = b.tip;
        const R = axisAngle(t.k[0], t.k[1], t.k[2], phi);
        const c = mul(R, t.c0);
        b.x = t.P[0] + c[0];
        b.y = t.P[1] + c[1];
        b.z = t.P[2] + c[2];
        b.M = matMul(R, t.M0);
    }
    function push() {
        for (let i = 0; i < dice.length; i++) {
            for (let j = i + 1; j < dice.length; j++) {
                const a = dice[i];
                const c = dice[j];
                const need = a.r * (a.shape.rCol || 1) + c.r * (c.shape.rCol || 1);
                let dx = c.x - a.x;
                let dy = c.y - a.y;
                let L = Math.hypot(dx, dy);
                if (L >= need)
                    continue;
                if (L < 1e-3) {
                    dx = 1;
                    dy = 0;
                    L = 1;
                }
                const nx = dx / L;
                const ny = dy / L;
                const over = need - L;
                const fa = a.mode === 'tip' ? 0 : c.mode === 'tip' ? 1 : 0.5;
                if (a.mode !== 'tip') {
                    a.x -= nx * over * fa;
                    a.y -= ny * over * fa;
                    const va = a.vx * nx + a.vy * ny;
                    if (va > 0) {
                        a.vx -= va * nx;
                        a.vy -= va * ny;
                    }
                }
                if (c.mode !== 'tip') {
                    c.x += nx * over * (1 - fa);
                    c.y += ny * over * (1 - fa);
                    const vc = c.vx * nx + c.vy * ny;
                    if (vc < 0) {
                        c.vx -= vc * nx;
                        c.vy -= vc * ny;
                    }
                }
                if (a.mode === 'tip' && c.mode === 'tip') {
                    a.tip.w *= -0.3;
                    c.tip.w *= -0.3;
                }
                wallsSlide(a);
                wallsSlide(c);
            }
        }
    }
    return { add, step, dice };
}
function axisOf(R) {
    const tr = R[0] + R[4] + R[8];
    const ang = Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2)));
    if (ang < 1e-6)
        return { ax: [1, 0, 0], ang: 0 };
    const s = 2 * Math.sin(ang);
    const ax = [(R[7] - R[5]) / s, (R[2] - R[6]) / s, (R[3] - R[1]) / s];
    const l = Math.hypot(ax[0], ax[1], ax[2]) || 1;
    return { ax: [ax[0] / l, ax[1] / l, ax[2] / l], ang };
}
