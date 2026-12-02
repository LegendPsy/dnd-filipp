// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/journal.js
import { apply } from './apply.js';
export const UNDO_MAX = 40;
export function journal(hero) {
    return { hero, past: [] };
}
function bare(hero) {
    const { log, ...rest } = hero;
    return rest;
}
export function play(j, cmd, rules, env = {}) {
    if ((cmd === null || cmd === void 0 ? void 0 : cmd.t) === 'undo') {
        if (!j.past.length)
            return { journal: j, events: [], out: {}, no: { code: 'empty', n: 'Отменять нечего' } };
        const prev = j.past[j.past.length - 1];
        const hero = { ...structuredClone(prev), ...(j.hero.log ? { log: j.hero.log } : {}) };
        return { journal: { hero, past: j.past.slice(0, -1) }, events: [{ t: 'undo' }], out: {} };
    }
    const r = apply(j.hero, cmd, rules, env);
    if (r.no)
        return { journal: j, events: [], out: r.out, no: r.no };
    const past = env.join && j.past.length ? j.past : [...j.past, bare(j.hero)].slice(-UNDO_MAX);
    return { journal: { hero: r.hero, past }, events: r.events, out: r.out };
}
