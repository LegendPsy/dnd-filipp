// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/rage.js
import { endAct } from './life.js';
export const RAGE = 'rage';
export const raging = (st) => ((st === null || st === void 0 ? void 0 : st.act) || []).some((a) => a.id === RAGE);
export const rageHolds = (sheet) => ((sheet === null || sheet === void 0 ? void 0 : sheet.feats) || []).some((f) => f.id === 'persistent-rage');
export function rageSaw(c, what) {
    if (!c.st.turn || !c.sheet().acts.some((a) => a.id === RAGE))
        return;
    c.st.turn.fury = { ...(c.st.turn.fury || {}), ...what };
    c.dirty();
}
export function rageAsks(hero, sheet) {
    var _a;
    const st = hero.state;
    return !!((_a = st === null || st === void 0 ? void 0 : st.turn) === null || _a === void 0 ? void 0 : _a.me) && raging(st) && !rageHolds(sheet) && !st.turn.fury;
}
export function rageTurnEnd(c, cmd) {
    if (rageAsks(c.h, c.sheet()) && cmd.rage !== true) {
        if (cmd.rage === undefined) {
            c.no('need', 'С конца прошлого хода вы атаковали врага или вас ранили? Если нет, Ярость гаснет', {
                need: { field: 'rage', n: 'Ярость держится?', from: [true, false], words: { true: 'Да, она держится', false: 'Нет, она гаснет' } },
            });
        }
        stop(c);
    }
    delete c.st.turn.fury;
}
export function rageFightEnd(c) {
    if (raging(c.st) && !rageHolds(c.sheet()))
        stop(c);
}
function stop(c) {
    const a = c.st.act.find((x) => x.id === RAGE);
    if (a)
        endAct(c, a);
}
