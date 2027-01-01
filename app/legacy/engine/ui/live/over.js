// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/over.js
import { stage, part, mix, inn, out, both, rnd, RAMP, shove, press, warm, seen, oldParts, holdParts, hpLook, hpHold, NOW, nowRow } from './kit.js';
import { shot } from './shot.js';
import { shards, sand } from './bits.js';
import { ring, swapped } from './ties.js';
import { wave } from './states.js';
import { onMeGroup } from '../onme-groups.js';
const acts = (s) => { var _a; return (((_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []); };
const ended = ({ a, b }, f) => { var _a, _b, _c, _e; const now = new Set(acts(b).map((x) => x.id)); return (((_b = (_a = a.hero.state) === null || _a === void 0 ? void 0 : _a.form) === null || _b === void 0 ? void 0 : _b.id) || '') === (((_e = (_c = b.hero.state) === null || _c === void 0 ? void 0 : _c.form) === null || _e === void 0 ? void 0 : _e.id) || '') ? acts(a).find((x) => f(x) && !now.has(x.id)) || null : null; };
const spot = (S, n, x, y) => (n ? S.at(n) : { x, y, l: x - 30, t: y - 30, w: 60, h: 60 });
export const rageOff = {
    id: 'over.rage',
    when: (n) => ended(n, (x) => x.id === 'rage'),
    pre: ({ app }) => oldParts(app, `.ft-card, ${NOW}`),
    post: ({ app }, _d, was) => {
        const h = holdParts(app, was, `.ft-card, ${NOW}`);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, seal = seen(app, '.sheet-pane .ft-card[data-act="rage"]') || seen(app, '.hp-seal'), pane = seen(app, '.sheet-pane'), c = spot(S, seal, S.w - 60, 40), p = pane ? S.at(pane) : { l: 0, t: 0, w: S.w, h: S.h };
                const BEAT = [130, 420, 800], POW = [1, .62, .32], END = 1700;
                let n = 0;
                const steam = Array.from({ length: 26 }, (_, i) => ({ x: rnd(-20, 16), d: 700 + i * 24, r: rnd(12, 26), s: rnd(0, 6.28) }));
                S.run((t) => {
                    while (n < 3 && t >= BEAT[n]) {
                        const k = POW[n];
                        S.move(seal, [{ transform: 'none', filter: 'saturate(2)' }, { transform: `scale(${1 + .4 * k})`, filter: `saturate(${1 + 1.6 * k})`, offset: .25 }, { transform: `scale(${1 - .08 * k})`, filter: `saturate(${1 + k})`, offset: .62 }, { transform: 'none', filter: 'none' }], { duration: 300 + n * 110, easing: 'ease-out' });
                        shove(S, c, { push: 9 * k, far: 320, ms: 260, speed: 4, skip: (x) => x.classList.contains('vit-hp') });
                        n++;
                        if (n === 3) {
                            h.drop();
                            warm(S, nowRow(app));
                            press(S, seen(app, '.ft-card[data-act="rage"]'), .3);
                        }
                    }
                    const heat = part(t, 0, 90) * (1 - part(t, 560, 880)) * (.62 + .38 * Math.max(...BEAT.map((b, i) => (t >= b ? POW[i] * Math.exp(-(t - b) / 160) : 0)))), pull = both(part(t, 300, 880));
                    if (heat > .01) {
                        const e = 34, r = mix(Math.hypot(p.w, p.h) * 1.1, 50, pull);
                        g.save();
                        g.beginPath();
                        g.roundRect(p.l, p.t, p.w, p.h, 18);
                        g.clip();
                        const m = g.createRadialGradient(c.x, c.y, r * .5, c.x, c.y, r);
                        m.addColorStop(0, `rgba(226, 48, 38, ${.55 * heat})`);
                        m.addColorStop(1, 'rgba(226, 48, 38, 0)');
                        g.strokeStyle = m;
                        for (const w of [e, e * .55, e * .25]) {
                            g.lineWidth = w;
                            g.globalAlpha = .55;
                            g.beginPath();
                            g.roundRect(p.l, p.t, p.w, p.h, 18);
                            g.stroke();
                        }
                        g.restore();
                        g.globalAlpha = 1;
                        S.light(c.x, c.y, 60 + 70 * pull, .5 * heat, '255, 92, 70');
                    }
                    for (const q of steam) {
                        const s = t - q.d;
                        if (s < 0 || s > 760)
                            continue;
                        const f = s / 760, x = c.x + q.x - 120 * f * (.6 + .4 * Math.sin(q.s)) + Math.sin(f * 5 + q.s) * 12 * f, y = c.y + 8 - 46 * out(f, 1.5), r = q.r * (.5 + 1.3 * f), l = g.createRadialGradient(x, y, 0, x, y, r), o = .36 * Math.sin(Math.min(1, f * 1.25) * Math.PI * .8 + .3) * (1 - f);
                        l.addColorStop(0, `rgba(255, 236, 228, ${Math.max(0, o).toFixed(3)})`);
                        l.addColorStop(1, 'rgba(255, 236, 228, 0)');
                        g.fillStyle = l;
                        g.fillRect(x - r, y - r, r * 2, r * 2);
                    }
                    return t < END;
                });
            } };
    },
};
export const laidOff = {
    id: 'over.laid',
    when: (n) => { const x = ended(n, (y) => y.src === 'other'); return x ? { foe: !!x.spell && onMeGroup({ ...n.rules.spells[x.spell], id: x.spell }, false) === 'foe' } : null; },
    pre: ({ app }) => oldParts(app, `${NOW}, .vit-ac`),
    post: ({ app }, { foe }, was) => {
        const h = holdParts(app, was, `${NOW}, .vit-ac`);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, pic = seen(app, '.ch-pic'), p = spot(S, pic, 70, 50), n0 = nowRow(app), from = spot(S, n0, p.x, p.y + 60), W = p.w * .56, UP = 220, GO = foe ? 560 : 360, END = foe ? 1200 : 1500;
                let off = false;
                S.when(30, () => { h.drop(); const n = nowRow(app); press(S, n, -.4); warm(S, n); });
                if (foe)
                    S.move(pic, [{ transform: 'none' }, { transform: 'none', offset: UP / 900 }, { transform: 'scale(.86, 1.03)', offset: 330 / 900, easing: 'ease-in' }, { transform: 'scale(.93)', offset: 480 / 900, easing: 'cubic-bezier(.2, .9, .4, 1)' }, { transform: 'scale(1.09)', offset: 600 / 900, easing: 'ease-in-out' }, { transform: 'scale(.985)', offset: 740 / 900 }, { transform: 'none' }], { duration: 900 });
                else
                    S.move(pic, [{ transform: 'none' }, { transform: 'translateY(2px)', offset: .3 }, { transform: 'translateY(-3px)', offset: .6 }, { transform: 'none' }], { duration: 900, delay: 160, easing: 'ease-in-out' });
                S.run((t) => {
                    const u = both(part(t, 0, UP));
                    if (foe) {
                        const sq = wave(t, UP, 460) * .16;
                        if (t < GO)
                            ring(g, true, mix(from.x, p.x, u), mix(from.y, p.y + 4, u) - Math.sin(u * Math.PI) * 24, mix(16, W, u) * (1 - sq) + part(t, 480, GO) * 9 + (t > 440 ? Math.sin(t / 7) * 1.5 : 0), 1, t / 320);
                        if (t >= GO && !off) {
                            off = true;
                            shove(S, p, { push: 9, far: 170 });
                            for (let i = 0; i < 16; i++)
                                S.crumb(p.x, p.y, rnd(-200, 200), rnd(-240, 60), { ramp: RAMP.blood, r: rnd(.4, 1.3) });
                        }
                        if (off) {
                            const s = (t - GO) / 1000;
                            for (let i = 0; i < 22; i++) {
                                const f = i / 22 * 6.283, k = 210 + (i * 37 % 90), x = p.x + Math.cos(f) * (W + k * s), y = p.y + 4 + Math.sin(f) * (W * .3 + k * .7 * s) - 90 * s + 900 * s * s, a = f + s * (i % 2 ? 7 : -7);
                                g.save();
                                g.translate(x, y);
                                g.rotate(a);
                                g.globalAlpha = 1 - part(s, .34, .6);
                                g.beginPath();
                                g.moveTo(12, 0);
                                g.lineTo(-6, 4.6);
                                g.quadraticCurveTo(-3, 0, -6, -4.6);
                                g.closePath();
                                g.strokeStyle = '#120d15';
                                g.lineWidth = 1.8;
                                g.stroke();
                                g.fillStyle = i % 2 ? '#c25a5a' : '#8b323d';
                                g.fill();
                                g.restore();
                            }
                            g.globalAlpha = 1;
                        }
                    }
                    else {
                        const l = both(part(t, GO, 1050)), a = 1 - part(t, 760, 1100);
                        if (a > 0)
                            ring(g, false, mix(from.x, p.x, u), mix(from.y, p.y - p.h * .12, u) - Math.sin(u * Math.PI) * 24 - 84 * inn(l, 1.4), mix(14, W, u) * (1 + .18 * l), a, t / 420);
                        S.light(p.x, p.y - 84 * l, 95, .4 * wave(t, 60, 1000));
                        if (t > GO && t < 1050)
                            for (let i = 0; i < 2; i++) {
                                const f = rnd(0, 6.28);
                                S.crumb(p.x + Math.cos(f) * W, p.y - p.h * .12 - 84 * l + Math.sin(f) * W * .3, rnd(-14, 14), rnd(-90, -20), { fall: -90, r: rnd(.5, 1.5), len: .003, life: rnd(.4, .9) });
                            }
                    }
                    return t < END;
                });
            } };
    },
};
export const actOff = {
    id: 'over.act',
    when: (n) => (seen(n.app, NOW) && !swapped(n) ? ended(n, (x) => x.src !== 'basic' && x.src !== 'other' && x.id !== 'rage') : null),
    pre: ({ app }, d) => { const n = nowRow(app), o = app.getBoundingClientRect(), r = n === null || n === void 0 ? void 0 : n.getBoundingClientRect(); return { parts: oldParts(app, `${NOW}, .vit-ac`), pic: n && shot(n), p: r ? { l: r.left - o.left, t: r.top - o.top, w: r.width, h: r.height } : null }; },
    post: ({ app, a, b }, d, was) => {
        const h = holdParts(app, was.parts, `${NOW}, .vit-ac`), ac = b.sheet.ac - a.sheet.ac;
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g;
                if (!was.pic || !was.p) {
                    h.drop();
                    return;
                }
                const mine = !!seen(app, `.ft-card[data-mat="${CSS.escape(d.id)}"]`);
                const blow = mine ? (t) => t < 460 : sand(g, was.pic.canvas, was.p, { at: 60, ms: 460, cell: 4, wind: { x: 170, y: -46 }, fall: -30, life: 700 });
                for (const x of h.list)
                    if (x.n.matches(NOW))
                        x.turn();
                const n = seen(app, NOW);
                if (!mine)
                    S.move(n, [{ opacity: 0 }, { opacity: 0, offset: .3 }, { opacity: 1 }], { duration: 780, easing: 'ease-in' });
                let fell = false;
                S.run((t) => {
                    const more = blow(t);
                    if (t > 420 && !fell) {
                        fell = true;
                        h.drop();
                        if (ac) {
                            const s = seen(app, '.vit-ac');
                            warm(S, s);
                            S.move(s, ac < 0 ? [{ transform: 'none' }, { transform: 'rotate(-10deg) translateY(4px)', offset: .3 }, { transform: 'rotate(5deg)', offset: .65 }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'scale(1.14)', offset: .3 }, { transform: 'none' }], { duration: 420, easing: 'ease-out' });
                        }
                    }
                    return more;
                });
            } };
    },
};
const wardHp = (s) => { var _a, _b; return ((_b = (_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.res) === null || _b === void 0 ? void 0 : _b['ward-hp']) || 0; };
const wardLeft = (app) => { var _a; const b = seen(app, '.ward-seal'); return b && !b.classList.contains('is-empty') ? parseFloat(((_a = b.querySelector('b')) === null || _a === void 0 ? void 0 : _a.textContent) || '0') : 0; };
export const wardHit = {
    id: 'over.ward',
    when: ({ a, b, app, cmds }) => { var _a, _b, _c, _e; if (cmds.some((c) => c.t === 'use' && c.act === 'projected-ward'))
        return null; const d = wardHp(b) - wardHp(a), left = wardLeft(app); return d > 0 && left ? { k: Math.min(1, d / left), broke: d >= left, hurt: (((_b = (_a = b.hero.state) === null || _a === void 0 ? void 0 : _a.hp) === null || _b === void 0 ? void 0 : _b.cur) || 0) < (((_e = (_c = a.hero.state) === null || _c === void 0 ? void 0 : _c.hp) === null || _e === void 0 ? void 0 : _e.cur) || 0) } : null; },
    pre: ({ app }) => { const n = seen(app, '.ward-seal'), o = app.getBoundingClientRect(), r = n === null || n === void 0 ? void 0 : n.getBoundingClientRect(); return { parts: oldParts(app, '.ward-seal'), pic: n && shot(n), p: r ? { l: r.left - o.left, t: r.top - o.top, w: r.width, h: r.height } : null, hp: hpLook(app) }; },
    post: ({ app }, { k, broke, hurt }, was) => {
        const h = holdParts(app, was.parts, '.ward-seal'), hp = hurt ? hpHold(app, was.hp) : null;
        hp === null || hp === void 0 ? void 0 : hp.put(0);
        const drop = () => { h.drop(); hp === null || hp === void 0 ? void 0 : hp.put(1); };
        return { drop, go: () => {
                const S = stage(app, { end: drop }), g = S.g, w = seen(app, '.ward-seal');
                if (!w || !was.p) {
                    drop();
                    return;
                }
                const c = S.at(w), HIT = 170, END = broke ? 1150 : 900, side = c.x > S.w / 2 ? -1 : 1, ang = Math.atan2(90, side * 230);
                let hit = false;
                let fly = null;
                const crack = Array.from({ length: 5 }, (_, i) => { const a = -1.2 + i * 1.1 + rnd(-.3, .3); return [0, .5, 1].map((f) => [Math.cos(a) * f * c.w * .36 + (f ? rnd(-3, 3) : 0), Math.sin(a) * f * c.h * .34 + (f ? rnd(-3, 3) : 0)]); });
                S.run((t) => {
                    if (t < HIT + 80) {
                        const q = inn(part(t, 0, HIT), 1.5), x = mix(c.x - Math.cos(ang) * 290, c.x, q), y = mix(c.y + Math.sin(ang) * 230, c.y, q), o = 1 - part(t, HIT, HIT + 80);
                        for (let i = 8; i >= 0; i--) {
                            const f = Math.max(0, q - i * .06), X = mix(c.x - Math.cos(ang) * 290, c.x, f), Y = mix(c.y + Math.sin(ang) * 230, c.y, f);
                            g.strokeStyle = `rgba(255, ${206 - i * 12}, ${170 - i * 14}, ${(.7 * o * (1 - i / 9)).toFixed(3)})`;
                            g.lineWidth = 9 - i * .9;
                            g.lineCap = 'round';
                            g.beginPath();
                            g.moveTo(X, Y);
                            g.lineTo(mix(X, x, .4), mix(Y, y, .4));
                            g.stroke();
                        }
                    }
                    if (t >= HIT && !hit) {
                        hit = true;
                        h.drop();
                        if (broke) {
                            if (was.pic)
                                fly = shards(g, was.pic.canvas, was.p, { at: t, nx: 4, ny: 4, v: 190, up: 130, edge: 'rgba(220, 240, 255, .85)', life: 760 });
                            S.move(w, [{ opacity: 0 }, { opacity: 0, offset: .55 }, { opacity: 1 }], { duration: 900 });
                        }
                        else
                            S.move(w, [{ transform: 'none' }, { transform: `translate(${side * -9 * (.5 + k)}px, -5px) scale(.88, 1.06)`, offset: .14 }, { transform: `translate(${side * 5}px, 2px) scale(1.07, .95) rotate(${side * 4}deg)`, offset: .36 }, { transform: 'scale(.97, 1.02) rotate(-2deg)', offset: .62 }, { transform: 'none' }], { duration: 460, easing: 'ease-out' });
                        shove(S, c, { push: broke ? 12 : 7, far: 130, skip: (x) => !broke && x.classList.contains('vit-hp') });
                        for (let i = 0; i < (broke ? 40 : 18); i++) {
                            const a = rnd(0, 6.28), v = rnd(60, 300);
                            S.crumb(c.x, c.y, Math.cos(a) * v, Math.sin(a) * v, { ramp: RAMP.ice, r: rnd(.4, 1.5), life: rnd(.25, .55) });
                        }
                        if (hurt) {
                            const s = seen(app, '.hp-seal');
                            S.move(s, [{ transform: 'none' }, { transform: 'scale(.86)', offset: .3 }, { transform: 'scale(1.05)', offset: .6 }, { transform: 'none' }], { duration: 420, delay: 90, easing: 'ease-out' });
                        }
                    }
                    hp === null || hp === void 0 ? void 0 : hp.put(out(part(t, HIT + 90, HIT + 420)));
                    fly === null || fly === void 0 ? void 0 : fly(t);
                    if (hit && !broke) {
                        const s = part(t, HIT, HIT + 420);
                        for (const d of [0, .22]) {
                            const q = part(s, d, d + .7);
                            if (q > 0 && q < 1) {
                                g.strokeStyle = `rgba(208, 234, 255, ${(.8 * (1 - q)).toFixed(3)})`;
                                g.lineWidth = 2.4 * (1 - q) + .5;
                                g.beginPath();
                                g.arc(c.x, c.y, c.w * (.3 + q * .75), 0, 6.29);
                                g.stroke();
                            }
                        }
                        g.strokeStyle = `rgba(255, 255, 255, ${(.9 * (1 - part(t, HIT + 120, HIT + 460))).toFixed(3)})`;
                        g.lineWidth = 1.3;
                        for (const l of crack) {
                            g.beginPath();
                            l.forEach(([x, y], i) => (i ? g.lineTo(c.x + x, c.y + y) : g.moveTo(c.x + x, c.y + y)));
                            g.stroke();
                        }
                    }
                    return t < END;
                });
            } };
    },
};
const hpOf = (s) => { var _a, _b; return (((_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.form) ? s.hero.state.form.hp : (_b = s.hero.state) === null || _b === void 0 ? void 0 : _b.hp) || { cur: 0, temp: 0 }; };
export const tempHit = {
    id: 'over.temp',
    when: ({ a, b, cmds }) => { const x = hpOf(a), y = hpOf(b), d = (x.temp || 0) - (y.temp || 0); return d > 0 && x.cur === y.cur && cmds.some((c) => c.t === 'hp.damage') ? { all: !y.temp, k: d / x.temp } : null; },
    pre: ({ app }) => oldParts(app, '.vit-hp'),
    post: ({ app }, { all, k }, was) => {
        var _a;
        const h = holdParts(app, was, '.vit-hp'), bar = (_a = seen(app, '.vit-hp')) === null || _a === void 0 ? void 0 : _a.querySelector('.hp-bar');
        if (!bar) {
            h.drop();
            return null;
        }
        return { drop: h.drop, go: () => {
                var _a, _b;
                const S = stage(app, { end: h.drop }), g = S.g, b = S.at((((_a = seen(app, '.vit-hp')) === null || _a === void 0 ? void 0 : _a.querySelector('.hp-bar')) || bar)), HIT = 260, END = 1050, L = b.l - 2, R = b.l + b.w * .84, hx = mix(L, R, all ? .5 : 1 - k * .4);
                const ice = document.createElement('canvas'), pad = 10, w = R - L, H = b.h + pad * 2;
                ice.width = Math.round(w * 2);
                ice.height = Math.round(H * 2);
                const q = (ice.getContext('2d'));
                q.scale(2, 2);
                q.beginPath();
                q.moveTo(0, pad);
                for (let i = 1; i <= 14; i++)
                    q.lineTo(w * i / 14, pad - rnd(1, 6) * (i % 2 ? 1 : .3));
                for (let i = 14; i >= 0; i--)
                    q.lineTo(w * i / 14, pad + b.h + rnd(1, 8) * (i % 2 ? .4 : 1));
                q.closePath();
                const c = q.createLinearGradient(0, 0, 0, H);
                c.addColorStop(0, 'rgba(236, 248, 255, .88)');
                c.addColorStop(.5, 'rgba(160, 206, 242, .62)');
                c.addColorStop(1, 'rgba(104, 158, 214, .85)');
                q.fillStyle = c;
                q.fill();
                q.strokeStyle = 'rgba(240, 250, 255, .9)';
                q.lineWidth = 1.2;
                q.stroke();
                const box = { l: L, t: b.t - pad, w, h: H }, share = all ? w : w * Math.max(.16, k * .8), chop = document.createElement('canvas');
                chop.width = Math.round(share * 2);
                chop.height = ice.height;
                (_b = chop.getContext('2d')) === null || _b === void 0 ? void 0 : _b.drawImage(ice, -(w - share) * 2, 0);
                const fly = shards(g, chop, { ...box, l: box.l + w - share, w: share }, { at: HIT, from: { x: hx, y: b.y }, nx: Math.max(3, Math.round(share / 17)), ny: 2, v: 120, up: 90, life: 640, edge: 'rgba(240, 250, 255, .9)', speed: 1.1 });
                const line = Array.from({ length: 6 }, (_, i) => [hx + (i && i < 5 ? rnd(-5, 5) : 0), b.t - 4 + (b.h + 8) * i / 5]);
                let hit = false;
                S.run((t) => {
                    if (t < HIT) {
                        const o = out(part(t, 0, 130));
                        g.globalAlpha = o;
                        g.drawImage(ice, box.l, box.t, box.w, box.h);
                        g.globalAlpha = 1;
                        const z = part(t, 170, HIT);
                        if (z) {
                            g.strokeStyle = '#ffffff';
                            g.lineWidth = 2;
                            g.beginPath();
                            line.slice(0, 1 + Math.ceil(z * 5)).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
                            g.stroke();
                        }
                    }
                    else {
                        fly(t);
                        const rest = 1 - inn(part(t, HIT + 120, HIT + 420), 1.6);
                        if (!all && rest > 0) {
                            g.globalAlpha = rest;
                            g.drawImage(ice, 0, 0, (w - share) * 2, ice.height, box.l, box.t, w - share, box.h);
                            g.globalAlpha = 1;
                        }
                    }
                    if (t >= HIT && !hit) {
                        hit = true;
                        h.drop();
                        const v = seen(app, '.vit-hp');
                        S.move(v, [{ transform: 'none' }, { transform: 'translate(-4px, 2px)', offset: .2 }, { transform: 'translate(2px, -1px)', offset: .5 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
                        warm(S, v === null || v === void 0 ? void 0 : v.querySelector('.tile-v small'));
                        for (let i = 0; i < 24; i++)
                            S.crumb(hx + rnd(-30, 30), b.y, rnd(-160, 160), rnd(-190, 20), { ramp: RAMP.ice, r: rnd(.4, 1.3), life: rnd(.25, .5) });
                    }
                    return t < END;
                });
            } };
    },
};
