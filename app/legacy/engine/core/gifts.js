// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/gifts.js
import { GIFTS } from '../format/dict.js';
export { GIFTS };
export function giftRec(a) {
    const g = GIFTS[a === null || a === void 0 ? void 0 : a.gift];
    if (!g)
        return undefined;
    const v = `1d${a.die}`;
    return { id: a.gift, n: g.n, lvl: 0, gift: true, eff: { dur: g.dur, once: true, mods: g.keys.map((k) => ({ k, v })) } };
}
