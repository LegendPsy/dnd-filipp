// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/forces.js
import { CH, NCH } from './kinds.js';
import { center, distTo, nearest, clamp } from './world.js';
export const WAVE_SPEED = 1.9;
const PUSH_SPEED = 2.6;
const HIT_J = 0.3;
const NEIGH = 0.7;
const PUSH_J = 0.2;
const QUAKE_J = 0.16;
const QUAKE_GAP = 46;
function peakFactor(z) {
    const s = Math.sqrt(1 - z * z);
    return Math.exp((-z / s) * Math.atan2(s, z));
}
function kickFor(b, target) {
    return (target * b.w) / peakFactor(b.k.z);
}
function pw(p) {
    return clamp(Number.isFinite(p) ? p : 3, 0.5, 5);
}
function unit(d) {
    if (!d)
        return null;
    const l = Math.hypot(d.x, d.y);
    return l > 1e-6 ? { x: d.x / l, y: d.y / l } : null;
}
const zero = () => new Array(NCH).fill(0);
function feelOf(f) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
    return {
        imp: (_a = f === null || f === void 0 ? void 0 : f.imp) !== null && _a !== void 0 ? _a : 1,
        reach: (_b = f === null || f === void 0 ? void 0 : f.reach) !== null && _b !== void 0 ? _b : 1,
        neigh: (_c = f === null || f === void 0 ? void 0 : f.neigh) !== null && _c !== void 0 ? _c : 1,
        wave: (_d = f === null || f === void 0 ? void 0 : f.wave) !== null && _d !== void 0 ? _d : 1,
        spin: (_e = f === null || f === void 0 ? void 0 : f.spin) !== null && _e !== void 0 ? _e : 1,
        tilt: (_f = f === null || f === void 0 ? void 0 : f.tilt) !== null && _f !== void 0 ? _f : 1,
        press: (_g = f === null || f === void 0 ? void 0 : f.press) !== null && _g !== void 0 ? _g : 1,
        sink: (_h = f === null || f === void 0 ? void 0 : f.sink) !== null && _h !== void 0 ? _h : 1,
        jit: (_j = f === null || f === void 0 ? void 0 : f.jit) !== null && _j !== void 0 ? _j : 1,
        corner: (_k = f === null || f === void 0 ? void 0 : f.corner) !== null && _k !== void 0 ? _k : false,
    };
}
export function hit(world, o) {
    var _a, _b, _c, _d;
    world.prepare();
    const P = pw((_a = o.power) !== null && _a !== void 0 ? _a : 3);
    const f = feelOf(o.feel);
    const J = HIT_J * P * f.imp;
    const R = (110 + 30 * P) * f.reach;
    const dir = unit(o.dir);
    const rnd = world.rand;
    const frac = P / 5;
    for (const b of world.bodies) {
        if (b.k.fixed)
            continue;
        const r = b.rect;
        const k = b.k;
        const c = center(r);
        const d = distTo(r, o.x, o.y);
        const jit = 1 + f.jit * 0.3 * (rnd() - 0.5);
        const dv = zero();
        const info = { type: 'hit', at: { x: o.x, y: o.y }, power: P, kind: (_b = o.kind) !== null && _b !== void 0 ? _b : null, dir, direct: d === 0, fall: 1, src: (_c = o.src) !== null && _c !== void 0 ? _c : null, strike: o.strike };
        if (d === 0) {
            const u = clamp((o.x - c.x) / (r.w / 2 || 1), -1, 1);
            const v = clamp((o.y - c.y) / (r.h / 2 || 1), -1, 1);
            const imp = (J * jit) / k.m;
            if (dir) {
                dv[CH.X] = dir.x * imp;
                dv[CH.Y] = dir.y * imp;
                const torque = u * dir.y - v * dir.x;
                dv[CH.R] = kickFor(b, k.rot * 0.9 * torque * frac * f.spin);
            }
            else {
                dv[CH.Y] = imp * f.sink;
                dv[CH.R] = kickFor(b, k.rot * 0.25 * (rnd() - 0.5) * frac * f.spin * f.jit);
            }
            dv[CH.S] = -kickFor(b, k.press * frac * jit * f.press);
            dv[CH.TY] = kickFor(b, k.tilt * u * frac * jit * f.tilt);
            dv[CH.TX] = -kickFor(b, k.tilt * v * frac * jit * f.tilt);
            if (f.corner) {
                dv[CH.TY] += kickFor(b, k.tilt * 0.6 * Math.sign(u || 1) * frac);
                dv[CH.TX] -= kickFor(b, k.tilt * 0.6 * Math.sign(v || 1) * frac);
            }
            world.schedule(b, 0, dv, info);
            continue;
        }
        const fall = 1 / (1 + (d / R) * (d / R));
        info.fall = fall;
        let nx = c.x - o.x;
        let ny = c.y - o.y;
        if (dir) {
            const l = Math.hypot(nx, ny) || 1;
            nx = nx / l + dir.x * 0.6;
            ny = ny / l + dir.y * 0.6;
        }
        const n = (_d = unit({ x: nx, y: ny })) !== null && _d !== void 0 ? _d : { x: 0, y: 1 };
        const imp = (J * NEIGH * f.neigh * fall * jit) / k.m;
        dv[CH.X] = n.x * imp;
        dv[CH.Y] = n.y * imp;
        const q = nearest(r, o.x, o.y);
        const torque = ((q.x - c.x) * n.y - (q.y - c.y) * n.x) / b.lever;
        dv[CH.R] = kickFor(b, k.rot * 0.8 * torque * fall * frac * f.spin);
        dv[CH.TY] = kickFor(b, -k.tilt * 0.45 * n.x * fall * frac * f.tilt);
        dv[CH.TX] = kickFor(b, k.tilt * 0.45 * n.y * fall * frac * f.tilt);
        dv[CH.S] = -kickFor(b, k.press * 0.25 * fall * frac * f.press);
        world.schedule(b, d / (WAVE_SPEED * f.wave), dv, info);
    }
}
const CUT_SPEED = 3.2;
export function cut(world, o) {
    var _a, _b, _c, _d, _e;
    world.prepare();
    const n = (_a = unit(o.dir)) !== null && _a !== void 0 ? _a : { x: 0.8, y: 0.6 };
    const P = pw((_b = o.power) !== null && _b !== void 0 ? _b : 3);
    const frac = P / 5;
    const len = (_c = o.len) !== null && _c !== void 0 ? _c : 240 + 40 * P;
    const m = { x: -n.y, y: n.x };
    const a = { x: o.x - (n.x * len) / 2, y: o.y - (n.y * len) / 2 };
    const e = { x: o.x + (n.x * len) / 2, y: o.y + (n.y * len) / 2 };
    const W = 60 + 14 * P;
    const rnd = world.rand;
    for (const b of world.bodies) {
        if (b.k.fixed)
            continue;
        const k = b.k;
        const r = b.rect;
        const c = center(r);
        const crossed = segHitsRect(a, e, r);
        const s = (c.x - o.x) * m.x + (c.y - o.y) * m.y;
        const along = clamp((c.x - a.x) * n.x + (c.y - a.y) * n.y, 0, len);
        const gap = crossed ? 0 : Math.max(0, distToLine(r, a, e));
        const fall = crossed ? 1 : 1 / (1 + (gap / W) * (gap / W));
        if (fall < 0.05)
            continue;
        const side = s >= 0 ? 1 : -1;
        const jit = 0.9 + 0.2 * rnd();
        const imp = (HIT_J * P * 0.85 * fall * jit) / k.m;
        const dv = zero();
        dv[CH.X] = (m.x * side * 1 + n.x * 0.35) * imp;
        dv[CH.Y] = (m.y * side * 1 + n.y * 0.35) * imp;
        dv[CH.TY] = kickFor(b, -k.tilt * 0.7 * m.x * side * fall * frac);
        dv[CH.TX] = kickFor(b, k.tilt * 0.7 * m.y * side * fall * frac);
        dv[CH.R] = kickFor(b, k.rot * 0.7 * side * fall * frac);
        const info = { type: 'cut', at: { x: o.x, y: o.y }, power: P, kind: (_d = o.kind) !== null && _d !== void 0 ? _d : null, dir: n, direct: crossed, fall, src: (_e = o.src) !== null && _e !== void 0 ? _e : null, strike: o.strike };
        world.schedule(b, along / CUT_SPEED, dv, info);
    }
    return { a, b: e };
}
export function segHitsRect(a, b, r) {
    let t0 = 0;
    let t1 = 1;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const tests = [
        [-dx, a.x - r.x],
        [dx, r.x + r.w - a.x],
        [-dy, a.y - r.y],
        [dy, r.y + r.h - a.y],
    ];
    for (const [p, q] of tests) {
        if (p === 0) {
            if (q < 0)
                return false;
            continue;
        }
        const t = q / p;
        if (p < 0) {
            if (t > t1)
                return false;
            if (t > t0)
                t0 = t;
        }
        else {
            if (t < t0)
                return false;
            if (t < t1)
                t1 = t;
        }
    }
    return t0 <= t1;
}
function distToLine(r, a, b) {
    const pts = [
        { x: r.x, y: r.y },
        { x: r.x + r.w, y: r.y },
        { x: r.x, y: r.y + r.h },
        { x: r.x + r.w, y: r.y + r.h },
        center(r),
    ];
    let best = Infinity;
    for (const p of pts)
        best = Math.min(best, distSeg(p, a, b));
    return best;
}
function distSeg(p, a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const l2 = dx * dx + dy * dy || 1;
    const t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / l2, 0, 1);
    return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}
export function nudge(world, b, d, delay = 0, info) {
    var _a, _b, _c, _d, _e, _f;
    if (b.k.fixed)
        return;
    const k = b.k;
    const dv = zero();
    dv[CH.X] = kickFor(b, k.move * ((_a = d.x) !== null && _a !== void 0 ? _a : 0));
    dv[CH.Y] = kickFor(b, k.move * ((_b = d.y) !== null && _b !== void 0 ? _b : 0));
    dv[CH.R] = kickFor(b, k.rot * ((_c = d.r) !== null && _c !== void 0 ? _c : 0));
    dv[CH.TX] = kickFor(b, k.tilt * ((_d = d.tx) !== null && _d !== void 0 ? _d : 0));
    dv[CH.TY] = kickFor(b, k.tilt * ((_e = d.ty) !== null && _e !== void 0 ? _e : 0));
    dv[CH.S] = kickFor(b, k.press * ((_f = d.s) !== null && _f !== void 0 ? _f : 0));
    world.schedule(b, delay, dv, info !== null && info !== void 0 ? info : { type: 'nudge', at: center(b.rect), power: 1, kind: null, dir: null, direct: false, fall: 0, src: null });
}
export function push(world, o) {
    var _a, _b, _c, _d, _e;
    world.prepare();
    const n = unit(o.dir);
    if (!n)
        return;
    const P = pw((_a = o.power) !== null && _a !== void 0 ? _a : 3);
    const frac = P / 5;
    const rnd = world.rand;
    const F = world.frame;
    const ox = (_b = o.x) !== null && _b !== void 0 ? _b : F.x + F.w / 2 - (n.x * F.w) / 2;
    const oy = (_c = o.y) !== null && _c !== void 0 ? _c : F.y + F.h / 2 - (n.y * F.h) / 2;
    const W = 140 + 35 * P;
    for (const b of world.bodies) {
        if (b.k.fixed)
            continue;
        const k = b.k;
        const c = center(b.rect);
        const along = (c.x - ox) * n.x + (c.y - oy) * n.y;
        const perp = Math.abs((c.x - ox) * n.y - (c.y - oy) * n.x);
        let fall = 1 / (1 + (perp / W) * (perp / W));
        if (along < -20)
            fall *= Math.exp((along + 20) / 120);
        if (fall < 0.02)
            continue;
        const jit = 0.85 + 0.3 * rnd();
        const imp = (PUSH_J * P * fall * jit) / k.m;
        const dv = zero();
        dv[CH.X] = n.x * imp;
        dv[CH.Y] = n.y * imp;
        dv[CH.TY] = kickFor(b, -k.tilt * 0.4 * n.x * fall * frac);
        dv[CH.TX] = kickFor(b, k.tilt * 0.4 * n.y * fall * frac);
        dv[CH.R] = kickFor(b, k.rot * 0.5 * (rnd() - 0.5) * fall * frac);
        const info = { type: 'push', at: { x: ox, y: oy }, power: P, kind: (_d = o.kind) !== null && _d !== void 0 ? _d : null, dir: n, direct: false, fall, src: (_e = o.src) !== null && _e !== void 0 ? _e : null };
        world.schedule(b, Math.max(0, along) / PUSH_SPEED, dv, info);
    }
}
export function quake(world, o = {}) {
    var _a, _b, _c;
    world.prepare();
    const P = pw((_a = o.power) !== null && _a !== void 0 ? _a : 3);
    const rnd = world.rand;
    const n = 3 + Math.round(P);
    let a = rnd() * Math.PI * 2;
    const F = world.frame;
    for (let i = 0; i < n; i++) {
        a += Math.PI + (rnd() - 0.5) * 1.2;
        const fade = 1 - i / (n + 1);
        for (const b of world.bodies) {
            if (b.k.fixed)
                continue;
            const top = !b.parent;
            const k = b.k;
            const aa = top ? a : a + (rnd() - 0.5) * 1.0;
            const amp = (QUAKE_J * P * fade * (top ? 1 : 0.55) * (0.8 + 0.4 * rnd())) / k.m;
            const dv = zero();
            dv[CH.X] = Math.cos(aa) * amp;
            dv[CH.Y] = Math.sin(aa) * amp;
            dv[CH.R] = kickFor(b, k.rot * 0.5 * (rnd() - 0.5) * fade * (P / 5));
            const info = { type: 'quake', at: { x: F.x + F.w / 2, y: F.y + F.h / 2 }, power: P, kind: (_b = o.kind) !== null && _b !== void 0 ? _b : null, dir: null, direct: top, fall: fade, src: (_c = o.src) !== null && _c !== void 0 ? _c : null };
            world.schedule(b, i * QUAKE_GAP + (top ? 0 : 6 + 10 * rnd()), dv, info);
        }
    }
}
export function pull(world, o) {
    var _a, _b, _c, _d;
    world.prepare();
    const P = pw((_a = o.power) !== null && _a !== void 0 ? _a : 3);
    const frac = P / 5;
    const J = HIT_J * P * 0.8;
    const R = 100 + 25 * P;
    const rnd = world.rand;
    for (const b of world.bodies) {
        if (b.k.fixed)
            continue;
        const k = b.k;
        const c = center(b.rect);
        const d = distTo(b.rect, o.x, o.y);
        const fall = d === 0 ? 1 : 1 / (1 + (d / R) * (d / R));
        const n = (_b = unit({ x: o.x - c.x, y: o.y - c.y })) !== null && _b !== void 0 ? _b : { x: 0, y: 0 };
        const near = Math.min(1, Math.hypot(o.x - c.x, o.y - c.y) / 30);
        const jit = 0.85 + 0.3 * rnd();
        const dv = zero();
        const imp = (J * fall * near * jit) / k.m;
        dv[CH.X] = n.x * imp;
        dv[CH.Y] = n.y * imp;
        dv[CH.S] = kickFor(b, k.press * 0.4 * fall * frac);
        dv[CH.TY] = kickFor(b, -k.tilt * 0.4 * n.x * fall * frac);
        dv[CH.TX] = kickFor(b, k.tilt * 0.4 * n.y * fall * frac);
        const info = { type: 'pull', at: { x: o.x, y: o.y }, power: P, kind: (_c = o.kind) !== null && _c !== void 0 ? _c : null, dir: null, direct: d === 0, fall, src: (_d = o.src) !== null && _d !== void 0 ? _d : null };
        world.schedule(b, d / (WAVE_SPEED * 1.4), dv, info);
    }
}
export function hold(world, o) {
    var _a;
    world.prepare();
    const f = { x: o.x, y: o.y, power: pw((_a = o.power) !== null && _a !== void 0 ? _a : 3) };
    world.addField(f);
    return {
        move(x, y) {
            f.x = x;
            f.y = y;
            world.wake();
        },
        end() {
            world.removeField(f);
        },
    };
}
