// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/meta-rolls.js
import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { crack, jag, shot } from '../../roll-fx/draw.js';
import { carry, eta, mid } from '../../roll-fx/forms.js';
import { MATTER } from '../../roll-fx/matter.js';
import { lately } from '../live.js';
import { curlway, ribbon, WILD } from './meta-rage.js';
import { forked, unseen } from './redo4-rolls.js';
import { hash, ink, lay, poly, shield, thread, TAU } from './meta-draw.js';
const size = (o) => clamp(o.S.w / 400, .8, 1.5);
function aim(o) {
    let x = 0, y = 0, at = -1, got = false;
    return { now(t) {
            var _a;
            const p = mid(o.dice), e = eta((o)), struck = o.dice.some((d) => d.hits > 0);
            if (struck && at < 0) {
                const d = o.dice.find((v) => v.hits > 0) || o.dice[0];
                at = t;
                x = d.x;
                y = d.y;
            }
            if (at < 0 && e) {
                x = got ? mix(x, e.x, .4) : e.x;
                y = got ? mix(y, e.y, .4) : e.y;
                got = true;
            }
            if (!got && at < 0) {
                x = p.x;
                y = p.y;
            }
            return { x, y, left: at >= 0 ? 0 : (_a = e === null || e === void 0 ? void 0 : e.ms) !== null && _a !== void 0 ? _a : 300, hit: at < 0 ? -1 : t - at, r: p.r };
        } };
}
const flying = (d) => !d.hits && (d.die.state === 'fly' || d.die.state === 'wait');
const crumbs = ({ S }, x, y, n, v) => { for (let i = n; i--;) {
    const a = rnd(0, TAU), s = rnd(.2, 1) * v;
    S.spark(x, y, Math.cos(a) * s, Math.sin(a) * s, 'pink', { life: rnd(.2, .5) });
} };
function pawn(g, r, lean) {
    g.save();
    g.rotate(lean);
    g.beginPath();
    g.moveTo(-r * .42, r * .5);
    g.quadraticCurveTo(-r * .3, -r * .06, -r * .13, -r * .12);
    g.lineTo(r * .13, -r * .12);
    g.quadraticCurveTo(r * .3, -r * .06, r * .42, r * .5);
    g.quadraticCurveTo(0, r * .64, -r * .42, r * .5);
    g.closePath();
    ink(g, '#e6c58c', 1.4);
    g.beginPath();
    g.arc(0, -r * .34, r * .24, 0, TAU);
    ink(g, '#ffe9bd', 1.4);
    g.beginPath();
    g.ellipse(-r * .08, -r * .42, r * .09, r * .06, -.6, 0, TAU);
    g.fillStyle = '#fffaf0';
    g.fill();
    g.restore();
}
export const META = {
    careful(o) {
        const { S } = o, k = size(o), R = 34 * k, goal = aim(o), D = clamp(S.w * .27, 92, 170);
        const men = [-2.55, -.6, 1.15].map((a, i) => ({ a, at: 40 + i * 70, x: 0, y: 0, set: false, land: false }));
        S.after((lo, hi, t) => {
            const f = goal.now(t), end = f.hit > 760;
            if (end || t > 5200)
                return false;
            for (const m of men) {
                if (!m.set || (!m.land && f.hit < 0)) {
                    m.x = clamp(f.x + Math.cos(m.a) * D, R + 6, S.w - R - 6);
                    m.y = clamp(f.y + Math.sin(m.a) * D * .86, R + 8, S.h - R - 8);
                    m.set = true;
                }
                const fall = inn(part(t, m.at, m.at + 250), 1.7);
                if (fall <= 0)
                    continue;
                if (fall >= 1 && !m.land) {
                    m.land = true;
                    crumbs(o, m.x, m.y + R * .5, 8, 130);
                }
                const up = out(part(t, m.at + 250, m.at + 400)), off = both(part(f.hit, 520, 700)), z = up * (1 - off), y = mix(-R * 2, m.y, fall), push = f.hit < 0 ? 0 : 9 * k * part(f.hit, 0, 90) * (1 - part(f.hit, 240, 520)) * (1 + .3 * Math.sin(f.hit / 34)), b = Math.atan2(m.y - f.y, m.x - f.x);
                const rim = Array.from({ length: 41 }, (_, i) => { const q = i / 40 * TAU, near = Math.max(0, -Math.cos(q - b)) ** 2, r = R - push * near; return ([m.x + Math.cos(q) * r, y + Math.sin(q) * r * mix(.4, 1, z)]); });
                if (z > .3)
                    for (const g of [lo, hi]) {
                        g.save();
                        g.globalCompositeOperation = 'destination-out';
                        g.globalAlpha = Math.min(1, z * 1.6 - .4);
                        poly(g, rim, true);
                        g.fill();
                        g.restore();
                    }
                if (z > .02) {
                    lo.save();
                    lo.translate(m.x, y + R * .12);
                    lo.scale(z, z);
                    pawn(lo, R * .92, Math.cos(b) * push * .014);
                    lo.restore();
                    lo.save();
                    lo.globalAlpha = z;
                    poly(lo, rim, true);
                    const l = lo.createLinearGradient(0, y - R, 0, y + R);
                    l.addColorStop(0, 'rgba(255, 214, 238, .34)');
                    l.addColorStop(.5, 'rgba(255, 170, 218, .07)');
                    l.addColorStop(1, 'rgba(255, 170, 218, .2)');
                    lo.fillStyle = l;
                    lo.fill();
                    lo.restore();
                }
                thread(lo, rim, k ** .5, 1 - part(f.hit, 660, 750));
                if (z > .3)
                    lay(lo, () => { lo.beginPath(); lo.arc(m.x, y, R * .8, -2.5, -1.75); }, [[2.6, 'rgba(255, 250, 253, .85)']]);
            }
            return undefined;
        });
    },
    distant(o) {
        const { S, from } = o, k = size(o), goal = aim(o);
        let broke = -1, bx = 0, by = 0, X = from.x, Y = S.h + 24;
        S.after((lo, _hi, t) => {
            const f = goal.now(t), p = mid(o.dice), q = t / Math.max(1, t + f.left), dx = p.x - X, dy = p.y - Y, L = Math.hypot(dx, dy) || 1;
            if (t > 4200)
                return false;
            if (broke < 0) {
                const tight = part(q, .26, .6), sag = (1 - tight) * 34 * k, jar = tight * Math.sin(t / 8) * 2.2, w = mix(1.5, .8, tight);
                const at = (u) => ([X + dx * u - dy / L * (Math.sin(u * Math.PI) * sag * Math.sin(u * 5 + t / 60) + jar * Math.sin(u * 19)), Y + dy * u + dx / L * (Math.sin(u * Math.PI) * sag * Math.sin(u * 5 + t / 60) + jar * Math.sin(u * 19))]);
                thread(lo, Array.from({ length: 31 }, (_, i) => at(i / 30)), w * k ** .5);
                for (let i = 1; i < 8; i++) {
                    const [x, y] = at(i / 8);
                    lo.beginPath();
                    lo.arc(x, y, 3.4 * w * k ** .5, 0, TAU);
                    ink(lo, '#ffd9ee', 1, '#7a2558');
                }
                if (q >= .64 || f.hit >= 0) {
                    broke = t;
                    [bx, by] = at(.68);
                    crumbs(o, bx, by, 24, 340 * k);
                    S.hop(bx, by, .5);
                    X = bx;
                    Y = by;
                }
                return undefined;
            }
            const s = t - broke, back = out(part(s, 0, 330), 1.6), tail = 1 - part(s, 60, 420), len = Math.hypot(from.x - bx, S.h + 24 - by) || 1, ux = (from.x - bx) / len, uy = (S.h + 24 - by) / len;
            if (back < 1)
                thread(lo, Array.from({ length: 21 }, (_, i) => { const u = i / 20, d = mix(back, 1.05, u) * len, a = Math.sin(u * 9 - s / 28) * 20 * k * (1 - u) * (1 - back * .5); return ([bx + ux * d - uy * a, by + uy * d + ux * a]); }), 1.2);
            if (tail > 0)
                for (const d of o.dice.slice(0, 3)) {
                    const v = Math.hypot(d.vx, d.vy) || 1, l = 120 * k * tail;
                    thread(lo, Array.from({ length: 13 }, (_, i) => { const u = i / 12, a = Math.sin(u * 7 - s / 22) * 11 * u * k; return ([d.x - d.vx / v * (d.r * .7 + l * u) - d.vy / v * a, d.y - d.vy / v * (d.r * .7 + l * u) + d.vx / v * a]); }), .9, Math.min(1, tail * 2));
                }
            return s < 460;
        });
    },
    extended(o) {
        const { S } = o, k = size(o), goal = aim(o), ONE = 480, TWO = 640;
        let end = false;
        const heap = (i) => Array.from({ length: 9 }, (_, j) => [(hash(i * 11 + j) - .5) * 11, (hash(i * 7 + j * 3) - .5) * 6, .8 + hash(i + j) * 1.3]);
        const marks = Array.from({ length: 24 }, (_, i) => heap(i));
        S.after((lo, hi, t) => {
            const f = goal.now(t);
            if (f.hit < 260)
                return t < 5000;
            const s = f.hit - 260;
            if (s > ONE + TWO + 420)
                return false;
            const p = mid(o.dice);
            let R = 0;
            for (const d of o.dice)
                R = Math.max(R, Math.hypot(d.x - p.x, d.y - p.y) + d.r * 1.5);
            R = Math.min(R + 8, S.w * .4, 190 * k);
            const ry = Math.min(R, S.h * .4) * (o.dice.length > 3 ? .8 : 1), second = s > ONE, q = second ? both(part(s, ONE, ONE + TWO)) : both(part(s, 0, ONE)), off = part(s, ONE + TWO + 120, ONE + TWO + 400), a = q * TAU - Math.PI / 2, z = second ? 1.16 : 1;
            lo.globalAlpha = 1 - off;
            for (let i = 0; i < 24; i++) {
                const ring = i >= 12, on = ring ? (second ? part(q, i / 12 - 1, i / 12 - .94) : 0) : second ? 1 : part(q, i / 12, i / 12 + .06);
                if (on <= 0)
                    continue;
                const b = (i % 12) / 12 * TAU - Math.PI / 2, e = ring ? 1.16 : 1, x = p.x + Math.cos(b) * R * e, y = p.y + Math.sin(b) * ry * e;
                for (const [dx, dy, r] of marks[i]) {
                    lo.fillStyle = r > 1.5 ? '#fff0c4' : '#e6b153';
                    lo.beginPath();
                    lo.arc(x + dx * on * k, y + dy * on * k + (1 - on) * -8, r * k, 0, TAU);
                    lo.fill();
                }
            }
            if (off < .4) {
                for (let i = 9; i >= 0; i--) {
                    const b = a - i * .035 * (second ? 1 : 1.3);
                    lo.globalAlpha = (1 - off * 2.5) * (i ? .3 * (1 - i / 10) : 1);
                    lo.strokeStyle = i ? '#f3cf83' : '#fff7de';
                    lo.lineWidth = i ? 5 * k : 2.6 * k;
                    lo.lineCap = 'round';
                    lo.beginPath();
                    lo.moveTo(p.x + Math.cos(b) * R * .62, p.y + Math.sin(b) * ry * .62);
                    lo.lineTo(p.x + Math.cos(b) * R * z * .97, p.y + Math.sin(b) * ry * z * .97);
                    lo.stroke();
                }
                lo.globalAlpha = 1;
                if (Math.random() < .6)
                    S.spark(p.x + Math.cos(a) * R * z, p.y + Math.sin(a) * ry * z, rnd(-40, 40), rnd(-60, 20), 'gold', { fall: 320, life: .3 });
            }
            if (!end && second) {
                end = true;
                for (let i = 12; i--;)
                    S.spark(p.x, p.y - ry, rnd(-160, 160), rnd(-160, 60), 'gold', { life: rnd(.2, .45) });
            }
            void hi;
            return undefined;
        });
    },
    heightened(o) {
        const { S } = o, k = size(o), goal = aim(o), R = 62 * k, TWO = 250, lines = Array.from({ length: 7 }, (_, i) => { const a = i / 7 * TAU + rnd(-.2, .2); return jag(0, 0, Math.cos(a) * R, Math.sin(a) * R, 16 * k, 4); });
        let one = false, two = false;
        S.after((lo, _hi, t) => {
            var _a, _b, _c, _d;
            const f = goal.now(t);
            if (t > 4600)
                return false;
            const up = part(t, 60, 260);
            if (f.hit < 0) {
                if (up > 0) {
                    lo.save();
                    lo.translate(f.x, f.y);
                    shield(lo, R, up);
                    lo.restore();
                }
                return undefined;
            }
            if (!one) {
                one = true;
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6);
                S.hop(f.x, f.y, 1);
                for (let i = 12; i--;)
                    S.spark(f.x, f.y, rnd(-300, 300), rnd(-300, 200), 'steel', { life: rnd(.2, .4) });
            }
            if (f.hit < TWO) {
                const q = out(part(f.hit, 0, 90)), lean = inn(part(f.hit, 110, TWO), 2);
                lo.save();
                lo.translate(f.x + Math.sin(f.hit / 9) * 2 * (1 - lean), f.y);
                lo.scale(1 - .06 * q + .1 * lean, 1 - .1 * q - .22 * lean);
                shield(lo, R, 1);
                lo.save();
                lo.beginPath();
                lo.arc(0, 0, R * q, 0, TAU);
                lo.clip();
                for (const l of lines)
                    lay(lo, () => poly(lo, l), [[4.4, '#29324a'], [1.6, '#eef4ff']]);
                lo.restore();
                lo.restore();
                if (Math.random() < .9) {
                    const a = rnd(0, TAU), d = rnd(70, 130) * k;
                    S.spark(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, 0, 0, 'pink', { fall: 0, to: { x: f.x, y: f.y, k: 120 }, life: .3, r: rnd(.7, 1.9) });
                }
                return undefined;
            }
            if (!two) {
                two = true;
                (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.thud) === null || _d === void 0 ? void 0 : _d.call(_c, 1.2);
                S.hop(f.x, f.y, 2.1);
                for (let i = 30; i--;) {
                    const a = rnd(0, TAU), v = rnd(90, 420) * k, d = rnd(.1, .9) * R;
                    S.shard(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, Math.cos(a) * v, Math.sin(a) * v * .8, rnd(3, 11) * k, i % 3 ? ['#b9c8e8', '#5f7097', '#eef4ff'] : ['#8a93a8', '#4a5266', '#d5dbe8'], { vz: rnd(160, 520), life: rnd(.5, .95) });
                }
                for (let i = 16; i--;) {
                    const a = rnd(0, TAU);
                    S.puff('dust', f.x + Math.cos(a) * R * .5, f.y + Math.sin(a) * R * .4, Math.cos(a) * rnd(120, 360), Math.sin(a) * rnd(90, 240), 7, rnd(16, 30) * k, rnd(.3, .55), { a: .75, lo: true });
                }
                crumbs(o, f.x, f.y, 22, 420 * k);
            }
            const q = part(f.hit, TWO, TWO + 320);
            if (q < 1)
                lay(lo, () => { lo.beginPath(); lo.ellipse(f.x, f.y, mix(R * .5, R * 2.6, out(q)), mix(R * .4, R * 2, out(q)), 0, 0, TAU); }, [[9 * (1 - q), `rgba(224, 86, 159, ${.35 * (1 - q)})`], [2.6 * (1 - q) + .3, `rgba(255, 214, 238, ${1 - q})`]]);
            return q < 1;
        });
    },
    quickened(o) {
        const { S, from } = o, k = size(o), twins = (o.dice.length > 3 ? [0, .5, 1].map((q) => o.dice[Math.round(q * (o.dice.length - 1))]) : o.dice).map((d, i) => ({ d, at: 30 + (i % 4) * 14, x: 0, y: 0, was: ([]), hit: false, met: -1, pic: (null) }));
        S.after((lo, hi, t) => {
            var _a, _b;
            let more = false;
            for (const m of twins) {
                if (m.met > 0 || t > 3600)
                    continue;
                more = true;
                const { d } = m, e = (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.eta) === null || _b === void 0 ? void 0 : _b.call(_a, d.die), q = out(part(t, m.at, m.at + 170), 1.5);
                if (e && !d.hits) {
                    m.x = m.x ? mix(m.x, e.x, .35) : e.x;
                    m.y = m.y ? mix(m.y, e.y, .35) : e.y;
                }
                else if (!m.x)
                    continue;
                if (d.at > 1 && (!m.pic || t < 260))
                    m.pic = shot(S, d, '255, 206, 234', .72);
                if (!m.pic || q <= 0)
                    continue;
                const x = mix(from.x, m.x, q), y = mix(from.y, m.y, q) - Math.sin(q * Math.PI) * 26, g = hi, turn = q < 1 ? t / 60 : Math.sin(t / 40) * .08;
                if (q < 1) {
                    m.was.push([x, y]);
                    lay(lo, () => { lo.beginPath(); m.was.forEach(([X, Y]) => lo.lineTo(X, Y)); }, [[d.r * .9, 'rgba(255, 155, 208, .16)'], [d.r * .3, 'rgba(255, 214, 238, .42)']]);
                }
                if (q >= 1 && !m.hit) {
                    m.hit = true;
                    crumbs(o, x, y, 10, 200 * k);
                    S.hop(x, y, .4);
                }
                const near = d.hits ? 1 : clamp(1 - Math.hypot(d.x - m.x, d.y - m.y) / (d.r * 2.2));
                g.save();
                g.globalAlpha = .82 * (1 - near * .8);
                g.translate(x, y);
                g.rotate(turn);
                g.beginPath();
                g.arc(0, 0, d.r * 1.12, 0, TAU);
                g.clip();
                g.drawImage(m.pic.c, -m.pic.R, -m.pic.R, m.pic.R * 2, m.pic.R * 2);
                g.restore();
                if (d.hits || near > .85) {
                    m.met = t;
                    crumbs(o, d.x, d.y, 9, 260 * k);
                }
            }
            return more && t < 4000;
        });
    },
    subtle: unseen,
    twinned: forked,
    transmuted(o) {
        const { S } = o, k = size(o), goal = aim(o), old = MATTER[o.was], c = SHELL[o.was] || SHELL.force, now = MATTER[o.to], own = !o.m;
        let broke = -1;
        const eggs = o.dice.map((d, i) => ({ d, a: rnd(0, TAU), v: rnd(-7, 7), pts: Array.from({ length: 8 }, (_, j) => 1.32 + .3 * hash(i * 9 + j)) }));
        S.after((lo, hi, t, dt) => {
            const f = goal.now(t), q = t / Math.max(1, t + f.left);
            if (t > 4000)
                return false;
            if (broke < 0 && (q > .56 || f.hit >= 0)) {
                broke = t;
                S.hop(mid(o.dice).x, mid(o.dice).y, .5);
                for (const m of eggs) {
                    const n = eggs.length > 4 ? 6 : 13;
                    for (let i = n; i--;) {
                        const a = i / n * TAU + rnd(-.3, .3), v = rnd(70, 260) * k;
                        S.shard(m.d.x + Math.cos(a) * m.d.r, m.d.y + Math.sin(a) * m.d.r, Math.cos(a) * v + m.d.vx * .25, Math.sin(a) * v + m.d.vy * .25, rnd(3.5, 8.5) * k, [c[0], c[1], c[2]], { vz: rnd(120, 380), life: rnd(.45, .85) });
                    }
                }
            }
            if (broke < 0) {
                for (const g of [lo, hi]) {
                    g.save();
                    g.setTransform(1, 0, 0, 1, 0, 0);
                    g.clearRect(0, 0, g.canvas.width, g.canvas.height);
                    g.restore();
                }
                const crackle = part(q, .3, .56);
                for (const m of eggs) {
                    const { d } = m;
                    if (!d.at)
                        continue;
                    m.a += m.v * dt;
                    const R = d.r, P = m.pts.map((r, i) => { const a = m.a + i / 8 * TAU; return ([d.x + Math.cos(a) * R * r, d.y + Math.sin(a) * R * r]); }), v = Math.hypot(d.vx, d.vy) || 1;
                    S.light(lo, d.x, d.y, R * 3, .4, (old === null || old === void 0 ? void 0 : old.rgb) || '200, 180, 255');
                    for (let i = 0; i < 3; i++) {
                        lo.save();
                        lo.globalAlpha = .34 - i * .1;
                        lo.translate(-d.vx / v * R * (i + 1) * .8, -d.vy / v * R * (i + 1) * .8);
                        poly(lo, P, true);
                        lo.fillStyle = c[1];
                        lo.fill();
                        lo.restore();
                    }
                    poly(hi, P, true);
                    ink(hi, c[1], 1.6, c[3]);
                    for (let i = 0; i < 8; i++) {
                        hi.beginPath();
                        hi.moveTo(d.x, d.y);
                        hi.lineTo(...P[i]);
                        hi.lineTo(...P[(i + 1) % 8]);
                        hi.closePath();
                        hi.fillStyle = i % 3 === 0 ? c[0] : i % 3 === 1 ? c[1] : c[2];
                        hi.fill();
                    }
                    lay(hi, () => poly(hi, P, true), [[1.6, c[3]]]);
                    if (crackle > 0) {
                        hi.save();
                        poly(hi, P, true);
                        hi.clip();
                        for (let i = 0; i < 5; i++) {
                            const a = m.a + i * 1.31, l = jag(d.x, d.y, d.x + Math.cos(a) * R * 1.7 * crackle, d.y + Math.sin(a) * R * 1.7 * crackle, 0, 2);
                            void l;
                            hi.beginPath();
                            hi.moveTo(d.x, d.y);
                            for (let j = 1; j < 5; j++)
                                hi.lineTo(d.x + Math.cos(a + (j % 2 ? .22 : -.18)) * R * .42 * j * crackle, d.y + Math.sin(a + (j % 2 ? .22 : -.18)) * R * .42 * j * crackle);
                            hi.strokeStyle = `rgb(${(now === null || now === void 0 ? void 0 : now.rgb) || '255, 214, 238'})`;
                            hi.lineWidth = 2.6;
                            hi.stroke();
                        }
                        hi.restore();
                    }
                }
                return undefined;
            }
            if (own && (now === null || now === void 0 ? void 0 : now.trail))
                for (const d of o.dice)
                    if (flying(d))
                        now.trail(S, d, dt, 1);
            return f.hit < 0;
        });
    },
};
const SHELL = {
    fire: ['#ffb347', '#d9531e', '#8a2410', '#3a0d08'], cold: ['#f2f9ff', '#a9cdf2', '#6f9ccb', '#234a72'], elec: ['#ffffff', '#9ccdff', '#4d86ff', '#16306e'], acid: ['#eaff9a', '#a8d03c', '#6d8f1e', '#2c3d0a'],
    poi: ['#dcef9e', '#8fb04c', '#587526', '#243010'], snd: ['#ffffff', '#c4d2e6', '#8c9db6', '#3d4b62'], force: ['#efeaff', '#9a86f2', '#5f4cc0', '#231a58'],
};
function rig(c, END, draw) {
    let hit = -1;
    c.on.push(() => { hit = c.S.now; });
    c.S.run((t, dt) => { if (hit < 0 && t > 3000)
        return false; const s = hit < 0 ? -1 : c.S.now - hit; if (s > END)
        return false; const p = mid(c.dice); draw({ t, dt, s, X: p.x, Y: p.y, r: p.r }); return undefined; });
}
function ghost(g, r, p, t) {
    const W = r * mix(.8, 1.25, p), H = r * mix(1, 1.3, p);
    g.beginPath();
    g.moveTo(-W, H * .5);
    g.bezierCurveTo(-W * 1.1, -H * 1.3, W * 1.1, -H * 1.3, W, H * .5);
    for (let i = 1; i <= 6; i++) {
        const x = mix(W, -W, i / 6), y = H * (i % 2 ? .95 : .55) + Math.sin(t / 50 + i) * r * .08;
        g.quadraticCurveTo(x + W / 6, H * (i % 2 ? .62 : 1), x, y);
    }
    g.closePath();
    const l = g.createLinearGradient(0, -H, 0, H);
    l.addColorStop(0, '#f6f1ff');
    l.addColorStop(.55, '#b9a6ff');
    l.addColorStop(1, 'rgba(110, 82, 230, .65)');
    ink(g, l, 1.8, '#34227a');
    for (const s of [-1, 1]) {
        g.beginPath();
        g.ellipse(s * W * .34, -H * .22, r * mix(.13, .2, p), r * mix(.19, .24, p), 0, 0, TAU);
        g.fillStyle = '#231457';
        g.fill();
        g.beginPath();
        g.arc(s * W * .34 - r * .05, -H * .3, r * .06, 0, TAU);
        g.fillStyle = '#fff';
        g.fill();
        g.beginPath();
        g.ellipse(s * W * .62, H * .06, r * .13, r * .08, 0, 0, TAU);
        g.fillStyle = 'rgba(255, 120, 190, .55)';
        g.fill();
    }
    g.beginPath();
    g.ellipse(0, H * .08, r * mix(.08, .2, p), r * mix(.06, .24, p), 0, 0, TAU);
    g.fillStyle = '#231457';
    g.fill();
}
export const FORMS = {
    'meta-smite'(c) {
        const { S } = c, HIT = 150, k = clamp(S.w / 400, .8, 1.5), did = { hit: false, gone: false };
        carry(c, { trail: .8, hit: .4 });
        rig(c, 1100, ({ t, dt, s, X, Y, r }) => {
            var _a, _b;
            if (s < 0)
                return;
            const g = S.hi, L = Math.max(260 * k, Y + 40), W = 26 * k, fall = inn(part(s, 0, HIT), 2.2), top = mix(-L * 1.05, Y - L, fall), jar = s > HIT ? Math.sin((s - HIT) / 10) * 3 * Math.exp(-(s - HIT) / 90) : 0, gone = part(s, 430, 520);
            if (gone < 1) {
                g.save();
                g.translate(X + jar, top + r * .2);
                g.globalAlpha = 1 - gone;
                const path = (q) => { g.beginPath(); g.moveTo(-W * q, 0); g.lineTo(W * q, 0); g.lineTo(W * .86 * q, L - W * 2.2); g.lineTo(0, L - W * (1 - q) * 2); g.lineTo(-W * .86 * q, L - W * 2.2); g.closePath(); };
                path(1.5);
                g.fillStyle = 'rgba(122, 99, 240, .3)';
                g.fill();
                path(1);
                const l = g.createLinearGradient(-W, 0, W, 0);
                l.addColorStop(0, '#5b43c8');
                l.addColorStop(.46, '#cfc4ff');
                l.addColorStop(.54, '#8f7af0');
                l.addColorStop(1, '#3d2a9a');
                ink(g, l, 2, '#23176a');
                path(.36);
                g.fillStyle = 'rgba(255, 255, 255, .85)';
                g.fill();
                for (let i = 0; i < 7; i++) {
                    const y = L * (.12 + i * .11);
                    lay(g, () => { g.beginPath(); g.moveTo(-W * .5, y); g.lineTo(0, y + W * .4); g.lineTo(W * .5, y); }, [[2, 'rgba(70, 48, 190, .8)']]);
                }
                g.restore();
            }
            if (s >= HIT) {
                if (!did.hit) {
                    did.hit = true;
                    S.hop(X, Y, 2);
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1);
                    crack(S, X, Y, { n: 9, len: 130 * k, ms: 800, rgb: '214, 204, 255', w: 2.2 });
                    for (let i = 40; i--;) {
                        const a = rnd(0, TAU), v = rnd(90, 520);
                        S.spark(X, Y, Math.cos(a) * v, Math.sin(a) * v, 'force', { life: rnd(.25, .6), r: rnd(.7, 2) });
                    }
                }
                const q = part(s, HIT, HIT + 560), R = out(q, 1.6) * Math.max(X, S.w - X) * 1.05, h = 46 * k * Math.sin(Math.min(1, q * 1.15 + .12) * Math.PI) ** .7;
                if (q < 1)
                    for (const m of [-1, 1]) {
                        const x = X + m * R;
                        g.save();
                        g.globalAlpha = 1 - part(q, .75, 1);
                        g.beginPath();
                        g.moveTo(x - m * 74 * k, Y + 10);
                        g.quadraticCurveTo(x - m * 26 * k, Y - h * .5, x - m * 6, Y - h);
                        g.quadraticCurveTo(x + m * 20 * k, Y - h * .95, x + m * 16 * k, Y - h * .42);
                        g.quadraticCurveTo(x + m * 2, Y - h * .5, x + m * 9 * k, Y + 12);
                        g.closePath();
                        const l = g.createLinearGradient(0, Y - h, 0, Y + 12);
                        l.addColorStop(0, '#f0ebff');
                        l.addColorStop(.45, '#9a86f2');
                        l.addColorStop(1, 'rgba(90, 66, 210, .25)');
                        ink(g, l, 1.6, '#2c1c84');
                        g.restore();
                        if (Math.random() < 50 * dt)
                            S.puff('dust', x, Y + 8, m * 60, rnd(-60, 0), 8, rnd(18, 34), rnd(.3, .5), { a: .7 });
                    }
            }
            if (!did.gone && s >= 430) {
                did.gone = true;
                for (let i = 26; i--;)
                    S.shard(X + rnd(-W, W), Y - rnd(0, L * .9), rnd(-240, 240), rnd(-60, 160), rnd(4, 13) * k, ['#efeaff', '#8f7af0', '#ffffff'], { life: rnd(.35, .7), vz: rnd(20, 200) });
            }
            void t;
        });
    },
    'meta-spirit'(c) {
        const { S } = c, POP = 520, k = clamp(S.w / 400, .8, 1.4), R = 30 * k;
        let x = c.from.x, y = c.from.y, vx = 0, vy = 0, pop = false;
        carry(c, { trail: .3, hit: .4 });
        const out1 = Array.from({ length: 9 }, (_, i) => ({ a: i / 9 * TAU + rnd(-.2, .2), z: rnd(.75, 1.15), b: rnd(-1.4, 1.4) }));
        rig(c, POP + 620, ({ t, dt, s, X, Y, r }) => {
            var _a, _b;
            const g = S.hi, sit = s < 0 ? 0 : both(part(s, 0, 170)), gx = X - 34 * k * (1 - sit), gy = Y - r * 1.05 - R * .7 - 10 * (1 - sit);
            if (!pop) {
                const m = s < 0 ? 90 : 260;
                vx += (gx - x) * m * dt;
                vy += (gy - y) * m * dt;
                vx *= Math.exp(-dt * 13);
                vy *= Math.exp(-dt * 13);
                x += vx * dt;
                y += vy * dt;
                const big = s < 0 ? 0 : both(part(s, 150, POP)), jar = big ** 2 * 3.4;
                S.light(S.lo, x, y, R * (2 + 2.4 * big), .4 + .35 * big, '150, 126, 255');
                g.save();
                g.translate(x + rnd(-jar, jar), y - big * R * .5 + rnd(-jar, jar));
                g.rotate(clamp(vx / 900, -.5, .5));
                g.scale(1 + .06 * Math.sin(t / 40) * (1 - big), 1);
                ghost(g, R * mix(.72, 1.45, big), big, t);
                g.restore();
            }
            if (!pop && s >= POP) {
                pop = true;
                y -= R * .5;
                S.hop(X, Y, 1.5);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7);
                for (let i = 46; i--;) {
                    const a = rnd(0, TAU), v = rnd(80, 480);
                    S.spark(x, y, Math.cos(a) * v, Math.sin(a) * v, 'force', { life: rnd(.3, .7), r: rnd(.7, 2) });
                }
                for (let i = 8; i--;) {
                    const a = rnd(0, TAU);
                    S.puff('force', x, y, Math.cos(a) * 170, Math.sin(a) * 140, 12, rnd(28, 46) * k, rnd(.25, .4), { add: true });
                }
            }
            if (pop) {
                const q = part(s, POP, POP + 560);
                if (q < 1)
                    for (const o of out1) {
                        const L = 190 * k * o.z, pts = Array.from({ length: 15 }, (_, i) => { const u = clamp(out(q, 1.6) * 1.35 - .35 * (1 - i / 14)), b = o.a + o.b * u * u; return ([x + Math.cos(b) * L * u, y + Math.sin(b) * L * u * .9]); }), w = 1 - q;
                        lay(g, () => poly(g, pts), [[15 * w * k, 'rgba(122, 99, 240, .3)'], [8 * w * k, '#8f7af0'], [3 * w * k, '#f6f2ff']]);
                    }
            }
        });
    },
    'meta-beam'(c) {
        const { S } = c, k = clamp(S.w / 400, .8, 1.5), spots = Array.from({ length: 5 }, (_, i) => ({ a: i * 1.25 + .5, d: rnd(60, 120) * k, r: rnd(10, 20) * k }));
        let hit = false;
        carry(c, { trail: .6, hit: .5 });
        const from = { x: c.from.x, y: S.h + 30 };
        rig(c, 1150, ({ t, s, X, Y, r }) => {
            var _a, _b;
            if (s < 0)
                return;
            const g = S.hi, go = out(part(s, 0, 110), 1.5), off = part(s, 400, 520), x0 = mix(from.x, X, off), y0 = mix(from.y, Y, off), x1 = mix(from.x, X, go), y1 = mix(from.y, Y, go), a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0);
            if (L > 2 && off < 1) {
                g.save();
                g.translate(x0, y0);
                g.rotate(a);
                const W = 23 * k * (1 + .07 * Math.sin(t / 24)) * (1 - off * .6);
                for (const [m, col] of ([[1.9, 'rgba(255, 196, 74, .22)'], [1.25, 'rgba(255, 214, 110, .5)'], [.82, '#ffe9a8'], [.4, '#ffffff']])) {
                    g.beginPath();
                    g.moveTo(0, -W * m * 1.25);
                    g.lineTo(L, -W * m * .72);
                    g.arc(L, 0, W * m * .72, -Math.PI / 2, Math.PI / 2);
                    g.lineTo(0, W * m * 1.25);
                    g.closePath();
                    g.fillStyle = col;
                    g.fill();
                }
                for (let i = 0; i < 7; i++) {
                    const u = (t / 260 + i / 7) % 1;
                    lay(g, () => { g.beginPath(); g.moveTo(L * u, W * (hash(i) - .5) * 1.5); g.lineTo(L * Math.min(1, u + .12), W * (hash(i) - .5) * 1.3); }, [[2, 'rgba(255, 255, 255, .9)']]);
                }
                g.restore();
            }
            if (go >= 1 && !hit) {
                hit = true;
                S.hop(X, Y, 1.4);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7);
                for (let i = 40; i--;) {
                    const b = rnd(0, TAU), v = rnd(100, 470);
                    S.spark(X, Y, Math.cos(b) * v, Math.sin(b) * v, 'rad', { life: rnd(.25, .6), r: rnd(.7, 2) });
                }
            }
            if (hit) {
                const q = part(s, 110, 560), z = Math.sin(Math.min(1, q * 1.3) * Math.PI) ** .6;
                S.light(S.lo, X, Y, 170 * k * (1 + q * .4), .8 * (1 - q), '255, 226, 150');
                if (q < 1)
                    for (let i = 0; i < 14; i++) {
                        const b = i / 14 * TAU + .1, R0 = r * 1.15 + 50 * k * out(q), R1 = R0 + (i % 2 ? 66 : 38) * k * z;
                        lay(g, () => { g.beginPath(); g.moveTo(X + Math.cos(b) * R0, Y + Math.sin(b) * R0); g.lineTo(X + Math.cos(b) * R1, Y + Math.sin(b) * R1); }, [[7 * k * z + .1, 'rgba(255, 206, 90, .4)'], [2.6 * k * z + .1, '#fffbe6']]);
                    }
                const w = both(part(s, 260, 420)) * (1 - part(s, 760, 1130));
                if (w > 0)
                    for (const [i, p] of spots.entries()) {
                        const x = X + Math.cos(p.a + t / 1900) * p.d, y = Y + Math.sin(p.a + t / 1900) * p.d * .8 + (s - 300) * .02;
                        S.light(S.lo, x, y, p.r * 2, .5 * w, i % 2 ? '255, 236, 170' : '214, 255, 214');
                        S.lo.beginPath();
                        S.lo.arc(x, y, p.r * mix(1, .6, part(s, 420, 1130)), 0, TAU);
                        S.lo.fillStyle = i % 2 ? `rgba(255, 238, 176, ${.42 * w})` : `rgba(206, 250, 210, ${.36 * w})`;
                        S.lo.fill();
                    }
            }
        });
    },
};
const DEEDS = {
    'barbarian-wild-surge'(S, { dice }) {
        const k = clamp(S.w / 400, .8, 1.5), L = clamp(Math.hypot(S.w, S.h) * .42, 200, 520), BURST = 330, END = 1000;
        let hit = -1, burst = false, X = 0, Y = 0;
        const N = Math.round(11 * clamp(S.w / 430, 1, 1.5)), rays = Array.from({ length: N }, (_, i) => ({ a: i / N * TAU + rnd(-.2, .2), L: L * rnd(.7, 1.1), b: rnd(.9, 1.9) * (i % 2 ? 1 : -1), c: WILD[i % 6], d: rnd(0, 60), W: rnd(5, 9) * k })), rifts = Array.from({ length: 6 }, (_, i) => ({ a: i / 6 * TAU + rnd(-.3, .3), l: rnd(52, 84) * k, c: WILD[i], pts: jag(0, 0, 1, 0, .34, 4) }));
        S.run((t, dt) => {
            var _a, _b;
            if (hit < 0) {
                if (t > 4000)
                    return false;
                for (const d of dice) {
                    S.light(S.lo, d.x, d.y, d.r * 3, .7, '255, 70, 30');
                    if (d.at > 1 && Math.random() < 60 * dt)
                        S.puff('fire', d.x + rnd(-6, 6), d.y + rnd(-6, 6), -d.vx * .1, -d.vy * .1, d.r * .4, d.r * .9, rnd(.2, .35), { add: true, lo: true });
                }
                return undefined;
            }
            const s = S.now - hit;
            if (s > END)
                return false;
            const p = mid(dice);
            X = p.x;
            Y = p.y;
            const beat = Math.sin(part(s, 0, 130) * Math.PI) * .6 + Math.sin(part(s, 140, BURST) * Math.PI), open = both(part(s, 60, BURST)) * (1 - both(part(s, 620, 900)));
            S.light(S.lo, X, Y, p.r * (2.6 + 2 * beat), .4 + .4 * beat - .8 * part(s, 500, END), '255, 58, 24');
            for (const r of rifts)
                if (open > .02) {
                    const c = Math.cos(r.a), n = Math.sin(r.a), pts = r.pts.map(([x, y]) => ([X + (c * x - n * y) * r.l * open, Y + (n * x + c * y) * r.l * open]));
                    lay(S.lo, () => poly(S.lo, pts), [[7 * open * k, '#31090a'], [4.4 * open * k, r.c[1]], [1.7 * open * k, '#fff6d8']]);
                }
            if (!burst && s >= BURST) {
                burst = true;
                S.hop(X, Y, 1.8);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1);
                for (const c of ['gold', 'pink', 'arc', 'ice', 'heal', 'fire'])
                    for (let i = 8; i--;) {
                        const a = rnd(0, TAU), v = rnd(80, 460);
                        S.spark(X, Y, Math.cos(a) * v, Math.sin(a) * v, c, { life: rnd(.25, .6) });
                    }
            }
            if (burst)
                for (const r of rays)
                    ribbon(S.lo, curlway(X + Math.cos(r.a) * p.r * .7, Y + Math.sin(r.a) * p.r * .7, r.a, r.L, r.b), out(part(s, BURST + r.d, BURST + r.d + 520), 1.4) * 1.45, .45, r.c, r.W);
            return undefined;
        });
        return () => { if (hit < 0)
            hit = S.now; };
    },
    'unstable-backlash'(S, { dice }) {
        const k = clamp(S.w / 400, .8, 1.5), c0 = WILD[(Math.random() * 3) | 0], c1 = WILD[3 + ((Math.random() * 3) | 0)], side = Math.random() < .5 ? 1 : -1, TURN = 260, END = 980, rag = Array.from({ length: 16 }, () => rnd(.86, 1.16));
        let hit = -1, out1 = false;
        const tails = Array.from({ length: 5 }, (_, i) => ({ a: (side > 0 ? 0 : Math.PI) + (i - 2) * .32, b: (i - 2) * .7, d: i * 30 }));
        const skin = (x, y, r, c, a, sx, t) => { const g = S.hi, pts = rag.map((m, i) => { const b = i / 16 * TAU; return ([x + Math.cos(b) * r * m * sx, y + Math.sin(b + Math.sin(t / 90 + i) * .06) * r * m]); }); g.save(); g.globalAlpha = a; poly(g, pts, true); g.fillStyle = `rgba(${c[2]}, .3)`; g.fill(); lay(g, () => poly(g, pts, true), [[7 * k, `rgba(${c[2]}, .35)`], [3.4 * k, c[1]], [1.2 * k, c[0]]]); g.restore(); };
        S.run((t) => {
            var _a, _b;
            const p = mid(dice), r = p.r * 1.35;
            if (hit < 0) {
                if (t > 4000)
                    return false;
                skin(p.x, p.y, r, c0, Math.min(1, t / 80), 1, t);
                return undefined;
            }
            const s = S.now - hit;
            if (s > END)
                return false;
            const q = both(part(s, 0, TURN)), a = Math.cos(q * Math.PI), big = r * (1 + 1.1 * Math.sin(q * Math.PI));
            if (s < TURN)
                skin(p.x, p.y, big, a > 0 ? c0 : c1, 1, Math.max(.05, Math.abs(a)), t);
            else {
                const w = part(s, TURN, TURN + 420);
                if (w < 1)
                    skin(p.x, p.y, r * (1 + .9 * Math.sin(Math.min(1, w * 1.4) * Math.PI) * (1 - w)), c1, 1 - w, 1, t);
            }
            for (const m of tails)
                ribbon(S.lo, curlway(p.x, p.y, m.a, Math.max(S.w, 320) * .85, m.b), out(part(s, 90 + m.d, 720 + m.d), 1.4) * 1.5, .5, c0, 9 * k);
            S.light(S.lo, p.x, p.y, r * 3.4, .6 * Math.sin(part(s, 60, 820) * Math.PI), s < TURN / 2 ? c0[2] : c1[2]);
            if (!out1 && s >= TURN) {
                out1 = true;
                S.hop(p.x, p.y, 1.6);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .8);
                for (let i = 40; i--;) {
                    const b = rnd(0, TAU), v = rnd(90, 460);
                    S.spark(p.x, p.y, Math.cos(b) * v, Math.sin(b) * v, ['ice', 'heal', 'fire'][WILD.indexOf(c1) - 3], { life: rnd(.25, .6) });
                }
            }
            return undefined;
        });
        return () => { if (hit < 0)
            hit = S.now; };
    },
};
export const deed = (S, o) => { var _a; const id = DEED.find((x) => x === o.e.of), by = id && ((_a = lately(0)) === null || _a === void 0 ? void 0 : _a.act) === 'unstable-backlash' ? 'unstable-backlash' : id; return by && o.dice.length ? DEEDS[by](S, o) : undefined; };
export const DEED = Object.keys(DEEDS);
export const BOOK = { 'eldritch-smite': ['meta-smite'], 'barb-surge-3': ['meta-spirit'], 'barb-surge-8': ['meta-beam'] };
