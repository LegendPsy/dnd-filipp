// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: engine/store/migrate.js
export const FMT = 1;
export const STEPS = {};
export function upgrade(hero) {
    if (!hero || typeof hero !== 'object' || Array.isArray(hero))
        return { hero, changed: false, bad: 'не запись героя' };
    const f = hero.fmt;
    if (!Number.isInteger(f) || f < 1)
        return { hero, changed: false, bad: 'нет номера формата (fmt)' };
    if (f > FMT)
        return { hero, changed: false, newer: true };
    let h = hero;
    for (let n = f; n < FMT; n++) {
        const step = STEPS[n];
        if (!step)
            return { hero, changed: false, bad: `нет шага подъёма с формата ${n}` };
        h = step(structuredClone(h));
        h.fmt = n + 1;
    }
    return { hero: h, changed: h !== hero };
}
