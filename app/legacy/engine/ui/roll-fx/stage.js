// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/roll-fx/stage.js
import { RAMP, rnd } from '../live/kit.js';
import { puff } from './tex.js';
export const SPARK = {
    fire: [[.16, '#fffbe6'], [.4, '#ffd977'], [.7, '#ff8f33'], [1, '#c2401a']],
    elec: [[.25, '#ffffff'], [.6, '#a9dcff'], [1, '#4d86ff']],
    acid: [[.3, '#f4ffc4'], [.7, '#bfe84a'], [1, '#7ea62a']],
    poi: [[.3, '#e4f2ae'], [.7, '#a5c65a'], [1, '#6c8a3a']],
    force: [[.25, '#ffffff'], [.6, '#c3b8ff'], [1, '#7a63f0']],
    necro: [[.3, '#eee6f6'], [.7, '#b6a2cc'], [1, '#76628f']],
    rad: [[.3, '#ffffff'], [.65, '#ffe9a8'], [1, '#e0a445']],
    psy: [[.25, '#ffffff'], [.6, '#ff9fdc'], [1, '#b93d96']],
    snd: [[.4, '#ffffff'], [.75, '#d2e0f2'], [1, '#95a6bd']],
    water: [[.3, '#ffffff'], [.7, '#b4e6fa'], [1, '#5aa4c8']],
    leaf: [[.4, '#d8ee9a'], [.8, '#8fb84e'], [1, '#5f8034']],
};
const ramp = (n) => SPARK[n] || (n === 'cold' ? RAMP.ice : (RAMP)[n]) || RAMP.gold;
export const tone = (r, q) => (r.find(([to]) => q <= to) || r[r.length - 1])[1];
export function fxStage(layer, cube, tray) {
    const mk = (cls) => { const c = document.createElement('canvas'); c.className = `r2-fx ${cls}`; c.setAttribute('aria-hidden', 'true'); return c; };
    const lo = mk('is-lo'), hi = mk('is-hi');
    const gl = (lo.getContext('2d')), gh = (hi.getContext('2d'));
    let acts = [];
    let later = [];
    let post = [];
    let dots = [];
    const seen = new Map();
    let raf = 0, last = 0, k = 1, dirty = false, gen = 0, inside = false;
    const size = () => {
        const c = cube();
        if (lo.nextSibling !== c)
            c.before(lo);
        if (hi.previousSibling !== c)
            c.after(hi);
        const w = c.clientWidth, h = c.clientHeight;
        k = Math.min(2, devicePixelRatio || 1);
        if (S.w !== w || S.h !== h || lo.width !== Math.round(w * k)) {
            S.w = w;
            S.h = h;
            for (const x of [lo, hi]) {
                x.width = Math.round(w * k);
                x.height = Math.round(h * k);
            }
        }
    };
    const wake = () => { if (!raf && !inside) {
        size();
        last = 0;
        raf = requestAnimationFrame(tick);
    } };
    const tick = (now) => {
        raf = 0;
        inside = true;
        try {
            frame(now);
        }
        finally {
            inside = false;
        }
        if (dirty)
            raf = requestAnimationFrame(tick);
    };
    const frame = (now) => {
        const dt = last ? Math.min(.034, (now - last) / 1000) : 1 / 60;
        last = now;
        S.now += dt * 1000;
        follow(dt);
        for (const g of [gl, gh]) {
            g.setTransform(k, 0, 0, k, 0, 0);
            g.globalAlpha = 1;
            g.globalCompositeOperation = 'source-over';
            g.clearRect(0, 0, S.w, S.h);
        }
        const my = gen;
        for (const x of later.filter((l) => l.at <= S.now)) {
            later = later.filter((l) => l !== x);
            x.f();
            if (my !== gen)
                return;
        }
        const was = acts;
        acts = [];
        const left = was.filter((a) => my === gen && a.f(S.now - a.t0, dt) !== false);
        if (my !== gen)
            return;
        acts = left.concat(acts);
        S.dots(dt);
        post = post.filter((a) => { for (const g of [gl, gh]) {
            g.globalAlpha = 1;
            g.globalCompositeOperation = 'source-over';
        } return a.f(gl, gh, S.now - a.t0, dt) !== false; });
        if (my !== gen)
            return;
        if (acts.length || later.length || dots.length || post.length || [...seen.values()].some((d) => d.die.state === 'fly' || d.die.state === 'wait'))
            dirty = true;
        else {
            dirty = false;
            seen.clear();
        }
    };
    const beat = (now) => {
        if (!raf)
            return;
        cancelAnimationFrame(raf);
        if (now === last)
            raf = requestAnimationFrame(tick);
        else
            tick(now);
    };
    const follow = (dt) => {
        const t = tray();
        if (!t)
            return;
        for (const d of seen.values()) {
            const p = t.look(d.die);
            if (dt <= .002)
                continue;
            if (d.at) {
                d.vx = (p.x - d.x) / dt;
                d.vy = (p.y - d.y) / dt;
            }
            d.x = p.x;
            d.y = p.y;
            d.r = p.r;
            d.at++;
            d.trail.push([p.x, p.y]);
            if (d.trail.length > 14)
                d.trail.shift();
        }
    };
    const S = {
        w: 0, h: 0, now: 0, lo: gl, hi: gh, wake, cube, beat, hop: (_x, _y, _k) => { },
        get tray() { return tray(); },
        get busy() { return dirty; },
        get all() { return [...seen.values()]; },
        stuck: null,
        die(die) {
            var _a;
            let d = seen.get(die);
            if (!d) {
                const p = ((_a = tray()) === null || _a === void 0 ? void 0 : _a.look(die)) || { x: 0, y: 0, r: 20 };
                d = { die, x: p.x, y: p.y, r: p.r, vx: 0, vy: 0, hits: 0, at: 0, trail: [] };
                seen.set(die, d);
            }
            dirty = true;
            wake();
            return d;
        },
        run(f) { dirty = true; size(); acts.push({ f, t0: S.now }); wake(); },
        after(f) { dirty = true; size(); post.push({ f, t0: S.now }); wake(); },
        when(ms, f) { dirty = true; later.push({ at: S.now + ms, f }); wake(); },
        dot(kind, x, y, vx, vy, p = {}) {
            if (dots.length > 520)
                dots.shift();
            const d = ({ k: kind, x, y, z: 0, vx, vy, vz: 0, t: 0, life: .5, r: 1, r1: 0, ramp: RAMP.gold, m: 'fire', fall: 0, drag: 1.6, len: .016, rot: 0, spin: 0, a: 1, lo: false, add: false, seed: (Math.random() * 3) | 0, pts: [], c: [], keep: 0, ...p });
            dots.push(d);
            dirty = true;
            wake();
            return d;
        },
        spark(x, y, vx, vy, c, p) { return S.dot('s', x, y, vx, vy, { ramp: ramp(c), r: .5 + Math.random() ** 2.4 * 1.2, life: rnd(.25, .6), fall: 420, drag: 2.2, ...p }); },
        puff(m, x, y, vx, vy, r, r1, life, p) { return S.dot('p', x, y, vx, vy, { m, r, r1, life, rot: Math.random() * 6.3, spin: rnd(-1.6, 1.6), drag: 3.2, ...p }); },
        shard(x, y, vx, vy, size, c, p) {
            const n = 3 + ((Math.random() * 3) | 0), pts = [];
            for (let i = 0; i < n; i++) {
                const a = (i / n) * 6.283 + rnd(-.35, .35), r = size * rnd(.55, 1.25);
                pts.push(Math.cos(a) * r * 1.35, Math.sin(a) * r * .8);
            }
            return S.dot('h', x, y, vx, vy, { pts, c, r: size, life: rnd(.55, .95), vz: rnd(160, 420), rot: Math.random() * 6.3, spin: rnd(-14, 14), drag: 1.4, ...p });
        },
        light(g, x, y, r, a, rgb) {
            if (a <= .004 || r <= 0)
                return;
            const l = g.createRadialGradient(x, y, 0, x, y, r);
            l.addColorStop(0, `rgba(${rgb}, ${a})`);
            l.addColorStop(.35, `rgba(${rgb}, ${a * .4})`);
            l.addColorStop(1, `rgba(${rgb}, 0)`);
            g.fillStyle = l;
            g.fillRect(x - r, y - r, r * 2, r * 2);
        },
        dots(dt) {
            var _a;
            for (let i = dots.length - 1; i >= 0; i--) {
                const d = dots[i];
                d.t += dt;
                const q = d.t / d.life;
                if (q >= 1) {
                    dots.splice(i, 1);
                    continue;
                }
                if (q < 0)
                    continue;
                const dr = Math.max(0, 1 - d.drag * dt);
                if (d.to) {
                    const tx = d.to.x - d.x, ty = d.to.y - d.y;
                    const r2 = tx * tx + ty * ty;
                    if (d.t > .12 && (r2 < 170 || (r2 < 2600 && tx * d.vx + ty * d.vy < -.75 * Math.sqrt(r2 * (d.vx * d.vx + d.vy * d.vy)))))
                        d.t = d.life;
                    d.vx += tx * d.to.k * dt;
                    d.vy += ty * d.to.k * dt;
                }
                d.vx *= dr;
                d.vy = d.vy * dr + d.fall * dt;
                d.x += d.vx * dt;
                d.y += d.vy * dt;
                d.rot += d.spin * dt;
                if (d.vz || d.z) {
                    d.z += d.vz * dt;
                    d.vz -= 1500 * dt;
                    if (d.z < 0) {
                        d.z = 0;
                        (_a = d.hit) === null || _a === void 0 ? void 0 : _a.call(d, d);
                        if (d.vz < -90) {
                            d.vz *= -.34;
                            d.vx *= .55;
                            d.vy *= .55;
                            d.spin *= .5;
                        }
                        else {
                            d.vz = 0;
                            d.vx *= .7;
                            d.vy *= .7;
                            d.spin *= .6;
                        }
                    }
                }
                const g = d.lo ? gl : gh;
                g.globalCompositeOperation = d.add ? 'lighter' : 'source-over';
                const y = d.y - d.z * .55, up = 1 + d.z / 420;
                if (d.k === 's') {
                    g.lineCap = 'round';
                    g.strokeStyle = tone(d.ramp, q);
                    g.globalAlpha = (q > .8 ? (1 - q) / .2 : 1) * d.a;
                    g.lineWidth = d.r * 2;
                    g.beginPath();
                    g.moveTo(d.x - d.vx * d.len, y - (d.vy - d.vz * .55) * d.len);
                    g.lineTo(d.x, y);
                    g.stroke();
                }
                else if (d.k === 'p') {
                    g.globalAlpha = d.a * Math.min(1, d.t / .03);
                    puff(g, d.m, d.seed, q, d.x, y, d.r + (d.r1 - d.r) * (1 - (1 - q) ** 2), d.rot);
                }
                else if (d.k === 'h') {
                    const left = q > .6 ? 1 - (q - .6) / .4 : 1, s = up * Math.sqrt(left);
                    const face = Math.cos(d.rot * 1.7);
                    g.save();
                    g.translate(d.x, y);
                    g.rotate(d.rot);
                    g.scale(s, s * (d.z > 0 ? .35 + .65 * Math.abs(face) : .8));
                    g.globalAlpha = d.a;
                    g.beginPath();
                    for (let j = 0; j < d.pts.length; j += 2)
                        g.lineTo(d.pts[j], d.pts[j + 1]);
                    g.closePath();
                    g.fillStyle = face > 0 ? d.c[0] : d.c[1];
                    g.fill();
                    g.beginPath();
                    g.moveTo(d.pts[0], d.pts[1]);
                    g.lineTo(d.pts[2], d.pts[3]);
                    g.lineTo(d.pts[4], d.pts[5]);
                    g.closePath();
                    g.fillStyle = face > 0 ? d.c[1] : d.c[0];
                    g.fill();
                    if (d.c[2]) {
                        g.strokeStyle = d.c[2];
                        g.lineWidth = .8;
                        g.stroke();
                    }
                    g.restore();
                }
                else {
                    const v = Math.hypot(d.vx, d.vy - d.vz * .55), st = d.z > 0 ? Math.min(1.9, 1 + v / 420) : 1, left = q > .5 ? Math.sqrt(1 - (q - .5) / .5) : 1;
                    g.save();
                    g.translate(d.x, y);
                    g.rotate(Math.atan2(d.vy - d.vz * .55, d.vx));
                    g.globalAlpha = d.a;
                    const rx = d.r * up * left * st, ry = d.r * up * left / Math.sqrt(st);
                    g.fillStyle = d.c[1];
                    g.beginPath();
                    g.ellipse(0, 0, rx, ry, 0, 0, 6.3);
                    g.fill();
                    g.fillStyle = d.c[0];
                    g.beginPath();
                    g.ellipse(-rx * .12, -ry * .2, rx * .72, ry * .62, 0, 0, 6.3);
                    g.fill();
                    if (d.r > 1.6) {
                        g.fillStyle = '#fff';
                        g.globalAlpha = d.a * .8;
                        g.beginPath();
                        g.ellipse(-rx * .3, -ry * .38, rx * .2, ry * .16, 0, 0, 6.3);
                        g.fill();
                    }
                    g.restore();
                }
            }
            gl.globalAlpha = gh.globalAlpha = 1;
            gl.globalCompositeOperation = gh.globalCompositeOperation = 'source-over';
        },
        clear() {
            gen++;
            acts = [];
            later = [];
            dots = [];
            post = [];
            seen.clear();
            S.stuck = null;
            dirty = false;
            cancelAnimationFrame(raf);
            raf = 0;
            for (const [g, c] of ([[gl, lo], [gh, hi]])) {
                g.setTransform(1, 0, 0, 1, 0, 0);
                g.clearRect(0, 0, c.width, c.height);
            }
        },
    };
    return S;
}
