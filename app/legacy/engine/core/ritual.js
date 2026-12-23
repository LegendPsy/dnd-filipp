// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/ritual.js
import { castOf } from '../format/hero.js';
export const slotOwn = (s) => s.ritual !== 'only' && (s.how !== 'innate' || !!s.slots);
export function ritualOf(sh, rules, rec) {
    if (!(rec === null || rec === void 0 ? void 0 : rec.ritual) || !rec.lvl)
        return null;
    const cast = (cls) => { var _a; return (cls ? castOf(rules, cls, (_a = sh.subs) === null || _a === void 0 ? void 0 : _a[cls]) : null); };
    const tome = (cls) => { var _a, _b; return !!((_a = sh.flags) === null || _a === void 0 ? void 0 : _a.ritualBook) && ((_b = cast(cls)) === null || _b === void 0 ? void 0 : _b.slots) === 'pact'; };
    const own = (sh.spells || []).find((s) => { var _a; return s.id === rec.id && (s.ritual || (slotOwn(s) && (((_a = cast(s.cls)) === null || _a === void 0 ? void 0 : _a.ritual) || tome(s.cls)))); });
    if (own)
        return { entry: own, book: false };
    const sc = (sh.spellcasting || []).find((x) => { var _a, _b, _c; return ((_b = (_a = sh.book) === null || _a === void 0 ? void 0 : _a[x.cls]) === null || _b === void 0 ? void 0 : _b.includes(rec.id)) && (((_c = cast(x.cls)) === null || _c === void 0 ? void 0 : _c.ritual) === 'book' || tome(x.cls)); });
    return sc ? { entry: { id: rec.id, cls: sc.cls, how: 'book', ab: sc.ab, dc: sc.dc, atk: sc.atk }, book: true } : null;
}
export const QUICK_RITUAL = 'awakened-ritual';
export const quickRitual = (sh, rit) => { var _a, _b; return ((rit === null || rit === void 0 ? void 0 : rit.entry.cls) === 'wizard' ? (_b = (_a = sh.res) === null || _a === void 0 ? void 0 : _a[QUICK_RITUAL]) !== null && _b !== void 0 ? _b : null : null); };
export const longCast = (rec, cmd) => !cmd.held && ((cmd.via === 'ritual' && !cmd.quick) || /\d/.test(String((rec === null || rec === void 0 ? void 0 : rec.time) || '')));
export function ritualMins(rec) {
    const m = /^(\d+) (min|h)$/.exec(String((rec === null || rec === void 0 ? void 0 : rec.time) || ''));
    return 10 + (m ? Number(m[1]) * (m[2] === 'h' ? 60 : 1) : 0);
}
