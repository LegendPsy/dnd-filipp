// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/gifts.js
import { GIFTS } from '../format/dict.js';
export { GIFTS };
export function giftRec(a, rules) {
    var _a;
    const g = (GIFTS)[a === null || a === void 0 ? void 0 : a.gift];
    if (!g)
        return undefined;
    const v = g.dice ? `${g.sign === -1 ? '-' : ''}1d${a.die}` : g.nums ? (g.sign === -1 ? -1 : 1) * Number(a.num) : undefined;
    const mods = [...(g.mods || []), ...(v !== undefined ? (g.keys || []).map((k) => ({ k, v })) : [])];
    const once = (_a = g.once) !== null && _a !== void 0 ? _a : !!g.dice;
    return { id: a.gift, n: g.n, lvl: 0, gift: true, note: g.note, eff: { dur: g.dur, ...(once ? { once: true } : {}), ...(g.spend ? { spend: true } : {}), ...(g.acts && rules ? { acts: g.acts.map((id) => { var _a; return (_a = rules.acts.get(id)) === null || _a === void 0 ? void 0 : _a.a; }).filter(Boolean) } : {}), mods } };
}
export function giftName(g, cmd) {
    if (g.dice)
        return `${g.n} (${g.sign === -1 ? '−' : ''}к${Number(cmd.die)})`;
    if (g.nums)
        return `${g.n} (${g.sign === -1 ? '−' : '+'}${Number(cmd.num)})`;
    return g.n;
}
