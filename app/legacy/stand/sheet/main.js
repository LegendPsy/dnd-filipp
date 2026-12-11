// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: stand/sheet/main.js
import { rules2014 } from '../../rules/2014/index.js';
import { makeRules } from '../../engine/format/check.js';
import { mountSheet } from '../../engine/ui/sheet.js';
import { FIXTURE } from './fixture.js';
import { DRUID } from './druid.js';
import { RANGER, PALADIN, FAMILIAR } from './companions.js';
import { WIZARD } from './wizard.js';
function standRules() {
    const real = rules2014();
    const join = (have, add) => [...have, ...add.filter((x) => !have.some((h) => h.id === x.id))];
    return makeRules({
        ...real,
        races: join(FIXTURE.races, real.races || []),
        backgrounds: join(real.backgrounds || [], FIXTURE.backgrounds),
        items: join(real.items || [], FIXTURE.items),
    });
}
const root = (document.getElementById('app'));
const q = new URLSearchParams(location.search);
const tab = q.get('tab') || undefined;
const HEROES = ({ druid: DRUID, ranger: RANGER, paladin: PALADIN, familiar: FAMILIAR, wizard: WIZARD });
const hero = HEROES[q.get('hero') || ''] || FIXTURE.hero;
mountSheet(root, { hero: structuredClone(hero), rules: standRules(), tab });
document.documentElement.dataset.ready = '1';
