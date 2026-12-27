// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells3a-rolls.js
import { inn, mix, out, part, rnd } from '../kit.js';
import { carry, mid } from '../../roll-fx/forms.js';
import { limb } from '../../roll-fx/draw.js';
import { flame, hash, WILD } from './druid-draw.js';
import { road } from './spells2a-draw.js';
import { meteor } from './redo2-rolls.js';
const TAU = Math.PI * 2;
function paw(g, s, heat) {
    const one = (z) => { g.beginPath(); g.ellipse(-s * .16, 0, s * .26 * z, s * .22 * z, 0, 0, TAU); g.fill(); for (const a of [-.72, 0, .72]) {
        const c = Math.cos(a), n = Math.sin(a), w = s * .1 * z;
        g.beginPath();
        g.moveTo(c * s * .02 + n * w, n * s * .02 - c * w);
        g.quadraticCurveTo(c * s * .34 + n * w * 1.3, n * s * .34 - c * w * 1.3, c * s * (.5 + .12 * z), n * s * (.5 + .12 * z));
        g.quadraticCurveTo(c * s * .34 - n * w * 1.3, n * s * .34 + c * w * 1.3, c * s * .02 - n * w, n * s * .02 + c * w);
        g.closePath();
        g.fill();
    } };
    g.fillStyle = 'rgba(38, 16, 12, .85)';
    one(1.16);
    g.globalAlpha *= heat;
    g.fillStyle = '#d8461a';
    one(1);
    g.fillStyle = '#ffb046';
    one(.66);
    g.fillStyle = '#fff0b8';
    one(.3 * heat);
}
export const FORMS = {
    'spells3a-stride'(c) {
        const { S } = c;
        let ran = false;
        carry(c, { trail: .8, hit: .8 });
        c.on.push(() => {
            if (ran)
                return;
            ran = true;
            const m = mid(c.dice), side = c.from.x > m.x ? -1 : 1, STEP = 62, N = 7, END = 1240, walk = Array.from({ length: N }, (_, i) => { const u = i - (N - 1) / 2; return { x: m.x + side * u * 56, y: m.y + 14 + (i % 2 ? 24 : -20) - u * 5, at: i * STEP, r: Math.atan2(-5, side * 56) + (i % 2 ? .16 : -.16), lit: false, h: rnd(.85, 1.15) }; });
            S.run((t, dt) => {
                if (t >= END)
                    return false;
                const g = S.lo, hi = S.hi;
                for (const p of walk) {
                    const s = t - p.at;
                    if (s < 0)
                        continue;
                    const push = 1 + .3 * (1 - out(part(s, 0, 90))), heat = (1 - part(s, 260, 760)), a = part(s, 0, 40) * (1 - inn(part(t, END - 420 + p.at * .4, END), 1.5));
                    if (!p.lit) {
                        p.lit = true;
                        for (let i = 5; i--;)
                            S.spark(p.x, p.y, rnd(-150, 150), rnd(-260, -40), 'fire', { life: rnd(.25, .6), fall: 260 });
                    }
                    S.light(g, p.x, p.y, 52, .5 * heat * a, '255, 130, 40');
                    g.save();
                    g.globalAlpha = a;
                    g.translate(p.x, p.y);
                    g.rotate(p.r);
                    g.scale(push, push);
                    paw(g, 40, Math.max(.12, heat));
                    g.restore();
                    const up = out(part(s, 0, 110), 1.7) * (1 - inn(part(s, 210, 470), 1.3));
                    if (up > .02) {
                        hi.save();
                        hi.translate(p.x, p.y + 6);
                        flame(hi, 13 * (.6 + .4 * up), 62 * up * p.h, t + p.at * 3, WILD, -side * .16);
                        hi.restore();
                        if (Math.random() < 16 * dt)
                            S.spark(p.x + rnd(-9, 9), p.y - 34 * up, rnd(-26, 26), rnd(-110, -40), 'fire', { life: rnd(.3, .6) });
                    }
                }
                return undefined;
            });
        });
    },
    'spells3a-void'(c) {
        const { S, m } = c, acid = m === 'acid';
        let open = false;
        carry(c, { trail: .5, hit: .45 });
        c.on.push((f) => {
            if (open)
                return;
            open = true;
            const r = f.d.r, seed = rnd(0, 50), END = 840, SHUT = END - 210, NIP = 390, BACK = 480, N = 26, prey = [c.dice[0], c.dice[1] || c.dice[0]].slice(0, Math.min(2, c.dice.length)), stars = Array.from({ length: 16 }, () => ({ a: rnd(0, TAU), z: Math.sqrt(rnd(0, .8)), s: rnd(.6, 1.6), p: rnd(0, 6) })), rim = Array.from({ length: N }, (_, i) => 1 + (hash(i + seed) - .5) * .3 + .12 * Math.sin(i / N * TAU * 3 + seed));
            let nip = false, fall = 0;
            const { x, y } = f;
            const R = Math.max(46, r * 2.3);
            S.hop(x, y, 1.1);
            S.run((t, dt) => {
                if (t >= END)
                    return false;
                const g = S.lo, h = S.hi, q = out(part(t, 0, 200), 1.8) * (1 - inn(part(t, SHUT, END), 1.7)), at = (i, z) => ([x + Math.cos(i / N * TAU) * R * q * rim[(i % N + N) % N] * z, y + Math.sin(i / N * TAU) * R * .86 * q * rim[(i % N + N) % N] * z]);
                if (q < .02)
                    return undefined;
                const edge = (z) => { g.beginPath(); for (let i = 0; i < N; i++)
                    g.lineTo(...at(i, z)); g.closePath(); };
                S.light(g, x, y, R * 1.7 * q, .5, acid ? '110, 90, 190' : '120, 190, 255');
                edge(1);
                const l = g.createRadialGradient(x, y, 0, x, y, R * q * 1.1 + .1);
                l.addColorStop(0, '#020208');
                l.addColorStop(.7, '#0a0a24');
                l.addColorStop(1, '#232659');
                g.fillStyle = l;
                g.fill();
                g.lineJoin = 'round';
                g.lineWidth = 5;
                g.strokeStyle = acid ? 'rgba(128, 118, 200, .55)' : 'rgba(120, 190, 240, .6)';
                g.stroke();
                g.lineWidth = 1.8;
                g.strokeStyle = '#eaf6ff';
                g.stroke();
                for (const s of stars) {
                    g.globalAlpha = (.5 + .5 * Math.sin(t / 190 + s.p)) * q;
                    g.fillStyle = '#e6eeff';
                    g.beginPath();
                    g.arc(x + Math.cos(s.a) * R * s.z * q, y + Math.sin(s.a) * R * .86 * s.z * q, s.s, 0, TAU);
                    g.fill();
                }
                g.globalAlpha = 1;
                if (!acid) {
                    const melt = 1 - inn(part(t, SHUT - 60, SHUT + 160), 1.4);
                    for (let i = 0; i < N; i++) {
                        const L = out(part(t, 90 + hash(i * 3 + seed) * 150, 330 + hash(i * 3 + seed) * 150), 1.7) * melt * R * mix(.34, .86, hash(i * 7 + seed));
                        if (L < 2)
                            continue;
                        const [a, b] = at(i, .97), [u, v] = at(i + .0, 1), d = Math.atan2(v - y, u - x) + (hash(i + seed * 2) - .5) * .5, w = 3.4 + 2.6 * hash(i * 5);
                        g.beginPath();
                        g.moveTo(a - Math.sin(d) * w, b + Math.cos(d) * w);
                        g.lineTo(a + Math.cos(d) * L, b + Math.sin(d) * L);
                        g.lineTo(a + Math.sin(d) * w, b - Math.cos(d) * w);
                        g.closePath();
                        g.fillStyle = i % 2 ? 'rgba(168, 220, 250, .9)' : 'rgba(224, 244, 255, .95)';
                        g.fill();
                        g.lineWidth = 1;
                        g.strokeStyle = 'rgba(70, 120, 170, .7)';
                        g.stroke();
                    }
                    if (t < SHUT && Math.random() < 26 * dt) {
                        const a = rnd(0, TAU);
                        S.puff('cold', x + Math.cos(a) * R * .5, y + Math.sin(a) * R * .4, Math.cos(a) * 60, Math.sin(a) * 50 - 14, 6, 22, rnd(.4, .7), { a: .5 });
                    }
                    if (fall < 14 && t >= SHUT) {
                        while (fall < 14) {
                            fall++;
                            const a = rnd(0, TAU), z = rnd(1, 1.4) * R;
                            S.shard(x + Math.cos(a) * z, y + Math.sin(a) * z * .86, Math.cos(a) * rnd(20, 110), Math.sin(a) * rnd(20, 90), rnd(1.6, 3.8), ['#ffffff', '#9fd6f6', '#4b86b4'], { vz: rnd(90, 210), life: rnd(.3, .55) });
                        }
                    }
                    return undefined;
                }
                prey.forEach((d, j) => {
                    const e = prey.length > 1 ? (d.x < prey[1 - j].x || (d.x === prey[1 - j].x && !j) ? -1 : 1) : 1, late = j * 45, grow = out(part(t, 70 + late, NIP - 40 + late), 1.3) * (1 - inn(part(t, BACK + late, BACK + 190 + late), 1.3));
                    if (grow < .04)
                        return;
                    const Z = d.r * mix(1.5, .98, out(part(t, NIP - 70, NIP + 50), 2)), wob = (n) => Math.sin(t / 80 + n * 1.4 + j * 2) * 7 * (1 - part(t, NIP - 80, NIP));
                    const X = x + e * R * .28, Y = y + R * .12, dx = d.x - X, dy = d.y - Y, L = Math.hypot(dx, dy) || 1, nx = -dy / L * e, ny = dx / L * e, B = Math.min(46, L * .3), a0 = Math.atan2(-dy, -dx) + e * .5, loop = Array.from({ length: 6 }, (_, i) => ([d.x + Math.cos(a0 - e * i * .95) * Z, d.y + Math.sin(a0 - e * i * .95) * Z]));
                    const way = road([[X, Y], [X + dx * .3 - nx * B * .7 + wob(0), Y + dy * .3 - ny * B * .7], [X + dx * .64 - nx * B * .4 + wob(1), Y + dy * .64 - ny * B * .4], ...loop]), M = 44, n = Math.max(3, Math.round(M * grow)), pts = (Array.from({ length: n }, (_, i) => way(i / M)));
                    limb(h, pts, 18, ['#14122a', '#14122a']);
                    limb(h, pts, 14, ['#8d8fb4', '#eceeff', '']);
                    h.fillStyle = '#e3bcd2';
                    for (let i = 3; i < n - 3; i += 2) {
                        h.beginPath();
                        h.arc(pts[i][0], pts[i][1], 2.6 * (1 - i / n) ** .6, 0, TAU);
                        h.fill();
                    }
                    const deep = h.createRadialGradient(X, Y, 0, X, Y, 24);
                    deep.addColorStop(0, `rgba(5, 5, 18, ${Math.min(1, grow * 1.6)})`);
                    deep.addColorStop(.45, `rgba(5, 5, 18, ${grow * .85})`);
                    deep.addColorStop(1, 'rgba(5, 5, 18, 0)');
                    h.fillStyle = deep;
                    h.beginPath();
                    h.arc(X, Y, 24, 0, TAU);
                    h.fill();
                });
                if (!nip && t >= NIP) {
                    nip = true;
                    for (const d of prey) {
                        S.hop(d.x, d.y, 1.1);
                        for (let i = 14; i--;) {
                            const a = rnd(0, TAU), v = rnd(70, 260);
                            S.spark(d.x + Math.cos(a) * d.r, d.y + Math.sin(a) * d.r, Math.cos(a) * v, Math.sin(a) * v - 60, 'acid', { life: rnd(.25, .5), fall: 420, r: rnd(1.4, 2.8) });
                        }
                        for (let i = 3; i--;)
                            S.puff('acid', d.x + rnd(-d.r, d.r), d.y + rnd(-d.r, d.r), rnd(-40, 40), rnd(-60, -10), 6, 18, rnd(.3, .5), { a: .5 });
                    }
                }
                return undefined;
            });
        });
    },
    'spells3a-meteor': meteor,
};
export const BOOK = {
    'ashardalons-stride': ['spells3a-stride'], 'ashardalons-stride-trail': ['spells3a-stride'],
    'hunger-of-hadar': ['spells3a-void'], 'hunger-of-hadar-cold': ['spells3a-void'], 'hunger-of-hadar-acid': ['spells3a-void'],
    'melfs-minute-meteors': ['spells3a-meteor'], 'melfs-minute-meteors-more': ['spells3a-meteor'], 'melfs-minute-meteors-second': ['spells3a-meteor'],
};
