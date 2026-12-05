// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/signs/glass.js
import { nudge } from "../forces.js";
import { cut, uvOf } from "../gl/shatter.js";
import { clamp01 } from "../gl/kit.js";
import { placeOf } from "../place.js";
export const GLASS_T = { land: 240, hold: 130, lie: 160, melt: 420, lift: 280 };
const G = 0.0017;
const CRUMB = [236, 244, 255];
const EDGE = [244, 249, 255];
const ease = (t) => 1 - Math.pow(1 - clamp01(t), 3);
function glassImage(w, h, rad) {
    const k = 2;
    const cv = document.createElement("canvas");
    cv.width = Math.max(2, Math.round(w * k));
    cv.height = Math.max(2, Math.round(h * k));
    const c = (cv.getContext("2d"));
    c.scale(k, k);
    const rr = (i) => {
        c.beginPath();
        c.roundRect(i, i, w - 2 * i, h - 2 * i, Math.max(0, rad - i));
    };
    const body = c.createLinearGradient(0, 0, w * 0.4, h);
    body.addColorStop(0, "rgba(236,244,255,0.13)");
    body.addColorStop(1, "rgba(236,244,255,0.05)");
    rr(0);
    c.fillStyle = body;
    c.fill();
    c.save();
    rr(0);
    c.clip();
    const band = (at, wd, a) => {
        const g = c.createLinearGradient(0, 0, w, h * 0.55);
        g.addColorStop(clamp01(at - wd), "rgba(255,255,255,0)");
        g.addColorStop(clamp01(at), `rgba(255,255,255,${a})`);
        g.addColorStop(clamp01(at + wd), "rgba(255,255,255,0)");
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
    };
    band(0.3, 0.12, 0.16);
    band(0.47, 0.035, 0.14);
    c.restore();
    const edge = c.createLinearGradient(0, 0, w, h);
    edge.addColorStop(0, "rgba(255,255,255,0.75)");
    edge.addColorStop(0.5, "rgba(255,255,255,0.32)");
    edge.addColorStop(1, "rgba(255,255,255,0.18)");
    rr(0.6);
    c.lineWidth = 1.2;
    c.strokeStyle = edge;
    c.stroke();
    rr(2.2);
    c.lineWidth = 0.6;
    c.strokeStyle = "rgba(255,255,255,0.16)";
    c.stroke();
    return cv;
}
function roundPoly(r, rad) {
    const R = Math.min(rad, r.w / 2, r.h / 2);
    const xy = [];
    const corners = [
        [r.x + r.w - R, r.y + R, -Math.PI / 2],
        [r.x + r.w - R, r.y + r.h - R, 0],
        [r.x + R, r.y + r.h - R, Math.PI / 2],
        [r.x + R, r.y + R, Math.PI],
    ];
    for (const [cx, cy, a0] of corners)
        for (let i = 0; i <= 5; i++) {
            const a = a0 + (i / 5) * (Math.PI / 2);
            xy.push(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
        }
    return xy;
}
function outline(g, xy, a) {
    if (a <= 0.01)
        return;
    g.line([...xy, xy[0], xy[1]], 0.65, EDGE, a, 0.6);
}
export function createGlass(ctx, card, o = {}) {
    var _a;
    const { scene, overlay } = ctx;
    const world = scene.world;
    const r = { ...card.rect };
    const rad = overlay.radius(card);
    const img = glassImage(r.w, r.h, rad);
    const whole = roundPoly(r, rad);
    const wholeUV = uvOf(whole, r);
    let phase = o.quick || world.still ? "hold" : "land";
    let t = 0;
    let onGone = null;
    let pieces = [];
    let cracks = [];
    let z = (((_a = o.seed) !== null && _a !== void 0 ? _a : 1) * 9301 + 49297) % 233280 || 1;
    const rnd = () => {
        z = (z * 16807) % 2147483647;
        return z / 2147483647;
    };
    function place(xy, s = 1) {
        const M = placeOf(card);
        const cx = r.x + r.w / 2;
        const cy = r.y + r.h / 2;
        const out = [];
        for (let i = 0; i < xy.length; i += 2) {
            const x = cx + (xy[i] - cx) * s;
            const y = cy + (xy[i + 1] - cy) * s;
            out.push(M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]);
        }
        return out;
    }
    function crack(at) {
        var _a;
        const ax = Math.min(r.x + r.w - 2, Math.max(r.x + 2, at.x));
        const ay = Math.min(r.y + r.h - 2, Math.max(r.y + 2, at.y));
        const seeds = [];
        const rays = 9;
        const a0 = rnd() * Math.PI * 2;
        const far = Math.hypot(Math.max(ax - r.x, r.x + r.w - ax), Math.max(ay - r.y, r.y + r.h - ay));
        for (const ringR of [7, 19, 38, 66, 110, 170]) {
            if (ringR > far + 30)
                break;
            for (let i = 0; i < rays; i++) {
                const a = a0 +
                    ((i + (ringR % 2 ? 0.5 : 0) + (rnd() - 0.5) * 0.5) / rays) *
                        Math.PI *
                        2;
                const d = ringR * (0.8 + 0.4 * rnd());
                seeds.push(ax + Math.cos(a) * d, ay + Math.sin(a) * d);
            }
        }
        const shards = cut(r, seeds, [], far + 40);
        const R = Math.min(rad, r.w / 2, r.h / 2);
        const inside = (x, y) => {
            const qx = Math.max(r.x + R - x, 0, x - (r.x + r.w - R));
            const qy = Math.max(r.y + R - y, 0, y - (r.y + r.h - R));
            return qx * qx + qy * qy <= R * R + 0.01;
        };
        const P = card.parent;
        const floor = P
            ? P.rect.y + P.rect.h - 5
            : world.frame.y + world.frame.h - 5;
        cracks = [];
        pieces = shards.map((sh) => {
            const xy = sh.xy.slice();
            for (let i = 0; i < xy.length; i += 2) {
                if (inside(xy[i], xy[i + 1]))
                    continue;
                const cx = Math.min(Math.max(xy[i], r.x + R), r.x + r.w - R);
                const cy = Math.min(Math.max(xy[i + 1], r.y + R), r.y + r.h - R);
                const d = Math.hypot(xy[i] - cx, xy[i + 1] - cy) || 1;
                xy[i] = cx + ((xy[i] - cx) / d) * R;
                xy[i + 1] = cy + ((xy[i + 1] - cy) / d) * R;
            }
            cracks.push(xy);
            const dx = sh.cx - ax;
            const dy = sh.cy - ay;
            const dl = Math.hypot(dx, dy) || 1;
            const push = 0.07 * Math.exp(-dl / 45);
            return {
                xy,
                uv: uvOf(xy, r),
                ox: sh.cx,
                oy: sh.cy,
                x: sh.cx,
                y: sh.cy,
                vx: (dx / dl) * push + (rnd() - 0.5) * 0.02,
                vy: (dy / dl) * push - 0.02 * rnd(),
                rot: 0,
                w: (rnd() - 0.5) * 0.012,
                rest: -1,
                a: 1,
                floor,
            };
        });
        const M = placeOf(card);
        for (const p of pieces) {
            p.x = M[0] * p.ox + M[2] * p.oy + M[4];
            p.y = M[1] * p.ox + M[3] * p.oy + M[5];
            p.rot = Math.atan2(M[1], M[0]);
        }
        phase = "crack";
        t = 0;
        if (scene.vibrate)
            (_a = navigator.vibrate) === null || _a === void 0 ? void 0 : _a.call(navigator, 14);
    }
    function fall(ms) {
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
                if (p.y > p.floor) {
                    p.y = p.floor;
                    p.rest = t;
                }
            }
        }
        for (const p of pieces)
            if (p.rest >= 0)
                p.a = 1 - clamp01((t - p.rest - GLASS_T.lie) / GLASS_T.melt);
    }
    const item = overlay.sprite("own", {
        tick: (it, env, ms) => {
            t += env.still ? 1e6 : ms;
            if (phase === "land" && t >= GLASS_T.land) {
                phase = "hold";
                nudge(world, card, { s: -0.35 });
            }
            if (phase === "crack" && t >= GLASS_T.hold) {
                phase = "fall";
                t = 0;
                const M = placeOf(card);
                for (const p of pieces) {
                    p.x = M[0] * p.ox + M[2] * p.oy + M[4];
                    p.y = M[1] * p.ox + M[3] * p.oy + M[5];
                    p.rot = Math.atan2(M[1], M[0]);
                }
            }
            if (phase === "fall") {
                fall(env.still ? 0 : ms);
                if (env.still ||
                    pieces.every((p) => p.rest >= 0 && p.a <= 0) ||
                    t > 4000) {
                    it.stay = false;
                    it.life = it.t;
                }
            }
            if (phase === "lift" && t >= GLASS_T.lift) {
                it.stay = false;
                it.life = it.t;
            }
        },
        busy: () => phase !== "hold",
        gl: (g) => {
            g.over();
            if (phase === "land" || phase === "hold" || phase === "lift") {
                const k = phase === "land"
                    ? ease(t / GLASS_T.land)
                    : phase === "lift"
                        ? 1 - ease(t / GLASS_T.lift)
                        : 1;
                const s = 1 + 0.06 * (1 - k);
                g.texPoly(img, place(whole, s), wholeUV, k, 0, 0.35, {
                    rimTint: EDGE,
                    rimW: 1,
                });
                return;
            }
            if (phase === "crack") {
                for (const p of pieces)
                    g.texPoly(img, place(p.xy), p.uv, 1, 0, 0.55, {
                        rimTint: EDGE,
                        rimW: 0.7,
                    });
                g.add();
                for (const p of pieces)
                    outline(g, place(p.xy), 0.42);
                g.over();
                return;
            }
            for (const p of pieces) {
                if (p.a <= 0)
                    continue;
                const c = Math.cos(p.rot);
                const s = Math.sin(p.rot);
                const melt = 1 - p.a;
                const sc = p.rest >= 0 ? 1 - 0.5 * melt : 1;
                const pts = [];
                for (let k = 0; k < p.xy.length; k += 2) {
                    const lx = (p.xy[k] - p.ox) * sc;
                    const ly = (p.xy[k + 1] - p.oy) * sc;
                    pts.push(p.x + lx * c - ly * s, p.y + lx * s + ly * c);
                }
                if (p.rest >= 0) {
                    let low = -Infinity;
                    for (let k = 1; k < pts.length; k += 2)
                        low = Math.max(low, pts[k]);
                    for (let k = 1; k < pts.length; k += 2)
                        pts[k] += p.floor - low;
                }
                g.over();
                g.texPoly(img, pts, p.uv, p.a, 0, 0.7, { rimTint: EDGE, rimW: 0.8 });
                g.add();
                outline(g, pts, 0.4 * p.a);
                g.over();
                if (p.rest >= 0 && melt > 0) {
                    g.add();
                    for (let i = 0; i < 5; i++) {
                        const an = p.ox * 0.9 + i * 1.3;
                        const rr = (1 + 5 * melt) *
                            (0.5 + 0.5 * Math.abs(Math.sin(i * 2.3 + p.oy)));
                        g.disc(p.x + Math.cos(an) * rr, p.floor - 1 - Math.abs(Math.sin(an)) * rr * 0.35, 0.6, CRUMB, 0.8 * Math.sin(Math.PI * melt), 0.5);
                    }
                    g.over();
                }
            }
        },
        draw2d: (c2) => {
            if (phase === "fall")
                return;
            const k = phase === "land"
                ? ease(t / GLASS_T.land)
                : phase === "lift"
                    ? 1 - ease(t / GLASS_T.lift)
                    : 1;
            const p = place(whole);
            c2.beginPath();
            c2.moveTo(p[0], p[1]);
            for (let i = 2; i < p.length; i += 2)
                c2.lineTo(p[i], p[i + 1]);
            c2.closePath();
            c2.fillStyle = `rgba(236,244,255,${0.09 * k})`;
            c2.fill();
            c2.strokeStyle = `rgba(255,255,255,${0.5 * k})`;
            c2.lineWidth = 1;
            c2.stroke();
        },
    }, { stay: true, end: () => onGone === null || onGone === void 0 ? void 0 : onGone() });
    void item;
    const handle = {
        card,
        get phase() {
            return phase;
        },
        polys() {
            if (phase === "fall")
                return [];
            return phase === "crack"
                ? pieces.map((p) => place(p.xy))
                : [place(whole)];
        },
        check(ok, at) {
            if (ok || phase === "crack" || phase === "fall" || phase === "lift")
                return;
            crack(at !== null && at !== void 0 ? at : { x: r.x + r.w / 2, y: r.y + r.h / 2 });
            overlay.stir();
        },
        lift() {
            if (phase === "crack" || phase === "fall" || phase === "lift")
                return;
            phase = "lift";
            t = 0;
            overlay.stir();
        },
        set onGone(f) {
            onGone = f;
        },
    };
    return handle;
}
