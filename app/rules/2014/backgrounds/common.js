// Общие помощники для предысторий 2014 (тред E3): списки инструментов по виду, короткие записи выборов.
// Вещи берутся из items/ (тред E4) по полю kind, поэтому новые инструменты подхватываются сами.

import { tools } from '../../2014/items/tools.js';

/** Id инструментов по виду: игровые наборы, музыкальные инструменты, ремесленные инструменты. @param {string} kind */
const byKind = (kind) => tools.filter((t) => t.kind === kind).map((t) => t.id);
export const GAMING = byKind('gaming');
export const MUSIC = byKind('music');
export const ARTISAN = byKind('artisan');

/** Умение без механики: только название, текст пишет тред текстов (E5). @param {string} id @param {string} n @param {any} [more] */
export const feat = (id, n, more = {}) => ({ id, n, ...more });

/** Умение помогает в разговоре: показывается на вкладке «Общение». */
export const TALK = { where: ['talk'] };

/** Выбор свободных языков. @param {string} id @param {number} [count] */
export const langAny = (id, count = 1) => ({ id, n: count > 1 ? 'Языки' : 'Язык', from: { langs: 'any' }, count });
/** Выбор языка из списка. @param {string} id @param {string[]} list */
export const langOf = (id, list) => ({ id, n: 'Язык', from: { langs: list }, count: 1 });
/** Выбор инструмента: группа ('gaming' | 'music' | 'artisan' | 'any') или список id. @param {string} id @param {string|string[]} from @param {string} [n] @param {number} [count] */
export const toolPick = (id, from, n = 'Инструмент', count = 1) => ({ id, n, from: { tools: from }, count });
/** Выбор навыков из списка. @param {string} id @param {string[]|'any'} from @param {number} [count] */
export const skillPick = (id, from, count = 1) => ({ id, n: count > 1 ? 'Навыки' : 'Навык', from: { skills: from }, count });

/** Навыки Интеллекта, Мудрости и Харизмы (для «Представителя фракции»), без Проницательности, которую он знает сам. */
export const MENTAL_SKILLS = ['arcana', 'history', 'investigation', 'nature', 'religion', 'animals', 'medicine', 'perception', 'survival', 'deception', 'intimidation', 'performance', 'persuasion'];

/** Вещь без записи в правилах — по имени (письмо, трофей, униформа). @param {string} name @param {number} [n] */
export const named = (name, n) => (n ? { name, n } : { name });
