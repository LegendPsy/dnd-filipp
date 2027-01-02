// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/remind.js
import { says } from '../core/says.js';
import { rollCtx } from '../core/rolls.js';
import { spellHas } from '../core/actions.js';
import { DAMAGE } from '../format/dict.js';
import { el } from './dom.js';
import { srcLinks } from './desc.js';
export const ofAttack = (a) => rollCtx({ kind: 'attack', attack: a });
export const ofSpell = (rec, sp) => ({
    spell: true, spellId: rec.id, cls: sp === null || sp === void 0 ? void 0 : sp.cls, lvl: rec.lvl, school: rec.school, has: spellHas(rec), time: rec.time,
    type: (rec.dmg || []).flatMap((d) => [].concat(d.t)).filter((t) => t in DAMAGE),
});
export function sayLine(ctx, when, src, v, n = '') {
    const p = el('p', 'drawer-foot say-line');
    p.dataset.say = when;
    p.append(src ? srcLinks(ctx, [src].flat()) : n, `: ${v}.`);
    return p;
}
export function remind(ctx, box, when, c, o = {}) {
    const by = new Map();
    for (const x of says(ctx.sheet, when, c)) {
        const e = by.get(x.n) || { src: x.src, v: [] };
        e.v.push(x.v);
        by.set(x.n, e);
    }
    for (const [n, x] of by) {
        box.append(sayLine(ctx, when, x.src, `${o.pre || ''}${x.v.join('; ')}`, n));
    }
    return by.size;
}
export function remindRoll(ctx, box, e) {
    var _a, _b, _c;
    if (e.sum)
        return;
    const nat = (_a = e.nat) !== null && _a !== void 0 ? _a : ((_c = (_b = e.dice) === null || _b === void 0 ? void 0 : _b.filter((d) => d.d === 20 && !d.off)[0]) === null || _c === void 0 ? void 0 : _c.v);
    if (e.kind === 'save' || e.kind === 'conc') {
        if (nat === 20)
            remind(ctx, box, 'save-20', undefined, { pre: 'выпала 20, ' });
        if (nat === 1)
            remind(ctx, box, 'save-1', undefined, { pre: 'выпала 1, ' });
        if (e.ok === false || e.fail)
            remind(ctx, box, 'save-fail');
        else if (e.ok === undefined)
            remind(ctx, box, 'save-fail', undefined, { pre: 'если провал, ' });
    }
    if ((e.kind === 'check' || e.kind === 'skill') && nat === 1)
        remind(ctx, box, 'check-1', undefined, { pre: 'выпала 1, ' });
}
