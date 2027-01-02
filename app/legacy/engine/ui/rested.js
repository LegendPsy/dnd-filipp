// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/rested.js
import { apply } from '../core/apply.js';
import { restKinds, restedFor } from '../core/rested.js';
import { el } from './tabs/parts.js';
import { tile } from './tile.js';
import { partHead } from './heads.js';
import { infoEl } from './buttons.js';
import { tray, settle } from './picks.js';
import { openPinned } from './tabs/fight.js';
function can(ctx, a) {
    const no = apply(ctx.hero, { t: 'use', act: a.id }, ctx.rules).no;
    return !no || no.code === 'need';
}
export function restDeeds(ctx) {
    const st = ctx.hero.state || {};
    if (!st.rest || st.rest.k === 'no' || st.turn)
        return [];
    return ctx.sheet.acts.filter((a) => {
        var _a, _b;
        const raw = (_a = ctx.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a;
        return raw && restKinds(raw).length && restedFor(st, raw) && !(raw.auto && ((_b = st.rest.done) === null || _b === void 0 ? void 0 : _b.includes(raw.id))) && can(ctx, a);
    });
}
const startDeeds = (ctx) => { var _a; return (((_a = ctx.hero.state) === null || _a === void 0 ? void 0 : _a.turn) ? [] : ctx.sheet.acts.filter((a) => { var _a, _b, _c; return [].concat((_c = (_b = (_a = ctx.rules.acts.get(a.id)) === null || _a === void 0 ? void 0 : _a.a) === null || _b === void 0 ? void 0 : _b.when) !== null && _c !== void 0 ? _c : []).some((w) => w === 'resting') && can(ctx, a); })); };
function block(ctx, id, n, acts, o = {}) {
    if (!acts.length)
        return null;
    const wrap = el('div', 'rest-kind rest-deeds');
    wrap.dataset.deeds = id;
    wrap.append(partHead(n, o), settle(tray(`rest.${id}`, acts.map((a) => tile(ctx, { kind: 'act', act: a }, () => { openPinned(ctx, { k: 'act', id: a.id }); })))));
    return wrap;
}
export const restedBlock = (ctx) => block(ctx, 'after', 'После отдыха можно', restDeeds(ctx), { sign: infoEl({ must: true, in: true }) });
export const restingBlock = (ctx) => block(ctx, 'start', 'В начале отдыха', startDeeds(ctx));
