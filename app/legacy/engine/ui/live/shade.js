// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/shade.js
import { stage, clamp, part, mix, inn, out, both, rnd, shove, press, warm, seen, oldParts, holdParts } from './kit.js';
import { OWN, began, over, spot, used } from './pen.js';
const CATCH = /^mantle-of-whispers-capture$/, WEAR = /^mantle-of-whispers$/;
const tileOf = (app) => seen(app, '.ft-card[data-act="mantle-of-whispers-capture"], .ft-card[data-act="mantle-of-whispers"]');
const SMOKE = [[.5, '#8d7bc4'], [1, '#4d4174']];
const HALF = [[0, 0], [.034, .006], [.06, .034], [.064, .072], [.05, .108], [.03, .128], [.034, .152], [.098, .172], [.142, .198], [.16, .27], [.176, .4], [.192, .52], [.184, .562], [.162, .555], [.15, .44], [.128, .33], [.112, .262], [.106, .36], [.09, .43], [.112, .52], [.118, .63], [.104, .78], [.09, .93], [.118, .985], [.05, 1], [.04, .93], [.034, .78], [.018, .62], [0, .575]];
const MAN = [...HALF, ...HALF.slice(1, -1).reverse().map(([v, q]) => [-v, q])];
function shade(g, at, H, a, t, thin = () => 1) {
    if (a <= .01)
        return;
    const pts = MAN.map(([v, q]) => {
        const p = at(q), n = at(Math.min(1, q + .02)), m = at(Math.max(0, q - .02)), d = Math.hypot(n.x - m.x, n.y - m.y) || 1;
        const w = v * H * thin(q) + Math.sin(q * 21 + t / 110) * H * .006 * q;
        return { x: p.x + (n.y - m.y) / d * w, y: p.y - (n.x - m.x) / d * w };
    });
    const top = at(0), bot = at(1), c = g.createLinearGradient(top.x, top.y, bot.x + .01, bot.y);
    c.addColorStop(0, 'rgba(66, 52, 112, .95)');
    c.addColorStop(.55, 'rgba(52, 41, 92, .92)');
    c.addColorStop(1, 'rgba(70, 56, 120, .55)');
    g.save();
    g.globalAlpha = a;
    g.lineJoin = 'round';
    g.beginPath();
    pts.forEach((p, i) => { const n = pts[(i + 1) % pts.length], x = (p.x + n.x) / 2, y = (p.y + n.y) / 2; if (i)
        g.quadraticCurveTo(p.x, p.y, x, y);
    else
        g.moveTo(x, y); });
    g.quadraticCurveTo(pts[0].x, pts[0].y, (pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2);
    g.closePath();
    g.strokeStyle = 'rgba(150, 128, 220, .28)';
    g.lineWidth = 9;
    g.stroke();
    g.fillStyle = c;
    g.fill();
    g.strokeStyle = 'rgba(190, 172, 245, .8)';
    g.lineWidth = 1.3;
    g.stroke();
    g.restore();
}
export const shadeCatch = {
    id: 'shade.catch',
    when: (n) => (used(n, CATCH) && tileOf(n.app) ? {} : null),
    pre: ({ app }) => oldParts(app, OWN),
    post: ({ app }, d, was) => {
        const h = holdParts(app, was, OWN);
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, tile = tileOf(app), p = spot(S, tile, S.w * .3, S.h * .6), H = Math.min(300, S.h * .42), foot = { x: p.x < S.w / 2 ? S.w - 34 : 34, y: S.h - 34 }, CRAWL = 640, TUG = 800, END = 1130;
                const to = { x: p.x, y: p.y }, dx = to.x - foot.x, dy = to.y - foot.y, len = Math.hypot(dx, dy) || 1;
                const line = (s, t) => ({ x: foot.x + dx * s + Math.sin(s * 7 + t / 170) * 13 * (1 - s) * (-dy / len), y: foot.y + dy * s + Math.sin(s * 7 + t / 170) * 13 * (1 - s) * (dx / len) });
                let torn = false, got = false;
                S.run((t) => {
                    const c = part(t, 0, CRAWL), step = clamp((Math.floor(c * 3) + both(clamp((c * 3 % 1) * 1.5))) / 3), tug = Math.sin(part(t, CRAWL, TUG) * Math.PI * 3) * .02;
                    const suck = inn(part(t, TUG, END), 1.7), reach = Math.min(1.35, H / len * 1.15), head = mix(.12, Math.min(.96, .3 + reach), step) + tug + suck * 1.2, tail = t < TUG ? 0 : suck * 1.02;
                    const at = (q) => line(Math.min(1, mix(head, Math.min(tail, head), q)), t);
                    const long = Math.max(20, (Math.min(1, head) - Math.min(tail, 1)) * len);
                    if (t < END)
                        shade(g, at, Math.min(H, long * 1.1), .95, t, (q) => { const s = mix(head, tail, q); return s > 1 ? .02 : mix(1, .1, inn(clamp(s * 1.05 - .1 + suck * .2), 3) * part(t, CRAWL * .8, TUG + 100)); });
                    if (t >= TUG && !torn) {
                        torn = true;
                        for (let k = 0; k < 22; k++)
                            S.crumb(foot.x + rnd(-24, 24), foot.y + rnd(-26, 10), rnd(-140, 140), rnd(-200, 20), { ramp: SMOKE, fall: 60, r: rnd(.9, 2.6), len: .008, life: rnd(.35, .7) });
                        shove(S, foot, { push: 8, far: 160 });
                    }
                    if (t > TUG && t < END && Math.random() < .8) {
                        const q = at(.9);
                        S.crumb(q.x, q.y, rnd(-40, 40), rnd(-40, 40), { ramp: SMOKE, fall: 0, r: rnd(.8, 2), life: rnd(.25, .5) });
                    }
                    if (t >= END - 30 && !got) {
                        got = true;
                        h.drop();
                        S.move(tile, [{ transform: 'none', filter: 'brightness(1)' }, { transform: 'scale(.93)', filter: 'brightness(.45)', offset: .2 }, { transform: 'scale(1.045)', filter: 'brightness(.8)', offset: .55 }, { transform: 'none', filter: 'brightness(1)' }], { duration: 460, easing: 'ease-out' });
                        shove(S, p, { push: 9, far: 120, skip: (n) => n === tile });
                    }
                    return t < END + 440;
                });
            } };
    },
};
export const shadeWear = {
    id: 'shade.wear',
    when: (n) => (began(n, WEAR) ? {} : null),
    pre: ({ app }) => { var _a; return ({ parts: oldParts(app, OWN), at: (_a = tileOf(app)) === null || _a === void 0 ? void 0 : _a.getBoundingClientRect() }); },
    post: ({ app }, d, was) => {
        const pic = seen(app, '.ch-pic'), h = holdParts(app, was.parts, OWN);
        if (!pic) {
            h.drop();
            return null;
        }
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, o = app.getBoundingClientRect(), a = was.at, from = a ? { x: a.left - o.left + a.width / 2, y: a.top - o.top + a.height / 2 } : { x: S.w / 2, y: S.h * .6 };
                const p = S.at(pic), tile = tileOf(app), H = Math.min(270, S.h * .4), stand = { x: clamp(from.x, 90, S.w - 90), y: from.y }, RISE = 420, FLY = 560, ON = 860, OPEN = 990;
                let on = false;
                S.when(0, () => { press(S, tile, 1); });
                S.run((t) => {
                    const up = out(part(t, 0, RISE), 1.8), fly = both(part(t, FLY - 100, ON));
                    const size = mix(H, p.h * 1.5, fly), head = { x: mix(stand.x, p.x, fly) + Math.sin(t / 150) * 5 * (1 - fly), y: mix(stand.y - H * up, p.t - p.h * .1, fly) }, feet = { x: mix(from.x, p.x, inn(fly, 1.6)) + Math.sin(t / 130 + 1) * 8 * (1 - fly), y: mix(from.y, p.t + p.h * 1.3, inn(fly, 1.6)) };
                    if (t < ON + 40)
                        shade(g, (q) => ({ x: mix(head.x, feet.x, q ** 1.4), y: mix(head.y, feet.y, q) }), size, .96 * Math.min(1, t / 90), t, (q) => mix(1, mix(1, .25, q ** 3), 1 - up) * mix(1, 1.25, fly));
                    const k = part(t, ON - 60, ON), off = both(part(t, OPEN, OPEN + 380));
                    if (k > 0 && off < 1) {
                        g.save();
                        g.beginPath();
                        g.roundRect(p.l, p.t, p.w, p.h, 16);
                        g.clip();
                        const y = p.t + p.h * off, l = g.createLinearGradient(0, y - 26, 0, y + 6);
                        l.addColorStop(0, 'rgba(58, 45, 100, 0)');
                        l.addColorStop(1, `rgba(58, 45, 100, ${(.97 * k).toFixed(3)})`);
                        g.fillStyle = l;
                        g.fillRect(p.l, y - 26, p.w, p.h + 40);
                        g.restore();
                    }
                    if (off > 0 && off < 1)
                        for (let z = 0; z < 2; z++)
                            S.crumb(p.l + rnd(0, p.w), p.t + p.h * off, rnd(-20, 20), rnd(10, 90), { ramp: SMOKE, fall: 120, r: rnd(.8, 2), life: rnd(.25, .5) });
                    if (t >= ON && !on) {
                        on = true;
                        h.drop();
                        S.move(pic, [{ transform: 'none' }, { transform: 'scale(.94)', offset: .25 }, { transform: 'scale(1.03)', offset: .6 }, { transform: 'none' }], { duration: 360, easing: 'ease-out' });
                        shove(S, p, { push: 10, far: 150, skip: (n) => n === pic });
                        warm(S, seen(app, '.ft-now'), 120);
                    }
                    return t < OPEN + 400;
                });
            } };
    },
};
export const shadeOff = {
    id: 'shade.off',
    when: (n) => (over(n, WEAR) && seen(n.app, '.ch-pic') ? {} : null),
    pre: ({ app }) => oldParts(app, OWN),
    post: ({ app }, d, was) => {
        const pic = seen(app, '.ch-pic'), h = holdParts(app, was, OWN);
        if (!pic) {
            h.drop();
            return null;
        }
        return { drop: h.drop, go: () => {
                const S = stage(app, { end: h.drop }), g = S.g, p = S.at(pic), PEEL = 380, GONE = 1050;
                S.when(PEEL, () => { h.drop(); S.move(pic, [{ transform: 'none' }, { transform: 'rotate(-3deg) translateX(-4px)', offset: .3 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); });
                S.run((t) => {
                    const come = both(part(t, 0, 200)), peel = both(part(t, 180, PEEL)), f = inn(part(t, PEEL, GONE), 1.7), a = peel * .5 + f * 1.1, H = p.h * mix(1.25, 2, peel);
                    const c = { x: p.x + 46 * peel + 70 * f, y: p.y + S.h * .72 * f }, sway = Math.sin(t / 110) * .1 * f;
                    const at = (q) => { const s = q - .5, an = a * .7 + sway; return { x: c.x - Math.sin(an) * s * H + Math.sin(q * 5 + t / 120) * 9 * f, y: c.y + Math.cos(an) * s * H * mix(1, .8, f) }; };
                    shade(g, at, H, .96 * come * (1 - part(t, GONE - 240, GONE)), t);
                    if (t > PEEL && t < GONE)
                        for (let z = 0; z < 3; z++) {
                            const q = at(rnd(.1, 1));
                            S.crumb(q.x + rnd(-26, 26), q.y, rnd(-40, 40), rnd(-110, -10), { ramp: SMOKE, fall: -40, r: rnd(.9, 2.6), len: .006, life: rnd(.3, .65) });
                        }
                    return t < GONE;
                });
            } };
    },
};
