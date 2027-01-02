// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/pals.js
import { stage, part, mix, inn, out, both, rnd, RAMP, shove, press, warm, seen, hpLook, playing } from './kit.js';
import { shot } from './shot.js';
import { shards, sand } from './bits.js';
import { hurt, heal } from './body.js';
import { woundType } from './wounds.js';
import { PLAY as HELD, condOn, sleep } from './states.js';
import { PLAY as FREED, condOff, wake } from './free.js';
import { glyph, list } from './summon.js';
const across = (S, pane) => { const p = pane.closest('[data-wide]') ? S.at(pane) : { l: 0, w: S.w }; return (k) => p.l + p.w * k; };
const by = (s) => new Map(list(s).map((x) => [x.uid, x]));
function shown({ a, b, app }) {
    var _a;
    if (a.tab !== 'summon' || b.tab !== 'summon')
        return '';
    const l = list(a), on = (seen(app, '.sm2-one.is-on'));
    if (on)
        return on.dataset.uid || '';
    if (l.length === 1)
        return l[0].uid;
    const v = (_a = seen(app, '.vit-hp .hp-bar b')) === null || _a === void 0 ? void 0 : _a.textContent, hit = l.filter((x) => { var _a; return String((_a = x.hp) === null || _a === void 0 ? void 0 : _a.cur) === v; });
    return hit.length === 1 ? hit[0].uid : '';
}
const cell = (app, uid) => seen(app, `.sm2-one[data-uid="${uid}"]`);
const body = (up) => ({
    id: up ? 'pals.heal' : 'pals.hurt', more: true,
    when: (n) => {
        const now = by(n.b), x = list(n.a).find((s) => { const y = now.get(s.uid); return y && y.hp && s.hp && y.hp.cur > 0 && (up ? y.hp.cur > s.hp.cur : y.hp.cur < s.hp.cur); });
        if (!x)
            return null;
        const me = shown(n) === x.uid;
        return me || n.b.tab === 'summon' && cell(n.app, x.uid) ? { uid: x.uid, me, type: up ? '' : woundType(n.cmds, 'summon.hurt'), k: Math.abs(x.hp.cur - now.get(x.uid).hp.cur) / Math.max(1, x.hp.max || 0, x.hp.cur, now.get(x.uid).hp.cur) } : null;
    },
    pre: ({ app }, { uid }) => { const c = cell(app, uid); return { hp: hpLook(app), c: c && c.innerHTML }; },
    post: (n, d, was) => {
        const c = cell(n.app, d.uid);
        if (d.me) {
            const act = (up ? heal : hurt).post(n, d, was.hp), fresh = (c === null || c === void 0 ? void 0 : c.innerHTML) || '';
            if (!act || !c || !was.c)
                return act;
            c.innerHTML = was.c;
            const put = () => { if (c.innerHTML !== fresh)
                c.innerHTML = fresh; };
            return { drop: () => { var _a; (_a = act.drop) === null || _a === void 0 ? void 0 : _a.call(act); put(); }, go: () => { act.go(); const S = (playing()); S === null || S === void 0 ? void 0 : S.when(up ? 420 : 70, () => { put(); if (S)
                    press(S, c, .4); }); S === null || S === void 0 ? void 0 : S.back(put); } };
        }
        if (!c || !was.c)
            return null;
        const now = c.innerHTML, drop = () => { c.innerHTML = now; };
        c.innerHTML = was.c;
        return { drop, go: () => {
                const S = stage(n.app, { end: drop }), p = S.at(c);
                if (up) {
                    S.when(180, () => { drop(); warm(S, c); });
                    S.move(c, [{ transform: 'none' }, { transform: 'scale(.95)', offset: .25 }, { transform: 'scale(1.07)', offset: .5 }, { transform: 'none' }], { duration: 480, easing: 'ease-in-out' });
                    S.run((t) => { S.light(p.x, p.y, 80, .4 * Math.sin(part(t, 40, 560) * Math.PI), '255, 196, 176'); if (t < 420 && Math.random() < .6)
                        S.crumb(p.l + rnd(6, p.w - 6), p.t + p.h - 8, rnd(-14, 14), rnd(-90, -40), { ramp: RAMP.heal, fall: -60, r: rnd(.7, 1.9), life: rnd(.35, .7), len: 0 }); return t < 640; });
                }
                else {
                    drop();
                    S.move(c, [{ transform: 'none' }, { transform: 'translate(-9px, 3px) rotate(-3deg)', offset: .18 }, { transform: 'translate(5px, -1px) rotate(1.6deg)', offset: .45 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
                    shove(S, { x: p.x, y: p.y }, { push: 7, far: 100, skip: (x) => x === c });
                    for (let i = 0; i < 26; i++)
                        S.crumb(p.l + p.w * rnd(.3, 1), p.t + p.h - 9, rnd(-90, 170), rnd(-230, -20), { ramp: RAMP.blood, r: rnd(.6, 1.9) });
                    S.run((t) => t < 420);
                }
            } };
    },
});
export const palHurt = body(false), palHeal = body(true);
export const palDown = {
    id: 'pals.down',
    when: (n) => { const now = by(n.b), l = list(n.a), x = l.find((s) => !now.has(s.uid)); return x && now.size && n.b.tab === 'summon' && n.cmds.some((c) => c.t === 'summon.hurt') && (shown(n) === x.uid || cell(n.app, x.uid)) ? { uid: x.uid, me: shown(n) === x.uid, s: x } : null; },
    pre: ({ app }, { uid }) => {
        const o = app.getBoundingClientRect(), at = (n) => { if (!n)
            return null; const r = n.getBoundingClientRect(); return { l: r.left - o.left, t: r.top - o.top, w: r.width, h: r.height, x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 }; };
        const c = cell(app, uid), f = seen(app, '.sm2-face'), h = seen(app, '.vit-hp');
        return { c: c && { p: at(c), pic: shot(c) }, f: f && { p: at(f), pic: shot(f) }, hp: hpLook(app), bar: at((h === null || h === void 0 ? void 0 : h.querySelector('.hp-bar')) || null), all: Object.fromEntries(([...app.querySelectorAll('.sm2-one')]).filter((x) => x.getClientRects().length).map((x) => [x.dataset.uid, at(x)])) };
    },
    post: ({ app, rules }, { me, s }, was) => {
        const face = seen(app, '.sm2-face');
        if (me && face)
            face.style.opacity = '0';
        const drop = () => { if (face)
            face.style.opacity = ''; };
        return { drop, go: () => {
                var _a, _b, _c;
                const S = stage(app, { end: drop }), g = S.g, FALL = me ? 430 : 60, CELL = 60, NEXT = FALL + 260, IN = NEXT + 330, draw = glyph(rules, s), next = face && S.at(face), old = (_a = was.f) === null || _a === void 0 ? void 0 : _a.p, bits = ((_b = was.c) === null || _b === void 0 ? void 0 : _b.pic) && shards(g, was.c.pic.canvas, was.c.p, { at: CELL, nx: 5, ny: 2, v: 90, up: 70, life: 800, edge: 'rgba(255, 250, 240, .28)' });
                for (const c of ([...app.querySelectorAll('.sm2-one')])) {
                    const a = was.all[c.dataset.uid || ''];
                    if (!a || !c.getClientRects().length)
                        continue;
                    const z = S.at(c);
                    if (Math.abs(a.x - z.x) + Math.abs(a.y - z.y) > 2)
                        S.move(c, [{ transform: `translate(${a.l - z.l}px, ${a.t - z.t}px)` }, { transform: `translate(${a.l - z.l}px, ${a.t - z.t}px)`, offset: .45 }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.4, 0, .2, 1)' });
                }
                const cv = document.createElement('canvas'), k = S.k;
                let dust = (null), hit = false, set = false;
                if (me && old) {
                    const R = old.w * 1.3;
                    cv.width = cv.height = R * k;
                    const q = (cv.getContext('2d'));
                    q.scale(k, k);
                    draw(q, R / 2, R / 2, old.w, 1.45);
                    dust = sand(g, cv, { l: old.x - R / 2 + 10, t: old.y - R / 2 + 10, w: R, h: R }, { at: FALL + 70, ms: 300, cell: 4, wind: { x: 60, y: -50 }, fall: 120, life: 560 });
                }
                const f0 = was.all[((_c = (seen(app, '.sm2-one.is-on'))) === null || _c === void 0 ? void 0 : _c.dataset.uid) || ''] || (old ? { x: old.x + 150, y: old.y + 130 } : { x: 0, y: 0 });
                const mate = me && next ? glyph(rules, s) : null;
                const pic = seen(app, '.ch-pic');
                S.run((t) => {
                    const a = bits ? bits(t) : false;
                    let b = false;
                    if (me && old && dust) {
                        if (t < FALL + 70) {
                            const w = Math.sin(part(t, 0, 240) * Math.PI * 2) * .16, f = inn(part(t, 220, FALL), 2.2), hop = t > FALL ? Math.sin(part(t, FALL, FALL + 70) * Math.PI) * 3 : 0;
                            draw(g, old.x + 10 * f, old.y + 10 * f - hop, old.w, w + 1.45 * f);
                        }
                        else
                            b = dust(t);
                        if (t >= FALL && !hit) {
                            hit = true;
                            press(S, pic, .5);
                            shove(S, old, { push: 9, far: 140 });
                            for (let i = 0; i < 18; i++)
                                S.crumb(old.x + rnd(-34, 40), old.y + old.w * .4, rnd(-110, 110), rnd(-90, -10), { ramp: RAMP.paper, fall: 300, r: rnd(.6, 1.9), len: .003, life: rnd(.35, .6) });
                        }
                        if (t >= NEXT && t < IN && mate && next) {
                            const q = part(t, NEXT, IN), hops = Math.abs(Math.sin(q * Math.PI * 2));
                            mate(g, mix(f0.x, next.x, both(q)), mix(f0.y, next.y, both(q)) - 20 * hops, mix(30, next.w, both(q)), (q < 1 ? -.14 : 0) * hops, 1 + .1 * (1 - hops), 1 - .1 * (1 - hops));
                        }
                        if (t >= IN && !set) {
                            set = true;
                            drop();
                            S.move(face, [{ transform: 'scale(1.1, .84) translateY(6px)' }, { transform: 'scale(.97, 1.05)', offset: .5 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
                        }
                    }
                    return a || b || t < (me ? IN + 280 : 700);
                });
            } };
    },
};
const flag = ({ a, b, app }, k, on) => { const now = by(b), x = list(a).find((s) => now.has(s.uid) && !!s[k] !== on && !!now.get(s.uid)[k] === on); return x && b.tab === 'summon' && seen(app, '.sm2-face') ? { s: x } : null; };
export const rideOn = {
    id: 'pals.ride',
    when: (n) => flag(n, 'ride', true),
    post: ({ app }) => ({ go: () => {
            const S = stage(app), pane = (app.querySelector('.sheet-pane')), face = seen(app, '.sm2-face'), SIT = 260, REAR = 760, RUN = 1010, BEAT = 235, N = 3, END = RUN + BEAT * N;
            const X = across(S, pane);
            const kf = [{ transform: 'none', offset: 0 }, { transform: 'translateY(-26px)', offset: 130 / END, easing: 'ease-in' }, { transform: 'translateY(13px) scale(1.01, .985)', offset: SIT / END }, { transform: 'translateY(4px)', offset: 390 / END, easing: 'ease-in-out' }, { transform: 'translate(0, -20px) rotate(-5.5deg)', offset: 620 / END, easing: 'ease-in' }, { transform: 'translateY(9px) rotate(1.2deg)', offset: REAR / END }];
            for (let i = 0; i < N; i++) {
                const t = RUN + i * BEAT, k = 1 - i * .28;
                kf.push({ transform: `translateY(${-17 * k}px) rotate(${-1.5 * k}deg)`, offset: (t - BEAT * .5) / END, easing: 'ease-in' }, { transform: `translateY(${8 * k}px) rotate(${1.3 * k}deg)`, offset: t / END, easing: 'ease-out' });
            }
            kf.push({ transform: 'none', offset: 1 });
            pane.style.transformOrigin = '50% 88%';
            S.back(() => { pane.style.transformOrigin = ''; });
            S.move(pane, kf, { duration: END });
            S.move(face, [{ transform: 'none' }, { transform: 'none', offset: .13 }, { transform: 'translateY(8px) scale(1.08, .86)', offset: SIT / END }, { transform: 'none', offset: .28 }, { transform: 'translate(-3px, -9px) rotate(-24deg)', offset: 620 / END }, { transform: 'translateY(4px) rotate(8deg)', offset: REAR / END }, { transform: 'translateY(-6px) rotate(-8deg)', offset: .58 }, { transform: 'translateY(3px) rotate(6deg)', offset: RUN / END }, { transform: 'translateY(-4px) rotate(-6deg)', offset: .74 }, { transform: 'translateY(2px) rotate(4deg)', offset: .84 }, { transform: 'none' }], { duration: END });
            const bar = seen(app, '.sm2-foot'), y0 = bar ? S.at(bar).t + 40 : S.h * .88;
            const hoof = (x, k) => { for (let i = 0; i < 24 * k; i++)
                S.crumb(x + rnd(-26, 26), y0 + rnd(-6, 8), rnd(-210, 40), rnd(-330, -60) * k, { ramp: i % 3 ? [[.5, '#a88a66'], [1, '#5a4636']] : RAMP.paper, fall: 1000, r: rnd(.8, 2.8) * k, len: .003, life: rnd(.35, .75) }); };
            S.when(REAR, () => { hoof(X(.34), 1.2); hoof(X(.5), 1.2); shove(S, { x: X(.42), y: y0 }, { push: 15, far: 260 }); });
            for (let i = 0; i < N; i++)
                S.when(RUN + i * BEAT, () => { const k = 1 - i * .25; hoof(X(.36 + (i % 2) * .22), k); });
            S.run((t) => t < END + 200);
        } }),
};
export const rideOff = {
    id: 'pals.off',
    when: (n) => flag(n, 'ride', false),
    post: ({ app }) => ({ go: () => {
            const S = stage(app), pane = (app.querySelector('.sheet-pane')), face = seen(app, '.sm2-face'), LAND = 560, END = 940, bar = seen(app, '.sm2-foot'), y0 = bar ? S.at(bar).t + 40 : S.h * .88;
            const X = across(S, pane);
            pane.style.transformOrigin = '12% 100%';
            S.back(() => { pane.style.transformOrigin = ''; });
            S.move(pane, [{ transform: 'none' }, { transform: 'translateY(-14px) rotate(1.4deg)', offset: 180 / END, easing: 'ease-in-out' }, { transform: 'translate(-8px, -14px) rotate(-3.2deg)', offset: 400 / END, easing: 'ease-in' }, { transform: 'translate(-3px, 12px) scale(1.01, .98)', offset: LAND / END, easing: 'ease-out' }, { transform: 'translateY(-4px)', offset: 720 / END }, { transform: 'none' }], { duration: END });
            S.move(face, [{ transform: 'none' }, { transform: 'none', offset: .5 }, { transform: 'translateY(-6px) scale(.97, 1.07)', offset: .6 }, { transform: 'rotate(-7deg)', offset: .7 }, { transform: 'rotate(6deg)', offset: .79 }, { transform: 'rotate(-3deg)', offset: .88 }, { transform: 'none' }], { duration: END + 160 });
            S.when(LAND, () => { shove(S, { x: X(.3), y: y0 }, { push: 13, far: 240 }); for (let i = 0; i < 46; i++) {
                const s = i % 2 ? 1 : -1;
                S.crumb(X(.32) + s * rnd(0, 60), y0 + rnd(-4, 8), s * rnd(30, 260), rnd(-190, -30), { ramp: i % 3 ? [[.5, '#a88a66'], [1, '#5a4636']] : RAMP.paper, fall: 700, r: rnd(.7, 2.5), len: .003, life: rnd(.35, .7) });
            } });
            S.run((t) => t < END + 180);
        } }),
};
function rift(g, x, y, h, open, seed) {
    if (open <= .01)
        return;
    const w = 24 * open, n = seed.length, H = h * (.5 + .5 * open);
    g.save();
    g.translate(x, y);
    g.rotate(.16);
    g.beginPath();
    for (let i = 0; i <= n; i++) {
        const f = i / n;
        g.lineTo(-w * Math.sin(f * Math.PI) * (seed[i % n] * .5 + .75), -H / 2 + f * H);
    }
    for (let i = n; i >= 0; i--) {
        const f = i / n;
        g.lineTo(w * Math.sin(f * Math.PI) * (seed[(i + 3) % n] * .5 + .75), -H / 2 + f * H);
    }
    g.closePath();
    const c = g.createRadialGradient(0, 0, 2, 0, 0, H / 2);
    c.addColorStop(0, '#6b57b8');
    c.addColorStop(.5, '#3a2f78');
    c.addColorStop(1, '#1d1840');
    g.fillStyle = c;
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = '#e8e2ff';
    for (let i = 0; i < n; i++) {
        g.beginPath();
        g.arc((seed[i] - .5) * w * 1.7, (i / n - .5) * H * .84, .6 + seed[(i + 5) % n], 0, 6.29);
        g.fill();
    }
    g.restore();
    g.lineJoin = 'round';
    for (const [lw, col] of ([[7, 'rgba(180, 160, 255, .2)'], [1.8, '#e6dcff']])) {
        g.lineWidth = lw;
        g.strokeStyle = col;
        g.stroke();
    }
    g.restore();
}
const hide = (on) => ({
    id: on ? 'pals.away' : 'pals.back',
    when: (n) => flag(n, 'away', on),
    post: ({ app, rules }, { s }) => {
        const face = seen(app, '.sm2-face');
        if (!face)
            return null;
        face.style.opacity = '0';
        const drop = () => { face.style.opacity = ''; };
        return { drop, go: () => {
                const S = stage(app, { end: drop }), g = S.g, c = S.at(face), draw = glyph(rules, s), seed = Array.from({ length: 11 }, () => rnd(0, 1)), gate = { x: S.w * .72, y: Math.min(S.h * .42, 330) };
                const OPEN = on ? 330 : 40, FLY0 = on ? 170 : 260, FLY1 = FLY0 + 760, SHUT = on ? FLY1 + 20 : 560, END = Math.max(FLY1, SHUT + 200) + (on ? 160 : 60);
                const way = (q) => { const a = q * Math.PI, bx = mix(c.x, gate.x, both(q)), by0 = mix(c.y, gate.y, q); return { x: bx - Math.sin(a * 2) * 46, y: by0 + Math.sin(a) * 96 * (1 - q) + 0 }; };
                let done = false, shut = false;
                if (on)
                    S.move(seen(app, '.ch-pic'), [{ transform: 'none' }, { transform: 'translateY(4px)', offset: .5 }, { transform: 'translateY(-3px)', offset: .75 }, { transform: 'none' }], { duration: 340 });
                S.run((t) => {
                    const o = out(part(t, OPEN, OPEN + 240), 2) * (1 - inn(part(t, SHUT, SHUT + 170), 2));
                    S.light(gate.x, gate.y, 120 * o, .35 * o, '180, 160, 255');
                    rift(g, gate.x, gate.y, 116, o, seed);
                    const q0 = part(t, FLY0, FLY1), q = on ? inn(q0, 1.25) : 1 - out(q0, 1.35);
                    if (on ? q0 < 1 : t > FLY0 && q0 < 1) {
                        const z = way(q), v = way(Math.min(1, q + .02)), flap = Math.sin(t / 34), w = mix(c.w, 26, inn(q, 1.6)), crouch = on ? Math.sin(part(t, 0, FLY0) * Math.PI) : 0, air = Math.min(1, q * 8);
                        g.save();
                        g.globalAlpha = 1 - part(q, .93, 1);
                        draw(g, z.x, z.y + 7 * crouch + flap * 4 * air, w, Math.max(-.5, Math.min(.5, (v.x - z.x) * .05)) * air, (1 + .1 * crouch) * (1 + .1 * flap * air), (1 - .14 * crouch) * (1 - .13 * flap * air));
                        g.restore();
                        if (air > .5 && Math.random() < .28)
                            S.crumb(z.x + rnd(-14, 14), z.y + 8, rnd(-30, 30), rnd(-10, 50), { ramp: RAMP.paper, fall: 120, r: rnd(.6, 1.6), len: .004, life: rnd(.4, .8) });
                    }
                    if (!on && q0 >= 1 && !done) {
                        done = true;
                        drop();
                        S.move(face, [{ transform: 'scale(1.1, .84) translateY(6px)' }, { transform: 'scale(.97, 1.05)', offset: .5 }, { transform: 'none' }], { duration: 280, easing: 'ease-out' });
                        shove(S, c, { push: 6, far: 110 });
                    }
                    if (t >= SHUT + 150 && !shut) {
                        shut = true;
                        for (let i = 0; i < 24; i++) {
                            const y = rnd(-54, 54);
                            S.crumb(gate.x - y * .16, gate.y + y, rnd(-130, 130), rnd(-70, 70), { ramp: [[.4, '#f4efff'], [1, '#9a86e6']], fall: 120, r: rnd(.4, 1.3), life: rnd(.25, .5) });
                        }
                        shove(S, gate, { push: 7, far: 130 });
                        if (on) {
                            drop();
                            S.move(face, [{ opacity: 0 }, {}], { duration: 260 });
                        }
                    }
                    return t < END;
                });
            } };
    },
});
export const awayOn = hide(true), awayOff = hide(false);
const palCond = (on) => {
    const diff = (n) => {
        const uid = shown(n), s = by(n.a).get(uid), z = by(n.b).get(uid);
        if (!s || !z)
            return [];
        const [few, many] = on ? [s, z] : [z, s];
        return (many.cond || []).filter((x) => !(few.cond || []).includes(x));
    };
    const plain = on ? condOn : condOff, deep = on ? sleep : wake, PLAY = (on ? HELD : FREED);
    return [
        { ...deep, id: on ? 'pals.sleep' : 'pals.wake', when: (n) => diff(n).includes('unconscious') },
        { ...plain, id: on ? 'pals.cond' : 'pals.free', when: (n) => { const l = diff(n), id = l.find((x) => PLAY[x]); return id && !l.includes('unconscious') ? { id } : null; } },
    ];
};
export const [palSleep, palCondOn] = palCond(true), [palWake, palCondOff] = palCond(false);
