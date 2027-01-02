// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/lifts.js
import { featureText } from '../../texts/ru/describe.js';
export const crWord = (v) => (v === 0.125 ? '1/8' : v === 0.25 ? '1/4' : v === 0.5 ? '1/2' : String(v));
export function liftsOf(ctx, ids) {
    var _a, _b, _c, _d, _e, _f;
    const out = [];
    for (const f of ((_a = ctx === null || ctx === void 0 ? void 0 : ctx.sheet) === null || _a === void 0 ? void 0 : _a.feats) || []) {
        const def = (_e = (_d = (_c = (_b = ctx.rules) === null || _b === void 0 ? void 0 : _b.features) === null || _c === void 0 ? void 0 : _c.get) === null || _d === void 0 ? void 0 : _d.call(_c, f.id)) === null || _e === void 0 ? void 0 : _e.f;
        if (!((_f = def === null || def === void 0 ? void 0 : def.lifts) === null || _f === void 0 ? void 0 : _f.some((x) => ids.includes(x))) || out.some((x) => x.id === f.id))
            continue;
        const t = (featureText(f));
        const text = String((t === null || t === void 0 ? void 0 : t.l) || (t === null || t === void 0 ? void 0 : t.s) || def.note || '').replace(/\{(\w+)\}/g, (_, k) => { var _a, _b; return crWord((_b = (_a = ctx.sheet.x) === null || _a === void 0 ? void 0 : _a[k]) !== null && _b !== void 0 ? _b : 0); });
        out.push({ id: f.id, n: f.n || def.n, text });
    }
    return out;
}
export function liftText(ctx, a) {
    var _a;
    if (!a)
        return '';
    return liftsOf(ctx, [a.id, (_a = a.src) === null || _a === void 0 ? void 0 : _a.id]).map((x) => `Улучшено умением «${x.n}». ${x.text}`).join('\n');
}
