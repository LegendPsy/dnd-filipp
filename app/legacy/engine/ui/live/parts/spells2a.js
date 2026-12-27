// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells2a.js
import { part, mix, inn, out, both, rnd, clamp, press, shove } from '../kit.js';
import { tug, gather } from '../holds/world.js';
import { coat, foe, round, some } from '../holds/first.js';
import { card, carry, other } from '../ways.js';
import { blaze } from './redo2.js';
import { often, timed, times } from './circle1-draw.js';
import { at, beast, flame, hash, hawkFly, leaf, print, sprout } from './druid-draw.js';
import { catEye, cobra, crown, dagger, devil, hound, key, lightBeast, lightOwl, line, link, mouse, note, padlock, pixieDragon, road, sneaker, stag, thorn, thought, twig, wisp } from './spells2a-draw.js';
import { enhance } from './beasts2.js';
import { calm } from './calm.js';
import { visit } from './trace.js';
const TAU = Math.PI * 2;
const GLOW = ['#fffef4', '#ffe7a6', '#e2ad54'], GRIT = ['#fff0c4', '#cfa764'], SILVER = ([[.4, '#ffffff'], [.8, '#d5def0'], [1, '#9aa8c4']]);
const cards = (w) => w.list.filter((p) => p.el !== w.me.el && card(p));
const rest = (w, ...skip) => cards(w).filter((p) => !skip.some((s) => s.el === p.el)).map((p) => p.el);
const css = ({ x = 0, y = 0, r = 0, sx = 1, sy = 1 }) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
const go = (w, p, T0, T1, f, n = 36) => w.S.move(p.el, [...Array.from({ length: n }, (_, i) => ({ transform: css(f(mix(T0, T1, i / n))) })), { transform: 'none' }], { delay: T0, duration: T1 - T0, easing: 'linear' });
const on = (g, p, { x = 0, y = 0, r = 0, sx = 1, sy = 1 }, f) => { g.save(); g.translate(p.x + x, p.y + y); g.rotate(r * Math.PI / 180); g.scale(sx, sy); f(); g.restore(); };
const hump = (t, a, b) => Math.sin(part(t, a, b) * Math.PI);
const roomy = (w, need, far) => { const d = (p) => Math.abs(Math.hypot(p.x - w.me.x, p.y - w.me.y) - far); return w.list.filter((p) => p.el !== w.me.el && card(p) && p.t - w.view.t > need).sort((a, b) => d(a) - d(b))[0] || foe(w, far); };
const dust = (w, x, y, b, n) => { for (let i = 0; i < n; i++) {
    const s = i % 2 ? 1 : -1;
    w.F.puff('dust', x + s * b * rnd(.2, 1), y, s * rnd(40, 200), rnd(-50, 0), 5 * w.k, rnd(11, 20) * w.k, rnd(.25, .5), { a: .8 });
} };
export const airBubble = timed((w) => {
    const { S, F, hi: g, lo, me, view: v, k } = w, WRAP = 420, RISE = 430, FULL = 860, DRY = 1420, GONE = 1720, END = 1900, H = Math.min(v.t + v.h - me.t + 70 * k, v.h), near = cards(w);
    const level = (t) => mix(v.t + v.h + 24, v.t + v.h - H, both(part(t, RISE, FULL)) - inn(part(t, DRY, GONE), 1.7) * 1.02);
    const surf = (x, t) => level(t) + (Math.sin(x / 46 + t / 130) * 5 + Math.sin(x / 19 - t / 90) * 2.4) * k;
    const film = (t) => {
        const blow = out(part(t, 40, 250), 1.6), hug = both(part(t, 230, WRAP)), sit = inn(part(t, GONE, END), 1.8), r = 27 * k * blow, wob = (.09 * (1 - part(t, WRAP, 900) * .7)) * (1 - sit);
        return Array.from({ length: 46 }, (_, i) => { const q = i / 46, a = q * TAU - Math.PI / 2, [x, y] = round(me, q, mix(13, 1, sit) * k), z = 1 + wob * Math.sin(a * 3 + t / 62) + wob * .6 * Math.sin(a * 2 - t / 85); return [mix(me.x + Math.cos(a) * r * z, me.x + (x - me.x) * mix(1, z, .5), hug), mix(me.t - r * .86 + Math.sin(a) * r * z, me.y + (y - me.y) * mix(1, z, .8), hug)]; });
    };
    return { ms: END - 60, begin() {
            go(w, me, 0, 460, (t) => ({ sx: 1 - .05 * hump(t, 30, 260) + .03 * hump(t, 260, 420), sy: 1 + .09 * hump(t, 30, 260) - .07 * hump(t, 260, 420) }), 20);
            go(w, me, RISE + 120, GONE, (t) => { const z = both(part(t, RISE + 120, FULL)) * (1 - both(part(t, DRY, GONE))); return { y: Math.sin(t / 150) * 5 * z - 3 * z, r: Math.sin(t / 190) * 1.8 * z }; });
            for (const p of near) {
                const top = part(p.y, v.t + v.h, v.t + v.h - H), A = mix(RISE, FULL, top * .8 + .1), B = mix(GONE, DRY, top * .8);
                if (B - A < 200 || p.y < v.t + v.h - H)
                    continue;
                const s = hash(p.x + p.y);
                go(w, p, A, B, (t) => { const z = hump(t, A, B) ** .5; return { x: Math.sin(t / 170 + s * 9) * 5 * z, y: Math.cos(t / 210 + s * 5) * 3 * z, r: Math.sin(t / 200 + s * 7) * 1.7 * z }; }, 26);
            }
        }, step(t) {
            if (t >= END)
                return;
            const pts = film(t), path = () => { g.beginPath(); for (const [x, y] of pts)
                g.lineTo(x, y); g.closePath(); }, Y = level(t);
            if (Y < v.t + v.h + 10) {
                lo.save();
                lo.beginPath();
                lo.rect(v.l, v.t, v.w, v.h);
                for (const [i, [x, y]] of pts.entries())
                    if (i)
                        lo.lineTo(x, y);
                    else
                        lo.moveTo(x, y);
                lo.closePath();
                lo.clip('evenodd');
                const l = lo.createLinearGradient(0, Y, 0, v.t + v.h);
                l.addColorStop(0, 'rgba(120, 214, 236, .46)');
                l.addColorStop(.25, 'rgba(46, 136, 184, .5)');
                l.addColorStop(1, 'rgba(16, 62, 112, .62)');
                lo.fillStyle = l;
                lo.beginPath();
                lo.moveTo(v.l, v.t + v.h + 2);
                const n = Math.ceil(v.w / 14);
                for (let i = 0; i <= n; i++)
                    lo.lineTo(v.l + v.w * i / n, surf(v.l + v.w * i / n, t));
                lo.lineTo(v.l + v.w, v.t + v.h + 2);
                lo.closePath();
                lo.fill();
                for (const [lw, col, d] of ([[5 * k, 'rgba(190, 240, 252, .4)', 3], [1.8, 'rgba(255, 255, 255, .9)', 0]])) {
                    lo.strokeStyle = col;
                    lo.lineWidth = lw;
                    lo.beginPath();
                    for (let i = 0; i <= n; i++)
                        lo.lineTo(v.l + v.w * i / n, surf(v.l + v.w * i / n, t) + d);
                    lo.stroke();
                }
                lo.restore();
                for (let i = times((t < FULL || t > DRY ? 1.4 : .5) * w.f); i--;) {
                    const x = v.l + rnd(0, v.w), y = rnd(Y + 12, v.t + v.h), r = rnd(1.4, 4.2) * k;
                    F.dot('d', x, y, rnd(-8, 8), rnd(-130, -60), { c: ['rgba(214, 246, 255, .85)', 'rgba(130, 206, 232, .55)'], r, life: rnd(.25, .6), drag: .4 });
                }
                for (let i = times(1.2); i--;) {
                    const x = v.l + rnd(0, v.w);
                    F.dot('d', x, surf(x, t), rnd(-50, 50), rnd(-150, -40), { c: ['#f0fcff', '#7cc6e4'], r: rnd(1, 2.6) * k, fall: 700, life: rnd(.2, .4) });
                }
            }
            path();
            const f = g.createRadialGradient(me.x - me.w * .1, me.y - me.h * .3, 4, me.x, me.y, me.w * .62);
            f.addColorStop(0, 'rgba(255, 255, 255, 0)');
            f.addColorStop(.72, 'rgba(190, 236, 255, .05)');
            f.addColorStop(1, 'rgba(226, 250, 255, .3)');
            g.fillStyle = f;
            g.fill();
            path();
            g.strokeStyle = 'rgba(16, 40, 66, .55)';
            g.lineWidth = 4.4;
            g.stroke();
            g.lineCap = 'round';
            for (let i = 0; i < 46; i += 2) {
                const h = (i / 46 * 360 * 2 + t / 5) % 360;
                g.strokeStyle = `hsl(${(170 + 120 * Math.sin(h / 57)).toFixed(0)}, 90%, 82%)`;
                g.lineWidth = 2.3;
                g.beginPath();
                for (let j = 0; j <= 2; j++) {
                    const [x, y] = pts[(i + j) % 46];
                    g.lineTo(x, y);
                }
                g.stroke();
            }
            for (const [a, b, lw] of [[37, 42, 4], [43, 44, 3]]) {
                g.strokeStyle = 'rgba(255, 255, 255, .92)';
                g.lineWidth = lw * Math.min(1, k);
                g.beginPath();
                for (let i = a; i <= b; i++) {
                    const [x, y] = pts[i];
                    g.lineTo(x + (me.x - x) * .055, mix(y, y > me.t - 40 ? me.y : y, .16));
                }
                g.stroke();
            }
            if (t > GONE + 70 && t < GONE + 90) {
                press(S, me.el, .35);
                for (let i = 0; i < 16; i++) {
                    const [x, y, nx, ny] = round(me, i / 16, 4);
                    F.dot('d', x, y, nx * rnd(60, 150), ny * rnd(60, 150) - 30, { c: ['#f4fdff', '#9ad8ee'], r: rnd(1, 2.2) * k, fall: 420, life: rnd(.25, .4) });
                }
            }
        } };
});
export const darkvision = timed((w) => {
    const { S, lo, hi: g, me, view: v, k } = w, DUSK = 260, OPEN = 300, A = 540, B = 1400, DAWN = 1480, END = 1800, r = Math.min(18 * k, me.h * .42), R = Math.hypot(v.w, v.h);
    const base = Math.atan2(v.y - me.y, v.x - me.x), all = cards(w).map((p) => { const a = Math.atan2(p.y - me.y, p.x - me.x) - base; return { p, a: Math.atan2(Math.sin(a), Math.cos(a)), d: Math.hypot(p.x - me.x, p.y - me.y) }; }), lo0 = Math.min(-.5, ...all.map((x) => x.a)) - .15, hi0 = Math.max(.5, ...all.map((x) => x.a)) + .15, seen = all.map((x) => ({ p: x.p, at: mix(A, B - 160, part(x.a, lo0, hi0) * .88 + x.d / R * .12) }));
    const gaze = (t) => base + mix(lo0, hi0, part(t, A, B - 120)), dark = (t) => .86 * both(part(t, 0, DUSK)) * (1 - both(part(t, DAWN, END - 40)));
    return { ms: END - 40, begin() {
            for (const { p, at: T } of seen)
                S.move(p.el, [{ filter: 'none' }, { filter: 'grayscale(1) brightness(1.25) contrast(1.05)', offset: .06 }, { filter: 'grayscale(1) brightness(1.1)', offset: .8 }, { filter: 'none' }], { delay: T, duration: END - T, easing: 'linear' });
            go(w, me, A, B, (t) => { const a = gaze(t), z = Math.min(part(t, A, A + 120), 1 - part(t, B - 160, B)); return { x: Math.cos(a) * 4 * z, y: Math.sin(a) * 3 * z, r: Math.cos(a) * 1.6 * z }; }, 28);
        }, step(t) {
            const d = dark(t);
            if (t >= END || d <= .004)
                return;
            const hole = seen.map((s) => ({ ...s, q: both(part(t, s.at, s.at + 130)) })), col = (a) => `rgba(9, 11, 28, ${a.toFixed(3)})`;
            lo.fillStyle = col(d);
            lo.beginPath();
            lo.rect(v.l, v.t, v.w, v.h);
            lo.roundRect(me.l, me.t, me.w, me.h, 10);
            for (const { p, q } of hole)
                if (q > 0)
                    lo.roundRect(p.l, p.t, p.w, p.h, 10);
            lo.fill('evenodd');
            for (const { p, q } of hole)
                if (q > 0) {
                    lo.fillStyle = col(d * mix(1, .16, q));
                    lo.beginPath();
                    lo.roundRect(p.l, p.t, p.w, p.h, 10);
                    lo.fill();
                    if (q < 1) {
                        lo.strokeStyle = `rgba(214, 244, 150, ${.9 * Math.sin(q * Math.PI)})`;
                        lo.lineWidth = 2;
                        lo.stroke();
                    }
                }
            lo.fillStyle = col(d * .5);
            lo.beginPath();
            lo.roundRect(me.l, me.t, me.w, me.h, 10);
            lo.fill();
            const a = gaze(t), z = Math.min(part(t, A - 80, A + 60), 1 - part(t, B - 160, B - 40));
            if (z > 0) {
                lo.save();
                lo.translate(me.x, me.y);
                lo.rotate(a);
                const l = lo.createLinearGradient(0, 0, 230 * k, 0);
                l.addColorStop(0, `rgba(206, 246, 120, ${.24 * z})`);
                l.addColorStop(1, 'rgba(206, 246, 120, 0)');
                lo.fillStyle = l;
                lo.beginPath();
                lo.moveTo(0, -r * .5);
                lo.lineTo(230 * k, -74 * k);
                lo.lineTo(230 * k, 74 * k);
                lo.lineTo(0, r * .5);
                lo.closePath();
                lo.fill();
                lo.restore();
            }
            const wide = both(part(t, OPEN + 70, OPEN + 230)) * (1 - both(part(t, DAWN, DAWN + 130))), lid = out(part(t, OPEN - 40, OPEN + 90), 1.6) * (1 - inn(part(t, DAWN + 120, END - 60), 1.6)) * (1 - hump(t, 960, 1040)), look = ([Math.cos(a) * z, Math.sin(a) * z]);
            for (const s of [-1, 1]) {
                g.globalAlpha = .55 * lid;
                w.F.light(g, me.x + s * r * 1.45, me.y, r * 2.4, .5 * lid, '190, 240, 90');
                g.globalAlpha = 1;
                catEye(g, me.x + s * r * 1.45 + look[0] * 3, me.y + look[1] * 2, r, lid, wide, look, s);
            }
        } };
});
const EAGLE = { hi: '#fffbe6', mid: '#ffe6a2', low: '#f3bd57', bar: 'rgba(150, 92, 24, .55)', edge: 'rgba(74, 44, 14, .9)' };
const NATURE = {
    con: { run: 60, move: (t) => ({ y: 5 * hump(t, 190, 330) - 5 * hump(t, 60, 190) + 5 * hump(t, 470, 610) - 5 * hump(t, 330, 470), r: 3 * Math.sin(t / 88) * (1 - part(t, 420, 640)), sx: 1 + .07 * hump(t, 0, 640), sy: 1 + .08 * hump(t, 0, 640) }) },
    str: { run: 52, move: (t) => { const a = part(t, 40, 260), b = inn(part(t, 260, 340), 1.8), c = both(part(t, 370, 620)); return { x: (-9 * both(a) + 27 * b) * (1 - c), y: 3 * hump(t, 260, 360), r: (-5 * both(a) + 11 * b) * (1 - c) }; } },
    dex: { run: 46, move: (t) => ({ x: 20 * Math.sin(part(t, 60, 560) * TAU), y: -26 * hump(t, 60, 310) - 18 * hump(t, 310, 560), r: 9 * Math.sin(part(t, 60, 560) * TAU), sx: 1 - .05 * hump(t, 60, 310), sy: 1 + .07 * hump(t, 60, 310) - .12 * hump(t, 0, 60) }) },
    cha: { run: 60, move: (t) => ({ y: -20 * both(part(t, 40, 300)) * (1 - both(part(t, 420, 640))), sx: 1 + .1 * hump(t, 60, 640), sy: 1 + .1 * hump(t, 60, 640) }) },
    int: { run: 42, move: (t) => ({ x: 9 * Math.sin(part(t, 40, 440) * TAU), r: -7 * Math.sin(part(t, 40, 440) * TAU), y: -9 * hump(t, 470, 620) }) },
    wis: { run: 60, move: (t) => ({ r: 15 * both(part(t, 60, 200)) - 30 * both(part(t, 300, 470)) + 15 * both(part(t, 540, 650)) }) },
};
export const enhanceAbility = timed((w) => {
    var _a;
    const { S, F, hi: g, me, view: v, k } = w, way = NATURE[(_a = w.opts) === null || _a === void 0 ? void 0 : _a.way] ? w.opts.way : 'con', nat = NATURE[way], air = way === 'cha' || way === 'wis', dir = me.x > v.x ? 1 : -1, s = 58 * k, IN = 560, ms = IN + 680, x0 = dir > 0 ? v.l - s * 1.4 : v.l + v.w + s * 1.4, y0 = air ? Math.max(v.t + s * .7, me.t - 130 * k) : me.t + me.h + 6 * k, bear = beast('brown-bear');
    const draw = (x, y, z, a, t) => at(g, x, y, a, z, z, () => {
        if (way === 'cha')
            at(g, 0, 0, dir * Math.PI / 2, 1, 1, () => hawkFly(g, s * .95, .9, Math.sin(t / 60), 0, EAGLE));
        else if (way === 'wis')
            lightOwl(g, s * .8, Math.sin(t / 52), Math.sin(t / 200) * .2, GLOW);
        else if (way === 'con')
            bear(g, 0, 0, s * 1.05, GLOW, dir, t / nat.run, 1);
        else
            lightBeast(g, way === 'str' ? 'bull' : way === 'dex' ? 'cat' : 'fox', s * (way === 'str' ? 1 : .72), dir, t / nat.run, 1, GLOW);
    });
    let hit = false, step = 0;
    return { ms, begin() { go(w, me, IN - 20, IN + 700, (t) => { const n = nat.move(t - IN); return n; }, 48); S.move(me.el, [{ filter: 'none' }, { filter: 'brightness(1.6) sepia(.5) saturate(1.5)', offset: .1 }, { filter: 'brightness(1.25) sepia(.3) saturate(1.3)', offset: .7 }, { filter: 'none' }], { delay: IN - 20, duration: 960, easing: 'linear' }); }, step(t, o) {
            if (t < IN) {
                const q = part(t, 0, IN), leap = part(t, IN - 170, IN), x = mix(x0, me.x, q ** .9), gy = air ? mix(y0, me.y, inn(q, 2)) - Math.sin(q * Math.PI) * 16 * k : y0 + (me.y - y0 + s * .3) * leap - Math.sin(leap * Math.PI) * 40 * k, z = 1 - .55 * inn(leap, 2);
                F.light(g, x, gy - (air ? 0 : s * .4), s * 1.1, .4, '255, 216, 130');
                draw(x, gy, z, air ? 0 : -dir * .5 * hump(t, IN - 170, IN + 60), t);
                if (!air && leap <= 0 && t > step) {
                    step = t + nat.run * 3.1;
                    for (const p of cards(w))
                        if (p.el !== me.el && Math.abs(p.x - x) < p.w * .5 && Math.abs(p.t - y0) < 26)
                            tug(S, p.el, 0, way === 'con' || way === 'str' ? 3 : 1.4, 160);
                    for (let i = 0; i < 4; i++)
                        F.spark(x - dir * s * rnd(0, .5), y0, -dir * rnd(20, 110), rnd(-90, -10), 'gold', { life: rnd(.2, .4) });
                }
                if (often(.8))
                    F.spark(x - dir * s * .5, gy - s * rnd(.1, .6), -dir * rnd(10, 60), rnd(-20, 20), 'gold', { life: rnd(.3, .5), fall: 20 });
                return;
            }
            if (!hit) {
                hit = true;
                shove(S, me, { push: way === 'con' || way === 'str' ? 9 : 4, far: 100, list: rest(w) });
                for (let i = 0; i < 24; i++) {
                    const [x, y, nx, ny] = round(me, i / 24, 0);
                    F.spark(x, y, nx * rnd(60, 220), ny * rnd(60, 220) - 20, 'gold', { fall: 60 });
                }
                if (way === 'str')
                    S.when(S.now + 335, () => shove(S, me, { push: 9, far: 90, list: rest(w) }));
            }
            const n = nat.move(t - IN), [X, Y, q] = w.pull(me.x, me.y, o), z = 1 - q;
            if (q >= 1)
                return;
            g.save();
            g.translate(X + (n.x || 0) * z, Y + (n.y || 0) * z);
            g.rotate((n.r || 0) * z * Math.PI / 180);
            g.scale((n.sx || 1) * mix(1, .12, q), (n.sy || 1) * mix(1, .12, q));
            const b = part(t, IN, IN + 90);
            for (const [lw, c, d] of ([[7, `rgba(255, 206, 110, ${.34 * b})`, 3], [2.2, `rgba(255, 246, 214, ${.95 * b})`, 2]])) {
                g.strokeStyle = c;
                g.lineWidth = lw;
                g.beginPath();
                g.roundRect(-me.w / 2 - d, -me.h / 2 - d, me.w + d * 2, me.h + d * 2, 12);
                g.stroke();
            }
            if (way === 'cha')
                for (const e of [-1, 1])
                    at(g, e * me.w * .5, 0, 0, e, 1, () => { const u = out(part(t, IN + 40, IN + 260)) * (1 - part(t, IN + 460, IN + 640)); if (u > .02)
                        for (let i = 0; i < 6; i++) {
                            g.beginPath();
                            g.ellipse(0, 0, (30 + i * 5) * k * u, 4.6 * k * u, 0, 0, 0);
                            at(g, 0, me.h * (.24 - i * .09), .5 - i * .3, 1, 1, () => { g.beginPath(); g.moveTo(0, -3 * k); g.quadraticCurveTo(26 * k * u, -9 * k, (36 + i * 7) * k * u, 0); g.quadraticCurveTo(20 * k * u, 6 * k, 0, 4 * k); g.closePath(); g.fillStyle = i % 2 ? '#ffe7a6' : '#fff8de'; g.fill(); g.strokeStyle = 'rgba(140, 92, 30, .8)'; g.lineWidth = 1; g.stroke(); });
                        } });
            g.restore();
        } };
});
export const lesserRestoration = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, LOOP = 300, POP = 860, END = 1560, L = Math.min(56 * k, me.h * 1.35), ex = me.w * .27, ey = -me.h * .16, A = -1.02, sx = me.x < v.x ? 1 : -1, top = v.t - 20;
    const pose = (t) => { const u = inn(part(t, LOOP + 70, POP), 1.5), jerk = u > 0 && t < POP ? Math.sin(t / 26) * 1.2 * u : 0, back = part(t, POP, POP + 330); if (t < POP)
        return { x: sx * 9 * u + jerk, y: 4 * (1 - u) - 15 * u, r: sx * mix(3.5, -5, u), sx: 1 - .05 * u, sy: mix(.95, 1.13, u) }; const z = (1 - back) * Math.cos(back * 9); return { x: sx * 9 * z * .5, y: -15 * z * .6, r: -sx * 5 * z, sx: 1 - .05 * z, sy: 1 + .13 * z }; };
    let out1 = false, dead = false;
    const string = (hx, hy, q, taut) => { const x0 = me.x + sx * 70 * k, pts = (Array.from({ length: 19 }, (_, i) => { const u = i / 18 * q; return [mix(x0, hx, u) + Math.sin(u * 7 + 1) * 13 * k * (1 - taut) * Math.sin(u * Math.PI), mix(top, hy, u)]; })); line(g, pts, [[8, 'rgba(255, 214, 120, .22)'], [3.6, 'rgba(70, 44, 14, .75)'], [2, '#fff3cc']]); return pts[18]; };
    return { ms: END - 60, begin() {
            go(w, me, 0, POP + 330, pose, 54);
            S.move(me.el, [{ filter: 'saturate(.2) brightness(.86) sepia(.3) hue-rotate(38deg)' }, { filter: 'saturate(.2) brightness(.86) sepia(.3) hue-rotate(38deg)', offset: .96 }, { filter: 'none' }], { duration: POP + 40, easing: 'linear' });
            S.move(me.el, [{ filter: 'brightness(1.7) sepia(.2)' }, { filter: 'none' }], { delay: POP + 40, duration: 480, easing: 'ease-out' });
        }, step(t) {
            if (t >= END)
                return;
            const p = pose(t), r = (p.r || 0) * Math.PI / 180, wx = me.x + (p.x || 0) + sx * ex * Math.cos(r), wy = me.y + (p.y || 0) + ey * (p.sy || 1), a = sx > 0 ? A : Math.PI - A, slip = inn(part(t, LOOP + 90, POP), 2.4) * L * .5;
            if (t < POP) {
                const bx = wx + Math.cos(a) * (slip - L * .5), by = wy + Math.sin(a) * (slip - L * .5), hx = bx + Math.cos(a) * L * .84, hy = by + Math.sin(a) * L * .84;
                g.save();
                g.beginPath();
                const [nx, ny] = [Math.cos(a), Math.sin(a)];
                g.moveTo(wx - ny * 60, wy + nx * 60);
                g.lineTo(wx - ny * 60 + nx * 200, wy + nx * 60 + ny * 200);
                g.lineTo(wx + ny * 60 + nx * 200, wy - nx * 60 + ny * 200);
                g.lineTo(wx + ny * 60, wy - nx * 60);
                g.closePath();
                g.clip();
                at(g, bx, by, a, 1, 1, () => thorn(g, L));
                g.restore();
                g.strokeStyle = 'rgba(200, 226, 120, .8)';
                g.lineWidth = 1.5;
                g.lineCap = 'round';
                for (let i = 0; i < 6; i++) {
                    const b = i * 1.05 + .4, l = (5 + 6 * hash(i)) * k;
                    g.beginPath();
                    g.moveTo(wx + Math.cos(b) * 5, wy + Math.sin(b) * 5);
                    g.lineTo(wx + Math.cos(b + .2) * l, wy + Math.sin(b + .2) * l);
                    g.stroke();
                }
                const q = out(part(t, 20, LOOP - 60), 1.5);
                string(hx, hy, q, part(t, LOOP, LOOP + 200));
                const c = part(t, LOOP - 70, LOOP + 40);
                if (c > 0)
                    at(g, hx, hy, a, 1, 1, () => { for (const d of [-3.4, .6])
                        line(g, (Array.from({ length: 10 }, (_, i) => { const b = -1.6 + i / 9 * 3.6 * c; return [d * k + Math.sin(b) * 1.6, -Math.sin(b) * L * .22]; })), [[3.4, 'rgba(70, 44, 14, .8)'], [2, '#fff3cc']]); });
                if (t > LOOP + 100 && often(.35))
                    F.spark(wx, wy, Math.cos(a) * rnd(20, 90) + rnd(-30, 30), Math.sin(a) * rnd(20, 90), 'poi', { life: rnd(.2, .35) });
                return;
            }
            if (!out1) {
                out1 = true;
                shove(S, me, { push: 5, far: 90, list: rest(w) });
                for (let i = 0; i < 18; i++) {
                    const b = a + rnd(-.8, .8), z = rnd(80, 280);
                    F.spark(wx, wy, Math.cos(b) * z, Math.sin(b) * z, 'gold');
                }
            }
            const f = part(t, POP, POP + 260), hx = wx + Math.cos(a) * L * (.6 + 1.7 * out(f)), hy = wy + Math.sin(a) * L * (.6 + 1.7 * out(f));
            if (f < 1) {
                at(g, hx, hy, a + f * 1.2 * sx, 1, 1, () => { g.translate(-L * .8, 0); thorn(g, L); });
                string(hx, hy, 1, 1);
            }
            else {
                if (!dead) {
                    dead = true;
                    for (let i = 0; i < 26; i++) {
                        const u = Math.random(), b = a + 1.2 * sx;
                        F.shard(hx - Math.cos(b) * L * u * .8, hy - Math.sin(b) * L * u * .8, rnd(-60, 60), rnd(-40, 60), rnd(1.4, 3) * k, ['#d9d2b4', '#8d9068'], { vz: rnd(20, 160), life: rnd(.3, .55) });
                    }
                }
                const q = part(t, POP + 260, POP + 420);
                if (q < 1)
                    string(mix(hx, me.x + sx * 70 * k, inn(q)), mix(hy, top, inn(q)), 1, .6);
            }
            const c = 1 - both(part(t, POP + 40, POP + 520));
            if (c > .02) {
                F.light(g, wx, wy, 34 * k, .8 * c, '255, 222, 140');
                at(g, wx, wy, a + 1.57, 1, 1, () => { const b = 10 * k * c; g.beginPath(); g.moveTo(-b, 0); g.quadraticCurveTo(0, -b * .42, b, 0); g.quadraticCurveTo(0, b * .42, -b, 0); g.fillStyle = '#fff8dc'; g.fill(); });
                if (often(.5))
                    F.spark(wx + rnd(-9, 9), wy, rnd(-16, 16), rnd(-60, -20), 'heal', { life: rnd(.3, .5), fall: -30 });
            }
        } };
});
export const cloudOfDaggers = timed((w) => {
    const { S, F, lo, hi, me, k } = w, p = foe(w, 135), N = 12, L = 37 * k, RX = p.w * .5 + 20 * k, RY = Math.max(p.h * .5 + 12 * k, RX * .42), ms = 1240, IN = 260;
    const all = Array.from({ length: N }, (_, i) => ({ i, at: i * 34, a: i / N * TAU, roll: rnd(0, 6), lift: rnd(-5, 5) * k }));
    const cuts = Array.from({ length: 6 }, (_, i) => { const q = hash(i * 5 + 3), a = q * TAU, y = p.y + (hash(i + 20) - .5) * p.h * .6; return { at: 430 + i * 132, a: Math.cos(a) > 0 ? rnd(-.35, .35) : Math.PI + rnd(-.35, .35), y, on: false }; });
    const spot = (i, t) => { const d = all[i], a = d.a + t / 205; return ([p.x + Math.cos(a) * RX, p.y + Math.sin(a) * RY + d.lift, Math.sin(a)]); };
    return { ms, begin() { go(w, me, 0, 430, (t) => ({ x: Math.sin(t / 17) * 1.6, y: Math.cos(t / 23) * 1.4 }), 26); }, step(t, o) {
            for (const d of all) {
                const q = out(part(t, d.at, d.at + IN), 1.4);
                if (q <= 0)
                    continue;
                const [tx, ty, z] = spot(d.i, t), [ax, ay] = spot(d.i, t + 12), X = mix(me.x, tx, q), Y = mix(me.y, ty, q) - Math.sin(q * Math.PI) * 34 * k, [x, y, u] = w.pull(X, Y, o - d.i * 9);
                if (u >= 1)
                    continue;
                const free = Math.atan2(ay - ty, ax - tx) + .5, home = Math.atan2(w.c.y - y, w.c.x - x), fly = Math.atan2(ty - me.y, tx - me.x), turn = (a, b, s) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * s, a = o > d.i * 9 ? turn(free, home, part(o - d.i * 9, 0, 90)) : turn(fly, free, part(q, .6, 1));
                const g = z < 0 ? lo : hi, s = (1 + .2 * z * q) * (1 - .6 * u);
                g.save();
                if (z < 0 && q > .7 && o < 0) {
                    g.beginPath();
                    g.rect(w.view.l, w.view.t, w.view.w, w.view.h);
                    g.roundRect(p.l, p.t, p.w, p.h, 9);
                    g.clip('evenodd');
                }
                if (q >= 1 || u > 0) {
                    g.lineCap = 'round';
                    for (const [lw, c] of ([[4 * k, 'rgba(190, 210, 240, .16)'], [1.5 * k, 'rgba(240, 246, 255, .5)']])) {
                        g.strokeStyle = c;
                        g.lineWidth = lw;
                        g.beginPath();
                        if (u > 0) {
                            g.moveTo(x, y);
                            g.lineTo(x - Math.cos(a) * L * 1.5, y - Math.sin(a) * L * 1.5);
                        }
                        else
                            for (let j = 0; j <= 3; j++) {
                                const [bx, by] = spot(d.i, t - j * 13);
                                g.lineTo(bx, by);
                            }
                        g.stroke();
                    }
                }
                at(g, x, y, a, s, s, () => dagger(g, L, t / 70 + d.roll));
                g.restore();
            }
            for (const c of cuts) {
                if (t < c.at || o > 60)
                    continue;
                const q = part(t, c.at, c.at + 90), z = 1 - part(t, c.at + 90, c.at + 330), D = p.w * .62, ca = Math.cos(c.a), sa = Math.sin(c.a);
                if (!c.on) {
                    c.on = true;
                    tug(S, p.el, ca * 6, sa * 6, 190, ca * 2);
                    for (let i = 0; i < 7; i++)
                        F.spark(p.x + ca * D * .8, c.y + sa * D * .8, ca * rnd(60, 240), rnd(-130, 60), 'steel', { life: rnd(.15, .32) });
                }
                if (z <= 0)
                    continue;
                const x0 = p.x - ca * D, y0 = c.y - sa * D, x1 = p.x + ca * D * (2 * q - 1), y1 = c.y + sa * D * (2 * q - 1), nx = -sa, ny = ca, b = 2.4 * k * z;
                hi.beginPath();
                hi.moveTo(x0, y0);
                hi.quadraticCurveTo((x0 + x1) / 2 + nx * b, (y0 + y1) / 2 + ny * b, x1, y1);
                hi.quadraticCurveTo((x0 + x1) / 2 - nx * b, (y0 + y1) / 2 - ny * b, x0, y0);
                hi.fillStyle = `rgba(248, 251, 255, ${.95 * z})`;
                hi.fill();
                if (q < 1)
                    at(hi, x1, y1, c.a, 1, 1, () => dagger(hi, L, 0));
            }
        } };
});
export const crownOfMadness = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, p = foe(w, 135), LAND = 330, HITS = [690, 1010], ms = 1250;
    const q = w.list.filter((n) => n.el !== p.el && n.el !== me.el && card(n)).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] || me, D = Math.hypot(q.x - p.x, q.y - p.y) || 1, ux = (q.x - p.x) / D, uy = (q.y - p.y) / D, CW = Math.min(p.w * .52, 66 * k), CH = CW * .62;
    const pose = (t) => { let d = 0; for (const h of HITS) {
        const a = both(part(t, h - 190, h - 70)), b = inn(part(t, h - 70, h), 1.8), c = both(part(t, h + 12, h + 130));
        d += (-9 * a + 27 * b) * (1 - c);
    } const mad = part(t, LAND + 40, LAND + 100) * (1 - part(t, ms - 40, ms + 60)); return { x: ux * d + Math.sin(t / 19) * 1.5 * mad, y: uy * d + 5 * hump(t, LAND, LAND + 130), r: Math.sin(t / 41) * 2.2 * mad + Math.sign(ux || 1) * d * .14, sx: 1, sy: 1 - .09 * hump(t, LAND, LAND + 130) }; };
    let hit = 0, on1 = false;
    return { ms, begin() { tug(S, me.el, -Math.sign(p.x - me.x || 1) * 5, 2, 240, -3); go(w, p, LAND, ms + 80, pose, 80); S.move(p.el, [{ filter: 'none' }, { filter: 'sepia(.7) hue-rotate(-42deg) saturate(2.4) brightness(.92)', offset: .16 }, { filter: 'sepia(.7) hue-rotate(-42deg) saturate(2.4) brightness(.92)', offset: .84 }, { filter: 'none' }], { delay: LAND, duration: ms - LAND + 200, easing: 'linear' }); }, step(t, o) {
            const f = part(t, 0, LAND), heat = part(t, LAND + 60, LAND + 160) * (.72 + .28 * Math.sin(t / 38));
            if (!on1 && f >= 1) {
                on1 = true;
                for (let i = 0; i < 16; i++)
                    F.spark(p.x + rnd(-CW, CW) * .5, p.t, rnd(-160, 160), rnd(-160, -10), 'steel');
            }
            while (hit < 2 && t >= HITS[hit]) {
                hit++;
                tug(S, q.el, ux * 13, uy * 13, 320, 3 * Math.sign(ux || 1));
                const x = p.x + ux * D * .5, y = p.y + uy * D * .5;
                for (let i = 0; i < 16; i++)
                    F.spark(x, y, ux * rnd(20, 200) + rnd(-120, 120), uy * rnd(20, 200) + rnd(-120, 60), 'blood');
                shove(S, { x, y }, { push: 4, far: 80, list: rest(w, p, q) });
            }
            const put = (c, back) => crown(c, CW, CH, back, heat);
            if (f < 1) {
                const e = f ** .85, x = mix(me.x, p.x, e), y = mix(me.y, p.t + 3, e) - Math.sin(e * Math.PI) * 78 * k + 0;
                at(g, x, y, (1 - e) * Math.sign(me.x - p.x || 1) * 9, .5 + .5 * e, .5 + .5 * e, () => { put(g, true); put(g, false); });
                return;
            }
            if (o < 0) {
                const s = pose(t);
                on(lo, p, s, () => { lo.translate(0, -p.h / 2 + 4); put(lo, true); });
                on(g, p, s, () => { g.translate(0, -p.h / 2 + 4); put(g, false); });
                if (often(.4))
                    F.puff('blood', p.x + (s.x || 0) + rnd(-CW, CW) * .4, p.t - 2, rnd(-14, 14), rnd(-70, -30), 2.4 * k, 7 * k, rnd(.2, .4), { a: .5, add: true });
                return;
            }
            const [x, y, u] = w.pull(p.x, p.t + 4, o);
            if (u >= 1)
                return;
            at(g, x, y - Math.sin(Math.min(1, u * 2) * Math.PI) * 24 * k, u * 7, 1 - .7 * u, 1 - .7 * u, () => { put(g, true); put(g, false); });
        } };
});
export const earthbind = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = roomy(w, 44 * k, 135), UP = Math.min(34 * k, Math.max(16, p.t - w.view.t - 4)), GRAB = 470, HIT = 640, TRY = 860, BACK = 1040, ms = 1160;
    const pose = (t) => { const a = both(part(t, 60, 330)), pull = inn(part(t, GRAB, HIT), 2.2), z = a * (1 - pull), b = hump(t, TRY, BACK + 40), sq = hump(t, HIT, HIT + 130); return { y: -UP * z + Math.sin(t / 90) * 2.4 * z - 11 * b + 4 * sq, r: Math.sin(t / 130) * 3 * z + Math.sin(t / 24) * 2.2 * b, sx: 1 + .06 * sq, sy: 1 - .16 * sq }; };
    const belts = [-.3, .3].map((u, i) => ({ u, at: 330 + i * 60, i }));
    let boom = 0;
    return { ms, begin() { press(S, me.el, .7); go(w, p, 60, ms + 40, pose, 78); }, step(t, o) {
            const run = part(t, 20, 320), y0 = p.t + p.h + 5;
            if (run < 1) {
                const f = road([[me.x, me.t + me.h + 4], [mix(me.x, p.x, .35), mix(me.t + me.h, y0, .2)], [mix(me.x, p.x, .7), mix(me.t + me.h, y0, .85)], [p.x, y0]]);
                w.gaps(g, () => line(g, Array.from({ length: 9 }, (_, i) => f(Math.max(0, run - .4 + i * .05))), [[13, 'rgba(255, 196, 70, .28)'], [4.4, '#ffe08a']]));
                const [x, y] = f(run);
                if (often(.8))
                    F.shard(x, y, rnd(-40, 40), rnd(-60, 0), rnd(1, 2.4) * k, ['#d9b06a', '#7c5a2c'], { vz: rnd(60, 180), life: rnd(.3, .5) });
            }
            const s = pose(t), W = 9 * k;
            for (const b of belts) {
                const q = part(t, b.at, b.at + 130);
                if (q <= 0)
                    continue;
                const x0 = p.x + b.u * p.w, tight = part(t, GRAB, HIT), top = p.y + (s.y || 0) - p.h / 2 * (s.sy || 1) - 3, bot = y0 + 3, sway = (1 - tight) * 8 * Math.sin(t / 40 + b.i), end = mix(bot, top, out(q, 1.6));
                const pts = Array.from({ length: 11 }, (_, i) => { const u = i / 10; return ([x0 + Math.sin(u * Math.PI) * sway + (s.x || 0) * u, mix(bot, end, u)]); });
                const P = pts.map(([x, y]) => w.pull(x, y, o - 20 * b.i));
                if (P.every((n) => n[2] >= 1))
                    continue;
                const z = 1 - .7 * P[5][2], path = () => { g.beginPath(); for (const [x, y] of P)
                    g.lineTo(x, y); };
                coat(g, path, [[(W + 3.4) * z, '#3b2608'], [W * z, '#d9992e'], [W * .5 * z, '#ffd873'], [1.4, 'rgba(255, 252, 226, .95)']]);
                if (q >= 1 && o < 0) {
                    g.lineWidth = 1.3;
                    g.strokeStyle = 'rgba(92, 58, 12, .75)';
                    for (const e of [-.3, .3]) {
                        g.setLineDash([4, 3]);
                        g.beginPath();
                        for (const [x, y] of P)
                            g.lineTo(x + W * e, y);
                        g.stroke();
                    }
                    g.setLineDash([]);
                    g.strokeStyle = '#3b2608';
                    g.beginPath();
                    g.roundRect(x0 - W * .75, top - 3, W * 1.5, 7, 3);
                    g.fillStyle = '#ffd873';
                    g.fill();
                    g.lineWidth = 1.6;
                    g.stroke();
                }
            }
            for (const [i, T] of [[0, HIT], [1, BACK + 30]])
                if (boom === i && t >= T) {
                    boom++;
                    const f = i ? .5 : 1;
                    shove(S, { x: p.x, y: y0 }, { push: 11 * f, far: 130, list: rest(w, p) });
                    dust(w, p.x, y0, p.w * .5, 26 * f);
                    for (let j = 0; j < 14 * f; j++)
                        F.shard(p.x + rnd(-.5, .5) * p.w, y0, rnd(-120, 120), rnd(-40, 30), rnd(1.4, 3.4) * k, ['#d9b06a', '#7c5a2c'], { vz: rnd(120, 320), life: rnd(.35, .6) });
                }
        } };
});
export const suggestion = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 130), dir = me.x > p.x ? -1 : 1, L = Math.min(p.w * .84, 92 * k), b = 8.5 * k, IN = 420, READ = 760, TURN = 800, UP = 1060, ms = 1420, OFF = 500;
    const pose = (t) => { const lift = both(part(t, IN - 60, IN + 50)) * (1 - both(part(t, READ, TURN + 60))), f = both(part(t, TURN, UP)), nod = hump(t, UP + 60, UP + 180) + hump(t, UP + 200, UP + 320), back = both(part(t, ms + 90, ms + OFF)); return { y: -5 * lift - 20 * k * hump(t, TURN, UP) - 16 * k * hump(t, ms + 90, ms + OFF) + 6 * nod, x: Math.sin(t / 55) * 3 * lift, r: -dir * 6 * lift + 180 * f + 180 * back, sx: 1, sy: 1 - .06 * nod }; };
    const y0 = p.t + p.h + 2;
    let pulled = false;
    return { ms, begin() { tug(S, me.el, dir * 6, 0, 260, dir * 2); S.move(p.el, [...Array.from({ length: 90 }, (_, i) => ({ transform: css(pose(mix(IN - 60, ms + OFF, i / 90))) })), { transform: 'none' }], { delay: IN - 60, duration: ms + OFF - IN + 60, easing: 'linear' }); }, step(t, o) {
            const q = out(part(t, 30, IN), 1.5), hx = mix(me.x + dir * me.w * .3, p.x + dir * p.w * .3, q), hy = mix(me.y, y0 + b * .2, both(q)), a = Math.atan2(y0 - me.y, p.x - me.x) * (1 - q);
            const ang = dir > 0 ? a : a + Math.PI;
            if (o < 0) {
                g.save();
                if (q > .5) {
                    g.beginPath();
                    g.rect(w.view.l, w.view.t, w.view.w, w.view.h);
                    g.rect(p.l, p.t, p.w, p.h);
                    g.clip('evenodd');
                }
                at(g, hx, hy + 5 * k * q, dir > 0 ? ang * .4 : 0, dir, 1, () => note(g, L * out(part(t, 30, 220)), b, t, 5 * k * (1 - q) + 1.4));
                g.restore();
            }
            else {
                if (!pulled) {
                    pulled = true;
                    tug(S, me.el, 0, -2, 200);
                }
                const [x, y, u] = w.pull(p.x, hy + 5 * k, o - 30);
                if (u < 1)
                    at(g, x, y, Math.atan2(w.c.y - hy, w.c.x - p.x) * Math.min(1, u * 5), 1 - .75 * u, 1 - .5 * u, () => { g.translate(L * .5, 0); note(g, L, b, t, 6 * k); });
            }
            const r = part(t, IN + 40, READ + 60);
            if (r > 0 && r < 1) {
                g.save();
                g.beginPath();
                g.roundRect(p.l, p.t - 6, p.w, p.h + 6, 9);
                g.clip();
                const x = p.l + p.w * (dir > 0 ? r : 1 - r);
                F.light(g, x, p.y, 40 * k, .55 * Math.sin(r * Math.PI), '255, 160, 226');
                g.restore();
                if (often(.5))
                    F.puff('psy', x, p.t + rnd(0, 8), 0, rnd(-60, -20), 3 * k, 9 * k, .4, { a: .6, add: true });
            }
        } };
});
export const blindnessDeafness = (w) => { var _a; return (((_a = w.opts) === null || _a === void 0 ? void 0 : _a.way) === 'deaf' ? deafness : blindness)(w); };
const blindness = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 130), FLY = 300, TIED = 520, END = 1720, DONE = 1500, b = Math.min(p.h * .3, 11 * k), dir = p.x >= me.x ? 1 : -1, left = w.list.filter((n) => n.el !== p.el && card(n) && n.x < p.x - 20 && Math.abs(n.y - p.y) < p.h * .6).sort((x, y) => y.x - x.x)[0], right = w.list.filter((n) => n.el !== p.el && card(n) && n.x > p.x + 20 && Math.abs(n.y - p.y) < p.h * .6).sort((x, y) => x.x - y.x)[0], BUMP = [760, 1090];
    const pose = (t) => { const a = both(part(t, 590, BUMP[0])) * (1 - both(part(t, BUMP[0] + 10, 900))), c = both(part(t, 920, BUMP[1])) * (1 - both(part(t, BUMP[1] + 10, 1250))), z = part(t, TIED, 640) * (1 - part(t, 1300, DONE)); return { x: 15 * a - 15 * c + Math.sin(t / 60) * 1.4 * z, y: Math.sin(t / 95) * 4 * z + 4 * hump(t, TIED - 60, TIED + 80), r: 5 * a - 5 * c + Math.sin(t / 80) * 2 * z, sx: 1 - .05 * hump(t, TIED - 60, TIED + 80), sy: 1 }; };
    let n = 0;
    const CLOTH = ([[1, '#0f0b1a'], [.78, '#3d3262'], [.3, '#6c5da0']]);
    const cloth = (pts, z) => { for (const [m, c] of CLOTH) {
        g.beginPath();
        const e = pts.map(([x, y], i) => { const o = pts[Math.max(0, i - 1)], q = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1; return [x, y, -(q[1] - o[1]) / l * b * z * m, (q[0] - o[0]) / l * b * z * m]; });
        for (const [x, y, u, v] of e)
            g.lineTo(x + u, y + v);
        for (const [x, y, u, v] of e.reverse())
            g.lineTo(x - u, y - v);
        g.closePath();
        g.fillStyle = c;
        g.fill();
    } };
    return { ms: END - 60, begin() { tug(S, me.el, -dir * 6, 0, 240, -dir * 3); go(w, p, TIED - 60, DONE, pose, 60); }, step(t) {
            if (t >= END)
                return;
            const s = pose(t);
            if (t < FLY) {
                const q = out(part(t, 0, FLY), 1.3), x = mix(me.x, p.x, q), y = mix(me.y, p.y, q) - Math.sin(q * Math.PI) * 30 * k;
                cloth(Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [x - dir * u * 84 * k * Math.min(1, q * 3), y + Math.sin(u * 7 - t / 40) * 9 * k * u - (p.y - me.y) / 200 * u * 20]; }), 1);
                return;
            }
            const q = out(part(t, FLY, TIED - 60), 1.4), melt = inn(part(t, DONE - 60, END), 1.6), W = p.w / 2 + 3, z = 1 - melt;
            on(g, p, s, () => {
                g.save();
                g.beginPath();
                g.rect(-W, -p.h, W * 2 * (dir > 0 ? q : 1), p.h * 2);
                g.clip();
                if (dir < 0) {
                    g.beginPath();
                    g.rect(W - W * 2 * q, -p.h, W * 2 * q, p.h * 2);
                    g.clip();
                }
                cloth(Array.from({ length: 13 }, (_, i) => { const u = i / 12 * 2 - 1; return [u * W, -Math.cos(u * 1.4) * -2.4 * k]; }), z);
                if (z > .4) {
                    g.strokeStyle = 'rgba(180, 166, 224, .5)';
                    g.lineWidth = 1.1;
                    for (const d of [-.42, .4]) {
                        g.beginPath();
                        g.moveTo(-W, d * b * z);
                        g.bezierCurveTo(-W * .3, d * b * z + 5, W * .3, d * b * z + 3, W, d * b * z * .4);
                        g.stroke();
                    }
                }
                g.restore();
                const kn = out(part(t, TIED - 60, TIED + 60)) * z;
                if (kn > 0)
                    at(g, dir * W, 0, 0, dir, 1, () => { for (const [a, l] of [[-.5, 1], [.55, .8]]) {
                        const f = Math.sin(t / 70 + a * 4) * .14;
                        cloth(Array.from({ length: 7 }, (_, i) => { const u = i / 6; return [u * 30 * k * l * kn * Math.cos(a + f), u * 30 * k * l * kn * Math.sin(a + f * u * 3)]; }), .5 * kn);
                    } g.beginPath(); g.ellipse(0, 0, b * .62 * kn, b * .8 * kn, 0, 0, TAU); g.fillStyle = '#4d4080'; g.fill(); g.strokeStyle = '#0f0b1a'; g.lineWidth = 1.6; g.stroke(); });
            });
            while (n < 2 && t >= BUMP[n]) {
                const e = n ? -1 : 1, q2 = n ? left : right;
                n++;
                if (q2)
                    tug(S, q2.el, e * 8, 0, 260, e * 2);
                for (let i = 0; i < 9; i++)
                    F.spark(p.x + e * (p.w / 2 + 14), p.y + rnd(-8, 8), e * rnd(10, 120), rnd(-110, 50), 'steel', { life: rnd(.15, .3) });
            }
        } };
});
const deafness = timed((w) => {
    const { S, hi: g, me, k } = w, p = foe(w, 130), PLUG = 330, BANG = [620, 960], OUT = 1400, END = 1700, r = Math.min(p.h * .3, 12 * k);
    let hit = false, n = 0;
    const cork = (s) => { g.scale(s, 1); g.beginPath(); g.moveTo(-r * .9, -r * .62); g.quadraticCurveTo(-r * 1.2, 0, -r * .9, r * .62); g.lineTo(r * .5, r); g.quadraticCurveTo(r * 1.15, 0, r * .5, -r); g.closePath(); const l = g.createLinearGradient(0, -r, 0, r); l.addColorStop(0, '#fff2c4'); l.addColorStop(.5, '#eebf62'); l.addColorStop(1, '#a06d2a'); g.fillStyle = l; g.fill(); g.strokeStyle = '#2a1a0a'; g.lineWidth = 1.6; g.stroke(); g.strokeStyle = 'rgba(120, 76, 24, .7)'; g.lineWidth = 1.2; for (const x of [-.4, .1]) {
        g.beginPath();
        g.moveTo(x * r, -r * .74);
        g.quadraticCurveTo(x * r - 3, 0, x * r, r * .74);
        g.stroke();
    } };
    return { ms: END - 60, begin() {
            go(w, me, BANG[0] - 160, BANG[1] + 160, (t) => { let y = 0; for (const b of BANG)
                y += -24 * k * out(part(t, b - 150, b - 60)) * (1 - inn(part(t, b - 60, b), 2)); return { y, sy: 1 - .16 * (hump(t, BANG[0], BANG[0] + 110) + hump(t, BANG[1], BANG[1] + 110)), sx: 1 + .05 * (hump(t, BANG[0], BANG[0] + 110) + hump(t, BANG[1], BANG[1] + 110)) }; }, 50);
        }, step(t) {
            if (t >= END)
                return;
            const q = part(t, 20, PLUG), e = inn(q, 1.4), off = part(t, OUT, OUT + 240);
            for (const s of [-1, 1]) {
                const x1 = p.x + s * (p.w / 2 + r * .25), X = mix(me.x, p.x + s * (p.w / 2 + 44 * k), out(Math.min(1, q * 1.7), 1.6)), x = q < .6 ? X : mix(p.x + s * (p.w / 2 + 44 * k), x1, inn(part(q, .6, 1), 2)), y = q < .6 ? mix(me.y, p.y, out(q / .6, 1.6)) - Math.sin(q / .6 * Math.PI) * 26 * k : p.y;
                at(g, x + s * off * 34 * k, y - Math.sin(off * Math.PI) * 14 * k + inn(off, 2) * 46 * k, -s * off * 3, 1 - inn(off, 3) * .9, 1 - inn(off, 3) * .9, () => cork(s));
            }
            if (!hit && e >= 1) {
                hit = true;
                S.move(p.el, [{ transform: 'none' }, { transform: 'scale(.9, 1.07)', offset: .25 }, { transform: 'scale(1.02, .99)', offset: .6 }, { transform: 'none' }], { duration: 230 });
            }
            if (n < 2 && t >= BANG[n]) {
                n++;
                const y = me.t + me.h;
                for (const el of rest(w, p)) {
                    const q2 = S.at(el), d = Math.hypot(q2.x - me.x, q2.y - me.y);
                    S.move(el, [{ transform: 'none' }, { transform: `translateY(${(-13 * Math.exp(-d / 420) - 2).toFixed(1)}px) rotate(${rnd(-2.4, 2.4).toFixed(1)}deg)`, offset: .32 }, { transform: 'translateY(2px)', offset: .7 }, { transform: 'none' }], { delay: d / 3.2, duration: 260, easing: 'ease-out' });
                }
                dust(w, me.x, y, me.w * .5, 16);
            }
            for (const b of BANG) {
                const u = part(t, b, b + 420);
                if (u <= 0 || u >= 1)
                    continue;
                g.lineCap = 'round';
                for (const d of [0, 16, 32])
                    for (const s of [-1, 1]) {
                        const R = (d + 240 * out(u, 1.3)) * k * Math.min(1.6, w.f), al = (1 - u) * .8;
                        for (let i = 0; i < 9; i++) {
                            const a = (s > 0 ? 0 : Math.PI) + (i - 4) * .14, x = me.x + Math.cos(a) * R, y = me.y + Math.sin(a) * R;
                            if (Math.abs(x - p.x) < p.w / 2 + 16 && Math.abs(y - p.y) < p.h / 2 + 12)
                                continue;
                            g.strokeStyle = `rgba(226, 236, 252, ${al})`;
                            g.lineWidth = 2.6 - d * .04;
                            g.beginPath();
                            g.arc(me.x, me.y, R, a - .075, a + .075);
                            g.stroke();
                        }
                    }
            }
        } };
});
export const mindSpike = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 130), HIT = 170, ms = 1420;
    const hide = w.list.filter((n) => n.el !== p.el && n.el !== me.el && card(n)).sort((a, b) => Math.abs(Math.hypot(a.x - p.x, a.y - p.y) - 110 * k) - Math.abs(Math.hypot(b.x - p.x, b.y - p.y) - 110 * k)), A = hide[0] || p, B = hide.find((n) => n !== A && Math.hypot(n.x - A.x, n.y - A.y) > 60 * k) || A, way = road([[p.x, p.y], [A.x, A.y], [B.x, B.y], [p.x, p.y]]);
    const go1 = (t) => (both(part(t, 330, 560)) + both(part(t, 760, 990)) + both(part(t, ms - 130, ms + 160))) / 3, legs = [Math.hypot(A.x - p.x, A.y - p.y), Math.hypot(B.x - A.x, B.y - A.y), Math.hypot(p.x - B.x, p.y - B.y)], LEN = legs[0] + legs[1] + legs[2] || 1;
    const pose = (t) => { const u = go1(t) * 3, i = Math.min(2, Math.floor(u)), d = (legs.slice(0, i).reduce((a, b) => a + b, 0) + legs[i] * (u - i)) / LEN, [x, y] = way(u >= 3 ? 1 : d), low = Math.max(hump(t, 470, 860), hump(t, 890, ms - 20)), fear = part(t, HIT, 300) * (1 - part(t, ms, ms + 120)); return { x: x - p.x + Math.sin(t / 15) * 1.5 * fear, y: y - p.y, r: Math.sin(t / 60) * 2 * fear, sx: 1 - .2 * low, sy: 1 - .2 * low }; };
    let hit = false, seen = 0;
    return { ms, begin() { tug(S, me.el, -4, 0, 220, -2); go(w, p, 0, ms + 180, pose, 96); go(w, me, 330, ms, (t) => { const s = pose(t), a = Math.atan2(p.y + (s.y || 0) - me.y, p.x + (s.x || 0) - me.x); return { x: Math.cos(a) * 3.4, y: Math.sin(a) * 3.4, r: Math.cos(a) * 1.5 }; }, 30); }, step(t, o) {
            const s = pose(t), z = out(part(t, 0, HIT), 1.2), tx = p.x + (s.x || 0) + p.w * .12 * (s.sx || 1), ty = p.y + (s.y || 0) - p.h * .12, X0 = mix(me.x, tx, z), Y0 = mix(me.y, ty, z), a = Math.atan2(ty - me.y, tx - me.x), [hx, hy, q1] = w.pull(X0, Y0, o), [bx, by, q0] = w.pull(me.x, me.y, o - 120);
            if (q1 >= 1 && q0 >= 1)
                return;
            const L = 26 * k * (1 - .5 * q1), ex = hx - Math.cos(a) * L, ey = hy - Math.sin(a) * L, D = Math.hypot(ex - bx, ey - by), nx = -(ey - by) / (D || 1), ny = (ex - bx) / (D || 1), th = Math.sin(t / 22) * 2.6 * (1 - part(t, HIT, 420) * .6);
            line(g, (Array.from({ length: 15 }, (_, i) => { const u = i / 14, m = Math.sin(u * Math.PI) * th; return [mix(bx, ex, u) + nx * m, mix(by, ey, u) + ny * m]; })), [[6.5, 'rgba(255, 90, 200, .2)'], [2.6, 'rgba(80, 12, 70, .8)'], [1.3, '#ffc6ee']]);
            if (o < 0 && t > HIT)
                for (const c of [0, .5]) {
                    const u = 1 - ((t / 420 + c) % 1), x = mix(bx, ex, u), y = mix(by, ey, u);
                    F.light(g, x, y, 13 * k, .85, '255, 130, 216');
                    g.fillStyle = '#fff0fb';
                    g.beginPath();
                    g.arc(x, y, 2 * k, 0, TAU);
                    g.fill();
                }
            at(g, hx, hy, Math.atan2(hy - ey, hx - ex), 1, 1, () => { g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(-L * .7, -4.4 * k, 0, 0); g.quadraticCurveTo(-L * .7, 4.4 * k, -L, 0); g.fillStyle = '#ff7fd4'; g.fill(); g.strokeStyle = '#3a0c36'; g.lineWidth = 1.5; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-L * .85, -.8); g.lineTo(-L * .2, -.4); g.stroke(); });
            if (!hit && z >= 1) {
                hit = true;
                for (let i = 0; i < 16; i++)
                    F.spark(tx, ty, Math.cos(a) * rnd(-40, 240) + rnd(-90, 90), Math.sin(a) * rnd(-40, 240) + rnd(-90, 90), 'psy');
            }
            for (const [i, [T, n]] of ([[560, A], [990, B]]).entries())
                if (seen === i && t >= T) {
                    seen++;
                    if (n !== p)
                        tug(S, n.el, rnd(-3, 3), 4, 240, 2);
                    for (let j = 0; j < 10; j++)
                        F.puff('psy', tx, ty, rnd(-90, 90), rnd(-90, 60), 4 * k, 11 * k, rnd(.25, .4), { add: true, a: .7 });
                }
        } };
});
export const phantasmalForce = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = roomy(w, 74 * k, 130), H = clamp(p.t - v.t + p.h * .3, 76 * k, 118 * k), RISE = 420, BITE = [760, 1080], ms = 1320, side = p.x < v.x ? 1 : -1, x0 = p.x - side * p.w * .22;
    const strike = (t) => { let a = 0; for (const b of BITE)
        a += (-.22 * both(part(t, b - 190, b - 70)) + 1.05 * inn(part(t, b - 70, b), 1.6)) * (1 - both(part(t, b + 40, b + 190))); return a; };
    const pose = (t) => { const see = both(part(t, 260, 420)) * (1 - both(part(t, ms + 40, ms + 220))); let d = 0; for (const [i, b] of BITE.entries())
        d += (i ? -1 : 1) * out(part(t, b - 50, b + 20), 1.6) * (1 - both(part(t, b + 90, b + 230))); return { x: side * 20 * d + Math.sin(t / 14) * 1.6 * see, y: 7 * see + 7 * Math.abs(d), r: side * 7 * d, sx: 1 - .06 * see, sy: 1 - .13 * see }; };
    return { ms, begin() { press(S, me.el, .6); go(w, p, 260, ms + 240, pose, 80); S.move(p.el, [{ filter: 'none' }, { filter: 'saturate(.5) brightness(1.15)', offset: .15 }, { filter: 'saturate(.5) brightness(1.15)', offset: .85 }, { filter: 'none' }], { delay: 260, duration: ms, easing: 'linear' }); }, step(t, o) {
            const f = part(t, 20, 260);
            if (f < 1) {
                const e = both(f), x = mix(me.x, x0, e), y = mix(me.y, p.t, e) - Math.sin(e * Math.PI) * 34 * k;
                F.light(g, x, y, 22 * k, .8, '214, 140, 255');
                for (let i = times(1.6); i--;)
                    F.puff('psy', x, y, rnd(-20, 20), rnd(-20, 20), 4 * k, 11 * k, .3, { add: true, a: .7 });
            }
            const up = out(part(t, 210, RISE), 1.5);
            if (up <= 0)
                return;
            const [x, y, q] = w.pull(x0, p.t + 4, o);
            if (q >= 1)
                return;
            const lean = side * strike(t), hood = both(part(t, RISE - 60, RISE + 110)), bite = BITE.reduce((m, b) => Math.max(m, both(part(t, b - 150, b - 60)) * (1 - part(t, b + 30, b + 120))), 0), shake = .8 + .14 * Math.sin(t / 47);
            g.save();
            if (q <= 0 && Math.abs(lean) < .3) {
                g.beginPath();
                g.rect(v.l, v.t, v.w, p.t - v.t + 3);
                g.clip();
            }
            else if (q <= 0) {
                g.beginPath();
                g.rect(v.l, v.t, v.w, p.y - v.t + p.h);
                g.clip();
            }
            g.translate(x, y);
            g.scale(1 - .8 * q, 1 - .8 * q);
            cobra(g, H * up, t, lean, hood, bite, shake * (1 - q * .4));
            g.restore();
            if (o < 0 && often(.7)) {
                const u = Math.random();
                F.dot('s', x0 + rnd(-.2, .2) * H, p.t - u * H, rnd(-14, 14), rnd(-34, -6), { ramp: [[.5, '#ffffff'], [1, '#c79bff']], r: rnd(.6, 1.3), life: rnd(.25, .5), fall: 0 });
            }
        } };
});
export const detectThoughts = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = roomy(w, 50 * k, 140), R = 21 * k, N = 4, ms = 1560, dir = me.x > p.x ? 1 : -1;
    const all = Array.from({ length: N }, (_, i) => ({ i, at: 120 + i * 250, x: p.x + (i % 2 ? .24 : -.2) * p.w, got: false }));
    return { ms, begin() { go(w, me, 0, ms + 60, (t) => { const z = both(part(t, 0, 200)) * (1 - part(t, ms - 100, ms + 60)); return { x: -dir * 7 * z, r: -dir * 4 * z + Math.sin(t / 160) * 1.2 * z }; }, 40); go(w, p, 80, 1200, (t) => { let y = 0; for (const b of all)
            y += -3.4 * hump(t, b.at - 20, b.at + 130); return { y, r: Math.sin(t / 140) * 1.4 * hump(t, 80, 1200) }; }, 44); }, step(t, o) {
            for (const b of all) {
                const q = part(t, b.at, b.at + 860);
                if (q <= 0 || b.got)
                    continue;
                const grow = out(part(q, 0, .3), 1.8), fly = both(part(q, .36, 1)), hx = b.x + Math.sin(t / 150 + b.i * 2) * 4 * k, hy = p.t - R * mix(.2, 1.35, grow) - (b.i % 2) * 7 * k, x1 = mix(hx, me.x, fly), y1 = mix(hy, me.y, fly) - Math.sin(fly * Math.PI) * 40 * k, [x, y, u] = w.pull(clamp(x1, v.l + R, v.l + v.w - R), Math.max(v.t + R, y1), o - b.i * 20);
                if (q >= 1) {
                    b.got = true;
                    press(S, me.el, .55);
                    for (let i = 0; i < 12; i++) {
                        const a = rnd(0, TAU);
                        F.puff('psy', me.x, me.y, Math.cos(a) * rnd(40, 130), Math.sin(a) * rnd(30, 90), 4 * k, 11 * k, .35, { add: true, a: .7 });
                    }
                    continue;
                }
                if (u >= 1)
                    continue;
                const s = grow * (1 - .5 * inn(part(q, .8, 1), 2)) * (1 - .75 * u);
                if (fly < .06)
                    for (let j = 1; j <= 2; j++) {
                        g.beginPath();
                        g.arc(mix(b.x, x, j * .3), mix(p.t + 2, y + R * .6, j * .3), (1.6 + j) * k * grow, 0, TAU);
                        g.fillStyle = '#e6d2f4';
                        g.fill();
                        g.strokeStyle = 'rgba(52, 34, 78, .95)';
                        g.lineWidth = 1.4;
                        g.stroke();
                    }
                at(g, x, y, Math.sin(t / 190 + b.i) * .12, s, s, () => thought(g, R, b.i, t));
            }
        } };
});
export const wardingWind = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, ms = 1360, SHOT = 470, MEET = 700, FREE = 1010, D = 13 * k, dir = me.x < v.x ? -1 : 1, near = cards(w).filter((p) => Math.hypot(p.x - me.x, p.y - me.y) < 230 * k);
    const thr = Array.from({ length: 9 }, (_, i) => ({ d: D * (.35 + .28 * i * .55 + .3 * hash(i)), q: hash(i + 9), len: .16 + .2 * hash(i + 3), v: 1 / (430 + 190 * hash(i + 5)), lw: 1.3 + 2.6 * hash(i + 7), al: .5 + .45 * hash(i + 11) }));
    const sx = dir > 0 ? v.l + v.w + 70 : v.l - 70, sy = v.t - 60, q0 = dir > 0 ? .1 : .9, spin = 1, q1 = q0 + spin * .72, [ax, ay] = round(me, q0, D), [bx, by] = round(me, q1, D), [cx, cy] = round(me, q1 + .02, D), T = Math.hypot(cx - bx, cy - by) || 1, ex = bx + (cx - bx) / T * 620 * w.f, ey = by + (cy - by) / T * 620 * w.f;
    const arrow = (x, y, a) => at(g, x, y, a, k, k, () => { line(g, [[-40, 0], [4, 0]], [[4.6, '#17141f'], [2.4, '#c79a63']]); g.beginPath(); g.moveTo(14, 0); g.lineTo(1, -5.4); g.lineTo(4, 0); g.lineTo(1, 5.4); g.closePath(); g.fillStyle = '#eef3fb'; g.fill(); g.strokeStyle = '#17141f'; g.lineWidth = 1.4; g.stroke(); for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(-28, 0);
        g.lineTo(-37, s * 7);
        g.lineTo(-45, s * 7);
        g.lineTo(-40, 0);
        g.closePath();
        g.fillStyle = s > 0 ? '#d9574c' : '#ff8a78';
        g.fill();
        g.stroke();
    } });
    const dots = [];
    let got = false, met = false, freed = false;
    return { ms, begin() {
            go(w, me, 0, ms, (t) => ({ y: -3 * hump(t, 0, ms) + Math.sin(t / 120) * 1.2, r: Math.sin(t / 150) * 1.2 + (t > MEET ? 5 * dir * -Math.exp(-(t - MEET) / 90) : 0) }), 50);
            for (const p of near) {
                const dx = p.x - me.x, dy = p.y - me.y, d = Math.hypot(dx, dy) || 1, z = 11 * Math.exp(-d / (150 * k)), s = hash(p.x + p.y);
                go(w, p, 40 + d * .4, ms + 160, (t) => { const u = Math.min(1, part(t, 40 + d * .4, 260 + d * .4), 1 - part(t, ms - 40, ms + 160)), n = .75 + .25 * Math.sin(t / 47 + s * 9); return { x: dx / d * z * u * n, y: dy / d * z * u * n, r: Math.sin(t / 53 + s * 7) * z * .16 * u }; }, 44);
            }
        }, step(t, o) {
            const on1 = both(part(t, 0, 220)), turn = o > 0 ? 0 : 1;
            for (const [i, h] of thr.entries()) {
                const head = h.q + t * h.v, len = h.len * on1, n = 14, P = Array.from({ length: n + 1 }, (_, j) => { const [x, y] = round(me, head - len * (1 - j / n), h.d + 2.4 * k * Math.sin(j * .7 + t / 60 + i)); return w.pull(x, y, o - i * 14); });
                if (P.every((p) => p[2] >= 1))
                    continue;
                wisp(g, P, h.lw * 4 * k, `rgba(130, 190, 226, ${.26 * h.al})`, .8);
                wisp(g, P, h.lw * 1.5 * k, `rgba(238, 250, 255, ${h.al})`, .8);
            }
            if (turn)
                for (let i = times(1.5); i--;) {
                    const [x, y, nx, ny] = round(me, Math.random(), D * rnd(.6, 1.7)), z = rnd(150, 300);
                    dots.push(often(.5) ? F.puff('dust', x, y, -ny * z, nx * z, 3 * k, rnd(8, 13) * k, rnd(.2, .4), { a: .5 }) : F.dot('d', x, y, -ny * z + nx * 30, nx * z + ny * 30, { c: ['#cfe49a', '#6d9440'], r: rnd(1, 2) * k, life: rnd(.25, .5) }));
                }
            if (!got && o >= 0) {
                got = true;
                gather(w, dots);
            }
            if (t > SHOT && t < MEET) {
                const q = part(t, SHOT, MEET);
                arrow(mix(sx, ax, q), mix(sy, ay, q), Math.atan2(ay - sy, ax - sx));
            }
            else if (t >= MEET && t < FREE) {
                if (!met) {
                    met = true;
                    for (let i = 0; i < 9; i++)
                        F.puff('fog', ax, ay, rnd(-90, 90), rnd(-90, 90), 4 * k, 12 * k, .25, { a: .7 });
                }
                const q = mix(q0, q1, part(t, MEET, FREE)), [x, y] = round(me, q, D), [x2, y2] = round(me, q + .012, D), a = Math.atan2(y2 - y, x2 - x), a0 = Math.atan2(ay - sy, ax - sx), z = part(t, MEET, MEET + 70);
                arrow(x, y, a0 + Math.atan2(Math.sin(a - a0), Math.cos(a - a0)) * z);
            }
            else if (t >= FREE && t < FREE + 330) {
                if (!freed) {
                    freed = true;
                    tug(S, me.el, -(cx - bx) / T * 5, -(cy - by) / T * 5, 220);
                }
                const q = part(t, FREE, FREE + 330);
                arrow(mix(bx, ex, q), mix(by, ey, q), Math.atan2(ey - by, ex - bx) + q * 2.4);
            }
        } };
});
export const darkness = timed((w) => {
    const { S, F, hi: g, lo, me, view: v, k } = w, far = Math.max(...cards(w).map((p) => Math.hypot(p.x - me.x, p.y - me.y)), 1), OUT = 760, SNUFF = 960, ms = 1240, col = '#06060e';
    const win = cards(w).map((p) => { const d = Math.hypot(p.x - me.x, p.y - me.y); return { p, at: 90 + d / far * (OUT - 200) + 90 * hash(p.x * 3 + p.y) }; });
    const lit = (t, T) => (t < T - 70 ? 1 : t < T - 45 ? .35 : t < T ? .85 : 1 - part(t, T, T + 40));
    const back = cards(w).map((p) => { const d = Math.hypot(p.x - w.c.x, p.y - w.c.y); return { p, d, at: 0 }; }), most = Math.max(...back.map((x) => x.d), 1);
    for (const x of back)
        x.at = 20 + 330 * (1 - x.d / most) + 40 * hash(x.p.x + x.p.y * 3);
    let smoke = false;
    return { ms, begin() { press(S, me.el, .5); }, step(t, o) {
            if (o < 0) {
                const all = part(t, 60, OUT);
                for (const { p, at: T } of win) {
                    const a = 1 - lit(t, T);
                    if (a > 0) {
                        lo.globalAlpha = a;
                        lo.fillStyle = col;
                        lo.beginPath();
                        lo.roundRect(p.l - 3, p.t - 3, p.w + 6, p.h + 6, 11);
                        lo.fill();
                    }
                }
                lo.globalAlpha = .97 * inn(all, 1.3);
                lo.fillStyle = col;
                lo.beginPath();
                lo.rect(v.l, v.t, v.w, v.h);
                if (all < 1)
                    for (const { p } of win)
                        lo.roundRect(p.l - 3, p.t - 3, p.w + 6, p.h + 6, 11);
                lo.roundRect(me.l - 2, me.t - 2, me.w + 4, me.h + 4, 11);
                lo.fill('evenodd');
                const out1 = part(t, SNUFF, SNUFF + 60);
                lo.globalAlpha = mix(.45 * all, .985, out1);
                lo.beginPath();
                lo.roundRect(me.l - 2, me.t - 2, me.w + 4, me.h + 4, 11);
                lo.fill();
                lo.globalAlpha = 1;
                const h = out(part(t, 260, 440)) * (1 - part(t, SNUFF - 20, SNUFF + 40)) * (1 + .1 * Math.sin(t / 37)), bend = t > SNUFF - 130 ? inn(part(t, SNUFF - 130, SNUFF), 1.5) * 1.5 : Math.sin(t / 90) * .12, fy = me.y + me.h * .26;
                if (h > .02) {
                    F.light(g, me.x, fy - 12 * k, 74 * k, .62 * h, '255, 190, 96');
                    at(g, me.x, fy, bend, 1, 1, () => flame(g, 6.5 * k * h, 27 * k * h * (1 - .3 * Math.min(1, bend)), t, ['#c2501a', '#f59a36', '#ffd76a', '#fff8dc']));
                    g.strokeStyle = '#2a1a10';
                    g.lineWidth = 2;
                    g.lineCap = 'round';
                    g.beginPath();
                    g.moveTo(me.x, fy + 4 * k);
                    g.lineTo(me.x, fy - 2 * k);
                    g.stroke();
                }
                if (!smoke && t > SNUFF + 30) {
                    smoke = true;
                    for (let i = 0; i < 4; i++)
                        F.dot('s', me.x + rnd(-1, 1), fy - 4, rnd(-20, 20), rnd(-40, -10), { ramp: [[.4, '#ffcf6b'], [1, '#c2501a']], r: .9, life: rnd(.2, .4) });
                    for (let i = 0; i < 7; i++)
                        S.when(S.now + i * 34, () => F.puff('fog', me.x + Math.sin(i * 1.3) * 3, fy - 8 * k - i * 3, 6 * Math.sin(i), -52, 2.4 * k, 8 * k, .42, { a: .4 }));
                }
                return;
            }
            const z = 1 - both(part(o, 40, 470));
            if (z <= 0)
                return;
            lo.fillStyle = col;
            lo.globalAlpha = .985 * z;
            lo.beginPath();
            lo.rect(v.l, v.t, v.w, v.h);
            for (const { p } of back)
                lo.roundRect(p.l - 3, p.t - 3, p.w + 6, p.h + 6, 11);
            lo.fill('evenodd');
            for (const { p, at: T } of back) {
                const u = part(o, T, T + 70), a = z * (1 - u);
                if (a > 0) {
                    lo.globalAlpha = a;
                    lo.beginPath();
                    lo.roundRect(p.l - 3, p.t - 3, p.w + 6, p.h + 6, 11);
                    lo.fill();
                }
                const e = 1 - part(o, T, T + 170);
                if (o >= T && e > 0) {
                    lo.globalAlpha = .7 * e;
                    lo.fillStyle = 'rgba(255, 214, 140, .5)';
                    lo.beginPath();
                    lo.roundRect(p.l, p.t, p.w, p.h, 10);
                    lo.fill();
                    lo.fillStyle = col;
                }
            }
            lo.globalAlpha = 1;
        } };
});
export const dustDevil = timed((w) => {
    const { S, F, hi: g, me, k } = w, H = clamp(me.h * 2.3, 96 * k, 132 * k), BORN = 330, ms = 1640, stops = some(w, Math.min(6, 3 + Math.round(w.f - 1))).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y));
    const y = (p) => p.y + p.h * .42, way = road([[me.x, y(me)], ...stops.map((p) => ([p.x, y(p)]))]), at0 = (t) => way(both(part(t, BORN - 60, ms)));
    const met = stops.filter((p) => p.el !== me.el).map((p) => { let T = ms, b = 1e9; for (let t = BORN; t <= ms; t += 12) {
        const [x, Y] = at0(t), d = Math.hypot(x - p.x, Y - y(p));
        if (d < b - .5) {
            b = d;
            T = t;
        }
    } return { p, T: Math.min(T, ms - 60) }; });
    const dots = [];
    let got = false;
    return { ms, begin() {
            go(w, me, 0, 420, (t) => ({ r: 360 * both(part(t, 40, 400)), y: -9 * hump(t, 40, 400) }), 30);
            for (const { p, T } of met)
                go(w, p, T - 130, T + 380, (t) => { const u = part(t, T - 130, T + 380), h = Math.sin(u * Math.PI); return { x: 20 * Math.sin(u * TAU) * h, y: -34 * k * h, r: 360 * both(u), sx: 1 - .12 * h, sy: 1 - .12 * h }; }, 40);
            for (const p of cards(w))
                if (p.el !== me.el && !met.some((m) => m.p.el === p.el)) {
                    let T = 0, b = 1e9;
                    for (let t = BORN; t <= ms; t += 24) {
                        const [x, Y] = at0(t), d = Math.hypot(x - p.x, Y - p.y);
                        if (d < b) {
                            b = d;
                            T = t;
                        }
                    }
                    if (b < 130 * k) {
                        const [x, Y] = at0(T), f = 9 * Math.exp(-b / 90) + 2;
                        S.move(p.el, [{ transform: 'none' }, { transform: css({ x: (x - p.x) / b * f, y: (Y - p.y) / b * f, r: f * .5 }), offset: .5 }, { transform: 'none' }], { delay: Math.max(0, T - 160), duration: 340, easing: 'ease-in-out' });
                    }
                }
        }, step(t, o) {
            const [px, py] = at0(t), [qx] = at0(t + 40), grow = out(part(t, 40, BORN + 120), 1.4), [x, y1, q] = w.pull(px, py, o);
            if (q >= 1)
                return;
            const z = 1 - .85 * q;
            g.save();
            g.translate(x, y1);
            g.scale(z, z);
            devil(g, H, t, clamp((px - qx) / 26, -.35, .35), grow);
            g.restore();
            if (o < 0) {
                for (let i = times(2.2); i--;) {
                    const a = rnd(0, TAU), r = 26 * k, u = Math.random();
                    dots.push(F.puff('dust', px + Math.cos(a) * r, py + Math.sin(a) * r * .4, -Math.sin(a) * 130, Math.cos(a) * 50 - 20, 4 * k, rnd(10, 17) * k, rnd(.25, .5), { a: .75 }));
                    if (u < .4)
                        dots.push(F.dot('d', px + rnd(-14, 14) * k, py - rnd(.1, .9) * H, rnd(-170, 170), rnd(-120, 30), { c: GRIT, r: rnd(.8, 2) * k, life: rnd(.25, .5), fall: 160 }));
                }
            }
            if (!got && o >= 0) {
                got = true;
                gather(w, dots);
            }
        } };
});
export const gustOfWind = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, ways = ([[1, 0, v.l + v.w - me.x], [-1, 0, me.x - v.l], [0, 1, (v.t + v.h - me.y) * .92], [0, -1, (me.y - v.t) * .92]]).sort((a, b) => b[2] - a[2]), [ux, uy, LEN] = ways[0], half = (ux ? me.h : me.w) * .5 + 13 * k, BLOW = 330, SPEED = LEN / 300, ms = 1420, nx = -uy, ny = ux;
    const along = (p) => (p.x - me.x) * ux + (p.y - me.y) * uy, off = (p) => Math.abs((p.x - me.x) * nx + (p.y - me.y) * ny), size = (p) => (ux ? p.h : p.w) * .5;
    const hit = cards(w).filter((p) => along(p) > 10 && off(p) < half + size(p) * .55), side = cards(w).filter((p) => !hit.includes(p) && along(p) > -20 && off(p) < half + size(p) + 40 * k);
    const dots = [];
    let got = false;
    const fly = Array.from({ length: Math.round(9 * w.f) }, (_, i) => ({ at: BLOW + hash(i + 3) * (ms - BLOW - 260), o: (hash(i + 5) * 2 - 1) * half, v: .75 + .5 * hash(i + 8), r: (11 + 8 * hash(i + 2)) * k, s: hash(i + 6) * 6, c: ['#a9cf62', '#e2b45a', '#d98646'][i % 3] }));
    const thr = Array.from({ length: Math.round(16 * w.f) }, (_, i) => ({ o: (hash(i) * 2 - 1) * half, ph: hash(i + 30), v: .8 + .7 * hash(i + 60), len: (110 + 150 * hash(i + 90)) * k, lw: 1.1 + 2 * hash(i + 120), al: .35 + .5 * hash(i + 150) }));
    return { ms, begin() {
            go(w, me, 0, ms + 120, (t) => { const a = both(part(t, 0, BLOW - 60)) * (1 - inn(part(t, BLOW - 60, BLOW + 20), 1.5)), b = part(t, BLOW - 20, BLOW + 60) * (1 - both(part(t, ms - 40, ms + 120))); return { x: -ux * (7 * a + 6 * b) + (b ? Math.sin(t / 16) * .8 * b : 0), y: -uy * (7 * a + 6 * b), sx: 1 + .08 * a - .04 * b, sy: 1 + .12 * a - .04 * b }; }, 56);
            for (const p of hit) {
                const T = BLOW + along(p) / SPEED * .9, s = hash(p.x + p.y * 2), F2 = 15 * Math.exp(-along(p) / (LEN * 1.4));
                S.move(p.el, [...Array.from({ length: 48 }, (_, i) => { const t = mix(T, ms + 170, i / 48), z = part(t, T, T + 90) * (1 - both(part(t, ms - 30, ms + 170))), f = .5 + .5 * Math.sin(t / 27 + s * 9), a = 30 * z * f; return { transform: `translate(${(ux * F2 * z).toFixed(1)}px, ${(uy * F2 * z).toFixed(1)}px) perspective(420px) ${ux ? `rotateY(${(-ux * a).toFixed(1)}deg)` : `rotateX(${(uy * a).toFixed(1)}deg)`} rotate(${(Math.sin(t / 41 + s * 5) * 2 * z).toFixed(1)}deg)` }; }), { transform: 'none' }], { delay: T, duration: ms + 170 - T, easing: 'linear' });
            }
            for (const p of side) {
                const s = Math.sign((p.x - me.x) * nx + (p.y - me.y) * ny) || 1;
                go(w, p, BLOW + 60, ms + 120, (t) => { const z = part(t, BLOW + 60, BLOW + 220) * (1 - both(part(t, ms - 60, ms + 120))); return { x: nx * s * 4 * z * (1 + .4 * Math.sin(t / 50)), y: ny * s * 4 * z * (1 + .4 * Math.sin(t / 50)) }; }, 30);
            }
        }, step(t, o) {
            if (t < BLOW) {
                const q = 1 - part(t, 0, BLOW - 60);
                for (const s of [-1, 1])
                    for (let i = 0; i < 3; i++) {
                        const u = (part(t, i * 40, BLOW - 40) * 1.2) % 1;
                        if (u <= 0 || u >= 1)
                            continue;
                        const d = mix(74, 20, u) * k, z = Math.sin(u * Math.PI), y = s * (16 + i * 9) * k * (1 - u * .8);
                        line(g, [[me.x + ux * (d + me.w * .3 * Math.abs(ux)) + nx * y, me.y + uy * (d + me.h * .3) + ny * y], [me.x + ux * (d - 16 * k + me.w * .3 * Math.abs(ux)) + nx * y * .8, me.y + uy * (d - 16 * k + me.h * .3) + ny * y * .8]], [[2.2 * z, `rgba(228, 244, 255, ${.8 * z})`]]);
                    }
                void q;
                return;
            }
            const front = (t - BLOW) * SPEED, T0 = me.x + ux * me.w * .4, T1 = me.y + uy * me.h * .4;
            for (const [i, h] of thr.entries()) {
                const run = LEN + h.len * 2, d = ((h.ph * run + (t - BLOW) * SPEED * 1.5 * h.v) % run), hd = Math.min(d, front), tl = Math.max(0, d - h.len);
                if (tl > front || hd <= tl || tl > LEN * 1.1)
                    continue;
                const P = Array.from({ length: 8 }, (_, j) => { const u = mix(tl, hd, j / 7), spread = h.o * (1 + .22 * u / LEN) + Math.sin(u / 34 + t / 90 + i) * 2.6 * k; return w.pull(T0 + ux * u + nx * spread, T1 + uy * u + ny * spread, o - i * 8); });
                if (P.every((p) => p[2] >= 1))
                    continue;
                wisp(g, P, h.lw * 9 * k, `rgba(150, 200, 230, ${.13 * h.al})`, .6);
                wisp(g, P, h.lw * 1.7 * k, `rgba(240, 250, 255, ${.75 * h.al})`, .75);
            }
            for (const f of fly) {
                const d = (t - f.at) * SPEED * f.v;
                if (d <= 0 || d > LEN * 1.15)
                    continue;
                const z = f.o * (1 + .2 * d / LEN) + Math.sin(d / 40 + f.s) * 9 * k, [x, y, q] = w.pull(T0 + ux * d + nx * z, T1 + uy * d + ny * z, o);
                if (q >= 1)
                    continue;
                at(g, x, y, d / 34 + f.s, 1 - .7 * q, (.35 + .65 * Math.abs(Math.sin(d / 27 + f.s))) * (1 - .7 * q), () => { g.translate(-f.r / 2, 0); leaf(g, f.r, f.c); });
            }
            if (o < 0)
                for (let i = times(.6 * w.f); i--;) {
                    const a = rnd(-half, half), z = SPEED * 1000 * rnd(.7, 1.3);
                    dots.push(F.dot('d', T0 + nx * a + ux * rnd(0, 60), T1 + ny * a + uy * rnd(0, 60), ux * z + nx * rnd(-60, 60), uy * z + ny * rnd(-60, 60), { c: Math.random() < .5 ? ['#d8ee9a', '#7ea346'] : ['#f0c47c', '#b0692a'], r: rnd(1.4, 3.2) * k, drag: .3, life: rnd(.5, .9) }));
                }
            if (!got && o >= 0) {
                got = true;
                gather(w, dots);
            }
        } };
});
export const kineticJaunt = timed((w) => {
    const { S, F, lo, me, k } = w, END = 1500, near = w.list.filter((p) => p.el !== me.el && card(p)).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)).slice(0, 5), ring = near.slice(0, 4).sort((a, b) => Math.atan2(a.y - me.y, a.x - me.x) - Math.atan2(b.y - me.y, b.x - me.x));
    const pts = [[me.x, me.y]];
    ring.forEach((p, i) => { const a = Math.atan2(p.y - me.y, p.x - me.x) + Math.PI / 2, s = i % 2 ? 1 : -1; pts.push([p.x + Math.cos(a) * s * p.w * .3, p.y + Math.sin(a) * s * p.h * .7]); });
    if (pts.length < 2)
        pts.push([me.x + 40, me.y - 30], [me.x - 40, me.y - 20]);
    pts.push([me.x, me.y]);
    const way = road(pts), T0 = 130, q = (t) => { const u = part(t, T0, END); return mix(u, both(u), .6); };
    const miss = near.map((p) => { let T = 0, b = 1e9; for (let t = T0; t < END; t += 10) {
        const [x, y] = way(q(t)), d = Math.hypot((x - p.x) * .6, y - p.y);
        if (d < b) {
            b = d;
            T = t;
        }
    } return { p, T, on: false }; });
    const play = carry(w, END, { shade: 0,
        pose(t) { const [x, y] = way(q(t)), [a] = way(q(t + 26)), z = Math.min(1, part(t, T0, T0 + 120), 1 - part(t, END - 130, END)), c = hump(t, 0, T0 + 30); return { x: x - me.x, y: y - me.y + 4 * c, up: .34 * z, r: clamp((a - x) * 1.7, -24, 24) * z + 360 * both(part(t, 640, 960)), sx: 1 + .04 * c - .12 * z, sy: 1 - .14 * c - .06 * z }; },
        step(t) { for (const m of miss)
            if (!m.on && t > m.T + 60) {
                m.on = true;
                const [x, y] = way(q(m.T)), d = Math.hypot(x - m.p.x, y - m.p.y) || 1;
                tug(S, m.p.el, (x - m.p.x) / d * 12, (y - m.p.y) / d * 9, 300, Math.sign(x - m.p.x) * 4);
                for (let i = 0; i < 6; i++)
                    F.spark(x, y, rnd(-110, 110), rnd(-110, 60), 'force');
            } },
        land() { press(S, me.el, .5); shove(S, me, { push: 5, far: 90, list: rest(w) }); },
    }), tail = play.step;
    return { ms: END, begin: play.begin, step(t, o) {
            const h = q(t), b = q(t - 420);
            if (t > T0 && (h > b || o > 0))
                for (const s of [-1, 1]) {
                    const n = 26, a = o > 0 ? q(END - 420) : b, P = Array.from({ length: n + 1 }, (_, i) => { const u = mix(a, h, i / n), [x, y] = way(u), [x2, y2] = way(Math.min(1, u + .01)), l = Math.hypot(x2 - x, y2 - y) || 1, d = s * (8 + 5 * Math.sin(u * 30 + s)) * k * Math.min(1, me.h / 40); return w.pull(x - (y2 - y) / l * d, y + (x2 - x) / l * d, o - (n - i) * 5); });
                    if (P.every((p) => p[2] >= 1))
                        continue;
                    wisp(lo, P, 14 * k, 'rgba(110, 90, 250, .26)', .9);
                    wisp(lo, P, 6 * k, s > 0 ? '#a89bff' : '#6fd0ff', .9);
                    wisp(lo, P, 1.8 * k, '#ffffff', .9);
                }
            tail(t, o);
        } };
});
export const nathairsMischief = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, all = some(w, 4), s = 50 * k, [A, B] = [...all].sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)), left = all.filter((p) => p !== A && p !== B), C = left[0] || A || me, D = left[1] || C, A1 = A || me, B1 = B || A1, SWAP = [280, 640], TICK = [760, 1080], POUR = [1180, 1330], ms = 1560;
    const above = (p) => ([p.x, Math.max(v.t + s * .8, p.t - s * .34)]), key1 = ([[0, [me.x, me.y]], [SWAP[0], above(A1)], [SWAP[1] - 60, above(B1)], [TICK[0], [C.x - C.w * .3, C.y]], [TICK[1], [C.x + C.w * .3, C.y - 4]], [POUR[0], above(D)], [ms + 40, above(D)]]);
    const fly = (t) => { let i = 0; while (i < key1.length - 2 && t > key1[i + 1][0])
        i++; const u = both(part(t, key1[i][0], key1[i + 1][0])), [x, y] = [mix(key1[i][1][0], key1[i + 1][1][0], u), mix(key1[i][1][1], key1[i + 1][1][1], u)]; return ([x, y - Math.sin(u * Math.PI) * Math.min(40 * k, Math.hypot(key1[i + 1][1][0] - key1[i][1][0], key1[i + 1][1][1] - key1[i][1][1]) * .3) + Math.sin(t / 90) * 3 * k]); };
    let dir = 1, big = false;
    const drops = Array(Math.max(4, Math.round(D.w / (24 * k)))).fill(0).map((_, i, l) => ({ x: D.l + D.w * (i + .5 + rnd(-.3, .3)) / l.length, L: rnd(.3, .85) * D.h, b: rnd(3, 5.4) * k, late: rnd(0, 110) }));
    return { ms, begin() {
            press(S, me.el, .7);
            if (A1 !== B1)
                for (const [p, q, e] of ([[A1, B1, 1], [B1, A1, -1]]))
                    go(w, p, SWAP[0], ms + 420, (t) => { const u = both(part(t, SWAP[0], SWAP[1])) - both(part(t, ms + 20, ms + 420)), m = Math.sin(u * Math.PI), dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || 1; return { x: dx * u - dy / l * m * 26 * k * e, y: dy * u + dx / l * m * 26 * k * e, r: 14 * m * e, sx: 1 - .08 * m, sy: 1 - .08 * m }; }, 70);
            if (C !== A1)
                go(w, C, TICK[0] - 20, TICK[1] + 120, (t) => { const z = hump(t, TICK[0] - 20, TICK[1] + 120) ** .6; return { x: Math.sin(t / 15) * 4.6 * z, y: -Math.abs(Math.sin(t / 34)) * 5 * z, r: Math.sin(t / 21) * 4 * z }; }, 46);
        }, step(t, o) {
            const [x0, y0] = fly(t), [x1] = fly(t + 20);
            if (Math.abs(x1 - x0) > .7)
                dir = x1 > x0 ? 1 : -1;
            const on1 = part(t, POUR[0] + 30, POUR[1]);
            if (on1 > 0) {
                if (!big && on1 > .5) {
                    big = true;
                    tug(S, D.el, 0, 4, 260);
                }
                const st = part(t, POUR[0] + 30, POUR[0] + 100) * (1 - part(t, ms - 140, ms - 30));
                if (st > 0) {
                    const [px, py] = fly(t);
                    line(g, [[px, py + s * .22], [px + 2, mix(py + s * .22, D.t + 3, st)]], [[7 * k * st, '#7a1f4a'], [4.4 * k * st, '#ff78b4'], [1.4 * k * st, '#ffe0ee']]);
                }
                for (const [lw, c, dy] of ([[3, '#7a1f4a', 0], [0, '#ff78b4', 0], [-3.4, '#ffd0e4', -1]]))
                    for (const d of [{ x: D.x, L: 0, b: 0, late: 0 }, ...drops]) {
                        const [X, Y, u] = w.pull(d.x, D.t + 2, o);
                        if (u >= 1)
                            continue;
                        g.fillStyle = g.strokeStyle = c;
                        g.lineCap = 'round';
                        if (!d.b) {
                            const W = D.w * .44 * on1 * (1 - u);
                            g.beginPath();
                            g.ellipse(X, Y + dy, Math.max(1, W + lw * .5), Math.max(.5, (4.6 * k + lw * .5) * (1 - .6 * u)), 0, 0, TAU);
                            g.fill();
                            continue;
                        }
                        if (Math.abs(d.x - D.x) > D.w * .44 * on1)
                            continue;
                        const L = d.L * out(part(t, POUR[0] + 90 + d.late, ms + 40), 1.4) * (1 - part(o, 0, 150)), b = Math.max(.4, (d.b + lw * .5) * on1 * (1 - .5 * u));
                        g.lineWidth = b * 1.2;
                        g.beginPath();
                        g.moveTo(X, Y);
                        g.lineTo(X, Y + L);
                        g.stroke();
                        g.beginPath();
                        g.ellipse(X, Y + L, b, b * 1.25, 0, 0, TAU);
                        g.fill();
                    }
            }
            const [x, y, q] = w.pull(x0, y0, o - 120), z = out(part(t, 0, 160)) * (1 - .8 * q);
            if (q >= 1)
                return;
            at(g, x, y, dir * Math.sin(t / 100) * .12, z, z, () => pixieDragon(g, s, dir, Math.sin(t / 27), t));
            for (let i = times(1.1); i--;)
                F.dot('s', x - dir * s * rnd(.2, .7), y + rnd(-.1, .3) * s, -dir * rnd(5, 40), rnd(-10, 50), { ramp: [[.4, '#ffffff'], [.8, i % 2 ? '#ffd98a' : '#ff9ad2'], [1, '#a86be6']], r: rnd(.7, 1.5), life: rnd(.3, .6), fall: 60 });
        } };
});
export const locateObject = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = other(w, 230 * k), s = 44 * k, JERK = [560, 700, 820], LIFT = 900, ms = 1420, up = me.t - w.view.t > s * 1.2 ? -1 : 1, A = Math.atan2(p.y - me.y, p.x - me.x), base = up < 0 ? -Math.PI / 2 : Math.PI / 2;
    const goal = clamp(Math.atan2(Math.sin(A - base), Math.cos(A - base)), -1.5, 1.5);
    const nose = (t) => { const c = part(t, 150, JERK[0]); return mix(Math.sin(t / 92) * .95 * (1 - c * .6), goal, both(part(t, 400, JERK[0]))) + (t > JERK[0] ? Math.sin(t / 13) * .05 : 0); };
    const pose = (t) => { let d = 0; for (const [i, j] of JERK.entries())
        d += (7 + i * 3) * out(part(t, j, j + 50)) * (1 - .62 * both(part(t, j + 60, j + 130))); d *= 1 - both(part(t, ms - 120, ms + 120)); return { x: Math.cos(A) * d + Math.sin(t / 92) * 2 * (1 - part(t, 300, 500)), y: Math.sin(A) * d, r: nose(t) * 3 * (1 - part(t, ms - 100, ms + 100)) }; };
    let n = 0;
    const open = (t) => out(part(t, LIFT, LIFT + 170), 1.8) * (1 - inn(part(t, ms - 40, ms + 130), 1.8));
    return { ms, begin() {
            go(w, me, 0, ms + 130, pose, 80);
            if (p.el !== me.el)
                S.move(p.el, [...Array.from({ length: 30 }, (_, i) => { const z = open(mix(LIFT, ms + 150, i / 30)); return { transformOrigin: '50% 0%', transform: `perspective(360px) rotateX(${(52 * z).toFixed(1)}deg) rotate(${(-2.4 * z).toFixed(1)}deg)` }; }), { transformOrigin: '50% 0%', transform: 'none' }], { delay: LIFT, duration: ms + 150 - LIFT, easing: 'linear' });
        }, step(t, o) {
            const z = open(t), kx = p.x, ky = p.t + p.h * .82, ks = Math.min(42 * k, p.w * .5);
            if (z > .02 && o < 0) {
                F.light(g, kx, ky, 62 * k, .7 * z, '255, 214, 120');
                at(g, kx, ky, -.12, z, z, () => key(g, ks));
                if (often(.5))
                    F.spark(kx + rnd(-.5, .5) * ks, ky, rnd(-30, 30), rnd(-90, -20), 'gold', { life: rnd(.25, .5), fall: 30 });
            }
            if (o >= 0) {
                const [x, y, u] = w.pull(kx, ky, o);
                if (u < 1)
                    at(g, x, y - Math.sin(Math.min(1, u * 1.6) * Math.PI) * 16 * k, -.12 + u * 6, 1 - .6 * u, 1 - .6 * u, () => key(g, ks));
            }
            const [X, Y, q] = w.pull(me.x + (pose(t).x || 0), me.y + up * me.h * .5 + (pose(t).y || 0), o - 60);
            if (q >= 1)
                return;
            const grow = out(part(t, 0, 200), 1.6);
            g.save();
            if (o < 60) {
                g.beginPath();
                g.rect(w.view.l, up < 0 ? w.view.t : me.t + me.h * .5, w.view.w, up < 0 ? me.y - w.view.t : w.view.h);
                g.clip();
            }
            at(g, X, Y - up * 5 * k, (up < 0 ? 0 : Math.PI) + nose(t) * (1 - q), 1 - .8 * q, 1 - .8 * q, () => twig(g, s, 14 * k, grow));
            g.restore();
            while (n < 3 && t >= JERK[n]) {
                n++;
                const a = base + goal, nx = X + Math.cos(a) * s, ny = Y + Math.sin(a) * s;
                for (let i = 0; i < 7; i++)
                    F.dot('d', nx, ny, Math.cos(a) * rnd(40, 200) + rnd(-50, 50), Math.sin(a) * rnd(40, 200) + rnd(-50, 50), { c: ['#d8ee9a', '#7ea346'], r: rnd(1, 2.2) * k, life: rnd(.2, .4) });
            }
        } };
});
export const animalMessenger = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, s = 30 * k, PEEK = 280, TAKE = 460, GO = 620, END = 1900;
    const dir = v.x > me.x ? 1 : -1, y0 = me.t + me.h + 5, x1 = dir > 0 ? me.l + me.w + 5 : me.l - 5, down = v.t + v.h - y0 > me.h * 1.6 ? 1 : -1, y1 = y0 + down * (me.h + 10), x2 = x1 + dir * (me.w + 10), room2 = dir > 0 ? x2 < v.l + v.w - 30 : x2 > v.l + 30, y2 = y1 + down * (me.h + 10), deep = room2 && y2 > v.t + 20 && y2 < v.t + v.h - 8;
    const way = road(([[me.x + dir * me.w * .18, y0], [x1 - dir * 16, y0], [x1, y0 + down * 13], [x1, y1 - down * 13], [x1 + dir * 14, y1], ...(deep ? [[x2 - dir * 14, y1], [x2, y1 + down * 13], [x2, y2 - down * 13], [x2 + dir * 14, y2]] : []), [dir > 0 ? v.l + v.w + s * 1.6 : v.l - s * 1.6, deep ? y2 : y1]])), run = (t) => part(t, GO, END - 40) ** 1.12;
    const hop = cards(w).map((p) => { for (let t = GO; t < END; t += 14) {
        const [x, y] = way(run(t));
        if (Math.abs(x - p.x) < p.w / 2 + 4 && Math.abs(y - p.y) < p.h / 2 + 9)
            return { p, at: t, up: y > p.y ? -1 : 1 };
    } return null; }).filter((x) => !!x);
    let face = dir;
    const [sx, sy] = way(0);
    return { ms: END - 60, begin() {
            go(w, me, 0, GO + 60, (t) => ({ y: -4 * hump(t, 60, 220) + 3 * hump(t, TAKE - 60, TAKE + 90), r: dir * (1.6 * hump(t, 60, 220) - 3 * hump(t, TAKE - 110, TAKE + 90)) }), 30);
            for (const h of hop)
                S.move(h.p.el, [{ transform: 'none' }, { transform: `translateY(${(h.up * 5).toFixed(1)}px) rotate(${(rnd(-1.4, 1.4)).toFixed(1)}deg)`, offset: .3 }, { transform: `translateY(${(-h.up * 1.5).toFixed(1)}px)`, offset: .65 }, { transform: 'none' }], { delay: h.at, duration: 260, easing: 'ease-out' });
        }, step(t) {
            if (t >= END)
                return;
            if (t < GO) {
                const u = out(part(t, 60, PEEK), 1.6), st = both(part(t, PEEK - 40, PEEK + 80)) * (1 - both(part(t, TAKE + 50, GO))), q = part(t, PEEK, TAKE), look = Math.sin(part(t, 150, PEEK + 40) * TAU) * .1;
                g.save();
                g.beginPath();
                g.rect(v.l, me.t + me.h - 2, v.w, v.h);
                g.clip();
                at(g, sx, sy + s * .5 - (1 - u) * s * 1.1, look, 1, 1, () => mouse(g, s, face, t / 60, q >= 1 ? 1 : 0, st * .55));
                g.restore();
                if (q > 0 && q < 1) {
                    const x = mix(me.x, sx + dir * s * .4, both(q)), y = mix(me.y, sy + s * .1, inn(q, 1.6)) - Math.sin(q * Math.PI) * 14 * k;
                    at(g, x, y, q * 6, 1, 1, () => { g.beginPath(); g.roundRect(-s * .12, -s * .34, s * .24, s * .68, s * .1); g.fillStyle = '#f6ead0'; g.fill(); g.strokeStyle = '#17141f'; g.lineWidth = 1.4; g.stroke(); g.fillStyle = '#c0392f'; g.fillRect(-s * .12, -s * .05, s * .24, s * .1); });
                }
                return;
            }
            const q = run(t), [x, y] = way(q), [a, b] = way(Math.min(1, q + .012)), dx = a - x, dy = b - y;
            if (Math.abs(dx) > .4)
                face = dx > 0 ? 1 : -1;
            const ang = clamp(Math.atan2(dy, Math.abs(dx) + .01), -1.35, 1.35) * face;
            at(g, x, y + s * .22, ang, 1, 1, () => mouse(g, s, face, t / 21, 1, 0));
            if (often(.5))
                F.puff('dust', x - face * s * .4, y + 5, -face * rnd(10, 50), rnd(-16, 4), 2 * k, 6 * k, .25, { a: .7 });
        } };
});
export const locateAnimals = timed((w) => {
    const { S, F, hi: g, lo, me, view: v, k } = w, p = roomy(w, 62 * k, 215 * k), s = 46 * k, STOP = 1000, RISE = 1130, SINK = 1720, END = 1980, dir = p.x >= me.x ? 1 : -1, ey = p.t + p.h + 4, ex = clamp(p.x - dir * (p.w * .5 + s * .1), v.l + s, v.l + v.w - s), sx = me.x - dir * me.w * .1, sy = me.t + me.h + 4;
    const mx = (sx + ex) / 2, bend = (Math.abs(ey - sy) < 60 ? 30 : 0) * k, way = road([[sx, sy], [mix(sx, ex, .3) - dir * 12 * k, mix(sy, ey, .2) + bend], [mx + dir * 16 * k, mix(sy, ey, .55) + bend], [ex, ey]]), pr = (t) => { const u = part(t, 120, STOP); return clamp(u + .035 * Math.sin(u * 15)); };
    const M = Math.max(7, Math.round(Math.hypot(ex - sx, ey - sy) / (25 * k))), marks = Array.from({ length: M }, (_, i) => { const q = (i + 1) / (M + .4), [x, y] = way(q), [a, b] = way(Math.min(1, q + .03)), an = Math.atan2(b - y, a - x); return { q, x: x - Math.sin(an) * (i % 2 ? 6 : -6) * k, y: y + Math.cos(an) * (i % 2 ? 6 : -6) * k, a: an + Math.PI / 2 }; });
    const D = visit(w), HERE = [RISE - 40, RISE + 210];
    HERE.forEach((T, i) => { for (const e of [-1, 1])
        D.step('split', p, (i ? .42 : -.3) * dir + e * .12, e * .3, dir * (.9 + i * .2), T + (e > 0 ? 40 : 0), SINK - T - 60, { r: .9, rgb: '200, 240, 138' }); });
    D.breath(RISE + 330, p.x + dir * p.w * .3, p.t - 14 * k, dir, 2.4);
    const V = D.play(END);
    return { ms: END - 60, begin() { var _a; press(S, me.el, .5); (_a = V.begin) === null || _a === void 0 ? void 0 : _a.call(V); }, step(t) {
            if (t >= END)
                return;
            const q = pr(t), end = 1 - part(t, SINK, END);
            for (const m of marks) {
                const z = part(q, m.q - .1, m.q) * (1 - .55 * part(q, m.q + .1, m.q + .5)) * end;
                if (z > 0) {
                    lo.globalAlpha = z;
                    print(lo, m.x, m.y, 6.4 * k, m.a, '#c8f08a');
                    lo.globalAlpha = 1;
                }
            }
            const gr = out(part(t, RISE + 120, RISE + 420), 1.5) * (1 - inn(part(t, SINK, SINK + 180), 1.7));
            if (gr > 0)
                for (const [u, H] of [[-.34, 25], [-.25, 16]])
                    sprout(g, p.x + p.w * u, p.t + 1, H * k * gr, gr);
            if (t < STOP) {
                const [x, y] = way(q);
                F.light(lo, x, y, 22 * k, .5, '200, 240, 138');
                for (let i = times(1.3); i--;)
                    for (const e of [-1, 1])
                        F.puff('fog', x + dir * 6 * k + e * 5 * k, y - 2, dir * rnd(16, 60) + e * rnd(6, 24), rnd(-30, 6), 2.4 * k, rnd(9, 15) * k, rnd(.3, .5), { a: .6 });
            }
            V.step(t, -1);
        } };
});
export const knock = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 135), WRAP = 330, HITS = [520, 740, 960], POP = 960, END = 1900, dx = Math.sign(p.x - me.x) || 1, a = Math.atan2(p.y - me.y, p.x - me.x), r = 6.6 * k, s = Math.min(27 * k, p.h * .62), W = p.w / 2 + 4, H = p.h / 2 + 4;
    const N = Math.max(8, Math.round(Math.hypot(W, H) * 2 / (r * 1.6))), links = [0, 1].flatMap((d) => Array.from({ length: N + 1 }, (_, i) => { const u = i / N, x = mix(-W, W, u), y = (d ? 1 : -1) * mix(-H, H, u) + 4 * Math.sin(u * Math.PI); return { u, d, i, x, y, a: Math.atan2((d ? 1 : -1) * H, W), vx: rnd(-90, 90) + (u - .5) * 150, vy: rnd(-190, -20), w: rnd(-9, 9), late: Math.abs(u - .5) * 170 }; }));
    let n = 0, popped = false;
    const jolt = (t) => HITS.reduce((m, h) => m + (t >= h ? Math.exp(-(t - h) / 70) * Math.cos((t - h) / 13) : 0), 0);
    return { ms: END - 60, begin() {
            go(w, me, HITS[0] - 130, HITS[2] + 200, (t) => { let d = 0; for (const h of HITS)
                d += -4 * hump(t, h - 130, h - 40) + 12 * inn(part(t, h - 50, h), 2) * (1 - both(part(t, h + 10, h + 110))); return { x: Math.cos(a) * d, y: Math.sin(a) * d }; }, 56);
            go(w, p, WRAP - 120, POP + 20, (t) => ({ x: Math.cos(a) * 5 * jolt(t), y: Math.sin(a) * 5 * jolt(t) + 1.5 * jolt(t), sx: 1 - .06 * hump(t, WRAP - 120, WRAP + 60), sy: 1 - .06 * hump(t, WRAP - 120, WRAP + 60) }), 50);
            S.move(p.el, [...Array.from({ length: 30 }, (_, i) => { const u = i / 30, z = out(part(u, .06, .36), 2) * (1 - both(part(u, .66, 1))); return { transformOrigin: dx > 0 ? '100% 50%' : '0% 50%', transform: `perspective(420px) rotateY(${(dx * 48 * z + 3 * Math.sin(u * 30) * z * (1 - u)).toFixed(1)}deg)` }; }), { transformOrigin: dx > 0 ? '100% 50%' : '0% 50%', transform: 'none' }], { delay: POP + 60, duration: END - POP - 120, easing: 'linear' });
        }, step(t) {
            if (t >= END)
                return;
            const on1 = part(t, 30, WRAP), J = jolt(t), sx = Math.cos(a) * 5 * J, sy = Math.sin(a) * 5 * J + 1.5 * J, f = t - POP;
            for (const l of links) {
                if (on1 < l.u * .8 + .1)
                    continue;
                let x = p.x + l.x + sx, y = p.y + l.y + sy - Math.abs(J) * 3 * Math.sin(l.u * Math.PI), an = l.a + J * .2 * (l.i % 2 ? 1 : -1), z = 1;
                const d = (f - l.late) / 1000;
                if (d > 0) {
                    x += l.vx * d;
                    y += l.vy * d + 640 * d * d;
                    an += l.w * d;
                    z = 1 - part(d, .34, .62);
                }
                if (z <= 0 || y > v.t + v.h)
                    continue;
                at(g, x, y, an, z, z, () => link(g, r, l.i % 2 === 1));
            }
            const lk = out(part(t, WRAP - 90, WRAP + 40), 1.5);
            if (lk > 0) {
                const d = Math.max(0, f - 130) / 1000, z = lk * (1 - part(d, .4, .66));
                if (z > 0)
                    at(g, p.x + sx + d * 40 * dx, p.y + sy + 4 - Math.abs(J) * 7 + (d > 0 ? -90 * d + 700 * d * d : 0), J * .22 + d * 4 * dx, z, z, () => padlock(g, s, out(part(t, POP, POP + 60))));
            }
            while (n < 3 && t >= HITS[n]) {
                n++;
                const big = n === 3 ? 1.6 : 1, x = p.x - Math.cos(a) * p.w * .3, y = p.y - Math.sin(a) * p.h * .4;
                for (let i = 0; i < 9 * big; i++)
                    F.spark(x, y, rnd(-190, 190) * big, rnd(-190, 90) * big, 'steel');
                shove(S, p, { push: 6 * big, far: 150 * big, list: rest(w, p) });
            }
            for (const [i, h] of HITS.entries()) {
                const u = part(t, h, h + 460);
                if (u <= 0 || u >= 1)
                    continue;
                g.lineCap = 'round';
                for (const d of [0, 11])
                    for (let j = 0; j < 4; j++) {
                        const R = (30 + d + (150 + i * 60) * out(u, 1.5)) * k * w.f ** .5, b = j * Math.PI / 2 + .78;
                        g.strokeStyle = `rgba(255, 240, 206, ${.75 * (1 - u)})`;
                        g.lineWidth = d ? 1.3 : 2.4;
                        g.beginPath();
                        g.arc(p.x, p.y, R, b - .34, b + .34);
                        g.stroke();
                    }
            }
            if (!popped && t >= POP) {
                popped = true;
                for (let i = 0; i < 16; i++)
                    F.spark(p.x, p.y - s * .4, rnd(-150, 150), rnd(-300, -60), 'gold');
            }
            const li = hump(t, POP + 90, END - 60);
            if (li > 0) {
                const x = p.x - dx * p.w * .3;
                g.save();
                g.beginPath();
                g.rect(p.l - 30, p.t - 14, p.w + 60, p.h + 28);
                g.clip();
                F.light(g, x, p.y, 66 * k, .55 * li, '255, 226, 150');
                g.restore();
                if (often(.5))
                    F.spark(x, p.y + rnd(-.4, .4) * p.h, -dx * rnd(20, 100), rnd(-30, 30), 'gold', { fall: 0, life: rnd(.25, .5) });
            }
        } };
});
export const pyrotechnics = (w) => { var _a; return (((_a = w.opts) === null || _a === void 0 ? void 0 : _a.way) === 'smoke' ? smokeScreen : fireworks)(w); };
const fireworks = timed((w) => {
    const { S, F, hi: g, lo, me, view: v, k } = w, LIT = 260, END = 1980, n = Math.min(9, 5 + Math.round((w.f - 1) * 1.6)), HUE = [['#ffffff', '#ff9a7a', '#e2402f', '255, 120, 90'], ['#ffffff', '#ffe08a', '#e2972f', '255, 214, 120'], ['#ffffff', '#9ff5c0', '#2fae6a', '130, 240, 170'], ['#ffffff', '#a9dcff', '#3f7fe8', '140, 196, 255'], ['#ffffff', '#ffa8e6', '#b341c4', '244, 150, 236']];
    const top = v.t + Math.min(v.h * .5, Math.max(90 * k, me.t - v.t)), all = Array.from({ length: n }, (_, i) => { const u = (i + .5) / n, at0 = LIT + 40 + i * 1000 / n, x = v.l + v.w * clamp(.12 + .76 * ((i * .618 + .3) % 1) + .04 * hash(i)), y = mix(v.t + 46 * k, top, hash(i * 3 + 1)); return { at: at0, boom: at0 + 260, x, y, c: HUE[i % 5], R: (52 + 34 * hash(i + 8)) * k, big: false, u, sh: i % 3 }; });
    return { ms: END - 60, end: END + 100, begin() {
            go(w, me, 0, LIT + 1000, (t) => { let y = 0; for (const r of all)
                y += 5 * Math.max(0, 1 - Math.abs(t - r.at - 20) / 50); return { y, x: Math.sin(t / 15) * .9 }; }, 60);
            for (const r of all)
                for (const p of cards(w)) {
                    const d = Math.hypot(p.x - r.x, p.y - r.y);
                    if (p.el === me.el || d > 150 * k)
                        continue;
                    const z = 1 - d / (150 * k);
                    S.move(p.el, [{ filter: 'none' }, { filter: `brightness(${(1 + 1.5 * z).toFixed(2)}) saturate(.6)`, offset: .14 }, { filter: 'none' }], { delay: r.boom, duration: 300, easing: 'ease-out', composite: 'add' });
                    if (z > .45)
                        S.move(p.el, [{ transform: 'none' }, { transform: `scale(1, ${(1 - .16 * z).toFixed(2)})`, offset: .3 }, { transform: 'none' }], { delay: r.boom, duration: 240 });
                }
        }, step(t) {
            if (t >= END)
                return;
            blaze(w, t, out(part(t, 0, 240), 1.5) * (1 - inn(part(t, 1300, 1640), 1.3)) * (1.12 - .42 * all.reduce((m, r) => Math.max(m, hump(t, r.at - 30, r.at + 150)), 0)));
            for (const r of all) {
                const q = part(t, r.at, r.boom);
                if (q <= 0)
                    continue;
                if (q < 1) {
                    const P = (u) => ([mix(clamp(mix(me.x, r.x, .35), me.l + 12, me.l + me.w - 12), r.x, u) + Math.sin(u * 13 + r.at) * 5 * k * u * (1 - u) * 3, mix(me.t - 4 * k, r.y, out(u, 1.5))]), pts = Array.from({ length: 9 }, (_, i) => P(Math.max(0, out(q, 1.1) - .26 * (1 - i / 8))));
                    line(g, pts, [[6 * k, 'rgba(255, 170, 80, .25)'], [2 * k, '#ffe7b0']]);
                    const [x, y] = pts[8];
                    g.fillStyle = '#fff';
                    g.beginPath();
                    g.arc(x, y, 2.8 * k, 0, TAU);
                    g.fill();
                    for (let i = times(1.6); i--;)
                        F.spark(x, y, rnd(-40, 40), rnd(20, 130), 'fire', { life: rnd(.2, .45) });
                    continue;
                }
                if (!r.big) {
                    r.big = true;
                    const N = 26;
                    for (let i = 0; i < N; i++) {
                        const a = i / N * TAU + rnd(-.06, .06), z = r.R * 5.4 * (r.sh === 1 ? (i % 2 ? 1 : .56) : r.sh === 2 ? .8 + .3 * Math.abs(Math.sin(a * 2.5)) : rnd(.86, 1.06));
                        F.dot('s', r.x, r.y, Math.cos(a) * z, Math.sin(a) * z, { ramp: [[.12, r.c[0]], [.55, r.c[1]], [1, r.c[2]]], r: rnd(1.1, 1.9) * Math.min(1.3, k), life: rnd(.5, .85), drag: 3.6, fall: 95, len: .034 });
                    }
                    for (let i = 0; i < 9; i++)
                        F.dot('s', r.x, r.y, rnd(-90, 90), rnd(-90, 90), { ramp: [[.4, '#ffffff'], [1, r.c[1]]], r: 1, life: rnd(.4, .7), drag: 2, fall: 60 });
                }
                const z = 1 - part(t, r.boom, r.boom + 260);
                if (z > 0) {
                    F.light(lo, r.x, r.y, r.R * 2.3, .6 * z, r.c[3]);
                    F.light(g, r.x, r.y, r.R * .7 * (1 - z * .4), .9 * z, '255, 255, 255');
                }
            }
        } };
});
const smokeScreen = timed((w) => {
    const { S, F, hi: g, lo, me, view: v, k } = w, POUR = 640, FULL = 1560, GO = 1760, END = 2560, hw = Math.min(me.w * .46, 130 * k), R = Math.max(Math.hypot(Math.max(me.x - v.l, v.l + v.w - me.x), Math.max(me.y - v.t, v.t + v.h - me.y)), 200);
    const step = Math.max(66 * k, Math.sqrt(v.w * v.h / 110)), nx = Math.ceil(v.w / step) + 1, ny = Math.ceil(v.h / step) + 1, all = Array.from({ length: nx * ny }, (_, i) => { const x = v.l + (i % nx + .1 + .8 * hash(i) - .5) * step, y = v.t + (Math.floor(i / nx) + .1 + .8 * hash(i + 3) - .5) * step, d = Math.hypot(x - me.x, y - me.y); return { x, y, d, ux: (x - me.x) / (d || 1), uy: (y - me.y) / (d || 1), r: step * (1 + .42 * hash(i + 5)), w: hash(i + 9) - .5, s: hash(i + 13) }; }).sort((a, b) => b.d - a.d);
    const pic = [0, 1, 2].map((n) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = (c.getContext('2d')); for (let i = 0; i < 15; i++) {
        const a = hash(i + n * 20) * TAU, d = 34 * hash(i * 3 + n * 20) ** .6, r = 20 + 15 * hash(i * 7 + n), X = 64 + Math.cos(a) * d, Y = 66 + Math.sin(a) * d * .9, l = x.createRadialGradient(X - r * .25, Y - r * .4, 0, X, Y, r);
        const up = 1 - (Y - 30) / 90;
        l.addColorStop(0, `rgba(${Math.round(mix(116, 240, up))}, ${Math.round(mix(104, 228, up))}, ${Math.round(mix(100, 208, up))}, .62)`);
        l.addColorStop(.6, `rgba(${Math.round(mix(92, 208, up))}, ${Math.round(mix(82, 192, up))}, ${Math.round(mix(80, 172, up))}, .34)`);
        l.addColorStop(1, 'rgba(160, 144, 130, 0)');
        x.fillStyle = l;
        x.fillRect(0, 0, 128, 128);
    } return c; });
    const Q = .36, M = step * 2.7, sky = document.createElement('canvas'), s2 = (sky.getContext('2d'));
    sky.width = Math.ceil((v.w + M * 2) * Q);
    sky.height = Math.ceil((v.h + M * 2) * Q);
    const jets = Array.from({ length: 13 }, (_, i) => ({ x: (hash(i * 5 + 2) - .5) * 1.9, d: hash(i + 31) - .5 }));
    let shut = false;
    return { ms: END - 60, begin() {
            go(w, me, 0, POUR + 300, (t) => ({ x: Math.sin(t / 15) * .9, sy: 1 - .2 * hump(t, POUR - 60, POUR + 130), sx: 1 + .05 * hump(t, POUR - 60, POUR + 130) }), 30);
            for (const p of cards(w))
                if (p.el !== me.el) {
                    const d = Math.hypot(p.x - me.x, p.y - me.y), T = POUR + d / R * (FULL - POUR) * .7, dx = (p.x - me.x) / (d || 1), dy = (p.y - me.y) / (d || 1);
                    S.move(p.el, [{ transform: 'none' }, { transform: `translate(${(dx * 5).toFixed(1)}px, ${(dy * 5).toFixed(1)}px)`, offset: .3 }, { transform: 'none' }], { delay: T, duration: 420, easing: 'ease-in-out' });
                }
        }, step(t) {
            if (t >= END)
                return;
            blaze(w, t, out(part(t, 0, 240), 1.5) * (1 - .8 * both(part(t, POUR - 200, POUR))) * (1 - part(t, POUR + 60, POUR + 420)));
            if (t > POUR - 230 && t < POUR + 620) {
                if (often(.5))
                    F.spark(me.x + rnd(-hw, hw), me.t, rnd(-30, 30), rnd(-120, -40), 'fire', { life: rnd(.3, .6), fall: -30 });
            }
            for (const [i, c] of jets.entries()) {
                const u = part(t, POUR - 260 + i * 52, POUR + 420 + i * 52);
                if (u <= 0 || u >= 1)
                    continue;
                const r = mix(9, 62, out(u, 1.4)) * k;
                lo.save();
                lo.globalAlpha = Math.min(1, u * 7) * (1 - part(u, .7, 1));
                lo.translate(me.x + c.x * hw + c.d * 40 * k * u, me.t + 2 - 118 * k * out(u, 1.25));
                lo.rotate(c.d * u * 1.6 + i);
                lo.drawImage(pic[i % 3], -r, -r, r * 2, r * 2);
                lo.restore();
            }
            if (!shut && t >= POUR - 40) {
                shut = true;
                for (let i = 0; i < 26; i++)
                    F.spark(me.x + rnd(-hw, hw), me.t, rnd(-190, 190), rnd(-260, -20), 'fire');
            }
            if (t < POUR - 30)
                return;
            const front = R * part(t, POUR, FULL) ** .92;
            let any = false;
            s2.setTransform(1, 0, 0, 1, 0, 0);
            s2.clearRect(0, 0, sky.width, sky.height);
            for (const [i, c] of all.entries()) {
                const far = Math.min(c.d, front * (.82 + .3 * c.s)), z = front / Math.max(1, c.d), a = Math.min(1, z * 1.6), gone = both(part(t, GO + (1 - c.d / R) * 150 + c.s * 120, GO + 330 + (1 - c.d / R) * 120 + c.s * 130));
                if (gone >= 1 || a <= .05)
                    continue;
                const roll = (1 - part(z, .8, 1.6)) * Math.sin(t / 110 + c.s * 9) * 7 * k, up = part(t, POUR, END), x = me.x + (hash(c.s * 91) - .5) * 2 * hw * (1 - Math.min(1, z)) + c.ux * far - c.uy * roll + c.w * 54 * k * Math.sin(t / 330 + c.s * 5), y = me.t + me.h * .5 * Math.min(1, z) - 10 * k * (1 - Math.min(1, z)) + c.uy * far + c.ux * roll - 70 * k * gone - (34 + 30 * c.s) * k * up, r = c.r * mix(.34, 1, Math.min(1, far / (120 * k))) * (1 + .4 * gone);
                const an = c.w * t / 420 + c.s * 6, co = Math.cos(an) * Q, si = Math.sin(an) * Q;
                any = true;
                s2.globalAlpha = a * (1 - gone);
                s2.setTransform(co, si, -si, co, (x - v.l + M) * Q, (y - v.t + M) * Q);
                s2.drawImage(pic[i % 3], -r * 1.25, -r * 1.25, r * 2.5, r * 2.5);
            }
            if (any)
                lo.drawImage(sky, v.l - M, v.t - M, v.w + M * 2, v.h + M * 2);
        } };
});
export const seeInvisibility = timed((w) => {
    const { S, F, hi: g, lo, me, view: v, k } = w, H = clamp(v.h * .2, 104 * k, 150 * k), dir = me.x < v.x ? 1 : -1, x0 = clamp(me.x + dir * 150 * k, v.l + 56 * k, v.l + v.w - 56 * k), y0 = clamp(me.y + H * .5, v.t + H + 14, v.t + v.h - 14), THROW = 230, FALL = 640, KNOW = 1080, END = 2300, out0 = (dir > 0 ? v.l + v.w - x0 : x0 - v.l) + 70 * k;
    const still = sneaker(.5, 0), N = still.length, seed = still.map((_, i) => ({ d: hash(i), r: (.8 + 1.1 * hash(i + 50)) * Math.min(1.35, k), at: THROW + 90 + 330 * hash(i + 90), sx: rnd(-34, 34) * k, tw: hash(i + 9) * 7 }));
    const walk = (t) => { const u = part(t, KNOW + 130, END - 80); return { d: out0 * inn(u, 1.25), ph: .5 + u * 15 * Math.max(1, out0 / (190 * k)) ** .5 }; };
    const steps = [];
    let last = 0, thrown = false;
    return { ms: END - 60, begin() { S.move(me.el, [{ transform: 'none' }, { transform: `translate(${-dir * 7}px, 4px) rotate(${-dir * 6}deg)`, offset: .35 }, { transform: `translate(${dir * 9}px, -5px) rotate(${dir * 6}deg)`, offset: .55 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); go(w, me, KNOW - 40, END, (t) => { const z = both(part(t, KNOW - 40, KNOW + 100)) * (1 - both(part(t, END - 200, END))); return { r: dir * 3.4 * z, x: dir * 3 * z }; }, 30); }, step(t) {
            if (t >= END)
                return;
            if (!thrown && t >= THROW - 40) {
                thrown = true;
                for (let i = 0; i < 110; i++) {
                    const T = rnd(.36, .62), tx = x0 + rnd(-1, 1) * 92 * k, ty = y0 - H * rnd(-.1, 1.15);
                    F.dot('s', me.x + dir * me.w * .3, me.y - me.h * .2, (tx - me.x - dir * me.w * .3) / T + rnd(-26, 26), (ty - me.y) / T - 250 * T, { ramp: SILVER, r: rnd(.6, 1.5), life: T * rnd(.85, 1.15), fall: 500, drag: 0, len: .012 });
                }
            }
            if (t < THROW + 60)
                return;
            const m = walk(t), sneak = both(part(t, KNOW + 20, KNOW + 160)), gasp = hump(t, KNOW - 90, KNOW + 60), body = sneaker(m.ph, sneak), fade = 1 - part(t, END - 260, END - 40), X = x0 + dir * m.d, bob = -Math.abs(Math.sin(m.ph)) * 3.5 * k * sneak - gasp * 5 * k;
            const on1 = part(t, THROW + 200, FALL) * fade;
            F.light(lo, X, y0 - H * .5, H * .62, .2 * on1, '214, 228, 255');
            for (let i = 0; i < N; i++) {
                const s = seed[i], q = part(t, s.at - 130, s.at);
                if (q <= 0)
                    continue;
                const [a, b] = body[i], tx = X + dir * a * H, ty = y0 + b * H + bob, x = mix(tx + s.sx, tx, out(q)), y = mix(ty - 40 * k, ty, inn(q, 1.6)), tw = .62 + .38 * Math.sin(t / 95 + s.tw);
                g.globalAlpha = q * fade * tw;
                g.fillStyle = i % 4 ? '#ffffff' : '#b9ccf2';
                g.beginPath();
                g.arc(x, y, s.r * (1 + .5 * (1 - tw)), 0, TAU);
                g.fill();
                if (i % 9 === 0 && t > KNOW && often(.05))
                    F.dot('s', x, y, rnd(-8, 8), rnd(0, 20), { ramp: SILVER, r: .8, life: rnd(.3, .6), fall: 90 });
            }
            const eye = part(t, KNOW - 120, KNOW - 50) * fade * (1 - hump(t, KNOW + 30, KNOW + 90));
            if (eye > 0)
                for (const d of [-.026, .03]) {
                    const ex = X + (d - .02 * dir * (1 - sneak) + dir * .1 * 1.3 * sneak + dir * .02) * H, ey = y0 - .94 * H + bob;
                    g.globalAlpha = eye;
                    g.fillStyle = '#ffffff';
                    g.beginPath();
                    g.ellipse(ex, ey, 2.7 * k, (2.9 + 1.5 * gasp) * k, 0, 0, TAU);
                    g.fill();
                    g.fillStyle = '#17141f';
                    g.beginPath();
                    g.arc(ex - dir * 1 * k, ey, 1.25 * k, 0, TAU);
                    g.fill();
                }
            const st = Math.floor(m.ph / Math.PI);
            if (m.d > 0 && st !== last) {
                last = st;
                steps.push({ x: X + dir * 7 * k, y: y0 + (st % 2 ? 3 : -2) * k, at: t });
            }
            for (const s of steps) {
                g.globalAlpha = .85 * (1 - part(t, s.at + 420, s.at + 900)) * (1 - part(t, END - 180, END));
                if (g.globalAlpha <= .01)
                    continue;
                g.fillStyle = '#e4ecff';
                g.beginPath();
                g.ellipse(s.x, s.y, 5.6 * k, 2.1 * k, 0, 0, TAU);
                g.fill();
                g.beginPath();
                g.ellipse(s.x - dir * 7.6 * k, s.y, 2.2 * k, 1.8 * k, 0, 0, TAU);
                g.fill();
            }
            g.globalAlpha = 1;
        } };
});
export const HOLDS = {
    'cloud-of-daggers': cloudOfDaggers, 'crown-of-madness': crownOfMadness, earthbind, 'enhance-ability': (w) => { var _a; return (/cha|wis/.test(((_a = w.opts) === null || _a === void 0 ? void 0 : _a.way) || '') ? enhanceAbility : enhance)(w); }, suggestion, 'warding-wind': wardingWind, 'locate-object': locateObject,
    darkness, 'detect-thoughts': detectThoughts, 'dust-devil': dustDevil, 'gust-of-wind': gustOfWind, 'kinetic-jaunt': kineticJaunt, 'mind-spike': mindSpike, 'nathairs-mischief': nathairsMischief, 'phantasmal-force': phantasmalForce,
};
export const WAYS = {
    'air-bubble': [airBubble, 2000], darkvision: [darkvision, 1900], 'lesser-restoration': [lesserRestoration, 1660], 'animal-messenger': [animalMessenger, 2000], 'locate-animals-or-plants': calm(locateAnimals, 2080, 1.5),
    'blindness-deafness': [blindnessDeafness, 1820], knock: [knock, 2000], pyrotechnics: [pyrotechnics, 2720], 'see-invisibility': [seeInvisibility, 2400],
};
