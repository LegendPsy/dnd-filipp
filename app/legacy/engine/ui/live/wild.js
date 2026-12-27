// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/wild.js
import { stage, clamp, part, mix, inn, out, both, rnd, RAMP, shove, press, warm, seen, tiles, oldParts, holdParts } from './kit.js';
import { shot } from './shot.js';
import { bolt } from './bolt.js';
import { OWN, dusk, glow, spot, tileOfItem } from './pen.js';
const SELF = /^barb-surge-[24567]$/;
const AUTO = /^barb-surge-[567]$/, THROW = /^(barbarian-wild-surge|unstable-backlash)$/;
const wildBar = (app) => seen(app, '.ps-bar.is-wild');
const LEAF = [[.6, '#8fcf78'], [1, '#4f8a48']];
const PLAY = {
    'barb-surge-6'(S, c, h) {
        const g = S.g, ac = seen(S.app, '.vit-ac'), p = spot(S, ac, S.w * .3, 92), HUE = ['255, 226, 140', '255, 170, 120', '255, 140, 190', '176, 150, 255', '130, 210, 255', '150, 240, 180'];
        const N = 6, SIT = 1080, STEP = 70, LAST = SIT + STEP * (N - 1), big = Math.min(S.w * .42, 180), sat = HUE.map(() => false);
        const tail = HUE.map(() => []);
        let done = false;
        S.run((t) => {
            HUE.forEach((rgb, i) => {
                const s = t - i * 34, land = SIT + i * STEP, seat = -Math.PI / 2 + i / N * 6.283;
                if (s <= 0)
                    return;
                const up = out(part(s, 0, 380), 2), tight = both(part(t, 360, land)), an = seat + (1 - part(t, 0, land)) * 9.4;
                const cx = mix(S.w / 2, p.x, tight), cy = mix(S.h * .4, p.y, tight), r = mix(big, p.w * .5, tight), hold = 1 - part(t, LAST + 120, LAST + 420);
                const x = mix(c.x, cx + Math.cos(an) * r, up), y = mix(c.y, cy + Math.sin(an) * r * mix(.72, 1.05, tight), up);
                const l = tail[i];
                l.push({ x, y });
                if (l.length > 9)
                    l.shift();
                if (hold <= 0)
                    return;
                g.lineCap = 'round';
                for (let k = 1; k < l.length; k++) {
                    g.strokeStyle = `rgba(${rgb}, ${(.5 * k / l.length * hold).toFixed(3)})`;
                    g.lineWidth = 5 * k / l.length;
                    g.beginPath();
                    g.moveTo(l[k - 1].x, l[k - 1].y);
                    g.lineTo(l[k].x, l[k].y);
                    g.stroke();
                }
                glow(S, x, y, mix(6.5, 3.4, tight) * mix(.5, 1, hold), rgb, hold);
                if (t >= land && !sat[i]) {
                    sat[i] = true;
                    S.move(ac, [{ transform: 'none' }, { transform: `translate(${(-Math.cos(seat) * 3).toFixed(1)}px, ${(-Math.sin(seat) * 3).toFixed(1)}px)`, offset: .3 }, { transform: 'none' }], { duration: 130, easing: 'ease-out' });
                    for (let k = 0; k < 5; k++)
                        S.crumb(x, y, Math.cos(seat + rnd(-1, 1)) * rnd(40, 150), Math.sin(seat + rnd(-1, 1)) * rnd(40, 150), { r: rnd(.5, 1.1), life: rnd(.2, .4) });
                }
            });
            if (t >= LAST && !done) {
                done = true;
                h.drop();
                press(S, ac, 1.4);
                warm(S, ac);
                shove(S, p, { push: 9, far: 140, skip: (n) => n === ac });
            }
            return t < LAST + 430;
        });
    },
    'barb-surge-7'(S, c, h) {
        const g = S.g, UP = 760, WIND = 1080, OFF = 1230, END = 1700;
        const vines = [[0, 5, 1.02, 1], [0, 20, .66, 1], [1, 6, .92, -1], [1, 22, .74, -1]].map(([side, x, tall, dir], i) => {
            const x0 = side ? S.w - x : x, H = S.h * tall, ph = rnd(0, 6.28), amp = rnd(7, 13), n = Math.round(H / 9);
            const pts = Array.from({ length: n + 1 }, (_, k) => { const y = S.h + 6 - k / n * H; return { x: x0 + Math.sin(k / 6.2 + ph) * amp * Math.min(1, k / 8) + dir * 5 * k / n, y }; });
            const buds = pts.map((q, k) => ({ q, k, at: k / n })).filter(({ k }) => k > 2 && k % 3 === 0).map((b, j) => ({ ...b, s: j % 2 ? 1 : -1, r: rnd(9, 15), f: j % 4 === 1 ? rnd(6.5, 9.5) : 0, blown: false, hue: Math.random() < .5 ? '#f7ecff' : '#ffb3d0' }));
            return { pts, n, buds, go: i * 70, wide: 3.6 - i * .4 };
        });
        S.when(120, () => shove(S, { x: S.w / 2, y: S.h + 40 }, { push: 10, far: 300, ms: 420 }));
        S.run((t) => {
            for (const v of vines) {
                const q = both(part(t, v.go, v.go + UP)) * (1 - inn(part(t, OFF, END - 60), 1.7)), m = q * v.n, last = Math.floor(m);
                if (m < .5)
                    continue;
                g.lineCap = g.lineJoin = 'round';
                const tip = { x: mix(v.pts[last].x, v.pts[Math.min(v.n, last + 1)].x, m - last), y: mix(v.pts[last].y, v.pts[Math.min(v.n, last + 1)].y, m - last) };
                for (const [w, col] of ([[2.6, 'rgba(14, 22, 14, .6)'], [0, '#4d8146'], [-1.7, '#8cc573']]))
                    for (let k = 0; k < last; k += 3) {
                        const e = Math.min(last, k + 3), th = v.wide * (1 - .6 * k / v.n) * clamp((m - k) / 10, .3, 1);
                        g.strokeStyle = col;
                        g.lineWidth = Math.max(.5, th + w);
                        g.beginPath();
                        g.moveTo(v.pts[k].x, v.pts[k].y);
                        for (let z = k + 1; z <= e; z++)
                            g.lineTo(v.pts[z].x, v.pts[z].y);
                        if (e === last)
                            g.lineTo(tip.x, tip.y);
                        g.stroke();
                    }
                const sway = Math.sin(t / 130) * .1 + .5 * Math.sin(part(t, WIND, WIND + 330) * Math.PI);
                for (const b of v.buds) {
                    const grown = clamp((m - b.k) / 7), a = (b.s > 0 ? -.45 : Math.PI + .45) + sway;
                    if (grown <= 0)
                        continue;
                    g.save();
                    g.translate(b.q.x, b.q.y);
                    g.rotate(a);
                    g.scale(grown, grown);
                    g.fillStyle = b.s > 0 ? '#6aa857' : '#5b9450';
                    g.strokeStyle = 'rgba(14, 22, 14, .55)';
                    g.lineWidth = 1;
                    g.beginPath();
                    g.moveTo(0, 0);
                    g.quadraticCurveTo(b.r * .5, -b.r * .5, b.r, 0);
                    g.quadraticCurveTo(b.r * .5, b.r * .5, 0, 0);
                    g.stroke();
                    g.fill();
                    g.strokeStyle = 'rgba(200, 235, 170, .7)';
                    g.lineWidth = .8;
                    g.beginPath();
                    g.moveTo(1, 0);
                    g.lineTo(b.r * .85, 0);
                    g.stroke();
                    g.restore();
                    if (!b.f)
                        continue;
                    const open = out(clamp((m - b.k - 6) / 9), 2) * (b.blown ? 0 : 1), fx = b.q.x + b.s * 5, fy = b.q.y - 4;
                    if (t > WIND + b.at * 120 && !b.blown && grown >= 1) {
                        b.blown = true;
                        for (let z = 0; z < 5; z++)
                            S.crumb(fx, fy, rnd(60, 330), rnd(-190, 30), { ramp: [[1, b.hue]], fall: 120, drag: .9, r: rnd(1.5, 2.7), len: .008, life: rnd(.5, .95) });
                    }
                    if (open > 0) {
                        g.fillStyle = b.hue;
                        for (let z = 0; z < 5; z++) {
                            const an = z / 5 * 6.283 + sway;
                            g.beginPath();
                            g.ellipse(fx + Math.cos(an) * b.f * .55 * open, fy + Math.sin(an) * b.f * .55 * open, b.f * .58 * open, b.f * .36 * open, an, 0, 6.29);
                            g.fill();
                        }
                    }
                    if (grown >= 1) {
                        g.fillStyle = '#ffd877';
                        g.beginPath();
                        g.arc(fx, fy, b.f * .3 * (b.blown ? .7 : Math.max(.2, open)), 0, 6.29);
                        g.fill();
                    }
                }
                if (t > OFF && t < END - 100 && Math.random() < .4)
                    S.crumb(tip.x, tip.y, rnd(-50, 50), rnd(-30, 40), { ramp: LEAF, fall: 260, r: rnd(.8, 1.8), len: .004, life: rnd(.3, .55) });
            }
            if (t > UP)
                h.drop();
            return t < END;
        });
    },
    'barb-surge-5'(S, c, h) {
        const g = S.g, heart = seen(S.app, '.vit-hp .hp-seal') || seen(S.app, '.vit-hp'), at = spot(S, heart, S.w - 45, 40), M = 7, RUN = 640, MEET = 120 + RUN, HITS = [MEET + 60, MEET + 170, MEET + 270], END = MEET + 620;
        const left = [c, { x: M, y: c.y }, { x: M, y: M }, { x: at.x, y: M }, at], right = [c, { x: S.w - M, y: c.y }, { x: S.w - M, y: at.y }, at];
        const walk = (l) => { const seg = l.slice(1).map((p, i) => Math.hypot(p.x - l[i].x, p.y - l[i].y)), all = seg.reduce((a, b) => a + b, 0); return (q) => { let d = clamp(q) * all, i = 0; while (i < seg.length - 1 && d > seg[i])
            d -= seg[i++]; const k = seg[i] ? d / seg[i] : 0; return { x: mix(l[i].x, l[i + 1].x, k), y: mix(l[i].y, l[i + 1].y, k) }; }; };
        const ways = [walk(left), walk(right)];
        let met = false;
        const out1 = HITS.map((_, i) => Array.from({ length: 5 }, (_, k) => { const side = (i + k) % 2, y = S.h * rnd(.12, .85); return { a: { x: side ? S.w - M : M, y }, b: { x: side ? S.w - M - rnd(34, 74) : M + rnd(34, 74), y: y + rnd(-46, 46) } }; }));
        HITS.forEach((ms, i) => S.when(ms, () => { for (const { a } of out1[i]) {
            shove(S, a, { push: 6, far: 60, ms: 200 });
            for (let k = 0; k < 5; k++)
                S.crumb(a.x, a.y, rnd(-200, 200), rnd(-160, 160), { ramp: RAMP.mana, r: rnd(.4, 1.1), life: rnd(.15, .35) });
        } }));
        S.run((t) => {
            dusk(S, .32 * part(t, 0, 120) * (1 - part(t, END - 300, END)), '10, 10, 32');
            const q = both(part(t, 120, MEET)), fade = 1 - part(t, MEET, END - 80);
            for (const w of ways) {
                for (let k = 0; k < 26; k++) {
                    const a = q * k / 26, b = q * (k + 1) / 26;
                    if (b - a < .002 || fade <= 0)
                        continue;
                    const p = w(a), n = w(b), j = () => rnd(-1.8, 1.8);
                    g.lineCap = 'round';
                    for (const [lw, col] of ([[6, `rgba(120, 150, 255, ${(.22 * fade).toFixed(3)})`], [1.6, `rgba(226, 236, 255, ${(.85 * fade).toFixed(3)})`]])) {
                        g.strokeStyle = col;
                        g.lineWidth = lw;
                        g.beginPath();
                        g.moveTo(p.x + j(), p.y + j());
                        g.lineTo(n.x + j(), n.y + j());
                        g.stroke();
                    }
                }
                if (q > 0 && q < 1) {
                    const p = w(q);
                    glow(S, p.x, p.y, 5, '190, 214, 255');
                    if (Math.random() < .7)
                        S.crumb(p.x, p.y, rnd(-140, 140), rnd(-60, 160), { ramp: RAMP.mana, r: rnd(.4, 1.1), life: rnd(.15, .4) });
                }
            }
            HITS.forEach((ms, i) => { if (t > ms && t < ms + 95)
                for (const { a, b } of out1[i])
                    bolt(g, a, b, '#9db4ff', .62); });
            if (t >= MEET && !met) {
                met = true;
                h.drop();
                S.move(heart, [{ transform: 'none' }, { transform: 'scale(1.24)', offset: .25 }, { transform: 'scale(.96)', offset: .6 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
                shove(S, at, { push: 11, far: 150 });
            }
            if (t > MEET)
                S.light(at.x, at.y, 100, .7 * (1 - part(t, MEET, MEET + 340)), '180, 206, 255');
            return t < END;
        });
    },
    'barb-surge-2'(S, c, h) {
        const g = S.g, pane = seen(S.app, '.sheet-pane'), p = spot(S, pane, S.w / 2, S.h / 2), IN = 330, POP = 520, HOME = POP + 420, away = { x: S.w * .84, y: S.h * .16 };
        const from = `${(c.x - p.l).toFixed(0)}px ${(c.y - p.t).toFixed(0)}px`, to = `${(away.x - p.l).toFixed(0)}px ${(away.y - p.t).toFixed(0)}px`;
        S.move(pane, [{ transformOrigin: from, transform: 'none', opacity: 1, easing: 'cubic-bezier(.6, 0, 1, .5)' }, { transformOrigin: from, transform: 'rotate(26deg) scale(.015)', opacity: 1 }], { duration: IN, fill: 'forwards' });
        S.when(POP, () => S.move(pane, [{ transformOrigin: to, transform: 'rotate(-22deg) scale(.015)', easing: 'cubic-bezier(.1, .8, .3, 1)' }, { transformOrigin: to, transform: 'rotate(1.6deg) scale(1.045)', offset: .62, easing: 'ease-in-out' }, { transformOrigin: to, transform: 'none' }], { duration: HOME - POP, fill: 'forwards' }));
        const VIO = [[.3, '#ffffff'], [.7, '#cbb2ff'], [1, '#7f62d6']];
        let shut = false, open = false;
        S.run((t) => {
            if (t < IN) {
                for (let k = 0; k < 2; k++) {
                    const a = rnd(0, 6.28), r = rnd(60, 190);
                    g.strokeStyle = `rgba(200, 178, 255, ${(.5 * part(t, 40, IN)).toFixed(2)})`;
                    g.lineWidth = 1.2;
                    g.beginPath();
                    g.moveTo(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r);
                    g.lineTo(c.x + Math.cos(a + .25) * r * .62, c.y + Math.sin(a + .25) * r * .62);
                    g.stroke();
                }
            }
            const spark = (q, a) => { if (a > 0)
                glow(S, q.x, q.y, 8 * a, '206, 186, 255', a); };
            spark(c, part(t, IN - 90, IN) * (1 - part(t, IN, IN + 90)));
            spark(away, part(t, POP - 70, POP) * (1 - part(t, POP, POP + 130)));
            if (t >= IN && !shut) {
                shut = true;
                h.drop();
                for (let k = 0; k < 26; k++) {
                    const a = rnd(0, 6.28), v = rnd(60, 330);
                    S.crumb(c.x, c.y, Math.cos(a) * v, Math.sin(a) * v, { ramp: VIO, fall: 90, r: rnd(.5, 1.4), life: rnd(.2, .5) });
                }
            }
            if (t >= POP && !open) {
                open = true;
                for (let k = 0; k < 40; k++) {
                    const a = rnd(0, 6.28), v = rnd(120, 520);
                    S.crumb(away.x, away.y, Math.cos(a) * v, Math.sin(a) * v, { ramp: VIO, fall: 90, r: rnd(.5, 1.6), life: rnd(.25, .55) });
                }
            }
            return t < HOME + 20;
        });
    },
    'barb-surge-4'(S, c, h, { uid }) {
        const g = S.g, tile = tileOfItem(S.app, uid) || seen(S.app, '.sheet-pane .ft-card[data-atk]');
        if (!tile) {
            h.drop();
            S.run(() => false);
            return;
        }
        h.drop();
        const p = S.at(tile), pic = shot(tile), FILL = 420, GO = 560, BACK = 1130;
        let show = () => { };
        let left = false, home = false;
        S.when(FILL, () => { show = S.hide(tile); });
        S.run((t) => {
            const q = part(t, 0, FILL);
            if (q < 1)
                for (let i = 0; i < 9; i++) {
                    const u = both(clamp(q * 1.6 - i * .07));
                    if (u <= 0 || u >= 1)
                        continue;
                    const a = Math.sin(u * Math.PI) * 44 * (i % 2 ? 1 : -1);
                    glow(S, mix(c.x, p.x, u) + a, mix(c.y, p.y, u), 4.4 - i * .25, '196, 170, 255', .9);
                }
            const lit = part(t, FILL * .45, FILL) * (1 - part(t, BACK + 40, BACK + 420));
            if (t < FILL || t >= BACK) {
                S.light(p.x, p.y, 110, .5 * lit, '186, 156, 255');
                if (lit > 0) {
                    g.globalAlpha = lit;
                    g.strokeStyle = '#d9c8ff';
                    g.lineWidth = 2;
                    g.beginPath();
                    g.roundRect(p.l, p.t, p.w, p.h, 8);
                    g.stroke();
                    g.globalAlpha = 1;
                }
            }
            if (t >= FILL && t < BACK && pic) {
                const w = both(part(t, FILL, GO)), f = part(t, GO, BACK), a0 = mix(0, -.22, w), out1 = Math.sin(f * Math.PI);
                const x = p.x - 22 * w * (1 - part(t, GO, GO + 60)) + Math.sin(out(f, 1.15) * 3.1416) * (S.w * .82), y = p.y - Math.sin(f * 6.283) * S.h * .2, an = a0 * (1 - f) + f * 6.283 * 3;
                for (let k = f > 0 ? 3 : 0; k >= 0; k--) {
                    const ff = clamp(f - k * .022), xx = k ? p.x + Math.sin(out(ff, 1.15) * 3.1416) * S.w * .82 : x, yy = k ? p.y - Math.sin(ff * 6.283) * S.h * .2 : y;
                    g.save();
                    g.globalAlpha = k ? .16 : 1;
                    g.translate(xx, yy);
                    g.rotate(an - k * .16);
                    const s = 1 + .1 * w + .12 * out1;
                    g.scale(s, s);
                    g.drawImage(pic.canvas, -p.w / 2, -p.h / 2, p.w, p.h);
                    if (!k) {
                        g.strokeStyle = 'rgba(217, 200, 255, .9)';
                        g.lineWidth = 2;
                        g.beginPath();
                        g.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 8);
                        g.stroke();
                    }
                    g.restore();
                }
                S.light(x, y, 90, .4, '186, 156, 255');
                if (f > 0 && x < S.w && Math.random() < .8)
                    S.crumb(x, y, rnd(-60, 60), rnd(-60, 60), { ramp: [[.4, '#efe6ff'], [1, '#8a6fe0']], fall: 60, r: rnd(.5, 1.3), life: rnd(.2, .45) });
                if (f > .02 && !left) {
                    left = true;
                    shove(S, p, { push: 8, far: 120, skip: (n) => n === tile });
                }
            }
            if (t >= BACK && !home) {
                home = true;
                show();
                S.move(tile, [{ transform: 'translateX(9px) rotate(4deg) scale(1.04)' }, { transform: 'translateX(-5px)', offset: .35 }, { transform: 'none' }], { duration: 280, easing: 'ease-out' });
                shove(S, { x: p.l + p.w, y: p.y }, { push: 15, far: 170, skip: (n) => n === tile });
                for (let k = 0; k < 22; k++) {
                    const a = rnd(-2.6, 2.6) + Math.PI, v = rnd(80, 340);
                    S.crumb(p.x, p.y, Math.cos(a) * v, Math.sin(a) * v, { r: rnd(.5, 1.5), life: rnd(.25, .5) });
                }
            }
            return t < BACK + 430;
        });
    },
};
export const surge = {
    id: 'wild.surge',
    when: ({ b, cmds, app }) => {
        var _a, _b, _c, _d, _e;
        const c = cmds.find((x) => (x.t === 'row.pick' && SELF.test(x.row || '')) || (x.t === 'use' && /^barb-surge-[24]$/.test(x.act || '')));
        const got = !c && cmds.some((x) => x.t === 'use' && THROW.test(x.act || '')) && ((_d = (_c = (_b = (_a = b.hero.state) === null || _a === void 0 ? void 0 : _a.act) === null || _b === void 0 ? void 0 : _b.find((x) => x.id === 'barbarian-wild-surge')) === null || _c === void 0 ? void 0 : _c.opts) === null || _d === void 0 ? void 0 : _d.rows), one = (got === null || got === void 0 ? void 0 : got.length) === 1 && AUTO.test(got[0]) ? got[0] : '';
        return (c || one) && wildBar(app) ? { row: one || (c.t === 'use' ? c.act : c.row), uid: (_e = c === null || c === void 0 ? void 0 : c.opts) === null || _e === void 0 ? void 0 : _e.uid } : null;
    },
    pre: ({ app }) => oldParts(app, OWN),
    post: ({ app }, d, was) => {
        const h = holdParts(app, was, OWN), bar = wildBar(app);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), b = spot(S, bar, S.w / 2, S.h * .55), c = { x: b.x, y: b.y };
                press(S, bar, .35);
                warm(S, bar);
                for (let k = 0; k < 14; k++) {
                    const a = rnd(-2.8, -.3), v = rnd(60, 260);
                    S.crumb(c.x + rnd(-40, 40), c.y, Math.cos(a) * v, Math.sin(a) * v, { ramp: [[.4, '#ffffff'], [1, '#c79bff']], r: rnd(.5, 1.3), life: rnd(.25, .5) });
                }
                PLAY[d.row](S, c, h, d);
            } };
    },
};
