// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/states.js
import { stage, clamp, part, mix, inn, out, both, rnd, RAMP, shove, press, warm, seen, tiles, oldParts, holdParts } from './kit.js';
import { shot, place } from './shot.js';
const SIGN = '.foot-cond, .ft-now';
const list = (s) => { var _a; const c = (((_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.cond) || []).map((x) => x.id); return new Set(c); };
const head = ({ S, app }) => { const n = seen(app, '.ch-pic'); return n ? S.at(n) : { x: 70, y: 55, w: 110, h: 96, l: 15, t: 7 }; };
const wave = (t, a, b) => Math.sin(part(t, a, b) * Math.PI);
const wash = ({ S, at }, c) => { S.g.fillStyle = c; S.g.beginPath(); S.g.roundRect(at.l, at.t, at.w, at.h, 18); S.g.fill(); };
function asPicture({ S, pane }) {
    const s = shot(pane);
    if (!s)
        return null;
    let show = () => { };
    S.when(40, () => { show = S.hide(pane); });
    return { cv: s.canvas, show: () => show() };
}
const PLAY = {
    blinded(b) {
        const { S, at } = b, g = S.g;
        const lid = (q, s) => {
            const y = s < 0 ? mix(at.t - 60, at.t + at.h * .53, q) : mix(at.t + at.h + 60, at.t + at.h * .53, q), bow = 120 * (1 - q * .55) * -s;
            g.beginPath();
            g.moveTo(at.l - 4, s < 0 ? at.t - 80 : at.t + at.h + 80);
            g.lineTo(at.l - 4, y);
            g.quadraticCurveTo(at.l + at.w / 2, y + bow, at.l + at.w + 4, y);
            g.lineTo(at.l + at.w + 4, s < 0 ? at.t - 80 : at.t + at.h + 80);
            g.closePath();
            const c = g.createLinearGradient(0, y + bow, 0, y + bow + s * 220);
            c.addColorStop(0, '#3a2c33');
            c.addColorStop(.12, '#1d1620');
            c.addColorStop(1, '#120e16');
            g.fillStyle = c;
            g.fill();
            g.strokeStyle = '#c9a27a';
            g.lineWidth = 2;
            g.beginPath();
            g.moveTo(at.l - 4, y);
            g.quadraticCurveTo(at.l + at.w / 2, y + bow, at.l + at.w + 4, y);
            g.stroke();
            g.strokeStyle = '#0c090f';
            g.lineWidth = 3.4;
            g.lineCap = 'round';
            for (let i = 1; i < 12; i++) {
                const f = i / 12, x = mix(at.l, at.l + at.w, f), Y = (1 - f) * (1 - f) * y + 2 * f * (1 - f) * (y + bow) + f * f * y;
                g.beginPath();
                g.moveTo(x, Y);
                g.quadraticCurveTo(x + (f - .5) * 16, Y - s * 12, x + (f - .5) * 44, Y - s * (s < 0 ? 24 : 13));
                g.stroke();
            }
        };
        return (t) => {
            const shut = t < 620 ? inn(part(t, 0, 260), 1.7) - .3 * wave(t, 300, 420) - .16 * wave(t, 440, 560) : 1 - both(part(t, 720, 1120));
            const milk = part(t, 620, 720) * (1 - part(t, 980, 1700));
            if (milk > 0)
                wash(b, `rgba(226, 222, 214, ${(.6 * milk).toFixed(3)})`);
            g.save();
            g.beginPath();
            g.roundRect(at.l, at.t, at.w, at.h, 18);
            g.clip();
            if (shut > .001) {
                lid(shut, 1);
                lid(shut, -1);
            }
            g.restore();
            if (t > 1060)
                b.sign();
            return t < 1720;
        };
    },
    charmed(b) {
        const { S, app } = b, g = S.g, seal = seen(app, '.hp-seal'), c = seal ? S.at(seal) : { x: S.w - 60, y: 36, w: 60, h: 60 };
        const FLY = 300, TIE = 470, T1 = 560, T2 = 860, END = 1240, from = { x: -20, y: S.h * .56 };
        S.when(T1, () => S.move(seal, [
            { transform: 'none' }, { transform: 'translate(-34px, 26px) rotate(-14deg) scale(1.08, .95)', offset: .16 }, { transform: 'translate(-6px, 4px)', offset: .36 }, { transform: 'translate(-8px, 6px)', offset: .44 },
            { transform: 'translate(-54px, 42px) rotate(-20deg) scale(1.14, .92)', offset: .6 }, { transform: 'translate(-46px, 36px) rotate(-17deg) scale(1.1, .94)', offset: .76 }, { transform: 'translate(7px, -5px) rotate(4deg)', offset: .9 }, { transform: 'none' }
        ], { duration: END - T1 + 160, easing: 'ease-in-out' }));
        return (t) => {
            const h = seal ? S.at(seal) : c, q = out(part(t, 0, FLY), 1.7), pull = Math.max(wave(t, T1, T1 + 260), part(t, T2 - 40, T2 + 100) * (1 - part(t, END - 90, END)));
            const go = inn(part(t, END - 60, END + 220), 1.8);
            const ex = mix(from.x, h.x, q), ey = mix(from.y, h.y, q), sag = (1 - pull) * 90 * (.4 + .6 * q);
            const cx = (from.x + ex) / 2, cy = (from.y + ey) / 2 + sag + Math.sin(t / 45) * 5 * (1 - pull);
            for (const [w, col] of ([[7, 'rgba(255, 122, 200, .22)'], [3.2, 'rgba(18, 13, 21, .5)'], [2, '#ff8fd2']])) {
                g.strokeStyle = col;
                g.lineWidth = w;
                g.lineCap = 'round';
                g.beginPath();
                for (let i = 0; i <= 26; i++) {
                    const f = mix(go, 1, i / 26), x = (1 - f) ** 2 * from.x + 2 * f * (1 - f) * cx + f * f * ex, y = (1 - f) ** 2 * from.y + 2 * f * (1 - f) * cy + f * f * ey;
                    if (i)
                        g.lineTo(x, y);
                    else
                        g.moveTo(x, y);
                }
                if (go < 1)
                    g.stroke();
                const tie = part(t, FLY - 20, TIE) * (1 - go);
                if (tie > 0) {
                    g.beginPath();
                    g.ellipse(h.x, h.y + 2, mix(40, 25, out(tie)), mix(17, 9, out(tie)), -.35, 0, Math.PI * 2 * tie);
                    g.stroke();
                }
            }
            S.light(h.x, h.y, 90, .36 * pull, '255, 140, 206');
            if (t > T1 && t < END && Math.random() < .35)
                S.crumb(h.x + rnd(-20, 20), h.y + rnd(-16, 16), rnd(-60, 20), rnd(-60, 20), { ramp: RAMP.pink, fall: 60, r: rnd(.6, 1.4) });
            if (t > END - 60)
                b.sign();
            return t < END + 240;
        };
    },
    deafened(b) {
        const { S, app, at } = b, g = S.g, HIT = 60, HUSH = 820, y0 = at.t + at.h * .46;
        for (const n of tiles(app)) {
            const p = S.at(n), d = Math.abs(p.x - S.w / 2) / S.w, k = ([]);
            for (let i = 0; i <= 22; i++)
                k.push({ transform: `translateX(${(Math.sin(i * 2.6 + p.y) * 7 * (1 - i / 22) ** 1.7 * (1.2 - d)).toFixed(1)}px)` });
            k.push({ transform: 'none' });
            S.move(n, k, { duration: 760, delay: HIT + d * 60 });
        }
        return (t) => {
            const a = part(t, 0, HIT + 40) * Math.exp(-Math.max(0, t - HIT) / 260), end = part(t, HUSH, HUSH + 260), hold = part(t, 0, 80);
            for (const [w, o, k] of [[13, .1, 1.25], [5, .22, 1.1], [1.8, .95, 1]]) {
                g.beginPath();
                for (let i = 0; i <= 120; i++) {
                    const f = i / 120, env = Math.sin(f * Math.PI) ** .7, x = mix(mix(at.l + 8, S.w / 2, end), mix(at.l + at.w - 8, S.w / 2, end), f);
                    const y = y0 + (Math.sin(f * 46 - t / 14) * .62 + Math.sin(f * 107 + t / 9) * .38) * 150 * a * env * k;
                    if (i)
                        g.lineTo(x, y);
                    else
                        g.moveTo(x, y);
                }
                g.strokeStyle = '#d9e6ff';
                g.lineWidth = w;
                g.globalAlpha = o * hold * (1 - inn(end, 3));
                g.lineJoin = 'round';
                g.stroke();
            }
            g.globalAlpha = 1;
            const mute = part(t, 480, HUSH) * (1 - part(t, HUSH + 160, HUSH + 560));
            if (mute > 0)
                wash(b, `rgba(24, 23, 31, ${(.5 * mute).toFixed(3)})`);
            if (t > HUSH + 120)
                b.sign();
            return t < HUSH + 580;
        };
    },
    frightened(b) {
        const { S, app, at } = b, c = { x: at.l + at.w * .5, y: at.t + at.h * .58 }, SCARE = 90, BACK = 900, END = 1500;
        for (const n of tiles(app)) {
            const p = S.at(n), dx = (c.x - p.x) * .2, dy = (c.y - p.y) * .21, k = ([{ transform: 'none' }, { transform: `translate(${dx * .05}px, ${dy * .05 - 5}px) scale(1.03)`, offset: SCARE / END }]);
            for (let i = 0; i <= 26; i++) {
                const q = i / 26, T = SCARE + 170 + q * (BACK - SCARE - 170);
                k.push({ offset: T / END, transform: `translate(${(dx + (i % 2 ? 2.4 : -2.4)).toFixed(1)}px, ${(dy + (i % 3 ? 1.2 : -1.2)).toFixed(1)}px) scale(.93) rotate(${i % 2 ? .7 : -.7}deg)` });
            }
            k.push({ transform: `translate(${dx * .4}px, ${dy * .4}px) scale(.97)`, offset: .74 }, { transform: `translate(${dx * .5}px, ${dy * .5}px) scale(.965)`, offset: .79 }, { transform: 'none' });
            S.move(n, k, { duration: END, easing: 'ease-out' });
        }
        return (t) => {
            const q = part(t, SCARE, SCARE + 200) * (1 - both(part(t, BACK, END)));
            const m = S.g.createRadialGradient(c.x, c.y, at.w * .3, c.x, c.y, at.h * .62);
            m.addColorStop(0, 'rgba(64, 86, 140, 0)');
            m.addColorStop(1, `rgba(64, 86, 140, ${(.42 * q).toFixed(3)})`);
            S.g.fillStyle = m;
            S.g.beginPath();
            S.g.roundRect(at.l, at.t, at.w, at.h, 18);
            S.g.fill();
            if (t > BACK + 260)
                b.sign();
            return t < END;
        };
    },
    grappled(b) {
        const { S, pane, at } = b, g = S.g, GRIP = 240, P1 = 300, P2 = 760, GO = 1120, END = 1420, cy = at.t + at.h * .47;
        S.when(P1, () => {
            S.move(pane, [{ transform: 'none' }, { transform: 'translateX(-30px) rotate(-1.4deg) scaleX(.965)', offset: .16 }, { transform: 'translateX(9px) rotate(.4deg)', offset: .36 }, { transform: 'translateX(4px)', offset: .45 }, { transform: 'translateX(-38px) rotate(-1.9deg) scaleX(.95)', offset: .58 }, { transform: 'translateX(-32px) rotate(-1.5deg) scaleX(.96)', offset: .78 }, { transform: 'translateX(3px)', offset: .92 }, { transform: 'none' }], { duration: END - P1 - 60, easing: 'ease-in-out' });
        });
        return (t) => {
            const in0 = out(part(t, 0, GRIP), 2.2) * (1 - inn(part(t, GO, GO + 200), 2)), p = S.at(pane), yank = part(t, P1, P1 + 90) * (1 - part(t, P1 + 200, P1 + 330)) + part(t, P2, P2 + 100);
            for (let i = 0; i < 4; i++) {
                const L = [92, 112, 106, 80][i], q = clamp(in0 * 1.25 - i * .06), y = cy + (i - 1.5) * 47, x = p.l - 26 + L * q, bend = (1 - Math.min(1, yank)) * 6;
                if (q <= 0)
                    continue;
                g.save();
                g.lineCap = 'round';
                const path = () => { g.beginPath(); g.moveTo(p.l - 60, y + 8 + (i - 1.5) * 6); g.quadraticCurveTo(x - L * .55, y - bend - 5, x, y + (1.5 - i) * 4); };
                g.shadowColor = 'rgba(6, 4, 9, .8)';
                g.shadowBlur = 16;
                g.shadowOffsetY = 6;
                g.strokeStyle = '#17111a';
                g.lineWidth = 38;
                path();
                g.stroke();
                g.shadowColor = 'transparent';
                const c = g.createLinearGradient(0, y - 18, 0, y + 18);
                c.addColorStop(0, '#c89b78');
                c.addColorStop(.55, '#94694f');
                c.addColorStop(1, '#5b3d33');
                g.strokeStyle = c;
                g.lineWidth = 33;
                path();
                g.stroke();
                g.strokeStyle = 'rgba(70, 44, 36, .7)';
                g.lineWidth = 2;
                for (const d of [0, 6]) {
                    g.beginPath();
                    g.arc(x - L * .48 + d, y - 1, 13, -1, 1);
                    g.stroke();
                }
                g.fillStyle = '#ecd2b4';
                g.strokeStyle = 'rgba(70, 44, 36, .8)';
                g.lineWidth = 1.4;
                g.beginPath();
                g.ellipse(x + 5, y + (1.5 - i) * 4, 9, 8, 0, 0, 6.29);
                g.fill();
                g.stroke();
                g.restore();
            }
            if (t > GO)
                b.sign();
            return t < END;
        };
    },
    incapacitated(b) {
        const { S, app } = b, END = 1500;
        for (const n of tiles(app)) {
            const p = S.at(n), side = Math.random() < .5 ? 1 : -1, a = Math.min(17, 1500 / Math.max(80, p.w)) * side, d = rnd(0, 160);
            (n).style.transformOrigin = side > 0 ? '10% 14%' : '90% 14%';
            S.back(() => { (n).style.transformOrigin = ''; });
            S.move(n, [{ transform: 'none', easing: 'ease-in' }, { transform: `rotate(${a * 1.5}deg)`, offset: .13, easing: 'ease-in-out' }, { transform: `rotate(${a * .62}deg)`, offset: .25, easing: 'ease-in-out' }, { transform: `rotate(${a * 1.2}deg)`, offset: .37, easing: 'ease-in-out' }, { transform: `rotate(${a * .9}deg)`, offset: .48, easing: 'ease-in-out' }, { transform: `rotate(${a}deg)`, offset: .62, easing: 'ease-in-out' }, { transform: 'none' }], { duration: END - 170, delay: d });
        }
        return (t) => { if (t > 900)
            b.sign(); return t < END; };
    },
    invisible(b) {
        const { S, app, at } = b, g = S.g, c = head(b), END = 1650, GO = .75;
        const all = [...new Set([...tiles(app), ...([...app.querySelectorAll('.sheet-pane :is(.ch-pic, .ch-who, .ft-field, .ft-cls, .part-h)')])])];
        for (const n of all) {
            if (n.closest('.ft-field, .ft-cls') && !n.matches('.ft-field, .ft-cls'))
                continue;
            const p = S.at(n), d = 60 + Math.hypot(p.x - c.x, p.y - c.y) / GO;
            S.move(n, [{ opacity: 1, transform: 'none' }, { opacity: .07, transform: 'translateX(3px) scale(1.012)', offset: .2 }, { opacity: .07, transform: 'none', offset: .56 }, { opacity: 1, transform: 'none' }], { duration: 900, delay: Math.min(620, d), easing: 'ease-in-out' });
        }
        const spots = tiles(app).map((n) => S.at(n));
        return (t) => {
            const r = (t - 60) * GO, gone = 1 - both(part(t, 760, 1400));
            g.lineWidth = 1.1;
            for (const p of spots) {
                const q = part(r, Math.hypot(p.x - c.x, p.y - c.y), Math.hypot(p.x - c.x, p.y - c.y) + 120) * gone;
                if (q <= 0)
                    continue;
                g.strokeStyle = `rgba(214, 236, 255, ${(.5 * q).toFixed(3)})`;
                g.beginPath();
                g.roundRect(p.l + 1, p.t + 1, p.w - 2, p.h - 2, 10);
                g.stroke();
            }
            if (r > 0 && r < at.h * 1.3)
                for (const [w, o] of [[26, .06], [9, .1], [1.6, .55]]) {
                    g.strokeStyle = `rgba(206, 232, 255, ${(o * (1 - r / at.h / 1.3)).toFixed(3)})`;
                    g.lineWidth = w;
                    g.beginPath();
                    g.arc(c.x, c.y, Math.max(1, r - w / 2), 0, 6.29);
                    g.stroke();
                }
            if (t > 1000)
                b.sign();
            return t < END;
        };
    },
    paralyzed(b) {
        const { S, app, at } = b, g = S.g, c = head(b), RUN = 330, FREE = 900, END = 1300;
        const vein = [];
        const grow = (x, y, a, len, d, deep) => {
            const p = [[x, y]];
            for (let s = 0; s < len; s += 19) {
                a += rnd(-.62, .62);
                a = mix(a, Math.PI / 2, .14);
                x += Math.cos(a) * 19;
                y += Math.sin(a) * 19;
                p.push([x, y]);
                if (deep < 3 && Math.random() < .23)
                    grow(x, y, a + rnd(.5, 1) * (Math.random() < .5 ? -1 : 1), len * rnd(.3, .55), d + s, deep + 1);
                if (y > at.t + at.h || x < at.l || x > at.l + at.w)
                    break;
            }
            vein.push({ p, d });
        };
        grow(c.x, c.y + 12, 1.15, 780, 0, 0);
        grow(c.x + 24, c.y, .5, 520, 20, 0);
        const speed = 860 / RUN;
        for (const n of tiles(app)) {
            const p = S.at(n), d = 40 + Math.hypot(p.x - c.x, p.y - c.y) / speed, a = rnd(1.5, 3.4) * (Math.random() < .5 ? -1 : 1) * Math.min(1, 160 / p.w), x = rnd(-6, 6), y = rnd(-5, 5), T = FREE + 260 - d;
            const s = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${a.toFixed(1)}deg)`, f = 'grayscale(.75) brightness(1.18)';
            S.move(n, [{ transform: 'none', filter: 'none', easing: 'steps(1)' }, { transform: `translate(${-x}px, ${y}px) rotate(${-a}deg)`, filter: 'brightness(1.6)', offset: 30 / T, easing: 'steps(1)' }, { transform: `translate(${x * 1.4}px, ${-y}px) rotate(${a * 1.3}deg)`, filter: 'brightness(1.5)', offset: 75 / T, easing: 'steps(1)' }, { transform: s, filter: f, offset: 120 / T, easing: 'linear' }, { transform: s, filter: f, offset: Math.min(.92, (FREE - d) / T), easing: 'ease-in-out' }, { transform: 'none', filter: 'none' }], { duration: T, delay: d });
        }
        return (t) => {
            const o = 1 - part(t, RUN + 60, RUN + 420), run = t * speed;
            if (o > 0)
                for (const [w, col, k] of ([[7, '#ffe27a', .16], [2.1, '#fff6cf', .95]])) {
                    g.strokeStyle = col;
                    g.lineJoin = 'round';
                    g.lineCap = 'round';
                    for (const v of vein) {
                        const n = Math.floor((run - v.d) / 19);
                        if (n < 1)
                            continue;
                        g.globalAlpha = k * o * (t < RUN + 40 ? .8 + Math.random() * .2 : 1);
                        g.lineWidth = w * (v.d ? .6 : 1);
                        g.beginPath();
                        v.p.slice(0, n + 1).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
                        g.stroke();
                    }
                }
            g.globalAlpha = 1;
            if (t > FREE)
                b.sign();
            return t < END;
        };
    },
    petrified(b) {
        const { S, pane, at } = b, g = S.g, pic = asPicture(b), RISE = 760, THUD = 820, CRUMB = 1050, END = 1800;
        const rock = document.createElement('canvas'), rk = 1;
        rock.width = Math.round(at.w * rk);
        rock.height = Math.round(at.h * rk);
        const r = (rock.getContext('2d'));
        const bg = r.createLinearGradient(0, 0, rock.width * .5, rock.height);
        bg.addColorStop(0, '#aaa8a6');
        bg.addColorStop(.5, '#85827f');
        bg.addColorStop(1, '#66625f');
        r.fillStyle = bg;
        r.fillRect(0, 0, rock.width, rock.height);
        for (let i = 0; i < 1500; i++) {
            r.fillStyle = Math.random() < .5 ? 'rgba(255, 250, 238, .1)' : 'rgba(20, 16, 18, .14)';
            const w = rnd(1, 4.5);
            r.fillRect(rnd(0, rock.width), rnd(0, rock.height), w, w * rnd(.4, 1));
        }
        for (let i = 0; i < 15; i++) {
            let x = rnd(0, rock.width), y = rnd(0, rock.height), a = rnd(0, 6.3);
            const p = new Path2D();
            p.moveTo(x, y);
            for (let k = 0; k < 9; k++) {
                a += rnd(-.7, .7);
                x += Math.cos(a) * 17;
                y += Math.sin(a) * 17;
                p.lineTo(x, y);
            }
            r.strokeStyle = 'rgba(24, 18, 20, .6)';
            r.lineWidth = 1.7;
            r.stroke(p);
            r.save();
            r.translate(1.2, 1.4);
            r.strokeStyle = 'rgba(255, 248, 232, .25)';
            r.lineWidth = 1;
            r.stroke(p);
            r.restore();
        }
        let cut = false;
        const jag = Array.from({ length: 24 }, () => rnd(-15, 15));
        let hit = false;
        return (t) => {
            if (!cut && t > 45 && pic) {
                cut = true;
                const cut2 = document.createElement('canvas');
                cut2.width = rock.width;
                cut2.height = rock.height;
                const q = (cut2.getContext('2d'));
                q.filter = 'grayscale(1) contrast(1.9) brightness(1.25)';
                q.drawImage(pic.cv, 0, 0, rock.width, rock.height);
                r.globalCompositeOperation = 'screen';
                r.globalAlpha = .5;
                r.drawImage(cut2, 1.4, 1.6);
                r.globalCompositeOperation = 'difference';
                r.globalAlpha = .62;
                r.drawImage(cut2, 0, 0);
                r.globalAlpha = 1;
                r.globalCompositeOperation = 'source-over';
                pic.show();
            }
            const y = mix(at.t + at.h + 20, at.t - 30, mix(part(t, 60, RISE), both(part(t, 60, RISE)), .5)), drop = t > THUD ? Math.exp(-(t - THUD) / 90) * Math.cos((t - THUD) / 26) * 7 : 0;
            if (t < CRUMB + 400) {
                g.save();
                g.beginPath();
                for (let i = 0; i <= 23; i++) {
                    const x = at.l + at.w * i / 23;
                    if (i)
                        g.lineTo(x, y + jag[i]);
                    else
                        g.moveTo(at.l, y + jag[0]);
                }
                g.lineTo(at.l + at.w, at.t + at.h);
                g.lineTo(at.l, at.t + at.h);
                g.closePath();
                g.clip();
                g.beginPath();
                g.roundRect(at.l, at.t, at.w, at.h, 18);
                g.clip();
                g.globalAlpha = 1 - part(t, CRUMB, CRUMB + 400);
                g.drawImage(rock, at.l, at.t + drop, at.w, at.h);
                g.restore();
                g.globalAlpha = 1;
            }
            if (t > 60 && t < RISE)
                for (let i = 0; i < 3; i++)
                    S.crumb(at.l + rnd(0, at.w), y + 6, rnd(-26, 26), rnd(-60, -5), { ramp: [[1, '#a39b8f']], r: rnd(.5, 1.7), len: 0, life: rnd(.25, .5) });
            if (t >= THUD && !hit) {
                hit = true;
                S.move(pane, [{ transform: 'translateY(0)' }, { transform: 'translateY(8px)', offset: .2 }, { transform: 'translateY(-2px)', offset: .6 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
                shove(S, { x: S.w / 2, y: at.t + at.h }, { push: 7, far: 200 });
            }
            if (t > CRUMB && t < CRUMB + 330)
                for (let i = 0; i < 9; i++)
                    S.crumb(at.l + rnd(0, at.w), at.t + rnd(0, at.h), rnd(-16, 16), rnd(0, 60), { ramp: [[.6, '#b5ac9f'], [1, '#6f6860']], fall: 900, r: rnd(.5, 1.9), len: .003, life: rnd(.35, .7) });
            if (t > CRUMB + 100)
                b.sign();
            return t < END;
        };
    },
    poisoned(b) {
        const { S, at } = b, g = S.g, pic = asPicture(b), END = 1560, N = 70;
        const bub = Array.from({ length: 34 }, () => ({ x: at.l + rnd(10, at.w - 10), y: 0, r: rnd(2.5, 10), v: rnd(170, 330), d: rnd(80, 900) }));
        let back = false;
        return (t) => {
            const sick = part(t, 40, 420) * (1 - both(part(t, 960, END - 60)));
            if (pic && t > 45 && t < END - 40) {
                const k = pic.cv.height / at.h, sh = at.h / N;
                for (let i = 0; i < N; i++) {
                    const v = i / N, dx = (Math.sin(t / 170 - v * 5.2) * 15 + Math.sin(t / 97 - v * 9) * 4) * sick;
                    g.drawImage(pic.cv, 0, i * sh * k, pic.cv.width, sh * k + 1, at.l + dx, at.t + i * sh, at.w, sh + 1);
                }
            }
            else if (t >= END - 40 && !back) {
                back = true;
                pic === null || pic === void 0 ? void 0 : pic.show();
            }
            const top = mix(at.t + at.h, at.t + at.h * .2, out(part(t, 60, 760), 1.6)), c = g.createLinearGradient(0, top - 60, 0, at.t + at.h);
            c.addColorStop(0, 'rgba(120, 190, 70, 0)');
            c.addColorStop(.25, `rgba(120, 190, 70, ${(.2 * sick).toFixed(3)})`);
            c.addColorStop(1, `rgba(96, 168, 52, ${(.55 * sick).toFixed(3)})`);
            wash(b, (c));
            for (const u of bub) {
                const s = (t - u.d) / 1000;
                if (s < 0)
                    continue;
                const y = at.t + at.h - s * u.v, q = part(y, top, top + 60);
                if (y < top - 4 || sick <= .02)
                    continue;
                const x = u.x + Math.sin(s * 7 + u.d) * 7;
                g.strokeStyle = `rgba(206, 246, 150, ${(.75 * sick).toFixed(3)})`;
                g.lineWidth = 1.5;
                g.beginPath();
                g.arc(x, y, u.r * (1.25 - .25 * q), 0, 6.29);
                g.stroke();
                g.fillStyle = `rgba(228, 255, 186, ${(.6 * sick).toFixed(3)})`;
                g.beginPath();
                g.arc(x - u.r * .35, y - u.r * .35, u.r * .22, 0, 6.29);
                g.fill();
            }
            if (t > 900)
                b.sign();
            return t < END;
        };
    },
    prone(b) {
        const { S, pane, at } = b, HIT = 330, LIE = 700, END = 1420, F = 'perspective(900px)';
        pane.style.transformOrigin = '50% 100%';
        S.back(() => { pane.style.transformOrigin = ''; });
        S.move(pane, [{ transform: `${F} rotateX(0) rotate(0)`, easing: 'ease-in' }, { transform: `${F} translateX(16px) rotateX(-7deg) rotate(1.6deg)`, offset: 70 / END, easing: 'cubic-bezier(.5, 0, .95, .55)' }, { transform: `${F} rotateX(74deg)`, offset: HIT / END, easing: 'ease-out' }, { transform: `${F} rotateX(62deg)`, offset: 430 / END, easing: 'ease-in' }, { transform: `${F} rotateX(74deg)`, offset: 530 / END }, { transform: `${F} rotateX(73deg)`, offset: LIE / END, easing: 'ease-in-out' },
            { transform: `${F} rotateX(38deg) rotate(-1deg)`, offset: 960 / END, easing: 'ease-in-out' }, { transform: `${F} rotateX(46deg) rotate(-.6deg)`, offset: 1060 / END, easing: 'ease-in-out' }, { transform: `${F} rotateX(0) rotate(0)` }], { duration: END });
        let n = 0;
        return (t) => {
            for (const [T, k] of [[HIT, 1], [530, .4]])
                if (t >= T && n === (T === HIT ? 0 : 1)) {
                    n++;
                    for (let i = 0; i < 46 * k; i++) {
                        const s = Math.random() < .5 ? -1 : 1;
                        S.crumb(at.l + at.w / 2 + s * rnd(at.w * .1, at.w * .42), at.t + at.h - rnd(10, 160), s * rnd(40, 230) * k, rnd(-170, -20) * k, { ramp: RAMP.paper, fall: 500, r: rnd(.6, 2.1), len: .003, life: rnd(.3, .65) });
                    }
                    const bar = seen(S.app, '.tabbar');
                    if (bar)
                        for (const x of bar.querySelectorAll('.tab-ic'))
                            S.move(x, [{ transform: 'none' }, { transform: `translateY(${-7 * k}px)`, offset: .3 }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });
                }
            if (t > 1120)
                b.sign();
            return t < END;
        };
    },
    restrained(b) {
        const { S, app, at } = b, g = S.g, STEP = 95, FLY = 170, TIGHT = 640, GO = 1050, END = 1420;
        const L = at.l - 14, R = at.l + at.w + 14, Y = (f) => at.t + at.h * f;
        const rope = [[L, Y(.12), R, Y(.46)], [R, Y(.2), L, Y(.6)], [L, Y(.5), R, Y(.82)], [R, Y(.62), L, Y(.9)], [L, Y(.34), R, Y(.3)]].map(([x0, y0, x1, y1]) => ({ x0, y0, x1, y1, s: rnd(14, 34) * (Math.random() < .5 ? 1 : -1) }));
        S.when(TIGHT, () => {
            for (const n of tiles(app)) {
                const p = S.at(n), dx = (S.w / 2 - p.x) * .07, dy = (at.t + at.h / 2 - p.y) * .05;
                S.move(n, [{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(.94)`, offset: .14 }, { transform: `translate(${dx * .7}px, ${dy * .7}px) scale(.957)`, offset: .3 }, { transform: `translate(${dx}px, ${dy}px) scale(.945)`, offset: .56 }, { transform: 'none' }], { duration: END - TIGHT - 20, easing: 'ease-in-out' });
            }
            for (const r of rope)
                for (let i = 0; i < 5; i++) {
                    const f = Math.random();
                    S.crumb(mix(r.x0, r.x1, f), mix(r.y0, r.y1, f), rnd(-60, 60), rnd(-90, 20), { ramp: [[1, '#d8b98a']], r: rnd(.4, 1.1), life: rnd(.25, .5) });
                }
        });
        return (t) => {
            const off = both(part(t, GO, END - 60));
            rope.forEach((r, i) => {
                const q = out(part(t, i * STEP, i * STEP + FLY), 1.6);
                if (q <= 0 || off >= 1)
                    return;
                const slack = r.s * (1 - part(t, TIGHT - 50, TIGHT + 30)) * 1.7 + (t > TIGHT ? Math.exp(-(t - TIGHT) / 110) * Math.sin((t - TIGHT) / 13 + i) * 9 : 0);
                const ex = mix(r.x0, r.x1, q), ey = mix(r.y0, r.y1, q), mx = (r.x0 + ex) / 2, my = (r.y0 + ey) / 2 + slack * 1.8 + off * 60;
                g.save();
                g.globalAlpha = 1 - off;
                g.lineCap = 'butt';
                const line = (w, c, dash = [], o = 0) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(dash); g.lineDashOffset = o; g.beginPath(); g.moveTo(r.x0, r.y0); g.quadraticCurveTo(mx, my, ex, ey); g.stroke(); };
                g.shadowColor = 'rgba(6, 4, 9, .75)';
                g.shadowBlur = 9;
                g.shadowOffsetY = 5;
                line(12, '#1a120f');
                g.shadowColor = 'transparent';
                line(9.5, '#a57c4c');
                line(9.5, '#d3aa72', [6, 5]);
                line(3, 'rgba(255, 236, 200, .4)', [4, 7], 3);
                g.restore();
            });
            if (t > GO)
                b.sign();
            return t < END;
        };
    },
    stunned(b) {
        const { S, at } = b, g = S.g, c = head(b), pic = asPicture(b), HIT = 90, END = 1650;
        let hit = false, back = false;
        return (t) => {
            const s = Math.max(0, t - HIT), wide = (1 - both(part(t, HIT, END - 160))) * out(part(t, HIT, HIT + 120));
            if (pic && t > 45 && t < END - 130) {
                const a = s / 210, dx = Math.cos(a) * 27 * wide, dy = Math.sin(a * 1.4) * 11 * wide;
                g.drawImage(pic.cv, at.l - dx, at.t - dy, at.w, at.h);
                g.globalAlpha = .5;
                g.drawImage(pic.cv, at.l + dx, at.t + dy, at.w, at.h);
                g.globalAlpha = 1;
            }
            else if (t >= END - 130 && !back) {
                back = true;
                pic === null || pic === void 0 ? void 0 : pic.show();
            }
            if (t >= HIT && !hit) {
                hit = true;
                for (let i = 0; i < 26; i++) {
                    const a = rnd(0, 6.28), v = rnd(100, 330);
                    S.crumb(c.x, c.y, Math.cos(a) * v, Math.sin(a) * v, { r: rnd(.5, 1.5) });
                }
            }
            if (t < HIT) {
                const q = t / HIT;
                S.light(c.x, c.y, 60 + 60 * q, .7 * q, '255, 240, 205');
            }
            const o = part(t, HIT, HIT + 90) * (1 - part(t, END - 420, END - 120));
            for (let i = 0; i < 5; i++) {
                const a = s / 190 + i * Math.PI * .4, z = Math.sin(a), x = c.x + Math.cos(a) * 66, y = c.y - 20 + z * 17, r = 8.5 + z * 3.2;
                g.save();
                g.translate(x, y);
                g.rotate(a * 1.7);
                g.globalAlpha = o * (.72 + .28 * z);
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
                g.fillStyle = z > 0 ? '#ffe9b4' : '#d9ac63';
                g.fill();
                g.restore();
            }
            if (t > END - 520)
                b.sign();
            return t < END;
        };
    },
    exhaustion(b) {
        const { S, app, pane, at } = b, END = 1750;
        pane.style.transformOrigin = '50% 100%';
        S.back(() => { pane.style.transformOrigin = ''; });
        S.move(pane, [{ transform: 'none' }, { transform: 'scale(1.006, .972)', offset: .17 }, { transform: 'scale(1.002, .99)', offset: .36 }, { transform: 'scale(1.01, .955)', offset: .58 }, { transform: 'scale(1.003, .985)', offset: .78 }, { transform: 'none' }], { duration: END, easing: 'ease-in-out' });
        for (const n of tiles(app)) {
            const p = S.at(n), f = (p.y - at.t) / at.h, k = 9 + 13 * (1 - f), a = rnd(-1.6, 1.6) * Math.min(1, 150 / p.w);
            S.move(n, [{ transform: 'none' }, { transform: `translateY(${k}px) rotate(${a}deg)`, offset: .2 }, { transform: `translateY(${k * .55}px) rotate(${a * .6}deg)`, offset: .38 }, { transform: `translateY(${k * 1.35}px) rotate(${a * 1.4}deg)`, offset: .6 }, { transform: 'none' }], { duration: END - 80, delay: f * 80, easing: 'ease-in-out' });
        }
        const c = head(b);
        return (t) => {
            const q = part(t, 260, 1150), g = S.g, dim = .34 * wave(t, 0, END);
            wash(b, `rgba(22, 19, 30, ${dim.toFixed(3)})`);
            if (q > 0 && q < 1) {
                const y = c.y - 34 + 26 * both(Math.min(1, q * 1.7)) + inn(part(q, .6, 1), 2) * 130, x = c.x + 33, r = 5.4 * Math.min(1, q * 5);
                g.beginPath();
                g.moveTo(x, y - r * 2.3);
                g.bezierCurveTo(x + r * 1.5, y - r * .3, x + r * 1.1, y + r, x, y + r);
                g.bezierCurveTo(x - r * 1.1, y + r, x - r * 1.5, y - r * .3, x, y - r * 2.3);
                g.fillStyle = '#a9dcf4';
                g.strokeStyle = 'rgba(18, 13, 21, .6)';
                g.lineWidth = 1.6;
                g.stroke();
                g.fill();
                g.fillStyle = 'rgba(255, 255, 255, .8)';
                g.beginPath();
                g.ellipse(x - r * .35, y, r * .22, r * .45, .3, 0, 6.29);
                g.fill();
            }
            if (t > 1100)
                b.sign();
            return t < END;
        };
    },
};
export const condOn = {
    id: 'cond.on',
    when: ({ a, b }) => {
        var _a, _b, _c, _e, _f, _g;
        if ((((_b = (_a = a.hero.state) === null || _a === void 0 ? void 0 : _a.form) === null || _b === void 0 ? void 0 : _b.id) || '') !== (((_e = (_c = b.hero.state) === null || _c === void 0 ? void 0 : _c.form) === null || _e === void 0 ? void 0 : _e.id) || ''))
            return null;
        const was = list(a), now = [...list(b)].filter((x) => !was.has(x));
        if (now.includes('unconscious'))
            return null;
        const id = now.find((x) => PLAY[x]) || ((((_f = b.hero.state) === null || _f === void 0 ? void 0 : _f.exh) || 0) > (((_g = a.hero.state) === null || _g === void 0 ? void 0 : _g.exh) || 0) ? 'exhaustion' : '');
        return id ? { id } : null;
    },
    pre: ({ app }) => oldParts(app, SIGN),
    post: ({ app }, { id }, was) => {
        const h = holdParts(app, was, SIGN);
        return { drop: h.drop, go: () => {
                const pane = (app.querySelector('.sheet-pane')), S = stage(app, { end: h.drop });
                let told = false;
                const sign = () => {
                    if (told)
                        return;
                    told = true;
                    h.drop();
                    const n = seen(app, '.foot-cond');
                    if (n) {
                        warm(S, n);
                        press(S, n, .6);
                    }
                };
                S.run(PLAY[id]({ S, app, pane, sign, at: S.at(pane) }));
                S.back(sign);
            } };
    },
};
export const sleep = {
    id: 'cond.sleep',
    when: ({ a, b }) => !list(a).has('unconscious') && list(b).has('unconscious'),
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
                const S = stage(app, { end: off }), g = S.g, p = place(app, s), END = 1600, N = 56, k = c.height / p.h, sh = p.h / N;
                off();
                let down = false;
                S.run((t) => {
                    const nod = inn(part(t, 0, 420), 1.8) - .35 * wave(t, 420, 640), dark = mix(-.3, 1.1, both(part(t, 140, 760))), up = both(part(t, 980, END));
                    g.save();
                    g.beginPath();
                    g.roundRect(p.l, p.t, p.w, p.h, 18);
                    g.clip();
                    if (t < 900) {
                        g.fillStyle = '#0d0b14';
                        g.fillRect(p.l, p.t, p.w, p.h);
                        for (let i = 0; i < N; i++) {
                            const v = i / N;
                            g.drawImage(c, 0, i * sh * k, c.width, sh * k + 1, p.l + Math.sin(v * 3 + t / 300) * 3 * nod, p.t + i * sh + 40 * nod * (1 - v) ** 1.6, p.w, sh + 1);
                        }
                    }
                    const l = g.createLinearGradient(0, p.t, 0, p.t + p.h), o1 = .97 * (1 - up);
                    l.addColorStop(clamp(dark), `rgba(9, 7, 14, ${o1})`);
                    l.addColorStop(clamp(dark + .3), `rgba(9, 7, 14, ${dark > .7 ? o1 * part(dark, .7, 1.1) : 0})`);
                    if (dark > -.3) {
                        g.fillStyle = l;
                        g.fillRect(p.l, p.t, p.w, p.h);
                    }
                    g.restore();
                    if (t > 1120 && !down) {
                        down = true;
                        const n = seen(app, '.foot-cond');
                        warm(S, n);
                        press(S, n, .6);
                    }
                    return t < END;
                });
            } };
    },
};
