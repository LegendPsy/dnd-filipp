// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/cleric2-rolls.js
import { both, clamp, inn, mix, out, part, rnd } from '../kit.js';
import { carry, mid } from '../../roll-fx/forms.js';
import { put } from '../lens.js';
import { MATTER } from '../../roll-fx/matter.js';
import { jolt, spring } from './fighter-draw.js';
import { at, BRASS, DARK, LAW, poly, same, sole, star, TAU } from './cleric2-draw.js';
const lies = (d) => d.die.state === 'rest' || d.die.state === 'done';
const big = (S) => clamp(S.w / 400, .8, 1.5);
const heat = (q) => { const c = [[255, 252, 236], [255, 206, 96], [240, 104, 36], [150, 26, 22]], z = clamp(q) * 2.999, i = Math.floor(z), f = z - i; return [0, 1, 2].map((k) => Math.round(mix(c[i][k], c[i + 1][k], f))).join(', '); };
export const FORMS = {
    'cleric2-scale'(c) {
        const { S, dice } = c;
        carry(c, { trail: .35, hit: .55 });
        const plates = dice.map((_, i) => Array.from({ length: 9 }, (_x, j) => ({ a: j / 9 * TAU + same(i * 11 + j) * .3, r: .5 + .55 * same(i * 7 + j + 20), w: .46 + .2 * same(i * 5 + j + 40) })));
        dice.forEach((d, i) => {
            let hit = -1;
            S.run((t, dt) => {
                var _a, _b;
                if (t > 4200)
                    return false;
                const g = S.hi;
                if (!d.hits) {
                    if (!d.at)
                        return undefined;
                    const spin = t / 110;
                    S.light(S.lo, d.x, d.y, d.r * 2.6, .5, '255, 120, 40');
                    at(g, d.x, d.y, spin, 1, 1, () => { g.beginPath(); g.arc(0, 0, d.r * 1.1, 0, TAU); g.fillStyle = `rgba(255, ${130 + 40 * Math.sin(t / 40)}, 40, .95)`; g.fill(); for (const p of plates[i]) {
                        const x = Math.cos(p.a) * p.r * d.r, y = Math.sin(p.a) * p.r * d.r;
                        poly(g, Array.from({ length: 6 }, (_x, k) => { const b = k / 6 * TAU + p.a, r = d.r * p.w * (.8 + .35 * same(p.a * 9 + k)); return [x + Math.cos(b) * r, y + Math.sin(b) * r]; }), true);
                        g.fillStyle = '#26211f';
                        g.fill();
                        g.strokeStyle = '#5a4e48';
                        g.lineWidth = 1.4;
                        g.stroke();
                    } });
                    if (Math.random() < 45 * dt)
                        S.spark(d.x, d.y, rnd(-80, 80), rnd(-80, 40), 'fire', {});
                    return undefined;
                }
                if (hit < 0) {
                    hit = t;
                    for (let j = 26; j--;) {
                        const a = rnd(0, TAU), v = rnd(110, 480);
                        S.shard(d.x + Math.cos(a) * d.r * .7, d.y + Math.sin(a) * d.r * .7, Math.cos(a) * v, Math.sin(a) * v, rnd(2.4, 7), ['#6a5c54', '#241f1d', j % 3 ? '#8a4a28' : '#ffb050'], { vz: rnd(120, 420), life: rnd(.45, .9) });
                    }
                    for (let j = 34; j--;) {
                        const a = rnd(0, TAU), v = rnd(140, 620);
                        S.spark(d.x, d.y, Math.cos(a) * v, Math.sin(a) * v, 'fire', { life: rnd(.2, .55) });
                    }
                    S.hop(d.x, d.y, 1.3);
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .8);
                }
                const s = t - hit, q = s / 1050;
                if (q >= 1)
                    return false;
                const rgb = heat(q), pow = (1 - q) ** 1.3;
                S.light(S.lo, d.x, d.y, d.r * mix(4, 2.2, q), .85 * pow, rgb);
                for (const [lw, al] of ([[7, .35], [2.6, 1]])) {
                    g.beginPath();
                    g.arc(d.x, d.y, d.r * 1.12, 0, TAU);
                    g.strokeStyle = `rgba(${rgb}, ${al * pow})`;
                    g.lineWidth = lw;
                    g.stroke();
                }
                if (Math.random() < 40 * dt * pow)
                    S.spark(d.x + rnd(-1, 1) * d.r, d.y - d.r * .5, rnd(-20, 20), -rnd(30, 120), 'fire', { fall: -20, life: rnd(.3, .6) });
                return undefined;
            });
        });
    },
    'cleric2-rule'(c) {
        const { S, dice } = c;
        let end = -1, back = false, last = false;
        carry(c, { trail: .5, hit: .6 });
        c.on.push(() => { end = S.now; });
        const k = big(S), step = 30 * k;
        const seg = [];
        for (let i = 0; i < 5; i++)
            for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                seg.push({ a: [x * i, y * i], b: [x * (i + 1), y * (i + 1)], T: i * 42 });
                if (i < 4)
                    for (const m of [-1, 1])
                        for (let j = 0; j < 4 - i; j++) {
                            const X = x * (i + 1), Y = y * (i + 1);
                            if (same(i * 31 + j * 7 + m * 3 + x * 11 + y * 17) > .74)
                                continue;
                            seg.push({ a: [X + y * m * j, Y + x * m * j], b: [X + y * m * (j + 1), Y + x * m * (j + 1)], T: (i + 1) * 42 + j * 42 });
                        }
            }
        S.run((t) => {
            var _a, _b, _c, _d;
            if (end < 0)
                return t > 3400 ? false : undefined;
            const s = S.now - end;
            if (s > 1080)
                return false;
            const p = mid(dice), g = S.lo, PULL = 560, DONE = 780, z = 1 - inn(part(s, PULL, DONE), 1.8);
            if (s < DONE) {
                g.save();
                g.lineCap = 'butt';
                for (const [lw, col, al] of ([[7 * k, LAW[1], .28], [3 * k, LAW[2], .9], [1.4 * k, LAW[0], 1]])) {
                    g.beginPath();
                    for (const e of seg) {
                        const q = part(s, e.T, e.T + 60);
                        if (q <= 0)
                            continue;
                        const far = Math.hypot(...e.b) / 6, u = clamp(z * 1.5 - .5 * (1 - far));
                        g.moveTo(p.x + e.a[0] * step * u, p.y + e.a[1] * step * u);
                        g.lineTo(p.x + mix(e.a[0], e.b[0], q) * step * u, p.y + mix(e.a[1], e.b[1], q) * step * u);
                    }
                    g.globalAlpha = al;
                    g.strokeStyle = col;
                    g.lineWidth = lw;
                    g.stroke();
                }
                g.globalAlpha = 1;
                for (const e of seg) {
                    const lit = 1 - Math.abs(s - e.T - 70) / 90;
                    if (lit > 0)
                        S.light(g, p.x + e.b[0] * step, p.y + e.b[1] * step, 13 * k, .9 * lit, '255, 200, 240');
                }
                g.restore();
            }
            if (!back && s >= PULL) {
                back = true;
                for (let i = 20; i--;) {
                    const e = seg[(Math.random() * seg.length) | 0];
                    const d = S.spark(p.x + e.b[0] * step, p.y + e.b[1] * step, 0, 0, 'psy', { life: .35, fall: 0 });
                    d.to = { x: p.x, y: p.y, k: 60 };
                }
            }
            if (!last && s >= DONE) {
                last = true;
                S.hop(p.x, p.y, 1.2);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .7);
                for (const d of dice) {
                    if (lies(d))
                        (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 16, turn: Math.PI / 2 * (Math.random() < .5 ? .12 : -.12), dx: 0 });
                    for (let i = 24; i--;) {
                        const a = Math.floor(rnd(0, 4)) * Math.PI / 2, v = rnd(120, 520);
                        S.spark(d.x, d.y, Math.cos(a) * v + rnd(-16, 16), Math.sin(a) * v + rnd(-16, 16), 'psy', { life: rnd(.2, .5), fall: 0 });
                    }
                }
            }
            const f = jolt(s, DONE, 110, 999);
            if (f > .02)
                S.light(g, p.x, p.y, p.r * 4.5, .7 * f, '255, 150, 226');
            return undefined;
        });
    },
    'cleric2-steps'(c) {
        const { S, dice } = c;
        let end = -1;
        carry(c, { trail: .25, hit: .45 });
        c.on.push(() => { end = S.now; });
        const k = big(S), STEP = 105, L = 33 * k;
        let feet = null;
        const warm1 = new Set();
        const lay = () => {
            const list = [...dice].sort((a, b) => a.x - b.x), pts = ([{ x: -20, y: Math.min(S.h + 10, Math.max(...dice.map((d) => d.y)) + 120 * k) }, ...list.map((d) => ({ x: d.x - d.r * .2, y: d.y + d.r * 1.55, d })), { x: S.w + 30, y: list[list.length - 1].y - 20 * k }]), res = ([]);
            let T = 0, m = 1;
            for (let i = 1; i < pts.length; i++) {
                const a = pts[i - 1], b = pts[i], D = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.round(D / L)), ang = Math.atan2(b.y - a.y, b.x - a.x);
                for (let j = 1; j <= n; j++) {
                    const u = j / n;
                    res.push({ x: mix(a.x, b.x, u) - Math.sin(ang) * m * 8 * k, y: mix(a.y, b.y, u) + Math.cos(ang) * m * 8 * k, a: ang + m * .12, m, T, ...(j === n && b.d ? { d: b.d } : {}) });
                    m = -m;
                    T += STEP * .62;
                }
                if (b.d)
                    T += 150;
            }
            return res;
        };
        S.run((t) => {
            var _a, _b;
            if (end < 0 || (!feet && !dice.every(lies) && S.now - end < 700))
                return t > 4600 ? false : undefined;
            if (!feet) {
                feet = lay();
                end = S.now;
            }
            const s = S.now - end, g = S.lo, over1 = feet[feet.length - 1].T + 700;
            if (s > over1)
                return false;
            for (const f of feet) {
                const q = part(s, f.T, f.T + 90), off = part(s, f.T + 330, f.T + 700);
                if (q <= 0 || off >= 1)
                    continue;
                const al = q * (1 - off);
                S.light(g, f.x, f.y, 26 * k, .42 * al, '255, 196, 160');
                at(g, f.x, f.y, f.a, mix(1.25, 1, out(q)), mix(1.25, 1, out(q)), () => { sole(g, 12.5 * k, f.m, '150, 78, 60', .5 * al); g.translate(0, -1.6); sole(g, 12 * k, f.m, '255, 238, 220', .95 * al); });
                if (f.d && s > f.T + 60 && !warm1.has(f.d)) {
                    const d = f.d;
                    warm1.add(d);
                    if (lies(d))
                        (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 10, turn: .06, dx: 0 });
                    const T0 = S.now;
                    S.run(() => { const z = (S.now - T0) / 640; if (z >= 1)
                        return false; const b = Math.sin(z * Math.PI); S.light(S.lo, d.x, d.y, d.r * 3.4, .7 * b, '255, 186, 150'); S.hi.beginPath(); S.hi.arc(d.x, d.y, d.r * mix(1.05, 1.5, z), 0, TAU); S.hi.strokeStyle = `rgba(255, 224, 200, ${.9 * (1 - z)})`; S.hi.lineWidth = 3 * (1 - z) + .6; S.hi.stroke(); return undefined; });
                    for (let i = 18; i--;) {
                        const a = rnd(0, TAU);
                        S.spark(d.x + Math.cos(a) * d.r, d.y + Math.sin(a) * d.r, Math.cos(a) * rnd(20, 110), -rnd(20, 150), 'heal', { life: rnd(.4, .8), fall: -50 });
                    }
                }
            }
            return undefined;
        });
    },
};
const omen = (S, d, n) => {
    let hit = -1;
    const born = S.now, a0 = same(n + 3) * TAU, k = big(S), R = 58 * k;
    S.run((t) => {
        if (t > 5200)
            return false;
        const s = hit < 0 ? -1 : t - hit, g = S.lo, on1 = out(part(t, 0, 260), 2), off = s < 0 ? 0 : both(part(s, 1250, 1700));
        if (off >= 1)
            return false;
        const lock = s < 0 ? 0 : spring(part(s, 60, 520)), free = (s < 0 ? t : hit) / 260, al = on1 * (1 - off), x = d.x, y = d.y;
        g.save();
        g.globalAlpha = al;
        g.translate(x, y);
        g.scale(mix(1.3, 1, on1) * (1 - .2 * off), mix(1.3, 1, on1) * (1 - .2 * off));
        S.light(g, 0, 0, R * 1.6, .22 + .4 * jolt(Math.max(0, s), 60, 260, 999), '150, 172, 255');
        const outer = a0 + free * 1.1, turn = mix(outer % TAU, 0, clamp(lock)) + (lock - clamp(lock)) * .3, inner = mix((-free * 1.7) % TAU, 0, clamp(lock)) - (lock - clamp(lock)) * .4;
        for (const [r, lw, c] of ([[R, 7 * k, DARK], [R, 4.6 * k, BRASS[1]], [R, 1.2, BRASS[0]], [R * .76, 4.4 * k, DARK], [R * .76, 2.4 * k, BRASS[2]]])) {
            g.beginPath();
            g.arc(0, 0, r, 0, TAU);
            g.strokeStyle = c;
            g.lineWidth = lw;
            g.stroke();
        }
        g.save();
        g.rotate(turn);
        for (let i = 0; i < 24; i++) {
            const b = i / 24 * TAU, long = i % 6 === 0;
            g.beginPath();
            g.moveTo(Math.cos(b) * R * (long ? .84 : .9), Math.sin(b) * R * (long ? .84 : .9));
            g.lineTo(Math.cos(b) * R * .97, Math.sin(b) * R * .97);
            g.strokeStyle = BRASS[long ? 0 : 1];
            g.lineWidth = long ? 2.4 : 1.2;
            g.stroke();
        }
        poly(g, [[0, -R * 1.2], [-6 * k, -R * .98], [6 * k, -R * .98]], true);
        g.fillStyle = BRASS[1];
        g.fill();
        g.strokeStyle = DARK;
        g.lineWidth = 1.4;
        g.stroke();
        g.restore();
        g.save();
        g.rotate(inner);
        for (let i = 0; i < 7; i++) {
            const b = i / 7 * TAU - Math.PI / 2;
            star(g, Math.cos(b) * R * .76, Math.sin(b) * R * .76, (i ? 5 : 8) * k, '#eef2ff');
        }
        poly(g, [[-R * .7, 0], [-R * .52, -3 * k], [-R * .52, 3 * k]], true);
        g.fillStyle = BRASS[0];
        g.fill();
        poly(g, [[0, -R * .52], [-5 * k, -R * .72], [5 * k, -R * .72]], true);
        g.fillStyle = '#ffffff';
        g.fill();
        g.strokeStyle = DARK;
        g.lineWidth = 1.2;
        g.stroke();
        g.restore();
        g.restore();
        return undefined;
    });
    return () => { if (hit >= 0)
        return; hit = S.now - born; S.when(200, () => { var _a, _b; for (let i = 18; i--;) {
        const b = i / 18 * TAU;
        S.spark(d.x + Math.cos(b) * R, d.y + Math.sin(b) * R, Math.cos(b) * rnd(30, 170), Math.sin(b) * rnd(30, 170), i % 2 ? 'gold' : 'mana', { life: rnd(.25, .5), fall: 0 });
    } if (lies(d))
        (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 6 }); }); };
};
let seenOmen = 0;
export function deed(S, o) { if (o.e.of !== 'portent' || o.e.kind !== 'die' || !o.dice.length)
    return undefined; const hits = o.dice.map((d) => omen(S, d, seenOmen++)); return () => { for (const h of hits)
    h(); }; }
export const DEED = ['portent-roll'];
const OVER = `uniform vec3 C; uniform float G; uniform float F; uniform float t;
vec4 look(vec2 p){vec2 u=(p-R*.5)/(R.x*.5);float r=length(u),a=atan(u.y,u.x);if(r>1.)return vec4(0.);float e=1.-smoothstep(.72,1.,r);
 // лучи: неравной ширины и длины, дрожат, гаснут с дальнего конца
 vec2 d=u/max(r,.001);float ra=n(d*3.1+7.)*.6+n(d*7.3+vec2(t*.5,3.))*.3+n(d*17.+t)*.16;float len=G*(.45+.75*n(d*2.3+19.));float ray=smoothstep(.5,.78,ra)*smoothstep(len,len*.25,r)*(1.-F)*(1.-F);
 float core=exp(-r*r*(26.+60.*F))*(1.-F)*.95,w=G*.93,th=.02+.06*(1.-G),dw=r-w-.012*(n(d*5.+t*2.)-.5);float wave=(dw>0.?exp(-dw*dw/(th*th*.12)):exp(dw/(th*3.2)))*pow(1.-F,1.6)*(1.1-.5*G);
 float dust=pow(n(u*17.-d*t*3.),5.)*1.6*smoothstep(w,w*.5,r)*(1.-F)*.5;float v=(ray*1.05+core+wave*.9+dust)*e;vec3 c=C*v*1.15+vec3(1.)*pow(clamp(v,0.,1.2),3.)*.6;float al=clamp(max(c.r,max(c.g,c.b)),0.,1.);return vec4(min(c,vec3(1.)),al*.9);}`;
export const META = {
    overchannel(o) {
        const { S, dice } = o, m = o.m in MATTER ? o.m : 'force', rgb = MATTER[m].rgb, tone = rgb.split(',').map((x) => +x / 255), END = 1300, R = clamp(S.w * .55, 210, 320);
        let hit = -1, X = 0, Y = 0;
        put((document.createElement('canvas').getContext('2d')), OVER, 0, 0, 2, 2, 1, {});
        S.run((t, dt) => {
            var _a, _b, _c, _d;
            if (t > 5000)
                return false;
            const p = mid(dice);
            if (hit < 0 && dice.some((d) => d.hits > 0)) {
                hit = t;
                X = p.x;
                Y = p.y;
                S.hop(X, Y, 1.9);
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1);
                for (const d of dice) {
                    if (lies(d))
                        (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.bump) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { h: 24, turn: rnd(-.2, .2), dx: 0 });
                    for (let i = Math.ceil(60 / dice.length ** .6); i--;) {
                        const b = rnd(0, TAU), v = rnd(200, 820);
                        S.spark(d.x, d.y, Math.cos(b) * v, Math.sin(b) * v, m, { life: rnd(.25, .7), fall: 60 });
                    }
                }
            }
            const s = hit < 0 ? -1 : t - hit;
            if (s >= END)
                return false;
            if (s < 0) {
                const q = part(t, 40, 460);
                for (const d of dice) {
                    if (!d.at)
                        continue;
                    S.light(S.lo, d.x, d.y, d.r * (1.8 + 2.4 * q), .75 * q, rgb);
                    S.light(S.lo, d.x, d.y, d.r * 1.7, .6 * q, '255, 255, 255');
                    if (Math.random() < 30 * dt) {
                        const a = rnd(0, TAU), v = d.r * 3.2;
                        S.spark(d.x + Math.cos(a) * v, d.y + Math.sin(a) * v, d.vx * .8 - Math.cos(a) * 230, d.vy * .8 - Math.sin(a) * 230, m, { life: .26, fall: 0 });
                    }
                }
                return undefined;
            }
            if (s < 200) {
                X = mix(X, p.x, .3);
                Y = mix(Y, p.y, .3);
            }
            put(S.lo, OVER, X - R, Y - R, R * 2, R * 2, .9, { C: tone, G: out(part(s, 0, 380), 1.8), F: part(s, 60, END), t: s / 1000 });
            return undefined;
        });
    },
};
export const BOOK = { 'forge-divine-strike': ['cleric2-scale'], 'order-divine-strike': ['cleric2-rule'], 'balm-of-peace': ['cleric2-steps'] };
