// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/format/basic.js
import { BASIC_ACTS } from './dict.js';
export const basicActs = (rules) => { var _a; return ((_a = rules === null || rules === void 0 ? void 0 : rules.bundle) === null || _a === void 0 ? void 0 : _a.basic) || BASIC_ACTS; };
export const basicAct = (rules, id) => basicActs(rules).find((x) => x.id === id);
export const basicRoll = (a) => { var _a; return ({ tags: [a.id], ...(((_a = a.rolls) === null || _a === void 0 ? void 0 : _a.vs) ? { yes: a.rolls.vs.map((x) => `vs:${x}`) } : {}) }); };
