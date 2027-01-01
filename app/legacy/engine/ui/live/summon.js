// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/summon.js
import { stage, clamp, part, mix, inn, out, both, rnd, RAMP, shove, press, seen, tabGap } from './kit.js';
import { beingGlyph } from '../being-signs.js';
import { kinOf } from './star-kin.js';
import { sign } from './star-sign.js';
import { HOLDS, PART_WAYS } from './parts/index.js';
export const list = (s) => { var _a; return (((_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.sum) || []); };
const isEcho = (x) => /echo/.test(x.id || '');
const tabOf = (app) => (app.querySelector('.tab[data-tab="summon"]'));
export const drawn = (cmds) => cmds.some((c) => (c.t === 'cast' && (HOLDS[c.spell] || PART_WAYS[c.spell])) || (c.t === 'use' && !!PART_WAYS[c.act]));
export function glyph(rules, s) {
    var _a, _b, _c;
    const type = ((_c = (_b = (_a = rules.creatures) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, s.id)) === null || _c === void 0 ? void 0 : _c.type) || '', kin = kinOf(s.id || '');
    if (kin && (/^(beast|fey)?$/.test(type) || /^fiendish-spirit/.test(s.id))) {
        const Z = sign(kin.sign, 128, { rgb: kin.rgb }), W = Math.max(Z.W, Z.H);
        return (g, x, y, w, a = 0, sx = 1, sy = 1) => Z.draw(g, { x, y, z: w / W * 1.25, turn: a, sx, sy, a: 1, eyes: .7 });
    }
    const d = [...beingGlyph(s.id || '', type).matchAll(/ d="([^"]+)"/g)].map((m) => new Path2D(m[1]));
    return (g, x, y, w, a = 0, sx = 1, sy = 1) => {
        g.save();
        g.translate(x, y);
        g.rotate(a);
        g.scale(w / 512 * sx, w / 512 * sy);
        g.translate(-256, -256);
        g.lineJoin = 'round';
        g.strokeStyle = 'rgba(18, 13, 21, .7)';
        g.lineWidth = 34;
        for (const p of d)
            g.stroke(p);
        const c = g.createLinearGradient(80, 40, 430, 470);
        c.addColorStop(0, '#fff6d8');
        c.addColorStop(.5, '#f6dca3');
        c.addColorStop(1, '#cf9a48');
        g.fillStyle = c;
        for (const p of d)
            g.fill(p);
        g.restore();
    };
}
export const summonOn = {
    id: 'summon.on',
    when: ({ a, b, cmds }) => { if (drawn(cmds))
        return null; const was = new Set(list(a).map((x) => x.uid)), now = list(b).filter((x) => !was.has(x.uid) && !isEcho(x)); return now.length ? { now, born: !list(a).length } : null; },
    post: ({ app, rules }, { now, born }) => {
        const tab = tabOf(app);
        if (!tab || !tab.getClientRects().length)
            return null;
        const gap = born ? tabGap(tab) : null;
        gap === null || gap === void 0 ? void 0 : gap.put(0);
        const drop = () => gap === null || gap === void 0 ? void 0 : gap.free();
        return { drop, go: () => {
                const S = stage(app, { end: drop }), g = S.g;
                const bar = S.at((tab.parentElement)), draw = now.slice(0, 5).map((s) => glyph(rules, s)), n = draw.length;
                const bits = [...tab.children];
                const T0 = born ? 370 : 60, UP = 380, DOWN = 270, STEP = 62, last = T0 + (n - 1) * STEP + UP + DOWN;
                const show = born ? bits.map((x) => S.hide(x)) : [];
                const side = (px, ms) => { var _a; let i = 0; for (const x of ([...(((_a = tab.parentElement) === null || _a === void 0 ? void 0 : _a.children) || [])])) {
                    if (x === tab) {
                        i = 1;
                        continue;
                    }
                    if (x.getClientRects().length)
                        S.move(x.querySelector('.tab-ic'), [{ transform: 'none' }, { transform: `translate(${(i ? 1 : -1) * px}px, ${-px * .7}px)`, offset: .25 }, { transform: 'none' }], { duration: ms, easing: 'ease-out' });
                } };
                if (born) {
                    S.when(40, () => side(3, 150));
                    S.when(190, () => side(5, 160));
                    S.when(T0 - 20, () => side(8, 260));
                }
                const landed = draw.map(() => false);
                const fan = draw.map((_, i) => (n === 1 ? 0 : (i - (n - 1) / 2) / (n - 1) * 2));
                S.run((t) => {
                    if (gap) {
                        const o = part(t, T0 - 20, T0 + 170);
                        const q = Math.sin(part(t, 40, 190) * Math.PI) * .1 + Math.sin(part(t, 190, 350) * Math.PI) * .2 + (o < 1 ? out(o, 2.4) * 1.14 : 1 + .14 * (1 - both(part(t, T0 + 170, T0 + 330))));
                        if (t < T0 + 330)
                            gap.put(clamp(q, 0, 1.2));
                        else
                            gap.free();
                    }
                    const at = S.at(tab), px = at.x, py = bar.t + 24;
                    const lit = born ? Math.max(Math.sin(part(t, 40, 190) * Math.PI) * .3, Math.sin(part(t, 190, 350) * Math.PI) * .5, part(t, T0 - 20, T0 + 60) * (1 - part(t, T0 + 200, last))) : 0;
                    if (lit > .01) {
                        const h = 260 * lit, w = Math.max(6, at.w * .5), l = g.createLinearGradient(0, bar.t + 40, 0, bar.t + 40 - h);
                        l.addColorStop(0, `rgba(255, 232, 178, ${.2 * lit})`);
                        l.addColorStop(1, 'rgba(255, 214, 140, 0)');
                        g.fillStyle = l;
                        for (const k of [1.5, 1.1, .75, .4]) {
                            g.beginPath();
                            g.moveTo(px - w * .5 * k, bar.t + 60);
                            g.lineTo(px + w * .5 * k, bar.t + 60);
                            g.lineTo(px + w * 1.3 * k, bar.t + 40 - h);
                            g.lineTo(px - w * 1.3 * k, bar.t + 40 - h);
                            g.fill();
                        }
                    }
                    g.save();
                    draw.forEach((d, i) => {
                        const s = t - T0 - i * STEP;
                        if (s < 0 || landed[i])
                            return;
                        const up = s < UP, q = up ? out(s / UP, 2.1) : 1 - inn((s - UP) / DOWN, 2);
                        const H = S.h * (n > 1 ? .36 : .42) - Math.abs(fan[i]) * 30, big = n > 1 ? 74 : 128;
                        const x = px + (S.w / 2 + fan[i] * S.w * .36 - px) * Math.sin(Math.min(1, s / (UP + DOWN)) * Math.PI) ** 1.5 * .92;
                        const v = up ? 1 - s / UP : (s - UP) / DOWN;
                        d(g, x, py - H * q, mix(30, big, q), (up ? -1 : 1) * fan[i] * .16 + (up ? -.1 : .14) * v, 1 - .13 * v, 1 + .16 * v);
                        if (!up && s >= UP + DOWN) {
                            landed[i] = true;
                            if (i === 0)
                                for (const f of show)
                                    f();
                            press(S, tab.querySelector('.tab-ic'), 1.8);
                            side(i ? 3 : 6, 240);
                            for (let k = 0; k < (i ? 8 : 26); k++) {
                                const a = rnd(-Math.PI * .92, -Math.PI * .08), sp = rnd(80, 330);
                                S.crumb(px, bar.t + 14, Math.cos(a) * sp, Math.sin(a) * sp, { r: rnd(.5, 1.5) });
                            }
                            if (i === 0) {
                                S.move(tab.querySelector('.tab-n'), [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' });
                                shove(S, { x: px, y: bar.t }, { push: 6, far: 120, ms: 260 });
                            }
                        }
                    });
                    g.restore();
                    return t < last + 300;
                });
            } };
    },
};
export const summonOff = {
    id: 'summon.off',
    when: ({ a, b }) => (list(a).length && !list(b).length ? { gone: list(a) } : null),
    pre: ({ app }) => {
        const f = seen(app, '.sm2-face'), o = app.getBoundingClientRect(), r = f === null || f === void 0 ? void 0 : f.getBoundingClientRect(), tab = tabOf(app);
        return { from: r ? { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, w: r.width } : null, on: !!(tab === null || tab === void 0 ? void 0 : tab.classList.contains('is-on')) };
    },
    post: ({ app, rules }, { gone }, was) => {
        const tab = tabOf(app);
        if (!tab)
            return null;
        tab.hidden = false;
        const gap = tabGap(tab);
        const drop = () => { gap.free(); tab.hidden = true; };
        return { drop, go: () => {
                const S = stage(app, { end: drop }), g = S.g;
                const at = S.at(tab), n = Math.min(5, gone.length), echo = gone.every(isEcho), draw = gone.slice(0, n).map((s) => glyph(rules, s));
                const from = was.from || { x: at.x, y: at.t + 20, w: 34 };
                const HOP = was.from ? 470 : 300, STEP = 50, IN = HOP + (n - 1) * STEP, CLOSE = IN + 60, SHUT = CLOSE + 190;
                const bits = [...tab.children];
                let shut = false;
                const inD = draw.map(() => false);
                S.run((t) => {
                    var _a;
                    g.save();
                    g.beginPath();
                    g.rect(0, 0, S.w, at.t + at.h * .62);
                    g.clip();
                    draw.forEach((d, i) => {
                        const q = part(t, i * STEP, i * STEP + HOP);
                        if (q <= 0 && i)
                            return;
                        const crouch = Math.sin(part(q, 0, .2) * Math.PI) * .16, f = part(q, .16, 1);
                        const x = mix(from.x, at.x, mix(f, both(f), .5)), y = mix(from.y, at.t + at.h + 26, inn(f, 1.9)) - Math.sin(Math.min(1, f * 1.15) * Math.PI) * (was.from ? 34 : 60);
                        g.globalAlpha = echo ? .6 : 1;
                        if (q < 1)
                            d(g, x, y + crouch * 20, mix(from.w, 34, f), f * .5 * (at.x > from.x ? 1 : -1), 1 + crouch, 1 - crouch);
                        else if (!inD[i]) {
                            inD[i] = true;
                            press(S, tab.querySelector('.tab-ic'), 1);
                            for (let k = 0; k < 9; k++)
                                S.crumb(at.x + rnd(-12, 12), at.t + 26, rnd(-80, 80), rnd(-190, -40), { r: rnd(.5, 1.1), life: rnd(.25, .5) });
                        }
                    });
                    g.restore();
                    if (t > IN) {
                        const q = inn(part(t, CLOSE, SHUT), 2);
                        for (const b of bits) {
                            (b).style.opacity = String(1 - part(t, IN, CLOSE + 60));
                            (b).style.transform = `translateY(${(30 * part(t, IN, CLOSE + 60)).toFixed(1)}px)`;
                        }
                        gap.put(1 - q);
                    }
                    if (t >= SHUT && !shut) {
                        shut = true;
                        gap.free();
                        tab.hidden = true;
                        const vis = ([...(((_a = tab.parentElement) === null || _a === void 0 ? void 0 : _a.children) || [])]).filter((x) => x.getClientRects().length);
                        vis.forEach((x) => { const p = S.at(x), s = p.x < at.x ? -1 : 1, k = 5 * Math.exp(-Math.abs(p.x - at.x) / 120); S.move(x.querySelector('.tab-ic'), [{ transform: 'none' }, { transform: `translateX(${(s * k).toFixed(1)}px)`, offset: .3 }, { transform: 'none' }], { duration: 240, easing: 'ease-out' }); });
                    }
                    return t < SHUT + 250;
                });
                S.back(() => { for (const b of bits) {
                    (b).style.opacity = '';
                    (b).style.transform = '';
                } });
            } };
    },
};
export const echoOn = {
    id: 'summon.echo',
    when: ({ a, b, cmds }) => { if (drawn(cmds))
        return null; const was = new Set(list(a).map((x) => x.uid)); return list(b).some((x) => !was.has(x.uid) && isEcho(x)) ? { born: !list(a).length } : null; },
    post: ({ app }, { born }) => {
        const tab = tabOf(app), pic = seen(app, '.ch-pic');
        if (!tab || !pic || !tab.getClientRects().length)
            return null;
        const gap = born ? tabGap(tab) : null;
        gap === null || gap === void 0 ? void 0 : gap.put(0);
        const drop = () => gap === null || gap === void 0 ? void 0 : gap.free();
        return { drop, go: () => {
                const S = stage(app, { end: drop }), p = S.at(pic);
                const show = born ? [...tab.children].map((x) => S.hide(x)) : [];
                const ghosts = [.85, .42, .22].map((o) => {
                    const c = (pic.cloneNode(true));
                    c.querySelectorAll('button').forEach((b) => b.remove());
                    c.style.cssText = `position:absolute;left:${p.l}px;top:${p.t}px;width:${p.w}px;height:${p.h}px;margin:0;opacity:0;filter:grayscale(1) brightness(1.5);transform-origin:50% 50%`;
                    S.layer.prepend(c);
                    return { c, o };
                });
                const OUT = 420, GO = 560, IN = 1180, OPEN = 900;
                let home = false;
                S.run((t) => {
                    if (gap) {
                        const q = both(part(t, OPEN, IN));
                        if (t < IN)
                            gap.put(q);
                        else
                            gap.free();
                    }
                    const at = S.at(tab);
                    ghosts.forEach(({ c, o }, i) => {
                        const s = t - i * 46, a = both(part(s, 0, OUT)), f = both(part(s, GO, IN));
                        const x = a * 46 + Math.sin(s / 26) * 3 * (1 - a), k = mix(1, .3, f);
                        const tx = mix(x, at.x - p.x, f) + Math.sin(f * Math.PI) * 40, ty = mix(a * 14, at.t + 22 - p.y, mix(f, inn(f), .6));
                        c.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${k.toFixed(3)}) skewX(${(Math.sin(s / 120) * 3 * (1 - f)).toFixed(1)}deg)`;
                        c.style.opacity = String(o * Math.min(1, s / 120) * (1 - part(s, IN - 60, IN + 30)) * (t < 0 ? 0 : 1));
                    });
                    if (t >= IN && !home) {
                        home = true;
                        for (const f of show)
                            f();
                        S.move(tab, [{ opacity: .2, filter: 'grayscale(1) brightness(1.6)' }, { opacity: 1, filter: 'grayscale(0) brightness(1)' }], { duration: 340, easing: 'ease-out' });
                        press(S, tab.querySelector('.tab-ic'), .8);
                        for (let k = 0; k < 14; k++)
                            S.crumb(at.x + rnd(-14, 14), at.t + 24, rnd(-60, 60), rnd(-130, -20), { ramp: RAMP.ice, r: rnd(.5, 1.1), fall: 300, life: rnd(.3, .6) });
                    }
                    return t < IN + 340;
                });
            } };
    },
};
