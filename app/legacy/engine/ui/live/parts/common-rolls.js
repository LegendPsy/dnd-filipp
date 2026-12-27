// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/common-rolls.js
import { clamp, inn, mix, out, part, rnd } from '../kit.js';
export const BOOK = {};
const main = ({ e, dice }) => { const i = (e.dice || []).findIndex((x) => !x.drop); return dice[Math.max(0, i)] || dice[0]; };
const lies = (d) => d.die.state === 'rest' || d.die.state === 'out' || d.die.state === 'move';
const SKIN = ['#d3a680', '#9a6e53', '#5b3d33'];
function finger(g, P, w) {
    const [a, b, c] = P;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const path = () => { g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(b.x, b.y, c.x, c.y); };
    path();
    g.strokeStyle = '#17111a';
    g.lineWidth = w + 4;
    g.stroke();
    const l = g.createLinearGradient(a.x - w * .5, a.y, a.x + w * .5, a.y);
    l.addColorStop(0, SKIN[0]);
    l.addColorStop(.55, SKIN[1]);
    l.addColorStop(1, SKIN[2]);
    path();
    g.strokeStyle = l;
    g.lineWidth = w;
    g.stroke();
    const q = .55, x = (1 - q) ** 2 * a.x + 2 * q * (1 - q) * b.x + q * q * c.x, y = (1 - q) ** 2 * a.y + 2 * q * (1 - q) * b.y + q * q * c.y, t = Math.atan2(c.y - a.y, c.x - a.x);
    g.strokeStyle = 'rgba(70, 44, 36, .6)';
    g.lineWidth = 1.2;
    for (const d of [-2, 2]) {
        g.beginPath();
        g.moveTo(x + Math.cos(t) * d - Math.sin(t) * w * .28, y + Math.sin(t) * d + Math.cos(t) * w * .28);
        g.lineTo(x + Math.cos(t) * d + Math.sin(t) * w * .28, y + Math.sin(t) * d - Math.cos(t) * w * .28);
        g.stroke();
    }
    g.fillStyle = '#ecd2b4';
    g.beginPath();
    g.ellipse(c.x, c.y, w * .28, w * .32, t, 0, 6.29);
    g.fill();
}
let hand = null;
function palm(g0, r) {
    const K = 2, W = r * 3, UP = r * 1.3, LOW = r * 6.4;
    if (!hand || Math.abs(hand.r - r) > .5) {
        const cv = document.createElement('canvas'), g = (cv.getContext('2d'));
        cv.width = Math.ceil(W * K);
        cv.height = Math.ceil((UP + LOW) * K);
        g.scale(K, K);
        g.translate(W / 2, UP);
        g.lineJoin = 'round';
        g.beginPath();
        g.moveTo(-r * .72, r * 7);
        g.quadraticCurveTo(-r * .86, r * 4, -r * .58, r * 2.1);
        g.quadraticCurveTo(-r * 1.3, r * 1.2, -r * 1.24, -r * .5);
        g.quadraticCurveTo(-r * .9, -r * 1.02, 0, -r * 1.02);
        g.quadraticCurveTo(r * .95, -r * 1.02, r * 1.22, -r * .4);
        g.quadraticCurveTo(r * 1.3, r * 1.2, r * .6, r * 2.1);
        g.quadraticCurveTo(r * .9, r * 4, r * .76, r * 7);
        g.closePath();
        const l = g.createLinearGradient(-r * 1.2, 0, r * 1.2, 0);
        l.addColorStop(0, SKIN[0]);
        l.addColorStop(.5, SKIN[1]);
        l.addColorStop(1, SKIN[2]);
        g.strokeStyle = '#17111a';
        g.lineWidth = 4;
        g.stroke();
        g.fillStyle = l;
        g.fill();
        g.strokeStyle = 'rgba(70, 44, 36, .55)';
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(-r * .9, -r * .1);
        g.quadraticCurveTo(-r * .1, r * .1, r * .9, -r * .45);
        g.stroke();
        g.beginPath();
        g.moveTo(-r * .55, -r * .7);
        g.quadraticCurveTo(-r * .1, r * .3, -r * .35, r * 1.5);
        g.stroke();
        for (const y of [2.05, 2.25]) {
            g.beginPath();
            g.moveTo(-r * .45, r * y);
            g.quadraticCurveTo(0, r * (y + .12), r * .45, r * y);
            g.stroke();
        }
        const c = g.createLinearGradient(0, r * 2.6, 0, LOW);
        c.addColorStop(0, 'rgba(0, 0, 0, 1)');
        c.addColorStop(1, 'rgba(0, 0, 0, 0)');
        g.globalCompositeOperation = 'destination-in';
        g.fillStyle = c;
        g.fillRect(-W / 2, -UP, W, UP + LOW);
        hand = { r, cv };
    }
    g0.drawImage(hand.cv, -W / 2, -UP, W, UP + LOW);
}
function grip(g, r, shut) {
    for (let i = 0; i < 4; i++) {
        const s = clamp(shut(i)), x = (i - 1.5) * r * .58, L = r * [1.35, 1.62, 1.52, 1.2][i], root = { x, y: -r * .82 };
        finger(g, [root, { x: x * mix(1.2, 1.04, s), y: root.y - L * mix(.55, .82, s) }, { x: x * mix(1.42, .78, s), y: root.y - L * mix(1, -.38, s) }], r * .5);
    }
    const s = clamp(shut(4));
    finger(g, [{ x: -r * 1.02, y: r * .75 }, { x: -r * mix(2, 1.75, s), y: -r * mix(.1, .25, s) }, { x: -r * mix(2.1, .15, s), y: -r * mix(1, .12, s) }], r * .54);
}
function clutch(S, o, free) {
    const d = main(o);
    let rest = 0, crush = false, last = -1;
    const at = { x: 0, y: 0 };
    S.run((t) => {
        var _a, _b, _c, _d, _e, _f;
        if (!rest && lies(d))
            rest = t || 1;
        if (!rest && t > 4000)
            return false;
        const s = rest ? t - rest : 0, r = d.r * 1.12, A = 1.86, from = { x: d.x - Math.sin(A) * r * 13, y: d.y + Math.cos(A) * r * 13 };
        const near = free ? 1 : out(part(t, 60, 520), 1.6), LET = free ? 430 : 560, away = inn(part(s, LET, LET + 330), 2);
        at.x = mix(from.x, d.x - Math.sin(A) * d.r * .2, near) - Math.sin(A) * away * r * 10;
        at.y = mix(from.y, d.y + Math.cos(A) * d.r * .2, near) + Math.cos(A) * away * r * 10;
        const beat = free && rest ? [0, 130, 260, 370].reduce((k, b) => k + (s >= b ? Math.exp(-(s - b) / 46) * Math.sin((s - b) / 9) : 0), 0) : 0;
        const a = A + beat * .09, seen = Math.min(1, near * 3) * (1 - part(away, .5, 1));
        const shut = (i) => {
            if (free)
                return 1 - out(part(s, 40 + [2, 1, 3, 0, 4][i] * 88, 120 + [2, 1, 3, 0, 4][i] * 88), 2);
            return (rest ? out(part(s, i * 34, 130 + i * 34), 2) : .18 * near) * (1 - out(part(s, LET - 170, LET), 2));
        };
        if (away >= 1)
            return false;
        const g = S.lo, h = S.hi;
        for (const [c, f] of ([[g, () => palm(g, r)], [h, () => grip(h, r, shut)]])) {
            c.save();
            c.globalAlpha = seen;
            c.translate(at.x + beat * 3, at.y + beat * 2);
            c.rotate(a);
            f();
            c.restore();
        }
        if (!free && rest && !crush && s > 230) {
            crush = true;
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 3, dur: .16, turn: .05 });
            S.hop(d.x, d.y, .5);
            for (let i = 12; i--;)
                S.spark(d.x + rnd(-d.r, d.r), d.y + rnd(-d.r, d.r), rnd(-90, 90), rnd(-120, 10), 'paper', { life: rnd(.2, .45) });
        }
        if (free && rest) {
            const n = [0, 130, 260].filter((b) => s >= b).length - 1;
            if (n > last) {
                last = n;
                (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 5 + n * 4, dur: .12, turn: n % 2 ? .12 : -.12, dx: n % 2 ? 3 : -3 });
                for (let i = 7; i--;)
                    S.spark(d.x, d.y - d.r, rnd(-150, 150), rnd(-190, -30), 'paper', { life: rnd(.2, .4) });
            }
            if (!crush && s > 390) {
                crush = true;
                (_f = (_e = S.tray) === null || _e === void 0 ? void 0 : _e.bump) === null || _f === void 0 ? void 0 : _f.call(_e, d.die, { h: 26, dur: .34, turn: .3 });
                S.hop(d.x, d.y, .8);
            }
        }
        return undefined;
    });
}
function stalk(g, x, y, h, lean, w, col) {
    g.beginPath();
    g.moveTo(x - w, y);
    g.quadraticCurveTo(x - w * .6 + lean * .25, y - h * .6, x + lean, y - h);
    g.quadraticCurveTo(x + w * .7 + lean * .25, y - h * .55, x + w, y);
    g.closePath();
    g.fillStyle = col;
    g.fill();
}
export const DEEDS = {
    hide(S, o) {
        const d = main(o), GREEN = ['#2f5a2c', '#417a38', '#578f45', '#7dad58', '#a4c670'];
        const grass = [];
        let rest = 0, wide = 0, hits = 0, thick = false;
        const near = { x: -999, y: -999 };
        S.run((t) => {
            if (!rest && lies(d))
                rest = t || 1;
            if (!rest && t > 4000)
                return false;
            const s = rest ? t - rest : 0, R = d.r;
            if ((hits || rest) && (Math.hypot(d.x - near.x, d.y - near.y) > R * .8 && wide < 7 || rest && !thick)) {
                if (rest)
                    thick = true;
                wide++;
                near.x = d.x;
                near.y = d.y;
                for (let i = 0; i < (rest ? 46 : 20); i++) {
                    const u = rnd(-1, 1), x = d.x + u * R * 3.6, y = d.y + rnd(-.95, .72) * R;
                    grass.push({ x, y, h: R * rnd(1.5, 2.9) * (1 - u * u * .45), w: R * rnd(.08, .15), go: t + rnd(0, 110), z: rnd(0, 6), c: GREEN[Math.floor(rnd(0, 5))] });
                }
                grass.sort((a, b) => a.y - b.y);
            }
            const fall = inn(part(s, 470, 760), 2);
            for (const b of grass) {
                const grow = out(part(t, b.go, b.go + 190), 2) * (1 - fall), dx = b.x - d.x, close = Math.exp(-(dx * dx) / (R * R * 1.6));
                if (grow <= 0)
                    continue;
                const apart = rest ? 1 - out(part(s, 0, 210)) : 1, lean = Math.sign(dx || 1) * close * R * 1.5 * apart - dx * .3 * close * (1 - apart) + (b.z - 3) * R * .13 + Math.sin(t / 150 + b.z) * 4 * (1 + 2.4 * Math.sin(part(s, 180, 460) * Math.PI)) + fall * Math.sign(dx || 1) * R;
                stalk(b.y < d.y ? S.lo : S.hi, b.x, b.y, b.h * grow, lean, b.w, b.c);
            }
            if (s > 440 && s < 520 && Math.random() < .4)
                S.spark(d.x + rnd(-R * 2, R * 2), d.y - rnd(0, R * 2), rnd(-50, 50), rnd(-60, 0), 'leaf', { life: rnd(.4, .8), fall: 160 });
            return !(rest && s > 780);
        });
        return () => { hits++; };
    },
    stabilize(S, o) {
        const d = main(o), TURNS = 3;
        let rest = 0, tight = false;
        S.run((t) => {
            var _a, _b;
            if (!rest && lies(d))
                rest = t || 1;
            if (!rest && t > 4000)
                return false;
            const s = rest ? t - rest : 0, R = d.r * 1.08, W = R * .6, ON = 520, OFF = 720;
            const wind = both(part(s, 60, ON)) * TURNS, slip = inn(part(s, OFF, OFF + 380), 2), loose = 1 + slip * .7;
            if (slip >= 1)
                return false;
            const ribbon = (g, P, w) => {
                if (P.length < 2)
                    return;
                g.lineCap = 'butt';
                g.lineJoin = 'round';
                const line = () => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); };
                line();
                g.strokeStyle = 'rgba(24, 16, 20, .8)';
                g.lineWidth = w + 3;
                g.stroke();
                line();
                g.strokeStyle = '#e9dfca';
                g.lineWidth = w;
                g.stroke();
                line();
                g.strokeStyle = 'rgba(150, 126, 100, .5)';
                g.lineWidth = w * .72;
                g.setLineDash([1.4, 3.4]);
                g.stroke();
                g.setLineDash([]);
                line();
                g.strokeStyle = 'rgba(255, 252, 240, .75)';
                g.lineWidth = 1.4;
                g.stroke();
            };
            if (rest && s < ON) {
                const a = (wind % 1 - .25) * Math.PI * 2, p = { x: d.x + Math.cos(a) * R * 1.3, y: d.y + (Math.floor(wind) - 1) * W * .74 + Math.sin(a) * R * .42 };
                const g = Math.sin(a) < 0 ? S.lo : S.hi, k = R * mix(.5, .26, wind / TURNS) * out(part(s, 0, 110));
                g.beginPath();
                g.ellipse(p.x, p.y, k * .8, k, .2, 0, 6.29);
                g.fillStyle = '#efe6d3';
                g.strokeStyle = 'rgba(24, 16, 20, .85)';
                g.lineWidth = 2.4;
                g.stroke();
                g.fill();
                g.strokeStyle = 'rgba(150, 126, 100, .8)';
                g.lineWidth = 1.2;
                g.beginPath();
                for (let i = 0; i < 26; i++) {
                    const q = i / 26, u = q * 14 - t / 55;
                    g.lineTo(p.x + Math.cos(u) * k * .72 * q, p.y + Math.sin(u) * k * .9 * q);
                }
                g.stroke();
            }
            for (let i = 0; i < TURNS; i++) {
                const got = clamp(wind - i);
                if (got <= 0)
                    continue;
                const cy = d.y + (i - 1) * W * .74 + slip * R * (.5 + i * .25), tilt = [-.16, .14, -.05][i], sq = tight ? .97 : 1;
                for (const [g, a0, a1] of ([[S.lo, 0, .25], [S.hi, .25, .75], [S.lo, .75, 1]])) {
                    const e = Math.min(a1, got);
                    if (e <= a0)
                        continue;
                    const P = [];
                    for (let k = 0; k <= 14; k++) {
                        const u = (mix(a0, e, k / 14) - .25) * Math.PI * 2, x = Math.cos(u) * R * 1.06 * sq * loose, y = Math.sin(u) * R * .3;
                        P.push({ x: d.x + x * Math.cos(tilt) - y * Math.sin(tilt), y: cy + x * Math.sin(tilt) + y * Math.cos(tilt) });
                    }
                    g.globalAlpha = 1 - part(slip, .6, 1);
                    ribbon(g, P, W);
                    g.globalAlpha = 1;
                }
            }
            if (s > ON && !tight) {
                tight = true;
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 3, dur: .16, turn: .04 });
                S.hop(d.x, d.y, .35);
                for (let i = 10; i--;)
                    S.spark(d.x + rnd(-R, R), d.y + rnd(-R, R), rnd(-70, 70), rnd(-90, 0), 'paper', { life: rnd(.25, .5), fall: 200 });
            }
            return undefined;
        });
    },
    grapple: (S, o) => clutch(S, o, false),
    escape: (S, o) => clutch(S, o, true),
    shove(S, o) {
        const d = main(o), STOP = 260;
        let dir = -Math.PI / 2, hits = 0, struck = 0;
        const at = { x: d.x, y: d.y };
        S.run((t) => {
            var _a, _b;
            const v = Math.hypot(d.vx, d.vy);
            if (t < STOP && v > 40)
                dir = Math.atan2(d.vy, d.vx);
            const r = d.r * 1.35, back = inn(part(t, STOP + 90, STOP + 420), 2), lead = d.r + r * .95;
            if (t < STOP) {
                at.x = d.x - Math.cos(dir) * lead;
                at.y = d.y - Math.sin(dir) * lead;
            }
            if (back < 1) {
                const g = S.lo;
                g.save();
                g.globalAlpha = 1 - back;
                g.translate(at.x - Math.cos(dir) * back * r * 5, at.y - Math.sin(dir) * back * r * 5);
                g.rotate(dir + Math.PI / 2 + Math.sin(part(t, STOP, STOP + 140) * Math.PI) * .06);
                palm(g, r);
                grip(g, r * .92, () => 0);
                g.restore();
            }
            if (hits && !struck) {
                struck = t;
                S.hop(d.x, d.y, 1.3);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.1, Math.cos(dir) * .5, -Math.sin(dir) * .5);
                for (let i = 34; i--;) {
                    const a = dir + rnd(-.5, .5), k = rnd(120, 560);
                    S.spark(d.x + rnd(-14, 14), d.y + rnd(-6, 14), Math.cos(a) * k, Math.sin(a) * k, i % 3 ? 'paper' : 'steel', { life: rnd(.25, .6), r: rnd(.6, 2) });
                }
                for (let i = 5; i--;) {
                    const a = dir + (i - 2) * .32;
                    S.puff('dust', d.x, d.y + d.r * .4, Math.cos(a) * 150, Math.sin(a) * 150, 8, 34, .5, {});
                }
            }
            return back < 1 || !struck && t < 2500;
        });
        return () => { hits++; };
    },
};
const both = (q) => q * q * (3 - 2 * q);
export function deedOf(e) {
    const tag = (e.tags || []).find((x) => DEEDS[x]);
    return tag === 'grapple' && /^(athletics|acrobatics)$/.test(e.of || '') ? 'escape' : tag || '';
}
export const deed = (S, o) => { const k = deedOf(o.e); return k && o.dice.length ? DEEDS[k](S, o) : undefined; };
