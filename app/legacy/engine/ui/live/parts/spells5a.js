// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells5a.js
import { part, mix, inn, out, both, rnd, clamp, press, shove, RAMP } from '../kit.js';
import { shot } from '../shot.js';
import { tug, ghosts } from '../holds/world.js';
import { foe, round } from '../holds/first.js';
import { often, timed } from './circle1-draw.js';
import { flame } from './druid-draw.js';
import { entered, tabOf } from './sorcerer-craft.js';
import { clod } from './spells2b-draw.js';
import { coin, speech } from './spells2c-draw.js';
import { moon } from './sorcerer-draw.js';
import { LEAF, above, around, beats, cards, dust, fit, go, hump, on, roomy, twin } from './spells5a-kit.js';
import { KINDS, TAU, amber, at, bubble, claw, guest, hash, horn, jewel, line, locust, nerve, oak, poly, pop, run, seal, snarl, winder } from './spells5a-draw.js';
import * as field from './spells5a-field.js';
import * as made from './spells5a-made.js';
import { dragonSpirit } from './beasts2.js';
import { calm } from './calm.js';
import { cuff, whirl } from './guests2.js';
import * as real from './spells5a-real.js';
export const holdMonster = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, p = roomy(w, 60 * k, 150), T = twin(w, p), dx = me.x - p.x, dy = me.y - p.y, D = Math.hypot(dx, dy) || 1, ux = dx / D, uy = dy / D, L = Math.min(D * .42, 74 * k), sg = Math.sign(dx) || 1, STEP = [[290, 440], [480, 630]], LEAP = 760, CAUGHT = 930, POUR = 880, SET = 1090, ms = 1620, H = Math.min(p.h * .62, 44 * k), C = H * .5;
    let free = false, down = false;
    const beastly = (t) => { let d = 0, up = 0; for (const [a, b] of STEP) {
        d += .2 * both(part(t, a, b));
        up += hump(t, a, b) * 9 * k;
    } const q = part(t, LEAP, CAUGHT); d += .6 * out(q, 1.5); up += 40 * k * out(q, 1.8); const sit = hump(t, 640, LEAP + 30); return { x: ux * L * d, y: uy * L * d - up, up, r: sg * (6 * sit - 11 * q) + 5 * Math.sin(part(t, 290, 630) * TAU * 2) * (t < 640 ? 1 : 0), sx: 1 + .07 * sit, sy: 1 - .13 * sit }; };
    const held = beastly(CAUGHT);
    const tick = beats([440, 630, LEAP, POUR + 40, SET], (i) => {
        if (i < 2) {
            const q = beastly([440, 630][i]);
            dust(w, p.x + (q.x || 0), p.y + (q.y || 0) + p.h / 2, p.w * .45, 10);
            shove(S, { x: p.x + (q.x || 0), y: p.y + (q.y || 0) }, { push: 5, far: 150, list: cards(w).filter((n) => n.el !== p.el).map((n) => n.el) });
            tug(S, me.el, ux * 5, uy * 5, 240, sg * 2);
        }
        if (i === 2)
            dust(w, p.x + ux * L * .4, p.y + uy * L * .4 + p.h / 2, p.w * .5, 14);
        if (i === 3)
            for (let j = 0; j < 16; j++)
                F.dot('s', p.x + (held.x || 0) + rnd(-1, 1) * p.w * .5, p.y + (held.y || 0) - p.h * .5, rnd(-170, 170), rnd(-200, -30), { ramp: [[.4, '#ffe9a0'], [1, '#c87a1c']], r: rnd(1.4, 3.4) * k, life: rnd(.3, .6), fall: 900 });
        if (i === 4)
            shove(S, { x: p.x + (held.x || 0), y: p.y + (held.y || 0) }, { push: 5, far: 170, list: [me.el] });
    });
    return { ms, begin() { T.take(); }, step(t, o) {
            tick(t);
            if (!T.pic)
                return;
            const wild = part(t, 40, 240) * (1 - part(t, ms + 20, ms + 160)), stuck = t >= CAUGHT, fall = part(t, ms + 70, ms + 270);
            if (fall >= 1) {
                if (!down) {
                    down = true;
                    T.put(1);
                    dust(w, p.x, p.t + p.h, p.w * .5, 14);
                    shove(S, p, { push: 6, far: 160, list: cards(w).filter((n) => n.el !== p.el).map((n) => n.el) });
                }
            }
            const q = stuck ? { ...held } : beastly(t), rage = stuck ? hump(t, 1140, 1270) + hump(t, 1330, 1440) * .6 : 0;
            if (stuck) {
                q.x = (q.x || 0) * (1 - fall) + Math.sin(t / 14) * 1.6 * rage;
                q.y = mix(q.y || 0, 0, inn(fall));
                q.r = (q.r || 0) * (1 - fall);
            }
            if (!down) {
                const h = q.up * (1 - fall);
                if (h > 2)
                    w.gaps(lo, () => { lo.fillStyle = 'rgba(8, 5, 12, .3)'; lo.beginPath(); lo.roundRect(p.l + (q.x || 0) + 8, p.t + (q.y || 0) + h + 10, p.w, p.h, 12); lo.fill(); });
                on(g, p, q, () => { for (const m of [-1, 1])
                    at(g, m * p.w * .31, -p.h / 2 + 4, m * .3, m * wild, wild, () => horn(g, H, H * .2, H * .34)); });
                T.draw(g, q);
                on(g, p, q, () => { snarl(g, p.w, p.h, .5 + .5 * Math.max(part(t, LEAP - 40, LEAP + 60), hump(t, 200, 420)), wild); const st = stuck ? 0 : Math.sin(part(t, 290, 630) * TAU * 2); for (const m of [-1, 1])
                    at(g, m * p.w * .33, p.h / 2 - 2 + (stuck ? 0 : m * st * 5 * k), -m * .2 - (t > LEAP ? m * .5 : 0), wild, wild, () => claw(g, C)); });
            }
            const X = p.x + (held.x || 0), Y = p.y + (held.y || 0);
            if (t > POUR - 330 && t < POUR + 60) {
                const [x0, y0] = above(w, X, Y - p.h * .5), u = inn(part(t, POUR - 330, POUR), 1.8), x = mix(x0, X, u), y = mix(y0, Y - p.h * .5, u), R = 17 * k * (1 - part(t, POUR, POUR + 60));
                if (R > 1)
                    at(g, x, y, Math.atan2(Y - y0, X - x0), 1 + .9 * u, 1, () => { g.beginPath(); g.moveTo(-R * 2.4, 0); g.quadraticCurveTo(-R * .4, -R, 0, -R); g.arc(0, 0, R, -Math.PI / 2, Math.PI / 2); g.quadraticCurveTo(-R * .4, R, -R * 2.4, 0); g.closePath(); g.fillStyle = '#f2a83a'; g.fill(); g.strokeStyle = '#7a3c08'; g.lineWidth = 2; g.stroke(); g.beginPath(); g.ellipse(-R * .1, -R * .4, R * .5, R * .2, 0, 0, TAU); g.fillStyle = '#fff0b4'; g.fill(); });
            }
            const [ax, ay, z] = w.pull(X, Y, o);
            if (t > POUR && z < 1)
                at(g, ax + Math.sin(t / 14) * 2 * rage, ay, (held.r || 0) * Math.PI / 180 * (1 - z), 1 - z * .96, 1 - z * .96, () => amber(g, p.w, p.h, both(part(t, POUR, SET))));
            if (o > 0 && !free) {
                free = true;
                for (let i = 0; i < 26; i++) {
                    const [x, y] = round(p, i / 26, 6);
                    F.dot('s', x + (held.x || 0), y + (held.y || 0), 0, 0, { ramp: [[.5, '#ffd873'], [1, '#d98a26']], r: rnd(1, 2.6), life: .7, fall: 0, to: { x: w.c.x, y: w.c.y, k: 60 } });
                }
            }
        } };
});
export const synapticStatic = timed((w) => {
    const { S, F, hi: g, me, k, f } = w, n = Math.round(6 * Math.min(2.4, f)), all = cards(w).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)), step = Math.max(1, Math.floor(Math.min(all.length, n * 2.4) / n)), goals = all.filter((_, i) => i % step === 0).slice(0, n), GROW = 420, SHORT = 830, DRY = 1230, END = 1900;
    const ends = goals.map((p) => { const a = Math.atan2(me.y - p.y, me.x - p.x); return ([p.x + Math.cos(a) * p.w * .36, p.y + Math.sin(a) * p.h * .36]); });
    const net = ends.map((e, i) => nerve([me.x + (e[0] - me.x) * .06, me.y + (e[1] - me.y) * .06], e, i + 3)), late = ends.map((e) => Math.hypot(e[0] - me.x, e[1] - me.y)), far = Math.max(1, ...late);
    let ash = false;
    const tick = beats([SHORT], () => { goals.forEach((p, i) => { const s = 3 + hash(i * 7), a = hash(i * 3) * 6; go(w, p, SHORT + i * 23 % 70, DRY + 120, (t) => { const z = 1 - part(t, SHORT + 200, DRY + 120), u = Math.floor(t / (34 + 9 * (i % 3))); return { x: (hash(u + i * 9) - .5) * 15 * z, y: (hash(u * 3 + i) - .5) * 11 * z, r: (hash(u * 5 + i) - .5) * 9 * z * Math.cos(a) * (s / 3) }; }, 34); S.move(p.el, [{ filter: 'none' }, { filter: 'brightness(1.35) hue-rotate(50deg) saturate(1.5)', offset: .15 }, { filter: 'brightness(1.05) hue-rotate(-40deg) saturate(1.3)', offset: .5 }, { filter: 'none' }], { delay: i * 17 % 60, duration: 560 }); }); tug(S, me.el, 0, 5, 260); ends.forEach(([x, y]) => { for (let j = 0; j < 9; j++)
        F.spark(x, y, rnd(-210, 210), rnd(-210, 120), 'psy', { life: rnd(.2, .5) }); }); });
    return { ms: END - 60, begin() { go(w, me, 0, 400, (t) => ({ y: 4 * hump(t, 0, 180) - 3 * hump(t, 180, 400), sx: 1 + .05 * hump(t, 60, 300), sy: 1 - .06 * hump(t, 0, 180) })); }, step(t) {
            tick(t);
            if (t > END)
                return;
            const dry = part(t, DRY, DRY + 220), crumbs = part(t, DRY + 180, END - 120);
            if (!ash && t > DRY + 200) {
                ash = true;
                for (const br of net)
                    for (const pts of br)
                        for (const [x, y] of pts)
                            if (Math.random() < .75)
                                F.dot('s', x, y, rnd(-26, 26), rnd(-20, 30), { ramp: [[.4, '#cbb6d6'], [1, '#6f5f80']], r: rnd(.9, 2.3) * k, life: rnd(.35, .75), fall: 260 });
            }
            net.forEach((br, i) => {
                const T0 = 60 + 90 * late[i] / far, q = out(part(t, T0, T0 + GROW * mix(.6, 1, late[i] / far)), 1.6), shake = hump(t, SHORT - 20, SHORT + 260);
                if (q <= 0 || crumbs >= 1)
                    return;
                br.forEach((pts, j) => {
                    const z = j ? part(q, .25 + j * .1, .55 + j * .09) : q;
                    if (z <= .06)
                        return;
                    const m = Math.max(2, Math.ceil((pts.length - 1) * z) + 1), cut = pts.slice(0, m).map(([x, y], n1) => ([x + Math.sin(t / 13 + n1 * 2 + i) * 3.4 * shake, y + Math.cos(t / 11 + n1 * 3 + i) * 3.4 * shake])), lw = (j ? 2.6 : 5) * k * (1 - .45 * dry);
                    g.save();
                    g.globalAlpha = 1 - crumbs;
                    line(g, cut, [[lw + 2.4, 'rgba(38, 14, 54, .9)'], [lw, dry > .5 ? '#8d7a9b' : '#c77be8'], [lw * .4, dry > .5 ? '#c5b6cf' : '#ffe2ff']]);
                    g.restore();
                    if (j && z > .8) {
                        const [x, y] = cut[cut.length - 1];
                        g.save();
                        g.globalAlpha = 1 - crumbs;
                        g.beginPath();
                        g.arc(x, y, 3 * k * (1 - .4 * dry), 0, TAU);
                        g.fillStyle = dry > .5 ? '#a897b4' : '#ffc4fb';
                        g.fill();
                        g.strokeStyle = '#2a0f3c';
                        g.lineWidth = 1.4;
                        g.stroke();
                        g.restore();
                    }
                });
                if (t < DRY)
                    for (let j = 0; j < 4; j++) {
                        const age = t - 330 - j * 90 - i * 21;
                        if (age < 0)
                            continue;
                        const wild = t > 610, u0 = age / 330, u = wild ? .5 + .5 * Math.sin(age / (52 + 13 * j) + i * 2 + j) : u0 % 1, pts = br[0], a = u * (pts.length - 1), n0 = Math.min(pts.length - 2, Math.floor(a)), x = mix(pts[n0][0], pts[n0 + 1][0], a - n0), y = mix(pts[n0][1], pts[n0 + 1][1], a - n0);
                        if (u > q)
                            continue;
                        g.beginPath();
                        g.arc(x, y, (wild ? 3.6 : 3) * k, 0, TAU);
                        g.fillStyle = '#ffffff';
                        g.fill();
                        if (wild && often(.12))
                            F.spark(x, y, rnd(-120, 120), rnd(-120, 120), 'psy', { life: .25 });
                    }
            });
        } };
});
export const dominatePerson = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, p = foe(w, 150), T = twin(w, p), s = 46 * k, right = v.l + v.w - (p.l + p.w), left = p.l - v.l, m = (p.x >= me.x ? right > s * .8 || right >= left : !(left > s * .8 || left > right)) ? 1 : -1, X = p.x + m * p.w * .46, IN = 330, TURN = [470, 620, 770], WALK = 930, HOP = 105, END = WALK + HOP * 6, SALUTE = [END + 40, END + 260], ms = END + 270;
    const start0 = above(w, X, p.y), wind = (t) => TURN.reduce((a, b) => a + out(part(t, b, b + 90), 2), 0) * Math.PI / 2, back = 13 * k;
    const march = (t) => { const u = clamp((t - WALK) / HOP, 0, 6), i = Math.floor(u), q = u - i, off = [0, 1, 2, 2, 1, 0, 0], to = [1, 2, 2, 1, 0, 0, 0], hop = Math.abs(Math.sin(q * Math.PI)) * (u > 0 && u < 6 ? 1 : 0), jerk = TURN.reduce((a, b) => a + hump(t, b, b + 110), 0), sal = hump(t, SALUTE[0], SALUTE[1]); return { x: -m * back * mix(off[i], to[i], out(q, 3)), y: -hop * 7 * k + 1.5 * jerk - 5 * k * sal, r: (i === 2 || i === 5 ? 0 : (i % 2 ? 1 : -1) * 4 * hop) + m * 2 * jerk + -m * 9 * sal, sx: i === 2 ? 1 - .75 * hump(q, 0, 1) : 1, sy: 1 }; };
    const tick = beats([IN, ...TURN, WALK, WALK + HOP, WALK + HOP * 2, WALK + HOP * 3, WALK + HOP * 4, WALK + HOP * 5], (i) => {
        if (!i) {
            tug(S, p.el, -m * 9, 0, 260, -m * 3);
            for (let j = 0; j < 12; j++)
                F.spark(X, p.y, m * rnd(20, 210), rnd(-150, 100), 'gold', { life: rnd(.2, .4) });
        }
        else if (i < 4)
            for (let j = 0; j < 6; j++)
                F.spark(X + m * 6, p.y, m * rnd(20, 130), rnd(-120, 60), 'steel', { life: .24 });
        else
            dust(w, p.x + (march(WALK + HOP * (i - 4)).x || 0), p.t + p.h, p.w * .4, 4);
    });
    return { ms, begin() { T.take(); go(w, me, TURN[0] - 60, TURN[2] + 260, (t) => ({ r: -m * (9 * TURN.reduce((a, b, i) => a + (i % 2 ? .4 : 1) * hump(t, b - 50, b + 130), 0)), y: -3 * TURN.reduce((a, b) => a + hump(t, b, b + 130), 0) })); go(w, me, SALUTE[0] + 60, SALUTE[1] + 120, (t) => ({ y: 5 * hump(t, SALUTE[0] + 60, SALUTE[1] + 60), sy: 1 - .06 * hump(t, SALUTE[0] + 60, SALUTE[1] + 60) })); }, step(t, o) {
            tick(t);
            const q = march(t), fly = part(t, 40, IN), a0 = Math.atan2(p.y - start0[1], X - start0[0]);
            if (T.away && t >= ms)
                T.put(0);
            if (T.away) {
                if (t > WALK)
                    w.gaps(lo, () => { lo.fillStyle = 'rgba(8, 5, 12, .28)'; lo.beginPath(); lo.roundRect(p.l + (q.x || 0) + 3, p.t + 5, p.w, p.h, 10); lo.fill(); });
                T.draw(g, q);
            }
            if (o <= 0) {
                if (fly < 1)
                    at(g, mix(start0[0], X, inn(fly, 1.5)), mix(start0[1], p.y, inn(fly, 1.5)), mix(a0 + Math.PI + (m > 0 ? 0 : 0), m > 0 ? 0 : Math.PI, part(fly, .72, 1)) + (1 - part(fly, .5, .9)) * Math.sin(t / 60) * .3, 1, 1, () => winder(g, s, t / 45));
                else
                    on(g, p, q, () => at(g, m * p.w * .46 + m * 5 * k * (1 - out(part(t, IN, IN + 90))), 0, m > 0 ? 0 : Math.PI, 1, 1, () => winder(g, s, wind(t) + Math.PI * 4 * inn(part(t, WALK, END), 1) * -.5)));
            }
            else {
                const [x, y, z] = w.pull(X, p.y, o);
                if (z < 1)
                    at(g, x, y, (m > 0 ? 0 : Math.PI) + z * 5, 1 - z * .9, 1 - z * .9, () => winder(g, s, t / 60));
            }
        } };
});
export const enervation = timed((w) => {
    const { S, F, hi: g, me, k } = w, p = foe(w, 160), T = twin(w, p), SIP = [430, 660, 890, 1120], RUN = 300, ms = 1560, D = Math.hypot(p.x - me.x, p.y - me.y) || 1, ux = (p.x - me.x) / D, uy = (p.y - me.y) / D, edge = (a, s) => { const q = Math.min(a.w * .5 / (Math.abs(ux) || .01), a.h * .5 / (Math.abs(uy) || .01)) - 5; return ([a.x + s * ux * q, a.y + s * uy * q]); }, close = Math.abs(p.x - me.x) - (p.w + me.w) / 2 < 60 * k && Math.abs(p.y - me.y) - (p.h + me.h) / 2 < 60 * k, side = Math.abs(ux) > .8, A = side && close ? ([me.x + Math.sign(ux) * me.w * .16, me.t + me.h - 3]) : edge(me, 1), B = side && close ? ([p.x - Math.sign(ux) * p.w * .16, p.t + p.h - 3]) : edge(p, -1), m0 = ux < 0 ? -1 : 1, nx = -uy * m0, ny = ux * m0, bow = side && close ? 52 * k : Math.min(46 * k, Math.max(26 * k, D * .24));
    const road = (t, o) => run(26, (q) => { const v0 = Math.sin(q * Math.PI) ** .7 * bow + Math.sin(q * 8 - t / 150) * 5 * k * Math.sin(q * Math.PI), x = mix(A[0], B[0], q) + nx * v0, y = mix(A[1], B[1], q) + ny * v0, [a, b] = w.pull(x, y, o - (1 - q) * 60); return [a, b]; });
    const sick = (t) => SIP.reduce((a, b, i) => a + (i < 3 ? .27 : .22) * out(part(t, b - 20, b + 130), 2), 0) * (1 - pop(part(t, ms + 60, ms + 400)));
    const tick = beats(SIP.map((x) => x + RUN), () => { press(S, me.el, -.35); for (let i = 0; i < 8; i++)
        F.spark(A[0], A[1], -ux * rnd(20, 120) + rnd(-60, 60), -uy * rnd(20, 120) + rnd(-60, 60), 'heal', { life: .35 }); }), stab = beats([300], () => { tug(S, p.el, ux * 8, uy * 8, 240, 2); for (let i = 0; i < 14; i++)
        F.spark(B[0], B[1], rnd(-150, 150), rnd(-150, 100), 'necro', { life: rnd(.2, .45) }); });
    return { ms, begin() { T.take(); go(w, me, 0, 260, (t) => ({ x: -ux * 5 * hump(t, 0, 130) + ux * 6 * hump(t, 130, 260), y: -uy * 5 * hump(t, 0, 130) + uy * 6 * hump(t, 130, 260) })); go(w, me, SIP[0] + RUN, ms + 420, (t) => { const f = SIP.reduce((a, b) => a + .024 * out(part(t, b + RUN, b + RUN + 90)), 0) * (1 - both(part(t, ms + 120, ms + 420))); return { sx: 1 + f, sy: 1 + f * 1.4 }; }, 50); }, step(t, o) {
            tick(t);
            stab(t);
            if (T.away && t >= ms + 400)
                T.put(.4);
            const z = sick(t);
            if (T.away) {
                const suck = SIP.reduce((a, b) => a + hump(t, b - 30, b + 120), 0);
                T.bend(g, { r: Math.sin(t / 15) * suck * 1.3 + 2.4 * z, sy: 1 - .16 * z }, (u) => [Math.sin(u * 9 + 1) * 5 * z * k + Math.sin(u * 23) * 2.4 * z, 1 - z * (.34 * Math.sin(u * Math.PI) ** .8 + .07 * Math.sin(u * 17 + 2) + .06)]);
                on(g, p, {}, () => { if (z > .05) {
                    g.save();
                    g.globalAlpha = z * .85;
                    g.strokeStyle = 'rgba(12, 8, 18, .8)';
                    g.lineWidth = 1.5;
                    g.lineCap = 'round';
                    for (const [x0, y0, x1, y1] of [[-.34, -.3, -.12, -.02], [-.12, -.02, -.3, .3], [.32, -.34, .14, .06], [.14, .06, .3, .32], [-.12, -.02, .14, .06]]) {
                        g.beginPath();
                        g.moveTo(x0 * p.w, y0 * p.h);
                        g.quadraticCurveTo((x0 + x1) / 2 * p.w + 4, (y0 + y1) / 2 * p.h, x1 * p.w, y1 * p.h);
                        g.stroke();
                    }
                    g.restore();
                } });
            }
            const grow = out(part(t, 60, 300), 1.6), gone = part(o, 330, 470);
            if (gone >= 1)
                return;
            const all = road(t, o), pts = all.slice(0, Math.max(2, Math.ceil(27 * grow))), W = 7.5 * k * (1 - .6 * part(o, 0, 400));
            for (const [d, c, h] of ([[2.6, '#0a0710', 1], [0, '#3c2350', 1], [-W * .52, '#8f6bb0', .25]]))
                for (let i = 1; i < pts.length; i++) {
                    const u = i / 26;
                    let fat = 0;
                    for (const b of SIP) {
                        const s = part(t, b, b + RUN);
                        if (s > 0 && s < 1)
                            fat += Math.exp(-(((1 - u - s) / .09) ** 2));
                    }
                    g.beginPath();
                    g.moveTo(...pts[i - 1]);
                    g.lineTo(...pts[i]);
                    g.lineCap = 'round';
                    g.lineWidth = Math.max(.6, W * (1 + fat * 1.25) + d * (d > 0 ? 1 : 1 + fat));
                    g.globalAlpha = (1 - gone) * h;
                    g.strokeStyle = fat > .25 && d <= 0 ? (d ? '#ffc0a8' : '#e0303c') : c;
                    g.stroke();
                }
            g.globalAlpha = 1;
            if (t < 320) {
                const e = pts[pts.length - 1];
                g.beginPath();
                g.arc(e[0], e[1], 4.5 * k, 0, TAU);
                g.fillStyle = '#0a0710';
                g.fill();
            }
            if (o > 0 && o < 300 && often(.5)) {
                const e = all[(Math.random() * 26) | 0];
                F.dot('s', e[0], e[1], 0, 0, { ramp: [[.5, '#b07ae0'], [1, '#3c2350']], r: rnd(.8, 2), life: .5, fall: 0, to: { x: w.c.x, y: w.c.y, k: 60 } });
            }
        } };
});
export const insectPlague = timed((w) => {
    const { hi: g, me, view: v, k, f } = w, prey = [me, ...cards(w)].sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)).slice(1, 1 + Math.round(4 * Math.min(2, f))), EAT = 520, ms = 1520, N = Math.round(110 * Math.min(1.9, f)), twins = prey.map((p) => twin(w, p)), eaten = prey.map(() => (null));
    const bites = prey.map((p, i) => Array.from({ length: 17 }, (_, j) => { const q = (j + .6 * hash(j + i * 31)) / 17, [x, y] = around(p, q, 0); return { x: x - p.l, y: y - p.t, r: mix(6, 15, hash(j * 7 + i)) * k, at: EAT + 90 + 700 * hash(j * 3 + i * 17), back: hash(j + 40) * 160 }; }));
    const [sx, sy] = [v.l - 70, v.t + v.h * .06], home = prey.length ? prey : [me], bugs = Array.from({ length: N }, (_, i) => { var _a; const p = home[i % home.length], q = hash(i * 1.7), [x, y] = around(p, q, 1); return { x, y, late: 330 * hash(i * 3.1), s: hash(i * 5.3), r: mix(4.6, 7.6, hash(i * 2.3)) * Math.min(1.25, k), p, sit: hash(i * 9.1) < .62, b: (_a = bites[i % home.length]) === null || _a === void 0 ? void 0 : _a[(hash(i * 4.4) * 17) | 0] }; });
    return { ms, begin() { twins.forEach((T, i) => { if (!T.take())
            return; const c = document.createElement('canvas'); c.width = (T.pic).width; c.height = (T.pic).height; eaten[i] = c; }); go(w, me, 0, 420, (t) => ({ r: -5 * hump(t, 0, 200) + 4 * hump(t, 200, 420) })); }, step(t, o) {
            prey.forEach((p, i) => {
                const T = twins[i], c = eaten[i];
                if (!T.away || !T.pic || !c)
                    return;
                if (o > 430) {
                    T.put(.3);
                    return;
                }
                const x = (c.getContext('2d')), z = c.width / p.w;
                x.setTransform(1, 0, 0, 1, 0, 0);
                x.globalCompositeOperation = 'source-over';
                x.clearRect(0, 0, c.width, c.height);
                x.drawImage(T.pic, 0, 0);
                x.globalCompositeOperation = 'destination-out';
                x.setTransform(z, 0, 0, z, 0, 0);
                for (const b of bites[i]) {
                    const q = Math.min(1, Math.ceil(part(t, b.at, b.at + 260) * 4) / 4) * (1 - pop(part(o, 60 + b.back, 260 + b.back)));
                    if (q <= 0)
                        continue;
                    x.beginPath();
                    x.arc(b.x, b.y, b.r * q, 0, TAU);
                    x.arc(b.x + b.r * .8 * q, b.y + b.r * .4 * q, b.r * .55 * q, 0, TAU);
                    x.fill();
                }
                const itch = part(t, EAT, EAT + 100) * (1 - part(t, ms, ms + 80));
                g.save();
                g.translate(p.x + Math.sin(t / 21 + i) * 1.8 * itch, p.y);
                g.rotate(Math.sin(t / 27 + i * 2) * .013 * itch);
                g.drawImage(c, -p.w / 2, -p.h / 2, p.w, p.h);
                g.restore();
            });
            for (const [i, b] of bugs.entries()) {
                const come = part(t, b.late, b.late + 420), sit = b.sit && b.b, tx = sit ? b.p.l + b.b.x + 4 * Math.sin(t / 60 + i) : b.p.x + Math.cos(t / (150 + 80 * b.s) * (i % 2 ? 1 : -1) + i) * b.p.w * mix(.3, .8, b.s), ty = sit ? b.p.t + b.b.y + 3 * Math.cos(t / 47 + i) : b.p.y + Math.sin(t / (110 + 70 * b.s) + i * 2) * b.p.h * mix(.4, 1.3, b.s), q = 1 - (1 - come) ** 1.6;
                if (come <= 0)
                    continue;
                const x0 = mix(sx - 60 * b.s, tx, q) + Math.sin(q * 5 + i) * 46 * k * (1 - q), y0 = mix(sy + (hash(i) - .5) * 220 * k, ty, q) + Math.sin(q * 9 + i * 3) * 30 * k * (1 - q), [x, y, z] = w.pull(x0, y0, o - b.s * 120);
                if (z >= 1)
                    continue;
                const a = come < 1 || o > 0 ? Math.atan2(come < 1 ? ty - sy : w.c.y - y0, come < 1 ? tx - sx : w.c.x - x0) + Math.sin(t / 40 + i) * .3 : sit ? Math.atan2(b.p.y - ty, b.p.x - tx) + .5 * Math.sin(i) : t / (150 + 80 * b.s) + i;
                at(g, x, y, a, 1, 1, () => locust(g, b.r * (1 - z * .6), sit && come >= 1 && o < 0 ? .05 : .5 + .5 * Math.sin(t / 12 + i)));
                if (sit && come >= 1 && o < 0 && often(.02))
                    w.F.dot('s', x, y, rnd(-50, 50), rnd(-70, 20), { ramp: RAMP.paper, r: rnd(.7, 1.5), life: .4, fall: 500 });
            }
        } };
});
const HOT = ['#b3260f', '#f0681c', '#ffbe45', '#fff3c4'];
export const immolation = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, p = foe(w, 145), T = twin(w, p), HIT = 230, UP = [250, 620], ROLL = [660, 1330], ms = 1440, N = Math.max(14, Math.round((p.w + p.h) / (9 * k))), sg = Math.sign(p.x - me.x) || 1;
    const all = Array.from({ length: N }, (_, i) => { const q = (i + .5) / N, [x, y, nx] = around(p, q, -4), low = 1 - (y - p.t) / p.h; return { x: x - p.x, y: y - p.y, at: mix(UP[0], UP[1], low) + 40 * hash(i), h: mix(.7, 1.25, hash(i + 9)), lean: nx * .12, s: i * 37 }; }).sort((a, b) => a.y - b.y);
    const pose = (t) => { const u = part(t, ...((ROLL))), z = hump(t, ...((ROLL))) ** .5 * (u > 0 && u < 1 ? 1 : 0), a = Math.sin(u * TAU * 2.5); return { x: a * 17 * k * z, y: -Math.abs(Math.cos(u * TAU * 2.5)) * 8 * k * z, r: a * 15 * z + (t > UP[0] && t < ROLL[0] ? Math.sin(t / 17) * 1.7 : 0), sx: 1, sy: 1 - .08 * Math.max(0, Math.abs(a) - .8) * 5 * z }; };
    const thumps = Array.from({ length: 5 }, (_, i) => mix(ROLL[0], ROLL[1], (i + .5) / 5)), tick = beats([HIT, ...thumps], (i) => { if (!i) {
        for (let j = 0; j < 22; j++)
            F.spark(p.x + rnd(-1, 1) * p.w * .3, p.t + p.h, rnd(-190, 190), rnd(-260, -30), 'fire');
        return;
    } const q = pose(thumps[i - 1]); dust(w, p.x + (q.x || 0), p.t + p.h, p.w * .4, 5); for (let j = 0; j < 14; j++)
        F.spark(p.x + (q.x || 0) + rnd(-.5, .5) * p.w, p.y + rnd(-.4, .5) * p.h, rnd(-160, 160), rnd(-200, -40), 'fire'); shove(S, p, { push: 3, far: 120, list: cards(w).filter((n) => n.el !== p.el).map((n) => n.el) }); });
    return { ms, begin() { T.take(); go(w, me, 0, 240, (t) => ({ r: -sg * 7 * hump(t, 0, 120) + sg * 6 * hump(t, 110, 240) })); }, step(t, o) {
            tick(t);
            const x0 = me.x + sg * me.w * .4, fly = part(t, 70, HIT);
            if (fly > 0 && fly < 1) {
                const x = mix(x0, p.x, fly), y = mix(me.y, p.t + p.h, fly) - Math.sin(fly * Math.PI) * 34 * k;
                F.light(g, x, y, 26 * k, .8, '255, 180, 90');
                g.beginPath();
                g.arc(x, y, 3.4 * k, 0, TAU);
                g.fillStyle = '#fff6cf';
                g.fill();
                if (often(.8))
                    F.spark(x, y, rnd(-40, 40), rnd(-20, 40), 'fire', { life: .3 });
            }
            if (T.away && o > 330)
                T.put(.3);
            const q = o > 0 ? {} : pose(t), on1 = part(t, ...((UP))) * (1 - part(o, 0, 220));
            F.light(lo, p.x + (q.x || 0), p.y, Math.max(p.w, p.h) * 1.15, .5 * on1 * (.9 + .1 * Math.sin(t / 50)), '255, 130, 50');
            const H = Math.min(52 * k, p.h * .85), burn = (rear) => { for (const l of all) {
                const c = part(t, l.at, l.at + 150) * (1 + .25 * part(t, ROLL[0], ms));
                if (c <= 0 || (l.y < p.h * .1) !== rear)
                    continue;
                const c1 = Math.cos((q.r || 0) * Math.PI / 180), s1 = Math.sin((q.r || 0) * Math.PI / 180), X = p.x + (q.x || 0) + l.x * c1 - l.y * s1, Y = p.y + (q.y || 0) + l.x * s1 + l.y * c1, [x, y, z] = w.pull(X, Y, o - 60 * hash(l.s));
                if (z >= 1)
                    continue;
                at(g, x, y + 4, 0, 1 - z * .7, 1 - z * .7, () => flame(g, 11 * k * c, H * l.h * c * (rear ? 1 : .62), t + l.s, HOT, l.lean - (q.x || 0) * .004));
            } };
            burn(true);
            if (T.away) {
                T.draw(g, q);
                on(g, p, q, () => { const a = .5 * on1; if (a > .01) {
                    g.globalCompositeOperation = 'lighter';
                    const l = g.createLinearGradient(0, p.h / 2, 0, -p.h / 2);
                    l.addColorStop(0, `rgba(255, 120, 30, ${a})`);
                    l.addColorStop(1, `rgba(190, 40, 10, ${a * .35})`);
                    g.fillStyle = l;
                    g.beginPath();
                    g.roundRect(-p.w / 2 + 1, -p.h / 2 + 1, p.w - 2, p.h - 2, 9);
                    g.fill();
                } });
            }
            burn(false);
            if (on1 > .2) {
                if (often(.7))
                    F.spark(p.x + (q.x || 0) + rnd(-.5, .5) * p.w, p.y + rnd(-.5, .3) * p.h, rnd(-30, 30), rnd(-190, -80), 'fire', { life: rnd(.4, .9), fall: -60 });
            }
        } };
});
export const geas = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, p = foe(w, 140), T = twin(w, me), R = Math.min(p.h * .4, 25 * k), DROP = 330, UP = 420, DOWN = 640, LIFT = 760, HOME = 990, TRY = [[1090, 1230, 1330], [1450, 1540, 1620]], SINK = 1760, END = 2080, away = (Math.sign(p.x - me.x) || 1) * (p.x > w.view.x === (p.x > me.x) ? -1 : 1), [x0, y0] = above(w, p.x, p.y);
    let shoved = false;
    const pose = (t) => { let x = 0, r = 0, y = 0; TRY.forEach(([a, b, c], i) => { const z = out(part(t, a, b), 1.6) * (1 - inn(part(t, b, c), 2.6)), d = [30, 15][i] * k; x += away * d * z - away * 6 * hump(t, c, c + 120); y -= [7, 3][i] * k * hump(t, a, b); r += away * [6, 3][i] * z; }); const st = hump(t, DOWN - 20, LIFT + 60); return { x, y: y + 4 * st, r, sx: 1 + .03 * st, sy: 1 - .1 * st }; };
    const tick = beats([DROP, DOWN, TRY[0][2], TRY[1][2]], (i) => { if (!i) {
        tug(S, p.el, 0, 5, 220);
        for (let j = 0; j < 12; j++)
            F.dot('s', p.x, p.y, rnd(-140, 140), rnd(-150, 20), { ramp: [[.5, '#ff6a5c'], [1, '#9a1424']], r: rnd(1.2, 2.8) * k, life: .4, fall: 900 });
    }
    else if (i === 1) {
        shove(S, p, { push: 8, far: 170, list: cards(w).filter((n) => n.el !== p.el).map((n) => n.el) });
        dust(w, p.x, p.t + p.h, p.w * .5, 14);
    }
    else {
        for (let j = 0; j < 20 / (i - 1); j++) {
            const a = rnd(0, TAU);
            F.spark(p.x + Math.cos(a) * R, p.y + Math.sin(a) * R, Math.cos(a) * rnd(40, 210), Math.sin(a) * rnd(40, 210), 'fire', { life: rnd(.2, .5) });
        }
    } });
    return { ms: END - 60, begin() { T.take(); go(w, p, DOWN - 20, SINK, pose, 80); }, step(t) {
            tick(t);
            const q = pose(t), hot = TRY.reduce((a, [b, , c]) => a + part(t, b, b + 110) * (1 - part(t, c + 60, c + 220)), 0), sink = part(t, SINK, SINK + 240), X = p.x + (q.x || 0), Y = p.y + (q.y || 0);
            if (t < DROP) {
                const u = inn(part(t, 30, DROP), 1.7), x = mix(x0, p.x, u), y = mix(y0, p.y, u);
                at(g, x, y, Math.atan2(p.y - y0, p.x - x0), 1 + u, 1, () => { g.beginPath(); g.moveTo(-R * 1.5, 0); g.quadraticCurveTo(0, -R * .5, 0, -R * .5); g.arc(0, 0, R * .5, -Math.PI / 2, Math.PI / 2); g.closePath(); g.fillStyle = '#e23a3a'; g.fill(); g.strokeStyle = '#4a0810'; g.lineWidth = 2; g.stroke(); g.beginPath(); g.arc(-2, -R * .16, R * .13, 0, TAU); g.fillStyle = '#ffd8cc'; g.fill(); });
            }
            else if (sink < 1)
                on(g, p, q, () => { g.globalAlpha = 1 - inn(sink, 2); seal(g, R * mix(.4, 1, pop(part(t, DROP, DROP + 130))) * (1 + .16 * out(part(t, DOWN, DOWN + 60))) * (1 - .35 * sink), 1 - part(t, DROP, LIFT), t >= DOWN ? 1 : 0, Math.min(1, hot)); });
            if (hot > .3 && often(.5))
                F.puff('dust', X + rnd(-R, R), Y - R * .5, rnd(-10, 10), rnd(-60, -25), 3 * k, 11 * k, rnd(.3, .55), { a: .5 });
            if (T.away) {
                if (t >= HOME) {
                    T.put(.6);
                    return;
                }
                const a = part(t, UP - 60, DOWN), b = part(t, LIFT, HOME), go1 = a < 1 ? both(a) : 1 - both(b), up = a < 1 ? Math.sin(Math.min(1, a) * Math.PI) ** .8 * (a < .7 ? 1 : 1) : Math.sin(b * Math.PI), sit = t >= DOWN && t < LIFT ? 1 : 0, press1 = sit * (1 - .1 * hump(t, DOWN, LIFT)), z = 1 + .14 * up;
                if (t > UP - 60)
                    w.gaps(lo, () => { lo.fillStyle = `rgba(8, 5, 12, ${.3 * Math.min(1, up * 2)})`; lo.beginPath(); lo.roundRect(mix(me.l, p.x - me.w / 2, go1) + 14 * up, mix(me.t, p.y - me.h / 2, go1) + 18 * up, me.w, me.h, 12); lo.fill(); });
                T.draw(g, { x: (p.x - me.x) * go1, y: (p.y - me.y) * go1 - 54 * k * up, r: -away * 7 * up * (a < 1 ? 1 : -1), sx: z * (sit ? 1.05 : 1), sy: z * (sit ? press1 * .92 : 1) });
                if (!shoved && t > DOWN)
                    shoved = true;
            }
        } };
});
export const wrathOfNature = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, H = clamp(v.h * .22, 92 * k, 126 * k), p = roomy(w, H * .55, 150), base = clamp(p.t + p.h + 10 * k, v.t + H + 4, v.t + v.h - 6), gap = p.w * .5 + H * .17, xs = [Math.max(v.l + H * .16, p.x - gap), Math.min(v.l + v.w - H * .16, p.x + gap)], STOMP = 170, RISE = [250, 330], LASH = [690, 880, 1070], ROCK = 1270, ms = 1500, [x0, y0] = above(w, p.x, p.t);
    const lean = (t, i) => { let z = .06 * Math.sin(t / 170 + i * 2); LASH.forEach((b, j) => { if (j % 2 === i)
        z += -.2 * hump(t, b - 210, b - 50) + .62 * inn(part(t, b - 90, b), 2) * (1 - both(part(t, b + 20, b + 190))); }); return i ? -z : z; };
    const pose = (t) => { let x = 0, r = 0; LASH.forEach((b, j) => { const s = j % 2 ? -1 : 1; x += s * 13 * k * hump(t, b, b + 170) ** .8; r += s * 6 * hump(t, b, b + 170); }); const c = part(t, ROCK, ROCK + 60) * (1 - pop(part(t, ROCK + 90, ROCK + 330))); return { x, y: 6 * k * c, r, sx: 1 + .06 * c, sy: 1 - .2 * c }; };
    const tick = beats([STOMP, ...RISE, ...LASH, ROCK], (i) => { if (!i) {
        shove(S, { x: me.x, y: me.t + me.h }, { push: 9, far: 220 });
        dust(w, me.x, me.t + me.h, me.w * .5, 16);
    }
    else if (i < 3) {
        for (let j = 0; j < 12; j++)
            F.shard(xs[i - 1] + rnd(-14, 14), base, rnd(-90, 90), rnd(-230, -60), rnd(2, 4.5) * k, ['#7a5a3a', '#a5825a', '#3a2a1c'], { life: rnd(.4, .7) });
    }
    else if (i < 6) {
        const s = i % 2 ? 1 : -1;
        for (let j = 0; j < 14; j++)
            F.dot('s', p.x - s * p.w * .4, p.y + rnd(-.5, .5) * p.h, s * rnd(30, 230), rnd(-170, 60), { ramp: LEAF, r: rnd(1.4, 3), life: rnd(.35, .7), fall: 260, drag: 2 });
    }
    else {
        shove(S, p, { push: 13, far: 220, list: cards(w).filter((n) => n.el !== p.el).map((n) => n.el) });
        dust(w, p.x, p.t + p.h, p.w * .6, 20);
        for (let j = 0; j < 16; j++)
            F.shard(p.x + rnd(-16, 16), p.t + 4, rnd(-210, 210), rnd(-260, -60), rnd(2, 6) * k, ['#a99f92', '#d8cfc0', '#3a332e'], { life: rnd(.4, .8) });
    } });
    return { ms, begin() { go(w, me, 0, 330, (t) => ({ y: -15 * k * hump(t, 0, STOMP) + 4 * hump(t, STOMP, 330), sx: 1 + .06 * hump(t, STOMP, 330), sy: 1 - .1 * hump(t, STOMP, 330) })); go(w, p, LASH[0] - 10, ROCK + 340, pose, 70); }, step(t, o) {
            tick(t);
            const q = pose(t);
            const hold = part(t, 480, 680), z0 = w.pull(p.l, base, o);
            if (hold > 0 && z0[2] < 1) {
                const pts = run(20, (u) => { const a = mix(2.7, -1.1, u), X = p.l + 12 * k + Math.cos(a) * 20 * k + (q.x || 0) * u, Y = p.t + p.h - 6 * k + Math.sin(a) * 17 * k, [x, y] = w.pull(X, Y, o); return [x, y]; }, 0, Math.max(.05, hold));
                g.save();
                g.globalAlpha = 1 - z0[2];
                line(g, pts, [[9 * k, '#2a1a10'], [6 * k, '#80552f'], [2 * k, '#c79a68']]);
                g.restore();
            }
            xs.forEach((x, i) => { const [a, b, z] = w.pull(x, base, o - i * 50); if (z < 1)
                at(g, a, b, 0, 1 - z * .95, 1 - z * .95, () => oak(g, H, part(t, RISE[i], RISE[i] + 330), -1, 0, t, lean(t, i))); });
            if (t > ROCK - 330 && t < ROCK) {
                const u = inn(part(t, ROCK - 330, ROCK), 1.7);
                at(g, mix(x0, p.x, u), mix(y0, p.t - 6 * k, u), t / 130, 1, 1, () => clod(g, 0, 0, 19 * k, 2));
            }
            if (t >= ROCK && o < 200) {
                const u = part(t, ROCK, ROCK + 420), a = 1 - part(o, 0, 160);
                g.save();
                g.globalAlpha = a;
                at(g, p.x + p.w * .72 * out(u, 1.4), p.t - 8 * k - Math.abs(Math.sin(u * Math.PI * 1.5)) * 26 * k * (1 - u) + (p.h + 8 * k) * inn(part(u, .35, 1), 1.6), 2.4 + u * 5, 1, 1, () => clod(g, 0, 0, 19 * k, 2));
                g.restore();
            }
        } };
});
export const telekinesis = timed((w) => {
    const { S, F, lo, hi: g, me, k, view: v } = w, p = roomy(w, 60 * k, 145), T = twin(w, p), UP = 90 * Math.min(1, (p.t - v.t) / (90 * k) + .4) * k * .62, room = Math.min(46 * k, Math.max(16, Math.min(p.l - v.l, v.l + v.w - p.l - p.w) + 10 * k)), LIFT = [140, 460], WAY = [[520, 760, -1], [760, 1020, 1]], FLIP = [1040, 1230], COIN = 1240, BACK = [1390, 1520], DOWN = 1700, ms = 1740, sway = (t) => WAY.reduce((a, [b, c, s]) => a + (s < 0 ? -both(part(t, b, c - 60)) : 2 * both(part(t, b, c - 60))), 0) - both(part(t, FLIP[0], FLIP[1]));
    const pose = (t) => { const u = both(part(t, ...((LIFT)))), d = inn(part(t, DOWN - 170, DOWN), 1.8), z = u * (1 - d), bob = Math.sin(t / 120) * 2.5 * z, flip = both(part(t, ...((FLIP)))) - both(part(t, ...((BACK)))), shake = hump(t, FLIP[1], BACK[0]); return { x: sway(t) * room * z + (t < LIFT[0] + 120 ? Math.sin(t / 13) * 1.6 * part(t, 40, 140) : 0), y: -UP * z + bob + 8 * k * Math.abs(Math.sin(part(t, FLIP[1], BACK[0]) * Math.PI * 3)) * (shake > 0 ? 1 : 0), r: 180 * flip + sway(t) * 7 * z * (flip > .5 ? -1 : 1), sx: 1 + .05 * z, sy: 1 + .05 * z }; };
    const tick = beats([LIFT[0] + 60, COIN, DOWN], (i) => { if (!i)
        for (let j = 0; j < 30; j++)
            F.shard(p.l + Math.random() * p.w, p.t + p.h, rnd(-34, 34), rnd(-150, -40), rnd(1.6, 4) * k, ['#6d6478', '#a59cb2', '#1c1724'], { life: rnd(.5, .9) });
    else if (i === 2) {
        T.put(.9);
        dust(w, p.x, p.t + p.h, p.w * .5, 16);
        shove(S, p, { push: 6, far: 170, list: cards(w).filter((n) => n.el !== p.el).map((n) => n.el) });
    } });
    return { ms, begin() { T.take(); go(w, me, 60, DOWN + 60, (t) => ({ r: 8 * clamp(sway(t), -1, 1) * (1 - part(t, DOWN - 120, DOWN)) + 9 * hump(t, ...((FLIP))) - 9 * hump(t, ...((BACK))), x: sway(t) * 5, y: -8 * k * both(part(t, ...((LIFT)))) * (1 - inn(part(t, DOWN - 170, DOWN), 1.8)) }), 90); }, step(t, o) {
            tick(t);
            const q = pose(t), h = -(q.y || 0);
            if (T.away) {
                if (h > 2)
                    w.gaps(lo, () => { for (let i = 0; i < 4; i++) {
                        lo.fillStyle = 'rgba(8, 5, 12, .1)';
                        const d = i * 3;
                        lo.beginPath();
                        lo.roundRect(p.l + (q.x || 0) * .8 + d + h * .12, p.t + d + h * .3, p.w - d * 2, p.h - d, 12);
                        lo.fill();
                    } });
                if (h > 2) {
                    lo.save();
                    lo.globalAlpha = Math.min(1, h / 20) * .5;
                    lo.strokeStyle = 'rgba(190, 200, 236, .5)';
                    lo.setLineDash([5, 6]);
                    lo.lineWidth = 1.4;
                    lo.beginPath();
                    lo.roundRect(p.l + 2, p.t + 2, p.w - 4, p.h - 4, 9);
                    lo.stroke();
                    lo.restore();
                }
                T.draw(g, q);
                for (let i = 0; i < 9; i++) {
                    const a = i * 2.3 + t / 900, x = p.x + (q.x || 0) * .8 + Math.cos(a) * p.w * .5, y = p.y + p.h * .55 + (q.y || 0) * mix(.35, .8, hash(i)) + Math.sin(t / 130 + i) * 3;
                    if (h > 6 && t < DOWN - 150)
                        at(g, x, y, a * 2 + t / 260, 1, 1, () => { poly(g, [[-3 * k, 1], [-1, -3 * k], [3 * k, -1], [1.5 * k, 3 * k]], true); g.fillStyle = i % 2 ? '#8b8299' : '#b5acc4'; g.fill(); g.strokeStyle = '#1c1724'; g.lineWidth = 1.1; g.stroke(); });
                }
            }
            if (t > COIN) {
                const u = part(t, COIN, COIN + 200), f0 = pose(COIN), x = p.x + (f0.x || 0) + (Math.sign(p.x - me.x) || 1) * (t - COIN) * .06 * k, y1 = p.t + p.h - 5, y = u < 1 ? mix(p.y + (f0.y || 0) + p.h * .4, y1, inn(u)) : y1 - Math.abs(Math.sin(part(t, COIN + 200, COIN + 470) * Math.PI * 2)) * 15 * k * (1 - part(t, COIN + 200, COIN + 470)), [a, b, z] = w.pull(x, y, o);
                if (z < 1)
                    at(g, a, b, 0, 1 - z * .8, 1 - z * .8, () => coin(g, 7 * k, t < COIN + 470 ? Math.cos(t / 45) : .5, 0));
            }
            if (h > 6 && often(.45)) {
                const u = Math.random();
                F.dot('s', mix(me.x, p.x + (q.x || 0), u) + rnd(-8, 8), mix(me.y, p.y + (q.y || 0), u) + rnd(-8, 8), (p.x - me.x) * .5, (p.y - me.y) * .5 - 20, { ramp: [[.4, '#ffffff'], [1, '#8fa2e8']], r: rnd(.6, 1.4), life: .4, fall: 0 });
            }
        } };
});
const CELESTIAL = /celestial|pegasus|couatl|unicorn|deva|planetar|solar/, FEY = /blink-dog|dryad|pixie|satyr|hag\b|boggle|darkling|meenlock|quickling|yeth|fey-|sprite|dohwar|giant-(goose|lynx|ox|ram)|grinning-cat|riffler|naiad|valenar|wynling|sirene|faerie|forlarren|killmoulis|\bmite|dandylion|alseid|lampad|oread|dolphin|nilbog|korred|leprechaun|nereid|brigganock/, ELEMENTAL = /elemental|mephit|myrmidon|hulk|azer|magmin|fire-snake|gargoyle|wildfire|weird|salamander|xorn|galeb|stalker|dust-devil|chwinga|comet|pech|fume|breath|fluxcharger|khargra|snail|geonid|djinni|efreeti|\bdao|marid/;
export const kin = (id) => (CELESTIAL.test(id) ? 'celestial' : FEY.test(id) ? 'fey' : ELEMENTAL.test(id) ? 'elemental' : 'fiend');
export const planarBinding = timed((w) => {
    var _a;
    const { S, F, hi: g, me, view: v, k } = w, who = kin(String([(_a = w.opts) === null || _a === void 0 ? void 0 : _a.creature].flat()[0] || '')), c = KINDS[who], s = clamp(v.h * .26, 104 * k, 150 * k), [X, Y] = fit(w, me.x, me.t + me.h * .7, s * .84, s * 1.12), goal = tabOf(w), RISE = [80, 380], FALL = 600, CRACK = 790, SHUT = 980, JERK = [1020, 1260], BOW = [1300, 1470], GO = 1620, LAND = 1960, END = 2100, R = s * .56, hands = (m) => ([X + m * s * .475, Y - s * .86]), [x0, y0] = above(w, X, Y - 8);
    const shards = [-1, 1].map((m) => ({ m, to: hands(m) })), tick = beats([FALL, CRACK, SHUT, LAND], (i) => { if (!i) {
        tug(S, me.el, 0, 4, 220);
        for (let j = 0; j < 8; j++)
            F.spark(X, Y, rnd(-130, 130), rnd(-160, -20), 'mana', { life: .3 });
    }
    else if (i === 1) {
        for (let j = 0; j < 22; j++)
            F.shard(X + rnd(-6, 6), Y - 8, rnd(-230, 230), rnd(-280, -40), rnd(2, 5) * k, ['#bff2ff', '#5cc4ee', '#1a5a86'], { life: rnd(.35, .7) });
    }
    else if (i === 2) {
        for (const h of shards)
            for (let j = 0; j < 12; j++)
                F.spark(h.to[0], h.to[1], rnd(-190, 190), rnd(-190, 190), 'mana', { life: .32 });
        shove(S, { x: X, y: Y }, { push: 5, far: 200 });
    }
    else
        entered(w, goal, 'mana'); });
    return { ms: END - 60, begin() { go(w, me, 60, 420, (t) => ({ x: Math.sin(t / 14) * 1.5 * hump(t, 60, 420), sy: 1 - .04 * hump(t, 60, 420) })); }, step(t) {
            tick(t);
            const up = pop(part(t, ...((RISE)))), leave = part(t, GO, LAND), fade = 1 - part(t, GO, GO + 220);
            const ring = part(t, 0, 260);
            if (ring > 0 && fade > 0) {
                const rim = (q, front) => { q.save(); q.globalAlpha = fade; q.lineCap = 'round'; for (const [d, lw] of [[1, 3], [.86, 1.6]]) {
                    q.beginPath();
                    q.ellipse(X, Y, R * d, R * .3 * d, 0, front ? 0 : Math.PI, front ? Math.PI * ring : Math.PI * (1 + ring));
                    q.strokeStyle = '#10283c';
                    q.lineWidth = lw * k + 2.4;
                    q.stroke();
                    q.strokeStyle = '#d8f6ff';
                    q.lineWidth = lw * k;
                    q.stroke();
                } q.restore(); };
                rim(g, false);
                g.save();
                if (leave < 1) {
                    const z = 1 - .86 * inn(leave, 1.3), u = both(leave), gx = goal ? mix(X, goal.p.x, u) : X, gy = goal ? mix(Y, goal.p.t + 14, u) - Math.sin(u * Math.PI) * 60 * k : Y - 90 * k * u, rage = 1 - part(t, SHUT + 160, BOW[0]), arms = t < SHUT ? .75 + .25 * Math.sin(t / 70) : t < BOW[0] ? 1 - .5 * Math.abs(Math.sin(part(t, ...((JERK))) * Math.PI * 3)) : mix(.8, -1, both(part(t, ...((BOW)))));
                    g.globalAlpha = goal ? 1 : 1 - leave;
                    at(g, gx + Math.sin(t / 47) * 7 * k * rage, gy, Math.sin(t / 95) * .07 * rage, up * z, up * z, () => { const calm1 = both(part(t, ...((BOW)))); whirl(g, s, who, c, 1 - .85 * calm1, t); for (const m of [-1, 1])
                        cuff(g, m * s * mix(.475, .2, calm1), -s * mix(.86, .42, calm1) + 5 * k * Math.sin(t / 30 + m) * (t < BOW[0] ? 1 : 0), s * .1, part(t, SHUT - 40, SHUT + 60)); });
                    if (often(.6) && leave < .1)
                        F.dot('s', X + rnd(-.3, .3) * s, Y - rnd(0, .8) * s, rnd(-30, 30), rnd(-100, -30), { ramp: [[.4, c[0]], [1, c[2]]], r: rnd(.8, 2), life: .5, fall: -40 });
                }
                g.restore();
                rim(g, true);
            }
            if (t < CRACK) {
                const u = inn(part(t, FALL - 380, FALL), 1.7), hop = Math.abs(Math.sin(part(t, FALL, CRACK) * Math.PI)) * 12 * k;
                if (u > 0)
                    at(g, mix(x0, X, u), mix(y0, Y - 12 * k, u) - (t > FALL ? hop : 0), t < FALL ? Math.sin(t / 60) * .4 : .1, 1, 1, () => jewel(g, 14 * k, t / 90, ['#e4fbff', '#6fcdf2', '#2374a8', '#0f3a58']));
            }
            else if (t < SHUT)
                for (const h of shards) {
                    const u = both(part(t, CRACK, SHUT)), x = mix(X, h.to[0], u) + h.m * Math.sin(u * Math.PI) * 26 * k, y = mix(Y - 12 * k, h.to[1], u);
                    at(g, x, y, u * 9 * h.m, 1, 1, () => { poly(g, [[-9 * k, 4 * k], [-2 * k, -7 * k], [9 * k, -2 * k], [3 * k, 6 * k]], true); g.fillStyle = '#8fe0fa'; g.fill(); g.strokeStyle = '#0f3a58'; g.lineWidth = 1.8; g.stroke(); });
                    if (often(.7))
                        F.spark(x, y, rnd(-30, 30), rnd(-30, 30), 'mana', { life: .25 });
                }
        } };
});
export const dream = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, bw = clamp(v.w * .25, 74 * k, 104 * k), bh = bw * .68, cloudOf = (n) => { const [x, y] = fit(w, n.x, n.t - 20 * k, bw * 1.08, bh * 2.1); return { n, x, y: y - bh }; }, hides = (c, n) => Math.abs(c.x - n.x) < bw * 1.05 + n.w * .5 && Math.abs(c.y - n.y) < bh * 1.1 + n.h * .5 ? 1 : 0, best = (cards(w).length ? cards(w) : [me]).map(cloudOf).sort((c, d) => { const q = (e) => 900 * hides(e, me) + 700 * hides(e, e.n) + Math.abs(Math.hypot(e.n.x - me.x, e.n.y - me.y) - 170 * k); return q(c) - q(d); })[0], p = best.n, BX = best.x, BY = best.y, NOD = 160, GROW = [170, 480], SLEEP = 420, CLIMB = [560, 1060], TALK = [1120, 1330, 1540], POP = 1820, END = 2160, sg = Math.sign(BX - me.x) || 1, aim = Math.atan2(me.y - BY, me.x - BX), door = ([BX + Math.cos(aim) * bw * 1.05, BY + Math.sin(aim) * bh * 1.12]);
    let soul;
    let mine, his;
    let woke = false;
    const steps = Array.from({ length: 5 }, (_, i) => { const u = (i + .7) / 5.4; return { x: mix(me.x, door[0], u ** .9), y: mix(me.y + Math.sign(BY - me.y) * me.h * .4, door[1], u ** .9) + (i % 2 ? 7 : -5) * k, at: CLIMB[0] + (CLIMB[1] - CLIMB[0]) * u }; });
    const snore = (p1, a, side) => go(w, p1, a, POP, (t) => { const z = part(t, a, a + 220); return { r: side * 5 * z + Math.sin((t - a) / 170) * 1.4 * z, y: 5 * z + Math.sin((t - a) / 170) * 1.6 * z, sy: 1 - .05 * z + .025 * Math.sin((t - a) / 170) * z }; }, 60);
    const small = (q, pic, p1, W, x, y, r, a) => { if (!pic)
        return; const H = W * Math.min(1.1, p1.h / p1.w); at(q, x, y, r, 1, 1, () => { q.globalAlpha *= a; q.beginPath(); q.roundRect(-W / 2 - 2.4, -H - 2.4, W + 4.8, H + 4.8, 5); q.fillStyle = '#fff0c0'; q.fill(); q.beginPath(); q.roundRect(-W / 2 - .6, -H - .6, W + 1.2, H + 1.2, 4); q.fillStyle = '#5a4e8c'; q.fill(); q.drawImage(pic, -W / 2, -H, W, H); }); };
    const cloud = (x, y, r) => { if (r < 1)
        return; for (const [d, c] of ([[1.6, '#2b2a58'], [0, '#eef1ff']])) {
        g.beginPath();
        for (const [a, b, q] of [[-.8, .1, .55], [0, -.2, .75], [.8, .1, .55], [0, .25, .6]]) {
            g.moveTo(x + a * r + q * r, y + b * r);
            g.arc(x + a * r, y + b * r, q * r + d, 0, TAU);
        }
        g.fillStyle = c;
        g.fill();
    } };
    const tick = beats([POP], () => { for (let i = 0; i < 34; i++) {
        const a = i / 34 * TAU;
        F.puff('dust', BX + Math.cos(a) * bw * .9, BY + Math.sin(a) * bh * .9, Math.cos(a) * rnd(40, 150), Math.sin(a) * rnd(40, 150), 6 * k, rnd(12, 22) * k, rnd(.25, .5), { a: .9 });
        F.dot('s', BX + Math.cos(a) * bw * .5, BY + Math.sin(a) * bh * .5, Math.cos(a) * rnd(60, 230), Math.sin(a) * rnd(60, 230), { ramp: [[.4, '#fff6cf'], [1, '#a88ce0']], r: rnd(.8, 1.9), life: .5, fall: 120 });
    } });
    return { ms: END - 60, begin() { var _a, _b; mine = (_a = shot(me.el)) === null || _a === void 0 ? void 0 : _a.canvas; his = p.el === me.el ? mine : (_b = shot(p.el)) === null || _b === void 0 ? void 0 : _b.canvas; snore(p, NOD, 1); if (p.el !== me.el)
            snore(me, SLEEP, -1); soul = ghosts(w, me)[0]; if (soul)
            soul.style.opacity = '0'; }, step(t) {
            tick(t);
            if (t >= POP) {
                if (!woke) {
                    woke = true;
                    if (soul)
                        soul.style.opacity = '0';
                    for (const p1 of p.el === me.el ? [me] : [p, me])
                        S.move(p1.el, [{ transform: 'rotate(4deg) translateY(4px)' }, { transform: 'translateY(-9px) scale(1.04)', offset: .3 }, { transform: 'translateY(2px) scale(.98)', offset: .7 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
                }
                for (const s of steps) {
                    const z = 1 - part(t, POP, POP + 160);
                    cloud(s.x, s.y, 13 * k * z);
                }
                return;
            }
            const q = pop(part(t, ...((GROW))));
            for (const [u, r] of [[.22, 5], [.62, 8]])
                cloud(mix(p.x, BX, u), mix(p.t - 2, BY + bh, u), r * k * pop(part(t, NOD + u * 120, NOD + 150 + u * 120)));
            const c = part(t, ...((CLIMB))), inside = c >= 1;
            for (const s of steps) {
                const z = pop(part(t, s.at - 150, s.at - 30));
                cloud(s.x, s.y + 6 * k * hump(t, s.at, s.at + 160), 14 * k * z);
            }
            if (q > .03)
                at(g, BX, BY + Math.sin(t / 260) * 2, 0, q, q, () => bubble(g, bw, bh, t, () => {
                    g.save();
                    g.translate(bw * .46, -bh * .36);
                    g.fillStyle = 'rgba(255, 244, 200, .25)';
                    g.beginPath();
                    g.arc(0, 0, bh * .36, 0, TAU);
                    g.fill();
                    g.restore();
                    g.save();
                    g.translate(bw * .46, -bh * .36);
                    moon(g, bh * .24, .32);
                    g.restore();
                    g.fillStyle = '#fff6d8';
                    for (let i = 0; i < 12; i++) {
                        g.globalAlpha = .5 + .5 * Math.sin(t / 210 + i * 2);
                        g.beginPath();
                        g.arc((hash(i) - .5) * bw * 1.7, -bh * (.1 + .7 * hash(i + 5)), 1 + hash(i + 9), 0, TAU);
                        g.fill();
                    }
                    g.globalAlpha = 1;
                    g.beginPath();
                    g.moveTo(-bw, bh);
                    g.lineTo(-bw, bh * .42);
                    g.quadraticCurveTo(-bw * .2, bh * .2, bw, bh * .5);
                    g.lineTo(bw, bh);
                    g.closePath();
                    g.fillStyle = '#2b2a66';
                    g.fill();
                    const say = TALK.findIndex((a, i) => t >= a && t < a + 190 && i >= 0), W = bw * .74, hopA = say % 2 === 0 && say >= 0 ? hump(t, TALK[say], TALK[say] + 170) : 0, hopB = say === 1 ? hump(t, TALK[1], TALK[1] + 170) : 0;
                    small(g, his, p, W, sg * bw * .4, bh * .5 - 6 * k * hopB, sg * .05, 1);
                    if (inside)
                        small(g, mine, me, W, -sg * bw * .4, bh * .56 - 6 * k * hopA, -sg * .05, .94);
                    TALK.forEach((a, i) => { const z = pop(part(t, a, a + 90)) * (1 - part(t, a + 170, a + 230)); if (z > .03)
                        at(g, (i % 2 ? sg : -sg) * bw * .3, -bh * .14, 0, z, z, () => { speech(g, bw * .19, bh * .15, 0, t, ['#ffffff', '#d8defa', '#2b2a58']); g.fillStyle = '#4a4596'; for (const d of [-1, 0, 1]) {
                            g.beginPath();
                            g.arc(d * bw * .08, Math.sin(t / 60 + d) * 1.5, bw * .022, 0, TAU);
                            g.fill();
                        } }); });
                }));
            if (soul) {
                if (c <= 0 || inside)
                    soul.style.opacity = '0';
                else {
                    const u = c * 5.4 - .7, i = Math.floor(u), q1 = u - i, A = i < 0 ? { x: me.x, y: me.y } : steps[Math.min(4, i)], B = i >= 4 ? { x: mix(door[0], BX, .3), y: mix(door[1], BY, .3) } : steps[i + 1] || steps[4], q2 = i < 0 ? part(u, -.7, 0) : q1, x = mix(A.x, B.x, q2), y = mix(A.y, B.y, q2) - Math.sin(q2 * Math.PI) * 18 * k, z = mix(1, bw * .74 / me.w, c ** .7);
                    soul.style.opacity = String(.72 * part(c, 0, .06));
                    soul.style.transform = `translate(${(x - me.x).toFixed(1)}px, ${(y - me.y - me.h * z * .4 * part(c, .05, .2)).toFixed(1)}px) scale(${z.toFixed(3)}) rotate(${(Math.sin(u * Math.PI) * 5).toFixed(1)}deg)`;
                }
            }
        } };
});
export const HOLDS = {
    'hold-monster': holdMonster, 'dominate-person': dominatePerson, enervation, 'insect-plague': insectPlague, immolation, 'wrath-of-nature': wrathOfNature, telekinesis,
    'control-winds': field.controlWinds, 'wall-of-light': field.wallOfLight, 'wall-of-stone': field.wallOfStone, cloudkill: field.cloudkill, 'tree-stride': field.treeStride, 'far-step': field.farStep,
    scrying: made.scrying, 'animate-objects': made.animateObjects, 'skill-empowerment': made.skillEmpowerment, 'summon-draconic-spirit': dragonSpirit, mislead: made.mislead,
};
export const WAYS = {
    'synaptic-static': [synapticStatic, 2000], geas: [geas, 2180], 'planar-binding': calm(planarBinding, 2200, 1.4), dream: [dream, 2260],
    'teleportation-circle': [field.teleportationCircle, 2300], 'commune-with-nature': [real.communeWithNature, 3400], seeming: [real.seeming, 4000],
    'greater-restoration': [real.greaterRestoration, 3200], awaken: [made.awaken, 2500], 'awaken-plant': [made.awakenPlant, 2200], creation: [made.creation, 2400], 'mislead-senses': [made.misleadSenses, 2100],
};
export const AFTER = ['synaptic-static'];
