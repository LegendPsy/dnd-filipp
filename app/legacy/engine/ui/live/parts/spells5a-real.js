// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells5a-real.js
import { part, mix, inn, out, both, rnd, clamp, shove, RAMP } from '../kit.js';
import { foe } from '../holds/first.js';
import { drop, plate, put } from '../lens.js';
import { timed, times } from './circle1-draw.js';
import { around, beats, cards, dust, go, hump, on, twin } from './spells5a-kit.js';
import { CRUST, GROUND, SUN } from './spells5a-lens.js';
import { TAU, hash, poly, run } from './spells5a-draw.js';
import { pad } from './spells3a-kit.js';
export const communeWithNature = timed((w) => {
    const { S, hi: g, me, view: v } = w, near = [me, ...cards(w).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y))].slice(0, 24), GROW = [130, 1350], BACK = [2450, 3250], END = 3320;
    const far = Math.hypot(Math.max(me.x - v.l, v.l + v.w - me.x), Math.max(me.y - v.t, v.t + v.h - me.y)) + 190, q = Math.min(1.5, devicePixelRatio || 1) * Math.min(1, Math.sqrt(420000 / (v.w * v.h)));
    let tall = null;
    let hue = null;
    let fine = 1, slow = 0, last = 0;
    S.back(() => drop(tall, hue));
    return { ms: END - 60, begin() {
            const T = new Float32Array(96), K = new Float32Array(96);
            near.forEach((p, i) => { T.set([p.l, p.t, p.w, p.h], i * 4); K.set([i ? [1, 2, 0, 3, 4][(i - 1) % 5] : 5, hash(i * 7 + 1), 0, 0], i * 4); });
            tall = plate(GROUND, v.w, v.h, q, { T, K, O: [v.l, v.t], MODE: 0 });
            hue = plate(GROUND, v.w, v.h, q, { T, K, O: [v.l, v.t], MODE: 1 });
            go(w, me, 0, 420, (t) => ({ sx: 1 + .06 * hump(t, 90, 420), sy: 1 - .1 * hump(t, 0, 150) + .08 * hump(t, 130, 420), y: 5 * hump(t, 0, 160) }));
            for (const p of near)
                if (p !== me) {
                    const d = Math.hypot(p.x - me.x, p.y - me.y), T1 = BACK[1] - (BACK[1] - BACK[0]) * inn(clamp(1 - d / far), .7) * .5;
                    go(w, p, T1 - 60, T1 + 260, (t) => ({ y: -5 * hump(t, T1 - 60, T1 + 120) + 2 * hump(t, T1 + 110, T1 + 260) }));
                }
        }, step(t) {
            const FR = far * out(part(t, ...((GROW))), 1.35) * (1 - both(part(t, ...((BACK)))));
            if (!tall || !hue || FR < 4)
                return;
            if (last && t - last > 27 && ++slow > 5) {
                fine = Math.max(.5, fine * .75);
                slow = 0;
            }
            last = t;
            put(g, SUN, v.l, v.t, v.w, v.h, q * fine, { HT: tall, CT: hue, ME: [me.x - v.l, me.y - v.t], FR, t: t / 1000, SKY: part(t, 900, 1500) * (1 - part(t, 2350, 2750)), FINE: q });
        } };
});
function peel(g, pic, p, q, z) {
    const W = p.w, H = p.h, a = .62, nx = Math.cos(a), ny = Math.sin(a), L = (W * nx + H * ny) / 2, c = mix(L, -L - 4, q), D = W + H;
    const half = (s) => { g.beginPath(); const x = nx * c, y = ny * c; g.moveTo(x - ny * D, y + nx * D); g.lineTo(x + ny * D, y - nx * D); g.lineTo(x + ny * D + s * nx * D * 2, y - nx * D + s * ny * D * 2); g.lineTo(x - ny * D + s * nx * D * 2, y + nx * D + s * ny * D * 2); g.closePath(); };
    on(g, p, z, () => {
        g.save();
        half(-1);
        g.clip();
        g.drawImage(pic, -W / 2, -H / 2, W, H);
        g.restore();
        if (q <= 0)
            return;
        g.save();
        half(-1);
        g.clip();
        g.beginPath();
        g.roundRect(-W / 2, -H / 2, W, H, 9);
        g.clip();
        const sh = g.createLinearGradient(nx * c, ny * c, nx * (c - 44), ny * (c - 44));
        sh.addColorStop(0, 'rgba(8, 4, 14, .6)');
        sh.addColorStop(1, 'rgba(8, 4, 14, 0)');
        g.fillStyle = sh;
        g.fillRect(-D, -D, D * 2, D * 2);
        g.restore();
        g.save();
        half(-1);
        g.clip();
        g.transform(1 - 2 * nx * nx, -2 * nx * ny, -2 * nx * ny, 1 - 2 * ny * ny, 2 * nx * c, 2 * ny * c);
        g.beginPath();
        g.roundRect(-W / 2, -H / 2, W, H, 9);
        g.clip();
        const b = g.createLinearGradient(nx * c, ny * c, nx * (c + 58), ny * (c + 58));
        b.addColorStop(0, '#4b4468');
        b.addColorStop(.16, '#d9d2f2');
        b.addColorStop(.42, '#8f86b4');
        b.addColorStop(1, '#5d5580');
        g.fillStyle = b;
        g.fillRect(-D, -D, D * 2, D * 2);
        g.globalAlpha = .16;
        g.drawImage(pic, -W / 2, -H / 2, W, H);
        g.restore();
    });
}
export const seeming = timed((w) => {
    const { S, F, hi: g, me, k } = w, all = cards(w).filter((p) => p.w / p.h < me.w / me.h * 1.5 && p.w / p.h > me.w / me.h / 1.5).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)).slice(0, 14), mine = twin(w, me);
    const step1 = Math.min(230, 900 / Math.max(1, all.length)), FLY = 400, SAME = 260 + step1 * all.length + FLY + 160, HOP = [SAME, SAME + 620], OFF = HOP[1] + 160, END = OFF + 70 * all.length + 780;
    const list = all.map((p, i) => ({ p, T: twin(w, p), at: 240 + i * step1, off: OFF + i * 70, stuck: false, free: false }));
    const same = (t) => { const u = part(t, ...((HOP))), a = part(u, 0, .16), j = Math.sin(part(u, .16, .62) * Math.PI), l = hump(u, .62, .82); return { y: -20 * k * j + 3 * Math.sin(a * Math.PI) + 3 * l, sy: 1 - .16 * Math.sin(a * Math.PI) + .06 * j - .12 * l, sx: 1 + .06 * Math.sin(a * Math.PI) + .05 * l, r: 7 * Math.sin(part(u, .2, .62) * TAU) }; };
    const film = (a, p, t, al = 1) => { const arc = Math.sin(a * Math.PI), x = p.x * a + me.x * (1 - a) - me.x, y = mix(me.y, p.y, a) - me.y - arc * 46 * k, W = mix(1, p.w / me.w, a), H = mix(1, p.h / me.h, a), r = clamp((p.x - me.x) * .05, -9, 9) * arc; g.save(); g.globalAlpha = al * (1 - .14 * arc); mine.bend(g, { x, y, r, sx: W * (1 + .1 * arc), sy: H * (1 + .1 * arc) }, (u) => [Math.sin(u * 3.4 + t / 70) * 7 * arc * k, 1 + .04 * arc * Math.sin(u * 4 - t / 80)], 40); g.restore(); };
    return { ms: END - 60, begin() {
            mine.take();
            mine.put(0);
            go(w, me, 0, 260, (t) => ({ sx: 1 + .08 * hump(t, 60, 260), sy: 1 + .12 * hump(t, 60, 260) }), 12);
            go(w, me, ...((HOP)), same, 40);
            list.forEach((o) => { o.T.take(); });
        }, step(t) {
            if (!mine.pic)
                return;
            for (const o of list) {
                const { p, T, at, off } = o;
                if (!T.pic)
                    continue;
                if (o.free) {
                    const u = part(t, off + 330, off + 330 + 480), side = hash(p.x + p.y) - .5;
                    if (u < 1) {
                        g.save();
                        g.globalAlpha = 1 - inn(u, 2);
                        peel(g, mine.pic, p, 1, { x: (-70 * u + 40 * side * Math.sin(u * 6)) * k, y: (-34 * u + 150 * u * u) * k, r: -30 * u + 24 * side * u, sx: 1 - .35 * u, sy: (1 - .35 * u) * (1 - .5 * Math.sin(u * Math.PI) ** 2) });
                        g.restore();
                    }
                    continue;
                }
                const a = part(t, at, at + FLY), hit = hump(t, at + FLY, at + FLY + 190), z = t < HOP[0] ? { sx: 1 + .07 * hit, sy: 1 - .16 * hit, y: 3 * hit } : same(t), q = inn(part(t, off, off + 330), 1.5);
                if (a < 1 || q > 0)
                    T.draw(g, { y: 2 * hump(t, at + FLY - 60, at + FLY) });
                if (a > 0 && a < 1)
                    film(both(a), p, t);
                if (a >= 1 && !o.stuck) {
                    o.stuck = true;
                    shove(S, p, { push: 4, far: 110, list: [me.el] });
                    for (let i = 0; i < 16; i++) {
                        const s = i % 2 ? 1 : -1;
                        F.dot('s', p.x + s * p.w * rnd(.3, .5), p.y + rnd(-.5, .5) * p.h, s * rnd(30, 120), rnd(-60, 10), { ramp: [[.4, '#ffffff'], [1, '#9a8fd0']], r: rnd(.5, 1.3), life: rnd(.2, .45), fall: 160 });
                    }
                }
                if (a >= 1) {
                    if (q < 1)
                        peel(g, mine.pic, p, q, z);
                    else {
                        o.free = true;
                        T.put(.35);
                        peel(g, mine.pic, p, 1, z);
                    }
                }
            }
        } };
});
function shatter(W, H, n) {
    const seeds = Array.from({ length: n }, (_, i) => ([(((i + .5) * .618 + .13 * hash(i)) % 1 - .5) * W, (hash(i * 5 + 2) - .5) * H]));
    return seeds.map(([x, y], i) => seeds.reduce((cell, [a, b], j) => {
        if (i === j)
            return cell;
        const nx = a - x, ny = b - y, mid = (nx * (a + x) + ny * (b + y)) / 2, side = cell.map(([u, v]) => nx * u + ny * v - mid);
        return cell.flatMap((q, m) => { const o = (m + 1) % cell.length, z = side[m] / (side[m] - side[o]), cut = side[m] * side[o] < 0 ? [([mix(q[0], cell[o][0], z), mix(q[1], cell[o][1], z)])] : []; return side[m] <= 0 ? [q, ...cut] : cut; });
    }, ([[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]]))).filter((c) => c.length > 2);
}
export const greaterRestoration = timed((w) => {
    const { S, F, hi: g, me, view: v, k } = w, p = foe(w, 135), T = twin(w, p), HARD = [120, 900], POUR = [1080, 1520], CRACK = [1330, 1960], BANG = 2060, LAND = 2620, END = 3150, Z = Math.min(2, devicePixelRatio || 1);
    let rock;
    const bits = shatter(p.w, p.h, clamp(Math.round(p.w * p.h / (560 * k * k)), 9, 18)).map((pts, n) => { const c = ([pts.reduce((a, q) => a + q[0], 0) / pts.length, pts.reduce((a, q) => a + q[1], 0) / pts.length]), a = Math.atan2(c[1] * 2.2, c[0]) + (hash(n * 4) - .5) * .5, s = (150 + 190 * hash(n * 3 + 1)) * k; return { pts: pts.map(([x, y]) => ([x - c[0], y - c[1]])), c, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .8, up: (300 + 260 * hash(n + 5)) * k, r: (hash(n * 9) - .5) * 13, f: 5 + 5 * hash(n * 7) }; });
    const pose = (t) => { const alive = 1 - part(t, HARD[0], HARD[1] - 120), sink = hump(t, HARD[1] - 40, HARD[1] + 160), low = part(t, HARD[1] - 40, HARD[1] + 60), beat = part(t, CRACK[0], BANG), swell = inn(beat, 2); return { x: Math.sin(t / 16) * 3.4 * alive * part(t, 60, 160) + Math.sin(t / 11) * 2.4 * swell, y: 3 * low + 4 * sink + Math.cos(t / 13) * 1.6 * swell, sx: 1 + .02 * sink + .1 * swell, sy: 1 - .05 * sink + .13 * swell }; };
    const tick = beats([HARD[1], BANG, BANG + 40, LAND], (i) => {
        const rest = cards(w).filter((n) => n.el !== p.el).map((n) => n.el);
        if (!i) {
            shove(S, p, { push: 5, far: 150, list: [...rest, me.el] });
            dust(w, p.x, p.t + p.h, p.w * .5, 14);
        }
        if (i === 1) {
            shove(S, p, { push: 24, far: 300, list: [...rest, me.el] });
            for (let j = 0; j < 60; j++) {
                const a = rnd(0, TAU), s = rnd(120, 520);
                F.shard(p.x + rnd(-.4, .4) * p.w, p.y + rnd(-.3, .3) * p.h, Math.cos(a) * s, Math.sin(a) * s * .7, rnd(1.6, 5) * k, ['#a9a298', '#d8d1c6', '#4a4540'], { life: rnd(.5, 1.1) });
            }
            for (let j = 0; j < 14; j++) {
                const a = j / 14 * TAU;
                F.puff('dust', p.x + Math.cos(a) * p.w * .3, p.y + Math.sin(a) * p.h * .4, Math.cos(a) * rnd(90, 220), Math.sin(a) * rnd(50, 130), 10 * k, rnd(26, 46) * k, rnd(.45, .8), { a: .6 });
            }
        }
        if (i === 2)
            T.put(0);
        if (i === 3) {
            shove(S, p, { push: 6, far: 120, list: [...rest, me.el] });
            dust(w, p.x, p.t + p.h, p.w * .5, 10);
            for (let j = 0; j < 40; j++)
                F.dot('s', p.x + rnd(-.5, .5) * p.w, p.t + rnd(0, p.h * .4), rnd(-90, 90), rnd(-170, -30), { ramp: RAMP.ice, r: rnd(.5, 1.5) * k, life: rnd(.4, .9), fall: 260 });
        }
    });
    return { ms: END - 60, begin() {
            if (T.take()) {
                const { c: q, g: c } = pad(p.w, p.h, Z);
                c.scale(Z, Z);
                if (put(c, CRUST, 0, 0, p.w, p.h, Z, { S: 3.7 }))
                    rock = q;
            }
            go(w, me, 820, 1160, (t) => ({ y: -9 * hump(t, 820, 1010) + 4 * hump(t, 1000, 1160), sy: 1 - .08 * hump(t, 1000, 1160) }), 20);
            go(w, p, BANG, LAND + 260, (t) => { const u = part(t, BANG, LAND), j = Math.sin(u * Math.PI), l = hump(t, LAND - 10, LAND + 170); return { y: -44 * k * j + 3 * l, sx: 1 + .2 * j + .07 * l, sy: 1 + .2 * j - .14 * l, r: 9 * Math.sin(u * TAU * 2) * (1 - u) * j }; }, 60);
        }, step(t) {
            tick(t);
            if (!T.pic)
                return;
            const L = p.x - p.w / 2, z = pose(t);
            if (t < BANG && T.away) {
                T.draw(g, z);
                const up = both(part(t, ...((HARD))));
                if (rock && up > 0) {
                    on(g, p, z, () => { const W = p.w, H = p.h, N = 64; g.save(); g.beginPath(); g.rect(-W / 2 - 3, -H / 2 - 3, W + 6, H + 6); if (up < 1)
                        for (let i = 0; i < N; i++) {
                            const [x, y, nx, ny] = around({ ...p, l: -W / 2, t: -H / 2 }, 1 - i / N), e = up * H * (.42 + .3 * hash(i * 3 + 1)), X = x - nx * e, Y = y - ny * e;
                            (i ? g.lineTo : g.moveTo).call(g, nx ? clamp(X, nx < 0 ? -W : 0, nx < 0 ? 0 : W) : clamp(X, -W / 2 + e, W / 2 - e), ny ? (ny < 0 ? Math.min(Y, 0) : Math.max(Y, 0)) : clamp(Y, -H / 2 + Math.min(e, H / 2), H / 2 - Math.min(e, H / 2)));
                        } g.clip('evenodd'); g.drawImage((rock), -W / 2, -H / 2, W, H); g.globalAlpha = .5; g.globalCompositeOperation = 'overlay'; g.drawImage((T.pic), -W / 2, -H / 2, W, H); g.restore(); });
                    if (up < 1)
                        for (let i = times(1.6); i--;)
                            F.shard(L + rnd(0, p.w), p.t + rnd(0, p.h), rnd(-60, 60), rnd(-80, 0), rnd(1, 2.4) * k, ['#a9a298', '#d8d1c6', '#4a4540'], { life: rnd(.3, .5) });
                    const cr = part(t, ...((CRACK)));
                    if (cr > 0)
                        on(g, p, z, () => {
                            const lit = part(t, CRACK[0] + 120, BANG);
                            g.save();
                            g.beginPath();
                            g.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 9);
                            g.clip();
                            g.lineJoin = 'round';
                            for (const b of bits)
                                for (let i = 0; i < b.pts.length; i++) {
                                    const A = b.pts[i], B = b.pts[(i + 1) % b.pts.length], ax = A[0] + b.c[0], ay = A[1] + b.c[1], bx = B[0] + b.c[0], by = B[1] + b.c[1], d = Math.hypot((ax + bx) / 2, ((ay + by) / 2 + p.h / 2) * 1.4) / (p.w * .62), e = part(cr, d * .62, d * .62 + .3);
                                    if (e <= 0)
                                        continue;
                                    const jag = run(6, (u) => { const x = mix(ax, bx, u), y = mix(ay, by, u), r = Math.round(x * 5) + Math.round(y * 3), q = Math.sin(u * Math.PI) * 5; return ([x + (hash(r) - .5) * q, y + (hash(r + 7) - .5) * q]); });
                                    poly(g, jag, false);
                                    for (const [lw, col] of ([[3.4 * e, 'rgba(20, 16, 16, .9)'], [(1.2 + 4.2 * lit * lit) * k * lit, `rgba(150, 214, 255, ${.85 * lit})`], [(.6 + 2 * lit * lit) * k * lit, '#ffffff']]))
                                        if (lw > .05) {
                                            g.lineWidth = lw;
                                            g.strokeStyle = col;
                                            g.stroke();
                                        }
                                }
                            g.restore();
                            if (lit > .3) {
                                g.globalCompositeOperation = 'lighter';
                                for (let i = 0; i < 9; i++) {
                                    const a = -Math.PI * (i + .5) / 9 + .12 * Math.sin(t / 90 + i), x = Math.cos(a) * p.w * .36, y = -p.h * .3, len = (60 + 70 * hash(i)) * k * inn(part(lit, .3, 1), 1.5), l = g.createLinearGradient(x, y, x + Math.cos(a) * len, y + Math.sin(a) * len);
                                    l.addColorStop(0, `rgba(190, 230, 255, ${.5 * lit})`);
                                    l.addColorStop(1, 'rgba(190, 230, 255, 0)');
                                    g.fillStyle = l;
                                    const n = 5 * k, m = 15 * k;
                                    poly(g, [[x + Math.sin(a) * n, y - Math.cos(a) * n], [x + Math.cos(a) * len + Math.sin(a) * m, y + Math.sin(a) * len - Math.cos(a) * m], [x + Math.cos(a) * len - Math.sin(a) * m, y + Math.sin(a) * len + Math.cos(a) * m], [x - Math.sin(a) * n, y + Math.cos(a) * n]], true);
                                    g.fill();
                                }
                                g.globalCompositeOperation = 'source-over';
                            }
                        });
                }
            }
            if (t > POUR[0] - 260 && t < POUR[1])
                for (let i = times(9); i--;) {
                    const h = p.t - v.t + 30, s = rnd(.24, .3), y0 = v.t - 24;
                    F.dot('s', p.x + (rnd(-1, 1) + rnd(-1, 1)) * 9 * k, y0, rnd(-6, 6), h / s - 350 * s, { ramp: RAMP.ice, r: rnd(.5, 1.6) * k, life: s, fall: 700, drag: 0, len: rnd(.002, .006), a: rnd(.5, 1) });
                    if (t > POUR[0])
                        F.dot('s', p.x + rnd(-14, 14) * k, p.t + rnd(0, 6), rnd(-190, 190), rnd(-190, -30), { ramp: RAMP.ice, r: rnd(.5, 1.4) * k, life: rnd(.3, .6), fall: 800 });
                }
            if (rock && t >= BANG) {
                const s = (t - BANG) / 1000;
                for (const b of bits) {
                    const G = 1500 * k, T1 = 2 * b.up / G, hop = s < T1 ? b.up * s - G * s * s / 2 : Math.max(0, (b.up * .36) * (s - T1) - G * (s - T1) ** 2 / 2), roll = Math.min(s, T1 + .28 * (1 - Math.exp(-(s - T1) * 5))), a = 1 - part(s, .72, 1.02);
                    if (a <= 0)
                        continue;
                    const x = p.x + b.c[0] + b.vx * roll, y = p.y + b.c[1] + b.vy * roll, big = 1.1 + hop / 260;
                    g.save();
                    g.globalAlpha = a;
                    g.translate(x, y - hop);
                    g.rotate(b.r * roll);
                    g.scale(big, big * (hop > 1 ? .55 + .45 * Math.abs(Math.cos(b.f * roll)) : 1));
                    g.save();
                    g.translate(0, 5 * k);
                    poly(g, b.pts, true);
                    g.fillStyle = '#35302e';
                    g.fill();
                    g.restore();
                    poly(g, b.pts, true);
                    g.save();
                    g.clip();
                    g.drawImage(rock, -b.c[0] - p.w / 2, -b.c[1] - p.h / 2, p.w, p.h);
                    g.restore();
                    g.strokeStyle = 'rgba(236, 230, 220, .55)';
                    g.lineWidth = 1;
                    g.stroke();
                    g.restore();
                }
            }
        } };
});
