// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/pile.js
export function bare(it) {
    const { uid, n, eq, att, in: box, rdy, ...rest } = structuredClone(it);
    return rest;
}
export const faceOf = (it) => JSON.stringify(bare(it), (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined && x !== false && x !== 0 && x !== '').sort(([a], [b]) => (a < b ? -1 : 1))) : v));
export function pileOf(items, it, rules) {
    var _a, _b, _c, _d;
    const rec = it.id === undefined ? undefined : (_b = (_a = rules === null || rules === void 0 ? void 0 : rules.items) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, it.id);
    if (it.hid || it.via || (rec === null || rec === void 0 ? void 0 : rec.charges) || ((_c = rec === null || rec === void 0 ? void 0 : rec.magic) === null || _c === void 0 ? void 0 : _c.charges) || ((_d = rec === null || rec === void 0 ? void 0 : rec.magic) === null || _d === void 0 ? void 0 : _d.attune) || (rec === null || rec === void 0 ? void 0 : rec.box))
        return undefined;
    if (it.sp === undefined && ((rec === null || rec === void 0 ? void 0 : rec.acts) || []).some((a) => a.scroll !== undefined || a.store))
        return undefined;
    const face = faceOf(it);
    return items.find((x) => x.eq === undefined && x.att === undefined && x.in === undefined && faceOf(x) === face);
}
