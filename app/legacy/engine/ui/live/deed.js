// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/live/deed.js
import { stage, oldParts, holdParts, press, warm, seen } from './kit.js';
import { SCENE, deedOf, named, tileFor } from './panel.js';
import { pressed } from './ties.js';
const PARTS = '.ft-card, .ft-now, .tk-slot, .ps-bar', KINDS = ['act', 'wait', 'pay'];
export const deed = {
    id: 'tile.deed',
    when: ({ a, b, cmds, dice, tap, app }) => {
        const cmd = [...cmds].reverse().find((c) => (c.t === 'cast' || c.t === 'use') && !c.off), pane = cmd && !dice && a.tab === b.tab ? seen(app, '.sheet-pane') : null, d = pane && deedOf(a, b, cmd);
        if (!pane || !d || !KINDS.includes(d.kind))
            return null;
        if (named(pane, d, a, b, cmd))
            return { d };
        return tap && tileFor(pane, tap) ? { d: { ...d, pool: tap } } : null;
    },
    pre: ({ app }) => oldParts(app, PARTS),
    post: ({ app, rules }, { d }, was) => {
        const h = holdParts(app, was, PARTS), id = d.pool || d.id;
        return { drop: h.drop, go: () => {
                const host = seen(app, '.sheet-pane'), tile = host && tileFor(host, id);
                if (!host || !tile || !pressed(app, [id])) {
                    h.drop();
                    return;
                }
                const S = stage(app, { end: h.drop }), now = h.list.find((x) => x.n.matches('.ft-now')), turn = now === null || now === void 0 ? void 0 : now.turn;
                if (now && turn)
                    now.turn = () => { if (!now.on) {
                        turn();
                        press(S, now.n, .5);
                        warm(S, now.n);
                    } };
                SCENE[(d.kind)]({ S, g: S.g, host, tile, h, d, rules });
            } };
    },
};
