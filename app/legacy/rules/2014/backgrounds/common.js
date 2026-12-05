// СОБРАНО АВТОМАТИЧЕСКИ командой `npm run stamp` (app/tools/legacy.js) для старых телефонов. Руками не менять.
// Исходник: rules/2014/backgrounds/common.js
import { tools } from '../../2014/items/tools.js';
const byKind = (kind) => tools.filter((t) => t.kind === kind).map((t) => t.id);
export const GAMING = byKind('gaming');
export const MUSIC = byKind('music');
export const ARTISAN = byKind('artisan');
export const feat = (id, n, more = {}) => ({ id, n, ...more });
export const TALK = { where: ['talk'] };
export const langAny = (id, count = 1) => ({ id, n: count > 1 ? 'Языки' : 'Язык', from: { langs: 'any' }, count });
export const langOf = (id, list) => ({ id, n: 'Язык', from: { langs: list }, count: 1 });
export const toolPick = (id, from, n = 'Инструмент', count = 1) => ({ id, n, from: { tools: from }, count });
export const skillPick = (id, from, count = 1) => ({ id, n: count > 1 ? 'Навыки' : 'Навык', from: { skills: from }, count });
export const MENTAL_SKILLS = ['arcana', 'history', 'investigation', 'nature', 'religion', 'animals', 'medicine', 'perception', 'survival', 'deception', 'intimidation', 'performance', 'persuasion'];
export const named = (name, n) => (n ? { name, n } : { name });
