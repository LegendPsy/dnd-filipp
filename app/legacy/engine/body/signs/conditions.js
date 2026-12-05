// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/signs/conditions.js
import { createThread } from "./thread.js";
import { nudge } from "../forces.js";
import { DAMAGE } from "../react.js";
import { clamp01, ease } from "../gl/kit.js";
const SILK = {
    ink: [236, 238, 244],
    hot: [255, 255, 255],
    w: 0.95,
    glow: 0,
    knot: 1.2,
    pin: 1.2,
    pinRing: false,
};
export const PRONE_POSE = { r: 1.3, y: 2, s: -0.012 };
export function createConditions(ctx) {
    const { scene, overlay } = ctx;
    const world = scene.world;
    const on = new Map();
    const panel = () => {
        let best = null;
        for (const b of world.bodies)
            if (b.kind === "panel" &&
                (!best || b.rect.w * b.rect.h > best.rect.w * best.rect.h))
                best = b;
        return best;
    };
    function prone() {
        const P = panel();
        if (!P)
            return () => { };
        const r = P.rect;
        world.tune(P, { f: 0.62, z: 0.8, ms: 900 });
        world.pose(P, PRONE_POSE);
        world.after(world.still ? 0 : 190, () => {
            var _a;
            for (const b of world.bodies) {
                if (b.k.fixed || b === P)
                    continue;
                if (b.parent === P)
                    nudge(world, b, { y: 0.32, r: 0.08 });
                else if (b.rect.y >= r.y + r.h - 1)
                    nudge(world, b, { y: 0.4, tx: -0.2 });
            }
            if (scene.vibrate)
                (_a = navigator.vibrate) === null || _a === void 0 ? void 0 : _a.call(navigator, 22);
        });
        return () => {
            world.tune(P, { f: 0.5, z: 1.25, ms: 1400 });
            world.pose(P, null);
        };
    }
    function restrained() {
        const P = panel();
        if (!P)
            return () => { };
        const cards = world.bodies.filter((b) => b.kind === "card" && b.parent === P);
        const corners = [];
        for (const c of cards) {
            const r = c.rect;
            const rad = Math.min(overlay.radius(c), r.w / 2, r.h / 2);
            const k = rad * (1 - Math.SQRT1_2);
            corners.push({ c, x: r.x + k, y: r.y + k, sx: -1, sy: -1 }, { c, x: r.x + r.w - k, y: r.y + k, sx: 1, sy: -1 }, { c, x: r.x + k, y: r.y + r.h - k, sx: -1, sy: 1 }, { c, x: r.x + r.w - k, y: r.y + r.h - k, sx: 1, sy: 1 });
        }
        const near = 34;
        const hubs = [];
        const used = new Set();
        for (const a of corners) {
            if (used.has(a))
                continue;
            const grp = [a];
            for (const b of corners) {
                if (b === a ||
                    used.has(b) ||
                    b.c === a.c ||
                    grp.some((g) => g.c === b.c))
                    continue;
                if (Math.hypot(b.x - a.x, b.y - a.y) > near)
                    continue;
                if ((b.x - a.x) * a.sx < -2 && (b.y - a.y) * a.sy < -2)
                    continue;
                grp.push(b);
            }
            if (grp.length < 2)
                continue;
            for (const g of grp)
                used.add(g);
            hubs.push(grp);
        }
        const strands = [];
        const sag = (s, ax, ay, bx, by) => s *
            Math.max(0.08, Math.abs(bx - ax) / Math.max(1e-6, Math.hypot(bx - ax, by - ay)));
        let n = 0;
        for (const grp of hubs) {
            const hx = grp.reduce((s, g) => s + g.x, 0) / grp.length;
            const hy = grp.reduce((s, g) => s + g.y, 0) / grp.length;
            const ring = [...grp].sort((p, q) => Math.atan2(p.y - hy, p.x - hx) - Math.atan2(q.y - hy, q.x - hx));
            for (const g of ring) {
                strands.push(createThread({ overlay, world }, g.c, {
                    kind: "seam",
                    knot: { x: g.x, y: g.y },
                    pin: { x: hx, y: hy, body: P },
                    tail: 0,
                    side: "web",
                }, {
                    look: SILK,
                    slack: sag(0.1, g.x, g.y, hx, hy),
                    delay: 24 * n++,
                    seed: n,
                }));
            }
        }
        let z = 7;
        const rnd = () => {
            z = (z * 16807) % 2147483647;
            return z / 2147483647;
        };
        for (let i = 0; i < cards.length; i++) {
            for (let j = 0; j < cards.length; j++) {
                if (i === j)
                    continue;
                const A = cards[i].rect;
                const B = cards[j].rect;
                const gx = B.x - (A.x + A.w);
                const gy = B.y - (A.y + A.h);
                const oy0 = Math.max(A.y, B.y);
                const oy1 = Math.min(A.y + A.h, B.y + B.h);
                const ox0 = Math.max(A.x, B.x);
                const ox1 = Math.min(A.x + A.w, B.x + B.w);
                const lace = [];
                if (gx > 2 && gx < 26 && oy1 - oy0 > 40) {
                    for (const u of [
                        0.12 + 0.1 * rnd(),
                        0.42 + 0.16 * rnd(),
                        0.78 + 0.1 * rnd(),
                    ]) {
                        const y = oy0 + 14 + (oy1 - oy0 - 28) * u;
                        const off = (rnd() - 0.5) * 18;
                        lace.push({
                            ax: A.x + A.w - 0.8,
                            ay: y,
                            bx: B.x + 0.8,
                            by: Math.min(oy1 - 12, Math.max(oy0 + 12, y + off)),
                        });
                    }
                }
                else if (gy > 2 && gy < 26 && ox1 - ox0 > 40) {
                    for (const u of [
                        0.12 + 0.1 * rnd(),
                        0.45 + 0.12 * rnd(),
                        0.8 + 0.08 * rnd(),
                    ]) {
                        const x = ox0 + 14 + (ox1 - ox0 - 28) * u;
                        const off = (rnd() - 0.5) * 22;
                        lace.push({
                            ax: x,
                            ay: A.y + A.h - 0.8,
                            bx: Math.min(ox1 - 12, Math.max(ox0 + 12, x + off)),
                            by: B.y + 0.8,
                        });
                    }
                }
                for (const l of lace) {
                    strands.push(createThread({ overlay, world }, cards[i], {
                        kind: "seam",
                        knot: { x: l.ax, y: l.ay },
                        pin: { x: l.bx, y: l.by, body: cards[j] },
                        tail: 0,
                        side: "web",
                    }, {
                        look: SILK,
                        slack: sag(0.12 + 0.18 * rnd(), l.ax, l.ay, l.bx, l.by),
                        delay: 24 * n++,
                        seed: n,
                    }));
                }
            }
        }
        world.after(world.still ? 0 : 260, () => {
            for (const c of cards) {
                world.bind(c, { f: 2.3, z: 1.8 });
                nudge(world, c, { s: -0.25 });
            }
        });
        return () => {
            strands.forEach((s, i) => world.after(world.still ? 0 : 35 * i, () => s.check(false)));
            for (const c of cards)
                world.bind(c, null);
        };
    }
    function poisoned() {
        const P = panel();
        if (!P)
            return () => { };
        const K = DAMAGE.poi;
        const GROW = 900;
        const GONE = 1100;
        let t = 0;
        let leaving = -1;
        const item = overlay.coat(P, "own", {
            tick: (it, env, ms) => {
                t += env.still ? 1e6 : ms;
                if (leaving >= 0) {
                    leaving += env.still ? 1e6 : ms;
                    if (leaving >= GONE) {
                        it.stay = false;
                        it.life = it.t;
                    }
                }
            },
            busy: () => t < GROW || leaving >= 0,
            gl: (g, it, env) => {
                const r = P.rect;
                const grow = ease(t / GROW);
                const go = leaving >= 0 ? ease(leaving / GONE) : 0;
                const R = Math.hypot(r.w, r.h) * 0.75 * grow;
                const th = 9 * (1 - go);
                g.over();
                g.mat("poisonFilm", r.x - 1, r.y - 1, r.w + 2, r.h + 2, {
                    a: [0.95 * (1 - go * 0.6), Math.max(3, R), 3.7, 11.3],
                    b: [
                        r.x + r.w / 2,
                        r.y + r.h / 2,
                        env.low ? 1 : 0,
                        Math.max(0.5, th),
                    ],
                    k1: K.glow,
                    k2: K.core,
                });
                void it;
            },
            draw2d: (c2) => {
                const r = P.rect;
                const a = clamp01(t / GROW) *
                    (leaving >= 0 ? 1 - clamp01(leaving / GONE) : 1);
                c2.strokeStyle = `rgba(${K.glow.join(",")},${0.35 * a})`;
                c2.lineWidth = 6;
                c2.strokeRect(r.x + 3, r.y + 3, r.w - 6, r.h - 6);
            },
        }, { stay: true });
        world.tune(P, { f: 0.45, z: 0.45, ms: 1600 });
        nudge(world, P, { r: 0.5, x: 0.15 }, 120);
        return () => {
            leaving = 0;
            void item;
            overlay.stir();
        };
    }
    const MAKE = { prone, restrained, poisoned };
    return {
        known: Object.keys(MAKE),
        get active() {
            return [...on.keys()];
        },
        on(id) {
            if (on.has(id) || !MAKE[id])
                return;
            on.set(id, MAKE[id]());
        },
        off(id) {
            const end = on.get(id);
            if (!end)
                return;
            on.delete(id);
            end();
        },
        clear() {
            for (const id of [...on.keys()]) {
                const P = panel();
                if (id === "prone" && P) {
                    world.pose(P, null);
                }
            }
            on.clear();
            for (const b of world.bodies)
                if (b.bound)
                    world.bind(b, null);
        },
    };
}
