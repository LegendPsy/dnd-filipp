// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/basic.js
import { stage, part, mix, inn, out, both, rnd, RAMP, shove, press, warm, seen, tiles, oldParts, holdParts } from './kit.js';
import { sword } from './sword.js';
import { wave } from './states.js';
const HOLD = '.ft-now, .ft-basic, .vit-ac';
const AC = '.vit-ac';
export function arrow(g, x, y, a, L, shake = 0, stuck = false) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.lineJoin = 'round';
    g.lineCap = 'round';
    const w = L / 26, shaft = () => { g.beginPath(); g.moveTo(-L * .1, 0); g.quadraticCurveTo(-L * .55, shake * .4, -L, shake); };
    g.strokeStyle = '#120d15';
    g.lineWidth = w + 3;
    shaft();
    g.stroke();
    g.strokeStyle = '#c99c58';
    g.lineWidth = w;
    shaft();
    g.stroke();
    for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(-L * .8, shake * .75);
        g.lineTo(-L * .87, shake * .85 + s * w * 2.4);
        g.lineTo(-L * 1.03, shake + s * w * 2.4);
        g.lineTo(-L * .98, shake);
        g.closePath();
        g.fillStyle = s < 0 ? '#e9dfc8' : '#b0563f';
        g.strokeStyle = '#120d15';
        g.lineWidth = 1.2;
        g.fill();
        g.stroke();
    }
    if (stuck) {
        g.fillStyle = '#120d15';
        g.beginPath();
        g.ellipse(-L * .1, 0, w * .6, w * 1.5, 0, 0, 6.29);
        g.fill();
        g.restore();
        return;
    }
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(-L * .13, -w * 1.7);
    g.lineTo(-L * .1, 0);
    g.lineTo(-L * .13, w * 1.7);
    g.closePath();
    g.fillStyle = '#e9dfc8';
    g.strokeStyle = '#120d15';
    g.lineWidth = 1.6;
    g.stroke();
    g.fill();
    g.restore();
}
function bow(g, x, y, R, pull, on, hum = 0) {
    g.save();
    g.translate(x, y);
    g.lineJoin = 'round';
    g.lineCap = 'round';
    const tx = -R * mix(.3, .5, pull), ty = R * mix(1, .88, pull), nx = tx - R * .78 * pull;
    for (const [w, c] of ([[4, 'rgba(18, 13, 21, .6)'], [1.8, '#efe6d2']])) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(tx, -ty);
        if (pull > .05) {
            g.lineTo(nx, 0);
            g.lineTo(tx, ty);
        }
        else
            g.quadraticCurveTo(tx + hum, 0, tx, ty);
        g.stroke();
    }
    if (on)
        arrow(g, nx + R * 1.18, 0, 0, R * 1.18);
    const limb = () => { g.beginPath(); for (const s of [-1, 1]) {
        g.moveTo(tx, s * ty);
        g.bezierCurveTo(tx + R * .16, s * ty * .86, R * .1, s * R * .5, 0, s * R * .1);
    } g.moveTo(0, -R * .12); g.lineTo(0, R * .12); };
    g.strokeStyle = '#120d15';
    g.lineWidth = R * .1 + 3.4;
    limb();
    g.stroke();
    const c = g.createLinearGradient(-R * .5, -R, R * .2, R);
    c.addColorStop(0, '#d9a566');
    c.addColorStop(.5, '#a56b38');
    c.addColorStop(1, '#6d4226');
    g.strokeStyle = c;
    g.lineWidth = R * .1;
    limb();
    g.stroke();
    g.strokeStyle = 'rgba(255, 236, 200, .4)';
    g.lineWidth = R * .025;
    g.save();
    g.translate(-R * .018, -R * .01);
    limb();
    g.stroke();
    g.restore();
    g.strokeStyle = '#4a2c22';
    g.lineWidth = R * .13;
    g.beginPath();
    g.moveTo(0, -R * .11);
    g.lineTo(0, R * .11);
    g.stroke();
    g.restore();
}
function masonry(w, h, row) {
    const c = document.createElement('canvas'), k = 2;
    c.width = Math.round(w * k);
    c.height = Math.round(h * k);
    const g = (c.getContext('2d'));
    g.scale(k, k);
    g.fillStyle = '#231e27';
    g.fillRect(0, 0, w, h);
    for (let y = 0, n = 0; y < h; y += row, n++)
        for (let x = n % 2 ? -rnd(20, 50) : 0; x < w;) {
            const bw = rnd(row * 1.2, row * 2.3), v = Math.round(rnd(-14, 14)), l = g.createLinearGradient(0, y, 0, y + row);
            l.addColorStop(0, `rgb(${158 + v}, ${150 + v}, ${146 + v})`);
            l.addColorStop(1, `rgb(${98 + v}, ${92 + v}, ${94 + v})`);
            g.fillStyle = l;
            g.beginPath();
            g.roundRect(x + 1.5, y + 1.5, bw - 3, row - 3, 5);
            g.fill();
            g.strokeStyle = 'rgba(255, 248, 232, .28)';
            g.lineWidth = 1.2;
            g.beginPath();
            g.moveTo(x + 6, y + 3);
            g.lineTo(x + bw - 7, y + 3);
            g.stroke();
            for (let i = 0; i < 9; i++) {
                g.fillStyle = Math.random() < .5 ? 'rgba(20, 16, 18, .16)' : 'rgba(255, 250, 238, .12)';
                const s = rnd(1, 4);
                g.fillRect(rnd(x + 3, x + bw - 7), rnd(y + 4, y + row - 7), s, s * .7);
            }
            x += bw;
        }
    return c;
}
const PLAY = {
    dodge(b) {
        const { S, app, pane, at, now } = b, g = S.g, HIT = 250, END = 900, y0 = at.t + at.h * .3, L = 330;
        pane.style.transformOrigin = '50% 100%';
        S.back(() => { pane.style.transformOrigin = ''; });
        S.move(pane, [{ transform: 'none', easing: 'cubic-bezier(.3, 0, .3, 1)' }, { transform: 'translateX(-16px) rotate(-7.6deg) scale(.97, .985)', offset: 220 / END }, { transform: 'translateX(-18px) rotate(-8.4deg) scale(.97, .98)', offset: 380 / END, easing: 'cubic-bezier(.4, 0, .4, 1)' }, { transform: 'rotate(1.4deg)', offset: 700 / END, easing: 'ease-in-out' }, { transform: 'none' }], { duration: END });
        S.when(420, now);
        return (t) => {
            const c = { x: S.w + 276, y: y0 + 10 }, R = L * .72, tip = R + L * .46, q = part(t, 110, 420), z = (f) => Math.PI - mix(-.75, .85, both(f));
            if (q > 0 && q < 1) {
                const a1 = z(q), a0 = z(Math.max(0, q - .34)), fade = wave(t, 110, 420);
                for (let i = 0; i < 16; i++) {
                    const u = mix(a0, a1, i / 16), v = mix(a0, a1, (i + 1.01) / 16), o = .5 * fade * ((i + 1) / 16) ** 2, l = g.createRadialGradient(c.x, c.y, tip - 110, c.x, c.y, tip);
                    l.addColorStop(0, 'rgba(255, 246, 224, 0)');
                    l.addColorStop(.9, `rgba(255, 246, 224, ${o.toFixed(3)})`);
                    l.addColorStop(1, `rgba(255, 246, 224, ${(o * .4).toFixed(3)})`);
                    g.fillStyle = l;
                    g.beginPath();
                    g.arc(c.x, c.y, tip, u, v, true);
                    g.arc(c.x, c.y, tip - 110, v, u);
                    g.closePath();
                    g.fill();
                }
                sword(g, c.x + Math.cos(a1) * R, c.y + Math.sin(a1) * R, a1 * 180 / Math.PI + 90, L);
            }
            if (t > HIT && t < HIT + 60)
                S.crumb(at.l + at.w - rnd(0, 40), y0 + rnd(-60, 120), rnd(-60, 20), rnd(80, 260), { ramp: RAMP.steel, r: rnd(.4, 1), life: rnd(.2, .4) });
            return t < END && !!app;
        };
    },
    dash(b) {
        const { S, app, pane, at, now } = b, g = S.g, GO = 190, STOP = 700, END = 1080;
        pane.style.transformOrigin = '50% 100%';
        S.back(() => { pane.style.transformOrigin = ''; });
        S.move(pane, [{ transform: 'none', easing: 'ease-out' }, { transform: 'translateX(-20px) skewX(5deg) scale(1.02, .965)', offset: GO / END, easing: 'cubic-bezier(.5, 0, .3, 1)' }, { transform: 'translateX(16px) skewX(-9deg) scale(1.02, .99)', offset: 320 / END, easing: 'linear' }, { transform: 'translateX(20px) skewX(-8deg) scale(1.02, .99)', offset: STOP / END, easing: 'cubic-bezier(.2, .6, .4, 1)' }, { transform: 'translateX(6px) skewX(4deg)', offset: 830 / END, easing: 'ease-in-out' }, { transform: 'translateX(-3px) skewX(-1deg)', offset: 960 / END }, { transform: 'none' }], { duration: END });
        for (const n of tiles(app)) {
            const k = rnd(.7, 1.3), j = ([]);
            for (let i = 0; i <= 8; i++)
                j.push({ offset: mix(340, STOP, i / 8) / END, transform: `translate(${(-10 * k * (1 - i / 14)).toFixed(1)}px, ${(i % 2 ? 1.6 : -1.6) * k}px)` });
            S.move(n, [{ transform: 'none' }, { transform: 'none', offset: GO / END, easing: 'ease-out' }, ...j, { transform: `translateX(${(15 * k).toFixed(1)}px)`, offset: 790 / END, easing: 'ease-out' }, { transform: `translateX(${(-4 * k).toFixed(1)}px)`, offset: 920 / END }, { transform: 'none' }], { duration: END });
        }
        const wind = Array.from({ length: 34 }, () => ({ y: at.t + rnd(6, at.h - 6), d: rnd(GO + 20, STOP - 120), l: rnd(70, 240), w: rnd(.8, 2.6), v: rnd(1.6, 2.7) }));
        S.when(GO, () => { for (let i = 0; i < 34; i++)
            S.crumb(at.l + rnd(0, 90), at.t + at.h - rnd(0, 8), rnd(-330, -40), rnd(-190, -10), { ramp: RAMP.paper, fall: 500, r: rnd(.6, 2), life: rnd(.25, .5) }); });
        S.when(STOP, () => { now(); for (let i = 0; i < 26; i++)
            S.crumb(at.l + at.w - rnd(0, 120), at.t + at.h - rnd(0, 8), rnd(40, 260), rnd(-130, -10), { ramp: RAMP.paper, fall: 500, r: rnd(.6, 1.8), life: rnd(.25, .45) }); });
        return (t) => {
            for (const x of wind) {
                const s = t - x.d;
                if (s < 0)
                    continue;
                const X = at.l + at.w + 40 - s * x.v, a = (1 - part(t, STOP - 40, STOP + 90)) * .55;
                if (X + x.l < 0 || a <= 0)
                    continue;
                const c = g.createLinearGradient(X, 0, X + x.l, 0);
                c.addColorStop(0, `rgba(255, 248, 230, ${a})`);
                c.addColorStop(1, 'rgba(255, 248, 230, 0)');
                g.fillStyle = c;
                g.fillRect(X, x.y, x.l, x.w);
            }
            return t < END;
        };
    },
    disengage(b) {
        const { S, pane, at, now } = b, g = S.g, IN = 230, STAB = 520, HIT = 610, END = 1240, L = 300;
        pane.style.transformOrigin = '50% 16%';
        S.back(() => { pane.style.transformOrigin = ''; });
        S.move(pane, [{ transform: 'none' }, { transform: 'scale(1.006)', offset: 220 / END, easing: 'cubic-bezier(.3, 0, .2, 1)' }, { transform: 'scale(.93)', offset: 400 / END, easing: 'linear' }, { transform: 'scale(.925)', offset: 470 / END, easing: 'cubic-bezier(.3, 0, .2, 1)' }, { transform: 'scale(.835)', offset: 640 / END, easing: 'ease-out' }, { transform: 'scale(.84)', offset: 840 / END, easing: 'ease-in-out' }, { transform: 'none' }], { duration: END });
        let hit = false;
        const c = { x: at.l + at.w / 2, y: at.t + at.h * .985 };
        S.when(860, now);
        return (t) => {
            const up = out(part(t, 40, IN), 2), go = inn(part(t, STAB, HIT), 2), off = inn(part(t, 760, 1060), 2), shake = hit ? Math.exp(-(t - HIT) / 60) * Math.sin((t - HIT) / 10) * 5 : 0;
            if (off < 1)
                for (const s of [-1, 1])
                    sword(g, c.x + s * mix(mix(170, 112, up), 0, go) + s * off * 60 + s * shake, c.y + mix(mix(280, 96, up), -34, go) + off * 420 + Math.sin(t / 70 + s) * 3 * up * (1 - go), mix(mix(s * 6, s * -22, up), s * -44, go) + s * off * 30 + shake * s, L, hit ? 1 - part(t, HIT, HIT + 150) : 0);
            if (t >= HIT && !hit) {
                hit = true;
                for (let i = 0; i < 34; i++) {
                    const a = rnd(-3, -.1), v = rnd(90, 420);
                    S.crumb(c.x, c.y - 34, Math.cos(a) * v, Math.sin(a) * v, { ramp: RAMP.steel });
                }
            }
            if (hit)
                S.light(c.x, c.y - 34, 120, .7 * (1 - part(t, HIT, HIT + 180)));
            return t < END;
        };
    },
    help(b) {
        const { S, app, now } = b, g = S.g, pic = seen(app, '.ch-pic'), tab = (app.querySelector('.tab[data-tab="party"]')), ic = (tab === null || tab === void 0 ? void 0 : tab.querySelector('.tab-ic')) || tab;
        const p = pic ? S.at(pic) : { x: 70, y: 55, w: 100, h: 90, l: 20, t: 10 }, to = ic ? S.at(ic) : { x: S.w - 40, y: S.h - 40, w: 24, h: 24, l: 0, t: 0 }, GO = 240, LAND = 720, END = 1200;
        S.move(pic, [{ transform: 'none' }, { transform: 'scale(.95)', offset: .16 }, { transform: 'translate(9px, 7px) scale(1.09)', offset: .34 }, { transform: 'translate(2px, 1px) scale(1.01)', offset: .6 }, { transform: 'none' }], { duration: 760, easing: 'ease-in-out' });
        const bend = { x: S.w * .92, y: p.y + 40 }, pos = (q) => ({ x: (1 - q) ** 2 * p.x + 2 * q * (1 - q) * bend.x + q * q * to.x, y: (1 - q) ** 2 * p.y + 2 * q * (1 - q) * bend.y + q * q * to.y });
        let hit = false;
        return (t) => {
            S.light(p.x, p.y, 105, .55 * wave(t, 40, GO + 260), '255, 206, 150');
            const q = part(t, GO, LAND), e = mix(q, inn(q, 1.7), .7);
            if (q > 0 && q < 1) {
                g.lineCap = 'butt';
                for (const [w, o] of [[24, .28], [9, .8]])
                    for (let i = 27; i >= 0; i--) {
                        const u = pos(Math.max(0, e - i * .011)), v = pos(Math.max(0, e - (i + 1) * .011));
                        g.strokeStyle = `rgba(255, ${Math.round(mix(238, 176, i / 27))}, ${Math.round(mix(196, 96, i / 27))}, ${(o * (1 - i / 28)).toFixed(3)})`;
                        g.lineWidth = w * (1 - i / 30);
                        g.beginPath();
                        g.moveTo(v.x, v.y);
                        g.lineTo(u.x, u.y);
                        g.stroke();
                    }
                const z = pos(e);
                S.light(z.x, z.y, 70, .7, '255, 214, 150');
                g.fillStyle = '#fffaf0';
                g.beginPath();
                g.arc(z.x, z.y, 6, 0, 6.29);
                g.fill();
                if (Math.random() < .7)
                    S.crumb(z.x, z.y, rnd(-50, 50), rnd(-50, 50), { fall: 220, r: rnd(.5, 1.4) });
            }
            if (t >= LAND && !hit) {
                hit = true;
                now();
                S.move(ic, [{ transform: 'none' }, { transform: 'translateY(4px) scale(1.12, .84)', offset: .14 }, { transform: 'translateY(-17px) scale(.97, 1.08)', offset: .42 }, { transform: 'translateY(1px) scale(1.05, .94)', offset: .72 }, { transform: 'none' }], { duration: 440, easing: 'ease-in-out' });
                warm(S, tab);
                for (let i = 0; i < 26; i++) {
                    const a = rnd(-3.1, 0), v = rnd(60, 260);
                    S.crumb(to.x, to.y, Math.cos(a) * v, Math.sin(a) * v, { r: rnd(.5, 1.5) });
                }
            }
            if (hit)
                S.light(to.x, to.y, 90, .6 * (1 - part(t, LAND, LAND + 340)), '255, 214, 150');
            return t < END;
        };
    },
    'cover-half'(b) {
        const { S, app, at, now } = b, g = S.g, H = at.h * .5, UP = 330, SHOT = 560, HIT = 640, OFF = 1020, END = 1400, wall = masonry(at.w + 24, H + 20, 44), hx = at.l + at.w * .3, hy = at.t + at.h - H * .62;
        let set = false, hit = false;
        return (t) => {
            const up = inn(part(t, 0, UP), 1.6), off = inn(part(t, OFF, END - 40), 1.8), bump = t > UP ? Math.exp(-(t - UP) / 70) * Math.sin((t - UP) / 15) * 7 : 0, top = at.t + at.h - H * up - Math.max(0, bump) + (H + 60) * off;
            g.save();
            g.beginPath();
            g.rect(0, 0, S.w, at.t + at.h);
            g.clip();
            g.shadowColor = 'rgba(5, 4, 8, .75)';
            g.shadowBlur = 26;
            g.shadowOffsetY = -8;
            if (t < UP || off < 1)
                g.drawImage(wall, at.l - 12, top, at.w + 24, H + 20);
            g.shadowColor = 'transparent';
            if (hit && off < 1) {
                const s = t - HIT;
                arrow(g, hx + 5, hy + (top - (at.t + at.h - H)), .1, 120, Math.exp(-s / 130) * Math.sin(s / 13) * 13, true);
            }
            g.restore();
            if (t > SHOT && !hit) {
                const q = part(t, SHOT, HIT);
                arrow(g, mix(-140, hx + 5, q), mix(hy - 26, hy, q), .1, 120);
            }
            if (t < UP)
                for (let i = 0; i < 3; i++)
                    S.crumb(at.l + rnd(0, at.w), top + 4, rnd(-60, 60), rnd(-150, -10), { ramp: [[.6, '#b5ac9f'], [1, '#6f6860']], fall: 700, r: rnd(.6, 2.2), len: .003, life: rnd(.25, .5) });
            if (t >= UP && !set) {
                set = true;
                now();
                shove(S, { x: S.w / 2, y: at.t + at.h }, { push: 12, far: 330 });
                const n = seen(app, AC);
                press(S, n, 1);
                warm(S, n);
            }
            if (t >= HIT && !hit) {
                hit = true;
                for (let i = 0; i < 26; i++)
                    S.crumb(hx, hy, rnd(-230, 40), rnd(-190, 60), { ramp: [[.6, '#d8cfc0'], [1, '#6f6860']], r: rnd(.5, 1.9), len: .004, life: rnd(.25, .5) });
                shove(S, { x: hx, y: hy }, { push: 5, far: 120 });
            }
            return t < END;
        };
    },
    'cover-three'(b) {
        const { S, app, at, now } = b, g = S.g, SHUT = 360, SHOT = 600, HIT = 680, OFF = 1060, END = 1420, gap = at.w * .2, W = (at.w - gap) / 2 + 12, H = at.h + 6, cx = at.l + at.w * .62;
        const wl = cx - gap / 2 - at.l + 12, wr = at.l + at.w + 12 - cx - gap / 2, L = masonry(wl, H, 56), R = masonry(wr, H, 56), hx = at.l + at.w * .3, hy = at.t + at.h * .36;
        let set = false, hit = false;
        return (t) => {
            const q = inn(part(t, 0, SHUT), 1.9), off = inn(part(t, OFF, END - 30), 1.9), k = 1 - q + off, bump = t > SHUT ? Math.exp(-(t - SHUT) / 60) * Math.sin((t - SHUT) / 14) * 6 : 0;
            const xl = at.l - 12 - k * (wl + 30) - bump, xr = cx + gap / 2 + k * (wr + 30) + bump;
            g.save();
            g.beginPath();
            g.rect(0, at.t, S.w, at.h);
            g.clip();
            g.shadowColor = 'rgba(5, 4, 8, .85)';
            g.shadowBlur = 24;
            g.drawImage(L, xl, at.t - 3, wl, H);
            g.drawImage(R, xr, at.t - 3, wr, H);
            g.shadowColor = 'transparent';
            for (const [x, s] of [[xl + wl, -1], [xr, 1]]) {
                const c = g.createLinearGradient(x, 0, x + s * 15, 0);
                c.addColorStop(0, 'rgba(18, 13, 21, .8)');
                c.addColorStop(1, 'rgba(18, 13, 21, 0)');
                g.fillStyle = c;
                g.fillRect(Math.min(x, x + s * 15), at.t, 15, at.h);
            }
            if (hit) {
                const s = t - HIT;
                arrow(g, hx + 5 + (xl - (at.l - 12)), hy, .22, 120, Math.exp(-s / 130) * Math.sin(s / 13) * 13, true);
            }
            g.restore();
            if (t > SHOT && !hit) {
                const f = part(t, SHOT, HIT);
                arrow(g, mix(-140, hx + 5, f), mix(hy - 58, hy, f), .22, 120);
            }
            if (t >= SHUT && !set) {
                set = true;
                now();
                shove(S, { x: cx, y: at.y }, { push: 13, far: 360 });
                const n = seen(app, AC);
                press(S, n, 1.4);
                warm(S, n);
                for (let i = 0; i < 60; i++)
                    S.crumb(cx + (Math.random() < .5 ? -1 : 1) * gap / 2, at.t + rnd(0, at.h), rnd(-90, 90), rnd(-80, 60), { ramp: [[.6, '#d8cfc0'], [1, '#6f6860']], fall: 800, r: rnd(.5, 2), len: .003, life: rnd(.3, .6) });
            }
            if (t >= HIT && !hit) {
                hit = true;
                for (let i = 0; i < 26; i++)
                    S.crumb(hx, hy, rnd(-230, 40), rnd(-190, 60), { ramp: [[.6, '#d8cfc0'], [1, '#6f6860']], r: rnd(.5, 1.9), len: .004, life: rnd(.25, .5) });
            }
            return t < END && W > 0;
        };
    },
    coverOff(b) {
        const { S, app, at, now } = b, g = S.g, H = at.h * .5, IN = 170, GO = 300, END = 1250, wall = masonry(at.w + 24, H + 20, 44), top = at.t + at.h - H;
        const bits = [];
        for (let y = 0, n = 0; y < H; y += 44, n++)
            for (let x = n % 2 ? -36 : 0; x < at.w + 24; x += 72)
                bits.push({ x, y, w: 72, h: 44, go: GO + (y / H) * 260 + Math.abs(x - at.w * .6) * .35 + rnd(0, 60), vx: rnd(-60, 60) + (x < at.w * .6 ? -40 : 40), a: rnd(-2.4, 2.4) });
        let off = false;
        return (t) => {
            const up = out(part(t, 0, IN), 2), sag = part(t, IN, GO) * 5;
            g.save();
            g.beginPath();
            g.rect(0, 0, S.w, at.t + at.h + 40);
            g.clip();
            for (const s of bits) {
                const f = Math.max(0, t - s.go) / 1000, x = at.l - 12 + s.x + s.vx * f, y = top + s.y + (1 - up) * H + sag * Math.sin(s.x) + 1500 * f * f;
                if (y > S.h || f > .8)
                    continue;
                const sx = Math.max(0, s.x), cut = sx - s.x;
                g.save();
                g.translate(x + s.w / 2, y + s.h / 2);
                g.rotate(s.a * f);
                g.beginPath();
                g.roundRect(-s.w / 2 + cut, -s.h / 2, s.w - cut, s.h, f ? 6 : 0);
                g.clip();
                g.drawImage(wall, sx * 2, s.y * 2, (s.w - cut) * 2, s.h * 2, -s.w / 2 + cut, -s.h / 2, s.w - cut, s.h);
                g.restore();
            }
            g.restore();
            if (t > GO && t < GO + 420)
                for (let i = 0; i < 4; i++)
                    S.crumb(at.l + rnd(0, at.w), at.t + at.h - rnd(0, H * (1 - part(t, GO, GO + 420))), rnd(-90, 90), rnd(-90, 20), { ramp: [[.6, '#b5ac9f'], [1, '#6f6860']], fall: 500, r: rnd(.6, 2.4), len: .003, life: rnd(.3, .6) });
            if (t >= GO + 60 && !off) {
                off = true;
                now();
                const n = seen(app, AC);
                S.move(n, [{ transform: 'none' }, { transform: 'rotate(-8deg) translateY(4px)', offset: .3 }, { transform: 'rotate(4deg)', offset: .65 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
                warm(S, n);
            }
            return t < END;
        };
    },
    ready(b) {
        const { S, app, at, now } = b, g = S.g, btn = seen(app, '.ft-basic'), p = btn ? S.at(btn) : { x: 60, y: 100 }, UP = 240, FULL = 620, GO = 980, IN = 1200, END = 1540, c = { x: at.l + at.w * .56, y: at.t + at.h * .5 }, R = 150;
        let hit = false;
        return (t) => {
            const up = out(part(t, 0, UP), 2), pull = out(part(t, UP, FULL), 1.6), go = part(t, GO, IN), hum = pull * Math.sin(t / 8) * 1.6;
            if (go < 1) {
                const k = mix(1, .1, inn(go, 1.6));
                bow(g, mix(c.x, p.x, both(go)) + hum, mix(mix(at.t + at.h + R, c.y, up), p.y, inn(go, 1.4)) + Math.cos(t / 9) * pull, R * k, pull, true);
            }
            if (t >= IN && !hit) {
                hit = true;
                now();
                const n = seen(app, '.ft-basic');
                S.move(n, [{ transform: 'none' }, { transform: 'translateX(-7px) scale(.95, 1.03)', offset: .2 }, { transform: 'translateX(-5px) scale(.97, 1.02)', offset: .6 }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
                warm(S, n);
                shove(S, p, { push: 5, far: 110, skip: (x) => x === n });
            }
            return t < END;
        };
    },
    readyGo(b) {
        const { S, app, pane, at, now } = b, g = S.g, btn = seen(app, '.ft-basic'), p = btn ? S.at(btn) : { x: 60, y: 100, w: 110, h: 44 }, OUT = 260, SNAP = 380, END = 1050, c = { x: at.l + at.w * .56, y: at.t + at.h * .5 }, R = 150;
        let shot = false;
        const glow = Array.from({ length: 30 }, () => ({ x: rnd(-.45, .45) * p.w, y: rnd(-.35, .35) * p.h, at: rnd(40, 140), b: rnd(-24, 46), l: rnd(7, 18), w: rnd(1, 2.6) }));
        S.when(60, now);
        S.when(40, () => press(S, seen(app, '.ft-basic'), -.6));
        return (t) => {
            const o = out(part(t, 0, OUT), 2), off = inn(part(t, 640, 900), 2), s = t - SNAP, k = mix(.1, 1, o);
            if (t < SNAP)
                for (const z of glow) {
                    const q = inn(part(t, z.at, z.at + 230), 1.6);
                    if (q <= 0 || q >= 1)
                        continue;
                    const x = mix(p.x + z.x, c.x - R * .3, q), y = mix(p.y + z.y, c.y, q) - Math.sin(q * Math.PI) * z.b, n = Math.atan2(c.y - p.y, c.x - p.x);
                    g.strokeStyle = `rgba(255, ${170 + 50 * q}, ${84 + 90 * q}, ${.9 * Math.sin(q * Math.PI) ** .5})`;
                    g.lineWidth = z.w;
                    g.lineCap = 'round';
                    g.beginPath();
                    g.moveTo(x - Math.cos(n) * z.l, y - Math.sin(n) * z.l);
                    g.lineTo(x, y);
                    g.stroke();
                }
            if (off < 1)
                bow(g, mix(p.x, c.x, o) + (shot ? Math.exp(-s / 90) * Math.sin(s / 16) * 9 : Math.sin(t / 8) * 1.6), mix(p.y, c.y, both(part(t, 0, OUT))) + off * (at.h * .5 + R), R * k, shot ? 0 : 1, !shot, shot ? Math.exp(-s / 120) * Math.sin(s / 7) * 26 : 0);
            if (t >= SNAP && !shot) {
                shot = true;
                S.move(pane, [{ transform: 'none' }, { transform: 'translateX(-13px) rotate(-.8deg)', offset: .14 }, { transform: 'translateX(4px) rotate(.2deg)', offset: .45 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
                shove(S, c, { push: 8, far: 280, ms: 280 });
            }
            if (shot && s < 260) {
                const x = c.x + R * .4 + s * 3.4;
                for (const [w, a] of [[9, .12], [2.4, .5]]) {
                    const l = g.createLinearGradient(x - 260, 0, x, 0);
                    l.addColorStop(0, 'rgba(255, 248, 230, 0)');
                    l.addColorStop(1, `rgba(255, 248, 230, ${a * (1 - s / 260)})`);
                    g.fillStyle = l;
                    g.fillRect(x - 260, c.y - w / 2, 260, w);
                }
                S.light(x - 20, c.y, 70, .6 * (1 - s / 260), '255, 196, 110');
                arrow(g, x, c.y, 0, 176);
            }
            return t < END;
        };
    },
};
const mine = (s) => { var _a; return new Set((((_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.act) || []).filter((x) => x.src === 'basic').map((x) => x.id)); };
export const basic = {
    id: 'basic',
    when: ({ a, b, cmds }) => {
        var _a, _b, _c, _d;
        if ((((_b = (_a = a.hero.state) === null || _a === void 0 ? void 0 : _a.form) === null || _b === void 0 ? void 0 : _b.id) || '') !== (((_d = (_c = b.hero.state) === null || _c === void 0 ? void 0 : _c.form) === null || _d === void 0 ? void 0 : _d.id) || ''))
            return null;
        if (cmds.some((c) => c.t === 'ready.go'))
            return { id: 'readyGo' };
        const was = mine(a), now = mine(b), on = [...now].find((x) => !was.has(x) && PLAY[(x)]);
        if (on)
            return { id: on };
        const used = cmds.find((c) => c.t === 'use' && !c.off && ['dodge', 'dash', 'disengage', 'help'].includes(c.act));
        if (used)
            return { id: used.act };
        return [...was].some((x) => /^cover/.test((x))) && ![...now].some((x) => /^cover/.test((x))) && cmds.some((c) => c.t === 'act.end') ? { id: 'coverOff' } : null;
    },
    pre: ({ app }) => oldParts(app, HOLD),
    post: ({ app }, { id }, was) => {
        const h = holdParts(app, was, HOLD);
        return { drop: h.drop, go: () => {
                const pane = (app.querySelector('.sheet-pane')), S = stage(app, { end: h.drop });
                const news = h.list.some((x) => x.n.classList.contains('ft-now')), now = () => { h.drop(); if (!news)
                    return; const n = seen(app, '.ft-now'); press(S, n, .5); warm(S, n); };
                S.run(PLAY[id]({ S, app, pane, at: S.at(pane), now }));
            } };
    },
};
