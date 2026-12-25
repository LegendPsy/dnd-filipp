// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/dice-way.js
const KEY = 'app-dice-way';
let now = '';
const clean = (v) => (v === 'run' ? 'run' : 'fade');
export function diceWay() {
    var _a, _b;
    if (now)
        return now;
    try {
        now = clean(new URLSearchParams(((_a = globalThis.location) === null || _a === void 0 ? void 0 : _a.search) || '').get('dice') || ((_b = globalThis.localStorage) === null || _b === void 0 ? void 0 : _b.getItem(KEY)));
    }
    catch (_c) {
        now = 'fade';
    }
    return now;
}
export function setDiceWay(v) {
    var _a;
    now = clean(v);
    try {
        (_a = globalThis.localStorage) === null || _a === void 0 ? void 0 : _a.setItem(KEY, now);
    }
    catch (_b) { }
}
