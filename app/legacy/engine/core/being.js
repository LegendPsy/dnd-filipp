// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/being.js
export function poolOf(x, id) {
    var _a, _b, _c, _d;
    if ((_a = x.legendary) === null || _a === void 0 ? void 0 : _a.acts.some((a) => a.id === id))
        return { n: x.legendary.n, cost: (_c = (_b = x.legendary.pay) === null || _b === void 0 ? void 0 : _b[id]) !== null && _c !== void 0 ? _c : 1, end: false };
    return ((_d = x.pool) === null || _d === void 0 ? void 0 : _d.pay[id]) !== undefined ? { n: x.pool.n, cost: x.pool.pay[id], end: true } : null;
}
export const poolLeft = (s, p) => (p.end ? Math.ceil : Math.floor)(Math.max(0, p.n - (s.pool || 0)) / p.cost);
export const hardy = (p, n, used) => !!p.hardy && !used && n > 0 && n <= p.hardy;
export const NO_MOVE = ['grappled', 'restrained', 'paralyzed', 'petrified', 'stunned', 'unconscious'];
