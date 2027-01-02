// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/surge-a.js
import { part, mix, inn, out, both, rnd, clamp, press, shove, warm, seen } from '../kit.js';
import { ghosts, tug } from '../holds/world.js';
import { shot } from '../shot.js';
import { TAU, HUES, shake, frame, ball, put, hero, stagePoint, copy, sheet, many, pour, line, plume, cube, d20, thud } from './surge-draw.js';
const size = (b) => {
    const up = b.die % 2 === 0, n = b.die, T0 = 560, STEP = 95, END = T0 + n * STEP, k = b.k;
    let z = 1, cog = 0;
    return hero(b, { back: END + 620, up: 30,
        pose(t, a) {
            const i = clamp((t - T0) / STEP, 0, n), s = Math.floor(i) + (i % 1 ? out(i % 1, 3) : 0);
            z = 1 + (up ? .048 : -.042) * s * a.q;
            a.sy = z;
            a.sx = 1 - (z - 1) * .32;
        },
        step(t, dt, a) {
            const { hi: g, F } = b, L = a.w * .84745, show = out(part(t, 420, 560)) * (1 - part(t, END + 480, END + 620));
            if (show <= 0)
                return;
            const x = a.x - a.w * .5 - 34 * k, y0 = a.y + L / 2, H = L * 1.62, top = y0 - H * show;
            g.save();
            g.fillStyle = '#c99a5c';
            g.strokeStyle = '#3a2413';
            g.lineWidth = 1.4;
            g.beginPath();
            g.roundRect(x - 9 * k, top, 18 * k, H * show, 3);
            g.fill();
            g.stroke();
            g.strokeStyle = '#4a2f18';
            for (let i = 0; i < 27; i++) {
                const y = y0 - 5 - i * H / 27.6;
                if (y < top + 3)
                    break;
                g.lineWidth = i % 5 ? 1 : 1.8;
                g.beginPath();
                g.moveTo(x + 9 * k, y);
                g.lineTo(x + (i % 5 ? 3 : -3) * k, y);
                g.stroke();
            }
            const head = Math.max(y0 - L * a.sy, top + 5);
            g.fillStyle = '#d9b675';
            g.strokeStyle = '#3a2413';
            g.lineWidth = 1.3;
            g.beginPath();
            g.roundRect(x - 13 * k, head - 5 * k, 26 * k, 10 * k, 3);
            g.fill();
            g.stroke();
            g.beginPath();
            g.moveTo(x + 13 * k, head);
            g.lineTo(a.x + a.w * .5 * a.sx, head);
            g.strokeStyle = '#d9b675';
            g.lineWidth = 3;
            g.stroke();
            g.restore();
            const now = clamp(Math.floor((t - T0) / STEP) + 1, 0, n);
            if (now > cog) {
                cog = now;
                for (let i = 0; i < 5; i++)
                    F.spark(x + 13 * k, head, rnd(20, 130), rnd(-90, 60), 'gold');
                if (!up)
                    for (const s of [-1, 1])
                        F.puff('dust', a.x + s * a.w * .45, y0, s * rnd(40, 110), -10, 5, 14, .35, { lo: true });
            }
        },
        land() { for (let i = 0; i < 12; i++)
            b.F.spark(b.p.x, b.p.t, rnd(-120, 120), rnd(-160, -40), 'gold'); } });
};
const mend = (b) => {
    const G = [[-.3, -.3, -.02, .0, 600], [.08, -.36, .34, -.16, 860], [-.2, .1, .26, .34, 1120]].map(([x0, y0, x1, y1, at]) => ({ x0, y0, x1, y1, at, wob: Array.from({ length: 9 }, () => rnd(-1, 1)) }));
    let done = false;
    return hero(b, { back: 2050,
        pose(t, a) { const q = part(t, 1560, 1700), r = part(t, 1780, 1920); a.sx = a.sy = 1 + .055 * (Math.sin(q * Math.PI) + Math.sin(r * Math.PI)); },
        over(g, w, h, t, q) {
            if (t > 1520)
                return;
            g.save();
            frame(g, w, h);
            g.clip();
            g.lineCap = g.lineJoin = 'round';
            for (const s of G) {
                const shut = both(part(t, s.at, s.at + 340)), open = q * (1 - shut), n = 8, dx = s.x1 - s.x0, dy = s.y1 - s.y0, l = Math.hypot(dx * w, dy * h), nx = -dy * h / l, ny = dx * w / l;
                const P = (i, side) => { const u = i / n, m = Math.sin(u * Math.PI) * 6 * w / 190 * open, j = s.wob[i] * 1.8 * (u % 1 ? 1 : 0); return [(s.x0 + dx * u) * w + nx * (side * m + j), (s.y0 + dy * u) * h + ny * (side * m + j)]; };
                const lip = [...Array.from({ length: n + 1 }, (_, i) => P(i, 1)), ...Array.from({ length: n + 1 }, (_, i) => P(n - i, -1))];
                g.beginPath();
                lip.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
                g.closePath();
                g.fillStyle = '#8e1c22';
                g.fill();
                g.strokeStyle = '#ff9a86';
                g.lineWidth = 1.8 * (1 - part(t, s.at + 340, s.at + 460));
                if (g.lineWidth > .1 && t < s.at + 460)
                    g.stroke();
                const pull = part(t, s.at - 160, s.at + 60);
                if (pull > 0 && shut < 1)
                    for (let i = 1; i < n; i++) {
                        const u = part(pull, i / n * .6, i / n * .6 + .4);
                        if (u <= 0)
                            continue;
                        const [ax, ay] = P(i, i % 2 ? 1 : -1), [bx, by] = P(clamp(i + (i % 2 ? 1 : -1), 0, n), i % 2 ? -1 : 1);
                        g.strokeStyle = '#ffcdb8';
                        g.lineWidth = 2.2;
                        g.beginPath();
                        g.moveTo(ax, ay);
                        g.lineTo(mix(ax, bx, u), mix(ay, by, u));
                        g.stroke();
                    }
            }
            g.restore();
        },
        step(t, dt, a) {
            const h = a.w * .84745;
            for (const s of G)
                if (t > s.at + 60 && t < s.at + 340)
                    for (let i = many(60, dt); i--;) {
                        const u = Math.random();
                        b.F.spark(a.x + mix(s.x0, s.x1, u) * a.w, a.y + mix(s.y0, s.y1, u) * h, rnd(-40, 40), rnd(-90, -20), 'heal', { fall: -60 });
                    }
            if (t > 1800 && !done) {
                done = true;
                pour(b, a, ['#ffb39c', '#ffd9c8', '#e88a78'], 26);
            }
        } });
};
const beard = (b) => {
    const N = 27, FE = Array.from({ length: N }, (_, i) => { const row = i % 3, u = (Math.floor(i / 3) + .5) / 9; return { u, row, at: 540 + row * 170 + Math.abs(u - .5) * 200 + rnd(0, 60), L: mix(.34, .5, 1 - Math.abs(u - .5) * 1.5) * (1 - row * .13), a: mix(2.35, .8, u) + rnd(-.1, .1), c: HUES[(i * 5 + row) % HUES.length], z: ['#7a3fb0', '#1f7fae', '#c2412f', '#2f8f56'][i % 4], ph: rnd(0, 6) }; }).sort((x, y) => x.row - y.row);
    const LOSE = FE[N - 5], HOLD = 1960;
    let sent = false;
    const fall = { x: 0, y: 0 };
    return hero(b, { back: 2620, low: -14 * b.k,
        pose(t, a) {
            const i = out(part(t, 1350, 1480)) * .35 + out(part(t, 1530, 1650)) * .3 + out(part(t, 1700, 1800)) * .35, o = both(part(t, HOLD, HOLD + 200)), u = i * (1 - o);
            a.r = -.15 * u + (u > .95 ? Math.sin(t / 9) * .014 : 0) + .05 * Math.sin(part(t, HOLD, HOLD + 380) * Math.PI);
            a.sx = a.sy = 1 + .07 * u;
            a.y -= 10 * u;
        },
        over(g, w, h, t, z) {
            if (sent)
                return;
            for (const f of FE) {
                const q = out(part(t, f.at, f.at + 260), 3);
                if (q <= 0 || (f === LOSE && t > HOLD + 60))
                    continue;
                const x = (f.u - .5) * w * .4, y = h * (.27 + .1 * (1 - ((f.u - .5) * 2) ** 2) - f.row * .035), sw = Math.sin(t / 170 + f.ph) * .05 + shake(part(t, HOLD, HOLD + 500), 4) * .14;
                g.save();
                g.translate(x, y);
                g.rotate(f.a + sw);
                plume(g, f.L * h * q * z, 8.5 * b.k * q * z, f.c, f.z, Math.cos(f.a) * 12);
                g.restore();
            }
        },
        step(t, dt, a) {
            const { hi: g } = b, h = a.w * .84745;
            if (t < HOLD + 60) {
                fall.x = a.x + (LOSE.u - .5) * a.w * .4;
                fall.y = a.y + h * .38;
            }
            else if (t < HOLD + 800) {
                const s = (t - HOLD - 60) / 740;
                g.save();
                g.globalAlpha = 1 - part(s, .8, 1);
                g.translate(fall.x + Math.sin(s * 9) * 24, fall.y + h * (.3 + .62 * s));
                g.rotate(1.57 + Math.cos(s * 9) * .7);
                g.translate(-LOSE.L * h / 2, 0);
                plume(g, LOSE.L * h, 8.5 * b.k, LOSE.c, LOSE.z, 8);
                g.restore();
            }
            const T = 2420;
            if (t > T) {
                if (!sent) {
                    sent = true;
                    b.S.when(b.S.now + 330, () => b.turn());
                }
                FE.forEach((f, i) => { if (f === LOSE)
                    return; const q = part(t, T + i * 5, T + 330 + i * 5); if (q >= 1)
                    return; const e = inn(q, 1.7), x = mix(a.x + (f.u - .5) * a.w * .4, b.row.x + (f.u - .5) * b.row.w * .5, e), y = mix(a.y + h * .33, b.row.y, e) - Math.sin(q * Math.PI) * 40, z = 1 - e * .75; g.save(); g.translate(x, y); g.rotate(f.a + e * 5); plume(g, f.L * h * z, 8.5 * b.k * z, f.c, f.z, 8); g.restore(); });
            }
        } });
};
const blue = (b) => {
    const W = b.card.width, H = b.card.height;
    const skin = copy(b.card, (g, w, h) => { g.globalCompositeOperation = 'color'; g.fillStyle = '#4f86d8'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'screen'; g.fillStyle = '#0c2140'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#b4d2ff'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; g.drawImage(b.card, 0, 0); });
    const [mask, m] = sheet(W, H), VE = Array.from({ length: 11 }, (_, i) => { let x = (i + .5) / 11, y = 1.02, a = -1.57 + (x - .5) * .5; const l = [[x, y]]; for (let j = 0; j < 15; j++) {
        a += rnd(-.55, .55) + (-1.57 - a) * .15;
        x += Math.cos(a) * .075;
        y += Math.sin(a) * .085;
        l.push([x, y]);
    } return { l, at: rnd(0, 180) }; });
    let done = false;
    return hero(b, { back: 2300,
        pose(t, a) { const q = part(t, 1500, 2100); if (q > 0 && q < 1) {
            const s = Math.sin(q * 7 * TAU) * Math.sin(q * Math.PI);
            a.r = s * .17;
            a.x += s * 7;
            a.sx = 1 + Math.abs(s) * .03;
        } },
        over(g, w, h, t) {
            const v = part(t, 520, 1000), f = part(t, 800, 1400);
            if (v <= 0)
                return;
            m.globalCompositeOperation = 'source-over';
            m.clearRect(0, 0, W, H);
            m.lineCap = m.lineJoin = 'round';
            m.strokeStyle = '#000';
            for (const { l, at } of VE) {
                const q = part(t, 520 + at, 960 + at);
                if (q <= 0)
                    continue;
                m.lineWidth = W * (.012 + .24 * inn(f, 1.6));
                line(m, l.map(([x, y]) => [x * W, y * H]), q);
                m.stroke();
            }
            if (f >= 1)
                m.fillRect(0, 0, W, H);
            else if (f > .7) {
                m.globalAlpha = part(f, .7, 1);
                m.fillRect(0, 0, W, H);
                m.globalAlpha = 1;
            }
            m.globalCompositeOperation = 'source-in';
            m.drawImage(skin, 0, 0);
            g.save();
            frame(g, w, h);
            g.clip();
            g.drawImage(mask, -w / 2, -h / 2, w, h);
            g.restore();
        },
        step(t, dt, a) {
            if (t > 1520 && t < 2050)
                for (let i = many(90, dt); i--;) {
                    const f = rnd(0, TAU);
                    b.F.dot('d', a.x + Math.cos(f) * a.w * .48, a.y + Math.sin(f) * a.w * .4, Math.cos(f) * rnd(120, 300), Math.sin(f) * rnd(60, 200) - 60, { r: rnd(1.4, 3.4), c: ['#7fb2ff', '#2456c8'], life: rnd(.35, .6), fall: 520 });
                }
            if (t > 2130 && !done) {
                done = true;
                pour(b, a, ['#4f8dff', '#9cc4ff', '#2456c8'], 34, 1.2);
            }
        } });
};
const third = (b) => {
    let done = false;
    return hero(b, { back: 2350,
        pose(t, a) { const q = part(t, 560, 760); a.r = shake(q, 3) * .03; },
        over(g, w, h, t, z) {
            const crease = part(t, 520, 720), sq = both(part(t, 760, 900)) * .32 + out(part(t, 980, 1160)) * .68, bl = Math.sin(part(t, 1960, 2100) * Math.PI), open = sq * (1 - bl) * (1 - part(t, 2300, 2400)), R = w * .15, y = -h * .24;
            if (crease <= 0 || t > 2480)
                return;
            const dx = (both(part(t, 1200, 1320)) * -1 + both(part(t, 1440, 1580)) * 2 - both(part(t, 1720, 1820))) * R * .36, dy = both(part(t, 1720, 1820)) * R * .1, up = R * .66 * open, dn = R * .5 * open, L = R * crease;
            const eye = () => { g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(0, -up * 2, L, 0); g.quadraticCurveTo(0, dn * 2, -L, 0); g.closePath(); };
            g.save();
            g.translate(0, y);
            g.lineCap = 'round';
            if (open > .02) {
                g.save();
                eye();
                {
                    const e = g.createLinearGradient(0, -up, 0, dn);
                    e.addColorStop(0, '#8f7663');
                    e.addColorStop(.4, '#e2d2b8');
                    e.addColorStop(1, '#b79f86');
                    g.fillStyle = e;
                }
                g.fill();
                g.clip();
                const c = g.createRadialGradient(dx, dy, R * .05, dx, dy, R * .46);
                c.addColorStop(0, '#ffe9a0');
                c.addColorStop(.5, '#c564e0');
                c.addColorStop(.9, '#4a1f86');
                c.addColorStop(1, '#22103f');
                g.fillStyle = c;
                g.beginPath();
                g.arc(dx, dy, R * .46, 0, TAU);
                g.fill();
                g.fillStyle = '#140a24';
                g.beginPath();
                g.ellipse(dx, dy, R * mix(.05, .13, part(t, 1160, 1400)), R * .3, 0, 0, TAU);
                g.fill();
                ball(g, dx - R * .14, dy - R * .17, R * .08, '#fff');
                g.strokeStyle = 'rgba(60, 20, 30, .45)';
                g.lineWidth = 5 * z;
                g.beginPath();
                g.moveTo(-L, 0);
                g.quadraticCurveTo(0, -up * 2, L, 0);
                g.stroke();
                g.restore();
            }
            eye();
            g.strokeStyle = '#4b2230';
            g.lineWidth = 2.6 * z;
            g.stroke();
            g.strokeStyle = 'rgba(75, 34, 48, .6)';
            g.lineWidth = 1.5 * z;
            g.beginPath();
            g.moveTo(-L * .8, -up * 1.25 - 5 * z);
            g.quadraticCurveTo(0, -up * 1.5 - 9 * z, L * .8, -up * 1.25 - 5 * z);
            g.stroke();
            if (open > .2)
                for (let i = -3; i <= 3; i++) {
                    const u = i / 3.6, X = L * u, Y = -up * (1 - u * u);
                    g.strokeStyle = '#2c1220';
                    g.lineWidth = 1.7 * z;
                    g.beginPath();
                    g.moveTo(X, Y);
                    g.lineTo(X * 1.2, Y - R * .2 * open);
                    g.stroke();
                }
            g.restore();
        },
        step(t, dt, a) { if (t > 2180 && !done) {
            done = true;
            pour(b, { x: a.x, y: a.y - a.w * .2 }, ['#c564e0', '#ffe9a0', '#8f6bff'], 26);
        } } });
};
const astral = (b) => {
    const STAR = Array.from({ length: 90 }, () => ({ x: rnd(-.75, .75), y: rnd(-.75, .75), z: rnd(.25, 1), r: rnd(.5, 1.5) }));
    const soft = copy(b.card, (g, w, h) => { g.globalCompositeOperation = 'destination-in'; g.translate(w / 2, h / 2); g.scale(1, h / w); const l = g.createRadialGradient(0, 0, w * .22, 0, 0, w * .47); l.addColorStop(0, '#000'); l.addColorStop(1, 'rgba(0, 0, 0, 0)'); g.fillStyle = l; g.fillRect(-w, -w, w * 2, w * 2); });
    let done = false;
    return hero(b, { back: 2500,
        over(g, w, h, t) {
            const q = both(part(t, 540, 820)), far = both(part(t, 760, 1500)) * (1 - both(part(t, 1900, 2380))), shut = 1 - part(t, 2380, 2500);
            if (q <= 0 || shut <= 0)
                return;
            const see = q * shut;
            g.save();
            frame(g, w, h);
            g.clip();
            g.globalAlpha = see;
            const l = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
            l.addColorStop(0, '#130e30');
            l.addColorStop(.45, '#33296e');
            l.addColorStop(.7, '#5b4fa0');
            l.addColorStop(1, '#191338');
            g.fillStyle = l;
            g.fillRect(-w / 2, -h / 2, w, h);
            g.lineWidth = 10;
            for (let i = 0; i < 4; i++) {
                g.strokeStyle = `rgba(222, 220, 255, ${.1 + i * .035})`;
                g.beginPath();
                for (let x = -w / 2 - 10; x <= w / 2 + 10; x += 12)
                    g.lineTo(x, (i - 1.5) * h * .24 + Math.sin(x / 38 + i * 2 + t / 700) * h * .09);
                g.stroke();
            }
            for (const s of STAR) {
                const z = .6 + s.z * (.5 + far), x = s.x * w * z, y = s.y * h * z;
                ball(g, x, y, s.r * (s.z + .3), '#fff');
            }
            const z = mix(1, .3, far), dr = Math.sin(t / 420) * .22 * far, X = Math.sin(far * 2.4) * w * .16, Y = -h * .1 * far, sag = Math.sin(t / 260) * 8;
            if (far > .01) {
                g.strokeStyle = '#f4f2ff';
                g.lineWidth = 2;
                g.beginPath();
                g.moveTo(X, Y);
                g.bezierCurveTo(X + w * .12, Y + h * .25 + sag, w * .02, h * .3 - sag, -w * .12, h * .52);
                g.stroke();
                g.strokeStyle = 'rgba(180, 170, 255, .5)';
                g.lineWidth = 5;
                g.stroke();
            }
            g.translate(X, Y);
            g.rotate(dr);
            g.scale(z, z);
            g.globalAlpha = 1;
            g.drawImage(soft, -w / 2, -h / 2, w, h);
            g.globalAlpha = 1 - part(far, 0, .16);
            if (g.globalAlpha > .01)
                g.drawImage(b.card, -w / 2, -h / 2, w, h);
            g.restore();
            g.save();
            frame(g, w, h);
            g.strokeStyle = `rgba(214, 206, 255, ${see})`;
            g.lineWidth = 3;
            g.stroke();
            g.restore();
        },
        step(t, dt, a) {
            if (t > 600 && t < 2300)
                for (let i = many(16, dt); i--;) {
                    const s = Math.random() < .5 ? -1 : 1;
                    b.F.spark(a.x + s * a.w * .5, a.y + rnd(-.4, .4) * a.w, s * rnd(8, 40), rnd(-24, 24), 'force', { fall: 0, life: rnd(.5, 1) });
                }
            if (t > 2390 && !done) {
                done = true;
                pour(b, a, ['#d6ceff', '#ffffff', '#8f86d8'], 24);
            }
        } });
};
const age = (b) => (b.die % 2 ? younger : older)(b);
const older = (b) => {
    const n = b.die, T0 = 560, STEP = 110, END = T0 + n * STEP + 250;
    const old = copy(b.card, (g, w, h) => { g.globalCompositeOperation = 'color'; g.globalAlpha = .75; g.fillStyle = '#a07a46'; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.fillStyle = '#f0dcb6'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'screen'; g.fillStyle = 'rgba(190, 160, 110, .16)'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; g.drawImage(b.card, 0, 0); });
    const CR = Array.from({ length: 26 }, (_, i) => { let x = rnd(-.5, .5), y = rnd(-.5, .5), a = rnd(0, TAU); const l = [[x, y]]; for (let j = 0; j < 7; j++) {
        a += rnd(-.9, .9);
        x += Math.cos(a) * .05;
        y += Math.sin(a) * .06;
        l.push([x, y]);
    } return { l, at: i / 26 }; });
    let year = 0;
    return hero(b, { back: END + 450,
        pose(t, a) { const s = part(t, T0, END); a.sy = 1 - .035 * s * a.q; a.r = .03 * s * a.q; },
        over(g, w, h, t) {
            const q = part(t, T0, END - 150);
            if (q <= 0)
                return;
            g.globalAlpha = q;
            g.drawImage(old, -w / 2, -h / 2, w, h);
            g.globalAlpha = 1;
            g.save();
            frame(g, w, h);
            g.clip();
            g.lineCap = 'round';
            for (const c of CR) {
                const u = part(q, c.at * .75, c.at * .75 + .25);
                if (u <= 0)
                    continue;
                const l = c.l.map(([x, y]) => [x * w, y * h]);
                g.strokeStyle = 'rgba(48, 28, 12, .8)';
                g.lineWidth = 1.3;
                line(g, l, u);
                g.stroke();
                g.save();
                g.translate(1, 1.2);
                g.strokeStyle = 'rgba(255, 236, 200, .6)';
                g.lineWidth = .9;
                line(g, l, u);
                g.stroke();
                g.restore();
            }
            g.restore();
        },
        step(t, dt, a) {
            const y = clamp(Math.floor((t - T0) / STEP) + 1, 0, n), h = a.w * .84745;
            if (y > year) {
                year = y;
                const x = a.x + rnd(-.4, .4) * a.w;
                for (let i = 0; i < 5; i++)
                    b.F.puff('dust', x + rnd(-12, 12), a.y + h * .48, rnd(-24, 24), rnd(30, 90), 3, rnd(9, 16), rnd(.4, .7), { a: .9 });
                for (let i = 0; i < 9; i++)
                    b.F.dot('s', x + rnd(-14, 14), a.y + h * .48, rnd(-20, 20), rnd(10, 60), { ramp: [[1, '#cdb48a']], r: rnd(.6, 1.3), life: rnd(.4, .7), fall: 420 });
            }
        } });
};
const younger = (b) => {
    const n = b.die, T0 = 600, END = T0 + 420 + n * 60, NX = 9, NY = 8, W = b.card.width, H = b.card.height;
    const fresh = copy(b.card, (g, w, h) => { g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255, 214, 170, .5)'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'screen'; g.fillStyle = 'rgba(255, 140, 100, .06)'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; g.drawImage(b.card, 0, 0); });
    const dull = copy(b.card, (g, w, h) => { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(92, 70, 44, .42)'; g.fillRect(0, 0, w, h); });
    const J = Array.from({ length: NY + 1 }, (_, y) => Array.from({ length: NX + 1 }, (_, x) => [(x + (x && x < NX ? rnd(-.46, .46) : 0)) / NX, (y + (y && y < NY ? rnd(-.46, .46) : 0)) / NY]));
    const CH = Array.from({ length: NX * NY }, (_, i) => { const x = i % NX, y = Math.floor(i / NX), p = [J[y][x], J[y][x + 1], J[y + 1][x + 1], J[y + 1][x]], cx = (p[0][0] + p[2][0]) / 2, cy = (p[0][1] + p[2][1]) / 2; return { p, cx, cy, at: T0 + Math.hypot(cx - .5, cy - .45) / .7 * (END - T0 - 300) + rnd(0, 300), vx: (cx - .5) * rnd(60, 180), s: rnd(-5, 5) }; });
    return hero(b, { back: END + 560,
        pose(t, a) { const q = part(t, END, END + 260); a.sx = a.sy = 1 + .05 * Math.sin(q * Math.PI); },
        over(g, w, h, t, q) {
            g.drawImage(fresh, -w / 2, -h / 2, w, h);
            for (const c of CH) {
                const lift = part(t, c.at - 140, c.at), f = Math.max(0, t - c.at) / 1000, a = 1 - part(f, .4, .65);
                if (a <= 0)
                    continue;
                g.save();
                g.translate((c.cx - .5) * w + c.vx * f, (c.cy - .5) * h + 620 * f * f - lift * 2.5);
                g.rotate(c.s * f + lift * .12);
                g.scale(1, f ? Math.cos(f * 11) * .8 + .2 : 1);
                g.globalAlpha = a;
                g.beginPath();
                c.p.forEach(([x, y], i) => { const X = (x - c.cx) * w, Y = (y - c.cy) * h; if (i)
                    g.lineTo(X, Y);
                else
                    g.moveTo(X, Y); });
                g.closePath();
                g.save();
                g.clip();
                g.drawImage(b.card, 0, 0, W, H, -c.cx * w, -c.cy * h, w, h);
                g.globalAlpha = a * q * part(t, 380, 600);
                g.drawImage(dull, 0, 0, W, H, -c.cx * w, -c.cy * h, w, h);
                g.restore();
                if (lift > 0) {
                    g.strokeStyle = `rgba(255, 238, 206, ${f ? .55 : lift * .3})`;
                    g.lineWidth = .8;
                    g.stroke();
                }
                g.restore();
            }
        } });
};
function pot(g, s, stem, bud, sway) {
    g.lineJoin = 'round';
    g.lineCap = 'round';
    if (stem > 0) {
        const L = 56 * stem, tx = Math.sin(sway) * 16, ty = -74 - L;
        g.strokeStyle = '#1f3d1c';
        g.lineWidth = 7;
        const st = () => { g.beginPath(); g.moveTo(0, -72); g.quadraticCurveTo(-7 * stem, -76 - L * .5, tx, ty); g.stroke(); };
        g.save();
        g.scale(s, s);
        st();
        g.strokeStyle = '#6fae48';
        g.lineWidth = 4.4;
        st();
        for (const d of [-1, 1]) {
            const q = part(stem, .4, .9);
            if (!q)
                continue;
            g.save();
            g.translate(-3, -76 - L * (.34 + (d > 0 ? .14 : 0)));
            g.rotate(d * .5 + sway * .3);
            g.scale(d * q, q);
            g.beginPath();
            g.moveTo(0, 0);
            g.quadraticCurveTo(14, -17, 34, -8);
            g.quadraticCurveTo(19, 7, 0, 0);
            g.fillStyle = '#86c258';
            g.fill();
            g.strokeStyle = '#1f3d1c';
            g.lineWidth = 1.5;
            g.stroke();
            g.restore();
        }
        g.save();
        g.translate(tx, ty);
        g.rotate(sway * .7);
        for (let i = 0; i < 8; i++) {
            g.save();
            g.rotate(i / 8 * TAU);
            g.beginPath();
            g.ellipse(0, -mix(6, 17, bud), mix(4, 9, bud), mix(8, 15, bud), 0, 0, TAU);
            g.fillStyle = i % 2 ? '#ff9ac6' : '#ffb7d6';
            g.fill();
            g.strokeStyle = '#8c2c5a';
            g.lineWidth = 1.4;
            g.stroke();
            g.restore();
        }
        ball(g, 0, 0, mix(3, 9.5, bud), '#ffd45e');
        g.strokeStyle = '#a8691c';
        g.lineWidth = 1.4;
        g.stroke();
        g.restore();
        g.restore();
    }
    g.save();
    g.scale(s, s);
    const l = g.createLinearGradient(-44, 0, 44, 0);
    l.addColorStop(0, '#d9764a');
    l.addColorStop(.35, '#e8946a');
    l.addColorStop(1, '#8f3f24');
    g.beginPath();
    g.moveTo(-38, -56);
    g.lineTo(-27, 0);
    g.lineTo(27, 0);
    g.lineTo(38, -56);
    g.closePath();
    g.fillStyle = l;
    g.fill();
    g.strokeStyle = '#3f1a0e';
    g.lineWidth = 2;
    g.stroke();
    g.beginPath();
    g.ellipse(0, -73, 40, 7, 0, 0, TAU);
    g.fillStyle = '#4a2e1e';
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(-45, -73);
    g.quadraticCurveTo(0, -61, 45, -73);
    g.lineTo(43, -56);
    g.quadraticCurveTo(0, -44, -43, -56);
    g.closePath();
    g.fillStyle = l;
    g.fill();
    g.stroke();
    g.restore();
}
const potted = (b) => {
    const blank = sheet(1, 1)[0], c = stagePoint(b, 96 * b.k), s = c.w / 118, FLIP = 640, DOWN = 900, BACK = 2560;
    let hit = false, done = false;
    const isPot = (t) => t > FLIP && t < BACK;
    return hero(b, { back: 2760, low: 96 * b.k, src: () => blank,
        pose(t, a) {
            const f = part(t, 500, FLIP + 140), g = part(t, BACK - 140, BACK + 140), wob = part(t, 1780, 2060), wob2 = part(t, 2120, 2400);
            const spin = f < 1 ? Math.cos(f * Math.PI) : g > 0 && g < 1 ? -Math.cos(g * Math.PI) : 1;
            a.sx = Math.max(.04, Math.abs(spin));
            if (t < DOWN)
                a.y -= Math.sin(part(t, 500, DOWN) * Math.PI) * 62 * b.k * (t > 500 ? 1 : 0);
            const sq = part(t, DOWN, DOWN + 200);
            if (sq > 0 && sq < 1) {
                a.sy = 1 - .16 * Math.sin(sq * Math.PI);
                a.sx *= 1 + .12 * Math.sin(sq * Math.PI);
            }
            a.r = Math.sin(wob * Math.PI) * .2 + shake(part(t, 2060, 2300), 2) * .05 - Math.sin(wob2 * Math.PI) * .24;
        },
        over(g, w, h, t) {
            if (!isPot(t)) {
                g.drawImage(b.card, -w / 2, -h / 2, w, h);
                return;
            }
            g.save();
            g.translate(0, h / 2);
            pot(g, s, out(part(t, 1080, 1420)) * (1 - part(t, BACK - 160, BACK)), out(part(t, 1360, 1640), 3), Math.sin(t / 320) * .12 + shake(part(t, 1780, 2560), 4) * .3);
            g.restore();
        },
        step(t, dt, a) {
            const y = a.y + a.w * .42;
            if (t > DOWN && !hit) {
                hit = true;
                thud(b, { x: a.x, y }, 13, 34 * b.k);
                for (let i = 0; i < 9; i++)
                    b.F.shard(a.x + rnd(-20, 20), y - 70 * s, rnd(-120, 120), rnd(-10, 40), rnd(1.6, 3.2), ['#6b4630', '#3c2416']);
            }
            if (t > 2440 && !done) {
                done = true;
                pour(b, { x: a.x, y: a.y }, ['#ffb7d6', '#86c258', '#e8946a'], 22);
            }
        } });
};
function bubble(g, x, y, r, t, s) {
    g.save();
    g.translate(x, y);
    const w = Math.sin(t / 130 + r) * .05;
    g.scale(1 + w, 1 - w);
    const c = g.createRadialGradient(0, 0, r * .55, 0, 0, r);
    c.addColorStop(0, 'rgba(255, 140, 205, .06)');
    c.addColorStop(.75, 'rgba(255, 128, 200, .26)');
    c.addColorStop(1, 'rgba(255, 110, 190, .7)');
    g.fillStyle = c;
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    g.fill();
    g.strokeStyle = '#ff9ad2';
    g.lineWidth = 1.6;
    g.stroke();
    g.lineCap = 'round';
    g.strokeStyle = '#8fe0ff';
    g.lineWidth = 1.7;
    g.beginPath();
    g.arc(0, 0, r * .84, .35, 1.25);
    g.stroke();
    g.strokeStyle = '#ffffff';
    g.lineWidth = 2.4;
    g.beginPath();
    g.arc(0, 0, r * .74, -2.6, -1.85);
    g.stroke();
    ball(g, r * .34, -r * .56, r * .07, '#fff');
    if (s) {
        g.rotate(Math.sin(t / 300 + r) * .3);
        g.fillStyle = '#fff3fa';
        g.strokeStyle = 'rgba(110, 20, 80, .8)';
        g.lineWidth = 3;
        g.font = `700 ${(r * 1.05).toFixed(1)}px Georgia, serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.strokeText(s, 0, r * .06);
        g.fillText(s, 0, r * .06);
    }
    g.restore();
}
const bubbles = (b) => {
    const TXT = ['П', 'р', 'и', 'в', 'е', 'т', '!', '', '', ''], B = TXT.map((s, i) => ({ s, at: s ? 600 + i * 180 : 700 + (i - 7) * 330, r: (s ? rnd(20, 26) : rnd(6, 11)) * b.k, vx: (i % 2 ? 1 : -1) * rnd(75, 190) * b.k, up: (i % 4 < 2 ? rnd(-10, 60) : rnd(90, 150)) * b.k, ph: rnd(0, 6), life: rnd(850, 1150), x: 0, y: 0, on: false, off: false }));
    let done = false;
    return hero(b, { back: 2200, low: 60 * b.k,
        pose(t, a) { for (const u of B) {
            const q = part(t, u.at - 90, u.at + 90);
            if (u.s && q > 0 && q < 1) {
                const e = Math.sin(q * Math.PI);
                a.sy += .035 * e;
                a.sx -= .02 * e;
            }
        } },
        step(t, dt, a) {
            const { hi: g, F } = b, mx = a.x, my = a.y + a.w * .2;
            for (const u of B) {
                const s = t - u.at;
                if (s < 0 || u.off)
                    continue;
                if (!u.on) {
                    u.on = true;
                    u.x = mx;
                    u.y = my;
                }
                const grow = out(part(s, 0, 210)), f = Math.max(0, s - 180) / 1000;
                const x = u.x + u.vx * f + Math.sin(f * 4 + u.ph) * 9, y = u.y - u.up * f - 24 * b.k * part(s, 0, 260);
                if (s > u.life) {
                    u.off = true;
                    for (let i = 0; i < 13; i++) {
                        const q = rnd(0, TAU), v = rnd(70, 190);
                        F.dot('s', x + Math.cos(q) * u.r, y + Math.sin(q) * u.r, Math.cos(q) * v, Math.sin(q) * v, { ramp: [[.2, '#ffffff'], [1, i % 3 ? '#ff8ccb' : '#8fe0ff']], r: rnd(.6, 1.4), life: rnd(.18, .36), fall: 260 });
                    }
                    continue;
                }
                bubble(g, x, y, u.r * grow, t, u.s);
            }
            if (t > 2080 && !done) {
                done = true;
                pour(b, { x: a.x, y: my }, ['#ff8ccb', '#ffd0ea', '#8fe0ff'], 24);
            }
        } });
};
const chaos = (b) => {
    const { v, p, hi: g, F, S } = b, far = Math.max(...[[v.l, v.t], [v.l + v.w, v.t], [v.l, v.t + v.h], [v.l + v.w, v.t + v.h]].map(([x, y]) => Math.hypot(x - p.x, y - p.y)));
    const GO = [[0, .5], [760, .74], [1580, 1.04]], R0 = p.w * .42, ph = GO.map(() => rnd(0, 9));
    const reach = (t, n) => { const [at, z] = GO[n], up = 380 + z * 420, d = t - at; return d < 0 ? 0 : d < up ? far * z * out(d / up, 1.8) : n < 2 ? far * z * (1 - both(part(d, up + 40, up + 620))) : far * z; };
    for (const { el, ...q } of b.w.list) {
        const d = Math.hypot(q.x - p.x, q.y - p.y);
        if (el === b.pic)
            continue;
        GO.forEach(([at, z]) => { if (d > far * z)
            return; const u = 1 - (1 - d / (far * z)) ** (1 / 1.8); S.when(S.now + at + (380 + z * 420) * u, () => tug(S, el, (q.x - p.x) / (d || 1) * 7, (q.y - p.y) / (d || 1) * 7 - 3, 420, rnd(-1.4, 1.4))); });
    }
    return { ms: 2700, step(t, dt) {
            if (t > 2150)
                b.turn();
            g.save();
            g.beginPath();
            g.rect(v.l, v.t, v.w, v.h);
            g.clip();
            g.lineJoin = 'round';
            GO.forEach(([at, z], n) => {
                const R = reach(t, n), d = t - at, up = 380 + z * 420, ebb = d > up;
                if (R <= R0 || (n === 2 && d > up + 60))
                    return;
                const wave = (a, off, s) => Math.max(4, R - off) + (Math.sin(a * 9 + ph[n] + t / 240 + s * .7) * 9 + Math.sin(a * 21 - t / 170 + s * 1.9) * 5 + Math.sin(a * 43 + t / 90 + s) * 2) * b.k;
                const edge = (off, s) => { g.beginPath(); const N = Math.ceil(R * TAU / 7); for (let i = 0; i <= N; i++) {
                    const a = i / N * TAU, r = wave(a, off, s);
                    g.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r);
                } };
                const W = 9 * b.k, thin = ebb ? .55 : 1;
                HUES.forEach((c, i) => { edge((i + 1) * W * thin, i); g.strokeStyle = c; g.globalAlpha = (ebb ? .42 : .72) - i * .07; g.lineWidth = W * thin * (1.25 - i * .12); g.stroke(); });
                g.globalAlpha = 1;
                edge(0, 0);
                g.strokeStyle = '#ffffff';
                g.lineWidth = ebb ? 1.2 : 2.2;
                g.stroke();
                if (!ebb) {
                    const N = Math.ceil(R * TAU / 13);
                    for (let i = 0; i < N; i++) {
                        const a = i / N * TAU + Math.sin(i * 7.3) * .02, r = wave(a, 3 + (i * 5 % 9), 0), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r;
                        if (x > v.l && y > v.t && x < v.l + v.w && y < v.t + v.h)
                            ball(g, x, y, 1.2 + (i * 7 % 5) * .55, '#fff');
                    }
                }
                if (!ebb)
                    for (let i = many(150, dt); i--;) {
                        const a = rnd(0, TAU), x = p.x + Math.cos(a) * R, y = p.y + Math.sin(a) * R;
                        if (x < v.l || x > v.l + v.w || y < v.t || y > v.t + v.h)
                            continue;
                        F.dot('s', x, y, Math.cos(a) * rnd(60, 200), Math.sin(a) * rnd(60, 200) - 50, { ramp: [[.3, '#ffffff'], [1, HUES[i % 6]]], r: rnd(.7, 1.8), life: rnd(.2, .5), fall: 300 });
                    }
            });
            g.restore();
        } };
};
function lurker(g, s, kind, fear, t) {
    g.save();
    g.scale(s * (1 - fear * .16), s * (1 + fear * .1));
    g.lineJoin = g.lineCap = 'round';
    g.beginPath();
    if (kind === 0) {
        g.moveTo(-20, 34);
        g.bezierCurveTo(-30, 4, -24, -30, 0, -32);
        g.bezierCurveTo(24, -30, 30, 4, 20, 34);
        for (let i = 0; i < 4; i++)
            g.quadraticCurveTo(15 - i * 10, 24 + Math.sin(t / 90 + i) * 3, 10 - i * 10, 34);
        g.closePath();
    }
    else if (kind === 1) {
        g.moveTo(-26, 30);
        g.bezierCurveTo(-34, 0, -26, -14, -18, -18);
        g.lineTo(-22, -40);
        g.lineTo(-7, -24);
        g.lineTo(7, -24);
        g.lineTo(22, -40);
        g.lineTo(18, -18);
        g.bezierCurveTo(26, -14, 34, 0, 26, 30);
        g.quadraticCurveTo(0, 38, -26, 30);
        g.closePath();
    }
    else {
        g.ellipse(0, -6, 27, 22, 0, 0, TAU);
        for (let i = -2; i <= 2; i++) {
            g.moveTo(i * 10, 14);
            g.quadraticCurveTo(i * 10 + Math.sin(t / 110 + i) * 8, 26, i * 11, 40);
        }
    }
    g.fillStyle = 'rgba(120, 170, 220, .3)';
    if (kind < 2)
        g.fill();
    g.strokeStyle = '#eaf6ff';
    g.lineWidth = 2.6;
    g.stroke();
    for (const d of [-1, 1]) {
        ball(g, d * 9, -10, 5 + fear * 2.4, '#fff');
        ball(g, d * 9 - 1.5, -11, 2.5 - fear, '#22364e');
    }
    if (fear > .3) {
        g.beginPath();
        g.ellipse(0, 4, 4, 5.5 * fear, 0, 0, TAU);
        g.fillStyle = '#22364e';
        g.fill();
    }
    g.restore();
}
const unseen = (b) => {
    const { v, p, hi: g, k } = b, eye = { x: p.x, y: p.y }, IN = 180, T = 2000, wide = v.w > 700, half = wide ? .15 : .2, L = Math.hypot(v.w, v.h);
    const a0 = Math.atan2(v.t + v.h * .12 + 40 - eye.y, v.l + v.w - eye.x) - .16, a1 = Math.max(1.35, Math.atan2(v.h, v.l + v.w * .12 - eye.x));
    const G = [[.72, .3, 0], [.62, .52, 1], [.3, .74, 2]].map(([x, y, kind]) => { const X = v.l + v.w * x, Y = v.t + v.h * y; return { x: X, y: Y, kind, a: Math.atan2(Y - eye.y, X - eye.x), seen: 0 }; });
    return { ms: IN + T + 420, step(t) {
            const q = part(t, IN, IN + T), open = out(part(t, 0, 260)) * (1 - inn(part(t, IN + T, IN + T + 260))), a = mix(a0, a1, both(q)), h = half * open;
            if (open <= 0)
                return;
            const cone = () => { g.beginPath(); g.moveTo(eye.x, eye.y); g.lineTo(eye.x + Math.cos(a - h) * L, eye.y + Math.sin(a - h) * L); g.lineTo(eye.x + Math.cos(a + h) * L, eye.y + Math.sin(a + h) * L); g.closePath(); };
            g.save();
            g.beginPath();
            g.rect(v.l, v.t, v.w, v.h);
            g.clip();
            cone();
            const l = g.createRadialGradient(eye.x, eye.y, 0, eye.x, eye.y, L);
            l.addColorStop(0, 'rgba(255, 244, 206, .34)');
            l.addColorStop(.5, 'rgba(255, 238, 190, .13)');
            l.addColorStop(1, 'rgba(255, 238, 190, .07)');
            g.fillStyle = l;
            g.fill();
            for (const s of [-1, 1]) {
                g.beginPath();
                g.moveTo(eye.x, eye.y);
                g.lineTo(eye.x + Math.cos(a + s * h) * L, eye.y + Math.sin(a + s * h) * L);
                g.strokeStyle = 'rgba(255, 246, 214, .85)';
                g.lineWidth = 1.6;
                g.stroke();
            }
            cone();
            g.clip();
            for (const c of G) {
                if (!c.seen && Math.abs(a - c.a) < h * .7)
                    c.seen = t;
                const s = c.seen ? t - c.seen : 0, fear = out(part(s, 60, 200)), run = inn(part(s, 330, 900)), d = c.kind === 2 ? -1 : 1;
                g.save();
                g.translate(c.x + d * run * v.w * .5 + (fear && s < 330 ? Math.sin(t / 12) * 1.8 : 0), c.y - Math.sin(part(s, 60, 240) * Math.PI) * 14);
                g.rotate(d * run * .25);
                lurker(g, 1.35 * k, c.kind, fear, t);
                g.restore();
            }
            g.restore();
            if (q > .98 && open < .5)
                b.turn();
        } };
};
const leap = (b) => {
    const { v, p, hi: g, F, S } = b, wide = v.w > 700, c = { x: wide ? v.l + v.w * .74 : v.l + v.w - p.w * .75, y: v.t + v.h * (wide ? .7 : .68) }, A = 190, D = 330, B = 1500, E = 1660;
    let s = 0;
    const gulp = (o) => { for (let i = 0; i < 40; i++) {
        const f = rnd(0, TAU), r = rnd(70, 130);
        F.dot('s', o.x + Math.cos(f) * r, o.y + Math.sin(f) * r, -Math.cos(f) * 60, -Math.sin(f) * 60, { ramp: [[.4, '#ffffff'], [1, '#ffb45c']], r: rnd(.6, 1.5), life: .3, drag: 1, len: .03, to: { ...o, k: 160 } });
    } for (const q of b.w.list) {
        const dx = o.x - q.x, dy = o.y - q.y, d = Math.hypot(dx, dy);
        if (q.el !== b.pic && d > 10 && d < 190)
            tug(S, q.el, dx / d * 7, dy / d * 7, 260);
    } };
    const bang = (o, push) => { shove(S, o, { push, far: 210, skip: (n) => n === b.pic }); for (let i = 0; i < 34; i++) {
        const f = i / 34 * TAU + rnd(-.1, .1), u = rnd(220, 480);
        F.dot('s', o.x + Math.cos(f) * p.w * .72, o.y + Math.sin(f) * p.h * .72, Math.cos(f) * u, Math.sin(f) * u, { ramp: [[.3, '#ffffff'], [.7, '#ffd977'], [1, '#ff8f33']], r: rnd(.7, 2), life: rnd(.2, .42), drag: 4, len: .03 });
    } for (let i = 0; i < 12; i++) {
        const f = i / 12 * TAU;
        F.puff('dust', o.x + Math.cos(f) * p.w * .45, o.y + Math.sin(f) * p.h * .45, Math.cos(f) * 210, Math.sin(f) * 150, 6, 18, .4, { lo: true });
    } };
    return { ms: 2100, step(t) {
            if (s === 0 && t > A) {
                s = 1;
                b.face.hide();
                gulp(p);
            }
            if (s === 1 && t > D) {
                s = 2;
                bang(c, 26);
            }
            if (s === 2 && t > B) {
                s = 3;
                gulp(c);
            }
            if (s === 3 && t > E) {
                s = 4;
                b.face.show();
                bang(p, 14);
                b.turn();
            }
            if (s === 1) {
                const q = part(t, A, A + 60);
                if (q < 1)
                    put(b, g, p.x, p.y, 1 - q, 1 + q * .3);
            }
            if (s === 2) {
                const q = part(t, D, D + 260), z = 1.22 + .3 * (1 - out(q)), w = shake(q, 2) * .1;
                for (let i = 0; i < 5; i++) {
                    b.lo.fillStyle = 'rgba(6, 4, 10, .07)';
                    b.lo.beginPath();
                    b.lo.roundRect(c.x - p.w * .6 + 8 + i * 2, c.y - p.h * .6 + 12 + i * 2, p.w * 1.2 - i * 4, p.h * 1.2 - i * 4, 16);
                    b.lo.fill();
                }
                put(b, g, c.x, c.y, z * (1 + w), z * (1 - w), .05 * shake(part(t, 700, 1100), 2));
            }
            if (s === 3) {
                const q = part(t, B, B + 60);
                if (q < 1)
                    put(b, g, c.x, c.y, 1.22 * (1 - q), 1.22 * (1 + q * .3));
            }
        } };
};
const steps = (b) => {
    const { v, p, hi: g, F } = b, wide = v.w > 700, H = p.h * 1.15, HOP = 430, T0 = 170;
    const P = [p, ...(wide ? [[.36, .42], [.6, .7], [.84, .42]] : [[.76, .27], [.27, .5], [.72, .72]]).map(([x, y]) => ({ x: v.l + v.w * x, y: v.t + v.h * y })), p];
    const slit = (x, y, q) => {
        if (q <= 0)
            return;
        const w = 13 * b.k * q, h = H * .62;
        g.save();
        g.translate(x, y);
        g.beginPath();
        g.moveTo(0, -h);
        g.bezierCurveTo(w * 1.3, -h * .4, w * 1.3, h * .4, 0, h);
        g.bezierCurveTo(-w * 1.3, h * .4, -w * 1.3, -h * .4, 0, -h);
        const l = g.createLinearGradient(0, -h, 0, h);
        l.addColorStop(0, '#d9fff2');
        l.addColorStop(.5, '#4fd6bd');
        l.addColorStop(1, '#2a86c8');
        g.fillStyle = l;
        g.fill();
        g.strokeStyle = '#ffffff';
        g.lineWidth = 2;
        g.stroke();
        g.restore();
    };
    let n = -1;
    return { ms: T0 + HOP * 4 + 380, step(t) {
            const i = Math.floor((t - T0) / HOP), u = ((t - T0) % HOP) / HOP;
            if (t < T0)
                return;
            if (i > n && i <= 4) {
                n = i;
                if (i === 0)
                    b.face.hide();
                if (i === 4) {
                    b.face.show();
                    press(b.S, b.pic, .5);
                    b.turn();
                }
                if (i > 0) {
                    const q = P[i];
                    shove(b.S, q, { push: 6, far: 110, skip: (e) => e === b.pic });
                    for (let j = 0; j < 12; j++)
                        F.dot('s', q.x + rnd(-3, 3), q.y + rnd(-.5, .5) * H, rnd(40, 200) * (j % 2 ? 1 : -1), rnd(-40, 40), { ramp: [[.3, '#ffffff'], [1, '#4fd6bd']], r: rnd(.6, 1.6), life: rnd(.2, .45), drag: 4 });
                }
            }
            if (i >= 4) {
                const w = p.w * .62;
                slit(p.x - w, p.y, 1 - part(t, T0 + HOP * 4, T0 + HOP * 4 + 180));
                return;
            }
            const a = P[i], z = P[i + 1], W = p.w * .62, enter = i ? out(part(u, 0, .28)) : 1, leave = inn(part(u, .55, .9)), walk = Math.sin(part(u, .28, .55) * Math.PI) * 6, bob = i ? 1.08 : 1;
            const sx = a.x - W, ex = a.x + W;
            slit(sx, a.y, i ? 1 - part(u, .3, .55) : 0);
            slit(ex, a.y, Math.min(out(part(u, .32, .52)), 1 - part(u, .9, 1)));
            slit(z.x - W, z.y, part(u, .86, 1));
            if (u < .9) {
                g.save();
                g.beginPath();
                g.rect(sx, a.y - H, ex - sx, H * 2);
                g.clip();
                const x = a.x - (1 - enter) * p.w * 1.24 + leave * p.w * 1.24;
                put(b, g, x, a.y - walk, bob, bob, (u - .4) * .1);
                g.restore();
            }
        } };
};
const quick = (b) => {
    const { S, w, F, hi: g } = b, box = S.app.querySelector('.ft-field[data-field="bonus"]'), coin = (box === null || box === void 0 ? void 0 : box.querySelector('.ft-fcoin')) || box, own = w.list.filter((x) => x.el.matches('.ft-card') && x.w > 50);
    const act = own.filter((x) => { var _a; return ((_a = x.el.closest('.ft-field')) === null || _a === void 0 ? void 0 : _a.getAttribute('data-field')) === 'action'; }), spell = act.filter((x) => x.el.dataset.spell || b.spell(x.el.dataset.atk || '')), L = (spell.length ? spell : act.length ? act : own).slice(0, 4), to = (coin === null || coin === void 0 ? void 0 : coin.getClientRects().length) ? S.at(coin) : { ...b.p };
    const G = L.map((m, i) => ({ m, n: (undefined), at: 180 + i * 230, hit: false, home: false, show: () => { }, px: m.x, py: m.y }));
    const GO = 230, BACK = 300, REST = 60;
    return { ms: 180 + G.length * 230 + GO + BACK + 520, step(t, dt) {
            G.forEach((q, i) => {
                const s = t - q.at;
                if (s < 0 || q.home)
                    return;
                if (!q.n) {
                    q.n = ghosts(w, q.m)[0];
                    q.show = S.hide(q.m.el);
                    if (!q.n) {
                        q.home = true;
                        q.show();
                        return;
                    }
                }
                const wind = Math.sin(part(s, 0, 90) * Math.PI) * -8, go = inn(part(s, 60, GO), 1.8), back = out(part(s, GO + REST, GO + REST + BACK), 2.4), u = go * (1 - back), dx = Math.max(to.x, b.v.l + q.m.w * .34) - q.m.x, dy = to.y - q.m.y, d = Math.hypot(dx, dy) || 1, side = Math.sin(u * Math.PI) * 26 * (i % 2 ? 1 : -1);
                const x = dx * u + dx / d * wind - dy / d * side * (back ? 1 : -1), y = dy * u + dy / d * wind + dx / d * side * (back ? 1 : -1), z = 1 - .4 * u, sp = Math.min(1.3, 1 + Math.hypot(q.m.x + x - q.px, q.m.y + y - q.py) / Math.max(dt, .008) / 5200);
                q.n.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(z * sp).toFixed(3)}, ${(z / sp).toFixed(3)})`;
                const X = q.m.x + x, Y = q.m.y + y, vx = X - q.px, vy = Y - q.py, v = Math.hypot(vx, vy);
                if (v > 4)
                    for (let j = -2; j <= 2; j++) {
                        const ox = -vy / v * j * q.m.h * .2, oy = vx / v * j * q.m.h * .2;
                        F.dot('s', X + ox, Y + oy, -vx * 3, -vy * 3, { ramp: [[.3, '#ffffff'], [1, j % 2 ? '#8fe0ff' : '#ffe08a']], r: rnd(.5, 1.1), life: .17, len: .4, drag: 4, lo: true });
                    }
                q.px = X;
                q.py = Y;
                if (!q.hit && s > GO) {
                    q.hit = true;
                    if (coin)
                        S.move(coin, [{ transform: 'none' }, { transform: `scale(.8) rotate(${i % 2 ? -14 : 14}deg)`, offset: .25 }, { transform: 'scale(1.12)', offset: .6 }, { transform: 'none' }], { duration: 220 });
                    for (let j = 0; j < 14; j++) {
                        const f = rnd(0, TAU);
                        F.spark(to.x, to.y, Math.cos(f) * rnd(80, 260), Math.sin(f) * rnd(80, 260), 'gold');
                    }
                }
                if (s > GO + REST + BACK) {
                    q.home = true;
                    q.n.remove();
                    q.show();
                    press(S, q.m.el, .5);
                    if (i === G.length - 1)
                        b.turn();
                }
            });
            if (!G.length && t > 200)
                b.turn();
            g.globalAlpha = 1;
        } };
};
const weighted = (b) => {
    const { hi: g, lo, F, p, k } = b, c = stagePoint(b, 40 * k), R = 58 * k, T0 = 160, LAND = 560, HIT = 1080, TIP = 1560, DOWN = 1960, OUTT = 2560, D = 10 * k;
    let s = 0;
    const from = { x: b.v.l - 40, y: Math.max(-60, c.y - 330 * k) };
    const drop = (x, y, r, a) => { g.save(); g.translate(x, y); g.rotate(a); const l = g.createLinearGradient(0, -r, 0, r); l.addColorStop(0, '#f2f5fa'); l.addColorStop(.5, '#98a0ac'); l.addColorStop(1, '#565d68'); g.fillStyle = l; g.beginPath(); g.moveTo(r, 0); g.bezierCurveTo(r, r, -r * .6, r, -r * 2.6, 0); g.bezierCurveTo(-r * .6, -r, r, -r, r, 0); g.fill(); g.restore(); };
    return { ms: 3050, step(t) {
            const j = part(t, T0, LAND);
            if (t < T0)
                return;
            const fly = t < LAND, x0 = mix(p.x, c.x, both(j)), y0 = mix(p.y, c.y, inn(j, 1.6)) - Math.sin(j * Math.PI) * 46 * k, z = mix(.45, 1, out(j)), gone = inn(part(t, OUTT, OUTT + 330)), fill = out(part(t, HIT, HIT + 380)) * .56;
            const tip = inn(part(t, TIP, DOWN), 2.6), r = fly ? (1 - out(j)) * -7 : shake(part(t, LAND, LAND + 340), 2) * .14 + part(t, HIT, HIT + 100) * .1 + tip * 2.1 - tip * 2.2 + (tip < 1 ? tip * 2.1 : 0) + shake(part(t, DOWN, DOWN + 420), 2) * .16, x = x0 + tip * R * 1.05, y = y0 - Math.sin(tip * Math.PI) * R * .16;
            const X = mix(x, b.row.x, gone), Y = mix(y, b.row.y, gone), Z = R * z * (1 - gone * .85);
            for (let i = 0; i < 6; i++) {
                lo.fillStyle = `rgba(6, 4, 10, ${.075 * (1 - gone)})`;
                lo.beginPath();
                lo.ellipse(X + 8, Y + R * (fly ? 1.1 : .3) + 8, Z * (1.05 - i * .07), Z * (.95 - i * .07), 0, 0, TAU);
                lo.fill();
            }
            if (gone < 1)
                d20(g, X, Y, Z, r, t < TIP + (DOWN - TIP) * .8 ? '20' : '1', fill);
            if (t > HIT - 300 && t < HIT) {
                const q = part(t, HIT - 300, HIT), e = inn(q, 1.3), tx = c.x - R * .8, ty = c.y;
                drop(mix(from.x, tx, e), mix(from.y, ty, e), 13 * k, Math.atan2(ty - from.y, tx - from.x));
            }
            if (s === 0 && t > LAND) {
                s = 1;
                thud(b, { x: c.x, y: c.y + R * .8 }, 7, R * .6);
            }
            if (s === 1 && t > HIT) {
                s = 2;
                for (let i = 0; i < 22; i++) {
                    const f = rnd(1.6, 4.7);
                    F.dot('d', c.x - R * .8, c.y, Math.cos(f) * rnd(60, 240), Math.sin(f) * rnd(60, 240), { r: rnd(1.4, 4), c: ['#dfe4ec', '#6a717d'], life: rnd(.35, .7), fall: 600 });
                }
                shove(b.S, c, { push: 5, far: 120 });
            }
            if (s === 2 && t > DOWN) {
                s = 3;
                thud(b, { x: c.x + R * 1.05, y: c.y + R * .85 }, 17, R * .8);
            }
            if (s === 3 && t > OUTT + 330) {
                s = 4;
                b.turn();
                for (let i = 0; i < D; i++)
                    F.dot('d', b.row.x + rnd(-20, 20), b.row.y, rnd(-90, 90), rnd(-80, 0), { r: rnd(1, 2.4), c: ['#dfe4ec', '#6a717d'], life: .4, fall: 500 });
            }
        } };
};
const maxed = (b) => {
    const { hi: g, lo, F, p, k } = b, c = stagePoint(b, 20 * k), S0 = 25 * k, WAVE = 900;
    const D = [[-1.6, -.5, 1], [-.05, -1.15, 2], [1.55, -.4, 1], [-.85, 1.05, 3], [.9, 1.1, 2]].map(([x, y, n], i) => ({ x: c.x + x * 47 * k, y: c.y + y * 40 * k, n, r: rnd(-.5, .5), at: 150 + i * 45, land: 520 + i * 60, flip: 0, hit: false, six: false })), x0 = c.x - 130 * k, x1 = c.x + 130 * k;
    for (const d of D)
        d.flip = WAVE + (d.x - x0) / (x1 - x0) * 520;
    let done = false;
    return { ms: 2900, step(t, dt) {
            if (t > WAVE - 60 && t < WAVE + 520) {
                const x = mix(x0, x1, part(t, WAVE - 60, WAVE + 520));
                for (let i = many(110, dt); i--;) {
                    const y = c.y + rnd(-75, 85) * k;
                    F.puff('fire', x, y, rnd(20, 90), rnd(-90, -30), 5 * k, rnd(12, 22) * k, rnd(.2, .42), { lo: Math.random() < .5 });
                    F.spark(x, y, rnd(-20, 120), rnd(-160, -30), 'fire', { fall: -80 });
                }
            }
            for (const [i, d] of D.entries()) {
                if (t < d.at)
                    continue;
                const j = part(t, d.at, d.land), f = part(t, d.flip, d.flip + 260), up = Math.sin(j * Math.PI) * 60 * k + Math.sin(f * Math.PI) * 44 * k, away = inn(part(t, 2280 + i * 45, 2560 + i * 45)), hot = part(t, d.flip - 40, d.flip + 160);
                if (away >= 1)
                    continue;
                const x = mix(mix(p.x, d.x, j), b.row.x, away), y = mix(mix(p.y, d.y, j), b.row.y, away), s = S0 * mix(.6, 1, j) * (1 - away * .8), r = d.r + (1 - j) * 6 + both(f) * TAU;
                for (let n = 0; n < 5; n++) {
                    lo.fillStyle = `rgba(6, 4, 10, ${.09 * (1 - away)})`;
                    lo.beginPath();
                    lo.ellipse(x + 5 + up * .2, y + s * .55 + up * .3, s * (1.1 - n * .1), s * (.75 - n * .08), 0, 0, TAU);
                    lo.fill();
                }
                const roll = t < d.land ? 1 + Math.floor(t / 45 + i) % 6 : f > .5 ? 6 : d.n;
                cube(g, x, y - up * (1 - away), s, r, roll === 6 ? [6, 3, 5] : [roll, 5, roll === 3 ? 6 : 4], hot);
                if (!d.hit && j >= 1) {
                    d.hit = true;
                    for (let n = 0; n < 5; n++)
                        F.puff('dust', x, y + s * .7, rnd(-90, 90), rnd(-10, 20), 4, 11, .3, { lo: true });
                }
                if (!d.six && f >= 1) {
                    d.six = true;
                    shove(b.S, { x, y }, { push: 7, far: 110 });
                    for (let n = 0; n < 16; n++) {
                        const a = rnd(0, TAU);
                        F.spark(x, y, Math.cos(a) * rnd(90, 260), Math.sin(a) * rnd(60, 180) - 40, 'fire');
                    }
                }
                if (hot > .5 && !away)
                    for (let n = many(9, dt); n--;)
                        F.spark(x + rnd(-1, 1) * s, y - s * .5, rnd(-10, 10), rnd(-70, -30), 'fire', { fall: -40 });
            }
            if (t > 2560 && !done) {
                done = true;
                b.turn();
            }
        } };
};
const flare = (b) => {
    const { S, F, p } = b, hp = b.hp, seal = ((hp === null || hp === void 0 ? void 0 : hp.seal) || (hp === null || hp === void 0 ? void 0 : hp.b) || seen(S.app, '.vit-hp') || b.pic), c = seal ? S.at(seal) : p, T = 420;
    let s = 0;
    if (seal)
        S.move(seal, [{ transform: 'none' }, { transform: 'scale(1.42)', offset: .4, easing: 'cubic-bezier(.4, 0, 1, 1)' }, { transform: 'scale(1.5)', offset: .47 }, { transform: 'scale(.88)', offset: .6 }, { transform: 'scale(1.08)', offset: .78 }, { transform: 'none' }], { duration: 900, easing: 'ease-out' });
    return { ms: 1900, step(t, dt) {
            if (t < T - 60)
                for (let i = many(130, dt); i--;) {
                    const a = rnd(0, TAU), r = rnd(50, 130);
                    F.dot('s', c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, 0, 0, { ramp: [[.4, '#ffc9b4'], [1, '#ff7a6a']], r: rnd(.7, 1.7), life: .34, drag: 2, len: .05, to: { x: c.x, y: c.y, k: 90 } });
                }
            if (s === 0 && t > T) {
                s = 1;
                b.turn();
                for (const q of b.w.list) {
                    const d = Math.hypot(q.x - c.x, q.y - c.y);
                    if (q.el !== b.pic || !q.el.contains(seal))
                        warm(S, q.el, d * .75);
                }
                shove(S, c, { push: 11, far: 260, skip: (n) => !!seal && n.contains(seal) });
                for (let i = 0; i < 46; i++) {
                    const a = i / 46 * TAU + rnd(-.05, .05), v = rnd(260, 720);
                    F.dot('s', c.x + Math.cos(a) * c.w * .5, c.y + Math.sin(a) * c.w * .5, Math.cos(a) * v, Math.sin(a) * v, { ramp: [[.3, '#fff4ec'], [.65, '#ffb39c'], [1, '#e8604e']], r: rnd(.9, 2.6), life: rnd(.35, .75), drag: 2.6, len: .045 });
                }
            }
            hp === null || hp === void 0 ? void 0 : hp.put(out(part(t, T, T + 260), 3));
            if (hp && t > T && t < T + 260) {
                const q = S.at(hp.fill), x = q.l + q.w;
                for (let i = many(120, dt); i--;)
                    F.spark(x, q.y + rnd(-.5, .5) * q.h, rnd(20, 160), rnd(-90, 90), 'heal');
            }
            if (t > T + 200 && t < T + 1000)
                for (let i = many(16, dt); i--;) {
                    const q = b.w.list[Math.floor(Math.random() * b.w.list.length)];
                    if (q)
                        F.spark(q.x + rnd(-.45, .45) * q.w, q.t, rnd(-6, 6), rnd(-50, -20), 'heal', { fall: -20, life: rnd(.4, .8) });
                }
        } };
};
function modron(g, s, step, salute, look, blink) {
    g.save();
    g.scale(s, s);
    g.lineCap = g.lineJoin = 'round';
    const limb = (l) => { for (const [w, c] of ([[8, '#3b2410'], [4.6, '#c98f3e']])) {
        g.lineWidth = w;
        g.strokeStyle = c;
        g.beginPath();
        l.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.stroke();
    } };
    const bob = -Math.abs(Math.sin(step)) * 3;
    for (const d of [-1, 1]) {
        const a = Math.sin(step + (d > 0 ? Math.PI : 0)), lift = Math.max(0, a) * 10;
        limb([[d * 9, 14 + bob], [d * 10 + a * 5, 30 - lift * .6], [d * 10 + a * 9, 43 - lift], [d * 10 + a * 9 + 8, 43 - lift]]);
    }
    limb([[-23, 0 + bob], [-33, 10 + Math.sin(step) * 4 + bob], [-28, 22 + bob]]);
    const l = g.createRadialGradient(-9, -12 + bob, 2, 0, bob, 30);
    l.addColorStop(0, '#fff0c0');
    l.addColorStop(.35, '#e9b75c');
    l.addColorStop(.8, '#a86c26');
    l.addColorStop(1, '#6b3f14');
    g.beginPath();
    g.arc(0, bob, 25, 0, TAU);
    g.fillStyle = l;
    g.fill();
    g.strokeStyle = '#3b2410';
    g.lineWidth = 2.2;
    g.stroke();
    g.strokeStyle = 'rgba(59, 36, 16, .6)';
    g.lineWidth = 1.3;
    g.beginPath();
    g.ellipse(0, bob, 25, 8, 0, 0, Math.PI);
    g.stroke();
    for (let i = 0; i < 5; i++)
        ball(g, -16 + i * 8, 14 + bob - Math.abs(i - 2) * 1.4, 1.3, '#5a3812');
    g.beginPath();
    g.moveTo(-7, -24 + bob);
    g.lineTo(0, -34 + bob);
    g.lineTo(7, -24 + bob);
    g.closePath();
    g.fillStyle = '#d9a548';
    g.fill();
    g.strokeStyle = '#3b2410';
    g.lineWidth = 1.8;
    g.stroke();
    g.beginPath();
    g.arc(2, -4 + bob, 12, 0, TAU);
    g.fillStyle = '#fbf6e6';
    g.fill();
    g.lineWidth = 2.4;
    g.stroke();
    ball(g, 2 + look * 4.5, -4 + bob, 6, '#2f8fc0');
    ball(g, 2 + look * 5, -4 + bob, 3, '#10242e');
    ball(g, look * 4, -7 + bob, 1.6, '#fff');
    if (blink > 0) {
        g.save();
        g.beginPath();
        g.arc(2, -4 + bob, 12, 0, TAU);
        g.clip();
        g.fillStyle = '#c98f3e';
        g.fillRect(-12, -17 + bob, 28, 26 * blink);
        g.restore();
    }
    limb(salute > 0 ? [[23, 0 + bob], [mix(33, 36, salute), mix(10, -6, salute) + bob], [mix(28, 17, salute), mix(22, -19, salute) + bob]] : [[23, 0 + bob], [33, 10 - Math.sin(step) * 4 + bob], [28, 22 + bob]]);
    g.restore();
}
function gear(g, r, n, a) { g.beginPath(); for (let i = 0; i < n * 4; i++) {
    const q = a + i / (n * 4) * TAU, R = i % 4 < 2 ? r : r * .86;
    g.lineTo(Math.cos(q) * R, Math.sin(q) * R);
} g.closePath(); }
const visitor = (b) => {
    const { hi: g, v, k, F } = b, wide = v.w > 700, c = { x: v.l + v.w * (wide ? .5 : .36), y: v.t + v.h * .5 }, R = 50 * k, s0 = 1.5 * k;
    let clank = 0, sound = 0;
    const RISE = 720, UP = 1120, GO = 2020, walk = (v.l + v.w + 70 * k - c.x), SP = Math.max(.24, walk / 1500), END = GO + walk / SP;
    return { ms: END + 100, step(t) {
            const turn = both(part(t, 120, 560)), open = both(part(t, 560, 760)) * (1 - both(part(t, GO + 180, GO + 420))), show = out(part(t, 60, 260)) * (1 - part(t, GO + 420, GO + 600));
            if (show > 0) {
                g.save();
                g.translate(c.x, c.y);
                g.scale(show, show * .62);
                gear(g, R * 1.16, 14, turn * 2.2 - part(t, GO + 180, GO + 600) * 1.2);
                const l = g.createLinearGradient(-R, -R, R, R);
                l.addColorStop(0, '#f1cf85');
                l.addColorStop(.5, '#b57f33');
                l.addColorStop(1, '#6e4517');
                g.fillStyle = l;
                g.fill();
                g.strokeStyle = '#33200d';
                g.lineWidth = 2;
                g.stroke();
                g.save();
                g.beginPath();
                g.arc(0, 0, R * .8, 0, TAU);
                g.clip();
                g.fillStyle = '#f6dc9c';
                g.fillRect(-R, -R, R * 2, R * 2);
                for (const [x, y, r, n, d] of [[-.3, -.2, .5, 9, 1], [.45, .1, .42, 8, -1], [-.1, .6, .4, 8, -1]]) {
                    g.save();
                    g.translate(x * R, y * R);
                    gear(g, r * R, n, d * t / 500);
                    g.fillStyle = '#cf9a48';
                    g.fill();
                    g.strokeStyle = '#7a4d1b';
                    g.lineWidth = 1.4;
                    g.stroke();
                    g.beginPath();
                    g.arc(0, 0, r * R * .3, 0, TAU);
                    g.fillStyle = '#f6dc9c';
                    g.fill();
                    g.stroke();
                    g.restore();
                }
                for (const d of [-1, 1]) {
                    g.save();
                    g.translate(d * open * R * .84, 0);
                    g.beginPath();
                    g.arc(0, 0, R * .81, d > 0 ? -Math.PI / 2 : Math.PI / 2, d > 0 ? Math.PI / 2 : Math.PI * 1.5);
                    g.closePath();
                    g.fillStyle = l;
                    g.fill();
                    g.strokeStyle = '#33200d';
                    g.lineWidth = 2;
                    g.stroke();
                    for (let i = -1; i <= 1; i++)
                        ball(g, d * R * .5, i * R * .38, 2.6, '#5a3812');
                    g.restore();
                }
                g.restore();
                g.restore();
            }
            if (t > RISE) {
                const r = part(t, RISE, UP), y = c.y - 34 * s0 + (1 - out(r, 1.6)) * 90 * s0, w = Math.max(0, t - GO), x = c.x + w * SP, sal = out(part(t, 1260, 1400)) * (1 - both(part(t, 1780, 1920))), look = w ? 1 : both(part(t, 1100, 1240)) * -1 + both(part(t, 1900, 2000)) * 2;
                g.save();
                if (r < 1) {
                    g.beginPath();
                    g.rect(x - 90 * k, c.y - 220 * k, 180 * k, 220 * k + R * .4);
                    g.clip();
                }
                g.translate(x, y + (r < 1 ? 0 : -Math.sin(part(t, UP, UP + 140) * Math.PI) * 8));
                g.rotate(sal > .95 ? 0 : 0);
                modron(g, s0, w ? w / 92 : r < 1 ? t / 60 : 0, sal, look, Math.sin(part(t, 1500, 1610) * Math.PI));
                g.restore();
                if (w) {
                    const n = Math.floor(w / 92 / Math.PI);
                    if (n > clank) {
                        clank = n;
                        for (let i = 0; i < 3; i++)
                            F.puff('dust', x + 8, y + 45 * s0, rnd(-60, 20), rnd(-10, 6), 3, 9, .3, { lo: true });
                        shove(b.S, { x, y: y + 45 * s0 }, { push: 3, far: 80 });
                    }
                }
            }
            if (sound === 0 && t > 560) {
                sound = 1;
                shove(b.S, c, { push: 6, far: 120 });
                for (let i = 0; i < 18; i++) {
                    const f = rnd(0, TAU);
                    F.spark(c.x + Math.cos(f) * R, c.y + Math.sin(f) * R * .6, Math.cos(f) * rnd(60, 180), Math.sin(f) * rnd(40, 120), 'gold');
                }
            }
        } };
};
function flumph(g, s, puffed, fear, t, lx, ly) {
    g.save();
    g.scale(s, s);
    g.lineCap = g.lineJoin = 'round';
    for (let i = 0; i < 7; i++) {
        const x = (i - 3) * 6.4, w = Math.sin(t / 130 + i * 1.1) * 4;
        for (const [lw, c] of ([[5, '#6a4a52'], [2.8, '#f3c7b4']])) {
            g.strokeStyle = c;
            g.lineWidth = lw;
            g.beginPath();
            g.moveTo(x, 5);
            g.bezierCurveTo(x + w, 14, x - w, 20, x * 1.15 + w, 26 + (i % 2) * 6);
            g.stroke();
        }
    }
    for (const d of [-1, 1]) {
        const X = d * mix(8, 13, fear), Y = -22 - 7 * fear;
        for (const [lw, c] of ([[5.4, '#6a4a52'], [3, '#f7dcc4']])) {
            g.strokeStyle = c;
            g.lineWidth = lw;
            g.beginPath();
            g.moveTo(d * 6, -6);
            g.quadraticCurveTo(d * 11, -14, X, Y);
            g.stroke();
        }
        ball(g, X, Y, 6.2 + fear * 1.6, '#6a4a52');
        ball(g, X, Y, 5 + fear * 1.6, '#fff');
        ball(g, X + lx * 2.4, Y + ly * 2.4, 2.6 - fear * .9, '#2a1830');
    }
    const w = 29 * mix(.8, 1.08, puffed), h = 13 * mix(.7, 1.35, puffed), l = g.createLinearGradient(0, -h, 0, h);
    l.addColorStop(0, '#fff6e2');
    l.addColorStop(.55, '#f6d9bd');
    l.addColorStop(1, '#d99a90');
    g.beginPath();
    g.moveTo(-w, 3);
    g.bezierCurveTo(-w * .8, -h * 1.5, w * .8, -h * 1.5, w, 3);
    g.bezierCurveTo(w * .6, h * .95, -w * .6, h * .95, -w, 3);
    g.closePath();
    g.fillStyle = l;
    g.fill();
    g.strokeStyle = '#6a4a52';
    g.lineWidth = 2;
    g.stroke();
    g.beginPath();
    g.moveTo(-w, 3);
    g.quadraticCurveTo(0, h * .7, w, 3);
    g.strokeStyle = 'rgba(106, 74, 82, .55)';
    g.lineWidth = 1.4;
    g.stroke();
    for (const d of [-1, 1]) {
        g.fillStyle = 'rgba(255, 140, 140, .55)';
        g.beginPath();
        g.ellipse(d * 13, -1, 4, 2.4, 0, 0, TAU);
        g.fill();
    }
    g.fillStyle = '#6a3a48';
    g.beginPath();
    if (fear > .3)
        g.ellipse(0, 0, 3, 4 * fear, 0, 0, TAU);
    else
        g.ellipse(0, -1, 4, 1.8, 0, 0, Math.PI);
    g.fill();
    g.restore();
}
const guests = (b) => {
    const { hi: g, v, k, F, p } = b, n = clamp(b.die, 1, 6), wide = v.w > 700, SPOT = wide ? [[.45, .4], [.7, .3], [.6, .68], [.84, .58], [.36, .74], [.52, .16]] : [[.7, .3], [.3, .46], [.74, .56], [.28, .72], [.52, .84], [.5, .38]], SEE = 1150 + n * 60;
    const L = SPOT.slice(0, n).map(([x, y], i) => { const X = v.l + v.w * x, Y = v.t + v.h * y, m = b.w.near(X, Y, []), d = (X > v.x ? 1 : -1); return { x: X, y: m ? Math.max(v.t + 60, m.t) : Y, el: m === null || m === void 0 ? void 0 : m.el, d, at: 160 + i * 110, s: rnd(1.1, 1.35) * k, ph: rnd(0, 6), out: false, fear: SEE + i * 55 + rnd(0, 60) }; });
    const FLEE = 340;
    return { ms: SEE + FLEE + 1250, step(t, dt) {
            for (const f of L) {
                const up = part(t, f.at, f.at + 420);
                if (up <= 0)
                    continue;
                if (!f.out) {
                    f.out = true;
                    if (f.el && f.el !== b.pic)
                        tug(b.S, f.el, 0, 5, 300);
                }
                const fear = out(part(t, f.fear, f.fear + 130)), q = Math.max(0, t - f.fear - FLEE), go = (q / 1000) ** 1.7, jet = q > 0 ? (Math.sin(q / 75) + 1) / 2 : 0;
                const rise = out(up, 3), hop = -Math.sin(part(t, f.fear, f.fear + 200) * Math.PI) * 16, x = f.x + f.d * go * v.w * 1.05, y = f.y - 26 * f.s * rise + 34 * f.s * (1 - rise) + Math.sin(t / 260 + f.ph) * 4 * rise + hop - go * v.h * .28;
                if (x < v.l - 60 * f.s || x > v.l + v.w + 60 * f.s)
                    continue;
                const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1;
                g.save();
                if (up < 1 && f.el) {
                    g.beginPath();
                    g.rect(x - 90 * k, y - 200 * k, 180 * k, f.y - y + 200 * k);
                    g.clip();
                }
                g.translate(x, y);
                g.rotate(f.d * Math.min(1, go * 6) * .7 + (fear && !q ? Math.sin(t / 11) * .05 : 0));
                flumph(g, f.s, q ? jet : mix(rise * .5, 1, fear), fear, t, dx / d, dy / d);
                g.restore();
                if (q && jet > .6)
                    for (let i = many(26, dt); i--;)
                        F.puff('fog', x - f.d * 14 * f.s, y + 14 * f.s, -f.d * rnd(60, 160), rnd(20, 90), 4, rnd(9, 15) * k, .4, { a: .8 });
            }
        } };
};
function unicorn(g, s, t, mane, glow, blink, flare) {
    g.save();
    g.scale(s, s);
    g.lineJoin = g.lineCap = 'round';
    const lock = (x, y, L, a, i, w) => { const sw = Math.sin(t / 170 + i * .8) * (.09 + mane * .32), a1 = a + sw - mane * .5, a2 = a + .75 + sw * 1.8 - mane * 1.1, mx = x + Math.cos(a1) * L * .55, my = y + Math.sin(a1) * L * .55, ex = mx + Math.cos(a2) * L * .55, ey = my + Math.sin(a2) * L * .55; g.beginPath(); g.moveTo(x - w * .5, y - w * .3); g.quadraticCurveTo(mx + w * .55, my - w * .75, ex, ey); g.quadraticCurveTo(mx - w * .45, my + w * .7, x + w * .3, y + w * .7); g.closePath(); g.fillStyle = ['#cfe3ff', '#e9dcff', '#ffe3f1', '#f7f4ff'][i % 4]; g.fill(); g.strokeStyle = '#6d6f9c'; g.lineWidth = 1.3; g.stroke(); };
    for (let i = 0; i < 8; i++) {
        const u = i / 7;
        lock(mix(-52, 130, u), mix(-198, -124, u), 62, -.35 + u * .3, i, 15);
    }
    const l = g.createLinearGradient(-140, 0, 60, 0);
    l.addColorStop(0, '#ffffff');
    l.addColorStop(.6, '#eef0fb');
    l.addColorStop(1, '#bfc6e4');
    g.beginPath();
    g.moveTo(-72, -194);
    g.quadraticCurveTo(-78, -220, -66, -232);
    g.quadraticCurveTo(-54, -216, -56, -194);
    g.closePath();
    g.fillStyle = '#cfd4ea';
    g.fill();
    g.strokeStyle = '#5b5f8a';
    g.lineWidth = 2;
    g.stroke();
    g.beginPath();
    g.moveTo(-46, -200);
    g.bezierCurveTo(-64, -206, -86, -196, -98, -174);
    g.bezierCurveTo(-110, -150, -126, -128, -144, -112);
    g.bezierCurveTo(-157, -101, -158, -86, -146, -79);
    g.bezierCurveTo(-138, -72, -126, -72, -118, -78);
    g.bezierCurveTo(-100, -84, -86, -90, -74, -102);
    g.bezierCurveTo(-60, -98, -50, -104, -46, -116);
    g.bezierCurveTo(-42, -70, -10, -14, 70, 34);
    g.lineTo(260, 120);
    g.lineTo(260, -80);
    g.bezierCurveTo(150, -96, 50, -138, -8, -182);
    g.bezierCurveTo(-20, -194, -32, -200, -46, -200);
    g.closePath();
    g.fillStyle = l;
    g.fill();
    g.strokeStyle = '#5b5f8a';
    g.lineWidth = 2.4;
    g.stroke();
    g.strokeStyle = 'rgba(91, 95, 138, .5)';
    g.lineWidth = 1.8;
    g.beginPath();
    g.arc(-66, -130, 27, -.5, 1.7);
    g.stroke();
    g.beginPath();
    g.moveTo(-26, -92);
    g.quadraticCurveTo(-4, -46, 60, -8);
    g.stroke();
    g.beginPath();
    g.moveTo(-149, -88);
    g.quadraticCurveTo(-138, -88, -129, -93);
    g.stroke();
    g.fillStyle = '#8b7fa6';
    g.beginPath();
    g.ellipse(-141, -101, 3.6 + flare * 2, 5 + flare * 2.4, .7, 0, TAU);
    g.fill();
    g.save();
    g.translate(-88, -150);
    g.rotate(-.25);
    g.beginPath();
    g.ellipse(0, 0, 8.5, 9.5 * (1 - blink) + .6, 0, 0, TAU);
    g.fillStyle = '#3a2a6a';
    g.fill();
    if (blink < .5) {
        ball(g, -2.6, -3.4, 2.7, '#fff');
        ball(g, 2.4, 3, 1.4, '#a9b4ff');
    }
    g.strokeStyle = '#2b2350';
    g.lineWidth = 2.8;
    g.beginPath();
    g.moveTo(-10, -1);
    g.quadraticCurveTo(0, -13 * (1 - blink), 11, -3);
    g.stroke();
    g.lineWidth = 1.8;
    for (const [x, y] of [[13, -8], [15, -3]]) {
        g.beginPath();
        g.moveTo(9, -4);
        g.lineTo(x, y);
        g.stroke();
    }
    g.restore();
    g.save();
    g.translate(-90, -187);
    g.rotate(-.62);
    const H = 92, cone = () => { g.beginPath(); g.moveTo(-9, 4); g.lineTo(0, -H); g.lineTo(9, 4); g.closePath(); };
    cone();
    g.fillStyle = '#e8c477';
    g.fill();
    g.save();
    g.clip();
    if (glow > 0) {
        g.fillStyle = '#fff3cf';
        g.fillRect(-10, 4 - (H + 6) * glow, 20, (H + 6) * glow);
    }
    g.strokeStyle = glow > .5 ? '#e0a445' : '#9a6b2a';
    g.lineWidth = 2.2;
    for (let i = 0; i < 8; i++) {
        const y = 2 - i * 12;
        g.beginPath();
        g.moveTo(-10, y);
        g.quadraticCurveTo(0, y - 1, 10, y - 8);
        g.stroke();
    }
    g.restore();
    cone();
    g.strokeStyle = '#6b4a1c';
    g.lineWidth = 2;
    g.stroke();
    g.restore();
    g.beginPath();
    g.moveTo(-54, -194);
    g.quadraticCurveTo(-58, -226, -40, -240);
    g.quadraticCurveTo(-28, -218, -32, -194);
    g.closePath();
    g.fillStyle = '#f7f8ff';
    g.fill();
    g.strokeStyle = '#5b5f8a';
    g.lineWidth = 2;
    g.stroke();
    g.beginPath();
    g.moveTo(-48, -198);
    g.quadraticCurveTo(-50, -218, -41, -229);
    g.quadraticCurveTo(-36, -214, -39, -198);
    g.closePath();
    g.fillStyle = '#f3c3d4';
    g.fill();
    for (let i = 0; i < 5; i++)
        lock(-54 + i * 9, -196 + i * 3, 42, 1.75 - i * .22, i + 1, 11);
    for (let i = 0; i < 7; i++) {
        const u = i / 6;
        lock(mix(-18, 120, u), mix(-184, -118, u), 62, 1.15 - u * .15, i + 2, 14);
    }
    g.restore();
}
const horn = (b) => {
    const { hi: g, v, k, F, S } = b, z = 1.12 * k, y = v.t + v.h * .5 + 120 * z, IN = 620, SNORT = 860, SHAKE = 1250, GLOW = 1750, OUTT = 2500;
    let s = 0, gl = 0;
    const edge = v.l + v.w, X0 = edge + 190 * z, X1 = edge - 34 * z;
    return { ms: 3150, step(t, dt) {
            const come = out(part(t, 60, IN), 2.4), go = inn(part(t, OUTT, 3100), 1.8), x = mix(X0, X1, come * (1 - go)), sn = Math.sin(part(t, SNORT, SNORT + 200) * Math.PI), sh = part(t, SHAKE, SHAKE + 460), r = Math.sin(part(t, 200, IN + 160) * Math.PI) * -.06 + sn * .07 + (sh < 1 ? Math.sin(sh * 4 * TAU) * Math.sin(sh * Math.PI) * .13 : 0) - both(part(t, GLOW, GLOW + 260)) * (1 - both(part(t, OUTT - 200, OUTT))) * .1;
            gl = out(part(t, GLOW + 60, GLOW + 380)) * (1 - part(t, OUTT + 100, OUTT + 400));
            g.save();
            g.beginPath();
            g.rect(v.l, 0, v.w, S.h);
            g.clip();
            g.translate(x, y + Math.sin(t / 300) * 2);
            g.rotate(r);
            unicorn(g, z, t, sh > 0 && sh < 1 ? Math.sin(sh * Math.PI) : Math.max(0, 1 - come) + go, gl, Math.max(Math.sin(part(t, 1060, 1180) * Math.PI), Math.sin(part(t, 2160, 2280) * Math.PI)), sn);
            g.restore();
            const at = (X, Y) => ({ x: x + (X * Math.cos(r) - Y * Math.sin(r)) * z, y: y + (X * Math.sin(r) + Y * Math.cos(r)) * z }), nose = at(-148, -96), tip = at(-143, -262);
            if (sn > .15)
                for (let i = many(60, dt); i--;)
                    F.puff('fog', nose.x, nose.y, rnd(-190, -80), rnd(20, 90), 4, rnd(11, 20) * k, rnd(.3, .55), { a: .85 });
            if (s === 0 && t > SNORT + 60) {
                s = 1;
                for (const q of b.w.list)
                    if (Math.abs(q.y - nose.y - 30) < 90 && q.x < nose.x)
                        tug(S, q.el, -7 * Math.exp(-(nose.x - q.x) / 260), 2, 380);
            }
            if (sh > 0 && sh < 1)
                for (let i = many(26, dt); i--;) {
                    const q = at(rnd(-20, 60), rnd(-190, -40));
                    F.dot('s', q.x, q.y, rnd(-60, 60), rnd(-90, 20), { ramp: [[.4, '#ffffff'], [1, i % 2 ? '#cfb9ff' : '#ffc6e2']], r: rnd(.7, 1.7), life: rnd(.4, .8), fall: 90 });
                }
            if (gl > .9)
                for (let i = many(46, dt); i--;) {
                    const f = rnd(0, TAU), u = rnd(40, 170);
                    F.spark(tip.x, tip.y, Math.cos(f) * u, Math.sin(f) * u, 'rad', { fall: 30 });
                }
            if (gl > 0) {
                g.save();
                g.translate(tip.x, tip.y);
                g.lineCap = 'round';
                for (let i = 0; i < 10; i++) {
                    const a = i / 10 * TAU + t / 2400, L = (i % 2 ? 26 : 44) * k * gl;
                    g.strokeStyle = i % 2 ? '#ffe9a8' : '#ffffff';
                    g.lineWidth = i % 2 ? 1.6 : 2.4;
                    g.beginPath();
                    g.moveTo(Math.cos(a) * 7, Math.sin(a) * 7);
                    g.lineTo(Math.cos(a) * L, Math.sin(a) * L);
                    g.stroke();
                }
                g.restore();
            }
            if (s === 1 && t > GLOW + 380) {
                s = 2;
                for (const q of b.w.list) {
                    const d = Math.hypot(q.x - tip.x, q.y - tip.y);
                    if (d < 420)
                        warm(S, q.el, d * .8);
                }
            }
        } };
};
export const ROWS = {
    'surge-01': chaos, 'surge-03': unseen, 'surge-05': visitor, 'surge-11': size, 'surge-15': mend, 'surge-17': beard, 'surge-21': weighted,
    'surge-23': blue, 'surge-25': third, 'surge-27': quick, 'surge-29': leap, 'surge-31': astral, 'surge-33': maxed, 'surge-35': age,
    'surge-37': guests, 'surge-39': flare, 'surge-41': potted, 'surge-43': steps, 'surge-47': horn, 'surge-49': bubbles,
    'surge-duodrone': visitor, 'surge-monodrone': visitor, 'surge-flumph': guests,
};
const blink = (w) => {
    const { me, S, F, hi: g, view: v } = w, N = 11, STEP = 34, A = 60, B = 1000, END = B + N * STEP + 120, mix6 = () => Array.from({ length: N }, (_, i) => i).sort(() => Math.random() - .5);
    const dx = clamp(v.x - me.x, -1, 1) || 1, c = { x: clamp(me.x + dx * Math.max(me.w * .9, 120 * w.k), v.l + me.w / 2 + 6, v.l + v.w - me.w / 2 - 6), y: clamp(me.y + (me.y > v.y ? -1 : 1) * Math.max(me.h * 2.1, 110 * w.k), v.t + me.h, v.t + v.h - me.h) };
    const go = mix6(), back = mix6(), was = Array(N).fill(0);
    let on = false, down = false, show = () => { };
    let pic = null;
    return { ms: END, begin() { pic = shot(me.el); on = !!pic; if (on)
            show = S.hide(me.el); }, step(t) {
            if (!on || !pic)
                return;
            if (t >= END - 100) {
                if (!down) {
                    down = true;
                    show();
                    press(S, me.el, .5);
                }
                return;
            }
            const W = me.w / N, cw = pic.canvas.width / N, z = 1.12;
            for (let i = 0; i < N; i++) {
                const there = t > A + go[i] * STEP && t < B + back[i] * STEP, o = there ? c : me, at = there ? A + go[i] * STEP : t > B ? B + back[i] * STEP : -999, q = part(t, at, at + 110), k = there ? z : 1;
                if (was[i] !== +there) {
                    was[i] = +there;
                    const X = o.x + (i - N / 2 + .5) * W * k;
                    for (let j = 0; j < 5; j++)
                        F.dot('s', X, o.y + rnd(-.5, .5) * me.h, rnd(-30, 30), rnd(-230, 230), { ramp: [[.3, '#ffffff'], [1, HUES[(i + j) % 6]]], r: rnd(.7, 1.6), life: rnd(.16, .34), len: .04 });
                    if (there && go[i] === N - 1)
                        shove(S, c, { push: 8, far: 120, skip: (e) => e === me.el });
                }
                const h = me.h * k * (1 + .5 * (1 - out(q))), x = o.x + (i - N / 2) * W * k;
                g.drawImage(pic.canvas, i * cw, 0, cw, pic.canvas.height, x, o.y - h / 2, W * k + .4, h);
                if (q < 1) {
                    g.strokeStyle = HUES[i % 6];
                    g.lineWidth = 1.6;
                    g.strokeRect(x, o.y - h / 2, W * k, h);
                }
            }
        } };
};
export const WAYS = { 'surge-blink': [blink, 1700] };
