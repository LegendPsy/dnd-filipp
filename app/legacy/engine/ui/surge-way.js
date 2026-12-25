// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/surge-way.js
const KEY = 'app-surge-way';
let now = '';
const clean = (v) => (v === 'ask' || v === 'auto' ? v : 'self');
export function surgeWay() {
    var _a;
    if (now)
        return now;
    try {
        now = clean((_a = globalThis.localStorage) === null || _a === void 0 ? void 0 : _a.getItem(KEY));
    }
    catch (_b) {
        now = 'self';
    }
    return now;
}
export function setSurgeWay(v) {
    var _a;
    now = clean(v);
    try {
        (_a = globalThis.localStorage) === null || _a === void 0 ? void 0 : _a.setItem(KEY, now);
    }
    catch (_b) { }
}
