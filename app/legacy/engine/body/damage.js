// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/damage.js
import { DAMAGE } from './react.js';
import { hit, cut, nudge } from './forces.js';
const live = new WeakMap();
let seq = 0;
export function lockTimes(K, power) {
    const L = K.move.lock;
    if (!L)
        return null;
    const ms = L.ms * (0.7 + 0.12 * power);
    return { start: L.delay, ms, crack: L.delay + ms };
}
export function strikeMotion(world, o) {
    var _a, _b, _c, _d;
    const K = DAMAGE[o.kind];
    if (!K)
        throw new Error(`Нет такого вида урона: ${o.kind}`);
    install(world);
    world.prepare();
    const power = clamp(Number.isFinite(o.power) ? (o.power) : 3, 0.5, 5);
    const id = ++seq;
    const target = world.bodyAt(o.x, o.y);
    const s = { id, K, power, target, line: null, at: { x: o.x, y: o.y }, dir: (_a = o.dir) !== null && _a !== void 0 ? _a : null, t0: world.time, src: (_b = o.src) !== null && _b !== void 0 ? _b : null };
    strikesOf(world).set(id, s);
    if (K.move.act === 'cut') {
        const r = world.rand;
        const dir = (_c = o.dir) !== null && _c !== void 0 ? _c : { x: 0.82 + 0.2 * (r() - 0.5), y: 0.56 + 0.3 * (r() - 0.5) };
        s.dir = dir;
        s.line = cut(world, { x: o.x, y: o.y, dir, power, kind: K.id, strike: id, len: o.len });
    }
    else {
        hit(world, { x: o.x, y: o.y, power, dir: (_d = o.dir) !== null && _d !== void 0 ? _d : null, kind: K.id, feel: K.move.feel, strike: id });
    }
    return s;
}
export function strikeById(world, id) {
    return id === undefined ? undefined : strikesOf(world).get(id);
}
function strikesOf(world) {
    let m = live.get(world);
    if (!m)
        live.set(world, (m = new Map()));
    return m;
}
const installed = new WeakSet();
function install(world) {
    if (installed.has(world))
        return;
    installed.add(world);
    world.on('sleep', () => strikesOf(world).clear());
    world.on('reach', (b, info) => {
        if (!info.kind || info.src === 'dice')
            return;
        if (info.type !== 'hit' && info.type !== 'cut')
            return;
        const K = DAMAGE[info.kind];
        if (!K)
            return;
        follow(world, b, info, K);
    });
}
function follow(world, b, info, K) {
    const M = K.move;
    const f = info.fall;
    const P = info.power;
    const pk = 0.55 + 0.15 * P;
    const r = world.rand;
    if (M.tune && f >= M.tune.min) {
        world.tune(b, { f: M.tune.f, z: M.tune.z, ms: M.tune.ms * (0.8 + 0.07 * P) });
    }
    if (M.lock && f >= M.lock.min) {
        const T = (lockTimes(K, P));
        const crack = M.lock.crack * Math.min(1, f) * pk;
        world.after(T.start, () => world.lock(b, T.ms));
        world.after(T.crack, () => {
            const a = r() * Math.PI * 2;
            nudge(world, b, { x: Math.cos(a) * crack, y: Math.sin(a) * crack, r: (r() - 0.5) * crack * 2, s: -crack * 0.6 });
        });
    }
    if (M.shake && f >= M.shake.min) {
        const S = M.shake;
        const n = Math.round(S.n * (0.75 + 0.1 * P));
        for (let i = 0; i < n; i++) {
            const fade = 1 - i / (n + 1);
            const amp = S.amp * f * fade * pk;
            const a = r() * Math.PI * 2;
            nudge(world, b, { x: Math.cos(a) * amp, y: Math.sin(a) * amp, r: (r() - 0.5) * amp * 3, tx: (r() - 0.5) * amp * 2, ty: (r() - 0.5) * amp * 2 }, 25 + i * S.gap * (0.85 + 0.3 * r()));
        }
    }
    if (M.sway && f >= M.sway.min) {
        const S = M.sway;
        const side = r() < 0.5 ? -1 : 1;
        for (let i = 0; i < S.n; i++) {
            const fade = 1 - i / (S.n + 0.5);
            const sg = (i % 2 ? -1 : 1) * side;
            const amp = S.amp * f * fade * pk;
            nudge(world, b, { r: sg * amp, x: sg * amp * 0.18, ty: sg * amp * 0.35 }, 90 + i * S.gap);
        }
    }
    if (M.drift && f >= M.drift.min) {
        const D = M.drift;
        const c = { x: b.rect.x + b.rect.w / 2, y: b.rect.y + b.rect.h / 2 };
        let nx = c.y - info.at.y;
        let ny = -(c.x - info.at.x);
        const l = Math.hypot(nx, ny);
        if (l < 1) {
            nx = r() < 0.5 ? 1 : -1;
            ny = 0;
        }
        else {
            nx /= l;
            ny /= l;
        }
        const amp = D.amp * f * pk;
        nudge(world, b, { x: nx * amp, y: ny * amp * 0.5, r: (r() < 0.5 ? -1 : 1) * amp * 0.9 }, 40);
    }
    if (M.settle && f >= M.settle.min) {
        const S = M.settle;
        world.after(S.delay, () => { var _a, _b; return nudge(world, b, { s: -S.s * f * pk, y: ((_a = S.y) !== null && _a !== void 0 ? _a : 0) * f * pk, tx: ((_b = S.tx) !== null && _b !== void 0 ? _b : 0) * f * pk }); });
    }
}
function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
}
