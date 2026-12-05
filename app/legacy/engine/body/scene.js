// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/scene.js
import { World } from "./world.js";
import { CH } from "./kinds.js";
import { realClock } from "./clock.js";
import { freshSeed } from "./rand.js";
import * as forces from "./forces.js";
export function createScene(root, opts = {}) {
    var _a, _b, _c, _d;
    const clock = (_a = opts.clock) !== null && _a !== void 0 ? _a : realClock();
    const still = (_b = opts.still) !== null && _b !== void 0 ? _b : (typeof matchMedia === "function" &&
        matchMedia("(prefers-reduced-motion: reduce)").matches);
    const world = new World({
        clock,
        seed: (_c = opts.seed) !== null && _c !== void 0 ? _c : freshSeed(),
        still,
        adapter: {
            write(b) {
                const el = (b.el);
                if (!el)
                    return;
                if (!b.moving && !b.rest) {
                    if (b._t) {
                        el.style.transform = "";
                        b._t = "";
                    }
                    return;
                }
                const t = transformOf(b);
                if (t !== b._t) {
                    el.style.transform = t;
                    b._t = t;
                }
            },
            measure,
        },
    });
    const scene = {
        world,
        clock,
        root,
        vibrate: !!opts.vibrate,
        scan,
        toLocal(cx, cy) {
            const r = root.getBoundingClientRect();
            return { x: cx - r.left, y: cy - r.top };
        },
        hit(o) {
            var _a;
            buzz(8 + 5 * ((_a = o.power) !== null && _a !== void 0 ? _a : 3));
            forces.hit(world, o);
        },
        push(o) {
            var _a;
            buzz(6 + 3 * ((_a = o.power) !== null && _a !== void 0 ? _a : 3));
            forces.push(world, o);
        },
        quake(o = {}) {
            var _a;
            const P = Math.round((_a = o.power) !== null && _a !== void 0 ? _a : 3);
            buzz([18, 30, 14, 34, 10, 38, 8].slice(0, 1 + 2 * Math.min(3, P)));
            forces.quake(world, o);
        },
        pull(o) {
            buzz(12);
            forces.pull(world, o);
        },
        hold(o) {
            buzz(6);
            return forces.hold(world, o);
        },
        destroy() {
            ro === null || ro === void 0 ? void 0 : ro.disconnect();
            removeEventListener("resize", onResize);
            for (const b of world.bodies) {
                const el = (b.el);
                if (el)
                    el.style.transform = "";
            }
        },
    };
    function buzz(pattern) {
        var _a;
        if (!scene.vibrate || world.still)
            return;
        try {
            (_a = navigator.vibrate) === null || _a === void 0 ? void 0 : _a.call(navigator, pattern);
        }
        catch (_b) {
        }
    }
    function scan() {
        for (const b of [...world.bodies])
            world.remove(b);
        const byEl = new Map();
        const els = [root, ...root.querySelectorAll("[data-body]")];
        for (const el of els) {
            const kind = (el).dataset.body || "frame";
            let parent = null;
            for (let a = el.parentElement; a && a !== root.parentElement; a = a.parentElement) {
                const pb = byEl.get(a);
                if (pb) {
                    parent = pb.k.fixed ? null : pb;
                    break;
                }
            }
            const h = (el);
            const b = world.add(el === root ? "frame" : kind, {
                el,
                parent,
                name: h.dataset.name || h.id || undefined,
            });
            byEl.set(el, b);
        }
        world.dirty = true;
        world.prepare();
    }
    function measure() {
        const saved = [];
        for (const b of world.bodies) {
            const el = (b.el);
            if (el && el.style.transform) {
                saved.push([el, el.style.transform]);
                el.style.transform = "";
            }
        }
        const R = root.getBoundingClientRect();
        world.frame = {
            x: root.clientLeft,
            y: root.clientTop,
            w: root.clientWidth,
            h: root.clientHeight,
        };
        for (const b of world.bodies) {
            const el = (b.el);
            if (!el || b.k.fixed)
                continue;
            const r = el.getBoundingClientRect();
            world.setRect(b, {
                x: r.left - R.left,
                y: r.top - R.top,
                w: r.width,
                h: r.height,
            });
            b.persp = Math.max(520, 2.6 * Math.max(r.width, r.height));
        }
        for (const [el, t] of saved)
            el.style.transform = t;
    }
    function onResize() {
        world.dirty = true;
    }
    let ro = null;
    if (typeof ResizeObserver === "function") {
        ro = new ResizeObserver(onResize);
        ro.observe(root);
    }
    addEventListener("resize", onResize);
    (_d = document.fonts) === null || _d === void 0 ? void 0 : _d.ready.then(onResize);
    scan();
    return scene;
}
const fx = (v, d) => (Math.abs(v) < 1e-6 ? "0" : v.toFixed(d));
export function transformOf(b) {
    var _a;
    const p = b.p;
    return (`translate3d(${fx(p[CH.X], 2)}px,${fx(p[CH.Y], 2)}px,0) ` +
        `perspective(${Math.round((_a = b.persp) !== null && _a !== void 0 ? _a : 600)}px) ` +
        `rotateX(${fx(p[CH.TX], 2)}deg) rotateY(${fx(p[CH.TY], 2)}deg) ` +
        `rotate(${fx(p[CH.R], 2)}deg) scale(${(1 + p[CH.S]).toFixed(4)})`);
}
