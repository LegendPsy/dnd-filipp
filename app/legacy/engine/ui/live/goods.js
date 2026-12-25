// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/goods.js
import { stage, part, mix, inn, out, both, rnd, RAMP, shove, press, warm, seen, oldParts, holdParts, clamp, playing } from './kit.js';
import { shot } from './shot.js';
import { sand } from './bits.js';
import { items, card, slide, spots, drop, guard, money, PARTS } from './things.js';
const TILE = `${PARTS}, .ft-card`;
const by = (hero) => new Map(items(hero).map((x) => [x.uid, x]));
const changed = ({ a, b, app }, f) => { const now = by(b.hero), x = items(a.hero).find((y) => now.has(y.uid) && f(y, now.get(y.uid))); return x && card(app, x.uid) ? { uid: x.uid } : null; };
const cmd = ({ cmds }, t) => cmds.find((c) => c.t === t);
function held({ app }, uid, was) {
    const h = holdParts(app, was, TILE);
    return { ...h, tile: () => (card(app, uid)), turnTile: () => { for (const x of h.list)
            if (x.n.dataset.uid === uid || !x.n.classList.contains('vit-ac') && !x.n.classList.contains('b2-load'))
                x.turn(); } };
}
function bead(g, x, y, r, sy = 1) {
    g.save();
    g.translate(x, y);
    g.scale(1, sy);
    g.beginPath();
    g.arc(0, 0, r, 0, 6.29);
    g.strokeStyle = 'rgba(18, 13, 21, .7)';
    g.lineWidth = 2;
    g.stroke();
    const c = g.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r);
    c.addColorStop(0, '#f0fff6');
    c.addColorStop(.5, '#7fe0a6');
    c.addColorStop(1, '#2f9a68');
    g.fillStyle = c;
    g.fill();
    g.restore();
}
const GREEN = ([[.25, '#f4fff8'], [.6, '#8ff0b8'], [1, '#2f9a68']]);
const beadAt = (S, tile) => { const n = tile.querySelector('.ft-res-n, .ft-res'), p = S.at(tile), r = n && n.getClientRects().length ? S.at(n) : null; return r ? { x: r.x, y: r.y - 14 } : { x: p.l + p.w - 12, y: p.y }; };
const charge = (up) => ({
    id: up ? 'goods.charge' : 'goods.spark', more: true,
    when: (n) => (cmd(n, 'item.charges') ? changed(n, (x, y) => (up ? (y.ch || 0) < (x.ch || 0) : (y.ch || 0) > (x.ch || 0))) : null),
    pre: ({ app }) => oldParts(app, TILE),
    post: (n, { uid }, was) => {
        const h = held(n, uid, was);
        return { drop: h.drop, go: () => {
                const S = stage(n.app, { end: h.drop }), g = S.g, tile = h.tile(), p = S.at(tile), at = beadAt(S, tile), HIT = up ? 620 : 130, END = up ? 960 : 900;
                let hit = false, burst = false;
                const top = { x: at.x - 34, y: at.y - 74 }, dust = Array.from({ length: 22 }, () => { const a = rnd(0, 6.28), d = rnd(60, 150); return { x: at.x + Math.cos(a) * d, y: at.y + Math.sin(a) * d, w: rnd(1.5, 4), d: rnd(0, 170), r: rnd(1, 2.4) }; });
                S.run((t) => {
                    if (up) {
                        for (const d of dust) {
                            const q = inn(part(t, d.d, d.d + 330), 1.7);
                            if (q <= 0 || q >= 1)
                                continue;
                            const a = q * d.w, x = mix(d.x, at.x, q), y = mix(d.y, at.y, q), k = (1 - q) * 26;
                            g.globalAlpha = Math.min(1, q * 5);
                            g.fillStyle = '#a9f3c8';
                            g.beginPath();
                            g.arc(x + Math.cos(a * 3) * k, y + Math.sin(a * 3) * k, d.r, 0, 6.29);
                            g.fill();
                            g.globalAlpha = 1;
                        }
                        const s = part(t, 240, 520), f = inn(part(t, 520, HIT), 2);
                        if (s > 0 && t < HIT) {
                            S.light(at.x, at.y, 40 * s, .5, '143, 240, 184');
                            bead(g, at.x, at.y - 8 * s * (1 - f), mix(1, 8, s) * mix(1, .62, f));
                        }
                        if (t >= HIT && !hit) {
                            hit = true;
                            h.turnTile();
                            press(S, h.tile(), .8);
                            warm(S, h.tile());
                            for (let i = 0; i < 12; i++)
                                S.crumb(at.x, at.y, rnd(-110, 110), rnd(-140, 20), { ramp: GREEN, r: rnd(.4, 1.1), life: rnd(.2, .45) });
                        }
                    }
                    else {
                        const swell = part(t, 0, HIT), f = out(part(t, HIT, 400), 1.8);
                        if (t < HIT) {
                            S.light(at.x, at.y, 46 * swell, .7, '143, 240, 184');
                            bead(g, at.x, at.y, mix(4, 8, swell));
                        }
                        if (t >= HIT && !hit) {
                            hit = true;
                            h.turnTile();
                            S.move(h.tile(), [{ transform: 'none' }, { transform: 'translateY(6px) rotate(1.6deg) scale(1.01, .93)', offset: .2 }, { transform: 'translateY(-2px) rotate(-.6deg)', offset: .55 }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
                            shove(S, at, { push: 5, far: 90, skip: (x) => x === h.tile() });
                        }
                        if (t >= HIT && t < 430) {
                            const x = mix(at.x, top.x, f), y = mix(at.y, top.y, f);
                            S.light(x, y, 60, .7, '143, 240, 184');
                            const l = g.createLinearGradient(x, y, at.x, at.y);
                            l.addColorStop(0, 'rgba(143, 240, 184, .6)');
                            l.addColorStop(1, 'rgba(143, 240, 184, 0)');
                            g.strokeStyle = l;
                            g.lineWidth = 6;
                            g.lineCap = 'round';
                            g.beginPath();
                            g.moveTo(x, y);
                            g.lineTo(mix(at.x, x, .35), mix(at.y, y, .35));
                            g.stroke();
                            bead(g, x, y, 8 + 3 * part(t, 350, 430), 1.12);
                        }
                        if (t >= 430 && !burst) {
                            burst = true;
                            for (let i = 0; i < 44; i++) {
                                const a = i / 44 * 6.28 + rnd(-.1, .1), v = rnd(110, 330);
                                S.crumb(top.x, top.y, Math.cos(a) * v, Math.sin(a) * v, { ramp: GREEN, fall: 420, r: rnd(.5, 1.7), life: rnd(.3, .6) });
                            }
                        }
                        if (burst)
                            S.light(top.x, top.y, 90, .75 * (1 - part(t, 430, 640)), '143, 240, 184');
                    }
                    return t < END && p.w > 0;
                });
            } };
    },
});
export const chargeUse = charge(false), chargeBack = charge(true);
function vines(p) {
    const list = [];
    const path = (f, o) => {
        const half = p.w / 2 + o, H = p.h + o * 2, L = half + H + half, d = f * L;
        return d < half ? { x: d, y: H } : d < half + H ? { x: half, y: H - (d - half) } : { x: half - (d - half - H), y: 0 };
    };
    for (const s of [-1, 1])
        for (const [k, o] of [[0, 1], [1, -3]]) {
            const pts = [], ph = rnd(0, 6), N = 64;
            for (let i = 0; i <= N; i++) {
                const f = i / N * 1.04, z = path(Math.min(1, f), o), w = Math.sin(i * .4 + ph + k * 3) * 4.4;
                pts.push({ x: p.l + p.w / 2 + s * (z.x + (z.x >= p.w / 2 ? w : 0)), y: p.t - o + z.y + (z.x >= p.w / 2 ? 0 : w) });
            }
            list.push({ pts, thorn: pts.map((_, i) => (i % 6 === k * 3 ? (i % 4 ? 1 : -1) * rnd(5.5, 8) : 0)) });
        }
    return list;
}
function drawVines(g, list, q, body, edge, tight) {
    for (const v of list) {
        const n = Math.floor(q * (v.pts.length - 1));
        if (n < 1)
            continue;
        const P = v.pts.map((z) => (tight ? { x: mix(z.x, tight.x, tight.k), y: mix(z.y, tight.y, tight.k) } : z));
        g.lineJoin = 'round';
        g.lineCap = 'round';
        for (const [w, c, o] of ([[4.2, edge, 0], [2.4, body, 0], [.7, 'rgba(255, 214, 214, .32)', -.7]])) {
            g.strokeStyle = c;
            for (let i = 1; i <= n; i++) {
                g.lineWidth = Math.max(.5, w * Math.min(1, (n - i + 2) / 8));
                g.beginPath();
                g.moveTo(P[i - 1].x + o, P[i - 1].y + o);
                g.lineTo(P[i].x + o, P[i].y + o);
                g.stroke();
            }
        }
        for (let i = 1; i < n - 1; i++) {
            const k = v.thorn[i];
            if (!k)
                continue;
            const a = Math.atan2(P[i + 1].y - P[i - 1].y, P[i + 1].x - P[i - 1].x), nx = -Math.sin(a), ny = Math.cos(a), gr = Math.min(1, (n - i) / 6);
            g.beginPath();
            g.moveTo(P[i].x - Math.cos(a) * 2.6, P[i].y - Math.sin(a) * 2.6);
            g.lineTo(P[i].x + nx * k * gr, P[i].y + ny * k * gr);
            g.lineTo(P[i].x + Math.cos(a) * 2.6, P[i].y + Math.sin(a) * 2.6);
            g.closePath();
            g.fillStyle = body;
            g.strokeStyle = edge;
            g.lineWidth = 1;
            g.stroke();
            g.fill();
        }
    }
}
export const cursed = {
    id: 'goods.curse',
    when: (n) => changed(n, (x, y) => !x.cu && !!y.cu),
    pre: ({ app }) => oldParts(app, TILE),
    post: (n, { uid }, was) => {
        const h = held(n, uid, was);
        return { drop: h.drop, go: () => {
                const S = stage(n.app, { end: h.drop }), g = S.g, tile = h.tile(), p = S.at(tile), list = vines(p), GROW = 560, SQ = 700, END = 1350;
                let hit = false;
                S.move(tile, [{ transform: 'none' }, { transform: 'translate(1px, -1px)', offset: .1 }, { transform: 'translate(-1.5px, 0)', offset: .22 }, { transform: 'translate(1.5px, 1px)', offset: .34 }, { transform: 'none', offset: GROW / END }, { transform: 'scale(.93, .88)', offset: SQ / END }, { transform: 'scale(.97, .95)', offset: 860 / END }, { transform: 'none' }], { duration: END, easing: 'ease-in-out' });
                S.run((t) => {
                    const q = out(part(t, 0, GROW), 1.3), k = inn(part(t, GROW, SQ), 2) * .07, a = 1 - both(part(t, 960, END - 60));
                    g.save();
                    g.globalAlpha = a;
                    drawVines(g, list, q, '#8a3348', '#1a0d16', { x: p.x, y: p.y, k });
                    g.restore();
                    if (t >= SQ && !hit) {
                        hit = true;
                        h.turnTile();
                        shove(S, p, { push: 7, far: 110, skip: (x) => x === tile });
                        for (let i = 0; i < 22; i++) {
                            const s = Math.random() < .5 ? -1 : 1;
                            S.crumb(p.x + s * p.w * rnd(.2, .5), p.y + rnd(-.5, .5) * p.h, s * rnd(20, 150), rnd(-130, 20), { ramp: [[.4, '#8a3540'], [1, '#2a1420']], r: rnd(.5, 1.7), life: rnd(.3, .6) });
                        }
                    }
                    return t < END;
                });
            } };
    },
};
function beam() {
    const c = document.createElement('canvas');
    c.width = 120;
    c.height = 90;
    const q = (c.getContext('2d')), d = q.createImageData(120, 90);
    for (let y = 0; y < 90; y++)
        for (let x = 0; x < 120; x++) {
            const v = y / 90, half = mix(.13, .3, v), e = clamp(1 - Math.abs(x / 120 - .5) / (half * 1.35)), a = both(e) * v * .42 * (1 - both(clamp((v - .8) / .2))), i = (y * 120 + x) * 4;
            d.data[i] = 255;
            d.data[i + 1] = 238;
            d.data[i + 2] = 196;
            d.data[i + 3] = a * 255;
        }
    q.putImageData(d, 0, 0);
    return c;
}
export const uncursed = {
    id: 'goods.uncurse',
    when: (n) => changed(n, (x, y) => !!x.cu && !y.cu),
    pre: ({ app }) => oldParts(app, TILE),
    post: (n, { uid }, was) => {
        const h = held(n, uid, was);
        return { drop: h.drop, go: () => {
                const S = stage(n.app, { end: h.drop }), g = S.g, tile = h.tile(), p = S.at(tile), list = vines(p), DRY = 620, END = 1400, bits = list.flatMap((v) => v.pts.filter((_, i) => i % 3 === 0).slice(1).map((z, i) => ({ a: v.pts[i * 3], b: z, go: DRY + (z.y - p.t) * 2.2 + rnd(0, 150), vx: rnd(-46, 46), w: rnd(-6, 6) })));
                const ray = beam();
                let hit = false;
                S.run((t) => {
                    const l = part(t, 120, 380) * (1 - part(t, 900, 1300));
                    if (l > 0) {
                        g.globalAlpha = l;
                        g.drawImage(ray, p.x - p.w * 1.2, 0, p.w * 2.4, p.t + p.h + 70);
                        g.globalAlpha = 1;
                        S.light(p.x, p.y, p.w * .8, .35 * l);
                    }
                    if (t < DRY) {
                        const d = part(t, 330, DRY), c = (a, b) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], d))).join(', ')})`;
                        drawVines(g, list, out(part(t, 0, 150)), c([138, 51, 72], [150, 142, 134]), c([26, 13, 22], [62, 56, 58]));
                    }
                    else {
                        g.lineCap = 'round';
                        for (const b of bits) {
                            const f = Math.max(0, t - b.go) / 1000, a = 1 - part(f, .25, .55);
                            if (a <= 0)
                                continue;
                            const x = (b.a.x + b.b.x) / 2 + b.vx * f, y = (b.a.y + b.b.y) / 2 + 1150 * f * f, dx = (b.b.x - b.a.x) / 2, dy = (b.b.y - b.a.y) / 2, r = b.w * f, cx = dx * Math.cos(r) - dy * Math.sin(r), cy = dx * Math.sin(r) + dy * Math.cos(r);
                            g.globalAlpha = a;
                            for (const [w, c] of ([[4.6, '#3e383a'], [2.6, '#968e86']])) {
                                g.strokeStyle = c;
                                g.lineWidth = w * (1 - f * .8);
                                g.beginPath();
                                g.moveTo(x - cx, y - cy);
                                g.lineTo(x + cx, y + cy);
                                g.stroke();
                            }
                        }
                        g.globalAlpha = 1;
                    }
                    if (t >= DRY + 60 && !hit) {
                        hit = true;
                        h.turnTile();
                        warm(S, h.tile());
                        S.move(h.tile(), [{ transform: 'none' }, { transform: 'scale(1.045, 1.07)', offset: .35 }, { transform: 'scale(.99)', offset: .7 }, { transform: 'none' }], { duration: 480, easing: 'ease-in-out' });
                    }
                    return t < END;
                });
            } };
    },
};
export const studied = {
    id: 'goods.study',
    when: (n) => (cmd(n, 'item.study') ? changed(n, (x, y) => (y.id || '') !== (x.id || '') || !!y.found && !x.found || !!y.mg && !x.mg) : null),
    pre: ({ app }, { uid }) => { const n = card(app, uid); return { parts: oldParts(app, PARTS), at: spots(app), pic: n && shot(n) }; },
    post: ({ app }, { uid }, was) => {
        const h = holdParts(app, was.parts, PARTS), veil = (v) => { const n = card(app, uid); if (n)
            n.style.opacity = v ? '0' : ''; };
        veil(true);
        const off = () => { veil(false); h.drop(); };
        return { drop: off, go: () => {
                const S = stage(app, { end: off }), g = S.g, tile = card(app, uid), pic = was.pic, a = was.at[uid];
                if (!tile || !pic || !a) {
                    off();
                    return;
                }
                const p = S.at(tile), w = pic.w, hh = pic.h, far = Math.hypot(p.x - a.x, p.y - a.y), LAND = far > 4 ? 460 : 120, BLOW = LAND + 190;
                slide(S, was.at, [uid], 40);
                veil(false);
                const show = S.hide(tile);
                const old = document.createElement('canvas');
                old.width = pic.canvas.width;
                old.height = pic.canvas.height;
                const q = (old.getContext('2d'));
                const cover = () => { q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, old.width, old.height); q.drawImage(pic.canvas, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(150, 140, 126, .62)'; q.fillRect(0, 0, old.width, old.height); for (let i = 0; i < 900; i++) {
                    const v = rnd(.72, 1.25);
                    q.fillStyle = `rgba(${165 * v | 0}, ${153 * v | 0}, ${134 * v | 0}, ${rnd(.1, .4).toFixed(2)})`;
                    const r = rnd(.6, 2.6);
                    q.beginPath();
                    q.arc(rnd(0, old.width), rnd(0, old.height), r, 0, 6.29);
                    q.fill();
                } };
                const box = { l: p.x - w / 2, t: p.y - hh / 2, w, h: hh }, blow = sand(g, old, box, { at: BLOW, ms: 380, cell: 4, wind: { x: 210, y: -60 }, fall: 160, life: 620 });
                let landed = false;
                S.run((t) => {
                    if (!landed) {
                        const f = part(t, 30, LAND), y = mix(a.y, p.y, both(f)) - Math.sin(f * Math.PI) * 26, k = 1 + .12 * Math.sin(f * Math.PI);
                        g.save();
                        g.translate(mix(a.x, p.x, both(f)), y);
                        g.scale(k, k);
                        g.shadowColor = 'rgba(5, 4, 8, .6)';
                        g.shadowBlur = 18 * (k - 1) * 8;
                        g.shadowOffsetY = 14 * (k - 1) * 8;
                        g.drawImage(pic.canvas, -w / 2, -hh / 2, w, hh);
                        g.restore();
                        if (t < LAND)
                            return true;
                        landed = true;
                        cover();
                        show();
                        press(S, tile, .8);
                        shove(S, p, { push: 6, far: 110, skip: (x) => x === tile });
                        for (let i = 0; i < 20; i++)
                            S.crumb(p.x + rnd(-.5, .5) * w, p.y + rnd(-.5, .5) * hh, rnd(-60, 60), rnd(-90, -10), { ramp: RAMP.paper, fall: 260, r: rnd(.5, 1.7), len: .003, life: rnd(.4, .7) });
                        S.when(BLOW + 120, () => { warm(S, tile, 120); h.drop(); });
                    }
                    const more = blow(t);
                    return more || t < BLOW + 700;
                });
            } };
    },
};
export const sold = {
    id: 'goods.sell',
    when: (n) => { const c = cmd(n, 'item.sell'), d = c && money.when(n); return d && was0(n, c.uid) ? { uid: c.uid, d } : null; },
    pre: (n, { uid, d }) => { var _a; const c = card(n.app, uid); return { cash: (_a = money.pre) === null || _a === void 0 ? void 0 : _a.call(money, n, d), at: spots(n.app), pic: c && shot(c) }; },
    post: (n, { uid, d }, was) => {
        const { app } = n, m = money.post(n, d, was.cash);
        if (!m)
            return null;
        let mine = true;
        return { drop: () => { var _a; return (_a = m.drop) === null || _a === void 0 ? void 0 : _a.call(m); }, go: () => {
                const S = stage(app, { end: () => { var _a; if (mine)
                        (_a = m.drop) === null || _a === void 0 ? void 0 : _a.call(m); } }), g = S.g, p = was.pic, a = was.at[uid];
                slide(S, was.at, [uid], 200);
                S.run((t) => {
                    if (p && a) {
                        const q = both(part(t, 20, 230)), f = inn(part(t, 250, 520), 2), x = a.x + 26 * q + (S.w + p.w - a.x) * f;
                        g.save();
                        g.translate(x, a.y - 7 * q);
                        g.rotate(-.03 * q - .08 * f);
                        g.scale(1 + .05 * q, 1 + .05 * q);
                        g.shadowColor = 'rgba(5, 4, 8, .6)';
                        g.shadowBlur = 16 * q;
                        g.shadowOffsetY = 12 * q;
                        g.drawImage(p.canvas, -p.w / 2, -p.h / 2, p.w, p.h);
                        g.restore();
                    }
                    if (t < 540)
                        return true;
                    mine = false;
                    m.go();
                    const next = playing();
                    if (next) {
                        app.dataset.live = 'goods.sell';
                        next.back(() => { delete app.dataset.live; });
                    }
                    return false;
                });
            } };
    },
};
const was0 = ({ a, app }, uid) => items(a.hero).some((x) => x.uid === uid) && !!seen(app, '.b2-money');
export const unpacked = {
    id: 'goods.unpack',
    when: (n) => { const c = cmd(n, 'item.unpack'); if (!c || !card(n.app, c.uid))
        return null; const was = by(n.a.hero); return { uid: c.uid, now: items(n.b.hero).filter((x) => { var _a; return !was.has(x.uid) || x.uid === c.uid && x.id !== was.get(x.uid).id || (x.n || 1) > (((_a = was.get(x.uid)) === null || _a === void 0 ? void 0 : _a.n) || 1); }).map((x) => x.uid) }; },
    pre: ({ app }, { uid }) => { const n = card(app, uid); return { parts: oldParts(app, PARTS), at: spots(app), pic: n && shot(n) }; },
    post: ({ app }, { uid, now }, was) => {
        const h = holdParts(app, was.parts, PARTS), hid = now, veil = (on) => { for (const u of hid) {
            const n = card(app, u);
            if (n)
                n.style.opacity = on ? '0' : '';
        } };
        veil(true);
        const off = () => { veil(false); h.drop(); };
        return { drop: off, go: () => {
                const S = stage(app, { end: off }), g = S.g, p = was.pic, c = was.at[uid] || { x: S.w / 2, y: S.h * .6 }, BANG = 470, view = seen(app, '.b2-list'), vb = view ? S.at(view) : { t: 0, h: S.h };
                slide(S, was.at, hid, BANG - 60);
                veil(false);
                const air = [];
                hid.forEach((u, i) => { const n = card(app, u); if (!n)
                    return; const z = S.at(n); if (z.y > vb.t + vb.h - 14)
                    return; air.push(drop(S, n, c, BANG + i * 48, .62, () => { })); });
                const last = Math.max(BANG, ...air.map((x) => x.at));
                S.when(last, () => { h.drop(); warm(S, seen(app, '.b2-load')); });
                let bang = false;
                S.run((t) => {
                    if (p && t < BANG) {
                        const k = 1 + .07 * Math.sin(part(t, 20, 160) * Math.PI) + .12 * Math.sin(part(t, 180, 330) * Math.PI) + .24 * inn(part(t, 340, BANG), 2), a = (Math.sin(part(t, 20, 160) * Math.PI * 2) * .04 + Math.sin(part(t, 180, 330) * Math.PI * 3) * .06);
                        g.save();
                        g.translate(c.x, c.y);
                        g.rotate(a);
                        g.scale(k, k * (1 + (k - 1) * .6));
                        g.shadowColor = 'rgba(5, 4, 8, .6)';
                        g.shadowBlur = 12;
                        g.shadowOffsetY = 6;
                        g.drawImage(p.canvas, -p.w / 2, -p.h / 2, p.w, p.h);
                        g.restore();
                    }
                    if (t >= BANG && !bang) {
                        bang = true;
                        shove(S, c, { push: 12, far: 200 });
                        for (let i = 0; i < 60; i++) {
                            const a = rnd(0, 6.28), v = rnd(60, 360);
                            S.crumb(c.x + rnd(-50, 50), c.y + rnd(-14, 14), Math.cos(a) * v, Math.sin(a) * v - 60, { ramp: i % 3 ? RAMP.paper : [[1, '#8a6a48']], fall: 700, r: rnd(.6, 2.6), len: .004, life: rnd(.3, .7) });
                        }
                    }
                    for (const x of air)
                        x.fly(t);
                    return t < last + 420;
                });
            } };
    },
};
const stow = (into) => ({
    id: into ? 'goods.put' : 'goods.take',
    when: ({ a, b, app }) => { const now = by(b.hero), x = items(a.hero).find((y) => now.has(y.uid) && (into ? now.get(y.uid).in && now.get(y.uid).in !== y.in : y.in && !now.get(y.uid).in)); if (!x)
        return null; const box = into ? now.get(x.uid).in : x.in; return card(app, x.uid) && card(app, box) ? { uid: x.uid, box } : null; },
    pre: ({ app }, { uid }) => { const n = card(app, uid); return { parts: oldParts(app, TILE), pic: n && shot(n) }; },
    post: ({ app }, { uid, box }, was) => {
        const h = holdParts(app, was.parts, TILE);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, tile = card(app, uid), bag = card(app, box), p = was.pic;
                if (!tile || !bag || !p) {
                    h.drop();
                    return;
                }
                const a = S.at(tile), b = S.at(bag), from = into ? a : b, to = into ? b : a, GO = into ? 30 : 170, HIT = GO + 430;
                let hit = false;
                if (into)
                    S.move(tile, [{ opacity: 1 }, { opacity: .32, offset: .12 }, { opacity: .32, offset: .8 }, { opacity: 1 }], { duration: HIT + 220 });
                else {
                    S.move(bag, [{ transform: 'none' }, { transform: 'scale(1.03, .9)', offset: .35 }, { transform: 'translateY(-6px) scale(.97, 1.09)', offset: .6 }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' });
                    S.move(tile, [{ opacity: .32 }, { opacity: .32, offset: .9 }, { opacity: 1 }], { duration: HIT });
                }
                const tall = 58 + Math.abs(to.y - from.y) * .1;
                S.run((t) => {
                    const q = part(t, GO, HIT);
                    if (q > 0 && q < 1) {
                        const k = into ? mix(1.06, .16, inn(q, 2.2)) : mix(.16, 1, out(q, 2.4)), x = mix(from.x, to.x, both(q)), y = mix(from.y, to.y, mix(q, q * q, .5)) - Math.sin(q * Math.PI) * tall;
                        g.save();
                        g.translate(x, y);
                        g.rotate((into ? 1 : -1) * q * (1 - q) * 1.4 + (into ? inn(q, 3) * .5 : 0));
                        g.scale(k, k);
                        g.shadowColor = 'rgba(5, 4, 8, .55)';
                        g.shadowBlur = 14;
                        g.shadowOffsetY = 12;
                        g.drawImage(p.canvas, -p.w / 2, -p.h / 2, p.w, p.h);
                        g.restore();
                    }
                    if (t >= HIT && !hit) {
                        hit = true;
                        h.drop();
                        const n = card(app, into ? box : uid);
                        S.move(n, into ? [{ transform: 'none' }, { transform: 'scale(1.04, .84) translateY(4px)', offset: .22 }, { transform: 'scale(.98, 1.06)', offset: .55 }, { transform: 'none' }] : [{ transform: 'none' }, { transform: 'scale(1.03, .9)', offset: .25 }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
                        warm(S, n);
                        shove(S, to, { push: 6, far: 100, skip: (x) => x === n });
                        for (let i = 0; i < 14; i++)
                            S.crumb(to.x + rnd(-40, 40), to.y - to.h * .3, rnd(-90, 90), rnd(-130, -20), { ramp: RAMP.paper, fall: 500, r: rnd(.5, 1.5), len: .004, life: rnd(.25, .5) });
                    }
                    return t < HIT + 340;
                });
            } };
    },
});
export const putIn = stow(true), takeOut = stow(false);
export const spent = {
    id: 'goods.spend', more: true,
    when: (n) => { const d = cmd(n, 'item.n') && changed(n, (x, y) => (y.n || 1) < (x.n || 1)); return d ? { ...d, k: Math.min(5, (by(n.a.hero).get(d.uid).n || 1) - (by(n.b.hero).get(d.uid).n || 1)) } : null; },
    pre: ({ app }, { uid }) => { const n = card(app, uid), i = n === null || n === void 0 ? void 0 : n.querySelector('.ft-kind'); return { parts: oldParts(app, TILE), pic: i && shot((i), 4) }; },
    post: (n, { uid, k }, was) => {
        const h = held(n, uid, was.parts);
        return { drop: h.drop, go: () => {
                const S = stage(n.app, { end: h.drop }), g = S.g, tile = h.tile(), ic = tile.querySelector('.ft-kind') || tile, c = S.at(ic), OFF = 190, pic = was.pic;
                S.move(ic, [{ transform: 'none' }, { transform: 'translate(2px, -2px)', offset: .3 }, { transform: 'none' }], { duration: OFF + 120 });
                const fall = Array.from({ length: k }, (_, i) => ({ d: i * 80, vx: rnd(50, 110), a: rnd(3, 6) }));
                let hit = false;
                S.run((t) => {
                    for (const f of fall) {
                        const q = out(part(t, f.d, f.d + OFF), 2), s = Math.max(0, t - f.d - OFF) / 1000, w = mix(22, 38, q);
                        if (t < f.d || !pic)
                            continue;
                        const x = c.x + 16 * q + f.vx * s, y = c.y - 26 * q - 70 * s + 1350 * s * s;
                        if (y > S.h + 40)
                            continue;
                        g.save();
                        g.translate(x, y);
                        g.rotate(.2 * q + f.a * s);
                        g.shadowColor = 'rgba(5, 4, 8, .8)';
                        g.shadowBlur = 8;
                        g.shadowOffsetY = 4;
                        g.drawImage(pic.canvas, -w / 2, -w / 2, w, w);
                        g.restore();
                    }
                    if (t >= OFF && !hit) {
                        hit = true;
                        h.turnTile();
                        const z = h.tile();
                        S.move(z, [{ transform: 'none' }, { transform: 'translateY(-4px)', offset: .3 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
                        warm(S, z.querySelector('.tk-q'));
                        S.when(OFF + 200, h.drop);
                    }
                    return t < 960 + k * 80;
                });
            } };
    },
};
export const unattuned = {
    id: 'goods.unattune',
    when: (n) => { const d = changed(n, (x, y) => !!x.att && !y.att); return d ? { ...d, ac: n.b.sheet.ac - n.a.sheet.ac } : null; },
    pre: ({ app }) => oldParts(app, `${TILE}, .g2-pips`),
    post: ({ app }, { uid, ac }, was) => {
        const h = holdParts(app, was, `${TILE}, .g2-pips`);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, heart = seen(app, '.hp-seal'), tile = (card(app, uid)), c = heart ? S.at(heart) : { x: S.w - 60, y: 40 }, p = S.at(tile), to = { x: p.l + p.w - 12, y: p.y }, SNAP = 430, END = 1150;
                const bend = { x: Math.max(c.x, to.x) + 30, y: mix(c.y, to.y, .55) }, at = (q, k) => { const bx = mix(bend.x, (c.x + to.x) / 2, k), by0 = mix(bend.y, (c.y + to.y) / 2, k); return { x: (1 - q) ** 2 * c.x + 2 * q * (1 - q) * bx + q * q * to.x, y: (1 - q) ** 2 * c.y + 2 * q * (1 - q) * by0 + q * q * to.y }; };
                S.move(tile, [{ transform: 'none' }, { transform: 'none', offset: .3 }, { transform: 'translate(5px, -5px) rotate(-1.5deg)', offset: SNAP / END, easing: 'ease-out' }, { transform: 'translate(-6px, 4px) rotate(1.4deg)', offset: 560 / END }, { transform: 'translate(2px, -1px)', offset: 720 / END }, { transform: 'none', offset: .85 }, { transform: 'none' }], { duration: END });
                S.move(heart, [{ transform: 'none' }, { transform: 'none', offset: .3 }, { transform: 'translate(-6px, 6px) scale(1.05)', offset: SNAP / END, easing: 'ease-out' }, { transform: 'translate(4px, -4px) scale(.95)', offset: 560 / END }, { transform: 'none', offset: 760 / END }, { transform: 'none' }], { duration: END });
                const down = guard(S, h.list.find((x) => x.n.classList.contains('vit-ac')), ac > 0, SNAP + 60, () => to);
                let cut = false;
                S.run((t) => {
                    const show = part(t, 0, 130), k = both(part(t, 130, SNAP - 40)), gone = part(t, SNAP, SNAP + 420), hum = Math.sin(t / 8) * 2.4 * part(t, 260, SNAP) * (t < SNAP ? 1 : 0);
                    for (const [w, col] of ([[6, 'rgba(255, 214, 130, .16)'], [3.4, 'rgba(18, 13, 21, .55)'], [1.9, '#f6dca3']])) {
                        g.strokeStyle = col;
                        g.lineWidth = w;
                        g.lineCap = 'round';
                        if (t < SNAP) {
                            g.globalAlpha = show;
                            g.beginPath();
                            for (let i = 0; i <= 30; i++) {
                                const z = at(i / 30, k), e = Math.sin(i / 30 * Math.PI) * hum;
                                if (i)
                                    g.lineTo(z.x + e, z.y);
                                else
                                    g.moveTo(z.x + e, z.y);
                            }
                            g.stroke();
                        }
                        else if (gone < 1)
                            for (const [a, b] of [[0, .52], [1, .52]]) {
                                g.globalAlpha = 1 - gone * gone;
                                g.beginPath();
                                for (let i = 0; i <= 18; i++) {
                                    const f = i / 18, z = at(mix(a, mix(b, a, out(gone, 1.7)), f), 1), e = Math.sin(f * 11 - t / 22) * 22 * f * (1 - gone);
                                    if (i)
                                        g.lineTo(z.x + e, z.y + e * .5 + 60 * gone * f);
                                    else
                                        g.moveTo(z.x, z.y);
                                }
                                g.stroke();
                            }
                    }
                    g.globalAlpha = 1;
                    if (t >= SNAP && !cut) {
                        cut = true;
                        for (const x of h.list)
                            if (!x.n.classList.contains('vit-ac'))
                                x.turn();
                        const z = at(.52, 1);
                        shove(S, z, { push: 7, far: 150, skip: (x) => x === tile });
                        for (let i = 0; i < 26; i++) {
                            const a = rnd(0, 6.28), v = rnd(60, 260);
                            S.crumb(z.x, z.y, Math.cos(a) * v, Math.sin(a) * v, { r: rnd(.4, 1.4) });
                        }
                        warm(S, seen(app, '.g2-pips'));
                    }
                    if (cut) {
                        const s = (t - SNAP) / 1000, a = 1 - part(s, .4, .62);
                        if (a > 0) {
                            g.save();
                            g.globalAlpha = a;
                            g.translate(to.x + 40 * s, to.y - 110 * s + 1200 * s * s);
                            g.rotate(s * 7);
                            const r = 7;
                            g.beginPath();
                            g.moveTo(0, -r);
                            g.lineTo(r, 0);
                            g.lineTo(0, r);
                            g.lineTo(-r, 0);
                            g.closePath();
                            g.strokeStyle = '#120d15';
                            g.lineWidth = 2;
                            g.stroke();
                            g.fillStyle = s < .18 ? '#f6dca3' : '#9b8a6c';
                            g.fill();
                            g.restore();
                        }
                    }
                    down.step(t);
                    return t < Math.max(END, down.end);
                });
            } };
    },
};
export function quill(g, x, y, a, L) {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(L / 100, L / 100);
    g.lineJoin = 'round';
    const vane = new Path2D('M3 -26C-6 -40 -10 -58 -5 -78C-3 -90 4 -98 12 -103C15 -94 17 -84 16 -73L12 -70L15.5 -66C14 -54 10 -40 5 -28Z');
    g.shadowColor = 'rgba(5, 4, 8, .6)';
    g.shadowBlur = 8;
    g.shadowOffsetY = 5;
    g.strokeStyle = '#120d15';
    g.lineWidth = 3.4;
    g.stroke(vane);
    g.shadowColor = 'transparent';
    const c = g.createLinearGradient(-10, -60, 17, -60);
    c.addColorStop(0, '#fffaf0');
    c.addColorStop(.52, '#e9dfc8');
    c.addColorStop(1, '#b7a98c');
    g.fillStyle = c;
    g.fill(vane);
    g.strokeStyle = 'rgba(120, 104, 84, .45)';
    g.lineWidth = .9;
    for (let i = 0; i < 9; i++) {
        const Y = -34 - i * 7;
        g.beginPath();
        g.moveTo(3 + i * .7, Y);
        g.lineTo(-5 + i * .9, Y - 8);
        g.moveTo(3 + i * .7, Y);
        g.lineTo(10 + i * .8, Y - 7);
        g.stroke();
    }
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(1, -50, 11, -100);
    g.strokeStyle = '#120d15';
    g.lineWidth = 4;
    g.stroke();
    g.strokeStyle = '#d8c49a';
    g.lineWidth = 2.2;
    g.stroke();
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(-1.6, -9);
    g.lineTo(2.2, -9);
    g.closePath();
    g.fillStyle = '#2a1d2c';
    g.fill();
    g.restore();
}
export const scribed = {
    id: 'goods.scribe',
    when: (n) => (cmd(n, 'item.write') ? changed(n, (x, y) => (y.sp || '') !== (x.sp || '')) : null),
    pre: ({ app }, { uid }) => { const n = card(app, uid); return { at: spots(app), pic: n && shot(n) }; },
    post: ({ app }, { uid }, was) => {
        const veil = (v) => { const n = card(app, uid); if (n)
            n.style.opacity = v ? '0' : ''; };
        veil(true);
        const off = () => veil(false);
        return { drop: off, go: () => {
                const S = stage(app, { end: off }), g = S.g, tile = card(app, uid), a = was.at[uid], pic = was.pic;
                if (!tile || !a || !pic) {
                    off();
                    return;
                }
                const room = tile.closest('.melt');
                if (room) {
                    const r = tile.getBoundingClientRect(), v = room.getBoundingClientRect();
                    room.scrollTop += Math.max(0, r.bottom + 70 - v.bottom) - Math.max(0, v.top + 40 - r.top);
                }
                const p = S.at(tile), MOVE = Math.hypot(p.x - a.x, p.y - a.y) > 4 ? 360 : 60, L1 = MOVE + 200, LINE = 330, END = L1 + LINE * 2 + 330, fresh = (veil(false), shot(tile));
                slide(S, was.at, [uid], 0);
                const show = S.hide(tile);
                let done = false;
                S.run((t) => {
                    const f = both(part(t, 0, MOVE)), x = mix(a.x, p.x, f), y = mix(a.y, p.y, f), l = x - p.w / 2, top = y - p.h / 2, half = p.h * .56;
                    const q1 = part(t, L1, L1 + LINE), q2 = part(t, L1 + LINE + 60, L1 + LINE * 2 + 60), w0 = 24;
                    if (!done) {
                        g.drawImage(pic.canvas, l, top, p.w, p.h);
                        if (fresh && t > L1)
                            for (const [q, y0, h0] of [[q1, 0, half], [q2, half, p.h - half]]) {
                                if (q <= 0)
                                    continue;
                                const x1 = w0 + (p.w - w0) * q;
                                g.save();
                                g.beginPath();
                                g.rect(l, top + y0, x1, h0);
                                g.clip();
                                g.clearRect(l, top + y0, x1, h0);
                                g.drawImage(fresh.canvas, l, top, p.w, p.h);
                                g.restore();
                            }
                    }
                    const down = both(part(t, L1 - 170, L1)), up = inn(part(t, END - 260, END), 1.6), row = q2 > 0 ? 1 : 0, q = row ? q2 : q1, hop = Math.sin(part(t, L1 + LINE, L1 + LINE + 60) * Math.PI);
                    const nx = l + w0 + (p.w - w0 - 12) * (q2 > 0 ? q2 : t > L1 + LINE ? 1 - part(t, L1 + LINE, L1 + LINE + 60) : q1), ny = top + (row ? p.h * .8 : p.h * .42) + Math.sin(q * 34) * 3.2 * (q > 0 && q < 1 ? 1 : 0) - hop * 14;
                    if (t > L1 - 170) {
                        quill(g, nx + 60 * (1 - down) + 120 * up, ny - 90 * (1 - down) - 170 * up, .5 + Math.sin(q * 34) * .06, 92);
                        if (q > 0 && q < 1 && Math.random() < .35)
                            S.crumb(nx, ny, rnd(-30, 50), rnd(-50, 10), { ramp: [[1, '#1c1420']], fall: 500, r: rnd(.6, 1.5), life: rnd(.2, .35) });
                    }
                    if (q2 >= 1 && !done) {
                        done = true;
                        show();
                        press(S, tile, .5);
                        warm(S, tile);
                    }
                    return t < END && clamp(q) >= 0;
                });
            } };
    },
};
