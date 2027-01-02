// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/ritual.js
import { castOf } from '../format/hero.js';
export const slotOwn = (s) => s.ritual !== 'only' && (s.how !== 'innate' || !!s.slots);
export function ritualsOf(sh, rules, rec, cls) {
    var _a, _b, _c, _d, _e;
    if (!(rec === null || rec === void 0 ? void 0 : rec.ritual) || !rec.lvl)
        return [];
    const cast = (c) => { var _a; return (c ? castOf(rules, c, (_a = sh.subs) === null || _a === void 0 ? void 0 : _a[c]) : null); };
    const tome = (c) => { var _a, _b; return !!((_a = sh.flags) === null || _a === void 0 ? void 0 : _a.ritualBook) && ((_b = cast(c)) === null || _b === void 0 ? void 0 : _b.slots) === 'pact'; };
    const ready = ((_a = rules.play) === null || _a === void 0 ? void 0 : _a.ritual) === 'prepared';
    const out = [];
    const add = (entry, book) => { if ((cls === undefined || entry.cls === cls) && !out.some((x) => x.entry.cls === entry.cls))
        out.push({ entry, book }); };
    for (const s of sh.spells || [])
        if (s.id === rec.id && (s.ritual || (slotOwn(s) && (ready || ((_b = cast(s.cls)) === null || _b === void 0 ? void 0 : _b.ritual) || tome(s.cls)))))
            add(s, false);
    for (const x of sh.spellcasting || []) {
        if (((_d = (_c = sh.book) === null || _c === void 0 ? void 0 : _c[x.cls]) === null || _d === void 0 ? void 0 : _d.includes(rec.id)) && (((_e = cast(x.cls)) === null || _e === void 0 ? void 0 : _e.ritual) === 'book' || tome(x.cls)))
            add({ id: rec.id, cls: x.cls, how: 'book', ab: x.ab, dc: x.dc, atk: x.atk }, true);
    }
    return out;
}
export const ritualOf = (sh, rules, rec, cls) => ritualsOf(sh, rules, rec, cls)[0] || null;
export function quickRitual(sh, rit) {
    var _a, _b, _c, _d;
    const mine = [(rit === null || rit === void 0 ? void 0 : rit.entry.cls) === 'wizard' ? (_a = sh.res) === null || _a === void 0 ? void 0 : _a['awakened-ritual'] : null, rit && !rit.book ? (_b = sh.res) === null || _b === void 0 ? void 0 : _b['quick-ritual'] : null].filter(Boolean);
    return (_d = (_c = mine.find((r) => r.left > 0)) !== null && _c !== void 0 ? _c : mine[0]) !== null && _d !== void 0 ? _d : null;
}
export const longCast = (rec, cmd) => !cmd.held && ((cmd.via === 'ritual' && !cmd.quick) || /\d/.test(String((rec === null || rec === void 0 ? void 0 : rec.time) || '')));
export function ritualMins(rec) {
    const m = /^(\d+) (min|h)$/.exec(String((rec === null || rec === void 0 ? void 0 : rec.time) || ''));
    return 10 + (m ? Number(m[1]) * (m[2] === 'h' ? 60 : 1) : 0);
}
