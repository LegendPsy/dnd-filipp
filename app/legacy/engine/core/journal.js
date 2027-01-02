// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/core/journal.js
import { apply } from './apply.js';
export const UNDO_MAX = 40;
export function journal(hero) {
    return { hero, past: [] };
}
export function bare(hero) {
    const { log, ...rest } = hero;
    return rest;
}
export function same(a, b) {
    if (a === b)
        return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b))
        return false;
    if (Array.isArray(a))
        return a.length === b.length && a.every((x, i) => same(x, b[i]));
    for (const k in a)
        if (!same(a[k], b[k]))
            return false;
    for (const k in b)
        if (b[k] !== undefined && a[k] === undefined)
            return false;
    return true;
}
export const numsOf = (j) => [...Array(j.past.length).fill(0), ...(j.nums || [])].slice(-j.past.length || Infinity);
export function play(j, cmd, rules, env = {}) {
    if ((cmd === null || cmd === void 0 ? void 0 : cmd.t) === 'undo') {
        if (!j.past.length)
            return { journal: j, events: [], out: {}, no: { code: 'empty', n: 'Отменять нечего' } };
        const now = bare(j.hero);
        let at = j.past.length - 1;
        while (at > 0 && same(j.past[at], now))
            at--;
        const hero = { ...structuredClone(j.past[at]), ...(j.hero.log ? { log: j.hero.log } : {}) };
        const n = numsOf(j);
        return { journal: { hero, past: j.past.slice(0, at), ...(j.num ? { num: n[at], nums: n.slice(0, at) } : {}) }, events: [{ t: 'undo' }], out: {} };
    }
    const r = apply(j.hero, cmd, rules, env);
    if (r.no)
        return { journal: j, events: [], out: r.out, no: r.no };
    const was = bare(j.hero);
    const step = !(env.join && j.past.length) && !same(was, bare(r.hero));
    const past = step ? [...j.past, was].slice(-UNDO_MAX) : j.past;
    const nums = j.num ? { num: j.num, nums: step ? [...numsOf(j), j.num].slice(-UNDO_MAX) : numsOf(j) } : {};
    return { journal: { hero: r.hero, past, ...nums }, events: r.events, out: r.out, step };
}
