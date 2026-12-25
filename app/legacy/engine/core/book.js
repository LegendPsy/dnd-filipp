// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/book.js
import { castOf, maxSpellLvl, onClassList } from '../format/hero.js';
export function bookRule(sh, rules, hero, key) {
    var _a, _b, _c, _d;
    const tce = ((_b = (_a = hero.house) === null || _a === void 0 ? void 0 : _a.opt) === null || _b === void 0 ? void 0 : _b.tce) === true;
    const sc = (sh.spellcasting || []).find((x) => x.cls === key);
    if ((sc === null || sc === void 0 ? void 0 : sc.kind) === 'book') {
        const cast = castOf(rules, key, (_c = sh.subs) === null || _c === void 0 ? void 0 : _c[key]);
        return {
            key, main: true, max: maxSpellLvl(cast, rules.classes.get(key), sh.levels[key]),
            ok: (rec) => onClassList(rec, cast.list, tce, sc.adds),
            half: (rec) => { var _a; return (((_a = sh.flags) === null || _a === void 0 ? void 0 : _a.copyHalf) || []).includes(rec.school); },
        };
    }
    const t = (_d = sh.tomes) === null || _d === void 0 ? void 0 : _d[key];
    if (!t)
        return null;
    const none = new Set();
    return {
        key, main: false, max: t.max, half: () => false,
        ok: (rec) => !!rec.ritual && (t.lists === 'any' || t.lists.some((l) => onClassList(rec, l, tce, none))),
    };
}
export const bookRules = (sh, rules, hero) => Object.keys(sh.book || {}).map((k) => bookRule(sh, rules, hero, k)).filter((x) => !!x);
