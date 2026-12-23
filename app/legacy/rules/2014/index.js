// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/index.js
import { sorcerer, sorcererOrigins } from './classes/sorcerer/index.js';
import { druid, druidCircles, landTerrains } from './classes/druid/index.js';
import { fighter, fighterArchetypes } from './classes/fighter/index.js';
import { wizard, wizardTraditions } from './classes/wizard/index.js';
import { cleric, clericDomains } from './classes/cleric/index.js';
import { warlock, warlockPatrons } from './classes/warlock/index.js';
import { paladin, paladinOaths } from './classes/paladin/index.js';
import { ranger, rangerArchetypes } from './classes/ranger/index.js';
import { rogue, rogueArchetypes } from './classes/rogue/index.js';
import { barbarian, barbarianPaths } from './classes/barbarian/index.js';
import { monk, monkTraditions } from './classes/monk/index.js';
import { bard, bardColleges } from './classes/bard/index.js';
import { artificer, artificerSpecialists } from './classes/artificer/index.js';
import { infusions } from './options/infusions.js';
import { elementalDisciplines } from './options/elemental-disciplines.js';
import { invocations } from './options/invocations.js';
import { pactBoons } from './options/pact-boons.js';
import { fightingStyles } from './options/fighting-styles.js';
import { maneuvers } from './options/maneuvers.js';
import { arcaneShots } from './options/arcane-shots.js';
import { runes } from './options/runes.js';
import { metamagic } from './options/metamagic.js';
import { common } from './common.js';
import { spells } from './spells/index.js';
import { conditions } from './conditions.js';
import { backgrounds, bgFeatureOptions, vehicleProfs } from './backgrounds/index.js';
import { items } from './items/index.js';
import { races } from './races/index.js';
import { feats } from './feats/index.js';
import { creatures } from './creatures/index.js';
import { campaigns } from './campaigns.js';
import { play } from './play.js';
import { forms } from './forms.js';
export function rules2014() {
    return structuredClone({
        edition: '2014',
        classes: [sorcerer, druid, fighter, wizard, cleric, warlock, paladin, ranger, rogue, barbarian, monk, bard, artificer],
        subclasses: [...sorcererOrigins, ...druidCircles, ...fighterArchetypes, ...wizardTraditions, ...clericDomains, ...warlockPatrons, ...paladinOaths, ...rangerArchetypes, ...rogueArchetypes, ...barbarianPaths, ...monkTraditions, ...bardColleges, ...artificerSpecialists],
        options: [...metamagic, ...landTerrains, ...bgFeatureOptions, ...fightingStyles, ...maneuvers, ...arcaneShots, ...runes, ...pactBoons, ...invocations, ...elementalDisciplines, ...infusions],
        common,
        races: [...races],
        backgrounds: [...backgrounds],
        feats: [...feats],
        spells: [...spells],
        items: [...items, ...vehicleProfs],
        creatures: [...creatures],
        conditions: [...conditions],
        campaigns: [...campaigns],
        play,
        forms,
    });
}
