// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/panel-own.js
import { part, mix, inn, out, both, rnd, RAMP, press, warm, shove, tiles } from './kit.js';
import { twin, jolt } from './panel.js';
import { world, start, field } from './holds/world.js';
import { WAYS } from './ways.js';
import { PART_WAYS } from './parts/index.js';
const near = ({ S, host, tile, p }, far = 120) => ([...host.querySelectorAll('.ft-card')]).filter((n) => n !== tile && n.getClientRects().length).map((n) => ({ n, q: S.at(n) })).map((x) => ({ ...x, d: Math.hypot(x.q.x - p.x, x.q.y - p.y) })).filter((x) => x.d < far + p.w / 2);
const tilePath = (g, p, r = 9) => { g.beginPath(); g.roundRect(p.l, p.t, p.w, p.h, r); };
const edge = (p, q) => { let d = (((q % 1) + 1) % 1) * 2 * (p.w + p.h); if (d < p.w)
    return [p.l + d, p.t]; d -= p.w; if (d < p.h)
    return [p.l + p.w, p.t + d]; d -= p.h; if (d < p.w)
    return [p.l + p.w - d, p.t + p.h]; return [p.l, p.t + p.h - (d - p.w)]; };
export const scene = ({ S, host, tile, c, opts }, make, ms) => {
    var _a;
    const own = host.matches('.sheet-pane'), body = tile.closest('.mg2-body, .side-body'), cards = own ? tiles(S.app) : ([...host.querySelectorAll('.ft-card')]).filter((x) => x.getClientRects().length);
    const w = world(S, { view: own ? field(S, tile) : S.at(host), page: body && S.at(body), els: cards, from: tile, me: tile, c });
    w.opts = opts;
    const play = make(w), end = (_a = play.end) !== null && _a !== void 0 ? _a : (ms || play.ms);
    start(w, play, S.now);
    return (t) => t < end;
};
export const OWN = {
    any: { go({ S, g, tile, p, c }) {
            warm(S, tile);
            return (t) => {
                const q = out(part(t, 0, 430), 1.6), x = mix(c.x, p.l + p.w, q);
                g.save();
                tilePath(g, p);
                g.clip();
                const l = g.createLinearGradient(x - 60, 0, x, 0);
                l.addColorStop(0, 'rgba(246, 220, 163, 0)');
                l.addColorStop(1, `rgba(255, 238, 200, ${.42 * (1 - q)})`);
                g.fillStyle = l;
                g.fillRect(x - 60, p.t, 60, p.h);
                g.restore();
                return t < 430;
            };
        } },
    rage: { still: true, go(a) {
            const { S, g, host, tile, p } = a, BEAT = [0, 230, 450], POW = [.6, .85, 1.25], v = S.at(host), all = host.matches('.sheet-pane') ? tiles(S.app) : near(a, 900).map((x) => x.n);
            let n = 0;
            return (t) => {
                while (n < 3 && t >= BEAT[n]) {
                    const k = POW[n++];
                    S.move(tile, [{ transform: 'none', filter: 'none' }, { transform: `scale(${1 + .07 * k}, ${1 + .13 * k})`, filter: 'saturate(1.8)', offset: .25 }, { transform: `scale(${1 - .025 * k})`, offset: .6 }, { transform: 'none', filter: 'none' }], { duration: 230, easing: 'ease-out' });
                    shove(S, p, { push: 11 * k, far: 130 + 190 * k, ms: 250, speed: 4.2, skip: (x) => x === tile, list: all });
                    for (let i = 0; i < 8 + n * 7; i++) {
                        const f = rnd(0, 6.28), s = rnd(90, 330) * k;
                        S.crumb(p.x + Math.cos(f) * p.w * .45, p.y + Math.sin(f) * p.h * .45, Math.cos(f) * s, Math.sin(f) * s, { ramp: RAMP.blood, r: rnd(.6, 1.7) });
                    }
                }
                const o = out(part(t, 0, 90)), z = both(part(t, 430, 760));
                g.save();
                tilePath(g, p);
                g.clip();
                for (let i = 0; i < 3; i++) {
                    const x = p.l + p.w * (.38 + i * .17), A = z * .5, B = mix(0, 1, o) - z * .5;
                    if (B <= A)
                        continue;
                    const pt = (f) => [x + (.5 - f) * 34, p.t - 4 + f * (p.h + 8)], w = 5.2 * (1 - z);
                    const [x0, y0] = pt(A), [x1, y1] = pt(B), [xm, ym] = pt((A + B) / 2);
                    g.beginPath();
                    g.moveTo(x0, y0);
                    g.quadraticCurveTo(xm - w, ym, x1, y1);
                    g.quadraticCurveTo(xm + w, ym, x0, y0);
                    g.fillStyle = '#2a0c10';
                    g.fill();
                    g.strokeStyle = '#ff5348';
                    g.lineWidth = 1.6;
                    g.stroke();
                }
                g.restore();
                const heat = Math.max(...BEAT.map((b, i) => (t >= b ? POW[i] * Math.exp(-(t - b) / (i === 2 ? 380 : 190)) : 0)));
                if (heat > .02) {
                    const e = 16 + 16 * heat, r0 = v.l + v.w, b0 = v.t + v.h;
                    g.save();
                    g.beginPath();
                    g.roundRect(v.l, v.t, v.w, v.h, 18);
                    g.clip();
                    for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [[v.l, 0, v.l + e, 0, v.l, v.t, e, v.h], [r0, 0, r0 - e, 0, r0 - e, v.t, e, v.h], [0, v.t, 0, v.t + e, v.l, v.t, v.w, e], [0, b0, 0, b0 - e, v.l, b0 - e, v.w, e]]) {
                        const l = g.createLinearGradient(x0, y0, x1, y1);
                        l.addColorStop(0, `rgba(226, 48, 38, ${Math.min(.5, .4 * heat)})`);
                        l.addColorStop(1, 'rgba(226, 48, 38, 0)');
                        g.fillStyle = l;
                        g.fillRect(rx, ry, rw, rh);
                    }
                    g.restore();
                }
                return t < 960 || heat > .02;
            };
        } },
    'patient-defense': { go({ S, g, tile, p, c, ramp }) {
            const q0 = 1 - (p.h / 2) / (2 * (p.w + p.h)), RUN = 480;
            let shut = false;
            return (t) => {
                const q = both(part(t, 0, RUN)), z = part(t, RUN, RUN + 240);
                for (const s of [1, -1]) {
                    g.beginPath();
                    for (let i = 0; i <= 40; i++) {
                        const [x, y] = edge(p, q0 + s * q * .5 * i / 40);
                        if (i)
                            g.lineTo(x, y);
                        else
                            g.moveTo(x, y);
                    }
                    g.strokeStyle = ramp[1][1];
                    g.lineWidth = mix(3.4, 1, z);
                    g.globalAlpha = 1 - z;
                    g.stroke();
                    const [x, y] = edge(p, q0 + s * q * .5);
                    if (q < 1)
                        S.light(x, y, 16, .8, '214, 246, 255');
                }
                g.globalAlpha = 1;
                if (!shut && t >= RUN) {
                    shut = true;
                    S.move(tile, [{ transform: 'scale(.955, .9)' }, { transform: 'scale(1.01, 1.02)', offset: .55 }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });
                    const [x, y] = edge(p, q0 + .5);
                    for (let i = 0; i < 10; i++) {
                        const f = rnd(-1.6, 1.6), v = rnd(40, 150);
                        S.crumb(x, y, Math.cos(f) * v, Math.sin(f) * v, { ramp, r: rnd(.4, 1.1), life: rnd(.2, .4) });
                    }
                }
                return t < RUN + 240;
            };
        } },
    'visage-of-the-astral-self': { still: true, go({ S, g, tile, p }) {
            S.move(tile, [{ transform: 'scaleY(.12)', filter: 'brightness(1.6)' }, { transform: 'scaleY(.12)', offset: .14 }, { transform: 'scaleY(1.12)', offset: .42 }, { transform: 'scaleY(1)', offset: .55 }, { transform: 'scaleY(.2)', offset: .68 }, { transform: 'scaleY(1.03)', offset: .85 }, { transform: 'none', filter: 'none' }], { duration: 640, easing: 'ease-in-out' });
            return (t) => {
                const o = part(t, 0, 90) * (1 - part(t, 150, 330));
                if (o > 0) {
                    const l = g.createLinearGradient(p.l, 0, p.l + p.w, 0);
                    l.addColorStop(0, 'rgba(190, 232, 255, 0)');
                    l.addColorStop(.5, `rgba(236, 250, 255, ${o})`);
                    l.addColorStop(1, 'rgba(190, 232, 255, 0)');
                    g.fillStyle = l;
                    g.beginPath();
                    g.ellipse(p.x, p.y, p.w * .52, 3 + 7 * part(t, 90, 330), 0, 0, 6.29);
                    g.fill();
                }
                return t < 640;
            };
        } },
    countercharm: { still: true, go(a) {
            const { S, g, tile, p } = a, shake = (n, k, delay) => S.move(n, Array.from({ length: 13 }, (_, i) => ({ transform: `translateY(${((i % 2 ? 1 : -1) * k * (1 - i / 12)).toFixed(2)}px)` })), { duration: 520, delay, easing: 'linear' });
            shake(tile, 3, 0);
            for (const { n, d } of near(a, 170))
                shake(n, 2.6 * Math.exp(-(d - 60) / 90), d * .9);
            return (t) => {
                const k = Math.exp(-t / 190);
                for (let i = 0; i < 4; i++) {
                    const y = p.t + p.h * (.2 + i * .2);
                    g.beginPath();
                    for (let x = 0; x <= 40; x++) {
                        const f = x / 40;
                        g.lineTo(p.l + f * p.w, y + Math.sin(f * Math.PI) * Math.sin(t / (9 + i * 2.2)) * 8 * k);
                    }
                    g.strokeStyle = '#ffe9b8';
                    g.globalAlpha = Math.min(1, k * 1.2);
                    g.lineWidth = 1.3;
                    g.stroke();
                }
                g.globalAlpha = 1;
                return t < 620;
            };
        } },
    'bolstering-magic': { go(a) {
            const { S, g, c } = a, list = near(a, 150).slice(0, 7).map((x, i) => ({ ...x, go: i * 45, hit: false }));
            return (t) => {
                let any = false;
                for (const x of list) {
                    const q = part(t, x.go, x.go + 330), e = both(q);
                    if (q < 1)
                        any = true;
                    if (q > 0 && q < 1) {
                        const X = mix(c.x, x.q.x, e), Y = mix(c.y, x.q.y, e) - Math.sin(q * Math.PI) * 24;
                        S.light(X, Y, 15, .7);
                        g.fillStyle = '#fff3cf';
                        g.beginPath();
                        g.arc(X, Y, 2.6, 0, 6.29);
                        g.fill();
                        S.crumb(X, Y, rnd(-15, 15), rnd(-15, 15), { fall: 60, r: rnd(.3, .7), life: .25 });
                    }
                    if (q >= 1 && !x.hit) {
                        x.hit = true;
                        warm(S, x.n);
                        press(S, x.n, .3);
                    }
                }
                return any || t < 800;
            };
        } },
    'whispers-of-the-dead': { go({ S, g, host, tile, c }) {
            const v = S.at(host), w = Array.from({ length: 6 }, (_, i) => ({ x: v.l + v.w * (.1 + i * .16), go: i * 55, s: rnd(0, 6) }));
            let hit = false;
            return (t) => {
                for (const o of w) {
                    const h = both(part(t, o.go, o.go + 420)), tail = both(part(t, o.go + 170, o.go + 560));
                    if (h <= 0 || tail >= 1)
                        continue;
                    for (const [lw, al] of [[5, .16], [1.7, .75]]) {
                        g.beginPath();
                        for (let i = 0; i <= 22; i++) {
                            const f = mix(tail, h, i / 22), x = mix(o.x, c.x, f ** 1.3) + Math.sin(f * 8 + o.s + t / 130) * 13 * (1 - f), y = mix(Math.min(v.t + v.h, c.y + 170), c.y, f);
                            if (i)
                                g.lineTo(x, y);
                            else
                                g.moveTo(x, y);
                        }
                        g.strokeStyle = '#d6e6dc';
                        g.lineWidth = lw;
                        g.globalAlpha = al;
                        g.stroke();
                    }
                }
                g.globalAlpha = 1;
                if (!hit && t > 760) {
                    hit = true;
                    warm(S, tile);
                    press(S, tile, .4);
                }
                return t < 860;
            };
        } },
    potion: { still: true, go({ S, g, tile, p }) {
            const b = Array.from({ length: 9 }, () => ({ x: rnd(.08, .92), go: rnd(80, 420), r: rnd(1, 2.4) }));
            S.move(tile, [{ transform: 'none' }, { transform: 'rotate(-1.6deg)', offset: .3 }, { transform: 'rotate(1.2deg)', offset: .55 }, { transform: 'none' }], { duration: 640, easing: 'ease-in-out' });
            return (t) => {
                const up = out(part(t, 0, 360), 1.8), sink = inn(part(t, 480, 860), 1.4), y = p.t + p.h * (1 - up), A = .62 * (1 - sink);
                g.save();
                tilePath(g, p);
                g.clip();
                g.beginPath();
                g.moveTo(p.l, p.t + p.h);
                for (let i = 0; i <= 24; i++)
                    g.lineTo(p.l + p.w * i / 24, mix(y, p.t + p.h, sink) + Math.sin(i / 3 + t / 70) * 4 * (1 - part(t, 200, 700)));
                g.lineTo(p.l + p.w, p.t + p.h);
                g.closePath();
                g.fillStyle = `rgba(226, 92, 74, ${A})`;
                g.fill();
                g.strokeStyle = `rgba(255, 214, 190, ${A})`;
                g.lineWidth = 1.6;
                g.stroke();
                for (const o of b) {
                    const q = part(t, o.go, o.go + 260);
                    if (q > 0 && q < 1) {
                        g.globalAlpha = 1 - q;
                        g.beginPath();
                        g.arc(p.l + p.w * o.x, mix(p.t + p.h, y, q), o.r, 0, 6.29);
                        g.strokeStyle = '#ffe4d6';
                        g.lineWidth = 1;
                        g.stroke();
                        g.globalAlpha = 1;
                    }
                }
                g.restore();
                return t < 860;
            };
        } },
    'tides-of-chaos': { still: true, go(a) {
            const { S, g, host, tile, p, c } = a, COL = ['#3ddc97', '#ff7ac8', '#7ad0ff', '#ffc95e'], s = COL.map(() => rnd(0, 6.28)), v = S.at(host), WIND = 200, SPEED = .78, FAR = Math.min(430, Math.max(v.w * .62, v.h * .42)), PEAK = WIND + FAR / SPEED, END = PEAK + 330, all = host.matches('.sheet-pane') ? tiles(S.app).filter((n) => n !== tile).map((n) => { const q = S.at(n); return { n, q, d: Math.hypot(q.x - p.x, q.y - p.y) }; }) : near(a, 900);
            S.move(tile, [{ transform: 'none' }, { transform: 'rotate(-7deg) scale(.9)', offset: .56, easing: 'cubic-bezier(.6, 0, 1, .6)' }, { transform: 'rotate(5deg) scale(1.06)', offset: .74 }, { transform: 'none' }], { duration: WIND + 160, easing: 'ease-in' });
            for (const { n, q, d } of all) {
                if (d > FAR + 40)
                    continue;
                const k = Math.max(.4, 1 - d / 900), r = rnd(2.5, 6) * (Math.random() < .5 ? -1 : 1) * Math.min(1, 150 / q.w) * k;
                S.move(n, [{ transform: 'none' }, { transform: `translate(${(rnd(-6, 6) * k).toFixed(1)}px, ${-13 * k}px) rotate(${r}deg)`, offset: .28 }, { transform: `translateY(${7 * k}px) rotate(${-r * .6}deg)`, offset: .6 }, { transform: 'none' }], { duration: 520, delay: WIND + d / SPEED - 40, easing: 'ease-in-out' });
            }
            let got = false;
            return (t) => {
                const z = both(part(t, PEAK - 60, END)), R = Math.max(0, Math.min(FAR, (t - WIND) * SPEED)) * (1 - z), x0 = mix(p.x, c.x, z), y0 = mix(p.y, c.y, z);
                if (t > WIND && t < END) {
                    if (R > 20) {
                        const b = g.createConicGradient(t / 300, x0, y0);
                        [...COL, COL[0]].forEach((x, i) => b.addColorStop(i / COL.length, x));
                        g.strokeStyle = b;
                        g.globalAlpha = .13 * (1 - z);
                        for (const w of [64, 34]) {
                            g.lineWidth = w;
                            g.beginPath();
                            g.arc(x0, y0, Math.max(1, R - w / 2 - 6), 0, 6.29);
                            g.stroke();
                        }
                    }
                    COL.forEach((col, j) => { g.beginPath(); for (let i = 0; i <= 90; i++) {
                        const f = i / 90 * 6.283, r = Math.max(1, R - j * 9 * (1 - z) + (Math.sin(f * 5 + s[j] + t / 90) * 12 + Math.sin(f * 11 - s[(j + 2) % 4] - t / 60) * 7) * Math.min(1, R / 90)), x = x0 + Math.cos(f + z * 3) * r, y = y0 + Math.sin(f + z * 3) * r;
                        if (i)
                            g.lineTo(x, y);
                        else
                            g.moveTo(x, y);
                    } g.closePath(); g.strokeStyle = col; for (const [w, al] of [[9, .16], [2.6 - j * .3, .9]]) {
                        g.lineWidth = w;
                        g.globalAlpha = al * (1 - z ** 4) * (1 - j * .12);
                        g.stroke();
                    } });
                    g.globalAlpha = 1;
                    if (Math.random() < .6 && z < .5) {
                        const f = rnd(0, 6.28);
                        S.crumb(x0 + Math.cos(f) * R, y0 + Math.sin(f) * R, Math.cos(f) * 90, Math.sin(f) * 90, { ramp: [[1, COL[(Math.random() * 4) | 0]]], fall: 120, r: rnd(.7, 1.7), life: rnd(.25, .5) });
                    }
                }
                if (!got && t >= END - 40) {
                    got = true;
                    press(S, tile, .6);
                    warm(S, tile);
                    for (let i = 0; i < 20; i++) {
                        const f = rnd(0, 6.28), u = rnd(50, 200);
                        S.crumb(c.x, c.y, Math.cos(f) * u, Math.sin(f) * u, { ramp: [[1, COL[i % 4]]], r: rnd(.6, 1.4), life: rnd(.25, .5) });
                    }
                }
                return t < END + 260;
            };
        } },
    shield: { still: true, go({ S, g, host, tile, p }) {
            const HIT = 300, n = 6;
            let hit = false;
            return (t) => {
                const up = out(part(t, 0, 150), 2.4), z = inn(part(t, 430, 700)), wob = t > HIT ? Math.exp(-(t - HIT) / 80) * Math.sin((t - HIT) / 16) * 5 : 0;
                const o = { l: p.l - 7 + wob, t: p.t - 7, w: p.w + 14, h: p.h + 14, x: p.x, y: p.y }, i = 7 * z;
                g.save();
                g.translate(p.x, p.y);
                g.scale(1, up);
                g.translate(-p.x, -p.y);
                g.beginPath();
                g.roundRect(o.l + i, o.t + i, o.w - 2 * i, o.h - 2 * i, 13 - 3 * z);
                g.fillStyle = `rgba(120, 190, 255, ${.2 * (1 - z)})`;
                g.fill();
                g.strokeStyle = `rgba(190, 228, 255, ${.95 * (1 - z)})`;
                g.lineWidth = 2;
                g.stroke();
                g.restore();
                const X = p.l + p.w + 5, Y = p.t + p.h * .3;
                if (t > 150 && t < HIT) {
                    const q = inn(part(t, 150, HIT), 1.3), x = mix(X + 120, X, q), y = mix(Y - 52, Y, q);
                    g.strokeStyle = '#ffe1c0';
                    g.lineWidth = 2.4;
                    g.lineCap = 'round';
                    g.beginPath();
                    g.moveTo(x + 24, y - 10.4);
                    g.lineTo(x, y);
                    g.stroke();
                }
                if (!hit && t >= HIT) {
                    hit = true;
                    S.move(tile, [{ transform: 'none' }, { transform: 'translateX(-3px)', offset: .3 }, { transform: 'none' }], { duration: 200 });
                    for (let k = 0; k < n * 4; k++) {
                        const f = rnd(-1.5, 1.2), v = rnd(60, 260);
                        S.crumb(X, Y, Math.cos(f) * v, Math.sin(f) * v, { ramp: k % 3 ? RAMP.ice : RAMP.steel, r: rnd(.4, 1.3), life: rnd(.2, .45) });
                    }
                }
                return t < 700;
            };
        } },
    'mage-armor': { go({ S, g, tile, p }) {
            const W = 20, H = 13, rows = Math.ceil(p.h / H) + 1, cols = Math.ceil(p.w / W) + 1;
            let done = false;
            return (t) => {
                const z = part(t, 520, 760);
                g.save();
                tilePath(g, p);
                g.clip();
                for (let r = 0; r < rows; r++)
                    for (let k = 0; k < cols; k++) {
                        const go = r * 70 + Math.abs(k - cols / 2) * 14, q = out(part(t, go, go + 150), 2.2);
                        if (q <= 0)
                            continue;
                        const x = p.l + (k + (r % 2 ? 0 : .5)) * W - W / 2, y = p.t + p.h - r * H + (1 - q) * 12;
                        g.globalAlpha = q * (1 - z) * .85;
                        g.beginPath();
                        g.moveTo(x - W / 2, y - H);
                        g.lineTo(x - W / 2, y - 3);
                        g.quadraticCurveTo(x, y + 9, x + W / 2, y - 3);
                        g.lineTo(x + W / 2, y - H);
                        g.fillStyle = 'rgba(110, 140, 220, .28)';
                        g.fill();
                        g.strokeStyle = '#c3d6ff';
                        g.lineWidth = 1.2;
                        g.stroke();
                    }
                g.restore();
                if (!done && t >= 500) {
                    done = true;
                    S.move(tile, [{ transform: 'scale(.965, .92)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });
                }
                return t < 760;
            };
        } },
    'mirror-image': { still: true, go({ S, tile }) {
            const F = [[-34, -16], [30, -22], [16, 24]];
            F.forEach(([x, y], i) => { const n = F[(i + 1) % 3], m = twin(S, tile); S.move(m, [{ transform: 'none', opacity: .75 }, { transform: `translate(${x}px, ${y}px)`, opacity: .6, offset: .28 }, { transform: `translate(${n[0]}px, ${n[1]}px)`, opacity: .6, offset: .62 }, { transform: 'none', opacity: .7 }], { duration: 760, fill: 'forwards', easing: 'ease-in-out' }); });
            S.move(tile, [{ transform: 'none' }, { transform: 'translate(9px, 6px)', offset: .3 }, { transform: 'translate(-8px, -5px)', offset: .62 }, { transform: 'none' }], { duration: 760, easing: 'ease-in-out' });
            let end = false;
            return (t) => { if (!end && t >= 750) {
                end = true;
                press(S, tile, .5);
                S.layer.querySelectorAll('.live-twin').forEach((n) => n.remove());
            } return t < 940; };
        } },
    light: { go(a) {
            const { S, g, c, tile } = a, list = near(a, 170);
            warm(S, tile);
            return (t) => {
                const k = out(part(t, 0, 200)) * (1 - both(part(t, 520, 860)));
                g.save();
                g.fillStyle = `rgba(10, 7, 14, ${.34 * k})`;
                for (const { q, d } of list) {
                    const f = 13 * k, x = (q.x - c.x) / d * f, y = (q.y - c.y) / d * f;
                    g.beginPath();
                    g.roundRect(q.l + x, q.t + y, q.w, q.h, 9);
                    g.roundRect(q.l, q.t, q.w, q.h, 9);
                    g.fill('evenodd');
                }
                g.restore();
                S.light(c.x, c.y, 190, .5 * k, '255, 240, 200');
                S.light(c.x, c.y, 26, .95 * k, '255, 252, 236');
                return t < 860;
            };
        } },
    sanctuary: { go({ S, g, tile, p }) {
            let shut = false;
            return (t) => {
                const q = both(part(t, 0, 380)), z = part(t, 520, 780), R = p.w * .56, y = p.t + p.h + 3;
                for (const s of [-1, 1])
                    for (const [w, col] of ([[5, 'rgba(18, 13, 21, .5)'], [2.2, '#fff1c9']])) {
                        g.globalAlpha = 1 - z;
                        g.strokeStyle = col;
                        g.lineWidth = w;
                        g.beginPath();
                        g.ellipse(p.x, y, R, p.h + 20, 0, s < 0 ? Math.PI : 0, s < 0 ? Math.PI + q * Math.PI / 2 : -q * Math.PI / 2, s > 0);
                        g.stroke();
                    }
                g.globalAlpha = 1;
                if (!shut && t >= 380) {
                    shut = true;
                    press(S, tile, .4);
                    S.light(p.x, p.t - 17, 50, .8);
                    for (let i = 0; i < 14; i++)
                        S.crumb(p.x, p.t - 17, rnd(-120, 120), rnd(-60, 90), { r: rnd(.4, 1.1), life: rnd(.25, .5), fall: 300 });
                }
                return t < 780;
            };
        } },
    'boots-of-speed-b1': { still: true, go({ S, tile, p }) {
            const w = Math.max(24, p.w * .14), at = [130, 300];
            S.move(tile, [{ transform: 'none' }, { transform: 'scale(.965, 1.05)', offset: .12 }, { transform: 'none', offset: .2 }, { transform: 'scale(.965, 1.05)', offset: .3 }, { transform: 'none', offset: .38 }, { transform: `translateX(${-w * .4}px) skewX(5deg)`, offset: .46, easing: 'cubic-bezier(.6, 0, 1, .5)' }, { transform: `translateX(${w * 1.6}px) skewX(-14deg)`, offset: .62 }, { transform: `translateX(${-w * .16}px)`, offset: .85 }, { transform: 'none' }], { duration: 1000, easing: 'ease-out' });
            let n = 0;
            return (t) => { while (n < 2 && t >= at[n]) {
                n++;
                for (let i = 0; i < 9; i++)
                    S.crumb(p.x, p.t + p.h, rnd(-130, 130), rnd(-140, -20), { ramp: RAMP.steel, r: rnd(.4, 1.1), life: rnd(.18, .36) });
            } if (t > 520 && t < 640)
                for (let i = 0; i < 2; i++)
                    S.crumb(S.at(tile).l, rnd(p.t, p.t + p.h), -rnd(60, 240), 0, { ramp: RAMP.paper, fall: 0, r: .7, life: .24, len: .06 }); return t < 1000; };
        } },
    'misty-step': { still: true, go({ S, g, tile, p }) {
            S.move(tile, [{ opacity: 1, filter: 'none' }, { opacity: 0, filter: 'blur(5px) brightness(1.7)', offset: .34 }, { opacity: 0, filter: 'blur(5px) brightness(1.7)', offset: .52 }, { opacity: 1, filter: 'none' }], { duration: 900, easing: 'ease-in-out' });
            const b = Array.from({ length: 24 }, () => ({ x: rnd(0, 1), y: rnd(0, 1), a: rnd(0, 6.28), r: rnd(12, 26), v: rnd(14, 44) }));
            return (t) => {
                const q = part(t, 60, 400), z = part(t, 460, 860), k = both(q) * (1 - both(z)), s = out(q) * (1 - both(z));
                for (const o of b)
                    S.light(p.l + p.w * o.x + Math.cos(o.a) * o.v * s, p.t + p.h * o.y + Math.sin(o.a) * o.v * .6 * s - 6 * s, o.r * (1 + s * .5), .2 * k, '206, 222, 236');
                return t < 900;
            };
        } },
    'freedom-of-movement': { still: true, go({ S, g, tile, p, host }) {
            const SNAP = [170, 260, 330], r = [.24, .52, .78];
            let n = 0;
            S.move(tile, [{ transform: 'none' }, { transform: 'scale(.93, .96)', offset: .24 }, { transform: 'scale(.95, .97)', offset: .4 }, { transform: 'scale(1.06, 1.1)', offset: .64 }, { transform: 'none' }], { duration: 660, easing: 'ease-out' });
            return (t) => {
                r.forEach((f, i) => {
                    const x = p.l + p.w * f, q = part(t, SNAP[i], SNAP[i] + 280);
                    if (q >= 1)
                        return;
                    const a = Math.min(1, t / 70) * (1 - q ** 2);
                    for (const [w, col] of ([[5.4, 'rgba(18, 13, 21, .6)'], [3, '#b79a6c']])) {
                        g.globalAlpha = a;
                        g.strokeStyle = col;
                        g.lineWidth = w;
                        g.lineCap = 'round';
                        for (const s of [-1, 1]) {
                            g.beginPath();
                            g.moveTo(x + 7 * s + q * 18 * s, p.y + s * (p.h / 2 + 3));
                            g.quadraticCurveTo(x + q * 34 * s, p.y + s * (p.h * .4 + q * 20), x + (q ? q * 30 * s : 0), p.y + s * (q * (p.h * .7 + 26)));
                            g.stroke();
                        }
                    }
                });
                g.globalAlpha = 1;
                while (n < 3 && t >= SNAP[n]) {
                    const x = p.l + p.w * r[n++];
                    for (let i = 0; i < 8; i++)
                        S.crumb(x, p.y, rnd(-130, 130), rnd(-130, 60), { ramp: [[1, '#d8bf92']], r: rnd(.4, 1), life: rnd(.2, .4) });
                    if (n === 3)
                        jolt(S, host, p, tile, 6);
                }
                return t < 680;
            };
        } },
    'step-of-the-wind-dash': { still: true, go({ S, g, tile, p }) {
            S.move(tile, [{ transform: 'none' }, { transform: 'translateX(-9px) skewX(4deg)', offset: .16, easing: 'cubic-bezier(.6, 0, 1, .5)' }, { transform: 'translateX(34px) skewX(-15deg)', offset: .4 }, { transform: 'translateX(28px) skewX(-9deg)', offset: .56 }, { transform: 'translateX(-3px)', offset: .85 }, { transform: 'none' }], { duration: 760, easing: 'ease-out' });
            const l = Array.from({ length: 11 }, () => ({ y: rnd(-.2, 1.2), go: rnd(80, 330), w: rnd(40, 110) }));
            return (t) => { for (const o of l) {
                const q = part(t, o.go, o.go + 260);
                if (q <= 0 || q >= 1)
                    continue;
                const x = p.l - 30 + q * (p.w + 90), y = p.t + p.h * o.y;
                const k = g.createLinearGradient(x - o.w, 0, x, 0);
                k.addColorStop(0, 'rgba(226, 240, 244, 0)');
                k.addColorStop(1, `rgba(226, 240, 244, ${.55 * Math.sin(q * Math.PI)})`);
                g.strokeStyle = k;
                g.lineWidth = 1.4;
                g.beginPath();
                g.moveTo(x - o.w, y);
                g.lineTo(x, y);
                g.stroke();
            } return t < 760; };
        } },
    'turn-undead': { go(a) {
            const { S, g, c } = a, FAR = 230, D = 460;
            for (const { n, q, d } of near(a, FAR)) {
                const k = 16 * Math.exp(-(d - 50) / 130), x = (q.x - c.x) / d * k, y = (q.y - c.y) / d * k;
                S.move(n, [{ transform: 'none' }, { transform: `translate(${x}px, ${y}px)`, offset: .25 }, { transform: `translate(${x * .8}px, ${y * .8}px)`, offset: .5 }, { transform: 'none' }], { duration: 560, delay: d / FAR * D * .8, easing: 'ease-out' });
            }
            return (t) => {
                const q = out(part(t, 0, D), 1.5), r = FAR * q, z = 1 - q;
                if (q < 1) {
                    const l = g.createRadialGradient(c.x, c.y, Math.max(0, r - 46), c.x, c.y, r + 1);
                    l.addColorStop(0, 'rgba(255, 236, 180, 0)');
                    l.addColorStop(.9, `rgba(255, 240, 200, ${.5 * z})`);
                    l.addColorStop(1, `rgba(255, 252, 240, ${.9 * z})`);
                    g.fillStyle = l;
                    g.beginPath();
                    g.arc(c.x, c.y, r + 1, 0, 6.29);
                    g.fill();
                }
                return t < 940;
            };
        } },
    'bardic-inspiration': { go({ S, host, tile, c, ramp }) {
            var _a;
            const v = S.at(host), src = tile.querySelector('.pip'), w = src && twin(S, src);
            if (!w)
                return;
            const q = S.at(src), x = c.x - q.x, y = c.y - q.y, X = v.l - q.x - 30, Y = y - 150;
            (_a = w.querySelector('.pip')) === null || _a === void 0 ? void 0 : _a.classList.remove('is-spent');
            S.move(w, [{ transform: `translate(${x}px, ${y}px) scale(1)` }, { transform: `translate(${x + 26}px, ${y - 34}px) scale(2.4) rotate(120deg)`, offset: .3, easing: 'ease-in' }, { transform: `translate(${mix(x, X, .55)}px, ${mix(y, Y, .72)}px) scale(2.2) rotate(330deg)`, offset: .68 }, { transform: `translate(${X}px, ${Y}px) scale(1.8) rotate(560deg)` }], { duration: 780, fill: 'forwards', easing: 'ease-out' });
            return (t) => { if (t < 760) {
                const p = S.at(w);
                S.crumb(p.x, p.y, rnd(-22, 22), rnd(-10, 30), { ramp, fall: 160, r: rnd(.4, 1), life: rnd(.25, .5) });
            } return t < 780; };
        } },
    mending: { still: true, go({ S, g, tile, p }) {
            const N = 9, pts = Array.from({ length: N }, (_, i) => [p.l + p.w * (.36 + .3 * i / (N - 1)) + (i % 2 ? 7 : -7), p.t - 2 + (p.h + 4) * i / (N - 1)]), END = 560;
            for (const s of [-1, 1]) {
                const w = twin(S, tile), o = S.at(w);
                w.style.clipPath = `polygon(${(s < 0 ? [[-4, -4], ...pts.map(([x, y]) => [x - o.l, y - o.t]), [-4, p.h + 4]] : [[p.w + 4, -4], ...pts.map(([x, y]) => [x - o.l, y - o.t]), [p.w + 4, p.h + 4]]).map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join()})`;
                w.style.transformOrigin = s < 0 ? '30% 0' : '70% 0';
                S.move(w, [{ transform: `translateX(${s * 5}px) rotate(${-s * 3.4}deg)` }, { transform: `translateX(${s * 4}px) rotate(${-s * 3.4}deg)`, offset: .25 }, { transform: 'none' }], { duration: END, fill: 'forwards', easing: 'ease-in' });
            }
            const show = S.hide(tile);
            let done = false;
            return (t) => {
                const q = inn(part(t, 140, END), 1.3), i = Math.min(N - 1.001, q * (N - 1)), k = Math.floor(i), x = mix(pts[k][0], pts[k + 1][0], i - k), y = mix(pts[k][1], pts[k + 1][1], i - k);
                if (t > 140 && t < END) {
                    S.light(x, y, 22, .9, '255, 230, 170');
                    S.crumb(x, y, rnd(-60, 60), rnd(-70, 20), { r: rnd(.3, .8), life: .26 });
                }
                const z = 1 - part(t, END, END + 260);
                if (t > 140) {
                    g.strokeStyle = '#ffe2a6';
                    g.lineWidth = 1.5;
                    g.globalAlpha = z;
                    g.beginPath();
                    pts.slice(0, k + 1).forEach(([a, b], j) => (j ? g.lineTo(a, b) : g.moveTo(a, b)));
                    g.lineTo(x, y);
                    g.stroke();
                    g.globalAlpha = 1;
                }
                if (!done && t >= END) {
                    done = true;
                    show();
                    S.layer.querySelectorAll('.live-twin').forEach((n) => n.remove());
                    press(S, tile, .5);
                }
                return t < END + 260;
            };
        } },
    'telekinetic-movement': { go(a) {
            const { S, g, host, c } = a, x = near(a, 200)[0];
            if (!x)
                return;
            const q = x.q, D = 1000, far = q.x > S.w / 2 ? -1 : 1;
            S.move(x.n, [{ transform: 'none', zIndex: 3 }, { transform: 'translateY(-22px) rotate(-2deg)', offset: .22 }, { transform: `translate(${far * 58}px, -30px) rotate(3deg)`, offset: .48 }, { transform: 'translateY(-24px) rotate(-1.5deg)', offset: .74, easing: 'cubic-bezier(.6, 0, 1, .5)' }, { transform: 'none', zIndex: 3 }], { duration: D, easing: 'ease-in-out' });
            let hit = false;
            return (t) => {
                const r = S.at(x.n), k = part(t, 0, 160) * (1 - part(t, D - 180, D));
                for (let i = 0; i < 3; i++) {
                    g.beginPath();
                    for (let j = 0; j <= 20; j++) {
                        const f = j / 20, w = Math.sin(f * Math.PI) * (i - 1) * 15 + Math.sin(f * 12 + t / 60 + i) * 2.4;
                        g.lineTo(mix(c.x, r.x, f) + w, mix(c.y, r.y, f) + w * .5);
                    }
                    g.strokeStyle = '#d9b8ff';
                    g.lineWidth = 1.5;
                    g.globalAlpha = .75 * k;
                    g.stroke();
                }
                g.globalAlpha = 1;
                if (!hit && t >= D - 10) {
                    hit = true;
                    press(S, x.n, .5);
                    jolt(S, host, q, x.n, 5);
                }
                return t < D + 200;
            };
        } },
    'words-of-terror': { still: true, go(a) {
            const { S, tile } = a, list = near(a, 190);
            S.move(tile, [{ transform: 'none' }, { transform: 'scale(.95)', offset: .2 }, { transform: 'scale(1.06, 1.12)', offset: .42 }, { transform: 'none' }], { duration: 520, easing: 'ease-in-out' });
            for (const { n, q, d } of list) {
                const k = 13 * Math.exp(-(d - 60) / 120), x = (q.x - a.p.x) / d * k, y = (q.y - a.p.y) / d * k;
                S.move(n, [{ transform: 'none', filter: 'none' }, ...Array.from({ length: 11 }, (_, i) => ({ transform: `translate(${x + (i % 2 ? 1.5 : -1.5)}px, ${y}px)`, filter: 'saturate(.35) brightness(.86)', offset: .2 + i * .045 })), { transform: 'none', filter: 'none' }], { duration: 900, delay: 170 + d * .5, easing: 'ease-out' });
            }
            return (t) => t < 1190;
        } },
};
OWN['potion-of-heroism-use'] = OWN['potion-of-flying-use'] = OWN['potion-of-invisibility-use'] = OWN['potion-of-fire-resistance-use'] = OWN.potion;
for (const [id, [make, ms]] of Object.entries({ ...WAYS, ...PART_WAYS }))
    OWN[id] = { still: true, ms, go: (a) => scene(a, make, ms) };
const metaOf = (meta) => (meta ? PART_WAYS[`mm-${meta}`] : null);
export const metaWay = (meta, next) => {
    const x = metaOf(meta);
    if (!x)
        return next;
    const [make, MS] = x;
    return (w) => {
        const b = next ? next(w) : null, add = b ? b.ms : 300;
        w.next = add;
        const a = make(w);
        let on = false;
        return { ms: MS + add, begin: a.begin, step(t, out) { var _a; a.step(t, t - MS - add); if (b && t >= MS) {
                if (!on) {
                    on = true;
                    (_a = b.begin) === null || _a === void 0 ? void 0 : _a.call(b);
                }
                b.step(t - MS, out);
            } } };
    };
};
export const metaOwn = (meta, next) => {
    const x = metaOf(meta);
    if (!x)
        return next;
    const [make, MS] = x, add = next ? next.ms || 900 : 300;
    return { still: true, ms: MS + add, go(a) {
            const run = scene(a, (w) => { w.next = add; return make(w); }, MS + add);
            let more, on = false;
            return (t) => {
                const go = run(t);
                if (t < MS)
                    return true;
                if (!on) {
                    on = true;
                    more = next === null || next === void 0 ? void 0 : next.go({ ...a, p: a.S.at(a.tile) });
                }
                return (more ? more(t - MS) !== false : false) || go;
            };
        } };
};
