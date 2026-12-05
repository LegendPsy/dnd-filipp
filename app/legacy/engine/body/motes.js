// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/motes.js
import { placeOf } from './place.js';
export const G = 1500;
const STEP = 1000 / 120;
const SIT_V = 70;
const TOSS = 1.15;
const TEAR = 30;
export const FLY = (0);
export const SIT = (1);
export const CLING = (2);
export const HANG = (3);
export const DEAD = (4);
export const TRAIL = 16;
const TRAIL_MS = 12;
export function createMotes(world, over) {
    const groups = new Set();
    let ledges = [];
    const byBody = new Map();
    let ledgeAt = -1;
    let seenBodies = -1;
    function collect() {
        if (seenBodies === world.bodies.length && ledges.length)
            return;
        seenBodies = world.bodies.length;
        const parents = new Set();
        for (const b of world.bodies)
            if (b.parent)
                parents.add(b.parent);
        ledges = [];
        byBody.clear();
        for (const b of world.bodies) {
            if (b.k.fixed || parents.has(b) || b.rect.w < 2 || b.rect.h < 2)
                continue;
            const L = { b, M: [1, 0, 0, 1, 0, 0], P: [1, 0, 0, 1, 0, 0], I: [1, 0, 0, 1, 0, 0], x0: 0, y0: 0, x1: 0, y1: 0, ax: 0, ay: 0, pvx: 0, pvy: 0 };
            ledges.push(L);
            byBody.set(b, L);
            place(L, 0);
            L.P = L.M;
        }
    }
    function place(L, ms) {
        const r = L.b.rect;
        L.P = L.M;
        const M = placeOf(L.b);
        L.M = M;
        const det = M[0] * M[3] - M[1] * M[2] || 1e-9;
        L.I = [M[3] / det, -M[1] / det, -M[2] / det, M[0] / det, (M[2] * M[5] - M[3] * M[4]) / det, (M[1] * M[4] - M[0] * M[5]) / det];
        let x0 = Infinity;
        let y0 = Infinity;
        let x1 = -Infinity;
        let y1 = -Infinity;
        for (let i = 0; i < 4; i++) {
            const lx = r.x + (i & 1 ? r.w : 0);
            const ly = r.y + (i & 2 ? r.h : 0);
            const X = M[0] * lx + M[2] * ly + M[4];
            const Y = M[1] * lx + M[3] * ly + M[5];
            if (X < x0)
                x0 = X;
            if (X > x1)
                x1 = X;
            if (Y < y0)
                y0 = Y;
            if (Y > y1)
                y1 = Y;
        }
        L.x0 = x0;
        L.y0 = y0;
        L.x1 = x1;
        L.y1 = y1;
        if (ms > 0) {
            const lx = r.x + r.w / 2;
            const ly = r.y;
            const s = 1000 / ms;
            const vx = (M[0] * lx + M[2] * ly + M[4] - (L.P[0] * lx + L.P[2] * ly + L.P[4])) * s;
            const vy = (M[1] * lx + M[3] * ly + M[5] - (L.P[1] * lx + L.P[3] * ly + L.P[5])) * s;
            L.ax = (vx - L.pvx) * s;
            L.ay = (vy - L.pvy) * s;
            L.pvx = vx;
            L.pvy = vy;
        }
        else {
            L.ax = 0;
            L.ay = 0;
        }
    }
    function pointVel(L, x, y, ms, out = V) {
        if (ms <= 0) {
            out.x = 0;
            out.y = 0;
            return out;
        }
        const I = L.I;
        const lx = I[0] * x + I[2] * y + I[4];
        const ly = I[1] * x + I[3] * y + I[5];
        const P = L.P;
        const s = 1000 / ms;
        out.x = (x - (P[0] * lx + P[2] * ly + P[4])) * s;
        out.y = (y - (P[1] * lx + P[3] * ly + P[5])) * s;
        return out;
    }
    const V = { x: 0, y: 0 };
    function frame(ms) {
        if (ledgeAt === world.time)
            return;
        collect();
        for (const L of ledges)
            place(L, ms);
        ledgeAt = world.time;
    }
    function mote(o) {
        return {
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            r: 1.5,
            mode: FLY,
            body: null,
            lx: 0,
            ly: 0,
            lv: 0,
            age: 0,
            still: 0,
            fadeAt: Infinity,
            fadeMs: 400,
            fadeAfter: 600,
            life: 6000,
            e: 0.35,
            mu: 0.4,
            roll: 0.025,
            air: 0.6,
            g: 1,
            stick: 0,
            creep: 0,
            hangMs: 0,
            hangT: 0,
            hits: 0,
            landed: -1,
            seed: 0,
            k: null,
            shot: null,
            ...o,
        };
    }
    function spawn(list, look, o = {}) {
        var _a, _b;
        const motes = list.map((p) => {
            const m = mote(p);
            if ((m.mode === CLING || m.mode === SIT || m.mode === HANG) && m.body) {
                const M = placeOf(m.body);
                m.x = M[0] * m.lx + M[2] * m.ly + M[4];
                m.y = M[1] * m.lx + M[3] * m.ly + M[5];
            }
            return m;
        });
        const grp = { motes, item: (null), done: false };
        grp.item = over.sprite('own', {
            seed: (_a = o.seed) !== null && _a !== void 0 ? _a : 0,
            delay: (_b = o.delay) !== null && _b !== void 0 ? _b : 0,
            tick: (it, env, ms) => tick(grp, look, it, env, ms),
            gl: (g, it, env) => look.gl(g, alive(grp), it, env),
            draw2d: (ctx, it, env) => { var _a; return ((_a = look.draw2d) !== null && _a !== void 0 ? _a : dots)(ctx, alive(grp), it, env); },
        }, { life: 1e9, end: () => groups.delete(grp) });
        groups.add(grp);
        return grp;
    }
    function alive(grp) {
        return grp.motes;
    }
    function shoot(o, look) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j;
        const m = mote({ x: o.from.x, y: o.from.y, vx: o.v.x, vy: o.v.y, r: (_a = o.r) !== null && _a !== void 0 ? _a : 4, g: (_b = o.g) !== null && _b !== void 0 ? _b : 1, e: (_c = o.e) !== null && _c !== void 0 ? _c : 0.5, mu: (_d = o.mu) !== null && _d !== void 0 ? _d : 0.25, air: (_e = o.air) !== null && _e !== void 0 ? _e : 0.15, k: (_f = o.k) !== null && _f !== void 0 ? _f : null, life: (_g = o.life) !== null && _g !== void 0 ? _g : 8000, fadeAfter: Infinity });
        m.shot = { onHit: (_h = o.onHit) !== null && _h !== void 0 ? _h : null, onRest: (_j = o.onRest) !== null && _j !== void 0 ? _j : null, aim: null, T: 0, z: 0, trail: new Float32Array(TRAIL * 2), tn: 0, tAt: 0, sx: m.x, sy: m.y, rested: false };
        const group = spawn([], look);
        group.motes.push(m);
        return { group, mote: m };
    }
    function throwAt(o, look) {
        var _a, _b, _c, _d, _e;
        const T = Math.max(60, o.T);
        const body = (_a = o.body) !== null && _a !== void 0 ? _a : null;
        let lx = o.to.x;
        let ly = o.to.y;
        if (body) {
            const M = placeOf(body);
            const det = M[0] * M[3] - M[1] * M[2] || 1e-9;
            const dx = o.to.x - M[4];
            const dy = o.to.y - M[5];
            lx = (M[3] * dx - M[2] * dy) / det;
            ly = (-M[1] * dx + M[0] * dy) / det;
        }
        const arc = (_b = o.arc) !== null && _b !== void 0 ? _b : 0;
        const t = T / 1000;
        const g = arc > 0 ? (8 * arc) / (t * t) / G : 0;
        const vx = (o.to.x - o.from.x) / t;
        const vy = (o.to.y - o.from.y) / t - 0.5 * g * G * t;
        const m = mote({ x: o.from.x, y: o.from.y, vx, vy, r: (_c = o.r) !== null && _c !== void 0 ? _c : 6, g, air: 0, k: (_d = o.k) !== null && _d !== void 0 ? _d : null, life: T + 4000, fadeAfter: Infinity });
        m.shot = { onHit: (_e = o.onHit) !== null && _e !== void 0 ? _e : null, onRest: null, aim: { body, lx, ly, x: o.to.x, y: o.to.y }, T, z: 1, trail: new Float32Array(TRAIL * 2), tn: 0, tAt: 0, sx: m.x, sy: m.y, rested: false };
        const group = spawn([], look);
        group.motes.push(m);
        return { group, mote: m };
    }
    function dissolve(ms = 320) {
        for (const grp of groups) {
            for (const m of grp.motes) {
                if (m.mode === DEAD)
                    continue;
                const at = Math.max(0, m.age);
                if (m.fadeAt > at) {
                    m.fadeAt = at;
                    m.fadeMs = Math.min(m.fadeMs, ms);
                }
                else
                    m.fadeMs = Math.min(m.fadeMs, Math.max(1, at - m.fadeAt + ms));
            }
        }
    }
    function tick(grp, look, it, env, ms) {
        if (env.still) {
            let any = false;
            for (const m of grp.motes) {
                if (m.mode === DEAD)
                    continue;
                m.age += ms;
                if (m.age >= m.life && m.fadeAt === Infinity)
                    m.fadeAt = m.age;
                if (m.age >= m.fadeAt + m.fadeMs)
                    m.mode = DEAD;
                else
                    any = true;
            }
            if (!any)
                finish(grp, it);
            return;
        }
        frame(ms);
        let any = false;
        for (const m of grp.motes) {
            if (m.mode === DEAD)
                continue;
            if (m.age < 0) {
                m.age += ms;
                any = true;
                if (m.age < 0)
                    continue;
            }
            else
                m.age += ms;
            live(m, ms, look);
            if (m.mode !== DEAD)
                any = true;
        }
        if (!any)
            finish(grp, it);
    }
    function finish(grp, it) {
        if (grp.done)
            return;
        grp.done = true;
        it.life = it.t;
        groups.delete(grp);
    }
    function live(m, ms, look) {
        var _a;
        if (m.fadeAt === Infinity) {
            if (m.age >= m.life)
                m.fadeAt = m.age;
            else if (m.still >= m.fadeAfter)
                m.fadeAt = m.age;
        }
        if (m.age >= m.fadeAt + m.fadeMs) {
            m.mode = DEAD;
            return;
        }
        const sh = m.shot;
        if (sh && sh.aim) {
            aimed(m, ms);
            trail(m);
            return;
        }
        let left = ms;
        const n = Math.max(1, Math.ceil(ms / STEP));
        const h = ms / n;
        for (let i = 0; i < n && left > 0; i++, left -= h) {
            if (m.mode === FLY)
                flyStep(m, h, ms, look);
            else if (m.mode === SIT)
                sitStep(m, h, ms);
            else if (m.mode === CLING)
                clingStep(m, h, ms);
            else if (m.mode === HANG)
                hangStep(m, h, ms);
            if (m.mode === DEAD)
                return;
        }
        if (sh) {
            trail(m);
            if (!sh.rested && m.mode === SIT && m.still > 120) {
                sh.rested = true;
                (_a = sh.onRest) === null || _a === void 0 ? void 0 : _a.call(sh, m);
            }
        }
    }
    function trail(m) {
        const sh = (m.shot);
        if (sh.tn && m.age - sh.tAt < TRAIL_MS) {
            const j = ((sh.tn - 1) % TRAIL) * 2;
            sh.trail[j] = m.x;
            sh.trail[j + 1] = m.y;
            return;
        }
        const j = (sh.tn % TRAIL) * 2;
        sh.trail[j] = m.x;
        sh.trail[j + 1] = m.y;
        sh.tn++;
        sh.tAt = m.age;
    }
    function aimed(m, ms) {
        var _a;
        const sh = (m.shot);
        const aim = (sh.aim);
        if (sh.z <= 0)
            return;
        const t = Math.min(m.age, sh.T);
        const dt = (Math.min(ms, m.age) || ms) / 1000;
        let tx = aim.x;
        let ty = aim.y;
        if (aim.body) {
            const L = byBody.get(aim.body);
            const M = L ? L.M : placeOf(aim.body);
            tx = M[0] * aim.lx + M[2] * aim.ly + M[4];
            ty = M[1] * aim.lx + M[3] * aim.ly + M[5];
        }
        const s = t / 1000;
        const bx = sh.sx + m.vx * s;
        const by = sh.sy + m.vy * s + 0.5 * m.g * G * s * s;
        const u = t / sh.T;
        const w = u * u * (3 - 2 * u);
        const px = m.x;
        const py = m.y;
        m.x = bx + (tx - aim.x) * w;
        m.y = by + (ty - aim.y) * w;
        m.lv = dt > 0 ? Math.hypot(m.x - px, m.y - py) / dt : 0;
        sh.z = 1 - u;
        if (t >= sh.T) {
            sh.z = 0;
            const vx = m.vx;
            const vy = m.vy + m.g * G * s;
            const sp = Math.hypot(vx, vy) || 1;
            const hit = { body: aim.body, at: { x: tx, y: ty }, n: { x: 0, y: 0 }, dir: { x: vx / sp, y: vy / sp }, speed: sp, into: sp, face: true };
            m.x = tx;
            m.y = ty;
            m.hits++;
            m.landed = m.age;
            (_a = sh.onHit) === null || _a === void 0 ? void 0 : _a.call(sh, m, hit);
            m.fadeAt = m.age;
            m.fadeMs = Math.min(m.fadeMs, 1);
        }
    }
    function flyStep(m, h, frameMs, look) {
        const s = h / 1000;
        m.vy += m.g * G * s;
        const k = Math.max(0, 1 - m.air * s);
        m.vx *= k;
        m.vy *= k;
        const ox = m.x;
        const oy = m.y;
        m.x += m.vx * s;
        m.y += m.vy * s;
        if (Math.abs(m.vx) + Math.abs(m.vy) < 6)
            m.still += h;
        else
            m.still = 0;
        for (const L of ledges) {
            const r = m.r;
            if (m.x < L.x0 - r || m.x > L.x1 + r || m.y < L.y0 - r || m.y > L.y1 + r)
                continue;
            if (collide(m, L, ox, oy, frameMs, look))
                break;
        }
        if (m.mode !== FLY)
            return;
        walls(m, look);
    }
    function collide(m, L, ox, oy, frameMs, look) {
        var _a, _b;
        const I = L.I;
        const M = L.M;
        const rc = L.b.rect;
        const r = m.r;
        const lx = I[0] * m.x + I[2] * m.y + I[4];
        const ly = I[1] * m.x + I[3] * m.y + I[5];
        if (lx < rc.x - r || lx > rc.x + rc.w + r || ly < rc.y - r || ly > rc.y + rc.h + r)
            return false;
        const plx = I[0] * ox + I[2] * oy + I[4];
        const ply = I[1] * ox + I[3] * oy + I[5];
        if (plx > rc.x - r && plx < rc.x + rc.w + r && ply > rc.y - r && ply < rc.y + rc.h + r)
            return false;
        const dTop = ly - (rc.y - r);
        const dBot = rc.y + rc.h + r - ly;
        const dL = lx - (rc.x - r);
        const dR = rc.x + rc.w + r - lx;
        let side = 0;
        if (ply <= rc.y - r + 0.01)
            side = 0;
        else if (ply >= rc.y + rc.h + r - 0.01)
            side = 1;
        else if (plx <= rc.x - r + 0.01)
            side = 2;
        else if (plx >= rc.x + rc.w + r - 0.01)
            side = 3;
        else {
            const min = Math.min(dTop, dBot, dL, dR);
            side = min === dTop ? 0 : min === dBot ? 1 : min === dL ? 2 : 3;
        }
        const nlx = side === 2 ? -1 : side === 3 ? 1 : 0;
        const nly = side === 0 ? -1 : side === 1 ? 1 : 0;
        let nx = M[0] * nlx + M[2] * nly;
        let ny = M[1] * nlx + M[3] * nly;
        const nl = Math.hypot(nx, ny) || 1;
        nx /= nl;
        ny /= nl;
        let qx = lx;
        let qy = ly;
        if (side === 0)
            qy = rc.y - r;
        else if (side === 1)
            qy = rc.y + rc.h + r;
        else if (side === 2)
            qx = rc.x - r;
        else
            qx = rc.x + rc.w + r;
        m.x = M[0] * qx + M[2] * qy + M[4];
        m.y = M[1] * qx + M[3] * qy + M[5];
        const bv = pointVel(L, m.x, m.y, frameMs);
        let rx = m.vx - bv.x;
        let ry = m.vy - bv.y;
        const vn = rx * nx + ry * ny;
        if (vn >= 0)
            return false;
        const into = -vn;
        const sp = Math.hypot(m.vx, m.vy);
        m.hits++;
        const first = m.landed < 0;
        if (first)
            m.landed = m.age;
        let verdict = (undefined);
        if ((_a = m.shot) === null || _a === void 0 ? void 0 : _a.onHit) {
            const hit = { body: L.b, at: { x: m.x - nx * r, y: m.y - ny * r }, n: { x: nx, y: ny }, dir: { x: m.vx / (sp || 1), y: m.vy / (sp || 1) }, speed: sp, into, face: false };
            verdict = m.shot.onHit(m, hit);
            if (verdict === 'pass')
                return false;
            if (verdict === 'stop') {
                m.vx = bv.x;
                m.vy = bv.y;
                m.fadeAt = Math.min(m.fadeAt, m.age);
                return true;
            }
        }
        else if (first)
            (_b = look.land) === null || _b === void 0 ? void 0 : _b.call(look, m);
        const tx = rx - vn * nx;
        const ty = ry - vn * ny;
        const keep = slip(tx, ty, into, m);
        rx = tx * keep - vn * m.e * nx;
        ry = ty * keep - vn * m.e * ny;
        m.vx = rx + bv.x;
        m.vy = ry + bv.y;
        if (side === 0 && ny < -0.6 && into * m.e < SIT_V) {
            m.mode = SIT;
            m.body = L.b;
            m.lx = qx;
            m.ly = qy;
            const ax = M[0] / nl;
            const ay = M[1] / nl;
            m.lv = rx * ax + ry * ay;
        }
        else if (m.stick > 0 && side === 1) {
            m.mode = HANG;
            m.body = L.b;
            m.lx = qx;
            m.ly = rc.y + rc.h;
            m.hangT = 0;
        }
        return true;
    }
    function walls(m, look) {
        var _a, _b;
        const F = world.frame;
        if (!F || !F.w || !F.h)
            return;
        const r = m.r;
        let n = null;
        if (m.x < F.x + r && m.vx < 0) {
            m.x = F.x + r;
            n = { nx: 1, ny: 0 };
        }
        else if (m.x > F.x + F.w - r && m.vx > 0) {
            m.x = F.x + F.w - r;
            n = { nx: -1, ny: 0 };
        }
        if (m.y > F.y + F.h - r && m.vy > 0) {
            m.y = F.y + F.h - r;
            n = { nx: 0, ny: -1 };
        }
        else if (m.y < F.y + r && m.vy < 0 && m.g >= 0) {
            m.y = F.y + r;
            n = { nx: 0, ny: 1 };
        }
        if (!n)
            return;
        const sp = Math.hypot(m.vx, m.vy);
        const vn = m.vx * n.nx + m.vy * n.ny;
        m.hits++;
        if (m.landed < 0)
            m.landed = m.age;
        if ((_a = m.shot) === null || _a === void 0 ? void 0 : _a.onHit) {
            const hit = { body: null, at: { x: m.x - n.nx * r, y: m.y - n.ny * r }, n: { x: n.nx, y: n.ny }, dir: { x: m.vx / (sp || 1), y: m.vy / (sp || 1) }, speed: sp, into: -vn, face: false };
            const v = m.shot.onHit(m, hit);
            if (v === 'stop') {
                m.vx = 0;
                m.vy = 0;
                m.fadeAt = Math.min(m.fadeAt, m.age);
                return;
            }
        }
        else if (m.hits === 1)
            (_b = look.land) === null || _b === void 0 ? void 0 : _b.call(look, m);
        const tx = m.vx - vn * n.nx;
        const ty = m.vy - vn * n.ny;
        const keep = slip(tx, ty, -vn, m);
        m.vx = tx * keep - vn * m.e * n.nx;
        m.vy = ty * keep - vn * m.e * n.ny;
        if (n.ny < 0 && -vn * m.e < SIT_V) {
            m.vy = 0;
            m.vx *= Math.max(0, 1 - m.mu * 0.5);
        }
    }
    function sitStep(m, h, frameMs) {
        const L = m.body ? byBody.get(m.body) : null;
        if (!L)
            return release(m, 0, 0);
        const M = L.M;
        const rc = L.b.rect;
        const s = h / 1000;
        const al = Math.hypot(M[0], M[1]) || 1;
        const ax = M[0] / al;
        const ay = M[1] / al;
        const along = G * ay;
        const press = G * Math.abs(ax);
        let v = m.lv + along * s;
        const fr = m.roll * press * s;
        if (Math.abs(v) <= fr && Math.abs(along) < m.roll * press)
            v = 0;
        else
            v -= Math.sign(v) * fr;
        m.lv = v;
        m.lx += (v * s) / al;
        m.ly = rc.y - m.r;
        m.x = M[0] * m.lx + M[2] * m.ly + M[4];
        m.y = M[1] * m.lx + M[3] * m.ly + M[5];
        if (Math.abs(v) < 4)
            m.still += h;
        else
            m.still = 0;
        if (L.ay > TOSS * G && m.stick < 0.5) {
            const bv = pointVel(L, m.x, m.y, frameMs);
            const d = frameMs / 1000;
            return release(m, bv.x - L.ax * d + ax * v, bv.y - L.ay * d + ay * v);
        }
        if (m.lx < rc.x - m.r * 0.3 || m.lx > rc.x + rc.w + m.r * 0.3 || ax < 0.5) {
            const bv = pointVel(L, m.x, m.y, frameMs);
            release(m, bv.x + ax * v, bv.y + ay * v);
        }
    }
    function clingStep(m, h, frameMs) {
        const L = m.body ? byBody.get(m.body) : null;
        if (!L)
            return release(m, 0, 0);
        const M = L.M;
        const rc = L.b.rect;
        const s = h / 1000;
        const I = L.I;
        const dl = Math.hypot(I[2], I[3]) || 1;
        const dx = I[2] / dl;
        const dy = I[3] / dl;
        m.lv += (m.creep - m.lv) * Math.min(1, s * 6);
        m.lx += dx * m.lv * s;
        m.ly += dy * m.lv * s;
        m.x = M[0] * m.lx + M[2] * m.ly + M[4];
        m.y = M[1] * m.lx + M[3] * m.ly + M[5];
        if (m.lv < 2)
            m.still += h;
        else
            m.still = 0;
        if (Math.hypot(L.ax, L.ay) > TEAR * G * (0.5 + m.stick)) {
            const bv = pointVel(L, m.x, m.y, frameMs);
            return release(m, bv.x, bv.y);
        }
        if (m.ly >= rc.y + rc.h - m.r * 0.2) {
            m.ly = rc.y + rc.h;
            m.mode = HANG;
            m.hangT = 0;
        }
        else if (m.lx < rc.x || m.lx > rc.x + rc.w) {
            const bv = pointVel(L, m.x, m.y, frameMs);
            release(m, bv.x, bv.y);
        }
    }
    function hangStep(m, h, frameMs) {
        const L = m.body ? byBody.get(m.body) : null;
        if (!L)
            return release(m, 0, 0);
        const M = L.M;
        m.x = M[0] * m.lx + M[2] * m.ly + M[4];
        m.y = M[1] * m.lx + M[3] * m.ly + M[5];
        m.hangT += h;
        m.still += h;
        if (m.hangT >= m.hangMs || Math.hypot(L.ax, L.ay) > TEAR * G * 0.5) {
            const bv = pointVel(L, m.x, m.y, frameMs);
            m.y += m.r + 0.5;
            release(m, bv.x, bv.y);
            m.hits = 0;
        }
    }
    function release(m, vx, vy) {
        m.mode = FLY;
        m.body = null;
        m.vx = vx;
        m.vy = vy;
        m.still = 0;
        m.lv = 0;
    }
    return {
        spawn,
        shoot,
        throwAt,
        dissolve,
        mote,
        get count() {
            let n = 0;
            for (const g of groups)
                for (const m of g.motes)
                    if (m.mode !== DEAD)
                        n++;
            return n;
        },
        groups,
        get ledges() {
            collect();
            return ledges.map((L) => L.b);
        },
        gone(m) {
            return m.age <= m.fadeAt ? 0 : Math.min(1, (m.age - m.fadeAt) / Math.max(1, m.fadeMs));
        },
    };
}
function slip(tx, ty, into, m) {
    const vt = Math.hypot(tx, ty);
    if (vt < 1e-6)
        return 1;
    return Math.max(0, 1 - (m.mu * (1 + m.e) * into) / vt);
}
function dots(ctx, motes) {
    var _a, _b;
    ctx.globalCompositeOperation = 'lighter';
    for (const m of motes) {
        if (m.mode === DEAD || m.age < 0)
            continue;
        const c = (_b = (_a = m.k) === null || _a === void 0 ? void 0 : _a.c) !== null && _b !== void 0 ? _b : [255, 250, 235];
        const a = m.age <= m.fadeAt ? 1 : Math.max(0, 1 - (m.age - m.fadeAt) / Math.max(1, m.fadeMs));
        ctx.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${(0.8 * a).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, Math.max(0.6, m.r), 0, Math.PI * 2);
        ctx.fill();
    }
}
