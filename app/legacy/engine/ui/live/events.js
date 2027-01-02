// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/events.js
import { stage, part, mix, inn, out, both, rnd, RAMP, shove, press, warm, seen, oldParts, holdParts } from './kit.js';
import { shot, place } from './shot.js';
import { shards, sand } from './bits.js';
import { items, card, slide, spots, PARTS as THINGS } from './things.js';
import { SCENES } from './holds/index.js';
import { OWN } from './panel-own.js';
import { tileFor } from './panel.js';
import { list as pals } from './summon.js';
import { SOULS } from '../../core/souls.js';
const PATCH = '.ft-card, .ps-bar, .ft-cls-g, .p2-st';
const drawn = (id) => SCENES.includes(id) || id in OWN;
const paneOf = (app) => (app.querySelector('.sheet-pane'));
const full = (n) => (n ? [...n.querySelectorAll('.pip.rs-pool:not(.is-spent), .pip.rs-ic:not(.is-spent)')] : []);
function grown({ a, b }) {
    const A = a.sheet.res || {}, B = b.sheet.res || {};
    return Object.keys(B).find((k) => A[k] && B[k].max === A[k].max && B[k].left > A[k].left) || '';
}
export const resBack = {
    id: 'events.res', more: true,
    when: (n) => {
        if (n.cmds.some((c) => c.t === 'rest' || c.t === 'level' || c.t === 'soul.lose'))
            return null;
        const c = n.cmds.find((x) => x.t === 'use' || x.t === 'cast');
        if (c && drawn(c.spell || c.act))
            return null;
        const id = grown(n);
        return id && id !== SOULS ? { id, n: n.b.sheet.res[id].left - n.a.sheet.res[id].left, tap: n.tap } : null;
    },
    pre: ({ app }) => oldParts(app, PATCH),
    post: ({ app }, d, was) => {
        const mine = seen(app, `.sheet-pane :is(.ps-bar, .ft-cls-g, .p2-st)[data-res="${CSS.escape(d.id)}"]`);
        const fresh = ([...app.querySelectorAll(`.sheet-pane :is(${PATCH})`)]).filter((x) => x.getClientRects().length && full(x).length);
        const pics = new Map(fresh.map((x) => [x, full(x)[0]]));
        const o = app.getBoundingClientRect(), pic = [...pics.values()][0];
        const pips = new Map(fresh.map((x) => [x, full(x).map((p) => { const r = p.getBoundingClientRect(); return { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, w: r.width }; })]));
        const src = mine && pics.get(mine) || pic, coin = src && shot((src));
        const h = holdParts(app, was, PATCH), changed = h.list.filter((x) => pips.has(x.n));
        const goal = changed.find((x) => x.n === mine) || changed.find((x) => x.n.matches('.ps-bar, .ft-cls-g, .p2-st')) || changed[0];
        const all = goal ? pips.get(goal.n) || [] : [];
        if (!goal || !coin || !all.length) {
            h.drop();
            return null;
        }
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, had = full(goal.n).length;
                const spots0 = all.length > had ? all.slice(had, had + 6) : Array.from({ length: Math.min(6, d.n) }, () => all[all.length - 1]);
                const tap = d.tap ? tileFor(paneOf(app), d.tap) : null, from = tap && tap !== goal.n ? tap : seen(app, '.ch-pic'), f = from ? S.at(from) : { x: S.w / 2, y: 40, w: 40, h: 40, l: 0, t: 0 };
                const OUT = 130, FLY = 430, STEP = 85, c = S.at(goal.n);
                S.move(from, [{ transform: 'none' }, { transform: 'translateY(4px) scale(.96)', offset: .35 }, { transform: 'translateY(-3px) scale(1.03)', offset: .6 }, { transform: 'none' }], { duration: 330, easing: 'ease-in-out' });
                const run = spots0.map((z, i) => ({ z, at: OUT + i * STEP, side: (i % 2 ? 1 : -1) * rnd(26, 54), hit: false }));
                const end = OUT + (run.length - 1) * STEP + FLY;
                let told = false;
                S.run((t) => {
                    for (const p of run) {
                        const q = part(t, p.at, p.at + FLY);
                        if (q <= 0)
                            continue;
                        if (q < 1) {
                            const e = inn(q, 1.7), len = Math.hypot(p.z.x - f.x, p.z.y - f.y), x = mix(f.x, p.z.x, e) + p.side * Math.sin(q * Math.PI) * .7, y = mix(f.y, p.z.y, e) - Math.sin(q * Math.PI) * Math.min(90, 34 + len * .16);
                            const w = p.z.w * mix(1.9, 1, inn(q, 3)) * Math.min(1, q * 7), turn = (1 - q) * p.side * .09;
                            g.save();
                            g.translate(x, y);
                            g.rotate(turn);
                            g.scale(Math.cos(q * 9) * .25 + .75, 1);
                            g.drawImage(coin.canvas, -w / 2, -w / 2, w, w);
                            g.restore();
                            if (Math.random() < .5)
                                S.crumb(x, y, rnd(-14, 14), rnd(-10, 26), { fall: 60, r: rnd(.4, 1), life: rnd(.18, .36) });
                        }
                        else if (!p.hit) {
                            p.hit = true;
                            if (!told) {
                                told = true;
                                goal.turn();
                                for (const x of h.list)
                                    if (x !== goal) {
                                        const s = S.at(x.n), far = Math.hypot(s.x - c.x, s.y - c.y);
                                        S.when(t + 40 + far / 1.6, () => { x.turn(); if (pips.has(x.n)) {
                                            warm(S, x.n);
                                            press(S, x.n, .35);
                                        } });
                                    }
                            }
                            S.move(goal.n, [{ transform: 'none' }, { transform: 'translateY(3px) scale(.985, .95)', offset: .3 }, { transform: 'none' }], { duration: 170, easing: 'ease-out' });
                            for (let i = 0; i < 9; i++)
                                S.crumb(p.z.x, p.z.y, rnd(-120, 120), rnd(-150, 10), { r: rnd(.4, 1.2), life: rnd(.18, .4) });
                        }
                        S.light(p.z.x, p.z.y, 26, .6 * (t > p.at + FLY ? 1 - part(t, p.at + FLY, p.at + FLY + 260) : 0));
                    }
                    return t < end + 320;
                });
            } };
    },
};
const STONE = /stone|gem|crystal|glass|orb|bead|figurine|statue|bone|skull|egg|pearl|horn|tooth/, METAL = /ring|rod|sword|blade|axe|mace|hammer|dagger|spear|armor|shield|amulet|medal|crown|chain|key|bracer|helm|iron|silver|gold|cube/;
export function madeOf(rules, it) {
    var _a, _b;
    const r = ((_b = (_a = rules.items) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, it.id)) || {}, w = `${it.id} ${it.base || ''} ${r.cat || ''}`;
    return STONE.test(w) ? 'shard' : METAL.test(w) ? 'rust' : 'ash';
}
function grey(cv, tint) {
    const c = document.createElement('canvas');
    c.width = cv.width;
    c.height = cv.height;
    const g = (c.getContext('2d'));
    g.drawImage(cv, 0, 0);
    g.globalCompositeOperation = 'saturation';
    g.fillStyle = '#808080';
    g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'soft-light';
    g.fillStyle = tint;
    g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(cv, 0, 0);
    return c;
}
function sparkAt(tile, p, o) {
    const n = tile.querySelector('.ft-res-n, .ft-res, .pip'), r = n === null || n === void 0 ? void 0 : n.getBoundingClientRect();
    return (r === null || r === void 0 ? void 0 : r.width) ? { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 } : { x: p.l + p.w - 18, y: p.t + p.h / 2 };
}
const itsTile = (app, uid, tap) => card(app, uid) || (tap ? tileFor(paneOf(app), tap) : null);
const old = ({ app, tap }, uid) => {
    const n = itsTile(app, uid, tap), pic = n && shot(n), o = app.getBoundingClientRect();
    return n && pic ? { pic, dot: sparkAt(n, place(app, pic), o) } : null;
};
const casts = (n) => n.cmds.some((c) => c.t === 'cast' || c.t === 'use' || c.t === 'item.charges');
export const lastCharge = {
    id: 'events.last',
    when: (n) => {
        if (!casts(n))
            return null;
        const now = new Set(items(n.b.hero).map((x) => x.uid)), x = items(n.a.hero).find((y) => { var _a, _b, _c, _e, _f; return !now.has(y.uid) && ((_f = (_e = (_c = (_b = (_a = n.rules.items) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, y.id)) === null || _c === void 0 ? void 0 : _c.magic) === null || _e === void 0 ? void 0 : _e.charges) === null || _f === void 0 ? void 0 : _f.last); });
        return x && itsTile(n.app, x.uid, n.tap) ? { uid: x.uid, of: madeOf(n.rules, x) } : null;
    },
    pre: (n, { uid }) => ({ parts: oldParts(n.app, THINGS), at: spots(n.app), was: old(n, uid) }),
    post: ({ app }, { uid, of }, was) => {
        const h = holdParts(app, was.parts, THINGS);
        if (!was.was) {
            h.drop();
            return null;
        }
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, { pic, dot } = was.was, p = place(app, pic), DIE = 250, GO = 330;
                const dead = grey(pic.canvas, of === 'rust' ? '#8a4a24' : of === 'ash' ? '#6d625c' : '#8d96a8');
                const fall = of === 'shard' ? shards(g, dead, p, { at: GO, from: dot, nx: 7, ny: 3, v: 110, up: 70, life: 760, speed: .9 })
                    : of === 'rust' ? sand(g, dead, p, { at: GO, ms: 360, cell: 4, wind: { x: 12, y: 30 }, fall: 1500, life: 620 })
                        : sand(g, dead, p, { at: GO, ms: 520, cell: 3, wind: { x: 34, y: -46 }, fall: 30, life: 820, up: true });
                slide(S, was.at, [uid], of === 'shard' ? 620 : 760);
                let hit = false;
                S.run((t) => {
                    const q = part(t, 110, DIE);
                    if (t < GO) {
                        g.drawImage(pic.canvas, p.l, p.t, p.w, p.h);
                        g.globalAlpha = q;
                        g.drawImage(dead, p.l, p.t, p.w, p.h);
                        g.globalAlpha = 1;
                        const k = Math.sin(part(t, 0, DIE) * Math.PI);
                        S.light(dot.x, dot.y, 54 * k, .8 * k, '143, 240, 184');
                    }
                    const more = t >= GO ? fall(t) : true;
                    if (t >= GO && of === 'ash') {
                        const y = p.t + p.h * (1 - part(t, GO, GO + 520));
                        if (t < GO + 520)
                            for (let i = 0; i < 2; i++)
                                S.crumb(p.l + rnd(4, p.w - 4), y + rnd(-3, 3), rnd(-10, 26), rnd(-70, -14), { ramp: RAMP.steel, fall: -30, r: rnd(.4, 1.1), life: rnd(.2, .5) });
                    }
                    if (t >= GO && !hit) {
                        hit = true;
                        if (of !== 'ash')
                            shove(S, dot, { push: of === 'shard' ? 8 : 4, far: 130, ms: 260, skip: (n) => n.matches('[data-uid]') });
                        if (of === 'rust')
                            for (let i = 0; i < 26; i++)
                                S.crumb(p.l + rnd(0, p.w), p.t + p.h, rnd(-60, 60), rnd(-60, 60), { ramp: [[.4, '#d08a58'], [1, '#6e4128']], r: rnd(.6, 1.6), fall: 1300 });
                    }
                    if (t > 700)
                        h.drop();
                    return more;
                });
            } };
    },
};
export const turnedInto = {
    id: 'events.into',
    when: (n) => {
        if (!casts(n))
            return null;
        const now = new Map(items(n.b.hero).map((x) => [x.uid, x])), x = items(n.a.hero).find((y) => { var _a, _b, _c, _e, _f; return now.has(y.uid) && now.get(y.uid).id !== y.id && ((_f = (_e = (_c = (_b = (_a = n.rules.items) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, y.id)) === null || _c === void 0 ? void 0 : _c.magic) === null || _e === void 0 ? void 0 : _e.charges) === null || _f === void 0 ? void 0 : _f.last); });
        return x && itsTile(n.app, x.uid, n.tap) ? { uid: x.uid } : null;
    },
    pre: (n, { uid }) => ({ parts: oldParts(n.app, THINGS), at: spots(n.app), was: old(n, uid) }),
    post: ({ app }, { uid }, was) => {
        const h = holdParts(app, was.parts, THINGS), tile = card(app, uid);
        if (!was.was) {
            h.drop();
            return null;
        }
        const show = tile ? tile.style.visibility : '';
        if (tile)
            tile.style.visibility = 'hidden';
        const drop = () => { h.drop(); if (tile)
            tile.style.visibility = show; };
        return { drop, go: () => {
                const S = stage(app, { end: drop }), g = S.g, { pic, dot } = was.was, p = place(app, pic), CRACK = 90, OPEN = 420;
                const crust = shards(g, pic.canvas, p, { at: OPEN, from: dot, nx: 8, ny: 3, v: 90, up: 110, life: 700, speed: .8, edge: 'rgba(255, 246, 222, .75)' });
                const cracks = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.28 + rnd(-.25, .25); const l = [dot]; let x = dot.x, y = dot.y; for (let k = 0; k < 14; k++) {
                    x += Math.cos(a + rnd(-.6, .6)) * p.w / 12;
                    y += Math.sin(a + rnd(-.6, .6)) * p.h / 5;
                    l.push({ x, y });
                } return l; });
                slide(S, was.at, [], OPEN + 330);
                let open = false;
                S.run((t) => {
                    if (t < OPEN) {
                        const s = part(t, CRACK, OPEN), jig = s > 0 ? Math.sin(t * .11) * 1.4 * s : 0;
                        g.save();
                        g.translate(jig, 0);
                        g.drawImage(pic.canvas, p.l, p.t, p.w, p.h);
                        g.beginPath();
                        g.roundRect(p.l, p.t, p.w, p.h, 12);
                        g.clip();
                        g.lineJoin = 'round';
                        for (const [w, col, dy] of ([[2.6, 'rgba(12, 9, 16, .8)', 0], [.9, 'rgba(255, 244, 214, .85)', 1]]))
                            for (const l of cracks) {
                                const n = s * (l.length - 1);
                                g.strokeStyle = col;
                                g.lineWidth = w;
                                g.beginPath();
                                g.moveTo(l[0].x, l[0].y + dy);
                                for (let i = 1; i <= n; i++)
                                    g.lineTo(l[i].x, l[i].y + dy);
                                g.stroke();
                            }
                        g.restore();
                        const k = Math.sin(part(t, 0, 200) * Math.PI);
                        S.light(dot.x, dot.y, 48 * k, .7 * k, '143, 240, 184');
                        return true;
                    }
                    if (!open) {
                        open = true;
                        drop();
                        if (tile)
                            warm(S, tile);
                        shove(S, dot, { push: 6, far: 120, skip: (x) => x.matches('[data-uid]') });
                    }
                    return crust(t) || t < OPEN + 660;
                });
            } };
    },
};
const LOOSE = '.ft-now, .sm2-now, .sm2-one';
export const palLoose = {
    id: 'events.loose',
    when: ({ a, b, app }) => { const now = new Map(pals(b).map((x) => [x.uid, x])), x = pals(a).find((s) => { var _a; return !s.loose && ((_a = now.get(s.uid)) === null || _a === void 0 ? void 0 : _a.loose); }); return x && a.tab === 'summon' && b.tab === 'summon' && seen(app, '.sm2-face') ? { uid: x.uid } : null; },
    pre: ({ app }) => oldParts(app, LOOSE),
    post: ({ app }, _d, was) => {
        const h = holdParts(app, was, LOOSE);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, pic = seen(app, '.ch-pic'), face = seen(app, '.sm2-face');
                const c = S.at((face)), pane = S.at(paneOf(app)), hand = { x: Math.min(pane.l + pane.w - 6, c.x + 420), y: c.y + Math.min(250, pane.h * .42) };
                const T1 = 190, T2 = 430, T3 = 690, L = Math.hypot(hand.x - c.x, hand.y - c.y), ux = (hand.x - c.x) / L, uy = (hand.y - c.y) / L, R = c.w * .46;
                const cut = .42, frays = [.3, .42, .47, .6].map((q, i) => ({ q, at: i < 2 ? T1 : T2, s: i % 2 ? 1 : -1 }));
                const tug = (t) => [[T1, 7], [T2, 11], [T3, 15]].reduce((s, [at, k]) => s + k * (t < at ? inn(part(t, at - 80, at), 2) : (t < T3 ? 1 : 1) * Math.exp(-(t - at) / 90) * Math.cos((t - at) / 34)), 0);
                S.move(pic, [{ transform: 'none' }, { transform: `translate(${-ux * 7}px, ${-uy * 7}px) rotate(-4deg)`, offset: T1 / 1250 }, { transform: 'none', offset: 280 / 1250 }, { transform: `translate(${-ux * 11}px, ${-uy * 11}px) rotate(-7deg)`, offset: T2 / 1250 }, { transform: 'translate(2px, 1px)', offset: 530 / 1250 },
                    { transform: `translate(${-ux * 15}px, ${-uy * 15}px) rotate(-10deg)`, offset: T3 / 1250, easing: 'ease-out' }, { transform: `translate(${-ux * 24}px, ${-uy * 24}px) rotate(8deg)`, offset: 790 / 1250 }, { transform: 'translate(3px, 1px) rotate(-3deg)', offset: 960 / 1250 }, { transform: 'none' }], { duration: 1250, easing: 'ease-in' });
                const rope = (P, thin) => {
                    g.lineCap = 'round';
                    g.lineJoin = 'round';
                    const line = (w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); P.forEach((z, i) => (i ? g.lineTo(z.x, z.y) : g.moveTo(z.x, z.y))); g.stroke(); };
                    line(7.5 * thin, 'rgba(12, 9, 16, .75)');
                    line(5 * thin, '#a8793c');
                    line(2.2 * thin, '#f1cf8d');
                    g.strokeStyle = 'rgba(64, 38, 18, .8)';
                    g.lineWidth = 1.2;
                    for (let i = 1; i < P.length; i++) {
                        const dx = P[i].x - P[i - 1].x, dy = P[i].y - P[i - 1].y, d = Math.hypot(dx, dy) || 1, nx = -dy / d * 2.6 * thin, ny = dx / d * 2.6 * thin;
                        g.beginPath();
                        g.moveTo(P[i].x - nx, P[i].y - ny);
                        g.lineTo(P[i].x + nx + dx * .7, P[i].y + ny + dy * .7);
                        g.stroke();
                    }
                };
                let snap = false;
                const N = Math.round(L / 7);
                S.run((t) => {
                    const grow = out(part(t, 0, 90), 2), k = tug(Math.min(t, T3)), sx = c.x + ux * (R - k), sy = c.y + uy * (R - k);
                    if (t < T3) {
                        const hum = Math.max(0, 1 - Math.min(...[T1, T2].map((a) => (t < a ? 999 : t - a))) / 200) * 5;
                        const P = [];
                        for (let i = 0; i <= N; i++) {
                            const q = i / N, w = Math.sin(q * Math.PI) * (Math.sin(t * .09 + q * 9) * hum + 9 * (1 - part(t, 60, T1)));
                            P.push({ x: mix(hand.x, mix(hand.x, sx, q), grow) - uy * w, y: mix(hand.y, mix(hand.y, sy, q), grow) + ux * w });
                        }
                        rope(P, 1 - .16 * part(t, T1, T1 + 30) - .2 * part(t, T2, T2 + 30));
                        g.strokeStyle = '#d8a95e';
                        g.lineWidth = 1.3;
                        for (const f of frays)
                            if (t > f.at) {
                                const z = P[Math.round((1 - f.q) * N)], q = out(part(t, f.at, f.at + 110)), a = Math.atan2(uy, ux) + f.s * (.5 + 1.1 * q);
                                g.beginPath();
                                g.moveTo(z.x, z.y);
                                g.quadraticCurveTo(z.x + Math.cos(a) * 9, z.y + Math.sin(a) * 9, z.x + Math.cos(a + f.s * .7) * 17 * q, z.y + Math.sin(a + f.s * .7) * 17 * q);
                                g.stroke();
                            }
                    }
                    else {
                        if (!snap) {
                            snap = true;
                            h.drop();
                            const z = { x: mix(sx, hand.x, cut), y: mix(sy, hand.y, cut) };
                            for (let i = 0; i < 30; i++)
                                S.crumb(z.x, z.y, rnd(-190, 190), rnd(-190, 120), { ramp: i % 3 ? RAMP.gold : RAMP.paper, r: rnd(.4, 1.5), life: rnd(.25, .6) });
                            shove(S, z, { push: 7, far: 150, skip: (x) => x.classList.contains('ch-pic') });
                            const n = seen(app, '.sm2-now, .ft-now');
                            if (n)
                                warm(S, n, 90);
                        }
                        const s = (t - T3) / 1000, a = 1 - part(t, T3 + 300, T3 + 520);
                        if (a > 0) {
                            g.globalAlpha = a;
                            for (const [own, len] of ([[true, L * (1 - cut)], [false, (L - R) * cut]])) {
                                const n = Math.max(4, Math.round(len / 7)), P = [], curl = 2.6 * out(part(t, T3, T3 + 170)), rec = out(part(t, T3, T3 + 240));
                                for (let i = 0; i <= n; i++) {
                                    const q = i / n, d = q * len * (1 - .4 * rec), bend = curl * q * q * (own ? 1 : -1), A = Math.atan2(uy, ux) + (own ? Math.PI : 0) + bend * .55, b = own ? hand : { x: sx - ux * 14 * rec, y: sy - uy * 14 * rec };
                                    P.push({ x: b.x + Math.cos(A) * d, y: b.y + Math.sin(A) * d + (own ? 900 * s * s : 420 * s * s * q) });
                                }
                                rope(P, .9);
                            }
                            g.globalAlpha = 1;
                        }
                    }
                    return t < 1250;
                });
            } };
    },
};
function wisp(g, tail, r, a) {
    if (a <= 0 || r < .3 || tail.length < 2)
        return;
    const n = tail.length - 1, z = tail[n];
    g.save();
    g.lineCap = 'round';
    for (const [w, col, k] of ([[2.7, '108, 168, 178', .16], [1.6, '164, 224, 220', .34], [.9, '236, 255, 250', .85]]))
        for (let i = 1; i <= n; i++) {
            const q = i / n;
            g.strokeStyle = `rgba(${col}, ${a * k * q * q})`;
            g.lineWidth = Math.max(.4, r * w * q ** 1.3 * 1.7);
            g.beginPath();
            g.moveTo(tail[i - 1].x, tail[i - 1].y);
            g.lineTo(tail[i].x, tail[i].y);
            g.stroke();
        }
    if (r > 4) {
        const d = { x: z.x - tail[n - 1].x, y: z.y - tail[n - 1].y }, s = Math.sign(d.x || 1);
        g.fillStyle = `rgba(28, 44, 52, ${a * .9})`;
        for (const e of [-1, 1]) {
            g.beginPath();
            g.ellipse(z.x + e * r * .32 + s * r * .14, z.y - r * .06, r * .13, r * .24, 0, 0, 6.29);
            g.fill();
        }
    }
    g.restore();
}
const SOUL = ([[.3, '#f2fffb'], [.65, '#a4e0dc'], [1, '#5b98a4']]);
const BAR = '.ps-bar.is-soul';
const soulsLeft = (s) => { var _a, _b; return (_b = (_a = s.sheet.res) === null || _a === void 0 ? void 0 : _a[SOULS]) === null || _b === void 0 ? void 0 : _b.left; };
export const soul = {
    id: 'events.soul',
    when: (n) => {
        const A = soulsLeft(n.a), B = soulsLeft(n.b), c = n.cmds.find((x) => x.t === 'soul.name' || x.t === 'soul.lose' || x.t === 'use' && x.act === 'soul-trinket');
        if (!c || A === undefined || B === undefined || !seen(n.app, BAR))
            return null;
        if (c.t === 'use' && n.tap === c.act)
            return null;
        if (c.t === 'soul.name')
            return { k: 'name', i: c.i };
        return B > A ? { k: 'in', i: A } : B < A ? { k: 'lost', i: A - 1 } : null;
    },
    pre: ({ app }) => oldParts(app, BAR),
    post: ({ app }, { k, i }, was) => {
        const h = holdParts(app, was, BAR);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, bar = (seen(app, BAR)), p = S.at(bar), pips = bar.querySelectorAll('.pip'), pip = pips[i], z = pip ? S.at(pip) : { ...p, w: 14 };
                const pane = S.at(paneOf(app));
                const trail = (way, t, ms = 260) => Array.from({ length: 15 }, (_, j) => way(Math.max(0, t - ms * (1 - j / 14))));
                const sock = (s) => { const n = seen(app, BAR); return n && S.move(n.querySelectorAll('.pip')[i], [{ transform: 'none' }, { transform: `scale(${1 + s})`, offset: .3 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); };
                if (k === 'in') {
                    const IN = 860, x0 = pane.l + pane.w * (z.x > pane.l + pane.w / 2 ? .1 : .9), y0 = Math.max(pane.t + 30, z.y - 270);
                    const way = (t) => { const q = part(t, 0, IN), e = inn(q, 2.4), a = q * 7.5, r = Math.sin(q * Math.PI) * 58 * (1 - e); return { x: mix(x0, z.x, mix(q * .5, 1, e)) + Math.cos(a) * r, y: mix(y0, z.y, mix(q * .34, 1, e)) + Math.sin(a) * r * .7 }; };
                    let shut = false;
                    S.run((t) => {
                        if (t < IN) {
                            const near = inn(part(t, 380, IN), 2);
                            S.light(z.x, z.y, 34, .4 * near, '164, 224, 220');
                            wisp(g, trail(way, t, mix(210, 330, near)), mix(9.5, 3.4, near), Math.min(1, t / 160));
                            if (Math.random() < .5) {
                                const w = way(t);
                                S.crumb(w.x, w.y, rnd(-20, 20), rnd(-14, 30), { ramp: SOUL, fall: 20, r: rnd(.4, 1.1), life: rnd(.25, .5) });
                            }
                        }
                        else if (!shut) {
                            shut = true;
                            h.drop();
                            sock(.7);
                            press(S, seen(app, BAR), .3);
                            shove(S, z, { push: 5, far: 110, skip: (n) => n.matches(BAR) });
                            for (let j = 0; j < 20; j++) {
                                const a = j / 20 * 6.28;
                                S.crumb(z.x, z.y, Math.cos(a) * rnd(50, 150), Math.sin(a) * rnd(40, 130), { ramp: SOUL, fall: 90, r: rnd(.4, 1.2), life: rnd(.25, .5) });
                            }
                        }
                        if (t >= IN)
                            S.light(z.x, z.y, 44, .7 * (1 - part(t, IN, IN + 380)), '164, 224, 220');
                        return t < IN + 400;
                    });
                }
                else if (k === 'name') {
                    const up = (t) => (t < 800 ? out(part(t, 90, 380), 2.4) : 1 - inn(part(t, 800, 1010), 2));
                    const way = (t) => ({ x: z.x + Math.sin(t / 130) * 3.4 * up(t), y: z.y - 36 * up(t) + 7 * Math.sin(part(t, 500, 700) * Math.PI) });
                    h.drop();
                    let shut = false;
                    S.when(70, () => sock(.35));
                    S.run((t) => {
                        const u = up(t), w = way(t);
                        if (u > .02) {
                            S.light(w.x, w.y, 44, .34 * u, '164, 224, 220');
                            wisp(g, Array.from({ length: 12 }, (_, j) => { const q = j / 11; return { x: mix(z.x, w.x, q) + Math.sin(t / 110 + q * 4) * 2.6 * (1 - q) * u, y: mix(z.y, w.y, q) }; }), 8.4 * Math.min(1, u * 1.6), Math.min(1, u * 2));
                        }
                        if (t > 1000 && !shut) {
                            shut = true;
                            sock(.4);
                            for (let j = 0; j < 8; j++)
                                S.crumb(z.x, z.y, rnd(-60, 60), rnd(-90, 10), { ramp: SOUL, fall: 160, r: rnd(.4, 1), life: rnd(.2, .4) });
                        }
                        return t < 1240;
                    });
                }
                else {
                    const pic = pip && shot((pip)), HIT = 210, q0 = pic && { l: z.x - z.w / 2, t: z.y - z.w / 2, w: z.w, h: z.w }, bits = pic && q0 && shards(g, pic.canvas, q0, { at: HIT, nx: 3, ny: 3, v: 80, up: 60, life: 620 });
                    const way = (t) => { const q = part(t, HIT, 1250); return { x: z.x + Math.sin(q * 8) * 26 * Math.min(1, q * 2.4), y: z.y - 210 * inn(q, 1.35) }; };
                    S.move(pip, Array.from({ length: 7 }, (_, j) => ({ transform: `translateX(${j % 6 ? (j % 2 ? 2.2 : -2.2) : 0}px)` })), { duration: HIT });
                    let broke = false;
                    S.run((t) => {
                        if (t >= HIT && !broke) {
                            broke = true;
                            h.drop();
                            press(S, seen(app, BAR), .25);
                            for (let j = 0; j < 14; j++)
                                S.crumb(z.x, z.y, rnd(-120, 120), rnd(-130, 30), { ramp: SOUL, r: rnd(.4, 1.1) });
                        }
                        if (t >= HIT) {
                            bits === null || bits === void 0 ? void 0 : bits(t);
                            wisp(g, trail(way, t, 300), mix(3.5, 9, part(t, HIT, HIT + 180)), Math.min(1, part(t, HIT, HIT + 90)) * (1 - part(t, 900, 1250)));
                        }
                        return t < 1260;
                    });
                }
            } };
    },
};
export function flag(g, k, open, wave) {
    const H = 46 * k, W = 27 * k * open, y = -H + 1.5 * k, h = 17 * k;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    if (W > 1) {
        const bend = (q) => Math.sin(q * 3.6 + wave) * 2.6 * k * q;
        g.beginPath();
        g.moveTo(0, y);
        for (let i = 1; i <= 8; i++)
            g.lineTo(W * i / 8, y + bend(i / 8));
        g.lineTo(W * .72, y + h / 2 + bend(.72));
        g.lineTo(W, y + h + bend(1));
        for (let i = 7; i >= 0; i--)
            g.lineTo(W * i / 8, y + h + bend(i / 8));
        g.closePath();
        const c = g.createLinearGradient(0, y, W, y + h);
        c.addColorStop(0, '#8f2f2c');
        c.addColorStop(.45, '#d9574c');
        c.addColorStop(.75, '#a93a34');
        c.addColorStop(1, '#e06a58');
        g.strokeStyle = 'rgba(16, 10, 16, .85)';
        g.lineWidth = 2.4 * k;
        g.stroke();
        g.fillStyle = c;
        g.fill();
    }
    for (const [w, col, dx] of ([[4.8, 'rgba(16, 10, 16, .9)', 0], [2.8, '#8d6a43', 0], [.9, '#f0d6a4', -.7]])) {
        g.strokeStyle = col;
        g.lineWidth = w * k;
        g.beginPath();
        g.moveTo(dx * k, 0);
        g.lineTo(dx * k, -H);
        g.stroke();
    }
}
const marks = (s) => { var _a; return new Map((((_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).filter((x) => { var _a; return (_a = x.opts) === null || _a === void 0 ? void 0 : _a.foe; }).map((x) => [x.id, `${x.opts.foe} ${x.opts.foe2 || ''}`])); };
export const mark = {
    id: 'events.mark',
    when: (n) => {
        const c = n.cmds.find((x) => x.t === 'mark.move' || x.t === 'use' && x.act);
        if (!c || c.off || n.dice)
            return null;
        const id = c.t === 'use' ? c.act : c.id, A = marks(n.a), B = marks(n.b), to = B.get(id);
        if (!to || to === A.get(id) || c.t === 'use' && drawn(id))
            return null;
        const pane = paneOf(n.app);
        return tileFor(pane, id) || n.tap && tileFor(pane, n.tap) ? { id, tap: n.tap, move: A.has(id) } : null;
    },
    pre: ({ app }) => oldParts(app, '.ft-card, .ft-now'),
    post: ({ app }, { id, tap, move }, was) => {
        const h = holdParts(app, was, '.ft-card, .ft-now');
        return { drop: h.drop, go: () => {
                const pane = paneOf(app), tile = tileFor(pane, id) || (tap ? tileFor(pane, tap) : null), S = stage(app, { end: h.drop }), g = S.g;
                if (!tile) {
                    S.end();
                    return;
                }
                const p = S.at(tile), a = { x: p.l + p.w * .26, y: p.y + 4 }, z = { x: p.l + p.w * (move ? .74 : .5), y: p.y + 4 }, K = Math.min(1.35, p.h / 44), PULL = move ? 230 : 0, HIT = PULL + (move ? 440 : 250), END = HIT + 640, LIE = { x: 0, y: 0 };
                let hit = false, up = !move;
                S.run((t) => {
                    g.save();
                    if (move && t < PULL) {
                        const q = part(t, 0, PULL);
                        g.translate(a.x, a.y - 14 * inn(part(t, 140, PULL), 2));
                        g.rotate(Math.sin(q * 11) * .2 * (1 - q * .4));
                        flag(g, K * out(part(t, 0, 60)), 1, t / 90);
                    }
                    else if (t < HIT) {
                        const q = part(t, PULL, HIT), top = 104;
                        const x = move ? mix(a.x, z.x, both(q)) : z.x + 26 * (1 - q), y = move ? mix(a.y - 14, z.y, inn(q, 2.6)) - Math.sin(Math.min(1, q * 1.12) * Math.PI) * top * (q < .89 ? 1 : 0) : z.y - 150 * (1 - inn(q, 2.4));
                        g.translate(x, y);
                        g.rotate(move ? Math.sin(q * Math.PI) * .55 : .42 * (1 - q));
                        flag(g, K * mix(move ? 1 : 1.5, 1, q), move ? .85 : .3, t / 60);
                    }
                    else {
                        const s = t - HIT, fade = 1 - part(t, END - 190, END);
                        g.beginPath();
                        g.rect(p.l - 90, p.t - 120, p.w + 180, z.y - p.t + 120);
                        g.clip();
                        g.translate(z.x, z.y + 6 + 54 * K * inn(1 - fade, 2));
                        g.rotate(Math.sin(s / 21) * .2 * Math.exp(-s / 120));
                        flag(g, K, mix(.3, 1, out(part(s, 30, 240))), t / 95);
                    }
                    g.restore();
                    if (move && !up && t >= PULL) {
                        up = true;
                        S.move(tile, [{ transform: 'translateY(-4px)' }, { transform: 'translateY(2px)', offset: .5 }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });
                        for (let i = 0; i < 9; i++)
                            S.crumb(a.x, a.y, rnd(-50, 50), rnd(-120, -20), { ramp: RAMP.paper, r: rnd(.5, 1.3) });
                    }
                    if (t >= HIT && !hit) {
                        hit = true;
                        h.drop();
                        LIE.x = z.x;
                        LIE.y = z.y;
                        S.move(tileFor(paneOf(app), id) || tile, [{ transform: 'none' }, { transform: 'translateY(7px) scale(.985, .93)', offset: .2 }, { transform: 'translateY(-2px)', offset: .55 }, { transform: 'none' }], { duration: 330, easing: 'ease-out' });
                        shove(S, z, { push: 9, far: 130, skip: (x) => x === tile });
                        for (let i = 0; i < 22; i++)
                            S.crumb(z.x, z.y, rnd(-170, 170), rnd(-200, -10), { ramp: i % 3 ? RAMP.steel : RAMP.paper, r: rnd(.5, 1.6) });
                    }
                    return t < END;
                });
            } };
    },
};
