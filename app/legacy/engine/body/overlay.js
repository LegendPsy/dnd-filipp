// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/overlay.js
import { seeded } from "./rand.js";
import { PAINT, GL_MATS, GL_REAL, roundRect } from "./paint.js";
import { createGLLayer, TUNE } from "./gl/layer.js";
import { snapBody } from "./gl/snap.js";
import { placeOf } from "./place.js";
export function createOverlay(scene, opts = {}) {
    var _a;
    const world = scene.world;
    const root = scene.root;
    const cv = document.createElement("canvas");
    cv.className = "fx-over";
    cv.setAttribute("aria-hidden", "true");
    Object.assign(cv.style, {
        position: "absolute",
        left: `${-root.clientLeft}px`,
        top: `${-root.clientTop}px`,
        pointerEvents: "none",
        zIndex: "4",
        visibility: "hidden",
    });
    root.append(cv);
    const ctx = (cv.getContext("2d"));
    const glx = opts.gl === false ? null : createGLLayer(root);
    if (glx) {
        for (const [name, body] of Object.entries(GL_MATS))
            glx.define(name, body, GL_REAL.has(name));
        glx.warm("ink");
        glx.warm("tex");
        glx.warm("piece");
        for (const name of Object.keys(GL_MATS))
            glx.warm(name);
    }
    let shownGL = false;
    let capDpr = (_a = opts.maxDpr) !== null && _a !== void 0 ? _a : 3;
    let meterOn = false;
    let drawMs = 0;
    let drawSelf = 0;
    let W = 0;
    let H = 0;
    let dpr = 1;
    let shown = false;
    let active = false;
    let nextId = 1;
    const items = [];
    const radii = new WeakMap();
    let frameR = 0;
    const actor = { step: (ms) => step(ms) };
    let rung = 0;
    let slowPhone = false;
    const recent = ([]);
    let since = 0;
    const WARM = 1;
    const WINDOW = 10;
    const SLOW_OF = 3;
    const GRACE = 6;
    let grace = 0;
    const GRACE_GAP = 400;
    let graceAt = -Infinity;
    const LADDER = [0.75];
    let verdicts = 0;
    const FORGIVE = 2;
    function forgive() {
        recent.length = 0;
        if (!slowPhone || verdicts > FORGIVE)
            return;
        rung = 0;
        slowPhone = false;
        size();
    }
    world.on("stepup", () => {
        recent.length = 0;
        since = 0;
        verdicts = 0;
        if (!rung && !slowPhone)
            return;
        rung = 0;
        slowPhone = false;
        size();
    });
    function size() {
        const w = root.offsetWidth;
        const h = root.offsetHeight;
        const full = Math.min(capDpr, globalThis.devicePixelRatio || 1);
        const d = rung ? Math.min(full, LADDER[rung - 1]) : full;
        if (w !== W || h !== H || d !== dpr) {
            W = w;
            H = h;
            dpr = d;
            cv.width = Math.max(1, Math.round(w * d));
            cv.height = Math.max(1, Math.round(h * d));
            cv.style.width = `${w}px`;
            cv.style.height = `${h}px`;
            frameR = parseFloat(getComputedStyle(root).borderTopLeftRadius) || 0;
        }
    }
    function mat(b) {
        const got = mats.get(b);
        if (got)
            return got;
        const M = matNow(b);
        mats.set(b, M);
        return M;
    }
    const mats = new Map();
    function matNow(b) {
        return placeOf(b);
    }
    function radius(b) {
        const r = b.rect;
        const got = radii.get(b);
        if (got && got.w === r.w && got.h === r.h)
            return got.r;
        const el = (b.el);
        let rr = 0;
        if (el) {
            const v = getComputedStyle(el).borderTopLeftRadius;
            rr = v.endsWith("%")
                ? (parseFloat(v) / 100) * Math.min(r.w, r.h)
                : parseFloat(v) || 0;
        }
        rr = Math.min(rr, r.w / 2, r.h / 2);
        radii.set(b, { w: r.w, h: r.h, r: rr });
        return rr;
    }
    let snaps = new WeakMap();
    const SNAP_PX = 250000;
    function snapKey(b) {
        const el = (b.el);
        if (!el || b.rect.w < 2 || b.rect.h < 2)
            return null;
        const full = Math.min(capDpr, globalThis.devicePixelRatio || 1);
        const scale = Math.max(1, Math.min(full, Math.sqrt(SNAP_PX / (b.rect.w * b.rect.h))));
        return {
            key: `${b.rect.w}x${b.rect.h}@${scale.toFixed(2)}|${el.className}|${el.textContent}`,
            scale,
        };
    }
    const snapCount = { hot: 0, calm: 0 };
    let presnapNow = false;
    function snap(b) {
        const k = snapKey(b);
        if (!k)
            return null;
        const got = snaps.get(b);
        if (got && got.key === k.key)
            return got.snap;
        if (presnapNow)
            snapCount.calm++;
        else
            snapCount.hot++;
        const els = new Set(world.bodies.map((q) => q.el));
        const s = snapBody(b, k.scale, (e) => els.has(e));
        snaps.set(b, { key: k.key, snap: s });
        return s;
    }
    function presnapOne() {
        if (items.length || world.awake)
            return false;
        for (const b of world.bodies) {
            const k = snapKey(b);
            if (!k)
                continue;
            const got = snaps.get(b);
            if (got && got.key === k.key)
                continue;
            const el = (b.el);
            if (el.getAnimations && el.getAnimations({ subtree: true }).length)
                return false;
            presnapNow = true;
            let s = null;
            try {
                s = snap(b);
            }
            finally {
                presnapNow = false;
            }
            if (s && glx && glx.preload)
                glx.preload(s.canvas);
            return false;
        }
        return true;
    }
    let presnapLoop = false;
    let destroyed = false;
    function presnapIdle() {
        if (presnapLoop)
            return;
        presnapLoop = true;
        const later = (fn) => "requestIdleCallback" in globalThis
            ? requestIdleCallback(fn, { timeout: 1000 })
            : setTimeout(fn, 200);
        const tick = () => {
            if (destroyed)
                return;
            const done = presnapOne();
            if (done)
                setTimeout(() => later(tick), 400);
            else
                later(tick);
        };
        later(tick);
    }
    const env = {
        dt: 0,
        still: world.still,
        low: false,
        world,
        mat,
        radius,
        gl: false,
        snap,
    };
    function add(it) {
        var _a, _b, _c, _d, _e, _f, _g, _h, _j;
        const P = PAINT[it.paint];
        if (!P)
            throw new Error(`Нет такого рисунка: ${it.paint}`);
        const item = {
            id: nextId++,
            paint: it.paint,
            t: -((_b = (_a = it.o) === null || _a === void 0 ? void 0 : _a.delay) !== null && _b !== void 0 ? _b : 0),
            life: (_d = (_c = it.life) !== null && _c !== void 0 ? _c : P.life) !== null && _d !== void 0 ? _d : 1000,
            body: (_e = it.body) !== null && _e !== void 0 ? _e : null,
            clip: (_f = it.clip) !== null && _f !== void 0 ? _f : !!P.clip,
            o: (_g = it.o) !== null && _g !== void 0 ? _g : {},
            data: {},
            rand: seeded(((_j = (_h = it.o) === null || _h === void 0 ? void 0 : _h.seed) !== null && _j !== void 0 ? _j : 0) * 7919 + nextId * 104729 + 17),
            after: it.after,
            end: it.end,
            gl: !!(glx && !glx.lost && P.gl),
            low: slowPhone,
            stay: !!it.stay,
        };
        if (item.stay)
            item.life = Infinity;
        env.still = world.still;
        env.low = item.low;
        env.gl = item.gl;
        if (world.time - graceAt > GRACE_GAP) {
            graceAt = world.time;
            grace = GRACE;
        }
        if (P.init)
            P.init(item, env);
        if (item.gl && P.glInit)
            P.glInit(item, env);
        items.push(item);
        if (!active) {
            active = true;
            world.addActor(actor);
        }
        else
            world.wake();
        return item;
    }
    let skipped = 0;
    let skipN = 0;
    const SKIP = 3;
    let steppedNow = false;
    function step(ms) {
        var _a, _b, _c;
        steppedNow = true;
        if (grace > 0)
            grace--;
        else if (rung < LADDER.length && shown && ++since > WARM) {
            recent.push(ms > world.slowLimit ? 1 : 0);
            if (recent.length > WINDOW)
                recent.shift();
            if (recent.reduce((a, b) => a + b, 0) >= SLOW_OF) {
                rung++;
                slowPhone = true;
                verdicts++;
                recent.length = 0;
                since = 0;
                size();
            }
        }
        env.dt = ms + skipped;
        env.still = world.still;
        for (let i = items.length - 1; i >= 0; i--) {
            const it = items[i];
            it.t += ms;
            if (it.t >= 0)
                (_b = (_a = PAINT[it.paint]).tick) === null || _b === void 0 ? void 0 : _b.call(_a, it, env, ms);
            if (it.t >= it.life) {
                items.splice(i, 1);
                (_c = it.end) === null || _c === void 0 ? void 0 : _c.call(it, it);
            }
        }
        if (rung === LADDER.length && items.length && shown && ++skipN < SKIP)
            skipped += ms;
        else {
            skipped = 0;
            skipN = 0;
            draw();
        }
        if (!items.some(live)) {
            active = false;
            return false;
        }
        return true;
    }
    function live(it) {
        var _a, _b;
        return !it.stay || !!((_b = (_a = PAINT[it.paint]).busy) === null || _b === void 0 ? void 0 : _b.call(_a, it));
    }
    world.on("frame", (dt) => {
        var _a, _b;
        const ran = steppedNow;
        steppedNow = false;
        if (ran || active || destroyed || !items.length)
            return;
        const ms = dt * world.timeScale;
        env.dt = ms;
        env.still = world.still;
        for (const it of items) {
            it.t += ms;
            if (it.t >= 0)
                (_b = (_a = PAINT[it.paint]).tick) === null || _b === void 0 ? void 0 : _b.call(_a, it, env, ms);
        }
        draw();
        if (items.some(live)) {
            active = true;
            world.addActor(actor);
            world.after(0, () => { });
        }
    });
    function stir() {
        if (destroyed)
            return;
        if (!active) {
            active = true;
            world.addActor(actor);
        }
        else
            world.wake();
    }
    function draw() {
        var _a;
        mats.clear();
        clips.clear();
        if (!items.length) {
            if (shown) {
                ctx.setTransform(1, 0, 0, 1, 0, 0);
                ctx.clearRect(0, 0, cv.width, cv.height);
                cv.style.visibility = "hidden";
                shown = false;
                since = 0;
            }
            forgive();
            hideGL();
            return;
        }
        size();
        if (glx && glx.lost)
            for (const it of items)
                it.gl = false;
        if (meterOn) {
            if (glx)
                glx.meter.self = 0;
            const t0 = performance.now();
            drawGL();
            drawSelf = glx ? glx.meter.self : 0;
            drawMs = Math.max(0, performance.now() - t0 - drawSelf);
        }
        else
            drawGL();
        const any2d = items.some((it) => !it.gl);
        if (!any2d) {
            if (cv.style.visibility !== "hidden") {
                ctx.setTransform(1, 0, 0, 1, 0, 0);
                ctx.clearRect(0, 0, cv.width, cv.height);
                cv.style.visibility = "hidden";
            }
            shown = true;
            return;
        }
        if (!shown || cv.style.visibility === "hidden") {
            cv.style.visibility = "";
            shown = true;
        }
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, cv.width, cv.height);
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.beginPath();
        roundRect(ctx, 0, 0, W, H, frameR);
        ctx.clip();
        for (const pass of [true, false]) {
            for (const it of items) {
                if (it.t < 0 || it.clip !== pass || it.gl)
                    continue;
                const P = PAINT[it.paint];
                env.gl = false;
                env.low = it.low;
                ctx.save();
                if (it.body) {
                    if (it.clip)
                        clipBody(it.body);
                    const M = mat(it.body);
                    ctx.setTransform(M[0] * dpr, M[1] * dpr, M[2] * dpr, M[3] * dpr, M[4] * dpr, M[5] * dpr);
                }
                else
                    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
                ctx.globalCompositeOperation = "source-over";
                ctx.globalAlpha = 1;
                P.draw(ctx, it, env);
                ctx.restore();
                (_a = it.after) === null || _a === void 0 ? void 0 : _a.call(it, it);
            }
        }
        ctx.restore();
    }
    function hideGL() {
        if (glx && shownGL) {
            glx.clear();
            glx.canvas.style.visibility = "hidden";
            shownGL = false;
        }
    }
    function drawGL() {
        var _a;
        if (!glx || !items.some((it) => it.gl)) {
            hideGL();
            return;
        }
        if (!shownGL) {
            glx.canvas.style.visibility = "";
            shownGL = true;
        }
        glx.begin(W, H, dpr, frameR);
        env.gl = true;
        for (const pass of [true, false]) {
            for (const it of items) {
                if (it.t < 0 || it.clip !== pass || !it.gl)
                    continue;
                const P = PAINT[it.paint];
                env.low = it.low;
                if (it.body) {
                    const M = mat(it.body);
                    glx.item(M, it.clip ? clipOf(it.body) : null, it.paint);
                }
                else
                    glx.item(FREE, null, it.paint);
                (P.gl)(glx.pen, it, env);
                (_a = it.after) === null || _a === void 0 ? void 0 : _a.call(it, it);
            }
        }
        glx.end();
    }
    function clipOf(b) {
        const got = clips.get(b);
        if (got)
            return got;
        const kids = [];
        for (const c of world.bodies) {
            if (c.parent !== b)
                continue;
            const m = mat(c);
            kids.push({ inv: inv(m), m, rect: c.rect, r: radius(c) });
        }
        const clip = { rect: b.rect, r: radius(b), kids };
        clips.set(b, clip);
        return clip;
    }
    const clips = new Map();
    function pixels(o = {}) {
        if (!items.length)
            return {
                w: cv.width,
                h: cv.height,
                data: new Uint8ClampedArray(cv.width * cv.height * 4),
            };
        const hide = !!glx && !o.real;
        if (glx)
            glx.hideReal = hide;
        let g = null;
        const dt = env.dt;
        if (o.still)
            env.dt = 0;
        try {
            draw();
            g = glx && shownGL ? glx.read() : null;
            if (hide) {
                glx.hideReal = false;
                draw();
            }
        }
        finally {
            if (glx)
                glx.hideReal = false;
            env.dt = dt;
        }
        const w = cv.width;
        const h = cv.height;
        const two = cv.style.visibility === "hidden"
            ? null
            : ctx.getImageData(0, 0, w, h).data;
        const out = new Uint8ClampedArray(w * h * 4);
        for (let i = 0; i < out.length; i += 4) {
            const ag = g && g.w === w && g.h === h ? g.data[i + 3] / 255 : 0;
            const a2 = two ? two[i + 3] / 255 : 0;
            const a = ag + a2 * (1 - ag);
            if (a <= 0)
                continue;
            for (let k = 0; k < 3; k++) {
                const cg = ag ? (g).data[i + k] : 0;
                const c2 = a2 ? (two)[i + k] : 0;
                out[i + k] = (cg * ag + c2 * a2 * (1 - ag)) / a;
            }
            out[i + 3] = a * 255;
        }
        return { w, h, data: out };
    }
    function clipBody(b) {
        const path = new Path2D();
        path.addPath(rrPath(b.rect, radius(b)), dom(mat(b)));
        for (const c of world.bodies) {
            if (c.parent === b)
                path.addPath(rrPath(c.rect, radius(c)), dom(mat(c)));
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clip(path, "evenodd");
    }
    function clear() {
        var _a;
        for (const it of items.splice(0))
            (_a = it.end) === null || _a === void 0 ? void 0 : _a.call(it, it);
        draw();
    }
    function destroy() {
        destroyed = true;
        clear();
        cv.remove();
        glx === null || glx === void 0 ? void 0 : glx.canvas.remove();
    }
    function warmup(onProgress, limit = 20000, o = {}) {
        if (!glx)
            return Promise.resolve();
        const g = glx;
        const names = ["ink", "tex", "piece", ...Object.keys(GL_MATS)];
        const draw = !!o.draw;
        const total = draw ? names.length * 2 + world.bodies.length : names.length;
        const t0 = performance.now();
        let primed = 0;
        let snapped = 0;
        return new Promise((resolve) => {
            const tick = () => {
                let done = 0;
                let forced = false;
                for (const n of names) {
                    if (g.settled(n))
                        done++;
                    else if (!forced) {
                        forced = true;
                        if (g.settled(n, true))
                            done++;
                    }
                }
                const late = performance.now() - t0 > limit;
                if (draw && done >= names.length && !late) {
                    if (primed < names.length) {
                        if (!primed) {
                            size();
                            g.begin(W, H, dpr, frameR);
                        }
                        g.prime(names[primed++]);
                        g.sync();
                    }
                    else if (snapped < world.bodies.length) {
                        snapped = presnapOne() ? world.bodies.length : snapped + 1;
                        g.sync();
                    }
                }
                onProgress === null || onProgress === void 0 ? void 0 : onProgress(Math.min(total, done + primed + snapped), total);
                const all = done >= names.length &&
                    (!draw || (primed >= names.length && snapped >= world.bodies.length));
                if (all || late) {
                    if (draw)
                        presnapIdle();
                    resolve();
                }
                else
                    setTimeout(tick, draw && done >= names.length ? 0 : 16);
            };
            tick();
        });
    }
    const meter = {
        get on() {
            return meterOn;
        },
        set on(v) {
            meterOn = !!v;
            if (glx)
                glx.meter.on = meterOn;
        },
        get cap() {
            return capDpr;
        },
        set cap(v) {
            capDpr = v;
        },
        get gpu() {
            return glx ? glx.gpu : "";
        },
        tune: TUNE,
        get soft() {
            return glx ? glx.soft : false;
        },
        sync() {
            if (glx)
                glx.sync();
        },
        forget() {
            snaps = new WeakMap();
        },
        get presnapping() {
            return presnapLoop;
        },
        get snaps() {
            return { ...snapCount };
        },
        presnap() {
            let done = false;
            for (let i = 0; i <= world.bodies.length && !done; i++)
                done = presnapOne();
            glx === null || glx === void 0 ? void 0 : glx.sync();
            return done;
        },
        get last() {
            const m = glx ? glx.meter : null;
            return {
                items: items.length,
                dpr,
                w: glx ? glx.canvas.width : cv.width,
                h: glx ? glx.canvas.height : cv.height,
                js: drawMs,
                self: drawSelf,
                calls: m ? m.calls : 0,
                verts: m ? m.verts : 0,
                px: m ? m.px : 0,
                masks: m ? m.masks : 0,
                firsts: m ? m.firsts : 0,
                mats: m ? { ...m.mats } : {},
                tags: m ? { ...m.tags } : {},
            };
        },
        profile(o = {}) {
            var _a;
            if (!glx || !shownGL || !items.length)
                return null;
            const dt = env.dt;
            env.dt = 0;
            try {
                const n = (_a = o.js) !== null && _a !== void 0 ? _a : 4;
                const t0 = performance.now();
                let self = 0;
                for (let i = 0; i < n; i++) {
                    draw();
                    self += drawSelf;
                }
                const js = Math.max(0, performance.now() - t0 - self) / n;
                return { js, ...glx.profile(o) };
            }
            finally {
                env.dt = dt;
            }
        },
        once() {
            if (!glx || !shownGL || !items.length)
                return 0;
            return glx.once();
        },
    };
    return {
        canvas: cv,
        warmup,
        meter,
        glCanvas: glx ? glx.canvas : null,
        get webgl() {
            return !!(glx && !glx.lost);
        },
        pixels,
        items,
        get dpr() {
            return dpr;
        },
        get slow() {
            return slowPhone;
        },
        coat(body, paint, o, more = {}) {
            return add({ ...more, paint, body, clip: true, o });
        },
        sprite(paint, o, more = {}) {
            return add({ ...more, paint, clip: false, o });
        },
        mat: matNow,
        define(name, body, real = false) {
            if (!glx)
                return;
            glx.define(name, body, real);
            glx.warm(name);
        },
        radius,
        clear,
        destroy,
        stir,
        snapOf: snap,
        redraw() {
            draw();
        },
        get busy() {
            return active;
        },
    };
}
const FREE = [1, 0, 0, 1, 0, 0];
function inv(M) {
    const [a, b, c, d, e, f] = M;
    const det = a * d - b * c || 1e-9;
    return [
        d / det,
        -b / det,
        -c / det,
        a / det,
        (c * f - d * e) / det,
        (b * e - a * f) / det,
    ];
}
function dom(M) {
    return new DOMMatrix([M[0], M[1], M[2], M[3], M[4], M[5]]);
}
function rrPath(r, rad) {
    const p = new Path2D();
    roundRect(p, r.x, r.y, r.w, r.h, rad);
    return p;
}
