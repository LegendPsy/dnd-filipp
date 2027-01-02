// @ts-check
// ДВЕ ВЕРСИИ СУЩЕСТВА. У волка, скелета или беса бывает вторая версия: те же имя и рисунок, но другие числа. Обе лежат в наборе
// всегда, и какую зовут, решает ТОТ, КТО ЗОВЁТ: у одного героя Дикий облик может брать зверей первой версии, а «Превращение» второй.
// Призванный и облик помнят id своей версии, поэтому смена правил стола уже пришедшего не трогает.
//
//   wolf и wolf-v2   имена двух версий; действия второй тоже с приставкой (wolf-bite-v2)
//   Creature.alt     у второй версии: id первой; true — существо есть только во второй
//   from.alt         у призыва и облика: выбирать из второй версии (ставит сборщик набора, rules/table.js)
//
//   kinId(id)            кто это, без версии: рисунок, любимые, есть ли руки
//   beings(rules, from)  из кого выбирать: каждое существо один раз, в нужной версии
//   versionOf(rules, id, from) то же существо в нужной версии

import { offered } from './allow.js';

const V2 = '-v2';
/** Имя второй версии. @param {string} id */
export const altId = (id) => id + V2;
/** Кто это, какой бы ни была версия. @param {any} id @returns {string} */
export const kinId = (id) => { const s = String(id ?? ''); return s.endsWith(V2) ? s.slice(0, -V2.length) : s; };

/** У кого есть вторая версия. Набор собирают один раз, и считаем один раз. @type {WeakMap<object, Set<string>>} */
const TWO = new WeakMap();
/** @param {Map<string, any>} map @returns {Set<string>} */
function two(map) {
  let s = TWO.get(map);
  if (!s) TWO.set(map, s = new Set([...map.values()].map((x) => x.alt).filter((x) => typeof x === 'string')));
  return s;
}

/** Из кого выбирать. @param {any} rules @param {{alt?: boolean}} [from] @returns {any[]} */
export function beings(rules, from) {
  const pair = two(rules.creatures);
  return offered(rules.creatures).filter((/** @type {any} */ x) => (from?.alt ? x.alt || !pair.has(x.id) : !x.alt));
}

/** То же существо в версии, которую зовут: игрок помнит волка, а не его версию. @param {any} rules @param {any} id @param {{alt?: boolean}} [from] @returns {any} */
export function versionOf(rules, id, from) {
  if (typeof id !== 'string') return id;
  const own = kinId(id);
  if (!two(rules.creatures).has(own)) return id;
  return from?.alt ? altId(own) : own;
}
