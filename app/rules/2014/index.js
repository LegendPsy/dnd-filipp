// Правила редакции 2014 одним набором (RulesBundle, формат — engine/format/README.md).
// Каждый вызов даёт свежую копию: её можно менять, не боясь испортить общие данные.
// Что уже внесено: чародей (класс, 8 происхождений, метамагия) — тред D1; заклинания — тред D2 (по кругам, см. spells/index.js).
// Состояния — все 15 (тред «Механика состояний»).
// Обычное снаряжение — тред E4 (items/index.js). Что ещё ждёт своих тредов: расы, предыстории, черты, волшебные вещи, существа.

import { sorcerer, sorcererOrigins } from './classes/sorcerer/index.js';
import { metamagic } from './options/metamagic.js';
import { common } from './common.js';
import { spells } from './spells/index.js';
import { conditions } from './conditions.js';
import { items } from './items/index.js';
import { races } from './races/index.js';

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
    races: [...races],
    backgrounds: [],
    feats: [],
    spells: [...spells],
    items: [...items],
    creatures: [],
    conditions: [...conditions],
  });
}
