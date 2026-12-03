// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/body/gl/land/index.js
import { LAND_FIRE } from './fire.js';
import { LAND_COLD } from './cold.js';
import { LAND_ELEC } from './elec.js';
import { LAND_SOUND } from './sound.js';
import { LAND_ACID } from './acid.js';
import { LAND_POISON } from './poison.js';
import { LAND_FORCE, LAND_FORCE_MATS } from './force.js';
import { LAND_PIERCE } from './pierce.js';
import { LAND_SLASH } from './slash.js';
import { bit, fly, rgba } from './kit.js';
import { TAU } from '../kit.js';
export const LAND = ({
    pierce: 'landPierce',
    slash: 'landSlash',
    fire: 'landFire',
    cold: 'landCold',
    elec: 'landElec',
    snd: 'landSnd',
    acid: 'landAcid',
    poi: 'landPoi',
    force: 'landForce',
});
export const LAND_MATS = { ...LAND_FORCE_MATS };
export const LAND_GL = { ...LAND_FIRE, ...LAND_COLD, ...LAND_ELEC, ...LAND_SOUND, ...LAND_ACID, ...LAND_POISON, ...LAND_FORCE, ...LAND_PIERCE, ...LAND_SLASH };
const FALLBACK = {
    life: 1200,
    init(it, env) {
        const { x, y, first } = it.o;
        const rnd = it.rand;
        const bits = [];
        const n = Math.round((first ? 8 : 2) * (env.low ? 0.5 : 1));
        for (let i = 0; i < n; i++)
            bits.push({ ...bit(rnd, { x, y }, rnd() * TAU, 40 + 80 * rnd(), 50 + 80 * rnd()), sz: 0.7 + 0.8 * rnd() });
        it.life = first ? 1200 : 700;
        it.data = { bits };
    },
    draw(ctx, it, env) {
        const { K, x, y, s, r } = it.o;
        const k = env.still ? 0.3 : it.t / it.life;
        const a = Math.pow(1 - k, 1.4) * Math.min(1, s);
        ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(x, y, 0, x, y, r * Math.min(1, s));
        g.addColorStop(0, rgba(K.glow, 0.3 * a));
        g.addColorStop(1, rgba(K.glow, 0));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r * Math.min(1, s), 0, TAU);
        ctx.fill();
        ctx.fillStyle = rgba(K.core, a);
        for (const b of it.data.bits) {
            const p = fly(b, env.still ? 300 : it.t);
            ctx.beginPath();
            ctx.arc(p.sx, p.sy, b.sz, 0, TAU);
            ctx.fill();
        }
    },
};
export const LAND_2D = (Object.fromEntries(Object.values(LAND).map((n) => [n, FALLBACK])));
