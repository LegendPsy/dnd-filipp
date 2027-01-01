// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/parts/spells67-life.js
import { both, clamp, inn, mix, out, part, press, rnd } from '../kit.js';
import { foe } from '../holds/first.js';
import { called, herd } from './beast-calls.js';
import { medal, often, timed, times } from './circle1-draw.js';
import { hash } from './druid-draw.js';
import { ready } from './redo3-lens.js';
import { LEAF, beats, hump } from './spells5a-kit.js';
import { CLAY, FLASK, GROVE, VEINS } from './spells67-lens2.js';
import { TAU, burstRim, cards, drop1, dust, flow, go, hold, knock, near, on, put, quake, ring, sheet, skin, twin } from './spells67-kit.js';
const pale = (g, p, q, a, rgb = '34, 34, 44') => { if (a > 0)
    on(g, p, q, () => { g.fillStyle = `rgba(${rgb}, ${a})`; g.beginPath(); g.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 10); g.fill(); }); };
export const fingerOfDeath = timed((w) => {
    const { S, F, lo, hi: g, me, k } = w, A = foe(w, 140), HIT = 330, BEAT = [620, 1010, 1520, 2160], POW = [1, .72, .46, .22], LAST = 2480, END = 3250, dx = A.x - me.x, dy = A.y - me.y, L = Math.hypot(dx, dy) || 1, c = [A.w * (.5 - .32 * Math.sign(dx || 1) * Math.min(1, Math.abs(dx) / A.w)), A.h * (.5 - .3 * Math.sign(dy || 1) * Math.min(1, Math.abs(dy) / A.h))];
    const pose = (t) => { let s = 0; BEAT.forEach((T, i) => { s += POW[i] * (hump(t, T, T + 130) + .55 * hump(t, T + 150, T + 300)); }); const dead = both(part(t, LAST, LAST + 300)) * (1 - both(part(t, END - 420, END - 120))), z = ring(t, HIT, 90, 30); return { x: dx / L * 6 * k * z, y: 5 * k * dead + dy / L * 5 * k * z, r: 2.6 * dead, sx: 1 + .055 * s + .015 * dead, sy: 1 + .11 * s - .13 * dead }; };
    const tick = beats([HIT, LAST + 60], (i) => { if (!i) {
        for (let j = 22; j--;) {
            const a = Math.atan2(dy, dx) + Math.PI + rnd(-1.2, 1.2), z = rnd(40, 240);
            F.spark(A.l + c[0], A.t + c[1], Math.cos(a) * z, Math.sin(a) * z, 'necro', { life: rnd(.2, .5) });
        }
    }
    else
        for (let j = 34; j--;)
            F.puff('necro', A.l + rnd(0, A.w), A.t + rnd(.3, 1) * A.h, rnd(-26, 26), rnd(10, 60), 3 * k, rnd(9, 18) * k, rnd(.6, 1.1), { a: .5 }); });
    return { ms: END - 60, begin() { ready(VEINS); press(S, me.el, .7); if (A.el !== me.el)
            go(w, A, HIT, END - 100, pose, 130); }, step(t) {
            tick(t);
            const X = A.l + c[0], Y = A.t + c[1], q = inn(part(t, 130, HIT), 2.2), off = part(t, HIT, HIT + 420), dead = both(part(t, LAST, LAST + 260)) * (1 - both(part(t, END - 420, END - 120)));
            if (t > 130 && off < 1)
                for (const [gg, W, col, a] of ([[lo, 22, '90, 190, 110', .34], [g, 7, '12, 8, 20', .95], [g, 2.4, '176, 255, 190', 1]])) {
                    gg.save();
                    gg.globalAlpha = 1 - off;
                    gg.lineCap = 'round';
                    const s = inn(off, .7), l = gg.createLinearGradient(me.x, me.y, X, Y);
                    l.addColorStop(0, `rgba(${col}, 0)`);
                    l.addColorStop(.25, `rgba(${col}, ${a * .6})`);
                    l.addColorStop(1, `rgba(${col}, ${a})`);
                    gg.strokeStyle = l;
                    gg.lineWidth = W * k * (1 - .6 * off);
                    gg.beginPath();
                    gg.moveTo(mix(me.x, X, s), mix(me.y, Y, s));
                    gg.lineTo(mix(me.x, X, q), mix(me.y, Y, q));
                    gg.stroke();
                    gg.restore();
                }
            if (t < HIT)
                return;
            const al = 1 - both(part(t, END - 460, END - 140));
            let rad = .16 * out(part(t, HIT, HIT + 260)), pulse = 0;
            BEAT.forEach((T, i) => { rad += .3 * out(part(t, T, T + 280), 2); pulse = Math.max(pulse, POW[i] * hump(t, T, T + 260)); });
            const p = pose(t);
            pale(g, A, p, .62 * Math.min(1, rad) * al + .1 * dead);
            skin(g, A, p, VEINS, { C: c, RAD: rad * A.w * 1.05, HOT: 0, PULSE: pulse, AL: al, t: t / 1000, BOX: [A.w / 2, A.h / 2, A.w / 2, A.h / 2] });
            if (t > LAST && t < END - 500 && often(.6))
                F.dot('s', A.l + rnd(0, A.w), A.t + A.h, rnd(-8, 8), rnd(10, 40), { ramp: [[.5, '#8f86a3'], [1, '#3d3650']], r: rnd(.6, 1.5) * k, life: rnd(.4, .8), fall: 200 });
        } };
});
export const zombieRise = timed((w) => {
    const { F, hi: g, me, view: v, k } = w, FALL = 90, HOOK = 640, UP = [820, 1080, 1330], STEP = [1700, 2080, 2460], END = 3200, top = v.t - 20, H = Math.min(26 * k, Math.max(8, me.t - v.t - 6));
    const pins = ([[-.42, -.5], [.42, -.5], [.02, -.5]]);
    const pose = (t) => {
        const limp = both(part(t, FALL, FALL + 260)), a = out(part(t, UP[0], UP[0] + 150), 2), b = out(part(t, UP[1], UP[1] + 150), 2), c = out(part(t, UP[2], UP[2] + 170), 2), home = both(part(t, END - 420, END - 120)), z = 1 - home;
        let x = 0, r = -9 * limp * (1 - a), y = 9 * k * limp * (1 - c);
        r += 15 * a * (1 - b) - 7 * b * (1 - c) + 2.5 * Math.sin(t / 130) * c * z;
        y -= H * .45 * (a + b) * .5 * (1 - c) + H * .62 * c * z;
        STEP.forEach((T, i) => { const s = i % 2 ? -1 : 1, q = both(part(t, T - 250, T)), lift = hump(t, T - 260, T); x += s * 13 * k * q * (i ? 2 : 1) * z; r += s * 8 * lift - s * 4 * q * (1 - part(t, T, T + 260)); y -= 9 * k * lift; y += H * .62 * hump(t, T - 40, T + 260); });
        return { x, y, r, sy: 1 - .17 * limp * (1 - c) - .05 * STEP.reduce((q, T) => q + hump(t, T, T + 160), 0), sx: 1 + .03 * limp * (1 - c) };
    };
    const tick = beats([FALL + 200, HOOK, ...UP, ...STEP], (i) => { if (!i)
        dust(w, me.x, me.t + me.h, me.w * .5, 9);
    else if (i > 1) {
        const p = pins[(i - 2) % 3];
        for (let j = 10; j--;)
            F.spark(me.x + p[0] * me.w, me.y + p[1] * me.h, rnd(-90, 90), rnd(-120, 20), 'necro', { life: rnd(.2, .5) });
        if (i > 4)
            dust(w, me.x, me.t + me.h, me.w * .5, 14);
    } });
    return { ms: END - 60, begin() { go(w, me, 0, END - 100, pose, 150); for (const T of STEP)
            quake(w, T, { x: me.x, y: me.t + me.h }, 7 * k, [me], 130); }, step(t) {
            tick(t);
            const p = pose(t), a = p.r * Math.PI / 180, dead = both(part(t, FALL, FALL + 260)) * (1 - both(part(t, END - 520, END - 160))), drop = both(part(t, 330, HOOK)), off = both(part(t, END - 560, END - 260));
            pale(g, me, p, .5 * dead, '30, 38, 40');
            if (drop <= 0 || off >= 1)
                return;
            pins.forEach((q, i) => {
                const lx = q[0] * me.w * (p.sx || 1), ly = q[1] * me.h * (p.sy || 1), X = me.x + (p.x || 0) + lx * Math.cos(a) - ly * Math.sin(a), Y = me.y + (p.y || 0) + lx * Math.sin(a) + ly * Math.cos(a), x0 = me.x + q[0] * me.w * .5 + (p.x || 0) * 1.5, taut = part(t, UP[i] - 60, UP[i] + 30) * (1 - off), slack = (1 - taut) * 16 * k, y1 = mix(top, Y, drop * (1 - off));
                const line = (W, col) => { g.lineWidth = W; g.strokeStyle = col; g.beginPath(); for (let j = 0; j <= 18; j++) {
                    const u = j / 18, yy = mix(top, y1, u);
                    g[j ? 'lineTo' : 'moveTo'](mix(x0, X, u) + Math.sin(u * 7 + t / 160 + i * 2) * slack * Math.sin(u * Math.PI) + Math.sin(t / 9 + u * 20) * 1.6 * hump(t, UP[i], UP[i] + 300), yy);
                } g.stroke(); };
                g.save();
                g.lineCap = 'round';
                const from = Math.max(top, Y - 250 * k), far = (c, al) => { const l = g.createLinearGradient(0, from, 0, Y); l.addColorStop(0, `rgba(${c}, 0)`); l.addColorStop(.7, `rgba(${c}, ${al})`); return l; };
                for (const [W, c, al] of ([[6, '12, 8, 20', .7], [2.6, '98, 78, 132', 1], [1, '206, 236, 214', .95]]))
                    line(W * k, far(c, al));
                g.restore();
                if (drop > .98)
                    F.light(g, X, Y, 13 * k, .7 * (1 - off), '176, 220, 186');
            });
        } };
});
export const wordPain = timed((w) => {
    const { F, lo, hi: g, me, k } = w, A = foe(w, 135), tw = twin(w, A), SAY = 90, HIT = 330, FIT = [330, 1020, 1680], POW = [1, .78, .5], END = 2950, a0 = Math.atan2(A.y - me.y, A.x - me.x), solo = A.el === me.el;
    const twist = (t) => FIT.reduce((q, T, i) => q + POW[i] * both(part(t, T, T + 190)) * (1 - both(part(t, T + 380, T + 600))), 0), mark = ([A.w * .5, A.h * .5]);
    const tick = beats([SAY, ...FIT], (i) => {
        if (!i) {
            for (let j = 46; j--;) {
                const b = a0 + rnd(-.5, .5), z = rnd(260, 620) * k;
                F.puff('snd', me.x + Math.cos(b) * me.w * .3, me.y + Math.sin(b) * me.h * .4, Math.cos(b) * z, Math.sin(b) * z, 6 * k, rnd(16, 34) * k, rnd(.25, .5), { a: .5, drag: 2 });
            }
            return;
        }
        for (let j = Math.round(30 * POW[i - 1]); j--;) {
            const b = rnd(0, TAU), z = rnd(80, 320);
            F.spark(A.x + Math.cos(b) * A.w * .3, A.y + Math.sin(b) * A.h * .3, Math.cos(b) * z, Math.sin(b) * z, 'blood', { life: rnd(.2, .5) });
        }
    });
    return { ms: END - 60, begin() {
            ready(VEINS);
            tw.take();
            if (!solo)
                go(w, me, 0, 460, (t) => ({ x: -Math.cos(a0) * 8 * k * hump(t, SAY, 460), y: -Math.sin(a0) * 6 * k * hump(t, SAY, 460), sx: 1 + .06 * hump(t, 0, SAY + 80) }), 26);
            for (const p of cards(w))
                if (p.el !== A.el) {
                    const d = Math.hypot(p.x - me.x, p.y - me.y), f = 11 * k * Math.exp(-d / (170 * k));
                    if (f > 1)
                        knock(w, p, SAY + d * .5, (p.x - me.x) / d, (p.y - me.y) / d, f);
                }
        }, step(t) {
            tick(t);
            if (!tw.away)
                return;
            if (t >= END - 120) {
                tw.put(.3);
                return;
            }
            const s = twist(t), sh = s * Math.sin(t / 8.5) * 2.2, hot = Math.min(1, s * 1.1 + .22 * (t > HIT ? 1 - part(t, 2200, 2700) : 0)), h0 = hump(t, HIT, HIT + 240), p = { x: sh + Math.cos(a0) * 9 * k * h0, y: sh * .5 - 4 * k * s, r: (t < 1000 ? 1 : t < 1600 ? -1 : 1) * 7 * s, sy: 1 + .1 * s }, dir = t < 1000 ? 1 : t < 1600 ? -1 : 1;
            F.light(lo, A.x, A.y, A.w * .9, .5 * s, '255, 60, 60');
            tw.bend(g, p, (u) => [dir * Math.sin((u - .5) * Math.PI) * 17 * k * s, 1 - .42 * s * Math.sin(u * Math.PI) ** 2], 30);
            on(g, A, p, () => { g.globalAlpha *= 1 - .55 * s; put(g, VEINS, -A.w / 2, -A.h / 2, A.w, A.h, 1.8, { C: mark, RAD: A.w * .75 * out(part(t, HIT, HIT + 420)), HOT: 1, PULSE: s, AL: hot, t: t / 1000, BOX: [A.w / 2, A.h / 2, A.w / 2, A.h / 2] }); });
        } };
});
export const regrow = timed((w) => {
    const { F, lo, hi: g, me, k } = w, tw = twin(w, me), OFF = 220, PULSE = [760, 1240, 1720], FULL = 2060, END = 2850, HAVE = .55, jag = Array.from({ length: 13 }, (_, i) => (hash(i * 3.3) - .5) * 2);
    const grown = (t) => PULSE.reduce((q, T) => q + .155 * out(part(t, T, T + 330), 2.2), 0) + .06 * part(t, 520, FULL);
    const edge = (q) => jag.map((j, i) => ([mix(HAVE, 1.06, clamp(q / .525)) * me.w - me.w / 2 + j * 9 * k * (1 - .7 * clamp(q / .525)), (i / 12 - .5) * me.h * 1.04]));
    const pose = (t) => { let s = 0; for (const T of PULSE)
        s += hump(t, T, T + 230); const z = ring(t, OFF, 80, 30), e = hump(t, FULL, FULL + 330); return { x: -4 * k * z, r: -2.5 * z * (t > OFF ? 1 : 0), sx: 1 + .02 * s + .05 * e, sy: 1 + .05 * s + .08 * e }; };
    const tick = beats([OFF, ...PULSE, FULL], (i) => {
        if (!i) {
            for (let j = 52; j--;) {
                const x = me.l + me.w * rnd(HAVE, 1), y = me.t + rnd(0, me.h);
                F.shard(x, y, rnd(-20, 90), rnd(-60, 60), rnd(1, 5) * k, ['#4a4258', '#8d83a0', '#231d2e'], { vz: rnd(20, 180), life: rnd(.5, 1) });
            }
            dust(w, me.l + me.w * .8, me.t + me.h, me.w * .2, 12);
            return;
        }
        const e = edge(grown(i < 4 ? PULSE[i - 1] + 60 : FULL));
        for (let j = i < 4 ? 26 : 40; j--;) {
            const [x, y] = e[Math.floor(rnd(0, 13))];
            F.spark(me.x + Math.min(me.w / 2, x), me.y + y, rnd(-30, i < 4 ? 170 : 230), rnd(-120, 80), 'heal', { life: rnd(.3, .7), fall: 40 });
        }
    });
    return { ms: END - 60, begin() { tw.take(); }, step(t) {
            tick(t);
            if (!tw.away)
                return;
            if (t >= FULL + 380) {
                tw.put(0);
                return;
            }
            const p = pose(t), q = grown(t), e = edge(q), done = part(t, FULL - 80, FULL + 120), beat = Math.max(...PULSE.map((T) => hump(t, T, T + 420)), .35 * part(t, 520, 700));
            if (t < OFF) {
                tw.draw(g, { ...p, x: Math.sin(t / 9) * 2 * part(t, 0, OFF) });
                return;
            }
            on(g, me, p, () => {
                g.save();
                if (done < 1) {
                    g.beginPath();
                    g.moveTo(-me.w / 2 - 2, -me.h * .52);
                    e.forEach(([x, y]) => g.lineTo(x, y));
                    g.lineTo(-me.w / 2 - 2, me.h * .52);
                    g.closePath();
                    g.clip();
                }
                g.drawImage((tw.pic), -me.w / 2, -me.h / 2, me.w, me.h);
                const x0 = mix(HAVE, 1.06, clamp(q / .525)) * me.w - me.w / 2, l = g.createLinearGradient(x0 - 46 * k, 0, x0 + 8 * k, 0);
                l.addColorStop(0, 'rgba(255, 120, 90, 0)');
                l.addColorStop(.7, `rgba(255, 138, 108, ${(.2 + .45 * beat) * (1 - done)})`);
                l.addColorStop(1, `rgba(255, 226, 196, ${(.45 + .5 * beat) * (1 - done)})`);
                g.fillStyle = l;
                g.beginPath();
                g.roundRect(-me.w / 2, -me.h / 2, me.w, me.h, 10);
                g.fill();
                g.restore();
                if (done < 1 && t > 480) {
                    g.save();
                    g.globalAlpha = (1 - done) * part(t, 480, 700);
                    g.beginPath();
                    g.roundRect(-me.w / 2, -me.h / 2, me.w, me.h, 10);
                    g.clip();
                    for (const [W, c] of ([[7, `rgba(255, 150, 110, ${.3 + .4 * beat})`], [2.2, 'rgba(255, 240, 222, .95)']])) {
                        g.lineWidth = W * k;
                        g.strokeStyle = c;
                        g.lineJoin = 'round';
                        g.beginPath();
                        e.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y));
                        g.stroke();
                    }
                    g.restore();
                }
            });
            const x = me.x + e[6][0];
            F.light(lo, x, me.y, 70 * k, (.2 + .5 * beat) * (1 - done) * part(t, 480, 700), '255, 170, 130');
            if (t < 640)
                for (let i = times(1); i--;)
                    F.dot('s', me.x + e[6][0] + rnd(-6, 6), me.t + me.h * rnd(.3, 1), rnd(-6, 12), rnd(10, 40), { ramp: [[.5, '#8d83a0'], [1, '#3a3346']], r: rnd(.6, 1.6), life: rnd(.4, .7), fall: 260 });
        } };
});
export const magicJar = timed((w) => {
    const { S, F, lo, hi: g, me, view: v, k } = w, A = foe(w, 150), W = 82 * k, H = 90 * k, solo = A.el === me.el, LAND = 300, POUR = [430, 1080], OUT = [1300, 1720], BACK = [2380, 2740], HOME = [2760, 3120], END = 3500, RGB = '140, 190, 255';
    const J = { x: clamp((me.x + A.x) / 2 + (Math.abs(me.x - A.x) < me.w * .5 ? me.w * .2 : 0), v.l + W * .7, v.l + v.w - W * .7), y: clamp(Math.max(me.y, A.y) - Math.abs(me.y - A.y) * .5, v.t + H, v.t + v.h - H * .6) }, neck = { x: J.x, y: J.y - H * .42 }, fall = drop1(Math.max(30, J.y - v.t + H), 5200 * k, .12);
    const gone = (t) => both(part(t, ...((POUR)))) * (1 - both(part(t, ...((HOME))))), own = (t) => both(part(t, ...((OUT)))) * (1 - both(part(t, ...((BACK)))));
    const T0 = LAND - fall.ms, mePose = (t) => ({ y: 5 * k * gone(t) - 5 * k * hump(t, HOME[1] - 40, HOME[1] + 220), r: -2.4 * gone(t), sy: 1 - .09 * gone(t) + .07 * hump(t, HOME[1] - 40, HOME[1] + 220) });
    const TW = [[0, 0, 0], [1800, 9, 7], [1960, -11, -9], [2120, 5, 4], [2290, -4, -10], [2400, 0, 0]], aPose = (t) => { let i = TW.findIndex((q) => q[0] > t); if (i < 1)
        i = TW.length - 1; const [t0, x0, r0] = TW[i - 1], [t1, x1, r1] = TW[i], q = t > 2400 ? 1 : out(part(t, Math.max(t0, t1 - 150), t1 - 30), 3); return { x: mix(x0, x1, q) * k, y: -3 * k * own(t) + 4 * k * ring(t, OUT[1], 70, 26), r: mix(r0, r1, q) }; };
    const tick = beats([LAND, POUR[1], OUT[1], BACK[0], HOME[1]], (i) => { if (!i) {
        dust(w, J.x, J.y + H * .42, W * .5, 12);
        return;
    } const p = i === 2 ? A : i === 4 ? me : null; if (p)
        for (let j = 24; j--;) {
            const a = rnd(0, TAU), z = rnd(50, 220);
            F.spark(p.x + Math.cos(a) * p.w * .4, p.y + Math.sin(a) * p.h * .4, Math.cos(a) * z, Math.sin(a) * z, 'mana', { life: rnd(.25, .55) });
        } });
    return { ms: END - 60, begin() { ready(FLASK); quake(w, LAND, J, 7 * k, [], 120); go(w, me, POUR[0], END - 120, mePose, 110); if (!solo)
            go(w, A, OUT[0], BACK[1] + 60, aPose, 90); void S; }, step(t) {
            tick(t);
            const m = mePose(t), h = fall.at(t - T0), off = both(part(t, END - 340, END - 80)), lv = .82 * clamp(both(part(t, POUR[0] + 140, POUR[1] + 80)) - both(part(t, OUT[0], OUT[1])) + both(part(t, BACK[0] + 120, BACK[1] + 60)) - both(part(t, HOME[0], HOME[1]))) + .06 * (t > POUR[0] ? 1 - part(t, HOME[0], HOME[1]) : 0), sl = .3 * Math.sin(t / 120) * Math.exp(-(((t % 660) / 420))) + .1 * Math.sin(t / 210);
            pale(g, me, m, .58 * gone(t));
            if (!solo && own(t) > 0) {
                F.light(lo, A.x, A.y, A.w * .8, .5 * own(t), RGB);
                on(g, A, aPose(t), () => { g.globalAlpha *= own(t); g.strokeStyle = `rgba(${RGB}, .85)`; g.lineWidth = 2; g.beginPath(); g.roundRect(-A.w / 2 + 1, -A.h / 2 + 1, A.w - 2, A.h - 2, 9); g.stroke(); g.fillStyle = `rgba(${RGB}, .16)`; g.fill(); });
            }
            const C = ([me.x, me.y]);
            void C;
            const s1 = part(t, POUR[0], POUR[0] + 260), e1 = part(t, POUR[1] - 60, POUR[1] + 160);
            if (s1 > 0 && e1 < 1)
                flow(w, g, me, neck, -26 * k, e1, s1, t, RGB);
            const s2 = part(t, OUT[0], OUT[0] + 200), e2 = part(t, OUT[1] - 60, OUT[1] + 120);
            if (s2 > 0 && e2 < 1)
                flow(w, g, neck, A, 26 * k, e2, s2, t, RGB);
            const s3 = part(t, BACK[0], BACK[0] + 160), e3 = part(t, BACK[1] - 80, BACK[1] + 60);
            if (s3 > 0 && e3 < 1)
                flow(w, g, A, neck, -26 * k, e3, s3, t, RGB);
            const s4 = part(t, HOME[0], HOME[0] + 160), e4 = part(t, HOME[1] - 80, HOME[1] + 60);
            if (s4 > 0 && e4 < 1)
                flow(w, g, neck, me, 26 * k, e4, s4, t, RGB);
            if (t < T0 || off >= 1)
                return;
            const sh = clamp(1 - h / (200 * k)) * (1 - off);
            lo.save();
            lo.translate(J.x + 8 * k, J.y + H * .46);
            lo.scale(1, .28);
            F.light(lo, 0, 0, W * .8, .7 * sh, '3, 5, 14');
            lo.restore();
            F.light(lo, J.x, J.y, 90 * k, .5 * lv * (1 - off), RGB);
            g.save();
            g.translate(J.x, J.y - h + H * .5 * off);
            g.rotate(.05 * ring(t, LAND, 140, 38));
            const z = 1 - off;
            g.globalAlpha = 1 - inn(off, 2);
            put(g, FLASK, -W / 2 * (1 + .1 * off), -H / 2 * z, W * (1 + .1 * off), H * z + 1, 2, { LV: lv, SL: sl, PW: 1, AL: 1, COL: [.5, .72, 1], t: t / 1000 });
            g.restore();
        } };
});
function lump(w, x, y, s, { sq = 0, one = 1, glow = 0, t, lean = 0, a = 1 }) {
    const Z = 74 * s, h = 1 - sq, far = 1 - one, b = [[0, 12, 27, 24 * h], [lean * 10, mix(4, -20 * h, one), 17, 15 * h], [mix(-46, -17, one), mix(16, 29, one), 12, 10 * h], [mix(44, 17, one), mix(18, 29, one), 12, 10 * h], [-22 * far, -6 * far, 18 * far, 16 * far * h], [24 * far, 2 * far, 16 * far, 15 * far * h]], B = new Float32Array(32);
    b.forEach(([bx, by, bw, bh], i) => { if (bw > 1)
        B.set([Z + bx * s * (1 + .35 * sq), Z + (by + 22 * sq) * s, bw * s * (1 + .4 * sq), Math.max(2, bh * s)], i * 4); });
    w.lo.save();
    w.lo.translate(x + 7 * s, y + 38 * s);
    w.lo.scale(1, .32);
    w.F.light(w.lo, 0, 0, 44 * s, .6 * a, '4, 3, 8');
    w.lo.restore();
    w.hi.save();
    w.hi.globalAlpha *= a;
    put(w.hi, CLAY, x - Z, y - Z, Z * 2, Z * 2, 1.8, { B, K: 15 * s, GLOW: glow, O: [Z, Z], t: t / 1000 });
    w.hi.restore();
}
export const homunculus = timed((w) => {
    const { F, hi: g, me, view: v, k } = w, s = Math.min(me.h / 62, 1.15 * k), LAND = [300, 480, 660], ONE = 1050, DROP = 1390, BEAT = [1560, 1960, 2290], HOP = [2520, 2820, 3120], END = 3300, x0 = me.x, y0 = me.y - 6 * s, dir = me.x > v.x ? -1 : 1;
    const tick = beats([...LAND, DROP, ...BEAT, ...HOP.map((t) => t + 250)], (i) => { if (i < 3) {
        for (let j = 14; j--;)
            F.shard(x0 + rnd(-30, 30) * s, me.y + 14 * s, rnd(-150, 150), rnd(-70, 20), rnd(1, 3.6) * k, ['#8a6248', '#b98d6c', '#3c2a22'], { vz: rnd(30, 180), life: rnd(.35, .7) });
        return;
    } if (i === 3) {
        for (let j = 18; j--;)
            F.spark(x0, y0 - 24 * s, rnd(-120, 120), rnd(-150, 20), 'blood', { life: rnd(.25, .5) });
        return;
    } if (i > 6)
        dust(w, x0 + dir * 60 * k * (i - 6) * .9, me.t + me.h, 26 * k, 7); });
    const pose = (t) => { let y = 0, sy = 1, r = 0; LAND.forEach((T, i) => { const h = hump(t, T, T + 170); y += 7 * h * k; sy -= .1 * h; r += (i - 1) * 2.4 * h; }); for (const T of BEAT) {
        const h = hump(t, T, T + 200);
        y += 2.5 * h * k;
    } y += 8 * k * hump(t, HOP[0] - 20, HOP[0] + 180); return { y, sy, r }; };
    return { ms: END - 60, begin() { ready(CLAY); go(w, me, 0, HOP[0] + 260, pose, 110); quake(w, LAND[2], me, 7 * k, [me]); }, step(t) {
            tick(t);
            const p = pose(t);
            let X = x0, Y = y0 + p.y, a = 1, sq = 0, lean = 0;
            LAND.forEach((T, i) => { if (t < T && t > T - 260) {
                const q = inn(part(t, T - 260, T), 1.6), x = x0 + [-26, 26, 0][i] * s, y = mix(v.t - 40, y0 + 4 * s, q), B = new Float32Array(32);
                B.set([46 * s, 46 * s, (20 + 4 * i) * s, 24 * s], 0);
                put(g, CLAY, x - 46 * s, y - 46 * s, 92 * s, 92 * s, 1.6, { B, K: 15 * s, GLOW: 0, O: [46 * s, 46 * s], t: 0 });
            } });
            if (t < LAND[0])
                return;
            const n = LAND.filter((T) => t >= T).length, knead = t > LAND[2] && t < ONE + 260 ? Math.sin((t - LAND[2]) / 78) * .16 * (1 - part(t, ONE, ONE + 260)) : 0, one = both(part(t, LAND[2] + 60, ONE)), breath = t > BEAT[0] ? .05 * Math.sin(t / 150) : 0;
            sq = .3 * hump(t, LAND[n - 1], LAND[n - 1] + 200) + knead - breath + .1 * (1 - one);
            let glow = 0;
            BEAT.forEach((T, i) => { glow += (.2 + .07 * i) * (hump(t, T, T + 210) + .5 * hump(t, T + 170, T + 330)); });
            glow += .1 * part(t, BEAT[1], BEAT[2]);
            if (t > DROP - 240 && t < DROP) {
                const q = inn(part(t, DROP - 240, DROP), 2), y = mix(y0 - 100 * s, y0 - 26 * s, q);
                F.light(g, x0, y, 12 * k, .5, '255, 60, 50');
                g.save();
                g.fillStyle = '#c4242a';
                g.beginPath();
                g.ellipse(x0, y, 3.4 * k, 5.6 * k, 0, 0, TAU);
                g.fill();
                g.fillStyle = 'rgba(255, 210, 200, .9)';
                g.beginPath();
                g.ellipse(x0 - 1 * k, y - 1.6 * k, 1 * k, 1.7 * k, 0, 0, TAU);
                g.fill();
                g.restore();
            }
            HOP.forEach((T, i) => { const q = part(t, T, T + 250), hop = Math.sin(q * Math.PI); X += dir * 58 * k * both(q); Y -= 30 * k * hop; sq += .22 * hump(t, T - 110, T + 20) + .2 * hump(t, T + 240, T + 340) - .08 * hop; lean = dir * Math.max(lean * dir, part(t, HOP[0] - 160, HOP[0])); if (i === 2)
                a = 1 - part(t, T + 60, T + 220); });
            if (a > 0)
                lump(w, X, Y, s * (n < 3 ? .62 + .19 * n : 1) * (1 - .25 * part(t, HOP[2], HOP[2] + 240)), { sq, one, glow: Math.min(.4, glow), t, lean, a });
        } };
});
export const homunculusShare = timed((w) => {
    const { F, lo, hi: g, me, view: v, k } = w, s = .9 * k, A = foe(w, 120), X = clamp(A.el === me.el ? me.x : A.x + (A.x > me.x ? 1 : -1) * A.w * .12, v.l + 60 * s, v.l + v.w - 60 * s), Y = clamp(A.y === me.y ? A.y : A.y, v.t + 60 * s, v.t + v.h - 60 * s), SIP = [420, 880, 1340], RUN = 330, END = 2550, B = { x: X, y: Y };
    const tick = beats([...SIP.map((t) => t + RUN)], () => { for (let j = 16; j--;) {
        const a = rnd(0, TAU), z = rnd(40, 170);
        F.spark(X, Y, Math.cos(a) * z, Math.sin(a) * z - 30, 'heal', { life: rnd(.25, .55) });
    } });
    return { ms: END - 60, begin() { ready(CLAY); go(w, me, 0, END - 200, (t) => { let sag = 0, y = 0; SIP.forEach((T) => { sag += .05 * both(part(t, T, T + 160)); y += 5 * k * hump(t, T - 40, T + 230); }); const z = 1 - both(part(t, 1900, 2300)); return { y: y + 24 * sag * k * z, sy: 1 - sag * z, sx: 1 - .3 * sag * z }; }, 90); if (A.el !== me.el)
            go(w, A, 60, END - 120, (t) => ({ y: 5 * k * hold(t, 60, 260, END - 400, END - 160) + SIP.reduce((q, T) => q + 3 * k * hump(t, T + RUN, T + RUN + 200), 0) }), 70); }, step(t) {
            tick(t);
            const up = both(part(t, 60, 330)) * (1 - both(part(t, END - 420, END - 100)));
            let grow = 0, glow = 0, gulp = 0;
            SIP.forEach((T) => { grow += .1 * out(part(t, T + RUN, T + RUN + 260), 2); glow = Math.max(glow, hump(t, T + RUN - 40, T + RUN + 420)); gulp += hump(t, T + RUN, T + RUN + 230); const q = part(t, T, T + RUN), e = part(t, T + 130, T + RUN + 90); if (q > 0 && e < 1)
                flow(w, g, me, { x: B.x, y: B.y + 4 * s }, 24 * k, e, q, t, '255, 150, 110', 8); F.light(lo, me.x, me.y, me.w * .7, .4 * hump(t, T - 40, T + 260), '255, 150, 110'); });
            if (up > 0)
                lump(w, X, Y + 16 * s * (1 - up), s * (.84 + grow) * (.4 + .6 * up), { sq: .5 * (1 - up) - .12 * gulp - .035 * Math.sin(t / 170), glow: Math.min(.4, .1 + .32 * glow), t, a: Math.min(1, up * 1.6) });
        } };
});
const worldOf = (id) => (/fiend|vrock|hezrou|glabrezu|nalfeshnee|marilith|balor|devil|demon|imp|succub|yugoloth|barlgura|chasme|dretch|quasit|night/.test(id) ? ['255, 84, 52', 'blood', 'fire'] : /fire|magm|salamand|azer|efreet|phoenix/.test(id) ? ['255, 150, 70', 'steel', 'fire'] : /water|ice|marid|storm|tide/.test(id) ? ['130, 204, 255', 'ice', 'water'] : /earth|dao|xorn|stone|galeb/.test(id) ? ['226, 190, 130', 'gold', 'dust'] : /air|djinn|invisible|silph/.test(id) ? ['206, 230, 255', 'ice', 'snd'] : ['255, 222, 150', 'gold', 'rad']);
export const planarAlly = timed((w) => {
    const ids = called(w, 'deva'), [rgb, ramp, m] = worldOf(ids[0]), { F, lo, hi: g, me, view: v, k } = w, SKY = 60, PAY = [260, 900], { V, L, END } = herd(w, ids, { from: 760, dt: 940, ramp }), Q = L[0].Q, cx = Q.x, half = Math.max(70 * k, Q.Z.W * .62), foot = Q.y + Q.Z.H * .55, coins = Array.from({ length: 11 }, (_, i) => ({ T: PAY[0] + i * 44, x: (hash(i * 3) - .5) * me.w * .7, y: (hash(i * 5) - .5) * me.h * .5, r: (4.4 + 2 * hash(i)) * k, s: 5 + 7 * hash(i * 7) }));
    V.push(me, PAY[0], 620, (q, u) => ({ y: -4 * Math.abs(Math.sin(u / 40)) * (1 - q) * k, sy: .03 * Math.sin(u / 30) * (1 - q) }));
    V.show(SKY, END, (_, t) => {
        const a = hold(t, SKY, 620, END - 560, END - 60), s = .92 + .08 * Math.sin(t / 310);
        lo.save();
        lo.globalAlpha = a * s;
        lo.beginPath();
        lo.rect(v.l, v.t, v.w, v.h);
        lo.clip();
        for (const [z, al] of [[1.25, .34], [.8, .4], [.4, .5]]) {
            lo.save();
            lo.translate(cx, v.t - 40 * k);
            lo.scale(half * z, foot - v.t + 60 * k);
            F.light(lo, 0, 0, 1, al, rgb);
            lo.restore();
        }
        lo.restore();
        lo.save();
        lo.translate(cx, foot);
        lo.scale(1, .3);
        F.light(lo, 0, 0, half * 1.3, .5 * a, rgb);
        lo.restore();
        if (often(.7 * a))
            F.dot('s', cx + rnd(-.6, .6) * half, v.t + rnd(.05, .9) * (foot - v.t), rnd(-6, 6), rnd(8, 34), { ramp: [[.5, `rgb(${rgb})`], [1, `rgba(${rgb}, .2)`]], r: rnd(.5, 1.3), life: rnd(.5, 1), fall: 0 });
        if (t > 700 && t < 1500 && often(.4))
            F.puff(m, cx + rnd(-.5, .5) * half, rnd(v.t, foot), 0, 30, 4 * k, rnd(10, 20) * k, rnd(.4, .7), { a: .3 });
        for (const c of coins) {
            const q = part(t, c.T, c.T + 640);
            if (q <= 0 || q >= 1)
                continue;
            const e = inn(q, 1.7), x = mix(me.x + c.x, cx, both(q)) + Math.sin(q * 5 + c.s) * 14 * k * Math.sin(q * Math.PI), y = mix(me.y + c.y, v.t - 20, e), z = Math.cos(t / 1000 * c.s * 2.4 + c.s);
            g.save();
            g.translate(x, y);
            g.scale(1, Math.max(.16, Math.abs(z)));
            medal(g, 0, 0, c.r * (1 - .35 * q), 1 - inn(q, 5));
            g.restore();
        }
    });
    return V.play(END + 240);
});
export const druidGrove = timed((w) => {
    const { F, me, hi: g, view: v, k, f } = w, paint = sheet(w, GROVE, 210000), END = 3500, STEP = [1050, 1430, 1810, 2190], d = me.x > v.x ? -1 : 1, X = new Float32Array(20);
    const trees = [[.14, 20, 0], [.42, 30, 1], [.7, 17, 0], [.94, 26, 1]].map(([x, W, odd], i) => ({ x: x * v.w, W: W * Math.min(1.7, Math.sqrt(f)) * k, odd, c: i * 1.9, y: v.t + v.h * (.35 + .4 * hash(i * 3)) })), walk = (o, t) => STEP.reduce((q, T, i) => q + (i % 2 === o.odd ? d * 38 * k * both(part(t, T - 330, T)) : 0), 0);
    const leaves = (x, n) => { for (let i = n; i--;)
        F.dot('s', x + rnd(-60, 60) * k, v.t + rnd(0, .8) * v.h, rnd(-50, 30) * d, rnd(20, 80), { ramp: LEAF, r: rnd(1.2, 2.8) * k, life: rnd(.7, 1.4), fall: 30, drag: 1.6, len: .02 }); }, tick = beats(STEP, (i) => { for (const o of trees)
        if (i % 2 === o.odd) {
            const x = v.l + o.x + walk(o, STEP[i]);
            leaves(x, 9);
            dust(w, x, o.y, o.W * 1.2, 7);
        } });
    return { ms: END - 60, begin() { ready(GROVE); for (const p of [me, ...cards(w)]) {
            const hits = STEP.flatMap((T, i) => trees.filter((o) => i % 2 === o.odd).map((o) => { const x = v.l + o.x + walk(o, T), e = Math.hypot(p.x - x, (p.y - o.y) * .6); return { T: T + e * .25, f: Math.exp(-e / (120 * k)), s: Math.sign(p.x - x) || 1 }; })).filter((h) => h.f > .1);
            go(w, p, 300, END - 80, (t) => { const on = hold(t, 300, 900, END - 700, END - 120); let y = Math.sin(t / 420 + p.x * .02) * 1.6 * k * on, r = Math.sin(t / 530 + p.y * .03) * .5 * on; for (const h of hits) {
                const z = hump(t, h.T, h.T + 210) - .3 * hump(t, h.T + 200, h.T + 330);
                y -= 13 * k * h.f * z;
                r += h.s * 3 * h.f * z;
            } return { x: Math.sin(t / 610 + p.y * .02) * 1.8 * k * on, y, r }; }, 130);
        } }, step(t) {
            tick(t);
            trees.forEach((o, i) => X.set([o.x + walk(o, t), o.W, Math.sin(t / 700 + o.c) * 12 * k, 1], i * 4));
            const wind = .25 + .75 * Math.max(hump(t, 200, 1000), ...STEP.map((T) => .6 * hump(t, T - 200, T + 300)));
            if (!paint(g, t, { X, ON: both(part(t, 60, 900)) * (1 - both(part(t, END - 640, END - 90))), GUST: wind, C: [me.x - v.l, me.y - v.t] }))
                F.light(g, me.x, me.y, me.w, .3, '170, 230, 120');
            if (often(.35 * f) && t < END - 500)
                leaves(v.l + rnd(0, v.w), 1);
        } };
});
