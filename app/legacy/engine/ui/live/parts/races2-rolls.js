// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/races2-rolls.js
import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { put } from '../lens.js';
import { carry } from '../../roll-fx/forms.js';
import { crack } from '../../roll-fx/draw.js';
import { chips, dust, room, spray } from './maneuvers-rolls.js';
import { act, kick, often, wideOf } from './feats-rolls.js';
import { at, fine, hold, once, ring, TAU } from './feats-kit.js';
import { FANGS, GEL } from './races-lens.js';
import { ready } from './redo3-lens.js';
import { CAST, CURL, DREAD, GEM, HORN, LANCE, PAGE, ROAR, RUT, SCAR } from './races2-lens.js';
import { BLOOD, cast, ELEM, gel, GEMS, horn, rigid, scar } from './races2-kit.js';
const CRUMB = ['#7d6f8e', '#3f354e', ''];
const pair = (g, x, y, half, L, W, turn = 0, al = 1) => { for (const s of [-1, 1]) {
    const [a, b, c] = rigid([[s * half * .7, L * .86], [s * (half + L * .7), L * .91], [s * half, 0]], turn, x, y);
    horn(g, a, b, c, W, 0, al, .25);
} };
const maw = (S, mx, W, H, up, hot, glo, t) => { if (up > .01)
    put(S.hi, FANGS, mx - W / 2, S.h - H, W, H, 1.2, { UP: up, HOT: hot, GLO: glo, t: t / 1000 }); };
const inhale = (S, x, y, k, n, dt, rgb) => { for (let i = often(n, dt); i--;) {
    const a = -Math.PI / 2 + rnd(-1, 1), r = rnd(110, 250) * k;
    S.dot('s', x + Math.cos(a) * r, y + Math.sin(a) * r, -Math.cos(a) * r * 2.6, -Math.sin(a) * r * 2.6, { ramp: [[.4, '#ffffff'], [1, `rgb(${rgb})`]], r: rnd(.6, 1.7), life: .36, fall: 0, drag: 0, len: .045 });
} };
const gems = (G, k) => Array.from({ length: 6 }, (_, i) => { const w = 62 * k, h = 24 * k, q = fine(), one = () => { const n = document.createElement('canvas'); n.width = Math.ceil(w * q); n.height = Math.ceil(h * q); return n; }, a = one(), b = one(), g = (a.getContext('2d')), d = (b.getContext('2d')); g.scale(q, q); put(g, GEM, 0, 0, w, h, q, { DK: G.DK, LT: G.LT, S: i + 3 }); d.drawImage(a, 0, 0); d.globalCompositeOperation = 'source-in'; d.fillStyle = '#07060c'; d.fillRect(0, 0, b.width, b.height); return [a, b]; });
const stone = (g, [pic, dark], x, y, a, L, w, seen = 1, al = 1, ash = 0) => at(g, x, y, a, 1, 1, () => { const x0 = seen < 1 ? -L * seen : -L / 2; g.beginPath(); g.rect(-L * 1.5, -L, L * 1.5 + (seen < 1 ? 0 : L), L * 2); g.clip(); if (al >= 1) {
    g.globalAlpha *= .4;
    g.drawImage(dark, x0 - 2, -w / 2 + 4, L, w);
    g.globalAlpha /= .4;
} g.globalAlpha *= al; g.drawImage(pic, x0, -w / 2, L, w); if (ash > 0) {
    g.globalAlpha *= .8 * ash;
    g.drawImage(dark, x0, -w / 2, L, w);
} });
const ray = (g, x, y, X, Y, q, k) => { if (q <= .01)
    return; const ex = mix(x, X, q), ey = mix(y, Y, q), l = g.createLinearGradient(x, y, ex, ey); l.addColorStop(0, 'rgba(255, 250, 230, .15)'); l.addColorStop(1, 'rgba(255, 246, 214, .75)'); g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = l; for (const [w, a] of [[7 * k, .16], [1.8 * k, .8]]) {
    g.globalAlpha = a;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(ex, ey);
    g.stroke();
} g.restore(); };
export const FORMS = {
    'races2-horns'(c) {
        ready(HORN, SCAR);
        const { S } = c, k = wideOf(S), one = once(), UP = 640, HOOK = 1060, DOWN = 1780, END = 2380;
        carry(c, { trail: .15, hit: .3 });
        act(c, END, 560, ({ z, fx, fy, R }) => {
            const rise = out(part(z, 0, UP), 1.8), toss = out(part(z, HOOK, HOOK + 130), 2), wind = both(part(z, HOOK - 260, HOOK - 30)) * (1 - toss), off = inn(part(z, DOWN, END - 80), 1.6), half = Math.max(R * .62, 24 * k), y0 = fy + R * .55, y = mix(y0 + 170 * k, y0, rise) + 20 * k * wind - 40 * k * toss + (S.h + 80 * k - y0) * off, L = 142 * k, sh = z > HOOK ? ring(z - HOOK, 140, 34) : 0;
            if (z > HOOK)
                scar(S.lo, [-1, 1].map((s) => ({ k: 'cut', a: [fx + s * half, y0 + 4 * k], b: [fx + s * half * .9, y0 - 40 * k * toss], r: 8 * k, d: 11 * (1 - part(z, END - 420, END)) })));
            pair(S.hi, fx, y, half, L, 23 * k, .05 * sh, rise * (1 - part(off, .3, .8)));
            one('touch', z >= UP, () => { var _a, _b; kick(S, c.dice, { h: 3, turn: .06, dur: .14 }); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .25); });
            one('hook', z >= HOOK + 40, () => { var _a, _b; S.hop(fx, fy, 1.9); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.4); kick(S, c.dice, { h: 96, turn: .7, spin: 1, dur: .8 }); chips(S, fx, y0, -Math.PI / 2, 1.1, 26, 480, CRUMB, 6); dust(S, fx, y0, 0, Math.PI, 14, 300, 32); spray(S, fx, fy, -Math.PI / 2, 1.2, 22, 460, 'steel'); });
            one('fall', z >= HOOK + 840, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .8); dust(S, fx, fy + R * .6, 0, Math.PI, 10, 240, 26); });
            return undefined;
        });
    },
    'races2-goring'(c) {
        ready(HORN, SCAR);
        const { S } = c, k = wideOf(S), one = once(), STEP = [60, 360, 620, 840], HIT = 1240, DRAG = 1560, OUT = 1960, END = 2560;
        carry(c, { trail: .15, hit: .3 });
        act(c, END, 620, ({ z, dt, fx, fy, R }) => {
            const half = Math.max(R * .5, 21 * k), y1 = fy + R * .35, y0 = S.h + 50 * k, go = .3 * both(part(z, 240, 900)) + .7 * inn(part(z, 860, HIT), 2), drag = 58 * k * out(part(z, HIT, DRAG), 2), pull = inn(part(z, OUT, END - 60), 1.5), y = mix(y0, y1, go) - drag + (y0 + 90 * k - y1) * pull, sway = Math.sin(z / 110) * .05 * (1 - part(z, 860, HIT)) * part(z, 200, 500), L = 142 * k, off = 1 - part(z, END - 460, END), sh = z > HIT ? ring(z - HIT, 150, 30) : 0, top = Math.min(y, z > HIT ? y1 - drag : y);
            if (go > .02)
                scar(S.lo, [-1, 1].map((s) => ({ k: 'cut', a: [fx + s * half * 1.06, S.h + 30], b: [fx + s * half * .96, Math.min(S.h, top + 6 * k)], r: 10 * k, d: 13 * off })));
            pair(S.hi, fx + sway * 120 * k, y, half, L, 23 * k, sway + .04 * sh, part(z, 40, 300) * (1 - part(pull, .3, .8)));
            STEP.forEach((T, i) => one('s' + i, z >= T, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .35 + .25 * i); kick(S, c.dice, { h: 3 + 3 * i, turn: i % 2 ? .05 : -.05, dur: .16 }); dust(S, fx + (i % 2 ? 1 : -1) * 50 * k, S.h - 30, -Math.PI / 2, 1.2, 6 + 2 * i, 220, 30); }));
            if (z > 500 && z < HIT)
                for (let i = often(70 * go + 20, dt); i--;) {
                    const s = Math.random() < .5 ? -1 : 1;
                    chips(S, fx + s * half, y + 6, -Math.PI / 2 + s * .9, .7, 1, 260, CRUMB, 4.4);
                }
            one('hit', z >= HIT, () => { var _a, _b; S.hop(fx, fy, 2.3); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.8); kick(S, c.dice, { h: 30, dy: -46 * k, turn: .35, dur: .6 }); chips(S, fx, y1, -Math.PI / 2, 1.3, 34, 560, CRUMB, 7); dust(S, fx, y1, 0, Math.PI, 20, 380, 38); spray(S, fx, fy, -Math.PI / 2, 1.2, 26, 520, 'steel'); });
            one('tear', z >= OUT, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .5); kick(S, c.dice, { h: 10, dy: 10 * k, turn: -.12, dur: .3 }); chips(S, fx, y1 - drag, Math.PI / 2, .9, 12, 300, CRUMB, 5); });
            return undefined;
        });
    },
    'races2-charge'(c) {
        ready(SCAR);
        const { S } = c, k = wideOf(S), one = once(), N = 9, HIT = 1500, END = 2560, T = Array.from({ length: N }, (_, i) => HIT * (1 - (1 - i / N) ** 1.75));
        let m = 0;
        let l = [];
        carry(c, { trail: .15, hit: .3 });
        act(c, END, 700, ({ z, fx, fy, R }) => {
            if (!m) {
                m = room(S, fx);
                const x0 = m > 0 ? S.w + 10 : -10, y0 = Math.min(S.h - 40, fy + 150 * k);
                l = Array.from({ length: N }, (_, i) => { const q = (i + .4) / N, e = 1 - (R + 40 * k) / Math.max(140, Math.hypot(fx - x0, fy - y0)), u = q * e; return [mix(x0, fx, u) + (i % 2 ? 1 : -1) * 7 * k, mix(y0, fy, u) + Math.sin(u * Math.PI) * 26 * k + (i % 2 ? 1 : -1) * 15 * k]; });
            }
            const off = 1 - part(z, END - 560, END), to = ([fx, fy]), front = ([-1, 1].map((s) => ({ k: 'hoof', a: [fx + s * Math.max(R * .8, 28 * k), fy + R * .5 + 6 * k], b: [fx + s * Math.max(R * .8, 28 * k) - m * 8, fy - 60], r: 27 * k, d: 12 * part(z, HIT, HIT + 40) * off }))), run = l.map((a, i) => ({ k: 'hoof', a, b: [a[0] - (l[0][0] - to[0]), a[1] - (l[0][1] - to[1])], r: (17 + i * .8) * k, d: (6 + i * .5) * part(z, T[i], T[i] + 40) * (1 - part(z, T[i] + 900, T[i] + 1700)) }));
            scar(S.lo, [...front, ...run]);
            l.forEach(([x, y], i) => one('s' + i, z >= T[i], () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .2 + .07 * i); if (i > 4)
                kick(S, c.dice, { h: i - 2, turn: i % 2 ? .04 : -.04, dur: .13 }); dust(S, x, y, m > 0 ? 0 : Math.PI, .9, 6, 220, 26); chips(S, x, y, m > 0 ? -.6 : -2.5, .7, 5, 260, CRUMB, 4); }));
            one('hit', z >= HIT, () => { var _a, _b; S.hop(fx, fy, 2.3); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.8, -m); kick(S, c.dice, { h: 74, dx: -m * 30, turn: -m * .6, spin: -m, dur: .72 }); crack(S, fx, fy + R * .5, { n: 6, len: 70 * k, ms: 800, w: 1.4 }); chips(S, fx, fy, -Math.PI / 2 - m * .4, 1.2, 30, 540, CRUMB, 7); dust(S, fx, fy, 0, Math.PI, 22, 400, 40); });
            one('land', z >= HIT + 760, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7); dust(S, fx, fy + R * .7, 0, Math.PI, 9, 220, 26); });
            return undefined;
        });
    },
    'races2-hooves'(c) {
        ready(SCAR);
        const { S } = c, k = wideOf(S), one = once(), SET = [120, 420], LEAN = 800, HIT = 1240, END = 2360;
        let m = 0;
        carry(c, { trail: .15, hit: .3 });
        act(c, END, 520, ({ z, fx, fy, R }) => {
            if (!m)
                m = room(S, fx);
            const off = 1 - part(z, END - 520, END), gone = 1 - part(z, HIT - 40, HIT + 500), lean = both(part(z, LEAN, HIT - 60)), r1 = Math.max(R * .74, 25 * k);
            scar(S.lo, [...[-1, 1].map((s, i) => ({ k: 'hoof', a: [fx + m * (R + 74 * k) + s * 23 * k, fy + (44 + 9 * s) * k], b: [fx + m * (R + 150 * k) + s * 23 * k, fy + 20 * k], r: 21 * k, d: (6 * part(z, SET[i], SET[i] + 60) + 6 * lean) * gone })), ...[-1, 1].map((s) => ({ k: 'hoof', a: [fx + s * r1, fy + R * .3], b: [fx + s * r1 - m * 30, fy + R * .3 - 60], r: 30 * k, d: 14 * part(z, HIT, HIT + 36) * off }))]);
            SET.forEach((T, i) => one('s' + i, z >= T, () => { var _a, _b; const x = fx + m * (R + 74 * k) + (i ? 23 : -23) * k; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .45); dust(S, x, fy + 44 * k, 0, Math.PI, 7, 180, 24); kick(S, c.dice, { h: 4, turn: m * .04, dur: .16 }); }));
            if (lean > .2 && lean < 1)
                for (let i = 1; i--;)
                    if (Math.random() < .25)
                        chips(S, fx + m * (R + 74 * k), fy + 44 * k, -Math.PI / 2, 1.4, 1, 120, CRUMB, 3);
            one('hit', z >= HIT, () => { var _a, _b; S.hop(fx, fy, 2.4); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.9, -m); kick(S, c.dice, { h: 116, dx: -m * 46, turn: -m * .8, spin: -m * 2, dur: .86 }); chips(S, fx, fy + R * .3, -Math.PI / 2 - m * .5, 1.1, 34, 640, CRUMB, 7); dust(S, fx, fy + R * .3, 0, Math.PI, 22, 420, 42); spray(S, fx, fy, -Math.PI / 2 - m * .4, 1, 20, 520, 'steel'); });
            one('land', z >= HIT + 880, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .9); dust(S, fx, fy + R * .7, 0, Math.PI, 12, 260, 28); });
            return undefined;
        });
    },
    'races2-leonin'(c) {
        ready(SCAR);
        const { S } = c, k = wideOf(S), one = once(), PRESS = 520, RIP = 1120, STOP = 1330, END = 2500;
        let m = 0;
        carry(c, { trail: .15, hit: .3 });
        act(c, END, 460, ({ z, dt, fx, fy, R }) => {
            if (!m)
                m = room(S, fx);
            const L = Math.min(112 * k, S.w * .27) + R * .5, q = out(part(z, RIP, STOP), 1.5), dent = both(part(z, 0, PRESS)) * (1 - part(z, RIP, STOP + 200)), off = 1 - part(z, END - 560, END), sh = z > PRESS && z < RIP ? Math.sin(z / 13) * 1.1 : 0;
            const claw = Array.from({ length: 4 }, (_, i) => { const u = i - 1.5, a = ([fx + m * L * .92 + u * 9 * k * m, fy - L * .58 + u * 25 * k + Math.abs(u) * 7 * k]), b = ([fx - m * L * .98 + u * 7 * k * m, fy + L * .42 + u * 27 * k - Math.abs(u) * 9 * k]); return { a, b, u }; });
            scar(S.lo, [{ k: 'dent', a: [fx + m * L * .7 + sh, fy - L * .3], r: 62 * k, d: 7 * dent }, ...claw.map(({ a, b, u }) => ({ k: 'cut', a, b: [mix(a[0], b[0], Math.max(.05, q)), mix(a[1], b[1], Math.max(.05, q))], r: (12 - 1.6 * Math.abs(u)) * k, d: (7 * part(z, PRESS - 120, PRESS + 60) + 9 * q) * off }))]);
            one('press', z >= PRESS - 80, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .9); kick(S, c.dice, { h: 5, dx: m * 7, turn: m * .1, dur: .24 }); dust(S, fx + m * L * .7, fy - L * .3, 0, Math.PI, 12, 230, 32); });
            if (z > RIP && z < STOP)
                for (const { a, b } of claw)
                    for (let i = often(120, dt); i--;)
                        chips(S, mix(a[0], b[0], q), mix(a[1], b[1], q), Math.atan2(b[1] - a[1], b[0] - a[0]), .8, 1, 420, CRUMB, 5.5);
            one('rip', z >= RIP + 70, () => { var _a, _b; S.hop(fx, fy, 2); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.5, -m); kick(S, c.dice, { h: 26, dx: -m * 34, dy: 14 * k, turn: -m * .9, dur: .5 }); spray(S, fx, fy, m > 0 ? Math.PI * .85 : Math.PI * .15, .7, 26, 520, 'steel'); });
            return undefined;
        });
    },
    'races2-ram'(c) {
        ready(CURL);
        const { S } = c, k = wideOf(S), one = once(), UP = 560, BACK = [700, 1120], HIT = 1330, OFF = 2040, END = 2620;
        carry(c, { trail: .15, hit: .3 });
        act(c, END, 520, ({ z, fx, fy, R }) => {
            const H = 128 * k, brow = fy + R * .82, y0 = brow + 330 * k, seen = brow + 120 * k, wind = both(part(z, BACK[0], BACK[1])), hit = inn(part(z, BACK[1] + 40, HIT), 2.2), off = inn(part(z, OFF, END - 60), 1.6), sh = z > HIT ? ring(z - HIT, 170, 30) : 0, y = mix(mix(y0, seen, out(part(z, 0, UP), 2)) + 34 * k * wind, brow, hit) + 7 * k * Math.abs(sh) + (y0 - brow) * off, turn = .035 * Math.sin(z / 160) * (1 - hit) + .03 * sh, lk = 1 - part(z, END - 520, END);
            if (z > HIT)
                scar(S.lo, [{ k: 'dent', a: [fx, brow - 6 * k], r: 40 * k, d: 11 * lk }]);
            for (const s of [-1, 1])
                at(S.hi, fx, y, turn, 1, 1, () => { S.hi.rotate(s * .26); put(S.hi, CURL, s > 0 ? -H * .15 : -H * 1.03, -H * .34, H * 1.18, H * 1.18, fine(), { SD: s, AL: part(z, 40, UP * .7) * (1 - part(off, .3, .8)) }); });
            one('up', z >= UP, () => { var _a, _b; return (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .3); });
            if (z > BACK[1] && z < HIT)
                for (let i = 2; i--;)
                    dust(S, fx + rnd(-60, 60) * k, y + H * .4, Math.PI / 2, .6, 1, 160, 28);
            one('hit', z >= HIT, () => { var _a, _b; S.hop(fx, fy, 2.4); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 2); kick(S, c.dice, { h: 20, dy: -40 * k, turn: .14, dur: .42 }); crack(S, fx, brow - 8 * k, { n: 9, len: 96 * k, ms: 1000, w: 1.7 }); chips(S, fx, brow, -Math.PI / 2, 1.5, 26, 480, CRUMB, 6); dust(S, fx, brow, 0, Math.PI, 24, 420, 42); });
            return undefined;
        });
    },
    'races2-tortle'(c) {
        ready(SCAR);
        const { S } = c, k = wideOf(S), one = once(), IN = 420, JERK = [[760, 1040], [1200, 1480], [1640, 1940]], END = 2760;
        carry(c, { trail: .15, hit: .3 });
        act(c, END, 420, ({ z, dt, fx, fy, R }) => {
            const q = JERK.reduce((a, [s, e]) => a + both(part(z, s, e)), 0) / 3, L = R * 1.1 + 118 * k, y0 = fy - R * .5 - 46 * k, y = y0 + L * q, off = 1 - part(z, END - 520, END), pull = JERK.some(([s, e]) => z > s && z < e);
            scar(S.lo, [-1, 0, 1].map((i) => ({ k: 'cut', a: [fx + i * 41 * k, y0 + Math.abs(i) * 12 * k], b: [fx + i * 36 * k, y + Math.abs(i) * 12 * k + 4], r: (17 - 2 * Math.abs(i)) * k, d: 13 * part(z, IN - 60, IN + 40) * off })));
            if (pull)
                for (const i of [-1, 0, 1])
                    for (let j = often(46, dt); j--;)
                        chips(S, fx + i * 38 * k + rnd(-9, 9) * k, y + 12 * k, Math.PI / 2 + rnd(-.8, .8), .5, 1, 150, ['#8d7f9f', '#4a3f5b', ''], 6.5);
            one('in', z >= IN, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1); kick(S, c.dice, { h: 6, turn: .06, dur: .2 }); for (const i of [-1, 0, 1])
                dust(S, fx + i * 41 * k, y0, 0, Math.PI, 5, 180, 26); });
            JERK.forEach(([s], i) => one('j' + i, z >= s + 60, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .5 + .15 * i); kick(S, c.dice, { h: 5, dy: 15 * k, turn: i % 2 ? .1 : -.1, dur: .26 }); dust(S, fx, y + 14 * k, Math.PI / 2, 1.2, 8, 170, 30); }));
            return undefined;
        });
    },
    'races2-line'(c) {
        ready(LANCE, RUT);
        const { S } = c, B = ELEM[c.m] || ELEM.fire, k = wideOf(S), one = once(), GO = 760, OFF = GO + 900, END = GO + 2060;
        let mx = 0, my = 0;
        carry(c, { trail: .1, hit: .15 });
        act(c, END, 660, ({ z, t, dt, fx, fy, R }) => {
            if (!mx) {
                mx = clamp(fx + room(S, fx) * 70 * k, 70, S.w - 70);
                my = S.h - 44 * k;
            }
            const W = Math.min(S.w, 430 * k), H = 132 * k, wx = clamp(mx, W * .5, S.w - W * .5), up = both(part(z, 40, 480)) * (1 - inn(part(z, OFF + 120, OFF + 480), 1.4)), a = Math.atan2(fy - my, fx - mx), c0 = Math.cos(a), s0 = Math.sin(a), D = Math.hypot(fx - mx, fy - my);
            const far = Math.min(s0 < 0 ? (my + 20) / -s0 : 1e4, c0 > .01 ? (S.w - mx + 20) / c0 : c0 < -.01 ? (mx + 20) / -c0 : 1e4) + 30, w = 17 * k, hd = part(z, GO, GO + 230) * (far + w * 2), tl = inn(part(z, OFF, OFF + 260), 1.4) * (far + 60) - 40, live = hold(z, GO + 60, GO + 200, OFF + 200, END - 260), al = 1 - part(z, END - 420, END), glo = B.c.CM;
            if (z < GO)
                inhale(S, mx, my, k, 70 * part(z, 0, 260), dt, B.rgb);
            if (z > GO + 40)
                at(S.lo, mx, my, a, 1, 1, () => put(S.lo, RUT, 40 * k, -w * 3, far - 40 * k, w * 6, 1.2, { HD: hd * .98, W: 10 * k, K: B.n, HOT: live, t: t / 1000, ...B.c, AL: al }));
            S.light(S.lo, fx, fy, R + 110 * k, .42 * live, B.rgb);
            if (hd > 0 && tl < far) {
                at(S.hi, mx, my, a, 1, 1, () => { S.hi.globalAlpha *= .94; put(S.hi, LANCE, 0, -w * 2.8, far, w * 5.6, 1, { HD: hd, TL: tl, W: w, K: B.n, t: t / 1000, ...B.c, AL: 1 }); });
                for (let i = often(80, dt); i--;) {
                    const u = rnd(Math.max(0, tl), Math.min(hd, far)), q = a + (Math.random() < .5 ? -1 : 1) * rnd(.4, 1.5), v = rnd(60, 260);
                    S.spark(mx + c0 * u, my + s0 * u, Math.cos(q) * v, Math.sin(q) * v, B.spark, { life: rnd(.25, .55) });
                }
            }
            one('out', z >= GO, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6); });
            one('hit', hd >= D, () => { var _a, _b; S.hop(fx, fy, 1.7); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.3); kick(S, c.dice, { h: 20, dx: c0 * 22, dy: s0 * 26, turn: .3, dur: .4 }); });
            for (let i = 0; i < 5; i++)
                one('p' + i, z >= GO + 260 + i * 130, () => kick(S, c.dice, { h: 4, turn: i % 2 ? .08 : -.08, dur: .12 }));
            maw(S, wx, W, H, up, hold(z, 320, GO, OFF, OFF + 260), glo, t);
            return undefined;
        });
    },
    'races2-gem'(c) {
        ready(GEM, ROAR);
        const { S } = c, id = ({ force: 'amethyst', rad: 'crystal', psy: 'emerald', snd: 'sapphire', necro: 'topaz' })[c.m] || 'amethyst', G = GEMS[id], C = ([`rgb(${G.LT.map((v) => Math.round(v * 255)).join()})`, `rgb(${G.DK.map((v) => Math.round(v * 255)).join()})`, '#ffffff']);
        const k = wideOf(S), one = once(), GO = 720, OFF = GO + 760, ACT = GO + 1240, END = GO + 2220, DARK = id === 'topaz', cut = gems(G, k);
        let mx = 0, my = 0;
        carry(c, { trail: .1, hit: .15 });
        let bits = [];
        act(c, END, 640, ({ z, t, dt, fx, fy, R }) => {
            const W = Math.min(S.w, 430 * k), H = 132 * k;
            if (!mx) {
                mx = clamp(fx, W * .5, S.w - W * .5);
                my = S.h - 40 * k;
                const D = Math.hypot(fx - mx, fy - my);
                bits = Array.from({ length: 34 }, (_, i) => { const far = i % 5 === 4, q = rnd(0, TAU), r = R + (14 + 78 * Math.sqrt(rnd(0, 1))) * k, A = Math.atan2(fy - my, fx - mx) + rnd(-.42, .42), x = far ? mx + Math.cos(A) * D * 1.9 : fx + Math.cos(q) * r, y = far ? my + Math.sin(A) * D * 1.9 : fy + Math.sin(q) * r * .86; return { T: GO + i * 21 + rnd(0, 24), ms: (150 + Math.hypot(x - mx, y - my) * .3) / Math.sqrt(k), x, y, a: Math.atan2(y - my, x - mx), z: rnd(.55, 1.15) * (i % 7 ? 1 : 1.35), n: i % cut.length, far }; });
            }
            const up = both(part(z, 40, 460)) * (1 - inn(part(z, OFF + 140, OFF + 500), 1.4)), live = hold(z, GO, GO + 160, ACT + 200, END - 200), beat = id === 'sapphire' ? [0, 190, 380].reduce((s, T) => s + (z > ACT - 200 + T ? ring(z - ACT + 200 - T, 90, 26) : 0), 0) : 0;
            if (z < GO)
                inhale(S, mx, my, k, 70 * part(z, 0, 260), dt, G.rgb);
            S.light(S.lo, fx, fy, R + 120 * k, .3 * live + .3 * hold(z, ACT - 200, ACT, ACT + 60, ACT + 400), G.rgb);
            const lift = id === 'amethyst' ? out(part(z, ACT - 460, ACT - 160), 2) : 0, gone = z > ACT;
            for (const b of [...bits].sort((p, q) => p.y - q.y)) {
                const u = (z - b.T) / b.ms;
                if (u < 0 || (b.far && u > 1) || (gone && u > 1))
                    continue;
                const L = 46 * k * b.z, w = 17 * k * b.z;
                if (u < 1) {
                    const e = u ** .85;
                    for (let j = 2; j >= 0; j--) {
                        const v = Math.max(0, e - j * .05);
                        stone(S.hi, cut[b.n], mix(mx, b.x, v), mix(my, b.y, v), b.a, L * mix(.5, 1.1, v), w * mix(.5, 1.1, v), 1, j ? .22 / j : 1);
                    }
                    continue;
                }
                if (!b.in) {
                    b.in = true;
                    S.puff('dust', b.x, b.y, 0, 0, 5, 20 * k, .4, { a: .5, lo: true });
                    for (let j = 4; j--;)
                        S.shard(b.x, b.y, Math.cos(b.a) * rnd(20, 170) + rnd(-70, 70), Math.sin(b.a) * rnd(20, 170) + rnd(-70, 70), rnd(1.4, 3.2) * k, C, { vz: rnd(60, 200) });
                }
                const quiver = 1.6 * ring(z - b.T - b.ms, 80, 40) * .05 + beat * .09 * (b.n % 2 ? 1 : -1) + (id === 'emerald' ? .22 * Math.sin(t / 210 + b.x * .03) * part(z, ACT - 500, ACT - 100) : 0), ox = Math.cos(Math.atan2(b.y - fy, b.x - fx)) * 10 * k * lift, oy = -26 * k * lift;
                if (lift > 0) {
                    S.lo.save();
                    S.lo.globalAlpha *= .4 * lift;
                    S.lo.fillStyle = '#05040a';
                    S.lo.beginPath();
                    S.lo.ellipse(b.x + ox, b.y + 5 * k, L * .3, w * .34, 0, 0, TAU);
                    S.lo.fill();
                    S.lo.restore();
                }
                stone(S.lo, cut[b.n], b.x + ox, b.y + oy + (id === 'emerald' ? 3 * Math.sin(t / 190 + b.x * .05) * part(z, ACT - 500, ACT - 100) : 0), b.a + quiver + lift * .5 * Math.sin(b.x), L, w, mix(.66, 1, lift), 1, DARK ? part(z, ACT - 560, ACT) : 0);
                if (id === 'crystal' && z > ACT - 460)
                    ray(S.lo, b.x, b.y, fx, fy, both(part(z, ACT - 460 + b.n * 40, ACT - 120)), k);
            }
            one('out', z >= GO, () => { var _a, _b; return (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .5); });
            for (let i = 0; i < 6; i++)
                one('p' + i, z >= GO + 260 + i * 110, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .25); kick(S, c.dice, { h: 5, dy: -4 * k, turn: i % 2 ? .08 : -.08, dur: .12 }); });
            if (DARK && z > ACT - 560 && z < ACT + 300)
                for (let i = often(34, dt); i--;)
                    S.puff('necro', fx + rnd(-100, 100) * k, fy + rnd(-70, 70) * k, rnd(-20, 20), rnd(-46, -8), 10, rnd(24, 46) * k, rnd(.5, .9), { a: .5, lo: true });
            if (id === 'sapphire')
                [0, 190, 380].forEach((T, i) => one('b' + i, z >= ACT - 200 + T, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7 + .3 * i); S.hop(fx, fy, .7 + .3 * i); kick(S, c.dice, { h: 12 + 9 * i, turn: i % 2 ? .1 : -.1, dur: .18 }); }));
            if (id === 'sapphire' && z > ACT - 200 && z < ACT + 700)
                put(S.lo, ROAR, 0, 0, S.w, S.h, .45, { C: [fx, fy], FR: (z - ACT + 200) * .62 * k + 10, PW: 1.5 * (1 - part(z, ACT + 200, ACT + 700)), t: t / 1000, S: 4 });
            if (id === 'emerald' && z > ACT - 500)
                for (let i = 0; i < 3; i++) {
                    const q = ((z - ACT + 500) / 900 + i / 3) % 1;
                    S.lo.save();
                    S.lo.strokeStyle = C[0];
                    S.lo.beginPath();
                    for (let j = 0; j <= 60; j++) {
                        const a = j / 60 * TAU, r = (R + 100 * k * q) * (1 + .06 * Math.sin(a * 5 + t / 160));
                        S.lo.lineTo(fx + Math.cos(a) * r, fy + Math.sin(a) * r * .86);
                    }
                    for (const [w, al] of [[16, .16], [7, .3], [2, .6]]) {
                        S.lo.lineWidth = w * k;
                        S.lo.globalAlpha = .5 * Math.sin(q * Math.PI) * (1 - part(z, ACT, ACT + 300)) * al;
                        S.lo.stroke();
                    }
                    S.lo.restore();
                }
            one('burst', z >= ACT, () => { var _a, _b; S.hop(fx, fy, id === 'amethyst' ? 2.2 : 1.6); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, id === 'amethyst' ? 1.8 : 1.2); kick(S, c.dice, { h: id === 'amethyst' ? 70 : 26, turn: .3, dur: .6 }); for (const b of bits)
                if (!b.far) {
                    const a = Math.atan2(b.y - fy, b.x - fx), v = id === 'amethyst' ? 460 : 150;
                    for (let j = 4; j--;)
                        S.shard(b.x, b.y - 26 * k * lift, Math.cos(a) * rnd(.3, 1) * v + rnd(-60, 60), Math.sin(a) * rnd(.3, 1) * v + rnd(-60, 60), rnd(2, 6) * k * b.z, DARK ? ['#5a5046', '#1a1712', '#8d7a55'] : C, { vz: rnd(40, 200), life: rnd(.5, .95) });
                } if (id === 'crystal') {
                S.light(S.hi, fx, fy, 150 * k, .6, G.rgb);
                spray(S, fx, fy, -Math.PI / 2, Math.PI, 34, 420, 'gold');
            } });
            maw(S, mx, W, H, up, hold(z, 320, GO, OFF, OFF + 260), G.LT, t);
            return undefined;
        });
    },
    'races2-metal'(c) {
        ready(CAST);
        const { S } = c, B = ELEM[c.m] || ELEM.fire, CM = ({ fire: [1, .74, .3], elec: [.8, .56, .33], acid: [.96, .52, .34], cold: [.84, .88, .95] })[c.m] || [1, .74, .3], hue = `rgb(${CM.map((v) => Math.round(v * 255)).join()})`, k = wideOf(S), one = once(), GO = 700, OFF = GO + 760, COOL = [OFF, OFF + 520], CK = OFF + 860, END = OFF + 1720;
        let mx = 0, my = 0;
        const S0 = rnd(1, 30);
        carry(c, { trail: .1, hit: .15 });
        act(c, END, 620, ({ z, t, dt, fx, fy, R }) => {
            const W = Math.min(S.w, 430 * k), H = 132 * k;
            if (!mx) {
                mx = clamp(fx, W * .5, S.w - W * .5);
                my = S.h - 40 * k;
            }
            const dx = fx - mx, dy = fy - my, D = Math.hypot(dx, dy) || 1, A = Math.atan2(dy, dx), up = both(part(z, 40, 460)) * (1 - inn(part(z, OFF + 60, OFF + 400), 1.4)), jet = hold(z, GO, GO + 110, OFF - 60, OFF + 120), fr = (R + 62 * k) * out(part(z, GO + 190, OFF + 240), 1.8), hot = 1 - both(part(z, COOL[0], COOL[1]));
            if (z < GO)
                inhale(S, mx, my, k, 70 * part(z, 0, 260), dt, B.rgb);
            cast(S.lo, fx, fy + R * .3, fr, { HOT: hot, CK: part(z, CK, CK + 120), OFF: part(z, CK + 160, END - 60), CM, S: S0 }, t);
            S.light(S.lo, fx, fy, R + 130 * k, .5 * Math.max(jet, hot * part(z, GO + 200, OFF)), B.rgb);
            if (jet > .02) {
                for (let i = often(150 * jet, dt); i--;) {
                    const a = A + rnd(-.27, .27), v = rnd(.8, 1.3) * D * 3.2;
                    S.puff(B.puff, mx + rnd(-10, 10) * k, my, Math.cos(a) * v, Math.sin(a) * v, 10 * k, rnd(38, 70) * k, rnd(.3, .5), { a: .8, drag: 1.5, add: B.n === 0 || B.n === 3 });
                }
                for (let i = often(110 * jet, dt); i--;) {
                    const a = A + rnd(-.24, .24), v = rnd(.75, 1.2) * D * 2.5;
                    S.dot('d', mx + rnd(-14, 14) * k, my, Math.cos(a) * v, Math.sin(a) * v, { c: ['#fffbe8', hue], r: rnd(1.6, 4.6) * k, life: rnd(.4, .7), vz: rnd(60, 220), drag: 1 });
                }
                S.light(S.hi, mx, my, 90 * k, .5 * jet, B.rgb);
            }
            if (z > OFF && z < CK)
                for (let i = often(12, dt); i--;)
                    S.puff('fog', fx + rnd(-70, 70) * k, fy + rnd(-24, 24) * k, rnd(-8, 8), rnd(-60, -26), 6, rnd(16, 32), rnd(.5, .9), { a: .3 });
            one('out', z >= GO, () => { var _a, _b; return (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .5); });
            one('hit', z >= GO + 220, () => { var _a, _b; S.hop(fx, fy, 1.5); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.2); kick(S, c.dice, { h: 22, dx: dx / D * 22, turn: .2, dur: .45 }); });
            one('crack', z >= CK, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .8); kick(S, c.dice, { h: 24, turn: .16, dur: .46 }); for (let i = 26; i--;) {
                const a = rnd(0, TAU), r = rnd(R, R + 60 * k);
                S.shard(fx + Math.cos(a) * r, fy + Math.sin(a) * r * .8, Math.cos(a) * rnd(60, 240), Math.sin(a) * rnd(60, 240), rnd(2.4, 6) * k, ['#fff6da', hue, '']);
            } spray(S, fx, fy, -Math.PI / 2, Math.PI, 26, 300, B.n === 1 ? 'ice' : 'gold'); });
            maw(S, mx, W, H, up, hold(z, 320, GO, OFF, OFF + 200), B.c.CM, t);
            return undefined;
        });
    },
};
const calm = (d) => d.die.state === 'rest' || d.die.state === undefined;
function beside(S, d, END, draw) { let on = -1, x = 0, y = 0; S.run((t, dt) => { if (on < 0) {
    if (!calm(d) && t < 1600)
        return undefined;
    on = t;
    x = d.x;
    y = d.y;
} const z = t - on; if (z > END)
    return false; draw({ t: z, dt, x, y, r: d.r }); return undefined; }); }
function springs(S, d) {
    ready(SCAR);
    const k = wideOf(S), m = room(S, d.x), one = once(), GO = 720, END = 1900, HOP = [[1000, 1, 1], [1260, 2, .8]];
    beside(S, d, END, ({ t, x, y, r }) => {
        const low = both(part(t, 40, GO - 80)), z = part(t, GO, GO + 50), off = 1 - part(t, END - 500, END), pr = (X, Y, R, D) => [-1, 1].map((s) => ({ k: 'foot', a: [X + s * R * .62, Y], b: [X + s * R * .62 + m * 12, Y - 60], r: R, d: D }));
        scar(S.lo, [...pr(x, y + r * .55, 34 * k, (9 * low + 12 * z) * off), ...HOP.flatMap(([T, i, s]) => pr(x + m * i * 74 * k, y + (24 - 26 * i) * k, 19 * k * s, 13 * part(t, T, T + 40) * off))]);
        one('in', t >= 60, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .3); });
        if (t > 300 && t < GO - 60)
            one('q' + Math.floor(t / 110), true, () => { var _a, _b; return (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 2, turn: .03 * (Math.floor(t / 110) % 2 ? 1 : -1), dur: .1 }); });
        one('go', t >= GO, () => { var _a, _b, _c, _d; S.hop(x, y, 1.6); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.1); (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 112, turn: m * .8, spin: m, dur: .84 }); dust(S, x, y + r * .7, 0, Math.PI, 16, 320, 32); chips(S, x, y + r * .6, -Math.PI / 2, 1.2, 14, 380, CRUMB, 5); });
        HOP.forEach(([T, i]) => one('h' + i, t >= T, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .3, m); dust(S, x + m * i * 74 * k, y + (24 - 26 * i) * k, 0, Math.PI, 6, 180, 22); }));
        one('land', t >= GO + 860, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6); dust(S, x, y + r * .8, 0, Math.PI, 8, 200, 24); });
    });
}
function bloodRush(S, d) {
    ready(GEL);
    const k = wideOf(S), m = room(S, d.x), one = once(), BEAT = [780, 1300], END = 2160, RAMP0 = { a: [.42, 0, .03], b: [1, .3, .24], p: 5 };
    beside(S, d, END, ({ t, dt, x, y, r }) => {
        var _a, _b;
        const src = ([-1, 1].map((s) => [x + m * (r + 66 * k), y - 30 * k + s * 15 * k])), go = out(part(t, 160, 620), 1.6), dry = inn(part(t, BEAT[1] + 80, BEAT[1] + 480), 1.4), beat = BEAT.reduce((a, T) => a + hold(t, T, T + 70, T + 90, T + 330), 0), off = 1 - part(t, END - 460, END), full = part(t, 560, BEAT[1] + 100) * off;
        scar(S.lo, src.map((a) => ({ k: 'hole', a, r: 9 * k, d: 9 * part(t, 0, 80) * off })));
        S.light(S.lo, x, y, r + 60 * k, .3 * full + .4 * beat, '220, 40, 44');
        if (go > 0 && dry < 1)
            src.forEach(([X, Y], i) => { const s = i ? 1 : -1, ex = x + m * r * .7, ey = y + s * r * .3; gel(S.lo, Array.from({ length: 13 }, (_, j) => { const u = mix(dry, go, j / 12); return ([mix(X, ex, u), mix(Y, ey, u) + s * Math.sin(u * Math.PI) * 17 * k + 3 * Math.sin(t / 90 + u * 9), (4.6 + 5 * Math.max(0, Math.sin(u * 8 - t / 60)) ** 3) * k]); }), t + i * 300); });
        (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.skin) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, full > .02 ? { ...RAMP0, k: .85 * full, g: .4 * full + .5 * beat } : null);
        one('bite', t >= 0, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .4, m); });
        BEAT.forEach((T, i) => one(i, t >= T, () => { var _a, _b, _c, _d; S.hop(x, y, 1 + .5 * i); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .8 + .4 * i); (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 16 + 22 * i, turn: m * .12, dur: .34 }); for (let j = 14 + 8 * i; j--;) {
            const a = rnd(0, TAU), v = rnd(90, 320);
            S.dot('d', x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8, Math.cos(a) * v, Math.sin(a) * v, { c: BLOOD, r: rnd(1.4, 3.4) * k, life: rnd(.35, .7), vz: rnd(40, 200) });
        } }));
        if (beat > .4)
            for (let i = often(30, dt); i--;)
                S.spark(x + rnd(-1, 1) * r, y + rnd(-1, 1) * r, rnd(-50, 50), rnd(-90, -20), 'blood', { life: .4 });
        one('end', t >= END - 40, () => { var _a, _b; return (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.skin) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, null); });
    });
}
function formerLife(S, d) {
    ready(PAGE);
    const k = wideOf(S), one = once(), LIT = 940, END = 2560, S0 = rnd(1, 40);
    beside(S, d, END, ({ t, dt, x, y, r }) => {
        const R = r + 78 * k, fr = R * both(part(t, 40, 760)) * (1 - inn(part(t, END - 620, END - 60), 1.4)), gl = hold(t, LIT, LIT + 380, END - 820, END - 480), pad = R * 1.5;
        if (fr > 2)
            put(S.lo, PAGE, x - pad, y - pad, pad * 2, pad * 2, 1.4, { C: [pad, pad], FR: fr, GL: gl, AL: 1, S: S0 });
        S.light(S.lo, x, y, R * 1.1, .3 * gl, '255, 206, 120');
        if (t < 800 || t > END - 620)
            for (let i = often(60, dt); i--;) {
                const a = rnd(0, TAU);
                S.shard(x + Math.cos(a) * fr, y + Math.sin(a) * fr, Math.cos(a) * rnd(-30, 60), Math.sin(a) * rnd(-30, 60), rnd(1.2, 3), ['#cdb68c', '#5b4a3a', ''], { vz: rnd(30, 120) });
                if (i % 2)
                    S.puff('dust', x + Math.cos(a) * fr, y + Math.sin(a) * fr, 0, rnd(-30, -8), 4, rnd(10, 18), .5, { a: .45, lo: true });
            }
        if (gl > .3)
            for (let i = often(26, dt); i--;) {
                const a = rnd(0, TAU), q = rnd(r * 1.1, fr * .85);
                S.dot('s', x + Math.cos(a) * q, y + Math.sin(a) * q, -Math.cos(a) * 60, -Math.sin(a) * 60 - 14, { ramp: [[.5, '#fff0c4'], [1, '#d79a3c']], r: rnd(.7, 1.6), life: rnd(.4, .8), fall: 0, drag: .5, len: .008 });
            }
        one('found', t >= LIT + 260, () => { var _a, _b, _c, _d; S.hop(x, y, .9); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .4); (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 22, turn: .1, dur: .44 }); });
        one('shut', t >= END - 90, () => { var _a, _b; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .3); dust(S, x, y, 0, Math.PI, 8, 160, 24); });
    });
}
function dauntless(S, d) {
    ready(DREAD);
    const k = wideOf(S), one = once(), CLOSE = 980, STILL = 1240, HIT = 1560, END = 2420;
    beside(S, d, END, ({ t, x, y, r }) => {
        const on = both(part(t, 0, CLOSE)) + (t > 300 && t < HIT ? .02 * Math.sin(t / 45) : 0), ck = part(t, HIT, HIT + 90), off = part(t, HIT + 140, END - 60);
        put(S.lo, DREAD, 0, 0, S.w, S.h, .85, { C: [x, y], RAD: r + 26 * k, ON: on, CK: ck, OFF: off, t: t / 1000, AL: .95 * Math.min(1, t / 160) });
        if (t > 260 && t < STILL - 120)
            one('d' + Math.floor(t / 90), true, () => { var _a, _b; return (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 2.4 + 2 * on, turn: .05 * (Math.floor(t / 90) % 2 ? 1 : -1), dur: .085 }); });
        one('up', t >= HIT - 300, () => { var _a, _b; return (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 46, turn: .16, dur: .3 }); });
        one('hit', t >= HIT, () => { var _a, _b; S.hop(x, y, 2); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.6); for (let i = 40; i--;) {
            const a = rnd(0, TAU), q = r + rnd(24, 150) * k;
            S.shard(x + Math.cos(a) * q, y + Math.sin(a) * q, Math.cos(a) * rnd(120, 460), Math.sin(a) * rnd(120, 460), rnd(2.4, 7) * k, ['#5a5788', '#14121f', '#cfd6ff']);
        } S.light(S.hi, x, y, 120 * k, .5, '255, 244, 214'); spray(S, x, y, -Math.PI / 2, Math.PI, 26, 420, 'gold'); });
        if (t > HIT)
            S.light(S.lo, x, y, r + 110 * k, .34 * (1 - part(t, HIT, END)), '255, 226, 160');
    });
}
export const GIFTS = { 'lucky-footwork': springs, 'vampiric-bite-add': bloodRush, 'knowledge-from-a-past-life': formerLife, fearless: dauntless };
export const BOOK = {
    horns: ['races2-horns'], 'goring-rush': ['races2-goring'], charge: ['races2-charge'], hooves: ['races2-hooves'], 'leonin-claws': ['races2-leonin'], ram: ['races2-ram'], 'tortle-claws': ['races2-tortle'],
    'breath-weapon-chromatic': ['races2-line'], 'breath-weapon-gem': ['races2-gem'], 'breath-weapon-metallic': ['races2-metal'],
};
