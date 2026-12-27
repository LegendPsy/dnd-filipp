// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/machine.js
import { stage, tiles, part, mix, inn, out, both, rnd, RAMP, shove, press, warm, seen, oldParts, holdParts, tabGap } from './kit.js';
import { plate, readySteel } from './armor-steel.js';
import { bolt } from './bolt.js';
import { list } from './summon.js';
import { gunPic } from '../tabs/cannon.js';
import { cannonKind } from '../../core/artificer.js';
import { isCannon } from '../own.js';
import { OWN, barOf, began, dusk, over, spot, trace } from './pen.js';
const SUIT = /^arcane-armor$/, MODE = 'armor-model', GLOW = '130, 205, 255';
const model = (s) => { var _a, _b; return ((_b = (_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.modes) === null || _b === void 0 ? void 0 : _b[MODE]) || 'guardian'; };
const seat = (S) => { const pic = seen(S.app, '.ch-pic'); return { pic, p: spot(S, pic, 74, 54) }; };
function cover(S, model, pic) {
    var _a;
    const l = tiles(S.app).filter((n) => n !== pic).map((n) => ({ n, p: S.at(n) })).filter(({ p }) => p.w > 14 && p.h > 14 && p.y > 0 && p.y < S.h && p.x > 0 && p.x < S.w), c = { x: S.w / 2, y: S.h * .46 };
    const d = l.map(({ p }) => Math.hypot(p.x - c.x, p.y - c.y)), D = Math.max(1, ...d), heart = ((_a = l[d.indexOf(Math.min(...d))]) === null || _a === void 0 ? void 0 : _a.p) || c, e = l.map(({ p }) => Math.hypot(p.x - heart.x, p.y - heart.y)), E = Math.max(1, ...e);
    readySteel();
    return { l: l.map((x, i) => ({ ...x, s: plate(x.p, i, model, S), out: d[i] / D, far: e[i] / E, a: rnd(-1, 1), hit: false })), heart };
}
const between = (m, at, q) => ({ x: mix(at.x, m.p.x, q), y: mix(at.y, m.p.y, q) - Math.sin(q * Math.PI) * 26, o: { a: m.a * 1.6 * (1 - q), sx: mix(Math.min(.3, 34 / m.p.w), 1, q), z: Math.sin(q * Math.PI) * .7 } });
const clang = (S, p, n, v) => { for (let i = 0; i < n; i++) {
    const a = rnd(0, 6.28);
    S.crumb(p.x, p.y, Math.cos(a) * rnd(v * .3, v), Math.sin(a) * rnd(v * .3, v), { ramp: RAMP.steel, r: rnd(.4, 1.3), life: rnd(.15, .4) });
} };
const fresh = (S, was) => { const l = ([...S.app.querySelectorAll('.sheet-pane .ft-card[data-atk]')]).filter((n) => !was.has(`ft-card|${n.dataset.atk}`)), show = l.map((n) => S.hide(n)); return () => { show.forEach((f) => f()); for (const n of l) {
    press(S, n, .8);
    warm(S, n);
} }; };
const worn = (S, z, drop, show) => { drop(); show(); press(S, z.pic, 1.1); warm(S, z.pic); const bar = barOf(S.app, '.ow-suit'); press(S, bar, .35); warm(S, bar); warm(S, seen(S.app, '.vit-ac')); shove(S, z.p, { push: 14, far: 190, skip: (n) => n === z.pic }); clang(S, z.p, 22, 300); };
export const suitOn = {
    id: 'suit.on',
    when: (n) => (began(n, SUIT) && barOf(n.app, '.ow-suit') ? { k: model(n.b) } : null),
    pre: ({ app }) => oldParts(app, OWN),
    post: ({ app }, { k }, was) => {
        const h = holdParts(app, was, OWN);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, z = seat(S), { l } = cover(S, k, z.pic), FLY = 380, SPREAD = 720, SET = 60 + SPREAD + FLY, LIT = SET + 90, RUN = 360, GO = LIT + RUN + 560, HOME = 340, TAIL = 330, END = GO + TAIL + HOME;
                const show = fresh(S, was), big = Math.max(S.w, S.h);
                let on = false, done = false;
                S.run((t) => {
                    if (t >= END) {
                        if (!done) {
                            done = true;
                            worn(S, z, () => { }, () => { });
                        }
                        return t < END + 300;
                    }
                    dusk(S, .62 * part(t, 0, 420) * (1 - part(t, GO, END)), '8, 10, 20');
                    if (!on && t >= SET + 40) {
                        on = true;
                        h.drop();
                        show();
                    }
                    for (const m of l) {
                        const at = 60 + (1 - m.p.y / S.h) * SPREAD * .8 + Math.abs(m.a) * SPREAD * .2, s = part(t, at, at + FLY), { p } = m;
                        if (s <= 0)
                            continue;
                        const back = inn(part(t, GO + (1 - m.far) * TAIL, GO + (1 - m.far) * TAIL + HOME), 1.8), lx = part(t, LIT + m.far * RUN, LIT + m.far * RUN + 200), lit = both(lx) * (.72 + .5 * (1 - part(t, LIT + m.far * RUN + 120, LIT + m.far * RUN + 620)));
                        if (back >= 1)
                            continue;
                        if (back > 0) {
                            const q = between(m, z.p, 1 - back);
                            m.s.draw(g, q.x, q.y, { ...q.o, lit });
                            continue;
                        }
                        const e = 1 - inn(s, 2.1), dx = p.x - S.w / 2, dy = p.y - S.h * .46, n = Math.hypot(dx, dy) || 1, r = big * .62 + 90;
                        if (s < 1) {
                            m.s.draw(g, p.x + dx / n * r * e, p.y + dy / n * r * e, { a: m.a * 2.2 * e, sx: 1 + .8 * e, z: e });
                            continue;
                        }
                        if (!m.hit) {
                            m.hit = true;
                            press(S, m.n, .4);
                            for (const x of [-1, 1])
                                clang(S, { x: p.x + x * p.w * .46, y: p.y + rnd(-.4, .4) * p.h }, 3, 220);
                        }
                        const j = Math.exp(-(t - at - FLY) / 70) * Math.cos((t - at - FLY) / 16);
                        m.s.draw(g, p.x, p.y + 2.4 * j, { sx: 1 + .012 * j, lit });
                    }
                });
            } };
    },
};
export const suitOff = {
    id: 'suit.off',
    when: (n) => (over(n, SUIT) ? { k: model(n.a) } : null),
    pre: ({ app }) => oldParts(app, OWN),
    post: ({ app }, { k }, was) => {
        const h = holdParts(app, was, OWN);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, z = seat(S), { l } = cover(S, k, z.pic), OUT = 360, TAIL = 220, SET = OUT + TAIL, DIM = SET + 260, DEAD = DIM + 340, END = DEAD + 900;
                const fall = l.map((m) => ({ go: DEAD + (1 - m.p.y / S.h) * 210 + rnd(0, 130), vx: rnd(-60, 60), a: rnd(-2.2, 2.2) }));
                let on = false;
                press(S, z.pic, .5);
                S.run((t) => {
                    dusk(S, .56 * part(t, 0, 260) * (1 - part(t, DEAD + 120, DEAD + 560)), '8, 10, 20');
                    if (!on && t >= SET) {
                        on = true;
                        h.drop();
                    }
                    l.forEach((m, i) => {
                        const q = out(part(t, m.far * TAIL, m.far * TAIL + OUT), 1.8), lit = .85 * (1 - both(part(t, DIM + (1 - m.far) * 200, DIM + (1 - m.far) * 200 + 170))), s = Math.max(0, t - fall[i].go) / 1000;
                        if (q <= 0)
                            return;
                        if (q < 1) {
                            const b = between(m, z.p, q);
                            m.s.draw(g, b.x, b.y, { ...b.o, lit });
                            return;
                        }
                        const y = m.p.y + 1500 * s * s;
                        if (y < S.h + 80)
                            m.s.draw(g, m.p.x + fall[i].vx * s, y, { a: fall[i].a * s, sx: 1, lit, z: Math.min(.8, s * 3) });
                        if (s > 0 && !m.hit) {
                            m.hit = true;
                            press(S, m.n, -.25);
                        }
                    });
                    return t < END;
                });
                S.when(DEAD + 620, () => shove(S, { x: S.w / 2, y: S.h + 30 }, { push: 13, far: 260 }));
            } };
    },
};
export const suitSwap = {
    id: 'suit.model',
    when: ({ a, b, cmds, app }) => { var _a; return (cmds.some((c) => c.t === 'mode.set' && c.mode === MODE) && model(a) !== model(b) && (((_a = b.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).some((x) => SUIT.test(x.id)) && barOf(app, '.ow-suit') ? { k0: model(a), k: model(b) } : null); },
    pre: ({ app }) => oldParts(app, OWN),
    post: ({ app }, { k0, k }, was) => {
        const h = holdParts(app, was, OWN);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, z = seat(S), A = cover(S, k0, z.pic), B = cover(S, k, z.pic), { heart } = A, OUT = 340, TAIL = 200, SET = OUT + TAIL + 160, FLIP = 300, WAVE = 520, HITS = SET + WAVE + FLIP + 160, GO = HITS + 620, HOME = 330, END = GO + 300 + HOME, loud = k === 'guardian';
                const show = fresh(S, was);
                let on = false, struck = false, done = false;
                S.run((t) => {
                    if (t >= END) {
                        if (!done) {
                            done = true;
                            worn(S, z, () => { }, () => { });
                        }
                        return t < END + 300;
                    }
                    dusk(S, .62 * part(t, 0, 260) * (1 - part(t, GO, END)), '8, 10, 20');
                    if (!on && t >= OUT + TAIL) {
                        on = true;
                        h.drop();
                        show();
                    }
                    const hit = Math.max(0, t - HITS);
                    A.l.forEach((m, i) => {
                        const q = out(part(t, m.far * TAIL, m.far * TAIL + OUT), 1.8), back = inn(part(t, GO + (1 - m.far) * 300, GO + (1 - m.far) * 300 + HOME), 1.8), f = part(t, SET + m.far * WAVE, SET + m.far * WAVE + FLIP), w = f < .5 ? m : B.l[i];
                        if (q <= 0 || back >= 1)
                            return;
                        if (q < 1 || back > 0) {
                            const b = between(m, z.p, q < 1 ? q : 1 - back);
                            w.s.draw(g, b.x, b.y, { ...b.o, lit: .8 });
                            return;
                        }
                        if (f >= 1 && !m.hit) {
                            m.hit = true;
                            clang(S, m.p, 4, 190);
                            press(S, m.n, .3);
                        }
                        const T = hit - m.far * 220, k1 = T > 0 ? Math.exp(-T / 130) : 0, dx = m.p.x - heart.x, dy = m.p.y - heart.y, n = Math.hypot(dx, dy) || 1, push = loud ? 16 * k1 * Math.cos(T / 34) : 0;
                        w.s.draw(g, m.p.x + dx / n * push, m.p.y + dy / n * push, { sx: 1 + .06 * Math.sin(f * Math.PI), sy: Math.max(.03, Math.abs(Math.cos(f * Math.PI))), z: Math.sin(f * Math.PI) * .6, lit: .72 * Math.abs(Math.cos(f * Math.PI)) + (loud ? .6 : .34) * k1 });
                    });
                    if (t >= HITS && !struck) {
                        struck = true;
                        if (loud) {
                            clang(S, heart, 40, 520);
                            shove(S, heart, { push: 18, far: 340, ms: 420 });
                        }
                        else {
                            clang(S, heart, 16, 300);
                            shove(S, { x: S.w, y: heart.y }, { push: 12, far: 200 });
                        }
                    }
                    if (hit > 0 && loud)
                        S.light(heart.x, heart.y, mix(60, 300, part(hit, 0, 260)), .6 * (1 - part(hit, 0, 280)), '214, 232, 255');
                    if (hit > 0 && !loud && hit < 130) {
                        bolt(g, heart, { x: S.w + 30, y: heart.y - 60 }, '#8fd0ff', 1.2);
                        S.light(heart.x, heart.y, 90, .7, GLOW);
                    }
                });
            } };
    },
};
const WOOD = '#5c4a38', RIM = '#c39a63', AX = { x: 42, y: 50, r: 11 };
function wheel(g, x, y, r, a, sy = 1) {
    g.save();
    g.translate(x, y);
    g.scale(1, sy);
    g.rotate(a);
    const k = r / AX.r;
    g.beginPath();
    g.arc(0, 0, r, 0, 6.29);
    g.strokeStyle = 'rgba(18, 13, 21, .6)';
    g.lineWidth = 1.6 * k + 3;
    g.stroke();
    g.fillStyle = WOOD;
    g.fill();
    g.strokeStyle = RIM;
    g.lineWidth = 1.6 * k;
    g.stroke();
    g.globalAlpha *= .7;
    g.lineWidth = 1.4 * k;
    g.beginPath();
    g.moveTo(0, -r);
    g.lineTo(0, r);
    g.moveTo(-r, 0);
    g.lineTo(r, 0);
    g.stroke();
    g.restore();
}
const BANDS = new Path2D('M30 28v14M66 28v14');
function bands(g, c, W, a) { if (a <= 0)
    return; g.save(); g.translate(c.x, c.y); g.scale(W / 120, W / 120); g.translate(-60, -35); g.globalAlpha = .7 * a; g.strokeStyle = RIM; g.lineWidth = 1.4; g.lineCap = 'round'; g.stroke(BANDS); g.restore(); }
const gunsOf = (s) => list(s).filter((x) => isCannon(x));
const tabOf = (app) => (app.querySelector('.tab[data-tab="summon"]'));
function side(S, tab, px) { var _a; let i = -1; for (const x of ([...(((_a = tab.parentElement) === null || _a === void 0 ? void 0 : _a.children) || [])])) {
    if (x === tab)
        i = 1;
    else if (x.getClientRects().length)
        S.move(x.querySelector('.tab-ic'), [{ transform: 'none' }, { transform: `translateX(${i * px}px)`, offset: .3 }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });
} }
function voice(S, k, m, s) {
    const g = S.g;
    if (s < 0)
        return;
    if (k === 'cannon-flamethrower') {
        if (s < 330) {
            S.light(m.x + 40, m.y, 130, .75 * (1 - s / 360), '255, 150, 70');
            for (let i = 0; i < 9; i++)
                S.crumb(m.x, m.y + rnd(-5, 5), rnd(220, 620), rnd(-120, 90), { ramp: [[.16, '#fffbe0'], [.4, '#ffd36a'], [.72, '#ff8a3c'], [1, '#a83a24']], fall: -190, drag: 2.6, r: rnd(2, 7.5), len: .008, life: rnd(.22, .5) });
        }
    }
    else if (k === 'cannon-force-ballista') {
        const q = part(s, 0, 190), x = mix(m.x, S.w + 160, q);
        if (q < 1) {
            S.light(m.x, m.y, 80, .8 * (1 - q), '169, 220, 255');
            const c = g.createLinearGradient(x - 150, 0, x, 0);
            c.addColorStop(0, 'rgba(169, 220, 255, 0)');
            c.addColorStop(1, '#e9f7ff');
            g.strokeStyle = c;
            g.lineWidth = 6;
            g.lineCap = g.lineJoin = 'round';
            g.beginPath();
            g.moveTo(Math.max(m.x, x - 150), m.y);
            g.lineTo(x, m.y);
            g.stroke();
            g.strokeStyle = '#ffffff';
            g.lineWidth = 4;
            g.beginPath();
            g.moveTo(x - 20, m.y - 15);
            g.lineTo(x, m.y);
            g.lineTo(x - 20, m.y + 15);
            g.stroke();
        }
    }
    else {
        for (let i = 0; i < 3; i++) {
            const q = part(s, i * 90, i * 90 + 420);
            if (q <= 0 || q >= 1)
                continue;
            const r = mix(18, S.w * .62, out(q, 1.6));
            g.strokeStyle = `rgba(169, 236, 200, ${(.85 * (1 - q)).toFixed(3)})`;
            g.lineWidth = mix(5, 2, q);
            g.lineCap = 'round';
            g.beginPath();
            g.arc(m.x - 14, m.y, r, -.8, .8);
            g.stroke();
        }
    }
}
export const gunOn = {
    id: 'gun.on',
    when: ({ a, b }) => { const had = new Set(list(a).map((x) => x.uid)), now = gunsOf(b).filter((x) => !had.has(x.uid)); return now.length ? { kinds: now.slice(0, 2).map((x) => cannonKind(x)), born: !list(a).length } : null; },
    post: ({ app }, { kinds, born }) => {
        const tab = tabOf(app);
        if (!(tab === null || tab === void 0 ? void 0 : tab.getClientRects().length))
            return null;
        const gap = born ? tabGap(tab) : null;
        gap === null || gap === void 0 ? void 0 : gap.put(0);
        const here = () => (kinds.length === 1 ? seen(app, '.sheet-pane .ow-suits .ow-gun') : null), early = here();
        if (early)
            early.style.visibility = 'hidden';
        const drop = () => { gap === null || gap === void 0 ? void 0 : gap.free(); if (early)
            early.style.visibility = ''; };
        return { drop, go: () => {
                if (early)
                    early.style.visibility = '';
                const S = stage(app, { end: drop }), g = S.g, n = kinds.length, own = here(), o = own && S.at(own), look = S.hide(own), W = o ? o.w : Math.min(224, S.w * .57), K = W / 120, bar = S.at((tab.parentElement));
                const guns = kinds.map((k, i) => ({ k, pen: trace(gunPic(k), S.layer), c: o ? { x: o.x, y: o.y } : { x: S.w / 2 - 8, y: S.h * .47 + (n > 1 ? (i - .5) * W * .8 : 0) }, d: i * 210, hit: false, ring: false, shot: false }));
                const ROLL = 430, LAND = 640, RING = 760, FIRE = 900, GO = FIRE + 380, IN = o ? GO : GO + 330, LAST = IN + (n - 1) * 210, OPEN = o ? 60 : GO + (n - 1) * 210 + 130, SEAT = o ? 330 : LAST;
                const show = born ? [...tab.children].map((x) => S.hide(x)) : [];
                let home = false;
                S.run((t) => {
                    if (gap) {
                        const q = part(t, OPEN, SEAT);
                        if (t < SEAT + 160)
                            gap.put(q < 1 ? both(q) * 1.1 : 1 + .1 * (1 - both(part(t, SEAT, SEAT + 160))));
                        else
                            gap.free();
                    }
                    dusk(S, .34 * part(t, 0, 200) * (1 - part(t, GO, LAST)), '14, 11, 20');
                    const at = S.at(tab);
                    if (o && t >= IN)
                        look();
                    for (const u of guns) {
                        const s = t - u.d;
                        if (s < 0 || s >= IN)
                            continue;
                        const r = AX.r * K, f = part(s, GO, IN), wx = u.c.x + (AX.x - 60) * K, wy = u.c.y + (AX.y - 35) * K;
                        const kick = (u.k === 'cannon-force-ballista' ? -26 : u.k === 'cannon-flamethrower' ? -9 : -4) * (s < FIRE ? 0 : s < FIRE + 60 ? part(s, FIRE, FIRE + 60) : 1 - both(part(s, FIRE + 60, GO)));
                        if (s < LAND) {
                            const e = out(part(s, 0, ROLL), 1.7), x = mix(-r - 10, wx, e);
                            wheel(g, x, wy, r, (x - wx) / r);
                            if (e < .97 && Math.random() < .6)
                                S.crumb(x - r * .4, wy + r, rnd(-120, -20), rnd(-90, -10), { ramp: RAMP.paper, r: rnd(.6, 1.6), len: .004, life: rnd(.2, .45) });
                            const q = part(s, ROLL - 60, LAND);
                            if (q > 0)
                                u.pen.draw(g, u.c.x, u.c.y, W, { each: (p, i) => (i ? null : { dy: -(u.c.y / K + 40) * (1 - inn(q, 2)), a: -.5 * (1 - q) }) });
                        }
                        else {
                            if (!u.hit) {
                                u.hit = true;
                                shove(S, { x: wx, y: wy }, { push: 16, far: 250 });
                                clang(S, { x: wx, y: wy - r }, 20, 330);
                            }
                            const sq = Math.sin(part(s, LAND, LAND + 190) * Math.PI) * .13, ringed = part(s, LAND + 50, RING), x = mix(u.c.x + kick, at.x, f), y = mix(u.c.y, bar.t + 26, inn(f, 1.8)) - Math.sin(Math.min(1, f * 1.2) * Math.PI) * 70 * (f < 1 ? 1 : 0), w = mix(W, 30, both(f)), voiceOn = part(s, FIRE - 40, FIRE);
                            if (f <= 0) {
                                u.pen.draw(g, u.c.x + kick, u.c.y + r * sq * 1.6, W, { a: kick * -.003, each: (p, i) => (i === 0 ? undefined : p.c === 'b' || p.c === 'l' ? null : { alpha: voiceOn }) });
                                wheel(g, wx + kick, wy + r * sq, r, kick / r, 1 - sq);
                                bands(g, { x: u.c.x + kick, y: u.c.y + r * sq * 1.6 }, W * (1 + .12 * (1 - ringed)), ringed);
                                if (s >= RING && !u.ring) {
                                    u.ring = true;
                                    clang(S, { x: u.c.x - 30 * K, y: u.c.y }, 8, 200);
                                    clang(S, { x: u.c.x + 6 * K, y: u.c.y }, 8, 200);
                                    shove(S, u.c, { push: 5, far: 120, ms: 180 });
                                }
                            }
                            else
                                u.pen.draw(g, x, y, w, { a: f * .5 * (at.x > u.c.x ? 1 : -1) });
                            if (s >= FIRE && !u.shot) {
                                u.shot = true;
                                if (u.k === 'cannon-force-ballista')
                                    shove(S, { x: S.w + 10, y: u.c.y }, { push: 20, far: 190 });
                                else
                                    shove(S, { x: u.c.x + W * .4, y: u.c.y }, { push: u.k === 'cannon-flamethrower' ? 10 : 7, far: 260 });
                            }
                            voice(S, u.k, { x: u.c.x + W * .29 + kick, y: u.c.y }, s - FIRE);
                        }
                    }
                    if (t >= SEAT && !home) {
                        home = true;
                        for (const q of show)
                            q();
                        press(S, tab.querySelector('.tab-ic'), 1.8);
                        side(S, tab, 6);
                        shove(S, { x: at.x, y: bar.t }, { push: 7, far: 120 });
                        for (let i = 0; i < 22; i++) {
                            const a = rnd(-2.9, -.25), v = rnd(80, 300);
                            S.crumb(at.x, bar.t + 14, Math.cos(a) * v, Math.sin(a) * v, { r: rnd(.5, 1.5) });
                        }
                    }
                    return t < LAST + 300;
                });
            } };
    },
};
export const gunOff = {
    id: 'gun.off',
    when: ({ a, b }) => { const left = new Set(list(b).map((x) => x.uid)), gone = list(a).filter((x) => !left.has(x.uid)); return gone.length && gone.every((x) => isCannon(x)) ? { k: cannonKind(gone[0]), last: !list(b).length } : null; },
    pre: ({ app }) => { const n = seen(app, '.sheet-pane .ow-gun'), o = app.getBoundingClientRect(), r = n === null || n === void 0 ? void 0 : n.getBoundingClientRect(); return r && r.width > 120 ? { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, w: r.width } : null; },
    post: ({ app }, { k, last }, from) => {
        const tab = tabOf(app);
        if (!tab)
            return null;
        if (last)
            tab.hidden = false;
        const gap = last ? tabGap(tab) : null, drop = () => { if (gap) {
            gap.free();
            tab.hidden = true;
        } };
        return { drop, go: () => {
                const S = stage(app, { end: drop }), g = S.g, pen = trace(gunPic(k), S.layer), at = S.at(tab), W = from ? from.w : Math.min(200, S.w * .5), K = W / 120, c = from || { x: S.w / 2, y: S.h * .5 }, r = AX.r * K, wx = c.x + (AX.x - 60) * K, wy = c.y + (AX.y - 35) * K;
                const UP = from ? 0 : 260, TIP = UP + 260, END = TIP + 720, CLOSE = TIP + 160, SHUT = CLOSE + 220, bits = [...tab.children];
                let off = false, shut = false;
                S.run((t) => {
                    const q = out(part(t, 0, UP || 1), 2), tip = inn(part(t, UP + 40, TIP), 2), s = Math.max(0, t - TIP) / 1000;
                    if (q < 1)
                        pen.draw(g, mix(at.x, c.x, q), mix(at.y, c.y, q), mix(24, W, q));
                    else {
                        const a = tip * .42 + s * 5, dx = tip * 14 + s * 120, dy = tip * 12 + 30 * s + 900 * s * s, alpha = 1 - part(t, TIP + 40, TIP + 240);
                        pen.draw(g, c.x + dx, c.y + dy, W, { a, each: (p, i) => (i === 0 ? undefined : p.c === 'b' || p.c === 'l' ? null : { alpha: 1 - tip }) });
                        if (alpha > 0) {
                            g.save();
                            g.translate(c.x + dx, c.y + dy);
                            g.rotate(a);
                            bands(g, { x: 0, y: 0 }, W, alpha);
                            g.restore();
                        }
                        const x = wx - 190 * s - 620 * s * s, hop = Math.abs(Math.sin(Math.min(1, s / .28) * Math.PI)) * 16 * (s > 0 && s < .28 ? 1 : 0);
                        wheel(g, x, wy - hop, r, (x - wx) / r);
                        if (s > .1 && x > 0 && Math.random() < .5)
                            S.crumb(x + r * .4, wy + r, rnd(20, 110), rnd(-80, -10), { ramp: RAMP.paper, r: rnd(.6, 1.5), len: .004, life: rnd(.2, .4) });
                    }
                    if (t >= TIP && !off) {
                        off = true;
                        clang(S, { x: wx, y: wy - r }, 14, 220);
                        shove(S, { x: wx, y: wy }, { push: 8, far: 160 });
                    }
                    if (gap && t > CLOSE && !shut) {
                        for (const b of (bits)) {
                            b.style.opacity = String(1 - part(t, CLOSE, CLOSE + 120));
                        }
                        gap.put(1 - inn(part(t, CLOSE, SHUT), 2));
                    }
                    if (t >= SHUT && !shut) {
                        shut = true;
                        if (gap) {
                            gap.free();
                            side(S, tab, -4);
                            tab.hidden = true;
                        }
                    }
                    return t < END;
                });
                S.when(TIP + 560, () => shove(S, { x: c.x + 60, y: S.h + 20 }, { push: 12, far: 240 }));
                S.back(() => { for (const b of (bits))
                    b.style.opacity = ''; });
            } };
    },
};
