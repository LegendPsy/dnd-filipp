// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/life.js
import { stage, clamp, part, mix, inn, out, both, rnd, RAMP, shove, press, warm, seen, tiles, oldParts, holdParts, hpHold } from './kit.js';
import { shot, cover, place } from './shot.js';
import { wave } from './states.js';
const paneOf = (app) => (app.querySelector('.sheet-pane'));
const death = (s) => { var _a; return ((_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.death) || {}; };
const heartAt = (S) => { const n = seen(S.app, '.hp-seal'); return n ? S.at(n) : { x: S.w - 60, y: 40, l: S.w - 90, t: 10, w: 60, h: 60 }; };
function flame(S, x, y, r, t, a) {
    if (a <= 0)
        return;
    const g = S.g, s = Math.sin(t / 110) * r * .16;
    S.light(x, y, r * 6.5, .5 * a, '255, 224, 178');
    g.save();
    g.globalAlpha = a;
    for (const [k, c] of ([[1, '#ffc98a'], [.66, '#fff0cf'], [.34, '#ffffff']])) {
        const q = r * k, b = y + r * .8;
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(x + s, b - q * 3.1);
        g.bezierCurveTo(x + q * .5 + s * .5, b - q * 1.9, x + q * 1.15, b - q * 1.1, x + q * .8, b - q * .4);
        g.quadraticCurveTo(x, b + q * .5, x - q * .8, b - q * .4);
        g.bezierCurveTo(x - q * 1.15, b - q * 1.1, x - q * .4 + s * .5, b - q * 1.8, x + s, b - q * 3.1);
        g.fill();
    }
    g.restore();
}
export const stable = {
    id: 'life.stable',
    when: ({ a, b }) => { var _a, _b; return !death(a).stable && !!death(b).stable && (((_b = (_a = a.hero.state) === null || _a === void 0 ? void 0 : _a.hp) === null || _b === void 0 ? void 0 : _b.cur) || 0) <= 0; },
    pre: ({ app }) => oldParts(app, '.ft-down'),
    post: ({ app }, _d, was) => {
        const h = holdParts(app, was, '.ft-down');
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, seal = seen(app, '.hp-seal'), c = heartAt(S), W = 330, TIE = 700, KNOT = 860, END = 2000, w = c.w * .56;
                const k = ([{ transform: 'none' }]);
                for (const [T, s, r] of [[60, 1.07, -3], [110, .96, 2], [190, 1.1, 4], [230, .95, -2], [360, 1.05, -3], [420, .97, 1], [560, 1.03, 1], [TIE, .93, 0], [KNOT, .97, 0], [1060, .98, 0], [1160, 1.12, 0], [1330, .99, 0], [1560, 1, 0], [1660, 1.09, 0], [1840, 1, 0]])
                    k.push({ offset: T / END, transform: `scale(${s}) rotate(${r}deg)` });
                k.push({ transform: 'none' });
                S.move(seal, k, { duration: END, easing: 'ease-in-out' });
                let tied = false;
                S.run((t) => {
                    const a = 1 - both(part(t, 1500, 1900)), squeeze = part(t, TIE - 60, TIE) * 2;
                    [[-.42, W - 260, W], [.38, W + 40, TIE - 60]].forEach(([r, t0, t1], i) => {
                        const q = both(part(t, t0, t1));
                        if (q <= 0 || a <= 0)
                            return;
                        g.save();
                        g.globalAlpha = a;
                        g.translate(c.x, c.y + 2);
                        g.rotate(r);
                        const x0 = -w + squeeze, x1 = mix(x0, w - squeeze, q), bow = 7;
                        const band = () => { g.beginPath(); g.moveTo(x0, -6); g.quadraticCurveTo((x0 + x1) / 2, -6 + bow, x1, -6); g.lineTo(x1, 6); g.quadraticCurveTo((x0 + x1) / 2, 6 + bow, x0, 6); g.closePath(); };
                        g.shadowColor = 'rgba(6, 4, 9, .7)';
                        g.shadowBlur = 6;
                        g.shadowOffsetY = 3;
                        band();
                        const l = g.createLinearGradient(0, -8, 0, 12);
                        l.addColorStop(0, '#fffaf0');
                        l.addColorStop(.6, '#e6dac4');
                        l.addColorStop(1, '#b9a88e');
                        g.fillStyle = l;
                        g.fill();
                        g.shadowColor = 'transparent';
                        g.strokeStyle = 'rgba(90, 70, 58, .7)';
                        g.lineWidth = 1;
                        g.stroke();
                        g.save();
                        g.clip();
                        g.strokeStyle = 'rgba(120, 98, 80, .28)';
                        for (let x = x0; x < x1; x += 5) {
                            g.beginPath();
                            g.moveTo(x, -8);
                            g.lineTo(x + 3, 16);
                            g.stroke();
                        }
                        g.restore();
                        if (q < 1) {
                            g.lineCap = 'round';
                            for (const [lw, col] of ([[13, 'rgba(90, 70, 58, .8)'], [11, '#f3e9d6']])) {
                                g.strokeStyle = col;
                                g.lineWidth = lw;
                                g.beginPath();
                                g.moveTo(x1, bow * .2);
                                g.quadraticCurveTo(x1 + 26, -10 - i * 6, x1 + 60, -46 + Math.sin(t / 60) * 4);
                                g.stroke();
                            }
                        }
                        g.restore();
                    });
                    if (t > TIE && a > 0) {
                        const q = out(part(t, TIE, KNOT)), z = 1.25 - .25 * q;
                        g.save();
                        g.globalAlpha = a;
                        g.translate(c.x, c.y + 6);
                        g.scale(z * q, z * q);
                        g.fillStyle = '#f7eedd';
                        g.strokeStyle = 'rgba(90, 70, 58, .85)';
                        g.lineWidth = 1.2;
                        for (const s of [-1, 1]) {
                            g.beginPath();
                            g.moveTo(s * -2, 0);
                            g.quadraticCurveTo(s * 9, 6, s * 11, 19);
                            g.lineTo(s * 17, 15);
                            g.quadraticCurveTo(s * 13, 2, s * 3, -3);
                            g.closePath();
                            g.fill();
                            g.stroke();
                        }
                        g.beginPath();
                        g.ellipse(0, 0, 5, 4.4, 0, 0, 6.29);
                        g.fill();
                        g.stroke();
                        g.restore();
                    }
                    if (t >= KNOT && !tied) {
                        tied = true;
                        h.drop();
                        const n = seen(app, '.ft-down');
                        press(S, n, .5);
                        warm(S, n);
                    }
                    S.light(c.x, c.y, 90, .3 * (wave(t, 1080, 1420) + wave(t, 1580, 1900)), '255, 206, 184');
                    return t < END;
                });
            } };
    },
};
export const dead = {
    id: 'life.dead',
    when: ({ a, b }) => !death(a).dead && !!death(b).dead,
    pre: ({ app }) => { var _a; const n = seen(app, '.hp-seal'), o = app.getBoundingClientRect(), r = n === null || n === void 0 ? void 0 : n.getBoundingClientRect(), b = (_a = seen(app, '.hp-bar')) === null || _a === void 0 ? void 0 : _a.getBoundingClientRect(); return { bar: b ? { l: b.left - o.left, t: b.top - o.top, w: b.width, h: b.height } : null, s: shot(paneOf(app)), pic: n && shot(n), p: r ? { l: r.left - o.left, t: r.top - o.top, w: r.width, h: r.height, x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 } : null }; },
    post: ({ app }, _d, { s, pic, p: c, bar }) => {
        if (!s)
            return null;
        const off = cover(app, s);
        return { drop: off, go: () => {
                const S = stage(app, { end: off }), g = S.g, p = place(app, s), cv = s.canvas, slab = seen(app, '.ft-down'), lay = S.hide(slab), hide = S.hide(seen(app, '.hp-seal'));
                off();
                const h = c || heartAt(S), B1 = 120, CRACK = 520, FALL = 700, GREY = 640, SWAP = 1500, SLAB = 1650, END = 2300;
                let down = false, broke = false;
                let nest = null;
                const sock = () => { if (nest)
                    return nest; nest = document.createElement('canvas'); nest.width = (pic === null || pic === void 0 ? void 0 : pic.canvas.width) || 1; nest.height = (pic === null || pic === void 0 ? void 0 : pic.canvas.height) || 1; const q = (nest.getContext('2d')); if (pic)
                    q.drawImage(pic.canvas, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#3b2d37'; q.fillRect(0, 0, nest.width, nest.height); return nest; };
                const zig = Array.from({ length: 7 }, (_, i) => [(i % 2 ? 1 : -1) * rnd(2, 5) * (i && i < 6 ? 1 : .2), h.t + h.h * (.12 + .78 * i / 6)]);
                S.run((t) => {
                    const q = both(part(t, GREY, SWAP - 150)), a = 1 - part(t, SWAP - 100, SWAP + 260);
                    if (a > 0) {
                        g.save();
                        g.globalAlpha = a;
                        g.beginPath();
                        g.roundRect(p.l, p.t, p.w, p.h, 18);
                        g.clip();
                        g.drawImage(cv, p.l, p.t, p.w, p.h);
                        if (bar && t > CRACK) {
                            const f = out(part(t, CRACK, CRACK + 340));
                            g.fillStyle = '#1d1822';
                            g.fillRect(bar.l + bar.w * (1 - f) + 2, bar.t + 2, bar.w * f - 4, bar.h - 4);
                        }
                        if (pic && c && t > CRACK)
                            g.drawImage(sock(), h.l - 1, h.t - 1, h.w + 2, h.h + 2);
                        g.globalCompositeOperation = 'saturation';
                        const l = g.createLinearGradient(0, p.t, 0, p.t + p.h);
                        l.addColorStop(0, 'rgba(120, 120, 120, 1)');
                        l.addColorStop(clamp(q * 1.2), `rgba(120, 120, 120, ${q > 0 ? 1 : 0})`);
                        l.addColorStop(clamp(q * 1.2 + .15), `rgba(120, 120, 120, ${q > .85 ? 1 : 0})`);
                        if (q > 0) {
                            g.fillStyle = l;
                            g.fillRect(p.l, p.t, p.w, p.h);
                        }
                        g.globalCompositeOperation = 'source-over';
                        g.fillStyle = `rgba(12, 10, 16, ${(.42 * q).toFixed(3)})`;
                        g.fillRect(p.l, p.t, p.w, p.h);
                        g.restore();
                    }
                    if (pic && c && t < FALL + 900) {
                        const beat = 1 + .16 * wave(t, B1, B1 + 170) + .07 * wave(t, 380, 480), f = Math.max(0, t - FALL) / 1000, sag = part(t, CRACK, FALL) * 3;
                        for (const sd of [-1, 1]) {
                            g.save();
                            g.globalAlpha = 1 - part(f, .45, .8);
                            g.translate(h.x + sd * (sag + 34 * f), h.y + 1050 * f * f * (sd < 0 ? 1 : .82));
                            g.rotate(sd * (sag * .03 + f * 1.4));
                            g.scale(beat, beat);
                            if (t > CRACK) {
                                g.beginPath();
                                g.moveTo(sd * 200, -200);
                                g.lineTo(zig[0][0], -200);
                                for (const [x, y] of zig)
                                    g.lineTo(x, y - h.y);
                                g.lineTo(0, 200);
                                g.lineTo(sd * 200, 200);
                                g.closePath();
                                g.clip();
                            }
                            else if (sd > 0) {
                                g.restore();
                                continue;
                            }
                            g.filter = t > CRACK ? `saturate(${(1 - part(t, CRACK, FALL + 200) * .8).toFixed(2)})` : 'none';
                            g.drawImage(pic.canvas, -h.w / 2, -h.h / 2, h.w, h.h);
                            g.restore();
                        }
                        if (t > CRACK - 90 && t < FALL) {
                            g.strokeStyle = '#1a1016';
                            g.lineWidth = 2.6;
                            g.beginPath();
                            zig.slice(0, 1 + Math.ceil(part(t, CRACK - 90, CRACK) * 6)).forEach(([x, y], i) => (i ? g.lineTo(h.x + x, y) : g.moveTo(h.x + x, y)));
                            g.stroke();
                        }
                    }
                    if (t >= CRACK && !broke) {
                        broke = true;
                        for (let i = 0; i < 18; i++)
                            S.crumb(h.x, h.y + rnd(-18, 18), rnd(-120, 120), rnd(-120, 40), { ramp: RAMP.blood, r: rnd(.5, 1.5) });
                    }
                    if (t >= SWAP && !down) {
                        hide();
                    }
                    const u = part(t, FALL + 40, SWAP + 350);
                    if (u > 0)
                        flame(S, h.x + Math.sin(u * 5) * 16 - 40 * u, mix(h.y, -50, inn(u, 1.5)) + 30 * wave(t, FALL + 40, FALL + 500), 7.5, t, part(u, 0, .12));
                    if (t >= SLAB && !down) {
                        down = true;
                        lay();
                        S.move(slab, [{ transform: 'translateY(-60px)', opacity: 0 }, { transform: 'translateY(-52px)', opacity: 1, offset: .12, easing: 'cubic-bezier(.6, 0, 1, .6)' }, { transform: 'none', offset: .5 }, { transform: 'translateY(-2px)', offset: .7 }, { transform: 'none' }], { duration: 460 });
                        S.when(SLAB + 230, () => { if (slab)
                            shove(S, S.at(slab), { push: 11, far: 240, ms: 380, skip: (n) => n === slab }); });
                    }
                    return t < END;
                });
            } };
    },
};
export const revive = {
    id: 'life.revive',
    when: ({ a, b }) => { var _a, _b; return !!death(a).dead && !death(b).dead && (((_b = (_a = b.hero.state) === null || _a === void 0 ? void 0 : _a.hp) === null || _b === void 0 ? void 0 : _b.cur) || 0) > 0; },
    pre: ({ app }) => shot(paneOf(app)),
    post: ({ app }, _d, s) => {
        if (!s)
            return null;
        const off = cover(app, s);
        return { drop: off, go: () => {
                const S = stage(app, { end: off }), g = S.g, p = place(app, s), c = heartAt(S), h = hpHold(app, { cur: 0, fill: 0 }), seal = seen(app, '.hp-seal'), R = Math.hypot(S.w, S.h), IN = 720, OPEN = 1650, END = 1850;
                off();
                h === null || h === void 0 ? void 0 : h.put(0);
                S.back(() => h === null || h === void 0 ? void 0 : h.put(1));
                const old = document.createElement('canvas');
                old.width = s.canvas.width;
                old.height = s.canvas.height;
                const q0 = (old.getContext('2d'));
                const fade = () => { q0.filter = 'saturate(.15) brightness(.72)'; q0.clearRect(0, 0, old.width, old.height); q0.drawImage(s.canvas, 0, 0); };
                fade();
                let lit = false;
                S.run((t) => {
                    const r = t < IN ? 0 : mix(0, 74, out(part(t, IN, IN + 220))) - 14 * wave(t, IN + 220, IN + 420) + (R * 1.35 - 74) * inn(part(t, IN + 380, OPEN), 1.35);
                    if (t < OPEN) {
                        g.save();
                        g.beginPath();
                        g.roundRect(p.l, p.t, p.w, p.h, 18);
                        g.clip();
                        g.globalAlpha = part(t, 0, 160);
                        if (g.globalAlpha < 1) {
                            const a = g.globalAlpha;
                            g.globalAlpha = 1;
                            g.drawImage(s.canvas, p.l, p.t, p.w, p.h);
                            g.globalAlpha = a;
                        }
                        g.drawImage(old, p.l, p.t, p.w, p.h);
                        g.restore();
                        g.globalAlpha = 1;
                        if (r > 0) {
                            const soft = 20 + r * .3, m = g.createRadialGradient(c.x, c.y, Math.max(0, r - soft), c.x, c.y, Math.max(1, r));
                            m.addColorStop(0, 'rgba(0, 0, 0, 1)');
                            m.addColorStop(1, 'rgba(0, 0, 0, 0)');
                            g.globalCompositeOperation = 'destination-out';
                            g.fillStyle = m;
                            g.fillRect(0, 0, S.w, S.h);
                            g.globalCompositeOperation = 'source-over';
                        }
                    }
                    const u = part(t, 40, IN);
                    if (u < 1)
                        flame(S, c.x - 60 * (1 - u) ** 1.5 + Math.sin(u * 7) * 14 * (1 - u), mix(-40, c.y - 4, out(u, 1.5)), 7.5, t, part(u, 0, .1));
                    h === null || h === void 0 ? void 0 : h.put(both(part(t, IN + 100, IN + 500)));
                    if (t >= IN && !lit) {
                        lit = true;
                        S.move(seal, [{ transform: 'none' }, { transform: 'scale(.9)', offset: .08 }, { transform: 'scale(1.3)', offset: .24 }, { transform: 'scale(.98)', offset: .44 }, { transform: 'scale(1.2)', offset: .62 }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' });
                        for (let i = 0; i < 28; i++) {
                            const a = rnd(0, 6.28), v = rnd(50, 260);
                            S.crumb(c.x, c.y, Math.cos(a) * v, Math.sin(a) * v, { fall: 100, r: rnd(.6, 1.8), life: rnd(.4, .9) });
                        }
                        S.when(IN + 540, () => shove(S, c, { push: 9, far: 480, ms: 460, speed: 1.4, skip: (x) => x.classList.contains('vit-hp') }));
                    }
                    S.light(c.x, c.y, 120 + r * .2, .55 * (wave(t, IN - 30, IN + 380) + wave(t, IN + 460, OPEN)), '255, 218, 178');
                    return t < END;
                });
            } };
    },
};
const ills = (s) => { var _a; return (((_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.ills) || []); };
const blots = (at, c) => Array.from({ length: 30 }, () => { const a = rnd(-.4, 1.9), d = rnd(24, 520) ** 1.02, x = clamp(c.x + Math.cos(a) * d, at.l + 14, at.l + at.w - 14), y = clamp(c.y + Math.sin(a) * d, at.t + 12, at.t + at.h - 14); return { x, y, d: Math.hypot(x - c.x, y - c.y), r: rnd(8, 28), k: Array.from({ length: 9 }, () => rnd(.72, 1.22)), s: rnd(0, 6.28) }; });
function blot(g, b, q, a) {
    if (q <= 0 || a <= 0)
        return;
    g.globalAlpha = a;
    for (let i = 0; i < 4; i++) {
        const f = b.s + i * 1.7, r = b.r * q * b.k[i] * (i ? .72 : 1.1), x = b.x + (i ? Math.cos(f) * b.r * q * .75 : 0), y = b.y + (i ? Math.sin(f) * b.r * q * .6 : 0), l = g.createRadialGradient(x, y, 0, x, y, r);
        l.addColorStop(0, 'rgba(112, 34, 40, .78)');
        l.addColorStop(.42, 'rgba(142, 66, 44, .6)');
        l.addColorStop(.72, 'rgba(176, 138, 62, .34)');
        l.addColorStop(1, 'rgba(176, 138, 62, 0)');
        g.fillStyle = l;
        g.beginPath();
        g.arc(x, y, r, 0, 6.29);
        g.fill();
    }
    g.globalAlpha = 1;
}
const ill = (on) => ({
    id: on ? 'life.ill' : 'life.well',
    when: ({ a, b }) => { const [x, y] = on ? [a, b] : [b, a], was = new Set(ills(x).map((z) => z.n || z)); return ills(y).some((z) => !was.has(z.n || z)); },
    pre: ({ app }) => oldParts(app, '.ft-now, .foot-cond'),
    post: ({ app }, _d, was) => {
        const h = holdParts(app, was, '.ft-now, .foot-cond');
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, pane = paneOf(app), at = S.at(pane), pic = seen(app, '.ch-pic'), c = pic ? S.at(pic) : { x: 70, y: 55, w: 100, h: 90 }, list = blots(at, c), END = on ? 1750 : 1500, n0 = seen(app, '.ft-now'), to = n0 ? S.at(n0) : { x: at.x, y: 100 };
                let told = false;
                const tell = () => { if (told)
                    return; told = true; h.drop(); const n = seen(app, '.ft-now'); press(S, n, on ? .8 : -.4); warm(S, n); };
                if (on) {
                    for (const n of tiles(app)) {
                        const k = ([]);
                        for (let i = 0; i <= 40; i++) {
                            const f = i / 40, a = Math.max(wave(f, .06, .24), .8 * wave(f, .36, .52), .5 * wave(f, .64, .78));
                            k.push({ transform: `translateX(${((i % 2 ? 1 : -1) * 2.7 * a).toFixed(2)}px) rotate(${((i % 2 ? 1 : -1) * .5 * a).toFixed(2)}deg)` });
                        }
                        k.push({ transform: 'none' });
                        S.move(n, k, { duration: 1450, delay: rnd(0, 40) });
                    }
                    S.move(pic, [{ filter: 'none' }, { filter: 'sepia(.7) saturate(1.5) hue-rotate(12deg)', offset: .25 }, { filter: 'sepia(.7) saturate(1.5) hue-rotate(12deg)', offset: .7 }, { filter: 'none' }], { duration: END - 60 });
                }
                else
                    S.move(pane, [{ transform: 'none' }, { transform: 'scale(.992, .985)', offset: .3 }, { transform: 'scale(1.004, 1.008)', offset: .72 }, { transform: 'none' }], { duration: END - 60, easing: 'ease-in-out' });
                const drops = Array.from({ length: 16 }, (_, i) => { const b = list[i * 2 % list.length]; return { x: b.x + rnd(-10, 10), y: b.y, d: 330 + i * 26 + rnd(0, 60), v: rnd(380, 640), r: rnd(3, 5.6) }; });
                S.run((t) => {
                    g.save();
                    g.beginPath();
                    g.roundRect(at.l, at.t, at.w, at.h, 18);
                    g.clip();
                    const heat = on ? wave(t, 0, 1500) : wave(t, 0, 760);
                    S.light(c.x, c.y, 260, .26 * heat, '232, 150, 84');
                    for (const b of list) {
                        if (on) {
                            const q = out(part(t, 90 + b.d * 1.15, 420 + b.d * 1.15), 2), go = inn(part(t, 1120 + (520 - b.d) * .25, 1420 + (520 - b.d) * .25), 1.6), z = { ...b, x: mix(b.x, to.x, go), y: mix(b.y, to.y, go) };
                            blot(g, z, q * (1 - go * .8), .85 * (1 - part(go, .85, 1)));
                        }
                        else {
                            const wash = part(t, 420 + (b.y - at.t) * .55, 640 + (b.y - at.t) * .55);
                            blot(g, { ...b, y: b.y + 26 * inn(wash) }, out(part(t, 0, 170)) * (1 - .3 * wash), .85 * (1 - wash));
                        }
                    }
                    if (!on)
                        for (const d of drops) {
                            const s = Math.max(0, t - d.d) / 1000, grow = part(t, d.d - 130, d.d);
                            if (!grow)
                                continue;
                            const y = d.y + d.v * s * (s < .15 ? s / .15 : 1), a = 1 - part(y, at.t + at.h - 40, at.t + at.h);
                            if (a <= 0)
                                continue;
                            const l = g.createLinearGradient(0, d.y, 0, y);
                            l.addColorStop(0, 'rgba(200, 230, 246, 0)');
                            l.addColorStop(1, `rgba(200, 230, 246, ${.4 * a})`);
                            g.strokeStyle = l;
                            g.lineWidth = d.r * 1.3;
                            g.lineCap = 'round';
                            g.beginPath();
                            g.moveTo(d.x, Math.max(d.y, y - 190));
                            g.lineTo(d.x, y);
                            g.stroke();
                            g.globalAlpha = a;
                            g.fillStyle = '#c6e6f6';
                            g.strokeStyle = 'rgba(18, 13, 21, .5)';
                            g.lineWidth = 1.1;
                            g.beginPath();
                            g.moveTo(d.x, y - d.r * 2.2 * grow);
                            g.bezierCurveTo(d.x + d.r * 1.4, y, d.x + d.r, y + d.r * grow, d.x, y + d.r * grow);
                            g.bezierCurveTo(d.x - d.r, y + d.r * grow, d.x - d.r * 1.4, y, d.x, y - d.r * 2.2 * grow);
                            g.stroke();
                            g.fill();
                            g.fillStyle = '#fff';
                            g.beginPath();
                            g.arc(d.x - d.r * .3, y - d.r * .1, d.r * .25, 0, 6.29);
                            g.fill();
                            g.globalAlpha = 1;
                        }
                    g.restore();
                    if (t > (on ? 1400 : 260))
                        tell();
                    return t < END;
                });
            } };
    },
});
export const illOn = ill(true), illOff = ill(false);
