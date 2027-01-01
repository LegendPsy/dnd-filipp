// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/live.js
import { can, playing } from './kit.js';
import { warmPuffs } from '../roll-fx/tex.js';
const soaked = (cmd, rules) => { var _a, _b; return (cmd.t === 'hp.damage' && cmd.dodge && ((_b = (_a = rules.acts.get(cmd.by)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.hook) === 'soak-dmg' ? [{ t: 'use', act: cmd.by, soak: true }] : []); };
const closes = (e, n, d) => { var _a, _b; return !!e.look || (!!d.flat && ((_a = n.a.sheet.look) === null || _a === void 0 ? void 0 : _a.key) !== ((_b = n.b.sheet.look) === null || _b === void 0 ? void 0 : _b.key)); };
const EVEN = 5, EVEN_MS = 1200;
let last = [];
export const lately = (n) => last[n];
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
    const puffs = () => { if (app.dataset.live)
        setTimeout(puffs, 500);
    else
        warmPuffs(); };
    if (can())
        setTimeout(puffs, 1500);
    let wait = (null);
    const hold = (w) => { var _a, _b; (_b = (_a = w.act) === null || _a === void 0 ? void 0 : _a.drop) === null || _b === void 0 ? void 0 : _b.call(_a); w.act = w.e.post(w.n, w.d, w.was); };
    const drop = () => { var _a, _b; (_b = (_a = wait === null || wait === void 0 ? void 0 : wait.act) === null || _a === void 0 ? void 0 : _a.drop) === null || _b === void 0 ? void 0 : _b.call(_a); wait = null; delete app.dataset.live; };
    const start = (w) => {
        var _a, _b;
        let clear = 0, first = true, come = !w.e.ready, even = w.e.smooth ? 0 : EVEN, last = 0, since = 0;
        (_b = (_a = w.e).ready) === null || _b === void 0 ? void 0 : _b.call(_a).finally(() => { come = true; });
        const tick = (t) => {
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
            clear = free() && come ? clear + 1 : 0;
            if (clear === 1)
                since = t;
            if (even < EVEN)
                even = clear > 1 && t - last < 45 ? even + 1 : 0;
            last = t;
            if (clear < 2 || (even < EVEN && t - since < EVEN_MS)) {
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
        did(cmd, rolled) { last = [cmd, ...last].slice(0, 3); cmds.push(cmd, ...soaked(cmd, rules)); dice || (dice = !!rolled); },
        play(e) {
            if (!shown || !can())
                return;
            drop();
            const n = { a: shown, b: shown, cmds: [], tap: '', app, rules };
            wait = { e, n, d: true, was: undefined, act: e.post(n, true, undefined) };
            app.dataset.live = e.id;
            start(wait);
        },
        take(next, own = false) {
            var _a, _b, _c, _d, _e;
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
            const goes = !back && !!((_a = prev === null || prev === void 0 ? void 0 : prev.d) === null || _a === void 0 ? void 0 : _a.keep) && !!((_c = (_b = prev.e).own) === null || _c === void 0 ? void 0 : _c.call(_b, n, prev.d));
            if (!goes)
                for (const e of effects) {
                    if (back !== !!e.undo)
                        continue;
                    const d0 = e.when(n);
                    if (!d0)
                        continue;
                    const sum = e.more && (prev === null || prev === void 0 ? void 0 : prev.e) === e && e.when({ ...n, a: prev.n.a });
                    if (sum)
                        n.a = (prev).n.a;
                    const d = sum || d0, was = sum ? (prev).was : (_d = e.pre) === null || _d === void 0 ? void 0 : _d.call(e, n, d);
                    return { look: closes(e, n, d), id: e.id, after: () => { const act = e.post(n, d, was); if (!act)
                            return; wait = { e, n, d, was, act }; app.dataset.live = e.id; start(wait); } };
                }
            if (((prev === null || prev === void 0 ? void 0 : prev.e.keep) || ((_e = prev === null || prev === void 0 ? void 0 : prev.d) === null || _e === void 0 ? void 0 : _e.keep)) && prev && !back) {
                const m = { ...n, a: prev.n.a, cmds: [...prev.n.cmds, ...list], tap: prev.n.tap }, d = prev.e.when(m);
                if (d)
                    return { look: closes(prev.e, m, d), id: prev.e.id, after: () => { const act = prev.e.post(m, d, prev.was); if (!act)
                            return; wait = { ...prev, n: m, d, act }; app.dataset.live = prev.e.id; start(wait); } };
            }
            return null;
        },
    };
}
