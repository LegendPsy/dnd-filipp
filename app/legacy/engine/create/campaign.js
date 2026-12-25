// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/create/campaign.js
export function campaignOf(rules, id) {
    var _a;
    if (!id || id === 'any')
        return null;
    const c = (_a = rules === null || rules === void 0 ? void 0 : rules.campaigns) === null || _a === void 0 ? void 0 : _a.get(id);
    if (!c)
        return null;
    const w = c.world ? rules.campaigns.get(c.world) : null;
    if (!w)
        return { id: c.id, books: c.books || 'all', races: c.races, raceBooks: c.raceBooks };
    const books = w.books === 'all' || c.books === 'all' ? 'all' : [...(w.books || []), ...(c.books || [])];
    return { id: c.id, books, races: c.races || w.races, raceBooks: c.raceBooks || w.raceBooks };
}
export function campAllows(camp, rec, o = {}) {
    if (rec === null || rec === void 0 ? void 0 : rec.archive)
        return false;
    if (!camp || !rec)
        return true;
    if (o.race !== undefined) {
        const named = !camp.races || camp.races.includes(o.race);
        if (!named && !(o.kin || []).some((r) => (camp.races).includes(r)))
            return false;
        if (named && camp.races && rec.id === o.race)
            return true;
        if (named && camp.raceBooks === 'any')
            return true;
    }
    if (camp.books === 'all')
        return true;
    const bk = rec.book || o.inherit;
    return !bk || camp.books.includes(bk);
}
export function campaignList(rules) {
    var _a;
    const list = [...(((_a = rules === null || rules === void 0 ? void 0 : rules.campaigns) === null || _a === void 0 ? void 0 : _a.values()) || [])];
    const rank = (c) => (c.kind === 'any' ? 0 : c.kind === 'world' ? 1 : 2);
    return list
        .map((c, i) => ({ c, i }))
        .sort((a, b) => rank(a.c) - rank(b.c) || a.i - b.i)
        .map(({ c }) => ({ id: c.id, n: c.n, kind: c.kind, about: c.about, ...(c.world ? { world: c.world } : {}) }));
}
