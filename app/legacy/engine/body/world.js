// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/world.js
import { KINDS, CH, NCH } from "./kinds.js";
import { seeded } from "./rand.js";
export const SUBSTEP = 1000 / 240;
const MAX_FRAME = 64;
export const SLOW_FRAME = 20;
const STEP_EVEN = 0.15;
export const STEP_N = 8;
const STEP_ODD = 2;
export function evenStep(ring, count, tmp, need = STEP_N) {
    const n = Math.min(count, STEP_N);
    if (n < need)
        return 0;
    for (let i = 0; i < n; i++) {
        const v = ring[(count - 1 - i) % STEP_N];
        let j = i;
        for (; j > 0 && tmp[j - 1] > v; j--)
            tmp[j] = tmp[j - 1];
        tmp[j] = v;
    }
    const mid = n % 2 ? tmp[(n - 1) / 2] : (tmp[n / 2 - 1] + tmp[n / 2]) / 2;
    if (!(mid > 4))
        return 0;
    let off = 0;
    for (let i = 0; i < n; i++)
        if (Math.abs(tmp[i] - mid) > STEP_EVEN * mid)
            off++;
    return off <= (n >= STEP_N ? STEP_ODD : 0) ? mid : 0;
}
const EPS_P = [0.05, 0.05, 0.02, 0.03, 0.03, 0.0004];
const ZERO = new Float64Array(6);
const EPS_V = [0.003, 0.003, 0.002, 0.003, 0.003, 0.00003];
const BOUNCE = 0.35;
const WALL_BOUNCE = 0.5;
export class World {
    constructor(opts) {
        var _a, _b, _c;
        this.clock = opts.clock;
        this.adapter = (_a = opts.adapter) !== null && _a !== void 0 ? _a : { write() { } };
        this.rand = seeded((_b = opts.seed) !== null && _b !== void 0 ? _b : 1);
        this.still = !!opts.still;
        this.timeScale = 1;
        this.time = 0;
        this.bodies = [];
        this.frame = { x: 0, y: 0, w: 0, h: 0 };
        this.pending = [];
        this.fields = new Set();
        this.actors = new Set();
        this.jobs = [];
        this.awake = false;
        this.dirty = true;
        this.quality = "high";
        this.frameStep = Infinity;
        this.stepSure = false;
        this.stepProbe = (_c = opts.stepProbe) !== null && _c !== void 0 ? _c : !this.clock.virtual;
        this._gaps = new Float64Array(STEP_N);
        this._gapN = 0;
        this._gapTmp = new Float64Array(STEP_N);
        this._longs = 0;
        this._drift = false;
        this._probing = false;
        this.stats = newStats();
        this._on = new Map();
        this._pairs = [];
        this._pairsDirty = true;
        this._nextId = 1;
        this._raf = 0;
        this._last = 0;
        this._wokeAt = 0;
        this._prevTick = -1;
        this._ema = 16;
        this._tick = this._tick.bind(this);
        if (this.stepProbe)
            this._probe(12, true);
    }
    _probe(n, boot) {
        const ring = new Float64Array(STEP_N);
        const tmp = new Float64Array(STEP_N);
        let count = 0;
        let last = -1;
        const tick = (t) => {
            if (last >= 0) {
                ring[count % STEP_N] = t - last;
                count++;
                const m = evenStep(ring, count, tmp);
                if (m && !(boot && this.awake)) {
                    this._setStep(m, true);
                    return;
                }
            }
            last = t;
            if (--n > 0)
                this.clock.frame(tick);
        };
        this.clock.frame(tick);
    }
    _idleProbe() {
        this._probing = true;
        const ring = this._gaps;
        let count = 0;
        let last = -1;
        const tick = (t) => {
            if (!this._probing)
                return;
            if (last >= 0) {
                ring[count % STEP_N] = t - last;
                count++;
            }
            last = t;
            if (count < STEP_N) {
                this._raf = this.clock.frame(tick);
                return;
            }
            const m = evenStep(ring, count, this._gapTmp);
            if (m)
                this._setStep(m, true);
            this._sleep();
        };
        this._raf = this.clock.frame(tick);
    }
    _setStep(m, sure) {
        const was = this.slowLimit;
        this.frameStep = m;
        if (sure)
            this.stepSure = true;
        if (this.slowLimit > was + 0.5)
            this.emit("stepup", this.frameStep);
    }
    add(kind, o = {}) {
        var _a, _b, _c, _d, _e, _f;
        const k = KINDS[kind];
        if (!k)
            throw new Error(`Нет такого вида тела: ${kind}`);
        const w = (2 * Math.PI * k.f) / 1000;
        const b = {
            id: this._nextId++,
            kind,
            name: (_a = o.name) !== null && _a !== void 0 ? _a : `${kind}${this._nextId - 1}`,
            k,
            el: (_b = o.el) !== null && _b !== void 0 ? _b : null,
            parent: (_c = o.parent) !== null && _c !== void 0 ? _c : null,
            depth: o.parent ? o.parent.depth + 1 : 0,
            rect: (_d = o.rect) !== null && _d !== void 0 ? _d : { x: 0, y: 0, w: 0, h: 0 },
            p: new Float64Array(NCH),
            v: new Float64Array(NCH),
            moving: false,
            collide: (_e = o.collide) !== null && _e !== void 0 ? _e : k.collide,
            wall: (_f = o.wall) !== null && _f !== void 0 ? _f : k.wall,
            w,
            c: 2 * k.z * w,
            lever: 1,
        };
        b.lever = Math.max(1, Math.hypot(b.rect.w, b.rect.h) / 2);
        this.bodies.push(b);
        this._pairsDirty = true;
        return b;
    }
    remove(b) {
        const i = this.bodies.indexOf(b);
        if (i < 0)
            return;
        this.bodies.splice(i, 1);
        this.pending = this.pending.filter((q) => q.body !== b);
        this._pairsDirty = true;
    }
    setRect(b, r) {
        b.rect = r;
        b.lever = Math.max(1, Math.hypot(r.w, r.h) / 2);
        this._pairsDirty = true;
    }
    prepare() {
        if (this.dirty && this.adapter.measure) {
            this.adapter.measure();
            this._pairsDirty = true;
        }
        this.dirty = false;
    }
    bodyAt(x, y) {
        let best = null;
        for (const b of this.bodies) {
            if (b.k.fixed || !inside(b.rect, x, y))
                continue;
            if (!best || b.depth > best.depth)
                best = b;
        }
        return best;
    }
    offset(b) {
        let x = 0;
        let y = 0;
        let q = b;
        while (q) {
            x += q.p[CH.X];
            y += q.p[CH.Y];
            q = q.parent;
        }
        return { x, y };
    }
    schedule(body, delay, dv, info) {
        if (body.k.fixed)
            return;
        const q = {
            at: this.time + Math.max(0, delay),
            body,
            dv: this.still ? [0, 0, 0, 0, 0, 0] : dv,
            info,
        };
        let i = this.pending.length;
        while (i > 0 && this.pending[i - 1].at > q.at)
            i--;
        this.pending.splice(i, 0, q);
        this.wake();
    }
    addField(f) {
        this.fields.add(f);
        this.wake();
    }
    removeField(f) {
        this.fields.delete(f);
        for (const b of this.bodies)
            if (!b.k.fixed)
                b.moving = true;
        this.wake();
    }
    addActor(a) {
        this.actors.add(a);
        this.wake();
    }
    removeActor(a) {
        this.actors.delete(a);
    }
    after(delay, fn) {
        const job = { at: this.time + Math.max(0, delay), fn };
        let i = this.jobs.length;
        while (i > 0 && this.jobs[i - 1].at > job.at)
            i--;
        this.jobs.splice(i, 0, job);
        this.wake();
    }
    tune(b, o) {
        var _a, _b;
        if (b.k.fixed || this.still)
            return;
        const w = b.w * ((_a = o.f) !== null && _a !== void 0 ? _a : 1);
        const z = Math.min(1.2, b.k.z * ((_b = o.z) !== null && _b !== void 0 ? _b : 1));
        b.tn = { until: this.time + o.ms, w, c: 2 * z * w };
        b.moving = true;
        this.wake();
    }
    lock(b, ms) {
        var _a;
        if (b.k.fixed || this.still)
            return;
        b.lockUntil = Math.max((_a = b.lockUntil) !== null && _a !== void 0 ? _a : 0, this.time + ms);
        b.moving = true;
        this.wake();
    }
    bind(b, o) {
        if (b.k.fixed)
            return;
        if (!o)
            b.bound = null;
        else {
            const w = b.w * o.f;
            const z = Math.min(1.6, b.k.z * o.z);
            b.bound = { w, c: 2 * z * w };
        }
    }
    pose(b, pose) {
        var _a, _b, _c, _d, _e, _f, _g;
        if (b.k.fixed)
            return;
        if (!pose)
            b.rest = null;
        else {
            const r = new Float64Array(NCH);
            r[CH.X] = (_a = pose.x) !== null && _a !== void 0 ? _a : 0;
            r[CH.Y] = (_b = pose.y) !== null && _b !== void 0 ? _b : 0;
            r[CH.R] = (_c = pose.r) !== null && _c !== void 0 ? _c : 0;
            r[CH.TX] = (_d = pose.tx) !== null && _d !== void 0 ? _d : 0;
            r[CH.TY] = (_e = pose.ty) !== null && _e !== void 0 ? _e : 0;
            r[CH.S] = (_f = pose.s) !== null && _f !== void 0 ? _f : 0;
            b.rest = r;
        }
        if (this.still) {
            b.p.set((_g = b.rest) !== null && _g !== void 0 ? _g : ZERO);
            b.v.fill(0);
            b._dirtyWrite = true;
            b.moving = false;
            this.adapter.write(b);
            return;
        }
        b.moving = true;
        this.wake();
    }
    on(name, fn) {
        let s = this._on.get(name);
        if (!s)
            this._on.set(name, (s = new Set()));
        s.add(fn);
        return () => s === null || s === void 0 ? void 0 : s.delete(fn);
    }
    emit(name, ...args) {
        const s = this._on.get(name);
        if (s)
            for (const fn of s)
                fn(...args);
    }
    get slowLimit() {
        return Math.max(SLOW_FRAME, Number.isFinite(this.frameStep) ? this.frameStep * 1.45 : 0);
    }
    wake() {
        if (this._probing)
            this._sleep();
        if (this.awake)
            return;
        this.awake = true;
        this._last = this.clock.now();
        this._wokeAt = this._last;
        this._prevTick = -1;
        this._gapN = 0;
        this._longs = 0;
        this._drift = false;
        this.stats = newStats();
        this._raf = this.clock.frame(this._tick);
        this.emit("wake");
    }
    _tick(t) {
        const t0 = this.clock.virtual ? 0 : performance.now();
        const raw = t - this._last;
        const dt = Math.min(MAX_FRAME, Math.max(0, raw));
        this._last = t;
        this.step(dt * this.timeScale);
        let actorsBusy = false;
        for (const a of this.actors) {
            if (a.step(dt * this.timeScale))
                actorsBusy = true;
            else
                this.actors.delete(a);
        }
        this.emit("frame", dt);
        this._write();
        const s = this.stats;
        s.frames++;
        if (this._prevTick >= 0) {
            const gap = t - this._prevTick;
            if (gap > SLOW_FRAME)
                s.slow++;
            if (gap > s.maxGap)
                s.maxGap = gap;
            if (gap > this.slowLimit)
                this._longs++;
            this._gaps[this._gapN % STEP_N] = gap;
            this._gapN++;
            const m = evenStep(this._gaps, this._gapN, this._gapTmp, Number.isFinite(this.frameStep) ? STEP_N : 2);
            if (m && m < this.frameStep)
                this._setStep(m, false);
            else if (m > this.frameStep * (1 + STEP_EVEN))
                this._drift = true;
            this._ema = this._ema * 0.85 + gap * 0.15;
            this.quality = this._ema > this.slowLimit ? "low" : "high";
        }
        this._prevTick = t;
        if (!this.clock.virtual)
            s.maxWork = Math.max(s.maxWork, performance.now() - t0);
        const busy = actorsBusy ||
            this.pending.length > 0 ||
            this.jobs.length > 0 ||
            this.fields.size > 0 ||
            this.bodies.some((b) => b.moving);
        if (busy) {
            this._raf = this.clock.frame(this._tick);
        }
        else {
            s.ms = t - this._wokeAt;
            this._raf = 0;
            if (this.stepProbe && (this._longs > 0 || this._drift || !this.stepSure))
                this._idleProbe();
            else
                this._sleep();
        }
    }
    _sleep() {
        if (this._probing) {
            this._probing = false;
            if (this._raf)
                this.clock.cancel(this._raf);
        }
        this._raf = 0;
        this.awake = false;
        this.emit("sleep", this.stats);
    }
    _write() {
        for (const b of this.bodies) {
            if (b.moving || b._dirtyWrite) {
                this.adapter.write(b);
                b._dirtyWrite = false;
            }
        }
    }
    step(dt) {
        const end = this.time + dt;
        while (this.time < end - 1e-9) {
            const h = Math.min(SUBSTEP, end - this.time);
            this._runJobs(this.time + h);
            this._applyDue(this.time + h);
            this._integrate(h);
            this._contacts();
            this._walls();
            this._limits();
            this.time += h;
        }
        this._settle();
    }
    _runJobs(until) {
        while (this.jobs.length && this.jobs[0].at <= until) {
            const job = (this.jobs.shift());
            job.fn();
        }
    }
    _applyDue(until) {
        let n = 0;
        while (n < this.pending.length && this.pending[n].at <= until)
            n++;
        if (!n)
            return;
        const due = this.pending.splice(0, n);
        for (const q of due) {
            const b = q.body;
            for (let i = 0; i < NCH; i++)
                b.v[i] += q.dv[i];
            b.moving = true;
            this.emit("reach", b, q.info);
        }
    }
    _integrate(h) {
        const fields = this.fields.size ? [...this.fields] : null;
        for (const b of this.bodies) {
            if (!b.moving && !fields)
                continue;
            if (b.k.fixed)
                continue;
            const { p, v, w, c } = b;
            const w2 = w * w;
            let ax = 0;
            let ay = 0;
            let atx = 0;
            let aty = 0;
            if (fields && !this.still) {
                for (const f of fields) {
                    const a = fieldPull(b, f);
                    ax += a.x;
                    ay += a.y;
                    atx += a.tx;
                    aty += a.ty;
                }
                if (ax || ay || atx || aty)
                    b.moving = true;
            }
            if (!b.moving)
                continue;
            if (b.lockUntil !== undefined && b.lockUntil > this.time) {
                v.fill(0);
                continue;
            }
            let ww2 = w2;
            let cc = c;
            if (b.bound) {
                ww2 = b.bound.w * b.bound.w;
                cc = b.bound.c;
            }
            if (b.tn) {
                if (b.tn.until > this.time) {
                    ww2 = b.tn.w * b.tn.w;
                    cc = b.tn.c;
                }
                else
                    b.tn = null;
            }
            const rest = b.rest;
            for (let i = 0; i < NCH; i++) {
                let a = -ww2 * (rest ? p[i] - rest[i] : p[i]) - cc * v[i];
                if (i === CH.X)
                    a += ax;
                else if (i === CH.Y)
                    a += ay;
                else if (i === CH.TX)
                    a += atx;
                else if (i === CH.TY)
                    a += aty;
                v[i] += a * h;
                p[i] += v[i] * h;
            }
        }
    }
    _contacts() {
        if (this._pairsDirty)
            this._buildPairs();
        for (const [a, b] of this._pairs) {
            if (!a.moving && !b.moving)
                continue;
            const ax = a.rect.x + a.p[CH.X];
            const ay = a.rect.y + a.p[CH.Y];
            const bx = b.rect.x + b.p[CH.X];
            const by = b.rect.y + b.p[CH.Y];
            const ox = Math.min(ax + a.rect.w, bx + b.rect.w) - Math.max(ax, bx);
            const oy = Math.min(ay + a.rect.h, by + b.rect.h) - Math.max(ay, by);
            if (ox <= 0 || oy <= 0)
                continue;
            const ia = 1 / a.k.m;
            const ib = 1 / b.k.m;
            const sum = ia + ib;
            let nx = 0;
            let ny = 0;
            let depth;
            if (ox < oy) {
                nx = ax + a.rect.w / 2 < bx + b.rect.w / 2 ? 1 : -1;
                depth = ox;
            }
            else {
                ny = ay + a.rect.h / 2 < by + b.rect.h / 2 ? 1 : -1;
                depth = oy;
            }
            a.p[CH.X] -= nx * depth * (ia / sum);
            a.p[CH.Y] -= ny * depth * (ia / sum);
            b.p[CH.X] += nx * depth * (ib / sum);
            b.p[CH.Y] += ny * depth * (ib / sum);
            const rel = (b.v[CH.X] - a.v[CH.X]) * nx + (b.v[CH.Y] - a.v[CH.Y]) * ny;
            if (rel < 0) {
                const j = (-(1 + BOUNCE) * rel) / sum;
                a.v[CH.X] -= j * ia * nx;
                a.v[CH.Y] -= j * ia * ny;
                b.v[CH.X] += j * ib * nx;
                b.v[CH.Y] += j * ib * ny;
                const spin = j * 0.6 * (nx ? 1 : -1);
                a.v[CH.R] -= spin * ia * 0.08;
                b.v[CH.R] += spin * ib * 0.08;
            }
            a.moving = true;
            b.moving = true;
        }
    }
    _buildPairs() {
        this._pairs = [];
        const bs = this.bodies.filter((b) => b.collide && !b.k.fixed);
        for (let i = 0; i < bs.length; i++) {
            for (let j = i + 1; j < bs.length; j++) {
                const a = bs[i];
                const b = bs[j];
                if (a.parent !== b.parent)
                    continue;
                const gap = rectGap(a.rect, b.rect);
                if (gap < 0.5 || gap > a.k.move + b.k.move)
                    continue;
                this._pairs.push([a, b]);
            }
        }
        this._pairsDirty = false;
    }
    _walls() {
        const F = this.frame;
        if (!F.w || !F.h)
            return;
        for (const b of this.bodies) {
            if (!b.moving || !b.wall)
                continue;
            const o = this.offset(b);
            const r = b.rect;
            if (r.x >= F.x && r.x + o.x < F.x)
                bounceWall(b, CH.X, F.x - (r.x + o.x), 1);
            const right = F.x + F.w;
            if (r.x + r.w <= right && r.x + r.w + o.x > right)
                bounceWall(b, CH.X, right - (r.x + r.w + o.x), -1);
            if (r.y >= F.y && r.y + o.y < F.y)
                bounceWall(b, CH.Y, F.y - (r.y + o.y), 1);
            const bottom = F.y + F.h;
            if (r.y + r.h <= bottom && r.y + r.h + o.y > bottom)
                bounceWall(b, CH.Y, bottom - (r.y + r.h + o.y), -1);
        }
    }
    _limits() {
        var _a;
        for (const b of this.bodies) {
            if (!b.moving)
                continue;
            const { p, v, k } = b;
            const rs = (_a = b.rest) !== null && _a !== void 0 ? _a : ZERO;
            const ox = p[CH.X] - rs[CH.X];
            const oy = p[CH.Y] - rs[CH.Y];
            const r = Math.hypot(ox, oy);
            if (r > k.move) {
                const nx = ox / r;
                const ny = oy / r;
                p[CH.X] = rs[CH.X] + nx * k.move;
                p[CH.Y] = rs[CH.Y] + ny * k.move;
                const vn = v[CH.X] * nx + v[CH.Y] * ny;
                if (vn > 0) {
                    v[CH.X] -= (1 + BOUNCE) * vn * nx;
                    v[CH.Y] -= (1 + BOUNCE) * vn * ny;
                }
            }
            clampCh(p, v, CH.R, k.rot - rs[CH.R], k.rot + rs[CH.R]);
            clampCh(p, v, CH.TX, k.tilt - rs[CH.TX], k.tilt + rs[CH.TX]);
            clampCh(p, v, CH.TY, k.tilt - rs[CH.TY], k.tilt + rs[CH.TY]);
            clampCh(p, v, CH.S, k.press - rs[CH.S], k.press * 0.5 + rs[CH.S]);
        }
    }
    _settle() {
        var _a;
        if (this.fields.size)
            return;
        for (const b of this.bodies) {
            if (!b.moving)
                continue;
            if (b.lockUntil !== undefined && b.lockUntil > this.time)
                continue;
            let calm = true;
            const rs = (_a = b.rest) !== null && _a !== void 0 ? _a : ZERO;
            for (let i = 0; i < NCH && calm; i++) {
                if (Math.abs(b.p[i] - rs[i]) > EPS_P[i] || Math.abs(b.v[i]) > EPS_V[i])
                    calm = false;
            }
            if (calm && (this.still || !this.pending.some((q) => q.body === b))) {
                b.p.set(rs);
                b.v.fill(0);
                b.moving = false;
                b._dirtyWrite = true;
                b.tn = null;
            }
        }
    }
    snapshot() {
        return this.bodies
            .filter((b) => !b.k.fixed)
            .map((b) => ({
            name: b.name,
            kind: b.kind,
            moving: b.moving,
            x: b.p[CH.X],
            y: b.p[CH.Y],
            r: b.p[CH.R],
            tx: b.p[CH.TX],
            ty: b.p[CH.TY],
            s: b.p[CH.S],
            shift: Math.hypot(b.p[CH.X], b.p[CH.Y]),
        }));
    }
}
function newStats() {
    return { frames: 0, slow: 0, maxGap: 0, maxWork: 0, ms: 0 };
}
function bounceWall(b, ch, push, sign) {
    b.p[ch] += push;
    if (b.v[ch] * sign < 0)
        b.v[ch] = -b.v[ch] * WALL_BOUNCE;
    b.v[CH.R] += (ch === CH.X ? 1 : -1) * sign * Math.abs(push) * 0.02;
}
function clampCh(p, v, i, lo, hi) {
    if (p[i] > hi) {
        p[i] = hi;
        if (v[i] > 0)
            v[i] = -v[i] * BOUNCE;
    }
    else if (p[i] < -lo) {
        p[i] = -lo;
        if (v[i] < 0)
            v[i] = -v[i] * BOUNCE;
    }
}
export function inside(r, x, y) {
    return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}
export function nearest(r, x, y) {
    return {
        x: Math.min(r.x + r.w, Math.max(r.x, x)),
        y: Math.min(r.y + r.h, Math.max(r.y, y)),
    };
}
export function distTo(r, x, y) {
    const q = nearest(r, x, y);
    return Math.hypot(x - q.x, y - q.y);
}
export function rectGap(a, b) {
    const gx = Math.max(a.x - (b.x + b.w), b.x - (a.x + a.w));
    const gy = Math.max(a.y - (b.y + b.h), b.y - (a.y + a.h));
    if (gx < 0 && gy < 0)
        return Math.max(gx, gy);
    return Math.hypot(Math.max(0, gx), Math.max(0, gy));
}
export function center(r) {
    return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}
const FIELD_A = 0.0018;
const FIELD_TILT = 0.006;
function fieldPull(b, f) {
    const r = b.rect;
    const d = distTo(r, f.x, f.y);
    const R = 70 + 22 * f.power;
    const fall = 1 / (1 + (d / R) * (d / R));
    const c = center(r);
    const dx = f.x - c.x - b.p[CH.X];
    const dy = f.y - c.y - b.p[CH.Y];
    const len = Math.hypot(dx, dy) || 1;
    const near = Math.min(1, len / 40);
    const a = (FIELD_A * f.power * fall * near) / (b.k.m / 2);
    let tx = 0;
    let ty = 0;
    if (d === 0) {
        const u = clamp((f.x - c.x) / (r.w / 2), -1, 1);
        const v = clamp((f.y - c.y) / (r.h / 2), -1, 1);
        ty = (FIELD_TILT * f.power * u) / (b.k.m / 2);
        tx = (-FIELD_TILT * f.power * v) / (b.k.m / 2);
    }
    return { x: (a * dx) / len, y: (a * dy) / len, tx, ty };
}
export function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
}
