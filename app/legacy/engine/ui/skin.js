// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/skin.js
export const SKINS = (['cut', 'glass']);
const KEY = 'app-look';
let now = '';
const clean = (v) => (v === 'glass' ? 'glass' : 'cut');
export function currentSkin() {
    var _a, _b;
    if (now)
        return now;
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
    now = clean(s);
    return now;
}
export function setSkin(s) {
    var _a;
    now = clean(s);
    try {
        (_a = globalThis.localStorage) === null || _a === void 0 ? void 0 : _a.setItem(KEY, now);
    }
    catch (_b) { }
    mark();
    for (const e of document.querySelectorAll('.skin-on'))
        e.classList.toggle('skin-cut', now === 'cut');
}
function mark() { if (typeof document !== 'undefined')
    document.documentElement.dataset.skin = currentSkin(); }
mark();
export function skinClass() { return 'skin-glass skin-on' + (currentSkin() === 'cut' ? ' skin-cut' : ''); }
