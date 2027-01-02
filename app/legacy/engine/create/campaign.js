// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/create/campaign.js
export function campaignList(rules) {
    var _a;
    const list = [...(((_a = rules === null || rules === void 0 ? void 0 : rules.campaigns) === null || _a === void 0 ? void 0 : _a.values()) || [])];
    const rank = (c) => (c.kind === 'any' ? 0 : c.kind === 'world' ? 1 : 2);
    return list
        .map((c, i) => ({ c, i }))
        .sort((a, b) => rank(a.c) - rank(b.c) || a.i - b.i)
        .map(({ c }) => ({ id: c.id, n: c.n, kind: c.kind, about: c.about, ...(c.world ? { world: c.world } : {}) }));
}
