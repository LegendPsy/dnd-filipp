// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/ties.js
import { stage, clamp, part, mix, inn, out, both, rnd, RAMP, shove, press, warm, seen, oldParts, holdParts } from './kit.js';
import { shot, place } from './shot.js';
import { onMeGroup } from '../onme-groups.js';
const NOW = '.ft-now';
const conc = (s) => { var _a, _b; return ((_b = (_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.conc) === null || _b === void 0 ? void 0 : _b.id) || ''; };
export const focusOn = {
    id: 'ties.focus',
    when: ({ a, b }) => (conc(b) && conc(a) !== conc(b) ? { id: conc(b) } : null),
    pre: ({ app }) => oldParts(app, NOW),
    post: ({ app }, _d, was) => {
        const h = holdParts(app, was, NOW), now = seen(app, NOW);
        if (!now) {
            h.drop();
            return null;
        }
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, p = S.at((seen(app, NOW))), c = { x: p.l + 18, y: p.y }, LOCK = [330, 430, 540], R = [15, 10, 4.5];
                let n = 0;
                S.run((t) => {
                    LOCK.forEach((T, i) => {
                        const q = inn(part(t, 30 + i * 60, T), 1.7), a = part(t, 30 + i * 60, 160 + i * 60) * (1 - part(t, 640, 800));
                        if (a <= 0)
                            return;
                        const r = mix(S.h * .62, R[i], q), gap = (1 - q) * 1.5, spin = (1 - q) * (i % 2 ? -4 : 4);
                        for (const [w, col] of ([[mix(9, 4.4, q), 'rgba(18, 13, 21, .45)'], [mix(3.4, 2.2, q), '#9fe3cf']])) {
                            g.globalAlpha = a * mix(.5, 1, q);
                            g.strokeStyle = col;
                            g.lineWidth = w;
                            for (let k = 0; k < 3; k++) {
                                g.beginPath();
                                g.arc(c.x, c.y, r, spin + k * 2.094 + gap / 3, spin + (k + 1) * 2.094 - gap / 3);
                                g.stroke();
                            }
                        }
                        g.globalAlpha = 1;
                    });
                    if (n < 3 && t >= LOCK[n]) {
                        if (n === 0)
                            h.drop();
                        const tile = seen(app, NOW);
                        press(S, tile, .35 + n * .2);
                        if (n === 2) {
                            warm(S, tile);
                            shove(S, p, { push: 6, far: 120, skip: (x) => x === tile });
                            for (let i = 0; i < 14; i++) {
                                const a = rnd(0, 6.28), v = rnd(50, 180);
                                S.crumb(c.x, c.y, Math.cos(a) * v, Math.sin(a) * v, { ramp: RAMP.mana, r: rnd(.5, 1.2) });
                            }
                        }
                        n++;
                    }
                    return t < 820;
                });
            } };
    },
};
export const focusOff = {
    id: 'ties.lost',
    when: ({ a, b }) => (conc(a) && !conc(b) ? { id: conc(a) } : null),
    pre: ({ app }) => oldParts(app, NOW),
    post: ({ app }, _d, was) => {
        const h = holdParts(app, was, NOW), now = seen(app, NOW);
        if (!now) {
            h.drop();
            return null;
        }
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, tile = (seen(app, NOW)), p = S.at(tile), ic = seen(app, '.ft-now .ft-conc-g'), c = ic ? S.at(ic) : { x: p.l + 18, y: p.y }, SNAP = 210;
                const k = ([]);
                for (let i = 0; i <= 10; i++)
                    k.push({ transform: `translateX(${((i % 2 ? 1 : -1) * i * .42).toFixed(1)}px)` });
                S.move(tile, k, { duration: SNAP, easing: 'linear' });
                const bits = [];
                for (const r of [15, 10, 5])
                    for (let i = 0; i < 4; i++) {
                        const a = i * 1.57 + rnd(0, .8), v = rnd(110, 300);
                        bits.push({ r, a, w: rnd(.6, 1.25), vx: Math.cos(a + .5) * v, vy: Math.sin(a + .5) * v - 70, sp: rnd(-9, 9) });
                    }
                let hit = false;
                S.run((t) => {
                    if (t < SNAP) {
                        const q = t / SNAP;
                        g.strokeStyle = '#9fe3cf';
                        g.lineWidth = 2.2;
                        g.globalAlpha = q;
                        for (const r of [15, 10, 5]) {
                            g.beginPath();
                            g.arc(c.x + rnd(-1, 1) * q * 2, c.y + rnd(-1, 1) * q * 2, r * (1 + q * .25), 0, 6.29);
                            g.stroke();
                        }
                        g.globalAlpha = 1;
                    }
                    else {
                        if (!hit) {
                            hit = true;
                            h.drop();
                            S.move(seen(app, NOW), [{ transform: 'scale(1.05, 1.14)' }, { transform: 'scale(.97, .93)', offset: .35 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
                            shove(S, p, { push: 8, far: 110, skip: (x) => x === tile });
                            for (let i = 0; i < 16; i++) {
                                const a = rnd(0, 6.28), v = rnd(60, 260);
                                S.crumb(c.x, c.y, Math.cos(a) * v, Math.sin(a) * v, { ramp: RAMP.mana, r: rnd(.4, 1.2) });
                            }
                        }
                        const s = (t - SNAP) / 1000, a = 1 - part(t, SNAP + 160, SNAP + 520);
                        for (const b of bits) {
                            const x = c.x + b.vx * s, y = c.y + b.vy * s + 460 * s * s, f = b.a + b.sp * s;
                            for (const [w, col] of ([[4.6, 'rgba(18, 13, 21, .5)'], [2.3, '#9fe3cf']])) {
                                g.globalAlpha = a;
                                g.strokeStyle = col;
                                g.lineWidth = w;
                                g.lineCap = 'round';
                                g.beginPath();
                                g.arc(x - Math.cos(f) * b.r * s * 2, y - Math.sin(f) * b.r * s * 2, b.r, f, f + b.w * (1 - s * .7));
                                g.stroke();
                            }
                        }
                        g.globalAlpha = 1;
                    }
                    return t < SNAP + 540;
                });
            } };
    },
};
const others = (s) => { var _a; return (((_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).filter((x) => x.src === 'other'); };
export const laid = {
    id: 'ties.laid',
    when: ({ a, b, rules }) => { const was = new Set(others(a).map((x) => x.id)), x = others(b).find((y) => !was.has(y.id)); return x ? { foe: !!x.spell && onMeGroup({ ...rules.spells[x.spell], id: x.spell }, false) === 'foe' } : null; },
    pre: ({ app }) => oldParts(app, `${NOW}, .vit-ac`),
    post: ({ app }, { foe }, was) => {
        const h = holdParts(app, was, `${NOW}, .vit-ac`);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, pic = seen(app, '.ch-pic'), p = pic ? S.at(pic) : { x: 70, y: 50, w: 100, h: 90, l: 20, t: 5 };
                const HIT = foe ? 400 : 460, GO = HIT + 190, LAND = GO + 230, END = LAND + 320, W = p.w * .56, n0 = seen(app, NOW), to = n0 ? S.at(n0) : { x: p.x, y: p.y + 60 };
                let hit = false, land = false;
                const ring = (x, y, w, a, spin) => {
                    const N = foe ? 22 : 26, tall = w * .3;
                    for (const near of [false, true]) {
                        g.globalAlpha = a * (near ? 1 : .42);
                        for (const [lw, col] of (foe ? [[5, '#120d15'], [2.8, '#a8434a']] : [[5, 'rgba(18, 13, 21, .7)'], [2.6, '#f6dca3']])) {
                            g.strokeStyle = col;
                            g.lineWidth = lw;
                            g.beginPath();
                            g.ellipse(x, y, w, tall, 0, near ? 0 : Math.PI, near ? Math.PI : Math.PI * 2);
                            g.stroke();
                        }
                        for (let i = 0; i < N; i++) {
                            const f = i / N * 6.283 + spin, s = Math.sin(f);
                            if (s >= 0 !== near)
                                continue;
                            const X = x + Math.cos(f) * w, Y = y + s * tall, r = (w / 11) * (.75 + .25 * s) + 1.5;
                            g.beginPath();
                            if (foe) {
                                const ux = -Math.cos(f), uy = -s * .4;
                                g.moveTo(X - uy * r * .55, Y + ux * r * .55);
                                g.lineTo(X + ux * r * 2.2, Y + uy * r * 2.2);
                                g.lineTo(X + uy * r * .55, Y - ux * r * .55);
                            }
                            else {
                                g.moveTo(X - r * .5, Y);
                                g.lineTo(X, Y - r * (i % 2 ? 1.5 : 2.6));
                                g.lineTo(X + r * .5, Y);
                            }
                            g.closePath();
                            g.strokeStyle = '#120d15';
                            g.lineWidth = 1.6;
                            g.stroke();
                            g.fillStyle = foe ? (i % 2 ? '#c25a5a' : '#8b323d') : i % 2 ? '#cf9a48' : '#fff6d8';
                            g.fill();
                        }
                    }
                    g.globalAlpha = 1;
                };
                S.run((t) => {
                    if (!hit && t >= HIT) {
                        hit = true;
                        S.move(pic, foe ? [{ transform: 'none' }, { transform: 'scale(.84, 1.05)', offset: .18 }, { transform: 'scale(.93, 1.01)', offset: .6 }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'translateY(3px) scale(1.03, .96)', offset: .25 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
                        warm(S, pic);
                        for (let i = 0; i < 20; i++) {
                            const f = rnd(0, 6.28);
                            S.crumb(p.x + Math.cos(f) * W, p.y + Math.sin(f) * W * .3, Math.cos(f) * rnd(30, 170), rnd(-150, 40), { ramp: foe ? RAMP.blood : RAMP.gold, r: rnd(.5, 1.4) });
                        }
                        for (const x of h.list)
                            if (x.n.classList.contains('vit-ac')) {
                                x.turn();
                                press(S, x.n, .8);
                                warm(S, x.n);
                            }
                    }
                    const go = both(part(t, GO, LAND));
                    if (t < LAND) {
                        if (foe) {
                            const q = inn(part(t, 0, HIT), 2.2);
                            ring(mix(p.x, to.x, go), mix(p.y + 4, to.y, go), mix(mix(p.w * 1.7, W, q), 16, go), part(t, 0, 120), t / 300 * (1 - q) + go * 3);
                        }
                        else {
                            const q = 1 - (1 - part(t, 0, HIT)) ** 1.6;
                            S.light(p.x, p.y, 100, .5 * part(t, HIT - 120, HIT) * (1 - part(t, HIT, HIT + 300)));
                            ring(mix(p.x, to.x, go), mix(mix(-60, p.y - p.h * .12, q), to.y, go) - Math.sin(go * Math.PI) * 26, mix(W, 14, go), part(t, 0, 120), t / 420);
                        }
                    }
                    if (!land && t >= LAND) {
                        land = true;
                        h.drop();
                        const n = seen(app, NOW);
                        press(S, n, 1);
                        warm(S, n);
                        shove(S, to, { push: 6, far: 110, skip: (x) => x === n });
                    }
                    return t < END;
                });
            } };
    },
};
export const back = {
    id: 'ties.undo', undo: true, look: true,
    when: ({ a, b }) => a.tab === b.tab,
    pre: ({ app }) => { const n = (app.querySelector('.sheet-pane')); return n && shot(n); },
    post: ({ app }, _d, s) => {
        if (!s)
            return null;
        const o = app.getBoundingClientRect(), c = s.canvas;
        c.className = 'live-old';
        c.style.cssText = `left:${s.l - o.left}px;top:${s.t - o.top}px;width:${s.w}px;height:${s.h}px`;
        app.append(c);
        const off = () => c.remove();
        return { drop: off, go: () => {
                const S = stage(app, { end: off }), g = S.g, p = place(app, s), btn = seen(app, '.ft-undo'), u = btn ? S.at(btn) : { x: 28, y: 88 }, END = 420, A0 = 1.75, A1 = -1.75;
                off();
                S.move(btn, [{ transform: 'rotate(0)' }, { transform: 'rotate(-380deg)', offset: .8 }, { transform: 'rotate(-360deg)' }], { duration: END, easing: 'cubic-bezier(.3, .1, .3, 1)' });
                const far = Math.hypot(S.w, S.h) + 40;
                S.run((t) => {
                    const q = both(part(t, 20, END)), a = mix(A0, A1, q);
                    g.save();
                    g.beginPath();
                    g.moveTo(u.x, u.y);
                    g.arc(u.x, u.y, far, A1 - .2, a);
                    g.closePath();
                    g.clip();
                    g.beginPath();
                    g.roundRect(p.l, p.t, p.w, p.h, 18);
                    g.clip();
                    g.drawImage(c, p.l, p.t, p.w, p.h);
                    g.restore();
                    if (q > 0 && q < 1) {
                        g.save();
                        g.beginPath();
                        g.roundRect(p.l, p.t, p.w, p.h, 18);
                        g.clip();
                        g.translate(u.x, u.y);
                        for (let i = 0; i < 9; i++) {
                            g.save();
                            g.rotate(a + i * .022);
                            g.fillStyle = `rgba(246, 220, 163, ${(.15 * (1 - i / 9) * Math.sin(q * Math.PI)).toFixed(3)})`;
                            g.beginPath();
                            g.moveTo(0, 0);
                            g.lineTo(far, 0);
                            g.lineTo(far * Math.cos(.03), far * Math.sin(.03));
                            g.fill();
                            g.restore();
                        }
                        g.rotate(a);
                        g.strokeStyle = '#f6dca3';
                        g.lineWidth = 2;
                        g.globalAlpha = clamp(Math.sin(q * Math.PI) * 2);
                        g.beginPath();
                        g.moveTo(16, 0);
                        g.lineTo(far, 0);
                        g.stroke();
                        g.restore();
                    }
                    return t < END;
                });
            } };
    },
};
