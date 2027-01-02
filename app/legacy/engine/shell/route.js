// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/shell/route.js
import { normCode } from '../store/party-code.js';
export function readRoute(loc) {
    var _a, _b;
    const h = new URLSearchParams(loc.search).get('h');
    const heroId = (_b = (_a = /^[^a-z0-9_-]*([a-z0-9_-]{1,64})[^a-z0-9_-]*$/i.exec(h || '')) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : null;
    const make = new URLSearchParams(loc.search).get('make') === '1';
    const sm = new URLSearchParams(loc.search).get('sample');
    const sample = sm && /^[a-z0-9]{1,20}$/.test(sm) ? sm : null;
    const party = normCode(new URLSearchParams(loc.search).get('party') || '') || null;
    return { heroId, make, sample, party };
}
