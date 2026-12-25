// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/potion.js
import { stage, part, mix, inn, out, both, rnd, RAMP, shove, press, warm, seen, tiles, oldParts, holdParts } from './kit.js';
import { gem } from './magic.js';
import { flask } from '../tabs/elixir.js';
import { OWN, arc, barOf, spot, trace, used } from './pen.js';
const DRUNK = /^elixir-(swiftness|resilience|boldness|flight|transformation)$/, BREW = 'experimental-elixir-slot';
const GLASS = new Path2D('M12.500 5h7v7.500l7.700 16.400c1.500 3-.6 6.600-4.200 6.600H9c-3.600 0-5.700-3.600-4.200-6.600l7.700-16.400z');
const onShelf = (app, id) => { var _a; const n = ((_a = barOf(app, '.ow-flask')) === null || _a === void 0 ? void 0 : _a.querySelector(`.ow-flask[data-k="${id}"]`)) || null; return (n === null || n === void 0 ? void 0 : n.getClientRects().length) ? { n, r: n.getBoundingClientRect() } : null; };
const shelfAt = (S, r) => { const o = S.app.getBoundingClientRect(), b = spot(S, seen(S.app, '.ps-bar'), S.w * .8, S.h * .6); return r ? { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2, w: r.width } : { x: b.l + b.w - 40, y: b.y, w: 22 }; };
const party = (S) => { const n = seen(S.app, '.tab[data-tab="party"] .tab-ic') || seen(S.app, '.tab[data-tab="party"]'); return { n, ...spot(S, n, S.w - 50, S.h - 40) }; };
function vial(S, id) {
    var _a;
    const pen = trace(flask(id, 'is-big'), S.layer), g = S.g, col = ((_a = pen.parts.find((p) => p.c === 'w')) === null || _a === void 0 ? void 0 : _a.fill) || '#fff';
    return { col, rgb: (col.match(/[\d.]+/g) || ['255', '255', '255']).slice(0, 3).join(', '),
        neck: (x, y, w, a) => ({ x: x + Math.sin(a) * w * .56, y: y - Math.cos(a) * w * .56 }),
        draw(x, y, w, a, lvl, cork, ink = col, boil = 0) {
            const k = w / 32;
            if (k < .05)
                return;
            if (lvl > .01) {
                g.save();
                const T = g.getTransform();
                g.translate(x, y);
                g.rotate(a);
                g.scale(k, k);
                g.translate(-16, -20);
                g.clip(GLASS);
                g.setTransform(T);
                const cx = x - Math.sin(a) * k * 7, cy = y + Math.cos(a) * k * 7, half = k * mix(9.500, 13, Math.abs(Math.sin(a))), top = cy + half - half * 2 * lvl * .92;
                g.fillStyle = ink;
                g.beginPath();
                g.moveTo(x - w * 1.5, y + w * 1.6);
                for (let i = 0; i <= 12; i++) {
                    const u = i / 12;
                    g.lineTo(cx - w * 1.1 + w * 2.2 * u, top + Math.sin(u * 9 + S.now / 70) * k * (.35 + boil * 1.3));
                }
                g.lineTo(x + w * 1.5, y + w * 1.6);
                g.closePath();
                g.fill();
                g.fillStyle = 'rgba(255, 255, 255, .28)';
                g.fillRect(cx - w * 1.1, top - k * .3, w * 2.2, k * .9);
                if (boil) {
                    g.fillStyle = 'rgba(255, 255, 255, .7)';
                    for (let i = 0; i < 9; i++) {
                        const q = (S.now / 330 + i * .37) % 1;
                        g.beginPath();
                        g.arc(cx + Math.sin(i * 7.1) * w * .24, mix(cy + half, top, q), k * mix(.4, 1.3, q) * boil, 0, 6.29);
                        g.fill();
                    }
                }
                g.restore();
            }
            pen.draw(g, x, y, w, { a, each: (p) => (p.c === 'w' || (p.c === 'k' && !cork) ? null : { fill: p.c === 'g' ? 'rgba(220, 235, 245, .1)' : undefined }) });
        } };
}
function cork(S, p, vx, vy) { const t0 = S.now, g = S.g; return (t) => { const f = (t - t0) / 1000, y = p.y + vy * f + 700 * f * f; if (f > .8 || y > S.h)
    return; g.save(); g.translate(p.x + vx * f, y); g.rotate(f * 15); g.fillStyle = '#a67c4e'; g.strokeStyle = 'rgba(18, 13, 21, .7)'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(-7, -4.5, 14, 9, 2); g.stroke(); g.fill(); g.restore(); }; }
function stream(S, a, b, col, w, k0, k1) {
    const g = S.g;
    if (k1 <= k0)
        return;
    const at = (q) => ({ x: mix(a.x, b.x, out(q, 1.7)), y: mix(a.y, b.y, inn(q, 1.6)) });
    g.lineCap = 'round';
    g.strokeStyle = col;
    for (let i = 0; i < 14; i++) {
        const p = at(mix(k0, k1, i / 14)), n = at(mix(k0, k1, (i + 1) / 14));
        g.lineWidth = w * mix(1, .6, i / 14) * (1 + Math.sin(S.now / 24 + i) * .13);
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(n.x, n.y);
        g.stroke();
    }
}
const TASTE = {
    'elixir-swiftness': { ms: 620, go: (S) => {
            const g = S.g, L = Array.from({ length: 26 }, () => ({ y: rnd(20, S.h - 60), d: rnd(0, 260), len: rnd(70, 210), w: rnd(.8, 2.2), k: rnd(.25, .8) }));
            for (const n of tiles(S.app)) {
                const p = S.at(n), pull = rnd(9, 17);
                S.move(n, [{ transform: 'none', easing: 'ease-out' }, { transform: `translateX(${pull}px) skewX(-9deg)`, offset: .3, easing: 'ease-in-out' }, { transform: `translateX(${-pull * .22}px) skewX(2deg)`, offset: .66 }, { transform: 'none' }], { duration: 330, delay: p.x / S.w * 190 + p.y / S.h * 80 });
            }
            return (t) => { g.lineCap = 'round'; for (const l of L) {
                const q = part(t, l.d, l.d + 270);
                if (q <= 0 || q >= 1)
                    continue;
                const x = mix(-l.len, S.w + l.len, q), c = g.createLinearGradient(x - l.len, 0, x, 0);
                c.addColorStop(0, 'rgba(255, 244, 196, 0)');
                c.addColorStop(1, `rgba(255, 250, 226, ${l.k})`);
                g.strokeStyle = c;
                g.lineWidth = l.w;
                g.beginPath();
                g.moveTo(x - l.len, l.y);
                g.lineTo(x, l.y);
                g.stroke();
            } };
        } },
    'elixir-resilience': { ms: 760, go: (S, at, rgb) => {
            const g = S.g, ac = seen(S.app, '.vit-ac'), p = spot(S, ac, 120, 90), HIT = 360;
            S.when(HIT, () => { press(S, ac, 1.8); warm(S, ac); shove(S, p, { push: 13, far: 150, skip: (n) => n === ac }); for (let i = 0; i < 20; i++) {
                const a = rnd(0, 6.28), v = rnd(60, 260);
                S.crumb(p.x, p.y, Math.cos(a) * v, Math.sin(a) * v, { ramp: RAMP.steel, r: rnd(.5, 1.3), life: rnd(.2, .45) });
            } });
            const shield = (s) => { const w = p.w * .5 * s, h = p.h * .52 * s; g.beginPath(); g.moveTo(p.x - w, p.y - h); g.lineTo(p.x + w, p.y - h); g.lineTo(p.x + w, p.y + h * .2); g.quadraticCurveTo(p.x + w * .8, p.y + h * .8, p.x, p.y + h * 1.12); g.quadraticCurveTo(p.x - w * .8, p.y + h * .8, p.x - w, p.y + h * .2); g.closePath(); };
            return (t) => { const q = inn(part(t, 0, HIT), 2), a = Math.min(1, t / 120) * (1 - part(t, HIT + 160, 740)); if (a <= 0)
                return; shield(mix(4.2, 1.08, q)); g.lineJoin = 'round'; g.fillStyle = `rgba(${rgb}, ${(.3 * a).toFixed(3)})`; g.fill(); g.strokeStyle = 'rgba(18, 13, 21, .5)'; g.lineWidth = 6 * a; g.stroke(); g.strokeStyle = `rgba(${rgb}, ${a.toFixed(3)})`; g.lineWidth = 3.4; g.stroke(); };
        } },
    'elixir-boldness': { ms: 820, go: (S, at, rgb) => {
            const heart = seen(S.app, '.vit-hp .hp-seal') || seen(S.app, '.vit-hp'), p = spot(S, heart, S.w - 45, 40);
            for (const [ms, k] of [[60, 1.34], [400, 1.5]])
                S.when(ms, () => { S.move(heart, [{ transform: 'none' }, { transform: `scale(${k})`, offset: .22 }, { transform: 'scale(.92)', offset: .55 }, { transform: 'none' }], { duration: 320, easing: 'ease-out' }); shove(S, p, { push: 15 * (k - .3), far: 260 }); });
            return (t) => { for (const ms of [60, 400])
                S.light(p.x, p.y, mix(60, 210, part(t, ms, ms + 320)), .65 * (1 - part(t, ms, ms + 340)) * (t > ms ? 1 : 0), rgb); };
        } },
    'elixir-flight': { ms: 1150, go: (S) => {
            const g = S.g, L = Array.from({ length: 22 }, () => ({ x: rnd(10, S.w - 10), y: rnd(S.h * .3, S.h), d: rnd(0, 620), len: rnd(20, 60), k: rnd(.12, .4) }));
            for (const n of tiles(S.app)) {
                const up = rnd(13, 26), a = rnd(-2.6, 2.6), p = S.at(n);
                S.move(n, [{ transform: 'none', easing: 'cubic-bezier(.4, 0, .4, 1)' }, { transform: `translateY(${-up}px) rotate(${a}deg)`, offset: .4, easing: 'ease-in-out' }, { transform: `translateY(${-up * .72}px) rotate(${-a * .8}deg)`, offset: .64, easing: 'cubic-bezier(.5, 0, .4, 1)' }, { transform: 'translateY(1.5px)', offset: .93 }, { transform: 'none' }], { duration: 900, delay: (1 - p.y / S.h) * 210 });
            }
            return (t) => { g.lineCap = 'round'; g.lineWidth = 1.4; for (const l of L) {
                const q = part(t, l.d, l.d + 460);
                if (q <= 0 || q >= 1)
                    continue;
                const y = l.y - q * 150;
                g.strokeStyle = `rgba(214, 236, 252, ${(l.k * Math.sin(q * Math.PI)).toFixed(3)})`;
                g.beginPath();
                g.moveTo(l.x, y);
                g.lineTo(l.x, y + l.len);
                g.stroke();
            } };
        } },
    'elixir-transformation': { ms: 960, go: (S) => {
            const pic = seen(S.app, '.ch-pic'), kf = (transform, offset) => ({ transform, offset, easing: 'ease-in-out' });
            S.move(pic, [kf('none', 0), kf('scale(.7, 1.34) rotate(-4deg)', .16), kf('scale(1.4, .66) rotate(3deg)', .34), kf('scale(.84, 1.1) skewX(24deg)', .5), kf('scale(1.12, .86) skewX(-19deg)', .66), kf('scale(.93, 1.09) skewX(6deg)', .8), kf('scale(1.03, .98)', .91), kf('none', 1)], { duration: 920 });
            const p = spot(S, pic, 72, 54);
            for (const ms of [150, 310, 460, 610])
                S.when(ms, () => shove(S, p, { push: 7, far: 110, ms: 200, skip: (n) => n === pic }));
        } },
};
export const drink = {
    id: 'potion.drink',
    when: (n) => { var _a; const c = used(n, DRUNK); return c && ((_a = c.opts) === null || _a === void 0 ? void 0 : _a.self) !== false ? { id: c.act } : null; },
    pre: ({ app }, { id }) => { var _a; return ({ parts: oldParts(app, OWN), r: (_a = onShelf(app, id)) === null || _a === void 0 ? void 0 : _a.r }); },
    post: ({ app }, { id }, was) => {
        const h = holdParts(app, was.parts, OWN);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, v = vial(S, id), from = shelfAt(S, was.r), face = seen(app, '.ch-pic'), p = spot(S, face, 74, 54), W = 62;
                const at = { x: p.l + p.w + 34, y: p.y - 4 }, UP = 380, POP = 450, TIP = 640, DRY = 1060, T = TASTE[id], GO = DRY + 60, END = GO + T.ms;
                const mouth = { x: p.x + 8, y: p.y - 6 };
                let plug = null, then = null;
                let went = false;
                S.when(0, () => { var _a; (_a = h.list.find((x) => x.n.matches('.ps-bar'))) === null || _a === void 0 ? void 0 : _a.turn(); });
                S.run((t) => {
                    const q = both(part(t, 0, UP)), pos = arc(from, at, q, 40), tip = both(part(t, POP + 40, TIP)), pour = part(t, TIP - 60, DRY), gone = part(t, DRY, DRY + 330);
                    const a = -.12 * (1 - tip) * q - 1.95 * tip - 4 * gone, w = mix(from.w, W, q), x = pos.x + 230 * gone, y = pos.y - 70 * Math.sin(gone * 2.6) + 260 * gone * gone, lvl = .62 * (1 - pour);
                    const full = pour * (1 - both(part(t, GO, GO + 420)));
                    if (full > .01) {
                        g.save();
                        g.beginPath();
                        g.roundRect(p.l, p.t, p.w, p.h, 16);
                        g.clip();
                        const top = p.t + p.h * (1 - full);
                        g.fillStyle = v.col;
                        g.globalAlpha = .62;
                        g.beginPath();
                        g.moveTo(p.l, p.t + p.h);
                        for (let i = 0; i <= 12; i++)
                            g.lineTo(p.l + p.w * i / 12, top + Math.sin(i * .9 + t / 80) * 3);
                        g.lineTo(p.l + p.w, p.t + p.h);
                        g.fill();
                        g.restore();
                    }
                    if (pour > 0 && pour < 1) {
                        stream(S, v.neck(at.x, at.y, W, -.12 * (1 - tip) - 1.95 * tip), mouth, v.col, 6, inn(part(t, DRY - 90, DRY)), out(part(t, TIP - 60, TIP + 60)));
                        if (Math.random() < .5)
                            S.crumb(mouth.x, mouth.y, rnd(-90, 90), rnd(-150, -20), { ramp: [[1, v.col]], r: rnd(.8, 1.8), len: .01, life: rnd(.2, .4) });
                    }
                    if (gone < 1)
                        v.draw(x, y, w, a, lvl, t < POP);
                    if (t >= POP && !plug) {
                        plug = cork(S, v.neck(at.x, at.y, W, -.12), 130, -330);
                        S.move(face, [{ transform: 'none' }, { transform: 'translateX(-3px)', offset: .3 }, { transform: 'none' }], { duration: 180 });
                    }
                    plug === null || plug === void 0 ? void 0 : plug(t);
                    if (t >= GO && !went) {
                        went = true;
                        h.drop();
                        S.move(face, [{ transform: 'none' }, { transform: 'scale(1.07)', offset: .3 }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });
                        then = T.go(S, p, v.rgb) || null;
                    }
                    if (went)
                        then === null || then === void 0 ? void 0 : then(t - GO);
                    return t < END;
                });
            } };
    },
};
export const treat = {
    id: 'potion.treat',
    when: (n) => { var _a; const c = used(n, /^elixir-/); return c && ((_a = c.opts) === null || _a === void 0 ? void 0 : _a.self) === false && DRUNK.test(c.act) ? { id: c.act } : null; },
    pre: ({ app }, { id }) => { var _a; return ({ parts: oldParts(app, OWN), r: (_a = onShelf(app, id)) === null || _a === void 0 ? void 0 : _a.r }); },
    post: ({ app }, { id }, was) => {
        const h = holdParts(app, was.parts, OWN);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), v = vial(S, id), from = shelfAt(S, was.r), to = party(S), W = 58, at = { x: Math.min(S.w - 38, to.x + 22), y: to.y - 116 }, UP = 380, POP = 430, TIP = 620, DRY = 980, END = DRY + 340;
                let plug = null;
                let wet = false, done = false;
                S.when(0, () => h.drop());
                S.run((t) => {
                    const q = both(part(t, 0, UP)), pos = arc(from, at, q, 46), tip = both(part(t, POP + 30, TIP)), pour = part(t, TIP - 60, DRY), gone = part(t, DRY, END), a = -2.15 * tip - 3 * gone;
                    if (pour > 0 && pour < 1) {
                        stream(S, v.neck(at.x, at.y, W, a), { x: to.x, y: to.y - 6 }, v.col, 6, inn(part(t, DRY - 90, DRY)), inn(part(t, TIP - 60, TIP + 70), 1.4));
                        if (t > TIP + 70) {
                            S.light(to.x, to.y, 46, .5, v.rgb);
                            if (Math.random() < .6)
                                S.crumb(to.x, to.y - 8, rnd(-110, 110), rnd(-170, -30), { ramp: [[1, v.col]], r: rnd(.7, 1.7), len: .01, life: rnd(.2, .4) });
                        }
                    }
                    if (t > TIP + 70 && !wet) {
                        wet = true;
                        press(S, to.n, .7);
                    }
                    if (gone < 1)
                        v.draw(pos.x - 170 * gone, pos.y - 60 * Math.sin(gone * 2.6) + 190 * gone * gone, mix(from.w, W, q), a, .62 * (1 - pour), t < POP);
                    if (t >= POP && !plug)
                        plug = cork(S, v.neck(at.x, at.y, W, 0), -120, -290);
                    plug === null || plug === void 0 ? void 0 : plug(t);
                    if (t >= DRY && !done) {
                        done = true;
                        S.move(to.n, [{ transform: 'none' }, { transform: 'translateY(-9px) scale(1.12)', offset: .35 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
                        warm(S, to.n);
                    }
                    return t < END;
                });
            } };
    },
};
const hand = (back) => ({
    id: back ? 'potion.back' : 'potion.give',
    when: ({ cmds }) => { const c = cmds.find((x) => x.t === 'elixir.give' && !!x.back === back); return c ? { id: c.row } : null; },
    pre: ({ app }, { id }) => { var _a; return ({ parts: oldParts(app, OWN), r: (_a = onShelf(app, id)) === null || _a === void 0 ? void 0 : _a.r }); },
    post: ({ app }, { id }, was) => {
        var _a;
        const now = (_a = onShelf(app, id)) === null || _a === void 0 ? void 0 : _a.r, h = holdParts(app, was.parts, OWN);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), v = vial(S, id), shelf = shelfAt(S, back ? now : was.r), tab = party(S), a = back ? tab : shelf, b = back ? shelf : tab, FLY = 620;
                let sat = false;
                S.when(0, () => { if (back)
                    S.move(tab.n, [{ transform: 'none' }, { transform: 'translateY(4px) scale(1.06, .94)', offset: .3 }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });
                else {
                    h.drop();
                    press(S, barOf(app, '.ow-flask'), .3);
                } });
                S.run((t) => {
                    const q = part(t, 0, FLY), e = mix(q, both(q), .6), p = arc(a, b, e, back ? 130 : 110), big = Math.sin(q * Math.PI);
                    if (q < 1)
                        v.draw(p.x + (back ? -36 : 30) * big, p.y, mix(back ? 16 : shelf.w, back ? shelf.w : 16, e) + 40 * big, (back ? -1 : 1) * Math.sin(q * 6.283) * .55, .62, true);
                    else if (!sat) {
                        sat = true;
                        if (back)
                            h.drop();
                        const n = back ? barOf(app, '.ow-flask') : tab.n;
                        press(S, n, back ? .5 : 1.4);
                        warm(S, n);
                        shove(S, b, { push: 6, far: 100, skip: (x) => x === n });
                        for (let i = 0; i < 9; i++)
                            S.crumb(b.x, b.y, rnd(-110, 110), rnd(-130, -10), { ramp: RAMP.ice, r: rnd(.4, 1), life: rnd(.2, .4) });
                    }
                    return t < FLY + 260;
                });
            } };
    },
});
export const give = hand(false), takeBack = hand(true);
export const brew = {
    id: 'potion.brew',
    when: ({ cmds }) => { const c = cmds.find((x) => { var _a; return x.t === 'use' && x.act === BREW && ((_a = x.opts) === null || _a === void 0 ? void 0 : _a.row); }); return c ? { id: c.opts.row, lvl: c.opts.slot || 1 } : null; },
    pre: ({ app }) => oldParts(app, OWN),
    post: ({ app }, { id, lvl }, was) => {
        var _a;
        const now = (_a = onShelf(app, id)) === null || _a === void 0 ? void 0 : _a.r, h = holdParts(app, was, OWN);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, v = vial(S, id), home = shelfAt(S, now), row = seen(app, `.tk-slot[data-lvl="${lvl}"]`), s0 = spot(S, row, S.w * .2, 180), W = 96;
                const c = { x: S.w / 2, y: S.h * .52 }, UP = 300, DROP = 320, SPLASH = 660, DONE = 1240, CORK = 1360, END = CORK + 330, neck = v.neck(c.x, c.y, W, 0);
                let splash = false, shut = false, sat = false;
                S.when(DROP - 60, () => { var _a; (_a = h.list.find((x) => x.n.matches('.tk-slot'))) === null || _a === void 0 ? void 0 : _a.turn(); press(S, row, .8); });
                S.run((t) => {
                    const q = out(part(t, 0, UP), 2), bk = inn(part(t, CORK + 60, END), 1.8), x = mix(mix(home.x, c.x, q), home.x, bk), y = mix(mix(home.y, c.y, q), home.y, bk) - Math.sin(bk * Math.PI) * 26, w = mix(mix(home.w, W, q), home.w, bk);
                    const melt = part(t, SPLASH, SPLASH + 330), tint = both(part(t, SPLASH + 60, DONE)), boil = Math.sin(part(t, SPLASH, DONE + 40) * Math.PI), jig = boil * Math.sin(t / 17) * .035;
                    if (boil > 0)
                        S.light(x, y + 14, 110, .42 * boil, v.rgb);
                    const mixc = v.rgb.split(',').map((n, i) => Math.round(mix([188, 226, 236][i], +n, tint))).join(', ');
                    v.draw(x, y, w, jig, mix(.34, .62, tint) * Math.min(1, q * 1.4), t > CORK, `rgb(${mixc})`, boil);
                    const f = part(t, DROP - 60, SPLASH);
                    if (f > 0 && f < 1) {
                        const e = arc({ x: s0.x, y: s0.y + 8 }, { x: neck.x, y: neck.y }, both(f), 46), k = inn(part(f, .72, 1));
                        S.light(e.x, e.y, 34, .5, '150, 236, 255');
                        gem(g, e.x, e.y + k * W * .6, mix(9, 21, Math.sin(Math.min(1, f * 1.3) * 1.57)) * (1 - k * .35), f * 5);
                    }
                    if (melt > 0 && melt < 1) {
                        g.globalAlpha = 1 - melt;
                        gem(g, x + Math.sin(t / 60) * 4, y + W * .3, 13 * (1 - melt), t / 130, melt);
                        g.globalAlpha = 1;
                    }
                    if (t >= SPLASH && !splash) {
                        splash = true;
                        shove(S, c, { push: 7, far: 150 });
                        for (let i = 0; i < 16; i++)
                            S.crumb(neck.x + rnd(-6, 6), neck.y, rnd(-110, 110), rnd(-330, -90), { ramp: RAMP.mana, r: rnd(.7, 1.7), len: .01, life: rnd(.3, .6) });
                    }
                    if (boil > .3 && Math.random() < .5)
                        S.crumb(neck.x + rnd(-6, 6), neck.y, rnd(-30, 30), rnd(-120, -50), { ramp: [[1, v.col]], fall: -60, r: rnd(1, 2.4), len: .003, life: rnd(.3, .6) });
                    const k = inn(part(t, DONE + 20, CORK), 2);
                    if (k > 0 && t <= CORK) {
                        g.fillStyle = '#a67c4e';
                        g.strokeStyle = 'rgba(18, 13, 21, .7)';
                        g.lineWidth = 2;
                        g.beginPath();
                        const cy = mix(neck.y - 90, neck.y + 3, k);
                        g.roundRect(neck.x - 16, cy - 6, 32, 12, 2);
                        g.stroke();
                        g.fill();
                    }
                    if (t >= CORK && !shut) {
                        shut = true;
                        shove(S, neck, { push: 6, far: 110, ms: 200 });
                    }
                    if (t >= END && !sat) {
                        sat = true;
                        h.drop();
                        const n = barOf(app, '.ow-flask');
                        press(S, n, .5);
                        warm(S, n);
                        shove(S, home, { push: 7, far: 110, skip: (z) => z === n });
                    }
                    return t < END + 240;
                });
            } };
    },
};
