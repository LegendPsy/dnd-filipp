// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/things.js
import { stage, clamp, part, mix, inn, out, both, rnd, RAMP, shove, press, warm, seen, oldParts, holdParts } from './kit.js';
import { shot } from './shot.js';
import { PART_WAYS } from './parts/index.js';
import { COINS } from '../../format/dict.js';
export const items = (hero) => { var _a; return (((_a = hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []); };
export const card = (app, uid) => seen(app, `.sheet-pane .ft-card[data-uid="${uid}"]`);
const byClass = (list, c) => list.find((x) => x.n.classList.contains(c));
export const lb = (rules, it) => { var _a, _b, _c, _d; const r = ((_a = rules.items) === null || _a === void 0 ? void 0 : _a[it.id]) || {}; return ((_d = (_c = (_b = r.lb) !== null && _b !== void 0 ? _b : r.w) !== null && _c !== void 0 ? _c : r.weight) !== null && _d !== void 0 ? _d : 1) * (it.n || 1); };
const PLATE = new Path2D('M-.5 -.42Q-.5 -.55 -.38 -.55H.38Q.5 -.55 .5 -.42V.14C.5 .4 .2 .54 0 .62C-.2 .54 -.5 .4 -.5 .14Z');
function plate(g, x, y, w, turn, a = 1) {
    g.save();
    g.globalAlpha = a;
    g.translate(x, y);
    g.rotate(turn);
    g.scale(w, w);
    const c = g.createLinearGradient(-.4, -.55, .4, .6);
    c.addColorStop(0, '#fff6d8');
    c.addColorStop(.3, '#e3cfa4');
    c.addColorStop(.52, '#9d8460');
    c.addColorStop(1, '#5d4a3a');
    g.fillStyle = c;
    g.fill(PLATE);
    g.save();
    g.clip(PLATE);
    g.fillStyle = 'rgba(40, 28, 26, .28)';
    g.fillRect(0, -.6, .6, 1.3);
    g.restore();
    g.save();
    g.scale(.74, .74);
    g.strokeStyle = 'rgba(38, 26, 24, .55)';
    g.lineWidth = .05;
    g.stroke(PLATE);
    g.translate(-.03, -.03);
    g.strokeStyle = 'rgba(255, 248, 226, .55)';
    g.lineWidth = .03;
    g.stroke(PLATE);
    g.restore();
    g.fillStyle = '#fff6d8';
    for (const [x1, y1] of [[-.38, -.43], [.38, -.43], [0, .48]]) {
        g.beginPath();
        g.arc(x1, y1, .045, 0, 6.29);
        g.fill();
    }
    g.strokeStyle = '#120d15';
    g.lineWidth = .07;
    g.lineJoin = 'round';
    g.stroke(PLATE);
    g.restore();
}
export function guard(S, part0, up, at, from) {
    const badge = seen(S.app, '.vit-ac');
    if (!part0 || !badge)
        return { end: 0, step: () => { } };
    const HIT = at + (up ? 330 : 40), b = S.at(badge), a0 = from();
    let hit = false;
    const chips = [[-.3, -1], [.25, -.6]];
    return { end: HIT + (up ? 260 : 620), step: (t) => {
            if (up && t >= at && t < HIT + 200) {
                const q = inn(part(t, at, HIT), 1.9), x = mix(a0.x, b.x, both(part(t, at, HIT))), y = mix(a0.y, b.y, q) - Math.sin(part(t, at, HIT) * Math.PI) * 60;
                plate(S.g, x, y, mix(26, b.w + 6, q) + Math.sin(part(t, at, HIT) * Math.PI) * 26, (1 - q) * -.9, 1 - part(t, HIT, HIT + 200));
            }
            if (!up && t >= HIT) {
                const s = (t - HIT) / 1000;
                plate(S.g, b.x + 46 * s, b.y - 60 * s + 1500 * s * s, b.w + 4, s * 2.2, 1 - part(t, HIT + 420, HIT + 620));
            }
            if (!hit && t >= HIT) {
                hit = true;
                part0.turn();
                warm(S, badge);
                S.move(badge, up
                    ? [{ transform: 'none' }, { transform: 'scale(1.2, .82) translateY(4px)', offset: .16 }, { transform: 'scale(.95, 1.08)', offset: .44 }, { transform: 'none' }]
                    : [{ transform: 'none' }, { transform: 'rotate(-9deg) translateY(-3px)', offset: .25 }, { transform: 'rotate(5deg)', offset: .6 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
                if (up)
                    shove(S, b, { push: 9, far: 130, skip: (n) => n.classList.contains('ch-pic') });
                for (const [vx, vy] of up ? Array.from({ length: 22 }, () => [rnd(-1, 1), rnd(-1, .6)]) : chips)
                    S.crumb(b.x + vx * b.w * .4, b.y + vy * b.h * .4, vx * rnd(120, 340), vy * rnd(100, 320), { ramp: RAMP.steel });
            }
        } };
}
const shelf = (app) => ([...app.querySelectorAll('.sheet-pane .ft-card[data-uid]')].map((n) => [(n).dataset.uid || '', n]))
    .concat(([...app.querySelectorAll('.sheet-pane .part-h')].filter((n) => !n.closest('.party-tab')).map((n) => ['head:' + (n.querySelector('.part-h-n') || n).textContent, n])));
export function slide(S, was, skip, delay) {
    for (const [uid, n] of shelf(S.app)) {
        const o = was[uid];
        if (!o || skip.includes(uid) || !n.getClientRects().length)
            continue;
        const p = S.at(n), dx = o.x - p.x, dy = o.y - p.y;
        if (Math.abs(dx) + Math.abs(dy) < 3)
            continue;
        S.move(n, [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: `translate(${-dx * .03}px, ${-dy * .03}px)`, offset: .75 }, { transform: 'none' }], { duration: 300, delay, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'backwards' });
    }
}
export function spots(app) {
    const o = app.getBoundingClientRect();
    const m = {};
    for (const [uid, n] of shelf(app)) {
        const r = n.getBoundingClientRect();
        if (r.width)
            m[uid] = { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 };
    }
    return m;
}
export function drop(S, n, from, at, k, land) {
    const p = S.at(n), pic = shot(n), show = S.hide(n), HIT = at + 300 + 40 * k, turn = from.x > p.x ? .16 : -.16, up = Math.min(p.y, from.y) - 46 - 20 * k;
    const fly = (t) => {
        const q = part(t, at, HIT);
        if (!pic || q <= 0 || q >= 1)
            return;
        const s = q < .7 ? mix(.3, 1.24, out(q / .7)) : mix(1.24, 1, inn((q - .7) / .3));
        S.g.save();
        S.g.globalAlpha = Math.min(1, q * 6);
        S.g.translate(mix(from.x, p.x, both(q)), (1 - q) ** 2 * from.y + 2 * q * (1 - q) * up + q * q * p.y);
        S.g.rotate(turn * Math.sin(q * Math.PI));
        S.g.scale(s, s);
        S.g.shadowColor = 'rgba(5, 4, 8, .55)';
        S.g.shadowBlur = 14 * s;
        S.g.shadowOffsetY = 26 * (s - .9);
        S.g.drawImage(pic.canvas, -p.w / 2, -p.h / 2, p.w, p.h);
        S.g.restore();
    };
    S.when(HIT, () => {
        show();
        S.move(n, [{ transform: 'scale(1)' }, { transform: `scale(${1 + .05 * k}, ${1 - .13 * k})`, offset: .2 }, { transform: `scale(${1 - .02 * k}, ${1 + .04 * k})`, offset: .55 }, { transform: 'none' }], { duration: 280, easing: 'ease-out' });
        shove(S, p, { push: 11 * k, far: 130 + 60 * k, skip: (x) => x === n });
        for (let i = 0; i < 10 + 12 * k; i++) {
            const s = Math.random() < .5 ? -1 : 1;
            S.crumb(p.x + s * rnd(p.w * .3, p.w * .5), p.y + p.h / 2 - 3, s * rnd(30, 170) * k, rnd(-120, -10) * k, { ramp: RAMP.paper, fall: 500, r: rnd(.5, 1.6), len: .004, life: rnd(.25, .5) });
        }
        land();
    });
    return { at: HIT, fly };
}
const COIN = ({ pp: ['#f2f6fb', '#b9c6d6', '#66758a'], gp: ['#fff0bd', '#eeb94e', '#8b5a22'], ep: ['#f3efcf', '#cdbf86', '#7d6c3e'], sp: ['#ffffff', '#c6c9d2', '#6d707d'], cp: ['#ffd7b0', '#cf7f4d', '#743b20'] });
function coin(g, x, y, r, a, c) {
    const k = Math.cos(a), w = Math.max(.14, Math.abs(k));
    g.save();
    g.translate(x, y);
    g.rotate(-.35);
    g.fillStyle = c[2];
    g.strokeStyle = '#120d15';
    g.lineWidth = 1.4;
    g.beginPath();
    g.ellipse(0, 1.7 * (1 - w) + .8, r, r * w + 1, 0, 0, 6.29);
    g.stroke();
    g.fill();
    const l = g.createLinearGradient(-r, -r, r, r);
    l.addColorStop(0, c[0]);
    l.addColorStop(.55, c[1]);
    l.addColorStop(1, c[2]);
    g.fillStyle = l;
    g.beginPath();
    g.ellipse(0, 0, r, r * w, 0, 0, 6.29);
    g.fill();
    if (w > .4) {
        g.strokeStyle = c[2];
        g.globalAlpha = .6;
        g.lineWidth = 1;
        g.beginPath();
        g.ellipse(0, 0, r * .66, r * .66 * w, 0, 0, 6.29);
        g.stroke();
    }
    g.restore();
}
const KIND = ['pp', 'gp', 'ep', 'sp', 'cp'];
const cash = (h) => { var _a; return ((_a = h.bag) === null || _a === void 0 ? void 0 : _a.money) || {}; };
export const money = {
    id: 'things.money', more: true,
    when: ({ a, b, cmds, app }) => {
        if (cmds.some((c) => c.t === 'cast'))
            return null;
        const d = KIND.map((k) => ({ k, n: (cash(b.hero)[k] || 0) - (cash(a.hero)[k] || 0) })).filter((x) => x.n);
        if (d.length > 1 && !d.reduce((s, x) => s + x.n * COINS[x.k], 0))
            return null;
        return d.length && seen(app, '.b2-money') ? d : null;
    },
    pre: ({ app }) => oldParts(app, '.b2-money, .b2-load'),
    post: ({ a, app }, d, was) => {
        const h = holdParts(app, was, '.b2-money, .b2-load');
        const purse = byClass(h.list, 'b2-money'), load = byClass(h.list, 'b2-load');
        if (!purse) {
            h.drop();
            return null;
        }
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, tile = purse.n, p = S.at(tile);
                const all = [];
                for (const { k, n } of d) {
                    const c = Math.min(9, Math.max(2, Math.round(Math.abs(n) ** .7)));
                    for (let i = 0; i < c; i++)
                        all.push({ k, up: n > 0, t0: 0, x: rnd(.3, .86), sp: rnd(.016, .026) * (Math.random() < .5 ? -1 : 1), done: false, hop: false });
                }
                all.forEach((c, i) => { c.t0 = i * Math.min(60, 420 / all.length); });
                const FLY = 400, HOP = 170, ROLL = 150;
                const pile = (k) => { const ic = tile.querySelector(`.bg-cn-${k} .bg-cn-ic`) || tile.querySelector('.bg-cn-ic'); return ic ? S.at(ic) : { x: p.l + 20, y: p.y, w: 18, h: 18, l: 0, t: 0 }; };
                const count = (k) => {
                    const mine = all.filter((c) => c.k === k), n = (d.find((x) => x.k === k)).n, b = tile.querySelector(`.bg-cn-${k} b`);
                    if (b && !purse.on)
                        b.textContent = `${(cash(a.hero)[k] || 0) + Math.round(n * mine.filter((c) => c.done).length / mine.length)}`;
                };
                S.run((t) => {
                    for (const c of all) {
                        const s = t - c.t0;
                        if (s < 0 || c.done && !(!c.up && s < 620))
                            continue;
                        const to = pile(c.k), r = 8.5;
                        if (c.up) {
                            const x1 = p.l + p.w * c.x, y1 = p.t + p.h * .62;
                            if (s < FLY) {
                                const q = s / FLY;
                                coin(g, mix(S.w + 24, x1, q), mix(p.t - 120, y1, inn(q, 2)) - Math.sin(q * Math.PI) * 26, r, s * c.sp, COIN[c.k]);
                            }
                            else {
                                if (!c.hop) {
                                    c.hop = true;
                                    S.move(tile, [{ transform: 'none' }, { transform: 'translateY(3px) scale(1.006, .955)', offset: .3 }, { transform: 'none' }], { duration: 130, easing: 'ease-out' });
                                    for (let i = 0; i < 3; i++)
                                        S.crumb(x1, y1 + 6, rnd(-90, 90), rnd(-140, -30), { r: rnd(.4, 1) });
                                }
                                const j = s - FLY;
                                if (j < HOP) {
                                    const q = j / HOP;
                                    coin(g, mix(x1, mix(x1, to.x, .35), q), y1 - Math.sin(q * Math.PI) * 17, r, (FLY + j) * c.sp, COIN[c.k]);
                                }
                                else if (j < HOP + ROLL) {
                                    const q = both((j - HOP) / ROLL);
                                    coin(g, mix(mix(x1, to.x, .35), to.x, q), mix(y1, to.y, q), mix(r, to.w / 2, q), 0, COIN[c.k]);
                                }
                                else {
                                    c.done = true;
                                    count(c.k);
                                    S.move(pileEl(tile, c.k), [{ transform: 'none' }, { transform: 'scale(1.24)', offset: .3 }, { transform: 'none' }], { duration: 150 });
                                }
                            }
                        }
                        else {
                            if (!c.done) {
                                c.done = true;
                                count(c.k);
                                S.move(tile, [{ transform: 'none' }, { transform: 'translateY(-3px)', offset: .4 }, { transform: 'none' }], { duration: 150, easing: 'ease-out' });
                            }
                            const q = s / 620;
                            if (q < 1)
                                coin(g, mix(to.x, S.w + 40, q ** 1.15), to.y - 190 * q + 470 * q * q * (.5 + c.x * .5), r, s * c.sp, COIN[c.k]);
                        }
                    }
                    if (all.every((c) => c.done) && !purse.on) {
                        purse.turn();
                        load === null || load === void 0 ? void 0 : load.turn();
                        warm(S, purse.n);
                        if (load)
                            press(S, load.n, all[0].up ? .4 : -.3);
                    }
                    return !all.every((c) => c.done && t - c.t0 > (c.up ? 0 : 620)) || t < 500;
                });
            } };
    },
};
const pileEl = (tile, k) => tile.querySelector(`.bg-cn-${k} .bg-cn-ic`) || tile.querySelector('.bg-cn-ic');
export const PARTS = '.b2-load, .vit-ac';
export const found = {
    id: 'things.found', more: true,
    when: ({ a, b, app, cmds }) => {
        if (cmds.some((c) => c.t === 'party.move'))
            return null;
        const was = new Map(items(a.hero).map((x) => [x.uid, x.n || 1])), now = items(b.hero).filter((x) => (x.n || 1) > (was.get(x.uid) || 0));
        return now.length && b.tab === 'bag' && seen(app, '.go-add, .b2-load') ? now : null;
    },
    pre: ({ app }) => ({ parts: oldParts(app, PARTS), at: spots(app) }),
    post: ({ app, rules }, d, was) => {
        const h = holdParts(app, was.parts, PARTS);
        const tiles = d.map((x) => ({ x, n: card(app, x.uid) })).filter((x) => x.n).slice(0, 5);
        if (!tiles.length) {
            h.drop();
            return null;
        }
        const hid = tiles.filter((x) => !was.at[x.x.uid]).map((x) => x.x.uid);
        const veil = (on) => { for (const uid of hid) {
            const n = card(app, uid);
            if (n)
                n.style.opacity = on ? '0' : '';
        } };
        veil(true);
        const off = () => { veil(false); h.drop(); };
        return { drop: off, go: () => {
                const S = stage(app, { end: off }), src = seen(app, '.go-add'), s = src ? S.at(src) : { x: S.w - 70, y: S.h * .24 };
                press(S, src, .6);
                slide(S, was.at, hid, 0);
                veil(false);
                let end = 0;
                const air = [];
                tiles.forEach(({ x }, i) => {
                    const n = (card(app, x.uid)), k = clamp(.45 + Math.sqrt(lb(rules, x)) * .28, .5, 1.6);
                    const d1 = drop(S, n, s, 40 + i * 110, k, () => {
                        if (i < tiles.length - 1)
                            return;
                        const l = byClass(h.list, 'b2-load');
                        if (!l)
                            return;
                        l.turn();
                        S.move(l.n, [{ transform: 'none' }, { transform: `translateY(${3 + 5 * k}px) scale(1, ${1 - .08 * k})`, offset: .25 }, { transform: 'translateY(-1px)', offset: .6 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
                        warm(S, l.n);
                    });
                    end = d1.at;
                    air.push(d1.fly);
                });
                S.run((t) => { for (const f of air)
                    f(t); return t < end + 420; });
            } };
    },
};
export const worn = {
    id: 'things.worn',
    when: ({ a, b, cmds }) => {
        var _a, _b, _c, _d;
        if (cmds.some((c) => c.t === 'use' && PART_WAYS[c.act]))
            return null;
        if ((((_b = (_a = a.hero.state) === null || _a === void 0 ? void 0 : _a.form) === null || _b === void 0 ? void 0 : _b.id) || '') !== (((_d = (_c = b.hero.state) === null || _c === void 0 ? void 0 : _c.form) === null || _d === void 0 ? void 0 : _d.id) || ''))
            return null;
        const was = new Map(items(a.hero).map((x) => [x.uid, x.eq || ''])), on = items(b.hero).filter((x) => x.eq && was.get(x.uid) !== x.eq).map((x) => x.uid);
        return on.length ? { on, ac: b.sheet.ac - a.sheet.ac } : null;
    },
    pre: ({ app }) => ({ parts: oldParts(app, PARTS), at: spots(app) }),
    post: ({ app, b }, { on, ac }, was) => {
        const h = holdParts(app, was.parts, PARTS), gear = b.tab === 'gear' || b.tab === 'bag';
        const veil = (v) => { if (gear)
            for (const uid of on) {
                const n = card(app, uid);
                if (n)
                    n.style.opacity = v ? '0' : '';
            } };
        veil(true);
        const off = () => { veil(false); h.drop(); };
        return { drop: off, go: () => {
                const S = stage(app, { end: off }), bag = seen(app, '.tabbar .tab.is-on .tab-rev, .tabbar .tab.is-on'), s = bag ? S.at(bag) : { x: S.w / 2, y: S.h };
                const n = gear ? card(app, on[0]) : null;
                slide(S, was.at, on, 0);
                veil(false);
                let hit = 60;
                S.move(bag, [{ transform: 'none' }, { transform: 'scale(1.35)', offset: .35 }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });
                const air = n ? drop(S, n, was.at[on[0]] || s, 30, 1, () => { }) : null;
                if (air)
                    hit = air.at;
                const f = n ? S.at(n) : s, up = guard(S, byClass(h.list, 'vit-ac'), ac > 0, hit + 60, () => ({ x: f.x, y: f.y }));
                S.run((t) => { air === null || air === void 0 ? void 0 : air.fly(t); up.step(t); return t < Math.max(hit + 380, up.end); });
            } };
    },
};
export const gone = {
    id: 'things.gone',
    when: ({ a, b, cmds }) => {
        var _a, _b, _c, _d;
        if ((((_b = (_a = a.hero.state) === null || _a === void 0 ? void 0 : _a.form) === null || _b === void 0 ? void 0 : _b.id) || '') !== (((_d = (_c = b.hero.state) === null || _c === void 0 ? void 0 : _c.form) === null || _d === void 0 ? void 0 : _d.id) || ''))
            return null;
        const now = new Map(items(b.hero).map((x) => [x.uid, x])), x = items(a.hero).find((y) => !now.has(y.uid) || y.eq && !now.get(y.uid).eq);
        if (x && cmds.some((c) => (c.t === 'cast' && !now.has(x.uid)) || (c.t === 'use' && PART_WAYS[c.act])))
            return null;
        return x ? { uid: x.uid, lost: !now.has(x.uid), ac: b.sheet.ac - a.sheet.ac } : null;
    },
    pre: ({ app }, { uid }) => { const n = card(app, uid); return { parts: oldParts(app, PARTS), at: spots(app), pic: n && shot(n) }; },
    post: ({ app }, { uid, lost, ac }, was) => {
        const h = holdParts(app, was.parts, PARTS);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, o = app.getBoundingClientRect(), p = was.pic;
                const bag = seen(app, '.tabbar .tab.is-on .tab-rev, .tabbar .tab.is-on'), s = bag ? S.at(bag) : { x: S.w / 2, y: S.h };
                slide(S, was.at, [uid], 90);
                const down = guard(S, byClass(h.list, 'vit-ac'), ac > 0, 40, () => ({ x: S.w / 2, y: S.h * .5 }));
                let eased = false;
                S.run((t) => {
                    if (p) {
                        const x0 = p.l - o.left + p.w / 2, y0 = p.t - o.top + p.h / 2, q = part(t, 20, 430), e = inn(q, 2.1);
                        g.save();
                        if (lost) {
                            g.translate(x0 + 40 * q, y0 - 90 * q + 900 * e);
                            g.rotate(q * 1.1);
                        }
                        else {
                            g.translate(mix(x0, s.x, both(q)), mix(y0, s.y, e) - Math.sin(q * Math.PI) * 34);
                            g.rotate(Math.sin(q * Math.PI) * .2);
                            const k = mix(1, .16, e);
                            g.scale(k, k);
                        }
                        if (q < 1)
                            g.drawImage(p.canvas, -p.w / 2, -p.h / 2, p.w, p.h);
                        g.restore();
                    }
                    if (t > 400 && !eased) {
                        eased = true;
                        const l = byClass(h.list, 'b2-load');
                        if (!lost)
                            S.move(bag, [{ transform: 'none' }, { transform: 'translateY(3px) scale(1.2, .85)', offset: .3 }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });
                        if (l) {
                            l.turn();
                            S.move(l.n, [{ transform: 'none' }, { transform: 'translateY(-5px)', offset: .35 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
                            warm(S, l.n);
                        }
                    }
                    down.step(t);
                    return t < Math.max(640, down.end);
                });
            } };
    },
};
export const attuned = {
    id: 'things.attuned',
    when: ({ a, b, app }) => { const was = new Set(items(a.hero).filter((x) => x.att).map((x) => x.uid)), x = items(b.hero).find((y) => y.att && !was.has(y.uid)); return x && card(app, x.uid) ? { uid: x.uid, ac: b.sheet.ac - a.sheet.ac } : null; },
    pre: ({ app }) => oldParts(app, `${PARTS}, .ft-card, .g2-pips`),
    post: ({ app }, { uid, ac }, was) => {
        const h = holdParts(app, was, `${PARTS}, .ft-card, .g2-pips`);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, heart = seen(app, '.hp-seal'), tile = (card(app, uid));
                const c = heart ? S.at(heart) : { x: S.w - 60, y: 40 }, p = S.at(tile), to = { x: p.l + p.w - 12, y: p.y }, REACH = 330, B1 = 360, HIT = 560, B2 = 700, FLY = 720, LAND = 960, END = 1300;
                const bend = { x: Math.max(c.x, to.x) + 30, y: mix(c.y, to.y, .55) };
                const at = (q) => ({ x: (1 - q) ** 2 * c.x + 2 * q * (1 - q) * bend.x + q * q * to.x, y: (1 - q) ** 2 * c.y + 2 * q * (1 - q) * bend.y + q * q * to.y });
                const beat = () => S.move(heart, [{ transform: 'none' }, { transform: 'scale(1.24)', offset: .25 }, { transform: 'scale(.96)', offset: .6 }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
                S.when(B1, beat);
                S.when(B2, beat);
                const pips = h.list.find((x) => x.n.classList.contains('g2-pips'));
                let sock = null;
                S.when(HIT, () => {
                    for (const x of h.list)
                        if (x.n.classList.contains('ft-card'))
                            x.turn();
                    press(S, card(app, uid), 1);
                    warm(S, card(app, uid));
                    shove(S, p, { push: 7, far: 120, skip: (n) => n === tile });
                    for (let i = 0; i < 18; i++) {
                        const a = rnd(0, 6.28), v = rnd(60, 230);
                        S.crumb(to.x, to.y, Math.cos(a) * v, Math.sin(a) * v, { r: rnd(.5, 1.3) });
                    }
                });
                const up = guard(S, byClass(h.list, 'vit-ac'), ac > 0, LAND - 60, () => to);
                let lit = false;
                S.run((t) => {
                    const q = out(part(t, 20, REACH), 1.8), back = inn(part(t, B2 + 120, B2 + 460), 1.8), k = 1 + .5 * Math.sin(t / 60) * (1 - q);
                    if (back < 1)
                        for (const [w, col] of ([[6, 'rgba(255, 214, 130, .16)'], [3.4, 'rgba(18, 13, 21, .55)'], [1.9, '#f6dca3']])) {
                            g.strokeStyle = col;
                            g.lineWidth = w;
                            g.lineCap = 'round';
                            g.beginPath();
                            for (let i = 0; i <= 30; i++) {
                                const f = i / 30 * q * (1 - back), z = at(f);
                                const y = z.y + Math.sin(f * 14 + t / 40) * 5 * (1 - q) * k;
                                if (i)
                                    g.lineTo(z.x, y);
                                else
                                    g.moveTo(z.x, y);
                            }
                            g.stroke();
                        }
                    for (const [b0, b1] of [[B1 + 30, HIT]]) {
                        const f = part(t, b0, b1);
                        if (f > 0 && f < 1) {
                            const z = at(f);
                            S.light(z.x, z.y, 34, .8);
                            g.fillStyle = '#fff6d8';
                            g.beginPath();
                            g.ellipse(z.x, z.y, 6, 4.4, 0, 0, 6.29);
                            g.fill();
                        }
                    }
                    if (pips && t >= FLY && t < LAND) {
                        if (!sock) {
                            const row = [...pips.n.querySelectorAll('.rs-cost')];
                            const free = row.find((x) => !x.classList.contains('is-on')) || row[0];
                            sock = free ? S.at(free) : S.at(pips.n);
                        }
                        const f = part(t, FLY, LAND), x = mix(to.x, sock.x, both(f)), y = mix(to.y, sock.y, both(f)) - Math.sin(f * Math.PI) * 26, r = 6 + 5 * Math.sin(f * Math.PI);
                        g.save();
                        g.translate(x, y);
                        g.rotate(f * Math.PI);
                        g.beginPath();
                        g.moveTo(0, -r);
                        g.lineTo(r, 0);
                        g.lineTo(0, r);
                        g.lineTo(-r, 0);
                        g.closePath();
                        g.strokeStyle = '#120d15';
                        g.lineWidth = 2;
                        g.stroke();
                        g.fillStyle = '#f6dca3';
                        g.fill();
                        g.fillStyle = '#fff6d8';
                        g.beginPath();
                        g.moveTo(0, -r);
                        g.lineTo(0, r);
                        g.lineTo(-r, 0);
                        g.fill();
                        g.restore();
                    }
                    if (t >= LAND && !lit) {
                        lit = true;
                        pips === null || pips === void 0 ? void 0 : pips.turn();
                        if (pips) {
                            press(S, pips.n, 1);
                            warm(S, pips.n);
                        }
                    }
                    up.step(t);
                    return t < Math.max(END, up.end);
                });
            } };
    },
};
