// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/format/kin.js
import { offered } from './allow.js';
const V2 = '-v2';
export const altId = (id) => id + V2;
export const kinId = (id) => { const s = String(id !== null && id !== void 0 ? id : ''); return s.endsWith(V2) ? s.slice(0, -V2.length) : s; };
const TWO = new WeakMap();
function two(map) {
    let s = TWO.get(map);
    if (!s)
        TWO.set(map, s = new Set([...map.values()].map((x) => x.alt).filter((x) => typeof x === 'string')));
    return s;
}
export function beings(rules, from) {
    const pair = two(rules.creatures);
    return offered(rules.creatures).filter((x) => ((from === null || from === void 0 ? void 0 : from.alt) ? x.alt || !pair.has(x.id) : !x.alt));
}
export function versionOf(rules, id, from) {
    if (typeof id !== 'string')
        return id;
    const own = kinId(id);
    if (!two(rules.creatures).has(own))
        return id;
    return (from === null || from === void 0 ? void 0 : from.alt) ? altId(own) : own;
}
