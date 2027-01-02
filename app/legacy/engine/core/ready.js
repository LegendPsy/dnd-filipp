// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/ready.js
import { costNow } from '../format/retime.js';
const TURN = ['action', 'bonus', 'reaction', 'free'];
export function turnCost(rec, mine) {
    const live = mine.filter((s) => s.ritual !== 'only');
    const own = live.find((s) => TURN.includes(s.time));
    return own ? own.time : live.some((s) => !s.time) && TURN.includes(rec.time) ? rec.time : '';
}
export { costNow };
export function fightSpell(rec) {
    var _a;
    if (rec.where && !rec.where.includes('fight'))
        return false;
    if ((_a = rec.where) === null || _a === void 0 ? void 0 : _a.includes('fight'))
        return true;
    return !!(rec.eff || rec.heal || rec.cond || rec.summon || rec.atk || rec.dmg || rec.area) || rec.time === 'bonus' || rec.time === 'reaction';
}
export function isArm(rules, it) {
    var _a;
    const rec = it.id !== undefined ? rules.items.get(it.id) : undefined;
    const base = it.base !== undefined ? rules.items.get(it.base) : undefined;
    return !!((_a = rec === null || rec === void 0 ? void 0 : rec.weapon) !== null && _a !== void 0 ? _a : base === null || base === void 0 ? void 0 : base.weapon);
}
export function isUse(rules, it) {
    var _a;
    const rec = it.id !== undefined ? rules.items.get(it.id) : undefined;
    if (!rec || rec.when !== 'carried' || rec.cat === 'ammo' || ((_a = rec.magic) === null || _a === void 0 ? void 0 : _a.attune) || isArm(rules, it))
        return false;
    return (rec.acts || []).some((a) => TURN.includes(a.cost) && !a.when);
}
export function usesOf(hero, rules) {
    var _a;
    const list = (((_a = hero.bag) === null || _a === void 0 ? void 0 : _a.items) || []).filter((x) => isUse(rules, x));
    const old = !list.some((x) => x.rdy !== undefined);
    return list.map((it) => ({ it, on: it.eq !== undefined || !!it.rdy || (old && it.rdy === undefined) }));
}
export const itemCast = (a) => { var _a; return !!(a === null || a === void 0 ? void 0 : a.spell) && (!!a.item || ((_a = a.src) === null || _a === void 0 ? void 0 : _a.kind) === 'item'); };
