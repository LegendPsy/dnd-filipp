// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/stones.js
import { stage, clamp, part, mix, inn, out, both, rnd, RAMP, shove, press, warm, seen, tiles, oldParts, holdParts } from './kit.js';
import { sword } from './sword.js';
import { runePic } from '../tabs/runes.js';
import { runeMap, runesOf } from '../../core/runes.js';
import { itemName } from '../words.js';
import { OWN, arc, barOf, dusk, inside, over, spot, spotIn, tileOfItem, trace, used } from './pen.js';
const WAKE = /^(stone|hill|cloud|storm|frost)-rune$/;
const DUST = ([[.4, '#c9bda9'], [1, '#6f665b']]);
function stoneOf(app, sheet, id) {
    const bar = barOf(app, '.ow-rune'), l = runesOf(sheet), order = ['fire-rune', 'stone-rune', 'hill-rune', 'cloud-rune', 'storm-rune', 'frost-rune'].filter((x) => l.includes(x));
    const n = (bar === null || bar === void 0 ? void 0 : bar.querySelectorAll('.ow-rune')[order.indexOf(id)]);
    return bar && n ? { bar, n, at: inside(bar, n), i: order.indexOf(id) } : null;
}
function stone(S, pen, x, y, w, a, fill, hot) {
    if (hot > .02)
        S.light(x, y, w * 1.5, .5 * hot, '255, 206, 130');
    pen.draw(S.g, x, y, w, { a, each: (p) => (p.c === 'b' ? { fill: '#6d5c4a', stroke: '#c9a673' } : { stroke: '#2b2620' }) });
    if (fill > 0)
        pen.draw(S.g, x, y, w, { a, rim: false, each: (p) => (p.c === 'g' ? { grow: fill, stroke: hot > .5 ? '#fff6dc' : '#ffd08a', glow: `rgba(255, 176, 84, ${(.15 + .35 * hot).toFixed(2)})` } : null) });
}
function frost(S, c, T) {
    const g = S.g;
    const ice = [];
    for (const n of tiles(S.app).filter((x) => x.matches('.ft-card, .ps-bar, .ft-now, .ft-basic, .ft-start, .ft-slotbar'))) {
        const p = S.at(n), per = 2 * (p.w + p.h);
        for (let s = rnd(0, 8); s < per; s += rnd(5, 11)) {
            const e = s < p.w ? [p.l + s, p.t, Math.PI / 2] : s < p.w + p.h ? [p.l + p.w, p.t + s - p.w, Math.PI] : s < 2 * p.w + p.h ? [p.l + s - p.w - p.h, p.t + p.h, -Math.PI / 2] : [p.l, p.t + s - 2 * p.w - p.h, 0];
            ice.push({ x: e[0], y: e[1], a: e[2] + rnd(-.65, .65), l: rnd(4, 9) + (Math.random() < .22 ? rnd(5, 12) : 0), go: T + Math.hypot(e[0] - c.x, e[1] - c.y) / 1.25 + rnd(0, 60) });
        }
    }
    const FAR = T + 560, MELT = FAR + 260, END = MELT + 420;
    let wet = 0;
    return { end: END, step: (t) => {
            const r = (t - T) * 1.25;
            if (t < FAR + 80) {
                const l = g.createRadialGradient(c.x, c.y, Math.max(0, r - 130), c.x, c.y, Math.max(1, r));
                l.addColorStop(0, 'rgba(214, 236, 255, 0)');
                l.addColorStop(.75, 'rgba(214, 236, 255, .2)');
                l.addColorStop(1, 'rgba(214, 236, 255, 0)');
                g.fillStyle = l;
                g.fillRect(0, 0, S.w, S.h);
            }
            const melt = part(t, MELT, END), k = 1 - melt * .55;
            g.lineCap = 'round';
            for (const [w, col] of ([[2.6, `rgba(140, 186, 235, ${(.5 * (1 - melt)).toFixed(3)})`], [1, `rgba(245, 251, 255, ${(1 - melt).toFixed(3)})`]])) {
                g.strokeStyle = col;
                g.lineWidth = w;
                g.beginPath();
                for (const d of ice) {
                    const q = out(part(t, d.go, d.go + 170)) * k;
                    if (q <= 0)
                        continue;
                    const L = d.l * q, cx = Math.cos(d.a), cy = Math.sin(d.a);
                    g.moveTo(d.x, d.y);
                    g.lineTo(d.x + cx * L, d.y + cy * L);
                    if (d.l > 9)
                        for (const s of [.45, .7])
                            for (const b of [-.95, .95]) {
                                const m = L * s, e = L * (1 - s) * .6;
                                g.moveTo(d.x + cx * m, d.y + cy * m);
                                g.lineTo(d.x + cx * m + Math.cos(d.a + b) * e, d.y + cy * m + Math.sin(d.a + b) * e);
                            }
                }
                g.stroke();
            }
            if (t > MELT && wet < 40)
                for (let i = 0; i < 3; i++, wet++) {
                    const d = ice[Math.floor(rnd(0, ice.length))];
                    if (d)
                        S.crumb(d.x, d.y, 0, rnd(10, 40), { ramp: [[1, '#a9d4f2']], fall: 620, r: rnd(.7, 1.4), len: .018, life: rnd(.3, .5) });
                }
        } };
}
function hill(S, c, T) {
    const list = tiles(S.app).map((n) => ({ n, p: S.at(n) })), top = Math.max(130, S.h * .34), MS = 980;
    for (const { n, p } of list) {
        const dx = (p.x - S.w / 2) / S.w, d = Math.abs(p.y - top) / S.h, k = Math.exp(-d * d * 7), up = 34 * k * Math.cos(dx * 2.2), a = 7 * k * dx * 2 * Math.min(1, 160 / p.w), s = 1 + .05 * k;
        const high = `translateY(${(-up).toFixed(1)}px) rotate(${a.toFixed(2)}deg) scale(${s.toFixed(3)})`;
        S.move(n, [{ transform: 'none', easing: 'cubic-bezier(.3, 0, .3, 1)' }, { transform: high, offset: .4 }, { transform: high, offset: .58, easing: 'cubic-bezier(.6, 0, 1, .7)' }, { transform: `translateY(${(4 * k).toFixed(1)}px)`, offset: .84 }, { transform: 'none' }], { duration: MS, delay: T + Math.hypot(p.x - c.x, p.y - c.y) / 5 });
    }
    const fallAt = (n, up) => { var _a; for (let i = 0; i < n; i++) {
        const b = (_a = list[Math.floor(rnd(0, list.length))]) === null || _a === void 0 ? void 0 : _a.p;
        if (b)
            S.crumb(b.l + rnd(0, b.w), b.t + b.h, rnd(-40, 40), rnd(-up, 10), { ramp: DUST, fall: 900, r: rnd(.7, 2.1), len: .004, life: rnd(.4, .75) });
    } };
    S.when(T + 160, () => fallAt(26, 40));
    S.when(T + 300, () => fallAt(20, 40));
    S.when(T + 860, () => fallAt(40, 170));
    return { end: T + 1100, step: () => { } };
}
function lull(S, c, T, from) {
    const g = S.g, L = Math.min(S.h * .5, from.y - 30), top = -40, W = 470, SW = 3, END = T + W * SW + 120, hook = { x: S.w / 2, y: top };
    const angle = (t) => { const s = Math.max(0, t - T); return -Math.sin(s / W * Math.PI) * .52 * (1 - .22 * (s / W)) * Math.min(1, s / 120); };
    const F = [];
    for (let i = 0; i <= 24; i++)
        F.push(angle(T + (END - T) * i / 24));
    for (const n of tiles(S.app)) {
        const p = S.at(n), k = .55 + .45 * (1 - p.y / S.h);
        S.move(n, F.map((a, i) => ({ transform: `translate(${(-a * 34 * k).toFixed(1)}px, ${(9 * Math.sin(i / 24 * Math.PI) * k).toFixed(1)}px) rotate(${(a * 7 * k * Math.min(1, 150 / p.w)).toFixed(2)}deg)` })), { duration: END - T, delay: T, easing: 'linear' });
    }
    return { end: END + 260, hold: (t) => {
            if (t >= END)
                return null;
            const a = angle(t);
            return { x: hook.x - Math.sin(a) * L, y: hook.y + Math.cos(a) * L, w: 92, a };
        }, step: (t) => {
            const s = part(t, T, END), up = both(part(t, END - 60, END + 260));
            const h = S.h * 1.3 * (1 - up), l = g.createLinearGradient(0, h - S.h * .3, 0, h);
            l.addColorStop(0, `rgba(22, 16, 44, ${(.62 * s).toFixed(3)})`);
            l.addColorStop(1, 'rgba(22, 16, 44, 0)');
            g.fillStyle = l;
            g.fillRect(0, 0, S.w, h);
            if (t < END) {
                const a = angle(t);
                g.strokeStyle = 'rgba(255, 214, 150, .75)';
                g.lineWidth = 1.6;
                g.beginPath();
                g.moveTo(hook.x, hook.y);
                g.lineTo(hook.x - Math.sin(a) * (L - 44), hook.y + Math.cos(a) * (L - 44));
                g.stroke();
            }
        } };
}
export function puff(g, x, y, r, a) { if (a <= .01 || r <= 1)
    return; const l = g.createRadialGradient(x - r * .2, y - r * .3, r * .05, x, y, r); l.addColorStop(0, `rgba(250, 252, 255, ${a})`); l.addColorStop(.55, `rgba(206, 214, 232, ${a * .8})`); l.addColorStop(1, 'rgba(160, 172, 204, 0)'); g.fillStyle = l; g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fill(); }
function cloud(S, c, T) {
    const g = S.g, m = { x: S.w * .5, y: S.h * .3 }, IN = T + 300, OUT = IN + 130, END = OUT + 520;
    const puffs = Array.from({ length: 17 }, (_, i) => { const a = i / 17 * 6.283 + rnd(-.2, .2), d = i ? rnd(24, 62) : 0; return { x: Math.cos(a) * d * 1.35, y: Math.sin(a) * d * .62, r: rnd(28, 46), d: rnd(0, 90), s: rnd(0, 6.28), v: rnd(20, 70) }; });
    const from = { x: S.w + 90, y: m.y + 70 }, away = { x: -110, y: m.y - 200 };
    let went = false;
    S.when(IN, () => shove(S, m, { push: 7, far: 130 }));
    return { end: END, step: (t) => {
            const blade = (a, b, q) => { const an = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + 90; for (let i = 3; i >= 0; i--) {
                g.globalAlpha = i ? .13 : 1;
                const u = q - i * .07;
                sword(g, mix(a.x, b.x, u), mix(a.y, b.y, u), an, 118);
            } g.globalAlpha = 1; };
            if (t > IN - 190 && t < IN + 30)
                blade(from, m, part(t, IN - 190, IN + 20));
            if (t > OUT && t < OUT + 210)
                blade(m, away, part(t, OUT, OUT + 210));
            if (t > OUT && !went) {
                went = true;
                for (let i = 0; i < 16; i++)
                    S.crumb(m.x - 40, m.y - 30, rnd(-320, -60), rnd(-260, 40), { ramp: [[1, '#dfe6f4']], fall: 60, r: rnd(.8, 2.2), len: .012, life: rnd(.25, .5) });
            }
            const swell = Math.sin(part(t, IN, OUT + 90) * Math.PI) * .26, go = part(t, OUT + 60, END);
            for (const p of puffs) {
                const q = out(part(t, T + p.d, T + 230 + p.d), 2.2), a = (1 - go) * Math.min(1, q * 2) * .82, turn = (t - T) / 700 + p.s;
                puff(g, mix(c.x, m.x + p.x * (1 + swell), q) + Math.cos(turn) * 5 - go * p.v * 1.8, mix(c.y, m.y + p.y * (1 + swell), q) + Math.sin(turn) * 4 - go * p.v * .7, p.r * mix(.25, 1, q) * (1 + swell + go * .7), a);
            }
        } };
}
export function bolt(g, a, b, col, k = 1) {
    const d = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(4, Math.round(d / 17)), nx = -(b.y - a.y) / (d || 1), ny = (b.x - a.x) / (d || 1);
    const pts = Array.from({ length: n + 1 }, (_, i) => { const q = i / n, o = i && i < n ? rnd(-1, 1) * Math.min(17, d * .12) : 0; return [mix(a.x, b.x, q) + nx * o, mix(a.y, b.y, q) + ny * o]; });
    const twig = Math.floor(rnd(1, n - 1)), tw = pts[twig], ta = Math.atan2(b.y - a.y, b.x - a.x) + rnd(-1, 1);
    g.lineCap = g.lineJoin = 'round';
    for (const [w, c, al] of ([[9, col, .22], [3.4, col, .7], [1.4, '#ffffff', 1]])) {
        g.strokeStyle = c;
        g.globalAlpha = al;
        g.lineWidth = w * k;
        g.beginPath();
        pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.stroke();
        if (w < 5) {
            g.lineWidth = w * .6 * k;
            g.beginPath();
            g.moveTo(tw[0], tw[1]);
            let x = tw[0], y = tw[1];
            for (let i = 0; i < 3; i++) {
                x += Math.cos(ta) * 10 + rnd(-5, 5);
                y += Math.sin(ta) * 10 + rnd(-5, 5);
                g.lineTo(x, y);
            }
            g.stroke();
        }
    }
    g.globalAlpha = 1;
}
function storm(S, c, T) {
    const g = S.g, face = seen(S.app, '.ch-pic'), eye = spot(S, face, 74, 54), pool = tiles(S.app).filter((n) => n.matches('.ft-card')).map((n) => ({ n, p: S.at(n) })).filter((x) => x.p.y < c.y - 40);
    const way = [];
    let at = (c), side = 1;
    for (let i = 0; i < 5; i++) {
        const up = pool.filter((x) => x.p.y < at.y - 20 && (x.p.x - S.w / 2) * side > 0).sort((a, b) => b.p.y - a.p.y)[0];
        side = -side;
        if (!up)
            continue;
        way.push(up);
        at = up.p;
    }
    way.push({ n: face, p: eye });
    const STEP = 88, hits = way.map((_, i) => T + i * STEP), END = hits[hits.length - 1] + 420, done = way.map(() => false);
    return { end: END, step: (t) => {
            dusk(S, .34 * part(t, T - 60, T) * (1 - part(t, END - 320, END)), '10, 12, 34');
            way.forEach(({ n, p }, i) => {
                const s = t - hits[i];
                if (s < 0)
                    return;
                if (!done[i]) {
                    done[i] = true;
                    const last = i === way.length - 1;
                    S.move(n, [{ transform: 'none' }, { transform: `translateY(${last ? -4 : -9}px) rotate(${rnd(-3, 3).toFixed(1)}deg) scale(1.05)`, offset: .22 }, { transform: 'translateY(2px)', offset: .6 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
                    for (let k = 0; k < 10; k++) {
                        const a = rnd(0, 6.28), v = rnd(80, 300);
                        S.crumb(p.x, p.y, Math.cos(a) * v, Math.sin(a) * v, { ramp: [[.3, '#ffffff'], [.7, '#bcd4ff'], [1, '#6f86d8']], r: rnd(.4, 1.2), life: rnd(.15, .35) });
                    }
                }
                if (s < 125)
                    bolt(g, i ? way[i - 1].p : c, p, '#9db8ff', 1 - .4 * part(s, 60, 125));
                if (p.w !== undefined && s < 330) {
                    g.globalAlpha = 1 - s / 330;
                    g.strokeStyle = '#dbe7ff';
                    g.lineWidth = 2;
                    g.beginPath();
                    g.roundRect((p.l), (p.t), p.w, (p.h), 8);
                    g.stroke();
                    g.globalAlpha = 1;
                }
                if (i === way.length - 1)
                    S.light(p.x, p.y, 120, .75 * (1 - part(s, 0, 380)), '190, 210, 255');
            });
        } };
}
const POWER = { 'frost-rune': frost, 'hill-rune': hill, 'stone-rune': lull, 'cloud-rune': cloud, 'storm-rune': storm };
export const runeWake = {
    id: 'rune.wake',
    when: (n) => { const c = used(n, WAKE); return c && barOf(n.app, '.ow-rune') ? { id: c.act } : null; },
    pre: ({ app }) => oldParts(app, OWN),
    post: ({ app, b }, { id }, was) => {
        const st = stoneOf(app, b.sheet, id);
        if (!st)
            return null;
        const pen = trace(st.n), h = holdParts(app, was, OWN);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), at = spotIn(S, st.bar, st.at), big = { x: clamp(at.x, 90, S.w - 90), y: at.y - 82 }, UP = 210, LIT = 460, P = POWER[id](S, big, LIT, at), BACK = P.end - 60, SIT = BACK + 260;
                let last = { ...big, w: 88, a: 0 };
                const show = S.hide(st.bar.querySelectorAll('.ow-rune')[st.i]);
                let sat = false;
                S.when(LIT, () => { shove(S, big, { push: 11, far: 170 }); for (let i = 0; i < 14; i++) {
                    const a = rnd(0, 6.28), v = rnd(60, 220);
                    S.crumb(big.x, big.y, Math.cos(a) * v, Math.sin(a) * v, { ramp: DUST, r: rnd(.5, 1.5), life: rnd(.25, .5) });
                } });
                S.run((t) => {
                    if (t >= LIT)
                        P.step(t);
                    const fill = both(part(t, 90, LIT)), up = out(part(t, 0, UP), 2), dn = inn(part(t, BACK, SIT), 1.8), held = t >= LIT && P.hold ? P.hold(t) : null;
                    if (held)
                        last = { ...held, x: mix(big.x, held.x, both(part(t, LIT, LIT + 200))), y: mix(big.y, held.y, both(part(t, LIT, LIT + 200))) };
                    if (t < SIT)
                        stone(S, pen, mix(mix(at.x, last.x, up), at.x, dn), mix(mix(at.y, last.y, up), at.y, dn), mix(mix(at.w, last.w, up), at.w, dn), last.a * (1 - dn) + (t < LIT + 40 ? Math.sin(t / 14) * .03 * fill : 0), fill, fill * (t < LIT + 200 ? 1 : .55));
                    else if (!sat) {
                        sat = true;
                        h.drop();
                        show();
                        press(S, st.bar, .4);
                        warm(S, st.bar);
                        shove(S, at, { push: 6, far: 110, skip: (n) => n === st.bar });
                    }
                    return t < SIT + 60;
                });
            } };
    },
};
export const runeOff = {
    id: 'rune.off',
    when: (n) => { const x = over(n, WAKE); return x && barOf(n.app, '.ow-rune') ? { id: x.id } : null; },
    pre: ({ app }) => oldParts(app, OWN),
    post: ({ app, b }, { id }, was) => {
        const st = stoneOf(app, b.sheet, id);
        if (!st)
            return null;
        const pen = trace(st.n), h = holdParts(app, was, OWN);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, at = spotIn(S, st.bar, st.at), big = { x: at.x, y: at.y - 70 }, UP = 200, COLD = 760, SIT = COLD + 210;
                const HEAT = ['#fff6dc', '#ffc778', '#f08a3c', '#a8482a', '#5a3428', '#37332e'];
                const show = S.hide(st.bar.querySelectorAll('.ow-rune')[st.i]);
                let sat = false;
                for (const ms of [330, 520, 690])
                    S.when(ms, () => { shove(S, big, { push: 4, far: 90, ms: 180 }); for (let i = 0; i < 9; i++)
                        S.crumb(big.x + rnd(-22, 22), big.y + rnd(-14, 24), rnd(-46, 46), rnd(-50, 20), { ramp: [[.2, '#ffb45c'], [.5, '#a8482a'], [1, '#6f665b']], fall: 520, r: rnd(.6, 1.6), len: .004, life: rnd(.4, .7) }); });
                S.run((t) => {
                    const up = out(part(t, 0, UP), 2), dn = inn(part(t, COLD, SIT), 2.2), e = up * (1 - dn), cool = part(t, UP * .6, COLD), hi = Math.min(4.99, cool * 5), i = Math.floor(hi);
                    const w = mix(at.w, 80, e), x = mix(at.x, big.x, e), y = mix(at.y, big.y, e) + (t > UP && t < COLD ? Math.sin(t / 90) * 1.5 : 0);
                    if (t < SIT) {
                        if (cool < .6)
                            S.light(x, y, w * 1.4, .45 * (1 - cool / .6), '255, 170, 90');
                        pen.draw(g, x, y, w, { each: (p) => (p.c === 'b' ? { fill: '#5b5650', stroke: '#8d867c' } : { stroke: HEAT[i] }) });
                        pen.draw(g, x, y, w, { rim: false, each: (p) => (p.c === 'g' ? { stroke: HEAT[i + 1], alpha: hi - i } : null) });
                    }
                    else if (!sat) {
                        sat = true;
                        h.drop();
                        show();
                        press(S, st.bar, .6);
                        shove(S, at, { push: 9, far: 120, skip: (n) => n === st.bar });
                        for (let k = 0; k < 12; k++)
                            S.crumb(at.x, at.y + 8, rnd(-120, 120), rnd(-120, -10), { ramp: DUST, r: rnd(.5, 1.4), life: rnd(.25, .5) });
                    }
                    return t < SIT + 60;
                });
            } };
    },
};
export function plate(g, name, x, y, w, h, a, font) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.shadowColor = 'rgba(5, 4, 8, .65)';
    g.shadowBlur = 18;
    g.shadowOffsetY = 9;
    const c = g.createLinearGradient(0, -h / 2, 0, h / 2);
    c.addColorStop(0, '#473a51');
    c.addColorStop(1, '#2b2335');
    g.fillStyle = c;
    g.beginPath();
    g.roundRect(-w / 2, -h / 2, w, h, 9);
    g.fill();
    g.shadowColor = 'transparent';
    g.strokeStyle = '#cdb99a';
    g.lineWidth = 1.4;
    g.stroke();
    g.strokeStyle = 'rgba(255, 255, 255, .14)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(-w / 2 + 9, -h / 2 + 1.6);
    g.lineTo(w / 2 - 9, -h / 2 + 1.6);
    g.stroke();
    let size = 15;
    g.font = `600 ${size}px ${font}`;
    while (size > 10 && g.measureText(name).width > w - 20)
        g.font = `600 ${--size}px ${font}`;
    g.fillStyle = '#f4eefb';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(name, 0, h / 2 - 17);
    g.restore();
}
function chisel(g, x, y, lift) {
    g.save();
    g.translate(x + lift * .62, y - lift);
    g.rotate(.56);
    g.lineJoin = 'round';
    g.strokeStyle = 'rgba(18, 13, 21, .75)';
    g.lineWidth = 2.4;
    const s = g.createLinearGradient(-6, 0, 6, 0);
    s.addColorStop(0, '#f6f2e8');
    s.addColorStop(.5, '#b9b6c0');
    s.addColorStop(1, '#77747f');
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(5, -12);
    g.lineTo(4, -52);
    g.lineTo(-4, -52);
    g.lineTo(-5, -12);
    g.closePath();
    g.stroke();
    g.fillStyle = s;
    g.fill();
    g.beginPath();
    g.roundRect(-6.5, -92, 13, 42, 4);
    g.stroke();
    const w = g.createLinearGradient(-6, 0, 6, 0);
    w.addColorStop(0, '#b98552');
    w.addColorStop(1, '#6b4526');
    g.fillStyle = w;
    g.fill();
    g.beginPath();
    g.roundRect(-7.5, -97, 15, 8, 2);
    g.stroke();
    g.fillStyle = '#d8b36a';
    g.fill();
    g.restore();
}
export const runeSet = {
    id: 'rune.set',
    when: ({ a, b, cmds, rules }) => {
        if (!cmds.some((c) => c.t === 'rune.set'))
            return null;
        const ids = runesOf(b.sheet), x = runeMap(a.hero, rules, ids), y = runeMap(b.hero, rules, ids), moved = ids.filter((id) => x[id] !== y[id]);
        const c = cmds.findLast((q) => q.t === 'rune.set');
        if (!moved.includes(c.id))
            return null;
        const other = moved.find((id) => id !== c.id && y[id] && x[c.id]), name = (uid) => { var _a; const it = (((_a = b.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).find((i) => i.uid === uid); return it ? itemName(rules, it) : ''; };
        return { id: c.id, to: name(y[c.id]), uid: y[c.id], other, from: other ? name(y[other]) : '' };
    },
    post: ({ app }, { id, to, other, from, uid }) => ({ go: () => {
            var _a;
            const S = stage(app), g = S.g, font = getComputedStyle(app.querySelector('.ps-bar-n, .ft-card-nm') || app).fontFamily, pen = trace(runePic(id, 'is-full'), S.layer), pen2 = other ? trace(runePic(other, 'is-full'), S.layer) : null;
            const tile = tileOfItem(app, uid), bag = spot(S, app.querySelector('.tab[data-tab="bag"]'), S.w * .62, S.h - 30), home = tile ? S.at(tile) : bag;
            if (pen2) {
                const W = Math.min(168, S.w * .43), H = 118, y = S.h * .45, L = { x: S.w / 2 - W / 2 - 7, y }, R = { x: S.w / 2 + W / 2 + 7, y }, IN = 330, OFF = 430, HIT = 940, BYE = 1130, END = 1420;
                let hit = false;
                S.when(OFF, () => shove(S, { x: S.w / 2, y }, { push: 5, far: 170 }));
                S.run((t) => {
                    const i = out(part(t, 0, IN), 2.4), o = inn(part(t, BYE, END), 2), q = both(part(t, OFF, HIT)), dip = Math.sin(part(t, HIT, HIT + 170) * Math.PI) * 7;
                    dusk(S, .5 * i * (1 - o), '12, 9, 18');
                    for (const [p, n, s] of ([[L, from, -1], [R, to, 1]]))
                        plate(g, n, mix(mix(bag.x, p.x, i), bag.x, o), mix(mix(S.h + 80, p.y, i), S.h + 80, o) + dip, W, H, s * (1 - i) * .3 + s * o * .2, font);
                    const sk = { x: 0, y: -14 }, a = { x: L.x + sk.x, y: L.y + sk.y }, b = { x: R.x + sk.x, y: R.y + sk.y };
                    const ox = mix(0, bag.x - S.w / 2, o), oy = mix(S.h + 80 - y, 0, i) + (S.h + 80 - y) * o + dip;
                    const seat = (p) => { g.save(); g.fillStyle = '#17121d'; g.strokeStyle = '#6d5c4a'; g.lineWidth = 1.4; g.beginPath(); g.arc(p.x + ox, p.y + oy, 24, 0, 6.29); g.fill(); g.stroke(); g.restore(); };
                    if (i > .5) {
                        seat(a);
                        seat(b);
                    }
                    const fly = Math.sin(q * Math.PI), p1 = arc(a, b, q, 96), p2 = arc(b, a, q, -72);
                    stone(S, pen2, p2.x + ox, p2.y + oy, 46 + 26 * fly, -q * 6.283, 1, fly * .9);
                    stone(S, pen, p1.x + ox, p1.y + oy, 46 + 34 * fly, q * 6.283, 1, fly);
                    if (t >= HIT && !hit) {
                        hit = true;
                        for (const p of [L, R])
                            for (let k = 0; k < 18; k++) {
                                const z = rnd(-3, -.1), v = rnd(70, 260);
                                S.crumb(p.x, p.y - 14, Math.cos(z) * v, Math.sin(z) * v, { r: rnd(.5, 1.5), life: rnd(.25, .5) });
                            }
                        shove(S, { x: S.w / 2, y }, { push: 12, far: 200 });
                    }
                    if (t > HIT)
                        for (const p of [a, b])
                            S.light(p.x + ox, p.y + oy, 60, .6 * (1 - part(t, HIT, HIT + 260)), '255, 206, 130');
                    return t < END + 40;
                });
                return;
            }
            const W = Math.min(212, S.w * .56), H = 158, c = { x: S.w / 2, y: S.h * .47 }, K = 2.15, IN = 340;
            const lines = (((_a = (runePic(id, '').querySelector('.g'))) === null || _a === void 0 ? void 0 : _a.getAttribute('d')) || '').split(/(?=M)/).filter(Boolean).map((d) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); const len = e.getTotalLength(), a = e.getPointAtLength(0), z = e.getPointAtLength(len); return { d: new Path2D(d), e, len, a, z }; });
            const EACH = clamp(620 / Math.max(1, lines.length), 150, 260), DONE = IN + 60 + lines.length * EACH, GLOW = DONE + 220, END = GLOW + 330, struck = lines.map(() => false);
            const at = (p, x, y) => ({ x: x + (p.x - 24) * K, y: y - 16 + (p.y - 25) * K });
            let shake = 0, home2 = false;
            S.run((t, dt) => {
                const i = out(part(t, 0, IN), 2.4), o = inn(part(t, GLOW, END), 2);
                shake *= Math.exp(-dt * 26);
                const x = mix(mix(bag.x, c.x, i), home.x, o), y = mix(mix(S.h + 100, c.y, i), home.y, o) + shake, s = mix(1, .3, o);
                dusk(S, .5 * i * (1 - o), '12, 9, 18');
                g.save();
                g.translate(x, y);
                g.scale(s, s);
                g.translate(-x, -y);
                plate(g, to, x, y, W, H, (1 - i) * .3, font);
                const lit = both(part(t, DONE, GLOW - 40));
                if (lit)
                    S.light(x, y - 16, 96, .5 * lit, '255, 196, 110');
                g.save();
                g.translate(x, y - 16);
                g.scale(K, K);
                g.translate(-24, -25);
                g.lineCap = g.lineJoin = 'round';
                lines.forEach((l, k) => {
                    const q = part(t, IN + 60 + k * EACH, IN + 60 + k * EACH + EACH * .62);
                    if (q <= 0)
                        return;
                    g.setLineDash([l.len * q, l.len * 2]);
                    g.strokeStyle = 'rgba(255, 240, 220, .28)';
                    g.lineWidth = 4.6;
                    g.translate(0, .7);
                    g.stroke(l.d);
                    g.translate(0, -.7);
                    g.strokeStyle = '#100c14';
                    g.lineWidth = 3.9;
                    g.stroke(l.d);
                    if (lit) {
                        g.setLineDash([]);
                        g.globalAlpha = lit;
                        g.strokeStyle = 'rgba(255, 176, 84, .45)';
                        g.lineWidth = 7;
                        g.stroke(l.d);
                        g.strokeStyle = mixCol(lit);
                        g.lineWidth = 3;
                        g.stroke(l.d);
                        g.globalAlpha = 1;
                    }
                });
                g.setLineDash([]);
                g.restore();
                lines.forEach((l, k) => {
                    const t0 = IN + 60 + k * EACH, q = part(t, t0, t0 + EACH * .62);
                    if (t < t0 || t > t0 + EACH)
                        return;
                    const p = at(l.e.getPointAtLength(l.len * q), x, y);
                    if (!struck[k]) {
                        struck[k] = true;
                        shake = 9;
                        shove(S, c, { push: 7, far: 170, ms: 200 });
                        for (let z = 0; z < 16; z++) {
                            const a = rnd(-2.9, -.25), v = rnd(90, 330);
                            S.crumb(p.x, p.y, Math.cos(a) * v, Math.sin(a) * v, { ramp: z % 3 ? RAMP.steel : DUST, r: rnd(.5, 1.6), life: rnd(.22, .5) });
                        }
                    }
                    if (q < 1 && Math.random() < .7)
                        S.crumb(p.x, p.y, rnd(-60, 140), rnd(-160, -30), { ramp: DUST, r: rnd(.5, 1.3), len: .005, life: rnd(.25, .45) });
                    const nx = lines[k + 1], b = nx ? at(nx.a, x, y) : { x: p.x + 60, y: p.y - 80 }, u = both(part(t, t0 + EACH * .62, t0 + EACH));
                    chisel(g, mix(p.x, b.x, u), mix(p.y, b.y, u), Math.sin(u * Math.PI) * 40 + (nx ? 0 : u * 60));
                });
                if (t > IN - 160 && t < IN + 60 && lines[0]) {
                    const p = at(lines[0].a, x, y), u = inn(part(t, IN - 160, IN + 60), 2.4);
                    chisel(g, p.x, p.y, 120 * (1 - u));
                }
                g.restore();
                if (t >= END - 10 && !home2) {
                    home2 = true;
                    press(S, tile || app.querySelector('.tab[data-tab="bag"] .tab-ic'), 1);
                    if (tile)
                        warm(S, tile);
                }
                return t < END + 40;
            });
        } }),
};
const mixCol = (q) => (q < .6 ? '#ffffff' : q < .85 ? '#fff0c4' : '#ffc778');
