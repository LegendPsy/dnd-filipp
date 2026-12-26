// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/panel-pips.js
import { stage, rnd, press, can } from './kit.js';
import { twin, rampOf, inView } from './panel.js';
const FIX = new Set(['res.set', 'slot.set', 'hd.set', 'item.charges']);
const WIN = '.drawer-layer:not([hidden]) .drawer.is-in';
const rows = (app) => ([...app.querySelectorAll(`${WIN} :is(.fx-row .rs-left, .ch-pips)`)]);
const look = (r) => { var _a; return ({ on: [...r.querySelectorAll('.pip')].map((p) => !p.classList.contains('is-spent')), n: parseInt(((_a = r.querySelector('b')) === null || _a === void 0 ? void 0 : _a.textContent) || '', 10) }); };
export function pipsLive(app, cmd) {
    if (!FIX.has(cmd.t) || !can())
        return;
    const was = rows(app).map(look);
    if (!was.length)
        return;
    requestAnimationFrame(() => {
        const now = rows(app);
        if (now.length !== was.length)
            return;
        for (const [i, row] of now.entries()) {
            const a = was[i], b = look(row), many = !Number.isNaN(b.n), up = many ? b.n > a.n : b.on.filter(Boolean).length > a.on.filter(Boolean).length;
            const at = many ? (b.n === a.n ? -1 : 0) : b.on.findIndex((x, k) => x !== a.on[k]);
            if (at < 0)
                continue;
            play(app, row, (row.querySelectorAll('.pip')[at]), up, many);
            return;
        }
    });
}
function play(app, row, pip, up, many) {
    var _a;
    const box = row.closest('.fx-row') || ((_a = row.closest('.drawer')) === null || _a === void 0 ? void 0 : _a.querySelector('.gr-acts')), btn = box === null || box === void 0 ? void 0 : box.querySelectorAll('button')[up ? 1 : 0];
    if (!btn || !inView((row.closest('.drawer')), row))
        return;
    const S = stage(app), HIT = 230, slot = S.at(pip), hand = S.at(btn);
    S.layer.classList.add('is-panel');
    const fly = twin(S, pip), sign = (fly.firstChild);
    sign.classList.remove('is-spent');
    const ramp = rampOf(sign), dx = hand.x - slot.x, dy = hand.y - slot.y, top = -Math.max(16, Math.min(30, Math.abs(dx) * .12)), n = row.querySelector('b');
    const home = 'none', far = `translate(${dx}px, ${dy}px) scale(1.5) rotate(${dx < 0 ? -180 : 180}deg)`, mid = `translate(${dx / 2}px, ${dy / 2 + top}px) scale(2) rotate(${dx < 0 ? -80 : 80}deg)`;
    S.move(fly, [{ transform: up ? far : home, easing: 'ease-out' }, { transform: mid, offset: .45, easing: 'cubic-bezier(.5, 0, 1, .7)' }, { transform: up ? home : far }], { duration: HIT, fill: 'forwards' });
    if (up) {
        press(S, btn, .8);
        if (!many)
            hollow(S, pip);
    }
    let hit = false;
    S.run((t) => {
        if (!hit && t >= HIT) {
            hit = true;
            fly.remove();
            const c = up ? slot : hand;
            if (up) {
                pip.classList.remove('is-spent');
                S.move(pip, [{ transform: 'scale(1.7, 1.2)' }, { transform: 'scale(.8, 1.1)', offset: .4 }, { transform: 'none' }], { duration: 240, easing: 'ease-out' });
                for (const p of row.querySelectorAll('.pip')) {
                    const d = S.at(p).x - slot.x;
                    if (p !== pip && Math.abs(d) < 60)
                        S.move(p, [{ transform: 'none' }, { transform: `translateX(${Math.sign(d) * 3}px)`, offset: .3 }, { transform: 'none' }], { duration: 200, delay: Math.abs(d) * 1.2, easing: 'ease-out' });
                }
            }
            else
                press(S, btn);
            S.move(n, [{ transform: 'scale(1.25)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });
            for (let i = 0; i < (up ? 7 : 16); i++) {
                const f = rnd(0, 6.28), s = rnd(40, up ? 110 : 190);
                S.crumb(c.x, c.y, Math.cos(f) * s, Math.sin(f) * s - 30, { ramp, r: rnd(.5, up ? 1 : 1.4), life: rnd(.18, .38) });
            }
        }
        return t < HIT + 240;
    });
}
function hollow(S, pip) {
    pip.classList.add('is-spent');
    S.back(() => pip.classList.remove('is-spent'));
}
