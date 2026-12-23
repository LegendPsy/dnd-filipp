// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/side-way.js
const KEY = 'app-side-way';
let now = '';
const clean = (v) => (v === 'blocks' ? 'blocks' : 'kinds');
export function sideWay() {
    var _a, _b;
    if (now)
        return now;
    try {
        now = clean(new URLSearchParams(((_a = globalThis.location) === null || _a === void 0 ? void 0 : _a.search) || '').get('side') || ((_b = globalThis.localStorage) === null || _b === void 0 ? void 0 : _b.getItem(KEY)));
    }
    catch (_c) {
        now = 'kinds';
    }
    return now;
}
export function setSideWay(v) {
    var _a;
    now = clean(v);
    try {
        (_a = globalThis.localStorage) === null || _a === void 0 ? void 0 : _a.setItem(KEY, now);
    }
    catch (_b) { }
}
