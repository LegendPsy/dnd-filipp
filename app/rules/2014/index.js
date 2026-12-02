// Правила редакции 2014 одним набором (RulesBundle, формат — engine/format/README.md).
// Каждый вызов даёт свежую копию: её можно менять, не боясь испортить общие данные.
// Что уже внесено: чародей (класс, 8 происхождений, метамагия) — тред D1.
// Что ещё ждёт своих тредов: заклинания (D2), расы, предыстории, черты, состояния, вещи, существа.

import { sorcerer, sorcererOrigins } from './classes/sorcerer/index.js';
import { metamagic } from './options/metamagic.js';
import { common } from './common.js';

/**
 * Набор правил 2014. Проверка — checkRules из engine/format/check.js, индексы — makeRules.
 * @returns {any}
 */
export function rules2014() {
  return structuredClone({
    edition: '2014',
    classes: [sorcerer],
    subclasses: [...sorcererOrigins],
    options: [...metamagic],
    common,
    races: [],
    backgrounds: [],
    feats: [],
    spells: [],
    items: [],
    creatures: [],
    conditions: [],
  });
}
