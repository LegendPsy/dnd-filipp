// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/home/stone.js
import { classGlyph } from '../class-signs.js';
import { gemOf, lifeOf, LIFE } from './gem.js';
const REST = 45000, REST_DESK = 300000, TURN = 3600, ASLEEP = .12, MOST = 1.5e6;
const mod = (k, n) => ((k % n) + n) % n;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const KINDS = Object.keys(LIFE);
export function stoneOn(leaf, stage, o) {
    const cv = document.createElement('canvas'), desk = matchMedia('(hover: hover) and (pointer: fine)').matches, rest = desk ? REST_DESK : REST;
    cv.className = 'hm-gem';
    cv.setAttribute('aria-hidden', 'true');
    const gem = gemOf(cv);
    if (!gem)
        return null;
    leaf.prepend(cv);
    let list = o.heroes, asleep = !!o.asleep, v = o.at || 0, was = v, t = 20 + Math.random() * 60, last = 0, drawn = 0, raf = 0, skip = 0, beat = 0, each = desk ? 1 : 2, off = false, over = false, shown = false;
    const beats = [];
    let calm = false, pace = 1, weak = false, winAt = 0, winN = 0, sharp = 1, touched = performance.now(), hot = 0, dim = asleep ? ASLEEP : 1, face = NaN, rollAt = 0, from = 0, roll = 0;
    let speed = 0, lag = 0, lagV = 0;
    const rock = [0, 0], rockV = [0, 0], spot = { x: 0, y: 0, r: 1 };
    const who = (k) => (list.length ? list[mod(k, list.length)] : asleep ? '' : KINDS[mod(k, KINDS.length)]);
    const signs = () => {
        var _a;
        const c = Math.round(v);
        if (c === face)
            return null;
        face = c;
        if (!list.length && !asleep)
            (_a = o.onKind) === null || _a === void 0 ? void 0 : _a.call(o, who(c));
        return Promise.all([-2, -1, 0, 1, 2].map((d) => gem.put(mod(c + d, 5), classGlyph(who(c + d))))).then((x) => { if (x.some(Boolean)) {
            drawn = 0;
            go();
        } });
    };
    let first = null;
    const frame = (now) => {
        var _a;
        raf = 0;
        if (off)
            return;
        if (gem.dead) {
            cv.remove();
            off = true;
            (_a = o.onDead) === null || _a === void 0 ? void 0 : _a.call(o);
            return;
        }
        if (!gem.ready()) {
            raf = requestAnimationFrame(frame);
            return;
        }
        if (now <= beat) {
            raf = requestAnimationFrame(frame);
            return;
        }
        if (beat)
            beats.push(now - beat);
        beat = now;
        if (beats.length > 41) {
            const k = (desk ? 16.7 : 33.3) / (beats.sort((a, b) => a - b).slice(0, -3).reduce((a, b) => a + b, 0) / (beats.length - 3));
            beats.length = 0;
            if (Math.abs(k - each) > .7)
                each = clamp(Math.round(k), 1, 5);
        }
        if (calm && drawn && ++skip < each) {
            raf = requestAnimationFrame(frame);
            return;
        }
        skip = 0;
        const gap = last ? now - last : 16, dt = Math.min(.05, gap / 1000);
        last = now;
        const idle = now - touched, want = idle < rest && !weak && !o.reduce ? 1 : 0;
        pace = clamp(pace + (want ? dt * 1.5 : !weak ? -dt / 6 : -dt), 0, 1);
        const go1 = pace * pace * (3 - 2 * pace);
        if (o.reduce)
            pace = 0;
        if (!list.length && !asleep && want && shown) {
            if (!rollAt)
                rollAt = now;
            if (!roll && now - rollAt > TURN) {
                roll = 1e-6;
                from = Math.round(v);
                rollAt = now;
            }
            if (roll) {
                roll = Math.min(1, roll + dt / 1.15);
                v = from + 1 - (1 - roll) ** 3 + Math.sin(roll * Math.PI) * .03;
                if (roll >= 1) {
                    roll = 0;
                    v = from + 1;
                }
            }
        }
        else if (roll) {
            roll = 0;
            v = Math.round(v);
        }
        speed += ((v - was) / dt - speed) * Math.min(1, dt * 14);
        was = v;
        lagV += (-lag * 16 - lagV * 3.2 + speed * 9) * dt;
        lag = clamp(lag + lagV * dt, -2.4, 2.4);
        for (const i of [0, 1]) {
            rockV[i] += (-rock[i] * 120 - rockV[i] * 7) * dt;
            rock[i] += rockV[i] * dt;
        }
        hot -= hot * Math.min(1, dt * 2.2);
        t += dt * go1 * (1 + hot * 1.5);
        const lit = asleep ? ASLEEP : 1;
        dim += (lit - dim) * (o.reduce ? 1 : Math.min(1, dt * 2));
        const busy = Math.abs(speed) > .01 || roll > 0 || Math.abs(rockV[0]) + Math.abs(rockV[1]) > .02 || Math.abs(lagV) > .05 || hot > .05 || Math.abs(lit - dim) > .01;
        if (!shown || gap > 1000 || !winAt) {
            winAt = now;
            winN = 0;
        }
        else if (++winN && now - winAt > 800) {
            if (winN / (now - winAt) < .024) {
                if (sharp > .5) {
                    sharp *= .7;
                    size();
                }
                else if (!busy)
                    weak = true;
            }
            winAt = now;
            winN = 0;
        }
        const c = signs();
        first || (first = c);
        if (!shown && first) {
            const f = first;
            first = Promise.resolve();
            f.then(() => { var _a; shown = true; drawn = 0; cv.classList.add('is-on'); go(); (_a = o.onReady) === null || _a === void 0 ? void 0 : _a.call(o); });
        }
        if (busy || !drawn || pace > 0) {
            drawn = now;
            const k = Math.floor(v), x = v - k, breath = .10 * Math.sin(t * .9) + .07 * Math.sin(t * 2.3 + 1);
            gem.draw({ v, ...spot, a: lifeOf(who(k)), b: lifeOf(who(k + 1)), mix: x * x * (3 - 2 * x), t: t % 900, lag, hot: hot + breath, dim,
                rock: [rock[0] + .03 * Math.sin(t * .55) * go1, rock[1] + .022 * Math.sin(t * .41 + 1) * go1] });
        }
        calm = !busy;
        if (busy || pace > 0)
            raf = requestAnimationFrame(frame);
        else
            last = beat = winAt = 0;
    };
    const go = () => { if (!raf && !off)
        raf = requestAnimationFrame(frame); };
    const poke = () => { touched = performance.now(); go(); };
    function size() {
        const L = leaf.getBoundingClientRect(), b = stage.getBoundingClientRect();
        if (!L.width || !L.height)
            return;
        gem === null || gem === void 0 ? void 0 : gem.size(L.width, L.height, Math.min(devicePixelRatio || 1, 2, Math.sqrt(MOST / (L.width * L.height))) * sharp);
        Object.assign(spot, { x: b.left - L.left + b.width / 2, y: b.top - L.top + b.height / 2, r: Math.max(24, Math.min(b.width / 2 - 10, b.height / 2 - 6, 250) / 1.43) });
        drawn = 0;
        go();
    }
    const watch = new ResizeObserver(size);
    watch.observe(leaf);
    watch.observe(stage);
    stage.addEventListener('pointerdown', (e) => {
        poke();
        if (o.reduce || asleep)
            return;
        const b = cv.getBoundingClientRect(), x = (e.clientX - b.left - spot.x) / spot.r, y = (e.clientY - b.top - spot.y) / spot.r;
        if (Math.hypot(x, y) > 1.15)
            return;
        rockV[0] += x * 2.2;
        rockV[1] += y * 2.2;
        hot = Math.max(hot, .7);
    }, { passive: true });
    const seen = () => { off = over || document.hidden; last = beat = winAt = 0; if (off) {
        cancelAnimationFrame(raf);
        raf = 0;
    }
    else
        poke(); };
    document.addEventListener('visibilitychange', seen);
    return {
        el: cv, poke,
        look(x) { if (x === v)
            return; v = x; poke(); },
        heroes(next, i, sleep, birth) { list = next; asleep = sleep; v = was = i; roll = 0; rollAt = 0; face = NaN; if (birth && !o.reduce)
            hot = 1.2; drawn = 0; poke(); },
        enter() { if (!o.reduce)
            hot = 1.6; poke(); },
        back() { hot = 0; poke(); },
        pause(x) { over = x; seen(); },
        end() { off = true; cancelAnimationFrame(raf); watch.disconnect(); document.removeEventListener('visibilitychange', seen); gem.end(); cv.remove(); },
    };
}
