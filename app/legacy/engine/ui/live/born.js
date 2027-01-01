// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/born.js
import { stage, part, mix, inn, out, both, rnd, RAMP, shove, press, warm, seen } from './kit.js';
import { shot } from './shot.js';
import { warmPics } from '../../body/gl/pics.js';
const ROOTS = '.sheet-pane, .w-hero, .side.is-docked, .side-layer.is-docked, .mg-layer.is-docked, .tabbar';
const whole = (n) => n.matches('button, .ch-pic, h1, h2, h3, p, svg, canvas, input, .tile') || !n.children.length;
function pieces(app) {
    var _a;
    const all = new Set();
    const into = (n) => {
        const r = n.getClientRects()[0];
        if (n.matches('.live-fx, .vit-hp'))
            return;
        if (!r) {
            if (getComputedStyle(n).display === 'contents')
                for (const x of n.children)
                    into(x);
            return;
        }
        if (r.bottom < 0 || r.top > innerHeight)
            return;
        if (whole(n)) {
            if (r.width > 3 && r.height > 3)
                all.add((n));
        }
        else
            for (const x of n.children)
                into(x);
    };
    for (const n of app.querySelectorAll(ROOTS))
        if (!((_a = n.parentElement) === null || _a === void 0 ? void 0 : _a.closest(ROOTS)))
            into(n);
    return [...all];
}
export const heartReady = () => Promise.race([warmPics(), new Promise((ok) => { setTimeout(ok, 4000); })]);
export const born = {
    id: 'win.born',
    when: () => null,
    ready: heartReady,
    smooth: true,
    post: ({ app }) => {
        const kept = [...pieces(app), ...[seen(app, '.vit-hp')].filter((n) => !!n)].map((n) => [n, n.style.visibility]);
        for (const [n] of kept)
            n.style.visibility = 'hidden';
        const drop = () => { for (const [n, v] of kept.splice(0))
            n.style.visibility = v; };
        return { drop, go: () => {
                var _a;
                drop();
                const S = stage(app, { steady: true }), g = S.g, pane = seen(app, '.sheet-pane'), o = pane ? S.at(pane) : { l: 0, t: 0, w: S.w, h: S.h, x: S.w / 2, y: S.h / 2 };
                const vit = seen(app, '.vit-hp'), seal = seen(app, '.hp-seal'), bar = seen(app, '.hp-bar'), home = seal ? S.at(seal) : { x: S.w - 60, y: 40, w: 68, h: 68, l: 0, t: 0 };
                const pic = seal && ((_a = shot(seal, 4)) === null || _a === void 0 ? void 0 : _a.canvas), BIG = Math.min(170, o.w * .4), c = { x: o.x, y: o.t + o.h * .46 };
                const FALL = 300, B1 = 720, B2 = 1640, SIT = 1980, END = 2700;
                const showVit = S.hide(vit), far = Math.hypot(S.w, S.h) * .55;
                const list = pieces(app).map((n) => {
                    const p = S.at(n), dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy) || 1, side = rnd(-1, 1) * d * .2;
                    const pts = Array.from({ length: 25 }, (_, i) => { const q = i / 24, b = Math.sin(q * Math.PI) * side + Math.sin(q * 11 + side) * 3.4 * Math.sin(q * Math.PI); return [c.x + dx * q - dy / d * b, c.y + dy * q + dx / d * b]; });
                    const at = B1 + 30 + rnd(0, 60), hit = at + 150 + 560 * Math.min(1, d / far) ** .8;
                    return { n, p, dx: dx / d, dy: dy / d, pts, at, hit, up: false, show: S.hide(n), w: rnd(2.2, 3.8), bare: false };
                });
                if (list.length > 56)
                    list.forEach((x, i) => { x.bare = i % 2 > 0; });
                const beat = (t, at) => { const s = t - at; return s < 0 || s > 420 ? 0 : s < 70 ? -s / 70 * .13 : s < 170 ? mix(-.13, .17, (s - 70) / 100) : .17 * Math.exp(-(s - 170) / 80) * Math.cos((s - 170) / 46); };
                const heart = (x, y, w, sx, sy) => { const h = w * home.h / home.w; if (pic)
                    g.drawImage(pic, x - w * sx / 2, y - h * sy / 2, w * sx, h * sy); };
                let hit = false, one = false, sat = false;
                S.run((t) => {
                    if (t < FALL) {
                        const y = mix(-40, c.y, inn(t / FALL, 1.7)), v = 40 + 90 * t / FALL, l = g.createLinearGradient(0, y - v, 0, y);
                        l.addColorStop(0, 'rgba(255, 120, 90, 0)');
                        l.addColorStop(1, 'rgba(255, 236, 200, .95)');
                        g.strokeStyle = l;
                        g.lineWidth = 5;
                        g.lineCap = 'round';
                        g.beginPath();
                        g.moveTo(c.x, y - v);
                        g.lineTo(c.x, y);
                        g.stroke();
                        S.light(c.x, y, 60, .55, '255, 170, 120');
                    }
                    if (!hit && t >= FALL) {
                        hit = true;
                        for (let i = 0; i < 30; i++) {
                            const f = rnd(0, 6.283), v = rnd(60, 330);
                            S.crumb(c.x, c.y, Math.cos(f) * v, Math.sin(f) * v - 60, { ramp: i % 3 ? RAMP.gold : RAMP.blood, r: rnd(.6, 1.9) });
                        }
                    }
                    g.lineCap = 'round';
                    g.lineJoin = 'round';
                    for (const x of list) {
                        const head = out(part(t, x.at, x.hit), 1.5), tail = inn(part(t, x.hit + 40, x.hit + 330), 1.5);
                        if (!x.bare && head > 0 && tail < 1)
                            for (const [col, k] of ([['rgba(74, 12, 22, .85)', 1.9], ['#c23a3f', 1], ['#ffc794', .34]])) {
                                const a = Math.floor(tail * 24), b = head * 24;
                                g.strokeStyle = col;
                                for (let i = a; i < b; i++) {
                                    const p = x.pts[i], q = x.pts[i + 1], f = Math.min(1, b - i);
                                    g.lineWidth = x.w * k * (1 - i / 34);
                                    g.beginPath();
                                    g.moveTo(p[0], p[1]);
                                    g.lineTo(mix(p[0], q[0], f), mix(p[1], q[1], f));
                                    g.stroke();
                                }
                            }
                        if (!x.up && t >= x.hit) {
                            x.up = true;
                            x.show();
                            const m = 11;
                            S.move(x.n, [{ opacity: 0, transform: `translate(${-x.dx * 6}px, ${-x.dy * 6}px) scale(.8)` }, { opacity: 1, transform: `translate(${x.dx * m * .5}px, ${x.dy * m * .5}px) scale(1.05)`, offset: .4 }, { transform: `translate(${-x.dx * 1.5}px, ${-x.dy * 1.5}px) scale(.99)`, offset: .7 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
                            warm(S, x.n);
                            const p = x.pts[24];
                            for (let i = 0; i < 3; i++)
                                S.crumb(p[0], p[1], x.dx * 60 + rnd(-90, 90), x.dy * 60 + rnd(-120, 20), { ramp: RAMP.gold, r: rnd(.4, 1.1), life: rnd(.2, .45) });
                        }
                    }
                    if (t >= FALL && !sat) {
                        const q = part(t, FALL, FALL + 300), grow = q < 1 ? 1 - Math.exp(-6 * q) * Math.cos(q * 9) : 1, go = both(part(t, B2 + 150, SIT)), b = beat(t, B1) + beat(t, B1 + 460) * .7 + beat(t, B2);
                        const w = mix(BIG, home.w, go) * Math.max(.02, grow), x = mix(c.x, home.x, go), y = mix(c.y, home.y, go) - Math.sin(go * Math.PI) * 46, s = Math.sin(go * Math.PI) * .12;
                        S.light(x, y, w * 1.15, .34 + Math.max(0, b) * 1.6, '255, 96, 80');
                        heart(x, y, w, 1 + b - s, 1 + b * .8 + s);
                    }
                    if (!one && t >= B1 + 70) {
                        one = true;
                        for (let i = 0; i < 20; i++) {
                            const f = rnd(0, 6.283);
                            S.crumb(c.x + Math.cos(f) * BIG * .4, c.y + Math.sin(f) * BIG * .36, Math.cos(f) * rnd(60, 220), Math.sin(f) * rnd(60, 220), { ramp: RAMP.blood, r: rnd(.5, 1.5), fall: 300 });
                        }
                    }
                    if (!sat && t >= SIT) {
                        sat = true;
                        showVit();
                        press(S, seal, 1.5);
                        warm(S, seal);
                        shove(S, home, { push: 12, far: 420, skip: (n) => n === vit });
                        S.move(bar, [{ clipPath: 'inset(-6px -6px -6px 100%)' }, { clipPath: 'inset(-6px -6px -6px -6px)' }], { duration: 460, easing: 'cubic-bezier(.3, .1, .3, 1)', fill: 'backwards' });
                        for (let i = 0; i < 26; i++)
                            S.crumb(home.x + rnd(-20, 20), home.y + rnd(-10, 20), rnd(-260, 60), rnd(-160, 120), { ramp: RAMP.blood, r: rnd(.5, 1.7) });
                    }
                    return t < END;
                });
            } };
    },
};
