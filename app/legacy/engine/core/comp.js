// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/comp.js
const plain = (s) => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[ыи]$/, '').trim();
export function compFor(rec, items, rules) {
    const what = plain(rec.mat.what);
    const rank = (it) => {
        var _a, _b;
        if (it.comp === rec.id)
            return 0;
        const of = it.comp !== undefined ? (_a = rules.spells.get(it.comp)) === null || _a === void 0 ? void 0 : _a.mat : undefined;
        if (of)
            return what && plain(of.what) === what && of.gp >= rec.mat.gp ? 1 : 9;
        const base = it.id !== undefined ? rules.items.get(it.id) : undefined;
        if (isNamed(rec, base))
            return 1;
        if (!what || (base === null || base === void 0 ? void 0 : base.magic) || it.hid || plain((_b = it.name) !== null && _b !== void 0 ? _b : base === null || base === void 0 ? void 0 : base.n) !== what)
            return 9;
        const gp = priceGp(base === null || base === void 0 ? void 0 : base.cost);
        return gp === undefined || gp >= rec.mat.gp ? 2 : 9;
    };
    const free = items.filter((x) => x.eq === undefined).map((x) => ({ uid: x.uid, r: rank(x) }));
    return {
        fit: free.filter((x) => x.r < 9).sort((a, b) => a.r - b.r).map((x) => x.uid),
        rest: free.filter((x) => x.r === 9).map((x) => x.uid),
    };
}
const isNamed = (rec, base) => !!base && !!rec.mat.by && (rec.mat.by.startsWith('focus:') ? base.focus === rec.mat.by.slice(6) : base.id === rec.mat.by);
export function compSelf(rec, items, rules) {
    var _a;
    return (_a = (items.find((x) => x.comp === rec.id) || (!rec.mat.eat && items.find((x) => { var _a; return isNamed(rec, rules.items.get((_a = x.id) !== null && _a !== void 0 ? _a : '')); })) || undefined)) === null || _a === void 0 ? void 0 : _a.uid;
}
function priceGp(cost) {
    const m = /^([\d.,]+)\s*(cp|sp|ep|gp|pp)$/.exec(String(cost || '').trim());
    if (!m)
        return undefined;
    return Number(m[1].replace(/,/g, '')) * ({ cp: 0.01, sp: 0.1, ep: 0.5, gp: 1, pp: 10 })[m[2]];
}
