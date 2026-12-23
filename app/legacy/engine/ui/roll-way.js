// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/roll-way.js
const KEY = 'app-roll-way';
let now = '';
const clean = (v) => (v === 'self' ? 'self' : 'auto');
function fromUrl() {
    var _a;
    try {
        const v = new URLSearchParams(((_a = globalThis.location) === null || _a === void 0 ? void 0 : _a.search) || '').get('roll');
        return v ? clean(v) : '';
    }
    catch (_b) {
        return '';
    }
}
export function rollWay() {
    var _a;
    if (now)
        return now;
    let v = fromUrl();
    if (!v) {
        try {
            v = clean((_a = globalThis.localStorage) === null || _a === void 0 ? void 0 : _a.getItem(KEY));
        }
        catch (_b) {
            v = 'auto';
        }
    }
    now = v || 'auto';
    return now;
}
export function setRollWay(v) {
    var _a;
    now = clean(v);
    try {
        (_a = globalThis.localStorage) === null || _a === void 0 ? void 0 : _a.setItem(KEY, now);
    }
    catch (_b) { }
}
