// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/fate.js
import { stage, clamp, part, mix, inn, out, both, rnd, RAMP, shove, press, warm, seen, tiles, oldParts, holdParts } from './kit.js';
import { starOf } from './form.js';
import { SKY, spark } from './sky.js';
import { mote } from './magic.js';
import { OWN, arc, barOf, began, dusk, inside, spot, spotIn, trace, used } from './pen.js';
const NOW = '.ft-now';
const dieOf = (app, v) => { const b = barOf(app, '.ow-d20'), n = [...((b === null || b === void 0 ? void 0 : b.querySelectorAll('.ow-d20')) || [])].find((x) => { var _a; return ((_a = x.querySelector('text')) === null || _a === void 0 ? void 0 : _a.textContent) === String(v); }); return b && n ? { bar: b, n: (n), at: inside(b, n) } : null; };
const waitsFor = (h) => { var _a, _b, _c; return (_c = (_b = (((_a = h.state) === null || _a === void 0 ? void 0 : _a.act) || []).find((x) => x.id === 'portent-self')) === null || _b === void 0 ? void 0 : _b.opts) === null || _c === void 0 ? void 0 : _c.v; };
const omenBar = (app) => barOf(app, '.ow-dice') || seen(app, '.ps-bar.is-soul');
const omenWas = (app, v) => { const d = dieOf(app, v); return { parts: oldParts(app, OWN), at: (d === null || d === void 0 ? void 0 : d.at) || null, pen: d ? trace(d.n) : null }; };
function ghosts(S, pen, way, n, alpha) {
    for (let i = 0; i <= n; i++) {
        const a = alpha(i);
        if (a <= .01)
            continue;
        const p = way(i / n);
        pen.draw(S.g, p.x, p.y, p.w, { a: p.a, alpha: a, rim: false, each: (x) => (x.txt ? { alpha: 1 } : { fill: 'rgba(150, 130, 220, .16)', stroke: '#d9c8ff' }) });
    }
}
export const omenMine = {
    id: 'fate.mine',
    when: ({ a, b, app }) => { const v = waitsFor(b.hero); return v && v !== waitsFor(a.hero) && omenBar(app) ? { v } : null; },
    pre: ({ app }, { v }) => omenWas(app, v),
    post: ({ app }, _d, was) => {
        const bar = omenBar(app);
        if (!was.pen || !bar)
            return null;
        const h = holdParts(app, was.parts, OWN);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, a = spotIn(S, bar, was.at), now = seen(app, NOW), z = spot(S, now, S.w * .7, 130), end = { x: z.l + z.w - 34, y: z.y };
                const N = 5, SEE = 470, FLY = 560, LAND = SEE + FLY, SINK = LAND + 300;
                const way = (q) => { const p = arc(a, end, q, 40); return { x: p.x + Math.sin(q * Math.PI) * -96, y: p.y, w: mix(a.w, 40, q) + Math.sin(q * Math.PI) * 30, a: (1 - q) * -6.283 }; };
                let left = false, land = false;
                S.run((t) => {
                    var _a;
                    const f = part(t, SEE, LAND), q = both(f) * .55 + f * .45;
                    dusk(S, .42 * part(t, 0, 220) * (1 - part(t, LAND, SINK)));
                    ghosts(S, was.pen, way, N, (i) => .5 * part(t, (N - i) * 62, (N - i) * 62 + 130) * (i / N < q - .02 || t >= LAND ? 0 : 1));
                    if (t < SEE + 20 && t > 60)
                        S.light(end.x, end.y, 60, .3 * part(t, 60, 200), '196, 176, 255');
                    if (t >= SEE && !left) {
                        left = true;
                        (_a = h.list.find((x) => x.n === bar)) === null || _a === void 0 ? void 0 : _a.turn();
                        press(S, bar, .35);
                    }
                    if (t >= SEE && t < LAND) {
                        const p = way(q);
                        S.light(p.x, p.y, p.w * 1.1, .3, '196, 176, 255');
                        was.pen.draw(g, p.x, p.y, p.w, { a: p.a });
                    }
                    if (t >= LAND) {
                        if (!land) {
                            land = true;
                            h.drop();
                            press(S, now, .5);
                            warm(S, now);
                            shove(S, end, { push: 10, far: 170, skip: (n) => n === now });
                            for (let i = 0; i < 18; i++) {
                                const b = rnd(0, 6.28), v = rnd(60, 230);
                                S.crumb(end.x, end.y, Math.cos(b) * v, Math.sin(b) * v - 40, { ramp: [[.3, '#ffffff'], [.7, '#d9c8ff'], [1, '#8f78cf']], r: rnd(.5, 1.4), life: rnd(.25, .5) });
                            }
                        }
                        const s = inn(part(t, LAND + 90, SINK), 1.6);
                        if (s < 1)
                            was.pen.draw(g, end.x, end.y, mix(40, 14, s), { alpha: 1 - s });
                    }
                    return t < SINK + 60;
                });
            } };
    },
};
export const omenYours = {
    id: 'fate.yours',
    when: (n) => { var _a; const c = used(n, /^portent$/); return ((_a = c === null || c === void 0 ? void 0 : c.opts) === null || _a === void 0 ? void 0 : _a.v) && omenBar(n.app) ? { v: c.opts.v } : null; },
    pre: ({ app }, { v }) => omenWas(app, v),
    post: ({ app }, _d, was) => {
        const bar = omenBar(app);
        if (!was.pen || !bar)
            return null;
        const h = holdParts(app, was.parts, OWN);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, a = spotIn(S, bar, was.at), hit = { x: S.w * .52, y: Math.max(150, a.y - 190) }, away = { x: S.w + 90, y: hit.y - 130 };
                const N = 6, SEE = 430, UP = 380, HIT = SEE + UP, GONE = HIT + 330;
                const way = (q) => {
                    if (q < .5) {
                        const u = q * 2, p = arc(a, hit, u, 60);
                        return { ...p, x: p.x - Math.sin(u * Math.PI) * 70, w: mix(a.w, 58, u), a: u * 5.5 };
                    }
                    const u = (q - .5) * 2, p = arc(hit, away, u, 66);
                    return { ...p, w: mix(62, 78, u), a: 5.5 + u * 6 };
                };
                let left = false, bump = false;
                S.run((t) => {
                    const q = t < HIT ? .5 * part(t, SEE, HIT) ** 1.15 : .5 + .5 * part(t, HIT, GONE);
                    dusk(S, .42 * part(t, 0, 220) * (1 - part(t, HIT, GONE)));
                    ghosts(S, was.pen, way, N, (i) => .48 * part(t, (N - i) * 50, (N - i) * 50 + 120) * (i / N < q - .02 ? 0 : 1));
                    if (t < SEE)
                        return true;
                    if (!left) {
                        left = true;
                        h.drop();
                        press(S, bar, .35);
                    }
                    if (t < GONE) {
                        const p = way(q);
                        S.light(p.x, p.y, p.w, .25, '196, 176, 255');
                        was.pen.draw(g, p.x, p.y, p.w, { a: p.a, ...(t > HIT && t < HIT + 50 ? { sx: 1.14, sy: .84 } : {}) });
                    }
                    if (t >= HIT && !bump) {
                        bump = true;
                        shove(S, hit, { push: 13, far: 170 });
                        for (let i = 0; i < 16; i++) {
                            const b = rnd(-3, -.2), v = rnd(70, 240);
                            S.crumb(hit.x, hit.y + 24, Math.cos(b) * v, Math.sin(b) * v, { ramp: [[.3, '#ffffff'], [.7, '#d9c8ff'], [1, '#8f78cf']], r: rnd(.5, 1.4), life: rnd(.25, .5) });
                        }
                    }
                    return t < GONE + 60;
                });
            } };
    },
};
export const omenBack = {
    id: 'fate.back',
    when: ({ a, b, cmds }) => { var _a, _b; const v = waitsFor(a.hero); return v && !waitsFor(b.hero) && cmds.some((c) => c.t === 'act.end') && (((_b = (_a = b.hero.state) === null || _a === void 0 ? void 0 : _a.dice) === null || _b === void 0 ? void 0 : _b.portent) || []).includes(v) ? { v } : null; },
    pre: ({ app }) => ({ parts: oldParts(app, OWN) }),
    post: ({ app }, { v }, was) => {
        const d = dieOf(app, v);
        if (!d)
            return null;
        const { bar, at } = d, pen = trace(d.n), h = holdParts(app, was.parts, OWN);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, now = seen(app, NOW), z = spot(S, now, S.w * .7, 130), a = { x: z.l + z.w - 34, y: z.y }, b = spotIn(S, bar, at);
                const OUT = 170, HIT = 760, way = (q) => { const p = arc(a, b, q, 90); return { x: p.x - Math.sin(q * Math.PI) * 46, y: p.y, w: mix(40, b.w, q) + Math.sin(q * Math.PI) * 60, a: q * 6.283 }; };
                let hit = false;
                S.when(20, () => press(S, now, -.5));
                S.when(OUT, () => { for (const x of h.list)
                    if (x.n !== bar)
                        x.turn(); });
                S.run((t) => {
                    const q = both(part(t, OUT, HIT));
                    if (t < HIT) {
                        for (let i = 6; i > 0; i--) {
                            const u = q - i * .055;
                            if (u > 0) {
                                const p = way(u);
                                pen.draw(g, p.x, p.y, p.w, { a: p.a, alpha: .34 * (1 - i / 7), rim: false });
                            }
                        }
                        const p = way(q);
                        pen.draw(g, p.x, p.y, p.w * mix(.3, 1, out(part(t, 0, OUT))), { a: p.a });
                    }
                    else if (!hit) {
                        hit = true;
                        h.drop();
                        press(S, bar, .5);
                        shove(S, b, { push: 6, far: 110, skip: (n) => n === bar });
                        for (let i = 0; i < 9; i++)
                            S.crumb(b.x, b.y, rnd(-130, 130), rnd(-170, -30), { ramp: [[.4, '#ffffff'], [1, '#a893e0']], r: rnd(.4, 1.1), life: rnd(.2, .4) });
                    }
                    return t < HIT + 60;
                });
            } };
    },
};
const PHASE = { new: 0, crescent: .34, full: 1 };
const phaseOf = (h) => { var _a, _b; return ((_b = (_a = h.state) === null || _a === void 0 ? void 0 : _a.modes) === null || _b === void 0 ? void 0 : _b['lunar-phase']) || ''; };
const lit = (f) => { const x = ((f % 2) + 2) % 2; return x > 1 ? 2 - x : x; };
const PITS = [[-.36, -.3, .2], [.34, .3, .26], [.28, -.46, .12], [-.1, .42, .13], [-.52, .2, .1], [.05, -.06, .09]];
function moon(g, x, y, r, f) {
    const p = ((f % 2) + 2) % 2, k = lit(f), side = p > 1 ? -1 : 1;
    g.save();
    g.translate(x, y);
    g.beginPath();
    g.arc(0, 0, r, 0, 6.2832);
    g.fillStyle = '#1b2036';
    g.fill();
    g.strokeStyle = k < .1 ? 'rgba(170, 184, 226, .75)' : 'rgba(109, 123, 163, .8)';
    g.lineWidth = Math.max(1, r * .05);
    g.stroke();
    if (k > .01) {
        const c = Math.cos(Math.PI * k);
        g.scale(side, 1);
        g.beginPath();
        g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2);
        g.ellipse(0, 0, Math.max(.01, Math.abs(c) * r), r, 0, Math.PI / 2, -Math.PI / 2, c > 0);
        g.closePath();
        const l = g.createRadialGradient(r * .4, -r * .2, r * .1, 0, 0, r * 1.1);
        l.addColorStop(0, '#ffffff');
        l.addColorStop(.6, '#eef0f6');
        l.addColorStop(1, '#cdd3e6');
        g.fillStyle = l;
        g.fill();
        g.clip();
        g.scale(side, 1);
        g.fillStyle = 'rgba(178, 186, 208, .75)';
        for (const [a, b, w] of PITS) {
            g.beginPath();
            g.arc(a * r, b * r, w * r, 0, 6.29);
            g.fill();
        }
    }
    g.restore();
}
export const moonTurn = {
    id: 'fate.moon',
    when: ({ a, b }) => { var _a, _b, _c, _e; const x = phaseOf(a.hero), y = phaseOf(b.hero); return y && x !== y && y in PHASE ? { x, y, paid: (((_b = (_a = b.hero.state) === null || _a === void 0 ? void 0 : _a.res) === null || _b === void 0 ? void 0 : _b['sorcery-points']) || 0) > (((_e = (_c = a.hero.state) === null || _c === void 0 ? void 0 : _c.res) === null || _e === void 0 ? void 0 : _e['sorcery-points']) || 0) } : null; },
    pre: ({ app }) => oldParts(app, OWN),
    post: ({ app }, { x, y, paid }, was) => {
        const line = seen(app, '.ps-bar.is-moon'), bar = line || ([...app.querySelectorAll('.mg-layer .ft-card[data-act="lunar-empowerment-light"]')]).find((n) => n.getClientRects().length), at = line ? inside(line, line.querySelector('.ow-moon')) : bar && { dx: bar.offsetWidth / 2, dy: -6, w: 44, h: 44 };
        if (!bar || !at)
            return null;
        const h = holdParts(app, was, OWN), pic = () => (bar.querySelector('.ow-moon'));
        return { drop: h.drop, go: () => {
                var _a;
                const S = stage(app, { end: h.drop }), g = S.g, a = spotIn(S, bar, at), big = { x: S.w / 2, y: Math.min(S.h * .4, a.y - 130) }, R = Math.min(74, S.w * .19);
                const f0 = (_a = PHASE[x]) !== null && _a !== void 0 ? _a : 0, f1 = PHASE[y] > f0 ? PHASE[y] : PHASE[y] + 2;
                const GO = paid ? 230 : 40, RISE = GO + 380, FULL = RISE + 420 + 160 * (f1 - f0), HANG = FULL + 200, SIT = HANG + 340;
                const from = spot(S, seen(app, '.ft-card[data-act="slot-to-points"]'), a.x, a.y + 90);
                const show = S.hide(pic());
                let hit = false, push = !paid;
                for (const n of tiles(app)) {
                    const p = S.at(n), dx = big.x - p.x, dy = big.y - p.y, d = Math.hypot(dx, dy) || 1, k = 11 * Math.exp(-Math.max(0, d - R) / 260) * (.45 + .55 * lit(f1)), T = SIT - GO + 120, to = `translate(${(dx / d * k).toFixed(1)}px, ${(dy / d * k).toFixed(1)}px)`;
                    S.move(n, [{ transform: 'none' }, { transform: to, offset: .42, easing: 'ease-in-out' }, { transform: to, offset: (HANG - GO) / T, easing: 'ease-in-out' }, { transform: 'none' }], { duration: T, delay: GO, easing: 'ease-in-out' });
                }
                S.run((t) => {
                    const up = both(part(t, GO, RISE)), dn = inn(part(t, HANG, SIT), 1.7), e = up * (1 - dn);
                    const f = mix(f0, f1, both(part(t, RISE - 60, FULL))), k = lit(f), p = { x: mix(a.x, big.x, e), y: mix(a.y, big.y, e) }, r = mix(a.w * .375, R, e);
                    if (e > 0) {
                        dusk(S, (.74 - .3 * k) * e, '8, 10, 28');
                        S.light(p.x, p.y, 90 + 330 * k * e, (.12 + .42 * k) * e, '206, 220, 255');
                    }
                    if (paid && t < GO) {
                        const q = inn(part(t, 0, GO), 1.4), m = arc(from, a, q, 26);
                        mote(g, m.x, m.y, 9, t / 60);
                    }
                    else if (!push) {
                        push = true;
                        for (let i = 0; i < 12; i++)
                            S.crumb(a.x, a.y + 8, rnd(-120, 120), rnd(20, 150), { ramp: RAMP.pink, r: rnd(.4, 1.2), life: rnd(.2, .45) });
                    }
                    if (t < SIT)
                        moon(g, p.x, p.y, r, f);
                    else if (!hit) {
                        hit = true;
                        h.drop();
                        show();
                        S.hide(null);
                        press(S, bar, .4);
                        warm(S, bar);
                        shove(S, a, { push: 8, far: 130, skip: (n) => n === bar });
                        for (let i = 0; i < 14; i++) {
                            const b = rnd(-3, -.1), v = rnd(50, 190);
                            S.crumb(a.x, a.y, Math.cos(b) * v, Math.sin(b) * v, { ramp: RAMP.ice, r: rnd(.4, 1.2), life: rnd(.25, .5) });
                        }
                    }
                    return t < SIT + 60;
                });
            } };
    },
};
export const moonLight = {
    id: 'fate.light',
    when: (n) => began(n, /^lunar-empowerment-light$/),
    pre: ({ app }) => oldParts(app, OWN),
    post: ({ app }, _d, was) => {
        const line = seen(app, '.ps-bar.is-moon'), bar = line || ([...app.querySelectorAll('.mg-layer .ft-card[data-act="lunar-empowerment-light"]')]).find((n) => n.getClientRects().length), at = line ? inside(line, line.querySelector('.ow-moon')) : bar && { dx: bar.offsetWidth / 2, dy: -6, w: 44, h: 44 };
        if (!bar || !at)
            return null;
        const h = holdParts(app, was, OWN);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, c = spotIn(S, bar, at), now = seen(app, NOW) || bar, z = spot(S, now, S.w * .7, 130), far = Math.hypot(S.w, S.h);
                const boxes = tiles(app).filter((n) => n !== bar && n.matches('.ft-card, .ft-now, .ft-basic, .ft-start, .ft-slotbar')).map((n) => S.at(n)), DARK = 200, WIDE = 820, HOLD = 1080, SINK = 1420;
                let got = false;
                S.run((t) => {
                    const dark = both(part(t, 0, DARK)) * (1 - part(t, HOLD, SINK)), wide = out(part(t, DARK, WIDE), 1.8), in2 = both(part(t, HOLD, SINK)), R = far * wide, on = 1 - in2;
                    if (dark > .01) {
                        dusk(S, .8 * dark, '6, 8, 24');
                        if (R > 4) {
                            const m = g.createRadialGradient(c.x, c.y, 0, c.x, c.y, R);
                            m.addColorStop(0, 'rgba(0, 0, 0, 1)');
                            m.addColorStop(.75, 'rgba(0, 0, 0, .78)');
                            m.addColorStop(1, 'rgba(0, 0, 0, 0)');
                            g.globalCompositeOperation = 'destination-out';
                            g.fillStyle = m;
                            g.fillRect(0, 0, S.w, S.h);
                            g.globalCompositeOperation = 'source-over';
                        }
                    }
                    if (wide > 0 && on > .01) {
                        S.light(c.x, c.y, Math.max(60, R * .8), .3 * on, '214, 226, 255');
                        for (const b of boxes) {
                            const dx = b.x - c.x, dy = b.y - c.y, d = Math.hypot(dx, dy) || 1, a = part(R - d, 0, 90) * on;
                            if (a <= .02)
                                continue;
                            const L = Math.min(26, 8 + d * .05), sx = dx / d * L, sy = dy / d * L;
                            g.save();
                            g.beginPath();
                            g.rect(0, 0, S.w, S.h);
                            g.roundRect(b.l, b.t, b.w, b.h, 8);
                            g.clip('evenodd');
                            g.fillStyle = `rgba(4, 5, 16, ${(.17 * a).toFixed(3)})`;
                            for (let i = 1; i <= 4; i++) {
                                g.beginPath();
                                g.roundRect(b.l + sx * i / 4, b.t + sy * i / 4, b.w, b.h, 8);
                                g.fill();
                            }
                            g.restore();
                            g.save();
                            g.beginPath();
                            g.roundRect(b.l + .7, b.t + .7, b.w - 1.4, b.h - 1.4, 7);
                            const l = g.createLinearGradient(b.x - dx / d * b.h, b.y - dy / d * b.h, b.x, b.y);
                            l.addColorStop(0, `rgba(240, 246, 255, ${(.95 * a).toFixed(3)})`);
                            l.addColorStop(1, 'rgba(240, 246, 255, 0)');
                            g.strokeStyle = l;
                            g.lineWidth = 1.8;
                            g.stroke();
                            g.restore();
                        }
                    }
                    moon(g, c.x, c.y, c.w * .375 * (1 + .5 * both(part(t, 40, DARK + 80)) * on), 1);
                    if (in2 > 0 && in2 < 1) {
                        const p = arc(c, z, in2, 40);
                        S.light(p.x, p.y, 80 * (1 - in2 * .5), .75, '226, 236, 255');
                        for (let i = 0; i < 2; i++)
                            S.crumb(p.x + rnd(-14, 14), p.y + rnd(-14, 14), rnd(-30, 30), rnd(-20, 40), { ramp: RAMP.ice, fall: 80, r: rnd(.5, 1.5), len: .004, life: rnd(.25, .5) });
                    }
                    if (t >= SINK && !got) {
                        got = true;
                        h.drop();
                        press(S, now, .4);
                        warm(S, now);
                    }
                    return t < SINK + 60;
                });
            } };
    },
};
function sky(S, at, n, lines, line, k, star = () => 1) {
    const g = S.g;
    g.lineCap = 'round';
    for (const [w, col] of ([[5, 'rgba(160, 196, 255, .22)'], [1.5, 'rgba(236, 243, 255, .95)']])) {
        g.strokeStyle = col;
        g.lineWidth = Math.max(.9, w * k);
        g.beginPath();
        lines.forEach(([a, b], i) => { const q = line(i); if (q <= 0)
            return; const A = at(a), B = at(b); g.moveTo(A.x, A.y); g.lineTo(mix(A.x, B.x, q), mix(A.y, B.y, q)); });
        g.stroke();
    }
    for (let i = 0; i < n; i++) {
        const a = star(i);
        if (a <= 0)
            continue;
        const p = at(i), r = (7 + (i * 7 % 5)) * k * a;
        S.light(p.x, p.y, r * 3.4, .4 * a, '190, 212, 255');
        g.fillStyle = '#f7f9ff';
        spark(g, p.x, p.y, r);
    }
}
const portrait = (S) => { const n = seen(S.app, '.ch-pic'); return { n, p: spot(S, n, 74, 54) }; };
export const starSwap = {
    id: 'fate.swap', look: true,
    when: ({ a, b }) => { const x = starOf(a), y = starOf(b); return x && y && x !== y && SKY[x] && SKY[y] ? { x, y } : null; },
    pre: ({ app }) => oldParts(app, OWN),
    post: ({ app }, { x, y }, was) => {
        const h = holdParts(app, was, OWN);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), { n: pic, p: to } = portrait(S), size = Math.min(S.w * .8, S.h * .5), c = { x: S.w / 2, y: S.h * .46 }, A = SKY[x], B = SKY[y];
                const free = B.p.map((_, i) => i), go = A.p.map((p) => { if (!free.length)
                    return -1; free.sort((i, j) => Math.hypot(B.p[i][0] - p[0], B.p[i][1] - p[1]) - Math.hypot(B.p[j][0] - p[0], B.p[j][1] - p[1])); return (free.shift()); });
                const stars = B.p.map((b, i) => { const k = go.indexOf(i), a = k >= 0 ? A.p[k] : A.p.reduce((m, q) => (Math.hypot(q[0] - b[0], q[1] - b[1]) < Math.hypot(m[0] - b[0], m[1] - b[1]) ? q : m)); return { a, b, d: rnd(0, 120) }; });
                const OUT = 340, TEAR = 460, MOVE = 980, TIE = 1240, HANG = 1360, SIT = 1700;
                let torn = false, sat = false;
                S.run((t) => {
                    const e = both(part(t, 0, OUT)) * (1 - inn(part(t, HANG, SIT), 1.8)), k = mix(Math.min(to.w, to.h) * .72 / size, 1, e), o = { x: mix(to.x, c.x, e), y: mix(to.y, c.y, e) };
                    const P = (p) => ({ x: o.x + (p[0] / 100 - .5) * size * k, y: o.y + (p[1] / 100 - .5) * size * k });
                    dusk(S, .74 * e, '9, 11, 36');
                    const w = mix(.45, 1, e);
                    if (t < TEAR)
                        sky(S, (i) => P(A.p[i]), A.p.length, A.l, () => 1, w);
                    else if (t < SIT) {
                        if (!torn) {
                            torn = true;
                            for (const [i, j] of A.l) {
                                const u = P(A.p[i]), v = P(A.p[j]), m = { x: (u.x + v.x) / 2, y: (u.y + v.y) / 2 };
                                for (let z = 0; z < 3; z++)
                                    S.crumb(m.x, m.y, rnd(-110, 110), rnd(-110, 110), { ramp: RAMP.ice, fall: 160, r: rnd(.4, 1.1), life: rnd(.25, .5) });
                            }
                        }
                        const at = (i) => { const s = stars[i], q = both(part(t, TEAR + s.d, MOVE - 120 + s.d)), dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], bow = Math.sin(q * Math.PI) * .22; return P([mix(s.a[0], s.b[0], q) - dy * bow, mix(s.a[1], s.b[1], q) + dx * bow]); };
                        const back = 1 - out(part(t, TEAR, TEAR + 150));
                        if (back > 0) {
                            S.g.strokeStyle = 'rgba(236, 243, 255, .8)';
                            S.g.lineWidth = 1.4;
                            S.g.beginPath();
                            for (const [i, j] of A.l)
                                for (const [m, n] of [[i, j], [j, i]]) {
                                    const u = P(A.p[m]), v = P(A.p[n]);
                                    S.g.moveTo(u.x, u.y);
                                    S.g.lineTo(mix(u.x, v.x, back * .46), mix(u.y, v.y, back * .46));
                                }
                            S.g.stroke();
                        }
                        const each = (TIE - MOVE) / B.l.length;
                        sky(S, at, B.p.length, B.l, (i) => part(t, MOVE + each * i, MOVE + each * (i + 1.6)), w * (1 + .16 * Math.sin(part(t, TIE, HANG) * Math.PI)));
                    }
                    else if (!sat) {
                        sat = true;
                        h.drop();
                        press(S, pic, .7);
                        shove(S, to, { push: 6, far: 110, skip: (n) => n === pic });
                        warm(S, seen(app, '.ps-bar.is-star'));
                    }
                    if (t >= SIT)
                        S.light(to.x, to.y, 70, .5 * (1 - part(t, SIT, SIT + 300)), '196, 216, 255');
                    return t < SIT + 300;
                });
            } };
    },
};
export const starsOff = {
    id: 'fate.fall', look: true,
    when: ({ a, b }) => { const x = starOf(a); return x && !starOf(b) && SKY[x] ? { x } : null; },
    pre: ({ app }) => oldParts(app, OWN),
    post: ({ app }, { x }, was) => {
        const h = holdParts(app, was, OWN);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, { p: to } = portrait(S), size = Math.min(S.w * .8, S.h * .5), c = { x: S.w / 2, y: S.h * .42 }, A = SKY[x], n = A.l.length;
                const OUT = 340, DIM = 400, DARK = 760, FALL = 640;
                const f = A.p.map((_, i) => ({ go: FALL + i * 36 + rnd(0, 60), vx: rnd(-150, -50), land: false }));
                let calm = false;
                S.run((t) => {
                    const e = both(part(t, 0, OUT)), k = mix(Math.min(to.w, to.h) * .72 / size, 1, e), o = { x: mix(to.x, c.x, e), y: mix(to.y, c.y, e) }, dawn = both(part(t, 1080, 1560));
                    const P = (p) => ({ x: o.x + (p[0] / 100 - .5) * size * k, y: o.y + (p[1] / 100 - .5) * size * k });
                    const night = .74 * e;
                    if (night > 0 && dawn < 1) {
                        const l = g.createLinearGradient(0, S.h * (1.25 - 1.5 * dawn), 0, S.h * (1 - 1.5 * dawn));
                        l.addColorStop(0, 'rgba(9, 11, 36, 0)');
                        l.addColorStop(1, `rgba(9, 11, 36, ${night.toFixed(3)})`);
                        g.fillStyle = l;
                        g.fillRect(0, 0, S.w, S.h);
                    }
                    if (t > DIM && !calm) {
                        calm = true;
                        h.drop();
                    }
                    const each = (DARK - DIM) / n, shake = part(t, DIM, FALL) * 1.6;
                    sky(S, (i) => { const p = P(A.p[i]); return { x: p.x + Math.sin(t / 19 + i) * shake, y: p.y + Math.cos(t / 23 + i * 2) * shake }; }, A.p.length, A.l, (i) => (t < DIM + each * i ? 1 : 0), mix(.45, 1, e), (i) => (t < f[i].go ? 1 : 0));
                    A.p.forEach((q, i) => {
                        const s = (t - f[i].go) / 1000;
                        if (s < 0 || f[i].land)
                            return;
                        const p = P(q), X = p.x + f[i].vx * s, Y = p.y + 40 * s + 1500 * s * s, vy = 40 + 3000 * s, L = Math.min(.05, s);
                        if (Y > S.h - 70) {
                            f[i].land = true;
                            for (let z = 0; z < 5; z++)
                                S.crumb(X, S.h - 72, rnd(-110, 110), rnd(-200, -50), { ramp: RAMP.ice, r: rnd(.4, 1.2), life: rnd(.2, .45) });
                            return;
                        }
                        const l = g.createLinearGradient(X, Y, X - f[i].vx * L, Y - vy * L);
                        l.addColorStop(0, 'rgba(240, 246, 255, .95)');
                        l.addColorStop(1, 'rgba(160, 196, 255, 0)');
                        g.strokeStyle = l;
                        g.lineWidth = 2.4;
                        g.beginPath();
                        g.moveTo(X, Y);
                        g.lineTo(X - f[i].vx * L, Y - vy * L);
                        g.stroke();
                        g.fillStyle = '#fff';
                        spark(g, X, Y, 6);
                    });
                    return t < 1560;
                });
            } };
    },
};
export const omenSky = {
    id: 'fate.sign',
    when: ({ a, b, cmds }) => { var _a, _b, _c, _e; const y = (_b = (_a = b.hero.state) === null || _a === void 0 ? void 0 : _a.modes) === null || _b === void 0 ? void 0 : _b['cosmic-omen'], x = (_e = (_c = a.hero.state) === null || _c === void 0 ? void 0 : _c.modes) === null || _e === void 0 ? void 0 : _e['cosmic-omen']; return y && (x !== y || cmds.some((c) => c.t === 'mode.set' && c.mode === 'cosmic-omen')) ? { good: y === 'weal' } : null; },
    pre: ({ app }) => oldParts(app, OWN),
    post: ({ app }, { good }, was) => {
        const bar = seen(app, '.ps-bar.is-star'), at = inside(bar, bar === null || bar === void 0 ? void 0 : bar.querySelector('svg'));
        if (!bar)
            return null;
        const h = holdParts(app, was, OWN);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, c = spotIn(S, bar, at), dots = Array.from({ length: 26 }, () => ({ x: rnd(0, S.w), y: rnd(0, S.h * .8), r: rnd(.6, 1.7) }));
                const night = (a, rgb) => { dusk(S, .66 * a, rgb); g.fillStyle = `rgba(226, 234, 255, ${(.8 * a).toFixed(3)})`; for (const d of dots) {
                    g.beginPath();
                    g.arc(d.x, d.y, d.r, 0, 6.29);
                    g.fill();
                } };
                if (good) {
                    const GO = 260, HIT = 760, from = { x: S.w + 30, y: -20 };
                    let hit = false;
                    S.run((t) => {
                        night(part(t, 0, 200) * (1 - part(t, HIT + 80, HIT + 420)), '9, 11, 36');
                        const q = inn(part(t, GO, HIT), 1.5);
                        if (t > GO && t < HIT) {
                            const p = arc(from, c, q, 60), b = arc(from, c, Math.max(0, q - .34), 60), l = g.createLinearGradient(p.x, p.y, b.x, b.y);
                            l.addColorStop(0, 'rgba(255, 246, 214, .95)');
                            l.addColorStop(1, 'rgba(255, 206, 120, 0)');
                            g.strokeStyle = l;
                            g.lineCap = 'round';
                            for (const w of [9, 3]) {
                                g.globalAlpha = w > 5 ? .35 : 1;
                                g.lineWidth = w;
                                g.beginPath();
                                for (let i = 0; i <= 12; i++) {
                                    const m = arc(from, c, mix(Math.max(0, q - .34), q, i / 12), 60);
                                    g.lineTo(m.x, m.y);
                                }
                                g.stroke();
                            }
                            g.globalAlpha = 1;
                            S.light(p.x, p.y, 90, .6, '255, 232, 170');
                            g.fillStyle = '#fffbe9';
                            spark(g, p.x, p.y, 17);
                            if (Math.random() < .8)
                                S.crumb(p.x, p.y, rnd(-40, 60), rnd(-50, 50), { fall: 220, r: rnd(.5, 1.4), life: rnd(.3, .6) });
                        }
                        if (t >= HIT && !hit) {
                            hit = true;
                            h.drop();
                            press(S, bar, .5);
                            warm(S, bar);
                            shove(S, c, { push: 13, far: 210, skip: (n) => n === bar });
                            for (let i = 0; i < 34; i++) {
                                const b = rnd(-3.1, -.05), v = rnd(70, 330);
                                S.crumb(c.x, c.y, Math.cos(b) * v, Math.sin(b) * v, { r: rnd(.5, 1.7), life: rnd(.3, .7) });
                            }
                        }
                        if (hit)
                            S.light(c.x, c.y, 190, .7 * (1 - part(t, HIT, HIT + 420)), '255, 226, 150');
                        return t < HIT + 430;
                    });
                    return;
                }
                const GO = 160, END = 1420, y0 = S.h * .2, y1 = S.h * .36, X = (q) => mix(S.w + 70, -150, q), Y = (q) => mix(y0, y1, q) - Math.sin(q * Math.PI) * 26;
                for (const n of tiles(app)) {
                    const p = S.at(n), q = clamp((S.w + 70 - p.x) / (S.w + 220)), d = p.y - Y(q), k = 15 * Math.exp(-Math.abs(d) / 230) * (d < 0 ? -1 : 1);
                    S.move(n, [{ transform: 'none' }, { transform: `translateY(${k.toFixed(1)}px) scale(.965)`, offset: .45 }, { transform: 'none' }], { duration: 620, delay: GO + q * (END - GO) - 280, easing: 'ease-in-out' });
                }
                let hit = false;
                const ash = GO + (END - GO) * clamp((S.w + 70 - c.x) / (S.w + 220));
                S.run((t) => {
                    night(part(t, 0, 200) * (1 - part(t, END - 260, END + 100)), '24, 6, 16');
                    const q = part(t, GO, END), x = X(q), y = Y(q);
                    if (q > 0 && q < 1) {
                        for (let i = 0; i < 7; i++) {
                            const l = g.createLinearGradient(x, y, x + 270, y - 40);
                            l.addColorStop(0, i % 2 ? 'rgba(255, 150, 110, .55)' : 'rgba(196, 60, 74, .5)');
                            l.addColorStop(1, 'rgba(120, 20, 50, 0)');
                            g.strokeStyle = l;
                            g.lineWidth = 9 - i;
                            g.lineCap = 'round';
                            g.beginPath();
                            g.moveTo(x, y);
                            for (let k = 1; k <= 9; k++)
                                g.lineTo(x + k * 30, y - k * 4.4 + (i - 3) * k * 1.7 + Math.sin(k * .9 + i * 2 - t / 90) * k * 1.1);
                            g.stroke();
                        }
                        S.light(x, y, 120, .6, '230, 80, 80');
                        const b = g.createRadialGradient(x - 5, y + 3, 1, x, y, 19);
                        b.addColorStop(0, '#fff2dc');
                        b.addColorStop(.45, '#ff9a72');
                        b.addColorStop(1, '#8c2338');
                        g.fillStyle = b;
                        g.beginPath();
                        g.arc(x, y, 17, 0, 6.29);
                        g.fill();
                        for (let i = 0; i < 2; i++)
                            S.crumb(x + rnd(10, 150), y + rnd(-14, 14), rnd(-20, 40), rnd(10, 60), { ramp: [[.25, '#ffb38a'], [.6, '#a83a48'], [1, '#5c2a3c']], fall: 170, drag: .6, r: rnd(.6, 1.7), len: .004, life: rnd(.7, 1.3) });
                    }
                    if (t > ash + 330 && !hit) {
                        hit = true;
                        h.drop();
                        S.move(bar, [{ transform: 'none' }, { transform: 'translateY(6px)', offset: .3 }, { transform: 'translateY(4px)', offset: .6 }, { transform: 'none' }], { duration: 620, easing: 'ease-out' });
                    }
                    return t < END + 100;
                });
            } };
    },
};
