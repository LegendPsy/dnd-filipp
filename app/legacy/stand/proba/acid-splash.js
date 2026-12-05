// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: stand/proba/acid-splash.js
import { FLY, SIT, CLING, HANG, DEAD } from '../../engine/body/motes.js';
import { DAMAGE } from '../../engine/body/react.js';
import { placeOf } from '../../engine/body/place.js';
const K = DAMAGE.acid;
const WHITE = [255, 255, 255];
const VAPOR = [238, 250, 226];
const TAU = Math.PI * 2;
export function acidSplash(w, o) {
    const { scene, motes, rnd } = w;
    const world = scene.world;
    const dx = o.to.x - o.from.x;
    const dy = o.to.y - o.from.y;
    const dist = Math.hypot(dx, dy);
    const T = 300 + dist * 0.55;
    const shot = motes.throwAt({
        from: o.from,
        to: o.to,
        body: o.body,
        T,
        arc: Math.min(90, dist * 0.22),
        r: 6.5,
        k: { role: 'bubble', ph: rnd() * TAU },
        onHit: (m, h) => { var _a; return burst(w, h, (_a = o.power) !== null && _a !== void 0 ? _a : 2.4); },
    }, LOOK);
    const drips = 3;
    for (let i = 0; i < drips; i++) {
        world.after(T * (0.25 + 0.22 * i + 0.08 * rnd()), () => {
            const m = shot.mote;
            if (m.mode === DEAD || !m.shot || m.shot.z <= 0)
                return;
            const a = rnd() * TAU;
            const R = m.r * (1 + 0.35 * m.shot.z);
            const j = ((m.shot.tn + 13) % 16) * 2;
            const vx = m.shot.tn > 3 ? (m.x - m.shot.trail[j]) / 0.036 : 0;
            motes.spawn([
                {
                    x: m.x + Math.cos(a) * R * 0.8,
                    y: m.y + Math.sin(a) * R * 0.8,
                    vx: clampV(vx) * 0.25 + (rnd() - 0.5) * 40,
                    vy: 20 + 40 * rnd(),
                    r: 1.2 + 0.8 * rnd(),
                    e: 0.15,
                    mu: 0.7,
                    air: 1.2,
                    fadeAfter: 420 + 300 * rnd(),
                    fadeMs: 520,
                    life: 2600,
                    seed: rnd(),
                    k: { role: 'spray', sz: 1.3 + 0.8 * rnd(), fizz: fizzOf(rnd, 2) },
                },
            ], LOOK);
        });
    }
    return shot;
}
function clampV(v) {
    return Math.max(-400, Math.min(400, v));
}
function burst(w, h, power) {
    const { scene, motes, rnd } = w;
    const body = h.body;
    const at = h.at;
    scene.hit({ x: at.x, y: at.y, power, dir: { x: h.dir.x, y: h.dir.y } });
    const fx = h.dir.x;
    const fy = h.dir.y;
    const list = [];
    let lx = at.x;
    let ly = at.y;
    let rect = null;
    if (body) {
        const M = placeOf(body);
        const det = M[0] * M[3] - M[1] * M[2] || 1e-9;
        const ex = at.x - M[4];
        const ey = at.y - M[5];
        lx = (M[3] * ex - M[2] * ey) / det;
        ly = (-M[1] * ex + M[0] * ey) / det;
        rect = body.rect;
    }
    if (body) {
        const rim = [];
        for (let j = 0; j < 18; j++)
            rim.push(0.62 + 0.55 * rnd());
        const tongues = [];
        for (let j = 0; j < 7; j++) {
            const a = (j / 7) * TAU + (rnd() - 0.5) * 0.7;
            const along = Math.max(0, Math.cos(a) * fx + Math.sin(a) * fy);
            tongues.push({ a, len: (6 + 7 * rnd()) * (1 + 0.8 * along), w: 3 + 2.2 * rnd() });
        }
        list.push({ mode: CLING, body, lx, ly, r: 9, creep: 0, stick: 1, fadeAfter: 900, fadeMs: 1300, life: 4200, seed: rnd(), k: { role: 'puddle', rim, tongues, ang: Math.atan2(fy, fx), sz: 11 * (0.85 + 0.1 * power) } });
    }
    const big = body ? 7 : 0;
    for (let i = 0; i < big; i++) {
        const a = rnd() * TAU;
        const q = 4 + 13 * Math.sqrt(rnd());
        let px = lx + Math.cos(a) * q + fx * q * 0.6;
        let py = ly + Math.sin(a) * q * 0.75 + fy * q * 0.6;
        if (rect) {
            px = Math.max(rect.x + 3, Math.min(rect.x + rect.w - 3, px));
            py = Math.max(rect.y + 3, Math.min(rect.y + rect.h - 6, py));
        }
        const sz = 1.6 + 1.8 * rnd();
        list.push({
            mode: CLING,
            body,
            lx: px,
            ly: py,
            r: sz,
            creep: 6 + sz * sz * 4.2 * (0.7 + 0.6 * rnd()),
            hangMs: 180 + 380 * rnd(),
            stick: 0.8,
            e: 0.1,
            mu: 0.75,
            air: 0.9,
            fadeAfter: 700 + 500 * rnd(),
            fadeMs: 650,
            life: 4200,
            seed: rnd(),
            k: { role: 'drop', sz, sx: px, sy: py, fizz: fizzOf(rnd, 3) },
        });
    }
    const n = 16;
    for (let i = 0; i < n; i++) {
        const a = rnd() * TAU;
        const sp = 90 + 260 * Math.pow(rnd(), 0.7);
        const vx = Math.cos(a) * sp + fx * sp * 0.7;
        const vy = Math.sin(a) * sp * 0.8 + fy * sp * 0.5 - 70 - 90 * rnd();
        const sz = 0.9 + 1.1 * rnd();
        list.push({
            x: at.x + Math.cos(a) * 3,
            y: at.y + Math.sin(a) * 3,
            vx,
            vy,
            r: sz,
            e: 0.18,
            mu: 0.6,
            air: 1.4,
            stick: 0.3,
            fadeAfter: 380 + 420 * rnd(),
            fadeMs: 560,
            life: 3200,
            seed: rnd(),
            k: { role: 'spray', sz, fizz: fizzOf(rnd, 2) },
        });
    }
    motes.spawn(list, LOOK, { seed: Math.floor(rnd() * 1e6) });
}
function fizzOf(rnd, n) {
    const f = [];
    for (let j = 0; j < n; j++)
        f.push({ st: 30 + rnd() * 380, dur: 140 + 180 * rnd(), dx: (rnd() - 0.5) * 2, rad: 0.5 + 0.6 * rnd() });
    return f;
}
function goneOf(m) {
    return m.age <= m.fadeAt ? 0 : Math.min(1, (m.age - m.fadeAt) / Math.max(1, m.fadeMs));
}
const LOOK = {
    gl(g, ms, it, env) {
        g.add();
        for (const m of ms) {
            if (m.mode === DEAD || m.age < 0)
                continue;
            const role = m.k.role;
            if (role === 'bubble')
                bubble(g, m);
            else if (role === 'puddle')
                puddle(g, m, env);
            else
                drop(g, m, env);
        }
    },
};
function bubble(g, m) {
    const sh = m.shot;
    if (!sh || sh.z <= 0)
        return;
    const z = sh.z;
    const R = m.r * (1 + 0.4 * z);
    const j0 = ((sh.tn - 1 + 16) % 16) * 2;
    const j1 = ((sh.tn - 3 + 16) % 16) * 2;
    const hx = sh.tn > 2 ? sh.trail[j0] - sh.trail[j1] : 0;
    const hy = sh.tn > 2 ? sh.trail[j0 + 1] - sh.trail[j1 + 1] : -1;
    const ang = Math.atan2(hy, hx);
    const sp = Math.min(1, Math.hypot(hx, hy) / 14);
    const wob = Math.sin(m.age / 46 + m.k.ph) * 0.08;
    const rx = R * (1 + 0.16 * sp + wob);
    const ry = R * (1 - 0.12 * sp - wob);
    if (sh.tn > 3) {
        const pts = [];
        const k = Math.min(sh.tn, 7);
        for (let i = k - 1; i >= 0; i--) {
            const q = ((sh.tn - 1 - i + 16 * 4) % 16) * 2;
            pts.push(sh.trail[q], sh.trail[q + 1]);
        }
        g.line(pts, [0.2, R * 0.9], K.glow, [0, 0.22], 0.9);
    }
    g.disc(m.x, m.y, R * 2.1, K.glow, 0.16, 0);
    g.disc(m.x, m.y, rx, K.glow, 0.42, 0.55, ry, ang);
    g.disc(m.x, m.y, rx * 0.72, K.core, 0.5, 0.4, ry * 0.7, ang);
    g.ring(m.x, m.y, R * 0.98, 1.1, K.core, 0.55, 0.4);
    g.disc(m.x - R * 0.38, m.y - R * 0.42, R * 0.26, WHITE, 0.85, 0.5, R * 0.18, -0.6);
}
function puddle(g, m, env) {
    var _a;
    const gone = goneOf(m);
    const grow = env.still ? 1 : 1 - Math.pow(1 - Math.min(1, m.age / 90), 3);
    const S = m.k.sz * grow * (1 - 0.55 * gone);
    const a = (1 - gone) * (1 - gone);
    if (a <= 0.01)
        return;
    const ca = Math.cos(m.k.ang);
    const sa = Math.sin(m.k.ang);
    const pts = (_a = m.k.pts) !== null && _a !== void 0 ? _a : (m.k.pts = new Array(m.k.rim.length * 2).fill(0));
    for (let j = 0; j < m.k.rim.length; j++) {
        const t = (j / m.k.rim.length) * TAU;
        const u = Math.cos(t) * S * 1.3 * m.k.rim[j];
        const v = Math.sin(t) * S * 0.85 * m.k.rim[j];
        pts[j * 2] = m.x + u * ca - v * sa;
        pts[j * 2 + 1] = m.y + u * sa + v * ca;
    }
    g.fan(m.x, m.y, pts, (u) => [u < 0.7 ? K.core : K.glow, (u < 0.7 ? 0.34 : 0.16) * a], [0.7, 1]);
    const sp = env.still ? 1 : m.age / 220;
    if (sp < 1) {
        const out = 1 - Math.pow(1 - sp, 2.2);
        const fa = 1 - sp * sp;
        for (const tg of m.k.tongues) {
            const L = tg.len * out;
            const ex = m.x + Math.cos(tg.a) * L;
            const ey = m.y + Math.sin(tg.a) * L * 0.85;
            g.line([m.x, m.y, ex, ey], [tg.w * 1.3, tg.w * 0.75], K.glow, [0.5 * fa, 0.45 * fa], 0.5);
            g.disc(ex, ey, tg.w * 0.55, K.core, 0.6 * fa, 0.55);
        }
        g.disc(m.x, m.y, m.k.sz * (0.7 + 0.5 * out), K.core, 0.7 * fa, 0.45);
    }
    g.disc(m.x - S * 0.35, m.y - S * 0.3, S * 0.3, WHITE, 0.4 * a, 0.4, S * 0.16, -0.5);
}
function drop(g, m, env) {
    const gone = goneOf(m);
    const sz = m.k.sz * (1 - 0.7 * gone);
    const a = 1 - gone;
    if (m.k.sx !== undefined && m.body && (m.mode === CLING || m.mode === HANG)) {
        const M = env.mat(m.body);
        const x0 = M[0] * m.k.sx + M[2] * m.k.sy + M[4];
        const y0 = M[1] * m.k.sx + M[3] * m.k.sy + M[5];
        if (Math.hypot(m.x - x0, m.y - y0) > 1.5)
            g.line([x0, y0, m.x, m.y], [sz * 0.4, sz * 1.1], K.glow, [0.05 * a, 0.3 * a], 0.6);
    }
    if (m.mode === FLY) {
        const tx = m.x - m.vx * 0.018;
        const ty = m.y - m.vy * 0.018;
        g.line([tx, ty, m.x, m.y], [0.25, sz * 0.9], K.glow, [0, 0.6 * a], 0.4);
        g.disc(m.x, m.y, sz * 0.85, K.core, 0.9 * a, 0.5);
        return;
    }
    let ry = sz * 0.8;
    let oy = 0;
    if (m.mode === HANG) {
        const k = Math.min(1, m.hangT / Math.max(1, m.hangMs));
        ry = sz * (0.8 + 0.9 * k);
        oy = ry * 0.6;
    }
    g.disc(m.x, m.y + oy, sz * 2.4, K.glow, 0.24 * a, 0, ry * 2.2);
    g.disc(m.x, m.y + oy, sz, K.core, 0.82 * a, 0.6, ry);
    g.disc(m.x - sz * 0.35, m.y + oy - ry * 0.35, sz * 0.32, WHITE, 0.65 * a, 0.5);
    if (env.still)
        return;
    if (m.mode === SIT || m.mode === CLING) {
        const tt = m.still;
        for (const f of m.k.fizz) {
            const q = tt - f.st;
            if (q < 0 || q > f.dur + 120)
                continue;
            const bx = m.x + f.dx * sz;
            const by = m.y - sz * 0.5 - (q / f.dur) * 2.5;
            if (q <= f.dur)
                g.ring(bx, by, f.rad * (0.6 + 0.4 * (q / f.dur)), 0.5, K.core, 0.75 * a, 0.2);
            else
                g.ring(bx, by, f.rad * (1 + 1.2 * ((q - f.dur) / 120)), 0.4, K.core, 0.55 * (1 - (q - f.dur) / 120) * a, 0.3);
        }
    }
    if (gone > 0) {
        for (let i = 0; i < 2; i++) {
            const u = Math.min(1, gone * 1.2 - i * 0.2);
            if (u <= 0)
                continue;
            const vy = m.y - 3 - u * (9 + 5 * i);
            const vx = m.x + Math.sin(m.seed * 9 + u * 3 + i) * 2.5;
            g.disc(vx, vy, 2.2 + u * 4 + i, VAPOR, 0.2 * Math.sin(Math.PI * u), 0);
        }
    }
}
