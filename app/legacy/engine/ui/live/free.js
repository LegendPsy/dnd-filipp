// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/free.js
import { stage, clamp, part, mix, inn, out, both, rnd, RAMP, shove, press, warm, seen, tiles, oldParts, holdParts } from './kit.js';
import { shot, place } from './shot.js';
import { SIGN, list, head, wave, wash, asPicture, lid, fingers, rockOf, carve, rope1 } from './states.js';
import { drawn } from './summon.js';
function star(g, x, y, r, a, o) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.globalAlpha = o;
    g.beginPath();
    for (let k = 0; k < 10; k++) {
        const R = k % 2 ? r * .45 : r, f = k * Math.PI / 5;
        g.lineTo(Math.cos(f) * R, Math.sin(f) * R);
    }
    g.closePath();
    g.strokeStyle = 'rgba(18, 13, 21, .7)';
    g.lineWidth = 2.4;
    g.lineJoin = 'round';
    g.stroke();
    g.fillStyle = '#ffe9b4';
    g.fill();
    g.restore();
}
const inside = ({ S, at }, f) => { S.g.save(); S.g.beginPath(); S.g.roundRect(at.l, at.t, at.w, at.h, 18); S.g.clip(); f(); S.g.restore(); };
export const PLAY = {
    blinded(b) {
        const { S, at } = b, END = 1240, GO = 760;
        S.when(GO, () => shove(S, { x: at.l + at.w / 2, y: at.t + at.h * .53 }, { push: 6, far: 420, speed: 2 }));
        return (t) => {
            const open = t < 130 ? 1 - out(part(t, 0, 130)) : .13 * wave(t, 210, 380) + .24 * both(part(t, 430, 560)) * (1 - part(t, 580, 680)) + inn(part(t, 690, END - 120), 1.7);
            const milk = (.3 * wave(t, 210, 380) + .5 * part(t, 430, 620)) * (1 - part(t, 760, END));
            if (milk > 0)
                wash(b, `rgba(255, 246, 226, ${milk.toFixed(3)})`);
            if (open < 1)
                inside(b, () => { lid(b, 1 - open, 1); lid(b, 1 - open, -1); });
            return t < END;
        };
    },
    charmed(b) {
        const { S, app } = b, g = S.g, seal = seen(app, '.hp-seal'), c = seal ? S.at(seal) : { x: S.w - 60, y: 36, w: 60, h: 60 };
        const PULL = 130, SNAP = 560, END = 1300, from = { x: -20, y: S.h * .56 }, D = END - 40;
        const dx = from.x - c.x, dy = from.y - c.y, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
        const to = (k, r = 0, s = '') => `translate(${(ux * k).toFixed(1)}px, ${(uy * k).toFixed(1)}px) rotate(${r}deg) ${s}`;
        S.move(seal, [{ transform: 'none', easing: 'ease-out' }, { transform: to(46, -14, 'scale(1.1, .93)'), offset: PULL / D }, { transform: to(38, -11, 'scale(1.06, .95)'), offset: 300 / D }, { transform: to(20, -7), offset: SNAP / D, easing: 'cubic-bezier(.1, .7, .4, 1)' },
            { transform: to(-26, 12, 'scale(.95, 1.06)'), offset: 660 / D, easing: 'ease-in-out' }, { transform: to(10, -5), offset: 790 / D, easing: 'ease-in-out' }, { transform: 'none', offset: 900 / D }, { transform: 'scale(1.22)', offset: 990 / D }, { transform: 'scale(.97)', offset: 1120 / D }, { transform: 'none' }], { duration: D });
        let cut = false;
        const fray = [.42, .47, .53];
        return (t) => {
            const h = seal ? S.at(seal) : c, tight = part(t, 0, PULL), s = Math.max(0, t - SNAP) / 1000, gone = part(t, SNAP + 90, SNAP + 520);
            const hum = tight * Math.sin(t / 9) * 2.2 * part(t, 200, SNAP);
            if (t < SNAP + 520)
                for (const [w, col] of ([[7, 'rgba(255, 122, 200, .2)'], [3.2, 'rgba(18, 13, 21, .5)'], [2, '#ff8fd2']])) {
                    g.strokeStyle = col;
                    g.lineWidth = w;
                    g.lineCap = 'round';
                    const X = (f) => mix(from.x, h.x, f), Y = (f) => mix(from.y, h.y, f);
                    if (t < SNAP) {
                        g.globalAlpha = tight;
                        g.beginPath();
                        g.moveTo(from.x, from.y);
                        g.quadraticCurveTo(X(.5) + hum, Y(.5) + hum + 60 * (1 - tight), h.x, h.y);
                        g.stroke();
                        g.beginPath();
                        g.ellipse(h.x, h.y + 2, 25, 9, -.35, 0, 6.29);
                        g.stroke();
                    }
                    else {
                        g.globalAlpha = 1 - gone;
                        g.beginPath();
                        for (let i = 0; i <= 18; i++) {
                            const f = i / 18 * .48 * (1 - out(gone, 1.6)), k = i / 18;
                            const x = X(f) - uy * Math.sin(k * 9 - s * 30) * 34 * k, y = Y(f) + ux * Math.sin(k * 9 - s * 30) * 34 * k + 200 * s * k;
                            if (i)
                                g.lineTo(x, y);
                            else
                                g.moveTo(x, y);
                        }
                        g.stroke();
                        g.beginPath();
                        g.ellipse(h.x + ux * 60 * s, h.y + 2 + 40 * s + 700 * s * s, 25 + 30 * s, 9 + 10 * s, -.35 - s * 2, 0, 5.2);
                        g.stroke();
                    }
                }
            g.globalAlpha = 1;
            if (t < SNAP)
                fray.forEach((f, i) => { const q = part(t, 250 + i * 95, 330 + i * 95); if (!q)
                    return; const x = mix(from.x, h.x, f), y = mix(from.y, h.y, f); g.strokeStyle = '#ffc0e6'; g.lineWidth = 1.3; for (const e of [-1, 1]) {
                    g.beginPath();
                    g.moveTo(x, y);
                    g.quadraticCurveTo(x + ux * 12 * e, y + uy * 12 * e - 12 * q, x + ux * 20 * e + 8 * e, y + uy * 20 * e - 20 * q);
                    g.stroke();
                } });
            if (t >= SNAP && !cut) {
                cut = true;
                const x = mix(from.x, h.x, .48), y = mix(from.y, h.y, .48);
                for (let i = 0; i < 26; i++) {
                    const a = rnd(0, 6.28), v = rnd(50, 260);
                    S.crumb(x, y, Math.cos(a) * v, Math.sin(a) * v, { ramp: RAMP.pink, r: rnd(.5, 1.4) });
                }
                shove(S, { x, y }, { push: 8, far: 180 });
            }
            S.light(h.x, h.y, 95, .4 * wave(t, 900, 1200), '255, 190, 176');
            return t < END;
        };
    },
    deafened(b) {
        const { S, app, at } = b, g = S.g, c = head(b), GO = 190, END = 1250, y0 = at.t + at.h * .46, V = 620;
        for (const n of tiles(app)) {
            const p = S.at(n), d = GO + 160 + Math.abs(p.x - c.x) / at.w * V * .8, k = ([{ transform: 'none' }]);
            for (let i = 1; i <= 14; i++)
                k.push({ transform: `translateY(${(Math.sin(i * 1.9) * 5.5 * Math.sin(i / 15 * Math.PI)).toFixed(1)}px)` });
            k.push({ transform: 'none' });
            S.move(n, k, { duration: 460, delay: d });
        }
        return (t) => {
            const born = part(t, 0, 110), front = part(t, GO, GO + V), fade = part(t, END - 330, END), mute = (1 - front) * .5 * born;
            if (mute > 0)
                inside(b, () => { const x = mix(c.x, at.l + at.w + 60, front), l = g.createLinearGradient(x - 60, 0, x, 0); l.addColorStop(0, 'rgba(24, 23, 31, 0)'); l.addColorStop(1, `rgba(24, 23, 31, ${(.5 * born).toFixed(3)})`); g.fillStyle = l; g.fillRect(at.l, at.t, at.w, at.h); });
            for (const [w, o, k] of [[13, .1, 1.25], [5, .22, 1.1], [1.8, .95, 1]]) {
                g.beginPath();
                for (let i = 0; i <= 120; i++) {
                    const x = mix(at.l + 8, at.l + at.w - 8, i / 120), far = Math.abs(x - c.x) / at.w, live = both(part(t, GO + far * V, GO + far * V + 240)), f = i / 120;
                    const y = y0 + (Math.sin(f * 46 - t / 14) * .62 + Math.sin(f * 107 + t / 9) * .38) * 74 * live * k * (1 + .5 * wave(t, GO, END)) * (.45 + .55 * Math.sin(f * Math.PI));
                    if (i)
                        g.lineTo(x, y);
                    else
                        g.moveTo(x, y);
                }
                g.strokeStyle = '#d9e6ff';
                g.lineWidth = w;
                g.globalAlpha = o * born * (1 - fade);
                g.lineJoin = 'round';
                g.stroke();
            }
            g.globalAlpha = 1;
            return t < END;
        };
    },
    frightened(b) {
        const { S, app, at } = b, g = S.g, c = { x: at.l + at.w * .5, y: at.t + at.h * .58 }, IN = 120, SHAKE = 420, HUSH = 700, OUT = 980, END = 1330;
        for (const n of tiles(app)) {
            const p = S.at(n), dx = (c.x - p.x) * .2, dy = (c.y - p.y) * .21, k = ([{ transform: 'none' }]);
            for (let i = 0; i <= 12; i++) {
                const a = 2.4 * (1 - i / 14);
                k.push({ offset: (IN + (SHAKE - IN) * i / 12) / END, transform: `translate(${(dx + (i % 2 ? a : -a)).toFixed(1)}px, ${dy.toFixed(1)}px) scale(.93)` });
            }
            k.push({ offset: HUSH / END, transform: `translate(${dx * 1.12}px, ${dy * 1.12}px) scale(.91)`, easing: 'cubic-bezier(.3, 0, .2, 1)' }, { offset: OUT / END, transform: `translate(${-dx * .16}px, ${-dy * .16}px) scale(1.02)`, easing: 'ease-in-out' }, { transform: 'none' });
            S.move(n, k, { duration: END, easing: 'ease-out' });
        }
        return (t) => {
            const q = part(t, 0, IN) * (1 - both(part(t, HUSH, OUT + 80))), w = part(t, HUSH, OUT + 200);
            const m = g.createRadialGradient(c.x, c.y, at.w * .3, c.x, c.y, at.h * .62);
            m.addColorStop(0, 'rgba(64, 86, 140, 0)');
            m.addColorStop(1, `rgba(64, 86, 140, ${(.42 * q).toFixed(3)})`);
            wash(b, (m));
            if (w > 0 && w < 1)
                inside(b, () => { const r = mix(20, at.h * .75, out(w)), l = g.createRadialGradient(c.x, c.y, r * .55, c.x, c.y, r); l.addColorStop(0, 'rgba(255, 214, 160, 0)'); l.addColorStop(.7, `rgba(255, 214, 160, ${(.2 * (1 - w)).toFixed(3)})`); l.addColorStop(1, 'rgba(255, 214, 160, 0)'); g.fillStyle = l; g.fillRect(at.l, at.t, at.w, at.h); });
            return t < END;
        };
    },
    grappled(b) {
        const { S, pane, at } = b, IN = 130, T1 = 190, T2 = 470, OFF = 780, END = 1220, cy = at.t + at.h * .47, l0 = at.l;
        S.move(pane, [{ transform: 'none' }, { transform: 'translateX(-14px) rotate(-.7deg)', offset: IN / END }, { transform: 'translateX(18px) rotate(.8deg) scaleX(1.012)', offset: 310 / END, easing: 'ease-in' }, { transform: 'translateX(-6px)', offset: 440 / END }, { transform: 'translateX(24px) rotate(1.1deg) scaleX(1.02)', offset: 640 / END }, { transform: 'translateX(12px) rotate(.5deg)', offset: (OFF - 40) / END, easing: 'cubic-bezier(.2, .8, .4, 1)' },
            { transform: 'translateX(38px) rotate(1.8deg)', offset: 890 / END, easing: 'ease-in-out' }, { transform: 'translateX(-8px) rotate(-.4deg)', offset: 1060 / END, easing: 'ease-in-out' }, { transform: 'none' }], { duration: END });
        let free = false;
        return (t) => {
            const jerk = wave(t, T1, T1 + 230) + wave(t, T2, T2 + 260), p = S.at(pane);
            const slip = [560, 330, 640, 720].map((at0, i) => out(part(t, at0, at0 + 150), 1.6) * 1.4 + jerk * .1 * (i + 1) * .4);
            if (t < OFF + 160)
                fingers(b, mix(l0, p.l, .35), cy, out(part(t, 0, IN), 2), Math.min(1, jerk), slip);
            if (t >= OFF - 20 && !free) {
                free = true;
                for (let i = 0; i < 26; i++)
                    S.crumb(at.l + rnd(0, 30), cy + rnd(-90, 90), rnd(20, 240), rnd(-160, 60), { ramp: RAMP.paper, fall: 500, r: rnd(.5, 1.6), life: rnd(.3, .6) });
                shove(S, { x: at.l, y: cy }, { push: 9, far: 260 });
            }
            return t < END;
        };
    },
    incapacitated(b) {
        const { S, app, at } = b, all = tiles(app).map((n) => ({ n, p: S.at(n) })).sort((x, y) => x.p.y - y.p.y || x.p.x - y.p.x), STEP = Math.min(46, 620 / Math.max(1, all.length)), T0 = 230;
        let end = 0;
        all.forEach(({ n, p }, i) => {
            const side = i % 2 ? 1 : -1, a = Math.min(15, 1300 / Math.max(80, p.w)) * side, up = T0 + i * STEP, D = up + 330, el = (n);
            end = Math.max(end, D);
            el.style.transformOrigin = side > 0 ? '10% 14%' : '90% 14%';
            S.back(() => { el.style.transformOrigin = ''; });
            S.move(n, [{ transform: 'none', easing: 'ease-in' }, { transform: `rotate(${a * 1.2}deg)`, offset: 110 / D, easing: 'ease-in-out' }, { transform: `rotate(${a * .9}deg)`, offset: 200 / D, easing: 'ease-in-out' }, { transform: `rotate(${a}deg)`, offset: up / D, easing: 'cubic-bezier(.5, 0, .9, .6)' }, { transform: `rotate(${-a * .22}deg)`, offset: (up + 150) / D, easing: 'ease-out' }, { transform: `rotate(${a * .08}deg)`, offset: (up + 235) / D }, { transform: 'none' }], { duration: D });
            S.when(up + 150, () => { const x = side > 0 ? p.l + p.w - 8 : p.l + 8; for (let k = 0; k < 4; k++)
                S.crumb(x, p.t + 8, rnd(-80, 80), rnd(-130, 0), { ramp: RAMP.steel, r: rnd(.4, 1), life: rnd(.15, .32) }); });
        });
        return (t) => t < Math.max(end, 600) && at.w > 0;
    },
    invisible(b) {
        const { S, app, at } = b, g = S.g, c = head(b), IN = 150, GO = .92, T0 = 260, far = Math.hypot(at.w, at.h), END = T0 + far / GO + 260;
        const all = [...new Set([...tiles(app), ...([...app.querySelectorAll('.sheet-pane :is(.ch-pic, .ch-who, .ft-field, .ft-cls, .part-h)')])])];
        for (const n of all) {
            if (n.closest('.ft-field, .ft-cls') && !n.matches('.ft-field, .ft-cls'))
                continue;
            const p = S.at(n), at0 = T0 + Math.hypot(p.x - c.x, p.y - c.y) / GO, D = at0 + 260;
            S.move(n, [{ opacity: 1, filter: 'none' }, { opacity: .08, filter: 'none', offset: IN / D }, { opacity: .08, filter: 'brightness(1.7)', offset: at0 / D }, { opacity: 1, filter: 'brightness(1.45)', offset: (at0 + 90) / D }, { opacity: 1, filter: 'none' }], { duration: D });
        }
        const spots = tiles(app).map((n) => S.at(n));
        return (t) => {
            const r = (t - T0) * GO;
            g.lineWidth = 1.1;
            for (const p of spots) {
                const d = Math.hypot(p.x - c.x, p.y - c.y), q = part(t, 60, IN) * (1 - part(r, d, d + 90));
                if (q <= 0)
                    continue;
                g.strokeStyle = `rgba(214, 236, 255, ${(.5 * q).toFixed(3)})`;
                g.beginPath();
                g.roundRect(p.l + 1, p.t + 1, p.w - 2, p.h - 2, 10);
                g.stroke();
            }
            if (r > 0 && r < far)
                for (const [w, o, col] of ([[34, .1, '255, 226, 170'], [11, .2, '255, 236, 200'], [2, .8, '255, 246, 224']])) {
                    g.strokeStyle = `rgba(${col}, ${(o * (1 - r / far)).toFixed(3)})`;
                    g.lineWidth = w;
                    g.beginPath();
                    g.arc(c.x, c.y, Math.max(1, r - w / 2), 0, 6.29);
                    g.stroke();
                }
            return t < END;
        };
    },
    paralyzed(b) {
        const { S, app, at } = b, g = S.g, c = head(b), T0 = 330, V = .85, END = T0 + Math.hypot(at.w, at.h) / V + 200;
        for (const n of tiles(app)) {
            const p = S.at(n), hit = T0 + Math.hypot(p.x - c.x, p.y - c.y) / V, D = hit + 330, a = rnd(1.5, 3.2) * (Math.random() < .5 ? -1 : 1) * Math.min(1, 160 / p.w), s = `translate(${rnd(-6, 6).toFixed(1)}px, ${rnd(-5, 5).toFixed(1)}px) rotate(${a.toFixed(1)}deg)`, f = 'grayscale(.75) brightness(1.18)';
            const k = ([{ transform: 'none', filter: 'none' }, { transform: s, filter: f, offset: 90 / D }, { transform: s, filter: f, offset: hit / D }]);
            for (let i = 1; i <= 7; i++)
                k.push({ offset: (hit + i * 34) / D, transform: `rotate(${((i % 2 ? -1 : 1) * a * 1.3 * (1 - i / 8)).toFixed(2)}deg) scale(${1 + .03 * (1 - i / 8)})`, filter: `grayscale(0) brightness(${(1.3 - i * .04).toFixed(2)})` });
            k.push({ transform: 'none', filter: 'none' });
            S.move(n, k, { duration: D, easing: 'linear' });
            S.when(hit, () => { for (let i = 0; i < 5; i++)
                S.crumb(p.x + rnd(-.45, .45) * p.w, p.y + rnd(-.4, .4) * p.h, rnd(-130, 130), rnd(-170, 20), { ramp: [[.4, '#fff6cf'], [1, '#e2b64c']], r: rnd(.4, 1.1), life: rnd(.2, .45) }); });
        }
        return (t) => {
            const r = (t - T0) * V, far = Math.hypot(at.w, at.h);
            S.light(c.x, c.y, 100, .55 * wave(t, 130, T0 + 220), '255, 206, 170');
            if (r > 0 && r < far)
                inside(b, () => { const l = g.createRadialGradient(c.x, c.y, Math.max(0, r - 110), c.x, c.y, r); l.addColorStop(0, 'rgba(255, 190, 140, 0)'); l.addColorStop(1, `rgba(255, 206, 160, ${(.3 * (1 - r / far)).toFixed(3)})`); g.fillStyle = l; g.beginPath(); g.arc(c.x, c.y, r, 0, 6.29); g.fill(); });
            return t < END;
        };
    },
    petrified(b) {
        var _a;
        const { S, app, pane, at } = b, g = S.g, k = rockOf(b), cv = (_a = shot(pane)) === null || _a === void 0 ? void 0 : _a.canvas, seal = seen(app, '.hp-seal'), c = seal ? S.at(seal) : { x: at.l + at.w - 50, y: at.t + 40 }, IN = 170, B1 = 260, B2 = 520, END = 1450;
        const NX = 5, NY = 8, P = Array.from({ length: NY + 1 }, (_, y) => Array.from({ length: NX + 1 }, (_, x) => [at.w * x / NX + (x && x < NX ? rnd(-24, 24) : 0), at.h * y / NY + (y && y < NY ? rnd(-26, 26) : 0)]));
        const bits = [];
        for (let y = 0; y < NY; y++)
            for (let x = 0; x < NX; x++) {
                const q = [P[y][x], P[y][x + 1], P[y + 1][x + 1], P[y + 1][x]];
                for (const pts of (x + y) % 2 ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : [[q[0], q[1], q[3]], [q[1], q[2], q[3]]]) {
                    const mx = pts.reduce((s, z) => s + z[0], 0) / 3, my = pts.reduce((s, z) => s + z[1], 0) / 3, d = Math.hypot(mx + at.l - c.x, my + at.t - c.y);
                    bits.push({ pts, x: mx, y: my, go: B2 + 40 + d * .42 + rnd(0, 60), vx: rnd(-50, 50) + (mx + at.l - c.x) * .16, w: rnd(-1.6, 1.6) });
                }
            }
        let cut = false, n = 0;
        let stone;
        const crack = (q) => { g.lineWidth = 2.4; g.strokeStyle = 'rgba(16, 11, 15, .85)'; for (const s of bits) {
            const d = Math.hypot(s.x + at.l - c.x, s.y + at.t - c.y);
            if (d > q)
                continue;
            g.beginPath();
            s.pts.forEach(([x, y], i) => (i ? g.lineTo(at.l + x, at.t + y) : g.moveTo(at.l + x, at.t + y)));
            g.closePath();
            g.stroke();
        } };
        return (t) => {
            if (!cut && t > 45 && cv) {
                cut = true;
                carve(k, cv);
            }
            const kick = n ? Math.exp(-(t - (n === 1 ? B1 : B2)) / 70) * Math.sin((t - (n === 1 ? B1 : B2)) / 12) * 5 : 0;
            if (t < B2)
                inside(b, () => { g.globalAlpha = both(part(t, 0, IN)); g.drawImage(k.rock, at.l + kick, at.t, at.w, at.h); g.globalAlpha = 1; if (t > B1)
                    crack(mix(20, 300, out(part(t, B1, B1 + 200)))); });
            else
                for (const s of bits) {
                    const f = Math.max(0, t - s.go) / 1000;
                    if (f > .75)
                        continue;
                    g.save();
                    g.translate(at.l + s.x + s.vx * f + (f ? 0 : kick), at.t + s.y - 30 * f + 1500 * f * f);
                    g.rotate(s.w * f * 2);
                    g.globalAlpha = 1 - part(f, .5, .75);
                    g.beginPath();
                    s.pts.forEach(([x, y], i) => (i ? g.lineTo(x - s.x, y - s.y) : g.moveTo(x - s.x, y - s.y)));
                    g.closePath();
                    (stone || (stone = g.createPattern(k.rock, 'no-repeat'))).setTransform(new DOMMatrix([at.w / k.rock.width, 0, 0, at.h / k.rock.height, -s.x, -s.y]));
                    g.fillStyle = stone;
                    g.fill();
                    g.lineWidth = 1.6;
                    g.strokeStyle = f ? 'rgba(226, 220, 210, .7)' : 'rgba(16, 11, 15, .85)';
                    g.stroke();
                    g.restore();
                }
            for (const [i, B] of [B1, B2].entries())
                if (t >= B && n === i) {
                    n++;
                    S.move(seal, [{ transform: 'none' }, { transform: `scale(${1.16 + i * .14})`, offset: .25 }, { transform: 'scale(.96)', offset: .6 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
                    if (i)
                        shove(S, c, { push: 9, far: 420, ms: 340 });
                    for (let j = 0; j < 14 + i * 34; j++) {
                        const a = rnd(0, 6.28), d = rnd(10, 90 + i * 260);
                        const x = c.x + Math.cos(a) * d, y = c.y + Math.sin(a) * d;
                        if (x < at.l || x > at.l + at.w || y > at.t + at.h || y < at.t)
                            continue;
                        S.crumb(x, y, Math.cos(a) * 90, rnd(-90, 30), { ramp: [[.6, '#b5ac9f'], [1, '#6f6860']], fall: 900, r: rnd(.5, 1.9), len: .003, life: rnd(.35, .8) });
                    }
                }
            S.light(c.x, c.y, 110, .5 * (wave(t, B1, B1 + 200) * .6 + wave(t, B2, B2 + 280)), '255, 170, 130');
            return t < END;
        };
    },
    poisoned(b) {
        const { S, at } = b, g = S.g, pic = asPicture(b), END = 1350, N = 70, IN = 160, GO = 260, sink = { x: at.l + at.w * .5, y: at.t + at.h };
        let back = false;
        return (t) => {
            const sway = part(t, 40, IN) * (1 - both(part(t, GO, END - 120)));
            if (pic && t > 45 && t < END - 40) {
                const k = pic.cv.height / at.h, sh = at.h / N;
                for (let i = 0; i < N; i++) {
                    const v = i / N;
                    g.drawImage(pic.cv, 0, i * sh * k, pic.cv.width, sh * k + 1, at.l + (Math.sin(t / 170 - v * 5.2) * 13 + Math.sin(t / 97 - v * 9) * 3) * sway, at.t + i * sh, at.w, sh + 1);
                }
            }
            else if (t >= END - 40 && !back) {
                back = true;
                pic === null || pic === void 0 ? void 0 : pic.show();
            }
            const q = inn(part(t, GO, END - 260), 1.5), y0 = mix(at.t + at.h * .22, sink.y + 12, q), deep = 30 + 190 * Math.sin(Math.min(1, q * 1.25) * Math.PI) ** .8, a = out(part(t, 0, IN)) * (1 - part(t, END - 330, END - 200));
            if (a <= 0)
                return t < END;
            inside(b, () => {
                const top = (x) => { const d = (x - sink.x) / at.w; return y0 + Math.exp(-d * d * 60) * deep * part(t, GO - 60, GO + 160) + Math.sin(x / 26 + t / 90) * 4 * (1 - q); };
                g.beginPath();
                g.moveTo(at.l, sink.y + 30);
                for (let i = 0; i <= 60; i++) {
                    const x = at.l + at.w * i / 60;
                    g.lineTo(x, top(x));
                }
                g.lineTo(at.l + at.w, sink.y + 30);
                g.closePath();
                const c = g.createLinearGradient(0, y0, 0, sink.y);
                c.addColorStop(0, `rgba(138, 204, 82, ${.34 * a})`);
                c.addColorStop(1, `rgba(84, 150, 44, ${.68 * a})`);
                g.fillStyle = c;
                g.fill();
                g.strokeStyle = `rgba(214, 250, 160, ${.75 * a})`;
                g.lineWidth = 1.8;
                g.beginPath();
                for (let i = 0; i <= 60; i++) {
                    const x = at.l + at.w * i / 60;
                    if (i)
                        g.lineTo(x, top(x));
                    else
                        g.moveTo(x, top(x));
                }
                g.stroke();
                const spin = part(t, GO, GO + 200) * a;
                for (let i = 0; i < 6; i++) {
                    const f = ((t / 420 + i / 6) % 1), y = mix(y0 + 10, sink.y, f), w = mix(74, 7, f ** .6);
                    g.globalAlpha = spin * Math.sin(f * Math.PI) * .8;
                    g.strokeStyle = '#e2ffb4';
                    g.lineWidth = 1.5;
                    g.beginPath();
                    g.ellipse(sink.x, y, w, w * .24, 0, t / 90 + i, t / 90 + i + 3.6);
                    g.stroke();
                }
            });
            if (t > GO && t < END - 300 && Math.random() < .5)
                S.crumb(sink.x + rnd(-20, 20), sink.y - 6, rnd(-50, 50), rnd(-90, -10), { ramp: [[.5, '#d6faa0'], [1, '#6fa63a']], r: rnd(.6, 1.6), life: rnd(.2, .4) });
            return t < END;
        };
    },
    prone(b) {
        const { S, app, pane, at } = b, DIP = 210, UP = 430, LAND = 640, END = 1000, F = 'perspective(900px)';
        pane.style.transformOrigin = '50% 100%';
        S.back(() => { pane.style.transformOrigin = ''; });
        S.move(pane, [{ transform: `${F} rotateX(0) translateY(0)`, easing: 'ease-in' }, { transform: `${F} rotateX(42deg) scale(1.01, .97)`, offset: 120 / END }, { transform: `${F} rotateX(50deg) scale(1.03, .94)`, offset: DIP / END, easing: 'cubic-bezier(.3, 0, .3, 1)' }, { transform: `${F} rotateX(-6deg) translateY(-26px) scale(.985, 1.03)`, offset: UP / END, easing: 'ease-in' }, { transform: `${F} rotateX(0) translateY(0) scale(1)`, offset: LAND / END, easing: 'ease-out' }, { transform: `${F} rotateX(0) scale(1.014, .972)`, offset: 720 / END, easing: 'ease-in-out' }, { transform: `${F} rotateX(0) scale(.997, 1.008)`, offset: 850 / END }, { transform: `${F} rotateX(0) translateY(0)` }], { duration: END });
        let n = 0;
        return (t) => {
            var _a;
            if (t >= DIP + 90 && !n) {
                n = 1;
                for (let i = 0; i < 46; i++)
                    S.crumb(at.l + rnd(10, at.w - 10), at.t + rnd(at.h * .1, at.h * .9), rnd(-40, 40), rnd(-60, 40), { ramp: RAMP.paper, fall: 900, r: rnd(.5, 1.7), len: .005, life: rnd(.35, .7) });
            }
            if (t >= LAND && n === 1) {
                n = 2;
                for (let i = 0; i < 40; i++) {
                    const s = Math.random() < .5 ? -1 : 1;
                    S.crumb(at.l + at.w / 2 + s * rnd(at.w * .1, at.w * .46), at.t + at.h - rnd(2, 16), s * rnd(40, 230), rnd(-140, -10), { ramp: RAMP.paper, fall: 500, r: rnd(.6, 2), len: .003, life: rnd(.3, .6) });
                }
                for (const x of ((_a = seen(app, '.tabbar')) === null || _a === void 0 ? void 0 : _a.querySelectorAll('.tab-ic')) || [])
                    S.move(x, [{ transform: 'none' }, { transform: 'translateY(6px)', offset: .3 }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });
            }
            return t < END;
        };
    },
    restrained(b) {
        const { S, app, at } = b, IN = 140, T = [430, 540, 640, 720, 790], END = 1400, L = at.l - 14, R = at.l + at.w + 14, Y = (f) => at.t + at.h * f, mid = { x: at.l + at.w / 2, y: at.t + at.h / 2 };
        const rope = [[L, Y(.12), R, Y(.46)], [R, Y(.62), L, Y(.9)], [R, Y(.2), L, Y(.6)], [L, Y(.34), R, Y(.3)], [L, Y(.5), R, Y(.82)]].map(([x0, y0, x1, y1], i) => ({ x0, y0, x1, y1, at: T[i], f: rnd(.38, .62) }));
        for (const n of tiles(app)) {
            const p = S.at(n), dx = (mid.x - p.x) * .07, dy = (mid.y - p.y) * .05, D = 1080;
            S.move(n, [{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(.945)`, offset: IN / D, easing: 'ease-in-out' }, { transform: `translate(${dx * .2}px, ${dy * .2}px) scale(.99)`, offset: 330 / D, easing: 'ease-in-out' }, { transform: `translate(${dx * .5}px, ${dy * .5}px) scale(.97)`, offset: T[0] / D, easing: 'ease-out' }, { transform: `translate(${-dx * .35}px, ${-dy * .35}px) scale(1.03)`, offset: 850 / D, easing: 'ease-in-out' }, { transform: 'none' }], { duration: D });
        }
        let n = 0;
        return (t) => {
            const strain = both(part(t, IN, 330)) * (1 - part(t, 330, T[0]) * .5) + part(t, 370, T[4]) * .8;
            for (const r of rope) {
                const s = Math.max(0, t - r.at) / 1000, mx = (r.x0 + r.x1) / 2, my = (r.y0 + r.y1) / 2;
                if (!s) {
                    rope1(S.g, r.x0, r.y0, mx + Math.sin(t / 11 + r.f * 9) * 1.6 * strain, my + 20 * (1 - part(t, 0, IN)) + Math.cos(t / 9 + r.f * 20) * 2.2 * strain, r.x1, r.y1, part(t, 0, 90));
                    continue;
                }
                if (s > .55)
                    continue;
                for (const [ax, ay, bx, by, q] of [[r.x0, r.y0, r.x1, r.y1, r.f], [r.x1, r.y1, r.x0, r.y0, 1 - r.f]]) {
                    const k = q * (1 - out(part(s, 0, .5), 1.5)), ex = mix(ax, bx, k), ey = mix(ay, by, k) + 520 * s * s;
                    rope1(S.g, ax, ay, (ax + ex) / 2 + Math.sin(s * 24) * 20, (ay + ey) / 2 - 90 * Math.sin(part(s, 0, .5) * Math.PI), ex, ey, 1 - part(s, .34, .55));
                }
            }
            while (n < 5 && t >= T[n]) {
                const r = rope[n++], x = mix(r.x0, r.x1, r.f), y = mix(r.y0, r.y1, r.f);
                shove(S, { x, y }, { push: 5, far: 150, ms: 220 });
                for (let i = 0; i < 16; i++) {
                    const a = rnd(0, 6.28), v = rnd(50, 260);
                    S.crumb(x, y, Math.cos(a) * v, Math.sin(a) * v, { ramp: [[1, '#d8b98a']], r: rnd(.4, 1.3), life: rnd(.25, .5) });
                }
            }
            return t < END;
        };
    },
    stunned(b) {
        const { S, at } = b, g = S.g, c = head(b), pic = asPicture(b), IN = 150, ONE = 720, END = 1220;
        let one = false;
        const fly = Array.from({ length: 5 }, (_, i) => ({ a: i * 1.257, v: rnd(170, 330) }));
        return (t) => {
            const wide = both(part(t, 45, IN)) * (1 - inn(part(t, 330, ONE), 1.8)), a = t / 200;
            if (pic && t > 45 && t < ONE) {
                const dx = Math.cos(a) * 27 * wide, dy = Math.sin(a * 1.4) * 11 * wide;
                g.drawImage(pic.cv, at.l - dx, at.t - dy, at.w, at.h);
                g.globalAlpha = .5;
                g.drawImage(pic.cv, at.l + dx, at.t + dy, at.w, at.h);
                g.globalAlpha = 1;
            }
            if (t >= ONE && !one) {
                one = true;
                pic === null || pic === void 0 ? void 0 : pic.show();
                shove(S, c, { push: 9, far: 330, ms: 320 });
                S.move(seen(S.app, '.ch-pic'), [{ transform: 'none' }, { transform: 'scale(1.07)', offset: .25 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
            }
            const s = Math.max(0, t - ONE) / 1000, turn = (t - s * 1000) / 190;
            for (const [i, f] of fly.entries()) {
                const w = turn + i * Math.PI * .4, z = Math.sin(w), r = 8.5 + z * 3.2, x = c.x + Math.cos(w) * 66 + Math.cos(w) * f.v * s, y = c.y - 20 + z * 17 + (z * f.v * .4 - 200) * s + 900 * s * s;
                star(g, x, y, r * (1 - part(s, .1, .5) * .5), w * 1.7 + s * 9, part(t, 30, IN) * (.72 + .28 * z) * (1 - part(s, .26, .5)));
            }
            return t < END;
        };
    },
    exhaustion(b) {
        const { S, app, pane, at } = b, g = S.g, HANG = 300, END = 1150, x0 = at.l + at.w * .5, y0 = at.t + at.h * .3;
        pane.style.transformOrigin = '50% 100%';
        S.back(() => { pane.style.transformOrigin = ''; });
        S.move(pane, [{ transform: 'none' }, { transform: 'scale(1.008, .965)', offset: 170 / END }, { transform: 'scale(1.008, .97)', offset: HANG / END, easing: 'ease-out' }, { transform: 'scale(.996, 1.012)', offset: 560 / END, easing: 'ease-in-out' }, { transform: 'none' }], { duration: END, easing: 'ease-in-out' });
        for (const n of tiles(app)) {
            const p = S.at(n), near = Math.exp(-Math.hypot(p.x - x0, p.y - y0) / 260), k = 10 + 18 * near, D = END - 40, late = Math.min(200, Math.hypot(p.x - x0, p.y - y0) * .35);
            S.move(n, [{ transform: 'none' }, { transform: `translateY(${k}px)`, offset: 170 / D, easing: 'linear' }, { transform: `translateY(${k * 1.04}px)`, offset: (HANG + late * .3) / D, easing: 'cubic-bezier(.2, .7, .4, 1)' }, { transform: `translateY(${-k * .5}px)`, offset: (560 + late) / D, easing: 'ease-in-out' }, { transform: `translateY(${k * .1}px)`, offset: (780 + late) / D, easing: 'ease-in-out' }, { transform: 'none' }], { duration: D });
        }
        let gone = false;
        return (t) => {
            const s = Math.max(0, t - HANG) / 1000, q = both(part(t, 0, 130)), y = y0 + 92 + 26 * q + 2300 * s * s, a = q * (t < HANG ? 1 : 1);
            g.globalAlpha = a;
            for (let i = 0; i < 5; i++) {
                const cy = mix(y0, y - 34, i / 5) + (s ? 1500 * s * s * (.3 + i / 7) - (y - y0 - 118) * i / 5 : 0) + 8, cx = x0 + (s ? (i % 2 ? 1 : -1) * 90 * s : 0);
                g.save();
                g.translate(cx, cy);
                g.rotate(s * (i - 2) * 5);
                for (const [w, col] of ([[6.5, '#120d15'], [3.4, '#98a0b0']])) {
                    g.strokeStyle = col;
                    g.lineWidth = w;
                    g.beginPath();
                    if (i % 2)
                        g.ellipse(0, 0, 2, 10, 0, 0, 6.29);
                    else
                        g.ellipse(0, 0, 6, 10, 0, 0, 6.29);
                    g.stroke();
                }
                g.restore();
            }
            g.save();
            g.translate(x0, y);
            g.rotate(s * .8);
            g.shadowColor = 'rgba(5, 4, 8, .6)';
            g.shadowBlur = 18;
            g.shadowOffsetY = 10;
            const m = g.createLinearGradient(-34, -30, 34, 34);
            m.addColorStop(0, '#a9b0be');
            m.addColorStop(.45, '#666c7a');
            m.addColorStop(1, '#30333d');
            g.beginPath();
            g.moveTo(-22, -24);
            g.lineTo(22, -24);
            g.lineTo(38, 34);
            g.quadraticCurveTo(0, 42, -38, 34);
            g.closePath();
            g.fillStyle = m;
            g.fill();
            g.shadowColor = 'transparent';
            g.strokeStyle = '#120d15';
            g.lineWidth = 2.4;
            g.lineJoin = 'round';
            g.stroke();
            g.strokeStyle = 'rgba(255, 255, 255, .35)';
            g.lineWidth = 2;
            g.beginPath();
            g.moveTo(-19, -20);
            g.lineTo(-32, 28);
            g.stroke();
            g.strokeStyle = '#120d15';
            g.lineWidth = 8;
            g.beginPath();
            g.arc(0, -28, 9, Math.PI, 0);
            g.stroke();
            g.strokeStyle = '#8b92a2';
            g.lineWidth = 4.4;
            g.stroke();
            g.restore();
            g.globalAlpha = 1;
            if (t >= HANG && !gone) {
                gone = true;
                for (let i = 0; i < 16; i++)
                    S.crumb(x0, y0 + 14, rnd(-150, 150), rnd(-190, 40), { ramp: RAMP.steel, r: rnd(.5, 1.3) });
            }
            return t < END;
        };
    },
};
const gone = ({ a, b }) => {
    var _a, _b, _c, _e, _f, _g;
    if ((((_b = (_a = a.hero.state) === null || _a === void 0 ? void 0 : _a.form) === null || _b === void 0 ? void 0 : _b.id) || '') !== (((_e = (_c = b.hero.state) === null || _c === void 0 ? void 0 : _c.form) === null || _e === void 0 ? void 0 : _e.id) || ''))
        return '';
    const now = list(b), was = [...list(a)].filter((x) => !now.has(x));
    return was.includes('unconscious') ? 'unconscious' : was.find((x) => PLAY[x]) || ((((_f = b.hero.state) === null || _f === void 0 ? void 0 : _f.exh) || 0) < (((_g = a.hero.state) === null || _g === void 0 ? void 0 : _g.exh) || 0) ? 'exhaustion' : '');
};
export const condOff = {
    id: 'cond.off',
    when: (n) => { const id = drawn(n.cmds) ? '' : gone(n); return id && PLAY[id] ? { id } : null; },
    pre: ({ app }) => oldParts(app, SIGN),
    post: ({ app }, { id }, was) => {
        const h = holdParts(app, was, SIGN);
        return { drop: h.drop, go: () => {
                const pane = (app.querySelector('.sheet-pane')), S = stage(app, { end: h.drop });
                if (id === 'poisoned' || id === 'stunned')
                    h.drop();
                const step = PLAY[id]({ S, app, pane, sign: () => { }, at: S.at(pane) });
                S.when(110, () => { h.drop(); const n = seen(app, '.foot-cond'); press(S, n, -.4); warm(S, n); });
                S.run(step);
            } };
    },
};
export const wake = {
    id: 'cond.wake',
    when: (n) => { var _a, _b, _c; return gone(n) === 'unconscious' && ((_c = (_b = (_a = n.b.hero.state) === null || _a === void 0 ? void 0 : _a.hp) === null || _b === void 0 ? void 0 : _b.cur) !== null && _c !== void 0 ? _c : 1) > 0; },
    pre: ({ app }) => shot((app.querySelector('.sheet-pane'))),
    post: ({ app }, _d, s) => {
        if (!s)
            return null;
        const o = app.getBoundingClientRect(), c = s.canvas;
        c.className = 'live-old';
        c.style.cssText = `left:${s.l - o.left}px;top:${s.t - o.top}px;width:${s.w}px;height:${s.h}px`;
        app.append(c);
        const off = () => c.remove();
        return { drop: off, go: () => {
                const S = stage(app, { end: off }), g = S.g, p = place(app, s), pic = seen(app, '.ch-pic'), h = pic ? S.at(pic) : { x: 70, y: 55 }, END = 1500, TURN = 420, N = 56, k = c.height / p.h, sh = p.h / N, far = Math.hypot(p.w, p.h);
                const fresh = shot((app.querySelector('.sheet-pane')));
                off();
                S.run((t) => {
                    const dark = part(t, 0, 160) * (1 - part(t, END - 260, END)), r = 90 * both(part(t, 260, 560)) - 26 * wave(t, 560, 800) + far * 1.1 * both(part(t, 760, END - 120)), nod = both(part(t, 0, 200)) * (1 - both(part(t, 620, 1120))) + .12 * wave(t, 1120, 1360) * -1;
                    const src = t < TURN ? c : (fresh === null || fresh === void 0 ? void 0 : fresh.canvas) || c;
                    inside({ S, app, pane: app, sign: () => { }, at: { ...p, x: p.l, y: p.t } }, () => {
                        if (t < 1360) {
                            g.fillStyle = '#0d0b14';
                            g.fillRect(p.l, p.t, p.w, p.h);
                            for (let i = 0; i < N; i++) {
                                const v = i / N;
                                g.drawImage(src, 0, i * sh * k, src.width, sh * k + 1, p.l, p.t + i * sh + 40 * nod * (1 - v) ** 1.6, p.w, sh + 1);
                            }
                        }
                        const m = g.createRadialGradient(h.x, h.y, Math.max(0, r * .55), h.x, h.y, Math.max(1, r + 60));
                        m.addColorStop(0, 'rgba(9, 7, 14, 0)');
                        m.addColorStop(1, `rgba(9, 7, 14, ${(.93 * dark).toFixed(3)})`);
                        g.fillStyle = m;
                        g.fillRect(p.l, p.t, p.w, p.h);
                    });
                    S.light(h.x, h.y, 110, .32 * (wave(t, 260, 620) + wave(t, 760, 1200)), '255, 220, 170');
                    return t < END;
                });
                S.when(860, () => S.move(pic, [{ transform: 'none' }, { transform: 'scale(1.05)', offset: .4 }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' }));
            } };
    },
};
