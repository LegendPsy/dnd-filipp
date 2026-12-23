// Правила редакции 2014 одним набором (RulesBundle, формат — engine/format/README.md).
// Каждый вызов даёт свежую копию: её можно менять, не боясь испортить общие данные.
// Что уже внесено: чародей (класс, 8 происхождений, метамагия) — тред D1; друид (класс, круги PHB) — этап F; воин (класс, архетипы, боевые стили, приёмы) — этап F; волшебник (класс, книга заклинаний, традиции) — этап F; жрец (класс, Божественный канал, домены) — этап F; колдун (класс, магия договора, воззвания, дары договора, покровители) — этап F; паладин (класс, Божественная кара, ауры, клятвы) — этап F; следопыт и плут (класс, Скрытая атака, архетипы) — этап F; варвар и монах (класс, ци, Боевые искусства, традиции, дисциплины стихий) — этап F; бард; изобретатель (класс, вливания, специализации) — этап F; заклинания — тред D2 (по кругам, см. spells/index.js).
// Состояния — все 15 (тред «Механика состояний»).
// Обычное снаряжение — тред E4 (items/index.js). Предыстории — тред E3 (backgrounds/index.js). Расы — тред E2. Черты — тред E8 (feats/index.js). Существа — волна 1 (creatures/index.js). Что ещё ждёт своих тредов: волшебные вещи, существа волны 2.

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

/**
 * Набор правил 2014. Проверка — checkRules из engine/format/check.js, индексы — makeRules.
 * @returns {any}
 */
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
