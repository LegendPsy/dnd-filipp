// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/format/allow.js
import { optOn } from './dict.js';
export const tableOf = (rules, hero) => ((rules === null || rules === void 0 ? void 0 : rules.table) ? rules.table.of(hero) : rules);
export function stops(hero, rec, inherit) {
    const book = (rec === null || rec === void 0 ? void 0 : rec.book) || inherit;
    if (Array.isArray(hero.books) && book && !hero.books.includes(book))
        return { book };
    if ((rec === null || rec === void 0 ? void 0 : rec.opt) && !optOn(hero.house, rec.opt))
        return { opt: rec.opt };
    if ((rec === null || rec === void 0 ? void 0 : rec.off) === 'all')
        return { off: rec.id };
    return null;
}
export function stopsTaken(hero, rules, rec, inherit) {
    const no = stops(hero, rec, inherit);
    return no && 'opt' in no && (rules === null || rules === void 0 ? void 0 : rules.table) ? null : no;
}
export const works = (hero, rec, inherit) => !!rec && !stops(hero, rec, inherit);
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
export const shown = (hero, rules, rec, o = {}) => {
    var _a;
    return (!(rec === null || rec === void 0 ? void 0 : rec.off) || (!!o.even && rec.off === 'new')) && campAllows(campaignOf(rules, hero.camp), rec, o.race !== undefined && !o.kin ? { ...o, kin: (_a = rules.races.get(o.race)) === null || _a === void 0 ? void 0 : _a.kin } : o);
};
export const mayTake = (hero, rules, rec, o = {}) => shown(hero, rules, rec, o) && !stops(hero, rec, o.inherit);
export function enough(list, n = 1, judge = (l) => ({ free: l.filter((x) => x.ok !== false).length, out: l })) {
    const some = list(false), a = judge(some);
    if (a.free >= n)
        return a.out;
    const all = list(true);
    if (all.length === some.length)
        return a.out;
    const b = judge(all);
    return b.free > a.free ? b.out : a.out;
}
export const EVEN = 'Ваш стол такого не берёт, но выбрать здесь больше не из чего.';
export const offered = (map, even) => [...map.values()].filter((x) => !((x)).archive && (even || !((x)).off));
export const wasOnList = (hero, rules, sp, lists, adds) => onList(hero, sp, lists, adds)
    || (!!(rules === null || rules === void 0 ? void 0 : rules.table) && onList(hero, { lists: [...(sp.listsWas || []), ...(sp.listsOpt || [])] }, lists));
export function onList(hero, sp, lists, adds) {
    var _a;
    const has = typeof lists === 'string' ? (l) => l === lists : lists instanceof Set ? (l) => lists.has(l) : (l) => !!(lists === null || lists === void 0 ? void 0 : lists.includes(l));
    return !!(((_a = sp.lists) === null || _a === void 0 ? void 0 : _a.some(has)) || (sp.listsOpt && optOn(hero.house, 'tce') && sp.listsOpt.some(has)) || (adds === null || adds === void 0 ? void 0 : adds.has(sp.id)));
}
