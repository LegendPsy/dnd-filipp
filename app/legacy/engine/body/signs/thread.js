// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/signs/thread.js
import { placeOf } from "../place.js";
import { clamp01, ease } from "../gl/kit.js";
import { nudge } from "../forces.js";
const mix = (a, b, t) => a + (b - a) * t;
const G = 0.0011;
const AIR = 0.985;
const H = 4;
const BEND = 0.08;
const N = 16;
const CALM = 0.0025;
export const THREAD_LOOK = {
    ink: [255, 228, 176],
    hot: [255, 246, 222],
    w: 1.35,
    glow: 1,
    knot: 2.1,
    pin: 1.8,
    pinRing: true,
};
export const THREAD_T = {
    cast: 320,
    strain: 150,
    fray: 1100,
    untie: 700,
};
export function anchorFor(world, card, kind, texts) {
    const r = card.rect;
    const F = world.frame;
    const others = world.bodies.filter((b) => b !== card && !b.k.fixed && !isAncestor(b, card));
    const free = (x0, y0, x1, y1, pad = 2) => !others.some((b) => segHitsRect(x0, y0, x1, y1, grow(b.rect, pad))) &&
        !texts.some((t) => segHitsRect(x0, y0, x1, y1, grow(t, pad)));
    if (kind === "frame") {
        const sides = [
            {
                side: "left",
                d: r.x - F.x,
                knot: { x: r.x, y: r.y + r.h * 0.66 },
                pin: { x: F.x, y: r.y + r.h * 0.66 },
            },
            {
                side: "right",
                d: F.x + F.w - (r.x + r.w),
                knot: { x: r.x + r.w, y: r.y + r.h * 0.66 },
                pin: { x: F.x + F.w, y: r.y + r.h * 0.66 },
            },
            {
                side: "bottom",
                d: F.y + F.h - (r.y + r.h),
                knot: { x: r.x + r.w * 0.78, y: r.y + r.h },
                pin: { x: r.x + r.w * 0.78, y: F.y + F.h },
            },
            {
                side: "top",
                d: r.y - F.y,
                knot: { x: r.x + r.w * 0.78, y: r.y },
                pin: { x: r.x + r.w * 0.78, y: F.y },
            },
        ].sort((a, b) => a.d - b.d);
        for (const s of sides) {
            if (s.d < 8)
                continue;
            if (free(s.knot.x, s.knot.y, s.pin.x, s.pin.y))
                return {
                    kind,
                    knot: s.knot,
                    pin: { ...s.pin, body: null },
                    tail: 0,
                    side: s.side,
                };
        }
        return null;
    }
    if (kind === "seam") {
        const sib = others.filter((b) => b.parent === card.parent && b.kind === card.kind);
        const seams = [];
        for (const b of sib) {
            const overlapY = Math.min(r.y + r.h, b.rect.y + b.rect.h) - Math.max(r.y, b.rect.y);
            if (overlapY < r.h * 0.6)
                continue;
            const gR = b.rect.x - (r.x + r.w);
            const gL = r.x - (b.rect.x + b.rect.w);
            if (gR >= 6 && gR < 24)
                seams.push({ side: "right", gap: gR, x: r.x + r.w + gR / 2 });
            if (gL >= 6 && gL < 24)
                seams.push({ side: "left", gap: gL, x: r.x - gL / 2 });
        }
        seams.sort((a, b) => (a.side === "right" ? -1 : 1) - (b.side === "right" ? -1 : 1));
        for (const s of seams) {
            const kx = s.side === "right" ? r.x + r.w : r.x;
            const knot = { x: kx, y: r.y + r.h * 0.5 };
            const pin = { x: s.x, y: r.y + r.h - 9 };
            if (free(s.x, knot.y, pin.x, pin.y, 0.5)) {
                const panel = card.parent;
                return {
                    kind,
                    knot,
                    pin: { ...pin, body: panel },
                    tail: 0,
                    side: s.side,
                };
            }
        }
        return null;
    }
    for (const side of ["right", "left"]) {
        const x = side === "right" ? r.x + r.w - 7 : r.x + 7;
        const knot = { x, y: r.y + 7 };
        const tail = Math.min(26, r.h * 0.3);
        if (free(x, knot.y, x, knot.y + tail + 3, 1.5))
            return { kind, knot, pin: null, tail, side };
    }
    return null;
}
export function createThread(ctx, card, at, o = {}) {
    var _a, _b, _c, _d, _e, _f;
    const { overlay, world } = ctx;
    const look = (_a = o.look) !== null && _a !== void 0 ? _a : THREAD_LOOK;
    const INK = look.ink;
    const HOT = look.hot;
    let wait = (_b = o.delay) !== null && _b !== void 0 ? _b : 0;
    const knotL = { x: at.knot.x, y: at.knot.y };
    const pinB = (_d = (_c = at.pin) === null || _c === void 0 ? void 0 : _c.body) !== null && _d !== void 0 ? _d : null;
    const pinL = at.pin ? { x: at.pin.x, y: at.pin.y } : null;
    const restLen = pinL
        ? Math.hypot(pinL.x - knotL.x, pinL.y - knotL.y) * (1 + ((_e = o.slack) !== null && _e !== void 0 ? _e : 0.035))
        : at.tail;
    const seg = restLen / (N - 1);
    const x = new Float64Array(N);
    const y = new Float64Array(N);
    const px = new Float64Array(N);
    const py = new Float64Array(N);
    let cut = -1;
    let looseEnd = !pinL;
    let dropped = false;
    let phase = o.quick ? "hold" : "cast";
    let phaseT = 0;
    let tension = 0;
    let ring = 0;
    let floor = Infinity;
    let tornAt = 0;
    let calm = false;
    let lastTension = 0;
    let quiet = 0;
    let sleep = null;
    let onGone = null;
    const toScene = (b, p) => {
        if (!b)
            return { x: p.x, y: p.y };
        const M = placeOf(b);
        return {
            x: M[0] * p.x + M[2] * p.y + M[4],
            y: M[1] * p.x + M[3] * p.y + M[5],
        };
    };
    {
        const k = toScene(card, knotL);
        const p = pinL ? toScene(pinB, pinL) : { x: k.x, y: k.y + restLen };
        for (let i = 0; i < N; i++) {
            const t = i / (N - 1);
            const sag = pinL ? Math.sin(Math.PI * t) * restLen * 0.12 : 0;
            x[i] = phase === "cast" ? k.x + (p.x - k.x) * t * 0.02 : mix(k.x, p.x, t);
            y[i] =
                phase === "cast"
                    ? k.y + (p.y - k.y) * t * 0.02
                    : mix(k.y, p.y, t) + sag;
            px[i] = x[i];
            py[i] = y[i];
        }
    }
    function castTip(t) {
        const k = toScene(card, knotL);
        const p = pinL ? toScene(pinB, pinL) : { x: k.x, y: k.y + restLen };
        const e = ease(t);
        if (!pinL) {
            return {
                x: k.x + Math.sin(Math.PI * clamp01(t)) * 4,
                y: mix(k.y, p.y, e),
            };
        }
        const lift = Math.sin(Math.PI * clamp01(t)) * Math.min(14, restLen * 0.25);
        return { x: mix(k.x, p.x, e), y: mix(k.y, p.y, e) - lift };
    }
    function step(ms) {
        var _a, _b;
        const k = toScene(card, knotL);
        const pinNow = pinL ? toScene(pinB, pinL) : null;
        phaseT += ms;
        if (phase === "cast" && phaseT >= THREAD_T.cast)
            phase = "hold";
        if (phase === "strain" && phaseT >= THREAD_T.strain)
            snap();
        if (sleep) {
            if (phase === "hold" &&
                ring <= 0 &&
                Math.abs(k.x - sleep.kx) + Math.abs(k.y - sleep.ky) < 0.02 &&
                (!pinNow ||
                    Math.abs(pinNow.x - sleep.px) + Math.abs(pinNow.y - sleep.py) < 0.02)) {
                calm = true;
                return;
            }
            sleep = null;
        }
        const n = Math.max(1, Math.ceil(ms / H));
        const h = ms / n;
        let vmax = 0;
        for (let s = 0; s < n; s++) {
            for (let i = 0; i < N; i++) {
                const vx = (x[i] - px[i]) * AIR;
                const vy = (y[i] - py[i]) * AIR;
                px[i] = x[i];
                py[i] = y[i];
                x[i] += vx;
                y[i] += vy + G * h * h;
                if (y[i] > floor) {
                    y[i] = floor;
                    px[i] = mix(px[i], x[i], 0.6);
                }
            }
            const tipAt = phase === "cast" ? castTip(phaseT / THREAD_T.cast) : pinNow;
            if (headHeld())
                pinPoint(0, k.x, k.y);
            if (tipAt &&
                (!looseEnd || phase === "cast") &&
                !(cut === N - 2 && tornAt === 0))
                pinPoint(N - 1, tipAt.x, tipAt.y);
            const L = phase === "cast"
                ? seg * (0.25 + 0.75 * ease(phaseT / THREAD_T.cast))
                : seg;
            for (let it = 0; it < 10; it++) {
                for (let i = 0; i < N - 1; i++) {
                    if (i === cut)
                        continue;
                    const dx = x[i + 1] - x[i];
                    const dy = y[i + 1] - y[i];
                    const d = Math.hypot(dx, dy);
                    if (d < 1e-3)
                        continue;
                    const diff = (d - L) / d;
                    const wa = fixedAt(i, k, tipAt)
                        ? 0
                        : fixedAt(i + 1, k, tipAt)
                            ? 1
                            : 0.5;
                    const wb = fixedAt(i + 1, k, tipAt)
                        ? 0
                        : fixedAt(i, k, tipAt)
                            ? 1
                            : 0.5;
                    x[i] += dx * diff * wa;
                    y[i] += dy * diff * wa;
                    x[i + 1] -= dx * diff * wb;
                    y[i + 1] -= dy * diff * wb;
                }
                for (let i = 1; i < N - 1; i++) {
                    if (i === cut || i - 1 === cut)
                        continue;
                    x[i] += ((x[i - 1] + x[i + 1]) / 2 - x[i]) * BEND;
                    y[i] += ((y[i - 1] + y[i + 1]) / 2 - y[i]) * BEND;
                }
                if (headHeld())
                    pinPoint(0, k.x, k.y);
                if (tipAt &&
                    (!looseEnd || phase === "cast") &&
                    !(cut === N - 2 && tornAt === 0))
                    pinPoint(N - 1, tipAt.x, tipAt.y);
            }
        }
        if (h > 0)
            for (let i = 0; i < N; i++)
                vmax = Math.max(vmax, Math.hypot(x[i] - px[i], y[i] - py[i]) / h);
        if (pinNow && cut < 0 && phase !== "cast") {
            const d = Math.hypot(pinNow.x - k.x, pinNow.y - k.y);
            const want = clamp01((d / restLen - 0.975) / 0.045);
            const strain = phase === "strain" ? ease(phaseT / THREAD_T.strain) : 0;
            tension = Math.max(want, strain, tension * Math.pow(0.992, ms));
        }
        else
            tension *= Math.pow(0.99, ms);
        ring = Math.max(0, ring - ms);
        calm =
            vmax < CALM &&
                Math.abs(tension - lastTension) < 1e-4 * ms &&
                ring <= 0 &&
                phase === "hold";
        lastTension = tension;
        quiet = phase === "hold" && ring <= 0 && vmax < 0.02 ? quiet + ms : 0;
        if (quiet > 800) {
            px.set(x);
            py.set(y);
            sleep = { kx: k.x, ky: k.y, px: (_a = pinNow === null || pinNow === void 0 ? void 0 : pinNow.x) !== null && _a !== void 0 ? _a : 0, py: (_b = pinNow === null || pinNow === void 0 ? void 0 : pinNow.y) !== null && _b !== void 0 ? _b : 0 };
            calm = true;
        }
    }
    function pinPoint(i, X, Y) {
        x[i] = X;
        y[i] = Y;
        if (phase === "cast" && i === N - 1) {
            px[i] = X;
            py[i] = Y;
        }
    }
    const headHeld = () => !dropped;
    function fixedAt(i, k, tip) {
        void k;
        if (i === 0)
            return headHeld();
        if (i === N - 1)
            return !!tip && (!looseEnd || phase === "cast");
        return false;
    }
    function snap() {
        const k = toScene(card, knotL);
        phase = "fray";
        phaseT = 0;
        tension = 0;
        if (!pinL) {
            dropped = true;
            floor = ledgeBelow(world, card);
            for (let i = 0; i < N; i++) {
                px[i] = x[i];
                py[i] = y[i] - 0.03 * H;
            }
            return;
        }
        cut = Math.max(1, Math.min(N - 3, Math.round((N - 1) * 0.55)));
        tornAt = 0;
        for (let i = 0; i < N; i++) {
            const toKnot = i <= cut;
            const endX = toKnot ? k.x : x[N - 1];
            const endY = toKnot ? k.y : y[N - 1];
            const fromCut = toKnot ? (i + 1) / (cut + 1) : (N - i) / (N - cut - 1);
            const dx = endX - x[i];
            const dy = endY - y[i];
            const d = Math.hypot(dx, dy) || 1;
            const kick = (0.3 * fromCut * fromCut) / Math.max(1, restLen / 22);
            px[i] = x[i] - (dx / d) * kick * H;
            py[i] = y[i] - (dy / d) * kick * H - 0.05 * H * fromCut;
        }
        {
            const p = toScene(pinB, pinL);
            const dx = k.x - p.x;
            const dy = k.y - p.y;
            const d = Math.hypot(dx, dy) || 1;
            nudge(world, card, {
                x: (dx / d) * 0.32,
                y: (dy / d) * 0.32,
                r: (dy / d) * 0.12,
            });
        }
    }
    function shown(i) {
        if (phase === "untie") {
            const t = phaseT / THREAD_T.untie;
            return clamp01(1.4 - t * 1.6 - (1 - i / (N - 1)) * 0.2);
        }
        if (phase !== "fray")
            return 1;
        const t = phaseT / THREAD_T.fray;
        if (cut < 0) {
            const e = Math.min(i, N - 1 - i) / ((N - 1) / 2);
            return clamp01((e + 0.35 - t * 1.35) * 3);
        }
        const fromCut = i <= cut
            ? (cut - i) / Math.max(1, cut)
            : (i - cut - 1) / Math.max(1, N - cut - 2);
        return clamp01((fromCut + 0.35 - t * 1.35) * 3);
    }
    const item = overlay.sprite("own", {
        seed: (_f = o.seed) !== null && _f !== void 0 ? _f : 0,
        tick: (it, env, ms) => {
            if (wait > 0) {
                wait -= ms;
                if (wait > 0)
                    return;
                ms = -wait;
            }
            if (env.still) {
                if (phase === "cast")
                    phase = "hold";
                phaseT += ms;
                if (phase === "strain")
                    snap();
                return;
            }
            step(ms);
            if ((phase === "fray" && phaseT >= THREAD_T.fray) ||
                (phase === "untie" && phaseT >= THREAD_T.untie)) {
                it.stay = false;
                it.life = it.t;
            }
        },
        busy: () => wait > 0 || !calm || phase !== "hold",
        gl: (g) => draw(g),
        draw2d: (c2) => draw2d(c2),
    }, { stay: true, end: () => onGone === null || onGone === void 0 ? void 0 : onGone() });
    function draw(g) {
        const parts = pieces();
        const T = tension;
        for (const part of parts) {
            if (part.pts.length < 4)
                continue;
            if (look.glow > 0) {
                g.add();
                g.line(part.pts, part.a.map((a) => (2.6 + 2.4 * T) * Math.max(0.2, a)), HOT, part.a.map((a) => a * (0.1 + 0.28 * T) * look.glow), 1);
            }
            g.over();
            g.line(part.pts, part.a.map((a) => (look.w - 0.4 * T) * Math.max(0.35, a)), T > 0.5 ? HOT : INK, part.a.map((a) => a * (0.82 + 0.18 * T)), 0.25);
        }
        const ka = wait > 0 ? 0 : knotAlpha();
        if (ka > 0.01) {
            const k = dropped ? { x: x[0], y: y[0] } : toScene(card, knotL);
            g.over();
            g.disc(k.x, k.y, look.knot, INK, ka, 0.65);
            if (look.glow > 0) {
                g.add();
                g.disc(k.x, k.y, look.knot * 1.6, HOT, ka * (0.16 + 0.2 * tension) * look.glow, 0);
            }
        }
        const pa = wait > 0 ? 0 : pinAlpha();
        if (pinL && pa > 0.01) {
            const p = toScene(pinB, pinL);
            g.over();
            g.disc(p.x, p.y, look.pin, HOT, pa, 0.7);
            if (look.pinRing)
                g.ring(p.x, p.y, look.pin + 0.8, 0.8, INK, pa * 0.55, 0.3);
        }
        g.over();
    }
    function draw2d(c2) {
        c2.lineCap = "round";
        c2.lineJoin = "round";
        for (const part of pieces()) {
            if (part.pts.length < 4)
                continue;
            c2.beginPath();
            c2.moveTo(part.pts[0], part.pts[1]);
            for (let i = 2; i < part.pts.length; i += 2)
                c2.lineTo(part.pts[i], part.pts[i + 1]);
            c2.strokeStyle = `rgba(${INK.join(",")},${Math.max(...part.a) * 0.9})`;
            c2.lineWidth = 1.3;
            c2.stroke();
        }
        const k = toScene(card, knotL);
        c2.fillStyle = `rgba(${INK.join(",")},${knotAlpha()})`;
        c2.beginPath();
        c2.arc(k.x, k.y, 2, 0, Math.PI * 2);
        c2.fill();
    }
    const knotAlpha = () => phase === "fray"
        ? clamp01(1.25 - (phaseT / THREAD_T.fray) * 1.25)
        : phase === "untie"
            ? clamp01(1 - phaseT / THREAD_T.untie)
            : 1;
    const pinAlpha = () => phase === "cast"
        ? clamp01(phaseT / THREAD_T.cast - 0.7) / 0.3
        : phase === "fray" || phase === "untie"
            ? clamp01(1.25 -
                (phaseT / (phase === "fray" ? THREAD_T.fray : THREAD_T.untie)) *
                    1.25)
            : 1;
    function pieces() {
        const out = [];
        if (wait > 0)
            return out;
        let cur = {
            pts: ([]),
            a: ([]),
        };
        for (let i = 0; i < N; i++) {
            const s = shown(i);
            if (s > 0.02) {
                cur.pts.push(x[i], y[i]);
                cur.a.push(s);
            }
            else if (cur.pts.length) {
                out.push(cur);
                cur = { pts: [], a: [] };
            }
            if (i === cut && cur.pts.length) {
                out.push(cur);
                cur = { pts: [], a: [] };
            }
        }
        if (cur.pts.length)
            out.push(cur);
        return out;
    }
    const handle = {
        item,
        at,
        card,
        get phase() {
            return phase;
        },
        get tension() {
            return tension;
        },
        path() {
            return pieces().flatMap((p) => {
                const q = [];
                for (let i = 0; i < p.pts.length; i += 2)
                    q.push({ x: p.pts[i], y: p.pts[i + 1] });
                return [q];
            });
        },
        check(ok) {
            if (phase !== "hold" && phase !== "cast")
                return;
            if (ok) {
                ring = 600;
                tension = Math.max(tension, 0.85);
                const k = toScene(card, knotL);
                const e = { x: x[N - 1] - k.x, y: y[N - 1] - k.y };
                const d = Math.hypot(e.x, e.y) || 1;
                const nx = -e.y / d;
                const ny = e.x / d;
                for (let i = 1; i < N - 1; i++) {
                    const s = Math.sin((Math.PI * i) / (N - 1)) * 0.035 * H;
                    px[i] = x[i] - nx * s;
                    py[i] = y[i] - ny * s;
                }
            }
            else {
                phase = "strain";
                phaseT = 0;
            }
            calm = false;
            overlay.stir();
        },
        untie() {
            if (phase === "fray" || phase === "untie")
                return;
            phase = "untie";
            phaseT = 0;
            looseEnd = true;
            dropped = true;
            cut = -1;
            floor = ledgeBelow(world, card);
            calm = false;
            overlay.stir();
        },
        drop() {
            item.stay = false;
            item.life = item.t;
            overlay.stir();
        },
        set onGone(fn) {
            onGone = fn;
        },
    };
    return handle;
}
function isAncestor(b, of) {
    for (let q = of.parent; q; q = q.parent)
        if (q === b)
            return true;
    return false;
}
const grow = (r, d) => ({
    x: r.x - d,
    y: r.y - d,
    w: r.w + 2 * d,
    h: r.h + 2 * d,
});
export function segHitsRect(x0, y0, x1, y1, r) {
    let t0 = 0;
    let t1 = 1;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const P = [-dx, dx, -dy, dy];
    const Q = [x0 - r.x, r.x + r.w - x0, y0 - r.y, r.y + r.h - y0];
    for (let i = 0; i < 4; i++) {
        if (P[i] === 0) {
            if (Q[i] < 0)
                return false;
        }
        else {
            const t = Q[i] / P[i];
            if (P[i] < 0) {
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
    }
    return true;
}
function ledgeBelow(world, card) {
    const r = card.rect;
    const bottom = r.y + r.h;
    let next = card.parent
        ? card.parent.rect.y + card.parent.rect.h
        : world.frame.y + world.frame.h;
    for (const b of world.bodies) {
        if (b === card || b.k.fixed || isAncestor(b, card) || b.kind === "panel")
            continue;
        const q = b.rect;
        if (q.x < r.x + r.w && q.x + q.w > r.x && q.y >= bottom - 0.5 && q.y < next)
            next = q.y;
    }
    return bottom + Math.max(1.5, (next - bottom) / 2);
}
