// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/ends.js
import { CONDITIONS } from '../format/dict.js';
import { actName } from './tabs/fight.js';
export function endsOf(ctx, was, now) {
    var _a, _b, _c, _d;
    const out = [];
    const gone = (k) => ((was === null || was === void 0 ? void 0 : was[k]) || []).filter((x) => !((now === null || now === void 0 ? void 0 : now[k]) || []).some((y) => (k === 'sum' ? y.uid === x.uid : y.id === x.id)));
    for (const a of gone('act'))
        out.push(`«${actName(ctx, a)}»`);
    for (const c of gone('cond'))
        out.push(`«${CONDITIONS[(c.id)] || c.id}»`);
    if ((was === null || was === void 0 ? void 0 : was.form) && !(now === null || now === void 0 ? void 0 : now.form))
        out.push(`облик «${((_a = ctx.rules.creatures.get(was.form.id)) === null || _a === void 0 ? void 0 : _a.n) || 'зверя'}»`);
    for (const s of gone('sum'))
        out.push(`«${s.name || ((_b = ctx.rules.creatures.get(s.id)) === null || _b === void 0 ? void 0 : _b.n) || 'призванный'}»`);
    const temp = ((_c = was === null || was === void 0 ? void 0 : was.hp) === null || _c === void 0 ? void 0 : _c.temp) || 0;
    if (temp && !(((_d = now === null || now === void 0 ? void 0 : now.hp) === null || _d === void 0 ? void 0 : _d.temp) > 0))
        out.push(`временные хиты ${temp}`);
    return [...new Set(out)];
}
