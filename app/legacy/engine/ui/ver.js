// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/ver.js
export const UI_VERS = (['1', '2']);
const KEY = 'app-ui-ver';
const subs = new Set();
let now = '';
const clean = (v) => (v === '2' ? '2' : '1');
function fromUrl() {
    var _a;
    try {
        const v = new URLSearchParams(((_a = globalThis.location) === null || _a === void 0 ? void 0 : _a.search) || '').get('ui');
        return v ? clean(v) : '';
    }
    catch (_b) {
        return '';
    }
}
export function uiVer() {
    var _a;
    if (now)
        return now;
    let v = fromUrl();
    if (!v) {
        try {
            v = clean((_a = globalThis.localStorage) === null || _a === void 0 ? void 0 : _a.getItem(KEY));
        }
        catch (_b) {
            v = '1';
        }
    }
    now = v || '1';
    return now;
}
export const isV2 = () => uiVer() === '2';
export function paintUiVer(doc = globalThis.document) {
    if (doc === null || doc === void 0 ? void 0 : doc.documentElement)
        doc.documentElement.dataset.ui = uiVer();
}
export function setUiVer(v) {
    var _a;
    const next = clean(v);
    try {
        (_a = globalThis.localStorage) === null || _a === void 0 ? void 0 : _a.setItem(KEY, next);
    }
    catch (_b) { }
    if (next === now)
        return;
    now = next;
    paintUiVer();
    for (const fn of [...subs])
        fn(next);
}
export function onUiVer(fn) {
    subs.add(fn);
    return () => { subs.delete(fn); };
}
paintUiVer();
