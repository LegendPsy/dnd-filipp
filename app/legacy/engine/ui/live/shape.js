// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/shape.js
import { stage, part, mix, inn, both, rnd, RAMP, shove } from './kit.js';
import { shot, cover, place } from './shot.js';
import { ooze, plant } from './shape-soft.js';
import { puff } from '../roll-fx/tex.js';
const bodyOf = (s) => { var _a; return ((_a = s.hero.state) === null || _a === void 0 ? void 0 : _a.form) || null; };
export function matterOf(rules, f) {
    var _a, _b;
    const x = f && ((_b = (_a = rules.creatures) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, f.id)), type = (x === null || x === void 0 ? void 0 : x.type) || '', id = (f === null || f === void 0 ? void 0 : f.id) || '';
    if (/ooze/.test(type))
        return 'ooze';
    if (/plant/.test(type))
        return 'plant';
    if (/construct/.test(type))
        return 'plate';
    if (/undead/.test(type))
        return 'ash';
    if (!/elemental/.test(type))
        return '';
    if (/water|frost|^ice|steam|mud|mist|marid|leviathan|tide|cold/.test(id))
        return 'water';
    if (/fire|magm|flame|salamander|azer|phoenix|ember|smoke|efreeti|cinder|comet|fume/.test(id))
        return 'fire';
    if (/air|dust|storm|wind|breath|invisible|djinn|lightning|galvan/.test(id))
        return 'air';
    return 'earth';
}
const wave = (x, a, b, t) => Math.sin(x / a + t / 170) * b + Math.sin(x / (a * .43) - t / 240) * b * .45;
const seedAt = (w, i) => w.seed[((i % 64) + 64) % 64];
function strip({ g, W }, top, low, fill) {
    g.beginPath();
    for (let x = -8; x <= W + 8; x += 8)
        g.lineTo(x, top(x));
    for (let x = W + 8; x >= -8; x -= 8)
        g.lineTo(x, low(x));
    g.closePath();
    g.fillStyle = fill;
    g.fill();
}
const fade = (g, y0, y1, stops) => { const c = g.createLinearGradient(0, y0, 0, y1); for (const [q, col] of stops)
    c.addColorStop(q, col); return c; };
export const TIDE = {
    fire: {
        from: 'up', ms: 950, thick: 190, push: 5,
        edge: (x, { t }) => wave(x, 26, 9, t * 1.9),
        band(w) {
            const { g, W, k, t } = w, e = (x) => TIDE.fire.edge(x, w);
            strip(w, (x) => e(x) - 9, () => 60, fade(g, -18, 60, [[0, 'rgba(14, 8, 10, .95)'], [.16, '#5a170c'], [.24, '#e8641c'], [.42, 'rgba(255, 170, 60, .7)'], [1, 'rgba(255, 190, 90, 0)']]));
            g.globalCompositeOperation = 'lighter';
            for (let r = 0; r < 4; r++)
                for (let i = 0; i * 40 < W + 60; i++) {
                    const n = i * 5 + r * 13, z = seedAt(w, n), life = (t / (300 + 160 * z) + z) % 1, x = i * 40 - 20 + (r % 2 ? 20 : 0) + Math.sin(t / 90 + n) * 5, y = r * 30 + 30 - life * 62 + e(x) * .6;
                    g.globalAlpha = Math.sin(life * Math.PI) ** .6 * (1 - r * .16);
                    puff(g, 'fire', n, .12 + life * .6, x, y, 40 + 16 * z - r * 3, z * 6 + life);
                }
            g.globalAlpha = 1;
            g.globalCompositeOperation = 'source-over';
        },
        dust: (x, y, S) => S.crumb(x, y, rnd(-40, 40), rnd(-260, -90), { ramp: RAMP.steel, fall: -90, r: rnd(.5, 1.5), life: rnd(.3, .7) }),
    },
    water: {
        from: 'down', ms: 900, thick: 190, push: 10,
        edge: (x, { t }) => wave(x, 58, 15, t),
        band(w) {
            const { g, W, k, t } = w, e = (x) => TIDE.water.edge(x, w);
            strip(w, (x) => e(x) - 10, () => k, fade(g, -16, k, [[0, '#0f3f5e'], [.14, 'rgba(28, 104, 146, .97)'], [.4, 'rgba(58, 148, 188, .8)'], [.75, 'rgba(110, 194, 222, .34)'], [1, 'rgba(150, 220, 240, 0)']]));
            g.lineCap = 'round';
            for (let i = 0; i < 6; i++) {
                g.strokeStyle = `rgba(206, 240, 250, ${.3 - i * .04})`;
                g.lineWidth = 2;
                g.beginPath();
                for (let x = -8; x <= W + 8; x += 10)
                    g.lineTo(x, 22 + i * 23 + wave(x + i * 70, 44, 8, t * 1.3));
                g.stroke();
            }
            g.strokeStyle = 'rgba(238, 252, 255, .95)';
            g.lineWidth = 4;
            g.beginPath();
            for (let x = -8; x <= W + 8; x += 6)
                g.lineTo(x, e(x) - 9);
            g.stroke();
            g.fillStyle = 'rgba(240, 252, 255, .85)';
            for (let i = 0; i * 9 < W; i++) {
                const z = seedAt(w, i * 3), x = i * 9 + Math.sin(t / 130 + i) * 4;
                g.beginPath();
                g.arc(x, e(x) - 6 + z * 15, 1.4 + 3.6 * z, 0, 6.29);
                g.fill();
            }
        },
        dust: (x, y, S) => S.crumb(x, y, rnd(-110, 110), rnd(-120, 190), { ramp: [[.4, '#f2fdff'], [1, '#7cc4e2']], r: rnd(.7, 2.1), life: rnd(.3, .6) }),
    },
    air: {
        from: 'left', ms: 820, thick: 230, push: 11,
        edge: (x, { t }) => wave(x, 70, 20, t * 1.6),
        band(w) {
            const { g, W, k, t } = w;
            strip(w, (x) => TIDE.air.edge(x, w) - 4, () => k, fade(g, -20, k, [[0, 'rgba(226, 236, 242, .15)'], [.1, 'rgba(208, 222, 232, .62)'], [.35, 'rgba(176, 196, 212, .4)'], [1, 'rgba(176, 196, 212, 0)']]));
            g.lineCap = 'round';
            for (let i = 0; i < 26; i++) {
                const z = seedAt(w, i), y = seedAt(w, i + 9) * k * .82 - 12, len = 60 + 130 * z, x = ((i * 91 + t * (.7 + z * .9)) % (W + len * 2)) - len, h = 8 + 20 * seedAt(w, i + 21);
                const c = g.createLinearGradient(x, 0, x + len, 0);
                c.addColorStop(0, 'rgba(240, 248, 252, 0)');
                c.addColorStop(1, `rgba(244, 250, 253, ${.75 - y / k * .5})`);
                g.strokeStyle = c;
                g.lineWidth = 1 + 2 * z;
                g.beginPath();
                g.moveTo(x, y + h);
                g.quadraticCurveTo(x + len * .55, y + h, x + len, y);
                if (z > .55)
                    g.arc(x + len, y + 7, 7, -1.57, 2.6);
                g.stroke();
            }
        },
        dust: (x, y, S) => S.crumb(x, y, rnd(160, 420), rnd(-90, 60), { ramp: RAMP.paper, fall: -20, r: rnd(.6, 1.8), life: rnd(.3, .6), len: .03 }),
    },
    earth: {
        from: 'up', ms: 980, thick: 170, push: 13,
        edge: (x, w) => { const i = Math.floor((x + 26) / 52); return -seedAt(w, i) * 26; },
        band(w) {
            const { g, W } = w;
            strip(w, () => 26, () => 74, '#2f2521');
            for (let r = 3; r >= 0; r--)
                for (let i = -1; i * 52 < W + 60; i++) {
                    const n = i * 3 + r * 17, z = seedAt(w, n), sink = Math.max(0, r - 1.2 + z * .8) / 2.6, x = i * 52 + (r % 2 ? 26 : 0) + (z - .5) * 14 * sink, y = r * 40 - seedAt(w, i) * 26 * (r ? .4 : 1) + 28 + sink * 26, R = (31 + 10 * z) * (1 - sink * .85);
                    if (R < 5)
                        continue;
                    g.beginPath();
                    for (let a = 0; a < 7; a++) {
                        const q = a / 7 * 6.28 + z, d = R * (.82 + .3 * seedAt(w, n + a * 5));
                        g.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d * .84);
                    }
                    g.closePath();
                    g.fillStyle = fade(g, y - R, y + R, [[0, '#b09a80'], [.28, '#857060'], [1, '#43362f']]);
                    g.fill();
                    g.strokeStyle = 'rgba(20, 13, 12, .9)';
                    g.lineWidth = 2.2;
                    g.lineJoin = 'round';
                    g.stroke();
                    g.strokeStyle = 'rgba(240, 222, 190, .4)';
                    g.lineWidth = 1.6;
                    g.beginPath();
                    g.moveTo(x - R * .5, y - R * .52);
                    g.lineTo(x + R * .3, y - R * .6);
                    g.stroke();
                }
            g.globalAlpha = 1;
        },
        dust: (x, y, S) => S.crumb(x, y, rnd(-120, 120), rnd(-260, -40), { ramp: [[.5, '#b79f82'], [1, '#5e4c40']], r: rnd(.9, 2.8), len: .003, life: rnd(.35, .7) }),
    },
    ooze, plant,
    plate: {
        from: 'down', ms: 1050, thick: 230, push: 7,
        edge: () => 0,
        band(w) {
            const { g, W, k } = w, C = Math.max(3, Math.round(W / 92)), cw = W / C, ch = 58, R = Math.floor(w.q * w.H / ch);
            for (let r = R + 1; r > R - Math.ceil(k / ch); r--)
                for (let i = -1; i <= C; i++) {
                    const y = r * ch - w.q * w.H, z = seedAt(w, r * 5 + i), age = part(-y - ch * (z * .5), -ch * .9, ch * .7), gone = part(-y, k * .55, k * .95);
                    if (age <= 0 || gone >= 1)
                        continue;
                    const x = i * cw + (r % 2 ? cw / 2 : 0), s = Math.max(.05, Math.cos((1 - inn(age, 2)) * 1.5)) * (1 - gone);
                    g.save();
                    g.translate(x, -y - ch);
                    g.scale(1, s);
                    g.beginPath();
                    g.roundRect(1, 1, cw - 2, ch - 2, 5);
                    g.fillStyle = fade(g, 0, ch, [[0, '#c9a878'], [.12, '#96764f'], [.55, '#6d5540'], [1, '#3f3129']]);
                    g.fill();
                    g.strokeStyle = 'rgba(18, 12, 12, .95)';
                    g.lineWidth = 2.4;
                    g.stroke();
                    g.strokeStyle = 'rgba(255, 236, 196, .4)';
                    g.lineWidth = 1.2;
                    g.beginPath();
                    g.moveTo(7, 4.5);
                    g.lineTo(cw - 7, 4.5);
                    g.stroke();
                    for (const [a, b] of [[9, 11], [cw - 9, 11], [9, ch - 11], [cw - 9, ch - 11]]) {
                        g.fillStyle = 'rgba(20, 13, 12, .8)';
                        g.beginPath();
                        g.arc(a, b + 1, 4, 0, 6.29);
                        g.fill();
                        g.fillStyle = '#d9bd8c';
                        g.beginPath();
                        g.arc(a - .5, b, 2.7, 0, 6.29);
                        g.fill();
                    }
                    g.restore();
                }
        },
        dust: (x, y, S) => Math.random() < .5 && S.crumb(x, y, rnd(-150, 150), rnd(-120, 40), { ramp: RAMP.steel, r: rnd(.4, 1.2), life: rnd(.15, .35) }),
    },
    ash: {
        from: 'down', ms: 1150, thick: 210, push: 3,
        edge: (x, w) => 30 * seedAt(w, Math.floor(x / 23)) + wave(x, 30, 8, w.t * .4),
        band(w) {
            const { g, k, t, W } = w, e = (x) => TIDE.ash.edge(x, w);
            strip(w, (x) => -e(x), () => k, fade(g, -44, k, [[0, 'rgba(62, 60, 68, .96)'], [.25, 'rgba(112, 108, 112, .92)'], [.6, 'rgba(158, 152, 150, .6)'], [1, 'rgba(180, 174, 168, 0)']]));
            for (let i = 0; i * 34 < W + 40; i++) {
                const z = seedAt(w, i), life = (t / (520 + 300 * z) + z) % 1, x = i * 34 - 8;
                g.globalAlpha = .75 * Math.sin(life * Math.PI);
                puff(g, 'dust', i, .2 + life * .5, x, 14 - life * 40 - e(x) * .4, 34 + 16 * z, z * 6);
            }
            g.globalAlpha = 1;
            for (let i = 0; i < W / 5; i++) {
                const z = seedAt(w, i * 5), x = seedAt(w, i * 3) * W + (i % 7) * 5 - 15, y = ((seedAt(w, i) * k + t * .12 * (1 + z)) % (k + 40)) - 40;
                g.fillStyle = i % 3 ? 'rgba(206, 200, 192, .5)' : 'rgba(44, 42, 50, .55)';
                g.fillRect(x % W, -y + k * .5, 1.5 + 2.4 * z, 1.5 + 3.4 * z);
            }
        },
        dust: (x, y, S) => S.crumb(x, y, rnd(-26, 26), rnd(20, 130), { ramp: [[.5, '#cfc8c0'], [1, '#76707a']], fall: 520, r: rnd(.6, 1.7), len: .003, life: rnd(.35, .7) }),
    },
};
const tide = (on) => ({
    id: on ? 'form.else' : 'form.elseOff',
    look: true,
    when: ({ a, b, rules }) => { const A = bodyOf(a), B = bodyOf(b), m = on ? !A && matterOf(rules, B) : !B && matterOf(rules, A); return m ? { m } : null; },
    pre: ({ app }) => shot((app.querySelector('.sheet-pane'))),
    post: ({ app }, { m }, s) => {
        if (!s)
            return null;
        const off = cover(app, s);
        return { drop: off, go: () => {
                const S = stage(app, { end: off }), g = S.g, p = place(app, s), M = TIDE[m], side = M.from === 'left', span = side ? p.w : p.h;
                off();
                const seed = Array.from({ length: 64 }, () => Math.random()), over = M.thick + 60, ms = M.ms * (on ? 1 : .92) * Math.min(1.35, Math.max(1, span / 760));
                const dir = M.from === 'up' ? -1 : 1, W = side ? p.h : p.w;
                let shook = false, last = 0;
                S.run((t) => {
                    var _a;
                    const q = part(t, 0, ms), e = mix(q, both(q), .55), way = on ? e : 1 - e;
                    const pos = way * (span + over);
                    const w = { S, g, W, H: span + over, k: M.thick, t, q: way, back: !on, seed };
                    const face = () => { if (side) {
                        g.translate(p.l + pos, p.t);
                        g.rotate(Math.PI / 2);
                    }
                    else {
                        g.translate(p.l, dir < 0 ? p.t + p.h - pos : p.t + pos);
                        g.scale(1, dir < 0 ? 1 : -1);
                    } };
                    const ahead = (x) => (m === 'ooze' || m === 'ash' ? -M.edge(x, w) : M.edge(x, w));
                    if (q < 1) {
                        g.save();
                        g.beginPath();
                        g.rect(p.l, p.t, p.w, p.h);
                        g.clip();
                        g.save();
                        face();
                        g.beginPath();
                        const far = on ? -(span + over + 200) : span + over + 200, cut = (_a = M.cut) !== null && _a !== void 0 ? _a : (on ? 12 : M.thick * .55);
                        for (let x = -8; x <= W + 8; x += 8)
                            g.lineTo(x, ahead(x) + cut);
                        g.lineTo(W + 8, far);
                        g.lineTo(-8, far);
                        g.closePath();
                        g.restore();
                        g.clip();
                        g.drawImage(s.canvas, p.l, p.t, p.w, p.h);
                        g.restore();
                        g.save();
                        g.beginPath();
                        g.rect(p.l, p.t, p.w, p.h);
                        g.clip();
                        face();
                        M.band(w);
                        g.restore();
                        if (M.dust && t - last > 22) {
                            last = t;
                            for (let i = 0; i < Math.round(W / 130); i++) {
                                const x = rnd(0, W), y = ahead(x), X = side ? p.l + pos - y : p.l + x, Y = side ? p.t + x : dir < 0 ? p.t + p.h - pos + y : p.t + pos - y;
                                if (Y > p.t - 10 && Y < p.t + p.h + 10 && X > p.l - 10 && X < p.l + p.w + 10)
                                    M.dust(X, Y, S);
                            }
                        }
                    }
                    if (q > .82 && !shook) {
                        shook = true;
                        const z = side ? { x: on ? p.l + p.w : p.l, y: p.t + p.h / 2 } : { x: p.l + p.w / 2, y: (dir > 0) === on ? p.t + p.h : p.t };
                        shove(S, z, { push: M.push || 6, far: 320, ms: 380 });
                    }
                    return t < ms + 220;
                });
            } };
    },
});
export const elseOn = tide(true), elseOff = tide(false);
