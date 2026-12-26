// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/skin.js
export const SKINS = (['glass', 'diary']);
const KEY = 'app-skin';
export function currentSkin() {
    var _a, _b;
    let s = '';
    try {
        s = new URLSearchParams(((_a = globalThis.location) === null || _a === void 0 ? void 0 : _a.search) || '').get('skin') || '';
    }
    catch (_c) { }
    if (!s) {
        try {
            s = ((_b = globalThis.localStorage) === null || _b === void 0 ? void 0 : _b.getItem(KEY)) || '';
        }
        catch (_d) { }
    }
    return s === 'diary' ? 'diary' : 'glass';
}
export function setSkin(s) {
    var _a;
    try {
        (_a = globalThis.localStorage) === null || _a === void 0 ? void 0 : _a.setItem(KEY, s);
    }
    catch (_b) { }
    mark();
}
function mark() { if (typeof document !== 'undefined')
    document.documentElement.dataset.skin = currentSkin(); }
mark();
export function skinClass(extra = '') {
    return currentSkin() === 'diary' ? ('skin-diary' + (extra ? ' ' + extra : '')) : 'skin-glass skin-on';
}
