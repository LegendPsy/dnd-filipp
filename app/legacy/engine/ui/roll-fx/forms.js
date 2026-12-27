// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/roll-fx/forms.js
import { clamp, inn, mix, out, part, rnd } from '../live/kit.js';
import { arc, blade, crack, jag, limb, peal, ray, trace, volt } from './draw.js';
import { ACID, cut, fan, GLASS, hole, ICE, MATTER, patch, STONE, VENOM, WATER } from './matter.js';
import { puff } from './tex.js';
const TAU = Math.PI * 2;
export const mid = (l) => { let x = 0, y = 0, r = 0; for (const d of l) {
    x += d.x;
    y += d.y;
    r += d.r;
} const n = l.length || 1; return { x: x / n, y: y / n, r: r / n }; };
export function carry(c, { trail = 1, hit = 1 } = {}) {
    const M = MATTER[c.m];
    if (M.trail && trail)
        c.S.run((_, dt) => { var _a; let fly = false; for (const d of c.dice)
            if (!d.hits && (d.die.state === 'fly' || d.die.state === 'wait')) {
                fly = true;
                if (d.at > 1)
                    (_a = M.trail) === null || _a === void 0 ? void 0 : _a.call(M, c.S, d, dt, c.pow * trail);
            } return fly; });
    c.each.push((x, y, k, dir, d, _first, mark) => { if (hit)
        M.hit(c.S, x, y, k * c.pow * hit, dir, d, mark); });
}
export const eta = (c) => { var _a, _b; let b = null; for (const d of c.dice) {
    const e = (_b = (_a = c.S.tray) === null || _a === void 0 ? void 0 : _a.eta) === null || _b === void 0 ? void 0 : _b.call(_a, d.die);
    if (e && (!b || e.ms < b.ms))
        b = e;
} return b; };
const CHUNK = { cold: ICE, blunt: STONE, snd: GLASS, force: ['#efeaff', '#9a86f2', 'rgba(255,255,255,.7)'], pierce: ['#a98f5e', '#5f4a2c', ''], slash: ['#f4f1ea', '#a39c94', '#fff'], rad: ['#fff8de', '#f0c468', '#fff'], fire: ['#ffcf70', '#d9531e', ''], acid: ACID, poi: VENOM, elec: ['#ffffff', '#9ccdff', ''], necro: ['#d9cde6', '#7b668f', ''], psy: ['#ffd9f1', '#d153a8', ''], water: WATER };
const RAMP_OF = (m) => ({ slash: 'steel', pierce: 'steel', blunt: 'paper', heal: 'heal' }[m] || m);
const blow = (S, m, x, y, n, v0, v1, r, r1, life, p) => { for (let i = n; i--;) {
    const a = rnd(0, TAU), v = rnd(v0, v1);
    S.puff(m, x + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5, Math.cos(a) * v, Math.sin(a) * v * .92, r * rnd(.6, 1.1), r1 * rnd(.7, 1.15), life * rnd(.6, 1.15), p);
} };
const isGas = (m) => ['fire', 'rad', 'force', 'psy', 'elec'].includes(m);
const ink = (c) => c.p.ink || c.m;
export const FORMS = {
    bolt(c) { carry(c); },
    big(c) {
        const { S, from } = c, r = c.p.r || 20, rock = Array.from({ length: 9 }, (_, i) => ({ a: (i / 9) * TAU + rnd(-.16, .16), r: r * rnd(.78, 1.12) }));
        c.pow *= 1.35;
        carry(c);
        let x = from.x, y = from.y;
        S.run((t) => {
            if (c.first)
                return false;
            const e = eta(c), q = e ? clamp(t / Math.max(1, t + e.ms)) : 1, p = e || mid(c.dice);
            x = mix(from.x, p.x, q);
            y = mix(from.y, p.y, q) - Math.sin(Math.PI * q) * 34;
            stone(S.hi, x, y, rock, t * .011, 1 + Math.sin(Math.PI * q) * .28);
            return undefined;
        });
        c.on.push((f) => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .5); for (let i = 20; i--;) {
            const v = fan(f.dir, 3, 80, 460);
            S.shard(f.x + v.x * .02, f.y + v.y * .02, v.x, v.y, rnd(r * .14, r * .46), STONE, { vz: rnd(180, 520), life: rnd(.5, .95) });
        } });
    },
    ray(c) {
        const { S, dice, from, m } = c, w = (c.p.w || 9) * (c.pow > 1.2 ? 1.35 : 1), M = MATTER[m];
        carry(c, c.p.dust ? { trail: 0, hit: 0 } : { trail: .45 });
        if (c.p.dust)
            c.each.push((x, y, k, dir, d, first) => { if (!first)
                return; S.hop(x, y, k); for (let i = 5; i--;) {
                const v = fan(dir, 3.1, 10, 120);
                S.puff('dust', x + v.x * .1, y + v.y * .1, v.x, v.y, 12, rnd(26, 44), rnd(.6, 1.1), { lo: i % 2 === 0, a: .85 });
            } for (let i = 16; i--;) {
                const v = fan(dir, 3.1, 20, 230);
                S.shard(x, y, v.x, v.y, rnd(.8, 2.2), ['#d8d6cc', '#8d8a82', '']);
            } for (let i = 8; i--;) {
                const v = fan(dir, 3, 60, 300);
                S.spark(x, y, v.x, v.y, 'acid', { life: rnd(.2, .5), fall: 0 });
            } });
        let end = 0, ex = 0, ey = 0;
        c.on.push((f) => { ex = f.x; ey = f.y; });
        S.run((t, dt) => {
            if (!c.first) {
                const p = mid(dice);
                ex = p.x;
                ey = p.y;
                if (t > 2500)
                    return false;
                if (isGas(m))
                    for (let i = 2; i--;)
                        if (Math.random() < 40 * dt)
                            S.puff(m, ex + rnd(-6, 6), ey + rnd(-6, 6), 0, 0, w * 1.6, w * 2.6, .14, { add: true, lo: true });
            }
            else
                end += dt * 1000;
            const q0 = c.first ? inn(part(end, 90, 330), 1.6) : 0, sway = Math.sin(t * .021 + c.of * 2) * 2.4, wide = w * (.82 + .18 * Math.sin(t * .06 + c.of));
            if (q0 >= 1)
                return false;
            ray(S.lo, m, from.x + sway + (c.of - (c.n - 1) / 2) * 7, from.y, ex, ey, wide * (c.first ? 1.12 : 1), t, { q0, core: c.p.core || CORE[m], run: 1.6 });
            if (c.first && end < 250) {
                if (Math.random() < 60 * dt) {
                    const v = fan(c.first.dir, 2.4, 90, 420);
                    S.spark(ex, ey, v.x, v.y, RAMP_OF(m));
                }
                if (isGas(m) && Math.random() < 34 * dt) {
                    const v = fan(c.first.dir, 1.8, 30, 160);
                    S.puff(m, ex, ey, v.x, v.y, 7, 20, .28, { add: true, lo: true });
                }
            }
            if (q0 > .05 && Math.random() < 55 * dt) {
                const q = q0 + rnd(0, .12), x = mix(from.x, ex, q), y = mix(from.y, ey, q);
                S.spark(x, y, rnd(-120, 120), rnd(-120, 60), RAMP_OF(m), { life: rnd(.2, .55), fall: 260 });
                if (isGas(m))
                    S.puff(m, x, y, rnd(-20, 20), rnd(-40, 0), 5, 12, .22, { add: true, lo: true });
            }
            return undefined;
        });
        if (M.skin)
            c.p.hot = 1;
    },
    touch(c) {
        const { S, from, m } = c;
        c.pow *= 1.2;
        carry(c, { trail: .5 });
        c.on.push((f) => {
            if (m === 'elec') {
                arc(S, () => [from.x, from.y, f.d.x, f.d.y], { ms: 330, w: 2, amp: .2, fork: 4 });
                S.hop(f.x, f.y, .8);
                return;
            }
            if (m === 'necro' && c.p.drain) {
                drain(c, f);
                return;
            }
            if (m === 'acid' || m === 'poi')
                for (let i = 3; i--;)
                    cut(S, f.x + (i - 1) * 16, f.y + (i - 1) * 5, .5, Math.PI / 2 + .25, { len: 110, hot: '180, 230, 60', ramp: m, w: 7 });
        });
    },
    burst(c) {
        const { S, m, dice } = c, R = c.p.r || 130;
        carry(c, { trail: 1.1, hit: .6 });
        c.on.push((f) => boom(S, m, f.x, f.y, R * (c.pow > 1.2 ? 1.2 : 1), dice));
    },
    cone(c) {
        const { S, m, dice, from } = c, w = c.p.wide || .5;
        carry(c, { trail: .4, hit: .7 });
        S.run((t, dt) => {
            if (t > 520 || (c.first && t > 340))
                return false;
            const p = mid(dice), a = Math.atan2(p.y - from.y, p.x - from.x), g = 1 - part(t, 260, 520);
            for (let i = Math.ceil(230 * dt * g * c.pow); i--;) {
                const b = a + (Math.random() + Math.random() - 1) * w, v = rnd(620, 1150);
                jet(S, m, from.x + Math.cos(b) * 14, from.y + Math.sin(b) * 14, Math.cos(b) * v, Math.sin(b) * v);
            }
            return undefined;
        });
        c.on.push((f) => { var _a, _b; S.hop(f.x, f.y, .8); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .35); });
    },
    line(c) {
        const { S, m, from } = c;
        carry(c, { trail: .7 });
        c.on.push((f) => {
            var _a, _b;
            const a = Math.atan2(f.y - from.y, f.x - from.x), far = Math.hypot(S.w, S.h), ex = f.x + Math.cos(a) * far, ey = f.y + Math.sin(a) * far;
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .8);
            S.hop(f.x, f.y, 1.3);
            if (m === 'elec') {
                S.run((t) => { if (t > 110)
                    return false; S.light(S.lo, f.x, f.y, 170, .55 * (1 - t / 110), '150, 195, 255'); return undefined; });
                arc(S, () => [from.x, from.y, ex, ey], { ms: 300, w: 3.4, amp: .13, fork: 7 });
                S.when(120, () => arc(S, () => [from.x, from.y, ex, ey], { ms: 190, w: 1.8, amp: .16, fork: 4 }));
                for (let i = 26; i--;) {
                    const q = rnd(0, 1), v = rnd(60, 340) * (Math.random() < .5 ? -1 : 1);
                    S.spark(mix(from.x, f.x, q), mix(from.y, f.y, q), -Math.sin(a) * v, Math.cos(a) * v, 'elec', { life: rnd(.12, .4) });
                }
                return;
            }
            S.run((t, dt) => {
                if (t > 460)
                    return false;
                const go = clamp(t / 70), q0 = inn(part(t, 190, 460), 1.5), wd = (c.p.w || 24) * (1 - part(t, 160, 460) * .6);
                ray(S.lo, m, from.x, from.y, ex, ey, wd, t, { q0: q0 * .8, q1: go, core: CORE[m] });
                for (let i = 2; i--;) {
                    const q = rnd(q0, .75), s = Math.random() < .5 ? -1 : 1, x = mix(from.x, ex, q * .8), y = mix(from.y, ey, q * .8);
                    if (isGas(m) && m !== 'rad' && Math.random() < 50 * dt)
                        S.puff(m, x - Math.sin(a) * s * wd * .6, y + Math.cos(a) * s * wd * .6, -Math.sin(a) * s * 80, Math.cos(a) * s * 80, 10, 26, .34, { add: true, lo: true });
                    S.spark(x, y, -Math.sin(a) * s * rnd(80, 300), Math.cos(a) * s * rnd(80, 300), RAMP_OF(m));
                }
                return undefined;
            });
        });
    },
    column(c) {
        const { S, m } = c, w = c.p.w || 34, held = c.p.held || 260;
        carry(c, { trail: .35, hit: .7 });
        let hx = 0, hy = 0, land = 0;
        c.on.push((f) => { var _a, _b; hx = f.x; hy = f.y; land = 1; S.hop(f.x, f.y, 1.4); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .8); if (c.p.boom !== 0)
            boom(S, ink(c), f.x, f.y, w * 2.1, c.dice, .6); });
        let after = 0;
        S.run((t, dt) => {
            if (!land) {
                const e = eta(c);
                if (!e)
                    return t < 2500;
                hx = e.x;
                hy = e.y;
                if (e.ms > 130)
                    return undefined;
                const q = 1 - e.ms / 130;
                ray(S.hi, ink(c), hx + w * 1.4, -30, hx, hy, w * .8, t, { q1: inn(q, 1.4), core: CORE[m] });
                return undefined;
            }
            after += dt * 1000;
            if (after > held + 200)
                return false;
            const thin = 1 - part(after, held * .5, held + 200);
            ray(S.lo, ink(c), hx + w * 1.4, -30, hx, hy, w * (.35 + .65 * thin), t, { q0: inn(part(after, held, held + 200), 1.4), a: .4 + .6 * thin, core: CORE[m] });
            if (Math.random() < 70 * dt) {
                const v = fan({ x: 0, y: -1 }, 3.1, 80, 330);
                S.spark(hx, hy, v.x, v.y, RAMP_OF(ink(c)));
            }
            return undefined;
        });
    },
    strike(c) {
        const { S, m } = c;
        carry(c, { trail: .5 });
        let done = false;
        S.run((t) => { const e = eta(c); if (c.first || done || t > 2500)
            return false; if (e && e.ms < 90) {
            done = true;
            const x0 = e.x + rnd(-50, 50);
            arc(S, () => [x0, -10, e.x, e.y], { ms: 90, w: .8, amp: .2, m, fork: 3 });
        } return undefined; });
        c.on.push((f) => {
            var _a, _b;
            const x0 = f.x + rnd(-60, 60);
            arc(S, () => [x0, -10, f.x, f.y], { ms: 300, w: 3.6, amp: .18, m, fork: 6 });
            S.run((t) => { if (t > 130)
                return false; S.light(S.lo, f.x, f.y, 190, .6 * (1 - t / 130), '170, 205, 255'); return undefined; });
            S.hop(f.x, f.y, 1.6);
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1);
            crack(S, f.x, f.y, { n: 6, len: 42, hot: '140, 190, 255' });
        });
    },
    rain(c) {
        var _a;
        const { S, m, dice } = c, sz = c.p.size || 1;
        c.pow *= .8 + .2 * sz;
        carry(c, { trail: sz });
        const seen = new Set();
        c.each.push((x, y, k, dir, d) => {
            var _a, _b;
            if (seen.has(d))
                return;
            seen.add(d);
            if (sz > 1.2 && seen.size % Math.max(1, Math.ceil(dice.length / 4)) === 1) {
                boom(S, m === 'blunt' ? 'fire' : m, x, y, 64 * sz, dice, .55);
                crack(S, x, y, { n: 6, len: 40 * sz, w: 1.3, hot: '255, 120, 40' });
            }
            S.hop(x, y, sz);
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .3 * sz);
        });
        const small = (_a = c.p.small) !== null && _a !== void 0 ? _a : 26, what = CHUNK[c.p.bits || m] || STONE;
        let left = small;
        S.run((t, dt) => {
            const e = eta(c);
            if (left <= 0 || t > 1500)
                return false;
            if (!c.first && !(e && e.ms < 160))
                return undefined;
            const p = c.first || e || mid(dice);
            for (let i = Math.min(left, Math.ceil(small * dt * 2.6)); i--;) {
                left--;
                const a = rnd(0, TAU), r = 96 * Math.sqrt(Math.random()) * (sz > 1.2 ? 1.3 : 1);
                S.shard(p.x + Math.cos(a) * r + 40, p.y + Math.sin(a) * r * .8, -190, rnd(20, 60), rnd(1.6, 4), what, { z: 260, vz: -500, life: rnd(.6, 1) });
            }
            return undefined;
        });
    },
    dart(c) {
        const { S, dice, from } = c;
        carry(c, { trail: 0, hit: 1.25 });
        dice.forEach((d, i) => {
            const n = c.of > 1 ? c.of : dice.length, j = c.of > 1 ? c.n : i, side = (j - (n - 1) / 2) * 120 + rnd(-24, 24) + (n % 2 && j === (n - 1) / 2 ? 46 : 0);
            let gone = 0, gx = d.x, gy = d.y, q = 0;
            S.run((t, dt) => {
                var _a, _b;
                if (!d.hits) {
                    const e = (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.eta) === null || _b === void 0 ? void 0 : _b.call(_a, d.die);
                    if (e) {
                        gx = e.x;
                        gy = e.y;
                        q = clamp(t / Math.max(1, t + e.ms));
                    }
                    else {
                        gx = d.x;
                        gy = d.y;
                        q = 1;
                    }
                }
                else {
                    q = 1;
                    gone += dt * 1000;
                    if (gone > 420)
                        return false;
                }
                const hx = d.hits ? gx : d.x, hy = d.hits ? gy : d.y, cx = (from.x + hx) / 2 + side * Math.sin(Math.PI * Math.min(.5, q)), cy = mix(from.y, hy, .42);
                const at = (u) => ([(1 - u) ** 2 * from.x + 2 * u * (1 - u) * cx + u * u * hx, (1 - u) ** 2 * from.y + 2 * u * (1 - u) * cy + u * u * hy]);
                const q0 = d.hits ? inn(clamp(gone / 420), 1.3) : Math.max(0, q * .3), g = S.hi, a = d.hits ? 1 - gone / 560 : 1;
                g.globalCompositeOperation = 'lighter';
                for (const [w, col] of ([[17, `rgba(104, 78, 255, ${.34 * a})`], [9, `rgba(158, 136, 255, ${.7 * a})`], [3.6, `rgba(255, 255, 255, ${a})`]]))
                    blade(g, (u) => at(Math.min(1, u)), q0, .995, w, col);
                g.globalCompositeOperation = 'source-over';
                if (!d.hits && Math.random() < 60 * dt) {
                    const [x, y] = at(rnd(.4, 1));
                    S.spark(x, y, rnd(-60, 60), rnd(-60, 60), 'force', { life: rnd(.2, .45), fall: 0 });
                }
                return undefined;
            });
        });
    },
    wave(c) {
        const { S, m, from } = c;
        carry(c, { trail: .6 });
        c.on.push((f) => {
            var _a, _b;
            const y0 = Math.min(from.y, f.y + 150), top = -40;
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .9);
            let done = 0;
            const seed = rnd(0, 99);
            if (m !== 'water')
                peal(S, from.x, from.y + 30, { R: S.h * .95, k: 1.6, ms: 640, n: m === 'snd' ? 4 : 2, gap: 90, a: -Math.PI / 2, spread: 1.5, rgb: m === 'snd' ? undefined : MATTER[m].rgb });
            S.run((t, dt) => {
                const q = t / 620;
                if (q > 1)
                    return false;
                const y = mix(y0, top, out(q, 1.6)), a = 1 - part(q, .7, 1), g = S.lo;
                while (done < 7 && q > done / 8) {
                    for (const x of [.2, .5, .8])
                        S.hop(S.w * x, y, 1);
                    done++;
                }
                if (m === 'water') {
                    const crest = (x) => y + Math.sin(x * .035 + seed + t * .01) * 7 + Math.sin(x * .011 + t * .006) * 11 + (x / S.w - .5) ** 2 * 60;
                    const gr = g.createLinearGradient(0, y - 20, 0, y + 120);
                    gr.addColorStop(0, `rgba(176, 226, 244, ${.75 * a})`);
                    gr.addColorStop(.25, `rgba(82, 156, 192, ${.5 * a})`);
                    gr.addColorStop(1, 'rgba(50, 110, 150, 0)');
                    g.fillStyle = gr;
                    g.beginPath();
                    g.moveTo(0, y + 130);
                    for (let x = 0; x <= S.w; x += 8)
                        g.lineTo(x, crest(x));
                    g.lineTo(S.w, y + 130);
                    g.closePath();
                    g.fill();
                    for (let i = Math.ceil(170 * dt); i--;) {
                        const x = rnd(0, S.w);
                        S.dot('d', x, crest(x), rnd(-60, 60), rnd(-260, -80), { c: WATER, r: rnd(1, 3.4), life: rnd(.3, .6), vz: rnd(60, 260) });
                    }
                    for (let i = Math.ceil(46 * dt); i--;) {
                        const x = rnd(0, S.w);
                        S.puff('water', x, crest(x) + 6, rnd(-20, 20), -130, 10, 26, .4, { a: .7, lo: true });
                    }
                }
                else
                    for (let i = Math.ceil((m === 'snd' ? 200 : 130) * dt); i--;) {
                        const x = rnd(0, S.w), yy = y + (x / S.w - .5) ** 2 * 90;
                        if (m === 'snd')
                            S.spark(x, yy, rnd(-40, 40), rnd(-420, -200), 'snd', { vz: rnd(100, 300), life: rnd(.2, .45), len: .012, fall: 0 });
                        else
                            jet(S, m, x, yy, rnd(-40, 40), rnd(-420, -160));
                    }
                return undefined;
            });
        });
    },
    wall(c) {
        const { S, m } = c;
        carry(c, { trail: .8 });
        c.on.push((f) => {
            var _a, _b;
            const span = S.w * .62, tilt = rnd(-.09, .09), hold = 520, n = 15;
            const posts = Array.from({ length: n }, (_, i) => { const u = (i / (n - 1) - .5) * 2; return { u, x: f.x + u * span, y: f.y + u * span * tilt + rnd(-4, 4), h: rnd(.75, 1.2), s: Math.random(), up: false, set: Array.from({ length: 4 }, (_x, j) => ({ x: rnd(-18, 18), y: j * 2.6 - 6, h: rnd(.32, 1.25) * (j === 1 ? 1.2 : .85), w: rnd(.55, 1.3), t: rnd(-.42, .42), r: rnd(.55, .8) })) }; });
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .5);
            S.run((t, dt) => {
                if (t > hold + 520)
                    return false;
                const g = S.lo;
                for (const p of posts) {
                    const go = part(t, Math.abs(p.u) * 200, Math.abs(p.u) * 200 + 90), end = 1 - part(t, hold + (1 - Math.abs(p.u)) * 260, hold + (1 - Math.abs(p.u)) * 260 + 200), k = out(go) * end;
                    if (go > 0 && !p.up) {
                        p.up = true;
                        S.hop(p.x, p.y, .7);
                    }
                    if (k <= 0)
                        continue;
                    if (m === 'rad') {
                        const wide = (span * 2) / (n - 1);
                        for (let j = 0; j < 5; j++) {
                            const u = j / 5 - .5, w = Math.sin((p.u * 7 + u * 1.1) * 2.3 + t * .0062) * .5 + Math.sin((p.u * 7 + u) * 5.1 - t * .0043) * .28, h = (96 + 58 * w) * k;
                            g.globalAlpha = k * (.62 + .38 * w);
                            g.drawImage(veil(), p.x + u * wide - .5, p.y + u * wide * tilt + 9 - h, wide / 5 + 1, h);
                        }
                        g.globalAlpha = 1;
                        if (Math.random() < 9 * dt)
                            S.spark(p.x + rnd(-14, 14), p.y - 6, rnd(-10, 10), rnd(-260, -120), 'rad', { life: rnd(.3, .6), fall: 0 });
                    }
                    else if (isGas(m)) {
                        if (Math.random() < 26 * dt * k)
                            S.puff(m, p.x + rnd(-14, 14), p.y, rnd(-16, 16), -rnd(90, 210) * p.h, 13, rnd(20, 34) * p.h, rnd(.3, .55), { add: true, lo: Math.random() < .75, drag: 1.4 });
                        if (Math.random() < 5 * dt)
                            S.spark(p.x, p.y - 20, rnd(-40, 40), rnd(-240, -90), RAMP_OF(m), { life: rnd(.3, .7), fall: -40 });
                    }
                    else if (m === 'slash') {
                        knifeAt(g, p.x, p.y - 20 * p.h, t * .019 + p.s * 6, 66 * k, 10 * k);
                        if (Math.random() < 6 * dt)
                            S.spark(p.x, p.y - 18, rnd(-200, 200), rnd(-200, 200), 'steel');
                    }
                    else {
                        const [a, b, e] = CHUNK[m] || STONE, tall = m === 'pierce' ? 62 : 58, wide = m === 'pierce' ? 6 : 12;
                        for (const c0 of p.set) {
                            const h = tall * c0.h * k, w = wide * c0.w, x = p.x + c0.x, y = p.y + c0.y, tx = x + c0.t * h, ty = y - h * .96, r = c0.r;
                            g.fillStyle = b;
                            g.beginPath();
                            g.moveTo(x - w, y);
                            g.lineTo(x - w * .82 + c0.t * h * .6, y - h * r);
                            g.lineTo(tx, ty);
                            g.lineTo(x + w * .9 + c0.t * h * .6, y - h * r * .84);
                            g.lineTo(x + w, y + 3);
                            g.lineTo(x, y + 6);
                            g.closePath();
                            g.fill();
                            g.fillStyle = a;
                            g.beginPath();
                            g.moveTo(x - w, y);
                            g.lineTo(x - w * .82 + c0.t * h * .6, y - h * r);
                            g.lineTo(tx, ty);
                            g.lineTo(x + w * .1 + c0.t * h * .6, y - h * r * .72);
                            g.lineTo(x, y + 6);
                            g.closePath();
                            g.fill();
                            if (e) {
                                g.strokeStyle = e;
                                g.lineWidth = .8;
                                g.beginPath();
                                g.moveTo(tx, ty);
                                g.lineTo(x + w * .1 + c0.t * h * .6, y - h * r * .72);
                                g.lineTo(x, y + 6);
                                g.stroke();
                            }
                        }
                    }
                }
                return undefined;
            });
            S.when(hold + 260, () => { if (!isGas(m) && m !== 'slash')
                for (const p of posts)
                    for (let i = 2; i--;)
                        S.shard(p.x, p.y - 12, rnd(-70, 70), rnd(-30, 60), rnd(2, 5), CHUNK[m] || STONE, { z: 14 }); });
        });
    },
    grip(c) {
        const { S, m } = c, col = c.p.c || (m === 'blunt' ? ['#4a3b58', '#a18fb6', '#1c1424'] : m === 'pierce' ? ['#5d7a34', '#bfd98a', '#26331a'] : ['#6a5a86', '#cdbfe4', '#2a2138']);
        carry(c, { trail: .7 });
        const seen = new Set();
        c.each.push((x, y, k, dir, d) => {
            if (seen.has(d))
                return;
            seen.add(d);
            const many = c.dice.length > 5 ? 3 : 5, arms = Array.from({ length: many }, (_, i) => ({ a: (i / many) * TAU + rnd(-.4, .4), r: rnd(62, 104), s: rnd(-1, 1) > 0 ? 1 : -1, w: rnd(12, 19), turn: rnd(1.3, 2.7), at: rnd(.86, 1.22), wait: rnd(0, 150) }));
            let squeezed = false;
            S.run((t) => {
                var _a, _b;
                if (t > 1080)
                    return false;
                for (const h of arms) {
                    const grow = out(part(t, h.wait, h.wait + 260)), back = inn(part(t, 720, 1040), 1.5), L = grow * (1 - back), g = S.hi;
                    if (L <= .02)
                        continue;
                    const n = 20, pts = ([]);
                    for (let i = 0; i <= n * L; i++) {
                        const u = i / n, wrap = part(u, .5, 1), a = h.a + h.s * wrap * h.turn, r = mix(h.r, d.r * h.at, both2(part(u, 0, .6))) * (1 - wrap * .3), bend = Math.sin(u * 6 + t * .009 + h.a * 3) * 11 * (1 - wrap);
                        pts.push([d.x + Math.cos(a) * r - Math.sin(a) * bend, d.y + Math.sin(a) * r * .96 + Math.cos(a) * bend]);
                    }
                    limb(g, pts, h.w, col);
                    if (m === 'pierce')
                        for (let i = 2; i < pts.length; i += 3) {
                            const [px, py] = pts[i], aa = Math.atan2(py - d.y, px - d.x);
                            g.fillStyle = col[1];
                            g.beginPath();
                            g.moveTo(px - Math.sin(aa) * 2, py + Math.cos(aa) * 2);
                            g.lineTo(px + Math.cos(aa) * 7, py + Math.sin(aa) * 7);
                            g.lineTo(px + Math.sin(aa) * 2, py - Math.cos(aa) * 2);
                            g.fill();
                        }
                }
                if (t > 420 && !squeezed) {
                    squeezed = true;
                    if (d.die.state === 'rest')
                        (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 7, turn: .16, dx: h2(arms), dy: 0 });
                    S.hop(d.x, d.y, .7);
                    for (let i = 7; i--;) {
                        const v = fan({ x: 0, y: -1 }, 3.1, 50, 220);
                        S.shard(d.x, d.y, v.x, v.y, rnd(1.4, 3), CHUNK[m] || STONE);
                    }
                }
                return undefined;
            });
            for (const h of arms)
                S.when(h.wait, () => crack(S, d.x + Math.cos(h.a) * h.r, d.y + Math.sin(h.a) * h.r, { n: 4, len: 13, ms: 900, w: 1 }));
        });
    },
    swarm(c) {
        const { S, m, dice } = c, kind = c.p.kind || 'fly', n = c.p.n || 34;
        carry(c, { trail: 0, hit: kind === 'fly' ? .35 : .5 });
        const bugs = Array.from({ length: n }, () => ({ a: rnd(0, TAU), r: rnd(.7, 2.6), v: rnd(5, 11) * (Math.random() < .5 ? -1 : 1), s: rnd(.7, 1.3), bite: rnd(0, 520), x: 0, y: 0, away: rnd(0, TAU) }));
        let after = 0;
        S.run((t, dt) => {
            if (c.first)
                after += dt * 1000;
            if (after > 1000 || t > 3200)
                return false;
            const p = mid(dice), g = S.hi, off = inn(part(after, 640, 1000), 1.6);
            for (const b of bugs) {
                b.a += b.v * dt;
                const r = p.r * b.r * (1.5 + .25 * Math.sin(t * .01 + b.away)) * (1 + off * 5), x = p.x + Math.cos(b.a) * r * (1 - off) + Math.cos(b.away) * off * 240, y = p.y + Math.sin(b.a) * r * .8 * (1 - off) + Math.sin(b.away) * off * 240;
                const dx = x - b.x, dy = y - b.y, a = Math.atan2(dy, dx);
                b.x = x;
                b.y = y;
                g.globalAlpha = 1 - off;
                g.save();
                g.translate(x, y);
                if (kind === 'fly') {
                    g.rotate(a);
                    g.fillStyle = b.s > 1 ? '#8c6f3e' : '#b89552';
                    g.beginPath();
                    g.ellipse(0, 0, 3.4 * b.s, 1.9 * b.s, 0, 0, 6.3);
                    g.fill();
                    g.strokeStyle = 'rgba(236, 226, 200, .75)';
                    g.lineWidth = .8;
                    const f = Math.sin(t * .09 + b.away * 9) * 2.6;
                    g.beginPath();
                    g.moveTo(0, 0);
                    g.lineTo(-2, -2.4 - f);
                    g.moveTo(0, 0);
                    g.lineTo(-2, 2.4 + f);
                    g.stroke();
                }
                else if (kind === 'blade') {
                    g.rotate(b.a * 1.4 + Math.PI / 2);
                    knife(g, 15 * b.s);
                }
                else if (kind === 'card') {
                    g.rotate(b.a * 2);
                    g.scale(1, Math.abs(Math.sin(t * .012 + b.away)) * .8 + .2);
                    g.fillStyle = '#f5eedd';
                    g.fillRect(-4, -6, 8, 12);
                    g.fillStyle = b.s > 1 ? '#b8434a' : '#322a3d';
                    g.beginPath();
                    g.moveTo(0, -3);
                    g.lineTo(2, 0);
                    g.lineTo(0, 3);
                    g.lineTo(-2, 0);
                    g.fill();
                }
                else {
                    g.rotate(a);
                    g.fillStyle = '#e8f3c4';
                    g.beginPath();
                    g.ellipse(0, 0, 2.6 * b.s, 1.5 * b.s, 0, 0, 6.3);
                    g.fill();
                }
                g.restore();
                if (after > b.bite && b.bite >= 0) {
                    b.bite = -1;
                    if (kind === 'blade') {
                        const v = b.a;
                        cut(S, x, y, .28, v, { len: 60, w: 6 });
                    }
                    else
                        hole(S, x, y, 1.2);
                }
            }
            g.globalAlpha = 1;
            return undefined;
        });
        void m;
    },
    cloud(c) {
        const { S, m } = c;
        carry(c, { trail: 1.4 });
        c.on.push((f) => {
            const turn = rnd(-1, 1) > 0 ? 1 : -1;
            S.run((t, dt) => {
                if (t > 620)
                    return false;
                for (let i = Math.ceil(46 * dt); i--;) {
                    const a = rnd(0, TAU), r = rnd(6, 70) * clamp(t / 220 + .3);
                    S.puff(ink(c), f.x + Math.cos(a) * r, f.y + Math.sin(a) * r * .8, -Math.sin(a) * 70 * turn + Math.cos(a) * 34, Math.cos(a) * 60 * turn + Math.sin(a) * 26, 16, rnd(38, 60), rnd(.7, 1.2), { lo: Math.random() < .8, a: .62, drag: 1.6, add: isGas(m) });
                }
                return undefined;
            });
        });
    },
    sink(c) {
        const { S, m } = c;
        carry(c, { trail: .9 });
        c.on.push((f) => {
            var _a, _b;
            for (let i = 60; i--;) {
                const a = rnd(0, TAU), r = rnd(70, 190), p = S.spark(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r, -Math.sin(a) * 260, Math.cos(a) * 260, RAMP_OF(m), { life: rnd(.3, .62), fall: 0, drag: 1.2, len: .034, r: rnd(.6, 1.8), lo: true });
                p.t = -rnd(0, .16);
                p.to = { x: f.x, y: f.y, k: 70 };
            }
            for (const d of c.dice)
                if (d.die.state === 'rest')
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 5, dx: (f.x - d.x) * .3, dy: (d.y - f.y) * .3 });
            S.when(430, () => { var _a, _b; S.hop(f.x, f.y, 1.5); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .9); MATTER[m].hit(S, f.x, f.y, 1.3 * c.pow, { x: 0, y: -1 }, null, true); });
        });
    },
    mind(c) {
        const { S, p, from } = c;
        carry(c, { hit: p.needle || p.crack ? .4 : 1 });
        const jerk = (d, h, dx, dy, turn) => { var _a, _b; if (d.die.state === 'rest')
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h, dx, dy, turn, dur: .2 }); };
        c.on.push(() => c.dice.forEach((d, i) => {
            if (p.whisper) {
                for (let j = 0; j < 5; j++) {
                    const a0 = (j / 5) * TAU + rnd(-.4, .4), R = rnd(96, 140), w0 = j * 90 + i * 40, f = rnd(.12, .18);
                    S.run((t) => {
                        const q = part(t, w0, w0 + 460);
                        if (q >= 1)
                            return false;
                        if (q <= 0)
                            return undefined;
                        const head = inn(q, 1.3), g = S.hi, pts = ([]);
                        for (let u = 0; u <= 22; u++) {
                            const k = head + .42 * (u / 22) * (1 - head * .3);
                            if (k > 1.4)
                                break;
                            const r = R * Math.max(0, 1.4 - k) / 1.4, a = a0 + (1 - k) * 1.3, wob = Math.sin(u * 1.9 + t * .03) * 5.5 * Math.sin(Math.PI * u / 22) * (.6 + .4 * Math.sin(u * f * 9));
                            pts.push([d.x + Math.cos(a) * r - Math.sin(a) * wob, d.y + Math.sin(a) * r * .86 + Math.cos(a) * wob]);
                        }
                        g.lineCap = 'round';
                        g.lineJoin = 'round';
                        g.globalAlpha = Math.min(1, q * 5) * (1 - part(q, .86, 1));
                        g.strokeStyle = 'rgba(226, 70, 178, .55)';
                        g.lineWidth = 3.4;
                        trace(g, pts);
                        g.stroke();
                        g.strokeStyle = '#ffd9f2';
                        g.lineWidth = 1.1;
                        trace(g, pts);
                        g.stroke();
                        g.globalAlpha = 1;
                        return undefined;
                    });
                    S.when(w0 + 440, () => jerk(d, 3, rnd(-2, 2), rnd(-2, 2), rnd(-.2, .2)));
                }
            }
            else if (p.mock) {
                for (let j = 0; j < 3; j++)
                    S.when(40 + j * 170 + i * 30, () => {
                        const a = [-2.4, -.5, 1.7][j] + rnd(-.3, .3), z = (Array.from({ length: 7 }, (_, u) => { const r = mix(100, d.r * .8, u / 6), w = u === 6 ? 0 : (u % 2 ? 11 : -11) * (1 - u / 9); return [d.x + Math.cos(a) * r - Math.sin(a) * w, d.y + Math.sin(a) * r * .9 + Math.cos(a) * w]; }));
                        S.run((t) => { if (t > 260)
                            return false; const g = S.hi, q = t / 260, n = Math.max(2, Math.ceil(z.length * Math.min(1, q * 3))), l = z.slice(0, n); g.lineJoin = 'miter'; g.lineCap = 'butt'; g.globalAlpha = 1 - q ** 2; g.strokeStyle = 'rgba(232, 60, 176, .8)'; g.lineWidth = 7 * (1 - q); trace(g, l); g.stroke(); g.strokeStyle = '#fff0fa'; g.lineWidth = 1.8 * (1 - q); trace(g, l); g.stroke(); g.globalAlpha = 1; return undefined; });
                        jerk(d, 6, -Math.cos(a) * 7, -Math.sin(a) * 7, (j % 2 ? .35 : -.35));
                        for (let e = 5; e--;) {
                            const v = fan({ x: -Math.cos(a), y: -Math.sin(a) }, 1.6, 80, 260);
                            S.spark(d.x, d.y, v.x, v.y, 'psy', { life: rnd(.15, .35) });
                        }
                    });
            }
            else if (p.needle) {
                const a = Math.atan2(d.y - from.y, d.x - from.x) + rnd(-.5, .5) + (i - (c.dice.length - 1) / 2) * .3, L = 74 * c.pow ** .4, w0 = i * 55;
                S.run((t) => {
                    const q = part(t, w0, w0 + 90), off = part(t, 540 + w0, 620 + w0), g = S.hi;
                    if (off >= 1)
                        return false;
                    if (q <= 0)
                        return undefined;
                    const go = mix(-190, L * .52, inn(q, 1.2)), shake = q >= 1 ? Math.sin((t - w0) * .07) * 2.4 * Math.exp(-(t - w0) * .009) : 0;
                    g.save();
                    g.translate(d.x, d.y);
                    g.rotate(a + shake * .04);
                    g.globalAlpha = 1 - off;
                    for (const [w, fill] of ([[3.4, 'rgba(228, 60, 176, .62)'], [1.5, '#fff2fb']])) {
                        g.fillStyle = fill;
                        g.beginPath();
                        g.moveTo(go, 0);
                        g.lineTo(go - L * .3, -w);
                        g.lineTo(go - L * (1 + .9 * (1 - q)), 0);
                        g.lineTo(go - L * .3, w);
                        g.closePath();
                        g.fill();
                    }
                    g.restore();
                    g.globalAlpha = 1;
                    return undefined;
                });
                S.when(w0 + 86, () => { jerk(d, 8, Math.cos(a) * 8, Math.sin(a) * 8, .3); for (let e = 9; e--;) {
                    const v = fan({ x: Math.cos(a), y: Math.sin(a) }, .9, 120, 460);
                    S.spark(d.x, d.y, v.x, v.y, 'psy', { life: rnd(.15, .4), fall: 0 });
                } });
                S.when(w0 + 560, () => { for (let e = 9; e--;) {
                    const u = rnd(-.5, .5) * L;
                    S.shard(d.x + Math.cos(a) * u, d.y + Math.sin(a) * u, rnd(-70, 70), rnd(-70, 70), rnd(1.2, 3), ['#ffe3f5', '#d864b4', '#fff'], { life: rnd(.25, .5) });
                } });
            }
            else if (p.crack) {
                for (let j = 0; j < 4; j++)
                    S.when(60 + i * 50 + j * 110, () => {
                        const a = rnd(0, TAU), z = jag(d.x - Math.cos(a) * d.r * .75, d.y - Math.sin(a) * d.r * .75, d.x + Math.cos(a) * d.r * .75, d.y + Math.sin(a) * d.r * .75, 9, 4);
                        S.run((t) => { if (t > 420)
                            return false; const g = S.hi, k = 1 - t / 420; g.globalAlpha = k; g.strokeStyle = 'rgba(236, 70, 182, .7)'; g.lineWidth = 4 * k; trace(g, z); g.stroke(); g.strokeStyle = '#fff0fa'; g.lineWidth = 1.3; trace(g, z); g.stroke(); g.globalAlpha = 1; return undefined; });
                        jerk(d, 4, rnd(-3, 3), rnd(-3, 3), rnd(-.4, .4));
                        for (let e = 7; e--;) {
                            const b = rnd(0, TAU), v = rnd(40, 170);
                            S.shard(d.x + Math.cos(b) * d.r * .7, d.y + Math.sin(b) * d.r * .7, Math.cos(b) * v, Math.sin(b) * v, rnd(2, 5.5), ['#e88ac6', '#8f3470', ''], { z: 12, vz: rnd(60, 260), life: rnd(.4, .8) });
                        }
                    });
            }
            else
                S.when(700 + i * 60, () => jerk(d, 4, 0, 0, rnd(-.3, .3)));
        }));
    },
    claws(c) { const { S } = c; carry(c, { hit: 0 }); c.on.push((f) => { const a = Math.atan2(f.dir.y, f.dir.x) + .5, n = c.p.n || 3; for (let i = 0; i < n; i++)
        S.when(i * 22, () => cut(S, f.x - Math.sin(a) * (i - (n - 1) / 2) * 17, f.y + Math.cos(a) * (i - (n - 1) / 2) * 17, .75 * c.pow, a, { bend: .16, w: 9 })); S.hop(f.x, f.y, .9); }); },
    bite(c) {
        const { S } = c;
        carry(c, { hit: 0 });
        c.on.push((f) => {
            const R = 40 * c.pow ** .5, teeth = Array.from({ length: 12 }, (_, i) => ({ up: i < 6, x: ((i % 6) - 2.5) / 2.5, s: rnd(.8, 1.2) }));
            let shut = false;
            S.run((t) => {
                var _a, _b;
                if (t > 330)
                    return false;
                const q = t < 80 ? 1 - inn(t / 80) : part(t, 150, 330), g = S.hi;
                g.globalAlpha = 1 - part(t, 190, 330);
                for (const b of teeth) {
                    const x = f.x + b.x * R, side = b.up ? -1 : 1, base = f.y + side * (R * (.62 - .3 * b.x * b.x) + q * 34 + 6), tip = base - side * R * .62 * b.s;
                    g.fillStyle = '#efe6d2';
                    g.beginPath();
                    g.moveTo(x - 6, base);
                    g.quadraticCurveTo(x - 3, (base + tip) / 2, x, tip);
                    g.quadraticCurveTo(x + 5, (base + tip) / 2, x + 6, base);
                    g.fill();
                    g.strokeStyle = 'rgba(90, 70, 50, .6)';
                    g.lineWidth = .8;
                    g.stroke();
                }
                g.globalAlpha = 1;
                if (t > 80 && !shut) {
                    shut = true;
                    S.hop(f.x, f.y, 1);
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .4);
                    for (const b of teeth) {
                        hole(S, f.x + b.x * R, f.y + (b.up ? -1 : 1) * R * (.3 - .22 * b.x * b.x), 2.5);
                        if (b.s > 1)
                            S.shard(f.x + b.x * R, f.y, rnd(-90, 90), rnd(-90, 90), rnd(1.4, 3), GLASS);
                    }
                }
                return undefined;
            });
        });
    },
    arrow(c) {
        const { S, from, m } = c;
        carry(c, { trail: 0, hit: m === 'pierce' ? .8 : 1 });
        let hx = 0, hy = 0, a = -1.57, t1 = -1, sent = false;
        const L = c.p.len || 92, seed = c.of;
        let own = null;
        c.on.push((f) => { hx = f.x; hy = f.y; t1 = 0; S.hop(f.x, f.y, .8); S.stuck = own = { x: hx, y: hy, a, L: L * .82, on: S.now, keep: true }; });
        S.run((t, dt) => {
            const g = S.hi;
            if (own && !own.keep)
                return false;
            if (t1 < 0) {
                const e = eta(c);
                if (!e)
                    return t < 2500;
                hx = e.x;
                hy = e.y;
                a = Math.atan2(hy - from.y, hx - from.x) + (seed ? .2 : 0);
                if (e.ms > 90)
                    return undefined;
                const q = 1 - e.ms / 90, D = 460 * (1 - q);
                shaft(g, hx - Math.cos(a) * D, hy - Math.sin(a) * D, a, L, 1, c.p);
                return undefined;
            }
            t1 += dt * 1000;
            if (t1 > 900)
                return false;
            const sway = Math.sin(t1 * .085) * .13 * Math.exp(-t1 / 130), left = 1 - part(t1, 620, 900);
            shaft(g, hx, hy, a + sway, L * .82, left, c.p);
            if (t1 > 620 && !sent) {
                sent = true;
                for (let i = 12; i--;) {
                    const q = rnd(.1, .9);
                    S.spark(hx - Math.cos(a) * L * q, hy - Math.sin(a) * L * q, rnd(-40, 40), rnd(-20, 60), 'paper', { life: rnd(.3, .6), len: .004, fall: 260 });
                }
            }
            return undefined;
        });
    },
    fist(c) {
        const { S } = c;
        carry(c, { hit: 0 });
        c.on.push((f) => { var _a, _b; S.hop(f.x, f.y, 1.7 * c.pow); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .9 * c.pow, f.dir.x * .5, 0); crack(S, f.x, f.y, { n: 5, len: 24, ms: 460, w: 1.2 }); for (let i = 20; i--;) {
            const v = fan(f.dir, 3.1, 130, 340);
            S.puff('dust', f.x + v.x * .05, f.y + v.y * .05, v.x, v.y, 7, rnd(14, 26), rnd(.22, .5), { lo: true, a: .8, drag: 6 });
        } });
    },
    whip(c) {
        const { S, from, m } = c;
        carry(c, { hit: m === 'elec' ? 1 : .6 });
        const col = c.p.c || (m === 'pierce' ? ['#5d7a34', '#bfd98a', '#26331a'] : m === 'elec' ? null : m === 'psy' ? ['#b13f92', '#ffd0ef', '#4a1540'] : ['#6b4a32', '#caa27c', '#2a1b12']);
        c.on.push((f) => S.run((t) => {
            if (t > 420)
                return false;
            const back = inn(part(t, 130, 420), 1.3), n = 26, pts = ([]), L = 1 - back, a = Math.atan2(f.y - from.y, f.x - from.x);
            for (let i = 0; i <= n; i++) {
                const u = i / n * L, s = Math.sin(u * 7 - t * .035) * 26 * (1 - u) * Math.min(1, t / 60) * (u * 3 > 1 ? 1 : u * 3);
                pts.push([mix(from.x, f.x, u) - Math.sin(a) * s, mix(from.y, f.y, u) + Math.cos(a) * s]);
            }
            if (col)
                limb(S.hi, pts, 9, col);
            if (m === 'pierce')
                for (let i = 3; i < n - 1; i += 2) {
                    const [x, y] = pts[i], [px, py] = pts[i - 1], b = Math.atan2(y - py, x - px) + (i % 4 === 1 ? 1 : -1) * 1.15, l = 9 * (1 - i / n) + 3;
                    S.hi.fillStyle = '#e6d9a8';
                    S.hi.beginPath();
                    S.hi.moveTo(x - Math.cos(a) * 2.4, y - Math.sin(a) * 2.4);
                    S.hi.lineTo(x + Math.cos(b) * l, y + Math.sin(b) * l);
                    S.hi.lineTo(x + Math.cos(a) * 2.4, y + Math.sin(a) * 2.4);
                    S.hi.fill();
                }
            if (!col)
                volt(S.hi, pts.flatMap((p, i) => (i ? [([p[0] + rnd(-5, 5), p[1] + rnd(-5, 5)])] : [p])), 2.4, 1 - back * .6);
            return undefined;
        }));
    },
    bleed(c) { const { S } = c; carry(c); c.on.push((f) => S.when(50, () => { for (let i = 14; i--;) {
        const v = fan(f.dir, .8, 90, 380);
        S.dot('d', f.x, f.y, v.x, v.y, { c: ['#d9574c', '#8f2b26'], r: rnd(1, 2.8), vz: rnd(90, 300), life: rnd(.4, .8) });
    } })); },
    shot(c) { const { S, from } = c; carry(c, { trail: 0, hit: 0 }); c.on.push((f) => { S.run((t) => { if (t > 70)
        return false; S.light(S.hi, from.x, from.y, 70, .8 * (1 - t / 70), '255, 200, 120'); const g = S.hi; g.strokeStyle = `rgba(255, 240, 205, ${.8 * (1 - t / 70)})`; g.lineWidth = 1.6; trace(g, [[from.x, from.y], [f.x, f.y]]); g.stroke(); return undefined; }); MATTER.pierce.hit(S, f.x, f.y, c.pow, f.dir, f.d, true); for (let i = 9; i--;) {
        const v = fan({ x: 0, y: -1 }, .7, 60, 300);
        S.puff('dust', from.x, from.y, v.x, v.y, 8, 26, rnd(.3, .6), { a: .8 });
    } S.hop(f.x, f.y, 1.1); }); },
    cut(c) { heavy(c); carry(c); },
    blunt(c) { heavy(c); carry(c); },
    pillar(c) {
        const { S, m } = c, w = c.p.w || 32, held = c.p.held || 380;
        carry(c, { trail: .5 });
        c.on.push((f) => {
            var _a, _b;
            crack(S, f.x, f.y, { n: 7, len: w * 1.1, ms: held + 420, hot: MATTER[m].rgb });
            S.hop(f.x, f.y, 1.3);
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7);
            S.run((t, dt) => {
                if (t > held)
                    return false;
                const g = 1 - part(t, held * .6, held);
                for (let i = Math.ceil(95 * dt * g); i--;) {
                    const a = rnd(-1, 1);
                    S.puff(m, f.x + a * w * .7, f.y + rnd(-4, 6), -a * 50, -rnd(190, 520) * g, 12, rnd(22, 40), rnd(.32, .6), { add: isGas(m), lo: Math.random() < .5, drag: 1.6 });
                }
                for (let i = Math.ceil(26 * dt); i--;)
                    S.spark(f.x + rnd(-w, w) * .6, f.y, rnd(-90, 90), -rnd(200, 620), RAMP_OF(m), { life: rnd(.4, .9), fall: 260 });
                return undefined;
            });
        });
    },
    heat(c) {
        const { S } = c;
        c.S.run((_, dt) => { if (c.first)
            return false; for (const d of c.dice)
            if (Math.random() < 20 * dt)
                S.spark(d.x, d.y, d.vx * .2 + rnd(-40, 40), d.vy * .2 + rnd(-40, 40), 'fire', { life: .3 }); return undefined; });
        c.each.push((x, y, k, dir, d, first) => {
            if (!first)
                return;
            MATTER.blunt.hit(S, x, y, .5 * c.pow, dir, d, false);
            for (let i = 16; i--;) {
                const v = fan(dir, 3, 60, 300);
                S.spark(x, y, v.x, v.y, 'fire', { life: rnd(.3, .7) });
            }
            S.run((t, dt) => {
                if (t > 1150)
                    return false;
                const q = t / 1150, a = Math.sin(Math.PI * Math.min(1, q * 1.25 + .12)) ** 1.2;
                if (Math.random() < 34 * dt * (.3 + a))
                    S.puff('fire', d.x + rnd(-d.r, d.r), d.y - d.r * .4, rnd(-8, 8), -rnd(40, 90), 4, rnd(9, 15), rnd(.3, .5), { add: true, a: .7 });
                return undefined;
            });
        });
    },
    freeze(c) {
        const { S } = c;
        carry(c, { trail: .8, hit: .4 });
        c.each.push((x, y, k, dir, d, first) => {
            if (!first)
                return;
            const tuft = [rnd(.3, 1.2), rnd(1.9, 2.9), rnd(3.6, 5.6)], spikes = tuft.flatMap((a, i) => Array.from({ length: 3 + (i === 1 ? 1 : 0) }, (_, j) => ({ a: a + (j - 1) * rnd(.2, .34), l: (j === 1 ? rnd(1.05, 1.5) : rnd(.35, .8)), w: rnd(5, 9), at: 100 + i * 70 + rnd(0, 90) })));
            let gone = false;
            S.run((t) => {
                if (t > 880)
                    return false;
                const g = S.lo;
                for (const p of spikes) {
                    const q = out(part(t, p.at, p.at + 180));
                    if (q <= 0)
                        continue;
                    ice(g, d.x + Math.cos(p.a) * d.r * .8, d.y + Math.sin(p.a) * d.r * .8, p.a, d.r * p.l * q, p.w * q);
                }
                return undefined;
            });
            S.when(870, () => { var _a, _b; if (gone)
                return; gone = true; for (const p of spikes)
                for (const u of [.5, 1.1])
                    S.shard(d.x + Math.cos(p.a) * d.r * (.8 + p.l * u * .7), d.y + Math.sin(p.a) * d.r * (.8 + p.l * u * .7), Math.cos(p.a) * rnd(60, 190), Math.sin(p.a) * rnd(60, 190), rnd(2, 4.6), ICE, { life: rnd(.35, .6) }); if (d.die.state === 'rest')
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 6 }); });
        });
    },
    knife(c) {
        const { S, from, m } = c;
        carry(c, { trail: .5, hit: m === 'cold' ? 1.2 : .5 });
        if (c.of)
            return;
        let hx = 0, hy = 0;
        S.run((t) => { const e = eta(c); if (c.first || t > 2500)
            return false; if (!e || e.ms > 150)
            return undefined; hx = e.x; hy = e.y; const a = Math.atan2(hy - from.y, hx - from.x), D = 520 * (e.ms / 150); ice(S.hi, hx - Math.cos(a) * (D + 62), hy - Math.sin(a) * (D + 62), a, 62, 11); return undefined; });
        c.on.push((f) => { hole(S, f.x, f.y, 4); boom(S, 'cold', f.x, f.y, 84, c.dice, .7); });
    },
    tether(c) {
        const { S, from } = c;
        carry(c, { trail: .6 });
        c.on.push((f) => { arc(S, () => [from.x, from.y, f.d.x, f.d.y], { ms: 950, w: 1.9, amp: .2, fork: 3 }); S.run((t, dt) => { if (t > 900)
            return false; if (Math.random() < 34 * dt)
            S.spark(f.d.x + rnd(-1, 1) * f.d.r, f.d.y + rnd(-1, 1) * f.d.r, rnd(-220, 220), rnd(-220, 220), 'elec', { life: rnd(.1, .25), fall: 0 }); return undefined; }); });
    },
    chain(c) {
        const { S, from, dice } = c;
        carry(c, { trail: .6, hit: .8 });
        c.on.push((f) => {
            arc(S, () => [from.x, from.y, f.d.x, f.d.y], { ms: 240, w: 3, amp: .16, fork: 5 });
            const rest = dice.filter((d) => d !== f.d);
            let a = f.d, i = 0;
            while (rest.length) {
                rest.sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y));
                const b = (rest.shift()), p = a;
                i++;
                S.when(i * 75, () => { var _a, _b; arc(S, () => [p.x, p.y, b.x, b.y], { ms: 300, w: 2.3, amp: .26, fork: 3 }); S.hop(b.x, b.y, .8); for (let j = 8; j--;)
                    S.spark(b.x, b.y, rnd(-330, 330), rnd(-330, 330), 'elec', { life: rnd(.1, .3) }); if (b.die.state === 'rest')
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, b.die, { h: 8 }); });
                a = b;
            }
        });
    },
    quake(c) {
        const { S, dice } = c;
        carry(c, { hit: .7 });
        c.on.push((f) => {
            for (let i = 0; i < 5; i++)
                S.when(i * 90, () => { var _a, _b; crack(S, f.x + rnd(-14, 14), f.y + rnd(-14, 14), { n: 4, len: 60 + i * 24, ms: 900 - i * 70, w: 2 - i * .2, dir: rnd(0, TAU) }); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .55); for (let j = 0; j < 4; j++) {
                    const a = rnd(0, TAU), r = 30 + i * 34;
                    S.hop(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r, .9);
                } });
            S.run((t, dt) => { if (t > 420)
                return false; for (let i = Math.ceil((c.p.up ? 80 : 44) * dt); i--;) {
                const a = rnd(0, TAU), r = rnd(10, 60 + t * .3);
                S.shard(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r * .9, Math.cos(a) * rnd(10, 90), Math.sin(a) * rnd(10, 90), rnd(2, c.p.up ? 9 : 5), STONE, { vz: rnd(240, c.p.up ? 760 : 480), life: rnd(.6, 1.1) });
                if (Math.random() < .5)
                    S.puff('dust', f.x + Math.cos(a) * r, f.y + Math.sin(a) * r, Math.cos(a) * 50, Math.sin(a) * 50 - 20, 9, rnd(22, 40), rnd(.5, .9), { lo: true, a: .8 });
            } return undefined; });
            S.when(200, () => { var _a, _b; for (const d of dice)
                if (d.die.state === 'rest')
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 8, turn: rnd(-.2, .2) }); });
        });
    },
    twist(c) {
        const { S, m } = c, wet = m === 'water', R = c.p.small ? 62 : 128, n = c.p.small ? 46 : 160;
        carry(c, { trail: .5, hit: .6 });
        c.on.push((f) => {
            var _a, _b;
            const T = 860, bits = Array.from({ length: n }, () => ({ a: rnd(0, TAU), r: rnd(.12, 1), v: rnd(7, 13), h: rnd(0, 1), s: rnd(.7, 2.1), l: rnd(.35, 1.15), h2: Math.random(), col: Math.round(rnd(-2.49, 2.49)) / 2 })), flat = !!c.p.flat, H = c.p.small ? 110 : flat ? 170 : 230;
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .4);
            S.run((t, dt) => {
                if (t > T)
                    return false;
                const q = t / T, on = Math.min(1, q * 5), off = inn(part(q, .74, 1)), g = S.hi;
                g.lineCap = 'round';
                for (const b of bits) {
                    b.a += b.v * (1.5 - b.r) * dt * 1.5;
                    const up = wet ? 0 : (b.h2 + t * .0011 * b.v * .16) % 1, lean = Math.sin(t * .006 + up * 3) * 16 * up, row = flat ? b.col * S.w * .36 : 0;
                    const r = wet ? R * (b.r * (1 - .35 * Math.sin(Math.PI * q)) + off * 1.6) * on : R * (flat ? .5 : .16 + up * .84) * (.8 + .3 * b.r) * (1 + off * .7) * on, sq = wet ? .62 : .3, z = wet ? 0 : up * H * on, cx = f.x + lean + row, cy = f.y - z;
                    const x = cx + Math.cos(b.a) * r, y = cy + Math.sin(b.a) * r * sq, x2 = cx + Math.cos(b.a - b.l) * r, y2 = cy + Math.sin(b.a - b.l) * r * sq;
                    g.globalAlpha = (1 - off) * (flat ? .55 + .45 * b.h : .35 + .5 * b.h) * on * (wet ? 1 : Math.sin(Math.PI * Math.min(1, up * 1.04)) ** .5 * (Math.sin(b.a) > 0 ? 1 : .45));
                    g.strokeStyle = wet ? (b.h > .5 ? '#d8f3ff' : '#7fc0dd') : b.h > .5 ? '#eef2f6' : '#a9b4c2';
                    g.lineWidth = b.s;
                    g.beginPath();
                    g.moveTo(x2, y2);
                    g.quadraticCurveTo(cx + Math.cos(b.a - b.l / 2) * r * 1.09, cy + Math.sin(b.a - b.l / 2) * r * sq * 1.09, x, y);
                    g.stroke();
                }
                g.globalAlpha = 1;
                if (Math.random() < 14 * dt) {
                    const a = rnd(0, TAU);
                    S.hop(f.x + Math.cos(a) * R, f.y + Math.sin(a) * R * .7, .6);
                }
                if (wet && Math.random() < 40 * dt * (1 - off)) {
                    const a = rnd(0, TAU);
                    S.puff('water', f.x + Math.cos(a) * R * .8, f.y + Math.sin(a) * R * .5, -Math.sin(a) * 240, Math.cos(a) * 150, 12, 30, .4, { lo: true, a: .8 });
                }
                if (Math.random() < 30 * dt * on * (1 - off)) {
                    const a = rnd(0, TAU);
                    if (wet)
                        S.dot('d', f.x + Math.cos(a) * R, f.y + Math.sin(a) * R * .62, -Math.sin(a) * 260, Math.cos(a) * 160, { c: WATER, r: rnd(1, 3), life: .5, vz: rnd(60, 240) });
                    else
                        S.shard(f.x + Math.cos(a) * R * .8, f.y + Math.sin(a) * R * .5, -Math.sin(a) * 280, Math.cos(a) * 170, rnd(1.4, 3), STONE, { vz: rnd(60, 260) });
                }
                return undefined;
            });
            for (const d of c.dice)
                S.when(420, () => { var _a, _b; if (d.die.state === 'rest')
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 10, turn: .5 }); });
        });
    },
    volley(c) {
        const { S, from } = c;
        if (c.of) {
            carry(c, { trail: 0 });
            return;
        }
        carry(c, { trail: 0, hit: .8 });
        c.on.push((f) => {
            const list = Array.from({ length: 22 }, (_, i) => { const a = rnd(0, TAU), r = 100 * Math.sqrt(Math.random()); return { x: f.x + Math.cos(a) * r, y: f.y + Math.sin(a) * r * .85, at: i * 15 + rnd(0, 24), a: c.p.cone ? Math.atan2(f.y - from.y, f.x - from.x) + rnd(-.3, .3) : 1.2 + rnd(-.16, .16), hit: false, s: rnd(.75, 1) }; });
            S.run((t) => {
                if (t > 1000)
                    return false;
                for (const p of list) {
                    if (t < p.at)
                        continue;
                    const q = clamp((t - p.at) / 70), D = 380 * (1 - q), sway = q < 1 ? 0 : Math.sin((t - p.at) * .1) * .12 * Math.exp(-(t - p.at - 70) / 110), left = 1 - part(t, 640 + p.at * .4, 860 + p.at * .4);
                    if (q === 1 && !p.hit) {
                        p.hit = true;
                        hole(S, p.x, p.y, 1.8);
                        S.hop(p.x, p.y, .35);
                        for (let i = 4; i--;)
                            S.spark(p.x, p.y, rnd(-160, 160), rnd(-160, 160), 'steel', { life: rnd(.15, .35) });
                    }
                    if (left > 0)
                        shaft(S.hi, p.x - Math.cos(p.a) * D, p.y - Math.sin(p.a) * D, p.a + sway, 56 * p.s, left, {});
                }
                return undefined;
            });
        });
    },
    blades(c) {
        const { S } = c;
        carry(c, { hit: .5 });
        c.on.push((f) => {
            var _a, _b;
            const a0 = rnd(0, TAU), n = 6;
            S.hop(f.x, f.y, 1);
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .35);
            S.run((t, dt) => {
                if (t > 640)
                    return false;
                const g = S.hi, grow = out(part(t, 0, 110)), q = out(part(t, 40, 520), 1.8), off = part(t, 400, 640), v = (1 - q) ** .8;
                for (let i = 0; i < n; i++) {
                    const a = a0 + (i / n) * TAU + q * 4.6, sq = .84, r0 = 20 + off * 26, L = 88 * grow;
                    g.globalCompositeOperation = 'lighter';
                    for (let j = 0; j < 9; j++) {
                        const b = a - j * .085 * v * 1.6, b2 = b - .085 * v * 1.6;
                        g.fillStyle = `rgba(150, 128, 255, ${.3 * (1 - j / 9) * (1 - off)})`;
                        g.beginPath();
                        g.moveTo(f.x + Math.cos(b) * (r0 + L * .35), f.y + Math.sin(b) * (r0 + L * .35) * sq);
                        g.lineTo(f.x + Math.cos(b) * (r0 + L), f.y + Math.sin(b) * (r0 + L) * sq);
                        g.lineTo(f.x + Math.cos(b2) * (r0 + L), f.y + Math.sin(b2) * (r0 + L) * sq);
                        g.lineTo(f.x + Math.cos(b2) * (r0 + L * .35), f.y + Math.sin(b2) * (r0 + L * .35) * sq);
                        g.fill();
                    }
                    g.globalCompositeOperation = 'source-over';
                    g.save();
                    g.translate(f.x + Math.cos(a) * r0, f.y + Math.sin(a) * r0 * sq);
                    g.scale(1, sq);
                    g.rotate(a);
                    g.globalAlpha = 1 - off;
                    sword(g, L, '#f6f3ff', '#9c89ff');
                    g.restore();
                    g.globalAlpha = 1;
                    if (Math.random() < 34 * dt * v)
                        S.spark(f.x + Math.cos(a) * (r0 + L), f.y + Math.sin(a) * (r0 + L) * sq, -Math.sin(a) * 360, Math.cos(a) * 320, 'force', { fall: 0, life: rnd(.15, .35), len: .03 });
                }
                return undefined;
            });
        });
    },
    cards(c) {
        const { S, from } = c;
        carry(c, { trail: .2, hit: .6 });
        const list = Array.from({ length: 22 }, (_, i) => ({ a: -Math.PI / 2 + ((i * 7) % 22 / 21 - .5) * 1.25 + rnd(-.06, .06), d: rnd(210, 480), at: i * 11, s: rnd(0, TAU), red: i % 2, done: false }));
        S.run((t) => { if (t > 1000)
            return false; const g = S.hi; for (const k of list) {
            const q = clamp((t - k.at) / 300);
            if (q <= 0)
                continue;
            const u = out(q, 1.6), x = from.x + Math.cos(k.a) * k.d * u, y = from.y + Math.sin(k.a) * k.d * u, end = part(t, 640 + k.at, 860 + k.at);
            if (end >= 1)
                continue;
            if (q === 1 && !k.done) {
                k.done = true;
                S.hop(x, y, .35);
                for (let i = 3; i--;)
                    S.spark(x, y, rnd(-130, 130), rnd(-130, 130), 'force', { life: .2, fall: 0 });
            }
            g.save();
            g.translate(x, y);
            g.rotate(k.a + k.s + q * 12);
            g.scale(1.75 * (1 - end), 1.75 * (q < 1 ? .35 + .65 * Math.abs(Math.cos(q * 16 + k.s)) : 1 - end * .5));
            g.fillStyle = '#f7f1e3';
            g.fillRect(-6, -9, 12, 18);
            g.strokeStyle = 'rgba(40, 30, 60, .5)';
            g.lineWidth = .8;
            g.strokeRect(-6, -9, 12, 18);
            g.fillStyle = k.red ? '#c0414a' : '#2f2742';
            g.beginPath();
            g.moveTo(0, -4.6);
            g.lineTo(3, 0);
            g.lineTo(0, 4.6);
            g.lineTo(-3, 0);
            g.fill();
            g.restore();
        } return undefined; });
    },
    saber(c) {
        const { S, m, from } = c, L = c.p.big ? 150 : c.p.thin ? 74 : 112, col = m === 'psy' ? ['#ffe6f6', '#ff7fd0'] : c.p.rift ? ['#2a1b3d', '#d9c2ff'] : ['#f5f2ff', '#9c89ff'];
        carry(c, { trail: .5, hit: .8 });
        let hx = 0, hy = 0, side = c.of % 2 ? -1 : 1, land = -1;
        c.on.push((f) => { hx = f.x; hy = f.y; land = 0; cut(S, f.x, f.y, c.p.big ? 1.3 : .9, -Math.PI / 2 + side * .5, { len: L, hot: MATTER[m].rgb, ramp: RAMP_OF(m), w: 13, bend: .1 }); if (c.p.big)
            crack(S, f.x, f.y, { n: 6, len: 44, hot: MATTER[m].rgb }); });
        S.run((t, dt) => {
            const g = S.hi;
            let up = 1, fade = 1;
            if (land < 0) {
                const e = eta(c);
                if (!e)
                    return t < 2500;
                hx = e.x;
                hy = e.y;
                if (e.ms > 210)
                    return undefined;
                up = inn(clamp(e.ms / 210), .6);
                fade = clamp((210 - e.ms) / 70);
            }
            else {
                land += dt * 1000;
                up = -part(land, 0, 60) * .22;
                fade = 1 - part(land, 90, 330);
                if (fade <= 0)
                    return false;
            }
            const a = -Math.PI / 2 + side * (.5 + up * 1.5), px = hx + side * -L * .42, py = hy + L * .72;
            const at = Math.atan2(hy - py, hx - px) + (a + Math.PI / 2 - side * .5);
            g.save();
            g.translate(px, py);
            g.rotate(at);
            g.globalAlpha = fade;
            sword(g, L, col[0], col[1]);
            g.restore();
            g.globalAlpha = 1;
            return undefined;
        });
        void from;
    },
    hand(c) {
        const { S } = c;
        carry(c, { trail: .8 });
        c.on.push((f) => { const d = f.d; let shut = false; S.run((t) => { var _a, _b; if (t > 900)
            return false; const come = out(part(t, 0, 190)), grip = both2(part(t, 190, 330)), gone = part(t, 620, 900), g = S.hi; g.globalAlpha = come * (1 - gone); bones(g, d.x + 12, d.y + 46 + (1 - come) * 60, d.r, grip, gone); g.globalAlpha = 1; if (t > 330 && !shut) {
            shut = true;
            if (d.die.state === 'rest')
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 5, turn: .12 });
            S.hop(d.x, d.y, .5);
        } if (gone > 0 && Math.random() < .5)
            S.spark(d.x + rnd(-22, 30), d.y + rnd(0, 60), rnd(-20, 20), rnd(10, 60), 'necro', { life: rnd(.3, .6), len: .004, fall: 160 }); return undefined; }); });
    },
    bell(c) {
        const { S } = c;
        carry(c, { trail: .7, hit: .7 });
        c.on.push((f) => { for (let w = 0; w < 3; w++)
            S.when(w * 260, () => { var _a, _b, _c, _d; const k = 1 - w * .28; S.hop(f.d.x, f.d.y, 1.3 * k); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7 * k); peal(S, f.d.x, f.d.y, { R: 128 * k, k: .9 * k, ms: 620, n: 2, rgb: '196, 170, 232' }); if (f.d.die.state === 'rest')
                (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, f.d.die, { h: 5 * k, turn: (w % 2 ? -.12 : .12) }); for (let i = Math.round(34 * k); i--;) {
                const a = rnd(0, TAU), r = f.d.r * 1.1, v = rnd(150, 230);
                S.spark(f.d.x + Math.cos(a) * r, f.d.y + Math.sin(a) * r, Math.cos(a) * v, Math.sin(a) * v, 'necro', { fall: 0, life: rnd(.3, .5), drag: 1.8, len: .012, lo: true });
            } }); });
    },
    wither(c) {
        const { S, dice, p } = c;
        carry(c, { trail: .8 });
        c.on.push((f) => {
            crack(S, f.x, f.y, { n: 11, len: 74 * c.pow ** .5, ms: 1050, w: 1.1, rgb: '206, 190, 214' });
            S.run((t, dt) => { if (t > 620)
                return false; for (let i = Math.ceil(56 * dt); i--;) {
                const a = rnd(0, TAU), r = rnd(24, 96), d = dice[(Math.random() * dice.length) | 0], x = f.x + Math.cos(a) * r, y = f.y + Math.sin(a) * r;
                const s = p.dry ? S.dot('h', x, y, 0, 0, { pts: [-3, -1, 2, -2.4, 3, 1.4, -1, 2], c: ['#cdbca0', '#8f7f69', ''], r: 3, life: rnd(.5, .9), spin: rnd(-8, 8), drag: 1.6 }) : S.spark(x, y, rnd(-20, 20), rnd(-40, 0), 'necro', { life: rnd(.4, .8), fall: 0, drag: 1.5, len: .02 });
                s.to = { x: d.x, y: d.y, k: 26 };
            } return undefined; });
            if (p.bloom)
                S.when(560, () => { for (let i = 9; i--;) {
                    const a = rnd(0, TAU), r = rnd(20, 70), x = f.x + Math.cos(a) * r, y = f.y + Math.sin(a) * r, s = rnd(.7, 1.2), d = rnd(0, 180);
                    S.run((t) => { if (t > 900)
                        return false; flower(S.lo, x, y, 8 * s * out(part(t, d, d + 260)) * (1 - inn(part(t, 640, 900))), a); return undefined; });
                } });
        });
    },
    spirits(c) {
        const { S, m } = c;
        carry(c, { trail: .7 });
        if (c.of)
            return;
        const col = m === 'necro' ? '186, 160, 220' : '255, 220, 140';
        c.on.push((f) => {
            const ghosts = Array.from({ length: 4 }, (_, i) => ({ a: (i / 4) * TAU, r: rnd(74, 96), v: rnd(3.4, 4.3), s: rnd(0, 6) }));
            S.run((t, dt) => {
                if (t > 1250)
                    return false;
                const on = Math.min(1, t / 160) * (1 - part(t, 880, 1250)), far = out(part(t, 0, 260));
                S.lo.globalCompositeOperation = 'lighter';
                S.hi.globalCompositeOperation = 'lighter';
                for (const s of ghosts) {
                    s.a += s.v * dt;
                    const r = s.r * far * (1 + .16 * Math.sin(t * .006 + s.s)), y = Math.sin(s.a) * r * .74;
                    guard(y > 0 ? S.hi : S.lo, f.x + Math.cos(s.a) * r, f.y + y, Math.atan2(Math.cos(s.a) * .74, -Math.sin(s.a)), t * .012 + s.s, 1.35 + .3 * Math.sin(s.a), on, col, m === 'necro');
                }
                S.lo.globalCompositeOperation = 'source-over';
                S.hi.globalCompositeOperation = 'source-over';
                return undefined;
            });
        });
    },
    cage(c) {
        const { S, m, p } = c;
        carry(c, { hit: p.net ? .3 : 1 });
        c.on.push((f) => { const d = f.d, n = 9, net = p.net; S.run((t) => { if (t > 1000)
            return false; const g = S.hi, off = part(t, 800, 1000); g.lineCap = 'round'; for (let i = 0; i < n; i++) {
            const q = out(part(t, 90 + i * 28, 210 + i * 28));
            if (q <= 0)
                continue;
            const a = (i / n) * TAU, R = d.r * 1.7, x = d.x + Math.cos(a) * R, y = d.y + Math.sin(a) * R;
            g.globalAlpha = 1 - off;
            g.strokeStyle = net ? '#c9ad7f' : m === 'psy' ? '#ff9fdc' : '#d9d0ec';
            g.lineWidth = net ? 1.6 : 3;
            g.beginPath();
            g.moveTo(x, y);
            g.quadraticCurveTo(d.x + Math.cos(a) * R * .72, d.y + Math.sin(a) * R * .72 - 16 * q, mix(x, d.x, q), mix(y, d.y, q) - 7 * q);
            g.stroke();
            if (net)
                for (const u of [.4, .75]) {
                    const b = a + TAU / n;
                    g.beginPath();
                    g.moveTo(d.x + Math.cos(a) * R * u, d.y + Math.sin(a) * R * u);
                    g.lineTo(d.x + Math.cos(b) * R * u, d.y + Math.sin(b) * R * u);
                    g.stroke();
                }
            else {
                g.strokeStyle = 'rgba(255, 250, 255, .9)';
                g.lineWidth = 1;
                g.stroke();
            }
        } g.globalAlpha = 1; return undefined; }); S.when(360, () => { var _a, _b; if (d.die.state === 'rest')
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 4, turn: .1 }); S.hop(d.x, d.y, .7); }); if (!net)
            S.when(810, () => { for (let i = 22; i--;) {
                const a = rnd(0, TAU);
                S.spark(d.x + Math.cos(a) * d.r * 1.6, d.y + Math.sin(a) * d.r * 1.6, Math.cos(a) * rnd(60, 280), Math.sin(a) * rnd(60, 280), RAMP_OF(m), { life: rnd(.2, .5) });
            } }); });
    },
    spikes(c) {
        const { S } = c;
        carry(c, { hit: .7 });
        c.on.push((f) => { const list = Array.from({ length: 34 }, () => { const a = rnd(0, TAU), r = 16 + 104 * Math.sqrt(Math.random()); return { x: f.x + Math.cos(a) * r, y: f.y + Math.sin(a) * r * .86, at: r * 2.2 + rnd(0, 60), h: rnd(12, 26), t: rnd(-.3, .3), up: false }; }).sort((a, b) => a.y - b.y); S.run((t) => { if (t > 1100)
            return false; const g = S.lo; for (const p of list) {
            const k = out(part(t, p.at, p.at + 80)) * (1 - inn(part(t, 760 + p.at * .4, 960 + p.at * .4)));
            if (t > p.at && !p.up) {
                p.up = true;
                if (Math.random() < .5)
                    S.hop(p.x, p.y, .45);
                S.shard(p.x, p.y, rnd(-70, 70), rnd(-60, 30), rnd(1.4, 3), STONE);
            }
            if (k <= 0)
                continue;
            const tx = p.x + Math.sin(p.t) * p.h, ty = p.y - p.h * k * 1.25;
            g.fillStyle = '#5f4a2c';
            g.beginPath();
            g.moveTo(p.x - 4, p.y);
            g.lineTo(tx, ty);
            g.lineTo(p.x + 4, p.y + 1);
            g.fill();
            g.fillStyle = '#b79a66';
            g.beginPath();
            g.moveTo(p.x - 4, p.y);
            g.lineTo(tx, ty);
            g.lineTo(p.x, p.y + .6);
            g.fill();
        } return undefined; }); });
    },
    orb(c) {
        const { S, m, dice } = c;
        carry(c, { trail: .6 });
        S.run(() => { if (c.first)
            return false; const p = mid(dice), g = S.hi, R = p.r * 2.1; g.strokeStyle = `rgba(${MATTER[m].rgb}, .8)`; g.lineWidth = 1.6; g.beginPath(); g.arc(p.x, p.y, R, 0, 6.3); g.stroke(); g.strokeStyle = 'rgba(255, 255, 255, .85)'; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.arc(p.x, p.y, R * .8, 3.6, 4.5); g.stroke(); return undefined; });
        c.on.push((f) => { for (let i = 20; i--;) {
            const v = fan(f.dir, 3.1, 90, 420);
            S.shard(f.x, f.y, v.x, v.y, rnd(1.6, 5), ['rgba(255,255,255,.75)', `rgba(${MATTER[m].rgb}, .55)`, 'rgba(255,255,255,.9)']);
        } boom(S, m, f.x, f.y, 72, dice, .55); });
    },
    mend(c) {
        const { S, from, dice, p } = c;
        carry(c);
        if (p.word)
            c.on.push((f) => {
                S.run((t, dt) => { if (t > 380)
                    return false; for (let i = Math.ceil(90 * dt); i--;) {
                    const s = S.spark(from.x + rnd(-40, 40), from.y - 10, rnd(-60, 60), -rnd(200, 420), 'heal', { life: rnd(.5, .8), fall: 0, drag: .9, len: .03 });
                    s.to = { x: f.d.x, y: f.d.y, k: 9 };
                } return undefined; });
            });
        if (p.big)
            c.on.push((f) => { S.hop(f.x, f.y, 1); S.run((t) => { if (t > 900)
                return false; ray(S.lo, 'heal', f.d.x + 20, -20, f.d.x, f.d.y, 34 * Math.sin(Math.PI * clamp(t / 900)), t, { a: .8 }); return undefined; }); });
        if (p.many)
            c.on.push(() => S.when(330, () => { dice.forEach((d, i) => S.when(i * 60, () => { var _a, _b; for (let j = 12; j--;) {
                const a = rnd(0, TAU);
                S.spark(d.x + Math.cos(a) * d.r, d.y + Math.sin(a) * d.r, Math.cos(a) * rnd(60, 190), Math.sin(a) * rnd(60, 190), 'heal', { fall: -50, life: rnd(.4, .8), len: .012 });
            } if (d.die.state === 'rest')
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 6 }); })); }));
        c.on.push((f) => { const a = rnd(-.5, .5), L = p.knit ? 74 : 46, y = f.y + f.d.r * 1.9; S.run((t) => { if (t > 760)
            return false; const q = part(t, 160, 700), g = S.lo; g.lineCap = 'round'; for (const s of [-1, 1]) {
            const x0 = f.x + Math.cos(a) * L * s, y0 = y + Math.sin(a) * L * s, x1 = f.x + Math.cos(a) * L * s * q, y1 = y + Math.sin(a) * L * s * q;
            void x1;
            void y1;
            const e = 1 - q;
            if (e <= 0)
                continue;
            g.strokeStyle = `rgba(255, 190, 160, ${.8 * Math.min(1, t / 90)})`;
            g.lineWidth = 2.2 * e + .4;
            trace(g, [[f.x, y], [mix(f.x, x0, e), mix(y, y0, e)]]);
            g.stroke();
            if (Math.random() < .5)
                S.spark(mix(f.x, x0, e), mix(y, y0, e), rnd(-30, 30), rnd(-60, -10), 'heal', { life: rnd(.2, .5), fall: 0, len: .01 });
        } return undefined; }); });
    },
    splash(c) { const { S, m } = c, w = m === 'heal' ? ['#ffb0a4', '#c94f4a'] : CHUNK[m]; carry(c, { trail: .5 }); c.on.push((f) => { for (let i = 22; i--;) {
        const v = fan(f.dir, 2.8, 60, 380);
        S.dot('d', f.x, f.y, v.x, v.y, { c: w, r: rnd(1.2, 4.4), vz: rnd(120, 420), life: rnd(.5, .9) });
    } for (let i = 12; i--;) {
        const v = fan(f.dir, 3, 90, 380);
        S.shard(f.x, f.y, v.x, v.y, rnd(1.6, 4), ['rgba(255,255,255,.8)', 'rgba(190,220,230,.5)', 'rgba(255,255,255,.9)']);
    } }); },
    mark(c) {
        const { S, dice } = c;
        heavy(c);
        carry(c, { trail: 0, hit: .8 });
        for (const d of dice)
            S.run(aim4(S, d));
    },
    curse(c) {
        const { S } = c;
        carry(c, { trail: .8 });
        c.each.push((x, y, k, dir, d, first) => { if (!first)
            return; const th = Array.from({ length: 6 }, (_, i) => ({ a: (i / 6) * TAU + rnd(-.3, .3), r: rnd(70, 120), s: rnd(-1, 1) })); S.run((t) => { if (t > 760)
            return false; const g = S.hi, go = out(part(t, 0, 180)), pull = inn(part(t, 260, 480)), off = part(t, 520, 760); for (const h of th) {
            const pts = ([]);
            for (let i = 0; i <= 14 * go; i++) {
                const u = i / 14, r = mix(h.r * (1 - pull * .8), d.r * .5, u), a = h.a + h.s * Math.sin(u * 4 + t * .006) * .5 * (1 - pull);
                pts.push([d.x + Math.cos(a) * r, d.y + Math.sin(a) * r]);
            }
            if (pts.length < 2)
                continue;
            g.globalAlpha = 1 - off;
            g.lineCap = 'round';
            trace(g, pts);
            g.strokeStyle = 'rgba(28, 14, 40, .8)';
            g.lineWidth = 3.4;
            g.stroke();
            g.strokeStyle = '#c7a6ea';
            g.lineWidth = 1.3;
            g.stroke();
            g.globalAlpha = 1;
        } return undefined; }); S.when(480, () => { var _a, _b; if (d.die.state === 'rest')
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 7, turn: .2 }); S.hop(d.x, d.y, .7); for (let i = 14; i--;) {
            const v = fan({ x: 0, y: -1 }, 3.1, 60, 260);
            S.spark(d.x, d.y, v.x, v.y, 'necro', { life: rnd(.2, .5), fall: 0 });
        } }); });
    },
    smite(c) {
        const { S } = c;
        carry(c, { trail: .6 });
        c.on.push((f) => { var _a, _b; S.hop(f.x, f.y, 1.3); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6); crack(S, f.x, f.y, { n: 7, len: 44, hot: '255, 220, 130' }); S.run((t, dt) => { if (t > 380)
            return false; const q = t / 380, w = 26 * (1 - q) ** .7; ray(S.lo, 'rad', f.x, f.y, f.x + 10, f.y - 300 * out(clamp(q * 3)), w, t, { a: 1 - q * .5, q0: inn(q, 2) * .8, core: CORE.rad }); if (Math.random() < 90 * dt)
            S.spark(f.x + rnd(-12, 12), f.y, rnd(-70, 70), -rnd(160, 520), 'rad', { fall: 0, life: rnd(.3, .6) }); return undefined; }); });
    },
};
const CORE = ({ fire: '255, 250, 226', cold: '250, 254, 255', elec: '255, 255, 255', acid: '250, 255, 214', poi: '240, 252, 200', force: '250, 248, 255', necro: '236, 226, 246', rad: '255, 255, 246', moon: '252, 254, 255', sick: '252, 255, 230', psy: '255, 240, 250', snd: '250, 252, 255', heal: '255, 250, 242', water: '244, 252, 255' });
const both2 = (q) => q * q * (3 - 2 * q);
const h2 = (l) => Math.cos(l[0].a) * 5;
let veilTex = null;
function veil() {
    if (veilTex)
        return veilTex;
    veilTex = document.createElement('canvas');
    veilTex.width = 4;
    veilTex.height = 128;
    const g = (veilTex.getContext('2d')), q = g.createLinearGradient(0, 0, 0, 128);
    q.addColorStop(0, 'rgba(255, 196, 80, 0)');
    q.addColorStop(.55, 'rgba(255, 214, 118, .3)');
    q.addColorStop(.86, 'rgba(255, 238, 186, .78)');
    q.addColorStop(.93, 'rgba(255, 252, 236, .95)');
    q.addColorStop(1, 'rgba(255, 226, 150, 0)');
    g.fillStyle = q;
    g.fillRect(0, 0, 4, 128);
    return veilTex;
}
function guard(g, x, y, a, t, k, on, col, torn) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(k, k);
    const flap = Math.sin(t), n = torn ? 4 : 6;
    for (const s of [-1, 1]) {
        const b = 1.28 + .34 * flap, tip = 34, tx = Math.cos(b) * tip - 7, ty = s * Math.sin(b) * tip, q = g.createLinearGradient(2, 0, tx, ty);
        q.addColorStop(0, `rgba(${col}, ${.85 * on})`);
        q.addColorStop(1, `rgba(${col}, ${.12 * on})`);
        g.fillStyle = q;
        g.beginPath();
        g.moveTo(6, s * 2);
        g.quadraticCurveTo(tx * .4 + 14, ty * .62, tx, ty);
        for (let i = 1; i <= n; i++) {
            const u = i / n, ex = mix(tx, -11, u), ey = mix(ty, s * 2, u), out0 = (torn ? 9 : 5.5) * (1 - u * .4);
            g.quadraticCurveTo(mix(tx, -11, u - .5 / n) - out0 * 1.7, mix(ty, s * 2, u - .5 / n) + s * out0 * .1, ex + 2.5, ey);
        }
        g.closePath();
        g.fill();
        g.strokeStyle = `rgba(255, 252, 240, ${.6 * on})`;
        g.lineWidth = .9;
        g.beginPath();
        g.moveTo(6, s * 2);
        g.quadraticCurveTo(tx * .4 + 14, ty * .62, tx, ty);
        g.stroke();
    }
    const robe = g.createLinearGradient(8, 0, -34, 0);
    robe.addColorStop(0, `rgba(255, 252, 240, ${on})`);
    robe.addColorStop(1, `rgba(${col}, 0)`);
    g.fillStyle = robe;
    g.beginPath();
    g.moveTo(9, 0);
    g.quadraticCurveTo(4, 5, -8, 3.6);
    g.quadraticCurveTo(-20, 5 + 3 * flap, -34, 3 * flap);
    g.quadraticCurveTo(-20, -4 + 3 * flap, -8, -3.6);
    g.quadraticCurveTo(4, -5, 9, 0);
    g.fill();
    g.restore();
}
function jet(S, m, x, y, vx, vy) {
    const u = Math.random(), lo = u < .6;
    if (m === 'cold') {
        if (u < .45)
            S.puff('cold', x, y, vx, vy, 9, rnd(26, 40), rnd(.35, .6), { lo, a: .6, drag: 2 });
        else if (u < .75)
            S.shard(x, y, vx, vy, rnd(1.6, 4), ICE, { z: 20, vz: rnd(0, 200), life: rnd(.4, .7) });
        else
            S.spark(x, y, vx, vy, 'cold', { fall: 60, len: .012 });
        return;
    }
    if (m === 'acid' || m === 'water') {
        S.dot('d', x, y, vx, vy, { c: m === 'acid' ? ACID : WATER, r: rnd(1, 3.6), z: 20, vz: rnd(0, 220), life: rnd(.35, .7), lo });
        return;
    }
    if (m === 'snd') {
        S.spark(x, y, vx, vy, 'snd', { fall: 0, vz: rnd(0, 200), len: .02 });
        return;
    }
    if (m === 'poi') {
        S.puff('poi', x, y, vx * .8, vy * .8, 10, rnd(28, 44), rnd(.5, .9), { lo, a: .8, drag: 2.4 });
        return;
    }
    if (CHUNK[m] && !isGas(m) && m !== 'necro') {
        S.shard(x, y, vx, vy, rnd(1.6, 4), CHUNK[m], { z: 20, vz: rnd(0, 240) });
        return;
    }
    if (u < .75)
        S.puff(m, x, y, vx, vy, 9, rnd(22, 38), rnd(.28, .5), { lo, add: isGas(m), drag: 2 });
    else
        S.spark(x, y, vx, vy, RAMP_OF(m), { fall: 60 });
}
export function glare(S, m, x, y, R, k) {
    const [lit, far] = { rad: ['255, 244, 204', '255, 196, 72'], moon: ['250, 252, 255', '176, 200, 246'], sick: ['248, 255, 216', '186, 216, 96'], heal: ['255, 222, 166', '255, 138, 84'] }[m] || ['', ''];
    const rays = Array.from({ length: Math.round(12 + R / 8) }, () => ({ a: rnd(0, TAU), l: rnd(.6, 1.35), w: rnd(.02, .085), d: rnd(0, 90), turn: rnd(-.16, .16) }));
    S.run((t) => {
        if (t > 560)
            return false;
        const g = S.hi;
        g.globalCompositeOperation = 'lighter';
        S.light(g, x, y, R * (.5 + .5 * out(clamp(t / 160))), k * (1 - part(t, 90, 420)) ** 1.4, lit);
        for (const b of rays) {
            const go = part(t, b.d, b.d + 110), end = part(t, 150 + b.d, 470 + b.d);
            if (go <= 0 || end >= 1)
                continue;
            const a = b.a + b.turn * t * .002, l = R * b.l * out(go), s0 = R * b.l * inn(end, 1.5) * .8, w = b.w * (1 - end * .7), q = g.createRadialGradient(x, y, s0, x, y, l + 1);
            q.addColorStop(0, `rgba(${lit}, ${.9 * k * (1 - end)})`);
            q.addColorStop(1, `rgba(${far}, 0)`);
            g.fillStyle = q;
            g.beginPath();
            g.moveTo(x + Math.cos(a) * s0, y + Math.sin(a) * s0);
            g.lineTo(x + Math.cos(a - w) * l, y + Math.sin(a - w) * l);
            g.lineTo(x + Math.cos(a + w) * l, y + Math.sin(a + w) * l);
            g.fill();
        }
        g.globalCompositeOperation = 'source-over';
        return undefined;
    });
    for (let i = Math.round(R * .34 * k); i--;) {
        const a = rnd(0, TAU), v = rnd(160, 760);
        S.spark(x, y, Math.cos(a) * v, Math.sin(a) * v, m, { life: rnd(.25, .7), fall: 0 });
    }
}
export function boom(S, m, x, y, R, dice, k = 1) {
    var _a, _b, _c, _d, _e, _f;
    const n = k * (R / 130);
    S.hop(x, y, 1.6 * k);
    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.1 * k);
    S.when(60, () => { for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        S.hop(x + Math.cos(a) * R * .8, y + Math.sin(a) * R * .8, .7 * k);
    } });
    if (m === 'cold') {
        for (let i = Math.round(34 * n); i--;) {
            const a = rnd(0, TAU), v = rnd(120, 560);
            S.shard(x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(2.4, 7.5), ICE, { vz: rnd(140, 460) });
        }
        blow(S, 'cold', x, y, Math.round(22 * n), 80, R * 4, 16, R * .42, .75, { lo: true, a: .6 });
        blow(S, 'cold', x, y, 5, 10, 60, 14, R * .4, .3, { a: .7 });
        return;
    }
    if (m === 'snd') {
        peal(S, x, y, { R: R * 1.35, k: 1.3 * k, ms: 560, n: 4, gap: 84 });
        for (const w of [0, 70, 140])
            S.when(w, () => MATTER.snd.hit(S, x, y, 1.6 * k, { x: 0, y: -1 }, null, false));
        crack(S, x, y, { n: 10, len: R * .75, ms: 720 });
        for (let i = Math.round(34 * n); i--;) {
            const a = rnd(0, TAU), v = rnd(160, 620);
            S.shard(x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(1.6, 4.6), GLASS);
        }
        return;
    }
    if (m === 'acid' || m === 'water') {
        const c = m === 'acid' ? ACID : WATER;
        for (let i = Math.round(52 * n); i--;) {
            const a = rnd(0, TAU), v = rnd(60, 560);
            S.dot('d', x, y, Math.cos(a) * v, Math.sin(a) * v, { c, r: rnd(1.4, 6), vz: rnd(120, 480), life: rnd(.5, 1) });
        }
        blow(S, m, x, y, Math.round(12 * n), 60, 300, 14, R * .3, .5, { a: .7 });
        return;
    }
    if (m === 'blunt') {
        crack(S, x, y, { n: 10, len: R * .7, ms: 800, w: 1.8 });
        for (let i = Math.round(26 * n); i--;) {
            const a = rnd(0, TAU), v = rnd(80, 420);
            S.shard(x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(2.4, 7), STONE, { vz: rnd(200, 560) });
        }
        blow(S, 'dust', x, y, Math.round(18 * n), 80, 360, 12, R * .34, .7, { lo: true, a: .8 });
        return;
    }
    if (m === 'elec') {
        for (let i = 0; i < 9 * n; i++) {
            const a = (i / (9 * n)) * TAU + rnd(-.3, .3), l = rnd(.6, 1.15) * R;
            arc(S, () => [x, y, x + Math.cos(a) * l + rnd(-8, 8), y + Math.sin(a) * l * .92 + rnd(-8, 8)], { ms: rnd(170, 330), w: 2, fork: 3, hi: i % 2 === 0 });
        }
        S.run((t) => { if (t > 120)
            return false; S.light(S.lo, x, y, R * 1.2, .75 * (1 - t / 120), '170, 208, 255'); return undefined; });
        for (let i = 34; i--;) {
            const a = rnd(0, TAU), v = rnd(150, 700);
            S.spark(x, y, Math.cos(a) * v, Math.sin(a) * v, 'elec', { life: rnd(.12, .4) });
        }
        return;
    }
    if (m === 'necro') {
        for (let i = Math.round(40 * n); i--;) {
            const a = rnd(0, TAU), r = rnd(.4, 1.25) * R, p = S.puff('necro', x + Math.cos(a) * r, y + Math.sin(a) * r, -Math.sin(a) * 120, Math.cos(a) * 120, rnd(16, 34), 6, rnd(.45, .95), { lo: i % 4 > 0, a: .8, drag: 1.6 });
            p.to = { x, y, k: 46 };
        }
        return;
    }
    if (m === 'poi') {
        blow(S, 'poi', x, y, Math.round(30 * n), 60, R * 3.2, 18, R * .46, 1.05, { lo: true, a: .75 });
        blow(S, 'poi', x, y, 7, 20, 120, 14, R * .36, .7, { a: .6 });
        return;
    }
    if (m === 'rad' || m === 'moon' || m === 'sick') {
        glare(S, m, x, y, R, k);
        for (const d of dice)
            if (d.die.state === 'rest')
                (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 9 });
        return;
    }
    S.run((t) => { if (t > 260)
        return false; const q = t / 260; S.lo.globalCompositeOperation = 'lighter'; S.light(S.lo, x, y, R * (1 + .5 * q), .55 * k * (1 - q) ** 1.5, MATTER[m].rgb); S.lo.globalCompositeOperation = 'source-over'; return undefined; });
    blow(S, m, x, y, Math.round(8 * n) + 2, 0, 70, R * .2, R * .62, .3, { add: true });
    blow(S, m, x, y, Math.round(26 * n), R * 1.2, R * 4.6, R * .1, R * .32, m === 'fire' ? .62 : .42, { add: true, lo: true, drag: 4.4 });
    blow(S, m, x, y, Math.round(12 * n), R * .8, R * 3.2, R * .1, R * .26, m === 'fire' ? .55 : .36, { add: true, drag: 4.4 });
    for (let i = Math.round(46 * n); i--;) {
        const a = rnd(0, TAU), v = rnd(120, 760);
        S.spark(x, y, Math.cos(a) * v, Math.sin(a) * v, RAMP_OF(m), { life: rnd(.3, .95) });
    }
    if (m === 'fire')
        patch(S, 'fire', x, y, R * .34, 1);
    for (const d of dice)
        if (d.die.state === 'rest')
            (_f = (_e = S.tray) === null || _e === void 0 ? void 0 : _e.bump) === null || _f === void 0 ? void 0 : _f.call(_e, d.die, { h: 9 });
}
function drain(c, f) {
    const { S, from } = c;
    for (let i = 30; i--;)
        S.when(120 + i * 16, () => { const p = S.spark(f.d.x + rnd(-8, 8), f.d.y + rnd(-8, 8), rnd(-130, 130), rnd(-40, 80), 'blood', { life: 1.1, fall: 0, drag: 1.4, len: .035, r: rnd(.8, 2) }); p.to = { x: from.x, y: from.y, k: 9 }; S.run(() => { if (p.t >= p.life)
            return false; if (Math.hypot(p.x - from.x, p.y - from.y) < 16) {
            p.t = p.life;
            return false;
        } return undefined; }); });
}
function shaft(g, x, y, a, L, left, p) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.globalAlpha = Math.min(1, left * 1.6);
    const l = L * left;
    g.lineCap = 'butt';
    g.strokeStyle = 'rgba(10, 6, 14, .5)';
    g.lineWidth = 3.6;
    g.beginPath();
    g.moveTo(-l, 2);
    g.lineTo(0, 1);
    g.stroke();
    g.strokeStyle = p.wood || '#b98d5a';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-l, 0);
    g.lineTo(0, 0);
    g.stroke();
    g.strokeStyle = 'rgba(255, 232, 190, .6)';
    g.lineWidth = .8;
    g.beginPath();
    g.moveTo(-l, -.8);
    g.lineTo(0, -.8);
    g.stroke();
    if (left > .5)
        for (const s of [-1, 1]) {
            g.fillStyle = s < 0 ? p.quill || '#efe6d6' : p.quill2 || '#b7aa95';
            g.beginPath();
            g.moveTo(-l, 0);
            g.lineTo(-l - 7, s * 6);
            g.lineTo(-l + 9, s * 5.4);
            g.lineTo(-l + 15, 0);
            g.closePath();
            g.fill();
        }
    g.restore();
    g.globalAlpha = 1;
}
export function knife(g, s) {
    g.fillStyle = '#f3efe6';
    g.beginPath();
    g.moveTo(s, 0);
    g.lineTo(-s * .1, -s * .16);
    g.lineTo(-s * .2, 0);
    g.fill();
    g.fillStyle = '#a7a099';
    g.beginPath();
    g.moveTo(s, 0);
    g.lineTo(-s * .1, s * .16);
    g.lineTo(-s * .2, 0);
    g.fill();
    g.fillStyle = '#5b3d2a';
    g.fillRect(-s * .72, -s * .07, s * .56, s * .14);
    g.fillStyle = '#c9a35c';
    g.fillRect(-s * .22, -s * .22, s * .08, s * .44);
}
void jag;
void puff;
function heavy(c) { const sum = c.dice.reduce((n, d) => { var _a, _b, _c; return n + (((_a = d.die.shape) === null || _a === void 0 ? void 0 : _a.n) || ((_b = d.die.shape) === null || _b === void 0 ? void 0 : _b.sides) || +String(((_c = d.die.shape) === null || _c === void 0 ? void 0 : _c.id) || '').replace(/\D/g, '') || 6); }, 0) / (c.pow > 1.2 ? 2 : 1); c.pow *= clamp(.72 + sum * .05, .85, 1.4); }
function ice(g, x, y, a, l, w) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = '#a9cdf2';
    g.beginPath();
    g.moveTo(0, -w / 2);
    g.lineTo(l * .7, -w * .34);
    g.lineTo(l, 0);
    g.lineTo(l * .66, w * .4);
    g.lineTo(0, w / 2);
    g.fill();
    g.fillStyle = '#eef7ff';
    g.beginPath();
    g.moveTo(0, -w / 2);
    g.lineTo(l * .7, -w * .34);
    g.lineTo(l, 0);
    g.lineTo(0, w * .04);
    g.fill();
    g.strokeStyle = 'rgba(255,255,255,.8)';
    g.lineWidth = .8;
    g.beginPath();
    g.moveTo(0, w * .04);
    g.lineTo(l, 0);
    g.stroke();
    g.restore();
}
function sword(g, L, a, b) {
    const w = Math.max(3, L * .055);
    g.fillStyle = a;
    g.beginPath();
    g.moveTo(L * .2, -w);
    g.lineTo(L * .88, -w * .7);
    g.lineTo(L, 0);
    g.lineTo(L * .2, 0);
    g.fill();
    g.fillStyle = b;
    g.beginPath();
    g.moveTo(L * .2, w);
    g.lineTo(L * .88, w * .7);
    g.lineTo(L, 0);
    g.lineTo(L * .2, 0);
    g.fill();
    g.fillRect(L * .16, -w * 2.6, L * .04, w * 5.2);
    g.fillRect(0, -w * .5, L * .16, w);
    g.fillStyle = a;
    g.beginPath();
    g.arc(0, 0, w * .8, 0, 6.3);
    g.fill();
}
function bones(g, x, y, r, q, gone) {
    g.lineCap = 'round';
    const bone = (x0, y0, x1, y1, w) => { g.strokeStyle = 'rgba(24, 16, 32, .7)'; g.lineWidth = w + 2.4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = '#e9e2d3'; g.lineWidth = w; g.stroke(); g.fillStyle = '#e9e2d3'; for (const [a, b] of [[x0, y0], [x1, y1]]) {
        g.beginPath();
        g.arc(a, b, w * .72, 0, 6.3);
        g.fill();
    } };
    for (let i = 0; i < 5; i++) {
        const u = i === 4 ? 1.25 : (i - 1.5) / 1.5, bx = x + u * r * .75, by = y - (i === 4 ? 2 : 12), a0 = i === 4 ? -.7 : -Math.PI / 2 + u * .34, l = r * (i === 4 ? .62 : .82 - Math.abs(u) * .1), fall = gone * (10 + i * 7);
        const x1 = bx + Math.cos(a0) * l, y1 = by + Math.sin(a0) * l, a1 = a0 - (i === 4 ? 1.5 * q : u * .7 * q), l2 = l * (.8 - .42 * q), x2 = x1 + Math.cos(a1) * l2, y2 = y1 + Math.sin(a1) * l2;
        bone(x + u * 7, y + 16 + fall, bx, by + fall, 4.4);
        bone(bx, by + fall, x1, y1 + fall, 4);
        bone(x1, y1 + fall, x2, y2 + fall, 3.4);
        if (q < .95)
            bone(x2, y2 + fall, x2 + Math.cos(a1) * l2 * .5 * (1 - q), y2 + Math.sin(a1) * l2 * .5 * (1 - q) + fall, 2.8);
    }
}
export function flower(g, x, y, r, a) { if (r < .4)
    return; for (let i = 0; i < 5; i++) {
    const b = a + (i / 5) * TAU;
    g.fillStyle = i % 2 ? '#ffd3e2' : '#ffb6cf';
    g.beginPath();
    g.ellipse(x + Math.cos(b) * r * .62, y + Math.sin(b) * r * .62, r * .6, r * .36, b, 0, 6.3);
    g.fill();
} g.fillStyle = '#ffe48f'; g.beginPath(); g.arc(x, y, r * .3, 0, 6.3); g.fill(); }
export function aim4(S, d) {
    let still = 0, struck = -1, T = 0;
    const turn = rnd(.5, .9);
    return (t, dt) => {
        var _a, _b, _c, _d;
        if (t > 3600 || d.die.state === 'out')
            return false;
        if (d.die.state === 'rest')
            still += dt * 1000;
        const e = (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.eta) === null || _b === void 0 ? void 0 : _b.call(_a, d.die);
        if (e)
            T = t + e.ms;
        const near = struck >= 0 ? 1 : Math.min(.96, inn(part(t, 40, T || 380), 1.7)), g = S.hi, R = d.r * mix(3, 1.28, near);
        if (struck < 0 && (d.hits || still > 60)) {
            struck = 0;
            S.hop(d.x, d.y, .9);
            (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.thud) === null || _d === void 0 ? void 0 : _d.call(_c, .3);
            for (let i = 0; i < 4; i++) {
                const a = i * (TAU / 4);
                for (let j = 6; j--;) {
                    const v = fan({ x: Math.cos(a), y: Math.sin(a) }, .7, 70, 320);
                    S.spark(d.x + Math.cos(a) * R, d.y + Math.sin(a) * R, v.x, v.y, 'blood', { life: rnd(.2, .5) });
                }
            }
        }
        if (struck >= 0)
            struck += dt * 1000;
        if (struck > 620)
            return false;
        const a0 = turn * (1 - near) * 2.4, on = Math.min(1, t / 90), end = struck < 0 ? 0 : part(struck, 340, 620);
        for (let i = 0; i < 4; i++) {
            const a = a0 + i * (TAU / 4), L = d.r * .62 * (1 - end), r0 = R - (struck >= 0 ? L * .35 : 0), c = Math.cos(a), s = Math.sin(a), w = 4.6;
            g.globalAlpha = on;
            g.fillStyle = 'rgba(30, 6, 8, .75)';
            g.beginPath();
            g.moveTo(d.x + c * r0, d.y + s * r0 + 1.2);
            g.lineTo(d.x + c * (r0 + L) - s * w, d.y + s * (r0 + L) + c * w + 1.2);
            g.lineTo(d.x + c * (r0 + L) + s * w, d.y + s * (r0 + L) - c * w + 1.2);
            g.fill();
            g.fillStyle = '#ff7a66';
            g.beginPath();
            g.moveTo(d.x + c * r0, d.y + s * r0);
            g.lineTo(d.x + c * (r0 + L) - s * w * .8, d.y + s * (r0 + L) + c * w * .8);
            g.lineTo(d.x + c * (r0 + L * .86), d.y + s * (r0 + L * .86));
            g.lineTo(d.x + c * (r0 + L) + s * w * .8, d.y + s * (r0 + L) - c * w * .8);
            g.fill();
            g.strokeStyle = '#ffd6c8';
            g.lineWidth = 1;
            g.beginPath();
            g.moveTo(d.x + c * r0, d.y + s * r0);
            g.lineTo(d.x + c * (r0 + L * .86), d.y + s * (r0 + L * .86));
            g.stroke();
            if (struck < 0) {
                g.strokeStyle = 'rgba(255, 122, 102, .75)';
                g.lineWidth = 1.4;
                g.beginPath();
                g.arc(d.x, d.y, R + L * .5, a + .34, a + TAU / 4 - .34);
                g.stroke();
            }
            g.globalAlpha = 1;
        }
        return undefined;
    };
}
function knifeAt(g, x, y, a, l, w) {
    if (l < 2)
        return;
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = '#8f8a86';
    g.beginPath();
    g.moveTo(-l * .5, 0);
    g.lineTo(-l * .42, w * .5);
    g.lineTo(l * .3, w * .42);
    g.lineTo(l * .5, 0);
    g.closePath();
    g.fill();
    g.fillStyle = '#fbf7ee';
    g.beginPath();
    g.moveTo(-l * .5, 0);
    g.lineTo(-l * .42, -w * .5);
    g.lineTo(l * .3, -w * .42);
    g.lineTo(l * .5, 0);
    g.closePath();
    g.fill();
    g.restore();
}
function stone(g, x, y, rock, a, k) {
    const p = rock.map((v) => ([x + Math.cos(v.a + a) * v.r * k, y + Math.sin(v.a + a) * v.r * k])), cx = x - rock[0].r * .22, cy = y - rock[0].r * .26;
    g.lineJoin = 'round';
    trace(g, p);
    g.closePath();
    g.fillStyle = '#6f6257';
    g.fill();
    p.forEach((v, i) => { const n = p[(i + 1) % p.length], mx = (v[0] + n[0]) / 2 - x, my = (v[1] + n[1]) / 2 - y, l = clamp(.5 - (mx + my) / (rock[0].r * k * 2.6)); g.fillStyle = `rgb(${Math.round(mix(70, 214, l))}, ${Math.round(mix(60, 200, l))}, ${Math.round(mix(54, 178, l))})`; g.beginPath(); g.moveTo(cx, cy); g.lineTo(...v); g.lineTo(...n); g.closePath(); g.fill(); });
    trace(g, p);
    g.closePath();
    g.strokeStyle = 'rgba(24, 18, 16, .8)';
    g.lineWidth = 1;
    g.stroke();
}
