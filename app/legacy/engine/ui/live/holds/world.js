// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/holds/world.js
import { part, inn, mix, clamp } from '../kit.js';
import { shot } from '../shot.js';
import { wide } from '../../wide-mode.js';
import { fxStage } from '../../roll-fx/stage.js';
export const PULL = 540;
export function world(S, { view, page, els, from, me, c }) {
    const pad = document.createElement('canvas');
    pad.className = 'r2-fx';
    S.layer.prepend(pad);
    const F = fxStage(S.layer, () => pad, () => null);
    F.run(() => false);
    S.back(() => F.clear());
    const v = page || view, list = els.map((el) => ({ el, ...S.at(el) })).filter((p) => p.w > 20 && p.h > 14 && p.y > v.t && p.y < v.t + v.h && p.x > v.l && p.x < v.l + v.w);
    return {
        S, F, lo: F.lo, hi: F.hi, view, list, me: { el: me, ...S.at(me) }, from: from ? S.at(from) : S.at(me), c, k: clamp(view.w / 400, .8, 1.5), f: Math.max(1, view.w / 430),
        pull(x, y, out) {
            const at = Math.min(200, Math.hypot(x - c.x, y - c.y) * .3), q = out <= 0 ? 0 : inn(part(out, at, at + 300), 2.2);
            return [mix(x, c.x, q), mix(y, c.y, q), q];
        },
        gaps(g, f) {
            g.save();
            g.beginPath();
            g.rect(view.l, view.t, view.w, view.h);
            for (const p of list)
                g.roundRect(p.l, p.t, p.w, p.h, 9);
            g.clip('evenodd');
            f();
            g.restore();
        },
        near: (x, y, skip = []) => list.filter((p) => !skip.includes(p)).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0],
    };
}
export function field(S, tile) {
    const page = wide() && tile.closest('.sheet-pane, .side-layer, .w-right');
    return page ? S.at(page) : { l: 0, t: 0, w: S.w, h: S.h, x: S.w / 2, y: S.h / 2 };
}
export function start(w, play, from) {
    const { S, F } = w, end = from + play.ms + PULL;
    let on = false;
    F.run(() => {
        var _a;
        if (!S.live)
            return false;
        const t = S.now - from;
        if (t > 0 && !on) {
            on = true;
            (_a = play.begin) === null || _a === void 0 ? void 0 : _a.call(play);
        }
        if (t > 0)
            play.step(t, t - play.ms);
        return S.now < end;
    });
    return end;
}
export function ghosts(w, p, n = 1) {
    const s = shot(p.el);
    if (!s)
        return [];
    return Array.from({ length: n }, (_, i) => {
        const box = document.createElement('div');
        box.className = 'live-twin';
        box.style.cssText = `position:absolute;left:${p.l}px;top:${p.t}px;width:${p.w}px;height:${p.h}px;transform-origin:50% 50%`;
        let c = s.canvas;
        if (i) {
            c = document.createElement('canvas');
            c.width = s.canvas.width;
            c.height = s.canvas.height;
            const g = (c.getContext('2d'));
            g.drawImage(s.canvas, 0, 0);
            setTimeout(() => { g.clearRect(0, 0, c.width, c.height); g.drawImage(s.canvas, 0, 0); }, 60);
        }
        c.style.cssText = 'width:100%;height:100%;display:block';
        box.append(c);
        w.S.layer.append(box);
        w.S.back(() => box.remove());
        return box;
    });
}
export const tug = (S, el, x, y, ms = 260, turn = 0) => S.move(el, [{ transform: 'none' }, { transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${turn}deg)`, offset: .25 }, { transform: `translate(${(-x * .3).toFixed(1)}px, ${(-y * .3).toFixed(1)}px) rotate(${-turn * .3}deg)`, offset: .6 }, { transform: 'none' }], { duration: ms, easing: 'ease-out' });
export function gather(w, dots, k = 60) {
    for (const d of dots) {
        if (d.t >= d.life)
            continue;
        d.to = { x: w.c.x, y: w.c.y, k };
        d.drag = 5;
        d.fall = 0;
        d.len = Math.min(d.len, .01);
        d.life = d.t + .62;
    }
}
