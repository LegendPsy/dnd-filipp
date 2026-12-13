// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/ui/res.js
export function resKind(id = '') {
    if (id === 'sorcery-points')
        return 'sorc';
    if (id === 'tides-of-chaos')
        return 'chaos';
    if (id === 'insp')
        return 'insp';
    if (/^hd\d*$/.test(id))
        return 'hd';
    return 'pool';
}
export const resClass = (kind) => `rs rs-${kind}`;
export function resVariant() {
    var _a, _b;
    let v = '';
    try {
        v = new URLSearchParams(((_a = globalThis.location) === null || _a === void 0 ? void 0 : _a.search) || '').get('res') || '';
    }
    catch (_c) { }
    if (!v) {
        try {
            v = ((_b = globalThis.localStorage) === null || _b === void 0 ? void 0 : _b.getItem('app-res')) || '';
        }
        catch (_d) { }
    }
    return ['a', 'b', 'c'].includes(v) ? v : 'a';
}
try {
    if (globalThis.document)
        document.documentElement.dataset.res = resVariant();
}
catch (_a) { }
