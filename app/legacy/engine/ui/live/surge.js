// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/surge.js
import { stage, clamp, press, warm, rnd, seen, tiles, oldParts, holdParts, hpLook, hpHold } from './kit.js';
import { world } from './holds/world.js';
import { PART_ROWS } from './parts/index.js';
import { HUES, cardOf } from './parts/surge-draw.js';
const NOW = '.ft-now', PARTS = `${NOW}, .foot-cond, .vit-ac, .ps-bar, .tk-slot, .sheet-pane .ft-card`;
export function rowNow({ a, b, cmds, rules }) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o;
    if ((_a = b.hero.state) === null || _a === void 0 ? void 0 : _a.surge)
        return null;
    const was = new Set((a.hero.log || []).map((x) => x.id)), fresh = (b.hero.log || []).filter((x) => !was.has(x.id));
    const cmd = cmds.find((c) => c.t === 'surge.pick'), roll = (_b = cmd === null || cmd === void 0 ? void 0 : cmd.roll) !== null && _b !== void 0 ? _b : (_c = fresh.find((x) => x.kind === 'surge-table')) === null || _c === void 0 ? void 0 : _c.total;
    const named = (_e = (_d = cmds.find((c) => { var _a, _b, _c; return c.t === 'use' && ((_c = (_b = (_a = rules.acts) === null || _a === void 0 ? void 0 : _a.get(c.act)) === null || _b === void 0 ? void 0 : _b.a) === null || _c === void 0 ? void 0 : _c.hook) === 'tamed-surge'; })) === null || _d === void 0 ? void 0 : _d.opts) === null || _e === void 0 ? void 0 : _e.row;
    if (roll === undefined && !named)
        return null;
    const at = (l, v) => l.find((r) => v >= r.lo && v <= r.hi), all = ((_g = (_f = rules.tables) === null || _f === void 0 ? void 0 : _f.get('wild-surge')) === null || _g === void 0 ? void 0 : _g.t.rows) || [];
    const top = named ? all.find((r) => r.id === named) : at(all, roll);
    const row = (top === null || top === void 0 ? void 0 : top.sub) ? at(top.sub.rows, (_h = fresh.find((x) => x.kind === 'die' && x.of === top.id)) === null || _h === void 0 ? void 0 : _h.total) : top;
    if (!row || (!named && row.lo === 1 && row === top && (((_j = a.hero.state) === null || _j === void 0 ? void 0 : _j.act) || []).some((x) => x.id === row.id)))
        return null;
    return { id: row.id, die: (_l = (_k = fresh.find((x) => x.kind === 'die' && x.of === row.id)) === null || _k === void 0 ? void 0 : _k.total) !== null && _l !== void 0 ? _l : 1, spent: ((_o = (_m = a.hero.state) === null || _m === void 0 ? void 0 : _m.res) === null || _o === void 0 ? void 0 : _o['sorcery-points']) || 0 };
}
export const surgeRow = {
    id: 'surge.row',
    when: (n) => { const r = rowNow(n); return r && PART_ROWS[r.id] && seen(n.app, '.ch-pic') ? r : null; },
    pre: ({ app }) => ({ parts: oldParts(app, PARTS), hp: hpLook(app) }),
    post: ({ app, rules }, { id, die, spent }, was) => {
        const h = holdParts(app, was.parts, PARTS), hp = hpHold(app, was.hp);
        hp === null || hp === void 0 ? void 0 : hp.put(0);
        const drop = () => { h.drop(); hp === null || hp === void 0 ? void 0 : hp.put(1); };
        return { drop, go: () => {
                const pic = (seen(app, '.ch-pic')), pane = seen(app, '.sheet-pane');
                const S = stage(app, { end: drop }), a = pane ? S.at(pane) : { l: 0, t: 0, w: S.w, h: S.h, x: 0, y: 0 };
                const t = Math.max(0, a.t), h1 = Math.min(S.h, a.t + a.h) - t, v = { ...a, ...(S.w > 700 ? { l: 0, w: S.w, x: S.w / 2 } : {}), t, h: h1, y: t + h1 / 2 }, p = S.at(pic), now = seen(app, NOW), row = now ? S.at(now) : p;
                const w = world(S, { view: v, els: tiles(app), from: pic, me: pic, c: row }), inner = pic.querySelector('.ch-face, .ch-mono');
                let show = () => { };
                let on = false;
                const b = { S, F: w.F, w, lo: w.lo, hi: w.hi, v, p, pic, card: cardOf(pic, p), row, k: clamp(S.w / 400, .9, 1.35), die, spent, held: h.list, hp, spell: (x) => { var _a; return !!((_a = rules.spells) === null || _a === void 0 ? void 0 : _a.has(x)); },
                    turn() { if (on)
                        return; on = true; h.drop(); const n = seen(app, NOW); press(S, n, .7); warm(S, n); },
                    face: { hide() { show = S.hide(inner); }, show() { show(); press(S, pic, .5); } } };
                S.move(pic, [{ transform: 'none' }, { transform: 'scale(.93)', offset: .3 }, { transform: 'scale(1.05)', offset: .6 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
                for (let i = 0; i < 30; i++) {
                    const f = rnd(0, 6.283), s = rnd(60, 330), c = HUES[i % HUES.length];
                    S.crumb(p.x + Math.cos(f) * p.w * .42, p.y + Math.sin(f) * p.h * .42, Math.cos(f) * s, Math.sin(f) * s, { ramp: [[.25, '#ffffff'], [1, c]], fall: 180, r: rnd(.6, 1.7), life: rnd(.25, .6) });
                }
                const run = PART_ROWS[id](b);
                let last = 0;
                w.F.run(() => { if (!S.live || S.now > run.ms)
                    return false; const t = S.now; if (t > 0)
                    run.step(t, Math.min(.05, (t - last) / 1000)); last = t; return true; });
                S.run((t) => t < run.ms);
            } };
    },
};
