// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/holds/field.js
import { part, mix, inn, out, both, rnd, clamp, shove, press } from '../kit.js';
import { trace } from '../../roll-fx/draw.js';
import { tug, gather } from './world.js';
const TAU = Math.PI * 2;
function toEdge(x, y, a, v) {
    const dx = Math.cos(a), dy = Math.sin(a), l = [];
    if (dx)
        l.push((v.l - x) / dx, (v.l + v.w - x) / dx);
    if (dy)
        l.push((v.t - y) / dy, (v.t + v.h - y) / dy);
    return Math.min(...l.filter((d) => d > 1));
}
export const web = (w) => {
    const { S, F, hi: g, view: v, list, from, k } = w, HIT = 190, N = 13, X = v.x + rnd(-.06, .06) * v.w, Y = v.t + v.h * .5;
    const spokes = Array.from({ length: N }, (_, i) => {
        const a = (i + rnd(-.28, .28)) / N * TAU, L = Math.min(toEdge(X, Y, a, v) + 6, 330 * k) * rnd(.84, 1);
        const x = X + Math.cos(a) * L, y = Y + Math.sin(a) * L, tile = list.filter((p) => x > p.l - 14 && x < p.l + p.w + 14 && y > p.t - 14 && y < p.t + p.h + 14)[0] || null;
        return { a, L, x, y, tile, at: HIT + L * .34, stuck: false, off: rnd(0, 90), ph: rnd(0, 6) };
    });
    const RINGS = [.13, .24, .36, .49, .62, .76, .9], cross = RINGS.flatMap((f, j) => spokes.map((_, i) => ({ i, f: f + rnd(-.03, .03), f2: f + rnd(-.03, .03), at: HIT + 170 + j * 48 + rnd(0, 90), sag: rnd(.1, .24), no: Math.random() < .07 })));
    const drops = Array.from({ length: 26 }, () => ({ i: (Math.random() * N) | 0, f: rnd(.2, .95), r: rnd(.7, 1.6) }));
    let hit = false, freed = false;
    const at = (s, f, t, out2) => {
        const q = out(part(t, HIT, s.at), 1.7), d = s.L * f * q, sh = Math.exp(-Math.max(0, t - s.at) / 190) * 7 * Math.sin(t / 17 + s.ph) * Math.sin(f * Math.PI), sag = 10 * f * (1 - f) * 4 * .5;
        const x = X + Math.cos(s.a) * d - Math.sin(s.a) * sh, y = Y + Math.sin(s.a) * d + Math.cos(s.a) * sh + sag * q;
        return w.pull(x, y, out2 - (1 - f) * 60 + s.off * .3);
    };
    const line = (width, path) => {
        g.save();
        g.translate(1.2, 2.2);
        path();
        g.strokeStyle = 'rgba(8, 6, 12, .42)';
        g.lineWidth = width * 1.5;
        g.stroke();
        g.restore();
        path();
        g.strokeStyle = '#f1ede6';
        g.lineWidth = width;
        g.stroke();
    };
    return { ms: 860, step(t, o) {
            g.lineCap = g.lineJoin = 'round';
            if (t < HIT) {
                const q = part(t, 0, HIT), e = q ** 1.15, x = mix(from.x, X, e), y = mix(from.y, Y, e) - Math.sin(q * Math.PI) * 46, r = mix(5, 11, Math.sin(q * 2.2)) * k;
                line(1.3, () => { g.beginPath(); g.moveTo(from.x, from.y); g.quadraticCurveTo(mix(from.x, x, .5), mix(from.y, y, .5) + 22, x, y); });
                g.fillStyle = '#d9d3ca';
                g.beginPath();
                g.ellipse(x, y, r * 1.2, r * .86, Math.atan2(Y - from.y, X - from.x), 0, TAU);
                g.fill();
                g.strokeStyle = '#ffffff';
                g.lineWidth = 1;
                for (let i = 0; i < 5; i++) {
                    g.beginPath();
                    g.ellipse(x, y, r * 1.15, r * (.2 + i * .16), i * .7 + t / 60, 0, 4.4);
                    g.stroke();
                }
                return;
            }
            if (!hit) {
                hit = true;
                shove(S, { x: X, y: Y }, { push: 8, far: 150, ms: 260, list: list.map((p) => p.el) });
                for (let i = 0; i < 16; i++) {
                    const a = rnd(0, TAU), s = rnd(120, 420);
                    F.dot('d', X, Y, Math.cos(a) * s, Math.sin(a) * s, { r: rnd(1.2, 3), c: ['#ffffff', '#cfc8be'], life: rnd(.35, .6), drag: 4, vz: rnd(80, 220) });
                }
            }
            for (const s of spokes)
                if (!s.stuck && t >= s.at) {
                    s.stuck = true;
                    if (s.tile && o < 0)
                        tug(S, s.tile.el, -Math.cos(s.a) * 6, -Math.sin(s.a) * 6, 340, rnd(-1.2, 1.2));
                }
            if (o > 0 && !freed) {
                freed = true;
                for (const s of spokes)
                    if (s.tile)
                        S.move(s.tile.el, [{ transform: 'none' }, { transform: `translate(${(-Math.cos(s.a) * 3).toFixed(1)}px, ${(-Math.sin(s.a) * 3).toFixed(1)}px)`, offset: .2 }, { transform: `translate(${(Math.cos(s.a) * 5).toFixed(1)}px, ${(Math.sin(s.a) * 5).toFixed(1)}px)`, offset: .5 }, { transform: 'none' }], { duration: 300, delay: 40 + s.off, easing: 'ease-out' });
            }
            for (const s of spokes)
                line(1.55, () => { g.beginPath(); for (let i = 0; i <= 9; i++) {
                    const [x, y] = at(s, i / 9, t, o);
                    if (i)
                        g.lineTo(x, y);
                    else
                        g.moveTo(x, y);
                } });
            for (const c of cross) {
                const q = out(part(t, c.at, c.at + 110), 2), a = spokes[c.i], b = spokes[(c.i + 1) % N];
                if (c.no || q <= 0 || t < a.at || t < b.at)
                    continue;
                const [x0, y0] = at(a, c.f, t, o), [x2, y2] = at(b, c.f2, t, o), [mx, my] = w.pull(X, Y, o), x1 = mix(x0, x2, q), y1 = mix(y0, y2, q);
                const hx = mix((x0 + x1) / 2, mx, c.sag), hy = mix((y0 + y1) / 2, my, c.sag) + 3;
                line(.95, () => { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(hx, hy, x1, y1); });
            }
            if (t > HIT + 260)
                for (const d of drops) {
                    const [x, y, q] = at(spokes[d.i], d.f, t, o);
                    if (q >= .98)
                        continue;
                    g.fillStyle = '#ffffff';
                    g.globalAlpha = part(t, HIT + 260, HIT + 380);
                    g.beginPath();
                    g.arc(x, y + d.r * .5, d.r, 0, TAU);
                    g.fill();
                }
            g.globalAlpha = 1;
        } };
};
export const fog = (w) => {
    const { S, F, view: v, list, k, f } = w, X = v.x, Y = v.t + v.h * .46;
    const N = Math.round(84 * (f > 1 ? Math.max(1, v.w * v.h / (330000 * k * k)) : 1)), far = f > 1 ? Math.max(1, v.w / (420 * k)) : 1;
    const puffs = [];
    let n = 0, caught = false, soft = false;
    const add = (a, r, s) => { const p = F.puff('fog', X + Math.cos(a) * r * .2, Y + Math.sin(a) * r * .2, Math.cos(a) * s, Math.sin(a) * s * (v.h / v.w) * .72, 34 * k, rnd(82, 124) * k, 2.6, { drag: 1.9, spin: rnd(-.5, .5), a: rnd(.55, .85) }); puffs.push(p); };
    return { ms: 900, step(t, o) {
            while (n < N && t >= n * 6.2 * 84 / N) {
                const i = n++;
                add(i * 2.4 + rnd(-.4, .4), rnd(0, 60), rnd(60, 660) * k * far);
            }
            if (!soft && t > 40) {
                soft = true;
                for (const p of list) {
                    const d = Math.hypot(p.x - X, p.y - Y), far = (p.x - X) / (d || 1), up = (p.y - Y) / (d || 1);
                    S.move(p.el, [{ transform: 'none' }, { transform: `translate(${(far * 3).toFixed(1)}px, ${(up * 3).toFixed(1)}px)`, offset: .4 }, { transform: 'none' }], { duration: 760, delay: d * .7, easing: 'ease-in-out' });
                }
            }
            if (o >= 0 && !caught) {
                caught = true;
                for (const p of puffs) {
                    p.to = { x: w.c.x, y: w.c.y, k: 46 + 40 * Math.exp(-Math.hypot(p.x - w.c.x, p.y - w.c.y) / 160) };
                    p.drag = 5;
                    p.r1 *= .55;
                    p.life = p.t + .75;
                }
            }
        } };
};
export const vines = (w) => {
    const { S, F, lo, hi: g, view: v, list, k, f } = w, OPEN = 90, MANY = Math.min(26, Math.round(10 * f));
    const far = (p) => Math.hypot(p.x - v.x, (p.y - v.t - v.h * .5) * .8);
    const prey = list.filter((p) => p.w > 44 && (f === 1 || p.w < v.w * .8)).sort((a, b) => far(a) - far(b)).slice(0, MANY);
    const grown = prey.flatMap((p, n) => [0, 1, 2].map((j) => {
        const pts = [], dir = (n + j) % 2 ? 1 : -1, N = 24, x0 = dir > 0 ? p.l : p.l + p.w, y0 = p.t + p.h * (j ? rnd(.6, .8) : rnd(.24, .42)), wave = rnd(5, 9) * k, ph = rnd(0, 6), bite = rnd(9, 14);
        if (j < 2)
            for (let i = 0; i <= N; i++) {
                const q = i / N, u = q * 1.16 - .08, e = Math.max(0, -u, u - 1) * p.w;
                pts.push([x0 + dir * p.w * u, y0 + Math.sin(q * 8 + ph) * wave + (j ? -1 : 1) * (q - .5) * 9 + e * 1.4]);
            }
        else {
            const X = p.l + p.w * rnd(.15, .85), H = rnd(44, 78) * k, r = rnd(8, 13) * k;
            for (let i = 0; i <= N; i++) {
                const q = i / N;
                if (q < .62) {
                    const z = q / .62;
                    pts.push([X + Math.sin(z * 5 + ph) * 8 * z, p.t + p.h + bite - H * z]);
                }
                else {
                    const z = (q - .62) / .38, e = pts[14] || [X, p.t];
                    pts.push([e[0] + dir * (r - Math.cos(z * 5.6) * r * (1 - z * .55)), e[1] - Math.sin(z * 5.6) * r * (1 - z * .55)]);
                }
            }
        }
        const at = OPEN + n * 260 / MANY + j * 60 + rnd(0, 40);
        return { p, pts, at, w: (j === 2 ? rnd(3.4, 4.6) : rnd(4.6, 6.4)) * k, leaf: Array.from({ length: j === 2 ? 3 : 5 }, (_, i) => ({ q: .14 + i * .17 + rnd(-.04, .04), a: rnd(.5, 1.3) * (i % 2 ? 1 : -1), r: rnd(5, 8.5) * k, c: Math.random() < .5, gone: false })) };
    }));
    let shook = false, off = false;
    const seen = new Set(), gripped = new Set();
    const vine = (c, s, q) => {
        const n = s.pts.length - 1, m = q * n, L = [], R = [];
        for (let i = 0; i <= Math.ceil(m); i++) {
            const u = Math.min(i, m), j = Math.min(n - 1, Math.floor(u)), f = u - j, x = mix(s.pts[j][0], s.pts[j + 1][0], f), y = mix(s.pts[j][1], s.pts[j + 1][1], f), dx = s.pts[j + 1][0] - s.pts[j][0], dy = s.pts[j + 1][1] - s.pts[j][1], l = Math.hypot(dx, dy) || 1, h = s.w * .5 * Math.max(0, 1 - (u / m) ** 3) * (1 - .45 * u / n) * (.5 + .5 * q) + .35;
            L.push([x - dy / l * h, y + dx / l * h]);
            R.push([x + dy / l * h, y - dx / l * h]);
        }
        const ring = ([...L, ...R.reverse()]), body = () => trace(c, ring);
        c.save();
        c.translate(2, 3.5);
        body();
        c.fillStyle = 'rgba(6, 5, 8, .4)';
        c.fill();
        c.restore();
        body();
        c.closePath();
        c.fillStyle = '#4d6b30';
        c.fill();
        c.strokeStyle = '#1b2612';
        c.lineWidth = 1.1;
        c.stroke();
        trace(c, (L));
        c.strokeStyle = '#9cc05f';
        c.lineWidth = 1.2;
        c.stroke();
        for (const f of s.leaf) {
            const z = out(part(q, f.q, f.q + .2), 2);
            if (z <= 0 || f.gone)
                continue;
            const u = f.q * n, j = Math.floor(u), x = s.pts[j][0], y = s.pts[j][1], a = Math.atan2(s.pts[j + 1][1] - y, s.pts[j + 1][0] - x) + f.a, r = f.r * z;
            c.save();
            c.translate(x, y);
            c.rotate(a);
            c.beginPath();
            c.moveTo(0, 0);
            c.quadraticCurveTo(r * .7, -r * .62, r * 1.7, 0);
            c.quadraticCurveTo(r * .7, r * .62, 0, 0);
            c.fillStyle = f.c ? '#86ab4a' : '#6b9140';
            c.fill();
            c.strokeStyle = '#1f2c14';
            c.lineWidth = .9;
            c.stroke();
            c.beginPath();
            c.moveTo(r * .1, 0);
            c.lineTo(r * 1.4, 0);
            c.strokeStyle = '#c4dc8c';
            c.lineWidth = .8;
            c.stroke();
            c.restore();
        }
    };
    return { ms: 900, step(t, o) {
            if (!shook) {
                shook = true;
                for (const p of list)
                    S.move(p.el, [{ transform: 'none' }, { transform: `translateY(-${rnd(1.5, 4).toFixed(1)}px)`, offset: .3 }, { transform: 'translateY(1px)', offset: .7 }, { transform: 'none' }], { duration: 200, delay: rnd(0, 60), easing: 'ease-out' });
            }
            for (const s of grown) {
                const q = o < 0 ? out(part(t, s.at, s.at + 330), 1.8) : 1 - inn(part(o, (s.at - OPEN) * .4, (s.at - OPEN) * .4 + 330), 1.5);
                if (q <= .02)
                    continue;
                if (!seen.has(s)) {
                    seen.add(s);
                    for (let i = 0; i < 7; i++)
                        F.shard(s.pts[0][0], s.pts[0][1], rnd(-90, 90), rnd(-120, 20), rnd(1.4, 3.2), ['#8a7459', '#4f3f30', ''], { life: .5 });
                }
                if (q > .85 && o < 0 && !gripped.has(s.p)) {
                    gripped.add(s.p);
                    S.move(s.p.el, [{ transform: 'none' }, { transform: 'scale(.965, .93)', offset: .14 }, { transform: 'translateX(1.6px) scale(.97, .94)', offset: .3 }, { transform: 'translateX(-1.4px) scale(.97, .94)', offset: .45 }, { transform: 'translateX(1px) scale(.97, .945)', offset: .6 }, { transform: 'scale(.97, .945)', offset: .85 }, { transform: 'none' }], { duration: 720, easing: 'ease-out' });
                }
                vine(q < .16 ? lo : g, s, q);
            }
            if (o >= 0 && !off) {
                off = true;
                for (const s of grown)
                    for (const f of s.leaf) {
                        f.gone = true;
                        const j = Math.floor(f.q * 24);
                        F.dot('h', s.pts[j][0], s.pts[j][1], rnd(-60, 60), rnd(-90, 10), { pts: [0, 0, f.r * .8, -f.r * .5, f.r * 1.5, 0, f.r * .8, f.r * .5], c: ['#86ab4a', '#55752f', '#1f2c14'], life: .62, drag: 5, spin: rnd(-12, 12), rot: rnd(0, 6), to: { x: w.c.x, y: w.c.y, k: 70 } });
                    }
            }
        } };
};
const FEY = [['fey', '#8ff5cc', '#e9fff6'], ['moon', '#9fbcff', '#f3f7ff'], ['force', '#c4a4ff', '#f8f2ff']];
function rim(p, d) {
    const P = 2 * (p.w + p.h);
    let s = ((d % P) + P) % P;
    if (s < p.w)
        return [p.l + s, p.t];
    s -= p.w;
    if (s < p.h)
        return [p.l + p.w, p.t + s];
    s -= p.h;
    if (s < p.w)
        return [p.l + p.w - s, p.t + p.h];
    return [p.l, p.t + p.h - (s - p.w)];
}
export const faerie = (w) => {
    const { S, F, hi: g, view: v, list, from, k } = w, FLY = 230;
    const card = (p) => (p.el.classList.contains('ft-card') ? 0 : 1);
    const lit = list.filter((p) => p.w > 60).sort((a, b) => card(a) - card(b) || Math.random() - .5).slice(0, 18).map((p, i) => {
        const P = 2 * (p.w + p.h), d0 = p.t > from.y ? rnd(.1, .9) * p.w : p.w + p.h + rnd(.1, .9) * p.w, [x, y] = rim(p, d0);
        return { p, P, d0, x, y, at: 20 + i * 14 + rnd(0, 40), c: FEY[i % 3], arc: rnd(30, 90), hit: false };
    });
    let done = false;
    return { ms: 880, step(t, o) {
            g.lineCap = 'round';
            for (const s of lit) {
                const q = part(t, s.at, s.at + FLY), HIT = s.at + FLY;
                if (q <= 0)
                    continue;
                if (q < 1) {
                    const pos = (z) => [mix(from.x, s.x, z), mix(from.y, s.y, z) - Math.sin(z * Math.PI) * s.arc], [x, y] = pos(q), [x0, y0] = pos(Math.max(0, q - .12));
                    g.strokeStyle = s.c[1];
                    g.lineWidth = 3.6 * k;
                    g.globalAlpha = .7;
                    g.beginPath();
                    g.moveTo(x0, y0);
                    g.lineTo(x, y);
                    g.stroke();
                    g.globalAlpha = 1;
                    g.fillStyle = s.c[2];
                    g.beginPath();
                    g.arc(x, y, 3.3 * k, 0, TAU);
                    g.fill();
                    continue;
                }
                if (!s.hit) {
                    s.hit = true;
                    for (let i = 0; i < 9; i++) {
                        const a = rnd(0, TAU), z = rnd(30, 150);
                        F.puff(s.c[0], s.x, s.y, Math.cos(a) * z, Math.sin(a) * z, 5, 13, .4, { add: true });
                    }
                    S.move(s.p.el, [{ transform: 'none' }, { transform: 'scale(.975)', offset: .3 }, { transform: 'none' }], { duration: 200, easing: 'ease-out' });
                }
                const run = both(part(t, HIT, HIT + 330)) * s.P / 2, shrink = o < 0 ? 0 : inn(part(o, 0, 330), 1.6) * s.P / 2;
                if (shrink >= s.P / 2)
                    continue;
                const far = Math.min(run, s.P / 2 - shrink), n = Math.max(2, Math.ceil(far / 7));
                for (const [lw, col, al] of ([[6.5, s.c[1], .2], [2.8, s.c[1], .95], [1.1, s.c[2], 1]])) {
                    g.strokeStyle = col;
                    g.lineWidth = lw * k;
                    g.globalAlpha = al;
                    g.beginPath();
                    for (let i = -n; i <= n; i++) {
                        const [x, y] = rim(s.p, s.d0 + far * i / n);
                        if (i === -n)
                            g.moveTo(x, y);
                        else
                            g.lineTo(x, y);
                    }
                    g.stroke();
                }
                g.globalAlpha = 1;
                if (o < 120 && Math.random() < .75) {
                    const [x, y] = rim(s.p, s.d0 + rnd(-far, far));
                    F.puff(s.c[0], x, y, rnd(-8, 8), rnd(-70, -28), 4.5 * k, rnd(6, 10) * k, rnd(.22, .4), { add: true, drag: 1, spin: 0 });
                }
            }
            if (o >= 0 && !done) {
                done = true;
                for (const s of lit)
                    for (let i = 0; i < 4; i++) {
                        const [x, y] = rim(s.p, rnd(0, s.P));
                        F.dot('s', x, y, rnd(-40, 40), rnd(-40, 40), { ramp: [[.4, s.c[2]], [1, s.c[1]]], r: rnd(.9, 1.7), life: .62, drag: 5, to: { x: w.c.x, y: w.c.y, k: 60 }, len: .009 });
                    }
            }
        } };
};
export const moon = (w) => {
    const { S, F, lo, hi: g, view: v, list, k } = w, X = w.c.x, Y = w.c.y + 4, W = 44 * k, FALL = 260;
    const dust = Array.from({ length: 34 }, () => ({ u: rnd(-.8, .8), y: rnd(0, 1), s: rnd(.02, .06), r: rnd(.6, 1.7), p: rnd(0, 6) }));
    let hit = false;
    return { ms: 900, begin() { press(S, w.me.el, .5); }, step(t, o) {
            const fall = inn(part(t, 40, FALL), 1.6), go = o < 0 ? 0 : both(part(o, 0, 430)), x = X, y = Y, open = out(part(t, 20, 420), 2), half = mix(W * mix(.12, 1, open), 1.2, inn(go, 1.6)), end = mix(v.t, y, fall), al = 1 - part(o, 420, 530);
            if (al <= 0)
                return;
            for (const [c, m, a] of ([[lo, 1.45, .2], [lo, 1.06, .34], [g, .78, .26], [g, .34, .3]])) {
                const h = half * m, l = c.createLinearGradient(x - h, 0, x + h, 0);
                l.addColorStop(0, 'rgba(190, 212, 255, 0)');
                l.addColorStop(.3, `rgba(206, 222, 255, ${a * al})`);
                l.addColorStop(.5, `rgba(238, 244, 255, ${a * 1.25 * al})`);
                l.addColorStop(.7, `rgba(206, 222, 255, ${a * al})`);
                l.addColorStop(1, 'rgba(190, 212, 255, 0)');
                c.globalCompositeOperation = 'lighter';
                c.fillStyle = l;
                c.beginPath();
                c.moveTo(x - h * .72, v.t);
                c.lineTo(x + h * .72, v.t);
                c.lineTo(x + h, end);
                c.ellipse(x, end, h, h * .3, 0, 0, Math.PI);
                c.closePath();
                c.fill();
                c.globalCompositeOperation = 'source-over';
            }
            if (fall >= 1) {
                if (!hit) {
                    hit = true;
                    shove(S, { x, y }, { push: 5, far: 110, ms: 300, list: list.map((p) => p.el) });
                    for (const p of list)
                        if (Math.abs(p.x - x) < p.w / 2 + W * .7 && p.t < y + 20)
                            S.move(p.el, [{ filter: 'brightness(1)' }, { filter: 'brightness(1.28) saturate(.75)', offset: .2 }, { filter: 'brightness(1.24) saturate(.75)', offset: .7 }, { filter: 'brightness(1)' }], { duration: 960, easing: 'ease-out' });
                    for (let i = 0; i < 22; i++) {
                        const a = rnd(0, TAU);
                        F.puff('moon', x + Math.cos(a) * W * .6, y + Math.sin(a) * W * .2, Math.cos(a) * rnd(40, 190), Math.sin(a) * rnd(10, 60), 9, 24, rnd(.35, .7), { add: true, lo: true, a: .7 });
                    }
                }
                lo.save();
                lo.translate(x, y);
                lo.scale(1, .3);
                const s = lo.createRadialGradient(0, 0, 0, 0, 0, half * 1.35);
                s.addColorStop(0, `rgba(240, 246, 255, ${.75 * al})`);
                s.addColorStop(.6, `rgba(200, 218, 255, ${.4 * al})`);
                s.addColorStop(1, 'rgba(190, 212, 255, 0)');
                lo.globalCompositeOperation = 'lighter';
                lo.fillStyle = s;
                lo.beginPath();
                lo.arc(0, 0, half * 1.35, 0, TAU);
                lo.fill();
                lo.restore();
            }
            for (const d of dust) {
                d.y = (d.y + d.s * .016) % 1;
                const yy = mix(v.t, y, d.y);
                if (yy > end)
                    continue;
                g.globalAlpha = al * open * (.35 + .5 * Math.sin(d.p + t / 260) ** 2);
                g.fillStyle = '#ffffff';
                g.beginPath();
                g.arc(x + (d.u + Math.sin(t / 700 + d.p) * .12) * half, yy, d.r, 0, TAU);
                g.fill();
            }
            g.globalAlpha = 1;
        } };
};
export const pattern = (w) => {
    const { S, hi: g, view: v, list, k } = w, X = v.x, Y = v.t + v.h * .48, R = Math.min(v.w * .47, v.h * .36, w.f > 1 ? 380 : 250), N = 260;
    const RIB = [{ a: 5, b: 2, p: 0, c: '#ff9bd8', d: '#a83f86' }, { a: 7, b: 3, p: 1.1, c: '#8fe9ff', d: '#2f86ab' }, { a: 4, b: 3, p: 2.3, c: '#ffe08a', d: '#b27e2c' }];
    let sway = false;
    return { ms: 1000, step(t, o) {
            if (!sway) {
                sway = true;
                for (const p of list) {
                    const s = clamp((p.x - X) / 200, -1, 1) || .5;
                    S.move(p.el, [{ transform: 'none' }, { transform: `translateX(5px) rotate(${(1.5 * s).toFixed(2)}deg)`, offset: .2 }, { transform: `translateX(-6px) rotate(${(-1.7 * s).toFixed(2)}deg)`, offset: .48 }, { transform: `translateX(4px) rotate(${(1.1 * s).toFixed(2)}deg)`, offset: .75 }, { transform: 'none' }], { duration: 1250, delay: 60, easing: 'ease-in-out' });
                }
            }
            const grow = both(part(t, 0, 620)), spin = t / 900 + (o > 0 ? inn(part(o, 0, 460), 2) * 3 : 0), r = R * (.35 + .65 * grow) * (1 + .05 * Math.sin(t / 130));
            g.lineCap = g.lineJoin = 'round';
            RIB.forEach((b, j) => {
                const z = part(t, j * 70, 560 + j * 70), m = Math.floor(N * both(z)), from = o < 0 ? 0 : Math.floor(N * inn(part(o, j * 40, 380 + j * 40), 1.5));
                if (m < 3 || from >= m - 2)
                    return;
                const pts = [];
                for (let i = from; i <= m; i++) {
                    const q = i / N * TAU, rr = r * (.74 + .26 * Math.cos(b.a * q + spin * (j % 2 ? -2 : 2)));
                    const [x, y] = w.pull(X + Math.cos(b.b * q + b.p + spin) * rr, Y + Math.sin(b.b * q + b.p + spin) * rr, o - 40);
                    pts.push([x, y]);
                }
                for (const [lw, col, dy] of ([[8.5, 'rgba(8, 6, 12, .34)', 3], [7, b.d, 0], [4.4, b.c, 0], [1.2, '#ffffff', -1]])) {
                    g.strokeStyle = col;
                    for (let i = 0; i + 8 < pts.length; i += 8) {
                        const tw = .35 + .65 * Math.abs(Math.sin((from + i) / N * 21 + t / 190 + j));
                        g.lineWidth = lw * k * tw;
                        g.beginPath();
                        for (let u = 0; u <= 8; u++)
                            g.lineTo(pts[i + u][0], pts[i + u][1] + dy);
                        g.stroke();
                    }
                }
            });
        } };
};
export const force = (w) => {
    const { S, F, lo, hi: g, view: v, list } = w, y0 = v.t + v.h * .64, H = v.h * .5, x0 = v.l + v.w * .07, x1 = v.l + v.w * .93, HIT = 230, SL = 26, a = 17 * w.k;
    const cells = [];
    for (let r = 0, y = y0 - a; y > y0 - H; y -= a * 1.5, r++)
        for (let x = x0 + (r % 2 ? a * .87 : 0); x < x1; x += a * 1.73)
            cells.push({ x, y });
    const X = v.x + rnd(-.18, .18) * v.w;
    let hit = false;
    return { ms: 880, step(t, o) {
            const fall = inn(part(t, 0, HIT), 2.4), up = (1 - fall) * (v.h * .75), q = o < 0 ? 0 : part(o, 0, 460);
            if (q >= 1)
                return;
            const f1 = both(part(q, 0, .3)), f2 = both(part(q, .2, .5)), f3 = both(part(q, .4, .7)), go = inn(q, 2.2);
            const wide = (1 - f1 * .5) * (1 - f3 * .5) * mix(1, .06, go), tall = (1 - f2 * .5) * mix(1, .1, go), cx = mix((x0 + x1) / 2, w.c.x, go), cy = mix(y0, w.c.y + 6, go), hw = (x1 - x0) / 2 * wide, h = H * tall, s = SL * tall;
            const box = [[cx - hw, cy - up], [cx + hw, cy - up], [cx + hw - s, cy - h - up], [cx - hw + s, cy - h - up]];
            const path = (c) => { c.beginPath(); box.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
            if (t >= HIT && !hit) {
                hit = true;
                for (const p of list) {
                    const d = Math.abs(p.y - y0);
                    S.move(p.el, [{ transform: 'none' }, { transform: `translateY(${(-11 * Math.exp(-d / 210)).toFixed(1)}px)`, offset: .28 }, { transform: 'translateY(1.5px)', offset: .7 }, { transform: 'none' }], { duration: 300, delay: d * .28, easing: 'ease-out' });
                }
                for (let i = 0; i < 40; i++) {
                    const x = rnd(x0, x1);
                    F.puff('dust', x, y0, (x - (x0 + x1) / 2) * .5 + rnd(-40, 40), rnd(-30, 40), 7, rnd(14, 24), rnd(.35, .7), { lo: true, a: .7 });
                }
            }
            path(g);
            const fill = g.createLinearGradient(0, cy - h - up, 0, cy - up);
            fill.addColorStop(0, 'rgba(188, 176, 255, .05)');
            fill.addColorStop(1, 'rgba(188, 176, 255, .17)');
            g.fillStyle = fill;
            g.fill();
            if (t >= HIT) {
                g.save();
                path(g);
                g.clip();
                for (const c of cells) {
                    const d = Math.hypot(c.x - X, c.y - y0), z = t - HIT - d * 1.15 / w.f;
                    if (z < 0 || z > 330 || o > 0)
                        continue;
                    const al = (1 - z / 330) ** 1.5;
                    g.beginPath();
                    for (let i = 0; i < 6; i++) {
                        const b = i * TAU / 6 + Math.PI / 6;
                        g.lineTo(c.x + Math.cos(b) * a * .94, c.y + Math.sin(b) * a * .94);
                    }
                    g.closePath();
                    g.fillStyle = `rgba(176, 160, 255, ${.3 * al})`;
                    g.fill();
                    g.strokeStyle = `rgba(226, 220, 255, ${.95 * al})`;
                    g.lineWidth = 1.3;
                    g.stroke();
                }
                g.restore();
            }
            path(g);
            g.strokeStyle = 'rgba(14, 10, 24, .5)';
            g.lineWidth = 4;
            g.stroke();
            g.strokeStyle = '#cbbfff';
            g.lineWidth = 1.7;
            g.stroke();
            g.beginPath();
            g.moveTo(box[0][0], box[0][1]);
            g.lineTo(box[1][0], box[1][1]);
            g.strokeStyle = '#ffffff';
            g.lineWidth = 2.4;
            g.stroke();
            lo.beginPath();
            lo.moveTo(box[0][0] + 7, box[0][1] - 5);
            lo.lineTo(box[1][0] + 4, box[1][1] - 5);
            lo.lineTo(box[2][0] + 4, box[2][1] - 5);
            lo.strokeStyle = 'rgba(203, 191, 255, .45)';
            lo.lineWidth = 1.2;
            lo.stroke();
        } };
};
export const sleet = (w) => {
    const { S, F, hi: g, view: v, list, k, f } = w, FAST = f ** .75, WIND = 560 * FAST, LONG = f / FAST;
    const caps = list.filter((p) => p.w > 26).map((p) => ({ p, h: rnd(4, 7.5) * k, at: 90 + (p.l - v.l) * .55 / f + rnd(0, 90), bump: Array.from({ length: Math.max(4, Math.round(p.w / 13)) }, () => rnd(.45, 1)) }));
    const flakes = [];
    let slid = false, blown = false, born = 0;
    return { ms: 1000, step(t, o) {
            if (o < 0)
                for (const all = Math.min(born + 60 * f, t / 16.7 * 7 * f); born < all; born++) {
                    const ice = Math.random() < .45, y = rnd(v.t - 120, v.t + v.h * .9), s = rnd(.75, 1.2);
                    flakes.push(ice ? F.dot('s', v.l - 10, y, WIND * 1.7 * s, 320 * s, { ramp: [[1, '#dcecff']], r: rnd(.6, 1.1), life: .5 * LONG, len: .035, drag: 0, fall: 0, a: .85 }) : F.dot('d', v.l - 10, y, WIND * s, 170 * s + rnd(-40, 40), { r: rnd(1.6, 3.8) * k, c: ['#ffffff', '#c9dcf2'], life: rnd(.7, 1) * LONG, drag: 0 }));
                }
            if (f > 1 && o < 0)
                for (const d of flakes)
                    if (d.x > v.l + v.w)
                        d.life = 0;
            if (!slid) {
                slid = true;
                for (const p of list)
                    S.move(p.el, [{ transform: 'none' }, { transform: `translateX(${rnd(5, 11).toFixed(1)}px) rotate(${rnd(-1.6, 1.6).toFixed(1)}deg)`, offset: .45 }, { transform: `translateX(${rnd(3, 8).toFixed(1)}px)`, offset: .8 }, { transform: 'none' }], { duration: 1240, delay: (p.l - v.l) / f * .4 + rnd(0, 90), easing: 'cubic-bezier(.3, 0, .3, 1)' });
            }
            for (const c of caps) {
                const q = out(part(t, c.at, c.at + 620), 1.4) * (o < 0 ? 1 : 1 - part(o, 0, 90)), { p } = c;
                if (q <= 0)
                    continue;
                const dx = new DOMMatrixReadOnly(getComputedStyle(p.el).transform).e, l = p.l + dx + 2, n = c.bump.length;
                g.beginPath();
                g.moveTo(l, p.t + 2.5);
                for (let i = 0; i < n; i++) {
                    const a = l + (p.w - 4) * i / n, b = l + (p.w - 4) * (i + 1) / n, h = c.h * q * c.bump[i];
                    g.bezierCurveTo(a + 1, p.t - h * 1.35, b - 1, p.t - h * 1.35, b, p.t + (i === n - 1 ? 2.5 : -h * .35));
                }
                g.closePath();
                g.fillStyle = '#f6faff';
                g.fill();
                g.strokeStyle = 'rgba(134, 166, 204, .8)';
                g.lineWidth = 1;
                g.stroke();
            }
            if (o >= 0 && !blown) {
                blown = true;
                gather(w, flakes.filter((d) => d.x < v.l + v.w), 70);
                for (const { p } of caps)
                    for (let i = 0; i < 5; i++)
                        F.dot('d', rnd(p.l, p.l + p.w), p.t - 2, rnd(40, 160), rnd(-150, -30), { r: rnd(1.4, 3.2) * k, c: ['#ffffff', '#c9dcf2'], life: .62, drag: 5, to: { x: w.c.x, y: w.c.y, k: 66 } });
            }
        } };
};
