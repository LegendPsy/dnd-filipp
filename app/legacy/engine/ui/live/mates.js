// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/mates.js
import { stage, clamp, part, mix, inn, out, both, rnd, RAMP } from './kit.js';
import { shot } from './shot.js';
const ROWS = '.party-tab .party-m[data-seat]';
export const mateRow = (app, seat) => app.querySelector(`.party-tab .party-m[data-seat="${seat}"]`);
function pushed(S, f) {
    const list = () => ([...S.app.querySelectorAll(`${ROWS}, .party-tab .party-see, .party-tab .party-sec`)]);
    const key = (n) => n.dataset.seat || n;
    const was = new Map(list().map((n) => [key(n), n.getBoundingClientRect().top]));
    f();
    const moved = [];
    for (const n of list()) {
        const t0 = was.get(key(n));
        if (t0 === undefined || moved.some((m) => m.contains(n)))
            continue;
        const d = t0 - n.getBoundingClientRect().top;
        if (Math.abs(d) < 1)
            continue;
        moved.push(n);
        S.move(n, [{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3, 1.35, .5, 1)' });
    }
}
function land(S, seat, name) {
    var _a;
    const tag = [...(((_a = mateRow(S.app, seat)) === null || _a === void 0 ? void 0 : _a.querySelectorAll('.party-tag')) || [])].find((x) => { var _a; return (_a = x.textContent) === null || _a === void 0 ? void 0 : _a.startsWith(name); });
    S.move(tag, [{ transform: 'translateY(-26px) scale(1.12)', opacity: 0 }, { transform: 'translateY(-20px) scale(1.12)', opacity: 1, offset: .25, easing: 'cubic-bezier(.5, 0, .9, .5)' },
        { transform: 'none', offset: .62 }, { transform: 'scale(1.06, .86)', offset: .74 }, { transform: 'none' }], { duration: 420 });
}
const knock = (S, n, k) => S.move(n, [{ transform: 'none' }, { transform: `translate(${-9 * k}px, ${3 * k}px) rotate(${-.7 * k}deg)`, offset: .16 },
    { transform: `translate(${4 * k}px, ${-1.5 * k}px) rotate(${.25 * k}deg)`, offset: .46 }, { transform: 'none' }], { duration: 340, easing: 'ease-out' });
function shake(S, seat, c, k) {
    for (const n of (S.app.querySelectorAll(ROWS))) {
        if (n.dataset.seat === seat)
            continue;
        const p = S.at(n), dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy) || 1, f = k * Math.exp(-d / 150);
        S.move(n, [{ transform: 'none' }, { transform: `translate(${dx / d * f}px, ${dy / d * f}px)`, offset: .25 }, { transform: 'none' }], { duration: 280, delay: d / 6 });
    }
}
function glass(r) {
    const n = r.querySelector('.party-hp-f'), css = n ? getComputedStyle(n) : null;
    const all = [...`${css === null || css === void 0 ? void 0 : css.backgroundImage} ${css === null || css === void 0 ? void 0 : css.backgroundColor}`.matchAll(/rgba?\(([^)]+)\)/g)].map((m) => m[1].split(',').map(Number)).filter((c) => { var _a; return ((_a = c[3]) !== null && _a !== void 0 ? _a : 1) === 1; });
    return all.length ? [all[all.length > 1 ? all.length - 2 : 0], all[all.length - 1]] : [[212, 92, 80], [236, 146, 98]];
}
function bar(S, seat, a, b) {
    const r = mateRow(S.app, seat), box = r === null || r === void 0 ? void 0 : r.querySelector('.party-hp'), f = (r === null || r === void 0 ? void 0 : r.querySelector('.party-hp-f')), n = r === null || r === void 0 ? void 0 : r.querySelector('.party-hp-v b');
    if (!r || !box || !f || !n)
        return null;
    f.style.transition = 'none';
    const pct = (v) => 100 * clamp(v[0] / Math.max(1, v[1]));
    const put = (q) => {
        f.style.width = `${mix(pct(a), pct(b), q)}%`;
        n.textContent = `${Math.round(mix(a[0], b[0], q))}`;
    };
    return { r, put, p: S.at(box), x0: pct(a) / 100, x1: pct(b) / 100, end: () => { put(1); f.style.transition = ''; } };
}
export const SCENES = {
    hurt(app, e, o) {
        const S = stage(app, { end: o.done }), g = S.g, a = e.a || [0, 0], b = e.b || [0, 0];
        o.turn();
        const h = bar(S, e.seat, a, b);
        if (!h) {
            S.end();
            return;
        }
        h.put(0);
        S.back(h.end);
        const X = (q) => h.p.l + h.p.w * q, x0 = X(h.x1), x1 = X(h.x0);
        const [c0, c1] = glass(h.r);
        const k = clamp((a[0] - b[0]) / Math.max(1, b[1])), force = .8 + Math.min(1, k * 2) * .6, HIT = 110;
        let hit = false;
        const list = [];
        const split = () => {
            const n = Math.max(3, Math.round((x1 - x0) / 15)), H = h.p.h + 3;
            for (let i = 0; i < n; i++) {
                const l = mix(x0, x1, i / n), r = mix(x0, x1, (i + 1) / n), c = (l + r) / 2, m = rnd(-3, 3), q = i / n;
                const col = `rgb(${[0, 1, 2].map((j) => Math.round(mix(c0[j], c1[j], q))).join(', ')})`;
                const top = [[l - c, -H / 2], [r - c, -H / 2], [r - c, m], [0, H / 2]], low = [[l - c, -H / 2 + 1], [0, H / 2], [l - c, H / 2]];
                for (const [up, pts] of ([[1, top], [.7, low]])) {
                    list.push({ pts, x: c, y: h.p.y, vx: rnd(-40, 60) + q * 110 * force, vy: rnd(-250, -110) * force * up, a: 0, w: rnd(-11, 11), c: col });
                }
            }
            for (let i = 0; i < 14 + 30 * k; i++)
                S.crumb(rnd(x0, x1), h.p.y, rnd(-90, 170) * force, rnd(-240, -20) * force, { ramp: RAMP.blood, r: rnd(.5, 1.5) });
        };
        S.run((t, dt) => {
            if (t < HIT) {
                const q = part(t, 30, HIT), top = h.p.t - 5, H = h.p.h + 10;
                g.strokeStyle = '#fff1e2';
                g.lineWidth = 2;
                g.beginPath();
                g.moveTo(x0 + 2, top);
                g.lineTo(x0 - 2, top + H * .45 * q);
                g.lineTo(x0 + 2, top + H * q);
                g.stroke();
            }
            if (t >= HIT && !hit) {
                hit = true;
                h.put(1);
                knock(S, h.r, force);
                shake(S, e.seat, S.at(h.r), 5 * force);
                split();
            }
            const fade = 1 - part(t, HIT + 520, HIT + 760);
            for (const c of list) {
                c.vy += 1350 * dt;
                c.x += c.vx * dt;
                c.y += c.vy * dt;
                c.a += c.w * dt;
                g.save();
                g.globalAlpha = fade;
                g.translate(c.x, c.y);
                g.rotate(c.a);
                g.beginPath();
                c.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
                g.closePath();
                g.fillStyle = c.c;
                g.fill();
                g.strokeStyle = 'rgba(255, 226, 205, .7)';
                g.lineWidth = .8;
                g.stroke();
                g.restore();
            }
            return t < HIT + 780;
        });
    },
    sick(app, e, o) {
        const S = stage(app, { end: o.done }), g = S.g, r = mateRow(app, e.seat);
        if (!r) {
            S.end();
            return;
        }
        const at = S.at(r), pic = shot(r), END = 1380, N = 26, foot = at.t + at.h;
        let show = () => { }, back = false;
        if (pic)
            S.when(40, () => { show = S.hide(r); });
        const bubbles = Array.from({ length: 24 }, () => ({ x: at.l + rnd(10, at.w - 10), r: rnd(1.8, 5.5), v: rnd(60, 130), d: rnd(60, 800) }));
        S.run((t) => {
            const sick = part(t, 40, 360) * (1 - both(part(t, 900, END - 60)));
            if (pic && t > 45 && t < END - 40) {
                const k = pic.canvas.height / at.h, sh = at.h / N;
                for (let i = 0; i < N; i++) {
                    const v = i / N, dx = (Math.sin(t / 150 - v * 2.6) * 8 + Math.sin(t / 88 - v * 4) * 2) * sick;
                    g.drawImage(pic.canvas, 0, i * sh * k, pic.canvas.width, sh * k + 1, at.l + dx, at.t + i * sh, at.w, sh + 1);
                }
            }
            else if (t >= END - 40 && !back) {
                back = true;
                show();
                pushed(S, o.turn);
                land(S, e.seat, e.n || '');
            }
            const top = mix(foot, at.t + at.h * .12, out(part(t, 60, 700), 1.6) * (1 - inn(part(t, 960, END - 40), 1.6)));
            g.save();
            g.beginPath();
            g.roundRect(at.l, at.t, at.w, at.h, 14);
            g.clip();
            const c = g.createLinearGradient(0, top, 0, foot);
            c.addColorStop(0, `rgba(150, 214, 92, ${.3 * sick})`);
            c.addColorStop(1, `rgba(92, 164, 50, ${.58 * sick})`);
            g.fillStyle = c;
            g.beginPath();
            g.moveTo(at.l, foot);
            for (let i = 0; i <= 20; i++)
                g.lineTo(at.l + at.w * i / 20, top + Math.sin(t / 120 + i * .8) * 3.5 * sick);
            g.lineTo(at.l + at.w, foot);
            g.fill();
            for (const u of bubbles) {
                const s = (t - u.d) / 1000, y = foot - s * u.v, x = u.x + Math.sin(s * 7 + u.d) * 4;
                if (s < 0 || y < top + 3 || sick <= .02)
                    continue;
                g.strokeStyle = `rgba(214, 250, 160, ${.8 * sick})`;
                g.lineWidth = 1.2;
                g.beginPath();
                g.arc(x, y, u.r, 0, 6.29);
                g.stroke();
                g.fillStyle = `rgba(232, 255, 194, ${.6 * sick})`;
                g.beginPath();
                g.arc(x - u.r * .35, y - u.r * .35, u.r * .24, 0, 6.29);
                g.fill();
            }
            g.restore();
            return t < END + 380;
        });
    },
};
