// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/gl/land/poison.js
import { clamp01, ease, TAU } from '../kit.js';
import { fly, fade, dieNow, shed } from './kit.js';
import { TILT } from '../../dice/draw.js';
const WHITE = [255, 255, 255];
export const LAND_POISON = {
    landPoi: {
        init(it) {
            const { x, y, first } = it.o;
            const rnd = it.rand;
            const at = { x, y };
            const n = first ? 6 : 1;
            const drops = [];
            for (let i = 0; i < n; i++) {
                const rim = [];
                for (let j = 0; j < 12; j++)
                    rim.push(0.75 + 0.45 * rnd());
                drops.push({ a: Math.PI * (0.15 + 0.7 * rnd()), q: 0.5 + 0.5 * rnd(), d: i === 0 ? 0 : rnd() * 160, sp: 25 + 50 * rnd(), dirA: rnd() * TAU, up: 10 + 30 * rnd(), from: (null), sz: (first ? 4.5 : 2.5) + 2.5 * rnd(), rim, rot: rnd() * TAU, lf: 0.7 + 0.3 * rnd() });
            }
            const puffs = [];
            for (let i = 0; i < (first ? 5 : 0); i++)
                puffs.push({ a: rnd() * TAU, v: 14 + 18 * rnd(), R: 10 + 8 * rnd() });
            it.life = first ? 2400 : 1100;
            it.data.gl = { at, drops, puffs };
        },
        draw(g, it, env) {
            const { K, s, r, die } = it.o;
            const { at, drops, puffs } = it.data.gl;
            const t = env.still ? it.life * 0.3 : it.t;
            const k = t / it.life;
            const A = Math.min(1, s);
            g.add();
            const ha = fade(k, 0.15) * A * clamp01(t / 160);
            for (const p of puffs) {
                const u = ease(k);
                const px = at.x + Math.cos(p.a) * p.v * u * 2.2;
                const py = at.y + Math.sin(p.a) * p.v * u * 0.9 - 4;
                const R = (p.R + r * 0.6) * (0.7 + 0.9 * u);
                g.disc(px, py, R, K.glow, 0.13 * ha, 0, R * 0.42);
            }
            const pos = die && !env.still ? dieNow(die, TILT) : null;
            for (const d of drops) {
                if (t < d.d)
                    continue;
                if (!d.from)
                    d.from = shed(pos !== null && pos !== void 0 ? pos : { gx: at.x, gy: at.y, sy: at.y }, r, d, { drag: 4, bounce: 0 });
                const kk = k / d.lf;
                if (kk >= 1)
                    continue;
                const p = fly(d.from, t);
                const life = Math.pow(1 - kk, 1.3) * A;
                if (p.down < 0) {
                    g.disc(p.sx, p.sy, d.sz * 0.7, K.core, 0.9 * life, 0.5, d.sz);
                    continue;
                }
                const sp = ease(clamp01(p.down / 260));
                const R = d.sz * (0.7 + 0.8 * sp);
                const rim = [];
                for (let j = 0; j < d.rim.length; j++) {
                    const a = d.rot + (j / d.rim.length) * TAU;
                    rim.push(p.sx + Math.cos(a) * R * d.rim[j] * 1.25, p.sy + Math.sin(a) * R * d.rim[j] * 0.7);
                }
                g.fan(p.sx, p.sy, rim, (u) => [u < 0.8 ? K.core : K.glow, (0.42 - 0.12 * u) * life], [0.8, 1]);
                g.disc(p.sx - R * 0.35, p.sy - R * 0.2, R * 0.28, WHITE, 0.55 * life, 0.5, R * 0.16);
            }
        },
    },
};
