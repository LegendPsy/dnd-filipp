// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/gl/land/slash.js
import { clamp01, ease, TAU } from '../kit.js';
import { bit, fly, fade } from './kit.js';
const WHITE = [255, 255, 255];
const RIDE = 220;
export const LAND_SLASH = {
    landSlash: {
        init(it) {
            var _a, _b, _c;
            const { x, y, s, r, first, dir } = it.o;
            const rnd = it.rand;
            const end = (_a = it.o.end) !== null && _a !== void 0 ? _a : { x: x + ((_b = dir === null || dir === void 0 ? void 0 : dir.x) !== null && _b !== void 0 ? _b : 1) * r, y: y + ((_c = dir === null || dir === void 0 ? void 0 : dir.y) !== null && _c !== void 0 ? _c : 0) * r };
            const a = Math.atan2(end.y - y, end.x - x);
            const len = Math.hypot(end.x - x, end.y - y);
            const sparks = [];
            for (let i = 0; i < (first ? 14 : 3); i++) {
                const u = rnd();
                const back = a + Math.PI + (rnd() - 0.5) * 1.8;
                sparks.push({ u, ...bit(rnd, { x: x + Math.cos(a) * len * u, y: y + Math.sin(a) * len * u }, back, 80 + 140 * rnd(), 40 + 90 * rnd(), { bounce: 0.4, drag: 3, d: u * RIDE }), lf: 0.25 + 0.3 * rnd() });
            }
            it.life = first ? 1300 : 700;
            it.data.gl = { a, len: first ? len : r * 0.6 * (0.6 + s), sparks, curl: { x: x + Math.cos(a) * len, y: y + Math.sin(a) * len, side: rnd() < 0.5 ? -1 : 1 } };
        },
        draw(g, it, env) {
            const { K, s, x, y, first } = it.o;
            const { a, len, sparks, curl } = it.data.gl;
            const t = env.still ? it.life * 0.3 : it.t;
            const k = t / it.life;
            const A = Math.min(1, s);
            g.add();
            if (!first) {
                const fa = fade(k, 0.2) * A;
                const l = len * (env.still ? 1 : ease(clamp01(t / 120)));
                g.line([x, y, x + Math.cos(a) * l, y + Math.sin(a) * l], [0.3, 1.1], K.core, [0.4 * fa, 0.9 * fa], 0.2);
                g.line([x, y, x + Math.cos(a) * l, y + Math.sin(a) * l], 3, K.glow, 0.2 * fa, 1);
            }
            else {
                if (!env.still && t < 160) {
                    const u = t / 160;
                    g.disc(x, y, 5 + 6 * u, WHITE, 0.6 * Math.pow(1 - u, 2) * A, 0);
                }
                const cu = env.still ? 1 : ease(clamp01((t - RIDE * 0.8) / 160));
                if (cu > 0) {
                    const fa = fade(k, 0.35) * A;
                    const pts = [];
                    const R0 = 4.5;
                    for (let i = 0; i <= 14; i++) {
                        const q = (i / 14) * cu;
                        const ang = a + Math.PI / 2 * curl.side + q * 5.2 * curl.side;
                        const rr = R0 * (1 - q * 0.55);
                        pts.push(curl.x + Math.cos(a) * q * 4 + Math.cos(ang) * rr - Math.cos(a + (Math.PI / 2) * curl.side) * R0, curl.y + Math.sin(a) * q * 4 + Math.sin(ang) * rr - Math.sin(a + (Math.PI / 2) * curl.side) * R0);
                    }
                    g.line(pts, 0.8, K.core, 0.8 * fa, 0.2);
                    g.line(pts, 2.6, K.glow, 0.22 * fa, 1);
                }
            }
            for (const sp of sparks) {
                const tt = t - sp.d;
                if (tt < 0)
                    continue;
                const kk = tt / (it.life * sp.lf);
                if (kk >= 1)
                    continue;
                const p = fly(sp, t);
                const q = fly(sp, Math.max(sp.d, t - 22));
                const fa = Math.pow(1 - kk, 1.2) * A;
                g.line([q.sx, q.sy, p.sx, p.sy], [0.1, 1], K.core, [0, 0.95 * fa], 0.3);
                g.disc(p.sx, p.sy, 2.2, K.glow, 0.35 * fa, 0);
            }
        },
    },
};
