// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/surge-b.js
import { part, mix, inn, out, both, rnd, clamp, press, shove, warm, seen } from '../kit.js';
import { ghosts, tug } from '../holds/world.js';
import { shot } from '../shot.js';
import { TAU, shake, frame, ball, put, hero, stagePoint, copy, sheet, many, pour, line, thud } from './surge-draw.js';
const high = (b, a) => a.w * b.p.h / b.p.w;
const hump = (t, a, z) => Math.sin(part(t, a, z) * Math.PI);
const around = (b, c) => b.w.list.filter((q) => q.el !== b.pic && !q.el.contains(b.pic) && !b.pic.contains(q.el)).sort((x, y) => Math.hypot(x.x - c.x, x.y - c.y) - Math.hypot(y.x - c.x, y.y - c.y));
const once = () => { const was = new Set(); return (key, on, f) => { if (on && !was.has(key)) {
    was.add(key);
    f();
} }; };
const burst = (b, c, n, colors, v, fall = 420) => { for (let i = 0; i < n; i++) {
    const f = i / n * TAU + rnd(-.2, .2), u = rnd(.3, 1) * v;
    b.F.dot('s', c.x, c.y, Math.cos(f) * u, Math.sin(f) * u, { ramp: [[.3, '#ffffff'], [1, colors[i % colors.length]]], r: rnd(.7, 1.9), life: rnd(.22, .55), drag: 2.6, fall, len: .025 });
} };
function aegis(g, s, sx, hit) {
    g.save();
    g.scale(s * sx, s);
    g.lineJoin = 'round';
    const body = (z) => { g.beginPath(); g.moveTo(-36 * z, -44 * z); g.quadraticCurveTo(0, -56 * z, 36 * z, -44 * z); g.bezierCurveTo(40 * z, 2 * z, 28 * z, 34 * z, 0, 54 * z); g.bezierCurveTo(-28 * z, 34 * z, -40 * z, 2 * z, -36 * z, -44 * z); g.closePath(); };
    const l = g.createLinearGradient(-36, -50, 36, 54);
    l.addColorStop(0, 'rgba(236, 246, 255, .82)');
    l.addColorStop(.5, 'rgba(150, 190, 255, .6)');
    l.addColorStop(1, 'rgba(120, 130, 240, .72)');
    body(1);
    g.fillStyle = l;
    g.fill();
    g.strokeStyle = '#f4f9ff';
    g.lineWidth = 3.4;
    g.stroke();
    body(.82);
    g.strokeStyle = 'rgba(70, 90, 190, .75)';
    g.lineWidth = 1.6;
    g.stroke();
    g.strokeStyle = 'rgba(240, 248, 255, .85)';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(0, -48);
    g.lineTo(0, 46);
    g.moveTo(-35, -10);
    g.lineTo(35, -10);
    g.stroke();
    g.strokeStyle = 'rgba(70, 90, 190, .5)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(3, -46);
    g.lineTo(3, 44);
    g.moveTo(-34, -7);
    g.lineTo(34, -7);
    g.stroke();
    ball(g, 0, -10, 12, '#dbe8ff');
    g.strokeStyle = 'rgba(70, 90, 190, .8)';
    g.lineWidth = 1.6;
    g.stroke();
    ball(g, -3, -13, 4, '#ffffff');
    for (const [x, y] of [[-25, -36], [25, -36], [-24, 14], [24, 14]])
        ball(g, x, y, 2.4, '#ffffff');
    if (hit > 0) {
        body(1);
        g.strokeStyle = `rgba(255, 255, 255, ${hit})`;
        g.lineWidth = 8 * hit;
        g.stroke();
    }
    g.restore();
}
const guard = (b) => {
    const { k, F, S, v } = b, DIR = [-.35, 2.7, .95], HIT = [1080, 1480, 1880], LEAVE = 2230, LAND = 2620, one = once();
    const ac = seen(S.app, '.vit-ac'), to = ac ? S.at(ac) : b.p;
    let kick = 0;
    const turn = (t) => t < HIT[0] ? mix(-4.6, DIR[0], both(part(t, 420, HIT[0] - 90))) : t < HIT[1] ? mix(DIR[0], DIR[1], both(part(t, HIT[0] + 90, HIT[1] - 90))) : mix(DIR[1], DIR[2] + TAU, both(part(t, HIT[1] + 90, HIT[2] - 90)));
    return hero(b, { back: LEAVE, tail: 700,
        pose(t, a) { HIT.forEach((h, i) => { const q = shake(part(t, h, h + 300), 1); a.x -= Math.cos(DIR[i]) * q * 5; a.r += q * .02; }); },
        step(t, dt, a) {
            const h = high(b, a), rx = a.w * .64, ry = h * .62;
            kick = Math.max(0, kick - dt * 6);
            HIT.forEach((at, i) => {
                const f = DIR[i], q = part(t, at - 330, at), c = { x: a.x + Math.cos(f) * rx, y: a.y + Math.sin(f) * ry };
                if (q > 0 && q < 1) {
                    const L = Math.max(v.w, 420 * k) * .8 + 60, d = L * (1 - inn(q, 1.3)) + 24 * k, x = c.x + Math.cos(f) * d, y = c.y + Math.sin(f) * d, g = b.hi;
                    g.save();
                    g.translate(x, y);
                    g.rotate(f + Math.PI);
                    const l = g.createLinearGradient(-70 * k, 0, 12 * k, 0);
                    l.addColorStop(0, 'rgba(150, 130, 255, 0)');
                    l.addColorStop(.7, '#a794ff');
                    l.addColorStop(1, '#ffffff');
                    g.fillStyle = l;
                    g.beginPath();
                    g.moveTo(-70 * k, 0);
                    g.lineTo(-4 * k, -4 * k);
                    g.lineTo(-7 * k, -9 * k);
                    g.lineTo(16 * k, 0);
                    g.lineTo(-7 * k, 9 * k);
                    g.lineTo(-4 * k, 4 * k);
                    g.closePath();
                    g.fill();
                    g.restore();
                    for (let j = many(60, dt); j--;)
                        F.spark(x, y, rnd(-40, 40), rnd(-40, 40), 'force', { fall: 0 });
                }
                one(`h${i}`, t >= at, () => { kick = 1; const p = { x: c.x + Math.cos(f) * 14 * k, y: c.y + Math.sin(f) * 14 * k }; for (let j = 0; j < 22; j++) {
                    const u = f + rnd(-1.25, 1.25), s = rnd(90, 420);
                    F.spark(p.x, p.y, Math.cos(u) * s, Math.sin(u) * s, 'force');
                } for (let j = 0; j < 6; j++) {
                    const u = f + rnd(-1, 1);
                    F.shard(p.x, p.y, Math.cos(u) * rnd(70, 200), Math.sin(u) * rnd(70, 200), rnd(2.4, 5) * k, ['#e6e0ff', '#7a63f0', '#ffffff']);
                } shove(S, p, { push: 7, far: 130, skip: (n) => n === b.pic }); });
            });
            const go = both(part(t, LEAVE, LAND));
            if (t < 420 || go >= 1) {
                one('on', go >= 1, () => { press(S, ac, 1); warm(S, ac); burst(b, to, 22, ['#a9c8ff', '#7a8cf0'], 190); b.turn(); });
                return;
            }
            const f = turn(t), front = Math.sin(f), near = i0(t), x = mix(a.x + Math.cos(f) * rx, to.x, go), y = mix(a.y + front * ry, to.y, go) - Math.sin(go * Math.PI) * 30, come = out(part(t, 420, 760));
            const g = front < -.12 && !near && go === 0 ? b.lo : b.hi, s = mix(.86 * k * mix(.4, 1, come), to.h / 112, go);
            g.save();
            g.translate(x - Math.cos(f) * kick * 9 * (1 - go) - (1 - come) * (a.w + v.w * .3), y - front * kick * 9 * (1 - go));
            g.rotate(Math.cos(f) * .16 * (1 - go));
            aegis(g, s, mix(clamp(.42 + .58 * Math.abs(front) + (near ? .2 : 0), .3, 1), 1, go), kick);
            g.restore();
        } });
    function i0(t) { return HIT.some((h) => Math.abs(t - h) < 110); }
};
function mug(g, s, r, fill, foam) {
    g.save();
    g.scale(s, s);
    g.lineJoin = g.lineCap = 'round';
    g.rotate(r);
    g.strokeStyle = '#3a2413';
    g.lineWidth = 9;
    const ear = () => { g.beginPath(); g.moveTo(16, -34); g.bezierCurveTo(36, -36, 36, -8, 16, -9); g.stroke(); };
    ear();
    g.strokeStyle = '#c4ccd6';
    g.lineWidth = 5;
    ear();
    const cup = () => { g.beginPath(); g.moveTo(-17, -44); g.lineTo(-19, 0); g.lineTo(19, 0); g.lineTo(17, -44); g.closePath(); };
    cup();
    const l = g.createLinearGradient(-19, 0, 19, 0);
    l.addColorStop(0, '#8a5a30');
    l.addColorStop(.35, '#c08a4e');
    l.addColorStop(1, '#6b4120');
    g.fillStyle = l;
    g.fill();
    g.save();
    g.beginPath();
    g.roundRect(-9, -38, 18, 31, 4);
    g.fillStyle = '#4b2e17';
    g.fill();
    g.clip();
    g.translate(0, -22);
    g.rotate(-r);
    g.fillStyle = '#f2ae3a';
    g.fillRect(-60, 17 - 36 * fill, 120, 90);
    g.fillStyle = '#ffd98a';
    g.fillRect(-60, 17 - 36 * fill, 120, 3);
    g.restore();
    g.strokeStyle = 'rgba(58, 36, 19, .6)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(-13, -43);
    g.lineTo(-14, 0);
    g.moveTo(13, -43);
    g.lineTo(14, 0);
    g.stroke();
    for (const y of [-40, -5]) {
        g.strokeStyle = '#3a2413';
        g.lineWidth = 6.4;
        g.beginPath();
        g.moveTo(-18, y);
        g.lineTo(18, y);
        g.stroke();
        g.strokeStyle = '#c4ccd6';
        g.lineWidth = 3.8;
        g.stroke();
    }
    cup();
    g.strokeStyle = '#3a2413';
    g.lineWidth = 2;
    g.stroke();
    if (foam > 0) {
        for (const [x, y, q] of [[-12, -46, 7], [-3, -50, 8.5], [7, -48, 8], [14, -45, 6], [-17, -40, 4.5]]) {
            ball(g, x, y, q * foam, '#fff6e0');
        }
        g.fillStyle = 'rgba(214, 176, 112, .5)';
        for (const [x, y] of [[-6, -46], [6, -44], [12, -43]]) {
            g.beginPath();
            g.arc(x, y, 2.6 * foam, 0, TAU);
            g.fill();
        }
    }
    g.restore();
}
const sober = (b) => {
    const { S, F, k, v, hi: g } = b, N = 3, T0 = 420, STEP = 640, BACK = T0 + N * STEP + 420, s = .96 * k, one = once();
    const top = [];
    return hero(b, { back: BACK, low: 14 * k,
        step(t, dt, a) {
            const h = high(b, a), lip = { x: a.x + a.w * .36, y: a.y + h * .2 }, pile = { x: a.x - a.w * .5 - 26 * k, y: a.y + h * .5 };
            for (let i = 0; i < N; i++) {
                const q = t - T0 - i * STEP;
                if (q < 0)
                    continue;
                const come = out(part(q, 0, 230), 2.4), tip = both(part(q, 210, 330)) * (1 - both(part(q, 560, 650))), drink = part(q, 300, 560), toss = part(q, 600, 900), y1 = pile.y - i * 45 * s;
                const fell = Math.max(0, t - BACK + 120 - (N - 1 - i) * 60) / 1000;
                one(`w${i}`, q > 560, () => {
                    const A = [1.6, 3.6, 6.4][i];
                    for (const { el } of around(b, a)) {
                        const d = Math.random() < .5 ? 1 : -1, u = A * rnd(.6, 1.1) * d, x = A * rnd(.7, 1.5);
                        S.move(el, [{ transform: 'none' }, { transform: `translate(${x}px, ${-A * .4}px) rotate(${u}deg)`, offset: .25 }, { transform: `translate(${-x}px, ${A * .4}px) rotate(${-u}deg)`, offset: .7 }, { transform: 'none' }], { duration: STEP * (i === N - 1 ? 1.2 : 1), easing: 'ease-in-out' });
                    }
                });
                if (drink > 0 && drink < 1)
                    for (let j = many(34, dt); j--;)
                        F.dot('d', lip.x + rnd(-4, 6), lip.y + 4, rnd(-20, 30), rnd(10, 50), { r: rnd(1, 2.4), c: ['#ffd98a', '#d98a22'], life: rnd(.3, .5), fall: 620 });
                const x0 = mix(v.l + v.w + 60 * k, lip.x + 24 * s, come), y0 = lip.y + 26 * s - (1 - come) * 50 * k;
                let x = mix(x0, pile.x, both(toss)), y = mix(y0, y1, both(toss)) - Math.sin(toss * Math.PI) * h * .95, r = -1.15 * tip + (toss < 1 ? both(toss) * -TAU : 0);
                if (toss >= 1) {
                    const w = shake(part(q, 900, 1150), 2) * .07;
                    r = w;
                    one(`c${i}`, true, () => { for (let j = 0; j < 7; j++)
                        F.puff('dust', pile.x + rnd(-14, 14), y1, rnd(-70, 70), rnd(-10, 10), 3, 10, .3, { lo: true }); shove(S, { x: pile.x, y: y1 }, { push: 3, far: 70 }); });
                }
                if (fell > 0) {
                    x -= 60 * k * fell * (N - i);
                    y += 1500 * fell * fell;
                    r -= fell * (3 + i);
                }
                if (y > S.h + 60)
                    continue;
                top[i] = { x, y };
                g.save();
                g.translate(x, y);
                mug(g, s, r, 1 - drink, 1 - part(q, 330, 480));
                g.restore();
            }
            one('end', t > BACK + 40, () => pour(b, a, ['#ffd98a', '#f2ae3a', '#fff6e0'], 24));
        } });
};
const bald = (b) => {
    const { hi: g, F, S } = b, W = b.card.width, H = b.card.height, u0 = W / 196, FLIP = 620, T0 = 800, BACK = 2850, one = once();
    const [rear, r] = sheet(W, H);
    {
        const h = H / u0;
        r.scale(u0, u0);
        r.beginPath();
        r.roundRect(2.6, 2.6, 190.8, h - 5.2, 18);
        r.save();
        r.clip();
        const l = r.createLinearGradient(0, 0, 0, h);
        l.addColorStop(0, '#2b2236');
        l.addColorStop(1, '#15101c');
        r.fillStyle = l;
        r.fillRect(0, 0, 196, h);
        r.translate(98, h * .43);
        r.lineJoin = 'round';
        r.beginPath();
        r.moveTo(-86, h);
        r.quadraticCurveTo(-80, 58, -30, 48);
        r.lineTo(30, 48);
        r.quadraticCurveTo(80, 58, 86, h);
        r.closePath();
        r.fillStyle = '#7d3540';
        r.fill();
        r.strokeStyle = '#2a1118';
        r.lineWidth = 1.5;
        r.stroke();
        const skin = r.createLinearGradient(-36, -40, 36, 40);
        skin.addColorStop(0, '#f1c6a0');
        skin.addColorStop(.6, '#d9a27a');
        skin.addColorStop(1, '#a86f50');
        r.beginPath();
        r.moveTo(-19, 22);
        r.lineTo(-24, 56);
        r.quadraticCurveTo(0, 66, 24, 56);
        r.lineTo(19, 22);
        r.closePath();
        r.fillStyle = '#b87f5e';
        r.fill();
        r.stroke();
        for (const d of [-1, 1]) {
            r.beginPath();
            r.ellipse(d * 40, 2, 7, 12, d * .15, 0, TAU);
            r.fillStyle = '#d99c78';
            r.fill();
            r.stroke();
        }
        r.beginPath();
        r.moveTo(-38, -4);
        r.bezierCurveTo(-42, -58, 42, -58, 38, -4);
        r.bezierCurveTo(37, 24, 22, 40, 0, 40);
        r.bezierCurveTo(-22, 40, -37, 24, -38, -4);
        r.closePath();
        r.fillStyle = skin;
        r.fill();
        r.stroke();
        {
            r.save();
            r.clip();
            const d = r.createRadialGradient(-14, -24, 8, -4, -8, 58);
            d.addColorStop(0, 'rgba(255, 214, 160, .35)');
            d.addColorStop(.45, 'rgba(120, 62, 40, .08)');
            d.addColorStop(1, 'rgba(52, 20, 26, .72)');
            r.fillStyle = d;
            r.fillRect(-60, -60, 120, 120);
            r.restore();
        }
        r.strokeStyle = 'rgba(120, 66, 44, .45)';
        r.lineWidth = 1.6;
        for (const d of [-1, 1]) {
            r.beginPath();
            r.moveTo(d * 7, 31);
            r.quadraticCurveTo(d * 9, 42, d * 13, 50);
            r.stroke();
        }
        r.fillStyle = 'rgba(255, 240, 222, .75)';
        r.beginPath();
        r.ellipse(-13, -28, 9, 5, -.5, 0, TAU);
        r.fill();
        r.beginPath();
        r.moveTo(-34, 54);
        r.quadraticCurveTo(0, 44, 34, 54);
        r.lineTo(40, 68);
        r.quadraticCurveTo(0, 56, -40, 68);
        r.closePath();
        r.fillStyle = '#964552';
        r.fill();
        r.strokeStyle = '#2a1118';
        r.lineWidth = 2;
        r.stroke();
        r.restore();
        r.beginPath();
        r.roundRect(2.6, 2.6, 190.8, h - 5.2, 18);
        r.strokeStyle = '#d9b675';
        r.lineWidth = 2.6;
        r.stroke();
    }
    const N = 62, L = Array.from({ length: N }, (_, i) => { const row = Math.floor(i / 11), u = ((i % 11) + .5) / 11 * 2 - 1, last = i === N - 1; return { x: last ? 1 : u * 39 * Math.sqrt(1 - (row / 6.2 - .16) ** 2 * .55), y: last ? -45 : mix(-42, 20, row / 5) + u * u * 14, a: last ? -1.5 : 1.57 + u * -.55 + rnd(-.12, .12), l: last ? 36 : rnd(26, 38), w: last ? 2.8 : rnd(4.6, 6.4), c: ['#5a3a26', '#6d4830', '#7f573a', '#4a2f20'][i % 4], at: last ? 2330 : T0 + 80 + (5 - row) * 110 + rnd(0, 480), px: rnd(-1, 1), s: rnd(3, 6), ph: rnd(0, 6), row, last }; }).sort((x, y) => y.row - x.row);
    const lock = (q, z, bend) => { const { l, w } = q; g.beginPath(); g.moveTo(0, -w * .5); g.quadraticCurveTo(l * .5, -w * .9 + bend * .5, l, bend); g.quadraticCurveTo(l * .5, w * .9 + bend * .5, 0, w * .5); g.closePath(); g.fillStyle = q.c; g.fill(); if (!q.last) {
        g.strokeStyle = 'rgba(30, 16, 10, .5)';
        g.lineWidth = 1 / z;
        g.stroke();
    } };
    return hero(b, { back: BACK,
        src: (t) => (t > FLIP && t < BACK - 90 ? rear : b.card),
        pose(t, a) {
            const f = part(t, FLIP - 130, FLIP + 130), z = part(t, BACK - 220, BACK + 40);
            a.sx = f < 1 ? Math.max(.03, Math.abs(Math.cos(f * Math.PI))) : z > 0 && z < 1 ? Math.max(.03, Math.abs(Math.cos(z * Math.PI))) : 1;
            a.sy = 1 - .035 * hump(t, 2420, 2700);
        },
        step(t, dt, a) {
            if (t < FLIP)
                return;
            const z = a.w / 196, h = high(b, a), y0 = a.y - h * .07, floor = a.y + h * .5, GO = BACK - 170;
            L.forEach((q, i) => {
                const f = Math.max(0, t - q.at) / 1000, away = inn(part(t, GO + i * 2, GO + 300 + i * 2), 1.7);
                if (away >= 1)
                    return;
                const lift = q.last ? hump(t, 2050, 2330) : 0, sx = f ? 1 : a.sx, X0 = a.x + q.x * z * a.sx, Y0 = y0 + q.y * z;
                let x = X0, y = Y0, r0 = q.a + (q.last ? Math.sin(t / 45) * .22 * (t > 1900 ? 1 : .2) - lift * .1 : Math.sin(t / 210 + q.ph) * .03);
                if (f > 0) {
                    const V = q.last ? 90 : 330, land = floor + 4 + (i % 5) * 1.6 - (1 - Math.abs(q.px)) * 11, y1 = Y0 + V * f * f * 1.6 + (q.last ? 30 * f : 0);
                    y = Math.min(y1, land);
                    const s = part(y, Y0, land);
                    x += Math.sin(f * q.s * 1.6 + q.ph) * 13 * z * (1 - s * .5) + q.px * 44 * z * s;
                    r0 = mix(r0, q.px * .5 + (i % 2 ? Math.PI : 0), s);
                }
                g.save();
                g.translate(mix(x, b.row.x + q.px * b.row.w * .3, away), mix(y, b.row.y, away) - Math.sin(away * Math.PI) * 40);
                g.rotate(r0 + away * 4);
                g.scale(z * sx * (1 - away * .75), z * (1 - away * .75));
                lock(q, z, q.last ? Math.sin(t / 60) * 7 : Math.cos(q.a) * 9);
                g.restore();
            });
            one('end', t > GO + 240, () => S.when(S.now + 60, () => b.turn()));
            if (t > T0 && t < 1900)
                for (let i = many(12, dt); i--;)
                    F.dot('s', a.x + rnd(-40, 40) * z, y0 + rnd(-10, 40) * z, rnd(-14, 14), rnd(20, 60), { ramp: [[1, '#8a6245']], r: .5, life: rnd(.4, .7), len: .06, fall: 60 });
        } });
};
function palm(g, s) {
    g.beginPath();
    g.ellipse(0, 12 * s, 17 * s, 19 * s, 0, 0, TAU);
    for (const [x, y, L, a] of [[-14, -6, 27, -.22], [-5, -9, 33, -.06], [5, -9, 31, .07], [14, -5, 24, .24]]) {
        g.save();
        g.translate(x * s, y * s);
        g.rotate(a);
        g.roundRect(-3.9 * s, -L * s, 7.8 * s, L * s, 3.9 * s);
        g.restore();
    }
    g.save();
    g.translate(15 * s, 14 * s);
    g.rotate(.95);
    g.roundRect(-4.3 * s, -27 * s, 8.6 * s, 27 * s, 4.3 * s);
    g.restore();
}
const ember = (b) => {
    const { k, hi: g, F } = b, PW = 132 * k, PH = 172 * k, D = 2, [cv, m] = sheet(PW * D, PH * D), [paper, q] = sheet(PW * D, PH * D), TOUCH = 960, OFF = 1130, FIRE = 1330, END = 2350, one = once(), ph = Array.from({ length: 5 }, () => rnd(0, 9));
    {
        q.scale(D, D);
        q.beginPath();
        for (let i = 0; i <= 60; i++) {
            const u = i / 60 * 4, e = Math.floor(u) % 4, f = u % 1, j = rnd(1, 4);
            const [x, y] = [[f * PW, j], [PW - j, f * PH], [PW - f * PW, PH - j], [j, PH - f * PH]][e];
            q.lineTo(clamp(x, j, PW - j), clamp(y, j, PH - j));
        }
        q.closePath();
        const l = q.createLinearGradient(0, 0, PW, PH);
        l.addColorStop(0, '#f6e9c9');
        l.addColorStop(1, '#d9bf8c');
        q.fillStyle = l;
        q.fill();
        q.strokeStyle = '#8a6a3a';
        q.lineWidth = 1.4;
        q.stroke();
        q.strokeStyle = 'rgba(96, 66, 32, .45)';
        q.lineWidth = 1.7;
        for (let i = 0; i < 9; i++) {
            q.beginPath();
            const y = PH * (.1 + i * .095);
            for (let x = PW * .12; x < PW * (i % 4 === 3 ? .6 : .88); x += 7)
                q.lineTo(x, y + Math.sin(x * .9 + i) * 1.5);
            q.stroke();
        }
    }
    const c = { x: PW * .42, y: PH * .5 };
    const hole = (R, t) => { m.beginPath(); for (let i = 0; i <= 64; i++) {
        const a = i / 64 * TAU, r = R * (1 + .13 * Math.sin(a * 3 + ph[0]) + .07 * Math.sin(a * 7 + ph[1]) + .035 * Math.sin(a * 17 + ph[2] + t / 300));
        m.lineTo(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r * 1.15);
    } m.closePath(); };
    return hero(b, { back: 2420,
        pose(t, a) { const side = both(part(t, 380, 620)) * (1 - both(part(t, 2300, 2500))), lean = both(part(t, TOUCH - 170, TOUCH)) * (1 - both(part(t, OFF, OFF + 210))); a.x += (-62 + 66 * lean) * k * side; a.r = .06 * lean; a.sx = 1 - .04 * hump(t, TOUCH, TOUCH + 130); },
        step(t, dt, a) {
            const come = out(part(t, 420, 700), 2.4);
            if (come <= 0 || t > END + 60)
                return;
            const hold = stagePoint(b), push = shake(part(t, TOUCH, TOUCH + 600), 2), x = hold.x + 82 * k + push * 7, y = mix(-PH, a.y + 4, come) + Math.sin(t / 340) * 3, r = -.05 + push * .05 + Math.sin(t / 420) * .015;
            const burn = part(t, FIRE, END), R = burn > 0 ? mix(20 * k, PH * .92, inn(burn, 1.25)) : 0, glow = part(t, TOUCH + 60, OFF + 120);
            m.setTransform(D, 0, 0, D, 0, 0);
            m.globalCompositeOperation = 'source-over';
            m.clearRect(0, 0, PW, PH);
            m.drawImage(paper, 0, 0, PW, PH);
            m.globalCompositeOperation = 'source-atop';
            if (R) {
                hole(R + 11 * k, t);
                m.fillStyle = 'rgba(150, 84, 34, .55)';
                m.fill();
                hole(R + 6 * k, t);
                m.fillStyle = '#c2401a';
                m.fill();
                hole(R + 3.4 * k, t);
                m.fillStyle = '#ff9a3c';
                m.fill();
                hole(R + 1.4 * k, t);
                m.fillStyle = '#fff1b8';
                m.fill();
                m.globalCompositeOperation = 'destination-out';
                hole(R, t);
                m.fill();
            }
            if (glow > 0 && R < PH * .4) {
                m.save();
                m.globalCompositeOperation = R ? 'destination-over' : 'source-atop';
                m.globalAlpha = R ? 0 : glow;
                m.translate(c.x, c.y);
                m.rotate(.12);
                palm(m, 1.02 * k);
                m.fillStyle = '#d9581e';
                m.fill();
                m.scale(.9, .9);
                palm(m, .98 * k);
                m.fillStyle = '#ffb04a';
                m.fill();
                m.scale(.72, .74);
                palm(m, .98 * k);
                m.fillStyle = `rgba(255, 244, 190, ${.65 + .25 * Math.sin(t / 60)})`;
                m.fill();
                m.restore();
            }
            const under = t < OFF + 90 ? b.lo : g;
            for (let i = 0; i < 4; i++) {
                b.lo.fillStyle = `rgba(6, 4, 10, ${.06 * come * (1 - part(t, OFF, FIRE + 40))})`;
                b.lo.fillRect(x - PW / 2 + 5 + i * 2, y - PH / 2 + 8 + i * 2, PW - i * 4, PH - i * 4);
            }
            under.save();
            under.translate(x, y);
            under.rotate(r);
            under.drawImage(cv, -PW / 2, -PH / 2, PW, PH);
            under.restore();
            const at = (X, Y) => ({ x: x + (X - PW / 2), y: y + (Y - PH / 2) });
            if (glow > 0 && !R)
                for (let i = many(26, dt); i--;) {
                    const p = at(c.x + rnd(-16, 16) * k, c.y + rnd(-26, 26) * k);
                    F.spark(p.x, p.y, rnd(-10, 10), rnd(-70, -20), 'fire', { fall: -50 });
                }
            if (R)
                for (let i = many(120, dt); i--;) {
                    const f = rnd(0, TAU), X = c.x + Math.cos(f) * R, Y = c.y + Math.sin(f) * R * 1.15;
                    if (X < 0 || Y < 0 || X > PW || Y > PH)
                        continue;
                    const p = at(X, Y);
                    if (i % 3 === 0)
                        F.puff('fire', p.x, p.y, rnd(-14, 14), rnd(-95, -45), 3 * k, rnd(9, 17) * k, rnd(.2, .4));
                    else
                        F.spark(p.x, p.y, rnd(-34, 34), rnd(-130, -30), 'fire', { fall: -70 });
                }
            one('t', t > TOUCH, () => { for (let i = 0; i < 12; i++)
                F.spark(x - PW * .3, y + rnd(-30, 30), rnd(-60, 120), rnd(-120, 20), 'fire'); });
            one('end', t > END - 60, () => { for (let i = 0; i < 14; i++)
                F.dot('d', x + rnd(-.45, .45) * PW, y + rnd(-.45, .45) * PH, rnd(-30, 30), rnd(-50, 10), { r: rnd(1.2, 2.6), c: ['#e9d6ae', '#a88a5c'], life: rnd(.5, .9), fall: 90 }); pour(b, { x, y }, ['#ffd977', '#ff8f33', '#fff1b8'], 30); });
        } });
};
function goblet(g, s, crack) {
    g.save();
    g.scale(s, s);
    g.lineJoin = g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-17, -66);
    g.bezierCurveTo(-19, -36, -9, -28, -3, -25);
    g.lineTo(-2.4, -6);
    g.quadraticCurveTo(-13, -4, -14, 0);
    g.lineTo(14, 0);
    g.quadraticCurveTo(13, -4, 2.4, -6);
    g.lineTo(3, -25);
    g.bezierCurveTo(9, -28, 19, -36, 17, -66);
    g.closePath();
    const l = g.createLinearGradient(-18, 0, 18, 0);
    l.addColorStop(0, 'rgba(226, 244, 255, .72)');
    l.addColorStop(.45, 'rgba(150, 196, 226, .34)');
    l.addColorStop(1, 'rgba(210, 236, 255, .66)');
    g.fillStyle = l;
    g.fill();
    g.strokeStyle = '#eef9ff';
    g.lineWidth = 2;
    g.stroke();
    g.beginPath();
    g.ellipse(0, -66, 17, 4, 0, 0, TAU);
    g.stroke();
    g.beginPath();
    g.moveTo(-15.6, -52);
    g.bezierCurveTo(-13, -36, -7, -31, 0, -30);
    g.bezierCurveTo(7, -31, 13, -36, 15.6, -52);
    g.closePath();
    g.fillStyle = 'rgba(190, 44, 74, .85)';
    g.fill();
    if (crack > 0) {
        g.strokeStyle = '#ffffff';
        g.lineWidth = 1.5;
        for (const c of [[[-17, -60], [-8, -55], [-10, -46], [1, -42], [-2, -33]], [[17, -58], [7, -50], [10, -41], [3, -34], [5, -28]], [[-3, -62], [1, -54], [-3, -48], [1, -42]]]) {
            line(g, c, crack);
            g.stroke();
        }
    }
    g.restore();
}
const scream = (b) => {
    const { S, F, k, v, hi: g } = b, IN = 520, CRY = 960, HUSH = 2250, BREAK = 1960, one = once(), RI = Array.from({ length: 15 }, (_, i) => CRY + i * 86), wide = v.w > 700, m = stagePoint(b);
    const T = b.w.near(wide ? m.x + 330 : v.l + v.w * .76, m.y + m.h * .5 + (wide ? 120 : 150) * k, []), c = T ? { x: T.x + T.w * .12, y: Math.max(T.t + 2, m.y + m.h * .5 + 74 * k) } : { x: m.x + 120, y: m.y + 200 }, s = 1.05 * k;
    return hero(b, { back: 2620,
        pose(t, a) {
            const u = out(part(t, IN, CRY - 60)) * (1 - part(t, CRY - 60, CRY)), on = part(t, CRY - 40, CRY + 40) * (1 - part(t, HUSH, HUSH + 120)), pant = Math.sin(part(t, HUSH + 140, 2620) * Math.PI * 4) * (1 - part(t, HUSH + 140, 2700));
            a.sx = 1 - .05 * u + .05 * on;
            a.sy = 1 + .08 * u - .05 * on + .025 * pant;
            a.r = -.06 * u + on * (.03 + Math.sin(t / 9) * .012);
            a.x += on * Math.sin(t / 7) * 2.2;
            a.y += on * 5;
        },
        step(t, dt, a) {
            const h = high(b, a), o = { x: a.x, y: a.y + h * .16 }, L = Math.hypot(v.w, v.h);
            if (t > IN && t < CRY - 60)
                for (let i = many(70, dt); i--;) {
                    const f = rnd(0, TAU), r = rnd(110, 170) * k;
                    F.dot('s', o.x + Math.cos(f) * r, o.y + Math.sin(f) * r, 0, 0, { ramp: [[1, '#d2e0f2']], r: rnd(.6, 1.2), life: .18, len: .012, to: { ...o, k: 60 } });
                }
            one('cry', t > CRY, () => {
                for (const p of around(b, o)) {
                    const dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy) || 1, f = 17 * Math.exp(-d / 300);
                    if (f < .8)
                        continue;
                    const X = dx / d * f, Y = dy / d * f, kf = [{ transform: 'none' }];
                    for (let i = 0; i < 16; i++)
                        kf.push({ transform: `translate(${(X * rnd(.75, 1.15)).toFixed(1)}px, ${(Y * rnd(.75, 1.15)).toFixed(1)}px) rotate(${rnd(-.8, .8).toFixed(2)}deg)` });
                    kf.push({ transform: `translate(${(-X * .2).toFixed(1)}px, ${(-Y * .2).toFixed(1)}px)` }, { transform: 'none' });
                    S.move(p.el, kf, { duration: HUSH - CRY + 200, delay: d * .35 });
                }
            });
            g.save();
            g.beginPath();
            g.rect(v.l, v.t, v.w, v.h);
            g.clip();
            RI.forEach((at, i) => { const q = (t - at) / 620; if (q <= 0 || q >= 1)
                return; const R = a.w * .5 + out(q, 1.4) * Math.min(L, 620 * k), al = (1 - q) * .8; for (const [w, f, c] of ([[15, .16, '190, 212, 244'], [7, .3, '214, 230, 250'], [2.8, .9, '255, 255, 255']])) {
                g.beginPath();
                for (let j = 0; j <= 72; j++) {
                    const u = j / 72 * TAU, r = R + Math.sin(u * 11 + i * 2 + t / 40) * 2.4 * (1 - q);
                    g.lineTo(o.x + Math.cos(u) * r, o.y + Math.sin(u) * r * .92);
                }
                g.strokeStyle = `rgba(${c}, ${(al * f).toFixed(3)})`;
                g.lineWidth = w * k;
                g.stroke();
            } });
            g.restore();
            if (T && t < BREAK) {
                const come = out(part(t, 330, 560), 3), ring = part(t, CRY + 120, BREAK);
                g.save();
                g.translate(c.x + Math.sin(t / 8) * 2.6 * ring, c.y);
                g.rotate(Math.sin(t / 11) * .05 * ring);
                g.scale(come, come);
                goblet(g, s, part(t, 1680, 1930));
                g.restore();
            }
            one('b', !!T && t > BREAK, () => { const p = { x: c.x, y: c.y - 42 * s }; for (let i = 0; i < 26; i++) {
                const f = rnd(-2.8, .3), u = rnd(60, 300);
                F.shard(p.x + rnd(-13, 13) * s, p.y + rnd(-22, 22) * s, Math.cos(f) * u + 60, Math.sin(f) * u, rnd(2.4, 6) * k, ['#eaf7ff', '#8fbfda', '#ffffff']);
            } for (let i = 0; i < 18; i++)
                F.dot('d', p.x + rnd(-10, 10), p.y, rnd(-120, 160), rnd(-190, -20), { r: rnd(1.4, 3.6), c: ['#e05a78', '#a3203e'], life: rnd(.4, .7), fall: 700 }); burst(b, p, 14, ['#cfe6ff'], 260); });
            one('end', t > 2500, () => pour(b, o, ['#ffffff', '#cfe0f6', '#95a6bd'], 24));
        } });
};
function fork(a, z, j) {
    const d = Math.hypot(z.x - a.x, z.y - a.y), n = Math.max(6, Math.round(d / 20)), nx = -(z.y - a.y) / d, ny = (z.x - a.x) / d, L = [[a.x, a.y]], all = [L];
    for (let i = 1; i < n; i++) {
        const u = i / n, o = rnd(-1, 1) * j * Math.sin(u * Math.PI) ** .6;
        L.push([mix(a.x, z.x, u) + nx * o, mix(a.y, z.y, u) + ny * o]);
    }
    L.push([z.x, z.y]);
    for (let i = 0; i < 5; i++) {
        let [x, y] = L[1 + Math.floor(Math.random() * (n - 2))], f = Math.atan2(z.y - a.y, z.x - a.x) + rnd(-1.1, 1.1);
        const l = [[x, y]];
        for (let q = 0; q < 5; q++) {
            f += rnd(-.7, .7);
            x += Math.cos(f) * rnd(7, 15);
            y += Math.sin(f) * rnd(7, 15);
            l.push([x, y]);
        }
        all.push(l);
    }
    return all;
}
const bolt = (g, l, w, q) => { g.lineCap = g.lineJoin = 'round'; for (const [z, c] of ([[3.4, 'rgba(77, 134, 255, .45)'], [1.9, '#a9dcff'], [.8, '#ffffff']]))
    l.forEach((x, i) => { g.strokeStyle = c; g.lineWidth = w * z * (i ? .5 : 1); line(g, x, q); g.stroke(); }); };
const thunder = (b) => {
    const { S, F, k, v, hi: g } = b, HIT = [1160, 1390, 1620], wide = v.w > 700, m = stagePoint(b), one = once(), out3 = wide ? [[1.7, .25], [-1.5, .7], [.9, 1.15]] : [[-.55, 1.35], [.62, .95], [.35, 2]];
    const skip = [];
    const to = out3.map(([x, y]) => { const X = clamp(m.x + x * m.w, v.l + 40, v.l + v.w - 40), Y = Math.min(m.y + y * m.h, v.t + v.h - 60), q = b.w.near(X, Y, skip); if (q)
        skip.push(q); return q || { x: X, y: Y, l: X - 40, t: Y - 20, w: 80, h: 40, el: (null) }; });
    const path = [];
    let now = { l: [], n: -1 };
    return hero(b, { back: 2100, tail: 300,
        pose(t, a) { const q = part(t, 520, HIT[0]); if (t < HIT[0]) {
            a.x += Math.sin(t / 8) * 2.4 * q;
            a.sx = a.sy = 1 + .03 * q;
        } HIT.forEach((h, i) => { const s = shake(part(t, h, h + 260), 1.5); a.x -= Math.sign(to[i].x - a.x) * s * 9; a.r -= Math.sign(to[i].x - a.x) * s * .05; }); },
        step(t, dt, a) {
            const h = high(b, a), W = a.w / 2, H = h / 2;
            const rim = (u) => { const p = ((u % 1) + 1) % 1 * (W + H) * 4; return p < 2 * W ? { x: a.x - W + p, y: a.y - H } : p < 2 * W + 2 * H ? { x: a.x + W, y: a.y - H + p - 2 * W } : p < 4 * W + 2 * H ? { x: a.x + W - (p - 2 * W - 2 * H), y: a.y + H } : { x: a.x - W, y: a.y + H - (p - 4 * W - 2 * H) }; };
            const beat = Math.floor(t / 45);
            const load = part(t, 480, HIT[0]) * (t < HIT[2] ? 1 : 0);
            if (load > 0) {
                if (now.n !== beat) {
                    now = { n: beat, l: Array.from({ length: Math.ceil(load * 6) }, () => { const u = Math.random(), l = []; for (let i = 0; i < 6; i++) {
                            const p = rim(u + i * .022);
                            l.push([p.x + rnd(-6, 6), p.y + rnd(-6, 6)]);
                        } return l; }) };
                }
                bolt(g, now.l, 1.5 * k, 1);
                for (let i = many(50 * load, dt); i--;) {
                    const p = rim(Math.random());
                    F.spark(p.x, p.y, rnd(-70, 70), rnd(-90, 30), 'elec');
                }
            }
            HIT.forEach((at, i) => {
                const s = t - at, z = to[i];
                if (s < 0 || s > 420)
                    return;
                const f = Math.atan2(z.y - a.y, z.x - a.x), e = Math.min(W / Math.abs(Math.cos(f) || .001), H / Math.abs(Math.sin(f) || .001)), from = { x: a.x + Math.cos(f) * e * .96, y: a.y + Math.sin(f) * e * .96 };
                one(`h${i}`, true, () => { tug(S, z.el, (z.x - from.x) / 30, 11, 340, i % 2 ? 2.4 : -2.4); shove(S, z, { push: 10, far: 120, skip: (n) => n === z.el || n === b.pic }); burst(b, z, 30, ['#a9dcff', '#4d86ff'], 420); for (let j = 0; j < 7; j++)
                    F.shard(z.x, z.y, rnd(-170, 170), rnd(-160, 40), rnd(1.8, 3.8), ['#eaf6ff', '#6f9cff', '#ffffff']); if (i === 2)
                    b.turn(); });
                const seed = s < 90 ? 0 : s > 130 && s < 200 ? 1 : -1;
                if (seed >= 0) {
                    one(`p${i}${seed}`, true, () => { path[i] = fork(from, z, 22 * k); });
                    bolt(g, path[i], (seed ? 1.5 : 2.4) * k, part(s, 0, 28));
                }
                if (s > 30 && z.el && beat % 2 === 0) {
                    const l = [], u = rnd(0, 1);
                    for (let j = 0; j < 7; j++) {
                        const p = ((u + j * .05) % 1) * 2;
                        l.push([z.l + (p < 1 ? p : 2 - p) * z.w, (p < 1 ? z.t : z.t + z.h) + rnd(-4, 4)]);
                    }
                    if (Math.abs(l[0][1] - l[6][1]) < 12)
                        bolt(g, [l], 1.1 * k, 1);
                }
            });
        } });
};
function lump(g, kind, r, d, t) {
    g.save();
    if (d) {
        g.beginPath();
        g.rect(d < 0 ? -r * 3 : 0, -r * 3, r * 3, r * 6);
        g.clip();
    }
    g.lineJoin = 'round';
    if (kind === 0) {
        for (const [z, c] of ([[1.25, '#c2401a'], [1, '#ff8f33'], [.68, '#ffd977'], [.36, '#fffbe6']])) {
            g.beginPath();
            for (let i = 0; i <= 26; i++) {
                const a = i / 26 * TAU, up = Math.max(0, -Math.sin(a)), q = r * z * (1 + up * .55 + Math.sin(a * 5 + t / 40 + z * 4) * .1);
                g.lineTo(Math.cos(a) * q * (1 - up * .12), Math.sin(a) * q);
            }
            g.closePath();
            g.fillStyle = c;
            g.fill();
        }
    }
    else {
        const n = kind === 1 ? 7 : 9, C = kind === 1 ? ['#ffffff', '#cfe6ff', '#9cc6f2', '#7fb0e6'] : ['#b9b0a6', '#978d84', '#7a716a', '#655c57'], pt = (i) => { const a = i / n * TAU - 1.2, q = r * (1 + ((i * 7) % 5) / 5 * .28 - .12); return [Math.cos(a) * q, Math.sin(a) * q]; };
        for (let i = 0; i < n; i++) {
            const [x, y] = pt(i), [X, Y] = pt((i + 1) % n);
            g.beginPath();
            g.moveTo(-r * .16, -r * .18);
            g.lineTo(x, y);
            g.lineTo(X, Y);
            g.closePath();
            g.fillStyle = C[(i * 3 + 1) % 4];
            g.fill();
            g.strokeStyle = C[(i * 3 + 1) % 4];
            g.lineWidth = .8;
            g.stroke();
        }
        g.beginPath();
        for (let i = 0; i <= n; i++) {
            const [x, y] = pt(i % n);
            g.lineTo(x, y);
        }
        g.strokeStyle = kind === 1 ? '#4f86c0' : '#3a332f';
        g.lineWidth = 2;
        g.stroke();
    }
    if (d) {
        g.strokeStyle = kind === 0 ? '#fffbe6' : '#ffffff';
        g.lineWidth = 2.6;
        g.beginPath();
        g.moveTo(0, -r * 1.05);
        g.lineTo(0, r);
        g.stroke();
    }
    g.restore();
}
const halved = (b) => {
    const { S, F, k, v, hi: g } = b, HIT = [980, 1440, 1900], ANG = [-2.25, -.75, -1.62], R = 31 * k, one = once(), DUST = [['#ffd977', '#c2401a'], ['#e6f2ff', '#8fb8e6'], ['#b9b0a6', '#7a716a']];
    return hero(b, { back: 2480, low: 50 * k,
        pose(t, a) { HIT.forEach((h, i) => { const q = hump(t, h + 40, h + 240); a.sy -= .055 * q; a.x -= Math.cos(ANG[i]) * 6 * q; a.r -= Math.cos(ANG[i]) * .03 * q; }); },
        step(t, dt, a) {
            const h = high(b, a);
            HIT.forEach((at, i) => {
                const f = ANG[i], s = t - at, side = i % 2 ? 1 : -1;
                if (s < -420 || s > 620)
                    return;
                const e = Math.min(a.w / 2 / Math.abs(Math.cos(f) || .001), h / 2 / Math.abs(Math.sin(f))), c = { x: a.x + Math.cos(f) * e, y: a.y + Math.sin(f) * e }, L = Math.max(v.w, 500) + 80, rot = f + Math.PI / 2;
                if (s < 0) {
                    const d = L * (1 - inn(part(s, -420, 0), 1.25)) + R, x = c.x + Math.cos(f) * d, y = c.y + Math.sin(f) * d;
                    g.save();
                    g.translate(x, y);
                    g.rotate(rot);
                    lump(g, i, R, 0, t);
                    g.restore();
                    for (let j = many(70, dt); j--;)
                        F.spark(x + rnd(-1, 1) * R * .7, y + rnd(-1, 1) * R * .7, Math.cos(f) * rnd(40, 200), Math.sin(f) * rnd(40, 200), ['fire', 'ice', 'steel'][i] === 'steel' ? 'gold' : ['fire', 'elec'][i], { fall: 0 });
                    return;
                }
                one(`h${i}`, true, () => { shove(S, c, { push: 5, far: 110, skip: (n) => n === b.pic }); burst(b, { x: c.x + Math.cos(f) * R, y: c.y + Math.sin(f) * R }, 20, DUST[i], 300); });
                const cut = 1 - part(s, 0, 170);
                if (cut > 0) {
                    g.save();
                    g.translate(c.x, c.y);
                    g.rotate(rot);
                    g.strokeStyle = '#fff6dc';
                    g.lineWidth = 4 * cut * k;
                    g.beginPath();
                    g.moveTo(0, R * .2);
                    g.lineTo(0, -R * 2.6);
                    g.stroke();
                    g.restore();
                }
                const gone = part(s, 40, 330), nx = Math.cos(rot) * side, ny = Math.sin(rot) * side;
                if (gone < 1) {
                    g.save();
                    g.translate(c.x + Math.cos(f) * R + nx * gone * 46 * k, c.y + Math.sin(f) * R + ny * gone * 46 * k - hump(gone, 0, 1) * 12);
                    g.rotate(rot + side * gone * .8);
                    g.globalAlpha = 1 - gone * .3;
                    g.scale(1 - gone * .75, 1 - gone * .75);
                    lump(g, i, R, side, t);
                    g.restore();
                    for (let j = many(130, dt); j--;)
                        F.dot('s', c.x + Math.cos(f) * R + nx * gone * 46 * k + rnd(-1, 1) * R * .7, c.y + Math.sin(f) * R + ny * gone * 46 * k + rnd(-1, 1) * R * .7, nx * 40 + rnd(-30, 30), rnd(-20, 60), { ramp: [[1, DUST[i][j % 2]]], r: rnd(.7, 1.8), life: rnd(.3, .6), fall: 260 });
                }
                const land = part(s, 0, 60), roll = part(s, 110, 560), dir = Math.cos(f) < -.3 ? -1 : Math.cos(f) > .3 ? 1 : -side, X = mix(c.x + Math.cos(f) * R * (1 - land * .75) - nx * R * .3, a.x + dir * (a.w / 2 + R * 1.25), out(roll, 2.2)), Y = c.y + Math.sin(f) * R * (1 - land * .75) - ny * R * .3 + inn(roll, 2) * (h * 1.3) - hump(roll, 0, .6) * 26 * k;
                one(`k${i}`, s > 60, () => { for (let j = 0; j < 9; j++)
                    F.puff('dust', c.x, c.y, rnd(-110, 110), rnd(-60, 20), 4, 13, .3); });
                const thin = part(roll, .55, 1);
                if (thin < 1) {
                    g.save();
                    g.translate(X, Y);
                    g.rotate(rot + dir * roll * 3.4);
                    g.scale(1 - thin, 1 - thin);
                    lump(g, i, R, -side, t);
                    g.restore();
                    if (roll > .5)
                        for (let j = many(60, dt); j--;)
                            F.spark(X, Y, rnd(-60, 60), rnd(-50, 30), i === 0 ? 'fire' : i === 1 ? 'elec' : 'gold');
                }
            });
            one('end', t > 2320, () => pour(b, a, ['#fff6dc', '#ffd977', '#cfe6ff'], 26));
        } });
};
const radiant = (b) => {
    const { S, F, k, v, lo, hi: g } = b, UP = 560, FULL = 1080, DIM = 2360, one = once(), L = around(b, stagePoint(b)).filter((q) => q.y > v.t), R = Math.min(330 * k, Math.max(v.w, v.h) * .7);
    return hero(b, { back: 2480, low: 30 * k, shade: (t) => 1 - part(t, UP - 200, UP + 200) + part(t, DIM, DIM + 200),
        pose(t, a) { const s = part(t, FULL - 200, DIM); a.x += Math.sin(s * TAU) * 34 * k; a.y += Math.sin(s * TAU * 2) * 9 * k - 6 * k * hump(t, UP, DIM); },
        over(q, w, h, t) {
            const on = both(part(t, UP, FULL)) * (1 - both(part(t, DIM - 60, DIM + 260)));
            if (on <= 0)
                return;
            q.save();
            frame(q, w, h);
            q.clip();
            q.globalCompositeOperation = 'soft-light';
            q.globalAlpha = on;
            q.fillStyle = '#ffe2a0';
            q.fillRect(-w / 2, -h / 2, w, h);
            q.globalCompositeOperation = 'source-over';
            const l = q.createRadialGradient(0, 0, 0, 0, 0, w * .62);
            l.addColorStop(0, 'rgba(255, 246, 214, .34)');
            l.addColorStop(.6, 'rgba(255, 226, 150, .12)');
            l.addColorStop(1, 'rgba(255, 226, 150, .3)');
            q.fillStyle = l;
            q.fillRect(-w / 2, -h / 2, w, h);
            q.restore();
            q.save();
            q.globalAlpha = on;
            frame(q, w, h);
            q.strokeStyle = '#ffe9a8';
            q.lineWidth = 6;
            q.stroke();
            q.strokeStyle = '#ffffff';
            q.lineWidth = 2.4;
            q.stroke();
            q.restore();
        },
        step(t, dt, a) {
            const on = both(part(t, UP, FULL)) * (1 - both(part(t, DIM, DIM + 260))), h = high(b, a), r = R * mix(.35, 1, on) * (1 + Math.sin(t / 190) * .015);
            if (on > 0) {
                b.w.gaps(lo, () => {
                    const l = lo.createRadialGradient(a.x, a.y, a.w * .2, a.x, a.y, r);
                    l.addColorStop(0, `rgba(255, 236, 176, ${.85 * on})`);
                    l.addColorStop(.35, `rgba(255, 214, 130, ${.46 * on})`);
                    l.addColorStop(1, 'rgba(255, 200, 110, 0)');
                    lo.fillStyle = l;
                    lo.fillRect(a.x - r, a.y - r, r * 2, r * 2);
                    lo.globalCompositeOperation = 'destination-out';
                    lo.fillStyle = 'rgba(0, 0, 0, .66)';
                    for (const q of L) {
                        if (Math.hypot(q.x - a.x, q.y - a.y) > r + q.w || (Math.abs(q.x - a.x) < q.w / 2 && Math.abs(q.y - a.y) < q.h / 2))
                            continue;
                        const P = [[q.l, q.t], [q.l + q.w, q.t], [q.l + q.w, q.t + q.h], [q.l, q.t + q.h]], base = Math.atan2(q.y - a.y, q.x - a.x), an = P.map(([x, y]) => { let d = Math.atan2(y - a.y, x - a.x) - base; if (d > Math.PI)
                            d -= TAU; if (d < -Math.PI)
                            d += TAU; return d; }), i = an.indexOf(Math.min(...an)), j = an.indexOf(Math.max(...an)), far = (([x, y]) => { const d = Math.hypot(x - a.x, y - a.y) || 1, z = d + 46 * k + d * .35; return [a.x + (x - a.x) / d * z, a.y + (y - a.y) / d * z]; });
                        lo.beginPath();
                        lo.moveTo(P[i][0], P[i][1]);
                        lo.lineTo(...far(P[i]));
                        lo.lineTo(...far(P[j]));
                        lo.lineTo(P[j][0], P[j][1]);
                        lo.closePath();
                        lo.fill();
                    }
                });
                lo.save();
                lo.lineCap = 'round';
                for (const q of L) {
                    const d = Math.hypot(q.x - a.x, q.y - a.y), al = on * (1 - d / r);
                    if (al <= .05)
                        continue;
                    lo.strokeStyle = `rgba(255, 244, 206, ${al.toFixed(3)})`;
                    lo.lineWidth = 1 + 2.4 * al;
                    lo.beginPath();
                    if (a.y < q.t) {
                        lo.moveTo(q.l + 8, q.t);
                        lo.lineTo(q.l + q.w - 8, q.t);
                    }
                    else if (a.y > q.t + q.h) {
                        lo.moveTo(q.l + 8, q.t + q.h);
                        lo.lineTo(q.l + q.w - 8, q.t + q.h);
                    }
                    if (a.x < q.l) {
                        lo.moveTo(q.l, q.t + 8);
                        lo.lineTo(q.l, q.t + q.h - 8);
                    }
                    else if (a.x > q.l + q.w) {
                        lo.moveTo(q.l + q.w, q.t + 8);
                        lo.lineTo(q.l + q.w, q.t + q.h - 8);
                    }
                    lo.stroke();
                }
                lo.restore();
                g.save();
                g.translate(a.x, a.y);
                for (let i = 0; i < 16; i++) {
                    const f = i / 16 * TAU + t / 5200, e = Math.min(a.w / 2 / Math.abs(Math.cos(f) || .001), h / 2 / Math.abs(Math.sin(f) || .001)) + 6, len = (i % 2 ? 20 : 38) * k * on * (1 + Math.sin(t / 150 + i * 1.7) * .16);
                    g.strokeStyle = i % 2 ? '#ffd977' : '#fff6dc';
                    g.lineWidth = i % 2 ? 2 : 3;
                    g.lineCap = 'round';
                    g.beginPath();
                    g.moveTo(Math.cos(f) * e, Math.sin(f) * e);
                    g.lineTo(Math.cos(f) * (e + len), Math.sin(f) * (e + len));
                    g.stroke();
                }
                g.restore();
                for (let i = many(30 * on, dt); i--;) {
                    const f = rnd(0, TAU);
                    F.spark(a.x + Math.cos(f) * a.w * .5, a.y + Math.sin(f) * h * .5, Math.cos(f) * rnd(30, 120), Math.sin(f) * rnd(30, 120), 'rad', { fall: 0, life: rnd(.4, .8) });
                }
            }
            one('blind', t > FULL, () => { for (const q of L.filter((x) => Math.hypot(x.x - a.x, x.y - a.y) < a.w * 1.15).slice(0, 5))
                S.move(q.el, [{ transform: 'none' }, { transform: 'scaleY(.62)', offset: .12 }, { transform: 'scaleY(.6)', offset: .4 }, { transform: 'scaleY(.84)', offset: .5 }, { transform: 'scaleY(.6)', offset: .6 }, { transform: 'scaleY(.62)', offset: .84 }, { transform: 'none' }], { duration: DIM - FULL, delay: rnd(0, 90), easing: 'ease-in-out' }); });
            one('end', t > DIM + 60, () => pour(b, a, ['#fff6dc', '#ffe9a8', '#ffd977'], 34, 1.1));
        } });
};
const hush = (b) => {
    const { F, k, hi: g } = b, blank = sheet(1, 1)[0], STEPS = [[560, 800, -1], [860, 1100, 1], [1900, 2140, -1], [2200, 2440, 1]], V0 = 1230, V1 = 1720, one = once();
    const veil = (t) => both(part(t, V0, V1));
    return hero(b, { back: 2620, low: 40 * k, src: () => blank, shade: (t) => 1 - veil(t),
        pose(t, a) { let x = 0; for (const [s, e, d] of STEPS) {
            const q = part(t, s, e);
            if (t > s)
                x = mix(d < 0 ? 0 : -52 * k, d < 0 ? -52 * k : 0, both(q));
            a.y -= Math.sin(q * Math.PI) * 42 * k;
            a.r += d * .09 * Math.sin(q * Math.PI);
            const l = part(t, e, e + 130);
            if (l > 0 && l < 1)
                a.sy -= .09 * Math.sin(l * Math.PI);
        } a.x += x + 26 * k * part(t, 420, 560) * (1 - part(t, 2620, 2760)); },
        over(q, w, h, t) {
            const u = veil(t), e = mix(h * .56, -h * .58, u), wave = (x) => e + Math.sin(x / 17 + t / 70) * 5 + Math.sin(x / 41 - t / 110) * 6;
            const above = () => { q.beginPath(); q.moveTo(-w, -h); q.lineTo(w, -h); for (let x = w; x >= -w; x -= 8)
                q.lineTo(x, wave(x)); q.closePath(); };
            if (u < 1) {
                q.save();
                above();
                q.clip();
                q.drawImage(b.card, -w / 2, -h / 2, w, h);
                q.restore();
            }
            if (u > 0) {
                q.save();
                q.beginPath();
                for (let x = -w; x <= w; x += 8)
                    q.lineTo(x, wave(x));
                q.lineTo(w, h);
                q.lineTo(-w, h);
                q.closePath();
                q.clip();
                frame(q, w, h);
                q.fillStyle = 'rgba(190, 220, 255, .07)';
                q.fill();
                q.strokeStyle = 'rgba(226, 242, 255, .62)';
                q.lineWidth = 1.7;
                q.stroke();
                q.save();
                q.scale(.955, .945);
                frame(q, w, h);
                q.strokeStyle = 'rgba(190, 220, 255, .22)';
                q.lineWidth = 3;
                q.stroke();
                q.restore();
                q.restore();
            }
            if (u > 0 && u < 1) {
                for (const [d, lw, al] of [[9, 13, .16], [4, 6, .4], [0, 2.4, .95]]) {
                    q.beginPath();
                    for (let x = -w * .54; x <= w * .54; x += 6)
                        q.lineTo(x, wave(x) + d);
                    q.strokeStyle = `rgba(232, 244, 255, ${al})`;
                    q.lineWidth = lw;
                    q.stroke();
                }
                q.strokeStyle = 'rgba(214, 232, 255, .4)';
                q.lineWidth = 1.6;
                for (let i = -3; i <= 3; i++) {
                    const x = i * w * .15 + Math.sin(t / 120 + i) * 4;
                    q.beginPath();
                    q.moveTo(x, wave(x));
                    q.quadraticCurveTo(x + 5, wave(x) + 22, x - 3, Math.min(h * .5, wave(x) + 46));
                    q.stroke();
                }
            }
        },
        step(t, dt, a) {
            const h = high(b, a), foot = a.y + h * .5;
            STEPS.forEach(([, e], i) => {
                if (i > 1)
                    return;
                one(`s${i}`, t > e, () => { thud(b, { x: a.x, y: foot }, 15, 60 * k); });
                const s = part(t, e, e + 420);
                if (s > 0 && s < 1)
                    for (const d of [-1, 1])
                        for (let j = 0; j < 3; j++) {
                            const q = s - j * .14;
                            if (q <= 0)
                                continue;
                            g.strokeStyle = `rgba(232, 240, 255, ${(1 - s) * .9})`;
                            g.lineWidth = 3 * k;
                            g.lineCap = 'round';
                            g.beginPath();
                            g.arc(a.x + d * a.w * .42, foot - 12, (18 + q * 62) * k, d > 0 ? -.75 : Math.PI - .75, d > 0 ? .55 : Math.PI + .75);
                            g.stroke();
                        }
            });
            if (t > V0 && t < V1)
                for (let i = many(30, dt); i--;)
                    F.dot('s', a.x + rnd(-.52, .52) * a.w, a.y + mix(h * .56, -h * .58, veil(t)), rnd(-20, 20), rnd(-40, -10), { ramp: [[1, '#dcecff']], r: rnd(.5, 1.2), life: rnd(.25, .5) });
            one('end', t > 2660, () => pour(b, a, ['#ffffff', '#dcecff', '#b6cdf0'], 20, .8));
        } });
};
function soul(g, x, y, s, t) {
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    for (const [z, c] of ([[1.3, 'rgba(94, 178, 255, .4)'], [1, '#8fe0ff'], [.7, '#fff3c4'], [.4, '#ffffff']])) {
        const w = (i) => Math.sin(t / (70 + i * 17) + i * 2) * 4, h = (i) => 1 + Math.sin(t / (55 + i * 13) + i) * .14;
        g.beginPath();
        g.moveTo(-13 * z, 4 * z);
        g.quadraticCurveTo(-17 * z, -8 * z, -12 * z + w(1), -21 * z * h(1));
        g.quadraticCurveTo(-7 * z, -13 * z, -6 * z, -11 * z);
        g.quadraticCurveTo(-5 * z, -25 * z, 2 * z + w(0) * 1.3, -40 * z * h(0));
        g.quadraticCurveTo(4 * z, -22 * z, 7 * z, -11 * z);
        g.quadraticCurveTo(10 * z, -14 * z, 13 * z + w(2), -25 * z * h(2));
        g.quadraticCurveTo(17 * z, -7 * z, 13 * z, 4 * z);
        g.bezierCurveTo(10 * z, 17 * z, -10 * z, 17 * z, -13 * z, 4 * z);
        g.closePath();
        g.fillStyle = c;
        g.fill();
    }
    g.restore();
}
const again = (b) => {
    const { F, k, hi: g } = b, blank = sheet(1, 1)[0], FALL = 560, DOWN = 860, ASH = 1150, MOLD = 1330, FORM = 1880, IN = 2110, LIFE = 2420, one = once();
    const clay = copy(b.card, (q, w, h) => { q.globalCompositeOperation = 'color'; q.fillStyle = '#b08a68'; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'screen'; q.fillStyle = '#6a4f3a'; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'multiply'; q.fillStyle = '#e6cdb2'; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'destination-in'; q.drawImage(b.card, 0, 0); });
    const CR = Array.from({ length: 13 }, (_, i) => { const f = i / 13 * TAU + rnd(-.2, .2); let x = 0, y = -.06, a = f; const l = [[x, y]]; for (let j = 0; j < 9; j++) {
        a += rnd(-.5, .5) + (f - a) * .3;
        x += Math.cos(a) * .075;
        y += Math.sin(a) * .085;
        l.push([x, y]);
    } return l; });
    return hero(b, { back: 2760, low: 50 * k, src: () => blank, shade: (t) => 1 - part(t, FALL, DOWN) + part(t, MOLD, FORM),
        pose(t, a) { if (t < ASH + 60) {
            const q = inn(part(t, FALL, DOWN), 2.2);
            a.sy = Math.max(.1, 1 - .9 * q + .05 * hump(t, DOWN, DOWN + 130));
            a.r = .03 * shake(part(t, 480, FALL + 60), 2);
        } const z = hump(t, LIFE, LIFE + 260); a.sy += .09 * z; a.sx += .05 * z; },
        over(q, w, h, t) {
            if (t < ASH) {
                q.globalAlpha = 1;
                q.drawImage(b.card, -w / 2, -h / 2, w, h);
                const d = part(t, FALL, ASH);
                q.globalAlpha = d;
                q.drawImage(clay, -w / 2, -h / 2, w, h);
                q.globalAlpha = 1;
                return;
            }
            if (t < MOLD)
                return;
            if (t < LIFE) {
                const u = both(part(t, MOLD, FORM)), e = h / 2 - h * u, top = (x) => e + (Math.sin(x / 13 + t / 120) * 6 + Math.sin(x / 29) * 9) * (1 - u);
                q.save();
                q.beginPath();
                q.moveTo(-w, h);
                for (let x = -w; x <= w; x += 7)
                    q.lineTo(x, top(x) - (u >= 1 ? 9 : 0));
                q.lineTo(w, h);
                q.closePath();
                q.clip();
                q.drawImage(clay, -w / 2, -h / 2, w, h);
                q.restore();
                const c = part(t, IN, LIFE - 30);
                if (c > 0) {
                    q.save();
                    frame(q, w, h);
                    q.clip();
                    q.lineCap = q.lineJoin = 'round';
                    for (const [lw, col] of ([[6, 'rgba(110, 214, 255, .5)'], [2.4, '#ffffff']]))
                        for (const l of CR) {
                            q.strokeStyle = col;
                            q.lineWidth = lw * (.6 + c * .6);
                            line(q, l.map(([x, y]) => [x * w, y * h]), out(c));
                            q.stroke();
                        }
                    q.restore();
                }
                return;
            }
            q.drawImage(b.card, -w / 2, -h / 2, w, h);
        },
        step(t, dt, a) {
            const h = high(b, a), foot = a.y + h * .5, S0 = { x: a.x, y: foot - h * .1 }, high0 = { x: a.x + a.w * .1, y: a.y - h * .78 };
            one('d', t > DOWN, () => thud(b, { x: a.x, y: foot }, 13, 70 * k));
            if (t > ASH - 160 && t < ASH + 60)
                for (let i = many(300, dt); i--;)
                    F.dot('s', a.x + rnd(-.5, .5) * a.w, foot - rnd(0, .1) * h, rnd(-60, 60), rnd(-70, 0), { ramp: [[1, ['#cdb09a', '#a5866c', '#e6d2bf'][i % 3]]], r: rnd(.9, 2.4), life: rnd(.35, .7), fall: 220 });
            if (t > MOLD - 60 && t < FORM) {
                const u = both(part(t, MOLD, FORM));
                for (let i = many(170, dt); i--;) {
                    const f = rnd(0, TAU), X = a.x + rnd(-.46, .46) * a.w, Y = foot - h * u;
                    F.dot('s', a.x + Math.cos(f) * a.w * .75, foot + rnd(-10, 16), 0, rnd(-60, 0), { ramp: [[1, ['#cdb09a', '#a5866c', '#e6d2bf'][i % 3]]], r: rnd(1.2, 3), life: .42, len: .01, to: { x: X, y: Y, k: 90 } });
                }
            }
            if (t > DOWN + 60 && t < IN) {
                const up = out(part(t, DOWN + 60, DOWN + 460)), go = inn(part(t, IN - 230, IN), 1.8), w = (1 - go) * up, x = mix(mix(S0.x, high0.x, up), a.x, go) + Math.sin(t / 230) * 26 * k * w, y = mix(mix(S0.y, high0.y, up), a.y - h * .06, go) + Math.cos(t / 170) * 7 * k * w;
                soul(g, x, y, 1.15 * k * mix(.4, 1, up) * (1 - go * .5), t);
                for (let i = many(34, dt); i--;)
                    F.spark(x + rnd(-6, 6), y + 8, rnd(-16, 16), rnd(10, 60), 'mana', { fall: 30 });
            }
            one('in', t > IN, () => burst(b, { x: a.x, y: a.y - h * .06 }, 18, ['#8fe9ff', '#3fa9d8'], 220, 0));
            one('life', t > LIFE, () => { for (let i = 0; i < 40; i++) {
                const x = rnd(-.5, .5), y = rnd(-.5, .5), f = Math.atan2(y + .06, x), u = rnd(110, 340);
                F.shard(a.x + x * a.w, a.y + y * h, Math.cos(f) * u, Math.sin(f) * u, rnd(3, 8.5) * k, ['#cda888', '#8a684c', '#e6cdb2']);
            } burst(b, a, 30, ['#8fe9ff', '#ffffff'], 380, 0); shove(b.S, a, { push: 12, far: 200, skip: (n) => n === b.pic }); });
            one('end', t > 2720, () => pour(b, a, ['#8fe9ff', '#e6fbff', '#3fa9d8'], 26));
        } });
};
const bigger = (b) => {
    const { S, F, k, hi: g } = b, m = stagePoint(b), Z = Math.min(1.72, (b.v.w - 16) / m.w), AT = [640, 1010, 1380], SIZE = [1, mix(1, Z, .3), mix(1, Z, .62), Z], SNAP = 1500, one = once(), OFF = 2150;
    const zoom = (t) => { let z = 1; AT.forEach((at, i) => { const q = part(t, at, at + 260); if (q > 0)
        z = mix(SIZE[i], SIZE[i + 1], out(q, 3)) + (SIZE[i + 1] - SIZE[i]) * .35 * Math.sin(q * Math.PI); }); return mix(z, 1, both(part(t, OFF, OFF + 330))); };
    return hero(b, { back: 2480, low: 74 * k,
        pose(t, a) { const z = zoom(t); a.sx = a.sy = z; a.r = t > AT[0] && t < SNAP ? Math.sin(t / 14) * .006 * z : 0; },
        over(q, w, h, t) {
            if (t > SNAP)
                return;
            const z = zoom(t), on = part(t, 90, 420), s = 1 / z, W = w * s / 2 * 1.0, H = h * s / 2, st = (z - 1) * 34;
            q.save();
            q.globalAlpha = on;
            q.lineJoin = 'round';
            const bar = () => { q.beginPath(); q.moveTo(-W, -H); q.quadraticCurveTo(0, -H - st * .7, W, -H); q.quadraticCurveTo(W + st * .7, 0, W, H); q.quadraticCurveTo(0, H + st * .7, -W, H); q.quadraticCurveTo(-W - st * .7, 0, -W, -H); q.closePath(); };
            for (const [lw, c] of ([[12, '#3a2413'], [8.4, '#c98f3e'], [3, '#ffe7a8']])) {
                bar();
                q.lineWidth = lw * s;
                q.strokeStyle = c;
                q.stroke();
            }
            q.restore();
        },
        step(t, dt, a) {
            const h = high(b, a);
            AT.forEach((at, i) => one(`g${i}`, t > at + 90, () => { const z = SIZE[i + 1], c = { x: a.x, y: a.y }; thud(b, { x: a.x, y: a.y + h * .5 }, 0, a.w * .5 * z); for (const q of around(b, c)) {
                const dx = q.x - c.x, dy = q.y - c.y, d = Math.hypot(dx, dy) || 1, f = (9 + i * 7) * Math.exp(-Math.max(0, d - a.w * z * .5) / 130);
                if (f > .6)
                    tug(S, q.el, dx / d * f, dy / d * f, 420, dx / d * i * .8);
            } }));
            const flat = (s) => { for (let i = 0; i < 4; i++) {
                const q = Math.max(0, t - SNAP) / 1000, f = [-1.57, 0, 1.57, 3.14][i], L = i % 2 ? h : a.w, D = (i % 2 ? a.w : h) / 2;
                g.save();
                g.translate(a.x + Math.cos(f) * (D + 900 * k * q), a.y - (Z - 1) * h / 2 + Math.sin(f) * (D + 900 * k * q) + 700 * q * q);
                g.rotate((i % 2 ? 1.57 : 0) + (i % 2 ? 7 : -6) * q * s);
                g.globalAlpha = 1 - part(q, .26, .4);
                for (const [lw, c] of ([[12, '#3a2413'], [8.4, '#c98f3e'], [3, '#ffe7a8']])) {
                    g.strokeStyle = c;
                    g.lineWidth = lw;
                    g.lineCap = 'round';
                    g.beginPath();
                    g.moveTo(-L / 2 + 7, 0);
                    g.lineTo(L / 2 - 7, 0);
                    g.stroke();
                }
                g.restore();
            } };
            if (t > SNAP && t < SNAP + 620)
                flat(1);
            one('snap', t > SNAP, () => { for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]])
                for (let i = 0; i < 9; i++)
                    F.spark(a.x + x * a.w * .5, a.y + y * h * .5, x * rnd(40, 340), y * rnd(20, 260), 'gold'); });
            one('end', t > OFF + 60, () => pour(b, a, ['#ffe7a8', '#c98f3e', '#ffffff'], 26));
        } });
};
function arrow(g, s, bend) {
    g.save();
    g.scale(s, s);
    g.lineCap = g.lineJoin = 'round';
    for (const [w, c] of ([[5.4, '#2f1e10'], [2.8, '#d7a86a']])) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(-6, 0);
        g.quadraticCurveTo(-40, bend * .3, -78, bend);
        g.stroke();
    }
    g.beginPath();
    g.moveTo(3, 0);
    g.lineTo(-15, -7.5);
    g.lineTo(-10, 0);
    g.lineTo(-15, 7.5);
    g.closePath();
    g.fillStyle = '#e4ecf4';
    g.fill();
    g.strokeStyle = '#2c3440';
    g.lineWidth = 1.6;
    g.stroke();
    g.translate(-78, bend);
    for (const d of [-1, 1]) {
        g.beginPath();
        g.moveTo(20, 0);
        g.quadraticCurveTo(8, d * 11, -7, d * 10);
        g.lineTo(-2, 0);
        g.closePath();
        g.fillStyle = d < 0 ? '#e2504a' : '#b8322f';
        g.fill();
        g.strokeStyle = '#3c1010';
        g.lineWidth = 1.3;
        g.stroke();
    }
    g.restore();
}
const pierced = (b) => {
    const { S, F, k, v, hi: g } = b, m = stagePoint(b, 24 * k), wide = v.w > 700, one = once(), OUTT = 2340, s0 = 1.02 * k;
    const skip = [];
    const tile = (x, y) => { const q = b.w.near(clamp(m.x + x * m.w, v.l + 50, v.l + v.w - 50), m.y + y * m.h, skip); if (q)
        skip.push(q); return q; };
    const Q = [{ at: 1040, z: (null), f: .62, gap: 27 }, ...[tile(wide ? 1.35 : .55, .98), tile(wide ? -1.2 : -.5, 1.4)].filter(Boolean).map((z, i) => ({ at: 1500 + i * 340, z, f: i ? .45 : 2.5, gap: 13 }))];
    return hero(b, { back: OUTT + 90, low: 24 * k,
        pose(t, a) { const q = shake(part(t, 1040, 1390), 2); a.x += q * 12; a.r = q * .05; },
        step(t, dt, a) {
            const h = high(b, a);
            Q.forEach((q, i) => {
                const s = t - q.at;
                if (s < -430)
                    return;
                const c = q.z ? { x: q.z.x, y: q.z.y } : { x: a.x - a.w * .1, y: a.y - h * .06 }, ux = Math.cos(q.f), uy = Math.sin(q.f), see = Math.min(((ux > 0 ? c.x - v.l : c.x - v.l - v.w) / ux), c.y / uy), L = see + 90 * k, go = part(s, -430, 0), d = -L * (1 - go), fork = part(-d, see * .8, see * .22), fall = Math.max(0, t - OUTT + (q.z ? 60 : 0) - i * 40) / 1000, stay = part(s, 0, 420);
                one(`h${i}`, s >= 0, () => { for (const e of [-1, 1]) {
                    const x = c.x - Math.sin(q.f) * e * q.gap * k, y = c.y + Math.cos(q.f) * e * q.gap * k;
                    for (let j = 0; j < 9; j++) {
                        const u = q.f + Math.PI + rnd(-1, 1);
                        F.spark(x, y, Math.cos(u) * rnd(60, 230), Math.sin(u) * rnd(60, 230), 'steel');
                    }
                    for (let j = 0; j < 3; j++)
                        F.shard(x, y, -Math.cos(q.f) * rnd(40, 150), rnd(-120, 40), rnd(1.8, 3.4), ['#d9b675', '#7a5a2c', '#fff1c4']);
                } if (q.z)
                    tug(S, q.z.el, Math.cos(q.f) * 10, Math.sin(q.f) * 8, 360, q.f > 1.5 ? -2 : 2); shove(S, c, { push: q.z ? 4 : 9, far: 130, skip: (n) => { var _a; return n === b.pic || n === ((_a = q.z) === null || _a === void 0 ? void 0 : _a.el); } }); });
                one(`f${i}`, fork > 0, () => { const x = c.x + Math.cos(q.f) * d, y = c.y + Math.sin(q.f) * d; burst(b, { x, y }, 12, ['#ffe7a8', '#ff8ad0'], 170, 0); });
                if (fall > .75)
                    return;
                for (const e of fork > 0 ? [-1, 1] : [0]) {
                    const o = e * q.gap * k * both(fork), x = c.x + Math.cos(q.f) * d - Math.sin(q.f) * o + (fall ? e * 40 * fall : 0) - Math.cos(q.f) * fall * 90, y = c.y + Math.sin(q.f) * d + Math.cos(q.f) * o + 1000 * fall * fall;
                    g.save();
                    g.translate(x, y);
                    g.rotate(q.f + e * (1 - fork) * -.05 * (fork > 0 ? 1 : 0) + (stay > 0 ? shake(stay, 5) * .07 * (e || 1) : 0) + fall * (q.f > 1.5 ? -2.4 : 2.4));
                    g.globalAlpha = 1 - part(fall, .45, .7);
                    if (stay > 0 && !fall) {
                        g.beginPath();
                        g.rect(-120 * k, -60 * k, 120 * k - 7 * k, 120 * k);
                        g.clip();
                    }
                    arrow(g, s0 * (q.z ? .78 : 1), stay > 0 && !fall ? shake(stay, 6) * 9 : 0);
                    g.restore();
                }
            });
            one('end', t > OUTT + 40, () => pour(b, a, ['#ffb0a8', '#e2504a', '#e4ecf4'], 24));
        } });
};
function star(g, x, y, r, a) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.beginPath();
    for (let i = 0; i < 8; i++) {
        const f = i / 8 * TAU, q = i % 2 ? r * .34 : r;
        g.lineTo(Math.cos(f) * q, Math.sin(f) * q);
    }
    g.closePath();
    g.lineJoin = 'round';
    g.strokeStyle = '#6d1f52';
    g.lineWidth = r * .28;
    g.stroke();
    const l = g.createRadialGradient(0, 0, 0, 0, 0, r);
    l.addColorStop(0, '#ffffff');
    l.addColorStop(.45, '#ffb4e2');
    l.addColorStop(1, '#e566b4');
    g.fillStyle = l;
    g.fill();
    g.restore();
}
const spring = (b) => {
    const { S, F, k, hi: g, lo, spent } = b, c = stagePoint(b, 116 * k), s = 1.34 * k, n = clamp(spent, 0, 7), T0 = 460, FULL = 1560, UP = 1500, END = UP + 420 + Math.max(1, n) * 100 + 420, one = once();
    const cell = seen(S.app, '[data-res="sorcery-points"]') || seen(S.app, '.foot-stocks') || b.pic, to = S.at(cell), stop = cell === b.pic ? () => { } : S.hide(cell.querySelector('.pips'));
    const rim = -58, RW = 62, D = 46;
    const wid = (y) => RW * Math.sqrt(clamp(1 - ((y - rim) / D) ** 2, 0, 1));
    return { ms: END + 420, step(t, dt) {
            const come = out(part(t, 60, 380), 2.4), leave = inn(part(t, END - 40, END + 300)), y0 = c.y + 62 * k + (1 - come) * 90 * k + leave * 60 * k, al = Math.min(come, 1 - leave), lvl = out(part(t, T0 + 60, FULL), 1.4), full = lvl >= .995;
            if (al <= 0)
                return;
            const at = (x, y) => ({ x: c.x + x * s, y: y0 + y * s }), top = mix(rim + D * .9, rim + 5, lvl), pourOn = part(t, T0 - 120, T0) * (1 - part(t, FULL + 40, FULL + 380));
            for (let i = 0; i < 5; i++) {
                lo.fillStyle = `rgba(6, 4, 10, ${.07 * al})`;
                lo.beginPath();
                lo.ellipse(c.x + 6, y0 + 4, (52 - i * 5) * s, (11 - i) * s, 0, 0, TAU);
                lo.fill();
            }
            g.save();
            g.globalAlpha = al;
            g.translate(c.x, y0);
            g.scale(s, s);
            g.lineJoin = 'round';
            const stone = g.createLinearGradient(-RW, 0, RW, 0);
            stone.addColorStop(0, '#8d86a4');
            stone.addColorStop(.4, '#c4bdd6');
            stone.addColorStop(1, '#5f587a');
            g.beginPath();
            g.ellipse(0, rim, RW + 5, 15, 0, 0, TAU);
            g.fillStyle = '#6a6286';
            g.fill();
            g.strokeStyle = '#2c2640';
            g.lineWidth = 2;
            g.stroke();
            g.beginPath();
            g.ellipse(0, rim, RW, 11.5, 0, 0, TAU);
            g.fillStyle = '#3a3254';
            g.fill();
            g.save();
            g.clip();
            const w = Math.max(wid(top), 12), wy = rim + (top - rim) * .24;
            g.beginPath();
            for (let i = 0; i <= 40; i++) {
                const a = i / 40 * TAU, r = 1 + Math.sin(a * 5 + t / 90) * .02 * (pourOn + .3);
                g.lineTo(Math.cos(a) * w * r, wy + Math.sin(a) * 11 * w / RW * r);
            }
            g.closePath();
            const l = g.createRadialGradient(0, wy, 2, 0, wy, w);
            l.addColorStop(0, '#fff0fa');
            l.addColorStop(.5, '#ff9ed8');
            l.addColorStop(1, '#d057a4');
            g.fillStyle = l;
            g.fill();
            g.strokeStyle = 'rgba(255, 255, 255, .75)';
            g.lineWidth = 1.4;
            for (let i = 0; i < 2; i++) {
                const q = (t / 620 + i / 2) % 1;
                g.globalAlpha = al * (1 - q) * Math.max(pourOn, .25);
                g.beginPath();
                g.ellipse(0, wy, w * q, 11 * w / RW * q, 0, 0, TAU);
                g.stroke();
            }
            g.globalAlpha = al;
            g.restore();
            if (pourOn > 0) {
                const h0 = -y0 / s - 20, len = part(t, T0 - 120, T0), off = part(t, FULL + 40, FULL + 380), y1 = mix(h0, wy, len), ys = mix(h0, wy, off), st = (z, col) => { g.beginPath(); for (let y = ys; y < y1; y += 12)
                    g.lineTo(-z + Math.sin(y / 23 - t / 45) * 1.6, y); g.lineTo(-z * .8, y1); g.lineTo(z * .8, y1); for (let y = y1; y > ys; y -= 12)
                    g.lineTo(z + Math.sin(y / 19 - t / 52) * 1.6, y); g.closePath(); g.fillStyle = col; g.fill(); };
                st(7.5, '#e077bb');
                st(4.6, '#ffb8e4');
                st(1.7, '#ffffff');
            }
            g.beginPath();
            g.moveTo(-RW - 5, rim);
            g.ellipse(0, rim, RW + 5, 15, 0, Math.PI, 0, true);
            g.bezierCurveTo(RW + 2, -26, 24, -14, 10, -11);
            g.lineTo(12, -4);
            g.lineTo(34, 2);
            g.lineTo(34, 8);
            g.lineTo(-34, 8);
            g.lineTo(-34, 2);
            g.lineTo(-12, -4);
            g.lineTo(-10, -11);
            g.bezierCurveTo(-24, -14, -RW - 2, -26, -RW - 5, rim);
            g.closePath();
            g.fillStyle = stone;
            g.fill();
            g.strokeStyle = '#2c2640';
            g.lineWidth = 2.2;
            g.stroke();
            g.strokeStyle = 'rgba(44, 38, 64, .45)';
            g.lineWidth = 1.6;
            g.beginPath();
            g.moveTo(-52, -34);
            g.quadraticCurveTo(0, -10, 52, -34);
            g.stroke();
            for (const x of [-26, 0, 26])
                star(g, x, -29 + (x ? -4 : 0), 5, 0);
            const over = part(t, FULL - 60, FULL + 200) * (1 - part(t, END - 200, END));
            if (over > 0)
                for (const [x, L, z] of [[-38, 34, 5], [-9, 40, 6.5], [31, 30, 5]]) {
                    g.beginPath();
                    g.moveTo(x - z, rim + 13);
                    g.lineTo(x - z * .6, rim + 13 + L * over);
                    g.arc(x, rim + 13 + L * over, z * .6, Math.PI, 0, true);
                    g.lineTo(x + z, rim + 13);
                    g.closePath();
                    g.fillStyle = '#ff9ed8';
                    g.fill();
                }
            g.restore();
            if (pourOn > .5) {
                const p = at(0, wy);
                for (let i = many(60, dt); i--;)
                    F.dot('d', p.x + rnd(-8, 8), p.y, rnd(-90, 90), rnd(-170, -50), { r: rnd(1, 2.6), c: ['#ffd6ef', '#e077bb'], life: rnd(.3, .5), fall: 700 });
            }
            if (over > .4)
                for (let i = many(22, dt); i--;) {
                    const p = at([-38, -9, 31][i % 3] + rnd(-3, 3), rim + 46);
                    F.dot('d', p.x, p.y, rnd(-10, 10), rnd(20, 60), { r: rnd(1, 2.4), c: ['#ffd6ef', '#e077bb'], life: rnd(.3, .5), fall: 600 });
                }
            for (let i = 0; i < n; i++) {
                const a = UP + i * 100, q = part(t, a, a + 330), z = inn(part(t, a + 330, a + 700), 1.6);
                if (q <= 0)
                    continue;
                const f = (i - (n - 1) / 2), p = at(f * 13, wy), h1 = { x: c.x + f * 27 * k, y: p.y - (74 + (i % 2) * 24) * k };
                if (z >= 1) {
                    one(`i${i}`, true, () => { S.move(cell, [{ transform: 'none' }, { transform: 'scale(1.07)' }, { transform: 'none' }], { duration: 130 }); burst(b, to, 9, ['#ff9bd8', '#c34f9a'], 130); });
                    continue;
                }
                g.save();
                if (q < 1) {
                    g.beginPath();
                    g.rect(c.x - 200 * k, 0, 400 * k, y0 + (rim + 9) * s);
                    g.clip();
                }
                star(g, mix(mix(p.x, h1.x, out(q)), to.x, z), mix(mix(p.y, h1.y, out(q)), to.y, z), (12 - z * 5) * k * mix(.5, 1, q), t / 500 + i);
                g.restore();
            }
            one('up', full, () => shove(S, c, { push: 4, far: 120 }));
            one('end', t > END - 30, () => { stop(); if (cell !== b.pic) {
                press(S, cell, .5);
                warm(S, cell);
            } b.turn(); });
        } };
};
const crystal = (b) => {
    const { S, F, k, v, hi: g } = b, m = stagePoint(b, 10 * k), R = 40 * k, one = once();
    const row = b.held.find((x) => x.n.matches('.tk-slot')), pips = (l) => l.flatMap((x) => (x instanceof Element ? [...x.querySelectorAll('.pip')] : [])), was = row ? pips((row.keep)) : [], now = row ? pips((row.mine)) : [];
    const i0 = now.findIndex((p, i) => { var _a; return !p.classList.contains('is-spent') && ((_a = was[i]) === null || _a === void 0 ? void 0 : _a.classList.contains('is-spent')); }), pip = row ? was[i0] || row.n : null, bar = seen(S.app, '.ft-slotbar') || seen(S.app, '.tk-slot') || b.pic, to = S.at(pip && pip.getClientRects().length ? pip : bar), whole = !!row;
    const N = 9, V = Array.from({ length: N }, (_, i) => { const a = i / N * TAU - Math.PI / 2; return [Math.cos(a), Math.sin(a) * 1.12]; }), O = [.08, -.12], C = ['#f2feff', '#8fe9ff', '#4cc3ea', '#2f9fd0', '#bff4ff', '#6ad7f5', '#3bb0de', '#a4eeff', '#58cbee'];
    const L = around(b, m).filter((q) => q.w > 60), P = V.map((_, i) => { const q = L[(i * 5 + 2) % Math.max(1, L.length)], x = q ? q.l + q.w * rnd(.12, .88) : v.l + v.w * rnd(.1, .9), y = q ? q.t + rnd(2, 8) : v.t + v.h * rnd(.4, .9); return { x, y, r: rnd(-3, 3), at: 330 + i * 75, w: rnd(-60, 60) * k }; });
    const FORM = 330 + N * 75 + 420, HEAL = FORM + 330, GO = HEAL + 180, HIT = GO + 330;
    const tri = (i) => { const [x, y] = V[i], [X, Y] = V[(i + 1) % N]; g.beginPath(); g.moveTo(O[0] * R, O[1] * R); g.lineTo(x * R, y * R); g.lineTo(X * R, Y * R); g.closePath(); g.fillStyle = C[i]; g.fill(); };
    return { ms: HIT + (whole ? 620 : 900), step(t, dt) {
            const heal = part(t, FORM, HEAL), go = inn(part(t, GO, HIT), 1.7);
            if (t < HIT) {
                const spin = (1 - out(part(t, 330, FORM))) * -1.4, x = mix(m.x, to.x, go), y = mix(m.y, to.y, go) - Math.sin(go * Math.PI) * 18, z = mix(1, Math.max(.16, to.w > 40 ? .3 : to.w / R / 1.6), go) * (1 + .1 * hump(t, HEAL - 60, HEAL + 140));
                for (let i = 0; i < N; i++) {
                    const p = P[i], [ax, ay] = V[i], [bx, by] = V[(i + 1) % N], cx = (ax + bx + O[0]) / 3 * R, cy = (ay + by + O[1]) / 3 * R, q = inn(part(t, p.at, p.at + 420), 2.2), wake = part(t, 60 + i * 18, 200 + i * 18), jig = wake * (1 - q) * Math.sin(t / 13 + i) * 1.6;
                    const gx = m.x + cx * Math.cos(spin) - cy * Math.sin(spin), gy = m.y + cx * Math.sin(spin) + cy * Math.cos(spin);
                    g.save();
                    if (q < 1) {
                        const X = mix(p.x, gx, q), Y = mix(p.y, gy, q) - Math.sin(q * Math.PI) * 46 * k;
                        g.globalAlpha = wake;
                        g.translate(X + jig + Math.sin(q * Math.PI) * p.w, Y);
                        g.rotate(mix(p.r, spin, q));
                        g.scale(mix(.62, 1, q), mix(.62, 1, q));
                        g.translate(-cx, -cy);
                        if (q > .1)
                            for (let j = many(18, dt); j--;)
                                F.spark(X, Y, rnd(-20, 20), rnd(-20, 20), 'mana', { fall: 0 });
                    }
                    else {
                        g.translate(x, y);
                        g.scale(z, z);
                        g.rotate(spin);
                        one(`c${i}`, true, () => { for (let j = 0; j < 5; j++)
                            F.spark(gx, gy, rnd(-140, 140), rnd(-140, 140), 'mana'); });
                    }
                    tri(i);
                    g.strokeStyle = 'rgba(12, 62, 92, .8)';
                    g.lineWidth = 1.4;
                    g.stroke();
                    g.restore();
                }
                if (t > FORM) {
                    g.save();
                    g.translate(x, y);
                    g.scale(z, z);
                    g.lineCap = 'round';
                    for (let i = 0; i < N; i++) {
                        const q = part(heal, i / N * .6, i / N * .6 + .4);
                        if (q <= 0)
                            continue;
                        g.strokeStyle = '#ffffff';
                        g.lineWidth = 3.6 * (1 - part(t, HEAL, HEAL + 200) * .7);
                        g.beginPath();
                        g.moveTo(O[0] * R, O[1] * R);
                        g.lineTo(mix(O[0], V[i][0], q) * R, mix(O[1], V[i][1], q) * R);
                        g.stroke();
                    }
                    g.beginPath();
                    V.forEach(([X, Y]) => g.lineTo(X * R, Y * R));
                    g.closePath();
                    g.strokeStyle = '#0c3e5c';
                    g.lineWidth = 2.6;
                    g.stroke();
                    g.restore();
                }
            }
            one('hit', t > HIT, () => {
                if (whole) {
                    row === null || row === void 0 ? void 0 : row.turn();
                    press(S, row === null || row === void 0 ? void 0 : row.n, 1);
                    warm(S, row === null || row === void 0 ? void 0 : row.n);
                    burst(b, to, 26, ['#8fe9ff', '#3fa9d8'], 210);
                    b.turn();
                    return;
                }
                tug(S, bar, 0, -5, 280);
                for (let i = 0; i < 18; i++)
                    F.shard(to.x + rnd(-10, 10), to.y, rnd(-190, 190), rnd(-30, 190), rnd(2, 5.4) * k, ['#f2feff', '#3fa9d8', '#ffffff']);
                burst(b, to, 22, ['#8fe9ff', '#3fa9d8'], 260);
                b.turn();
            });
        } };
};
function claw(g, s, f, dig) {
    g.save();
    g.scale(s, s);
    g.lineJoin = g.lineCap = 'round';
    f.forEach((q, i) => {
        if (q <= 0)
            return;
        const y = -60 + i * 38, up = (1 - out(q, 3)) * 46, L = [70, 88, 84, 62][i];
        g.save();
        g.translate(up * 1.5 + 6, y - up * .4);
        g.rotate([.14, .05, -.05, -.17][i] - (1 - q) * .5);
        const sk = g.createLinearGradient(0, -14, 0, 15);
        sk.addColorStop(0, '#7f9a6e');
        sk.addColorStop(.6, '#54704c');
        sk.addColorStop(1, '#34492f');
        g.beginPath();
        g.moveTo(30, -15);
        g.quadraticCurveTo(-L * .3, -21, -L * .5, -15 - dig * 3);
        g.quadraticCurveTo(-L * .8, -13, -L, -7 + dig * 2);
        g.quadraticCurveTo(-L - 6, 3, -L + 3, 8);
        g.quadraticCurveTo(-L * .7, 13, -L * .45, 12);
        g.quadraticCurveTo(0, 17, 30, 15);
        g.closePath();
        g.fillStyle = sk;
        g.fill();
        g.strokeStyle = '#1b2818';
        g.lineWidth = 2.6;
        g.stroke();
        g.strokeStyle = 'rgba(27, 40, 24, .55)';
        g.lineWidth = 1.8;
        for (const x of [-.46, -.4, -.78]) {
            g.beginPath();
            g.moveTo(L * x, -11);
            g.quadraticCurveTo(L * x - 4, -3, L * x, 5);
            g.stroke();
        }
        for (const [x, z] of [[-.2, -7], [-.08, 2], [-.6, -5]]) {
            g.beginPath();
            g.ellipse(L * x, z, 4, 2.6, 0, 0, TAU);
            g.fillStyle = 'rgba(190, 214, 160, .35)';
            g.fill();
        }
        g.beginPath();
        g.moveTo(-L + 6, -8);
        g.bezierCurveTo(-L - 14, -13, -L - 27, -3, -L - 31, 12 + dig * 3);
        g.bezierCurveTo(-L - 20, 7, -L - 9, 9, -L + 4, 8);
        g.closePath();
        const n = g.createLinearGradient(-L, -8, -L - 28, 12);
        n.addColorStop(0, '#8a7a5c');
        n.addColorStop(1, '#fff6dc');
        g.fillStyle = n;
        g.fill();
        g.strokeStyle = '#1b2818';
        g.lineWidth = 2;
        g.stroke();
        g.restore();
    });
    g.restore();
}
const dread = (b) => {
    const { S, F, k, v, p, hi: g } = b, wide = v.w > 700, one = once(), IN = 160, RUN = 760, HID = 1130, GONE = 2500, HOME = 2900, z = wide ? 1.15 : 1.02, y0 = v.t + v.h * (wide ? .42 : .4), X = v.l + v.w;
    const L = around(b, { x: 0, y: 0 }).filter((q) => q.w >= p.w * z * .92 && q.h < 90 && q.t > p.t + p.h * 1.7), T = L.sort((a, c) => Math.hypot(a.x - (v.l + v.w * .28), a.y - (v.t + v.h * .56)) - Math.hypot(c.x - (v.l + v.w * .28), c.y - (v.t + v.h * .56)))[0], c = T ? { x: T.x, y: T.t } : { x: v.l + v.w * .25, y: v.t + v.h * .62 }, H = p.h * z;
    const peek = (t) => .34 * both(part(t, 1330, 1520)) * (1 - inn(part(t, 1690, 1750))) + .42 * both(part(t, 2000, 2260)) * (1 - part(t, GONE + 40, GONE + 60)), TAP = [0, 1, 2, 3].map((i) => IN + (3 - i) * 95), SCR = 1660;
    return { ms: HOME + 420, step(t, dt) {
            const off = inn(part(t, 2140, GONE)), dig = hump(t, SCR, SCR + 330), f = TAP.map((at) => part(t, at, at + 150) * (1 - off));
            if (off < 1) {
                g.save();
                g.beginPath();
                g.rect(v.l, 0, v.w, S.h);
                g.clip();
                g.translate(X + off * 130 * k - dig * 9, y0 + dig * 16 * k);
                claw(g, 1.16 * k, f.map((q) => (q > 0 ? Math.max(.01, q) : 0)), Math.max(dig, .15));
                g.restore();
            }
            TAP.forEach((at, i) => one(`t${i}`, t > at + 140, () => { const o = { x: X - 90 * k, y: y0 + (-60 + i * 38) * k }; shove(S, o, { push: 9, far: 120 }); for (let j = 0; j < 5; j++)
                F.puff('dust', o.x, o.y, rnd(-70, 40), rnd(-20, 40), 3, 10, .3, { lo: true }); }));
            if (dig > .1)
                for (let i = many(80, dt); i--;)
                    F.spark(X - rnd(96, 128) * k, y0 + rnd(-62, 76) * k, rnd(-60, 40), rnd(20, 160), 'gold');
            one('scr', t > SCR, () => { for (const q of around(b, { x: X, y: y0 }).slice(0, 8))
                tug(S, q.el, 5, 7, 330, .8); });
            one('start', t > IN + 330, () => S.move(b.pic, [{ transform: 'none' }, { transform: 'translateX(-9px) rotate(-4deg)', offset: .3 }, { transform: 'translateX(-7px) rotate(-3deg)', offset: .75 }, { transform: 'none' }], { duration: 260 }));
            one('run', t > RUN, () => b.face.hide());
            if (t > RUN && t < HOME) {
                const hid = t > HID && t < GONE + 60, j = part(t, RUN, HID), r = part(t, GONE + 60, HOME), sh = hid ? Math.sin(t / 10) * 1.9 : 0;
                if (hid) {
                    const u = peek(t);
                    if (u > .01) {
                        g.save();
                        g.beginPath();
                        g.rect(c.x - H, c.y - H * 1.2, H * 2, H * 1.2);
                        g.clip();
                        put(b, g, c.x + sh, c.y + H * (.5 - u), z, z, Math.sin(t / 13) * .012 - .03);
                        g.restore();
                    }
                }
                else {
                    const q = r > 0 ? 1 - r : j, x = mix(p.x, c.x, both(q)), y = mix(p.y, c.y + H * .55, inn(q, 1.5)) - Math.sin(q * Math.PI) * 40 * k;
                    g.save();
                    if (q > .55) {
                        g.beginPath();
                        g.rect(0, -50, S.w, c.y + 50);
                        g.clip();
                    }
                    put(b, g, x, y, mix(1, z, q), mix(1, z, q) * (1 + .06 * Math.sin(q * Math.PI)), (r > 0 ? .1 : -.22) * Math.sin(q * Math.PI));
                    g.restore();
                }
            }
            one('in', t > HID, () => { if (T)
                tug(S, T.el, 0, 7, 280); for (let i = 0; i < 8; i++)
                F.puff('dust', c.x + rnd(-.4, .4) * p.w, c.y, rnd(-70, 70), rnd(-30, 0), 4, 12, .32, { lo: true }); });
            if (T && t > HID + 60 && t < GONE && Math.floor(t / 260) !== Math.floor((t - dt * 1000) / 260))
                tug(S, T.el, 1.6, 0, 120);
            one('home', t > HOME, () => { b.face.show(); b.turn(); });
        } };
};
function sole(g, s, side) { g.save(); g.scale(s * side, s); g.beginPath(); g.moveTo(-1, -17); g.bezierCurveTo(8, -18, 10, -7, 6.5, 2); g.bezierCurveTo(4, 6, -5, 6, -6.5, 1); g.bezierCurveTo(-9, -7, -8, -16, -1, -17); g.closePath(); g.fill(); g.beginPath(); g.ellipse(-.5, 13, 5.4, 6, 0, 0, TAU); g.fill(); g.restore(); }
const vanish = (b) => {
    const { S, F, k, v, p, hi: g, lo } = b, wide = v.w > 700, L = around(b, p).filter((q) => q.w > 44 && q.h > 24 && q.h < 120 && q.t > v.t).slice(0, wide ? 14 : 11), MELT = 620, UP = 2050, one = once();
    const Q = L.map((q, i) => ({ q, at: 160 + i * 42, up: UP + (L.length - i) * 26, pic: (null), show: () => { }, home: false, n: Math.max(6, Math.round(q.w / 7)), d: Array.from({ length: 60 }, () => rnd(.25, 1)) }));
    const WALK = [[.3, .36, .16], [.62, .44, -.3], [.42, .74, 2.7]].map(([x, y, a], i) => ({ x: v.l + v.w * x, y: v.t + v.h * y, a, at: 1000 + i * 130 }));
    return { ms: UP + 1050, step(t, dt) {
            var _a;
            for (const o of Q) {
                if (t < o.at || o.home)
                    continue;
                const { q } = o;
                if (!o.pic) {
                    o.pic = ((_a = shot(q.el)) === null || _a === void 0 ? void 0 : _a.canvas) || null;
                    o.show = S.hide(q.el);
                    if (!o.pic) {
                        o.home = true;
                        o.show();
                        continue;
                    }
                }
                const m = part(t, o.at, o.at + MELT) * (1 - part(t, o.up, o.up + 480));
                if (t > o.up + 480) {
                    o.home = true;
                    o.show();
                    press(S, q.el, .3);
                    continue;
                }
                lo.beginPath();
                lo.roundRect(q.l + 1, q.t + 1, q.w - 2, q.h - 2, 9);
                lo.strokeStyle = `rgba(222, 238, 255, ${.5 * part(m, .1, .7)})`;
                lo.lineWidth = 1.4;
                lo.stroke();
                if (m >= 1)
                    continue;
                const cw = o.pic.width / o.n, w = q.w / o.n;
                for (let i = 0; i < o.n; i++) {
                    const e = inn(clamp(m * 1.7 - (1 - o.d[i]) * .7), 1.6), top = q.h * e, tail = q.h * e * .75 * o.d[i];
                    if (e >= 1)
                        continue;
                    g.globalAlpha = 1 - part(e, .75, 1);
                    g.drawImage(o.pic, i * cw, 0, cw, o.pic.height, q.l + i * w, q.t + top, w + .5, q.h - top + tail);
                    if (e > .1 && t < o.up && Math.random() < dt * 2.2)
                        F.dot('d', q.l + (i + .5) * w, q.t + q.h + tail, 0, rnd(20, 70), { r: rnd(1.2, 2.6), c: ['#6d6480', '#3c3450'], life: rnd(.3, .5), fall: 520 });
                }
                g.globalAlpha = 1;
            }
            for (const s of WALK)
                for (let i = 0; i < 7; i++) {
                    const at = s.at + i * 145, q = part(t, at, at + 70), gone = part(t, at + 420, at + 820);
                    if (q <= 0 || gone >= 1)
                        continue;
                    const side = i % 2 ? 1 : -1, x = s.x + Math.cos(s.a) * i * 27 * k - Math.sin(s.a) * side * 8 * k, y = s.y + Math.sin(s.a) * i * 27 * k + Math.cos(s.a) * side * 8 * k;
                    if (x < v.l + 8 || x > v.l + v.w - 8 || y < v.t || y > v.t + v.h)
                        continue;
                    g.save();
                    g.translate(x, y);
                    g.rotate(s.a + Math.PI / 2);
                    g.globalAlpha = (1 - gone) * .85 * q;
                    g.fillStyle = '#e4eeff';
                    sole(g, 1.02 * k * mix(1.25, 1, q), side);
                    g.restore();
                    one(`${s.at}:${i}`, true, () => { var _a; for (let j = 0; j < 4; j++)
                        F.puff('dust', x, y, rnd(-40, 40), rnd(-24, 8), 2, 8, .26, { lo: true }); const el = (_a = b.w.list.find((r) => Math.abs(r.x - x) < r.w / 2 && Math.abs(r.y - y) < r.h / 2)) === null || _a === void 0 ? void 0 : _a.el; if (el && el !== b.pic && !Q.some((o) => o.q.el === el))
                        tug(S, el, 0, 3, 160); });
                }
            if (t > UP + 700)
                b.turn();
        } };
};
const venom = (b) => {
    const { S, F, k, p, hi: g } = b, one = once(), N = 7, DUR = [230, 190, 200, 230, 290, 380, 520], c0 = stagePoint(b, 90 * k);
    const pool = around(b, c0).filter((q) => q.w > 90 && q.h > 30 && q.h < 90 && q.t > p.t + p.h).slice(0, 9), L = Array.from({ length: N }, (_, i) => pool[(i * 4 + 1) % Math.max(1, pool.length)] || { ...c0, l: c0.x - 40, t: c0.y, el: (null) }), T = L[N - 1];
    let t0 = 150;
    const J = L.map((z, i) => { const a = i ? L[i - 1] : { x: p.x, t: p.y }, r = { x0: a.x, y0: a.t, x1: z.x, y1: z.t, at: t0, to: t0 + DUR[i], z }; t0 = r.to; return r; });
    const LAND = t0, SINK = LAND + 420, SICK = SINK + 60, END = SICK + 1350, R = 15 * k, VE = Array.from({ length: 9 }, () => { let x = .5, y = 0, a = rnd(.1, 3); const l = [[x, y]]; for (let j = 0; j < 9; j++) {
        a += rnd(-.6, .6);
        x += Math.cos(a) * .075;
        y += Math.abs(Math.sin(a)) * .17;
        l.push([x, y]);
    } return l; });
    const drop = (x, y, r, sq, tail) => { g.save(); g.translate(x, y); g.scale(1 + sq, 1 - sq); const l = g.createRadialGradient(-r * .3, -r * .4, r * .1, 0, 0, r * 1.1); l.addColorStop(0, '#f2ffc4'); l.addColorStop(.4, '#b4e04a'); l.addColorStop(1, '#5c8c22'); g.fillStyle = l; g.beginPath(); g.arc(0, 0, r, 0, Math.PI); g.bezierCurveTo(-r, -r * .7, -r * .3, -r * (1 + tail * .4), 0, -r * (1 + tail)); g.bezierCurveTo(r * .3, -r * (1 + tail * .4), r, -r * .7, r, 0); g.closePath(); g.fill(); g.strokeStyle = '#2c4a10'; g.lineWidth = 2; g.stroke(); ball(g, -r * .35, -r * .3, r * .22, '#ffffff'); ball(g, r * .3, r * .25, r * .15, 'rgba(242, 255, 196, .8)'); g.restore(); };
    return { ms: END + 200, step(t, dt) {
            for (const [i, j] of J.entries()) {
                if (t < j.at || t >= j.to)
                    continue;
                const q = part(t, j.at, j.to), x = mix(j.x0, j.x1, q), y = mix(j.y0, j.y1, q) - R - Math.sin(q * Math.PI) * (54 + i * 5) * k;
                drop(x, y, R, -.16 * Math.sin(q * Math.PI) + .2 * (1 - part(q, 0, .12)), .5);
                for (let n = many(30, dt); n--;)
                    F.dot('d', x + rnd(-6, 6), y, rnd(-30, 30), rnd(-10, 40), { r: rnd(1, 2.6), c: ['#d8f58a', '#6f9a2a'], life: rnd(.3, .5), fall: 520 });
            }
            J.forEach((j, i) => one(`j${i}`, t > j.to, () => { if (j.z.el)
                tug(S, j.z.el, 0, 5 + i * .4, 240); for (let n = 0; n < 8; n++)
                F.dot('d', j.x1, j.y1, rnd(-130, 130), rnd(-130, -30), { r: rnd(1.2, 3), c: ['#d8f58a', '#6f9a2a'], life: rnd(.3, .5), fall: 620 }); }));
            if (t >= LAND && t < SINK) {
                const q = part(t, LAND, SINK), s = both(part(q, .45, 1));
                g.save();
                g.beginPath();
                g.rect(T.x - 60 * k, T.t - 80 * k, 120 * k, 80 * k + 1);
                g.clip();
                drop(T.x, T.t - R + s * R * 2.1, R * (1 + s * .5), .22 * Math.exp(-q * 5) * Math.cos(q * 24) + s * .35, .15);
                g.restore();
            }
            one('sick', t > SICK - 60 && !!T.el, () => S.move(T.el, [{ transform: 'none', filter: 'none' }, { transform: 'translate(-3px, 1px) rotate(-1.6deg)', filter: 'sepia(1) hue-rotate(45deg) saturate(2.6) brightness(1.25)', offset: .14 }, { transform: 'translate(4px, -2px) rotate(1.9deg) scale(1.03)', offset: .32 }, { transform: 'translate(-4px, 1px) rotate(-1.9deg) scale(1.01, .97)', offset: .5 }, { transform: 'translate(3px, -3px) rotate(1.2deg) scale(1.05)', offset: .64, filter: 'sepia(1) hue-rotate(45deg) saturate(2.6) brightness(1.25)' }, { transform: 'translate(-1px, 0) rotate(-.6deg)', offset: .82 }, { transform: 'none', filter: 'none' }], { duration: END - SICK, easing: 'ease-in-out' }));
            if (t > SICK && t < END && T.el) {
                const o = S.at(T.el), q = part(t, SICK, SICK + 340), al = 1 - part(t, END - 450, END - 60);
                g.save();
                g.beginPath();
                g.roundRect(o.l, o.t, o.w, o.h, 9);
                g.clip();
                g.globalAlpha = al;
                g.lineCap = g.lineJoin = 'round';
                for (const l of VE) {
                    const P = l.map(([x, y]) => [o.l + (x - .5) * o.w * 1.9 + o.w / 2, o.t + y * o.h * 1.1]);
                    line(g, P, out(q));
                    g.strokeStyle = 'rgba(70, 110, 20, .7)';
                    g.lineWidth = 4;
                    g.stroke();
                    g.strokeStyle = '#c8f060';
                    g.lineWidth = 1.6;
                    g.stroke();
                }
                g.restore();
                for (let n = many(26 * al, dt); n--;)
                    F.dot('d', o.l + rnd(.08, .92) * o.w, o.t + 3, rnd(-12, 12), rnd(-80, -34), { r: rnd(1.6, 4.4), c: ['#e6ffa0', '#84b832'], life: rnd(.4, .8), fall: -40 });
            }
            [560, 900].forEach((d, i) => one(`u${i}`, t > SICK + d && !!T.el, () => { for (let n = 0; n < 12; n++)
                F.dot('d', T.x + rnd(-14, 14), T.t, rnd(-90, 90), rnd(-210, -80), { r: rnd(1.8, 4.6), c: ['#e6ffa0', '#6f9a2a'], life: rnd(.4, .7), fall: 540 }); for (let n = 0; n < 4; n++)
                F.puff('fog', T.x + rnd(-20, 20), T.t - 4, rnd(-20, 20), -50, 4, 14 * k, .4, { a: .4 }); }));
            if (t > SICK + 200)
                b.turn();
        } };
};
function moth(g, s, open, c, d) {
    g.save();
    g.scale(s, s);
    g.lineJoin = g.lineCap = 'round';
    for (const e of [-1, 1]) {
        g.save();
        g.scale(e * Math.max(.1, open), 1);
        for (const [q, z] of ([[1, 0], [.6, 1]])) {
            g.beginPath();
            g.moveTo(1, -1);
            g.bezierCurveTo(6 * q + 2, -18 * q, 24 * q, -20 * q, 21 * q, -7 * q);
            g.bezierCurveTo(20 * q, 1, 10 * q, 3, 1, 1);
            g.closePath();
            g.moveTo(1, 1);
            g.bezierCurveTo(10 * q, 2, 17 * q, 7 * q, 13 * q, 14 * q);
            g.bezierCurveTo(9 * q, 20 * q, 3 * q, 12 * q, 1, 3);
            g.closePath();
            g.fillStyle = z ? d : c;
            g.fill();
            if (!z) {
                g.strokeStyle = 'rgba(255, 255, 255, .95)';
                g.lineWidth = 1.3;
                g.stroke();
            }
        }
        ball(g, 16, -11, 2.1, '#ffffff');
        g.restore();
    }
    g.strokeStyle = '#ffffff';
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(0, -6);
    g.lineTo(0, 9);
    g.stroke();
    g.lineWidth = 1;
    for (const e of [-1, 1]) {
        g.beginPath();
        g.moveTo(0, -6);
        g.quadraticCurveTo(e * 2, -13, e * 6, -15);
        g.stroke();
    }
    g.restore();
}
const flutter = (b) => {
    const { S, F, k, v, p, row, hi: g } = b, wide = v.w > 700, N = wide ? 18 : 13, C = [['rgba(255, 176, 222, .82)', '#ff7cc0'], ['rgba(168, 222, 255, .82)', '#6cb8ff'], ['rgba(216, 190, 255, .82)', '#a981ff'], ['rgba(255, 228, 160, .82)', '#ffc24d'], ['rgba(180, 246, 206, .82)', '#5fd69a']], one = once(), LEAVE = 2350;
    const L = around(b, { x: v.l + v.w * .45, y: v.t + v.h * .45 }).filter((q) => q.w > 50 && q.t > p.t + p.h * .6);
    const M = Array.from({ length: N }, (_, i) => { const q = L[(i * 7 + 3) % Math.max(1, L.length)], sit = i % 5 !== 4 && !!q, x = q ? q.l + q.w * rnd(.15, .85) : v.l + v.w * rnd(.1, .9), y = q ? q.t : v.t + v.h * rnd(.3, .8), far = Math.hypot(x - p.x, y - p.y), at = 80 + i * 70; return { x, y: sit ? y : y - 40, sit, el: q === null || q === void 0 ? void 0 : q.el, at, land: at + 620 + far / (wide ? .9 : .6), go: LEAVE + (i % 6) * 55, c: C[i % 5], s: rnd(.78, 1.15) * k, ph: rnd(0, 6), w: rnd(26, 54) * k * (i % 2 ? 1 : -1), r: rnd(-.6, .6), px: p.x, py: p.y }; });
    const PE = Array.from({ length: wide ? 34 : 20 }, () => ({ at: rnd(150, 2100), x: v.l + v.w * rnd(.02, .98), y: v.t + v.h * rnd(-.05, .5), s: rnd(3.4, 6.2) * k, ph: rnd(0, 6), c: Math.random() < .6 ? '#ffc4de' : '#fff0f6' }));
    return { ms: LEAVE + 1050, step(t, dt) {
            for (const o of PE) {
                const q = (t - o.at) / 1000;
                if (q <= 0 || q > 1.7)
                    continue;
                g.save();
                g.globalAlpha = Math.min(1, q * 5) * (1 - part(q, 1.2, 1.7)) * .9;
                g.translate(o.x + Math.sin(q * 3.4 + o.ph) * 22 * k, o.y + q * 92 * k);
                g.rotate(Math.sin(q * 3.4 + o.ph) * 1.1 + o.ph);
                g.scale(1, .45 + .55 * Math.abs(Math.cos(q * 4 + o.ph)));
                g.beginPath();
                g.moveTo(-o.s, 0);
                g.bezierCurveTo(-o.s * .4, -o.s, o.s * .8, -o.s * .8, o.s, 0);
                g.bezierCurveTo(o.s * .8, o.s * .8, -o.s * .4, o.s, -o.s, 0);
                g.fillStyle = o.c;
                g.fill();
                g.restore();
            }
            M.forEach((m, i) => {
                if (t < m.at)
                    return;
                const come = both(part(t, m.at, m.land)), go = inn(part(t, m.go, m.go + 700), 1.5);
                if (go >= 1)
                    return;
                const air = go > 0 || come < 1 || !m.sit, u = come < 1 ? come : 1 - go, sway = Math.sin(u * Math.PI);
                const x = mix(mix(p.x, m.x, come), row.x + (i % 5 - 2) * row.w * .12, go) + Math.sin(t / 170 + m.ph) * m.w * .5 * (air ? sway + (m.sit ? 0 : .5) : 0) + m.w * sway, y = mix(mix(p.y, m.y, come), row.y, go) + Math.sin(t / 95 + m.ph) * 8 * k * (air ? 1 : 0) - sway * 34 * k;
                const vx = x - m.px, vy = y - m.py;
                m.px = x;
                m.py = y;
                const turn = air ? clamp(vx / Math.max(dt, .01) / 300, -.9, .9) : m.r * .6, flap = air ? .3 + .7 * Math.abs(Math.sin(t / 48 + m.ph)) : .16 + .84 * Math.abs(Math.sin(t / 330 + m.ph)) ** .6;
                void vy;
                if (m.sit && come >= 1 && go <= 0)
                    one(`l${i}`, true, () => { if (m.el && m.el !== b.pic)
                        tug(S, m.el, 0, 2.2, 200); });
                g.save();
                g.translate(x, y - (m.sit ? 7 * k * (1 - go) : 0));
                g.rotate(turn);
                moth(g, m.s * mix(.35, 1, part(t, m.at, m.at + 240)) * (1 - go * .55), flap, m.c[0], m.c[1]);
                g.restore();
                if (air && Math.random() < dt * 9)
                    F.dot('s', x, y, rnd(-10, 10), rnd(4, 26), { ramp: [[.4, '#ffffff'], [1, m.c[1]]], r: rnd(.5, 1.2), life: rnd(.4, .8), fall: 14 });
            });
            one('end', t > LEAVE + 760, () => b.turn());
        } };
};
const extra = (b) => {
    var _a;
    const { S, k, hi: g } = b, one = once(), coin = seen(S.app, '.ft-field[data-field="action"] .ft-fcoin') || b.pic, own = coin !== b.pic, c = S.at(coin), box = coin.closest('.ft-field'), field = own ? b.w.list.filter((q) => q.el !== coin && (box === null || box === void 0 ? void 0 : box.contains(q.el))) : [];
    const pic = own ? ((_a = shot(coin)) === null || _a === void 0 ? void 0 : _a.canvas) || null : null, R = own ? Math.max(c.w, 30) / 2 : 22 * k, m = { x: clamp(c.x + 128 * k, b.v.l + 90 * k, b.v.l + b.v.w - 90 * k), y: c.y + 34 * k }, UP = 160, SPIN = 640, SPLIT = 1180, DOWN = 1560, SECOND = 1980, BIG = 1.5 * k * 22 / R * 1.35;
    let show = () => { };
    const draw = (x, y, s, f) => {
        const w = Math.cos(f), r = R * s;
        g.save();
        g.translate(x, y);
        for (let i = 5; i >= 0; i--) {
            g.beginPath();
            g.ellipse(Math.sin(f) * r * .035 * i, 0, Math.max(.8, r * Math.abs(w)), r, 0, 0, TAU);
            g.fillStyle = i ? '#8f6430' : '#d9b675';
            g.fill();
        }
        g.save();
        g.scale(Math.max(.02, Math.abs(w)), 1);
        if (pic) {
            const q = pic.width / c.w;
            g.drawImage(pic, -pic.width / q / 2 * s, -pic.height / q / 2 * s, pic.width / q * s, pic.height / q * s);
        }
        else {
            ball(g, 0, 0, r * .8, '#8a5a20');
            g.fillStyle = '#ffe7a8';
            g.beginPath();
            for (let i = 0; i < 8; i++) {
                const a = i / 8 * TAU, z = r * (i % 2 ? .22 : .62);
                g.lineTo(Math.cos(a) * z, Math.sin(a) * z);
            }
            g.fill();
        }
        g.beginPath();
        g.arc(0, 0, r * .96, 0, TAU);
        g.strokeStyle = '#ffe7a8';
        g.lineWidth = Math.max(1, r * .07);
        g.stroke();
        g.restore();
        g.restore();
    };
    return { ms: SECOND + 720, step(t) {
            one('up', t > UP, () => { if (own)
                show = S.hide(coin); burst(b, c, 12, ['#f6d391', '#c98f3e'], 170); shove(S, c, { push: 7, far: 100, skip: (n) => n === coin }); });
            if (t < UP)
                return;
            const rise = out(part(t, UP, SPIN)), f = inn(part(t, UP, SPLIT), 2.3) * TAU * 5;
            if (t < SPLIT) {
                const y = mix(c.y, m.y, rise) - Math.sin(rise * Math.PI) * 44 * k, tr = part(t, SPLIT - 260, SPLIT);
                draw(mix(c.x, m.x, rise) + Math.sin(t / 7) * 2 * tr, y, mix(1, BIG, rise), f);
                if (tr > 0) {
                    g.globalAlpha = .4 * tr;
                    draw(m.x - 9 * tr * k, m.y, BIG, f + 1);
                    draw(m.x + 9 * tr * k, m.y, BIG, f - 1);
                    g.globalAlpha = 1;
                }
            }
            one('two', t > SPLIT, () => { burst(b, m, 36, ['#ffe7a8', '#f6d391', '#c98f3e'], 430); shove(S, m, { push: 11, far: 170, skip: (n) => n === coin }); });
            if (t >= SPLIT && t < SECOND) {
                const a = part(t, SPLIT, SPLIT + 200), one1 = inn(part(t, SPLIT + 150, DOWN), 1.5), two = inn(part(t, DOWN + 70, SECOND), 1.6), sp = part(t, SPLIT, DOWN), xa = m.x - out(a) * 48 * k, xb = m.x + out(a) * 48 * k;
                if (one1 < 1)
                    draw(mix(xa, c.x, one1), mix(m.y, c.y, one1) - Math.sin(part(t, SPLIT, DOWN) * Math.PI) * 58 * k, mix(BIG, 1, one1), (1 - one1) * TAU * 1.5);
                draw(mix(xb, c.x, two), mix(m.y, c.y, two) - Math.sin(two * Math.PI) * 70 * k - Math.sin(sp * Math.PI) * 14 * k, mix(BIG, 1, two), two > 0 ? (1 - two) * TAU * 2 : (1 - out(sp)) * TAU * 2);
            }
            one('a', t > DOWN, () => { show(); if (own)
                press(S, coin, 1); burst(b, c, 12, ['#f6d391', '#c98f3e'], 160); });
            one('b', t > SECOND, () => { press(S, own ? coin : b.pic, 1.5); burst(b, c, 28, ['#ffe7a8', '#f6d391', '#c98f3e'], 300); shove(S, c, { push: 9, far: 130, skip: (n) => n === coin || field.some((q) => q.el === n) }); field.sort((x, y) => Math.hypot(x.x - c.x, x.y - c.y) - Math.hypot(y.x - c.x, y.y - c.y)).forEach((q, i) => S.move(q.el, [{ transform: 'none' }, { transform: 'translateY(-6px) scale(1.02)', offset: .4 }, { transform: 'translateY(1px)', offset: .8 }, { transform: 'none' }], { duration: 280, delay: 60 + i * 45, easing: 'ease-out' })); b.turn(); });
        } };
};
const drain = (b) => {
    const { S, F, p, v, hi: g } = b, hp = b.hp, one = once(), seal = ((hp === null || hp === void 0 ? void 0 : hp.seal) || (hp === null || hp === void 0 ? void 0 : hp.b) || seen(S.app, '.vit-hp') || b.pic), c = S.at(seal), GRAB = 260, PULL = 640, EAT = 620;
    const L = around(b, p).filter((q) => q.w > 44 && q.h > 22 && q.h < 130 && !q.el.contains(seal) && q.t > v.t).slice(0, v.w > 700 ? 16 : 12), Q = L.map((q, i) => ({ q, at: GRAB + i * 62, n: (null), done: false, d: Math.hypot(q.x - c.x, q.y - c.y) })), LAST = GRAB + Math.max(0, L.length - 1) * 62 + PULL + EAT;
    let got = 0;
    return { ms: LAST + 900, step(t, dt) {
            for (const o of Q) {
                if (t < o.at || o.done)
                    continue;
                const { q } = o, s = t - o.at;
                if (!o.n) {
                    o.n = ghosts(b.w, q)[0] || null;
                    if (!o.n) {
                        o.done = true;
                        got++;
                        continue;
                    }
                    o.n.style.filter = 'grayscale(1) brightness(1.7) contrast(.75)';
                    S.move(q.el, [{ transform: 'none', filter: 'none' }, { transform: 'translateY(4px) scale(.955)', filter: 'grayscale(1) brightness(.72)', offset: .22 }, { transform: 'translateY(4px) scale(.955)', filter: 'grayscale(1) brightness(.72)', offset: .72 }, { transform: 'none', filter: 'none' }], { duration: LAST - o.at + 420, easing: 'ease-in-out' });
                }
                const off = out(part(s, 0, 260)), z = inn(part(s, PULL - 380, PULL + EAT * .55), 2.4), x = mix(q.x, c.x, z), y = mix(q.y - 15 * off, c.y, z), a = Math.atan2(c.y - q.y, c.x - q.x), st = Math.sin(z * Math.PI) * .7, hold = Math.sin(s / 24) * 1.6 * off * (1 - part(z, 0, .1)), k0 = 1 - z * .86;
                o.n.style.opacity = `${(.72 * off * (1 - part(z, .88, 1))).toFixed(2)}`;
                o.n.style.transform = `translate(${(x - q.x + hold).toFixed(1)}px, ${(y - q.y).toFixed(1)}px) rotate(${a.toFixed(3)}rad) scale(${(1 + st).toFixed(3)}, ${(1 - st * .55).toFixed(3)}) rotate(${(-a).toFixed(3)}rad) scale(${k0.toFixed(3)})`;
                if (z > 0)
                    for (let i = many(26, dt); i--;)
                        F.spark(x + rnd(-.3, .3) * q.w * k0, y + rnd(-.3, .3) * q.h * k0, 0, 0, 'necro', { life: .4, fall: 0, len: .03, to: { x: c.x, y: c.y, k: 70 } });
                if (z < .3 && off > .4) {
                    g.save();
                    g.lineCap = 'round';
                    for (let i = 0; i < 4; i++) {
                        const X = q.l + q.w * (.16 + i * .226), w = Math.sin(s / 70 + i * 2) * 5;
                        g.strokeStyle = `rgba(222, 206, 240, ${.6 * (1 - z / .3)})`;
                        g.lineWidth = 1.7;
                        g.beginPath();
                        g.moveTo(X, q.t + q.h * .5);
                        g.quadraticCurveTo(X + w, y - 4, X + (x - q.x) * .5, y);
                        g.stroke();
                    }
                    g.restore();
                }
                if (z >= 1) {
                    o.done = true;
                    o.n.remove();
                    got++;
                    S.move(seal, [{ transform: 'none' }, { transform: 'scale(1.17)', offset: .35 }, { transform: 'none' }], { duration: 170 });
                    for (let i = 0; i < 7; i++) {
                        const f = rnd(0, TAU);
                        F.spark(c.x, c.y, Math.cos(f) * rnd(60, 190), Math.sin(f) * rnd(60, 190), i % 2 ? 'necro' : 'heal');
                    }
                    hp === null || hp === void 0 ? void 0 : hp.put(got / Q.length);
                }
            }
            one('end', got >= Q.length && t > 300, () => { hp === null || hp === void 0 ? void 0 : hp.put(1); press(S, seal, 1); for (let i = 0; i < 26; i++) {
                const f = i / 26 * TAU, u = rnd(120, 330);
                F.spark(c.x + Math.cos(f) * c.w * .4, c.y + Math.sin(f) * c.w * .4, Math.cos(f) * u, Math.sin(f) * u, 'heal');
            } b.turn(); });
        } };
};
const music = (b) => {
    const { S, F, k, v, p, hi: g, row } = b, one = once(), N = 8, C = ['#ffd6ee', '#ffe6b0', '#d9f7c4', '#bdf3ea', '#bfe2ff', '#cfd0ff', '#e6c8ff', '#ffffff'], END = 3050, wide = v.w > 700;
    const ST = Array.from({ length: N }, (_, i) => { const u = i / (N - 1), a = { x: p.l + p.w * mix(.98, .06, u), y: p.t + p.h * mix(.8, 1, Math.min(1, u * 3)) }, q = u * (v.w + v.h * .72), z = q < v.h * .72 ? { x: v.l + v.w + 4, y: v.t + v.h * (.3 + .7 * q / (v.h * .72)) } : { x: v.l + v.w - (q - v.h * .72) * .93, y: v.t + v.h + 4 }; return { a, z, L: Math.hypot(z.x - a.x, z.y - a.y), hits: ([]) }; });
    const SEQ = [0, 1, 2, 3, 4, 5, 6, 7, 5, 3, 6, 4, 2, 0].map((i, n) => ({ i, at: 620 + n * 128 + (n > 7 ? 90 : 0) }));
    for (const s of SEQ)
        ST[s.i].hits.push(s.at);
    return { ms: END + 420, step(t, dt) {
            const off = inn(part(t, END - 380, END + 40));
            g.save();
            g.beginPath();
            g.rect(v.l, v.t, v.w, v.h);
            g.clip();
            g.lineCap = 'round';
            ST.forEach((s, i) => {
                const q = out(part(t, 90 + i * 38, 420 + i * 38), 2.4);
                if (q <= 0 || off >= 1)
                    return;
                const dx = s.z.x - s.a.x, dy = s.z.y - s.a.y, nx = -dy / s.L, ny = dx / s.L, A = { x: mix(s.a.x, row.x, off * .8), y: mix(s.a.y, row.y, off * .8) }, Z = { x: mix(s.a.x + dx * q, row.x, off), y: mix(s.a.y + dy * q, row.y, off) };
                let amp = 0, last = 0;
                for (const h of s.hits)
                    if (t > h) {
                        amp = Math.max(amp, Math.exp(-(t - h) / 420) * part(t, h, h + 22));
                        last = h;
                    }
                const M = 2 + (i % 3), ws = Math.cos((t - last) / (13 + i * 2.2)), n = Math.ceil(s.L / 13);
                const wave = (z) => { g.beginPath(); for (let j = 0; j <= n; j++) {
                    const u = j / n, o = Math.sin(u * Math.PI * M) * amp * (13 + i) * k * z;
                    g.lineTo(mix(A.x, Z.x, u) + nx * o, mix(A.y, Z.y, u) + ny * o);
                } };
                if (amp > .04) {
                    g.strokeStyle = C[i];
                    for (const z of [1, .6, -.6, -1]) {
                        g.globalAlpha = .34 * (1 - off);
                        g.lineWidth = 1.3;
                        wave(z);
                        g.stroke();
                    }
                }
                g.globalAlpha = (.72 + .28 * amp) * (1 - off * .5);
                wave(ws);
                g.strokeStyle = 'rgba(120, 100, 180, .5)';
                g.lineWidth = 4.2;
                g.stroke();
                g.strokeStyle = C[i];
                g.lineWidth = 1.7 + amp * 1.3;
                g.stroke();
                g.globalAlpha = 1;
            });
            g.restore();
            SEQ.forEach((e, n) => one(`p${n}`, t > e.at, () => {
                const s = ST[e.i], M = 2 + (e.i % 3), u0 = (.5 + n % M) / M, at = (u) => ({ x: mix(s.a.x, s.z.x, u), y: mix(s.a.y, s.z.y, u) });
                for (let j = 0; j < M; j++) {
                    const c = at((j + .5) / M);
                    if (c.x < v.l || c.x > v.l + v.w || c.y > v.t + v.h)
                        continue;
                    for (let r = 0; r < 5; r++)
                        F.dot('s', c.x + rnd(-5, 5), c.y + rnd(-5, 5), rnd(-34, 34), rnd(-74, -14), { ramp: [[.35, '#ffffff'], [1, C[e.i]]], r: rnd(.8, 2), life: rnd(.55, 1.1), fall: -8, drag: 1.2, len: .008 });
                }
                const c = at(u0);
                b.w.list.filter((q) => q.el !== b.pic && Math.hypot(q.x - c.x, q.y - c.y) < 150).sort((x, y) => Math.hypot(x.x - c.x, x.y - c.y) - Math.hypot(y.x - c.x, y.y - c.y)).slice(0, wide ? 4 : 3).forEach((q, j) => S.move(q.el, [{ transform: 'none' }, { transform: `translateY(-3.4px) rotate(${n % 2 ? .7 : -.7}deg)`, offset: .3 }, { transform: 'translateY(1.4px)', offset: .68 }, { transform: 'none' }], { duration: 620, delay: j * 55, easing: 'ease-in-out' }));
            }));
            one('end', t > END - 40, () => { burst(b, row, 18, C, 120, 0); b.turn(); });
        } };
};
export const ROWS = {
    'surge-51': guard, 'surge-53': sober, 'surge-55': bald, 'surge-57': ember, 'surge-59': crystal, 'surge-61': scream, 'surge-65': thunder,
    'surge-67': dread, 'surge-69': vanish, 'surge-71': halved, 'surge-73': venom, 'surge-75': radiant, 'surge-79': flutter, 'surge-81': extra,
    'surge-83': drain, 'surge-89': hush, 'surge-91': again, 'surge-93': bigger, 'surge-95': pierced, 'surge-97': music, 'surge-99': spring,
};
