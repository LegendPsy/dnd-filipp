// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: stand/sheet/rules.js
import { tableRules } from '../../rules/table.js';
import { makeRules } from '../../engine/format/check.js';
import { FIXTURE } from './fixture.js';
export function standRules(hero) {
    const real = tableRules(hero);
    const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
    return makeRules({
        ...real,
        races: join(FIXTURE.races, real.races || []),
        backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds),
        items: join(real.items || [], FIXTURE.items),
    });
}
