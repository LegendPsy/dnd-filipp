// @ts-check
// ОБЩИЕ ДЕЙСТВИЯ БОЯ по правилам этого стола (Уклонение, Захват, Засада…). Ядро и экраны спрашивают их здесь, а не в словаре:
// стол мог взять другое правило о них (rules/table.js, поле basic записи общего правила), и тогда действие делает другое,
// а рядом появляются новые. Словарь BASIC_ACTS (dict.js) — записи основы и список всех id.
import { BASIC_ACTS } from './dict.js';

/** Общие действия этого набора правил. @param {any} [rules] собранные правила @returns {any[]} */
export const basicActs = (rules) => rules?.bundle?.basic || BASIC_ACTS;

/** Общее действие по id. @param {any} rules @param {string} id @returns {any} */
export const basicAct = (rules, id) => basicActs(rules).find((x) => x.id === id);
