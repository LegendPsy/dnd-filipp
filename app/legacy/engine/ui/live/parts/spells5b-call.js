// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells5b-call.js
import { part, mix, inn, out, both, rnd, press, shove } from '../kit.js';
import { foe, some } from '../holds/first.js';
import { often, timed, times } from './circle1-draw.js';
import { candle } from './bard-draw.js';
import { at, flame, hash, ink, poly, TAU } from './druid-draw.js';
import { line, link, road } from './spells2a-draw.js';
import { diamond, ember, undead } from './spells3b-draw.js';
import { wisp } from './rogue-draw.js';
import { angel, bigHand, bud, devil, elemental, ELEMENT, fiddle, folk, reliquary, wash } from './spells5b-draw.js';
import { behind, cards, dust, dye, go, hump, near, once, rest } from './spells3b-kit.js';
import { gloom, seat, suck, span } from './spells5b-kit.js';
import { claws } from './guests2.js';
const who = (w) => { var _a; return ([(_a = w.opts) === null || _a === void 0 ? void 0 : _a.creature].flat().filter(Boolean)); };
export const elementOf = (id = '') => (/fire|azer|magma|magmin|salamander|cinder|efreeti|murder/.test(id) && !/frost/.test(id) ? 'fire' : /water|mist|ice|rime|frost|steam|marid|weird/.test(id) ? 'water' : /air|djinni|stalker|smoke|dust-devil|breath|lightning|fume/.test(id) ? 'air' : /earth|mud|dust|gargoyle|xorn|galeb|dao|pech|geonid|khargra|snail/.test(id) ? 'earth' : 'fire');
const EL = { fire: ['fire', '255, 130, 50', 'fire'], water: ['water', '100, 190, 240', 'water'], earth: ['dust', '214, 170, 110', 'gold'], air: ['fog', '200, 222, 246', 'snd'] };
export const conjureElemental = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, kind = (elementOf(who(w)[0])), [puff, rgb, spark] = EL[kind], C = (ELEMENT)[kind].c, ms = 1980, CUBE = 440, RISE = [420, 860], STOMP = [980, 1230], BOW = [1440, 1860], { h, x, y } = seat(w, 158 * k, .55), s = 30 * k, pop = once(), hit = STOMP.map(() => once()), Y0 = Math.max(w.view.t + s * 2, y - h * .42);
    return { ms, begin() {
            go(w, me, 60, ms + 120, (t) => ({ y: 5 * hump(t, 330, 560) + STOMP.reduce((q, T) => q + 9 * hump(t, T, T + 170), 0), r: Math.sin(t / 15) * .8 * hump(t, 80, CUBE), sy: 1 - STOMP.reduce((q, T) => q + .07 * hump(t, T, T + 140), 0) }), 60);
        }, step(t, o) {
            const q = both(part(t, 40, 280)), big = part(t, 300, CUBE);
            if (q > 0 && t < CUBE) {
                F.light(lo, x, Y0, s * 4, .5 * q, rgb);
                at(g, x, Y0 + Math.sin(t / 26) * 2 * big, 0, 1, 1, () => { const r = s * (.4 + .6 * q) * (1 + .28 * inn(big, 2)), a = r * .87, b = r * .5; for (const [p, c] of ([[[[0, -r], [a, -b], [0, 0], [-a, -b]], [C[0], C[0]]], [[[-a, -b], [0, 0], [0, r], [-a, b]], [C[1], C[2]]], [[[a, -b], [0, 0], [0, r], [a, b]], [C[2], C[3]]]])) {
                    poly(g, p, true);
                    ink(g, wash(g, 0, -r, 0, r, c), 1.8, C[3]);
                } g.save(); poly(g, [[0, -r], [a, -b], [a, b], [0, r], [-a, b], [-a, -b]], true); g.clip(); g.strokeStyle = C[0]; g.globalAlpha = .7; g.lineWidth = 2.2; for (let i = 0; i < 5; i++) {
                    const z = mix(-r, r, ((i / 5 + t / 700) % 1));
                    g.beginPath();
                    g.moveTo(-r, z + 8 * Math.sin(t / 60 + i));
                    g.quadraticCurveTo(0, z - 14, r, z + 8 * Math.cos(t / 70 + i));
                    g.stroke();
                } g.restore(); });
            }
            pop(t >= CUBE - 20, () => { shove(S, { x, y: Y0 }, { push: 7, far: 130, list: rest(w) }); for (let i = 30; i--;) {
                const a = rnd(0, TAU), V = rnd(70, 330);
                F.spark(x, Y0, Math.cos(a) * V, Math.sin(a) * V, spark, { life: rnd(.3, .6) });
                F.puff(puff, x, Y0, Math.cos(a) * V * .5, Math.sin(a) * V * .5, 7 * k, rnd(16, 30) * k, rnd(.3, .6), { a: .8, add: kind === 'fire' });
            } });
            const up = out(span(t, RISE), 1.5);
            if (up <= 0)
                return;
            const arms = both(part(t, 880, STOMP[0] - 40)) * (1 - inn(part(t, STOMP[0] - 40, STOMP[0] + 30))) + both(part(t, STOMP[0] + 90, STOMP[1] - 40)) * (1 - inn(part(t, STOMP[1] - 40, STOMP[1] + 30))), jump = STOMP.reduce((z, T) => z + 14 * k * hump(t, T - 170, T), 0), bow = hump(t, BOW[0], BOW[1]) ** .7;
            F.light(lo, x, y - h * .3, h * .9, .36 * up * (1 - part(o, 0, 300)), rgb);
            suck(w, g, x, y - jump, o, () => elemental(g, kind, h, t, up * (1 - STOMP.reduce((z, T) => z + .1 * hump(t, T, T + 150), 0)), Math.min(1, arms), bow));
            if (o < 0)
                for (let i = times(.5); i--;)
                    F.puff(puff, x + rnd(-.35, .35) * h, y - rnd(0, .3) * h, rnd(-20, 20), kind === 'earth' ? rnd(0, 30) : rnd(-60, -20), 4 * k, rnd(9, 17) * k, rnd(.3, .6), { a: .45, add: kind === 'fire' });
            for (const [i, T] of STOMP.entries())
                hit[i](t >= T, () => { shove(S, { x, y }, { push: 12, far: 200, list: rest(w) }); dust(w, x, y, h * .4, 16); for (let j = 16; j--;) {
                    const m = j % 2 ? 1 : -1;
                    F.spark(x + m * h * .2, y, m * rnd(60, 340), rnd(-200, -20), spark, { life: rnd(.3, .6) });
                } if (kind === 'earth')
                    for (let j = 10; j--;)
                        F.shard(x + rnd(-.3, .3) * h, y, rnd(-150, 150), rnd(-60, 20), rnd(3, 7) * k, [C[0], C[2], C[3]], { vz: rnd(160, 420) }); });
        } };
});
export const danseMacabre = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, ms = 2360, PLAY = 360, UP = 520, BOW = [1940, 2300], ids = who(w), N = 5, RX = Math.min(me.w * .5 + 58 * k, v.w * .5 - 30 * k), RY = Math.min(me.h * .5 + 42 * k, 130 * k), h = 54 * k, cx = Math.max(v.l + RX + 26 * k, Math.min(v.l + v.w - RX - 26 * k, me.x)), cy = Math.max(v.t + h * 1.4 + RY, Math.min(v.t + v.h - RY - 8, me.y + 8 * k)), kinds = Array.from({ length: N }, (_, i) => (ids.length ? ids[i % ids.length] : i % 2 ? 'zombie' : 'skeleton')).map((c) => (/zombie|putrid/.test(c) ? 'putrid' : 'skeletal')), out1 = kinds.map(() => once()), beat = [0, 1, 2, 3, 4, 5].map((i) => ({ T: 700 + i * 210, f: once() }));
    const band = near(w, me).slice(0, 8);
    return { ms, begin() {
            go(w, me, 60, ms + 100, (t) => ({ y: 4 * Math.abs(Math.sin((t - 700) / 210 * Math.PI)) * part(t, 640, 760) * (1 - part(t, 1900, 2000)), r: 1.6 * Math.sin((t - 700) / 420 * Math.PI) * part(t, 640, 760) * (1 - part(t, 1900, 2000)) }), 80);
            for (const [i, p] of band.entries())
                go(w, p, 700, 1960, (t) => ({ y: -5 * Math.abs(Math.sin((t - 700) / 210 * Math.PI)) * (1 - part(t, 1860, 1950)), r: (i % 2 ? 1.5 : -1.5) * Math.sin((t - 700) / 420 * Math.PI) * (1 - part(t, 1860, 1950)) }), 60);
        }, step(t, o) {
            gloom(w, .36 * part(t, 40, 360) * (1 - part(o, 0, 360)), '10, 16, 22');
            F.light(lo, cx, cy, RX * 1.7, .3 * part(t, 100, 500) * (1 - part(o, 0, 300)), '110, 230, 170');
            const spin = Math.max(0, t - 700) / 1240 * TAU, stop = both(part(t, 1860, 1960)), a1 = Math.min(spin, TAU), bow = hump(t, BOW[0], BOW[1]) ** .6, all = kinds.map((kind, i) => { const a = -Math.PI / 2 + i / N * TAU + TAU / 10 + a1; return { kind, i, a, x: cx + Math.cos(a) * RX, y: cy + Math.sin(a) * RY }; });
            const fy = me.t + Math.min(16 * k, me.h * .4), H = Math.min(74 * k, fy - v.t + 10), fup = out(part(t, 80, PLAY), 1.7), arm = Math.sin((t - PLAY) / 105 * Math.PI) * part(t, PLAY, PLAY + 60) * (1 - stop);
            const player = () => suck(w, g, me.x, fy + (1 - fup) * H * .5, o, () => { g.save(); g.globalAlpha = Math.min(1, fup * 2); undead(g, H, 'skeletal', () => 1, 0, .1, .2 + .2 * arm, t, .5 * arm * .4 + bow * .9); g.translate(-H * .12 + bow * H * .1, -H * .69 + bow * H * .08); fiddle(g, H * .36, arm); g.restore(); });
            const dead = (d) => {
                const T = UP + d.i * 60 - 160, u = out(part(t, T, T + 280), 1.6);
                if (u <= 0)
                    return;
                const hop = Math.abs(Math.sin((t - 700) / 210 * Math.PI)) * 7 * k * part(t, 680, 760) * (1 - stop), step = t > 700 && stop < 1 ? (t - 700) / 210 * Math.PI : 0;
                suck(w, g, d.x, d.y - hop, o, () => { if (u < 1) {
                    g.beginPath();
                    g.rect(-h, -h * 1.6, h * 2, h * 1.6 + 2);
                    g.clip();
                    g.translate(0, h * (1 - u));
                } g.scale(Math.sin(d.a) > 0 ? -1 : 1, 1); undead(g, h, d.kind, () => 1, step, .45 + .4 * Math.sin(t / 210 * Math.PI + d.i) * (1 - stop), .4 * Math.abs(Math.sin(t / 105)), t, bow * 1.4); });
                out1[d.i](u > 0, () => { for (let j = 12; j--;) {
                    F.dot('d', d.x + rnd(-12, 12) * k, d.y, rnd(-90, 90), rnd(-200, -60), { c: ['#8a7058', '#3a2c22'], r: rnd(1.2, 3) * k, life: rnd(.3, .6), fall: 700 });
                } dust(w, d.x, d.y, 14 * k, 5); });
            };
            for (const d of all.filter((d) => d.y < me.t + 10))
                dead(d);
            if (fup > 0)
                player();
            for (const d of all.filter((d) => d.y >= me.t + 10).sort((p, q) => p.y - q.y))
                dead(d);
            for (const b of beat)
                b.f(t >= b.T, () => { for (const d of all)
                    F.puff('dust', d.x, d.y, rnd(-30, 30), rnd(-20, 0), 3 * k, rnd(8, 12) * k, .3, { a: .6 }); for (const m of [-1, 1])
                    F.spark(me.x - 10 * k, fy - H * .7, m * rnd(40, 160), rnd(-160, -60), 'heal', { life: .5, fall: 80 }); });
        } };
});
export const infernalCalling = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, ms = 2280, GEM = 420, RISE = [400, 860], ROAR = [1010, 1500], YANK = 1560, { h, x, y } = seat(w, 172 * k, .92), yank = once(), roar = once(), crackd = once(), r = Math.min(17 * k, me.h * .3), gy = Math.min(me.t + me.h - r * 1.1, y + 26 * k);
    const pull = (t) => 1.25 * Math.sin((t - ROAR[0]) / 118) * hump(t, ROAR[0] - 60, YANK + 40) ** .5, jaw = (t) => hump(t, ROAR[0], ROAR[1]) ** .5, low = (t) => both(part(t, YANK, YANK + 150)) * (1 - .55 * both(part(t, YANK + 200, YANK + 420)));
    return { ms, begin() {
            go(w, me, 100, ms + 120, (t) => ({ x: pull(t) * 5 + Math.sin(t / 13) * .9 * part(t, 380, 460) * (1 - part(t, 840, 900)), r: pull(t) * 1.4, y: 10 * hump(t, YANK - 40, YANK + 260) }), 90);
            for (const p of cards(w))
                dye(w, p, 'brightness(.72) sepia(.35) saturate(1.5) hue-rotate(-18deg)', 120, ms + 240, .22, .78);
        }, step(t, o) {
            const u = out(span(t, RISE), 1.5), heat = part(t, 160, GEM) * (1 - part(o, 0, 300)), L = low(t), P = pull(t);
            gloom(w, .24 * heat, '40, 6, 6');
            F.light(lo, x, y, h * 1.1, .55 * heat, '255, 80, 30');
            const fire = (s) => { const n = 9; for (let i = 0; i < n; i++) {
                if ((i % 2 ? 1 : -1) !== s)
                    continue;
                const q = i / (n - 1), z = heat * (.7 + .5 * hash(i)) * (1 - .4 * L);
                suck(w, g, x + (q - .5) * h * .95, y + 6, o, () => flame(g, h * .06, h * .26 * z, t + i * 130, ['#8a1810', '#e2461c', '#ffa63a', '#fff0b0'], .2 * Math.sin(t / 90 + i)));
            } };
            if (heat > 0)
                fire(-1);
            suck(w, g, x, y + h * .05 + L * h * .16, o, () => {
                if (u < 1) {
                    g.beginPath();
                    g.rect(-h * 1.2, -h * 1.7, h * 2.4, h * 1.7 + 4);
                    g.clip();
                }
                const X = P * .7 * h * .15, top = -h * .62 + (1 - u) * h * .5, l = g.createRadialGradient(X, top * .6, 0, X, top * .6, h * .46);
                l.addColorStop(0, `rgba(24, 4, 8, ${.62 * u})`);
                l.addColorStop(.6, `rgba(60, 8, 10, ${.34 * u})`);
                l.addColorStop(1, 'rgba(60, 8, 10, 0)');
                g.fillStyle = l;
                g.fillRect(X - h * .5, top * .6 - h * .5, h, h);
                if (u > .1)
                    at(g, X, top, P * .22, u, u, () => { const a = h * .15, b = h * .05; for (const [W, c] of ([[h * .062, '#160607'], [h * .042, '#6b6470'], [h * .012, '#e8dfe4']])) {
                        g.beginPath();
                        g.ellipse(0, 0, a, b, 0, 0, TAU);
                        g.strokeStyle = c;
                        g.lineWidth = W;
                        g.stroke();
                    } for (let j = 0; j < 7; j++) {
                        const q = j / 6 * Math.PI, e = Math.cos(q) * a, f = Math.sin(q) * b;
                        poly(g, [[e - 3 * k, f + 2 * k], [e, f + 11 * k], [e + 3 * k, f + 2 * k]], true);
                        ink(g, '#b9b2bd', 1.2, '#160607');
                    } });
            });
            if (u > .5 && o < 0) {
                const X = x + P * .7 * h * .15, Y = y - h * .66 + L * h * .16;
                for (let j = times(1.6 + 3 * jaw(t)); j--;)
                    F.puff(j % 2 ? 'necro' : 'fire', X + rnd(-.2, .2) * h, Y + rnd(-.05, .3) * h, rnd(-40, 40) + P * 60, rnd(-90, -20), 5 * k, rnd(14, 26) * k, rnd(.3, .5), { a: .5, add: j % 2 === 0 });
            }
            if (heat > 0)
                fire(1);
            claws(g, me, P * 5, part(t, 880, 930) * (1 - part(t, YANK, YANK + 260)), k);
            const cq = part(t, 760, 940);
            if (cq > 0 && o < 260) {
                const [ax, ay] = w.pull(x + P * .7 * h * .15, y + h * .05 + L * h * .16 - h * .62, o), [bx, by] = w.pull(me.x + P * 5, gy, o), len = Math.hypot(bx - ax, by - ay), slack = Math.max(0, 1 - Math.abs(P) * 1.1) * (1 - hump(t, YANK - 60, YANK + 200)) * 22 * k, n = Math.max(3, Math.round(len / (9 * k))), f = (q) => ([mix(bx, ax, q) + Math.sin(q * Math.PI) * slack * .8, mix(by, ay, q) + Math.sin(q * Math.PI) * slack]);
                for (let i = 0; i < n * cq; i++) {
                    const [px, py] = f((i + .5) / n), [qx, qy] = f((i + .6) / n);
                    at(g, px, py, Math.atan2(qy - py, qx - px), 1, 1, () => link(g, 6.4 * k, i % 2 === 1));
                }
            }
            const gem = out(part(t, 60, 260), 1.6);
            suck(w, g, me.x + P * 5, gy - 22 * k * (1 - gem), o, () => { if (gem <= 0)
                return; g.globalAlpha = gem; F.light(g, 0, 0, r * 3.2, .55 * heat, '255, 60, 60'); poly(g, [[-r, -r * .2], [-r * .6, -r * .85], [r * .6, -r * .85], [r, -r * .2], [0, r]], true); ink(g, wash(g, -r, -r, r, r, ['#ff9a9a', '#d8203c', '#6a0a20']), 1.7, '#2c0410'); g.strokeStyle = 'rgba(255, 214, 214, .8)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-r, -r * .2); g.lineTo(r, -r * .2); g.moveTo(-r * .6, -r * .85); g.lineTo(-r * .3, -r * .2); g.lineTo(0, r); g.lineTo(r * .3, -r * .2); g.lineTo(r * .6, -r * .85); g.stroke(); });
            crackd(t > GEM - 40, () => { shove(S, { x, y }, { push: 9, far: 150, list: rest(w) }); for (let i = 34; i--;)
                F.spark(x + rnd(-.45, .45) * h, y, rnd(-90, 90), rnd(-380, -80), 'fire', { life: rnd(.3, .7) }); });
            roar(t > ROAR[0] + 80, () => { shove(S, { x, y: y - h * .7 }, { push: 14, far: 240, ms: 420, list: rest(w) }); for (let i = 26; i--;) {
                const a = rnd(.2, Math.PI - .2);
                F.puff('fire', x, y - h * .72, Math.cos(a) * rnd(60, 260), Math.sin(a) * rnd(30, 170), 5 * k, rnd(12, 24) * k, rnd(.25, .5), { a: .8, add: true });
            } });
            if (o < 0 && heat > 0 && often(.6))
                F.spark(x + rnd(-.5, .5) * h, y + 4, rnd(-20, 20), rnd(-170, -60), 'fire', { fall: -30, life: rnd(.4, .8) });
            yank(t >= YANK, () => { press(S, me.el, .7); dust(w, x, y + 6, h * .4, 12); for (let i = 16; i--;)
                F.spark(me.x, gy, rnd(-200, 200), rnd(-200, 20), 'steel', { life: rnd(.2, .5) }); });
        } };
});
export const arcaneHand = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, ms = 2360, [p, q0] = (() => { const l = some(w, 3).filter((a) => a.el !== me.el); return [l[0] || me, l[1] || l[0] || me]; })(), s = Math.min(44 * k, v.w * .12), HIT = 1080, HIT2 = 1300, FLICK = 1830, h = s * 2.35, hx = Math.max(v.l + s * 1.4, Math.min(v.l + v.w - s * 1.4, me.x)), hy = Math.max(v.t + h + 10, me.t + 18 * k), slam = once(), slam2 = once(), snap = once(), m = q0.x < me.x ? -1 : 1, X = Math.max(v.l + s, Math.min(v.l + v.w - s, p.x)), top = Math.max(v.t + h * .75, p.t - 34 * k);
    const place = (t) => { const a = both(part(t, 640, 900)), d = inn(part(t, HIT - 110, HIT), 2) * (1 - out(part(t, HIT + 40, HIT + 150))) + inn(part(t, HIT2 - 80, HIT2), 2) * (1 - out(part(t, HIT2 + 50, HIT2 + 200))), b = both(part(t, 1460, 1740)), home = both(part(t, FLICK + 130, FLICK + 400)); const fx = q0.x - m * (q0.w * .3 + s * 1.05), fy = Math.min(v.t + v.h - 4, q0.y + s * 1.1); return { x: mix(mix(mix(hx, X, a), fx, b), hx, home), y: mix(mix(mix(hy, top, a) + d * (p.y - top + s * .35), fy, b), hy, home) + Math.sin(t / 190) * 4 * k * (1 - d), r: mix(mix(mix(0, .16 * Math.sign(X - hx || 1), a) * (1 - d), m * .5, b), 0, home) }; };
    const curl = (t, i) => { const fist = both(part(t, 660 + i * 26, 820 + i * 26)), open = both(part(t, 1450, 1640)), flick = i === 0 ? .8 : i === 1 ? mix(1, 0, out(part(t, FLICK - 30, FLICK + 30))) : 1, ready = both(part(t, 1500, 1720)), relax = both(part(t, FLICK + 160, FLICK + 400)); return mix(mix(fist, mix(0, flick, ready), open), 0, relax); };
    return { ms, begin() {
            if (p !== me)
                go(w, p, HIT, HIT2 + 460, (t) => ({ y: 15 * hump(t, HIT, HIT + 180) + 19 * hump(t, HIT2, HIT2 + 260), r: 3.4 * hump(t, HIT, HIT + 190) - 4 * hump(t, HIT2, HIT2 + 330), sy: 1 - .16 * hump(t, HIT, HIT + 130) - .22 * hump(t, HIT2, HIT2 + 170), sx: 1 + .05 * hump(t, HIT2, HIT2 + 170) }), 40);
            if (q0 !== p)
                go(w, q0, FLICK, FLICK + 560, (t) => { const z = out(part(t, FLICK, FLICK + 110), 2) * (1 - both(part(t, FLICK + 180, FLICK + 540))); return { x: m * 34 * k * z, y: -9 * z, r: m * 9 * z }; }, 40);
        }, step(t, o) {
            const { x, y, r } = place(t), grow = both(part(t, 60, 420));
            F.light(lo, x, y - h * .5, h * 1.1, .42 * grow * (1 - part(o, 0, 300)), '150, 120, 255');
            if (o < 0) {
                const d = 12 * k;
                lo.save();
                lo.translate(x + d, y + d);
                lo.rotate(r);
                lo.fillStyle = `rgba(6, 4, 14, ${.3 * grow})`;
                lo.beginPath();
                lo.ellipse(0, -h * .42, s * .7, h * .5, 0, 0, TAU);
                lo.fill();
                lo.restore();
            }
            suck(w, g, x, y, o, () => { g.rotate(r); bigHand(g, s, (i) => (t < 640 ? 1 - out(part(t, 260 + i * 60, 420 + i * 60), 1.4) : curl(t, i)), Math.min(1, grow * 1.2), m); });
            if (grow < 1)
                for (let i = times(2); i--;)
                    F.spark(x + rnd(-.6, .6) * s, y - h * grow, rnd(-60, 60), rnd(-90, 40), 'force', { life: rnd(.2, .5) });
            for (const [f, T, z] of ([[slam, HIT, 1], [slam2, HIT2, 1.5]]))
                f(t >= T, () => { shove(S, p, { push: 11 * z, far: 170, list: rest(w, p) }); dust(w, X, p.t + p.h, p.w * .5, 14); for (let i = 22; i--;) {
                    const a = rnd(0, TAU), V = rnd(80, 340) * z;
                    F.spark(X, p.y, Math.cos(a) * V, Math.sin(a) * V * .7, 'force', { life: rnd(.25, .55) });
                } });
            snap(t >= FLICK, () => { for (let i = 18; i--;) {
                const a = (m > 0 ? 0 : Math.PI) + rnd(-.7, .7);
                F.spark(q0.x - m * q0.w * .45, q0.y, Math.cos(a) * rnd(100, 380), Math.sin(a) * 260, 'force', { life: rnd(.2, .5) });
            } });
        } };
});
export const summonCelestial = timed((w) => {
    var _a;
    const { S, F, lo, hi: g, me, k } = w, ms = 2220, kind = /defend/.test(`${who(w)[0] || ((_a = w.opts) === null || _a === void 0 ? void 0 : _a.as) || ''}`) ? 'defender' : 'avenger', OPEN = [220, 480], RISE = [430, 900], ACT = kind === 'avenger' ? 1420 : 1500, { h, x, y } = seat(w, 176 * k, .56), s = Math.min(44 * k, me.w * .3), act = once(), out2 = once(), gone = [980, 1220], base = y + 10 * k;
    return { ms, begin() {
            go(w, me, 0, ms + 120, (t) => ({ y: -4 * hump(t, 460, 940) + (kind === 'defender' ? 8 * hump(t, ACT, ACT + 190) : 3 * hump(t, ACT, ACT + 140)) }), 60);
            for (const p of near(w, me).slice(0, 8))
                dye(w, p, 'brightness(1.25) sepia(.22)', 520, ms + 200, .2, .7);
        }, step(t, o) {
            const q = out(part(t, 30, 220), 1.6), open = both(span(t, OPEN)), u = out(span(t, RISE), 1.5), wing = both(part(t, 760, 1120)), shut = span(t, gone);
            gloom(w, .16 * q * (1 - part(o, 0, 300)), '26, 18, 8');
            F.light(lo, x, y - h * .4, h * 1.2, .5 * Math.max(open * .7, u) * (1 - part(o, 0, 300)), '255, 220, 130');
            if (open > 0 && u < 1) {
                const l = g.createLinearGradient(0, base, 0, base - h * 1.1);
                l.addColorStop(0, `rgba(255, 236, 170, ${.62 * open * (1 - u)})`);
                l.addColorStop(1, 'rgba(255, 236, 170, 0)');
                g.fillStyle = l;
                poly(g, [[x - s * .4, base - s * .5], [x - h * .34 * open, base - h * 1.1], [x + h * .34 * open, base - h * 1.1], [x + s * .4, base - s * .5]], true);
                g.fill();
            }
            if (q > 0 && shut < 1)
                at(g, x, base + 8 * (1 - q), 0, 1 - .3 * shut, 1 - .3 * shut, () => { g.globalAlpha = q * (1 - shut); reliquary(g, s, open); g.globalAlpha = 1; });
            const draw1 = kind === 'avenger' ? both(part(t, 1130, 1380)) * (1 - out(part(t, ACT, ACT + 50))) : both(part(t, 1290, 1420)) * (1 - inn(part(t, 1420, ACT), 2)), cover = kind === 'defender' ? both(part(t, 1080, 1230)) * (1 - both(part(t, 1290, 1420))) + .7 * both(part(t, 1700, 1860)) : 0, fly = Math.sin(t / 210) * 4 * k * wing;
            if (u > .03)
                suck(w, g, x, base - 4 - 14 * k * wing + fly, o, () => { g.globalAlpha = Math.min(1, u * 1.8); const z = mix(.28, 1, u); g.scale(z, z); angel(g, h, kind, t, wing * (1 - .25 * both(part(t, 1900, 2150))), draw1, cover); });
            out2(t > OPEN[0] + 120, () => { for (let i = 26; i--;)
                F.spark(x + rnd(-.4, .4) * s, base - s * .5, rnd(-90, 90), rnd(-330, -90), 'gold', { fall: -20, life: rnd(.4, .9) }); });
            const ty = base - 14 * k - h * .64 + fly;
            act(t >= ACT, () => { if (kind === 'avenger') {
                shove(S, { x: x + h * .3, y: ty }, { push: 8, far: 160, list: rest(w) });
                for (let i = 20; i--;)
                    F.spark(x + h * .4, ty, rnd(60, 380), rnd(-90, 90), 'gold', { life: rnd(.2, .5) });
            }
            else {
                shove(S, { x, y: base }, { push: 14, far: 220, list: rest(w) });
                dust(w, x + h * .2, base, h * .3, 14, 'rad');
                for (let i = 26; i--;) {
                    const a = rnd(0, TAU), V = rnd(80, 360);
                    F.spark(x + h * .3, base - h * .3, Math.cos(a) * V, Math.sin(a) * V, 'gold', { life: rnd(.3, .6) });
                }
            } });
            if (kind === 'avenger' && t >= ACT) {
                const f = part(t, ACT, ACT + 240);
                if (f < 1) {
                    const X = x + h * .4 + f * (w.view.w + 240), L = 90 * k;
                    line(g, [[X - L, ty], [X, ty]], [[8 * k, 'rgba(255, 206, 96, .45)'], [3.4 * k, '#fffbe8']]);
                    at(g, X, ty, 0, 1, 1, () => { poly(g, [[12 * k, 0], [-3 * k, -6 * k], [1 * k, 0], [-3 * k, 6 * k]], true); ink(g, '#ffffff', 1.3, '#a56a18'); });
                    for (let i = times(2.4); i--;)
                        F.spark(X - rnd(0, L), ty, rnd(-60, 60), rnd(-60, 60), 'gold', { life: .35 });
                }
            }
            if (o < 0 && wing > .5 && often(.18))
                F.dot('d', x + rnd(-.5, .5) * h, base - h * .6, rnd(-20, 20), rnd(10, 40), { c: ['#ffffff', '#ffe2a0'], r: rnd(1, 2) * k, life: .9, fall: 20 });
        } };
});
const tone = (w, p, keys) => { const A = keys[0][0], B = keys[keys.length - 1][0]; w.S.move(p.el, keys.map(([t, f]) => ({ filter: f, offset: (t - A) / (B - A) })), { delay: A, duration: B - A }); };
const DEAD = 'grayscale(1) brightness(.55)', WEAK = 'grayscale(.35) brightness(.85)';
export const raiseDead = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, p = foe(w, 140), LIE = [60, 320], RUB = [420, 860], SOUL = [820, 1660], SIT = [1720, 1980, 2200], END = 2860, r = 17 * k, dx = p.x < v.x ? 1 : -1, gy = Math.max(v.t + r * 1.4, p.t - 26 * k), in1 = once();
    const wx = p.x + dx * (p.w * .5 + 34 * k), way = road([[dx > 0 ? v.l + v.w + 40 : v.l - 40, v.t + v.h * .1], [wx + dx * 70 * k, Math.max(v.t + 30, p.t - 86 * k)], [wx, p.y - 6 * k], [wx + dx * 26 * k, p.y - 34 * k], [wx - dx * 6 * k, p.y - 10 * k], [p.x, p.y]]);
    const go1 = (t) => { const q = span(t, SOUL); return q < .45 ? .4 * out(q / .45, 1.5) : q < .72 ? .4 + .2 * both((q - .45) / .27) : q < .84 ? .6 + .2 * both((q - .72) / .12) : .8 + .2 * inn((q - .84) / .16, 1.6); };
    return { ms: END - 60, begin() {
            if (p !== me)
                go(w, me, 0, 420, (t) => ({ y: -4 * hump(t, 0, 400) }), 18);
            tone(w, p, [[LIE[0], 'none'], [LIE[1], DEAD], [SOUL[1], DEAD], [SOUL[1] + 160, 'brightness(1.5) sepia(.4)'], [SIT[1], WEAK], [END - 420, WEAK], [END - 70, 'none']]);
            go(w, p, LIE[0], END - 70, (t) => { const lie = both(span(t, LIE)), a = both(part(t, SIT[0], SIT[0] + 170)) * (1 - inn(part(t, SIT[0] + 170, SIT[1]), 1.6)) * .6, b = both(part(t, SIT[1] + 40, SIT[2] + 60)), up = Math.max(a, b), wob = Math.sin((t - SIT[2]) / 68) * hump(t, SIT[2], END - 100) ** .8; return { y: 9 * lie * (1 - up) + 2 * hump(t, SIT[1] - 20, SIT[1] + 90), r: dx * 5.5 * lie * (1 - up) + 2.6 * wob, x: 2.4 * wob, sx: 1 - .05 * lie * (1 - up), sy: 1 - .09 * lie * (1 - up) + .05 * hump(t, SOUL[1], SOUL[1] + 220) }; }, 110);
        }, step(t) {
            if (t >= END)
                return;
            const n = both(part(t, 40, 360)) * (1 - both(part(t, SIT[0], END - 200))), end = 1 - part(t, END - 420, END - 120);
            gloom(w, .42 * n);
            const cy = p.t + p.h + 2, cx = p.x - dx * (p.w * .5 - 16 * k), fire = part(t, 200, 320);
            if (fire > 0 && end > 0) {
                F.light(lo, cx, cy - 34 * k, 100 * k, .4 * fire * end, '255, 206, 120');
                g.save();
                g.globalAlpha = Math.min(1, fire * 2) * end;
                g.translate(cx, cy);
                candle(g, 27 * k, fire, Math.sin(t / 110) * .2 + 1.1 * hump(t, SOUL[0] + 250, SOUL[0] + 560) * -dx);
                g.restore();
            }
            const rub = span(t, RUB), show = out(part(t, 260, 400));
            if (show > 0 && rub < 1) {
                F.light(lo, p.x, gy, 70 * k, .5 * show, '190, 226, 255');
                at(g, p.x + Math.sin(t / 14) * 1.6 * (rub > 0 ? 1 : 0), gy - 14 * (1 - show), 0, 1, 1, () => { g.globalAlpha = show; g.beginPath(); g.rect(-r * 2, -r * 2, r * 4, r * 4 - rub * r * 3.1 * .9); g.clip(); diamond(g, r, .4); });
            }
            if (rub > 0 && rub < 1)
                for (let i = times(3); i--;)
                    F.dot('d', p.x + rnd(-1, 1) * r * (1 - rub * .6), gy + r * (1 - rub), rnd(-46, 46), rnd(20, 90), { c: ['#ffffff', '#a9dcff'], r: rnd(.8, 1.9) * k, life: rnd(.4, .7), fall: 260 });
            if (t > SOUL[0] && t < SOUL[1]) {
                const pts = ([]);
                for (let j = 13; j >= 0; j--) {
                    const [x, y] = way(go1(Math.max(SOUL[0], t - j * 16)));
                    pts.push([x, y + Math.sin(t / 120 - j * .3) * 3 * k]);
                }
                const [x, y] = pts[13];
                F.light(lo, x, y, 90 * k, .5, '190, 236, 255');
                wisp(g, pts, 11 * k * (1 - .5 * part(t, SOUL[1] - 110, SOUL[1])), .95);
                if (often(.4))
                    F.spark(x, y, rnd(-20, 20), rnd(-10, 40), 'ice', { life: .5, fall: 30 });
            }
            in1(t >= SOUL[1], () => { press(S, p.el, .3); for (let i = 34; i--;) {
                const a = rnd(0, TAU), V = rnd(60, 260);
                F.spark(p.x + Math.cos(a) * p.w * .4, p.y + Math.sin(a) * p.h * .4, Math.cos(a) * V, Math.sin(a) * V, i % 2 ? 'heal' : 'gold', { life: rnd(.3, .7), fall: 40 });
            } });
            const warm = hump(t, SOUL[1] - 20, SIT[1] + 200);
            if (warm > 0)
                F.light(lo, p.x, p.y, p.w * 1.1, .6 * warm, '255, 200, 140');
            if (t > SIT[0] && t < END - 300 && often(.14))
                F.puff('fog', p.x + dx * p.w * .3, p.t + 6, rnd(-10, 10), -26, 3 * k, 9 * k, .5, { a: .35 });
        } };
});
export const reincarnate = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, p = foe(w, 140), OIL = [90, 520], SOUL = [470, 800], SHUT = [720, 1040], FORM = [1060, 2010], OPEN = [2020, 2380], END = 2940, h = Math.max(p.h * 1.9, 128 * k), base = Math.min(v.t + v.h - 4, p.y + h * .52), sx = Math.sign(p.x - me.x) || 1, bud1 = once(), step1 = FORM[1] - FORM[0], jar = ([p.x - sx * (p.w * .5 + 2 * k), Math.max(v.t + 26 * k, p.t - 34 * k)]), out3 = once();
    return { ms: END - 60, begin() {
            tone(w, p, [[40, 'none'], [220, DEAD], [SHUT[0], DEAD], [SHUT[1], 'brightness(1.6) sepia(.6) hue-rotate(-40deg)'], [OPEN[0], 'brightness(1.6) sepia(.6) hue-rotate(60deg)'], [OPEN[1], 'brightness(1.3) hue-rotate(30deg)'], [END - 70, 'none']]);
            go(w, p, 40, END - 70, (t) => { const lie = both(part(t, 40, 240)) * (1 - both(part(t, SHUT[0], SHUT[1]))), pack = both(span(t, SHUT)) * (1 - out(part(t, OPEN[0] + 60, OPEN[1]), 1.6)), pop1 = Math.sin(part(t, OPEN[1] - 90, END - 80) * Math.PI * 2.5) * (1 - part(t, OPEN[1] - 90, END - 80)); return { y: 8 * lie - 6 * pop1, r: 4 * lie * sx, sx: 1 - .42 * pack + .07 * pop1, sy: 1 - .3 * pack - .06 * pop1 }; }, 110);
        }, step(t) {
            if (t >= END)
                return;
            const n = both(part(t, 40, 400)) * (1 - both(part(t, OPEN[0], OPEN[1])));
            gloom(w, .3 * n, '8, 18, 20');
            const jr = both(part(t, 30, 150)) * (1 - part(t, OIL[1], OIL[1] + 130)), tip = both(part(t, 120, 240)) * (1 - both(part(t, OIL[1] - 70, OIL[1] + 40)));
            if (jr > 0) {
                const [x, y] = jar;
                at(g, x, y, sx * tip * 1.25, sx, 1, () => { g.globalAlpha = jr; g.beginPath(); g.moveTo(-5 * k, -15 * k); g.lineTo(5 * k, -15 * k); g.quadraticCurveTo(4 * k, -8 * k, 11 * k, -2 * k); g.quadraticCurveTo(12 * k, 9 * k, 4 * k, 13 * k); g.lineTo(-4 * k, 13 * k); g.quadraticCurveTo(-12 * k, 9 * k, -11 * k, -2 * k); g.quadraticCurveTo(-4 * k, -8 * k, -5 * k, -15 * k); g.closePath(); ink(g, wash(g, -10 * k, 0, 12 * k, 0, ['#e6c48a', '#a86c3a', '#5c321a']), 1.6); g.fillStyle = '#6fae5a'; g.fillRect(-10 * k, -1 * k, 20 * k, 3 * k); });
                if (tip > .6) {
                    const mx = x + sx * 15 * k, my = y - 5 * k;
                    line(g, [[mx, my], [mx + sx * 5 * k, my + 12 * k], [mx + sx * 7 * k, p.y]], [[5.4 * k, 'rgba(120, 90, 20, .55)'], [3.4 * k, '#e2c24e'], [1.2 * k, '#fff6c0']]);
                    for (let i = times(1); i--;)
                        F.spark(mx + sx * 7 * k, p.y, rnd(-90, 90), rnd(-80, -10), 'gold', { life: .35 });
                }
            }
            const oil = both(part(t, OIL[0] + 100, OIL[1])) * (1 - part(t, SHUT[1] - 100, SHUT[1]));
            if (oil > 0) {
                const r = p.w * 1.3 * oil, x0 = p.l + (sx > 0 ? 12 : p.w - 12) * k;
                at(g, p.x, p.y + 8, .07 * sx, 1, 1, () => {
                    g.beginPath();
                    g.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 10);
                    g.clip();
                    const m = g.createRadialGradient(x0 - p.x, -p.h * .3, 0, x0 - p.x, -p.h * .3, r);
                    m.addColorStop(0, 'rgba(236, 190, 84, .5)');
                    m.addColorStop(.72, 'rgba(206, 150, 50, .34)');
                    m.addColorStop(.94, 'rgba(255, 226, 140, .42)');
                    m.addColorStop(1, 'rgba(206, 150, 50, 0)');
                    g.fillStyle = m;
                    g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                    g.globalAlpha = .7 * oil;
                    g.beginPath();
                    g.roundRect(-p.w / 2 + 3, -p.h / 2 + 3, p.w - 6, p.h - 6, 8);
                    g.strokeStyle = wash(g, 0, -p.h / 2, 0, p.h * .1, ['rgba(255, 246, 200, .95)', 'rgba(255, 246, 200, 0)']);
                    g.lineWidth = 2;
                    g.stroke();
                });
            }
            const f = span(t, SOUL);
            if (f > 0 && f < 1) {
                const y = mix(v.t - 20, p.y, inn(f, 1.3)), x = p.x + Math.sin(f * 7) * 26 * k * (1 - f);
                F.light(g, x, y, 40 * k, .9, '190, 255, 214');
                g.beginPath();
                g.arc(x, y, 7 * k, 0, TAU);
                ink(g, '#f4fff6', 1.2, '#5cae7e');
                for (let i = times(1); i--;)
                    F.spark(x, y, rnd(-20, 20), rnd(-60, 0), 'leaf', { life: .5 });
            }
            const grow = out(part(t, SHUT[0] - 260, SHUT[0] + 60), 1.5), open = mix(1, 0, both(span(t, SHUT))) + both(span(t, OPEN)), fade = 1 - part(t, END - 330, END - 90);
            if (grow > 0 && fade > 0) {
                const beat = 1 + .02 * Math.sin(t / 50) * (open < .05 ? 1 : 0) + .03 * hump(t, OPEN[0] - 120, OPEN[0] + 60), draw = (front) => at(g, p.x, base + 26 * k * (1 - fade), 0, grow * beat, grow * beat, () => { g.globalAlpha = fade; bud(g, h, Math.min(1, open), front); });
                if (open > .6)
                    behind(w, g, p, {}, () => draw(false));
                else
                    draw(false);
                draw(true);
                if (t > FORM[0] - 120 && t < OPEN[0] + 60) {
                    const i = Math.max(0, Math.min(4, Math.floor(span(t, FORM) * 5))), z = (t - FORM[0]) % (step1 / 5) / (step1 / 5), a = part(t, FORM[0] - 120, FORM[0]) * (1 - part(t, OPEN[0] - 40, OPEN[0] + 60));
                    F.light(g, p.x, base - h * .48, h * .5, .75 * a, '255, 250, 214');
                    at(g, p.x, base - h * .2, 0, .82 + .18 * Math.min(1, z * 4), 1 + .12 * hump(z, 0, .35), () => { g.globalAlpha = a * (i === 4 ? 1 : 1 - part(z, .84, 1)) * Math.min(1, z * 6 + (i ? 0 : 1)); g.fillStyle = g.strokeStyle = '#4c1f46'; folk(g, i, h * .56); });
                }
            }
            bud1(t >= SHUT[1], () => { shove(S, p, { push: 5, far: 120, list: rest(w, p) }); });
            out3(t >= OPEN[0] + 80, () => { shove(S, p, { push: 9, far: 160, list: rest(w, p) }); for (let i = 26; i--;) {
                const a = rnd(-Math.PI, 0);
                F.dot('d', p.x, p.y, Math.cos(a) * rnd(60, 260), Math.sin(a) * rnd(60, 260), { c: i % 3 ? ['#ffc4e0', '#d8679c'] : ['#c8f0a0', '#6aa04a'], r: rnd(1.6, 3.4) * k, life: rnd(.5, 1), fall: 220 });
            } });
            if (t > OPEN[0])
                F.light(lo, p.x, p.y, p.w * 1.2, .55 * hump(t, OPEN[0], END - 100), '255, 224, 190');
        } };
});
