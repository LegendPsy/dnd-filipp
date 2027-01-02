// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/book.js
import { castOf, maxSpellLvl } from '../format/hero.js';
import { onList } from '../format/allow.js';
export function bookRule(sh, rules, hero, key) {
    var _a, _b;
    const sc = (sh.spellcasting || []).find((x) => x.cls === key);
    if ((sc === null || sc === void 0 ? void 0 : sc.kind) === 'book') {
        const cast = castOf(rules, key, (_a = sh.subs) === null || _a === void 0 ? void 0 : _a[key]);
        return {
            key, main: true, max: maxSpellLvl(cast, rules.classes.get(key), sh.levels[key]),
            ok: (rec) => onList(hero, rec, cast.list, sc.adds),
            half: (rec) => { var _a; return (((_a = sh.flags) === null || _a === void 0 ? void 0 : _a.copyHalf) || []).includes(rec.school); },
        };
    }
    const t = (_b = sh.tomes) === null || _b === void 0 ? void 0 : _b[key];
    if (!t)
        return null;
    return {
        key, main: false, max: t.max, half: () => false,
        ok: (rec) => !!rec.ritual && (t.lists === 'any' || onList(hero, rec, t.lists)),
    };
}
export const bookRules = (sh, rules, hero) => Object.keys(sh.book || {}).map((k) => bookRule(sh, rules, hero, k)).filter((x) => !!x);
