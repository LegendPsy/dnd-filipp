// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/ties.js
import { stage, part, mix, inn, out, both, rnd, RAMP, shove, press, warm, seen, oldParts, holdParts, NOW, nowRow } from './kit.js';
import { onMeGroup } from '../onme-groups.js';
import { GIFTS } from '../../format/gifts.js';
import { HOLDS, PART_WAYS } from './parts/index.js';
import { hold, held, metaIn, placeOf } from './panel.js';
import { wide } from '../wide-mode.js';
const SPENT = `${NOW}, .ft-card, .tk-slot`;
const conc = (s) => { var _a, _b; return ((_b = (_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.conc) === null || _b === void 0 ? void 0 : _b.id) || ''; };
export const swapped = ({ a, b, cmds }) => !!conc(a) && !conc(b) && (cmds || []).some((c) => { var _a, _b; return c.t === 'use' && !c.off && PART_WAYS[c.act] && ((_b = (_a = b.hero.state) === null || _a === void 0 ? void 0 : _a.act) === null || _b === void 0 ? void 0 : _b.some((x) => x.id === c.act)); });
export const focusOn = {
    id: 'ties.focus',
    keep: true,
    when: ({ a, b, cmds, dice }) => {
        var _a;
        if (!conc(b) || conc(a) === conc(b))
            return null;
        const cast = [...(cmds || [])].reverse().find((c) => c.t === 'cast' && !c.off), way = (_a = cast === null || cast === void 0 ? void 0 : cast.opts) === null || _a === void 0 ? void 0 : _a.withWay, o = held(b, conc(b));
        return { id: conc(b), opts: way ? { ...o, withWay: way } : o, meta: metaIn(cast, dice), flat: !!HOLDS[conc(b)] };
    },
    pre: ({ app }) => oldParts(app, SPENT),
    post: ({ app, rules, cmds, tap }, { id, opts, meta }, was) => {
        var _a;
        const now = nowRow(app), line = !!(now === null || now === void 0 ? void 0 : now.matches('.ft-now')), own = (_a = now === null || now === void 0 ? void 0 : now.querySelector('.ft-conc-g')) === null || _a === void 0 ? void 0 : _a.getBoundingClientRect(), o = app.getBoundingClientRect();
        const tileOf = () => pressed(app, [id, ...cmds.map((x) => x.act)]) || pressed(app, [tap || '']);
        const h = holdParts(app, was, SPENT);
        if (!now && !(wide() && tileOf())) {
            h.drop();
            return null;
        }
        return { drop: h.drop, go: () => {
                let tile = tileOf();
                if (!tile) {
                    if (!line)
                        for (const x of h.list)
                            if (x.n.matches(NOW))
                                x.turn();
                    tile = nowRow(app);
                }
                if (!tile) {
                    h.drop();
                    return;
                }
                const S = stage(app, { end: h.drop }), row = () => nowRow(app), n = row(), p = n && S.at(n), host = (tile.closest('.sheet-pane') || seen(app, '.sheet-pane'));
                const at = !p ? null : !line && (own === null || own === void 0 ? void 0 : own.width) ? { x: own.x - o.x + own.width / 2, y: own.y - o.y + own.height / 2 } : { x: p.l + 18, y: p.y };
                hold({ S, g: S.g, host, tile, h, d: { kind: 'hold', id, opts, meta }, rules, seat: at && { n: row, ...at, sign: '.ft-conc-g' } });
            } };
    },
};
export function pressed(app, ids) {
    const q = ids.filter(Boolean).map((x) => `${placeOf(x, '.sheet-pane ')}, .sheet-pane .ft-card[data-does~="${CSS.escape(x)}"]`).join(', ');
    const open = (n) => { const r = n.getBoundingClientRect(), top = r.width ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null; return !!top && (n.contains(top) || top === app); };
    return q ? ([...app.querySelectorAll(q)].find(open) || null) : null;
}
export const focusOff = {
    id: 'ties.lost',
    when: (n) => (conc(n.a) && !conc(n.b) && !swapped(n) ? { id: conc(n.a) } : null),
    pre: ({ app }) => oldParts(app, NOW),
    post: ({ app }, _d, was) => {
        const h = holdParts(app, was, NOW);
        if (!nowRow(app)) {
            h.drop();
            return null;
        }
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, tile = (nowRow(app)), p = S.at(tile), ic = tile.querySelector('.ft-conc-g'), c = ic ? S.at(ic) : { x: p.l + 18, y: p.y }, SNAP = 210;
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
                            const n = nowRow(app), big = (n === null || n === void 0 ? void 0 : n.matches('.nw')) ? .25 : 1;
                            S.move(n, [{ transform: `scale(${1 + .05 * big}, ${1 + .14 * big})` }, { transform: `scale(${1 - .03 * big}, ${1 - .07 * big})`, offset: .35 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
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
export function ring(g, foe, x, y, w, a, spin) {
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
}
const foeOf = (x, rules) => { const g = (GIFTS)[x.gift]; return g ? onMeGroup({ ...g, id: x.gift }, true) === 'foe' : !!x.spell && onMeGroup({ ...rules.spells[x.spell], id: x.spell }, false) === 'foe'; };
export const laid = {
    id: 'ties.laid',
    when: ({ a, b, rules }) => { const was = new Set(others(a).map((x) => x.id)), x = others(b).find((y) => !was.has(y.id)); return x ? { foe: foeOf(x, rules) } : null; },
    pre: ({ app }) => oldParts(app, `${NOW}, .vit-ac`),
    post: ({ app }, { foe }, was) => {
        const h = holdParts(app, was, `${NOW}, .vit-ac`);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, pic = seen(app, '.ch-pic'), p = pic ? S.at(pic) : { x: 70, y: 50, w: 100, h: 90, l: 20, t: 5 };
                const HIT = foe ? 400 : 460, GO = HIT + 190, LAND = GO + 230, END = LAND + 320, W = p.w * .56, n0 = nowRow(app), to = n0 ? S.at(n0) : { x: p.x, y: p.y + 60 };
                let hit = false, land = false;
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
                            ring(g, foe, mix(p.x, to.x, go), mix(p.y + 4, to.y, go), mix(mix(p.w * 1.7, W, q), 16, go), part(t, 0, 120), t / 300 * (1 - q) + go * 3);
                        }
                        else {
                            const q = 1 - (1 - part(t, 0, HIT)) ** 1.6;
                            S.light(p.x, p.y, 100, .5 * part(t, HIT - 120, HIT) * (1 - part(t, HIT, HIT + 300)));
                            ring(g, foe, mix(p.x, to.x, go), mix(mix(-60, p.y - p.h * .12, q), to.y, go) - Math.sin(go * Math.PI) * 26, mix(W, 14, go), part(t, 0, 120), t / 420);
                        }
                    }
                    if (!land && t >= LAND) {
                        land = true;
                        h.drop();
                        const n = nowRow(app);
                        press(S, n, 1);
                        warm(S, n);
                        shove(S, to, { push: 6, far: 110, skip: (x) => x === n });
                    }
                    return t < END;
                });
            } };
    },
};
export { back } from './back.js';
