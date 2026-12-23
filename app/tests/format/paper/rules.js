// Все бумажные правила одним набором (RulesBundle). Собираются заново при каждом вызове, чтобы тест мог портить копию.
// ЗАКОН (2026-12-20): механику (заклинания, состояния, существа) проверяем на НАСТОЯЩИХ записях rules/2014; бумажной остаётся только
// запись, которой там нет, и то, что держит бумажных героев: классы, расы, предыстории, черты, вещи, происхождения. Тест tests/format/paper-real.test.js.

import { classes, subclasses, common } from './classes.js';
import { options } from './options.js';
import { races, backgrounds, feats, conditions } from './world.js';
import { spells } from './spells.js';
import { items, creatures } from './things.js';
import { moreSorcererSubclasses, moreSpells } from './sorcerer-books.js';
import { play } from '../../../rules/2014/play.js';
import { forms } from '../../../rules/2014/forms.js';
import { rules2014 } from '../../../rules/2014/index.js';

/** Настоящая запись главнее бумажной с тем же id (бумажной остаётся только та, которой в rules/2014 нет). @param {any[]} paper @param {any[]} real */
const realFirst = (paper, real) => paper.map((x) => real.find((y) => y.id === x.id) ?? x);

/** Форму проверяет checkRules (литералы JS типы не сужают, поэтому any). @returns {any} */
export function paperRules() {
  const real = rules2014();
  return structuredClone({
    edition: '2014',
    classes, races, backgrounds, feats, options, common, items,
    creatures: [...realFirst(creatures, real.creatures), ...real.creatures.filter((x) => !creatures.some((y) => y.id === x.id))],
    conditions: realFirst(conditions, real.conditions),
    subclasses: [...subclasses, ...moreSorcererSubclasses],
    spells: realFirst([...spells, ...moreSpells], real.spells),
    play,
    forms,
  });
}
