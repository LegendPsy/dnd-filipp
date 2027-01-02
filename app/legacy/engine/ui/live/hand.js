// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/hand.js
import { stage, clamp, part, mix, inn, out, both, rnd, RAMP, shove, press, warm, seen, oldParts, holdParts, tiles, can } from './kit.js';
import { shot } from './shot.js';
import { card, lb, slide, spots, PARTS } from './things.js';
const TILE = `${PARTS}, .ft-card`;
const ROWS = '.party-tab :is(.party-m, .pk-row, .num-t, .party-add, .party-head .party-t)';
const moved = (cmds) => (cmds.find((c) => c.t === 'party.move'));
const air = new Set();
const rowOf = (app, op) => (op ? seen(app, `.party-sent [data-op="${op}"]`) : null);
export function awaits(row, op) { row.dataset.op = op; if (air.has(op))
    row.style.opacity = '0'; }
const lands = (app, op) => { air.delete(op); const r = rowOf(app, op); if (r)
    r.style.opacity = ''; };
const matePic = (app, seat) => (seat ? seen(app, `.party-tab .party-m[data-seat="${seat}"]`) : null);
const doorOf = (app, to) => seen(app, to === 'party' ? '.tabbar .tab[data-tab="party"]' : '.tabbar .tab[data-tab="bag"]') || (to === 'bag' ? seen(app, '.tabbar .tab[data-tab="gear"]') : null);
const onView = (S, n) => { if (!n)
    return false; const p = S.at(n), bar = seen(S.app, '.tabbar'), b = bar ? S.at(bar) : null, foot = b && b.w > b.h && b.t > S.h / 2 ? b.t : S.h; return p.y > 40 && p.y < foot - 8; };
function picture(app, make) {
    const pane = app.querySelector('.sheet-pane') || app, box = document.createElement('div'), t = make();
    box.style.cssText = 'position:absolute;left:0;top:0;width:168px;pointer-events:none;z-index:-1';
    t.style.width = '168px';
    box.append(t);
    pane.append(box);
    const p = shot(t);
    box.remove();
    return p;
}
const SOFT = 14;
function shaded(pic) {
    const k = pic.canvas.width / pic.w, c = document.createElement('canvas'), g = (c.getContext('2d'));
    c.width = Math.ceil((pic.w + SOFT * 2) * k);
    c.height = Math.ceil((pic.h + SOFT * 2) * k);
    g.shadowColor = 'rgba(5, 4, 8, .5)';
    g.shadowBlur = 7 * k;
    g.shadowOffsetY = 4 * k;
    g.drawImage(pic.canvas, SOFT * k, SOFT * k);
    return c;
}
const heft = (rules, d) => clamp(.45 + Math.sqrt(lb(rules, { ...d.it, n: d.n })) * .28, .5, 1.6);
function push(S, pic, a, b, o) {
    var _a, _b, _c;
    const face = shaded(pic);
    const { k } = o, g = S.g, dx = b.x - a.x, dy = b.y - a.y, far = Math.hypot(dx, dy) || 1, ux = dx / far, uy = dy / far;
    const PUSH = o.rise ? 0 : 150, GO = o.at + PUSH, HIT = GO + clamp(250 + far * .42, 300, 620) * (.84 + .22 * k), k0 = (_a = o.from) !== null && _a !== void 0 ? _a : 1, k1 = (_b = o.to) !== null && _b !== void 0 ? _b : 1, spin = (dx < 0 ? -1 : 1) * .13 / k;
    const way = (t) => { const q = part(t, GO, HIT); return mix(q, out(q, 2), .72); };
    const size = (q) => mix(k0, k1, both(q)) * (o.rise ? mix(.3, 1, out(clamp(q / .3), 2)) : 1) * (o.sink ? mix(1, .24, inn(clamp((q - .76) / .24), 1.5)) : 1);
    const half = pic.w * .5 * Math.max(k0, k1), when = (q) => { for (let t = GO; t < HIT; t += 8)
        if (way(t) >= q)
            return t; return HIT; };
    for (const n of new Set([...tiles(S.app), ...(S.app.querySelectorAll(ROWS))])) {
        if (((_c = o.skip) === null || _c === void 0 ? void 0 : _c.call(o, n)) || !n.getClientRects().length)
            continue;
        const p = S.at(n), rx = p.x - a.x, ry = p.y - a.y, along = rx * ux + ry * uy, side = ry * ux - rx * uy, reach = half + (Math.abs(ux) * p.h + Math.abs(uy) * p.w) / 2;
        if (along < 20 || along > far - 14 || Math.abs(side) > reach)
            continue;
        const s = side < 0 ? -1 : 1, off = Math.min(1, Math.abs(side) / reach), f = (3 + 6 * off) * k * (1 - off * .55), t0 = when(clamp((along - half * .6) / far));
        const x = -uy * s * f * off + ux * f * .5, y = ux * s * f * off + uy * f * .5, sag = 1 - .03 * k * (1 - off);
        S.move(n, [{ transform: 'none' }, { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${sag.toFixed(3)})`, offset: .3 }, { transform: `translate(${(-x * .2).toFixed(1)}px, ${(-y * .2).toFixed(1)}px)`, offset: .68 }, { transform: 'none' }], { duration: 300 + 90 * k, delay: t0, easing: 'ease-out' });
    }
    let gone = 0, hit = false, was = a;
    return { hit: HIT, fly(t) {
            if (o.rise && t < o.at)
                return;
            if (t >= HIT) {
                if (!hit) {
                    hit = true;
                    o.hit();
                }
                return;
            }
            const q = way(t), pull = part(t, o.at, GO), back = PUSH ? Math.sin(pull * Math.PI * .5) * 9 * (1 - part(t, GO, GO + 70)) : 0, sag = PUSH ? 1 - .06 * both(part(t, o.at, o.at + 90)) * (1 - part(t, GO, GO + 90)) : 1;
            const x = a.x + dx * q - ux * back, y = a.y + dy * q - uy * back, z = size(q), step = Math.hypot(x - was.x, y - was.y);
            if (t >= GO) {
                was = { x, y };
                gone += step;
            }
            for (; gone > 13 / k; gone -= 13 / k) {
                const e = rnd(-1, 1);
                S.crumb(x - uy * half * z * e - ux * 12, y + ux * half * z * e * .5 + pic.h * z * .4, ux * rnd(10, 90) + rnd(-26, 26), uy * rnd(10, 90) + rnd(-50, 6), { ramp: RAMP.paper, fall: 260, r: rnd(.4, 1.1 + .4 * k), len: .004, life: rnd(.25, .5) });
            }
            g.save();
            g.translate(x, y);
            g.rotate(spin * Math.sin(q * Math.PI));
            g.scale(z, z * sag);
            g.globalAlpha = o.rise ? part(t, GO, GO + 50) : 1;
            g.drawImage(face, -pic.w / 2 - SOFT, -pic.h / 2 - SOFT, pic.w + SOFT * 2, pic.h + SOFT * 2);
            g.drawImage(pic.canvas, -pic.w / 2, -pic.h / 2, pic.w, pic.h);
            g.restore();
        } };
}
function sinks(S, n, k, door) {
    if (!n)
        return;
    const p = S.at(n), y = door ? 5 * k : 3.4 * k;
    S.move(n, [{ transform: 'none' }, { transform: `translateY(${y.toFixed(1)}px) scale(${door ? 1.12 : 1.004}, ${door ? 1 - .14 * k : 1 - .045 * k})`, offset: .24, easing: 'ease-out' }, { transform: `translateY(${(-y * .3).toFixed(1)}px) scale(.995, 1.02)`, offset: .6 }, { transform: 'none' }], { duration: 300 + 80 * k });
    shove(S, p, { push: 6 * k, far: 90 + 40 * k, skip: (x) => x === n || n.contains(x) || x.contains(n) });
    for (let i = 0; i < 8 + 10 * k; i++)
        S.crumb(p.x + rnd(-.5, .5) * Math.min(p.w, 150), door ? p.t + 6 : p.t + p.h * .5, rnd(-120, 120) * k, rnd(-130, -20) * k, { ramp: RAMP.paper, fall: 560, r: rnd(.4, 1.5), len: .004, life: rnd(.25, .5) });
}
function goal(S, d) {
    const { app } = S, row = d.stock ? seen(app, '.party-tab .party-stock') : rowOf(app, d.op), mate = matePic(app, d.seat);
    if (row && onView(S, row)) {
        const p = S.at(row);
        return { n: row, p: d.stock ? p : { ...p, x: p.l + Math.min(p.w * .34, 110) }, to: .7, door: false };
    }
    if (mate && onView(S, mate)) {
        const pic = mate.querySelector('.party-pic') || mate;
        return { n: mate, p: S.at(pic), to: .34, door: false };
    }
    const door = doorOf(app, 'party');
    return { n: door, p: door ? S.at(door) : { x: S.w * .5, y: S.h + 60 }, to: 1, door: true };
}
export const handOut = {
    id: 'hand.out',
    when: ({ cmds }) => { const d = moved(cmds); return (d === null || d === void 0 ? void 0 : d.way) === 'out' ? d : null; },
    pre: ({ app }, d) => { const n = card(app, d.uid); return { parts: oldParts(app, TILE), at: spots(app), tops: tops(app), pic: n && shot(n) }; },
    post: ({ app, b, rules }, d, was) => {
        var _a;
        const h = holdParts(app, was.parts, TILE), left = (((_a = b.hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).some((x) => x.uid === d.uid);
        if (d.op && can()) {
            air.add(d.op);
            const r = rowOf(app, d.op);
            if (r)
                r.style.opacity = '0';
        }
        const list = () => shifts(app, was.tops), held = can() ? list() : [];
        for (const [n, dy] of held)
            n.style.transform = `translateY(${dy}px)`;
        const free = () => { for (const [n] of held)
            n.style.transform = ''; };
        const off = () => { free(); lands(app, d.op); h.drop(); };
        return { drop: off, go: () => {
                free();
                const S = stage(app, { end: off }), src = was.at[d.uid], tile = card(app, d.uid), bag = doorOf(app, 'bag');
                const pic = !left && was.pic ? was.pic : picture(app, d.tile), from = src && b.tab === 'bag' ? src : bag ? S.at(bag) : { x: S.w * .5, y: S.h + 40 }, rise = !(src && b.tab === 'bag'), z = goal(S, d), k = heft(rules, d);
                if (!pic) {
                    S.end();
                    return;
                }
                if (left)
                    for (const x of h.list)
                        if (x.n.dataset.uid === d.uid)
                            S.when(150, x.turn);
                if (rise)
                    sinks(S, bag, .5 * k, true);
                else if (left)
                    S.move(tile, [{ transform: 'none' }, { transform: `translateY(${3 * k}px) scale(.97)`, offset: .3 }, { transform: 'translateY(-3px)', offset: .62 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
                slide(S, was.at, [d.uid], 90);
                const go = push(S, pic, from, z.p, { at: 0, k, from: rise ? .6 : 1, to: z.to, rise, sink: z.door, skip: (n) => { var _a; return n === tile || n === z.n || !!((_a = z.n) === null || _a === void 0 ? void 0 : _a.contains(n)); }, hit: () => {
                        var _a;
                        lands(app, d.op);
                        sinks(S, z.n, k, z.door);
                        if (z.door)
                            warm(S, (_a = z.n) === null || _a === void 0 ? void 0 : _a.querySelector('.tab-ic, svg'));
                        for (const x of h.list)
                            x.turn();
                        press(S, seen(app, '.b2-load'), -.3 * k);
                    } });
                close(S, list(), 0);
                if (was.tops.size)
                    for (const [c, n] of blocks(app))
                        if (!was.tops.has(c))
                            S.move(n.querySelector('.part-h'), [{ opacity: 0 }, { opacity: 1 }], { duration: 140, delay: 170, fill: 'backwards' });
                S.run((t) => { go.fly(t); return t < go.hit + 420; });
            } };
    },
};
const blocks = (app) => ([...app.querySelectorAll('.party-tab > section')].map((n) => [n.classList[1] || '', n]));
const tops = (app) => new Map(blocks(app).map(([c, n]) => [c, n.getBoundingClientRect().top]));
const shifts = (app, was) => blocks(app).map(([c, n]) => { var _a; return ([n, ((_a = was.get(c)) !== null && _a !== void 0 ? _a : NaN) - n.getBoundingClientRect().top]); }).filter(([, d]) => Math.abs(d) > 1);
function close(S, list, delay) {
    for (const [n, d] of list)
        S.move(n, [{ transform: `translateY(${d}px)` }, { transform: `translateY(${-d * .03}px)`, offset: .76 }, { transform: 'none' }], { duration: 320, delay, easing: 'cubic-bezier(.4, 0, .2, 1)', fill: 'backwards' });
}
export const handHome = {
    id: 'hand.home',
    when: ({ cmds }) => { const d = moved(cmds); return (d === null || d === void 0 ? void 0 : d.way) === 'home' ? d : null; },
    pre: ({ app }, d) => {
        var _a;
        const o = app.getBoundingClientRect(), s = d.stock ? seen(app, `.party-tab .party-stock [data-k="${CSS.escape(d.k)}"]`) : null, r = (_a = (s || rowOf(app, d.op))) === null || _a === void 0 ? void 0 : _a.getBoundingClientRect();
        return { row: r && { x: r.left - o.left + (s ? r.width / 2 : Math.min(r.width * .34, 110)), y: r.top - o.top + r.height / 2, k: s ? 1 : .7 }, tops: tops(app) };
    },
    post: ({ app, b, rules }, d, was) => {
        const list = shifts(app, was.tops), hid = b.tab === 'bag' ? card(app, d.uid) : null;
        for (const [n, dy] of list)
            n.style.transform = `translateY(${dy}px)`;
        if (hid)
            hid.style.opacity = '0';
        const free = () => { for (const [n] of list)
            n.style.transform = ''; };
        const off = () => { free(); const n = card(app, d.uid); if (n)
            n.style.opacity = ''; };
        return { drop: off, go: () => {
                var _a, _b;
                free();
                const S = stage(app, { end: off }), pic = picture(app, d.tile), k = heft(rules, d), n = b.tab === 'bag' ? card(app, d.uid) : null, on = onView(S, n), bag = on ? n : doorOf(app, 'bag'), mate = matePic(app, d.seat), out0 = was.row ? null : mate && onView(S, mate) ? mate : doorOf(app, 'party');
                const a = was.row || (out0 ? S.at(out0) : { x: S.w - 40, y: S.h }), z = bag ? S.at(bag) : { x: S.w * .5, y: S.h + 60 };
                if (!pic) {
                    S.end();
                    return;
                }
                close(S, list, 190);
                const go = push(S, pic, a, z, { at: 0, k, from: (_b = (_a = was.row) === null || _a === void 0 ? void 0 : _a.k) !== null && _b !== void 0 ? _b : .7, to: on ? (n ? S.at(n).w / pic.w : 1) : .8, rise: !was.row, sink: !on, skip: (x) => x === bag, hit: () => {
                        if (n)
                            n.style.opacity = '';
                        sinks(S, bag, k, !on);
                        press(S, seen(app, '.b2-load'), .4 * k);
                    } });
                S.run((t) => { go.fly(t); return t < go.hit + 420; });
            } };
    },
};
export function handTaken(app, rules, d, o) {
    const row = rowOf(app, d.op), mate = matePic(app, d.seat);
    if (!can() || !row || !mate)
        return false;
    let turned = false;
    const turn = () => { if (!turned) {
        turned = true;
        o.turn();
    } };
    const S = stage(app, { end: () => { turn(); o.done(); } }), pic = picture(app, d.tile);
    if (!pic || !onView(S, row) || !onView(S, mate)) {
        S.end();
        return true;
    }
    const r = S.at(row), k = heft(rules, d);
    S.move(row, [{ transform: 'none' }, { transform: `translateY(${2.5 * k}px) scale(.99, .95)`, offset: .3 }, { transform: 'translateY(-2px)', offset: .66 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
    const go = push(S, pic, { x: r.l + Math.min(r.w * .34, 110), y: r.y }, S.at(mate.querySelector('.party-pic') || mate), { at: 0, k, from: .7, to: .34, skip: (n) => n === row || n === mate, hit: () => {
            var _a;
            const was = tops(app);
            turn();
            close(S, shifts(app, was), 160);
            sinks(S, matePic(app, d.seat), k);
            warm(S, (_a = matePic(app, d.seat)) === null || _a === void 0 ? void 0 : _a.querySelector('.party-pic'));
        } });
    S.run((t) => { go.fly(t); return t < go.hit + 500; });
    return true;
}
export function handIn(app, rules, list, box) {
    let from = null;
    const veil = (on) => { for (const x of list) {
        const n = card(app, x.uid);
        if (n)
            n.style.opacity = on ? '0' : '';
    } };
    const raise = (S) => { S.layer.style.zIndex = '46'; };
    if (can()) {
        for (const x of list)
            x.el.style.opacity = '0';
        const S = stage(app, { end: () => { for (const x of list)
                x.el.style.opacity = ''; } });
        raise(S);
        const OPEN = 380;
        const fly = [];
        S.when(OPEN, () => list.slice(0, 5).forEach((x, i) => {
            const mate = matePic(app, x.seat), door = mate && onView(S, mate) ? mate : doorOf(app, 'party'), k = heft(rules, x);
            x.el.style.opacity = '';
            const pic = shot(x.el);
            x.el.style.opacity = '0';
            if (!pic) {
                x.el.style.opacity = '';
                return;
            }
            const a = door ? S.at(door) : { x: S.w - 40, y: S.h + 20 }, b = S.at(x.el);
            S.move(door, [{ transform: 'none' }, { transform: `translateY(${-6 * k}px) scale(1.08)`, offset: .4 }, { transform: 'translateY(2px)', offset: .75 }, { transform: 'none' }], { duration: 300, delay: i * 150, easing: 'ease-out' });
            fly.push(push(S, pic, a, b, { at: OPEN + 70 + i * 150, k, from: .6, rise: true, skip: (n) => box.contains(n) || n === door, hit: () => {
                    x.el.style.opacity = '';
                    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1, sx = (b.x - a.x) / d * 7 * k, sy = (b.y - a.y) / d * 9 * k;
                    S.move(box, [{ transform: 'none' }, { transform: `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`, offset: .22 }, { transform: `translate(${(-sx * .28).toFixed(1)}px, ${(-sy * .28).toFixed(1)}px)`, offset: .58 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
                    press(S, x.el, .5 * k);
                    for (let j = 0; j < 8 + 8 * k; j++)
                        S.crumb(b.x + rnd(-.5, .5) * b.w, b.y + b.h * .5 * (sy < 0 ? -1 : 1), rnd(-130, 130), Math.sign(sy) * rnd(20, 130), { ramp: RAMP.paper, fall: 420, r: rnd(.4, 1.5), len: .004, life: rnd(.25, .5) });
                } }));
        }));
        S.run((t) => { for (const f of fly)
            f.fly(t); return t < Math.max(OPEN + 100, ...fly.map((f) => f.hit + 380)); });
    }
    return {
        leave(read) {
            if (read || !can()) {
                veil(false);
                return;
            }
            const o = app.getBoundingClientRect();
            from = list.flatMap((x) => { const pic = shot(x.el), r = x.el.getBoundingClientRect(); if (!pic)
                return []; x.el.style.visibility = 'hidden'; return [{ uid: x.uid, k: heft(rules, x), pic, p: { x: r.left - o.left + r.width / 2, y: r.top - o.top + r.height / 2 } }]; });
        },
        effect: {
            id: 'hand.in', keep: true, when: () => true,
            post: () => {
                veil(true);
                const off = () => veil(false);
                return { drop: off, go: () => {
                        if (!(from === null || from === void 0 ? void 0 : from.length)) {
                            off();
                            return;
                        }
                        const S = stage(app, { end: off });
                        raise(S);
                        const bag = doorOf(app, 'bag'), fly = from.slice(0, 5).map((x, i) => {
                            const n = card(app, x.uid), on = onView(S, n), to = on ? n : bag;
                            return push(S, x.pic, x.p, to ? S.at(to) : { x: S.w * .5, y: S.h + 60 }, { at: i * 110, k: x.k, to: on && n ? S.at(n).w / x.pic.w : .8, sink: !on, skip: (y) => y === to, hit: () => { if (n)
                                    n.style.opacity = ''; sinks(S, to, x.k, !on); press(S, seen(app, '.b2-load'), .5 * x.k); } });
                        });
                        S.run((t) => { for (const f of fly)
                            f.fly(t); return t < Math.max(...fly.map((f) => f.hit)) + 420; });
                    } };
            },
        },
    };
}
