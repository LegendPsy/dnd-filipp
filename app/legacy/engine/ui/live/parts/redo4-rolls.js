// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/redo4-rolls.js
import { clamp, inn, mix, out, part, rnd } from '../kit.js';
import { mid } from '../../roll-fx/forms.js';
import { MATTER } from '../../roll-fx/matter.js';
import { put } from '../lens.js';
import { ready } from './redo3-lens.js';
import { COMET, GLASS } from './redo4-lens.js';
const TAU = Math.PI * 2, size = (S) => clamp(S.w / 400, .8, 1.5);
export const unseen = (o) => {
    const { S } = o, k = size(S), cube = (S.lo.canvas.nextElementSibling), B = new Float32Array(48);
    let hit = -1, last = -200;
    ready(GLASS);
    const show = () => { if (cube) {
        cube.style.transition = 'opacity 110ms';
        cube.style.opacity = '';
    } };
    if (cube) {
        cube.style.transition = '';
        cube.style.opacity = '0';
    }
    setTimeout(show, 2600);
    S.after((lo, hi, t) => {
        const live = o.dice.filter((d) => d.at > 0).slice(0, 12);
        if (t > 4600) {
            show();
            return false;
        }
        if (hit < 0 && o.dice.some((d) => d.hits > 0)) {
            hit = t;
            show();
            const p = mid(live);
            S.hop(p.x, p.y, 1.1);
            for (const d of live)
                for (let i = Math.max(4, 14 - live.length); i--;) {
                    const a = rnd(0, TAU), v = rnd(90, 330) * k;
                    S.shard(d.x + Math.cos(a) * d.r, d.y + Math.sin(a) * d.r, Math.cos(a) * v, Math.sin(a) * v, rnd(2.5, 6.5) * k, ['#ffffff', '#cfdcff', '#8fa6e0'], { vz: rnd(120, 360), life: rnd(.35, .7) });
                }
        }
        if (hit < 0)
            for (const g of [lo, hi]) {
                g.save();
                g.setTransform(1, 0, 0, 1, 0, 0);
                g.clearRect(0, 0, g.canvas.width, g.canvas.height);
                g.restore();
            }
        const al = hit < 0 ? part(t, 0, 90) : 1 - part(t, hit, hit + 150);
        if (al <= 0)
            return false;
        if (!live.length)
            return undefined;
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        B.fill(0);
        for (const d of live) {
            x0 = Math.min(x0, d.x - d.r);
            y0 = Math.min(y0, d.y - d.r);
            x1 = Math.max(x1, d.x + d.r);
            y1 = Math.max(y1, d.y + d.r);
        }
        x0 -= 20;
        y0 -= 20;
        const w = x1 + 20 - x0, h = y1 + 20 - y0;
        live.forEach((d, i) => B.set([d.x - x0, d.y - y0, d.r * 1.04 * (hit < 0 ? 1 : 1 + .5 * part(t, hit, hit + 150)), t / 190 + i * 1.7], i * 4));
        hi.save();
        hi.globalCompositeOperation = 'lighter';
        put(hi, GLASS, x0, y0, w, h, Math.min(1.6, Math.sqrt(240000 / (w * h))), { B, t: t / 1000, BR: 0, AL: al });
        hi.restore();
        if (hit < 0 && t - last > 85) {
            last = t;
            const p = mid(live);
            S.hop(p.x, p.y, .34);
        }
        return undefined;
    });
};
export const forked = (o) => {
    const { S } = o, k = size(S), kind = MATTER[o.m] ? o.m : MATTER[o.was] ? o.was : '', M = MATTER[kind], rgb = String((M === null || M === void 0 ? void 0 : M.rgb) || '196, 160, 255').split(',').map((x) => +x / 255), FLY = 520, two = [-1, 1].map((m) => ({ m, x: 0, y: 0, vx: 0, vy: -1, done: false, seed: 3 + m * 2 }));
    let hit = -1, hx = 0, hy = 0, seen = 0;
    ready(COMET);
    const draw = (g, c, r, L, pw, t) => {
        const v = Math.hypot(c.vx, c.vy) || 1, a = L * 2 + r * 7;
        g.save();
        g.globalCompositeOperation = 'lighter';
        put(g, COMET, c.x - a / 2, c.y - a / 2, a, a, Math.min(1.5, 260 / a), { C: [a / 2, a / 2], V: [c.vx / v, c.vy / v], COL: rgb, r, LEN: L, PW: pw, t: t / 1000, S: c.seed });
        g.restore();
    };
    S.after((lo, hi, t, dt) => {
        var _a, _b;
        if (t > 5000)
            return false;
        const live = o.dice.filter((d) => d.at > 0);
        if (!live.length)
            return undefined;
        if (!seen)
            seen = t;
        const move = (c, x, y) => { if (c.x || c.y) {
            c.vx = mix(c.vx, (x - c.x) / Math.max(.004, dt), .45);
            c.vy = mix(c.vy, (y - c.y) / Math.max(.004, dt), .45);
        } c.x = x; c.y = y; };
        if (hit < 0) {
            const p = mid(live), d = live[0], v = Math.hypot(d.vx, d.vy) || 1, nx = -d.vy / v, ny = d.vx / v, R = (p.r + 13 * k) * part(t, seen, seen + 160), ph = t / 78;
            for (const c of two) {
                move(c, p.x + nx * Math.sin(ph) * R * c.m, p.y + ny * Math.sin(ph) * R * c.m);
                draw(Math.cos(ph) * c.m > 0 ? hi : lo, c, 8.5 * k, 84 * k * part(t, seen, seen + 240), part(t, seen + 30, seen + 200), t);
            }
            const f = o.dice.find((q) => q.hits > 0);
            if (f) {
                hit = t;
                hx = f.x;
                hy = f.y;
            }
            return undefined;
        }
        let more = false;
        const D = Math.min(S.w * .36, 230 * k);
        for (const c of two) {
            if (c.done)
                continue;
            more = true;
            const at = hit + (c.m > 0 ? 90 : 0), q = part(t, at, at + FLY), e = inn(q, 1.25), tx = clamp(hx + c.m * D, 36 * k, S.w - 36 * k), ty = Math.max(54 * k, hy - 92 * k), mx = hx + c.m * D * .42, my = Math.max(30 * k, hy - 150 * k), x = (1 - e) ** 2 * hx + 2 * (1 - e) * e * mx + e * e * tx, y = (1 - e) ** 2 * hy + 2 * (1 - e) * e * my + e * e * ty;
            move(c, x, y);
            S.light(lo, x, y, 74 * k, .3, rgb.map((n) => Math.round(n * 255)).join(', '));
            if (q < 1) {
                draw(hi, c, mix(8.5, 12, out(q)) * k, 100 * k, 1, t);
                continue;
            }
            c.done = true;
            const v = Math.hypot(c.vx, c.vy) || 1;
            if (M === null || M === void 0 ? void 0 : M.hit)
                M.hit(S, tx, ty, .95, { x: c.vx / v, y: c.vy / v }, null, true);
            S.hop(tx, ty, 1.5);
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .55);
            for (let i = 16; i--;) {
                const a = rnd(0, TAU), z = rnd(80, 300) * k;
                S.spark(tx, ty, Math.cos(a) * z, Math.sin(a) * z, ['fire', 'elec', 'cold'].includes(kind) ? kind : 'pink', { life: rnd(.25, .55) });
            }
        }
        return more;
    });
};
