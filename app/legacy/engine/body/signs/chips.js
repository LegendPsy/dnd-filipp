// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/signs/chips.js
import { CH } from "../kinds.js";
import { nudge } from "../forces.js";
import { cut } from "../gl/shatter.js";
import { clamp01 } from "../gl/kit.js";
const G = 0.0016;
export const CHIP_T = { press: 80, lie: 520, crumble: 420, drop: 260, gap: 95 };
const DUST = [246, 236, 214];
export function createChips(ctx) {
    const { scene, overlay } = ctx;
    const world = scene.world;
    const isSpent = (b) => { var _a; return !!((_a = (b.el)) === null || _a === void 0 ? void 0 : _a.dataset.spent); };
    function mark(b, v) {
        const el = (b.el);
        if (!el)
            return;
        if (v)
            el.dataset.spent = "1";
        else
            delete el.dataset.spent;
    }
    function shakeNeighbours(b, s) {
        for (const q of world.bodies) {
            if (q === b || q.kind !== "chip" || q.parent !== b.parent || isSpent(q))
                continue;
            const d = Math.abs(q.rect.x + q.rect.w / 2 - (b.rect.x + b.rect.w / 2));
            if (d > b.rect.w * 3.2)
                continue;
            const k = 1 - d / (b.rect.w * 3.4);
            nudge(world, q, { y: 0.1 * s * k, r: (q.rect.x > b.rect.x ? 0.12 : -0.12) * s * k }, d * 0.5);
        }
    }
    function floorOf(b) {
        const P = b.parent;
        return P ? P.rect.y + P.rect.h - 4 : world.frame.y + world.frame.h - 4;
    }
    function spend(b) {
        if (isSpent(b))
            return;
        const r = b.rect;
        if (world.still) {
            mark(b, true);
            return;
        }
        nudge(world, b, { s: -0.9, ty: 0.15 });
        world.after(CHIP_T.press, () => {
            var _a;
            const snap = overlay.snapOf(b);
            mark(b, true);
            shakeNeighbours(b, 1);
            if (scene.vibrate)
                (_a = navigator.vibrate) === null || _a === void 0 ? void 0 : _a.call(navigator, 12);
            if (!snap)
                return;
            const cx = r.x + r.w / 2;
            const cy = r.y + r.h / 2;
            const n = 3 + (((r.x * 7) | 0) % 2);
            const seeds = [];
            for (let i = 0; i < n; i++) {
                const a = (i / n) * Math.PI * 2 + r.x * 0.37;
                seeds.push(cx + Math.cos(a) * r.w * 0.24, cy + Math.sin(a) * r.h * 0.24);
            }
            const M = overlay.mat(b);
            const shards = cut(r, seeds, [], Math.max(r.w, r.h));
            const floor = floorOf(b);
            const P = b.parent;
            const wallL = P ? P.rect.x + 3 : world.frame.x;
            const wallR = P ? P.rect.x + P.rect.w - 3 : world.frame.x + world.frame.w;
            const pieces = shards.map((sh, i) => {
                const dx = sh.cx - cx;
                const dy = sh.cy - cy;
                const dl = Math.hypot(dx, dy) || 1;
                const px = M[0] * sh.cx + M[2] * sh.cy + M[4];
                const py = M[1] * sh.cx + M[3] * sh.cy + M[5];
                return {
                    xy: sh.xy,
                    uv: sh.uv,
                    ox: sh.cx,
                    oy: sh.cy,
                    x: px,
                    y: py,
                    vx: (dx / dl) * (0.05 + (0.03 * ((i * 37) % 5)) / 5),
                    vy: -0.07 - (0.04 * ((i * 53) % 7)) / 7,
                    rot: Math.atan2(M[1], M[0]),
                    w: (dx >= 0 ? 1 : -1) * (0.004 + 0.003 * ((i * 29) % 3)),
                    rest: -1,
                    a: 1,
                };
            });
            let t = 0;
            overlay.sprite("own", {
                tick: (it, env, ms) => {
                    t += ms;
                    const h = 4;
                    for (let s = 0; s < ms; s += h) {
                        const dt = Math.min(h, ms - s);
                        for (const p of pieces) {
                            if (p.rest >= 0)
                                continue;
                            p.vy += G * dt;
                            p.x += p.vx * dt;
                            p.y += p.vy * dt;
                            p.rot += p.w * dt;
                            const half = Math.max(r.w, r.h) * 0.3;
                            if (p.x - half < wallL && p.vx < 0)
                                p.vx = -p.vx * 0.3;
                            if (p.x + half > wallR && p.vx > 0)
                                p.vx = -p.vx * 0.3;
                            let low = -Infinity;
                            for (let k = 0; k < p.xy.length; k += 2)
                                low = Math.max(low, p.xy[k + 1] - p.oy);
                            if (p.y + low * 0.8 > floor && p.vy > 0) {
                                p.y = floor - low * 0.8;
                                if (p.vy > 0.08) {
                                    p.vy *= -0.3;
                                    p.vx *= 0.6;
                                    p.w *= 0.4;
                                }
                                else {
                                    p.vy = 0;
                                    p.vx = 0;
                                    p.w = 0;
                                    p.rest = t;
                                }
                            }
                        }
                    }
                    for (const p of pieces) {
                        if (p.rest < 0)
                            continue;
                        p.a = 1 - clamp01((t - p.rest - CHIP_T.lie) / CHIP_T.crumble);
                    }
                    if (pieces.every((p) => p.rest >= 0 && p.a <= 0) || t > 4000)
                        it.life = it.t;
                },
                gl: (g) => {
                    for (const p of pieces) {
                        if (p.a <= 0)
                            continue;
                        const c = Math.cos(p.rot);
                        const s = Math.sin(p.rot);
                        const pts = [];
                        const melt = 1 - p.a;
                        const sc = 1 - 0.35 * melt;
                        for (let k = 0; k < p.xy.length; k += 2) {
                            const lx = (p.xy[k] - p.ox) * sc;
                            const ly = (p.xy[k + 1] - p.oy) * sc;
                            pts.push(p.x + lx * c - ly * s, p.y + lx * s + ly * c);
                        }
                        g.over();
                        g.texPoly(snap.canvas, pts, p.uv, p.a, 0.08, 0.5, {
                            rimTint: DUST,
                        });
                        if (melt > 0) {
                            g.add();
                            for (let i = 0; i < 4; i++) {
                                const an = p.ox * 0.7 + i * 1.7;
                                const rr = (1.5 + 4 * melt) * (0.6 + 0.4 * Math.sin(i * 2.1));
                                g.disc(p.x + Math.cos(an) * rr, p.y - 1 - 2 * melt + Math.sin(an) * rr * 0.4, 0.7, DUST, 0.75 * Math.sin(Math.PI * melt), 0.5);
                            }
                        }
                    }
                    g.over();
                },
            }, { life: 1e9 });
        });
    }
    function gain(b, delay = 0) {
        if (!isSpent(b))
            return;
        if (world.still) {
            mark(b, false);
            return;
        }
        world.after(delay, () => {
            mark(b, false);
            b.p[CH.Y] = -Math.min(b.k.move, b.rect.h * 0.55);
            b.p[CH.R] = (b.rect.x % 2 ? 1 : -1) * b.k.rot * 0.35;
            b.v[CH.Y] = 0.05;
            b.moving = true;
            world.wake();
            world.after(CHIP_T.drop * 0.45, () => shakeNeighbours(b, 0.6));
        });
    }
    return {
        spend,
        gain,
        isSpent,
        rest(list) {
            const all = (list !== null && list !== void 0 ? list : world.bodies.filter((q) => q.kind === "chip"))
                .filter(isSpent)
                .sort((p, q) => p.rect.x - q.rect.x);
            all.forEach((b, i) => gain(b, i * CHIP_T.gap));
        },
        clear() {
            for (const b of world.bodies)
                if (b.kind === "chip")
                    mark(b, false);
        },
    };
}
