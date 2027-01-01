// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/store/gate.js
import { SERVER } from './cloud.js';
import { me } from './account.js';
export const MUST = true;
const KEY = 'app-pass';
const REACH_MS = 5000;
const FAIL_MS = 12 * 60 * 60000;
export const must = () => { var _a; return (_a = (globalThis).APP_MUST_LOGIN) !== null && _a !== void 0 ? _a : MUST; };
export function passed(kv) {
    try {
        const [why, at] = (kv.getItem(KEY) || '').split(' ');
        if (why === 'net')
            return why;
        return why === 'fail' && Date.now() - Number(at) < FAIL_MS ? why : '';
    }
    catch (_a) {
        return '';
    }
}
export const mayPlay = (kv) => !must() || !kv || !!me(kv) || !!passed(kv);
export function pass(kv, why) {
    try {
        kv.setItem(KEY, why + ' ' + Date.now());
    }
    catch (_a) { }
}
export function endPass(kv) {
    try {
        kv.removeItem(KEY);
    }
    catch (_a) { }
}
export async function reach(o = {}) {
    var _a, _b, _c, _d;
    if (((_a = globalThis.navigator) === null || _a === void 0 ? void 0 : _a.onLine) === false)
        return false;
    const f = (_b = o.fetch) !== null && _b !== void 0 ? _b : globalThis.fetch, ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), (_c = o.wait) !== null && _c !== void 0 ? _c : REACH_MS);
    try {
        await Promise.all(['https://accounts.google.com/generate_204', ((_d = o.url) !== null && _d !== void 0 ? _d : SERVER.url) + '/auth/v1/health']
            .map((u) => f(u, { mode: 'no-cors', cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: ctl.signal })));
        return true;
    }
    catch (_e) {
        return false;
    }
    finally {
        clearTimeout(timer);
    }
}
