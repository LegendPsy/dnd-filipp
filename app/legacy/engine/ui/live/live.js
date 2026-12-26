// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/live.js
import { can, playing } from './kit.js';
import { warmPuffs } from '../roll-fx/tex.js';
export function mountLive(app, { free, rules, effects }) {
    let shown = null;
    let cmds = [], dice = false, tap = '';
    app.addEventListener('click', (e) => {
        var _a, _b, _c;
        const n = (e.target), d = (_b = ((_a = n.closest) === null || _a === void 0 ? void 0 : _a.call(n, '.sheet-pane .ft-card'))) === null || _b === void 0 ? void 0 : _b.dataset;
        if (d)
            tap = d.act || d.spell || d.atk || '';
        else if (!((_c = n.closest) === null || _c === void 0 ? void 0 : _c.call(n, '.drawer-layer, .app-notice')))
            tap = '';
    }, true);
    if (can())
        setTimeout(warmPuffs, 1500);
    let wait = (null);
    const hold = (w) => { var _a, _b; (_b = (_a = w.act) === null || _a === void 0 ? void 0 : _a.drop) === null || _b === void 0 ? void 0 : _b.call(_a); w.act = w.e.post(w.n, w.d, w.was); };
    const drop = () => { var _a, _b; (_b = (_a = wait === null || wait === void 0 ? void 0 : wait.act) === null || _a === void 0 ? void 0 : _a.drop) === null || _b === void 0 ? void 0 : _b.call(_a); wait = null; delete app.dataset.live; };
    const start = (w) => {
        let clear = 0, first = true;
        const tick = () => {
            var _a;
            if (wait !== w)
                return;
            if (!app.isConnected) {
                drop();
                return;
            }
            if (first) {
                first = false;
                hold(w);
            }
            clear = free() ? clear + 1 : 0;
            if (clear < 2) {
                requestAnimationFrame(tick);
                return;
            }
            wait = null;
            (_a = w.act) === null || _a === void 0 ? void 0 : _a.go();
            const done = () => { if (!wait)
                delete app.dataset.live; };
            const S = playing();
            if (S)
                S.back(done);
            else
                done();
        };
        requestAnimationFrame(tick);
    };
    return {
        did(cmd, rolled) { cmds.push(cmd); dice || (dice = !!rolled); },
        take(next, own = false) {
            var _a;
            const a = shown, list = cmds, rolled = dice;
            dice = false;
            shown = next;
            if (own && (a === null || a === void 0 ? void 0 : a.hero) !== next.hero) {
                cmds = [];
                drop();
                return null;
            }
            if (!a || !can()) {
                cmds = [];
                return null;
            }
            if (a.hero === next.hero) {
                if (!wait)
                    return null;
                const w = wait;
                return { look: false, id: w.e.id, after: () => { if (wait === w)
                        hold(w); } };
            }
            cmds = [];
            const prev = (wait);
            drop();
            const n = { a, b: next, cmds: list, dice: rolled, tap, app, rules }, back = list.some((c) => c.t === 'undo');
            for (const e of effects) {
                if (back !== !!e.undo)
                    continue;
                const d0 = e.when(n);
                if (!d0)
                    continue;
                const sum = e.more && (prev === null || prev === void 0 ? void 0 : prev.e) === e && e.when({ ...n, a: prev.n.a });
                if (sum)
                    n.a = (prev).n.a;
                const d = sum || d0, was = sum ? (prev).was : (_a = e.pre) === null || _a === void 0 ? void 0 : _a.call(e, n, d);
                return { look: !!e.look, id: e.id, after: () => { const act = e.post(n, d, was); if (!act)
                        return; wait = { e, n, d, was, act }; app.dataset.live = e.id; start(wait); } };
            }
            return null;
        },
    };
}
