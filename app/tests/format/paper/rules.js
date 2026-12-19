// Все бумажные правила одним набором (RulesBundle). Собираются заново при каждом вызове, чтобы тест мог портить копию.

import { classes, subclasses, common } from './classes.js';
import { options } from './options.js';
import { races, backgrounds, feats, conditions } from './world.js';
import { spells } from './spells.js';
import { items, creatures } from './things.js';
import { moreSorcererSubclasses, moreSpells } from './sorcerer-books.js';
import { play } from '../../../rules/2014/play.js';

/** Форму проверяет checkRules (литералы JS типы не сужают, поэтому any). @returns {any} */
export function paperRules() {
  return structuredClone({
    edition: '2014',
    classes, races, backgrounds, feats, options, common, items, creatures, conditions,
    subclasses: [...subclasses, ...moreSorcererSubclasses],
    spells: [...spells, ...moreSpells],
    play,
  });
}
