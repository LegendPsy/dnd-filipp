// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/freed.js
export const HOLD = new Set(['paralyzed', 'restrained']);
export const slows = (m) => (/^speed\.mul(\.|$)/.test(m.k) && Number(m.v) < 1) || (/^speed\.(\w+\.)?add$/.test(m.k) && Number(m.v) < 0) || m.k === 'speed.max';
export function freeOfMagic(effs, items) {
    var _a, _b;
    const has = (mods) => (mods || []).some((m) => m.k === 'immune.magic-slow');
    const e = effs.find((x) => has(x.eff.mods));
    if (e)
        return e.owner.n || 'заклинание';
    return (_b = (_a = items.find((x) => { var _a; return has((_a = x.rec) === null || _a === void 0 ? void 0 : _a.mods); })) === null || _a === void 0 ? void 0 : _a.rec.n) !== null && _b !== void 0 ? _b : null;
}
