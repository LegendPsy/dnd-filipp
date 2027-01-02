// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/maker.js
import { stage, part, mix, inn, out, both, rnd, RAMP, shove, press, warm, seen, oldParts, holdParts } from './kit.js';
import { plate } from './stones.js';
import { items } from './things.js';
import { itemName } from '../../core/item-name.js';
import { iconOf } from '../tabs/bag.js';
import { OWN, dusk, iconPen, over, spot, tileOfItem, used } from './pen.js';
const INF = /^infuse-(?!item$)/, HOMUNCULUS = /homunculus/;
const BRASS = ([[.3, '#fff0c8'], [.7, '#d9a856'], [1, '#7d5a2c']]);
function cog(g, x, y, r, a, lit, alpha = 1) {
    if (alpha <= .01 || r < 1)
        return;
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.globalAlpha = alpha;
    g.lineJoin = 'round';
    const N = 10;
    g.beginPath();
    for (let i = 0; i < N; i++) {
        const s = 6.2832 / N;
        for (const [q, k] of [[-.3, .8], [-.2, 1], [.2, 1], [.3, .8]])
            g.lineTo(Math.cos((i + q) * s) * r * k, Math.sin((i + q) * s) * r * k);
    }
    g.closePath();
    const c = g.createLinearGradient(-r, -r, r, r);
    c.addColorStop(0, '#f7dfa2');
    c.addColorStop(.5, '#c08f45');
    c.addColorStop(1, '#7a5526');
    g.strokeStyle = 'rgba(18, 13, 21, .75)';
    g.lineWidth = 2.6;
    g.stroke();
    g.fillStyle = c;
    g.fill();
    g.strokeStyle = 'rgba(70, 46, 18, .7)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.arc(0, 0, r * .64, 0, 6.29);
    g.stroke();
    g.beginPath();
    for (let i = 0; i < 6; i++)
        g.lineTo(Math.cos(i * 1.0472) * r * .48, Math.sin(i * 1.0472) * r * .48);
    g.closePath();
    const j = g.createLinearGradient(-r * .4, -r * .4, r * .4, r * .4);
    j.addColorStop(0, lit > .5 ? '#effcff' : '#93aebb');
    j.addColorStop(.5, lit > .5 ? '#6fdcf5' : '#4f6b7a');
    j.addColorStop(1, lit > .5 ? '#2b86b4' : '#2c3f4b');
    g.fillStyle = j;
    g.fill();
    g.strokeStyle = '#3b2a12';
    g.lineWidth = 1.4;
    g.stroke();
    g.strokeStyle = 'rgba(255, 255, 255, .55)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(-r * .24, -r * .42);
    g.lineTo(0, 0);
    g.lineTo(r * .48, 0);
    g.moveTo(0, 0);
    g.lineTo(-r * .24, r * .42);
    g.stroke();
    g.restore();
}
function wires(p) {
    const list = [], n = Math.max(3, Math.round(p.w / 34));
    for (const s of [-1, 1])
        for (let i = 0; i < n; i++) {
            const y = p.t + p.h * (.14 + .72 * i / (n - 1)), bend = Math.abs(y - p.y), far = i % 2 ? .47 : rnd(.28, .42);
            const l = [{ x: p.x + s * 8, y: p.y }, { x: p.x + s * (12 + i % 3 * 5), y: p.y }, { x: p.x + s * (12 + i % 3 * 5 + bend), y }, { x: p.x + s * Math.max(16 + i % 3 * 5 + bend, p.w * far), y }];
            if (Math.abs(l[3].x - p.x) < p.w / 2 - 2)
                list.push(l);
        }
    return list;
}
function drawWires(g, list, a, b, k) {
    if (k <= .01 || b <= a)
        return;
    g.lineCap = g.lineJoin = 'round';
    for (const [w, c] of ([[4.5, 'rgba(90, 210, 245, .3)'], [1.3, '#d6f8ff']])) {
        g.globalAlpha = k;
        g.strokeStyle = g.fillStyle = c;
        g.lineWidth = w;
        for (const l of list) {
            const seg = l.slice(1).map((q, i) => Math.hypot(q.x - l[i].x, q.y - l[i].y)), all = seg.reduce((x, y) => x + y, 0);
            g.setLineDash([all * (b - a), all * 2]);
            g.lineDashOffset = -all * a;
            g.beginPath();
            l.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)));
            g.stroke();
            if (b > .98 && w < 2) {
                g.beginPath();
                g.arc(l[3].x, l[3].y, 2.2, 0, 6.29);
                g.fill();
            }
        }
    }
    g.setLineDash([]);
    g.globalAlpha = 1;
}
function seat(app, hero, uid) {
    const it = items(hero).find((x) => x.uid === uid);
    return tileOfItem(app, uid) || (it && /armor|mail|plate|shield|leather|hide/.test(it.id || '') ? seen(app, '.vit-ac') : null) || seen(app, '.tab[data-tab="bag"]') || seen(app, '.ch-pic');
}
const face = (n) => ((n === null || n === void 0 ? void 0 : n.matches('.tab')) ? n.querySelector('.tab-ic') : n);
export const infuseOn = {
    id: 'maker.infuse',
    when: (n) => { var _a; const c = used(n, INF); return c && !HOMUNCULUS.test(c.act) && ((_a = c.opts) === null || _a === void 0 ? void 0 : _a.uid) ? { uid: c.opts.uid } : null; },
    pre: ({ app }) => oldParts(app, OWN),
    post: ({ app, b }, { uid }, was) => {
        const h = holdParts(app, was, OWN);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, tile = face(seat(app, b.hero, uid)), p = spot(S, tile, S.w / 2, S.h * .4), net = wires(p), R = 25;
                const HIT = 330, CLICKS = [470, 610, 750], RUN = 760, NEW = 960, END = 1420;
                let hit = false, done = false;
                const clicked = CLICKS.map(() => false);
                S.run((t) => {
                    const f = inn(part(t, 0, HIT), 1.9), turn = CLICKS.reduce((s, ms) => s + out(part(t, ms - 60, ms), 3), 0) * .628, sink = both(part(t, NEW, END - 160));
                    const y = mix(Math.max(-40, p.y - 210), p.y, f);
                    drawWires(g, net, 0, out(part(t, RUN, NEW), 1.6), 1 - part(t, END - 330, END));
                    S.light(p.x, p.y, 90, .5 * part(t, RUN, NEW) * (1 - part(t, NEW, END)), '110, 220, 250');
                    cog(g, p.x, y, R * (1 - sink * .35), (1 - f) * -5 + turn, t > CLICKS[2] ? 1 : 0, 1 - sink);
                    if (t >= HIT && !hit) {
                        hit = true;
                        press(S, tile, 1);
                        shove(S, p, { push: 9, far: 120, skip: (n) => n === tile });
                        for (let k = 0; k < 12; k++)
                            S.crumb(p.x, p.y + 10, rnd(-220, 220), rnd(-190, -20), { ramp: BRASS, r: rnd(.5, 1.3), life: rnd(.2, .45) });
                    }
                    CLICKS.forEach((ms, i) => { if (t >= ms && !clicked[i]) {
                        clicked[i] = true;
                        S.move(tile, [{ transform: 'none' }, { transform: `rotate(${1.8 - i * .3}deg)`, offset: .3 }, { transform: 'none' }], { duration: 110, easing: 'ease-out' });
                        for (let k = 0; k < 5; k++) {
                            const a = rnd(0, 6.28);
                            S.crumb(p.x + Math.cos(a) * R, p.y + Math.sin(a) * R, -Math.sin(a) * 190, Math.cos(a) * 190, { ramp: RAMP.steel, r: rnd(.4, .9), life: rnd(.12, .28) });
                        }
                    } });
                    if (t >= NEW && !done) {
                        done = true;
                        h.drop();
                        warm(S, face(seat(app, b.hero, uid)));
                        warm(S, seen(app, '.vit-ac'));
                    }
                    return t < END;
                });
            } };
    },
};
export const infuseOff = {
    id: 'maker.free',
    when: (n) => { var _a; const x = over(n, INF); return x && ((_a = x.opts) === null || _a === void 0 ? void 0 : _a.uid) && !HOMUNCULUS.test(x.id) ? { uid: x.opts.uid } : null; },
    pre: ({ app }) => oldParts(app, OWN),
    post: ({ app, a }, { uid }, was) => {
        const h = holdParts(app, was, OWN);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, tile = face(seat(app, a.hero, uid)), p = spot(S, tile, S.w / 2, S.h * .4), net = wires(p), R = 25, OUT = [330, 450], POP = 520, TOP = 760, y1 = p.y - 74;
                let popped = false, broke = false;
                S.run((t) => {
                    const rise = both(part(t, 60, 260)), turn = -OUT.reduce((s, ms) => s + out(part(t, ms - 60, ms), 3), 0) * .628;
                    drawWires(g, net, 0, 1 - both(part(t, 90, 320)), part(t, 0, 90));
                    if (t < TOP) {
                        const q = out(part(t, POP, TOP), 2);
                        cog(g, p.x + 16 * q, mix(p.y, y1, q), R * mix(.65, 1, rise), turn - q * 2.4, 1 - part(t, POP, TOP - 60), rise);
                    }
                    if (t >= POP && !popped) {
                        popped = true;
                        h.drop();
                        S.move(face(seat(app, a.hero, uid)), [{ transform: 'none' }, { transform: 'translateY(6px) scale(1, .95)', offset: .25 }, { transform: 'translateY(-2px)', offset: .6 }, { transform: 'none' }], { duration: 280, easing: 'ease-out' });
                        shove(S, p, { push: 6, far: 110, skip: (n) => n === tile });
                    }
                    if (t >= TOP && !broke) {
                        broke = true;
                        for (let k = 0; k < 46; k++) {
                            const an = rnd(0, 6.28), r = rnd(4, R);
                            S.crumb(p.x + 16 + Math.cos(an) * r, y1 + Math.sin(an) * r, Math.cos(an) * rnd(20, 150), Math.sin(an) * rnd(20, 150) - 40, { ramp: k % 4 ? BRASS : RAMP.mana, fall: 900, r: rnd(.7, 2.4), len: .004, life: rnd(.4, .8) });
                        }
                    }
                    return t < TOP + 20;
                });
            } };
    },
};
export const infuseMake = {
    id: 'maker.copy',
    when: ({ a, b, cmds, rules }) => {
        var _a, _b, _c;
        const c = cmds.find((x) => x.t === 'use' && INF.test(x.act || '') && !HOMUNCULUS.test(x.act));
        if (!c)
            return null;
        const had = new Set(items(a.hero).map((x) => x.uid)), it = items(b.hero).find((x) => !had.has(x.uid));
        return it ? { uid: it.uid, name: itemName(rules, it), ic: iconOf(it, ((_a = rules.items) === null || _a === void 0 ? void 0 : _a[it.id]) || ((_c = (_b = rules.items) === null || _b === void 0 ? void 0 : _b.get) === null || _c === void 0 ? void 0 : _c.call(_b, it.id))) } : null;
    },
    post: ({ app }, { uid, name, ic }) => {
        const at = tileOfItem(app, uid), look = (at === null || at === void 0 ? void 0 : at.style.visibility) || '';
        if (at)
            at.style.visibility = 'hidden';
        const drop = () => { const n = tileOfItem(app, uid); if (n)
            n.style.visibility = look; if (at)
            at.style.visibility = look; };
        return { drop, go: () => {
                const S = stage(app, { end: drop }), g = S.g, font = getComputedStyle(app.querySelector('.ft-card-nm, .tab-n') || app).fontFamily, tile = tileOfItem(app, uid);
                if (tile)
                    tile.style.visibility = 'hidden';
                const tab = seen(app, '.tab[data-tab="bag"]'), home = tile ? S.at(tile) : spot(S, face(tab), S.w * .6, S.h - 40);
                const W = Math.min(212, S.w * .56), H = 118, c = { x: S.w / 2, y: S.h * .45 }, SW = W + 74, SH = H + 74, OPEN = 220, DRAW = 760, CLAP = 1010, GO = 1230, END = 1500;
                let clap = false, land = false;
                const pen = iconPen(S, ic), thing = (h) => { plate(g, name, 0, 0, W, h, 0, font); pen === null || pen === void 0 ? void 0 : pen.draw(g, 0, -13, Math.min(54, h - 44), { rim: false, each: () => ({ stroke: '#f3dcae' }) }); };
                const sheetIn = (t) => out(part(t, 0, OPEN), 2) * (1 - inn(part(t, CLAP + 60, GO), 2));
                const half = (s, dx, a) => { g.save(); g.translate(c.x + dx, c.y); g.rotate(a); g.beginPath(); const e = [[0, -H], [0, -H * .3], [9, -H * .3], [9, H * .05], [-9, H * .05], [-9, H * .3], [0, H * .3], [0, H]]; for (const [x, y] of e)
                    g.lineTo(x, y); g.lineTo(s * W, H); g.lineTo(s * W, -H); g.closePath(); g.clip(); thing(H); g.restore(); };
                S.run((t) => {
                    const o = sheetIn(t);
                    dusk(S, .45 * Math.min(1, o * 1.4), '8, 14, 26');
                    if (o > .01) {
                        g.save();
                        g.translate(c.x, c.y);
                        g.scale(o, 1);
                        g.globalAlpha = Math.min(1, o * 1.5);
                        g.fillStyle = '#1d4468';
                        g.strokeStyle = 'rgba(10, 16, 26, .8)';
                        g.lineWidth = 3;
                        g.beginPath();
                        g.rect(-SW / 2, -SH / 2, SW, SH);
                        g.stroke();
                        g.fill();
                        g.strokeStyle = 'rgba(170, 214, 245, .17)';
                        g.lineWidth = 1;
                        g.beginPath();
                        for (let x = -SW / 2 + 12; x < SW / 2; x += 12) {
                            g.moveTo(x, -SH / 2);
                            g.lineTo(x, SH / 2);
                        }
                        for (let y = -SH / 2 + 12; y < SH / 2; y += 12) {
                            g.moveTo(-SW / 2, y);
                            g.lineTo(SW / 2, y);
                        }
                        g.stroke();
                        const q = part(t, OPEN - 40, DRAW), line = (a, b, len, f) => { const k = part(q, a, b); if (k <= 0)
                            return; g.setLineDash([len * k, len * 2]); g.beginPath(); f(); g.stroke(); g.setLineDash([]); };
                        g.strokeStyle = '#e6f5ff';
                        g.lineWidth = 1.7;
                        line(0, .55, 2 * (W + H), () => g.roundRect(-W / 2, -H / 2, W, H, 9));
                        g.lineWidth = 1;
                        g.strokeStyle = 'rgba(230, 245, 255, .75)';
                        line(.5, .75, W, () => { g.moveTo(-W / 2, -H / 2 - 17); g.lineTo(W / 2, -H / 2 - 17); });
                        line(.55, .8, H, () => { g.moveTo(-W / 2 - 17, -H / 2); g.lineTo(-W / 2 - 17, H / 2); });
                        line(.6, .9, H * 2, () => { g.moveTo(0, -H / 2 - 8); g.lineTo(0, H / 2 + 8); });
                        line(.65, .95, W, () => { g.moveTo(-W / 2 - 8, 0); g.lineTo(W / 2 + 8, 0); });
                        if (q > .3)
                            pen === null || pen === void 0 ? void 0 : pen.draw(g, 0, -13, 54, { rim: false, each: () => ({ stroke: '#e6f5ff', grow: part(q, .3, .8) }) });
                        if (q > .5) {
                            const k = part(q, .5, 1);
                            g.save();
                            g.beginPath();
                            g.rect(-W / 2, H / 2 - 32, W * k, 30);
                            g.clip();
                            let s = 15;
                            g.font = `600 ${s}px ${font}`;
                            while (s > 10 && g.measureText(name).width > W - 20)
                                g.font = `600 ${--s}px ${font}`;
                            g.fillStyle = '#e6f5ff';
                            g.textAlign = 'center';
                            g.textBaseline = 'middle';
                            g.fillText(name, 0, H / 2 - 17);
                            g.restore();
                        }
                        g.restore();
                    }
                    if (t > DRAW - 40 && t < CLAP) {
                        const q = inn(part(t, DRAW - 40, CLAP), 2.4), d = (S.w / 2 + W / 2 + 20) * (1 - q);
                        half(-1, -d, -.35 * (1 - q));
                        half(1, d, .35 * (1 - q));
                    }
                    if (t >= CLAP && !clap) {
                        clap = true;
                        shove(S, c, { push: 17, far: 230 });
                        for (let k = 0; k < 40; k++) {
                            const s = k % 2 ? 1 : -1, v = rnd(80, 420);
                            S.crumb(c.x + rnd(-4, 4), c.y + rnd(-H / 2, H / 2), rnd(-90, 90), s * v, { ramp: RAMP.steel, r: rnd(.5, 1.6), life: rnd(.25, .5) });
                        }
                    }
                    if (t >= CLAP && t < END) {
                        const f = inn(part(t, GO, END), 2), hop = Math.sin(part(t, GO - 90, END) * Math.PI) * 26, k = mix(1, tile ? home.w / W : .22, f), sq = Math.sin(part(t, CLAP, CLAP + 150) * Math.PI) * .07;
                        g.save();
                        g.translate(mix(c.x, home.x, f), mix(c.y, home.y, f) - hop);
                        g.scale(k * (1 - sq), k * (1 + sq));
                        thing(mix(H, tile ? home.h * W / home.w : H, f));
                        const seam = 1 - part(t, CLAP, CLAP + 220);
                        if (seam > 0) {
                            g.strokeStyle = `rgba(255, 240, 200, ${seam})`;
                            g.lineWidth = 3;
                            g.beginPath();
                            for (const [x, y] of [[0, -.5], [0, -.3], [9, -.3], [9, .05], [-9, .05], [-9, .3], [0, .3], [0, .5]])
                                g.lineTo(x, y * H);
                            g.stroke();
                        }
                        g.restore();
                    }
                    if (t >= END && !land) {
                        land = true;
                        drop();
                        const n = tile ? tileOfItem(app, uid) : face(tab);
                        press(S, n, 1);
                        warm(S, n);
                        warm(S, seen(app, '.b2-load'));
                        shove(S, home, { push: 8, far: 120, skip: (x) => x === n });
                    }
                    return t < END + 260;
                });
            } };
    },
};
function sign(g, x, y, R, a, q, k) {
    if (q <= 0 || k <= .01 || R < 1)
        return;
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.globalAlpha = k;
    g.lineCap = g.lineJoin = 'round';
    for (const [w, c] of ([[Math.max(2, R * .1), 'rgba(96, 200, 255, .32)'], [Math.max(.9, R * .032), '#e2f8ff']])) {
        g.strokeStyle = c;
        g.lineWidth = w;
        const put = (from, to, len, f) => { const z = part(q, from, to); if (z <= 0)
            return; g.setLineDash([len * z, len * 2]); g.beginPath(); f(); g.stroke(); g.setLineDash([]); };
        put(0, .4, 6.29 * R, () => g.arc(0, 0, R, -1.57, 4.72));
        put(.3, .72, 5.2 * R, () => { for (let i = 0; i <= 3; i++)
            g.lineTo(Math.sin(i * 2.0944) * R, -Math.cos(i * 2.0944) * R); });
        put(.6, .86, 6.29 * R * .5, () => g.arc(0, 0, R * .5, 1.57, 7.86));
        put(.8, 1, 5, () => { for (let i = 0; i < 12; i++) {
            const b = i * .5236;
            g.moveTo(Math.cos(b) * R * 1.1, Math.sin(b) * R * 1.1);
            g.lineTo(Math.cos(b) * R * (i % 3 ? 1.18 : 1.27), Math.sin(b) * R * (i % 3 ? 1.18 : 1.27));
        } });
    }
    g.restore();
}
const stored = (app, id) => seen(app, `.sheet-pane .ft-card[data-spell="${id}"]`);
export const storePut = {
    id: 'maker.store',
    when: ({ cmds }) => { const c = cmds.find((x) => x.t === 'store.set' && x.spell); return c ? { uid: c.uid, spell: c.spell } : null; },
    post: ({ app, b }, { uid, spell }) => {
        const n0 = stored(app, spell);
        if (n0)
            n0.style.visibility = 'hidden';
        const drop = () => { if (n0)
            n0.style.visibility = ''; };
        return { drop, go: () => {
                const S = stage(app, { end: drop }), g = S.g, tile = face(seat(app, b.hero, uid)), p = spot(S, tile, S.w / 2, S.h * .4), mine = stored(app, spell), show = S.hide(mine), m = mine && S.at(mine);
                const c = { x: S.w / 2, y: S.h * .56 }, R = Math.min(88, S.w * .23), DRAW = 560, SPIN = 640, IN = 960, OUT = 1040, END = 1330;
                let got = false, born = false, sat = false;
                S.run((t) => {
                    const f = inn(part(t, SPIN, IN), 1.9), q = part(t, 0, DRAW);
                    dusk(S, .34 * Math.min(1, q * 3) * (1 - f), '8, 14, 30');
                    if (t < IN) {
                        const x = mix(c.x, p.x, f), y = mix(c.y, p.y, f), r = R * (1 - f * .93);
                        S.light(x, y, r * 2, .35, '96, 200, 255');
                        sign(g, x, y, r, f * 11 + t / 2600, q, 1);
                        if (q < 1) {
                            const an = -1.57 + (q % .4) / .4 * 6.283;
                            S.crumb(c.x + Math.cos(an) * R, c.y + Math.sin(an) * R, rnd(-50, 50), rnd(-50, 50), { ramp: RAMP.mana, fall: 200, r: rnd(.4, 1), life: rnd(.2, .4) });
                        }
                    }
                    if (t >= IN && !got) {
                        got = true;
                        press(S, tile, 1.3);
                        shove(S, p, { push: 9, far: 130, skip: (x) => x === tile });
                        for (let k = 0; k < 20; k++) {
                            const a = rnd(0, 6.28), v = rnd(60, 260);
                            S.crumb(p.x, p.y, Math.cos(a) * v, Math.sin(a) * v, { ramp: RAMP.mana, r: rnd(.5, 1.3), life: rnd(.2, .45) });
                        }
                    }
                    if (t >= IN) {
                        const k = 1 - part(t, IN + 60, END + 120);
                        S.light(p.x, p.y, 100, .55 * k, '96, 200, 255');
                        g.globalAlpha = k;
                        g.strokeStyle = '#bfeeff';
                        g.lineWidth = 1.8;
                        g.beginPath();
                        g.roundRect(p.l, p.t, p.w, p.h, 8);
                        g.stroke();
                        g.globalAlpha = 1;
                    }
                    if (t >= OUT && !born && mine && m) {
                        born = true;
                        show();
                        mine.style.zIndex = '3';
                        S.back(() => { mine.style.zIndex = ''; });
                        S.move(mine, [{ transform: `translate(${(p.x - m.x).toFixed(1)}px, ${(p.y - m.y).toFixed(1)}px) scale(.5)`, opacity: .2, filter: 'brightness(2)' }, { opacity: 1, offset: .3 }, { transform: 'translate(0, 0) scale(1.05)', filter: 'brightness(1.4)', offset: .8 }, { transform: 'none', filter: 'brightness(1)' }], { duration: END - OUT, easing: 'cubic-bezier(.4, 0, .3, 1)' });
                    }
                    if (t >= END - 50 && !sat && m) {
                        sat = true;
                        shove(S, m, { push: 5, far: 90, skip: (x) => x === mine });
                    }
                    return t < END + 120;
                });
            } };
    },
};
export const storeOff = {
    id: 'maker.unstore',
    when: ({ a, cmds }) => { var _a, _b; return (cmds.some((x) => x.t === 'store.set' && !x.spell) && ((_b = (_a = a.hero.state) === null || _a === void 0 ? void 0 : _a.store) === null || _b === void 0 ? void 0 : _b.uid) ? { uid: a.hero.state.store.uid } : null); },
    post: ({ app, a }, { uid }) => ({ go: () => {
            const S = stage(app), g = S.g, tile = face(seat(app, a.hero, uid)), p = spot(S, tile, S.w / 2, S.h * .4), R = Math.min(80, S.w * .21), c = { x: mix(p.x, S.w / 2, .5), y: p.y + 118 }, OUT = 420, TEAR = 560, END = 900;
            S.when(30, () => { press(S, tile, .9); warm(S, tile); });
            let torn = false;
            S.run((t) => {
                const q = out(part(t, 0, OUT), 1.9), un = both(part(t, TEAR, END));
                S.light(mix(p.x, c.x, q), mix(p.y, c.y, q), 120 * q, .4 * (1 - un), '96, 200, 255');
                sign(g, mix(p.x, c.x, q), mix(p.y, c.y, q), R * mix(.08, 1, q), -(1 - q) * 9 - un * .8, 1 - un, Math.min(1, t / 90) * (1 - part(t, END - 80, END)));
                if (t >= TEAR && !torn) {
                    torn = true;
                    shove(S, c, { push: 6, far: 120 });
                }
                if (t > TEAR && t < END)
                    for (let k = 0; k < 4; k++) {
                        const an = rnd(0, 6.28), r = R * rnd(.4, 1.1);
                        S.crumb(c.x + Math.cos(an) * r, c.y + Math.sin(an) * r, Math.cos(an) * rnd(30, 150), Math.sin(an) * rnd(30, 150) - 40, { ramp: RAMP.mana, fall: 160, r: rnd(.5, 1.4), life: rnd(.3, .6) });
                    }
                return t < END;
            });
        } }),
};
