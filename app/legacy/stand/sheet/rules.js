// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: stand/sheet/rules.js
import { makeTables, tableKey, tableRules } from '../../rules/table.js';
import { makeRules } from '../../engine/format/check.js';
import { FIXTURE } from './fixture.js';
export function standRules(hero) {
    const sets = new Map();
    const of = (h) => {
        const k = tableKey(h);
        if (!sets.has(k))
            sets.set(k, Object.assign(build(h), { table }));
        return sets.get(k);
    };
    const table = { ...makeTables(), of };
    return of(hero || {});
}
function build(hero) {
    const real = tableRules(hero);
    const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
    return makeRules({
        ...real,
        races: join(FIXTURE.races, real.races || []),
        backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds),
        items: join(real.items || [], FIXTURE.items),
    });
}
