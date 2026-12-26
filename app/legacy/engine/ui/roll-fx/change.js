// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/roll-fx/change.js
import { clamp, inn, mix, out, part, rnd } from '../live/kit.js';
import { arc, blade, crack, limb, shot, trace } from './draw.js';
import { aim4, flower } from './forms.js';
import { cut, fan, GLASS, hole, ICE, MATTER } from './matter.js';
const TAU = Math.PI * 2;
const mid = (l) => { let x = 0, y = 0, r = 0; for (const d of l) {
    x += d.x;
    y += d.y;
    r += d.r;
} return { x: x / l.length, y: y / l.length, r: r / l.length }; };
const knock = (S, p, a, k, go) => { var _a, _b; S.hop(p.x, p.y, 1.1 * k); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, .6 * k, Math.cos(a) * .4, -Math.sin(a) * .4); go({ a, k }); };
export function star(g, x, y, r, a) {
    const p = Array.from({ length: 10 }, (_, i) => { const b = a + (i / 10) * TAU - Math.PI / 2, q = i % 2 ? r * .44 : r; return [x + Math.cos(b) * q, y + Math.sin(b) * q]; });
    g.lineJoin = 'round';
    trace(g, p);
    g.closePath();
    g.strokeStyle = 'rgba(18, 13, 21, .6)';
    g.lineWidth = r * .2;
    g.stroke();
    const l = g.createLinearGradient(x - r, y - r, x + r, y + r);
    l.addColorStop(0, '#fff6d8');
    l.addColorStop(.5, '#f6dca3');
    l.addColorStop(1, '#cf9a48');
    g.fillStyle = l;
    g.fill();
    g.fillStyle = 'rgba(138, 90, 30, .42)';
    for (let i = 0; i < 10; i += 2) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(...p[i]);
        g.lineTo(...p[(i + 1) % 10]);
        g.closePath();
        g.fill();
    }
    trace(g, p);
    g.closePath();
    g.strokeStyle = 'rgba(255, 238, 194, .85)';
    g.lineWidth = Math.max(.8, r * .055);
    g.stroke();
}
function comet(g, tr, w, rgb) {
    if (tr.length < 3)
        return;
    const n = tr.length - 1, at = (q) => { const f = clamp(q) * n, i = Math.min(n - 1, Math.floor(f)), u = f - i; return ([mix(tr[i][0], tr[i + 1][0], u), mix(tr[i][1], tr[i + 1][1], u)]); };
    g.globalCompositeOperation = 'lighter';
    blade(g, at, 0, .99, w, `rgba(${rgb}, .3)`);
    blade(g, at, .25, .99, w * .6, `rgba(${rgb}, .55)`);
    blade(g, at, .5, .99, w * .3, 'rgba(255, 250, 232, .9)');
    g.globalCompositeOperation = 'source-over';
}
export const STRIKE = {
    star(S, r, go) {
        const t0 = r.star || { x: 30, y: r.at.y - 40 }, d = mid(r.dice), top = { x: Math.min(S.w - 26, d.x + 150), y: Math.max(26, d.y - 230) }, UP = 330, T = 540;
        const tr = [];
        S.run((t) => {
            if (t >= T)
                return false;
            let x, y, k;
            if (t < UP) {
                const q = t / UP, u = 1 - (1 - q) ** 2.1;
                k = q;
                x = (1 - u) ** 2 * t0.x + 2 * u * (1 - u) * (t0.x + 26) + u * u * top.x;
                y = (1 - u) ** 2 * t0.y + 2 * u * (1 - u) * (top.y - 60) + u * u * top.y;
            }
            else {
                const q = inn((t - UP) / (T - UP), 1.9), p = mid(r.dice);
                k = 1;
                x = mix(top.x, p.x + p.r * .5, q);
                y = mix(top.y, p.y - p.r * .6, q);
            }
            tr.push([x, y]);
            if (tr.length > 15)
                tr.shift();
            comet(S.hi, tr, 17, '255, 214, 130');
            if (Math.random() < .7)
                S.spark(x, y, rnd(-40, 40), rnd(-40, 40), 'gold', { life: rnd(.2, .5), fall: 90 });
            star(S.hi, x, y, 12 + 8 * Math.sin(Math.PI * Math.min(1, k * .7)), .16 + (t < UP ? (1 - t / UP) * 2.6 : 0));
            return undefined;
        });
        S.when(T, () => {
            const p = mid(r.dice), a = Math.atan2(230, -150), x = p.x + p.r * .5, y = p.y - p.r * .6;
            knock(S, p, a, 1.2, go);
            S.puff('rad', x, y, 0, 0, 12, 40, .16, { add: true });
            for (let i = 34; i--;) {
                const v = fan({ x: Math.cos(a), y: Math.sin(a) }, i < 20 ? 1.3 : 3, 110, 620);
                S.spark(x, y, v.x, v.y, 'gold', { life: rnd(.3, .85) });
            }
            for (let i = 9; i--;) {
                const v = fan({ x: Math.cos(a), y: Math.sin(a) }, 2.6, 80, 330);
                S.shard(x, y, v.x, v.y, rnd(2.4, 5), ['#fff0c4', '#c9923f', '#fff6d8']);
            }
        });
    },
    coin(S, r, go) {
        const d = mid(r.dice), T = 380;
        let gone = false, bx = 0, by = 0;
        S.run((t) => {
            const g = S.hi, face = Math.cos(t * .034);
            if (t < T) {
                const q = t / T, p = mid(r.dice);
                bx = mix(r.at.x, p.x, q);
                by = mix(r.at.y, p.y + p.r * .7, q) - Math.sin(Math.PI * q) * 110;
                coin(g, bx, by, 11 + 4 * Math.sin(Math.PI * q), face, t * .004);
                return undefined;
            }
            if (!gone) {
                gone = true;
                const a = Math.atan2(d.y - r.at.y, d.x - r.at.x);
                knock(S, mid(r.dice), a, 1, go);
                for (let i = 16; i--;) {
                    const v = fan({ x: -Math.cos(a), y: -Math.sin(a) }, 1.4, 80, 380);
                    S.spark(bx, by, v.x, v.y, 'gold', { life: rnd(.2, .5) });
                }
            }
            const u = t - T, q = u / 620;
            if (q > 1)
                return false;
            const h = Math.abs(Math.sin(Math.PI * Math.min(1, u / 300))) * 46 * (u < 300 ? 1 : 0) + (u > 300 && u < 430 ? Math.sin(Math.PI * (u - 300) / 130) * 10 : 0);
            g.globalAlpha = 1 - part(q, .82, 1);
            coin(g, bx + 74 * out(Math.min(1, u / 430)), by + 52 * out(Math.min(1, u / 430)) - h, 11, u < 430 ? Math.cos(u * .04) : .82, .3);
            g.globalAlpha = 1;
            return undefined;
        });
    },
    slam(S, r, go) {
        S.when(90, () => { var _a, _b; const p = mid(r.dice), x = p.x + 8, y = p.y + p.r * 2.1; for (let i = 5; i--;)
            S.hop(x + rnd(-70, 70), y + rnd(-50, 50), 1.2); (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.thud) === null || _b === void 0 ? void 0 : _b.call(_a, 1.4); crack(S, x, y, { n: 8, len: 64, ms: 760, w: 1.8 }); for (let i = 14; i--;) {
            const v = fan({ x: 0, y: -1 }, 3.1, 90, 330);
            S.puff('dust', x + v.x * .06, y + v.y * .06, v.x, v.y, 8, rnd(18, 34), rnd(.3, .6), { lo: true, a: .8 });
        } for (let i = 8; i--;)
            S.shard(x, y, rnd(-220, 220), rnd(-220, 160), rnd(2, 4.4), GLASS, { vz: rnd(260, 560) }); go({ a: -1.4, k: 1.1 }); });
    },
    rage(S, r, go) { const p = mid(r.dice); for (let i = 0; i < 3; i++)
        S.when(i * 26, () => cut(S, p.x + (i - 1) * 15, p.y + 8, .8, -1.15, { len: 130, ramp: 'blood', hot: '255, 70, 50', w: 9 })); S.when(90, () => knock(S, p, -1.15, 1.1, go)); },
    palm(S, r, go) { const p = mid(r.dice), a = Math.atan2(p.y - r.at.y, p.x - r.at.x); S.run((t, dt) => { if (t > 210)
        return false; const q = t / 210, x = mix(r.at.x, p.x, q), y = mix(r.at.y, p.y, q); for (let i = Math.ceil(420 * dt); i--;) {
        const s = rnd(-1, 1) * (26 + 26 * q);
        S.spark(x - Math.sin(a) * s, y + Math.cos(a) * s - Math.cos(s * .03) * 8, Math.cos(a) * rnd(260, 520), Math.sin(a) * rnd(260, 520), 'snd', { life: rnd(.08, .2), fall: 0, len: .03, lo: true });
    } return undefined; }); S.when(210, () => { knock(S, p, a, 1.1, go); for (let i = 10; i--;) {
        const v = fan({ x: Math.cos(a), y: Math.sin(a) }, .9, 160, 420);
        S.puff('dust', p.x, p.y, v.x, v.y, 8, 26, rnd(.25, .5), { lo: true, a: .7 });
    } }); },
    rewind(S, r, go) {
        const d = r.dice[0], im = shot(S, d, '150, 200, 255', .35), T = 520, n = 7;
        S.run((t) => { if (t > T + 160)
            return false; const g = S.hi, q = part(t, 0, T); if (im) {
            g.globalCompositeOperation = 'lighter';
            for (let i = 0; i < n; i++) {
                const u = clamp(both(q) * 1.25 - i * .06);
                if (u <= 0)
                    continue;
                const x = mix(d.x, r.at.x, u), y = mix(d.y, r.at.y, u) - Math.sin(Math.PI * u) * 70;
                g.globalAlpha = .55 * (1 - i / n) * (1 - part(t, T - 60, T + 160));
                g.save();
                g.translate(x, y);
                g.rotate(-u * 7);
                g.drawImage(im.c, -im.R, -im.R, im.R * 2, im.R * 2);
                g.restore();
            }
            g.globalAlpha = 1;
            g.globalCompositeOperation = 'source-over';
        } return undefined; });
        S.run((t, dt) => { if (t > T)
            return false; for (let i = Math.ceil(80 * dt); i--;) {
            const a = rnd(0, TAU), R = rnd(30, 80);
            const s = S.spark(d.x + Math.cos(a) * R, d.y + Math.sin(a) * R, Math.sin(a) * 220, -Math.cos(a) * 220, 'cold', { life: rnd(.2, .45), fall: 0, len: .03 });
            s.to = { x: d.x, y: d.y, k: 40 };
        } return undefined; });
        S.when(T, () => knock(S, d, Math.PI / 2, .7, go));
    },
    empower(S, r, go) {
        const m = r.m && MATTER[r.m] ? r.m : 'force', M = MATTER[m], T = 230;
        for (const d of r.dice) {
            const bend = rnd(-70, 70);
            S.run((t) => { if (t > T + 90)
                return false; const q0 = part(t, 60, T + 90), q1 = part(t, 0, T), pts = ([]); for (let i = 0; i <= 12; i++) {
                const u = mix(inn(q0, 1.3), inn(q1, 1.3), i / 12);
                pts.push([(1 - u) ** 2 * r.at.x + 2 * u * (1 - u) * ((r.at.x + d.x) / 2 + bend) + u * u * d.x, (1 - u) ** 2 * r.at.y + 2 * u * (1 - u) * (r.at.y - 60) + u * u * d.y]);
            } comet(S.hi, pts, 13, M.rgb); return undefined; });
            if (M.skin)
                S.run((t) => { var _a, _b, _c, _d, _e; if (t < T) {
                    (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.skin) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { a: (_c = M.skin) === null || _c === void 0 ? void 0 : _c.a, b: (_d = M.skin) === null || _d === void 0 ? void 0 : _d.b, p: (_e = M.skin) === null || _e === void 0 ? void 0 : _e.p, k: .9 * part(t, T - 90, T), g: part(t, T - 90, T) });
                    return undefined;
                } return false; });
        }
        S.when(T, () => { for (const d of r.dice)
            M.hit(S, d.x, d.y, .75, { x: 0, y: -1 }, d, true); knock(S, mid(r.dice), -Math.PI / 2, 1.1, go); });
    },
    guide(S, r, go) { const d = mid(r.dice), T = 380; S.run((t) => { if (t > T + 160)
        return false; const g = S.hi, q = out(part(t, 0, 260)), off = part(t, T, T + 160), pts = ([]); for (let i = 0; i <= 40 * q; i++) {
        const u = i / 40, w = part(u, .55, 1);
        if (u < .55) {
            const v = u / .55;
            pts.push([mix(r.at.x, d.x + d.r * 1.3, v) + Math.sin(v * 5) * 18, mix(r.at.y, d.y, v)]);
        }
        else
            pts.push([d.x + Math.cos(w * TAU) * d.r * 1.3, d.y + Math.sin(w * TAU) * d.r * 1.15]);
    } if (pts.length < 2)
        return undefined; g.globalAlpha = 1 - off; g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; trace(g, pts); g.strokeStyle = 'rgba(255, 214, 130, .3)'; g.lineWidth = 7; g.stroke(); g.strokeStyle = 'rgba(255, 240, 200, .95)'; g.lineWidth = 1.8; g.stroke(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; return undefined; }); S.when(T, () => { knock(S, d, Math.atan2(r.at.y - d.y, r.at.x - d.x) + .7, .9, go); for (let i = 18; i--;) {
        const a = rnd(0, TAU);
        S.spark(d.x + Math.cos(a) * d.r, d.y + Math.sin(a) * d.r, Math.cos(a) * rnd(60, 260), Math.sin(a) * rnd(60, 260), 'gold');
    } }); },
    pierce(S, r, go) { const d = mid(r.dice), a = Math.atan2(d.y - r.at.y, d.x - r.at.x), T = 90; S.run((t) => { if (t > 260)
        return false; const q = clamp(t / T), off = part(t, 120, 260), at = (u) => ([d.x + Math.cos(a) * (-460 * (1 - q) - 100 * (1 - u) + 40 * off), d.y + Math.sin(a) * (-460 * (1 - q) - 100 * (1 - u) + 40 * off)]); S.hi.globalAlpha = 1 - off; blade(S.hi, at, 0, 1, 8, '#fff6e2'); S.hi.globalAlpha = 1; return undefined; }); S.when(T, () => { hole(S, d.x, d.y, 3.4); for (let i = 18; i--;) {
        const v = fan({ x: Math.cos(a), y: Math.sin(a) }, 1, 120, 520);
        S.spark(d.x, d.y, v.x, v.y, 'steel');
    } knock(S, d, a, 1.1, go); }); },
    savage(S, r, go) { const d = mid(r.dice); cut(S, d.x, d.y, 1.3, -.5, { len: 210, w: 16 }); S.when(55, () => knock(S, d, -.5, 1.3, go)); },
    mind(S, r, go) { var _a, _b; const T = 420; for (const d of r.dice) {
        (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 34, dur: .8, turn: 1 });
        S.run((t, dt) => { if (t > T)
            return false; for (let i = Math.ceil(46 * dt); i--;) {
            const a = rnd(0, TAU), R = d.r * rnd(1.2, 2);
            const s = S.spark(d.x + Math.cos(a) * R, d.y + Math.sin(a) * R, -Math.sin(a) * 170, Math.cos(a) * 170, 'psy', { fall: -60, life: rnd(.2, .45), len: .02 });
            s.to = { x: d.x, y: d.y - 14, k: 30 };
        } return undefined; });
    } S.when(T, () => { for (const d of r.dice)
        MATTER.psy.hit(S, d.x, d.y, .8, { x: 0, y: 1 }, d, true); knock(S, mid(r.dice), 1.2, .8, go); }); },
    wobble(S, r, go) { var _a, _b; const d = r.dice[0]; (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 9, dur: .3, turn: .34, dx: 5 }); S.when(300, () => { var _a, _b; return (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 7, dur: .22, turn: -.3, dx: -4 }); }); clover(S, d); S.when(520, () => knock(S, d, -.6, .6, go)); },
    flick(S, r, go) { const d = mid(r.dice), a = Math.atan2(d.y - r.at.y, d.x - r.at.x); S.run((t) => { if (t > 150)
        return false; const q = clamp(t / 90), off = part(t, 90, 150); S.hi.globalAlpha = .8 * (1 - off); blade(S.hi, (u) => [d.x - Math.cos(a) * (d.r + 90 * (1 - u) + 150 * (1 - q)), d.y - Math.sin(a) * (d.r + 90 * (1 - u) + 150 * (1 - q))], 0, 1, 7, 'rgba(255, 246, 226, .8)'); S.hi.globalAlpha = 1; return undefined; }); S.when(90, () => { const x = d.x - Math.cos(a) * d.r, y = d.y - Math.sin(a) * d.r; knock(S, d, a, 1, go); for (let i = 12; i--;) {
        const v = fan({ x: Math.cos(a), y: Math.sin(a) }, 1.6, 80, 360);
        S.spark(x, y, v.x, v.y, 'steel', { life: rnd(.15, .4) });
    } }); },
    crown(S, r, go) { const d = mid(r.dice); S.run((t, dt) => { if (t > 240)
        return false; for (let i = Math.ceil(130 * dt); i--;) {
        const a = rnd(0, TAU), R = rnd(50, 110);
        const s = S.spark(d.x + Math.cos(a) * R, d.y + Math.sin(a) * R, 0, 0, 'gold', { life: .3, fall: 0, len: .04 });
        s.to = { x: d.x, y: d.y, k: 120 };
    } return undefined; }); S.when(240, () => { MATTER.rad.hit(S, d.x, d.y, .9, { x: 0, y: -1 }, null, true); knock(S, d, -Math.PI / 2, 1.2, go); }); },
};
const both = (q) => q * q * (3 - 2 * q);
function clover(S, d) { S.run((t) => { if (t > 760)
    return false; const k = out(part(t, 40, 240)) * (1 - inn(part(t, 560, 760))), g = S.lo; for (let i = 0; i < 4; i++) {
    const a = .5 + i * (TAU / 4), x = d.x + Math.cos(a) * d.r * 1.15 * k, y = d.y + Math.sin(a) * d.r * 1.15 * k, R = d.r * .62 * k;
    if (R < .5)
        continue;
    g.save();
    g.translate(x, y);
    g.rotate(a + Math.PI / 2);
    g.fillStyle = '#5f8f3c';
    g.beginPath();
    g.moveTo(0, R);
    g.bezierCurveTo(-R * 1.5, -R * .1, -R * .7, -R * 1.2, 0, -R * .45);
    g.bezierCurveTo(R * .7, -R * 1.2, R * 1.5, -R * .1, 0, R);
    g.fill();
    g.strokeStyle = '#b8dc86';
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(0, R * .8);
    g.lineTo(0, -R * .3);
    g.stroke();
    g.restore();
} return undefined; }); }
function coin(g, x, y, r, f, a) { g.save(); g.translate(x, y); g.rotate(a); const w = Math.max(.14, Math.abs(f)); g.fillStyle = '#8f6430'; g.beginPath(); g.ellipse(0, 1.6, r, r * w, 0, 0, 6.3); g.fill(); const l = g.createLinearGradient(-r, -r, r, r); l.addColorStop(0, '#fff3cc'); l.addColorStop(.5, '#edc474'); l.addColorStop(1, '#b57f35'); g.fillStyle = l; g.beginPath(); g.ellipse(0, 0, r, r * w, 0, 0, 6.3); g.fill(); g.strokeStyle = 'rgba(110, 70, 24, .7)'; g.lineWidth = 1.1; g.beginPath(); g.ellipse(0, 0, r * .72, r * .72 * w, 0, 0, 6.3); g.stroke(); g.restore(); }
export function strikeOf(why) {
    if (/^insp/.test(why))
        return 'star';
    if (/lucky-roll|lucky-foe|luxon|possibility|luck-blade|fortune/.test(why))
        return 'coin';
    if (/fanatical|orcish|danger/.test(why))
        return 'rage';
    if (/diamond-soul/.test(why))
        return 'palm';
    if (/indomitable|living-legend-save|master-duelist|unerring/.test(why))
        return 'slam';
    if (/chronal|time/.test(why))
        return 'rewind';
    if (/empowered|butcher|dmg\.reroll/.test(why))
        return 'empower';
    if (/seeking|guidance|draconic-presence/.test(why))
        return 'guide';
    if (/piercer/.test(why))
        return 'pierce';
    if (/savage/.test(why))
        return 'savage';
    if (/psi|telek/.test(why))
        return 'mind';
    if (/stroke-of-luck|living-legend-hit|magical-balance|jesters-mask|clockwork-armor/.test(why))
        return 'crown';
    if (/reroll1|halfling/.test(why))
        return 'wobble';
    return 'flick';
}
export function giftOf(of, neg) {
    if (/bless|guidance|resistance|guided-strike|war-god|favored-by|holy|sacred|talisman|heroism|boldness/.test(of) && !neg)
        return { ramp: 'rad', m: 'rad', way: 'light' };
    if (/bardic|inspiration|song|words|peerless-skill/.test(of))
        return { ramp: neg ? 'necro' : 'gold', way: 'string' };
    if (/flash-of-genius|tool|artisan|intuition|primer/.test(of))
        return { ramp: 'elec', m: 'elec', way: 'spark' };
    if (/bend-luck|chaos|chaotic/.test(of))
        return { ramp: 'psy', way: 'chaos' };
    if (/cosmic-omen|star|astro/.test(of))
        return { ramp: neg ? 'necro' : 'cold', way: 'stars' };
    if (/dark-one|supernatural/.test(of))
        return { ramp: 'fire', m: 'fire', way: 'hell' };
    if (/psi|knack|telep/.test(of))
        return { ramp: 'psy', m: 'psy', way: 'light' };
    if (/^man-|maneuver|precision|ambush/.test(of))
        return { ramp: 'steel', way: 'steel' };
    if (/bond|emboldening/.test(of))
        return { ramp: 'heal', m: 'heal', way: 'string' };
    if (neg || /bane|cutting|woe/.test(of))
        return { ramp: 'necro', m: 'necro', way: 'bite', neg: true };
    return { ramp: 'gold', way: 'light' };
}
export function join(S, d, to, f) {
    const T = 420, land = () => { var _a, _b; if (to.die.state === 'rest')
        (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, to.die, { h: f.neg ? 3 : 9, turn: f.neg ? .18 : 0 }); S.hop(to.x, to.y, .7); for (let i = 16; i--;) {
        const v = fan({ x: to.x - d.x, y: to.y - d.y }, f.neg ? 3.1 : 1.8, 60, 300);
        S.spark(to.x, to.y, v.x, v.y, f.ramp, { life: rnd(.2, .55), fall: f.neg ? 300 : 0 });
    } glow(S, to, f); };
    if (f.way === 'string') {
        S.run((t) => { if (t > T + 60)
            return false; const g = S.hi, on = out(part(t, 0, 110)), q0 = inn(part(t, T - 110, T + 60)); g.lineCap = 'round'; for (let j = -1; j < 2; j++) {
            const pts = ([]);
            for (let i = 0; i <= 26; i++) {
                const u = mix(q0, on, i / 26), s = Math.sin(Math.PI * u) * Math.sin(t * .09 + j * 2) * 9 * Math.exp(-t / 260) + j * 3;
                const L = Math.hypot(to.x - d.x, to.y - d.y) || 1;
                pts.push([mix(d.x, to.x, u) - ((to.y - d.y) / L) * s, mix(d.y, to.y, u) + ((to.x - d.x) / L) * s]);
            }
            trace(g, pts);
            g.strokeStyle = f.ramp === 'heal' ? 'rgba(255, 200, 170, .9)' : f.ramp === 'necro' ? 'rgba(190, 165, 215, .9)' : 'rgba(255, 224, 150, .9)';
            g.lineWidth = 1.3;
            g.stroke();
        } return undefined; });
        S.when(T, land);
        return;
    }
    if (f.way === 'spark' || f.way === 'chaos') {
        arc(S, () => [d.x, d.y, to.x, to.y], { ms: 260, w: 1.8, amp: .3, m: f.way === 'chaos' ? 'chaos' : 'elec', fork: 3 });
        S.when(90, land);
        return;
    }
    if (f.way === 'steel') {
        S.when(60, () => { cut(S, to.x, to.y, .7, Math.atan2(to.y - d.y, to.x - d.x), { len: 150, bend: .3 }); S.when(70, land); });
        return;
    }
    if (f.way === 'bite') {
        S.run((t) => { if (t > T + 200)
            return false; const g = S.hi, q = out(part(t, 0, 200)), off = part(t, T, T + 200); g.globalAlpha = 1 - off; for (let i = 0; i < 4; i++) {
            const a = (i / 4) * TAU + 1, pts = ([]);
            for (let j = 0; j <= 14 * q; j++) {
                const u = j / 14, x = mix(d.x, to.x + Math.cos(a) * to.r * .9, u), y = mix(d.y, to.y + Math.sin(a) * to.r * .9, u), b = Math.sin(Math.PI * u) * (i - 1.5) * 20 + Math.sin(u * 9 + t * .012) * 3;
                pts.push([x + b * .4, y + b]);
            }
            if (pts.length > 1)
                limb(g, pts, 5, ['#3b2b4d', '#b99fd6', '#170f20']);
        } g.globalAlpha = 1; return undefined; });
        S.when(200, land);
        return;
    }
    if (f.way === 'hell') {
        S.run((t, dt) => { if (t > 260)
            return false; const q = t / 260, x = mix(d.x, to.x, q), y = mix(d.y, to.y, q) - Math.sin(Math.PI * q) * 18; for (let i = Math.ceil(90 * dt); i--;)
            S.puff('fire', x + rnd(-5, 5), y + rnd(-5, 5), rnd(-20, 20), rnd(-50, 0), 6, 15, rnd(.2, .36), { add: true }); return undefined; });
        S.when(260, land);
        return;
    }
    for (let i = 0; i < 40; i++)
        S.when(i * 7, () => { const a = Math.atan2(to.y - d.y, to.x - d.x) + rnd(-1.3, 1.3), p = S.spark(d.x + Math.cos(a) * d.r * .6, d.y + Math.sin(a) * d.r * .6, Math.cos(a) * 280, Math.sin(a) * 280, f.ramp, { life: .6, fall: 0, drag: 5, len: f.way === 'stars' ? .008 : .032, r: rnd(.7, 1.9) }); p.to = { x: to.x, y: to.y, k: 90 }; S.run(() => { if (p.t >= p.life)
            return false; if (p.to) {
            p.to.x = to.x;
            p.to.y = to.y;
        } if (Math.hypot(p.x - to.x, p.y - to.y) < to.r * .6)
            p.t = p.life; return undefined; }); if (f.way === 'stars' && i % 6 === 0)
            S.run((t) => { if (p.t >= p.life || t > 500)
                return false; star(S.hi, p.x, p.y, 5, t * .01); return undefined; }); });
    S.when(300, land);
}
export function glow(S, d, f) {
    const M = MATTER[f.m || (f.ramp === 'gold' || f.ramp === 'steel' ? 'rad' : f.ramp === 'cold' ? 'cold' : f.ramp)] || MATTER.rad, sk = M.skin;
    if (!sk)
        return;
    S.run((t) => { var _a, _b, _c, _d; if (t > 460 || d.die.state === 'out') {
        (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.skin) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, null);
        return false;
    } const q = (1 - t / 460) * Math.min(1, t / 50); (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.skin) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, { a: sk.a, b: sk.b, p: 5, k: .55 * q, g: .55 * q }); return undefined; });
}
export function chaos(S, dice, { split = false } = {}) {
    const hue = (t, i) => [0, 1, 2].map((c) => .5 + .5 * Math.sin(t * .012 + c * 2.1 + i * 1.7)), kinds = ['fire', 'elec', 'psy', 'acid', 'force', 'psy'];
    let cool = 0, torn = !split, next = 0;
    S.run((t, dt) => {
        var _a, _b;
        let fly = false;
        dice.forEach((d, i) => {
            var _a, _b, _c, _d;
            const h = hue(t, i), q = clamp(1 - cool / 620);
            if (d.die.state === 'fly' || d.die.state === 'wait')
                fly = true;
            if (q > 0 && d.die.state !== 'move')
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.skin) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { a: h.map((v) => v * .28), b: h.map((v) => .2 + v * 1.15), p: 4, k: .9 * Math.min(1, q * 1.5), g: q });
            else
                (_d = (_c = S.tray) === null || _c === void 0 ? void 0 : _c.skin) === null || _d === void 0 ? void 0 : _d.call(_c, d.die, null);
            if (!d.hits && fly && Math.random() < 34 * dt) {
                const m = kinds[(Math.random() * 6) | 0], a = rnd(0, TAU);
                S.puff(m, d.x + Math.cos(a) * d.r * .8, d.y + Math.sin(a) * d.r * .8, d.vx * .2, d.vy * .2, d.r * .4, d.r * .9, rnd(.2, .36), { add: true, lo: true, a: .85 });
            }
        });
        if (split && !torn && dice.length > 1) {
            const [a, b] = dice, L = Math.hypot(a.x - b.x, a.y - b.y);
            if (L > 6 && t > 60) {
                if (t > next) {
                    next = t + 46;
                    arc(S, () => [a.x, a.y, b.x, b.y], { ms: 80, w: 1.5, amp: .42, m: 'chaos', fork: 2 });
                }
                if (L > a.r * 3) {
                    torn = true;
                    const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
                    for (let i = 26; i--;) {
                        const v = rnd(0, TAU);
                        S.spark(x, y, Math.cos(v) * rnd(80, 420), Math.sin(v) * rnd(80, 420), kinds[i % 6], { life: rnd(.2, .5), fall: 0 });
                    }
                    for (const m of ['psy', 'elec'])
                        S.puff(m, x, y, 0, 0, 10, 34, .2, { add: true });
                }
            }
        }
        if (!fly)
            cool += dt * 1000;
        if (cool > 640) {
            for (const d of dice)
                (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.skin) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, null);
            return false;
        }
        return undefined;
    });
    return { hit: (x, y, k) => { for (const m of [kinds[(Math.random() * 6) | 0], kinds[(Math.random() * 6) | 0]])
            MATTER[m].hit(S, x, y, k * .62, { x: 0, y: -1 }, null, true); } };
}
export const CHANGE = {
    thrown(S, { e, dice, keys }) {
        const n = (e.dice || []).length, own = dice.slice(0, n), has = (r) => keys.some((k) => r.test(k));
        const out = {};
        if (has(/tides-of-chaos/)) {
            const c = chaos(S, own, { split: n > 1 });
            out.hit = (x, y, k, d, first) => { if (first && own.includes(d))
                c.hit(x, y, k); };
        }
        else if (has(/steady-aim|true-strike|vow-of-enmity|guided|ambush-master|precise|zephyr|fighting-spirit/))
            for (const d of own)
                S.run(aim4(S, d));
        else if (has(/reckless|rage/))
            out.hit = (x, y, k, d, first) => { if (first && own.includes(d))
                MATTER.blunt.hit(S, x, y, .8 * k, { x: 0, y: -1 }, d, true); };
        else if (has(/shadow-step|invis/))
            out.hit = (x, y, k, d, first) => { if (first)
                MATTER.necro.hit(S, x, y, .7 * k, { x: 0, y: -1 }, d, true); };
        if (e.fate || has(/portent/))
            strings(S, own[0]);
        return out;
    },
    redo(S, r, go) { STRIKE[strikeOf(r.why)](S, r, go); return true; },
};
export function strings(S, d) {
    let done = 0;
    const th = Array.from({ length: 5 }, (_, i) => ({ a: (i / 5) * TAU + rnd(-.2, .2), x: rnd(-60, 60) }));
    S.run((t, dt) => {
        var _a, _b;
        if (d.die.state === 'rest')
            done += dt * 1000;
        if (done > 420 || t > 4000)
            return false;
        const g = S.hi, on = part(t, 90, 260), off = part(done, 160, 420);
        g.lineCap = 'round';
        for (const h of th) {
            const ex = d.x + Math.cos(h.a + t * .002) * d.r * .8, ey = d.y + Math.sin(h.a + t * .002) * d.r * .8, x0 = d.x + h.x, y0 = -10;
            const q = on * (1 - off);
            g.globalAlpha = .9 * (1 - off);
            trace(g, Array.from({ length: 14 }, (_, i) => { const u = i / 13 * on; return ([mix(x0, ex, u) + Math.sin(u * 7 + t * .01 + h.a) * 5 * (1 - u) * (1 + done * .01), mix(y0, ey, u)]); }));
            g.strokeStyle = `rgba(190, 214, 255, ${.28 * q})`;
            g.lineWidth = 5;
            g.stroke();
            g.strokeStyle = `rgba(240, 247, 255, ${.95 * q})`;
            g.lineWidth = 1.1;
            g.stroke();
        }
        g.globalAlpha = 1;
        if (done > 0 && done - dt * 1000 <= 0) {
            (_b = (_a = S.tray) === null || _a === void 0 ? void 0 : _a.bump) === null || _b === void 0 ? void 0 : _b.call(_a, d.die, { h: 5, turn: .2 });
            for (let i = 20; i--;) {
                const a = rnd(0, TAU);
                S.spark(d.x + Math.cos(a) * d.r, d.y + Math.sin(a) * d.r, Math.cos(a) * rnd(40, 200), Math.sin(a) * rnd(40, 200), 'cold', { fall: 0, life: rnd(.3, .6) });
            }
        }
        return undefined;
    });
}
void flower;
void ICE;
