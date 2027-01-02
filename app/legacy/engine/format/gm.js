// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/format/gm.js
import * as D from './dict.js';
export const OWN_N_MAX = 40;
const AB_MAX = 29;
const KNOWN = {
    skill: (id) => Object.hasOwn(D.SKILLS, id),
    save: (id) => Object.hasOwn(D.ABILITY_NAMES, id),
    armor: (id) => D.GM_ARMOR.includes(id),
    weapon: (id, rules) => { var _a; return D.GM_WEAPONS.includes(id) || ((_a = rules.items.get(id)) === null || _a === void 0 ? void 0 : _a.cat) === 'weapon'; },
    tool: (id, rules) => (rules.items.has(id) ? rules.items.get(id).cat === 'tool' : id === id.trim() && id.length > 0 && id.length <= OWN_N_MAX && !/[\r\n]/.test(id)),
    lang: (id) => Object.hasOwn(D.LANGS, id),
    ab: (id) => Object.hasOwn(D.ABILITY_NAMES, id),
    num: (id) => Object.hasOwn(D.GM_NUMS, id),
    spell: (id, rules) => rules.spells.has(id),
    cls: (id, rules) => rules.classes.has(id),
};
export const gmIsNum = (k) => k === 'ab' || k === 'num';
export const gmKey = (g) => `${g.k}.${g.id}`;
export const gmKnown = (k, id, rules) => Object.hasOwn(KNOWN, k) && typeof id === 'string' && KNOWN[k](id, rules);
export function gmBad(g, rules) {
    if (g === null || typeof g !== 'object' || Array.isArray(g))
        return 'ждал запись {k, id, v, at}';
    for (const f of Object.keys(g))
        if (!['k', 'id', 'v', 'at', 'from'].includes(f))
            return `лишнее поле «${f}»`;
    if (!gmKnown(g.k, g.id, rules))
        return `мастер решил о том, чего нет: «${g.k} ${g.id}»`;
    if (!Number.isInteger(g.at) || g.at < 1 || g.at > 20)
        return 'at — уровень героя 1–20';
    if (!Number.isInteger(g.v))
        return 'v — целое число';
    if (gmIsNum(g.k)) {
        const max = g.k === 'ab' ? AB_MAX : D.GM_NUMS[g.id].max;
        if (Math.abs(g.v) > max)
            return `прибавка не больше ${max}`;
    }
    else if (g.v < 0 || g.v > (g.k === 'skill' ? 2 : 1))
        return 'v — 0 забрал, 1 разрешил, 2 компетентность в навыке';
    if (g.from !== undefined && !(Array.isArray(g.from) && g.from.length && g.from.every((x) => typeof x === 'string' && x) && !gmIsNum(g.k) && g.v < 2))
        return 'from — у кого забрано, список';
    return '';
}
export const gmTook = (g, src, exp = false) => !!(g === null || g === void 0 ? void 0 : g.from) && (exp || g.v === 0) && g.from.includes(src);
export function gmNow(rows) {
    const now = new Map();
    for (const g of Array.isArray(rows) ? rows : [])
        if (g && typeof g === 'object')
            now.set(gmKey(g), g);
    return now;
}
