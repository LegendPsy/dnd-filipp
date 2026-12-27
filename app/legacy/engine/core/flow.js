// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/flow.js
export function inFlow(a, used, lvl, num) {
    var _a, _b;
    const w = a === null || a === void 0 ? void 0 : a.within;
    if (!w || (w.at && lvl < w.at))
        return false;
    const left = ((_a = used === null || used === void 0 ? void 0 : used.grant) === null || _a === void 0 ? void 0 : _a.by) === w.by ? used.grant.n : 0;
    if (w.take === undefined)
        return (used === null || used === void 0 ? void 0 : used.hitBy) === w.by || left > 0;
    return left > 0 && (((_b = used.swap) === null || _b === void 0 ? void 0 : _b[a.id]) || 0) < num(w.take);
}
export const paidBy = (used) => { var _a; return new Set([(_a = used === null || used === void 0 ? void 0 : used.grant) === null || _a === void 0 ? void 0 : _a.by, used === null || used === void 0 ? void 0 : used.hitBy, used === null || used === void 0 ? void 0 : used.hitIn].filter(Boolean)); };
export const inAttack = (used, grant, raw, act) => { var _a; return (grant ? !!((_a = raw === null || raw === void 0 ? void 0 : raw.grant) === null || _a === void 0 ? void 0 : _a.part) || ((raw === null || raw === void 0 ? void 0 : raw.cost) === 'free' && (used === null || used === void 0 ? void 0 : used.hitIn) === 'attack') : act); };
