// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/rest.js
import { stage, part, mix, inn, out, both, warm, press, shove, seen, oldParts, holdParts, hpLook, hpHold } from './kit.js';
import { moonSign, moonNest, MOON } from '../moon-sign.js';
const WHAT = '.tk-slot, .ft-card, .ft-cls-g, .ft-now, .foot-cond, .foot-onme, .foot-stocks, .p2-st, .op-conds > .cond-tile, .p2-cell, .exh, .pip-row';
const byCmd = (t) => ({ cmds }) => cmds.some((c) => c.t === t);
const keep = ({ app }) => ({ parts: oldParts(app, WHAT), hp: hpLook(app) });
function hold(app, was) {
    const parts = holdParts(app, was.parts, WHAT);
    const hp = hpHold(app, was.hp), grow = hp && hp.a.cur !== hp.z.cur ? hp : null;
    grow === null || grow === void 0 ? void 0 : grow.put(0);
    return { parts, hp: grow, drop() { parts.drop(); grow === null || grow === void 0 ? void 0 : grow.put(1); } };
}
export const restLong = {
    id: 'rest.long',
    when: byCmd('rest.long'),
    pre: keep,
    post: ({ app }, _d, was) => {
        const h = hold(app, was);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop });
                const btn = seen(app, '.rest-moon'), own = ((btn === null || btn === void 0 ? void 0 : btn.querySelector('svg')) || null);
                const row = btn ? S.at(btn) : { x: S.w - 40, y: S.h - 100, t: S.h - 122, h: 44 };
                const at = own ? S.at(own) : { l: S.w - 62, t: S.h - 122 };
                const nest = { x: at.l + MOON.x, y: at.t + MOON.y }, floor = row.t + row.h + 2;
                const show = S.hide(own);
                const hole = btn && own ? moonNest() : null;
                if (hole && btn) {
                    hole.classList.add('live-nest');
                    btn.append(hole);
                    S.back(() => hole.remove());
                }
                const cut = document.createElement('div');
                cut.className = 'live-cut';
                cut.style.height = `${floor}px`;
                const moon = moonSign();
                (moon.querySelector('.is-z')).style.display = 'none';
                cut.append(moon);
                S.layer.append(cut);
                const UP = 130, SET = 1430, DAWN = 1520, RISE = 1660, IN = 1840;
                const cx = S.w / 2, rx = nest.x - cx, ry = nest.y - Math.min(170, S.h * .2);
                const sky = (s) => { const a = Math.PI * s * 1.08, k = Math.sin(Math.min(Math.PI, a)); return { x: cx + rx * Math.cos(a), y: nest.y - ry * Math.sin(a), k: 1 + 1.9 * k }; };
                const pace = (t) => { const q = part(t, UP, SET); return mix(q, both(q), .55); };
                const lit = (p) => {
                    let best = 1e9, bt = SET;
                    for (let t = UP; t <= SET; t += 20) {
                        const m = sky(pace(t)), d = Math.hypot(m.x - p.x, m.y - p.y);
                        if (d < 96)
                            return t;
                        if (d < best) {
                            best = d;
                            bt = t;
                        }
                    }
                    return bt;
                };
                for (const x of h.parts.list)
                    S.when(lit(S.at(x.old)), () => { x.turn(); warm(S, x.n); });
                const hpT = h.hp ? lit(S.at(h.hp.seal || h.hp.b)) : 0;
                if (h.hp)
                    S.when(hpT, () => { var _a; return S.move((_a = h.hp) === null || _a === void 0 ? void 0 : _a.seal, [{ transform: 'scale(1)' }, { transform: 'scale(1.16)', offset: .3 }, { transform: 'scale(.97)', offset: .7 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' }); });
                let home = false;
                S.run((t) => {
                    const g = S.g;
                    const night = part(t, 60, 420) * (1 - both(part(t, SET - 60, RISE + 80)));
                    const s = pace(t), m = sky(s);
                    if (night > .004) {
                        g.fillStyle = `rgba(8, 11, 34, ${(.66 * night).toFixed(3)})`;
                        g.fillRect(0, 0, S.w, S.h);
                        if (t < DAWN) {
                            const r = 128 + 44 * (m.k - 1), l = g.createRadialGradient(m.x, m.y, r * .12, m.x, m.y, r);
                            l.addColorStop(0, 'rgba(0, 0, 0, 1)');
                            l.addColorStop(.45, 'rgba(0, 0, 0, .8)');
                            l.addColorStop(1, 'rgba(0, 0, 0, 0)');
                            g.globalCompositeOperation = 'destination-out';
                            g.fillStyle = l;
                            g.fillRect(m.x - r, m.y - r, r * 2, r * 2);
                            g.globalCompositeOperation = 'source-over';
                            S.light(m.x, m.y, r, .2 * night, '196, 210, 255');
                        }
                    }
                    let x = m.x, y = m.y, k = m.k, a = mix(0, -34, Math.sin(Math.PI * Math.min(1, s)));
                    if (t < UP) {
                        const q = part(t, 0, UP);
                        x = nest.x;
                        y = nest.y + Math.sin(q * Math.PI) * 3;
                        k = 1;
                        a = 0;
                    }
                    if (t > DAWN) {
                        const q = out(part(t, RISE, IN), 2.1);
                        x = nest.x;
                        y = mix(floor + MOON.r + 6, nest.y, q) - Math.sin(q * Math.PI) * 5;
                        k = 1;
                        a = 0;
                    }
                    moon.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${a.toFixed(1)}deg) scale(${k.toFixed(3)}) translate(${-MOON.x}px, ${-MOON.y}px)`;
                    if (h.hp && t >= hpT)
                        h.hp.put(out(part(t, hpT, hpT + 340)));
                    if (t >= IN && !home) {
                        home = true;
                        hole === null || hole === void 0 ? void 0 : hole.remove();
                        show();
                        cut.remove();
                        press(S, own, 1.2);
                        const z = own === null || own === void 0 ? void 0 : own.querySelector('.is-z');
                        if (z)
                            S.move(z, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 60, fill: 'backwards' });
                        shove(S, nest, { push: 5, far: 80, ms: 240, skip: (n) => n === btn });
                    }
                    return t < IN + 380;
                });
            } };
    },
};
function zed(g, x, y, w, a, o) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.lineCap = g.lineJoin = 'round';
    for (const [c, k] of ([['rgba(18, 13, 21, .55)', .42], ['#f6dca3', .2]])) {
        g.globalAlpha = o;
        g.strokeStyle = c;
        g.lineWidth = w * k;
        g.beginPath();
        g.moveTo(-w / 2, -w * .53);
        g.lineTo(w / 2, -w * .53);
        g.lineTo(-w / 2, w * .53);
        g.lineTo(w / 2, w * .53);
        g.stroke();
    }
    g.restore();
}
export const restShort = {
    id: 'rest.short',
    when: byCmd('rest.short'),
    pre: keep,
    post: ({ app }, _d, was) => {
        const h = hold(app, was);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop });
                const btn = seen(app, '.rest-moon'), own = (btn === null || btn === void 0 ? void 0 : btn.querySelector('svg')) || null, z = (own === null || own === void 0 ? void 0 : own.querySelector('.is-z')) || null, body = (own === null || own === void 0 ? void 0 : own.querySelector('.is-b')) || null;
                const at = own ? S.at(own) : { l: S.w - 62, t: S.h - 122 };
                const from = { x: at.l + 16, y: at.t + 16 };
                const NOD = 230, FLY = 680, GAP = 85;
                S.move(z, [{ opacity: 0 }, { opacity: 0 }], { duration: 9000 });
                if (body) {
                    (body).style.transformOrigin = `${MOON.x}px ${MOON.y}px`;
                    S.move(body, [{ transform: 'rotate(0)' }, { transform: 'rotate(-24deg)', offset: .3, easing: 'ease-in' }, { transform: 'rotate(-9deg)', offset: .4 }, { transform: 'rotate(-20deg)', offset: .75 }, { transform: 'rotate(0)' }], { duration: 1300, easing: 'ease-in-out' });
                }
                const goals = h.parts.list.map((x) => ({ ...(({ x: a, y: b }) => ({ x: a, y: b }))(S.at(x.old)), hit: () => { x.turn(); warm(S, x.n); S.move(x.n, [{ transform: 'scale(1)' }, { transform: 'scale(1.06)', offset: .4 }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' }); } }));
                let hpT = 1e9;
                if (h.hp)
                    goals.push({ ...(({ x: a, y: b }) => ({ x: a, y: b }))(S.at(h.hp.seal || h.hp.b)), hit: () => { var _a; hpT = S.now; S.move((_a = h.hp) === null || _a === void 0 ? void 0 : _a.seal, [{ transform: 'scale(1)' }, { transform: 'scale(1.14)', offset: .4 }, { transform: 'none' }], { duration: 460, easing: 'ease-in-out' }); } });
                goals.sort((a, b) => b.y - a.y);
                const most = 7;
                if (!goals.length)
                    goals.push({ x: from.x - 60, y: from.y - 190 }, { x: from.x - 24, y: from.y - 270 });
                const zs = goals.slice(0, most).map((g, i) => ({ g, more: goals.filter((_, j) => j >= most && j % most === i), at: NOD + i * GAP }));
                let last = 0;
                zs.forEach((x, i) => { const t = x.at + FLY; last = Math.max(last, t); if (x.g.hit)
                    S.when(t - 60, () => { var _a, _b, _c; (_b = (_a = x.g).hit) === null || _b === void 0 ? void 0 : _b.call(_a); for (const m of x.more)
                        (_c = m.hit) === null || _c === void 0 ? void 0 : _c.call(m); }); void i; });
                S.when(last + 60, () => { S.move(z, [{ opacity: 0 }, { opacity: 1 }], { duration: 360, fill: 'both' }); });
                S.run((t) => {
                    zs.forEach((x, i) => {
                        const q = part(t, x.at, x.at + FLY);
                        if (q <= 0 || q >= 1)
                            return;
                        const e = mix(q, both(q), .8), w = mix(7, 19, out(q, 1.6));
                        const sway = Math.sin(q * 7 + i * 1.7) * 13 * Math.sin(q * Math.PI);
                        zed(S.g, mix(from.x, x.g.x, inn(e, 1.25)) + sway, mix(from.y, x.g.y, e), w, Math.sin(q * 6 + i) * .22, part(q, 0, .12) * (1 - part(q, .86, 1)));
                    });
                    if (h.hp && t >= hpT)
                        h.hp.put(both(part(t, hpT, hpT + 420)));
                    return t < last + 520;
                });
            } };
    },
};
