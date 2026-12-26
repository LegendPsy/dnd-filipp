// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/roll-fx/matter.js
import { clamp, part, rnd } from '../live/kit.js';
import { arc, blade, crack, peal, shot, trace, volt, jag } from './draw.js';
const TAU = Math.PI * 2;
const some = (n, dt) => { const v = n * dt; return Math.floor(v) + (Math.random() < v % 1 ? 1 : 0); };
const rim = (d, back = .7) => {
    const a = Math.atan2(-d.vy, -d.vx) + (Math.random() - .5) * TAU * (1 - back * .6), r = d.r * rnd(.55, 1);
    return { x: d.x + Math.cos(a) * r, y: d.y + Math.sin(a) * r, a };
};
export const fan = (dir, spread, v0, v1) => { const a = Math.atan2(dir.y, dir.x) + (Math.random() + Math.random() - 1) * spread, v = rnd(v0, v1); return { x: Math.cos(a) * v, y: Math.sin(a) * v, a }; };
export const patch = (S, m, x, y, r, life, a = .9) => { for (let i = 0; i < 2; i++)
    S.puff(m, x + rnd(-3, 3), y + rnd(-2, 2), 0, 0, r * .8, r * 1.1, life * rnd(.8, 1.1), { lo: true, add: true, spin: 0, a, drag: 0 }); };
export const ICE = ['#f2f9ff', '#a9cdf2', 'rgba(255,255,255,.75)'];
export const STONE = ['#cdbfa9', '#7d7061', ''];
export const GLASS = ['#d9d3e6', '#8b8399', 'rgba(255,255,255,.4)'];
export const ACID = ['#dcf77e', '#8dbb2c'];
export const VENOM = ['#b9d873', '#6d8f36'];
export const WATER = ['#d6f3ff', '#6fb4d4'];
export const MATTER = {
    fire: {
        skin: { a: [.16, .06, .04], b: [1.5, .56, .12], p: 1 }, cool: 760, rgb: '255, 150, 60',
        trail(S, d, dt, pow) {
            for (let i = some(70 * pow, dt); i--;) {
                const p = rim(d);
                S.puff('fire', p.x, p.y, d.vx * .22 + rnd(-24, 24), d.vy * .22 + rnd(-24, 24), d.r * .55, d.r * rnd(.8, 1.25) * pow, rnd(.2, .36), { add: true, lo: Math.random() < .7 });
            }
            for (let i = some(26 * pow, dt); i--;) {
                const p = rim(d);
                S.spark(p.x, p.y, d.vx * .3 + rnd(-70, 70), d.vy * .3 + rnd(-70, 70), 'fire', { life: rnd(.2, .5) });
            }
        },
        hit(S, x, y, k, dir, d, first) {
            const n = first ? 1 : .35;
            S.puff('fire', x, y, dir.x * 40, dir.y * 40, 14, 46 * k ** .5 * n + 12, .22, { add: true });
            for (let i = Math.round(11 * k * n) + 2; i--;) {
                const v = fan(dir, 1.5, 70, 330 * k);
                S.puff('fire', x + v.x * .02, y + v.y * .02, v.x, v.y, rnd(8, 14), rnd(18, 34) * k ** .5, rnd(.26, .52), { add: true, lo: i % 2 === 0, fall: -60 });
            }
            for (let i = Math.round(20 * k * n); i--;) {
                const v = fan(dir, 2, 90, 520 * k);
                S.spark(x, y, v.x, v.y, 'fire', { life: rnd(.3, .8) });
            }
            if (first)
                patch(S, 'fire', x, y, 22 * k ** .5, .8);
        },
    },
    cold: {
        skin: { a: [.86, .94, 1], b: [.35, .5, .75], p: 3, g: .8 }, cool: 520, rgb: '180, 215, 255',
        trail(S, d, dt, pow) {
            for (let i = some(46 * pow, dt); i--;) {
                const p = rim(d);
                S.puff('cold', p.x, p.y, d.vx * .14, d.vy * .14, d.r * .5, d.r * 1.3, rnd(.32, .6), { lo: true, a: .95 });
            }
            for (let i = some(34 * pow, dt); i--;) {
                const p = rim(d);
                S.spark(p.x, p.y, d.vx * .2 + rnd(-30, 30), d.vy * .2 + rnd(-30, 30), 'cold', { len: .004, fall: 160, life: rnd(.3, .6) });
            }
        },
        hit(S, x, y, k, dir, d, first) {
            const n = first ? 1 : .4, r = d ? d.r : 16;
            for (let i = Math.round(12 * k * n) + 2; i--;) {
                const v = fan(dir, 2.2, 60, 300 * k);
                S.shard(x + Math.cos(v.a) * r * .8, y + Math.sin(v.a) * r * .8, v.x, v.y, rnd(2.4, 6.4) * k ** .4, ICE);
            }
            for (let i = Math.round(12 * k * n); i--;) {
                const v = fan(dir, 2.6, 60, 380);
                S.spark(x, y, v.x, v.y, 'cold', { len: .007, r: rnd(.5, 1.1) });
            }
            if (first)
                for (let i = 7; i--;) {
                    const v = fan(dir, 3, 30, 170);
                    S.puff('cold', x + v.x * .1, y + v.y * .1, v.x, v.y, 10, 32 * k ** .5, rnd(.35, .7), { lo: true, a: .9 });
                }
        },
    },
    elec: {
        skin: { a: [.05, .07, .2], b: [.55, .85, 1.7], p: 4 }, cool: 240, rgb: '140, 190, 255',
        trail(S, d, dt, pow) {
            if (Math.random() < 26 * dt * pow) {
                const a = rnd(0, TAU), b = a + rnd(.8, 2.4), far = rnd(1.05, 1.5), pts = jag(d.x + Math.cos(a) * d.r, d.y + Math.sin(a) * d.r, d.x + Math.cos(b) * d.r * far, d.y + Math.sin(b) * d.r * far, d.r * .8, 4), x0 = d.x, y0 = d.y;
                S.run((t) => { if (t > 60)
                    return false; S.hi.save(); S.hi.translate(d.x - x0, d.y - y0); volt(S.hi, pts, .9, 1 - t / 80); S.hi.restore(); return undefined; });
            }
            for (let i = some(16 * pow, dt); i--;) {
                const p = rim(d);
                S.spark(p.x, p.y, rnd(-160, 160), rnd(-160, 160), 'elec', { life: rnd(.08, .2), fall: 0 });
            }
        },
        hit(S, x, y, k, dir, d, first) {
            const n = first ? 4 : 2, w = Math.atan2(dir.y, dir.x);
            for (let i = 0; i < n; i++) {
                const a = w + (i / n) * TAU + rnd(-.5, .5), l = rnd(38, 92) * k ** .6 * (first ? 1 : .6), ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l * .9;
                arc(S, () => [x, y, ex + rnd(-6, 6), ey + rnd(-6, 6)], { ms: rnd(110, 230), w: 1.5 * k ** .5, hi: false, fork: 2 });
            }
            S.run((t) => { if (t > 90)
                return false; S.light(S.lo, x, y, 60 * k ** .5, .7 * (1 - t / 90), '170, 210, 255'); return undefined; });
            for (let i = Math.round(16 * k); i--;) {
                const v = fan(dir, 3.1, 120, 620);
                S.spark(x, y, v.x, v.y, 'elec', { life: rnd(.1, .32), fall: 200 });
            }
        },
    },
    acid: {
        skin: { a: [.42, .62, .1], b: [.42, .6, .1], p: 2, g: .7 }, cool: 900, rgb: '180, 230, 60',
        trail(S, d, dt, pow) { for (let i = some(30 * pow, dt); i--;) {
            const p = rim(d);
            S.dot('d', p.x, p.y, d.vx * .35 + rnd(-30, 30), d.vy * .35 + rnd(-30, 30), { c: ACID, r: rnd(1.1, 2.8), life: rnd(.3, .6), z: 26, vz: rnd(-20, 60), drag: 1, lo: true, hit: hiss(S, 'acid', .5) });
        } },
        hit(S, x, y, k, dir, d, first) {
            for (let i = Math.round((first ? 17 : 6) * k) + 2; i--;) {
                const v = fan(dir, 2.4, 50, 330 * k);
                S.dot('d', x, y, v.x, v.y, { c: ACID, r: rnd(1.3, 4.6) * k ** .4, life: rnd(.55, 1), vz: rnd(120, 420), drag: 1, hit: hiss(S, 'acid', 1) });
            }
            if (first)
                for (let i = 3; i--;) {
                    const v = fan(dir, 3, 10, 60);
                    S.puff('acid', x, y, v.x, v.y - 14, 8, 24, rnd(.4, .6), { lo: true, a: .55 });
                }
        },
    },
    poi: {
        skin: { a: [.34, .44, .14], b: [.2, .3, .05], p: 2, g: .5 }, cool: 900, rgb: '160, 200, 80',
        trail(S, d, dt, pow) { for (let i = some(44 * pow, dt); i--;) {
            const p = rim(d);
            S.puff('poi', p.x, p.y, d.vx * .16 + rnd(-14, 14), d.vy * .16 + rnd(-14, 14), d.r * .5, d.r * 1.5 * pow, rnd(.4, .8), { lo: Math.random() < .75, a: .75 });
        } },
        hit(S, x, y, k, dir, d, first) {
            const n = first ? 13 : 4;
            for (let i = Math.round(n * k) + 1; i--;) {
                const v = fan(dir, 3.1, 50, 210 * k);
                S.puff('poi', x + v.x * .05, y + v.y * .05, v.x, v.y, 10, rnd(26, 46) * k ** .5, rnd(.7, 1.25), { lo: i % 4 > 0, a: .8, drag: 3.6 });
            }
            for (let i = Math.round(6 * k * (first ? 1 : .4)); i--;) {
                const v = fan(dir, 2.6, 40, 200);
                S.dot('d', x, y, v.x, v.y, { c: VENOM, r: rnd(1, 2.6), life: rnd(.5, .8), vz: rnd(100, 300) });
            }
        },
    },
    snd: {
        skin: { a: [.62, .68, .78], b: [.2, .26, .36], p: 5, k: .7, g: .4 }, cool: 300, rgb: '210, 224, 244',
        trail(S, d, dt, pow) {
            const v = Math.hypot(d.vx, d.vy);
            if (v < 200)
                return;
            for (let i = some(30 * pow, dt); i--;) {
                const s = (Math.random() < .5 ? -1 : 1), nx = -d.vy / v, ny = d.vx / v, x = d.x + nx * s * d.r - (d.vx / v) * d.r * .6, y = d.y + ny * s * d.r - (d.vy / v) * d.r * .6;
                S.spark(x, y, nx * s * 150 + d.vx * .3, ny * s * 150 + d.vy * .3, 'snd', { life: .16, fall: 0, r: .5, len: .05, a: .5 });
            }
        },
        hit(S, x, y, k, dir, d, first) {
            var _a, _b;
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .5 * k * (first ? 1 : .4));
            peal(S, x, y, { R: (first ? 78 : 40) * k ** .6, k: first ? k : .5 * k, n: first ? 3 : 1 });
            const waves = first ? 3 : 1;
            for (let w = 0; w < waves; w++)
                S.when(w * 75, () => {
                    S.hop(x, y, (1.15 - w * .3) * k);
                    for (let i = Math.round((26 - w * 6) * k); i--;) {
                        const a = rnd(0, TAU), r = 14 + w * 26 + rnd(-5, 5), v = rnd(150, 260) * k;
                        S.spark(x + Math.cos(a) * r, y + Math.sin(a) * r * .92, Math.cos(a) * v, Math.sin(a) * v, 'snd', { vz: rnd(120, 340), r: rnd(.5, 1.3), len: .008, life: rnd(.25, .5), fall: 0, drag: 3 });
                    }
                });
        },
    },
    force: {
        skin: { a: [.2, .16, .5], b: [.6, .5, 1.5], p: 5 }, cool: 420, rgb: '160, 145, 255',
        trail(S, d, dt, pow) { for (let i = some(46 * pow, dt); i--;) {
            const p = rim(d, .95);
            S.spark(p.x, p.y, d.vx * .5, d.vy * .5, 'force', { life: rnd(.12, .26), fall: 0, r: rnd(.6, 1.7), len: .035, lo: true, drag: 4 });
        } },
        hit(S, x, y, k, dir, d, first) {
            var _a, _b;
            S.puff('force', x, y, 0, 0, 10, 34 * k ** .5, .16, { add: true, spin: 0 });
            for (let i = Math.round((first ? 18 : 6) * k); i--;) {
                const v = fan(dir, 3.1, 260, 760 * k);
                S.spark(x + v.x * .012, y + v.y * .012, v.x, v.y, 'force', { life: rnd(.12, .3), fall: 0, r: rnd(.7, 2), len: .028, drag: 6 });
            }
            if (first)
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .22 * k);
        },
    },
    necro: {
        skin: { a: [.13, .1, .17], b: [.36, .26, .5], p: 2, g: .6 }, cool: 900, rgb: '160, 140, 190',
        trail(S, d, dt, pow) { for (let i = some(40 * pow, dt); i--;) {
            const a = rnd(0, TAU), r = d.r * rnd(1.5, 2.6);
            S.puff('necro', d.x + Math.cos(a) * r, d.y + Math.sin(a) * r, d.vx * .8 - Math.cos(a) * 90, d.vy * .8 - Math.sin(a) * 90, d.r * .6, d.r * .2, rnd(.22, .4), { lo: true, a: .7, to: { x: d.x + d.vx * .1, y: d.y + d.vy * .1, k: 60 } });
        } },
        hit(S, x, y, k, dir, d, first) {
            if (!first)
                return;
            const c = d || { x, y, r: 18 };
            for (let i = Math.round(20 * k); i--;) {
                const a = rnd(0, TAU), r = rnd(40, 92) * k ** .5, p = S.puff('necro', x + Math.cos(a) * r, y + Math.sin(a) * r, -Math.sin(a) * 60, Math.cos(a) * 60, rnd(13, 22), 5, rnd(.34, .72), { lo: true, a: .85, drag: 2 });
                p.to = { x: c.x, y: c.y, k: 95 };
                S.run(() => { if (!p.to || p.t >= p.life)
                    return false; p.to.x = c.x; p.to.y = c.y; return undefined; });
                if (i % 2) {
                    const s = S.spark(x + Math.cos(a) * r * 1.1, y + Math.sin(a) * r * 1.1, 0, 0, 'necro', { life: rnd(.3, .6), fall: 0, drag: 1.5, len: .03, lo: true });
                    s.to = p.to;
                }
            }
        },
    },
    rad: {
        skin: { a: [.98, .86, .56], b: [.75, .6, .3], p: 5 }, cool: 520, rgb: '255, 226, 150',
        trail(S, d, dt, pow) { for (let i = some(34 * pow, dt); i--;) {
            const p = rim(d);
            S.spark(p.x, p.y, d.vx * .25 + rnd(-20, 20), d.vy * .25 + rnd(-20, 20), 'rad', { life: rnd(.2, .5), fall: 0, len: .02 });
        } },
        hit(S, x, y, k, dir, d, first) {
            const n = first ? 1 : .5, R = 74 * k ** .5 * n;
            const beams = Array.from({ length: first ? 9 : 5 }, () => ({ a: rnd(0, TAU), l: rnd(.55, 1.25), w: rnd(.05, .12) }));
            S.run((t) => {
                if (t > 300)
                    return false;
                const q = t / 300, a = q < .12 ? q / .12 : (1 - part(q, .12, 1)) ** 1.6, g = S.hi;
                g.globalCompositeOperation = 'lighter';
                S.light(g, x, y, R * (.7 + .5 * q), a * .95, '255, 224, 150');
                for (const b of beams) {
                    const l = R * b.l * (q < .2 ? q / .2 : 1), s = b.w * (1 - q), gr = g.createLinearGradient(x, y, x + Math.cos(b.a) * l, y + Math.sin(b.a) * l);
                    gr.addColorStop(0, `rgba(255, 246, 212, ${a})`);
                    gr.addColorStop(1, 'rgba(255, 190, 70, 0)');
                    g.fillStyle = gr;
                    g.beginPath();
                    g.moveTo(x, y);
                    g.lineTo(x + Math.cos(b.a - s) * l, y + Math.sin(b.a - s) * l);
                    g.lineTo(x + Math.cos(b.a + s) * l, y + Math.sin(b.a + s) * l);
                    g.closePath();
                    g.fill();
                }
                g.globalCompositeOperation = 'source-over';
                return undefined;
            });
        },
    },
    psy: {
        skin: { a: [.5, .14, .42], b: [.9, .25, .7], p: 4, k: .7, g: .6 }, cool: 700, rgb: '255, 130, 214',
        trail(S, d, dt) { ghosts(S, d, dt); },
        hit(S, x, y, k, dir, d, first) {
            if (!d || !first)
                return;
            const a0 = rnd(0, TAU), im = shot(S, d, '255, 110, 205', .5);
            if (!im)
                return;
            S.run((t) => {
                if (t > 620)
                    return false;
                const q = t / 620, far = Math.sin(Math.PI * Math.min(1, q * 1.12)) * 40 * k ** .5 * (1 + .3 * Math.sin(t * .05)), g = S.hi;
                g.globalCompositeOperation = 'lighter';
                g.globalAlpha = .62 * (1 - q * .55);
                for (let i = 0; i < 3; i++) {
                    const a = a0 + i * (TAU / 3) + q * 1.7;
                    g.drawImage(im.c, d.x + Math.cos(a) * far - im.R, d.y + Math.sin(a) * far * .8 - im.R, im.R * 2, im.R * 2);
                }
                g.globalAlpha = 1;
                g.globalCompositeOperation = 'source-over';
                return undefined;
            });
        },
    },
    heal: {
        skin: { a: [.98, .8, .68], b: [.7, .42, .28], p: 5, k: .8, g: .7 }, cool: 900, rgb: '255, 206, 170',
        trail(S, d, dt, pow) { for (let i = some(30 * pow, dt); i--;) {
            const p = rim(d);
            S.spark(p.x, p.y, d.vx * .2 + rnd(-20, 20), d.vy * .2 + rnd(-20, 20), 'heal', { life: rnd(.3, .6), fall: 0, len: .012 });
        } },
        hit(S, x, y, k, dir, d, first) {
            if (!first)
                return;
            const c = d || { x, y, r: 18 };
            for (let i = Math.round(26 * k); i--;) {
                const a = rnd(0, TAU), r = rnd(34, 100), p = S.spark(x + Math.cos(a) * r, y + Math.sin(a) * r, -Math.sin(a) * 120, Math.cos(a) * 120, 'heal', { life: rnd(.4, .85), fall: 0, drag: 3, len: .02, r: rnd(.5, 1.3) });
                p.to = { x: c.x, y: c.y, k: 54 };
                S.run(() => { if (!p.to || p.t >= p.life)
                    return false; p.to.x = c.x; p.to.y = c.y; if (Math.hypot(p.x - c.x, p.y - c.y) < c.r * .7)
                    p.t = p.life; return undefined; });
            }
            S.run((t) => { if (t > 700)
                return false; const q = t / 700; S.light(S.lo, c.x, c.y, c.r * 3.2, .5 * Math.sin(Math.PI * q) ** 1.2, '255, 200, 160'); return undefined; });
        },
    },
    water: {
        skin: { a: [.36, .62, .74], b: [.2, .4, .5], p: 2, g: .4 }, cool: 700, rgb: '150, 210, 235',
        trail(S, d, dt, pow) { for (let i = some(40 * pow, dt); i--;) {
            const p = rim(d);
            S.dot('d', p.x, p.y, d.vx * .4 + rnd(-30, 30), d.vy * .4 + rnd(-30, 30), { c: WATER, r: rnd(.9, 2.6), life: rnd(.25, .5), z: 24, vz: rnd(-20, 80), lo: true });
        } },
        hit(S, x, y, k, dir, d, first) {
            for (let i = Math.round((first ? 24 : 8) * k) + 2; i--;) {
                const v = fan(dir, 2.6, 70, 380 * k);
                S.dot('d', x, y, v.x, v.y, { c: WATER, r: rnd(1, 4) * k ** .4, life: rnd(.4, .8), vz: rnd(140, 460) });
            }
            if (first)
                for (let i = 5; i--;) {
                    const v = fan(dir, 3, 40, 160);
                    S.puff('water', x, y, v.x, v.y, 10, 32, rnd(.25, .45), { lo: true, a: .6 });
                }
        },
    },
    slash: {
        rgb: '255, 246, 224',
        trail: steel,
        hit(S, x, y, k, dir, d, first) { if (first)
            cut(S, x, y, k, Math.atan2(dir.y, dir.x)); },
    },
    pierce: {
        rgb: '255, 246, 224',
        trail: steel,
        hit(S, x, y, k, dir, d, first) {
            if (!first)
                return;
            const a = Math.atan2(dir.y, dir.x), L = 130 * k ** .5;
            S.run((t) => {
                if (t > 210)
                    return false;
                const go = t < 45 ? t / 45 : 1, back = part(t, 80, 210), q1 = go, q0 = Math.max(0, go - .8 + back * .8), at = (q) => ([x - Math.cos(a) * L * (1 - q), y - Math.sin(a) * L * (1 - q)]);
                S.hi.globalAlpha = 1 - back;
                blade(S.hi, at, q0, q1, 7 * k ** .5, '#fff6e2');
                S.hi.globalAlpha = 1;
                return undefined;
            });
            S.when(45, () => {
                hole(S, x, y, 3.6 * k ** .5);
                crack(S, x, y, { n: 6, len: 20 * k ** .5, ms: 560, w: 1.1 });
                for (let i = Math.round(15 * k); i--;) {
                    const v = fan({ x: -dir.x, y: -dir.y }, .8, 80, 420);
                    S.spark(x, y, v.x, v.y, 'steel', { life: rnd(.2, .5) });
                }
                for (let i = Math.round(5 * k); i--;) {
                    const v = fan({ x: -dir.x, y: -dir.y }, 1, 50, 200);
                    S.shard(x, y, v.x, v.y, rnd(1.4, 3), GLASS);
                }
            });
        },
    },
    blunt: {
        rgb: '236, 226, 206',
        hit(S, x, y, k, dir, d, first) {
            var _a, _b;
            if (!first) {
                S.hop(x, y, .4 * k);
                return;
            }
            crack(S, x, y, { n: 6, len: 60 * k ** .6, ms: 760, w: 1.6 });
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .75 * k);
            S.hop(x, y, 1.5 * k);
            for (let i = Math.round(10 * k) + 2; i--;) {
                const v = fan(dir, 2.6, 60, 260 * k);
                S.shard(x, y, v.x, v.y, rnd(2, 5), GLASS, { vz: rnd(200, 520) });
            }
            for (let i = Math.round(9 * k); i--;) {
                const v = fan(dir, 3.1, 50, 190 * k);
                S.puff('dust', x + v.x * .06, y + v.y * .06, v.x, v.y, 9, rnd(20, 36), rnd(.4, .75), { lo: true, a: .75 });
            }
        },
    },
};
MATTER.weapon = MATTER.slash;
function hiss(S, m, k) { let n = 0; return (p) => { if (n++ || Math.random() > k)
    return; S.puff(m, p.x, p.y, rnd(-8, 8), rnd(-30, -12), 3, rnd(8, 13), rnd(.3, .5), { a: .6, lo: true }); }; }
function steel(S, d) {
    if (d.trail.length < 4 || Math.hypot(d.vx, d.vy) < 260 || d.hits)
        return;
    const tr = d.trail, n = tr.length - 1, at = (q) => { const f = clamp(q) * n, i = Math.min(n - 1, Math.floor(f)), u = f - i; return ([tr[i][0] + (tr[i + 1][0] - tr[i][0]) * u, tr[i][1] + (tr[i + 1][1] - tr[i][1]) * u]); };
    for (let i = 0; i < 6; i++)
        blade(S.lo, (q) => at(.34 + (.63 * (i + q)) / 6), -.12, 1.12, d.r * (.04 + .035 * i), `rgba(255, 246, 226, ${.05 + .075 * i})`);
}
export function hole(S, x, y, r) {
    S.run((t) => {
        if (t > 560)
            return false;
        const s = r * (1 - part(t, 260, 560) ** 2), g = S.lo;
        g.fillStyle = 'rgba(8, 5, 12, .9)';
        g.beginPath();
        g.ellipse(x, y, s, s * .86, 0, 0, 6.3);
        g.fill();
        g.strokeStyle = 'rgba(255, 246, 226, .8)';
        g.lineWidth = .9;
        g.beginPath();
        g.arc(x, y, s, .3, 2.6);
        g.stroke();
        return undefined;
    });
}
export function cut(S, x, y, k, a, { len = 150, bend = .22, hot = '255, 170, 80', ramp = 'steel', w = 11 } = {}) {
    const L = len * k ** .5, nx = -Math.sin(a), ny = Math.cos(a), b = bend * L * (Math.random() < .5 ? -1 : 1);
    const at = (q) => ([x + Math.cos(a) * L * (q - .5) + nx * b * (4 * q * (1 - q) - 1), y + Math.sin(a) * L * (q - .5) + ny * b * (4 * q * (1 - q) - 1)]);
    let thrown = 0;
    S.run((t, dt) => {
        if (t > 680)
            return false;
        const q = clamp(t / 85), g = S.lo;
        const open = part(t, 0, 85), heal = part(t, 260, 680) ** 1.5, q0 = heal * .5, q1 = Math.min(open, 1 - heal * .5);
        if (q1 > q0) {
            const pts = Array.from({ length: 16 }, (_, i) => at(q0 + (q1 - q0) * (i / 15)));
            g.lineCap = 'round';
            trace(g, pts);
            g.strokeStyle = 'rgba(6, 4, 10, .8)';
            g.lineWidth = 3.2 * (1 - heal * .6);
            g.stroke();
            g.save();
            g.translate(nx * -1.5, ny * -1.5 - .4);
            trace(g, pts);
            g.strokeStyle = 'rgba(255, 248, 230, .85)';
            g.lineWidth = 1.1;
            g.stroke();
            g.restore();
            const h = 1 - part(t, 60, 420);
            if (h > 0) {
                g.globalCompositeOperation = 'lighter';
                trace(g, pts);
                g.strokeStyle = `rgba(${hot}, ${h * .55})`;
                g.lineWidth = 5;
                g.stroke();
                g.globalCompositeOperation = 'source-over';
            }
        }
        if (t < 190) {
            const tail = part(t, 40, 190);
            S.hi.globalAlpha = 1 - tail ** 2;
            blade(S.hi, at, clamp(q - .7 + tail * .7, 0, q), q, w * k ** .5 * (1 - tail * .7), '#fffaf0');
            S.hi.globalAlpha = 1;
        }
        if (q < 1) {
            thrown += 260 * dt * k;
            while (thrown > 1) {
                thrown--;
                const [px, py] = at(rnd(Math.max(0, q - .25), q));
                const v = fan({ x: Math.cos(a), y: Math.sin(a) }, .7, 160, 620);
                S.spark(px, py, v.x, v.y, ramp, { life: rnd(.2, .55) });
            }
        }
        return undefined;
    });
}
function ghosts(S, d, dt) {
    d.gh = (d.gh || []).filter((x) => (x.t += dt) < .24);
    if (Math.hypot(d.vx, d.vy) > 120 && (!d.gh.length || Math.hypot(d.gh[d.gh.length - 1].x - d.x, d.gh[d.gh.length - 1].y - d.y) > d.r * 1.9)) {
        const im = shot(S, d, '255, 110, 205', .5);
        if (im)
            d.gh.push({ im, x: d.x, y: d.y, t: 0 });
    }
    const g = S.lo;
    for (const x of d.gh) {
        const q = x.t / .24;
        g.globalAlpha = .5 * (1 - q) ** 1.4;
        g.drawImage(x.im.c, x.x + Math.sin(q * 5 + x.x) * 7 - x.im.R, x.y - x.im.R, x.im.R * 2, x.im.R * 2);
    }
    g.globalAlpha = 1;
}
